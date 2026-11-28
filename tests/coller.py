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
        nav = p.webkit.launch(); ctx = nav.new_context(**p.devices['iPhone 13'], locale='fr-FR')
        pg = ctx.new_page()
        pg.on('dialog', lambda d: (print('DIALOGUE', d.type, d.message[:60]), d.accept('HORLOGE:' + code) if d.type == 'prompt' else d.accept()))
        pg.goto('http://localhost:8765/?guide=0'); pg.wait_for_timeout(3000)
        print('bandeau :', pg.text_content('#bandeau b'))
        pg.click('#bandeau button'); pg.wait_for_timeout(5000)
        print('apres :', pg.text_content('#profilNom'))
        pg.screenshot(path=sys.argv[1]); nav.close()
finally:
    srv.terminate()
