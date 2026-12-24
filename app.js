/* Navigation, séances, répétition espacée et suivi. Tout est enregistré sur cet appareil. */
const CLE = "aucourant.v1", MIN = 6e4, JOUR = 864e5;
const DELAIS = [10 * MIN, 8 * 36e5, JOUR, 3 * JOUR, 7 * JOUR, 16 * JOUR, 35 * JOUR]; // délai avant rappel, par niveau
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vide = () => ({ faites: {}, cartes: {}, jours: {}, theme: null, atelier: null });
const melange = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const pl = (n, s, p = s + "s") => `${n} ${n > 1 ? p : s}`;
const cleJour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const obj = x => x && typeof x === "object" && !Array.isArray(x);
const valide = d => obj(d) && obj(d.faites) && obj(d.cartes) && obj(d.jours) && Object.values(d.cartes).every(c => obj(c) && ["b", "d", "n", "k", "v"].every(k => Number.isFinite(c[k])) && c.b >= 0 && c.b < DELAIS.length);
let S = vide(), stockage = true;
try { const d = JSON.parse(localStorage.getItem(CLE)); if (valide(d)) { S = Object.assign(vide(), d); if (S.atelier && !atelierValide(S.atelier)) S.atelier = null; } } catch { }
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); stockage = true; } catch { stockage = false; } }

/* ---------- Répétition espacée ---------- */
const parId = Object.fromEntries(LECONS.map(l => [l.id, l]));
const TOUS = LECONS.flatMap(l => l.x.map((x, i) => ({ id: l.id + "." + i, x, l })));
const apprise = l => !!S.faites[l.id];
const connus = () => TOUS.filter(e => apprise(e.l));
const etatCarte = e => S.cartes[e.id] || { b: 0, d: 0, n: 0, k: 0, v: 0 };
const dus = (l, t = Date.now()) => connus().filter(e => (!l || e.l === l) && etatCarte(e).d <= t);
const maitrise = l => apprise(l) ? l.x.reduce((s, _, i) => s + Math.min((S.cartes[l.id + "." + i] || { b: 0 }).b, 4) / 4, 0) / l.x.length : 0;
const prochaine = () => LECONS.find(l => !apprise(l));

/* Les exercices en retard d'abord, puis les moins solides, puis les plus anciens ; pas plus de 3 par leçon si possible. */
function choisir(n, sauf = new Set(), filtre = () => true) {
  const t = Date.now(), c = connus().filter(e => !sauf.has(e.id) && filtre(e)).map(e => ({ e, s: etatCarte(e), h: Math.random() }));
  c.sort((a, b) => (a.s.d > t) - (b.s.d > t) || a.s.b - b.s.b || (Math.abs(a.s.v - b.s.v) > 36e5 ? a.s.v - b.s.v : a.h - b.h));
  const pris = [], reste = [], par = {};
  for (const { e } of c) (par[e.l.id] = (par[e.l.id] || 0) + 1) <= 3 ? pris.push(e) : reste.push(e);
  return melange(pris.concat(reste).slice(0, n));
}
function noter(ex, ok, premier) {
  const t = Date.now(), neuf = !S.cartes[ex.id], c = S.cartes[ex.id] ||= { b: 0, d: 0, n: 0, k: 0, v: 0 };
  c.n++; if (ok) c.k++;
  if (premier) {
    if (ok) { if (neuf || c.d <= t) c.b = Math.min(c.b + 1, DELAIS.length - 1); c.d = t + DELAIS[c.b]; }
    else { c.b = Math.max(0, Math.min(c.b - 2, 2)); c.d = t + DELAIS[0]; }
  }
  c.v = t; const j = cleJour(); S.jours[j] = (S.jours[j] || 0) + 1; sauver();
}

/* ---------- Séance ---------- */
let seance = null, arretLabo = null, touche = null;
const pauses = {};
const exo = (e, rappel) => ({ t: "ex", ...e, rappel, premier: true });

function lancerLecon(l, exosSeuls) {
  if (!exosSeuls && pauses[l.id]) { seance = pauses[l.id]; delete pauses[l.id]; return ouvrir(); }
  const propres = melange(l.x.map((x, i) => exo({ id: l.id + "." + i, x, l }))), file = [];
  if (exosSeuls) file.push(...propres);
  else {
    const rap = choisir(5, new Set(), e => e.l !== l).map(e => exo(e, true));
    file.push(...rap.splice(0, 2), ...l.c.map(c => ({ t: "carte", c, l })));
    propres.forEach((p, i) => { file.push(p); if (i % 2 && rap.length) file.push(rap.shift()); });
  }
  demarrer({ file, lecon: exosSeuls ? null : l, titre: l.t });
}
function lancerRevision(n, filtre, sansFin) {
  const file = choisir(n, new Set(), filtre).map(e => exo(e, true));
  if (file.length) demarrer({ file, titre: "Révision", sansFin, filtre });
}
function demarrer(o) { seance = Object.assign({ faits: 0, total: o.file.length, justes: 0, vus: 0, rates: [], recents: [] }, o); ouvrir(); }
function ouvrir() { $("#seance").hidden = false; document.body.style.overflow = "hidden"; $("#vue").inert = $(".barre").inert = true; etape(); }
function fermer() {
  finLabo(); touche = null;
  if (seance && seance.lecon && seance.file.length) pauses[seance.lecon.id] = seance;
  seance = null; $("#seance").hidden = true; $("#seance").innerHTML = ""; document.body.style.overflow = ""; $("#vue").inert = $(".barre").inert = false; afficher();
}
function finLabo() { if (arretLabo) { arretLabo(); arretLabo = null; } }

function etape() {
  finLabo(); touche = null;
  const s = seance;
  if (s.sansFin && s.file.length < 3) {
    const sauf = new Set([...s.file.map(e => e.id), ...s.recents]);
    let plus = choisir(8, sauf, s.filtre); if (!plus.length) plus = choisir(8, new Set(s.file.map(e => e.id)), s.filtre);
    s.file.push(...plus.map(e => exo(e, true)));
  }
  if (!s.file.length) return bilan();
  const it = s.file[0], z = $("#seance");
  z.innerHTML = `<div class="s-haut"><button type="button" class="quitter">Quitter</button>${s.sansFin ? `<span style="flex:1">Sans fin</span><span>${pl(s.vus, "exercice")}</span>` : `<div class="avance" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.faits}"><i style="width:${s.faits / s.total * 100}%"></i></div><span>${s.faits} / ${s.total}</span>`}</div>
    <div class="s-corps"><div></div></div><div class="s-pied"><div><div class="retour" aria-live="polite"></div><button type="button" class="bouton suite-btn">Continuer</button></div></div>`;
  $(".quitter", z).onclick = fermer;
  const corps = $(".s-corps > div", z), btn = $(".suite-btn", z);
  if (it.t === "carte") {
    corps.innerHTML = `<span class="origine">Leçon ${it.l.n} : ${it.l.t}</span><h2 tabindex="-1">${it.c.h}</h2>${it.c.p}${it.c.fig ? `<div class="figure">${it.c.fig}</div>` : ""}${it.c.labo ? `<div class="labo"></div>` : ""}`;
    if (it.c.labo) arretLabo = LABOS[it.c.labo]($(".labo", corps)) || null;
    btn.onclick = () => { s.file.shift(); s.faits++; etape(); };
    $("h2", corps).focus({ preventScroll: true });
  } else exercice(it, corps, btn);
}

function exercice(it, corps, btn) {
  const s = seance, d = it.x.g ? { ...it.x, ...it.x.g() } : it.x;
  let q = d.q;
  if (d.k === "bandes") q = `Pose les bandes d'une résistance de ${ohm(valBandes(d.v))}.`;
  corps.innerHTML = `${it.rappel ? `<span class="origine">Rappel, leçon ${it.l.n} : ${it.l.t}</span>` : !it.premier ? `<span class="origine">On réessaie</span>` : ""}<h2 tabindex="-1">${q}</h2>${d.fig ? `<div class="figure">${d.fig}</div>` : ""}<div class="zone"></div>`;
  const zone = $(".zone", corps), pied = $(".s-pied");
  btn.textContent = "Vérifier"; btn.disabled = true;
  let fini = false;
  const clore = (ok, bonne) => {
    if (fini) return; fini = true; touche = null;
    noter(it, ok, it.premier); s.vus++;
    if (it.premier && ok) s.justes++;
    if (it.premier && !ok) s.rates.push(it);
    s.file.shift(); s.recents = [it.id, ...s.recents].slice(0, 10);
    if (ok) s.faits++; else s.file.splice(Math.min(3, s.file.length), 0, { ...it, premier: false });
    pied.classList.add(ok ? "bien" : "mal");
    $(".retour", pied).innerHTML = `<span class="verdict">${ok ? "Juste" : "Pas encore"}</span>${!ok && bonne ? `<p><b>Réponse : ${bonne}</b></p>` : ""}<p>${d.e || ""}</p>${ok ? "" : `<details><summary>Relire l'essentiel de « ${it.l.t} »</summary><ul>${it.l.r.map(r => `<li>${r}</li>`).join("")}</ul></details>`}`;
    btn.hidden = false; btn.disabled = false; btn.textContent = "Continuer"; btn.onclick = etape; btn.focus({ preventScroll: true });
  };
  $("h2", corps).focus({ preventScroll: true });
  MODES[d.k](zone, d, btn, clore);
}

const MODES = {
  choixListe(zone, opts, bon, btn, clore, cls = "") {
    btn.hidden = true;
    zone.innerHTML = `<div class="options ${cls}">${opts.map((o, i) => `<button type="button" class="option"><kbd>${i + 1}</kbd><span${cls === "images" ? ' style="flex:1"' : ""}>${o.h}</span></button>`).join("")}</div>`;
    const bs = $$(".option", zone);
    const rep = i => {
      if (!opts[i]) return;
      const ok = opts[i].v === bon;
      bs.forEach((b, j) => { b.disabled = true; if (opts[j].v === bon) b.classList.add("juste"); }); if (!ok) bs[i].classList.add("faux");
      clore(ok);
    };
    bs.forEach((b, i) => b.onclick = () => rep(i));
    touche = e => { if (/^[1-9]$/.test(e.key)) rep(e.key - 1); };
  },
  qcm(z, d, b, c) { MODES.choixListe(z, melange(d.o.map(o => ({ v: o, h: o }))), d.o[0], b, c); },
  symb(z, d, b, c) { MODES.choixListe(z, melange(d.o.map(o => ({ v: o, h: sym(o) }))), d.o[0], b, c, "images"); },
  vf(z, d, b, c) { MODES.choixListe(z, [{ v: true, h: d.oui || "Vrai" }, { v: false, h: d.non || "Faux" }], d.a, b, c, "court"); },
  num(z, d, btn, clore) {
    z.innerHTML = `<form class="saisie"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Ta réponse${d.u ? " en " + d.u : ""}">${d.u}</form>`;
    const i = $("input", z), lire = () => { const v = i.value.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".").replace("−", "-"); return /^-?(\d+\.?\d*|\.\d+)$/.test(v) ? +v : NaN; };
    const ok = () => {
      const v = lire(); if (isNaN(v)) return;
      i.disabled = true; clore(Math.abs(v - d.a) <= Math.abs(d.a) * (d.tol || .011) + 1e-9, `${nb(d.a)} ${d.u}`);
    };
    i.oninput = () => btn.disabled = isNaN(lire());
    $("form", z).onsubmit = e => { e.preventDefault(); ok(); };
    btn.onclick = ok; i.focus({ preventScroll: true });
  },
  bandes(z, d, btn, clore) {
    const b = [null, null, null];
    z.innerHTML = `<div class="figure"></div><div class="reglages"></div>`;
    const maj = () => { $(".figure", z).innerHTML = resistance(b); btn.disabled = b.includes(null); };
    selecteurBandes($(".reglages", z), b, maj); maj();
    d.e = `${ohm(valBandes(d.v))} = ${valBandes(d.v)} Ω : ${d.v[0]}, ${d.v[1]}, puis ${pl(d.v[2], "zéro")}.`;
    btn.onclick = () => { $$("button", z).forEach(x => x.disabled = true); clore(valBandes(b) === valBandes(d.v), d.v.map(i => COULEURS[i][0]).join(", ")); };
  },
  paires(z, d, btn, clore) {
    btn.hidden = true;
    const g = melange(d.p.map((p, i) => [p[0], i])), r = melange(d.p.map((p, i) => [p[1], i]));
    z.innerHTML = `<p class="discret">Choisis un élément à gauche, puis son partenaire à droite.</p><div class="paires">${g.map((a, i) => [a, r[i]].map((x, c) => `<button type="button" class="option" data-c="${c}" data-i="${x[1]}"><span style="flex:1">${x[0]}</span></button>`).join("")).join("")}</div>`;
    let pris = null, erreurs = 0, reste = d.p.length;
    $$(".option", z).forEach(b => b.onclick = () => {
      $$(".faux", z).forEach(x => x.classList.remove("faux"));
      if (!pris || pris.dataset.c === b.dataset.c) { if (pris) pris.classList.remove("pris"); pris = pris === b ? null : b; if (pris) b.classList.add("pris"); return; }
      pris.classList.remove("pris");
      if (pris.dataset.i === b.dataset.i) { [pris, b].forEach(x => { x.classList.add("juste"); x.disabled = true; }); if (!--reste) clore(erreurs < 2); }
      else { erreurs++; [pris, b].forEach(x => x.classList.add("faux")); }
      pris = null;
    });
  },
  ordre(z, d, btn, clore) {
    const m = melange(d.o), pris = [];
    z.innerHTML = `<p class="discret">Clique dans l'ordre. Clique sur un élément placé pour le retirer.</p><ol class="suite"></ol><div class="options">${m.map(o => `<button type="button" class="option">${o}</button>`).join("")}</div>`;
    const bs = $$(".option", z), maj = () => {
      $(".suite", z).innerHTML = pris.map(o => `<li><button type="button">${o}</button></li>`).join("");
      $$(".suite button", z).forEach((b, i) => b.onclick = () => { pris.splice(i, 1); maj(); });
      bs.forEach((b, i) => { b.disabled = pris.includes(m[i]); b.classList.toggle("place", b.disabled); });
      btn.disabled = pris.length < m.length;
    };
    bs.forEach((b, i) => b.onclick = () => { pris.push(m[i]); maj(); });
    btn.onclick = () => { $$("button", z).forEach(b => b.disabled = true); clore(pris.every((o, i) => o === d.o[i]), d.o.join(", ")); };
  }
};

function bilan() {
  const s = seance, l = s.lecon, tot = s.justes + s.rates.length;
  if (l) { S.faites[l.id] ||= Date.now(); sauver(); }
  const p = prochaine(), noms = [...new Set(s.rates.map(r => r.l.t))], r = dus().length;
  $("#seance").innerHTML = `<div></div><div class="s-corps"><div class="bilan"><h2 tabindex="-1">${l ? `Leçon apprise : ${l.t}` : "Séance terminée"}</h2><div class="gros">${s.justes} / ${tot}</div><p class="discret">justes du premier coup</p>
    <p>${noms.length ? `À consolider : <b>${noms.join(", ")}</b>. Ces exercices reviendront dans une dizaine de minutes.` : "Aucune erreur. Ces exercices reviendront de plus en plus espacés."}</p>
    ${l ? `<ul>${l.r.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
    <div class="actions">${p ? `<button type="button" class="bouton" id="b1">Leçon suivante : ${p.t}</button>` : ""}<button type="button" class="bouton second" id="b2">${r ? `Réviser (${r})` : "Encore des exercices"}</button><button type="button" class="bouton second" id="b3">Retour au parcours</button></div></div></div><div></div>`;
  if (p) $("#b1").onclick = () => lancerLecon(p);
  $("#b2").onclick = () => lancerRevision(12);
  $("#b3").onclick = () => { fermer(); location.hash = "parcours"; };
  $(".bilan h2").focus({ preventScroll: true });
}
document.addEventListener("keydown", e => { if (seance && touche && !e.ctrlKey && !e.altKey && !e.metaKey) touche(e); });

/* ---------- Vues ---------- */
function dialogue(html, cb) { const d = $("#dlg"); d.innerHTML = html + `<div class="actions" style="margin-top:20px"></div>`; cb((t, f, c = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "bouton " + c; b.textContent = t; b.onclick = () => { d.close(); f && f(); }; $(".actions", d).append(b); }); d.showModal(); }
function ouvrirLecon(l) {
  if (!apprise(l)) return lancerLecon(l);
  const n = dus(l).length;
  dialogue(`<h2>${l.t}</h2><p>${l.but}</p><p class="discret">Maîtrise : ${Math.round(maitrise(l) * 100)} %. ${n ? pl(n, "exercice") + " à revoir." : "Rien à revoir pour l'instant."}</p>`, b => { b("S'exercer", () => lancerLecon(l, true)); b("Relire la leçon", () => lancerLecon(l), "second"); b("Fermer", null, "second"); });
}

const VUES = {
  parcours(v) {
    const n = LECONS.filter(apprise).length, p = prochaine(), d = dus().length;
    v.innerHTML = `<div class="tete"><div><h1>${n ? p ? "On continue." : "Parcours terminé." : "L'électronique, pas à pas."}</h1><p>${n ? `${n} leçon${n > 1 ? "s apprises" : " apprise"} sur ${LECONS.length}. ${d ? pl(d, "exercice") + " à revoir." : "Tes révisions sont à jour."}` : "Des leçons de quelques minutes, des montages à manipuler et des rappels réguliers. Aucune limite : avance autant que tu veux."}</p></div>
      <div class="actions">${p ? `<button type="button" class="bouton" id="go">${pauses[p.id] ? "Reprendre" : n ? "Continuer" : "Commencer"} : ${p.t}</button>` : ""}${d ? `<button type="button" class="bouton second" id="rev">Réviser (${d})</button>` : ""}</div></div>
      <div class="carte-pcb"><span class="vis"></span><span class="vis"></span><span class="vis"></span><span class="vis"></span><svg class="pistes" aria-hidden="true"></svg>${CHAPITRES.map(c => `<section class="chapitre"><div><h2>${c.t}</h2><p>${c.s}</p></div><ol>${c.l.map(l => {
        const f = apprise(l), k = dus(l).length;
        return `<li><button type="button" class="pad ${f ? "faite" : l === p ? "suivante" : ""}" data-l="${l.id}"><i>${l.n}</i><span>${l.t}</span><small class="${k ? "du" : ""}">${f ? k ? `${k} à revoir` : `Maîtrise ${Math.round(maitrise(l) * 100)} %` : l.but}</small></button></li>`;
      }).join("")}</ol></section>`).join("")}</div>`;
    if (p) $("#go").onclick = () => lancerLecon(p);
    if (d) $("#rev").onclick = () => lancerRevision(12);
    $$(".pad", v).forEach(b => b.onclick = () => ouvrirLecon(parId[b.dataset.l]));
    tracer();
  },
  reviser(v) {
    const k = connus().length, d = dus().length, r = TOUS.length;
    if (!k) { v.innerHTML = `<div class="tete"><div><h1>Rien à réviser encore.</h1><p>Termine une première leçon : ses exercices reviendront ici, puis de plus en plus espacés à mesure que tu les retiens.</p></div><button type="button" class="bouton" id="go">Commencer : ${LECONS[0].t}</button></div>`; $("#go").onclick = () => lancerLecon(LECONS[0]); return; }
    v.innerHTML = `<div class="tete"><div><h1>${d ? pl(d, "exercice") + " à revoir." : "Tes révisions sont à jour."}</h1><p>${d ? "Commence par ceux-là : c'est le bon moment pour les fixer." : "Tu peux continuer à t'entraîner. Les notions les moins solides passent en premier."}</p></div></div>
      <div class="panneau"><h2>Lancer une séance</h2><div class="actions"><button type="button" class="bouton" data-n="12">12 exercices</button><button type="button" class="bouton second" data-n="30">30 exercices</button><button type="button" class="bouton second" data-n="0">Sans fin</button></div></div>
      <div class="panneau"><h2>Réviser un chapitre</h2><div class="actions">${CHAPITRES.map((c, i) => c.l.some(apprise) ? `<button type="button" class="bouton second" data-ch="${i}">${c.t}</button>` : "").join("")}</div></div>
      <div class="panneau"><h2>Comment ça revient</h2><p>Une réponse juste repousse l'exercice : 8 heures, puis 1, 3, 7, 16 et 35 jours. Une erreur le ramène au bout de 10 minutes, et une seconde fois dans la même séance. Les calculs changent de valeurs à chaque passage.</p><p>Chaque nouvelle leçon glisse aussi jusqu'à 5 exercices des leçons précédentes.</p><p class="discret">${pl(k, "exercice débloqué", "exercices débloqués")} sur ${r}.</p></div>`;
    $$("[data-n]", v).forEach(b => b.onclick = () => +b.dataset.n ? lancerRevision(+b.dataset.n) : lancerRevision(10, undefined, true));
    $$("[data-ch]", v).forEach(b => b.onclick = () => lancerRevision(12, e => e.l.ch === +b.dataset.ch));
  },
  atelier(v) { Atelier.monter(v); },
  suivi(v) {
    const cs = connus().map(etatCarte), n = cs.reduce((s, c) => s + c.n, 0), k = cs.reduce((s, c) => s + c.k, 0), nj = Object.keys(S.jours).length;
    const t = Date.now(), ce = new Date(); ce.setHours(24, 0, 0, 0); const f = +ce, g = (a, b) => cs.filter(c => c.d > a && c.d <= b).length;
    const auj = new Date(), dec = (auj.getDay() + 6) % 7, cases = [];
    for (let i = 11 * 7 + dec; i >= 0; i--) { const j = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - i), q = S.jours[cleJour(j)] || 0; cases.push(`<i class="${q > 19 ? "n2" : q ? "n1" : ""}" title="${j.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} : ${pl(q, "réponse")}"></i>`); }
    const quand = l => { const d = Math.min(...l.x.map((_, i) => (S.cartes[l.id + "." + i] || { d: 0 }).d)); return d <= t ? "maintenant" : d < f ? "aujourd'hui" : d < f + JOUR ? "demain" : "le " + new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); };
    v.innerHTML = `<div class="tete"><h1>Ton suivi</h1></div>
      <div class="chiffres"><div><b>${LECONS.filter(apprise).length} / ${LECONS.length}</b><span>leçons apprises</span></div><div><b>${cs.filter(c => c.b >= 4).length}</b><span>exercices solides</span></div><div><b>${n ? Math.round(k / n * 100) + " %" : "–"}</b><span>de réponses justes</span></div><div><b>${nj}</b><span>${nj > 1 ? "jours" : "jour"} de pratique</span></div></div>
      <div class="duo"><div class="panneau"><h2>12 dernières semaines</h2><div class="jours" role="img" aria-label="${pl(nj, "jour")} de pratique au total">${cases.join("")}</div></div>
      <div class="panneau"><h2>Révisions prévues</h2><ul class="echeances"><li>Maintenant <b>${dus().length}</b></li><li>Plus tard aujourd'hui <b>${g(t, f)}</b></li><li>Demain <b>${g(f, f + JOUR)}</b></li><li>Dans la semaine <b>${g(f + JOUR, f + 7 * JOUR)}</b></li></ul></div></div>
      <div class="panneau"><h2>Leçon par leçon</h2><table class="tableau"><thead><tr><th>Leçon</th><th>Maîtrise</th><th class="cache-mobile">Apprise le</th><th>Prochain rappel</th></tr></thead><tbody>${LECONS.map(l => { const a = apprise(l), m = Math.round(maitrise(l) * 100); return `<tr class="${a ? "" : "discret"}"><td><button type="button" data-l="${l.id}">${l.n}. ${l.t}</button></td><td>${a ? `<span class="jauge" role="img" aria-label="${m} %" title="${m} %"><i style="width:${m}%"></i></span>` : "à découvrir"}</td><td class="cache-mobile">${a ? new Date(S.faites[l.id]).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : ""}</td><td>${a ? quand(l) : ""}</td></tr>`; }).join("")}</tbody></table></div>
      <div class="panneau"><h2>Sauvegarde</h2><p>Ta progression et tes projets sont enregistrés sur cet appareil. Exporte-la pour la garder ou la transférer.</p><div class="actions"><button type="button" class="bouton second" id="exp">Exporter</button><button type="button" class="bouton second" id="imp">Importer</button><button type="button" class="bouton danger" id="raz">Tout effacer</button></div><input type="file" id="fic" accept=".json" hidden></div>`;
    $$("[data-l]", v).forEach(b => b.onclick = () => ouvrirLecon(parId[b.dataset.l]));
    $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `au-courant-${cleJour()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); };
    $("#imp").onclick = () => $("#fic").click();
    $("#fic").onchange = async e => {
      const fi = e.target.files[0]; if (!fi) return;
      let d; try { d = JSON.parse(await fi.text()); } catch { }
      e.target.value = "";
      if (!valide(d) || (d.atelier && !atelierValide(d.atelier))) return dialogue(`<h2>Import impossible</h2><p>Ce fichier n'est pas une sauvegarde Au courant. Choisis un fichier créé avec « Exporter ».</p>`, b => b("Fermer"));
      dialogue(`<h2>Remplacer ta progression ?</h2><p>La sauvegarde contient ${pl(Object.keys(d.faites).length, "leçon apprise", "leçons apprises")}. Elle remplacera ta progression et tes projets actuels.</p>`, b => { b("Remplacer", () => { S = Object.assign(vide(), d); sauver(); theme(); afficher(); }); b("Annuler", null, "second"); });
    };
    $("#raz").onclick = () => dialogue(`<h2>Effacer ta progression ?</h2><p>Leçons apprises, révisions, historique et projets de l'atelier seront supprimés. Exporte une sauvegarde avant si tu hésites.</p>`, b => { b("Annuler", null, "second"); b("Tout effacer", () => { const th = S.theme; S = vide(); S.theme = th; Object.keys(pauses).forEach(x => delete pauses[x]); sauver(); afficher(); }, "danger"); });
  },
  fiches(v) {
    const noms = Object.entries(SYM).filter(([, s]) => !s.variante);
    v.innerHTML = `<div class="tete"><div><h1>Fiches</h1><p>L'essentiel de chaque leçon et tous les symboles, à garder sous la main pendant un montage.</p></div></div>
      <input class="recherche" type="search" placeholder="Chercher : LED, pull-up, gain…" aria-label="Chercher dans les fiches">
      <div class="fiches">${LECONS.map(l => `<article class="panneau fiche" data-l="${l.id}"><h2 style="margin:0">${l.t}</h2><span class="etat">Leçon ${l.n}${apprise(l) ? ", apprise" : ""}</span><ul>${l.r.map(r => `<li>${r}</li>`).join("")}</ul></article>`).join("")}</div><p class="rien discret" hidden>Aucune fiche ne contient ce mot. Essaie un terme plus court.</p>
      <div class="panneau"><h2>Symboles</h2><div class="grille-symboles">${noms.map(([n, s]) => `<div style="text-align:center">${sym(n)}<span>${s.nom}</span></div>`).join("")}</div></div>`;
    const net = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    $(".recherche").oninput = e => { const m = net(e.target.value.trim()); let n = 0; $$(".fiche", v).forEach(f => { const l = parId[f.dataset.l], ok = net([l.t, l.but, ...l.r].join(" ")).includes(m); f.hidden = !ok; n += ok; }); $(".rien", v).hidden = !!n; };
  }
};

/* Pistes du circuit imprimé : relie les pastilles dans l'ordre des leçons, avec des angles à 45°. */
function chanfrein(p, r = 14) {
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], v = (m, n) => { const L = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, k = Math.min(r, L / 2) / L; return [m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k]; };
    d += `L${v(b, a)}L${v(b, c)}`;
  }
  return d + `L${p[p.length - 1]}`;
}
function tracer() {
  const c = $(".carte-pcb"); if (!c) return;
  const B = c.getBoundingClientRect(), pts = $$(".pad i", c).map(i => { const r = i.getBoundingClientRect(); return [r.left - B.left + r.width / 2, r.top - B.top + r.height / 2]; }), p = prochaine();
  let bas = "", haut = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [X, Y] = pts[i + 1], dy = Y - y; let d;
    if (Math.abs(X - x) < 30) d = `M${x} ${y}L${X} ${Y}`;
    else if (Math.abs(dy) < 60) { const m = (x + X) / 2, h = Math.abs(dy) / 2; d = `M${x} ${y}L${m - h} ${y}L${m + h} ${Y}L${X} ${Y}`; }
    else { const D = B.width - 30, m = Y - 46; d = chanfrein([[x, y], [D, y], [D, m], [X - 44, m], [X - 44, Y], [X, Y]]); }
    const ok = apprise(LECONS[i]);
    if (ok) { haut += `<path class="ok" d="${d}"/>`; if (LECONS[i + 1] === p) haut += `<path class="flux" d="${d}"/>`; } else bas += `<path d="${d}"/>`;
  }
  $(".pistes", c).innerHTML = bas + haut;
}

function theme() {
  const n = S.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "noir" : "blanc");
  document.documentElement.dataset.theme = n;
  $("#theme").textContent = n === "noir" ? "Thème clair" : "Thème sombre";
}
$("#theme").onclick = () => { S.theme = document.documentElement.dataset.theme === "noir" ? "blanc" : "noir"; sauver(); theme(); };
function pastille() { const n = dus().length, p = $("#pastille"); p.hidden = !n; p.textContent = n; }
let vueCourante;
function afficher() {
  const h = location.hash.slice(1), n = Object.hasOwn(VUES, h) ? h : "parcours";
  $$(".barre nav a").forEach(a => a.getAttribute("href") === "#" + n ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.body.dataset.vue = n; VUES[n]($("#vue")); pastille();
  if (!stockage) $("#vue").insertAdjacentHTML("afterbegin", `<p class="alerte">Ce navigateur refuse d'enregistrer ta progression. Ouvre l'appli dans une fenêtre normale (pas en navigation privée).</p>`);
  if (vueCourante && vueCourante !== n) scrollTo(0, 0); vueCourante = n;
}
addEventListener("hashchange", () => { if (!seance) afficher(); else fermer(); });
addEventListener("resize", tracer);
setInterval(() => { if (!seance) pastille(); }, 30e3);
sauver(); theme(); afficher();
if (document.fonts) document.fonts.ready.then(tracer);
/* Version en ligne : garde une copie pour le hors-ligne. Inutile dans l'application de bureau et en double-clic. */
if ("serviceWorker" in navigator && /\.github\.io$|^localhost$/.test(location.hostname) && location.port !== "5540") navigator.serviceWorker.register("sw.js").catch(e => console.warn("Hors-ligne indisponible", e));
