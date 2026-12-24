/* Catalogue des pièces et projets modèles.
   mode 2 : deux trous au choix ; sinon, empreinte fixe calculée depuis le premier trou. */
const SERIE_R = [47, 100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000, 22000, 33000, 47000, 68000, 100000, 220000, 470000, 1000000];
const SERIE_C = [1e-9, 1e-8, 2.2e-8, 4.7e-8, 1e-7, 1e-6, 4.7e-6, 1e-5, 2.2e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3];
const farad = c => c >= 1e-6 ? nb(+(c * 1e6).toPrecision(3)) + " µF" : nb(+(c * 1e9).toPrecision(3)) + " nF";
const ligne = (h, n, pas = 1) => { const t = trouLu(h); return !t || t[0].length === 2 ? null : Array.from({ length: n }, (_, i) => t[0] + (t[1] + i * pas)); };
const PIECES = {
  pile: { nom: "Alimentation", sym: "PILE", pins: ["+ (fil rouge)", "− (fil noir)"], def: { v: 9 }, vals: [3, 4.5, 5, 9, 12], fmt: v => ({ 3: "2 piles AA, 3 V", 4.5: "3 piles AA, 4,5 V", 5: "USB 5 V", 9: "Pile 9 V", 12: "Bloc 12 V" })[v] },
  fil: { nom: "Fil", pins: ["bout 1", "bout 2"], def: { v: "vert" }, vals: ["rouge", "noir", "vert", "bleu", "jaune", "blanc", "orange"], fmt: v => v },
  res: { nom: "Résistance", sym: "R", pins: ["patte 1", "patte 2"], def: { v: 470 }, vals: SERIE_R, fmt: v => ohm(v) },
  led: { nom: "LED", sym: "LED", pins: ["anode (patte longue, +)", "cathode (patte courte, −)"], def: { v: "rouge" }, vals: Object.keys(COUL_LED), fmt: v => COUL_LED[v].nom },
  bouton: { nom: "Bouton-poussoir", sym: "BP", pins: ["haut gauche", "haut droite", "bas gauche", "bas droite"], def: { on: false }, forme: h => { const t = trouLu(h); return t && "ef".includes(t[0]) && t[1] <= 28 ? ["e" + t[1], "e" + (t[1] + 2), "f" + t[1], "f" + (t[1] + 2)] : null; }, aide: "Clique un trou de la rangée e ou f : le bouton se pose à cheval sur la rainure." },
  inter: { nom: "Interrupteur", sym: "INT", pins: ["gauche", "milieu (commun)", "droite"], def: { on: false }, forme: h => ligne(h, 3) },
  pot: { nom: "Potentiomètre", sym: "POT", pins: ["bord gauche", "curseur", "bord droit"], def: { v: 10000, k: .5 }, vals: [1000, 5000, 10000, 50000, 100000, 500000], fmt: v => ohm(v), forme: h => ligne(h, 3) },
  ldr: { nom: "Photorésistance", sym: "LDR", pins: ["patte 1", "patte 2"], def: { k: .7 } },
  cond: { nom: "Condensateur", sym: "CP", pins: ["+ (patte longue)", "− (côté bande)"], def: { v: 1e-4 }, vals: SERIE_C, fmt: farad },
  diode: { nom: "Diode", sym: "D", pins: ["anode", "cathode (anneau)"], def: { v: "1N4007" } },
  npn: { nom: "Transistor NPN", sym: "NPN", pins: ["collecteur", "base", "émetteur"], def: { v: "BC547" }, forme: h => ligne(h, 3), note: "BC547, face plate vers toi : collecteur, base, émetteur." },
  nmos: { nom: "MOSFET", sym: "NMOS", pins: ["grille", "drain", "source"], def: { v: "IRLZ44N" }, forme: h => ligne(h, 3), note: "IRLZ44N, écriture vers toi : grille, drain, source." },
  ne555: { nom: "NE555", pins: ["1 masse", "2 déclenchement", "3 sortie", "4 reset", "5 contrôle", "6 seuil", "7 décharge", "8 alimentation"], def: { v: "NE555" }, forme: h => { const t = trouLu(h); return t && "ef".includes(t[0]) && t[1] <= 27 ? [0, 1, 2, 3].map(i => "f" + (t[1] + i)).concat([3, 2, 1, 0].map(i => "e" + (t[1] + i))) : null; }, aide: "Clique un trou de la rangée e ou f : la puce se pose à cheval sur la rainure, encoche à gauche." },
  moteur: { nom: "Moteur", sym: "MOT", pins: ["fil rouge", "fil noir"], def: { v: "3-12 V" } },
  piezo: { nom: "Piézo", pins: ["patte 1", "patte 2"], def: { v: "passif" } }
};
const libelle = c => { const P = PIECES[c.t]; return c.t === "led" ? `LED ${P.fmt(c.v)}` : c.t === "fil" ? `Fil ${c.v}` : c.t === "pile" ? P.fmt(c.v) : P.vals ? `${P.nom} ${P.fmt(c.v)}` : typeof c.v === "string" && c.v !== P.nom ? `${P.nom} ${c.v}` : P.nom; };

let _m = 0; const p = (t, trous, o = {}) => ({ id: "m" + (++_m), t, p: PIECES[t].forme ? PIECES[t].forme(trous) : trous.split(" "), ...PIECES[t].def, ...o });
const f = (a, b, v = "vert") => p("fil", a + " " + b, { v });
const MODELES = [
  { id: "led", nom: "Première LED", but: "Une pile, une résistance, une LED. Le montage par lequel tout le monde commence.", lecon: "led", c: () => [p("pile", "+h1 -h1"), f("+h5", "a5", "rouge"), p("res", "c5 c10"), p("led", "d10 d12"), f("a12", "-h12", "noir")] },
  { id: "bouton", nom: "LED et bouton", but: "La LED s'allume tant que tu appuies.", lecon: "bouton", c: () => [p("pile", "+h1 -h1"), f("+h5", "a5", "rouge"), p("bouton", "e5"), p("res", "c7 c12"), p("led", "d12 d14"), f("a14", "-h14", "noir")] },
  { id: "variateur", nom: "Variateur de lumière", but: "Un potentiomètre règle la luminosité.", lecon: "diviseur", c: () => [p("pile", "+h1 -h1"), f("+h5", "a5", "rouge"), p("pot", "c5", { v: 5000 }), p("res", "a6 a11", { v: 680 }), p("led", "c11 c13", { v: "vert" }), f("a13", "-h13", "noir")] },
  { id: "extinction", nom: "Extinction douce", but: "Le condensateur garde la LED allumée après le relâchement du bouton.", lecon: "charge", c: () => [p("pile", "+h1 -h1"), f("+h5", "a5", "rouge"), p("bouton", "e5"), p("cond", "b7 b9", { v: 1e-3 }), f("a9", "-h9", "noir"), p("res", "c7 c13", { v: 1000 }), p("led", "d13 d15", { v: "jaune" }), f("a15", "-h15", "noir")] },
  { id: "veilleuse", nom: "Veilleuse automatique", but: "La LED s'allume quand il fait noir, grâce à un transistor.", lecon: "transistor", c: () => [p("pile", "+h1 -h1"), f("+h4", "a4", "rouge"), p("res", "b4 b11", { v: 47000 }), p("ldr", "c11 c8", { k: .8 }), f("a8", "-h8", "noir"), p("npn", "e10"), f("a12", "-h12", "noir"), p("led", "d15 d10", { v: "blanc" }), p("res", "b15 b20", { v: 330 }), f("a20", "+h20", "rouge")] },
  { id: "moteur", nom: "Moteur commandé", but: "Un MOSFET pilote un moteur, avec sa diode de protection.", lecon: "mosfet", c: () => [p("pile", "+h1 -h1", { v: 5 }), f("+h4", "a4", "rouge"), p("bouton", "e4"), f("b6", "b12", "jaune"), p("res", "c12 c9", { v: 10000 }), f("a9", "-h9", "noir"), p("nmos", "d12"), f("a14", "-h14", "noir"), p("diode", "b13 b18"), f("a18", "+h18", "rouge"), p("moteur", "c18 c13")] },
  { id: "clignotant", nom: "Clignotant", but: "Le NE555 fait clignoter une LED environ une fois par seconde.", lecon: "charge", c: () => [p("pile", "+h1 -h1"), p("ne555", "e10"), f("+h10", "a10", "rouge"), f("+b13", "j13", "rouge"), f("-b10", "j10", "noir"), f("+h28", "+b28", "rouge"), f("-h29", "-b29", "noir"), p("res", "b10 b6", { v: 1000 }), f("a6", "a11", "jaune"), p("res", "c11 c16", { v: 68000 }), f("b12", "b16", "bleu"), f("d12", "g11", "vert"), p("cond", "a16 -h16", { v: 1e-5 }), p("res", "h12 h18", { v: 470 }), p("led", "i18 i20"), f("j20", "-b20", "noir")] },
  { id: "synthe", nom: "Mini-synthé", but: "Le même NE555, assez rapide pour faire une note. Le potentiomètre règle la hauteur.", lecon: "signal", c: () => [p("pile", "+h1 -h1"), p("ne555", "e10"), f("+h10", "a10", "rouge"), f("+b13", "j13", "rouge"), f("-b10", "j10", "noir"), f("+h28", "+b28", "rouge"), f("-h29", "-b29", "noir"), p("res", "b10 b6", { v: 1000 }), f("a6", "a11", "jaune"), p("res", "c11 c16", { v: 4700 }), p("pot", "d16", { v: 50000, k: .3 }), f("b12", "b17", "bleu"), f("d12", "g11", "vert"), p("cond", "a17 -h17", { v: 4.7e-8 }), p("piezo", "h12 h18"), f("j18", "-b18", "noir")] }
];
