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
})();
