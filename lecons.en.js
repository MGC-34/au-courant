/* English version of the lessons. Same lessons, same exercises and same order as lecons.js:
   progress is stored by lesson id and exercise number, so never reorder one file without the other. */
const CHAPITRES_EN = [
{ t: "The basics", s: "Current, voltage, resistance and the law that ties them together.", l: [
  { id: "courant", t: "Current", but: "What flows through a wire, and why it needs a loop.",
    c: [
      { h: "Charges on the move", p: `<p>In a copper wire, electrons are free to move. When they all drift in the same direction, there is an <b>electric current</b>.</p><p>The size of the current tells you how much charge passes every second. It is written <b>I</b> and measured in <b>amperes (A)</b>, or amps. A small LED needs about 10 milliamps: 10 mA, which is 0.01 A.</p>` },
      { h: "It needs a closed loop", p: `<p>Current leaves the battery, goes through the components and returns to the battery. If the loop is broken anywhere, it stops <b>everywhere</b> at once.</p><p>That is all a switch does: open or close the loop.</p>`, fig: boucle("9 V", [["INT", "open"]], ["LAMPE", "off"]) },
      { h: "Which way current flows", p: `<p>By convention, current is drawn <b>from + to −</b> outside the battery. Electrons actually travel the other way, but the convention was set before they were discovered and everyone kept it.</p><p>In this app, as on every schematic, current flows from + to −.</p>` }],
    x: [
      Q("What is the unit of electric current?", ["The ampere", "The volt", "The ohm", "The watt"], "Current, I, is measured in amperes (A)."),
      Q("The switch is open. What does the lamp do?", ["It stays off", "It glows at half brightness", "It shines normally"], "The loop is broken: no current flows, not even in the part connected to +.", boucle("9 V", [["INT", ""]], ["LAMPE", ""])),
      N(() => { const m = au([5, 20, 50, 150, 250, 500]); return { q: `Convert ${m} mA to amps.`, a: m / 1000, u: "A", e: `1 A = 1000 mA, so ${m} ÷ 1000 = ${nb(m / 1000)} A.` }; }),
      V("By convention, current flows from + to − outside the battery.", true, "This is conventional current, used on every schematic."),
      V("In a simple loop, there is less current after the lamp than before it.", false, "Current is not used up: the same amount returns to the battery. It is energy that is handed over to the lamp."),
      Q("You cut the wire between the lamp and the − of the battery. What happens?", ["The lamp goes out", "The lamp stays on because the + is still connected", "The lamp gets brighter"], "It doesn't matter where the break is: without a closed loop, there is no current.")],
    r: ["Current, I, is measured in amperes (A). 1 A = 1000 mA.", "No closed loop, no current.", "Conventional direction: from + to −.", "Current is not used up; it is the same all the way around a simple loop."] },
  { id: "tension", t: "Voltage", but: "The push that gets current moving.",
    c: [
      { h: "A difference between two points", p: `<p>Picture two water tanks at different heights, joined by a pipe: water flows because of the <b>difference</b> in height. <b>Voltage</b> plays that role for current.</p><p>It is written <b>V</b> and measured in <b>volts (V)</b>. An AA battery gives 1.5 V, a standard USB port 5 V, a rectangular battery 9 V.</p>` },
      { h: "Ground, the zero point", p: `<p>Voltage is always measured <b>between two points</b>. To keep things simple, we pick one reference point and call it 0 V: this is <b>ground</b>, or GND.</p><p>“This point is at 5 V” means “5 V above ground”. Ground is usually connected to the − of the power supply.</p>`, fig: `<div class="un-symbole">${sym("GND")}<span>Ground (GND)</span></div>` },
      { h: "What is safe, and what is not", p: `<p>With batteries and USB, you can touch your circuit with no risk of electric shock. A short circuit, however, can get very hot, especially with a lithium battery.</p><p class="alerte"><b>Mains voltage (120 or 230 V) can kill.</b> Never open a device that is plugged in, and never build anything connected directly to a wall outlet. Everything we do here runs on 12 V or less.</p>` }],
    x: [
      Q("Voltage is measured…", ["Between two points", "At a single point, with no reference", "Only inside the battery"], "It is always a difference. When only one point is mentioned, the other one is ground."),
      P("Match each source to its usual voltage.", [["AA battery", "1.5 V"], ["Standard USB port", "5 V"], ["Rectangular battery", "9 V"], ["Wall outlet", "120 or 230 V"]], "The first three are good for learning. The wall outlet never is."),
      N(() => { const n = au([2, 3, 4, 6]); return { q: `You connect ${n} AA batteries of 1.5 V end to end (the + of one against the − of the next). What voltage do you get?`, a: n * 1.5, u: "V", e: `End to end, voltages add up: ${n} × 1.5 = ${nb(n * 1.5)} V.` }; }),
      V("There can be a voltage across a battery even when no current is flowing.", true, "A battery sitting on the table still has 9 V between its terminals. Without a closed loop, the current is zero."),
      F("Which symbol stands for ground?", ["GND", "PILE", "C", "FUS"], "Three lines, each shorter than the last: this is ground, the 0 V reference."),
      Q("Which circuit should a beginner never build?", ["One connected directly to a wall outlet", "An LED on a 9 V battery with its resistor", "A circuit powered by USB"], "Mains voltage can kill. Stick to batteries or a ready-made low-voltage power supply.")],
    r: ["Voltage is measured in volts (V), always between two points.", "Ground (GND) is the reference: 0 V.", "Batteries placed end to end add their voltages.", "Stay away from mains voltage."] },
  { id: "resistance", t: "Resistance", but: "What holds current back, and why that is useful.",
    c: [
      { h: "Holding current back", p: `<p>Some materials let current through easily: these are <b>conductors</b>, such as copper. Others block it almost completely: these are <b>insulators</b>, such as plastic.</p><p><b>Resistance</b> measures how hard it is to get through. It is written <b>R</b> and given in <b>ohms (Ω)</b>.</p>` },
      { h: "The component", p: `<p>A <b>resistor</b> is a small part with two leads, made to hold current back by a precise amount. We use it to protect an LED, adjust a level or set a voltage.</p><p>It has no direction: you can connect it either way around.</p>`, fig: resistance([4, 7, 1]) + sym("R") },
      { h: "Kilo and mega", p: `<p>Values range from a few ohms to several million. We shorten them:</p><ul><li>1 kΩ = 1,000 Ω</li><li>1 MΩ = 1,000,000 Ω</li></ul><p>On schematics you will also see “4k7”: the k takes the place of the decimal point, so 4.7 kΩ.</p>` }],
    x: [
      Q("As resistance goes up, the current gets…", ["Lower", "Higher", "Faster"], "At the same voltage, a high resistance lets less current through."),
      N(() => { const k = au([1, 2.2, 4.7, 10, 22, 47]); return { q: `How many ohms are there in ${nb(k)} kΩ?`, a: k * 1000, u: "Ω", e: `1 kΩ = 1000 Ω, so ${nb(k)} × 1000 = ${nb(k * 1000)} Ω.` }; }),
      Q("What does “4k7” mean on a schematic?", ["4.7 kΩ", "47 kΩ", "4,007 Ω", "470 Ω"], "The letter replaces the decimal point: 4k7 = 4.7 kΩ = 4700 Ω."),
      P("Conductor or insulator? Match each material to its use.", [["Copper", "Electrical wire"], ["Plastic", "Sleeve around the wire"], ["Tin", "Solder"], ["Carbon", "Film inside resistors"]], "Plastic insulates; copper and tin conduct; carbon conducts less well, which is why it is used in resistors."),
      V("A resistor must be connected in a particular direction.", false, "It is not polarized: both ways around are the same."),
      F("Which one is the resistor symbol?", ["R", "FUS", "L", "C"], "A plain rectangle (the international standard). The fuse looks similar, but a line runs through it. On American schematics, the resistor is a zigzag.")],
    r: ["Resistance, R, is measured in ohms (Ω).", "1 kΩ = 1000 Ω; 1 MΩ = 1,000,000 Ω; 4k7 = 4.7 kΩ.", "The higher R is, the less current gets through.", "A resistor can be connected either way around."] },
  { id: "ohm", t: "Ohm's law", but: "V = I × R: the formula you will use every day.",
    c: [
      { h: "Three quantities, one relationship", p: `<p>Voltage, resistance and current are tied together by a single formula:</p><p class="formule">V = I × R</p><p>with V in volts, I in <b>amps</b> and R in <b>ohms</b>. Rearrange it depending on what you are looking for:</p><p class="formule">I = V ÷ R &nbsp;&nbsp; R = V ÷ I</p>` },
      { h: "Try it", p: `<p>Raise the voltage: the current goes up. Raise the resistance: it goes down. The dots show conventional current.</p>`, labo: "ohm" },
      { h: "The units trap", p: `<p>The classic mistake is mixing up mA and A. Example with 9 V and 450 Ω:</p><p class="formule">I = 9 ÷ 450 = 0.02 A = 20 mA</p><p>A handy shortcut: volts divided by <b>kΩ</b> give <b>mA</b> directly. 9 V ÷ 0.45 kΩ = 20 mA.</p>` }],
    x: [
      N(() => { const [u, r] = au([[9, 900], [5, 250], [12, 600], [9, 450], [6, 300], [5, 1000]]); return { q: `A ${ohm(r)} resistor is connected across ${u} V. How much current flows through it, in mA?`, a: u / r * 1000, u: "mA", e: `I = V ÷ R = ${u} ÷ ${r} = ${nb(u / r)} A, which is ${nb(u / r * 1000)} mA.` }; }),
      N(() => { const [r, m] = au([[100, 50], [200, 20], [1000, 5], [470, 10], [330, 10], [50, 100]]); return { q: `${m} mA flows through a ${ohm(r)} resistor. What is the voltage across it?`, a: r * m / 1000, u: "V", e: `V = I × R = ${nb(m / 1000)} × ${r} = ${nb(r * m / 1000)} V.` }; }),
      N(() => { const [u, m] = au([[5, 10], [9, 30], [12, 40], [6, 20], [3, 15], [10, 5]]); return { q: `You want ${m} mA from ${u} V. Which resistance should you choose?`, a: u / m * 1000, u: "Ω", e: `R = V ÷ I = ${u} ÷ ${nb(m / 1000)} = ${nb(u / m * 1000)} Ω.` }; }),
      Q("You double the voltage without changing the resistance. The current…", ["Doubles", "Is halved", "Stays the same", "Is multiplied by four"], "I = V ÷ R: if V doubles, I doubles too."),
      Q("Which formula is correct?", ["I = V ÷ R", "I = R ÷ V", "I = V × R", "R = V × I"], "Start from V = I × R and divide both sides by R."),
      V("9 V across 1 kΩ gives 9 mA.", true, "Volts ÷ kΩ = mA: 9 ÷ 1 = 9 mA.")],
    r: ["V = I × R, I = V ÷ R, R = V ÷ I.", "Volts, ohms, amps: convert mA before calculating.", "Shortcut: V ÷ kΩ = mA."] }] },

{ t: "Reading and measuring", s: "Schematics, colors, breadboard and multimeter.", l: [
  { id: "schema", t: "Reading a schematic", but: "The common symbols and what the lines tell you.",
    c: [
      { h: "A map of connections", p: `<p>A schematic shows <b>what is connected to what</b>, not where the parts physically sit. A line is a wire: everything connected to the same line is at the same electrical point.</p>`, fig: BOUCLE_LED },
      { h: "Symbols to know", p: `<p>About ten symbols are enough to read most beginner circuits.</p>`, fig: `<div class="grille-symboles">${["PILE", "R", "LED", "C", "INT", "LAMPE", "MOT", "GND"].map(n => `<div>${sym(n)}<span>${SYM[n].nom}</span></div>`).join("")}</div>` },
      { h: "Junction dots and grounds", p: `<p>When two wires cross, a <b>black dot</b> means they are connected. Without a dot, they pass over each other without touching.</p><p>All the ground symbols on a schematic are connected together, even if no line joins them. The same goes for every “+5 V”.</p>`, fig: schema(300, 110, ["M30 55H120M75 15V95", "M180 55H270M225 15V95", { pt: 1, x: 75, y: 55 }, { t: "connected", x: 75, y: 109, a: "middle" }, { t: "separate", x: 225, y: 109, a: "middle" }]) }],
    x: [
      F("Find the capacitor.", ["C", "PILE", "INT", "R"], "Two plates of equal length. On the battery, the two lines have different lengths."),
      F("Find the LED.", ["LED", "D", "LDR", "LAMPE"], "It is a diode with two arrows pointing outward: the light it gives off."),
      Q("What is this component?", ["An open switch", "A diode", "A fuse", "An inductor"], "The arm is raised: the contact is open and no current gets through.", sym("INT")),
      P("Match each symbol to its name.", [[sym("R"), "Resistor"], [sym("MOT"), "Motor"], [sym("GND"), "Ground"], [sym("L"), "Inductor"]], "Rectangle, circled M, shrinking lines, loops."),
      V("Two wires that cross with a black dot are connected.", true, "The dot marks the junction. Without it, there is no contact."),
      Q("Two ground symbols are drawn at opposite ends of a schematic. Are they connected?", ["Yes, always", "No, a line is missing", "Only if you add a resistor"], "That is the whole point: ground saves you from drawing dozens of return wires."),
      Q("On the battery symbol, which line is the +?", ["The long, thin one", "The short, thick one", "Neither"], "Long = plus. It takes more ink, just like writing a + sign.", sym("PILE"))],
    r: ["A schematic shows connections, not the physical layout.", "Black dot = connected wires.", "All ground symbols are connected together.", "Battery: the long line is the +."] },
  { id: "couleurs", t: "The color code", but: "Read a resistor's value from its bands.",
    c: [
      { h: "Ten colors, ten digits", p: `<p>Resistors are too small to carry readable print. Their value is painted on as colored bands instead.</p>`, fig: `<ol class="nuancier" start="0">${COULEURS.map((c, i) => `<li><i style="background:${c[1]}"></i><b>${i}</b> ${c[0]}</li>`).join("")}</ol>` },
      { h: "Two digits, then zeros", p: `<p>Hold the resistor with the <b>gold</b> band on the right. Then read from left to right:</p><ul><li>band 1: first digit</li><li>band 2: second digit</li><li>band 3: how many zeros to add</li><li>band 4: tolerance (gold = ±5%)</li></ul><p>Here: yellow 4, violet 7, brown 1 zero, which makes <b>470 Ω</b>.</p>`, fig: resistance([4, 7, 1]) },
      { h: "Try it", p: `<p>Choose the colors of the three bands and watch the value.</p>`, labo: "couleurs" }],
    x: [
      { k: "bandes", g: () => ({ v: au([[1, 0, 2], [2, 2, 1], [3, 3, 1], [4, 7, 1], [4, 7, 2], [1, 0, 3], [2, 2, 2], [6, 8, 1], [1, 5, 3]]) }) },
      N(() => { const b = au([[1, 0, 1], [2, 2, 1], [3, 3, 1], [4, 7, 1], [1, 0, 2], [6, 8, 1], [5, 6, 1]]); return { q: "What is the value of this resistor?", fig: resistance(b), a: valBandes(b), u: "Ω", e: `${b.map(i => COULEURS[i][0]).join(", ")}: ${b[0]}, ${b[1]}, then ${b[2]} zero${b[2] > 1 ? "s" : ""}, which makes ${nb(valBandes(b))} Ω.` }; }),
      N(() => { const b = au([[1, 0, 3], [4, 7, 2], [2, 2, 3], [3, 3, 3], [2, 2, 2], [4, 7, 3]]); return { q: "Give its value in kΩ.", fig: resistance(b), a: valBandes(b) / 1000, u: "kΩ", e: `${b.map(i => COULEURS[i][0]).join(", ")} = ${nb(valBandes(b))} Ω = ${nb(valBandes(b) / 1000)} kΩ.` }; }),
      P("Match each color to its digit.", [["Brown", "1"], ["Red", "2"], ["Yellow", "4"], ["Violet", "7"]], "Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, gray 8, white 9."),
      Q("What does the gold band at the end mean?", ["A tolerance of ±5%", "A luxury resistor", "Five more zeros", "The side that goes to +"], "A 100 Ω resistor at ±5% measures between 95 and 105 Ω."),
      O("Put these colors in order, from the lowest value to the highest.", ["Black", "Red", "Yellow", "Blue", "White"], "0, 2, 4, 6, 9. In the middle, the colors follow the order of the rainbow.")],
    r: ["Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, gray 8, white 9.", "Two digits, then the number of zeros.", "Gold band on the right: ±5% tolerance."] },
  { id: "plaque", t: "The breadboard", but: "Build a circuit without soldering.",
    c: [
      { h: "Holes that are already connected", p: `<p>A <b>breadboard</b> lets you put a circuit together by pushing leads into holes. Under the surface, metal strips connect some of the holes.</p><p>Click a hole to see which others it is connected to.</p>`, labo: "plaque" },
      { h: "The rule", p: `<ul><li>In the center, each <b>column of 5 holes</b> (a to e, or f to j) is connected.</li><li>The central <b>groove</b> splits the column in two: e and f do not touch.</li><li>The <b>+</b> and <b>−</b> rails run the full length of the board: they carry the power.</li></ul><p>On some large breadboards, the + and − rails are split in the middle. Check before you rely on them.</p>` },
      { h: "The beginner's mistake", p: `<p>If both leads of a component are in the <b>same column</b>, the strip connects them: the component is shorted out and does nothing.</p><p>Put each lead in a different column. Integrated circuits, on the other hand, sit astride the groove.</p>` }],
    x: [
      { k: "vf", g: trous }, { k: "vf", g: trous },
      Q("Both leads of a resistor are in column 5, holes a and c. What is the result?", ["It is shorted out", "It works normally", "Its value doubles"], "Holes a to e of the same column are already connected: the current goes through the strip.", plaque([[5, "a"], [5, "c"]])),
      Q("What is the central groove for?", ["Separating the two halves so an integrated circuit can sit across it", "Routing the wires", "Snapping the board in two"], "That way, each pin of the integrated circuit gets its own column."),
      V("The top + rail is automatically connected to the bottom + rail.", false, "You need to add a wire if you want + on both sides."),
      Q("Where does the battery usually go?", ["On the + and − rails", "In the groove", "Both wires in the same column"], "The two rails carry power along the whole board. Putting both wires in the same column would cause a short circuit.")],
    r: ["Connected columns of 5 holes: a–e on one side, f–j on the other.", "The groove separates the two halves.", "+ and − rails: power, along the whole board.", "Never put both leads of a component in the same column."] },
  { id: "multimetre", t: "The multimeter", but: "Measure without damaging anything.",
    c: [
      { h: "Three basic measurements", p: `<ul><li><b>Voltage (V)</b>: one probe on each side of the component, circuit on. This is called measuring “in parallel”.</li><li><b>Resistance (Ω)</b>: circuit <b>off</b>, component disconnected if possible.</li><li><b>Current (A)</b>: you must <b>open</b> the circuit and insert the multimeter into it. This is called measuring “in series”.</li></ul>` },
      { h: "Move the probes", p: `<p>The black lead goes to COM, the red one to VΩ. Here, choose where to place each probe and read the voltage.</p>`, labo: "multimetre" },
      { h: "Continuity, and the mistake to avoid", p: `<p><b>Continuity</b> mode beeps when two points are connected. It is the perfect tool for finding a broken wire, with the circuit off.</p><p class="alerte"><b>Never connect an ammeter directly across a battery.</b> It behaves like a plain wire: that is a short circuit, and its fuse blows.</p>` }],
    x: [
      Q("How do you measure the voltage across a lit LED?", ["One probe on each side of the LED", "By cutting the wire and inserting the multimeter", "By turning the circuit off first"], "Voltage is measured in parallel, with the circuit powered."),
      Q("And to measure the current flowing through it?", ["Open the loop and insert the multimeter", "One probe on each side of the LED", "A single probe on the +"], "The current has to flow through the meter, so it goes in series."),
      V("You measure a resistor with the circuit powered.", false, "The multimeter sends its own tiny current: an outside supply spoils the reading and can damage the meter."),
      Q("The multimeter shows −5 V instead of 5 V. What should you do?", ["Nothing serious: the probes are swapped", "Replace the circuit's battery", "The circuit is shorted"], "The sign only tells you that the red probe is on the lower side."),
      P("Match each need to the right mode.", [["Is this battery still good?", "Voltage (V)"], ["Broken wire?", "Continuity (beep)"], ["Value of a resistor?", "Ohmmeter (Ω)"], ["How much does the circuit draw?", "Current (A)"]], "Each question has its own mode, and its own way of placing the probes."),
      Q("Why should you never connect an ammeter across a battery?", ["It behaves like a wire: short circuit", "The reading would be too low", "The battery would recharge"], "Its internal resistance is almost zero, so the current becomes huge."),
      F("Which symbol stands for a voltmeter?", ["VOLT", "AMP", "MOT", "LAMPE"], "A circle with a V. It is drawn in parallel with the component.")],
    r: ["Voltage: in parallel, circuit on.", "Current: in series, by opening the loop.", "Resistance and continuity: circuit off.", "Never put an ammeter directly across a battery."] }] },

{ t: "Combining resistors", s: "Series, parallel, voltage divider and power.", l: [
  { id: "serie", t: "In series", but: "One after another: resistances add up.",
    c: [
      { h: "A single path", p: `<p>Two components are <b>in series</b> when the current has to go through one and then the other, with no alternative. The current is therefore <b>the same</b> in both.</p><p class="formule">Rtotal = R1 + R2</p>`, fig: SERIE },
      { h: "The voltage is shared", p: `<p>The voltages across the resistors add up to the battery voltage. The larger resistor takes the larger share.</p><p>This is <b>Kirchhoff's voltage law</b>: go around a loop, and what the battery supplies is exactly what the components use.</p>` },
      { h: "Compare series and parallel", p: `<p>Change the values and switch from one circuit to the other. Parallel is covered in detail in the next lesson.</p>`, labo: "association" }],
    x: [
      N(() => { const a = au([100, 220, 330, 470]), b = au([100, 220, 680, 1000]); return { q: `R1 = ${a} Ω and R2 = ${b} Ω in series. What is the total resistance?`, fig: SERIE, a: a + b, u: "Ω", e: `In series, add them up: ${a} + ${b} = ${a + b} Ω.` }; }),
      Q("In a series circuit, the current is…", ["The same everywhere", "Stronger near the +", "Shared between the resistors"], "There is only one path. It is the voltage that is shared."),
      N(() => { const p = au([9, 12, 5]), u = au([1, 2, 3, 4]); return { q: `The battery is ${p} V. R1 has ${u} V across it. How much does R2 have?`, fig: SERIE, a: p - u, u: "V", e: `The total must be ${p} V: ${p} − ${u} = ${p - u} V.` }; }),
      Q("Two lamps in series: one burns out and breaks the circuit. The other one…", ["Goes out too", "Gets brighter", "Doesn't change"], "There is a single path: once it is broken, nothing gets through."),
      N(() => { const [u, a, b] = au([[9, 100, 200], [12, 400, 200], [5, 330, 170], [9, 680, 220]]); return { q: `${u} V battery, R1 = ${a} Ω and R2 = ${b} Ω in series. What is the current, in mA?`, a: u / (a + b) * 1000, u: "mA", e: `Rtotal = ${a + b} Ω. I = ${u} ÷ ${a + b} = ${nb(u / (a + b))} A = ${nb(u / (a + b) * 1000)} mA.` }; }),
      V("Adding a resistor in series increases the total resistance.", true, "You are adding one more obstacle on the same path.")],
    r: ["Series: a single path, the same current everywhere.", "Rtotal = R1 + R2 + …", "Voltages add up: their sum is the battery voltage."] },
  { id: "parallele", t: "In parallel", but: "Several paths: the current splits.",
    c: [
      { h: "Current has a choice", p: `<p>Two components are <b>in parallel</b> when their two ends are connected to the same two points. They therefore have <b>the same voltage</b>.</p>`, fig: PARALLELE },
      { h: "More paths, less resistance", p: `<p>Adding a path makes it easier to get through: the total resistance is <b>always lower</b> than the smaller of the two.</p><p class="formule">Rtotal = (R1 × R2) ÷ (R1 + R2)</p><p>Two equal resistors in parallel: half the value of one.</p>` },
      { h: "Kirchhoff's current law", p: `<p>At a junction, the current coming in equals the sum of the currents going out. Nothing gets lost.</p><p>In your home, all the outlets are in parallel: every appliance gets the full mains voltage, and you can turn one off without cutting the others.</p>` }],
    x: [
      N(() => { const r = au([100, 200, 1000, 440, 660]); return { q: `Two ${r} Ω resistors in parallel. What is the total resistance?`, fig: PARALLELE, a: r / 2, u: "Ω", e: `Two equal values: divide by two, which gives ${r / 2} Ω.` }; }),
      N(() => { const [a, b] = au([[30, 60], [20, 30], [60, 120], [40, 120], [300, 600]]); return { q: `R1 = ${a} Ω and R2 = ${b} Ω in parallel. What is the total resistance?`, a: a * b / (a + b), u: "Ω", e: `(${a} × ${b}) ÷ (${a} + ${b}) = ${nb(a * b)} ÷ ${a + b} = ${nb(a * b / (a + b))} Ω.` }; }),
      Q("In parallel, what is the same for every component?", ["The voltage", "The current", "The resistance"], "Their ends are connected to the same two points."),
      N(() => { const a = au([10, 15, 20]), b = au([5, 25, 30]); return { q: `${a} mA flows through R1 and ${b} mA through R2, in parallel. How much does the battery supply?`, a: a + b, u: "mA", e: `Kirchhoff's current law: ${a} + ${b} = ${a + b} mA.` }; }),
      V("A 1 kΩ resistor in parallel with a 100 Ω one gives more than 100 Ω.", false, "The total is always below the smaller value: here, about 91 Ω."),
      Q("Why are the outlets in a house wired in parallel?", ["Every appliance gets the same voltage and works on its own", "To use less electricity", "So that everything turns off together"], "In series, unplugging one lamp would cut off the whole house.")],
    r: ["Parallel: same voltage, the current splits.", "Rtotal = (R1 × R2) ÷ (R1 + R2), always lower than the smaller value.", "Kirchhoff's current law: current in = sum of the currents out."] },
  { id: "diviseur", t: "The voltage divider", but: "Two resistors to get the voltage you want.",
    c: [
      { h: "Taking a share of the voltage", p: `<p>Two resistors in series share the voltage. Tap in <b>between the two</b> and you get part of the input voltage.</p><p class="formule">Vout = Vin × R2 ÷ (R1 + R2)</p>`, fig: DIVISEUR },
      { h: "The potentiometer", p: `<p>A <b>potentiometer</b> is an adjustable divider: a wiper slides along a resistive track. Turning the knob changes the shares of R1 and R2.</p><p>It is the volume knob on an amp, or the controls on a synth.</p>`, labo: "diviseur" },
      { h: "Its limit", p: `<p>A divider is for creating a <b>signal</b>, not for powering a motor or an LED. Whatever you connect to the output ends up in parallel with R2 and drags the voltage down.</p><p>With a sensor whose resistance varies, such as a photoresistor, the divider turns light into voltage.</p>` }],
    x: [
      N(() => { const [v, a, b] = au([[9, 1, 2], [12, 1, 3], [5, 2, 3], [10, 4, 1], [6, 1, 1], [9, 2, 1]]); return { q: `Vin = ${v} V, R1 = ${a} kΩ, R2 = ${b} kΩ. What is Vout?`, fig: DIVISEUR, a: v * b / (a + b), u: "V", e: `${v} × ${b} ÷ (${a} + ${b}) = ${nb(v * b / (a + b))} V.` }; }),
      Q("R1 and R2 are equal. Vout is…", ["Half of Vin", "Vin", "0 V", "Twice Vin"], "Two equal shares: each one takes half.", DIVISEUR),
      Q("R2 is increased. Vout…", ["Goes up", "Goes down", "Doesn't move"], "R2 takes a larger share of the voltage, and Vout is measured across it.", DIVISEUR),
      F("Which symbol is the potentiometer?", ["POT", "R", "LDR", "FUS"], "A resistor with an arrow that stands for the wiper."),
      V("A voltage divider is a good way to power a motor.", false, "The motor ends up in parallel with R2 and the voltage collapses. You need a regulator."),
      Q("Which of these often contains a potentiometer?", ["A volume knob", "A battery", "A fuse"], "It takes a larger or smaller share of the audio signal.")],
    r: ["Vout = Vin × R2 ÷ (R1 + R2).", "A potentiometer is an adjustable divider.", "For signals and sensors, not for supplying power."] },
  { id: "puissance", t: "Power", but: "Why a component heats up, and how to prevent it.",
    c: [
      { h: "Energy per second", p: `<p><b>Power</b> tells you how fast a component converts energy into light, motion or heat. It is written <b>P</b> and measured in <b>watts (W)</b>.</p><p class="formule">P = V × I</p><p>5 V and 2 A: 10 W, like a phone charger.</p>` },
      { h: "Resistors have a limit", p: `<p>A resistor turns everything into heat. Common ones can handle <b>0.25 W</b> (a quarter watt). Beyond that, they turn brown, then burn out.</p><p>You can calculate it directly from the resistance:</p><p class="formule">P = I² × R = V² ÷ R</p>` },
      { h: "Leave some margin", p: `<p>Aim for half the limit. Example: 9 V across 100 Ω gives 9 × 9 ÷ 100 = 0.81 W. A quarter-watt resistor won't survive that.</p><p>With 1 kΩ: 0.081 W. No problem.</p>` }],
    x: [
      N(() => { const [u, i] = au([[5, 2], [12, 3], [9, 0.5], [5, 3], [12, 0.5]]); return { q: `A device running on ${u} V draws ${nb(i)} A. How much power is that?`, a: u * i, u: "W", e: `P = V × I = ${u} × ${nb(i)} = ${nb(u * i)} W.` }; }),
      N(() => { const [u, r] = au([[10, 100], [5, 100], [10, 1000], [5, 50], [12, 144]]); return { q: `There is ${u} V across a ${nb(r)} Ω resistor. How much power does it dissipate?`, a: u * u / r, u: "W", e: `P = V² ÷ R = ${u * u} ÷ ${r} = ${nb(u * u / r)} W.` }; }),
      Q("A quarter-watt resistor has to dissipate 0.8 W. What happens?", ["It overheats and may burn out", "It works normally", "It limits the power by itself"], "It is taking more than three times its limit."),
      N(() => { const [p, u] = au([[10, 5], [24, 12], [6, 12], [18, 9], [60, 12]]); return { q: `A ${p} W lamp runs on ${u} V. How much current does it draw?`, a: p / u, u: "A", e: `I = P ÷ V = ${p} ÷ ${u} = ${nb(p / u)} A.` }; }),
      P("Match each quantity to its unit.", [["Voltage", "Volt"], ["Current", "Ampere"], ["Resistance", "Ohm"], ["Power", "Watt"]], "The four quantities you will use everywhere."),
      V("Doubling the current through a resistor doubles the heat it produces.", false, "P = I² × R: doubling the current multiplies the heat by four.")],
    r: ["P = V × I, in watts (W).", "For a resistor: P = I² × R = V² ÷ R.", "Common resistor: 0.25 W maximum. Leave some margin."] }] },

{ t: "Key components", s: "Diodes, LEDs and capacitors.", l: [
  { id: "diode", t: "The diode", but: "A one-way street for current.",
    c: [
      { h: "It only lets current through one way", p: `<p>A <b>diode</b> lets current flow from the <b>anode</b> to the <b>cathode</b>, and blocks it in the other direction. On the symbol, the triangle points the way the current flows and the bar is the cathode.</p><p>On the component itself, a <b>band</b> marks the cathode.</p>`, fig: `<div class="un-symbole">${sym("D")}<span>anode on the left, cathode on the right</span></div>` },
      { h: "The price of passage", p: `<p>A silicon diode keeps about <b>0.7 V</b> across itself when it conducts. From 5 V, that leaves 4.3 V for the rest of the circuit.</p><p><b>Schottky</b> diodes take less, around 0.3 V.</p>` },
      { h: "What it is for", p: `<ul><li>protecting a circuit against a battery inserted backwards;</li><li>turning alternating current into one-way current: this is <b>rectification</b>;</li><li>absorbing the voltage spikes of a motor;</li><li>clipping the sound in a distortion pedal.</li></ul>` }],
    x: [
      Q("Does the lamp light up?", ["Yes, the diode is the right way around", "No, the diode blocks", "Yes, it works both ways around"], "The triangle points the way the current flows, from + to −.", boucle("9 V", [["D", ""]], ["LAMPE", ""])),
      Q("And here?", ["No, the diode blocks the current", "Yes, normally", "Yes, but twice as bright"], "The bar faces the +: the diode is backwards and nothing gets through.", schema(380, 175, ["M60 40H300V150H60Z", ["PILE", 60, 95, 90, "9 V"], ["D", 180, 40, 180], ["LAMPE", 300, 95, 90]])),
      Q("How do you spot the cathode on a diode?", ["By a painted band", "By the hottest lead", "It is not marked"], "The band matches the bar on the symbol."),
      N(() => { const u = au([5, 9, 12, 3.3]); return { q: `A silicon diode (0.7 V) is in series with a lamp, powered from ${nb(u)} V. How much voltage is left for the lamp?`, a: +(u - .7).toFixed(2), u: "V", e: `${nb(u)} − 0.7 = ${nb(u - .7)} V.` }; }),
      F("Find the plain diode.", ["D", "LED", "C", "NON"], "A triangle and a bar, with no arrows. The NOT gate has a small circle."),
      V("A diode can protect a circuit against a reversed battery.", true, "If the battery is reversed, the diode blocks and nothing burns out.")],
    r: ["Current flows from the anode to the cathode.", "Band on the component = bar on the symbol = cathode.", "Drop of about 0.7 V (silicon)."] },
  { id: "led", t: "The LED", but: "Light an LED without burning it out.",
    c: [
      { h: "A diode that shines", p: `<p>An <b>LED</b> is a diode: it has a direction. The <b>long</b> lead is the anode, on the + side. The short lead, on the flat side of the case, is the cathode.</p><p>It keeps an almost constant voltage across itself: about <b>2 V</b> for a red one, <b>3 V</b> for a blue or white one.</p>` },
      { h: "It needs a resistor", p: `<p>An LED does not limit its own current. Without a resistor, the current shoots up and it burns out.</p><p class="formule">R = (Vbattery − VLED) ÷ I</p><p>9 V battery, red LED, 15 mA: (9 − 2) ÷ 0.015 ≈ 467 Ω. Take 470 Ω, the next standard value up.</p>`, fig: BOUCLE_LED },
      { h: "Try it, without breaking anything", p: `<p>Look for a resistor that gives between 5 and 20 mA.</p>`, labo: "led" }],
    x: [
      N(() => { const [u, i] = au([[5, 10], [9, 10], [12, 20], [5, 15], [9, 20], [12, 10]]); return { q: `${u} V battery, red LED (2 V), and you want ${i} mA. Which resistance?`, fig: boucle(u + " V", [["R", "?"]], ["LED", "2 V"]), a: (u - 2) / i * 1000, u: "Ω", e: `(${u} − 2) ÷ ${nb(i / 1000)} = ${nb((u - 2) / i * 1000)} Ω.` }; }),
      Q("Which lead of an LED goes to the + side?", ["The longer one", "The shorter one", "It doesn't matter"], "The long one is the anode. The flat side of the case marks the cathode."),
      Q("What can happen to an LED connected directly to a 9 V battery?", ["It burns out", "It glows dimly", "Nothing, it limits itself"], "Nothing holds the current back."),
      Q("The calculation gives 467 Ω. Which standard value should you choose?", ["470 Ω", "47 Ω", "4.7 kΩ"], "The next standard value up: the current will be very slightly lower, so there is no risk."),
      V("The resistor can go before or after the LED.", true, "In series, the current is the same everywhere: the order changes nothing."),
      Q("The LED won't light. What should you check first?", ["Which way around it is", "Its color", "The brand of the battery"], "Backwards, it blocks. This is the most common cause.", boucle("9 V", [["R", "470 Ω"]], ["LED", ""]))],
    r: ["Long lead = anode = + side.", "Always a resistor in series: R = (Vbattery − VLED) ÷ I.", "About 2 V for a red one, 3 V for a blue or white one.", "Aim for 5 to 20 mA."] },
  { id: "condensateur", t: "The capacitor", but: "A small reservoir of charge.",
    c: [
      { h: "Two plates face to face", p: `<p>A <b>capacitor</b> is made of two plates separated by an insulator. It stores charge and gives it back when needed.</p><p>Its <b>capacitance</b> is measured in <b>farads (F)</b>. One farad is huge, so we use:</p><ul><li>1 µF = one millionth of a farad</li><li>1 nF = 0.001 µF</li><li>1 pF = 0.001 nF</li></ul>` },
      { h: "Two families", p: `<p><b>Ceramic</b> capacitors, small discs, range from pF to a few µF and have no direction.</p><p><b>Electrolytic</b> capacitors, small cylinders, range from 1 to several thousand µF. They do have a direction: a stripe marks the <b>−</b>.</p><p class="alerte">An electrolytic capacitor connected backwards, or above the voltage printed on it, can burst.</p>`, fig: `<div class="grille-symboles deux"><div>${sym("C")}<span>Ceramic</span></div><div>${sym("CP")}<span>Electrolytic (polarized)</span></div></div>` },
      { h: "What it is for", p: `<ul><li><b>smoothing</b> a power supply: it fills in small dips in voltage;</li><li><b>blocking DC</b> while letting sound through;</li><li><b>creating a delay</b>, together with a resistor.</li></ul><p>Once charged, it no longer lets direct current through.</p>` }],
    x: [
      Q("What is the unit of capacitance?", ["The farad", "The ohm", "The henry", "The watt"], "The farad (F). In practice: µF, nF and pF."),
      N(() => { const n = au([100, 220, 470, 10, 1000]); return { q: `Convert ${nb(n)} nF to µF.`, a: n / 1000, u: "µF", e: `1 µF = 1000 nF, so ${n} ÷ 1000 = ${nb(n / 1000)} µF.` }; }),
      Q("What does the stripe on an electrolytic capacitor mark?", ["The − terminal", "The + terminal", "The maximum voltage"], "Careful: on this type of capacitor, it is the − that is marked."),
      F("Which capacitor is polarized?", ["CP", "C", "PILE", "R"], "The + sign marks the positive terminal."),
      V("Once charged, a capacitor lets direct current through.", false, "It blocks it. Variations, such as sound, get through."),
      Q("Your circuit runs on 12 V. Which capacitor should you choose?", ["One rated 25 V", "One rated 10 V", "One rated 6.3 V"], "The printed voltage is a maximum: you need some margin above 12 V.")],
    r: ["It stores charge. Capacitance in farads: µF, nF, pF.", "Electrolytic: the stripe marks the −.", "The voltage printed on it is a maximum.", "It blocks DC and lets variations through."] },
  { id: "charge", t: "Charging and delay", but: "Resistor + capacitor = time.",
    c: [
      { h: "Filling the reservoir", p: `<p>Through a resistor, a capacitor does not charge all at once: fast at first, then slower and slower.</p><p>The pace is set by the <b>time constant</b>, written τ (tau):</p><p class="formule">τ = R × C</p><p>in seconds, with R in ohms and C in farads. Shortcut: <b>kΩ × µF = milliseconds</b>.</p>` },
      { h: "Watch the curve", p: `<p>After 1 τ, it is <b>63%</b> charged. After 5 τ, we consider it full (99%).</p>`, labo: "rc" },
      { h: "Where you have already met it", p: `<p>The attack and decay of an analog synth envelope, the blinking of a string of lights, the slow fade of a car's interior light: each time, a capacitor is charging or discharging through a resistor.</p>` }],
    x: [
      N(() => { const [r, c] = au([[10, 100], [1, 100], [100, 10], [47, 10], [10, 10], [22, 100]]); return { q: `R = ${r} kΩ and C = ${c} µF. What is τ, in milliseconds?`, a: r * c, u: "ms", e: `kΩ × µF = ms: ${r} × ${c} = ${nb(r * c)} ms, which is ${nb(r * c / 1000)} s.` }; }),
      Q("After a time of 1 τ, the capacitor is charged to about…", ["63%", "50%", "99%", "10%"], "63% after 1 τ, 99% after 5 τ."),
      Q("You want a longer delay. What should you do?", ["Increase R or C", "Decrease R", "Decrease C"], "τ = R × C: the larger either one is, the slower it gets."),
      N(() => { const t = au([1, 2, 0.5, 0.2]); return { q: `τ is ${nb(t)} s. After how many seconds is the capacitor considered full?`, a: 5 * t, u: "s", e: `Count 5 τ: 5 × ${nb(t)} = ${nb(5 * t)} s.` }; }),
      V("Charging proceeds at a constant speed.", false, "It is fast at first, then slows down as the capacitor fills up."),
      Q("On an analog synth, which control relies on this principle?", ["The envelope attack", "The color of the LEDs", "The number of keys"], "Turning the knob changes the resistance, and so the charging time.")],
    r: ["τ = R × C. Shortcut: kΩ × µF = ms.", "63% after 1 τ, full after 5 τ.", "Increasing R or C slows the charging down."] }] },

{ t: "Taking control", s: "Buttons, transistors, motors and power supplies.", l: [
  { id: "bouton", t: "Buttons and pull-ups", but: "Get a clean level when nothing is pressed.",
    c: [
      { h: "Switch or button", p: `<p>A <b>switch</b> stays where you put it. A <b>push button</b> only closes the contact while you press it.</p>`, fig: `<div class="grille-symboles deux"><div>${sym("INT")}<span>Switch</span></div><div>${sym("BP")}<span>Push button</span></div></div>` },
      { h: "The floating input", p: `<p>Connect a chip's input to a button and nothing else: when the button is released, the input is connected <b>to nothing</b>. It picks up interference and reads random values. We say it is <b>floating</b>.</p><p>The solution: a <b>pull-up or pull-down resistor</b>, often 10 kΩ, which sets the level at rest.</p>` },
      { h: "Pulling up", p: `<p>Here, the resistor pulls the input toward +5 V. Button released: 5 V. Button pressed: the input is connected to ground, so 0 V.</p><p>This is the <b>pull-up</b> circuit. The opposite, toward ground, is called a <b>pull-down</b>.</p>`, fig: TIRAGE }],
    x: [
      Q("Button released: what level does the input read?", ["5 V", "0 V", "A random level"], "The resistor pulls the input toward +5 V.", TIRAGE),
      Q("Button pressed: what level does the input read?", ["0 V", "5 V", "2.5 V"], "The button connects the input straight to ground.", TIRAGE),
      Q("What happens without a pull-up or pull-down resistor, button released?", ["The input floats and reads random values", "It always reads 0", "It burns out"], "Nothing sets its level: interference decides."),
      N(() => { const r = au([10, 5, 1]); return { q: `${r} kΩ pull-up on 5 V. How much current flows when you press the button, in mA?`, fig: TIRAGE, a: 5 / r, u: "mA", e: `V ÷ kΩ = mA: 5 ÷ ${r} = ${nb(5 / r)} mA.` }; }),
      F("Find the push button.", ["BP", "INT", "INTF", "C"], "A bar that you push down onto two contacts."),
      V("You can replace the pull-up resistor with a plain wire.", false, "Pressing the button would then connect +5 V straight to ground: short circuit.")],
    r: ["An input connected to nothing floats and reads random values.", "Pull-up: resistor to +, reads 1 at rest.", "Pull-down: resistor to ground, reads 0 at rest.", "Common value: 10 kΩ."] },
  { id: "transistor", t: "The transistor", but: "A small current that controls a large one.",
    c: [
      { h: "An electric faucet", p: `<p>An NPN <b>transistor</b> has three leads: the <b>base</b>, the <b>collector</b> and the <b>emitter</b>. A small current into the base opens the way from collector to emitter.</p><p>It works as a switch with no moving contact, or as an amplifier.</p>`, fig: schema(220, 140, [["NPN", 100, 70], { t: "base", x: 62, y: 62, a: "end" }, { t: "collector", x: 118, y: 42 }, { t: "emitter", x: 118, y: 106 }]) },
      { h: "Try it", p: `<p>Hold the button down: less than a milliamp into the base is enough to light the LED.</p>`, labo: "transistor" },
      { h: "Gain", p: `<p>The ratio between the two currents is called the <b>gain</b> (β, or hFE), often around 100.</p><p class="formule">Icollector = β × Ibase</p><p>This is a maximum: the rest of the circuit may limit the current first. The base always needs its resistor, and it starts to conduct at around <b>0.7 V</b>.</p>`, fig: COMMANDE_NPN }],
    x: [
      Q("Which lead controls an NPN transistor?", ["The base", "The collector", "The emitter"], "A small base current opens the way from collector to emitter."),
      N(() => { const b = au([100, 200, 150]), i = au([0.1, 0.2, 0.5]); return { q: `Gain β = ${b}, base current ${nb(i)} mA. What is the maximum collector current, in mA?`, a: +(b * i).toFixed(3), u: "mA", e: `${b} × ${nb(i)} = ${nb(b * i)} mA.` }; }),
      F("Find the NPN transistor.", ["NPN", "NMOS", "AOP", "LAMPE"], "A circle with the base on the left. The emitter arrow points outward: it is an NPN."),
      Q("No current into the base. The LED is…", ["Off", "On", "Half lit"], "The transistor is off, like an open switch.", COMMANDE_NPN),
      V("You can connect the base straight to +9 V, without a resistor.", false, "The base-emitter junction behaves like a diode: without a resistor, it burns out."),
      Q("Why does a chip use a transistor to light a large LED strip?", ["Its output can only supply a small current", "To change the color", "To save a resistor"], "A chip output gives about 20 mA; an LED strip may need several amps.")],
    r: ["NPN: base (control), collector, emitter.", "Small base current, large collector current: Ic = β × Ib at most.", "Always a resistor on the base. Threshold around 0.7 V."] },
  { id: "mosfet", t: "MOSFETs and motors", but: "Control the things that draw a lot.",
    c: [
      { h: "Controlled by a voltage", p: `<p>A <b>MOSFET</b> is a transistor controlled by a <b>voltage</b> on its <b>gate</b>, with almost no current. Its other two leads are the <b>drain</b> and the <b>source</b>.</p><p>It stays fairly cool even with several amps: ideal for motors and LED strips. With a 5 V board, choose a <b>“logic level”</b> model.</p>`, fig: `<div class="un-symbole">${sym("NMOS")}<span>N-channel MOSFET</span></div>` },
      { h: "The motor's kick", p: `<p>A motor contains coils, and a coil refuses to let its current stop all at once. When you switch it off, it creates a <b>voltage spike</b> that can destroy the transistor.</p><p>So we add a <b>flyback diode</b> in parallel with the motor, cathode on the + side. At switch-off, the current circulates through it and dies away gently.</p>`, fig: ROUE_LIBRE },
      { h: "The relay", p: `<p>A <b>relay</b> is a mechanical switch operated by a coil. It completely isolates the control side from the power side, but it is slow and it clicks.</p><p>Its coil needs a flyback diode too.</p>` }],
    x: [
      Q("How do you control a MOSFET?", ["With the voltage on its gate", "With a strong base current", "With a magnet"], "The gate is insulated: almost no current goes into it."),
      Q("What is the diode in parallel with the motor for?", ["Absorbing the voltage spike at switch-off", "Making the motor spin faster", "Lighting it up"], "It is the flyback diode: it gives the coil's current a path.", ROUE_LIBRE),
      P("Match the equivalent leads.", [["Base", "Gate"], ["Collector", "Drain"], ["Emitter", "Source"]], "NPN transistor on one side, N-channel MOSFET on the other: the roles correspond."),
      F("Find the MOSFET.", ["NMOS", "NPN", "AOP", "ET"], "The gate is separated from the rest by a gap: it is insulated."),
      V("A relay's coil needs a flyback diode too.", true, "Any coil that you switch off creates a voltage spike."),
      Q("What is the advantage of a relay?", ["It fully isolates control from power", "It switches thousands of times per second", "It is silent"], "On the contrary, it is slow and noisy, but the two circuits never touch.")],
    r: ["MOSFET: gate, drain, source. Controlled by voltage.", "Motor or relay: always a flyback diode, cathode on the + side.", "Relay: isolated, but slow and mechanical."] },
  { id: "alim", t: "Clean power", but: "Regulator, decoupling and fuse.",
    c: [
      { h: "The regulator", p: `<p>A <b>regulator</b> gives a fixed voltage even if its input varies. The classic 7805 outputs 5 V from an input of about 7 V or more.</p><p>It is a <b>linear</b> regulator: it turns the excess into heat.</p><p class="formule">Plost = (Vin − Vout) × I</p><p><b>Switching</b> regulators waste far less.</p>` },
      { h: "Decoupling capacitors", p: `<p>A chip draws current in very short bursts. A small <b>100 nF</b> capacitor, placed as close as possible to its power pins, supplies those bursts and prevents mysterious glitches.</p><p>Simple rule: one 100 nF per chip, always.</p>` },
      { h: "Protecting yourself", p: `<p>A <b>fuse</b> melts when the current exceeds its rating, and breaks the loop. It goes in series, right after the + of the power supply.</p><p>The first time you power up, quickly touch the components: if one is burning hot, switch off immediately.</p><p class="alerte">Lithium batteries: never short them, pierce them or charge them without a suitable charger. They can catch fire.</p>` }],
    x: [
      N(() => { const [v, i] = au([[12, 0.5], [9, 0.5], [12, 1], [9, 0.2], [10, 1]]); return { q: `A 5 V linear regulator receives ${v} V and supplies ${nb(i)} A. How many watts does it lose as heat?`, a: +((v - 5) * i).toFixed(3), u: "W", e: `(${v} − 5) × ${nb(i)} = ${nb((v - 5) * i)} W.` }; }),
      Q("Where does a chip's decoupling capacitor go?", ["As close as possible to its power pins", "Next to the battery", "Anywhere on the board"], "Long wires slow the response down: it has to be right next to the chip."),
      Q("What is a typical value for this capacitor?", ["100 nF", "100 F", "1 pF"], "One 100 nF ceramic capacitor per chip."),
      F("Find the fuse.", ["FUS", "R", "POT", "L"], "A rectangle with a line running through it: the wire that melts."),
      Q("How do you connect a fuse?", ["In series, right after the +", "In parallel with the battery", "On a chip's ground"], "All the current must go through it so that it can cut it off."),
      V("A 5 V linear regulator works perfectly well with a 5 V input.", false, "It needs some headroom: about 2 V more for a 7805.")],
    r: ["Linear regulator: loss = (Vin − Vout) × I.", "One 100 nF capacitor per chip, right next to its pins.", "Fuse in series, right after the +."] }] },

{ t: "Signals and sound", s: "Frequencies, filters, amplification and logic.", l: [
  { id: "signal", t: "The signal", but: "When voltage changes over time.",
    c: [
      { h: "DC and AC", p: `<p>A battery gives a <b>direct</b> voltage (DC): it stays constant. A microphone produces an <b>alternating</b> voltage (AC): it rises and falls, going above and below zero.</p><p>To a circuit, that is exactly what sound is: a voltage that varies.</p>` },
      { h: "Frequency and amplitude", p: `<p><b>Frequency</b> counts the cycles per second, in <b>hertz (Hz)</b>. We hear it as pitch. <b>Amplitude</b> is the size of the variation: that is the volume.</p>`, labo: "son" },
      { h: "The period", p: `<p>The <b>period</b>, T, is how long a single cycle lasts.</p><p class="formule">f = 1 ÷ T</p><p>The note A at 440 Hz repeats about every 2.3 ms. The <b>oscilloscope</b> is the instrument that draws these curves.</p>` }],
    x: [
      N(() => { const t = au([1, 2, 5, 10, 20, 4]); return { q: `A signal repeats every ${t} ms. What is its frequency?`, a: 1000 / t, u: "Hz", e: `f = 1 ÷ T = 1 ÷ ${nb(t / 1000)} = ${nb(1000 / t)} Hz.` }; }),
      N(() => { const f = au([50, 100, 200, 500, 1000]); return { q: `How many milliseconds does one cycle last at ${nb(f)} Hz?`, a: 1000 / f, u: "ms", e: `T = 1 ÷ ${f} = ${nb(1 / f)} s, which is ${nb(1000 / f)} ms.` }; }),
      P("Match what you adjust to what you hear.", [["Frequency", "Pitch"], ["Amplitude", "Volume"], ["Waveform", "Timbre"]], "The three basic settings of an oscillator."),
      Q("Which instrument draws the shape of a signal?", ["The oscilloscope", "The multimeter", "The soldering iron"], "The multimeter gives a number; the oscilloscope shows the curve."),
      Q("Which source gives a direct voltage (DC)?", ["A battery", "A microphone", "A wall outlet"], "A wall outlet goes through 50 or 60 cycles per second, depending on the country."),
      V("Doubling the frequency raises the sound by one octave.", true, "440 Hz then 880 Hz: the same note, one octave higher.")],
    r: ["DC: constant voltage. AC: it changes direction.", "Frequency in hertz = pitch; amplitude = volume.", "f = 1 ÷ T."] },
  { id: "filtre", t: "RC filters", but: "Keep the lows or the highs with two components.",
    c: [
      { h: "The capacitor chooses", p: `<p>To a capacitor, a slow signal is almost DC: it holds it back. A fast signal gets through easily.</p><p>In a <b>low-pass</b> filter, the capacitor sends the high frequencies to ground. What is left at the output is the lows.</p>`, fig: PASSE_BAS },
      { h: "Listen", p: `<p>The <b>cutoff frequency</b> marks the boundary. Change the resistance and hear the highs disappear.</p><p class="formule">fc = 1 ÷ (2π × R × C)</p>`, labo: "filtre" },
      { h: "The high-pass", p: `<p>Swap the resistor and the capacitor: only the highs get through. This is a <b>high-pass</b> filter.</p><p>A capacitor in series at the input of an amp does this job: it blocks the DC voltage and lets the sound through.</p>`, fig: PASSE_HAUT }],
    x: [
      Q("Which filter is this?", ["Low-pass", "High-pass", "Band-stop"], "The capacitor connects the output to ground: it sends the highs there.", PASSE_BAS),
      Q("And this one?", ["High-pass", "Low-pass", "It is not a filter"], "The capacitor is in the signal path: it blocks the lows and lets the highs through.", PASSE_HAUT),
      Q("You increase R in an RC filter. The cutoff frequency…", ["Goes down", "Goes up", "Doesn't change"], "R is in the denominator: fc = 1 ÷ (2π × R × C)."),
      Q("Your sound is too bright. Which filter softens it?", ["A low-pass", "A high-pass", "Neither"], "The low-pass removes the highs, like the tone knob on a guitar."),
      V("A capacitor lets high frequencies through more easily than low ones.", true, "The faster the signal varies, the less it is held back."),
      N(() => { const r = au([1, 2, 10, 5]); return { q: `For C = 1 µF, the cutoff is about 160 ÷ R (R in kΩ, result in Hz). What is it with R = ${r} kΩ?`, a: 160 / r, u: "Hz", e: `160 ÷ ${r} = about ${nb(160 / r)} Hz.` }; })],
    r: ["Low-pass: resistor in series, capacitor to ground.", "High-pass: the other way around.", "fc = 1 ÷ (2π × R × C): increasing R or C lowers it."] },
  { id: "aop", t: "The op-amp", but: "Enlarge a small signal with precision.",
    c: [
      { h: "A difference, hugely amplified", p: `<p>An <b>operational amplifier</b> (op-amp) has two inputs, <b>+</b> and <b>−</b>, and one output. It amplifies the difference between the two, hundreds of thousands of times.</p><p>On its own, it is unusable: the slightest difference sends the output to its limit.</p>`, fig: `<div class="un-symbole">${sym("AOP")}<span>− input at the top, + input at the bottom</span></div>` },
      { h: "Negative feedback", p: `<p>Part of the output is sent back to the <b>−</b> input. The op-amp then adjusts its output to keep both inputs <b>at the same voltage</b>. Two resistors set the gain:</p><p class="formule">Gain = 1 + R2 ÷ R1</p><p>This is the <b>non-inverting</b> amplifier. Here, the + input is drawn at the top.</p>`, fig: NON_INV },
      { h: "Saturation", p: `<p>The output cannot go beyond the supply voltage. If the amplified signal ought to go higher, it is <b>clipped</b>: its peaks are cut off flat.</p><p>A flaw in hi-fi; the whole point of an overdrive pedal.</p>` }],
    x: [
      N(() => { const [a, b] = au([[1, 9], [10, 10], [1, 4], [2, 18], [10, 90]]); return { q: `Non-inverting amplifier: R1 = ${a} kΩ, R2 = ${b} kΩ. What is the gain?`, a: 1 + b / a, u: "×", e: `1 + ${b} ÷ ${a} = ${nb(1 + b / a)}.` }; }),
      N(() => { const g = au([10, 5, 20]), m = au([50, 100, 200]); return { q: `A ${m} mV signal goes through an amplifier with a gain of ${g}. What is the output amplitude, in volts?`, a: g * m / 1000, u: "V", e: `${m} × ${g} = ${nb(g * m)} mV = ${nb(g * m / 1000)} V.` }; }),
      F("Find the op-amp.", ["AOP", "NON", "D", "NPN"], "A large triangle with two inputs marked + and −."),
      Q("With negative feedback, what does the op-amp do?", ["It keeps both inputs at the same voltage", "It cuts its own power", "It inverts the colors"], "This is the golden rule for analyzing these circuits (as long as the output isn't saturated)."),
      Q("Powered from 9 V, it ought to output 15 V. What happens?", ["The signal is clipped", "It does output 15 V", "The gain adjusts itself without distortion"], "The output cannot exceed the supply: the peaks are cut off."),
      V("Negative feedback goes back to the − input.", true, "On the + input, the output would run away to its limit.")],
    r: ["An op-amp amplifies the difference between its + and − inputs.", "Feedback to the − input: both inputs stay equal.", "Non-inverting: gain = 1 + R2 ÷ R1.", "The output cannot exceed the supply: beyond that, it clips."] },
  { id: "logique", t: "Logic", but: "0s, 1s and decisions.",
    c: [
      { h: "Only two levels", p: `<p>In <b>digital</b> electronics, a voltage close to 0 V counts as <b>0</b> and a voltage close to the supply counts as <b>1</b>. Small variations no longer matter: that is what makes digital reliable.</p>` },
      { h: "Logic gates", p: `<ul><li><b>AND</b>: output is 1 if <b>both</b> inputs are 1.</li><li><b>OR</b>: output is 1 if <b>at least one</b> input is 1.</li><li><b>NOT</b>: output is the opposite of the input.</li></ul>`, labo: "logique" },
      { h: "Binary", p: `<p>With several bits, we can count. Each position is worth twice the previous one: 1, 2, 4, 8…</p><p class="formule">1011 = 8 + 0 + 2 + 1 = 11</p><p>With 8 bits (one byte), we go from 0 to 255.</p>` }],
    x: [
      { k: "qcm", g: () => { const p = au(["ET", "OU"]), a = au([0, 1]), b = au([0, 1]), s = p === "ET" ? a & b : a | b; return { q: `${p === "ET" ? "AND" : "OR"} gate, inputs ${a} and ${b}. What is the output?`, fig: sym(p), o: [String(s), String(1 - s)], e: p === "ET" ? "AND: it takes two 1s to get a 1." : "OR: a single 1 is enough to get a 1." }; } },
      N(() => { const n = 1 + Math.floor(Math.random() * 15), b = n.toString(2).padStart(4, "0"); return { q: `Convert the binary number ${b} to decimal.`, a: n, u: "", e: `${[...b].map((c, i) => c === "1" ? 8 >> i : 0).filter(Boolean).join(" + ")} = ${n}.` }; }),
      Q("Which gate is this?", ["NOT", "AND", "OR"], "A triangle and a small circle: the circle means “inverted”.", sym("NON")),
      F("Find the AND gate.", ["ET", "OU", "NON", "AOP"], "Flat back and rounded front. The OR gate has a curved back and a pointed front."),
      Q("A machine only starts if the cover is closed and the button is pressed. Which gate?", ["AND", "OR", "NOT"], "Both conditions are required."),
      Q("How many different values can 8 bits hold?", ["256", "8", "16", "255"], "2 to the power of 8 = 256 values, from 0 to 255.")],
    r: ["0 = close to 0 V; 1 = close to the supply voltage.", "AND: all inputs at 1. OR: at least one. NOT: the opposite.", "Binary positions: 8, 4, 2, 1. 8 bits = 256 values."] }] },

{ t: "Toward your projects", s: "Microcontroller, soldering and troubleshooting.", l: [
  { id: "micro", t: "The microcontroller", but: "A small programmable chip, like the one on an Arduino.",
    c: [
      { h: "A brain with pins", p: `<p>A <b>microcontroller</b> is a tiny computer on a chip. It reads inputs, runs your program and drives outputs. An <b>Arduino Uno</b> board has one on it, ready to plug in over USB.</p><p>Each pin can be an <b>input</b> (it reads a voltage) or an <b>output</b> (it sets one).</p>` },
      { h: "Digital or analog", p: `<p>A <b>digital</b> input reads 0 or 1: a button. An <b>analog</b> input measures a value: a potentiometer, a sensor.</p><p>On the Uno, the reading goes from <b>0 to 1023</b> for 0 to 5 V. So 2.5 V gives about 512.</p>` },
      { h: "Your first program", p: `<p>Making an LED blink:</p><pre>void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}</pre><p><b>setup</b> runs once at startup, <b>loop</b> repeats forever. <b>delay(500)</b> waits 500 milliseconds. A pin on the Uno supplies about 20 mA: beyond that, use a transistor.</p>` }],
    x: [
      Q("Which part of the program repeats forever?", ["loop", "setup", "delay"], "setup runs only once, at startup."),
      P("Match each part to its type of connection.", [["Button", "Digital input"], ["Potentiometer", "Analog input"], ["LED", "Digital output"]], "You read a button or a sensor; you control an LED."),
      N(() => { const [v, n] = au([[2.5, 512], [5, 1023], [1.25, 256], [3.75, 767]]); return { q: `On the Uno, 0 to 5 V gives 0 to 1023. Roughly what value do you read for ${nb(v)} V?`, a: n, tol: .02, u: "", e: `${nb(v)} ÷ 5 × 1023 ≈ ${n}.` }; }),
      Q("What does delay(1000) do?", ["A one-second pause", "A 1000-second pause", "1000 blinks"], "The duration is in milliseconds."),
      Q("You want to drive a 500 mA motor. How?", ["With a transistor between the pin and the motor", "Directly from the pin", "On an analog input"], "A pin supplies about 20 mA. The motor would destroy it."),
      O("Put these in order to make a blink.", ["Turn the LED on", "Wait", "Turn the LED off", "Wait again", "Start over"], "Without the second wait, the LED comes back on immediately and looks permanently lit.")],
    r: ["setup: once. loop: forever.", "Digital input: 0 or 1. Analog input on the Uno: 0 to 1023.", "About 20 mA per pin. Beyond that: transistor."] },
  { id: "pwm", t: "PWM", but: "Vary a level by switching on and off very fast.",
    c: [
      { h: "Cheating with time", p: `<p>A digital output only knows 0 V and 5 V. To light an LED halfway, we switch it on and off hundreds of times per second: the eye only sees an average.</p><p>This is <b>PWM</b>, pulse-width modulation.</p>` },
      { h: "The duty cycle", p: `<p>The <b>duty cycle</b> is the share of time spent high.</p><p class="formule">Vaverage = duty cycle × Vsupply</p>`, labo: "pwm" },
      { h: "Where it is used", p: `<p>LED brightness and motor speed. Servo motors also read their position from the width of a pulse. On a synth, the <i>pulse width</i> of a square wave is the same thing, at an audible frequency.</p><p>On Arduino, <b>analogWrite(pin, value)</b> takes a value from <b>0 to 255</b>: 127 gives about 50%.</p>` }],
    x: [
      N(() => { const p = au([20, 40, 50, 60, 80]), v = au([5, 10]); return { q: `${p}% duty cycle on ${v} V. What is the average voltage?`, a: v * p / 100, u: "V", e: `${v} × ${nb(p / 100)} = ${nb(v * p / 100)} V.` }; }),
      N(() => { const [h, t] = au([[2, 10], [5, 20], [3, 4], [1, 2], [6, 8]]); return { q: `The signal stays high for ${h} ms out of a ${t} ms cycle. What is the duty cycle, in %?`, a: h / t * 100, u: "%", e: `${h} ÷ ${t} = ${nb(h / t * 100)}%.` }; }),
      Q("Why don't we see the LED blinking?", ["It is too fast for the eye", "It isn't really blinking", "The resistor smooths the light"], "At several hundred cycles per second, we perceive an average."),
      Q("analogWrite(9, 255) gives…", ["An output that is always high", "An LED that is off", "25% brightness"], "The scale goes from 0 (always low) to 255 (always high)."),
      V("With PWM, the instantaneous voltage is 2.5 V when you set 50% on 5 V.", false, "It is always either 0 or 5 V. Only the average is 2.5 V."),
      Q("Which synth control corresponds to the duty cycle?", ["Pulse width", "Release", "Portamento"], "It changes the width of the square wave, and so its timbre.")],
    r: ["PWM: switching on and off very fast.", "Vaverage = duty cycle × Vsupply.", "Arduino: analogWrite from 0 to 255."] },
  { id: "souder", t: "Soldering", but: "Strong, shiny joints, safely made.",
    c: [
      { h: "Heat the parts, not the solder", p: `<p>Heat <b>the lead and the pad</b> together with the iron for 1 to 2 seconds. Only then feed in the solder: it melts on contact with the parts and spreads.</p><p>Iron at about 320 to 370 °C (610 to 700 °F), with a clean, tinned tip.</p>` },
      { h: "Recognizing a good joint", p: `<p>A good joint looks like a small, smooth <b>volcano</b> rising up the lead. A <b>ball</b> sitting on top is a <b>cold joint</b>: it holds poorly and makes unreliable contact. Reheat it with a little fresh solder.</p><p>A <b>bridge</b> is solder joining two neighboring pads. Remove it with desoldering braid.</p>` },
      { h: "Working without getting hurt", p: `<ul><li>Ventilate the room: flux fumes are an irritant.</li><li>Always put the iron back in its stand.</li><li>Wear safety glasses, especially when trimming leads.</li><li>Wash your hands afterward, particularly with leaded solder.</li><li>Unplug the circuit before soldering.</li></ul>` }],
    x: [
      O("Put the steps in order.", ["Heat the lead and the pad", "Feed in the solder", "Remove the solder", "Remove the iron", "Let it cool without moving it"], "Remove the solder before the iron, otherwise the solder wire gets stuck. Moving the joint while it cools weakens it."),
      Q("What does a good joint look like?", ["A small, smooth volcano", "A ball sitting on the pad", "A black layer"], "The solder must have wetted both the pad and the lead."),
      Q("Two neighboring pads are joined by solder. This is…", ["A bridge, to be removed", "A cold joint", "Normal"], "A bridge creates a short circuit. Desoldering braid soaks it up."),
      V("You melt the solder on the tip, then drop it onto the joint.", false, "The flux burns off and the solder doesn't stick. Heat the parts, then feed in the solder."),
      Q("What should you do with a cold joint?", ["Reheat it with a little fresh solder", "Cover it with glue", "Let it cool for longer"], "The flux in the fresh solder helps you make a clean joint again."),
      Q("What precaution should you take against the fumes?", ["Ventilate the room", "Blow on the joint", "Solder faster"], "Blowing on the joint cools it too quickly and solves nothing.")],
    r: ["Heat the parts, then feed in the solder.", "Good joint: smooth volcano. Ball: cold joint.", "Remove the solder, then the iron.", "Ventilate, wear glasses, wash your hands."] },
  { id: "depanner", t: "Troubleshooting", but: "A method for when nothing works.",
    c: [
      { h: "Start with the power supply", p: `<p>Most beginner faults come from the power supply, a wire or a component placed backwards. Always follow the same order:</p><ol><li>Look: loose wire, backwards component, burn mark?</li><li>Measure the battery voltage <b>with the circuit connected</b>.</li><li>Check that + and ground reach the components.</li><li>Follow the signal, step by step.</li></ol>` },
      { h: "What the measurements tell you", p: `<p>In a <b>broken</b> series loop, no current flows. The resistors therefore have nothing across them, and the full battery voltage appears <b>at the break</b>.</p><p>A <b>shorted</b> component, on the other hand, has 0 V across it even though current is flowing.</p>` },
      { h: "Change one thing at a time", p: `<p>If you change three things and it works, you don't know which one mattered. Change one, test, take a note.</p><p>And split it in half: if the signal is good in the middle of the circuit, the fault is in the second half. Each measurement rules out half the suspects.</p>` }],
    x: [
      O("Where do you start? Put the steps in order.", ["Look over the circuit", "Measure the power supply", "Check that + and ground reach the components", "Follow the signal step by step"], "From the quickest to the longest. Most faults are found in the first two steps."),
      Q("9 V battery, series circuit. The voltmeter reads 9 V across the unlit LED. What is most likely?", ["The LED is broken or backwards", "The battery is dead", "The resistor is shorted"], "The full voltage appears wherever the current is blocked.", BOUCLE_LED),
      Q("The battery reads 9 V on its own, but 3 V once connected. What do you conclude?", ["It is worn out, or the circuit draws too much", "The multimeter is broken", "Everything is normal"], "Always measure under load: a tired battery looks fine with nothing connected."),
      Q("A component gets burning hot as soon as you power up. What do you do first?", ["Switch off the power", "Measure its temperature", "Wait for it to settle"], "Switch off first, investigate later."),
      V("It is better to change several things at once to save time.", false, "You wouldn't know which one was right, and you might add a new fault."),
      Q("The signal is good in the middle of the circuit and bad at the output. Where is the fault?", ["In the second half", "In the first half", "In the power supply at the start"], "Repeat at the middle of that half: you will corner the fault quickly.")],
    r: ["Look, measure the supply, check + and ground, follow the signal.", "Broken loop: the full voltage is at the break.", "Measure the battery under load.", "One change at a time."] }] }
];

const CHAPITRES = TR(CHAPITRES_FR, CHAPITRES_EN);
const LECONS = CHAPITRES.flatMap((c, ci) => c.l.map(l => Object.assign(l, { ch: ci })));
LECONS.forEach((l, i) => l.n = i + 1);
