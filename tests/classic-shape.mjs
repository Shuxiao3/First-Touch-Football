// FOOTBALL CLASSIC, THE SHAPE (as coached from the coaching page): on the keeper's ball the back line splits to the corners
// of the box (v124: a back four's centre-backs, its full-backs up toward the touchlines), the pivot stands off it and the
// midfielders and wide men are up the pitch (not all inside our third), and
// the computer's keeper gives them a moment to get there before he plays it;
// building from the back the centre-backs split wide and the wingers stay up near halfway (not down in our third to
// offer themselves); a man supporting the man on the ball is never on top of him; the defending midfield's far wide man
// stays near a man of theirs left free out wide (and none of its wide men goes wider than the widest of theirs), and
// with nobody out there it tucks in; out wide in their third the wide man on the ball's flank goes past the man on it
// on the outside, not at him, and with the box short of men one central midfielder -- not both -- gets in it; a man of
// theirs between the lines, the midfield keeps its line and stands in the pass into him; a centre-back who picks up a
// runner going in behind holds his line a beat before he goes with him -- the computer's a good deal longer (v128). The
// plan's and the block's spots read straight off a scene set up in a match. On a copy of the game that lets the test
// set the scene.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, PA_HW, atkOf, posOf, own, holderOf, holderSpot, teamPlan, PLAN:()=>PLAN, mkPlanState, '
  + 'blockSpot, playEye:()=>playEye, ballEye:()=>ballEye, EXH, simNow:()=>simNow, gkHold:()=>gkHold, setStyle, get CPU_RUN(){ return CPU_RUN; }, '
  + 'reset:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; for(const t of ["G","R"]){ PLAN[t]=mkPlanState(); playEye[t].t=-9; ballEye[t].t=-9; } '
  + 'for(const c of [blockCache,endsCache,markCache,swarmCache]){ c.G=null; c.R=null; } for(const t of ["G","R"]){ Object.assign(pressSt[t],{until:-9,cd:-9,t:-1,on:false,swarm:-9,lastU:null}); transitionT[t]=0; } for(const q of players) q.runSeen=null; simNow+=0.5; }, '
  + 'adv:dt=>{ simNow+=dt; for(const c of [blockCache,endsCache,markCache,swarmCache]){ c.G=null; c.R=null; } }, '
  + 'setGk:k=>{ gkHold=k; ball.ownedBy=null; ball.x=k.x; ball.y=k.y; ball.z=6; ball.vx=ball.vy=ball.vz=0; }, setCtl:q=>{ controlled=q; }};\n  const LAB_TITLE=');
// (v205: City are a 3-4-1 on the sheet now, and a club defends in its own style's block from kick-off -- these scenes are
// Liverpool's 3-2-3 / 3-4-1 against City's 4-1-3 / 4-3-1, both BALANCED from the start, as they were made)
patch("{id:'LIV',name:'Liverpool',         form:'3-2-3', style:'gegen'", "{id:'LIV',name:'Liverpool',         form:'3-2-3', style:'neutral'");
patch("{id:'MCI',name:'Manchester City',   form:'3-4-1', style:'control'", "{id:'MCI',name:'Manchester City',   form:'4-1-3', style:'neutral'");
// (v356: the plan's spots as set, before the men near the ball step into space -- see the double pivot)
patch('    planRun(S,team,c,atk,U,uol,SP);\n', '    window.__pre=new Map([...S.jobs].map(([q,a])=>[q,{...a}]));\n    planRun(S,team,c,atk,U,uol,SP);\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-shape-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
// Liverpool (3-2-3 with the ball, 3-4-1 without) v Manchester City (4-1-3 / 4-3-1), both BALANCED (not their clubs' own
// ways, GEGENPRESS and CONTROL POSSESSION: the shape as coached is the balanced one), nothing else changed
await page.evaluate(() => { const T = window.__T; T.EXH.you = 'LIV'; T.EXH.opp = 'MCI'; localStorage.removeItem('ft_clubsq'); });
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1500);
await page.evaluate(() => { const T = window.__T; T.setStyle('G', 'neutral'); T.setStyle('R', 'neutral'); });
// (v356: Liverpool's Ball carrier is a Holding midfielder now, his stats fitting it best, and would stay home with the
// pivot -- these scenes are made with him as he was, the central midfielder who gets forward)
await page.evaluate(() => { for(const q of window.__T.players()) if(q.team === 'G' && q.style === 'holdingmid') q.style = 'carrier'; });
await page.evaluate(() => { const T = window.__T, M = T.MK;
  // a scene: every outfield man at (u m from his own goal, w m across: + toward y=FH), the rest where they stand
  window.__at = (q, u, w) => { const a = T.atkOf(q.team); q.x = a > 0 ? u * M : T.FW - u * M; q.y = T.YC + w * M; q.vx = q.vy = 0; q.seenVx = q.seenVy = 0; q.state = 'normal'; q.runTarget = null; q.runCd = 0; q.gapRun = 0; };   // (still: and read as still -- seenVx -- not as he was moving in the frames before)
  window.__uw = (team, x, y) => { const a = T.atkOf(team); return [(a > 0 ? x : T.FW - x) / M, (y - T.YC) / M]; };
  window.__men = team => T.players().filter(q => q.team === team && !q.benched);
  window.__pos = (q, ph) => T.posOf(q, ph);
  // the plan's jobs for the side on the ball, as [name, job, u, w]
  window.__plan = team => { const S = T.teamPlan(team, 1 / 60), out = [];
    for(const [q, a] of S.jobs) out.push({ q: q.pname || q.name, pos: T.posOf(q, 'atk'), job: a.job, u: +window.__uw(team, a.x, a.y)[0].toFixed(1), w: +window.__uw(team, a.x, a.y)[1].toFixed(1) });
    return out; };
  window.__give = (q, u, w) => { const B = T.ball(); window.__at(q, u, w); const a = T.atkOf(q.team); q.facing = { x: a, y: 0 }; B.x = q.x + a * 14; B.y = q.y; B.z = 0; B.vx = B.vy = B.vz = 0; T.own(q, 14, true); };   // (facing up the pitch)
  // both sides at their home spots: the side on the ball in its attacking shape (pushed up to the ball), the other in its block
  window.__home = (team, uShift) => { for(const q of window.__men(team)){ const s = q.slotAtk || q, [u, w] = window.__uw(team, s.homeX, s.homeY); window.__at(q, Math.max(4, u + uShift), w); } };
  window.__homeDef = team => { for(const q of window.__men(team)){ const s = q.slotDef || q, [u, w] = window.__uw(team, s.homeX, s.homeY); window.__at(q, u, w); } }; });

// --- THE KEEPER'S BALL (City's): the back four's centre-backs at the corners of the box and its full-backs up and wide,
// the pivot well off them, the wingers up ---
const kp = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', -20); window.__homeDef('G');
  const k = T.keepers().find(q => q.team === 'R'); window.__at(k, 2, 0); T.setGk(k); return window.__plan('R'); });
info('City on its keeper\'s ball: ' + kp.map(j => `${j.q} ${j.pos} ${j.job} ${j.u},${j.w}`).join(' | '));
const kpCB = kp.filter(j => j.pos === 'CB'), kpFB = kp.filter(j => j.pos === 'FB'), kpW = kp.filter(j => j.pos === 'W'), kpPiv = kp.find(j => j.pos === 'CM');
ok(kpCB.length === 2 && kpCB.every(j => Math.abs(j.w) >= 19 && j.u < 20.5) && kpCB[0].w * kpCB[1].w < 0,
  `the centre-backs split to the corners of the box (${kpCB.map(j => j.w).join(', ')} m across, ${kpCB.map(j => j.u).join(', ')} m out)`);
ok(kpFB.length === 2 && kpFB.every(j => Math.abs(j.w) >= 25 && j.u >= 23) && kpFB[0].w * kpFB[1].w < 0,
  `the full-backs up and out toward the touchlines (${kpFB.map(j => j.w).join(', ')} m across, ${kpFB.map(j => j.u).join(', ')} m out)`);
ok(kpPiv && kpPiv.u >= 29, `the pivot stands off them, ${kpPiv && kpPiv.u} m out (it was 28)`);
ok(kpW.length === 2 && kpW.every(j => j.u >= 43), `both wingers up near halfway (${kpW.map(j => j.u).join(', ')} m out; they were ~32)`);
const kpL = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('G', -20); window.__homeDef('R');
  T.setCtl(window.__men('G').find(q => T.posOf(q, 'atk') === 'ST'));   // (you on their striker: the man you're on has no job in the plan -- v127, Liverpool's squad made afresh)
  const k = T.keepers().find(q => q.team === 'G'); window.__at(k, 2, 0); T.setGk(k); return window.__plan('G'); });
const kpIn = kpL.filter(j => j.pos === 'CM' && j.job === 'INSIDE');
ok(kpIn.length === 1 && kpIn[0].u >= 38, `Liverpool on theirs: the other central midfielder up between their lines, ${kpIn[0] && kpIn[0].u} m out (it was ~35)`);

// --- BUILDING FROM THE BACK: City's right centre-back on it 11 m out, out wide --------------------------------------
const bu = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', -25); window.__homeDef('G');
  const cbs = window.__men('R').filter(q => window.__pos(q, 'atk') === 'CB').sort((a, b) => b.slotAtk.homeY - a.slotAtk.homeY);
  const c = T.atkOf('R') > 0 ? cbs[0] : cbs[cbs.length - 1];                      // (whichever is on the + side, attacking)
  const [, wc] = window.__uw('R', c.slotAtk.homeX, c.slotAtk.homeY); window.__give(c, 11, Math.sign(wc || 1) * 20);
  return { c: c.pname || c.name, wc: Math.sign(wc || 1) * 20, jobs: window.__plan('R') }; });
info('City building from the back (' + bu.c + ' on it): ' + bu.jobs.map(j => `${j.q} ${j.pos} ${j.job} ${j.u},${j.w}`).join(' | '));
const buCB = bu.jobs.filter(j => j.pos === 'CB'), farCB = buCB.sort((a, b) => Math.sign(bu.wc) * (a.w - b.w))[0];
ok(farCB && Math.sign(bu.wc) * farCB.w <= -15, `the far centre-back splits wide, ${farCB && farCB.w} m across (the man on it at ${bu.wc}; it was ~-10)`);
const buW = bu.jobs.filter(j => j.pos === 'W');
ok(buW.length === 2 && buW.every(j => j.u >= 30) && buW.some(j => (j.job === 'WIDTH' || j.job === 'INSIDE') && j.u >= 43),   // (v118: an inside forward or inverted winger holds there in the channel, INSIDE)
  `neither winger comes back into our third, one holding near halfway (${buW.map(j => j.job + ' ' + j.u).join(', ')} m out)`);
// (v132: the midfield off the back line building up -- it sat on top of it) the central midfielder offers himself well
// ahead of the man on it, 6 m at least: not level with him across the pitch, crowding the back line
const buCM = bu.jobs.filter(j => j.pos === 'CM' || j.pos === 'DM');
ok(buCM.length >= 1 && buCM.every(j => j.u >= 11 + 6), `...and the central midfielder offers himself well ahead of the man on it, not level with the back line (${buCM.map(j => j.job + ' ' + j.u).join(', ')} m out, the ball 11 m; it was in support 14 m out) (v132)`);

// --- SUPPORT: room around him -- City's midfielder on it in midfield, a man on him ---------------------------------
const su = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', 15); window.__homeDef('G');
  const c = window.__men('R').find(q => window.__pos(q, 'atk') === 'CM'); window.__give(c, 45, 5);
  const d = window.__men('G').filter(q => window.__pos(q, 'def') === 'CM')[0]; window.__at(d, T.FW / T.MK - 49, 5);   // (one of theirs 4 m off him)
  T.PLAN().R.t = -1; const jobs = window.__plan('R'), cx = c.x, cy = c.y;
  return jobs.filter(j => j.job === 'SUPPORT').map(j => { const a = T.atkOf('R'), x = a > 0 ? j.u * T.MK : T.FW - j.u * T.MK, y = T.YC + j.w * T.MK; return +(Math.hypot(x - cx, y - cy) / T.MK).toFixed(1); }); });
ok(su.length >= 2 && su.every(r => r >= 10.5), `the men supporting him give him room: 11 m off him or more (${su.join(', ')} m)`);

// --- THE BLOCK: Liverpool's midfield four, City on it in midfield on one flank, their far winger left free ---------
const bl = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', 15); window.__homeDef('G');
  const R = window.__men('R'), c = R.find(q => window.__pos(q, 'atk') === 'CM'), ws = R.filter(q => window.__pos(q, 'atk') === 'W');
  window.__give(c, 42, 16);
  // a winger high on the ball's flank, the other high and wide on the far one, nobody of Liverpool's back line near him
  window.__at(ws[0], 55, 27); window.__at(ws[1], 55, -28);
  const mids = window.__men('G').filter(q => q.slotDef && q.slotDef.role === 'MID'), out = [];
  for(const q of mids){ const s = T.blockSpot(q), [u, w] = window.__uw('R', s.x, s.y); out.push({ q: q.pname || q.name, pos: window.__pos(q, 'def'), u: +u.toFixed(1), w: +w.toFixed(1) }); }
  return out; });
info('Liverpool\'s midfield four (in City\'s metres): ' + bl.map(j => `${j.q} ${j.pos} ${j.u},${j.w}`).join(' | '));
const blFar = bl.reduce((a, b) => b.w < a.w ? b : a), blNear = bl.reduce((a, b) => b.w > a.w ? b : a);
ok(blFar.w <= -17, `the far wide man stays within ~10 m of their free winger (at ${blFar.w}, the winger at -28; it was ~-12)`);
ok(blNear.w <= 25.5, `the near one no wider than the widest of theirs out there, a stride inside him (${blNear.w}, theirs at 27)`);
ok(Math.max(...bl.map(j => j.u)) - Math.min(...bl.map(j => j.u)) < 2.5, `the four in a line (${bl.map(j => j.u).join(', ')} m)`);
const bl2 = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', 15); window.__homeDef('G');
  const R = window.__men('R'), c = R.find(q => window.__pos(q, 'atk') === 'CM'); window.__give(c, 42, 4);
  R.filter(q => q !== c).forEach((q, i) => { if(window.__uw('R', q.x, q.y)[1] < 4) window.__at(q, window.__uw('R', q.x, q.y)[0], 4 + (i % 4) * 2); });   // (nobody of theirs out on the far side)
  const mids = window.__men('G').filter(q => q.slotDef && q.slotDef.role === 'MID');
  return Math.min(...mids.map(q => { const s = T.blockSpot(q); return window.__uw('R', s.x, s.y)[1]; })); });
const wk = await page.evaluate(() => window.__T.FH / (68 * window.__T.MK));   // (v125: the pitch a twentieth wider, the block's spots with it)
ok(bl2 >= -15.5 * wk, `with nobody of theirs out on the far side, the far wide man tucks in (${bl2.toFixed(1)} m across, ${(15.5 * wk).toFixed(1)} at most; it was ~-20)`);
// their forward standing just in front of our back line, between the lines: the midfielder nearest him stays in the line
// (a couple of yards' drop at most) and stands in the pass from the ball into him, not in front of him
const bl3 = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('R', 15); window.__homeDef('G');
  const R = window.__men('R'), c = R.find(q => window.__pos(q, 'atk') === 'CM'), st = R.find(q => window.__pos(q, 'atk') === 'ST');
  window.__give(c, 42, 16); window.__at(st, 64, 4);
  const mids = window.__men('G').filter(q => q.slotDef && q.slotDef.role === 'MID');
  for(let k = 0; k < 3; k++){ for(const q of window.__men('G')){ const s = T.blockSpot(q); q.x = s.x; q.y = s.y; } T.reset(); }   // (everyone stood in his spot first)
  return mids.map(q => { const s = T.blockSpot(q), [u, w] = window.__uw('R', s.x, s.y); return { q: q.pname || q.name, u: +u.toFixed(1), w: +w.toFixed(1), tr: s.track ? (s.track.pname || s.track.name) : null }; }); });
info('...their forward between the lines: ' + bl3.map(j => `${j.q} ${j.u},${j.w}${j.tr ? ' on ' + j.tr : ''}`).join(' | '));
const bl3u = bl3.map(j => j.u), bl3t = bl3.find(j => j.tr);
ok(bl3t && Math.max(...bl3u) - Math.min(...bl3u) <= 2.3, `the midfield stays a line, the man on him no more than 2 m off it (${bl3u.join(', ')} m; he used to drop to ~65)`);

// --- HOLDING THE LINE: City's forward going in behind at 8 m/s, 4 m in front of Liverpool's back line, in a centre-back's
// zone, the centre-back holding his place in it: he holds his line a beat (a tenth of a second) before he turns and goes
// with him. (One already pressing or shadowing the man goes with him at once: see classic-shots.mjs's runner into space.)
// (v118: a ball-playing CB -- a cover CB, told to hold the line, picks up the runner at once: FOLLOW RUNNERS is his habit)
const holdFor = sty => page.evaluate(sty => { const T = window.__T; T.reset(); window.__home('R', 15); window.__homeDef('G');
  const R = window.__men('R'), c = R.find(q => window.__pos(q, 'atk') === 'CM'), st = R.find(q => window.__pos(q, 'atk') === 'ST');
  const cb = window.__men('G').find(q => q.slotDef && q.slotDef.role === 'DEF'); cb.style = sty;
  window.__give(c, 42, 16);
  const s0 = T.blockSpot(cb), [u0, w0] = window.__uw('R', s0.x, s0.y);
  window.__at(st, u0 - 4, w0); const a = T.atkOf('R'); st.vx = a * 8 * T.MK; st.seenVx = st.vx; st.vy = st.seenVy = 0;
  cb.blockAt = T.simNow();   // (holding his place in the line when the run comes: see aiBrain)
  const at = () => { const s = T.blockSpot(cb), [u] = window.__uw('R', s.x, s.y); return { u: +u.toFixed(2), tr: !!s.track }; };
  T.adv(0.01); const h0 = at(); T.adv(0.06); const h1 = at(); T.adv(0.06); const h2 = at();
  return { line: +u0.toFixed(2), h0, h1, h2 }; }, sty);
const hold = await holdFor('ballplayer'), holdC = await holdFor('cover');
info('holding the line (his spot, in City\'s metres; on the runner?): at the line ' + hold.line + ' | picked up ' + JSON.stringify(hold.h0) + ' | 0.06 s on ' + JSON.stringify(hold.h1) + ' | 0.12 s on ' + JSON.stringify(hold.h2));
ok(!hold.h0.tr && !hold.h1.tr && Math.abs(hold.h1.u - hold.line) < 0.3, 'a centre-back who picks up a runner going in behind holds his line a beat: not yet with him 0.06 s on');
ok(hold.h2.tr && hold.h2.u > hold.line + 1, `...then turns and goes with him (by 0.12 s on, his spot ${(hold.h2.u - hold.line).toFixed(1)} m back toward his goal)`);
info('...a cover CB in his place: ' + JSON.stringify(holdC));
ok(holdC.h1.tr, 'a cover CB (v118) picks up the runner at once, his line told to hold it: with him 0.06 s on');
// ...THE COMPUTER'S (v128: it picked up runs too well): City's centre-back, Liverpool's forward going in behind him the
// same way -- he holds his line CPU_RUN.hold before he goes with him, four times as long as yours, and a cover CB of
// theirs holds it too
const holdCpu = sty => page.evaluate(sty => { const T = window.__T; T.reset(); window.__home('G', 15); window.__homeDef('R');
  const G = window.__men('G'), c = G.find(q => window.__pos(q, 'atk') === 'CM'), st = G.find(q => window.__pos(q, 'atk') === 'ST');
  const cb = window.__men('R').find(q => q.slotDef && q.slotDef.pos === 'CB'); cb.style = sty;
  cb.stats = Object.assign({}, cb.stats, { defIQ: 8.5 });   // (v182: how far ahead he reads the run, pinned -- an exhibition side's men come from the master sheet's numbers now, and this one read it less)
  window.__give(c, 42, 16);
  const s0 = T.blockSpot(cb), [u0, w0] = window.__uw('G', s0.x, s0.y);
  window.__at(st, u0 - 4, w0); const a = T.atkOf('G'); st.vx = a * 8 * T.MK; st.seenVx = st.vx; st.vy = st.seenVy = 0;
  cb.blockAt = T.simNow();   // (holding his place in the line when the run comes)
  const at = () => { const s = T.blockSpot(cb), [u] = window.__uw('G', s.x, s.y); return { u: +u.toFixed(2), tr: !!s.track }; };
  // (looked at every tenth of a second, as a match does every frame: a runner out of his sight for 0.4 s is a new one)
  const H = T.CPU_RUN.hold; T.adv(0.01); const h0 = at(); let early = false;
  for(let t = 0.1; t < H - 0.05; t += 0.1){ T.adv(0.1); if(at().tr) early = true; }
  const h1 = at(); T.adv(0.12); const h2 = at();
  return { hold: H, line: +u0.toFixed(2), early, h0, h1, h2 }; }, sty);
const hc = await holdCpu('ballplayer'), hcC = await holdCpu('cover');
info('the computer\'s centre-back holding the line (in Liverpool\'s metres): ' + JSON.stringify(hc) + ' | a cover CB of theirs: ' + JSON.stringify(hcC));
ok(hc.hold >= 0.5 && !hc.h0.tr && !hc.early && !hc.h1.tr && hc.h2.tr && hc.h2.u > hc.line && !hcC.early && !hcC.h1.tr && hcC.h2.tr,
  `the computer's centre-back holds his line ${hc.hold} s before he goes with your runner (yours a tenth), and a cover CB of theirs too, then drops with him -- less far goal-side of him than yours would (${(hc.h2.u - hc.line).toFixed(1)} m back) (v128)`);
// ...AND ITS LINE AS STRAIGHT AS ITS DEF IQ (v131: it held one as straight at 1 as at 10). City's back four, Liverpool on
// the ball in midfield, their spots looked at every tenth of a second for 12 s: at Def IQ 10 every man on the line's
// depth; at 1 they wander off it, mostly deeper. Then Liverpool get it near City's box, and play it back out to their
// centre-back: the line steps up, and half a second on the men at 1 are a good way short of where those at 10 are
const looseCpu = iq => page.evaluate(iq => { const T = window.__T; T.reset(); window.__home('G', 15); window.__homeDef('R');
  const G = window.__men('G'), c = G.find(q => window.__pos(q, 'atk') === 'CM'), cb = G.find(q => window.__pos(q, 'atk') === 'CB');
  const D = window.__men('R').filter(q => q.slotDef && q.slotDef.role === 'DEF');
  for(const q of D){ q.stats = Object.assign({}, q.stats, { defIQ: iq }); q.lineL = null; }
  const us = () => D.map(q => window.__uw('R', T.blockSpot(q).x, 0)[0]);   // (each man's spot, m from City's goal)
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  window.__give(c, 50, 0); let spread = 0, deep = 0, n = 0, lo = 0;
  for(let i = 0; i < 120; i++){ T.adv(0.1); const u = us().sort((x, y) => x - y); spread += u[u.length - 1] - u[0]; deep += u[u.length >> 1] - u[0]; lo = Math.max(lo, u[u.length >> 1] - u[0]); n++; }
  window.__give(c, 80, 0); for(let i = 0; i < 30; i++){ T.adv(0.1); us(); }   // (looked at every tenth, as a match does every frame)
  const before = mean(us()); window.__give(cb, 45, 0);
  for(let i = 0; i < 5; i++){ T.adv(0.1); us(); } const after = mean(us());
  return { n: D.length, spread: +(spread / n).toFixed(2), deep: +(deep / n).toFixed(2), deepMax: +lo.toFixed(1), up: +(after - before).toFixed(1) }; }, iq);
const lc10 = await looseCpu(10), lc1 = await looseCpu(1), lc5 = await looseCpu(5.5);
info('the computer\'s back line, its spots (m: the spread back to front, how far its deepest man behind the rest, how far it stepped up in 0.5 s): Def IQ 10 ' + JSON.stringify(lc10) + ' | 5.5 ' + JSON.stringify(lc5) + ' | 1 ' + JSON.stringify(lc1));
ok(lc10.n === 4 && lc10.spread < 0.05 && lc1.spread > 3 && lc1.deep > 1.5 && lc5.spread > 1 && lc5.spread < lc1.spread,
  `the computer's back line as straight as its men's Def IQ: every man on it at 10, ${lc5.spread} m from front to back at 5.5 and ${lc1.spread} at 1, its deepest man ${lc1.deep} m behind the rest there (v131: as straight at 1 as at 10)`);
ok(lc10.up > 3 && lc1.up < lc10.up * 0.6, `...and stepping up, the men at 1 late: ${lc1.up} m up half a second on, ${lc10.up} at 10`);

// --- OUT WIDE IN THEIR THIRD: Liverpool's forward on it 74 m out, 19 m across; the winger behind him on that flank ---
const ov = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('G', 30); window.__homeDef('R');
  const G = window.__men('G'), st = G.find(q => window.__pos(q, 'atk') === 'ST'), ws = G.filter(q => window.__pos(q, 'atk') === 'W');
  const side = Math.sign(window.__uw('G', ws[0].slotAtk.homeX, ws[0].slotAtk.homeY)[1]) || 1, w = ws[0];
  window.__give(st, 74, side * 19); window.__at(w, 65, side * 28);
  const cms = G.filter(q => window.__pos(q, 'atk') === 'CM'); window.__at(cms[0], 67, side * 12); window.__at(cms[1], 59, side * 6);
  const jobs = window.__plan('G'); return { side, w: jobs.find(j => j.q === (w.pname || w.name)), cms: cms.map(q => jobs.find(j => j.q === (q.pname || q.name))) }; });
info('Liverpool out wide in their third: the winger ' + JSON.stringify(ov.w) + '; the midfielders ' + JSON.stringify(ov.cms));
ok(ov.w && /OVERLAP|RUN/.test(ov.w.job) && ov.side * ov.w.w >= 26 && ov.w.u > 70, `the winger goes past him on the outside (${ov.w && ov.w.job} to ${ov.w && ov.w.u}, ${ov.w && ov.w.w}; the man on it at 19)`);
const inBox = ov.cms.filter(j => j && /^(LATE|NEARPOST|FARPOST|BOXMID|BOXBACK|BOXEDGE)$/.test(j.job));
ok(inBox.length === 1, `one central midfielder gets in the box, not both (${ov.cms.map(j => j && j.job).join(', ')})`);

// --- THE KEEPER'S BALL, played on: the computer's keeper gives his side a moment to get there: still holding it 1.8 s after he got it (it used to
// go out after a second or so), and by the time he plays it both wingers are up past 40 m
const kw = await page.evaluate(() => new Promise(res => { const T = window.__T; T.reset(); window.__home('R', 12); window.__homeDef('G');
  const k = T.keepers().find(q => q.team === 'R'); window.__at(k, 2, 0); k.mode = 'hold'; k.holdT = 1.0; k.heldT = 0; T.setGk(k);
  const ws = window.__men('R').filter(q => window.__pos(q, 'atk') === 'W'), t0 = T.simNow(); let at18 = null;
  (function tick(){ const t = T.simNow() - t0;
    if(at18 === null && t >= 1.8) at18 = T.gkHold() === k;
    if(T.gkHold() !== k || t > 3.5) return res({ at18, t: +t.toFixed(2), wu: ws.map(q => +window.__uw('R', q.x, q.y)[0].toFixed(1)) });
    requestAnimationFrame(tick); })(); }));
ok(kw.at18 === true && kw.t >= 1.8, `the computer's keeper gives his side a moment to set: still holding it at 1.8 s (he played it at ${kw.t} s)`);
ok(kw.wu.length === 2 && kw.wu.every(u => u >= 40), `...and when he plays it both wingers are up past 40 m (${kw.wu.join(', ')} m out)`);

// (v355) THE HALF-BACK: the holder, he drops in close to the centre-backs while the ball's in our half -- a step in front of
// the deepest of them, not the gap an anchor leaves -- and plays as any holder once it's in theirs
const hb = await page.evaluate(() => { const T = window.__T; T.reset(); window.__home('G', -20);
  const atk = T.atkOf('G'), U = x => atk > 0 ? x : T.FW - x, h = T.holderOf('G'), was = h.style, deep = Math.min(...T.players().filter(q => q.team === 'G' && q.role === 'DEF').map(q => U(q.x)));
  const at = (style, u) => { h.style = style; const B = { x: atk > 0 ? u : T.FW - u, y: T.YC }; return +((U(T.holderSpot(h, B, atk).x) - deep) / T.FW * 100).toFixed(1); };
  const o = { ownHalf: [at('anchor', T.FW * 0.3), at('halfback', T.FW * 0.3)], theirHalf: [at('anchor', T.FW * 0.62), at('halfback', T.FW * 0.62)] }; h.style = was; return o; });
ok(hb.ownHalf[1] < hb.ownHalf[0] - 3 && hb.ownHalf[1] >= 2 && hb.theirHalf[0] === hb.theirHalf[1],
  `a half-back drops in close to the centre-backs while the ball's in our half (${hb.ownHalf[1]}% of the pitch in front of the deepest, an anchor ${hb.ownHalf[0]}%), and holds as any holder once it's in theirs (${hb.theirHalf.join(' / ')})`);

// (v356) THE DOUBLE PIVOT: the holder and a man holding with him (a Holding midfielder leans that way) stand level, side
// by side either side of the ball's line, when either is a Double pivot -- with neither, the second a little behind; and a
// Double pivot holding always has a partner: a central midfielder nobody told to stay back sits with him
const dp = await page.evaluate(() => { const T = window.__T, cms = window.__men('G').filter(q => q.role === 'MID' && window.__pos(q, 'atk') === 'CM'), was = cms.map(q => q.style);
  const cb = window.__men('G').find(q => window.__pos(q, 'atk') === 'CB');
  const run = (s0, s1) => { cms[0].style = s0; cms[1].style = s1; T.reset(); window.__home('G', 0); window.__homeDef('R'); window.__give(cb, 30, 0);
    const h = T.holderOf('G'), o = cms.find(q => q !== h); T.teamPlan('G', 1 / 60); const J = window.__pre, a = J.get(h), b = J.get(o);   // (where each is set, before stepping into space)
    if(!a || !b) return null; const [ua, wa] = window.__uw('G', a.x, a.y), [ub, wb] = window.__uw('G', b.x, b.y);
    return { h: h.style, du: +(ua - ub).toFixed(1), dw: +Math.abs(wa - wb).toFixed(1), jobs: a.job + '/' + b.job }; };
  const out = { pair: run('pivot', 'holdingmid'), plain: run('anchor', 'holdingmid'), partner: run('pivot', 'completemid'), alone: run('anchor', 'completemid') }; cms.forEach((q, i) => q.style = was[i]); return out; });
info('the double pivot: ' + JSON.stringify(dp));
ok(dp.pair && dp.plain && dp.pair.jobs === 'PIVOT/PIVOT' && dp.plain.jobs === 'PIVOT/PIVOT' && Math.abs(dp.pair.du) < 0.5 && dp.plain.du > 1 && dp.pair.dw >= 5,
  `a Double pivot and the man holding with him stand level, side by side (${dp.pair && dp.pair.du} m apart up the pitch, ${dp.pair && dp.pair.dw} m across); an anchor's second man a little behind him (${dp.plain && dp.plain.du} m)`);
ok(dp.partner && dp.alone && dp.partner.h === 'pivot' && dp.partner.jobs === 'PIVOT/PIVOT' && Math.abs(dp.partner.du) < 0.5 && dp.alone.h === 'anchor' && !/PIVOT$/.test(dp.alone.jobs),
  `a Double pivot holding has a partner: a complete midfielder sits with him, level (${dp.partner && dp.partner.jobs}); with an anchor holding he doesn't (${dp.alone && dp.alone.jobs})`);

process.exitCode = rep.finish();
await browser.close();
