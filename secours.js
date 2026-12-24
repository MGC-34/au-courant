/* Un fichier perdu en route (connexion hésitante) laisserait une page vide : on recharge, deux fois au plus. */
addEventListener("load", function () {
  if (document.body.dataset.vue) return;
  var n = 2; try { n = +sessionStorage.getItem("aucourant.essais") || 0; sessionStorage.setItem("aucourant.essais", n + 1); } catch (e) { }
  if (n < 2) setTimeout(function () { location.reload(); }, 400);
  else document.getElementById("vue").innerHTML = "<p class='alerte'>L'appli n'a pas fini de se charger. Vérifie ta connexion, puis relance-la.<br>The app did not finish loading. Check your connection, then restart it.</p>";
});
