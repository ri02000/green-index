// Point values are decimal strings. All arithmetic uses hundredths of a point.
const AromaPointsEngine = (() => {
  function units(value) {
    const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(String(value).trim());
    if (!match) return null;
    const n = Number(match[1] + (match[2] || '').padEnd(2, '0'));
    return Number.isSafeInteger(n) ? n : null;
  }
  const gcd = (a,b) => b ? gcd(b,a%b) : a;

  // suffix[i] contains a bit for every sum attainable with products i..end.
  // Binary groups represent all quantities from zero through the chosen limit.
  function combinations(pool, budget, limit) {
    if (!Number.isSafeInteger(budget) || budget < 0 || !Number.isSafeInteger(limit) || limit < 1)
      throw new RangeError('계산 조건을 확인해 주세요.');
    const items = pool.filter(p => p.cost > 0 && p.cost <= budget).sort((a,b) => b.cost-a.cost);
    if (!items.length) return [];
    const step = items.reduce((n,p) => gcd(n,p.cost),0);
    const costs = items.map(p => p.cost / step);
    const cap = Math.min(Math.floor(budget / step), costs.reduce((s,c) => s+c,0)*limit);
    // Resource guard, never silently discard products or truncate the budget.
    if (cap > 8000000 || cap*items.length > 400000000)
      throw new RangeError('계산 범위가 큽니다. 추가 추천 수량이나 보유 포인트를 줄여 주세요.');
    const mask = (1n << BigInt(cap+1))-1n;
    const suffix = new Array(items.length+1);
    suffix[items.length] = 1n;
    for (let i=items.length-1; i>=0; i--) {
      let bits = suffix[i+1], left = Math.min(limit,Math.floor(cap/costs[i]));
      for (let group=1; left>0; group*=2) {
        const take = Math.min(group,left);
        bits |= (bits << BigInt(take*costs[i])) & mask;
        left -= take;
      }
      suffix[i] = bits;
    }
    // Backtrack actual quantities, not binary groups, so combinations are unique.
    const results = [], path = [];
    function visit(i, remaining, total) {
      if (!remaining) {
        results.push({total:total*step, lines:path.slice()});
        return;
      }
      const cost = costs[i];
      for (let q=Math.min(limit,Math.floor(remaining/cost)); q>=0 && results.length<10; q--) {
        const rest = remaining-q*cost;
        if (!((suffix[i+1] >> BigInt(rest)) & 1n)) continue;
        if (q) path.push([items[i].code,q]);
        visit(i+1,rest,total);
        if (q) path.pop();
      }
    }
    const reachable = suffix[0].toString(2);
    for (let i=0; i<reachable.length-1 && results.length<10; i++) {
      if (reachable[i]==='1') visit(0,reachable.length-1-i,reachable.length-1-i);
    }
    return results;
  }
  return {units,combinations};
})();
