const fs = require('fs');
const path = require('path');

const dirs = process.argv.slice(2);
if (!dirs.length) {
  console.error('usage: node bench/loadspread.js results/<grid> [results/<grid> ...]');
  process.exit(1);
}

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^ï»¿/, ''));
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const q = (a, p) => {
  const s = [...a].sort((x, y) => x - y);
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo);
};
const iqrPct = (a) => (100 * (q(a, 0.75) - q(a, 0.25))) / median(a);
const corr = (x, y) => {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
};
const rank = (a) => {
  const idx = a.map((v, i) => [v, i]).sort((p, r) => p[0] - r[0]);
  const r = new Array(a.length);
  idx.forEach(([, i], k) => { r[i] = k; });
  return r;
};
const spearman = (x, y) => corr(rank(x), rank(y));

const runs = [];
for (const d of dirs) {
  const grid = path.basename(d);
  const night = grid.replace(/-g\d+$/, '');
  const names = fs.readdirSync(d).filter((n) => /^[a-z0-9-]+_s\d+_v\d+_r\d+$/.test(n));
  const inGrid = [];
  for (const n of names) {
    const m = n.match(/^([a-z0-9-]+)_s(\d+)_v(\d+)_r(\d+)$/);
    const dir = path.join(d, n);
    if (!fs.existsSync(path.join(dir, 'meta.json')) || !fs.existsSync(path.join(dir, 'summary.json'))) continue;
    const meta = readJson(path.join(dir, 'meta.json'));
    const sum = readJson(path.join(dir, 'summary.json'));
    const op = fs.existsSync(path.join(dir, 'opmon.json')) ? readJson(path.join(dir, 'opmon.json')) : null;
    const r = {
      night, grid, config: m[1], size: +m[2], vus: +m[3], rep: +m[4],
      started: Date.parse(meta.started), rps: sum.rps_measured, p50: sum.p50,
      stages: op && op.stages ? Object.fromEntries(Object.entries(op.stages).map(([k, v]) => [k, v.mean])) : null,
    };
    inGrid.push(r);
  }
  const t0 = Math.min(...inGrid.map((r) => r.started));
  const t1 = Math.max(...inGrid.map((r) => r.started));
  inGrid.forEach((r) => { r.pos = (r.started - t0) / (t1 - t0); });
  runs.push(...inGrid);
}

const out = [];
const configs = ['direct', 'full', 'nobody', 'reuse', 'full-2p', 'synctsa'];
for (const vus of [4, 16, 32]) {
  for (const config of configs) {
    const pts = runs.filter((r) => r.config === config && r.size === 10240 && r.vus === vus);
    if (pts.length < 6) continue;
    const rps = pts.map((r) => r.rps);
    const byGrid = {};
    pts.forEach((r) => { (byGrid[r.grid] ||= []).push(r.rps); });
    const gridMeds = Object.values(byGrid).map(median);
    const withinIqr = median(Object.values(byGrid).filter((a) => a.length >= 3).map(iqrPct));
    const byNight = {};
    pts.forEach((r) => { (byNight[r.night] ||= []).push(r.rps); });
    out.push({
      config, vus, n: pts.length,
      median_rps: +median(rps).toFixed(1),
      min_rps: +Math.min(...rps).toFixed(1),
      max_rps: +Math.max(...rps).toFixed(1),
      iqr_all_pct: +iqrPct(rps).toFixed(1),
      iqr_within_grid_pct: +withinIqr.toFixed(1),
      iqr_of_grid_medians_pct: +iqrPct(gridMeds).toFixed(1),
      night_medians: Object.entries(byNight).map(([k, a]) => `${k.slice(-16)}:${median(a).toFixed(0)}`).join(' '),
      rho_pos: +spearman(pts.map((r) => r.pos), rps).toFixed(2),
      rho_rep: +spearman(pts.map((r) => r.rep), rps).toFixed(2),
    });
  }
}
console.log('# throughput spread, 10 KB');
console.table(out);

const staged = runs.filter((r) => r.stages && r.stages.net_req !== undefined && r.size === 10240 && r.vus >= 16 && ['full', 'nobody', 'reuse'].includes(r.config));
if (staged.length >= 6) {
  const keys = ['c_req', 'net_req', 'p_req', 'p_resp', 'c_resp'];
  const rows = [];
  for (const vus of [16, 32]) {
    const pts = staged.filter((r) => r.vus === vus);
    if (pts.length < 6) continue;
    const s = [...pts].sort((a, b) => a.rps - b.rps);
    const k = Math.max(3, Math.floor(s.length / 3));
    const slow = s.slice(0, k);
    const fast = s.slice(-k);
    const m = (arr, key) => median(arr.map((r) => r.stages[key]));
    const row = { vus, n: pts.length, slow_rps: +median(slow.map((r) => r.rps)).toFixed(0), fast_rps: +median(fast.map((r) => r.rps)).toFixed(0) };
    for (const key of keys) row[`${key} slow/fast`] = `${m(slow, key).toFixed(1)}/${m(fast, key).toFixed(1)}`;
    for (const key of keys) row[`rho ${key}`] = +spearman(pts.map((r) => r.stages[key]), pts.map((r) => r.rps)).toFixed(2);
    rows.push(row);
  }
  console.log('# stages (mean ms) of the slowest and fastest third of runs, full/nobody/reuse, runs with both sides of op-monitoring');
  console.table(rows);
}
