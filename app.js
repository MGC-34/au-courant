/* Navigation, séances, répétition espacée et suivi. Tout est enregistré sur cet appareil. */
const CLE = "aucourant.v1", MIN = 6e4, JOUR = 864e5;
const DELAIS = [10 * MIN, 8 * 36e5, JOUR, 3 * JOUR, 7 * JOUR, 16 * JOUR, 35 * JOUR]; // délai avant rappel, par niveau
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vide = () => ({ faites: {}, cartes: {}, jours: {}, theme: null, atelier: null });
const melange = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const pl = (n, s, p = s + "s") => `${n} ${(LANGUE === "en" ? n !== 1 : n > 1) ? p : s}`;
const cleJour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const obj = x => x && typeof x === "object" && !Array.isArray(x);
/* Une sauvegarde peut venir de n'importe qui : on vérifie tout, puis on ne recopie que les champs connus, avec le bon type. */
const nombre = (x, max = 8.64e15) => typeof x === "number" && x >= 0 && x <= max;
const valide = d => obj(d) && obj(d.faites) && obj(d.cartes) && obj(d.jours)
  && Object.values(d.faites).every(x => nombre(x))
  && Object.values(d.cartes).every(c => obj(c) && ["b", "d", "n", "k", "v"].every(k => nombre(c[k])) && Number.isInteger(c.b) && c.b < DELAIS.length)
  && Object.entries(d.jours).every(([j, n]) => /^\d{4}-\d\d-\d\d$/.test(j) && Number.isInteger(n) && nombre(n, 1e6));
function nettoyer(d) {
  const p = vide();
  for (const l of LECONS) {
    if (Object.hasOwn(d.faites, l.id)) p.faites[l.id] = d.faites[l.id];
    l.x.forEach((_, i) => { const id = l.id + "." + i; if (Object.hasOwn(d.cartes, id)) { const { b, d: du, n, k, v } = d.cartes[id]; p.cartes[id] = { b, d: du, n, k, v }; } });
  }
  for (const [j, n] of Object.entries(d.jours)) p.jours[j] = n;
  if (d.theme === "noir" || d.theme === "blanc") p.theme = d.theme;
  if (atelierValide(d.atelier)) p.atelier = nettoyerAtelier(d.atelier);
  return p;
}
let S = vide(), stockage = true;
try { const d = JSON.parse(localStorage.getItem(CLE)); if (valide(d)) S = nettoyer(d); } catch { }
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
  if (file.length) demarrer({ file, titre: TR("Révision", "Review"), sansFin, filtre });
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
  z.innerHTML = `<div class="s-haut"><button type="button" class="quitter">${TR(`Quitter`, `Quit`)}</button>${s.sansFin ? `<span style="flex:1">${TR(`Sans fin`, `Endless`)}</span><span>${pl(s.vus, TR("exercice", "exercise"))}</span>` : `<div class="avance" role="progressbar" aria-label="${TR("Progression", "Progress")}" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.faits}"><i style="width:${s.faits / s.total * 100}%"></i></div><span>${s.faits} / ${s.total}</span>`}</div>
    <div class="s-corps"><div></div></div><div class="s-pied"><div><div class="retour" aria-live="polite"></div><button type="button" class="bouton suite-btn">${TR(`Continuer</button>`, `Continue</button>`)}</div></div>`;
  $(".quitter", z).onclick = fermer;
  const corps = $(".s-corps > div", z), btn = $(".suite-btn", z);
  if (it.t === "carte") {
    corps.innerHTML = `<span class="origine">${TR(`Leçon ${it.l.n} : ${it.l.t}`, `Lesson ${it.l.n}: ${it.l.t}`)}</span><h2 tabindex="-1">${it.c.h}</h2>${it.c.p}${it.c.fig ? `<div class="figure">${it.c.fig}</div>` : ""}${it.c.labo ? `<div class="labo"></div>` : ""}`;
    if (it.c.labo) arretLabo = LABOS[it.c.labo]($(".labo", corps)) || null;
    btn.onclick = () => { s.file.shift(); s.faits++; etape(); };
    $("h2", corps).focus({ preventScroll: true });
  } else exercice(it, corps, btn);
}

function exercice(it, corps, btn) {
  const s = seance, d = it.x.g ? { ...it.x, ...it.x.g() } : it.x;
  let q = d.q;
  if (d.k === "bandes") q = `${TR(`Pose les bandes d'une résistance de ${ohm(valBandes(d.v))}.`, `Set the bands for a ${ohm(valBandes(d.v))} resistor.`)}`;
  corps.innerHTML = `${it.rappel ? `<span class="origine">${TR(`Rappel, leçon ${it.l.n} : ${it.l.t}`, `Review, lesson ${it.l.n}: ${it.l.t}`)}</span>` : !it.premier ? `<span class="origine">${TR(`On réessaie`, `Let's try again`)}</span>` : ""}<h2 tabindex="-1">${q}</h2>${d.fig ? `<div class="figure">${d.fig}</div>` : ""}<div class="zone"></div>`;
  const zone = $(".zone", corps), pied = $(".s-pied");
  btn.textContent = TR("Vérifier", "Check"); btn.disabled = true;
  let fini = false;
  const clore = (ok, bonne) => {
    if (fini) return; fini = true; touche = null;
    noter(it, ok, it.premier); s.vus++;
    if (it.premier && ok) s.justes++;
    if (it.premier && !ok) s.rates.push(it);
    s.file.shift(); s.recents = [it.id, ...s.recents].slice(0, 10);
    if (ok) s.faits++; else s.file.splice(Math.min(3, s.file.length), 0, { ...it, premier: false });
    pied.classList.add(ok ? "bien" : "mal");
    $(".retour", pied).innerHTML = `<span class="verdict">${ok ? TR("Juste", "Correct") : TR("Pas encore", "Not yet")}</span>${!ok && bonne ? `<p><b>${TR(`Réponse : ${bonne}`, `Answer: ${bonne}`)}</b></p>` : ""}<p>${d.e || ""}</p>${ok ? "" : `<details><summary>${TR(`Relire l'essentiel de « ${it.l.t} »`, `Reread the key points of “${it.l.t}”`)}</summary><ul>${it.l.r.map(r => `<li>${r}</li>`).join("")}</ul></details>`}`;
    btn.hidden = false; btn.disabled = false; btn.textContent = TR("Continuer", "Continue"); btn.onclick = etape; btn.focus({ preventScroll: true });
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
  vf(z, d, b, c) { MODES.choixListe(z, [{ v: true, h: d.oui || TR("Vrai", "True") }, { v: false, h: d.non || TR("Faux", "False") }], d.a, b, c, "court"); },
  num(z, d, btn, clore) {
    z.innerHTML = `<form class="saisie"><input type="text" inputmode="decimal" autocomplete="off" aria-label="${TR(`Ta réponse${d.u ? " en " + d.u : ""}`, `Your answer${d.u ? " in " + d.u : ""}`)}">${d.u}</form>`;
    const i = $("input", z), lire = () => { let v = i.value.replace(/[\s\u00a0\u202f]/g, "").replace("−", "-"); if (LANGUE === "en" && /^-?[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(v)) v = v.replace(/,/g, ""); v = v.replace(",", "."); return /^-?(\d+\.?\d*|\.\d+)$/.test(v) ? +v : NaN; };
    const ok = () => {
      const v = lire(); if (isNaN(v)) return;
      i.disabled = true; clore(Math.abs(v - d.a) <= Math.abs(d.a) * (d.tol || .011) + 1e-9, `${nb(d.a)}${d.u === "%" ? PC : " " + d.u}`);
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
    d.e = `${ohm(valBandes(d.v))} = ${valBandes(d.v)} Ω${TR(" :", ":")} ${d.v[0]}, ${d.v[1]}, ${TR("puis", "then")} ${pl(d.v[2], TR("zéro", "zero"))}.`;
    btn.onclick = () => { $$("button", z).forEach(x => x.disabled = true); clore(valBandes(b) === valBandes(d.v), d.v.map(i => COULEURS[i][0]).join(", ")); };
  },
  paires(z, d, btn, clore) {
    btn.hidden = true;
    const g = melange(d.p.map((p, i) => [p[0], i])), r = melange(d.p.map((p, i) => [p[1], i]));
    z.innerHTML = `<p class="discret">${TR(`Choisis un élément à gauche, puis son partenaire à droite.`, `Choose an item on the left, then its match on the right.`)}</p><div class="paires">${g.map((a, i) => [a, r[i]].map((x, c) => `<button type="button" class="option" data-c="${c}" data-i="${x[1]}"><span style="flex:1">${x[0]}</span></button>`).join("")).join("")}</div>`;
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
    z.innerHTML = `<p class="discret">${TR(`Clique dans l'ordre. Clique sur un élément placé pour le retirer.`, `Click them in order. Click a placed item to remove it.`)}</p><ol class="suite"></ol><div class="options">${m.map(o => `<button type="button" class="option">${o}</button>`).join("")}</div>`;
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
  $("#seance").innerHTML = `<div></div><div class="s-corps"><div class="bilan"><h2 tabindex="-1">${l ? TR(`Leçon apprise : ${l.t}`, `Lesson learned: ${l.t}`) : TR("Séance terminée", "Session complete")}</h2><div class="gros">${s.justes} / ${tot}</div><p class="discret">${TR(`justes du premier coup`, `correct on the first try`)}</p>
    <p>${noms.length ? TR(`À consolider : <b>${noms.join(", ")}</b>. Ces exercices reviendront dans une dizaine de minutes.`, `Needs more practice: <b>${noms.join(", ")}</b>. These exercises will come back in about ten minutes.`) : TR("Aucune erreur. Ces exercices reviendront de plus en plus espacés.", "No mistakes. These exercises will come back at longer and longer intervals.")}</p>
    ${l ? `<ul>${l.r.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
    <div class="actions">${p ? `<button type="button" class="bouton" id="b1">${TR(`Leçon suivante : ${p.t}`, `Next lesson: ${p.t}`)}</button>` : ""}<button type="button" class="bouton second" id="b2">${r ? TR(`Réviser (${r})`, `Review (${r})`) : TR("Encore des exercices", "More exercises")}</button><button type="button" class="bouton second" id="b3">${TR(`Retour au parcours`, `Back to lessons`)}</button></div></div></div><div></div>`;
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
  dialogue(`<h2>${l.t}</h2><p>${l.but}</p><p class="discret">${TR(`Maîtrise : ${Math.round(maitrise(l) * 100)} %. `, `Mastery: ${Math.round(maitrise(l) * 100)}%. `)}${n ? pl(n, TR("exercice", "exercise")) + TR(" à revoir.", " to review.") : TR("Rien à revoir pour l'instant.", "Nothing to review for now.")}</p>`, b => { b(TR("S'exercer", "Practice"), () => lancerLecon(l, true)); b(TR("Relire la leçon", "Reread the lesson"), () => lancerLecon(l), "second"); b(TR("Fermer", "Close"), null, "second"); });
}

const VUES = {
  parcours(v) {
    const n = LECONS.filter(apprise).length, p = prochaine(), d = dus().length;
    v.innerHTML = `<div class="tete"><div><h1>${n ? p ? TR("On continue.", "Keep going.") : TR("Parcours terminé.", "All lessons complete.") : TR("L'électronique, pas à pas.", "Electronics, step by step.")}</h1><p>${n ? `${TR(`${n} leçon${n > 1 ? "s apprises" : " apprise"} sur ${LECONS.length}. `, `${n} of ${LECONS.length} lessons learned. `)}${d ? pl(d, TR("exercice", "exercise")) + TR(" à revoir.", " to review.") : TR("Tes révisions sont à jour.", "Your reviews are up to date.")}` : TR("Des leçons de quelques minutes, des montages à manipuler et des rappels réguliers. Aucune limite : avance autant que tu veux.", "Lessons that take a few minutes, circuits to play with and regular reviews. No limits: go as far as you like.")}</p></div>
      <div class="actions">${p ? `<button type="button" class="bouton" id="go">${pauses[p.id] ? TR("Reprendre", "Resume") : n ? TR("Continuer", "Continue") : TR("Commencer", "Start")}${TR(" :", ":")} ${p.t}</button>` : ""}${d ? `<button type="button" class="bouton second" id="rev">${TR(`Réviser (${d})`, `Review (${d})`)}</button>` : ""}</div></div>
      <div class="carte-pcb"><span class="vis"></span><span class="vis"></span><span class="vis"></span><span class="vis"></span><svg class="pistes" aria-hidden="true"></svg>${CHAPITRES.map(c => `<section class="chapitre"><div><h2>${c.t}</h2><p>${c.s}</p></div><ol>${c.l.map(l => {
        const f = apprise(l), k = dus(l).length;
        return `<li><button type="button" class="pad ${f ? "faite" : l === p ? "suivante" : ""}" data-l="${l.id}"><i>${l.n}</i><span>${l.t}</span><small class="${k ? "du" : ""}">${f ? k ? TR(`${k} à revoir`, `${k} to review`) : TR(`Maîtrise ${Math.round(maitrise(l) * 100)} %`, `Mastery ${Math.round(maitrise(l) * 100)}%`) : l.but}</small></button></li>`;
      }).join("")}</ol></section>`).join("")}</div>`;
    if (p) $("#go").onclick = () => lancerLecon(p);
    if (d) $("#rev").onclick = () => lancerRevision(12);
    $$(".pad", v).forEach(b => b.onclick = () => ouvrirLecon(parId[b.dataset.l]));
    tracer();
  },
  reviser(v) {
    const k = connus().length, d = dus().length, r = TOUS.length;
    if (!k) { v.innerHTML = `<div class="tete"><div><h1>${TR(`Rien à réviser encore.`, `Nothing to review yet.`)}</h1><p>${TR(`Termine une première leçon : ses exercices reviendront ici, puis de plus en plus espacés à mesure que tu les retiens.`, `Finish your first lesson: its exercises will come back here, at longer and longer intervals as you remember them.`)}</p></div><button type="button" class="bouton" id="go">${TR(`Commencer : ${LECONS[0].t}`, `Start: ${LECONS[0].t}`)}</button></div>`; $("#go").onclick = () => lancerLecon(LECONS[0]); return; }
    v.innerHTML = `<div class="tete"><div><h1>${d ? pl(d, TR("exercice", "exercise")) + TR(" à revoir.", " to review.") : TR("Tes révisions sont à jour.", "Your reviews are up to date.")}</h1><p>${d ? TR("Commence par ceux-là : c'est le bon moment pour les fixer.", "Start with these: now is the right time to make them stick.") : TR("Tu peux continuer à t'entraîner. Les notions les moins solides passent en premier.", "You can keep practicing. Your weakest topics come first.")}</p></div></div>
      <div class="panneau"><h2>${TR(`Lancer une séance`, `Start a session`)}</h2><div class="actions"><button type="button" class="bouton" data-n="12">${TR(`12 exercices`, `12 exercises`)}</button><button type="button" class="bouton second" data-n="30">${TR(`30 exercices`, `30 exercises`)}</button><button type="button" class="bouton second" data-n="0">${TR(`Sans fin`, `Endless`)}</button></div></div>
      <div class="panneau"><h2>${TR(`Réviser un chapitre`, `Review a chapter`)}</h2><div class="actions">${CHAPITRES.map((c, i) => c.l.some(apprise) ? `<button type="button" class="bouton second" data-ch="${i}">${c.t}</button>` : "").join("")}</div></div>
      <div class="panneau"><h2>${TR(`Comment ça revient`, `How reviews work`)}</h2><p>${TR(`Une réponse juste repousse l'exercice : 8 heures, puis 1, 3, 7, 16 et 35 jours. Une erreur le ramène au bout de 10 minutes, et une seconde fois dans la même séance. Les calculs changent de valeurs à chaque passage.`, `A correct answer pushes the exercise back: 8 hours, then 1, 3, 7, 16 and 35 days. A mistake brings it back after 10 minutes, and once more in the same session. Calculations use new values every time.`)}</p><p>${TR(`Chaque nouvelle leçon glisse aussi jusqu'à 5 exercices des leçons précédentes.`, `Each new lesson also slips in up to 5 exercises from earlier lessons.`)}</p><p class="discret">${TR(`${pl(k, "exercice débloqué", "exercices débloqués")} sur ${r}.`, `${k} of ${r} exercises unlocked.`)}</p></div>`;
    $$("[data-n]", v).forEach(b => b.onclick = () => +b.dataset.n ? lancerRevision(+b.dataset.n) : lancerRevision(10, undefined, true));
    $$("[data-ch]", v).forEach(b => b.onclick = () => lancerRevision(12, e => e.l.ch === +b.dataset.ch));
  },
  atelier(v) { Atelier.monter(v); },
  suivi(v) {
    const cs = connus().map(etatCarte), n = cs.reduce((s, c) => s + c.n, 0), k = cs.reduce((s, c) => s + c.k, 0), nj = Object.keys(S.jours).length;
    const t = Date.now(), ce = new Date(); ce.setHours(24, 0, 0, 0); const f = +ce, g = (a, b) => cs.filter(c => c.d > a && c.d <= b).length;
    const auj = new Date(), dec = (auj.getDay() + 6) % 7, cases = [];
    for (let i = 11 * 7 + dec; i >= 0; i--) { const j = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - i), q = S.jours[cleJour(j)] || 0; cases.push(`<i class="${q > 19 ? "n2" : q ? "n1" : ""}" title="${j.toLocaleDateString(REGION, { day: "numeric", month: "long" })}${TR(" :", ":")} ${TR(`${pl(q, "réponse")}`, `${pl(q, "answer")}`)}"></i>`); }
    const quand = l => { const d = Math.min(...l.x.map((_, i) => (S.cartes[l.id + "." + i] || { d: 0 }).d)); return d <= t ? TR("maintenant", "now") : d < f ? TR("aujourd'hui", "today") : d < f + JOUR ? TR("demain", "tomorrow") : TR("le ", "") + new Date(d).toLocaleDateString(REGION, { day: "numeric", month: "long" }); };
    v.innerHTML = `<div class="tete"><h1>${TR(`Ton suivi`, `Your progress`)}</h1></div>
      <div class="chiffres"><div><b>${LECONS.filter(apprise).length} / ${LECONS.length}</b><span>${TR(`leçons apprises</span>`, `lessons learned</span>`)}</div><div><b>${cs.filter(c => c.b >= 4).length}</b><span>${TR(`exercices solides`, `solid exercises`)}</span></div><div><b>${n ? Math.round(k / n * 100) + PC : "–"}</b><span>${TR(`de réponses justes`, `correct answers`)}</span></div><div><b>${nj}</b><span>${TR(`${nj > 1 ? "jours" : "jour"} de pratique`, `${nj === 1 ? "day" : "days"} of practice`)}</span></div></div>
      <div class="duo"><div class="panneau"><h2>${TR(`12 dernières semaines`, `Last 12 weeks`)}</h2><div class="jours" role="img" aria-label="${TR(`${pl(nj, "jour")} de pratique au total`, `${pl(nj, "day")} of practice in total`)}">${cases.join("")}</div></div>
      <div class="panneau"><h2>${TR(`Révisions prévues`, `Upcoming reviews`)}</h2><ul class="echeances"><li>${TR(`Maintenant`, `Now`)} <b>${dus().length}</b></li><li>${TR(`Plus tard aujourd'hui`, `Later today`)} <b>${g(t, f)}</b></li><li>${TR(`Demain`, `Tomorrow`)} <b>${g(f, f + JOUR)}</b></li><li>${TR(`Dans la semaine`, `Within a week`)} <b>${g(f + JOUR, f + 7 * JOUR)}</b></li></ul></div></div>
      <div class="panneau"><h2>${TR(`Leçon par leçon`, `Lesson by lesson`)}</h2><table class="tableau"><thead><tr>${TR(`<th>Leçon</th>`, `<th>Lesson</th>`)}${TR(`<th>Maîtrise</th>`, `<th>Mastery</th>`)}<th class="cache-mobile">${TR(`Apprise le`, `Learned on`)}</th><th>${TR(`Prochain rappel`, `Next review`)}</th></tr></thead><tbody>${LECONS.map(l => { const a = apprise(l), m = Math.round(maitrise(l) * 100); return `<tr class="${a ? "" : "discret"}"><td><button type="button" data-l="${l.id}">${l.n}. ${l.t}</button></td><td>${a ? `<span class="jauge" role="img" aria-label="${m}${PC}" title="${m}${PC}"><i style="width:${m}%"></i></span>` : TR("à découvrir", "not started")}</td><td class="cache-mobile">${a ? new Date(S.faites[l.id]).toLocaleDateString(REGION, { day: "numeric", month: "short", year: "numeric" }) : ""}</td><td>${a ? quand(l) : ""}</td></tr>`; }).join("")}</tbody></table></div>
      <div class="panneau" id="compteur"></div>
      <div class="panneau"><h2>${TR(`Sauvegarde</h2>`, `Backup</h2>`)}<p>${TR(`Ta progression et tes projets sont enregistrés sur cet appareil. Exporte-la pour la garder ou la transférer.`, `Your progress and projects are saved on this device. Export them to keep a copy or move them elsewhere.`)}</p><div class="actions"><button type="button" class="bouton second" id="exp">${TR(`Exporter</button>`, `Export</button>`)}<button type="button" class="bouton second" id="imp">${TR(`Importer</button>`, `Import</button>`)}<button type="button" class="bouton danger" id="raz">${TR(`Tout effacer</button>`, `Erase everything</button>`)}</div><input type="file" id="fic" accept=".json" hidden></div>`;
    $$("[data-l]", v).forEach(b => b.onclick = () => ouvrirLecon(parId[b.dataset.l]));
    panneauCompteur($("#compteur"));
    $("#exp").onclick = exporter;
    $("#imp").onclick = () => $("#fic").click();
    $("#fic").onchange = async e => {
      const fi = e.target.files[0]; if (!fi) return;
      let d; try { if (fi.size < 2e7) d = JSON.parse(await fi.text()); } catch { }
      e.target.value = "";
      if (!valide(d) || (d.atelier && !atelierValide(d.atelier))) return dialogue(TR(`<h2>Import impossible</h2><p>Ce fichier n'est pas une sauvegarde Au courant. Choisis un fichier créé avec « Exporter ».</p>`, `<h2>Import failed</h2><p>This file is not an Au courant backup. Choose a file created with “Export”.</p>`), b => b(TR("Fermer", "Close")));
      dialogue(TR(`<h2>Remplacer ta progression ?</h2><p>La sauvegarde contient ${pl(Object.keys(d.faites).length, "leçon apprise", "leçons apprises")}. Elle remplacera ta progression et tes projets actuels.</p>`, `<h2>Replace your progress?</h2><p>The backup contains ${pl(Object.keys(d.faites).length, "learned lesson")}. It will replace your current progress and projects.</p>`), b => { b(TR("Remplacer", "Replace"), () => { S = nettoyer(d); Object.keys(pauses).forEach(x => delete pauses[x]); sauver(); theme(); afficher(); }); b(TR("Annuler", "Cancel"), null, "second"); });
    };
    $("#raz").onclick = () => dialogue(TR(`<h2>Effacer ta progression ?</h2><p>Leçons apprises, révisions, historique et projets de l'atelier seront supprimés. Exporte une sauvegarde avant si tu hésites.</p>`, `<h2>Erase your progress?</h2><p>Learned lessons, reviews, history and workshop projects will be deleted. Export a backup first if you are unsure.</p>`), b => { b(TR("Annuler", "Cancel"), null, "second"); b(TR("Tout effacer", "Erase everything"), () => { const th = S.theme; S = vide(); S.theme = th; Object.keys(pauses).forEach(x => delete pauses[x]); sauver(); afficher(); }, "danger"); });
  },
  fiches(v) {
    const noms = Object.entries(SYM).filter(([, s]) => !s.variante);
    v.innerHTML = `<div class="tete"><div>${TR(`<h1>Fiches</h1>`, `<h1>Notes</h1>`)}<p>${TR(`L'essentiel de chaque leçon et tous les symboles, à garder sous la main pendant un montage.`, `The key points of every lesson and all the symbols, to keep at hand while you build.`)}</p></div></div>
      <input class="recherche" type="search" placeholder="${TR(`Chercher : LED, pull-up, gain…`, `Search: LED, pull-up, gain…`)}" aria-label="${TR(`Chercher dans les fiches`, `Search the notes`)}">
      <div class="fiches">${LECONS.map(l => `<article class="panneau fiche" data-l="${l.id}"><h2 style="margin:0">${l.t}</h2><span class="etat">${TR(`Leçon ${l.n}${apprise(l) ? ", apprise" : ""}`, `Lesson ${l.n}${apprise(l) ? ", learned" : ""}`)}</span><ul>${l.r.map(r => `<li>${r}</li>`).join("")}</ul></article>`).join("")}</div><p class="rien discret" hidden>${TR(`Aucune fiche ne contient ce mot. Essaie un terme plus court.`, `No note contains this word. Try a shorter term.`)}</p>
      <div class="panneau">${TR(`<h2>Symboles</h2>`, `<h2>Symbols</h2>`)}<div class="grille-symboles">${noms.map(([n, s]) => `<div style="text-align:center">${sym(n)}<span>${s.nom}</span></div>`).join("")}</div></div>`;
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

function exporter() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `au-courant-${cleJour()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); }
function theme() {
  const n = S.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "noir" : "blanc");
  document.documentElement.dataset.theme = n;
  $("#theme").textContent = n === "noir" ? TR("Thème clair", "Light theme") : TR("Thème sombre", "Dark theme");
}
/* Langue : textes fixes de la page, puis bouton. Changer de langue recharge l'appli ; la progression ne bouge pas. */
if (LANGUE === "en") { document.title = "Au courant: learn electronics"; $$("[data-en]").forEach(e => e.textContent = e.dataset.en); $(".barre nav").setAttribute("aria-label", "Sections"); }
$("#langue").textContent = TR("English", "Français"); $("#langue").lang = TR("en", "fr");
$("#langue").onclick = () => { try { localStorage.setItem(CLE_LANGUE, TR("en", "fr")); } catch { } location.reload(); };
$("#theme").onclick = () => { S.theme = document.documentElement.dataset.theme === "noir" ? "blanc" : "noir"; sauver(); theme(); };
function pastille() { const n = dus().length, p = $("#pastille"); p.hidden = !n; p.textContent = n; }
/* ---------- Réservé à l'appli installée ----------
   Sur le site, un onglet de navigateur ne montre que la page d'installation. L'appli Windows et les fichiers locaux ne sont pas concernés. */
const FENETRE_APPLI = matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: minimal-ui)");
const enAppli = () => {
  let vu = FENETRE_APPLI.matches || navigator.standalone === true;
  /* F11 dans l'appli change le mode d'affichage : on se souvient de cette fenêtre. */
  try { if (vu) sessionStorage.setItem("aucourant.appli", "1"); else vu = sessionStorage.getItem("aucourant.appli") === "1"; } catch { }
  return vu;
};
let aInstaller = (/\.github\.io$/.test(location.hostname) || location.port === "5541") && !enAppli(), invite = null, installee = false;
addEventListener("beforeinstallprompt", e => { if (!aInstaller) return; e.preventDefault(); invite = e; afficher(); });
addEventListener("appinstalled", () => { invite = null; installee = true; if (aInstaller) afficher(); });
FENETRE_APPLI.addEventListener("change", () => { if (aInstaller && enAppli()) { aInstaller = false; lancerComptage(); afficher(); } });
function marcheASuivre() {
  const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const T = {
    ios: ["iPhone, iPad", TR("Touche <b>Partager</b>, puis <b>Sur l'écran d'accueil</b>.", "Tap <b>Share</b>, then <b>Add to Home Screen</b>.")],
    android: ["Android (Chrome)", TR("Ouvre le menu <b>⋮</b>, puis <b>Ajouter à l'écran d'accueil</b> et <b>Installer</b>.", "Open the <b>⋮</b> menu, then <b>Add to Home screen</b> and <b>Install</b>.")],
    edge: [TR("Ordinateur (Edge)", "Computer (Edge)"), TR("Ouvre le menu <b>…</b>, puis <b>Applications</b> et <b>Installer ce site en tant qu'application</b>.", "Open the <b>…</b> menu, then <b>Apps</b> and <b>Install this site as an app</b>.")],
    chrome: [TR("Ordinateur (Chrome)", "Computer (Chrome)"), TR("Clique sur l'icône d'installation, à droite de la barre d'adresse.", "Click the install icon on the right of the address bar.")],
    safari: ["Mac (Safari)", TR("Ouvre le menu <b>Fichier</b>, puis <b>Ajouter au Dock</b>.", "Open the <b>File</b> menu, then <b>Add to Dock</b>.")]
  };
  const ici = ios ? "ios" : /Firefox/.test(u) ? null : /Android/.test(u) ? "android" : /Edg\//.test(u) ? "edge" : /Chrome\//.test(u) ? "chrome" : /Safari\//.test(u) ? "safari" : null;
  return { ici: ici && T[ici], autres: Object.keys(T).filter(k => k !== ici).map(k => T[k]) };
}
function pageInstaller(v) {
  const { ici, autres } = marcheASuivre(), n = Object.keys(S.faites).length + Object.keys(S.cartes).length + (S.atelier ? 1 : 0);
  v.innerHTML = `<section class="installer"><img src="icone-192.png" alt="" width="96" height="96"><h1>${installee ? TR("Au courant est installée.", "Au courant is installed.") : TR("Installe Au courant.", "Install Au courant.")}</h1>
    ${installee ? `<p>${TR("Ouvre-la depuis son icône, puis ferme cet onglet.", "Open it from its icon, then close this tab.")}</p>` : `<p>${TR("28 leçons d'électronique et un atelier 3D, dans une appli gratuite qui marche sans internet. Elle s'utilise installée, pas dans le navigateur.", "28 electronics lessons and a 3D workshop, in a free app that works offline. It runs as an installed app, not in the browser.")}</p>
    ${invite ? `<button type="button" class="bouton" id="inst">${TR("Installer l'appli", "Install the app")}</button>` : `<p class="panneau">${ici ? ici[1] : TR("Ce navigateur ne sait pas installer l'appli. Ouvre cette page avec Chrome, Edge ou Safari.", "This browser cannot install the app. Open this page in Chrome, Edge or Safari.")}</p>`}
    <p class="discret">${TR("Déjà installée ? Ouvre-la depuis son icône.", "Already installed? Open it from its icon.")}</p><p class="discret">${TR("L'appli compte ses installations de façon anonyme. Tu peux le désactiver dans Suivi.", "The app counts its installs anonymously. You can turn this off in Progress.")}</p>
    <details><summary>${TR("Sur un autre appareil", "On another device")}</summary><ul>${autres.map(([a, b]) => `<li><b>${a}</b><br>${b}</li>`).join("")}</ul></details>`}
    ${n ? `<p class="discret">${TR("Ta progression faite dans ce navigateur est toujours là. Si l'appli ne la retrouve pas, enregistre-la ici, puis utilise Suivi, « Importer ».", "The progress you made in this browser is still here. If the app does not pick it up, save it here, then use Progress, “Import”.")}</p><button type="button" class="petit" id="expi">${TR("Exporter ma progression", "Export my progress")}</button>` : ""}</section>`;
  if ($("#inst")) $("#inst").onclick = async () => { const i = invite; invite = null; await i.prompt(); await i.userChoice; if (aInstaller) afficher(); };
  if ($("#expi")) $("#expi").onclick = exporter;
}
/* ---------- Compteur anonyme ----------
   Chaque appareil ajoute 1 à la première ouverture, puis 1 par mois d'utilisation. Rien d'autre n'est envoyé : ni identifiant, ni progression.
   Les onglets de navigateur, les tests et les copies locales ne comptent pas. */
const COMPTEUR = "https://abacus.jasoncameron.dev", ESPACE = "au-courant-appli", CLE_COMPTE = "aucourant.compte";
const moisCle = (d = new Date()) => `actifs-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const surWindows = location.hostname === "au-courant.local", comptable = () => stockage && location.search !== "?verif" && (surWindows || (/\.github\.io$/.test(location.hostname) && !aInstaller));
const lireCompte = () => { try { const c = JSON.parse(localStorage.getItem(CLE_COMPTE)); return obj(c) ? c : {}; } catch { return {}; } };
const appelCompteur = async chemin => { const r = await fetch(`${COMPTEUR}/${chemin}`, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(8000) }); if (r.status === 404) return 0; if (!r.ok) throw new Error("compteur " + r.status); const v = (await r.json()).value; if (!Number.isInteger(v) || v < 0) throw new Error("compteur illisible"); return v; };
let comptage = null;
async function compter() {
  const noter = x => { try { localStorage.setItem(CLE_COMPTE, JSON.stringify({ ...lireCompte(), ...x })); } catch { } };
  if (!comptable() || lireCompte().non) return;
  try { if (!lireCompte().installe) { await appelCompteur(`hit/${ESPACE}/installe-${surWindows ? "windows" : "navigateur"}`); noter({ installe: true }); } const m = moisCle(); if (lireCompte().mois !== m) { await appelCompteur(`hit/${ESPACE}/${m}`); noter({ mois: m }); } } catch { /* hors ligne : nouvel essai à la prochaine ouverture */ }
}
const lancerComptage = () => comptage ||= compter().finally(() => { comptage = null; });
function panneauCompteur(z) {
  z.innerHTML = `<h2>${TR("Utilisation de l'appli", "App usage")}</h2><div id="cpt"><p class="discret">${TR("Lecture des chiffres…", "Loading the figures…")}</p></div><p class="discret">${TR("Un appareil compte une fois à la première ouverture, puis une fois par mois. Aucun nom, identifiant ni progression n'est envoyé. Le service Abacus, qui tient le compte, voit passer l'adresse internet comme n'importe quel site.", "A device counts once when first opened, then once a month. No name, identifier or progress is sent. The Abacus service that keeps the count sees the internet address, as any website does.")}</p><label class="champ-compte"><input type="checkbox" id="cptoui" ${lireCompte().non ? "" : "checked"}> ${TR("Compter cet appareil", "Count this device")}</label>`;
  $("#cptoui", z).onchange = e => { try { localStorage.setItem(CLE_COMPTE, JSON.stringify({ ...lireCompte(), non: !e.target.checked })); } catch { } if (e.target.checked) lancerComptage(); };
  (async () => {
    let h; try {
      await comptage; const [w, n, m] = await Promise.all(["installe-windows", "installe-navigateur", moisCle()].map(k => appelCompteur(`get/${ESPACE}/${k}`)));
      h = `<div class="chiffres"><div><b>${nb(w + n)}</b><span>${TR("appareils depuis le début", "devices since the start")}</span></div><div><b>${nb(m)}</b><span>${TR("actifs ce mois-ci", "active this month")}</span></div><div><b>${nb(w)}</b><span>${TR("sur l'appli Windows", "on the Windows app")}</span></div><div><b>${nb(n)}</b><span>${TR("installés depuis le site", "installed from the website")}</span></div></div>`;
    } catch { h = `<p>${TR("Chiffres indisponibles : vérifie ta connexion, puis reviens sur cette page.", "Figures unavailable: check your connection, then come back to this page.")}</p>`; }
    const c = $("#cpt", z); if (c) c.innerHTML = h;
  })();
}
let vueCourante;
function afficher() {
  if (aInstaller) { document.body.dataset.vue = "installer"; return pageInstaller($("#vue")); }
  const h = location.hash.slice(1), n = Object.hasOwn(VUES, h) ? h : "parcours";
  $$(".barre nav a").forEach(a => a.getAttribute("href") === "#" + n ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.body.dataset.vue = n; VUES[n]($("#vue")); pastille();
  if (!stockage) $("#vue").insertAdjacentHTML("afterbegin", `<p class="alerte">${TR(`Ce navigateur refuse d'enregistrer ta progression. Ouvre l'appli dans une fenêtre normale (pas en navigation privée).`, `This browser will not save your progress. Open the app in a normal window (not in private browsing).`)}</p>`);
  if (vueCourante && vueCourante !== n) scrollTo(0, 0); vueCourante = n;
}
addEventListener("hashchange", () => { if (!seance) afficher(); else fermer(); });
addEventListener("resize", tracer);
setInterval(() => { if (!seance) pastille(); }, 30e3);
sauver(); theme(); lancerComptage(); afficher();
if (document.fonts) document.fonts.ready.then(tracer);
/* Version en ligne : garde une copie pour le hors-ligne. Inutile dans l'application de bureau et en double-clic. */
if ("serviceWorker" in navigator && /\.github\.io$|^localhost$/.test(location.hostname) && location.port !== "5540") navigator.serviceWorker.register("sw.js").catch(e => console.warn("Hors-ligne indisponible", e));
