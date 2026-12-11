/* 01 — ENTRADA EM CENA
   Slogan palavra a palavra + revelar ao descer.
   Sem JS, tudo fica visível como antes. */
(function () {
    var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('js');

    /* Slogan do cabeçalho, palavra a palavra */
    var tagline = document.querySelector('.logo-text .tagline');
    if (tagline && !reduzir) {
        var palavras = tagline.textContent.trim().split(/\s+/);
        tagline.innerHTML = palavras.map(function (p, i) {
            return '<span class="palavra" style="--i:' + i + '">' + p + '</span>';
        }).join(' ');
    }

    /* Revelar ao descer */
    var itens = document.querySelectorAll('.revelar');
    if (!('IntersectionObserver' in window) || reduzir) {
        itens.forEach(function (el) { el.classList.add('visivel'); });
        return;
    }
    /* Atraso em escada dentro de cada grupo (ex.: cartões da grelha) */
    var porPai = new Map();
    itens.forEach(function (el) {
        var pai = el.parentElement;
        var n = porPai.get(pai) || 0;
        porPai.set(pai, n + 1);
        el.style.setProperty('--atraso', Math.min(n % 4, 3) * 70 + 'ms');
    });
    var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('visivel');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    itens.forEach(function (el) { obs.observe(el); });

    /* Números a contar (faixa de estatísticas) */
    var numeros = document.querySelectorAll('.stat-number[data-contar]');
    numeros.forEach(function (el) {
        var alvo = parseInt(el.getAttribute('data-contar'), 10);
        if (reduzir || !('IntersectionObserver' in window)) { el.textContent = alvo; return; }
        var obsNum = new IntersectionObserver(function (ents) {
            ents.forEach(function (en) {
                if (!en.isIntersecting) return;
                obsNum.unobserve(el);
                var inicio = null, duracao = 1200;
                function passo(ts) {
                    if (!inicio) inicio = ts;
                    var p = Math.min((ts - inicio) / duracao, 1);
                    var suave = 1 - Math.pow(1 - p, 3);
                    el.textContent = Math.round(alvo * suave);
                    if (p < 1) requestAnimationFrame(passo);
                }
                requestAnimationFrame(passo);
            });
        }, { threshold: 0.4 });
        obsNum.observe(el);
    });
})();
