/* ============================================================
   Article quiz — "Did You Catch That?"
   Three questions at the end of each article, drawn only from
   that article's text. No auto-advance: the reader taps Next.
   Injected after .article-body, before the Mini Games card
   (article-header.js runs first and inserts its card; this
   script then inserts the quiz between body and card).
   ============================================================ */
(function () {
    var QUIZZES = {
 "culture/gobekli-tepe-first-temple": [
  {
   "q": "Who built Göbekli Tepe, according to the article?",
   "opts": [
    "Settled farmers living in a permanent town beside it",
    "Metalworkers using iron tools and the wheel",
    "Hunter-gatherers, before settled farming",
    "Medieval builders who used it as a cemetery"
   ],
   "ok": 2,
   "feed": "Göbekli Tepe was built roughly 11,500 years ago by hunter-gatherers, not settled farmers."
  },
  {
   "q": "What did archaeologists find instead of houses or granaries around the early enclosures?",
   "opts": [
    "Remains of great feasts, including wild animal bones and grinding stones",
    "Rows of farmhouses and stored grain",
    "A palace and a written archive",
    "Workshops for metal tools"
   ],
   "ok": 0,
   "feed": "No houses, granaries, or permanent town were found, but remains of great feasts were."
  },
  {
   "q": "How does recent research complicate Schmidt's idea that the site was deliberately buried?",
   "opts": [
    "It proves the pillars were never buried at all",
    "It shows the burial happened in 2018",
    "It dates the pillars to the medieval period",
    "It suggests some filling may have slid down naturally over centuries"
   ],
   "ok": 3,
   "feed": "Some archaeologists now argue that at least some of the filling may have happened naturally as soil slid down the hill."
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
   "q": "Where was Carter's team working when it found the step cut into the rock?",
   "opts": [
    "Inside the golden burial chamber",
    "Beside the Library of Alexandria",
    "Clearing debris near the tomb of Ramses VI",
    "On a mountain ridge in the Andes"
   ],
   "ok": 2,
   "feed": "The team was clearing debris near the tomb of Ramses VI when it discovered a step cut into the rock."
  },
  {
   "q": "How much did Tutankhamun's golden burial mask weigh?",
   "opts": [
    "Over 11 kilograms",
    "About 1 kilogram",
    "Exactly 5,000 kilograms",
    "Less than a candle"
   ],
   "ok": 0,
   "feed": "The golden burial mask weighed over 11 kilograms of solid gold."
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
   "q": "What evidence is cited in support of the internal ramp theory?",
   "opts": [
    "Wall paintings of a spiraling external ramp",
    "Microgravity scans detecting hidden cavities inside the pyramid",
    "Written instructions left by Pharaoh Khufu",
    "Bakeries found in the worker villages"
   ],
   "ok": 1,
   "feed": "The internal ramp theory is supported by microgravity scans that detected hidden cavities within the pyramid."
  },
  {
   "q": "What did finds at the Giza worker sites suggest about the builders?",
   "opts": [
    "They were slaves kept without food or housing",
    "They numbered only a few hundred people",
    "They worked alone without organization",
    "They were skilled, well-fed, and housed laborers"
   ],
   "ok": 3,
   "feed": "Bakeries, breweries, and medical facilities indicate the builders were skilled laborers who were well-fed and housed."
  },
  {
   "q": "Why might workers have poured water in front of sleds carrying stones?",
   "opts": [
    "To reduce friction on the sand",
    "To mark the route to the pyramid",
    "To cool the stone blocks before lifting",
    "To wash away the workers' footprints"
   ],
   "ok": 0,
   "feed": "Experiments confirm that water significantly reduces the force needed to move heavy loads across sand."
  }
 ],
 "history/machu-picchu-lost-city-of-the-incas": [
  {
   "q": "What was Machu Picchu most likely built to be?",
   "opts": [
    "A conventional city for Spanish settlers",
    "A fortress captured by the Spanish",
    "An estate and religious retreat for the emperor Pachacuti",
    "A market town hidden from the Inca Empire"
   ],
   "ok": 2,
   "feed": "Machu Picchu was likely built as an estate and religious retreat for the Inca emperor Pachacuti."
  },
  {
   "q": "What is special about the ashlar stonework at Machu Picchu?",
   "opts": [
    "Stones are held together mainly by thick mortar",
    "Stones fit so precisely that a knife blade cannot fit between many of them",
    "Stones were carved from a single block",
    "Stones were designed to move apart during earthquakes"
   ],
   "ok": 1,
   "feed": "In ashlar construction, stones are cut to fit together without mortar so precisely that a knife blade cannot be inserted between many of them."
  },
  {
   "q": "Who knew about Machu Picchu while it remained hidden from outside authorities?",
   "opts": [
    "Hiram Bingham, centuries before 1911",
    "Spanish officials who looted it",
    "The emperor Pachacuti's Spanish guards",
    "Local Quechua people, who kept it secret"
   ],
   "ok": 3,
   "feed": "Local Quechua people continued to know of the site but kept it secret from outside authorities."
  }
 ],
 "history/the-hidden-world-beneath-the-pyramid-of-the-sun": [
  {
   "q": "What did archaeologists find beneath the Pyramid of the Sun?",
   "opts": [
    "A natural cave with an inscription explaining it",
    "An approximately 103-meter tunnel leading toward a four-lobed chamber",
    "A treasure chamber built by the Aztecs",
    "A second pyramid of the same size"
   ],
   "ok": 1,
   "feed": "A subterranean passage extends for approximately 103 meters beneath the pyramid, with a distinctive four-lobed chamber."
  },
  {
   "q": "Why is the chamber's exact meaning still uncertain?",
   "opts": [
    "No one has entered the tunnel",
    "The chamber was built in the twentieth century",
    "INAH has forbidden all research there",
    "No surviving inscription explains it in the builders' own words"
   ],
   "ok": 3,
   "feed": "There is no surviving inscription beneath the pyramid telling us, in the builders' own words, what the chamber represented."
  },
  {
   "q": "What did Rebecca Sload argue about the radiocarbon dates?",
   "opts": [
    "They might reflect later ritual activity or modification, not the pyramid's first construction",
    "They prove the Aztecs built the pyramid",
    "They show the tunnel is a natural cave",
    "They date the pyramid to the first century BCE with certainty"
   ],
   "ok": 0,
   "feed": "Sload argued the dates could reflect ritual activity, cave use, termination, or modification rather than initial construction."
  }
 ],
 "history/the-lost-library-of-alexandria": [
  {
   "q": "What happened to books found on ships arriving in Alexandria's harbor?",
   "opts": [
    "They were burned to protect local scholars",
    "They were returned untouched to their owners",
    "Originals often stayed in the Library while copies were returned",
    "They were sent to the Mouseion's temples as offerings"
   ],
   "ok": 2,
   "feed": "Books from arriving ships were copied, and often the copies were returned while the originals stayed in the collection."
  },
  {
   "q": "Which scholar calculated the circumference of the Earth at Alexandria?",
   "opts": [
    "Eratosthenes",
    "Euclid",
    "Hipparchus",
    "Archimedes"
   ],
   "ok": 0,
   "feed": "Eratosthenes calculated the circumference of the Earth with remarkable accuracy."
  },
  {
   "q": "How does the article describe the Library's destruction?",
   "opts": [
    "It vanished in one known fire in 48 BCE",
    "It may have declined gradually through fires, wars, and neglect",
    "It was deliberately buried intact beneath Alexandria",
    "It was moved whole to another city"
   ],
   "ok": 1,
   "feed": "The Library may have been destroyed gradually over centuries through fires, wars, and neglect."
  }
 ],
 "history/the-real-story-of-the-spartans": [
  {
   "q": "At what age did Spartan boys enter the agoge, the state-sponsored training system?",
   "opts": [
    "Five years old",
    "Seven years old",
    "Twelve years old",
    "Sixteen years old"
   ],
   "ok": 1,
   "feed": "Spartan boys began military training at age seven, entering the agoge and being raised communally."
  },
  {
   "q": "How was Sparta governed, according to the article?",
   "opts": [
    "By a single king with absolute power",
    "By an elected assembly with no kings",
    "By two kings, a council of elders, and elected officials",
    "By priests chosen from the military"
   ],
   "ok": 2,
   "feed": "Sparta had two kings plus the gerousia, a council of elders, and ephors, or overseers, providing checks and balances."
  },
  {
   "q": "Which freedom did Spartan women have that was unusual in ancient Greece?",
   "opts": [
    "They could own property and run businesses",
    "They could serve as soldiers in the phalanx",
    "They could vote to choose both kings",
    "They could lead Sparta's armies in battle"
   ],
   "ok": 0,
   "feed": "Spartan women could own property, run businesses, manage estates, and were educated in reading, writing, and athletics."
  }
 ],
 "mysteries/bermuda-triangle-myth-or-reality": [
  {
   "q": "Who first used the name \"Bermuda Triangle,\" and when?",
   "opts": [
    "The U.S. Navy, in 1945",
    "Lloyd's of London, in 1950",
    "Vincent Gaddis, in 1964",
    "The U.S. Coast Guard, in 1970"
   ],
   "ok": 2,
   "feed": "The name was first used by Vincent Gaddis in 1964 in an article for Argosy magazine."
  },
  {
   "q": "What does the article say about insurance for ships crossing the area?",
   "opts": [
    "Insurers such as Lloyd's of London do not charge higher premiums there",
    "Ships must buy special Bermuda Triangle coverage",
    "Premiums there are double those of other ocean routes",
    "Most insurers refuse to cover ships in the area"
   ],
   "ok": 0,
   "feed": "Insurance companies, including Lloyd's of London, do not charge higher premiums for ships passing through the Bermuda Triangle."
  },
  {
   "q": "Which strong ocean current runs through the region and can rapidly change conditions?",
   "opts": [
    "The Labrador Current",
    "The Canary Current",
    "The Humboldt Current",
    "The Gulf Stream"
   ],
   "ok": 3,
   "feed": "The Gulf Stream is a strong current in the area that can cause rapid changes in weather and sea conditions."
  }
 ],
 "mysteries/easter-island-moai-mystery": [
  {
   "q": "What shape helped the moai stay upright while being moved?",
   "opts": [
    "A flat back like a sled",
    "A protruding belly that created the right center of gravity",
    "Wheels carved into the base",
    "A hollow center filled with water"
   ],
   "ok": 1,
   "feed": "Moai abandoned along the paths were carved with a protruding belly, creating the perfect center of gravity to keep them standing upright."
  },
  {
   "q": "How many people did it take to \"walk\" a statue with ropes, in the experiment described?",
   "opts": [
    "About 200 people",
    "About 100 people",
    "About 50 people",
    "Just 18 people"
   ],
   "ok": 3,
   "feed": "Teams of just 18 people, holding ropes in three different directions, rocked the statue from side to side so it swiveled forward."
  },
  {
   "q": "How did the Rapa Nui people enrich the island's poor soil to grow sweet potatoes?",
   "opts": [
    "With crushed volcanic rock",
    "With imported fertilizer from other islands",
    "With ash from burning all the island's trees",
    "With seaweed collected from the shore"
   ],
   "ok": 0,
   "feed": "They fertilized the island's poor soil with crushed volcanic rock to grow sweet potatoes."
  }
 ],
 "mysteries/the-wow-signal-mystery": [
  {
   "q": "Why did the signal last exactly 72 seconds?",
   "opts": [
    "The transmitter shut down after 72 seconds",
    "A passing comet blocked it after 72 seconds",
    "That was the longest the telescope could observe that patch of sky before Earth's rotation moved it away",
    "The recording equipment ran out of paper"
   ],
   "ok": 2,
   "feed": "Seventy-two seconds was the maximum time the Big Ear telescope could observe that sector before Earth's rotation moved it away."
  },
  {
   "q": "At what frequency was the signal received, and why is it special?",
   "opts": [
    "1,420 megahertz, the emission frequency of neutral hydrogen",
    "142 megahertz, the frequency of ocean tides",
    "14,200 megahertz, used by military radar",
    "420 megahertz, reserved for weather satellites"
   ],
   "ok": 0,
   "feed": "The signal registered at 1,420 megahertz, the emission frequency of neutral hydrogen, considered a logical \"watering hole\" for broadcasts."
  },
  {
   "q": "Which natural explanation involving comets has been proposed for the signal?",
   "opts": [
    "A comet crashed into the telescope's antenna",
    "Passing comets surrounded by vast hydrogen clouds emitted the frequency",
    "A comet reflected a television broadcast back to Earth",
    "Comet dust created static in the printout"
   ],
   "ok": 1,
   "feed": "Recent research suggested a pair of passing comets surrounded by vast hydrogen clouds could have emitted the frequency."
  }
 ],
 "nature/bizarre-animal-facts": [
  {
   "q": "How does the wood frog protect its cells when much of its body water freezes?",
   "opts": [
    "It burrows into warm mud all winter",
    "It floods its bloodstream with natural glucose antifreeze",
    "It grows a thick layer of ice-proof fur",
    "It keeps its heart beating twice as fast"
   ],
   "ok": 1,
   "feed": "The wood frog survives up to 65% of its body water freezing by flooding its bloodstream with natural glucose antifreeze."
  },
  {
   "q": "Why is an octopus's blood bright blue?",
   "opts": [
    "It contains no oxygen at all",
    "It is colored by blue algae in its diet",
    "Its three hearts dye the blood as they pump",
    "It relies on copper-rich hemocyanin rather than iron to carry oxygen"
   ],
   "ok": 3,
   "feed": "Octopus blood appears bright blue because it uses copper-rich hemocyanin, rather than iron, to transport oxygen."
  },
  {
   "q": "How long can a three-toed sloth hold its breath underwater?",
   "opts": [
    "Up to 40 minutes",
    "Up to 4 minutes",
    "Up to 10 minutes",
    "Up to 2 hours"
   ],
   "ok": 0,
   "feed": "By slowing its metabolism and shutting down nonessential organ activity, a sloth can hold its breath underwater for up to 40 minutes."
  }
 ],
 "nature/immortal-jellyfish-turritopsis": [
  {
   "q": "What does an adult Turritopsis do when it is injured, starving, or old?",
   "opts": [
    "It lays eggs and dies immediately",
    "It swims to deeper water to hibernate",
    "It shrinks into a blob of tissue and transforms back into a baby polyp",
    "It splits into two adult jellyfish"
   ],
   "ok": 2,
   "feed": "The adult pulls in its tentacles, shrinks into a tiny blob, drops to the ocean floor, and transforms back into a baby polyp."
  },
  {
   "q": "What is cellular transdifferentiation, as described in the article?",
   "opts": [
    "Cells erasing their identity and taking on entirely new jobs",
    "Cells dividing faster than they die",
    "Cells freezing until conditions improve",
    "Cells absorbing DNA from other species"
   ],
   "ok": 0,
   "feed": "Through transdifferentiation, a muscle cell can rewrite its DNA expression, become a blank stem cell, and then turn into a nerve or egg cell."
  },
  {
   "q": "In what way is the jellyfish not truly invincible?",
   "opts": [
    "It dies of old age after a few years",
    "It can still be eaten by predators or succumb to disease",
    "It can only reset its life cycle once",
    "It cannot survive outside a laboratory"
   ],
   "ok": 1,
   "feed": "It never dies of old age, but a sea turtle or larger fish can eat it, and it can succumb to oceanic diseases."
  }
 ],
 "nature/tardigrades-nature-survivors": [
  {
   "q": "What happens to a tardigrade's metabolism in its dormant \"tun\" state?",
   "opts": [
    "It drops to less than 0.1% of normal levels",
    "It speeds up to repair its body",
    "It stays exactly the same as usual",
    "It stops only during daylight"
   ],
   "ok": 0,
   "feed": "In the tun state, after expelling almost all its water, the tardigrade's metabolism drops to less than 0.1% of normal levels."
  },
  {
   "q": "How does the protein Dsup protect tardigrades?",
   "opts": [
    "It forms a hard shell around the body",
    "It stores extra water in their legs",
    "It binds to their DNA and shields it from radiation and harmful chemicals",
    "It lets them breathe in the vacuum of space"
   ],
   "ok": 2,
   "feed": "Dsup, the damage suppression protein, binds to the tardigrade's DNA and shields it from DNA-destroying radiation and harmful chemicals."
  },
  {
   "q": "How long have tardigrades been surviving Earth's extremes, according to the article?",
   "opts": [
    "They appeared after the last ice age",
    "They have survived all five mass extinction events over 500 million years",
    "They evolved about 10 million years ago",
    "They have survived two mass extinctions in 50 million years"
   ],
   "ok": 1,
   "feed": "Tardigrades have survived all five of Earth's mass extinction events over the last 500 million years."
  }
 ],
 "nature/zombie-ants-fungus": [
  {
   "q": "According to the article, how does the fungus take control of the ant?",
   "opts": [
    "It destroys the ant's brain and replaces it",
    "It surrounds and penetrates the ant's muscle fibers, cutting off the brain's connection to them",
    "It blocks the ant's eyes so it cannot find its colony",
    "It grows inside the ant's jaw only"
   ],
   "ok": 1,
   "feed": "Penn State imaging showed the fungus creates a 3D network around the muscle fibers rather than attacking the brain."
  },
  {
   "q": "Where and when does the infected ant perform the \"death grip\"?",
   "opts": [
    "On the forest floor at dawn",
    "At the top of the tallest tree at midnight",
    "Inside its colony, whenever it returns",
    "About 25 centimeters up a plant stem, precisely at solar noon"
   ],
   "ok": 3,
   "feed": "The ant climbs about 25 centimeters up a stem and bites a leaf vein precisely at solar noon."
  },
  {
   "q": "What ecological role does the article say this parasite plays?",
   "opts": [
    "It prevents any single ant species from dominating the rainforest",
    "It helps ants find food more efficiently",
    "It fertilizes plants so they grow taller",
    "It protects colonies from other fungi"
   ],
   "ok": 0,
   "feed": "The fungus helps maintain balance by preventing any single ant species from dominating the ecosystem."
  }
 ],
 "science/fish-with-no-red-blood": [
  {
   "q": "How much oxygen can icefish blood carry compared with comparable red-blooded Antarctic fish?",
   "opts": [
    "About half as much",
    "Roughly the same amount",
    "Less than 10% as much",
    "Twice as much"
   ],
   "ok": 2,
   "feed": "Icefish blood's oxygen-carrying capacity can be less than 10% of that of comparable red-blooded Antarctic fish."
  },
  {
   "q": "How do icefish mainly compensate for carrying so little oxygen in each unit of blood?",
   "opts": [
    "They stop needing oxygen altogether",
    "They move much more blood, helped by unusually large hearts and wide vessels",
    "They store oxygen in their bones for winter",
    "They breathe air at the surface"
   ],
   "ok": 1,
   "feed": "Icefish compensate by moving much more blood through large hearts, high blood flow, large blood volumes, and wide vessels."
  },
  {
   "q": "What did the 2025 genomic study cited in the article find about hemoglobin loss?",
   "opts": [
    "The two major hemoglobin gene clusters were lost independently through different mechanisms",
    "Icefish never had hemoglobin genes",
    "Both hemoglobin clusters were lost in one single event",
    "Hemoglobin genes moved into the heart"
   ],
   "ok": 0,
   "feed": "The 2025 study found the two major hemoglobin clusters were lost independently through different genomic mechanisms."
  }
 ],
 "science/what-would-happen-if-you-walked-on-the-moon": [
  {
   "q": "If you weigh 70 kg on Earth, about how heavy would you feel on the Moon, according to the article?",
   "opts": [
    "About 35 kg",
    "About 11.5 kg",
    "About 70 kg, the same",
    "About 6 kg"
   ],
   "ok": 1,
   "feed": "The Moon's gravity is one-sixth of Earth's, so 70 kg on Earth would feel like about 11.5 kg there."
  },
  {
   "q": "What did Apollo astronauts report lunar dust smelled like?",
   "opts": [
    "Sea salt",
    "Burnt sugar",
    "Gunpowder",
    "Fresh rain"
   ],
   "ok": 2,
   "feed": "Apollo astronauts reported that lunar dust smelled like gunpowder after they removed their helmets."
  },
  {
   "q": "What temperature range does the article give for the Moon's equatorial regions?",
   "opts": [
    "From -50°C at night to 50°C during the day",
    "From 0°C at night to 100°C during the day",
    "It stays near -20°C all the time",
    "From -173°C at night to 127°C during the day"
   ],
   "ok": 3,
   "feed": "Without an atmosphere to regulate temperature, the Moon can swing from -173°C at night to 127°C during the day."
  }
 ],
 "science/why-earth-is-the-only-known-planet-with-life": [
  {
   "q": "Why is Earth's distance from the Sun called the \"Goldilocks zone\" in the article?",
   "opts": [
    "It is just right for liquid water to exist on the surface",
    "It keeps Earth at exactly the same temperature all year",
    "It is where gold-colored clouds form",
    "It protects Earth from all radiation"
   ],
   "ok": 0,
   "feed": "Earth is not too hot and not too cold, so liquid water can exist on its surface."
  },
  {
   "q": "What does Earth's magnetosphere do, according to the article?",
   "opts": [
    "It creates the greenhouse effect",
    "It deflects charged particles from the Sun known as the solar wind",
    "It keeps the oceans from freezing",
    "It produces nitrogen and oxygen"
   ],
   "ok": 1,
   "feed": "The magnetic shield deflects the solar wind and helps protect Earth's atmosphere from being stripped away."
  },
  {
   "q": "Why does the article mention Venus as a contrast to Earth?",
   "opts": [
    "Venus has no atmosphere at all",
    "Venus is too far from the Sun for liquid water",
    "A runaway greenhouse effect has made Venus's surface hot enough to melt lead",
    "Venus lost its magnetic field last year"
   ],
   "ok": 2,
   "feed": "Venus has a runaway greenhouse effect that made its surface hot enough to melt lead."
  }
 ],
 "technology/crispr-the-gene-revolution": [
  {
   "q": "Where did CRISPR technology originally come from, according to the article?",
   "opts": [
    "A defense mechanism in bacteria that cuts invading virus DNA",
    "A computer program that simulates DNA",
    "A plant that repairs its own leaves",
    "A medical device invented for surgery"
   ],
   "ok": 0,
   "feed": "CRISPR was adapted from bacteria, which use RNA to recognize and cut up the DNA of invading viruses."
  },
  {
   "q": "What did Jennifer Doudna and Emmanuelle Charpentier show in 2012?",
   "opts": [
    "That CRISPR only works in bacteria",
    "That CRISPR could be programmed to cut a chosen DNA sequence",
    "That genes cannot be edited safely",
    "That viruses use CRISPR to attack humans"
   ],
   "ok": 1,
   "feed": "In 2012 they showed CRISPR could be programmed to cut a chosen DNA sequence, work that earned the 2020 Nobel Prize in Chemistry."
  },
  {
   "q": "How does the article say CRISPR crops can differ from traditional genetic modification?",
   "opts": [
    "They need no water to grow",
    "They always contain foreign DNA",
    "Some can be made with precise changes without foreign DNA remaining",
    "They cannot be eaten by people"
   ],
   "ok": 2,
   "feed": "Unlike traditional genetic modification, CRISPR can make precise changes without introducing foreign DNA."
  }
 ],
 "technology/dna-data-storage": [
  {
   "q": "In the article's example, how is the binary code \"001101\" written in DNA letters?",
   "opts": [
    "A-T-C",
    "C-G-T",
    "T-A-G",
    "G-C-A"
   ],
   "ok": 0,
   "feed": "Using 00=A, 11=T, and 01=C, the code 001101 becomes A-T-C."
  },
  {
   "q": "About how much data can a single gram of DNA store, according to the article?",
   "opts": [
    "About 215 gigabytes",
    "About 215 thousand gigabytes",
    "About 215 million gigabytes",
    "About 2.5 quintillion gigabytes"
   ],
   "ok": 2,
   "feed": "A single gram of DNA can store about 215 million gigabytes of data."
  },
  {
   "q": "Why is DNA storage currently aimed mainly at archival data?",
   "opts": [
    "DNA can only store text, not movies",
    "Synthesizing and sequencing DNA is still slow and expensive",
    "DNA data disappears after a few days",
    "Computers cannot read DNA at all"
   ],
   "ok": 1,
   "feed": "Writing and reading DNA is currently slow and expensive, so it is being developed for data kept safe for hundreds of years."
  }
 ],
 "technology/living-brain-biocomputers": [
  {
   "q": "What was DishBrain made of, according to the article?",
   "opts": [
    "About 800,000 living brain cells on a silicon chip with microelectrodes",
    "A robot brain made only of silicon",
    "Brain cells frozen inside a computer",
    "A chip that copies a whole human brain"
   ],
   "ok": 0,
   "feed": "DishBrain placed approximately 800,000 living brain cells, derived from human stem cells, onto a chip with thousands of microelectrodes."
  },
  {
   "q": "How did researchers reward and punish the cells while they played Pong?",
   "opts": [
    "Food when they hit the ball, darkness when they missed",
    "A predictable electrical frequency for a hit, chaotic random noise for a miss",
    "Music for a hit, silence for a miss",
    "Nothing; the cells received no feedback"
   ],
   "ok": 1,
   "feed": "Hits brought a clear, predictable frequency, while misses brought chaotic electrical noise the neurons worked to avoid."
  },
  {
   "q": "How much power does the article say the human brain operates on?",
   "opts": [
    "Megawatts, like AI supercomputers",
    "About 2,000 watts",
    "It uses no power at all",
    "About 20 watts"
   ],
   "ok": 3,
   "feed": "The human brain operates on just 20 watts, while modern AI supercomputers require megawatts."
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
            '<span class="aq-ring-label"><b id="aqScore">0/3</b></span></div></div>' +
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
                feedback.textContent = '\u2705 ' + item.feed;
            } else {
                botoes[n].classList.add('wrong');
                botoes[item.ok].classList.add('correct');
                feedback.textContent = 'Almost! ' + item.feed;
            }
            proximo.textContent = idx < QUIZ.length - 1 ? 'Next \u2192' : 'Result \u2192';
            proximo.style.visibility = 'visible';
        }
        function resultado() {
            pergunta.textContent = certos === QUIZ.length ? 'Maximum curiosity! \uD83C\uDFC6' : 'Good dive!';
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
