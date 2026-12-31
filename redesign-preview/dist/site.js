(async function(){
"use strict";
const data=window.PS_PRODUCTS||{},key=window.PSBackend?.live?"parfum-surgeon-bag-v3":"parfum-surgeon-preview-bag-v2";
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"Rs. "+Number(n).toLocaleString("en-PK");
const backend=window.PSBackend,live=backend?.live===true,local=window.PSPreview;let backendReady=!live,onlineSettings={},onlineProductSettings={},onlineMedia={},onlineReviews=[];
if(live){try{const response=await backend.readPublic();onlineSettings=response.settings;const active=new Set(response.products.map(p=>p.id));for(const p of response.products){if(!data[p.id])continue;data[p.id].stock=Number(p.stock);onlineProductSettings[p.id]={name:p.name,displayPrice:backend.price(p,onlineSettings),compare:Number(p.price),family:p.fragrance_family,short:p.short_description,description:p.description,personality:p.personality,occasions:p.occasions,notes:onlineSettings.redesign_notes?.[p.id]};}
 for(const id of Object.keys(data)){if(!active.has(id))data[id].stock=0}
 for(const [id,urls] of Object.entries(onlineSettings.redesign_media||{})){onlineMedia[id]=(Array.isArray(urls)?urls:[]).filter(x=>typeof x==='string'&&!/\.mp4(?:[?#]|$)|\.webm(?:[?#]|$)/i.test(x)).map((url,i)=>({url:url.startsWith('assets/')?'/'+url:url,label:i===0?'Catalog view':'Gallery '+(i+1)}))}
 try{onlineReviews=(await backend.getReviews()).map(r=>({product:r.product_id,name:r.customer_name,rating:r.rating,body:r.comment,status:'approved'}))}catch{}
 backendReady=true;
}catch(e){console.warn('Live data unavailable. Checkout disabled.');document.body.insertAdjacentHTML('afterbegin','<p class="demo-notice">Store connection unavailable. Please try again before ordering.</p>')}}
const store=live?{safeUrl:u=>local.safeUrl(u)||(typeof u==='string'&&u.startsWith(PS_BACKEND_CONFIG.supabaseUrl+'/storage/v1/object/public/product-images/')),get:async k=>({media:onlineMedia,reviews:onlineReviews,hero:{desktop:onlineSettings.redesign_hero_desktop,mobile:onlineSettings.redesign_hero_mobile},'website-settings':{heroTitle:onlineSettings.brand_hero_title||onlineSettings.hero_title,heroText:onlineSettings.brand_hero_text||onlineSettings.hero_text,announcement:onlineSettings.redesign_announcement,testerTitle:onlineSettings.redesign_tester_title,testerText:onlineSettings.redesign_tester_text,saleTitle:onlineSettings.new_year_sale?.title,saleText:onlineSettings.new_year_sale?.text,whatsapp:String(onlineSettings.whatsapp_number||'').replace(/\D/g,''),delivery:onlineSettings.delivery_fee,easypaisaName:onlineSettings.easypaisa_name,jazzcashName:onlineSettings.jazzcash_name,easypaisaNumber:onlineSettings.easypaisa_number,jazzcashNumber:onlineSettings.jazzcash_number},'product-settings':onlineProductSettings,'deal-settings':onlineSettings.redesign_deals||{}}[k]),set:async()=>{throw Error('Not available in public storefront')}}:local;
let reviews=[];try {
 const settings=await store.get('media')||{};
 reviews=await store.get('reviews')||[];
 const hero=await store.get('hero');
 if(store.safeUrl(hero?.desktop)){const el=$('.wide-campaign-media picture img');if(el)el.src=hero.desktop;const big=$('.wide-campaign-media picture source[media="(min-width:1900px)"]');if(big)big.srcset=hero.desktop}
 if(store.safeUrl(hero?.mobile)){const el=$('.wide-campaign-media picture source');if(el)el.srcset=hero.mobile}
 for(const [id,raw] of Object.entries(settings)){
  const pics=Array.isArray(raw)?raw.filter(x=>store.safeUrl(x.url)):[];
  if(!pics.length||!data[id])continue;
  data[id].image=pics[0].url;
  $$('[data-id]').filter(c=>c.dataset.id===id).forEach(c=>{const a=$('.primary',c),b=$('.lifestyle',c);if(a)a.src=pics[0].url;if(b)b.src=(pics[1]||pics[0]).url});
  const pdp=$('[data-product-id]');if(pdp?.dataset.productId===id){
   const thumbs=$('.gallery-thumbs',pdp),stage=$('.stage',pdp);
   const old=$$('[data-gallery-item]',stage);old.forEach(x=>x.remove());
   thumbs.innerHTML=pics.map((x,i)=>`<button class="gallery-thumb" data-slide="${i}" aria-pressed="${i===0}" aria-label="${esc(x.label)}"><img src="${esc(x.url)}" alt=""></button>`).join('');
   stage.insertAdjacentHTML('afterbegin',pics.map((x,i)=>`<div class="gallery-item" style="width:100%;height:100%" data-gallery-item="${i}" ${i?'hidden':''}><img src="${esc(x.url)}" alt="${esc(data[id].name+' — '+x.label)}"></div>`).join(''));
   const count=$('[data-gallery-count]',pdp);if(count)count.textContent='1 / '+pics.length;
  }
 }
}catch(e){console.warn('Preview local data unavailable',e)}

/* Browser-local merchandising settings from the control center. */
let website={},productSettings={},dealSettings={};try{
 website={...{"easypaisaNumber": "03234028507", "easypaisaName": "", "jazzcashNumber": "03234028507", "jazzcashName": "Parfum Surgeon"},...Object.fromEntries(Object.entries(await store.get('website-settings')||{}).filter(([,v])=>v!==undefined&&v!==null))};productSettings=await store.get('product-settings')||{};dealSettings=await store.get('deal-settings')||{};
 const replaceText=(selector,value,root=document)=>{if(typeof value==='string'&&value.trim())$$(selector,root).forEach(el=>el.textContent=value)};
 const priceMarkup=(price,compare)=>'<span>'+money(price)+'</span>'+(Number(compare)>Number(price)?'<s>'+money(compare)+'</s>':'');
 replaceText('.announcement-track span:first-child',website.announcement);replaceText('.wide-campaign-copy h1',website.heroTitle);replaceText('.wide-campaign-copy p',website.heroText);replaceText('.tester-hero h1',website.testerTitle);replaceText('.tester-hero p',website.testerText);replaceText('.sale-heading h2',website.saleTitle);replaceText('.sale-heading p:not(.eyebrow)',website.saleText);
 if(/^\d{10,15}$/.test(website.whatsapp||''))$$('a[href^="https://wa.me/"]').forEach(a=>a.href='https://wa.me/'+website.whatsapp);
 for(const [id,p] of Object.entries(productSettings)){if(!data[id])continue;const d=data[id];if(p.name)d.name=p.name;if(Number.isFinite(p.displayPrice)&&p.displayPrice>=0)d.price=p.displayPrice;
  $$('[data-id]').filter(c=>c.dataset.id===id).forEach(c=>{replaceText('h3 a',p.name,c);replaceText('.card-family',p.family,c);if(p.family)c.dataset.family=p.family;c.dataset.search=[c.dataset.search,p.name,p.family,...(p.notes||[])].filter(Boolean).join(' ').toLowerCase();c.dataset.price=d.price;const el=$('.price',c);if(el&&Number.isFinite(p.displayPrice))el.innerHTML=priceMarkup(d.price,p.compare);if(p.notes)$$('.notes-panel dd',c).forEach((x,i)=>x.textContent=p.notes[i]||'');const save=c.closest('.sale-item')?.querySelector('.sale-saving');if(save&&Number.isFinite(p.compare))save.textContent='Save '+money(Math.max(0,p.compare-d.price))});
  const pdp=$('[data-product-id]');if(pdp?.dataset.productId===id){replaceText('h1',p.name,pdp);replaceText('.description',p.description,pdp);if(p.family)replaceText('.product-sub',p.family+' · '+d.size,pdp);if(Number.isFinite(p.displayPrice))$('.pdp-price',pdp).innerHTML=priceMarkup(d.price,p.compare);if(p.notes)$$('.note-stack span',pdp).forEach((x,i)=>x.textContent=p.notes[i]||'');if(p.short)replaceText('.pdp-editorial p:first-of-type',p.short);if(p.family)replaceText('.pdp-editorial h2',p.family);if(p.personality||p.occasions){const item=$$('.accordions details',pdp)[1]?.querySelector('p');if(item)item.textContent=[p.personality,p.occasions].filter(Boolean).join(' · ')}}
 }
 for(const set of window.PS_SETS||[]){const d=dealSettings[set.id]||{},sum=set.items.reduce((n,id)=>n+data[id].price,0);$$('[data-set-id]').filter(el=>el.dataset.setId===set.id).forEach(el=>{replaceText('h3 a,h1',d.name,el);replaceText('.eyebrow',d.sub,el);replaceText('.set-detail-copy > p:nth-of-type(2)',d.description,el);const price=$('.price',el);if(price&&set.items.some(id=>Number.isFinite(productSettings[id]?.displayPrice))){const reg=set.items.reduce((n,id)=>n+Number(productSettings[id]?.compare||data[id].price),0);price.innerHTML=priceMarkup(sum,reg)};const list=$('.gift-names',el);if(list)list.textContent=set.items.map(id=>data[id].name).join(' + ');$$('.set-includes a',el).forEach((a,i)=>{const item=data[set.items[i]];if(item){$('strong',a).textContent=item.name;a.lastElementChild.textContent=money(item.price)}})})}
 const family=$('#family-filter');if(family){const options=new Set($$('.product-card').map(c=>c.dataset.family));for(const x of options)if(x&&![...family.options].some(o=>o.value===x))family.add(new Option(x,x))}
}catch(e){console.warn('Local merchandising settings unavailable',e)}
const baseDelivery=Number.isFinite(Number(website.delivery))&&website.delivery!==undefined?Math.max(0,Number(website.delivery)):250;
const payForm=$('#checkout-form');if(payForm){function paymentHint(){const method=new FormData(payForm).get('payment'),hint=$('#payment-hint'),ref=$('#payment-reference');ref.hidden=method==='cod';if(live){const input=ref.querySelector('input');if(input)input.required=method!=='cod';}const wallet=['easypaisa','jazzcash'].includes(method);hint.textContent=live?(wallet?(website[method+'Number']?'Transfer to '+(website[method+'Name']?website[method+'Name']+' · ':'')+website[method+'Number']+'. Payment remains pending until manually verified.':'Wallet unavailable. Choose cash on delivery.'):'Pay the courier on delivery.'):wallet?((website[method+'Number'])?'Configured preview wallet: '+(website[method+'Name']?website[method+'Name']+' · ':'')+website[method+'Number']+'. Do not transfer money in this preview.':'Wallet recipient details are not configured. You can still complete a demo order.'):'No payment is collected in this preview.'}payForm.addEventListener('change',paymentHint);paymentHint()}
/* Locally uploaded films. Actual file only, never a synthetic photo motion. */
try{
 const pdp=$('[data-product-id]');if(pdp){const id=pdp.dataset.productId,film=await store.get('film:'+id);if(film instanceof Blob&&['video/mp4','video/webm'].includes(film.type)){
 const stage=$('.stage',pdp),thumbs=$('.gallery-thumbs',pdp),n=stage.querySelectorAll('[data-gallery-item]').length,poster=$('.gallery-thumb img',pdp)?.src||data[id].image;
 if(n&&poster){const vsrc=URL.createObjectURL(film);thumbs.insertAdjacentHTML('beforeend','<button class="gallery-thumb" data-slide="'+n+'" aria-label="Product video" aria-pressed="false"><img src="'+esc(poster)+'" alt=""><span class="video-thumb-label">Play</span></button>');stage.insertAdjacentHTML('afterbegin','<div class="gallery-item" data-gallery-item="'+n+'" style="width:100%;height:100%" hidden><video src="'+esc(vsrc)+'" poster="'+esc(poster)+'" controls playsinline muted preload="none" aria-label="Product video"></video><span class="stage-tag">Product video</span></div>');const item=stage.firstElementChild;stage.insertBefore(item,$('.gallery-controls',stage));$('[data-gallery-count]',pdp).textContent='1 / '+(n+1)}
 }}
 const heroMedia=$('.wide-campaign-media');if(heroMedia){const match=matchMedia('(max-width:800px)'),desktop=await store.get('film:hero-desktop'),mobile=await store.get('film:hero-mobile');let current=null;function refreshHero(){const film=match.matches?(mobile||desktop):(desktop||mobile);const previous=heroMedia.querySelector('video[data-local-film]');if(previous){previous.remove();if(current)URL.revokeObjectURL(current)}if(film instanceof Blob&&['video/mp4','video/webm'].includes(film.type)){current=URL.createObjectURL(film);const v=document.createElement('video');v.dataset.localFilm='true';v.className='campaign-film';v.controls=true;v.playsInline=true;v.muted=true;v.preload='none';v.src=current;v.poster=heroMedia.querySelector('img')?.currentSrc||'';v.setAttribute('aria-label','Homepage campaign film');heroMedia.prepend(v);const pic=heroMedia.querySelector('picture');if(pic)pic.hidden=true}else{const pic=heroMedia.querySelector('picture');if(pic)pic.hidden=false}}refreshHero();match.addEventListener('change',refreshHero)}
}catch(e){console.warn('Local video unavailable',e)}

const published=id=>reviews.filter(r=>r.product===id&&r.status==='approved'&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
function renderRatings(){
 $$('[data-rating-id]').forEach(el=>{const rows=published(el.dataset.ratingId);el.hidden=!rows.length;if(rows.length)el.textContent='★ '+(rows.reduce((n,r)=>n+r.rating,0)/rows.length).toFixed(1)+' · '+rows.length+' review'+(rows.length===1?'':'s')});
 const section=$('[data-review-product]');if(!section)return;if(live){const f=$('[data-review-form]',section);if(f)f.hidden=true}const rows=published(section.dataset.reviewProduct);
 $('[data-review-summary]',section).textContent=rows.length?'★ '+(rows.reduce((n,r)=>n+r.rating,0)/rows.length).toFixed(1)+' / 5 · '+rows.length+' moderated preview review'+(rows.length===1?'':'s'):'No published reviews yet.';
 $('[data-review-list]',section).innerHTML=rows.map(r=>`<article class="customer-review"><strong>${esc(r.name)}</strong><span aria-label="${r.rating} out of 5 stars">${'★'.repeat(r.rating)+'☆'.repeat(5-r.rating)}</span><p>${esc(r.body)}</p></article>`).join('');
}
renderRatings();
$('[data-review-form]')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f),rating=Number(d.get('rating')),status=$('[data-review-status]',f);if(!Number.isInteger(rating)||rating<1||rating>5)return;try{const all=await store.get('reviews')||[];all.push({id:crypto.randomUUID(),product:f.closest('[data-review-product]').dataset.reviewProduct,name:String(d.get('name')).trim(),body:String(d.get('body')).trim(),rating,status:'pending'});await store.set('reviews',all);f.reset();status.textContent='Saved locally for moderation.'}catch{status.textContent='Unable to save review.'}});
$$('.sale-section').forEach(section=>{const row=$('.sale-carousel',section);$('[data-carousel-prev]',section).onclick=()=>row.scrollBy({left:-row.clientWidth*.75,behavior:'smooth'});$('[data-carousel-next]',section).onclick=()=>row.scrollBy({left:row.clientWidth*.75,behavior:'smooth'})});
$$('[data-featured]').forEach(b=>b.addEventListener('click',()=>{$$('[data-featured]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('[data-featured-panel]').forEach(x=>x.hidden=x.dataset.featuredPanel!==b.dataset.featured)}));
let bag=[];
try{const stored=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(stored))bag=stored.filter(i=>i&&data[i.id]&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=99&&Array.isArray(i.scents));}catch{}
const uniqueKey=(id,scents=[])=>id+"|"+scents.slice().sort().join(",");
function save(){try{localStorage.setItem(key,JSON.stringify(bag))}catch{}updateCount()}
function updateCount(){$$("[data-bag-count]").forEach(el=>el.textContent=String(bag.reduce((sum,x)=>sum+x.qty,0)))}
let timer;function toast(msg){const t=$(".toast");if(!t)return;t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3600)}
function add(id,qty=1,scents=[]){const p=data[id];if(!p)return false;if(live&&(!backendReady||p.stock<=0)){toast('This product is not available right now.');return false}if(p.picks&&scents.length!==p.picks){toast("Choose "+p.picks+" fragrances first.");return false}const k=uniqueKey(id,scents),item=bag.find(i=>uniqueKey(i.id,i.scents)===k);if(item)item.qty=Math.min(99,item.qty+qty);else bag.push({id,qty,scents:scents.slice()});save();toast(p.name+" added to your bag.");return true}
updateCount();
const menu=$(".menu-toggle");menu?.addEventListener("click",()=>{const nav=$("#main-nav"),open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"Close":"Menu"});
$$(".notes-toggle").forEach(b=>b.addEventListener("click",()=>{const card=b.closest(".product-card"),open=card.classList.toggle("notes-open");b.setAttribute("aria-expanded",String(open));b.querySelector("span").textContent=open?"−":"+";if(!open)b.blur()}));
$$("[data-quick-add]").forEach(b=>b.addEventListener("click",()=>add(b.dataset.quickAdd)));
$$("[data-quick-buy]").forEach(b=>b.addEventListener("click",()=>{if(add(b.dataset.quickBuy))location.href="/checkout.html"}));
$$("[data-set-add]").forEach(b=>b.addEventListener("click",()=>{const ids=b.dataset.setAdd.split(',');if(ids.length&&ids.every(id=>data[id]&&!data[id].picks)){ids.forEach(id=>add(id));toast(ids.length+" fragrances added to your bag.")}}));
const grid=$(".product-grid"),search=$("#search"),sort=$("#sort");if(grid&&search&&sort){
 const original=$$(".product-card",grid),controls=["#category-filter","#family-filter","#gender-filter","#price-filter"].map(s=>$(s));
 const value=i=>controls[i]?.value||"";
 function filter(){const q=search.value.trim().toLowerCase(),range=value(3).split("-").map(Number);let items=original.slice();
 if(sort.value==="price-low")items.sort((a,b)=>Number(a.dataset.price)-Number(b.dataset.price));
 if(sort.value==="price-high")items.sort((a,b)=>Number(b.dataset.price)-Number(a.dataset.price));
 if(sort.value==="name")items.sort((a,b)=>a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent));
 let count=0;items.forEach(c=>{const p=Number(c.dataset.price),matches=(!q||q.split(/\s+/).every(w=>c.dataset.search.includes(w)))&&(!value(0)||c.dataset.category===value(0))&&(!value(1)||c.dataset.family===value(1))&&(!value(2)||c.dataset.gender===value(2))&&(!value(3)||(p>=range[0]&&p<range[1]));c.hidden=!matches;count+=Number(matches);grid.append(c)});
 $(".filter-count").textContent=count+" product"+(count===1?"":"s");$(".empty-search").hidden=count!==0}
 search.addEventListener("input",filter);[sort,...controls].filter(Boolean).forEach(x=>x.addEventListener("change",filter));$(".clear-filters")?.addEventListener("click",()=>{search.value="";sort.value="featured";controls.filter(Boolean).forEach(x=>x.value="");filter()});
}
if(live){$$("[data-quick-add],[data-quick-buy]").forEach(b=>{const p=data[b.dataset.quickAdd||b.dataset.quickBuy];if(!backendReady||p?.stock<=0){b.disabled=true;b.textContent="Unavailable"}})}
const pdp=$("[data-product-id]");if(pdp){
 const id=pdp.dataset.productId;let qty=1;const output=$("[data-quantity]",pdp);
 $$("[data-qty]",pdp).forEach(b=>b.addEventListener("click",()=>{qty=Math.max(1,Math.min(99,qty+Number(b.dataset.qty)));output.textContent=qty}));
 const thumbs=$$("[data-slide]",pdp),slides=$$("[data-gallery-item]",pdp);let slide=0;
 function selectSlide(i){if(!slides.length)return;slide=(i+slides.length)%slides.length;thumbs.forEach((b,n)=>b.setAttribute("aria-pressed",String(n===slide)));slides.forEach((item,n)=>{item.hidden=n!==slide;if(item.hidden)item.querySelector('video')?.pause()});const count=$("[data-gallery-count]",pdp);if(count)count.textContent=(slide+1)+" / "+slides.length}
 thumbs.forEach((b,i)=>b.addEventListener("click",()=>selectSlide(i)));
 $("[data-gallery-prev]",pdp)?.addEventListener("click",()=>selectSlide(slide-1));
 $("[data-gallery-next]",pdp)?.addEventListener("click",()=>selectSlide(slide+1));
 $(".gallery",pdp)?.addEventListener("keydown",e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selectSlide(slide+(e.key==='ArrowRight'?1:-1))}});
 const stage=$(".stage",pdp);let swipeStart=null;
 stage?.addEventListener('touchstart',e=>{if(!e.target.closest('button,video')&&e.touches.length===1)swipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else swipeStart=null},{passive:true});
 stage?.addEventListener('touchend',e=>{if(!swipeStart)return;const t=e.changedTouches[0],dx=t.clientX-swipeStart.x,dy=t.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>1.4*Math.abs(dy))selectSlide(slide+(dx<0?1:-1))},{passive:true});
 stage?.addEventListener('touchcancel',()=>{swipeStart=null},{passive:true});
 const addBtn=$("[data-add-product]",pdp),buyBtn=$("[data-buy-now]",pdp),chooser=$("[data-pick]",pdp);let chosen=[];
 if(chooser){const required=Number(chooser.dataset.pick),inputs=$$("input[type=checkbox]",chooser);function update(){chosen=inputs.filter(i=>i.checked).map(i=>i.value);$("[data-selected-count]",chooser).textContent=chosen.length;const limit=chosen.length>=required;inputs.forEach(i=>i.disabled=limit&&!i.checked);addBtn.disabled=buyBtn.disabled=chosen.length!==required}inputs.forEach(i=>i.addEventListener("change",update));update()}
 if(live&&(!backendReady||data[id].stock<=0)){addBtn.disabled=buyBtn.disabled=true;addBtn.textContent="Unavailable"}
 addBtn.addEventListener("click",()=>add(id,qty,chosen));
 buyBtn.addEventListener("click",()=>{if(add(id,qty,chosen))location.href="/checkout.html"});
}
const subtotal=()=>bag.reduce((s,i)=>s+data[i.id].price*i.qty,0);const delivery=()=>bag.length&&!(live&&onlineSettings.free_delivery_threshold!==null&&onlineSettings.free_delivery_threshold!==undefined&&subtotal()>=Number(onlineSettings.free_delivery_threshold))?baseDelivery:0;
const summary=(checkout=false)=>{const sum=subtotal(),ship=delivery();return `<aside class="order-summary"><h2>Order summary</h2><dl><dt>Subtotal</dt><dd>${money(sum)}</dd><dt>Delivery</dt><dd>${money(ship)}</dd><dt class="total">Total</dt><dd class="total">${money(sum+ship)}</dd></dl>${checkout?"<p class='mini-desc'>Demo total only. No payment is collected.</p>":"<a class='btn' href='/checkout.html'>Preview checkout</a><a class='btn btn-outline' href='/collections/all.html'>Continue shopping</a>"}</aside>`};
const bagView=$("[data-bag-view]");function renderBag(){if(!bagView)return;if(!bag.length){bagView.innerHTML='<div class="empty-state"><h2>Your bag is empty</h2><p>Find your signature fragrance.</p><a class="btn" href="/collections/all.html">Explore fragrances</a></div>';return}
bagView.innerHTML=`<div class="bag-layout"><div>${bag.map((i,n)=>{const p=data[i.id],scents=i.scents.map(id=>data[id]?.name).filter(Boolean);return `<article class="bag-line"><a href="/products/${esc(i.id)}.html"><img src="${esc(p.image)}" alt="${esc(p.name)}"></a><div><h3><a href="/products/${esc(i.id)}.html">${esc(p.name)}</a></h3><p>${esc(p.size)}${scents.length?" · "+esc(scents.join(", ")):""}</p><div class="qty"><button data-adjust="-1" data-index="${n}" aria-label="Decrease quantity">−</button><output>${i.qty}</output><button data-adjust="1" data-index="${n}" aria-label="Increase quantity">+</button></div><button class="remove" data-remove="${n}">Remove</button></div><div class="line-price">${money(p.price*i.qty)}</div></article>`}).join("")}</div>${summary()}</div>`;
$$("[data-adjust]",bagView).forEach(b=>b.addEventListener("click",()=>{const i=bag[Number(b.dataset.index)];if(i)i.qty=Math.min(99,Math.max(1,i.qty+Number(b.dataset.adjust)));save();renderBag()}));
$$("[data-remove]",bagView).forEach(b=>b.addEventListener("click",()=>{bag.splice(Number(b.dataset.remove),1);save();renderBag()}));
}renderBag();
const checkout=$("[data-checkout-view]");if(checkout){if(!bag.length){checkout.innerHTML='<div class="empty-state"><h2>Your bag is empty</h2><a class="btn" href="/collections/all.html">Browse fragrances</a></div>'}else{$("[data-checkout-summary]").innerHTML=summary(true);$("#checkout-form").addEventListener("submit",async e=>{e.preventDefault();const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;try{const fields=Object.fromEntries(new FormData(btn.form));let order;if(live){if(!backendReady)throw Error('Store connection unavailable');const requestKey='ps-order-request-key';let ref=sessionStorage.getItem(requestKey);if(!ref){ref='PS-'+crypto.randomUUID().replace(/-/g,'').slice(0,20).toUpperCase();sessionStorage.setItem(requestKey,ref)}const result=await backend.placeOrder({order_id:ref,fields,method:fields.payment,items:bag.map(i=>({id:i.id,qty:i.qty,scents:i.scents})),expected_total:subtotal()+delivery()});order={id:result.order_id,contact:fields.email};sessionStorage.removeItem(requestKey)}else order=await PSOrders.add(bag.map(i=>({id:i.id,name:data[i.id].name,qty:i.qty,price:data[i.id].price,scents:i.scents})),subtotal()+delivery(),new FormData(btn.form).get('payment'),Object.fromEntries(new FormData(btn.form)));bag=[];save();checkout.hidden=true;checkout.style.display="none";$("#order-success").hidden=false;$("#demo-order-reference").textContent=order.id+' · '+order.contact;$("#demo-track-link").href='/track-order.html?ref='+encodeURIComponent(order.id);toast(live?"Order received.": "Demo complete — no real order sent.")}catch{btn.disabled=false;toast(live?'Order not confirmed. Please verify your details, pricing or connection and retry.':'Unable to save demo order locally.')}});}}
})();
