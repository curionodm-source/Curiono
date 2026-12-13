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

    // types: wanderer | patroller | chaser | guardian
    var LEVELS = [
        { name: 'First Steps',       food: 4,  zones: 2, zr: 74, zspeed: 0,  time: 55, types: [] },
        { name: 'The Sweet Trail',   food: 5,  zones: 3, zr: 76, zspeed: 34, time: 68, types: ['wanderer'] },
        { name: 'Spore Field',       food: 6,  zones: 3, zr: 86, zspeed: 42, time: 78, types: ['patroller'] },
        { name: 'The Rotten Log',    food: 6,  zones: 4, zr: 84, zspeed: 44, time: 82, types: ['chaser', 'wanderer'] },
        { name: 'Zombie Patrol',     food: 7,  zones: 4, zr: 90, zspeed: 50, time: 92, types: ['patroller', 'chaser'] },
        { name: 'Narrow Paths',      food: 7,  zones: 5, zr: 88, zspeed: 52, time: 96, types: ['guardian', 'patroller', 'chaser'] },
        { name: 'The Fungus Garden', food: 8,  zones: 5, zr: 96, zspeed: 58, time: 108, types: ['guardian', 'chaser', 'chaser'] },
        { name: 'Night Forage',      food: 8,  zones: 6, zr: 90, zspeed: 60, time: 112, types: ['guardian', 'guardian', 'patroller', 'chaser'] },
        { name: 'The Infected Heart',food: 9,  zones: 6, zr: 86, zspeed: 66, time: 122, types: ['chaser', 'chaser', 'guardian', 'patroller'] },
        { name: 'The Last Harvest',  food: 10, zones: 7, zr: 84, zspeed: 72, time: 138, types: ['guardian', 'chaser', 'patroller'], boss: true }
    ];

    var state = 'menu';
    var level = 1, score = 0, hearts = 3, timeLeft = 0, bannerT = 0, elapsed = 0;
    var player, foods, zones, zombies, particles, floaters, bgCanvas;
    var bgLevel = 1;
    var IMG = {};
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
        Object.keys(files).forEach(function (k) {
            var im = new Image();
            im.onload = function () { if (k === 'floor' && bgCanvas) renderBackground(bgLevel); };
            im.src = files[k];
            IMG[k] = im;
        });
    })();
    function imgReady(k) { var im = IMG[k]; return im && im.complete && im.naturalWidth > 0; }
    function drawImgFit(k, cx, cy, maxW, maxH) {
        var im = IMG[k];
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
    var carrying = null, obstacles = [], queenPhase = 1, deathCause = '';
    var nest = { x: PLAY.x + 54, y: PLAY.y + PLAY.h / 2 };
    var FOOD_INFO = {
        crumb: { points: 20, speed: 1, label: 'Crumb' },
        berry: { points: 30, speed: 0.96, label: 'Berry' },
        honey: { points: 50, speed: 0.9, label: 'Honey drop' },
        mushroom: { points: 45, speed: 0.93, label: 'Mushroom' },
        aphid: { points: 60, speed: 0.85, label: 'Aphid' },
        sugar: { points: 35, speed: 0.95, label: 'Sugar crystals' },
        fruit: { points: 70, speed: 0.78, label: 'Heavy fruit' }
    };
    var FACTS = [
        'Real zombie ants are infected by Ophiocordyceps fungi.',
        'The fungus can steer an ant to a leaf before it dies.',
        'Infected ants often bite a leaf vein and stay locked there.',
        'A fungal stalk can later grow from the ant and release spores.',
        'Healthy nestmates may carry infected ants away from the colony.',
        'Ants use scent trails to guide nestmates to food.',
        'Some ants can carry many times their own body weight.',
        'Forest fungi help recycle dead wood and leaves.',
        'Spores travel through air, water, and contact with surfaces.',
        'The real fungus does not control the ant’s brain like a puppet master.'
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
        easy:   { z: 0.78, t: 1.25, label: 'Easy' },
        normal: { z: 1,    t: 1,    label: 'Normal' },
        hard:   { z: 1.22, t: 0.9,  label: 'Hard' }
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
        { id: 'first',    label: '🌱 First Harvest — complete level 1' },
        { id: 'stars10',  label: '⭐ Star Collector — earn 10 stars' },
        { id: 'untouched',label: '✨ Untouched — finish a level with 3 stars' },
        { id: 'sprinter', label: '⚡ Sprinter — sprint 10 times' },
        { id: 'treasure', label: '💎 Treasure Hunter — collect 5 special items' },
        { id: 'queen',    label: '👑 Queen Slayer — defeat the Infected Queen' }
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
    function sfx(name) {
        if (name === 'food') { tone(660, 0.12, 'sine', 0.09); setTimeout(function () { tone(990, 0.16, 'sine', 0.08); }, 70); }
        else if (name === 'hurt') { tone(180, 0.3, 'sawtooth', 0.1); }
        else if (name === 'alert') { tone(880, 0.1, 'square', 0.045); }
        else if (name === 'done') { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.22, 'sine', 0.09); }, i * 110); }); }
        else if (name === 'over') { [392, 330, 262].forEach(function (f, i) { setTimeout(function () { tone(f, 0.3, 'sine', 0.09); }, i * 160); }); }
        else if (name === 'click') { tone(520, 0.07, 'sine', 0.06); }
    }

    function rand(a, b) { return a + Math.random() * (b - a); }
    function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

    function levelObstacles(n) {
        var layouts = {
            4: [{ x: 315, y: 238, w: 190, h: 36, type: 'log' }, { x: 565, y: 350, w: 36, h: 145, type: 'log' }],
            5: [{ x: 285, y: 150, w: 82, h: 48, type: 'rock' }, { x: 500, y: 390, w: 92, h: 50, type: 'rock' }, { x: 430, y: 255, w: 150, h: 32, type: 'log' }],
            6: [{ x: 292, y: 86, w: 34, h: 205, type: 'log' }, { x: 505, y: 292, w: 34, h: 220, type: 'log' }],
            7: [{ x: 255, y: 210, w: 76, h: 46, type: 'rock' }, { x: 475, y: 350, w: 84, h: 48, type: 'rock' }, { x: 390, y: 130, w: 150, h: 32, type: 'log' }],
            8: [{ x: 270, y: 365, w: 86, h: 48, type: 'rock' }, { x: 470, y: 175, w: 165, h: 34, type: 'log' }, { x: 585, y: 390, w: 36, h: 125, type: 'log' }],
            9: [{ x: 270, y: 252, w: 34, h: 235, type: 'log' }, { x: 520, y: 86, w: 34, h: 220, type: 'log' }, { x: 390, y: 285, w: 78, h: 48, type: 'rock' }],
            10: [{ x: 300, y: 118, w: 170, h: 34, type: 'log' }, { x: 330, y: 422, w: 180, h: 34, type: 'log' }]
        };
        return (layouts[n] || []).map(function (o) { return Object.assign({}, o); });
    }
    function pointInObstacle(x, y, pad) {
        pad = pad || 0;
        for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i];
            if (x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad) return true;
        }
        return false;
    }
    function resolveObstacles(ent, radius) {
        obstacles.forEach(function (o) {
            var cx = Math.max(o.x, Math.min(o.x + o.w, ent.x));
            var cy = Math.max(o.y, Math.min(o.y + o.h, ent.y));
            var dx = ent.x - cx, dy = ent.y - cy;
            var d2 = dx * dx + dy * dy;
            if (d2 > radius * radius) return;
            if (d2 > 0.01) {
                var d = Math.sqrt(d2);
                ent.x = cx + dx / d * radius;
                ent.y = cy + dy / d * radius;
            } else {
                var left = ent.x - o.x, right = o.x + o.w - ent.x;
                var top = ent.y - o.y, bottom = o.y + o.h - ent.y;
                var m = Math.min(left, right, top, bottom);
                if (m === left) ent.x = o.x - radius;
                else if (m === right) ent.x = o.x + o.w + radius;
                else if (m === top) ent.y = o.y - radius;
                else ent.y = o.y + o.h + radius;
            }
        });
    }

    // ---------- validação do mapa (BFS): todos os alimentos alcançáveis ----------
    function mapIsFair(spawn, zoneList, foodList) {
        var cell = 20;
        var cols = Math.ceil(PLAY.w / cell), rows = Math.ceil(PLAY.h / cell);
        function blocked(cx, cy) {
            var x = PLAY.x + cx * cell + cell / 2, y = PLAY.y + cy * cell + cell / 2;
            for (var i = 0; i < zoneList.length; i++) {
                var z = zoneList[i];
                if (dist2(x, y, z.x, z.y) < (z.r + 12) * (z.r + 12)) return true;
            }
            return pointInObstacle(x, y, 16);
        }
        var scx = Math.floor((spawn.x - PLAY.x) / cell), scy = Math.floor((spawn.y - PLAY.y) / cell);
        var seen = {}, queue = [[scx, scy]];
        seen[scx + ',' + scy] = true;
        while (queue.length) {
            var cur = queue.shift();
            var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (var d = 0; d < 4; d++) {
                var nx = cur[0] + dirs[d][0], ny = cur[1] + dirs[d][1];
                if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
                var key = nx + ',' + ny;
                if (seen[key] || blocked(nx, ny)) continue;
                seen[key] = true;
                queue.push([nx, ny]);
            }
        }
        for (var f = 0; f < foodList.length; f++) {
            var fx = Math.floor((foodList[f].x - PLAY.x) / cell);
            var fy = Math.floor((foodList[f].y - PLAY.y) / cell);
            var ok = false;
            for (var ox = -1; ox <= 1 && !ok; ox++) {
                for (var oy = -1; oy <= 1 && !ok; oy++) {
                    if (seen[(fx + ox) + ',' + (fy + oy)]) ok = true;
                }
            }
            if (!ok) return false;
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
        obstacles = levelObstacles(n);
        rings = []; queen = null;
        particles = [];
        floaters = [];
        player = {
            x: PLAY.x + 118, y: PLAY.y + PLAY.h / 2, vx: 0, vy: 0,
            angle: 0, phase: 0, inv: 0, moving: false
        };
        var spawn = { x: player.x, y: player.y };
        var attempt = 0, placed = false;
        while (!placed && attempt < 600) {
            attempt++;
            zones = [];
            var guard = 0;
            while (zones.length < L.zones && guard++ < 400) {
                var zx = rand(PLAY.x + 175, PLAY.x + PLAY.w - 85);
                var zy = rand(PLAY.y + 88, PLAY.y + PLAY.h - 88);
                var zr = L.zr * rand(0.85, 1.1);
                var ok = dist2(zx, zy, spawn.x, spawn.y) > 240 * 240 && dist2(zx, zy, nest.x, nest.y) > 235 * 235 && !pointInObstacle(zx, zy, 24);
                for (var i = 0; i < zones.length && ok; i++) {
                    var need = (zr + zones[i].r) * 0.74;
                    if (dist2(zx, zy, zones[i].x, zones[i].y) < need * need) ok = false;
                }
                if (ok) zones.push({ x: zx, y: zy, r: zr, rBase: zr, seed: rand(0, 6.28) });
            }
            foods = [];
            var kinds = ['berry', 'honey', 'crumb', 'mushroom', 'fruit', 'aphid', 'sugar'];
            // comida em lugares mais difíceis: longe do ninho, perto das zonas e dos cantos
            var cand = [];
            for (var ci = 0; ci < 320; ci++) {
                var fx = rand(PLAY.x + 40, PLAY.x + PLAY.w - 40);
                var fy = rand(PLAY.y + 40, PLAY.y + PLAY.h - 40);
                if (dist2(fx, fy, spawn.x, spawn.y) < 150 * 150) continue;
                if (dist2(fx, fy, nest.x, nest.y) < 215 * 215) continue;
                if (pointInObstacle(fx, fy, 36)) continue;
                if (fy > PLAY.y + PLAY.h - 118 && (fx < PLAY.x + 175 || fx > PLAY.x + PLAY.w - 175)) continue;
                var edge = 1e9, fok = true;
                for (var z = 0; z < zones.length; z++) {
                    var zd = Math.sqrt(dist2(fx, fy, zones[z].x, zones[z].y)) - zones[z].r;
                    if (zd < 34) { fok = false; break; }
                    if (zd < edge) edge = zd;
                }
                if (!fok) continue;
                var dNest = Math.sqrt(dist2(fx, fy, nest.x, nest.y));
                var edgeBonus = Math.max(0, 210 - edge) * 1.15;
                var corner = Math.max(0, fx - (PLAY.x + PLAY.w * 0.55)) * 0.5
                    + Math.max(0, Math.abs(fy - (PLAY.y + PLAY.h / 2)) - PLAY.h * 0.28) * 0.7;
                cand.push({ x: fx, y: fy, score: dNest * 0.55 + edgeBonus + corner + rand(0, 110) });
            }
            cand.sort(function (a, b) { return b.score - a.score; });
            for (var cj = 0; cj < cand.length && foods.length < L.food; cj++) {
                var cnd = cand[cj], spaced = true;
                for (var f = 0; f < foods.length; f++) {
                    if (dist2(cnd.x, cnd.y, foods[f].x, foods[f].y) < 64 * 64) { spaced = false; break; }
                }
                if (spaced) foods.push({ x: cnd.x, y: cnd.y, kind: kinds[foods.length % kinds.length], taken: false, seed: rand(0, 6.28) });
            }
            items = [];
            var itemKinds = ['leaf', 'crystal', 'flower', 'water'];
            var itemCount = n >= 7 ? 2 : (n >= 3 ? 1 : 0);
            guard = 0;
            while (items.length < itemCount && guard++ < 400) {
                var ix2 = rand(PLAY.x + 50, PLAY.x + PLAY.w - 50);
                var iy2 = rand(PLAY.y + 50, PLAY.y + PLAY.h - 50);
                var iok = dist2(ix2, iy2, spawn.x, spawn.y) > 160 * 160 && dist2(ix2, iy2, nest.x, nest.y) > 165 * 165 && !pointInObstacle(ix2, iy2, 50)
                    && !(iy2 > PLAY.y + PLAY.h - 118 && (ix2 < PLAY.x + 175 || ix2 > PLAY.x + PLAY.w - 175));
                for (var iz = 0; iz < zones.length && iok; iz++) {
                    if (dist2(ix2, iy2, zones[iz].x, zones[iz].y) < (zones[iz].r + 46) * (zones[iz].r + 46)) iok = false;
                }
                if (iok) items.push({ x: ix2, y: iy2, kind: itemKinds[(n + items.length) % 4], taken: false, seed: rand(0, 6.28) });
            }
            placed = zones.length === L.zones && foods.length === L.food && mapIsFair(spawn, zones, foods.concat(items));
        }
        zombies = L.types.map(function (type, i) {
            var zx, zy, tries = 0;
            do {
                zx = rand(PLAY.x + 320, PLAY.x + PLAY.w - 60);
                zy = rand(PLAY.y + 60, PLAY.y + PLAY.h - 60);
                tries++;
            } while (tries < 80 && (dist2(zx, zy, spawn.x, spawn.y) < 300 * 300 || pointInObstacle(zx, zy, 34)));
            var home = null;
            if (type === 'guardian' && zones.length) {
                home = zones[i % zones.length];
                zx = Math.max(PLAY.x + 44, Math.min(PLAY.x + PLAY.w - 44, home.x + home.r + 34));
                zy = Math.max(PLAY.y + 44, Math.min(PLAY.y + PLAY.h - 44, home.y));
            }
            var waypoints = [];
            if (type === 'patroller') {
                for (var w = 0; w < 3; w++) {
                    var wx = rand(PLAY.x + 200, PLAY.x + PLAY.w - 60);
                    var wy = rand(PLAY.y + 60, PLAY.y + PLAY.h - 60);
                    if (pointInObstacle(wx, wy, 42)) wy = PLAY.y + PLAY.h / 2;
                    waypoints.push({ x: wx, y: wy });
                }
            }
            var zombieStart = { x: zx, y: zy };
            resolveObstacles(zombieStart, 30);
            return {
                x: zombieStart.x, y: zombieStart.y, type: type, home: home, waypoints: waypoints, wp: 0,
                tx: zx, ty: zy, wait: 0, angle: rand(0, 6.28), phase: rand(0, 6.28),
                mode: 'calm', alertT: 0, orbit: rand(0, 6.28)
            };
        });
        if (L.boss) {
            queen = {
                x: PLAY.x + PLAY.w - 130, y: PLAY.y + PLAY.h / 2,
                angle: Math.PI, phase: 0, ringT: 3.2, telegraph: 0, fallen: false
            };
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
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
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
    window.addEventListener('keydown', function (e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) e.preventDefault();
        keys[e.key.toLowerCase()] = true;
        if (e.key === ' ' || e.key === 'Enter') handleTap(W / 2, H / 2, true);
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
            var joySize = portrait ? Math.max(76, Math.min(132, barP * 0.94)) : Math.max(84, Math.min(100, bar * 0.82));
            joyEl.style.width = joySize + 'px';
            joyEl.style.height = joySize + 'px';
            var sprintSize = portrait ? Math.max(64, Math.min(88, barP * 0.94)) : Math.max(60, Math.min(68, bar * 0.72));
            sprintEl.style.width = sprintSize + 'px';
            sprintEl.style.height = sprintSize + 'px';
            sprintEl.style.fontSize = Math.round(sprintSize * 0.42) + 'px';
            if (portrait) {
                // controlos antigos: joystick centrado em cima, raio centrado em baixo
                var bottomGap = Math.max(0, window.innerHeight - (vvTop + vvH));
                var topEl = settings.lefty ? sprintEl : joyEl;
                var bottomEl = settings.lefty ? joyEl : sprintEl;
                topEl.style.left = '50%';
                topEl.style.right = 'auto';
                topEl.style.top = (vvTop + 16) + 'px';
                topEl.style.bottom = 'auto';
                topEl.style.transform = 'translateX(-50%)';
                bottomEl.style.left = '50%';
                bottomEl.style.right = 'auto';
                bottomEl.style.top = 'auto';
                bottomEl.style.bottom = (bottomGap + 16) + 'px';
                bottomEl.style.transform = 'translateX(-50%)';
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
    function floater(x, y, text, color) {
        var half = Math.min(240, text.length * 5.2);
        x = Math.max(half + 8, Math.min(W - half - 8, x));
        floaters.push({ x: x, y: y, text: text, color: color || '#fef9c3', t: 0 });
    }
    function hurtPlayer(fromX, fromY) {
        if (player.inv > 0) return;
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
        player.kbx = dx / d * 330;
        player.kby = dy / d * 330;
        if (hearts <= 0) {
            deathCause = 'caught';
            state = 'gameover';
            track('forager_game_over', { level: level, cause: deathCause, score: score });
            sfx('over');
        }
    }

    // ---------- IA das zombies ----------
    var AI = {
        wanderer:  { detect: 105, chaseMul: 1.55 },
        patroller: { detect: 125, chaseMul: 1.7 },
        chaser:    { detect: 205, chaseMul: 1.95 },
        guardian:  { detect: 175, chaseMul: 1.8 }
    };
    function updateZombie(z, dt, L) {
        var dPlayer = Math.sqrt(dist2(z.x, z.y, player.x, player.y));
        var ai = AI[z.type];
        var detectR = ai.detect;
        if (z.type === 'guardian' && z.home) {
            var dHomePlayer = Math.sqrt(dist2(z.home.x, z.home.y, player.x, player.y));
            if (dHomePlayer < z.home.r + 95) detectR = Math.max(detectR, 260);
        }
        if (z.mode === 'calm' && dPlayer < detectR && player.inv <= 0) {
            z.mode = 'chase';
            z.alertT = 0.85;
            startleT = Math.max(startleT, 0.35);
            sfx('alert');
        } else if (z.mode === 'chase' && (dPlayer > 300 || player.inv > 0)) {
            z.mode = 'calm';
        }
        var tx = null, ty = null, speed = L.zspeed * DIFF[settings.difficulty].z;
        if (z.mode === 'chase') {
            tx = player.x; ty = player.y;
            speed = Math.min(L.zspeed * ai.chaseMul * DIFF[settings.difficulty].z, 165);
        } else if (z.type === 'guardian' && z.home) {
            z.orbit += dt * 0.42;
            tx = z.home.x + Math.cos(z.orbit) * (z.home.r + 36);
            ty = z.home.y + Math.sin(z.orbit) * (z.home.r + 36);
            speed = L.zspeed * 1.15 * DIFF[settings.difficulty].z;
        } else if (z.type === 'patroller' && z.waypoints.length) {
            var wp = z.waypoints[z.wp];
            tx = wp.x; ty = wp.y;
            if (dist2(z.x, z.y, tx, ty) < 26 * 26) {
                z.wait += dt;
                if (z.wait > 0.9) { z.wait = 0; z.wp = (z.wp + 1) % z.waypoints.length; }
                tx = null;
            }
        } else {
            if (z.wait > 0) { z.wait -= dt; }
            else if (dist2(z.x, z.y, z.tx, z.ty) < 24 * 24) {
                z.tx = rand(PLAY.x + 60, PLAY.x + PLAY.w - 60);
                z.ty = rand(PLAY.y + 50, PLAY.y + PLAY.h - 50);
                z.wait = rand(0.3, 1.3);
            } else { tx = z.tx; ty = z.ty; }
        }
        if (tx !== null) {
            var dx = tx - z.x, dy = ty - z.y;
            var d = Math.sqrt(dx * dx + dy * dy) || 1;
            var wob = Math.sin(elapsed * 2.2 + z.phase) * (z.mode === 'chase' ? 0.06 : 0.22);
            var ang = Math.atan2(dy, dx) + wob;
            z.angle = ang;
            var step = Math.min(speed * dt, d);
            var beforeX = z.x, beforeY = z.y;
            z.x += Math.cos(ang) * step;
            z.y += Math.sin(ang) * step;
            z.phase += dt * speed * 0.16;
            z.x = Math.max(PLAY.x + 24, Math.min(PLAY.x + PLAY.w - 24, z.x));
            z.y = Math.max(PLAY.y + 24, Math.min(PLAY.y + PLAY.h - 24, z.y));
            resolveObstacles(z, 26);
            var moved = Math.sqrt(dist2(z.x, z.y, beforeX, beforeY));
            if (step > 0.5 && moved < step * 0.35 && obstacles.length) {
                var side = Math.sin(z.phase * 0.7) >= 0 ? 1 : -1;
                z.x += -Math.sin(ang) * side * speed * dt * 0.9;
                z.y += Math.cos(ang) * side * speed * dt * 0.9;
                z.x = Math.max(PLAY.x + 24, Math.min(PLAY.x + PLAY.w - 24, z.x));
                z.y = Math.max(PLAY.y + 24, Math.min(PLAY.y + PLAY.h - 24, z.y));
                resolveObstacles(z, 26);
            }
        }
        if (z.alertT > 0) z.alertT -= dt;
        if (dPlayer < 36) hurtPlayer(z.x, z.y);
    }

    function updateQueen(dt) {
        var d = Math.sqrt(dist2(queen.x, queen.y, player.x, player.y));
        var frac = foods.length ? deliveredCount() / foods.length : 0;
        var phase = frac >= 0.75 ? 3 : (frac >= 0.4 ? 2 : 1);
        if (phase > queenPhase) {
            queenPhase = phase;
            toast = { text: phase === 2 ? '👑 The Queen is angry!' : '👑 The Queen is furious!', t: 0 };
            sfx('alert');
            burst(queen.x, queen.y - 40, '#fbbf24', 24, 150);
        }
        if (d < 340 && player.inv <= 0) {
            var ang = Math.atan2(player.y - queen.y, player.x - queen.x);
            queen.angle = ang;
            var speed = (d > 120 ? 96 : 58) * (1 + (queenPhase - 1) * 0.22) * DIFF[settings.difficulty].z;
            queen.x += Math.cos(ang) * speed * dt;
            queen.y += Math.sin(ang) * speed * dt;
            queen.phase += dt * speed * 0.075;
        }
        queen.x = Math.max(PLAY.x + 56, Math.min(PLAY.x + PLAY.w - 56, queen.x));
        queen.y = Math.max(PLAY.y + 56, Math.min(PLAY.y + PLAY.h - 56, queen.y));
        resolveObstacles(queen, 48);
        if (d < 64) hurtPlayer(queen.x, queen.y);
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
            if (queen.ringT <= 0 && d < 300) {
                queen.telegraph = queenPhase >= 3 ? 0.7 : 0.85;
                queen.ringT = queenPhase >= 3 ? 4.6 : (queenPhase === 2 ? 5.6 : 6.5);
                sfx('alert');
            } else if (queen.ringT <= 0) {
                queen.ringT = 1.2;
            }
        }
    }

    function update(dt) {
        elapsed += dt;
        if (toast) { toast.t += dt; if (toast.t > 3.4) toast = null; }
        if (fsFlash > 0) fsFlash = Math.max(0, fsFlash - dt);
        if (shake > 0) shake = Math.max(0, shake - dt * 26);
        if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - dt * 1.4);
        if (startleT > 0) startleT = Math.max(0, startleT - dt);
        particles = particles.filter(function (p) {
            p.t += dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vy += 130 * dt;
            return p.t < p.life;
        });
        floaters = floaters.filter(function (f) {
            f.t += dt; f.y -= 34 * dt;
            return f.t < 1.15;
        });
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
        stats.playTime += dt;
        levelT += dt;
        saveT += dt;
        if (saveT >= 5) { saveT = 0; saveAll(); }
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
        timeLeft -= dt;
        var timeExpired = timeLeft <= 0;
        if (timeExpired) timeLeft = 0;
        if (player.inv > 0) player.inv -= dt;

        // movimento: aceleração suave, diagonal normalizada, inércia
        var ix = 0, iy = 0;
        if (keys['arrowleft'] || keys['a']) ix -= 1;
        if (keys['arrowright'] || keys['d']) ix += 1;
        if (keys['arrowup'] || keys['w']) iy -= 1;
        if (keys['arrowdown'] || keys['s']) iy += 1;
        if (joy.active && (Math.abs(joy.dx) > 0.14 || Math.abs(joy.dy) > 0.14)) {
            ix = joy.dx;
            iy = joy.dy;
        } else if (pointer.down) {
            var pdx = pointer.x - player.x, pdy = pointer.y - player.y;
            var pd = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pd > 14) {
                var strength = Math.min(1, pd / 90);
                ix = pdx / pd * strength;
                iy = pdy / pd * strength;
            }
        }
        var il = Math.sqrt(ix * ix + iy * iy);
        if (il > 1) { ix /= il; iy /= il; }
        if (sprintT > 0) {
            sprintT -= dt;
            if (Math.random() < 0.65) {
                particles.push({ x: player.x + rand(-8, 8), y: player.y + rand(-6, 10), vx: -player.vx * 0.25, vy: rand(-14, 14), life: 0.42, t: 0, color: '#bae6fd', r: rand(2.4, 4.4) });
            }
        }
        if (sprintCd > 0) sprintCd -= dt;
        var carryMul = carrying ? FOOD_INFO[carrying.kind].speed : 1;
        var ACCEL = (sprintT > 0 ? 2400 : 1500) * (0.72 + carryMul * 0.28);
        var MAXV = (sprintT > 0 ? 338 : 218) * carryMul;
        player.vx += ix * ACCEL * dt;
        player.vy += iy * ACCEL * dt;
        var damp = Math.exp(-(il > 0.05 ? 2.1 : 5.2) * dt);
        player.vx *= damp;
        player.vy *= damp;
        var spd = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
        if (spd > MAXV) {
            player.vx = player.vx / spd * MAXV;
            player.vy = player.vy / spd * MAXV;
            spd = MAXV;
        }
        player.x += (player.vx + (player.kbx || 0)) * dt;
        player.y += (player.kby ? player.vy + player.kby : player.vy) * dt;
        if (player.kbx || player.kby) {
            var kbDamp = Math.exp(-6 * dt);
            player.kbx *= kbDamp; player.kby *= kbDamp;
            if (Math.abs(player.kbx) < 4) player.kbx = 0;
            if (Math.abs(player.kby) < 4) player.kby = 0;
        }
        player.x = Math.max(PLAY.x + 22, Math.min(PLAY.x + PLAY.w - 22, player.x));
        player.y = Math.max(PLAY.y + 22, Math.min(PLAY.y + PLAY.h - 22, player.y));
        resolveObstacles(player, 24);
        player.moving = spd > 24;
        if (player.moving) {
            var target = Math.atan2(player.vy, player.vx);
            var diff = target - player.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.angle += diff * Math.min(1, dt * 11);
            player.phase += dt * spd * 0.085;
        }

        if (!carrying) {
            foods.forEach(function (f) {
                if (!carrying && !f.taken && dist2(player.x, player.y, f.x, f.y) < 36 * 36) {
                    carrying = f;
                    sfx('click');
                    burst(f.x, f.y, '#fde68a', 8, 80);
                    floater(f.x, f.y - 24, FOOD_INFO[f.kind].label + ' · to the nest!', '#fef9c3');
                }
            });
        } else if (dist2(player.x, player.y, nest.x, nest.y) < 62 * 62) {
            var delivered = carrying;
            carrying = null;
            delivered.taken = true;
            stats.food++;
            combo = comboT > 0 ? combo + 1 : 1;
            comboT = 10;
            var comboBonus = combo >= 3 ? (combo - 2) * 5 : 0;
            var points = FOOD_INFO[delivered.kind].points;
            score += points + comboBonus;
            sfx('food');
            burst(nest.x, nest.y, '#86efac', 18, 120);
            floater(nest.x + 18, nest.y - 46, '+' + points + (comboBonus ? ' · Combo ×' + combo : ''), '#bbf7d0');
            saveAll();
            if (foods.every(function (o) { return o.taken; })) {
                var bonus = 100 + Math.round(timeLeft) * 5;
                score += bonus;
                lastStars = 1
                    + (timeLeft >= levelTimeTotal * 0.35 ? 1 : 0)
                    + (!damageTaken ? 1 : 0);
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
                state = 'leveldone';
                sfx('done');
                burst(player.x, player.y - 10, '#86efac', 34, 190);
                burst(nest.x, nest.y - 10, '#fde68a', 24, 160);
                floater(player.x, player.y - 44, '+' + bonus + ' bonus', '#86efac');
            }
        }
        items.forEach(function (it) {
            if (!it.taken && dist2(player.x, player.y, it.x, it.y) < 36 * 36) {
                it.taken = true;
                stats.items++;
                if (stats.items >= 5) unlock('treasure');
                saveAll();
                sfx('food');
                if (it.kind === 'leaf') {
                    if (hearts < 3) { hearts++; floater(it.x, it.y - 20, '+1 ❤️', '#86efac'); }
                    else { score += 50; floater(it.x, it.y - 20, '+50', '#86efac'); }
                    burst(it.x, it.y, '#86efac', 16, 110);
                } else if (it.kind === 'crystal') {
                    score += 100;
                    floater(it.x, it.y - 20, '+100 💎', '#a5f3fc');
                    burst(it.x, it.y, '#a5f3fc', 18, 125);
                } else if (it.kind === 'flower') {
                    score += 150;
                    timeLeft += 5;
                    floater(it.x, it.y - 20, '+150 · +5s 🌸', '#fde68a');
                    burst(it.x, it.y, '#fde68a', 22, 140);
                } else {
                    timeLeft += 8;
                    floater(it.x, it.y - 20, '+8s 💧', '#93c5fd');
                    burst(it.x, it.y, '#93c5fd', 16, 110);
                }
            }
        });
        zones.forEach(function (z) {
            z.r = level >= 7 && !reduced ? z.rBase * (1 + Math.sin(elapsed * 1.35 + z.seed) * 0.1) : z.rBase;
            if (dist2(player.x, player.y, z.x, z.y) < (z.r - 8) * (z.r - 8)) {
                hurtPlayer(z.x, z.y);
            }
        });
        if (queen && !queen.fallen) updateQueen(dt);
        rings = rings.filter(function (ring) {
            ring.r += 215 * dt;
            var d = Math.sqrt(dist2(player.x, player.y, ring.x, ring.y));
            if (!ring.hit && Math.abs(d - ring.r) < 17) {
                ring.hit = true;
                hurtPlayer(ring.x, ring.y);
            }
            return ring.r < 205;
        });
        zombies.forEach(function (z) { updateZombie(z, dt, L); });
        if (timeExpired && state === 'playing') {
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
            var im = IMG[antKey];
            var ah = 108 * scale, aw = ah * im.naturalWidth / im.naturalHeight;
            var breathe2 = opts.idle ? 1 + Math.sin(elapsed * 2.6) * 0.018 : 1;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle + Math.PI / 2);
            ctx.scale(breathe2, breathe2);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(0,0,0,.20)';
            ctx.beginPath(); ctx.ellipse(2, 6, aw * 0.27, ah * 0.38, 0, 0, 6.29); ctx.fill();
            var ph = opts.idle ? elapsed * 3.2 : phase * 1.9;
            var amp = (opts.idle ? 0.9 : 2.6) * scale;
            var cols = 16, rows = 22, tw = aw / cols, th = ah / rows;
            for (var r2 = 0; r2 < rows; r2++) {
                for (var c2 = 0; c2 < cols; c2++) {
                    var u = c2 / cols, v = r2 / rows;
                    var leg = Math.abs(u - 0.5) * 2;
                    var offX = Math.sin(ph - v * 6.5) * amp * (0.25 + leg * 1.5);
                    var offY = Math.cos(ph - v * 6.5 + (u < 0.5 ? 0 : Math.PI)) * amp * 0.8 * leg * leg;
                    ctx.drawImage(im, u * im.naturalWidth, v * im.naturalHeight,
                        im.naturalWidth / cols + 1, im.naturalHeight / rows + 1,
                        -aw / 2 + c2 * tw + offX, -ah / 2 + r2 * th + offY, tw + 1.2, th + 1.2);
                }
            }
            ctx.restore();
            if (zombie && !opts.queen && !reduced && Math.random() < 0.06) {
                particles.push({ x: x + Math.cos(angle) * 52 * scale, y: y + Math.sin(angle) * 52 * scale,
                    vx: rand(-8, 8), vy: rand(-26, -12), life: 0.9, t: 0, color: '#fdba74', r: rand(1.6, 3) });
            }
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
            ctx.fillText('NEST', 0, 62);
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
        ctx.fillText('NEST', 0, 48);
        ctx.restore();
    }
    function drawObstacles() {
        obstacles.forEach(function (o) {
            ctx.save();
            ctx.fillStyle = 'rgba(0,0,0,.28)';
            ctx.beginPath(); ctx.roundRect(o.x + 4, o.y + 7, o.w, o.h, 16); ctx.fill();
            if (imgReady(o.type === 'log' ? 'log' : 'rock')) {
                var oim = IMG[o.type === 'log' ? 'log' : 'rock'];
                ctx.save();
                ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
                if (o.type === 'log' && o.h > o.w) ctx.rotate(Math.PI / 2);
                var ow = o.type === 'log' && o.h > o.w ? o.h : o.w;
                var oh = o.type === 'log' && o.h > o.w ? o.w : o.h;
                ctx.drawImage(oim, -ow / 2 - 4, -oh / 2 - 6, ow + 8, oh + 12);
                ctx.restore();
                ctx.restore();
                return;
            }
            if (o.type === 'log') {
                var lg = ctx.createLinearGradient(o.x, o.y, o.x, o.y + o.h);
                lg.addColorStop(0, '#8a5a2b');
                lg.addColorStop(0.5, '#65401d');
                lg.addColorStop(1, '#3f2712');
                ctx.fillStyle = lg;
                ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 16); ctx.fill();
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
        if (imgReady(it.kind)) {
            drawImgFit(it.kind, 0, 0, 50, 50);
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
        if (it.kind === 'leaf') {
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

    function drawZone(z) {
        var pulse = reduced ? 0 : Math.sin(elapsed * 2.1 + z.seed) * 4;
        var r = z.r + pulse;
        var g = ctx.createRadialGradient(z.x, z.y, 6, z.x, z.y, r);
        g.addColorStop(0, 'rgba(163,230,53,.20)');
        g.addColorStop(0.65, 'rgba(101,163,13,.13)');
        g.addColorStop(1, 'rgba(74,222,128,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, 6.29); ctx.fill();
        if (imgReady('fungus')) {
            ctx.save();
            ctx.globalAlpha = 0.96;
            drawImgFit('fungus', z.x, z.y, r * 2.05, r * 2.05);
            ctx.restore();
            if (!reduced && Math.random() < 0.16) {
                particles.push({ x: z.x + rand(-r * 0.7, r * 0.7), y: z.y + rand(-r * 0.5, r * 0.5),
                    vx: rand(-9, 9), vy: rand(-30, -14), life: 1.1, t: 0, color: '#fdba74', r: rand(1.6, 3.2) });
            }
        }
        ctx.strokeStyle = 'rgba(190,242,100,.45)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = reduced ? 0 : -elapsed * 18;
        ctx.beginPath(); ctx.arc(z.x, z.y, r - 10, 0, 6.29); ctx.stroke();
        ctx.setLineDash([]);
        // esporos a subir
        if (!reduced) {
            for (var s = 0; s < 9; s++) {
                var ph = (elapsed * 0.16 + s / 9 + z.seed) % 1;
                var sa = z.seed + s * 2.4;
                var sx = z.x + Math.cos(sa) * z.r * 0.55 + Math.sin(elapsed + s) * 7;
                var sy = z.y + Math.sin(sa) * z.r * 0.4 - ph * 52;
                ctx.globalAlpha = (1 - ph) * 0.65;
                ctx.fillStyle = '#d9f99d';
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
        var objKinds = ['berry', 'honey', 'crumb', 'mushroom', 'fruit', 'aphid', 'sugar'].filter(function (k) {
            return foods && foods.some(function (f) { return f.kind === k; });
        });
        ctx.fillText((compact || objKinds.length > 5) ? 'Lv ' + level : 'Level ' + level + ' · ' + LEVELS[level - 1].name, 16, 37);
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
    }

    function drawObjectiveChips(kinds) {
        if (!kinds.length) return;
        var chipW = Math.min(66, 400 / kinds.length);
        var groupW = kinds.length * chipW + 92;
        var gx = Math.max(138, (W - groupW) / 2 - 6);
        kinds.forEach(function (k, i) {
            var total = foods.filter(function (f) { return f.kind === k; }).length;
            var done = foods.filter(function (f) { return f.kind === k && f.taken; }).length;
            var cx = gx + i * chipW;
            if (imgReady(k)) drawImgFit(k, cx + 15, 29, 32, 34);
            ctx.textAlign = 'left';
            ctx.font = '800 15.5px Inter, sans-serif';
            ctx.fillStyle = done >= total ? '#8df0ab' : '#eaffef';
            ctx.fillText(done + '/' + total + (done >= total ? '✓' : ''), cx + 33, 35);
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
        ctx.beginPath(); ctx.roundRect(W / 2 - 190, 64, 380, 34, 12); ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 14px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('👑 Queen’s grip · Phase ' + queenPhase, W / 2 - 176, 86);
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 36, 74, 212, 13, 6.5); ctx.fill();
        ctx.fillStyle = queen.fallen ? '#4ade80' : '#f59e0b';
        ctx.beginPath(); ctx.roundRect(W / 2 - 36, 74, 212 * frac, 13, 6.5); ctx.fill();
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
        var text = '🐜 I scored ' + score + ' in Zombie Ant — The Forager on CurOLO! ⭐ ' + totalStars() + '/30 stars. Can you beat Lina’s harvest?';
        track('forager_share', { level: level, score: score });
        function copyScore() {
            try {
                var p = navigator.clipboard.writeText(text + ' https://cur-olo.xyz/games/zombie-ant/');
                if (p && p.catch) p.catch(function () { toast = { text: '⭐ Score: ' + score, t: 0 }; });
                toast = { text: '📋 Score copied — paste it anywhere!', t: 0 };
            } catch (e) {
                toast = { text: '⭐ Score: ' + score, t: 0 };
            }
        }
        try {
            if (navigator.share) {
                navigator.share({ title: 'Zombie Ant — The Forager', text: text, url: 'https://cur-olo.xyz/games/zombie-ant/' }).catch(function () {});
                return;
            }
        } catch (e) {}
        copyScore();
    }
    function draw() {
        buttons = [];
        ctx.save();
        if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
        if (imgReady('floor')) {
            var fim2 = IMG.floor;
            var fs2 = Math.max(W / fim2.naturalWidth, H / fim2.naturalHeight);
            ctx.drawImage(fim2, (W - fim2.naturalWidth * fs2) / 2, (H - fim2.naturalHeight * fs2) / 2,
                fim2.naturalWidth * fs2, fim2.naturalHeight * fs2);
            ctx.fillStyle = (typeof level !== 'undefined' && level >= 8) ? 'rgba(4,18,14,.55)' : 'rgba(8,26,16,.30)';
            ctx.fillRect(0, 0, W, H);
        } else if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
        else { ctx.fillStyle = '#123524'; ctx.fillRect(0, 0, W, H); }

        var menuLike = ['menu', 'levels', 'settings', 'stats', 'story', 'confirmreset'].indexOf(state) >= 0;
        if (!menuLike) {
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
            var typeColors = { wanderer: '#a3e635', patroller: '#38bdf8', chaser: '#f87171', guardian: '#c084fc' };
            ctx.save();
            ctx.globalAlpha = z.mode === 'chase' ? 0.9 : 0.45;
            ctx.strokeStyle = typeColors[z.type] || '#fff';
            ctx.lineWidth = z.mode === 'chase' ? 3.4 : 2.2;
            ctx.setLineDash(z.mode === 'chase' ? [7, 6] : []);
            ctx.beginPath(); ctx.ellipse(z.x, z.y + 28, 38, 13, 0, 0, 6.29); ctx.stroke();
            ctx.restore();
            drawAntTop(z.x, z.y, z.angle, z.phase, true, 1, 1.02, { idle: z.mode === 'calm' && z.wait > 0 });
            if (z.alertT > 0) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, z.alertT / 0.4);
                ctx.fillStyle = '#fde047';
                ctx.font = '900 30px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('!', z.x, z.y - 86 + Math.sin(elapsed * 14) * 2.5);
                ctx.restore();
            }
        });
        if (player) {
            var alpha = player.inv > 0 ? (reduced ? 0.65 : (Math.sin(elapsed * 22) > 0 ? 0.35 : 0.85)) : 1;
            var lean = player.moving ? Math.max(-1, Math.min(1, (player.vx * Math.cos(player.angle) + player.vy * Math.sin(player.angle)) / 218)) : 0;
            drawAntTop(player.x, player.y, player.angle, player.phase, false, alpha, 1.12, {
                idle: !player.moving, lean: lean, startle: startleT > 0
            });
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
            ctx.fillText(touchUI && !expanded ? '🕹️ Carry food to the NEST · tap ⛶ to play bigger' : '🕹️ Pick up food · carry it to the NEST · avoid ☠️ zones', W / 2, H - 36);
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
            ctx.fillText('— The Forager —', W / 2, 158);
            ctx.font = '400 16.5px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Guide Lina through the infected forest. 10 levels, one brave ant.', W / 2, 192);
            var by = 224;
            if (unlocked > 1) {
                addButton(W / 2 - 150, by, 300, 58, '▶  Continue · Level ' + unlocked, function () { startRun(unlocked); }, true);
                by += 70;
                addButton(W / 2 - 150, by, 300, 50, '↻  Play from level 1', function () { state = 'story'; }, false);
                by += 60;
            } else {
                addButton(W / 2 - 150, by, 300, 58, '▶  Play', function () { state = 'story'; }, true);
                by += 66;
            }
            addButton(W / 2 - 150, by, 300, 50, '🗺️  Levels', function () { state = 'levels'; }, false);
            by += 60;
            addButton(W / 2 - 150, by, 146, 50, '⚙️ Settings', function () { settingsFrom = 'menu'; state = 'settings'; }, false);
            addButton(W / 2 + 4, by, 146, 50, '🏆 Stats', function () { state = 'stats'; }, false);
            by += 72;
            ctx.fillStyle = '#ffe9a8';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText('⭐ ' + totalStars() + '/30    ·    Best score: ' + best + '    ·    ' + DIFF[settings.difficulty].label, W / 2, by);
        } else if (state === 'levels') {
            menuVeil();
            ctx.fillStyle = '#fff8ea';
            ctx.textAlign = 'center';
            ctx.font = '700 38px Lora, serif';
            ctx.fillText('Choose a level', W / 2, 84);
            ctx.font = '600 16px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('⭐ ' + totalStars() + '/30 stars', W / 2, 114);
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
            panel('Settings', [], 430);
            var rows = [
                { label: 'Sound', value: settings.sound ? '🔊 On' : '🔇 Off', fn: function () {
                    settings.sound = !settings.sound;
                    muted = !settings.sound;
                    saveAll();
                } },
                { label: 'Difficulty', value: DIFF[settings.difficulty].label, fn: function () {
                    settings.difficulty = settings.difficulty === 'easy' ? 'normal' : (settings.difficulty === 'normal' ? 'hard' : 'easy');
                    saveAll();
                } },
                { label: 'Calm motion', value: settings.calm ? 'On' : 'Off', fn: function () {
                    settings.calm = !settings.calm;
                    reduced = settings.calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    saveAll();
                } },
                { label: 'Left-handed controls', value: settings.lefty ? 'On' : 'Off', fn: function () {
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
            addButton(W / 2 - 220, 426, 200, 48, '🗑️ Reset progress', function () { state = 'confirmreset'; }, false);
            addButton(W / 2 + 20, 426, 210, 48, settingsFrom === 'pause' ? '←  Back' : '←  Menu', function () { state = settingsFrom === 'pause' ? 'paused' : 'menu'; }, true);
        } else if (state === 'confirmreset') {
            panel('Reset progress?', ['', 'Levels, stars, stats, and achievements', 'will be erased. This cannot be undone.']);
            addButton(W / 2 - 220, 360, 200, 52, 'Yes, erase', function () {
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
            addButton(W / 2 + 20, 360, 200, 52, '←  Keep it', function () { state = 'settings'; }, true);
        } else if (state === 'stats') {
            panel('Stats & achievements', [], 452, 54);
            ctx.textAlign = 'left';
            ctx.font = '600 17.5px Inter, sans-serif';
            ctx.fillStyle = '#f0fdf4';
            var mins = Math.floor(stats.playTime / 60);
            var statLines = [
                '⭐ Stars: ' + totalStars() + '/30',
                '🍓 Food collected: ' + stats.food,
                '💎 Special items: ' + stats.items,
                '⚡ Sprints: ' + stats.sprints,
                '🏁 Levels completed: ' + stats.completed,
                '⏱️ Time in the forest: ' + mins + ' min'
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
            ctx.fillText('Zombie Ant — The Forager', W / 2, 72);
            drawAntTop(168, 168, -0.45, elapsed * 6, false, 1, 1.25, { idle: true });
            ctx.textAlign = 'left';
            ctx.fillStyle = '#d9ecd9';
            ctx.font = '400 17.5px Inter, sans-serif';
            var storyLines = [
                'Deep in the rainforest, a fungus',
                'turns ants into zombies.',
                '',
                'You are Lina, the colony’s bravest',
                'forager — and the little ones',
                'are hungry.'
            ];
            storyLines.forEach(function (line, i) {
                ctx.fillText(line, 288, 118 + i * 26);
            });
            var rules = [
                { img: 'berry', title: 'Gather food', text: 'heavy fruit is worth more, but slows Lina down' },
                { img: 'fungus', title: 'Avoid the fungus', text: 'never touch the glowing infected zones' },
                { img: 'nest', title: 'Feed the colony', text: 'carry each piece to the nest · ❤️❤️❤️ per level' }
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
            ctx.fillText('Drag to walk · Arrow keys or WASD also work', W / 2, 448);
            if (unlocked > 1) {
                addButton(W / 2 - 272, 466, 264, 50, '▶  Start the story', function () { startRun(1); }, true);
                addButton(W / 2 + 8, 466, 264, 50, 'Continue · Level ' + unlocked, function () { startRun(unlocked); }, false);
            } else {
                addButton(W / 2 - 140, 466, 280, 50, '▶  Start the story', function () { startRun(1); }, true);
                if (best > 0) {
                    ctx.fillStyle = 'rgba(240,253,244,.75)';
                    ctx.font = '600 14px Inter, sans-serif';
                    ctx.fillText('Best score: ' + best + (totalStars() > 0 ? '   ·   ⭐ ' + totalStars() + '/30' : ''), W / 2, 532 - 4);
                }
            }
        } else if (state === 'banner') {
            ctx.fillStyle = 'rgba(3,20,14,.58)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '700 21px Inter, sans-serif';
            ctx.fillText('LEVEL ' + level + ' OF 10', W / 2, H / 2 - 76);
            ctx.font = '700 46px Lora, serif';
            ctx.fillText(LEVELS[level - 1].name, W / 2, H / 2 - 22);
            ctx.font = '400 18px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Deliver ' + LEVELS[level - 1].food + ' food to the nest · ' + levelTimeTotal + ' seconds', W / 2, H / 2 + 18);
            ctx.font = '600 16.5px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('⭐ Finish   ⭐⭐ Fast   ⭐⭐⭐ No damage', W / 2, H / 2 + 52);
            var tips = {
                1: '🧺 Pick up one food at a time and carry it home.',
                2: '⚡ New: a wandering zombie. Tap ⚡ to sprint!',
                3: '🔵 New: a patroller follows a route. Special items help you.',
                4: '🔴 New: a chaser hunts you. Logs block everyone.',
                5: 'Rocks and logs can break a zombie’s chase.',
                6: '🟣 New: a guardian circles its infected zone.',
                7: '☠️ In the Fungus Garden, infected zones breathe in and out.',
                8: '🌙 Night Forage: stay in Lina’s light and follow the food sparks.',
                9: 'The Infected Heart is crowded — plan your route home.',
                10: '👑 The Queen grows angrier as the harvest reaches the nest.'
            };
            ctx.fillStyle = '#bae6fd';
            ctx.font = '600 17px Inter, sans-serif';
            ctx.fillText(tips[level] || '', W / 2, H / 2 + 86);
            if (items.length) {
                var itemTips = {
                    leaf: '🍃 Leaf: +1 heart (or +50 points).',
                    crystal: '💎 Crystal: +100 points.',
                    flower: '🌸 Golden flower: +150 points and +5 seconds.',
                    water: '💧 Water drop: +8 seconds.'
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
            ctx.fillText('Tap anywhere to start', W / 2, H / 2 + (items.length > 1 ? 174 : 148));
            addButton(0, 0, W, H, '', function () { state = 'playing'; }, true);
        } else if (state === 'countdown') {
            ctx.fillStyle = 'rgba(3,20,14,.42)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '800 76px Lora, serif';
            ctx.fillText(String(Math.max(1, Math.ceil(countdownT / 0.5))), W / 2, H / 2 + 18);
            ctx.font = '600 18px Inter, sans-serif';
            ctx.fillText('Get ready…', W / 2, H / 2 + 58);
        } else if (state === 'paused') {
            panel('Paused', ['Take a breath, little forager.'], 452, 54, 440);
            addButton(W / 2 - 140, 230, 280, 54, '▶  Keep playing', startCountdown, true);
            addButton(W / 2 - 140, 296, 280, 48, muted ? '🔇 Sound: Off' : '🔊 Sound: On', function () {
                muted = !muted;
                settings.sound = !muted;
                saveAll();
            }, false);
            addButton(W / 2 - 140, 356, 280, 48, '⚙️  Settings', function () {
                settingsFrom = 'pause';
                state = 'settings';
            }, false);
            addButton(W / 2 - 140, 416, 280, 48, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'leveldone') {
            panel('Level complete! 🎉', [], 430);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#c9e8d2';
            ctx.font = '400 17.5px Inter, sans-serif';
            ctx.fillText('The colony eats tonight because of you, Lina.', W / 2, 196);
            ctx.font = '42px Inter, sans-serif';
            var starStr = '';
            for (var si = 0; si < 3; si++) starStr += si < lastStars ? '⭐' : '☆';
            ctx.fillText(starStr, W / 2, 242);
            ctx.fillStyle = '#f0fdf4';
            ctx.font = '600 17px Inter, sans-serif';
            ctx.fillText('Score ' + score + '   ·   Time left ' + Math.ceil(timeLeft) + 's   ·   Hearts ' + hearts + '/3', W / 2, 278);
            ctx.fillStyle = '#a7f3d0';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText((timeLeft >= levelTimeTotal * 0.35 ? '✓ Fast finish' : '☆ Fast finish') + '    ' + (!damageTaken ? '✓ No damage' : '☆ No damage') + (bestTimes[level] ? '    Best ' + bestTimes[level] + 's' : ''), W / 2, 306);
            ctx.fillStyle = '#fde68a';
            ctx.font = 'italic 600 15.5px Lora, serif';
            var factWords = ('Real science: ' + FACTS[level - 1]).split(' ');
            var factLines = [''];
            factWords.forEach(function (word) {
                var trial = factLines[factLines.length - 1] ? factLines[factLines.length - 1] + ' ' + word : word;
                if (ctx.measureText(trial).width > 500 && factLines.length < 2) factLines.push(word);
                else factLines[factLines.length - 1] = trial;
            });
            factLines.forEach(function (line, i) { ctx.fillText(line, W / 2, 336 + i * 22); });
            addButton(W / 2 - 230, 382, 270, 54, level >= 10 ? '🏆  Finish the story' : '▶  Next level', nextLevel, true);
            addButton(W / 2 + 55, 382, 175, 54, '↗  Share', shareScore, false);
        } else if (state === 'gameover') {
            panel('The fungus wins… 🍄', [
                '',
                hearts <= 0 ? 'Lina was caught by the infected forest.' : 'Time ran out, and the little ones wait.',
                '',
                'Score: ' + score + '   ·   Best: ' + best
            ], 412);
            addButton(W / 2 - 130, 368, 260, 54, '↻  Try level ' + level + ' again', function () {
                score = scoreAtLevelStart;
                restoreAttempt();
                snapshotAttempt();
                setupLevel(level);
                state = 'banner';
                bannerT = 0;
            }, true);
            addButton(W / 2 - 130, 434, 260, 48, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'victory') {
            panel('The colony is saved! 🏆', [
                '',
                'Ten levels, one brave forager.',
                'Lina returns home as a legend of the rainforest.',
                '',
                'Final score: ' + score + '   ·   Best: ' + best,
                '⭐ ' + totalStars() + '/30 stars'
            ], 430);
            addButton(W / 2 - 230, 392, 220, 52, '↻  Play again', function () { startRun(1); }, true);
            addButton(W / 2 + 5, 392, 225, 52, '↗  Share score', shareScore, false);
            addButton(W / 2 - 150, 456, 300, 44, '📖  Read the real story', function () {
                window.open('https://cur-olo.xyz/articles/nature/zombie-ants-fungus/', '_blank');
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
    var last = performance.now();
    function frame(now) {
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (state !== 'paused') update(dt);
        draw();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
