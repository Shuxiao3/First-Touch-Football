// FOOTBALL CLASSIC, RUNS IN BEHIND (v79, as coached from the runs page): the runs go as a pass is played forward to a
// team-mate, not once he has it (ANTICIPATION) -- the runner gets to their line and waits there till the ball's arrived,
// then goes; a run carries on when the ball's moved on to another team-mate who can still find him; a wide man runs into
// the gap in their line in his own channel, not off towards a bigger one on the far side; a run that would land near their
// goal goes in towards it, into the box, not on down the line; the man who's just played it forward goes again; a
// forward's run across their line takes a midfielder into the lane it emptied, the midfield going forward (THE THIRD MAN -- v161: set
// on the engine, as it can't be told any more); the
// ball through to the box (or near it, in the middle) takes the wide men in at the back post. YOUR THROUGH BALL (v80, v81):
// into the runner's path, where he's already going, the drag only leaning it (a third of its angle off his line, 15 degrees
// at most); a man standing still gets it where the drag points. A BALL OVER HIS HEAD (v81): played on ahead of a man on
// his way, he runs on to it -- he doesn't turn round to watch it come -- and gets it; one through along the grass that
// catches him up he takes in his stride. The plan's jobs read straight off a scene set up in a match. On a copy of the game that lets the test set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, PA_HW, atkOf, posOf, own, teamPlan, PLAN:()=>PLAN, mkPlanState, TI:()=>TI, tiDefault, '
  + 'runGap, backlineGap, offsideLineX, heldBy, holderOf, thruDir, thruBall, screenDirToPitch, watchBall, onAhead, inStride, controlled:()=>controlled, setControlled, EXH, simNow:()=>simNow, setStyle, setTeamForm, '
  + 'reset:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; for(const t of ["G","R"]){ PLAN[t]=mkPlanState(); playEye[t].t=-9; ballEye[t].t=-9; } '
  + 'for(const c of [blockCache,endsCache,markCache,swarmCache]){ c.G=null; c.R=null; } for(const t of ["G","R"]){ Object.assign(pressSt[t],{until:-9,cd:-9,t:-1,on:false,swarm:-9}); transitionT[t]=0; } '
  + 'for(const q of players){ q.runSeen=null; q.runCd=0; q.gapRun=0; } ball.thru=null; ball.intendedRcv=null; ball.passerRef=null; simNow+=0.5; }, '
  + 'adv:dt=>{ simNow+=dt; for(const c of [blockCache,endsCache,markCache,swarmCache]){ c.G=null; c.R=null; } }, '
  // (v167: there's no lofted through ball now; a long ball up over him from behind -- the keeper's long ball still flies
  // so -- struck by hand on the lofted through ball's flight, to the spot ahead of him a through ball goes to)
  + 'longBall:(p,mate,drag)=>{ const u=thruDir(mate,screenDirToPitch(drag.dx,drag.dy,mate.y)), lead=clamp(120+dist(p,mate)*0.15,130,230)*P.thruLead.val, L={x:clamp(mate.x+u.x*lead,30,FW-30), y:clamp(mate.y+u.y*lead,30,FH-30)}; '
  + 'let dx=L.x-ball.x, dy=L.y-ball.y; const d=Math.hypot(dx,dy)||1; dx/=d; dy/=d; const tA=clamp(dist(mate,L)/sprintSpeedOf(mate),0.7,1.5)*P.loftHang.val, vh=loftVh(d,tA); '
  + 'ball.vx=dx*vh; ball.vy=dy*vh; ball.vz=260*tA; ball.lob={x:dx,y:dy}; ball.ownedBy=null; ball.curveSpinT=0; ball.arcK=0; ball.thruCurl=0; p.noTouchT=0.3; ball.lastTouch=p.team; '
  + 'ball.intendedRcv=mate; ball.rcvRunner=false; ball.passerRef=p; ball.thru={x:L.x,y:L.y,until:simNow+tA+1.5}; }};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-runs-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
// Liverpool (3-2-3 with the ball) v Manchester City (3-3-2 without it: v124, nine a side -- its own 4-3-1 has a back four,
// and the scenes are a back three's), both BALANCED
await page.evaluate(() => { const T = window.__T; T.EXH.you = 'LIV'; T.EXH.opp = 'MCI'; localStorage.removeItem('ft_clubsq'); });
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1500);
await page.evaluate(() => { const T = window.__T; T.setStyle('G', 'neutral'); T.setStyle('R', 'neutral'); T.setTeamForm('R', 'def', '3-3-2'); });
// (v118: an archetype has habits of its own -- a target man hardly runs, a false nine always drops in: the scenes below are
// the side's runs as such, so Liverpool's men are given archetypes with none to speak of -- wingers, a complete forward,
// playmakers, ball-playing centre-backs)
await page.evaluate(() => { const T = window.__T, A = { W: 'winger', ST: 'complete', CM: 'playmaker', CB: 'ballplayer', FB: 'fullback', WM: 'widemid' };
  for(const q of T.players()) if(q.team === 'G' && A[T.posOf(q, 'atk')]) q.style = A[T.posOf(q, 'atk')]; });
await page.evaluate(() => { const T = window.__T, M = T.MK, L = T.FW / M;
  // a man at (u m from his own goal, w m across: + toward y=FH) -- Liverpool's, who attack in these scenes, as far from
  // City's goal as on the 99.75 m pitch the scenes were set on (v125: it's 105 m long)
  const sh = t => t === 'G' ? L - 99.75 : 0;
  window.__at = (q, u, w) => { const a = T.atkOf(q.team); u += sh(q.team); q.x = a > 0 ? u * M : T.FW - u * M; q.y = T.YC + w * M; q.vx = q.vy = 0; q.state = 'normal'; q.runTarget = null; q.runCd = 0; q.gapRun = 0; q.facing = { x: a, y: 0 }; };
  window.__uw = (team, x, y) => { const a = T.atkOf(team); return [+((a > 0 ? x : T.FW - x) / M - sh(team)).toFixed(1), +((y - T.YC) / M).toFixed(1)]; };
  window.__men = team => T.players().filter(q => q.team === team && !q.benched);
  window.__by = (team, pos, ph, i) => window.__men(team).filter(q => T.posOf(q, ph || 'atk') === pos).sort((a, b) => a.homeY - b.homeY)[i || 0];
  // (v112: instructions are the team's -- its lines' -- not a man's: TEAM.G.<key> = setting; cleared, the side's style's own)
  window.__ti = (k, v) => { T.TI().G[k] = v; };
  window.__clearIns = () => { for(const t of ['G', 'R']){ const d = T.tiDefault('neutral'); for(const k in d) T.TI()[t][k] = d[k]; for(const k of ['druns', 'mruns', 'aruns', 'wide']) delete T.TI()[t][k]; } };   // (v161: a line's runs with the ball are an engine setting now, set here and there to try it -- back to the style's)
  // City's block: three across their line (u from their goal), three in front of it, the forwards up; their keeper on his line
  window.__city = (uLine, ws, uMid) => { const R = window.__men('R'), back = R.filter(q => T.posOf(q, 'def') === 'CB'), rest = R.filter(q => !back.includes(q));
    back.forEach((q, i) => window.__at(q, uLine, ws[i]));
    rest.forEach((q, i) => i < 3 ? window.__at(q, uMid, [-22, 0, 22][i]) : window.__at(q, 62, i === 3 ? 0 : -16));   // (a second forward out of the scenes' way)
    const k = T.keepers().find(q => q.team === 'R'); window.__at(k, 1, 0); };
  // Liverpool deep, out of it (their back two, the men not in the scene). (v192: their Long passing -- how far a man on the
  // ball can find a run -- set at 8, as most of their side had before the playstyle sheet came down: the scenes are about
  // the runs, built round passers who can find them, not about this season's numbers)
  window.__liv = () => { window.__men('G').forEach((q, i) => { window.__at(q, 22, -20 + i * 7); if(q.stats && q.role !== 'GK') q.stats.longPass = 8; }); };
  // the ball at q's feet, facing up the pitch
  window.__give = q => { const B = T.ball(), a = T.atkOf(q.team); B.x = q.x + a * 14; B.y = q.y; B.z = 0; B.vx = B.vy = B.vz = 0; B.thru = null; T.own(q, 14, true); };
  // the ball played by p to q, on its way (from p's feet, 600 px/s along the ground)
  window.__pass = (p, q, thru) => { const B = T.ball(), a = T.atkOf(p.team); B.ownedBy = null; B.dribbler = null; B.x = p.x + a * 20; B.y = p.y; B.z = 0; B.vz = 0;
    const tx = thru ? thru.x : q.x, ty = thru ? thru.y : q.y, dx = tx - B.x, dy = ty - B.y, d = Math.hypot(dx, dy) || 1; B.vx = dx / d * 600; B.vy = dy / d * 600;
    B.intendedRcv = q; B.passerRef = p; B.lastTouchP = p; B.lastTouch = p.team; B.shotT = 0; B.shotBy = null; B.crossT = 0; B.thru = thru ? { x: tx, y: ty, until: T.simNow() + 2 } : null; p.noTouchT = 0.3; };
  // the plan's jobs for Liverpool, and the runs: [name, pos, job, u, w]
  window.__plan = () => { const S = T.teamPlan('G', 1 / 60), out = [];
    for(const [q, a] of S.jobs) out.push({ q: q.pname || q.name, pos: T.posOf(q, 'atk'), job: a.job, u: window.__uw('G', a.x, a.y)[0], w: window.__uw('G', a.x, a.y)[1] });
    return { jobs: out, runs: S.runs.map(R => ({ q: R.p.pname || R.p.name, pos: T.posOf(R.p, 'atk'), wait: !!R.wait, third: !!R.third })), uol: window.__uw('G', T.offsideLineX('G'), 0)[0] }; };
  window.__nm = q => q.pname || q.name; });

const show = r => r.jobs.filter(j => ['RUN', 'BACKPOST', 'PIN', 'WIDTH', 'INSIDE', 'SUPPORT', 'LATE', 'POCKET'].includes(j.job)).map(j => `${j.q} ${j.pos} ${j.job} ${j.u},${j.w}`).join(' | ');

// --- ANTICIPATION: a centre-back plays it forward to a midfielder; the forward goes as it's played, waits on their line ----
let r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(28, [-10, 2, 12], 40);
  const cb = window.__by('G', 'CB', 'atk', 0), cm = window.__by('G', 'CM', 'atk', 1), st = window.__by('G', 'ST'), wl = window.__by('G', 'W', 'atk', 0), wr = window.__by('G', 'W', 'atk', 1);
  window.__at(cb, 38, -4); window.__at(cm, 54, 6); window.__at(st, 63, -3); window.__at(wl, 60, -27); window.__at(wr, 60, 27);
  window.__pass(cb, cm);
  const inFlight = window.__plan(), held = T.heldBy();
  // and once it's arrived at his feet
  window.__give(cm); T.adv(0.8); const there = window.__plan();
  // the same, played back to the centre-back instead: no runs for that
  T.reset(); window.__liv(); window.__city(28, [-10, 2, 12], 40);
  window.__at(cb, 38, -4); window.__at(cm, 54, 6); window.__at(st, 63, -3); window.__at(wl, 60, -27); window.__at(wr, 60, 27);
  window.__pass(cm, cb); const back = window.__plan();
  return { inFlight, held: held ? window.__nm(held) : null, cm: window.__nm(cm), there, back }; });
info('a pass on its way to the midfielder: ' + JSON.stringify(r.inFlight.runs) + ' (their line ' + r.inFlight.uol + ' m) -- ' + show(r.inFlight));
info('...once he has it: ' + JSON.stringify(r.there.runs) + ' -- ' + show(r.there));
const runIn = r.inFlight.jobs.filter(j => j.job === 'RUN'), runThere = r.there.jobs.filter(j => j.job === 'RUN');
ok(r.held === r.cm && r.inFlight.runs.length >= 1 && r.inFlight.runs.every(R => R.wait) && runIn.length >= 1, `the ball on its way to him (${r.held}): ${r.inFlight.runs.map(R => R.q + ' ' + R.pos).join(', ')} goes as it's played (it was: nobody, till he had it)`);
ok(runIn.every(j => j.u <= r.inFlight.uol + 0.2), `...up to their line (${r.inFlight.uol} m) and waits on it, onside, while it's on its way (${runIn.map(j => j.u).join(', ')} m)`);
ok(runThere.length >= 1 && runThere.some(j => j.u > r.there.uol + 5), `the ball at his feet: he goes, beyond their line (${runThere.map(j => j.u).join(', ')} m, their line ${r.there.uol})`);
ok(r.back.runs.length === 0, `played back to the centre-back: no run for that (${JSON.stringify(r.back.runs)})`);

// --- A RUN CARRIES ON when the ball goes to a man who can still find him; one who can't, it's off ----------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(28, [-10, 2, 12], 40);
  const cb = window.__by('G', 'CB', 'atk', 0), cms = [window.__by('G', 'CM', 'atk', 0), window.__by('G', 'CM', 'atk', 1)], st = window.__by('G', 'ST'), wr = window.__by('G', 'W', 'atk', 1), wl = window.__by('G', 'W', 'atk', 0);
  window.__at(cb, 30, 0); window.__at(cms[0], 50, -8); window.__at(cms[1], 54, 6); window.__at(st, 63, -3); window.__at(wl, 45, -27); window.__at(wr, 60, 27);
  window.__give(cms[1]); const a = window.__plan(); const runner = a.runs[0] && a.runs[0].q;
  T.adv(0.05); window.__pass(cms[1], cms[0]); const b = window.__plan();        // on to the other midfielder, 14 m away
  T.adv(0.05); window.__pass(cms[0], cb); const c = window.__plan();            // and back to the centre-back, 20 m behind him
  return { runner, a: a.runs, b: b.runs, c: c.runs }; });
info('runs: on the ball ' + JSON.stringify(r.a) + ', passed on ' + JSON.stringify(r.b) + ', passed back ' + JSON.stringify(r.c));
ok(r.runner && r.b.some(R => R.q === r.runner), `${r.runner} goes on the midfielder's ball, and keeps going when it's moved on to the other one, who can still find him (it was: called off)`);

// --- HIS OWN CHANNEL: a wide man's gap is the one he's in, not a bigger one on the far side ----------------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(29, [-8, 6, 18], 40);
  const wr = window.__by('G', 'W', 'atk', 1); window.__at(wr, 58, 29);
  const g0 = T.backlineGap('G', wr.y), g1 = T.runGap('G', wr, null), w = y => +((y - T.YC) / T.MK).toFixed(1);
  return { old: g0 && w(g0.y), now: g1 && w(g1.y), at: 29 }; });
info('the right winger\'s gap (him 29 m across): ' + JSON.stringify(r));
ok(r.old !== null && Math.abs(r.old - 29) > 17 && r.now !== null && Math.abs(r.now - 29) < 4, `out wide (29 m across), his run's in his own channel (${r.now} m) -- not off at the far side's bigger gap (${r.old} m), which ruled him out`);

// --- NEAR THEIR GOAL, IN TOWARDS IT: a wide man's run that'd land near their goal goes into the box ----------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(17, [-12, -2, 6], 27);
  const cm = window.__by('G', 'CM', 'atk', 1), st = window.__by('G', 'ST'), wr = window.__by('G', 'W', 'atk', 1), wl = window.__by('G', 'W', 'atk', 0);
  window.__at(cm, 66, 11); window.__at(st, 64, -12); window.__at(wl, 55, -28); window.__at(wr, 74, 26);
  st.runCd = 9; wl.runCd = 9;   // (him the only one to go: the others just gone, and not yet ready to go again)
  wr.stats.offIQ = Math.max(wr.stats.offIQ, 5.5);   // (v229: his Off IQ the 5.5 he had before every stat came down a point -- from there up he sees a run at once, runSeeOf: the scene's about where it lands)
  window.__give(cm); const p = window.__plan(); const run = p.jobs.find(j => j.job === 'RUN'); return { run, p, runs: p.runs, uol: p.uol }; });
info('their line 17 m out, the right winger 26 m across: ' + show(r.p));
ok(r.run && r.run.pos === 'W' && Math.abs(r.run.w) < 26 - 4, `his run goes in towards their goal, not on down his touchline: landing ${r.run && r.run.w} m across (he's 26 m across)`);

// --- HE GOES AGAIN: the man who's just played it forward is the one to run -----------------------------------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(26, [-14, 2, 14], 36);
  const wl = window.__by('G', 'W', 'atk', 0), st = window.__by('G', 'ST'), wr = window.__by('G', 'W', 'atk', 1), cms = [window.__by('G', 'CM', 'atk', 0), window.__by('G', 'CM', 'atk', 1)];
  window.__at(wl, 63, -8); window.__at(st, 70, -1); window.__at(wr, 58, 29); window.__at(cms[0], 50, -10); window.__at(cms[1], 52, 10);
  window.__pass(wl, st); const p = window.__plan(); return { runs: p.runs, wl: window.__nm(wl), p }; });
info('the left winger plays it forward to the striker: ' + JSON.stringify(r.runs) + ' -- ' + show(r.p));
ok(r.runs.length >= 1 && r.runs[0].q === r.wl, `the man who played it forward (${r.wl}) goes again, first (runs: ${r.runs.map(R => R.q).join(', ')})`);

// --- THE THIRD MAN: a forward's run across their line, and a midfielder told to run in behind goes into his lane ----------
r = await page.evaluate(() => { const T = window.__T; const go = runIns => { T.reset(); window.__clearIns(); window.__liv(); window.__city(28, [-10, 2, 25], 40);
    const cb = window.__by('G', 'CB', 'atk', 0), st = window.__by('G', 'ST'), wl = window.__by('G', 'W', 'atk', 0), wr = window.__by('G', 'W', 'atk', 1);
    const h = T.holderOf('G'), all = window.__men('G').filter(q => T.posOf(q, 'atk') === 'CM'), cms = [all.find(q => q === h) || all[0], all.find(q => q !== h) || all[1]];   // (the holder plays it; the other's the third man)
    window.__at(cb, 36, 0); window.__at(cms[0], 52, -6); window.__at(cms[1], 60, 12); window.__at(st, 66, 19); window.__at(wl, 50, -28); window.__at(wr, 50, 30);
    window.__ti('aruns', 'run'); window.__ti('wmove', 'feet');   // (the forwards IN BEHIND, the wingers BALL AT FEET -- v284: WINGER RUNS, the one on the ball's side)
    if(runIns) window.__ti('mruns', 'fwd');                      // (the midfield told to GET FORWARD: the one who isn't holding goes)
    window.__give(cms[0]); const p = window.__plan(); return { runs: p.runs, jobs: p.jobs.filter(j => j.job === 'RUN'), cm: window.__nm(cms[1]), st: window.__nm(st), stAt: 19 }; };
  return { run: go(true), bal: go(false) }; });
info('third man (told to run in behind): ' + JSON.stringify(r.run.runs) + ' ' + JSON.stringify(r.run.jobs) + ' | balanced: ' + JSON.stringify(r.bal.runs));
const third = r.run.runs.find(R => R.third), thirdJob = third && r.run.jobs.find(j => j.q === third.q), stJob = r.run.jobs.find(j => j.q === r.run.st);
ok(stJob && Math.abs(stJob.w - r.run.stAt) > 5 && third && third.q === r.run.cm && thirdJob && Math.abs(thirdJob.w - r.run.stAt) < 3,
  `the striker runs in across their line (to ${stJob && stJob.w} m across, from ${r.run.stAt}), and ${r.run.cm}, the midfield told to GET FORWARD, goes into the lane he left (${thirdJob && thirdJob.w} m across)`);
ok(!r.bal.runs.some(R => R.third), `the midfield BALANCED, he doesn't: he gives the man on the ball a pass instead (runs: ${r.bal.runs.map(R => R.q).join(', ')})`);

// --- IN AT THE BACK POST: a ball through to the edge of their box, in the middle -- the wide men go in --------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(24, [-8, 2, 12], 34);
  const cm = window.__by('G', 'CM', 'atk', 1), st = window.__by('G', 'ST'), wl = window.__by('G', 'W', 'atk', 0), wr = window.__by('G', 'W', 'atk', 1);
  window.__at(cm, 64, 4); window.__at(st, 72, -2); window.__at(wl, 62, -28); window.__at(wr, 62, 28);
  const a = T.atkOf('G'), tx = a > 0 ? T.FW - 19 * T.MK : 19 * T.MK;   // (19 m out from their goal)
  window.__pass(cm, st, { x: tx, y: T.YC - 2 * T.MK }); const p = window.__plan();
  return { w: p.jobs.filter(j => j.pos === 'W'), p }; });
info('a ball through to the striker, 19 m out in the middle: ' + show(r.p));
ok(r.w.length === 2 && r.w.every(j => j.job === 'BACKPOST' && Math.abs(j.w) < 14), `both wide men go in at the back post, in the box, not out on their touchlines (${r.w.map(j => j.job + ' ' + j.u + ',' + j.w).join(' / ')})`);

// --- YOUR THROUGH BALL: into his path, the drag only leaning it ------------------------------------------------------------
r = await page.evaluate(() => { const T = window.__T, deg = (a, b) => Math.round(Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y))) * 57.3), side = (a, b) => Math.sign(a.x * b.y - a.y * b.x);
  T.reset(); window.__clearIns(); window.__liv(); window.__city(28, [-10, 2, 12], 40);
  const cm = window.__by('G', 'CM', 'atk', 1), w = window.__by('G', 'W', 'atk', 1), a = T.atkOf('G');
  window.__at(cm, 52, 0); window.__at(w, 60, 20);
  // him on a run: in behind, on a diagonal in towards goal (his landing past their line, 12 m across)
  const u82 = 82 + T.FW / T.MK - 99.75, L = { x: a > 0 ? u82 * T.MK : T.FW - u82 * T.MK, y: T.YC + 12 * T.MK }, gl = Math.hypot(L.x - w.x, L.y - w.y), g = { x: (L.x - w.x) / gl, y: (L.y - w.y) / gl };   // (82 m on the 99.75 m pitch)
  w.runTarget = { x: L.x, y: L.y, lx: L.x, ly: L.y }; w.vx = g.x * 200; w.vy = g.y * 200;
  const flick = ang => { const c = Math.cos(ang), s = Math.sin(ang); return { x: g.x * c - g.y * s, y: g.x * s + g.y * c }; };   // (a drag, on the pitch, that far off his line)
  const out = {};
  for(const [k, ang] of [['along', 0], ['20', 20], ['across', 90], ['back', 170]]){ const u = flick(ang / 57.3), d = T.thruDir(w, u); out[k] = { off: deg(d, g), lean: side(g, d), toward: side(g, u) }; }
  // standing still: the drag's way
  w.runTarget = null; w.vx = w.vy = 0; const u = flick(70 / 57.3), d0 = T.thruDir(w, u); out.still = { off: deg(d0, u) };
  // the whole pass, a real drag across his run: where it's played to
  w.runTarget = { x: L.x, y: L.y, lx: L.x, ly: L.y }; w.vx = g.x * 200; w.vy = g.y * 200; window.__give(cm);
  let drag = null; for(let k = 0; k < 360 && !drag; k += 1){ const dx = Math.cos(k / 57.3) * 60, dy = Math.sin(k / 57.3) * 60, pd = T.screenDirToPitch(dx, dy, w.y); if(deg(pd, flick(90 / 57.3)) <= 1) drag = { dx, dy }; }
  T.thruBall(cm, w, drag, false); const B = T.ball(), tv = { x: B.thru.x - w.x, y: B.thru.y - w.y }, tl = Math.hypot(tv.x, tv.y);
  out.played = { off: deg({ x: tv.x / tl, y: tv.y / tl }, g), ahead: Math.round(tl / T.MK * 10) / 10, rcv: B.intendedRcv === w };
  return out; });
info('your through ball (degrees off his run): ' + JSON.stringify(r));
ok(r.along.off === 0 && r['20'].off === 7 && r.across.off === 15 && r.across.lean === r.across.toward && r.back.off === 15,
  `to a man on his run it goes where he's going: dragged along his run, dead along it; 20 degrees off it, ${r['20'].off}; straight across it, ${r.across.off} (the drag's way, no more); even back the other way, ${r.back.off}`);
ok(r.still.off === 0, `to a man standing still it goes where the drag points (${r.still.off} degrees off it), as before`);
ok(r.played.rcv && r.played.off <= 16 && r.played.ahead > 4, `played, with a drag straight across his run: ${r.played.ahead} m ahead of him, ${r.played.off} degrees off his run (it went straight across)`);

// --- A BALL OVER HIS HEAD: he runs on to it, he doesn't turn round to it ------------------------------------------------
r = await page.evaluate(() => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(12, [-12, 0, 12], 24);
  const cm = window.__by('G', 'CM', 'atk', 1), w = window.__by('G', 'W', 'atk', 1), a = T.atkOf('G'), b = T.ball();
  window.__at(cm, 40, 8); window.__at(w, 50, 8); w.vx = a * 230; w.vy = 0; w.facing = { x: a, y: 0 };
  // in the air from behind him: coming down 9 m in front of him, or right on him
  const loft = ahead => { b.ownedBy = null; b.dribbler = null; b.x = w.x - a * 120; b.y = w.y; b.z = 30; b.vz = 120; const t = (120 + Math.sqrt(120 * 120 + 2 * 520 * 30)) / 520;
    b.vx = a * (120 + ahead * T.MK) / t; b.vy = 0; b.intendedRcv = w; b.lastTouch = 'G'; b.thru = null; };
  loft(9); const over = { watch: T.watchBall(w, a, 0), ahead: T.onAhead(w) };
  loft(0); const onHim = { watch: T.watchBall(w, a, 0), ahead: T.onAhead(w) };
  // along the grass, through to him, catching him up from behind the way he's running
  b.z = 0; b.vz = 0; b.x = w.x - a * 20; b.vx = a * 520; b.thru = { x: w.x + a * 9 * T.MK, y: w.y, until: T.simNow() + 2 };
  const stride = { inStride: T.inStride(w), watch: T.watchBall(w, a, 0) };
  return { over, onHim, stride }; });
info('a ball over his head / on him / through along the grass: ' + JSON.stringify(r));
ok(r.over.ahead && !r.over.watch, 'a ball over his head coming down 9 m in front of him: he runs on to it, and doesn\'t turn round to watch it (it was: turned to it, slower, back-pedalling)');
ok(!r.onHim.ahead, 'one coming down right on him he still turns to');
ok(r.stride.inStride && !r.stride.watch, 'one through along the grass catching him up from behind the way he\'s running: he takes it in his stride, not off his back');

r = await page.evaluate(() => new Promise(res => { const T = window.__T; T.reset(); window.__clearIns(); window.__liv(); window.__city(10, [-14, 0, 14], 22);
  const cm = window.__by('G', 'CM', 'atk', 1), w = window.__by('G', 'W', 'atk', 1), a = T.atkOf('G'), b = T.ball(), t0 = T.simNow();
  window.__at(cm, 36, 8); window.__at(w, 52, 8); const x0 = w.x; w.vx = a * 220; w.vy = 0; w.facing = { x: a, y: 0 }; w.runTarget = { x: w.x + a * 400, y: w.y, lx: w.x + a * 400, ly: w.y };
  for(const q of [cm, w]){ q.state = 'normal'; q.stateT = 0; q.noTouchT = 0; q.z = 0; q.vz = 0; q.stamina = q.staminaCap = 1; }   // (v165: the two of them as the scene wants them, whatever the scenes before left them doing)
  Object.assign(cm.stats, { passAcc: 6.5, longPass: 6.5, curve: 8, offIQ: 8.5 }); Object.assign(w.stats, { speed: 9.5, acceleration: 9.5, agility: 9.5, offIQ: 6.5, ballControl: 8, stamina: 5.5 });   // (v146: the two the scene was set on -- Liverpool's men in these spots change with the types)
  window.__give(cm); T.setControlled(window.__by('G', 'CB', 'atk', 0));       // (the computer runs him, not you: you're on a centre-back out of it)
  T.longBall(cm, w, { dx: a * 60, dy: 0 });                                   // (lofted, over his head -- see longBall)
  let back = 0, minV = 1e9, n = 0;
  (function tick(){ const B = T.ball(); if(B.z > 0 && B.ownedBy !== w && Math.hypot(B.x - w.x, B.y - w.y) > 3 * T.MK){ n++; if(w.facing.x * a < 0) back++; minV = Math.min(minV, a * w.vx); }   // (in flight, till it's on him)
    const got = T.ball().ownedBy === w, t = T.simNow() - t0;
    if(got || t > 3.5) return res({ got, t: +t.toFixed(2), back, n, minV: Math.round(minV), ran: Math.round(a * (w.x - x0) / T.MK) });
    requestAnimationFrame(tick); })(); }));
info('a long ball over his head, him sprinting on: ' + JSON.stringify(r));
ok(r.got && r.n > 10 && r.back === 0 && r.minV > 120, `played over his head from 16 m behind him as he sprints on: he never turns round while it's in the air (${r.back} of ${r.n} frames facing back), keeps going (never under ${r.minV} px/s forward), and has it at ${r.t} s, ${r.ran} m on`);   // (v146: 120 -- a pass a little long now and then and he eases to 136-143 px/s, still running: one run in six or so on v143 and on v146 alike; it was 150)

process.exitCode = rep.finish();
await browser.close();
