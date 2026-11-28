# Verifie que les textes varient d'une heure a l'autre et que la fiche s'affiche sans erreur.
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
        nav = p.webkit.launch(); ctx = nav.new_context(**p.devices['iPhone 13'], locale='fr-FR', timezone_id='Europe/Paris')
        pg = ctx.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.add_init_script("localStorage.setItem('hp:voyage', JSON.stringify({actif:true,lat:45.76,lon:4.84,tz:'Europe/Paris',lieu:'Lyon'}))")
        pg.goto('http://localhost:8765/?guide=0#import=' + code); pg.wait_for_timeout(4000)
        r = pg.evaluate('''() => { const par = {};
          D.heures.forEach((x, i) => { (par[x.pl] = par[x.pl] || []).push(conseil(x, i) + ' || ' + mytheDe(x).slice(0, 50)); });
          return par; }''')
        for pl, l in r.items():
            print(f'{pl}: {len(l)} heures, {len(set(l))} textes differents')
        print('---'); print('\n'.join(r['Jupiter'][:3]))
        pg.evaluate('choisir(5, true)'); pg.wait_for_timeout(800)
        print('---'); print(pg.inner_text('#fiche')[:1600])
        pg.locator('#fiche').screenshot(path=sys.argv[1])
        print('erreurs :', err)
        nav.close()
finally:
    srv.terminate()
