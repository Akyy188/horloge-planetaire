# -*- coding: utf-8 -*-
"""Construit la version iPhone (dossier site/) a partir de interface/ (copie de l'interface de la version PC).
On y ajoute le moteur de calcul JavaScript, le mode voyage, la mise hors connexion et les icones.
Usage : python construire.py              (sur le PC ou sur GitHub, a chaque envoi)
        python construire.py --depuis-pc  (recopie d'abord l'interface du PC dans interface/ : ecrase les changements faits ici)
        python construire.py --vers-pc    (recopie interface/ dans l'application PC, avec sauvegarde)"""
import re, sys, json, shutil, hashlib, datetime
from pathlib import Path
from PIL import Image

PC = Path(r'C:\Users\guill\.claude\skills\crypto\astro')
ICI = Path(__file__).parent
SRC = ICI / 'interface'
SITE = ICI / 'site'
INTERFACE = ['pratiques.js', 'pratiques.css', 'profils.js', 'profils.css', 'duo.js', 'duo.css',
             'confort.js', 'confort.css', 'fond.js', 'fond.css', 'textes.js'] + sorted(p.name for p in (ICI / 'interface').glob('fond_*.jpg'))
PAGE_PC = ['horloge_app.html', 'horloge.ico'] + INTERFACE
NOTRE = {'serveur.js': 'src/serveur.js', 'importer.js': 'src/importer.js', 'voyage.js': 'src/voyage.js',
         'mobile.css': 'src/mobile.css', 'astronomy.js': 'vendor/astronomy.browser.min.js'}
def interdit():
    """Donnees perso lues sur ce PC (profils.json) : aucune ne doit se retrouver en ligne."""
    try:
        l = json.loads((PC / 'profils.json').read_text(encoding='utf-8-sig'))['profils']
    except Exception:
        return []
    out = []
    for p in l:
        out += [p.get('nom'), p['naissance'].get('date'), '%s' % p['naissance'].get('lat')]
    return [x for x in out if x and len(str(x)) >= 4]
INTERDIT = interdit()

if '--depuis-pc' in sys.argv:
    for f in PAGE_PC:
        if (PC / f).exists():
            shutil.copy2(PC / f, SRC / f)
    print('interface/ recopiee depuis le PC')
if '--vers-pc' in sys.argv:
    sauve = PC / ('sauvegarde_' + datetime.date.today().isoformat())
    sauve.mkdir(exist_ok=True)
    for f in PAGE_PC:
        if (PC / f).exists():
            shutil.copy2(PC / f, sauve / f)
        shutil.copy2(SRC / f, PC / f)
    print('interface/ recopiee dans l application PC (ancienne version dans %s)' % sauve.name)

if SITE.exists():
    shutil.rmtree(SITE)
SITE.mkdir()
for f in INTERFACE:
    shutil.copy2(SRC / f, SITE / f)
for dest, src in NOTRE.items():
    shutil.copy2(ICI / src, SITE / dest)

page = (SRC / 'horloge_app.html').read_text(encoding='utf-8')
page = re.sub(r'(src|href)="/(?!/)', r'\1="', page)                       # chemins relatifs (GitHub Pages)
page = page.replace('<link rel="icon" href="horloge.ico?v=2">', '<link rel="icon" href="icone-192.png">')
page = page.replace('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"')
tete = ('<link rel="manifest" href="manifest.json">\n'
        '<link rel="apple-touch-icon" href="icone-180.png">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<meta name="mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
        '<meta name="apple-mobile-web-app-title" content="Horloge">\n'
        '<meta name="theme-color" content="#070818">\n'
        '<script src="astronomy.js"></script>\n<script src="serveur.js"></script>\n<script src="importer.js"></script>\n')
page = page.replace('<link rel="icon"', tete + '<link rel="icon"', 1)
page = page.replace('</head>', '<link rel="stylesheet" href="mobile.css"></head>', 1)
page = page.replace('<script src="fond.js"></script>', '<script src="fond.js"></script>\n<script src="voyage.js"></script>', 1)
for f in ('profils.js', 'duo.js', 'pratiques.js'):
    t = (SITE / f).read_text(encoding='utf-8')
    (SITE / f).write_text(t.replace('sur ce PC', 'sur ce téléphone').replace('heure du PC', 'heure du téléphone'), encoding='utf-8')
page = page.replace('Éphémérides NASA JPL DE421', 'Éphémérides VSOP87 / ELP (astronomy-engine), calculées dans le téléphone')
for besoin in ('serveur.js', 'voyage.js', 'manifest.json', 'mobile.css'):
    assert besoin in page, besoin
(SITE / 'index.html').write_text(page, encoding='utf-8')

ico = Image.open(SRC / 'horloge.ico')
ico.size = (256, 256)
ico = ico.convert('RGBA')
for n in (180, 192, 512):
    fond = Image.new('RGBA', (n, n), (7, 8, 24, 255))                  # iOS : pas de transparence sur l'icone
    im = ico.resize((n, n), Image.LANCZOS)
    fond.alpha_composite(im)
    fond.convert('RGB').save(SITE / ('icone-%d.png' % n))
(SITE / 'manifest.json').write_text(json.dumps({
    'name': 'Horloge planétaire', 'short_name': 'Horloge', 'start_url': './', 'scope': './', 'display': 'standalone',
    'background_color': '#070818', 'theme_color': '#070818', 'lang': 'fr',
    'icons': [{'src': 'icone-192.png', 'sizes': '192x192', 'type': 'image/png'},
              {'src': 'icone-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'}]},
    ensure_ascii=False, indent=1), encoding='utf-8')

fichiers = sorted(p.name for p in SITE.iterdir())
h = hashlib.sha256(b''.join((SITE / f).read_bytes() for f in fichiers)).hexdigest()[:10]
sw = (ICI / 'src' / 'sw.js').read_text(encoding='utf-8')
(SITE / 'sw.js').write_text(sw.replace('__VERSION__', 'horloge-' + h)
                            .replace('__FICHIERS__', json.dumps(['./'] + fichiers)), encoding='utf-8')
(SITE / '.nojekyll').write_text('')

for p in SITE.iterdir():                                               # garde-fou : rien de personnel en ligne
    if p.suffix in ('.html', '.js', '.css', '.json'):
        t = p.read_text(encoding='utf-8')
        for x in INTERDIT:
            assert x not in t, 'donnee personnelle %r dans %s' % (x, p.name)
print('site/ construit, version', h, '-', len(fichiers) + 2, 'fichiers')
