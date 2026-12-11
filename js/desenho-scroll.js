/* ============================================================
   05 — DESENHO AO SCROLL
   Copiado da demonstração (secção 05). A linha desenha-se da
   esquerda para a direita ao ritmo do scroll: o progresso p
   depende da posição do cartão no ecrã, não do tempo. Rolar
   para cima apaga a linha; rolar para baixo volta a desenhá-la.
   Os 4 pontos acendem quando a linha chega a eles (limiares
   0 / 0,36 / 0,68 / 1). Sem JS, a linha aparece completa.
   Com reduzir movimento, aparece logo completa.
   ============================================================ */
(function () {
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var wrap = document.querySelector('.draw-wrap');
    var path = document.getElementById('drawPath');
    if (!wrap || !path) return;
    var pontos = Array.prototype.slice.call(document.querySelectorAll('.draw-dot'));
    var comprimento = path.getTotalLength();
    var limiares = [0, 0.36, 0.68, 1];
    function desenhar() {
        if (reduzido) {
            path.style.strokeDasharray = comprimento;
            path.style.strokeDashoffset = 0;
            pontos.forEach(function (ponto) { ponto.classList.add('aceso'); });
            return;
        }
        var rect = wrap.getBoundingClientRect();
        var p = (window.innerHeight * 0.88 - rect.top) / (window.innerHeight * 0.88 - rect.height * 0.15);
        p = Math.max(0, Math.min(1, p));
        path.style.strokeDasharray = comprimento;
        path.style.strokeDashoffset = comprimento * (1 - p);
        pontos.forEach(function (ponto, i) {
            if (p >= limiares[i] - 0.02) ponto.classList.add('aceso');
            else ponto.classList.remove('aceso');
        });
    }
    var aDesenhar = false;
    function aoScroll() {
        if (!aDesenhar) {
            aDesenhar = true;
            requestAnimationFrame(function () { desenhar(); aDesenhar = false; });
        }
    }
    window.addEventListener('scroll', aoScroll, { passive: true });
    window.addEventListener('resize', aoScroll);
    desenhar();
})();
