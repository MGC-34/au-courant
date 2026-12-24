/* Calcul du circuit : analyse nodale (loi des nœuds), composants non linéaires par Newton,
   condensateurs par pas de temps. Aucune dépendance à l'affichage. */
const VT = 0.02585;
const COUL_LED = {
  rouge: { nom: TR("rouge", "red"), v: 2.0, c: 0xff2a1a }, orange: { nom: "orange", v: 2.05, c: 0xff7a12 }, jaune: { nom: TR("jaune", "yellow"), v: 2.1, c: 0xffc21a },
  vert: { nom: TR("verte", "green"), v: 2.2, c: 0x2bff4e }, bleu: { nom: TR("bleue", "blue"), v: 3.0, c: 0x2b6bff }, blanc: { nom: TR("blanche", "white"), v: 3.0, c: 0xf2f6ff }
};
const trouLu = h => { const m = /^([+-][hb]|[a-jur])(\d+)$/.exec(h || ""); return m && +m[2] >= 1 && +m[2] <= (m[1] === "u" ? 32 : m[1] === "r" ? 40 : 30) ? [m[1], +m[2]] : null; };
/* Trous reliés sous la plaque : même groupe */
function groupe(h) { const t = trouLu(h); return !t ? null : t[0].length === 2 ? t[0] : t[0] === "u" || t[0] === "r" ? t[0] + t[1] : t[1] + ("abcde".includes(t[0]) ? "H" : "B"); }
const nomTrou = h => { const t = trouLu(h); return !t ? "?" : t[0] === "u" ? TR(`Uno, broche ${CARTES.uno.br[t[1] - 1].nom}`, `Uno, pin ${CARTES.uno.br[t[1] - 1].nom}`) : t[0] === "r" ? TR(`Raspberry Pi, patte ${t[1]} (${CARTES.rpi.br[t[1] - 1].nom})`, `Raspberry Pi, pin ${t[1]} (${CARTES.rpi.br[t[1] - 1].nom})`) : t[0].length === 2 ? TR(`ligne ${t[0][0] === "+" ? "+" : "−"} du ${t[0][1] === "h" ? "haut" : "bas"}, trou ${t[1]}`, `${t[0][1] === "h" ? "top" : "bottom"} ${t[0][0] === "+" ? "+" : "−"} rail, hole ${t[1]}`) : h; };

class Circuit {
  constructor(comps, etats = {}) {
    this.comps = comps; this.t = 0;
    const par = {}, f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    const nb = {}; for (const c of comps) for (const h of c.p) { const g = groupe(h); nb[g] = (nb[g] || 0) + 1; }
    /* Les broches de carte où rien n'est branché n'entrent pas dans le calcul */
    for (const c of comps) { for (const h of c.p) { const g = groupe(h); if (!estCarte(c.t) || nb[g] > 1) par[g] ??= g; } if (estCarte(c.t)) par["@" + c.id] = "@" + c.id; }
    for (const c of comps) if (c.t === "fil") par[f(groupe(c.p[0]))] = f(groupe(c.p[1]));
    this.racine = g => g in par ? f(g) : null;
    const pile = comps.find(c => c.t === "pile"), carte = comps.find(c => estCarte(c.t)), ref = pile ? this.racine(groupe(pile.p[1])) : carte ? "@" + carte.id : null;
    this.idx = {}; let n = 0;
    for (const g of Object.keys(par)) { const r = f(g); if (!(r in this.idx)) this.idx[r] = r === ref ? -1 : n++; }
    this.n = n; this.x = new Float64Array(n); this.A = Array.from({ length: n }, () => new Float64Array(n)); this.b = new Float64Array(n);
    this.el = comps.filter(c => c.t !== "fil").map(c => ({ c, n: c.p.map(h => this.idx[this.racine(groupe(h))]), gi: this.idx["@" + c.id], s: etats[c.id] || (etats[c.id] = { chaleur: 0, hs: false, vc: 0, q: 0, j: [0, 0] }), i: 0, u: 0, p: 0 }));
    this.etats = etats;
    for (const e of this.el) if (estCarte(e.c.t)) { e.s.bride ||= {}; if (!e.s.puce || e.s.puce.cle !== JSON.stringify(e.c.prog)) e.s.puce = new Puce(e.c); }
    this.cartes = this.el.filter(e => estCarte(e.c.t)); const use = r => this.cartes.some(e => e.c.prog.some(r));
    this.pwm = use(x => x.o === "pwm" || (x.o === "suit" && x.c === "pwm"));
    this.nl = this.el.some(e => /^(led|diode|npn|nmos)$/.test(e.c.t));
    this.fin = this.el.some(e => e.c.t === "ne555") || (this.el.some(e => e.c.t === "piezo") && this.el.some(e => e.c.t === "cond")) || use(x => x.o === "son" && x.n > 0);
    this.dt = this.fin ? 5e-5 : this.pwm ? 5e-4 : this.cartes.length || this.el.some(e => e.c.t === "cond") ? 1 / 960 : 1 / 60;
  }
  v(n) { return n < 0 ? 0 : this.x[n]; }
  noeud(h) { const r = this.racine(groupe(h)); return r === null ? null : this.idx[r]; }
  tension(h) { const n = this.noeud(h); return n === null ? null : this.v(n); }
  G(a, b, g) { const A = this.A; if (a >= 0) A[a][a] += g; if (b >= 0) A[b][b] += g; if (a >= 0 && b >= 0) { A[a][b] -= g; A[b][a] -= g; } }
  I(a, b, i) { if (a >= 0) this.b[a] -= i; if (b >= 0) this.b[b] += i; }
  /* source de courant commandée, de a vers b : g × (v(p) − v(m)) */
  T(a, b, p, m, g) { const A = this.A; if (a >= 0) { if (p >= 0) A[a][p] += g; if (m >= 0) A[a][m] -= g; } if (b >= 0) { if (p >= 0) A[b][p] -= g; if (m >= 0) A[b][m] += g; } }
  jonction(e, k, v, Is, nvt) {
    const old = e.s.j[k], vc = nvt * Math.log(nvt / (Math.SQRT2 * Is));
    if (v > vc && Math.abs(v - old) > 2 * nvt) v = old > 0 ? (1 + (v - old) / nvt > 0 ? old + nvt * Math.log(1 + (v - old) / nvt) : vc) : nvt * Math.log(Math.max(v / nvt, 1e-9));
    if (Math.abs(v - old) > 1e-4) this.limite = true;
    e.s.j[k] = v; const ex = Math.exp(Math.min(v / nvt, 200));
    return [v, Is * (ex - 1), Is / nvt * ex];
  }
  poser(dt) {
    for (const r of this.A) r.fill(0); this.b.fill(0); this.limite = false;
    for (let i = 0; i < this.n; i++) this.A[i][i] = 1e-9;
    for (const e of this.el) {
      const c = e.c, n = e.n, s = e.s;
      if (s.hs && c.t !== "pile") continue;
      switch (c.t) {
        case "pile": { const g = 1 / rInterne(c.v); this.G(n[0], n[1], g); this.I(n[1], n[0], c.v * g); break; }
        case "res": this.G(n[0], n[1], 1 / c.v); break;
        case "ldr": this.G(n[0], n[1], 1 / rLdr(c)); break;
        case "moteur": this.G(n[0], n[1], 1 / 30); break;
        case "piezo": this.G(n[0], n[1], 1 / 1000); break;
        case "pot": this.G(n[0], n[1], 1 / Math.max(1, c.v * c.k)); this.G(n[1], n[2], 1 / Math.max(1, c.v * (1 - c.k))); break;
        case "bouton": this.G(n[0], n[2], 100); this.G(n[1], n[3], 100); if (c.on) this.G(n[0], n[1], 20); break;
        case "inter": this.G(n[1], c.on ? n[2] : n[0], 20); break;
        case "cond": { const g = c.v / dt; this.G(n[0], n[1], g); this.I(n[1], n[0], g * s.vc); break; }
        case "led": case "diode": {
          const [is, nvt] = paramD(c), [v, i, g] = this.jonction(e, 0, this.v(n[0]) - this.v(n[1]), is, nvt);
          this.G(n[0], n[1], g + 1e-10); this.I(n[0], n[1], i - g * v); break;
        }
        case "npn": { // collecteur, base, émetteur
          const [C, B, E] = n, [vf, If, gf] = this.jonction(e, 0, this.v(B) - this.v(E), 1e-14, VT), [vr, Ir, gr] = this.jonction(e, 1, this.v(B) - this.v(C), 1e-14, VT);
          this.G(B, E, gf / 200); this.I(B, E, (If - gf * vf) / 200); this.G(B, C, gr / 4); this.I(B, C, (Ir - gr * vr) / 4);
          this.T(C, E, B, E, gf); this.T(C, E, B, C, -gr); this.I(C, E, If - Ir - gf * vf + gr * vr); break;
        }
        case "nmos": { // grille, drain, source
          let [g, d, so] = n; if (this.v(d) < this.v(so)) [d, so] = [so, d];
          const vg = this.v(g) - this.v(so) - 1.8, vd = this.v(d) - this.v(so), K = 10; let i = 0, gm = 0, gd = 1e-9;
          if (vg > 0) { if (vd < vg) { i = K * (vg * vd - vd * vd / 2); gm = K * vd; gd = K * (vg - vd) + 1e-9; } else { i = K / 2 * vg * vg; gm = K * vg; } }
          this.G(d, so, gd); this.T(d, so, g, so, gm); this.I(d, so, i - gd * vd - gm * (vg + 1.8));
          const [v, id, gg] = this.jonction(e, 0, this.v(n[2]) - this.v(n[1]), 1e-12, VT); this.G(n[2], n[1], gg); this.I(n[2], n[1], id - gg * v); break;
        }
        case "ne555": {
          const [gnd, , out, , ctl, , dis, vcc] = n; this.G(vcc, ctl, 1 / 5000); this.G(ctl, gnd, 1 / 10000);
          if (this.v(vcc) - this.v(gnd) < 2) break;
          this.G(vcc, gnd, 1 / 3000);
          if (s.q) { this.G(out, vcc, .1); this.I(out, vcc, 1.2 * .1); } else { this.G(out, gnd, .1); this.G(dis, gnd, .1); }
          break;
        }
        default: poserPlus(this, e);
      }
    }
  }
  gauss() {
    const { A, b, n } = this;
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
      if (p !== k) { [A[k], A[p]] = [A[p], A[k]]; const t = b[k]; b[k] = b[p]; b[p] = t; }
      const d = A[k][k] || 1e-12;
      for (let i = k + 1; i < n; i++) { const m = A[i][k] / d; if (m) { for (let j = k; j < n; j++) A[i][j] -= m * A[k][j]; b[i] -= m * b[k]; } }
    }
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * b[j]; b[i] = s / (A[i][i] || 1e-12); }
    return b;
  }
  pas(dt = this.dt) {
    const { x, n } = this; let ok = false; for (const e of this.cartes) if (e.s.alim && !e.s.hs) e.s.puce.avancer(this, e, dt);
    for (let it = 0; it < 80; it++) {
      this.poser(dt); const y = this.gauss(); let ecart = 0;
      for (let i = 0; i < n; i++) { let d = y[i] - x[i]; if (this.nl) d = Math.max(-3, Math.min(3, d)); ecart = Math.max(ecart, Math.abs(d)); x[i] += d; }
      if (!this.nl || (ecart < 1e-5 && !this.limite)) { ok = true; break; }
    }
    this.converge = ok; this.t += dt; this.mesurer(dt);
  }
  mesurer(dt) {
    for (const e of this.el) {
      const c = e.c, n = e.n, s = e.s, V = k => this.v(n[k]), u = V(0) - V(1); e.u = u; e.i = 0; e.p = 0;
      if (s.hs) continue;
      let lim = 0;
      switch (c.t) {
        case "pile": e.i = (c.v - u) / rInterne(c.v); break;
        case "res": e.i = u / c.v; e.p = u * e.i; lim = e.p / .25 / 1.6; break;
        case "ldr": e.i = u / rLdr(c); e.p = u * e.i; lim = e.p / .15; break;
        case "moteur": e.i = u / 30; e.p = u * e.i; lim = Math.abs(u) / 14; break;
        case "piezo": e.i = u / 1000; break;
        case "pot": { const a = Math.max(1, c.v * c.k), b = Math.max(1, c.v * (1 - c.k)), v2 = V(1) - V(2); e.i = Math.abs(u / a) > Math.abs(v2 / b) ? u / a : v2 / b; e.u = V(0) - V(2); e.p = u * u / a + v2 * v2 / b; lim = Math.abs(e.i) / Math.sqrt(.5 / c.v) / 1.3; break; }
        case "bouton": e.i = c.on ? u * 20 : 0; break;
        case "inter": e.u = V(1) - V(c.on ? 2 : 0); e.i = e.u * 20; break;
        case "cond": e.i = c.v / dt * (u - s.vc); s.vc = u; if (c.v >= 1e-6) lim = Math.max(u / 25, -u / 1.5); else lim = Math.abs(u) / 50; break;
        case "led": case "diode": { const [is, nvt] = paramD(c); e.i = is * (Math.exp(Math.min(u / nvt, 200)) - 1); e.p = u * e.i; lim = e.i / (c.t === "led" ? .036 : .3); break; }
        case "npn": { const f = Math.exp(Math.min((V(1) - V(2)) / VT, 200)), r = Math.exp(Math.min((V(1) - V(0)) / VT, 200)); e.i = 1e-14 * (f - r) - 1e-14 * (r - 1) / 4; e.ib = 1e-14 * ((f - 1) / 200 + (r - 1) / 4); e.u = V(0) - V(2); e.p = Math.abs(e.u * e.i) + Math.abs((V(1) - V(2)) * e.ib); lim = Math.max(Math.abs(e.i) / .12, Math.abs(e.ib) / .05, e.p / .6); break; }
        case "nmos": { const g = V(0) - V(2) - 1.8, d = V(1) - V(2); e.u = d; e.i = g > 0 && d > 0 ? (d < g ? 10 * (g * d - d * d / 2) : 5 * g * g) : 0; e.p = e.u * e.i; lim = e.p / 2; break; }
        case "ne555": {
          const vcc = V(7) - V(0); e.u = vcc; if (vcc < 2) { s.q = 0; break; }
          const ctl = V(4) - V(0); e.i = s.q ? (V(7) - 1.2 - V(2)) * .1 : (V(2) - V(0)) * .1;
          if (V(3) - V(0) < .7) s.q = 0; else if (V(1) - V(0) < ctl / 2) s.q = 1; else if (V(5) - V(0) > ctl) s.q = 0;
          lim = Math.max(vcc / 16.5, Math.abs(e.i) / .25, vcc < -1 ? 9 : 0); break;
        }
        default: lim = mesurerPlus(this, e, dt);
      }
      if (c.t === "ne555" && V(7) - V(0) < -1) lim = 9;
      s.chaleur += (Math.min(lim, 60) - s.chaleur) * Math.min(1, dt / .35);
      if (lim > 1 && s.chaleur > 1.05) { s.hs = true; e.i = e.p = 0; }
    }
  }
}
const rInterne = v => v === 5 ? .15 : v === 12 ? .2 : v === 9 ? 1.5 : .5;
const rLdr = c => 2e5 * Math.pow(.0025, c.k);
function paramD(c) { if (c.t === "diode") return [2.5e-9, 1.75 * VT]; const nvt = 2 * VT; return [.015 / Math.exp(COUL_LED[c.v].v / nvt), nvt]; }

/* Conseils : ce qui cloche dans le montage, en français clair. */
function diagnostiquer(comps, circ) {
  const m = [], dire = (niv, t, c) => m.push({ niv, t, id: c && c.id });
  if (!comps.length) return m;
  const pile = comps.find(c => c.t === "pile");
  if (!pile && !comps.some(c => estCarte(c.t))) dire("info", TR("Il manque une alimentation. Ajoute une pile ou une carte, et relie-la aux lignes + et −.", "There is no power supply. Add a battery or a board, and connect it to the + and − rails."));
  const C = circ || new Circuit(comps), N = h => C.noeud(h), comptes = {};
  for (const c of comps) for (const h of c.p) comptes[groupe(h)] = (comptes[groupe(h)] || 0) + 1;
  diagnostiquerPlus(comps, C, circ, dire);
  for (const c of comps) {
    if (PIECES[c.t].genre) continue;
    const nom = PIECES[c.t].nom, et = C.etats[c.id] || {}, e = C.el.find(e => e.c === c);
    if (et.hs) { dire("mal", { led: TR("LED grillée : trop de courant. Ajoute une résistance en série ou augmente sa valeur.", "LED burned out: too much current. Add a resistor in series or increase its value."), res: TR("Résistance brûlée : elle dissipe plus que son quart de watt. Prends une valeur plus grande.", "Resistor burned out: it is dissipating more than its quarter watt. Use a higher value."), npn: TR("Transistor grillé. Vérifie la résistance de base et le courant demandé (100 mA maximum).", "Transistor burned out. Check the base resistor and the current you are asking for (100 mA maximum)."), cond: TR("Condensateur éclaté : monté à l'envers ou tension trop forte.", "Capacitor burst: connected backwards, or voltage too high."), ne555: TR("NE555 grillé : alimentation inversée, trop forte, ou sortie en court-circuit.", "NE555 burned out: supply reversed or too high, or output shorted."), pot: TR("Potentiomètre brûlé : trop de courant dans la piste. Ajoute une résistance en série.", "Potentiometer burned out: too much current through the track. Add a resistor in series.") }[c.t] || TR(`${nom} hors service : limite dépassée.`, `${nom} out of order: limit exceeded.`), c); continue; }
    if (c.t === "pile") { if (N(c.p[0]) === N(c.p[1])) dire("mal", TR("Court-circuit : le + et le − de l'alimentation sont reliés directement. En vrai, ça chauffe fort. Retire le fil en trop.", "Short circuit: the + and − of the power supply are connected directly. In real life, this gets very hot. Remove the extra wire."), c); else if (circ && e.i > 2) dire("mal", TR("L'alimentation débite plus de 2 A : il y a presque un court-circuit quelque part.", "The power supply is delivering more than 2 A: there is close to a short circuit somewhere."), c); continue; }
    if (c.t !== "bouton" && c.t !== "ne555" && c.p.length === 2 && groupe(c.p[0]) === groupe(c.p[1])) { dire("mal", TR(`${nom} : ses deux pattes sont dans la même colonne reliée. ${c.t === "fil" ? "Ce fil ne sert à rien." : "Le courant la contourne."}`, `${nom}: both ends are in the same connected column. ${c.t === "fil" ? "This wire does nothing." : "The current bypasses it."}`), c); continue; }
    if (c.t === "ne555") { if (C.v(N(c.p[7])) - C.v(N(c.p[0])) < 2 && circ && circ.t > 0) dire("info", TR("Le NE555 n'est pas alimenté : patte 8 au +, patte 1 au −.", "The NE555 has no power: pin 8 to +, pin 1 to −."), c); else if (comptes[groupe(c.p[3])] === 1) dire("mal", TR("NE555 : la patte 4 (reset) n'est reliée à rien. Relie-la au +.", "NE555: pin 4 (reset) is not connected to anything. Connect it to +."), c); continue; }
    const seules = c.p.filter(h => comptes[groupe(h)] === 1);
    if (seules.length && !/bouton|inter|pot/.test(c.t)) { dire("info", TR(`${nom} : la patte en ${nomTrou(seules[0])} n'est reliée à rien.`, `${nom}: the ${c.t === "fil" ? "end" : "lead"} in ${nomTrou(seules[0])} is not connected to anything.`), c); continue; }
    if (circ && e && c.t === "led" && e.u < -1) dire("info", TR("LED à l'envers : la patte longue va du côté +. Utilise « Retourner ».", "LED backwards: the long lead goes on the + side. Use “Flip”."), c);
    if (circ && e && c.t === "led" && e.i > .022) dire("info", TR(`La LED reçoit ${Math.round(e.i * 1000)} mA. Vise 5 à 20 mA.`, `The LED is getting ${Math.round(e.i * 1000)} mA. Aim for 5 to 20 mA.`), c);
    if (circ && et.chaleur > .62 && /res|npn|nmos/.test(c.t)) dire("info", TR(`${nom} : très chaud, proche de sa limite.`, `${nom}: very hot, close to its limit.`), c);
    if (c.t === "moteur" && !comps.some(d => d.t === "diode" && ((N(d.p[1]) === N(c.p[0]) && N(d.p[0]) === N(c.p[1])) || (N(d.p[0]) === N(c.p[0]) && N(d.p[1]) === N(c.p[1]))))) dire("info", TR("Moteur sans diode de roue libre. Le simulateur ne montre pas la surtension, mais en vrai elle peut détruire le transistor : ajoute une diode en parallèle, anneau côté +.", "Motor without a flyback diode. The simulator does not show the voltage spike, but in real life it can destroy the transistor: add a diode in parallel, band on the + side."), c);
  }
  if (circ && circ.converge === false) dire("info", TR("Le calcul n'est pas stable sur ce montage : les valeurs affichées sont approximatives.", "The calculation is not stable for this circuit: the values shown are approximate."));
  return m;
}
