(function(root){
'use strict';
function createBackend(config, fetchFn, hostname, enabled){
  const live=hostname==='parfumsurgeon.store' && enabled===true;
  const base=String(config.supabaseUrl||'').replace(/\/$/,'');
  const headers={apikey:config.supabaseAnonKey,'Content-Type':'application/json'};
  if(String(config.supabaseAnonKey||'').startsWith('eyJ')) headers.Authorization='Bearer '+config.supabaseAnonKey;
  async function request(path,body){const res=await fetchFn(base+'/rest/v1/'+path,{method:body===undefined?'GET':'POST',headers,cache:'no-store',...(body===undefined?{}:{body:JSON.stringify(body)})});if(!res.ok)throw Error('Store service unavailable ('+res.status+')');return res.json()}
  async function readPublic(){const [products,rows]=await Promise.all([request('products?select=*&active=eq.true'),request('site_settings?key=eq.storefront&select=value')]);if(!Array.isArray(products)||!Array.isArray(rows)||!rows[0]?.value)throw Error('Unexpected store response');return {products,settings:rows[0].value}}
  function price(p,s,now=Date.now()){const base=Number(p.price),c=s.new_year_sale||{},percentage=Number(c.percent),ids=Array.isArray(c.products)?c.products:String(c.products||'').split(',').map(x=>x.trim()).filter(Boolean);const sale=c.enabled===true&&percentage>0&&percentage<90&&(!c.startsAt||Date.parse(c.startsAt)<=now)&&(!c.endsAt||Date.parse(c.endsAt)>=now)&&!p.id.startsWith('tester-pack-')&&(!ids.length||ids.includes('all')||ids.includes(p.id));return sale?Math.round(base*(1-percentage/100)/10)*10:base}
  function requireLive(){if(!live)throw Error('Private preview does not send production writes.')}
  async function placeOrder(payload){requireLive();return request('rpc/ps_redesign_place_order',{payload})}
  async function trackOrder(reference,contact){requireLive();return request('rpc/ps_redesign_track_order',{reference,contact})}
  async function getReviews(){return request('reviews?select=product_id,customer_name,rating,comment&is_approved=eq.true&limit=200')}
  async function submitReview(payload){requireLive();const res=await fetchFn(base+'/rest/v1/reviews',{method:'POST',headers:{...headers,Prefer:'return=minimal'},body:JSON.stringify(payload)});if(!res.ok)throw Error('Review submission failed')}
  return {live,readPublic,price,placeOrder,trackOrder,getReviews,submitReview};
}
if(typeof module!=='undefined'&&module.exports)module.exports={createBackend};
else{root.PSBackend=createBackend(root.PS_BACKEND_CONFIG||{},root.fetch.bind(root),location.hostname,root.PS_LIVE_RELEASE===true)}
})(typeof window!=='undefined'?window:globalThis);
