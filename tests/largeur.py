import sys, json, base64, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ICI = Path(__file__).parent
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', str(ICI.parent / 'site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
test = {'id': 'ptest', 'graine': 'ptest', 'prenoms': 'Test', 'nom': '', 'genre': 'f',
        'naissance': {'date': '1985-08-03', 'heure': '08:10', 'decalage': 120, 'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'},
        'vie': {'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'}}
code = base64.urlsafe_b64encode(json.dumps({'actif': 'ptest', 'profils': [test]}).encode()).decode().rstrip('=')
try:
    with sync_playwright() as p:
        nav = p.webkit.launch()
        ctx = nav.new_context(**p.devices['iPhone 13'], locale='fr-FR', timezone_id='Europe/Paris')
        pg = ctx.new_page(); pg.on('dialog', lambda d: d.accept())
        pg.goto('http://localhost:8765/?guide=0#import=' + code); pg.wait_for_timeout(4000)
        onglets = ['horloge'] + [o for o in pg.evaluate("[...document.querySelectorAll('.onglets [data-onglet]')].map(b=>b.dataset.onglet)") if o != 'horloge']
        for o in onglets:
            if o != 'horloge':
                pg.click(f'.onglets [data-onglet="{o}"]', timeout=5000); pg.wait_for_timeout(1500)
            r = pg.evaluate('''() => { const W = innerWidth, out = [];
              for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect();
                if (!e.closest('.puces') && b.right > W + 1 && b.width > 0 && getComputedStyle(e).position !== 'fixed') out.push([e.parentElement.className + ' > ' + e.tagName + (e.id ? '#' + e.id : '') + '.' + [...e.classList].join('.'), Math.round(b.width), Math.round(b.right)]); }
              return [W, document.documentElement.scrollWidth, out.slice(0, 12)]; }''')
            print(o, r)
        nav.close()
finally:
    srv.terminate()
