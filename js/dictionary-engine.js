// =========================================================================
// MOTOR DO DICIONÁRIO INTELIGENTE (COM POSICIONAMENTO INTELIGENTE PARA MOBILE)
// =========================================================================

function getCurrentLang() {
    const pageLang = document.documentElement.lang || navigator.language || 'en';
    return pageLang.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

const uiTexts = {
    en: { listenWord: "🔊 Hear the word", listenText: "🔊 Hear the text", readMore: "📖 Read more about", close: "Close" },
    pt: { listenWord: "🔊 Ouvir palavra", listenText: "🔊 Ouvir texto", readMore: "📖 Ler mais sobre", close: "Fechar" }
};

function initDictionary() {
    if (typeof curOLODictionary === 'undefined') return;

    let popup = document.querySelector('.dict-popup');
    if (!popup) {
        popup = document.createElement('div');
        popup.className = 'dict-popup';
        document.body.appendChild(popup);
    }

    const articleBody = document.querySelector('.article-body');
    if (articleBody) {
        
        // ESCUDO DE PROTEÇÃO: Ignora títulos, links e referências
        const ignoreSelectors = [
            'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
            'button', 'script', 'style', 'noscript', 
            '.article-title', '.article-subtitle', '.article-section-heading',
            '.article-category', '.article-sources', '.article-sources-list',
            '.dict-popup', '.smart-term'
        ];

        const walker = document.createTreeWalker(articleBody, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];
        let node;

        while (node = walker.nextNode()) {
            const parent = node.parentNode;
            const shouldIgnore = ignoreSelectors.some(selector => parent.closest(selector));
            if (shouldIgnore) continue;
            
            if (node.nodeValue.trim() !== '') {
                textNodes.push(node);
            }
        }

        // MAPEAMENTO DE VARIAÇÕES (Plurais, Feminino, etc.)
        const wordMap = {}; 
        for (const mainKey in curOLODictionary) {
            wordMap[mainKey.toLowerCase()] = mainKey;
            
            if (curOLODictionary[mainKey].aliases) {
                curOLODictionary[mainKey].aliases.forEach(alias => {
                    wordMap[alias.toLowerCase()] = mainKey;
                });
            }
        }

        const allSearchTerms = Object.keys(wordMap).sort((a, b) => b.length - a.length);
        const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexPattern = `\\b(${allSearchTerms.map(escapeRegExp).join('|')})\\b`;
        const masterRegex = new RegExp(regexPattern, 'gi');

        // APLICAÇÃO PERFEITA NO TEXTO CORRIDO
        textNodes.forEach(textNode => {
            const originalText = textNode.nodeValue;
            
            const newHtml = originalText.replace(masterRegex, (match) => {
                const lowerMatch = match.toLowerCase();
                const mainKey = wordMap[lowerMatch];
                
                if (mainKey) {
                    return `<span class="smart-term" data-key="${mainKey}">${match}</span>`;
                }
                return match;
            });

            if (newHtml !== originalText) {
                const template = document.createElement('template');
                template.innerHTML = newHtml;
                textNode.parentNode.replaceChild(template.content, textNode);
            }
        });
    }

    // ---------------------------------------------------------------------
    // POSICIONAMENTO DO POP-UP (corrigido 2026-12-13)
    // Antes: o pop-up abria SEMPRE acima da palavra, sem verificar se cabia;
    // com a palavra a meio do ecrã do telemóvel, o topo (título, botão × e
    // botões "Hear it") ficava fora do ecrã. Também não fechava com Escape.
    // Agora: prefere acima (como antes), mas se não couber abre abaixo; se
    // não couber inteiro em nenhum lado, limita a altura com scroll interno;
    // e faz clamp final para ficar sempre dentro do ecrã, com margem.
    // ---------------------------------------------------------------------
    let currentTerm = null;

    function closePopup() {
        popup.classList.remove('is-active');
        currentTerm = null;
    }

    function positionPopup() {
        if (!currentTerm || !popup.classList.contains('is-active')) return;

        const MARGIN = 12; // margem de segurança até às bordas do ecrã
        const GAP = 12;    // distância entre a palavra e o pop-up
        const rect = currentTerm.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Limite superior: abaixo do cabeçalho fixo (sticky) do artigo,
        // quando ele está visível no topo, para o × nunca ficar escondido.
        let topLimit = MARGIN;
        const header = document.querySelector('.article-header');
        if (header) {
            const hr = header.getBoundingClientRect();
            if (hr.top <= 0 && hr.bottom > 0 && hr.bottom < vh / 2) {
                topLimit = hr.bottom + 8;
            }
        }

        // Mede o tamanho natural (sem limites de uma abertura anterior)
        popup.style.maxWidth = Math.max(200, vw - MARGIN * 2) + 'px';
        popup.style.maxHeight = '';
        popup.style.overflowY = '';
        const popupWidth = popup.offsetWidth || 300;
        let popupHeight = popup.offsetHeight || 200;

        // Horizontal: centrado na palavra, com clamp dentro do ecrã
        let leftVp = rect.left + rect.width / 2 - popupWidth / 2;
        leftVp = Math.max(MARGIN, Math.min(leftVp, vw - popupWidth - MARGIN));

        // Vertical: acima se couber (comportamento original), senão abaixo
        const spaceAbove = rect.top - GAP - topLimit;
        const spaceBelow = vh - MARGIN - GAP - rect.bottom;
        let topVp;
        if (popupHeight <= spaceAbove) {
            topVp = rect.top - GAP - popupHeight;
        } else if (popupHeight <= spaceBelow) {
            topVp = rect.bottom + GAP;
        } else {
            // Não cabe inteiro em nenhum lado: usa o lado com mais espaço,
            // limita a altura e deixa o conteúdo rolar dentro do pop-up.
            const available = Math.max(spaceAbove, spaceBelow);
            popup.style.maxHeight = Math.max(160, available) + 'px';
            popup.style.overflowY = 'auto';
            popupHeight = popup.offsetHeight;
            topVp = spaceAbove >= spaceBelow
                ? rect.top - GAP - popupHeight
                : rect.bottom + GAP;
        }

        // Clamp final: nunca fora do ecrã (nem atrás do cabeçalho fixo)
        topVp = Math.max(topLimit, Math.min(topVp, vh - MARGIN - popupHeight));

        popup.style.top = (topVp + window.scrollY) + 'px';
        popup.style.left = (leftVp + window.scrollX) + 'px';
    }

    // Gerencia cliques na tela com posicionamento inteligente
    document.addEventListener('click', function(e) {
        const termElement = e.target.closest('.smart-term');
        const closeBtn = e.target.closest('.dict-close-btn');
        const toggleMore = e.target.closest('.dict-more-toggle');

        if (termElement) {
            e.stopPropagation();
            const key = termElement.dataset.key;
            const lang = getCurrentLang();
            const data = curOLODictionary[key][lang] || curOLODictionary[key]['en'];
            const ui = uiTexts[lang];

            popup.innerHTML = `
                <div class="dict-header">
                    <span class="dict-word">${key}</span>
                    <button class="dict-close-btn" title="${ui.close}" aria-label="${ui.close}">×</button>
                </div>
                <div class="dict-actions-row">
                    <button class="dict-audio-btn" onclick="playWordAudio('${key}')">${ui.listenWord}</button>
                    <button class="dict-audio-btn" onclick="playTextAudio('${key}')">${ui.listenText}</button>
                </div>
                <div class="dict-phonetic">${data.phonetic}</div>
                <div class="dict-pos">${data.pos}</div>
                <p class="dict-definition">${data.definition}</p>
                <div class="dict-more-container">
                    <button class="dict-more-toggle">
                        <span>${ui.readMore} ${key}</span>
                        <span>▼</span>
                    </button>
                    <div class="dict-more-content">${data.extendedText}</div>
                </div>
            `;

            // Botão × com área de toque confortável no telemóvel (só tamanho,
            // mesmo aspeto): antes eram ~20px, difícil de tocar.
            const newCloseBtn = popup.querySelector('.dict-close-btn');
            if (newCloseBtn) {
                newCloseBtn.style.minWidth = '36px';
                newCloseBtn.style.minHeight = '36px';
                newCloseBtn.style.margin = '-8px -8px -8px 0';
            }

            currentTerm = termElement;
            popup.classList.add('is-active');
            positionPopup();
        }
        else if (toggleMore) {
            e.stopPropagation();
            const content = popup.querySelector('.dict-more-content');
            const arrow = toggleMore.querySelector('span:last-child');
            content.classList.toggle('is-open');
            arrow.textContent = content.classList.contains('is-open') ? '▲' : '▼';
            // A caixa cresce/encolhe (transição de 0.3s): reposiciona para
            // continuar dentro do ecrã depois de expandir.
            positionPopup();
            setTimeout(positionPopup, 320);
        }
        else if (closeBtn || !popup.contains(e.target)) {
            closePopup();
        }
    });

    // Fechar com Escape (computador)
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && popup.classList.contains('is-active')) {
            closePopup();
        }
    });

    // Rodar o telemóvel / redimensionar com o pop-up aberto: reposiciona
    let resizeTimer = null;
    window.addEventListener('resize', function() {
        if (!popup.classList.contains('is-active')) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(positionPopup, 80);
    });
    window.addEventListener('orientationchange', function() {
        if (popup.classList.contains('is-active')) {
            setTimeout(positionPopup, 120);
        }
    });
}

function speakWithBestVoice(text, lang) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = lang === 'pt' ? 'pt-BR' : 'en-US';
    utterance.lang = targetLang;
    utterance.rate = lang === 'pt' ? 0.92 : 0.95;

    const voices = window.speechSynthesis.getVoices();
    
    if (voices.length > 0) {
        const availableVoices = voices.filter(v => v.lang.toLowerCase().includes(lang));
        
        if (availableVoices.length > 0) {
            let bestVoice = availableVoices[0];
            let highestScore = -1;

            availableVoices.forEach(voice => {
                let score = 0;
                const name = voice.name.toLowerCase();
                
                if (name.includes('premium')) score += 10;
                if (name.includes('neural')) score += 10;
                if (name.includes('natural')) score += 8;
                if (name.includes('enhanced')) score += 5;
                if (name.includes('google')) score += 4;
                if (name.includes('microsoft')) score += 4;
                
                if (lang === 'pt') {
                    if (name.includes('francisca') || name.includes('antônio') || name.includes('antonio')) score += 15;
                    if (name.includes('luciana')) score += 12;
                }

                if (score > highestScore) {
                    highestScore = score;
                    bestVoice = voice;
                }
            });

            utterance.voice = bestVoice;
        }
    }
    window.speechSynthesis.speak(utterance);
}

function playWordAudio(wordKey) {
    const lang = getCurrentLang();
    const data = curOLODictionary[wordKey][lang] || curOLODictionary[wordKey]['en'];

    if (data.audioSrc && data.audioSrc.trim() !== "") {
        new Audio(data.audioSrc).play().catch(err => console.log("Erro áudio:", err));
    } else {
        speakWithBestVoice(wordKey, lang);
    }
}

function playTextAudio(wordKey) {
    const lang = getCurrentLang();
    const data = curOLODictionary[wordKey][lang] || curOLODictionary[wordKey]['en'];

    if (data.audioSrc && data.audioSrc.trim() !== "") {
        new Audio(data.audioSrc).play().catch(err => console.log("Erro áudio:", err));
    } else {
        const textToRead = `${data.definition}. ${data.extendedText}`;
        speakWithBestVoice(textToRead, lang);
    }
}

if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDictionary);
} else {
    initDictionary();
}

