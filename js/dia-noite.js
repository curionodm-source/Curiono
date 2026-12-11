/* ============================================================
   14 — DIA E NOITE
   Copiado da demonstração (secção 14). Cria 70 estrelas no
   palco e, a cada clique no botão, alterna .light no palco:
   a lua revela-se como sol, as estrelas apagam-se e as
   colinas ficam verdes. Toda a animação é CSS; o JS só
   troca a classe e o rótulo. Funciona com rato, toque e
   teclado (botão nativo).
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
        rotulo.textContent = dia ? 'Modo noite' : 'Modo dia';
    });
})();
