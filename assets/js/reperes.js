// Pages de référence : semaine type (aide humaine) et plan du logement (logement et véhicule).
(function () {
  function presser(boutons, actif) {
    boutons.forEach(function (b) { b.setAttribute("aria-pressed", b === actif ? "true" : "false"); });
  }

  // --- Semaine type : afficher une seule forme d'aide ---
  document.querySelectorAll("[data-semaine]").forEach(function (semaine) {
    var boutons = Array.prototype.slice.call(semaine.querySelectorAll("[data-filtre]"));
    var blocs = semaine.querySelectorAll("[data-aide]");
    boutons.forEach(function (b) {
      b.addEventListener("click", function () {
        var choix = b.getAttribute("data-filtre");
        presser(boutons, b);
        blocs.forEach(function (x) {
          x.classList.toggle("efface", choix !== "tout" && x.getAttribute("data-aide") !== choix);
        });
      });
    });
  });

  // --- Plan du logement : afficher les points vérifiés dans la pièce choisie ---
  document.querySelectorAll("[data-plan]").forEach(function (plan) {
    var boutons = Array.prototype.slice.call(plan.querySelectorAll("[data-piece]"));
    var annonce = plan.querySelector("[data-annonce]");
    boutons.forEach(function (b) {
      b.addEventListener("click", function () {
        presser(boutons, b);
        plan.querySelectorAll(".piece").forEach(function (p) {
          var active = p.id === "piece-" + b.getAttribute("data-piece");
          p.classList.toggle("active", active);
          if (active) annonce.textContent = b.textContent + " : " + p.querySelectorAll(".points li").length + " points à vérifier";
        });
      });
    });
  });
})();
