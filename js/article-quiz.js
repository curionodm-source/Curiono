/* ============================================================
   Article quiz — "Did You Catch That?"
   Questions at the end of each article, drawn only from
   that article's text. No auto-advance: the reader taps Next.
   Injected after .article-body, before the Mini Games card
   (article-header.js runs first and inserts its card; this
   script then inserts the quiz between body and card).
   ============================================================ */
(function () {
    var QUIZZES = {
 "culture/gobekli-tepe-first-temple": [
 {
  "q": "Who built Göbekli Tepe?",
  "opts": [
   "Bronze Age kings",
   "Hunter-gatherers, before settled farming",
   "Roman engineers",
   "A lost advanced civilization"
  ],
  "ok": 1,
  "feed": "Ordinary Stone Age people, working together — no aliens needed."
 },
 {
  "q": "How old are the oldest enclosures?",
  "opts": [
   "About 4,500 years, like the pyramids",
   "About 11,600 years",
   "About 2,000 years",
   "About 100,000 years"
  ],
  "ok": 1,
  "feed": "Built around 9600 BCE, some 7,000 years before Stonehenge."
 },
 {
  "q": "What shape are the great pillars?",
  "opts": [
   "Pyramids",
   "T-shaped, like abstract stone people",
   "Perfect spheres",
   "Obelisks with writing"
  ],
  "ok": 1,
  "feed": "Some have carved arms, hands, belts, and loincloths."
 },
 {
  "q": "What do the carvings mostly show?",
  "opts": [
   "Kings and battles",
   "Wild animals — foxes, boars, cranes, snakes, vultures",
   "Ships and maps",
   "Letters of an alphabet"
  ],
  "ok": 1,
  "feed": "Animals the builders hunted, feared, and knew intimately."
 },
 {
  "q": "What do the 7,000 grinding tools suggest?",
  "opts": [
   "A pottery factory",
   "Processing wild cereals for large work feasts",
   "Grinding metal ore",
   "Making flour for export"
  ],
  "ok": 1,
  "feed": "Festival-kitchen scale, feeding the workforce."
 },
 {
  "q": "What is the honest status of the beer idea?",
  "opts": [
   "Proven by labeled barrels",
   "A preliminary test suggested it; porridge is the safer reading",
   "Disproven completely",
   "Confirmed by written recipes"
  ],
  "ok": 1,
  "feed": "The troughs held about 160 liters; what filled them is debated."
 },
 {
  "q": "Was Göbekli Tepe deliberately buried?",
  "opts": [
   "Certainly, in one great farewell",
   "Debated; much fill may have slid in naturally over centuries",
   "No, it stood open until 1963",
   "It was buried by a volcano"
  ],
  "ok": 1,
  "feed": "Either way, the fill protected the pillars for 11,000 years."
 },
 {
  "q": "What did Göbekli Tepe change in the story of civilization?",
  "opts": [
   "It proved farming came first",
   "Monument-building and shared belief did not wait for farms or kings",
   "It showed writing is 12,000 years old",
   "It proved Stonehenge is older"
  ],
  "ok": 1,
  "feed": "The ladder was climbed in a different order — or was never a ladder."
 }
],
 "culture/the-code-that-changed-humanity": [
  {
   "q": "Why did the Sumerians originally develop cuneiform?",
   "opts": [
    "To write poetry for religious festivals",
    "To keep track of trade and administrative records",
    "To replace the alphabet in the Levant",
    "To communicate with Mesoamerican civilizations"
   ],
   "ok": 1,
   "feed": "Cuneiform was developed by the Sumerians to keep track of trade and administrative records."
  },
  {
   "q": "What made alphabets more accessible than earlier writing systems?",
   "opts": [
    "They used pictures for every word",
    "They were written only on clay tablets",
    "They required royal funding to learn",
    "They used a small set of symbols for individual sounds"
   ],
   "ok": 3,
   "feed": "Alphabets used a small set of symbols to represent individual sounds, making literacy more accessible."
  },
  {
   "q": "Which writing system combined logographic and syllabic elements?",
   "opts": [
    "Maya hieroglyphs",
    "Phoenician writing",
    "Chinese characters",
    "Latin writing"
   ],
   "ok": 0,
   "feed": "Maya hieroglyphs combined logographic and syllabic elements."
  }
 ],
 "curiosity-of-the-day": [
  {
   "q": "What did workers find on November 4, 1922, while clearing ancient workmen's huts?",
   "opts": [
    "Inside the golden burial chamber",
    "Beside the Library of Alexandria",
    "The top of a staircase cut into the rock",
    "On a mountain ridge in the Andes"
   ],
   "ok": 2,
   "feed": "Clearing ancient workmen's huts, workers found the top of a staircase cut into the rock, which led Carter's team to a plastered doorway."
  },
  {
   "q": "How much did Tutankhamun's golden burial mask weigh?",
   "opts": [
    "About 11 kilograms",
    "About 1 kilogram",
    "Exactly 5,000 kilograms",
    "Less than a candle"
   ],
   "ok": 0,
   "feed": "The golden burial mask weighs about 11 kilograms."
  },
  {
   "q": "How long did Tutankhamun rule, and at about what age did he die?",
   "opts": [
    "About 30 years, dying around age 50",
    "About 19 years, dying around age 30",
    "About 9 years, dying around age 50",
    "About 9 years, dying around age 19"
   ],
   "ok": 3,
   "feed": "Tutankhamun ruled for only about nine years and died around age 19."
  }
 ],
 "history/how-were-the-pyramids-really-built": [
 {
  "q": "Who built the Great Pyramid, according to the evidence?",
  "opts": [
   "Enslaved crowds whipped by guards",
   "Organized Egyptian workers, paid in food, in named gangs",
   "Aliens with advanced machines",
   "A lost civilization before Egypt"
  ],
  "ok": 1,
  "feed": "Workers' town, bakeries, medical care, honored burials, and gang graffiti like \"Friends of Khufu.\""
 },
 {
  "q": "How many blocks are in the Great Pyramid, roughly?",
  "opts": [
   "23,000",
   "230,000",
   "2.3 million, averaging about 2.5 tonnes each",
   "23 million"
  ],
  "ok": 2,
  "feed": "Most stone sits near the bottom, where lifting was easiest."
 },
 {
  "q": "Where did most of the stone come from?",
  "opts": [
   "Imported from Greece",
   "Limestone quarried on the Giza plateau itself",
   "Concrete poured on site",
   "The Red Sea coast"
  ],
  "ok": 1,
  "feed": "The white casing came from Tura and granite from Aswan, by boat."
 },
 {
  "q": "What is the Diary of Merer?",
  "opts": [
   "A treasure map",
   "A real logbook of boat trips carrying limestone to Giza",
   "A religious spell",
   "Herodotus's notebook"
  ],
  "ok": 1,
  "feed": "The oldest inscribed papyri in the world — a delivery notebook from the construction office."
 },
 {
  "q": "Why pour water in front of a sledge?",
  "opts": [
   "To bless the stone",
   "Wet sand firms up, so the sledge glides with far less force",
   "To cool the workers",
   "To mark the path"
  ],
  "ok": 1,
  "feed": "Small physics, huge savings, multiplied by millions of blocks."
 },
 {
  "q": "What is honestly known about the ramps?",
  "opts": [
   "The exact design is proven",
   "Ramps were used, but their exact shape is still debated",
   "No ramps existed anywhere in Egypt",
   "Aliens removed the ramps"
  ],
  "ok": 1,
  "feed": "Ramp remains exist at other sites; the configuration at Giza is the open question."
 },
 {
  "q": "How precise is the pyramid's base?",
  "opts": [
   "Roughly level, within a meter",
   "Level within about two centimeters across 230 meters",
   "Tilted on purpose toward the Nile",
   "Impossible to measure"
  ],
  "ok": 1,
  "feed": "Water-filled trenches as a giant level, stars for true north, checked course by course."
 },
 {
  "q": "What did the finished pyramid look like?",
  "opts": [
   "Bare stepped stone, as today",
   "Smooth, shining white casing with a capstone, possibly gilded",
   "Painted red and black",
   "Covered in gold plates"
  ],
  "ok": 1,
  "feed": "Later builders carried the casing away for Cairo; today we see the skeleton."
 },
 {
  "q": "How did the builders get so good?",
  "opts": [
   "Sudden inspiration",
   "A century of practice: Step Pyramid, Bent Pyramid, Red Pyramid, then Giza",
   "Foreign engineers",
   "Machines from Atlantis"
  ],
  "ok": 1,
  "feed": "The masterpiece of a learning curve, mistakes included."
 }
],
 "history/machu-picchu-lost-city-of-the-incas": [
 {
  "q": "What was Machu Picchu, most likely?",
  "opts": [
   "A huge Inca capital city",
   "A royal estate for the ruler Pachacuti",
   "A Spanish fortress",
   "A prison in the mountains"
  ],
  "ok": 1,
  "feed": "Palace, temple, farm, and lookout combined — with only about 750 residents at its busiest."
 },
 {
  "q": "How do the finest Inca walls hold together?",
  "opts": [
   "With cement mortar",
   "With iron clamps",
   "With precisely fitted stones and no mortar at all",
   "With wooden beams inside"
  ],
  "ok": 2,
  "feed": "Each block was pounded, ground, tested, and adjusted until it fit its neighbors."
 },
 {
  "q": "Why do the walls lean inward with trapezoidal doors?",
  "opts": [
   "To keep out rain",
   "To resist earthquakes, shifting and settling instead of cracking",
   "To make rooms warmer",
   "Pure decoration"
  ],
  "ok": 1,
  "feed": "Peru is earthquake country. The puzzle was designed to move a little rather than break."
 },
 {
  "q": "How much of Machu Picchu's construction is underground?",
  "opts": [
   "Almost none",
   "About 10 percent",
   "About 60 percent — foundations and drainage",
   "All of it; the buildings are fake"
  ],
  "ok": 2,
  "feed": "The invisible engineering is why it survived 500 years of mountain rain."
 },
 {
  "q": "What did radiocarbon dating of 26 buried people reveal in 2021?",
  "opts": [
   "The site is only 200 years old",
   "Occupation began around 1420, earlier than documents suggested",
   "The residents were Spanish",
   "Nobody ever lived there"
  ],
  "ok": 1,
  "feed": "A faint clock in bones and teeth corrected the calendar by at least two decades."
 },
 {
  "q": "Why was Machu Picchu abandoned?",
  "opts": [
   "A volcano destroyed it",
   "The Spanish burned it",
   "Disease, civil war, and the empire's collapse cut off its support",
   "The river dried up"
  ],
  "ok": 2,
  "feed": "A royal estate needs a royal system. When the empire broke, the flow of people and supplies stopped."
 },
 {
  "q": "What really happened in 1911?",
  "opts": [
   "Bingham discovered an unknown city alone",
   "Local farmers who knew the ruins guided Bingham up the mountain",
   "The Incas returned",
   "UNESCO built the site"
  ],
  "ok": 1,
  "feed": "Families were living and farming there. Bingham publicized Machu Picchu; he was shown it."
 },
 {
  "q": "What happened to the thousands of objects taken to Yale?",
  "opts": [
   "They are still all at Yale",
   "They were lost at sea",
   "After a long dispute, they were returned to Peru by 2012",
   "They were sold to collectors"
  ],
  "ok": 2,
  "feed": "Pottery, metalwork, jewelry, and human remains came back and are now displayed in Cusco."
 }
],
 "history/the-hidden-world-beneath-the-pyramid-of-the-sun": [
 {
  "q": "Who built Teotihuacan?",
  "opts": [
   "The Aztecs",
   "A people whose name and language are still unknown; the Aztecs named the ruins later",
   "The Maya, as a colony",
   "Spanish colonists"
  ],
  "ok": 1,
  "feed": "Place where the gods were created is an Aztec name for someone else's city."
 },
 {
  "q": "How long is the passage under the Pyramid of the Sun?",
  "opts": [
   "About 10 meters",
   "About 103 meters, ending in four chambers",
   "About 1 kilometer",
   "It does not exist"
  ],
  "ok": 1,
  "feed": "A soccer field of darkness under a mountain of stone."
 },
 {
  "q": "What was found inside it?",
  "opts": [
   "A gold room",
   "Few objects, mostly out of context; it was broken into long ago",
   "Liquid mercury pools",
   "A written explanation"
  ],
  "ok": 1,
  "feed": "Looters steal the arrangement that gives objects meaning."
 },
 {
  "q": "Cave or dug tunnel?",
  "opts": [
   "Proven natural lava cave, untouched",
   "Debated; recent excavation argues people dug it for ritual",
   "A modern mining shaft",
   "A drainage system"
  ],
  "ok": 1,
  "feed": "Either way, the hidden place is why the pyramid stands there."
 },
 {
  "q": "Where was the liquid mercury actually found?",
  "opts": [
   "Under the Pyramid of the Sun",
   "In the separate tunnel under the Temple of the Feathered Serpent",
   "In the Avenue of the Dead",
   "It was never found"
  ],
  "ok": 1,
  "feed": "Two hidden basements, two different stories."
 },
 {
  "q": "What did the Feathered Serpent tunnel contain?",
  "opts": [
   "Nothing at all",
   "Over 100,000 objects, pyrite spheres, mercury pools, flower bouquets",
   "A royal mummy with a nameplate",
   "Machinery"
  ],
  "ok": 1,
  "feed": "Sealed intact around 200-250 CE, opened by a sinkhole in 2003."
 },
 {
  "q": "Why do the construction dates argue back?",
  "opts": [
   "Radiocarbon dates measure an event; which event is an argument",
   "Nobody has dated anything",
   "The pyramid was built twice in one year",
   "Dates are chosen by vote"
  ],
  "ok": 1,
  "feed": "Charcoal dates a fire, not always the house."
 },
 {
  "q": "How did Teotihuacan's center end around 550 CE?",
  "opts": [
   "A volcano buried it",
   "Temples and elite buildings were burned, suggesting internal revolt",
   "The Aztecs destroyed it",
   "It sank into a lake"
  ],
  "ok": 1,
  "feed": "The tunnel below was already sealed and half-forgotten."
 }
],
 "history/the-lost-library-of-alexandria": [
 {
  "q": "What was the Mouseion?",
  "opts": [
   "A temple with no scholars",
   "A royal research institution — academy, library, and laboratory in one",
   "A warehouse for grain",
   "A Roman prison"
  ],
  "ok": 1,
  "feed": "Scholars got salaries, housing, and meals to think full-time. It gave us the word museum."
 },
 {
  "q": "How did Alexandria collect books?",
  "opts": [
   "Only by writing them locally",
   "Agents bought scrolls abroad, and stories say ships were searched and books copied",
   "Books were donated by Athens freely",
   "It printed them"
  ],
  "ok": 1,
  "feed": "The ship stories may be exaggerated, but the reputation for aggressive collecting was real."
 },
 {
  "q": "How did Eratosthenes measure Earth's circumference?",
  "opts": [
   "By sailing around it",
   "Comparing the Sun's shadow in Alexandria with no shadow in Syene",
   "Using a telescope",
   "Counting steps to the horizon"
  ],
  "ok": 1,
  "feed": "About 7 degrees of shadow, one-fiftieth of a circle, times the distance between cities."
 },
 {
  "q": "What did Callimachus create?",
  "opts": [
   "The first printing press",
   "The Pinakes, a 120-scroll catalog of authors and works",
   "The steam turbine",
   "The Septuagint alone"
  ],
  "ok": 1,
  "feed": "Arguably the first library catalog — without it, the rolls were nearly useless."
 },
 {
  "q": "What really happened in Caesar's fire of 48 BCE?",
  "opts": [
   "The entire library burned in one night",
   "Dockside buildings and stored books burned, but the Mouseion kept functioning",
   "Nothing burned at all",
   "The Serapeum was destroyed"
  ],
  "ok": 1,
  "feed": "Strabo visited about 25 years later and described scholars in residence."
 },
 {
  "q": "What probably dealt the fatal blow to the great library?",
  "opts": [
   "Hypatia's murder in 415 CE",
   "Fighting under Aurelian around 272 CE devastated the palace quarter",
   "Caliph Omar's bathhouse order",
   "An earthquake in 331 BCE"
  ],
  "ok": 1,
  "feed": "After that, the library vanishes from the record."
 },
 {
  "q": "Why is papyrus central to the story?",
  "opts": [
   "It never decays",
   "It rots within centuries, so texts survived only if constantly recopied",
   "It was too expensive to use",
   "It burns without flame"
  ],
  "ok": 1,
  "feed": "When funding and copying stopped, the collection dissolved — a slow fire."
 },
 {
  "q": "Which statement about Hypatia is honest?",
  "opts": [
   "She was the last librarian, killed as the library burned",
   "She led a philosophy school and was murdered in 415 CE, long after the library had faded",
   "She founded the Mouseion",
   "She burned the Serapeum"
  ],
  "ok": 1,
  "feed": "A real atrocity, but tying it to the library's end is a modern device."
 }
],
 "history/the-real-story-of-the-spartans": [
 {
  "q": "Why could Spartan citizens spend their lives training for war instead of farming?",
  "opts": [
   "Because Sparta imported all its food from Athens",
   "Because helots farmed the land and handed over part of the harvest",
   "Because citizen boys did all the farm work in the agoge",
   "Because Sparta had no farmland, only barracks"
  ],
  "ok": 1,
  "feed": "Helots — conquered, unfree people — worked the estates. Their harvest paid for the citizens' training and common meals."
 },
 {
  "q": "Sparta had two kings at the same time. Who watched over them?",
  "opts": [
   "The 300 Spartiates of the royal guard",
   "The women who owned the land",
   "Five ephors, elected every year",
   "The priests of the oracle at Delphi"
  ],
  "ok": 2,
  "feed": "The five ephors supervised daily affairs and could even put a king on trial. Nobody stood above the rules."
 },
 {
  "q": "What happened to a Spartan citizen who could no longer pay his share of the common mess?",
  "opts": [
   "He ate at home instead, with no penalty",
   "He lost his place in the mess and his full citizenship",
   "He had to borrow barley from the ephors",
   "He was sent to farm with the helots for a year"
  ],
  "ok": 1,
  "feed": "Citizenship worked almost like a subscription: stop contributing to the common table, and you were no longer a full Spartan."
 },
 {
  "q": "How did Cynisca become the first woman to win at the Olympic Games?",
  "opts": [
   "She disguised herself as a man and drove the chariot",
   "She won a women's running race held at Olympia",
   "She owned, bred, and entered the winning four-horse chariot team",
   "She was given the crown by her brother, the king"
  ],
  "ok": 2,
  "feed": "In equestrian events the victory went to the owner. Cynisca's team won in 396 and again in 392 BCE."
 },
 {
  "q": "What is the truth about the 300 at Thermopylae?",
  "opts": [
   "They fought completely alone against millions of Persians",
   "They were the core of a Greek force of roughly 7,000 men",
   "They defeated the Persian Empire in that battle",
   "They were not Spartans, but Athenians in red cloaks"
  ],
  "ok": 1,
  "feed": "Herodotus lists thousands of Greek allies at the pass. Thermopylae was a heroic defeat; the victory came a year later at Plataea."
 },
 {
  "q": "Why could Sparta not recover after the defeat at Leuctra in 371 BCE?",
  "opts": [
   "Its citizen body had shrunk, and losing Messenia ended the helot labor the system depended on",
   "An earthquake destroyed the city in the same year",
   "Athens occupied Sparta and banned the agoge",
   "The two kings abolished the army"
  ],
  "ok": 0,
  "feed": "From about 8,000 citizens to fewer than 1,000, Sparta had no reserve left. Leuctra and the loss of Messenia broke the system for good."
 },
 {
  "q": "How was Sparta different from Athens?",
  "opts": [
   "Athens had two kings, and Sparta had a navy",
   "Athens was a sea power with direct voting by male citizens; Sparta was a land power built around its army",
   "Athens trained girls as athletes, and Sparta kept women at home",
   "Athens had no unfree labor, and Sparta invented it"
  ],
  "ok": 1,
  "feed": "Athens argued in public and rowed warships. Sparta trained on land and answered in one word. Both excluded women from voting and depended on unfree labor."
 },
 {
  "q": "How did Sparta finally win the long war against Athens?",
  "opts": [
   "By taking Persian gold to build a fleet and destroying the Athenian navy",
   "By sending the 300 to capture Athens",
   "By freeing all the helots, who then volunteered",
   "By refusing to fight until Athens gave up"
  ],
  "ok": 0,
  "feed": "The city that taught boys to despise wealth won with foreign money — the rule was real, and so was the exception."
 }
],
 "mysteries/bermuda-triangle-myth-or-reality": [
 {
  "q": "What does NOAA say about disappearances in the Bermuda Triangle?",
  "opts": [
   "They happen far more often than elsewhere",
   "There is no evidence they happen more often than in other busy ocean areas",
   "Aliens are the leading explanation",
   "The area is officially closed to ships"
  ],
  "ok": 1,
  "feed": "Busy ocean, normal loss rate. Traffic explains the count, not a curse."
 },
 {
  "q": "Where does the name \"Bermuda Triangle\" come from?",
  "opts": [
   "Ancient sailors' charts",
   "A 1964 pulp magazine article by Vincent Gaddis",
   "The U.S. Navy",
   "Christopher Columbus"
  ],
  "ok": 1,
  "feed": "Writers invented the zone, then gathered old tragedies into it."
 },
 {
  "q": "What most likely happened to Flight 19 in 1945?",
  "opts": [
   "The planes were taken by a time portal",
   "The leader became disoriented, weather worsened, and fuel ran out",
   "They landed safely in secret",
   "A magnetic vortex pulled them down"
  ],
  "ok": 1,
  "feed": "The radio transcripts tell a human story of disorientation and fuel exhaustion."
 },
 {
  "q": "Why is Lloyd's of London important evidence?",
  "opts": [
   "It sells Bermuda Triangle books",
   "Insurers found no unusual losses and charge no extra premium to cross",
   "It owns the Triangle",
   "It banned ships from the area"
  ],
  "ok": 1,
  "feed": "People who price danger for a living treat it as normal ocean."
 },
 {
  "q": "What did librarian Lawrence Kusche find when he checked original records?",
  "opts": [
   "Proof of Atlantis",
   "Cases exaggerated, storms omitted, some incidents outside the Triangle or invented",
   "The Navy was hiding aliens",
   "Every case was truly unexplained"
  ],
  "ok": 1,
  "feed": "He called it a manufactured mystery — careless research plus sensational writing."
 },
 {
  "q": "Which natural dangers in the region are real?",
  "opts": [
   "Spinning compasses and time warps",
   "Hurricanes, the Gulf Stream current, and sudden storms",
   "Boiling seas",
   "Gravity failures"
  ],
  "ok": 1,
  "feed": "Real ocean dangers, found in other busy waters too."
 },
 {
  "q": "What is true about methane bubbles sinking ships?",
  "opts": [
   "Proven cause of the Cyclops loss",
   "Possible in laboratory experiments, unproven for real ships there",
   "Happens every week in the Triangle",
   "Invented by NOAA"
  ],
  "ok": 1,
  "feed": "A decoration added later; it explains none of the famous cases specifically."
 },
 {
  "q": "Why do the Triangle's borders matter?",
  "opts": [
   "They are marked on all official charts",
   "They move between writers, so cases can be included to fit the story",
   "They follow a magnetic field line",
   "Ships must report when crossing them"
  ],
  "ok": 1,
  "feed": "Draw the circle after seeing the dots, and randomness looks like a target."
 }
],
 "mysteries/easter-island-moai-mystery": [
 {
  "q": "What did Rapa Nui oral tradition say about the moai?",
  "opts": [
   "Aliens moved them",
   "The statues walked",
   "They were rolled on logs only",
   "They were always there"
  ],
  "ok": 1,
  "feed": "A technical description, not a fairy tale."
 },
 {
  "q": "What shape are the road moai?",
  "opts": [
   "Perfect spheres",
   "Wide D-shaped bases, leaning forward, no eye sockets",
   "Flat like planks",
   "Identical to platform statues"
  ],
  "ok": 1,
  "feed": "Built to rock forward, eyes carved last."
 },
 {
  "q": "How did the walking experiment go?",
  "opts": [
   "1,000 people dragged it flat",
   "18 people, three ropes, 100 meters in 40 minutes",
   "It fell immediately",
   "Cranes were needed"
  ],
  "ok": 1,
  "feed": "The floor carries the weight; people steer the fall."
 },
 {
  "q": "Which way did coastal moai face?",
  "opts": [
   "Out to sea",
   "Inland, toward the community",
   "At each other",
   "At the quarry only"
  ],
  "ok": 1,
  "feed": "Ancestors watching over homes and gardens."
 },
 {
  "q": "Where were most moai carved?",
  "opts": [
   "On the beach",
   "At Rano Raraku, a volcanic crater",
   "In South America",
   "Underground"
  ],
  "ok": 1,
  "feed": "A workshop frozen in time, bodies buried on the slope."
 },
 {
  "q": "What does the 2024 evidence say about collapse?",
  "opts": [
   "Population crashed in the 1600s",
   "No sign of pre-contact collapse; about 3,000 people, growing steadily",
   "Nobody lived there",
   "100,000 people starved"
  ],
  "ok": 1,
  "feed": "The parable had the villain wrong."
 },
 {
  "q": "What surprise did ancient DNA reveal?",
  "opts": [
   "European ancestry before 1722",
   "About a tenth South American Indigenous ancestry",
   "No Polynesian ancestry",
   "The statues' DNA"
  ],
  "ok": 1,
  "feed": "Voyagers meeting voyagers across the Pacific."
 },
 {
  "q": "What actually devastated the population?",
  "opts": [
   "Building statues",
   "Disease, violence, and 1860s slave raids after European contact",
   "A volcano",
   "The rats"
  ],
  "ok": 1,
  "feed": "Down to about a hundred people by the late 1800s."
 }
],
 "technology/dna-data-storage": [
 {
  "q": "How is a file stored in DNA?",
  "opts": [
   "Inside a living animal",
   "Bits are translated into A, C, G, T letters and synthesized as short strands",
   "The file is printed on DNA-shaped plastic",
   "By freezing a hard drive"
  ],
  "ok": 1,
  "feed": "Synthetic DNA, made letter by letter in a lab."
 },
 {
  "q": "How do you find one file in the DNA soup?",
  "opts": [
   "Read everything, always",
   "Molecular primers act like search tags",
   "Shake the tube",
   "Files float to the top"
  ],
  "ok": 1,
  "feed": "Shown in 2018 with 35 files recovered individually."
 },
 {
  "q": "What was in the 2013 archive?",
  "opts": [
   "A full movie library",
   "Shakespeare's sonnets and part of a famous speech",
   "The human genome",
   "A video game"
  ],
  "ok": 1,
  "feed": "739 kilobytes, reconstructed with 100 percent accuracy."
 },
 {
  "q": "What does 215 petabytes per gram really mean?",
  "opts": [
   "A gram was filled with that much data",
   "A calculated density from a diluted sample",
   "The weight of a data center",
   "A marketing invention with no research behind it"
  ],
  "ok": 1,
  "feed": "Real research, but the shoebox describes molecules, not the system."
 },
 {
  "q": "How was the 2,000-year durability tested?",
  "opts": [
   "By waiting 2,000 years",
   "Accelerated aging: heating silica-sealed DNA to simulate centuries",
   "By burying it in a pyramid",
   "It was not tested at all"
  ],
  "ok": 1,
  "feed": "A projection from experiments, honestly labeled."
 },
 {
  "q": "Why is DNA storage not in your laptop?",
  "opts": [
   "It is illegal",
   "Cost and speed: thousands of dollars per megabyte, hours to read",
   "DNA cannot hold photos",
   "It only works in Antarctica"
  ],
  "ok": 1,
  "feed": "Millions of times more expensive than silicon storage."
 },
 {
  "q": "What is DNA storage actually for?",
  "opts": [
   "Everyday apps and photos",
   "Cold archives read rarely but kept for centuries",
   "Faster gaming",
   "Replacing the internet"
  ],
  "ok": 1,
  "feed": "Write once, read rarely — a vault, not a desk drawer."
 },
 {
  "q": "What boundary does the field keep?",
  "opts": [
   "Storage DNA is synthetic and inert, with no instructions for life",
   "Files are stored inside volunteers",
   "Only governments may read it",
   "It must be kept alive and fed"
  ],
  "ok": 0,
  "feed": "A book in life's alphabet, not a life."
 }
],
 "technology/living-brain-biocomputers": [
 {
  "q": "Where do the brain cells in a biocomputer come from?",
  "opts": [
   "They are taken directly from a donor's brain",
   "Skin or blood cells are reprogrammed into stem cells, then guided to become neurons",
   "They are printed by a 3D printer from plastic",
   "They grow inside the chip by themselves"
  ],
  "ok": 1,
  "feed": "No one opens a brain for this. Donated cells are reset and grown into neurons in the lab."
 },
 {
  "q": "How did the cells \"play\" Pong if they have no eyes?",
  "opts": [
   "A tiny screen was placed over the dish",
   "The computer turned the game into electrical pulses, and read the cells' electrical replies as paddle movements",
   "Scientists moved the paddle for them",
   "The cells watched through the microscope"
  ],
  "ok": 1,
  "feed": "The chip is a keyboard and microphone: electricity in, electricity out."
 },
 {
  "q": "What happened when the paddle missed the ball?",
  "opts": [
   "Nothing changed",
   "The cells received four seconds of random, unpredictable signals",
   "The experiment ended",
   "The cells were given sugar as a reward"
  ],
  "ok": 1,
  "feed": "Predictable feedback for a hit, unpredictable noise for a miss — and the cells reorganized to get more hits."
 },
 {
  "q": "About how many cells did DishBrain use, compared with a human brain?",
  "opts": [
   "About 800,000 — more than 100,000 times fewer than the brain's 86 billion neurons",
   "About 86 billion, the same as a brain",
   "About 800, fewer than a housefly",
   "Nobody counted"
  ],
  "ok": 0,
  "feed": "Closer to an insect's brain in cell count than to yours."
 },
 {
  "q": "Why are researchers interested in living computers?",
  "opts": [
   "They are already faster than all silicon chips",
   "Brains compute on about 20 watts, so biology might one day help with efficient learning and drug testing",
   "They never need food or warmth",
   "They can replace laptops next year"
  ],
  "ok": 1,
  "feed": "Energy and learning from few examples are the promise — but it is not measured or ready yet."
 },
 {
  "q": "Is the dish conscious?",
  "opts": [
   "Yes, it understands the game",
   "Yes, but only during Pong",
   "No sign of that — sensing and responding is not the same as feelings or self-awareness",
   "Scientists proved it dreams"
  ],
  "ok": 2,
  "feed": "\"Sentience\" in the paper meant sensing and responding. Complexity alone does not prove experience."
 }
]
};
    var path = window.location.pathname;
    var key = null;
    Object.keys(QUIZZES).forEach(function (k) {
        if (path.indexOf('/articles/' + k + '/') !== -1) key = k;
    });
    if (!key) return;
    var QUIZ = QUIZZES[key];

    function build() {
        var body = document.querySelector('.article-body');
        if (!body || document.querySelector('.article-quiz')) return;
        var section = document.createElement('section');
        section.className = 'article-quiz';
        section.setAttribute('aria-label', 'Article quiz');
        section.innerHTML =
            '<div class="aq-head"><div>' +
            '<h2 class="aq-title">Did You Catch That?</h2>' +
            '<p class="aq-progress" id="aqProgress"></p></div>' +
            '<div class="aq-ring-wrap" aria-hidden="true">' +
            '<svg width="54" height="54" viewBox="0 0 92 92">' +
            '<circle class="aq-ring-bg" cx="46" cy="46" r="40"/>' +
            '<circle class="aq-ring-fg" id="aqRingFg" cx="46" cy="46" r="40"/></svg>' +
            '<span class="aq-ring-label"><b id="aqScore">0/' + QUIZ.length + '</b></span></div></div>' +
            '<p class="aq-q" id="aqQuestion"></p>' +
            '<div class="aq-opts" id="aqOptions"></div>' +
            '<div class="aq-foot">' +
            '<p class="aq-feed" id="aqFeed" aria-live="polite"></p>' +
            '<button class="aq-next" id="aqNext" type="button">Next \u2192</button></div>';
        body.insertAdjacentElement('afterend', section);

        var pergunta = section.querySelector('#aqQuestion');
        var opcoes = section.querySelector('#aqOptions');
        var feedback = section.querySelector('#aqFeed');
        var progresso = section.querySelector('#aqProgress');
        var pontos = section.querySelector('#aqScore');
        var anel = section.querySelector('#aqRingFg');
        var proximo = section.querySelector('#aqNext');
        var idx = 0, certos = 0, respondido = false;

        function mostrar(i) {
            var item = QUIZ[i];
            pergunta.textContent = item.q;
            progresso.textContent = 'Question ' + (i + 1) + ' of ' + QUIZ.length + ' \u2014 from the article you just read.';
            feedback.textContent = '';
            opcoes.innerHTML = '';
            respondido = false;
            proximo.style.visibility = 'hidden';
            item.opts.forEach(function (texto, n) {
                var botao = document.createElement('button');
                botao.type = 'button';
                botao.className = 'aq-opt';
                botao.textContent = texto;
                botao.addEventListener('click', function () { responder(n); });
                opcoes.appendChild(botao);
            });
        }
        function mostrarFeedback(certo, texto) {
            var marca = certo
                ? '<svg class="aq-mark aq-mark-ok" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
                : '<svg class="aq-mark aq-mark-no" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
            feedback.innerHTML = marca;
            feedback.appendChild(document.createTextNode(texto));
        }
        function responder(n) {
            if (respondido) return;
            respondido = true;
            var item = QUIZ[idx];
            var botoes = opcoes.children;
            if (n === item.ok) {
                botoes[n].classList.add('correct');
                certos++;
                pontos.textContent = certos + '/' + QUIZ.length;
                anel.style.strokeDashoffset = (251.2 * (1 - certos / QUIZ.length)).toFixed(1);
                mostrarFeedback(true, 'Correct! ' + item.feed);
            } else {
                botoes[n].classList.add('wrong');
                botoes[item.ok].classList.add('correct');
                mostrarFeedback(false, 'Not quite. ' + item.feed);
            }
            proximo.textContent = idx < QUIZ.length - 1 ? 'Next \u2192' : 'Result \u2192';
            proximo.style.visibility = 'visible';
        }
        function resultado() {
            pergunta.textContent = certos === QUIZ.length ? 'Maximum curiosity!' : 'Good dive!';
            progresso.textContent = 'Quiz complete!';
            feedback.innerHTML = 'You got <b>' + certos + ' of ' + QUIZ.length + '</b> right.';
            opcoes.innerHTML = '';
            var novo = document.createElement('button');
            novo.type = 'button';
            novo.className = 'aq-again';
            novo.textContent = '\u21BB Play again';
            novo.addEventListener('click', function () {
                idx = 0; certos = 0;
                pontos.textContent = '0/' + QUIZ.length;
                anel.style.strokeDashoffset = '251.2';
                mostrar(0);
            });
            opcoes.appendChild(novo);
        }
        proximo.addEventListener('click', function () {
            idx++;
            if (idx < QUIZ.length) { mostrar(idx); }
            else { proximo.style.visibility = 'hidden'; resultado(); }
        });
        mostrar(0);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
