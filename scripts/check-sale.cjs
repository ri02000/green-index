// Run with node scripts/check-sale.cjs from the repository root.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = fs.readFileSync('index.html','utf8');
const cart = fs.readFileSync('cart.js','utf8');
assert.equal(html,fs.readFileSync('share.html','utf8'));
const data = JSON.parse(html.split('const DATA=')[1].split(';\n')[0]);
const pricing = vm.runInNewContext([
  html.slice(html.indexOf('function salePrice('),html.indexOf('function saleLabel(')),
  cart.slice(cart.indexOf('function totals('),cart.indexOf('function saleLine(')),
  cart.slice(cart.indexOf('function orderAmounts('),cart.indexOf('function orderSummary(')),
  '({salePrice,totals,orderAmounts})'
].join('\n'));
const {salePrice,totals,orderAmounts}=pricing;
const lookup = new Map(data.map(p=>[p.code,p]));
assert.equal(lookup.size,data.length);
const counts={priced:0,excluded:0,unknown:0,above:0,zero:0};
for(const p of data){
  const price=salePrice(p);
  const t=totals([[p.code,3]],lookup);
  if(p.category==='신규회원용 키트'||!+p.price_krw||!+p.member_price_krw){
    assert.equal(price,null);
    assert.equal(orderAmounts(t),null);
    counts[p.category==='신규회원용 키트'?'excluded':'unknown']++;
    continue;
  }
  counts.priced++;
  const a=+p.price_krw,b=+p.member_price_krw,avg=(a+b)/2,u=avg<=5000?100:1000;
  assert.equal(price,a===b?a:Math.min(a,Math.round(avg/u)*u));
  assert.ok(price>=b&&price<=a&&price>0);
  assert.equal(t.sale,price*3);
  assert.equal(orderAmounts(t).total,price*3+(price*3<=50000?4500:0));
  if(!price)counts.zero++;
  if(p.price_krw&&price>Number(p.price_krw))counts.above++;
}
const sample=new Map([['a',{member_price_krw:11000,price_krw:15000}],['b',{member_price_krw:20000,price_krw:28000}]]);
const mixed=()=>totals([['a',2],['b',1]],sample);
assert.equal(mixed().sale,50000);
assert.equal(mixed().saving,8000);
assert.equal(orderAmounts(mixed()).total,54500);
sample.get('b').member_price_krw=22000;
assert.equal(orderAmounts(mixed()).total,51000);
for(const invalid of [null,undefined,'',' ',0,-1,'미확인']){
  sample.get('b').member_price_krw=invalid;
  assert.equal(orderAmounts(mixed()),null);
}
for(const [a,b,expected] of [[6000,4000,5000],[6001,4000,5000],[6100,4000,5000],[5500,4400,5000],[6300,4700,6000],[5200,4900,5000],[500,400,500],[475,425,475],[123,123,123],[6000,5100,6000],[5500,5200,null],[0,100,null],[null,100,null],[100,200,null]]) {
  assert.equal(salePrice({price_krw:a,member_price_krw:b}),expected);
}
assert.equal(data.length,348);
console.log(counts);
