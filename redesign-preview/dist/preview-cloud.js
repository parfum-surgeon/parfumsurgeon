(function(){
'use strict';
if(location.hostname==='parfumsurgeon.store'||location.hostname==='www.parfumsurgeon.store')return;
const panel=document.querySelector('#cloud-preview');if(!panel)return;
const status=panel.querySelector('[role=status]'), login=panel.querySelector('form'), actions=panel.querySelector('.cloud-actions');
const config=window.PS_BACKEND_CONFIG, local=window.PSPreview;
const keys=['media','hero','product-settings','website-settings','deal-settings','custom-products','reviews','sale-config','placement-config','coupons','journal-drafts'];
let session=null;
const message=t=>status.textContent=t;
async function request(path,{method='GET',body,authorized=true,prefer}={}){
 const headers={apikey:config.supabaseAnonKey,'Content-Type':'application/json'};
 if(authorized){if(!session)throw Error('Sign in to your store admin account first.');headers.Authorization='Bearer '+session.access_token;}
 if(prefer)headers.Prefer=prefer;
 const res=await fetch(config.supabaseUrl+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 if(!res.ok)throw Error(res.status===401||res.status===403?'Admin sign-in or permissions required.':'Supabase request failed ('+res.status+').');
 return res.status===204||!res.headers.get('content-type')?.includes('json')?null:res.json();
}
function signedOut(){session=null;login.hidden=false;actions.hidden=true;}
login.addEventListener('submit',async e=>{e.preventDefault();let btn=login.querySelector('button');btn.disabled=true;try{
 const form=new FormData(login);session=await request('/auth/v1/token?grant_type=password',{method:'POST',authorized:false,body:{email:form.get('email'),password:form.get('password')}});
 if(!session?.user?.id||!session.access_token)throw Error('Sign-in did not return a session.');
 await request('/rest/v1/ps_preview_drafts?select=updated_at&limit=1');login.reset();login.hidden=true;actions.hidden=false;message('Signed in. Private draft storage available. The live storefront is unchanged.');
 }catch(err){signedOut();message(err.message)}finally{btn.disabled=false;login.querySelector('[name=password]').value=''}});
panel.querySelector('[data-cloud-save]').addEventListener('click',async()=>{try{
 const payload={schema:1,settings:{}};for(const k of keys){const v=await local.get(k);if(v!==undefined)payload.settings[k]=v}
 if(new Blob([JSON.stringify(payload)]).size>9500000)throw Error('Draft is too large for cloud JSON. Existing images are preserved locally; reduce new upload sizes before syncing.');
 await request('/rest/v1/ps_preview_drafts?on_conflict=owner_id',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:{owner_id:session.user.id,payload,updated_at:new Date().toISOString()}});
 message('Private draft saved. Live products, orders and payment settings were not changed.');
 }catch(err){message(err.message)}});
panel.querySelector('[data-cloud-restore]').addEventListener('click',async()=>{try{
 const rows=await request('/rest/v1/ps_preview_drafts?select=payload,updated_at&limit=1');if(!rows?.length){message('No private draft has been saved yet.');return}
 const data=rows[0].payload;if(data?.schema!==1||!data.settings||typeof data.settings!=='object')throw Error('Draft format not recognized.');
 if(!confirm('Restore saved settings in this browser? Existing asset files and local uploaded videos will not be deleted.'))return;
 for(const k of keys){if(Object.hasOwn(data.settings,k))await local.set(k,data.settings[k]);}message('Private draft restored. Reloading…');location.reload();
 }catch(err){message(err.message)}});
panel.querySelector('[data-cloud-signout]').addEventListener('click',()=>{signedOut();message('Signed out of private draft sync.')});
})();
