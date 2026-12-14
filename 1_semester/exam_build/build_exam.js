const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const katex = require('katex');

const ROOT = path.join(__dirname, '..');
const baseCss = fs.readFileSync(path.join(ROOT, 'parallel/styles.css'), 'utf8');

const COURSES = [
    { dir: 'parallel', out: 'parallel_exam.html', title: 'Parallel Computing (MTAT.08.020) — подготовка к экзамену', homeworks: true, topics: { md: 'exam_topics.md', out: 'exam_topics.html', edits: 'exam_topics_edits.json', title: 'Parallel Computing 2026 — экзаменационные темы: ответы и где смотреть' } },
    { dir: 'concurrent', out: 'concurrent_exam.html', title: 'Concurrent Programming Languages (LTAT.06.022) — подготовка к экзамену', homeworks: false, quiz: true },
];

const QUIZ_HTML = `<div id="quiz" class="quiz" hidden>
<div id="quiz-card">
<div class="quiz-head"><span id="quiz-topic"></span><span id="quiz-count" class="quiz-count"></span></div>
<div id="quiz-q" class="quiz-q"></div>
<button id="quiz-show">Показать ответ</button>
<div id="quiz-a" class="quiz-a" hidden></div>
<div class="quiz-bar"><button id="quiz-pass" class="quiz-pass" title="Не знаю ответа">Пас</button><button id="quiz-done" class="quiz-done" title="Ответил">Дан</button><button id="quiz-finish">Завершить</button></div>
</div>
<div id="quiz-result" hidden></div>
</div>`;

const QUIZ_CSS = `.quiz { background: #fff; border: 2px solid #cbd5e1; border-radius: 12px; padding: 12px 18px 14px; margin: 0 0 16px; }
.quiz[hidden], .quiz [hidden] { display: none; }
.quiz-head { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 13px; color: #64748b; }
.quiz-count { font-weight: 600; color: #334155; }
.quiz-q { font-size: 17px; margin: 10px 0 12px; }
.quiz-q b { color: #1e3a8a; }
.quiz-a { border-top: 1px solid #e5e7eb; margin-top: 10px; padding-top: 6px; }
.quiz-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.quiz button { font: inherit; font-size: 14px; padding: 5px 16px; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; cursor: pointer; }
.quiz button:hover { background: #eef2f7; }
.quiz button.quiz-pass { background: #fee2e2; border-color: #fca5a5; color: #991b1b; }
.quiz button.quiz-done { background: #dcfce7; border-color: #86efac; color: #166534; }
.quiz-sum { font-size: 16px; margin: 4px 0 8px; }
.quiz-sub { font-weight: 700; color: #334155; margin: 14px 0 4px; font-size: 14px; text-transform: uppercase; letter-spacing: .03em; }
.quiz-tt { font-weight: 600; margin: 8px 0 2px; }
.quiz tr.quiz-bad td { background: #fef2f2; }
`;

const ARROW_DEFS = '<svg width="0" height="0" style="position:absolute"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#334155"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626"/></marker></defs></svg>';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function protectMath(md, store) {
    const parts = md.split(/(```[\s\S]*?```)/g);
    return parts.map((p, i) => {
        if (i % 2 === 1) return p;
        return p.split(/(`[^`\n]*`)/g).map((q, j) => {
            if (j % 2 === 1) return q;
            return q
                .replace(/\$\$([\s\S]+?)\$\$/g, m => { store.push(m); return `MATHPH${store.length - 1}X`; })
                .replace(/\$([^\$\n]+?)\$/g, m => { store.push(m); return `MATHPH${store.length - 1}X`; });
        }).join('');
    }).join('');
}

function render(md, mathml = false) {
    const store = [];
    let s = protectMath(md, store);
    s = s.replace(/<summary>([\s\S]*?)<\/summary>/g, (m, inner) => `<summary><span>${marked.parseInline(inner.trim())}</span></summary>`);
    let html = marked.parse(s);
    html = html.replace(/MATHPH(\d+)X/g, (m, n) => {
        const raw = store[+n];
        const disp = raw.startsWith('$$');
        const tex = raw.slice(disp ? 2 : 1, disp ? -2 : -1);
        return katex.renderToString(tex, { displayMode: disp, throwOnError: false, strict: 'ignore', output: mathml ? 'htmlAndMathml' : 'html' });
    });
    return html;
}

function splitTitle(md) {
    const lines = md.replace(/\r/g, '').split('\n');
    const i = lines.findIndex(l => /^# /.test(l));
    const title = i >= 0 ? lines[i].replace(/^# /, '').trim() : '';
    if (i >= 0) lines.splice(i, 1);
    return { title, body: lines.join('\n') };
}

const countCards = md => (md.match(/<details>/g) || []).length;

function block(summary, inner, cls = '', id = '') {
    return `<details${cls ? ` class="${cls}"` : ''}${id ? ` id="${id}"` : ''}>\n<summary><h2>${summary}</h2></summary>\n<div class="details-content">\n${inner}\n</div>\n</details>\n`;
}

function buildCourse(c) {
    const ex = path.join(ROOT, c.dir, 'exam');
    const kd = path.join(__dirname, 'node_modules/katex/dist');
    fs.mkdirSync(path.join(ex, 'katex/fonts'), { recursive: true });
    fs.copyFileSync(path.join(kd, 'katex.min.css'), path.join(ex, 'katex/katex.min.css'));
    fs.copyFileSync(path.join(kd, 'katex.min.js'), path.join(ex, 'katex/katex.min.js'));
    for (const f of fs.readdirSync(path.join(kd, 'fonts')).filter(f => f.endsWith('.woff2'))) fs.copyFileSync(path.join(kd, 'fonts', f), path.join(ex, 'katex/fonts', f));
    const files = fs.readdirSync(path.join(ex, 'lectures')).filter(f => f.endsWith('.md')).sort();
    let total = 0;
    let body = '';
    for (const f of files) {
        const lec = splitTitle(fs.readFileSync(path.join(ex, 'lectures', f), 'utf8'));
        const cardsPath = path.join(ex, 'cards', f);
        const cardsMd = fs.existsSync(cardsPath) ? splitTitle(fs.readFileSync(cardsPath, 'utf8')).body : '';
        const n = countCards(cardsMd);
        total += n;
        const lid = 'l' + f.slice(0, 2);
        let k = 0;
        const lecHtml = render(lec.body).replace(/<h([23])>/g, (m, lv) => `<h${lv} id="${lid}-h${++k}">`);
        let inner = block('Выжимка', lecHtml, 'sub', lid + '-notes');
        if (n) inner += block(`Карточки (${n})`, `<div class="cards">${render(cardsMd)}</div>`, 'sub', lid + '-cards');
        body += block(esc(lec.title), inner, 'lecture', lid);
    }
    if (c.homeworks) {
        const hw = splitTitle(fs.readFileSync(path.join(ex, 'homeworks.md'), 'utf8')).body;
        const sections = hw.split(/^(?=## )/m);
        let intro = '', inner = '';
        for (const sec of sections) {
            if (!sec.startsWith('## ')) { intro += sec; continue; }
            const nl = sec.indexOf('\n');
            const head = sec.slice(3, nl).trim();
            const rest = sec.slice(nl + 1).replace(/\n---\s*$/m, '');
            const isCards = /^Карточки/.test(head);
            const n = isCards ? countCards(rest) : 0;
            total += n;
            const hm = head.match(/^HW (\d+)/);
            inner += block(esc(isCards ? `${head} (${n})` : head), isCards ? `<div class="cards">${render(rest)}</div>` : render(rest), 'sub', isCards ? 'hw-cards' : hm ? 'hw' + hm[1] : '');
        }
        body += block('Домашние задания', render(intro.replace(/\n---\s*$/m, '')) + inner, 'lecture', 'hw');
    }
    const extraCss = `
.toolbar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; font-size: 14px; color: #4b5563; align-items: center; }
.toolbar button { font: inherit; padding: 4px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; cursor: pointer; }
.toolbar button:hover { background: #eef2f7; }
details.lecture > summary h2 { font-size: 17px; }
details.sub { margin: 10px 0; }
details.sub > summary h2 { font-size: 15px; }
.cards details { margin: 8px 0; }
.cards summary { font-weight: 400; display: block; }
.cards summary span > p { display: inline; }
.cards details > *:not(summary) { padding-left: 16px; padding-right: 16px; }
.cards details[open] > summary { border-bottom: 1px solid #f1f5f9; background: #f8fafc; }
pre { background: #1e1e1e; color: #d4d4d4; padding: 12px; border-radius: 6px; overflow-x: auto; font-family: Consolas, monospace; font-size: 13px; line-height: 1.4; }
code { font-family: Consolas, monospace; font-size: 0.92em; background: #f1f5f9; padding: 1px 4px; border-radius: 4px; }
pre code { background: none; padding: 0; font-size: inherit; }
table { border-collapse: collapse; margin: 12px 0; font-size: 14px; display: block; overflow-x: auto; }
th, td { border: 1px solid #ddd; padding: 5px 9px; text-align: left; vertical-align: top; }
th { background: #2d2d2d; color: #fff; border-color: #444; }
tr:nth-child(even) td { background: #f9f9f9; }
blockquote { margin: 10px 0; padding: 4px 14px; border-left: 3px solid #cbd5e1; color: #4b5563; }
h1 { font-size: 22px; } h2 { font-size: 18px; } h3 { font-size: 16px; margin: 18px 0 6px; } h4 { font-size: 15px; margin: 14px 0 4px; }
.topics h2 { font-size: 17px; margin-top: 26px; padding-top: 10px; border-top: 1px solid #e5e7eb; }
.topics details { margin: 8px 0; }
.topics details > *:not(summary) { padding-left: 16px; padding-right: 16px; }
.board { background: #fff; border: 2px solid #cbd5e1; border-radius: 12px; padding: 12px 18px 14px; margin: 10px 0 14px; box-shadow: inset 0 0 0 5px #f8fafc; }
.board-head { font-size: 18px; font-weight: 700; color: #1e3a8a; margin: 2px 0 8px; }
.board-kw { color: #1e293b; background: #f1f5f9; border-left: 4px solid #2563eb; padding: 6px 10px; margin: 8px 0 10px; font-size: 14.5px; line-height: 1.6; }
.board-sub { font-weight: 700; color: #334155; margin: 14px 0 4px; font-size: 14px; text-transform: uppercase; letter-spacing: .03em; }
.board table { font-size: 14px; }
.board th { background: #e2e8f0; color: #0f172a; border-color: #cbd5e1; }
.board tr:nth-child(even) td { background: #f8fafc; }
.board pre { background: #f8fafc; color: #0f172a; border: 1px solid #e2e8f0; }
.board .katex-display { margin: 8px 0; }
svg.bd { display: block; max-width: 100%; height: auto; margin: 10px auto; font-family: "Segoe UI", system-ui, sans-serif; }
svg.bd .box { fill: #eff6ff; stroke: #2563eb; stroke-width: 1.5; }
svg.bd .box2 { fill: #fef3c7; stroke: #d97706; stroke-width: 1.5; }
svg.bd .box3 { fill: #dcfce7; stroke: #16a34a; stroke-width: 1.5; }
svg.bd .hl { fill: #fee2e2; stroke: #dc2626; stroke-width: 1.5; }
svg.bd .ln { stroke: #334155; stroke-width: 1.5; fill: none; }
svg.bd .dash { stroke: #64748b; stroke-width: 1.2; fill: none; stroke-dasharray: 5 4; }
svg.bd .arr { stroke: #334155; stroke-width: 1.5; fill: none; marker-end: url(#ah); }
svg.bd .arr-r { stroke: #dc2626; stroke-width: 2; fill: none; marker-end: url(#ahr); }
svg.bd .t { font-size: 14px; fill: #0f172a; }
svg.bd .ts { font-size: 12px; fill: #475569; }
svg.bd .tb { font-size: 14px; font-weight: 700; fill: #0f172a; }
svg.bd .tr { font-size: 14px; font-weight: 700; fill: #dc2626; }
svg.bd .tc { text-anchor: middle; }
.edit-bar { margin-top: -8px; }
.edit-bar #eb-status { color: #b45309; }
.eb-unit.eb-editing { outline: 2px dashed #f59e0b; outline-offset: 4px; border-radius: 6px; cursor: text; }
.eb-unit.eb-editing:focus { outline-style: solid; }
.eb-unit.eb-local { border-left: 4px solid #f59e0b; padding-left: 10px; }
.eb-tools { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; margin: 8px 0 -4px; font-size: 13px; color: #64748b; }
.eb-tools button { white-space: nowrap; font: inherit; padding: 2px 10px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; }
.eb-unit.eb-editing .katex, .eb-unit.eb-editing svg text { cursor: pointer; }
.eb-tools button.eb-primary { background: #f59e0b; border-color: #d97706; color: #fff; }
.eb-mark { color: #b45309; }
.eb-tools [hidden] { display: none; }
.katex-display { overflow-x: auto; overflow-y: hidden; }
.details-content img { display: block; max-width: 100%; height: auto; margin: 12px auto 4px; border: 1px solid #e5e7eb; border-radius: 6px; }
${c.quiz ? QUIZ_CSS : ""}
`;
    const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(c.title)}</title>
<link rel="stylesheet" href="katex/katex.min.css" />
<style>
${baseCss}
${extraCss}
</style>
</head>
<body>
<h1>${esc(c.title)}</h1>
<div class="toolbar">
<button onclick="toggle('details.lecture, details.sub', true)">Развернуть разделы</button>
<button onclick="toggle('details', false)">Свернуть всё</button>
<button onclick="toggle('.cards details', true)">Показать все ответы</button>
<button onclick="toggle('.cards details', false)">Скрыть ответы</button>
${c.topics ? `<a href="${c.topics.out}">Экзаменационные темы</a>` : ''}
<span>${files.filter(f => !f.startsWith("00_") && !f.includes("comparison")).length} лекций · ${total} карточек</span>
${c.quiz ? '<button id="quiz-start">Тренировка: случайная карточка</button>' : ''}
</div>
${c.quiz ? QUIZ_HTML : ''}
${c.quiz ? ARROW_DEFS : ''}
${body}
<script>
function toggle(sel, open) { document.querySelectorAll(sel).forEach(d => d.open = open); }
function openHash() { const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!el) return; for (let p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true; el.scrollIntoView(); }
window.addEventListener('hashchange', openHash); window.addEventListener('load', openHash);
</script>
${c.quiz ? '<script>' + fs.readFileSync(path.join(__dirname, 'quiz.js'), 'utf8') + '</script>' : ''}
</body>
</html>
`;
    const outPath = path.join(ex, c.out);
    fs.writeFileSync(outPath, html);
    if (c.topics && fs.existsSync(path.join(ex, c.topics.md))) {
        const t = splitTitle(fs.readFileSync(path.join(ex, c.topics.md), 'utf8'));
        const nT = (t.body.match(/^## /gm) || []).length;
        const editsPath = path.join(ex, c.topics.edits);
        const edits = fs.existsSync(editsPath) ? JSON.parse(fs.readFileSync(editsPath, 'utf8')) : {};
        let applied = 0;
        const topicsHtml = t.body.split(/^(?=## )/m).map(sec => {
            const m = sec.match(/^## (\d+)\./);
            let h = render(sec, true);
            if (!m) return h;
            const n = m[1];
            h = h.replace('<h2>', `<h2 id="t${n}">`);
            const sum = '<summary><span>Доска</span></summary>';
            const a = h.indexOf(sum);
            if (a < 0) return h;
            const start = a + sum.length;
            const b = h.indexOf('</details>', start);
            let inner = h.slice(start, b);
            const fileEdit = edits[n] && typeof edits[n].html === 'string';
            if (fileEdit) { inner = edits[n].html; applied++; }
            return h.slice(0, start) + `<div class="eb-unit" data-topic="${n}"${fileEdit ? ' data-file-edit="1"' : ''}>` + inner + '</div>\n' + h.slice(b);
        }).join('');
        const head = html.slice(0, html.indexOf('<body>') + 6).replace(esc(c.title), esc(c.topics.title));
        const tail = html.slice(html.indexOf('<script>'));
        const tHtml = `${head}
<h1>${esc(c.topics.title)}</h1>
<div class="toolbar">
<button onclick="toggle('.topics details', true)">Показать все ответы</button>
<button onclick="toggle('.topics details', false)">Скрыть ответы</button>
<a href="${c.out}">Все лекции и карточки</a>
<span>${nT} тем</span>
</div>
<div class="toolbar edit-bar">
<button id="eb-save">Сохранить в файл</button>
<button id="eb-reset-all">Сбросить несохранённые правки</button>
<span id="eb-status"></span>
</div>
<svg width="0" height="0" style="position:absolute"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#334155"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626"/></marker></defs></svg>
<div class="topics">${topicsHtml}</div>
<script>${fs.readFileSync(path.join(__dirname, 'edit_boards.js'), 'utf8')}</script>
<script src="katex/katex.min.js"></script>
${tail}`;
        fs.writeFileSync(path.join(ex, c.topics.out), tHtml);
        console.log(path.join(ex, c.topics.out), nT, 'topics,', applied, 'boards from', c.topics.edits);
    }
    console.log(outPath, files.length, 'lectures', total, 'cards', Math.round(html.length / 1024) + ' KB');
}

COURSES.forEach(buildCourse);
