// FOOTBALL CLASSIC, SNATCHED (v292): a ball struck first time as it comes across him -- a low cross volleyed -- is harder
// to keep down and on target than one rolled to his feet: it goes off line, it comes off slower, and now and then he
// snatches at it, wide, or skies it over the bar. Headers aside. And through on his own on the keeper, a man snatches at it
// now and then too (by his composure in front of goal): in v291 one-on-ones were nearly always goals.
// On a copy of the game that lets the test strike the ball itself, hundreds of times over: where each strike's line
// crosses their goal line (on target, wide, over) and how fast it goes.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, ball:()=>ball, FW, FH, YC, MK, GOAL_W, GOAL_H, atkOf, setC:p=>setControlled(p), fts:()=>firstTimeShot(), shoot:(p,a,aim,ch)=>shootAt(p,a,aim,ch), stop:()=>{ endCurve(); }, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; matchClock=0; oneTouch=null; shotQ=null; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-snatch-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);
const N = 300;
const R = await page.evaluate((n) => { const T = window.__T, B = T.ball(), aG = T.atkOf('G'), M = T.MK, gx = aG > 0 ? T.FW : 0; T.freeze();
  const P = T.players(), st = P.find(q => q.team === 'G' && (q.slotAtk || q).role === 'ATT'), d = P.find(q => q.team === 'R' && q.role === 'DEF');
  st.stats = Object.assign({}, st.stats, { shotAcc: 6, compFinal: 6, composure: 6, shotPower: 6 }); T.setC(st);
  for(const q of P) if(q !== st && q !== d && !q.isGK){ q.x = T.FW / 2; q.y = 30 + 10 * P.indexOf(q); q.vx = q.vy = 0; }
  const cross = (g, M0) => { const t = (gx - B.x) / B.vx, y = B.y + B.vy * t, z = B.z + B.vz * t - 260 * t * t;
    g.v += Math.hypot(B.vx, B.vy) / M; if(Math.abs(y - T.YC) > T.GOAL_W / 2) g.wide++; else if(z > T.GOAL_H) g.over++; else g.on++; };
  const pc = g => ({ on: Math.round(100 * g.on / n), wide: Math.round(100 * g.wide / n), over: Math.round(100 * g.over / n), pace: +(g.v / n).toFixed(1) });
  // (one of theirs between him and the posts, 5 m out, or (clear) well away: his line is all that's measured, so he
  // blocks nothing -- he only makes it not a one-on-one)
  const place = (clear) => { d.x = clear ? T.FW / 2 : gx - aG * 5 * M; d.y = clear ? 30 : T.YC; d.vx = d.vy = 0; };
  const out = {};
  // FIRST TIME, 11 m out: [label, ball's velocity px/s, its height px]
  for(const [k, vx, vy, z] of [['firm low cross, 15 m/s', 0, 330, 4], ['knee high cross', 0, 380, 14], ['rolled to him, 5 m/s', -aG * 110, 0, 0]]){
    const g = { on: 0, wide: 0, over: 0, v: 0 }; place(false);
    for(let i = 0; i < n; i++){ T.freeze();
      st.x = gx - aG * 11 * M; st.y = T.YC + 1.5 * M; st.vx = st.vy = 0; st.state = 'normal'; st.noTouchT = 0; st.facing = { x: aG, y: 0 };
      Object.assign(B, { ownedBy: null, dribbler: null, x: st.x + aG * 18, y: st.y - Math.sign(vy || 1) * 6, z, vz: 0, vx, vy, shotT: 0, lastTouch: 'G' });
      T.fts(); T.stop(); cross(g); }
    out[k] = pc(g); }
  // ONE-ON-ONE, 13 m out at the keeper, the ball at his feet, a firm shot aimed for a corner: clear, and with one of theirs
  // in the way
  for(const clear of [true, false]){ const g = { on: 0, wide: 0, over: 0, v: 0 }; place(clear);
    for(let i = 0; i < n; i++){ T.freeze();
      st.x = gx - aG * 13 * M; st.y = T.YC + 2 * M; st.vx = st.vy = 0; st.state = 'normal'; st.noTouchT = 0; st.facing = { x: aG, y: 0 };
      Object.assign(B, { ownedBy: st, dribbler: null, x: st.x + aG * 18, y: st.y, z: 0, vz: 0, vx: 0, vy: 0, shotT: 0, lastTouch: 'G' });
      T.shoot(st, aG, i % 2 ? 0.7 : -0.7, 0.7); T.stop(); cross(g); }
    out[clear ? 'one-on-one' : 'a man in the way'] = pc(g); }
  return out; }, N);
info('per ' + N + ' strikes, Shot accuracy and composure 6 (on target / wide / over, %; pace m/s): ' + JSON.stringify(R));
const F = R['firm low cross, 15 m/s'], K = R['knee high cross'], Ro = R['rolled to him, 5 m/s'], O = R['one-on-one'], W = R['a man in the way'];
ok(F.on <= 62 && F.over >= 5 && F.pace < 26, 'a low cross volleyed first time: on target ' + F.on + '% (v291: 76%), skied over ' + F.over + '% (v291: none), at ' + F.pace + ' m/s (v291: 29)');
ok(K.on <= 60 && K.over >= 5, 'knee high across him: on target ' + K.on + '% (v291: 70%), over ' + K.over + '%');
ok(Ro.on >= 65 && Ro.on >= F.on + 10, 'rolled to his feet it\'s still the easy one: on target ' + Ro.on + '% (v291: 71%)');
const snatch = (O.wide + O.over) - (W.wide + W.over);
ok(snatch >= 6 && snatch <= 25 && O.over >= 3, 'through on his own he snatches at it now and then: ' + (O.wide + O.over) + '% off target against ' + (W.wide + W.over) + '% with one of theirs in the way, ' + O.over + '% of it over the bar');

process.exitCode = rep.finish();
await browser.close();
