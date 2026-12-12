/* ============================================================
   16 — MERGULHO NO OCEANO
   Copied from the demo (section 16). Layered waves, light
   rays and rising bubbles; the depth slider darkens the
   water and swaps four depth zones down to the abyss.
   Reduced-motion: no bubbles, waves/rays still, slider works.
   ============================================================ */
(function () {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ocean = document.getElementById('ocean');
    var oceanRays = document.getElementById('oceanRays');
    var oceanTitle = document.getElementById('oceanTitle');
    var oceanNote = document.getElementById('oceanNote');
    var depthRange = document.getElementById('depthRange');
    var depthRead = document.getElementById('depthRead');
    var depthNote = document.getElementById('depthNote');
    if (!ocean || !oceanRays || !oceanTitle || !oceanNote || !depthRange || !depthRead || !depthNote) return;

    if (!reduced) {
        for (var oi = 0; oi < 22; oi++) {
            var ob = document.createElement('span');
            ob.className = 'o-bubble';
            var osz = 5 + Math.random() * 16;
            ob.style.width = osz + 'px';
            ob.style.height = osz + 'px';
            ob.style.left = (Math.random() * 96) + '%';
            ob.style.animationDuration = (5 + Math.random() * 6) + 's';
            ob.style.animationDelay = (-Math.random() * 8) + 's';
            ocean.appendChild(ob);
        }
    }

    var ZONES = [
        { max: 20, t: 'Shallow waters', n: 'Sunlight, corals, and most marine life.', note: 'At the surface, light is everywhere.' },
        { max: 45, t: 'The twilight zone', n: 'The blue light fades. Glowing animals appear.', note: 'At 200 m, photosynthesis ends.' },
        { max: 72, t: 'The midnight zone', n: 'Total darkness. Fish carry their own lanterns.', note: 'At 1,000 m, pressure is 100\u00D7 the surface pressure.' },
        { max: 101, t: 'The abyss', n: 'Cold, dark, silent \u2014 and full of strange life.', note: 'The Mariana Trench falls to almost 11,000 m.' }
    ];

    function depthUpdate() {
        var v = +depthRange.value;
        var meters = Math.round(Math.pow(v / 100, 2) * 11000);
        depthRead.textContent = meters.toLocaleString('en-US') + ' m';
        var zone = ZONES.filter(function (z) { return v < z.max; })[0] || ZONES[3];
        oceanTitle.textContent = zone.t;
        oceanNote.textContent = zone.n;
        depthNote.textContent = zone.note;
        var dark = v / 100;
        ocean.style.background = 'linear-gradient(180deg,' +
            'rgb(' + Math.round(14 - 12 * dark) + ',' + Math.round(127 - 112 * dark) + ',' + Math.round(168 - 140 * dark) + '),' +
            'rgb(' + Math.round(10 - 8 * dark) + ',' + Math.round(74 - 62 * dark) + ',' + Math.round(117 - 95 * dark) + ') 45%,' +
            'rgb(2,8,20))';
        oceanRays.style.opacity = (0.5 * (1 - dark)).toFixed(2);
    }
    depthRange.addEventListener('input', depthUpdate);
    depthUpdate();
})();
