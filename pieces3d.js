/* Fabrication des pièces en 3D. Unité : 1 = 2,54 mm, l'écart entre deux trous. */
const Z_RANG = { "+h": -9.4, "-h": -8.4, a: -5.5, b: -4.5, c: -3.5, d: -2.5, e: -1.5, f: 1.5, g: 2.5, h: 3.5, i: 4.5, j: 5.5, "-b": 8.4, "+b": 9.4 };
const posTrou = h => { const [r, c] = trouLu(h); return POS_FIXE[r] ? POS_FIXE[r][c - 1] : { x: c - 15.5, z: Z_RANG[r] }; };
const bandesDe = v => { let z = 0; v = Math.round(v); while (v >= 100) { v = Math.round(v / 10); z++; } return [Math.floor(v / 10), v % 10, z]; };
const COUL_FIL = { rouge: 0xd8281c, noir: 0x1c1d1f, vert: 0x1f9a4a, bleu: 0x2358c9, jaune: 0xf0bd14, blanc: 0xe9ebe8, orange: 0xee7414 };

function Fabrique() {
  const T = THREE, mat = (color, roughness = .5, metalness = 0, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...o });
  const M = { metal: mat(0xd2d4d6, .28, 1), noir: mat(0x17181a, .42), noirMat: mat(0x232528, .7), bleu: mat(0x1c55b8, .4), blanc: mat(0xf0efe9, .5), or: mat(0xd8a03a, .3, 1), beige: mat(0xd9bd86, .55), rouge: mat(0xc3271c, .4), ceram: mat(0xc9762b, .55) };
  const partages = new Set(Object.values(M));
  const V = (x, y, z = 0) => new T.Vector3(x, y, z);
  const maille = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const boite = (l, h, p, m, x, y, z, r = .12) => maille(new T.RoundedBoxGeometry(l, h, p, 3, Math.min(r, h / 2.1)), m, x, y, z);
  const cyl = (r, h, m, x, y, z, r2 = r, n = 40) => maille(new T.CylinderGeometry(r, r2, h, n), m, x, y, z);
  const tube = (pts, r, m, n = 28) => maille(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "catmullrom", .12), n, r, 10), m);
  const toile = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const texte = (t, l, h, coul = "#d8dad8", fond = null, lignes = 1) => {
    const tx = toile(Math.round(l * 110), Math.round(h * 110), (g, w, H) => { if (fond) { g.fillStyle = fond; g.fillRect(0, 0, w, H); } g.fillStyle = coul; g.textAlign = "center"; g.textBaseline = "middle"; const L = t.split("\n"); let s = H / L.length * .72; g.font = `600 ${s}px Bahnschrift, sans-serif`; const mx = Math.max(...L.map(x => g.measureText(x).width)); if (mx > w * .9) { s *= w * .9 / mx; g.font = `600 ${s}px Bahnschrift, sans-serif`; } L.forEach((x, i) => g.fillText(x, w / 2, H * (i + .5) / L.length + s * .05)); });
    const o = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshStandardMaterial({ map: tx, transparent: !fond, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); o.receiveShadow = true; return o;
  };
  /* Deux pattes qui descendent dans les trous, depuis les extrémités du corps */
  const pattes = (g, d, xb, yb, r = .1) => [-1, 1].forEach(s => g.add(tube([V(s * d / 2, -.9), V(s * d / 2, Math.max(.12, yb - .45)), V(s * (d / 2 + (xb - d / 2) * .25), yb - .08), V(s * xb, yb)], r, M.metal)));
  const pattesBas = (g, d, xb, yb, r = .1) => [-1, 1].forEach(s => g.add(tube([V(s * d / 2, -.9), V(s * d / 2, .15), V(s * (d / 2 * .4 + xb * .6), yb * .55), V(s * xb, yb)], r, M.metal)));

  const F = {
    fil(g, c, P) {
      const [a, b] = P, d = Math.hypot(a.x - b.x, a.z - b.z), h = .9 + d * .13, m = mat(COUL_FIL[c.v], .45), dx = (b.x - a.x) / (d || 1), dz = (b.z - a.z) / (d || 1), k = Math.min(1.1, d * .22);
      g.add(tube([V(a.x, .12, a.z), V(a.x + dx * k * .25, h * .6, a.z + dz * k * .25), V(a.x + dx * k * 1.6, h, a.z + dz * k * 1.6), V(b.x - dx * k * 1.6, h, b.z - dz * k * 1.6), V(b.x - dx * k * .25, h * .6, b.z - dz * k * .25), V(b.x, .12, b.z)], .27, m, 48));
      for (const p of P) g.add(cyl(.12, .8, M.metal, p.x, -.2, p.z));
    },
    res(g, c, d) {
      const L = 2.5, y = d < 3.3 ? 1.7 : .55, prof = [[0, -1.25], [.3, -1.24], [.45, -1.1], [.47, -.75], [.37, -.55], [.37, .55], [.47, .75], [.45, 1.1], [.3, 1.24], [0, 1.25]].map(p => new T.Vector2(...p));
      const b = maille(new T.LatheGeometry(prof, 32), M.beige, 0, y); b.rotation.z = -Math.PI / 2; g.add(b);
      [...bandesDe(c.v), "or"].forEach((k, i) => { const x = [-.88, -.32, .06, .88][i], r = Math.abs(x) > .7 ? .482 : .384, o = cyl(r, .2, k === "or" ? M.or : mat(new T.Color(COULEURS[k][1]), .5), x, y, 0); o.rotation.z = Math.PI / 2; o.castShadow = false; g.add(o); });
      pattes(g, d, L / 2 - .05, y);
    },
    diode(g, c, d) {
      const y = d < 2.9 ? 1.5 : .5, b = cyl(.46, 2, M.noir, 0, y, 0), a = cyl(.468, .3, mat(0xc9ccce, .4), .6, y, 0);
      b.rotation.z = a.rotation.z = Math.PI / 2; g.add(b, a); pattes(g, d, 1, y, .13);
    },
    led(g, c, d) {
      const k = new T.Color(COUL_LED[c.v].c), y = 1.5, m = new T.MeshPhysicalMaterial({ color: k, roughness: .12, transparent: true, opacity: .72, clearcoat: 1, emissive: k, emissiveIntensity: 0 });
      const prof = [[0, 0], [1.12, 0], [1.12, .36], [.95, .4], [.95, 2.1]]; for (let i = 1; i <= 10; i++) prof.push([.95 * Math.cos(i * Math.PI / 20), 2.1 + .95 * Math.sin(i * Math.PI / 20)]);
      g.add(maille(new T.LatheGeometry(prof.map(p => new T.Vector2(...p)), 40), m, 0, y));
      const puce = boite(.5, .7, .3, M.metal, .2, y + .9, 0, .05), coeur = maille(new T.SphereGeometry(.28, 16, 12), new T.MeshBasicMaterial({ color: k.clone().multiplyScalar(.25) }), 0, y + 1.5); coeur.castShadow = false; g.add(puce, coeur);
      pattesBas(g, d, .42, y + .1);
      const l = new T.PointLight(k, 0, 40, 1.7); l.position.set(0, y + 3.4, 0); g.add(l);
      const halo = new T.Sprite(new T.SpriteMaterial({ map: rond(), color: k, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); halo.position.y = y + 1.6; halo.scale.setScalar(11); halo.raycast = () => { }; g.add(halo);
      g.userData.anime = lum => { m.emissiveIntensity = lum * 2.6; m.opacity = .72 + lum * .2; l.intensity = lum * 110; halo.material.opacity = lum * .3; coeur.material.color.copy(k).multiplyScalar(.25 + lum * 6); };
    },
    cond(g, c, d) {
      if (c.v < 1e-6) { const s = maille(new T.SphereGeometry(.95, 32, 20), M.ceram, 0, 1.75); s.scale.z = .42; g.add(s); const t = texte(c.v >= 1e-9 ? codeCer(c.v) : "", 1, .5, "#2b1606"); t.position.set(0, 1.75, .405); g.add(t); return pattesBas(g, d, .4, 1.1); }
      const r = c.v >= 4.7e-4 ? 1.55 : c.v >= 1e-4 ? 1.15 : .95, h = c.v >= 4.7e-4 ? 6 : 4.3, corps = mat(0x1d2f63, .35), y = .35 + h / 2;
      g.add(cyl(r, h, corps, 0, y, 0), cyl(r * .86, .05, M.metal, 0, y + h / 2 + .01, 0));
      const b = maille(new T.CylinderGeometry(r + .012, r + .012, h * .96, 16, 1, true, Math.PI / 2 - .42, .84), mat(0xbfc8dc, .5), 0, y); g.add(b);
      const t = texte(farad(c.v) + "\n25 V", r * 1.5, r * 1.1, "#e6ebf7"); t.position.set(-r * .2, y, r + .02); g.add(t); pattesBas(g, d, .5, .4);
    },
    ldr(g, c, d) {
      const y = 1.9; g.add(cyl(1, .75, mat(0xd9cfb4, .6), 0, y, 0));
      const tx = toile(256, 256, x => { x.fillStyle = "#d88a3a"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "#5d1f12"; x.lineWidth = 13; x.lineJoin = "round"; x.beginPath(); for (let i = 0; i < 7; i++) { const X = 40 + i * 29; x.lineTo(X, i % 2 ? 210 : 46); x.lineTo(X + 29, i % 2 ? 210 : 46); } x.stroke(); });
      const f = maille(new T.CircleGeometry(.93, 40), new T.MeshPhysicalMaterial({ map: tx, roughness: .15, clearcoat: 1 }), 0, y + .38); f.rotation.x = -Math.PI / 2; g.add(f); pattesBas(g, d, .5, y - .3);
    },
    piezo(g, c, d) { const y = 1.5; g.add(cyl(2.35, 2, M.noir, 0, y, 0), cyl(.4, .05, mat(0x000000, 1), 0, y + 1.01, 0)); const t = texte("+", .8, .8); t.rotation.x = -Math.PI / 2; t.position.set(-1.4, y + 1.02, 0); g.add(t); pattesBas(g, d, 1.2, .6); g.userData.anime = v => { g.children[0].scale.setScalar(1 + v * .012); }; },
    bouton(g) {
      g.add(boite(2.4, 1.35, 2.4, M.noirMat, 0, .75, 0, .1), boite(2.3, .12, 2.3, M.metal, 0, 1.46, 0, .04)); const cap = cyl(.72, .9, M.rouge, 0, 1.85, 0); g.add(cap);
      for (const x of [-1, 1]) for (const z of [-1.5, 1.5]) g.add(tube([V(x, -.8, z), V(x, .3, z), V(x, .5, z * .75)], .12, M.metal, 10));
      g.userData.anime = v => { cap.position.y = v ? 1.6 : 1.85; };
    },
    inter(g) { g.add(boite(4.2, 1.5, 1.7, M.metal, 0, .85, 0, .1), boite(2.4, .06, .8, M.noir, 0, 1.6, 0, .02)); const l = boite(.9, 1.5, .7, M.noirMat, -.6, 2.1, 0, .1); g.add(l); for (const x of [-1, 0, 1]) g.add(cyl(.12, 1, M.metal, x, -.2, 0)); g.userData.anime = v => { l.position.x = v ? .6 : -.6; }; },
    pot(g, c) {
      g.add(boite(3.8, 2, 3.8, M.bleu, 0, 1.1, 0, .14)); const b = new T.Group(); b.position.y = 2.1; b.add(cyl(1.35, 1, M.blanc, 0, .5, 0, 1.45, 24)); const i = boite(.16, .08, 1.1, M.noir, 0, 1.02, -.65, .03); b.add(i); g.add(b);
      for (const x of [-1, 0, 1]) g.add(cyl(.12, 1, M.metal, x, -.2, 0)); g.userData.anime = v => { b.rotation.y = (1 - 2 * v) * 2.35; }; g.userData.anime(c.k);
    },
    npn(g, c) {
      const f = new T.Shape(); const z0 = -.55, x0 = Math.sqrt(.95 * .95 - z0 * z0); f.moveTo(-x0, z0); f.lineTo(x0, z0); f.absarc(0, 0, .95, Math.atan2(z0, x0), Math.PI - Math.atan2(z0, x0), false);
      const b = maille(new T.ExtrudeGeometry(f, { depth: 1.9, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 28 }), M.noir, 0, 1.6); b.rotation.x = -Math.PI / 2; g.add(b);
      const t = texte(c.v, 1.3, .5); t.position.set(0, 2.6, .605); g.add(t);
      [-1, 0, 1].forEach(x => g.add(tube([V(x, -.9), V(x, .3), V(x * .5, 1.3), V(x * .5, 1.8)], .1, M.metal, 16)));
    },
    nmos(g, c) {
      g.add(boite(4, 3.5, 1.5, M.noir, 0, 4, .1, .08), boite(4, 6, .5, M.metal, 0, 5.4, -.6, .05), cyl(.72, .06, M.noir, 0, 7.3, -.33)); g.children[2].rotation.x = Math.PI / 2;
      const t = texte(c.v, 3.2, 1); t.position.set(0, 4.3, .87); g.add(t); [-1, 0, 1].forEach(x => g.add(boite(.28, 3.4, .16, M.metal, x, .8, 0, .04)));
    },
    ne555(g, c) {
      g.add(boite(4, 1.25, 2.5, M.noir, 0, 1.05, 0, .09)); const e = cyl(.32, .03, M.noirMat, -1.98, 1.68, 0), pt = cyl(.17, .03, mat(0x8a8d90, .8), -1.55, 1.68, .82); g.add(e, pt);
      const t = texte("NE555", 2.2, .7); t.rotation.x = -Math.PI / 2; t.position.set(.15, 1.69, 0); g.add(t);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.add(boite(.45, .14, .5, M.metal, -1.5 + i, 1, s * 1.4, .03), boite(.32, 1.9, .14, M.metal, -1.5 + i, .1, s * 1.55, .03)); }
    },
    pile(g, c, P, n) {
      const X = -26, Z = n * 22, neuf = c.v === 9; let bornes;
      if (neuf) {
        g.add(boite(10.4, 6.8, 13, M.noirMat, X, 0, Z + 4, .5), boite(10.44, 6.84, 5, mat(0xc78b26, .35, .6), X, 0, Z - 5, .5));
        const t = texte("9 V", 6, 4, "#e9c36a"); t.rotation.x = -Math.PI / 2; t.position.set(X, 3.43, Z + 4.5); g.add(t); g.add(boite(9.6, 6, .5, M.noir, X, 0, Z - 7.7, .1));
        bornes = [[X + 2.4, Z - 8.1], [X - 2.4, Z - 8.1]]; bornes.forEach(([x, z], i) => { const b = cyl(i ? 1.3 : .95, .9, M.metal, x, 0, z); b.rotation.x = Math.PI / 2; g.add(b); });
      } else {
        g.add(boite(11, 5, 15, c.v > 5 ? M.noirMat : M.blanc, X, -.8, Z, .9)); const t = texte(PIECES.pile.fmt(c.v).replace(", ", "\n"), 9, 4, c.v > 5 ? "#e9e9e4" : "#1b1c1e"); t.rotation.x = -Math.PI / 2; t.position.set(X, 1.72, Z); g.add(t);
        bornes = [[X + 5.4, Z - 1.5], [X + 5.4, Z + 1.5]];
      }
      P.forEach((p, i) => cable(g, bornes[i], p, i ? 0x1c1d1f : 0xd8281c, i));
    },
    moteur(g, c, P, n) {
      const X = 25, Z = -2 + n * 13; g.add(cyl(4.6, 9, M.metal, X, 1.2, Z), cyl(4.62, 1.6, M.noirMat, X, -2.4, Z), cyl(1.4, .8, M.metal, X, 6, Z), cyl(.4, 3, M.metal, X, 7.2, Z));
      const h = new T.Group(); h.position.set(X, 8.2, Z); h.add(cyl(.9, .9, M.rouge, 0, 0, 0)); for (let i = 0; i < 3; i++) { const q = new T.Group(), b = boite(4.6, .14, 1.4, M.rouge, 2.9, 0, 0, .06); b.rotation.x = .45; q.rotation.y = i * Math.PI * 2 / 3; q.add(b); h.add(q); } g.add(h);
      P.forEach((p, i) => cable(g, [X - 4.6, Z + (i ? 1 : -1)], p, i ? 0x1c1d1f : 0xd8281c, i)); g.userData.tourne = a => { h.rotation.y -= a; };
    }
  };
  /* ---------- Cartes et modules ---------- */
  const pcb = c => mat(c, .42, 0, { clearcoat: .5, clearcoatRoughness: .4 }), aPlat = (g, t, l, h, x, y, z, coul = "#e8ece9") => { const o = texte(t, l, h, coul); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); g.add(o); return o; };
  const voyant = (g, x, y, z, coul) => { const m = new T.MeshStandardMaterial({ color: 0x55605c, emissive: coul, emissiveIntensity: 0, roughness: .4 }); g.add(maille(new T.RoundedBoxGeometry(.7, .3, .4, 2, .08), m, x, y, z)); return v => { m.emissiveIntensity = v * 3; }; };
  const etiquettes = (g, l, h, y, L, taille = 52, coul = "#f2f4f0") => { const E = 80, tx = toile(Math.round(l * E), Math.round(h * E), (x, w, H) => { x.fillStyle = coul; x.textBaseline = "middle"; x.textAlign = "center"; for (const [t, px, pz, vert, al] of L) { let s = taille; x.save(); x.translate((px + l / 2) * E, (pz + h / 2) * E); if (vert) { x.rotate(-Math.PI / 2); x.textAlign = al || "center"; } x.font = `600 ${s}px Bahnschrift, sans-serif`; const mx = vert ? 130 : 9e9, W = x.measureText(t).width; if (W > mx) x.font = `600 ${s * mx / W}px Bahnschrift, sans-serif`; x.fillText(t, 0, 0); x.restore(); } }); tx.anisotropy = 16; const o = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); o.rotation.x = -Math.PI / 2; o.position.y = y; g.add(o); };
  function carte3d(g, c) {
    const K = CARTES[c.t]; let led;
    if (!K.fixe) {
      const y = 1.35, ec = (Z_RANG[K.rangs[1]] - Z_RANG[K.rangs[0]]) / 2; g.add(boite(K.L, .55, K.l, pcb(K.coul), 0, y, 0, .2));
      for (const s of [-1, 1]) { g.add(boite(K.n, .95, .95, M.noir, 0, .58, s * ec, .05)); for (let i = 0; i < K.n; i++) g.add(cyl(.12, 1.5, M.metal, i - (K.n - 1) / 2, -.1, s * ec, .12, 10), cyl(.3, .1, M.or, i - (K.n - 1) / 2, y + .3, s * ec, .3, 16)); }
      etiquettes(g, K.L, K.l, y + .3, K.br.map((b, i) => { const s = i < K.n ? -1 : 1; return [b.nom.replace("GPIO", ""), (i % K.n) - (K.n - 1) / 2, s * (ec - .5), true, s < 0 ? "right" : "left"]; }), K.l < 8 ? 40 : 50);
      const L2 = K.L / 2; g.add(boite(2.5, 1.1, 3.1, M.metal, -L2 + .8, y + .8, 0, .15));
      if (/esp|8266|mcu|d1mini/.test(c.t) && c.t !== "esp32c3") { const lm = c.t === "d1mini" ? 5.4 : 7; g.add(boite(lm, .3, 6, M.noirMat, L2 - lm / 2 + .1, y + .4, 0, .05), boite(lm - 2.2, .9, 5, M.metal, L2 - lm / 2 - .7, y + .8, 0, .1)); aPlat(g, c.t.startsWith("esp32") ? (c.t === "esp32s3" ? "ESP32-S3" : "ESP32") : "ESP8266", 4, 1.1, L2 - lm / 2 - .7, y + 1.27, 0, "#3b4042"); }
      else { g.add(boite(2.6, .45, 2.6, M.noir, c.t === "esp32c3" ? 0 : 1.2, y + .5, 0, .06)); if (/W/.test(c.v)) g.add(boite(3.6, .7, 3.2, M.metal, 6, y + .6, 0, .1)); if (c.t !== "esp32c3") aPlat(g, c.v.replace("Arduino ", ""), 3.2, .9, -3.2, y + .32, 0); }
      led = voyant(g, -L2 + (c.t === "esp32c3" ? 2.5 : 3), y + .4, -1, K.famille === "avr" ? 0xffa21a : K.famille === "pico" ? 0x36ff5a : 0x2d6bff);
    } else if (c.t === "uno") {
      const z = -23.6, X = 2.24; g.add(boite(27, .6, 21, pcb(0x0b6a78), X, -2.6, z, .3));
      const rail = (a, b, zz) => { const xs = POS_FIXE.u.slice(a, b).map(q => q.x), m = (Math.min(...xs) + Math.max(...xs)) / 2, l = Math.max(...xs) - Math.min(...xs) + 1; g.add(boite(l, 2.3, 1, M.noir, m, -1.15, zz, .06)); xs.forEach(x => g.add(boite(.42, .05, .42, mat(0x050505, 1), x, .01, zz, .01))); }; rail(0, 8, -33); rail(8, 14, -33); rail(14, 22, -14); rail(22, 32, -14);
      const G = new T.Group(); G.position.set(X, 0, z); g.add(G); etiquettes(G, 27, 21, -2.28, K.br.map((b, i) => [b.nom, POS_FIXE.u[i].x - X, (i < 14 ? -33 + 1.9 : -14 - 1.9) - z, true]), 50);
      g.add(boite(5.5, 4.2, 4.6, M.metal, X + 12.5, -.4, z + 5.5, .2), boite(5.2, 4.2, 3.6, M.noir, X + 12, -.4, z - 6.5, .4), boite(13.8, 1.3, 3, M.noir, X - 4, -1.4, z - 3.6, .1)); aPlat(g, "ATMEGA328P", 7, 1.2, X - 4, -.73, z - 3.6, "#b9bdbb"); aPlat(g, "ARDUINO UNO", 11, 1.7, X - 2, -2.27, z + 2.6);
      led = voyant(g, X + 5.4, -2.1, z + 5.8, 0xffa21a);
    } else {
      const zero = /Zero/.test(c.v), L = zero ? 25.6 : 33.5, l = zero ? 11.8 : 22, x = zero ? 0 : -3.95, z = -13.1 - l / 2; g.add(boite(L, .55, l, pcb(0x1e7a3c), x, -1.9, z, .8), boite(20.2, 1, 2.1, M.noir, 0, -1.1, -14.5, .06));
      POS_FIXE.r.forEach(q => g.add(boite(.26, 1.8, .26, M.or, q.x, -.2, q.z, .03)));
      const G = new T.Group(); G.position.set(x, 0, z); g.add(G); etiquettes(G, L, l, -1.61, K.br.flatMap((b, i) => i % 2 ? [] : [[b.nom.replace("GPIO", ""), POS_FIXE.r[i].x - x, -16.7 - z, true]]).concat([["1", 10.4 - x, -15 - z], ["2", 10.4 - x, -14 - z], ["39", -10.6 - x, -15 - z], ["40", -10.6 - x, -14 - z]]), 50);
      g.add(boite(zero ? 4.6 : 5.6, .6, zero ? 4.6 : 5.6, zero ? M.noir : M.metal, zero ? -1 : 1, -1.35, z - (zero ? 1.6 : 1), .1)); aPlat(g, c.v.replace("Raspberry Pi ", "Pi "), 6.4, 1.4, zero ? 7 : 7.5, -1.6, z - (zero ? 3.4 : 5));
      if (!zero) { for (const [i, h] of [[0, 5.2], [1, 6], [2, 6]].entries()) g.add(boite(6.8, h[1], h[0] ? 5.2 : 6.2, M.metal, x - L / 2 + 2.9, -1.6 + h[1] / 2, z - 7 + i * 7, .15)); g.add(boite(4.8, .5, 3.6, M.noir, -4.5, -1.4, z + 1, .06)); }
      led = voyant(g, zero ? 11 : 11.4, -1.5, z + (zero ? 3 : 7.6), 0x36ff5a);
    }
    const inv = K.inv, base = K.led; led(0);
    g.userData.maj = e => { if (!e || !e.s.alim) return led(0); const b = base && e.s.puce.br[base]; if (!base) return led(.8); if (!b || b.m !== "out") return led(0); const v = b.duty ?? (b.hz ? .5 : b.v); led(inv ? 1 - v : v); };
  }
  const pattesLigne = (g, n, y = 1) => { g.add(boite(n, .9, .95, M.noir, 0, .5, 0, .05)); for (let i = 0; i < n; i++) g.add(cyl(.12, 1.9, M.metal, i - (n - 1) / 2, .05, 0, .12, 10)); };
  const debout = (g, l, h, coul) => { const o = boite(l, h, .5, pcb(coul), 0, .9 + h / 2, -.35, .1); g.add(o); return .9; };
  const marque = (g, t, y, z = -.09, s = 1) => { const n = PIECES[t].pins, w = n.length, E = 90, tx = toile(w * E, E, x => { x.fillStyle = "#eef1ee"; x.textAlign = "center"; x.textBaseline = "middle"; n.forEach((m, i) => { m = m.split(" (")[0]; let f = 40; x.font = `600 ${f}px Bahnschrift, sans-serif`; const W = x.measureText(m).width; if (W > 80) x.font = `600 ${f * 80 / W}px Bahnschrift, sans-serif`; x.fillText(m, (i + .5) * E, E / 2); }); }), o = new T.Mesh(new T.PlaneGeometry(w, 1), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); o.position.set(0, y, z); g.add(o); };
  const ecran3d = (l, h, W, H) => { const t = toile(W, H, () => { }), o = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: t })), x = t.image.getContext("2d"); let vu = null; return [o, (cle, f) => { if (cle === vu) return; vu = cle; f(x, W, H); t.needsUpdate = true; }]; };
  const lignesDe = (e, C, t) => { const k = e && e.s.ok && C.cartes.find(k => k.s.alim && !k.s.hs && k.s.puce.i2c(C, k, t).includes(e)); return k ? k.s.puce.ecran : null; };
  Object.assign(F, {
    hcsr04(g) { pattesLigne(g, 4); debout(g, 17.7, 7.9, 0x15508c); marque(g, "hcsr04", 1.6); for (const s of [-1, 1]) { const a = cyl(3.1, 4.6, M.metal, s * 5.1, 5.1, 2.2), b = cyl(2.5, .1, M.noirMat, s * 5.1, 5.1, 4.52); a.rotation.x = b.rotation.x = Math.PI / 2; g.add(a, b); } const t = texte("HC-SR04", 3.6, 1); t.position.set(0, 7.6, -.09); g.add(t); },
    dht(g, c) { pattesLigne(g, 3); const b = c.v === "DHT11"; debout(g, 6, 10.5, 0x1b1d20); marque(g, "dht", 1.6); g.add(boite(4.9, 7.2, 2.4, mat(b ? 0x2f7fd0 : 0xf1f0ea, .5), 0, 7, 1.1, .2)); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) g.add(boite(1, .5, .06, M.noirMat, -1.4 + j * 1.4, 5.4 + i * .85, 2.3, .02)); },
    bme280(g) { pattesLigne(g, 4); debout(g, 5.4, 4.6, 0x6a2c8e); marque(g, "bme280", 1.6); g.add(boite(1.1, 1.1, .4, M.metal, 0, 3.7, .05, .05)); const t = texte("BME280", 3, .8); t.position.set(0, 4.9, -.09); g.add(t); },
    pir(g) { pattesLigne(g, 3); debout(g, 12.6, 9.4, 0x1f7a42); marque(g, "pir", 1.6); const d = maille(new T.SphereGeometry(4.3, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf4f3ec, .35, 0, { transparent: true, opacity: .95 }), 0, 5.8, .4); d.rotation.x = Math.PI / 2; g.add(boite(9, 7.6, .8, M.blanc, 0, 5.8, .1, .1), d); const l = voyant(g, 5.3, 1.7, .1, 0xff3a22); g.userData.maj = e => l(e && e.s.ok && e.c.on ? 1 : 0); },
    sol(g) { pattesLigne(g, 3); const b = boite(9, 38.6 * .5, .5, pcb(0x17191b), 0, 0, 0, .3); g.add(boite(5.6, 4, .5, pcb(0x17191b), 0, 2.9, -.35, .15)); marque(g, "sol", 1.6); const t = texte(TR("SOL", "SOIL"), 3, 1); t.position.set(0, 3.6, -.09); g.add(t); g.remove(b); b.geometry.dispose(); },
    joy(g) { pattesLigne(g, 5); g.add(boite(10, .5, 13, pcb(0x1b1d20), 0, 1.4, -6.6, .2), boite(6.4, 3.4, 6.4, M.noirMat, 0, 3.2, -7, .5)); const p2 = new T.Group(); p2.position.set(0, 4.6, -7); p2.add(cyl(.8, 2.6, M.noir, 0, 1.2, 0), cyl(2.9, .9, M.noir, 0, 2.7, 0, 2.4)); g.add(p2); g.userData.anime = c => { if (!c) return; p2.rotation.z = -(c.k - .5) * .8; p2.rotation.x = -(c.k2 - .5) * .8; p2.position.y = c.on ? 4.2 : 4.6; }; },
    servo(g, c, P, n) { const X = 25, Z = -2 + n * 13, b = mat(0x2566c8, .35, 0, { transparent: true, opacity: .93 }); g.add(boite(9, 9, 4.8, b, X, 1.2, Z, .25), boite(12.8, .9, 4.8, b, X, 3.4, Z, .15), cyl(2.3, 1.4, b, X - 2, 6.3, Z)); const h = new T.Group(); h.position.set(X - 2, 7.4, Z); h.add(cyl(.9, .7, M.blanc, 0, 0, 0), boite(1.3, .4, 6, M.blanc, 0, .2, -2.4, .18)); g.add(h); P.forEach((p, i) => cable(g, [X - 4.6, Z - .9 + i * .9], p, [0x6b3f22, 0xd8281c, 0xee7414][i], i)); const r = a => { h.rotation.y = (a - 90) * Math.PI / 180; }; r(90); g.userData.maj = e => { if (e) r(e.s.angle ?? 90); }; },
    lcd(g, c, P, n) { const X = 0, Z = 20.5 + n * 15; g.add(boite(31.5, .6, 14.2, pcb(0x1f7a42), X, -2.4, Z, .3), boite(28, 2, 9.4, M.noir, X, -1.2, Z, .3)); const [o, m] = ecran3d(25.4, 6, 1024, 242); o.rotation.x = -Math.PI / 2; o.position.set(X, -.18, Z); g.add(o); const vide = () => m("", (x, w, h) => { x.fillStyle = "#1b2f63"; x.fillRect(0, 0, w, h); }); vide(); P.forEach((p, i) => cable(g, [X - 14 + i, Z - 6.6], p, [0x1c1d1f, 0xd8281c, 0x2358c9, 0xf0bd14][i], i));
      g.userData.maj = (e, C) => { if (!e || !e.s.ok) return vide(); const L = lignesDe(e, C, "lcd") || ["", ""]; m("|" + L[0] + "|" + L[1], (x, w, h) => { x.fillStyle = "#2a55e8"; x.fillRect(0, 0, w, h); x.font = "600 82px Consolas, monospace"; x.textBaseline = "middle"; x.textAlign = "center"; for (let l = 0; l < 2; l++) for (let i = 0; i < 16; i++) { x.fillStyle = "#2349cc"; x.fillRect(i * 64 + 3, l * 121 + 5, 58, 111); x.fillStyle = "#f3f7ff"; x.fillText(L[l][i] || "", i * 64 + 32, l * 121 + 62); } }); }; },
    relais(g) { pattesLigne(g, 6); g.add(boite(6.6, 11.4, .5, pcb(0x15508c), 0, 6.6, -.35, .1), boite(5.2, 6.2, 6, mat(0x2a63c9, .4), 0, 6.6, 2.9, .2)); marque(g, "relais", 1.6); const t = texte("5V 10A", 4, 1.1); t.position.set(0, 7, 5.92); g.add(t); const l = voyant(g, 2, 2.7, .05, 0xff3a22); g.userData.maj = e => l(e && e.s.actif ? 1 : 0); },
    pont(g) { pattesLigne(g, 6); debout(g, 6.8, 7, 0x1b1d20); marque(g, "pont", 1.6); g.add(boite(2, 1.6, .6, M.noir, 0, 3.6, .1, .05), boite(4, 2.4, 2.4, mat(0x1f8a4a, .5), 0, 6.3, .9, .1)); const t = texte("L9110S", 2.6, .7); t.position.set(0, 2.45, -.09); g.add(t); },
    buzzer(g, c, d) { g.add(cyl(2.35, 3.2, M.noir, 0, 2.1, 0), cyl(.45, .05, mat(0, 1), 0, 3.72, 0)); aPlat(g, "+", .9, .9, -1.4, 3.73, 0); pattesBas(g, d, 1.2, .6); g.userData.maj = e => { g.children[0].scale.setScalar(e && e.s.sonne ? 1 + Math.random() * .012 : 1); }; },
    oled(g) { pattesLigne(g, 4); debout(g, 10.8, 10.8, 0x17305e); marque(g, "oled", 1.5); g.add(boite(10.4, 6.4, .5, M.noir, 0, 6.4, .02, .05)); const [o, m] = ecran3d(9.2, 4.6, 512, 256); o.position.set(0, 6.6, .3); g.add(o); const vide = () => m("", (x, w, h) => { x.fillStyle = "#050607"; x.fillRect(0, 0, w, h); }); vide(); g.userData.maj = (e, C) => { const L = lignesDe(e, C, "oled"); if (!L) return vide(); m("|" + L.join("|"), (x, w, h) => { x.fillStyle = "#050607"; x.fillRect(0, 0, w, h); x.fillStyle = "#dff4ff"; x.font = "600 42px Consolas, monospace"; x.textBaseline = "middle"; L.forEach((t, i) => x.fillText(t, 8, 34 + i * 63, w - 16)); }); }; },
    neo(g) { pattesLigne(g, 4); g.add(boite(20.6, 4, .5, pcb(0x1b1d20), 0, 3.4, -.35, .1)); marque(g, "neo", 1.9); const ms = []; for (let i = 0; i < 8; i++) { const m = new T.MeshStandardMaterial({ color: 0xf2f2ee, emissive: 0, roughness: .4 }); ms.push(m); g.add(maille(new T.RoundedBoxGeometry(1.9, 1.9, .5, 2, .1), m, -8.75 + i * 2.5, 4, .1)); } const l = new T.PointLight(0xffffff, 0, 40, 1.7); l.position.set(0, 5, 5); g.add(l); g.userData.maj = e => { const k = e && e.s.rgb, on = k && k.some(Boolean); for (const m of ms) { if (on) m.emissive.setRGB(...k.map(v => (v / 255) ** 1.5)); m.emissiveIntensity = on ? 3 : 0; } if (on) l.color.setRGB(...k.map(v => v / 255)); l.intensity = on ? 90 : 0; }; }
  });
  function cable(g, [x, z], p, coul, i) {
    const s = Math.sign(p.x - x) || 1, h = 2.6 + i * .7; g.add(tube([V(x, 0, z), V(x + s * 1.2, .8, z), V((x * 2 + p.x) / 3, h, (z * 2 + p.z) / 3), V(p.x - s * 1.6, h * .8, p.z), V(p.x, .9, p.z), V(p.x, .1, p.z)], .25, mat(coul, .5), 70)); g.add(cyl(.12, .8, M.metal, p.x, -.2, p.z));
  }
  let _rond; function rond() { if (!_rond) _rond = toile(128, 128, x => { const d = x.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "#ffff"); d.addColorStop(.25, "#fff7"); d.addColorStop(1, "#fff0"); x.fillStyle = d; x.fillRect(0, 0, 128, 128); }); return _rond; }
  const codeCer = v => { let p = Math.round(v * 1e12), z = 0; while (p >= 100) { p = Math.round(p / 10); z++; } return p + "" + z; };

  function piece(c, n = 0) {
    const g = new T.Group(), P = c.p.map(posTrou);
    if (/^(fil|pile|moteur|servo|lcd)$/.test(c.t)) F[c.t](g, c, P, n);
    else if (CARTES[c.t]) { if (!CARTES[c.t].fixe) { const K = CARTES[c.t]; g.position.set(P[0].x + (K.n - 1) / 2, 0, (P[0].z + P.at(-1).z) / 2); } carte3d(g, c); }
    else if (P.length === 2) { const [a, b] = P; g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); F[c.t](g, c, Math.max(.01, Math.hypot(a.x - b.x, a.z - b.z))); }
    else { g.position.set(P.reduce((s, p) => s + p.x, 0) / P.length, 0, P.reduce((s, p) => s + p.z, 0) / P.length); F[c.t](g, c); }
    g.userData.id = c.id; return g;
  }
  function plaque3d() {
    const g = new T.Group(), L = 33, l = 21.4; g.add(boite(L, 3.3, l, mat(0xd6d5cc, .6), 0, -1.65, 0, .35));
    const E = 90, tx = toile(L * E, Math.round(l * E), (x, w, h) => {
      const X = u => (u + L / 2) * E, Y = v => (v + l / 2) * E; x.fillStyle = "#c4c3ba"; x.fillRect(0, Y(-.55), w, 1.1 * E); x.fillStyle = "#a9a89f"; x.fillRect(0, Y(-.55), w, .12 * E);
      for (const s of [-1, 1]) { x.fillStyle = "#d8281c"; x.fillRect(X(-15.2), Y(s * 10.1) - 4, 30.4 * E, 8); x.fillStyle = "#2358c9"; x.fillRect(X(-15.2), Y(s * 7.7) - 4, 30.4 * E, 8); x.fillStyle = "#cfcec5"; x.fillRect(0, Y(s * 6.95) - 3, w, 6); }
      x.textAlign = "center"; x.textBaseline = "middle";
      for (const [r, z] of Object.entries(Z_RANG)) {
        const al = r.length === 2; x.font = `600 ${al ? 74 : 60}px Bahnschrift, sans-serif`; x.fillStyle = !al ? "#6e6d66" : r[0] === "+" ? "#d8281c" : "#2358c9"; for (const s of [-1, 1]) x.fillText(r[0] === "-" ? "−" : r[0], X(s * 15.75), Y(z));
        for (let c = 1; c <= 30; c++) { const cx = X(c - 15.5), cy = Y(z); x.fillStyle = "#e6e5de"; x.fillRect(cx - 24, cy - 24, 48, 48); x.fillStyle = "#b7b6ac"; x.fillRect(cx - 24, cy - 24, 48, 7); x.fillStyle = "#1c1c1b"; x.fillRect(cx - 17, cy - 17, 34, 34); }
      }
      x.fillStyle = "#6e6d66"; x.font = "600 46px Bahnschrift, sans-serif"; for (let c = 1; c <= 30; c++) if (c === 1 || c % 5 === 0) for (const z of [-6.35, 6.35]) x.fillText(c, X(c - 15.5), Y(z));
    });
    tx.anisotropy = 16; const f = new T.Mesh(new T.PlaneGeometry(L - .7, l - .7), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -1 }));
    tx.repeat.set((L - .7) / L, (l - .7) / l); tx.offset.set(.35 / L, .35 / l); f.rotation.x = -Math.PI / 2; f.position.y = .012; f.receiveShadow = true; g.add(f); return g;
  }
  function tapis() {
    const t = toile(1024, 1024, x => { x.fillStyle = "#22302e"; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i <= 10; i++) { x.strokeStyle = i % 5 ? "#2b3c39" : "#3a514c"; x.lineWidth = i % 5 ? 3 : 5; x.beginPath(); x.moveTo(i * 102.4, 0); x.lineTo(i * 102.4, 1024); x.moveTo(0, i * 102.4); x.lineTo(1024, i * 102.4); x.stroke(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12, 12); const o = new T.Mesh(new T.CircleGeometry(230, 64), new T.MeshStandardMaterial({ map: t, roughness: .85 })); o.rotation.x = -Math.PI / 2; o.position.y = -3.31; o.receiveShadow = true; return o;
  }
  function liberer(g) { g.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (!partages.has(m)) { if (m.map && m.map !== _rond) m.map.dispose(); m.dispose(); } if (o.isLight) o.dispose(); }); }
  return { piece, plaque3d, tapis, liberer, rond };
}
