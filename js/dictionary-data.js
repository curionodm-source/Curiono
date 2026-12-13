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

    "genome": { aliases: ["genomes","genoma"], en:{phonetic:"/ˈdʒiː.noʊm/",pos:"NOUN • genome",definition:"The complete set of DNA instructions in a cell or organism.",extendedText:"The human genome contains about three billion DNA letters, organized into chromosomes.",audioSrc:""}, pt:{phonetic:"/ˈdʒiː.noʊm/",pos:"SUBSTANTIVO • genoma",definition:"O conjunto completo de instruções de DNA numa célula ou organismo.",extendedText:"O genoma humano contém cerca de três mil milhões de letras de DNA, organizadas em cromossomas.",audioSrc:""} },
    "guide RNA": { aliases: ["RNA guia"], en:{phonetic:"/ɡaɪd ɑːr en eɪ/",pos:"NOUN • guide RNA",definition:"A short RNA molecule that leads a Cas protein to a matching DNA target.",extendedText:"Changing the guide RNA changes where CRISPR looks in the DNA.",audioSrc:""}, pt:{phonetic:"/ɡaɪd ɑːr en eɪ/",pos:"SUBSTANTIVO • RNA guia",definition:"Molécula curta de RNA que leva uma proteína Cas até um alvo correspondente no DNA.",extendedText:"Mudar o RNA guia muda o lugar onde o CRISPR procura no DNA.",audioSrc:""} },
    "Cas9": { aliases: [], en:{phonetic:"/kæs naɪn/",pos:"NOUN • Cas9",definition:"A protein used in CRISPR systems that can cut DNA at a guided location.",extendedText:"Cas9 works with guide RNA: the RNA helps find the target and Cas9 makes the cut.",audioSrc:""}, pt:{phonetic:"/kæs naɪn/",pos:"SUBSTANTIVO • Cas9",definition:"Proteína usada nos sistemas CRISPR que consegue cortar DNA num local guiado.",extendedText:"A Cas9 trabalha com o RNA guia: o RNA ajuda a encontrar o alvo e a Cas9 faz o corte.",audioSrc:""} },
    "somatic": { aliases: ["somática","somatica"], en:{phonetic:"/səˈmæt.ɪk/",pos:"ADJECTIVE • somatic",definition:"Relating to body cells other than eggs or sperm.",extendedText:"Somatic gene editing affects the treated person and is not passed to their children.",audioSrc:""}, pt:{phonetic:"/səˈmæt.ɪk/",pos:"ADJETIVO • somática",definition:"Relativo às células do corpo que não são óvulos nem espermatozoides.",extendedText:"A edição somática afeta a pessoa tratada e não passa para os seus filhos.",audioSrc:""} },
    "germline": { aliases: ["linha germinativa"], en:{phonetic:"/ˈdʒɜːrm.laɪn/",pos:"NOUN • germline",definition:"The cells that can pass DNA to the next generation, including eggs, sperm, and early embryos.",extendedText:"Germline editing could be inherited by future generations, so it raises major safety and ethical concerns.",audioSrc:""}, pt:{phonetic:"/ˈdʒɜːrm.laɪn/",pos:"SUBSTANTIVO • linha germinativa",definition:"Células que podem passar DNA para a geração seguinte, incluindo óvulos, espermatozoides e embriões iniciais.",extendedText:"A edição germinativa pode ser herdada por gerações futuras, por isso levanta grandes preocupações de segurança e ética.",audioSrc:""} },
    "off-target": { aliases: ["fora do alvo"], en:{phonetic:"/ɔːf ˈtɑːr.ɡɪt/",pos:"ADJECTIVE • off-target",definition:"Happening at a DNA location other than the intended target.",extendedText:"An off-target edit can occur when CRISPR cuts a sequence that looks similar to the target.",audioSrc:""}, pt:{phonetic:"/ɔːf ˈtɑːr.ɡɪt/",pos:"ADJETIVO • fora do alvo",definition:"Que acontece num local do DNA diferente do alvo pretendido.",extendedText:"Uma edição fora do alvo pode acontecer quando o CRISPR corta uma sequência parecida com o alvo.",audioSrc:""} },

    "antechamber": { aliases: ["antecâmara"], en:{phonetic:"/ˈæntitʃeɪmbər/",pos:"NOUN • antechamber",definition:"A smaller room that leads into a larger or more important room.",extendedText:"A smaller room that leads into a larger or more important room.",audioSrc:""}, pt:{phonetic:"/ˈæntitʃeɪmbər/",pos:"SUBSTANTIVO • antecâmara",definition:"Uma sala menor que conduz a uma sala maior ou mais importante.",extendedText:"Uma sala menor que conduz a uma sala maior ou mais importante.",audioSrc:""} },
    "sarcophagus": { aliases: ["sarcófago"], en:{phonetic:"/sɑːrˈkɒfəɡəs/",pos:"NOUN • sarcophagus",definition:"A stone container used to hold a coffin or body.",extendedText:"A stone container used to hold a coffin or body.",audioSrc:""}, pt:{phonetic:"/sɑːrˈkɒfəɡəs/",pos:"SUBSTANTIVO • sarcófago",definition:"Um recipiente de pedra usado para guardar um caixão ou corpo.",extendedText:"Um recipiente de pedra usado para guardar um caixão ou corpo.",audioSrc:""} },
    "cartouche": { aliases: ["cartucho"], en:{phonetic:"/kɑːrˈtuːʃ/",pos:"NOUN • cartouche",definition:"An oval frame around Egyptian hieroglyphs that spell a royal name.",extendedText:"An oval frame around Egyptian hieroglyphs that spell a royal name.",audioSrc:""}, pt:{phonetic:"/kɑːrˈtuːʃ/",pos:"SUBSTANTIVO • cartucho",definition:"Uma moldura oval à volta de hieróglifos egípcios que formam um nome real.",extendedText:"Uma moldura oval à volta de hieróglifos egípcios que formam um nome real.",audioSrc:""} },
    "canopic": { aliases: ["canópico"], en:{phonetic:"/kəˈnoʊpɪk/",pos:"ADJECTIVE • canopic",definition:"Relating to jars or containers used to hold organs removed during mummification.",extendedText:"Relating to jars or containers used to hold organs removed during mummification.",audioSrc:""}, pt:{phonetic:"/kəˈnoʊpɪk/",pos:"ADJETIVO • canópico",definition:"Relacionado com vasos ou recipientes usados para guardar órgãos retirados durante a mumificação.",extendedText:"Relacionado com vasos ou recipientes usados para guardar órgãos retirados durante a mumificação.",audioSrc:""} },
    "necropolis": { aliases: ["necrópole"], en:{phonetic:"/nəˈkrɒpəlɪs/",pos:"NOUN • necropolis",definition:"A large ancient cemetery, literally a city of the dead.",extendedText:"A large ancient cemetery, literally a city of the dead.",audioSrc:""}, pt:{phonetic:"/nəˈkrɒpəlɪs/",pos:"SUBSTANTIVO • necrópole",definition:"Um grande cemitério antigo, literalmente uma cidade dos mortos.",extendedText:"Um grande cemitério antigo, literalmente uma cidade dos mortos.",audioSrc:""} },
    "excavation": { aliases: ["escavação"], en:{phonetic:"/ˌekskəˈveɪʃən/",pos:"NOUN • excavation",definition:"The careful digging and recording of an archaeological site.",extendedText:"The careful digging and recording of an archaeological site.",audioSrc:""}, pt:{phonetic:"/ˌekskəˈveɪʃən/",pos:"SUBSTANTIVO • escavação",definition:"A escavação e o registo cuidadosos de um local arqueológico.",extendedText:"A escavação e o registo cuidadosos de um local arqueológico.",audioSrc:""} },
    "cryptobiosis": { aliases: ["criptobiose"], en:{phonetic:"/ˌkrɪptoʊbaɪˈoʊsɪs/",pos:"NOUN • cryptobiosis",definition:"A state in which metabolism slows almost to a stop during extreme conditions.",extendedText:"A state in which metabolism slows almost to a stop during extreme conditions.",audioSrc:""}, pt:{phonetic:"/ˌkrɪptoʊbaɪˈoʊsɪs/",pos:"SUBSTANTIVO • criptobiose",definition:"Estado em que o metabolismo fica quase parado durante condições extremas.",extendedText:"Estado em que o metabolismo fica quase parado durante condições extremas.",audioSrc:""} },
    "tun": { aliases: ["tun"], en:{phonetic:"/tʌn/",pos:"NOUN • tun",definition:"The compact, dry, curled form a tardigrade enters to survive harsh conditions.",extendedText:"The compact, dry, curled form a tardigrade enters to survive harsh conditions.",audioSrc:""}, pt:{phonetic:"/tʌn/",pos:"SUBSTANTIVO • tun",definition:"Forma compacta, seca e enrolada que um tardígrado assume para sobreviver a condições difíceis.",extendedText:"Forma compacta, seca e enrolada que um tardígrado assume para sobreviver a condições difíceis.",audioSrc:""} },
    "anhydrobiosis": { aliases: ["anidrobiose"], en:{phonetic:"/ænˌhaɪdroʊbaɪˈoʊsɪs/",pos:"NOUN • anhydrobiosis",definition:"Survival in a dry state after losing almost all body water.",extendedText:"Survival in a dry state after losing almost all body water.",audioSrc:""}, pt:{phonetic:"/ænˌhaɪdroʊbaɪˈoʊsɪs/",pos:"SUBSTANTIVO • anidrobiose",definition:"Sobrevivência em estado seco depois de perder quase toda a água do corpo.",extendedText:"Sobrevivência em estado seco depois de perder quase toda a água do corpo.",audioSrc:""} },
    "metabolism": { aliases: ["metabolismo"], en:{phonetic:"/məˈtæbəlɪzəm/",pos:"NOUN • metabolism",definition:"The chemical processes that keep an organism alive and produce energy.",extendedText:"The chemical processes that keep an organism alive and produce energy.",audioSrc:""}, pt:{phonetic:"/məˈtæbəlɪzəm/",pos:"SUBSTANTIVO • metabolismo",definition:"Processos químicos que mantêm um organismo vivo e produzem energia.",extendedText:"Processos químicos que mantêm um organismo vivo e produzem energia.",audioSrc:""} },
    "radiation": { aliases: ["radiação"], en:{phonetic:"/ˌreɪdiˈeɪʃən/",pos:"NOUN • radiation",definition:"Energy sent out as waves or particles, which can damage living cells at high levels.",extendedText:"Energy sent out as waves or particles, which can damage living cells at high levels.",audioSrc:""}, pt:{phonetic:"/ˌreɪdiˈeɪʃən/",pos:"SUBSTANTIVO • radiação",definition:"Energia emitida como ondas ou partículas, que em níveis altos pode danificar células vivas.",extendedText:"Energia emitida como ondas ou partículas, que em níveis altos pode danificar células vivas.",audioSrc:""} },
    "rehydrate": { aliases: ["reidratar"], en:{phonetic:"/riːˈhaɪdreɪt/",pos:"VERB • rehydrate",definition:"To take in water again after being dry.",extendedText:"To take in water again after being dry.",audioSrc:""}, pt:{phonetic:"/riːˈhaɪdreɪt/",pos:"VERBO • reidratar",definition:"Voltar a absorver água depois de estar seco.",extendedText:"Voltar a absorver água depois de estar seco.",audioSrc:""} },
    "gravity": { aliases: ["gravidade"], en:{phonetic:"/ˈɡrævəti/",pos:"NOUN • gravity",definition:"The force that pulls objects toward one another.",extendedText:"On the Moon, gravity is about one-sixth as strong as on Earth.",audioSrc:""}, pt:{phonetic:"/ˈɡrævəti/",pos:"SUBSTANTIVO • gravidade",definition:"Força que atrai objetos uns para os outros.",extendedText:"Na Lua, a gravidade é cerca de um sexto da gravidade da Terra.",audioSrc:""} },
    "inertia": { aliases: ["inércia"], en:{phonetic:"/ɪˈnɜːrʃə/",pos:"NOUN • inertia",definition:"Resistance to a change in movement.",extendedText:"A heavy object on the Moon is easier to lift, but still hard to stop because its inertia does not disappear.",audioSrc:""}, pt:{phonetic:"/ɪˈnɜːrʃə/",pos:"SUBSTANTIVO • inércia",definition:"Resistência a uma mudança de movimento.",extendedText:"Um objeto pesado na Lua é mais fácil de levantar, mas continua difícil de parar porque a sua inércia não desaparece.",audioSrc:""} },
    "regolith": { aliases: ["regolito"], en:{phonetic:"/ˈreɡəlɪθ/",pos:"NOUN • regolith",definition:"Broken rock and dust covering a planet or moon.",extendedText:"Lunar regolith is sharp because wind and water do not smooth its grains.",audioSrc:""}, pt:{phonetic:"/ˈreɡəlɪθ/",pos:"SUBSTANTIVO • regolito",definition:"Rocha partida e poeira que cobrem um planeta ou uma lua.",extendedText:"O regolito lunar é afiado porque não há vento nem água para suavizar os grãos.",audioSrc:""} },
    "exosphere": { aliases: ["exosfera"], en:{phonetic:"/ˈeksəsfɪər/",pos:"NOUN • exosphere",definition:"The extremely thin outer layer of an atmosphere.",extendedText:"The Moon has an exosphere so thin that it is effectively a vacuum for humans.",audioSrc:""}, pt:{phonetic:"/ˈeksəsfɪər/",pos:"SUBSTANTIVO • exosfera",definition:"Camada exterior extremamente fina de uma atmosfera.",extendedText:"A Lua tem uma exosfera tão fina que, para humanos, funciona como vácuo.",audioSrc:""} },
    "micrometeoroid": { aliases: ["micrometeoroids", "micrometeoroide", "micrometeoroides"], en:{phonetic:"/ˌmaɪkroʊˈmiːtiərɔɪd/",pos:"NOUN • micrometeoroid",definition:"A very small rocky or metallic particle traveling through space.",extendedText:"Spacesuits help protect astronauts from tiny micrometeoroids.",audioSrc:""}, pt:{phonetic:"/ˌmaɪkroʊˈmiːtiərɔɪd/",pos:"SUBSTANTIVO • micrometeoroide",definition:"Partícula rochosa ou metálica muito pequena que viaja pelo espaço.",extendedText:"Os fatos espaciais ajudam a proteger os astronautas de micrometeoroides.",audioSrc:""} },
    "quarry": { aliases: ["quarries", "pedreira", "pedreiras"], en:{phonetic:"/ˈkwɒri/",pos:"NOUN • quarry",definition:"A place where stone is cut from the ground.",extendedText:"Most Great Pyramid blocks came from limestone quarries near Giza.",audioSrc:""}, pt:{phonetic:"/ˈkwɒri/",pos:"SUBSTANTIVO • pedreira",definition:"Local onde a pedra é cortada do solo.",extendedText:"A maioria dos blocos da Grande Pirâmide veio de pedreiras de calcário perto de Gizé.",audioSrc:""} },
    "limestone": { aliases: ["calcário"], en:{phonetic:"/ˈlaɪmstoʊn/",pos:"NOUN • limestone",definition:"A pale rock often used for building.",extendedText:"Fine white limestone from Tura covered the Great Pyramid.",audioSrc:""}, pt:{phonetic:"/ˈlaɪmstoʊn/",pos:"SUBSTANTIVO • calcário",definition:"Rocha clara muito usada em construção.",extendedText:"Calcário branco fino de Tura cobria a Grande Pirâmide.",audioSrc:""} },
    "casing": { aliases: ["revestimento"], en:{phonetic:"/ˈkeɪsɪŋ/",pos:"NOUN • casing",definition:"An outer covering that protects or finishes a structure.",extendedText:"The pyramid casing made its sides smooth and bright.",audioSrc:""}, pt:{phonetic:"/ˈkeɪsɪŋ/",pos:"SUBSTANTIVO • revestimento",definition:"Cobertura exterior que protege ou termina uma estrutura.",extendedText:"O revestimento da pirâmide tornava os lados lisos e brilhantes.",audioSrc:""} },
    "sledge": { aliases: ["sledges", "trenó", "trenós"], en:{phonetic:"/sledʒ/",pos:"NOUN • sledge",definition:"A flat vehicle pulled over ground to carry heavy loads.",extendedText:"Teams dragged stone blocks on wooden sledges.",audioSrc:""}, pt:{phonetic:"/sledʒ/",pos:"SUBSTANTIVO • trenó",definition:"Veículo plano puxado pelo solo para transportar cargas pesadas.",extendedText:"Equipas arrastavam blocos de pedra em trenós de madeira.",audioSrc:""} },
    "ramp": { aliases: ["ramps", "rampa", "rampas"], en:{phonetic:"/ræmp/",pos:"NOUN • ramp",definition:"A sloping surface used to move things up or down.",extendedText:"Ramps let workers haul blocks upward gradually.",audioSrc:""}, pt:{phonetic:"/ræmp/",pos:"SUBSTANTIVO • rampa",definition:"Superfície inclinada usada para subir ou descer cargas.",extendedText:"As rampas permitiam puxar blocos para cima gradualmente.",audioSrc:""} },
    "papyrus": { aliases: ["papiro"], en:{phonetic:"/pəˈpaɪrəs/",pos:"NOUN • papyrus",definition:"An ancient writing material made from a plant.",extendedText:"The Diary of Merer is a papyrus work record.",audioSrc:""}, pt:{phonetic:"/pəˈpaɪrəs/",pos:"SUBSTANTIVO • papiro",definition:"Material antigo de escrita feito de uma planta.",extendedText:"O Diário de Merer é um registo de trabalho em papiro.",audioSrc:""} },
    "citadel": { aliases: ["citadels", "cidadela"], en:{phonetic:"/ˈsɪtədəl/",pos:"NOUN • citadel",definition:"A fortified place or stronghold, often on high ground.",extendedText:"Machu Picchu is often called a citadel, though it was probably a royal estate.",audioSrc:""}, pt:{phonetic:"/ˈsɪtədəl/",pos:"SUBSTANTIVO • cidadela",definition:"Lugar fortificado, muitas vezes em terreno alto.",extendedText:"Machu Picchu é muitas vezes chamada cidadela, embora provavelmente fosse uma propriedade real.",audioSrc:""} },
    "terrace": { aliases: ["terraces", "terraço", "terraços"], en:{phonetic:"/ˈterəs/",pos:"NOUN • terrace",definition:"A flat step-like platform built on a slope.",extendedText:"Inca terraces created farming space and controlled rainwater.",audioSrc:""}, pt:{phonetic:"/ˈterəs/",pos:"SUBSTANTIVO • terraço",definition:"Plataforma plana em degrau construída numa encosta.",extendedText:"Os terraços incas criavam espaço agrícola e controlavam a chuva.",audioSrc:""} },
    "ashlar": { aliases: ["alvenaria ashlar"], en:{phonetic:"/ˈæʃlər/",pos:"NOUN • ashlar",definition:"Carefully cut stone blocks fitted together, often without mortar.",extendedText:"Ashlar walls at Machu Picchu fit tightly without mortar.",audioSrc:""}, pt:{phonetic:"/ˈæʃlər/",pos:"SUBSTANTIVO • ashlar",definition:"Blocos de pedra cuidadosamente cortados e encaixados, muitas vezes sem argamassa.",extendedText:"As paredes ashlar de Machu Picchu encaixam sem argamassa.",audioSrc:""} },
    "erosion": { aliases: ["erosão"], en:{phonetic:"/ɪˈroʊʒən/",pos:"NOUN • erosion",definition:"The wearing away of soil or rock by water, wind, or ice.",extendedText:"Terraces and drains reduced erosion from heavy rain.",audioSrc:""}, pt:{phonetic:"/ɪˈroʊʒən/",pos:"SUBSTANTIVO • erosão",definition:"Desgaste do solo ou da rocha por água, vento ou gelo.",extendedText:"Terraços e drenos reduziram a erosão da chuva intensa.",audioSrc:""} },
    "retainer": { aliases: ["retainers", "criado", "assistentes"], en:{phonetic:"/rɪˈteɪnər/",pos:"NOUN • retainer",definition:"An attendant who serves an important person or household.",extendedText:"Retainers likely lived at Machu Picchu to serve the royal estate.",audioSrc:""}, pt:{phonetic:"/rɪˈteɪnər/",pos:"SUBSTANTIVO • criado",definition:"Assistente que serve uma pessoa importante ou uma casa real.",extendedText:"Criados provavelmente viviam em Machu Picchu para servir a propriedade real.",audioSrc:""} },
    "alleged": { aliases: ["allegedly", "alegado"], en:{phonetic:"/əˈledʒd/",pos:"ADJECTIVE • alleged",definition:"Claimed but not proven.",extendedText:"Alleged disappearances need evidence before they become facts.",audioSrc:""}, pt:{phonetic:"/əˈledʒd/",pos:"ADJETIVO • alegado",definition:"Afirmado, mas não provado.",extendedText:"Desaparecimentos alegados precisam de provas.",audioSrc:""} },
    "vortex": { aliases: ["vortices", "vórtice"], en:{phonetic:"/ˈvɔːrteks/",pos:"NOUN • vortex",definition:"A spinning flow of air or water.",extendedText:"Stories blame magnetic vortices, but evidence is missing.",audioSrc:""}, pt:{phonetic:"/ˈvɔːrteks/",pos:"SUBSTANTIVO • vórtice",definition:"Fluxo giratório de ar ou água.",extendedText:"Histórias culpam vórtices magnéticos, mas faltam provas.",audioSrc:""} },
    "compass": { aliases: ["compasses", "bússola"], en:{phonetic:"/ˈkʌmpəs/",pos:"NOUN • compass",definition:"An instrument that shows direction using Earth’s magnetic field.",extendedText:"A compass points toward magnetic north, not exactly true north.",audioSrc:""}, pt:{phonetic:"/ˈkʌmpəs/",pos:"SUBSTANTIVO • bússola",definition:"Instrumento que mostra direção usando o campo magnético da Terra.",extendedText:"Uma bússola aponta para o norte magnético, não exatamente o norte verdadeiro.",audioSrc:""} },
    "current": { aliases: ["currents", "corrente"], en:{phonetic:"/ˈkɜːrənt/",pos:"NOUN • current",definition:"A flow of water or air in one direction.",extendedText:"The Gulf Stream current can carry wreckage far away.",audioSrc:""}, pt:{phonetic:"/ˈkɜːrənt/",pos:"SUBSTANTIVO • corrente",definition:"Fluxo de água ou ar numa direção.",extendedText:"A corrente do Golfo pode levar destroços para longe.",audioSrc:""} },
    "reef": { aliases: ["reefs", "recife"], en:{phonetic:"/riːf/",pos:"NOUN • reef",definition:"A ridge of rock or coral near the surface of the sea.",extendedText:"Shallow reefs are dangerous for ships.",audioSrc:""}, pt:{phonetic:"/riːf/",pos:"SUBSTANTIVO • recife",definition:"Crista de rocha ou coral perto da superfície do mar.",extendedText:"Recifes rasos são perigosos para navios.",audioSrc:""} },
    "wreckage": { aliases: ["destroços"], en:{phonetic:"/ˈrekɪdʒ/",pos:"NOUN • wreckage",definition:"The broken remains of a ship, plane, or vehicle.",extendedText:"No confirmed wreckage from Flight 19 has been found.",audioSrc:""}, pt:{phonetic:"/ˈrekɪdʒ/",pos:"SUBSTANTIVO • destroços",definition:"Restos partidos de um navio, avião ou veículo.",extendedText:"Não foram encontrados destroços confirmados do Voo 19.",audioSrc:""} },
    "agoge": { aliases: ["agoge espartana"], en:{phonetic:"/əˈɡoʊdʒi/",pos:"NOUN • agoge",definition:"The Spartan state training system for citizen boys.",extendedText:"Boys entered the agoge at about seven.",audioSrc:""}, pt:{phonetic:"/əˈɡoʊdʒi/",pos:"SUBSTANTIVO • agoge",definition:"Sistema estatal espartano de treino para rapazes cidadãos.",extendedText:"Rapazes entravam na agoge por volta dos sete anos.",audioSrc:""} },
    "helot": { aliases: ["helots", "hilota", "hilotas"], en:{phonetic:"/ˈhelət/",pos:"NOUN • helot",definition:"A state-owned serf in ancient Sparta, usually from conquered peoples.",extendedText:"Helots farmed land for Spartan citizens.",audioSrc:""}, pt:{phonetic:"/ˈhelət/",pos:"SUBSTANTIVO • hilota",definition:"Servo do Estado na antiga Esparta, geralmente de povos conquistados.",extendedText:"Hilotas cultivavam terra para cidadãos espartanos.",audioSrc:""} },
    "hoplite": { aliases: ["hoplites", "hoplita"], en:{phonetic:"/ˈhɒplaɪt/",pos:"NOUN • hoplite",definition:"A heavily armed ancient Greek foot soldier with spear and shield.",extendedText:"Spartan hoplites fought in close formation.",audioSrc:""}, pt:{phonetic:"/ˈhɒplaɪt/",pos:"SUBSTANTIVO • hoplita",definition:"Soldado grego antigo fortemente armado com lança e escudo.",extendedText:"Hoplitas espartanos lutavam em formação cerrada.",audioSrc:""} },
    "phalanx": { aliases: ["falange"], en:{phonetic:"/ˈfeɪlæŋks/",pos:"NOUN • phalanx",definition:"A close formation of soldiers with shields and spears.",extendedText:"A phalanx worked when soldiers stayed together.",audioSrc:""}, pt:{phonetic:"/ˈfeɪlæŋks/",pos:"SUBSTANTIVO • falange",definition:"Formação cerrada de soldados com escudos e lanças.",extendedText:"Uma falange funcionava quando soldados ficavam juntos.",audioSrc:""} },
    "citizen": { aliases: ["citizens", "cidadão"], en:{phonetic:"/ˈsɪtɪzən/",pos:"NOUN • citizen",definition:"A person with full legal rights in a city or state.",extendedText:"Full Spartan citizens were a minority.",audioSrc:""}, pt:{phonetic:"/ˈsɪtɪzən/",pos:"SUBSTANTIVO • cidadão",definition:"Pessoa com direitos legais plenos numa cidade ou Estado.",extendedText:"Cidadãos espartanos plenos eram minoria.",audioSrc:""} },
    "oligarchy": { aliases: ["oligarquia"], en:{phonetic:"/ˈɒlɪɡɑːrki/",pos:"NOUN • oligarchy",definition:"Government by a small group of people.",extendedText:"Sparta mixed kings, elders, and officials in an oligarchic system.",audioSrc:""}, pt:{phonetic:"/ˈɒlɪɡɑːrki/",pos:"SUBSTANTIVO • oligarquia",definition:"Governo por um pequeno grupo de pessoas.",extendedText:"Esparta misturava reis, anciãos e oficiais num sistema oligárquico.",audioSrc:""} },
    "neuron": { aliases: ["neurons", "neurónio"], en:{phonetic:"/ˈnʊərɒn/",pos:"NOUN • neuron",definition:"A nerve cell that sends electrical and chemical signals.",extendedText:"Neurons in a dish can change activity with feedback.",audioSrc:""}, pt:{phonetic:"/ˈnʊərɒn/",pos:"SUBSTANTIVO • neurónio",definition:"Célula nervosa que envia sinais elétricos e químicos.",extendedText:"Neurónios numa placa podem mudar atividade com feedback.",audioSrc:""} },
    "organoid": { aliases: ["organoids", "organoide"], en:{phonetic:"/ˈɔːrɡənɔɪd/",pos:"NOUN • organoid",definition:"A tiny lab-grown tissue that resembles part of an organ.",extendedText:"A brain organoid is not a whole brain.",audioSrc:""}, pt:{phonetic:"/ˈɔːrɡənɔɪd/",pos:"SUBSTANTIVO • organoide",definition:"Pequeno tecido cultivado em laboratório que se parece com parte de um órgão.",extendedText:"Um organoide cerebral não é um cérebro inteiro.",audioSrc:""} },
    "electrode": { aliases: ["electrodes", "elétrodo"], en:{phonetic:"/ɪˈlektroʊd/",pos:"NOUN • electrode",definition:"A conductor that sends or receives electrical signals.",extendedText:"Electrodes connect neurons to software.",audioSrc:""}, pt:{phonetic:"/ɪˈlektroʊd/",pos:"SUBSTANTIVO • elétrodo",definition:"Condutor que envia ou recebe sinais elétricos.",extendedText:"Elétrodos ligam neurónios a software.",audioSrc:""} },
    "stem cell": { aliases: ["stem cells", "célula estaminal"], en:{phonetic:"/stem sel/",pos:"NOUN • stem cell",definition:"A cell that can develop into different specialized cell types.",extendedText:"Stem cells can be guided to become neurons.",audioSrc:""}, pt:{phonetic:"/stem sel/",pos:"SUBSTANTIVO • célula estaminal",definition:"Célula que pode desenvolver-se em diferentes tipos especializados.",extendedText:"Células estaminais podem ser guiadas para se tornarem neurónios.",audioSrc:""} },
    "feedback": { aliases: ["retorno"], en:{phonetic:"/ˈfiːdbæk/",pos:"NOUN • feedback",definition:"Information about the result of an action, used to adjust the next action.",extendedText:"Predictable feedback helped neuron cultures improve at Pong.",audioSrc:""}, pt:{phonetic:"/ˈfiːdbæk/",pos:"SUBSTANTIVO • feedback",definition:"Informação sobre o resultado de uma ação, usada para ajustar a próxima.",extendedText:"Feedback previsível ajudou culturas de neurónios a melhorar no Pong.",audioSrc:""} },
    "consciousness": { aliases: ["consciência"], en:{phonetic:"/ˈkɒnʃəsnəs/",pos:"NOUN • consciousness",definition:"Awareness of oneself and one’s surroundings.",extendedText:"DishBrain does not prove consciousness.",audioSrc:""}, pt:{phonetic:"/ˈkɒnʃəsnəs/",pos:"SUBSTANTIVO • consciência",definition:"Consciência de si e do ambiente.",extendedText:"DishBrain não prova consciência.",audioSrc:""} },
    "exoplanet": { aliases: ["exoplanets","exoplaneta","exoplanetas"], en:{phonetic:"/ˈeksəʊˌplænɪt/",pos:"NOUN • exoplanet",definition:"A planet that orbits a star outside our solar system.",extendedText:"Around 6,000 exoplanets are confirmed, but none is known to host life.",audioSrc:""}, pt:{phonetic:"/ˈeksəʊˌplænɪt/",pos:"SUBSTANTIVO • exoplaneta",definition:"Planeta que orbita uma estrela fora do nosso sistema solar.",extendedText:"Cerca de 6.000 exoplanetas estão confirmados, mas nenhum é conhecido por albergar vida.",audioSrc:""} },
    "habitable zone": { aliases: ["zona habitável","Goldilocks zone"], en:{phonetic:"/ˈhæbɪtəbəl zəʊn/",pos:"NOUN • habitable zone",definition:"The distance from a star where liquid water could exist on a planet’s surface.",extendedText:"Being in the habitable zone does not guarantee a planet is habitable or inhabited.",audioSrc:""}, pt:{phonetic:"/ˈhæbɪtəbəl zəʊn/",pos:"SUBSTANTIVO • zona habitável",definition:"Distância de uma estrela onde poderia existir água líquida na superfície de um planeta.",extendedText:"Estar na zona habitável não garante que um planeta seja habitável ou habitado.",audioSrc:""} },
    "biosignature": { aliases: ["biosignatures","bioassinatura","bioassinaturas"], en:{phonetic:"/ˌbaɪəʊˈsɪɡnətʃər/",pos:"NOUN • biosignature",definition:"A clue, such as a gas, that might be produced by life.",extendedText:"Oxygen together with methane would be a stronger biosignature than one gas alone.",audioSrc:""}, pt:{phonetic:"/ˌbaɪəʊˈsɪɡnətʃər/",pos:"SUBSTANTIVO • bioassinatura",definition:"Pista, como um gás, que pode ter sido produzida por vida.",extendedText:"Oxigénio junto com metano seria uma bioassinatura mais forte do que um gás sozinho.",audioSrc:""} },
    "atmosphere": { aliases: ["atmospheres","atmosfera"], en:{phonetic:"/ˈætməsfɪər/",pos:"NOUN • atmosphere",definition:"The layer of gases around a planet.",extendedText:"Earth’s atmosphere holds oxygen made by photosynthetic life.",audioSrc:""}, pt:{phonetic:"/ˈætməsfɪər/",pos:"SUBSTANTIVO • atmosfera",definition:"Camada de gases à volta de um planeta.",extendedText:"A atmosfera da Terra guarda oxigénio feito por vida fotossintética.",audioSrc:""} },
    "transit": { aliases: ["transits","trânsito"], en:{phonetic:"/ˈtrænzɪt/",pos:"NOUN • transit",definition:"When a planet passes in front of its star and dims its light slightly.",extendedText:"During a transit, starlight filtering through an atmosphere can reveal gases.",audioSrc:""}, pt:{phonetic:"/ˈtrænzɪt/",pos:"SUBSTANTIVO • trânsito",definition:"Quando um planeta passa em frente da sua estrela e escurece ligeiramente a luz.",extendedText:"Durante um trânsito, a luz da estrela que filtra pela atmosfera pode revelar gases.",audioSrc:""} },
    "spectrum": { aliases: ["spectra","espectro"], en:{phonetic:"/ˈspektrəm/",pos:"NOUN • spectrum",definition:"Light split into its different colors or wavelengths.",extendedText:"Splitting starlight into a spectrum can reveal gases in a planet’s atmosphere.",audioSrc:""}, pt:{phonetic:"/ˈspektrəm/",pos:"SUBSTANTIVO • espectro",definition:"Luz dividida nas suas diferentes cores ou comprimentos de onda.",extendedText:"Dividir a luz de uma estrela num espectro pode revelar gases na atmosfera de um planeta.",audioSrc:""} },
    "ahu": { aliases: ["ahus"], en:{phonetic:"/ˈɑːhuː/",pos:"NOUN • ahu",definition:"A ceremonial stone platform on Rapa Nui where moai stood.",extendedText:"Most coastal moai stood on an ahu with their backs to the sea, facing the community.",audioSrc:""}, pt:{phonetic:"/ˈɑːhuː/",pos:"SUBSTANTIVO • ahu",definition:"Plataforma cerimonial de pedra em Rapa Nui onde os moai ficavam.",extendedText:"A maioria dos moai costeiros estava num ahu de costas para o mar, a olhar para a comunidade.",audioSrc:""} },
    "pukao": { aliases: ["pukaos"], en:{phonetic:"/puːˈkaʊ/",pos:"NOUN • pukao",definition:"A red stone cylinder placed on top of some moai.",extendedText:"Pukao were carved from red scoria at Puna Pau.",audioSrc:""}, pt:{phonetic:"/puːˈkaʊ/",pos:"SUBSTANTIVO • pukao",definition:"Cilindro de pedra vermelha colocado no topo de alguns moai.",extendedText:"Os pukao eram esculpidos em escória vermelha em Puna Pau.",audioSrc:""} },
    "tuff": { aliases: ["tufo","tufo vulcânico"], en:{phonetic:"/tʌf/",pos:"NOUN • tuff",definition:"Rock made from compressed volcanic ash.",extendedText:"Most moai were carved from the tuff of Rano Raraku.",audioSrc:""}, pt:{phonetic:"/tʌf/",pos:"SUBSTANTIVO • tufo vulcânico",definition:"Rocha feita de cinza vulcânica comprimida.",extendedText:"A maioria dos moai foi esculpida no tufo de Rano Raraku.",audioSrc:""} },
    "mana": { en:{phonetic:"/ˈmɑːnə/",pos:"NOUN • mana",definition:"Spiritual power in Polynesian belief, carried by ancestors and chiefs.",extendedText:"A moai could carry mana that protected descendants and their land.",audioSrc:""}, pt:{phonetic:"/ˈmɑːnə/",pos:"SUBSTANTIVO • mana",definition:"Poder espiritual na crença polinésia, carregado por antepassados e chefes.",extendedText:"Um moai podia carregar mana que protegia os descendentes e a sua terra.",audioSrc:""} },
    "lithic mulching": { aliases: ["cobertura de pedras"], en:{phonetic:"/ˈlɪθɪk ˈmʌltʃɪŋ/",pos:"NOUN • lithic mulching",definition:"Placing rocks around crops to protect them and hold moisture in the soil.",extendedText:"Rapa Nui farmers used lithic mulching for sweet potatoes in windy, salty conditions.",audioSrc:""}, pt:{phonetic:"/ˈlɪθɪk ˈmʌltʃɪŋ/",pos:"SUBSTANTIVO • cobertura de pedras",definition:"Colocar rochas à volta das culturas para as proteger e guardar humidade no solo.",extendedText:"Agricultores Rapa Nui usavam cobertura de pedras para batata-doce em condições de vento e maresia.",audioSrc:""} },
    "narrowband": { aliases: ["banda estreita"], en:{phonetic:"/ˈnæroʊbænd/",pos:"ADJECTIVE • narrowband",definition:"Using only a very thin slice of radio frequencies.",extendedText:"A narrowband signal stands out because most natural radio sources spread their energy more widely.",audioSrc:""}, pt:{phonetic:"/ˈnæroʊbænd/",pos:"ADJETIVO • banda estreita",definition:"Que usa apenas uma fatia muito fina de frequências de rádio.",extendedText:"Um sinal de banda estreita destaca-se porque a maioria das fontes naturais de rádio espalha mais a energia.",audioSrc:""} },
    "hydrogen line": { aliases: ["linha do hidrogénio","linha do hidrogênio"], en:{phonetic:"/ˈhaɪdrədʒən laɪn/",pos:"NOUN • hydrogen line",definition:"The natural radio frequency, near 1420 megahertz, emitted by cold hydrogen gas.",extendedText:"Hydrogen is the most common element in the universe, so astronomers everywhere know this frequency.",audioSrc:""}, pt:{phonetic:"/ˈhaɪdrədʒən laɪn/",pos:"SUBSTANTIVO • linha do hidrogénio",definition:"A frequência natural de rádio, perto de 1420 megahertz, emitida pelo gás de hidrogénio frio.",extendedText:"O hidrogénio é o elemento mais comum do universo, por isso astrónomos em todo o lado conhecem esta frequência.",audioSrc:""} },
    "technosignature": { aliases: ["technosignatures","tecnoassinatura","tecnoassinaturas"], en:{phonetic:"/ˈtɛknoʊˌsɪɡnətʃər/",pos:"NOUN • technosignature",definition:"A sign of technology from another civilization, such as an artificial radio signal.",extendedText:"A technosignature must be confirmed and repeated before scientists can claim a discovery.",audioSrc:""}, pt:{phonetic:"/ˈtɛknoʊˌsɪɡnətʃər/",pos:"SUBSTANTIVO • tecnoassinatura",definition:"Sinal de tecnologia de outra civilização, como um sinal de rádio artificial.",extendedText:"Uma tecnoassinatura tem de ser confirmada e repetida antes de os cientistas anunciarem uma descoberta.",audioSrc:""} },
    "magnetar": { aliases: ["magnetars"], en:{phonetic:"/ˈmæɡnəˌtɑːr/",pos:"NOUN • magnetar",definition:"A dead star with an extremely strong magnetic field that can release violent bursts of radiation.",extendedText:"A magnetar flare is one proposed trigger for the Wow! signal.",audioSrc:""}, pt:{phonetic:"/ˈmæɡnəˌtɑːr/",pos:"SUBSTANTIVO • magnetar",definition:"Estrela morta com um campo magnético extremamente forte, capaz de libertar explosões violentas de radiação.",extendedText:"Uma explosão de magnetar é um dos possíveis desencadeadores propostos para o sinal Wow!.",audioSrc:""} },
    "maser": { aliases: ["masers"], en:{phonetic:"/ˈmeɪzər/",pos:"NOUN • maser",definition:"A natural or artificial amplifier that makes microwave or radio emission much brighter.",extendedText:"A maser is like a laser, but for radio waves instead of visible light.",audioSrc:""}, pt:{phonetic:"/ˈmeɪzər/",pos:"SUBSTANTIVO • maser",definition:"Amplificador natural ou artificial que torna a emissão de micro-ondas ou rádio muito mais brilhante.",extendedText:"Um maser é como um laser, mas para ondas de rádio em vez de luz visível.",audioSrc:""} },
    "interference": { aliases: ["interferência"], en:{phonetic:"/ˌɪntərˈfɪərəns/",pos:"NOUN • interference",definition:"Unwanted radio signals from human equipment that can hide or imitate signals from space.",extendedText:"Radio astronomers protect quiet frequency bands to reduce interference.",audioSrc:""}, pt:{phonetic:"/ˌɪntərˈfɪərəns/",pos:"SUBSTANTIVO • interferência",definition:"Sinais de rádio indesejados de equipamento humano que podem esconder ou imitar sinais do espaço.",extendedText:"Os radioastrónomos protegem bandas de frequência silenciosas para reduzir a interferência.",audioSrc:""} },
    "mouseion": { aliases: ["mouseions","museu"], en:{phonetic:"/muːˈseɪɒn/",pos:"NOUN • Mouseion",definition:"The research center in ancient Alexandria, named for the Muses, that housed the great library.",extendedText:"Scholars at the Mouseion could live, teach, and study with royal patronage.",audioSrc:""}, pt:{phonetic:"/muːˈseɪɒn/",pos:"SUBSTANTIVO • Mouseion",definition:"O centro de investigação da antiga Alexandria, dedicado às Musas, que albergava a grande biblioteca.",extendedText:"Os estudiosos do Mouseion podiam viver, ensinar e estudar com patrocínio real.",audioSrc:""} },
    "scroll": { aliases: ["scrolls","rolo","rolos"], en:{phonetic:"/skroʊl/",pos:"NOUN • scroll",definition:"A roll of papyrus or parchment used for writing before bound books.",extendedText:"One long work could fill many scrolls, so counting scrolls is not counting books.",audioSrc:""}, pt:{phonetic:"/skroʊl/",pos:"SUBSTANTIVO • rolo",definition:"Rolo de papiro ou pergaminho usado para escrever antes dos livros encadernados.",extendedText:"Uma obra longa podia encher muitos rolos, por isso contar rolos não é contar livros.",audioSrc:""} },
    "patronage": { aliases: ["patrocínio"], en:{phonetic:"/ˈpætrənɪdʒ/",pos:"NOUN • patronage",definition:"Money and support given by a powerful person or ruler to artists or scholars.",extendedText:"The Library of Alexandria depended on royal patronage, and faded when that support became unreliable.",audioSrc:""}, pt:{phonetic:"/ˈpætrənɪdʒ/",pos:"SUBSTANTIVO • patrocínio",definition:"Dinheiro e apoio dados por uma pessoa poderosa ou governante a artistas ou estudiosos.",extendedText:"A Biblioteca de Alexandria dependia do patrocínio real e enfraqueceu quando esse apoio deixou de ser fiável.",audioSrc:""} },
    "serapeum": { aliases: ["serapeums","serapeu"], en:{phonetic:"/ˌsɛrəˈpiːəm/",pos:"NOUN • Serapeum",definition:"The temple of Serapis in Alexandria, where the smaller daughter library stood.",extendedText:"The Serapeum was destroyed in 391 CE, long after the main library had faded.",audioSrc:""}, pt:{phonetic:"/ˌsɛrəˈpiːəm/",pos:"SUBSTANTIVO • Serapeu",definition:"O templo de Serápis em Alexandria, onde ficava a biblioteca filha, mais pequena.",extendedText:"O Serapeu foi destruído em 391 d.C., muito depois de a biblioteca principal ter desaparecido.",audioSrc:""} },
    "manuscript": { aliases: ["manuscripts","manuscrito","manuscritos"], en:{phonetic:"/ˈmænjəskrɪpt/",pos:"NOUN • manuscript",definition:"A text written by hand, before printing existed.",extendedText:"An ancient manuscript survived only if people kept copying it by hand.",audioSrc:""}, pt:{phonetic:"/ˈmænjəskrɪpt/",pos:"SUBSTANTIVO • manuscrito",definition:"Texto escrito à mão, antes de existir a imprensa.",extendedText:"Um manuscrito antigo só sobrevivia se as pessoas continuassem a copiá-lo à mão.",audioSrc:""} },
    "cryoprotectant": { aliases: ["cryoprotectants","crioprotetor","crioprotetores"], en:{phonetic:"/ˌkraɪəʊprəˈtektənt/",pos:"NOUN • cryoprotectant",definition:"A substance that protects cells from freezing damage.",extendedText:"Glucose and urea act as cryoprotectants in a freezing wood frog.",audioSrc:""}, pt:{phonetic:"/ˌkraɪəʊprəˈtektənt/",pos:"SUBSTANTIVO • crioprotetor",definition:"Substância que protege as células dos danos do congelamento.",extendedText:"A glicose e a ureia funcionam como crioprotetores numa rã-da-madeira congelada.",audioSrc:""} },
    "hemocyanin": { aliases: ["hemocianina"], en:{phonetic:"/ˌhiːməʊˈsaɪənɪn/",pos:"NOUN • hemocyanin",definition:"The copper-based protein that carries oxygen in octopus blood.",extendedText:"Hemocyanin makes oxygen-rich octopus blood blue.",audioSrc:""}, pt:{phonetic:"/ˌhiːməʊˈsaɪənɪn/",pos:"SUBSTANTIVO • hemocianina",definition:"Proteína à base de cobre que transporta oxigénio no sangue do polvo.",extendedText:"A hemocianina torna azul o sangue do polvo rico em oxigénio.",audioSrc:""} },
    "cavitation": { aliases: ["cavitação"], en:{phonetic:"/ˌkævɪˈteɪʃən/",pos:"NOUN • cavitation",definition:"The formation and collapse of vapor bubbles in a liquid.",extendedText:"A pistol shrimp snaps its claw and collapses a cavitation bubble.",audioSrc:""}, pt:{phonetic:"/ˌkævɪˈteɪʃən/",pos:"SUBSTANTIVO • cavitação",definition:"Formação e colapso de bolhas de vapor num líquido.",extendedText:"Um camarão-pistola estala a garra e faz colapsar uma bolha de cavitação.",audioSrc:""} },
    "nerve net": { aliases: ["nerve nets","rede nervosa"], en:{phonetic:"/nɜːv net/",pos:"NOUN • nerve net",definition:"A loose web of nerve cells, without a central brain.",extendedText:"A jellyfish senses the world through its nerve net.",audioSrc:""}, pt:{phonetic:"/nɜːv net/",pos:"SUBSTANTIVO • rede nervosa",definition:"Teia solta de células nervosas, sem cérebro central.",extendedText:"Uma medusa sente o mundo através da sua rede nervosa.",audioSrc:""} },
    "carotenoid": { aliases: ["carotenoids","carotenoide","carotenoides"], en:{phonetic:"/kəˈrɒtɪnɔɪd/",pos:"NOUN • carotenoid",definition:"A natural red, orange, or yellow pigment found in food.",extendedText:"Carotenoids from algae and tiny shrimp make flamingos pink.",audioSrc:""}, pt:{phonetic:"/kəˈrɒtɪnɔɪd/",pos:"SUBSTANTIVO • carotenoide",definition:"Pigmento natural vermelho, laranja ou amarelo presente nos alimentos.",extendedText:"Carotenoides de algas e camarões minúsculos tornam os flamingos cor-de-rosa.",audioSrc:""} },
    "synthetic DNA": { aliases: ["DNA sintético","DNA sintetico"], en:{phonetic:"/sɪnˈθetɪk ˌdiː en ˈeɪ/",pos:"NOUN • synthetic DNA",definition:"DNA made in a laboratory, not taken from a living thing.",extendedText:"Synthetic DNA can be manufactured letter by letter to hold digital files.",audioSrc:""}, pt:{phonetic:"/sɪnˈθetɪk ˌdiː en ˈeɪ/",pos:"SUBSTANTIVO • DNA sintético",definition:"DNA feito em laboratório, não retirado de um ser vivo.",extendedText:"O DNA sintético pode ser fabricado letra a letra para guardar ficheiros digitais.",audioSrc:""} },
    "oligonucleotide": { aliases: ["oligonucleotides","oligonucleótido","oligonucleótidos","oligonucleotideo"], en:{phonetic:"/ˌɒlɪɡəʊˈnjuːkliətaɪd/",pos:"NOUN • oligonucleotide",definition:"A very short strand of DNA, used here to carry a small piece of a file.",extendedText:"Millions of oligonucleotides together hold one stored archive.",audioSrc:""}, pt:{phonetic:"/ˌɒlɪɡəʊˈnjuːkliətaɪd/",pos:"SUBSTANTIVO • oligonucleótido",definition:"Um fio muito curto de DNA, usado aqui para transportar um pedaço pequeno de um ficheiro.",extendedText:"Milhões de oligonucleótidos juntos guardam um arquivo inteiro.",audioSrc:""} },
    "synthesis": { aliases: ["síntese","sintese"], en:{phonetic:"/ˈsɪnθəsɪs/",pos:"NOUN • synthesis",definition:"Building something chemically; here, manufacturing DNA strands letter by letter.",extendedText:"Synthesis is the writing step in DNA data storage, and it is still slow and expensive.",audioSrc:""}, pt:{phonetic:"/ˈsɪnθəsɪs/",pos:"SUBSTANTIVO • síntese",definition:"Construir algo quimicamente; aqui, fabricar fios de DNA letra a letra.",extendedText:"A síntese é a etapa de escrita no armazenamento em DNA, e ainda é lenta e cara.",audioSrc:""} },
    "sequencing": { aliases: ["sequencer","sequencers","sequenciação","sequenciador","sequenciadores"], en:{phonetic:"/ˈsiːkwənsɪŋ/",pos:"NOUN • sequencing",definition:"Reading the order of letters in a DNA strand.",extendedText:"Sequencing is how stored files are read back from DNA.",audioSrc:""}, pt:{phonetic:"/ˈsiːkwənsɪŋ/",pos:"SUBSTANTIVO • sequenciação",definition:"Ler a ordem das letras num fio de DNA.",extendedText:"A sequenciação é como os ficheiros guardados são lidos de volta do DNA.",audioSrc:""} },
    "primer": { aliases: ["primers"], en:{phonetic:"/ˈpraɪmər/",pos:"NOUN • primer",definition:"A short DNA tag that helps find and copy one chosen piece of DNA.",extendedText:"Primers act like search tags, pulling one chosen file out of a DNA pool.",audioSrc:""}, pt:{phonetic:"/ˈpraɪmər/",pos:"SUBSTANTIVO • primer",definition:"Uma pequena etiqueta de DNA que ajuda a encontrar e copiar um pedaço escolhido de DNA.",extendedText:"Os primers funcionam como etiquetas de procura, retirando um ficheiro escolhido do conjunto de DNA.",audioSrc:""} },
    "error correction": { aliases: ["error-correcting","correção de erros","correcao de erros"], en:{phonetic:"/ˈerər kəˈrekʃən/",pos:"NOUN • error correction",definition:"Extra information added so damaged or missing pieces can be rebuilt.",extendedText:"Error correction lets a DNA archive survive damaged or missing strands.",audioSrc:""}, pt:{phonetic:"/ˈerər kəˈrekʃən/",pos:"SUBSTANTIVO • correção de erros",definition:"Informação extra acrescentada para peças danificadas ou em falta poderem ser reconstruídas.",extendedText:"A correção de erros permite que um arquivo de DNA sobreviva a fios danificados ou em falta.",audioSrc:""} },
    "transdifferentiation": { aliases: ["transdiferenciação","transdiferenciacao"], en:{phonetic:"/ˌtrænsˌdɪfəˌrenʃiˈeɪʃən/",pos:"NOUN • transdifferentiation",definition:"When a specialized cell changes directly into a different specialized cell type.",extendedText:"Transdifferentiation lets an adult jellyfish rebuild itself into its young polyp stage.",audioSrc:""}, pt:{phonetic:"/ˌtrænsˌdɪfəˌrenʃiˈeɪʃən/",pos:"SUBSTANTIVO • transdiferenciação",definition:"Quando uma célula especializada se transforma diretamente noutro tipo de célula especializada.",extendedText:"A transdiferenciação permite que uma medusa adulta se reconstrua na sua fase jovem de pólipo.",audioSrc:""} },
    "medusa": { aliases: ["medusae","medusas"], en:{phonetic:"/mɪˈdjuːsə/",pos:"NOUN • medusa",definition:"The free-swimming adult stage of a jellyfish, with a bell and tentacles.",extendedText:"The medusa is the stage most people picture when they think of a jellyfish.",audioSrc:""}, pt:{phonetic:"/mɪˈdjuːsə/",pos:"SUBSTANTIVO • medusa",definition:"A fase adulta nadadora de uma medusa, com sino e tentáculos.",extendedText:"A medusa é a fase que a maioria das pessoas imagina quando pensa numa alforreca.",audioSrc:""} },
    "polyp": { aliases: ["polyps","pólipo","pólipos","polipo"], en:{phonetic:"/ˈpɒlɪp/",pos:"NOUN • polyp",definition:"The fixed, stalk-like young stage that buds off medusae.",extendedText:"The immortal jellyfish can turn back into a polyp and start its cycle again.",audioSrc:""}, pt:{phonetic:"/ˈpɒlɪp/",pos:"SUBSTANTIVO • pólipo",definition:"A fase jovem fixa, parecida com um caule, que liberta medusas.",extendedText:"A medusa imortal pode voltar a ser um pólipo e recomeçar o seu ciclo.",audioSrc:""} },
    "hydrozoan": { aliases: ["hydrozoans","hidrozoário","hidrozoários","hidrozoario"], en:{phonetic:"/ˌhaɪdrəˈzəʊən/",pos:"NOUN • hydrozoan",definition:"A relative of true jellyfish, corals, and sea anemones, often with both polyp and medusa stages.",extendedText:"Turritopsis dohrnii is a hydrozoan, not a true jellyfish.",audioSrc:""}, pt:{phonetic:"/ˌhaɪdrəˈzəʊən/",pos:"SUBSTANTIVO • hidrozoário",definition:"Parente das medusas verdadeiras, dos corais e das anémonas, muitas vezes com fases de pólipo e de medusa.",extendedText:"A Turritopsis dohrnii é um hidrozoário, não uma medusa verdadeira.",audioSrc:""} },
    "ballast water": { aliases: ["água de lastro","agua de lastro"], en:{phonetic:"/ˈbæləst ˈwɔːtər/",pos:"NOUN • ballast water",definition:"Water ships carry for stability, which can transport tiny sea animals between ports.",extendedText:"Ballast water probably carried the immortal jellyfish around the world.",audioSrc:""}, pt:{phonetic:"/ˈbæləst ˈwɔːtər/",pos:"SUBSTANTIVO • água de lastro",definition:"Água que os navios transportam para estabilidade e que pode levar animais marinhos minúsculos entre portos.",extendedText:"A água de lastro provavelmente levou a medusa imortal à volta do mundo.",audioSrc:""} },
    "telomere": { aliases: ["telomeres","telómero","telómeros","telomero"], en:{phonetic:"/ˈtiːləmɪər/",pos:"NOUN • telomere",definition:"The protective cap at the end of a chromosome, linked to aging.",extendedText:"Genes linked to telomeres differ in the immortal jellyfish compared with its mortal relative.",audioSrc:""}, pt:{phonetic:"/ˈtiːləmɪər/",pos:"SUBSTANTIVO • telómero",definition:"A capa protetora na extremidade de um cromossoma, ligada ao envelhecimento.",extendedText:"Os genes ligados aos telómeros diferem na medusa imortal em comparação com a sua parente mortal.",audioSrc:""} },
    "pre-pottery neolithic": { aliases: ["neolítico pré-cerâmica","neolitico pre-ceramica","pre-pottery neolithic period"], en:{phonetic:"/priː ˈpɒtəri ˌniːəˈlɪθɪk/",pos:"NOUN • pre-pottery neolithic",definition:"The early Stone Age farming era before people made clay pots, roughly 9600 to 7000 BCE in the Near East.",extendedText:"Göbekli Tepe was built in the Pre-Pottery Neolithic, before settled farming and pottery.",audioSrc:""}, pt:{phonetic:"/priː ˈpɒtəri ˌniːəˈlɪθɪk/",pos:"SUBSTANTIVO • neolítico pré-cerâmica",definition:"A fase inicial do Neolítico, antes de as pessoas fazerem potes de barro, cerca de 9600 a 7000 a.C. no Próximo Oriente.",extendedText:"Göbekli Tepe foi construído no Neolítico pré-cerâmica, antes da agricultura sedentária e da cerâmica.",audioSrc:""} },
    "tell": { aliases: ["tells"], en:{phonetic:"/tel/",pos:"NOUN • tell",definition:"An artificial mound built up over centuries from the remains of ancient buildings and debris.",extendedText:"Göbekli Tepe is a tell about 15 meters high, hiding stone enclosures inside it.",audioSrc:""}, pt:{phonetic:"/tel/",pos:"SUBSTANTIVO • tell",definition:"Um monte artificial formado ao longo de séculos pelos restos de edifícios antigos e entulho.",extendedText:"Göbekli Tepe é um tell com cerca de 15 metros de altura, com recintos de pedra escondidos no interior.",audioSrc:""} },
    "anthropomorphic": { aliases: ["antropomórfico","antropomórfica","antropomorfico"], en:{phonetic:"/ˌænθrəpəˈmɔːrfɪk/",pos:"ADJECTIVE • anthropomorphic",definition:"Given a human shape or human-like features.",extendedText:"The T-shaped pillars are anthropomorphic: the top is a head, and carved arms run down the sides.",audioSrc:""}, pt:{phonetic:"/ˌænθrəpəˈmɔːrfɪk/",pos:"ADJETIVO • antropomórfico",definition:"Com forma humana ou características parecidas com as humanas.",extendedText:"Os pilares em forma de T são antropomórficos: o topo é uma cabeça e braços esculpidos descem pelos lados.",audioSrc:""} },
    "relief": { aliases: ["relevo","reliefs","relevos"], en:{phonetic:"/rɪˈliːf/",pos:"NOUN • relief",definition:"A carving that stands out from a flat stone surface instead of being fully separate from it.",extendedText:"Foxes, boars, and birds appear in relief on the pillars of Göbekli Tepe.",audioSrc:""}, pt:{phonetic:"/rɪˈliːf/",pos:"SUBSTANTIVO • relevo",definition:"Uma escultura que sobressai de uma superfície plana de pedra, sem se separar totalmente dela.",extendedText:"Raposas, javalis e aves aparecem em relevo nos pilares de Göbekli Tepe.",audioSrc:""} },
    "domestication": { aliases: ["domesticação","domesticacao"], en:{phonetic:"/dəˌmestɪˈkeɪʃən/",pos:"NOUN • domestication",definition:"The slow process of breeding wild plants or animals so they become dependent on people, like wheat or sheep.",extendedText:"Göbekli Tepe was built before the domestication of the plants and animals its builders hunted and gathered.",audioSrc:""}, pt:{phonetic:"/dəˌmestɪˈkeɪʃən/",pos:"SUBSTANTIVO • domesticação",definition:"O processo lento de selecionar plantas ou animais selvagens até dependerem das pessoas, como o trigo ou as ovelhas.",extendedText:"Göbekli Tepe foi construído antes da domesticação das plantas e dos animais que os seus construtores caçavam e recolhiam.",audioSrc:""} },
    "backfill": { aliases: ["aterro","backfilled","backfilling"], en:{phonetic:"/ˈbækfɪl/",pos:"NOUN • backfill",definition:"Material deliberately put back into a dug-out space to fill it in.",extendedText:"Schmidt thought the enclosures were buried with deliberate backfill; newer research says some fill may have slid down naturally.",audioSrc:""}, pt:{phonetic:"/ˈbækfɪl/",pos:"SUBSTANTIVO • aterro",definition:"Material colocado de propósito num espaço escavado para o voltar a encher.",extendedText:"Schmidt pensava que os recintos foram enterrados com aterro deliberado; investigação mais recente diz que parte do enchimento pode ter deslizado naturalmente.",audioSrc:""} },
    "mesoamerica": { aliases: ["mesoamérica","mesoamerica","mesoamerican"], en:{phonetic:"/ˌmesəʊəˈmerɪkə/",pos:"NOUN • Mesoamerica",definition:"The region of Mexico and Central America where ancient cultures such as the Maya, Aztecs, and Teotihuacan developed.",extendedText:"Teotihuacan was one of the largest cities of ancient Mesoamerica.",audioSrc:""}, pt:{phonetic:"/ˌmesəʊəˈmerɪkə/",pos:"SUBSTANTIVO • Mesoamérica",definition:"A região do México e da América Central onde se desenvolveram culturas antigas como os maias, os astecas e Teotihuacan.",extendedText:"Teotihuacan foi uma das maiores cidades da antiga Mesoamérica.",audioSrc:""} },
    "talud-tablero": { aliases: ["talud tablero"], en:{phonetic:"/təˈluːd təˈbleərəʊ/",pos:"NOUN • talud-tablero",definition:"A Mesoamerican building style with a sloping wall, the talud, topped by a vertical panel, the tablero.",extendedText:"Much of Teotihuacan used the talud-tablero style, though the Pyramid of the Sun impresses by sheer size.",audioSrc:""}, pt:{phonetic:"/təˈluːd təˈbleərəʊ/",pos:"SUBSTANTIVO • talud-tablero",definition:"Um estilo de construção mesoamericano com uma parede inclinada, o talud, encimada por um painel vertical, o tablero.",extendedText:"Grande parte de Teotihuacan usava o estilo talud-tablero, embora a Pirâmide do Sol impressione pelo tamanho.",audioSrc:""} },
    "chicomoztoc": { aliases: [], en:{phonetic:"/tʃiːkəʊˈmɒstɒk/",pos:"NOUN • Chicomoztoc",definition:"In later Mesoamerican stories, a mythical cave of origin where peoples were said to have emerged.",extendedText:"Some researchers link the four chambers under the pyramid to Chicomoztoc, but that is a hypothesis, not proof.",audioSrc:""}, pt:{phonetic:"/tʃiːkəʊˈmɒstɒk/",pos:"SUBSTANTIVO • Chicomoztoc",definition:"Nas histórias mesoamericanas posteriores, uma gruta mítica de origem de onde os povos teriam emergido.",extendedText:"Alguns investigadores ligam as quatro câmaras sob a pirâmide a Chicomoztoc, mas isso é uma hipótese, não uma prova.",audioSrc:""} },
    "radiocarbon dating": { aliases: ["datação por radiocarbono","datacao por radiocarbono","carbon dating"], en:{phonetic:"/ˌreɪdiəʊˈkɑːrbən ˈdeɪtɪŋ/",pos:"NOUN • radiocarbon dating",definition:"A method that estimates the age of once-living material by measuring how much carbon-14 it has left.",extendedText:"Radiocarbon dates are part of the argument about when the tunnel under the Pyramid of the Sun was built.",audioSrc:""}, pt:{phonetic:"/ˌreɪdiəʊˈkɑːrbən ˈdeɪtɪŋ/",pos:"SUBSTANTIVO • datação por radiocarbono",definition:"Um método que estima a idade de material que já foi vivo medindo quanto carbono-14 ainda resta.",extendedText:"As datas de radiocarbono fazem parte do debate sobre quando o túnel sob a Pirâmide do Sol foi construído.",audioSrc:""} },
    "termination ritual": { aliases: ["ritual de terminação","ritual de terminacao","termination rituals"], en:{phonetic:"/ˌtɜːrmɪˈneɪʃən ˈrɪtʃuəl/",pos:"NOUN • termination ritual",definition:"A ceremony that formally closes a sacred building or space, sometimes by sealing, breaking, or burning parts of it.",extendedText:"Sealed walls in the tunnel may record a termination ritual, but no inscription confirms it.",audioSrc:""}, pt:{phonetic:"/ˌtɜːrmɪˈneɪʃən ˈrɪtʃuəl/",pos:"SUBSTANTIVO • ritual de terminação",definition:"Uma cerimónia que encerra formalmente um edifício ou espaço sagrado, por vezes selando, partindo ou queimando partes dele.",extendedText:"As paredes seladas no túnel podem registar um ritual de terminação, mas nenhuma inscrição o confirma.",audioSrc:""} },
    "adosada platform": { aliases: ["plataforma adosada","adosada"], en:{phonetic:"/ˌɑːdəʊˈsɑːdə ˈplætfɔːrm/",pos:"NOUN • adosada platform",definition:"A smaller platform built against the front of a larger pyramid, used for ceremonies facing a plaza.",extendedText:"The tunnel entrance lies near the foot of the pyramid's main stairway and its adosada platform.",audioSrc:""}, pt:{phonetic:"/ˌɑːdəʊˈsɑːdə ˈplætfɔːrm/",pos:"SUBSTANTIVO • plataforma adosada",definition:"Uma plataforma mais pequena construída encostada à frente de uma pirâmide maior, usada para cerimónias viradas para uma praça.",extendedText:"A entrada do túnel fica perto da base da escadaria principal da pirâmide e da sua plataforma adosada.",audioSrc:""} },
    "erythrocyte": { aliases: ["erythrocytes","eritrócito","eritrócitos","eritrocito","red blood cell","red blood cells"], en:{phonetic:"/ɪˈrɪθrəsaɪt/",pos:"NOUN • erythrocyte",definition:"A mature red blood cell, the cell that normally carries hemoglobin around the body.",extendedText:"Icefish blood has no mature erythrocytes, so oxygen travels dissolved in the plasma.",audioSrc:""}, pt:{phonetic:"/ɪˈrɪθrəsaɪt/",pos:"SUBSTANTIVO • eritrócito",definition:"Um glóbulo vermelho maduro, a célula que normalmente transporta a hemoglobina pelo corpo.",extendedText:"O sangue do peixe-gelo não tem eritrócitos maduros, por isso o oxigénio viaja dissolvido no plasma.",audioSrc:""} },
    "antifreeze glycoprotein": { aliases: ["antifreeze glycoproteins","glicoproteína anticongelante","glicoproteínas anticongelantes","glicoproteina anticongelante"], en:{phonetic:"/ˈæntifriːz ˌɡlaɪkəʊˈprəʊtiːn/",pos:"NOUN • antifreeze glycoprotein",definition:"A protein with sugar groups attached that binds tiny ice crystals and stops them from growing inside a fish.",extendedText:"Antifreeze glycoproteins keep icefish from freezing in water colder than ordinary fish blood.",audioSrc:""}, pt:{phonetic:"/ˈæntifriːz ˌɡlaɪkəʊˈprəʊtiːn/",pos:"SUBSTANTIVO • glicoproteína anticongelante",definition:"Uma proteína com grupos de açúcar ligados que se prende a cristais de gelo minúsculos e impede que cresçam dentro do peixe.",extendedText:"As glicoproteínas anticongelantes impedem o peixe-gelo de congelar em água mais fria do que o sangue normal de um peixe.",audioSrc:""} },
    "pseudogene": { aliases: ["pseudogenes","pseudogénio","pseudogene truncado"], en:{phonetic:"/ˈsjuːdəʊdʒiːn/",pos:"NOUN • pseudogene",definition:"A broken remnant of a gene that no longer makes a working protein.",extendedText:"Most icefish keep only a truncated alpha-globin pseudogene, a fossil of their red-blooded past.",audioSrc:""}, pt:{phonetic:"/ˈsjuːdəʊdʒiːn/",pos:"SUBSTANTIVO • pseudogene",definition:"Um resto partido de um gene que já não produz uma proteína funcional.",extendedText:"A maioria dos peixes-gelo mantém apenas um pseudogene truncado da alfa-globina, um fóssil do seu passado de sangue vermelho.",audioSrc:""} },
    "myoglobin": { aliases: ["mioglobina"], en:{phonetic:"/ˌmaɪəˈɡloʊbɪn/",pos:"NOUN • myoglobin",definition:"A hemoglobin-like protein that stores oxygen inside muscle cells.",extendedText:"Six icefish species have also lost myoglobin in the heart, yet their hearts keep pumping.",audioSrc:""}, pt:{phonetic:"/ˌmaɪəˈɡloʊbɪn/",pos:"SUBSTANTIVO • mioglobina",definition:"Uma proteína parecida com a hemoglobina que guarda oxigénio dentro das células musculares.",extendedText:"Seis espécies de peixe-gelo também perderam a mioglobina no coração, e mesmo assim o coração continua a bombear.",audioSrc:""} },
    "notothenioid": { aliases: ["notothenioids","nototenioide","nototenioides"], en:{phonetic:"/nəʊtəˈθiːniɔɪd/",pos:"NOUN • notothenioid",definition:"A member of the group of Antarctic fishes that includes icefish and their red-blooded relatives.",extendedText:"Other notothenioids kept their hemoglobin; only the icefish family lost it.",audioSrc:""}, pt:{phonetic:"/nəʊtəˈθiːniɔɪd/",pos:"SUBSTANTIVO • nototenioide",definition:"Um membro do grupo de peixes antárticos que inclui os peixes-gelo e os seus parentes de sangue vermelho.",extendedText:"Outros nototenioides mantiveram a hemoglobina; só a família dos peixes-gelo a perdeu.",audioSrc:""} },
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
