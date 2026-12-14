// FOOTBALL CLASSIC, TRANSITION (v322): a row in each of Tactics' panels for the five seconds after the ball changes hands.
// WITH THE BALL, after it's won back: PATIENT nobody sprints, into the attacking shape at a jog; BALANCED as before; QUICK
// the midfield and the forwards sprint into the space they see, the back line up without sprinting; ALL OUT everyone
// sprints upfield, the back line as far as DEF HEIGHT. WITHOUT THE BALL, after it's lost: BACK everyone back into shape at
// once, the man nearest the ball in front of it, nobody pressing; BALANCED as before; QUICK PRESS the men nearest the ball
// straight at it, the rest stepping up. Computer v computer matches (every man on the computer, a virtual clock), side G
// told one thing and then another, R on its defaults; counted in the five seconds each time. On a copy of the game that
// lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, ball:()=>ball, now:()=>simNow, atkOf, heldBy, FW, MK, over:()=>matchOver, setStyle, TAC, tiDefault, pressing, blockSpot, roleIn, TRW, TRL,\n'
  + '    setTI:(t,o)=>setTI(t,Object.assign(tiDefault(TAC[t].style),o))};\n  const LAB_TITLE=');
patch('\n    draw();\n', '\n    if(!window.__noDraw) draw();\n');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p===controlled&&!window.__aiAll){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');
patch('carry(p,dt,p===controlled?(hi.ix||hi.iy):true)', 'carry(p,dt,(p===controlled&&!window.__aiAll)?(hi.ix||hi.iy):true)');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-tr-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.addInitScript(() => { try{ const o = JSON.parse(localStorage.getItem('ftc_prefs') || '{}') || {}; o.diff = o.diff || 'star'; o.dk = 1; o.halfMin = 5; localStorage.setItem('ftc_prefs', JSON.stringify(o));
  localStorage.setItem('ft_exh', JSON.stringify({ you: 'ARS', opp: 'AVL' })); }catch(e){} });
await page.addInitScript(() => { let vt = 0; const ch = new MessageChannel(), q = [];
  ch.port1.onmessage = () => { const cbs = q.splice(0); vt += 33; for(const cb of cbs){ try{ cb(vt); }catch(e){} } };
  window.requestAnimationFrame = cb => { q.push(cb); if(q.length === 1) ch.port2.postMessage(0); return 0; }; });
const errs = []; page.on('pageerror', e => errs.push(e.message));
const kickOff = async () => { await page.goto('file://' + copy); await page.waitForTimeout(300);
  await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(300); };

// a match, G told ti: in G's five seconds after losing it (they on it) and after winning it (G on it), each frame --
// how many of G's outfield men sprint, whether G is pressing, how many are within 10 m of the ball, how far (m) G's men
// stand upfield of their places in the block (the nearest to the ball left out: he's on it) and how fast those more than
// 3 m upfield of theirs come back (m a second, toward their goal); and with it, how many of
// those off the ball sprint, the back line's and the rest, and the back line's highest man (m from G's goal)
const play = ti => page.evaluate(async ({ ti }) => { const T = window.__T; window.__noDraw = true; window.__aiAll = true;
  T.setStyle('G', 'neutral'); T.setStyle('R', 'neutral'); T.setTI('G', ti); T.setTI('R', {});
  const A = { lF: 0, spr: 0, press: 0, near: 0, cl: 0, off: 0, recS: 0, recN: 0, wF: 0, wspr: 0, wsprD: 0, wsprM: 0, defU: 0, defN: 0, wins: 0, losses: 0 };
  let prevW = -9, prevL = -9;
  await new Promise(res => { (function tick(){ if(T.over() || T.now() > 60 * 30) return res();
    const now = T.now(), c = T.heldBy(), aG = T.atkOf('G'), U = x => (aG > 0 ? x : T.FW - x) / T.MK, b = T.ball();
    if(T.TRW.G !== prevW){ if(T.TRW.G > now) A.wins++; prevW = T.TRW.G; } if(T.TRL.G !== prevL){ if(T.TRL.G > now) A.losses++; prevL = T.TRL.G; }
    const G = T.players().filter(p => p.team === 'G' && p.role !== 'GK');
    if(T.TRL.G > now && c && c.team === 'R'){ A.lF++; A.spr += G.filter(p => p.sprint).length; A.press += T.pressing('G') ? 1 : 0;
      A.near += G.filter(p => Math.hypot(p.x - c.x, p.y - c.y) < 10 * T.MK).length;
      A.cl += G.filter(p => { const d = Math.hypot(p.x - c.x, p.y - c.y); return d < 20 * T.MK && d > 0 && ((c.x - p.x) * p.vx + (c.y - p.y) * p.vy) / d / T.MK > 2; }).length;
      const rest = G.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(1);
      A.off += rest.reduce((s, p) => { const sp = T.blockSpot(p); return s + Math.max(0, U(p.x) - U(sp.x)); }, 0) / rest.length;
      for(const p of rest) if(U(p.x) - U(T.blockSpot(p).x) > 3){ A.recS += -aG * p.vx / T.MK; A.recN++; } }
    if(T.TRW.G > now && c && c.team === 'G'){ A.wF++; const off = G.filter(p => p !== c); A.wspr += off.filter(p => p.sprint).length;
      A.wsprD += off.filter(p => p.sprint && T.roleIn(p, 'atk') === 'DEF').length; A.wsprM += off.filter(p => p.sprint && T.roleIn(p, 'atk') !== 'DEF').length;
      const d = G.filter(p => T.roleIn(p, 'atk') === 'DEF'); if(d.length){ A.defU += Math.max(...d.map(p => U(p.x))); A.defN++; } }
    requestAnimationFrame(tick); })(); });
  const f = (x, n) => n ? +(x / n).toFixed(2) : 0;
  return { wins: A.wins, losses: A.losses, lost: { spr: f(A.spr, A.lF), press: f(A.press, A.lF), near10: f(A.near, A.lF), closing: f(A.cl, A.lF), off: f(A.off, A.lF), rec: f(A.recS, A.recN) },
    won: { spr: f(A.wspr, A.wF), sprDef: f(A.wsprD, A.wF), sprMid: f(A.wsprM, A.wF), defTop: f(A.defU, A.defN) } }; }, { ti });
const R = {};
for(const [k, v] of [['trD', 'bal'], ['trD', 'back'], ['trD', 'press'], ['trA', 'patient'], ['trA', 'quick'], ['trA', 'allout']]){ await kickOff(); R[k + ':' + v] = await play({ [k]: v }); info(k + ' ' + v + ': ' + JSON.stringify(R[k + ':' + v])); }
const B = R['trD:bal'], bk = R['trD:back'], qp = R['trD:press'], pa = R['trA:patient'], qk = R['trA:quick'], ao = R['trA:allout'];
ok(B.losses > 10 && B.wins > 10 && B.lost.press > 0 && B.lost.press < 0.9, `BALANCED, both rows (a match, a side on its defaults): it changes hands ${B.wins + B.losses} times, and pressing ${Math.round(B.lost.press * 100)}% of the five seconds after losing it -- when it comes to it, as before`);
ok(bk.lost.press === 0 && bk.lost.spr > B.lost.spr + 0.6 && bk.lost.rec > B.lost.rec * 1.1,
  `WITHOUT, BACK: nobody presses in the five seconds (${bk.lost.press}), more of them sprint (${bk.lost.spr} a moment, BALANCED ${B.lost.spr}) and those upfield of their places get back faster (${bk.lost.rec} m a second, BALANCED ${B.lost.rec})`);
ok(qp.lost.press > 0.9 && qp.lost.closing > B.lost.closing + 0.3,
  `WITHOUT, QUICK PRESS: pressing ${Math.round(qp.lost.press * 100)}% of the five seconds (BALANCED ${Math.round(B.lost.press * 100)}%), ${qp.lost.closing} men closing on the ball from within 20 m (BALANCED ${B.lost.closing}; within 10 m of it ${qp.lost.near10}, BALANCED ${B.lost.near10})`);
ok(pa.won.spr < 0.05, `WITH, PATIENT: nobody off the ball sprints in the five seconds after it's won (${pa.won.spr} a moment, BALANCED ${B.won.spr})`);
ok(qk.won.sprMid > B.won.sprMid + 0.5 && qk.won.sprDef < 0.1,
  `WITH, QUICK: the midfield and the forwards sprint (${qk.won.sprMid} a moment, BALANCED ${B.won.sprMid}), the back line doesn't (${qk.won.sprDef})`);
ok(ao.won.sprDef > B.won.sprDef + 0.3 && ao.won.sprMid > B.won.sprMid + 0.5 && ao.won.defTop > B.won.defTop + 3 && ao.won.defTop < 60 + 4,
  `WITH, ALL OUT: everyone sprints, the back line too (${ao.won.sprDef} of it a moment, the rest ${ao.won.sprMid}; BALANCED ${B.won.sprDef} and ${B.won.sprMid}), and its highest man higher (${ao.won.defTop} m, BALANCED ${B.won.defTop}), up to DEF HEIGHT (60 m) and no further`);
ok(!errs.length, 'no errors (' + errs.slice(0, 2).join(' | ') + ')');
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
