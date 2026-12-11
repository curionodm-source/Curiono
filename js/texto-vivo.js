/* 03 — TEXTO VIVO
   Os títulos descodificam-se: as letras surgem de caracteres
   aleatórios e fixam-se uma a uma, da esquerda para a direita,
   quando o título aparece no ecrã ao fazer scroll. Só uma vez
   por título. Funciona no telemóvel e no desktop, porque o
   gatilho é aparecer no ecrã, não o rato nem o toque. Os espaços
   e a pontuação ficam sempre quietos, e os <br> dos títulos são
   respeitados. Desligado para quem prefere menos movimento;
   sem JS o texto fica como está. */
(function () {
    var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) return;
    var SIMBOLOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&@';
    var DURACAO = 850; /* ms por título */

    function nosDeTexto(el) {
        var nos = [];
        el.childNodes.forEach(function (no) {
            if (no.nodeType === 3) nos.push(no);
        });
        return nos;
    }
    function descodificar(el) {
        if (el.dataset.descodificado) return;
        el.dataset.descodificado = '1';
        var nos = nosDeTexto(el);
        var originais = nos.map(function (no) { return no.nodeValue; });
        var total = originais.reduce(function (s, t) { return s + t.length; }, 0);
        if (!total) return;
        var inicio = null;
        function quadro(tempo) {
            if (inicio === null) inicio = tempo;
            var progresso = Math.min((tempo - inicio) / DURACAO, 1);
            var reveladas = Math.floor(progresso * total);
            var contagem = 0;
            nos.forEach(function (no, i) {
                var orig = originais[i];
                var saida = '';
                for (var j = 0; j < orig.length; j++) {
                    var c = orig[j];
                    if ((contagem + j) < reveladas || !/[A-Za-z0-9]/.test(c)) {
                        saida += c;
                    } else {
                        saida += SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
                    }
                }
                contagem += orig.length;
                no.nodeValue = saida;
            });
            if (progresso < 1) {
                requestAnimationFrame(quadro);
            } else {
                nos.forEach(function (no, i) { no.nodeValue = originais[i]; });
            }
        }
        requestAnimationFrame(quadro);
    }

    /* Título da secção + títulos dos 19 cartões da home. */
    var alvos = document.querySelectorAll('.section-title, .card-title');
    if (!alvos.length) return;
    if ('IntersectionObserver' in window) {
        var observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    descodificar(entrada.target);
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.5 });
        alvos.forEach(function (el) { observador.observe(el); });
    } else {
        alvos.forEach(descodificar);
    }
})();
