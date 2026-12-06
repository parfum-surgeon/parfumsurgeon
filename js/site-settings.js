/* Loads editable storefront content from Supabase with localStorage caching to prevent image/text flash on refresh. */
(async function(){
  const CACHE_KEY='ps_cached_settings_v1';
  const cfg=window.STORE_CONFIG;
  if(!cfg)return;

  function applySettings(s){
    if(!s)return;
    const set=(id,value)=>{const el=document.getElementById(id);if(el&&value&&el.textContent!==value)el.textContent=value};
    if(s.hero_title && !/find\s+your\s+signature\s+scent/i.test(s.hero_title)){
      set('storeHeroTitle',s.hero_title);
    }
    if(s.hero_text && s.hero_text.length < 95){
      set('storeHeroText',s.hero_text);
    }
    set('storeAboutText',s.about_text);
    // New brand hero (dashboard: Brand hero section)
    set('phTitleText',s.brand_hero_title);
    set('phTitleEm',s.brand_hero_title_em);
    set('phLead',s.brand_hero_text);
    if(s.new_year_sale!==undefined)window.__psSaleConfig=s.new_year_sale||null;
    if(s.logo_image && s.logo_image.includes('parfum-surgeon-logo.png')){
      document.querySelectorAll('.logo-link img, .footer-logo, #storeLogo').forEach(logo=>{
        if(logo.getAttribute('src')!==s.logo_image)logo.src=s.logo_image;
      });
      document.querySelectorAll('link[rel="icon"],meta[property="og:image"]').forEach(el=>el.setAttribute(el.tagName==='META'?'content':'href',s.logo_image));
    }
    const root=document.documentElement;
    if(s.logo_width_desktop)root.style.setProperty('--store-logo-width-desktop',Math.max(90,Math.min(360,Number(s.logo_width_desktop)))+'px');
    if(s.logo_width_mobile)root.style.setProperty('--store-logo-width-mobile',Math.max(80,Math.min(260,Number(s.logo_width_mobile)))+'px');
    if(s.logo_mobile_position){
      const pos=['left','center','right'].includes(s.logo_mobile_position)?s.logo_mobile_position:'center';
      root.style.setProperty('--store-logo-mobile-position',pos);
      root.dataset.logoMobilePosition=pos;
    }else{
      root.dataset.logoMobilePosition='center';
    }
    if(s.delivery_fee!==undefined)cfg.deliveryFee=Number(s.delivery_fee)||0;
    if(s.free_delivery_threshold!==undefined)cfg.freeDeliveryThreshold=s.free_delivery_threshold===null?null:Number(s.free_delivery_threshold);
    if(s.support_email){
      cfg.brand.email=s.support_email;
      cfg.brand.supportEmail=s.support_email;
      document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+s.support_email;a.textContent=s.support_email});
    }
    if(s.whatsapp_number){
      cfg.brand.whatsappNumber=s.whatsapp_number;
      const w=document.getElementById('whatsappFloat');
      if(w){w.href='https://wa.me/'+s.whatsapp_number.replace(/\D/g,'');w.style.display='flex'}
    }
    if(s.hero_image && !document.getElementById('heroFilm')){
      const heroImg=document.querySelector('img.tf-hero-media');
      if(heroImg){
        if(heroImg.getAttribute('src')!==s.hero_image)heroImg.src=s.hero_image;
      }else{
        const hero=document.querySelector('.hero');
        const nextBg='linear-gradient(90deg,rgba(6,6,8,.78) 0%,rgba(6,6,8,.34) 40%,rgba(6,6,8,.04) 68%,rgba(6,6,8,.08) 100%),url("'+s.hero_image.replace(/"/g,'%22')+'")';
        if(hero&&hero.style.backgroundImage!==nextBg)hero.style.backgroundImage=nextBg;
      }
    }
    if(s.campaign_women_image){
      const wImg=document.getElementById('campaignWomenImg');
      if(wImg&&wImg.getAttribute('src')!==s.campaign_women_image)wImg.src=s.campaign_women_image;
    }
    if(s.campaign_discovery_image){
      const dImg=document.getElementById('campaignDiscoveryImg');
      if(dImg&&dImg.getAttribute('src')!==s.campaign_discovery_image)dImg.src=s.campaign_discovery_image;
    }
    if(s.tagline)document.querySelectorAll('.hero .eyebrow').forEach(el=>el.textContent='Parfum Surgeon — '+s.tagline);
    window.__psHiddenImages=s.hidden_product_images||{};
    document.dispatchEvent(new CustomEvent('store:settings-updated',{detail:s}));
  }

  let cachedRaw=null;
  try{
    cachedRaw=localStorage.getItem(CACHE_KEY);
    if(cachedRaw)applySettings(JSON.parse(cachedRaw));
  }catch(e){}
  document.documentElement.classList.remove('ps-hydrating');

  if(!cfg?.backend?.supabaseUrl||!cfg?.backend?.supabaseAnonKey)return;
  try{
    const url=cfg.backend.supabaseUrl+'/rest/v1/site_settings?key=eq.storefront&select=value';
    const res=await fetch(url,{cache:'no-store',headers:{apikey:cfg.backend.supabaseAnonKey,Authorization:'Bearer '+cfg.backend.supabaseAnonKey}});
    if(!res.ok)throw new Error('Settings request failed: '+res.status);
    const rows=await res.json(),s=rows?.[0]?.value;if(!s)return;
    const nextRaw=JSON.stringify(s);
    try{localStorage.setItem(CACHE_KEY,nextRaw)}catch(e){}
    if(nextRaw!==cachedRaw)applySettings(s);
  }catch(e){console.warn('Store settings unavailable; using built-in content.',e)}
})();
