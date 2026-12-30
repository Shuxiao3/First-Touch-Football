// FOOTBALL CLASSIC, THE FIVE-STAR MOVES AND THE NEW STEP-OVER (v389). In a real match, its frames stepped by hand, each move
// drawn on SKILL as a thumb draws it. THE STEP-OVER: the ball's out of sight behind his feet while he's over it; he leaves
// on the diagonal, the side the second stroke goes, and never slides sideways (v390); a five-star man goes one way and the ball the
// other. THE SPRINT McGEADY SPIN ends with the ball knocked on ahead of him, and he runs on to it. THE SIX: the double
// roulette (a circle twice round), hocus pocus (a stroke ahead with a loop in it), the rabona fake (SHOOT held, a stroke
// back), the tornado (popped up, then a circle), the seal dribble (popped up, then held), the back-heel nutmeg (a stroke
// back at a man close behind): what each does, what the same drawing is for a man of four stars, and past a man with it.
import { reporter, STAR } from './_harness.mjs';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (a, b) => { if(src.split(a).length !== 2) throw new Error('instrumenting: anchor not found once: ' + a); src = src.replace(a, b); };
patch('  const LAB_TITLE=', '  window.__K=c=>eval(c);\n  const LAB_TITLE=');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick){ curIx=window.__stick.x; curIy=window.__stick.y; return {ix:curIx, iy:curIy}; }\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-fivestars-')), 'classic.html'); writeFileSync(copy, src);
const rep = reporter(), { ok, info } = rep, browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(STAR);
await ctx.addInitScript(() => { const real = window.requestAnimationFrame.bind(window); let cb = null, t = 0; window.__man = false;
  window.requestAnimationFrame = f => { if(window.__man){ cb = f; return 1; } return real(f); };
  window.__tick = n => { if(!t) t = performance.now() + 1e4; for(let i = 0; i < n; i++){ const f = cb; cb = null; if(!f) throw new Error('no frame'); t += 1000 / 60; f(t); } }; });
const page = await ctx.newPage(); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message)); await page.goto('file://' + copy); await page.waitForTimeout(400);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(900);
await page.evaluate(() => { window.__man = true; window.__K('draw=function(){}'); }); await page.waitForTimeout(100);

// Your man in midfield on the run, one of theirs `gap` ahead of him (less than 0: behind), the rest well away. Everything
// below is in his own frame: x ahead of him, y to his right.
await page.evaluate(() => { const K = window.__K;
  window.__set = o => { const FW = K('FW'), YC = K('YC'), P = K('players'), c = window.__c = window.__c || K('controlled'), B = K('ball'), atk = K('atkOf')('G'), ks = K('keepers'), R = P.filter(q => q.team === 'R' && !ks.includes(q)), d = window.__d = R.find(q => q.role === 'DEF') || R[0];
    K('setControlled')(c); K('restartT=0; restartInfo=null; offsideT=0; scoredT=0; kickT=0; breakT=0; gkHold=null; skill=null; skillCd=0; skillG=null; oneTouch=null; ftAim=null; recvAuto=null; matchClock=10; matchOver=false; advOn=false; holdMode=null; shootHeld=false; shootCharge=0; windUp=null; bpLate=null;');
    c.stats = Object.assign({}, c.stats, { ballControl: o.a || 9, dribbling: o.a || 9, agility: o.a || 9, speed: 7, composure: 9, strength: 6, stamina: 9 }); d.stats = Object.assign({}, d.stats, { tackle: o.b || 5, defIQ: o.b || 5, agility: o.b || 5, interceptions: o.b || 5, slideTackle: o.b || 5, speed: 7, strength: o.str || 6, stamina: 9 }); c.stars = o.stars || 5;
    for(const q of [c, d]) Object.assign(q, { stamina: 1, staminaCap: 1, state: 'normal', stateT: 0, noTouchT: 0, touchLagT: 0, tackleCd: 0, beatenCd: 0, soldT: 0, soldAt: null, skillCd: 0, lean: 0, leanOn: null, z: 0, vz: 0, guard: null });
    const V = K(o.sprint ? 'sprintSpeedOf' : 'runSpeedOf')(c); c.x = FW / 2 + atk * 60; c.y = YC; c.vx = atk * V; c.vy = 0; c.facing = { x: atk, y: 0 }; c.sprint = !!o.sprint; d.x = o.gap == null ? FW / 2 - atk * 600 : c.x + atk * o.gap; d.y = o.gap == null ? 60 : YC; d.vx = o.gap < 0 ? c.vx : 0; d.vy = 0; d.facing = { x: o.gap < 0 ? atk : -atk, y: 0 };
    Object.assign(B, { ownedBy: null, dribbler: null, dribbleGrace: 0, z: 0, vz: 0, lastTouch: 'G', intendedRcv: null, thru: null, shotT: 0, passFrom: null, passerRef: null, popBy: null, x: c.x + atk * 20, y: c.y }); K('own')(c, 20); window.__far(o.gap == null); window.__stick = { x: atk, y: 0 }; return atk; };
  window.__far = all => { const FW = K('FW'), atk = K('atkOf')('G'), ks = K('keepers'); for(const q of K('players')) if(q !== window.__c && (all || q !== window.__d)){ q.x = q.team === 'G' ? FW / 2 - atk * 700 : FW / 2 - atk * 760; q.y = 40 + (q.num || 1) * 12; q.vx = q.vy = 0; q.noTouchT = 1; } for(const k of ks){ k.x = k.homeX; k.noTouchT = 1; } };
  window.__go = (n, all) => { for(let i = 0; i < n; i++){ window.__far(all); window.__tick(1); } };
  // a drawing on SKILL, at a thumb's pace; pts in his frame (ahead, right)
  window.__draw = (pts, all, per = 6) => { const c = document.querySelector('canvas'), atk = K('atkOf')('G'), r = K('rect')(), cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.5, P = pts.map(([x, y]) => [cx + x * atk, cy + y * atk]); K('skillGStart')(...P[0]); K('skillG').mouse = false; K('skillG').mate = null;
    for(let i = 1; i < P.length; i++){ K('skillGMove')(...P[i]); if(i % per === 0) window.__go(1, all); } K('skillGEnd')(false); };
  window.__tap = all => { window.__draw([[0, 0], [0, 0]], all); };
  window.__what = () => { const s = K('skill'), at = K('atkOf')('G'); return s ? s.kind + (s.s && !/seal|^spin|pop|drag/.test(s.kind) ? (s.s > 0 ? ' right' : ' left') : '') : 'nothing'; };
  // the move he's in, frame by frame till it's done: his way (degrees from ahead, + his right), the ball in his frame, whether it's behind his feet on the screen
  window.__play = all => { const c = window.__c, B = K('ball'), atk = K('atkOf')('G'), x0 = c.x, y0 = c.y, out = []; let s = K('skill'); if(!s) return out; const T = s.T; for(let i = 0; i < 90 && K('skill') === s; i++){ window.__go(1, all); out.push({ u: Math.min(1, s.t / T), x: atk * (c.x - x0), y: atk * (c.y - y0), way: Math.atan2(atk * c.vy, atk * c.vx) * 57.3, scr: (() => { const a = K('proj')(c.x, c.y), b = K('proj')(c.x + c.vx * 0.1, c.y + c.vy * 0.1); return Math.atan2(atk * (b.y - a.y), atk * (b.x - a.x)) * 57.3; })(), bx: atk * (B.x - c.x), by: atk * (B.y - c.y), back: B.y < c.y - 3, face: Math.atan2(atk * c.facing.y, atk * c.facing.x) * 57.3, z: c.z, bz: B.z }); } return out; }; });
const line = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
const vee = (s, deg) => { const l = 70, r = deg / 57.3; return [...line([0, 0], [0, -s * l]), ...line([0, -s * l], [l * Math.cos(r), -s * l + s * l * Math.sin(r)]).slice(1)]; };
const circle = (dir, turns, r = 34) => Array.from({ length: Math.round(turns * 30) + 1 }, (_, i) => { const a = dir * i / 30 * 2 * Math.PI - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
const loop = side => { const P = line([-60, 0], [0, 0]); for(let i = 1; i <= 28; i++){ const a = 2 * Math.PI * i / 28; P.push([22 * Math.sin(a) + 12 * i / 28, side * 22 * (1 - Math.cos(a))]); } return [...P, ...line([12, 0], [72, 0]).slice(1)]; };
const go = (o, pts, before) => page.evaluate(([o, pts, before]) => { window.__set(o); for(let k = 0; k < 20; k++){ window.__go(1, o.gap == null); if(o.gap < 0){ const c = window.__c, d = window.__d, at = window.__K("atkOf('G')"); d.x = c.x + at * o.gap; d.y = c.y; d.vx = c.vx; d.vy = 0; } } if(before === 'shoot') window.__K('shootHeld=true; shootCharge=0.1; shotWind()'); if(before === 'pop'){ window.__tap(o.gap == null); window.__go(8, o.gap == null); }
  window.__draw(pts, o.gap == null, before === 'pop' ? 1 : 6); const what = window.__what(), F = window.__play(o.gap == null), c = window.__c, B = window.__K('ball'), at = window.__K("atkOf('G')"), d = window.__d; const end = { v: Math.hypot(c.vx, c.vy), mine: B.ownedBy === c, bx: at * (B.x - c.x), by: at * (B.y - c.y), bv: Math.hypot(B.vx, B.vy), bvz: B.vz, bz: B.z, bway: Math.atan2(at * B.vy, at * B.vx) * 57.3 };
  let got = -1; for(let i = 0; i < 100 && got < 0; i++){ const l = Math.hypot(B.x - c.x, B.y - c.y) || 1; if(B.ownedBy !== c) window.__stick = { x: (B.x - c.x) / l, y: (B.y - c.y) / l }; window.__go(1, o.gap == null); if(B.ownedBy === c) got = i / 60; if(B.ownedBy && B.ownedBy !== c) break; }
  return { what, F, end, got, msg: window.__K('lastGrade') }; }, [o, pts, before]);

// --- THE STEP-OVER ---
// (v390) his path itself, not where he points: over the move's last frames how far round he goes on the grass and on the screen, and the least he gets on ahead in any frame (of a run's)
const path = (F, s) => { const E = F.filter(f => f.u < 1), a = E[E.length - 6], b = E[E.length - 1], st = E.slice(1).map((f, i) => f.x - E[i].x); return { grass: Math.round(Math.atan2(s * (b.y - a.y), b.x - a.x) * 57.3), screen: Math.round(Math.max(...E.slice(-6).map(f => s * f.scr))), on: +(Math.min(...st) / Math.max(...st)).toFixed(2) }; };
const over = {}; for(const sprint of [false, true]) for(const s of [1, -1]) for(const deg of [48, 62, 76]){ const g = await go({ stars: 4, sprint }, vee(s, deg)), l = g.F[g.F.length - 1] || {}; over[(sprint ? 'sprint ' : '') + (s > 0 ? 'right' : 'left') + ' ' + deg] = { what: g.what, way: Math.round(l.scr), ...path(g.F, s), hid: g.F.filter(f => sprint ? f.u > 0.6 && f.u < 0.7 : f.u > 0.44 && f.u < 0.6).every(f => f.back && Math.abs(f.bx) < 16), n: g.F.length }; }
info('a step-over, by the way the second stroke goes (degrees off straight ahead): the way he leaves: ' + JSON.stringify(over));
ok(Object.entries(over).every(([k, v]) => { const [, side, deg] = k.match(/(right|left) (\d+)/); return /^s?step(over)?/.test(v.what) && v.what.endsWith(side) && v.way * (side === 'right' ? 1 : -1) >= 20 && v.screen >= 20 && v.screen <= 36 && v.grass >= 45 && v.grass <= 66 && v.on >= 0.3; }), 'he leaves on the diagonal, the side the second stroke goes, 20 to 36 degrees round on the screen however it\'s drawn, and he\'s getting on ahead all the while: never a slide sideways (v390)');
ok(['', 'sprint '].every(k => ['right', 'left'].every(d => over[k + d + ' 48'].screen < over[k + d + ' 62'].screen)), 'a stroke drawn more across takes him a little more across');
ok(Object.values(over).every(v => v.hid), 'and the ball\'s out of sight behind his feet while he\'s over it');
const five = {}; for(const sprint of [false, true]) for(const s of [1, -1]){ const g = await go({ stars: 5, sprint }, vee(s, 50)); const mid = g.F.filter(f => f.u > 0.45 && f.u < 0.65); five[(sprint ? 'sprint ' : '') + (s > 0 ? 'right' : 'left')] = { what: g.what, him: +Math.min(...g.F.map(f => f.y * s)).toFixed(1), ball: Math.round(Math.max(...mid.map(f => (f.y + f.by) * s))), hid: g.F.filter(f => f.u > 0.2 && f.u < 0.45).every(f => f.back), apart: Math.round(Math.hypot(g.end.bx, g.end.by)), bway: Math.round(g.end.bway * s), got: +g.got.toFixed(2) }; }
info('a five-star man\'s (px: how far he goes the other way; the ball his way out): ' + JSON.stringify(five));
ok(Object.values(five).every(v => v.him < -8 && v.apart > 40 && v.hid && v.bway > 45 && v.bway < 66 && v.got >= 0 && v.got < 1.2), 'a five-star man goes one way and the ball the other, on the diagonal (v390), out of sight till it\'s away; then he\'s round on to it');

// --- THE SPRINT McGEADY SPIN ---
const mc = []; for(const s of [1, -1]){ const g = await go({ stars: 5, sprint: true }, [...line([0, 0], [70, 0]), ...line([70, 0], [70, s * 60]).slice(1)]); mc.push({ what: g.what, mine: g.end.mine, bv: Math.round(g.end.bv), v: Math.round(g.end.v), bway: Math.round(g.end.bway * s), got: +g.got.toFixed(2) }); }
info('the sprint McGeady spin, as he comes out of it: ' + JSON.stringify(mc));
ok(mc.every(m => /^smcgeady/.test(m.what) && !m.mine && m.bv > m.v + 60 && m.bway > 30 && m.bway < 70 && m.got > 0.12 && m.got < 1.4), 'it ends with the ball knocked on ahead, the way he comes out, and he runs on to it');

// --- THE SIX, drawn: five stars, and four ---
const six = {}; const put = async (n, o, pts, before) => { const a = await go(Object.assign({ stars: 5 }, o), pts, before), b = await go(Object.assign({}, o, { stars: 4 }), pts, before); six[n] = { a, b }; };
await put('dspin cw', {}, circle(1, 1.9)); await put('dspin ccw', {}, circle(-1, 1.8)); await put('once round', {}, circle(1, 1.15)); await put('hocus right', {}, loop(-1)); await put('hocus left', {}, loop(1));
await put('rabona right', {}, line([0, 0], [-60, 25]), 'shoot'); await put('rabona left', {}, line([0, 0], [-60, -25]), 'shoot'); await put('fake', {}, line([0, 0], [50, 35]), 'shoot');
await put('tornado cw', {}, circle(1, 1), 'pop'); await put('tornado ccw', {}, circle(-1, 1), 'pop'); await put('bhnut', { gap: -34 }, line([0, 0], [-70, 0])); await put('nobody behind', {}, line([0, 0], [-70, 0]));
info('drawn by a five-star man, and a four: ' + Object.entries(six).map(([k, v]) => k + ': ' + v.a.what + ' / ' + v.b.what + (v.b.what === 'nothing' ? ' (' + v.b.msg + ')' : '')).join('; '));
const W = (k, a, b) => a.test(six[k].a.what) && b.test(six[k].b.what);
ok(W('dspin cw', /^dspin/, /^spin/) && W('dspin ccw', /^dspin/, /^spin/) && W('once round', /^spin/, /^spin/), 'a circle twice round is the double roulette; for four stars, or once round, the roulette');
ok(W('hocus right', /^hocus right/, /^spin/) && W('hocus left', /^hocus left/, /^spin/), 'a stroke ahead with a loop in it is hocus pocus, out the side the loop isn\'t');
ok(W('rabona right', /^rabona right/, /^fake/) && W('rabona left', /^rabona left/, /^fake/) && W('fake', /^fake/, /^fake/), 'SHOOT held and a stroke back is the rabona fake; for four stars, or a stroke ahead, the fake shot');
ok(W('tornado cw', /^tornado/, /^nothing/) && W('tornado ccw', /^tornado/, /^nothing/) && /TORNADO/.test(six['tornado cw'].b.msg), 'popped up and then a circle is the tornado; four stars is told it\'s above them');
ok(W('bhnut', /^bhnut/, /^dragback/) && W('nobody behind', /^dragback/, /^dragback/), 'a stroke back at a man close behind is the back-heel nutmeg; for four stars, or nobody there, the drag-back');
const F = k => six[k].a.F, turned = f => { let t = 0; for(let i = 1; i < f.length; i++){ let d = f[i].face - f[i - 1].face; while(d > 180) d -= 360; while(d < -180) d += 360; t += d; } return Math.round(t); };
const D = { dspin: turned(F('dspin cw')), sway: [Math.round(Math.max(...F('dspin cw').map(f => f.y))), Math.round(F('dspin cw').at(-1).y)], hocus: [Math.round(Math.min(...F('hocus right').map(f => f.bx))), Math.round(F('hocus right').at(-1).way)], rabona: [Math.round(F('rabona right').at(-1).way), +Math.max(...F('rabona right').map(f => f.z)).toFixed(1)], tornado: [turned(F('tornado cw')), +Math.max(...F('tornado cw').map(f => f.z)).toFixed(1), Math.round(six['tornado cw'].a.end.bvz)], bhnut: Math.round(Math.abs(six.bhnut.a.end.bway)), got: Object.fromEntries(['dspin cw', 'hocus right', 'rabona right', 'tornado cw', 'bhnut'].map(k => [k, +six[k].a.got.toFixed(2)])) };
info('what they do: ' + JSON.stringify(D));
ok(Math.abs(D.dspin) > 600 && D.hocus[0] < -12 && D.hocus[1] > 25 && D.rabona[0] > 30 && D.rabona[1] > 3 && Math.abs(D.tornado[0]) > 280 && D.tornado[1] > 10 && D.tornado[2] > 100 && D.bhnut > 140, 'twice round; the ball right round behind him; his leg wrapped round it and out the other way; round in the air and struck up over; and back through the man\'s legs');
ok(Object.values(D.got).every(t => t >= 0 && t < 1.5), 'and he\'s on to the ball again after every one');

// --- THE SEAL DRIBBLE ---
const seal = (hold, o) => page.evaluate(([hold, o]) => { const K = window.__K, all = o.gap == null, at = window.__set(o), c = window.__c, d = window.__d, B = K('ball'); window.__go(4, all); window.__tap(all); window.__go(8, all); const r = K('rect')(); K('skillGStart')(r.left + r.width / 2, r.top + r.height / 2); K('skillG').mouse = false; K('skillG').mate = null;
  const x0 = c.x, y0 = c.y; let on = 0, high = 1e9, what = null, lost = false; if(o.turn) window.__stick = { x: at * 0.5, y: at * 0.87 };
  for(let i = 0; i < hold * 60; i++){ if(o.block && K('skill') && K('skill').t > K('skill').up){ d.x = c.x + at * (c.r + d.r + 2); d.y = c.y; d.noTouchT = 0; d.soldT = 0; d.vx = c.vx; } window.__go(1, all); const s = K('skill'); if(s && s.kind === 'seal'){ what = 'seal'; on++; if(s.t > s.up) high = Math.min(high, B.z); } else if(what){ lost = i < hold * 60 - 5 && B.ownedBy !== c; break; } }
  const mid = { on: +(on / 60).toFixed(2), what: what || window.__what(), high: high === 1e9 ? null : Math.round(high), x: Math.round(at * (c.x - x0)), y: Math.round(at * (c.y - y0)), lost, st: +c.stamina.toFixed(2) }; K('skillGEnd')(false); let got = -1, off = null; if(!o.block) for(let i = 0; i < 120 && got < 0; i++){ if(!K('skill') && off == null) off = i / 60; window.__go(1, all); if(!K('skill') && B.ownedBy === c && B.z < 6) got = i / 60; }
  return Object.assign(mid, { off, got: +got.toFixed(2) }); }, [hold, o]);
const S = { long: await seal(1.4, {}), short: await seal(0.3, {}), turn: await seal(1.4, { turn: true }), all: await seal(4, {}), four: await seal(0.6, { stars: 4 }), block: await seal(2, { gap: 400, block: true }), strong: await seal(2, { gap: 400, block: true, str: 10 }) };
info('the seal dribble: ' + JSON.stringify(S));
ok(S.long.what === 'seal' && S.long.high >= 30 && S.long.x > 60 && S.long.got > 0 && S.long.got < 1 && S.short.got > 0, 'popped up and held: he runs with it bouncing on his head till it\'s let go, then it drops for him');
ok(S.turn.y > 40, 'he goes where the stick\'s pushed with it'); ok(S.all.on > 2 && S.all.on < 3 && S.all.got !== null, 'not for ever: ' + S.all.on + ' s at most'); ok(S.four.what !== 'seal', 'not for a man of four stars');
ok(S.block.lost && S.block.on < 1.5 && S.strong.on <= S.block.on, 'one who isn\'t fooled gets his body into him and knocks it off (' + S.block.on + ' s; a strong one ' + S.strong.on + ' s)');

// --- PAST A MAN, a 9 at a 5: drawn 3 m off him, then on past him with the ball ---
const duel = await page.evaluate(shapes => { const K = window.__K, out = {}; for(const [name, o] of Object.entries(shapes)){ let past = 0, lost = 0, did = 0; for(let n = 0; n < 8; n++){ const back = name === 'bhnut', at = window.__set({ stars: 5, gap: back ? -36 : o.gap || 150, sprint: !!o.sprint }), c = window.__c, d = window.__d, B = K('ball'), s = n % 2 ? 1 : -1; let i = 0;
      if(back) for(let k = 0; k < 20; k++){ window.__go(1); d.x = c.x - at * 34; d.y = c.y; d.vx = c.vx; } else while(i++ < 120 && at * (d.x - c.x) > (o.at || 82)) window.__go(1); if(o.pop){ window.__tap(); window.__go(8); } if(o.shoot) K('shootHeld=true; shootCharge=0.1; shotWind()'); const x1 = c.x;
      window.__draw(o.pts.map(([x, y]) => [x, y * s]), false, o.pop ? 1 : 6); if(!K('skill')) continue; did++; let res = null; for(let f = 0; f < 150; f++){ const dx = B.x + B.vx * 0.15 - c.x, dy = B.y + B.vy * 0.15 - c.y, l = Math.hypot(dx, dy) || 1, mine = B.ownedBy === c; if(K('skill')) i = f; const st = (f - i) / 60; window.__stick = K('skill') ? { x: at, y: 0 } : mine ? (back ? { x: -at, y: 0 } : st < 0.35 ? { x: at * 0.6, y: at * 0.8 * s * (o.way || 1) } : { x: at, y: 0 }) : { x: dx / l, y: dy / l }; c.sprint = !K('skill'); window.__go(1); if(B.ownedBy && B.ownedBy !== c){ res = 'lost'; break; } }
      const g = (back ? -1 : 1) * at * (c.x - d.x); if(res) lost++; else if((B.ownedBy === c || B.dribbler === c) && g > 5) past++; } out[name] = { past, lost, did }; } return out; },
  { stepover: { pts: vee(1, 50) }, sstep: { pts: vee(1, 48), sprint: true, at: 120 }, smcgeady: { pts: [...line([0, 0], [70, 0]), ...line([70, 0], [70, 60]).slice(1)], sprint: true, at: 120 }, dspin: { pts: circle(-1, 1.9), at: 110 }, hocus: { pts: loop(-1), at: 100 }, rabona: { pts: line([0, 0], [-60, 25]), shoot: true }, tornado: { pts: circle(-1, 1), pop: true, gap: 330, at: 270 }, bhnut: { pts: line([0, 0], [-70, 0]) } });
info('a 9 at a 5, five stars, past him with the ball (of 8): ' + JSON.stringify(duel));
const V = Object.values(duel), tot = V.reduce((a, v) => a + v.past, 0), n = V.reduce((a, v) => a + v.did, 0);
ok(n >= 56 && tot >= 0.65 * n && V.every(v => v.past >= 3), 'each takes him past with the ball more often than not: ' + tot + ' of ' + n);
process.exitCode = rep.finish(); await browser.close();
