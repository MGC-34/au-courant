/* Symboles de schéma et dessins techniques, en SVG.
   Chaque symbole est centré en 0,0 ; ses pattes arrivent à x = -30 et x = +30. */
const SYM = {
  R: { nom: TR("Résistance", "Resistor"), d: `<path d="M-30 0H-18M18 0H30"/><rect x="-18" y="-7" width="36" height="14"/>` },
  POT: { nom: TR("Potentiomètre", "Potentiometer"), d: `<path d="M-30 0H-18M18 0H30"/><rect x="-18" y="-7" width="36" height="14"/><path d="M0 30V9M-5 16L0 8L5 16"/>` },
  LDR: { nom: TR("Photorésistance", "Photoresistor"), d: `<path d="M-30 0H-18M18 0H30"/><rect x="-18" y="-7" width="36" height="14"/><path d="M-16 -26L-7 -12M-13 -13L-7 -12L-7 -18M-4 -26L5 -12M-1 -13L5 -12L5 -18"/>` },
  D: { nom: "Diode", d: `<path d="M-30 0H30M10 -11V11"/><path class="plein" d="M-10 -11L10 0L-10 11Z"/>` },
  LED: { nom: "LED", d: `<path d="M-30 0H30M10 -11V11"/><path class="plein" d="M-10 -11L10 0L-10 11Z"/><path d="M0 -13L8 -23M3 -22L8 -23L8 -18M9 -13L17 -23M12 -22L17 -23L17 -18"/>` },
  C: { nom: TR("Condensateur", "Capacitor"), d: `<path d="M-30 0H-4M4 0H30M-4 -13V13M4 -13V13"/>` },
  CP: { nom: TR("Condensateur polarisé", "Polarized capacitor"), d: `<path d="M-30 0H-5M5 0H30M-5 -13V13"/><rect class="plein" x="3" y="-13" width="4" height="26"/><path d="M-17 -12V-4M-21 -8H-13"/>` },
  L: { nom: TR("Bobine", "Inductor"), d: `<path d="M-30 0H-20a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0H30"/>` },
  PILE: { nom: TR("Pile", "Battery"), d: `<path d="M-30 0H-4M4 0H30M-4 -15V15"/><path d="M4 -8V8" stroke-width="5"/><path d="M-15 -13V-5M-19 -9H-11"/>` },
  INT: { nom: TR("Interrupteur ouvert", "Open switch"), d: `<path d="M-30 0H-15M15 0H30M-13 -1L12 -14"/><circle cx="-14" cy="0" r="2.5"/><circle cx="14" cy="0" r="2.5"/>` },
  INTF: { nom: TR("Interrupteur fermé", "Closed switch"), d: `<path d="M-30 0H-15M15 0H30M-12 -1L13 -2"/><circle cx="-14" cy="0" r="2.5"/><circle cx="14" cy="0" r="2.5"/>` },
  BP: { nom: TR("Bouton-poussoir", "Push button"), d: `<path d="M-30 0H-16M16 0H30M-16 -8H16M0 -8V-19M-6 -19H6"/><circle cx="-14" cy="0" r="2.5"/><circle cx="14" cy="0" r="2.5"/>` },
  LAMPE: { nom: TR("Lampe", "Lamp"), d: `<path d="M-30 0H-13M13 0H30"/><circle r="13"/><path d="M-9 -9L9 9M9 -9L-9 9"/>` },
  MOT: { nom: TR("Moteur", "Motor"), d: `<path d="M-30 0H-13M13 0H30"/><circle r="13"/><text y="5" text-anchor="middle">M</text>` },
  VOLT: { nom: TR("Voltmètre", "Voltmeter"), d: `<path d="M-30 0H-13M13 0H30"/><circle r="13"/><text y="5" text-anchor="middle">V</text>` },
  AMP: { nom: TR("Ampèremètre", "Ammeter"), d: `<path d="M-30 0H-13M13 0H30"/><circle r="13"/><text y="5" text-anchor="middle">A</text>` },
  FUS: { nom: TR("Fusible", "Fuse"), d: `<path d="M-30 0H30"/><rect x="-18" y="-7" width="36" height="14"/>` },
  GND: { nom: TR("Masse", "Ground"), d: `<path d="M0 -20V0M-14 0H14M-9 6H9M-4 12H4"/>`, libre: 1 },
  NPN: { nom: TR("Transistor NPN", "NPN transistor"), d: `<circle r="19"/><path d="M-30 0H-7M-7 -11V11M-7 -5L10 -14V-30M-7 5L10 14V30"/><path class="plein" d="M9 13.5L1 13L4.5 6.5Z"/>`, libre: 1 },
  NMOS: { nom: TR("MOSFET canal N", "N-channel MOSFET"), d: `<path d="M-30 10H-10M-10 -11V11M-4 -13V-6M-4 -3.5V3.5M-4 6V13M-4 -10H12V-30M-4 10H12V30M-4 0H12V10"/><path class="plein" d="M-3 0L5 -4V4Z"/>`, libre: 1 },
  AOP: { nom: TR("Ampli opérationnel", "Op-amp"), d: `<path d="M-18 -22L20 0L-18 22ZM-30 -10H-18M-30 10H-18M20 0H30M-14 -10H-8M-14 10H-8M-11 7V13"/>`, libre: 1 },
  AOPI: { nom: TR("Ampli opérationnel", "Op-amp"), d: `<path d="M-18 -22L20 0L-18 22ZM-30 -10H-18M-30 10H-18M20 0H30M-14 -10H-8M-14 10H-8M-11 -13V-7"/>`, libre: 1, variante: 1 },
  ET: { nom: TR("Porte ET", "AND gate"), d: `<path d="M-15 -14H0a14 14 0 0 1 0 28H-15ZM-30 -7H-15M-30 7H-15M14 0H30"/>`, libre: 1 },
  OU: { nom: TR("Porte OU", "OR gate"), d: `<path d="M-17 -14H-6Q10 -13 16 0Q10 13 -6 14H-17Q-9 0 -17 -14ZM-30 -7H-14M-30 7H-14M16 0H30"/>`, libre: 1 },
  NON: { nom: TR("Porte NON", "NOT gate"), d: `<path d="M-15 -13L10 0L-15 13ZM-30 0H-15M16 0H30"/><circle cx="13" cy="0" r="3"/>`, libre: 1 }
};

function sym(n) {
  return `<svg class="schema" viewBox="-36 -33 72 66" role="img" aria-label="${TR("Symbole", "Symbol")}"><g class="trait">${SYM[n].d}</g></svg>`;
}

/* Schéma libre : chaque élément est un tracé "M..." (fil), un tableau [symbole,x,y,rotation,étiquette]
   ou un objet {t,x,y,a} (texte). */
function schema(w, h, elts, alt = TR("Schéma", "Schematic")) {
  let fils = "", comps = "", txt = "";
  for (const e of elts) {
    if (typeof e === "string") fils += `<path d="${e}"/>`;
    else if (Array.isArray(e)) {
      const [n, x, y, r = 0, lab] = e, v = r % 180 !== 0;
      const cache = SYM[n].libre ? "" : `<rect class="cache" x="-29" y="-4" width="58" height="8"/>`;
      const lettre = /MOT|VOLT|AMP/.test(n) ? SYM[n].d.replace("<text", `<text transform="rotate(${-r})"`) : SYM[n].d;
      comps += `<g transform="translate(${x} ${y}) rotate(${r})">${cache}${lettre}</g>`;
      if (lab) txt += v || SYM[n].libre
        ? `<text x="${x + (n === "LED" ? 36 : 24)}" y="${y + 5}">${lab}</text>`
        : `<text x="${x}" y="${y + (r === 180 ? -16 : 27)}" text-anchor="middle">${lab}</text>`;
    } else txt += e.pt
      ? `<circle class="noeud" cx="${e.x}" cy="${e.y}" r="3.5"/>`
      : `<text x="${e.x}" y="${e.y}" text-anchor="${e.a || "start"}">${e.t}</text>`;
  }
  return `<svg class="schema" viewBox="0 0 ${w} ${h}" style="max-width:${w * 1.35}px" role="img" aria-label="${alt}"><g class="trait">${fils}${comps}</g><g class="lettres">${txt}</g></svg>`;
}

/* Boucle simple : pile à gauche, composants en haut puis à droite. */
function boucle(pile, haut, droite, alt) {
  const L = 60, D = 300, H = 40, B = 150, e = [`M${L} ${H}H${D}V${B}H${L}Z`, ["PILE", L, 95, 90, pile]];
  haut.forEach((c, i) => e.push([c[0], L + (D - L) * (i + 1) / (haut.length + 1), H, 0, c[1]]));
  if (droite) e.push([droite[0], D, 95, 90, droite[1]]);
  return schema(380, 175, e, alt);
}

/* Code couleurs */
const COULEURS = [
  [TR("noir", "black"), "#1b1b1b"], [TR("marron", "brown"), "#7a4320"], [TR("rouge", "red"), "#cf2e25"], ["orange", "#ee7d1a"], [TR("jaune", "yellow"), "#f2cf1d"],
  [TR("vert", "green"), "#2d9250"], [TR("bleu", "blue"), "#2a5fc4"], ["violet", "#7d46a8"], [TR("gris", "gray"), "#8b9093"], [TR("blanc", "white"), "#ffffff"]
];
function resistance(b) {
  const xs = [92, 116, 140], or = "#b98a2c";
  return `<svg class="reelle" viewBox="0 0 280 80" role="img" aria-label="${TR(`Résistance à bandes : ${b.map(i => i == null ? "à choisir" : COULEURS[i][0]).join(", ")}, or`, `Resistor bands: ${b.map(i => i == null ? "to be chosen" : COULEURS[i][0]).join(", ")}, gold`)}">
  <path d="M0 40H280" stroke="#9aa1a3" stroke-width="5"/>
  <path d="M66 22q0-8 8-8h14q5 0 8 4h88q3-4 8-4h14q8 0 8 8v36q0 8-8 8h-14q-5 0-8-4H96q-3 4-8 4H74q-8 0-8-8Z" fill="#dcc59a"/>
  ${b.map((c, i) => c == null
    ? `<rect x="${xs[i]}" y="19" width="12" height="42" fill="none" stroke="#5d4c2c" stroke-dasharray="3 3"/>`
    : `<rect x="${xs[i]}" y="18" width="12" height="44" fill="${COULEURS[c][1]}"/>`).join("")}
  <rect x="174" y="18" width="10" height="44" fill="${or}"/></svg>`;
}
const valBandes = b => (b[0] * 10 + b[1]) * 10 ** b[2];

/* Plaque d'essai : 20 colonnes, rangées a-e / f-j, rails + et - en haut et en bas */
const BB_RANGS = ["+h", "-h", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "-b", "+b"];
const BB_Y = [18, 32, 58, 72, 86, 100, 114, 142, 156, 170, 184, 198, 224, 238];
function bbGroupe(col, r) { return /[+-]/.test(r) ? r : col + ("abcde".includes(r) ? "H" : "B"); }
function plaque(marques = [], groupe = null) {
  let t = "";
  BB_RANGS.forEach((r, j) => {
    const y = BB_Y[j];
    t += `<text x="12" y="${y + 3.5}" text-anchor="middle" class="bbt">${r[0] === "-" ? "−" : r[0]}</text>`;
    for (let c = 1; c <= 20; c++) {
      const on = groupe && bbGroupe(c, r) === groupe, m = marques.find(k => k[0] === c && k[1] === r);
      t += `<rect class="trou${on ? " on" : ""}${m ? " m" : ""}" data-c="${c}" data-r="${r}" x="${15 + c * 14}" y="${y - 4}" width="8" height="8"/>`;
      if (m) t += `<circle cx="${19 + c * 14}" cy="${y}" r="7.5" class="marque"/>`;
    }
  });
  for (let c = 1; c <= 20; c++) if (c === 1 || c % 5 === 0) t += `<text x="${19 + c * 14}" y="49" text-anchor="middle" class="bbt">${c}</text>`;
  return `<svg class="plaque" viewBox="0 0 316 256" role="img" aria-label="${TR(`Plaque d'essai${marques.length ? ", trous repérés : " + marques.map(m => m[1][0] + m[0]).join(" et ") : ""}`, `Breadboard${marques.length ? ", marked holes: " + marques.map(m => m[1][0] + m[0]).join(" and ") : ""}`)}">
  <rect class="bbf" x="1" y="1" width="314" height="254" rx="5"/><path d="M26 9H308M26 247H308" stroke="#cf2e25"/><path d="M26 41H308M26 215H308" stroke="#2a5fc4"/>
  <rect class="bbg" x="1" y="124" width="314" height="8"/>${t}</svg>`;
}
