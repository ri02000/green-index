const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = f=>fs.readFileSync(f,'utf8');
const {units,combinations}=vm.runInNewContext(read('points-engine.js')+';AromaPointsEngine');
const points=vm.runInNewContext(read('points-data.js')+';AROMA_POINTS');
const products=JSON.parse(read('index.html').split('const DATA=')[1].split(';\n')[0]);
const pool=products.map(p=>({code:p.code,cost:units(points[p.code])})).filter(p=>p.cost>0);
assert.equal(units('0.10')+units('0.20'),units('0.3'));
assert.equal(units('0.001'),null);
assert.equal(units('불가'),null);
function check(list,budget,limit,expected) {
  const out=JSON.parse(JSON.stringify(combinations(list,budget,limit)));
  assert.deepEqual(out.map(r=>r.total),expected);
  assert.equal(new Set(out.map(r=>JSON.stringify(r.lines))).size,out.length);
  for(const {total,lines} of out) {
    assert(total<=budget);
    assert.equal(new Set(lines.map(x=>x[0])).size,lines.length);
    assert.equal(lines.reduce((s,[c,q])=>{
      assert(q>0&&q<=limit);
      return s+list.find(p=>p.code===c).cost*q;
    },0),total);
  }
}
for(let limit=1;limit<=4;limit++){
  const list=[3,7,7,11,19,29].map((cost,i)=>({code:String(i),cost}));
  let all=[0];
  for(const p of list) all=all.flatMap(s=>Array.from({length:limit+1},(_,q)=>s+q*p.cost));
  all.sort((a,b)=>b-a);
  for(let b=0;b<=310;b++)check(list,b,limit,all.filter(x=>x&&x<=b).slice(0,10));
}
// Independent counting DP, includes every linked SKU.
for(const limit of [1,2,3]){
  const n=100000, counts=new Uint8Array(n+1); counts[0]=1;
  for(const p of pool)for(let j=n;j>=p.cost;j--)for(let q=1;q<=limit&&j>=p.cost*q;q++)
    counts[j]=Math.min(10,counts[j]+counts[j-p.cost*q]);
  for(const b of [1,199,200,899,1501,3825,10001,25379,100000]){
    const expected=[];
    for(let k=b;k>0&&expected.length<10;k--)for(let i=0;i<counts[k]&&expected.length<10;i++)expected.push(k);
    check(pool,b,limit,expected);
  }
}
const sum=pool.reduce((s,p)=>s+p.cost,0);
assert.equal(combinations(pool,sum,1)[0].lines.length,pool.length);
console.log(pool.length,'products, 1244 exhaustive cases, 27 catalog cases, full sum',sum/100);

const easy=pool.find(p=>p.code==='60200212');
assert.equal(easy.cost,3100);
const extra=combinations(pool.filter(p=>p!==easy),12000-easy.cost,1);
assert.equal(extra[0].total,8900);
assert.ok(extra.every(r=>r.total<=8900 && r.lines.every(([code])=>code!==easy.code)));
const favoriteCodes=vm.runInNewContext(read('points-favorites.js')+';AROMA_POINT_FAVORITES');
assert.equal(new Set(favoriteCodes).size,favoriteCodes.length);
for(const code of favoriteCodes)assert.ok(pool.some(p=>p.code===code),code);
