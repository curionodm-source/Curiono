/* ============================================================
   MINI GAME — Zombie Ant: The Forager
   You are Lina, the colony's bravest forager. Walk the forest,
   collect all the food across 10 levels, and never touch the
   glowing infected zones or the zombie ants. Pure canvas,
   no images. Drag to move, or use arrow keys / WASD.
   ============================================================ */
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

    var LEVELS = [
        { name: 'First Steps',       food: 4,  zones: 2, zr: 54, zombies: 0, zspeed: 0,  time: 45 },
        { name: 'The Sweet Trail',   food: 5,  zones: 3, zr: 56, zombies: 1, zspeed: 34, time: 50 },
        { name: 'Spore Field',       food: 6,  zones: 3, zr: 64, zombies: 1, zspeed: 42, time: 55 },
        { name: 'The Rotten Log',    food: 6,  zones: 4, zr: 62, zombies: 2, zspeed: 44, time: 55 },
        { name: 'Zombie Patrol',     food: 7,  zones: 4, zr: 68, zombies: 2, zspeed: 50, time: 60 },
        { name: 'Narrow Paths',      food: 7,  zones: 5, zr: 66, zombies: 3, zspeed: 52, time: 60 },
        { name: 'The Fungus Garden', food: 8,  zones: 5, zr: 72, zombies: 3, zspeed: 58, time: 65 },
        { name: 'Night Forage',      food: 8,  zones: 6, zr: 70, zombies: 4, zspeed: 60, time: 65 },
        { name: 'The Infected Heart',food: 9,  zones: 6, zr: 76, zombies: 4, zspeed: 66, time: 70 },
        { name: 'The Last Harvest',  food: 10, zones: 7, zr: 76, zombies: 5, zspeed: 72, time: 75 }
    ];

    var state = 'story'; // story | banner | playing | paused | leveldone | gameover | victory
    var level = 1, score = 0, hearts = 3, timeLeft = 0, bannerT = 0, elapsed = 0;
    var player, foods, zones, zombies, particles, floaters, decor;
    var shake = 0, hurtFlash = 0, muted = false;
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
            var o = audioCtx.createOscillator(), g = audioCtx.createGain();
            o.type = type || 'sine'; o.frequency.value = freq;
            g.gain.setValueAtTime(vol || 0.1, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.16));
            o.connect(g); g.connect(audioCtx.destination);
            o.start(); o.stop(audioCtx.currentTime + (dur || 0.16) + 0.02);
        } catch (e) {}
    }
    function jingle(notes) {
        notes.forEach(function (n, i) {
            setTimeout(function () { tone(n, 0.22, 'triangle', 0.12); }, i * 110);
        });
    }

    function rand(a, b) { return a + Math.random() * (b - a); }
    function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

    function makeDecor() {
        decor = [];
        for (var i = 0; i < 90; i++) {
            decor.push({
                x: rand(PLAY.x, PLAY.x + PLAY.w), y: rand(PLAY.y, PLAY.y + PLAY.h),
                r: rand(2, 7), kind: Math.random(),
                rot: rand(0, 6.28)
            });
        }
    }
    makeDecor();

    function setupLevel(n) {
        var L = LEVELS[n - 1];
        hearts = 3;
        timeLeft = L.time;
        player = {
            x: PLAY.x + 56, y: PLAY.y + PLAY.h - 52,
            vx: 0, vy: 0, angle: -Math.PI / 2, phase: 0,
            invincible: 0, moving: false
        };
        zones = [];
        var tries = 0;
        while (zones.length < L.zones && tries < 600) {
            tries++;
            var zr = L.zr * rand(0.88, 1.12);
            var zx = rand(PLAY.x + zr, PLAY.x + PLAY.w - zr);
            var zy = rand(PLAY.y + zr, PLAY.y + PLAY.h - zr);
            if (dist2(zx, zy, player.x, player.y) < (zr + 130) * (zr + 130)) continue;
            var ok = true;
            for (var i = 0; i < zones.length; i++) {
                var need = zr + zones[i].r + 74;
                if (dist2(zx, zy, zones[i].x, zones[i].y) < need * need) { ok = false; break; }
            }
            if (!ok) continue;
            var stalks = [];
            for (var s = 0; s < 7; s++) {
                var a = rand(0, 6.28), d = rand(0, zr * 0.72);
                stalks.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, h: rand(9, 20) });
            }
            zones.push({ x: zx, y: zy, r: zr, pulse: rand(0, 6.28), stalks: stalks });
        }
        foods = [];
        tries = 0;
        var kinds = ['crumb', 'seed', 'berry', 'sugar'];
        while (foods.length < L.food && tries < 900) {
            tries++;
            var fx = rand(PLAY.x + 34, PLAY.x + PLAY.w - 34);
            var fy = rand(PLAY.y + 34, PLAY.y + PLAY.h - 34);
            if (dist2(fx, fy, player.x, player.y) < 90 * 90) continue;
            var bad = false;
            for (var j = 0; j < zones.length; j++) {
                var needF = zones[j].r + 48;
                if (dist2(fx, fy, zones[j].x, zones[j].y) < needF * needF) { bad = true; break; }
            }
            if (bad) continue;
            for (var k = 0; k < foods.length; k++) {
                if (dist2(fx, fy, foods[k].x, foods[k].y) < 64 * 64) { bad = true; break; }
            }
            if (bad) continue;
            foods.push({ x: fx, y: fy, kind: kinds[Math.floor(Math.random() * kinds.length)], bob: rand(0, 6.28), taken: false });
        }
        zombies = [];
        for (var z = 0; z < L.zombies; z++) {
            var zx2, zy2, guard = 0;
            do {
                zx2 = rand(PLAY.x + 70, PLAY.x + PLAY.w - 70);
                zy2 = rand(PLAY.y + 70, PLAY.y + PLAY.h - 120);
                guard++;
            } while (dist2(zx2, zy2, player.x, player.y) < 240 * 240 && guard < 60);
            zombies.push({
                x: zx2, y: zy2, tx: zx2, ty: zy2,
                angle: rand(0, 6.28), phase: rand(0, 6.28),
                speed: L.zspeed * rand(0.85, 1.15), wait: rand(0, 1)
            });
        }
        particles = [];
        floaters = [];
        shake = 0; hurtFlash = 0;
    }

    function startRun(fromLevel) {
        level = fromLevel;
        score = 0;
        setupLevel(level);
        state = 'banner';
        bannerT = 1.6;
    }

    function hurt(fromX, fromY) {
        if (player.invincible > 0) return;
        hearts--;
        hurtFlash = 0.55;
        shake = 7;
        tone(160, 0.28, 'sawtooth', 0.08);
        var dx = player.x - fromX, dy = player.y - fromY;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        player.vx = dx / d * 330;
        player.vy = dy / d * 330;
        player.invincible = 1.7;
        burst(player.x, player.y, '#a3e635', 16);
        if (hearts <= 0) {
            state = 'gameover';
            jingle([392, 330, 262]);
        }
    }

    function burst(x, y, color, n) {
        for (var i = 0; i < n; i++) {
            var a = rand(0, 6.28), s = rand(30, 130);
            particles.push({
                x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 24,
                t: 0, life: rand(0.4, 0.85), color: color, r: rand(2, 4.6)
            });
        }
    }

    function completeLevel() {
        var bonus = 100 + Math.ceil(timeLeft) * 5;
        score += bonus;
        floaters.push({ x: W / 2, y: H / 2 - 66, text: 'Level bonus +' + bonus, t: 0, big: true });
        if (level >= 10) {
            state = 'victory';
            if (score > best) {
                best = score;
                try { localStorage.setItem('forager-best', best); } catch (e) {}
            }
            jingle([523, 659, 784, 1047]);
        } else {
            state = 'leveldone';
            if (level + 1 > unlocked) {
                unlocked = level + 1;
                try { localStorage.setItem('forager-unlocked', unlocked); } catch (e) {}
            }
            jingle([523, 659, 784]);
        }
        burst(player.x, player.y, '#fde68a', 26);
    }

    // ---------- controlos ----------
    var joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
    var keys = {};
    function canvasPos(e) {
        var r = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - r.left) / r.width * W,
            y: (e.clientY - r.top) / r.height * H
        };
    }
    var buttons = [];
    function hitButton(p) {
        for (var i = 0; i < buttons.length; i++) {
            var b = buttons[i];
            if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
        }
        return null;
    }
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        var p = canvasPos(e);
        var b = hitButton(p);
        if (b) { b.action(); return; }
        if (state === 'playing') {
            joy.active = true; joy.id = e.pointerId;
            joy.ox = p.x; joy.oy = p.y; joy.dx = 0; joy.dy = 0;
            canvas.setPointerCapture(e.pointerId);
        }
    });
    canvas.addEventListener('pointermove', function (e) {
        if (!joy.active || e.pointerId !== joy.id) return;
        var p = canvasPos(e);
        joy.dx = p.x - joy.ox;
        joy.dy = p.y - joy.oy;
    });
    function endJoy(e) {
        if (e.pointerId === joy.id) { joy.active = false; joy.dx = 0; joy.dy = 0; }
    }
    canvas.addEventListener('pointerup', endJoy);
    canvas.addEventListener('pointercancel', endJoy);
    window.addEventListener('keydown', function (e) {
        keys[e.code] = true;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
        if (e.code === 'KeyP' || e.code === 'Escape') {
            if (state === 'playing') state = 'paused';
            else if (state === 'paused') state = 'playing';
        }
        if (e.code === 'Space' || e.code === 'Enter') {
            if (state === 'story') startRun(1);
            else if (state === 'leveldone') { level++; setupLevel(level); state = 'banner'; bannerT = 1.6; }
            else if (state === 'gameover') { setupLevel(level); state = 'banner'; bannerT = 1.6; }
            else if (state === 'victory') startRun(1);
        }
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });

    function inputVector() {
        var x = 0, y = 0;
        if (keys.ArrowLeft || keys.KeyA) x -= 1;
        if (keys.ArrowRight || keys.KeyD) x += 1;
        if (keys.ArrowUp || keys.KeyW) y -= 1;
        if (keys.ArrowDown || keys.KeyS) y += 1;
        if (x !== 0 || y !== 0) {
            var d = Math.sqrt(x * x + y * y);
            return { x: x / d, y: y / d, mag: 1 };
        }
        if (joy.active) {
            var jd = Math.sqrt(joy.dx * joy.dx + joy.dy * joy.dy);
            if (jd > 9) {
                return { x: joy.dx / jd, y: joy.dy / jd, mag: Math.min(jd / 52, 1) };
            }
        }
        return { x: 0, y: 0, mag: 0 };
    }

    // ---------- lógica ----------
    function update(dt) {
        elapsed += dt;
        shake = Math.max(0, shake - dt * 22);
        hurtFlash = Math.max(0, hurtFlash - dt);
        particles = particles.filter(function (p) {
            p.t += dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vy += 130 * dt;
            return p.t < p.life;
        });
        floaters = floaters.filter(function (f) {
            f.t += dt; f.y -= 30 * dt;
            return f.t < 1.3;
        });
        zones.forEach(function (z) { z.pulse += dt * (reduced ? 0.6 : 2.1); });

        if (state === 'banner') {
            bannerT -= dt;
            if (bannerT <= 0) state = 'playing';
            return;
        }
        if (state !== 'playing') return;

        timeLeft -= dt;
        if (timeLeft <= 0) {
            timeLeft = 0;
            hearts = 0;
            state = 'gameover';
            jingle([392, 330, 262]);
            return;
        }

        var iv = inputVector();
        var SPEED = 182;
        var tx = iv.x * SPEED * iv.mag, ty = iv.y * SPEED * iv.mag;
        player.vx += (tx - player.vx) * Math.min(dt * 11, 1);
        player.vy += (ty - player.vy) * Math.min(dt * 11, 1);
        player.x += player.vx * dt;
        player.y += player.vy * dt;
        player.x = Math.max(PLAY.x + 18, Math.min(PLAY.x + PLAY.w - 18, player.x));
        player.y = Math.max(PLAY.y + 18, Math.min(PLAY.y + PLAY.h - 18, player.y));
        var spd = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
        player.moving = spd > 24;
        if (player.moving) {
            var targetAngle = Math.atan2(player.vy, player.vx);
            var diff = targetAngle - player.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.angle += diff * Math.min(dt * 14, 1);
            player.phase += dt * spd * 0.11;
        }
        player.invincible = Math.max(0, player.invincible - dt);

        // comida
        foods.forEach(function (f) {
            if (f.taken) return;
            f.bob += dt * 3.2;
            if (dist2(player.x, player.y, f.x, f.y) < 31 * 31) {
                f.taken = true;
                score += 25;
                tone(880, 0.14, 'triangle', 0.11);
                burst(f.x, f.y, '#fde68a', 10);
                floaters.push({ x: f.x, y: f.y - 20, text: '+25', t: 0 });
                if (foods.every(function (o) { return o.taken; })) completeLevel();
            }
        });

        // zonas infetadas
        zones.forEach(function (z) {
            var rr = z.r - 8;
            if (dist2(player.x, player.y, z.x, z.y) < rr * rr) hurt(z.x, z.y);
        });

        // formigas zombie
        zombies.forEach(function (z) {
            z.phase += dt * 9;
            if (z.wait > 0) {
                z.wait -= dt;
            } else {
                var dx = z.tx - z.x, dy = z.ty - z.y;
                var d = Math.sqrt(dx * dx + dy * dy);
                if (d < 14) {
                    z.tx = rand(PLAY.x + 50, PLAY.x + PLAY.w - 50);
                    z.ty = rand(PLAY.y + 50, PLAY.y + PLAY.h - 50);
                    z.wait = rand(0.2, 1.1);
                } else {
                    var wob = Math.sin(elapsed * 2.4 + z.phase) * 0.35;
                    var ang = Math.atan2(dy, dx) + wob;
                    z.angle = ang;
                    z.x += Math.cos(ang) * z.speed * dt;
                    z.y += Math.sin(ang) * z.speed * dt;
                }
            }
            if (dist2(player.x, player.y, z.x, z.y) < 31 * 31) hurt(z.x, z.y);
        });
    }

    // ---------- desenho ----------
    function drawAntTop(x, y, angle, phase, zombie, alpha, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(scale || 1, scale || 1);
        ctx.globalAlpha = alpha;
        var body = zombie ? '#5da85c' : '#9a6536';
        var dark = zombie ? '#3d7a3e' : '#6b4423';
        var swing = Math.sin(phase) * 4.5;
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        for (var i = 0; i < 3; i++) {
            var lx = -3 + i * 7;
            var sw = i % 2 === 0 ? swing : -swing;
            ctx.beginPath();
            ctx.moveTo(lx, -3);
            ctx.lineTo(lx - 5 + sw * 0.6, -14);
            ctx.lineTo(lx - 10 + sw, -19);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(lx, 3);
            ctx.lineTo(lx - 5 - sw * 0.6, 14);
            ctx.lineTo(lx - 10 - sw, 19);
            ctx.stroke();
        }
        // abdómen
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(-17, 0, 14.5, 10, 0, 0, 6.29);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.2)';
        ctx.lineWidth = 2.2;
        [-23, -17, -11].forEach(function (sx) {
            ctx.beginPath();
            ctx.moveTo(sx, -8.5);
            ctx.quadraticCurveTo(sx + 3, 0, sx, 8.5);
            ctx.stroke();
        });
        // tórax
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.5, 6.5, 0, 0, 6.29);
        ctx.fill();
        // cabeça
        ctx.beginPath();
        ctx.arc(12.5, 0, 8, 0, 6.29);
        ctx.fill();
        // antenas
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(18, -4);
        ctx.quadraticCurveTo(27, -11, 33, -9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(18, 4);
        ctx.quadraticCurveTo(27, 11, 33, 9);
        ctx.stroke();
        // olhos
        ctx.fillStyle = zombie ? '#d8ffb0' : '#1c1008';
        ctx.beginPath(); ctx.arc(15.5, -3.6, zombie ? 2.6 : 2.1, 0, 6.29); ctx.fill();
        ctx.beginPath(); ctx.arc(15.5, 3.6, zombie ? 2.6 : 2.1, 0, 6.29); ctx.fill();
        if (zombie) {
            // caule do fungo
            ctx.strokeStyle = '#cfe8b8';
            ctx.lineWidth = 3.4;
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.quadraticCurveTo(4, -3, -2, -1);
            ctx.stroke();
            ctx.fillStyle = '#e9f7c9';
            ctx.beginPath();
            ctx.ellipse(-5, -1, 5.5, 4.2, 0.4, 0, 6.29);
            ctx.fill();
        } else {
            // folhinha de heroína
            ctx.save();
            ctx.translate(10, -2);
            ctx.rotate(-0.7);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.ellipse(0, -6, 4.6, 8.5, 0, 0, 6.29);
            ctx.fill();
            ctx.strokeStyle = 'rgba(5,46,22,.5)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, 2);
            ctx.lineTo(0, -13);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    function drawFood(f) {
        var bobY = Math.sin(f.bob) * 2.4;
        ctx.save();
        ctx.translate(f.x, f.y + bobY);
        var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
        halo.addColorStop(0, 'rgba(253,230,138,.4)');
        halo.addColorStop(1, 'rgba(253,230,138,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.29); ctx.fill();
        if (f.kind === 'crumb') {
            ctx.fillStyle = '#d9a45b';
            ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.29); ctx.fill();
            ctx.fillStyle = '#b97f3a';
            [[-4, -3], [3, 2], [0, 5]].forEach(function (p) {
                ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, 6.29); ctx.fill();
            });
        } else if (f.kind === 'seed') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 11, 0.5, 0, 6.29); ctx.fill();
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-4, -8); ctx.quadraticCurveTo(2, 0, 5, 9); ctx.stroke();
        } else if (f.kind === 'berry') {
            ctx.fillStyle = '#c026d3';
            ctx.beginPath(); ctx.arc(0, 1, 10.5, 0, 6.29); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.55)';
            ctx.beginPath(); ctx.arc(-3.6, -2.6, 3.2, 0, 6.29); ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.ellipse(2, -9.5, 5.5, 3, 0.6, 0, 6.29); ctx.fill();
        } else {
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath();
            ctx.moveTo(0, -12); ctx.lineTo(8, -2); ctx.lineTo(4.5, 10);
            ctx.lineTo(-4.5, 10); ctx.lineTo(-8, -2);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.6;
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawScene() {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#1c4a2e');
        g.addColorStop(0.6, '#143a24');
        g.addColorStop(1, '#0d2c1b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // chão da floresta: manchas e folhas
        decor.forEach(function (d) {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.rotate(d.rot);
            if (d.kind < 0.55) {
                ctx.fillStyle = 'rgba(0,0,0,.13)';
                ctx.beginPath(); ctx.ellipse(0, 0, d.r * 2.4, d.r * 1.4, 0, 0, 6.29); ctx.fill();
            } else if (d.kind < 0.85) {
                ctx.fillStyle = 'rgba(74,222,128,.13)';
                ctx.beginPath(); ctx.ellipse(0, 0, d.r * 1.9, d.r * 0.95, 0, 0, 6.29); ctx.fill();
            } else {
                ctx.strokeStyle = 'rgba(120,72,30,.4)';
                ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.moveTo(-d.r * 2, 0); ctx.lineTo(d.r * 2, 1.5); ctx.stroke();
            }
            ctx.restore();
        });

        // ninho
        var nx = PLAY.x + 56, ny = PLAY.y + PLAY.h - 52;
        ctx.fillStyle = '#5b3a1e';
        ctx.beginPath(); ctx.ellipse(nx, ny, 34, 24, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#2a1a0c';
        ctx.beginPath(); ctx.ellipse(nx, ny, 19, 13, 0, 0, 6.29); ctx.fill();
        ctx.font = '600 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(234,246,248,.65)';
        ctx.fillText('HOME', nx, ny + 38);

        // zonas infetadas
        zones.forEach(function (z) {
            var pulse = reduced ? 0 : Math.sin(z.pulse) * 3.5;
            var r = z.r + pulse;
            var zg = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, r);
            zg.addColorStop(0, 'rgba(163,230,53,.5)');
            zg.addColorStop(0.65, 'rgba(101,163,13,.38)');
            zg.addColorStop(1, 'rgba(74,222,128,.05)');
            ctx.fillStyle = zg;
            ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, 6.29); ctx.fill();
            ctx.strokeStyle = 'rgba(190,242,100,.75)';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([9, 7]);
            ctx.lineDashOffset = reduced ? 0 : -elapsed * 16;
            ctx.beginPath(); ctx.arc(z.x, z.y, z.r - 8, 0, 6.29); ctx.stroke();
            ctx.setLineDash([]);
            // caulezinhos de fungo
            z.stalks.forEach(function (s) {
                ctx.strokeStyle = 'rgba(207,232,184,.9)';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(z.x + s.x, z.y + s.y);
                ctx.quadraticCurveTo(z.x + s.x + 3, z.y + s.y - s.h * 0.6, z.x + s.x + 6, z.y + s.y - s.h);
                ctx.stroke();
                ctx.fillStyle = '#e9f7c9';
                ctx.beginPath();
                ctx.ellipse(z.x + s.x + 6.5, z.y + s.y - s.h - 2, 3.6, 4.8, 0.4, 0, 6.29);
                ctx.fill();
            });
            // esporos a subir
            if (!reduced) {
                for (var i = 0; i < 6; i++) {
                    var ph = (elapsed * 0.24 + i / 6 + z.pulse * 0.05) % 1;
                    var sx = z.x + Math.sin(i * 2.4 + z.pulse) * z.r * 0.55;
                    var sy = z.y + z.r * 0.4 - ph * z.r * 1.05;
                    ctx.globalAlpha = (1 - ph) * 0.65;
                    ctx.fillStyle = '#d9f99d';
                    ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, 6.29); ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
        });

        foods.forEach(function (f) { if (!f.taken) drawFood(f); });
        zombies.forEach(function (z) {
            drawAntTop(z.x, z.y, z.angle, z.phase, true, 1, 1.02);
        });

        // jogadora (pisca quando invencível)
        var alpha = 1;
        if (player.invincible > 0 && Math.floor(elapsed * 12) % 2 === 0) alpha = 0.35;
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.beginPath(); ctx.ellipse(player.x, player.y + 15, 20, 6.5, 0, 0, 6.29); ctx.fill();
        drawAntTop(player.x, player.y, player.angle, player.phase, false, alpha, 1.12);

        particles.forEach(function (p) {
            ctx.globalAlpha = 1 - p.t / p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
        });
        ctx.globalAlpha = 1;

        floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.3;
            ctx.font = f.big ? '700 27px Inter, sans-serif' : '700 19px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fde68a';
            ctx.fillText(f.text, f.x, f.y);
        });
        ctx.globalAlpha = 1;

        // joystick
        if (joy.active && state === 'playing') {
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = '#EAF6F8';
            ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 34, 0, 6.29); ctx.fill();
            var jd = Math.sqrt(joy.dx * joy.dx + joy.dy * joy.dy);
            var cl = Math.min(jd, 34);
            var kx = jd > 0 ? joy.ox + joy.dx / jd * cl : joy.ox;
            var ky = jd > 0 ? joy.oy + joy.dy / jd * cl : joy.oy;
            ctx.globalAlpha = 0.75;
            ctx.beginPath(); ctx.arc(kx, ky, 16, 0, 6.29); ctx.fill();
            ctx.globalAlpha = 1;
        }

        if (hurtFlash > 0) {
            var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
            vg.addColorStop(0, 'rgba(163,230,53,0)');
            vg.addColorStop(1, 'rgba(101,163,13,' + (hurtFlash * 0.75) + ')');
            ctx.fillStyle = vg;
            ctx.fillRect(0, 0, W, H);
        }
    }

    function drawHUD() {
        ctx.fillStyle = 'rgba(3,22,14,.72)';
        ctx.fillRect(0, 0, W, 52);
        ctx.textAlign = 'left';
        ctx.font = '700 17px Inter, sans-serif';
        ctx.fillStyle = '#EAF6F8';
        ctx.fillText('Level ' + level + '/10', 20, 33);
        var got = foods.filter(function (f) { return f.taken; }).length;
        ctx.font = '600 16px Inter, sans-serif';
        ctx.fillText('🍎 ' + got + '/' + foods.length, 132, 33);
        ctx.fillText('Score ' + score, 216, 33);
        // corações
        ctx.font = '18px Inter, sans-serif';
        var heartsText = '';
        for (var i = 0; i < 3; i++) heartsText += i < hearts ? '❤️' : '🖤';
        ctx.fillText(heartsText, 330, 34);
        // tempo
        var L = LEVELS[level - 1];
        var frac = Math.max(timeLeft / L.time, 0);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.beginPath(); ctx.roundRect(452, 19, 196, 14, 7); ctx.fill();
        ctx.fillStyle = timeLeft <= 10 ? '#fda4af' : '#4ade80';
        if (frac > 0) {
            ctx.beginPath(); ctx.roundRect(452, 19, Math.max(196 * frac, 12), 14, 7); ctx.fill();
        }
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillStyle = '#EAF6F8';
        ctx.fillText(Math.ceil(timeLeft) + 's', 656, 33);
    }

    function addButton(x, y, w, h, label, action, primary) {
        buttons.push({ x: x, y: y, w: w, h: h, action: action });
        ctx.fillStyle = primary ? '#16a34a' : 'rgba(255,255,255,.12)';
        ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
        if (!primary) {
            ctx.strokeStyle = 'rgba(255,255,255,.3)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
        }
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 19px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, y + h / 2 + 7);
    }

    function wrapText(text, x, y, maxWidth, lineHeight) {
        var words = text.split(' ');
        var line = '', yy = y;
        for (var i = 0; i < words.length; i++) {
            var test = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxWidth && line) {
                ctx.fillText(line, x, yy);
                line = words[i];
                yy += lineHeight;
            } else line = test;
        }
        if (line) ctx.fillText(line, x, yy);
        return yy;
    }

    function drawOverlayPanel() {
        ctx.fillStyle = 'rgba(2,18,12,.66)';
        ctx.fillRect(0, 0, W, H);
    }

    function drawStory() {
        drawOverlayPanel();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#EAF6F8';
        ctx.font = '700 46px Lora, serif';
        ctx.fillText('Zombie Ant', W / 2, 92);
        ctx.font = 'italic 600 25px Lora, serif';
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText('The Forager', W / 2, 128);

        ctx.font = '500 18.5px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.95)';
        var story = 'Deep in the rainforest, a fungus turns ants into zombies. ' +
            'You are Lina, the colony’s bravest forager, and the little ones are hungry. ' +
            'Gather food across 10 levels — but never touch the glowing infected zones, ' +
            'or the fungus will take you too.';
        wrapText(story, W / 2, 172, 620, 27);

        ctx.font = '600 16.5px Inter, sans-serif';
        ctx.fillStyle = '#d9f99d';
        ctx.fillText('🕹️ Drag to walk      🍎 Collect all the food      ☣️ Avoid the green zones', W / 2, 318);
        ctx.font = '500 15px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.8)';
        ctx.fillText('On a computer, the arrow keys or WASD work too.', W / 2, 346);

        addButton(W / 2 - 150, 378, 300, 56, '▶  Start the story', function () { startRun(1); }, true);
        if (unlocked > 1) {
            addButton(W / 2 - 150, 448, 300, 50, 'Continue — Level ' + unlocked, function () { startRun(unlocked); }, false);
        }
        if (best > 0) {
            ctx.font = '600 15px Inter, sans-serif';
            ctx.fillStyle = 'rgba(234,246,248,.75)';
            ctx.fillText('Best score: ' + best, W / 2, unlocked > 1 ? 532 : 472);
        }
    }

    function drawBanner() {
        drawOverlayPanel();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a7f3d0';
        ctx.font = '700 17px Inter, sans-serif';
        ctx.fillText('LEVEL ' + level + ' OF 10', W / 2, 238);
        ctx.fillStyle = '#EAF6F8';
        ctx.font = '700 44px Lora, serif';
        ctx.fillText(LEVELS[level - 1].name, W / 2, 292);
        ctx.font = '500 18px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.9)';
        ctx.fillText('Collect ' + LEVELS[level - 1].food + ' pieces of food. Mind the green zones!', W / 2, 334);
    }

    function drawEnd(kind) {
        drawOverlayPanel();
        ctx.textAlign = 'center';
        if (kind === 'leveldone') {
            ctx.fillStyle = '#EAF6F8';
            ctx.font = '700 42px Lora, serif';
            ctx.fillText('The colony eats tonight! 🐜', W / 2, 218);
            ctx.font = '500 19px Inter, sans-serif';
            ctx.fillStyle = 'rgba(234,246,248,.92)';
            ctx.fillText('Level ' + level + ' complete · Score ' + score, W / 2, 262);
            addButton(W / 2 - 140, 300, 280, 56, 'Next level →', function () {
                level++; setupLevel(level); state = 'banner'; bannerT = 1.6;
            }, true);
        } else if (kind === 'gameover') {
            ctx.fillStyle = '#EAF6F8';
            ctx.font = '700 42px Lora, serif';
            ctx.fillText(timeLeft <= 0 ? 'The sun has set…' : 'The fungus got Lina…', W / 2, 218);
            ctx.font = '500 19px Inter, sans-serif';
            ctx.fillStyle = 'rgba(234,246,248,.92)';
            ctx.fillText('Level ' + level + ' · Score ' + score + ' — but foragers never give up.', W / 2, 262);
            addButton(W / 2 - 140, 300, 280, 56, '↻  Try again', function () {
                setupLevel(level); state = 'banner'; bannerT = 1.6;
            }, true);
            addButton(W / 2 - 140, 368, 280, 50, 'Back to the story', function () { state = 'story'; }, false);
        } else if (kind === 'victory') {
            ctx.fillStyle = '#EAF6F8';
            ctx.font = '700 42px Lora, serif';
            ctx.fillText('The colony survives! 🏆', W / 2, 208);
            ctx.font = '500 19px Inter, sans-serif';
            ctx.fillStyle = 'rgba(234,246,248,.92)';
            wrapText('Ten levels, one brave ant. Thanks to Lina, the little ones will grow up strong — and the fungus will have to hunt elsewhere.',
                W / 2, 248, 600, 27);
            ctx.font = '700 21px Inter, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.fillText('Final score: ' + score + (best ? '   ·   Best: ' + best : ''), W / 2, 330);
            addButton(W / 2 - 140, 362, 280, 56, '↻  Play again', function () { startRun(1); }, true);
        }
    }

    function draw() {
        buttons = [];
        ctx.save();
        if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        drawScene();
        ctx.restore();

        if (state !== 'story') drawHUD();

        // botões pausa/som
        if (state === 'playing' || state === 'paused') {
            addButton(W - 104, 8, 40, 36, state === 'paused' ? '▶' : '⏸', function () {
                state = state === 'paused' ? 'playing' : 'paused';
            }, false);
            addButton(W - 56, 8, 40, 36, muted ? '🔇' : '🔊', function () { muted = !muted; }, false);
        }

        if (state === 'story') drawStory();
        else if (state === 'banner') drawBanner();
        else if (state === 'paused') {
            drawOverlayPanel();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#EAF6F8';
            ctx.font = '700 40px Lora, serif';
            ctx.fillText('Paused', W / 2, 262);
            addButton(W / 2 - 120, 296, 240, 54, '▶  Keep foraging', function () { state = 'playing'; }, true);
        }
        else if (state === 'leveldone') drawEnd('leveldone');
        else if (state === 'gameover') drawEnd('gameover');
        else if (state === 'victory') drawEnd('victory');
    }

    setupLevel(1);
    var last = performance.now();
    function frame(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        update(dt);
        draw();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
