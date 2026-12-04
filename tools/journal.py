import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from shell import head, header, footer, esc, ORG, SITE, crumbs

ROOT = Path(sys.argv[1])
OUT = ROOT / "pages" / "journal"
OUT.mkdir(parents=True, exist_ok=True)
DATE = "2026-12-05"

P = lambda pid, name: f'<a href="../{pid}.html">{name}</a>'

ARTICLES = [
dict(
 slug="how-to-choose-a-signature-scent", kind="The Guide", img="lifestyle/tailoring.jpg",
 title="How to Choose a Signature Scent",
 seo="How to Choose a Signature Perfume: A Considered Guide | Parfum Surgeon",
 desc="A considered guide to finding your signature perfume: how to read fragrance families, test on skin, and choose a scent for climate, occasion and character.",
 minutes=6,
 takeaways=["Start with the fragrance family you already gravitate towards, not with a bottle.",
            "Always test on skin and judge the scent after two to four hours, not in the first minute.",
            "Choose for where you will wear it most: office, evenings, or warm weather.",
            "A 5ml Discovery Set lets you wear several candidates for days before committing."],
 body=f"""
<p>A signature scent is not the most expensive bottle on the shelf, nor the one everyone else is wearing. It is the fragrance people come to associate with you, the one that enters a room a moment before you do and lingers a little after you leave. Finding it takes a little patience and a better method than spraying a blotter in a shop.</p>

<h2>1. Begin with a family, not a bottle</h2>
<p>Every perfume belongs to a broad olfactory family. Knowing yours narrows the field quickly.</p>
<ul>
<li><strong>Fresh and citrus:</strong> bright, clean and effortless, ideal for daytime and heat. Try {P("the-dosage","THE DOSAGE")} or {P("the-elixir","THE ELIXIR")}.</li>
<li><strong>Woody and amber:</strong> warm, resinous and grounded, with quiet authority. Try {P("the-antidote","THE ANTIDOTE")}.</li>
<li><strong>Spiced and oriental:</strong> rich, enveloping and made for cooler evenings. Try {P("the-prescription","THE PRESCRIPTION")} or {P("the-compound","THE COMPOUND")}.</li>
<li><strong>Floral and fruity:</strong> luminous, elegant and graceful. Try {P("the-serum","THE SERUM")}.</li>
</ul>
<p>Think of the scents you already enjoy: a freshly peeled orange, a cedar wardrobe, vanilla in a dessert, a garden after rain. They point you to your family.</p>

<h2>2. Test on skin, then wait</h2>
<p>A fragrance changes as it dries. The first minute is dominated by the <a href="perfume-notes-explained.html">top notes</a>, the lightest and most fleeting materials. The true character emerges in the heart after twenty minutes or so, and the base, which is what others will remember, settles in after two to four hours.</p>
<p>Spray once on the inside of the wrist, resist rubbing, and live with it for an afternoon. If you still enjoy it at the end of the day, it is a serious candidate.</p>

<h2>3. Choose for your life, not for a moment</h2>
<p>Consider where you will wear it most. A dense, spiced amber that is magnificent at a winter wedding can feel heavy in a Lahore office in June. Many people keep two signatures: a fresh one for daylight and a warmer one for evenings. Our guide to <a href="how-to-make-perfume-last-longer.html">wearing perfume in Pakistan's heat</a> goes further.</p>

<h2>4. Let character decide</h2>
<p>Once you have two or three contenders, ask which feels most like you on an ordinary day. A signature should feel like an extension of your personality: composed, assured and entirely your own, rather than a costume.</p>

<h2>5. Wear before you commit</h2>
<p>The surest method is to wear each candidate for several days. Our <a href="../ad-tester-packs.html">Discovery Sets</a> contain 5ml glass atomisers filled from the same parfum batches as the 50ml bottles: three scents for PKR 699, or five for PKR 999.</p>
""",
 faq=[("How do I find my signature perfume?", "Identify the fragrance family you are drawn to (fresh, woody, spiced or floral), test two or three candidates on skin, judge each after several hours, and wear your favourites for a few days before buying a full bottle."),
      ("How long should I wait before judging a perfume?", "Wait at least two hours. The opening top notes fade within minutes; the heart and base notes, which define how a perfume really smells on you, take two to four hours to settle."),
      ("Should I have more than one signature scent?", "Many people keep two: a fresh scent for daytime and warm weather, and a warmer woody or spiced scent for evenings and winter.")],
 related=["the-antidote", "the-dosage", "the-serum"]),

dict(
 slug="perfume-notes-explained", kind="The Craft", img="notes/jasmine.jpg",
 title="Top, Heart and Base Notes, Explained",
 seo="Perfume Notes Explained: Top, Heart and Base Notes | Parfum Surgeon",
 desc="What are top, heart and base notes? A clear explanation of the fragrance pyramid, how a perfume evolves on skin, and how to read notes before you buy.",
 minutes=5,
 takeaways=["Top notes are the opening: bright, volatile and gone within 15 to 30 minutes.",
            "Heart notes form the character of a perfume and last several hours.",
            "Base notes are the foundation and the part people remember; they can last all day.",
            "Read the base notes first: they tell you how a perfume will smell for most of the day."],
 body=f"""
<p>Every fine fragrance is composed in layers. Perfumers describe these layers as a pyramid, with the lightest materials at the top and the richest at the base. Understanding the pyramid is the single most useful skill when choosing a perfume.</p>

<h2>Top notes: the opening</h2>
<p>Top notes are the first impression. They are made of small, volatile molecules that evaporate quickly, usually within fifteen to thirty minutes. Citrus, aromatic herbs, light spices and sparkling fruit are typical. In {P("the-dosage","THE DOSAGE")}, a burst of citrus zest opens the composition; in {P("the-remedy","THE REMEDY")}, it is black pepper.</p>

<h2>Heart notes: the character</h2>
<p>As the top notes fade, the heart emerges. This is the true personality of a fragrance and it lasts for several hours. Florals such as peony, magnolia, rose and jasmine live here, as do warm spices and leather. The heart of {P("the-serum","THE SERUM")} is peony and magnolia; the heart of {P("the-catalyst","THE CATALYST")} is supple leather.</p>

<h2>Base notes: the signature</h2>
<p>Base notes are the heaviest materials (woods, resins, amber, vanilla, musk) and they anchor everything above them. They develop slowly and can remain on skin all day and on fabric for longer still. This is the part of a perfume other people remember. Amber and dark woods form the base of {P("the-antidote","THE ANTIDOTE")}; amber and woods also close {P("the-compound","THE COMPOUND")}.</p>

<h2>How to read a pyramid before you buy</h2>
<p>Read from the bottom up. If you love the base notes, you will probably enjoy the perfume for most of the day, even if the opening is not immediately to your taste. A perfume chosen only for its top notes often disappoints an hour later.</p>
<p>Each Parfum Surgeon product page shows its full olfactory pyramid, with a photograph of every note. Start with {P("the-antidote","THE ANTIDOTE")} or browse <a href="../../index.html#ingredients">the library of notes</a> on our homepage.</p>
""",
 faq=[("What are top, heart and base notes in perfume?", "They are the three stages of a fragrance. Top notes are the light opening that fades within about 30 minutes, heart notes are the main character lasting several hours, and base notes are the rich foundation that can last all day."),
      ("Which perfume notes last the longest?", "Base notes last longest: woods, amber, resins, vanilla, musk, leather and tobacco. Perfumes with rich bases generally have the best longevity."),
      ("Why does perfume smell different after an hour?", "Because the volatile top notes evaporate first, revealing the heart and then the base. The scent you smell after an hour is closer to the perfume's true character.")],
 related=["the-serum", "the-catalyst", "the-compound"]),

dict(
 slug="how-to-make-perfume-last-longer", kind="The Ritual", img="lifestyle/lahore-dusk.jpg",
 title="How to Make Perfume Last in Pakistan's Heat",
 seo="How to Make Perfume Last Longer in Hot Weather (Pakistan) | Parfum Surgeon",
 desc="Practical ways to make perfume last longer in Pakistan's heat and humidity: where to apply, how to prepare skin, storage, concentration and the best notes for summer.",
 minutes=6,
 takeaways=["Apply to moisturised skin straight after a shower; dry skin lets fragrance evaporate faster.",
            "Spray pulse points (neck, collarbone, inner elbows) and once on clothing.",
            "Never rub your wrists together; it crushes the top notes.",
            "Store bottles away from heat and sunlight, never in a car.",
            "Parfum concentration and woody, amber or musk bases last longest."],
 body=f"""
<p>Heat and humidity are hard on fragrance. Warm skin projects scent more strongly, but it also makes it evaporate faster, so a perfume that lasts all day in a cool climate can fade by lunchtime in a Karachi summer. A few simple habits make a remarkable difference.</p>

<h2>Prepare the skin</h2>
<p>Fragrance holds best on hydrated skin. Apply perfume within a few minutes of a shower, after an unscented moisturiser. Oily or well-moisturised skin holds scent noticeably longer than dry skin.</p>

<h2>Apply where it matters</h2>
<p>Spray three or four times on pulse points: the sides of the neck, the collarbone, the inner elbows and behind the ears. These areas are warm, so they diffuse scent gently through the day. A single spray on clothing, at the collar or scarf, adds hours, because fabric holds fragrance longer than skin. Test on an inconspicuous area first with delicate fabrics.</p>

<h2>Do not rub</h2>
<p>Rubbing your wrists together creates friction and heat that breaks down the delicate top notes. Spray, and let it dry naturally.</p>

<h2>Choose the right concentration</h2>
<p>Concentration matters more than anything else. Parfum and Eau de Parfum contain a higher proportion of aromatic oils than Eau de Toilette, so they last longer. Read our explanation of <a href="parfum-vs-eau-de-parfum.html">perfume concentrations</a>. Every Parfum Surgeon signature is blended at parfum concentration and is built to last 10 to 12 hours or more on skin.</p>

<h2>Choose the right notes for summer</h2>
<p>Fresh citrus and aquatic notes feel wonderful in the heat but are naturally lighter. For daytime longevity, look for a fresh opening resting on a woody or musky base, such as {P("the-dosage","THE DOSAGE")}, {P("the-elixir","THE ELIXIR")} or {P("the-panacea","THE PANACEA")}. Save dense ambers and vanillas for evenings and cooler months.</p>

<h2>Store your bottle properly</h2>
<p>Light, heat and air are the enemies of perfume. Keep bottles in their box, in a cupboard, away from windows and bathrooms. Never leave perfume in a car in summer: a few hours on a hot day can permanently alter the scent.</p>

<h2>Carry a refill</h2>
<p>For long days, a 5ml atomiser in a pocket or handbag lets you refresh before the evening. Our <a href="../ad-tester-packs.html">Discovery Sets</a> are made for exactly this.</p>
""",
 faq=[("How can I make my perfume last longer in summer?", "Apply after a shower to moisturised skin, spray pulse points and once on clothing, avoid rubbing, choose a parfum or eau de parfum concentration, and store the bottle away from heat."),
      ("Where should I spray perfume to make it last?", "On pulse points (the neck, collarbone, inner elbows and behind the ears) and lightly on clothing, which holds fragrance longer than skin."),
      ("How long do Parfum Surgeon perfumes last?", "Parfum Surgeon signatures are blended at parfum concentration and are formulated to last 10 to 12 hours or more on skin, and longer on fabric.")],
 related=["the-dosage", "the-elixir", "the-panacea"]),

dict(
 slug="best-perfumes-for-weddings-in-pakistan", kind="The Occasion", img="lifestyle/celebration.jpg",
 title="What to Wear to a Wedding: Perfumes for Every Function",
 seo="Best Perfumes for Weddings in Pakistan: Mehndi, Baraat and Walima | Parfum Surgeon",
 desc="Choosing perfume for a Pakistani wedding: which scents suit the mehndi, baraat and walima, how much to apply, and our signatures for each function.",
 minutes=5,
 takeaways=["Mehndi: bright, joyful scents with fruit or spice.",
            "Baraat: rich, resinous and commanding for a formal evening.",
            "Walima: refined and polished; warm but not overpowering.",
            "Indoors and in crowds, apply three sprays rather than six."],
 body=f"""
<p>A Pakistani wedding is not one occasion but several, each with its own mood, dress and hour. The right fragrance changes accordingly, from the colour and music of the mehndi to the formality of the baraat and the elegance of the walima.</p>

<h2>The mehndi: joyful and bright</h2>
<p>The mehndi is festive, often outdoors and full of movement. Choose something vivid and sociable, with fruit or spice that matches the energy of the evening. {P("the-formula","THE FORMULA")} opens with dark plum and warm spice; {P("the-serum","THE SERUM")} is luminous and floral for women.</p>

<h2>The baraat: rich and commanding</h2>
<p>The baraat is the most formal night. Sherwanis, heavy embroidery and cool winter air call for depth. Woody ambers and tobacco-leather compositions carry presence without shouting. Consider {P("the-antidote","THE ANTIDOTE")} or {P("the-catalyst","THE CATALYST")}.</p>

<h2>The walima: refined and polished</h2>
<p>The walima is elegant and composed. Choose a warm, polished signature that sits close to the skin: {P("the-prescription","THE PRESCRIPTION")}, with its saffron-like heart, or the smoked woods and musk of {P("the-remedy","THE REMEDY")}.</p>

<h2>For the groom and the bride</h2>
<p>Many couples choose a scent to wear only on their wedding days, so that it will forever recall them. If that appeals, choose early and wear it once or twice beforehand to be sure it suits you.</p>

<h2>A note on quantity</h2>
<p>Wedding halls are warm and crowded. With a parfum concentration, three sprays (neck, chest and one on clothing) are enough for the whole evening.</p>

<h2>As a gift</h2>
<p>A fragrance is one of the most personal wedding gifts. If you are unsure of their taste, a <a href="../ad-tester-packs.html">Discovery Set</a> lets the couple choose. See also <a href="perfume-gifting-guide.html">our gifting guide</a>.</p>
""",
 faq=[("Which perfume is best for a wedding in Pakistan?", "For the baraat and winter evenings choose rich woody, amber or tobacco-leather scents such as THE ANTIDOTE or THE CATALYST. For the mehndi choose brighter fruity or spiced scents such as THE FORMULA, and for women THE SERUM."),
      ("How much perfume should I wear to a wedding?", "With a parfum concentration, three sprays are usually enough: the sides of the neck, the chest and once on clothing. Wedding venues are warm and crowded, so less is more."),
      ("Is perfume a good wedding gift?", "Yes. Fragrance is a personal and memorable gift. If you do not know their taste, a Discovery Set lets the recipient choose their own signature.")],
 related=["the-antidote", "the-catalyst", "the-formula"]),

dict(
 slug="fragrance-families-explained", kind="The Craft", img="notes/oud.jpg",
 title="Woody, Oriental, Fresh and Floral: The Fragrance Families",
 seo="Fragrance Families Explained: Woody, Oriental, Fresh & Floral | Parfum Surgeon",
 desc="A guide to the main fragrance families (woody, amber or oriental, fresh, aquatic and floral) with the notes that define each and which suits you.",
 minutes=5,
 takeaways=["Fresh: citrus, herbs and green notes; bright and clean.",
            "Aquatic: sea and air accords; cool and effortless.",
            "Floral: rose, jasmine, peony, magnolia; elegant and luminous.",
            "Woody: cedar, sandalwood, vetiver; dry and grounded.",
            "Amber/Oriental: resins, vanilla, spice; warm and enveloping."],
 body=f"""
<p>Perfumers organise fragrance into families: groups of scents that share a dominant character. Most perfumes blend two families (a fresh woody, a spicy oriental), but knowing the main groups is the quickest way to understand what you like.</p>

<h2>Fresh</h2>
<p>Built on citrus (bergamot, lemon, orange), aromatic herbs and green notes. Fresh scents are bright and clean, ideal for daytime and warm weather. {P("the-dosage","THE DOSAGE")} is a fresh woody.</p>

<h2>Aquatic</h2>
<p>Evokes sea spray, wind and open air through mineral, ozonic accords. Effortless and modern. {P("the-elixir","THE ELIXIR")} is our aromatic aquatic, and it is unisex.</p>

<h2>Floral</h2>
<p>The largest family, from single-flower soliflores to rich bouquets of rose, jasmine, peony and magnolia. Often brightened with fruit. {P("the-serum","THE SERUM")} is a floral fruity.</p>

<h2>Woody</h2>
<p>Dry, grounded and quietly confident: cedar, sandalwood, vetiver and oud. Woods often form the base of fragrances in other families too. {P("the-antidote","THE ANTIDOTE")} is a woody amber, and {P("the-remedy","THE REMEDY")} a spicy woody.</p>

<h2>Amber (Oriental)</h2>
<p>Warm and enveloping: resins, vanilla, tonka, incense and spice. Traditionally called oriental, the family is now often described as amber. Ideal for evenings and winter. See {P("the-compound","THE COMPOUND")} and {P("the-prescription","THE PRESCRIPTION")}.</p>

<h2>Leather and tobacco</h2>
<p>A rich, mature sub-family of dried leaf, smoke and supple leather. {P("the-catalyst","THE CATALYST")} belongs here.</p>

<h2>Which family is yours?</h2>
<p>If you are drawn to clean laundry and citrus, start with fresh. If you love the smell of a wood-panelled room or a cashmere coat, start with woody or amber. Our <a href="../../index.html#scentFinder">thirty-second consultation</a> will suggest a match.</p>
""",
 faq=[("What are the main fragrance families?", "The main families are fresh (citrus and herbs), aquatic, floral, woody and amber (also called oriental). Leather, tobacco and gourmand are common sub-families."),
      ("What is the difference between woody and oriental perfumes?", "Woody perfumes are dry and grounded, built on cedar, sandalwood and vetiver. Oriental, or amber, perfumes are warmer and sweeter, built on resins, vanilla and spice."),
      ("Which fragrance family is best for summer?", "Fresh, citrus and aquatic families are best for summer and daytime; woody bases help them last longer.")],
 related=["the-elixir", "the-remedy", "the-prescription"]),

dict(
 slug="parfum-vs-eau-de-parfum", kind="The Craft", img="notes/amber.jpg",
 title="Parfum, Eau de Parfum, Eau de Toilette: What the Labels Mean",
 seo="Parfum vs Eau de Parfum vs Eau de Toilette: Concentration Explained | Parfum Surgeon",
 desc="The difference between parfum, eau de parfum, eau de toilette and eau de cologne: oil concentration, longevity, projection and which to choose.",
 minutes=4,
 takeaways=["Concentration is the percentage of aromatic oils in a fragrance.",
            "Parfum (extrait): typically about 20 to 30 percent; the longest lasting.",
            "Eau de Parfum: typically about 15 to 20 percent.",
            "Eau de Toilette: typically about 5 to 15 percent; lighter and shorter-lived.",
            "Higher concentration means longer wear, not necessarily louder projection."],
 body=f"""
<p>The words on a perfume label describe its concentration: how much aromatic oil is dissolved in the alcohol base. Concentration affects how long a fragrance lasts and how it wears, and it explains why two versions of the same scent can feel so different.</p>

<h2>The concentrations</h2>
<ul>
<li><strong>Parfum, or extrait de parfum:</strong> the richest, typically around 20 to 30 percent aromatic oils. Long-lasting, intimate and full-bodied.</li>
<li><strong>Eau de Parfum (EDP):</strong> typically around 15 to 20 percent. Long-lasting with good presence; the most popular choice today.</li>
<li><strong>Eau de Toilette (EDT):</strong> typically around 5 to 15 percent. Lighter and brighter, usually lasting a few hours.</li>
<li><strong>Eau de Cologne (EDC):</strong> typically 2 to 5 percent. A brief, refreshing splash.</li>
</ul>
<p>The figures vary between houses; they are a guide rather than a rule.</p>

<h2>Longevity versus projection</h2>
<p>A higher concentration lasts longer, but it does not necessarily project further. Parfum often sits closer to the skin, wearing as a refined aura rather than a cloud. Many people find this more elegant, particularly in the office or at dinner.</p>

<h2>Which should you choose?</h2>
<p>In a warm climate, where fragrance evaporates quickly, a higher concentration offers far better value: fewer sprays and longer wear. Every Parfum Surgeon signature is blended at parfum concentration and formulated for 10 to 12 hours or more on skin. Our guide to <a href="how-to-make-perfume-last-longer.html">making perfume last in the heat</a> has more advice.</p>
""",
 faq=[("What is the difference between parfum and eau de parfum?", "Parfum (extrait) contains a higher concentration of aromatic oils, typically around 20 to 30 percent, compared with around 15 to 20 percent for eau de parfum. Parfum usually lasts longer and sits closer to the skin."),
      ("Does eau de toilette last as long as eau de parfum?", "No. Eau de toilette has a lower oil concentration, typically 5 to 15 percent, so it is lighter and usually lasts a few hours rather than most of the day."),
      ("What concentration are Parfum Surgeon perfumes?", "All ten Parfum Surgeon signatures are blended at parfum concentration and formulated to last 10 to 12 hours or more on skin.")],
 related=["the-antidote", "the-panacea", "the-compound"]),

dict(
 slug="perfume-gifting-guide", kind="The Gift", img="lifestyle/gifting.jpg",
 title="The Art of Giving Fragrance",
 seo="Perfume Gift Guide: How to Choose a Fragrance as a Gift | Parfum Surgeon",
 desc="How to choose perfume as a gift for him or her: reading their taste, safe choices, when to give a Discovery Set, and Parfum Surgeon gift ideas in Pakistan.",
 minutes=4,
 takeaways=["Notice what they already wear and the scents they compliment.",
            "Fresh woody and soft floral scents are the safest choices.",
            "When unsure, give a Discovery Set and let them choose.",
            "Presentation matters: every Parfum Surgeon bottle arrives gift-ready."],
 body=f"""
<p>Fragrance is among the most personal of gifts. Chosen well, it becomes part of someone's identity, and every time they wear it they will think of you. Chosen carelessly, it stays in the box. A little observation makes all the difference.</p>

<h2>Read their taste</h2>
<p>Notice what they already wear, the candles in their home, the flowers they buy, even what they cook. A person who loves vanilla desserts and warm spices may enjoy {P("the-compound","THE COMPOUND")}; someone who lives in crisp white shirts may prefer {P("the-dosage","THE DOSAGE")}.</p>

<h2>Safe and elegant choices</h2>
<p><strong>For him:</strong> a woody amber such as {P("the-antidote","THE ANTIDOTE")} is versatile and widely admired. <strong>For her:</strong> {P("the-serum","THE SERUM")}, with peony, magnolia and soft musk, is graceful at any hour. <strong>For anyone:</strong> {P("the-elixir","THE ELIXIR")} is unisex and fresh.</p>

<h2>When in doubt, give the choice</h2>
<p>A <a href="../ad-tester-packs.html">Discovery Set</a> is a gift of exploration: three or five signatures in 5ml glass atomisers, so the recipient can wear each and find the one that is truly theirs.</p>

<h2>Occasions</h2>
<p>Eid, weddings, birthdays and anniversaries are natural moments. For weddings, see <a href="best-perfumes-for-weddings-in-pakistan.html">our guide to wedding fragrances</a>.</p>
""",
 faq=[("What is a good perfume gift for a man in Pakistan?", "A versatile woody amber such as THE ANTIDOTE is a safe and elegant choice. For a fresher daytime scent, choose THE DOSAGE."),
      ("What is a good perfume gift for a woman?", "THE SERUM, a floral fruity with peony, magnolia and soft musk, is graceful and easy to wear at any hour. THE ELIXIR is a unisex alternative."),
      ("What if I don't know which perfume they like?", "Give a Discovery Set: three or five signatures in 5ml atomisers so they can choose their own.")],
 related=["the-serum", "the-elixir", "the-antidote"]),

dict(
 slug="how-to-layer-and-wear-perfume", kind="The Ritual", img="notes/rose.jpg",
 title="How to Wear Perfume: A Ritual in Five Steps",
 seo="How to Wear Perfume Properly: Application, Layering & Etiquette | Parfum Surgeon",
 desc="How to apply perfume properly: where to spray, how many sprays, layering scents, office etiquette and the small rituals that make fragrance last.",
 minutes=4,
 takeaways=["Three to four sprays of parfum is enough for most occasions.",
            "Spray from 15 to 20 cm away for an even veil.",
            "Layer a fresh scent with a woody one for a personal signature.",
            "Wear less in offices and enclosed spaces."],
 body=f"""
<p>The way a perfume is worn matters almost as much as the perfume itself. A few considered habits turn application into a ritual, and make a fragrance last and wear more beautifully.</p>

<h2>1. Start with clean, moisturised skin</h2>
<p>Fragrance clings to hydrated skin. Apply after a shower and an unscented moisturiser.</p>

<h2>2. Spray from a distance</h2>
<p>Hold the bottle 15 to 20 centimetres from the skin. This disperses the scent in a fine veil rather than a single wet patch.</p>

<h2>3. Choose your points</h2>
<p>The sides of the neck, the collarbone and the inner elbows. Add one spray to clothing if you want the scent to follow you through the day.</p>

<h2>4. Mind the quantity</h2>
<p>With a parfum concentration, three to four sprays are plenty. In an office, a car or a small room, two may be better. The ideal is a fragrance discovered by those close to you, not announced to the whole room.</p>

<h2>5. Consider layering</h2>
<p>Layering two fragrances creates a signature no one else wears. Apply the heavier scent first and the lighter one over it. A fresh citrus such as {P("the-dosage","THE DOSAGE")} over a woody amber such as {P("the-antidote","THE ANTIDOTE")} works beautifully. Experiment with the 5ml atomisers in our <a href="../ad-tester-packs.html">Discovery Sets</a>.</p>

<p>For climate-specific advice, read <a href="how-to-make-perfume-last-longer.html">how to make perfume last in Pakistan's heat</a>.</p>
""",
 faq=[("How many sprays of perfume should I use?", "Three to four sprays of a parfum concentration is enough for most occasions; two is ideal in offices and enclosed spaces."),
      ("Where is the best place to apply perfume?", "The sides of the neck, the collarbone and the inner elbows, with an optional spray on clothing for extra longevity."),
      ("Can you layer two perfumes?", "Yes. Apply the heavier scent first and the lighter one over it; a fresh citrus over a woody amber is a classic pairing.")],
 related=["the-dosage", "the-antidote", "the-remedy"]),
]

PRODUCTS = {
 "the-antidote": ("THE ANTIDOTE", "Woody Amber"), "the-prescription": ("THE PRESCRIPTION", "Spicy Oriental"),
 "the-compound": ("THE COMPOUND", "Sweet Oriental"), "the-dosage": ("THE DOSAGE", "Fresh Woody"),
 "the-catalyst": ("THE CATALYST", "Tobacco Leather"), "the-elixir": ("THE ELIXIR", "Aromatic Aquatic"),
 "the-remedy": ("THE REMEDY", "Spicy Woody"), "the-formula": ("THE FORMULA", "Fruity Spicy"),
 "the-panacea": ("THE PANACEA", "Fresh Spicy"), "the-serum": ("THE SERUM", "Floral Fruity"),
}

def article_page(a):
    r = "../../"
    path = f"pages/journal/{a['slug']}.html"
    img = f"assets/{a['img']}"
    schema = [
      {"@context": "https://schema.org", "@type": "Article", "headline": a["title"], "description": a["desc"],
       "image": [f"{SITE}/{img}"], "datePublished": DATE, "dateModified": DATE,
       "author": {"@type": "Organization", "name": "Parfum Surgeon Atelier", "url": SITE + "/pages/about.html"},
       "publisher": ORG, "mainEntityOfPage": f"{SITE}/{path}", "inLanguage": "en-PK",
       "articleSection": a["kind"].replace("The ", ""), "timeRequired": f"PT{a['minutes']}M"},
      crumbs([("Home", ""), ("The Journal", "pages/blog.html"), (a["title"], path)]),
      {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in a["faq"]]},
    ]
    take = "\n".join(f"          <li>{esc(t)}</li>" for t in a["takeaways"])
    faq = "\n".join(f'          <details class="rb-acc"><summary>{esc(q)}</summary><p>{esc(ans)}</p></details>' for q, ans in a["faq"])
    rel = "\n".join(f'''        <a class="ps-rel-card" href="../{pid}.html">
          <figure><img src="{r}{pid}.jpg" alt="{PRODUCTS[pid][0]} 50ml parfum" loading="lazy"></figure>
          <span class="tf-eyebrow">{PRODUCTS[pid][1]}</span>
          <strong>{PRODUCTS[pid][0]}</strong>
        </a>''' for pid in a["related"])
    more = [x for x in ARTICLES if x["slug"] != a["slug"]][:3]
    more_html = "\n".join(f'          <li><a href="{x["slug"]}.html">{esc(x["title"])}</a></li>' for x in more)
    body = a["body"].replace('href="../ad-tester-packs.html"', 'href="../ad-tester-packs.html"')
    return (head(r, a["seo"], a["desc"], path, img, "article", schema,
                 f'\n  <meta property="article:published_time" content="{DATE}">\n  <meta property="article:section" content="{esc(a["kind"])}">')
      + header(r, "journal") + f'''
  <main id="main" class="ps-article">
    <header class="ps-article-hero">
      <figure class="ps-article-cover"><img src="{r}{img}" alt="" fetchpriority="high" decoding="async"></figure>
      <div class="ps-article-head">
        <nav class="seo-crumbs" aria-label="Breadcrumb"><a href="{r}index.html">Home</a> <span>/</span> <a href="../blog.html">The Journal</a></nav>
        <span class="tf-eyebrow">{esc(a["kind"])}</span>
        <h1>{esc(a["title"])}</h1>
        <p class="ps-article-meta">By the Parfum Surgeon Atelier &middot; <time datetime="{DATE}">5 December 2026</time> &middot; {a["minutes"]} min read</p>
      </div>
    </header>

    <div class="ps-article-wrap">
      <article class="ps-article-body">
        <aside class="ps-takeaways" aria-label="Key points">
          <h2>In Brief</h2>
          <ul>
{take}
          </ul>
        </aside>
{body}
        <section class="ps-article-faq" aria-labelledby="faqTitle">
          <h2 id="faqTitle">Questions, Answered</h2>
          <div class="rb-accordions">
{faq}
          </div>
        </section>
      </article>

      <aside class="ps-article-side" aria-label="Related">
        <h2 class="ps-side-title">Mentioned in This Article</h2>
        <div class="ps-rel-grid">
{rel}
        </div>
        <h2 class="ps-side-title">Continue Reading</h2>
        <ul class="ps-more-list">
{more_html}
        </ul>
      </aside>
    </div>
  </main>
''' + footer(r))

for a in ARTICLES:
    (OUT / f"{a['slug']}.html").write_text(article_page(a), encoding="utf-8")
    print("article", a["slug"])

# ---------------- Journal index
r = "../"
cards = []
for i, a in enumerate(ARTICLES):
    cls = "ps-jcard ps-jcard-lead" if i == 0 else "ps-jcard"
    cards.append(f'''      <a class="{cls}" href="journal/{a["slug"]}.html" data-reveal>
        <figure><img src="{r}assets/{a["img"]}" alt="" loading="{'eager' if i < 3 else 'lazy'}" decoding="async"></figure>
        <div class="ps-jcard-copy">
          <span class="tf-eyebrow">{esc(a["kind"])} &middot; {a["minutes"]} min</span>
          <h2>{esc(a["title"])}</h2>
          <p>{esc(a["desc"])}</p>
          <span class="tf-link-cta">Read the Article</span>
        </div>
      </a>''')
blog_schema = [
  {"@context": "https://schema.org", "@type": "Blog", "name": "The Parfum Surgeon Journal", "url": SITE + "/pages/blog.html",
   "description": "Guides, rituals and the craft of fine fragrance from Parfum Surgeon, Lahore.", "publisher": ORG, "inLanguage": "en-PK",
   "blogPost": [{"@type": "BlogPosting", "headline": a["title"], "url": f"{SITE}/pages/journal/{a['slug']}.html",
                 "datePublished": DATE, "image": f"{SITE}/assets/{a['img']}"} for a in ARTICLES]},
  crumbs([("Home", ""), ("The Journal", "pages/blog.html")]),
]
blog = (head(r, "The Journal: Fragrance Guides & Rituals | Parfum Surgeon",
             "The Parfum Surgeon Journal: considered guides to choosing a signature scent, perfume notes, concentrations, wearing fragrance in Pakistan's climate, weddings and gifting.",
             "pages/blog.html", "assets/lifestyle/tailoring.jpg", "website", blog_schema)
        + header(r, "journal") + f'''
  <main id="main" class="ps-journal">
    <header class="ps-journal-head">
      <span class="tf-eyebrow">The Parfum Surgeon Journal</span>
      <h1>Notes on Fragrance</h1>
      <p>Considered guides to choosing, wearing and understanding fine fragrance, written for our climate and our occasions.</p>
    </header>
    <div class="ps-journal-list" id="blogGrid">
{chr(10).join(cards)}
    </div>
  </main>
''' + footer(r, ["js/journal.js?v=1"]))
(ROOT / "pages" / "blog.html").write_text(blog, encoding="utf-8")
print("blog index")

# ---------------- About
about_schema = [
  {"@context": "https://schema.org", "@type": "AboutPage", "name": "The Maison | Parfum Surgeon", "url": SITE + "/pages/about.html",
   "mainEntity": {**ORG, "@context": "https://schema.org", "foundingLocation": {"@type": "Place", "name": "Lahore, Pakistan"},
                  "areaServed": "PK", "email": "parfumsurgeon@gmail.com",
                  "sameAs": ["https://www.instagram.com/parfumsurgeon"],
                  "description": "Parfum Surgeon is a fragrance house in Lahore, Pakistan, offering ten signature parfums for men and women and 5ml Discovery Sets, delivered nationwide with Cash on Delivery."}},
  crumbs([("Home", ""), ("The Maison", "pages/about.html")]),
]
about = (head(r, "The Maison: Our Story | Parfum Surgeon, Lahore",
              "Parfum Surgeon is a fragrance house in Lahore, Pakistan. Ten signature parfums composed with precision, built for our climate and presented in black and gold.",
              "pages/about.html", "assets/lifestyle/lahore-night.jpg", "website", about_schema)
         + header(r, "about") + f'''
  <main id="main">
    <section class="ps-about-hero">
      <figure><img src="{r}assets/lifestyle/lahore-night.jpg" alt="A minaret of the Badshahi Mosque, Lahore, under a night sky" fetchpriority="high"></figure>
      <div class="ps-about-hero-copy">
        <span class="tf-eyebrow">The Maison</span>
        <h1>Composed in Lahore</h1>
        <p>A fragrance house founded on precision.</p>
      </div>
    </section>

    <section class="ps-about-text">
      <div class="ps-about-col" data-reveal>
        <span class="tf-eyebrow">Our Philosophy</span>
        <h2>The Science of Signature Scent</h2>
        <p id="storeAboutText">Parfum Surgeon began with a simple conviction: that a scent should be as precise as it is beautiful. We approach fragrance the way a surgeon approaches a craft: with patience, discipline and an eye for detail that others overlook.</p>
        <p>Each of our ten signatures follows a single idea from its opening to its drydown, whether a resinous amber, cured tobacco or the clarity of sea air. We compose for character rather than trend: scents that are recognised before you are introduced.</p>
      </div>
      <div class="ps-about-col" data-reveal>
        <span class="tf-eyebrow">Our Standard</span>
        <h2>Made for Our Climate</h2>
        <p>Pakistan's heat is demanding on fragrance. Every Parfum Surgeon signature is blended at parfum concentration and tested to wear for 10 to 12 hours or more on skin, so it holds through a long summer day or a winter wedding.</p>
        <p>Each composition is presented in a 50ml bottle in our black and gold box, and is also available in 5ml atomisers within our Discovery Sets, so that you may wear before you choose.</p>
      </div>
    </section>

    <section class="ps-about-pillars">
      <div data-reveal><span class="pillar-index">01</span><h3>Precision</h3><p>Ten compositions, each refined until nothing is superfluous.</p></div>
      <div data-reveal><span class="pillar-index">02</span><h3>Longevity</h3><p>Parfum concentration, built to last 10 to 12+ hours in our climate.</p></div>
      <div data-reveal><span class="pillar-index">03</span><h3>Service</h3><p>Cash on Delivery to every city in Pakistan, with a 30-day exchange on unopened bottles.</p></div>
    </section>

    <section class="ps-maison">
      <figure class="ps-maison-media"><img src="{r}assets/lifestyle/silk.jpg" alt="Folds of champagne silk in soft light" loading="lazy"></figure>
      <div class="ps-maison-copy">
        <span class="tf-eyebrow">Begin Here</span>
        <h2>Find Your Signature</h2>
        <p>Explore the collection, or begin with a Discovery Set: three or five signatures in 5ml glass atomisers, from PKR 699.</p>
        <div class="ps-cta-pair">
          <a href="{r}index.html?filter=all#shop" class="btn btn-gold">The Collection</a>
          <a href="ad-tester-packs.html" class="tf-link-cta">Discovery Sets</a>
        </div>
      </div>
    </section>
  </main>
''' + footer(r))
(ROOT / "pages" / "about.html").write_text(about, encoding="utf-8")
print("about")

# ---------------- Dashboard article reader
r = "../../"
reader = (head(r, "The Journal | Parfum Surgeon", "An article from the Parfum Surgeon Journal.", "pages/journal/article.html",
               "assets/lifestyle/tailoring.jpg", "article", ()).replace('index,follow,max-image-preview:large', 'noindex,follow')
          + header(r, "journal") + f'''
  <main id="main" class="ps-article" >
    <div id="journalReader">
      <header class="ps-article-hero">
        <figure class="ps-article-cover"><img data-j-cover src="{r}assets/lifestyle/tailoring.jpg" alt=""></figure>
        <div class="ps-article-head">
          <nav class="seo-crumbs" aria-label="Breadcrumb"><a href="{r}index.html">Home</a> <span>/</span> <a href="../blog.html">The Journal</a></nav>
          <span class="tf-eyebrow" data-j-kind>The Journal</span>
          <h1 data-j-title>Loading&hellip;</h1>
          <p class="ps-article-meta">By the Parfum Surgeon Atelier &middot; <span data-j-date></span></p>
        </div>
      </header>
      <div class="ps-article-wrap ps-article-wrap-single">
        <article class="ps-article-body" data-j-body></article>
      </div>
    </div>
  </main>
''' + footer(r, ["js/journal.js?v=1"]))
(OUT / "article.html").write_text(reader, encoding="utf-8")
print("reader")
print(json.dumps([a["slug"] for a in ARTICLES]))
