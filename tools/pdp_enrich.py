# Injects notes pyramid, wearer band and visible FAQ into product pages.
# Idempotent: replaces content between <!-- ps:enrich --> markers.
import json, re, sys, html
from pathlib import Path

ROOT = Path(sys.argv[1])

P = {
 "the-antidote": dict(
   intro="Composed in three movements: an aromatic opening, a resinous heart, and a base of dark woods that lingers into the following morning.",
   notes=[("Top", "The Opening", "Aromatic Lavender", "lavender", "A cool, herbal clarity that sharpens the first impression."),
          ("Heart", "The Character", "Golden Amber", "amber", "Warm resin that softens the edges and gives the scent its glow."),
          ("Base", "The Signature", "Dark Woods", "oud", "Dry, polished woods that stay on the skin and on cloth.")],
   life="gentleman", life_alt="A man in dark tailoring in low evening light",
   wear="For the man who prefers to be remembered rather than remarked upon. THE ANTIDOTE takes its time: quiet at first, then steadily present across a long evening."),
 "the-prescription": dict(
   intro="A spiced oriental built on contrast: bright spice at the opening, a rich and faintly sweet heart, and a smooth wooded finish.",
   notes=[("Top", "The Opening", "Green Cardamom", "cardamom", "Fresh, peppery spice with a clean, aromatic lift."),
          ("Heart", "The Character", "Saffron Resin", "saffron", "A rich, slightly sweet warmth with a gilded edge."),
          ("Base", "The Signature", "Smooth Woods", "oud", "A soft, dry woodiness that settles close to the skin.")],
   life="tailoring", life_alt="Detail of a man adjusting his tie and tailored jacket",
   wear="Quiet authority, bottled. THE PRESCRIPTION fills a room before a word is spoken, and suits the gatherings, dinners and cool evenings of a Pakistani winter."),
 "the-compound": dict(
   intro="Dark, sweet and unapologetic: spice at the opening, a vanilla heart, and amber wrapped in smooth woods.",
   notes=[("Top", "The Opening", "Cinnamon Bark", "cinnamon", "A warm, crackling spice that announces the evening."),
          ("Heart", "The Character", "Bourbon Vanilla", "vanilla", "Creamy and addictive, softened with a hint of smoke."),
          ("Base", "The Signature", "Amber & Woods", "amber", "A deep, glowing finish that lasts until the next morning.")],
   life="candlelit", life_alt="A candlelit dinner table set for the evening",
   wear="Composed for nights that are remembered the next morning. Wear THE COMPOUND to dinners, celebrations and late evenings."),
 "the-dosage": dict(
   intro="Bright and citrus-fresh at the opening, with a clean woody heart and a soft base that stays close all day.",
   notes=[("Top", "The Opening", "Citrus Zest", "citrus", "A sparkling, sun-dried brightness that wakes the senses."),
          ("Heart", "The Character", "Clean Cedar", "oud", "Crisp, pared-back woods for a composed daytime presence."),
          ("Base", "The Signature", "Soft Musk", "musk", "A smooth, skin-like finish that stays polished through the day.")],
   life="lahore-dusk", life_alt="The Badshahi Mosque in Lahore at dusk",
   wear="Light enough for daily wear and distinct enough to be noticed. A signature for the office, for daylight hours and for a city that never stops moving."),
 "the-catalyst": dict(
   intro="A study in richness: cured tobacco leaf, supple leather, and a smoked woody base, rich and slow to fade.",
   notes=[("Top", "The Opening", "Cured Tobacco Leaf", "tobacco", "Honeyed, dried leaf with a warm, golden depth."),
          ("Heart", "The Character", "Supple Leather", "leather", "Polished and mature, the quiet luxury of a worn jacket."),
          ("Base", "The Signature", "Smoked Woods", "smoke", "A slow, smoky trail that lingers on cloth.")],
   life="lahore-night", life_alt="A minaret of the Badshahi Mosque, Lahore, under a night sky",
   wear="Rich, mature and commanding. THE CATALYST belongs to formal evenings, winter nights and the occasions you mean to mark."),
 "the-elixir": dict(
   intro="The feeling of sea spray and open air: bright, aquatic and clean, resting on a soft woody musk.",
   notes=[("Top", "The Opening", "Sea Spray", "sea", "A cool, mineral freshness, like wind off the water."),
          ("Heart", "The Character", "Aromatic Herbs", "lavender", "A clean, airy green accord that keeps the scent light."),
          ("Base", "The Signature", "Woody Musk", "musk", "Soft and skin-close, never overpowering.")],
   life="silk", life_alt="Folds of champagne silk in soft light",
   wear="An effortless signature for anyone, at any hour. THE ELIXIR never overstays its welcome and is made for summer, sport and everyday ease."),
 "the-remedy": dict(
   intro="Mysterious and smooth: black pepper at the opening, a smoked woody heart, and a musk that stays close.",
   notes=[("Top", "The Opening", "Black Pepper", "pepper", "A dry, crackling spice that sharpens the senses."),
          ("Heart", "The Character", "Smoked Woods", "smoke", "Quietly intense, a whisper of fire and resin."),
          ("Base", "The Signature", "Dark Musk", "musk", "A velvet finish that draws people closer.")],
   life="dinner", life_alt="Friends sharing dinner by candlelight",
   wear="Quietly intense. THE REMEDY suits evenings, dinners and the nights out you don't want to end."),
 "the-formula": dict(
   intro="Charismatic and a little daring: dark fruit and spice at the opening, settling into a smooth woody amber.",
   notes=[("Top", "The Opening", "Dark Plum", "plum", "Ripe, juicy fruit with a deep, velvet tone."),
          ("Heart", "The Character", "Warm Spice", "cinnamon", "A glowing spice that gives the fruit its edge."),
          ("Base", "The Signature", "Woody Amber", "amber", "A smooth, magnetic finish that holds through the night.")],
   life="celebration", life_alt="An evening celebration beneath strings of warm lights",
   wear="Built to be noticed. THE FORMULA is for social evenings, first dates and every occasion that calls for charisma."),
 "the-panacea": dict(
   intro="Modern and powerful: a sharp citrus opening, a radiant peppery heart, and a clean amber base.",
   notes=[("Top", "The Opening", "Sharp Citrus", "citrus", "A bright, bitter-fresh burst of zest."),
          ("Heart", "The Character", "Radiant Pepper", "pepper", "Peppery heat that gives the scent its confidence."),
          ("Base", "The Signature", "Clean Amber", "amber", "A luminous, lasting warmth from morning to midnight.")],
   life="gentleman", life_alt="A man in dark tailoring in low evening light",
   wear="One fragrance for every hour. THE PANACEA moves from boardroom to dinner without missing a beat, in any season."),
 "the-serum": dict(
   intro="Juicy, sparkling fruit at the opening unfolds into a soft floral heart of peony and magnolia, resting on a delicate musk.",
   notes=[("Top", "The Opening", "Sparkling Fruit", "plum", "A juicy, luminous brightness that lifts the mood."),
          ("Heart", "The Character", "Peony & Magnolia", "peony", "Soft, petal-rich florals with an elegant, creamy depth."),
          ("Base", "The Signature", "Delicate Musk", "musk", "A clean, second-skin finish that lingers gracefully.")],
   life="muse", life_alt="A woman in profile in warm, low light",
   wear="Elegant, light and endlessly wearable. THE SERUM is for the woman who prefers grace to volume, from the office to an evening out."),
}

def esc(s): return html.escape(s, quote=True)

for pid, d in P.items():
    f = ROOT / "pages" / f"{pid}.html"
    s = f.read_text(encoding="utf-8-sig")
    name = pid.replace("the-", "THE ").upper()
    fam = re.search(r'<strong>Family:</strong>\s*([^&<]+)', s).group(1).strip()
    char = re.search(r'<strong>Character:</strong>\s*([^&<]+)', s).group(1).strip()
    occ = re.search(r'<strong>Best Occasions:</strong>\s*([^<]+)', s).group(1).strip().rstrip('.')
    # FAQ from existing schema
    faq_m = re.search(r'<script type="application/ld\+json">(\{"@context":"https://schema.org","@type":"FAQPage".*?)</script>', s)
    faq = json.loads(faq_m.group(1)) if faq_m else None
    extra_q = [
      {"@type": "Question", "name": f"What are the notes of {name} by Parfum Surgeon?",
       "acceptedAnswer": {"@type": "Answer", "text": f"{name} is a {fam} parfum. " + " ".join(
         f"{t} notes: {n}." for t, _, n, _, _ in d["notes"])}},
      {"@type": "Question", "name": f"Can I try {name} before buying the 50ml bottle?",
       "acceptedAnswer": {"@type": "Answer", "text": f"Yes. {name} is available in the Parfum Surgeon 5ml Discovery Sets: three scents for PKR 699 or five for PKR 999, delivered across Pakistan."}},
    ]
    if faq:
        names = {q["name"] for q in faq["mainEntity"]}
        for q in extra_q:
            if q["name"] not in names: faq["mainEntity"].append(q)
        s = s.replace(faq_m.group(1), json.dumps(faq, ensure_ascii=False))
    # Product schema: notes as additionalProperty
    prod_m = re.search(r'<script type="application/ld\+json">(\{"@context":"https://schema.org","@type":"Product".*?)</script>', s)
    if prod_m:
        prod = json.loads(prod_m.group(1))
        prod["additionalProperty"] = [{"@type": "PropertyValue", "name": "Fragrance family", "value": fam}] + [
            {"@type": "PropertyValue", "name": f"{t} note", "value": n} for t, _, n, _, _ in d["notes"]] + [
            {"@type": "PropertyValue", "name": "Volume", "value": "50 ml"},
            {"@type": "PropertyValue", "name": "Concentration", "value": "Parfum"}]
        prod["image"] = list(dict.fromkeys(prod.get("image", []) + [f"https://parfumsurgeon.store/assets/films/{pid}-film.jpg"]))
        s = s.replace(prod_m.group(1), json.dumps(prod, ensure_ascii=False))

    notes_html = "\n".join(f'''          <li class="ps-note" data-reveal>
            <figure class="ps-note-media"><img src="../assets/notes/{img}.jpg" alt="{esc(n)}, a {t.lower()} note of {name}" loading="lazy" decoding="async" width="900" height="900"></figure>
            <span class="ps-note-tier">{t} &middot; {mv}</span>
            <h3>{esc(n)}</h3>
            <p>{esc(line)}</p>
          </li>''' for t, mv, n, img, line in d["notes"])
    faq_html = ""
    if faq:
        faq_html = "\n".join(f'''          <details class="rb-acc"><summary>{esc(q["name"])}</summary><p>{esc(q["acceptedAnswer"]["text"])}</p></details>''' for q in faq["mainEntity"])
    block = f'''<!-- ps:enrich -->
    <section class="ps-pyramid" aria-labelledby="pyramid-{pid}">
      <div class="ps-pyramid-head" data-reveal>
        <span class="tf-eyebrow">The Composition</span>
        <h2 id="pyramid-{pid}">Olfactory Pyramid</h2>
        <p>{esc(d["intro"])}</p>
      </div>
      <ol class="ps-pyramid-grid">
{notes_html}
      </ol>
    </section>

    <section class="ps-wear" aria-label="The wearer">
      <figure class="ps-wear-media"><img src="../assets/lifestyle/{d["life"]}.jpg" alt="{esc(d["life_alt"])}" loading="lazy" decoding="async"></figure>
      <div class="ps-wear-copy" data-reveal>
        <span class="tf-eyebrow">The Wearer</span>
        <h2>{name}</h2>
        <p class="ps-wear-lead">{esc(d["wear"])}</p>
        <dl class="ps-facts">
          <div><dt>Family</dt><dd>{esc(fam)}</dd></div>
          <div><dt>Character</dt><dd>{esc(char)}</dd></div>
          <div><dt>Occasion</dt><dd>{esc(occ)}</dd></div>
          <div><dt>Longevity</dt><dd>10&ndash;12+ hours on skin</dd></div>
        </dl>
      </div>
    </section>

    <section class="ad-section ps-faq" aria-labelledby="faq-{pid}">
      <div class="seo-faq-wrap">
        <span class="tf-eyebrow">Questions, Answered</span>
        <h2 class="seo-sec-title" id="faq-{pid}">About {name}</h2>
        <div class="rb-accordions">
{faq_html}
        </div>
      </div>
    </section>
<!-- /ps:enrich -->'''
    if "<!-- ps:enrich -->" in s:
        s = re.sub(r"<!-- ps:enrich -->.*?<!-- /ps:enrich -->", lambda m: block, s, flags=re.S)
    else:
        anchor = '    <section class="ad-section">\n      <div class="seo-faq-wrap">\n        <span class="tf-eyebrow">EXPLORE MORE SIGNATURES</span>'
        assert anchor in s, pid
        s = s.replace(anchor, "    " + block + "\n\n" + anchor, 1)
    # main.js for scroll reveal
    if "js/main.js" not in s and "ps-reveal-lite" not in s:
        s = s.replace('<script src="../js/pdp-gallery.js?v=2"></script>',
          '<script src="../js/pdp-gallery.js?v=2"></script>\n  <script src="../js/reveal.js?v=1"></script>')
    f.write_text(s, encoding="utf-8")
    print("ok", pid)
