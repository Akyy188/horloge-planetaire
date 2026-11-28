// Cas de contrôle : profil de test (pas de vraies données) + profil réel lu sur le PC (jamais copié dans le dépôt)
import fs from 'fs';
const perso = JSON.parse(fs.readFileSync('C:/Users/guill/.claude/skills/crypto/astro/profils.json', 'utf8')).profils[0];
const test = {id: 'ptest', graine: 'ptest', prenoms: 'Test', nom: '', genre: 'f',
  naissance: {date: '1985-08-03', heure: null, decalage: 120, lieu: 'Lyon', lat: 45.76, lon: 4.84, tz: 'Europe/Paris'},
  vie: {lieu: 'Lyon', lat: 45.76, lon: 4.84, tz: 'Europe/Paris'}};
const lieux = [perso.vie, {lieu: 'Bangkok', lat: 13.75, lon: 100.5, tz: 'Asia/Bangkok'},
  {lieu: 'New York', lat: 40.71, lon: -74.0, tz: 'America/New_York'}, {lieu: 'Reykjavik', lat: 64.15, lon: -21.94, tz: 'Atlantic/Reykjavik'}];
const dates = ['2026-11-28', '2026-11-29', '2026-12-15', '2027-03-28', '2027-06-21', '2027-10-31'];
const cas = [];
for (const d of dates) for (const v of lieux) cas.push({date: d, profil: {...perso, vie: v}});
for (const d of dates.slice(0, 3)) cas.push({date: d, profil: test});
cas.push({date: '2026-11-28', profil: perso, fuseau: 'Asia/Tokyo'});
fs.writeFileSync(process.argv[2], JSON.stringify(cas));
