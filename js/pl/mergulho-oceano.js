/* ============================================================
   16 — MERGULHO NO OCEANO (animais realistas)
   Each depth zone has its own realistic animal, drawn on
   canvas in thin vertical slices offset by a wave, so the
   body undulates like a real swimmer (tail moves more than
   the head). The dumbo octopus sways in horizontal slices.
   Images load lazily when the panel nears the viewport, the
   animation pauses off-screen, and reduced-motion gets a
   still frame. Depth scale: each zone is a quarter of the
   slider — 200 / 1,000 / 4,000 / 11,000 m.
   ============================================================ */
(function () {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ocean = document.getElementById('ocean');
    var canvas = document.getElementById('oceanCanvas');
    var oceanTitle = document.getElementById('oceanTitle');
    var oceanNote = document.getElementById('oceanNote');
    var card = document.getElementById('oceanCard');
    var animalName = document.getElementById('oceanAnimalName');
    var animalRange = document.getElementById('oceanAnimalRange');
    var animalFact = document.getElementById('oceanAnimalFact');
    var depthRange = document.getElementById('depthRange');
    var depthRead = document.getElementById('depthRead');
    var depthNote = document.getElementById('depthNote');
    if (!ocean || !canvas || !oceanTitle || !oceanNote || !card || !depthRange || !depthRead || !depthNote) return;
    var ctx = canvas.getContext('2d');

    var ZONES = [
        { t: 'Płytkie wody', n: 'Światło słoneczne, koralowce i większość życia morskiego.', note: 'Na powierzchni światło jest wszędzie.',
          name: 'Żółw zielony', range: 'Żyje na głębokości 0\u2013200 m \u00B7 Strefa światła',
          fact: 'Oddycha powietrzem, więc musi wracać na powierzchnię \u2014 a mimo to potrafi odpoczywać pod wodą godzinami.' },
        { t: 'Strefa zmierzchu', n: 'Niebieskie światło gaśnie. Pojawiają się świecące zwierzęta.', note: 'Na 200 m kończy się fotosynteza.',
          name: 'Świetlik', range: 'Żyje na głębokości 200\u20131 000 m \u00B7 Strefa zmierzchu',
          fact: 'W dzień ukrywa się w zmierzchu. Nocą miliony wypływają na powierzchnię, aby żerować.' },
        { t: 'Strefa północy', n: 'Całkowita ciemność. Ryby noszą własne latarnie.', note: 'Na 1 000 m ciśnienie jest 100\u00D7 większe niż na powierzchni.',
          name: 'Żabnica', range: 'Żyje na głębokości 1 000\u20134 000 m \u00B7 Strefa północy',
          fact: 'Jej świecąca przynęta to wędka \u2014 ofiara płynie prosto do światła.' },
        { t: 'Otchłań', n: 'Zimna, ciemna, cicha \u2014 i pełna dziwnego życia.', note: 'Rów Mariański opada do prawie 11 000 m.',
          name: 'Ośmiornica Dumbo', range: 'Żyje na głębokości 4 000 m i głębiej \u00B7 Otchłań',
          fact: 'Machając płetwami jak uszami, pływa jak Dumbo. Znaleziono ją prawie 7 000 m pod powierzchnią.' }
    ];
    var ANIM = [
        { src: 'images/ocean/green-sea-turtle.svg?v=20261213-solido', w: 540, amp: 6, freq: 2.6, k: 3.2, pow: 1.3, bob: 10, drift: 70 },
        { src: 'images/ocean/lanternfish.svg?v=20261213-transparente', w: 520, amp: 13, freq: 5.6, k: 4.6, pow: 1.6, bob: 8, drift: 110, school: true },
        { src: 'images/ocean/anglerfish.svg?v=20261213-solido', w: 560, amp: 14, freq: 4.6, k: 4.2, pow: 1.6, bob: 12, drift: 80, lure: true },
        { src: 'images/ocean/dumbo-octopus.svg?v=20261213-transparente', h: 350, amp: 11, freq: 2.2, k: 3.0, pow: 1.5, bob: 16, drift: 36, sway: true }
    ];
    var EDGES = [0, 200, 1000, 4000, 11000];
    var imgs = [null, null, null, null];

    function loadImage(i) {
        if (imgs[i]) return;
        var im = new Image();
        im.onload = function () { drawOnce(); };
        im.src = ANIM[i].src;
        imgs[i] = im;
    }

    var zone = 0, prevZone = -1, lastZone = -1, fadeStart = 0;
    var W = 880, H = 460, raf = null, visible = false, started = false;
    var t0 = performance.now();

    var dots = [], bubbles = [], i;
    for (i = 0; i < 50; i++) dots.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 0.6, p: Math.random() * 6.28 });
    for (i = 0; i < 22; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 5, s: 14 + Math.random() * 26 });

    function resize() {
        var rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        W = rect.width; H = rect.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawOnce();
    }

    function meters(v) {
        var seg = Math.min(3, Math.floor(v / 25));
        var f = (v - seg * 25) / 25;
        return Math.round(EDGES[seg] + f * (EDGES[seg + 1] - EDGES[seg]));
    }
    function lerp(a, b, f) { return Math.round(a + (b - a) * f); }

    function depthUpdate() {
        var v = +depthRange.value;
        zone = Math.min(3, Math.floor(v / 25));
        var m = meters(v);
        depthRead.textContent = m.toLocaleString('pl-PL') + ' m';
        depthRange.setAttribute('aria-valuetext',
            m.toLocaleString('pl-PL') + ' metrów, ' + ZONES[zone].t);
        var d = v / 100;
        ocean.style.background = 'linear-gradient(180deg,' +
            'rgb(' + lerp(18, 2, d) + ',' + lerp(131, 10, d) + ',' + lerp(173, 26, d) + '),' +
            'rgb(' + lerp(10, 1, d) + ',' + lerp(74, 6, d) + ',' + lerp(117, 16, d) + ') 45%,' +
            'rgb(2,8,20))';
        if (zone !== lastZone) {
            prevZone = lastZone;
            fadeStart = performance.now();
            lastZone = zone;
            var z = ZONES[zone];
            oceanTitle.textContent = z.t;
            oceanNote.textContent = z.n;
            depthNote.textContent = z.note;
            card.classList.add('swap');
            setTimeout(function () {
                animalName.textContent = z.name;
                animalRange.textContent = z.range;
                animalFact.textContent = z.fact;
                card.classList.remove('swap');
            }, reduced ? 0 : 180);
            if (started) {
                loadImage(zone);
                if (zone < 3) loadImage(zone + 1);
            }
        }
        drawOnce();
    }

    function drawAnimal(a, img, t, alpha, scale, ox, oy, phase) {
        if (!img || !img.complete || !img.naturalWidth) return;
        var s = Math.min(W / 880, H / 460) * scale;
        var w, h;
        if (a.h) { h = a.h * s; w = h * img.naturalWidth / img.naturalHeight; }
        else { w = a.w * s; h = w * img.naturalHeight / img.naturalWidth; }
        var cx = W * 0.67 + ox * s + (reduced ? 0 : Math.sin(t * 0.4 + phase) * a.drift * s);
        if (scale === 1) cx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, cx));
        var cy = H * 0.47 + oy * s + (reduced ? 0 : Math.sin(t * 0.8 + phase) * a.bob * s);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        var q, u, off;
        if (a.sway) {
            var stripsH = 56, sh = h / stripsH;
            for (q = 0; q < stripsH; q++) {
                u = q / stripsH;
                off = reduced ? 0 : Math.sin(t * a.freq - u * a.k + phase) * a.amp * Math.pow(u, a.pow) * s;
                ctx.drawImage(img, 0, u * img.naturalHeight, img.naturalWidth, img.naturalHeight / stripsH + 1,
                              -w / 2 + off, -h / 2 + q * sh, w, sh + 1);
            }
        } else {
            var strips = 72, sw = w / strips;
            for (q = 0; q < strips; q++) {
                u = q / strips;
                off = reduced ? 0 : Math.sin(t * a.freq - u * a.k + phase) * a.amp * Math.pow(u, a.pow) * s;
                ctx.drawImage(img, u * img.naturalWidth, 0, img.naturalWidth / strips + 1, img.naturalHeight,
                              -w / 2 + q * sw, -h / 2 + off, sw + 1, h);
            }
            if (a.lure && !reduced) {
                var lu = 0.71;
                var loff = Math.sin(t * a.freq - lu * a.k + phase) * a.amp * Math.pow(lu, a.pow) * s;
                var lx = -w / 2 + lu * w, ly = -h / 2 + h * 0.13 + loff;
                var pulse = 0.55 + 0.45 * Math.sin(t * 2.6);
                var g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58 * s);
                g.addColorStop(0, 'rgba(190,250,255,' + (0.7 * pulse).toFixed(2) + ')');
                g.addColorStop(1, 'rgba(80,220,255,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(lx, ly, 58 * s, 0, 6.29); ctx.fill();
            }
        }
        ctx.restore();
    }

    function drawZone(z, t, alpha) {
        var a = ANIM[z];
        if (a.school) {
            drawAnimal(a, imgs[z], t, alpha * 0.55, 0.42, -300, 95, 2.1);
            drawAnimal(a, imgs[z], t, alpha * 0.7, 0.55, -215, -105, 4.0);
        }
        drawAnimal(a, imgs[z], t, alpha, 1, 0, 0, 0);
    }

    function draw(now) {
        var t = (now - t0) / 1000;
        var v = +depthRange.value;
        ctx.clearRect(0, 0, W, H);
        if (v < 55) {
            ctx.save();
            ctx.globalAlpha = 0.16 * (1 - v / 55);
            ctx.fillStyle = '#c8f2ff';
            for (var r = 0; r < 5; r++) {
                var x = W * (0.1 + r * 0.2) + (reduced ? 0 : Math.sin(t * 0.3 + r) * 14);
                ctx.beginPath();
                ctx.moveTo(x, 0); ctx.lineTo(x + 52, 0);
                ctx.lineTo(x + 150, H * 0.74); ctx.lineTo(x + 40, H * 0.74);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();
        }
        dots.forEach(function (d) {
            var al = (0.15 + 0.6 * Math.abs(Math.sin(t * 0.9 + d.p))) * (0.35 + v / 130);
            ctx.fillStyle = 'rgba(160,235,255,' + Math.min(0.9, al).toFixed(2) + ')';
            ctx.beginPath();
            ctx.arc(d.x * W, (d.y * H + (reduced ? 0 : t * 6)) % H, d.r, 0, 6.29);
            ctx.fill();
        });
        if (v < 40 && !reduced) {
            ctx.strokeStyle = 'rgba(200,240,255,.5)';
            ctx.lineWidth = 1.4;
            bubbles.forEach(function (b) {
                var y = H - ((b.y * H + t * b.s) % (H + 40));
                ctx.beginPath();
                ctx.arc(b.x * W + Math.sin(t + b.y * 9) * 6, y, b.r, 0, 6.29);
                ctx.stroke();
            });
        }
        var fade = reduced ? 1 : Math.min(1, (now - fadeStart) / 650);
        if (prevZone >= 0 && fade < 1) drawZone(prevZone, t, 1 - fade);
        drawZone(zone, t, fade);
    }

    function frame(now) {
        draw(now);
        if (visible && !reduced) raf = requestAnimationFrame(frame);
        else raf = null;
    }
    function drawOnce() {
        if (!started) return;
        if (reduced || !visible) draw(performance.now());
    }
    function startLoop() {
        if (!raf && visible && !reduced) raf = requestAnimationFrame(frame);
    }

    depthRange.addEventListener('input', depthUpdate);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);

    function begin() {
        if (started) return;
        started = true;
        loadImage(zone);
        if (zone < 3) loadImage(zone + 1);
        resize();
        depthUpdate();
        startLoop();
    }
    if (window.IntersectionObserver) {
        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
            if (visible) { begin(); startLoop(); }
            else if (raf) { cancelAnimationFrame(raf); raf = null; }
        }, { rootMargin: '240px' }).observe(ocean);
    } else {
        visible = true;
        begin();
    }
    depthUpdate();
})();
