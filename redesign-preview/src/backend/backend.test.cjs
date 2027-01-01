const assert=require('node:assert/strict');
const {createBackend}=require('../../dist/backend.js');
(async()=>{
let calls=[];
const fake=async(url,opts)=>{calls.push([url,opts]);return {ok:true,json:async()=>url.includes('products?')?[{id:'elan',price:3499}]:url.includes('site_settings?')?[{value:{}}]:{order_id:'PS-TEST'}}};
const config={supabaseUrl:'https://example.invalid',supabaseAnonKey:'public-test'};
let preview=createBackend(config,fake,'private.example',true);
assert.equal(preview.live,false);await assert.rejects(()=>preview.placeOrder({}),/Private preview/);assert.equal(calls.length,0);
const live=createBackend(config,fake,'parfumsurgeon.store',true);assert.equal(live.live,true);
assert.equal(createBackend(config,fake,'parfumsurgeon.store',false).live,false);
assert.equal((await live.readPublic()).products.length,1);
assert.equal(live.price({id:'elan',price:3499},{new_year_sale:{enabled:true,percent:15,products:['elan']}}),2970);
assert.equal(live.price({id:'tester-pack-3',price:1000},{new_year_sale:{enabled:true,percent:15}}),1000);
await live.placeOrder({order_id:'PS-TEST',items:[]});assert.match(calls.at(-1)[0],/rpc\/ps_redesign_place_order/);assert.equal(calls.at(-1)[1].method,'POST');
await live.trackOrder('PS-TEST','test@example.invalid');assert.match(calls.at(-1)[0],/rpc\/ps_redesign_track_order/);
assert.equal(live.price({id:'not-selected',price:3499},{new_year_sale:{enabled:true,percent:15,products:Array.from({length:12},(_,i)=>'selected-'+i)}}),3499);
assert.equal(calls.at(-1)[1].headers.Authorization,undefined);
console.log('Backend adapter: 10 checks passed; no real network or writes');
})().catch(e=>{console.error(e);process.exit(1)});
