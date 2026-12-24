/* Petits labos interactifs. Chaque labo reçoit un élément et renvoie, si besoin, une fonction d'arrêt. */
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function curseur(hote, nom, min, max, pas, val, fmt, cb) {
  const l = document.createElement("label");
  l.className = "curseur";
  l.innerHTML = `<span>${nom}</span><output></output><input type="range" min="${min}" max="${max}" step="${pas}" value="${val}">`;
  const i = l.querySelector("input"), o = l.querySelector("output");
  const maj = () => { o.textContent = fmt(+i.value); i.setAttribute("aria-valuetext", fmt(+i.value)); };
  i.oninput = () => { maj(); cb(+i.value); };
  maj(); hote.append(l);
}
function choix(hote, nom, opts, val, cb) {
  const d = document.createElement("div");
  d.className = "choix"; d.setAttribute("role", "group"); d.setAttribute("aria-label", nom);
  opts.forEach(([v, t]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = t; b.setAttribute("aria-pressed", v === val);
    b.onclick = () => { d.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); cb(v); };
    d.append(b);
  });
  hote.append(d);
}
function structure(el) {
  el.innerHTML = `<div class="vue"></div><div class="lecture" aria-live="polite"></div><div class="reglages"></div>`;
  return el.children;
}
function animer(f) {
  let id, t0 = performance.now();
  const b = t => { f(Math.min(.05, (t - t0) / 1000)); t0 = t; id = requestAnimationFrame(b); };
  id = requestAnimationFrame(b);
  return () => cancelAnimationFrame(id);
}
const lueur = (x, y, n) => `<circle cx="${x}" cy="${y}" r="${14 + n * 22}" fill="var(--rouge)" opacity="${n * .45}"/>`;

const LABOS = {
  ohm(el) {
    const [vue, lec, reg] = structure(el);
    let U = 6, R = 300;
    vue.innerHTML = boucle("", [["R", ""]]).replace("</svg>", `<path class="piste" d="M60 40H300V150H60Z" fill="none"/><g class="charges">${`<circle r="4"/>`.repeat(16)}</g></svg>`);
    const p = vue.querySelector(".piste"), L = p.getTotalLength(), cs = [...vue.querySelectorAll(".charges circle")];
    let pos = 0;
    const place = () => cs.forEach((c, i) => { const q = p.getPointAtLength((pos + i * L / cs.length) % L); c.setAttribute("cx", q.x); c.setAttribute("cy", q.y); });
    const maj = () => lec.innerHTML = `<b>I = ${nb(U)} V ÷ ${R} Ω = ${nb(+(U / R * 1000).toFixed(1))} mA</b>`;
    curseur(reg, TR("Tension U", "Voltage V"), 0, 12, .5, U, v => nb(v) + " V", v => { U = v; maj(); });
    curseur(reg, TR("Résistance R", "Resistance R"), 100, 1000, 50, R, v => v + " Ω", v => { R = v; maj(); });
    maj(); place();
    if (!calme()) return animer(dt => { pos += dt * U / R * 1000 * 3; place(); });
  },
  couleurs(el) {
    const [vue, lec, reg] = structure(el), b = [4, 7, 1];
    const maj = () => { vue.innerHTML = resistance(b); lec.innerHTML = `<b>${ohm(valBandes(b))}</b> ±${TR(" 5 %", "5%")}`; };
    selecteurBandes(reg, b, maj); maj();
  },
  plaque(el) {
    const [vue, lec] = structure(el);
    const montre = (c, r) => {
      vue.innerHTML = plaque([[c, r]], bbGroupe(c, r));
      lec.innerHTML = /[+-]/.test(r) ? TR(`Toute la ligne <b>${r[0] === "-" ? "−" : "+"}</b> est reliée.`, `The whole <b>${r[0] === "-" ? "−" : "+"}</b> rail is connected.`) : TR(`Colonne ${c} : les trous <b>${"abcde".includes(r) ? "a à e" : "f à j"}</b> sont reliés.`, `Column ${c}: holes <b>${"abcde".includes(r) ? "a to e" : "f to j"}</b> are connected.`);
    };
    vue.onclick = e => { const t = e.target.closest("[data-c]"); if (t) montre(+t.dataset.c, t.dataset.r); };
    montre(6, "c");
  },
  multimetre(el) {
    const [vue, lec, reg] = structure(el), V = { A: 9, B: 6, C: 0 };
    let r = "A", n = "C";
    const pos = { A: [60, 40], B: [300, 40], C: [300, 150] };
    const pointe = (k, c, t, dx) => `<g transform="translate(${pos[k][0] + dx} ${pos[k][1]})"><circle r="10" fill="${c}"/><text y="4.5" text-anchor="middle" fill="#fff">${t}</text></g>`;
    const maj = () => {
      vue.innerHTML = schema(380, 175, ["M60 40H300V150H60Z", ["PILE", 60, 95, 90, "9 V"], ["R", 180, 40, 0, "1 kΩ"], ["R", 300, 95, 90, "2 kΩ"],
        { t: "A", x: 60, y: 22, a: "middle" }, { t: "B", x: 300, y: 22, a: "middle" }, { t: "C", x: 300, y: 173, a: "middle" }])
        .replace("</svg>", pointe(r, "#cf2e25", "V", r === n ? -11 : 0) + pointe(n, "#1b1b1b", "C", r === n ? 11 : 0) + "</svg>");
      const d = V[r] - V[n];
      lec.innerHTML = `<b class="ecran">${d.toFixed(2).replace(".", TR(",", ".")).replace("-", "−")} V</b> ${d < 0 ? TR("Pointes inversées.", "Probes swapped.") : d === 0 ? TR("Les deux pointes sont au même point.", "Both probes are at the same point.") : r + n === "AC" ? TR("La tension de la pile.", "The battery voltage.") : r + n === "AB" ? TR("La part de la résistance de 1 kΩ.", "The share of the 1 kΩ resistor.") : TR("La part de la résistance de 2 kΩ.", "The share of the 2 kΩ resistor.")}`;
    };
    [[TR("Pointe rouge", "Red probe"), v => { r = v; maj(); }, r], [TR("Pointe noire", "Black probe"), v => { n = v; maj(); }, n]].forEach(([t, cb, v]) => {
      const l = document.createElement("div"); l.className = "ligne-choix"; l.innerHTML = `<span>${t}</span>`; reg.append(l);
      choix(l, t, [["A", "A"], ["B", "B"], ["C", "C"]], v, cb);
    });
    maj();
  },
  association(el) {
    const [vue, lec, reg] = structure(el);
    let m = "s", a = 300, b = 600;
    const maj = () => {
      const s = m === "s", t = s ? a + b : a * b / (a + b);
      vue.innerHTML = s ? SERIE : PARALLELE;
      lec.innerHTML = `<b>${TR(`Rtotale = ${nb(Math.round(t))} Ω</b> Sous 9 V : `, `Rtotal = ${nb(Math.round(t))} Ω</b> On 9 V: `)}${nb(+(9 / t * 1000).toFixed(1))} mA. ` + (s ? TR(`R1 prend ${nb(+(9 * a / t).toFixed(1))} V, R2 prend ${nb(+(9 * b / t).toFixed(1))} V.`, `R1 takes ${nb(+(9 * a / t).toFixed(1))} V, R2 takes ${nb(+(9 * b / t).toFixed(1))} V.`) : TR(`${nb(+(9000 / a).toFixed(1))} mA dans R1, ${nb(+(9000 / b).toFixed(1))} mA dans R2.`, `${nb(+(9000 / a).toFixed(1))} mA through R1, ${nb(+(9000 / b).toFixed(1))} mA through R2.`));
    };
    choix(reg, TR("Montage", "Circuit"), [["s", TR("Série", "Series")], ["p", TR("Parallèle", "Parallel")]], m, v => { m = v; maj(); });
    curseur(reg, "R1", 100, 1000, 100, a, v => v + " Ω", v => { a = v; maj(); });
    curseur(reg, "R2", 100, 1000, 100, b, v => v + " Ω", v => { b = v; maj(); });
    maj();
  },
  diviseur(el) {
    const [vue, lec, reg] = structure(el);
    let p = 50;
    const maj = () => {
      const y = 180 - p * 1.4;
      vue.innerHTML = `<svg class="schema" viewBox="0 0 330 220" style="max-width:420px" role="img" aria-label="${TR("Potentiomètre", "Potentiometer")}"><g class="trait"><path d="M110 20V40M110 180V200M96 200H124M101 206H119M106 212H114"/><rect x="98" y="40" width="24" height="140"/><rect x="98" y="${y}" width="24" height="${180 - y}" fill="var(--or)" stroke="none"/><rect x="98" y="40" width="24" height="140"/><path d="M200 ${y}H126M134 ${y - 6}L125 ${y}L134 ${y + 6}"/></g><g class="lettres"><text x="110" y="14" text-anchor="middle">9 V</text><text x="208" y="${y + 5}">Vout</text><text x="86" y="${(40 + y) / 2 + 5}" text-anchor="end">${p < 92 ? "R1" : ""}</text><text x="86" y="${(180 + y) / 2 + 5}" text-anchor="end">${p > 8 ? "R2" : ""}</text></g></svg>`;
      lec.innerHTML = `<b>Vout = ${nb(+(9 * p / 100).toFixed(2))} V</b> ${TR(`R2 représente ${p} % de la piste (10 kΩ).`, `R2 is ${p}% of the track (10 kΩ).`)}`;
    };
    curseur(reg, TR("Curseur", "Wiper"), 0, 100, 1, p, v => v + PC, v => { p = v; maj(); });
    maj();
  },
  led(el) {
    const [vue, lec, reg] = structure(el);
    let U = 9, R = 2200;
    const vals = [0, 47, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000];
    const maj = () => {
      const I = R ? (U - 2) / R * 1000 : Infinity, mort = I > 40;
      const n = mort ? 0 : Math.min(1, Math.sqrt(I / 20));
      vue.innerHTML = boucle(U + " V", [["R", R ? ohm(R) : TR("un fil", "a wire")]], ["LED", ""]).replace(`<g class="trait">`, lueur(300, 95, n) + `<g class="trait">`);
      const i = nb(+I.toFixed(1)) + " mA";
      lec.className = "lecture " + (mort || I > 20 ? "mal" : I >= 5 ? "bien" : "");
      lec.innerHTML = mort ? `<b>${R ? i : TR("Courant énorme", "Huge current")}</b> ${TR(`LED grillée. Ici, ça ne coûte rien : remets une résistance.`, `LED burned out. Here it costs nothing: put a resistor back.`)}` : I > 20 ? `<b>${i}</b> ${TR(`Trop : elle chauffe et s'use vite.`, `Too much: it heats up and wears out quickly.`)}` : I >= 5 ? `<b>${i}</b> ${TR(`Bien : elle éclaire sans souffrir.`, `Good: it lights up without strain.`)}` : `<b>${i}</b> ${TR(`Elle éclaire faiblement. Diminue la résistance.`, `It is dim. Lower the resistance.`)}`;
    };
    choix(reg, TR("Pile", "Battery"), [[5, "5 V"], [9, "9 V"], [12, "12 V"]], U, v => { U = v; maj(); });
    curseur(reg, TR("Résistance", "Resistance"), 0, vals.length - 1, 1, vals.indexOf(R), v => vals[v] ? ohm(vals[v]) : TR("aucune", "none"), v => { R = vals[v]; maj(); });
    maj();
  },
  rc(el) {
    const [vue, lec, reg] = structure(el);
    let R = 10, C = 100, v = 0, cible = 0, h = [], t = 0;
    const W = 340, H = 150, D = 10;
    vue.innerHTML = `<svg class="courbe" viewBox="0 0 380 190" role="img" aria-label="${TR(`Tension du condensateur dans le temps`, `Capacitor voltage over time`)}"><path class="grille" d="M34 10V160H374M34 10H374M34 ${160 - 150 * .63}H374"/><g class="lettres"><text x="28" y="15" text-anchor="end">9</text><text x="28" y="${165 - 150 * .63}" text-anchor="end">63%</text><text x="28" y="164" text-anchor="end">0</text><text x="374" y="182" text-anchor="end">${TR(`10 dernières secondes`, `last 10 seconds`)}</text></g><polyline class="trace" fill="none"/></svg>`;
    const tr = vue.querySelector(".trace");
    const b = document.createElement("button");
    b.type = "button"; b.className = "bouton"; b.textContent = TR("Charger", "Charge");
    b.onclick = () => { cible = cible ? 0 : 1; b.textContent = cible ? TR("Décharger", "Discharge") : TR("Charger", "Charge"); };
    reg.append(b);
    curseur(reg, TR("Résistance", "Resistance"), 1, 30, 1, R, x => x + " kΩ", x => R = x);
    curseur(reg, TR("Condensateur", "Capacitor"), 10, 200, 10, C, x => x + " µF", x => C = x);
    lec.removeAttribute("aria-live");
    return animer(dt => {
      const tau = R * C / 1000; t += dt;
      v += (cible - v) * (1 - Math.exp(-dt / tau));
      h.push([t, v]); while (h[0][0] < t - D) h.shift();
      tr.setAttribute("points", h.map(([a, y]) => `${(374 - (t - a) / D * W).toFixed(1)},${(160 - y * H).toFixed(1)}`).join(" "));
      lec.innerHTML = `<b>${(v * 9).toFixed(1).replace(".", TR(",", "."))} V</b> τ = ${R} kΩ × ${C} µF = ${nb(tau)} s`;
    });
  },
  transistor(el) {
    const [vue, lec, reg] = structure(el);
    let on = false;
    const maj = () => {
      vue.innerHTML = COMMANDE_NPN.replace(`<g class="trait">`, (on ? lueur(190, 62, .9) : "") + `<g class="trait">`);
      lec.innerHTML = on ? `<b>${TR(`Base 0,8 mA, LED 20 mA</b> Le transistor conduit.`, `Base 0.8 mA, LED 20 mA</b> The transistor is conducting.`)}` : `<b>${TR(`Base 0 mA, LED 0 mA</b> Le transistor est bloqué.`, `Base 0 mA, LED 0 mA</b> The transistor is off.`)}`;
    };
    const b = document.createElement("button");
    b.type = "button"; b.className = "bouton"; b.textContent = TR("Maintenir appuyé", "Press and hold");
    const s = v => () => { if (on !== v) { on = v; maj(); } };
    b.onpointerdown = s(true); b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = s(false);
    b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); s(true)(); } };
    b.onkeyup = s(false);
    reg.append(b); maj();
  },
  son(el) {
    const [vue, lec, reg] = structure(el);
    let f = 220, a = .5, w = "sine", ctx, o, g;
    const forme = p => w === "sine" ? Math.sin(p * 2 * Math.PI) : w === "square" ? (p % 1 < .5 ? 1 : -1) : 2 * (p % 1) - 1;
    const maj = () => {
      let d = ""; for (let x = 0; x <= 340; x++) d += `${x ? "L" : "M"}${34 + x} ${(85 - 70 * a * forme(x / 340 * f * .01)).toFixed(1)}`;
      vue.innerHTML = `<svg class="courbe" viewBox="0 0 380 190" role="img" aria-label="${TR("Forme d’onde", "Waveform")}"><path class="grille" d="M34 10V160M34 85H374"/><path class="trace" fill="none" d="${d}"/><g class="lettres"><text x="374" y="182" text-anchor="end">${TR(`10 millisecondes`, `10 milliseconds`)}</text></g></svg>`;
      lec.innerHTML = `<b>${f} Hz</b> ${TR(`Un cycle dure ${nb(+(1000 / f).toFixed(2))} ms.`, `One cycle lasts ${nb(+(1000 / f).toFixed(2))} ms.`)}`;
      if (o) { o.frequency.setTargetAtTime(f, ctx.currentTime, .01); o.type = w; g.gain.setTargetAtTime(a * .15, ctx.currentTime, .01); }
    };
    const stop = () => { if (ctx) { ctx.close(); ctx = o = null; } };
    reg.append(ecouter(on => {
      if (!on) return stop();
      ctx = new AudioContext(); o = ctx.createOscillator(); g = ctx.createGain(); g.gain.value = 0;
      o.connect(g).connect(ctx.destination); o.start(); maj();
    }));
    choix(reg, TR("Forme d'onde", "Waveform"), [["sine", TR("Sinus", "Sine")], ["square", TR("Carré", "Square")], ["sawtooth", TR("Dent de scie", "Sawtooth")]], w, v => { w = v; maj(); });
    curseur(reg, TR("Fréquence", "Frequency"), 110, 880, 10, f, v => v + " Hz", v => { f = v; maj(); });
    curseur(reg, "Amplitude", 0, 1, .05, a, v => Math.round(v * 100) + PC, v => { a = v; maj(); });
    maj(); return stop;
  },
  filtre(el) {
    const [vue, lec, reg] = structure(el);
    let R = 10, ctx, src, g, fil;
    const fc = () => 1 / (2 * Math.PI * R * 1e3 * 10e-9);
    const X = f => 34 + 340 * Math.log10(f / 20) / 3;
    const brancher = () => {
      if (!ctx) return;
      const k = 1 - Math.exp(-2 * Math.PI * Math.min(fc(), 20000) / ctx.sampleRate), n = ctx.createIIRFilter([k], [1, k - 1]);
      src.disconnect(); if (fil) fil.disconnect();
      src.connect(n).connect(g); fil = n;
    };
    const maj = () => {
      const c = fc(); let d = "";
      for (let x = 0; x <= 340; x += 2) { const f = 20 * 10 ** (x / 340 * 3), db = -10 * Math.log10(1 + (f / c) ** 2); d += `${x ? "L" : "M"}${34 + x} ${(20 - db * 3.2).toFixed(1)}`; }
      vue.innerHTML = `<svg class="courbe" viewBox="0 0 380 190" role="img" aria-label="${TR(`Réponse du filtre`, `Filter response`)}"><path class="grille" d="M34 10V160H374M${X(200)} 10V160M${X(2000)} 10V160"/><path class="repere" d="M${X(Math.min(c, 20000))} 10V160"/><path class="trace" fill="none" d="${d}"/><g class="lettres"><text x="34" y="182">20 Hz</text><text x="${X(200)}" y="182" text-anchor="middle">200</text><text x="${X(2000)}" y="182" text-anchor="middle">2 k</text><text x="374" y="182" text-anchor="end">20 kHz</text></g></svg>`;
      lec.innerHTML = `<b>${TR(`Coupure : ${nb(Math.round(c))} Hz</b> C = 10 nF. À droite du trait, les aigus s'effacent.`, `Cutoff: ${nb(Math.round(c))} Hz</b> C = 10 nF. To the right of the line, the highs fade away.`)}`;
    };
    const stop = () => { if (ctx) { ctx.close(); ctx = fil = null; } };
    reg.append(ecouter(on => {
      if (!on) return stop();
      ctx = new AudioContext(); src = ctx.createOscillator(); src.type = "sawtooth"; src.frequency.value = 110;
      g = ctx.createGain(); g.gain.value = .15; g.connect(ctx.destination); brancher(); src.start();
    }));
    curseur(reg, TR("Résistance", "Resistance"), 1, 100, 1, R, v => v + " kΩ", v => { R = v; maj(); brancher(); });
    maj(); return stop;
  },
  logique(el) {
    const [vue, lec, reg] = structure(el), e = [1, 0];
    let p = "ET";
    const calc = (a, b) => p === "ET" ? a & b : p === "OU" ? a | b : 1 - a;
    const maj = () => {
      const s = calc(...e), non = p === "NON";
      const lignes = non ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      vue.innerHTML = `<div class="porte"><div class="entrees">${e.slice(0, non ? 1 : 2).map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${!!v}" aria-label="${TR(`Entrée ${"AB"[i]}`, `Input ${"AB"[i]}`)}">${"AB"[i]} = ${v}</button>`).join("")}</div>${sym(p)}<div class="sortie ${s ? "on" : ""}">${s}</div>
      <table><tr><th>A</th>${non ? "" : "<th>B</th>"}${TR(`<th>Sortie</th>`, `<th>Output</th>`)}</tr>${lignes.map(l => `<tr class="${l.every((v, i) => v === e[i]) ? "ici" : ""}">${l.map(v => `<td>${v}</td>`).join("")}<td>${calc(...l)}</td></tr>`).join("")}</table></div>`;
      vue.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const i = b.dataset.i; e[i] = 1 - e[i]; maj(); vue.querySelector(`[data-i="${i}"]`).focus(); });
      lec.innerHTML = `${TR(`Sortie : <b>${s}</b> Clique sur les entrées pour les changer.`, `Output: <b>${s}</b> Click the inputs to change them.`)}`;
    };
    choix(reg, TR("Porte", "Gate"), [["ET", TR("ET", "AND")], ["OU", TR("OU", "OR")], ["NON", TR("NON", "NOT")]], p, v => { p = v; maj(); });
    maj();
  },
  pwm(el) {
    const [vue, lec, reg] = structure(el);
    let d = 40;
    const maj = () => {
      let c = `M34 ${d ? 30 : 140}`;
      if (d === 0 || d === 100) c += "H290"; else for (let i = 0; i < 4; i++) { const x = 34 + i * 64; c += `V30H${x + 64 * d / 100}V140H${x + 64}`; }
      vue.innerHTML = `<svg class="courbe" viewBox="0 0 380 190" role="img" aria-label="${TR(`Signal PWM`, `PWM signal`)}"><path class="grille" d="M34 10V160H290"/><path class="repere" d="M34 ${140 - 1.1 * d}H290"/><path class="trace" fill="none" d="${c}"/><g class="lettres"><text x="28" y="35" text-anchor="end">5</text><text x="28" y="145" text-anchor="end">0</text><text x="34" y="182">${TR(`trait fin : la moyenne`, `thin line: the average`)}</text></g>${lueur(338, 85, d / 100)}<circle cx="338" cy="85" r="13" fill="var(--rouge)" opacity="${.15 + d / 118}"/></svg>`;
      lec.innerHTML = `<b>${TR(`${nb(d * .05)} V en moyenne</b> analogWrite(patte, `, `${nb(d * .05)} V on average</b> analogWrite(pin, `)}${Math.round(d * 2.55)})`;
    };
    curseur(reg, TR("Rapport cyclique", "Duty cycle"), 0, 100, 5, d, v => v + PC, v => { d = v; maj(); });
    maj();
  }
};

function ecouter(cb) {
  const b = document.createElement("button");
  let on = false;
  b.type = "button"; b.className = "bouton"; b.textContent = TR("Écouter", "Listen");
  b.onclick = () => { on = !on; b.textContent = on ? TR("Couper le son", "Stop the sound") : TR("Écouter", "Listen"); cb(on); };
  return b;
}
function selecteurBandes(hote, b, cb) {
  [TR("Bande 1", "Band 1"), TR("Bande 2", "Band 2"), TR("Zéros", "Zeros")].forEach((nom, i) => {
    const d = document.createElement("div");
    d.className = "bandes"; d.setAttribute("role", "group"); d.setAttribute("aria-label", nom);
    d.innerHTML = `<span>${nom}</span>` + COULEURS.slice(0, i === 2 ? 6 : 10).map((c, k) => `<button type="button" title="${c[0]}" aria-label="${c[0]}" aria-pressed="${b[i] === k}" style="--c:${c[1]}"></button>`).join("");
    d.querySelectorAll("button").forEach((x, k) => x.onclick = () => { b[i] = k; d.querySelectorAll("button").forEach(y => y.setAttribute("aria-pressed", y === x)); cb(); });
    hote.append(d);
  });
}
