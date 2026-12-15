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
  "q": "Why did writing first appear?",
  "opts": [
   "For poetry",
   "For counting, taxes, and records",
   "For decoration",
   "For music"
  ],
  "ok": 1,
  "feed": "Accounting first; literature followed."
 },
 {
  "q": "What came before writing in Mesopotamia?",
  "opts": [
   "Paper",
   "Clay tokens for counting goods",
   "Coins",
   "Alphabets"
  ],
  "ok": 1,
  "feed": "Marks on the envelope made tokens unnecessary."
 },
 {
  "q": "How long was cuneiform used?",
  "opts": [
   "100 years",
   "More than 3,000 years",
   "Until printing",
   "50 years"
  ],
  "ok": 1,
  "feed": "Longer than any other script."
 },
 {
  "q": "What was the rebus principle?",
  "opts": [
   "Writing backwards",
   "Using a picture for its sound, not its meaning",
   "Carving in stone",
   "A type of ink"
  ],
  "ok": 1,
  "feed": "Bee plus leaf spells belief."
 },
 {
  "q": "Where was writing independently invented?",
  "opts": [
   "Only Mesopotamia",
   "Mesopotamia, Egypt, China, Mesoamerica",
   "Only Europe",
   "Everywhere at once"
  ],
  "ok": 1,
  "feed": "Large societies converged on the same solution."
 },
 {
  "q": "What did the Greeks add to the alphabet?",
  "opts": [
   "Numbers",
   "Letters for vowels",
   "Punctuation only",
   "Paper"
  ],
  "ok": 1,
  "feed": "A decisive improvement for readers."
 },
 {
  "q": "Why did printing matter beyond copies?",
  "opts": [
   "It made books heavier",
   "Standardized texts and spread ideas faster than control",
   "It ended writing",
   "It replaced language"
  ],
  "ok": 1,
  "feed": "Same words, argued over in different cities."
 },
 {
  "q": "How were hieroglyphs deciphered?",
  "opts": [
   "Guessing",
   "The Rosetta Stone's three versions, cracked in 1822",
   "A computer",
   "They were never lost"
  ],
  "ok": 1,
  "feed": "Greek was the key."
 },
 {
  "q": "How many Maya codices survive?",
  "opts": [
   "Hundreds",
   "Four",
   "None",
   "Fifty"
  ],
  "ok": 1,
  "feed": "Most were destroyed in the colonial period."
 },
 {
  "q": "What is today's version of the old problem?",
  "opts": [
   "Too little text",
   "Digital records may vanish; clay lasted 5,000 years",
   "No one writes",
   "Ink shortages"
  ],
  "ok": 1,
  "feed": "Preservation is still the challenge."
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
 "mysteries/the-wow-signal-mystery": [
 {
  "q": "How long did the Wow! signal last, and why?",
  "opts": [
   "72 seconds, the time the sky took to drift through Big Ear's fixed beam",
   "72 minutes, until the telescope was switched off",
   "7.2 seconds, one computer sample",
   "All night"
  ],
  "ok": 0,
  "feed": "Big Ear sat still and let Earth's rotation carry the sky past."
 },
 {
  "q": "What does 6EQUJ5 actually mean?",
  "opts": [
   "A coded alien word",
   "Signal strengths rising to about 30 times the background noise, then falling",
   "The coordinates of a planet",
   "The telescope's serial number"
  ],
  "ok": 1,
  "feed": "A volume meter going up and down, not a sentence."
 },
 {
  "q": "Why did the frequency excite astronomers?",
  "opts": [
   "It matched a popular radio station",
   "It was near the hydrogen line, the channel searchers had chosen for a possible artificial signal",
   "It was the loudest frequency possible",
   "It spelled a musical note"
  ],
  "ok": 1,
  "feed": "Hydrogen is the most common element; every advanced civilization would know its frequency."
 },
 {
  "q": "What made the signal look artificial at first glance?",
  "opts": [
   "It contained a picture",
   "It was narrowband, like a transmitter's pure tone, in a protected band",
   "It repeated every hour",
   "It arrived with a voice"
  ],
  "ok": 1,
  "feed": "Natural sources usually spread energy broadly, like static."
 },
 {
  "q": "Why are there two possible positions for the source?",
  "opts": [
   "Two telescopes recorded it",
   "The system did not record which of Big Ear's two feed horns caught it",
   "The signal moved between stars",
   "Ehman lost the printout"
  ],
  "ok": 1,
  "feed": "And it appeared in only one horn, so it faded or stopped within minutes."
 },
 {
  "q": "What happened in follow-up searches?",
  "opts": [
   "The signal repeated weakly",
   "Nothing was ever detected again from that spot",
   "A reply was received",
   "The source was identified as a satellite"
  ],
  "ok": 1,
  "feed": "Nearly fifty years of searching with better instruments: silence."
 },
 {
  "q": "Why was the comet explanation rejected?",
  "opts": [
   "Comets do not exist near Sagittarius",
   "The comets were in the wrong positions, and a comet should have appeared in both horns",
   "Comets emit no hydrogen",
   "Ehman disliked comets"
  ],
  "ok": 1,
  "feed": "The Big Ear team tested it against the record and it failed."
 },
 {
  "q": "What is the leading natural explanation today?",
  "opts": [
   "A confirmed alien lighthouse",
   "A cold hydrogen cloud briefly lit by a powerful burst, proposed in 2024 but not yet confirmed",
   "A secret military transmitter, proven",
   "A computer error, proven"
  ],
  "ok": 1,
  "feed": "It fits the facts elegantly — and still awaits a second example."
 }
],
 "nature/bizarre-animal-facts": [
 {
  "q": "How does the wood frog survive freezing?",
  "opts": [
   "It grows a shell of ice armor",
   "It loads its tissues with glucose and urea, natural antifreeze, while ice forms between cells",
   "It migrates underground to hot springs",
   "It never actually freezes"
  ],
  "ok": 1,
  "feed": "Heart and breathing stop; in spring it thaws and hops away."
 },
 {
  "q": "How do wombats make cube-shaped droppings?",
  "opts": [
   "They stack round droppings and sit on them",
   "Stiff and flexible regions of the intestine squeeze at different speeds as droppings dry",
   "They eat cube-shaped plants",
   "Bacteria carve the corners"
  ],
  "ok": 1,
  "feed": "Thousands of contractions mold flat faces in the last part of the gut."
 },
 {
  "q": "What did the cattle study actually show?",
  "opts": [
   "Every cow has one lifelong best friend",
   "Heart rates were lower when a preferred partner was present during separation",
   "Cows recognize human faces for years",
   "Cows sleep standing in pairs"
  ],
  "ok": 1,
  "feed": "Familiar companions provide measurable social support."
 },
 {
  "q": "Why is octopus blood blue?",
  "opts": [
   "It contains copper-based hemocyanin instead of iron-based hemoglobin",
   "It reflects the ocean",
   "It has no oxygen",
   "It is full of blue algae"
  ],
  "ok": 0,
  "feed": "And three hearts compensate for less efficient oxygen carrying."
 },
 {
  "q": "Which sloth claim should be treated with caution?",
  "opts": [
   "Sloths can swim",
   "Sloths hold their breath for exactly 40 minutes, longer than dolphins",
   "Sloths have a very low metabolism",
   "Sloths live in trees"
  ],
  "ok": 1,
  "feed": "The 40-minute number is repeated everywhere without a modern timed study."
 },
 {
  "q": "What makes the pistol shrimp's bubble flash?",
  "opts": [
   "Electricity from its claw",
   "A cavitation bubble collapsing so violently it heats to thousands of degrees",
   "Bioluminescent bacteria",
   "Sunlight focused by the claw"
  ],
  "ok": 1,
  "feed": "At least 5,000 kelvin, estimated from the flash — for a fraction of a millisecond."
 },
 {
  "q": "What did the crow mask experiment prove?",
  "opts": [
   "Crows fear all masks equally",
   "Crows recognized a dangerous face for years and taught others",
   "Crows cannot tell people apart",
   "Crows only remember for a day"
  ],
  "ok": 1,
  "feed": "The warning spread through the flock like a story."
 },
 {
  "q": "What is the real sea otter survival trick?",
  "opts": [
   "Holding hands in the wild at all times",
   "Rafting in groups and anchoring in kelp while sleeping",
   "Sleeping on beaches",
   "Building dams"
  ],
  "ok": 1,
  "feed": "Hand-holding is mostly an aquarium behavior; kelp is the seat belt."
 },
 {
  "q": "Why are flamingos pink?",
  "opts": [
   "They are born pink",
   "Pigments from algae and tiny shrimp are deposited in growing feathers",
   "Sunlight dyes their feathers",
   "They rub against pink rocks"
  ],
  "ok": 1,
  "feed": "Chicks hatch gray; the color is collected meal by meal."
 }
],
 "nature/immortal-jellyfish-turritopsis": [
 {
  "q": "What does the immortal jellyfish actually escape?",
  "opts": [
   "Death itself",
   "Old age; it can still be eaten or killed",
   "The ocean",
   "Reproduction"
  ],
  "ok": 1,
  "feed": "A save point, not an invincibility shield."
 },
 {
  "q": "What are the two life stages?",
  "opts": [
   "Egg and adult only",
   "Polyp fixed to a surface, then swimming medusa",
   "Caterpillar and butterfly",
   "Larva and fossil"
  ],
  "ok": 1,
  "feed": "The flower that can become a plant again."
 },
 {
  "q": "What triggers the reset?",
  "opts": [
   "A full moon",
   "Injury, starvation, or stress",
   "Finding a mate",
   "Warm water only"
  ],
  "ok": 1,
  "feed": "The reversal is a response to crisis."
 },
 {
  "q": "How long does the transformation take?",
  "opts": [
   "About a year",
   "About 24 to 36 hours into a polyp colony",
   "Ten years",
   "It is instant"
  ],
  "ok": 1,
  "feed": "A sinking medusa reorganizes itself in about a day."
 },
 {
  "q": "What is transdifferentiation?",
  "opts": [
   "Changing color",
   "Specialized cells reprogramming into different specialized cells",
   "Swimming backward",
   "Making eggs"
  ],
  "ok": 1,
  "feed": "Unglued bricks, rebuilt into a different castle."
 },
 {
  "q": "What did the 2022 genome study find?",
  "opts": [
   "A human immortality recipe",
   "Extra DNA-repair, telomere, and stem-cell genes",
   "That it is not a jellyfish",
   "Nothing new"
  ],
  "ok": 1,
  "feed": "A natural experiment in resetting an adult body."
 },
 {
  "q": "How did it spread around the world?",
  "opts": [
   "It swam across oceans",
   "Probably in ships' ballast water and on hulls",
   "Birds carried it",
   "It was always everywhere"
  ],
  "ok": 1,
  "feed": "A silent invasion, so far without known harm."
 },
 {
  "q": "Why can't humans simply copy the trick?",
  "opts": [
   "We are too big to fit in the ocean",
   "Our bodies are far more complex; cells forgetting jobs can mean cancer",
   "Scientists have not heard of it",
   "It only works in Italy"
  ],
  "ok": 1,
  "feed": "Aging is biology, not destiny, but the lesson is narrow."
 }
],
 "nature/tardigrades-nature-survivors": [
 {
  "q": "What is a tun?",
  "opts": [
   "A type of moss",
   "The dried, barrel-shaped survival form a tardigrade curls into",
   "A tardigrade egg",
   "A space capsule"
  ],
  "ok": 1,
  "feed": "Legs pulled in, over 95 percent of body water lost, metabolism nearly zero."
 },
 {
  "q": "How do CAHS proteins protect the cells?",
  "opts": [
   "They make the animal grow armor",
   "They form a glass-like solid inside cells as it dries, holding structures in place",
   "They produce water from nothing",
   "They speed up metabolism"
  ],
  "ok": 1,
  "feed": "Floppy when wet, protective glass when dry — then they dissolve when water returns."
 },
 {
  "q": "What does the Dsup protein do?",
  "opts": [
   "Lets tardigrades breathe in space",
   "Shields DNA from radiation damage",
   "Makes them invisible",
   "Replaces their legs"
  ],
  "ok": 1,
  "feed": "Human cells given Dsup in a lab suffered about 40 percent less DNA damage from X-rays."
 },
 {
  "q": "In what state do tardigrades survive extremes?",
  "opts": [
   "Awake and active",
   "Dried or frozen, with life nearly paused",
   "Only as eggs",
   "Only underwater"
  ],
  "ok": 1,
  "feed": "Extremotolerant, not extremophile — they endure by shutting down and waiting."
 },
 {
  "q": "What happened on the FOTON-M3 mission in 2007?",
  "opts": [
   "Tardigrades were found on the Moon",
   "Dried tardigrades survived direct exposure to space and revived",
   "Tardigrades piloted a spacecraft",
   "The mission failed to launch"
  ],
  "ok": 1,
  "feed": "Vacuum, cosmic radiation, and solar ultraviolet — the first animals known to survive that combination."
 },
 {
  "q": "What is true about the tardigrades that crashed on the Moon in 2019?",
  "opts": [
   "They founded a colony",
   "They almost certainly cannot wake, because the Moon has no liquid water or air",
   "NASA rescued them",
   "They were never aboard"
  ],
  "ok": 1,
  "feed": "Beresheet carried thousands in a Lunar Library. Even survivors would stay paused."
 },
 {
  "q": "Which statement about tardigrade limits is honest?",
  "opts": [
   "They are immortal",
   "Heat kills them, especially when active; predators eat them",
   "Nothing can kill a tun",
   "They thrive in boiling water"
  ],
  "ok": 1,
  "feed": "A day near human body temperature killed half the active animals in one study."
 },
 {
  "q": "Why does medicine study tardigrades?",
  "opts": [
   "To make patients microscopic",
   "Their proteins might protect vaccines, cells, and DNA during drying and radiation",
   "They produce antibiotics naturally in pharmacies",
   "They can replace doctors"
  ],
  "ok": 1,
  "feed": "Promising research, not a finished product — partial protection in cells is not a therapy."
 }
],
 "nature/zombie-ants-fungus": [
 {
  "q": "Why does the fungus make the ant climb down and bite a leaf?",
  "opts": [
   "To hide the ant from birds that eat fungi",
   "To place the dead ant in damp shade where the fungus can grow and release spores",
   "To feed the ant's colony one last time",
   "To keep the ant warm in the sun"
  ],
  "ok": 1,
  "feed": "About 25 cm above the ground, humidity is 94–95% — perfect for the stalk, and right above the paths of healthy ants."
 },
 {
  "q": "What did scientists find inside the zombie ant's brain?",
  "opts": [
   "The brain was completely replaced by fungus",
   "Fungal cells controlling every neuron",
   "No fungal cells at all — the fungus wraps around the muscles instead",
   "A second, smaller ant brain"
  ],
  "ok": 2,
  "feed": "3D imaging in 2017 showed the brain intact. The fungus pulls the puppet strings: the muscles."
 },
 {
  "q": "How specialized is the zombie-ant fungus?",
  "opts": [
   "It infects any insect it touches",
   "Each species targets a particular kind of ant; in one forest 97% of victims were one species",
   "It only infects ants that are already dead",
   "It infects ants and humans equally"
  ],
  "ok": 1,
  "feed": "It is a complex of many species, each built like a key for one lock."
 },
 {
  "q": "When does the death grip usually happen?",
  "opts": [
   "At midnight",
   "Around solar noon",
   "Only during rain",
   "At sunrise, when the colony wakes"
  ],
  "ok": 1,
  "feed": "The final bite is synchronized around midday, possibly by clock genes in the fungus."
 },
 {
  "q": "How do ant colonies defend themselves?",
  "opts": [
   "They build walls of leaves around the nest",
   "They groom spores off each other and remove sick nestmates",
   "They stop walking on the forest floor forever",
   "They eat the fungus before it grows"
  ],
  "ok": 1,
  "feed": "Social immunity — the colony acts like one big immune system."
 },
 {
  "q": "What stops many zombie-ant fungi from spreading?",
  "opts": [
   "Rain washing the spores away",
   "A second fungus that parasitizes the zombie fungus itself",
   "Ants cutting down every leaf",
   "The stalk growing too fast"
  ],
  "ok": 1,
  "feed": "A hyperparasite covers the stalk and prevents spore release. The parasite has a parasite."
 },
 {
  "q": "How long has this been happening in nature?",
  "opts": [
   "About 100 years, since forests were cut",
   "About 10,000 years, since farming began",
   "At least 48 million years, shown by fossil bite scars on a leaf",
   "Only since scientists discovered it"
  ],
  "ok": 2,
  "feed": "The Messel fossil leaf carries 29 death-grip scars from 48 million years ago."
 },
 {
  "q": "Can this fungus infect humans?",
  "opts": [
   "Yes, but only in tropical forests",
   "Yes, but it only makes people sleepy",
   "There is no evidence it can — it is specialized for ants and cannot tolerate human body heat",
   "Scientists have never checked"
  ],
  "ok": 2,
  "feed": "Specialization, our 37°C body temperature, and our immune system all protect us."
 }
],
 "science/fish-with-no-red-blood": [
 {
  "q": "What makes icefish blood pale?",
  "opts": [
   "It is full of white paint-like cells",
   "They have no functional hemoglobin and no mature red blood cells",
   "Their blood is frozen",
   "They drink seawater instead of blood"
  ],
  "ok": 1,
  "feed": "The only known adult vertebrates without hemoglobin."
 },
 {
  "q": "How does oxygen travel in icefish blood?",
  "opts": [
   "Bound to copper, like an octopus",
   "Simply dissolved in the plasma",
   "Carried by ice crystals",
   "It does not; they do not need oxygen"
  ],
  "ok": 1,
  "feed": "Less than 10 percent of the carrying capacity of red-blooded relatives."
 },
 {
  "q": "Why can this work in the Southern Ocean?",
  "opts": [
   "The water is warm and still",
   "Cold water holds far more dissolved oxygen, and their metabolism is slow",
   "There are no predators",
   "The fish surface to breathe air"
  ],
  "ok": 1,
  "feed": "The one ocean where a weak supply line can be enough."
 },
 {
  "q": "How does the heart compensate?",
  "opts": [
   "It beats a thousand times a minute",
   "It is enormous and pumps four to five times as much blood",
   "There are three hearts",
   "It stops when swimming"
  ],
  "ok": 1,
  "feed": "Wide vessels, greater blood volume, and spongy heart muscle help too."
 },
 {
  "q": "What do antifreeze glycoproteins do?",
  "opts": [
   "Warm the blood like a heater",
   "Bind tiny ice crystals and stop them growing",
   "Replace hemoglobin",
   "Make the fish glow"
  ],
  "ok": 1,
  "feed": "Tiny guards holding every crystal small at -2 degrees."
 },
 {
  "q": "What is the alpha-globin pseudogene?",
  "opts": [
   "A working extra hemoglobin gene",
   "A broken remnant proving their ancestors were red-blooded",
   "A gene for antifreeze",
   "A parasite in the DNA"
  ],
  "ok": 1,
  "feed": "A torn page in the recipe book — a genomic fossil."
 },
 {
  "q": "Did losing hemoglobin make icefish superior?",
  "opts": [
   "Yes, it is an upgrade in every way",
   "No; it looks like a loss the body had to compensate for, at energy cost",
   "It made them faster than all other fish",
   "It let them live in warm water"
  ],
  "ok": 1,
  "feed": "First the loss, then the compensation. Evolution patched them."
 },
 {
  "q": "Why does warming worry researchers?",
  "opts": [
   "Warmer water holds less oxygen while a warmer fish needs more",
   "Icefish melt above 0 degrees instantly",
   "Their antifreeze turns to poison",
   "They cannot swim in summer"
  ],
  "ok": 0,
  "feed": "Short-term tests show some tolerance; the long term is unknown."
 }
],
 "science/what-would-happen-if-you-walked-on-the-moon": [
 {
  "q": "If you weigh 60 kilograms on Earth, how hard does the Moon pull on you?",
  "opts": [
   "The same, 60 kilograms",
   "Like about 10 kilograms on Earth",
   "Nothing; you are weightless",
   "Like 120 kilograms"
  ],
  "ok": 1,
  "feed": "One-sixth gravity — but your mass and inertia stay exactly the same."
 },
 {
  "q": "Why did Apollo astronauts bunny-hop instead of walking normally?",
  "opts": [
   "The suit had no knees",
   "Normal steps turned into unexpected floats, and the stiff suit made walking clumsy",
   "Mission control ordered it for cameras",
   "The ground was too hot for walking"
  ],
  "ok": 1,
  "feed": "Loping worked better — and turning still meant wrestling 90 kilograms of suit and backpack."
 },
 {
  "q": "What is lunar dust really like?",
  "opts": [
   "Soft beach sand",
   "Sharp as broken glass, clinging to everything, smelling of gunpowder indoors",
   "Wet mud",
   "Harmless powder"
  ],
  "ok": 1,
  "feed": "No wind or water ever smoothed the grains. It scratched visors and gave Schmitt lunar hay fever."
 },
 {
  "q": "Why is the lunar sky black at noon?",
  "opts": [
   "The Sun is weaker there",
   "Almost no air exists to scatter sunlight into blue",
   "Dust blocks the sky",
   "The Moon is always in Earth's shadow"
  ],
  "ok": 1,
  "feed": "No atmosphere, no blue — just a fierce Sun in a black sky."
 },
 {
  "q": "How long can Apollo footprints last?",
  "opts": [
   "A few days",
   "Until the next rain",
   "Millions of years, with no wind or rain to erase them",
   "They already vanished"
  ],
  "ok": 2,
  "feed": "Among the longest-lasting marks our species has ever made."
 },
 {
  "q": "What would you hear standing on the Moon?",
  "opts": [
   "Wind and crunching boots",
   "Silence outside; breathing, fans, and radio inside your helmet",
   "Birds from the lander",
   "Earth's oceans"
  ],
  "ok": 1,
  "feed": "Sound needs air. Even a rockslide nearby would be silent."
 },
 {
  "q": "What really happens without a spacesuit?",
  "opts": [
   "You explode instantly",
   "You freeze solid in seconds",
   "You lose consciousness in about 10–15 seconds as moisture boils from low pressure",
   "Nothing, if you hold your breath"
  ],
  "ok": 2,
  "feed": "Holding your breath is the worst mistake. The 1965 vacuum-chamber survivor remembered water boiling on his tongue."
 },
 {
  "q": "Why does Earth hang almost fixed in the lunar sky?",
  "opts": [
   "Earth does not move",
   "The Moon always shows the same face to Earth",
   "The suit visor freezes the view",
   "Earth is too far to move"
  ],
  "ok": 1,
  "feed": "It changes phase over the month but never rises or sets from a given spot."
 }
],
 "science/why-earth-is-the-only-known-planet-with-life": [
 {
  "q": "What does \"only known planet with life\" actually mean?",
  "opts": [
   "Earth is proven to be the only living planet in the universe",
   "Earth is the only planet where life has been confirmed so far",
   "No other planets exist",
   "Scientists have stopped searching"
  ],
  "ok": 1,
  "feed": "\"Known\" is the key word. Absence of proof is not proof of absence."
 },
 {
  "q": "A planet sits in its star's habitable zone. What does that guarantee?",
  "opts": [
   "It has oceans",
   "It has life",
   "Liquid water could exist on its surface if conditions are right",
   "Its climate is like Earth's"
  ],
  "ok": 2,
  "feed": "Mars and the Moon are in the Sun's zone. A good neighborhood does not prove someone lives there."
 },
 {
  "q": "Why are oxygen and methane together a stronger clue than either alone?",
  "opts": [
   "They are the two most common gases in space",
   "They destroy each other, so both being present means something keeps remaking them",
   "Only telescopes can see them",
   "They always come from volcanoes"
  ],
  "ok": 1,
  "feed": "On Earth, that something is life. Each gas alone can be made without life."
 },
 {
  "q": "What happened with the claimed life gas on K2-18b?",
  "opts": [
   "It was confirmed by three telescopes",
   "Independent reanalysis found the signal was not statistically convincing",
   "The planet was found not to exist",
   "NASA announced life in 2025"
  ],
  "ok": 1,
  "feed": "Possible, disputed, unconfirmed — the standard every claim must survive."
 },
 {
  "q": "Which places in our solar system are top targets in the search?",
  "opts": [
   "Venus, Mercury, and the Sun",
   "Mars, and the ocean moons Europa and Enceladus",
   "Only the Moon",
   "Pluto and the asteroid belt"
  ],
  "ok": 1,
  "feed": "Ancient lake beds on Mars, and salty oceans under ice on Europa and Enceladus."
 },
 {
  "q": "How did life change Earth itself?",
  "opts": [
   "It did not; Earth was ready-made",
   "Photosynthetic microbes filled the air with oxygen over billions of years",
   "Animals built the continents",
   "Life cooled the Sun"
  ],
  "ok": 1,
  "feed": "The house was renovated by its tenants. Oxygen in our air is a product of life."
 },
 {
  "q": "Why might we not have found life yet, even if it is common?",
  "opts": [
   "Telescopes cannot see other stars",
   "Life may be quiet and small, distances are vast, and we have only just begun to look properly",
   "Life only exists on Earth by law of physics",
   "Scientists are not interested"
  ],
  "ok": 1,
  "feed": "For most of Earth's history, even Earth would have looked like microbes, not cities."
 }
],
 "technology/crispr-the-gene-revolution": [
 {
  "q": "Where did CRISPR come from?",
  "opts": [
   "A computer simulation",
   "A bacterial defense system against viruses",
   "A plant hormone",
   "A space experiment"
  ],
  "ok": 1,
  "feed": "A single cell's immune memory became biology's editor."
 },
 {
  "q": "What does the guide RNA do?",
  "opts": [
   "Cuts the DNA itself",
   "Carries the address matching the target",
   "Makes proteins",
   "Repairs the cut"
  ],
  "ok": 1,
  "feed": "Cas9 cuts; the cell repairs; the guide aims."
 },
 {
  "q": "Who received the 2020 Nobel for CRISPR?",
  "opts": [
   "Watson and Crick",
   "Charpentier and Doudna",
   "Pasteur and Koch",
   "No one yet"
  ],
  "ok": 1,
  "feed": "Eight years after the 2012 paper."
 },
 {
  "q": "How does Casgevy help sickle cell patients?",
  "opts": [
   "It repairs the sickle mutation directly",
   "It switches fetal hemoglobin back on",
   "It replaces the blood",
   "It removes the spleen"
  ],
  "ok": 1,
  "feed": "The backup lamp, turned back on."
 },
 {
  "q": "What is a base editor?",
  "opts": [
   "Bigger scissors",
   "A tool that changes one DNA letter without cutting both strands",
   "A type of virus",
   "A microscope"
  ],
  "ok": 1,
  "feed": "A pencil, not scissors."
 },
 {
  "q": "What was special about baby KJ's treatment?",
  "opts": [
   "It was mass-produced",
   "Designed for his exact mutation, built in about six months",
   "It edited his embryos",
   "It needed no testing"
  ],
  "ok": 1,
  "feed": "One child, one genome, one bespoke editor."
 },
 {
  "q": "What is an off-target edit?",
  "opts": [
   "Editing at night",
   "Cutting a similar-looking wrong place",
   "Editing plants",
   "A failed experiment"
  ],
  "ok": 1,
  "feed": "Reduced by better guides, never honestly impossible."
 },
 {
  "q": "Where is the line society has drawn?",
  "opts": [
   "No editing at all",
   "Somatic editing of patients yes; heritable embryo editing not now",
   "Only plants may be edited",
   "Anyone may edit embryos"
  ],
  "ok": 1,
  "feed": "The technology does not decide; societies do."
 },
 {
  "q": "What is Casgevy's access problem?",
  "opts": [
   "It does not work",
   "About 2.2 million dollars per patient before hospital costs",
   "It is banned everywhere",
   "It requires a donor"
  ],
  "ok": 1,
  "feed": "A cure that exists is not yet a cure everyone can reach."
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
