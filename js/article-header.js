document.addEventListener('DOMContentLoaded', function() {
    // Calculate prefix based on current page location
    const currentPath = window.location.pathname;
    
    // For pages in articles/category/article/ structure
    // We need to go up 3 levels to reach the root
    const isInArticles = currentPath.includes('/articles/');
    const prefix = (window.CurOLOIconsB && window.CurOLOIconsB.prefix) ||
        (currentPath.includes('/articles/curiosity-of-the-day/') ? '../../' : '../../../');

    // 1. INJEÇÃO DO CABEÇALHO DO ARTIGO
    const headerContainer = document.querySelector('header.article-header');
    if (headerContainer) {
        headerContainer.innerHTML = `
            <div class="article-header-content">
                <div class="article-header-left">
                    <a href="${prefix}" class="article-logo-small" aria-label="CurOLO home" title="CurOLO home">
                        <img src="${prefix}logo/logo.svg?v=20261213-dieta" width="29" height="28" alt="">
                        <span class="article-logo-small-text">CurOLO</span>
                    </a>
                </div>
                <div class="article-header-right">
                    <button type="button" class="curolo-icon-btn" id="articleSearchBtn" aria-label="Search articles" title="Search">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>
                    </button>
                    <a href="${prefix}" class="curolo-icon-btn" aria-label="Home" title="Home"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></a>
                    <button type="button" class="curolo-icon-btn curolo-font-btn" id="articleFontBtn" aria-label="Text size" title="Text size">Aa</button>
                    <button type="button" class="curolo-icon-btn" id="articleSaveBtn" aria-label="Save article for later" aria-pressed="false" title="Save for later">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>
                    </button>
                    <button class="curolo-icon-btn theme-toggle" id="themeToggle" aria-label="Switch theme" title="Switch theme">
                        <span class="theme-icon moon-icon" aria-hidden="true" style="display: none;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                            </svg>
                        </span>
                        <span class="theme-icon sun-icon" aria-hidden="true">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="5"></circle>
                                <line x1="12" y1="1" x2="12" y2="3"></line>
                                <line x1="12" y1="21" x2="12" y2="23"></line>
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                                <line x1="1" y1="12" x2="3" y2="12"></line>
                                <line x1="21" y1="12" x2="23" y2="12"></line>
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                            </svg>
                        </span>
                    </button>
                </div>
            </div>
        `;
    }

 // 2. INJEÇÃO DO BOTÃO DE COMPARTILHAMENTO E POP-UP
    const metaContainer = document.querySelector('.article-meta');
    if (metaContainer && !metaContainer.querySelector('.article-share-container')) {
        const shareHtml = `
            <div class="article-share-container" style="position: relative; display: inline-block; margin-left: auto;">
                <button class="share-main-btn" id="shareMainBtn" aria-haspopup="true" aria-expanded="false" aria-controls="sharePopupModal" style="display: inline-flex; align-items: center; gap: 8px; background-color: var(--color-text); color: var(--color-bg); border: none; padding: 8px 16px; border-radius: 999px; font-family: var(--font-sans); font-size: 13px; font-weight: 600; cursor: pointer; transition: opacity 0.2s;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
                    Share
                </button>

                <div class="share-popup-modal" id="sharePopupModal" style="display: none; position: absolute; right: 0; top: calc(100% + 10px); width: 280px; background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 20px; box-shadow: var(--shadow-md); z-index: 1000; font-family: var(--font-sans);">
                    <div style="font-weight: 700; font-size: 15px; color: var(--color-text); margin-bottom: 16px;">Share this article</div>
                    
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                        <a href="#" onclick="window.open('https://twitter.com/intent/tweet?url=' + encodeURIComponent(window.location.href), '_blank'); return false;" style="display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--color-text); font-size: 14px; font-weight: 500;">
                            <span style="width: 32px; height: 32px; border-radius: 50%; background: rgba(128, 128, 128, 0.14); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px;" aria-hidden="true">𝕏</span>
                            Share on X
                        </a>
                        <a href="#" onclick="window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(window.location.href), '_blank'); return false;" style="display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--color-text); font-size: 14px; font-weight: 500;">
                            <span style="width: 32px; height: 32px; border-radius: 50%; background: rgba(24, 119, 242, 0.1); display: flex; align-items: center; justify-content: center; color: #1877F2;"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></span>
                            Facebook
                        </a>
                        <a href="#" onclick="window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(window.location.href), '_blank'); return false;" style="display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--color-text); font-size: 14px; font-weight: 500;">
                            <span style="width: 32px; height: 32px; border-radius: 50%; background: rgba(37, 211, 102, 0.1); display: flex; align-items: center; justify-content: center; color: #25D366;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg></span>
                            WhatsApp
                        </a>
                        <a href="#" id="shareCopyLink" style="display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--color-text); font-size: 14px; font-weight: 500;">
                            <span style="width: 32px; height: 32px; border-radius: 50%; background: rgba(100, 100, 100, 0.1); display: flex; align-items: center; justify-content: center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg></span>
                            Copy link
                        </a>
                    </div>

                    <div style="border-top: 1px solid var(--color-border); margin-top: 16px; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--color-text-muted);">
                        <span>Pass it on to a curious friend.</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                    </div>
                </div>
            </div>
        `;
        metaContainer.insertAdjacentHTML('beforeend', shareHtml);

        // Lógica de abrir/fechar o pop-up ao clicar no botão
        const shareBtn = document.getElementById('shareMainBtn');
        const shareModal = document.getElementById('sharePopupModal');

        function setShareOpen(open) {
            shareModal.style.display = open ? 'block' : 'none';
            shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        shareBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            setShareOpen(shareModal.style.display !== 'block');
        });

        document.addEventListener('click', function(e) {
            if (!shareModal.contains(e.target) && e.target !== shareBtn) {
                setShareOpen(false);
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') setShareOpen(false);
        });

        // Copiar o link: só anunciar sucesso se a cópia acontecer mesmo.
        document.getElementById('shareCopyLink').addEventListener('click', async function(e) {
            e.preventDefault();
            try {
                await navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
            } catch (err) {
                alert('Could not copy automatically. Please copy the link from the address bar.');
            }
        });
    }

    // 3. ATIVAÇÃO DO BOTÃO DE TEMA
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const moonIcon = themeToggle.querySelector('.moon-icon');
        const sunIcon = themeToggle.querySelector('.sun-icon');
        
        function updateThemeIcon(theme) {
            if (theme === 'dark') {
                /* O ícone mostra o destino: no escuro, o sol (tocar clareia). */
                moonIcon.style.display = 'none';
                sunIcon.style.display = 'block';
                themeToggle.setAttribute('aria-label', 'Switch to light mode');
                themeToggle.setAttribute('title', 'Switch to light mode');
            } else {
                moonIcon.style.display = 'block';
                sunIcon.style.display = 'none';
                themeToggle.setAttribute('aria-label', 'Switch to dark mode');
                themeToggle.setAttribute('title', 'Switch to dark mode');
            }
        }
        
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        updateThemeIcon(currentTheme);
        
        themeToggle.addEventListener('click', function() {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('curOLO-theme', newTheme);
            updateThemeIcon(newTheme);
        });

    }

    // 4. MINI GAMES — cartão de sugestão no fim do artigo.
    // Cada jogo fica ligado ao seu artigo; nos outros aparece o cartão genérico.
    const miniGames = [
        {
            article: '/articles/nature/zombie-ants-fungus/',
            name: 'Zombie Ant — The Forager',
            hook: 'You read the story — now guide Lina the forager and gather food for the colony.',
            url: 'games/zombie-ant/',
            thumb: `<img src="/games/zombie-ant/cover.svg?v=20261213-capa2" alt="Zombie Ant — The Forager cover artwork (AI-generated)" loading="lazy" style="width:100%;height:100%;display:block;object-fit:cover">`
        }
    ];
    // Selo visível sobre a capa (a miniatura é position:relative no CSS);
    // estilo inline para ser legível nos dois temas, sem depender de CSS novo.
    const aiBadge = `<span style="position:absolute;left:6px;bottom:6px;z-index:3;padding:2px 7px;border-radius:999px;background:rgba(3,19,33,.72);color:#fff;font-family:var(--font-sans);font-size:9px;font-weight:600;line-height:1.5;letter-spacing:.02em;white-space:nowrap;pointer-events:none">AI illustration</span>`;
    const articleBody = document.querySelector('.article-body');
    if (articleBody && !document.querySelector('.game-suggestion')) {
        const matchedGame = miniGames.find(function(game) {
            return currentPath.includes(game.article);
        });
        let suggestionHtml;
        if (matchedGame) {
            suggestionHtml = `
            <aside class="game-suggestion">
                <div class="game-suggestion-thumb">${matchedGame.thumb}${aiBadge}</div>
                <div class="game-suggestion-text">
                    <p class="game-suggestion-label"><svg class="curolo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9h12a4 4 0 0 1 4 4v2.5a3 3 0 0 1-5.2 2L15 15.5H9L7.2 17.5A3 3 0 0 1 2 15.5V13a4 4 0 0 1 4-4z"/><path d="M6.5 12h3M8 10.5v3"/><path d="M15.5 11h.01M18 13.5h.01"/></svg>Play the mini game</p>
                    <h3>${matchedGame.name}</h3>
                    <p>${matchedGame.hook}</p>
                    <p class="nota-ia">Game artwork is AI-generated.</p>
                </div>
                <a class="game-btn" href="${prefix}${matchedGame.url}">Play now →</a>
            </aside>`;
        } else {
            suggestionHtml = `
            <aside class="game-suggestion generic">
                <div class="game-suggestion-thumb"><img src="/games/zombie-ant/cover.svg?v=20261213-capa2" alt="Zombie Ant — The Forager cover artwork (AI-generated)" loading="lazy" style="width:100%;height:100%;display:block;object-fit:cover">${aiBadge}</div>
                <div class="game-suggestion-text">
                    <p class="game-suggestion-label"><svg class="curolo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9h12a4 4 0 0 1 4 4v2.5a3 3 0 0 1-5.2 2L15 15.5H9L7.2 17.5A3 3 0 0 1 2 15.5V13a4 4 0 0 1 4-4z"/><path d="M6.5 12h3M8 10.5v3"/><path d="M15.5 11h.01M18 13.5h.01"/></svg>CurOLO Mini Games</p>
                    <h3>Take a Playful Break</h3>
                    <p>Small games inspired by our stories—starting with Zombie Ant.</p>
                    <p class="nota-ia">Game artwork is AI-generated.</p>
                </div>
                <a class="game-btn" href="${prefix}games/">See games →</a>
            </aside>`;
        }
        articleBody.insertAdjacentHTML('afterend', suggestionHtml);
    }


    // 5. ÍCONES OPÇÃO B — pesquisa, dado, Aa, guardar, tempo de leitura,
    //    partilha também no fim do artigo.
    const iconsB = window.CurOLOIconsB;
    const searchBtn = document.getElementById('articleSearchBtn');
    if (searchBtn && iconsB) searchBtn.addEventListener('click', iconsB.openSearch);

    // Aa: tamanho do texto do artigo, guardado no aparelho do leitor.
    const FONT_KEY = 'curOLO-text-size';
    const FONT_SIZES = [16, 18, 20, 22];
    let fontSize = 18;
    try {
        const savedSize = parseInt(localStorage.getItem(FONT_KEY), 10);
        if (FONT_SIZES.indexOf(savedSize) > -1) fontSize = savedSize;
    } catch (e) {}
    function applyFontSize() {
        document.documentElement.style.setProperty('--curolo-article-size', fontSize + 'px');
    }
    applyFontSize();
    const fontBtn = document.getElementById('articleFontBtn');
    if (fontBtn) fontBtn.addEventListener('click', function() {
        const next = FONT_SIZES[(FONT_SIZES.indexOf(fontSize) + 1) % FONT_SIZES.length];
        fontSize = next;
        applyFontSize();
        try { localStorage.setItem(FONT_KEY, String(fontSize)); } catch (e) {}
        if (iconsB) iconsB.toast('Text size: ' + fontSize + 'px');
    });

    // Guardar artigo: marcador dourado quando guardado; a lista vive em /saved/.
    const saveBtn = document.getElementById('articleSaveBtn');
    if (saveBtn && iconsB) {
        const articlePath = iconsB.currentArticlePath();
        function paintSave() {
            const saved = articlePath && iconsB.isSaved(articlePath);
            saveBtn.classList.toggle('curolo-saved-on', !!saved);
            saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
            saveBtn.setAttribute('aria-label', saved ? 'Remove from saved' : 'Save article for later');
            saveBtn.title = saved ? 'Saved — tap to remove' : 'Save for later';
        }
        paintSave();
        saveBtn.addEventListener('click', function() {
            if (!articlePath) return;
            const nowSaved = iconsB.toggleSaved(articlePath);
            paintSave();
            if (nowSaved) iconsB.toast('Saved for later', prefix + 'saved/', 'See saved');
            else iconsB.toast('Removed from saved');
        });
    }

    // Tempo de leitura junto à data: só o texto do artigo, sem a lista
    // de fontes nem as legendas das imagens, a 200 palavras/minuto,
    // arredondado para cima — o número exibido bate com a leitura real.
    if (metaContainer && articleBody && !metaContainer.querySelector('.curolo-reading-time')) {
        const clone = articleBody.cloneNode(true);
        clone.querySelectorAll('.article-sources, figcaption').forEach(function (el) { el.remove(); });
        const sourcesHeading = Array.from(clone.querySelectorAll('h2')).find(function (el) { return el.textContent.trim() === 'Sources'; });
        if (sourcesHeading) sourcesHeading.remove();
        const words = (clone.textContent || '').trim().split(/\s+/).filter(Boolean).length;
        const minutes = Math.max(1, Math.ceil(words / 200));
        const timeItem = document.createElement('div');
        timeItem.className = 'article-meta-item curolo-reading-time';
        timeItem.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>' + minutes + ' min read</span>';
        const shareBox = metaContainer.querySelector('.article-share-container');
        if (shareBox) metaContainer.insertBefore(timeItem, shareBox);
        else metaContainer.appendChild(timeItem);
    }

    // Partilha também no fim do artigo (depois do corpo, antes do cartão do jogo).
    if (articleBody && !document.querySelector('.curolo-share-end')) {
        const endShare = document.createElement('div');
        endShare.className = 'curolo-share-end';
        endShare.innerHTML =
            '<p class="curolo-share-end-title">Enjoyed this one?</p>' +
            '<p class="curolo-share-end-text">Share it with a curious friend who would enjoy it too.</p>' +
            '<div class="curolo-share-end-actions">' +
            '<button type="button" class="curolo-share-end-btn" id="shareEndBtn">↗ Share this article</button>' +
            '</div>' +
            '<div class="curolo-share-end-pop" id="shareEndPop" hidden>' +
            '<a href="#" data-share-x>𝕏 &nbsp;Share on X</a>' +
            '<a href="#" data-share-wa><svg class="curolo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>WhatsApp</a>' +
            '<a href="#" data-share-copy><svg class="curolo-inline-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>Copy link</a>' +
            '</div>';
        const gameCard = document.querySelector('.game-suggestion');
        if (gameCard) gameCard.parentNode.insertBefore(endShare, gameCard);
        else articleBody.insertAdjacentElement('afterend', endShare);
        const endBtn = endShare.querySelector('#shareEndBtn');
        const endPop = endShare.querySelector('#shareEndPop');
        endBtn.addEventListener('click', function() { endPop.hidden = !endPop.hidden; });
        endShare.querySelector('[data-share-x]').addEventListener('click', function(e) {
            e.preventDefault();
            window.open('https://twitter.com/intent/tweet?url=' + encodeURIComponent(window.location.href), '_blank');
        });
        endShare.querySelector('[data-share-wa]').addEventListener('click', function(e) {
            e.preventDefault();
            window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(window.location.href), '_blank');
        });
        endShare.querySelector('[data-share-copy]').addEventListener('click', async function(e) {
            e.preventDefault();
            try {
                await navigator.clipboard.writeText(window.location.href);
                if (iconsB) iconsB.toast('Link copied to clipboard!');
            } catch (err) {
                if (iconsB) iconsB.toast('Could not copy automatically. Please copy the link from the address bar.');
            }
        });
    }

});
