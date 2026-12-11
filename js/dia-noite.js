/* ============================================================
   14 — DIA E NOITE
   Copied from the demo (section 14). Creates 70 stars on
   the stage and, on each button click, toggles .light on the stage:
   the crescent moon reveals itself as the sun, the stars fade away and the
   hills turn green. All animation is CSS; the JS only
   switches the class and the label. Works with mouse, touch and
   keyboard (native button).
   The stage button is also the homepage light button: it
   switches the whole page theme together with the stage
   (day = light theme, night = dark theme), and it starts
   in step with the page theme.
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
    function mostrarDia(dia) {
        palco.classList.toggle('light', dia);
        botao.setAttribute('aria-pressed', dia ? 'true' : 'false');
        rotulo.textContent = dia ? 'Night mode' : 'Day mode';
    }
    // Start in step with the page theme (set in <head> from the saved theme or the system).
    mostrarDia(document.documentElement.getAttribute('data-theme') === 'light');
    botao.addEventListener('click', function () {
        var dia = !palco.classList.contains('light');
        mostrarDia(dia);
        document.documentElement.setAttribute('data-theme', dia ? 'light' : 'dark');
        try { localStorage.setItem('curOLO-theme', dia ? 'light' : 'dark'); } catch (e) {}
    });
    // Follow system theme changes together with the page, while no theme is saved.
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
        if (!localStorage.getItem('curOLO-theme')) {
            mostrarDia(!e.matches);
        }
    });
})();
