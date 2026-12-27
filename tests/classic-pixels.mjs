// FOOTBALL CLASSIC, TRUE TO THE PIXEL (v381): the match is drawn in the screen's own dots, and a dot of the art -- the
// grass's, a goal's, a man's, the ball's -- is the same whole number of them everywhere, near and far, on any screen; so is
// a dot of the far stand. Before, the game was drawn 540 rows high and stretched to the screen, each man to a size of his
// own by where he stood: some dots came out two of the screen's across and the next three. Read off the picture itself,
// on five screens. The men in the menus keep to the same rule.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={cam:v=>{ camX=v; }, draw:()=>draw(), proj, HORIZON, FW, FH, YC, W:()=>W, ball:()=>ball, players:()=>players, keepers:()=>keepers, stop:()=>{ paused=true; restartT=0; restartInfo=null; scoredT=0; gkHold=null; }};\n  const LAB_TITLE=');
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
    away(); T.cam(T.FW / 2); let P = grab(); const y0 = Math.ceil((T.HORIZON + 12) * K / D) * D;
    out.ground = uneven(P, D, 0, y0, W, H);
    out.edge = (() => { const y = Math.floor(T.proj(0, T.FH).y * K / D) * D; let best = 0; for(let q = y - 3 * D; q <= y + 3 * D; q += D){ if(q < 0 || q >= H) continue; let n = 0; for(let x = 0; x < W; x++){ const v = P[q * W + x]; if((v & 255) === 0xf4 && (v >>> 8 & 255) === 0xfb) n++; } best = Math.max(best, n); } return [best, W]; })();   // (the near touchline, from one side of the screen to the other)
    // THE FAR STAND: its supporters' dots, half of its own, square too, wherever the camera has it (above the boards: grass shows
    // between two of those). On a screen where half a dot of its isn't whole they're blended, every one alike: 1 here
    const top = Math.round(40 * K), sq = B % 1 ? 1 : B; out.stand = []; for(const cam of [T.FW / 2, T.FW / 2 + 131, T.FW / 2 - 77]){ T.cam(cam); P = grab(); let best = null; for(let oy = 0; oy < sq; oy++) for(let ox = 0; ox < sq; ox++){ const q = uneven(P, sq, ox, top + oy, W, Math.round(62 * K)); if(!best || q[0] < best[0]) best = q; } out.stand.push(best); }
    T.cam(T.FW - 200); P = grab(); out.goal = uneven(P, D, 0, y0, W, H);
    // A MAN, near and far, and THE BALL in the air: what changes on the picture when he's put there, in squares of D from its
    // own corner (his top 16 rows, under his stamina bar: that and his shadow are see-through)
    T.cam(T.FW / 2);
    const thing = (bar, rows, put) => { away(); const A = grab(); put(); const N = grab(); let x0 = W, y0 = H, x1 = -1, y1 = -1; const d = new Uint8Array(W * H); for(let i = 0; i < d.length; i++) if(A[i] !== N[i]){ d[i] = 1; const y = i / W | 0; if(y < y0) y0 = y; if(y > y1) y1 = y; }
      const any = y => { for(let x = 0; x < W; x++) if(d[y * W + x]) return true; return false; }; if(bar){ while(any(y0)) y0++; while(!any(y0)) y0++; }
      for(let y = y0; y < y0 + rows * D; y++) for(let x = 0; x < W; x++) if(d[y * W + x]){ if(x < x0) x0 = x; if(x > x1) x1 = x; } return { N, d, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };
    const squares = (t, rows) => { let bad = 0, n = 0, key = ''; for(let j = 0; j < rows; j++){ for(let i = 0; i * D < t.w; i++){ let on = 0, same = true; const c0 = t.N[(t.y0 + j * D) * W + t.x0 + i * D]; for(let v = 0; v < D; v++) for(let u = 0; u < D; u++){ const q = (t.y0 + j * D + v) * W + t.x0 + i * D + u; on += t.d[q]; if(t.N[q] !== c0) same = false; } if(on === 0){ key += '.'; continue; } n++; key += '#'; if(on !== D * D && on < D * D * 0.5 || !same) bad++; } key += '/'; } return { bad, n, key }; };
    out.men = [90, 700, 1450].map(y => { const t = thing(true, 16, () => { me.x = T.FW / 2 + 3; me.y = y; me.facing = { x: 0, y: 1 }; me.stamina = 1; }); const s = squares(t, 16); return { bad: s.bad, n: s.n, wide: t.w / D, key: s.key }; });
    out.ball = [120, 1400].map(y => { const t = thing(false, 9, () => { b.x = T.FW / 2 + 60; b.y = y; b.z = 120; }); const s = squares(t, 9); return { bad: s.bad, n: s.n, key: s.key.split('/').slice(0, 9).map(q => q.replace(/^\.+|\.+$/g, '').length).join('') }; });
    // the menus' men: about 1.5, 2 and 3 px to a dot, each a whole number of the screen's
    const cs = getComputedStyle(document.documentElement); out.menu = ['--d1_4286', '--d1_6667', '--d2', '--d3'].map(k => +(parseFloat(cs.getPropertyValue(k)) * devicePixelRatio).toFixed(3));
    return out; });
  await c.close(); return Object.assign(r, { errs, name: w + ' x ' + h + ' at ' + dpr }); };
const R = []; for(let i = 0; i < SCREENS.length; i += 3) R.push(...await Promise.all(SCREENS.slice(i, i + 3).map(run)));
for(const r of R){
  info(r.name + ': ' + JSON.stringify(Object.assign({}, r, { men: r.men.map(m => [m.bad, m.n, m.wide]), errs: r.errs.length })));
  const t = r.name + ': ';
  ok(!r.errs.length && r.canvas.every((v, i) => Math.abs(v - r.shown[i]) < 0.05), t + 'the canvas is the screen\'s own dots, one to one (' + r.canvas.join(' x ') + ')' + (r.errs[0] ? ' -- ' + r.errs[0] : ''));
  ok(r.ground[0] === 0 && r.goal[0] === 0 && r.ground[1] > 5000, t + 'the grass, the lines and the goal in squares of ' + r.D + ', every one of them (' + r.ground[1] + ' looked at' + (r.ground[0] + r.goal[0] ? ', ' + (r.ground[0] + r.goal[0]) + ' uneven' : '') + ')');
  ok(r.edge[0] === r.edge[1], t + 'the near touchline runs the whole way across (' + r.edge.join(' of ') + ')');
  ok(r.stand.every(s => s[0] === 0 && s[1] > 500), t + 'the far stand\'s supporters in squares of ' + (r.B % 1 ? 1 : r.B) + ', wherever the camera is (' + r.stand.map(s => s[0]).join(', ') + ' uneven)');
  ok(r.men.every(m => m.bad === 0 && m.n > 100) && new Set(r.men.map(m => m.key)).size === 1, t + 'a man is squares of ' + r.D + ' too, and the same man at the far side, the middle and the near side (' + r.men.map(m => m.bad + ' of ' + m.n).join(', ') + ' uneven)');
  ok(r.ball.every(m => m.bad === 0 && m.n >= 49) && r.ball[0].key === r.ball[1].key, t + 'the ball as well (' + r.ball.map(m => m.key).join(', ') + ' squares to a row)');
}
const fine = R.filter(r => !/ at 1$/.test(r.name));
ok(fine.every(r => r.menu.every(v => Math.abs(v - Math.round(v)) < 0.02)), 'the men in the menus: a dot of theirs is a whole number of the screen\'s on every phone (' + fine.map(r => r.menu.join(' ')).join('; ') + ')');

process.exitCode = rep.finish();
await browser.close();
