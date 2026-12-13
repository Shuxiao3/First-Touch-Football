// FOOTBALL CLASSIC, LET IT COME TO HIM (v292): your man on the run, a pass coming to him -- in his stride he knocks it on
// from his front foot, touching him, whatever his Ball control: not from the edge of his reach (v291: up to 1.65 m off his
// middle at Ball control 9, and knocked on from there -- it never came in to him, as if off a forcefield). One going past
// a metre beside him he takes at its nearest. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, ball:()=>ball, FW, FH, YC, MK, atkOf, now:()=>simNow, setC:p=>setControlled(p), '
  + 'freeze:()=>{ restartT=0; restartInfo=null; offsideT=0; offsidePass=null; scoredT=0; gkHold=null; kickT=0; kickBy=null; kickTo=null; skill=null; recvAuto=null; oneTouch=null; shotQ=null; }};\n  const LAB_TITLE=');
patch('    ball.dribbler=p; ball.dribbleGrace=0.85; ball.touchAt=simNow; ball.touchS=s; ball.touchSAt=simNow; ball.strideAt=simNow;',
  '    if(window.__met) window.__met(p, Math.hypot(ox,oy));\n    ball.dribbler=p; ball.dribbleGrace=0.85; ball.touchAt=simNow; ball.touchS=s; ball.touchSAt=simNow; ball.strideAt=simNow;');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-stride-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(800);
const aG = await page.evaluate(() => window.__T.atkOf('G')), fwd = aG > 0 ? 'ArrowRight' : 'ArrowLeft';
// (kind: 'at' a 33 m/s pass straight at him from 22 m, 'side' the same a metre across) -> where it was when he knocked it on,
// m off his middle; and the touching distance, his body and the ball
async function meet(kind, bc){
  await page.evaluate(([kind, bc]) => { const T = window.__T, B = T.ball(), aG = T.atkOf('G'), M = T.MK; T.freeze();
    const P = T.players(), st = P.find(q => q.team === 'G' && (q.slotAtk || q).role === 'MID');
    for(const q of P){ q.vx = q.vy = 0; if(q !== st && !q.isGK){ q.x = q.team === 'G' ? 100 : T.FW - 100; q.y = 60 + (P.indexOf(q) % 10) * 50; } }
    st.x = T.FW / 2 - aG * 10 * M; st.y = T.YC; st.facing = { x: aG, y: 0 }; st.state = 'normal'; st.noTouchT = 0; st.stats = Object.assign({}, st.stats, { ballControl: bc }); st.stamina = st.staminaCap = 1; T.setC(st);
    Object.assign(B, { ownedBy: null, dribbler: null, dribbleGrace: 0, z: 0, vz: 0, lastTouch: 'G', intendedRcv: st, shotT: 0, strideAt: null, x: st.x + aG * 22 * M, y: st.y + (kind === 'side' ? M : 0), vx: -aG * 700, vy: 0 });
    window.__m = null; window.__met = (p, d) => { if(p === st && !window.__m) window.__m = { d: d / M, touch: (p.r + B.r) / M, ahead: (B.vx - p.vx) * aG / M }; }; window.__st = st; }, [kind, bc]);
  await page.keyboard.down(fwd);
  const m = await page.evaluate(() => new Promise(res => { const T = window.__T, t0 = T.now(); (function tick(){ const m = window.__m, B = T.ball(), st = window.__st;
    if(m && T.now() - m.t0 > 0.15){ m.front = (B.x - st.x) * T.atkOf('G') / T.MK; return res(m); } if(m && m.t0 == null){ m.t0 = T.now(); m.v = Math.hypot(st.vx, st.vy) / T.MK; }
    if(T.now() - t0 > 3) return res(m); requestAnimationFrame(tick); })(); }));
  await page.keyboard.up(fwd);
  return m && { d: +m.d.toFixed(2), touch: +m.touch.toFixed(2), v: +m.v.toFixed(1), ahead: +m.ahead.toFixed(1), front: +m.front.toFixed(2) };
}
const R = {};
for(const [k, kind, bc] of [['bc2', 'at', 2], ['bc5', 'at', 5], ['bc9', 'at', 9], ['side', 'side', 5]]){ R[k] = []; for(let i = 0; i < 2; i++) R[k].push(await meet(kind, bc)); }
info('knocked on in his stride (m off his middle, touching at; his pace m/s; how much quicker than him it goes on, m/s; m in front of him 0.15 s on): ' + JSON.stringify(R));
const at = ['bc2', 'bc5', 'bc9'].flatMap(k => R[k]);
// (v302: footWait meets it at his foot, STRIDE_FOOT off his body, the moment it gets there -- while he is still running in -- so 0.2 m, not 0.15)
ok(at.every(m => m && m.d <= m.touch + 0.2), 'straight at him on the run, it comes in to his foot before he knocks it on -- ' + at.map(m => m && m.d).join(', ') + ' m off his middle at Ball control 2, 5 and 9 (touching at ' + (at[0] && at[0].touch) + '; v291: 1.11, 1.38, 1.65)');
ok(R.side.every(m => m && m.d <= 1.1), 'going past a metre beside him, he takes it at its nearest (' + R.side.map(m => m && m.d).join(', ') + ' m; v291: 1.39, as it got into his reach)');
ok([...at, ...R.side].every(m => m && m.v > 3 && m.ahead > 0.5 && m.front > 0.5), 'and knocks it on ahead of him in his stride, quicker than he\'s going (' + [...at, ...R.side].map(m => m && m.ahead).join(', ') + ' m/s more; ' + [...at, ...R.side].map(m => m && m.front).join(', ') + ' m in front 0.15 s on)');

process.exitCode = rep.finish();
await browser.close();
