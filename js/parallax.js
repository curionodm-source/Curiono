/* ============================================================
   07 — PROFUNDIDADE (PARALLAX)
   Copiado da demonstração (secção 07). As camadas movem-se
   verticalmente só com o scroll, a velocidades diferentes:
   lua 0.12, colina traseira 0.22, colina da frente 0.42.
   A frente move-se ~3,5× mais que a lua — é isso que dá a
   sensação de profundidade. Sem JS, as camadas ficam paradas
   no sítio. Com reduzir movimento, também.
   ============================================================ */
(function () {
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var quadro = document.getElementById('parallax');
    if (!quadro || reduzido) return;
    var camadas = Array.prototype.slice.call(quadro.querySelectorAll('.layer'));
    function atualizar() {
        var rect = quadro.getBoundingClientRect();
        var p = (rect.top + rect.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + rect.height / 2);
        p = Math.max(-1, Math.min(1, p));
        camadas.forEach(function (camada) {
            var velocidade = parseFloat(camada.getAttribute('data-speed')) || 0;
            camada.style.transform = 'translateY(' + (p * velocidade * -90) + 'px)';
        });
    }
    var aAtualizar = false;
    function aoScroll() {
        if (!aAtualizar) {
            aAtualizar = true;
            requestAnimationFrame(function () { atualizar(); aAtualizar = false; });
        }
    }
    window.addEventListener('scroll', aoScroll, { passive: true });
    window.addEventListener('resize', aoScroll);
    atualizar();
})();
