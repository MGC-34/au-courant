/* Langue de l'appli : français par défaut, anglais en option (bouton en haut de l'écran).
   TR("texte français", "English text") choisit selon la langue. Le choix est gardé sur l'appareil, à part de la progression. */
const CLE_LANGUE = "aucourant.langue";
const LANGUE = (() => { try { return localStorage.getItem(CLE_LANGUE) === "en" ? "en" : "fr"; } catch { return "fr"; } })();
const TR = (fr, en) => LANGUE === "en" ? en : fr;
const PC = TR(" %", "%"), REGION = TR("fr-FR", "en-US");
document.documentElement.lang = LANGUE;
