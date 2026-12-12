/* ============================================================
   11 — NOITE ESTRELADA (aurora boreal)
   Copied from the demo (section 11). Pure decoration: this
   only sprinkles 80 twinkling stars over the aurora panel.
   The bands and shooting stars are pure CSS.
   ============================================================ */
(function () {
    var aurora = document.getElementById('aurora');
    if (!aurora) return;
    for (var ai = 0; ai < 80; ai++) {
        var st = document.createElement('span');
        st.className = 'a-star';
        var ssz = (Math.random() * 2 + 1).toFixed(1);
        st.style.width = ssz + 'px';
        st.style.height = ssz + 'px';
        st.style.left = (Math.random() * 100) + '%';
        st.style.top = (Math.random() * 72) + '%';
        st.style.animationDelay = (Math.random() * 2.8) + 's';
        aurora.appendChild(st);
    }
})();
