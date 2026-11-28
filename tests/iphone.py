# Ouvre le site dans un iPhone simule (Playwright/WebKit), importe un profil de test, capture l'ecran.
import sys, json, base64, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ICI = Path(__file__).parent
SORTIE = Path(sys.argv[1])
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', str(ICI.parent / 'site')],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
test = {'id': 'ptest', 'graine': 'ptest', 'prenoms': 'Test', 'nom': '', 'genre': 'f',
        'naissance': {'date': '1985-08-03', 'heure': '08:10', 'decalage': 120, 'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'},
        'vie': {'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'}}
code = base64.urlsafe_b64encode(json.dumps({'actif': 'ptest', 'profils': [test], 'origine': 'ptest'}).encode()).decode().rstrip('=')
try:
    with sync_playwright() as p:
        nav = p.webkit.launch()
        ctx = nav.new_context(**p.devices['iPhone 13'], geolocation={'latitude': 13.75, 'longitude': 100.5},
                              permissions=['geolocation'], timezone_id='Asia/Bangkok', locale='fr-FR')
        pg = ctx.new_page()
        erreurs = []
        pg.on('pageerror', lambda e: erreurs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and erreurs.append(m.text))
        pg.on('dialog', lambda d: (print('DIALOGUE:', d.message), d.accept()))
        pg.goto('http://localhost:8765/?guide=0#import=' + code)
        pg.wait_for_timeout(5000)
        pg.screenshot(path=str(SORTIE / 'iphone_1.png'))
        pg.screenshot(path=str(SORTIE / 'iphone_long.png'), full_page=True)
        print('lieu :', pg.text_content('#profilNom'), '| date :', pg.text_content('#date'))
        pg.click('#voyage'); pg.wait_for_timeout(6000)
        print('apres GPS :', pg.text_content('#profilNom'), '|', pg.text_content('#voyage'))
        pg.screenshot(path=str(SORTIE / 'iphone_voyage.png'))
        print('erreurs :', erreurs[:8])
        nav.close()
finally:
    srv.terminate()
