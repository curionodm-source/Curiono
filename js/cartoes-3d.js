/* 02 — CARTÕES 3D
   Os cartões de artigo inclinam-se em 3D a seguir ao rato ou ao
   dedo, com um brilho que acompanha o ponteiro.
   Com rato: a inclinação segue o ponteiro. Em ecrãs de toque:
   um toque breve inclina o cartão. Desligado para quem prefere
   menos movimento. */
(function () {
    var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) return;
    var MAX = 7; /* graus máximos de inclinação */
    var cartoes = document.querySelectorAll('.article-card-link');
    if (!cartoes.length) return;
    var ratoFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function inclinar(link, x, y) {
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
