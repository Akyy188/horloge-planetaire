# Site publie : chargement, mise hors connexion (service worker), puis rechargement en mode avion.
import json, base64, sys
from playwright.sync_api import sync_playwright
URL = 'https://akyy188.github.io/horloge-planetaire/'
test = {'id': 'ptest', 'graine': 'ptest', 'prenoms': 'Test', 'nom': '', 'genre': 'f',
        'naissance': {'date': '1985-08-03', 'heure': '08:10', 'decalage': 120, 'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'},
        'vie': {'lieu': 'Lyon', 'lat': 45.76, 'lon': 4.84, 'tz': 'Europe/Paris'}}
code = base64.urlsafe_b64encode(json.dumps({'actif': 'ptest', 'profils': [test]}).encode()).decode().rstrip('=')
with sync_playwright() as p:
    nav = p.webkit.launch()
    ctx = nav.new_context(**p.devices['iPhone 13'], locale='fr-FR', timezone_id='Europe/Paris')
    pg = ctx.new_page(); err = []
    pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.accept())
    pg.goto(URL + '?guide=0#import=' + code); pg.wait_for_timeout(6000)
    print('en ligne :', pg.text_content('#profilNom'), '|', pg.text_content('#date'))
    print('service worker :', pg.evaluate('navigator.serviceWorker.getRegistration().then(r => !!(r && r.active))'))
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(5000)
    print('mode avion :', pg.text_content('#profilNom'), '|', pg.text_content('#date'), '| top 3 :', pg.locator('#meilleurs > *').count())
    print('erreurs :', err[:5])
    nav.close()
