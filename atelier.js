/* Atelier 3D : poser les pièces, simuler, puis reproduire le montage en vrai. */
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const nouvelId = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const idSur = x => typeof x === "string" && /^\w{1,40}$/.test(x);
function atelierValide(a) {
  return obj(a) && Array.isArray(a.projets) && a.projets.length > 0 && a.projets.length <= 1000 && a.projets.every(p => obj(p) && idSur(p.id) && typeof p.nom === "string" && Array.isArray(p.c) && p.c.length <= 1000 && p.c.every(c => {
    const P = obj(c) && typeof c.t === "string" && Object.hasOwn(PIECES, c.t) && PIECES[c.t];
    return P && idSur(c.id) && Array.isArray(c.p) && c.p.length === P.pins.length && c.p.every(h => typeof h === "string" && trouLu(h)) && (!P.vals || P.vals.includes(c.v)) && (P.vals || P.def.v === c.v) && ["k", "k2"].every(k => P.def[k] === undefined || (Number.isFinite(c[k]) && c[k] >= 0 && c[k] <= 1)) && (P.genre !== "carte" || progValide(c.prog, c.t));
  }));
}
/* Recopie un atelier déjà validé en ne gardant que les champs connus */
function nettoyerAtelier(a) {
  const projets = a.projets.map(p => {
    const r = { id: p.id, nom: p.nom.slice(0, 200), c: p.c.map(c => { const D = PIECES[c.t].def, x = { id: c.id, t: c.t, p: [...c.p] }; if (D.v !== undefined) x.v = c.v; if (D.k !== undefined) x.k = c.k; if (D.k2 !== undefined) x.k2 = c.k2; if (c.prog && PIECES[c.t].genre === "carte") x.prog = nettoyerProg(c.prog); if (D.on !== undefined) x.on = c.on === true; return x; }) };
    if (Number.isInteger(p.etape) && p.etape >= 0 && p.etape <= p.c.length) r.etape = p.etape;
    return r;
  });
  return { projets, cur: projets.some(p => p.id === a.cur) ? a.cur : projets[0].id };
}
const ORDRE_POSE = [...Object.keys(CARTES), "fil", "res", "diode", "ne555", "bouton", "inter", "npn", "nmos", "ldr", "led", "cond", "pot", "piezo", ...Object.keys(MODULES), "moteur", "pile"];
const NOMBRES = u => v => Math.abs(v) >= 1 ? nb(+v.toFixed(2)) + " " + u : nb(+(v * 1000).toFixed(Math.abs(v) < .01 ? 2 : 1)) + " m" + u;
const volt = NOMBRES("V"), ampere = NOMBRES("A"), watt = NOMBRES("W");

const Atelier = (() => {
  let el, fab, scene, cam, rendu, comp, gtao, ctl, pieces3, marques, fantome, poignees, fumees = [], vues = new Map(), pret = false, sale = true;
  let sel = null, outil = null, circ = null, etats = {}, onglet = "montage", etapeR = -1, annuler = [], refaire = [], survol = null, glisse = null, appui = null, lent = 0, son = true, audio = null, frq = {}, dernier = 0, tMes = 0, libre = false;
  const q = s => $(s, el), prj = () => S.atelier.projets.find(p => p.id === S.atelier.cur) || S.atelier.projets[0], C = () => prj().c, piece = id => C().find(c => c.id === id);
  const copie = (nom, c) => { const p = { id: nouvelId(), nom, c: c.map(x => ({ ...JSON.parse(JSON.stringify(x)), id: nouvelId() })) }; S.atelier.projets.push(p); S.atelier.cur = p.id; return p; };

  function monter(hote) {
    if (!S.atelier) { S.atelier = { projets: [], cur: "" }; copie(MODELES[0].nom, MODELES[0].c()); sauver(); }
    if (!el) construire();
    hote.replaceChildren(el);
    if (!pret) try { init3d(); } catch (e) { console.error(e); q(".scene").innerHTML = `<p class="alerte" style="margin:20px">${TR(`L'affichage 3D n'a pas pu démarrer. Mets à jour le pilote de ta carte graphique ou active l'accélération matérielle, puis relance l'appli.`, `The 3D view could not start. Update your graphics driver or turn on hardware acceleration, then restart the app.`)}</p>`; }
    ouvrirProjet(); dernier = performance.now(); requestAnimationFrame(boucle3d);
  }

  /* ---------- Interface ---------- */
  function construire() {
    el = document.createElement("div"); el.className = "atelier";
    el.innerHTML = `<div class="a-haut"><select class="a-projet" aria-label="${TR(`Projet ouvert`, `Open project`)}"></select><button type="button" class="petit" data-a="gerer">${TR(`Projet…`, `Project…`)}</button><button type="button" class="petit" data-a="nouveau">${TR(`Nouveau</button>`, `New</button>`)}<button type="button" class="petit" data-a="modeles">${TR(`Modèles</button>`, `Examples</button>`)}<button type="button" class="petit" data-a="guide">${TR(`C'est quoi ?</button>`, `What is it?</button>`)}<span class="vide"></span>
      <button type="button" class="petit" data-a="annuler" title="Ctrl+Z">${TR(`Annuler</button>`, `Undo</button>`)}<button type="button" class="petit" data-a="refaire" title="Ctrl+Y">${TR(`Rétablir</button>`, `Redo</button>`)}<button type="button" class="petit" data-a="son" aria-pressed="true">${TR(`Son</button>`, `Sound</button>`)}<button type="button" class="bouton" data-a="allumer">${TR(`Allumer</button>`, `Power on</button>`)}</div>
      <div class="a-palette" role="group" aria-label="${TR("Pièces", "Parts")}"><div class="a-genres">${[["pile", TR("Composants", "Components")], ["uno", TR("Cartes", "Boards")], ["hcsr04", "Modules"]].map(([t, n]) => `<button type="button" data-g="${t}">${n}</button>`).join("")}</div>${Object.entries(PIECES).map(([t, P]) => `${t === "pile" ? `<h3>${TR("Composants", "Components")}</h3>` : t === "uno" ? `<h3>${TR("Cartes", "Boards")}</h3>` : t === "hcsr04" ? `<h3>Modules</h3>` : ""}<button type="button" data-t="${t}"><span>${P.sym ? sym(P.sym) : t === "fil" ? `<svg class="schema" viewBox="-36 -33 72 66"><path class="trait" d="M-28 14C-20 -22 20 -22 28 14"/></svg>` : t === "ne555" ? `<svg class="schema" viewBox="-36 -33 72 66"><path class="trait" d="M-20 -14H20V14H-20ZM-14 -14V-22M-5 -14V-22M5 -14V-22M14 -14V-22M-14 14V22M-5 14V22M5 14V22M14 14V22"/></svg>` : P.genre === "carte" ? `<svg class="schema" viewBox="-36 -33 72 66"><path class="trait" d="M-26 -14H26V14H-26ZM-32 -6H-20V6H-32M-4 -6H12V6H-4ZM-16 -14V-21M-6 -14V-21M4 -14V-21M14 -14V-21M-16 14V21M-6 14V21M4 14V21M14 14V21"/></svg>` : P.genre ? `<svg class="schema" viewBox="-36 -33 72 66"><path class="trait" d="M-22 -18H22V10H-22ZM-12 10V22M-4 10V22M4 10V22M12 10V22M-8 -4A8 8 0 1 0 8 -4A8 8 0 1 0 -8 -4"/></svg>` : `<svg class="schema" viewBox="-36 -33 72 66"><g class="trait"><path d="M-6 -8H-14V8H-6L6 18V-18ZM14 -8Q20 0 14 8M20 -14Q30 0 20 14"/></g></svg>`}</span>${P.nom}</button>`).join("")}</div>
      <div class="scene"><div class="a-consigne" role="status"></div><div class="a-bulle" hidden></div><div class="a-vues"><button type="button" class="petit" data-a="face">${TR(`Recentrer`, `Recenter`)}</button><button type="button" class="petit" data-a="dessus">${TR(`Vue de dessus`, `Top view`)}</button></div></div>
      <aside class="a-panneau"><div class="a-onglets" role="group" aria-label="${TR("Panneau", "Panel")}"><button type="button" data-o="montage">${TR(`Montage</button>`, `Circuit</button>`)}<button type="button" data-o="reel">${TR(`En réel</button>`, `Build it</button>`)}</div><div class="a-corps"></div></aside>`;
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.g) { const pal = q(".a-palette"), h = q(`[data-t="${b.dataset.g}"]`).previousElementSibling, a = h.getBoundingClientRect(), r = pal.getBoundingClientRect(), g = q(".a-genres").getBoundingClientRect(); pal.scrollBy({ top: a.top - r.top - g.height, left: a.left - r.left, behavior: calme() ? "auto" : "smooth" }); }
      if (b.dataset.a) actions[b.dataset.a](); if (b.dataset.t) prendre(b.dataset.t); if (b.dataset.o) { onglet = b.dataset.o; etapeR = onglet === "reel" ? (prj().etape ?? -1) : -1; if (onglet === "reel") { eteindre(); outil = null; sel = null; } tout(); }
      if (b.dataset.sel) { sel = b.dataset.sel; outil = null; tout(); }
    });
    q(".a-projet").onchange = e => { S.atelier.cur = e.target.value; sauver(); ouvrirProjet(); };
    document.addEventListener("keydown", clavier);
  }
  const actions = {
    allumer() { circ ? eteindre() : allumer(); tout(); },
    annuler() { if (annuler.length) { refaire.push(JSON.stringify(C())); prj().c = JSON.parse(annuler.pop()); change(false); } },
    refaire() { if (refaire.length) { annuler.push(JSON.stringify(C())); prj().c = JSON.parse(refaire.pop()); change(false); } },
    son() { son = !son; q('[data-a="son"]').setAttribute("aria-pressed", son); q('[data-a="son"]').textContent = son ? TR("Son", "Sound") : TR("Son coupé", "Sound off"); },
    nouveau() { copie(TR("Projet ", "Project ") + (S.atelier.projets.length + 1), [{ ...PIECES.pile.def, id: "x", t: "pile", p: ["+h1", "-h1"] }]); sauver(); ouvrirProjet(); },
    face() { libre = false; cadrer(false); }, dessus() { cadrer(true); libre = true; },
    gerer() {
      const p = prj(); dialogue(`${TR(`<h2>Projet</h2>`, `<h2>Project</h2>`)}<label class="champ">${TR(`Nom<input type="text" id="pnom"`, `Name<input type="text" id="pnom"`)} maxlength="60" value="${esc(p.nom)}"></label>`, b => {
        b(TR("Enregistrer", "Save"), () => { p.nom = $("#pnom").value.trim() || p.nom; sauver(); entete(); });
        b(TR("Dupliquer", "Duplicate"), () => { copie(p.nom + TR(" (copie)", " (copy)"), p.c); sauver(); ouvrirProjet(); }, "second");
        b(TR("Supprimer", "Delete"), () => dialogue(`<h2>${TR(`Supprimer « ${esc(p.nom)} » ?</h2><p>Le montage sera perdu définitivement.`, `Delete “${esc(p.nom)}”?</h2><p>The circuit will be lost for good.`)}</p>`, b => { b(TR("Annuler", "Cancel"), null, "second"); b(TR("Supprimer", "Delete"), () => { S.atelier.projets = S.atelier.projets.filter(x => x !== p); if (!S.atelier.projets.length) copie(MODELES[0].nom, MODELES[0].c()); S.atelier.cur = S.atelier.projets.at(-1).id; sauver(); ouvrirProjet(); }, "danger"); }), "danger");
      });
    },
    guide() {
      const L = Object.entries(PIECES), g = P => P.genre || "", titres = { "": TR("Composants", "Components"), carte: TR("Cartes", "Boards"), module: "Modules" };
      dialogue(`<h2>${TR("C'est quoi ?", "What is it?")}</h2><p class="discret">${TR("Toutes les pièces de l'atelier, expliquées simplement.", "Every part in the workshop, explained simply.")}</p><label class="champ a-cherche">${TR("Chercher", "Search")}<input type="search" id="gch" placeholder="${TR("capteur, écran, moteur…", "sensor, display, motor…")}" autocomplete="off"></label><div class="a-guide">${Object.entries(titres).map(([k, n]) => `<section><h3>${n}</h3>${L.filter(([, P]) => g(P) === k).map(([t, P]) => `<article data-f="${t}"><span class="ico">${q(`[data-t="${t}"] span`).innerHTML}</span><div><h4>${P.nom}</h4>${fiche(t)}<button type="button" class="petit" data-u="${t}">${TR("Utiliser", "Use it")}</button></div></article>`).join("")}</section>`).join("")}<p class="discret" id="grien" hidden>${TR("Aucune pièce ne correspond.", "No matching part.")}</p></div>`, b => b(TR("Fermer", "Close"), null, "second"));
      const d = $("#dlg"), net = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), arts = $$("article", d).map(a => [a, net(a.innerText)]);
      $("#gch").oninput = e => { const m = net(e.target.value).split(/\s+/).filter(Boolean); for (const [a, x] of arts) a.hidden = !m.every(y => x.includes(y)); for (const s of $$("section", d)) s.hidden = !$("article:not([hidden])", s); $("#grien").hidden = arts.some(([a]) => !a.hidden); $(".a-guide", d).scrollTop = 0; };
      $$("[data-u]", d).forEach(b => b.onclick = () => { d.close(); if (onglet === "reel") onglet = "montage"; if (outil?.t !== b.dataset.u) prendre(b.dataset.u); });
      const cible = outil?.t || (sel && piece(sel)?.t); if (cible) $(`[data-f="${cible}"]`, d).scrollIntoView({ block: "start" }); else d.scrollTop = 0;
    },
    modeles() {
      dialogue(`<h2>${TR(`Projets modèles`, `Example projects`)}</h2><p class="discret">${TR(`Chaque modèle s'ouvre en copie : modifie-le librement.`, `Each example opens as a copy: change it as you like.`)}</p><div class="a-modeles">${MODELES.map((m, i) => { const l = LECONS.find(l => l.id === m.lecon); return `<button type="button" class="option" data-m="${i}"><span><b>${m.nom}</b><br>${m.but}<br><small class="discret">${TR(`Leçon ${l.n} : ${l.t}${S.faites[l.id] ? ", apprise" : ""}`, `Lesson ${l.n}: ${l.t}${S.faites[l.id] ? ", learned" : ""}`)}</small></span></button>`; }).join("")}</div>`, b => b(TR("Fermer", "Close"), null, "second"));
      $$("[data-m]", $("#dlg")).forEach(b => b.onclick = () => { $("#dlg").close(); const m = MODELES[b.dataset.m]; copie(m.nom, m.c()); sauver(); ouvrirProjet(); });
    }
  };
  function ouvrirProjet() { libre = false; eteindre(); sel = null; outil = null; annuler = []; refaire = []; onglet = "montage"; etapeR = -1; tout(); cadrer(false); }
  function memoriser() { annuler.push(JSON.stringify(C())); if (annuler.length > 80) annuler.shift(); refaire = []; }
  function change(garder = true) { if (sel && !piece(sel)) sel = null; delete prj().etape; sauver(); if (circ) relancer(); tout(); }
  function tout() { entete(); panneau(); synchro(); consigne(); }
  function entete() {
    q(".a-projet").innerHTML = S.atelier.projets.map(p => `<option value="${p.id}" ${p === prj() ? "selected" : ""}>${esc(p.nom)}</option>`).join("");
    const a = q('[data-a="allumer"]'); a.textContent = circ ? TR("Éteindre", "Power off") : TR("Allumer", "Power on"); a.classList.toggle("marche", !!circ);
    q('[data-a="annuler"]').disabled = !annuler.length; q('[data-a="refaire"]').disabled = !refaire.length;
    $$("[data-o]", el).forEach(b => b.setAttribute("aria-pressed", b.dataset.o === onglet)); $$("[data-t]", el).forEach(b => b.setAttribute("aria-pressed", !!outil && outil.t === b.dataset.t));
  }
  function consigne(t) {
    const P = outil && PIECES[outil.t], z = q(".a-consigne");
    z.textContent = t || (outil ? P.forme ? P.aide || TR(`${P.nom} : clique le trou de gauche, les autres pattes suivent.`, `${P.nom}: click the leftmost hole, the other leads follow.`) : TR(`${P.nom}, ${P.pins[outil.trous.length]} : clique un trou.`, `${P.nom}, ${P.pins[outil.trous.length]}: click a hole.`) : circ ? TR("En marche. Survole un trou pour lire sa tension, appuie sur les boutons.", "Power is on. Hover over a hole to read its voltage, press the buttons.") : onglet === "reel" ? "" : C().length > 1 ? "" : TR("Choisis une pièce, puis clique dans les trous de la plaque.", "Choose a part, then click the holes on the board."));
    z.hidden = !z.textContent; z.classList.toggle("erreur", !!t);
  }
  /* Une carte bouche les trous entre ses deux rangées. Sur les cartes posées à côté, chaque broche reçoit un fil. */
  const couvert = (h, sauf) => { const [r, n] = trouLu(h) || [""]; return r.length === 1 && "abcdefghij".includes(r) && C().find(c => { const K = c.id !== sauf && CARTES[c.t]; if (!K || K.fixe) return false; const d = trouLu(c.p[0])[1]; return n >= d && n < d + K.n && r > K.rangs[0] && r < K.rangs[1]; }); };
  const occupe = (h, sauf) => C().find(c => c.id !== sauf && !(CARTES[c.t] && CARTES[c.t].fixe) && c.p.includes(h)) || couvert(h, sauf);
  /* Ce qui gêne la pose d'une carte : une pièce plantée sous elle */
  function sousCarte(t, o, sauf) { const K = CARTES[t]; if (!K || K.fixe) return null; const d = trouLu(o[0])[1]; for (const c of C()) if (c.id !== sauf) for (const h of c.p) { const [r, n] = trouLu(h); if (r.length === 1 && "abcdefghij".includes(r) && n >= d && n < d + K.n && r >= K.rangs[0] && r <= K.rangs[1]) return h; } return null; }
  const courtTrou = h => /^[ur]/.test(h) ? nomTrou(h) : h;

  /* Explication d'une pièce : ce que c'est, à quoi ça sert, ce qu'il faut retenir */
  const fiche = (t, note = true) => { const F = FICHES[t], N = note && PIECES[t].note; return `<div class="a-fiche"><p>${F.quoi}</p><p><b>${TR("À quoi ça sert", "What it is for")}</b>${F.sert}</p><p><b>${TR("À retenir", "Remember")}</b>${F.retenir}</p>${N ? `<p><b>${TR("Pour le brancher", "Connecting it")}</b>${N}</p>` : ""}</div>`; };

  function panneau() {
    const z = q(".a-corps"); if (onglet === "reel") return panneauReel(z);
    const c = sel && piece(sel), P = c && PIECES[c.t];
    z.innerHTML = `${outil && !c ? `<section class="a-piece"><h2>${PIECES[outil.t].nom}</h2>${fiche(outil.t)}</section>` : ""}${c ? `<section class="a-piece"><h2>${esc(libelle(c))}</h2><p class="a-quoi">${FICHES[c.t].quoi}</p><details class="a-plus"><summary>${TR("En savoir plus", "Learn more")}</summary>${fiche(c.t, false)}</details>${P.vals ? `<label class="champ">${c.t === "fil" || c.t === "led" ? TR("Couleur", "Color") : P.genre ? TR("Modèle", "Model") : TR("Valeur", "Value")}<select data-v>${P.vals.map((v, i) => `<option value="${i}" ${v === c.v ? "selected" : ""}>${P.fmt(v)}</option>`).join("")}</select></label>` : ""}${c.t === "res" ? resistance(bandesDe(c.v)) : ""}<div class="a-k"></div><div class="mesure" ${circ ? "" : "hidden"}></div>
      ${P.genre === "carte" ? `<label class="champ a-usb"><input type="checkbox" data-usb ${c.on ? "checked" : ""}> ${TR("Câble USB branché", "USB cable plugged in")}</label><div class="a-prog"></div>` : ""}
      <div class="a-trous">${CARTES[c.t]?.fixe ? "" : P.pins.slice(0, P.genre ? 1 : 99).map((n, i) => `<label class="champ">${n}<input type="text" data-i="${i}" value="${c.p[i]}" size="5" autocomplete="off" ${P.forme && i ? "disabled" : ""}></label>`).join("")}</div>${P.genre && P.forme ? `<details class="a-broches"><summary>${TR("Brochage", "Pinout")}</summary><ul>${P.pins.map((n, i) => `<li><b>${n}</b> ${courtTrou(c.p[i])}</li>`).join("")}</ul></details>` : ""}${P.note ? `<p class="discret">${P.note}</p>` : ""}
      <div class="actions">${P.forme ? "" : `<button type="button" class="petit" data-r>${TR(`Retourner</button>`, `Flip</button>`)}`}<button type="button" class="petit danger" data-x>${TR(`Supprimer</button>`, `Delete</button>`)}</div></section>` : ""}
      <section>${TR(`<h2>Conseils</h2>`, `<h2>Tips</h2>`)}<ul class="a-conseils"></ul></section>
      <section><h2>${TR(`Pièces du montage`, `Parts in this circuit`)}</h2><ul class="a-liste">${C().map(x => `<li><button type="button" data-sel="${x.id}" ${x.id === sel ? 'aria-current="true"' : ""}>${esc(libelle(x))}<small>${CARTES[x.t]?.fixe ? TR("à côté", "beside") : `${courtTrou(x.p[0])} … ${courtTrou(x.p.at(-1))}`}</small></button></li>`).join("")}</ul></section>`;
    conseils();
    if (!c) return;
    if (P.vals) $("[data-v]", z).onchange = e => { memoriser(); c.v = P.vals[e.target.value]; delete etats[c.id]; change(); };
    for (const [cle, nom, min, max, pas, u] of P.reg || []) { const d = document.createElement("div"); $(".a-k", z).append(d); let note = false; curseur(d, nom, min, max, pas, +(min + (max - min) * c[cle]).toFixed(1), v => nb(v) + u, v => { if (!note) { memoriser(); note = true; entete(); } c[cle] = (v - min) / (max - min); sauver(); synchro(); }); }
    if (P.inter) { const b = document.createElement("button"); b.type = "button"; b.className = "petit"; b.textContent = P.inter[+c.on]; b.onclick = () => { c.on = !c.on; b.textContent = P.inter[+c.on]; sauver(); synchro(); }; $(".a-k", z).append(b); }
    if (P.genre === "carte") { $("[data-usb]", z).onchange = e => { memoriser(); c.on = e.target.checked; change(); }; editeur($(".a-prog", z), c); }
    if (P.def.k !== undefined && !P.reg) { let noté = false; curseur($(".a-k", z), c.t === "ldr" ? TR("Lumière", "Light") : TR("Position", "Position"), 0, 100, 1, Math.round(c.k * 100), v => v + PC, v => { if (!noté) { memoriser(); noté = true; entete(); } c.k = v / 100; sauver(); synchro(); }); }
    if (c.t === "inter") { const b = document.createElement("button"); b.type = "button"; b.className = "petit"; b.textContent = TR("Basculer", "Toggle"); b.onclick = () => { c.on = !c.on; sauver(); synchro(); }; $(".a-k", z).append(b); }
    if (c.t === "bouton") { const b = document.createElement("button"); b.type = "button"; b.className = "petit"; b.textContent = c.on ? TR("Relâcher", "Release") : TR("Garder appuyé", "Keep pressed"); b.onclick = () => { c.on = !c.on; b.textContent = c.on ? TR("Relâcher", "Release") : TR("Garder appuyé", "Keep pressed"); synchro(); }; $(".a-k", z).append(b); }
    $$("[data-i]", z).forEach(i => i.onchange = () => { const h = i.value.trim().toLowerCase().replace("−", "-"); if (!bouger(c, +i.dataset.i, h)) i.value = c.p[i.dataset.i]; });
    const r = $("[data-r]", z); if (r) r.onclick = retourner; $("[data-x]", z).onclick = supprimer;
  }
  function conseils() {
    const u = $(".a-conseils", el); if (!u) return; const d = diagnostiquer(C(), circ), h = d.map(m => `<li class="${m.niv}">${m.id ? `<button type="button" data-sel="${m.id}">${m.t}</button>` : m.t}</li>`).join("") || `<li class="ok">${circ ? TR("Tout va bien : aucune pièce ne souffre.", "All good: no part is under strain.") : C().length ? TR("Rien à signaler. Allume pour vérifier.", "Nothing to report. Power on to check.") : TR("Le montage est vide.", "The circuit is empty.")}</li>`;
    if (u.innerHTML !== h && u.dataset.h !== h) { u.innerHTML = h; u.dataset.h = h; }
  }
  function mesures() {
    const m = $(".mesure", el); if (!m || !circ || !sel) return; const e = circ.el.find(e => e.c.id === sel);
    if (e && PIECES[e.c.t].genre && !e.s.hs) {
      const s = e.s, t = e.c.t, li = (a, b) => `<span><b>${a}</b> ${b}</span>`; m.hidden = false;
      m.innerHTML = estCarte(t) ? li(s.alim ? TR("En marche", "Running") : TR("Sans courant", "No power"), "") + li(ampere(e.i), TR("fournis au montage", "supplied to the circuit")) + (s.puce.con.length ? `<pre>${s.puce.con.map(esc).join("\n")}</pre>` : "") : li(volt(e.u), TR("tension", "voltage")) + li(ampere(Math.max(0, e.i)), TR("courant", "current")) + (t === "servo" ? li(Math.round(s.angle ?? 90) + "°", "angle") : t === "relais" ? li(s.actif ? TR("COM relié à NO", "COM connected to NO") : TR("COM relié à NC", "COM connected to NC"), "") : t === "buzzer" ? li(s.sonne ? TR("Il sonne", "Sounding") : TR("Silencieux", "Silent"), "") : "");
      return;
    }
    m.hidden = !e; if (!e) return; const hs = e.s.hs;
    m.innerHTML = hs ? `<b>${TR(`Hors service</b> Éteins puis rallume pour la remplacer.`, `Out of order</b> Power off and on again to replace it.`)}` : `<span><b>${volt(e.u)}${TR(`</b> tension</span>`, `</b> voltage</span>`)}<span><b>${ampere(e.im ?? e.i)}${TR(`</b> courant</span>`, `</b> current</span>`)}${/res|led|pot|npn|nmos|moteur/.test(e.c.t) ? `<span><b>${watt(Math.abs(e.p))}${TR(`</b> puissance</span>`, `</b> power</span>`)}` : ""}${e.c.t === "piezo" && frq[e.c.id]?.f ? `<span><b>${nb(Math.round(frq[e.c.id].f))} Hz</b> note</span>` : ""}`;
  }

  /* ---------- Programme d'une carte ---------- */
  function editeur(z, c) {
    const t = c.t, opt = (L, v) => L.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? "selected" : ""}>${esc(b)}</option>`).join(""), lab = (k, L, v, n) => `<select data-c="${k}" aria-label="${esc(n)}">${opt(L, v)}</select>`;
    const br = (cap, v, k, n) => { const L = broches(t, cap); return lab(k, L.map(b => [b.nom, b.nom + (/!/.test(b.k) ? " *" : "")]), v, n); }, nombre = (x, D) => `<input type="number" data-c="n" value="${x.n}" min="${D[0]}" max="${D[1]}" step="any" aria-label="${TR("valeur", "value")}">${D[3]}`;
    const srcs = (x, vide) => { const L = sources(t).map(s => [s, SOURCES[s][0]]), D = x.s && SOURCES[x.s]; return lab("s", vide ? [["", TR("sans mesure", "no reading")], ...L] : L, x.s, TR("mesure", "reading")) + (D && D[4] ? (D[4] > 1 ? " TRIG " : " ") + br(D[1], x.e, "e", TR("broche", "pin")) : "") + (D && D[4] > 1 ? " ECHO " + br(D[1], x.f, "f", "ECHO") : ""); };
    let ind = 0; const lignes = c.prog.map((x, i) => {
      const D = BLOCS[x.o][1]; if (x.o === "fin" || x.o === "sinon") ind--; const r = ind; if (/^(si|rep|sinon)$/.test(x.o)) ind++;
      const corps = [D.m ? `<input type="text" data-c="m" maxlength="21" value="${esc(x.m)}" aria-label="${TR("texte", "text")}">` : "", D.b ? br(D.b, x.b, "b", TR("broche", "pin")) : "", x.o === "suit" ? TR("en", "as") + " " + lab("c", [["pwm", TR("puissance", "power")], ["servo", "servo"]], x.c, "mode") + " " + TR("selon", "from") + " " + br("a", x.e, "e", TR("entrée", "input")) : "", x.o === "rgb" ? lab("c", D.c.map(k => [k, COUL_RGB[k][0]]), x.c, TR("couleur", "color")) : "", D.s ? srcs(x, D.s === "?") : "",
        x.o === "si" ? SOURCES[x.s][2] ? lab("q1", [["1", TR("est actif", "is on")], ["0", TR("est inactif", "is off")]], x.q === ">" ? "1" : "0", TR("condition", "condition")) : lab("q", [[">", ">"], ["<", "<"]], x.q, TR("condition", "condition")) + `<input type="number" data-c="n" value="${x.n}" step="any" aria-label="${TR("valeur", "value")}">${SOURCES[x.s][3]}` : "", D.n ? (x.o === "txt" ? TR("ligne", "line") + " " : "") + nombre(x, D.n) : ""].filter(Boolean).join(" ");
      return `<li data-l="${i}" style="margin-left:${r * 14}px"><div><b>${BLOCS[x.o][0]}</b> ${corps}</div><span><button type="button" data-m="-1" aria-label="${TR("Monter", "Move up")}">↑</button><button type="button" data-m="1" aria-label="${TR("Descendre", "Move down")}">↓</button>${x.o === "fin" ? "" : `<button type="button" data-m="x" aria-label="${TR("Retirer", "Remove")}">×</button>`}</span></li>`;
    }).join("");
    z.innerHTML = `<h3>${TR("Programme", "Program")}</h3><p class="discret">${TR("Il tourne en boucle.", "It runs in a loop.")}${/!/.test(CARTES[t].b) ? TR(" * broche à éviter.", " * pin best avoided.") : ""}</p><ol class="a-blocs">${lignes || `<li>${TR("Vide : ajoute un bloc.", "Empty: add a block.")}</li>`}</ol><div class="a-ajout"><select aria-label="${TR("Bloc à ajouter", "Block to add")}">${blocsDe(t).filter(o => !/^(fin|sinon)$/.test(o)).flatMap(o => o === "si" ? [["si", TR("Si", "If")], ["sisinon", TR("Si… sinon", "If… else")]] : [[o, BLOCS[o][0]]]).map(([a, b]) => `<option value="${a}">${b}</option>`).join("")}</select><button type="button" class="petit" data-plus>${TR("Ajouter", "Add")}</button><button type="button" class="petit" data-code>${TR("Voir le vrai code", "See the real code")}</button></div>`;
    const pose = P => { if (!progValide(P, t)) { consigne(TR("Ce changement casserait le programme.", "That change would break the program.")); editeur(z, c); return; } memoriser(); c.prog = P; const y = z.closest(".a-corps").scrollTop; delete etats[c.id]; change(); const n = q(".a-corps"); n.scrollTop = y; };
    const copieP = () => JSON.parse(JSON.stringify(c.prog));
    z.querySelectorAll("[data-c]").forEach(i => i.onchange = () => {
      const P = copieP(), x = P[+i.closest("li").dataset.l], k = i.dataset.c, D = BLOCS[x.o][1];
      if (k === "n") { let v = parseFloat(i.value); if (!Number.isFinite(v)) v = x.n; if (D.n) v = Math.min(D.n[1], Math.max(D.n[0], v)); if (/^(rep|txt|att|son)$/.test(x.o)) v = Math.round(v); x.n = v; } else if (k === "s") changerSource(x, t, i.value); else if (k === "q1") { x.q = i.value === "1" ? ">" : "<"; x.n = i.value === "1" ? 0 : 1; } else x[k] = i.value;
      pose(P);
    });
    z.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
      const P = copieP(), i = +b.closest("li").dataset.l, L = liens(P);
      if (b.dataset.m === "x") { const l = L[i], ote = P[i].o === "si" || P[i].o === "rep" ? [i, l.sinon, l.fin] : [i]; return pose(P.filter((_, k) => !ote.includes(k))); }
      const j = i + +b.dataset.m; if (j < 0 || j >= P.length) return; [P[i], P[j]] = [P[j], P[i]]; pose(P);
    });
    $("[data-plus]", z).onclick = () => { const o = $(".a-ajout select", z).value, P = copieP(); if (o === "sisinon") P.push(blocNeuf("si", t), { o: "sinon" }, { o: "fin" }); else { P.push(blocNeuf(o, t)); if (o === "si" || o === "rep") P.push({ o: "fin" }); } pose(P); };
    $("[data-code]", z).onclick = () => montrerCode(c);
  }
  async function copierTexte(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement("textarea"); a.value = t; ($("#dlg").open ? $("#dlg") : document.body).append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; } }
  function montrerCode(c) {
    const G = genererCode(c, C());
    dialogue(`<h2>${TR("Code pour", "Code for")} ${esc(G.titre)}</h2><p>${G.fichier}</p>${G.bibli.length ? `<p>${TR("Bibliothèques à installer :", "Libraries to install:")} <b>${G.bibli.map(esc).join(", ")}</b></p>` : ""}<pre class="a-code" tabindex="0">${esc(G.texte)}</pre>`, b => { b(TR("Copier le code", "Copy the code"), async () => { const ok = await copierTexte(G.texte); consigne(ok ? TR("Code copié.", "Code copied.") : TR("Copie impossible.", "Could not copy.")); }); b(TR("Fermer", "Close"), null, "second"); });
  }

  /* ---------- Guide pour le vrai montage ---------- */
  const etapes = () => [...C()].sort((a, b) => ORDRE_POSE.indexOf(a.t) - ORDRE_POSE.indexOf(b.t));
  function instruction(c) {
    const [a, b] = c.p.map(nomTrou), P = PIECES[c.t];
    if (P.genre === "carte") return (CARTES[c.t].fixe ? TR("Pose la carte à côté de la plaque, sans la brancher.", "Place the board beside the breadboard, unplugged.") : TR(`Prise USB à gauche, à cheval sur la rainure : patte ${P.pins[0]} en <b>${c.p[0]}</b>, patte ${P.pins[CARTES[c.t].n]} en <b>${c.p[CARTES[c.t].n]}</b>. Ne branche pas encore l'USB. La largeur varie selon les fabricants : vérifie qu'il reste un trou libre de chaque côté.`, `USB port on the left, across the groove: pin ${P.pins[0]} in <b>${c.p[0]}</b>, pin ${P.pins[CARTES[c.t].n]} in <b>${c.p[CARTES[c.t].n]}</b>. Do not plug in USB yet. Widths vary by manufacturer: check that one hole stays free on each side.`)) + TR(" Compare le marquage de ta carte avec le brochage de l'appli.", " Compare the markings on your board with the pinout in the app.");
    if (c.t === "fil") return TR(`Relie <b>${a}</b> à <b>${b}</b>.`, `Connect <b>${a}</b> to <b>${b}</b>.`);
    if (c.t === "res") return TR(`Une patte en <b>${a}</b>, l'autre en <b>${b}</b>. Bandes : ${bandesDe(c.v).map(i => COULEURS[i][0]).join(", ")}. Le sens n'a pas d'importance.`, `One lead in <b>${a}</b>, the other in <b>${b}</b>. Bands: ${bandesDe(c.v).map(i => COULEURS[i][0]).join(", ")}. Either way around is fine.`);
    if (c.t === "led") return TR(`Patte longue en <b>${a}</b>, patte courte en <b>${b}</b>.`, `Long lead in <b>${a}</b>, short lead in <b>${b}</b>.`);
    if (c.t === "diode") return TR(`Côté sans anneau en <b>${a}</b>, côté <b>anneau</b> en <b>${b}</b>.`, `End without the band in <b>${a}</b>, <b>band</b> end in <b>${b}</b>.`);
    if (c.t === "cond") return c.v >= 1e-6 ? TR(`Patte longue (+) en <b>${a}</b>, côté bande (−) en <b>${b}</b>. Choisis un modèle 25 V. À l'envers, il peut éclater.`, `Long lead (+) in <b>${a}</b>, stripe side (−) in <b>${b}</b>. Choose one rated 25 V. Backwards, it can burst.`) : TR(`Une patte en <b>${a}</b>, l'autre en <b>${b}</b>. Pas de sens.`, `One lead in <b>${a}</b>, the other in <b>${b}</b>. Either way around is fine.`);
    if (c.t === "ldr" || c.t === "piezo") return `${TR(`Une patte en <b>${a}</b>, l'autre en <b>${b}</b>. ${c.t === "piezo" ? "Prends un modèle passif, sans oscillateur intégré." : "Pas de sens."}`, `One lead in <b>${a}</b>, the other in <b>${b}</b>. ${c.t === "piezo" ? "Use a passive one, with no built-in oscillator." : "Either way around is fine."}`)}`;
    if (c.t === "pile") return `${TR(`Vérifie tout le montage, puis branche le fil rouge en <b>${a}</b> et le fil noir en <b>${b}</b>.${c.v === 5 ? " Utilise un module d'alimentation USB pour plaque d'essai." : ""}`, `Check the whole circuit, then connect the red wire to <b>${a}</b> and the black wire to <b>${b}</b>.${c.v === 5 ? " Use a USB breadboard power module." : ""}`)}`;
    if (c.t === "moteur") return TR(`Fil rouge en <b>${a}</b>, fil noir en <b>${b}</b>.`, `Red wire in <b>${a}</b>, black wire in <b>${b}</b>.`);
    if (c.t === "ne555") return TR(`Encoche à gauche, à cheval sur la rainure : patte 1 en <b>${c.p[0]}</b>, patte 8 en <b>${c.p[7]}</b>.`, `Notch on the left, across the groove: pin 1 in <b>${c.p[0]}</b>, pin 8 in <b>${c.p[7]}</b>.`);
    if (c.t === "bouton") return TR(`À cheval sur la rainure, coins en <b>${c.p.join(", ")}</b>. Vérifie au testeur de continuité quelles pattes sont reliées au repos.`, `Across the groove, corners in <b>${c.p.join(", ")}</b>. Use a continuity tester to check which leads are connected at rest.`);
    return P.pins.map((n, i) => TR(`${n} en <b>${c.p[i]}</b>`, `${n} in <b>${c.p[i]}</b>`)).join(", ") + "." + (P.note ? TR(` ${P.note} Contrôle le brochage sur la fiche de ton modèle.`, ` ${P.note} Check the pinout in the datasheet for your part.`) : "");
  }
  function courses() { const n = {}; for (const c of C()) { const k = c.t === "fil" && c.p.some(h => h[0] === "r") ? TR("Fils mâle-femelle (vers le Raspberry Pi)", "Male-to-female jumper wires (to the Raspberry Pi)") : c.t === "fil" ? TR("Fils de liaison mâle-mâle", "Male-to-male jumper wires") : c.t === "res" ? `${libelle(c)}, 1/4 W (${bandesDe(c.v).map(i => COULEURS[i][0]).join(", ")})` : c.t === "led" ? libelle(c) + ", 5 mm" : c.t === "cond" ? libelle(c) + (c.v >= 1e-6 ? TR(", chimique 25 V", ", electrolytic, 25 V") : TR(", céramique", ", ceramic")) : c.t === "pile" && c.v === 9 ? TR("Pile 9 V avec son connecteur à fils", "9 V battery with its wired snap connector") : libelle(c); n[k] = (n[k] || 0) + 1; } return [[TR("Plaque d'essai 400 points", "400-point breadboard"), 1], ...Object.entries(n)]; }
  function panneauReel(z) {
    const L = etapes(), n = etapeR; if (n > L.length) etapeR = L.length;
    const graves = diagnostiquer(C(), null).filter(m => m.niv === "mal");
    if (!L.length) { z.innerHTML = `<section><h2>${TR(`Rien à construire</h2><p>Pose d'abord des pièces dans l'onglet Montage.`, `Nothing to build</h2><p>First place some parts in the Circuit tab.`)}</p></section>`; return; }
    if (n < 0) {
      z.innerHTML = `<section>${graves.length ? `<div class="alerte"><b>${TR(`Corrige avant de construire :`, `Fix this before you build:`)}</b><ul>${graves.map(g => `<li>${g.t}</li>`).join("")}</ul></div>` : ""}<h2>${TR(`Il te faut`, `What you need`)}</h2><ul class="a-courses">${courses().map(([t, k]) => `<li><b>${k}</b> ${esc(t)}</li>`).join("")}</ul><button type="button" class="petit" id="copier">${TR(`Copier la liste`, `Copy the list`)}</button></section><section><h2>${TR(`Montage guidé`, `Guided build`)}</h2><p>${TR(`${pl(L.length, "étape")}. Les pièces apparaissent une par une sur la plaque, l'alimentation en dernier.`, `${pl(L.length, "step")}. Parts appear on the board one at a time, with the power supply last.`)}</p><button type="button" class="bouton" id="deb" ${graves.length ? "disabled" : ""}>${TR(`Commencer le montage`, `Start building`)}</button></section><section><p class="discret">${TR(`Le simulateur calcule des pièces idéales. En vrai, les valeurs varient de quelques pour cent.`, `The simulator uses ideal parts. In real life, values vary by a few percent.`)}</p></section>`;
      $("#deb", z).onclick = () => aller(0);
      $("#copier", z).onclick = async e => { const t = courses().map(([t, k]) => `${k} × ${t}`).join("\n"); const ok = await copierTexte(t); e.target.textContent = ok ? TR("Liste copiée", "List copied") : TR("Copie impossible", "Could not copy"); };
    } else if (n < L.length) {
      const c = L[n]; z.innerHTML = `<section><p class="discret">${TR(`Étape ${n + 1} sur ${L.length}`, `Step ${n + 1} of ${L.length}`)}</p><span class="jauge" style="width:100%"><i style="width:${n / L.length * 100}%"></i></span><h2 class="a-titre">${esc(libelle(c))}</h2>${c.t === "res" ? resistance(bandesDe(c.v)) : ""}<p class="a-inst">${instruction(c)}</p>${n === L.length - 1 && C().some(x => estCarte(x.t)) ? `<p class="discret">${TR("Ensuite, charge le programme (bouton « Voir le vrai code » de la carte) et branche l'USB.", "Then load the program (the board's “See the real code” button) and plug in USB.")}</p>` : ""}<div class="actions"><button type="button" class="bouton" id="suiv">${TR(`C'est posé`, `It's in place`)}</button><button type="button" class="petit" id="prec">${n ? TR("Étape précédente", "Previous step") : TR("Retour à la liste", "Back to the list")}</button></div></section>`;
      $("#suiv", z).onclick = () => aller(n + 1); $("#prec", z).onclick = () => aller(n - 1);
    } else {
      z.innerHTML = `<section><h2>${TR(`Montage terminé</h2><p>Au premier allumage :</p><ul><li>Touche les pièces du bout du doigt : si l'une devient brûlante, débranche.</li><li>Rien ne s'allume ? Vérifie d'abord le sens des LED et les lignes + et −.</li><li>Compare tes mesures au multimètre avec celles du simulateur.`, `Build complete</h2><p>When you power up for the first time:</p><ul><li>Touch the parts with a fingertip: if one gets burning hot, disconnect the power.</li><li>Nothing lights up? First check which way around the LEDs are, and the + and − rails.</li><li>Compare your multimeter readings with the simulator's.`)}</li></ul><div class="actions"><button type="button" class="petit" id="prec">${TR(`Étape précédente</button>`, `Previous step</button>`)}<button type="button" class="petit" id="recom">${TR(`Recommencer`, `Start over`)}</button></div></section>`;
      $("#prec", z).onclick = () => aller(n - 1); $("#recom", z).onclick = () => aller(-1);
    }
  }
  function aller(n) { etapeR = n; if (n < 0) delete prj().etape; else prj().etape = n; sauver(); tout(); }

  /* ---------- Modifications ---------- */
  function prendre(t) {
    if (onglet === "reel") { onglet = "montage"; etapeR = -1; }
    if (CARTES[t]?.fixe) {
      outil = null; const deja = C().find(c => CARTES[c.t]?.fixe); if (deja) { sel = deja.id; tout(); return consigne(TR(`Il y a déjà ${libelle(deja)} à côté de la plaque.`, `There is already ${libelle(deja)} beside the breadboard.`)); }
      memoriser(); const c = { id: nouvelId(), t, p: PIECES[t].forme(), ...PIECES[t].def, prog: PROG_DEPART(t) }; C().push(c); sel = c.id; libre = false; change(); cadrer(false); return;
    }
    if (outil && outil.t === t) outil = null; else { outil = { t, trous: [] }; sel = null; } survol = null; tout(); }
  function cliquerTrou(h) {
    const P = PIECES[outil.t], o = P.forme ? P.forme(h) : [...outil.trous, h];
    if (!o || !o.every(trouLu)) return consigne(P.aide ? TR("Pas ici. ", "Not here. ") + P.aide : TR("Pas assez de place ici.", "Not enough room here."));
    const pris = o.find(x => occupe(x)) || (!P.forme && outil.trous.includes(h) && h); if (pris) return consigne(TR(`Le trou ${pris} est déjà occupé ou caché. Prends un autre trou de la même colonne : ils sont reliés.`, `Hole ${pris} is already taken or covered. Use another hole in the same column: they are connected.`));
    const g = sousCarte(outil.t, o); if (g) return consigne(TR(`Une pièce est déjà en ${g}, sous la carte. Déplace-la ou choisis une autre colonne.`, `There is already a part in ${g}, under the board. Move it or choose another column.`));
    if (!P.forme && o.length < 2) { outil.trous = o; return consigne(), synchro(); }
    memoriser(); const c = { id: nouvelId(), t: outil.t, p: o, ...P.def }; if (P.genre === "carte") c.prog = PROG_DEPART(c.t); if (outil.v) c.v = outil.v; C().push(c);
    if (outil.t === "fil") { outil = { t: "fil", trous: [] }; sel = c.id; } else { sel = c.id; outil = null; } change();
  }
  function bouger(c, i, h) {
    const P = PIECES[c.t], o = !trouLu(h) ? null : P.forme ? P.forme(h) : c.p.map((x, k) => k === i ? h : x);
    if (!o || !o.every(trouLu)) { consigne(TR("Trou impossible. Exemples : a5, j12, +h3, -b20.", "That hole does not exist. Examples: a5, j12, +h3 (top + rail), -b20 (bottom − rail).")); return false; }
    const pris = o.find(x => occupe(x, c.id)) || (new Set(o).size < o.length && h); if (pris) { consigne(TR(`Le trou ${pris} est déjà occupé ou caché par une carte.`, `Hole ${pris} is already taken or covered by a board.`)); return false; }
    const sc = sousCarte(c.t, o, c.id); if (sc) { consigne(TR(`Une pièce est déjà en ${sc}, sous la carte.`, `There is already a part in ${sc}, under the board.`)); return false; }
    if (o.join() === c.p.join()) return true; memoriser(); c.p = o; change(); return true;
  }
  function decaler(c, dx, dy) {
    const R = ["+h", "-h", ..."abcdefghij", "-b", "+b"], P = PIECES[c.t], o = c.p.map(h => { const [r, n] = trouLu(h); return (R[R.indexOf(r) + dy] || "?") + (n + dx); }), ok = o.every(trouLu) && (!P.forme || (P.forme(o[0]) || []).join() === o.join()) && !o.some(x => occupe(x, c.id)) && !sousCarte(c.t, o, c.id);
    if (ok) { memoriser(); c.p = o; change(); } else consigne(TR("Pas de place de ce côté.", "No room on that side."));
  }
  function retourner() { const c = piece(sel); if (c && !PIECES[c.t].forme) { memoriser(); c.p.reverse(); delete etats[c.id]; change(); } }
  function supprimer() { if (piece(sel)) { memoriser(); const K = CARTES[piece(sel).t]; prj().c = C().filter(c => c.id !== sel && !(K && K.fixe && c.p.some(h => h[0] === K.fixe))); sel = null; change(); } }
  function clavier(e) {
    if (!el.isConnected || seance || $("#dlg").open || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = e.key, c = piece(sel), fl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (e.ctrlKey || e.metaKey) { if (k.toLowerCase() === "z") { e.preventDefault(); actions[e.shiftKey ? "refaire" : "annuler"](); } else if (k.toLowerCase() === "y") { e.preventDefault(); actions.refaire(); } return; }
    if (k === "Escape") { outil = null; sel = null; tout(); } else if (onglet === "reel") return;
    else if ((k === "Delete" || k === "Backspace") && c) supprimer(); else if (k.toLowerCase() === "r" && c) retourner(); else if (fl && c) { e.preventDefault(); decaler(c, ...fl); }
  }

  /* ---------- Simulation ---------- */
  function allumer() { etats = {}; frq = {}; onglet = "montage"; etapeR = -1; outil = null; relancer(); try { audio ||= new AudioContext(); audio.resume(); } catch { } }
  function relancer() { circ = new Circuit(C(), etats); for (const [id, v] of vues) if (v.brule && !(etats[id] && etats[id].hs)) { v.brule = false; v.cle = ""; } }
  function eteindre() { if (!circ) return; circ = null; etats = {}; for (const c of C()) if (c.t === "bouton") c.on = false; for (const v of vues.values()) { if (v.brule) v.cle = ""; else if (v.g.userData.maj) v.g.userData.maj(null); if (!v.brule && v.g.userData.anime && !/pot|inter/.test(v.t)) v.g.userData.anime(0); } fumees.forEach(f => { scene.remove(f.s); f.s.material.dispose(); }); fumees = []; taire(); sale = true; if (pret) synchro(); }
  function taire() { for (const f of Object.values(frq)) if (f.o) { f.o.stop(); f.o = null; } }
  function simuler(dt) {
    const n = Math.max(1, Math.round(dt / circ.dt)), t0 = performance.now(), somme = new Map(circ.el.map(e => [e, 0])), sommeU = new Map(somme); let k = 0;
    const pz = circ.el.filter(e => e.c.t === "piezo");
    for (; k < n; k++) {
      circ.pas(); for (const e of circ.el) { somme.set(e, somme.get(e) + e.i); sommeU.set(e, sommeU.get(e) + e.u); }
      for (const e of pz) { const f = frq[e.c.id] ||= { m: 0, h: false, a: 0, der: 0, per: 0 }; f.m += (e.u - f.m) * Math.min(1, circ.dt * 60); f.a = Math.max(f.a * (1 - circ.dt * 20), Math.abs(e.u - f.m)); const s = Math.max(.15, f.a * .2); if (!f.h && e.u > f.m + s) { f.h = true; const P = circ.t - f.der; f.der = circ.t; f.per = f.per && Math.abs(P - f.per) < f.per * .3 ? f.per * .8 + P * .2 : P; } else if (f.h && e.u < f.m - s) f.h = false; }
      if (k % 20 === 0 && performance.now() - t0 > 11) { k++; break; }
    }
    const lis = circ.pwm ? .3 : 1; for (const [e, s] of somme) { e.im = (e.im ?? s / k) + (s / k - (e.im ?? s / k)) * lis; e.um = sommeU.get(e) / k; }
    for (const e of pz) {
      const f = frq[e.c.id]; f.f = f.per && circ.t - f.der < Math.max(.06, f.per * 3) && f.per < 1 / 25 ? 1 / f.per : 0; const joue = f.f && son && audio;
      if (joue && !f.o) { f.o = audio.createOscillator(); f.g = audio.createGain(); f.o.type = "square"; f.g.gain.value = 0; f.o.connect(f.g).connect(audio.destination); f.o.start(); }
      if (f.o) { if (f.f) f.o.frequency.setTargetAtTime(Math.min(f.f, 12000), audio.currentTime, .01); f.g.gain.setTargetAtTime(joue ? .045 : 0, audio.currentTime, .01); }
    }
    for (const e of circ.el) if (e.c.t === "buzzer") {
      const f = frq[e.c.id] ||= {}, joue = e.s.sonne && !e.s.hs && son && audio;
      if (joue && !f.o) { f.o = audio.createOscillator(); f.g = audio.createGain(); f.o.type = "square"; f.o.frequency.value = 2300; f.g.gain.value = 0; f.o.connect(f.g).connect(audio.destination); f.o.start(); }
      if (f.o) f.g.gain.setTargetAtTime(joue ? .03 : 0, audio.currentTime, .004);
    }
    for (const e of circ.el) {
      const v = vues.get(e.c.id); if (!v) continue; const a = v.g.userData.anime;
      if (e.s.hs) { if (!v.brule) bruler(v); continue; } if (v.g.userData.maj) v.g.userData.maj(e, circ); if (e.c.t === "led") a(e.im < 5e-5 ? 0 : Math.min(1.3, Math.sqrt(e.im / .02)));
      if (e.c.t === "piezo") a(frq[e.c.id].f ? Math.random() : 0); if (e.c.t === "moteur" && Math.abs(e.um) > .4) v.g.userData.tourne(Math.sign(e.um) * Math.min(.95, Math.abs(e.um) * dt * 6));
    }
  }
  function bruler(v) {
    v.brule = true; const noir = new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 1 }); if (v.g.userData.anime) v.g.userData.anime(0);
    v.g.traverse(o => { if (o.isMesh && !(o.material.metalness > .9)) { if (o.material.map) o.visible = false; else o.material = noir; } });
    const b = new THREE.Box3().setFromObject(v.g), m = b.getCenter(new THREE.Vector3()); if (/pile|moteur/.test(v.t)) m.y = 5;
    if (!calme()) for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fab.rond(), color: 0x9aa09e, transparent: true, opacity: 0, depthWrite: false })); s.raycast = () => { }; s.position.copy(m); scene.add(s); fumees.push({ s, t: -i * .11, x: Math.random() - .5, z: Math.random() - .5, b: m.clone() }); }
  }

  /* ---------- Scène ---------- */
  function init3d() {
    const T = THREE, h = q(".scene"); rendu = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); fab = Fabrique();
    rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFShadowMap; rendu.toneMapping = T.NeutralToneMapping; h.prepend(rendu.domElement); rendu.domElement.setAttribute("aria-label", TR("Plaque d'essai en 3D. Les pièces se gèrent aussi depuis la liste et les champs du panneau.", "Breadboard in 3D. Parts can also be managed from the list and fields in the panel.")); rendu.domElement.setAttribute("role", "img");
    scene = new T.Scene(); scene.background = new T.Color(0x111817); scene.fog = new T.Fog(0x111817, 90, 210); const pm = new T.PMREMGenerator(rendu); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; pm.dispose();
    const s = new T.DirectionalLight(0xfff1df, 1.75); s.position.set(-22, 46, 20); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -46, right: 46, top: 52, bottom: -40, near: 5, far: 130 }); s.shadow.bias = -.0004; s.shadow.normalBias = .04; s.shadow.radius = 5; scene.add(s);
    cam = new T.PerspectiveCamera(30, 1, 1, 400); ctl = new T.OrbitControls(cam, rendu.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 14, maxDistance: 170, maxPolarAngle: 1.5, zoomToCursor: true }); ctl.addEventListener("change", () => sale = true); ctl.addEventListener("start", () => libre = true);
    pieces3 = new T.Group(); marques = new T.Group(); poignees = new T.Group(); scene.add(fab.tapis(), fab.plaque3d(), pieces3, marques, poignees);
    comp = new T.EffectComposer(rendu, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); comp.addPass(new T.RenderPass(scene, cam)); gtao = new T.GTAOPass(scene, cam, 4, 4); gtao.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.4, thickness: 2, scale: 1.1 }); comp.addPass(gtao);
    const rg = gtao.render.bind(gtao); gtao.render = (...a) => { const cache = [marques, poignees]; scene.traverseVisible(o => { if (o.isSprite) cache.push(o); }); if (fantome) cache.push(fantome); cache.forEach(o => o.visible = false); rg(...a); cache.forEach(o => o.visible = true); };
    comp.addPass(new T.UnrealBloomPass(new T.Vector2(4, 4), .3, .5, 1.9)); comp.addPass(new T.OutputPass());
    new ResizeObserver(taille).observe(h); pret = true; taille(); cadrer(false);
    const d = rendu.domElement; d.addEventListener("pointerdown", bas); d.addEventListener("pointermove", bouge); addEventListener("pointerup", haut); d.addEventListener("pointerleave", () => { survol = null; bulle(null); synchroFantome(); }); addEventListener("blur", () => relacher());
  }
  function taille() { const h = q(".scene"), w = h.clientWidth, H = h.clientHeight; if (!pret || !w || !H) return; const r = Math.min(devicePixelRatio, lent > 1 ? 1 : 2); rendu.setPixelRatio(r); rendu.setSize(w, H); comp.setPixelRatio(r); comp.setSize(w, H); cam.aspect = w / H; cam.updateProjectionMatrix(); if (!libre) cadrer(false); sale = true; }
  function cadrer(dessus) { if (!pret) return; const L = C(), droite = L.some(c => /moteur|servo/.test(c.t)), gauche = L.some(c => c.t === "pile"), loin = L.some(c => CARTES[c.t]?.fixe), devant = L.some(c => c.t === "lcd"), x = droite && gauche ? 0 : droite ? 7 : gauche || !loin ? -6 : 0, larg = droite && gauche ? 61 : 54, haut = 34 + (loin ? 24 : 0) + (devant ? 15 : 0), z = (loin ? -11 : 0) + (devant ? 6 : 0);
    const d = Math.max(50, larg / 2 / Math.tan(15 * Math.PI / 180) / cam.aspect * 1.14, haut * (dessus ? 2 : 1.55)); ctl.target.set(x, 0, dessus ? z : z + 1); dessus ? cam.position.set(x, d, z + .05) : cam.position.set(x + d * .07, d * .74, z + d * .68); ctl.update(); sale = true; }
  function anneau(h, coul, r = .5) { const p = posTrou(h), o = new THREE.Mesh(new THREE.RingGeometry(r * .62, r, 28), new THREE.MeshBasicMaterial({ color: coul, depthTest: false, transparent: true })); o.rotation.x = -Math.PI / 2; o.position.set(p.x, .05, p.z); o.renderOrder = 5; return o; }
  function vider(g) { for (const o of [...g.children]) { g.remove(o); o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); } }
  function synchro() {
    if (!pret) return; const visibles = etapeR >= 0 ? new Set(etapes().slice(0, etapeR + 1).map(c => c.id)) : null, vus = new Set(), rang = {}, coteD = C().filter(c => /^(moteur|servo)$/.test(c.t));
    for (const c of C()) {
      vus.add(c.id); const m = coteD.indexOf(c), n = m >= 0 ? m : rang[c.t] = (rang[c.t] ?? -1) + 1, cle = JSON.stringify([c.t, c.p, c.v, /pile|moteur|servo|lcd/.test(c.t) ? n : 0]); let v = vues.get(c.id);
      if (!v || v.cle !== cle) { if (v) { pieces3.remove(v.g); fab.liberer(v.g); } v = { g: fab.piece(c, n), cle, t: c.t }; vues.set(c.id, v); pieces3.add(v.g); }
      v.g.visible = !visibles || visibles.has(c.id); const a = v.brule ? null : v.g.userData.anime; if (!a) continue; if (c.t === "pot") a(c.k); if (PIECES[c.t].genre) a(c); if (c.t === "bouton" || c.t === "inter") a(c.on);
    }
    for (const [id, v] of vues) if (!vus.has(id)) { pieces3.remove(v.g); fab.liberer(v.g); vues.delete(id); }
    vider(poignees); const c = etapeR >= 0 ? etapes()[etapeR] : piece(sel);
    if (c && !CARTES[c.t]?.fixe) c.p.forEach((h, i) => { const p = posTrou(h), prise = etapeR < 0 && (!PIECES[c.t].forme || !i); poignees.add(anneau(h, 0xffb52e, prise ? .62 : .5)); if (prise) { const s = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffb52e, depthTest: false, transparent: true, opacity: .85 })); s.position.set(p.x, .3, p.z); s.renderOrder = 6; s.userData.i = i; poignees.add(s); } });
    synchroFantome(); sale = true;
  }
  function synchroFantome() {
    if (!pret) return; vider(marques); if (fantome) { scene.remove(fantome); fab.liberer(fantome); fantome = null; } sale = true;
    if (survol && /^[ur]/.test(survol)) marques.add(anneau(survol, 0xff8a1e, .55)); else if (survol && etapeR < 0) { const g = groupe(survol); for (const r of Object.keys(Z_RANG)) for (let n = 1; n <= 30; n++) if (groupe(r + n) === g) marques.add(anneau(r + n, r + n === survol ? 0xff8a1e : 0x35c46b, r + n === survol ? .55 : .34)); }
    if (!outil) return; outil.trous.forEach(h => marques.add(anneau(h, 0xffb52e, .6))); if (!survol) return;
    const P = PIECES[outil.t], t = P.forme ? P.forme(survol) : outil.trous.length ? [outil.trous[0], survol] : null; if (!t || !t.every(trouLu) || new Set(t).size < t.length) return;
    fantome = fab.piece({ ...P.def, t: outil.t, p: t, id: "" }, C().filter(c => c.t === outil.t).length); fantome.traverse(o => { if (o.isMesh) { o.castShadow = false; o.raycast = () => { }; o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .55; } if (o.isLight) o.visible = false; }); scene.add(fantome);
  }
  const rayon = () => { const r = new THREE.Raycaster(); return r; };
  function viser(e) { const b = rendu.domElement.getBoundingClientRect(), r = rayon(); r.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return r; }
  function trouSous(r) { const p = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); if (!p) return null; for (const c of C()) if (CARTES[c.t]?.fixe) for (const [i, t] of POS_FIXE[CARTES[c.t].fixe].entries()) if (Math.abs(t.x - p.x) <= .5 && Math.abs(t.z - p.z) <= .5) return CARTES[c.t].fixe + (i + 1); const n = Math.round(p.x + 15.5); if (n < 1 || n > 30 || Math.abs(p.x + 15.5 - n) > .5) return null; const z = Object.entries(Z_RANG).find(([, z]) => Math.abs(z - p.z) <= .5); return z ? z[0] + n : null; }
  function pieceSous(r) { const h = r.intersectObjects(pieces3.children.filter(g => g.visible), true).find(x => x.object.isMesh); if (!h) return null; let o = h.object; while (o && !o.userData.id) o = o.parent; return o ? piece(o.userData.id) : null; }
  function bas(e) {
    if (e.button) return; const r = viser(e); appui = { x: e.clientX, y: e.clientY };
    if (outil) return; const pg = r.intersectObjects(poignees.children.filter(o => o.userData.i !== undefined))[0];
    if (pg) { glisse = { c: piece(sel), i: pg.object.userData.i }; ctl.enabled = false; rendu.domElement.setPointerCapture(e.pointerId); return; }
    const c = pieceSous(r); if (circ && c && c.t === "bouton") { c.on = true; appui.b = c; ctl.enabled = false; synchro(); }
  }
  function bouge(e) {
    const r = viser(e), h = trouSous(r), c0 = outil || glisse ? null : pieceSous(r), c = c0 && CARTES[c0.t]?.fixe && h && c0.p.includes(h) ? null : c0, hh = c ? null : h; rendu.domElement.style.cursor = glisse ? "grabbing" : c || outil ? "pointer" : "grab";
    if (hh !== survol && !e.buttons || (glisse && h !== survol)) { survol = glisse ? h : hh; synchroFantome(); }
    bulle(e, c, hh);
  }
  function bulle(e, c, h) { const b = q(".a-bulle"); if (!e || (!c && !h)) { b.hidden = true; return; } const k = q(".scene").getBoundingClientRect(), v = h && circ ? circ.tension(h) : null; b.hidden = false; const ib = c && PIECES[c.t].genre && c.p.indexOf(trouSous(viser(e))); b.textContent = c ? libelle(c) + (ib >= 0 && ib !== null ? TR(" : ", ": ") + PIECES[c.t].pins[ib] : "") : nomTrou(h) + (v !== null ? TR(" : ", ": ") + volt(v) : circ ? TR(" : relié à rien", ": not connected") : ""); b.style.transform = `translate(${Math.min(e.clientX - k.left + 14, k.width - 190)}px, ${e.clientY - k.top + 16}px)`; }
  function relacher() { if (appui && appui.b) { appui.b.on = false; synchro(); } if (ctl) ctl.enabled = true; appui = null; glisse = null; }
  function haut(e) {
    if (!appui) return; const clic = Math.hypot(e.clientX - appui.x, e.clientY - appui.y) < 5, g = glisse, b = appui.b; relacher();
    if (g) { const h = trouSous(viser(e)); if (h && !clic) bouger(g.c, g.i, h); survol = null; synchroFantome(); return; }
    if (!clic || e.target !== rendu.domElement) return; const r = viser(e);
    if (outil) { const h = trouSous(r); if (h) cliquerTrou(h); return; }
    if (onglet === "reel") return; const c = pieceSous(r); if (c && c.t === "inter" && circ) { c.on = !c.on; sauver(); } if (b) { sel = b.id; return tout(); } sel = c ? c.id : null; tout();
  }
  function boucle3d(t) {
    if (!el.isConnected) { eteindre(); return; } requestAnimationFrame(boucle3d); if (!pret) return; const dt = Math.min(.05, (t - dernier) / 1000); dernier = t; if (dt <= 0) return;
    if (circ) { simuler(dt); sale = true; if (t - tMes > 180) { tMes = t; mesures(); conseils(); } }
    for (const f of [...fumees]) { f.t += dt; const k = f.t / 2.6; if (k > 1) { scene.remove(f.s); f.s.material.dispose(); fumees.splice(fumees.indexOf(f), 1); } else if (k > 0) { f.s.position.set(f.b.x + f.x * k * 5, f.b.y + k * 13, f.b.z + f.z * k * 5); f.s.scale.setScalar(1.6 + k * 7); f.s.material.opacity = Math.sin(k * Math.PI) * .3; } sale = true; }
    ctl.update(); if (!sale || document.hidden) return; sale = false; comp.render();
    /* Allège le rendu si la machine peine */
    if (circ) { boucle3d.m = (boucle3d.m ?? .016) * .97 + dt * .03; if (boucle3d.m > .034 && lent < 2) { lent++; boucle3d.m = .016; if (lent === 1) gtao.enabled = false; else taille(); } }
  }
  return { monter, get _() { return { circ, C, sel, vues, cam, prj, lent, posEcran: h => { const p = posTrou(h), v = new THREE.Vector3(p.x, 0, p.z).project(cam), b = rendu.domElement.getBoundingClientRect(); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; } }; } };
})();
