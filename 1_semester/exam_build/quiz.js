(function () {
    const el = id => document.getElementById(id);
    const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const panel = el('quiz');
    if (!panel) return;
    const cards = [...document.querySelectorAll('.cards details')].map((d, i) => {
        if (!d.id) d.id = 'card-' + (i + 1);
        const lec = d.closest('details.lecture');
        const h = lec && lec.querySelector(':scope > summary h2');
        return { i, d, topic: h ? h.textContent.trim() : '' };
    });
    let pool = [], cur = null, log = [];

    function stats() {
        const pass = log.filter(x => !x.ok).length;
        el('quiz-count').textContent = `Прогнано: ${log.length} · дан: ${log.length - pass} · пас: ${pass}`;
    }

    function next() {
        if (!pool.length) pool = cards.map(c => c.i);
        const k = Math.floor(Math.random() * pool.length);
        cur = cards[pool.splice(k, 1)[0]];
        el('quiz-topic').textContent = cur.topic;
        el('quiz-q').innerHTML = cur.d.querySelector('summary').innerHTML;
        const a = el('quiz-a');
        a.innerHTML = '';
        [...cur.d.children].filter(n => n.tagName !== 'SUMMARY').forEach(n => a.appendChild(n.cloneNode(true)));
        a.hidden = true;
        el('quiz-show').hidden = false;
        stats();
    }

    function start() {
        pool = cards.map(c => c.i);
        log = [];
        panel.hidden = false;
        el('quiz-card').hidden = false;
        el('quiz-result').hidden = true;
        next();
        panel.scrollIntoView({ block: 'start' });
    }

    function mark(ok) {
        if (!cur) return;
        log.push({ c: cur, ok });
        next();
    }

    function finish() {
        const by = new Map();
        for (const x of log) {
            if (!by.has(x.c.topic)) by.set(x.c.topic, { n: 0, pass: [] });
            const t = by.get(x.c.topic);
            t.n++;
            if (!x.ok) t.pass.push(x.c);
        }
        const pass = log.filter(x => !x.ok).length;
        const rows = [...by.entries()].sort((a, b) => b[1].pass.length - a[1].pass.length || b[1].n - a[1].n);
        const q = c => c.d.querySelector('summary').textContent.replace(/^\s*Q:\s*/, '').trim();
        let html = `<div class="quiz-sum">Сессия завершена · прогнано: <b>${log.length}</b> · дан: <b>${log.length - pass}</b> · пас: <b>${pass}</b></div>`;
        if (log.length) {
            html += '<table><tr><th>Тема</th><th>Прогнано</th><th>Пас</th></tr>' + rows.map(([t, v]) => `<tr${v.pass.length ? ' class="quiz-bad"' : ''}><td>${escH(t)}</td><td>${v.n}</td><td>${v.pass.length}</td></tr>`).join('') + '</table>';
            const bad = rows.filter(r => r[1].pass.length);
            if (bad.length) {
                html += '<div class="quiz-sub">Что повторить</div>' + bad.map(([t, v]) => `<div class="quiz-tt">${escH(t)}</div><ul>` + v.pass.map(c => `<li><a href="#${c.d.id}">${escH(q(c))}</a></li>`).join('') + '</ul>').join('');
            } else {
                html += '<div class="quiz-sub">Пасов нет</div>';
            }
        }
        html += '<div class="quiz-bar"><button id="quiz-again">Новая сессия</button><button id="quiz-close">Закрыть</button></div>';
        const r = el('quiz-result');
        r.innerHTML = html;
        r.hidden = false;
        el('quiz-card').hidden = true;
        cur = null;
        el('quiz-again').onclick = start;
        el('quiz-close').onclick = () => { panel.hidden = true; };
    }

    el('quiz-start').onclick = start;
    el('quiz-show').onclick = () => { el('quiz-a').hidden = false; el('quiz-show').hidden = true; };
    el('quiz-pass').onclick = () => mark(false);
    el('quiz-done').onclick = () => mark(true);
    el('quiz-finish').onclick = finish;
})();
