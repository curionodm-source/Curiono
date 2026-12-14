/* CurOLO — seletor de idioma EN|PL (2026-12-14).
   Abre sempre em inglês na primeira visita; quem toca em PL vai para a
   mesma página em /pl/... e a escolha fica lembrada neste aparelho. */
(function () {
    'use strict';
    var KEY = 'curOLO-lang';
    var path = window.location.pathname;
    var isPl = path === '/pl' || path.indexOf('/pl/') === 0;
    function enToPl(p) {
        if (p === '/') return '/pl/';
        if (/terms/i.test(p)) return '/pl/terms-of-use/';
        return '/pl' + p;
    }
    function plToEn(p) {
        if (p === '/pl' || p === '/pl/') return '/';
        if (p === '/pl/terms-of-use/') return '/Terms%20of%20Use/curiono-terms-of-use.html';
        return p.slice(3);
    }
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'pl' && !isPl) { window.location.replace(enToPl(path)); return; }
    if (saved === 'en' && isPl) { window.location.replace(plToEn(path)); return; }

    function go(lang) {
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        window.location.href = lang === 'pl' ? enToPl(path) : plToEn(path);
    }
    function build() {
        if (document.getElementById('curolo-lang')) return;
        var style = document.createElement('style');
        style.textContent =
            '#curolo-lang{display:inline-flex;border:1.5px solid rgba(127,160,220,.55);' +
            'border-radius:999px;overflow:hidden;margin-left:10px;vertical-align:middle;flex:none}' +
            '#curolo-lang button{appearance:none;border:0;background:transparent;color:inherit;' +
            'font:700 13px Inter,system-ui,sans-serif;padding:6px 13px;cursor:pointer;opacity:.75}' +
            '#curolo-lang button.on{background:#2dd4bf;color:#04241f;opacity:1}' +
            '#curolo-lang.curolo-lang-fixed{position:fixed;top:10px;right:10px;z-index:9999;' +
            'background:rgba(17,28,49,.92);color:#eef4ff;margin:0}';
        document.head.appendChild(style);
        var box = document.createElement('div');
        box.id = 'curolo-lang';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Language / Język');
        box.innerHTML =
            '<button type="button" data-lang="en"' + (!isPl ? ' class="on"' : '') + '>EN</button>' +
            '<button type="button" data-lang="pl"' + (isPl ? ' class="on"' : '') + '>PL</button>';
        box.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('button[data-lang]') : null;
            if (b && (b.dataset.lang === 'pl') !== isPl) go(b.dataset.lang);
        });
        var host = document.querySelector('.header-content') ||
                   document.querySelector('.article-header-right') ||
                   document.querySelector('.about-back-nav') ||
                   document.querySelector('header');
        if (host) host.appendChild(box);
        else { box.classList.add('curolo-lang-fixed'); document.body.appendChild(box); }
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { setTimeout(build, 60); });
    else setTimeout(build, 60);
})();
