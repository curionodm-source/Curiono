// =========================================================================
// BANCO DE DADOS DO DICIONÁRIO MULTILÍNGUE (CurOLO)
// =========================================================================
//
// COMO ADICIONAR UMA NOVA PALAVRA:
// 1. Role até o final deste arquivo e copie o bloco "TEMPLATE".
// 2. Cole ele logo acima da última chave de fechamento "};".
// 3. Preencha os dados e NÃO ESQUEÇA de deixar a vírgula no final do bloco!
//
// =========================================================================

const curOLODictionary = {
    
    // ==========================================
    // 1. HEMOGLOBINA
    // ==========================================
    "hemoglobin": {
        aliases: ["hemoglobina", "hemoglobins", "hemoglobinas"], 
        en: {
            phonetic: "/ˈhiː.məˌɡloʊ.bɪn/",
            pos: "NOUN • hemoglobin",
            definition: "The specialized protein inside red blood cells that binds oxygen and gives blood its characteristic red color.",
            extendedText: "Hemoglobin captures oxygen in the lungs and distributes it through the body's tissues via the circulatory system.",
            audioSrc: "" 
        },
        pt: {
            phonetic: "/ˈhiː.məˌɡloʊ.bɪn/",
            pos: "SUBSTANTIVO • hemoglobina",
            definition: "Proteína presente nas células vermelhas do sangue, responsável por transportar oxigênio pelo corpo.",
            extendedText: "A hemoglobina capta oxigênio nos pulmões e o distribui por todos os tecidos através da circulação sanguínea.",
            audioSrc: "" 
        }
    },

    // ==========================================
    // 2. TARDÍGRADO
    // ==========================================
    "tardigrade": {
        aliases: ["tardigrades", "tardígrado", "tardígrados"], 
        en: {
            phonetic: "/ˈtɑːr.dɪ.ɡreɪd/",
            pos: "NOUN • tardigrade",
            definition: "A microscopic eight-legged micro-animal capable of surviving extreme environments.",
            extendedText: "Tardigrades can survive extreme conditions, including the freezing vacuum of outer space and boiling water, by entering a state of suspended animation.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˈtɑːr.dɪ.ɡreɪd/",
            pos: "SUBSTANTIVO • tardígrado",
            definition: "Micro-animal de oito patas conhecido como 'urso d'água' devido à sua altíssima resistência.",
            extendedText: "Os tardígrados conseguem sobreviver a condições extremas, incluindo o vácuo gélido do espaço e temperaturas de ebulição, entrando em um estado de animação suspensa.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 3. RADIOCARBONO
    // ==========================================
    "radiocarbon": {
        aliases: ["radiocarbono", "carbon-14", "carbono-14"],
        en: {
            phonetic: "/ˌreɪ.di.oʊˈkɑːr.bən/",
            pos: "NOUN • radiocarbon",
            definition: "A radioactive form of carbon (carbon-14) used to estimate the age of once-living materials.",
            extendedText: "Radiocarbon dating measures how much carbon-14 remains in organic material, such as bone or charcoal. Because carbon-14 decays at a known rate, scientists can use it to estimate when the organism died, usually for objects up to about 50,000 years old.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˌreɪ.di.oʊˈkɑːr.bən/",
            pos: "SUBSTANTIVO • radiocarbono",
            definition: "Forma radioativa do carbono (carbono-14) usada para estimar a idade de materiais que já foram vivos.",
            extendedText: "A datação por radiocarbono mede quanto carbono-14 resta num material orgânico, como osso ou carvão. Como o carbono-14 diminui a um ritmo conhecido, os cientistas conseguem estimar quando o organismo morreu, geralmente para objetos com até cerca de 50.000 anos.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 4. ESTRATIGRAFIA
    // ==========================================
    "stratigraphy": {
        aliases: ["estratigrafia"],
        en: {
            phonetic: "/strəˈtɪɡ.rə.fi/",
            pos: "NOUN • stratigraphy",
            definition: "The study of layers of rock and soil, used to understand the order and age of what is buried in them.",
            extendedText: "In archaeology, stratigraphy looks at the sequence of layers in the ground. Deeper layers are usually older than the ones above them, so the position of an object in a layer helps scientists work out when it was made or left behind.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/strəˈtɪɡ.rə.fi/",
            pos: "SUBSTANTIVO • estratigrafia",
            definition: "O estudo das camadas de rocha e solo, usado para perceber a ordem e a idade do que está enterrado nelas.",
            extendedText: "Na arqueologia, a estratigrafia observa a sequência de camadas no solo. As camadas mais profundas são geralmente mais antigas do que as de cima, por isso a posição de um objeto numa camada ajuda os cientistas a perceber quando ele foi feito ou deixado ali.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 5. CUNEIFORME
    // ==========================================
    "cuneiform": {
        aliases: ["cuneiforme"],
        en: {
            phonetic: "/ˈkjuː.ni.ə.fɔːrm/",
            pos: "NOUN • cuneiform",
            definition: "An ancient writing system made with wedge-shaped marks pressed into clay tablets.",
            extendedText: "Cuneiform was used in Mesopotamia for more than 3,000 years and was adapted to write several languages.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˈkjuː.ni.ə.fɔːrm/",
            pos: "SUBSTANTIVO • cuneiforme",
            definition: "Sistema de escrita antigo feito com marcas em forma de cunha pressionadas em tabuletas de argila.",
            extendedText: "A escrita cuneiforme foi usada na Mesopotâmia durante mais de 3.000 anos e foi adaptada para escrever várias línguas.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 6. LOGOGRÁFICO
    // ==========================================
    "logographic": {
        aliases: ["logográfico", "logografico"],
        en: {
            phonetic: "/ˌlɒɡ.əˈɡræf.ɪk/",
            pos: "ADJECTIVE • logographic",
            definition: "Describing a writing system in which a sign represents a whole word.",
            extendedText: "In a logographic system, one sign can carry the meaning of a complete word instead of only one sound.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˌlɒɡ.əˈɡræf.ɪk/",
            pos: "ADJETIVO • logográfico",
            definition: "Que descreve um sistema de escrita em que um sinal representa uma palavra inteira.",
            extendedText: "Num sistema logográfico, um sinal pode ter o significado de uma palavra completa, em vez de representar apenas um som.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 7. SILÁBICO
    // ==========================================
    "syllabic": {
        aliases: ["silábico", "silabico"],
        en: {
            phonetic: "/sɪˈlæb.ɪk/",
            pos: "ADJECTIVE • syllabic",
            definition: "Describing a writing system in which a sign represents a syllable, such as “ka” or “mi.”",
            extendedText: "Syllabic signs are larger sound blocks than alphabet letters. Writers combine them to build words.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/sɪˈlæb.ɪk/",
            pos: "ADJETIVO • silábico",
            definition: "Que descreve um sistema de escrita em que um sinal representa uma sílaba, como “ka” ou “mi”.",
            extendedText: "Os sinais silábicos são blocos de som maiores do que as letras do alfabeto. Os escritores combinam-nos para formar palavras.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 8. HIERÓGLIFOS
    // ==========================================
    "hieroglyphs": {
        aliases: ["hieroglyph", "hieróglifos", "hieroglifos", "hieróglifo"],
        en: {
            phonetic: "/ˈhaɪ.rə.ɡlɪfs/",
            pos: "NOUN • hieroglyphs",
            definition: "The signs of ancient Egyptian writing, which could represent things, words, or sounds.",
            extendedText: "Hieroglyphs were carved on temples and tombs, while faster forms of Egyptian writing were used for everyday records.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˈhaɪ.rə.ɡlɪfs/",
            pos: "SUBSTANTIVO • hieróglifos",
            definition: "Sinais da escrita do Egito antigo, que podiam representar coisas, palavras ou sons.",
            extendedText: "Os hieróglifos eram gravados em templos e túmulos, enquanto formas mais rápidas da escrita egípcia eram usadas nos registos do dia a dia.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 9. TIPOS MÓVEIS
    // ==========================================
    "movable type": {
        aliases: ["tipos móveis", "tipos moveis"],
        en: {
            phonetic: "/ˈmuː.və.bəl taɪp/",
            pos: "NOUN • movable type",
            definition: "Separate letter or character pieces that can be arranged, printed, and used again.",
            extendedText: "Movable type made printing faster because the same pieces could be rearranged to print many different pages.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˈmuː.və.bəl taɪp/",
            pos: "SUBSTANTIVO • tipos móveis",
            definition: "Peças separadas com letras ou caracteres que podem ser organizadas, impressas e reutilizadas.",
            extendedText: "Os tipos móveis tornaram a impressão mais rápida, porque as mesmas peças podiam ser reorganizadas para imprimir muitas páginas diferentes.",
            audioSrc: ""
        }
    },

    // ==========================================
    // 10. UNICODE
    // ==========================================
    "Unicode": {
        aliases: [],
        en: {
            phonetic: "/ˈjuː.nɪ.koʊd/",
            pos: "NOUN • Unicode",
            definition: "A standard that allows computers to represent characters from many writing systems.",
            extendedText: "Unicode gives characters from modern and ancient scripts a consistent place in digital text, so devices can display them correctly.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/ˈjuː.nɪ.koʊd/",
            pos: "SUBSTANTIVO • Unicode",
            definition: "Sistema que permite aos computadores representar caracteres de muitos sistemas de escrita.",
            extendedText: "O Unicode dá aos caracteres de escritas modernas e antigas um lugar consistente no texto digital, para os aparelhos os mostrarem corretamente.",
            audioSrc: ""
        }
    },

    // COPIE E COLE A PRÓXIMA PALAVRA AQUI EMBAIXO:

};

/* 
=========================================================================
TEMPLATE (MOLDE) PARA COPIAR E COLAR QUANDO FOR CRIAR UMA NOVA:
=========================================================================
    // ==========================================
    // NÚMERO. NOME DA PALAVRA AQUI
    // ==========================================
    "palavra_principal_em_ingles": {
        aliases: ["variacao1", "variacao2", "palavra_em_portugues"], 
        en: {
            phonetic: "/.../",
            pos: "NOUN • palavra",
            definition: "Definição curta em inglês.",
            extendedText: "Texto longo em inglês.",
            audioSrc: ""
        },
        pt: {
            phonetic: "/.../",
            pos: "SUBSTANTIVO • palavra",
            definition: "Definição curta em português.",
            extendedText: "Texto longo em português.",
            audioSrc: ""
        }
    },
*/