# Référence Python (version PC) : donnees_jour pour plusieurs dates et lieux -> JSON
import sys, json, os
sys.path.insert(0, r'C:\Users\guill\.claude\skills\crypto\astro')
os.environ['HORLOGE_DONNEES'] = os.path.dirname(os.path.abspath(__file__))
import horloge_app as APP
import horloge as H
APP.H, APP.A = H, H.A
APP._calculs_prets.set()
cas = json.load(open(sys.argv[1], encoding='utf-8'))
out = []
for c in cas:
    try:
        out.append(APP.donnees_jour(c['date'], c['profil'], c.get('fuseau', '')))
    except Exception as e:
        out.append({'erreur': str(e)})
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
