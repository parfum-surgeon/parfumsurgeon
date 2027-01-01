const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dist=path.resolve(__dirname,'../dist'),get=f=>fs.readFileSync(path.join(dist,f),'utf8');
const notes=require('./notes.json'),articles=require('./legacy-journal.json'),products=require('./catalog.json');
const canonical=h=>h.match(/<link rel="canonical" href="([^"]+)"/)[1];
assert.equal(notes.length,19);
assert.equal(articles.length,8);
const notePage=get('fragrance-notes.html');
assert.equal((notePage.match(/class="note-tile"/g)||[]).length,19);
for(const n of notes){assert(fs.existsSync(path.join(dist,'assets/note-library',n.id+'.webp')));for(const id of n.products){assert(products.some(p=>p.id===id));assert(notePage.includes('/products/'+id+'.html'));assert(fs.existsSync(path.join(dist,'products',id+'.html')))}}
const home=get('index.html');
assert.equal((home.match(/class="note-tile"/g)||[]).length,10);
assert.equal((home.match(/class="mood-tile"/g)||[]).length,6);
assert(home.includes('From the journal'));
assert.equal((get('pages/blog.html').match(/class="journal-card"/g)||[]).length,11);
assert.equal(canonical(get('pages/blog.html')),canonical(get('journal.html')));
for(const a of articles){const primary=get('pages/journal/'+a.id+'.html');assert(primary.includes(a.content));assert(primary.includes('"@type":"Article"'));assert.equal(canonical(primary),canonical(get('journal/'+a.id+'.html')))}
const gift=get('gifts.html');assert(gift.includes('data-gift-toggle')&&gift.includes('data-gift-scene'));const script=get('site.js').split('const giftScene=')[1].split('// Celebration motion')[0];
function testGift(reduced){let click;const scene={dataset:{open:'false'}},button={textContent:'Open the gift box',attributes:{},setAttribute(k,v){this.attributes[k]=v},addEventListener(type,fn){assert.equal(type,'click');click=fn}};vm.runInNewContext('const giftScene='+script,{$:s=>s.includes('scene')?scene:button,window:{matchMedia:()=>({matches:reduced})}});assert.equal(scene.dataset.open,String(reduced));click();assert.equal(scene.dataset.open,String(!reduced));assert.equal(button.attributes['aria-expanded'],String(!reduced));click();assert.equal(scene.dataset.open,String(reduced));}
testGift(false);testGift(true);
console.log('Editorial checks passed: all note links, legacy article bodies/canonicals, homepage and gift state/accessible motion toggle.');
const newArticles=require('./new-journal.json');
for(const f of ['deals.html','testers.html','gifts.html','about.html','track-order.html','journal.html','pages/blog.html','fragrance-notes.html']){
 const h=get(f);assert(h.includes('editorial-bleed'),f);assert(h.includes('<picture><source media="(max-width: 800px)"'),f);assert(h.includes('fetchpriority="high"'),f);
}
for(const a of newArticles){const h=get('journal/'+a.id+'.html');assert(h.includes(a.content));assert(h.includes('"@type":"Article"'));assert(h.includes('"@type":"FAQPage"'));}
for(const p of products){const h=get('products/'+p.id+'.html');assert(h.includes('product-answers'),p.id);assert(h.includes('"@type":"FAQPage"'),p.id);}
console.log('Verified eight full-bleed page routes, both new articles, and all product FAQ markup.');
