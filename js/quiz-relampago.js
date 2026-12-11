/* ============================================================
   15 — QUIZ RELÂMPAGO
   Copied from the demo (section 15). Three quick questions
   with a progress ring that fills with each correct answer.
   Click/touch/keyboard (native buttons). Reduced-motion off
   for the pop/shake/ring (CSS); the 1.9s advance delay stays
   so the reader can read the feedback.
   ============================================================ */
(function () {
    var QUIZ = [
        {
            q: 'How many hearts does an octopus have?',
            opts: ['One', 'Two', 'Three'],
            ok: 2,
            feed: '<b>Three!</b> Two for the gills and one for the rest of the body.'
        },
        {
            q: 'What is the oldest known temple?',
            opts: ['The Pyramids of Egypt', 'Göbekli Tepe', 'Stonehenge'],
            ok: 1,
            feed: '<b>Göbekli Tepe</b>, 11,500 years old — older than Stonehenge by 6,000 years.'
        },
        {
            q: 'What has a tardigrade already survived?',
            opts: ['The vacuum of space', 'A volcano', 'The Sun'],
            ok: 0,
            feed: '<b>The vacuum of space</b> — and it came back alive to tell the tale.'
        }
    ];
    var pergunta = document.getElementById('quizQuestion');
    var opcoes = document.getElementById('quizOptions');
    var feedback = document.getElementById('quizFeed');
    var progresso = document.getElementById('quizProgress');
    var pontos = document.getElementById('quizScore');
    var anel = document.getElementById('quizRingFg');
    if (!pergunta || !opcoes || !feedback || !progresso || !pontos || !anel) return;
    var idx = 0;
    var certos = 0;
    var respondido = false;

    function mostrarPergunta(i) {
        var item = QUIZ[i];
        pergunta.textContent = item.q;
        progresso.textContent = 'Question ' + (i + 1) + ' of ' + QUIZ.length + ' — pick an answer.';
        feedback.textContent = '';
        opcoes.innerHTML = '';
        respondido = false;
        item.opts.forEach(function (texto, n) {
            var botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'quiz-opt';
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
            feedback.innerHTML = '✅ ' + item.feed;
        } else {
            botoes[n].classList.add('wrong');
            botoes[item.ok].classList.add('correct');
            feedback.innerHTML = 'Almost! ' + item.feed;
        }
        setTimeout(function () {
            idx++;
            if (idx < QUIZ.length) {
                mostrarPergunta(idx);
            } else {
                mostrarResultado();
            }
        }, 1900);
    }

    function mostrarResultado() {
        pergunta.textContent = certos === QUIZ.length ? 'Maximum curiosity! \uD83C\uDFC6' : 'Good dive!';
        progresso.textContent = 'Quiz complete!';
        feedback.innerHTML = 'You got <b>' + certos + ' of ' + QUIZ.length + '</b> right.';
        opcoes.innerHTML = '';
        var novo = document.createElement('button');
        novo.type = 'button';
        novo.className = 'quiz-again';
        novo.textContent = '\u21BB Play again';
        novo.addEventListener('click', function () {
            idx = 0;
            certos = 0;
            pontos.textContent = '0/' + QUIZ.length;
            anel.style.strokeDashoffset = '251.2';
            mostrarPergunta(0);
        });
        opcoes.appendChild(novo);
    }

    mostrarPergunta(0);
})();
