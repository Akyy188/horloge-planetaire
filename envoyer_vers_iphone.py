# -*- coding: utf-8 -*-
"""Affiche sur le PC un QR code qui copie tes profils (et ton journal) dans l'Horloge de l'iPhone.
Les donnees voyagent dans la partie « # » du lien : elles ne passent par aucun serveur.
Usage : python envoyer_vers_iphone.py"""
import os, io, json, base64, tempfile, webbrowser
from pathlib import Path
import qrcode
import qrcode.image.svg

PC = Path(r'C:\Users\guill\.claude\skills\crypto\astro')
URL = 'https://akyy188.github.io/horloge-planetaire/'

profils = json.loads((PC / 'profils.json').read_text(encoding='utf-8-sig'))
try:
    journal = json.loads((PC / 'journal_tirages.json').read_text(encoding='utf-8-sig'))
except Exception:
    journal = []
try:
    from importlib import util
    spec = util.spec_from_file_location('po', PC / 'profil_origine.py'); po = util.module_from_spec(spec); spec.loader.exec_module(po)
    origine = po.PROFIL_ORIGINE['id']
except Exception:
    origine = profils['profils'][0]['id']
for e in journal:                                   # les tirages sans profil appartiennent au profil d'origine
    if isinstance(e, dict) and not e.get('profil'):
        e['profil'] = origine
donnees = dict(actif=profils.get('actif'), profils=profils['profils'], origine=origine, journal=journal)
code = base64.urlsafe_b64encode(json.dumps(donnees, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).decode().rstrip('=')
lien = URL + '#import=' + code
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_L, border=2)
qr.add_data(lien); qr.make(fit=True)
svg = io.BytesIO(); qr.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(svg)
noms = ', '.join(p['prenoms'] for p in profils['profils'])
page = f'''<!doctype html><meta charset="utf-8"><title>Horloge → iPhone</title>
<style>body{{font-family:Segoe UI,sans-serif;background:#0b0c20;color:#eee;text-align:center;padding:24px}}
.qr{{background:#fff;display:inline-block;padding:16px;border-radius:12px}} .qr svg{{width:min(80vh,560px);height:auto}}
ol{{text-align:left;display:inline-block;font-size:17px;line-height:1.7}} b{{color:#e8c77c}}</style>
<h1>Horloge planétaire → iPhone</h1><p>Profils : <b>{noms}</b> · {len(journal)} tirage(s) du journal</p>
<div class="qr">{svg.getvalue().decode()}</div>
<ol><li>Ouvre l'<b>appareil photo</b> de l'iPhone et vise ce QR code, touche le lien jaune : Safari s'ouvre et importe les profils.</li>
<li>Dans Safari : touche <b>Copier pour l'app</b>, puis <b>Partager ⬆ › Sur l'écran d'accueil</b>.</li>
<li>Ouvre l'app <b>Horloge</b> depuis l'écran d'accueil : si elle n'a pas encore tes profils, touche <b>Coller mes profils</b>.</li></ol>
<p style="color:#999">Ferme cette page ensuite : elle contient tes données de naissance (elle n'est enregistrée que dans un fichier temporaire, effacé dans 10 minutes).</p>'''
f = Path(tempfile.gettempdir()) / 'horloge_vers_iphone.html'
f.write_text(page, encoding='utf-8')
webbrowser.open(f.as_uri())
print('QR code ouvert (version %d du QR, lien de %d caracteres)' % (qr.version, len(lien)))
import subprocess   # efface la page dans 10 minutes, sans bloquer
subprocess.Popen(['powershell', '-NoProfile', '-WindowStyle', 'Hidden', '-Command', f'Start-Sleep 600; Remove-Item -LiteralPath "{f}" -ErrorAction SilentlyContinue'],
                 creationflags=0x08000000)
