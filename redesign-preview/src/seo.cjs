const fs=require('fs'),path=require('path'),productQuestions=require('./product-questions.cjs');
const PREVIEW='https://parfum-surgeon-design-preview-2027.gohar-ali-7553.chatgpt.site',PUBLIC='https://parfumsurgeon.store';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const compact=s=>String(s||'').replace(/\s+/g,' ').trim();
const truncate=(s,max=158)=>s.length<=max?s:s.slice(0,max-1).replace(/\s+\S*$/,'')+'…';
const category=p=>p.id.startsWith('tester-')?'Discovery':p.gender==='men'?'Men':p.gender==='women'?'Women':'Unisex';
const catalogId=id=>['tester-pack-men-5','tester-pack-women-5'].includes(id)?'tester-pack-5':id;
const image=p=>p.id==='cool-water-99'?'/assets/cool-water-99-catalog-v27.webp':'/assets/'+catalogId(p.id)+'-catalog.webp';
const labels={all:'All fragrances',men:'Men’s fragrances',women:'Women’s fragrances',unisex:'Unisex fragrances',discovery:'Discovery sets'};
const pageInfo={
 'index.html':['Perfumes in Pakistan | Parfum Surgeon','Explore Parfum Surgeon’s 50ml fragrances and discovery sets. Find ELAN, men’s, women’s and unisex scents, with delivery across Pakistan.','/assets/gifting-hero.webp'],
 'deals.html':['Perfume deals and fragrance pairings | Parfum Surgeon','Explore signature 50ml duos, trios and current catalogue offers in Pakistan. Compare existing individual fragrance prices.','/assets/office-evening-duo-reference.webp'],
 'gifts.html':['Perfume gifts in Pakistan | Parfum Surgeon','Explore signature fragrances, full-size fragrance pairings and 5ml discovery gifts for every preference.','/assets/gifting-hero.webp'],
 'testers.html':['5ml perfume testers and discovery sets | Parfum Surgeon','Try 5ml atomisers before choosing a 50ml fragrance. Select custom packs or curated discovery sets in Pakistan.','/assets/tester-pack-5-lifestyle.webp'],
 'sets/his-and-hers.html':['His & Hers fragrance duo | Parfum Surgeon','Discover The Antidote and The Serum, two original 50ml Parfum Surgeon fragrances in a thoughtful signature pairing.','/assets/his-hers-duo-reference.webp'],
 'sets/office-to-evening.html':['Office to Evening fragrance duo | Parfum Surgeon','Explore The Antidote and The Prescription, a signature pairing of two 50ml fragrances from Parfum Surgeon.','/assets/office-evening-duo-reference.webp'],
 'sets/discovery-trio.html':['Discovery Trio 3 × 50ml | Parfum Surgeon','Explore The Antidote, The Prescription and The Compound as a full-size signature fragrance trio.','/assets/full-size-discovery-trio-reference.webp'],
 'about.html':['About our Lahore fragrance house | Parfum Surgeon','Meet Parfum Surgeon, a Lahore fragrance house with a collection of signature perfumes and pocket-size discovery atomisers.'],
 'fragrance-guide.html':['How to choose a perfume | Parfum Surgeon','Compare fresh, woody, floral and amber scents. Understand top, heart and base notes and try fragrances in 5ml discovery sets.'],
 'delivery-info.html':['Delivery across Pakistan | Parfum Surgeon','Parfum Surgeon dispatches from Lahore with a flat PKR 250 delivery charge nationwide. Read coverage and order tracking details.'],
 'return-policy.html':['Returns and exchanges | Parfum Surgeon','Learn how unopened Parfum Surgeon perfume bottles can be returned or exchanged within 30 days and how to request assistance.'],
 'contact.html':['Contact Parfum Surgeon | Customer care','Contact Parfum Surgeon in Lahore for perfume selection, delivery and order support.'],
 'privacy-policy.html':['Privacy policy | Parfum Surgeon','Learn how Parfum Surgeon handles personal information.'],
 'terms.html':['Terms and conditions | Parfum Surgeon','Read the terms and conditions of Parfum Surgeon.'],
 'track-order.html':['Track your order | Parfum Surgeon','Track a sample order in this private storefront preview.'],
 'bag.html':['Shopping bag | Parfum Surgeon','Review the products in your private demo shopping bag.'],
 'checkout.html':['Checkout preview | Parfum Surgeon','Private checkout demonstration. No payments or orders are processed.'],
 '404.html':['Page not found | Parfum Surgeon','Find the fragrance collection or return to the homepage.'],
 'journal.html':['Fragrance journal | Parfum Surgeon','Practical perfume guides: choosing a signature scent, understanding fragrance notes, wearing fragrance and perfume prices in Pakistan.'],
 'journal/perfume-prices.html':['Perfume prices in Pakistan | Parfum Surgeon','Compare the current catalog prices of Parfum Surgeon’s 50ml perfumes and 5ml discovery sets in Pakistani rupees.'],
 'journal/how-to-choose-a-signature-scent.html':['How to choose your signature scent | Parfum Surgeon','Choose a fragrance by family, daily occasions and how the notes develop on your skin. Explore 5ml samples before buying 50ml.'],
 'journal/perfume-notes-explained.html':['Perfume notes explained | Parfum Surgeon','Understand top, heart and base notes, how they develop and how to compare fresh, woody, amber and floral fragrances.'],
 'journal/how-to-make-perfume-last-longer.html':['Make the most of your perfume | Parfum Surgeon','Learn fragrance application and storage tips to help preserve your perfume and enjoy its scent as it develops.']
};
for(const set of require('./sets.json'))if(!pageInfo['sets/'+set.id+'.html'])pageInfo['sets/'+set.id+'.html']=[set.name+' | Parfum Surgeon',set.description,set.image];
const legacyJournal=require('./legacy-journal.json'),newJournal=require('./new-journal.json');
const legacyBaseline=require('./release/legacy-seo-baseline.json').pages;
const oldPaths=new Set(legacyBaseline.map(p=>new URL(p.url).pathname));
const canonicalProductionPath=route=>{const product=route.match(/^\/products\/([^/]+)\.html$/);if(product&&oldPaths.has('/pages/'+product[1]))return '/pages/'+product[1];const candidate='/pages'+route.replace(/\.html$/,'');return oldPaths.has(candidate)?candidate:route};
const journalMeta=['The Journal: Fragrance Guides & Rituals | Parfum Surgeon',"The Parfum Surgeon Journal: considered guides to choosing a signature scent, perfume notes, concentrations, wearing fragrance in Pakistan's climate, weddings and gifting.",'/assets/journal/tailoring.webp'];
pageInfo['pages/blog.html']=pageInfo['journal.html']=journalMeta;
pageInfo['fragrance-notes.html']=['Fragrance Notes Library: Perfume Notes & Accords | Parfum Surgeon','Explore 19 perfume notes, from citrus and vanilla to oud, amber, jasmine and musk. Discover matching Parfum Surgeon fragrances in Pakistan.','/assets/note-library/amber.webp'];
for(const a of legacyJournal)pageInfo['pages/journal/'+a.id+'.html']=pageInfo['journal/'+a.id+'.html']=[a.metaTitle,a.description,a.image];
for(const a of newJournal)pageInfo['journal/'+a.id+'.html']=[a.metaTitle,a.description,a.image];
const nonIndexable=new Set(['bag.html','checkout.html','404.html','track-order.html']);
const publicPaths=[];
function seo(html,file,products){
 if(!file.endsWith('.html'))return html;
 const oldJournalArticle=legacyJournal.find(a=>file==='pages/journal/'+a.id+'.html'||file==='journal/'+a.id+'.html');
 const journalArticle=oldJournalArticle||newJournal.find(a=>file==='journal/'+a.id+'.html');
 const alias=file==='journal.html'||(oldJournalArticle&&file.startsWith('journal/'));
 const route=file==='index.html'?'/':file==='journal.html'?'/pages/blog.html':oldJournalArticle?'/pages/journal/'+oldJournalArticle.id+'.html':'/'+file;
 const productionRoute=route==='/pages/blog.html'?'/pages/blog':oldJournalArticle?'/pages/journal/'+oldJournalArticle.id:canonicalProductionPath(route);
 const url=PREVIEW+route;
 const p=products.find(p=>file==='products/'+p.id+'.html');
 const k=file.match(/^collections\/(\w+)\.html$/)?.[1];
 let title,description,img='/assets/elan-hero.webp',name;
 if(p){
   const kind=p.id.startsWith('tester-')?'Discovery set':p.gender==='men'?'Men’s perfume':p.gender==='women'?'Women’s perfume':'Unisex perfume';
   title=p.id.startsWith('tester-')?p.name+' | Parfum Surgeon Pakistan':p.name+' '+p.size+' '+kind+' | Parfum Surgeon';
   description=p.name+' · '+p.size+' · Rs. '+p.displayPrice.toLocaleString('en-PK')+'. '+compact(p.short);
   name=p.name;img=image(p);
 }else if(k){
   name=labels[k];title=name+' in Pakistan | Parfum Surgeon';
   description=k==='discovery'?'Explore 3, 5, 6 and 7-piece discovery sets with 5ml atomisers; choose a scent before committing to a full 50ml bottle.': 'Shop '+name.toLowerCase()+' from Parfum Surgeon. Compare scent notes, fragrance families and 50ml perfume prices, with delivery across Pakistan.';
   img=k==='women'?'/assets/pink-flora-lifestyle.webp':k==='unisex'?'/assets/midnight-after-hours-lifestyle.webp':k==='discovery'?'/assets/tester-pack-3-lifestyle.webp':'/assets/elan-hero.webp';
 }else{const a=pageInfo[file]||[file.replace(/[-/]/g,' ').replace('.html','')+' | Parfum Surgeon','Explore Parfum Surgeon fragrances.'];title=a[0];description=a[1];img=a[2]||img;name=title.split(' | ')[0]}
 const heroKind=({'deals.html':'deals','gifts.html':'gifts','testers.html':'testers','track-order.html':'tracking','about.html':'story','pages/blog.html':'journal','journal.html':'journal','fragrance-notes.html':'notes'})[file];
 if(heroKind&&fs.existsSync(path.join(__dirname,'..','dist','assets','editorial-hero-'+heroKind+'.webp')))img='/assets/editorial-hero-'+heroKind+'.webp';
 description=truncate(compact(description));
 const entityOrg={'@type':'Organization','@id':PREVIEW+'/#organization',name:'Parfum Surgeon',foundingDate:'2026',url:PREVIEW+'/',logo:PREVIEW+'/assets/brand-logo.png',email:'parfumsurgeon@gmail.com',address:{'@type':'PostalAddress',addressLocality:'Lahore',addressCountry:'PK'}};
 const web={'@type':'WebSite','@id':PREVIEW+'/#website',url:PREVIEW+'/',name:'Parfum Surgeon',inLanguage:'en-PK',publisher:{'@id':entityOrg['@id']}};
 const webPage={'@type':k?'CollectionPage':'WebPage','@id':url+'#webpage',url,name,description,isPartOf:{'@id':web['@id']},inLanguage:'en-PK',primaryImageOfPage:{'@type':'ImageObject',url:PREVIEW+img}};
 const graph=[entityOrg,web,webPage];
 if(file!=='index.html'&&!nonIndexable.has(file)){
   const crumbs=[{name:'Home',item:PREVIEW+'/'}];
   if(p){let cat=p.id.startsWith('tester-')?'discovery':p.gender;crumbs.push({name:labels[cat],item:PREVIEW+'/collections/'+cat+'.html'})}
   if(file.startsWith('sets/'))crumbs.push({name:'Fragrance pairings',item:PREVIEW+'/deals.html'});
   if(file.startsWith('journal/')||file.startsWith('pages/journal/'))crumbs.push({name:'Fragrance journal',item:PREVIEW+'/pages/blog.html'});
   crumbs.push({name,item:url});
   graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))});webPage.breadcrumb={'@id':url+'#breadcrumb'};
 }
 if(p){
   const obj={'@type':'Product','@id':url+'#product',name:p.name,sku:p.id,description:compact(p.description),image:[PREVIEW+image(p),PREVIEW+(p.id==='cool-water-99'?'/assets/cool-water-99-lifestyle-v27.webp':'/assets/'+p.id+'-lifestyle.webp'),...['original',fs.existsSync(path.join(__dirname,'..','dist','assets','gallery',p.id+'-packaging.webp'))?'packaging':'daylight','detail'].map(t=>['/assets/gallery/'+p.id+'-'+t+'-hd.webp','/assets/gallery/'+p.id+'-'+t+'.webp'].find(u=>fs.existsSync(path.join(__dirname,'..','dist',u.slice(1))))).filter(Boolean).map(u=>PREVIEW+u)],brand:{'@type':'Brand',name:'Parfum Surgeon'},category:category(p)+' fragrance',size:p.size,additionalProperty:[{'@type':'PropertyValue',name:'Fragrance family',value:p.family},...(p.notes||[]).map((v,i)=>({'@type':'PropertyValue',name:['Top notes','Heart notes','Base notes'][i],value:v}))],offers:{'@type':'Offer',url,price:p.displayPrice,priceCurrency:'PKR',seller:{'@id':entityOrg['@id']}}};graph.push(obj);webPage.mainEntity={'@id':obj['@id']};graph.push({'@type':'FAQPage','@id':url+'#faq',mainEntity:productQuestions(p).map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
 }else if(k){const items=products.filter(p=>k==='all'||(k==='discovery'?p.id.startsWith('tester-'):!p.id.startsWith('tester-')&&p.gender===k));graph.push({'@type':'ItemList','@id':url+'#products',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,url:PREVIEW+'/products/'+p.id+'.html',name:p.name}))});webPage.mainEntity={'@id':url+'#products'}}
 if(journalArticle){
  const a=journalArticle;
  const article={'@type':'Article','@id':url+'#article',headline:a.title,description:a.description,image:[PREVIEW+a.image],datePublished:a.datePublished,dateModified:a.dateModified,author:{'@id':entityOrg['@id']},publisher:{'@id':entityOrg['@id']},mainEntityOfPage:{'@id':webPage['@id']},inLanguage:'en-PK'};
  graph.push(article);webPage.mainEntity={'@id':article['@id']};
  if(a.faq?.length)graph.push({'@type':'FAQPage','@id':url+'#faq',mainEntity:a.faq});
 }else if(file==='fragrance-notes.html'){
  const notes=require('./notes.json');graph.push({'@type':'ItemList','@id':url+'#notes',numberOfItems:notes.length,itemListElement:notes.map((n,i)=>({'@type':'ListItem',position:i+1,name:n.title,url:PREVIEW+'/products/'+n.products[0]+'.html'}))});webPage.mainEntity={'@id':url+'#notes'};
 }
 if(!nonIndexable.has(file)&&!alias)publicPaths.push(productionRoute);
 const head='<meta name="robots" content="noindex,nofollow,noarchive"><meta name="description" content="'+esc(description)+'"><title>'+esc(title)+'</title><link rel="canonical" href="'+esc(url)+'"><meta property="og:type" content="'+(p?'product':journalArticle?'article':'website')+'"><meta property="og:site_name" content="Parfum Surgeon"><meta property="og:locale" content="en_PK"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(url)+'"><meta property="og:image" content="'+esc(PREVIEW+img)+'"><meta property="og:image:alt" content="'+esc(name)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(description)+'"><meta name="twitter:image" content="'+esc(PREVIEW+img)+'">'+(p?'<meta property="product:price:amount" content="'+p.displayPrice+'"><meta property="product:price:currency" content="PKR">':'')+(!nonIndexable.has(file)?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>':'');
 return html.replace(/<meta name="robots"[^>]*><meta name="description"[^>]*><title>[\s\S]*?<\/title>/,head);
}
function release(dir,products){
 fs.mkdirSync(dir,{recursive:true});
 const paths=[...new Set([...oldPaths,...publicPaths])].sort();
 const original=fs.readFileSync(path.join(__dirname,'release','legacy-sitemap.xml'),'utf8');
 const extra=paths.filter(p=>!oldPaths.has(p)).map(p=>'  <url><loc>'+PUBLIC+p+'</loc></url>').join('\n');
 const sitemap=original.replace(/<\/urlset>\s*$/,extra+'\n</urlset>\n');
 fs.writeFileSync(path.join(dir,'sitemap.xml'),sitemap);
 fs.writeFileSync(path.join(dir,'canonical-inventory.json'),JSON.stringify({legacyCount:oldPaths.size,total:paths.length,existing:[...oldPaths],new:paths.filter(p=>!oldPaths.has(p)),note:'Production-only candidate. Retain every old URL; verify each new route is live and canonical before submission.'},null,2)+'\n');
 fs.writeFileSync(path.join(dir,'robots.txt'),'# Production candidate only. Do NOT deploy to the private preview.\nUser-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /checkout\nDisallow: /bag\nSitemap: '+PUBLIC+'/sitemap.xml\n');
 const redirects={};
 for(const p of products){const old='/pages/'+p.id;if(oldPaths.has(old))redirects['/products/'+p.id+'.html']=old}
 for(const id of ['about','fragrance-guide','delivery-info','contact','return-policy','privacy-policy','terms','track-order'])if(oldPaths.has('/pages/'+id))redirects['/'+id+'.html']='/pages/'+id;
 redirects['/journal.html']='/pages/blog';
 for(const a of legacyJournal)redirects['/journal/'+a.id+'.html']='/pages/journal/'+a.id;
 // Existing editorial/keyword landing pages remain separate pages, not generic redirects.
 fs.writeFileSync(path.join(dir,'redirects.json'),JSON.stringify({status:301,redirects,legacyProductQuery:'Map /product.html?id=<catalog-id> to its existing /pages/<catalog-id> canonical when present; otherwise route to the approved new /products/<catalog-id>.html. Only accept known catalogue IDs.',unmapped:['/pages/account','/pages/wishlist','/admin.html','/checkout.html'],note:'Retain existing functional routes and backend when integrating; do not redirect tracking/account to unrelated content. Confirm hosting supports permanent redirects. No redirects are active on the live domain.'},null,2)+'\n');
 const llms=['# Parfum Surgeon','> Fragrance house in Lahore, Pakistan. Signature fragrances in 50ml bottles and discovery sets of 5ml atomisers. This is a production candidate based on the approved catalogue; verify current prices and availability before launch.','','## Useful pages',...paths.filter(p=>!p.startsWith('/products/')).map(p=>'- ['+(p==='/'?'Home':p.replaceAll('/',' ').replaceAll('-',' ').replace('.html','').trim())+']('+PUBLIC+p+')'),'','## Fragrances',...products.map(p=>'- ['+p.name+']('+PUBLIC+canonicalProductionPath('/products/'+p.id+'.html')+'): '+p.size+'; '+p.family+'; PKR '+p.displayPrice+(p.notes?'; top: '+p.notes[0]+'; heart: '+p.notes[1]+'; base: '+p.notes[2]:'')+'.'),'','## Customer care','- Delivery: nationwide Pakistan, PKR 250.','- Unopened bottles: 30-day returns/exchanges subject to the return policy.','- Contact: parfumsurgeon@gmail.com.','','This optional file is supplementary documentation, not a replacement for crawlable HTML or a guarantee of AI search placement.'];
 fs.writeFileSync(path.join(dir,'llms.txt'),llms.join('\n')+'\n');
 fs.writeFileSync(path.join(dir,'LAUNCH.md'), '# SEO release checklist (not active)\n\n- Review the private preview and verify approved product images, prices, discounts, stock and policy details.\n- Preserve the current live checkout, order tracking, backend, admin, analytics and customer account functionality. Never replace these with the preview demo.\n- When the owner approves launch, switch indexable canonical, social and structured-data origins to https://parfumsurgeon.store and remove noindex ONLY from public content. Keep checkout, bag, admin and account out of the index.\n- Implement and test 301 redirects from redirects.json; preserve functioning legacy routes. Confirm all migrated paths return 200 or one-hop 301.\n- Serve the production robots.txt and sitemap.xml, verify sitemap URLs and structured data. Submit sitemap in Google Search Console after launch, not before. Request indexing for key product pages and check errors.\n- Review search performance, canonical selection, mobile usability, CWV and merchant listings over time. No guaranteed ranking or AI search citation.\n');
}
module.exports={seo,release};
