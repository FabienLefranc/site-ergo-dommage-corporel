/* Mesure d'audience Google Analytics, chargée uniquement après accord du visiteur.
   Aucun appel à Google Analytics ni cookie tant que le visiteur n'a pas accepté. */
(function () {
  var ID = "G-PFVVZ16K0R";
  var CLE = "fl-mesure-audience";
  var SIX_MOIS = 182 * 24 * 3600 * 1000;

  // Pas de mesure sur les copies de test (GitHub Pages, ordinateur local)
  if (!/^(www\.)?fabienlefranc\.fr$/.test(location.hostname)) return;

  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE));
      return c && Date.now() - c.date < SIX_MOIS ? c.choix : null;
    } catch (e) { return null; }
  }
  function enregistrer(choix) {
    try { localStorage.setItem(CLE, JSON.stringify({ choix: choix, date: Date.now() })); } catch (e) {}
  }

  var charge = false;
  function activer() {
    window["ga-disable-" + ID] = false;
    if (charge) return;
    charge = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 390 * 24 * 3600, // 13 mois maximum
      cookie_update: false
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }
  function desactiver() {
    window["ga-disable-" + ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var nom = c.split("=")[0].trim();
      if (nom.indexOf("_ga") !== 0) return;
      ["", "; domain=" + location.hostname, "; domain=.fabienlefranc.fr"].forEach(function (d) {
        document.cookie = nom + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  // --- Bandeau ---
  var bandeau = null, retour = null;
  function fermer() {
    if (!bandeau) return;
    bandeau.remove(); bandeau = null;
    if (retour) { retour.focus(); retour = null; }
  }
  function ouvrir() {
    if (bandeau) return;
    bandeau = document.createElement("section");
    bandeau.className = "cookie-banner";
    bandeau.tabIndex = -1;
    bandeau.setAttribute("aria-labelledby", "cookie-titre");
    bandeau.innerHTML =
      '<div class="cookie-texte"><h2 id="cookie-titre">Mesure de fréquentation</h2>' +
      "<p>Avec votre accord, ce site utilise les cookies de Google Analytics pour compter les visites et savoir quelles pages sont lues. Vous pouvez changer d'avis à tout moment en bas de page. " +
      '<a href="mentions-legales.html#cookies">En savoir plus</a></p></div>' +
      '<div class="cookie-choix"><button type="button" class="btn btn-dark" data-choix="non">Refuser</button>' +
      '<button type="button" class="btn btn-dark" data-choix="oui">Accepter</button></div>';
    bandeau.addEventListener("click", function (e) {
      var b = e.target.closest("[data-choix]");
      if (!b) return;
      var choix = b.getAttribute("data-choix");
      enregistrer(choix);
      if (choix === "oui") activer(); else desactiver();
      fermer();
    });
    document.body.insertBefore(bandeau, document.body.firstChild);
  }

  // --- Lien « Gérer les cookies » en pied de page ---
  var pied = document.querySelector(".footer-bottom p:last-child");
  if (pied) {
    var lien = document.createElement("button");
    lien.type = "button";
    lien.className = "cookie-lien";
    lien.textContent = "Gérer les cookies";
    lien.addEventListener("click", function () { ouvrir(); retour = lien; bandeau.focus(); });
    pied.appendChild(document.createTextNode(" · "));
    pied.appendChild(lien);
  }

  var choix = lire();
  if (choix === "oui") activer();
  else if (choix !== "non") ouvrir();
})();
