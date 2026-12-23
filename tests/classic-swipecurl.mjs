// FOOTBALL CLASSIC, A SWIPE SHOT GOES WHERE THE SWIPE SETS OFF (v374): lined up with a post on the screen and flicked, it's
// at that post, from the middle and from either side of the pitch; hooked or bowed on the way to curl it, still at that
// post, and the bend only curls it: struck outside the post, back in to it. (Before, it went for where the swipe ended: set
// off at one post and hooked 45 degrees, it was a shot at the other.) A straight one well past the near post still goes
// wide; one bent back in from there is at the post. On a copy of the game that lets the test set the scene and read a swipe.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const A = '  const LAB_TITLE='; if(src.split(A).length !== 2) throw new Error('instrumenting: anchor not found once');
src = src.replace(A, '  window.__T={players:()=>players,keepers:()=>keepers,ball:()=>ball,setControlled,readSwipe,proj,FW,YC,MK,GOAL_W,H,get W(){return W;},atkOf,freeze:()=>{restartT=0;offsideT=0;scoredT=0;gkHold=null;skill=null;oneTouch=null;ftAim=null;recvAuto=null;}};\n' + A);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-swipecurl-')), 'classic.html'); writeFileSync(copy, src);
const { browser, page, rep } = await open({ url: 'file://' + copy }); const { ok, info } = rep;

// the scene, and a swipe: `len` px, setting off at a point of their goal line (g: posts, -1 the far side's, 1 the near side's)
// as it's drawn from the man, straight for `lead` of the way, then turning by `turn` degrees (+ back in from that post)
const TOOLS = () => { const T = window.__T, c = T.players().find(q => q.team === 'G' && q.role === 'ATT'), b = T.ball(), atk = T.atkOf('G'), gx = atk > 0 ? T.FW : 0; T.setControlled(c);
  window.__put = (d, a) => { T.freeze(); for(const q of T.players()) if(q !== c){ q.x = T.FW / 2 - atk * 300; q.y = 40; q.vx = q.vy = 0; } for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC + 420; k.mode = 'line'; k.diveT = 0; }
    c.x = gx - atk * d * T.MK; c.y = T.YC + a * T.MK; c.vx = c.vy = 0; { const gl = Math.hypot(gx - c.x, (T.YC - c.y) * 0.5) || 1; c.facing = { x: (gx - c.x) / gl, y: (T.YC - c.y) * 0.5 / gl }; } c.state = 'normal'; b.ownedBy = c; b.dribbler = null; b.vx = b.vy = b.vz = b.z = 0; b.shotT = 0; };
  window.__scene = async (d, a, st) => { c.stats = Object.assign({}, c.stats, st || {}); for(let k = 0; k < 70; k++){ window.__put(d, a); await new Promise(r => requestAnimationFrame(r)); } window.__put(d, a); };
  window.__path = (g, lead, turn, len, n = 12, jit = 0, X = 0, Y = 0) => { const o = T.proj(c.x, c.y), p = T.proj(gx, T.YC + g * (T.GOAL_W / 2 - 14)), th = Math.atan2(p.y - o.y, p.x - o.x), F = 120, P = [[X, Y]]; let x = X, y = Y;
    for(let i = 1; i <= F; i++){ const u = i / F, h = th + (u > lead ? -Math.sign(g || 1) * turn / 57.29578 * (u - lead) / (1 - lead) : 0); x += Math.cos(h) * len / F; y += Math.sin(h) * len / F; if(i % (F / n) === 0) P.push([x + (Math.random() - 0.5) * 2 * jit, y + (Math.random() - 0.5) * 2 * jit]); } return P; };
  window.__read = (...q) => { const z = T.readSwipe({ w: T.W, h: T.H, pts: window.__path(...q).map((v, i) => ({ x: v[0], y: v[1], t: i * 8 })) }); return z && { aim: +z.aim.toFixed(2), spin: +z.spin.toFixed(2) }; }; };
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(900); await page.evaluate(TOOLS);

const SPOTS = [[12, 0], [12, 6], [12, -6], [12, 12], [12, -12], [20, 0], [20, 8], [20, -8], [28, 0]], B = [];
for(const [d, a] of SPOTS) B.push(await page.evaluate(async ([d, a]) => { await window.__scene(d, a); const R = (...q) => window.__read(...q), at = g => ({ straight: R(g, 1, 0, 150), hook45: R(g, .5, 45, 150), hook80: R(g, .4, 80, 150), hook110: R(g, .3, 110, 150), arc50: R(g, 0, 50, 150), out60: R(g, .5, -60, 150), slight: R(g, .5, 25, 150) });
  const jit = [-1, 1].map(g => { let w = 0; for(let i = 0; i < 200; i++){ const z = R(g, .5, 60, 130, 10, 0.8); if(!z || z.aim * g < 0.6) w++; } return w; }), mid = R(0, 1, 0, 150);
  return { spot: d + ' m, ' + a, far: at(-1), near: at(1), jit, mid: mid.aim }; }, [d, a]));
for(const q of B) info(q.spot + ': far ' + Object.values(q.far).map(z => z && z.aim) + ' near ' + Object.values(q.near).map(z => z && z.aim) + ' jitter ' + q.jit);
const all = k => B.flatMap(q => [[-1, q.far[k]], [1, q.near[k]]]);
ok(all('straight').every(([g, z]) => z && z.aim * g >= 0.97 && z.aim * g <= 1.01) && B.every(q => Math.abs(q.mid) < 0.05), 'a straight swipe lined up with a post on the screen is at that post (and at the middle, the middle), from all ' + SPOTS.length + ' spots, the far side of the pitch as well');
ok(['hook45', 'hook80', 'hook110', 'out60', 'slight'].every(k => all(k).every(([g, z]) => z && z.aim * g >= 0.9 && z.aim * g <= 1.01)), 'hooked 25, 45, 80 or 110 degrees in, or 60 out, it is still at the post it set off at');
ok(all('arc50').every(([g, z]) => z && z.aim * g >= 0.4), 'bowed all the way, no straight in it, it stays on the side of the goal it set off at (' + all('arc50').map(q => q[1].aim) + ')');
ok(all('hook80').every(([g, z]) => z.spin * g > 0.2) && all('out60').every(([g, z]) => z.spin * g < -0.2), 'and the bend curls it the way it was hooked: ' + JSON.stringify(B[0]));
ok(B.every(q => q.jit[0] + q.jit[1] <= 8), 'with a finger\'s wobble in it, too: off the post it set off at ' + B.reduce((s, q) => s + q.jit[0] + q.jit[1], 0) + ' times in ' + SPOTS.length * 400);

const W = await page.evaluate(async () => { await window.__scene(12, 6); const R = window.__read; return { wide: R(1.5, 1, 0, 150), bentIn: R(1.5, .4, 80, 150), farOver: R(-1.6, 1, 0, 150), back: window.__T.readSwipe({ w: window.__T.W, h: window.__T.H, pts: [0, 1, 2, 3, 4, 5].map(i => ({ x: 300 - i * 30, y: 200, t: i * 8 })) }), uturn: R(1, .4, 330, 220) }; });
info(JSON.stringify(W));
ok(W.wide.aim > 1.1 && W.bentIn.aim === 1 && W.farOver.aim === -1, 'a straight one half a goal past the near post goes past it (' + W.wide.aim + '), one bent back in from there is at the post, and past the far post is that corner, as before');
ok(W.back === null, 'a swipe back up the pitch is not a shot');

// BY TOUCH, FOR REAL: a dead-true shot (nothing sprayed), set off at a post and hooked in: over the line inside that post, out
// to the side it was bowed first
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), ph = await ctx.newPage(); ph.on('pageerror', e => rep.errs.push('PAGEERROR (phone): ' + e.message));
await ph.goto('file://' + copy); await ph.waitForTimeout(700); await ph.tap('#smItems [data-act="exhibition"]'); await ph.waitForSelector('#exhPanel.show'); await ph.tap('#exhGo'); await ph.waitForTimeout(900); await ph.evaluate(TOOLS);
const cdp = await ctx.newCDPSession(ph), S = [];
for(const [d, a, g, turn] of [[13, 0, 1, 0], [13, 0, 1, 60], [13, 0, -1, 60], [14, -7, 1, 60], [14, 7, -1, 60], [22, 2, 1, 50]]){
  const P = await ph.evaluate(async ([d, a, g, turn]) => { await window.__scene(d, a, { shotAcc: 20, longShots: 20, composure: 10, curve: 10, shotPower: 6 });
    const T = window.__T, r = document.getElementById('c').getBoundingClientRect(), k = r.width / T.W, X = T.W * 0.6, Y = T.H * 0.55; window.__hold = true; (function f(){ if(window.__hold && T.ball().ownedBy){ window.__put(d, a); requestAnimationFrame(f); } })();
    return window.__path(g, .5, turn, 170, 10, 0, X, Y).map(q => [r.left + q[0] * k, r.top + q[1] * r.height / T.H]); }, [d, a, g, turn]);
  const shot = ph.evaluate(g => new Promise(res => { const T = window.__T, b = T.ball(), gx = T.atkOf('G') > 0 ? T.FW : 0, w0 = performance.now(); let s = null, px, py;
    (function f(){ if(!s && !b.ownedBy && Math.hypot(b.vx, b.vy) > 200) s = { out: (b.y + b.vy * (gx - b.x) / b.vx - T.YC) / (T.GOAL_W / 2 - 14) * g };
      if(s && (gx - b.x) * (gx - px) <= 0) return res(Object.assign(s, { at: (py + (b.y - py) * (gx - px) / (b.x - px || 1) - T.YC) / (T.GOAL_W / 2 - 14) * g }));
      px = b.x; py = b.y; if(performance.now() - w0 > 6000) return res(s); requestAnimationFrame(f); })(); }), g);
  const t0 = Date.now() / 1000; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: P[0][0], y: P[0][1], id: 3 }], timestamp: t0 });
  for(let i = 1; i < P.length; i++){ await new Promise(r => setTimeout(r, 10)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: P[i][0], y: P[i][1], id: 3 }], timestamp: t0 + i * 0.01 }); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: t0 + P.length * 0.01 }); await ph.evaluate(() => { window.__hold = false; });
  const z = await shot; S.push(Object.assign({ from: d + ' m, ' + a, post: g < 0 ? 'far side' : 'near side', turn }, z && { out: +z.out.toFixed(2), at: z.at === undefined ? null : +z.at.toFixed(2) })); }
info('by touch (1: just inside the post it set off at): ' + JSON.stringify(S));
ok(S.every(z => z.at >= 0.75 && z.at <= 1.12), 'by touch, set off at a post and hooked in, the ball crosses the line at that post: ' + S.map(z => z.at).join(', '));
ok(S.filter(z => z.turn).every(z => z.out > z.at + 0.05), '...struck outside it and curled back in (it sets off for ' + S.map(z => z.out).join(', ') + ')');
await ctx.close();

process.exitCode = rep.finish();
await browser.close();
