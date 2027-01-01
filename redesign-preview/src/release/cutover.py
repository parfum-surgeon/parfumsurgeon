"""Generate production storefront without removing legacy media or ranked routes."""
from pathlib import Path
import json,re,shutil,html as h,subprocess,math
from lxml import html,etree
root=Path(__file__).resolve().parents[3]; dist=root/'redesign-preview/dist'; release=Path(__file__).parent
legacy=json.loads((release/'legacy-seo-baseline.json').read_text())['pages']
baseline={x['file']:x for x in legacy}
mapping=json.loads((release/'redirects.json').read_text())['redirects']
mapping['/pages/blog.html']='/pages/blog'
for p in (dist/'pages/journal').glob('*.html'):mapping['/'+str(p.relative_to(dist))]='/'+str(p.relative_to(dist)).removesuffix('.html')
snapshot=json.loads((release/'production-catalog-snapshot.json').read_text())
sale_ids={id for id in snapshot if id.startswith('the-')}
def price(id):
 row=snapshot.get(id)
 if not row:return None
 return math.floor(float(row['price'])*.85/10+.5)*10 if id in sale_ids else int(row['price'])
domain='https://parfumsurgeon.store'
preview='https://parfum-surgeon-design-preview-2027.gohar-ali-7553.chatgpt.site'
# Preserve original bytes: reuse identical paths; different originals get separate immutable names.
collisions={}
for p in (dist/'assets').rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(dist); dest=root/rel
 if dest.exists():
  if dest.read_bytes()!=p.read_bytes():collisions['/'+str(rel)]='/redesign-preview/dist/'+str(rel)
 else:dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
def rewrite(s):
 s=s.replace(preview,domain)
 for a,b in collisions.items():s=s.replace(a,b)
 # Canonical hrefs, not indiscriminate replacements of JS regex.
 for a,b in mapping.items():s=s.replace(a+'"',b+'"').replace(a+'#',b+'#')
 return s.replace("/pages/pages/","/pages/")
for name in ('site.css','site.js','catalog.js','backend.js','backend-config.js','preview-data.js','order-preview.js'):
 s=rewrite((dist/name).read_text())
 if name=='backend-config.js':s+='\nwindow.PS_LIVE_RELEASE=true;\n'
 if name=='preview-data.js':s=s.replace(r'^\/assets\/',r'^\/(?:redesign-preview\/dist\/)?assets\/')
 if name=='site.js':
  s=s.replace("const key=window", "const key=window")
  # Existing storefront's legacy buy-now state is consumed, with no orders sent until confirm.
  s=s.replace("const uniqueKey=", """if(live&&location.pathname==='/checkout.html'){try{const q=JSON.parse(sessionStorage.getItem('parfumSurgeonBuyNow')||'null');if(q&&data[q.productId]&&!data[q.productId].picks){bag=[{id:q.productId,qty:Math.min(99,Math.max(1,Number(q.qty)||1)),scents:[]}];sessionStorage.removeItem('parfumSurgeonBuyNow')}}catch{}}\nconst uniqueKey=""")
  s=s.replace("p.legacy?'/product.html?id='", "p.legacy?'/product.html?id='")
  s=s.replace("+' verified review'", "+' moderated review'")
 (root/name).write_text(s)
# Preview-only labels and fake sample-copy removed from public routes, not private preview.
repls={
 'THE NEW YEAR EDIT · PROPOSED OFFERS':'THE NEW YEAR EDIT','Optional demo reference':'Transaction reference','Preview our proposed New Year offers.':'Explore current New Year offers.','PRIVATE PREVIEW':'PARFUM SURGEON','NO LIVE ORDERS':'PAKISTAN',
 'Private preview. Orders disabled.':'Parfum Surgeon.',
 'Use sample details only. No real orders, payments, phone numbers or addresses are submitted.':'Enter your delivery details. Your order is confirmed after submission.',
 'Private preview. Only demo orders created in this browser can be tracked. For your real order, use the existing live store.':'Enter the order reference and email or phone used at checkout.',
 'This is a private demonstration. Items are stored only in this browser; no payment or order will be sent.':'Review your fragrances before proceeding to checkout.',
 'Reference copy from the existing store; this preview does not accept orders or contact submissions.':'',
 'Sample email':'Email address','Sample phone':'Phone number','Sample transaction reference':'Transaction reference',
 'Cash on delivery (demo)':'Cash on delivery','Easypaisa (demo)':'EasyPaisa','JazzCash (demo)':'JazzCash',
 'Complete demo order':'Place order','Checkout preview':'Checkout','Private checkout demonstration. No payments or orders are processed.':'Secure checkout for Parfum Surgeon orders in Pakistan.',
 'Track a sample order in this private storefront preview.':'Track your Parfum Surgeon order using your reference and contact details.',
 'Private design preview · No live checkout':'Fragrances delivered across Pakistan',
 'Private design preview':'Parfum Surgeon',
}
# Preserve verification and analytics tags from legacy site.
old=html.fromstring(subprocess.check_output(['git','show','origin/main:index.html'],cwd=root))
verification=[etree.tostring(e,encoding='unicode',method='html') for e in old.xpath('//meta[@name="google-site-verification"]')]
for f in sorted(dist.rglob('*.html')):
 rel=str(f.relative_to(dist))
 if rel in ('admin.html','product-preview.html'):continue
 path='/'+rel; canonical=mapping.get(path,path)
 if rel=='index.html':canonical='/'
 dest=root/(canonical.lstrip('/')+('.html' if not canonical.endswith(('.html','/')) else '') if canonical!='/' else 'index.html')
 s=rewrite(f.read_text())
 for a,b in repls.items():s=s.replace(a,b)
 # Explicit canonical identity; preserve ranked metadata from the actual old route.
 doc=html.fromstring(s)
 head=doc.find('head')
 if head is None:raise RuntimeError(rel)
 old_key=str(dest.relative_to(root))
 b=baseline.get(old_key)
 noindex=rel in ('404.html','bag.html','checkout.html','track-order.html','products/cool-water-99.html') or canonical=='/pages/track-order'
 for m in head.xpath('./meta[@name="robots"]'):m.set('content','noindex,follow' if noindex else 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1')
 for m in head.xpath('./link[@rel="canonical"]'):m.set('href',domain+canonical)
 for m in head.xpath('./meta[@property="og:url"]'):m.set('content',domain+canonical)
 if b:
  # Keep established titles and keyword metadata; avoid stale product price in meta text.
  if b.get('title'):head.find('title').text=b['title']
  if b.get('description') and not re.search(r'PKR\s*[\d,]+',b['description'],re.I):
   for m in head.xpath('./meta[@name="description"]'):m.set('content',b['description'])
  if b.get('keywords'):etree.SubElement(head,'meta',name='keywords',content=b['keywords'])
 # Keep Google verification and site analytics integration intact.
 if rel=='index.html':
  for v in verification:head.append(html.fromstring(v))
 etree.SubElement(head,'script',src='/config/store-config.js',defer='defer').text=''
 etree.SubElement(head,'script',src='/js/analytics.js?v=1',defer='defer').text=''
 # Publish real catalogue prices, including fallback for slow devices.
 for e in doc.xpath('//*[@data-id or @data-product-id]'):
  id=e.get('data-id') or e.get('data-product-id')
  if not id:continue
  n=price(id)
  if n is None:
   for btn in e.xpath('.//button[@data-quick-add or @data-quick-buy or @data-add-product or @data-buy-now]'):
    btn.set('disabled','disabled');btn.text='Unavailable'
   continue
  if e.get('data-price'):e.set('data-price',str(n))
  for pricebox in e.xpath('.//*[contains(concat(" ",normalize-space(@class)," ")," price ")]'):
   for child in list(pricebox):pricebox.remove(child)
   pricebox.text=None
   etree.SubElement(pricebox,'span').text='Rs. '+format(n,',')
   if snapshot[id]['price']>n:etree.SubElement(pricebox,'s').text='Rs. '+format(int(snapshot[id]['price']),',')
 # Actual legacy FAQs remain visible on redesigned canonical pages (not hidden SEO text).
 if b and canonical.startswith('/pages/') and rel.startswith('products/'):
  try:
   original=html.fromstring(subprocess.check_output(['git','show','origin/main:'+old_key],cwd=root))
   faq=original.xpath('//section[contains(concat(" ",normalize-space(@class)," ")," ps-faq ")]')
   main=doc.find('body').find('main')
   if faq and main is not None:
    section=etree.SubElement(main,'section',{'class':'shell section policy'})
    etree.SubElement(section,'h2').text='More about '+rel.split('/')[-1].removesuffix('.html').replace('-',' ').title()
    for detail in faq[0].xpath('.//details'):
     question=detail.xpath('./summary')
     if question and question[0].text_content().strip() not in doc.text_content():section.append(detail)
    if len(section)==1:main.remove(section)
  except (subprocess.CalledProcessError,AttributeError):pass

 # Product / Offer structured data is dynamically priced by production DB, remove stale preview offers.
 for script in head.xpath('./script[@type="application/ld+json"]'):
  try:
   j=json.loads(script.text or '{}')
   for x in j.get('@graph',[]):
    if x.get('@type')=='Product':
     id=x.get('sku');n=price(id)
     if n is None:x.pop('offers',None)
     else:x['offers']={'@type':'Offer','url':domain+canonical,'priceCurrency':'PKR','price':n,'availability':'https://schema.org/'+('InStock' if snapshot[id]['stock']>0 else 'OutOfStock')}
   script.text=json.dumps(j,ensure_ascii=False)
  except Exception:pass
 # Remove only preview-only copy, not any physical media.
 for e in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," footer-bottom ")]'):
  for t in e.xpath('.//span'):
   if 'preview' in t.text_content().lower():t.text='Fragrances delivered across Pakistan'
 # Add accessible links to unchanged authenticated account and wishlist.
 for nav in doc.xpath('//footer//ul')[-1:]:
  for label,url in [('My account','/pages/account.html'),('Wishlist','/pages/wishlist.html')]:
   li=etree.SubElement(nav,'li');etree.SubElement(li,'a',href=url).text=label
 # old URLs and alias copies; canonical signals only one URL.
 output='<!doctype html>\n'+html.tostring(doc,encoding='unicode',method='html')
 dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(output)
 alias=root/rel
 if alias!=dest:alias.parent.mkdir(parents=True,exist_ok=True);alias.write_text(output)
# Existing robots policy stays, preview paths excluded by noindex metadata, discovery sitemap extended.
tree=etree.parse(str(release/'sitemap.xml'))
for node in tree.xpath('//*[local-name()="url"]'):
 loc=node.xpath('./*[local-name()="loc"]/text()')[0]
 if loc.endswith('/products/cool-water-99.html'):node.getparent().remove(node)
tree.write(str(root/'sitemap.xml'),encoding='UTF-8',xml_declaration=True)
