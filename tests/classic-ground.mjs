// FOOTBALL CLASSIC, KEEPING THE GROUND (v324, the lab's G -- off in the game till it's marked KEEP there).
// The computer on the ball in their half won't give the ground back: a ball back may drop 30 m behind him at halfway,
// down to 10 m at the line of their third, and from inside their third no further than 10 m behind that line. Below
// that line a ball back costs him more the further down it goes, measured against what the ball's worth where he is
// (all the way back to the centre-backs, most of it), and so does running it back there; two men on him, getting
// out of trouble, a third of that. In his own half, nothing changes. A ball into their
// third is worth a little more. Holding it up: a forward on it up there with the men behind him still coming holds it
// while they arrive (holding costs less of its time, and is worth more), not with them already up and not with two on him.
// Read off his options in scenes set up in a match, the switch on and off (window.__terr).
import { reporter, STAR } from './_harness.mjs';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  function obTerrOn(team){ return TERR_ON; }', '  function obTerrOn(team){ return window.__terr!==undefined?window.__terr:TERR_ON; }');
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, OBM:25, atkOf, simNow:()=>simNow, controlled:()=>controlled, setCtl:q=>setControlled(q), '
  + 'obCtx, obPassOpt, obHoldOpt, obCarryOpts, obTerrAt, terrOn:()=>TERR_ON, terrReset:()=>{ terrHi.G.last=terrHi.R.last=-9; }, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; matchClock=0; advOn=false; endCurve(); recvAuto=null; oneTouch=null; ftAim=null; shotQ=null; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ground-')), 'classic.html');
writeFileSync(copy, src);

// A SCENE: theirs (R) going forward. at(u, y): a spot u m up the pitch from their own goal, y m below the middle.
// c, their forward (a long passer, Long pass 9), on the ball at cu; their central midfielder at mu, a centre-back at bu, both free; the rest of
// theirs at restU (deep, unless told); ours parked up on the far touchline, but for a man 7 m goal-side of him (on:
// two more round him, boxed in).
const SCENE = `window.__scene = (o) => { const T = window.__T, b = T.ball(); T.freeze();
  const atk = T.atkOf('R'), gx = atk > 0 ? T.FW : 0, at = (u, y) => ({ x: atk > 0 ? u * T.MK : T.FW - u * T.MK, y: T.YC + (y || 0) * T.MK });
  const R = T.players().filter(q => q.team === 'R' && !T.keepers().includes(q)), G = T.players().filter(q => q.team === 'G' && !T.keepers().includes(q));
  for(const p of T.players()){ p.vx = p.vy = 0; p.state = 'normal'; p.stateT = 0; p.noTouchT = 0; p.skill = null; p.takeOn = null; p.ob = null; }
  const c = R.find(q => q.role === 'ATT'), m = R.find(q => q.role === 'MID'), cb = R.find(q => q.role === 'DEF');
  for(const q of R){ const s = at(o.restU ?? 20, -14 + (q.num || 0) % 5 * 2); q.x = s.x; q.y = s.y; }
  for(const q of G){ const s = at(o.cu - 2, -17); q.x = s.x + (q.num || 0) % 4 * 40; q.y = 40; }
  let s = at(o.cu, 4); c.x = s.x; c.y = s.y; c.facing = { x: atk, y: 0 }; c.stamina = c.staminaCap = 1; c.stats = Object.assign({}, c.stats, { longPass: 9 });   // (the range to find the centre-back)
  s = at(o.mu, 10); m.x = s.x; m.y = s.y; s = at(o.bu, 6); cb.x = s.x; cb.y = s.y;
  const d = G[0]; s = at(o.cu + 7, 4); d.x = s.x; d.y = s.y;
  if(o.boxed){ s = at(o.cu - 2, 7); G[1].x = s.x; G[1].y = s.y; s = at(o.cu + 1, 1); G[2].x = s.x; G[2].y = s.y; }
  if(o.mids != null) for(const q of R) if(q !== c && q.role !== 'DEF'){ s = at(o.mids, 12 + (q.num || 0) % 4 * 3); q.x = s.x; q.y = s.y; }
  if(o.ahead){ s = at(o.ahead, -6); const f = R.find(q => q !== c && q.role !== 'DEF' && q !== m) || m; f.x = s.x; f.y = s.y; o.f = f; }
  if(T.controlled() && T.controlled().team === 'R') T.setCtl(G[3]);
  b.ownedBy = c; b.x = c.x + atk * 12; b.y = c.y; b.z = b.vz = b.vx = b.vy = 0; b.lastTouch = 'R'; b.thru = null;
  const read = on => { window.__terr = on; c.ob = { since: T.simNow() - (o.held || 0), seen: T.simNow() };
    if(o.from != null){ const x0 = c.x; c.x = at(o.from).x; T.obCtx(c, atk, gx); c.x = x0; }   // (the spell's been as far up as from)
    const C = T.obCtx(c, atk, gx), pv = q => { const p = q && T.obPassOpt(c, q, C); return p ? { v: p.v, ev: p.ev } : null; }, h = T.obHoldOpt(c, C, c.ob), cs = []; T.obCarryOpts(c, C, cs); const bk = cs.filter(o => atk * o.ux < -0.7).sort((a, b) => b.v - a.v)[0];
    return { u: C.u / T.MK, floor: T.obTerrAt(C.hi != null ? C.hi : C.u) / T.MK, boxed: C.boxed, here: C.vHere, cm: pv(m), cb: pv(cb), fw: o.f ? pv(o.f) : null, hold: { ev: h.ev, v: h.v, up: h.up }, back: bk ? { v: bk.v, to: (atk > 0 ? bk.ex : T.FW - bk.ex) / T.MK } : null }; };
  T.terrReset(); const off = read(false); T.terrReset(); const on = read(true); window.__terr = undefined; return { off, on }; };`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 } });
await ctx.addInitScript(STAR);
await ctx.addInitScript(() => { let vt = 0; window.requestAnimationFrame = cb => { setTimeout(() => { vt += 33; cb(vt); }, 0); return 0; }; });
const page = await ctx.newPage();
const rep = reporter(), { ok, info } = rep;
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(400);
await page.evaluate(SCENE);
const r2 = x => x == null ? x : +x.toFixed(3), ratio = (a, b) => a && b ? +(a.v / b.v).toFixed(2) : null, cut = S => S.off.cb && S.on.cb ? +((S.off.cb.v - S.on.cb.v) / S.on.here).toFixed(2) : null;

// --- THE LINE ---
const fl = await page.evaluate(() => { const T = window.__T, L = T.FW / T.MK, F = u => T.obTerrAt(u * T.MK) / T.MK; return { pitch: L, off: T.terrOn(), own: F(L / 2 - 2), half: F(L / 2 + 0.5), mid: F(L * 7 / 12), third: F(L * 2 / 3), deep: F(L * 0.85) }; });
info('the line, by where the ball is (m from their own goal): ' + JSON.stringify(Object.fromEntries(Object.entries(fl).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v]))));
ok(fl.off === true, 'on in the game (v326: the lab\'s G picked to go in; TERR_ON false in v324 and v325)');
const L = fl.pitch;
ok(fl.own < -1e6, 'in his own half, no line: a ball back is as it was');
ok(Math.abs((L / 2 + 0.5 - fl.half) - 30) < 1, 'just over halfway, a ball back may drop 30 m (' + (L / 2 + 0.5 - fl.half).toFixed(1) + ')');
ok(Math.abs((L * 7 / 12 - fl.mid) - 20) < 0.2, '...less the further up: halfway from there to their third, 20 m (' + (L * 7 / 12 - fl.mid).toFixed(1) + ')');
ok(Math.abs(fl.third - (L * 2 / 3 - 10)) < 0.2 && Math.abs(fl.deep - fl.third) < 0.01, 'from their third, and deeper in it, 10 m behind the line of their third (' + fl.third.toFixed(1) + ' m), wherever he is');

// --- FROM THEIR THIRD ---
const deep = await page.evaluate(() => window.__scene({ cu: 72, mu: 60, bu: 40 }));
info('their forward on it 72 m up (their third from 66.5), a midfielder free at 60 m, a centre-back free at 40 m: ' + JSON.stringify({ here: r2(deep.on.here), off: { cm: r2(deep.off.cm?.v), cb: r2(deep.off.cb?.v), hold: r2(deep.off.hold.ev) }, on: { cm: r2(deep.on.cm?.v), cb: r2(deep.on.cb?.v) }, floor: r2(deep.on.floor) }));
ok(cut(deep) > 0.7, 'all the way back to the centre-back, 16.5 m below the line: it costs him most of what the ball\'s worth where he is (' + cut(deep) + ' of it)');
ok(deep.on.cm && deep.off.cm && deep.on.cm.v >= deep.off.cm.v * 0.99, 'back to the midfielder just behind their third, above the line: worth no less (' + ratio(deep.on.cm, deep.off.cm) + ')');
ok(deep.on.cm.v > deep.on.cb.v * 1.5, '...so the midfielder is the ball back, not the centre-back (' + r2(deep.on.cm.v) + ' to ' + r2(deep.on.cb.v) + ')');
const box = await page.evaluate(() => window.__scene({ cu: 72, mu: 60, bu: 40, boxed: true }));
info('the same, two of ours on him: ' + JSON.stringify({ boxed: box.on.boxed, cut: cut(box) }));
ok(box.on.boxed && cut(box) > 0 && cut(box) < cut(deep) * 0.45, 'two on him, getting out of trouble, it costs him about a third of that (' + cut(box) + ', against ' + cut(deep) + ')');

// --- THREE SHORT BALLS BACK ---
const chain = await page.evaluate(() => window.__scene({ cu: 58, mu: 52, bu: 40, from: 74 }));
const fresh = await page.evaluate(() => window.__scene({ cu: 58, mu: 52, bu: 40 }));
info('on it at 58 m, the spell having been 74 m up: ' + JSON.stringify({ floor: r2(chain.on.floor), cb: cut(chain), cm: cut({ off: { cb: chain.off.cm }, on: { cb: chain.on.cm, here: chain.on.here } }) }) + '; the spell never higher: ' + JSON.stringify({ floor: r2(fresh.on.floor), cb: cut(fresh) }));
ok(Math.abs(chain.on.floor - fl.third) < 0.1 && cut(chain) > 0.5, 'back out of their third already, the spell having been in it: the line stays 10 m behind their third, and the ball on back to the centre-back costs him most of its worth (' + cut(chain) + ')');
ok(chain.on.back && chain.off.back && chain.on.back.to < chain.on.floor && (chain.off.back.v - chain.on.back.v) / chain.on.here > 0.3, '...and so does running it back below the line (to ' + (chain.on.back ? chain.on.back.to.toFixed(1) : '-') + ' m: ' + (chain.on.back ? ((chain.off.back.v - chain.on.back.v) / chain.on.here).toFixed(2) : '-') + ' of its worth)');
ok(fresh.on.floor < 40 && Math.abs(cut(fresh)) < 0.005, '...where a spell that never got higher than 58 m may go back to him (the line at ' + r2(fresh.on.floor) + ' m)');

// --- HIS OWN HALF, AND INTO THEIR THIRD ---
const own = await page.evaluate(() => window.__scene({ cu: 45, mu: 35, bu: 18 }));
ok(own.on.cb && Math.abs(ratio(own.on.cb, own.off.cb) - 1) < 0.005 && Math.abs(ratio(own.on.cm, own.off.cm) - 1) < 0.005, 'in his own half, no change: the ball back to the midfielder and the centre-back as they were (' + ratio(own.on.cm, own.off.cm) + ', ' + ratio(own.on.cb, own.off.cb) + ')');
const into = await page.evaluate(() => window.__scene({ cu: 58, mu: 48, bu: 30, ahead: 72 }));
info('from 58 m, a man free 72 m up: ' + JSON.stringify({ off: r2(into.off.fw?.v), on: r2(into.on.fw?.v) }));
ok(into.on.fw && into.off.fw && ratio(into.on.fw, into.off.fw) >= 1.08, 'a ball into their third is worth more (' + ratio(into.on.fw, into.off.fw) + ')');

// --- HOLDING IT UP ---
const up = await page.evaluate(() => window.__scene({ cu: 72, mu: 45, bu: 30, mids: 46, held: 1 }));
const there = await page.evaluate(() => window.__scene({ cu: 72, mu: 66, bu: 35, mids: 66, held: 1 }));
const two = await page.evaluate(() => window.__scene({ cu: 72, mu: 45, bu: 30, mids: 46, held: 1, boxed: true }));
const late = await page.evaluate(() => window.__scene({ cu: 72, mu: 45, bu: 30, mids: 46, held: 2.7 }));
info('holding it, a second in, 72 m up: ' + JSON.stringify({ behind: { up: r2(up.on.hold.up), off: r2(up.off.hold.ev), on: r2(up.on.hold.ev) }, upWithHim: r2(there.on.hold.up), twoOnHim: r2(two.on.hold.up), after: r2(late.on.hold.up) }));
ok(up.on.hold.up > 0.9 && up.on.hold.ev > up.off.hold.ev + 0.002, 'the men behind him still coming: holding it up is worth more (' + r2(up.off.hold.ev) + ' to ' + r2(up.on.hold.ev) + ')');
ok(there.on.hold.up === 0 && Math.abs(there.on.hold.ev - there.off.hold.ev) < 1e-9, 'with them up with him already, no holding it up');
ok(two.on.hold.up === 0, 'with two on him, no holding it up');
ok(late.on.hold.up === 0, 'and not past 2.5 s: then he has to do something with it');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
