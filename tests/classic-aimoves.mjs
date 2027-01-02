// FOOTBALL CLASSIC, THE COMPUTER'S FIRST TOUCH INTO SPACE AND ITS KNOCK AND RUN (v322).
// A computer man getting a ball on the grass with room about him and a man coming: he pushes his first touch away into
// the room (a directional first touch, as a flick on SKILL does yours) and goes on after it -- not when he doesn't see it
// (his Off IQ's roll), not in their box, and never your man. (v326: off in the game, AI_FT_ON false, as the lab's E was
// left switched off; switched on here to check it still works, should it come back.)
// A computer man running at one of yours who's coming to meet him, with grass behind him: he knocks it past him and
// races him to it, and gets there first. With a second man covering behind, he doesn't. (v329) His knock goes no further
// than your knock-on does: the same weight, his pace that way and the knock-on push -- so it's on with the man close and
// charging at him (3.5 m), not with him 10 m off, and played as he plays it, it goes no further than yours at his pace.
// (v330) Not with the man so close he'd poke it off his foot as it's struck. (v331) With him straight in his path further
// off, round him at a sharp angle, as you would: he's on it first.
import { reporter, STAR } from './_harness.mjs';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={ftGame:()=>AI_FT_GAME, players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, OBM:25, atkOf, simNow:()=>simNow, controlled:()=>controlled, setCtl:q=>setControlled(q), obCtx, obKnockRunOpt, obExec, skillGo, kRoll:()=>3.2*Math.log(1/(1-clamp(P.friction.val,0.001,0.999))), '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; matchClock=0; advOn=false; endCurve(); recvAuto=null; oneTouch=null; ftAim=null; shotQ=null; }};\n  const LAB_TITLE=');
patch(', AI_FT_ON=false;', ', AI_FT_GAME=false; let AI_FT_ON=true;');   // (v326: the game's off; on here for the scenes)
patch('      { const fa=aiTouchAim(p,intercept); if(fa){', '      { const fa=aiTouchAim(p,intercept); if(fa&&window.__ft) window.__ft(p,fa); if(fa){');
patch('    return Math.random()<see?best:null;', '    return (window.__ftsee!==undefined?window.__ftsee:Math.random())<see?best:null;');   // (the look's roll, pinned by a scene)
patch("      ob.done=true;\n      if(aiSkillMove(p,o.who,o.side,C,true,'knock',", "      ob.done=true; if(window.__kr) window.__kr(p,o);\n      if(aiSkillMove(p,o.who,o.side,C,true,'knock',");
patch('loose:{d,v:sk.v!=null?sk.v:run+sk.pop,', 'loose:{d,v:window.__kv(p,sk.v!=null?sk.v:run+sk.pop),');   // (v329: the knock-on's weight as it's struck, his or yours)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-aimoves-')), 'classic.html');
writeFileSync(copy, src);

// everyone out of the way: theirs (R) and ours (G) parked out on the far flanks, well back
const SCENE = `window.__park = () => { const T = window.__T, b = T.ball(); T.freeze();
  for(const p of T.players()){ p.vx = p.vy = 0; p.state = 'normal'; p.stateT = 0; p.noTouchT = 0; p.skill = null; p.skillCd = 0; p.tackleCd = 0; p.takeOn = null; p.ob = null; p.touchLagT = 0; p.soldT = 0;
    p.x = T.FW / 2 + (p.team === 'R' ? -1 : 1) * T.atkOf('R') * 30 * T.MK; p.y = 50 + (p.num || 0) % 4 * 12; }
  for(const k of T.keepers()){ k.x = k.homeX; k.y = T.YC; k.mode = 'line'; k.claimCd = 3; }
  b.ownedBy = null; b.dribbler = null; b.dribbleGrace = 0; b.shotT = 0; b.crossT = 0; b.intendedRcv = null; b.z = 0; b.vz = 0; b.vx = b.vy = 0; b.dribEsc = null; b.thru = null;
  window.__ftLog = []; window.__ft = (p, a) => window.__ftLog.push({ p, a }); window.__krLog = []; window.__kr = (p, o) => window.__krLog.push({ p, o }); window.__kvLog = []; };
window.__kv = (p, v) => { (window.__kvLog = window.__kvLog || []).push({ p, v }); return v; };
const out = (T, p) => T.players().filter(q => q.team === p.team && !T.keepers().includes(q));
const stat = (p, o) => { p.stats = Object.assign({}, p.stats, o); };
// A BALL TO HIM: one of theirs (R) in midfield, a team-mate's pass coming to him along the grass, one of ours coming at
// him. Behind (the default): the ball square across to him from 14 m, ours 5 m behind him and closing -- grass up the
// pitch. Front: the ball from 14 m back, ours 7 m in front and a little to the side, coming to meet him. inBox: the
// default one, 12 m out from our goal.
window.__touch = (roll, inBox, mine, front) => { window.__park(); const T = window.__T, b = T.ball(), atk = T.atkOf(mine ? 'G' : 'R'), gx = atk > 0 ? T.FW : 0;
  const team = mine ? 'G' : 'R', R = T.players().filter(q => q.team === team && !T.keepers().includes(q)), rc = R.find(q => q.role === 'MID') || R[0], ps = R.find(q => q !== rc);
  const G = T.players().filter(q => q.team !== team && !T.keepers().includes(q)), d = G[0];
  rc.x = inBox ? gx - atk * 12 * T.MK : T.FW / 2; rc.y = T.YC + 2 * T.MK; rc.facing = { x: -atk, y: 0 }; rc.stamina = rc.staminaCap = 1; stat(rc, { offIQ: 8, ballControl: 8 });
  if(front){ ps.x = rc.x - atk * 14 * T.MK; ps.y = rc.y; d.x = rc.x + atk * 7 * T.MK; d.y = rc.y + 3 * T.MK; d.vx = -atk * 120; d.vy = 0; d.facing = { x: -atk, y: 0 }; }
  else { ps.x = rc.x; ps.y = rc.y - 14 * T.MK; rc.facing = { x: 0, y: -1 }; d.x = rc.x - atk * 7 * T.MK; d.y = rc.y + 1 * T.MK; d.vx = atk * 120; d.vy = 0; d.facing = { x: atk, y: 0 }; }   // (v413: 7 m behind him, 5 before: from a standstill he'd lose the race to one 5 m off, and takes it the other way)
  const ux = front ? atk : 0, uy = front ? 0 : 1;
  if(mine) T.setCtl(rc); else if(T.controlled() === d) T.setCtl(G[1]);
  ps.noTouchT = 0.6;   // (he's just played it)
  b.x = ps.x + ux * 40; b.y = ps.y + uy * 40; b.vx = ux * 700; b.vy = uy * 700; b.lastTouch = team; b.intendedRcv = rc; b.passerRef = ps;
  window.__ftsee = roll; window.__rc = rc;
  return new Promise(res => { const t0 = T.simNow(); let ft = null;
    (function tick(){ const L = window.__ftLog.find(e => e.p === rc), E = b.dribEsc;
      if(L && !ft){ ft = { a: L.a, push: E && E.ft && E.p === rc, vx: b.vx, vy: b.vy, x0: b.x }; }
      if(b.ownedBy && b.ownedBy !== rc || T.simNow() - t0 > (ft ? 2.6 : 2.2) || (ft && b.ownedBy === rc)){
        return res({ ft: !!ft, push: ft ? ft.push : false, fwd: ft ? +(atk * ft.a.x).toFixed(2) : 0, away: ft ? ft.a.x * (rc.x - d.x) + ft.a.y * (rc.y - d.y) > 0 : false, owner: b.ownedBy ? b.ownedBy.team + (b.ownedBy === rc ? '*' : '') : '-', gone: ft ? Math.round(Math.abs(b.x - ft.x0) / T.MK) : 0 }); }
      requestAnimationFrame(tick); })(); }); };
// RUNNING AT ONE OF OURS: theirs (R) on the ball on a break, 38 m out from our goal at a good lick (180 px/s), on it a
// while (past his first look); ours coming to meet him, 3.5 m off and 2 m to one side, charging (200 px/s) -- far:
// standing 10 m off in his path; inLine: 3.5 m off in his path (v330); round: 7 m off in his path (v331). cover: a
// second man of ours 5 m straight behind him. live: he plays the knock as the computer plays it (obExec), and we watch.
window.__run = (cover, live, far, inLine, round) => { window.__park(); const T = window.__T, b = T.ball(), atk = T.atkOf('R'), gx = atk > 0 ? T.FW : 0;
  const R = T.players().filter(q => q.team === 'R' && !T.keepers().includes(q)), c = R.find(q => q.role === 'ATT') || R[0];
  const G = T.players().filter(q => q.team === 'G' && !T.keepers().includes(q)), d = G.find(q => q.role === 'DEF') || G[0], d2 = G.find(q => q !== d);
  if(T.controlled() === d || T.controlled() === d2) T.setCtl(G.find(q => q !== d && q !== d2));
  stat(c, { speed: 8, acceleration: 7, dribbling: 7, offIQ: 7 }); stat(d, { speed: 5.5, acceleration: 5.5, agility: 5.5 });
  c.x = gx - atk * 38 * T.MK; c.y = T.YC; c.vx = atk * 180; c.vy = 0; c.facing = { x: atk, y: 0 }; c.stamina = c.staminaCap = 1;
  c.ob = { since: T.simNow() - 1, seen: T.simNow(), look: T.simNow() - 0.5, next: T.simNow() + 9, scanT: -9, plan: null, pressed: false, done: false };
  d.x = c.x + atk * (far ? 10 : round ? 7 : 3.5) * T.MK; d.y = T.YC + (far || inLine || round ? 0 : 2 * T.MK); d.vx = -atk * (far ? 0 : 200); d.vy = 0; d.facing = { x: -atk, y: 0 };
  if(cover){ d2.x = d.x + atk * 5 * T.MK; d2.y = T.YC; d2.facing = { x: -atk, y: 0 }; }
  b.ownedBy = c; b.x = c.x + atk * 12; b.y = c.y; b.lastTouch = 'R';
  const C = T.obCtx(c, atk, gx), o = T.obKnockRunOpt(c, C), opt = o ? { P: +o.P.toFixed(2), m: +o.m.toFixed(2), a: Math.round(Math.abs(Math.atan2(o.uy, o.ux * atk)) * 180 / Math.PI) } : null;
  if(!live || !o) return Promise.resolve({ opt });
  const kv = Math.hypot(c.vx, c.vy); T.obExec(c, o, C);
  return new Promise(res => { const t0 = T.simNow(); let len = null, firstG = null;
    (function tick(){ const K = window.__kvLog.find(e => e.p === c); if(len === null && K) len = +(K.v / T.kRoll() / T.MK).toFixed(1);   // (how far it'll roll as he strikes it, m)
      if(!firstG && (b.ownedBy ? b.ownedBy.team === 'G' : b.lastTouch === 'G')) firstG = 'G';
      if(T.simNow() - t0 > o.tA + 2.5 || (len !== null && b.ownedBy && b.ownedBy !== c) || (len !== null && b.ownedBy === c && !c.skill)){
        return res({ opt, kv: Math.round(kv), len, owner: b.ownedBy ? b.ownedBy.team + (b.ownedBy === c ? '*' : '') : '-', G: firstG, secs: +(T.simNow() - t0).toFixed(2) }); }
      requestAnimationFrame(tick); })(); }); };
// (v329) YOUR KNOCK-ON: one of ours (yours) with the same stats as their man above, at the pace he was going, knocks it
// straight on (as a stroke drawn straight ahead does): how far it'll roll, m
window.__yours = (pace) => { window.__park(); const T = window.__T, b = T.ball(), atk = T.atkOf('G');
  const G = T.players().filter(q => q.team === 'G' && !T.keepers().includes(q)), p = G.find(q => q.role === 'ATT') || G[0];
  T.setCtl(p); stat(p, { speed: 8, acceleration: 7, dribbling: 7, offIQ: 7 });
  p.x = T.FW / 2; p.y = T.YC; p.vx = atk * pace; p.vy = 0; p.facing = { x: atk, y: 0 }; p.stamina = p.staminaCap = 1; p.stars = Math.max(p.stars || 1, 1);
  b.ownedBy = p; b.x = p.x + atk * 12; b.y = p.y; b.lastTouch = 'G';
  if(!T.skillGo(p, { kind: 'knock', d: { x: atk, y: 0 } })) return Promise.resolve({ went: false });
  return new Promise(res => { const t0 = T.simNow();
    (function tick(){ const K = window.__kvLog.find(e => e.p === p); if(K) return res({ went: true, len: +(K.v / T.kRoll() / T.MK).toFixed(1) });
      if(T.simNow() - t0 > 1) return res({ went: false });
      requestAnimationFrame(tick); })(); }); };`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 } });
await ctx.addInitScript(STAR);
await ctx.addInitScript(() => { let vt = 0; window.requestAnimationFrame = cb => { setTimeout(() => { vt += 33; cb(vt); }, 0); return 0; }; });   // (frames pumped, as the harness's fastFrames)
const page = await ctx.newPage();
const rep = reporter(), { ok, info } = rep;
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(400);
await page.evaluate(SCENE);

// --- THE FIRST TOUCH INTO SPACE ---
const seen = [];
for(let i = 0; i < 3; i++) seen.push(await page.evaluate(() => window.__touch(0, false, false)));
info('a ball to him, a man closing from behind, he sees it: ' + JSON.stringify(seen));
ok(seen.every(r => r.ft && r.push), 'a ball square to one of theirs along the grass, a man of ours closing from behind and room up the pitch: he pushes his first touch into the room (' + seen.filter(r => r.ft).length + ' of 3)');
ok(seen.every(r => r.away && r.fwd > 0.3), '...up the pitch, away from the man behind him (' + seen.map(r => r.fwd).join(', ') + ' of it forward)');
const fr = await page.evaluate(() => window.__touch(0, false, false, true));
info('the man coming at him from in front: ' + JSON.stringify(fr));
ok(fr.ft && fr.away, 'with the man coming at him from in front, it goes away from him')
ok(seen.filter(r => r.owner === 'R*').length >= 2, '...and goes on after it and has it again, not ours (' + seen.map(r => r.owner).join(', ') + ')');
const blind = await page.evaluate(() => window.__touch(1, false, false));
info('the same, and he doesn\'t see it: ' + JSON.stringify(blind));
ok(!blind.ft, 'when he doesn\'t see it (his Off IQ\'s roll), an ordinary first touch');
const box = await page.evaluate(() => window.__touch(0, true, false));
info('in our box: ' + JSON.stringify(box));
ok(!box.ft, 'in our box, no touch away: a ball there he hits or sets');
const mine = await page.evaluate(() => window.__touch(0, false, true));
info('your man: ' + JSON.stringify(mine));
ok(!mine.ft, 'your own man never: his first touch is yours (a flick on SKILL)');

// --- THE KNOCK AND RUN ---
const open1 = await page.evaluate(() => window.__run(false, false));
const cov = await page.evaluate(() => window.__run(true, false));
const far = await page.evaluate(() => window.__run(false, false, true));
const inl = await page.evaluate(() => window.__run(false, false, false, true));
info('his options -- one man charging at him 3.5 m off, 2 m to one side: ' + JSON.stringify(open1) + '; a second covering behind him: ' + JSON.stringify(cov) + '; one standing 10 m off in his path: ' + JSON.stringify(far) + '; charging 3.5 m off in his path: ' + JSON.stringify(inl));
ok(open1.opt && open1.opt.m > 0.1, 'running at one of ours charging at him a few metres off and a little to one side, grass behind: a knock past him on the other side and a race he\'d win is on');
ok(!cov.opt || cov.opt.a >= 70, 'with a second man of ours covering behind him, not into the space behind the first (v331: square, out wide of him, at most: ' + (cov.opt ? cov.opt.a + '\u00b0' : 'none') + ')');
ok(!far.opt, '(v329) with him standing 10 m off, it isn\'t: a knock as short as yours doesn\'t get past or round a man that far off (it used to, hit 20 m)');
ok(!inl.opt, '(v330) with him in his path and that close, it isn\'t: he\'d poke it off his foot as it\'s struck');
const live = [];
for(let i = 0; i < 4; i++) live.push(await page.evaluate(() => window.__run(false, true)));
info('played as he plays it: ' + JSON.stringify(live));
const went = live.filter(r => typeof r.len === 'number');
ok(went.length === 4, 'played as he plays it, the knock goes (' + went.length + ' of 4)');
ok(went.length && went.filter(r => r.owner === 'R*').length >= went.length - 1, '...past him, and he has it again, not ours (' + went.map(r => r.owner + (r.G ? ' after a toe from ours' : '')).join(', ') + ')');
const yours = [];
for(const r of went) yours.push(await page.evaluate(v => window.__yours(v), r.kv));
info('your knock-on, the same man at the same pace (' + went.map(r => r.kv).join(', ') + ' px/s), straight on: ' + JSON.stringify(yours));
ok(went.length && yours.every(y => y.went) && went.every((r, i) => r.len <= yours[i].len + 0.3),
  '(v329) his knock goes no further than yours: ' + went.map((r, i) => r.len + ' m against your ' + yours[i].len + ' m').join(', ') + ' (it used to go 20 m and more)');
// (v331) ROUND HIM: the man in his path, 7 m off and charging -- the knock goes round him, at a sharp angle, and he's on it first
const rnd = [];
for(let i = 0; i < 4; i++) rnd.push(await page.evaluate(() => window.__run(false, true, false, false, true)));
info('in his path, 7 m off: ' + JSON.stringify(rnd));
const rw = rnd.filter(r => typeof r.len === 'number');
ok(rw.length === 4 && rw.every(r => r.opt.a >= 50), '(v331) with the man straight in his path, 7 m off and charging, he knocks it round him, at a sharp angle (' + rw.map(r => r.opt.a + '\u00b0').join(', ') + ')');
ok(rw.length && rw.filter(r => r.owner === 'R*').length >= rw.length - 1, '...and has it again, not ours (' + rw.map(r => r.owner + (r.G ? ' after a toe from ours' : '')).join(', ') + ')');
ok(rw.length && rw.every(r => r.len <= 8.5), '...no further than your knock-on (' + rw.map(r => r.len + ' m').join(', ') + ')');

ok(await page.evaluate(() => window.__T.ftGame()) === false, 'the first touch into space is off in the game (v326: AI_FT_ON false, the lab\'s E left switched off; the knock and run stays)');
await browser.close();
process.exit(rep.finish() ? 1 : 0);
