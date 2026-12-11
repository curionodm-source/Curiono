/* CONFETE DO DADO
   Chuva de confete quando o dado sorteia um artigo.
   Só código, sem bibliotecas. */
(function () {
    var CORES = ['#168C9C', '#3CC9D6', '#7C5CFF', '#38BDF8', '#F5C542', '#FFFFFF'];
    window.lancarConfete = function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (var i = 0; i < 36; i++) {
            var p = document.createElement('span');
            p.className = 'confete';
            p.style.left = (Math.random() * 100) + 'vw';
            p.style.backgroundColor = CORES[i % CORES.length];
            p.style.animationDuration = (1.4 + Math.random() * 1.1) + 's';
            p.style.animationDelay = (Math.random() * 0.25) + 's';
            p.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
            document.body.appendChild(p);
            p.addEventListener('animationend', function (e) { e.target.remove(); });
            setTimeout(function (el) { el.remove(); }, 3500, p);
        }
    };
})();
