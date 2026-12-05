"""Wire the studio shoot (4 HD images + 1 film per parfum) into product pages, catalog and schema."""
import re, json, html, os
IDS = ['antidote','prescription','compound','dosage','catalyst','remedy','formula','panacea','serum','elixir']
GOLD = {'serum', 'elixir'}
SITE = 'https://parfumsurgeon.store'
def shots(pid):
    n = 'THE ' + pid.upper(); d = f'assets/products/the-{pid}/'
    cap = 'gold' if pid in GOLD else 'black'
    return [(d + '01-hero.jpg', f'{n} 50ml Parfum bottle with {cap} cap, Parfum Surgeon studio photograph', 'The Bottle'),
            (d + '02-box.jpg', f'{n} 50ml Parfum with its black and gold presentation box', 'Bottle & Box'),
            (d + '03-macro.jpg', f'{n} {cap} cap and Parfum Surgeon crest, close-up', 'The Detail'),
            (d + '04-flatlay.jpg', f'{n} 50ml Parfum lying on black glass, still life', 'Still Life')]
for pid in IDS:
    f = f'pages/the-{pid}.html'; s = open(f, encoding='utf-8').read(); sh = shots(pid); n = 'THE ' + pid.upper()
    slides = [{"type": "image", "src": "../" + sh[0][0], "alt": sh[0][1], "label": sh[0][2]},
              {"type": "video", "src": f"../assets/films/the-{pid}-film.mp4", "poster": f"../assets/films/the-{pid}-film.jpg",
               "label": "The Film", "alt": f"{n} campaign film: unboxing and bottle"}] + \
             [{"type": "image", "src": "../" + a, "alt": b, "label": c} for a, b, c in sh[1:]]
    s = re.sub(r"data-slides='[^']*'", "data-slides='" + html.escape(json.dumps(slides), quote=True) + "'", s, 1)
    s = re.sub(r'<img class="rb-stage-img" src="[^"]*" data-live-img="[^"]*"', f'<img class="rb-stage-img" src="../{sh[0][0]}"', s, 1)
    s = re.sub(r'<img class="rb-stage-img" src="[^"]*"', f'<img class="rb-stage-img" src="../{sh[0][0]}"', s, 1)
    s = re.sub(r'(rbCounter">)1 / \d+', r'\g<1>1 / 5', s)
    s = s.replace(f'{SITE}/the-{pid}.jpg', f'{SITE}/{sh[0][0]}')
    s = re.sub(r'"image": \[[^\]]*\]', '"image": ' + json.dumps([f'{SITE}/{a}' for a, _, _ in sh]), s, 1)
    open(f, 'w', encoding='utf-8').write(s)
cfg = 'config/store-config.js'; s = open(cfg, encoding='utf-8').read()
for pid in IDS:
    arr = json.dumps([a for a, _, _ in shots(pid)])
    s = s.replace(f'image: "the-{pid}.jpg"', f'image: {arr}')
    s = re.sub(r'image: \[[^\]]*the-' + pid + r'/[^\]]*\]', 'image: ' + arr, s)
open(cfg, 'w', encoding='utf-8').write(s)
print('placed')
