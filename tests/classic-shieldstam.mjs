// FOOTBALL CLASSIC, SHIELDING TIRES HIM, AND A TIRED MAN IS WEAKER (v327).
// Strength goes with his legs as his speed does: legsOf, his stamina now and the ceiling the match has worn it down to
// (1 fresh, 0.64 at the very worst), so a tired man holds one of theirs off less well and is easier to barge. Shielding it
// (SKILL held, the stick left alone; or the computer, its back to a man on it) costs a little stamina, SHIELD_DRAIN of what
// running with it costs, where standing still with it gave him his breath back. Standing with it and not shielding, he
// still gets his breath back.
// On a copy of the game that lets the test step it a frame at a time, set the scene, hold SKILL and hear of every
// frame a man shields it.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={controlled:()=>controlled, players:()=>players, keepers:()=>keepers, ball:()=>ball, simNow:()=>simNow, atkOf, FW, YC, '
  + 'strengthOf, legsOf, holdStrength:c=>holdStrength(c), shieldCushion, drainCarryOf, staminaRecOf, runSpeedOf, get SHIELD_DRAIN(){ return SHIELD_DRAIN; }, hold:()=>holdMode, '
  + 'press:()=>{ skillG={t0:simNow, pts:[{x:500,y:300}], mouse:false}; }, release:()=>{ skillG=null; holdMode=null; }, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; oneTouch=null; ftAim=null; recvAuto=null; }};\n  const LAB_TITLE=');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick) return {ix:window.__stick.x, iy:window.__stick.y};\n');
patch('  function checkOffsideTouch(t){\n', '  function checkOffsideTouch(t){\n    if(window.__noOffside) return false;\n');
patch('      p.stamina=clamp(p.stamina - dt*drainCarryOf(p)*SHIELD_DRAIN, 0, p.staminaCap);',
      '      const s0=p.stamina; p.stamina=clamp(p.stamina - dt*drainCarryOf(p)*SHIELD_DRAIN, 0, p.staminaCap); if(window.__shD) window.__shD(p,s0);');   // (every frame a man shields it)
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-shieldstam-')), 'classic.html');
writeFileSync(copy, src);

const browser = await chromium.launch();
const rep = reporter(), { ok, info } = rep;
const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } }); await page.addInitScript(STAR);
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
// every frame 1/60 s on, whoever asks for it (the game, and the scenes below): the same run every time
await page.addInitScript(() => { let vt = 0, q = [], armed = false;
  window.requestAnimationFrame = cb => { q.push(cb); if(!armed){ armed = true; setTimeout(() => { armed = false; vt += 1000 / 60; const run = q; q = []; for(const f of run) f(vt); }, 0); } return 0; }; });
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { window.__noOffside = true; });
const f3 = n => +n.toFixed(3);

// --- STRENGTH GOES WITH HIS LEGS ---------------------------------------------------------------------------------------
const S = await page.evaluate(() => { const T = window.__T, p = T.players().find(q => q.team === 'G' && q !== T.controlled()), st0 = Object.assign({}, p.stats), out = [];
  p.stats = Object.assign({}, st0, { strength: 7 });
  const at = (s, c) => { p.stamina = s; p.staminaCap = c; return { s, c, str: T.strengthOf(p), legs: T.legsOf(p), run: T.runSpeedOf(p) * T.legsOf(p) }; };
  const fresh = at(1, 1); for(const [s, c] of [[1, 1], [0.3, 1], [1, 0.5], [0.3, 0.5], [0, 0.3]]) out.push(at(s, c));
  p.stats = st0; p.stamina = p.staminaCap = 1;
  return { fresh, rows: out.map(r => ({ s: r.s, c: r.c, str: r.str / fresh.str, spd: r.run / fresh.run })) }; });
info('strength and speed against fresh, Strength 7 (stamina, ceiling: strength, speed): ' + S.rows.map(r => r.s + '/' + r.c + ': ' + f3(r.str) + ', ' + f3(r.spd)).join('; '));
ok(S.rows.every(r => Math.abs(r.str - r.spd) < 1e-9), 'tired, he\'s weaker just as he\'s slower: his strength goes down with his stamina and the ceiling as his top speed does');
ok(Math.abs(S.rows[2].str - (0.74 + 0.26 * 0.5)) < 1e-9 && Math.abs(S.rows[1].str - (0.78 + 0.22 * 0.3)) < 1e-9 && f3(S.rows[4].str) <= 0.65 && S.rows[4].str >= 0.6,
  'the ceiling worn to half takes ' + Math.round(100 * (1 - S.rows[2].str)) + '% off it, his stamina down to 0.3 ' + Math.round(100 * (1 - S.rows[1].str)) + '%, the very worst about a third (' + f3(S.rows[4].str) + ' of fresh)');

// --- A TIRED MAN SHIELDS IT LESS WELL ----------------------------------------------------------------------------------
const W = await page.evaluate(() => { const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0];
  const st0 = Object.assign({}, p.stats), dst0 = Object.assign({}, d.stats);
  p.stats = Object.assign({}, st0, { strength: 7 }); d.stats = Object.assign({}, dst0, { strength: 5.5 });
  T.freeze(); p.x = T.FW / 2; p.y = T.YC; p.vx = p.vy = 0; p.sprint = false; p.facing = { x: atk, y: 0 }; p.state = 'normal'; d.state = 'normal'; d.x = p.x - atk * 27; d.y = p.y; d.leanOn = undefined; d.lean = 0;
  b.ownedBy = p; b.x = p.x + atk * 20; b.y = p.y; b.z = 0;
  const at = (s, c) => { p.stamina = s; p.staminaCap = c; return { hold: T.holdStrength(p), cu: T.shieldCushion(p, d, true) }; };
  const out = { fresh: at(1, 1), tired: at(0.2, 0.6) };
  p.stats = st0; d.stats = dst0; p.stamina = p.staminaCap = 1; return out; });
ok(W.tired.cu < W.fresh.cu * 0.75 && W.tired.hold < W.fresh.hold * 0.85,
  'a Strength 7 man with a 5.5 on his back: tired (stamina 0.2, ceiling 0.6) he holds him off ' + W.tired.cu.toFixed(1) + ' px past his body, fresh ' + W.fresh.cu.toFixed(1) + ' (planted, ' + f3(W.tired.hold) + ' against ' + f3(W.fresh.hold) + ')');

// --- SHIELDING COSTS HIM A LITTLE; STANDING WITH IT, HE GETS HIS BREATH BACK -------------------------------------------
const H = await page.evaluate(() => new Promise(res => { const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0], out = {};
  const st0 = Object.assign({}, p.stats);
  const reset = () => { T.freeze(); T.release(); window.__stick = null;
    for(const q of T.players()) if(q !== p && q !== d){ q.x = T.FW / 2 - atk * 600; q.y = 60; q.vx = q.vy = 0; q.noTouchT = 99; q.tackleCd = 99; }
    for(const k of T.keepers()) k.y = 30;
    p.x = T.FW / 2; p.y = T.YC; p.vx = p.vy = 0; p.facing = { x: atk, y: 0 }; p.state = 'normal'; p.skill = null; p.sprint = false; p.noTouchT = 0; p.stamina = 0.6; p.staminaCap = 1;
    p.stats = Object.assign({}, st0, { stamina: 5.5 }); d.state = 'normal';
    b.ownedBy = p; b.x = p.x + atk * 20; b.y = p.y; b.z = 0; b.vx = b.vy = 0; b.vz = 0; b.dribbler = null; b.dribbleGrace = 0; };
  const pin = () => { d.x = p.x - atk * 38; d.y = p.y; d.vx = d.vy = 0; d.noTouchT = 99; d.tackleCd = 99; };   // (one of theirs 1.5 m behind him, never going in)
  const run = (secs, each) => new Promise(r => { const t0 = T.simNow(); (function tick(){ const t = T.simNow() - t0; if(each) each(t); if(t < secs) return requestAnimationFrame(tick); r(); })(); });
  (async () => {
    reset(); pin(); T.press(); await run(0.2, pin); const s0 = p.stamina, t0 = T.simNow(); await run(3, pin);
    out.shield = { kind: T.hold() && T.hold().kind, own: T.ball().ownedBy === p, d: s0 - p.stamina, secs: T.simNow() - t0, want: T.drainCarryOf(p) * T.SHIELD_DRAIN };
    reset(); pin(); await run(0.2, pin); const s1 = p.stamina; await run(1, pin);
    out.stand = { kind: T.hold() && T.hold().kind, own: T.ball().ownedBy === p, d: p.stamina - s1 };
    T.release(); p.stats = st0; p.stamina = p.staminaCap = 1; res(out); })(); }));
info('shielding: ' + JSON.stringify(H));
ok(H.shield.kind === 'shield' && H.shield.own && H.shield.d > 0 && Math.abs(H.shield.d / H.shield.secs - H.shield.want) < H.shield.want * 0.1,
  'SKILL held, the stick left alone, one of theirs on his back: shielding it 3 s costs him ' + f3(H.shield.d) + ' of his stamina (' + f3(H.shield.want) + ' a second at Stamina 5.5, ' + Math.round(100 * 0.4) + '% of running with it) -- it gave him his breath back');
ok(!H.stand.kind && H.stand.own && H.stand.d > 0.2, '...standing with it, not shielding, he still gets his breath back (' + f3(H.stand.d) + ' in a second)');

// --- THE COMPUTER'S SHIELD TOO -------------------------------------------------------------------------------------------
const C = await page.evaluate(() => new Promise(res => { const T = window.__T, seen = { n: 0, down: 0, teams: {} };
  for(const q of T.players()){ q.noTouchT = 0; q.tackleCd = 0; }   // (the scenes above kept them off the ball)
  window.__shD = (p, s0) => { if(p === T.controlled()) return; seen.n++; if(p.stamina < s0 || s0 <= 0) seen.down++; seen.teams[p.team] = (seen.teams[p.team] || 0) + 1; };
  const t0 = T.simNow(); (function tick(){ if(T.simNow() - t0 < 90) return requestAnimationFrame(tick); window.__shD = null; res(seen); })(); }));
ok(C.n >= 20 && C.down === C.n, 'the computer\'s men shielding it, their backs to a man on them, tire too: ' + C.n + ' frames in 90 s of play (' + JSON.stringify(C.teams) + '), every one costing stamina');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
