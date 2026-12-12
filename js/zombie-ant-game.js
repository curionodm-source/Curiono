/* ============================================================
   MINI GAME — Zombie Ant: Spore Rain
   You are the fungus on the leaf. Tap to rain spores on the
   ants below; wind pushes the spores; combos score more.
   Pure canvas, no images. 60-second rounds.
   ============================================================ */
(function () {
    var canvas = document.getElementById('zombieAntGame');
    var ctx = canvas.getContext('2d');
    if (!ctx.roundRect) {
        ctx.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    }
    var W = 800, H = 560, GROUND = 502;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function fit() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener('resize', fit);

    var state = 'ready'; // ready | playing | over
    var score, infected, combo, bestCombo, timeLeft, elapsed;
    var ants, spores, floaters, puffs, dust;
    var wind, windTarget, windTimer;
    var spawnTimer, dropCooldown, shake;
    var best = 0;
    try { best = +localStorage.getItem('zombie-ant-best') || 0; } catch (e) { best = 0; }

    function reset() {
        score = 0; infected = 0; combo = 0; bestCombo = 0;
        timeLeft = 60; elapsed = 0;
        ants = []; spores = []; floaters = []; puffs = [];
        wind = 0; windTarget = 0; windTimer = 2;
        spawnTimer = 0.4; dropCooldown = 0; shake = 0;
        dust = [];
        for (var i = 0; i < 36; i++) {
            dust.push({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 1.8, s: 4 + Math.random() * 10, p: Math.random() * 6.28 });
        }
    }
    reset();

    var audioCtx = null;
    function pop(freq) {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            var o = audioCtx.createOscillator(), g = audioCtx.createGain();
            o.type = 'sine'; o.frequency.value = freq;
            g.gain.setValueAtTime(0.12, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
            o.connect(g); g.connect(audioCtx.destination);
            o.start(); o.stop(audioCtx.currentTime + 0.2);
        } catch (e) { /* sem som */ }
    }

    function spawnAnt() {
        var dir = Math.random() < 0.5 ? 1 : -1;
        var ramp = Math.min(elapsed / 60, 1);
        var speed = (46 + Math.random() * 52) * (1 + ramp * 0.55);
        ants.push({
            x: dir > 0 ? -50 : W + 50,
            y: GROUND - 14 - Math.random() * 6,
            dir: dir,
            speed: speed,
            size: 0.85 + Math.random() * 0.4,
            phase: Math.random() * 6.28,
            state: 'walk', // walk | infected | leaving
            t: 0,
            alpha: 1
        });
    }

    function dropSpore() {
        if (dropCooldown > 0) return;
        dropCooldown = 0.45;
        spores.push({
            x: 400, y: 84,
            vx: wind * 26,
            vy: 36,
            sway: Math.random() * 6.28,
            trail: []
        });
        pop(520);
    }

    function infect(ant) {
        ant.state = 'infected';
        ant.t = 0;
        infected++;
        combo++;
        if (combo > bestCombo) bestCombo = combo;
        var pts = 10 * Math.min(combo, 5);
        score += pts;
        floaters.push({ x: ant.x, y: ant.y - 44, text: '+' + pts, t: 0 });
        if (combo >= 3) floaters.push({ x: ant.x, y: ant.y - 68, text: 'Combo ×' + Math.min(combo, 5) + '!', t: 0 });
        shake = Math.min(shake + 2.5, 5);
        pop(760 + combo * 60);
    }

    function update(dt) {
        // poeira ambiente
        dust.forEach(function (d) {
            d.y -= d.s * dt * (reduced ? 0.3 : 1);
            d.x += Math.sin(elapsed * 0.7 + d.p) * 6 * dt;
            if (d.y < -4) { d.y = H + 4; d.x = Math.random() * W; }
        });

        if (state !== 'playing') {
            ants.forEach(function (a) { a.phase += dt * 14; });
            return;
        }

        elapsed += dt;
        timeLeft -= dt;
        if (timeLeft <= 0) {
            timeLeft = 0;
            state = 'over';
            if (score > best) {
                best = score;
                try { localStorage.setItem('zombie-ant-best', best); } catch (e) {}
            }
            pop(440);
        }

        // vento
        windTimer -= dt;
        if (windTimer <= 0) {
            windTarget = (Math.random() * 2 - 1) * (0.35 + Math.random() * 0.65);
            windTimer = 4 + Math.random() * 3.5;
        }
        wind += (windTarget - wind) * Math.min(dt * 0.8, 1);

        dropCooldown = Math.max(0, dropCooldown - dt);
        shake = Math.max(0, shake - dt * 14);

        // nascimento de formigas
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
            spawnAnt();
            var ramp = Math.min(elapsed / 60, 1);
            spawnTimer = (1.25 - ramp * 0.55) * (0.65 + Math.random() * 0.7);
        }

        // formigas
        ants = ants.filter(function (a) {
            a.phase += dt * (a.state === 'walk' ? 16 : 6);
            if (a.state === 'walk') {
                a.x += a.dir * a.speed * dt;
            } else if (a.state === 'infected') {
                a.t += dt;
                if (a.t > 1.6) { a.state = 'leaving'; a.dir = a.x < W / 2 ? -1 : 1; }
            } else if (a.state === 'leaving') {
                a.x += a.dir * 26 * dt;
                a.alpha -= dt * 0.55;
            }
            return a.x > -80 && a.x < W + 80 && a.alpha > 0;
        });

        // esporos
        spores = spores.filter(function (s) {
            s.trail.push({ x: s.x, y: s.y });
            if (s.trail.length > 9) s.trail.shift();
            s.vy = Math.min(s.vy + 240 * dt, 185);
            s.vx += (wind * 62 - s.vx) * Math.min(dt * 1.6, 1);
            s.sway += dt * 5;
            s.x += (s.vx + Math.sin(s.sway) * (reduced ? 4 : 13)) * dt;
            s.y += s.vy * dt;

            for (var i = 0; i < ants.length; i++) {
                var a = ants[i];
                if (a.state !== 'walk') continue;
                var dx = s.x - a.x, dy = s.y - (a.y - 10);
                if (dx * dx + dy * dy < 30 * 30) {
                    infect(a);
                    return false;
                }
            }
            if (s.y >= GROUND + 6) {
                puffs.push({ x: s.x, y: GROUND + 8, t: 0 });
                combo = 0;
                return false;
            }
            return s.x > -30 && s.x < W + 30;
        });

        floaters = floaters.filter(function (f) {
            f.t += dt; f.y -= 34 * dt;
            return f.t < 1.15;
        });
        puffs = puffs.filter(function (p) {
            p.t += dt;
            return p.t < 0.55;
        });
    }

    function drawAnt(x, y, dir, size, phase, zombie, alpha, stalk) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * size, size);
        ctx.globalAlpha = alpha;
        var body = zombie ? '#5da85c' : '#8a5a33';
        var dark = zombie ? '#3d7a3e' : '#5f3c20';
        var legSwing = Math.sin(phase) * 5;

        // patas
        ctx.strokeStyle = dark;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (var i = 0; i < 3; i++) {
            var lx = -6 + i * 9;
            var sw = (i % 2 === 0 ? legSwing : -legSwing);
            ctx.beginPath();
            ctx.moveTo(lx, 2);
            ctx.lineTo(lx - 4 + sw * 0.5, 12);
            ctx.lineTo(lx - 7 + sw, 20);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(lx, 2);
            ctx.lineTo(lx + 5 - sw * 0.5, 12);
            ctx.lineTo(lx + 9 - sw, 20);
            ctx.stroke();
        }
        // abdómen
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(-24, -6, 19, 13, -0.25, 0, 6.29);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.22)';
        ctx.lineWidth = 2.4;
        [-32, -24, -16].forEach(function (sx) {
            ctx.beginPath();
            ctx.moveTo(sx, -17);
            ctx.quadraticCurveTo(sx + 3, -6, sx, 5);
            ctx.stroke();
        });
        // tórax
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(-2, -5, 11, 8.5, 0, 0, 6.29);
        ctx.fill();
        // cabeça
        ctx.beginPath();
        ctx.arc(15, -9, 10.5, 0, 6.29);
        ctx.fill();
        // antenas
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(21, -16);
        ctx.quadraticCurveTo(30, -27, 38, -25);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(18, -18);
        ctx.quadraticCurveTo(24, -30, 32, -31);
        ctx.stroke();
        // olho
        ctx.fillStyle = zombie ? '#d8ffb0' : '#1c1008';
        ctx.beginPath();
        ctx.arc(18, -11, zombie ? 3.2 : 2.6, 0, 6.29);
        ctx.fill();
        // caule do fungo
        if (stalk > 0) {
            var h = 30 * stalk;
            ctx.strokeStyle = '#cfe8b8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(13, -17);
            ctx.quadraticCurveTo(10, -17 - h * 0.6, 15, -17 - h);
            ctx.stroke();
            ctx.fillStyle = '#e9f7c9';
            ctx.beginPath();
            ctx.ellipse(15, -19 - h, 6.5 * stalk + 1, 9 * stalk + 1, 0.3, 0, 6.29);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawScene() {
        // fundo selva
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#0a3d33');
        g.addColorStop(0.55, '#072a26');
        g.addColorStop(1, '#041a17');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // raios de luz
        ctx.save();
        ctx.globalAlpha = 0.10;
        ctx.fillStyle = '#b8f6ff';
        for (var i = 0; i < 4; i++) {
            ctx.beginPath();
            var rx = 90 + i * 190 + Math.sin(elapsed * 0.24 + i) * 14;
            ctx.moveTo(rx, 0);
            ctx.lineTo(rx + 46, 0);
            ctx.lineTo(rx + 150, H);
            ctx.lineTo(rx + 40, H);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // silhuetas de plantas ao fundo
        ctx.fillStyle = 'rgba(3,26,22,.75)';
        for (var p = 0; p < 7; p++) {
            var px = p * 128 + 24;
            var ph = 130 + ((p * 53) % 90);
            ctx.beginPath();
            ctx.moveTo(px, GROUND + 30);
            ctx.quadraticCurveTo(px + 16, GROUND - ph, px + 44, GROUND - ph - 34);
            ctx.quadraticCurveTo(px + 34, GROUND - ph * 0.4, px + 52, GROUND + 30);
            ctx.closePath();
            ctx.fill();
        }

        // chão
        var gg = ctx.createLinearGradient(0, GROUND, 0, H);
        gg.addColorStop(0, '#0d3a2c');
        gg.addColorStop(1, '#051f18');
        ctx.fillStyle = gg;
        ctx.fillRect(0, GROUND, W, H - GROUND);
        ctx.fillStyle = 'rgba(120,230,180,.20)';
        ctx.fillRect(0, GROUND, W, 3);

        // poeira
        ctx.fillStyle = 'rgba(220,255,235,.5)';
        dust.forEach(function (d) {
            ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + d.p));
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, 6.29);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        // caule + folha com a formiga zombie
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(268, -10);
        ctx.quadraticCurveTo(330, 52, 396, 96);
        ctx.stroke();
        // folha
        ctx.save();
        ctx.translate(400, 104);
        ctx.rotate(-0.06 + Math.sin(elapsed * 0.9) * 0.012);
        var lg = ctx.createLinearGradient(-190, 0, 190, 0);
        lg.addColorStop(0, '#166534');
        lg.addColorStop(0.5, '#22c55e');
        lg.addColorStop(1, '#15803d');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(-196, 0);
        ctx.quadraticCurveTo(-90, -46, 30, -30);
        ctx.quadraticCurveTo(150, -16, 202, 4);
        ctx.quadraticCurveTo(120, 30, 0, 26);
        ctx.quadraticCurveTo(-130, 24, -196, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(5,46,22,.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-190, 1);
        ctx.quadraticCurveTo(0, -8, 196, 3);
        ctx.stroke();
        ctx.restore();

        // formiga zombie pendurada debaixo da folha (death grip), caule a sair por cima
        drawAnt(400, 140, 1, 1.06, elapsed * 2.2, true, 1, 1);
        // brilho do bolbo do fungo (fonte dos esporos)
        var pulse = 0.65 + 0.35 * Math.sin(elapsed * 3.2);
        var halo = ctx.createRadialGradient(400, 84, 2, 400, 84, 34);
        halo.addColorStop(0, 'rgba(220,255,180,' + (0.55 * pulse) + ')');
        halo.addColorStop(1, 'rgba(220,255,180,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(400, 84, 34, 0, 6.29);
        ctx.fill();
    }

    function draw() {
        ctx.save();
        if (shake > 0) {
            ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        }
        drawScene();

        // formigas
        ants.forEach(function (a) {
            var zombie = a.state !== 'walk';
            var stalk = a.state === 'infected' ? Math.min(a.t / 0.9, 1) : (a.state === 'leaving' ? 1 : 0);
            drawAnt(a.x, a.y, a.dir, a.size, a.phase, zombie, a.alpha, stalk);
        });

        // esporos
        spores.forEach(function (s) {
            s.trail.forEach(function (t, i) {
                ctx.globalAlpha = (i / s.trail.length) * 0.35;
                ctx.fillStyle = '#d9f99d';
                ctx.beginPath();
                ctx.arc(t.x, t.y, 3.4, 0, 6.29);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
            var halo = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 16);
            halo.addColorStop(0, 'rgba(230,255,190,.95)');
            halo.addColorStop(1, 'rgba(230,255,190,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 16, 0, 6.29);
            ctx.fill();
            ctx.fillStyle = '#f7fee7';
            ctx.beginPath();
            ctx.arc(s.x, s.y, 4.4, 0, 6.29);
            ctx.fill();
        });

        // baforadas no chão
        puffs.forEach(function (p) {
            ctx.globalAlpha = 0.5 * (1 - p.t / 0.55);
            ctx.fillStyle = '#a7f3d0';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 8 + p.t * 34, 4 + p.t * 10, 0, 0, 6.29);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        // pontos flutuantes
        floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.15;
            ctx.font = '700 21px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#d9f99d';
            ctx.fillText(f.text, f.x, f.y);
        });
        ctx.globalAlpha = 1;
        ctx.restore();

        drawHUD();
        if (state === 'ready') drawOverlay(
            'Zombie Ant',
            'Spore Rain',
            'Tap to rain spores on the ants below.',
            'Watch the wind — it pushes your spores.',
            '▶  Play'
        );
        if (state === 'over') drawOverlay(
            'Time!',
            'Score: ' + score,
            infected + ' ants infected · best combo ×' + Math.min(bestCombo, 5),
            'Best score: ' + best,
            '↻  Play again'
        );
    }

    function drawHUD() {
        if (state === 'ready') return;
        ctx.font = '700 24px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#EAF6F8';
        ctx.fillText('Score ' + score, 22, 40);
        ctx.font = '600 15px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.75)';
        ctx.fillText('🐜 ' + infected + ' infected', 22, 64);

        ctx.textAlign = 'right';
        ctx.font = '700 24px Inter, sans-serif';
        ctx.fillStyle = timeLeft <= 10 && state === 'playing' ? '#fda4af' : '#EAF6F8';
        ctx.fillText(Math.ceil(timeLeft) + 's', W - 22, 40);

        // vento
        ctx.textAlign = 'center';
        ctx.font = '600 13px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.75)';
        ctx.fillText('WIND', W / 2, 30);
        var strength = Math.round(Math.abs(wind) * 3);
        var arrow = wind < -0.08 ? '◀'.repeat(Math.max(strength, 1)) : (wind > 0.08 ? '▶'.repeat(Math.max(strength, 1)) : '·');
        ctx.font = '700 17px Inter, sans-serif';
        ctx.fillStyle = '#a5f3fc';
        ctx.fillText(arrow, W / 2, 54);
        ctx.textAlign = 'left';
    }

    function drawOverlay(title, sub, line1, line2, button) {
        ctx.fillStyle = 'rgba(2,18,16,.58)';
        ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#EAF6F8';
        ctx.font = '700 54px Lora, serif';
        ctx.fillText(title, W / 2, 218);
        ctx.font = 'italic 600 30px Lora, serif';
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText(sub, W / 2, 262);
        ctx.font = '500 18px Inter, sans-serif';
        ctx.fillStyle = 'rgba(234,246,248,.92)';
        ctx.fillText(line1, W / 2, 308);
        ctx.fillText(line2, W / 2, 336);
        // botão
        var bw = 230, bh = 56, bx = W / 2 - bw / 2, by = 372;
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 28);
        ctx.fill();
        ctx.fillStyle = '#f0fdf4';
        ctx.font = '700 22px Inter, sans-serif';
        ctx.fillText(button, W / 2, by + 37);
        ctx.textAlign = 'left';
    }

    function press() {
        if (state === 'ready' || state === 'over') {
            reset();
            state = 'playing';
            pop(660);
        } else if (state === 'playing') {
            dropSpore();
        }
    }
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        press();
    });
    window.addEventListener('keydown', function (e) {
        if (e.code === 'Space') {
            e.preventDefault();
            press();
        }
    });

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
