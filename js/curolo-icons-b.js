/* CurOLO — ícones opção B (2026-12-13, aprovado pela dona)
   Pesquisa com os 21 artigos, guardados no aparelho, voltar ao topo.
   Sem servidor nem conta: a lista de artigos vai embutida e os guardados
   ficam no localStorage do leitor (divulgado na Privacy). */
(function () {
    'use strict';

    var ARTICLES = [
        { title: "Tutankhamun's Tomb: The Discovery That Stunned the World", cat: 'History', path: 'articles/curiosity-of-the-day/' },
        { title: 'Göbekli Tepe: The Monument That Rewrote Human History', cat: 'Culture', path: 'articles/culture/gobekli-tepe-first-temple/' },
        { title: 'The Code That Changed Humanity', cat: 'Culture', path: 'articles/culture/the-code-that-changed-humanity/' },
        { title: 'How Were the Pyramids Really Built?', cat: 'History', path: 'articles/history/how-were-the-pyramids-really-built/' },
        { title: 'Machu Picchu: Lost City of the Incas', cat: 'History', path: 'articles/history/machu-picchu-lost-city-of-the-incas/' },
        { title: 'Beneath the Pyramid of the Sun: The Hidden Tunnel of Teotihuacan', cat: 'History', path: 'articles/history/the-hidden-world-beneath-the-pyramid-of-the-sun/' },
        { title: 'The Lost Library of Alexandria', cat: 'History', path: 'articles/history/the-lost-library-of-alexandria/' },
        { title: 'The Real Story of the Spartans', cat: 'History', path: 'articles/history/the-real-story-of-the-spartans/' },
        { title: 'The Bermuda Triangle: Myth or Reality?', cat: 'Mysteries', path: 'articles/mysteries/bermuda-triangle-myth-or-reality/' },
        { title: 'Easter Island: The Mystery of the "Walking" Moai', cat: 'Mysteries', path: 'articles/mysteries/easter-island-moai-mystery/' },
        { title: 'The Wow! Signal: 72 Seconds That Never Repeated', cat: 'Mysteries', path: 'articles/mysteries/the-wow-signal-mystery/' },
        { title: 'Bizarre Biology: 10 Shocking Animal Superpowers Proven by Science', cat: 'Nature', path: 'articles/nature/bizarre-animal-facts/' },
        { title: 'The Immortal Jellyfish: How One Tiny Creature Cheats Death', cat: 'Nature', path: 'articles/nature/immortal-jellyfish-turritopsis/' },
        { title: "Tardigrades: Nature's Ultimate Survivors", cat: 'Nature', path: 'articles/nature/tardigrades-nature-survivors/' },
        { title: "The Mind-Controlling Fungus: Nature's Real-Life Zombies", cat: 'Nature', path: 'articles/nature/zombie-ants-fungus/' },
        { title: 'The Fish with No Red Blood', cat: 'Science', path: 'articles/science/fish-with-no-red-blood/' },
        { title: 'What Would Happen If You Walked on the Moon?', cat: 'Science', path: 'articles/science/what-would-happen-if-you-walked-on-the-moon/' },
        { title: 'Why Earth Is the Only Known Planet with Life', cat: 'Science', path: 'articles/science/why-earth-is-the-only-known-planet-with-life/' },
        { title: 'CRISPR: The Gene Revolution', cat: 'Technology', path: 'articles/technology/crispr-the-gene-revolution/' },
        { title: 'DNA Data Storage: A Tiny Archive That Could Last for Centuries', cat: 'Technology', path: 'articles/technology/dna-data-storage/' },
        { title: 'Living Biocomputers: Human Brain Cells Grown on Microchips', cat: 'Technology', path: 'articles/technology/living-brain-biocomputers/' }
    ];

    /* Prefixo até à raiz, a partir do caminho atual (funciona em qualquer
       profundidade: homepage, artigos, obrigatórias, jogos). */
    function rootPrefix() {
        var parts = window.location.pathname.split('/').filter(Boolean);
        /* ficheiro .html no fim não conta como pasta */
        if (parts.length && /\.html?$/.test(parts[parts.length - 1])) parts.pop();
        var depth = parts.length;
        /* Em produção a raiz é o domínio; em prévia local pode haver subpasta,
           mas os caminhos dos artigos contêm sempre "articles/" quando aplicável. */
        var idx = parts.indexOf('articles');
        if (idx > -1) depth = parts.length - idx;
        else if (parts.length && ['about', 'contact', 'privacy-policy', 'games', 'saved', 'Terms of Use'].indexOf(decodeURIComponent(parts[parts.length - 1])) > -1) depth = 1;
        else if (parts.length > 1 && decodeURIComponent(parts[parts.length - 2]) === 'games') depth = 2;
        else if (parts.length && decodeURIComponent(parts[0]) === 'Terms of Use') depth = 1;
        else depth = 0;
        var prefix = '';
        for (var i = 0; i < depth; i++) prefix += '../';
        return prefix;
    }
    var PREFIX = rootPrefix();

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    /* ---------- toast ---------- */
    var toastEl = null, toastTimer = null;
    function toast(msg, linkHref, linkText) {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.className = 'curolo-toast';
            toastEl.setAttribute('role', 'status');
            document.body.appendChild(toastEl);
        }
        toastEl.classList.toggle('has-link', !!linkHref);
        toastEl.textContent = msg;
        if (linkHref) {
            var a = document.createElement('a');
            a.href = linkHref;
            a.textContent = linkText || 'Open';
            a.className = 'curolo-toast-link';
            toastEl.appendChild(document.createTextNode(' '));
            toastEl.appendChild(a);
        }
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, linkHref ? 6500 : 2600);
    }

    /* ---------- guardados (localStorage, só neste aparelho) ---------- */
    var SAVED_KEY = 'curOLO-saved';
    function getSaved() {
        try {
            var v = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
            return Array.isArray(v) ? v.filter(function (p) {
                return ARTICLES.some(function (a) { return a.path === p; });
            }) : [];
        } catch (e) { return []; }
    }
    function setSaved(list) {
        try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function currentArticlePath() {
        var p = window.location.pathname;
        var found = null;
        ARTICLES.forEach(function (a) { if (p.indexOf('/' + a.path) > -1) found = a.path; });
        return found;
    }
    function isSaved(path) { return getSaved().indexOf(path) > -1; }
    function toggleSaved(path) {
        var list = getSaved(), i = list.indexOf(path);
        if (i > -1) { list.splice(i, 1); setSaved(list); return false; }
        list.push(path); setSaved(list); return true;
    }
    function removeSaved(path) {
        setSaved(getSaved().filter(function (p) { return p !== path; }));
        renderSavedPage();
    }

    /* Página /saved/ — lista dedicada dos guardados (decisão da dona,
       2026-12-13). A homepage já não tem secção de guardados. */
    function renderSavedPage() {
        var listEl = document.getElementById('curolo-saved-page-list');
        if (!listEl) return;
        var emptyEl = document.getElementById('curolo-saved-empty');
        var countEl = document.getElementById('curolo-saved-page-count');
        var list = getSaved();
        if (countEl) countEl.textContent = list.length ? '(' + list.length + ')' : '';
        if (!list.length) {
            listEl.innerHTML = '';
            if (emptyEl) emptyEl.hidden = false;
            return;
        }
        if (emptyEl) emptyEl.hidden = true;
        listEl.innerHTML = list.map(function (path) {
            var a = ARTICLES.filter(function (x) { return x.path === path; })[0];
            if (!a) return '';
            return '<li class="curolo-saved-item">' +
                '<a class="curolo-saved-link" href="' + PREFIX + a.path + '">' +
                '<img class="curolo-saved-thumb" src="' + PREFIX + a.path + 'cover-card.svg?v=20261213-dieta" alt="" loading="lazy" width="112" height="72">' +
                '<span class="curolo-saved-text">' +
                '<span class="curolo-saved-cat">' + esc(a.cat) + '</span>' +
                '<span class="curolo-saved-title">' + esc(a.title) + '</span></span></a>' +
                '<button type="button" class="curolo-saved-remove" data-remove-saved="' + esc(a.path) +
                '" aria-label="Remove from saved: ' + esc(a.title) + '" title="Remove from saved">×</button></li>';
        }).join('');
        listEl.querySelectorAll('[data-remove-saved]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                removeSaved(btn.getAttribute('data-remove-saved'));
                toast('Removed from saved');
            });
        });
    }

    /* ---------- pesquisa ---------- */
    var overlay = null, input = null, results = null, lastFocus = null;
    function buildSearch() {
        overlay = document.createElement('div');
        overlay.className = 'curolo-search-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Search articles');
        overlay.hidden = true;
        overlay.innerHTML =
            '<div class="curolo-search-sheet">' +
            '<div class="curolo-search-head"><strong>Search CurOLO</strong>' +
            '<button type="button" class="curolo-icon-btn" data-close-search aria-label="Close search" title="Close search">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button></div>' +
            '<label class="curolo-search-label" for="curolo-search-input">Search by title or category</label>' +
            '<input id="curolo-search-input" type="search" placeholder="Try “moon”, “fungus”, “history”…" autocomplete="off">' +
            '<div class="curolo-search-results" id="curolo-search-results"></div>' +
            '</div>';
        document.body.appendChild(overlay);
        input = overlay.querySelector('#curolo-search-input');
        results = overlay.querySelector('#curolo-search-results');
        overlay.querySelector('[data-close-search]').addEventListener('click', closeSearch);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
        input.addEventListener('input', function () { renderResults(input.value); });
    }
    function renderResults(query) {
        var q = (query || '').trim().toLowerCase();
        var list = ARTICLES.filter(function (a) {
            return !q || (a.title + ' ' + a.cat).toLowerCase().indexOf(q) > -1;
        });
        results.innerHTML = list.length ? list.map(function (a) {
            return '<a class="curolo-search-result" href="' + PREFIX + a.path + '">' +
                '<span class="curolo-saved-cat">' + esc(a.cat) + '</span>' +
                '<span class="curolo-saved-title">' + esc(a.title) + '</span></a>';
        }).join('') : '<p class="curolo-search-empty">No articles found. Try another word.</p>';
    }
    function openSearch() {
        if (!overlay) buildSearch();
        lastFocus = document.activeElement;
        overlay.hidden = false;
        document.body.classList.add('curolo-search-open');
        renderResults(input.value);
        setTimeout(function () { input.focus(); }, 30);
    }
    function closeSearch() {
        if (!overlay) return;
        overlay.hidden = true;
        document.body.classList.remove('curolo-search-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay && !overlay.hidden) closeSearch();
    });

    /* ---------- dado: artigo surpresa ---------- */
    function randomArticle() {
        var here = currentArticlePath();
        var pool = ARTICLES.filter(function (a) { return a.path !== here; });
        var pick = pool[Math.floor(Math.random() * pool.length)];
        window.location.href = PREFIX + pick.path;
    }

    /* ---------- voltar ao topo ---------- */
    function buildBackToTop() {
        var p = window.location.pathname;
        var longPage = p === '/' || p === '/index.html' || p.indexOf('/articles/') > -1 ||
            p.indexOf('/privacy-policy') > -1 ||
            decodeURIComponent(p).indexOf('/Terms of Use/') > -1;
        if (!longPage) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'curolo-back-to-top';
        btn.setAttribute('aria-label', 'Back to top');
        btn.title = 'Back to top';
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(btn);
        var onScroll = function () {
            btn.classList.toggle('show', window.scrollY > 600);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function init() {
        document.querySelectorAll('[data-curolo-search]').forEach(function (btn) {
            btn.addEventListener('click', openSearch);
        });
        renderSavedPage();
        buildBackToTop();
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else { init(); }

    window.CurOLOIconsB = {
        articles: ARTICLES,
        prefix: PREFIX,
        openSearch: openSearch,
        randomArticle: randomArticle,
        currentArticlePath: currentArticlePath,
        isSaved: isSaved,
        toggleSaved: toggleSaved,
        toast: toast
    };
})();
