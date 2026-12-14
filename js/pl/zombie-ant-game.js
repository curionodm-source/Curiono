(function () {
    var canvas = document.getElementById('zombieAntGame');
    var ctx = canvas.getContext('2d');
    if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    var W = 800, H = 560;
    var PLAY = { x: 18, y: 66, w: W - 36, h: H - 84 };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var canvasScale = 1;
    function fit() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        canvasScale = canvas.clientWidth ? canvas.clientWidth / W : 1;
    }
    function syncViewport() {
        try {
            if (window.visualViewport) {
                document.documentElement.style.setProperty('--vv-h', window.visualViewport.height + 'px');
                document.documentElement.style.setProperty('--vv-top', window.visualViewport.offsetTop + 'px');
            }
        } catch (e) {}
        if (typeof touchUISignature !== 'undefined') touchUISignature = '';
    }
    syncViewport();
    fit();
    window.addEventListener('resize', function () { syncViewport(); fit(); });
    try {
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', syncViewport);
            window.visualViewport.addEventListener('scroll', syncViewport);
        }
    } catch (e) {}

    // types: wanderer (patrols) | patroller | chaser | guardian | infected
    // Each level introduces one main idea instead of only adding more enemies.
    var LEVELS = [
        { name: 'Pierwsze kroki',       food: 4,  zones: 1, zr: 58, zspeed: 0,  time: 55,  types: [], obstacles: 0, covers: 0, vegetation: 0, fungus: 0 },
        { name: 'Słodki szlak',   food: 5,  zones: 2, zr: 68, zspeed: 34, time: 68,  types: ['wanderer'], obstacles: 0, covers: 0, vegetation: 0, fungus: 0 },
        { name: 'Pole zarodników',       food: 6,  zones: 3, zr: 82, zspeed: 40, time: 80,  types: ['patroller'], obstacles: 0, covers: 0, vegetation: 0, fungus: 0 },
        { name: 'Spróchniała kłoda',    food: 6,  zones: 4, zr: 82, zspeed: 42, time: 88,  types: ['patroller', 'wanderer'], obstacles: 3, covers: 0, vegetation: 0, fungus: 0 },
        { name: 'Patrol zombie',     food: 7,  zones: 4, zr: 86, zspeed: 55, time: 96,  types: ['chaser', 'patroller'], obstacles: 3, covers: 0, vegetation: 0, fungus: 0 },
        { name: 'Wąskie ścieżki',      food: 7,  zones: 4, zr: 86, zspeed: 53, time: 102, types: ['guardian', 'patroller', 'chaser'], obstacles: 4, covers: 2, vegetation: 1, fungus: 0 },
        { name: 'Ogród grzybów', food: 8,  zones: 5, zr: 80, zspeed: 57, time: 114, types: ['infected', 'chaser', 'guardian'], obstacles: 3, covers: 2, vegetation: 1, fungus: 1 },
        { name: 'Nocne zbieranie',      food: 8,  zones: 5, zr: 78, zspeed: 61, time: 118, types: ['guardian', 'patroller', 'chaser', 'infected'], obstacles: 4, covers: 2, vegetation: 1, fungus: 1 },
        { name: 'Zainfekowane serce',food: 9,  zones: 6, zr: 72, zspeed: 66, time: 130, types: ['chaser', 'chaser', 'infected', 'patroller'], obstacles: 4, covers: 2, vegetation: 2, fungus: 1, smart: 1 },
        { name: 'Ostatnie zbiory',  food: 10, zones: 6, zr: 70, zspeed: 70, time: 144, types: ['guardian', 'chaser', 'infected', 'patroller'], obstacles: 4, covers: 2, vegetation: 2, fungus: 1, smart: 1, boss: true }
    ];
    var state = 'menu';
    var level = 1, score = 0, hearts = 3, timeLeft = 0, bannerT = 0, elapsed = 0;
    var player, foods, zones, zombies, particles, floaters, bgCanvas;
    var bgLevel = 1;
    var IMG = {};
    var SPRITES = {};
    function makeSprite(k) {
        if (SPRITES[k] || !imgReady(k)) return;
        try {
            var im = IMG[k];
            var maxSide = k === 'queen' ? 512 : 384;
            var scale = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight));
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(im.naturalWidth * scale));
            c.height = Math.max(1, Math.round(im.naturalHeight * scale));
            var g = c.getContext('2d');
            g.drawImage(im, 0, 0, c.width, c.height);
            var box = { x: 0, y: 0, w: c.width, h: c.height };
            try {
                var data = g.getImageData(0, 0, c.width, c.height).data;
                var minX = c.width, minY = c.height, maxX = -1, maxY = -1;
                for (var yy = 0; yy < c.height; yy++) {
                    for (var xx = 0; xx < c.width; xx++) {
                        if (data[(yy * c.width + xx) * 4 + 3] > 12) {
                            if (xx < minX) minX = xx;
                            if (yy < minY) minY = yy;
                            if (xx > maxX) maxX = xx;
                            if (yy > maxY) maxY = yy;
                        }
                    }
                }
                if (maxX >= minX && maxY >= minY) box = { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
            } catch (e) {}
            SPRITES[k] = { canvas: c, x: box.x, y: box.y, w: box.w, h: box.h, iw: c.width, ih: c.height };
        } catch (e) {}
    }
    // Segura a primeira tela até as imagens realistas carregarem, para nunca
    // piscar os desenhos antigos de reserva. Erro ou demora longa libera o jogo.
    var assetsTotal = 0, assetsSettled = 0, assetsReady = false, assetsStart = Date.now();
    (function loadImages() {
        var files = {
            lina: '/images/game/lina.svg', zombie: '/images/game/zombie.svg', queen: '/images/game/queen.svg',
            berry: '/images/game/berry.svg', crumb: '/images/game/crumb.svg', fruit: '/images/game/fruit.svg',
            honey: '/images/game/honey.svg', mushroom: '/images/game/mushroom.svg', aphid: '/images/game/aphid.svg',
            sugar: '/images/game/sugar.svg', leaf: '/images/game/leaf.svg', crystal: '/images/game/crystal.svg',
            flower: '/images/game/flower.svg', water: '/images/game/water.svg', log: '/images/game/log.svg',
            rock: '/images/game/rock.svg', nest: '/images/game/nest.svg', fungus: '/images/game/fungus.svg',
            floor: '/images/game/floor.svg'
        };
        assetsTotal = Object.keys(files).length;
        function assetSettled() {
            assetsSettled++;
            if (assetsSettled >= assetsTotal) assetsReady = true;
        }
        Object.keys(files).forEach(function (k) {
            var im = new Image();
            im.onload = function () { if (['lina', 'zombie', 'queen', 'fungus'].indexOf(k) >= 0) makeSprite(k); if (k === 'floor' && bgCanvas) renderBackground(bgLevel); assetSettled(); };
            im.onerror = assetSettled;
            im.src = files[k];
            IMG[k] = im;
        });
    })();
    function imgReady(k) { var im = IMG[k]; return im && im.complete && im.naturalWidth > 0; }
    function drawImgFit(k, cx, cy, maxW, maxH) {
        var im = IMG[k];
        var sprite = SPRITES[k];
        if (sprite) {
            var ss = Math.min(maxW / sprite.iw, maxH / sprite.ih);
            var sw = sprite.iw * ss, sh = sprite.ih * ss;
            ctx.drawImage(sprite.canvas, sprite.x, sprite.y, sprite.w, sprite.h,
                cx - sw / 2 + sprite.x * ss, cy - sh / 2 + sprite.y * ss,
                sprite.w * ss, sprite.h * ss);
            return { w: sw, h: sh };
        }
        var s = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight);
        var w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
        return { w: w, h: h };
    }
    var shake = 0, hurtFlash = 0, muted = false, startleT = 0;
    var items = [], queen = null, rings = [];
    var sprintT = 0, sprintCd = 0, damageTaken = false, lastStars = 0;
    var combo = 0, comboT = 0, levelT = 0;
    var scoreAtLevelStart = 0, levelTimeTotal = 55, countdownT = 0, freezeT = 0, saveT = 0, runStartLevel = 1;
    var carrying = null, obstacles = [], covers = [], patches = [], pulses = [], queenPhase = 1, deathCause = '';
    var speedT = 0, exposure = 0, hidden = false, coverEnergy = 1, coverRestT = 0, dangerLevel = 0, completingT = 0;
    var objectiveKinds = [], objectiveTotals = {}, objectiveDone = {}, ambientT = 0;
    var nest = { x: PLAY.x + 54, y: PLAY.y + PLAY.h / 2 };
    var FOOD_INFO = {
        crumb: { points: 20, speed: 1, label: 'Okruch' },
        berry: { points: 30, speed: 0.96, label: 'Jagoda' },
        honey: { points: 50, speed: 0.9, label: 'Kropla miodu' },
        mushroom: { points: 45, speed: 0.93, label: 'Grzyb' },
        aphid: { points: 60, speed: 0.85, label: 'Mszyca' },
        sugar: { points: 35, speed: 0.95, label: 'Kryształki cukru' },
        fruit: { points: 70, speed: 0.78, label: 'Ciężki owoc' }
    };
    var FACTS = [
        'Prawdziwe mrówki zombie są infekowane przez grzyby Ophiocordyceps.',
        'Grzyb potrafi skierować mrówkę na liść, zanim umrze.',
        'Zainfekowane mrówki często wgryzają się w żyłkę liścia i tam zostają.',
        'Później z mrówki może wyrosnąć trzonek grzyba i uwolnić zarodniki.',
        'Zdrowe współmieszkanki mogą wynosić zainfekowane mrówki z kolonii.',
        'Mrówki używają śladów zapachowych, aby prowadzić współmieszkanki do jedzenia.',
        'Niektóre mrówki potrafią nieść wielokrotność własnej masy ciała.',
        'Grzyby leśne pomagają przetwarzać martwe drewno i liście.',
        'Zarodniki podróżują w powietrzu, wodzie i przez kontakt z powierzchniami.',
        'Prawdziwy grzyb nie kontroluje mózgu mrówki jak lalkarz.'
    ];
    var bestTimes = {};
    try { bestTimes = JSON.parse(localStorage.getItem('forager-best-times') || '{}'); } catch (e) { bestTimes = {}; }
    function track(name, params) {
        try {
            if (window.dataLayer) {
                var payload = { event: name };
                Object.assign(payload, params || {});
                window.dataLayer.push(payload);
            } else if (window.gtag) {
                window.gtag('event', name, params || {});
            }
        } catch (e) {}
    }
    function deliveredCount() { return foods ? foods.filter(function (f) { return f.taken; }).length : 0; }
    var stars = {};
    try { stars = JSON.parse(localStorage.getItem('forager-stars') || '{}'); } catch (e) { stars = {}; }
    var settings = { sound: true, difficulty: 'normal', calm: false, lefty: false };
    try { settings = Object.assign(settings, JSON.parse(localStorage.getItem('forager-settings') || '{}')); } catch (e) {}
    if (['easy', 'normal', 'hard'].indexOf(settings.difficulty) < 0) settings.difficulty = 'normal';
    settings.sound = !!settings.sound; settings.calm = !!settings.calm; settings.lefty = !!settings.lefty;
    if (!stars || typeof stars !== 'object') stars = {};
    Object.keys(stars).forEach(function (k) {
        var n = parseInt(k, 10);
        if (!(n >= 1 && n <= 10)) { delete stars[k]; return; }
        stars[k] = Math.max(0, Math.min(3, Math.floor(+stars[k] || 0)));
    });
    muted = !settings.sound;
    if (settings.calm) reduced = true;
    var DIFF = {
        easy:   { z: 0.78, t: 1.25, label: 'Łatwy' },
        normal: { z: 1,    t: 1,    label: 'Normalny' },
        hard:   { z: 1.22, t: 0.9,  label: 'Trudny' }
    };
    var stats = { food: 0, items: 0, sprints: 0, playTime: 0, completed: 0 };
    try { stats = Object.assign(stats, JSON.parse(localStorage.getItem('forager-stats') || '{}')); } catch (e) {}
    ['food', 'items', 'sprints', 'playTime', 'completed'].forEach(function (k) {
        stats[k] = Math.max(0, +stats[k] || 0);
    });
    if (!achievements || typeof achievements !== 'object') achievements = {};
    var achievements = {};
    try { achievements = JSON.parse(localStorage.getItem('forager-achievements') || '{}'); } catch (e) {}
    var toast = null;
    var ACHIEVEMENTS = [
        { id: 'first',    label: '🌱 Pierwsze zbiory — ukończ poziom 1' },
        { id: 'stars10',  label: '⭐ Zbieraczka gwiazdek — zdobądź 10 gwiazdek' },
        { id: 'untouched',label: '✨ Nietknięta — ukończ poziom z 3 gwiazdkami' },
        { id: 'sprinter', label: '⚡ Sprinterka — sprintuj 10 razy' },
        { id: 'treasure', label: '💎 Łowczyni skarbów — zbierz 5 specjalnych przedmiotów' },
        { id: 'queen',    label: '👑 Pogromczyni Królowej — pokonaj Zainfekowaną Królową' }
    ];
    function saveAll() {
        try {
            localStorage.setItem('forager-settings', JSON.stringify(settings));
            localStorage.setItem('forager-stats', JSON.stringify(stats));
            localStorage.setItem('forager-achievements', JSON.stringify(achievements));
        } catch (e) {}
    }
    function unlock(id) {
        if (achievements[id]) return;
        achievements[id] = true;
        var a = ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
        toast = { text: '🏆 ' + (a ? a.label : id), t: 0 };
        sfx('done');
        saveAll();
    }
    function totalStars() {
        var s = 0;
        for (var k in stars) s += stars[k];
        return s;
    }
    var unlocked = 1, best = 0;
    try {
        unlocked = Math.min(Math.max(+localStorage.getItem('forager-unlocked') || 1, 1), 10);
        best = +localStorage.getItem('forager-best') || 0;
    } catch (e) {}

    var audioCtx = null;
    function tone(freq, dur, type, vol) {
        if (muted) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            var o = audioCtx.createOscillator(), g = audioCtx.createGain();
            o.type = type || 'sine'; o.frequency.value = freq;
            g.gain.setValueAtTime(vol || 0.1, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.16));
            o.connect(g); g.connect(audioCtx.destination);
            o.start(); o.stop(audioCtx.currentTime + (dur || 0.16));
        } catch (e) {}
    }
    var stepSide = 0;
    function stepSound(speedRatio) {
        if (muted) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            stepSide = 1 - stepSide;
            var t = audioCtx.currentTime;
            // terra macia: ruído grave e baixinho, como patinhas na terra
            var dur = 0.09, len = Math.floor(audioCtx.sampleRate * dur);
            var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
            var d = buf.getChannelData(0), last = 0;
            for (var i = 0; i < len; i++) {
                var white = Math.random() * 2 - 1;
                last = last * 0.72 + white * 0.28;
                d[i] = last * Math.sin(Math.PI * i / len);
            }
            var src = audioCtx.createBufferSource(); src.buffer = buf;
            var f = audioCtx.createBiquadFilter(); f.type = 'lowpass';
            f.frequency.value = stepSide ? 520 : 430;
            var g = audioCtx.createGain();
            g.gain.setValueAtTime(0.05 + speedRatio * 0.06, t);
            g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
            src.connect(f); f.connect(g); g.connect(audioCtx.destination); src.start();
            // de vez em quando, uma folhinha seca estala bem baixinho
            if (Math.random() < 0.35) {
                var dur2 = 0.035, len2 = Math.floor(audioCtx.sampleRate * dur2);
                var buf2 = audioCtx.createBuffer(1, len2, audioCtx.sampleRate);
                var d2 = buf2.getChannelData(0);
                for (var j = 0; j < len2; j++)
                    d2[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len2, 2.6);
                var src2 = audioCtx.createBufferSource(); src2.buffer = buf2;
                var f2 = audioCtx.createBiquadFilter(); f2.type = 'bandpass';
                f2.frequency.value = 2600 + Math.random() * 900; f2.Q.value = 0.9;
                var g2 = audioCtx.createGain();
                g2.gain.setValueAtTime(0.02 + speedRatio * 0.025, t + 0.012);
                g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.012 + dur2);
                src2.connect(f2); f2.connect(g2); g2.connect(audioCtx.destination);
                src2.start(t + 0.012);
            }
        } catch (e) {}
    }

    // Música de fundo 100% original, composta e gerada em código para o
    // Zombie Ant (sem samples nem melodias de terceiros): marimba suave,
    // baixo macio e almofada de floresta misteriosa, em loop baixinho.
    var musicOn = false, musicTimer = null, musicStep = 0, musicNext = 0, musicGain = null;
    function musicNote(freq, t, dur, vol, type) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = type || 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        o.connect(g); g.connect(musicGain);
        o.start(t); o.stop(t + dur + 0.05);
    }
    function scheduleMusic() {
        if (!musicOn || !audioCtx) return;
        var spb = 60 / 92 / 2; // colcheias a 92 bpm
        while (musicNext < audioCtx.currentTime + 0.35) {
            var bar = Math.floor(musicStep / 16) % 4;
            var beat = musicStep % 16;
            var roots = [110, 87.31, 130.81, 98];       // A2 F2 C3 G2
            var chords = [[220, 261.63, 329.63], [174.61, 220, 261.63],
                          [196, 261.63, 329.63], [196, 246.94, 293.66]];
            var melody = [440, 0, 523.25, 0, 659.25, 0, 523.25, 587.33,
                          440, 0, 392, 0, 440, 0, 0, 0,
                          349.23, 0, 440, 0, 523.25, 0, 440, 392,
                          349.23, 0, 0, 0, 329.63, 0, 0, 0,
                          392, 0, 523.25, 0, 659.25, 0, 783.99, 659.25,
                          587.33, 0, 523.25, 0, 0, 0, 0, 0,
                          493.88, 0, 587.33, 0, 493.88, 440, 392, 0,
                          440, 0, 0, 0, 0, 0, 0, 0];
            if (beat === 0) {
                musicNote(roots[bar], musicNext, 1.9, 0.16, 'triangle');
                chords[bar].forEach(function (f) { musicNote(f, musicNext, 2.0, 0.028, 'sine'); });
            }
            if (beat === 8) musicNote(roots[bar] * 1.5, musicNext, 1.2, 0.07, 'triangle');
            var m = melody[musicStep % 64];
            if (m) {
                musicNote(m, musicNext, 0.55, 0.11, 'sine');
                musicNote(m * 2, musicNext, 0.22, 0.018, 'sine');
            }
            if (beat % 4 === 2) musicNote(roots[bar] * 4, musicNext, 0.18, 0.012, 'triangle');
            musicStep++;
            musicNext += spb;
        }
        if (musicGain) musicGain.gain.setTargetAtTime(muted ? 0.0001 : 0.9, audioCtx.currentTime, 0.15);
    }
    function startMusic() {
        if (musicOn || muted) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            if (!musicGain) {
                musicGain = audioCtx.createGain();
                musicGain.gain.value = 0.0001;
                var lp = audioCtx.createBiquadFilter();
                lp.type = 'lowpass'; lp.frequency.value = 2400;
                musicGain.connect(lp); lp.connect(audioCtx.destination);
                var delay = audioCtx.createDelay(1); delay.delayTime.value = 0.326;
                var fb = audioCtx.createGain(); fb.gain.value = 0.22;
                var wet = audioCtx.createGain(); wet.gain.value = 0.16;
                musicGain.connect(delay); delay.connect(fb); fb.connect(delay);
                delay.connect(wet); wet.connect(lp);
            }
            musicOn = true;
            musicNext = audioCtx.currentTime + 0.08;
            scheduleMusic();
            musicTimer = setInterval(scheduleMusic, 120);
        } catch (e) {}
    }
    var lastAlertSfx = 0;
    function sfx(name) {
        if (name === 'alert') { var nowA = performance.now(); if (nowA - lastAlertSfx < 900) return; lastAlertSfx = nowA; }
        if (name === 'food') { tone(660, 0.12, 'sine', 0.09); setTimeout(function () { tone(990, 0.16, 'sine', 0.08); }, 70); }
        else if (name === 'hurt') { tone(180, 0.3, 'sawtooth', 0.1); }
        else if (name === 'alert') { tone(880, 0.1, 'square', 0.045); }
        else if (name === 'done') { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.22, 'sine', 0.09); }, i * 110); }); }
        else if (name === 'over') { [392, 330, 262].forEach(function (f, i) { setTimeout(function () { tone(f, 0.3, 'sine', 0.09); }, i * 160); }); }
        else if (name === 'click') { tone(520, 0.07, 'sine', 0.06); }
    }

    function rand(a, b) { return a + Math.random() * (b - a); }
    function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function angleDiff(a, b) {
        var d = a - b;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        return d;
    }
    function rectsOverlap(a, b, pad) {
        pad = pad || 0;
        return a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;
    }
    function circleRectDist2(x, y, o) {
        var cx = clamp(x, o.x, o.x + o.w), cy = clamp(y, o.y, o.y + o.h);
        return dist2(x, y, cx, cy);
    }
    function pointInObstacle(x, y, pad) {
        pad = pad || 0;
        for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i];
            if (x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad) return true;
        }
        return false;
    }
    function coverAt(x, y) {
        for (var i = covers.length - 1; i >= 0; i--) {
            var c = covers[i];
            var nx = (x - c.x) / (c.w / 2), ny = (y - c.y) / (c.h / 2);
            if (nx * nx + ny * ny <= 1) return c;
        }
        return null;
    }
    function pointNearCover(x, y, pad) {
        for (var i = 0; i < covers.length; i++) {
            var c = covers[i];
            var nx = (x - c.x) / (c.w / 2 + pad), ny = (y - c.y) / (c.h / 2 + pad);
            if (nx * nx + ny * ny <= 1) return true;
        }
        return false;
    }
    function segmentHitsRect(x1, y1, x2, y2, o, pad) {
        var minX = o.x - pad, maxX = o.x + o.w + pad, minY = o.y - pad, maxY = o.y + o.h + pad;
        var dx = x2 - x1, dy = y2 - y1, t0 = 0, t1 = 1;
        function clip(pv, qv) {
            if (Math.abs(pv) < 0.00001) return qv >= 0;
            var r = qv / pv;
            if (pv < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
            else { if (r < t0) return false; if (r < t1) t1 = r; }
            return true;
        }
        return clip(-dx, x1 - minX) && clip(dx, maxX - x1) && clip(-dy, y1 - minY) && clip(dy, maxY - y1);
    }
    function hasLineOfSight(x1, y1, x2, y2, pad) {
        for (var i = 0; i < obstacles.length; i++) {
            if (segmentHitsRect(x1, y1, x2, y2, obstacles[i], pad || 0)) return false;
        }
        return true;
    }
    function resolveObstacles(ent, radius) {
        var hit = null;
        for (var pass = 0; pass < 3; pass++) {
            for (var i = 0; i < obstacles.length; i++) {
                var o = obstacles[i];
                var cx = clamp(ent.x, o.x, o.x + o.w);
                var cy = clamp(ent.y, o.y, o.y + o.h);
                var dx = ent.x - cx, dy = ent.y - cy;
                var d2 = dx * dx + dy * dy;
                if (d2 > radius * radius) continue;
                if (d2 > 0.01) {
                    var d = Math.sqrt(d2);
                    ent.x = cx + dx / d * radius;
                    ent.y = cy + dy / d * radius;
                    hit = { x: dx / d, y: dy / d };
                } else {
                    var left = ent.x - o.x, right = o.x + o.w - ent.x;
                    var top = ent.y - o.y, bottom = o.y + o.h - ent.y;
                    var m = Math.min(left, right, top, bottom);
                    if (m === left) { ent.x = o.x - radius; hit = { x: -1, y: 0 }; }
                    else if (m === right) { ent.x = o.x + o.w + radius; hit = { x: 1, y: 0 }; }
                    else if (m === top) { ent.y = o.y - radius; hit = { x: 0, y: -1 }; }
                    else { ent.y = o.y + o.h + radius; hit = { x: 0, y: 1 }; }
                }
            }
            ent.x = clamp(ent.x, PLAY.x + radius, PLAY.x + PLAY.w - radius);
            ent.y = clamp(ent.y, PLAY.y + radius, PLAY.y + PLAY.h - radius);
        }
        return hit;
    }
    // Move in small substeps so fast movement and knockback cannot tunnel
    // through a log, root, or rock between two frames.
    function moveEntity(ent, dx, dy, radius) {
        var dist = Math.sqrt(dx * dx + dy * dy);
        var steps = Math.max(1, Math.ceil(dist / 7));
        var hit = null;
        for (var i = 0; i < steps; i++) {
            ent.x += dx / steps;
            ent.y += dy / steps;
            ent.x = clamp(ent.x, PLAY.x + radius, PLAY.x + PLAY.w - radius);
            ent.y = clamp(ent.y, PLAY.y + radius, PLAY.y + PLAY.h - radius);
            var h = resolveObstacles(ent, radius);
            if (h) hit = h;
        }
        return hit;
    }

    // Small A* grid used only when a zombie/queen cannot see its target.
    // Reused typed arrays keep pathfinding cheap and allocation-light.
    var NAV_CELL = 32;
    var NAV_COLS = Math.ceil(PLAY.w / NAV_CELL), NAV_ROWS = Math.ceil(PLAY.h / NAV_CELL);
    var navG = new Float32Array(NAV_COLS * NAV_ROWS);
    var navFrom = new Int16Array(NAV_COLS * NAV_ROWS);
    var navClosed = new Uint8Array(NAV_COLS * NAV_ROWS);
    function navIndex(x, y) {
        var cx = clamp(Math.floor((x - PLAY.x) / NAV_CELL), 0, NAV_COLS - 1);
        var cy = clamp(Math.floor((y - PLAY.y) / NAV_CELL), 0, NAV_ROWS - 1);
        return cy * NAV_COLS + cx;
    }
    function navPoint(idx, out) {
        out.x = PLAY.x + (idx % NAV_COLS) * NAV_CELL + NAV_CELL / 2;
        out.y = PLAY.y + Math.floor(idx / NAV_COLS) * NAV_CELL + NAV_CELL / 2;
        return out;
    }
    function navBlocked(idx, radius) {
        var x = PLAY.x + (idx % NAV_COLS) * NAV_CELL + NAV_CELL / 2;
        var y = PLAY.y + Math.floor(idx / NAV_COLS) * NAV_CELL + NAV_CELL / 2;
        for (var i = 0; i < obstacles.length; i++) {
            if (circleRectDist2(x, y, obstacles[i]) < radius * radius) return true;
        }
        return false;
    }
    var NAV_DIRS = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    function nearestNavFree(idx, radius) {
        if (!navBlocked(idx, radius)) return idx;
        var cx = idx % NAV_COLS, cy = Math.floor(idx / NAV_COLS);
        for (var ring = 1; ring < 6; ring++) {
            for (var oy = -ring; oy <= ring; oy++) {
                for (var ox = -ring; ox <= ring; ox++) {
                    if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
                    var nx = cx + ox, ny = cy + oy;
                    if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;
                    var ni = ny * NAV_COLS + nx;
                    if (!navBlocked(ni, radius)) return ni;
                }
            }
        }
        return idx;
    }
    function findPath(sx, sy, tx, ty, radius, out) {
        out.length = 0;
        if (hasLineOfSight(sx, sy, tx, ty, Math.min(10, radius * 0.35))) return out;
        var start = nearestNavFree(navIndex(sx, sy), radius);
        var goal = nearestNavFree(navIndex(tx, ty), radius);
        navG.fill(Infinity); navFrom.fill(-1); navClosed.fill(0);
        var open = [start];
        navG[start] = 0;
        var gx = goal % NAV_COLS, gy = Math.floor(goal / NAV_COLS);
        var dirs = NAV_DIRS;
        while (open.length) {
            var bestI = 0, bestF = Infinity;
            for (var oi = 0; oi < open.length; oi++) {
                var idx0 = open[oi];
                var f = navG[idx0] + Math.hypot((idx0 % NAV_COLS) - gx, Math.floor(idx0 / NAV_COLS) - gy);
                if (f < bestF) { bestF = f; bestI = oi; }
            }
            var cur = open.splice(bestI, 1)[0];
            if (cur === goal) break;
            if (navClosed[cur]) continue;
            navClosed[cur] = 1;
            var cx = cur % NAV_COLS, cy = Math.floor(cur / NAV_COLS);
            for (var d = 0; d < dirs.length; d++) {
                var nx = cx + dirs[d][0], ny = cy + dirs[d][1];
                if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;
                var ni = ny * NAV_COLS + nx;
                if (navClosed[ni] || navBlocked(ni, radius)) continue;
                if (dirs[d][0] && dirs[d][1] &&
                    (navBlocked(cy * NAV_COLS + nx, radius) || navBlocked(ny * NAV_COLS + cx, radius))) continue;
                var px = PLAY.x + nx * NAV_CELL + NAV_CELL / 2;
                var py = PLAY.y + ny * NAV_CELL + NAV_CELL / 2;
                var cover = coverAt(px, py);
                var cost = dirs[d][2] * (cover && cover.type === 'vegetation' ? 2.4 : 1);
                for (var zi = 0; zi < zones.length; zi++) {
                    if (dist2(px, py, zones[zi].x, zones[zi].y) < zones[zi].r * zones[zi].r) cost *= 3.2;
                }
                for (var pai = 0; pai < patches.length; pai++) {
                    if (patches[pai].t > 0.7 && dist2(px, py, patches[pai].x, patches[pai].y) < patches[pai].r * patches[pai].r) cost *= 2.2;
                }
                var ng = navG[cur] + cost;
                if (ng < navG[ni]) {
                    navG[ni] = ng;
                    navFrom[ni] = cur;
                    open.push(ni);
                }
            }
        }
        if (navFrom[goal] === -1 && goal !== start) return out;
        var rev = [];
        var at = goal;
        while (at !== -1 && at !== start) { rev.push(at); at = navFrom[at]; }
        for (var i = rev.length - 1; i >= 0; i--) out.push(rev[i]);
        return out;
    }
    var navTmp = { x: 0, y: 0 };
    function pathTarget(ent, tx, ty, radius, dt) {
        ent.repathT = Math.max(0, (ent.repathT || 0) - dt);
        var targetMoved = dist2(tx, ty, ent.pathTx || 0, ent.pathTy || 0) > 52 * 52;
        if (hasLineOfSight(ent.x, ent.y, tx, ty, Math.min(10, radius * 0.35))) {
            if (ent.path) ent.path.length = 0;
            ent.pathTx = tx; ent.pathTy = ty; ent.pathFinal = true;
            navTmp.x = tx; navTmp.y = ty;
            return navTmp;
        }
        if (!ent.path) ent.path = [];
        if (ent.repathT <= 0 || (targetMoved && ent.repathT <= 0.12)) {
            findPath(ent.x, ent.y, tx, ty, radius, ent.path);
            ent.pathI = 0;
            ent.pathTx = tx; ent.pathTy = ty;
            ent.repathT = 0.38 + Math.random() * 0.25;
        }
        while (ent.pathI < ent.path.length) {
            navPoint(ent.path[ent.pathI], navTmp);
            var skip = false;
            if (ent.pathI + 1 < ent.path.length) {
                var nextIdx = ent.path[ent.pathI + 1];
                var nextX = PLAY.x + (nextIdx % NAV_COLS) * NAV_CELL + NAV_CELL / 2;
                var nextY = PLAY.y + Math.floor(nextIdx / NAV_COLS) * NAV_CELL + NAV_CELL / 2;
                skip = hasLineOfSight(ent.x, ent.y, nextX, nextY, 6);
            }
            if (dist2(ent.x, ent.y, navTmp.x, navTmp.y) < 24 * 24 || skip) ent.pathI++;
            else break;
        }
        if (ent.pathI < ent.path.length) {
            navPoint(ent.path[ent.pathI], navTmp);
            ent.pathFinal = false;
            return navTmp;
        }
        ent.pathFinal = true;
        navTmp.x = tx; navTmp.y = ty;
        return navTmp;
    }

    function fallbackObstacles(n) {
        var layouts = {
            4: [{ x: 330, y: 210, w: 170, h: 34, type: 'log' }, { x: 565, y: 350, w: 36, h: 140, type: 'root' }, { x: 285, y: 410, w: 84, h: 48, type: 'rock' }],
            5: [{ x: 285, y: 150, w: 82, h: 48, type: 'rock' }, { x: 500, y: 390, w: 92, h: 50, type: 'rock' }, { x: 420, y: 255, w: 150, h: 30, type: 'root' }],
            6: [{ x: 292, y: 86, w: 34, h: 190, type: 'log' }, { x: 505, y: 300, w: 34, h: 205, type: 'root' }, { x: 370, y: 430, w: 86, h: 48, type: 'rock' }, { x: 610, y: 130, w: 130, h: 32, type: 'log' }],
            7: [{ x: 255, y: 210, w: 76, h: 46, type: 'rock' }, { x: 475, y: 350, w: 84, h: 48, type: 'rock' }, { x: 390, y: 130, w: 150, h: 30, type: 'root' }],
            8: [{ x: 270, y: 365, w: 86, h: 48, type: 'rock' }, { x: 470, y: 175, w: 165, h: 34, type: 'log' }, { x: 585, y: 390, w: 36, h: 125, type: 'root' }, { x: 330, y: 110, w: 130, h: 30, type: 'root' }],
            9: [{ x: 270, y: 252, w: 34, h: 220, type: 'root' }, { x: 520, y: 86, w: 34, h: 205, type: 'log' }, { x: 390, y: 285, w: 78, h: 48, type: 'rock' }, { x: 610, y: 420, w: 130, h: 32, type: 'log' }],
            10: [{ x: 300, y: 118, w: 170, h: 34, type: 'log' }, { x: 330, y: 422, w: 180, h: 34, type: 'root' }, { x: 560, y: 250, w: 84, h: 48, type: 'rock' }, { x: 250, y: 285, w: 34, h: 135, type: 'root' }]
        };
        return (layouts[n] || []).map(function (o) { return Object.assign({ solid: true, seed: Math.random() * 6.28 }, o); });
    }
    function obstacleCandidate(n, i) {
        var types = ['log', 'rock', 'root'];
        var type = types[(n + i) % types.length];
        var vertical = Math.random() < (n === 6 ? 0.55 : 0.34);
        var w, h;
        if (type === 'rock') { w = rand(72, 98); h = rand(44, 58); }
        else if (vertical) { w = rand(30, 38); h = rand(118, n === 6 ? 215 : 175); }
        else { w = rand(125, 190); h = type === 'root' ? rand(24, 32) : rand(30, 38); }
        return {
            x: rand(245, PLAY.x + PLAY.w - w - 42),
            y: rand(PLAY.y + 42, PLAY.y + PLAY.h - h - 42),
            w: w, h: h, type: type, solid: true, seed: rand(0, 6.28)
        };
    }
    function generateObstacles(n, L) {
        if (!L.obstacles) return [];
        for (var attempt = 0; attempt < 45; attempt++) {
            var list = [];
            var guard = 0;
            while (list.length < L.obstacles && guard++ < 260) {
                var o = obstacleCandidate(n, list.length);
                var cx = o.x + o.w / 2, cy = o.y + o.h / 2;
                if (dist2(cx, cy, nest.x, nest.y) < 230 * 230) continue;
                if (cy > PLAY.y + PLAY.h - 125 && (cx < PLAY.x + 190 || cx > PLAY.x + PLAY.w - 190)) continue;
                var ok = true;
                for (var i = 0; i < list.length && ok; i++) if (rectsOverlap(o, list[i], 48)) ok = false;
                if (ok) list.push(o);
            }
            if (list.length < L.obstacles) continue;
            var saved = obstacles;
            obstacles = list;
            var fair = mapIsFair({ x: PLAY.x + 118, y: PLAY.y + PLAY.h / 2 }, [], [nest]);
            obstacles = saved;
            if (fair) return list;
        }
        return fallbackObstacles(n);
    }
    function generateCovers(n, L, zoneList) {
        zoneList = zoneList || [];
        var list = [];
        var wanted = [];
        for (var i = 0; i < L.covers; i++) wanted.push(i % 2 ? 'tunnel' : 'leaf');
        for (var v = 0; v < L.vegetation; v++) wanted.push('vegetation');
        wanted.forEach(function (type, idx) {
            var placed = false;
            for (var attempt = 0; attempt < 150 && !placed; attempt++) {
                var w = type === 'vegetation' ? rand(104, 130) : rand(96, 118);
                var h = type === 'vegetation' ? rand(68, 88) : rand(56, 74);
                var c = {
                    x: rand(PLAY.x + 205, PLAY.x + PLAY.w - 76),
                    y: rand(PLAY.y + 72, PLAY.y + PLAY.h - 72),
                    w: w, h: h, type: type, seed: rand(0, 6.28)
                };
                if (dist2(c.x, c.y, nest.x, nest.y) < 205 * 205) continue;
                if (c.y > PLAY.y + PLAY.h - 118 && (c.x < PLAY.x + 185 || c.x > PLAY.x + PLAY.w - 185)) continue;
                var ok = true;
                obstacles.forEach(function (o) {
                    if (circleRectDist2(c.x, c.y, o) < 48 * 48) ok = false;
                });
                zoneList.forEach(function (zone) {
                    if (dist2(c.x, c.y, zone.x, zone.y) < Math.pow(zone.r + 46, 2)) ok = false;
                });
                list.forEach(function (other) {
                    if (dist2(c.x, c.y, other.x, other.y) < 92 * 92) ok = false;
                });
                if (ok && mapIsFair({ x: PLAY.x + 118, y: PLAY.y + PLAY.h / 2 }, zoneList, [nest, c])) { list.push(c); placed = true; }
            }
            if (!placed) {
                var fallbackCover = null, fallbackScore = -Infinity;
                for (var fy = 112; fy <= 500; fy += 32) {
                    for (var fx = 248; fx <= 716; fx += 34) {
                        var fc = { x: fx, y: fy, w: 108, h: 68, type: type, seed: idx * 1.7 };
                        if (dist2(fx, fy, nest.x, nest.y) < 178 * 178) continue;
                        if (!mapIsFair({ x: PLAY.x + 118, y: PLAY.y + PLAY.h / 2 }, zoneList, [nest, fc])) continue;
                        var clear = 160;
                        list.forEach(function (other) { clear = Math.min(clear, Math.sqrt(dist2(fx, fy, other.x, other.y))); });
                        obstacles.forEach(function (o) { clear = Math.min(clear, Math.sqrt(circleRectDist2(fx, fy, o)) + 24); });
                        zoneList.forEach(function (zone) { clear = Math.min(clear, Math.sqrt(dist2(fx, fy, zone.x, zone.y)) - zone.r + 18); });
                        if (clear > fallbackScore) { fallbackScore = clear; fallbackCover = fc; }
                    }
                }
                list.push(fallbackCover || { x: 285, y: 150, w: 108, h: 68, type: type, seed: idx * 1.7 });
            }
        });
        return list;
    }

    // ---------- validação do mapa (BFS): ninho, alimentos, itens e esconderijos alcançáveis ----------
    function reachableGrid(spawn, zoneList) {
        var cell = 16;
        var cols = Math.ceil(PLAY.w / cell), rows = Math.ceil(PLAY.h / cell);
        function blocked(cx, cy) {
            var x = PLAY.x + cx * cell + cell / 2, y = PLAY.y + cy * cell + cell / 2;
            for (var i = 0; i < zoneList.length; i++) {
                var z = zoneList[i];
                if (dist2(x, y, z.x, z.y) < (z.r + 6) * (z.r + 6)) return true;
            }
            return pointInObstacle(x, y, 22);
        }
        var scx = clamp(Math.floor((spawn.x - PLAY.x) / cell), 0, cols - 1);
        var scy = clamp(Math.floor((spawn.y - PLAY.y) / cell), 0, rows - 1);
        var seen = new Uint8Array(cols * rows);
        if (!blocked(scx, scy)) {
            var queue = [scy * cols + scx];
            seen[queue[0]] = 1;
            for (var head = 0; head < queue.length; head++) {
                var cur = queue[head], cx = cur % cols, cy = Math.floor(cur / cols);
                var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
                for (var d = 0; d < 4; d++) {
                    var nx = cx + dirs[d][0], ny = cy + dirs[d][1];
                    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
                    var ni = ny * cols + nx;
                    if (seen[ni] || blocked(nx, ny)) continue;
                    seen[ni] = 1;
                    queue.push(ni);
                }
            }
        }
        return { seen: seen, cell: cell, cols: cols, rows: rows };
    }
    function gridCanReach(grid, target) {
        var fx = clamp(Math.floor((target.x - PLAY.x) / grid.cell), 0, grid.cols - 1);
        var fy = clamp(Math.floor((target.y - PLAY.y) / grid.cell), 0, grid.rows - 1);
        return !!grid.seen[fy * grid.cols + fx];
    }
    var fairGridCache = null;
    function mapIsFair(spawn, zoneList, targets) {
        var zoneSig = zoneList.length + ':' + zoneList.reduce(function (sum, z) { return sum + z.x + z.y * 3 + z.r * 7; }, 0).toFixed(2);
        var obstacleSig = obstacles.length + ':' + obstacles.reduce(function (sum, o) { return sum + o.x + o.y * 3 + o.w * 5 + o.h * 7; }, 0).toFixed(2);
        var grid;
        if (fairGridCache && fairGridCache.spawnX === spawn.x && fairGridCache.spawnY === spawn.y &&
            fairGridCache.zoneSig === zoneSig && fairGridCache.obstacleSig === obstacleSig) {
            grid = fairGridCache.grid;
        } else {
            grid = reachableGrid(spawn, zoneList);
            fairGridCache = { spawnX: spawn.x, spawnY: spawn.y, zoneSig: zoneSig, obstacleSig: obstacleSig, grid: grid };
        }
        for (var i = 0; i < targets.length; i++) if (!gridCanReach(grid, targets[i])) return false;
        return true;
    }

    function refreshObjectiveCache() {
        objectiveKinds = [];
        objectiveTotals = {};
        objectiveDone = {};
        (foods || []).forEach(function (f) {
            if (!objectiveTotals[f.kind]) { objectiveKinds.push(f.kind); objectiveTotals[f.kind] = 0; objectiveDone[f.kind] = 0; }
            objectiveTotals[f.kind]++;
            if (f.taken) objectiveDone[f.kind]++;
        });
    }
    function validPoint(x, y, zoneList, pad) {
        if (x < PLAY.x + 42 || x > PLAY.x + PLAY.w - 42 || y < PLAY.y + 42 || y > PLAY.y + PLAY.h - 42) return false;
        if (pointInObstacle(x, y, pad || 34) || pointNearCover(x, y, 8)) return false;
        for (var i = 0; i < zoneList.length; i++) {
            if (dist2(x, y, zoneList[i].x, zoneList[i].y) < Math.pow(zoneList[i].r + 34, 2)) return false;
        }
        return true;
    }
    function setupLevel(n) {
        var L = LEVELS[n - 1];
        hearts = 3;
        levelTimeTotal = Math.round(L.time * DIFF[settings.difficulty].t);
        timeLeft = levelTimeTotal;
        sprintT = 0; sprintCd = 0; damageTaken = false;
        combo = 0; comboT = 0; levelT = 0; saveT = 0;
        carrying = null; queenPhase = 1; deathCause = '';
        speedT = 0; exposure = 0; hidden = false; coverEnergy = 1; coverRestT = 0;
        dangerLevel = 0; completingT = 0; shake = 0; hurtFlash = 0; startleT = 0; freezeT = 0;
        patches = []; pulses = []; rings = []; queen = null;
        particles = []; floaters = [];
        clearInputs();
        obstacles = generateObstacles(n, L);
        covers = [];
        player = {
            x: PLAY.x + 118, y: PLAY.y + PLAY.h / 2, vx: 0, vy: 0, kbx: 0, kby: 0,
            angle: 0, phase: 0, inv: 0, moving: false, speed: 0, cover: null, coverWarned: false
        };
        var spawn = { x: player.x, y: player.y };
        var attempt = 0, placed = false;
        var itemPlan = {
            3: ['leaf'], 4: ['crystal'], 5: ['speed'], 6: ['leaf'],
            7: ['flower', 'speed'], 8: ['water', 'leaf'], 9: ['speed', 'crystal'], 10: ['flower', 'leaf']
        };
        var plannedItems = itemPlan[n] || [];
        while (!placed && attempt < 20) {
            attempt++;
            if (attempt > 1) obstacles = generateObstacles(n, L);
            covers = [];
            zones = [];
            var guard = 0;
            while (zones.length < L.zones && guard++ < 520) {
                var zx = rand(PLAY.x + 205, PLAY.x + PLAY.w - 82);
                var zy = rand(PLAY.y + 82, PLAY.y + PLAY.h - 82);
                var zr = L.zr * rand(0.86, 1.08);
                var ok = dist2(zx, zy, spawn.x, spawn.y) > 245 * 245 &&
                    dist2(zx, zy, nest.x, nest.y) > 240 * 240 &&
                    covers.every(function (cover) {
                        return dist2(zx, zy, cover.x, cover.y) > Math.pow(zr + Math.max(cover.w, cover.h) * 0.62, 2);
                    });
                obstacles.forEach(function (o) {
                    if (circleRectDist2(zx, zy, o) < 36 * 36) ok = false;
                });
                for (var i = 0; i < zones.length && ok; i++) {
                    var need = (zr + zones[i].r) * 0.68;
                    if (dist2(zx, zy, zones[i].x, zones[i].y) < need * need) ok = false;
                }
                if (ok) {
                    var zoneCandidate = {
                        x: zx, y: zy, r: zr, rBase: zr, seed: rand(0, 6.28),
                        burstT: rand(4.5, 9), burstPhase: 0
                    };
                    // Reject a zone immediately if it would seal the nest or a hideout.
                    if (mapIsFair(spawn, zones.concat([zoneCandidate]), [nest])) {
                        zones.push(zoneCandidate);
                    }
                }
            }
            if (zones.length < L.zones) continue;
            covers = generateCovers(n, L, zones);
            if (!mapIsFair(spawn, zones, [nest].concat(covers))) continue;
            var reachGrid = reachableGrid(spawn, zones);
            var kinds = ['berry', 'honey', 'crumb', 'mushroom', 'fruit', 'aphid', 'sugar'];
            // Retry only food/items on a good map instead of rebuilding everything.
            for (var objectiveAttempt = 0; objectiveAttempt < 36 && !placed; objectiveAttempt++) {
                foods = [];
                var cand = [];
                for (var ci = 0; ci < 650; ci++) {
                    var fx = rand(PLAY.x + 42, PLAY.x + PLAY.w - 42);
                    var fy = rand(PLAY.y + 42, PLAY.y + PLAY.h - 42);
                    if (dist2(fx, fy, spawn.x, spawn.y) < 125 * 125) continue;
                    if (dist2(fx, fy, nest.x, nest.y) < 170 * 170) continue;
                    if (pointInObstacle(fx, fy, 34) || pointNearCover(fx, fy, 14)) continue;
                    if (!gridCanReach(reachGrid, { x: fx, y: fy })) continue;
                    if (fy > PLAY.y + PLAY.h - 118 && (fx < PLAY.x + 175 || fx > PLAY.x + PLAY.w - 175)) continue;
                    var edge = 1e9, fok = true;
                    for (var z = 0; z < zones.length; z++) {
                        var zd = Math.sqrt(dist2(fx, fy, zones[z].x, zones[z].y)) - zones[z].r;
                        if (zd < 30) { fok = false; break; }
                        if (zd < edge) edge = zd;
                    }
                    if (!fok) continue;
                    var dNest = Math.sqrt(dist2(fx, fy, nest.x, nest.y));
                    var edgeBonus = Math.max(0, 205 - edge) * 0.95;
                    var corner = Math.max(0, fx - (PLAY.x + PLAY.w * 0.55)) * 0.42 +
                        Math.max(0, Math.abs(fy - (PLAY.y + PLAY.h / 2)) - PLAY.h * 0.28) * 0.6;
                    cand.push({ x: fx, y: fy, score: dNest * 0.5 + edgeBonus + corner + rand(0, 150) });
                }
                cand.sort(function (a, b) { return b.score - a.score; });
                [64, 56, 48, 40].forEach(function (spacing) {
                    for (var cj = 0; cj < cand.length && foods.length < L.food; cj++) {
                        var cnd = cand[cj], spaced = true;
                        for (var f = 0; f < foods.length; f++) {
                            if (dist2(cnd.x, cnd.y, foods[f].x, foods[f].y) < spacing * spacing) { spaced = false; break; }
                        }
                        if (spaced) foods.push({ x: cnd.x, y: cnd.y, kind: kinds[foods.length % kinds.length], taken: false, seed: rand(0, 6.28) });
                    }
                });
                items = [];
                guard = 0;
                while (items.length < plannedItems.length && guard++ < 340) {
                    var ix2 = rand(PLAY.x + 52, PLAY.x + PLAY.w - 52);
                    var iy2 = rand(PLAY.y + 52, PLAY.y + PLAY.h - 52);
                    var iok = dist2(ix2, iy2, spawn.x, spawn.y) > 160 * 160 &&
                        dist2(ix2, iy2, nest.x, nest.y) > 145 * 145 &&
                        !pointInObstacle(ix2, iy2, 38) && !pointNearCover(ix2, iy2, 16) &&
                        gridCanReach(reachGrid, { x: ix2, y: iy2 }) &&
                        !(iy2 > PLAY.y + PLAY.h - 118 && (ix2 < PLAY.x + 175 || ix2 > PLAY.x + PLAY.w - 175));
                    zones.forEach(function (zone) {
                        if (dist2(ix2, iy2, zone.x, zone.y) < Math.pow(zone.r + 34, 2)) iok = false;
                    });
                    foods.concat(items).forEach(function (other) {
                        if (dist2(ix2, iy2, other.x, other.y) < 48 * 48) iok = false;
                    });
                    if (iok) items.push({ x: ix2, y: iy2, kind: plannedItems[items.length], taken: false, seed: rand(0, 6.28) });
                }
                placed = foods.length === L.food && items.length === plannedItems.length;
            }
            if (placed) placed = mapIsFair(spawn, zones, [nest].concat(foods, items, covers));
        }
        if (!placed) {
            // Guaranteed fair fallback: keep every level feature, shrink infection
            // only if needed, and never start with an impossible map.
            obstacles = fallbackObstacles(n);
            covers = [];
            var zoneSpots = [[390, 215], [390, 395], [590, 304], [690, 150], [690, 460], [505, 130]];
            zones = zoneSpots.slice(0, L.zones).map(function (spot, i) {
                var r = Math.min(L.zr, 64);
                return { x: spot[0], y: spot[1], r: r, rBase: r, seed: i * 1.31, burstT: 6 + i, burstPhase: 0 };
            });
            covers = generateCovers(n, L, zones);
            var foodSpots = [[655, 125], [705, 475], [555, 300], [430, 120], [430, 485], [285, 165], [285, 445], [625, 215], [625, 400], [505, 500]];
            var kinds2 = ['berry', 'honey', 'crumb', 'mushroom', 'fruit', 'aphid', 'sugar'];
            foods = foodSpots.slice(0, L.food).map(function (spot, i) {
                return { x: spot[0], y: spot[1], kind: kinds2[i % kinds2.length], taken: false, seed: i * 0.83 };
            });
            items = plannedItems.map(function (kind, i) {
                return { x: i ? 315 : 715, y: 300, kind: kind, taken: false, seed: i * 2.1 };
            });
            for (var shrink = 0; shrink < 22 && !mapIsFair(spawn, zones, [nest].concat(foods, items, covers)); shrink++) {
                zones.forEach(function (zone) { zone.r *= 0.88; zone.rBase = zone.r; });
                if (shrink >= 6 && obstacles.length) obstacles = obstacles.slice(0, obstacles.length - 1);
            }
            if (!mapIsFair(spawn, zones, [nest].concat(foods, items, covers))) {
                obstacles = [];
                zones.forEach(function (zone) { zone.r = Math.min(zone.r, 26); zone.rBase = zone.r; });
            }
        }
        refreshObjectiveCache();
        zombies = L.types.map(function (type, i) {
            var zx = PLAY.x + PLAY.w - 90, zy = PLAY.y + 90 + i * 92, tries = 0, valid = false;
            var bestSpawn = null, bestSpawnScore = -Infinity;
            while (!valid && tries++ < 320) {
                var candX = rand(PLAY.x + 330, PLAY.x + PLAY.w - 58);
                var candY = rand(PLAY.y + 58, PLAY.y + PLAY.h - 58);
                var hardOk = dist2(candX, candY, spawn.x, spawn.y) > 300 * 300 &&
                    dist2(candX, candY, nest.x, nest.y) > 290 * 290 &&
                    !pointInObstacle(candX, candY, 38) && !pointNearCover(candX, candY, 8);
                if (!hardOk) continue;
                var nearestObjective = Infinity;
                foods.concat(items).forEach(function (other) {
                    nearestObjective = Math.min(nearestObjective, Math.sqrt(dist2(candX, candY, other.x, other.y)));
                });
                var zoneClear = Infinity;
                zones.forEach(function (zone) {
                    zoneClear = Math.min(zoneClear, Math.sqrt(dist2(candX, candY, zone.x, zone.y)) - zone.r);
                });
                var scoreSpawn = Math.min(nearestObjective, 110) + Math.min(zoneClear, 70);
                if (scoreSpawn > bestSpawnScore) {
                    bestSpawnScore = scoreSpawn;
                    bestSpawn = { x: candX, y: candY };
                }
                valid = nearestObjective > 82 && zoneClear > 34;
                if (valid) { zx = candX; zy = candY; }
            }
            if (!valid && bestSpawn) { zx = bestSpawn.x; zy = bestSpawn.y; }
            var home = null;
            if (type === 'guardian' && zones.length) {
                home = zones[i % zones.length];
                for (var a = 0; a < 16; a++) {
                    var ang = a / 16 * Math.PI * 2 + i;
                    var hx = clamp(home.x + Math.cos(ang) * (home.r + 42), PLAY.x + 44, PLAY.x + PLAY.w - 44);
                    var hy = clamp(home.y + Math.sin(ang) * (home.r + 42), PLAY.y + 44, PLAY.y + PLAY.h - 44);
                    if (validPoint(hx, hy, zones, 36) && dist2(hx, hy, spawn.x, spawn.y) > 295 * 295 &&
                        foods.concat(items).every(function (other) { return dist2(hx, hy, other.x, other.y) > 76 * 76; })) { zx = hx; zy = hy; break; }
                }
            }
            var waypoints = [];
            if (type === 'patroller' || type === 'chaser') {
                [150, 105, 64].forEach(function (spacing) {
                    var wpGuard = 0;
                    while (waypoints.length < 3 && wpGuard++ < 240) {
                        var wx = rand(PLAY.x + 235, PLAY.x + PLAY.w - 62);
                        var wy = rand(PLAY.y + 62, PLAY.y + PLAY.h - 62);
                        if (!validPoint(wx, wy, zones, 40)) continue;
                        if (waypoints.some(function (wp) { return dist2(wx, wy, wp.x, wp.y) < spacing * spacing; })) continue;
                        waypoints.push({ x: wx, y: wy });
                    }
                });
                var wpFallbacks = [{ x: zx, y: zy }, { x: 390, y: 145 }, { x: 660, y: 460 }, { x: 660, y: 145 }, { x: 390, y: 460 }];
                wpFallbacks.forEach(function (wp) {
                    if (waypoints.length < 3 && validPoint(wp.x, wp.y, zones, 34) &&
                        !waypoints.some(function (other) { return dist2(wp.x, wp.y, other.x, other.y) < 70 * 70; })) {
                        waypoints.push(wp);
                    }
                });
                while (waypoints.length < 3) waypoints.push({ x: zx, y: zy });
            }
            var zombieStart = { x: zx, y: zy };
            resolveObstacles(zombieStart, 24);
            return {
                x: zombieStart.x, y: zombieStart.y, vx: 0, vy: 0, type: type, home: home,
                homeX: zombieStart.x, homeY: zombieStart.y, waypoints: waypoints, wp: 0,
                tx: zombieStart.x, ty: zombieStart.y, wait: rand(0, 0.7), pauseT: 0,
                angle: rand(0, 6.28), phase: rand(0, 6.28), mode: 'patrol', alertT: 0,
                orbit: rand(0, 6.28), lastSeenX: zombieStart.x, lastSeenY: zombieStart.y,
                seenT: 0, loseT: 0, searchT: 0, returnT: 0, path: [], pathI: 0, pathTx: 0, pathTy: 0,
                repathT: Math.random() * 0.35, stuckT: 0, lastX: zombieStart.x, lastY: zombieStart.y,
                trailT: rand(2.2, 4.2), burstT: rand(1.2, 3.2), speedNow: 0, progressT: 0, progressX: zombieStart.x, progressY: zombieStart.y
            };
        });
        if (L.boss) {
            var qs = [652, 304], queenBest = -Infinity;
            for (var qy = 130; qy <= 480; qy += 35) {
                for (var qx = 500; qx <= 690; qx += 38) {
                    if (pointInObstacle(qx, qy, 62) || pointNearCover(qx, qy, 28)) continue;
                    var qScore = Math.min(220, Math.sqrt(dist2(qx, qy, spawn.x, spawn.y)));
                    foods.concat(items).forEach(function (other) {
                        qScore += Math.min(130, Math.sqrt(dist2(qx, qy, other.x, other.y)));
                    });
                    zombies.forEach(function (other) {
                        qScore += Math.min(110, Math.sqrt(dist2(qx, qy, other.x, other.y)));
                    });
                    zones.forEach(function (zone) {
                        qScore += Math.min(90, Math.sqrt(dist2(qx, qy, zone.x, zone.y)) - zone.r);
                    });
                    if (qScore > queenBest) { queenBest = qScore; qs = [qx, qy]; }
                }
            }
            queen = {
                x: qs[0], y: qs[1], vx: 0, vy: 0, angle: Math.PI, phase: 0,
                ringT: 3.2, telegraph: 0, fallen: false, path: [], pathI: 0,
                pathTx: 0, pathTy: 0, repathT: 0, speedNow: 0,
                homeX: qs[0], homeY: qs[1], lastSeenX: qs[0], lastSeenY: qs[1],
                mode: 'patrol', loseT: 0, searchT: 0
            };
            resolveObstacles(queen, 46);
        }
        renderBackground(n);
    }

    // ---------- cenário pré-renderizado (textura da floresta) ----------
    function renderBackground(n) {
        bgLevel = n;
        bgCanvas = document.createElement('canvas');
        bgCanvas.width = W; bgCanvas.height = H;
        var b = bgCanvas.getContext('2d');
        var g = b.createLinearGradient(0, 0, 0, H);
        var night = n >= 8;
        g.addColorStop(0, night ? '#0e2c22' : '#1c4a2e');
        g.addColorStop(1, night ? '#081f18' : '#0d2c1b');
        b.fillStyle = g;
        b.fillRect(0, 0, W, H);
        if (imgReady('floor')) {
            var fim = IMG.floor;
            var fs = Math.max(W / fim.naturalWidth, H / fim.naturalHeight);
            b.drawImage(fim, (W - fim.naturalWidth * fs) / 2, (H - fim.naturalHeight * fs) / 2,
                fim.naturalWidth * fs, fim.naturalHeight * fs);
            b.fillStyle = night ? 'rgba(4,18,14,.62)' : 'rgba(8,26,16,.38)';
            b.fillRect(0, 0, W, H);
            var vg2 = b.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
            vg2.addColorStop(0, 'rgba(0,0,0,0)');
            vg2.addColorStop(1, 'rgba(0,0,0,.45)');
            b.fillStyle = vg2;
            b.fillRect(0, 0, W, H);
            return;
        }
        // manchas de musgo e terra
        for (var i = 0; i < 90; i++) {
            var x = rand(0, W), y = rand(50, H), r = rand(18, 74);
            var mg = b.createRadialGradient(x, y, 2, x, y, r);
            var moss = Math.random() < 0.62;
            mg.addColorStop(0, moss ? 'rgba(74,160,90,.20)' : 'rgba(120,84,50,.20)');
            mg.addColorStop(1, 'rgba(0,0,0,0)');
            b.fillStyle = mg;
            b.beginPath(); b.arc(x, y, r, 0, 6.29); b.fill();
        }
        // pontinhos de terra
        for (var s = 0; s < 700; s++) {
            b.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,240,200,.07)';
            b.beginPath();
            b.arc(rand(0, W), rand(54, H), rand(0.7, 2.1), 0, 6.29);
            b.fill();
        }
        // folhas caídas
        var leafCols = ['rgba(180,120,40,.5)', 'rgba(140,90,35,.5)', 'rgba(90,150,70,.45)', 'rgba(200,150,60,.42)'];
        for (var l = 0; l < 46; l++) {
            b.save();
            b.translate(rand(10, W - 10), rand(70, H - 14));
            b.rotate(rand(0, 6.28));
            b.fillStyle = leafCols[l % 4];
            b.beginPath(); b.ellipse(0, 0, rand(9, 17), rand(4.5, 7.5), 0, 0, 6.29); b.fill();
            b.strokeStyle = 'rgba(60,35,10,.4)';
            b.lineWidth = 1.1;
            b.beginPath(); b.moveTo(-12, 0); b.lineTo(12, 0); b.stroke();
            b.restore();
        }
        // pedrinhas
        for (var p = 0; p < 30; p++) {
            var px = rand(14, W - 14), py = rand(76, H - 16), pr = rand(3.5, 8.5);
            var pg = b.createRadialGradient(px - 2, py - 2, 1, px, py, pr + 2);
            pg.addColorStop(0, 'rgba(200,205,200,.55)');
            pg.addColorStop(1, 'rgba(90,95,90,.55)');
            b.fillStyle = pg;
            b.beginPath(); b.ellipse(px, py, pr, pr * 0.72, rand(0, 3), 0, 6.29); b.fill();
        }
        // galhos e raízes
        b.strokeStyle = 'rgba(84,54,28,.65)';
        b.lineCap = 'round';
        for (var t = 0; t < 12; t++) {
            var tx = rand(20, W - 20), ty = rand(84, H - 24);
            b.lineWidth = rand(2.4, 4.6);
            b.beginPath();
            b.moveTo(tx, ty);
            b.quadraticCurveTo(tx + rand(-46, 46), ty + rand(-20, 20), tx + rand(-84, 84), ty + rand(-34, 34));
            b.stroke();
        }
        // ervinhas
        b.strokeStyle = 'rgba(110,200,120,.5)';
        b.lineWidth = 2;
        for (var gr = 0; gr < 70; gr++) {
            var gx = rand(8, W - 8), gy = rand(76, H - 8);
            for (var bl = -1; bl <= 1; bl++) {
                b.beginPath();
                b.moveTo(gx, gy);
                b.quadraticCurveTo(gx + bl * 4, gy - 7, gx + bl * 7, gy - rand(10, 16));
                b.stroke();
            }
        }
        // vinheta
        var vg = b.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,.34)');
        b.fillStyle = vg;
        b.fillRect(0, 0, W, H);
    }

    // ---------- entrada ----------
    var keys = {};
    var pointer = { down: false, x: 0, y: 0, id: null };
    var joy = { active: false, id: null, bx: 96, by: H - 128, dx: 0, dy: 0 };
    var pausedFrom = 'playing';
    var settingsFrom = 'menu';
    function clearInputs() {
        keys = {};
        pointer.down = false; pointer.id = null;
        joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
        if (typeof knobEl !== 'undefined' && knobEl) knobEl.style.transform = '';
    }
    function toGame(e) {
        if (expanded && window.innerHeight > window.innerWidth) {
            var r0 = canvas.getBoundingClientRect();
            var cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
            var dx = e.clientX - cx, dy = e.clientY - cy;
            var lx = dy, ly = -dx;
            return {
                x: (lx / canvas.offsetWidth + 0.5) * W,
                y: (ly / canvas.offsetHeight + 0.5) * H
            };
        }
        var rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) / rect.width * W,
            y: (e.clientY - rect.top) / rect.height * H
        };
    }
    function sprintBtnPos() { return { x: settings.lefty ? 66 : W - 66, y: H - 140, r: 38 }; }
    function trySprint() {
        if (level < 2) return;
        if (state === 'playing' && sprintCd <= 0 && sprintT <= 0) {
            sprintT = 2.5;
            stats.sprints++;
            if (stats.sprints >= 10) unlock('sprinter');
            saveAll();
            sprintCd = 6;
            sfx('alert');
            burst(player.x, player.y, '#bae6fd', 10, 90);
        }
    }
    canvas.addEventListener('pointerdown', function (e) { startMusic();
        e.preventDefault();
        try { canvas.focus({ preventScroll: true }); } catch (err) { canvas.focus(); }
        var p = toGame(e);
        var internalControls = !(expanded && touchUI);
        var sprintBtn = sprintBtnPos();
        if (internalControls && state === 'playing' && dist2(p.x, p.y, sprintBtn.x, sprintBtn.y) < sprintBtn.r * sprintBtn.r) {
            trySprint();
            return;
        }
        if ((state === 'playing' || state === 'countdown') && p.y > H - 64 && p.x > W - 120 && handleTap(p.x, p.y)) return;
        var joySide = settings.lefty ? p.x > W - 330 : p.x < 330;
        if (internalControls && state === 'playing' && joySide && p.y > H - 250 && !joy.active) {
            joy.active = true;
            joy.id = e.pointerId;
            joy.bx = settings.lefty ? Math.max(W - 210, Math.min(W - 70, p.x)) : Math.max(70, Math.min(210, p.x));
            joy.by = Math.max(H - 200, Math.min(H - 92, p.y));
            joy.dx = 0; joy.dy = 0;
            try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
            return;
        }
        if (handleTap(p.x, p.y)) return;
        pointer.down = true; pointer.x = p.x; pointer.y = p.y; pointer.id = e.pointerId;
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener('pointermove', function (e) {
        if (joy.active && e.pointerId === joy.id) {
            var jp = toGame(e);
            var jdx = jp.x - joy.bx, jdy = jp.y - joy.by;
            var jd = Math.sqrt(jdx * jdx + jdy * jdy);
            var maxR = 52;
            if (jd > maxR) { jdx = jdx / jd * maxR; jdy = jdy / jd * maxR; }
            joy.dx = jdx / maxR;
            joy.dy = jdy / maxR;
            return;
        }
        if (!pointer.down || e.pointerId !== pointer.id) return;
        var p = toGame(e);
        pointer.x = p.x; pointer.y = p.y;
    });
    function endPointer(e) {
        if (e.pointerId === pointer.id) { pointer.down = false; pointer.id = null; }
        if (e.pointerId === joy.id) { joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    canvas.addEventListener('pointercancel', endPointer);
    window.addEventListener('keydown', function () { startMusic(); }, { once: false });
    window.addEventListener('keydown', function (e) {
        // The page keeps its keyboard: when focus is on a link, button, or
        // field outside the canvas, Space/Enter/arrows belong to that
        // control, not to the game.
        var focused = document.activeElement;
        var canvasFocused = focused === canvas;
        if (!canvasFocused && focused && focused !== document.body &&
            (focused.isContentEditable ||
             ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].indexOf(focused.tagName) >= 0)) return;
        var gameActive = state === 'playing' || state === 'countdown' || state === 'banner';
        // Only swallow scrolling keys while actually playing or when the
        // canvas itself has focus; in menus the page can still scroll.
        if ((gameActive || canvasFocused) &&
            ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) e.preventDefault();
        if (gameActive || canvasFocused) keys[e.key.toLowerCase()] = true;
        if (e.repeat) return;
        if (e.key === ' ' && state === 'playing') trySprint();
        else if ((e.key === ' ' || e.key === 'Enter') && (canvasFocused || gameActive)) handleTap(W / 2, H / 2, true);
        if (e.key.toLowerCase() === 'p' || e.key === 'Escape') togglePause();
        if (e.key === 'Shift') trySprint();
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
    // pausa automática ao perder o foco / trocar de app
    document.addEventListener('visibilitychange', function () {
        if (document.hidden && (state === 'playing' || state === 'countdown' || state === 'banner')) {
            pausedFrom = state === 'banner' ? 'banner' : 'playing';
            state = 'paused';
            clearInputs();
        }
    });
    window.addEventListener('blur', function () {
        clearInputs();
        if (state === 'playing' || state === 'countdown' || state === 'banner') {
            pausedFrom = state === 'banner' ? 'banner' : 'playing';
            state = 'paused';
        }
    });

    var expanded = false;
    var fsFlash = 0;
    var touchUI = false;
    try {
        touchUI = window.matchMedia('(pointer: coarse)').matches
            || 'ontouchstart' in window
            || (navigator.maxTouchPoints || 0) > 0;
    } catch (e) {}
    var joyEl = null, knobEl = null, sprintEl = null;
    try {
        joyEl = document.createElement('div');
        joyEl.style.cssText = 'display:none;position:fixed;left:18px;top:50%;transform:translateY(-50%);' +
            'width:132px;height:132px;border-radius:50%;z-index:10000;' +
            'background:rgba(255,255,255,.13);border:2px solid rgba(187,247,208,.75);' +
            'touch-action:none;-webkit-tap-highlight-color:transparent;';
        knobEl = document.createElement('div');
        knobEl.style.cssText = 'position:absolute;left:50%;top:50%;width:42%;height:42%;' +
            'margin:-21% 0 0 -21%;border-radius:50%;background:rgba(240,253,244,.92);' +
            'box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;';
        joyEl.appendChild(knobEl);
        document.body.appendChild(joyEl);
        sprintEl = document.createElement('button');
        sprintEl.textContent = '⚡';
        sprintEl.setAttribute('aria-label', 'Sprint');
        sprintEl.style.cssText = 'display:none;position:fixed;right:22px;top:50%;transform:translateY(-50%);' +
            'width:84px;height:84px;border-radius:50%;z-index:10000;' +
            'background:rgba(8,47,73,.85);border:2px solid rgba(186,230,253,.9);' +
            'color:#fff;font-size:36px;line-height:1;cursor:pointer;' +
            'touch-action:none;-webkit-tap-highlight-color:transparent;';
        document.body.appendChild(sprintEl);
        var joyPointer = null;
        function joyMove(e) {
            var r = joyEl.getBoundingClientRect();
            var sx = e.clientX - (r.left + r.width / 2);
            var sy = e.clientY - (r.top + r.height / 2);
            var d = Math.sqrt(sx * sx + sy * sy);
            var maxR = Math.max(26, joyEl.offsetWidth * 0.34);
            if (d > maxR) { sx = sx / d * maxR; sy = sy / d * maxR; }
            knobEl.style.transform = 'translate(' + sx * 0.8 + 'px,' + sy * 0.8 + 'px)';
            // o jogo está rodado 90° no telemóvel em pé: rodar o vetor também
            if (window.innerHeight > window.innerWidth) {
                joy.dx = sy / maxR;
                joy.dy = -sx / maxR;
            } else {
                joy.dx = sx / maxR;
                joy.dy = sy / maxR;
            }
        }
        joyEl.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            if (joyPointer !== null) return;
            joyPointer = e.pointerId;
            joy.active = true;
            try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
            joyMove(e);
        });
        joyEl.addEventListener('pointermove', function (e) {
            if (e.pointerId === joyPointer) joyMove(e);
        });
        function joyEnd(e) {
            if (e.pointerId !== joyPointer) return;
            joyPointer = null;
            joy.active = false;
            joy.dx = 0; joy.dy = 0;
            knobEl.style.transform = '';
        }
        joyEl.addEventListener('pointerup', joyEnd);
        joyEl.addEventListener('pointercancel', joyEnd);
        sprintEl.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            trySprint();
        });
    } catch (e) { joyEl = null; sprintEl = null; }
    var touchUIShowing = false;
    var touchUISignature = '';
    function updateTouchUI() {
        var show = expanded && touchUI && (state === 'playing' || state === 'countdown');
        var vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        var vvTop = window.visualViewport ? window.visualViewport.offsetTop : 0;
        var signature = [show, window.innerWidth, window.innerHeight, canvas.offsetWidth, settings.lefty, Math.round(vvH), Math.round(vvTop)].join('|');
        if (signature === touchUISignature) return;
        touchUISignature = signature;
        if (joyEl) joyEl.style.display = show ? 'block' : 'none';
        if (sprintEl) sprintEl.style.display = show ? 'block' : 'none';
        if (show && joyEl && sprintEl) {
            var portrait = window.innerHeight > window.innerWidth;
            var bar = portrait
                ? (window.innerHeight - canvas.offsetWidth) / 2
                : (window.innerWidth - canvas.offsetWidth) / 2;
            var barP = portrait ? Math.max(0, (vvH - canvas.offsetWidth) / 2) : 0;
            var joySize = portrait ? Math.max(76, Math.min(112, barP * 0.94)) : Math.max(84, Math.min(100, bar * 0.82));
            joyEl.style.width = joySize + 'px';
            joyEl.style.height = joySize + 'px';
            var sprintSize = portrait ? Math.max(64, Math.min(80, barP * 0.94)) : Math.max(60, Math.min(68, bar * 0.72));
            sprintEl.style.width = sprintSize + 'px';
            sprintEl.style.height = sprintSize + 'px';
            sprintEl.style.fontSize = Math.round(sprintSize * 0.42) + 'px';
            if (portrait) {
                // No telemóvel em pé, os controlos ficam encostados ao lado
                // esquerdo das faixas pretas (círculos marcados pela dona):
                // joystick em cima e raio em baixo, com centros alinhados.
                var bottomGap = Math.max(0, window.innerHeight - (vvTop + vvH));
                var topEl = settings.lefty ? sprintEl : joyEl;
                var bottomEl = settings.lefty ? joyEl : sprintEl;
                var topSize = settings.lefty ? sprintSize : joySize;
                var bottomSize = settings.lefty ? joySize : sprintSize;
                var controlCenterX = 76;
                topEl.style.left = Math.max(16, controlCenterX - topSize / 2) + 'px';
                topEl.style.right = 'auto';
                topEl.style.top = (vvTop + 16) + 'px';
                topEl.style.bottom = 'auto';
                topEl.style.transform = 'none';
                bottomEl.style.left = Math.max(16, controlCenterX - bottomSize / 2) + 'px';
                bottomEl.style.right = 'auto';
                bottomEl.style.top = 'auto';
                bottomEl.style.bottom = (bottomGap + 16) + 'px';
                bottomEl.style.transform = 'none';
            } else {
                joyEl.style.left = settings.lefty ? 'auto' : '18px';
                joyEl.style.right = settings.lefty ? '18px' : 'auto';
                joyEl.style.top = '50%';
                joyEl.style.bottom = 'auto';
                joyEl.style.transform = 'translateY(-50%)';
                sprintEl.style.left = settings.lefty ? '22px' : 'auto';
                sprintEl.style.right = settings.lefty ? 'auto' : '22px';
                sprintEl.style.top = '50%';
                sprintEl.style.bottom = 'auto';
                sprintEl.style.transform = 'translateY(-50%)';
            }
        }
        if (!show) {
            if (joy.active) { joy.active = false; joy.dx = 0; joy.dy = 0; }
            if (knobEl) knobEl.style.transform = '';
        }
        var wrapEl = canvas.parentElement;
        if (wrapEl) wrapEl.classList.toggle('sem-controlos', expanded && !show);
        touchUIShowing = show;
    }
    function toggleFullscreen() {
        fsFlash = 0.35;
        freezeT = 0.8;
        try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
        expanded = !expanded;
        syncViewport();
        track('forager_expand_toggle', { expanded: expanded, level: level });
        var wrap = canvas.parentElement;
        if (wrap) wrap.classList.toggle('expandido', expanded);
        touchUISignature = '';
        updateTouchUI();
        document.body.style.overflow = expanded ? 'hidden' : '';
        clearInputs();
        if (state === 'playing' || state === 'countdown' || state === 'banner') {
            pausedFrom = state === 'banner' ? 'banner' : 'playing';
            state = 'paused';
        }
        setTimeout(function () { fit(); touchUISignature = ''; updateTouchUI(); }, 60);
    }
    function startCountdown() {
        clearInputs();
        if (pausedFrom === 'banner') { pausedFrom = 'playing'; state = 'banner'; bannerT = 0; return; }
        countdownT = 1.5;
        state = 'countdown';
    }
    function togglePause() {
        if (state === 'playing' || state === 'countdown' || state === 'banner') {
            pausedFrom = state === 'banner' ? 'banner' : 'playing';
            state = 'paused';
            clearInputs();
        } else if (state === 'paused') startCountdown();
    }

    var buttons = [];
    function addButton(x, y, w, h, label, action, primary) {
        buttons.push({ x: x, y: y, w: w, h: h, label: label, action: action, primary: primary });
    }
    function handleTap(x, y, keyboard) {
        for (var i = buttons.length - 1; i >= 0; i--) {
            var b = buttons[i];
            if (keyboard ? b.primary : (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) {
                buttons = [];
                sfx('click');
                b.action();
                return true;
            }
        }
        return false;
    }

    var attemptSnapshot = null;
    function snapshotAttempt() {
        attemptSnapshot = {
            stats: JSON.parse(JSON.stringify(stats)),
            achievements: JSON.parse(JSON.stringify(achievements))
        };
    }
    function restoreAttempt() {
        if (!attemptSnapshot) return;
        stats = JSON.parse(JSON.stringify(attemptSnapshot.stats));
        achievements = JSON.parse(JSON.stringify(attemptSnapshot.achievements));
        saveAll();
    }
    function startRun(fromLevel) {
        score = 0;
        scoreAtLevelStart = 0;
        runStartLevel = fromLevel;
        level = fromLevel;
        snapshotAttempt();
        setupLevel(level);
        track('forager_level_start', { level: level, difficulty: settings.difficulty });
        state = 'banner';
        bannerT = 0;
    }
    function nextLevel() {
        if (level >= 10) {
            state = 'victory';
            if (runStartLevel === 1 && score > best) { best = score; try { localStorage.setItem('forager-best', best); } catch (e) {} }
            sfx('done');
            return;
        }
        level++;
        if (level > unlocked) {
            unlocked = level;
            try { localStorage.setItem('forager-unlocked', unlocked); } catch (e) {}
        }
        scoreAtLevelStart = score;
        snapshotAttempt();
        setupLevel(level);
        track('forager_level_start', { level: level, difficulty: settings.difficulty });
        state = 'banner';
        bannerT = 0;
    }

    function burst(x, y, color, n, speed) {
        if (reduced) n = Math.min(n, 4);
        for (var i = 0; i < n && particles.length < 160; i++) {
            var a = rand(0, 6.28), sp = rand(speed * 0.35, speed);
            particles.push({
                x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26,
                life: rand(0.45, 0.9), t: 0, color: color, r: rand(2, 4.6)
            });
        }
    }
    function pulse(x, y, color, max) {
        pulses.push({ x: x, y: y, r: 12, max: max || 58, t: 0, color: color || 'rgba(253,230,138,' });
        if (pulses.length > 18) pulses.shift();
    }
    function floater(x, y, text, color) {
        var half = Math.min(240, text.length * 5.2);
        x = Math.max(half + 8, Math.min(W - half - 8, x));
        floaters.push({ x: x, y: y, text: text, color: color || '#fef9c3', t: 0 });
    }
    function hurtPlayer(fromX, fromY) {
        if (player.inv > 0 || completingT > 0) return;
        hearts--;
        damageTaken = true;
        player.inv = 1.6;
        shake = reduced ? 0 : 9;
        hurtFlash = reduced ? 0 : 0.55;
        startleT = 0.5;
        sfx('hurt');
        try { if (!reduced && navigator.vibrate) navigator.vibrate(70); } catch (e) {}
        burst(player.x, player.y, '#a3e635', 16, 130);
        var dx = player.x - fromX, dy = player.y - fromY;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1) { dx = Math.cos(player.angle + Math.PI); dy = Math.sin(player.angle + Math.PI); d = 1; }
        player.kbx = dx / d * 285;
        player.kby = dy / d * 285;
        pulses.push({ x: player.x, y: player.y, r: 18, max: 64, t: 0, color: 'rgba(248,113,113,' });
        if (hearts <= 0) {
            deathCause = 'caught';
            state = 'gameover';
            track('forager_game_over', { level: level, cause: deathCause, score: score });
            sfx('over');
        }
    }

    // ---------- IA das zombies ----------
    var AI = {
        wanderer:  { detect: 138, chaseMul: 1.85, memory: 4.5, turn: 3.9 },
        patroller: { detect: 162, chaseMul: 1.95, memory: 5.2, turn: 4.3 },
        chaser:    { detect: 232, chaseMul: 2.15, memory: 6.5, turn: 5.0 },
        guardian:  { detect: 202, chaseMul: 2.0,  memory: 5.8, turn: 4.6 },
        infected:  { detect: 184, chaseMul: 1.98, memory: 5.5, turn: 5.3 }
    };
    function zombieCanSee(z, L) {
        var ai = AI[z.type];
        var dx = player.x - z.x, dy = player.y - z.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        var detect = ai.detect * (L.smart && z.type === 'chaser' ? 1.12 : 1);
        if (z.type === 'guardian' && z.home) {
            var dHomePlayer = Math.sqrt(dist2(z.home.x, z.home.y, player.x, player.y));
            if (dHomePlayer < z.home.r + 105) detect = Math.max(detect, 265);
        }
        if (hidden) detect = Math.min(detect, z.mode === 'chase' ? 54 : 42);
        if (sprintT > 0 && !hidden) detect *= 1.16;
        if (z.mode === 'chase' && !hidden) detect = Math.max(detect, 640);
        // Na direção da cabeça enxerga bem mais longe: passar na frente dela
        // é o mais perigoso, como uma formiga de verdade percebendo à frente.
        var headFacing = Math.abs(angleDiff(Math.atan2(dy, dx), z.angle));
        if (!hidden && headFacing < 0.85) detect += 130;
        else if (!hidden && headFacing < 1.5) detect += 55;
        if (d > detect) return false;
        if (!hasLineOfSight(z.x, z.y, player.x, player.y, 4)) return false;
        // Percebe a Lina de qualquer lado: frente, lados e costas.
        return true;
    }
    function randomPatrolTarget(z) {
        for (var i = 0; i < 42; i++) {
            var tx = rand(PLAY.x + 70, PLAY.x + PLAY.w - 70);
            var ty = rand(PLAY.y + 62, PLAY.y + PLAY.h - 62);
            if (validPoint(tx, ty, zones, 40) && dist2(tx, ty, nest.x, nest.y) > 190 * 190) {
                z.tx = tx; z.ty = ty;
                return;
            }
        }
        z.tx = z.homeX; z.ty = z.homeY;
    }
    function steerZombie(z, tx, ty, speed, dt, turnRate) {
        var target = pathTarget(z, tx, ty, 24, dt);
        var dx = target.x - z.x, dy = target.y - z.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        var desiredX = 0, desiredY = 0;
        if (d > 4) {
            var arrive = z.pathFinal ? clamp(d / 54, z.mode === 'chase' ? 0.58 : 0.22, 1) : 1;
            desiredX = dx / d * speed * arrive;
            desiredY = dy / d * speed * arrive;
            var desiredAngle = Math.atan2(dy, dx);
            var turn = clamp(angleDiff(desiredAngle, z.angle), -turnRate * dt, turnRate * dt);
            z.angle += turn;
        }
        // Gentle separation prevents a stack of zombies becoming one unfair blob.
        zombies.forEach(function (other) {
            if (other === z) return;
            var sx = z.x - other.x, sy = z.y - other.y;
            var sd2 = sx * sx + sy * sy;
            if (sd2 > 1 && sd2 < 58 * 58) {
                var sd = Math.sqrt(sd2);
                desiredX += sx / sd * 34;
                desiredY += sy / sd * 34;
            }
        });
        var cover = coverAt(z.x, z.y);
        if (cover && cover.type === 'vegetation') { desiredX *= 0.62; desiredY *= 0.62; }
        var accel = z.mode === 'chase' ? 620 : 430;
        var dvx = desiredX - z.vx, dvy = desiredY - z.vy;
        var dv = Math.sqrt(dvx * dvx + dvy * dvy);
        var maxDv = accel * dt;
        if (dv > maxDv && dv > 0) { dvx = dvx / dv * maxDv; dvy = dvy / dv * maxDv; }
        z.vx += dvx; z.vy += dvy;
        var beforeX = z.x, beforeY = z.y;
        moveEntity(z, z.vx * dt, z.vy * dt, 24);
        var moved = Math.sqrt(dist2(z.x, z.y, beforeX, beforeY));
        z.speedNow = dt > 0 ? moved / dt : 0;
        z.phase += moved * 0.082;
        if (z.speedNow > 18 && Math.abs(angleDiff(Math.atan2(z.vy, z.vx), z.angle)) < 1.2) {
            z.angle += angleDiff(Math.atan2(z.vy, z.vx), z.angle) * Math.min(1, dt * 7);
        }
        if (speed > 24 && d > 42 && moved < speed * dt * 0.22) {
            z.stuckT += dt;
            if (z.stuckT > 0.48) {
                z.stuckT = 0;
                z.repathT = 0;
                z.path.length = 0;
                if (z.mode === 'patrol' && (z.type === 'wanderer' || z.type === 'infected')) randomPatrolTarget(z);
                var side = Math.sin(z.phase + elapsed) >= 0 ? 1 : -1;
                z.vx += -Math.sin(z.angle) * side * 72;
                z.vy += Math.cos(z.angle) * side * 72;
            }
        } else z.stuckT = Math.max(0, z.stuckT - dt * 2);
        return d;
    }
    function updateZombie(z, dt, L) {
        var ai = AI[z.type];
        var dPlayer = Math.sqrt(dist2(z.x, z.y, player.x, player.y));
        var sees = zombieCanSee(z, L);
        if (dist2(player.x, player.y, nest.x, nest.y) < 58 * 58 && z.mode !== 'patrol') {
            z.mode = 'return'; z.returnT = 0; sees = false;
        }
        if (!sees && z.mode !== 'chase' && !hidden && player.speed > 85 && dPlayer < 185) {
            z.suspectT = (z.suspectT || 0) + dt;
            z.lastSeenX = player.x; z.lastSeenY = player.y;
            if (z.suspectT > 0.45) {
                if (z.mode !== 'search') z.alertT = 0.8;
                z.mode = 'search';
                z.searchT = Math.max(z.searchT || 0, 1.6);
            }
        } else z.suspectT = 0;
        if (sees) {
            if (z.mode !== 'chase') {
                z.alertT = 0.85;
                startleT = Math.max(startleT, 0.32);
                sfx('alert');
                pulse(z.x, z.y - 34, 'rgba(253,224,71,', 42);
            }
            z.mode = 'chase';
            z.lastSeenX = player.x; z.lastSeenY = player.y;
            z.seenT += dt; z.loseT = 0;
        } else if (z.mode === 'chase') {
            z.loseT += dt;
            var memory = ai.memory * (L.smart && z.type === 'chaser' ? 1.35 : 1);
            if (z.loseT > memory) {
                z.mode = 'search';
                z.searchT = z.type === 'chaser' ? 2.4 : 1.7;
                z.alertT = 0.65;
            }
        }
        var baseSpeed = L.zspeed * DIFF[settings.difficulty].z;
        var tx = null, ty = null, speed = baseSpeed;
        if (z.mode === 'chase') {
            tx = z.lastSeenX; ty = z.lastSeenY;
            if (sees && (z.type === 'chaser' || L.smart)) {
                var lead = L.smart ? 0.42 : 0.24;
                tx = clamp(player.x + player.vx * lead, PLAY.x + 28, PLAY.x + PLAY.w - 28);
                ty = clamp(player.y + player.vy * lead, PLAY.y + 28, PLAY.y + PLAY.h - 28);
                if (pointInObstacle(tx, ty, 26)) { tx = player.x; ty = player.y; }
            }
            speed = Math.min(baseSpeed * ai.chaseMul, L.smart ? 196 : 188);
            if (z.type === 'infected') {
                z.burstT -= dt;
                if (z.burstT < -0.72) z.burstT = rand(1.5, 3.1);
                if (z.burstT < 0) speed *= 1.22;
            }
        } else if (z.mode === 'search') {
            tx = z.lastSeenX; ty = z.lastSeenY;
            speed = baseSpeed * 1.55;
            if (dist2(z.x, z.y, tx, ty) < 34 * 34) {
                z.searchT -= dt;
                z.angle += dt * (z.type === 'infected' ? 2.5 : 1.7);
                if (dPlayer < 150 && !hidden) { tx = player.x; ty = player.y; }
                tx = null;
                if (z.searchT <= 0) { z.mode = 'return'; z.returnT = 0; }
            } else {
                z.searchT -= dt;
                if (z.searchT <= 0) { z.mode = 'return'; z.returnT = 0; }
            }
        } else if (z.mode === 'return') {
            z.returnT += dt;
            if (z.type === 'guardian' && z.home) { tx = z.homeX; ty = z.homeY; }
            else if (z.waypoints.length) { tx = z.waypoints[z.wp].x; ty = z.waypoints[z.wp].y; }
            else { tx = z.homeX; ty = z.homeY; }
            speed = baseSpeed * 1.12;
            if (dist2(z.x, z.y, tx, ty) < 38 * 38 || z.returnT > 7) { z.mode = 'patrol'; z.wait = rand(0.25, 0.8); tx = null; }
        } else if (z.type === 'guardian' && z.home) {
            z.orbit += dt * 0.4;
            for (var oi = 0; oi < 8; oi++) {
                var oa = z.orbit + oi * 0.55;
                tx = clamp(z.home.x + Math.cos(oa) * (z.home.r + 42), PLAY.x + 42, PLAY.x + PLAY.w - 42);
                ty = clamp(z.home.y + Math.sin(oa) * (z.home.r + 42), PLAY.y + 42, PLAY.y + PLAY.h - 42);
                if (validPoint(tx, ty, zones, 34)) break;
            }
            speed = baseSpeed * 1.08;
        } else if (z.type === 'patroller' || z.type === 'chaser') {
            var wp = z.waypoints[z.wp] || { x: z.homeX, y: z.homeY };
            tx = wp.x; ty = wp.y;
            if (dist2(z.x, z.y, tx, ty) < 30 * 30) {
                z.wait += dt;
                tx = null;
                if (z.wait > 0.95) { z.wait = 0; z.wp = (z.wp + 1) % z.waypoints.length; }
            }
        } else {
            // Wanderer and infected: unpredictable routes, pauses, and sudden turns.
            if (z.pauseT > 0) {
                z.pauseT -= dt;
                if (z.type === 'infected') z.angle += Math.sin(elapsed * 3.1 + z.phase) * dt * 1.8;
            } else if (dist2(z.x, z.y, z.tx, z.ty) < 30 * 30 || z.wait > 7) {
                randomPatrolTarget(z);
                z.pauseT = z.type === 'infected' ? rand(0.15, 0.75) : rand(0.45, 1.35);
                z.wait = 0;
            } else {
                tx = z.tx; ty = z.ty;
                z.wait += dt;
                if (z.type === 'infected') {
                    z.burstT -= dt;
                    if (z.burstT < -0.55) { z.burstT = rand(1.1, 2.8); if (Math.random() < 0.42) randomPatrolTarget(z); }
                    if (z.burstT < 0) speed *= 1.3;
                }
            }
        }
        if (z.mode === 'patrol' && tx !== null) {
            z.progressT += dt;
            if (z.progressT > 4.2) {
                if (dist2(z.x, z.y, z.progressX, z.progressY) < 20 * 20) {
                    z.repathT = 0;
                    z.path.length = 0;
                    if (z.type === 'patroller' || z.type === 'chaser') z.wp = (z.wp + 1) % Math.max(1, z.waypoints.length);
                    else if (z.type === 'guardian') z.orbit += 1.9;
                    else randomPatrolTarget(z);
                }
                z.progressT = 0;
                z.progressX = z.x;
                z.progressY = z.y;
            }
        } else {
            z.progressT = 0;
            z.progressX = z.x;
            z.progressY = z.y;
        }
        if (tx !== null) {
            steerZombie(z, tx, ty, speed, dt, ai.turn);
        } else {
            var damp = Math.exp(-7 * dt);
            z.vx *= damp; z.vy *= damp;
            moveEntity(z, z.vx * dt, z.vy * dt, 24);
            z.speedNow = Math.sqrt(z.vx * z.vx + z.vy * z.vy);
        }
        if (z.type === 'infected' && z.speedNow > 24) {
            z.trailT -= dt;
            if (z.trailT <= 0) {
                z.trailT = rand(3.4, 4.8);
                var patchClear = dist2(z.x, z.y, nest.x, nest.y) > 150 * 150 &&
                    !pointNearCover(z.x, z.y, 18) &&
                    foods.concat(items).every(function (other) { return dist2(z.x, z.y, other.x, other.y) > 68 * 68; });
                if (patchClear && patches.length < 12) {
                    patches.push({ x: z.x, y: z.y, r: rand(34, 44), t: 0, life: 8, seed: rand(0, 6.28) });
                    pulse(z.x, z.y, 'rgba(251,146,60,', 52);
                } else if (!patchClear) {
                    z.trailT = 0.45;
                }
            }
        }
        if (z.alertT > 0) z.alertT -= dt;
        if (dPlayer < 38 && (!hidden || dPlayer < 29)) hurtPlayer(z.x, z.y);
    }

    function updateQueen(dt) {
        var d = Math.sqrt(dist2(queen.x, queen.y, player.x, player.y));
        var frac = foods.length ? deliveredCount() / foods.length : 0;
        var phase = frac >= 0.75 ? 3 : (frac >= 0.4 ? 2 : 1);
        if (phase > queenPhase) {
            queenPhase = phase;
            toast = { text: phase === 2 ? '👑 Królowa jest zła!' : '👑 Królowa jest wściekła!', t: 0 };
            sfx('alert');
            burst(queen.x, queen.y - 40, '#fbbf24', 24, 150);
        }
        var sees = d < (hidden ? 105 : 355) && hasLineOfSight(queen.x, queen.y, player.x, player.y, 8);
        if (sees) {
            queen.mode = 'chase';
            queen.lastSeenX = player.x; queen.lastSeenY = player.y; queen.loseT = 0;
        } else if (queen.mode === 'chase') {
            queen.loseT += dt;
            if (queen.loseT > 2.6) { queen.mode = 'search'; queen.searchT = 2.2; }
        }
        var queenTargetX = null, queenTargetY = null, queenSpeed = 0;
        if (queen.mode === 'chase') {
            queenTargetX = queen.lastSeenX; queenTargetY = queen.lastSeenY;
            queenSpeed = (d > 125 ? 94 : 57) * (1 + (queenPhase - 1) * 0.2) * DIFF[settings.difficulty].z;
        } else if (queen.mode === 'search') {
            queen.searchT -= dt;
            queenTargetX = queen.lastSeenX; queenTargetY = queen.lastSeenY;
            queenSpeed = 72 * DIFF[settings.difficulty].z;
            if (queen.searchT <= 0 || dist2(queen.x, queen.y, queenTargetX, queenTargetY) < 42 * 42) queen.mode = 'return';
        } else if (queen.mode === 'return') {
            queenTargetX = queen.homeX; queenTargetY = queen.homeY;
            queenSpeed = 68 * DIFF[settings.difficulty].z;
            if (dist2(queen.x, queen.y, queenTargetX, queenTargetY) < 44 * 44) queen.mode = 'patrol';
        }
        if (queenTargetX !== null) {
            var speed = queenSpeed;
            var target = pathTarget(queen, queenTargetX, queenTargetY, 42, dt);
            var dx = target.x - queen.x, dy = target.y - queen.y;
            var td = Math.sqrt(dx * dx + dy * dy) || 1;
            queen.angle += clamp(angleDiff(Math.atan2(dy, dx), queen.angle), -2.5 * dt, 2.5 * dt);
            var desiredX = dx / td * speed, desiredY = dy / td * speed;
            queen.vx += clamp(desiredX - queen.vx, -360 * dt, 360 * dt);
            queen.vy += clamp(desiredY - queen.vy, -360 * dt, 360 * dt);
        } else {
            var qdamp = Math.exp(-4.5 * dt);
            queen.vx *= qdamp; queen.vy *= qdamp;
        }
        var beforeX = queen.x, beforeY = queen.y;
        moveEntity(queen, queen.vx * dt, queen.vy * dt, 46);
        queen.speedNow = dt > 0 ? Math.sqrt(dist2(queen.x, queen.y, beforeX, beforeY)) / dt : 0;
        queen.phase += Math.sqrt(dist2(queen.x, queen.y, beforeX, beforeY)) * 0.045;
        if (d < 66 && (!hidden || d < 44)) hurtPlayer(queen.x, queen.y);
        // ataque de anel de esporos
        if (queen.telegraph > 0) {
            queen.telegraph -= dt;
            if (queen.telegraph <= 0) {
                rings.push({ x: queen.x, y: queen.y, r: 46, hit: false });
                if (queenPhase >= 3) rings.push({ x: queen.x, y: queen.y, r: 16, hit: false });
                sfx('hurt');
                burst(queen.x, queen.y - 30, '#fcd9a8', 20, 150);
            }
        } else {
            queen.ringT -= dt;
            if (queen.ringT <= 0 && d < 300 && !hidden) {
                queen.telegraph = queenPhase >= 3 ? 0.7 : 0.85;
                queen.ringT = queenPhase >= 3 ? 4.6 : (queenPhase === 2 ? 5.6 : 6.5);
                sfx('alert');
            } else if (queen.ringT <= 0) {
                queen.ringT = 1.2;
            }
        }
    }

    function updateAmbient(dt) {
        if (reduced || state !== 'playing') return;
        ambientT -= dt;
        if (ambientT > 0 || particles.length > 118) return;
        ambientT = 0.16;
        if (zones && zones.length && Math.random() < 0.72) {
            var z = zones[Math.floor(Math.random() * zones.length)];
            particles.push({
                x: z.x + rand(-z.r * 0.65, z.r * 0.65), y: z.y + rand(-z.r * 0.45, z.r * 0.45),
                vx: rand(-8, 8), vy: rand(-28, -13), life: 1.05, t: 0, color: '#fdba74', r: rand(1.5, 3)
            });
        } else if (zombies && zombies.length) {
            var zb = zombies[Math.floor(Math.random() * zombies.length)];
            particles.push({
                x: zb.x + Math.cos(zb.angle) * 48, y: zb.y + Math.sin(zb.angle) * 48,
                vx: rand(-7, 7), vy: rand(-24, -11), life: 0.85, t: 0, color: '#fdba74', r: rand(1.4, 2.8)
            });
        }
    }
    function update(dt) {
        elapsed += dt;
        if (toast) { toast.t += dt; if (toast.t > 3.4) toast = null; }
        if (fsFlash > 0) fsFlash = Math.max(0, fsFlash - dt);
        if (shake > 0) shake = Math.max(0, shake - dt * 26);
        if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - dt * 1.4);
        if (startleT > 0) startleT = Math.max(0, startleT - dt);
        // In-place compaction avoids allocating new particle arrays every frame.
        for (var pi = particles.length - 1; pi >= 0; pi--) {
            var p = particles[pi];
            p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt;
            if (p.t >= p.life) { particles[pi] = particles[particles.length - 1]; particles.pop(); }
        }
        for (var fi = floaters.length - 1; fi >= 0; fi--) {
            var f = floaters[fi];
            f.t += dt; f.y -= 34 * dt;
            if (f.t >= 1.15) floaters.splice(fi, 1);
        }
        for (var ui = pulses.length - 1; ui >= 0; ui--) {
            pulses[ui].t += dt;
            pulses[ui].r += (pulses[ui].max - pulses[ui].r) * Math.min(1, dt * 7);
            if (pulses[ui].t > 0.55) pulses.splice(ui, 1);
        }
        if (freezeT > 0) { freezeT = Math.max(0, freezeT - dt); return; }
        if (state === 'banner') {
            bannerT += dt;
            if (bannerT > 3) state = 'playing';
            return;
        }
        if (state === 'countdown') {
            countdownT -= dt;
            if (countdownT <= 0) state = 'playing';
            return;
        }
        if (state !== 'playing') return;

        var L = LEVELS[level - 1];
        if (completingT > 0) {
            completingT -= dt;
            player.moving = false;
            player.speed = 0;
            if (completingT <= 0) state = 'leveldone';
            return;
        }
        stats.playTime += dt;
        levelT += dt;
        saveT += dt;
        if (saveT >= 5) { saveT = 0; saveAll(); }
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
        timeLeft -= dt;
        var timeExpired = timeLeft <= 0;
        if (timeExpired) timeLeft = 0;
        if (player.inv > 0) player.inv -= dt;
        if (speedT > 0) speedT -= dt;
        updateAmbient(dt);

        // Terrain and hiding are decided from Lina's actual position/speed.
        player.cover = coverAt(player.x, player.y);
        var terrainMul = 1;
        if (player.cover) {
            terrainMul = player.cover.type === 'vegetation' ? 0.62 : (player.cover.type === 'tunnel' ? 0.84 : 0.92);
        }
        var inPatch = false;
        for (var pai = patches.length - 1; pai >= 0; pai--) {
            var patch = patches[pai];
            patch.t += dt;
            if (patch.t >= patch.life) { patches.splice(pai, 1); continue; }
            if (patch.t > 0.7 && dist2(player.x, player.y, patch.x, patch.y) < Math.pow(patch.r - 6, 2)) inPatch = true;
        }
        if (inPatch) terrainMul = Math.min(terrainMul, 0.72);

        // Input: keyboard is digital; joystick/drag keep analogue magnitude.
        var ix = 0, iy = 0;
        if (keys['arrowleft'] || keys['a']) ix -= 1;
        if (keys['arrowright'] || keys['d']) ix += 1;
        if (keys['arrowup'] || keys['w']) iy -= 1;
        if (keys['arrowdown'] || keys['s']) iy += 1;
        if (joy.active) {
            var joyLen = Math.sqrt(joy.dx * joy.dx + joy.dy * joy.dy);
            if (joyLen > 0.14) {
                var joyStrength = clamp((joyLen - 0.14) / 0.86, 0, 1);
                ix = joy.dx / joyLen * joyStrength;
                iy = joy.dy / joyLen * joyStrength;
            } else { ix = 0; iy = 0; }
        } else if (pointer.down) {
            var pdx = pointer.x - player.x, pdy = pointer.y - player.y;
            var pd = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pd > 12) {
                var strength = clamp((pd - 12) / 82, 0, 1);
                ix = pdx / pd * strength;
                iy = pdy / pd * strength;
            }
        }
        var il = Math.sqrt(ix * ix + iy * iy);
        if (il > 1) { ix /= il; iy /= il; il = 1; }
        if (sprintT > 0) {
            sprintT -= dt;
            if (!reduced && Math.random() < 0.55 && particles.length < 130) {
                particles.push({ x: player.x + rand(-8, 8), y: player.y + rand(-6, 10), vx: -player.vx * 0.22, vy: rand(-13, 13), life: 0.4, t: 0, color: '#bae6fd', r: rand(2.2, 4.2) });
            }
        }
        if (sprintCd > 0) sprintCd -= dt;
        var carryMul = carrying ? FOOD_INFO[carrying.kind].speed : 1;
        var maxSpeed = 218 * carryMul * terrainMul;
        if (sprintT > 0) maxSpeed *= 1.48;
        if (speedT > 0) maxSpeed *= 1.27;
        maxSpeed = Math.min(maxSpeed, 365);
        var desiredVx = ix * maxSpeed, desiredVy = iy * maxSpeed;
        var currentSpeed = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
        var reversing = il > 0.05 && currentSpeed > 35 &&
            (player.vx * ix + player.vy * iy) / currentSpeed < -0.25;
        var accel = il > 0.05 ? (reversing ? 2050 : 1380) : 1780;
        accel *= 0.78 + carryMul * 0.22;
        var dvx = desiredVx - player.vx, dvy = desiredVy - player.vy;
        var dv = Math.sqrt(dvx * dvx + dvy * dvy);
        var maxDv = accel * dt;
        if (dv > maxDv && dv > 0) { dvx = dvx / dv * maxDv; dvy = dvy / dv * maxDv; }
        player.vx += dvx; player.vy += dvy;
        var beforeX = player.x, beforeY = player.y;
        var hit = moveEntity(player, (player.vx + player.kbx) * dt, (player.vy + player.kby) * dt, 22);
        if (hit) {
            var intoWall = player.vx * hit.x + player.vy * hit.y;
            if (intoWall < 0) {
                player.vx -= intoWall * hit.x;
                player.vy -= intoWall * hit.y;
            }
            var kbInto = player.kbx * hit.x + player.kby * hit.y;
            if (kbInto < 0) { player.kbx -= kbInto * hit.x; player.kby -= kbInto * hit.y; }
        }
        if (player.kbx || player.kby) {
            var kbDamp = Math.exp(-6.5 * dt);
            player.kbx *= kbDamp; player.kby *= kbDamp;
            if (Math.abs(player.kbx) < 4) player.kbx = 0;
            if (Math.abs(player.kby) < 4) player.kby = 0;
        }
        var travelled = Math.sqrt(dist2(player.x, player.y, beforeX, beforeY));
        player.speed = dt > 0 ? travelled / dt : 0;
        player.moving = player.speed > 18;
        if (player.moving) {
            var targetAngle = Math.atan2(player.y - beforeY, player.x - beforeX);
            var maxTurn = (player.speed < 70 ? 7.5 : 10.5) * dt;
            player.angle += clamp(angleDiff(targetAngle, player.angle), -maxTurn, maxTurn);
            var stepIndex = Math.floor(player.phase / Math.PI);
            player.phase += travelled * 0.082;
            if (Math.floor(player.phase / Math.PI) !== stepIndex)
                stepSound(Math.min(1, player.speed / 220));
        }
        player.cover = coverAt(player.x, player.y);
        hidden = !!(player.cover && coverEnergy > 0 && sprintT <= 0 &&
            player.speed < (player.cover.type === 'vegetation' ? 150 : 208));
        if (hidden) {
            coverEnergy = Math.max(0, coverEnergy - dt / 4.2);
            coverRestT = 0;
            if (coverEnergy <= 0 && !player.coverWarned) {
                player.coverWarned = true;
                floater(player.x, player.y - 48, 'Liście szeleszczą!', '#fde68a');
                pulse(player.x, player.y, 'rgba(253,230,138,', 70);
            }
        } else {
            coverRestT += dt;
            if (coverRestT > 0.8) coverEnergy = Math.min(1, coverEnergy + dt / 6);
            if (coverEnergy > 0.35) player.coverWarned = false;
        }

        if (!carrying) {
            for (var foi = 0; foi < foods.length; foi++) {
                var food = foods[foi];
                if (!food.taken && dist2(player.x, player.y, food.x, food.y) < 35 * 35) {
                    carrying = food;
                    sfx('click');
                    burst(food.x, food.y, '#fde68a', 9, 82);
                    pulse(food.x, food.y, 'rgba(253,230,138,', 54);
                    floater(food.x, food.y - 26, FOOD_INFO[food.kind].label + ' · do gniazda!', '#fef9c3');
                    break;
                }
            }
        } else if (dist2(player.x, player.y, nest.x, nest.y) < 62 * 62) {
            var delivered = carrying;
            carrying = null;
            delivered.taken = true;
            refreshObjectiveCache();
            stats.food++;
            combo = comboT > 0 ? combo + 1 : 1;
            comboT = 10;
            var comboBonus = combo >= 3 ? (combo - 2) * 5 : 0;
            var points = FOOD_INFO[delivered.kind].points;
            score += points + comboBonus;
            sfx('food');
            burst(nest.x, nest.y, '#86efac', 18, 120);
            pulse(nest.x, nest.y, 'rgba(134,239,172,', 76);
            floater(nest.x + 18, nest.y - 46, '+' + points + (comboBonus ? ' · Combo ×' + combo : ''), '#bbf7d0');
            saveAll();
            if (foods.every(function (o) { return o.taken; })) {
                var bonus = 100 + Math.round(timeLeft) * 5;
                score += bonus;
                lastStars = 1 + (timeLeft >= levelTimeTotal * 0.35 ? 1 : 0) + (!damageTaken ? 1 : 0);
                if (!stars[level] || lastStars > stars[level]) {
                    stars[level] = lastStars;
                    try { localStorage.setItem('forager-stars', JSON.stringify(stars)); } catch (e) {}
                }
                if (level < 10 && unlocked < level + 1) {
                    unlocked = level + 1;
                    try { localStorage.setItem('forager-unlocked', unlocked); } catch (e) {}
                }
                if (!bestTimes[level] || levelT < bestTimes[level]) {
                    bestTimes[level] = Math.round(levelT * 10) / 10;
                    try { localStorage.setItem('forager-best-times', JSON.stringify(bestTimes)); } catch (e) {}
                }
                if (level >= 10 && runStartLevel === 1 && score > best) { best = score; try { localStorage.setItem('forager-best', best); } catch (e) {} }
                if (queen) { queen.fallen = true; unlock('queen'); }
                stats.completed++;
                if (level === 1) unlock('first');
                if (lastStars === 3) unlock('untouched');
                if (totalStars() >= 10) unlock('stars10');
                saveAll();
                track('forager_level_complete', { level: level, stars: lastStars, score: score, seconds: Math.round(levelT) });
                completingT = reduced ? 0.25 : 0.85;
                player.vx = 0; player.vy = 0; player.kbx = 0; player.kby = 0;
                clearInputs();
                sfx('done');
                burst(player.x, player.y - 10, '#86efac', 34, 190);
                burst(nest.x, nest.y - 10, '#fde68a', 24, 160);
                pulse(player.x, player.y, 'rgba(134,239,172,', 96);
                floater(player.x, player.y - 44, '+' + bonus + ' bonusu', '#86efac');
            }
        }
        items.forEach(function (it) {
            if (!it.taken && dist2(player.x, player.y, it.x, it.y) < 35 * 35) {
                it.taken = true;
                stats.items++;
                if (stats.items >= 5) unlock('treasure');
                saveAll();
                sfx('food');
                pulse(it.x, it.y, 'rgba(165,243,252,', 62);
                if (it.kind === 'leaf') {
                    if (hearts < 3) { hearts++; floater(it.x, it.y - 20, '+1 ❤️', '#86efac'); }
                    else { score += 50; floater(it.x, it.y - 20, '+50', '#86efac'); }
                    burst(it.x, it.y, '#86efac', 16, 110);
                } else if (it.kind === 'crystal') {
                    score += 100;
                    floater(it.x, it.y - 20, '+100 💎', '#a5f3fc');
                    burst(it.x, it.y, '#a5f3fc', 18, 125);
                } else if (it.kind === 'speed') {
                    speedT = 6;
                    score += 25;
                    floater(it.x, it.y - 20, '⚡ Przyspieszenie!', '#bae6fd');
                    burst(it.x, it.y, '#bae6fd', 20, 135);
                } else if (it.kind === 'flower') {
                    score += 175;
                    timeLeft += 6;
                    if (hearts < 3 && level >= 7) hearts++;
                    floater(it.x, it.y - 20, '🌸 Rzadki kwiat · +175 · +6s', '#fde68a');
                    burst(it.x, it.y, '#fde68a', 24, 145);
                } else {
                    timeLeft += 8;
                    floater(it.x, it.y - 20, '+8s 💧', '#93c5fd');
                    burst(it.x, it.y, '#93c5fd', 16, 110);
                }
            }
        });

        var sporeExposure = inPatch;
        zones.forEach(function (z) {
            z.r = L.fungus && !reduced ? z.rBase * (1 + Math.sin(elapsed * 1.25 + z.seed) * 0.07) : z.rBase;
            if (L.fungus) {
                z.burstT -= dt;
                if (z.burstPhase === 0 && z.burstT <= 0.85) {
                    z.burstPhase = 1;
                    if (dist2(player.x, player.y, z.x, z.y) < Math.pow(z.r + 95, 2)) sfx('alert');
                } else if (z.burstPhase === 1 && z.burstT <= 0) {
                    z.burstPhase = 2;
                    z.burstT = 1.25;
                    burst(z.x, z.y, '#fdba74', 18, 125);
                    pulse(z.x, z.y, 'rgba(251,146,60,', z.r + 42);
                } else if (z.burstPhase === 2 && z.burstT <= 0) {
                    z.burstPhase = 0;
                    z.burstT = rand(6.5, 10.5);
                }
            }
            var dz = Math.sqrt(dist2(player.x, player.y, z.x, z.y));
            if (dz < z.r - 12) hurtPlayer(z.x, z.y);
            else if (z.burstPhase === 2 && dz < z.r + 34) sporeExposure = true;
        });
        if (sporeExposure && player.inv <= 0) {
            exposure += dt;
            if (exposure > 0.72) {
                exposure = 0;
                floater(player.x, player.y - 48, 'Za dużo zarodników!', '#fdba74');
                hurtPlayer(player.x + Math.cos(player.angle) * 24, player.y + Math.sin(player.angle) * 24);
            }
        } else exposure = Math.max(0, exposure - dt * 1.8);
        if (queen && !queen.fallen) updateQueen(dt);
        for (var ri = rings.length - 1; ri >= 0; ri--) {
            var ring = rings[ri];
            ring.r += 215 * dt;
            var rd = Math.sqrt(dist2(player.x, player.y, ring.x, ring.y));
            if (!ring.hit && Math.abs(rd - ring.r) < 16) {
                ring.hit = true;
                hurtPlayer(ring.x, ring.y);
            }
            if (ring.r >= 205) rings.splice(ri, 1);
        }
        dangerLevel = 0;
        zombies.forEach(function (z) {
            updateZombie(z, dt, L);
            var zd = Math.sqrt(dist2(z.x, z.y, player.x, player.y));
            if (z.mode === 'chase') dangerLevel = Math.max(dangerLevel, clamp(1 - zd / 330, 0.35, 1));
            else if (z.mode === 'search') dangerLevel = Math.max(dangerLevel, 0.45);
            else if (zd < 118) dangerLevel = Math.max(dangerLevel, 0.3);
        });
        if (queen && !queen.fallen && dist2(queen.x, queen.y, player.x, player.y) < 300 * 300) {
            dangerLevel = Math.max(dangerLevel, 0.72);
        }
        if (timeExpired && state === 'playing' && completingT <= 0) {
            deathCause = 'time';
            state = 'gameover';
            track('forager_game_over', { level: level, cause: deathCause, score: score });
            sfx('over');
        }
    }

    // ---------- desenho ----------
    var ANT_HEALTHY = { body: '#2b2b30', dark: '#17171b', light: '#55555e', leg: '#3a3a41' };
    var ANT_ZOMBIE = { body: '#33302a', dark: '#1c1a16', light: '#5c574c', leg: '#403c33' };

    function drawFungusBall(x, y, t, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        var sway = Math.sin(t * 2.1) * 5;
        ctx.strokeStyle = '#a85a32';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(4 + sway * 0.4, -34, 8 + sway, -62);
        ctx.stroke();
        ctx.save();
        ctx.translate(8 + sway, -62);
        var og = ctx.createRadialGradient(-6, -7, 3, 0, 0, 20);
        og.addColorStop(0, '#f6b26b');
        og.addColorStop(0.6, '#e07f2e');
        og.addColorStop(1, '#b45a17');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(0, 0, 17.5, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(120,55,10,.55)';
        for (var i = 0; i < 22; i++) {
            var a = i * 2.4, rr = 4 + (i * 37 % 12);
            ctx.beginPath();
            ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.92, 1.7, 0, 6.29);
            ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,240,220,.75)';
        ctx.beginPath(); ctx.ellipse(-6, -8, 6, 3.6, -0.5, 0, 6.29); ctx.fill();
        ctx.restore();
        for (var s = 0; s < 7; s++) {
            var ph = (t * 0.32 + s / 7) % 1;
            var sx = 8 + sway + Math.sin(s * 2.7 + t) * 13;
            var sy = -56 + ph * 74;
            ctx.globalAlpha = (1 - ph) * 0.75;
            ctx.fillStyle = '#fcd9a8';
            ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, 6.29); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    function drawAntTop(x, y, angle, phase, zombie, alpha, scale, opts) {
        opts = opts || {};
        var antKey = opts.queen ? 'queen' : (zombie ? 'zombie' : 'lina');
        if (imgReady(antKey)) {
            if (!SPRITES[antKey]) makeSprite(antKey);
            var sprite = SPRITES[antKey];
            var im = sprite ? sprite.canvas : IMG[antKey];
            var srcX = sprite ? sprite.x : 0, srcY = sprite ? sprite.y : 0;
            var srcW = sprite ? sprite.w : im.naturalWidth, srcH = sprite ? sprite.h : im.naturalHeight;
            var fullW = sprite ? sprite.iw : im.naturalWidth, fullH = sprite ? sprite.ih : im.naturalHeight;
            var ah = 108 * scale, aw = ah * fullW / fullH;
            var cropW = aw * srcW / fullW, cropH = ah * srcH / fullH;
            var cropCx = (srcX + srcW / 2 - fullW / 2) / fullW * aw;
            var cropCy = (srcY + srcH / 2 - fullH / 2) / fullH * ah;
            var breathe2 = opts.idle ? 1 + Math.sin(elapsed * 2.6) * 0.018 : 1;
            var gait = opts.idle ? 0 : Math.min(1, (opts.speed || 120) / 200);
            var phGait = phase * 1.9;
            var swayX = Math.sin(phGait) * 2.1 * gait * scale;
            var bobY = Math.abs(Math.cos(phGait)) * 1.7 * gait * scale;
            var roll = Math.sin(phGait) * 0.035 * gait;
            ctx.save();
            ctx.translate(x + Math.cos(angle + Math.PI / 2) * swayX, y + Math.sin(angle + Math.PI / 2) * swayX - bobY);
            ctx.rotate(angle + Math.PI / 2 + roll);
            ctx.scale(breathe2, breathe2 * (1 - Math.abs(Math.cos(phGait)) * 0.012 * gait));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(0,0,0,.20)';
            ctx.beginPath(); ctx.ellipse(2, 6 + bobY, aw * (0.27 - Math.abs(Math.cos(phGait)) * 0.02 * gait), ah * 0.38, 0, 0, 6.29); ctx.fill();
            var ph = opts.idle ? elapsed * 3.2 : phase * 1.9;
            var amp = (opts.idle ? 0.9 : 2.2 + gait * 1.7) * scale;
            // Fewer, larger tiles on small screens; same leg-wave identity.
            var cols = 16;
            var rows = 24;
            var tw = cropW / cols, th = cropH / rows;
            for (var r2 = 0; r2 < rows; r2++) {
                for (var c2 = 0; c2 < cols; c2++) {
                    var u = c2 / cols, v = r2 / rows;
                    var leg = Math.abs(u - 0.5) * 2;
                    var legW = Math.max(0, leg - 0.34) / 0.66;
                    legW = legW * legW * (3 - 2 * legW);
                    var pair = v < 0.42 ? 0 : (v < 0.62 ? 1 : 2);
                    var tripod = ((pair + (u < 0.5 ? 0 : 1)) % 2) * Math.PI;
                    var cyc = ((ph + tripod) % (Math.PI * 2)) / (Math.PI * 2);
                    var swingPhase = cyc < 0.5;
                    var t01 = swingPhase ? cyc * 2 : (cyc - 0.5) * 2;
                    var stride = swingPhase
                        ? -1 + 2 * (t01 * t01 * (3 - 2 * t01))
                        : 1 - 2 * t01;
                    var lift = swingPhase ? Math.sin(t01 * Math.PI) : 0;
                    var bodyW = 1 - legW;
                    var offX = Math.sin(ph) * amp * 0.16 * bodyW
                        + (u < 0.5 ? -1 : 1) * lift * amp * 0.34 * legW
                        + (v < 0.22 ? Math.sin(ph - 0.9) * amp * 0.5 * (0.22 - v) * 4.5 : 0);
                    var offY = stride * amp * 1.55 * legW
                        - lift * amp * 0.22 * legW
                        + Math.sin(ph + (v - 0.5) * 2.2) * amp * 0.14 * bodyW;
                    ctx.drawImage(im, srcX + u * srcW, srcY + v * srcH,
                        srcW / cols + 1, srcH / rows + 1,
                        cropCx - cropW / 2 + c2 * tw + offX,
                        cropCy - cropH / 2 + r2 * th + offY, tw + 1.2, th + 1.2);
                }
            }
            ctx.restore();
            return;
        }
        var d = zombie ? ANT_ZOMBIE : ANT_HEALTHY;
        var breathe = opts.idle ? 1 + Math.sin(elapsed * 2.6) * 0.018 : 1;
        var startle = opts.startle ? 1 + Math.sin(Math.min(1, startleT / 0.5) * Math.PI) * 0.09 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.PI / 2);
        ctx.scale(scale * breathe * startle, scale * breathe * startle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(0,0,0,.26)';
        ctx.beginPath(); ctx.ellipse(3, 8, 24, 36, 0, 0, 6.29); ctx.fill();

        var hipY = [-8, 2, 12];
        for (var side = -1; side <= 1; side += 2) {
            for (var i = 0; i < 3; i++) {
                var swing = opts.idle
                    ? Math.sin(elapsed * 1.6 + i * 2.1 + side) * 1.6
                    : Math.sin(phase + i * 2.1 + (side > 0 ? Math.PI : 0)) * 7;
                var hx = side * 7, hy = hipY[i];
                var kx = side * 27, ky = hy - 9 + i * 3;
                var fx = side * 40, fy = hy - 16 + i * 13 + swing;
                ctx.strokeStyle = d.leg;
                ctx.lineWidth = 4.6;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(hx, hy);
                ctx.lineTo(kx, ky);
                ctx.lineTo(fx, fy);
                ctx.stroke();
            }
        }

        // abdómen com balanço ao andar
        ctx.save();
        ctx.translate(0, 8);
        ctx.rotate(opts.idle ? Math.sin(elapsed * 1.8) * 0.02 : Math.sin(phase * 0.5) * 0.055);
        ctx.translate(0, -8);
        var ag = ctx.createRadialGradient(-7, 12, 4, 0, 24, 34);
        ag.addColorStop(0, d.light);
        ag.addColorStop(0.55, d.body);
        ag.addColorStop(1, d.dark);
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.ellipse(0, 25, 17.5, 24, 0, 0, 6.29); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.28)';
        ctx.lineWidth = 2;
        [16, 26, 36].forEach(function (sy) {
            ctx.beginPath();
            ctx.moveTo(-14, sy);
            ctx.quadraticCurveTo(0, sy + 5, 14, sy);
            ctx.stroke();
        });
        ctx.fillStyle = 'rgba(255,255,255,.26)';
        ctx.save();
        ctx.translate(-6.5, 13);
        ctx.rotate(0.45);
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 11, 0, 0, 6.29); ctx.fill();
        ctx.restore();
        ctx.restore();

        ctx.fillStyle = d.body;
        ctx.beginPath(); ctx.ellipse(0, 2, 9.5, 13, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.ellipse(-3, -2, 3.4, 6, 0.3, 0, 6.29); ctx.fill();

        // cabeça com micro-movimento
        ctx.save();
        ctx.translate(Math.sin(elapsed * 2.2 + phase) * 0.7, 0);
        var hg = ctx.createRadialGradient(-8, -26, 4, 0, -17, 26);
        hg.addColorStop(0, d.light);
        hg.addColorStop(0.55, d.body);
        hg.addColorStop(1, d.dark);
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.ellipse(0, -17, 16.5, 15, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.24)';
        ctx.save();
        ctx.translate(-6, -25);
        ctx.rotate(0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 8.5, 0, 0, 6.29); ctx.fill();
        ctx.restore();
        ctx.fillStyle = d.dark;
        [-1, 1].forEach(function (side) {
            ctx.beginPath();
            ctx.moveTo(side * 6, -29);
            ctx.lineTo(side * 11, -41);
            ctx.lineTo(side * 2.5, -32);
            ctx.closePath(); ctx.fill();
        });
        [-1, 1].forEach(function (side) {
            ctx.fillStyle = zombie ? '#d8ffb0' : '#fff';
            var eyeR = opts.startle ? 1.25 : 1;
            ctx.beginPath(); ctx.ellipse(side * 9.5, -21, 4.4 * eyeR, 5.6 * eyeR, side * 0.25, 0, 6.29); ctx.fill();
            if (zombie) {
                ctx.fillStyle = '#3d5a1e';
                ctx.beginPath(); ctx.arc(side * 9.5, -21, 1.9, 0, 6.29); ctx.fill();
            }
        });
        ctx.restore();

        // antenas: inclinam com a velocidade / susto
        var lean = opts.lean || 0;
        var sway = Math.sin(elapsed * 3.2) * 2.4;
        [-1, 1].forEach(function (side) {
            var droop = zombie ? 13 : 0;
            var tipX = side * (21 + sway * side) + lean * 6;
            var tipY = -46 + droop + Math.abs(lean) * 5 - (opts.startle ? 5 : 0);
            ctx.strokeStyle = d.leg;
            ctx.lineWidth = 3.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(side * 5, -30);
            ctx.quadraticCurveTo(side * 15 + lean * 3, -42 + droop * 0.4, tipX, tipY);
            ctx.stroke();
            ctx.fillStyle = d.body;
            ctx.save();
            ctx.translate(tipX + side * 5, tipY - 4 + droop * 0.3);
            ctx.rotate(side * (zombie ? 1.15 : 0.72) + lean * 0.3);
            ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.6, 0, 0, 6.29); ctx.fill();
            ctx.restore();
        });

        if (!zombie) {
            ctx.save();
            ctx.translate(7, -27);
            ctx.rotate(0.7 + Math.sin(elapsed * 2.6) * 0.1);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(0, -6, 4.6, 8.5, 0, 0, 6.29); ctx.fill();
            ctx.strokeStyle = 'rgba(5,46,22,.5)';
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -13); ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        if (zombie) {
            var headX = x + Math.cos(angle) * 17 * scale;
            var headY = y + Math.sin(angle) * 17 * scale;
            ctx.save();
            ctx.globalAlpha = alpha;
            drawFungusBall(headX, headY - 4, elapsed + phase, scale * 0.92);
            ctx.restore();
        }
    }

    function drawNest() {
        ctx.save();
        ctx.translate(nest.x, nest.y);
        if (carrying && !reduced) {
            ctx.globalAlpha = 0.45 + Math.sin(elapsed * 5) * 0.2;
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 52 + Math.sin(elapsed * 5) * 4, 0, 6.29); ctx.stroke();
            ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.beginPath(); ctx.ellipse(3, 24, 48, 13, 0, 0, 6.29); ctx.fill();
        if (imgReady('nest')) {
            drawImgFit('nest', 0, 2, 132, 122);
            ctx.fillStyle = '#fef9c3';
            ctx.font = '800 13px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('GNIAZDO', 0, 62);
            ctx.restore();
            return;
        }
        var ng = ctx.createRadialGradient(-12, -18, 5, 0, 4, 54);
        ng.addColorStop(0, '#a16207');
        ng.addColorStop(0.55, '#713f12');
        ng.addColorStop(1, '#422006');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.ellipse(0, 8, 48, 34, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#170c02';
        ctx.beginPath(); ctx.ellipse(8, 4, 24, 18, 0, 0, 6.29); ctx.fill();
        ctx.strokeStyle = 'rgba(254,243,199,.55)';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(8, 4, 24, 18, 0, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
        ctx.fillStyle = '#22c55e';
        [[-34, -16, -0.7], [-18, -27, -0.25], [30, -20, 0.65]].forEach(function (leaf) {
            ctx.save();
            ctx.translate(leaf[0], leaf[1]);
            ctx.rotate(leaf[2]);
            ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, 6.29); ctx.fill();
            ctx.restore();
        });
        ctx.fillStyle = '#fef9c3';
        ctx.font = '800 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GNIAZDO', 0, 48);
        ctx.restore();
    }
    function drawObstacles() {
        obstacles.forEach(function (o) {
            ctx.save();
            ctx.fillStyle = 'rgba(0,0,0,.28)';
            ctx.beginPath(); ctx.roundRect(o.x + 4, o.y + 7, o.w, o.h, 16); ctx.fill();
            if ((o.type === 'log' || o.type === 'root') && imgReady('log')) {
                var oim = IMG.log;
                ctx.save();
                ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
                if (o.h > o.w) ctx.rotate(Math.PI / 2);
                var ow = o.h > o.w ? o.h : o.w;
                var oh = o.h > o.w ? o.w : o.h;
                if (o.type === 'root') {
                    // A root is a darker, mossy crop of the same realistic bark,
                    // never the flat brown plank used as a loading fallback.
                    ctx.filter = 'brightness(.68) saturate(.78) contrast(1.12)';
                    ctx.drawImage(oim, 52, 14, 336, 104, -ow / 2 - 5, -oh / 2 - 7, ow + 10, oh + 14);
                    ctx.filter = 'brightness(.5) saturate(.7)';
                    ctx.globalAlpha = 0.42;
                    ctx.drawImage(oim, 120, 42, 250, 62, -ow / 2 + 4, -oh / 2 + 3, ow - 8, oh - 4);
                    ctx.globalAlpha = 1;
                    ctx.filter = 'none';
                } else {
                    ctx.drawImage(oim, -ow / 2 - 4, -oh / 2 - 6, ow + 8, oh + 12);
                }
                ctx.restore();
                ctx.restore();
                return;
            }
            if (o.type === 'rock' && imgReady('rock')) {
                var rim = IMG.rock;
                ctx.drawImage(rim, o.x - 4, o.y - 6, o.w + 8, o.h + 12);
                ctx.restore();
                return;
            }
            if (o.type === 'log' || o.type === 'root') {
                var lg = ctx.createLinearGradient(o.x, o.y, o.x, o.y + o.h);
                lg.addColorStop(0, '#8a5a2b');
                lg.addColorStop(0.5, '#65401d');
                lg.addColorStop(1, '#3f2712');
                ctx.fillStyle = lg;
                ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 16); ctx.fill();
                if (o.type === 'root') {
                    ctx.strokeStyle = 'rgba(62,36,16,.72)';
                    ctx.lineWidth = 3;
                    for (var rb = 0; rb < 5; rb++) {
                        var rbx = o.x + o.w * (0.16 + rb * 0.17), rby = o.y + o.h / 2;
                        ctx.beginPath(); ctx.moveTo(rbx, rby);
                        ctx.quadraticCurveTo(rbx + Math.sin(o.seed + rb) * 18, rby + (rb % 2 ? 22 : -22), rbx + Math.cos(o.seed + rb) * 28, rby + (rb % 2 ? 18 : -18));
                        ctx.stroke();
                    }
                }
                ctx.strokeStyle = 'rgba(254,243,199,.28)';
                ctx.lineWidth = 2;
                var horizontal = o.w >= o.h;
                for (var i = 1; i <= 3; i++) {
                    ctx.beginPath();
                    if (horizontal) {
                        ctx.moveTo(o.x + 12, o.y + o.h * i / 4);
                        ctx.quadraticCurveTo(o.x + o.w / 2, o.y + o.h * i / 4 + 4, o.x + o.w - 12, o.y + o.h * i / 4);
                    } else {
                        ctx.moveTo(o.x + o.w * i / 4, o.y + 12);
                        ctx.quadraticCurveTo(o.x + o.w * i / 4 + 4, o.y + o.h / 2, o.x + o.w * i / 4, o.y + o.h - 12);
                    }
                    ctx.stroke();
                }
                ctx.fillStyle = '#c89b62';
                ctx.beginPath(); ctx.ellipse(horizontal ? o.x + 13 : o.x + o.w / 2, horizontal ? o.y + o.h / 2 : o.y + 13, horizontal ? 9 : 12, horizontal ? 12 : 9, 0, 0, 6.29); ctx.fill();
                ctx.strokeStyle = 'rgba(101,64,29,.8)';
                ctx.beginPath(); ctx.ellipse(horizontal ? o.x + 13 : o.x + o.w / 2, horizontal ? o.y + o.h / 2 : o.y + 13, 5, 6, 0, 0, 6.29); ctx.stroke();
            } else {
                var rg = ctx.createRadialGradient(o.x + o.w * 0.35, o.y + 10, 4, o.x + o.w / 2, o.y + o.h / 2, o.w * 0.65);
                rg.addColorStop(0, '#cbd5d1');
                rg.addColorStop(0.55, '#7d8a86');
                rg.addColorStop(1, '#46534f');
                ctx.fillStyle = rg;
                ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 20); ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,.35)';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(o.x + 14, o.y + o.h * 0.35); ctx.lineTo(o.x + o.w * 0.45, o.y + 12); ctx.lineTo(o.x + o.w - 16, o.y + o.h * 0.42); ctx.stroke();
                ctx.fillStyle = 'rgba(74,222,128,.5)';
                ctx.beginPath(); ctx.ellipse(o.x + o.w * 0.72, o.y + 12, 13, 5, -0.3, 0, 6.29); ctx.fill();
            }
            ctx.restore();
        });
    }

    function drawCoverShape(c, overlay, forCache) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(Math.sin(c.seed) * 0.16);
        var pulseCover = hidden && player && player.cover === c;
        if (!overlay) {
            ctx.fillStyle = 'rgba(0,0,0,.24)';
            ctx.beginPath(); ctx.ellipse(4, c.h * 0.34, c.w * 0.48, c.h * 0.2, 0, 0, 6.29); ctx.fill();
        }
        if (c.type === 'tunnel') {
            if (imgReady('log')) {
                ctx.save();
                ctx.globalAlpha = overlay ? 0.72 : 1;
                ctx.beginPath(); ctx.ellipse(0, 0, c.w / 2, c.h / 2, 0, 0, 6.29); ctx.clip();
                ctx.filter = 'brightness(.82) saturate(.9) contrast(1.05)';
                drawImgFit('log', 0, 0, c.w * 1.18, c.h * 1.55);
                ctx.filter = 'none';
                var shade = ctx.createRadialGradient(0, 0, c.w * 0.18, 0, 0, c.w * 0.58);
                shade.addColorStop(0, 'rgba(0,0,0,0)');
                shade.addColorStop(1, 'rgba(0,0,0,.42)');
                ctx.fillStyle = shade;
                ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
                ctx.restore();
            } else {
                var tg = ctx.createRadialGradient(-c.w * 0.18, -c.h * 0.2, 5, 0, 0, c.w * 0.55);
                tg.addColorStop(0, overlay ? 'rgba(146,96,52,.72)' : '#8a5a2b');
                tg.addColorStop(0.65, overlay ? 'rgba(101,64,29,.62)' : '#65401d');
                tg.addColorStop(1, overlay ? 'rgba(63,39,18,.45)' : '#3f2712');
                ctx.fillStyle = tg;
                ctx.beginPath(); ctx.ellipse(0, 0, c.w / 2, c.h / 2, 0, 0, 6.29); ctx.fill();
            }
            ctx.fillStyle = overlay ? 'rgba(12,7,3,.58)' : '#120a04';
            ctx.beginPath(); ctx.ellipse(-c.w * 0.22, 0, c.w * 0.17, c.h * 0.28, 0, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.ellipse(c.w * 0.24, 0, c.w * 0.17, c.h * 0.28, 0, 0, 6.29); ctx.fill();
            ctx.strokeStyle = 'rgba(254,243,199,.42)';
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.ellipse(-c.w * 0.22, 0, c.w * 0.17, c.h * 0.28, 0, Math.PI, Math.PI * 1.85); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(c.w * 0.24, 0, c.w * 0.17, c.h * 0.28, 0, Math.PI, Math.PI * 1.85); ctx.stroke();
        } else {
            var leafCount = c.type === 'vegetation' ? 17 : 9;
            for (var i = 0; i < leafCount; i++) {
                var a = c.seed + i * 2.399;
                var rr = (i % 5) / 5;
                var lx = Math.cos(a) * c.w * 0.34 * rr;
                var ly = Math.sin(a) * c.h * 0.34 * rr;
                ctx.save();
                ctx.translate(lx, ly);
                ctx.rotate(a + Math.sin(elapsed * 1.4 + i) * (reduced ? 0 : 0.035));
                ctx.globalAlpha = overlay ? 0.62 : 0.94;
                if (imgReady('leaf')) {
                    drawImgFit('leaf', 0, 0, c.w * (c.type === 'vegetation' ? 0.52 : 0.62), c.h * 0.72);
                } else {
                    ctx.fillStyle = i % 3 === 0 ? '#2f9e44' : (i % 3 === 1 ? '#1f7a38' : '#57b75e');
                    ctx.beginPath(); ctx.ellipse(0, 0, c.w * (c.type === 'vegetation' ? 0.24 : 0.3), c.h * 0.22, 0, 0, 6.29); ctx.fill();
                    ctx.strokeStyle = 'rgba(5,46,22,.45)';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath(); ctx.moveTo(-c.w * 0.22, 0); ctx.lineTo(c.w * 0.22, 0); ctx.stroke();
                }
                ctx.restore();
            }
        }
        if (!overlay && !forCache) {
            ctx.globalAlpha = pulseCover ? 0.95 : 0.58;
            ctx.strokeStyle = pulseCover ? '#bbf7d0' : 'rgba(187,247,208,.55)';
            ctx.lineWidth = pulseCover ? 3 : 2;
            ctx.setLineDash([8, 7]);
            ctx.beginPath(); ctx.ellipse(0, 0, c.w / 2 + 4, c.h / 2 + 4, 0, 0, 6.29); ctx.stroke();
            ctx.setLineDash([]);
            ctx.globalAlpha = 1;
            ctx.fillStyle = 'rgba(240,253,244,.9)';
            ctx.font = '800 11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(c.type === 'tunnel' ? 'TUNEL' : (c.type === 'vegetation' ? 'GĘSTE LIŚCIE' : 'KRYJÓWKA'), 0, c.h / 2 + 17);
        }
        ctx.restore();
    }
    function drawCover(c, overlay) {
        var imageKey = c.type === 'tunnel' ? 'log' : 'leaf';
        if (overlay || !imgReady(imageKey)) { drawCoverShape(c, overlay, false); return; }
        if (!c._cache) {
            var cache = document.createElement('canvas');
            cache.width = Math.ceil(c.w + 40);
            cache.height = Math.ceil(c.h + 56);
            var mainCtx = ctx;
            ctx = cache.getContext('2d');
            ctx.translate(cache.width / 2, cache.height / 2 - 10);
            var ox = c.x, oy = c.y;
            c.x = 0; c.y = 0;
            drawCoverShape(c, false, true);
            c.x = ox; c.y = oy;
            ctx = mainCtx;
            c._cache = cache;
        }
        ctx.drawImage(c._cache, c.x - c._cache.width / 2, c.y - c._cache.height / 2 + 10);
        var pulseCover = hidden && player && player.cover === c;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(Math.sin(c.seed) * 0.16);
        ctx.globalAlpha = pulseCover ? 0.95 : 0.58;
        ctx.strokeStyle = pulseCover ? '#bbf7d0' : 'rgba(187,247,208,.55)';
        ctx.lineWidth = pulseCover ? 3 : 2;
        ctx.setLineDash([8, 7]);
        ctx.beginPath(); ctx.ellipse(0, 0, c.w / 2 + 4, c.h / 2 + 4, 0, 0, 6.29); ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(240,253,244,.9)';
        ctx.font = '800 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.type === 'tunnel' ? 'TUNEL' : (c.type === 'vegetation' ? 'GĘSTE LIŚCIE' : 'KRYJÓWKA'), 0, c.h / 2 + 17);
        ctx.restore();
    }
    function drawPatch(patch) {
        var fadeIn = clamp(patch.t / 0.7, 0, 1);
        var fadeOut = clamp((patch.life - patch.t) / 1.4, 0, 1);
        var a = Math.min(fadeIn, fadeOut);
        ctx.save();
        ctx.globalAlpha = a;
        var g = ctx.createRadialGradient(patch.x, patch.y, 3, patch.x, patch.y, patch.r);
        g.addColorStop(0, 'rgba(251,146,60,.42)');
        g.addColorStop(0.68, 'rgba(234,88,12,.28)');
        g.addColorStop(1, 'rgba(234,88,12,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(patch.x, patch.y, patch.r, 0, 6.29); ctx.fill();
        ctx.strokeStyle = patch.t < 0.7 ? 'rgba(253,224,71,.9)' : 'rgba(251,146,60,.72)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = reduced ? 0 : -elapsed * 14;
        ctx.beginPath(); ctx.arc(patch.x, patch.y, patch.r - 5, 0, 6.29); ctx.stroke();
        ctx.setLineDash([]);
        for (var i = 0; i < 7; i++) {
            var ang = patch.seed + i * 2.4;
            ctx.fillStyle = 'rgba(255,237,213,.75)';
            ctx.beginPath();
            ctx.arc(patch.x + Math.cos(ang) * patch.r * 0.48, patch.y + Math.sin(ang) * patch.r * 0.4, 2.2, 0, 6.29);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawFood(f) {
        var bob = reduced ? 0 : Math.sin(elapsed * 3 + f.seed) * 3;
        ctx.save();
        ctx.translate(f.x, f.y + bob);
        var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
        halo.addColorStop(0, 'rgba(253,230,138,.22)');
        halo.addColorStop(1, 'rgba(253,230,138,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(0, 14 - bob, 13, 4.5, 0, 0, 6.29); ctx.fill();
        if (imgReady(f.kind)) {
            ctx.save();
            ctx.rotate(Math.sin(f.seed) * 0.35);
            drawImgFit(f.kind, 0, 0, 46, 46);
            ctx.restore();
            ctx.restore();
            return;
        }
        if (f.kind === 'berry') {
            ctx.fillStyle = '#c026d3';
            [[0, 1, 12], [-9, 6, 8.5], [9, 6, 8.5]].forEach(function (c) {
                ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.29); ctx.fill();
            });
            ctx.fillStyle = 'rgba(255,255,255,.55)';
            ctx.beginPath(); ctx.arc(-4.5, -3.5, 3.8, 0, 6.29); ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(3, -11, 7, 3.8, 0.6, 0, 6.29); ctx.fill();
        } else if (f.kind === 'seed') {
            ctx.fillStyle = '#d97706';
            ctx.beginPath(); ctx.ellipse(0, 1, 10, 14, 0.4, 0, 6.29); ctx.fill();
            ctx.strokeStyle = 'rgba(120,53,15,.7)';
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(2, 1, 7, 11); ctx.stroke();
            ctx.fillStyle = 'rgba(255,240,200,.6)';
            ctx.beginPath(); ctx.ellipse(-4, -5, 3.4, 6, 0.4, 0, 6.29); ctx.fill();
        } else if (f.kind === 'crumb') {
            ctx.fillStyle = '#e7c07a';
            ctx.beginPath();
            ctx.moveTo(-12, 7); ctx.lineTo(-6, -8); ctx.lineTo(6, -11);
            ctx.lineTo(13, 2); ctx.lineTo(7, 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(146,90,30,.65)';
            [[-4, 1], [4, -4], [6, 5]].forEach(function (c) {
                ctx.beginPath(); ctx.arc(c[0], c[1], 2.2, 0, 6.29); ctx.fill();
            });
        } else {
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(0, 2, 13, 0, 6.29); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.5)';
            ctx.beginPath(); ctx.arc(-4.5, -3, 4, 0, 6.29); ctx.fill();
            ctx.strokeStyle = '#7c4a21';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(2, -16, 6, -18); ctx.stroke();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(9, -15, 7.5, 4, 0.5, 0, 6.29); ctx.fill();
        }
        ctx.restore();
    }

    function drawItem(it) {
        var bob = reduced ? 0 : Math.sin(elapsed * 3.4 + it.seed) * 3.5;
        ctx.save();
        ctx.translate(it.x, it.y + bob);
        var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
        halo.addColorStop(0, 'rgba(255,255,255,.42)');
        halo.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(0, 15 - bob, 12, 4.2, 0, 0, 6.29); ctx.fill();
        var itemImg = it.kind === 'speed' ? 'sugar' : it.kind;
        if (imgReady(itemImg)) {
            drawImgFit(itemImg, 0, 0, 50, 50);
            if (it.kind === 'speed') {
                ctx.fillStyle = '#075985';
                ctx.beginPath(); ctx.arc(16, -16, 11, 0, 6.29); ctx.fill();
                ctx.fillStyle = '#e0f2fe';
                ctx.font = '900 15px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('⚡', 16, -10.5);
            }
            if (it.kind === 'leaf' || it.kind === 'flower') {
                ctx.fillStyle = it.kind === 'leaf' ? '#14532d' : '#92400e';
                ctx.beginPath(); ctx.arc(15, -15, 9, 0, 6.29); ctx.fill();
                ctx.fillStyle = '#fef9c3';
                ctx.font = '900 13px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(it.kind === 'leaf' ? '+' : '★', 15, -10.5);
            }
            ctx.restore();
            return;
        }
        if (it.kind === 'speed') {
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(-9, 3); ctx.lineTo(-1, 3); ctx.lineTo(-5, 20); ctx.lineTo(11, -4); ctx.lineTo(2, -4); ctx.closePath(); ctx.fill();
        } else if (it.kind === 'leaf') {
            ctx.rotate(-0.6);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(0, 0, 9, 16, 0, 0, 6.29); ctx.fill();
            ctx.strokeStyle = 'rgba(5,46,22,.55)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, -15); ctx.stroke();
            ctx.fillStyle = '#f0fdf4';
            ctx.font = '900 15px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('+', 0, 5.5);
        } else if (it.kind === 'crystal') {
            ctx.fillStyle = '#67e8f9';
            ctx.beginPath();
            ctx.moveTo(0, -18); ctx.lineTo(11, -4); ctx.lineTo(6, 14);
            ctx.lineTo(-6, 14); ctx.lineTo(-11, -4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.65)';
            ctx.beginPath();
            ctx.moveTo(0, -18); ctx.lineTo(5, -4); ctx.lineTo(0, 12); ctx.lineTo(-5, -4);
            ctx.closePath(); ctx.fill();
        } else if (it.kind === 'flower') {
            var gg = ctx.createRadialGradient(-4, -6, 2, 0, 0, 18);
            gg.addColorStop(0, '#fef3c7');
            gg.addColorStop(0.6, '#f59e0b');
            gg.addColorStop(1, '#b45309');
            ctx.fillStyle = gg;
            ctx.beginPath(); ctx.ellipse(0, 1, 10.5, 14.5, 0.35, 0, 6.29); ctx.fill();
            ctx.fillStyle = '#fff7ed';
            ctx.font = '900 14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('★', 0, 6);
        } else {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(0, -17);
            ctx.quadraticCurveTo(12, 0, 10, 7);
            ctx.quadraticCurveTo(7, 15, 0, 15);
            ctx.quadraticCurveTo(-7, 15, -10, 7);
            ctx.quadraticCurveTo(-12, 0, 0, -17);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.65)';
            ctx.beginPath(); ctx.ellipse(-4, 4, 3, 5.4, 0.3, 0, 6.29); ctx.fill();
        }
        ctx.restore();
    }

    function drawZoneShape(z, baseOnly) {
        var pulse = reduced ? 0 : Math.sin(elapsed * 2.1 + z.seed) * 4;
        var r = z.r + pulse;
        var g = ctx.createRadialGradient(z.x, z.y, 6, z.x, z.y, r);
        g.addColorStop(0, 'rgba(239,68,68,.22)');
        g.addColorStop(0.65, 'rgba(220,38,38,.14)');
        g.addColorStop(1, 'rgba(248,113,113,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, 6.29); ctx.fill();
        if (imgReady('fungus')) {
            ctx.save();
            ctx.globalAlpha = 0.96;
            drawImgFit('fungus', z.x, z.y, r * 2.05, r * 2.05);
            ctx.restore();
        }
        if (!baseOnly && z.burstPhase === 1) {
            ctx.save();
            ctx.globalAlpha = 0.45 + Math.sin(elapsed * 16) * 0.25;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3.4;
            ctx.setLineDash([9, 8]);
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.stroke();
            ctx.restore();
        } else if (!baseOnly && z.burstPhase === 2) {
            ctx.save();
            ctx.globalAlpha = 0.34;
            ctx.fillStyle = '#fb923c';
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.fill();
            ctx.globalAlpha = 0.85;
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.stroke();
            ctx.restore();
        }
        ctx.strokeStyle = 'rgba(248,113,113,.75)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = reduced ? 0 : -elapsed * 18;
        ctx.beginPath(); ctx.arc(z.x, z.y, r - 10, 0, 6.29); ctx.stroke();
        ctx.setLineDash([]);
        // esporos a subir
        if (!baseOnly && !reduced) {
            for (var s = 0; s < 9; s++) {
                var ph = (elapsed * 0.16 + s / 9 + z.seed) % 1;
                var sa = z.seed + s * 2.4;
                var sx = z.x + Math.cos(sa) * z.r * 0.55 + Math.sin(elapsed + s) * 7;
                var sy = z.y + Math.sin(sa) * z.r * 0.4 - ph * 52;
                ctx.globalAlpha = (1 - ph) * 0.65;
                ctx.fillStyle = '#fca5a5';
                ctx.beginPath(); ctx.arc(sx, sy, 2.3, 0, 6.29); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
    }

    function drawZone(z) {
        if (!imgReady('fungus')) { drawZoneShape(z, false); return; }
        if (!z._cache) {
            var size = Math.ceil(z.rBase * 2 + 96);
            var cache = document.createElement('canvas');
            cache.width = size;
            cache.height = size;
            var mainCtx = ctx;
            ctx = cache.getContext('2d');
            ctx.translate(size / 2, size / 2);
            var ox = z.x, oy = z.y, orad = z.r;
            z.x = 0; z.y = 0; z.r = z.rBase;
            drawZoneShape(z, true);
            z.x = ox; z.y = oy; z.r = orad;
            ctx = mainCtx;
            z._cache = cache;
            z._cacheSize = size;
        }
        var scale = z.r / z.rBase;
        var drawSize = z._cacheSize * scale;
        ctx.drawImage(z._cache, z.x - drawSize / 2, z.y - drawSize / 2, drawSize, drawSize);
        // Dynamic burst ring and rising spores stay live above the cached base.
        var r = z.r + (reduced ? 0 : Math.sin(elapsed * 2.1 + z.seed) * 4);
        if (z.burstPhase === 1) {
            ctx.save();
            ctx.globalAlpha = 0.45 + Math.sin(elapsed * 16) * 0.25;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3.4;
            ctx.setLineDash([9, 8]);
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.stroke();
            ctx.restore();
        } else if (z.burstPhase === 2) {
            ctx.save();
            ctx.globalAlpha = 0.34;
            ctx.fillStyle = '#fb923c';
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.fill();
            ctx.globalAlpha = 0.85;
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(z.x, z.y, r + 34, 0, 6.29); ctx.stroke();
            ctx.restore();
        }
        if (!reduced) {
            for (var s = 0; s < 9; s++) {
                var ph = (elapsed * 0.16 + s / 9 + z.seed) % 1;
                var sa = z.seed + s * 2.4;
                var sx = z.x + Math.cos(sa) * z.r * 0.55 + Math.sin(elapsed + s) * 7;
                var sy = z.y + Math.sin(sa) * z.r * 0.4 - ph * 52;
                ctx.globalAlpha = (1 - ph) * 0.65;
                ctx.fillStyle = '#fca5a5';
                ctx.beginPath(); ctx.arc(sx, sy, 2.3, 0, 6.29); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
    }

    function drawHUD() {
        ctx.fillStyle = 'rgba(4,26,18,.78)';
        ctx.beginPath(); ctx.roundRect(0, 0, W, 58, 0); ctx.fill();
        ctx.fillStyle = '#f0fdf4';
        var compact = canvasScale < 0.68;
        ctx.font = compact ? '800 21px Inter, sans-serif' : '700 18px Inter, sans-serif';
        ctx.textAlign = 'left';
        var objKinds = objectiveKinds;
        ctx.fillText((compact || objKinds.length > 5) ? 'Poz. ' + level : 'Poziom ' + level + ' · ' + LEVELS[level - 1].name, 16, 37);
        ctx.textAlign = 'right';
        var heartsStr = '';
        for (var i = 0; i < 3; i++) heartsStr += i < hearts ? '❤️' : '🤍';
        ctx.fillText(heartsStr, W - 126, 37);
        var frac = Math.max(0, Math.min(1, timeLeft / levelTimeTotal));
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.roundRect(W - 112, 23, 48, 10, 5); ctx.fill();
        ctx.fillStyle = frac < 0.25 ? '#f87171' : '#4ade80';
        if (frac > 0) { ctx.beginPath(); ctx.roundRect(W - 112, 23, Math.max(10, 48 * frac), 10, 5); ctx.fill(); }
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '800 17px Inter, sans-serif';
        ctx.fillText(Math.ceil(timeLeft) + 's', W - 12, 37);
        drawObjectiveChips(objKinds);
        var status = [];
        if (hidden) status.push('🍃 Ukryta ' + Math.ceil(coverEnergy * 4.2) + 's');
        else if (player && player.cover && coverEnergy < 0.98) status.push('🍃 Osłona ' + Math.round(coverEnergy * 100) + '%');
        if (speedT > 0) status.push('⚡ Szybkość ' + Math.ceil(speedT) + 's');
        if (exposure > 0.08) status.push('☠️ Zarodniki!');
        if (status.length && state === 'playing') {
            ctx.save();
            ctx.font = '800 14px Inter, sans-serif';
            var label = status.join('   ·   ');
            var sw = ctx.measureText(label).width + 34;
            ctx.fillStyle = exposure > 0.08 ? 'rgba(124,45,18,.88)' : 'rgba(4,47,46,.86)';
            ctx.beginPath(); ctx.roundRect(W / 2 - sw / 2, queen ? 104 : 64, sw, 32, 12); ctx.fill();
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.fillText(label, W / 2, queen ? 125 : 85);
            ctx.restore();
        }
    }

    function drawObjectiveChips(kinds) {
        if (!kinds.length) return;
        var chipW = Math.min(54, 356 / kinds.length);
        var groupW = kinds.length * chipW + 92;
        var gx = Math.max(112, (W - groupW) / 2 - 18);
        kinds.forEach(function (k, i) {
            var total = objectiveTotals[k] || 0;
            var done = objectiveDone[k] || 0;
            var cx = gx + i * chipW;
            if (imgReady(k)) drawImgFit(k, cx + 13, 29, 29, 32);
            ctx.textAlign = 'left';
            ctx.font = '800 15.5px Inter, sans-serif';
            ctx.fillStyle = done >= total ? '#8df0ab' : '#eaffef';
            ctx.fillText(done + '/' + total + (done >= total ? '✓' : ''), cx + 29, 35);
        });
        var nestX = gx + kinds.length * chipW + 22;
        if (imgReady('nest')) {
            ctx.save();
            ctx.globalAlpha = carrying ? 1 : 0.45;
            if (carrying) {
                ctx.shadowColor = 'rgba(253,230,138,.9)';
                ctx.shadowBlur = 12 + Math.sin(elapsed * 6) * 4;
            }
            drawImgFit('nest', nestX, 30, 40, 36);
            ctx.restore();
        }
        ctx.textAlign = 'left';
        ctx.font = '700 17px Inter, sans-serif';
        ctx.fillStyle = '#f0fdf4';
        ctx.fillText('⭐ ' + score, nestX + 24, 36);
    }

    function drawQueenBar() {
        if (!queen || state === 'story') return;
        var got = deliveredCount();
        var frac = 1 - got / foods.length;
        ctx.fillStyle = 'rgba(4,26,18,.78)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 210, 64, 420, 34, 12); ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 14px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('👑 Uścisk Królowej · Faza ' + queenPhase, W / 2 - 196, 86);
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.roundRect(W / 2 + 14, 74, 178, 13, 6.5); ctx.fill();
        ctx.fillStyle = queen.fallen ? '#4ade80' : '#f59e0b';
        ctx.beginPath(); ctx.roundRect(W / 2 + 14, 74, 178 * frac, 13, 6.5); ctx.fill();
    }

    function menuVeil() {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(3,18,10,.34)');
        g.addColorStop(1, 'rgba(3,18,10,.66)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }

    function drawButton(b) {
        if (!b.label) return;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.45)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16);
        if (b.primary) {
            var bg = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
            bg.addColorStop(0, '#34d399');
            bg.addColorStop(1, '#16a34a');
            ctx.fillStyle = bg;
        } else {
            ctx.fillStyle = 'rgba(10,34,20,.66)';
        }
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        if (b.primary) {
            ctx.beginPath(); ctx.roundRect(b.x + 2, b.y + 2, b.w - 4, b.h / 2 - 2, 14);
            ctx.fillStyle = 'rgba(255,255,255,.20)';
            ctx.fill();
        }
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16);
        ctx.strokeStyle = b.primary ? 'rgba(220,255,232,.85)' : 'rgba(167,243,208,.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = b.primary ? '#04170b' : '#eaffef';
        ctx.font = '700 19px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6.5);
        ctx.restore();
    }

    function panel(title, lines, height, top, width) {
        top = top || 96;
        width = width || 580;
        menuVeil();
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.5)';
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = 'rgba(8,38,22,.82)';
        ctx.beginPath(); ctx.roundRect(W / 2 - width / 2, top, width, height || 368, 26); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.roundRect(W / 2 - width / 2, top, width, height || 368, 26);
        ctx.strokeStyle = 'rgba(167,243,208,.45)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#fff8ea';
        ctx.font = '700 34px Lora, serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, W / 2, top + 62);
        ctx.font = '400 17.5px Inter, sans-serif';
        ctx.fillStyle = '#c9e8d2';
        lines.forEach(function (line, i) {
            ctx.fillText(line, W / 2, top + 106 + i * 27);
        });
    }

    function shareScore() {
        var text = '🐜 Mój wynik w Zombie Ant — Zbieraczka na CurOLO: ' + score + ' ⭐ ' + totalStars() + '/30 gwiazdek. Czy pobijesz zbiory Liny?';
        track('forager_share', { level: level, score: score });
        function copyScore() {
            try {
                var p = navigator.clipboard.writeText(text + ' https://cur-olo.xyz/games/zombie-ant/');
                if (p && p.catch) p.catch(function () { toast = { text: '⭐ Wynik: ' + score, t: 0 }; });
                toast = { text: '📋 Wynik skopiowany — wklej go gdziekolwiek!', t: 0 };
            } catch (e) {
                toast = { text: '⭐ Wynik: ' + score, t: 0 };
            }
        }
        try {
            if (navigator.share) {
                navigator.share({ title: 'Zombie Ant — Zbieraczka', text: text, url: 'https://cur-olo.xyz/games/zombie-ant/' }).catch(function () {});
                return;
            }
        } catch (e) {}
        copyScore();
    }
    function drawLoading() {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#1c4a2e');
        g.addColorStop(1, '#0d2c1b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff8ea';
        ctx.font = '700 54px Lora, serif';
        ctx.fillText('Zombie Ant', W / 2, 238);
        ctx.font = 'italic 600 30px Lora, serif';
        ctx.fillStyle = '#86efac';
        ctx.fillText('— Zbieraczka —', W / 2, 278);
        ctx.font = '400 16.5px Inter, sans-serif';
        ctx.fillStyle = '#c9e8d2';
        ctx.fillText('Wczytywanie lasu…', W / 2, 322);
        var bw = 280, bx = W / 2 - bw / 2, by = 344;
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.beginPath(); ctx.roundRect(bx, by, bw, 10, 5); ctx.fill();
        var frac = assetsTotal ? Math.min(1, assetsSettled / assetsTotal) : 1;
        if (frac > 0) {
            ctx.fillStyle = '#4ade80';
            ctx.beginPath(); ctx.roundRect(bx, by, Math.max(10, bw * frac), 10, 5); ctx.fill();
        }
    }
    function draw() {
        buttons = [];
        if (!assetsReady) {
            if (Date.now() - assetsStart > 8000) assetsReady = true;
            else { drawLoading(); return; }
        }
        ctx.save();
        if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
        if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
        else { ctx.fillStyle = '#123524'; ctx.fillRect(0, 0, W, H); }

        var menuLike = ['menu', 'levels', 'settings', 'stats', 'story', 'confirmreset'].indexOf(state) >= 0;
        if (!menuLike) {
        covers.forEach(function (c) { drawCover(c, false); });
        patches.forEach(drawPatch);
        drawObstacles();
        if (zones) zones.forEach(drawZone);
        drawNest();
        if (foods) foods.forEach(function (f) { if (!f.taken && f !== carrying) drawFood(f); });
        if (items) items.forEach(function (it) { if (!it.taken) drawItem(it); });
        rings.forEach(function (ring) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - ring.r / 205) * 0.9;
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 15;
            ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 6.29); ctx.stroke();
            ctx.strokeStyle = 'rgba(254,243,199,.9)';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 6.29); ctx.stroke();
            ctx.restore();
        });
        if (queen) {
            if (queen.telegraph > 0 && !reduced) {
                ctx.save();
                ctx.globalAlpha = 0.35 + Math.sin(elapsed * 18) * 0.2;
                ctx.strokeStyle = '#f87171';
                ctx.lineWidth = 3;
                ctx.setLineDash([8, 8]);
                ctx.beginPath(); ctx.arc(queen.x, queen.y, 205, 0, 6.29); ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
            }
            drawAntTop(queen.x, queen.y, queen.angle, queen.phase, true, 1, 2.05, { idle: queen.fallen, queen: true });
            // coroa de fungos da rainha
            if (!queen.fallen) {
                drawFungusBall(queen.x - 34, queen.y - 58, elapsed + 2, 0.72);
                drawFungusBall(queen.x + 36, queen.y - 62, elapsed + 4, 0.78);
            } else {
                ctx.fillStyle = 'rgba(240,253,244,.9)';
                ctx.font = '700 22px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('z z z', queen.x + 52, queen.y - 96);
            }
        }
        if (zombies) zombies.forEach(function (z) {
            var typeColors = { wanderer: '#a3e635', patroller: '#38bdf8', chaser: '#f87171', guardian: '#c084fc', infected: '#fb923c' };
            ctx.save();
            ctx.globalAlpha = z.mode === 'chase' ? 0.9 : 0.45;
            ctx.strokeStyle = typeColors[z.type] || '#fff';
            ctx.lineWidth = z.mode === 'chase' ? 3.4 : 2.2;
            ctx.setLineDash(z.mode === 'chase' ? [7, 6] : []);
            ctx.beginPath(); ctx.ellipse(z.x, z.y + 28, 38, 13, 0, 0, 6.29); ctx.stroke();
            ctx.restore();
            drawAntTop(z.x, z.y, z.angle, z.phase, true, 1, z.type === 'infected' ? 1.08 : 1.02, { idle: z.mode === 'patrol' && (z.wait > 0 || z.pauseT > 0) });
            if (z.alertT > 0 || z.mode === 'search') {
                ctx.save();
                ctx.globalAlpha = z.mode === 'search' ? 0.9 : Math.min(1, z.alertT / 0.4);
                ctx.fillStyle = z.mode === 'search' ? '#bae6fd' : '#fde047';
                ctx.font = '900 30px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(z.mode === 'search' ? '?' : '!', z.x, z.y - 86 + Math.sin(elapsed * 14) * 2.5);
                ctx.restore();
            }
        });
        if (player) {
            var alpha = player.inv > 0 ? (reduced ? 0.65 : (Math.sin(elapsed * 22) > 0 ? 0.35 : 0.85)) : (hidden ? 0.72 : 1);
            var lean = player.moving ? Math.max(-1, Math.min(1, (player.vx * Math.cos(player.angle) + player.vy * Math.sin(player.angle)) / 218)) : 0;
            var nestD = Math.sqrt(dist2(player.x, player.y, nest.x, nest.y));
            var nestDepth = Math.max(0, Math.min(1, (78 - nestD) / 58));
            nestDepth = nestDepth * nestDepth * (3 - 2 * nestDepth);
            drawAntTop(player.x, player.y, player.angle, player.phase, false,
                alpha * Math.max(0, 1 - nestDepth * 1.15), 1.12 * (1 - nestDepth * 0.68), {
                idle: !player.moving, lean: lean, startle: startleT > 0, speed: player.speed
            });
            if (nestDepth > 0.02) {
                var shG = ctx.createRadialGradient(nest.x, nest.y - 4, 4, nest.x, nest.y - 4, 62);
                shG.addColorStop(0, 'rgba(12,6,2,' + (0.92 * nestDepth) + ')');
                shG.addColorStop(0.55, 'rgba(20,10,3,' + (0.5 * nestDepth) + ')');
                shG.addColorStop(1, 'rgba(20,10,3,0)');
                ctx.save(); ctx.fillStyle = shG;
                ctx.beginPath(); ctx.ellipse(nest.x, nest.y - 2, 64, 46, 0, 0, 6.29); ctx.fill();
                ctx.restore();
            }
            if (carrying) {
                drawFood({
                    x: player.x + Math.cos(player.angle) * 46,
                    y: player.y + Math.sin(player.angle) * 46 - 8,
                    kind: carrying.kind, seed: carrying.seed
                });
                var guideDx = nest.x - player.x, guideDy = nest.y - player.y;
                var guideD = Math.sqrt(guideDx * guideDx + guideDy * guideDy);
                if (guideD > 120) {
                    ctx.save();
                    ctx.fillStyle = 'rgba(253,230,138,.75)';
                    for (var gd = 72; gd < Math.min(guideD - 58, 250); gd += 42) {
                        var gx = player.x + guideDx / guideD * gd;
                        var gy = player.y + guideDy / guideD * gd;
                        var danger = pointInObstacle(gx, gy, 8) || zones.some(function (z) { return dist2(gx, gy, z.x, z.y) < z.r * z.r; });
                        ctx.fillStyle = danger ? 'rgba(251,113,133,.95)' : 'rgba(253,230,138,.75)';
                        ctx.globalAlpha = 0.85 - gd / 420;
                        ctx.beginPath();
                        ctx.arc(gx, gy, danger ? 5 : 4, 0, 6.29);
                        ctx.fill();
                    }
                    ctx.restore();
                }
            }
        }
        pulses.forEach(function (pulseItem) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - pulseItem.t / 0.55) * 0.85;
            ctx.strokeStyle = pulseItem.color + '1)';
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.arc(pulseItem.x, pulseItem.y, pulseItem.r, 0, 6.29); ctx.stroke();
            ctx.restore();
        });
        if (player && player.cover) drawCover(player.cover, true);
        if (dangerLevel > 0.28 && state === 'playing' && !reduced) {
            ctx.save();
            var dangerG = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.86);
            dangerG.addColorStop(0, 'rgba(220,38,38,0)');
            dangerG.addColorStop(1, 'rgba(220,38,38,' + (dangerLevel * 0.28) + ')');
            ctx.fillStyle = dangerG;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
        }
        }
        if (level === 8 && player && ['banner', 'playing', 'countdown', 'paused'].indexOf(state) >= 0) {
            var nightG = ctx.createRadialGradient(player.x, player.y, 138, player.x, player.y, 385);
            nightG.addColorStop(0, 'rgba(2,8,23,0)');
            nightG.addColorStop(0.55, 'rgba(2,8,23,.38)');
            nightG.addColorStop(1, 'rgba(2,8,23,.78)');
            ctx.fillStyle = nightG;
            ctx.fillRect(0, 0, W, H);
            ctx.save();
            ctx.fillStyle = 'rgba(253,230,138,.9)';
            foods.forEach(function (f) {
                if (!f.taken && f !== carrying) { ctx.beginPath(); ctx.arc(f.x, f.y - 20, 3.2, 0, 6.29); ctx.fill(); }
            });
            ctx.beginPath(); ctx.arc(nest.x, nest.y - 34, 4, 0, 6.29); ctx.fill();
            zombies.forEach(function (z) {
                var hx = z.x + Math.cos(z.angle) * 20;
                var hy = z.y + Math.sin(z.angle) * 20 - 4;
                var px = -Math.sin(z.angle) * 8;
                var py = Math.cos(z.angle) * 8;
                ctx.fillStyle = z.mode === 'chase' ? '#fca5a5' : '#d9f99d';
                ctx.beginPath(); ctx.arc(hx + px, hy + py, 3.1, 0, 6.29); ctx.fill();
                ctx.beginPath(); ctx.arc(hx - px, hy - py, 3.1, 0, 6.29); ctx.fill();
                if (z.alertT > 0) {
                    ctx.fillStyle = '#fde047';
                    ctx.font = '900 30px Inter, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText('!', z.x, z.y - 86);
                }
            });
            if (queen && !queen.fallen) {
                ctx.fillStyle = '#fca5a5';
                ctx.beginPath(); ctx.arc(queen.x + Math.cos(queen.angle) * 38 - Math.sin(queen.angle) * 15, queen.y + Math.sin(queen.angle) * 38 + Math.cos(queen.angle) * 15, 4.5, 0, 6.29); ctx.fill();
                ctx.beginPath(); ctx.arc(queen.x + Math.cos(queen.angle) * 38 + Math.sin(queen.angle) * 15, queen.y + Math.sin(queen.angle) * 38 - Math.cos(queen.angle) * 15, 4.5, 0, 6.29); ctx.fill();
            }
            ctx.restore();
        }
        particles.forEach(function (p) {
            ctx.globalAlpha = 1 - p.t / p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
        });
        ctx.globalAlpha = 1;
        floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.15;
            ctx.fillStyle = f.color;
            ctx.font = '800 19px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(f.text, f.x, f.y);
        });
        ctx.globalAlpha = 1;
        if (hurtFlash > 0) {
            var hg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
            hg.addColorStop(0, 'rgba(220,38,38,0)');
            hg.addColorStop(1, 'rgba(220,38,38,' + (hurtFlash * 0.75) + ')');
            ctx.fillStyle = hg;
            ctx.fillRect(0, 0, W, H);
        }
        ctx.restore();

        if (['banner', 'playing', 'countdown', 'paused', 'leveldone', 'gameover', 'victory'].indexOf(state) >= 0) { drawHUD(); drawQueenBar(); }
        if (state === 'playing' && level === 1 && levelT < 7) {
            ctx.save();
            ctx.globalAlpha = levelT > 6 ? 7 - levelT : 1;
            ctx.fillStyle = 'rgba(4,26,18,.78)';
            ctx.beginPath(); ctx.roundRect(W / 2 - 230, H - 64, 460, 44, 14); ctx.fill();
            ctx.fillStyle = '#f0fdf4';
            ctx.font = '600 16.5px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(touchUI && !expanded ? '🕹️ Noś jedzenie do GNIAZDA · dotknij ⛶, aby powiększyć' : '🕹️ Zbieraj jedzenie · noś je do GNIAZDA · unikaj strefy ☠️', W / 2, H - 36);
            ctx.restore();
        }

        if (state === 'menu') {
            menuVeil();
            drawAntTop(112, 468, 0.5, elapsed * 6, false, 1, 1.0, { idle: true });
            drawAntTop(688, 468, Math.PI - 0.5, elapsed * 5, true, 1, 0.95, { idle: true });
            ctx.fillStyle = '#fff8ea';
            ctx.textAlign = 'center';
            ctx.font = '700 54px Lora, serif';
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,.75)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 3;
            ctx.fillText('Zombie Ant', W / 2, 118);
            ctx.restore();
            ctx.font = 'italic 600 30px Lora, serif';
            ctx.fillStyle = '#86efac';
            ctx.fillText('— Zbieraczka —', W / 2, 158);
            ctx.font = '400 16.5px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Poprowadź Linę przez zainfekowany las. 10 poziomów, jedna odważna mrówka.', W / 2, 192);
            var by = 224;
            if (unlocked > 1) {
                addButton(W / 2 - 150, by, 300, 58, '▶  Kontynuuj · Poziom ' + unlocked, function () { startRun(unlocked); }, true);
                by += 70;
                addButton(W / 2 - 150, by, 300, 50, '↻  Zagraj od poziomu 1', function () { state = 'story'; }, false);
                by += 60;
            } else {
                addButton(W / 2 - 150, by, 300, 58, '▶  Zagraj', function () { state = 'story'; }, true);
                by += 66;
            }
            addButton(W / 2 - 150, by, 300, 50, '🗺️  Poziomy', function () { state = 'levels'; }, false);
            by += 60;
            addButton(W / 2 - 150, by, 146, 50, '⚙️ Ustawienia', function () { settingsFrom = 'menu'; state = 'settings'; }, false);
            addButton(W / 2 + 4, by, 146, 50, '🏆 Statystyki', function () { state = 'stats'; }, false);
            by += 72;
            ctx.fillStyle = '#ffe9a8';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText('⭐ ' + totalStars() + '/30    ·    Najlepszy wynik: ' + best + '    ·    ' + DIFF[settings.difficulty].label, W / 2, by);
        } else if (state === 'levels') {
            menuVeil();
            ctx.fillStyle = '#fff8ea';
            ctx.textAlign = 'center';
            ctx.font = '700 38px Lora, serif';
            ctx.fillText('Wybierz poziom', W / 2, 84);
            ctx.font = '600 16px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('⭐ ' + totalStars() + '/30 gwiazdek', W / 2, 114);
            for (var li = 0; li < 10; li++) {
                var col = li % 5, row = Math.floor(li / 5);
                var cx = 42 + col * 146, cy = 140 + row * 148;
                var isUnlocked = li + 1 <= unlocked;
                ctx.save();
                ctx.beginPath(); ctx.roundRect(cx, cy, 132, 132, 20);
                ctx.fillStyle = isUnlocked ? 'rgba(10,34,20,.68)' : 'rgba(12,20,16,.72)';
                ctx.fill();
                ctx.strokeStyle = isUnlocked ? 'rgba(167,243,208,.55)' : 'rgba(255,255,255,.16)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.textAlign = 'center';
                if (isUnlocked) {
                    ctx.fillStyle = '#f0fdf4';
                    ctx.font = '700 34px Lora, serif';
                    ctx.fillText(String(li + 1), cx + 66, cy + 48);
                    ctx.font = '600 12.5px Inter, sans-serif';
                    ctx.fillStyle = '#c9e8d2';
                    ctx.fillText(LEVELS[li].name, cx + 66, cy + 74);
                    ctx.font = '19px Inter, sans-serif';
                    var ss = '';
                    for (var sj = 0; sj < 3; sj++) ss += sj < (stars[li + 1] || 0) ? '⭐' : '☆';
                    ctx.fillText(ss, cx + 66, cy + 106);
                    (function (n) {
                        addButton(cx, cy, 132, 132, '', function () { startRun(n); }, false);
                    })(li + 1);
                } else {
                    ctx.font = '34px Inter, sans-serif';
                    ctx.fillText('🔒', cx + 66, cy + 62);
                    ctx.font = '600 12.5px Inter, sans-serif';
                    ctx.fillStyle = 'rgba(240,253,244,.55)';
                    ctx.fillText(LEVELS[li].name, cx + 66, cy + 96);
                }
                ctx.restore();
            }
            addButton(W / 2 - 110, 452, 220, 50, '←  Menu', function () { state = 'menu'; }, true);
        } else if (state === 'settings') {
            panel('Ustawienia', [], 430);
            var rows = [
                { label: 'Dźwięk', value: settings.sound ? '🔊 Wł.' : '🔇 Wył.', fn: function () {
                    settings.sound = !settings.sound;
                    muted = !settings.sound;
                    saveAll();
                } },
                { label: 'Poziom trudności', value: DIFF[settings.difficulty].label, fn: function () {
                    settings.difficulty = settings.difficulty === 'easy' ? 'normal' : (settings.difficulty === 'normal' ? 'hard' : 'easy');
                    saveAll();
                } },
                { label: 'Spokojny ruch', value: settings.calm ? 'Wł.' : 'Wył.', fn: function () {
                    settings.calm = !settings.calm;
                    reduced = settings.calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    saveAll();
                } },
                { label: 'Sterowanie dla leworęcznych', value: settings.lefty ? 'Wł.' : 'Wył.', fn: function () {
                    settings.lefty = !settings.lefty;
                    touchUISignature = '';
                    saveAll();
                } }
            ];
            rows.forEach(function (r, i) {
                var ry = 182 + i * 58;
                ctx.fillStyle = '#f0fdf4';
                ctx.font = '600 19px Inter, sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(r.label, W / 2 - 220, ry + 32);
                addButton(W / 2 + 60, ry, 170, 48, r.value, r.fn, false);
            });
            addButton(W / 2 - 220, 426, 200, 48, '🗑️ Zresetuj postęp', function () { state = 'confirmreset'; }, false);
            addButton(W / 2 + 20, 426, 210, 48, settingsFrom === 'pause' ? '←  Wstecz' : '←  Menu', function () { state = settingsFrom === 'pause' ? 'paused' : 'menu'; }, true);
        } else if (state === 'confirmreset') {
            panel('Zresetować postęp?', ['', 'Poziomy, gwiazdki, statystyki i osiągnięcia', 'zostaną usunięte. Tego nie można cofnąć.']);
            addButton(W / 2 - 220, 360, 200, 52, 'Tak, usuń', function () {
                unlocked = 1; best = 0; stars = {}; achievements = {}; bestTimes = {};
                score = 0; scoreAtLevelStart = 0; level = 1; runStartLevel = 1;
                stats = { food: 0, items: 0, sprints: 0, playTime: 0, completed: 0 };
                try {
                    localStorage.removeItem('forager-unlocked');
                    localStorage.removeItem('forager-best');
                    localStorage.removeItem('forager-stars');
                    localStorage.removeItem('forager-best-times');
                } catch (e) {}
                saveAll();
                setupLevel(1);
                state = 'menu';
            }, false);
            addButton(W / 2 + 20, 360, 200, 52, '←  Zostaw', function () { state = 'settings'; }, true);
        } else if (state === 'stats') {
            panel('Statystyki i osiągnięcia', [], 452, 54);
            ctx.textAlign = 'left';
            ctx.font = '600 17.5px Inter, sans-serif';
            ctx.fillStyle = '#f0fdf4';
            var mins = Math.floor(stats.playTime / 60);
            var statLines = [
                '⭐ Gwiazdki: ' + totalStars() + '/30',
                'Zebrane jedzenie: ' + stats.food,
                '💎 Specjalne przedmioty: ' + stats.items,
                '⚡ Sprinty: ' + stats.sprints,
                '🏁 Ukończone poziomy: ' + stats.completed,
                '⏱️ Czas w lesie: ' + mins + ' min'
            ];
            statLines.forEach(function (line, i) {
                ctx.fillText(line, W / 2 - 240, 190 + i * 25);
            });
            ctx.font = '600 15.5px Inter, sans-serif';
            ACHIEVEMENTS.forEach(function (a, i) {
                ctx.fillStyle = achievements[a.id] ? '#fde68a' : 'rgba(240,253,244,.42)';
                ctx.fillText((achievements[a.id] ? '✓ ' : '🔒 ') + a.label, W / 2 - 240, 190 + 6 * 25 + 14 + i * 24);
            });
            addButton(W / 2 - 110, 448, 220, 44, '←  Menu', function () { state = 'menu'; }, true);
        } else if (state === 'story') {
            menuVeil();
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,.5)';
            ctx.shadowBlur = 26;
            ctx.shadowOffsetY = 10;
            ctx.fillStyle = 'rgba(8,38,22,.88)';
            ctx.beginPath(); ctx.roundRect(56, 22, 688, 516, 26); ctx.fill();
            ctx.restore();
            ctx.beginPath(); ctx.roundRect(56, 22, 688, 516, 26);
            ctx.strokeStyle = 'rgba(167,243,208,.45)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff8ea';
            ctx.font = '700 34px Lora, serif';
            ctx.fillText('Zombie Ant — Zbieraczka', W / 2, 72);
            drawAntTop(168, 168, -0.45, elapsed * 6, false, 1, 1.25, { idle: true });
            ctx.textAlign = 'left';
            ctx.fillStyle = '#d9ecd9';
            ctx.font = '400 17.5px Inter, sans-serif';
            var storyLines = [
                'Głęboko w lesie deszczowym grzyb',
                'zamienia mrówki w zombie.',
                '',
                'Jesteś Liną, najodważniejszą',
                'zbieraczką kolonii — a maluchy',
                'są głodne.'
            ];
            storyLines.forEach(function (line, i) {
                ctx.fillText(line, 288, 118 + i * 26);
            });
            var rules = [
                { img: 'berry', title: 'Zbieraj jedzenie', text: 'ciężki owoc jest wart więcej, ale spowalnia Linę' },
                { img: 'fungus', title: 'Unikaj grzyba', text: 'strefy, zarodniki i ślady zombie mogą zranić Linę' },
                { img: 'nest', title: 'Nakarm kolonię', text: 'chowaj się pod liśćmi · noś jedzenie do domu · ❤️❤️❤️' }
            ];
            rules.forEach(function (r, i) {
                var ry = 252 + i * 58;
                ctx.beginPath(); ctx.roundRect(96, ry, 608, 50, 14);
                ctx.fillStyle = 'rgba(255,255,255,.055)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(167,243,208,.25)';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                if (imgReady(r.img)) drawImgFit(r.img, 140, ry + 25, 64, 44);
                ctx.textAlign = 'left';
                ctx.fillStyle = '#fff8ea';
                ctx.font = '700 16.5px Inter, sans-serif';
                ctx.fillText(r.title, 186, ry + 31);
                var tw = ctx.measureText(r.title).width;
                ctx.fillStyle = '#c9e8d2';
                ctx.font = '400 15.5px Inter, sans-serif';
                ctx.fillText(' — ' + r.text, 186 + tw, ry + 31);
            });
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffe9a8';
            ctx.font = '600 15px Inter, sans-serif';
            ctx.fillText('Przeciągaj, aby chodzić · strzałki i WASD też działają', W / 2, 448);
            if (unlocked > 1) {
                addButton(W / 2 - 272, 466, 264, 50, '▶  Rozpocznij historię', function () { startRun(1); }, true);
                addButton(W / 2 + 8, 466, 264, 50, 'Kontynuuj · Poziom ' + unlocked, function () { startRun(unlocked); }, false);
            } else {
                addButton(W / 2 - 140, 466, 280, 50, '▶  Rozpocznij historię', function () { startRun(1); }, true);
                if (best > 0) {
                    ctx.fillStyle = 'rgba(240,253,244,.75)';
                    ctx.font = '600 14px Inter, sans-serif';
                    ctx.fillText('Najlepszy wynik: ' + best + (totalStars() > 0 ? '   ·   ⭐ ' + totalStars() + '/30' : ''), W / 2, 532 - 4);
                }
            }
        } else if (state === 'banner') {
            ctx.fillStyle = 'rgba(3,20,14,.58)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '700 21px Inter, sans-serif';
            ctx.fillText('POZIOM ' + level + ' Z 10', W / 2, H / 2 - 76);
            ctx.font = '700 46px Lora, serif';
            ctx.fillText(LEVELS[level - 1].name, W / 2, H / 2 - 22);
            ctx.font = '400 18px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Dostarcz jedzenie do gniazda: ' + LEVELS[level - 1].food + ' · ' + levelTimeTotal + ' sekund', W / 2, H / 2 + 18);
            ctx.font = '600 16.5px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('⭐ Ukończ   ⭐⭐ Szybko   ⭐⭐⭐ Bez obrażeń', W / 2, H / 2 + 52);
            var tips = {
                1: 'Poznaj szlak: bierz jedno jedzenie na raz i noś je do domu.',
                2: '⚡ Nowość: wędrujące zombie. Dotknij ⚡ — lub spacji — aby je minąć sprintem!',
                3: '🔵 Nowość: patrol podąża trasą. Obserwuj, gdzie skręca.',
                4: '🪵 Nowość: kłody, korzenie i skały blokują Linę i zombie.',
                5: '🔴 Nowość: szybszy łowca poluje na Ciebie. Zerwij jego linię wzroku!',
                6: '🍃 Nowość: chowaj się pod dużymi liśćmi lub w tunelach — ale nie na zawsze.',
                7: '🟠 Nowość: zainfekowane zombie zostawiają ślady zarodników. Strefy grzyba wybuchają!',
                8: '🌙 Nocne zbieranie: gęste liście spowalniają wszystkich i ukrywają Linę.',
                9: '🧠 Łowcy pamiętają dłużej i odcinają Twoją trasę.',
                10: '👑 Ostatnie zbiory: wszystkie zagrożenia i Zainfekowana Królowa.'
            };
            ctx.fillStyle = '#bae6fd';
            ctx.font = '600 17px Inter, sans-serif';
            ctx.fillText(tips[level] || '', W / 2, H / 2 + 86);
            if (items.length) {
                var itemTips = {
                    leaf: '🍃 Liść: +1 serce (lub +50 punktów).',
                    crystal: '💎 Kryształ: +100 punktów.',
                    speed: '⚡ Cukrowy zastrzyk: szybciej przez 6 sekund.',
                    flower: '🌸 Rzadki kwiat: +175 punktów, +6 sekund, może +1 serce.',
                    water: '💧 Kropla wody: +8 sekund.'
                };
                ctx.fillStyle = '#bbf7d0';
                var seenKinds = {};
                var tipY = H / 2 + 114;
                items.forEach(function (it) {
                    if (seenKinds[it.kind]) return;
                    seenKinds[it.kind] = true;
                    ctx.fillText(itemTips[it.kind] || '', W / 2, tipY);
                    tipY += 26;
                });
            }
            ctx.fillStyle = 'rgba(240,253,244,.82)';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText('Dotknij, aby zacząć', W / 2, H / 2 + (items.length > 1 ? 174 : 148));
            addButton(0, 0, W, H, '', function () { state = 'playing'; }, true);
        } else if (state === 'countdown') {
            ctx.fillStyle = 'rgba(3,20,14,.42)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '800 76px Lora, serif';
            ctx.fillText(String(Math.max(1, Math.ceil(countdownT / 0.5))), W / 2, H / 2 + 18);
            ctx.font = '600 18px Inter, sans-serif';
            ctx.fillText('Przygotuj się…', W / 2, H / 2 + 58);
        } else if (state === 'paused') {
            panel('Pauza', ['Odetchnij, mała zbieraczko.'], 452, 54, 452);
            addButton(W / 2 - 140, 218, 280, 50, '▶  Graj dalej', startCountdown, true);
            addButton(W / 2 - 140, 278, 280, 46, '↻  Zacznij poziom od nowa', function () {
                score = scoreAtLevelStart;
                restoreAttempt();
                snapshotAttempt();
                setupLevel(level);
                state = 'banner';
                bannerT = 0;
            }, false);
            addButton(W / 2 - 140, 334, 280, 46, muted ? '🔇 Dźwięk: wyłączony' : '🔊 Dźwięk: włączony', function () {
                muted = !muted;
                settings.sound = !muted;
                saveAll();
            }, false);
            addButton(W / 2 - 140, 390, 280, 46, '⚙️  Ustawienia', function () {
                settingsFrom = 'pause';
                state = 'settings';
            }, false);
            addButton(W / 2 - 140, 446, 280, 46, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'leveldone') {
            panel('Poziom ukończony! 🎉', [], 430);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#c9e8d2';
            ctx.font = '400 17.5px Inter, sans-serif';
            ctx.fillText('Kolonia je dziś dzięki Tobie, Lino.', W / 2, 196);
            ctx.font = '42px Inter, sans-serif';
            var starStr = '';
            for (var si = 0; si < 3; si++) starStr += si < lastStars ? '⭐' : '☆';
            ctx.fillText(starStr, W / 2, 242);
            ctx.fillStyle = '#f0fdf4';
            ctx.font = '600 17px Inter, sans-serif';
            ctx.fillText('Wynik ' + score + '   ·   Pozostały czas ' + Math.ceil(timeLeft) + 's   ·   Serca ' + hearts + '/3', W / 2, 278);
            ctx.fillStyle = '#a7f3d0';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText((timeLeft >= levelTimeTotal * 0.35 ? '✓ Szybkie ukończenie' : '☆ Szybkie ukończenie') + '    ' + (!damageTaken ? '✓ Bez obrażeń' : '☆ Bez obrażeń') + (bestTimes[level] ? '    Najlepszy ' + bestTimes[level] + 's' : ''), W / 2, 306);
            ctx.fillStyle = '#fde68a';
            ctx.font = 'italic 600 15.5px Lora, serif';
            var factWords = ('Prawdziwa nauka: ' + FACTS[level - 1]).split(' ');
            var factLines = [''];
            factWords.forEach(function (word) {
                var trial = factLines[factLines.length - 1] ? factLines[factLines.length - 1] + ' ' + word : word;
                if (ctx.measureText(trial).width > 500 && factLines.length < 2) factLines.push(word);
                else factLines[factLines.length - 1] = trial;
            });
            factLines.forEach(function (line, i) { ctx.fillText(line, W / 2, 336 + i * 22); });
            addButton(W / 2 - 230, 382, 270, 54, level >= 10 ? '🏆  Zakończ historię' : '▶  Następny poziom', nextLevel, true);
            addButton(W / 2 + 55, 382, 175, 54, '↗  Udostępnij', shareScore, false);
        } else if (state === 'gameover') {
            panel('Grzyb wygrywa… 🍄', [
                '',
                hearts <= 0 ? 'Lina została złapana przez zainfekowany las.' : 'Czas się skończył, a maluchy czekają.',
                '',
                'Wynik: ' + score + '   ·   Najlepszy: ' + best
            ], 412);
            addButton(W / 2 - 130, 368, 260, 54, '↻  Jeszcze raz: poziom ' + level, function () {
                score = scoreAtLevelStart;
                restoreAttempt();
                snapshotAttempt();
                setupLevel(level);
                state = 'banner';
                bannerT = 0;
            }, true);
            addButton(W / 2 - 130, 434, 260, 48, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'victory') {
            panel('Kolonia jest uratowana! 🏆', [
                '',
                'Dziesięć poziomów, jedna odważna zbieraczka.',
                'Lina wraca do domu jako legenda lasu deszczowego.',
                '',
                'Wynik końcowy: ' + score + '   ·   Najlepszy: ' + best,
                '⭐ ' + totalStars() + '/30 gwiazdek'
            ], 430);
            addButton(W / 2 - 230, 392, 220, 52, '↻  Zagraj ponownie', function () { startRun(1); }, true);
            addButton(W / 2 + 5, 392, 225, 52, '↗  Udostępnij wynik', shareScore, false);
            addButton(W / 2 - 150, 456, 300, 44, '📖  Przeczytaj prawdziwą historię', function () {
                window.open('https://cur-olo.xyz/pl/articles/nature/zombie-ants-fungus/', '_blank');
            }, false);
        }

        if (state === 'playing' && !(expanded && touchUI)) {
            ctx.save();
            if (!joy.active) { joy.bx = settings.lefty ? W - 96 : 96; joy.by = H - 128; }
            ctx.globalAlpha = joy.active ? 0.95 : 0.4;
            ctx.beginPath(); ctx.arc(joy.bx, joy.by, 54, 0, 6.29);
            ctx.fillStyle = 'rgba(6,32,22,.55)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(187,247,208,.7)';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.beginPath(); ctx.arc(joy.bx + joy.dx * 34, joy.by + joy.dy * 34, 25, 0, 6.29);
            ctx.fillStyle = 'rgba(240,253,244,.88)';
            ctx.fill();
            ctx.restore();
            ctx.save();
            ctx.beginPath(); ctx.arc(sprintBtnPos().x, sprintBtnPos().y, sprintBtnPos().r, 0, 6.29);
            ctx.fillStyle = sprintT > 0 ? 'rgba(14,116,233,.9)' : 'rgba(8,47,73,.78)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(186,230,253,.85)';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            if (sprintCd > 0 && sprintT <= 0) {
                ctx.beginPath();
                ctx.moveTo(sprintBtnPos().x, sprintBtnPos().y);
                ctx.arc(sprintBtnPos().x, sprintBtnPos().y, sprintBtnPos().r - 3, -Math.PI / 2, -Math.PI / 2 + (1 - sprintCd / 6) * 6.283);
                ctx.closePath();
                ctx.fillStyle = 'rgba(125,211,252,.4)';
                ctx.fill();
            }
            ctx.font = '26px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('⚡', sprintBtnPos().x, sprintBtnPos().y + 9);
            ctx.restore();
        }
        if (state === 'playing' || state === 'countdown') {
            addButton(W - 60, H - 60, 52, 52, '⏸', togglePause, false);
            addButton(W - 120, H - 60, 52, 52, muted ? '🔇' : '🔊', function () {
                muted = !muted;
                settings.sound = !muted;
                saveAll();
            }, false);
        }
        addButton(W - 66, 64, 56, 56, '', toggleFullscreen, false);
        updateTouchUI();
        if (sprintEl && sprintEl.style.display !== 'none') {
            sprintEl.style.opacity = sprintCd > 0 && sprintT <= 0 ? '0.45' : '1';
        }
        buttons.forEach(drawButton);
        ctx.save();
        ctx.beginPath(); ctx.arc(W - 38, 92, 25, 0, 6.29);
        ctx.fillStyle = fsFlash > 0 ? 'rgba(22,163,74,.95)' : 'rgba(8,47,73,.78)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(186,230,253,.85)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 24px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⛶', W - 38, 101);
        ctx.restore();
        if (toast) {
            ctx.save();
            ctx.globalAlpha = toast.t < 0.3 ? toast.t / 0.3 : (toast.t > 2.9 ? (3.4 - toast.t) / 0.5 : 1);
            ctx.font = '700 17px Inter, sans-serif';
            var tw = ctx.measureText(toast.text).width + 44;
            ctx.fillStyle = 'rgba(69,45,3,.92)';
            ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, 34, tw, 44, 14); ctx.fill();
            ctx.strokeStyle = 'rgba(253,224,71,.85)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.fillStyle = '#fef9c3';
            ctx.textAlign = 'center';
            ctx.fillText(toast.text, W / 2, 62);
            ctx.restore();
        }
    }

    setupLevel(1);
    try {
        if (/[?&]foragerTest=1(?:&|$)/.test(window.location.search || '') && /^(localhost|127\.0\.0\.1|)$/.test(window.location.hostname || '')) {
            window.__zombieAntTest = {
                snapshot: function () {
                    return {
                        state: state, level: level, score: score, hearts: hearts, timeLeft: timeLeft,
                        player: player, foods: foods, items: items, zones: zones, zombies: zombies,
                        obstacles: obstacles, covers: covers, patches: patches, queen: queen,
                        carrying: carrying, hidden: hidden, coverEnergy: coverEnergy, speedT: speedT,
                        exposure: exposure, dangerLevel: dangerLevel, completingT: completingT, sprintT: sprintT, sprintCd: sprintCd,
                        unlocked: unlocked, stars: stars, best: best, particles: particles
                    };
                },
                setupLevel: function (n) { level = n; setupLevel(n); state = 'playing'; },
                startRun: startRun,
                setState: function (next) { state = next; },
                setKeys: function (next) { keys = Object.assign({}, next || {}); },
                setPlayer: function (x, y) { player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
                hurtPlayer: hurtPlayer,
                mapIsFair: mapIsFair,
                findPath: findPath,
                moveEntity: moveEntity,
                hasLineOfSight: hasLineOfSight,
                update: update,
                draw: draw,
                levels: LEVELS,
                play: PLAY,
                nest: nest
            };
        }
    } catch (e) {}
    var last = performance.now();
    function frame(now) {
        var dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
        last = now;
        if (state !== 'paused') update(dt);
        draw();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
