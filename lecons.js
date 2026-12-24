/* Contenu des leçons.
   Q : choix multiple (la première réponse est la bonne, l'ordre est mélangé à l'affichage)
   V : vrai / faux     N : réponse chiffrée, tirée au hasard à chaque passage
   P : paires          O : remettre dans l'ordre     F : reconnaître un symbole
   B : lire/poser les bandes d'une résistance        T : trous de la plaque d'essai */
const Q = (q, o, e, fig) => ({ k: "qcm", q, o, e, fig });
const V = (q, a, e, fig) => ({ k: "vf", q, a, e, fig });
const N = g => ({ k: "num", g });
const P = (q, p, e) => ({ k: "paires", q, p, e });
const O = (q, o, e) => ({ k: "ordre", q, o, e });
const F = (q, o, e) => ({ k: "symb", q, o, e });
const au = t => t[Math.floor(Math.random() * t.length)];
const nb = n => n.toLocaleString(REGION, { maximumFractionDigits: 3 });
const ohm = r => r >= 1e6 ? nb(r / 1e6) + " MΩ" : r >= 1e3 ? nb(r / 1e3) + " kΩ" : nb(r) + " Ω";

const BOUCLE_LED = boucle("9 V", [["R", "470 Ω"]], ["LED", "LED"]);
const SERIE = boucle("9 V", [["R", "R1"], ["R", "R2"]]);
const PARALLELE = schema(380, 175, ["M60 40H300V150H60Z", "M190 40V150", ["PILE", 60, 95, 90, "9 V"], ["R", 190, 95, 90, "R1"], ["R", 300, 95, 90, "R2"], { pt: 1, x: 190, y: 40 }, { pt: 1, x: 190, y: 150 }]);
const DIVISEUR = schema(330, 220, ["M60 25H190V195H60Z", "M190 110H270", ["PILE", 60, 110, 90, "Vin"], ["R", 190, 65, 90, "R1"], ["R", 190, 155, 90, "R2"], { pt: 1, x: 190, y: 110 }, { t: "Vout", x: 276, y: 115 }]);
const TIRAGE = schema(300, 215, ["M110 28V170", "M110 100H200", ["R", 110, 62, 90, "10 kΩ"], ["BP", 110, 140, 270], ["GND", 110, 188], { t: "+5 V", x: 110, y: 20, a: "middle" }, { pt: 1, x: 110, y: 100 }, { t: TR("vers l'entrée", "to the input"), x: 206, y: 105 }]);
const COMMANDE_NPN = schema(330, 270, ["M190 30V152", "M60 180H150", "M190 208V230", ["LED", 190, 62, 90, "LED"], ["R", 190, 120, 90, "330 Ω"], ["NPN", 180, 180], ["R", 105, 180, 0, "Rb"], ["GND", 190, 238], { t: "+9 V", x: 190, y: 22, a: "middle" }, { t: TR("commande", "control"), x: 60, y: 160, a: "middle" }]);
const ROUE_LIBRE = schema(330, 270, ["M130 30V162", "M130 218V230", "M130 45H230V135H130", ["MOT", 130, 90, 90], ["D", 230, 90, 270, "diode"], ["NMOS", 118, 190], ["GND", 130, 238], { t: "+12 V", x: 130, y: 22, a: "middle" }, "M40 200H88", { t: TR("commande", "control"), x: 40, y: 190, a: "middle" }, { pt: 1, x: 130, y: 45 }, { pt: 1, x: 130, y: 135 }]);
const PASSE_BAS = schema(330, 180, ["M40 45H270", "M190 45V130", ["R", 110, 45, 0, "R"], ["C", 190, 95, 90, "C"], ["GND", 190, 145], { pt: 1, x: 190, y: 45 }, { t: TR("entrée", "input"), x: 34, y: 30 }, { t: TR("sortie", "output"), x: 250, y: 30 }]);
const PASSE_HAUT = schema(330, 180, ["M40 45H270", "M190 45V130", ["C", 110, 45, 0, "C"], ["R", 190, 95, 90, "R"], ["GND", 190, 145], { pt: 1, x: 190, y: 45 }, { t: TR("entrée", "input"), x: 34, y: 30 }, { t: TR("sortie", "output"), x: 250, y: 30 }]);
const NON_INV = schema(380, 240, ["M50 60H140", "M140 80H110V150", "M110 150H230V70", "M200 70H320", "M110 150V215", ["AOPI", 170, 70], ["R", 170, 150, 0, "R2"], ["R", 110, 185, 90, "R1"], ["GND", 110, 225], { pt: 1, x: 110, y: 150 }, { pt: 1, x: 230, y: 70 }, { t: TR("entrée", "input"), x: 44, y: 50 }, { t: TR("sortie", "output"), x: 290, y: 60 }]);

const CHAPITRES_FR = [
{ t: "Les bases", s: "Courant, tension, résistance et la loi qui les relie.", l: [
  { id: "courant", t: "Le courant", but: "Ce qui circule dans un fil, et pourquoi il faut une boucle.",
    c: [
      { h: "Des charges qui se déplacent", p: `<p>Dans un fil de cuivre, des électrons peuvent bouger. Quand ils avancent tous dans le même sens, il y a un <b>courant électrique</b>.</p><p>L'<b>intensité</b> dit combien de charges passent chaque seconde. Elle se note <b>I</b> et se mesure en <b>ampères (A)</b>. Une petite LED demande environ 10 milliampères : 10 mA, soit 0,01 A.</p>` },
      { h: "Il faut une boucle fermée", p: `<p>Le courant sort de la pile, traverse les composants et revient à la pile. Si la boucle est coupée quelque part, il s'arrête <b>partout</b> à la fois.</p><p>Un interrupteur ne fait que ça : ouvrir ou refermer la boucle.</p>`, fig: boucle("9 V", [["INT", "ouvert"]], ["LAMPE", "éteinte"]) },
      { h: "Le sens du courant", p: `<p>Par convention, on dessine le courant <b>du + vers le −</b> à l'extérieur de la pile. Les électrons vont en réalité dans l'autre sens, mais la convention date d'avant leur découverte et tout le monde l'a gardée.</p><p>Dans cette appli, comme sur tous les schémas, le courant va du + vers le −.</p>` }],
    x: [
      Q("Quelle est l'unité de l'intensité du courant ?", ["L'ampère", "Le volt", "L'ohm", "Le watt"], "L'intensité I se mesure en ampères (A)."),
      Q("L'interrupteur est ouvert. Que fait la lampe ?", ["Elle est éteinte", "Elle brille à moitié", "Elle brille normalement"], "La boucle est coupée : aucun courant ne circule, même dans la partie reliée au +.", boucle("9 V", [["INT", ""]], ["LAMPE", ""])),
      N(() => { const m = au([5, 20, 50, 150, 250, 500]); return { q: `Convertis ${m} mA en ampères.`, a: m / 1000, u: "A", e: `1 A = 1000 mA, donc ${m} ÷ 1000 = ${nb(m / 1000)} A.` }; }),
      V("Par convention, le courant va du + vers le − à l'extérieur de la pile.", true, "C'est le sens conventionnel, utilisé sur tous les schémas."),
      V("Dans une boucle simple, il y a moins de courant après la lampe qu'avant.", false, "Le courant n'est pas consommé : la même intensité revient à la pile. C'est l'énergie qui est cédée à la lampe."),
      Q("Tu coupes le fil entre la lampe et le − de la pile. Que se passe-t-il ?", ["La lampe s'éteint", "La lampe reste allumée car le + est encore branché", "La lampe brille plus fort"], "Peu importe l'endroit de la coupure : sans boucle fermée, pas de courant.")],
    r: ["Le courant I se mesure en ampères (A). 1 A = 1000 mA.", "Pas de boucle fermée, pas de courant.", "Sens conventionnel : du + vers le −.", "Le courant n'est pas consommé, il est le même tout le long d'une boucle simple."] },
  { id: "tension", t: "La tension", but: "La poussée qui met le courant en mouvement.",
    c: [
      { h: "Une différence entre deux points", p: `<p>Imagine deux réservoirs d'eau à des hauteurs différentes, reliés par un tuyau : l'eau coule à cause de la <b>différence</b> de hauteur. La <b>tension</b> joue ce rôle pour le courant.</p><p>Elle se note <b>U</b> et se mesure en <b>volts (V)</b>. Une pile AA fournit 1,5 V, un port USB classique 5 V, une pile rectangulaire 9 V.</p>` },
      { h: "La masse, le point zéro", p: `<p>Une tension se mesure toujours <b>entre deux points</b>. Pour simplifier, on choisit un point de référence et on décide qu'il vaut 0 V : c'est la <b>masse</b>, ou GND.</p><p>« Ce point est à 5 V » veut dire « 5 V au-dessus de la masse ». Souvent, la masse est reliée au − de l'alimentation.</p>`, fig: `<div class="un-symbole">${sym("GND")}<span>Masse (GND)</span></div>` },
      { h: "Ce qui est sans danger, et ce qui ne l'est pas", p: `<p>Avec des piles et de l'USB, tu peux toucher ton montage sans risque de choc électrique. En revanche, un court-circuit peut chauffer très fort, surtout avec une batterie au lithium.</p><p class="alerte"><b>Le 230 V du secteur peut tuer.</b> N'ouvre pas un appareil branché, et ne construis rien relié directement à la prise. Tout ce qu'on fait ici fonctionne sous 12 V ou moins.</p>` }],
    x: [
      Q("Une tension se mesure…", ["Entre deux points", "En un seul point, sans référence", "Uniquement à l'intérieur de la pile"], "C'est toujours une différence. Quand on cite un seul point, l'autre est la masse."),
      P("Associe chaque source à sa tension habituelle.", [["Pile AA", "1,5 V"], ["Port USB classique", "5 V"], ["Pile rectangulaire", "9 V"], ["Prise murale", "230 V"]], "Les trois premières servent à apprendre. La prise murale, jamais."),
      N(() => { const n = au([2, 3, 4, 6]); return { q: `Tu mets ${n} piles AA de 1,5 V bout à bout (le + de l'une sur le − de la suivante). Quelle tension obtiens-tu ?`, a: n * 1.5, u: "V", e: `Bout à bout, les tensions s'additionnent : ${n} × 1,5 = ${nb(n * 1.5)} V.` }; }),
      V("Il peut y avoir une tension aux bornes d'une pile même si aucun courant ne circule.", true, "La pile posée sur la table a bien 9 V entre ses bornes. Sans boucle fermée, le courant est nul."),
      F("Quel symbole représente la masse ?", ["GND", "PILE", "C", "FUS"], "Trois traits de plus en plus courts : c'est la masse, la référence 0 V."),
      Q("Quel montage faut-il s'interdire quand on débute ?", ["Un circuit relié directement au 230 V", "Une LED sur une pile 9 V avec sa résistance", "Un circuit alimenté par USB"], "Le secteur peut tuer. Reste sur des piles ou une alimentation basse tension du commerce.")],
    r: ["La tension U se mesure en volts (V), toujours entre deux points.", "La masse (GND) est la référence : 0 V.", "Des piles bout à bout additionnent leurs tensions.", "On ne touche pas au 230 V."] },
  { id: "resistance", t: "La résistance", but: "Ce qui freine le courant, et pourquoi c'est utile.",
    c: [
      { h: "Freiner le courant", p: `<p>Certains matériaux laissent passer le courant facilement : ce sont des <b>conducteurs</b>, comme le cuivre. D'autres le bloquent presque totalement : ce sont des <b>isolants</b>, comme le plastique.</p><p>La <b>résistance</b> mesure cette difficulté. Elle se note <b>R</b> et s'exprime en <b>ohms (Ω)</b>.</p>` },
      { h: "Le composant", p: `<p>Une résistance, c'est aussi un petit composant à deux pattes, fait pour freiner le courant d'une valeur précise. On l'utilise pour protéger une LED, régler un niveau ou fixer une tension.</p><p>Elle n'a pas de sens : on peut la brancher dans les deux sens.</p>`, fig: resistance([4, 7, 1]) + sym("R") },
      { h: "Kilo et méga", p: `<p>Les valeurs vont de quelques ohms à plusieurs millions. On abrège :</p><ul><li>1 kΩ = 1 000 Ω</li><li>1 MΩ = 1 000 000 Ω</li></ul><p>Sur les schémas, tu verras aussi « 4k7 » : le k prend la place de la virgule, donc 4,7 kΩ.</p>` }],
    x: [
      Q("Plus la résistance est grande, plus le courant est…", ["Faible", "Fort", "Rapide mais identique"], "À tension égale, une grande résistance laisse passer moins de courant."),
      N(() => { const k = au([1, 2.2, 4.7, 10, 22, 47]); return { q: `Combien d'ohms dans ${nb(k)} kΩ ?`, a: k * 1000, u: "Ω", e: `1 kΩ = 1000 Ω, donc ${nb(k)} × 1000 = ${nb(k * 1000)} Ω.` }; }),
      Q("Que veut dire « 4k7 » sur un schéma ?", ["4,7 kΩ", "47 kΩ", "4 007 Ω", "470 Ω"], "La lettre remplace la virgule : 4k7 = 4,7 kΩ = 4700 Ω."),
      P("Conducteur ou isolant ? Associe chaque matériau à son usage.", [["Cuivre", "Fil électrique"], ["Plastique", "Gaine autour du fil"], ["Étain", "Soudure"], ["Carbone", "Couche des résistances"]], "Le plastique isole ; le cuivre et l'étain conduisent ; le carbone conduit moins bien, d'où son usage dans les résistances."),
      V("Une résistance doit être branchée dans un sens précis.", false, "Elle n'est pas polarisée : les deux sens reviennent au même."),
      F("Quel est le symbole de la résistance ?", ["R", "FUS", "L", "C"], "Un simple rectangle (norme européenne). Le fusible lui ressemble, mais un trait le traverse. Sur les schémas américains, la résistance est un zigzag.")],
    r: ["La résistance R se mesure en ohms (Ω).", "1 kΩ = 1000 Ω ; 1 MΩ = 1 000 000 Ω ; 4k7 = 4,7 kΩ.", "Plus R est grande, moins le courant passe.", "Une résistance n'a pas de sens de branchement."] },
  { id: "ohm", t: "La loi d'Ohm", but: "U = R × I : la formule qui sert tous les jours.",
    c: [
      { h: "Trois grandeurs, une relation", p: `<p>Tension, résistance et courant sont liés par une seule formule :</p><p class="formule">U = R × I</p><p>avec U en volts, R en <b>ohms</b> et I en <b>ampères</b>. On la retourne selon ce qu'on cherche :</p><p class="formule">I = U ÷ R &nbsp;&nbsp; R = U ÷ I</p>` },
      { h: "Essaie", p: `<p>Monte la tension : le courant augmente. Monte la résistance : il diminue. Les points montrent le sens conventionnel.</p>`, labo: "ohm" },
      { h: "Le piège des unités", p: `<p>L'erreur classique : mélanger les mA et les A. Exemple avec 9 V et 450 Ω :</p><p class="formule">I = 9 ÷ 450 = 0,02 A = 20 mA</p><p>Un raccourci pratique : des volts divisés par des <b>kΩ</b> donnent directement des <b>mA</b>. 9 V ÷ 0,45 kΩ = 20 mA.</p>` }],
    x: [
      N(() => { const [u, r] = au([[9, 900], [5, 250], [12, 600], [9, 450], [6, 300], [5, 1000]]); return { q: `Une résistance de ${ohm(r)} est branchée sur ${u} V. Quel courant la traverse, en mA ?`, a: u / r * 1000, u: "mA", e: `I = U ÷ R = ${u} ÷ ${r} = ${nb(u / r)} A, soit ${nb(u / r * 1000)} mA.` }; }),
      N(() => { const [r, m] = au([[100, 50], [200, 20], [1000, 5], [470, 10], [330, 10], [50, 100]]); return { q: `${m} mA traversent une résistance de ${ohm(r)}. Quelle tension y a-t-il à ses bornes ?`, a: r * m / 1000, u: "V", e: `U = R × I = ${r} × ${nb(m / 1000)} = ${nb(r * m / 1000)} V.` }; }),
      N(() => { const [u, m] = au([[5, 10], [9, 30], [12, 40], [6, 20], [3, 15], [10, 5]]); return { q: `Tu veux ${m} mA sous ${u} V. Quelle résistance choisir ?`, a: u / m * 1000, u: "Ω", e: `R = U ÷ I = ${u} ÷ ${nb(m / 1000)} = ${nb(u / m * 1000)} Ω.` }; }),
      Q("Tu doubles la tension sans changer la résistance. Le courant…", ["Double", "Est divisé par deux", "Ne change pas", "Est multiplié par quatre"], "I = U ÷ R : si U double, I double aussi."),
      Q("Quelle formule est juste ?", ["I = U ÷ R", "I = R ÷ U", "I = U × R", "R = U × I"], "On part de U = R × I et on divise les deux côtés par R."),
      V("9 V sur 1 kΩ donnent 9 mA.", true, "Volts ÷ kΩ = mA : 9 ÷ 1 = 9 mA.")],
    r: ["U = R × I, I = U ÷ R, R = U ÷ I.", "Volts, ohms, ampères : convertis les mA avant de calculer.", "Raccourci : V ÷ kΩ = mA."] }] },

{ t: "Lire et mesurer", s: "Schémas, couleurs, plaque d'essai et multimètre.", l: [
  { id: "schema", t: "Lire un schéma", but: "Les symboles courants et ce que disent les fils.",
    c: [
      { h: "Un plan des connexions", p: `<p>Un schéma montre <b>qui est relié à qui</b>, pas la place réelle des pièces. Un trait est un fil : tout ce qui est relié au même trait est au même point électrique.</p>`, fig: BOUCLE_LED },
      { h: "Les symboles à connaître", p: `<p>Une dizaine de symboles suffisent pour lire la plupart des montages de débutant.</p>`, fig: `<div class="grille-symboles">${["PILE", "R", "LED", "C", "INT", "LAMPE", "MOT", "GND"].map(n => `<div>${sym(n)}<span>${SYM[n].nom}</span></div>`).join("")}</div>` },
      { h: "Points de jonction et masses", p: `<p>Quand deux fils se croisent, un <b>point noir</b> veut dire qu'ils sont reliés. Sans point, ils passent l'un sur l'autre sans se toucher.</p><p>Tous les symboles de masse d'un même schéma sont reliés entre eux, même si aucun trait ne les joint. Pareil pour tous les « +5 V ».</p>`, fig: schema(300, 110, ["M30 55H120M75 15V95", "M180 55H270M225 15V95", { pt: 1, x: 75, y: 55 }, { t: "reliés", x: 75, y: 109, a: "middle" }, { t: "séparés", x: 225, y: 109, a: "middle" }]) }],
    x: [
      F("Trouve le condensateur.", ["C", "PILE", "INT", "R"], "Deux plaques de même longueur. Sur la pile, les deux traits sont de longueurs différentes."),
      F("Trouve la LED.", ["LED", "D", "LDR", "LAMPE"], "C'est une diode avec deux flèches qui sortent : la lumière émise."),
      Q("Quel est ce composant ?", ["Un interrupteur ouvert", "Une diode", "Un fusible", "Une bobine"], "Le trait est levé : le contact est ouvert, le courant ne passe pas.", sym("INT")),
      P("Associe le symbole à son nom.", [[sym("R"), "Résistance"], [sym("MOT"), "Moteur"], [sym("GND"), "Masse"], [sym("L"), "Bobine"]], "Rectangle, M entouré, traits décroissants, boucles."),
      V("Deux fils qui se croisent avec un point noir sont reliés.", true, "Le point marque la jonction. Sans lui, pas de contact."),
      Q("Deux symboles de masse sont dessinés aux deux bouts d'un schéma. Sont-ils reliés ?", ["Oui, toujours", "Non, il manque un trait", "Seulement si on ajoute une résistance"], "C'est tout l'intérêt : la masse évite de dessiner des dizaines de fils de retour."),
      Q("Sur le symbole de la pile, quel trait est le + ?", ["Le long et fin", "Le court et épais", "Aucun des deux"], "Long = plus. Il faut plus d'encre, comme pour écrire le signe +.", sym("PILE"))],
    r: ["Un schéma montre les connexions, pas la disposition réelle.", "Point noir = fils reliés.", "Tous les symboles de masse sont reliés entre eux.", "Pile : le trait long est le +."] },
  { id: "couleurs", t: "Le code des couleurs", but: "Lire la valeur d'une résistance sur ses bandes.",
    c: [
      { h: "Dix couleurs, dix chiffres", p: `<p>Les résistances sont trop petites pour être imprimées lisiblement. Leur valeur est donc peinte en bandes de couleur.</p>`, fig: `<ol class="nuancier" start="0">${COULEURS.map((c, i) => `<li><i style="background:${c[1]}"></i><b>${i}</b> ${c[0]}</li>`).join("")}</ol>` },
      { h: "Deux chiffres, puis des zéros", p: `<p>Tiens la résistance avec la bande <b>or</b> à droite. Puis lis de gauche à droite :</p><ul><li>bande 1 : premier chiffre</li><li>bande 2 : deuxième chiffre</li><li>bande 3 : nombre de zéros à ajouter</li><li>bande 4 : précision (or = ± 5 %)</li></ul><p>Ici : jaune 4, violet 7, marron 1 zéro, soit <b>470 Ω</b>.</p>`, fig: resistance([4, 7, 1]) },
      { h: "Essaie", p: `<p>Choisis les couleurs des trois bandes et observe la valeur.</p>`, labo: "couleurs" }],
    x: [
      { k: "bandes", g: () => ({ v: au([[1, 0, 2], [2, 2, 1], [3, 3, 1], [4, 7, 1], [4, 7, 2], [1, 0, 3], [2, 2, 2], [6, 8, 1], [1, 5, 3]]) }) },
      N(() => { const b = au([[1, 0, 1], [2, 2, 1], [3, 3, 1], [4, 7, 1], [1, 0, 2], [6, 8, 1], [5, 6, 1]]); return { q: "Quelle est la valeur de cette résistance ?", fig: resistance(b), a: valBandes(b), u: "Ω", e: `${b.map(i => COULEURS[i][0]).join(", ")} : ${b[0]}, ${b[1]}, puis ${b[2]} zéro${b[2] > 1 ? "s" : ""}, soit ${nb(valBandes(b))} Ω.` }; }),
      N(() => { const b = au([[1, 0, 3], [4, 7, 2], [2, 2, 3], [3, 3, 3], [2, 2, 2], [4, 7, 3]]); return { q: "Donne sa valeur en kΩ.", fig: resistance(b), a: valBandes(b) / 1000, u: "kΩ", e: `${b.map(i => COULEURS[i][0]).join(", ")} = ${nb(valBandes(b))} Ω = ${nb(valBandes(b) / 1000)} kΩ.` }; }),
      P("Associe la couleur à son chiffre.", [["Marron", "1"], ["Rouge", "2"], ["Jaune", "4"], ["Violet", "7"]], "Noir 0, marron 1, rouge 2, orange 3, jaune 4, vert 5, bleu 6, violet 7, gris 8, blanc 9."),
      Q("Que signifie la bande or à l'extrémité ?", ["Une précision de ± 5 %", "Une résistance de luxe", "Cinq zéros de plus", "Le côté à relier au +"], "Une 100 Ω à ± 5 % mesure entre 95 et 105 Ω."),
      O("Range ces couleurs de la plus petite valeur à la plus grande.", ["Noir", "Rouge", "Jaune", "Bleu", "Blanc"], "0, 2, 4, 6, 9. Au milieu, les couleurs suivent l'ordre de l'arc-en-ciel.")],
    r: ["Noir 0, marron 1, rouge 2, orange 3, jaune 4, vert 5, bleu 6, violet 7, gris 8, blanc 9.", "Deux chiffres, puis le nombre de zéros.", "Bande or à droite : précision ± 5 %."] },
  { id: "plaque", t: "La plaque d'essai", but: "Monter un circuit sans souder.",
    c: [
      { h: "Des trous déjà reliés entre eux", p: `<p>La plaque d'essai (<i>breadboard</i>) permet d'assembler un circuit en enfonçant les pattes dans des trous. Sous la surface, des lamelles de métal relient certains trous.</p><p>Clique sur un trou pour voir à quels autres il est relié.</p>`, labo: "plaque" },
      { h: "La règle", p: `<ul><li>Au centre, chaque <b>colonne de 5 trous</b> (a à e, ou f à j) est reliée.</li><li>La <b>rainure</b> centrale coupe la colonne en deux : e et f ne se touchent pas.</li><li>Les lignes <b>+</b> et <b>−</b> courent sur toute la longueur : elles servent à l'alimentation.</li></ul><p>Sur certaines grandes plaques, les lignes + et − sont coupées au milieu. Vérifie avant de t'en servir.</p>` },
      { h: "L'erreur du débutant", p: `<p>Si les deux pattes d'un composant sont dans la <b>même colonne</b>, elles sont reliées par la lamelle : le composant est court-circuité et ne sert à rien.</p><p>Mets chaque patte dans une colonne différente. Les circuits intégrés, eux, se placent à cheval sur la rainure.</p>` }],
    x: [
      { k: "vf", g: trous }, { k: "vf", g: trous },
      Q("Les deux pattes d'une résistance sont dans la colonne 5, trous a et c. Résultat ?", ["Elle est court-circuitée", "Elle fonctionne normalement", "Sa valeur double"], "Les trous a à e d'une même colonne sont déjà reliés : le courant passe par la lamelle.", plaque([[5, "a"], [5, "c"]])),
      Q("À quoi sert la rainure centrale ?", ["À séparer les deux moitiés pour poser un circuit intégré", "À faire passer les fils", "À casser la plaque en deux"], "Chaque patte du circuit intégré tombe ainsi dans sa propre colonne."),
      V("La ligne + du haut est reliée automatiquement à la ligne + du bas.", false, "Il faut ajouter un fil si tu veux du + des deux côtés."),
      Q("Où brancher la pile, en général ?", ["Sur les lignes + et −", "Dans la rainure", "Les deux fils dans la même colonne"], "Les deux lignes distribuent l'alimentation sur toute la longueur. Les deux fils dans la même colonne feraient un court-circuit.")],
    r: ["Colonnes de 5 trous reliées : a–e d'un côté, f–j de l'autre.", "La rainure sépare les deux moitiés.", "Lignes + et − : l'alimentation, sur toute la longueur.", "Jamais les deux pattes d'un composant dans la même colonne."] },
  { id: "multimetre", t: "Le multimètre", but: "Mesurer sans rien abîmer.",
    c: [
      { h: "Trois mesures de base", p: `<ul><li><b>Tension (V)</b> : une pointe de chaque côté du composant, circuit allumé. On dit « en parallèle ».</li><li><b>Résistance (Ω)</b> : circuit <b>éteint</b>, composant si possible détaché.</li><li><b>Courant (A)</b> : il faut <b>ouvrir</b> le circuit et insérer le multimètre dedans. On dit « en série ».</li></ul>` },
      { h: "Déplace les pointes", p: `<p>Le fil noir va sur COM, le rouge sur VΩ. Ici, choisis où poser chaque pointe et lis la tension.</p>`, labo: "multimetre" },
      { h: "La continuité et l'erreur à éviter", p: `<p>Le mode <b>continuité</b> bipe quand deux points sont reliés. C'est l'outil rêvé pour trouver un fil coupé, circuit éteint.</p><p class="alerte"><b>Ne branche jamais un ampèremètre directement sur une pile.</b> Il se comporte comme un simple fil : c'est un court-circuit, et son fusible saute.</p>` }],
    x: [
      Q("Comment mesurer la tension aux bornes d'une LED allumée ?", ["Une pointe de chaque côté de la LED", "En coupant le fil et en insérant le multimètre", "En éteignant le circuit d'abord"], "La tension se mesure en parallèle, circuit sous tension."),
      Q("Et pour mesurer le courant qui la traverse ?", ["Ouvrir la boucle et insérer le multimètre", "Une pointe de chaque côté de la LED", "Une seule pointe sur le +"], "Le courant doit traverser l'appareil, donc en série."),
      V("On mesure une résistance circuit alimenté.", false, "Le multimètre envoie son propre petit courant : une alimentation fausse la mesure et peut l'abîmer."),
      Q("Le multimètre affiche −5 V au lieu de 5 V. Que faire ?", ["Rien de grave : les pointes sont inversées", "Changer la pile du circuit", "Le circuit est en court-circuit"], "Le signe indique seulement que la pointe rouge est du côté le plus bas."),
      P("Associe le besoin au bon mode.", [["Pile encore bonne ?", "Tension (V)"], ["Fil coupé ?", "Continuité (bip)"], ["Valeur d'une résistance ?", "Ohmmètre (Ω)"], ["Consommation du montage ?", "Courant (A)"]], "Chaque question a son mode, et sa façon de poser les pointes."),
      Q("Pourquoi ne pas brancher un ampèremètre aux bornes d'une pile ?", ["Il se comporte comme un fil : court-circuit", "La mesure serait trop faible", "La pile se rechargerait"], "Sa résistance interne est presque nulle, donc le courant devient énorme."),
      F("Quel symbole représente un voltmètre ?", ["VOLT", "AMP", "MOT", "LAMPE"], "Un cercle avec un V. Il se dessine en parallèle du composant.")],
    r: ["Tension : en parallèle, circuit allumé.", "Courant : en série, on ouvre la boucle.", "Résistance et continuité : circuit éteint.", "Jamais d'ampèremètre directement sur une pile."] }] },

{ t: "Combiner les résistances", s: "Série, parallèle, diviseur de tension et puissance.", l: [
  { id: "serie", t: "En série", but: "L'une après l'autre : les résistances s'additionnent.",
    c: [
      { h: "Un seul chemin", p: `<p>Deux composants sont <b>en série</b> quand le courant doit traverser l'un puis l'autre, sans autre choix. Le courant est donc <b>le même</b> dans les deux.</p><p class="formule">Rtotale = R1 + R2</p>`, fig: SERIE },
      { h: "La tension se partage", p: `<p>Les tensions aux bornes de chaque résistance s'additionnent pour retrouver celle de la pile. La plus grosse résistance prend la plus grosse part.</p><p>C'est la <b>loi des mailles</b> : en faisant le tour d'une boucle, ce que la pile fournit est exactement ce que les composants utilisent.</p>` },
      { h: "Compare série et parallèle", p: `<p>Change les valeurs et passe d'un montage à l'autre. Tu verras le parallèle en détail à la leçon suivante.</p>`, labo: "association" }],
    x: [
      N(() => { const a = au([100, 220, 330, 470]), b = au([100, 220, 680, 1000]); return { q: `R1 = ${a} Ω et R2 = ${b} Ω en série. Résistance totale ?`, fig: SERIE, a: a + b, u: "Ω", e: `En série, on additionne : ${a} + ${b} = ${a + b} Ω.` }; }),
      Q("Dans un montage en série, le courant est…", ["Le même partout", "Plus fort près du +", "Partagé entre les résistances"], "Il n'y a qu'un chemin. C'est la tension qui se partage."),
      N(() => { const p = au([9, 12, 5]), u = au([1, 2, 3, 4]); return { q: `La pile fait ${p} V. R1 a ${u} V à ses bornes. Combien pour R2 ?`, fig: SERIE, a: p - u, u: "V", e: `Le total doit faire ${p} V : ${p} − ${u} = ${p - u} V.` }; }),
      Q("Deux lampes en série : l'une grille et coupe le circuit. L'autre…", ["S'éteint aussi", "Brille plus fort", "Ne change pas"], "Un seul chemin : s'il est coupé, plus rien ne passe."),
      N(() => { const [u, a, b] = au([[9, 100, 200], [12, 400, 200], [5, 330, 170], [9, 680, 220]]); return { q: `Pile de ${u} V, R1 = ${a} Ω et R2 = ${b} Ω en série. Quel courant, en mA ?`, a: u / (a + b) * 1000, u: "mA", e: `Rtotale = ${a + b} Ω. I = ${u} ÷ ${a + b} = ${nb(u / (a + b))} A = ${nb(u / (a + b) * 1000)} mA.` }; }),
      V("Ajouter une résistance en série augmente la résistance totale.", true, "On ajoute toujours un frein de plus sur le même chemin.")],
    r: ["Série : un seul chemin, même courant partout.", "Rtotale = R1 + R2 + …", "Les tensions s'additionnent : leur somme est celle de la pile."] },
  { id: "parallele", t: "En parallèle", but: "Plusieurs chemins : le courant se partage.",
    c: [
      { h: "Le courant a le choix", p: `<p>Deux composants sont <b>en parallèle</b> quand leurs deux bornes sont reliées aux deux mêmes points. Ils ont donc <b>la même tension</b>.</p>`, fig: PARALLELE },
      { h: "Plus de chemins, moins de résistance", p: `<p>Ajouter un chemin facilite le passage : la résistance totale est <b>toujours plus petite</b> que la plus petite des deux.</p><p class="formule">Rtotale = (R1 × R2) ÷ (R1 + R2)</p><p>Deux résistances égales en parallèle : la moitié d'une seule.</p>` },
      { h: "La loi des nœuds", p: `<p>À un point de jonction, le courant qui arrive est égal à la somme de ceux qui repartent. Rien ne se perd.</p><p>Chez toi, toutes les prises sont en parallèle : chaque appareil reçoit 230 V, et on peut en éteindre un sans couper les autres.</p>` }],
    x: [
      N(() => { const r = au([100, 200, 1000, 440, 660]); return { q: `Deux résistances de ${r} Ω en parallèle. Résistance totale ?`, fig: PARALLELE, a: r / 2, u: "Ω", e: `Deux valeurs égales : on divise par deux, soit ${r / 2} Ω.` }; }),
      N(() => { const [a, b] = au([[30, 60], [20, 30], [60, 120], [40, 120], [300, 600]]); return { q: `R1 = ${a} Ω et R2 = ${b} Ω en parallèle. Résistance totale ?`, a: a * b / (a + b), u: "Ω", e: `(${a} × ${b}) ÷ (${a} + ${b}) = ${nb(a * b)} ÷ ${a + b} = ${nb(a * b / (a + b))} Ω.` }; }),
      Q("En parallèle, qu'est-ce qui est identique pour chaque composant ?", ["La tension", "Le courant", "La résistance"], "Leurs bornes sont reliées aux deux mêmes points."),
      N(() => { const a = au([10, 15, 20]), b = au([5, 25, 30]); return { q: `${a} mA passent dans R1 et ${b} mA dans R2, en parallèle. Combien fournit la pile ?`, a: a + b, u: "mA", e: `Loi des nœuds : ${a} + ${b} = ${a + b} mA.` }; }),
      V("Une résistance de 1 kΩ en parallèle avec une de 100 Ω donne plus de 100 Ω.", false, "Le total est toujours sous la plus petite : ici environ 91 Ω."),
      Q("Pourquoi les prises d'une maison sont-elles en parallèle ?", ["Chaque appareil reçoit la même tension et marche seul", "Pour consommer moins", "Pour que tout s'éteigne ensemble"], "En série, débrancher une lampe couperait toute la maison.")],
    r: ["Parallèle : même tension, le courant se partage.", "Rtotale = (R1 × R2) ÷ (R1 + R2), toujours plus petite que la plus petite.", "Loi des nœuds : courant entrant = somme des courants sortants."] },
  { id: "diviseur", t: "Le diviseur de tension", but: "Deux résistances pour obtenir la tension voulue.",
    c: [
      { h: "Prendre une part de la tension", p: `<p>Deux résistances en série se partagent la tension. En se branchant <b>entre les deux</b>, on récupère une partie de la tension d'entrée.</p><p class="formule">Vout = Vin × R2 ÷ (R1 + R2)</p>`, fig: DIVISEUR },
      { h: "Le potentiomètre", p: `<p>Un <b>potentiomètre</b> est un diviseur réglable : un curseur glisse sur une piste résistive. Tourner le bouton change la part de R1 et de R2.</p><p>C'est le bouton de volume d'un ampli ou les réglages d'un synthé.</p>`, labo: "diviseur" },
      { h: "Sa limite", p: `<p>Un diviseur sert à créer un <b>signal</b>, pas à alimenter un moteur ou une LED. Ce qu'on branche en sortie se met en parallèle de R2 et fait chuter la tension.</p><p>Avec un capteur dont la résistance varie, comme une photorésistance, le diviseur transforme la lumière en tension.</p>` }],
    x: [
      N(() => { const [v, a, b] = au([[9, 1, 2], [12, 1, 3], [5, 2, 3], [10, 4, 1], [6, 1, 1], [9, 2, 1]]); return { q: `Vin = ${v} V, R1 = ${a} kΩ, R2 = ${b} kΩ. Combien vaut Vout ?`, fig: DIVISEUR, a: v * b / (a + b), u: "V", e: `${v} × ${b} ÷ (${a} + ${b}) = ${nb(v * b / (a + b))} V.` }; }),
      Q("R1 et R2 sont égales. Vout vaut…", ["La moitié de Vin", "Vin", "0 V", "Le double de Vin"], "Deux parts égales : chacune prend la moitié.", DIVISEUR),
      Q("On augmente R2. Vout…", ["Monte", "Baisse", "Ne bouge pas"], "R2 prend une plus grosse part de la tension, et Vout est mesurée à ses bornes.", DIVISEUR),
      F("Quel symbole est celui du potentiomètre ?", ["POT", "R", "LDR", "FUS"], "Une résistance avec une flèche qui représente le curseur."),
      V("Un diviseur de tension convient bien pour alimenter un moteur.", false, "Le moteur se retrouve en parallèle de R2 et la tension s'effondre. Il faut un régulateur."),
      Q("Quel objet contient souvent un potentiomètre ?", ["Un bouton de volume", "Une pile", "Un fusible"], "Il prend une part plus ou moins grande du signal audio.")],
    r: ["Vout = Vin × R2 ÷ (R1 + R2).", "Un potentiomètre est un diviseur réglable.", "Pour des signaux et des capteurs, pas pour alimenter."] },
  { id: "puissance", t: "La puissance", but: "Pourquoi un composant chauffe, et comment l'éviter.",
    c: [
      { h: "L'énergie par seconde", p: `<p>La <b>puissance</b> dit à quelle vitesse un composant transforme l'énergie, en lumière, en mouvement ou en chaleur. Elle se note <b>P</b> et se mesure en <b>watts (W)</b>.</p><p class="formule">P = U × I</p><p>5 V et 2 A : 10 W, comme un chargeur de téléphone.</p>` },
      { h: "Les résistances ont une limite", p: `<p>Une résistance transforme tout en chaleur. Les modèles courants supportent <b>0,25 W</b> (un quart de watt). Au-delà, elles brunissent, puis grillent.</p><p>On peut calculer directement avec la résistance :</p><p class="formule">P = R × I² = U² ÷ R</p>` },
      { h: "Garder de la marge", p: `<p>Vise la moitié de la limite. Exemple : 9 V sur 100 Ω donnent 9 × 9 ÷ 100 = 0,81 W. Une résistance d'un quart de watt n'y survit pas.</p><p>Avec 1 kΩ : 0,081 W. Aucun problème.</p>` }],
    x: [
      N(() => { const [u, i] = au([[5, 2], [12, 3], [9, 0.5], [5, 3], [12, 0.5]]); return { q: `Un appareil sous ${u} V consomme ${nb(i)} A. Quelle puissance ?`, a: u * i, u: "W", e: `P = U × I = ${u} × ${nb(i)} = ${nb(u * i)} W.` }; }),
      N(() => { const [u, r] = au([[10, 100], [5, 100], [10, 1000], [5, 50], [12, 144]]); return { q: `${u} V aux bornes d'une résistance de ${r} Ω. Quelle puissance dissipe-t-elle ?`, a: u * u / r, u: "W", e: `P = U² ÷ R = ${u * u} ÷ ${r} = ${nb(u * u / r)} W.` }; }),
      Q("Une résistance d'un quart de watt doit dissiper 0,8 W. Que se passe-t-il ?", ["Elle surchauffe et risque de griller", "Elle fonctionne normalement", "Elle limite toute seule la puissance"], "Elle reçoit plus de trois fois sa limite."),
      N(() => { const [p, u] = au([[10, 5], [24, 12], [6, 12], [18, 9], [60, 12]]); return { q: `Une lampe de ${p} W fonctionne sous ${u} V. Quel courant consomme-t-elle ?`, a: p / u, u: "A", e: `I = P ÷ U = ${p} ÷ ${u} = ${nb(p / u)} A.` }; }),
      P("Associe la grandeur à son unité.", [["Tension", "Volt"], ["Courant", "Ampère"], ["Résistance", "Ohm"], ["Puissance", "Watt"]], "Les quatre grandeurs que tu utiliseras partout."),
      V("Doubler le courant dans une résistance double la chaleur produite.", false, "P = R × I² : doubler le courant multiplie la chaleur par quatre.")],
    r: ["P = U × I, en watts (W).", "Pour une résistance : P = R × I² = U² ÷ R.", "Résistance courante : 0,25 W maximum. Garde de la marge."] }] },

{ t: "Les composants clés", s: "Diodes, LED et condensateurs.", l: [
  { id: "diode", t: "La diode", but: "Un sens unique pour le courant.",
    c: [
      { h: "Ça passe dans un seul sens", p: `<p>La <b>diode</b> laisse passer le courant de l'<b>anode</b> vers la <b>cathode</b>, et le bloque dans l'autre sens. Sur le symbole, le triangle montre le sens du courant et la barre est la cathode.</p><p>Sur le composant, un <b>anneau</b> marque la cathode.</p>`, fig: `<div class="un-symbole">${sym("D")}<span>anode à gauche, cathode à droite</span></div>` },
      { h: "Le prix du passage", p: `<p>Une diode au silicium garde environ <b>0,7 V</b> à ses bornes quand elle conduit. Sous 5 V, il reste donc 4,3 V pour la suite du circuit.</p><p>Les diodes <b>Schottky</b> en prennent moins, autour de 0,3 V.</p>` },
      { h: "À quoi elle sert", p: `<ul><li>protéger un montage contre une pile montée à l'envers ;</li><li>transformer un courant alternatif en courant à sens unique : c'est le <b>redressement</b> ;</li><li>absorber les surtensions d'un moteur ;</li><li>écrêter un son dans une pédale de distorsion.</li></ul>` }],
    x: [
      Q("La lampe s'allume-t-elle ?", ["Oui, la diode est dans le bon sens", "Non, la diode bloque", "Oui, dans les deux sens"], "Le triangle pointe dans le sens du courant, du + vers le −.", boucle("9 V", [["D", ""]], ["LAMPE", ""])),
      Q("Et ici ?", ["Non, la diode bloque le courant", "Oui, normalement", "Oui, mais deux fois plus fort"], "La barre fait face au + : la diode est à l'envers, rien ne passe.", schema(380, 175, ["M60 40H300V150H60Z", ["PILE", 60, 95, 90, "9 V"], ["D", 180, 40, 180], ["LAMPE", 300, 95, 90]])),
      Q("Comment repère-t-on la cathode sur une diode ?", ["Par un anneau peint", "Par la patte la plus chaude", "Elle n'est pas marquée"], "L'anneau correspond à la barre du symbole."),
      N(() => { const u = au([5, 9, 12, 3.3]); return { q: `Une diode au silicium (0,7 V) est en série avec une lampe, sous ${nb(u)} V. Quelle tension reste-t-il pour la lampe ?`, a: +(u - .7).toFixed(2), u: "V", e: `${nb(u)} − 0,7 = ${nb(u - .7)} V.` }; }),
      F("Trouve la diode simple.", ["D", "LED", "C", "NON"], "Un triangle et une barre, sans flèches. La porte NON a un petit rond."),
      V("Une diode peut protéger un montage contre une pile à l'envers.", true, "Si la pile est inversée, la diode bloque et rien ne grille.")],
    r: ["Le courant passe de l'anode vers la cathode.", "Anneau sur le composant = barre du symbole = cathode.", "Chute d'environ 0,7 V (silicium)."] },
  { id: "led", t: "La LED", but: "Allumer une LED sans la griller.",
    c: [
      { h: "Une diode qui éclaire", p: `<p>La <b>LED</b> est une diode : elle a un sens. La patte <b>longue</b> est l'anode, côté +. La patte courte, du côté du méplat, est la cathode.</p><p>Elle garde une tension presque fixe à ses bornes : environ <b>2 V</b> pour une rouge, <b>3 V</b> pour une bleue ou une blanche.</p>` },
      { h: "Il lui faut une résistance", p: `<p>Une LED ne limite pas son courant toute seule. Sans résistance, le courant grimpe et elle grille.</p><p class="formule">R = (Upile − ULED) ÷ I</p><p>Pile de 9 V, LED rouge, 15 mA : (9 − 2) ÷ 0,015 ≈ 467 Ω. On prend 470 Ω, la valeur du commerce juste au-dessus.</p>`, fig: BOUCLE_LED },
      { h: "Essaie, sans rien casser", p: `<p>Cherche une résistance qui donne entre 5 et 20 mA.</p>`, labo: "led" }],
    x: [
      N(() => { const [u, i] = au([[5, 10], [9, 10], [12, 20], [5, 15], [9, 20], [12, 10]]); return { q: `Pile de ${u} V, LED rouge (2 V), ${i} mA voulus. Quelle résistance ?`, fig: boucle(u + " V", [["R", "?"]], ["LED", "2 V"]), a: (u - 2) / i * 1000, u: "Ω", e: `(${u} − 2) ÷ ${nb(i / 1000)} = ${nb((u - 2) / i * 1000)} Ω.` }; }),
      Q("Quelle patte d'une LED va côté + ?", ["La plus longue", "La plus courte", "Peu importe"], "La longue est l'anode. Le méplat du boîtier indique la cathode."),
      Q("Que risque une LED branchée directement sur une pile de 9 V ?", ["De griller", "De briller faiblement", "Rien, elle se limite seule"], "Rien ne freine le courant."),
      Q("Le calcul donne 467 Ω. Quelle valeur du commerce choisir ?", ["470 Ω", "47 Ω", "4,7 kΩ"], "La valeur courante juste au-dessus : le courant sera un tout petit peu plus faible, donc sans risque."),
      V("La résistance peut être placée avant ou après la LED.", true, "En série, le courant est le même partout : l'ordre ne change rien."),
      Q("La LED ne s'allume pas. Que vérifier en premier ?", ["Son sens", "Sa couleur", "La marque de la pile"], "À l'envers, elle bloque. C'est la cause la plus fréquente.", boucle("9 V", [["R", "470 Ω"]], ["LED", ""]))],
    r: ["Patte longue = anode = côté +.", "Toujours une résistance en série : R = (Upile − ULED) ÷ I.", "Environ 2 V pour une rouge, 3 V pour une bleue ou une blanche.", "Vise 5 à 20 mA."] },
  { id: "condensateur", t: "Le condensateur", but: "Un petit réservoir de charge.",
    c: [
      { h: "Deux plaques face à face", p: `<p>Un <b>condensateur</b> est fait de deux plaques séparées par un isolant. Il stocke des charges et les rend quand on en a besoin.</p><p>Sa <b>capacité</b> se mesure en <b>farads (F)</b>. Un farad est énorme, donc on utilise :</p><ul><li>1 µF = un millionième de farad</li><li>1 nF = 0,001 µF</li><li>1 pF = 0,001 nF</li></ul>` },
      { h: "Deux familles", p: `<p>Les <b>céramiques</b>, petites pastilles, vont du pF à quelques µF et n'ont pas de sens.</p><p>Les <b>chimiques</b>, petits cylindres, vont de 1 à plusieurs milliers de µF. Elles ont un sens : une bande marque le <b>−</b>.</p><p class="alerte">Un condensateur chimique monté à l'envers, ou au-dessus de la tension écrite dessus, peut éclater.</p>`, fig: `<div class="grille-symboles deux"><div>${sym("C")}<span>Céramique</span></div><div>${sym("CP")}<span>Chimique (polarisé)</span></div></div>` },
      { h: "À quoi il sert", p: `<ul><li><b>lisser</b> une alimentation : il comble les petits creux de tension ;</li><li><b>bloquer le continu</b> et laisser passer un son ;</li><li><b>créer un délai</b>, avec une résistance.</li></ul><p>Une fois chargé, il ne laisse plus passer de courant continu.</p>` }],
    x: [
      Q("Quelle est l'unité de la capacité ?", ["Le farad", "L'ohm", "Le henry", "Le watt"], "Le farad (F). En pratique : µF, nF et pF."),
      N(() => { const n = au([100, 220, 470, 10, 1000]); return { q: `Convertis ${n} nF en µF.`, a: n / 1000, u: "µF", e: `1 µF = 1000 nF, donc ${n} ÷ 1000 = ${nb(n / 1000)} µF.` }; }),
      Q("Que marque la bande sur un condensateur chimique ?", ["La borne −", "La borne +", "La tension maximale"], "Attention, c'est le − qui est marqué sur ce type de condensateur."),
      F("Quel condensateur est polarisé ?", ["CP", "C", "PILE", "R"], "Le signe + indique la borne positive."),
      V("Une fois chargé, un condensateur laisse passer le courant continu.", false, "Il le bloque. Les variations, comme un son, passent."),
      Q("Ton montage tourne sous 12 V. Quel condensateur choisir ?", ["Un modèle 25 V", "Un modèle 10 V", "Un modèle 6,3 V"], "La tension écrite est un maximum : il faut de la marge au-dessus de 12 V.")],
    r: ["Il stocke des charges. Capacité en farads : µF, nF, pF.", "Chimique : la bande marque le −.", "La tension écrite dessus est un maximum.", "Il bloque le continu et laisse passer les variations."] },
  { id: "charge", t: "Charge et délai", but: "Résistance + condensateur = du temps.",
    c: [
      { h: "Remplir le réservoir", p: `<p>À travers une résistance, un condensateur ne se charge pas d'un coup : vite au début, puis de plus en plus lentement.</p><p>Le rythme est fixé par la <b>constante de temps</b>, notée τ (tau) :</p><p class="formule">τ = R × C</p><p>en secondes, avec R en ohms et C en farads. Raccourci : <b>kΩ × µF = millisecondes</b>.</p>` },
      { h: "Regarde la courbe", p: `<p>Après 1 τ, il est chargé à <b>63 %</b>. Après 5 τ, on le considère plein (99 %).</p>`, labo: "rc" },
      { h: "Où tu l'as déjà rencontré", p: `<p>L'attaque et le déclin d'une enveloppe de synthé analogique, le clignotement d'une guirlande, l'extinction douce d'un plafonnier de voiture : à chaque fois, un condensateur se charge ou se vide à travers une résistance.</p>` }],
    x: [
      N(() => { const [r, c] = au([[10, 100], [1, 100], [100, 10], [47, 10], [10, 10], [22, 100]]); return { q: `R = ${r} kΩ et C = ${c} µF. Combien vaut τ, en millisecondes ?`, a: r * c, u: "ms", e: `kΩ × µF = ms : ${r} × ${c} = ${nb(r * c)} ms, soit ${nb(r * c / 1000)} s.` }; }),
      Q("Après une durée de 1 τ, le condensateur est chargé à environ…", ["63 %", "50 %", "99 %", "10 %"], "63 % après 1 τ, 99 % après 5 τ."),
      Q("Tu veux un délai plus long. Que faire ?", ["Augmenter R ou C", "Diminuer R", "Diminuer C"], "τ = R × C : plus l'un des deux est grand, plus c'est lent."),
      N(() => { const t = au([1, 2, 0.5, 0.2]); return { q: `τ vaut ${nb(t)} s. Au bout de combien de secondes le condensateur est-il considéré plein ?`, a: 5 * t, u: "s", e: `On compte 5 τ : 5 × ${nb(t)} = ${nb(5 * t)} s.` }; }),
      V("La charge avance à vitesse constante.", false, "Elle est rapide au début, puis ralentit à mesure que le condensateur se remplit."),
      Q("Sur un synthé analogique, quel réglage repose sur ce principe ?", ["L'attaque de l'enveloppe", "La couleur des LED", "Le nombre de touches"], "Tourner le bouton change la résistance, donc le temps de charge.")],
    r: ["τ = R × C. Raccourci : kΩ × µF = ms.", "63 % après 1 τ, plein après 5 τ.", "Augmenter R ou C ralentit la charge."] }] },

{ t: "Commander", s: "Boutons, transistors, moteurs et alimentation.", l: [
  { id: "bouton", t: "Boutons et tirage", but: "Obtenir un niveau franc quand rien n'est appuyé.",
    c: [
      { h: "Interrupteur ou bouton", p: `<p>Un <b>interrupteur</b> garde sa position. Un <b>bouton-poussoir</b> ne ferme le contact que tant qu'on appuie.</p>`, fig: `<div class="grille-symboles deux"><div>${sym("INT")}<span>Interrupteur</span></div><div>${sym("BP")}<span>Bouton-poussoir</span></div></div>` },
      { h: "L'entrée flottante", p: `<p>Branche une entrée de puce sur un bouton seul : quand il est relâché, l'entrée n'est reliée <b>à rien</b>. Elle capte des parasites et lit n'importe quoi. On dit qu'elle <b>flotte</b>.</p><p>La solution : une <b>résistance de tirage</b>, souvent 10 kΩ, qui fixe le niveau au repos.</p>` },
      { h: "Tirage vers le haut", p: `<p>Ici, la résistance tire l'entrée vers +5 V. Bouton relâché : 5 V. Bouton appuyé : l'entrée est reliée à la masse, donc 0 V.</p><p>C'est le montage <b>pull-up</b>. L'inverse, vers la masse, s'appelle <b>pull-down</b>.</p>`, fig: TIRAGE }],
    x: [
      Q("Bouton relâché, quel niveau lit l'entrée ?", ["5 V", "0 V", "Un niveau aléatoire"], "La résistance tire l'entrée vers le +5 V.", TIRAGE),
      Q("Bouton appuyé, quel niveau lit l'entrée ?", ["0 V", "5 V", "2,5 V"], "Le bouton relie directement l'entrée à la masse.", TIRAGE),
      Q("Que se passe-t-il sans résistance de tirage, bouton relâché ?", ["L'entrée flotte et lit n'importe quoi", "Elle lit toujours 0", "Elle grille"], "Rien ne fixe son niveau : les parasites décident."),
      N(() => { const r = au([10, 5, 1]); return { q: `Pull-up de ${r} kΩ sous 5 V. Quel courant passe quand on appuie, en mA ?`, fig: TIRAGE, a: 5 / r, u: "mA", e: `V ÷ kΩ = mA : 5 ÷ ${r} = ${nb(5 / r)} mA.` }; }),
      F("Trouve le bouton-poussoir.", ["BP", "INT", "INTF", "C"], "Une barre que l'on pousse sur deux contacts."),
      V("On peut remplacer la résistance de pull-up par un simple fil.", false, "Appuyer relierait alors directement le +5 V à la masse : court-circuit.")],
    r: ["Une entrée reliée à rien flotte et lit n'importe quoi.", "Pull-up : résistance vers le +, le repos vaut 1.", "Pull-down : résistance vers la masse, le repos vaut 0.", "Valeur courante : 10 kΩ."] },
  { id: "transistor", t: "Le transistor", but: "Un petit courant qui en commande un grand.",
    c: [
      { h: "Un robinet électrique", p: `<p>Le <b>transistor</b> NPN a trois pattes : la <b>base</b>, le <b>collecteur</b> et l'<b>émetteur</b>. Un petit courant dans la base ouvre le passage du collecteur vers l'émetteur.</p><p>Il sert d'interrupteur sans contact, ou d'amplificateur.</p>`, fig: schema(220, 140, [["NPN", 100, 70], { t: "base", x: 62, y: 62, a: "end" }, { t: "collecteur", x: 118, y: 42 }, { t: "émetteur", x: 118, y: 106 }]) },
      { h: "Essaie", p: `<p>Maintiens le bouton appuyé : quelques dixièmes de milliampère dans la base suffisent à allumer la LED.</p>`, labo: "transistor" },
      { h: "Le gain", p: `<p>Le rapport entre les deux courants s'appelle le <b>gain</b> (β, ou hFE), souvent autour de 100.</p><p class="formule">Icollecteur = β × Ibase</p><p>C'est un maximum : le reste du circuit peut limiter le courant avant. La base a toujours besoin de sa résistance, et elle démarre vers <b>0,7 V</b>.</p>`, fig: COMMANDE_NPN }],
    x: [
      Q("Quelle patte commande un transistor NPN ?", ["La base", "Le collecteur", "L'émetteur"], "Un petit courant de base ouvre le passage collecteur-émetteur."),
      N(() => { const b = au([100, 200, 150]), i = au([0.1, 0.2, 0.5]); return { q: `Gain β = ${b}, courant de base ${nb(i)} mA. Quel courant de collecteur au maximum, en mA ?`, a: +(b * i).toFixed(3), u: "mA", e: `${b} × ${nb(i)} = ${nb(b * i)} mA.` }; }),
      F("Trouve le transistor NPN.", ["NPN", "NMOS", "AOP", "LAMPE"], "Un cercle avec la base à gauche. La flèche de l'émetteur sort : c'est un NPN."),
      Q("Aucun courant dans la base. La LED est…", ["Éteinte", "Allumée", "À moitié allumée"], "Le transistor est bloqué, comme un interrupteur ouvert.", COMMANDE_NPN),
      V("On peut relier la base directement au +9 V, sans résistance.", false, "La jonction base-émetteur se comporte comme une diode : sans résistance, elle grille."),
      Q("Pourquoi une puce passe-t-elle par un transistor pour allumer un gros ruban de LED ?", ["Sa sortie ne peut fournir que peu de courant", "Pour changer la couleur", "Pour économiser une résistance"], "Une sortie de puce donne environ 20 mA ; un ruban peut demander plusieurs ampères.")],
    r: ["NPN : base (commande), collecteur, émetteur.", "Petit courant de base, grand courant de collecteur : Ic = β × Ib au maximum.", "Toujours une résistance sur la base. Seuil vers 0,7 V."] },
  { id: "mosfet", t: "MOSFET et moteurs", but: "Commander ce qui consomme beaucoup.",
    c: [
      { h: "Commandé par une tension", p: `<p>Le <b>MOSFET</b> est un transistor qui se commande avec une <b>tension</b> sur sa <b>grille</b>, presque sans courant. Ses deux autres pattes sont le <b>drain</b> et la <b>source</b>.</p><p>Il chauffe peu, même avec plusieurs ampères : idéal pour les moteurs et les rubans de LED. Avec une carte en 5 V, choisis un modèle dit <b>« logic level »</b>.</p>`, fig: `<div class="un-symbole">${sym("NMOS")}<span>MOSFET canal N</span></div>` },
      { h: "Le coup de fouet du moteur", p: `<p>Un moteur contient des bobines, et une bobine refuse que son courant s'arrête d'un coup. Quand on coupe, elle crée une <b>surtension</b> qui peut détruire le transistor.</p><p>On ajoute donc une <b>diode de roue libre</b> en parallèle du moteur, cathode côté +. À la coupure, le courant tourne dedans et s'éteint doucement.</p>`, fig: ROUE_LIBRE },
      { h: "Le relais", p: `<p>Un <b>relais</b> est un interrupteur mécanique actionné par une bobine. Il isole complètement la commande de la puissance, mais il est lent et il claque.</p><p>Sa bobine a aussi besoin d'une diode de roue libre.</p>` }],
    x: [
      Q("Comment commande-t-on un MOSFET ?", ["Par la tension sur sa grille", "Par un fort courant de base", "Avec un aimant"], "La grille est isolée : presque aucun courant n'y entre."),
      Q("À quoi sert la diode en parallèle du moteur ?", ["À absorber la surtension à la coupure", "À faire tourner le moteur plus vite", "À l'éclairer"], "C'est la diode de roue libre : elle offre un chemin au courant de la bobine.", ROUE_LIBRE),
      P("Associe les pattes équivalentes.", [["Base", "Grille"], ["Collecteur", "Drain"], ["Émetteur", "Source"]], "Transistor NPN d'un côté, MOSFET canal N de l'autre : les rôles se correspondent."),
      F("Trouve le MOSFET.", ["NMOS", "NPN", "AOP", "ET"], "La grille est séparée du reste par un espace : elle est isolée."),
      V("Il faut aussi une diode de roue libre sur la bobine d'un relais.", true, "Toute bobine que l'on coupe crée une surtension."),
      Q("Quel est l'avantage d'un relais ?", ["Il isole totalement la commande de la puissance", "Il commute des milliers de fois par seconde", "Il est silencieux"], "Il est au contraire lent et bruyant, mais les deux circuits ne se touchent pas.")],
    r: ["MOSFET : grille, drain, source. Commandé en tension.", "Moteur ou relais : toujours une diode de roue libre, cathode côté +.", "Relais : isolé, mais lent et mécanique."] },
  { id: "alim", t: "Alimenter proprement", but: "Régulateur, découplage et fusible.",
    c: [
      { h: "Le régulateur", p: `<p>Un <b>régulateur</b> donne une tension fixe, même si l'entrée varie. Le 7805, classique, sort 5 V à partir d'environ 7 V et plus.</p><p>C'est un modèle <b>linéaire</b> : il transforme le surplus en chaleur.</p><p class="formule">Pperdue = (Ventrée − Vsortie) × I</p><p>Les régulateurs <b>à découpage</b> gaspillent bien moins.</p>` },
      { h: "Les condensateurs de découplage", p: `<p>Une puce consomme par à-coups très brefs. Un petit condensateur de <b>100 nF</b>, placé au plus près de ses pattes d'alimentation, fournit ces à-coups et évite les bugs inexplicables.</p><p>Règle simple : un 100 nF par puce, toujours.</p>` },
      { h: "Se protéger", p: `<p>Un <b>fusible</b> fond quand le courant dépasse sa valeur et coupe la boucle. Il se place en série, juste après le + de l'alimentation.</p><p>Au premier allumage, touche rapidement les composants : si l'un est brûlant, coupe tout de suite.</p><p class="alerte">Batteries au lithium : jamais de court-circuit, de perçage ni de charge sans chargeur adapté. Elles peuvent prendre feu.</p>` }],
    x: [
      N(() => { const [v, i] = au([[12, 0.5], [9, 0.5], [12, 1], [9, 0.2], [10, 1]]); return { q: `Un régulateur linéaire 5 V reçoit ${v} V et fournit ${nb(i)} A. Combien de watts perd-il en chaleur ?`, a: +((v - 5) * i).toFixed(3), u: "W", e: `(${v} − 5) × ${nb(i)} = ${nb((v - 5) * i)} W.` }; }),
      Q("Où placer le condensateur de découplage d'une puce ?", ["Au plus près de ses pattes d'alimentation", "À côté de la pile", "N'importe où sur la plaque"], "La longueur des fils ralentit la réponse : il faut être tout proche."),
      Q("Quelle valeur typique pour ce condensateur ?", ["100 nF", "100 F", "1 pF"], "Un céramique de 100 nF par puce."),
      F("Trouve le fusible.", ["FUS", "R", "POT", "L"], "Un rectangle traversé par un trait : le fil qui fond."),
      Q("Comment brancher un fusible ?", ["En série, juste après le +", "En parallèle de la pile", "Sur la masse d'une puce"], "Il doit voir passer tout le courant pour pouvoir le couper."),
      V("Un régulateur linéaire 5 V fonctionne très bien avec 5 V en entrée.", false, "Il lui faut une marge : environ 2 V de plus pour un 7805.")],
    r: ["Régulateur linéaire : perte = (Ventrée − Vsortie) × I.", "Un condensateur de 100 nF par puce, tout près de ses pattes.", "Fusible en série, juste après le +."] }] },

{ t: "Signaux et son", s: "Fréquences, filtres, amplification et logique.", l: [
  { id: "signal", t: "Le signal", but: "Quand la tension varie dans le temps.",
    c: [
      { h: "Continu et alternatif", p: `<p>Une pile donne une tension <b>continue</b> : elle ne bouge pas. Un micro produit une tension <b>alternative</b> : elle monte et descend, passe au-dessus et au-dessous de zéro.</p><p>Un son, pour un circuit, c'est exactement ça : une tension qui varie.</p>` },
      { h: "Fréquence et amplitude", p: `<p>La <b>fréquence</b> compte les allers-retours par seconde, en <b>hertz (Hz)</b>. On l'entend comme la hauteur. L'<b>amplitude</b> est la taille de la variation : c'est le volume.</p>`, labo: "son" },
      { h: "La période", p: `<p>La <b>période</b> T est la durée d'un seul cycle.</p><p class="formule">f = 1 ÷ T</p><p>Un la à 440 Hz se répète toutes les 2,3 ms environ. L'<b>oscilloscope</b> est l'appareil qui dessine ces courbes.</p>` }],
    x: [
      N(() => { const t = au([1, 2, 5, 10, 20, 4]); return { q: `Un signal se répète toutes les ${t} ms. Quelle est sa fréquence ?`, a: 1000 / t, u: "Hz", e: `f = 1 ÷ T = 1 ÷ ${nb(t / 1000)} = ${nb(1000 / t)} Hz.` }; }),
      N(() => { const f = au([50, 100, 200, 500, 1000]); return { q: `Combien de millisecondes dure un cycle à ${f} Hz ?`, a: 1000 / f, u: "ms", e: `T = 1 ÷ ${f} = ${nb(1 / f)} s, soit ${nb(1000 / f)} ms.` }; }),
      P("Associe ce qu'on règle à ce qu'on entend.", [["Fréquence", "Hauteur"], ["Amplitude", "Volume"], ["Forme d'onde", "Timbre"]], "Les trois réglages de base d'un oscillateur."),
      Q("Quel appareil dessine la forme d'un signal ?", ["L'oscilloscope", "Le multimètre", "Le fer à souder"], "Le multimètre donne un chiffre ; l'oscilloscope montre la courbe."),
      Q("Quelle source donne une tension continue ?", ["Une pile", "Un micro", "La prise murale"], "La prise murale européenne alterne 50 fois par seconde."),
      V("Doubler la fréquence fait monter le son d'une octave.", true, "440 Hz puis 880 Hz : la même note, une octave plus haut.")],
    r: ["Continu : tension fixe. Alternatif : elle change de sens.", "Fréquence en hertz = hauteur ; amplitude = volume.", "f = 1 ÷ T."] },
  { id: "filtre", t: "Les filtres RC", but: "Garder les graves ou les aigus avec deux composants.",
    c: [
      { h: "Le condensateur choisit", p: `<p>Pour un condensateur, un signal lent est presque du continu : il le freine. Un signal rapide passe facilement.</p><p>Dans un filtre <b>passe-bas</b>, le condensateur envoie les aigus à la masse. À la sortie, il reste les graves.</p>`, fig: PASSE_BAS },
      { h: "Écoute", p: `<p>La <b>fréquence de coupure</b> marque la frontière. Change la résistance et écoute les aigus disparaître.</p><p class="formule">fc = 1 ÷ (2π × R × C)</p>`, labo: "filtre" },
      { h: "Le passe-haut", p: `<p>Échange la résistance et le condensateur : seuls les aigus passent. C'est un <b>passe-haut</b>.</p><p>Un condensateur en série à l'entrée d'un ampli fait ce travail : il bloque la tension continue et laisse le son.</p>`, fig: PASSE_HAUT }],
    x: [
      Q("Quel est ce filtre ?", ["Passe-bas", "Passe-haut", "Coupe-bande"], "Le condensateur relie la sortie à la masse : il y envoie les aigus.", PASSE_BAS),
      Q("Et celui-ci ?", ["Passe-haut", "Passe-bas", "Ce n'est pas un filtre"], "Le condensateur est sur le trajet : il bloque les graves et laisse passer les aigus.", PASSE_HAUT),
      Q("Tu augmentes R dans un filtre RC. La fréquence de coupure…", ["Baisse", "Monte", "Ne change pas"], "R est au dénominateur : fc = 1 ÷ (2π × R × C)."),
      Q("Ton son est trop brillant. Quel filtre l'adoucit ?", ["Un passe-bas", "Un passe-haut", "Aucun"], "Le passe-bas retire les aigus, comme le bouton de tonalité d'une guitare."),
      V("Un condensateur laisse mieux passer les aigus que les graves.", true, "Plus le signal varie vite, moins il est freiné."),
      N(() => { const r = au([1, 2, 10, 5]); return { q: `Pour C = 1 µF, la coupure vaut environ 160 ÷ R (R en kΩ, résultat en Hz). Combien avec R = ${r} kΩ ?`, a: 160 / r, u: "Hz", e: `160 ÷ ${r} = ${nb(160 / r)} Hz environ.` }; })],
    r: ["Passe-bas : résistance en série, condensateur vers la masse.", "Passe-haut : l'inverse.", "fc = 1 ÷ (2π × R × C) : augmenter R ou C la fait baisser."] },
  { id: "aop", t: "L'ampli opérationnel", but: "Grossir un petit signal avec précision.",
    c: [
      { h: "Une différence, énormément amplifiée", p: `<p>L'<b>ampli opérationnel</b> (AOP, ou <i>op-amp</i>) a deux entrées, <b>+</b> et <b>−</b>, et une sortie. Il amplifie la différence entre les deux, des centaines de milliers de fois.</p><p>Tel quel, il est inutilisable : la moindre différence envoie la sortie en butée.</p>`, fig: `<div class="un-symbole">${sym("AOP")}<span>Entrée − en haut, entrée + en bas</span></div>` },
      { h: "La contre-réaction", p: `<p>On renvoie une partie de la sortie vers l'entrée <b>−</b>. L'AOP ajuste alors sa sortie pour garder ses deux entrées <b>à la même tension</b>. Deux résistances fixent le gain :</p><p class="formule">Gain = 1 + R2 ÷ R1</p><p>C'est le montage <b>non-inverseur</b>. Ici, l'entrée + est dessinée en haut.</p>`, fig: NON_INV },
      { h: "La saturation", p: `<p>La sortie ne peut pas dépasser la tension d'alimentation. Si le signal amplifié devrait monter plus haut, il est <b>écrêté</b> : ses sommets sont coupés net.</p><p>Une erreur en hi-fi ; l'effet recherché dans une pédale d'overdrive.</p>` }],
    x: [
      N(() => { const [a, b] = au([[1, 9], [10, 10], [1, 4], [2, 18], [10, 90]]); return { q: `Montage non-inverseur : R1 = ${a} kΩ, R2 = ${b} kΩ. Quel est le gain ?`, a: 1 + b / a, u: "×", e: `1 + ${b} ÷ ${a} = ${nb(1 + b / a)}.` }; }),
      N(() => { const g = au([10, 5, 20]), m = au([50, 100, 200]); return { q: `Un signal de ${m} mV passe dans un ampli de gain ${g}. Quelle amplitude en sortie, en volts ?`, a: g * m / 1000, u: "V", e: `${m} × ${g} = ${nb(g * m)} mV = ${nb(g * m / 1000)} V.` }; }),
      F("Trouve l'ampli opérationnel.", ["AOP", "NON", "D", "NPN"], "Un grand triangle avec deux entrées marquées + et −."),
      Q("Avec la contre-réaction, que fait l'AOP ?", ["Il garde ses deux entrées à la même tension", "Il coupe son alimentation", "Il inverse les couleurs"], "C'est la règle d'or pour analyser ces montages (tant qu'il ne sature pas)."),
      Q("Alimenté en 9 V, il devrait sortir 15 V. Que se passe-t-il ?", ["Le signal est écrêté", "Il sort bien 15 V", "Le gain change tout seul sans déformer"], "La sortie ne dépasse pas l'alimentation : les sommets sont coupés."),
      V("La contre-réaction revient sur l'entrée −.", true, "Sur l'entrée +, la sortie s'emballerait jusqu'à la butée.")],
    r: ["L'AOP amplifie la différence entre ses entrées + et −.", "Contre-réaction vers l'entrée − : les deux entrées restent égales.", "Non-inverseur : gain = 1 + R2 ÷ R1.", "La sortie ne dépasse pas l'alimentation : au-delà, écrêtage."] },
  { id: "logique", t: "La logique", but: "Des 0, des 1 et des décisions.",
    c: [
      { h: "Seulement deux niveaux", p: `<p>En <b>numérique</b>, une tension proche de 0 V vaut <b>0</b> et une tension proche de l'alimentation vaut <b>1</b>. Les petites variations n'ont plus d'importance : c'est ce qui rend le numérique fiable.</p>` },
      { h: "Les portes logiques", p: `<ul><li><b>ET</b> : sortie à 1 si <b>les deux</b> entrées sont à 1.</li><li><b>OU</b> : sortie à 1 si <b>au moins une</b> entrée est à 1.</li><li><b>NON</b> : sortie inverse de l'entrée.</li></ul>`, labo: "logique" },
      { h: "Le binaire", p: `<p>Avec plusieurs bits, on compte. Chaque position vaut le double de la précédente : 1, 2, 4, 8…</p><p class="formule">1011 = 8 + 0 + 2 + 1 = 11</p><p>Avec 8 bits (un octet), on va de 0 à 255.</p>` }],
    x: [
      { k: "qcm", g: () => { const p = au(["ET", "OU"]), a = au([0, 1]), b = au([0, 1]), s = p === "ET" ? a & b : a | b; return { q: `Porte ${p}, entrées ${a} et ${b}. Que vaut la sortie ?`, fig: sym(p), o: [String(s), String(1 - s)], e: p === "ET" ? "ET : il faut deux 1 pour obtenir 1." : "OU : un seul 1 suffit pour obtenir 1." }; } },
      N(() => { const n = 1 + Math.floor(Math.random() * 15), b = n.toString(2).padStart(4, "0"); return { q: `Convertis le nombre binaire ${b} en décimal.`, a: n, u: "", e: `${[...b].map((c, i) => c === "1" ? 8 >> i : 0).filter(Boolean).join(" + ")} = ${n}.` }; }),
      Q("Quelle est cette porte ?", ["NON", "ET", "OU"], "Un triangle et un petit rond : le rond veut dire « inversé ».", sym("NON")),
      F("Trouve la porte ET.", ["ET", "OU", "NON", "AOP"], "Dos plat et bout arrondi. La porte OU a le dos creusé et le bout pointu."),
      Q("Une machine ne démarre que si le capot est fermé et le bouton appuyé. Quelle porte ?", ["ET", "OU", "NON"], "Les deux conditions sont nécessaires."),
      Q("Combien de valeurs différentes avec 8 bits ?", ["256", "8", "16", "255"], "2 puissance 8 = 256 valeurs, de 0 à 255.")],
    r: ["0 = proche de 0 V ; 1 = proche de l'alimentation.", "ET : toutes les entrées à 1. OU : au moins une. NON : inverse.", "Positions binaires : 8, 4, 2, 1. 8 bits = 256 valeurs."] }] },

{ t: "Vers tes projets", s: "Microcontrôleur, soudure et dépannage.", l: [
  { id: "micro", t: "Le microcontrôleur", but: "Une petite puce programmable, comme sur l'Arduino.",
    c: [
      { h: "Un cerveau avec des pattes", p: `<p>Un <b>microcontrôleur</b> est un mini-ordinateur dans une puce. Il lit des entrées, exécute ton programme et pilote des sorties. Une carte <b>Arduino Uno</b> en contient un, prêt à brancher en USB.</p><p>Chaque patte peut être une <b>entrée</b> (elle lit une tension) ou une <b>sortie</b> (elle en impose une).</p>` },
      { h: "Numérique ou analogique", p: `<p>Une entrée <b>numérique</b> lit 0 ou 1 : un bouton. Une entrée <b>analogique</b> mesure une valeur : un potentiomètre, un capteur.</p><p>Sur l'Uno, la mesure va de <b>0 à 1023</b> pour 0 à 5 V. 2,5 V donnent donc environ 512.</p>` },
      { h: "Le premier programme", p: `<p>Faire clignoter une LED :</p><pre>void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}</pre><p><b>setup</b> s'exécute une fois au démarrage, <b>loop</b> se répète sans fin. <b>delay(500)</b> attend 500 millisecondes. Une patte de l'Uno fournit environ 20 mA : au-delà, passe par un transistor.</p>` }],
    x: [
      Q("Quelle partie du programme se répète sans fin ?", ["loop", "setup", "delay"], "setup s'exécute une seule fois, au démarrage."),
      P("Associe chaque élément à son type de branchement.", [["Bouton", "Entrée numérique"], ["Potentiomètre", "Entrée analogique"], ["LED", "Sortie numérique"]], "On lit un bouton ou un capteur, on commande une LED."),
      N(() => { const [v, n] = au([[2.5, 512], [5, 1023], [1.25, 256], [3.75, 767]]); return { q: `Sur l'Uno, 0 à 5 V donnent 0 à 1023. Quelle valeur lit-on environ pour ${nb(v)} V ?`, a: n, tol: .02, u: "", e: `${nb(v)} ÷ 5 × 1023 ≈ ${n}.` }; }),
      Q("Que fait delay(1000) ?", ["Une pause d'une seconde", "Une pause de 1000 secondes", "1000 clignotements"], "La durée est en millisecondes."),
      Q("Tu veux piloter un moteur de 500 mA. Comment ?", ["Avec un transistor entre la patte et le moteur", "Directement sur la patte", "Sur une entrée analogique"], "Une patte fournit environ 20 mA. Le moteur la détruirait."),
      O("Remets dans l'ordre pour un clignotement.", ["Allumer la LED", "Attendre", "Éteindre la LED", "Attendre encore", "Recommencer"], "Sans la seconde attente, la LED se rallume aussitôt et semble toujours allumée.")],
    r: ["setup : une fois. loop : sans fin.", "Entrée numérique : 0 ou 1. Entrée analogique de l'Uno : 0 à 1023.", "Environ 20 mA par patte. Au-delà : transistor."] },
  { id: "pwm", t: "La PWM", but: "Faire varier en allumant et éteignant très vite.",
    c: [
      { h: "Tricher avec le temps", p: `<p>Une sortie numérique ne connaît que 0 V et 5 V. Pour une LED à moitié allumée, on l'allume et on l'éteint des centaines de fois par seconde : l'œil ne voit qu'une moyenne.</p><p>C'est la <b>PWM</b>, modulation de largeur d'impulsion.</p>` },
      { h: "Le rapport cyclique", p: `<p>Le <b>rapport cyclique</b> est la part du temps passée à l'état haut.</p><p class="formule">Vmoyenne = rapport cyclique × Valim</p>`, labo: "pwm" },
      { h: "Où on l'utilise", p: `<p>Luminosité des LED, vitesse des moteurs, position des servomoteurs. Sur un synthé, la <i>pulse width</i> d'une onde carrée, c'est la même chose, à une fréquence audible.</p><p>Sur Arduino, <b>analogWrite(patte, valeur)</b> prend une valeur de <b>0 à 255</b> : 127 donne environ 50 %.</p>` }],
    x: [
      N(() => { const p = au([20, 40, 50, 60, 80]), v = au([5, 10]); return { q: `Rapport cyclique ${p} % sous ${v} V. Quelle est la tension moyenne ?`, a: v * p / 100, u: "V", e: `${v} × ${nb(p / 100)} = ${nb(v * p / 100)} V.` }; }),
      N(() => { const [h, t] = au([[2, 10], [5, 20], [3, 4], [1, 2], [6, 8]]); return { q: `Le signal reste haut ${h} ms sur un cycle de ${t} ms. Quel est le rapport cyclique, en % ?`, a: h / t * 100, u: "%", e: `${h} ÷ ${t} = ${nb(h / t * 100)} %.` }; }),
      Q("Pourquoi ne voit-on pas la LED clignoter ?", ["C'est trop rapide pour l'œil", "Elle ne clignote pas vraiment", "La résistance lisse la lumière"], "À plusieurs centaines de cycles par seconde, on perçoit une moyenne."),
      Q("analogWrite(9, 255) donne…", ["Une sortie toujours haute", "Une LED éteinte", "25 % de luminosité"], "L'échelle va de 0 (toujours bas) à 255 (toujours haut)."),
      V("Avec la PWM, la tension instantanée vaut 2,5 V quand on règle 50 % sous 5 V.", false, "Elle vaut toujours 0 ou 5 V. Seule la moyenne fait 2,5 V."),
      Q("Quel réglage de synthé correspond au rapport cyclique ?", ["La pulse width", "Le release", "Le portamento"], "Elle change la largeur de l'onde carrée, donc son timbre.")],
    r: ["PWM : allumer et éteindre très vite.", "Vmoyenne = rapport cyclique × Valim.", "Arduino : analogWrite de 0 à 255."] },
  { id: "souder", t: "Souder", but: "Des joints solides, brillants et sans risque.",
    c: [
      { h: "Chauffer les pièces, pas l'étain", p: `<p>On chauffe <b>la patte et la pastille</b> ensemble avec le fer pendant 1 à 2 secondes. Ensuite seulement, on apporte l'étain : il fond au contact des pièces et s'étale.</p><p>Fer entre 320 et 370 °C environ, panne propre et étamée.</p>` },
      { h: "Reconnaître un bon joint", p: `<p>Un bon joint a la forme d'un petit <b>volcan</b> lisse qui remonte le long de la patte. Une <b>boule</b> posée dessus est une <b>soudure froide</b> : elle tient mal et fait des faux contacts. Réchauffe-la avec un peu d'étain neuf.</p><p>Un <b>pont</b> est de l'étain qui relie deux pastilles voisines. On l'enlève avec de la tresse à dessouder.</p>` },
      { h: "Travailler sans se blesser", p: `<ul><li>Aère la pièce : les fumées du flux irritent.</li><li>Repose toujours le fer sur son support.</li><li>Lunettes, surtout pour couper les pattes.</li><li>Lave-toi les mains après, en particulier avec de l'étain au plomb.</li><li>Débranche le montage avant de souder.</li></ul>` }],
    x: [
      O("Remets les étapes dans l'ordre.", ["Chauffer la patte et la pastille", "Apporter l'étain", "Retirer l'étain", "Retirer le fer", "Laisser refroidir sans bouger"], "On retire l'étain avant le fer, sinon le fil reste collé. Bouger pendant le refroidissement fragilise le joint."),
      Q("À quoi ressemble un bon joint ?", ["À un petit volcan lisse", "À une boule posée sur la pastille", "À une couche noire"], "L'étain doit avoir mouillé la pastille et la patte."),
      Q("Deux pastilles voisines sont reliées par de l'étain. C'est…", ["Un pont, à retirer", "Une soudure froide", "Normal"], "Un pont crée un court-circuit. La tresse à dessouder l'absorbe."),
      V("On fait fondre l'étain sur la panne puis on le dépose sur le joint.", false, "Le flux brûle et l'étain n'accroche pas. On chauffe les pièces, puis on apporte l'étain."),
      Q("Que faire d'une soudure froide ?", ["La réchauffer avec un peu d'étain neuf", "La recouvrir de colle", "La laisser refroidir plus longtemps"], "Le flux de l'étain neuf aide à refaire un joint propre."),
      Q("Quelle précaution prendre contre les fumées ?", ["Aérer la pièce", "Souffler sur le joint", "Souder plus vite"], "Souffler sur le joint le refroidit trop vite, et ne règle rien.")],
    r: ["Chauffer les pièces, puis apporter l'étain.", "Bon joint : volcan lisse. Boule : soudure froide.", "Retirer l'étain, puis le fer.", "Aérer, lunettes, mains lavées."] },
  { id: "depanner", t: "Dépanner", but: "Une méthode quand rien ne marche.",
    c: [
      { h: "Commence par l'alimentation", p: `<p>La plupart des pannes de débutant viennent de l'alimentation, d'un fil ou d'un composant à l'envers. Suis toujours le même ordre :</p><ol><li>Regarde : fil débranché, composant à l'envers, trace de brûlure ?</li><li>Mesure la tension de la pile <b>montage branché</b>.</li><li>Vérifie que le + et la masse arrivent aux composants.</li><li>Suis le signal, étape par étape.</li></ol>` },
      { h: "Ce que disent les mesures", p: `<p>Dans une boucle en série <b>coupée</b>, aucun courant ne circule. Les résistances n'ont donc rien à leurs bornes, et toute la tension de la pile se retrouve <b>à l'endroit de la coupure</b>.</p><p>Un composant <b>en court-circuit</b>, lui, a 0 V à ses bornes alors que le courant circule.</p>` },
      { h: "Changer une chose à la fois", p: `<p>Si tu modifies trois choses et que ça marche, tu ne sais pas laquelle comptait. Change-en une, teste, note.</p><p>Et coupe en deux : si le signal est bon au milieu du circuit, la panne est dans la seconde moitié. Tu élimines la moitié des suspects à chaque mesure.</p>` }],
    x: [
      O("Par quoi commencer ? Range les étapes.", ["Regarder le montage", "Mesurer l'alimentation", "Vérifier que le + et la masse arrivent aux composants", "Suivre le signal étape par étape"], "Du plus simple au plus long. La majorité des pannes s'arrêtent aux deux premières étapes."),
      Q("Pile de 9 V, circuit en série. Le voltmètre lit 9 V aux bornes de la LED éteinte. Le plus probable ?", ["La LED est coupée ou à l'envers", "La pile est vide", "La résistance est en court-circuit"], "Toute la tension se retrouve là où le courant est bloqué.", BOUCLE_LED),
      Q("La pile affiche 9 V seule, mais 3 V une fois branchée. Conclusion ?", ["Elle est usée, ou le montage consomme trop", "Le multimètre est cassé", "Tout est normal"], "Mesure toujours en charge : une pile fatiguée fait illusion à vide."),
      Q("Un composant devient brûlant dès l'allumage. Premier geste ?", ["Couper l'alimentation", "Mesurer sa température", "Attendre qu'il se stabilise"], "On coupe d'abord, on cherche ensuite."),
      V("Il vaut mieux changer plusieurs choses d'un coup pour gagner du temps.", false, "Tu ne saurais pas laquelle était la bonne, et tu peux ajouter une panne."),
      Q("Le signal est bon au milieu du circuit, mauvais à la sortie. Où est la panne ?", ["Dans la seconde moitié", "Dans la première moitié", "Dans l'alimentation du début"], "Recommence au milieu de cette moitié : la panne est vite cernée.")],
    r: ["Regarder, mesurer l'alimentation, vérifier le + et la masse, suivre le signal.", "Boucle coupée : toute la tension est à la coupure.", "Mesurer la pile en charge.", "Une seule modification à la fois."] }] }
];

function trous() {
  const c = 2 + Math.floor(Math.random() * 14), h = "abcde", b = "fghij";
  const [m, a, e] = au([
    () => [[[c, "a"], [c, au(["c", "d", "e"])]], true, TR("Même colonne, même côté de la rainure : ils sont reliés.", "Same column, same side of the groove: they are connected.")],
    () => [[[c, "f"], [c, au(["h", "i", "j"])]], true, TR("Même colonne, trous f à j : ils sont reliés.", "Same column, holes f to j: they are connected.")],
    () => [[[c, "e"], [c, "f"]], false, TR("La rainure centrale les sépare, même s'ils sont dans la même colonne.", "The central groove separates them, even though they are in the same column.")],
    () => { const r = au([...h, ...b]); return [[[c, r], [c + 3, r]], false, TR("Même rangée, mais colonnes différentes : pas de lien au centre de la plaque.", "Same row, but different columns: no connection in the center of the board.")]; },
    () => { const r = au(["+h", "-b"]); return [[[c, r], [c + 4, r]], true, TR("Les lignes d'alimentation sont reliées sur toute la longueur.", "The power rails are connected along their whole length.")]; },
    () => [[[c, "+h"], [c, "-h"]], false, TR("Le + et le − sont deux lignes séparées. Heureusement !", "The + and − are two separate rails. Luckily!")]
  ])();
  return { q: TR("Ces deux trous sont-ils reliés sous la plaque ?", "Are these two holes connected under the board?"), a, e, fig: plaque(m), oui: TR("Reliés", "Connected"), non: TR("Séparés", "Separate") };
}
