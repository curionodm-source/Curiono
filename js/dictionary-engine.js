// =========================================================================
// MOTOR DO DICIONÁRIO CurOLO (limpeza completa, 2026-12-13)
// - 5-6 palavras difíceis por artigo (seleção abaixo, artigo a artigo);
//   nunca correspondência global, por isso "tell" (dizer) já não abre a
//   definição arqueológica fora do artigo de Göbekli Tepe.
// - Sublinha apenas a PRIMEIRA ocorrência de cada palavra no artigo.
// - Ignora títulos, links, fontes, legendas de fotos e caixas de comparação.
// - Palavras focáveis por teclado (Tab + Enter/Espaço, Escape fecha).
// - Posicionamento do pop-up: correção móvel publicada em 2026-12-13.
// =========================================================================

const curOLODictionarySelection = {
    "gobekli-tepe-first-temple": [
        "pre-pottery neolithic",
        "tell",
        "anthropomorphic",
        "relief",
        "domestication",
        "backfill"
    ],
    "the-code-that-changed-humanity": [
        "cuneiform",
        "hieroglyphs",
        "logographic",
        "syllabic",
        "movable type",
        "Unicode"
    ],
    "curiosity-of-the-day": [
        "necropolis",
        "cartouche",
        "antechamber",
        "gilded",
        "sarcophagus"
    ],
    "how-were-the-pyramids-really-built": [
        "quarry",
        "casing",
        "papyrus",
        "sledge",
        "friction"
    ],
    "machu-picchu-lost-city-of-the-incas": [
        "retainer",
        "radiocarbon dating",
        "ashlar",
        "masonry",
        "trapezoidal",
        "drainage"
    ],
    "the-hidden-world-beneath-the-pyramid-of-the-sun": [
        "mesoamerica",
        "talud-tablero",
        "chicomoztoc",
        "radiocarbon dating",
        "termination ritual",
        "adosada platform"
    ],
    "the-lost-library-of-alexandria": [
        "mouseion",
        "papyrus",
        "scroll",
        "patronage",
        "serapeum"
    ],
    "the-real-story-of-the-spartans": [
        "helot",
        "perioeci",
        "agoge",
        "laconic",
        "hoplite"
    ],
    "bermuda-triangle-myth-or-reality": [
        "vortex",
        "supernatural",
        "wreckage",
        "methane",
        "navigation"
    ],
    "easter-island-moai-mystery": [
        "ahu",
        "pukao",
        "tuff",
        "mana",
        "lithic mulching"
    ],
    "the-wow-signal-mystery": [
        "narrowband",
        "hydrogen line",
        "interference",
        "technosignature",
        "magnetar",
        "maser"
    ],
    "bizarre-animal-facts": [
        "cryoprotectant",
        "hemocyanin",
        "cavitation",
        "nerve net",
        "carotenoid"
    ],
    "immortal-jellyfish-turritopsis": [
        "medusa",
        "polyp",
        "transdifferentiation",
        "hydrozoan",
        "ballast water",
        "telomere"
    ],
    "tardigrades-nature-survivors": [
        "tardigrade",
        "tun",
        "cryptobiosis",
        "anhydrobiosis",
        "metabolism"
    ],
    "zombie-ants-fungus": [
        "spore",
        "Ophiocordyceps",
        "parasite",
        "social immunity",
        "extended phenotype"
    ],
    "fish-with-no-red-blood": [
        "hemoglobin",
        "erythrocyte",
        "notothenioid",
        "antifreeze glycoprotein",
        "pseudogene",
        "myoglobin"
    ],
    "what-would-happen-if-you-walked-on-the-moon": [
        "inertia",
        "regolith",
        "exosphere",
        "pressurized",
        "micrometeoroid"
    ],
    "why-earth-is-the-only-known-planet-with-life": [
        "habitable zone",
        "exoplanet",
        "transit",
        "spectrum",
        "biosignature"
    ],
    "crispr-the-gene-revolution": [
        "genome",
        "guide RNA",
        "Cas9",
        "off-target",
        "somatic",
        "germline"
    ],
    "dna-data-storage": [
        "synthetic DNA",
        "oligonucleotide",
        "primer",
        "sequencer",
        "error correction"
    ],
    "living-brain-biocomputers": [
        "neuron",
        "electrode",
        "organoid",
        "stem cell",
        "consciousness"
    ]
};

function getCurrentLang() {
    const pageLang = document.documentElement.lang || navigator.language || 'en';
    return pageLang.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

const uiTexts = {
    en: { listenWord: "Hear the word", listenText: "Hear the text", readMore: "Read more about", close: "Close", compare: "Think of it like this:", definitionOf: "Definition of" },
    pt: { listenWord: "Ouvir palavra", listenText: "Ouvir texto", readMore: "Ler mais sobre", close: "Fechar", compare: "Pensa nisto como:", definitionOf: "Definição de" }
};

function dictionarySlug(articleBody) {
    if (articleBody.dataset && articleBody.dataset.dictionaryArticle) {
        return articleBody.dataset.dictionaryArticle;
    }
    const parts = window.location.pathname.split('/').filter(Boolean);
    let slug = parts[parts.length - 1] || '';
    if (slug === 'index.html') slug = parts[parts.length - 2] || '';
    return slug;
}

function markTerm(element, key, lang) {
    element.classList.add('smart-term');
    element.dataset.key = key;
    element.setAttribute('tabindex', '0');
    element.setAttribute('role', 'button');
    element.setAttribute('aria-label', uiTexts[lang].definitionOf + ' ' + key);
}

function initDictionary() {
    if (typeof curOLODictionary === 'undefined') return;

    let popup = document.querySelector('.dict-popup');
    if (!popup) {
        popup = document.createElement('div');
        popup.className = 'dict-popup';
        document.body.appendChild(popup);
    }

    const lang = getCurrentLang();
    document.querySelectorAll('.article-body').forEach(articleBody => {
        const selectedKeys = (curOLODictionarySelection[dictionarySlug(articleBody)] || [])
            .filter(key => curOLODictionary[key]);
        if (!selectedKeys.length) return;

        // ESCUDO DE PROTEÇÃO: ignora títulos, links, fontes, legendas e
        // caixas de comparação; a palavra é sublinhada no texto corrido.
        const ignoreSelectors = [
            'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'button', 'script', 'style', 'noscript', 'figcaption',
            '.article-title', '.article-subtitle', '.article-section-heading',
            '.article-category', '.article-sources', '.article-sources-list',
            '.article-compare', '.dict-popup', '.smart-term'
        ];

        const walker = document.createTreeWalker(articleBody, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
            if (node.nodeValue.trim() !== '') textNodes.push(node);
        }

        // Só as palavras escolhidas para ESTE artigo (e as suas variantes)
        const wordMap = {};
        selectedKeys.forEach(mainKey => {
            wordMap[mainKey.toLowerCase()] = mainKey;
            (curOLODictionary[mainKey].aliases || []).forEach(alias => {
                wordMap[alias.toLowerCase()] = mainKey;
            });
        });
        const allSearchTerms = Object.keys(wordMap).sort((a, b) => b.length - a.length);
        const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const masterRegex = new RegExp(`\\b(${allSearchTerms.map(escapeRegExp).join('|')})\\b`, 'gi');

        // Apenas a PRIMEIRA ocorrência de cada palavra é sublinhada.
        const seen = new Set();
        textNodes.forEach(textNode => {
            const parent = textNode.parentNode;
            if (!parent || !parent.closest) return;
            if (ignoreSelectors.some(selector => parent.closest(selector))) return;

            // Palavras marcadas à mão no HTML (class="dict-term"): só contam
            // se estiverem na seleção deste artigo e forem a 1ª ocorrência.
            const manual = parent.closest('.dict-term');
            if (manual) {
                const key = manual.dataset.term;
                if (selectedKeys.includes(key) && !seen.has(key)) {
                    seen.add(key);
                    markTerm(manual, key, lang);
                }
                return;
            }

            const originalText = textNode.nodeValue;
            const newHtml = originalText.replace(masterRegex, (match) => {
                const mainKey = wordMap[match.toLowerCase()];
                if (mainKey && !seen.has(mainKey)) {
                    seen.add(mainKey);
                    return `<span class="smart-term" data-key="${mainKey}" tabindex="0" role="button" aria-label="${uiTexts[lang].definitionOf} ${mainKey}">${match}</span>`;
                }
                return match;
            });
            if (newHtml !== originalText) {
                const template = document.createElement('template');
                template.innerHTML = newHtml;
                textNode.parentNode.replaceChild(template.content, textNode);
            }
        });
    });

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
        const BOTTOM_MARGIN = 28; // fundo: barra do browser + progresso de leitura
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
        const spaceBelow = vh - BOTTOM_MARGIN - GAP - rect.bottom;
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

        // Altura nunca maior do que o ecrã visível: scroll interno e
        // margem inferior segura, para a última linha nunca ficar cortada.
        const maxH = vh - topLimit - BOTTOM_MARGIN;
        if (popupHeight > maxH) {
            popup.style.maxHeight = Math.max(160, maxH) + 'px';
            popup.style.overflowY = 'auto';
            popupHeight = popup.offsetHeight;
        }
        // Clamp final: nunca fora do ecrã (nem atrás do cabeçalho fixo)
        topVp = Math.max(topLimit, Math.min(topVp, vh - BOTTOM_MARGIN - popupHeight));

        popup.style.top = (topVp + window.scrollY) + 'px';
        popup.style.left = (leftVp + window.scrollX) + 'px';
    }

    // Gerencia cliques na tela com posicionamento inteligente
    document.addEventListener('click', function(e) {
        const termElement = e.target.closest('.smart-term');
        const closeBtn = e.target.closest('.dict-close-btn');
        const toggleMore = e.target.closest('.dict-more-toggle');
        const audioBtn = e.target.closest('.dict-audio-btn');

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
                    <button class="dict-audio-btn" data-audio="word" data-key="${key}"><svg class=\"curolo-inline-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polygon points=\"11 5 6 9 2 9 2 15 6 15 11 19 11 5\"/><path d=\"M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.5 9.5 0 0 1 0 13\"/></svg>${ui.listenWord}</button>
                    <button class="dict-audio-btn" data-audio="text" data-key="${key}"><svg class=\"curolo-inline-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polygon points=\"11 5 6 9 2 9 2 15 6 15 11 19 11 5\"/><path d=\"M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.5 9.5 0 0 1 0 13\"/></svg>${ui.listenText}</button>
                </div>
                <div class="dict-phonetic">${data.phonetic}</div>
                <div class="dict-pos">${data.pos}</div>
                <p class="dict-definition">${data.definition}</p>
                ${data.compare ? `<p class="dict-compare" style="border-left:3px solid #64ffda;padding-left:.6rem;margin:.6rem 0;font-style:italic;opacity:.92"><strong style="font-style:normal">${ui.compare}</strong> ${data.compare}</p>` : ''}
                <div class="dict-more-container">
                    <button class="dict-more-toggle">
                        <span><svg class=\"curolo-inline-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z\"/><path d=\"M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z\"/></svg>${ui.readMore} ${key}</span>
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
            popup.setAttribute('role', 'dialog');
            popup.setAttribute('aria-label', ui.definitionOf + ' ' + key);
            popup.classList.add('is-active');
            positionPopup();
        }
        else if (audioBtn) {
            e.stopPropagation();
            if (audioBtn.dataset.audio === 'word') {
                playWordAudio(audioBtn.dataset.key);
            } else {
                playTextAudio(audioBtn.dataset.key);
            }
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

    // Teclado: Enter/Espaço abre a palavra focada; Escape fecha e
    // devolve o foco à palavra.
    document.addEventListener('keydown', function(e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.smart-term')) {
            e.preventDefault();
            e.target.closest('.smart-term').click();
        }
        if (e.key === 'Escape' && popup.classList.contains('is-active')) {
            const term = currentTerm;
            closePopup();
            if (term) term.focus();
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
        new Audio(data.audioSrc).play().catch(() => {});
    } else {
        speakWithBestVoice(wordKey === 'Cas9' ? 'Cas nine' : wordKey, lang);
    }
}

function playTextAudio(wordKey) {
    const lang = getCurrentLang();
    const data = curOLODictionary[wordKey][lang] || curOLODictionary[wordKey]['en'];

    if (data.audioSrc && data.audioSrc.trim() !== "") {
        new Audio(data.audioSrc).play().catch(() => {});
    } else {
        const textToRead = `${data.definition}. ${data.compare ? data.compare + ' ' : ''}${data.extendedText}`;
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

