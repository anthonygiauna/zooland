/* =====================================================================
   Serveur de Zooland : codes d'amis et sauvegarde entre appareils
   Un seul point d'entrée : POST / avec { op, ... } en JSON.
   Ce qui est gardé : le prénom choisi dans le jeu, le parc et la partie.
   Jamais d'adresse, d'e-mail, d'adresse IP ni de message écrit.
   ===================================================================== */
const CODE = /^[A-HJ-NP-Z2-9]{8}$/, CLE = /^[A-HJ-NP-Z2-9]{16}$/, PARC = /^[zj][\w-]{1,30000}$/, PARTIE = /^[zj][\w-]{1,59900}$/, APPAREIL = /^[\w-]{6,24}$/;
const MAX = 120000, JOUR = 864e5;
const TABLES = [
  `CREATE TABLE IF NOT EXISTS joueurs (
     code TEXT PRIMARY KEY, cle TEXT NOT NULL UNIQUE, nom TEXT NOT NULL, avatar TEXT NOT NULL,
     niveau INTEGER NOT NULL, animaux INTEGER NOT NULL, etoiles INTEGER NOT NULL,
     parc TEXT NOT NULL, partie TEXT NOT NULL, rev INTEGER NOT NULL, appareil TEXT NOT NULL,
     vus TEXT NOT NULL, maj INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS coeurs (
     id INTEGER PRIMARY KEY AUTOINCREMENT, vers TEXT NOT NULL, de TEXT NOT NULL, nom TEXT NOT NULL,
     jour INTEGER NOT NULL, UNIQUE (vers, de, jour))`
];
let pret = null;                       // les tables sont créées au premier appel
const essais = new Map();              // freins en mémoire, jamais enregistrés

const ENTETES = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' };
const dire = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: ENTETES });
class Refus extends Error { constructor(raison, status = 400) { super(raison); this.status = status } }
const exige = (ok, raison = 'demande', status) => { if (!ok) throw new Refus(raison, status) };
const entier = (v, a, b) => { exige(Number.isFinite(v)); return Math.min(b, Math.max(a, Math.round(v))) };
const nomPropre = v => { const n = String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim(); return Array.from(n).slice(0, 20).join('') || 'Ami' };
/* La clé secrète n'est jamais enregistrée, seulement son empreinte */
async function empreinte(cle) {
  exige(typeof cle === 'string' && CLE.test(cle), 'cle', 403);
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('zooland:' + cle));
  return Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, '0')).join('');
}
function frein(qui, max) {
  const t = Date.now(); if (essais.size > 5000) essais.clear();
  const e = essais.get(qui); if (!e || t > e.fin) { essais.set(qui, { n: 1, fin: t + 36e5 }); return }
  if (++e.n > max) throw new Refus('trop', 429);
}
const lireVus = t => { try { const o = JSON.parse(t); return o && typeof o === 'object' ? o : {} } catch (e) { return {} } };
const coeursDe = async (db, code, depuis) => (await db.prepare('SELECT id, nom FROM coeurs WHERE vers = ? AND id > ? ORDER BY id LIMIT 50').bind(code, depuis).all()).results;
const versionServeur = j => ({ rev: j.rev, maj: j.maj, partie: j.partie, nom: j.nom, niveau: j.niveau, animaux: j.animaux });

const OPS = {
  /* Enregistre la partie. « rev » protège la version d'un autre appareil. */
  async garder(db, d, ip) {
    const cle = await empreinte(d.cle); exige(CODE.test(d.code) && PARC.test(d.parc) && PARTIE.test(d.partie) && APPAREIL.test(d.app));
    const rev = entier(d.rev, 0, 1e9), vu = entier(d.vu, 0, 1e15), t = Date.now(), depuis = entier(d.coeur ?? 0, 0, 1e12);
    const v = [nomPropre(d.nom), /^[a-z]{2,20}$/.test(d.avatar) ? d.avatar : 'renard', entier(d.niveau, 1, 10), entier(d.animaux, 0, 999), entier(d.etoiles, 0, 5), d.parc, d.partie];
    const j = await db.prepare('SELECT * FROM joueurs WHERE cle = ?').bind(cle).first();
    if (!j) {
      if (rev > 0) return { ok: 1, absent: 1 };      // effacé depuis un autre appareil : on ne le recrée pas
      frein('creer ' + ip, 30);
      const r = await db.prepare('INSERT OR IGNORE INTO joueurs (code, cle, nom, avatar, niveau, animaux, etoiles, parc, partie, rev, appareil, vus, maj) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)')
        .bind(d.code, cle, ...v, d.app, JSON.stringify({ [d.app]: vu }), t).run();
      if (!r.meta.changes) throw new Refus('code pris', 409);
      return { ok: 1, code: d.code, rev: 1, coeurs: [] };
    }
    const vus = lireVus(j.vus);
    // un autre appareil a enregistré depuis : on ne l'écrase pas sans accord
    if (rev !== j.rev && j.appareil !== d.app) return { ok: 0, autre: versionServeur(j), propre: (vus[d.app] ?? -1) + 6e4 >= vu };
    vus[d.app] = vu; const l = Object.entries(vus).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const r = await db.prepare('UPDATE joueurs SET nom = ?, avatar = ?, niveau = ?, animaux = ?, etoiles = ?, parc = ?, partie = ?, rev = rev + 1, appareil = ?, vus = ?, maj = ? WHERE cle = ? AND rev = ?')
      .bind(...v, d.app, JSON.stringify(Object.fromEntries(l)), t, cle, j.rev).run();
    if (!r.meta.changes) throw new Refus('recommence', 409);
    return { ok: 1, code: j.code, rev: j.rev + 1, coeurs: await coeursDe(db, j.code, depuis) };
  },
  /* À l'ouverture du jeu : y a-t-il plus récent ailleurs ? */
  async etat(db, d) {
    const j = await db.prepare('SELECT * FROM joueurs WHERE cle = ?').bind(await empreinte(d.cle)).first(); if (!j) return { ok: 1, absent: 1 };
    exige(APPAREIL.test(d.app)); const o = { ok: 1, code: j.code, rev: j.rev, coeurs: await coeursDe(db, j.code, entier(d.coeur ?? 0, 0, 1e12)) };
    if (entier(d.rev, 0, 1e9) !== j.rev && j.appareil !== d.app) { o.autre = versionServeur(j); o.propre = (lireVus(j.vus)[d.app] ?? -1) + 6e4 >= entier(d.vu, 0, 1e15) }
    return o;
  },
  /* Nouvel appareil : la clé suffit pour retrouver sa partie */
  async reprendre(db, d, ip) {
    frein('cle ' + ip, 60);
    const j = await db.prepare('SELECT * FROM joueurs WHERE cle = ?').bind(await empreinte(d.cle)).first(); exige(j, 'inconnu', 404);
    return { ok: 1, code: j.code, ...versionServeur(j) };
  },
  /* Les parcs de mes amis, sans leur partie ni leur clé */
  async voir(db, d, ip) {
    exige(Array.isArray(d.codes) && d.codes.length > 0 && d.codes.length <= 12 && d.codes.every(c => CODE.test(c))); frein('voir ' + ip, 600);
    const { results } = await db.prepare(`SELECT code, nom, avatar, niveau, animaux, etoiles, parc, maj FROM joueurs WHERE code IN (${d.codes.map(() => '?').join()})`).bind(...d.codes).all();
    return { ok: 1, amis: results };
  },
  /* Un cœur par ami et par jour */
  async coeur(db, d) {
    const j = await db.prepare('SELECT code, nom FROM joueurs WHERE cle = ?').bind(await empreinte(d.cle)).first(); exige(j, 'inconnu', 404);
    exige(CODE.test(d.vers) && d.vers !== j.code); const jour = Math.floor(Date.now() / JOUR);
    exige(await db.prepare('SELECT 1 AS x FROM joueurs WHERE code = ?').bind(d.vers).first(), 'inconnu', 404);
    const r = await db.prepare('INSERT OR IGNORE INTO coeurs (vers, de, nom, jour) VALUES (?, ?, ?, ?)').bind(d.vers, j.code, j.nom, jour).run();
    await db.prepare('DELETE FROM coeurs WHERE jour < ?').bind(jour - 60).run();
    return { ok: 1, deja: r.meta.changes ? 0 : 1 };
  },
  /* Tout effacer */
  async effacer(db, d) {
    const cle = await empreinte(d.cle), j = await db.prepare('SELECT code FROM joueurs WHERE cle = ?').bind(cle).first();
    if (j) await db.batch([db.prepare('DELETE FROM coeurs WHERE vers = ? OR de = ?').bind(j.code, j.code), db.prepare('DELETE FROM joueurs WHERE cle = ?').bind(cle)]);
    return { ok: 1 };
  }
};

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...ENTETES, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
    if (req.method !== 'POST') return dire({ ok: 1, serveur: 'Zooland' });
    try {
      exige(Number(req.headers.get('content-length') || 0) <= MAX, 'trop grand', 413);
      const texte = await req.text(); exige(texte.length <= MAX, 'trop grand', 413);
      let d; try { d = JSON.parse(texte) } catch (e) { throw new Refus('demande') }
      exige(d && typeof d === 'object' && Object.hasOwn(OPS, d.op));
      await (pret ||= env.DB.batch(TABLES.map(t => env.DB.prepare(t))).catch(e => { pret = null; throw e }));
      return dire(await OPS[d.op](env.DB, d, req.headers.get('cf-connecting-ip') || '?'));
    } catch (e) {
      if (e instanceof Refus) return dire({ ok: 0, raison: e.message }, e.status);
      console.error(e?.message); return dire({ ok: 0, raison: 'panne' }, 500);
    }
  }
};
