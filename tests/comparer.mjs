import fs from 'fs';
const P = JSON.parse(fs.readFileSync(process.argv[2])), J = JSON.parse(fs.readFileSync(process.argv[3]));
const ecartAngle = (a, b) => Math.abs(((a - b + 540) % 360) - 180) * 60;   // minutes d'arc
let pb = 0, maxT = 0, maxA = 0, heuresTot = 0, heuresScore = 0;
const note = m => { if (pb++ < 25) console.log(m); };
P.forEach((p, i) => {
  const j = J[i], nom = `#${i} ${p.date || ''} ${p.ville || ''}`;
  if (p.erreur || j.erreur) { if (p.erreur !== j.erreur) note(`${nom} erreur PY=${p.erreur} JS=${j.erreur}`); return; }
  for (const k of ['t0', 't1', 'lever', 'coucher']) { const e = Math.abs(p[k] - j[k]) / 1000; maxT = Math.max(maxT, e); if (e > 60) note(`${nom} ${k} ecart ${e}s`); }
  for (const k in p.planetes) for (const x of [0, 1]) { const e = ecartAngle(p.planetes[k][x], j.planetes[k][x]); maxA = Math.max(maxA, e); if (e > 1) note(`${nom} ${k} ecart ${e.toFixed(2)}'`); }
  for (const k in p.theme.pos) { const e = ecartAngle(p.theme.pos[k], j.theme.pos[k]); if (e > 1) note(`${nom} natal ${k} ${e.toFixed(2)}'`); }
  for (const k of ['asc', 'mc']) { const e = ecartAngle(p.theme[k], j.theme[k]); if (e > 1) note(`${nom} ${k} ${e.toFixed(2)}'`); }
  if (p.heures.length !== j.heures.length) { note(`${nom} nb heures ${p.heures.length}/${j.heures.length}`); return; }
  p.heures.forEach((h, k) => {
    const g = j.heures[k]; heuresTot++;
    if (h.pl !== g.pl || Math.abs(h.d - g.d) > 60000) note(`${nom} heure ${k} ${h.pl}/${g.pl} ${(h.d - g.d) / 1000}s`);
    if (h.tot === g.tot && h.q === g.q && h.voc === g.voc) heuresScore++;
    else note(`${nom} heure ${k} ${h.pl} score PY=${h.tot} JS=${g.tot}\n   PY ${JSON.stringify(h.detail)}\n   JS ${JSON.stringify(g.detail)}`);
  });
  for (const k of ['meilleurs', 'pires']) if (JSON.stringify(p[k]) !== JSON.stringify(j[k])) note(`${nom} ${k} PY=${p[k]} JS=${j[k]}`);
  if (p.voc.length !== j.voc.length) note(`${nom} voc ${p.voc.length}/${j.voc.length}`);
  p.voc.forEach((v, k) => { const w = j.voc[k]; if (w && (Math.abs(v.a - w.a) > 60000 || Math.abs(v.b - w.b) > 60000)) note(`${nom} voc ${k} ${(v.a - w.a) / 1000}s ${(v.b - w.b) / 1000}s`); });
  if (p.evs.length !== j.evs.length) note(`${nom} evs ${p.evs.map(e => e.txt)} / ${j.evs.map(e => e.txt)}`);
  const sansCalc = o => JSON.stringify(o, (k, v) => ['heures', 'planetes', 'theme', 'natal', 't0', 't1', 'lever', 'coucher', 'voc', 'evs', 'lat', 'lon', 'origine'].includes(k) ? undefined : v);
  if (sansCalc(p) !== sansCalc(j)) note(`${nom} champs differents\n PY ${sansCalc(p)}\n JS ${sansCalc(j)}`);
});
console.log(`\n${P.length} jours | heures au score identique : ${heuresScore}/${heuresTot} | ecart max temps ${maxT.toFixed(1)} s | ecart max planetes ${maxA.toFixed(2)}' | anomalies : ${pb}`);
