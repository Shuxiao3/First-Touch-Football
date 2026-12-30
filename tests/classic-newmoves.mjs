// FOOTBALL CLASSIC, THE NEW SKILL MOVES AND SELLING THEM (v387). How often a man's fooled till the move's over: by his
// level against an equal, by the gap between them, by stars he has to spare, and less for an easy move than a hard one; a man
// who's fooled can't win it, on his feet or going to ground. How fast he comes out of a move: the better he is, the nearer
// his full running pace. The thirteen new moves (and the old ones) in a real match, a good man running at a lesser one, the
// frames stepped: past him with the ball most times. And THE FAKE SHOT by touch, on a phone: SHOOT held and a stroke on
// SKILL with the other thumb, whichever's let go first; one thumb slid off SHOOT onto SKILL; under its stars the shot's
// still on; and a plain shot's as it was.
import { reporter, STAR } from './_harness.mjs';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (a, b) => { if(src.split(a).length !== 2) throw new Error('instrumenting: anchor not found once: ' + a); src = src.replace(a, b); };
patch('  const LAB_TITLE=', '  window.__K=c=>eval(c);\n  const LAB_TITLE=');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick) return {ix:window.__stick.x, iy:window.__stick.y};\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-newmoves-')), 'classic.html'); writeFileSync(copy, src);
const rep = reporter(), { ok, info } = rep, browser = await chromium.launch();
const start = async (opt, init) => { const ctx = await browser.newContext(opt); await ctx.addInitScript(STAR); if(init) await ctx.addInitScript(init);
  const page = await ctx.newPage(); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message)); await page.goto('file://' + copy); await page.waitForTimeout(400);
  await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(900); return page; };

// --- IN A MATCH, its frames stepped by hand -------------------------------------------------------------------------
const page = await start({ viewport: { width: 844, height: 390 } }, () => { const real = window.requestAnimationFrame.bind(window); let cb = null, t = 0; window.__man = false;
  window.requestAnimationFrame = f => { if(window.__man){ cb = f; return 1; } return real(f); };
  window.__tick = n => { if(!t) t = performance.now() + 1e4; for(let i = 0; i < n; i++){ const f = cb; cb = null; if(!f) throw new Error('no frame'); t += 1000 / 60; f(t); } }; });
await page.evaluate(() => { window.__man = true; window.__K('draw=function(){}'); }); await page.waitForTimeout(100);

// how often he's fooled till the move's over (4,000 goes at each)
const sell = await page.evaluate(() => { const K = window.__K, c = K('controlled'), P = K('players'), d = P.find(q => q.team === 'R' && q.role === 'DEF' && !K('keepers').includes(q)), atk = K('atkOf')('G'), B = K('ball'), was = { x: c.x, y: c.y };
  for(const q of P) if(q !== c && q !== d){ q.x = K('FW') / 2 - atk * 700; q.y = 60; } c.x = K('FW') / 2; c.y = K('YC'); c.facing = { x: atk, y: 0 }; c.vx = atk * 150; c.vy = 0; d.x = c.x + atk * 60; d.y = c.y; d.state = 'normal';
  const st = (p, v) => { p.stats = Object.assign({}, p.stats, { dribbling: v, ballControl: v, agility: v, tackle: v, defIQ: v, interceptions: v }); p.stamina = p.staminaCap = 1; };
  const go = (a, b, kind, stars) => { st(c, a); st(d, b); c.stars = stars; let n = 0, long = 0; for(let i = 0; i < 4000; i++){ d.soldT = 0; const m = { kind, side: 1, sense: 1, d: { x: 0, y: 1 }, who: d }, s = K('mkSkill')(c, m); window.__s = s; K('skill=window.__s'); K('skillSells')(c); const t = d.soldT - K('simNow') - s.T; if(t > 0){ n++; long += t; } d.state = 'normal'; } K('skill=null'); return { pc: Math.round(n / 40), after: +(long / Math.max(1, n)).toFixed(2) }; };
  const out = { five: go(5, 5, 'croq', 3), seven: go(7, 7, 'croq', 4), nine: go(9, 9, 'croq', 5), better: go(8, 5, 'croq', 4), worse: go(5, 8, 'croq', 3), easy: go(6, 6, 'vdrag', 5), hard: go(6, 6, 'triple', 5), spare: go(6, 6, 'croq', 5), just: go(6, 6, 'croq', 3) };
  // fooled, he can't win it: on his feet, right on the ball; and sliding through it
  const feet = sold => { K('skill=null; restartT=0; offsideT=0; scoredT=0; kickT=0; breakT=0; gkHold=null'); st(c, 5); st(d, 9); let n = 0; for(let i = 0; i < 30; i++){ d.x = c.x + atk * 26; d.y = c.y; d.vx = -atk * 150; d.vy = 0; d.state = 'normal'; d.tackleCd = 0; d.noTouchT = 0; d.touchLagT = 0; c.noTouchT = 0; c.state = 'normal'; c.guard = null; B.x = c.x + atk * 20; B.y = c.y; B.z = 0; B.ownedBy = c; B.gotT = -9; d.soldT = sold ? K('simNow') + 5 : 0; for(let k = 0; k < 12; k++) K('contactTackles')(1 / 60); if(B.ownedBy !== c) n++; } return n; };
  try{ out.feet = { fooled: feet(true), not: feet(false) }; } catch(e){ out.feet = String(e.message); }
  // out of a move at what share of his running pace: Dribbling, Agility and Ball control 1, 5, 10
  const pace = {}; for(const k of ['croq', 'spin', 'chop', 'stepover', 'mcgeady', 'heel', 'triple', 'elastico']) pace[k] = [1, 5, 10].map(v => { st(c, v); c.stats.speed = 7; c.stars = 5; c.state = 'normal'; c.guard = null; c.facing = { x: atk, y: 0 }; c.vx = atk * 130; c.vy = 0; B.z = 0; B.popBy = null; c.x = K('FW') / 2; c.y = K('YC'); const s = K('mkSkill')(c, { kind: k, side: 1, sense: 1, d: { x: 0, y: 1 } }); window.__s = s; K('skill=window.__s'); B.ownedBy = c; let vm = 0; s.px = null; for(let i = 0; i < 90 && K('skill'); i++){ K('skillStep')(c, 1 / 60); vm = Math.hypot(c.vx, c.vy); if(K('skill')){ c.x += c.vx / 60; c.y += c.vy / 60; } } return Math.round(100 * vm / K('runSpeedOf')(c)); });
  out.pace = pace; K('skill=null'); return out; });
info('fooled till it\'s over, and how long after: ' + JSON.stringify(sell));
ok(sell.five.pc >= 25 && sell.five.pc <= 45 && sell.seven.pc >= 55 && sell.seven.pc <= 75 && sell.nine.pc >= 85, 'a move on an equal fools him till it\'s over more the better they both are: ' + sell.five.pc + '% at 5, ' + sell.seven.pc + '% at 7, ' + sell.nine.pc + '% at 9 (a croqueta)');
ok(sell.better.pc >= 95 && sell.worse.pc <= 15, 'and by the gap between them: ' + sell.better.pc + '% an 8 on a 5, ' + sell.worse.pc + '% a 5 on an 8');
ok(sell.spare.pc >= sell.just.pc + 3 && sell.hard.pc >= sell.easy.pc + 1, 'stars to spare help (a croqueta by a 5★ man ' + sell.spare.pc + '%, a 3★ man ' + sell.just.pc + '%), and a harder move fools him more (a triple elastico ' + sell.hard.pc + '%, a V drag ' + sell.easy.pc + '%)');
ok(sell.better.after > sell.five.after && sell.five.after >= 0.1, 'he\'s still fooled a moment after it, longer the better he was done (' + sell.five.after + ' s by an equal 5, ' + sell.better.after + ' s an 8 on a 5)');
ok(sell.feet.fooled === 0 && sell.feet.not >= 15, 'a man who\'s fooled can\'t win it, on it or not: ' + sell.feet.fooled + ' of 30, and ' + sell.feet.not + ' not fooled');
ok(Object.values(sell.pace).every(([a, b, c]) => a <= b && b < c && c >= 95) && sell.pace.croq[0] < sell.pace.croq[1], 'out of a move nearer his full running pace the better he is, all of it at 10 (at 1, 5 and 10, %; the elastico never less than it always had): ' + Object.entries(sell.pace).map(([k, v]) => k + ' ' + v.join('/')).join(', '));

// a man running at one of theirs, a move at him 3 m off, then on past him: past, or lost
const run = o => page.evaluate(o => { const K = window.__K, FW = K('FW'), FH = K('FH'), YC = K('YC'), P = K('players'), c = K('controlled'), B = K('ball'), atk = K('atkOf')('G'), ks = K('keepers'); let past = 0, lost = 0, lead = 0, sold = 0, T = 0, did = 0, clean = 0;
  const R = P.filter(q => q.team === 'R' && !ks.includes(q)), d = R.find(q => q.role === 'DEF') || R[0]; if(o.dstar) d.dstar = o.dstar;
  for(let i = 0; i < o.n; i++){ const s = i % 2 ? 1 : -1;
    K('restartT=0; restartInfo=null; offsideT=0; scoredT=0; kickT=0; breakT=0; gkHold=null; skill=null; skillCd=0; oneTouch=null; ftAim=null; recvAuto=null; matchClock=10; matchOver=false; advOn=false; holdMode=null;');
    c.stats = Object.assign({}, c.stats, { ballControl: o.a, dribbling: o.a, agility: o.a, speed: o.sp || 7, composure: o.a, strength: 6, stamina: 9 }); d.stats = Object.assign({}, d.stats, { tackle: o.b, defIQ: o.b, agility: o.b, interceptions: o.b, slideTackle: o.b, speed: o.sp || 7, strength: 6, stamina: 9 }); c.stars = o.stars || Math.max(K('SKILL_STARS')[o.kind] || 1, o.a >= 9 ? 5 : o.a >= 7 ? 4 : 3);
    for(const q of [c, d]){ q.stamina = q.staminaCap = 1; q.state = 'normal'; q.stateT = 0; q.noTouchT = 0; q.touchLagT = 0; q.tackleCd = 0; q.beatenCd = 0; q.soldT = 0; q.soldAt = null; q.skillCd = 0; q.lean = 0; q.leanOn = null; q.z = 0; q.vz = 0; }
    const V = K(o.sprint ? 'sprintSpeedOf' : 'runSpeedOf')(c);
    c.x = FW / 2 + atk * 60; c.y = YC + (i % 3 - 1) * 6; c.vx = atk * V; c.vy = 0; c.facing = { x: atk, y: 0 }; c.sprint = !!o.sprint; d.x = c.x + atk * 260; d.y = YC; d.vx = d.vy = 0; d.facing = { x: -atk, y: 0 };
    B.ownedBy = null; B.dribbler = null; B.dribbleGrace = 0; B.z = 0; B.vz = 0; B.lastTouch = 'G'; B.intendedRcv = null; B.thru = null; B.shotT = 0; B.passFrom = null; B.passerRef = null; B.popBy = null; B.x = c.x + atk * 20; B.y = c.y; K('own')(c, 20);
    let at = -1, res = null, tEnd = 0;
    for(let f = 0; f < 260; f++){
      for(const q of P) if(q !== c && q !== d){ q.x = q.team === 'G' ? FW / 2 - atk * 700 : FW / 2 - atk * 760; q.y = 40 + (q.num || 1) * 12; q.vx = q.vy = 0; q.noTouchT = 1; } for(const k of ks){ k.x = k.homeX; k.y = YC; k.noTouchT = 1; }
      const gap = Math.hypot(d.x - c.x, d.y - c.y), mine = B.ownedBy === c || B.dribbler === c;
      if(at < 0){ window.__stick = { x: atk, y: 0 }; c.sprint = !!o.sprint; if(gap < o.D && B.ownedBy === c && atk * (d.x - c.x) > 0){ at = f; did++;
          if(o.kind !== 'none'){ const m = { kind: o.kind }; if(/croq/.test(o.kind)) m.d = { x: 0, y: s }; else if(/spin/.test(o.kind)) m.sense = -s * atk; else if(o.kind === 'knock'){ m.d = { x: atk * 0.85, y: s * 0.53 }; } else if(o.kind === 'dragturn') m.d = { x: 0, y: s }; else m.side = s * atk; if(o.kind === 'nutmeg') m.who = d; K('skillGo')(c, m); const sk = K('skill'); T = sk ? sk.T : 0; sold += Math.max(0, (d.soldT || 0) - K('simNow')); } } }
      else { const t = (f - at) / 60; if(B.ownedBy !== c && B.dribbler === c && t > 0.25){ const dx = B.x + B.vx * 0.15 - c.x, dy = B.y + B.vy * 0.15 - c.y, l = Math.hypot(dx, dy) || 1; window.__stick = { x: dx / l, y: dy / l }; } else window.__stick = t < 0.55 ? { x: atk * 0.75, y: s * 0.66 } : { x: atk, y: 0 }; c.sprint = t > T; }
      window.__tick(1);
      if(B.ownedBy === d || (B.ownedBy && B.ownedBy.team === 'R')){ res = 'lost'; break; }
      if(at >= 0){ const t = (f - at) / 60; if(t > T + 1.1){ res = (B.ownedBy === c || B.dribbler === c) && atk * (c.x - d.x) > 5 ? 'past' : 'held'; const g = atk * (c.x - d.x); if(res === 'past'){ lead += g; if(g > 40) clean++; } break; } } }
    if(res === 'past') past++; else if(res === 'lost') lost++; }
  window.__stick = null; return { did, past, clean, lost, lead: past ? Math.round(lead / past) / 25 : 0, sold: +(sold / o.n).toFixed(2), T: +T.toFixed(2) }; }, o);
const NEW = ['stepover', 'fake', 'chop', 'nutmeg', 'mcgeady', 'heel', 'triple', 'sfake', 'schop', 'sstep', 'selastico', 'smcgeady', 'sheel'], N = 8, duel = {}; let tot = [0, 0];
for(const kind of NEW){ const r = await run({ n: N, a: 9, b: 5, kind, D: 80, sprint: /^s(?!tep)/.test(kind) }); duel[kind] = r.past + '/' + r.did; tot[0] += r.past; tot[1] += r.did; }
const none = await run({ n: N, a: 9, b: 5, kind: 'none', D: 80 });
info('a 9 running at a 5, 3 m off, past him with the ball: ' + JSON.stringify(duel) + '; with no move ' + none.past + '/' + none.did);
ok(tot[1] >= NEW.length * N * 0.9 && tot[0] >= 0.65 * tot[1] && Object.entries(duel).every(([k, v]) => +v.split('/')[0] >= 2), 'the thirteen new moves, by a 9 on a 5, take him past with the ball: ' + tot[0] + ' of ' + tot[1] + ' (' + none.past + ' of ' + none.did + ' just running at him)');
await page.close();

// --- THE FAKE SHOT, by touch ----------------------------------------------------------------------------------------
const ph = await start({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const box = id => ph.evaluate(id => { const r = document.querySelector(id).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id), [sx, sy] = await box('#shootBtn'), [kx, ky] = await box('#skillBtn');
const setup = (stars, fast) => ph.evaluate(([stars, fast]) => { const K = window.__K; K('restartT=0; kickT=0; breakT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; skillCd=0; skillG=null; shootHeld=false; shootCharge=0; curveArmed=false; curveT=0; swipeShot=null; shotQ=null; matchClock=5; matchOver=false'); const c = K('controlled'), B = K('ball'), atk = K('atkOf')('G'), FW = K('FW');
  for(const q of K('players')) if(q !== c){ q.x = FW / 2 - atk * 500; q.y = 50 + (q.num || 1) * 12; q.vx = q.vy = 0; q.noTouchT = 3; } c.x = FW / 2 + atk * 150; c.y = K('YC'); c.vx = atk * (fast ? 270 : 120); c.vy = 0; c.facing = { x: atk, y: 0 }; c.stars = stars; c.sprint = !!fast; c.state = 'normal'; c.stamina = 1; c.noTouchT = 0; window.__stick = { x: atk, y: 0 }; K('own')(c, 20); B.z = 0; B.shotT = 0; return atk; }, [stars, fast]);
const st = () => ph.evaluate(() => { const K = window.__K, s = K('skill'); return (s ? s.kind + (s.s > 0 ? ' right' : ' left') : K('ball').shotT > 0 ? 'shot' : 'nothing') + (K('shootHeld') ? ' (held)' : ''); });
const E = (type, id, x, y) => ph.evaluate(([type, id, x, y]) => { const m = window.__live = window.__live || {}; if(type === 'touchstart') m[id] = document.elementFromPoint(x, y); const target = m[id], t = new Touch({ identifier: id, target, clientX: x, clientY: y }); target.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, changedTouches: [t], touches: type === 'touchend' ? [] : [t], targetTouches: [t] })); if(type === 'touchend') delete m[id]; }, [type, id, x, y]);
const got = {};
const two = async (name, stars, fast, dx, dy, first, hold = 50) => { const atk = await setup(stars, fast); dx *= atk; await E('touchstart', 1, sx, sy); await ph.waitForTimeout(hold); await E('touchstart', 2, kx, ky); for(let i = 1; i <= 5; i++) await E('touchmove', 2, kx + dx * i / 5, ky + dy * i / 5);
  const o = first === 'shoot' ? [[1, sx, sy], [2, kx + dx, ky + dy]] : [[2, kx + dx, ky + dy], [1, sx, sy]]; await E('touchend', ...o[0]); await ph.waitForTimeout(25); await E('touchend', ...o[1]); await ph.waitForTimeout(25); got[name] = await st(); await ph.waitForTimeout(700); got[name] += ', then ' + (await ph.evaluate(() => window.__K('ball').shotT > 0 ? 'shot' : 'on the ball')); };
const slide = async (name, stars, fast, dx, dy, stop = 1) => { const atk = await setup(stars, fast); dx *= atk; await E('touchstart', 1, sx, sy); await ph.waitForTimeout(50); const x = sx + (kx - sx) * stop, y = sy + (ky - sy) * stop; for(let i = 1; i <= 6; i++) await E('touchmove', 1, sx + (x - sx) * i / 6, sy + (y - sy) * i / 6);
  if(dx || dy) for(let i = 1; i <= 5; i++) await E('touchmove', 1, x + dx * i / 5, y + dy * i / 5); await E('touchend', 1, x + dx, y + dy); await ph.waitForTimeout(25); got[name] = await st(); await ph.waitForTimeout(700); };
await two('two', 3, false, 45, -40, 'skill'); await two('twoShootFirst', 3, false, 45, 40, 'shoot'); await two('twoSprint', 4, true, 45, -40, 'shoot'); await two('twoSprintHeld', 4, true, 45, -40, 'shoot', 450); await two('twoHeld', 3, false, 45, -40, 'shoot', 450); await two('twoOneStar', 1, false, 45, -40, 'skill');
await slide('slid', 3, false, 15, 50); await slide('slidSprint', 4, true, 15, -50); await slide('slidSprintThreeStars', 3, true, 15, -50); await slide('slidOneStar', 1, false, 15, 50); await slide('wobble', 3, false, 0, 0, 0.4);
const right = await ph.evaluate(() => window.__K('atkOf')('G')) > 0 ? ['left', 'right'] : ['right', 'left'];   // (up the screen and down it, the way he's going)
info('SHOOT and SKILL: ' + JSON.stringify(got));
ok(got.two === 'fake ' + right[0] + ', then on the ball' && got.twoShootFirst === 'fake ' + right[1] + ', then on the ball' && got.twoSprint === 'sfake ' + right[0] + ', then on the ball' && got.twoSprintHeld === got.twoSprint && got.twoHeld === got.two, 'SHOOT held and a stroke on SKILL is a FAKE SHOT, the way of the stroke, whichever thumb\'s let go first, the sprint one at a sprint (SHOOT held a while too, which slows him) -- and no shot goes after it');
ok(got.slid === 'fake ' + right[1] && got.slidSprint === 'sfake ' + right[0] && got.slidSprintThreeStars === 'fake ' + right[0], 'one thumb slid off SHOOT onto SKILL and on the way he\'s to go does it too (a three-star man at a sprint, the plain one; v388)');
ok(/^shot/.test(got.twoOneStar) && got.slidOneStar === 'shot' && got.wobble === 'shot', 'a one-star man shoots, both ways, and so does a thumb that only wobbles on SHOOT');
// (v388) SHOOT held on and on: he slows and stops, stood on one leg, and the shot's still there when it's let go
const plant = {}; for(const [n, fast] of [['run', false], ['sprint', true]]){ await setup(3, fast); const v0 = await ph.evaluate(() => window.__K('runSpeedOf')(window.__K('controlled'))); await E('touchstart', 1, sx, sy);
  const log = await ph.evaluate(() => new Promise(done => { const K = window.__K, c = K('controlled'), t0 = K('simNow'), L = []; const f = () => { const t = K('simNow') - t0; L.push([t, Math.hypot(c.vx, c.vy), c.x, K('shootHeld') && K('ball').ownedBy === c]); t < 2.3 ? requestAnimationFrame(f) : done(L); }; f(); }));
  const at = t => log.find(l => l[0] >= t) || log[log.length - 1]; await E('touchend', 1, sx, sy); await ph.waitForTimeout(60);
  plant[n] = { full: Math.round(100 * at(0.55)[1] / v0), after1: Math.round(100 * at(1.05)[1] / v0), after15: Math.round(100 * at(1.5)[1] / v0), crept: Math.round(Math.abs(at(2.2)[2] - at(1.5)[2])), held: log.every(l => l[3]), then: await st() }; }
info('SHOOT held on and on, his pace (of his run) at a full charge, 1 s and 1.5 s: ' + JSON.stringify(plant));
ok(Object.values(plant).every(q => q.held && q.full >= 45 && q.after1 < 0.75 * q.full && q.after1 > 5 && q.after15 <= 2 && q.crept <= 2 && /^shot/.test(q.then)), 'SHOOT held past a full charge: he slows, and by a second and a half he\'s stood still, the ball at his feet, and the shot goes when it\'s let go (v388)');
await browser.close();
process.exitCode = rep.finish();
