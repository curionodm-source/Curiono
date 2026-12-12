(function () {
    var canvas = document.getElementById('zombieAntGame');
    var ctx = canvas.getContext('2d');
    if (!ctx.roundRect) ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    var W = 800, H = 560;
    var PLAY = { x: 18, y: 66, w: W - 36, h: H - 84 };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function fit() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener('resize', fit);

    // types: wanderer | patroller | chaser | guardian
    var LEVELS = [
        { name: 'First Steps',       food: 4,  zones: 2, zr: 54, zspeed: 0,  time: 45, types: [] },
        { name: 'The Sweet Trail',   food: 5,  zones: 3, zr: 56, zspeed: 34, time: 50, types: ['wanderer'] },
        { name: 'Spore Field',       food: 6,  zones: 3, zr: 64, zspeed: 42, time: 55, types: ['patroller'] },
        { name: 'The Rotten Log',    food: 6,  zones: 4, zr: 62, zspeed: 44, time: 55, types: ['chaser', 'wanderer'] },
        { name: 'Zombie Patrol',     food: 7,  zones: 4, zr: 68, zspeed: 50, time: 60, types: ['patroller', 'chaser'] },
        { name: 'Narrow Paths',      food: 7,  zones: 5, zr: 66, zspeed: 52, time: 60, types: ['guardian', 'patroller', 'chaser'] },
        { name: 'The Fungus Garden', food: 8,  zones: 5, zr: 72, zspeed: 58, time: 65, types: ['guardian', 'chaser', 'chaser'] },
        { name: 'Night Forage',      food: 8,  zones: 6, zr: 70, zspeed: 60, time: 65, types: ['guardian', 'guardian', 'patroller', 'chaser'] },
        { name: 'The Infected Heart',food: 9,  zones: 6, zr: 76, zspeed: 66, time: 70, types: ['chaser', 'chaser', 'guardian', 'patroller'] },
        { name: 'The Last Harvest',  food: 10, zones: 7, zr: 76, zspeed: 72, time: 75, types: ['guardian', 'chaser', 'patroller'], boss: true }
    ];

    var state = 'menu';
    var level = 1, score = 0, hearts = 3, timeLeft = 0, bannerT = 0, elapsed = 0;
    var player, foods, zones, zombies, particles, floaters, bgCanvas;
    var shake = 0, hurtFlash = 0, muted = false, startleT = 0;
    var items = [], queen = null, rings = [];
    var sprintT = 0, sprintCd = 0, damageTaken = false, lastStars = 0;
    var combo = 0, comboT = 0, levelT = 0;
    var stars = {};
    try { stars = JSON.parse(localStorage.getItem('forager-stars') || '{}'); } catch (e) { stars = {}; }
    var settings = { sound: true, difficulty: 'normal', calm: false };
    try { settings = Object.assign(settings, JSON.parse(localStorage.getItem('forager-settings') || '{}')); } catch (e) {}
    muted = !settings.sound;
    if (settings.calm) reduced = true;
    var DIFF = {
        easy:   { z: 0.78, t: 1.25, label: 'Easy' },
        normal: { z: 1,    t: 1,    label: 'Normal' },
        hard:   { z: 1.22, t: 0.9,  label: 'Hard' }
    };
    var stats = { food: 0, items: 0, sprints: 0, playTime: 0, completed: 0 };
    try { stats = Object.assign(stats, JSON.parse(localStorage.getItem('forager-stats') || '{}')); } catch (e) {}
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
            return false;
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
        timeLeft = Math.round(L.time * DIFF[settings.difficulty].t);
        sprintT = 0; sprintCd = 0; damageTaken = false;
        combo = 0; comboT = 0; levelT = 0;
        rings = []; queen = null;
        particles = [];
        floaters = [];
        player = {
            x: PLAY.x + 60, y: PLAY.y + PLAY.h / 2, vx: 0, vy: 0,
            angle: 0, phase: 0, inv: 0, moving: false
        };
        var spawn = { x: player.x, y: player.y };
        var attempt = 0, placed = false;
        while (!placed && attempt < 60) {
            attempt++;
            zones = [];
            var guard = 0;
            while (zones.length < L.zones && guard++ < 400) {
                var zx = rand(PLAY.x + 150, PLAY.x + PLAY.w - 70);
                var zy = rand(PLAY.y + 70, PLAY.y + PLAY.h - 70);
                var zr = L.zr * rand(0.85, 1.1);
                var ok = dist2(zx, zy, spawn.x, spawn.y) > 240 * 240;
                for (var i = 0; i < zones.length && ok; i++) {
                    var need = (zr + zones[i].r) * 0.82;
                    if (dist2(zx, zy, zones[i].x, zones[i].y) < need * need) ok = false;
                }
                if (ok) zones.push({ x: zx, y: zy, r: zr, seed: rand(0, 6.28) });
            }
            foods = [];
            guard = 0;
            var kinds = ['berry', 'seed', 'crumb', 'fruit'];
            while (foods.length < L.food && guard++ < 600) {
                var fx = rand(PLAY.x + 44, PLAY.x + PLAY.w - 44);
                var fy = rand(PLAY.y + 44, PLAY.y + PLAY.h - 44);
                var fok = dist2(fx, fy, spawn.x, spawn.y) > 110 * 110;
                for (var z = 0; z < zones.length && fok; z++) {
                    if (dist2(fx, fy, zones[z].x, zones[z].y) < (zones[z].r + 42) * (zones[z].r + 42)) fok = false;
                }
                for (var f = 0; f < foods.length && fok; f++) {
                    if (dist2(fx, fy, foods[f].x, foods[f].y) < 74 * 74) fok = false;
                }
                if (fok) foods.push({ x: fx, y: fy, kind: kinds[foods.length % 4], taken: false, seed: rand(0, 6.28) });
            }
            items = [];
            var itemKinds = ['leaf', 'crystal', 'goldseed', 'water'];
            var itemCount = n >= 7 ? 2 : (n >= 3 ? 1 : 0);
            guard = 0;
            while (items.length < itemCount && guard++ < 400) {
                var ix2 = rand(PLAY.x + 50, PLAY.x + PLAY.w - 50);
                var iy2 = rand(PLAY.y + 50, PLAY.y + PLAY.h - 50);
                var iok = dist2(ix2, iy2, spawn.x, spawn.y) > 160 * 160;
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
            } while (tries < 80 && dist2(zx, zy, spawn.x, spawn.y) < 300 * 300);
            var home = null;
            if (type === 'guardian' && zones.length) {
                home = zones[i % zones.length];
                zx = home.x + home.r + 34;
                zy = home.y;
            }
            var waypoints = [];
            if (type === 'patroller') {
                for (var w = 0; w < 3; w++) {
                    waypoints.push({
                        x: rand(PLAY.x + 200, PLAY.x + PLAY.w - 60),
                        y: rand(PLAY.y + 60, PLAY.y + PLAY.h - 60)
                    });
                }
            }
            return {
                x: zx, y: zy, type: type, home: home, waypoints: waypoints, wp: 0,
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
        bgCanvas = document.createElement('canvas');
        bgCanvas.width = W; bgCanvas.height = H;
        var b = bgCanvas.getContext('2d');
        var g = b.createLinearGradient(0, 0, 0, H);
        var night = n >= 8;
        g.addColorStop(0, night ? '#0e2c22' : '#1c4a2e');
        g.addColorStop(1, night ? '#081f18' : '#0d2c1b');
        b.fillStyle = g;
        b.fillRect(0, 0, W, H);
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
    var joy = { active: false, id: null, bx: 96, by: H - 108, dx: 0, dy: 0 };
    function toGame(e) {
        if (expanded && window.innerHeight > window.innerWidth) {
            var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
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
    var SPRINT_BTN = { x: W - 66, y: H - 140, r: 36 };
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
        if (state === 'playing' && dist2(p.x, p.y, SPRINT_BTN.x, SPRINT_BTN.y) < SPRINT_BTN.r * SPRINT_BTN.r) {
            trySprint();
            return;
        }
        if (state === 'playing' && p.x < 330 && p.y > H - 250) {
            joy.active = true;
            joy.id = e.pointerId;
            joy.bx = Math.max(70, Math.min(210, p.x));
            joy.by = Math.max(H - 190, Math.min(H - 66, p.y));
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
        if (document.hidden && state === 'playing') state = 'paused';
    });
    window.addEventListener('blur', function () {
        keys = {};
        pointer.down = false;
        if (state === 'playing') state = 'paused';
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
    function updateTouchUI() {
        var show = expanded && touchUI && state === 'playing';
        if (joyEl) joyEl.style.display = show ? 'block' : 'none';
        if (sprintEl) sprintEl.style.display = show ? 'block' : 'none';
        if (show && joyEl && sprintEl) {
            var bar = window.innerHeight > window.innerWidth
                ? (window.innerHeight - canvas.offsetWidth) / 2
                : (window.innerWidth - canvas.offsetWidth) / 2;
            var joySize = Math.max(76, Math.min(132, bar * 0.94));
            joyEl.style.width = joySize + 'px';
            joyEl.style.height = joySize + 'px';
            var sprintSize = Math.max(64, Math.min(88, bar * 0.94));
            sprintEl.style.width = sprintSize + 'px';
            sprintEl.style.height = sprintSize + 'px';
            sprintEl.style.fontSize = Math.round(sprintSize * 0.42) + 'px';
            if (window.innerHeight > window.innerWidth) {
                // telemóvel em pé, jogo rodado: esquerda do jogo = topo do ecrã
                joyEl.style.left = '50%';
                joyEl.style.top = '16px';
                joyEl.style.transform = 'translateX(-50%)';
                sprintEl.style.left = '50%';
                sprintEl.style.right = 'auto';
                sprintEl.style.top = 'auto';
                sprintEl.style.bottom = '16px';
                sprintEl.style.transform = 'translateX(-50%)';
            } else {
                joyEl.style.left = '18px';
                joyEl.style.top = '50%';
                joyEl.style.transform = 'translateY(-50%)';
                sprintEl.style.left = 'auto';
                sprintEl.style.right = '22px';
                sprintEl.style.top = '50%';
                sprintEl.style.bottom = 'auto';
                sprintEl.style.transform = 'translateY(-50%)';
            }
        }
        if (!show && touchUIShowing && joy.active) { joy.active = false; joy.dx = 0; joy.dy = 0; }
        touchUIShowing = show;
    }
    function toggleFullscreen() {
        fsFlash = 0.35;
        try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
        expanded = !expanded;
        var wrap = canvas.parentElement;
        if (wrap) wrap.classList.toggle('expandido', expanded);
        updateTouchUI();
        document.body.style.overflow = expanded ? 'hidden' : '';
        if (!expanded && state === 'playing') state = 'paused';
        setTimeout(fit, 60);
    }
    function togglePause() {
        if (state === 'playing') state = 'paused';
        else if (state === 'paused') state = 'playing';
    }

    var buttons = [];
    function addButton(x, y, w, h, label, action, primary) {
        buttons.push({ x: x, y: y, w: w, h: h, label: label, action: action, primary: primary });
    }
    function handleTap(x, y, keyboard) {
        for (var i = buttons.length - 1; i >= 0; i--) {
            var b = buttons[i];
            if (keyboard ? b.primary : (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) {
                sfx('click');
                b.action();
                return true;
            }
        }
        return false;
    }

    function startRun(fromLevel) {
        score = 0;
        level = fromLevel;
        setupLevel(level);
        state = 'banner';
        bannerT = 0;
    }
    function nextLevel() {
        if (level >= 10) {
            state = 'victory';
            if (score > best) { best = score; try { localStorage.setItem('forager-best', best); } catch (e) {} }
            sfx('done');
            return;
        }
        level++;
        if (level > unlocked) {
            unlocked = level;
            try { localStorage.setItem('forager-unlocked', unlocked); } catch (e) {}
        }
        setupLevel(level);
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
        floaters.push({ x: x, y: y, text: text, color: color || '#fef9c3', t: 0 });
    }
    function hurtPlayer(fromX, fromY) {
        if (player.inv > 0) return;
        hearts--;
        damageTaken = true;
        player.inv = 1.6;
        shake = reduced ? 0 : 9;
        hurtFlash = 0.55;
        startleT = 0.5;
        sfx('hurt');
        try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {}
        burst(player.x, player.y, '#a3e635', 16, 130);
        var dx = player.x - fromX, dy = player.y - fromY;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        player.vx = dx / d * 330;
        player.vy = dy / d * 330;
        if (hearts <= 0) {
            state = 'gameover';
            if (score > best) { best = score; try { localStorage.setItem('forager-best', best); } catch (e) {} }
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
            z.x += Math.cos(ang) * step;
            z.y += Math.sin(ang) * step;
            z.phase += dt * speed * 0.16;
            z.x = Math.max(PLAY.x + 24, Math.min(PLAY.x + PLAY.w - 24, z.x));
            z.y = Math.max(PLAY.y + 24, Math.min(PLAY.y + PLAY.h - 24, z.y));
        }
        if (z.alertT > 0) z.alertT -= dt;
        if (dPlayer < 36) hurtPlayer(z.x, z.y);
    }

    function updateQueen(dt) {
        var d = Math.sqrt(dist2(queen.x, queen.y, player.x, player.y));
        if (d < 340 && player.inv <= 0) {
            var ang = Math.atan2(player.y - queen.y, player.x - queen.x);
            queen.angle = ang;
            var speed = (d > 120 ? 96 : 58) * DIFF[settings.difficulty].z;
            queen.x += Math.cos(ang) * speed * dt;
            queen.y += Math.sin(ang) * speed * dt;
            queen.phase += dt * speed * 0.075;
        }
        queen.x = Math.max(PLAY.x + 56, Math.min(PLAY.x + PLAY.w - 56, queen.x));
        queen.y = Math.max(PLAY.y + 56, Math.min(PLAY.y + PLAY.h - 56, queen.y));
        if (d < 64) hurtPlayer(queen.x, queen.y);
        // ataque de anel de esporos
        if (queen.telegraph > 0) {
            queen.telegraph -= dt;
            if (queen.telegraph <= 0) {
                rings.push({ x: queen.x, y: queen.y, r: 46, hit: false });
                sfx('hurt');
                burst(queen.x, queen.y - 30, '#fcd9a8', 20, 150);
            }
        } else {
            queen.ringT -= dt;
            if (queen.ringT <= 0 && d < 300) {
                queen.telegraph = 0.85;
                queen.ringT = 6.5;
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
        if (state === 'banner') {
            bannerT += dt;
            if (bannerT > 1.7) state = 'playing';
            return;
        }
        if (state !== 'playing') return;

        var L = LEVELS[level - 1];
        stats.playTime += dt;
        levelT += dt;
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
        timeLeft -= dt;
        if (timeLeft <= 0) {
            timeLeft = 0;
            state = 'gameover';
            if (score > best) { best = score; try { localStorage.setItem('forager-best', best); } catch (e) {} }
            sfx('over');
            return;
        }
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
        var ACCEL = sprintT > 0 ? 2400 : 1500, MAXV = sprintT > 0 ? 338 : 218;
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
        player.x += player.vx * dt;
        player.y += player.vy * dt;
        player.x = Math.max(PLAY.x + 22, Math.min(PLAY.x + PLAY.w - 22, player.x));
        player.y = Math.max(PLAY.y + 22, Math.min(PLAY.y + PLAY.h - 22, player.y));
        player.moving = spd > 24;
        if (player.moving) {
            var target = Math.atan2(player.vy, player.vx);
            var diff = target - player.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.angle += diff * Math.min(1, dt * 11);
            player.phase += dt * spd * 0.085;
        }

        foods.forEach(function (f) {
            if (!f.taken && dist2(player.x, player.y, f.x, f.y) < 34 * 34) {
                f.taken = true;
                stats.food++;
                combo = comboT > 0 ? combo + 1 : 1;
                comboT = 3.2;
                var comboBonus = combo >= 3 ? (combo - 2) * 5 : 0;
                score += 25 + comboBonus;
                if (comboBonus > 0) floater(f.x, f.y - 40, 'Combo x' + combo + ' +' + comboBonus, '#fda4af');
                sfx('food');
                burst(f.x, f.y, '#fde68a', 14, 105);
                floater(f.x, f.y - 18, '+25');
                if (foods.every(function (o) { return o.taken; })) {
                    var bonus = 100 + Math.round(timeLeft) * 5;
                    score += bonus;
                    lastStars = 1
                        + (timeLeft >= LEVELS[level - 1].time * 0.35 ? 1 : 0)
                        + (!damageTaken ? 1 : 0);
                    if (!stars[level] || lastStars > stars[level]) {
                        stars[level] = lastStars;
                        try { localStorage.setItem('forager-stars', JSON.stringify(stars)); } catch (e) {}
                    }
                    if (queen) { queen.fallen = true; unlock('queen'); }
                    stats.completed++;
                    if (level === 1) unlock('first');
                    if (lastStars === 3) unlock('untouched');
                    if (totalStars() >= 10) unlock('stars10');
                    saveAll();
                    state = 'leveldone';
                    sfx('done');
                    burst(player.x, player.y - 10, '#86efac', 34, 190);
                    burst(player.x, player.y - 10, '#fde68a', 24, 160);
                    floater(player.x, player.y - 44, '+' + bonus + ' bonus', '#86efac');
                }
            }
        });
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
                } else if (it.kind === 'goldseed') {
                    score += 150;
                    timeLeft += 5;
                    floater(it.x, it.y - 20, '+150 · +5s 🌟', '#fde68a');
                    burst(it.x, it.y, '#fde68a', 22, 140);
                } else {
                    timeLeft += 8;
                    floater(it.x, it.y - 20, '+8s 💧', '#93c5fd');
                    burst(it.x, it.y, '#93c5fd', 16, 110);
                }
            }
        });
        zones.forEach(function (z) {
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

    function drawFood(f) {
        var bob = reduced ? 0 : Math.sin(elapsed * 3 + f.seed) * 3;
        ctx.save();
        ctx.translate(f.x, f.y + bob);
        var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
        halo.addColorStop(0, 'rgba(253,230,138,.4)');
        halo.addColorStop(1, 'rgba(253,230,138,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(0, 14 - bob, 13, 4.5, 0, 0, 6.29); ctx.fill();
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
        } else if (it.kind === 'goldseed') {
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
        g.addColorStop(0, 'rgba(163,230,53,.5)');
        g.addColorStop(0.65, 'rgba(101,163,13,.38)');
        g.addColorStop(1, 'rgba(74,222,128,.05)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, 6.29); ctx.fill();
        ctx.strokeStyle = 'rgba(190,242,100,.8)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = reduced ? 0 : -elapsed * 18;
        ctx.beginPath(); ctx.arc(z.x, z.y, r - 10, 0, 6.29); ctx.stroke();
        ctx.setLineDash([]);
        // cogumelinhos à volta da zona
        for (var i = 0; i < 7; i++) {
            var a = z.seed + i / 7 * 6.28;
            var mx = z.x + Math.cos(a) * (z.r - 16 - (i % 3) * 9);
            var my = z.y + Math.sin(a) * (z.r - 16 - (i % 3) * 9);
            var ms = 0.75 + (i % 3) * 0.22 + (reduced ? 0 : Math.sin(elapsed * 2 + i) * 0.05);
            ctx.save();
            ctx.translate(mx, my);
            ctx.scale(ms, ms);
            ctx.strokeStyle = '#d9c3a5';
            ctx.lineWidth = 3.4;
            ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -6); ctx.stroke();
            var cg = ctx.createRadialGradient(-3, -11, 2, 0, -7, 12);
            cg.addColorStop(0, '#f3e2c8');
            cg.addColorStop(1, '#b98d5f');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.ellipse(0, -6, 10.5, 7, 0, Math.PI, 0);
            ctx.quadraticCurveTo(6, -1, 0, -1);
            ctx.quadraticCurveTo(-6, -1, -10.5, -6);
            ctx.fill();
            ctx.fillStyle = 'rgba(190,242,100,.85)';
            ctx.beginPath(); ctx.arc(-3.4, -9.5, 1.7, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.arc(3.6, -8, 1.3, 0, 6.29); ctx.fill();
            ctx.restore();
        }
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
        ctx.fillStyle = 'rgba(4,26,18,.72)';
        ctx.beginPath(); ctx.roundRect(0, 0, W, 54, 0); ctx.fill();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 17px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Level ' + level + ' · ' + LEVELS[level - 1].name, 18, 34);
        ctx.textAlign = 'center';
        var got = foods.filter(function (f) { return f.taken; }).length;
        ctx.fillText('🍓 ' + got + '/' + foods.length + '    ⭐ ' + score, W / 2 + 30, 34);
        ctx.textAlign = 'right';
        var heartsStr = '';
        for (var i = 0; i < 3; i++) heartsStr += i < hearts ? '❤️' : '🤍';
        ctx.fillText(heartsStr, W - 118, 34);
        // barra de tempo
        var frac = Math.max(0, timeLeft / LEVELS[level - 1].time);
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.roundRect(W - 104, 22, 44, 9, 4.5); ctx.fill();
        ctx.fillStyle = frac < 0.25 ? '#f87171' : '#4ade80';
        ctx.beginPath(); ctx.roundRect(W - 104, 22, 44 * frac, 9, 4.5); ctx.fill();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillText(Math.ceil(timeLeft) + 's', W - 14, 34);
    }

    function drawQueenBar() {
        if (!queen || state === 'story') return;
        var got = foods.filter(function (f) { return f.taken; }).length;
        var frac = 1 - got / foods.length;
        ctx.fillStyle = 'rgba(4,26,18,.78)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 190, 60, 380, 34, 12); ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 14px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('👑 Infected Queen', W / 2 - 176, 82);
        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 36, 70, 212, 13, 6.5); ctx.fill();
        ctx.fillStyle = queen.fallen ? '#4ade80' : '#f59e0b';
        ctx.beginPath(); ctx.roundRect(W / 2 - 36, 70, 212 * frac, 13, 6.5); ctx.fill();
    }

    function drawButton(b) {
        if (!b.label) return;
        ctx.save();
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16);
        ctx.fillStyle = b.primary ? '#16a34a' : 'rgba(255,255,255,.13)';
        ctx.fill();
        ctx.strokeStyle = b.primary ? 'rgba(187,247,208,.8)' : 'rgba(255,255,255,.3)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 18px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6.5);
        ctx.restore();
    }

    function panel(title, lines, height) {
        ctx.fillStyle = 'rgba(3,20,14,.78)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(10,42,28,.96)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 290, 96, 580, height || 368, 26); ctx.fill();
        ctx.strokeStyle = 'rgba(134,239,172,.35)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 34px Lora, serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, W / 2, 158);
        ctx.font = '400 17.5px Inter, sans-serif';
        ctx.fillStyle = '#c9e8d2';
        lines.forEach(function (line, i) {
            ctx.fillText(line, W / 2, 202 + i * 27);
        });
    }

    function draw() {
        buttons = [];
        ctx.save();
        if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
        if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
        else { ctx.fillStyle = '#123524'; ctx.fillRect(0, 0, W, H); }

        if (zones) zones.forEach(drawZone);
        if (foods) foods.forEach(function (f) { if (!f.taken) drawFood(f); });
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
            drawAntTop(queen.x, queen.y, queen.angle, queen.phase, true, 1, 2.05, { idle: queen.fallen });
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
            var alpha = player.inv > 0 ? (Math.sin(elapsed * 22) > 0 ? 0.35 : 0.85) : 1;
            var lean = player.moving ? Math.max(-1, Math.min(1, (player.vx * Math.cos(player.angle) + player.vy * Math.sin(player.angle)) / 218)) : 0;
            drawAntTop(player.x, player.y, player.angle, player.phase, false, alpha, 1.12, {
                idle: !player.moving, lean: lean, startle: startleT > 0
            });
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

        if (['banner', 'playing', 'paused', 'leveldone', 'gameover', 'victory'].indexOf(state) >= 0) { drawHUD(); drawQueenBar(); }
        if (state === 'playing' && level === 1 && levelT < 5) {
            ctx.save();
            ctx.globalAlpha = levelT > 4 ? 5 - levelT : 1;
            ctx.fillStyle = 'rgba(4,26,18,.78)';
            ctx.beginPath(); ctx.roundRect(W / 2 - 230, H - 64, 460, 44, 14); ctx.fill();
            ctx.fillStyle = '#f0fdf4';
            ctx.font = '600 16.5px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🕹️ Drag to walk · collect the food · avoid the green zones', W / 2, H - 36);
            ctx.restore();
        }

        if (state === 'menu') {
            ctx.fillStyle = 'rgba(3,20,14,.45)';
            ctx.fillRect(0, 0, W, H);
            drawAntTop(168, 252, 0.5, elapsed * 6, false, 1, 1.85, { idle: true });
            drawAntTop(648, 258, Math.PI - 0.5, elapsed * 5, true, 1, 1.7, { idle: true });
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '700 54px Lora, serif';
            ctx.fillText('Zombie Ant', W / 2, 118);
            ctx.font = 'italic 600 30px Lora, serif';
            ctx.fillStyle = '#86efac';
            ctx.fillText('— The Forager —', W / 2, 158);
            ctx.font = '400 16.5px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Guide Lina through the infected forest. 10 levels, one brave ant.', W / 2, 192);
            var by = 224;
            if (unlocked > 1) {
                addButton(W / 2 - 140, by, 280, 54, '▶  Continue · Level ' + unlocked, function () { startRun(unlocked); }, true);
                by += 66;
                addButton(W / 2 - 140, by, 280, 48, '↻  New game', function () { state = 'story'; }, false);
                by += 60;
            } else {
                addButton(W / 2 - 140, by, 280, 54, '▶  Play', function () { state = 'story'; }, true);
                by += 66;
            }
            addButton(W / 2 - 140, by, 280, 48, '🗺️  Levels', function () { state = 'levels'; }, false);
            by += 60;
            addButton(W / 2 - 140, by, 136, 48, '⚙️ Settings', function () { state = 'settings'; }, false);
            addButton(W / 2 + 4, by, 136, 48, '🏆 Stats', function () { state = 'stats'; }, false);
            by += 72;
            ctx.fillStyle = 'rgba(240,253,244,.8)';
            ctx.font = '600 15.5px Inter, sans-serif';
            ctx.fillText('⭐ ' + totalStars() + '/30    ·    Best score: ' + best + '    ·    ' + DIFF[settings.difficulty].label, W / 2, by);
        } else if (state === 'levels') {
            ctx.fillStyle = 'rgba(3,20,14,.72)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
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
                ctx.fillStyle = isUnlocked ? 'rgba(22,101,52,.92)' : 'rgba(30,41,35,.92)';
                ctx.fill();
                ctx.strokeStyle = isUnlocked ? 'rgba(134,239,172,.7)' : 'rgba(255,255,255,.18)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.textAlign = 'center';
                if (isUnlocked) {
                    ctx.fillStyle = '#f0fdf4';
                    ctx.font = '700 34px Lora, serif';
                    ctx.fillText(String(li + 1), cx + 66, cy + 48);
                    ctx.font = '600 13.5px Inter, sans-serif';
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
                    ctx.font = '600 13.5px Inter, sans-serif';
                    ctx.fillStyle = 'rgba(240,253,244,.55)';
                    ctx.fillText(LEVELS[li].name, cx + 66, cy + 96);
                }
                ctx.restore();
            }
            addButton(W / 2 - 110, 452, 220, 50, '←  Menu', function () { state = 'menu'; }, true);
        } else if (state === 'settings') {
            panel('Settings', []);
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
                } }
            ];
            rows.forEach(function (r, i) {
                var ry = 196 + i * 66;
                ctx.fillStyle = '#f0fdf4';
                ctx.font = '600 19px Inter, sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(r.label, W / 2 - 220, ry + 32);
                addButton(W / 2 + 60, ry, 170, 48, r.value, r.fn, false);
            });
            addButton(W / 2 - 220, 196 + 3 * 66, 200, 48, '🗑️ Reset progress', function () { state = 'confirmreset'; }, false);
            addButton(W / 2 + 20, 196 + 3 * 66, 210, 48, '←  Menu', function () { state = 'menu'; }, true);
        } else if (state === 'confirmreset') {
            panel('Reset progress?', ['', 'Levels, stars, stats and achievements', 'will be erased. This cannot be undone.']);
            addButton(W / 2 - 220, 360, 200, 52, 'Yes, erase', function () {
                unlocked = 1; best = 0; stars = {}; achievements = {};
                stats = { food: 0, items: 0, sprints: 0, playTime: 0, completed: 0 };
                try {
                    localStorage.removeItem('forager-unlocked');
                    localStorage.removeItem('forager-best');
                    localStorage.removeItem('forager-stars');
                } catch (e) {}
                saveAll();
                setupLevel(1);
                state = 'menu';
            }, false);
            addButton(W / 2 + 20, 360, 200, 52, '←  Keep it', function () { state = 'settings'; }, true);
        } else if (state === 'stats') {
            panel('Stats & achievements', [], 436);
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
            addButton(W / 2 - 110, 190 + 6 * 25 + 14 + 6 * 24 + 6, 220, 44, '←  Menu', function () { state = 'menu'; }, true);
        } else if (state === 'story') {
            panel('Zombie Ant — The Forager', [
                'Deep in the rainforest, a fungus turns ants into zombies.',
                'You are Lina, the colony’s bravest forager,',
                'and the little ones are hungry.',
                '',
                'Gather food across 10 levels — but never touch',
                'the glowing infected zones, or the fungus will take you too.',
                '',
                '🖱️ Drag to walk · Arrow keys or WASD also work',
                '🍓 Collect all the food · ❤️ You have 3 hearts per level'
            ]);
            addButton(W / 2 - 130, 398, 260, 54, '▶  Start the story', function () { startRun(1); }, true);
            if (unlocked > 1) {
                addButton(W / 2 - 130, 462, 260, 46, 'Continue · Level ' + unlocked, function () { startRun(unlocked); }, false);
            }
            if (best > 0) {
                ctx.fillStyle = 'rgba(240,253,244,.75)';
                ctx.font = '600 15px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Best score: ' + best + (totalStars() > 0 ? '   ·   ⭐ ' + totalStars() + '/30' : ''), W / 2, unlocked > 1 ? 534 : 492);
            }
        } else if (state === 'banner') {
            ctx.fillStyle = 'rgba(3,20,14,.55)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f0fdf4';
            ctx.textAlign = 'center';
            ctx.font = '700 21px Inter, sans-serif';
            ctx.fillText('LEVEL ' + level + ' OF 10', W / 2, H / 2 - 42);
            ctx.font = '700 46px Lora, serif';
            ctx.fillText(LEVELS[level - 1].name, W / 2, H / 2 + 12);
            ctx.font = '400 18px Inter, sans-serif';
            ctx.fillStyle = '#c9e8d2';
            ctx.fillText('Collect ' + LEVELS[level - 1].food + ' food · ' + LEVELS[level - 1].time + ' seconds', W / 2, H / 2 + 52);
            ctx.font = '600 16.5px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('⭐ Finish   ⭐⭐ Fast   ⭐⭐⭐ No damage', W / 2, H / 2 + 86);
            if (level === 2) {
                ctx.fillStyle = '#bae6fd';
                ctx.fillText('⚡ Tap the blue button to sprint away from zombies!', W / 2, H / 2 + 116);
            }
            if (LEVELS[level - 1].boss) {
                ctx.fillStyle = '#fca5a5';
                ctx.fillText('👑 The Infected Queen guards the harvest. Gather it all!', W / 2, H / 2 + 116);
            }
        } else if (state === 'paused') {
            panel('Paused', ['', 'Take a breath, little forager.', '']);
            addButton(W / 2 - 120, 320, 240, 54, '▶  Keep playing', function () { state = 'playing'; }, true);
            addButton(W / 2 - 120, 388, 240, 48, muted ? '🔇 Sound: off' : '🔊 Sound: on', function () {
                muted = !muted;
                settings.sound = !muted;
                saveAll();
            }, false);
            addButton(W / 2 - 120, 446, 240, 44, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'leveldone') {
            panel('Level complete! 🎉', [
                '',
                'The colony eats tonight because of you, Lina.',
                '',
                'Score: ' + score
            ]);
            ctx.font = '44px Inter, sans-serif';
            ctx.textAlign = 'center';
            var starStr = '';
            for (var si = 0; si < 3; si++) starStr += si < lastStars ? '⭐' : '☆';
            ctx.fillText(starStr, W / 2, 338);
            addButton(W / 2 - 130, 368, 260, 54, level >= 10 ? '🏆  Finish the story' : '▶  Next level', nextLevel, true);
        } else if (state === 'gameover') {
            panel('The fungus wins… 🍄', [
                '',
                hearts <= 0 ? 'Lina was caught by the infected forest.' : 'Time ran out, and the little ones wait.',
                '',
                'Score: ' + score + '   ·   Best: ' + best
            ]);
            addButton(W / 2 - 130, 368, 260, 54, '↻  Try level ' + level + ' again', function () {
                setupLevel(level);
                state = 'banner';
                bannerT = 0;
            }, true);
            addButton(W / 2 - 130, 434, 260, 48, '🏠  Menu', function () { state = 'menu'; }, false);
        } else if (state === 'victory') {
            panel('The colony is saved! 🏆', [
                '',
                'Ten levels, one brave forager.',
                'Lina returns home a legend of the rainforest.',
                '',
                'Final score: ' + score + '   ·   Best: ' + best
            ]);
            addButton(W / 2 - 130, 380, 260, 54, '↻  Play again', function () { startRun(1); }, true);
            addButton(W / 2 - 130, 444, 260, 46, '🏠  Menu', function () { state = 'menu'; }, false);
        }

        if (state === 'playing' && !(expanded && touchUI)) {
            ctx.save();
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
            ctx.beginPath(); ctx.arc(SPRINT_BTN.x, SPRINT_BTN.y, SPRINT_BTN.r, 0, 6.29);
            ctx.fillStyle = sprintT > 0 ? 'rgba(14,116,233,.9)' : 'rgba(8,47,73,.78)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(186,230,253,.85)';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            if (sprintCd > 0 && sprintT <= 0) {
                ctx.beginPath();
                ctx.moveTo(SPRINT_BTN.x, SPRINT_BTN.y);
                ctx.arc(SPRINT_BTN.x, SPRINT_BTN.y, SPRINT_BTN.r - 3, -Math.PI / 2, -Math.PI / 2 + (1 - sprintCd / 6) * 6.283);
                ctx.closePath();
                ctx.fillStyle = 'rgba(125,211,252,.4)';
                ctx.fill();
            }
            ctx.font = '26px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('⚡', SPRINT_BTN.x, SPRINT_BTN.y + 9);
            ctx.restore();
        }
        if (state === 'playing' || state === 'banner') {
            addButton(W - 52, H - 52, 40, 40, state === 'playing' ? '⏸' : '▶', togglePause, false);
            addButton(W - 100, H - 52, 40, 40, muted ? '🔇' : '🔊', function () { muted = !muted; }, false);
        }
        addButton(W - 130, 0, 130, 150, '', toggleFullscreen, false);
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
            ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, 104, tw, 44, 14); ctx.fill();
            ctx.strokeStyle = 'rgba(253,224,71,.85)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.fillStyle = '#fef9c3';
            ctx.textAlign = 'center';
            ctx.fillText(toast.text, W / 2, 132);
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
