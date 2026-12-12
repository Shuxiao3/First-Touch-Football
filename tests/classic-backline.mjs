// FOOTBALL CLASSIC, THE BACK LINE STAYS WHOLE (v292): their back three, your man on the ball 12 m in front of it in the
// middle, your striker on their line. With nobody else near him, the middle centre-back goes out to him and the other two
// close up as a back two across the middle he's left (one on your striker), not left 17 m apart on their spots; with one
// of their midfielders near him, the midfielder goes and the back three stays a line. Before, the middle man went out
// either way and the far one stayed wide. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, ball:()=>ball, FW, FH, YC, MK, atkOf, eng:t=>engMem[t]&&engMem[t].q, setC:p=>{ controlled=p; }, now:()=>simNow, '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-back-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(600);

// (mid: one of their midfielders 5 m from him, the rest of theirs 20 m and more away) -- a second of play, then where they are
const scene = mid => page.evaluate(async mid => { const T = window.__T, B = T.ball(), aG = T.atkOf('G'), M = T.MK;
  T.freeze(); const P = T.players(), G = P.filter(q => q.team === 'G'), R = P.filter(q => q.team === 'R');
  const rGoal = aG > 0 ? T.FW : 0, U = x => Math.abs(rGoal - x), role = q => (q.slotDef || q).role;
  const rDef = R.filter(q => role(q) === 'DEF').sort((a, b) => a.y - b.y), rMid = R.filter(q => role(q) === 'MID'), rAtt = R.filter(q => role(q) === 'ATT');
  const at = (q, u, y) => { q.x = rGoal - aG * u * M; q.y = y; q.vx = q.vy = 0; q.state = 'normal'; };
  rDef.forEach((q, i) => at(q, 22, T.YC + (i - 1) * 9 * M));
  rMid.forEach((q, i) => at(q, 55, T.YC + (i - 1) * 14 * M)); rAtt.forEach((q, i) => at(q, 60, T.YC + (i - 0.5) * 10 * M));
  if(mid) at(rMid[1], 37, T.YC + 4 * M);
  const car = G.find(q => (q.slotAtk || q).role === 'MID'), cf = G.find(q => (q.slotAtk || q).role === 'ATT');
  G.filter(q => q.role !== 'GK').forEach((q, i) => at(q, 50, 60 + i * 30));
  at(car, 34, T.YC); at(cf, 22.5, T.YC - M); car.facing = { x: aG, y: 0 };
  T.setC(car); B.x = car.x + aG * 14; B.y = car.y; B.z = 0; B.vx = B.vy = B.vz = 0; B.ownedBy = car; B.dribbler = car;
  const t0 = T.now(); while(T.now() - t0 < 1.0) await new Promise(r => requestAnimationFrame(r));
  const eng = T.eng('R'), rest = rDef.filter(q => q !== eng);
  let near = 1e9; for(const q of R) near = Math.min(near, Math.hypot(q.x - cf.x, q.y - cf.y) / M);
  return { eng: eng ? role(eng) : 'none', engMiddle: eng === rDef[1], gap: rest.length === 2 ? +(Math.abs(rest[0].y - rest[1].y) / M).toFixed(1) : null,
    middleOut: +((U(rDef[1].x) - Math.max(U(rDef[0].x), U(rDef[2].x))) / M).toFixed(1), cf: +near.toFixed(1),
    defs: rDef.map(q => (U(q.x) / M).toFixed(1) + '/' + ((q.y - T.YC) / M).toFixed(1)).join(' ') }; }, mid);
const alone = [], mid = [];
for(let i = 0; i < 3; i++){ alone.push(await scene(false)); mid.push(await scene(true)); }
info('nobody else near him: ' + JSON.stringify(alone) + ' -- a midfielder near: ' + JSON.stringify(mid));
ok(alone.every(r => r.engMiddle && r.gap != null && r.gap < 15 && r.cf < 3.5),
  'nobody else near him: the middle centre-back goes out (' + alone.map(r => r.defs).join(' | ') + ', depth/across in m), and the other two close up as a back two, '
  + alone.map(r => r.gap).join(', ') + ' m apart (they stood 17 on their spots), one on your striker (' + alone.map(r => r.cf).join(', ') + ' m)');
ok(mid.every(r => r.eng === 'MID' && r.middleOut < 5.5 && r.cf < 3.5),
  'a midfielder of theirs near him: he goes, and the back three stays a line (the middle one ' + mid.map(r => r.middleOut).join(', ') + ' m in front of the others), your striker marked ('
  + mid.map(r => r.cf).join(', ') + ' m)');

process.exitCode = rep.finish();
await browser.close();
