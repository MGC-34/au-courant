/* Cartes à microcontrôleur, modules, programme par blocs et code généré.
   Broche : "nom" ou "nom/numéro dans le code", puis ses capacités.
   G masse, 3 sortie 3,3 V, 5 rail 5 V (USB), V entrée d'alimentation, x sans usage ici, =nom même broche qu'une autre ;
   d entrée-sortie, i entrée seule, p PWM, a analogique, ! démarrage ou USB (à éviter), F mémoire interne (interdite). */
const lireBroches = t => t.trim().split(/\s+/).map(m => { const [n, k = "x"] = m.split(":"), [nom, num] = n.split("/"); return { nom, num: num || nom.replace(/^(GPIO|GP|D)(?=\d)/, ""), k }; });
const envers = t => t.trim().split(/\s+/).reverse().join(" ");
const CARTES = {
  uno: { nom: "Arduino Uno R3", fixe: "u", lang: "c", famille: "avr", vio: 5, conseil: .02, sda: "A4", scl: "A5", led: "D13", vin: [6.5, 20], inv: false,
    b: "NC:x IOREF:x RESET:x 3V3:3 5V:5 GND:G GND:G VIN:V A0/A0:da A1/A1:da A2/A2:da A3/A3:da A4/A4:da A5/A5:da D0:d! D1:d! D2:d D3:dp D4:d D5:dp D6:dp D7:d D8:d D9:dp D10:dp D11:dp D12:d D13:d GND:G AREF:x SDA:=A4 SCL:=A5" },
  nano: { nom: "Arduino Nano", rangs: "cg", n: 15, L: 17.7, l: 7.1, coul: 0x15508c, lang: "c", famille: "avr", vio: 5, conseil: .02, sda: "A4", scl: "A5", led: "D13", vin: [6.5, 20], inv: false,
    b: "D12:d D11:dp D10:dp D9:dp D8:d D7:d D6:dp D5:dp D4:d D3:dp D2:d GND:G RST:x RX/0:d! TX/1:d! " + "D13:d 3V3:3 AREF:x A0/A0:da A1/A1:da A2/A2:da A3/A3:da A4/A4:da A5/A5:da A6/A6:a A7/A7:a 5V:5 RST:x GND:G VIN:V" },
  esp32: { nom: "ESP32 DevKit V1", rangs: "bi", n: 15, L: 20.3, l: 10.2, coul: 0x1b1d20, lang: "c", famille: "esp32", vio: 3.3, conseil: .02, sda: "D21", scl: "D22", led: "D2", inv: false,
    b: envers("EN:x VP/36:ia VN/39:ia D34:ia D35:ia D32:dpa D33:dpa D25:dpa D26:dpa D27:dpa D14:dpa D12:dpa! D13:dpa GND:G VIN:5") + " " + envers("D23:dp D22:dp TX0/1:d! RX0/3:d! D21:dp D19:dp D18:dp D5:dp! TX2/17:dp RX2/16:dp D4:dpa D2:dpa! D15:dpa! GND:G 3V3:3") },
  esp32s3: { nom: "ESP32-S3 DevKitC-1", rangs: "bi", n: 22, L: 27.6, l: 10.2, coul: 0x1b1d20, lang: "c", famille: "esp32", vio: 3.3, conseil: .02, sda: "GPIO8", scl: "GPIO9", led: null,
    b: envers("3V3:3 3V3:3 RST:x GPIO4:dpa GPIO5:dpa GPIO6:dpa GPIO7:dpa GPIO15:dpa GPIO16:dpa GPIO17:dpa GPIO18:dpa GPIO8:dpa GPIO3:dpa! GPIO46:dp! GPIO9:dpa GPIO10:dpa GPIO11:dpa GPIO12:dpa GPIO13:dpa GPIO14:dpa 5V:5 GND:G") + " " + envers("GND:G TX/43:d! RX/44:d! GPIO1:dpa GPIO2:dpa GPIO42:dp GPIO41:dp GPIO40:dp GPIO39:dp GPIO38:dp GPIO37:dp! GPIO36:dp! GPIO35:dp! GPIO0:dp! GPIO45:dp! GPIO48:dp GPIO47:dp GPIO21:dp GPIO20:d! GPIO19:d! GND:G GND:G") },
  esp32c3: { nom: "ESP32-C3 SuperMini", rangs: "cg", n: 8, L: 8.9, l: 7.1, coul: 0x1b1d20, lang: "c", famille: "esp32", vio: 3.3, conseil: .02, sda: "GPIO8", scl: "GPIO9", led: "GPIO8", inv: true,
    b: "5V:5 GND:G 3V3:3 GPIO4:dpa GPIO3:dpa GPIO2:dpa! GPIO1:dpa GPIO0:dpa " + "GPIO5:dp GPIO6:dp GPIO7:dp GPIO8:dp! GPIO9:dp! GPIO10:dp GPIO20:d GPIO21:d" },
  nodemcu: { nom: "ESP8266 NodeMCU", rangs: "bi", n: 15, L: 19.1, l: 10.2, coul: 0x1b1d20, lang: "c", famille: "esp8266", vio: 3.3, conseil: .012, sda: "D2", scl: "D1", led: "D4", inv: true,
    b: envers("A0/A0:a RSV:x RSV:x SD3:F SD2:F SD1:F CMD:F SD0:F CLK:F GND:G 3V3:3 EN:x RST:x GND:G VIN:5") + " " + envers("D0/D0:d D1/D1:dp D2/D2:dp D3/D3:dp! D4/D4:dp! 3V3:3 GND:G D5/D5:dp D6/D6:dp D7/D7:dp D8/D8:dp! RX/3:d! TX/1:d! GND:G 3V3:3") },
  d1mini: { nom: "D1 mini (ESP8266)", rangs: "bi", n: 8, L: 13.5, l: 10.2, coul: 0x1d4f8f, lang: "c", famille: "esp8266", vio: 3.3, conseil: .012, sda: "D2", scl: "D1", led: "D4", inv: true,
    b: envers("RST:x A0/A0:a D0/D0:d D5/D5:dp D6/D6:dp D7/D7:dp D8/D8:dp! 3V3:3") + " " + envers("TX/1:d! RX/3:d! D1/D1:dp D2/D2:dp D3/D3:dp! D4/D4:dp! GND:G 5V:5") },
  pico: { nom: "Raspberry Pi Pico", vals: ["Pico", "Pico W", "Pico 2", "Pico 2 W"], rangs: "ch", n: 20, L: 20.1, l: 8.27, coul: 0x1f6f3d, lang: "mp", famille: "pico", vio: 3.3, conseil: .012, sda: "GP4", scl: "GP5", led: "LED", vin: [1.9, 5.5], inv: false,
    b: "VBUS:5 VSYS:V GND:G 3V3_EN:x 3V3:3 VREF:x GP28:dpa GND:G GP27:dpa GP26:dpa RUN:x GP22:dp GND:G GP21:dp GP20:dp GP19:dp GP18:dp GND:G GP17:dp GP16:dp " + "GP0:dp GP1:dp GND:G GP2:dp GP3:dp GP4:dp GP5:dp GND:G GP6:dp GP7:dp GP8:dp GP9:dp GND:G GP10:dp GP11:dp GP12:dp GP13:dp GND:G GP14:dp GP15:dp" },
  rpi: { nom: "Raspberry Pi", vals: ["Raspberry Pi 5", "Raspberry Pi 4 B", "Raspberry Pi 3 B+", "Raspberry Pi Zero 2 W"], fixe: "r", lang: "py", famille: "pi", vio: 3.3, conseil: .016, sda: "GPIO2", scl: "GPIO3", led: null,
    b: "3V3:3 5V:5 GPIO2:dp 5V:5 GPIO3:dp GND:G GPIO4:dp GPIO14:d! GND:G GPIO15:d! GPIO17:dp GPIO18:dp GPIO27:dp GND:G GPIO22:dp GPIO23:dp 3V3:3 GPIO24:dp GPIO10:dp GND:G GPIO9:dp GPIO25:dp GPIO11:dp GPIO8:dp GND:G GPIO7:dp GPIO0:d! GPIO1:d! GPIO5:dp GND:G GPIO6:dp GPIO12:dp GPIO13:dp GND:G GPIO19:dp GPIO16:dp GPIO26:dp GPIO20:dp GND:G GPIO21:dp" }
};
const estCarte = t => Object.hasOwn(CARTES, t);
for (const K of Object.values(CARTES)) { K.br = lireBroches(K.b); K.io = K.br.filter(b => /[dia]/.test(b.k) && !/^[=F]/.test(b.k)); if (K.led === "LED") K.io = [{ nom: "LED", num: "LED", k: "d", interne: true }, ...K.io]; }
const brocheDe = (t, nom) => CARTES[t].io.find(b => b.nom === nom);

/* ---------- Positions des cartes posées à côté de la plaque ---------- */
const POS_FIXE = { u: [], r: [] };
{
  const X = [27.94, 30.48, 33.02, 35.56, 38.1, 40.64, 43.18, 45.72, 50.8, 53.34, 55.88, 58.42, 60.96, 63.5]; for (let d = 0; d < 8; d++) X.push(63.5 - d * 2.54); for (let d = 8; d < 14; d++) X.push(41.656 - (d - 8) * 2.54); X.push(26.416, 23.876, 21.336, 18.796);
  POS_FIXE.u = X.map((x, i) => ({ x: -(x - 40) / 2.54, z: i < 14 ? -33 : -14 }));
  for (let i = 0; i < 40; i++) POS_FIXE.r.push({ x: 9.5 - (i >> 1), z: i % 2 ? -14 : -15 });
}

/* ---------- Ajout au catalogue ---------- */
const PROG_DEPART = t => { const b = CARTES[t].led || (t === "rpi" ? "GPIO17" : "GPIO4"); return [{ o: "on", b }, { o: "att", n: 500 }, { o: "off", b }, { o: "att", n: 500 }]; };
for (const [t, K] of Object.entries(CARTES)) PIECES[t] = {
  nom: K.nom, genre: "carte", pins: K.br.map(b => b.nom), def: { v: K.vals ? K.vals[0] : K.nom, on: true }, vals: K.vals, fmt: v => v,
  forme: K.fixe ? () => K.br.map((_, i) => K.fixe + (i + 1)) : h => { const s = trouLu(h); return s && s[0].length === 1 && s[1] + K.n <= 31 ? [...K.rangs].flatMap(r => Array.from({ length: K.n }, (_, i) => r + (s[1] + i))) : null; },
  aide: K.fixe ? "" : TR(`Clique la colonne de gauche : la carte occupe ${K.n} colonnes, prise USB à gauche.`, `Click the leftmost column: the board takes up ${K.n} columns, USB port on the left.`)
};
/* alim : indices de + et −, minimum pour fonctionner, maximum, courant au repos */
const MODULES = {
  hcsr04: { nom: TR("Distance HC-SR04", "HC-SR04 distance"), pins: ["VCC", "TRIG", "ECHO", "GND"], def: { v: "HC-SR04", k: .15 }, alim: [0, 3, 4.5, 5.6, .015], note: TR("Alimentation 5 V. Sa sortie ECHO monte à 5 V : avec une carte 3,3 V, passe par un diviseur (1 kΩ et 2,2 kΩ).", "5 V supply. Its ECHO output rises to 5 V: with a 3.3 V board, use a divider (1 kΩ and 2.2 kΩ)."), reg: [["k", TR("Obstacle à", "Obstacle at"), 2, 400, 1, " cm"]] },
  dht: { nom: TR("Température DHT", "DHT temperature"), pins: ["+", "OUT", "−"], def: { v: "DHT22", k: .5, k2: .5 }, vals: ["DHT22", "DHT11"], fmt: v => v, alim: [0, 2, 3, 5.6, .0015], note: TR("Version sur petit circuit, à 3 pattes. L'ordre change selon les fabricants : lis le marquage.", "Version on a small board, with 3 pins. The order varies by manufacturer: read the markings."), reg: [["k", TR("Température", "Temperature"), 0, 50, .5, " °C"], ["k2", TR("Humidité", "Humidity"), 0, 100, 1, PC]] },
  bme280: { nom: "BME280", pins: ["VIN", "GND", "SCL", "SDA"], def: { v: "BME280", k: .5, k2: .6 }, alim: [0, 1, 3, 5.6, .001], note: TR("Prends un modèle avec régulateur (3 à 5 V). Certains modules n'acceptent que 3,3 V.", "Choose one with a regulator (3 to 5 V). Some modules only accept 3.3 V."), reg: [["k", TR("Température", "Temperature"), 0, 50, .5, " °C"], ["k2", TR("Pression", "Pressure"), 950, 1050, 1, " hPa"]] },
  pir: { nom: TR("Mouvement PIR", "PIR motion"), pins: ["VCC", "OUT", "GND"], def: { v: "HC-SR501", on: false }, alim: [0, 2, 4.5, 20, .001], note: TR("Alimentation 5 V, sortie à 3,3 V. En vrai, laisse-lui une minute pour se stabiliser.", "5 V supply, 3.3 V output. In real life, give it a minute to settle."), inter: [TR("Bouger devant", "Move in front"), TR("Ne plus bouger", "Stop moving")] },
  sol: { nom: TR("Humidité du sol", "Soil moisture"), pins: ["GND", "VCC", "AOUT"], def: { v: TR("capacitif", "capacitive"), k: .3 }, alim: [1, 0, 3.1, 5.6, .005], note: TR("Plus la terre est humide, plus la tension baisse.", "The wetter the soil, the lower the voltage."), reg: [["k", TR("Humidité de la terre", "Soil moisture"), 0, 100, 1, PC]] },
  joy: { nom: "Joystick", pins: ["GND", "+5V", "VRx", "VRy", "SW"], def: { v: "KY-023", k: .5, k2: .5, on: false }, note: TR("Avec une carte 3,3 V, alimente-le en 3,3 V malgré le marquage +5V.", "With a 3.3 V board, power it from 3.3 V despite the +5V marking."), reg: [["k", TR("Gauche-droite", "Left-right"), 0, 100, 1, PC], ["k2", TR("Haut-bas", "Up-down"), 0, 100, 1, PC]], inter: [TR("Appuyer dessus", "Press it"), TR("Relâcher", "Release")] },
  servo: { nom: "Servo SG90", cable: true, pins: [TR("marron (−)", "brown (−)"), TR("rouge (+5 V)", "red (+5 V)"), TR("orange (signal)", "orange (signal)")], def: { v: "SG90" }, alim: [1, 0, 4, 6.5, .01], note: TR("Pour plusieurs servos, prévois une alimentation 5 V à part, avec la masse en commun.", "For several servos, use a separate 5 V supply with a shared ground.") },
  relais: { nom: TR("Relais", "Relay"), pins: ["VCC", "GND", "IN", "NC", "COM", "NO"], def: { v: "5 V" }, alim: [0, 1, 4.2, 6, .003], note: TR("Modèle actif à l'état haut. NC, COM et NO sont des bornes à vis : relie-les avec des fils. Reste en basse tension, jamais sur le secteur.", "Active-high version. NC, COM and NO are screw terminals: connect them with wires. Stay at low voltage, never mains power.") },
  pont: { nom: TR("Pilote moteur L9110S", "L9110S motor driver"), pins: ["VCC", "GND", "IA", "IB", "OA", "OB"], def: { v: "L9110S" }, alim: [0, 1, 2.5, 12.5, .001], note: TR("Le moteur va sur OA et OB, des bornes à vis. IA fait tourner dans un sens, IB dans l'autre.", "The motor goes on OA and OB, which are screw terminals. IA turns it one way, IB the other.") },
  buzzer: { nom: TR("Buzzer actif", "Active buzzer"), pins: [TR("+ (patte longue)", "+ (long lead)"), "−"], def: { v: "5 V" }, libre: true },
  oled: { nom: TR("Écran OLED", "OLED display"), pins: ["GND", "VCC", "SCL", "SDA"], def: { v: "0,96\" I²C" }, alim: [1, 0, 3, 5.6, .015], note: TR("SSD1306, 128 × 64. Vérifie l'ordre de GND et VCC : il change d'un modèle à l'autre.", "SSD1306, 128 × 64. Check the order of GND and VCC: it differs between models.") },
  lcd: { nom: TR("Écran LCD 16×2", "16×2 LCD"), cable: true, pins: ["GND", "VCC", "SDA", "SCL"], def: { v: "I²C" }, alim: [1, 0, 4.5, 5.6, .025], note: TR("Alimentation 5 V. Avec une carte 3,3 V, ajoute un convertisseur de niveau sur SDA et SCL.", "5 V supply. With a 3.3 V board, add a level shifter on SDA and SCL.") },
  neo: { nom: TR("Barrette 8 LED RGB", "8 RGB LED stick"), pins: ["GND", "DIN", "VCC", "GND"], def: { v: "WS2812B" }, alim: [2, 0, 3.7, 5.6, .008], note: TR("Alimentation 5 V. En vrai, ajoute 330 Ω sur DIN.", "5 V supply. In real life, add 330 Ω on DIN.") }
};
for (const [t, M] of Object.entries(MODULES)) PIECES[t] = { ...M, genre: "module", forme: M.libre ? undefined : h => ligne(h, M.pins.length) };
const estModule = t => Object.hasOwn(MODULES, t);
const reglage = (c, i = 0) => { const [cle, , min, max] = PIECES[c.t].reg[i]; return min + (max - min) * c[cle]; };

/* ---------- Programme par blocs ---------- */
const COUL_RGB = { rouge: [TR("rouge", "red"), 255, 0, 0], orange: ["orange", 255, 90, 0], jaune: [TR("jaune", "yellow"), 255, 180, 0], vert: [TR("vert", "green"), 0, 255, 0], bleu: [TR("bleu", "blue"), 0, 0, 255], violet: [TR("violet", "purple"), 160, 0, 255], blanc: [TR("blanc", "white"), 160, 160, 160], eteint: [TR("éteint", "off"), 0, 0, 0] };
/* source : [nom, capacité de broche, oui/non ?, unité, nombre de broches] */
const SOURCES = {
  btn: [TR("bouton (vers GND)", "button (to GND)"), "d", true, "", 1], num: [TR("entrée", "input"), "n", true, "", 1], ana: [TR("tension analogique", "analog voltage"), "a", false, " %", 1], dist: [TR("distance HC-SR04", "HC-SR04 distance"), "d", false, " cm", 2],
  temp: [TR("température DHT", "DHT temperature"), "d", false, " °C", 1], hum: [TR("humidité DHT", "DHT humidity"), "d", false, " %", 1], bt: [TR("température BME280", "BME280 temperature"), "", false, " °C", 0], bp: [TR("pression BME280", "BME280 pressure"), "", false, " hPa", 0]
};
/* bloc : [nom, champs] ; champ : b broche de sortie, n nombre [min, max], c couleur, s source */
const BLOCS = {
  on: [TR("Allumer", "Turn on"), { b: "s" }], off: [TR("Éteindre", "Turn off"), { b: "s" }], pwm: [TR("Puissance", "Power level"), { b: "p", n: [0, 100, 50, " %"] }], suit: [TR("Faire suivre", "Make follow"), { b: "p", c: ["pwm", "servo"], e: "a" }],
  servo: [TR("Tourner le servo", "Turn the servo"), { b: "p", n: [0, 180, 90, "°"] }], son: [TR("Jouer une note", "Play a note"), { b: "p", n: [0, 5000, 440, " Hz"] }], rgb: [TR("Couleur des LED RGB", "RGB LED color"), { b: "d", c: Object.keys(COUL_RGB) }],
  txt: [TR("Afficher", "Display"), { n: [1, 4, 1, ""], m: true, s: "?" }], att: [TR("Attendre", "Wait"), { n: [1, 600000, 500, " ms"] }], si: [TR("Si", "If"), { s: true }], sinon: [TR("Sinon", "Else"), {}], rep: [TR("Répéter", "Repeat"), { n: [1, 1000, 3, TR(" fois", " times")] }], fin: [TR("Fin", "End"), {}]
};
const broches = (t, cap) => { const K = CARTES[t]; return K.io.filter(b => cap === "s" ? /d/.test(b.k) : cap === "n" ? /[di]/.test(b.k) && !b.interne : cap === "d" ? /d/.test(b.k) && !b.interne : b.k.includes(cap)); };
const sources = t => Object.keys(SOURCES).filter(s => !SOURCES[s][1] || broches(t, SOURCES[s][1]).length);
const blocsDe = t => Object.keys(BLOCS).filter(o => !(o === "rgb" && t === "rpi") && !(o === "suit" && !broches(t, "a").length));
function liens(prog) {
  const L = [], pile = [];
  for (const [i, x] of prog.entries()) {
    if (x.o === "si" || x.o === "rep") pile.push(i);
    else if (x.o === "sinon") { const d = pile.at(-1); if (d === undefined || prog[d].o !== "si" || L[d]) return null; L[d] = { sinon: i }; }
    else if (x.o === "fin") { const d = pile.pop(); if (d === undefined) return null; L[d] = { ...L[d], fin: i }; L[i] = { debut: d }; if (L[d].sinon) L[L[d].sinon] = { fin: i }; }
  }
  return pile.length ? null : L;
}
function sourceValide(x, t) {
  if (!Object.hasOwn(SOURCES, x.s) || !sources(t).includes(x.s)) return false;
  const [, cap, , , nb] = SOURCES[x.s], ok = n => broches(t, cap).some(b => b.nom === n);
  return (nb < 1 || ok(x.e)) && (nb < 2 || (ok(x.f) && x.e !== x.f));
}
function blocValide(x, t) {
  if (!obj(x) || typeof x.o !== "string" || !Object.hasOwn(BLOCS, x.o) || !blocsDe(t).includes(x.o)) return false;
  const D = BLOCS[x.o][1];
  return (!D.b || broches(t, D.b).some(b => b.nom === x.b)) && (!D.n || (Number.isFinite(x.n) && x.n >= D.n[0] && x.n <= D.n[1])) && (!D.c || D.c.includes(x.c)) && (!D.e || broches(t, D.e).some(b => b.nom === x.e))
    && (!D.m || (typeof x.m === "string" && x.m.length <= 21 && !/[\u0000-\u001f\u2028\u2029]/.test(x.m))) && (!D.s || (D.s === "?" && x.s === "") || sourceValide(x, t)) && (x.o !== "si" || ((x.q === ">" || x.q === "<") && Number.isFinite(x.n) && Math.abs(x.n) <= 1e5));
}
const progValide = (p, t) => Array.isArray(p) && p.length <= 200 && p.every(x => blocValide(x, t)) && !!liens(p);
const nettoyerProg = p => p.map(x => { const D = BLOCS[x.o][1], r = { o: x.o }; if (D.b) r.b = x.b; if (D.n || x.o === "si") r.n = x.n; if (D.c) r.c = x.c; if (D.e) r.e = x.e; if (D.m) r.m = x.m; if (D.s) { r.s = x.s; if (x.s && SOURCES[x.s][4] > 0) r.e = x.e; if (x.s && SOURCES[x.s][4] > 1) r.f = x.f; } if (x.o === "si") r.q = x.q; return r; });
function blocNeuf(o, t) {
  const D = BLOCS[o][1], r = { o }, pris = cap => (broches(t, cap).find(b => !/!/.test(b.k)) || broches(t, cap)[0]).nom;
  if (D.b) r.b = pris(D.b); if (D.n) r.n = D.n[2]; if (D.c) r.c = D.c[0]; if (D.e) r.e = pris(D.e); if (D.m) { r.m = TR("Bonjour", "Hello"); r.s = ""; }
  if (o === "si") Object.assign(r, { s: "btn", e: pris("d"), q: ">", n: 0 }); return r;
}
function changerSource(x, t, s) {
  x.s = s; delete x.e; delete x.f; if (!s) return; const [, cap, bin, , nb] = SOURCES[s], L = nb ? broches(t, cap).filter(b => !/!/.test(b.k)) : [];
  if (nb > 0) x.e = (L[0] || broches(t, cap)[0]).nom; if (nb > 1) x.f = L[1].nom; if (x.o === "si") { x.q = bin ? ">" : "<"; x.n = bin ? 0 : { ana: 50, dist: 20, bp: 1000 }[s] ?? 25; }
}

/* ---------- Exécution : une puce par carte ---------- */
const PWM_HZ = 100;
class Puce {
  constructor(c) { this.cle = JSON.stringify(c.prog); this.c = c; this.prog = c.prog; this.K = CARTES[c.t]; this.L = liens(c.prog) || []; this.raz(); }
  raz() {
    this.t = 0; this.pc = 0; this.dodo = .02; this.tours = {}; this.con = []; this.ecran = ["", "", "", ""]; this.attend = null; this.br = {}; this.rgb = {};
    for (const x of this.prog) { if (x.b) this.br[x.b] = { m: "out", v: 0 }; if (x.s === "dist") { this.br[x.e] = { m: "out", v: 0 }; this.br[x.f] ??= { m: "in" }; } else if (x.e) this.br[x.e] ??= { m: x.s === "btn" || x.s === "temp" || x.s === "hum" ? "pu" : "in" }; }
  }
  /* niveau instantané d'une sortie */
  niveau(b) { if (b.hz) return (this.t * b.hz) % 1 < .5 ? 1 : 0; if (b.duty !== undefined) return (this.t * PWM_HZ) % 1 < b.duty - 1e-6 ? 1 : 0; return b.v; }
  noeud(e, nom) { const i = this.K.br.findIndex(b => b.nom === nom && !/^[G35Vx]/.test(b.k)); return i < 0 ? null : e.n[i]; }
  tension(circ, e, nom) { const n = this.noeud(e, nom); return n == null ? null : circ.v(n) - circ.v(e.gi); }
  haut(circ, e, nom) { const b = this.br[nom], u = this.tension(circ, e, nom); return u === null ? (b && b.m === "pu" ? 1 : 0) : u > this.K.vio * .55 ? 1 : 0; }
  module(circ, e, t, i, nom) { const n = this.noeud(e, nom); return n == null ? undefined : circ.el.find(m => m.c.t === t && m.s.ok && !m.s.hs && m.n[i] === n); }
  i2c(circ, e, t) { const [a, d] = t === "lcd" ? [3, 2] : [2, 3], cl = this.noeud(e, this.K.scl), da = this.noeud(e, this.K.sda); return cl == null || da == null ? [] : circ.el.filter(m => m.c.t === t && m.s.ok && !m.s.hs && m.n[a] === cl && m.n[d] === da); }
  /* undefined : mesure en cours, à relire au prochain pas */
  lire(circ, e, x) {
    switch (x.s) {
      case "btn": return this.haut(circ, e, x.e) ? 0 : 1;
      case "num": return this.haut(circ, e, x.e);
      case "ana": { const u = this.tension(circ, e, x.e); return u === null ? 0 : Math.round(Math.max(0, Math.min(1, u / this.K.vio)) * 100); }
      case "dist": {
        if (!this.attend) { const m = this.module(circ, e, "hcsr04", 1, x.e); if (m) m.s.echo = 6; this.attend = { m, n: 4 }; }
        if (this.attend.n-- > 0) return undefined; const m = this.attend.m; this.attend = null; return m && this.haut(circ, e, x.f) ? Math.round(reglage(m.c)) : 999;
      }
      case "temp": case "hum": { const m = this.module(circ, e, "dht", 1, x.e); return m ? +reglage(m.c, x.s === "hum" ? 1 : 0).toFixed(m.c.v === "DHT11" ? 0 : 1) : NaN; }
      default: { const m = this.i2c(circ, e, "bme280")[0]; return m ? +reglage(m.c, x.s === "bp" ? 1 : 0).toFixed(1) : NaN; }
    }
  }
  avancer(circ, e, dt) {
    this.t += dt; if (this.t < this.dodo) return;
    for (let k = 0; k < 300; k++) {
      if (this.pc >= this.prog.length) { this.pc = 0; this.dodo = this.t + .002; return; }
      const x = this.prog[this.pc], b = x.b && this.br[x.b], out = o => { delete b.duty; delete b.hz; delete b.angle; Object.assign(b, o); };
      switch (x.o) {
        case "on": out({ v: 1 }); break;
        case "off": out({ v: 0 }); break;
        case "pwm": out({ duty: x.n / 100, v: 0 }); break;
        case "servo": out({ angle: x.n, v: 0 }); break;
        case "son": out(x.n ? { hz: x.n, v: 0 } : { v: 0 }); break;
        case "suit": { const v = this.lire(circ, e, { s: "ana", e: x.e }); out(x.c === "servo" ? { angle: v * 1.8, v: 0 } : { duty: v / 100, v: 0 }); break; }
        case "rgb": out({ v: 0 }); b.rgb = COUL_RGB[x.c].slice(1); break;
        case "txt": { let v = ""; if (x.s) { v = this.lire(circ, e, x); if (v === undefined) return; v = SOURCES[x.s][2] ? v : Number.isNaN(v) ? "?" : nb(v) + SOURCES[x.s][3]; } const l = (x.m + (x.m && v !== "" ? " " : "") + v); this.ecran[x.n - 1] = l; if (this.con.at(-1) !== l) { this.con.push(l); if (this.con.length > 6) this.con.shift(); } break; }
        case "att": this.dodo = this.t + x.n / 1000; this.pc++; return;
        case "si": { const v = this.lire(circ, e, x); if (v === undefined) return; if (!(x.q === ">" ? v > x.n : v < x.n)) { const l = this.L[this.pc]; this.pc = l.sinon ?? l.fin; } break; }
        case "sinon": this.pc = this.L[this.pc].fin; break;
        case "rep": this.tours[this.pc] = x.n; break;
        case "fin": { const d = this.L[this.pc].debut; if (this.prog[d].o === "rep" && --this.tours[d] > 0) this.pc = d; }
      }
      this.pc++;
    }
    this.dodo = this.t + .002;
  }
}

/* ---------- Électricité des cartes et modules (appelé par circuit.js) ---------- */
const R_SORTIE = 30;
function source(C, n, g, v, r) { if (n == null) return; C.G(n, g, 1 / r); C.I(g, n, v / r); }
function poserPlus(C, e) {
  const { c, n, s } = e, on = i => n[i] != null;
  if (estCarte(c.t)) {
    const K = CARTES[c.t], g = e.gi, p = s.puce;
    K.br.forEach((b, i) => {
      if (!on(i)) return; const k = b.k;
      if (k === "G") C.G(n[i], g, 200); else if (k === "5") { if (c.on) source(C, n[i], g, 5, .2); else if (s.reg5) source(C, n[i], g, s.reg5, .5); else C.G(n[i], g, 1 / 120); } else if (k === "V") C.G(n[i], g, c.on ? 1e-6 : 1 / 200); else if (k === "3") { if (s.alim) source(C, n[i], g, 3.3, .3); }
      else if (k[0] === "=") { const j = K.br.findIndex(x => x.nom === k.slice(1)); if (on(j)) C.G(n[i], n[j], 100); else brocheIO(C, e, i, k.slice(1), K, p); }
      else if (k !== "x") brocheIO(C, e, i, b.nom, K, p);
    });
    return;
  }
  const M = MODULES[c.t], V = (a, b) => C.v(n[a]) - C.v(n[b]);
  if (M.alim) { const [p, m, , , i] = M.alim; let I = i; if (c.t === "servo" && s.bouge) I = .18; if (c.t === "relais" && s.actif) I = .07; if (c.t === "neo" && s.rgb) I += s.rgb.reduce((a, x) => a + x, 0) / 255 * .012 * 8; C.G(n[p], n[m], I / 5); }
  switch (c.t) {
    case "hcsr04": source(C, n[2], n[3], s.ok && s.echo > 0 ? V(0, 3) : 0, 500); C.G(n[1], n[3], 1e-5); break;
    case "pir": source(C, n[1], n[2], s.ok && c.on ? 3.3 : 0, 1000); break;
    case "sol": source(C, n[2], n[0], s.ok ? 2.8 - 1.6 * c.k : 0, 1000); break;
    case "joy": for (const [i, k] of [[2, c.k], [3, c.k2]]) { C.G(n[0], n[i], 1 / Math.max(20, 1e4 * k)); C.G(n[i], n[1], 1 / Math.max(20, 1e4 * (1 - k))); } if (c.on) C.G(n[4], n[0], 10); break;
    case "relais": C.G(n[2], n[1], 1 / 3000); C.G(n[4], n[s.actif ? 5 : 3], 20); break;
    case "pont": C.G(n[2], n[1], 1e-5); C.G(n[3], n[1], 1e-5); if (s.ok) for (const [i, o] of [[2, 4], [3, 5]]) if (s["h" + i]) { C.G(n[o], n[0], 1); C.I(n[o], n[0], -.4); } else C.G(n[o], n[1], 1); break;
    case "buzzer": C.G(n[0], n[1], 1 / 220); break;
    case "neo": C.G(n[0], n[3], 100);
  }
}
function brocheIO(C, e, i, nom, K, p) {
  const { s, n, gi: g } = e, b = p && p.br[nom], N = n[i];
  if (s.alim && b && b.m === "out") return source(C, N, g, p.niveau(b) * K.vio, R_SORTIE);
  if (s.alim && b && b.m === "pu") { C.G(N, g, 1 / 45000); C.I(g, N, K.vio / 45000); } else C.G(N, g, 1e-7);
  if (s.bride[i]) source(C, N, g, (s.alim ? K.vio : 0) + .3, 50);
}
function mesurerPlus(C, e, dt) {
  const { c, n, s } = e, V = i => n[i] == null ? null : C.v(n[i]); let lim = 0;
  if (estCarte(c.t)) {
    const K = CARTES[c.t], g = C.v(e.gi), p = s.puce; let i5 = 0, i3 = 0, v5 = 0, vv = 0, io = 0; s.fort = null; s.trop = null;
    K.br.forEach((b, i) => {
      if (n[i] == null) return; const u = V(i) - g, k = b.k;
      if (k === "5") { v5 = Math.max(v5, u); if (c.on) i5 += (5 - u) / .2; else if (s.reg5) i5 += (s.reg5 - u) / .5; lim = Math.max(lim, u / 6, -u / .6); }
      else if (k === "V") { vv = Math.max(vv, u); lim = Math.max(lim, u / (K.vin[1] * 1.06), -u / .6); }
      else if (k === "3") { if (s.alim) i3 += (3.3 - u) / .3; lim = Math.max(lim, u / 3.95); }
      else if (/^[dia=]/.test(k)) {
        const nom = k[0] === "=" ? k.slice(1) : b.nom, x = p.br[nom];
        if (s.alim && x && x.m === "out") { const I = Math.abs(p.niveau(x) * K.vio - u) / R_SORTIE; lim = Math.max(lim, I / (K.vio === 5 ? .07 : .05)); if (p.niveau(x) && I > 1e-6) io += I; if (I > K.conseil * 1.15) s.fort = { nom, I }; }
        else { const h = (s.alim ? K.vio : 0) + .3, I = s.bride[i] ? (u - h) / 50 : 0; if (s.bride[i] ? I <= 0 : u > h + .02) s.bride[i] = !s.bride[i]; if (I > 1e-4) s.trop = { nom, u, I }; lim = Math.max(lim, I / .02, -u / 1.2); }
      }
    });
    if (c.on) lim = Math.max(lim, -i5 / .8);
    const ext = !c.on && K.vin && vv >= K.vin[0]; s.reg5 = ext && K.famille === "avr" ? Math.min(5, vv - 1.2) : 0;
    const av = s.alim; s.alim = c.on || ext || v5 >= (K.vio === 5 || c.t === "rpi" ? 4.4 : 3.6); if (!av && s.alim) p.raz();
    e.i = Math.max(0, i5) + Math.max(0, i3) + io; e.u = s.alim ? K.vio : 0; s.i5 = i5; s.i3 = i3;
  } else {
    const M = MODULES[c.t];
    if (M.alim) { const [p, m, min, max, rep] = M.alim, u = V(p) - V(m); e.u = u; e.i = u / 5 * rep; s.ok = u >= min; lim = Math.max(u / max / 1.06, -u / .8); }
    else { e.u = c.t === "joy" ? V(1) - V(0) : V(0) - V(1); }
    if (c.t === "hcsr04") { if (s.echo > 0) s.echo--; }
    if (c.t === "buzzer") { e.i = e.u / 220; s.sonne = e.u > 2.5; lim = Math.max(e.u / 7, -e.u / 3); }
    if (c.t === "relais") { s.actif = s.ok && V(2) - V(1) > 2; e.i = s.actif ? .07 : e.i; }
    if (c.t === "pont") { for (const i of [2, 3]) s["h" + i] = V(i) - V(1) > 2; const h = s.h2 ? 4 : s.h3 ? 5 : 0; e.i = s.ok && h ? V(0) - .4 - V(h) : 0; lim = Math.max(lim, e.i / 1.2); }
    if (c.t === "servo" || c.t === "neo") {
      const sg = n[c.t === "servo" ? 2 : 1]; let but = null;
      for (const k of C.el) if (estCarte(k.c.t) && k.s.alim && !k.s.hs) for (const [nom, b] of Object.entries(k.s.puce.br)) if (k.s.puce.noeud(k, nom) === sg) but = c.t === "servo" ? b.angle ?? but : b.rgb ?? but;
      if (c.t === "neo") s.rgb = s.ok ? but || s.rgb : null;
      else { s.angle ??= 90; const d = s.ok && but !== null ? but - s.angle : 0; s.bouge = Math.abs(d) > .5; s.angle += Math.sign(d) * Math.min(Math.abs(d), dt * 400); if (s.bouge) e.i = .18; }
    }
  }
  return lim;
}

/* ---------- Conseils propres aux cartes ---------- */
function diagnostiquerPlus(comps, C, circ, dire) {
  const N = h => C.noeud(h), compte = {}; for (const c of comps) for (const h of c.p) { const g = groupe(h); compte[g] = (compte[g] || 0) + 1; }
  const cartes = comps.filter(c => estCarte(c.t)), marche = circ && circ.t > .05;
  for (const c of cartes) {
    const K = CARTES[c.t], nom = libelle(c), s = C.etats[c.id] || {}; if (s.hs) { dire("mal", TR(`${nom} grillée : une broche a reçu trop de tension, ou a fourni trop de courant.`, `${nom} burned out: a pin got too much voltage, or had to supply too much current.`), c); continue; }
    const branche = b => b === "LED" || K.br.some((x, i) => (x.nom === b || x.k === "=" + b) && compte[groupe(c.p[i])] > 1);
    if (marche && !s.alim) dire("info", TR(`${nom} n'est pas alimentée. Branche son câble USB dans le panneau.`, `${nom} has no power. Plug in its USB cable in the panel.`), c);
    if (s.i5 > .9) dire("mal", TR(`${nom} : plus de 0,9 A sur le 5 V. Il y a un court-circuit, ou il faut une alimentation à part.`, `${nom}: more than 0.9 A on the 5 V pin. There is a short circuit, or you need a separate supply.`), c);
    if (s.i3 > (K.famille === "avr" ? .05 : .4)) dire("mal", TR(`${nom} : trop de courant demandé au 3,3 V.`, `${nom}: too much current drawn from 3.3 V.`), c);
    if (s.trop) dire("mal", TR(`${s.trop.nom} reçoit plus de ${nb(K.vio)} V : ça peut détruire la carte. Ajoute un diviseur de tension.`, `${s.trop.nom} is getting more than ${K.vio} V: this can destroy the board. Add a voltage divider.`), c);
    if (s.fort) dire("info", TR(`${s.fort.nom} fournit ${Math.round(s.fort.I * 1000)} mA. Reste sous ${Math.round(K.conseil * 1000)} mA : ajoute une résistance ou un transistor.`, `${s.fort.nom} is supplying ${Math.round(s.fort.I * 1000)} mA. Stay under ${Math.round(K.conseil * 1000)} mA: add a resistor or a transistor.`), c);
    const vues = new Set(), P = c.prog || [], roles = {};
    for (const x of P) { const r = (b, q) => { if (b) (roles[b] ||= new Set()).add(q); }; r(x.b, x.o === "servo" || (x.o === "suit" && x.c === "servo") ? "servo" : x.o === "rgb" ? "rgb" : "out"); if (x.s || x.o === "suit") { r(x.e, x.s === "dist" ? "trig" : /^(temp|hum)$/.test(x.s) ? "dht" : x.s === "ana" || x.o === "suit" ? "ana" : x.s); r(x.f, "echo"); } }
    for (const [b, q] of Object.entries(roles)) if (q.size > 1) dire("mal", TR(`${b} sert à deux choses différentes dans le programme : choisis une autre broche pour l'une des deux.`, `${b} is used for two different things in the program: choose another pin for one of them.`), c);
    for (const x of P) for (const [b, f] of [[x.b, 0], [x.s === "" ? null : x.e, 1], [x.f, 1]]) if (b && !vues.has(b)) {
      vues.add(b); const d = brocheDe(c.t, b); if (!branche(b) && b !== K.led) dire("info", TR(`Le programme utilise ${b}, mais rien n'y est branché.`, `The program uses ${b}, but nothing is connected to it.`), c);
      else if (/!/.test(d.k) && b !== K.led) dire("info", TR(`${b} sert aussi au démarrage ou à l'USB : préfère une autre broche si tu peux.`, `${b} is also used at startup or for USB: use another pin if you can.`), c);
    }
    const lus = P.some(x => x.s === "btn" && /i/.test(brocheDe(c.t, x.e).k)); if (lus) dire("info", TR("Cette broche n'a pas de résistance interne : ajoute 10 kΩ vers le 3,3 V.", "This pin has no internal resistor: add 10 kΩ to 3.3 V."), c);
    if (K.famille === "avr") { const a = P.some(x => x.o === "servo" || (x.o === "suit" && x.c === "servo")), so = P.some(x => x.o === "son"); for (const x of P) if ((x.o === "pwm" || (x.o === "suit" && x.c === "pwm")) && ((a && /^D(9|10)$/.test(x.b)) || (so && /^D(3|11)$/.test(x.b)))) { dire("info", TR(`Sur cette carte, ${x.b} perd son réglage de puissance quand le programme utilise ${a && /^D(9|10)$/.test(x.b) ? "un servo" : "une note"}. Choisis D5 ou D6.`, `On this board, ${x.b} loses its power level control when the program uses ${a && /^D(9|10)$/.test(x.b) ? "a servo" : "a note"}. Choose D5 or D6.`), c); break; } }
  }
  for (const c of comps) {
    if (!estModule(c.t)) continue; const M = MODULES[c.t], s = C.etats[c.id] || {}, nom = M.nom;
    if (s.hs) { dire("mal", TR(`${nom} grillé : alimentation inversée ou trop forte.`, `${nom} burned out: supply reversed or too high.`), c); continue; }
    if (M.alim && marche && !s.ok) { dire("info", TR(`${nom} : il lui faut au moins ${nb(M.alim[2])} V entre ${M.pins[M.alim[0]]} et ${M.pins[M.alim[1]]}.`, `${nom}: it needs at least ${M.alim[2]} V between ${M.pins[M.alim[0]]} and ${M.pins[M.alim[1]]}.`), c); continue; }
    for (const k of cartes) {
      const K = CARTES[k.t], b = x => { const i = K.br.findIndex(y => y.nom === x); return N(k.p[i]); }, sur = (i, x) => { const a = N(c.p[i]); return a != null && a === b(x); };
      if (/^(oled|lcd|bme280)$/.test(c.t)) { const [cl, da] = c.t === "lcd" ? [3, 2] : [2, 3]; if (cartes.length === 1 && !(sur(cl, K.scl) && sur(da, K.sda))) dire("info", TR(`${nom} : relie SDA à ${K.sda} et SCL à ${K.scl}.`, `${nom}: connect SDA to ${K.sda} and SCL to ${K.scl}.`), c); else if (c.t === "lcd" && K.vio < 5) dire("info", TR("LCD en 5 V sur une carte 3,3 V : en vrai, ajoute un convertisseur de niveau sur SDA et SCL.", "5 V LCD on a 3.3 V board: in real life, add a level shifter on SDA and SCL."), c); }
      if (c.t === "hcsr04" && K.vio < 5 && K.io.some(x => !x.interne && sur(2, x.nom))) dire("mal", TR("ECHO sort 5 V et va droit sur une carte 3,3 V. Ajoute un diviseur : 1 kΩ depuis ECHO, puis 2,2 kΩ vers GND.", "ECHO outputs 5 V and goes straight to a 3.3 V board. Add a divider: 1 kΩ from ECHO, then 2.2 kΩ to GND."), c);
    }
  }
}

/* ---------- Code à copier sur la vraie carte ---------- */
function genererCode(c, comps) {
  const K = CARTES[c.t], P = c.prog, a = t => comps.some(x => x.t === t), util = o => P.some(x => x.o === o), src = s => P.some(x => x.s === s);
  const num = n => brocheDe(c.t, n).num, id = n => n.toLowerCase().replace(/\W/g, "_"), uniq = L => [...new Set(L)], q = JSON.stringify, ascii = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/°/g, "").replace(/[^\x20-\x7e]/g, "?");
  const servos = uniq(P.filter(x => x.o === "servo" || (x.o === "suit" && x.c === "servo")).map(x => x.b)), pwm = uniq(P.filter(x => x.o === "pwm" || (x.o === "suit" && x.c === "pwm")).map(x => x.b)), sons = uniq(P.filter(x => x.o === "son").map(x => x.b)), rgb = uniq(P.filter(x => x.o === "rgb").map(x => x.b));
  const sorties = uniq(P.filter(x => x.b).map(x => x.b)).filter(b => !servos.includes(b) && !rgb.includes(b)), par = s => uniq(P.filter(x => s.includes(x.s)).map(x => x.e)), dhts = par(["temp", "hum"]), btns = par(["btn"]), nums = par(["num"]).filter(b => !btns.includes(b)), anas = uniq([...par(["ana"]), ...P.filter(x => x.o === "suit").map(x => x.e)]);
  const dist = uniq(P.filter(x => x.s === "dist").map(x => x.e + "," + x.f)).map(x => x.split(",")), bme = src("bt") || src("bp"), oled = util("txt") && a("oled"), lcd = util("txt") && a("lcd"), typeDht = (comps.find(x => x.t === "dht") || { v: "DHT22" }).v, inv = b => K.inv && b === K.led && !comps.some(x => x !== c && x.p.some(h => c.p.some((g, i) => K.br[i].nom === b && groupe(g) === groupe(h))));
  const L = [], bibli = []; let ind = 1; const T = K.lang === "c" ? "  " : "    ", dit = (t, k = ind) => L.push(T.repeat(k) + t), COM = K.lang === "c" ? "//" : "#";
  const titre = [`${COM} ${TR("Généré par Au courant pour", "Generated by Au courant for")} ${K.vals ? c.v : K.nom}`];
  if (K.lang === "c") {
    const esp32 = K.famille === "esp32", max = esp32 ? 4095 : 1023, B = b => num(b);
    if (servos.length) { L.push(esp32 ? "#include <ESP32Servo.h>" : "#include <Servo.h>"); bibli.push(esp32 ? "ESP32Servo" : "Servo"); }
    if (dhts.length) { L.push("#include <DHT.h>"); bibli.push("DHT sensor library (Adafruit)"); }
    if (bme || oled || lcd) L.push("#include <Wire.h>");
    if (bme) { L.push("#include <Adafruit_BME280.h>"); bibli.push("Adafruit BME280 Library"); }
    if (oled) { L.push("#include <Adafruit_SSD1306.h>"); bibli.push("Adafruit SSD1306"); }
    if (lcd) { L.push("#include <LiquidCrystal_I2C.h>"); bibli.push("LiquidCrystal I2C"); }
    if (rgb.length) { L.push("#include <Adafruit_NeoPixel.h>"); bibli.push("Adafruit NeoPixel"); }
    if (L.length) L.push("");
    servos.forEach(b => L.push(`Servo servo_${id(b)};`)); dhts.forEach(b => L.push(`DHT dht_${id(b)}(${B(b)}, ${typeDht});`)); if (bme) L.push("Adafruit_BME280 bme;"); if (oled) L.push("Adafruit_SSD1306 oled(128, 64, &Wire, -1);"); if (oled) L.push("String lignes[4];"); if (lcd) L.push("LiquidCrystal_I2C lcd(0x27, 16, 2);"); rgb.forEach(b => L.push(`Adafruit_NeoPixel rgb_${id(b)}(8, ${B(b)}, NEO_GRB + NEO_KHZ800);`));
    if (dist.length) L.push("", `${COM} ${TR("Distance en cm, 999 si rien ne répond", "Distance in cm, 999 if nothing answers")}`, "long distanceCm(int trig, int echo) {", "  digitalWrite(trig, LOW); delayMicroseconds(2);", "  digitalWrite(trig, HIGH); delayMicroseconds(10);", "  digitalWrite(trig, LOW);", "  long t = pulseIn(echo, HIGH, 30000);", "  return t == 0 ? 999 : t / 58;", "}");
    if (util("txt")) {
      L.push("", "void afficher(int ligne, String texte) {", "  Serial.println(texte);");
      if (oled) L.push("  lignes[ligne - 1] = texte;", "  oled.clearDisplay();", "  for (int i = 0; i < 4; i++) { oled.setCursor(0, i * 16); oled.print(lignes[i]); }", "  oled.display();");
      if (lcd) L.push("  if (ligne <= 2) {", "    while (texte.length() < 16) texte += ' ';", "    lcd.setCursor(0, ligne - 1);", "    lcd.print(texte.substring(0, 16));", "  }"); L.push("}");
    }
    L.push("", "void setup() {"); if (util("txt") || oled || bme) dit("Serial.begin(115200);");
    sorties.forEach(b => dit(`pinMode(${B(b)}, OUTPUT);`)); if (sorties.some(inv)) sorties.filter(inv).forEach(b => dit(`digitalWrite(${B(b)}, HIGH); // ${TR("LED intégrée, allumée à l'état bas", "built-in LED, on when low")}`)); btns.forEach(b => dit(`pinMode(${B(b)}, INPUT_PULLUP);`)); nums.forEach(b => dit(`pinMode(${B(b)}, INPUT);`)); dist.forEach(([t, e]) => { dit(`pinMode(${B(t)}, OUTPUT);`); dit(`pinMode(${B(e)}, INPUT);`); });
    servos.forEach(b => dit(`servo_${id(b)}.attach(${B(b)}${esp32 ? ", 500, 2400" : ""});`)); dhts.forEach(b => dit(`dht_${id(b)}.begin();`)); if (bme) dit(`bme.begin(0x76); // ${TR("ou 0x77 selon le module", "or 0x77 on some modules")}`); if (oled) { dit("oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);"); dit("oled.setTextColor(SSD1306_WHITE);"); } if (lcd) { dit(`lcd.init(); // ${TR("adresse 0x27, ou 0x3F selon le module", "address 0x27, or 0x3F on some modules")}`); dit("lcd.backlight();"); } rgb.forEach(b => dit(`rgb_${id(b)}.begin();`));
    L.push("}", "", "void loop() {"); let r = 0;
    const val = x => ({ btn: `(digitalRead(${x.e && B(x.e)}) == LOW ? 1 : 0)`, num: `digitalRead(${x.e && B(x.e)})`, ana: `(analogRead(${x.e && B(x.e)}) * 100L / ${max})`, dist: `distanceCm(${x.e && B(x.e)}, ${x.f && B(x.f)})`, temp: `dht_${x.e && id(x.e)}.readTemperature()`, hum: `dht_${x.e && id(x.e)}.readHumidity()`, bt: "bme.readTemperature()", bp: "bme.readPressure() / 100.0" })[x.s];
    for (const x of P) {
      const b = x.b && B(x.b), i = x.b && id(x.b);
      if (x.o === "on" || x.o === "off") { const v = (x.o === "on") !== inv(x.b); dit(pwm.includes(x.b) ? `analogWrite(${b}, ${v ? 255 : 0});` : sons.includes(x.b) ? (x.o === "on" ? `noTone(${b}); digitalWrite(${b}, HIGH);` : `noTone(${b}); digitalWrite(${b}, LOW);`) : `digitalWrite(${b}, ${v ? "HIGH" : "LOW"});`); }
      else if (x.o === "pwm") dit(`analogWrite(${b}, ${Math.round((inv(x.b) ? 100 - x.n : x.n) * 2.55)}); // ${x.n} %`); else if (x.o === "servo") dit(`servo_${i}.write(${Math.round(x.n)});`); else if (x.o === "son") dit(x.n ? `tone(${b}, ${Math.round(x.n)});` : `noTone(${b});`);
      else if (x.o === "suit") dit(x.c === "servo" ? `servo_${i}.write(map(analogRead(${B(x.e)}), 0, ${max}, 0, 180));` : `analogWrite(${b}, map(analogRead(${B(x.e)}), 0, ${max}, ${inv(x.b) ? "255, 0" : "0, 255"}));`);
      else if (x.o === "rgb") { dit(`rgb_${i}.fill(rgb_${i}.Color(${COUL_RGB[x.c].slice(1).join(", ")}));`); dit(`rgb_${i}.show();`); }
      else if (x.o === "txt") dit(`afficher(${x.n}, ${x.s ? `String(${q(ascii(x.m) + (x.m ? " " : ""))}) + String(${val(x)})${SOURCES[x.s][3] ? ` + ${q(ascii(SOURCES[x.s][3]))}` : ""}` : q(ascii(x.m))});`);
      else if (x.o === "att") dit(`delay(${Math.round(x.n)});`); else if (x.o === "si") { dit(`if (${val(x)} ${x.q} ${x.n}) {`); ind++; } else if (x.o === "sinon") { dit("} else {", ind - 1); } else if (x.o === "rep") { r++; dit(`for (int i${r} = 0; i${r} < ${Math.round(x.n)}; i${r}++) {`); ind++; } else if (x.o === "fin") { ind--; dit("}"); }
    }
    L.push("}");
    return { titre: K.nom, texte: titre.concat(L).join("\n") + "\n", bibli, fichier: TR("Colle ce code dans l'IDE Arduino, choisis ta carte et ton port, puis téléverse.", "Paste this code into the Arduino IDE, choose your board and port, then upload.") };
  }
  const pico = K.lang === "mp", vide = []; const corps = (f) => { for (const [k, x] of P.entries()) { const deb = x.o === "si" || x.o === "rep" || x.o === "sinon"; f(x); if (deb && ["fin", "sinon"].includes(P[k + 1].o)) dit("pass"); } };
  const o = b => (b === "LED" ? "led" : id(b));
  if (pico) {
    const im = ["Pin"]; if (pwm.length || sons.length || servos.length) im.push("PWM"); if (anas.length) im.push("ADC"); if (bme || oled || lcd) im.push("I2C"); if (dist.length) im.push("time_pulse_us"); L.push(`from machine import ${im.join(", ")}`, "import time");
    if (dhts.length) L.push("import dht"); if (rgb.length) L.push("import neopixel"); if (oled) { L.push("import ssd1306"); bibli.push("ssd1306.py"); } if (bme) { L.push("import bme280"); bibli.push("bme280.py (micropython-bme280)"); } if (lcd) { L.push("from machine_i2c_lcd import I2cLcd"); bibli.push("lcd_api.py + machine_i2c_lcd.py (python_lcd)"); } L.push("");
    const pin = b => (b === "LED" ? '"LED"' : num(b));
    sorties.forEach(b => L.push(pwm.includes(b) || sons.includes(b) ? `${o(b)} = PWM(Pin(${pin(b)}), freq=1000, duty_u16=0)` : `${o(b)} = Pin(${pin(b)}, Pin.OUT, value=0)`)); servos.forEach(b => L.push(`${o(b)} = PWM(Pin(${num(b)}), freq=50)`)); btns.forEach(b => L.push(`${o(b)} = Pin(${num(b)}, Pin.IN, Pin.PULL_UP)`)); nums.forEach(b => L.push(`${o(b)} = Pin(${num(b)}, Pin.IN)`)); anas.forEach(b => L.push(`${o(b)}_adc = ADC(Pin(${num(b)}))`)); dhts.forEach(b => L.push(`${o(b)}_dht = dht.${typeDht}(Pin(${num(b)}))`)); rgb.forEach(b => L.push(`${o(b)} = neopixel.NeoPixel(Pin(${num(b)}), 8)`));
    if (bme || oled || lcd) L.push(`i2c = I2C(0, sda=Pin(${num(K.sda)}), scl=Pin(${num(K.scl)}), freq=400000)`); if (oled) L.push("oled = ssd1306.SSD1306_I2C(128, 64, i2c)"); if (oled) L.push('lignes = ["", "", "", ""]'); if (bme) L.push("bme = bme280.BME280(i2c=i2c)"); if (lcd) L.push("lcd = I2cLcd(i2c, 0x27, 2, 16)");
    if (servos.length) L.push("", "def tourner(servo, angle):", "    servo.duty_ns(500000 + int(angle * 1900000 / 180))");
    if (sons.length) L.push("", "def note(pwm, hz):", "    if hz:", "        pwm.freq(hz)", "    pwm.duty_u16(32768 if hz else 0)");
    if (anas.length) L.push("", "def pourcent(adc):", "    return adc.read_u16() * 100 // 65535");
    if (dhts.length) L.push("", "def lire_dht(capteur, quoi):", "    try:", "        capteur.measure()", '        return capteur.temperature() if quoi == "t" else capteur.humidity()', "    except OSError:", '        return float("nan")');
    if (dist.length) L.push("", "def distance_cm(trig, echo):", "    t = Pin(trig, Pin.OUT)", "    e = Pin(echo, Pin.IN)", "    t.value(0)", "    time.sleep_us(2)", "    t.value(1)", "    time.sleep_us(10)", "    t.value(0)", "    duree = time_pulse_us(e, 1, 30000)", "    return 999 if duree < 0 else duree // 58");
    if (util("txt")) { L.push("", "def afficher(ligne, texte):", "    print(texte)"); if (oled) L.push("    lignes[ligne - 1] = texte", "    oled.fill(0)", "    for i, t in enumerate(lignes):", "        oled.text(t, 0, i * 16)", "    oled.show()"); if (lcd) L.push("    if ligne <= 2:", "        lcd.move_to(0, ligne - 1)", "        lcd.putstr((texte + ' ' * 16)[:16])"); }
    if (bme) L.push("", `${COM} read_compensated_data() ${TR("rend température × 100 et pression × 256", "returns temperature × 100 and pressure × 256")}`, "def lire_bme(quoi):", "    t, p, h = bme.read_compensated_data()", '    return t / 100 if quoi == "t" else p / 25600');
    L.push("", "while True:");
    const val = x => ({ btn: `(1 - ${x.e && o(x.e)}.value())`, num: `${x.e && o(x.e)}.value()`, ana: `pourcent(${x.e && o(x.e)}_adc)`, dist: `distance_cm(${x.e && num(x.e)}, ${x.f && num(x.f)})`, temp: `lire_dht(${x.e && o(x.e)}_dht, "t")`, hum: `lire_dht(${x.e && o(x.e)}_dht, "h")`, bt: 'lire_bme("t")', bp: 'lire_bme("p")' })[x.s];
    corps(x => {
      const b = x.b && o(x.b), m = pwm.includes(x.b) || sons.includes(x.b);
      if (x.o === "on" || x.o === "off") dit(m ? `${b}.duty_u16(${x.o === "on" ? 65535 : 0})` : `${b}.value(${x.o === "on" ? 1 : 0})`); else if (x.o === "pwm") dit(`${b}.duty_u16(${Math.round(x.n * 655.35)})  # ${x.n} %`); else if (x.o === "servo") dit(`tourner(${b}, ${x.n})`); else if (x.o === "son") dit(`note(${b}, ${Math.round(x.n)})`);
      else if (x.o === "suit") dit(x.c === "servo" ? `tourner(${b}, pourcent(${o(x.e)}_adc) * 1.8)` : `${b}.duty_u16(${o(x.e)}_adc.read_u16())`); else if (x.o === "rgb") { dit(`${b}.fill((${COUL_RGB[x.c].slice(1).join(", ")}))`); dit(`${b}.write()`); }
      else commun(x, val, "time.sleep_ms(" + Math.round(x.n) + ")");
    });
  } else {
    const cls = []; if (sorties.some(b => !pwm.includes(b) && !sons.includes(b))) cls.push("DigitalOutputDevice"); if (pwm.length || sons.length) cls.push("PWMOutputDevice"); if (servos.length) cls.push("AngularServo"); if (btns.length) cls.push("Button"); if (nums.length) cls.push("DigitalInputDevice"); if (dist.length) cls.push("DistanceSensor");
    if (cls.length) { L.push(`from gpiozero import ${cls.join(", ")}`); bibli.push("gpiozero"); } L.push("from time import sleep"); if (dhts.length || bme) L.push("import board"); if (dhts.length) { L.push("import adafruit_dht"); bibli.push("adafruit-circuitpython-dht"); } if (bme) { L.push("from adafruit_bme280 import basic as adafruit_bme280"); bibli.push("adafruit-circuitpython-bme280"); }
    if (oled) { L.push("from luma.core.interface.serial import i2c", "from luma.core.render import canvas", "from luma.oled.device import ssd1306"); bibli.push("luma.oled"); } if (lcd) { L.push("from RPLCD.i2c import CharLCD"); bibli.push("RPLCD", "smbus2"); } L.push("");
    sorties.forEach(b => L.push(`${o(b)} = ${pwm.includes(b) || sons.includes(b) ? "PWMOutputDevice" : "DigitalOutputDevice"}(${num(b)})`)); servos.forEach(b => L.push(`${o(b)} = AngularServo(${num(b)}, min_angle=0, max_angle=180, min_pulse_width=0.0005, max_pulse_width=0.0024)`)); btns.forEach(b => L.push(`${o(b)} = Button(${num(b)})`)); nums.forEach(b => L.push(`${o(b)} = DigitalInputDevice(${num(b)})`)); dist.forEach(([t, e]) => L.push(`distance_${o(t)} = DistanceSensor(echo=${num(e)}, trigger=${num(t)}, max_distance=4)`)); dhts.forEach(b => L.push(`${o(b)}_dht = adafruit_dht.${typeDht}(board.D${num(b)})`));
    if (bme) L.push(`bme = adafruit_bme280.Adafruit_BME280_I2C(board.I2C(), address=0x76)  # ${TR("ou 0x77", "or 0x77")}`); if (oled) L.push("oled = ssd1306(i2c(port=1, address=0x3C))", 'lignes = ["", "", "", ""]'); if (lcd) L.push("lcd = CharLCD('PCF8574', 0x27, cols=16, rows=2)");
    if (sons.length) L.push("", "def note(sortie, hz):", "    if hz:", "        sortie.frequency = hz", "    sortie.value = 0.5 if hz else 0");
    if (dhts.length) L.push("", "def lire_dht(capteur, quoi):", "    try:", '        v = capteur.temperature if quoi == "t" else capteur.humidity', "    except RuntimeError:", "        v = None", '    return float("nan") if v is None else v');
    if (util("txt")) { L.push("", "def afficher(ligne, texte):", "    print(texte)"); if (oled) L.push("    lignes[ligne - 1] = texte", "    with canvas(oled) as dessin:", "        for i, t in enumerate(lignes):", '            dessin.text((0, i * 16), t, fill="white")'); if (lcd) L.push("    if ligne <= 2:", "        lcd.cursor_pos = (ligne - 1, 0)", "        lcd.write_string(texte[:16].ljust(16))"); }
    L.push("", "while True:");
    const val = x => ({ btn: `int(${x.e && o(x.e)}.is_pressed)`, num: `${x.e && o(x.e)}.value`, dist: `round(distance_${x.e && o(x.e)}.distance * 100)`, temp: `lire_dht(${x.e && o(x.e)}_dht, "t")`, hum: `lire_dht(${x.e && o(x.e)}_dht, "h")`, bt: "bme.temperature", bp: "bme.pressure" })[x.s];
    corps(x => { const b = x.b && o(x.b); if (x.o === "on" || x.o === "off") dit(`${b}.${x.o}()`); else if (x.o === "pwm") dit(`${b}.value = ${x.n / 100}`); else if (x.o === "servo") dit(`${b}.angle = ${x.n}`); else if (x.o === "son") dit(`note(${b}, ${Math.round(x.n)})`); else commun(x, val, `sleep(${x.n / 1000})`); });
  }
  function commun(x, val, att) {
    if (x.o === "txt") dit(`afficher(${x.n}, ${x.s ? `${q(ascii(x.m) + (x.m ? " " : ""))} + str(${val(x)})${SOURCES[x.s][3] ? ` + ${q(ascii(SOURCES[x.s][3]))}` : ""}` : q(ascii(x.m))})`);
    else if (x.o === "att") dit(att); else if (x.o === "si") { dit(`if ${val(x)} ${x.q} ${x.n}:`); ind++; } else if (x.o === "sinon") dit("else:", ind - 1); else if (x.o === "rep") { dit(`for _ in range(${Math.round(x.n)}):`); ind++; } else if (x.o === "fin") ind--;
  }
  if (!P.length) dit("pass"); else if (!util("att")) dit(pico ? "time.sleep_ms(2)" : "sleep(0.002)");
  return { titre: c.v, texte: titre.concat(L).join("\n") + "\n", bibli, fichier: pico ? TR("Installe MicroPython sur la Pico, colle ce code dans Thonny et enregistre-le sur la carte sous le nom main.py.", "Install MicroPython on the Pico, paste this code into Thonny and save it on the board as main.py.") : TR("Colle ce code dans un fichier programme.py sur le Raspberry Pi, puis lance python3 programme.py.", "Paste this code into a file named program.py on the Raspberry Pi, then run python3 program.py.") };
}

/* ---------- Modèles ---------- */
{
  const k = (t, h, prog, o = {}) => ({ ...p(t, h, o), prog }), W = (x, y, c) => f(x, y, c);
  MODELES.push(
    { id: "uno", nom: TR("Arduino : LED qui clignote", "Arduino: blinking LED"), but: TR("Le premier programme de tout le monde, sur une Uno.", "Everyone's first program, on an Uno."), lecon: "led", c: () => [k("uno", "a1", [{ o: "on", b: "D9" }, { o: "att", n: 500 }, { o: "off", b: "D9" }, { o: "att", n: 500 }]), W("u24", "a5", "jaune"), p("res", "c5 c10", { v: 330 }), p("led", "d10 d12"), W("a12", "-h12", "noir"), W("u29", "-h20", "noir")] },
    { id: "variopot", nom: TR("Arduino : servo au doigt", "Arduino: servo by hand"), but: TR("Un potentiomètre donne sa position au servo.", "A potentiometer sets the servo's position."), lecon: "diviseur", c: () => [k("uno", "a1", [{ o: "suit", b: "D9", c: "servo", e: "A0" }, { o: "att", n: 20 }]), W("u5", "+h3", "rouge"), W("u6", "-h4", "noir"), p("pot", "c6"), W("a6", "-h6", "noir"), W("a8", "+h8", "rouge"), W("u9", "a7", "bleu"), p("servo", "c20"), W("a20", "-h21", "noir"), W("a21", "+h22", "rouge"), W("u24", "a22", "orange")] },
    { id: "radar", nom: TR("Arduino : radar de recul", "Arduino: parking sensor"), but: TR("Le buzzer sonne quand un obstacle est à moins de 20 cm.", "The buzzer sounds when an obstacle is closer than 20 cm."), lecon: "signal", c: () => [k("nano", "c1", [{ o: "si", s: "dist", e: "D7", f: "D6", q: "<", n: 20 }, { o: "on", b: "D3" }, { o: "att", n: 100 }, { o: "off", b: "D3" }, { o: "att", n: 100 }, { o: "sinon" }, { o: "off", b: "D3" }, { o: "att", n: 100 }, { o: "fin" }]), W("j12", "+b12", "rouge"), W("a12", "-h12", "noir"), p("hcsr04", "c18"), W("a18", "+h18", "rouge"), W("a21", "-h21", "noir"), W("+h30", "+b30", "rouge"), W("a6", "a19", "jaune"), W("a7", "a20", "vert"), p("buzzer", "c25 c28"), W("a10", "a25", "bleu"), W("a28", "-h28", "noir")] },
    { id: "esp32", nom: TR("ESP32 : bouton et LED", "ESP32: button and LED"), but: TR("Le programme lit un bouton et allume la LED.", "The program reads a button and lights the LED."), lecon: "bouton", c: () => [k("esp32", "b1", [{ o: "si", s: "btn", e: "D27", q: ">", n: 0 }, { o: "on", b: "D26" }, { o: "sinon" }, { o: "off", b: "D26" }, { o: "fin" }, { o: "att", n: 10 }]), W("a2", "-h2", "noir"), p("bouton", "e18"), W("a6", "a18", "bleu"), W("a20", "-h20", "noir"), W("a7", "a23", "jaune"), p("res", "b23 b27", { v: 220 }), p("led", "c27 c29", { v: "vert" }), W("a29", "-h29", "noir")] },
    { id: "c3", nom: TR("ESP32-C3 : LED de couleur", "ESP32-C3: color LEDs"), but: TR("Une barrette de 8 LED RGB change de couleur.", "A stick of 8 RGB LEDs changes color."), lecon: "led", c: () => [k("esp32c3", "c1", [{ o: "rgb", b: "GPIO4", c: "rouge" }, { o: "att", n: 600 }, { o: "rgb", b: "GPIO4", c: "vert" }, { o: "att", n: 600 }, { o: "rgb", b: "GPIO4", c: "bleu" }, { o: "att", n: 600 }]), W("a1", "+h1", "rouge"), W("a2", "-h2", "noir"), p("neo", "c16"), W("a16", "-h16", "noir"), W("a4", "a17", "vert"), W("a18", "+h18", "rouge")] },
    { id: "pico", nom: TR("Pico : thermomètre à écran", "Pico: thermometer with display"), but: TR("Un DHT22 mesure, un écran OLED affiche.", "A DHT22 measures, an OLED display shows it."), lecon: "signal", c: () => [k("pico", "c1", [{ o: "txt", n: 1, m: TR("Temp.", "Temp."), s: "temp", e: "GP15" }, { o: "txt", n: 2, m: TR("Humidité", "Humidity"), s: "hum", e: "GP15" }, { o: "att", n: 2000 }]), W("a5", "+h5", "rouge"), W("a3", "-h3", "noir"), p("oled", "c22"), W("a22", "-h22", "noir"), W("a23", "+h23", "rouge"), W("i7", "b24", "jaune"), W("i6", "b25", "bleu"), p("dht", "h26"), W("+h30", "+b30", "rouge"), W("-h29", "-b29", "noir"), W("j26", "+b26", "rouge"), W("j28", "-b28", "noir"), W("i20", "j27", "vert")] },
    { id: "d1", nom: TR("D1 mini : arrosage automatique", "D1 mini: automatic watering"), but: TR("Quand la terre est sèche, un relais lance la pompe.", "When the soil is dry, a relay starts the pump."), lecon: "mosfet", c: () => [k("d1mini", "b1", [{ o: "si", s: "ana", e: "A0", q: ">", n: 65 }, { o: "on", b: "D5" }, { o: "sinon" }, { o: "off", b: "D5" }, { o: "fin" }, { o: "att", n: 500 }]), W("j1", "+b1", "rouge"), W("j2", "-b2", "noir"), W("+h30", "+b30", "rouge"), W("-h29", "-b29", "noir"), p("sol", "c12"), W("a12", "-h12", "noir"), W("a13", "+h13", "rouge"), W("a7", "a14", "vert"), p("relais", "c18"), W("a18", "+h18", "rouge"), W("a19", "-h19", "noir"), W("a5", "a20", "jaune"), W("a22", "+h22", "rouge"), p("moteur", "b23 b27"), p("diode", "d27 d23"), W("a27", "-h27", "noir")] },
    { id: "rpi", nom: TR("Raspberry Pi : alarme", "Raspberry Pi: alarm"), but: TR("Un détecteur de mouvement déclenche une LED.", "A motion sensor triggers an LED."), lecon: "led", c: () => [k("rpi", "a1", [{ o: "si", s: "num", e: "GPIO17", q: ">", n: 0 }, { o: "rep", n: 5 }, { o: "on", b: "GPIO27" }, { o: "att", n: 100 }, { o: "off", b: "GPIO27" }, { o: "att", n: 100 }, { o: "fin" }, { o: "fin" }, { o: "att", n: 50 }]), W("r2", "+h20", "rouge"), W("r6", "-h18", "noir"), p("pir", "c5"), W("a5", "+h5", "rouge"), W("a7", "-h7", "noir"), W("r11", "a6", "vert"), W("r13", "a12", "jaune"), p("res", "c12 c17", { v: 220 }), p("led", "d17 d19"), W("a19", "-h19", "noir")] }
  );
}

/* ---------- Fiches : c'est quoi, à quoi ça sert, ce qu'il faut retenir ---------- */
const FICHES = Object.fromEntries(Object.entries({
  pile: [TR("La source d'énergie du montage : elle pousse le courant du + vers le −, à travers tes pièces.", "The energy source of the circuit: it pushes current from + to −, through your parts."), TR("Alimenter un montage sans carte, comme les piles d'une télécommande ou d'une lampe de poche.", "Powering a circuit without a board, like the batteries in a remote control or a flashlight."), TR("Ne relie jamais directement le + au − : c'est un court-circuit, et tout chauffe.", "Never connect + straight to −: that is a short circuit, and everything heats up.")],
  fil: [TR("Un simple conducteur, qui relie deux trous comme s'ils n'en faisaient qu'un.", "A plain conductor that joins two holes as if they were one."), TR("Amener l'alimentation et relier les pièces entre elles.", "Bringing in power and connecting parts together."), TR("La couleur ne change rien au courant. Par habitude : rouge pour le +, noir pour le −.", "The color makes no difference to the current. By habit: red for +, black for −.")],
  res: [TR("Une pièce qui freine le courant. Plus sa valeur en ohms (Ω) est grande, plus elle freine.", "A part that holds back current. The higher its value in ohms (Ω), the more it holds back."), TR("Protéger une LED, ou partager une tension en deux.", "Protecting an LED, or splitting a voltage in two."), TR("Elle n'a pas de sens : tu peux la brancher comme tu veux. Ses bandes de couleur donnent sa valeur.", "It has no direction: connect it either way round. Its color bands give its value.")],
  led: [TR("Une petite lampe qui s'allume quand le courant la traverse dans le bon sens.", "A small lamp that lights up when current flows through it the right way."), TR("Les voyants d'appareils, les écrans, l'éclairage.", "Indicator lights, screens, lighting."), TR("La patte longue va du côté du +. Mets toujours une résistance avec elle, sinon elle grille.", "The long lead goes on the + side. Always use a resistor with it, or it burns out.")],
  bouton: [TR("Un contact qui laisse passer le courant seulement pendant que tu appuies.", "A contact that lets current through only while you press it."), TR("Une sonnette, une touche de clavier, un bouton de manette.", "A doorbell, a keyboard key, a gamepad button."), TR("Ses quatre pattes vont par deux : celles d'un même côté de la rainure se touchent quand tu appuies.", "Its four legs work in pairs: the ones on the same side of the groove connect when you press.")],
  inter: [TR("Un contact qui garde sa position : la patte du milieu est reliée à gauche ou à droite, jusqu'à ce que tu le bascules.", "A contact that keeps its position: the middle leg is joined to the left or the right one, until you flip it."), TR("Allumer et éteindre un appareil, comme l'interrupteur d'une lampe.", "Turning a device on and off, like a lamp switch."), TR("Différence avec le bouton-poussoir : pas besoin de garder le doigt dessus.", "Unlike a push button, you don't have to keep your finger on it.")],
  pot: [TR("Une résistance réglable avec un bouton rotatif. La patte du milieu donne une tension qui suit la rotation.", "A resistor you adjust with a knob. The middle leg gives a voltage that follows the rotation."), TR("Un bouton de volume, un variateur, les réglages d'une table de mixage.", "A volume knob, a dimmer, the controls on a mixing desk."), TR("Les deux pattes extérieures vont au + et au −, celle du milieu à l'entrée à commander.", "The two outer legs go to + and −, the middle one to the input you want to control.")],
  ldr: [TR("Une résistance sensible à la lumière : plus il fait clair, moins elle freine le courant.", "A light-sensitive resistor: the brighter it is, the less it holds back current."), TR("Une lampe qui s'allume toute seule à la tombée de la nuit.", "A lamp that turns itself on at nightfall."), TR("Monte-la avec une résistance fixe pour obtenir une tension que ta carte sait lire.", "Pair it with a fixed resistor to get a voltage your board can read.")],
  cond: [TR("Un petit réservoir d'électricité : il se remplit vite, puis rend ce qu'il a stocké.", "A small reservoir of electricity: it fills up quickly, then gives back what it stored."), TR("Lisser une alimentation, créer un délai, filtrer un son.", "Smoothing a power supply, creating a delay, filtering a sound."), TR("Les gros modèles en forme de cylindre ont un sens : la bande claire marque le −.", "The large cylinder-shaped ones have a direction: the light stripe marks the −.")],
  diode: [TR("Un sens unique pour le courant : il passe dans un sens, pas dans l'autre.", "A one-way street for current: it flows one way, not the other."), TR("Protéger contre une pile à l'envers, ou absorber le choc électrique d'un moteur qui s'arrête.", "Protecting against a reversed battery, or absorbing the electrical kick of a motor that stops."), TR("La bande dessinée sur la pièce indique le côté par où le courant sort.", "The stripe on the part marks the side where current comes out.")],
  npn: [TR("Un interrupteur commandé par un petit courant : quelques milliampères sur la base en laissent passer beaucoup plus.", "A switch controlled by a small current: a few milliamps on the base let far more through."), TR("Commander un petit moteur ou un haut-parleur, amplifier un signal.", "Driving a small motor or a speaker, amplifying a signal."), TR("Mets une résistance sur la base, sinon tu grilles le transistor.", "Put a resistor on the base, or you will burn out the transistor.")],
  nmos: [TR("Un interrupteur commandé par une tension sur sa grille, sans presque rien consommer.", "A switch controlled by a voltage on its gate, using almost no current."), TR("Commander un moteur ou une bande de LED, des charges trop fortes pour une carte.", "Driving a motor or an LED strip, loads too heavy for a board."), TR("Choisis-le plutôt que le transistor NPN quand le courant est important.", "Choose it over the NPN transistor when the current is high.")],
  ne555: [TR("Une puce chronomètre : elle s'allume et s'éteint à un rythme réglé par des résistances et un condensateur.", "A timer chip: it switches on and off at a pace set by resistors and a capacitor."), TR("Faire clignoter une LED ou produire un son, sans carte ni programme.", "Blinking an LED or making a sound, with no board and no program."), TR("L'encoche se place à gauche : la patte 1 est alors en bas à gauche.", "The notch goes on the left: pin 1 is then at the bottom left.")],
  moteur: [TR("Il tourne quand le courant le traverse. Inverse les deux fils et il tourne dans l'autre sens.", "It spins when current flows through it. Swap the two wires and it spins the other way."), TR("Un ventilateur, un jouet, les roues d'un petit robot.", "A fan, a toy, the wheels of a small robot."), TR("Il demande trop de courant pour une broche de carte : passe par un transistor, un relais ou un pilote.", "It needs too much current for a board pin: go through a transistor, a relay or a driver.")],
  piezo: [TR("Une pastille qui vibre et fait du son quand on lui envoie un signal qui change très vite.", "A disc that vibrates and makes sound when you send it a fast-changing signal."), TR("Jouer des notes et des petites mélodies, comme un jouet musical.", "Playing notes and simple tunes, like a musical toy."), TR("Avec une tension fixe, il reste muet. Pour un simple bip sans rythme à créer, prends le buzzer actif.", "With a steady voltage it stays silent. For a simple beep with no signal to create, use the active buzzer.")],

  uno: [TR("Une petite carte à programmer qui lit des boutons et des capteurs, puis commande des LED, des moteurs ou des écrans.", "A small programmable board that reads buttons and sensors, then controls LEDs, motors or displays."), TR("Débuter : c'est la carte de la plupart des tutoriels.", "Getting started: it is the board used in most tutorials."), TR("Elle travaille en 5 V et n'a pas de Wi-Fi. Elle se pose à côté de la plaque, reliée par des fils.", "It runs at 5 V and has no Wi-Fi. It sits beside the breadboard, connected with wires.")],
  nano: [TR("La même puce que l'Arduino Uno, sur une carte assez petite pour se planter dans la plaque.", "The same chip as the Arduino Uno, on a board small enough to plug into the breadboard."), TR("Les montages compacts, à garder dans un boîtier.", "Compact builds you want to keep in a case."), TR("Presque tout ce qui marche sur la Uno marche ici, toujours en 5 V et sans Wi-Fi.", "Almost everything that works on the Uno works here, also at 5 V and without Wi-Fi.")],
  esp32: [TR("Une carte puissante avec Wi-Fi et Bluetooth intégrés.", "A powerful board with built-in Wi-Fi and Bluetooth."), TR("Les objets connectés : une lampe pilotée au téléphone, une station météo en ligne.", "Connected objects: a lamp controlled by phone, an online weather station."), TR("Ses broches ne supportent que 3,3 V. L'atelier ne simule pas le Wi-Fi ni le Bluetooth.", "Its pins only tolerate 3.3 V. The workshop does not simulate Wi-Fi or Bluetooth.")],
  esp32s3: [TR("Une version plus récente de l'ESP32, avec davantage de broches et l'USB intégré à la puce.", "A newer version of the ESP32, with more pins and USB built into the chip."), TR("Les projets ambitieux : écran, son, caméra, ou une carte qui se fait passer pour un clavier.", "Ambitious projects: display, sound, camera, or a board that acts as a keyboard."), TR("Broches en 3,3 V. Pour un premier projet, l'ESP32 classique suffit.", "3.3 V pins. For a first project, the classic ESP32 is enough.")],
  esp32c3: [TR("Un ESP32 minuscule et économique, avec Wi-Fi et Bluetooth basse consommation.", "A tiny, low-cost ESP32 with Wi-Fi and Bluetooth Low Energy."), TR("Les petits objets connectés : capteur de porte, bijou lumineux, télécommande.", "Small connected objects: a door sensor, light-up jewelry, a remote control."), TR("Peu de broches, toutes en 3,3 V : compte celles qu'il te faut avant de le choisir.", "Few pins, all at 3.3 V: count the ones you need before choosing it.")],
  nodemcu: [TR("Une carte Wi-Fi bon marché, plus ancienne que l'ESP32.", "A low-cost Wi-Fi board, older than the ESP32."), TR("Envoyer une température sur internet, commander un relais depuis le téléphone.", "Sending a temperature online, controlling a relay from your phone."), TR("Pas de Bluetooth, une seule entrée analogique (A0), et des broches en 3,3 V.", "No Bluetooth, a single analog input (A0), and 3.3 V pins.")],
  d1mini: [TR("La même puce Wi-Fi que la NodeMCU, sur une carte deux fois plus courte.", "The same Wi-Fi chip as the NodeMCU, on a board half as long."), TR("Les petits montages connectés, comme un arrosage automatique.", "Small connected builds, like automatic plant watering."), TR("Moins de broches que la NodeMCU, une seule entrée analogique, tout en 3,3 V.", "Fewer pins than the NodeMCU, a single analog input, all at 3.3 V.")],
  pico: [TR("La petite carte à programmer de Raspberry Pi. Ce n'est pas un ordinateur, malgré son nom.", "Raspberry Pi's small programmable board. Despite the name, it is not a computer."), TR("Apprendre à programmer en Python, avec des capteurs, des écrans et des LED.", "Learning to program in Python, with sensors, displays and LEDs."), TR("Broches en 3,3 V. Les modèles « W » ont le Wi-Fi, les autres non.", "3.3 V pins. The “W” models have Wi-Fi, the others do not.")],
  rpi: [TR("Un vrai petit ordinateur : on y branche un écran et un clavier, et il a en plus des broches pour l'électronique.", "A real small computer: you plug in a screen and a keyboard, and it also has pins for electronics."), TR("Une console rétro, un serveur à la maison, un robot avec caméra.", "A retro console, a home server, a robot with a camera."), TR("Il n'a pas d'entrée analogique, et ses broches ne supportent que 3,3 V. Pour lire un simple capteur, une Pico suffit.", "It has no analog input, and its pins only tolerate 3.3 V. To read a simple sensor, a Pico is enough.")],

  hcsr04: [TR("Un capteur qui mesure une distance avec un son inaudible, comme une chauve-souris : il écoute l'écho et chronomètre son retour.", "A sensor that measures distance with a sound you can't hear, like a bat: it listens for the echo and times its return."), TR("Un radar de recul, un robot qui évite les murs, le niveau d'une cuve.", "A parking sensor, a robot that avoids walls, the level in a tank."), TR("Il mesure d'environ 2 cm à 4 m. Les surfaces molles ou en biais renvoient mal le son.", "It measures from about 2 cm to 4 m. Soft or slanted surfaces reflect the sound poorly.")],
  dht: [TR("Un capteur qui mesure la température et l'humidité de l'air, et envoie les deux sur un seul fil.", "A sensor that measures air temperature and humidity, and sends both over a single wire."), TR("Un thermomètre de chambre, la surveillance d'une serre ou d'une cave.", "A room thermometer, keeping an eye on a greenhouse or cellar."), TR("Le DHT22 est plus précis que le DHT11. Il est lent : une mesure toutes les 2 secondes suffit.", "The DHT22 is more accurate than the DHT11. It is slow: one reading every 2 seconds is enough.")],
  bme280: [TR("Un capteur trois en un : température, humidité et pression de l'air.", "A three-in-one sensor: temperature, humidity and air pressure."), TR("Une station météo, ou estimer une altitude grâce à la pression.", "A weather station, or estimating altitude from the pressure."), TR("Il se branche avec deux fils de données, SDA et SCL, qu'il peut partager avec un écran.", "It connects with two data wires, SDA and SCL, which it can share with a display.")],
  pir: [TR("Un détecteur qui repère la chaleur d'une personne ou d'un animal en mouvement.", "A detector that senses the heat of a moving person or animal."), TR("La lumière automatique d'un couloir, une alarme.", "An automatic hallway light, an alarm."), TR("Il dit seulement « ça bouge » ou « rien » : ni qui, ni où. Quelqu'un d'immobile devient invisible.", "It only says “movement” or “nothing”: not who, not where. Someone standing still becomes invisible.")],
  sol: [TR("Une sonde à planter dans la terre, qui indique si elle est sèche ou humide.", "A probe you push into the soil, which tells you whether it is dry or wet."), TR("Un arrosage automatique, ou une alerte quand ta plante a soif.", "Automatic watering, or an alert when your plant is thirsty."), TR("Note ses valeurs dans une terre sèche puis bien arrosée : chaque sonde a les siennes.", "Note its readings in dry soil, then well-watered soil: every probe has its own.")],
  joy: [TR("Le même manche que sur une manette : deux potentiomètres, un pour chaque direction, et un bouton quand tu appuies dessus.", "The same stick as on a gamepad: two potentiometers, one per direction, plus a button when you press it."), TR("Piloter un robot, une caméra ou un jeu.", "Steering a robot, a camera or a game."), TR("Il lui faut deux entrées analogiques. Au repos, il donne environ 50 % sur chaque axe.", "It needs two analog inputs. At rest, it reads about 50% on each axis.")],
  servo: [TR("Un moteur qui va se placer à un angle précis et y reste, au lieu de tourner sans fin.", "A motor that moves to a precise angle and holds it, instead of spinning endlessly."), TR("Un bras de robot, une barrière, le volant d'une voiture miniature.", "A robot arm, a barrier, the steering of a model car."), TR("Il va de 0 à 180°. Trois fils : deux pour l'alimenter, un pour lui donner l'angle.", "It goes from 0 to 180°. Three wires: two for power, one to tell it the angle.")],
  relais: [TR("Un interrupteur mécanique que ta carte actionne à distance : tu entends son « clac ».", "A mechanical switch your board flips for you: you can hear it click."), TR("Allumer une pompe, un ventilateur ou une lampe basse tension.", "Turning on a pump, a fan or a low-voltage lamp."), TR("NO est coupé au repos, NC est relié au repos. Il ne sait faire que tout ou rien, pas varier une vitesse.", "NO is open at rest, NC is connected at rest. It only does on or off, it cannot vary a speed.")],
  pont: [TR("Un intermédiaire entre la carte et un moteur : la carte donne l'ordre, lui fournit le courant.", "A go-between for the board and a motor: the board gives the order, it supplies the current."), TR("Faire avancer et reculer un petit robot, en réglant sa vitesse.", "Driving a small robot forward and backward, and setting its speed."), TR("Différence avec un relais : il inverse le sens et règle la vitesse. Réserve-le aux petits moteurs.", "Unlike a relay, it reverses direction and sets speed. Keep it for small motors.")],
  buzzer: [TR("Un petit haut-parleur qui bipe tout seul dès qu'on l'alimente.", "A small speaker that beeps on its own as soon as it gets power."), TR("Une alarme, un minuteur, le bip d'un appareil.", "An alarm, a timer, an appliance beep."), TR("Une seule note possible. Pour jouer une mélodie, prends le piézo.", "Only one note is possible. To play a tune, use the piezo.")],
  oled: [TR("Un petit écran net, dont chaque point s'éclaire tout seul.", "A small, sharp screen where each dot makes its own light."), TR("Afficher une mesure, un menu ou un dessin sur un petit objet.", "Showing a reading, a menu or a drawing on a small device."), TR("Il se branche avec deux fils de données, SDA et SCL. Il accepte le 3,3 V, donc il va avec toutes les cartes.", "It connects with two data wires, SDA and SCL. It accepts 3.3 V, so it works with every board.")],
  lcd: [TR("Un écran qui affiche deux lignes de 16 caractères, comme sur une vieille photocopieuse.", "A screen that shows two lines of 16 characters, like on an old photocopier."), TR("Afficher un texte ou une mesure, lisible de loin.", "Showing text or a reading you can see from a distance."), TR("Il affiche des lettres et des chiffres, pas des dessins libres. Pour ça, prends l'OLED.", "It shows letters and numbers, not free drawings. For that, use the OLED.")],
  neo: [TR("Huit LED de couleur commandées par un seul fil. Chacune contient une puce qui peut lui donner sa propre couleur.", "Eight color LEDs controlled by a single wire. Each one holds a chip that can give it its own color."), TR("Un éclairage d'ambiance, une barre de niveau, des décorations.", "Mood lighting, a level bar, decorations."), TR("Dans l'atelier, les huit prennent la même couleur. En blanc à fond, elles consomment beaucoup : jusqu'à environ 0,5 A.", "In the workshop, all eight take the same color. At full white they draw a lot: up to about 0.5 A.")]
}).map(([t, [quoi, sert, retenir]]) => [t, { quoi, sert, retenir }]));
