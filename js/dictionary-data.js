// =========================================================================
// BANCO DE DADOS DO DICIONÁRIO MULTILÍNGUE (CurOLO) hjhjhjhj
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