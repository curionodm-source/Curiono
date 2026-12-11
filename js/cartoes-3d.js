/* 02 — CARTÕES 3D
   Os cartões de artigo inclinam-se em 3D a seguir ao rato ou ao
   dedo, com um brilho que acompanha o ponteiro.
   Com rato: a inclinação segue o ponteiro. Em ecrãs de toque:
   um toque breve inclina o cartão. Desligado para quem prefere
   menos movimento.
   CORREÇÃO v2 (2026-12-11): inclinação máxima 7° -> 11° e, para o
   efeito se ver também no telemóvel (onde o toque navega logo e
   não dá tempo de ver a inclinação), cada cartão inclina-se
   brevemente quando aparece no ecrã ao fazer scroll. Só uma vez
   por cartão. */
(function () {
    var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) return;
    var MAX = 11; /* graus máximos de inclinação */
    var cartoes = document.querySelectorAll('.article-card-link');
    if (!cartoes.length) return;
    var ratoFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function inclinar(link, x, y) {
        if (link._tempoEntrada) { clearTimeout(link._tempoEntrada); link._tempoEntrada = null; }
        var r = link.getBoundingClientRect();
        var px = (x - r.left) / r.width;
        var py = (y - r.top) / r.height;
        var ry = (px - 0.5) * 2 * MAX;
        var rx = (0.5 - py) * 2 * MAX;
        var cartao = link.querySelector('.article-card');
        if (!cartao) return;
        cartao.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        cartao.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        cartao.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        cartao.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        link.classList.add('a-inclinar');
    }
    function endireitar(link) {
        link.classList.remove('a-inclinar');
    }

    /* O cartão inclina-se brevemente quando aparece no ecrã, para
       o efeito 3D se ver sem ser preciso passar o rato ou tocar. */
    function mostrarEntrada(link) {
        if (link.dataset.entrada3d) return;
        link.dataset.entrada3d = '1';
        var cartao = link.querySelector('.article-card');
        if (!cartao) return;
        cartao.style.setProperty('--rx', '-6deg');
        cartao.style.setProperty('--ry', '7deg');
        cartao.style.setProperty('--mx', '70%');
        cartao.style.setProperty('--my', '30%');
        link.classList.add('a-inclinar');
        link._tempoEntrada = setTimeout(function () {
            link._tempoEntrada = null;
            link.classList.remove('a-inclinar');
        }, 750);
    }
    if ('IntersectionObserver' in window) {
        var observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    mostrarEntrada(entrada.target);
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.4 });
        cartoes.forEach(function (link) { observador.observe(link); });
    }

    cartoes.forEach(function (link) {
        if (ratoFino) {
            link.addEventListener('pointermove', function (e) { inclinar(link, e.clientX, e.clientY); });
            link.addEventListener('pointerleave', function () { endireitar(link); });
        } else {
            link.addEventListener('pointerdown', function (e) { inclinar(link, e.clientX, e.clientY); });
            link.addEventListener('pointerup', function () { endireitar(link); });
            link.addEventListener('pointercancel', function () { endireitar(link); });
            link.addEventListener('pointerleave', function () { endireitar(link); });
        }
    });
})();
