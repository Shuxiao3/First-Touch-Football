// FOOTBALL CLASSIC, TRUE TO THE PIXEL (v381): the match is drawn in the screen's own dots, and a dot of the art -- the
// grass's, a line's, a goal's -- is the same whole number of them everywhere, on any screen; so is a dot of the far stand.
// Before, the game was drawn 540 rows high and stretched to the screen: some dots came out two of the screen's across and
// the next three. The men and the ball (v382) are a little smaller the further off they are, evenly, with no step in it,
// and still every dot of one is as wide as the next. Read off the picture itself, on five screens. The stands behind the
// goals (v390) are in the grass's dots, the corners' bends too (v395), their supporters sized as the men are. The men in the menus keep to whole dots.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={cam:v=>{ camX=v; }, draw:()=>draw(), proj, pxMan, upAt, ART_K, far:()=>HORIZON, upFar:FAR_SCALE+(NEAR_SCALE-FAR_SCALE)/VIEW_D*-82, get SIDE(){ return PITCH_ART_META.side; }, MAN_FAR, MAN_NEAR, GOAL_H, HORIZON, FW, FH, YC, W:()=>W, ball:()=>ball, players:()=>players, keepers:()=>keepers, stop:()=>{ paused=true; restartT=0; restartInfo=null; scoredT=0; gkHold=null; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-pixels-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page: first, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await first.close();
const SCREENS = [[932, 430, 3], [667, 375, 2], [800, 360, 2], [914, 411, 2.625], [1440, 900, 1]];
const { STAR } = await import('./_harness.mjs');

const run = async ([w, h, dpr]) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: dpr > 1, isMobile: dpr > 1 }), page = await c.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message)); await page.addInitScript(STAR); await page.goto('file://' + copy); await page.waitForTimeout(700); page.setDefaultTimeout(8000);
  await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const T = window.__T, cv = document.getElementById('c'), g = cv.getContext('2d'), D = PITCH.dot, B = PITCH.standDot / 2, K = cv.height / 540, b = T.ball(); T.stop();
    const box = cv.getBoundingClientRect(), out = { D, B, canvas: [cv.width, cv.height], shown: [box.width * devicePixelRatio, box.height * devicePixelRatio].map(v => +v.toFixed(2)) };
    const men = T.players().concat(T.keepers()), me = T.players().find(p => p.team !== T.players()[0].team) || T.players()[0];
    const away = () => { for(const p of men){ p.x = -4000; p.y = 800; p.vx = p.vy = 0; } b.ownedBy = null; b.dribbler = null; b.x = -4000; b.y = 800; b.z = 0; b.vx = b.vy = b.vz = 0; };
    const grab = () => { T.draw(); return new Uint32Array(g.getImageData(0, 0, cv.width, cv.height).data.buffer); }, W = cv.width, H = cv.height;
    // how many of the squares of n dots, from (ox, oy) on, aren't one colour through and through
    const uneven = (P, n, ox, oy, x1, y1) => { let bad = 0, all = 0; for(let y = oy; y + n <= y1; y += n) for(let x = ox; x + n <= x1; x += n){ all++; const c = P[y * W + x]; let same = true; for(let v = 0; v < n && same; v++) for(let u = 0; u < n; u++) if(P[(y + v) * W + x + u] !== c){ same = false; break; } if(!same) bad++; } return [bad, all]; };
    // THE GROUND, ITS LINES AND A GOAL: nobody on the pitch, the camera at the middle, then at a goal
    away(); T.cam(T.FW / 2); let P = grab(); const y0 = Math.ceil((T.far() + 12) * K / D) * D;
    const ends = Object.values(PITCH.cfg.ends || {}), on = ends.map(E => E.on); for(const E of ends) E.on = [];   // (v390: the supporters behind the goals, sized as the men are: looked at below)
    P = grab(); out.ground = uneven(P, D, 0, y0, W, H);
    out.edge = (() => { const y = Math.floor(T.proj(0, T.FH).y * K / D) * D; let best = 0; for(let q = y - 3 * D; q <= y + 3 * D; q += D){ if(q < 0 || q >= H) continue; let n = 0; for(let x = 0; x < W; x++){ const v = P[q * W + x]; if((v & 255) === 0xf4 && (v >>> 8 & 255) === 0xfb) n++; } best = Math.max(best, n); } return [best, W]; })();   // (the near touchline, from one side of the screen to the other)
    // THE FAR STAND: its supporters' dots, half of its own, square too, wherever the camera has it (above the boards: grass shows
    // between two of those). On a screen where half a dot of its isn't whole they're blended, every one alike: 1 here
    const top = Math.round(40 * K), sq = B % 1 ? 1 : B; out.stand = []; for(const cam of [T.FW / 2, T.FW / 2 + 131, T.FW / 2 - 77]){ T.cam(cam); P = grab(); let best = null; const mid = T.W() / 2, z = T.upFar, at = x => (mid + (x - cam) * z) * K, L = Math.max(0, Math.ceil((at(92) + D) / sq) * sq), Rt = Math.min(W, Math.floor(at(T.FW - 92) - D));   // (v395: between the corners' bends, where it's the far stand)
      for(let oy = 0; oy < sq; oy++) for(let ox = 0; ox < sq; ox++){ const q = uneven(P, sq, L + ox, top + oy, Rt, Math.round(62 * K)); if(!best || q[0] < best[0]) best = q; } out.stand.push(best); }
    // (v395) A CORNER'S BEND: its roof and its rows in the grass's dots, right up to the far stand's picture (the trees behind it are in that picture's)
    out.bend = [T.FW / 2 - 560, T.FW / 2 - 700].map(cam => { T.cam(cam); P = grab(); const end = Math.floor((T.W() / 2 + (92 - cam) * T.upFar) * K / D) * D - D; return uneven(P, D, end - Math.round(90 * K / D) * D, Math.round(36 * K / D) * D, end, Math.round(62 * K)); });
    T.cam(T.FW - 200); P = grab(); out.goal = uneven(P, D, 0, y0, W, H); { const was = P; ends.forEach((E, i) => { E.on = on[i]; }); P = grab(); let n = 0; for(let i = y0 * W; i < P.length; i++) if(P[i] !== was[i]) n++; out.behind = n; }
    // A MAN and THE BALL, far off to near: how big each comes out, off what changes on the picture when he's put there (his
    // stamina bar left out), against the size he should have there
    T.cam(T.FW / 2);
    const thing = (bar, put) => { away(); const A = grab(); put(); const N = grab(); let y0 = H, y1 = -1; const row = new Int32Array(H * 2).fill(-1); for(let i = 0; i < A.length; i++) if(A[i] !== N[i]){ const y = i / W | 0, x = i % W; if(y < y0) y0 = y; if(y > y1) y1 = y; if(row[y * 2] < 0) row[y * 2] = x; row[y * 2 + 1] = x; }
      if(bar){ while(row[y0 * 2] >= 0) y0++; while(row[y0 * 2] < 0) y0++; } return { h: y1 - y0 + 1, w: (() => { let a = W, z = -1; for(let y = y0; y <= y1; y++) if(row[y * 2] >= 0){ a = Math.min(a, row[y * 2]); z = Math.max(z, row[y * 2 + 1]); } return z - a + 1; })() }; };
    const k = y => T.upAt(y) * T.ART_K * K, depths = [90, 350, 600, 850, 1100, 1350, 1560];
    out.men = depths.map(y => { const t = thing(true, () => { me.x = T.FW / 2 + 3; me.y = y; me.facing = { x: 0, y: 1 }; me.stamina = 1; }); return [t.w / k(y), t.h / k(y), t.h]; });
    out.ball = depths.map(y => { const t = thing(false, () => { b.x = T.FW / 2 + 60; b.y = y; b.z = 0; }); return [t.w / k(y), t.w]; });
    out.lean = [T.upAt(0) * T.ART_K, T.upAt(T.FH) * T.ART_K];
    // HIS DOTS: a strip of dots, black and white by turns, put on at the size he'd be at each depth: how wide each black one is
    const strip = document.createElement('canvas'); strip.width = 32; strip.height = 4; { const q = strip.getContext('2d'); for(let i = 0; i < 32; i++){ q.fillStyle = i % 2 ? '#000' : '#fff'; q.fillRect(i, 0, 1, 4); } }
    out.dots = [0, ...depths, T.FH].map(y => { const z = k(y), X = 100 - 0.37 * z; T.pxMan(strip, 0, 0, 32, 4, X, 200, z); const L = g.getImageData(0, 200 + Math.floor(2 * z), 400, 1).data, wide = [];
      for(let i = 3; i < 30; i += 2){ let n = 0; for(let x = Math.floor(X + (i - 0.5) * z); x < X + (i + 1.5) * z; x++){ const part = Math.min(x + 1, X + (i + 1.5) * z) - Math.max(x, X + (i - 0.5) * z); n += part * (255 - L[x * 4]) / 255; } wide.push(n); } return [z, Math.min(...wide), Math.max(...wide)]; });
    // THE SUPPORTERS BEHIND A GOAL: the same strip for theirs, back to front: how wide each black dot of it is
    { const [N, fw, fh] = T.SIDE, sd = document.createElement('canvas'); sd.width = N * fw; sd.height = fh; const q = sd.getContext('2d'); for(let i = 0; i < N * fw; i++){ q.fillStyle = (i % fw) % 2 ? '#000' : '#fff'; q.fillRect(i, 0, 1, fh); }
      const kept = PITCH.cfg.side; PITCH.cfg.side = sd; PITCH.resize(); out.fans = [0, 2, 4, 6, 8, 10, 12, 13].map(i => { const S = PITCH.fanSheet(-1, i), L = S.c.getContext('2d').getImageData(0, Math.floor(S.ch / 2), S.cw, 1).data, z = B * T.upAt(i / 13 * (T.FH + 240) - 160) / T.upAt(-60), wide = [];
        for(let d = 1; d < fw - 1; d += 2){ let n = 0; for(let x = Math.floor((d - 0.5) * z); x < (d + 1.5) * z; x++){ const part = Math.min(x + 1, (d + 1.5) * z) - Math.max(x, (d - 0.5) * z); n += part * (255 - L[x * 4]) / 255; } wide.push(n); } return [z, Math.min(...wide), Math.max(...wide)]; });
      PITCH.cfg.side = kept; PITCH.resize(); }
    // the menus' men: about 1.5, 2 and 3 px to a dot, each a whole number of the screen's
    const cs = getComputedStyle(document.documentElement); out.menu = ['--d1_4286', '--d1_6667', '--d2', '--d3'].map(k => +(parseFloat(cs.getPropertyValue(k)) * devicePixelRatio).toFixed(3));
    return out; });
  await c.close(); return Object.assign(r, { errs, name: w + ' x ' + h + ' at ' + dpr }); };
const R = []; for(let i = 0; i < SCREENS.length; i += 3) R.push(...await Promise.all(SCREENS.slice(i, i + 3).map(run)));
for(const r of R){
  info(r.name + ': ' + JSON.stringify(Object.assign({}, r, { men: r.men.map(m => m.map(v => +v.toFixed(1))), ball: r.ball.map(m => m.map(v => +v.toFixed(1))), dots: r.dots.map(m => m.map(v => +v.toFixed(2))), errs: r.errs.length })));
  const t = r.name + ': ';
  ok(!r.errs.length && r.canvas.every((v, i) => Math.abs(v - r.shown[i]) < 0.05), t + 'the canvas is the screen\'s own dots, one to one (' + r.canvas.join(' x ') + ')' + (r.errs[0] ? ' -- ' + r.errs[0] : ''));
  ok(r.ground[0] === 0 && r.goal[0] === 0 && r.ground[1] > 5000, t + 'the grass, the lines, the goal and the stand behind it in squares of ' + r.D + ', every one of them (' + r.ground[1] + ' looked at' + (r.ground[0] + r.goal[0] ? ', ' + (r.ground[0] + r.goal[0]) + ' uneven' : '') + ')');
  ok(r.edge[0] === r.edge[1], t + 'the near touchline runs the whole way across (' + r.edge.join(' of ') + ')');
  ok(r.stand.every(s => s[0] === 0 && s[1] > 500), t + 'the far stand\'s supporters in squares of ' + (r.B % 1 ? 1 : r.B) + ', wherever the camera is (' + r.stand.map(s => s[0]).join(', ') + ' uneven)');
  ok(r.bend.every(s => s[0] === 0 && s[1] > 500), t + 'a filled corner\'s bend in the grass\'s own squares of ' + r.D + ' (' + r.bend.map(s => s[0] + ' of ' + s[1]).join(', ') + ' uneven)');
  ok(r.behind > 2000 && r.fans.every((d, i) => d[2] - d[1] < (d[0] < 1.5 ? 0.5 : 0.4) && Math.abs((d[1] + d[2]) / 2 - d[0]) < 0.25 && (!i || d[0] > r.fans[i - 1][0])), t + 'the supporters behind a goal a little bigger the nearer they are, and every dot of one as wide as the next (' + r.fans.map(d => d[1].toFixed(2) + ' to ' + d[2].toFixed(2)).join('; ') + '; ' + r.behind + ' dots of the picture are theirs)');
  const like = (L, i, d) => L.every(m => Math.abs(m[i] - L[0][i]) < d), up = (L, i) => L.every((m, j) => !j || m[i] >= L[j - 1][i]);
  ok(like(r.men, 0, 1.3) && like(r.men, 1, 1.3) && up(r.men, 2) && r.men[6][2] > r.men[0][2] * 1.2 && r.men[6][2] < r.men[0][2] * 1.5, t + 'a man grows evenly from the far side to the near one, and only a little (' + r.men.map(m => m[2]).join(', ') + ' dots of the screen high)');
  ok(like(r.ball, 0, 1.2) && up(r.ball, 1) && r.ball[6][1] > r.ball[0][1], t + 'the ball with him (' + r.ball.map(m => m[1]).join(', ') + ' across)');
  ok(r.dots.every(d => d[2] - d[1] < 0.4 && Math.abs((d[1] + d[2]) / 2 - d[0]) < 0.25), t + 'and at every size his dots are all as wide as each other (' + r.dots.map(d => d[1].toFixed(2) + ' to ' + d[2].toFixed(2)).join('; ') + ')');
}
const fine = R.filter(r => !/ at 1$/.test(r.name));
ok(fine.every(r => r.menu.every(v => Math.abs(v - Math.round(v)) < 0.02)), 'the men in the menus: a dot of theirs is a whole number of the screen\'s on every phone (' + fine.map(r => r.menu.join(' ')).join('; ') + ')');

process.exitCode = rep.finish();
await browser.close();
