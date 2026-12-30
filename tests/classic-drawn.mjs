// Football Classic skill moves as a thumb draws them (v386): 700 drawings of each at any size, speed and slant, the corners
// rounded, the lines shaky, a circle anything from three quarters of one to one and a quarter, a V open or sharp, (v389) a circle
// twice round, a stroke with a loop in it -- read as the move meant, whichever way he's going; then real circles and Vs drawn on SKILL on a phone's screen as he runs, each one
// begun. See tests/README.md.
import { reporter, STAR } from './_harness.mjs';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (a, b) => { if(src.split(a).length !== 2) throw new Error('instrumenting: anchor not found once: ' + a.slice(0, 60)); src = src.replace(a, b); };
patch('  const LAB_TITLE=', '  window.__K=c=>eval(c);\n  const LAB_TITLE=');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick) return {ix:window.__stick.x, iy:window.__stick.y};\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-drawn-')), 'classic.html'); writeFileSync(copy, src);
const rep = reporter(), { ok, info } = rep;
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); await ctx.addInitScript(STAR);
const page = await ctx.newPage(); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await page.goto('file://' + copy); await page.waitForTimeout(400);
await page.tap('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.tap('#exhGo'); await page.waitForTimeout(900);

// --- read: [u along his way, v across], a hand's drawing of each -> what the game takes it for (%) ---------------------
const read = rot => page.evaluate(({ n: N, rot }) => { window.__rot = rot; const K = window.__K, p = K('controlled'), readSkill = K('readSkill'), skillFor = K('skillFor'), proj = K('proj'); let sd = 12345; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.0, U = (a, b) => a + (b - a) * rnd();
  p.x = K('FW') / 2; p.y = K('YC'); p.stars = 5; p.sprint = false; const seg = (P, n, x, y) => { const [a, b] = P[P.length - 1]; for(let i = 1; i <= n; i++) P.push([a + (x - a) * i / n, b + (y - b) * i / n]); return P; };
  // [u along his way, v across], unit size about 1; a hand's: leaned, stretched, corners rounded, uneven
  const arc = (from, turn, ax, ay) => { const P = []; for(let i = 0; i <= 60; i++){ const t = from + turn * i / 60, k = 1 + 0.18 * i / 60 * window.__sp; P.push([0.5 * ax * k * Math.cos(t), 0.5 * ay * k * Math.sin(t)]); } return P; };
  const S = { dspin(){ window.__sp = U(-1, 1.6); const d = (rnd() < 0.5 ? 1 : -1) * U(590, 780) * Math.PI / 180, h = U(0, 6.28), ay = U(0.7, 1.1), P = []; for(let i = 0; i <= 90; i++){ const t = h + d * i / 90, k = 1 + 0.18 * i / 90 * window.__sp; P.push([0.5 * k * Math.cos(t), 0.5 * ay * k * Math.sin(t)]); } return P; },   // (v389: about twice round)
    hocus(){ const s = rnd() < 0.5 ? 1 : -1, r = U(0.16, 0.3), q = U(0.7, 1.15), P = [[-U(0.3, 0.6), 0]]; seg(P, 16, 0, 0); for(let i = 1; i <= 28; i++){ const a = 2 * Math.PI * i / 28; P.push([r * q * Math.sin(a) + 0.4 * r * i / 28, s * r * (1 - Math.cos(a))]); } const [x] = P[P.length - 1]; return seg(P, 16, x + U(0.3, 0.6), g() * 0.05); },   // (v389: a stroke ahead with a loop in it)
    circle(){ window.__sp = U(-1, 1); return arc(U(0, 6.28), (rnd() < 0.5 ? 1 : -1) * U(270, 450) * Math.PI / 180, 1, U(0.6, 1.1)); },
    vdrag(){ const s = rnd() < 0.5 ? 1 : -1, a1 = U(5, 45) * Math.PI / 180, a2 = U(12, 58) * Math.PI / 180, l1 = U(0.7, 1), l2 = U(0.6, 1.1); const P = [[0, 0]]; seg(P, 24, -l1 * Math.cos(a1), -s * l1 * Math.sin(a1)); const [x, y] = P[P.length - 1]; return seg(P, 24, x + l2 * Math.cos(a2), y - s * l2 * Math.sin(a2)); },
    dragturn(){ const s = rnd() < 0.5 ? 1 : -1, le = g() * 10 * Math.PI / 180, co = (90 + g() * 9) * Math.PI / 180, l1 = U(0.7, 1), l2 = U(0.6, 1); const P = [[0, 0]]; seg(P, 24, -l1 * Math.cos(le), l1 * Math.sin(le)); const [x, y] = P[P.length - 1], h = Math.atan2(y, x) - s * co; return seg(P, 24, x + l2 * Math.cos(h), y + l2 * Math.sin(h)); },
    croq(){ const s = rnd() < 0.5 ? 1 : -1, l1 = U(0.6, 1), l2 = U(0.6, 1), a = g() * 12 * Math.PI / 180, b = g() * 14 * Math.PI / 180; const P = [[0, 0]]; seg(P, 24, l1 * Math.sin(a), s * l1 * Math.cos(a)); const [x, y] = P[P.length - 1]; return seg(P, 24, x + l2 * Math.cos(b), y + l2 * Math.sin(b)); },
    elastico(){ const s = rnd() < 0.5 ? 1 : -1, P = []; const h = U(0.16, 0.32); for(let i = 0; i <= 60; i++){ const t = i / 60; P.push([-0.5 + t, s * h * Math.sin(2 * Math.PI * t)]); } return P; },
    knock(){ const a = U(-60, 60) * Math.PI / 180; const P = [[0, 0]], c = g() * 0.05; for(let i = 1; i <= 24; i++){ const t = i / 24; P.push([t * Math.cos(a) - c * Math.sin(Math.PI * t) * Math.sin(a), t * Math.sin(a) + c * Math.sin(Math.PI * t) * Math.cos(a)]); } return P; },
    dragback(){ const a = Math.PI + U(-55, 55) * Math.PI / 180; const P = [[0, 0]], c = g() * 0.05; for(let i = 1; i <= 24; i++){ const t = i / 24; P.push([t * Math.cos(a) - c * Math.sin(Math.PI * t) * Math.sin(a), t * Math.sin(a) + c * Math.sin(Math.PI * t) * Math.cos(a)]); } return P; } };
  const hand = P => { const n = P.length, r = Math.round(U(1, 5)), Q = P.map((q, i) => { let x = 0, y = 0, w = 0; for(let j = -r; j <= r; j++){ const k = P[Math.max(0, Math.min(n - 1, i + j))]; x += k[0]; y += k[1]; w++; } return [x / w, y / w]; });   // (corners rounded)
    const size = U(45, 120), rot = g() * +(window.__rot || 9) * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), T = U(0.14, 0.42), m = Math.max(5, Math.round(T * 60)), out = []; let L = [0]; for(let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    for(let i = 0; i <= m; i++){ const t = i / m, e = 0.35 * t + 0.65 * t * t * (3 - 2 * t), l = e * L[n - 1]; let k = 1; while(k < n - 1 && L[k] < l) k++; const f = (l - L[k - 1]) / ((L[k] - L[k - 1]) || 1), x = Q[k - 1][0] + (Q[k][0] - Q[k - 1][0]) * f, y = Q[k - 1][1] + (Q[k][1] - Q[k - 1][1]) * f; out.push([size * (x * c - y * s) + g() * (window.__rot > 9 ? 1.5 : 0.7), size * (x * s + y * c) + g() * 0.7]); } return out; };
  const res = {}, bad = {}; for(const name in S){ const C = {}; for(let i = 0; i < N; i++){ const a = rnd() * 6.283, f = { x: Math.cos(a), y: Math.sin(a) }; p.vx = f.x * 150; p.vy = f.y * 150; p.facing = f; const A = proj(p.x, p.y), B = proj(p.x + f.x * 20, p.y + f.y * 20), l = Math.hypot(B.x - A.x, B.y - A.y), F = { x: (B.x - A.x) / l, y: (B.y - A.y) / l };
      const H = hand(S[name]()), pts = H.map(([u, v]) => ({ x: 500 + F.x * u - F.y * v, y: 400 + F.y * u + F.x * v })), G = readSkill(pts), m = G && skillFor(p, G), k = m ? m.kind : G ? '(' + G.kind + ')' : 'nothing'; C[k] = (C[k] || 0) + 1; }
    const want = name === 'circle' ? 'spin' : name; res[name] = { right: Math.round(100 * (C[want] || 0) / N), rest: Object.entries(C).filter(e => e[0] !== want).sort((x, y) => y[1] - x[1]).slice(0, 5).map(e => e[0] + ' ' + (100 * e[1] / N).toFixed(1) + '%').join(', ') }; }
  return res; }, { n: +(process.env.N || 700), rot });
const say = o => Object.entries(o).map(([k, r]) => k + ' ' + r.right + '%' + (r.rest ? ' (' + r.rest + ')' : '')).join(' | ');
for(const [rot, name, lo] of [[9, 'as meant', { circle: 98, dspin: 95, hocus: 93, vdrag: 85, dragturn: 95, croq: 95, elastico: 94, knock: 98, dragback: 98 }], [16, 'more slanted and shakier', { circle: 97, dspin: 94, hocus: 90, vdrag: 82, dragturn: 92, croq: 92, elastico: 93, knock: 97, dragback: 97 }]]){
  const o = await read(rot); ok(Object.entries(lo).every(([k, v]) => o[k].right >= v), 'drawn quickly, ' + name + ': ' + say(o)); }

// --- drawn: on SKILL, on a phone, as he runs with it -----------------------------------------------------------------
const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
const box = await page.evaluate(() => { const r = document.getElementById('skillBtn').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
await page.evaluate(() => { const K = window.__K, P = K('players'), ks = K('keepers'); window.__park = setInterval(() => { const c = K('controlled'); K('restartT=0; restartInfo=null; offsideT=0; scoredT=0; kickT=0; breakT=0; gkHold=null; matchClock=10; matchOver=false;');
  for(const q of P) if(q !== c){ q.x = K('FW') * 0.5 - 700 * (window.__dir || 1); q.y = 40 + (q.num || 1) * 12; q.vx = q.vy = 0; q.noTouchT = 1; } }, 8); });
const go = async (pts, dir) => { await page.evaluate(dir => { const K = window.__K, c = K('controlled'), B = K('ball'); window.__dir = dir; window.__got = null; K('skill=null; skillCd=0; skillG=null; lastGrade=""'); c.stars = 5; c.state = 'normal'; c.noTouchT = 0; c.stamina = c.staminaCap = 1; c.sprint = false; c.x = K('FW') / 2; c.y = K('YC'); c.vx = dir * 140; c.vy = 0; c.facing = { x: dir, y: 0 }; B.ownedBy = null; B.dribbler = null; B.popBy = null; B.z = 0; B.vz = 0; B.lastTouch = 'G'; K('own')(c, 20); window.__stick = { x: dir, y: 0 }; }, dir);
  await page.waitForTimeout(120); await touch('touchStart', box.x + pts[0][0], box.y + pts[0][1]); for(const [x, y] of pts.slice(1)){ await touch('touchMove', box.x + x, box.y + y); await page.waitForTimeout(12); } await touch('touchEnd');
  return page.evaluate(() => { const s = window.__K('skill'); return s ? s.kind : window.__K('lastGrade') || 'nothing'; }); };
const line = (P, n = 7) => { const o = [P[0]]; for(let i = 1; i < P.length; i++) for(let j = 1; j <= n; j++) o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / n]); return o; };
const arc = (r, deg, from, sq = 1) => Array.from({ length: 17 }, (_, i) => { const a = (from + deg * i / 16) * Math.PI / 180; return [r * (Math.cos(a) - Math.cos(from * Math.PI / 180)), sq * r * (Math.sin(a) - Math.sin(from * Math.PI / 180))]; });   // (begun on the button)
const got = { spin: [], vdrag: [], heel: [] };
for(const dir of [1, -1]){ for(const a of [arc(24, 280, 0), arc(30, -300, 90, 0.7), arc(18, 390, 200), arc(34, 230, -90)]) got.spin.push(await go(a, dir));
  for(const v of [[[0, 0], [-40, -14], [4, -40]], [[0, 0], [-36, 6], [8, 30]], [[10, 0], [-34, 0], [12, -18]], [[18, 22], [-30, 0], [20, -26]]]) got.vdrag.push(await go(line(v.map(([x, y]) => [x * dir, y])), dir));
  for(const v of [[[10, 0], [-34, 0], [12, -4]], [[0, 0], [-40, 4], [30, 2]]]) got.heel.push(await go(line(v.map(([x, y]) => [x * dir, y])), dir)); }
info('drawn on SKILL: ' + JSON.stringify(got));
ok(got.spin.every(k => k === 'spin') && got.vdrag.every(k => k === 'vdrag'), 'on a phone, running either way: ' + got.spin.length + ' circles drawn on SKILL (open, flat, round and a bit, two thirds of one) are ' + got.spin.length + ' roulettes, ' + got.vdrag.length + ' Vs (open, sharp, straight back and out) ' + got.vdrag.length + ' V drags');
ok(got.heel.every(k => k === 'heel'), 'straight back and ahead again, drawn on SKILL, is a heel to heel for a man with the stars: ' + got.heel.join(' ') + ' (v387)');
await browser.close();
process.exitCode = rep.finish();
