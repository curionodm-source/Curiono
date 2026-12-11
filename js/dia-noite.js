/* ============================================================
   14 — DIA E NOITE
   Copied from the demo (section 14). Creates 70 stars on
   the stage and, on each button click, toggles .light on the stage:
   the crescent moon reveals itself as the sun, the stars fade away and the
   hills turn green. All animation is CSS; the JS only
   switches the class and the label. Works with mouse, touch and
   keyboard (native button).
   ============================================================ */
(function () {
    var palco = document.getElementById('diaNoiteStage');
    var botao = document.getElementById('diaNoiteToggle');
    var rotulo = document.getElementById('diaNoiteLabel');
    var estrelas = document.getElementById('diaNoiteStars');
    if (!palco || !botao || !rotulo || !estrelas) return;
    for (var i = 0; i < 70; i++) {
        var estrela = document.createElement('span');
        estrela.className = 't-star';
        var tamanho = (Math.random() * 2 + 1).toFixed(1);
        estrela.style.width = tamanho + 'px';
        estrela.style.height = tamanho + 'px';
        estrela.style.left = (Math.random() * 100).toFixed(1) + '%';
        estrela.style.top = (Math.random() * 62).toFixed(1) + '%';
        estrela.style.animationDelay = (Math.random() * 3).toFixed(1) + 's';
        estrelas.appendChild(estrela);
    }
    botao.addEventListener('click', function () {
        var dia = palco.classList.toggle('light');
        botao.setAttribute('aria-pressed', dia ? 'true' : 'false');
        rotulo.textContent = dia ? 'Night mode' : 'Day mode';
    });
})();
