// FOOTBALL CLASSIC, WITH THE BALL (v284): the team's instructions for the wide men and the back line's outside men, read
// straight off the side's plan in scenes set up in a match --
//  WINGER RUNS, with the ball on his side: BALANCED high; RUN IN BEHIND higher; BALL AT FEET level with the ball or behind
//  it -- the far winger BALANCED whatever he's told. WINGER WIDTH: CUT INSIDE in the channel, STAY WIDE out on the line.
//  WIDE MIDS: INVERT between their lines as an attacking midfielder, just wider (HOLE, in the channel); WIDE on the line;
//  RUN IN BEHIND up with the forwards past halfway.
//  DEF OVERLAP: the outside man of the back line on the ball's side (a back four's full-back, a back three's outside
//  centre-back) goes past the ball down his touchline with it out near that line -- IN BUILD-UP from near halfway, FINAL
//  THIRD from their third, NEVER not at all; the wide man on his flank comes in off the line for him.
//  FWD SPRINT (without the ball): JOG -- the forwards never sprint while the other side has it.
// And the panel: the wide men's rows only for a shape with that spot in it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, ball:()=>ball, FW, FH, YC, MK, atkOf, posOf, roleIn, own, teamPlan, PLAN:()=>PLAN, mkPlanState, TI:()=>TI, tiDefault, '
  + 'offsideLineX, heldBy, EXH, simNow:()=>simNow, setStyle, setTeamForm, formFor, tiPanelHtml, tiHas, oppHasBallTeam, '
  + 'reset:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; skill=null; kickT=0; kickBy=null; kickTo=null; restartInfo=null; for(const t of ["G","R"]){ PLAN[t]=mkPlanState(); playEye[t].t=-9; ballEye[t].t=-9; sideMem[t]=1; } '
  + 'for(const c of [blockCache,endsCache,markCache,swarmCache]){ c.G=null; c.R=null; } for(const t of ["G","R"]){ Object.assign(pressSt[t],{until:-9,cd:-9,t:-1,on:false,swarm:-9}); transitionT[t]=0; } '
  + 'for(const q of players){ q.runSeen=null; q.runCd=0; q.gapRun=0; } ball.thru=null; ball.intendedRcv=null; ball.passerRef=null; simNow+=0.5; }};\n  const LAB_TITLE=');
// (the forwards' sprints while the other side has it, counted as the AI decides them)
patch('        p.sprint = reacting ? false : (doSprint && (ai.ix||ai.iy));', '        p.sprint = reacting ? false : (doSprint && (ai.ix||ai.iy));\n        if(window.__SP && p.sprint && roleIn(p,"def")==="ATT" && oppHasBallTeam(p.team)) window.__SP[p.team]++;');
// (each man's spot as the plan has him stand -- before its runs and its supports, and before he steps into space near the ball)
patch('    S.box=boxPhase; if(boxPhase) boxSlots(S,U,uOn,sc);', '    S.box=boxPhase; if(boxPhase) boxSlots(S,U,uOn,sc);\n    S.pos=new Map([...S.jobs].map(([q,a])=>[q,Object.assign({},a)]));');
patch('\n    draw();\n', '\n    if(!window.__noDraw) draw();\n');
patch('      if(p===controlled){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }', '      if(p===controlled&&!window.__aiAll){ if(!skillStep(p,dt)) stepOutfield(p,hi.ix,hi.iy,dt); }');
patch('carry(p,dt,p===controlled?(hi.ix||hi.iy):true)', 'carry(p,dt,(p===controlled&&!window.__aiAll)?(hi.ix||hi.iy):true)');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-wide-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
// Liverpool (3-2-3 with the ball: two wingers) v Manchester City (3-3-2 without it), both BALANCED
await page.evaluate(() => { const T = window.__T; T.EXH.you = 'LIV'; T.EXH.opp = 'MCI'; localStorage.removeItem('ft_clubsq'); });
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1500);
await page.evaluate(() => { const T = window.__T; T.setStyle('G', 'neutral'); T.setStyle('R', 'neutral'); T.setTeamForm('R', 'def', '3-3-2'); });
await page.evaluate(() => { const T = window.__T, M = T.M = T.MK, L = T.FW / M;
  // (archetypes with no habits to speak of: the scenes are the side's instructions as such)
  window.__plain = () => { const A = { W: 'winger', ST: 'complete', CM: 'playmaker', CB: 'ballplayer', FB: 'fullback', WM: 'widemid', DM: 'anchor' };
    for(const q of T.players()) if(q.team === 'G' && A[T.posOf(q, 'atk')]) q.style = A[T.posOf(q, 'atk')]; };
  const sh = t => t === 'G' ? L - 99.75 : 0;   // (u: m from his own goal on the 99.75 m pitch the runs scenes are set on)
  window.__at = (q, u, w) => { const a = T.atkOf(q.team); u += sh(q.team); q.x = a > 0 ? u * M : T.FW - u * M; q.y = T.YC + w * M; q.vx = q.vy = 0; q.state = 'normal'; q.runTarget = null; q.runCd = 0; q.gapRun = 0; q.facing = { x: a, y: 0 }; };
  window.__uw = (team, x, y) => { const a = T.atkOf(team); return [+((a > 0 ? x : T.FW - x) / M - sh(team)).toFixed(1), +((y - T.YC) / M).toFixed(1)]; };
  window.__men = team => T.players().filter(q => q.team === team && !q.benched);
  window.__by = (team, pos, ph, i) => window.__men(team).filter(q => T.posOf(q, ph || 'atk') === pos).sort((a, b) => a.homeY - b.homeY)[i || 0];
  window.__clearIns = () => { for(const t of ['G', 'R']){ const d = T.tiDefault('neutral'); for(const k in d) T.TI()[t][k] = d[k]; } };
  window.__city = (uLine, ws, uMid) => { const R = window.__men('R'), back = R.filter(q => T.posOf(q, 'def') === 'CB'), rest = R.filter(q => !back.includes(q));
    back.forEach((q, i) => window.__at(q, uLine, ws[i]));
    rest.forEach((q, i) => i < 3 ? window.__at(q, uMid, [-22, 0, 22][i]) : window.__at(q, 62, i === 3 ? 0 : -16));
    const k = T.keepers().find(q => q.team === 'R'); window.__at(k, 1, 0); };
  window.__liv = () => { window.__men('G').forEach((q, i) => { window.__at(q, 22, -20 + i * 7); if(q.stats && q.role !== 'GK') q.stats.longPass = 8; }); };
  window.__give = q => { const B = T.ball(), a = T.atkOf(q.team); B.x = q.x + a * 14; B.y = q.y; B.z = 0; B.vx = B.vy = B.vz = 0; B.thru = null; T.own(q, 14, true); };
  window.__job = (S, q) => { const a = S.pos.get(q), f = S.jobs.get(q); if(!a) return null; const [u, w] = window.__uw(q.team, a.x, a.y); return { job: a.job, u, w, fin: f ? f.job : null }; };
  window.__fh = T.FH / M; });

// one scene: the shape with the ball, the instructions, who's where, who has it -- and each man asked after's job
const scene = (o) => page.evaluate(o => { const T = window.__T; T.setTeamForm('G', 'atk', o.form); window.__plain(); T.reset(); window.__clearIns();
  for(const k in o.ti || {}) T.TI().G[k] = o.ti[k];
  window.__liv(); window.__city(o.line || 28, [-10, 2, 12], o.mid || 40);
  const who = {}; for(const [n, pos, i, u, w] of o.at){ const q = window.__by('G', pos, 'atk', i); if(!q) return { err: 'no ' + pos + i + ' in ' + o.form }; who[n] = q; if(u != null) window.__at(q, u, w); }
  window.__give(who[o.ball]); const S = T.teamPlan('G', 1 / 60), out = { fh: window.__fh };
  for(const n in who) out[n] = n === o.ball ? { job: 'BALL', ...(([u, w]) => ({ u, w }))(window.__uw('G', who[n].x, who[n].y)) } : window.__job(S, who[n]);
  return out; }, o);
const fmt = r => Object.entries(r).filter(([k]) => k !== 'fh').map(([k, j]) => k + ' ' + (j ? j.job + ' ' + j.u + ',' + j.w + (j.fin && j.fin !== j.job ? ' (then ' + j.fin + ')' : '') : '-')).join(' | ');

// --- WINGER RUNS: the ball with a midfielder on the left, 16 m across -- the left winger's on its side ----------------------
const wr = {};
for(const v of ['bal', 'run', 'feet']) wr[v] = await scene({ form: '3-2-3', ti: { wmove: v }, ball: 'cm', at: [['cm', 'CM', 0, 48, -16], ['wl', 'W', 0, 52, -27], ['wr', 'W', 1, 52, 27]] });
for(const v in wr) info('WINGER RUNS ' + v + ': ' + fmt(wr[v]));
ok(wr.feet.wl && wr.feet.wl.u <= wr.feet.cm.u + 1 && wr.bal.wl.u > wr.feet.wl.u + 2 && wr.feet.wl.fin !== 'RUN' && wr.bal.wl.fin === 'RUN',
  `BALL AT FEET: the winger on the ball's side comes to it -- level with it or behind (${wr.feet.wl && wr.feet.wl.job} at ${wr.feet.wl && wr.feet.wl.u} m, then ${wr.feet.wl && wr.feet.wl.fin}; the ball at ${wr.feet.cm.u}), not higher, off on a run, as BALANCED has him (${wr.bal.wl.u} m, then ${wr.bal.wl.fin})`);
ok(wr.run.wl.u >= wr.bal.wl.u + 3, `RUN IN BEHIND: higher still (${wr.run.wl.u} m, BALANCED ${wr.bal.wl.u})`);
ok(wr.feet.wr && wr.bal.wr && Math.abs(wr.feet.wr.u - wr.bal.wr.u) < 1 && wr.feet.wr.job === wr.bal.wr.job,
  `the far winger plays BALANCED whatever he's told (BALL AT FEET: ${wr.feet.wr && wr.feet.wr.job} ${wr.feet.wr && wr.feet.wr.u} m, BALANCED: ${wr.bal.wr.u} m)`);

// --- WINGER WIDTH: the ball in the middle, deep -- the wingers where they're told to stand ---------------------------------
const ww = {};
for(const v of ['inside', 'bal', 'wide']) ww[v] = await scene({ form: '3-2-3', ti: { wwidth: v }, ball: 'cm', at: [['cm', 'CM', 0, 34, 0], ['wl', 'W', 0, 50, -25], ['wr', 'W', 1, 50, 25]] });
for(const v in ww) info('WINGER WIDTH ' + v + ': ' + fmt(ww[v]));
const aw = (r, n) => r[n] ? Math.abs(r[n].w) : NaN;
ok(aw(ww.inside, 'wl') < aw(ww.bal, 'wl') - 8 && aw(ww.inside, 'wr') < aw(ww.bal, 'wr') - 8 && ww.inside.wl.job === 'INSIDE',
  `CUT INSIDE: both wingers in the channel (${aw(ww.inside, 'wl')} and ${aw(ww.inside, 'wr')} m across, ${ww.inside.wl.job}), not out wide as BALANCED (${aw(ww.bal, 'wl')}, ${aw(ww.bal, 'wr')})`);
ok(aw(ww.wide, 'wl') >= aw(ww.bal, 'wl') && aw(ww.wide, 'wl') > ww.bal.fh * 0.43, `STAY WIDE: out on the line (${aw(ww.wide, 'wl')} m across, the touchline ${(ww.bal.fh / 2).toFixed(1)})`);

// --- WIDE MIDS (3-3-2: two wide midfielders): the ball with the midfielder in the middle, past halfway --------------------
const wm = {};
for(const v of ['invert', 'bal', 'wide', 'run']) wm[v] = await scene({ form: '3-3-2', ti: { wmmove: v }, ball: 'cm', at: [['cm', 'CM', 0, 58, 0], ['ml', 'WM', 0, 58, -25], ['mr', 'WM', 1, 58, 25]] });
for(const v in wm) info('WIDE MIDS ' + v + ': ' + fmt(wm[v]));
ok(wm.invert.ml && wm.invert.ml.job === 'HOLE' && wm.invert.mr.job === 'HOLE' && aw(wm.invert, 'ml') > 7 && aw(wm.invert, 'ml') < aw(wm.bal, 'ml') - 6 && wm.invert.ml.u > wm.invert.cm.u,
  `INVERT: both in the hole between their lines (ahead of the ball at ${wm.invert.cm.u} m), as an attacking midfielder, just wider (${wm.invert.ml.job} ${wm.invert.ml.u},${wm.invert.ml.w} / ${wm.invert.mr.job} ${wm.invert.mr.u},${wm.invert.mr.w}; BALANCED ${aw(wm.bal, 'ml')} m across)`);
ok(aw(wm.wide, 'ml') >= aw(wm.bal, 'ml') && aw(wm.wide, 'ml') > wm.bal.fh * 0.43, `WIDE: out on the line (${aw(wm.wide, 'ml')} m across)`);
ok(wm.run.ml.u >= wm.bal.ml.u + 3 || wm.run.ml.job === 'RUN', `RUN IN BEHIND: up with the forwards past halfway (${wm.run.ml.job} ${wm.run.ml.u} m, BALANCED ${wm.bal.ml.u})`);

// --- DEF OVERLAP, A BACK FOUR (4-1-3): the left full-back, the ball with the left winger out near his touchline --------------
const fbAt = (u, w) => [['w', 'W', 0, u, w], ['fl', 'FB', 0, null], ['fr', 'FB', 1, null]];
const ov = {
  buildNear: await scene({ form: '4-1-3', ti: { dover: 'build' }, ball: 'w', at: fbAt(50, -27), line: 20, mid: 32 }),
  finalNear: await scene({ form: '4-1-3', ti: { dover: 'final' }, ball: 'w', at: fbAt(50, -27), line: 20, mid: 32 }),
  finalUp: await scene({ form: '4-1-3', ti: { dover: 'final' }, ball: 'w', at: fbAt(72, -27), line: 20, mid: 32 }),
  neverUp: await scene({ form: '4-1-3', ti: { dover: 'never' }, ball: 'w', at: fbAt(72, -27), line: 20, mid: 32 }),
  finalMid: await scene({ form: '4-1-3', ti: { dover: 'final' }, ball: 'cm', at: [['cm', 'CM', 0, 72, 0], ['fl', 'FB', 0, null], ['fr', 'FB', 1, null]], line: 20, mid: 32 }) };
for(const k in ov) info('DEF OVERLAP ' + k + ': ' + fmt(ov[k]));
ok(ov.buildNear.fl && ov.buildNear.fl.job === 'OVERLAP' && ov.buildNear.fl.fin === 'OVERLAP' && ov.buildNear.fl.u > ov.buildNear.w.u && ov.finalNear.fl.job !== 'OVERLAP',
  `near halfway, out on the left: IN BUILD-UP the left-back goes past the winger (${ov.buildNear.fl.job} ${ov.buildNear.fl.u},${ov.buildNear.fl.w}, still once the supports are picked: ${ov.buildNear.fl.fin}; the ball at ${ov.buildNear.w.u}); FINAL THIRD, not yet (${ov.finalNear.fl.job})`);
ok(ov.finalUp.fl.job === 'OVERLAP' && ov.finalUp.fl.u > ov.finalUp.w.u && ov.neverUp.fl.job === 'REST' && ov.finalUp.fr.job !== 'OVERLAP',
  `in their third, out on the left: FINAL THIRD he goes past it (${ov.finalUp.fl.job} ${ov.finalUp.fl.u},${ov.finalUp.fl.w}); NEVER, he stays in the back line (${ov.neverUp.fl.job}); the right-back, away from it, doesn't (${ov.finalUp.fr.job})`);
ok(ov.finalMid.fl.job !== 'OVERLAP' && ov.finalMid.fr.job !== 'OVERLAP', `in their third in the middle: nobody overlaps (${ov.finalMid.fl.job}, ${ov.finalMid.fr.job})`);

// --- DEF OVERLAP, A BACK THREE (3-3-2): its outside centre-back on the ball's side, and the wide man in for him ------------
const b3 = {};
for(const v of ['final', 'never']) b3[v] = await scene({ form: '3-3-2', ti: { dover: v }, ball: 'cm', at: [['cm', 'CM', 0, 72, -22], ['cl', 'CB', 0, null], ['cc', 'CB', 1, null], ['cr', 'CB', 2, null], ['ml', 'WM', 0, 70, -28]], line: 20, mid: 32 });
for(const v in b3) info('BACK THREE ' + v + ': ' + fmt(b3[v]));
ok(b3.final.cl && b3.final.cl.job === 'OVERLAP' && b3.final.cc.job === 'REST' && b3.final.cr.job === 'REST' && b3.never.cl.job === 'REST',
  `FINAL THIRD: the left centre-back of a back three goes past it (${b3.final.cl.job} ${b3.final.cl.u},${b3.final.cl.w}), the other two stay (${b3.final.cc.job}, ${b3.final.cr.job}); NEVER, he stays too (${b3.never.cl.job})`);
ok(b3.final.ml && b3.final.ml.job !== 'WIDTH' && aw(b3.final, 'ml') < b3.final.fh * 0.3,
  `the left wide midfielder comes in off the line to make room for him (${b3.final.ml.job} ${b3.final.ml.u},${b3.final.ml.w}; NEVER: ${b3.never.ml.job} ${b3.never.ml.u},${b3.never.ml.w})`);

// --- THE PANEL: the wide men's rows by the shape ---------------------------------------------------------------------------
const rows = await page.evaluate(() => { const T = window.__T, r = f => { const d = document.createElement('div'); d.innerHTML = T.tiPanelHtml(T.tiDefault('neutral'), 'atk', 'mti', false, null, '', T.tiHas(f)); return [...d.querySelectorAll('.tiLbl')].map(n => n.textContent).join(','); };
  return { w: r('3-2-3'), wm: r('3-3-2'), none: r('4-2-2'), def: (() => { const d = document.createElement('div'); d.innerHTML = T.tiPanelHtml(T.tiDefault('neutral'), 'def', 'mti', false, null, '', T.tiHas('3-2-3')); return [...d.querySelectorAll('.tiLbl')].map(n => n.textContent).join(','); })() }; });
ok(rows.w === 'WINGER RUNS,WINGER WIDTH,DEF OVERLAP,BACK LINE TO' && rows.wm === 'WIDE MIDS,DEF OVERLAP,BACK LINE TO' && rows.none === 'DEF OVERLAP,BACK LINE TO',
  `WITH THE BALL, the rows by the shape: wingers (3-2-3) ${rows.w}; wide midfielders (3-3-2) ${rows.wm}; neither (4-2-2) ${rows.none}`);
ok(rows.def === 'ENGAGE WITH,DEFENDERS,DEF TACKLES,MID TACKLES,FORWARDS,FWD SPRINT', 'WITHOUT: ' + rows.def);
const sty = await page.evaluate(() => { const T = window.__T; return { wing: T.tiDefault('wing').dover, counter: T.tiDefault('counter').dover, neutral: T.tiDefault('neutral').dover, fs: T.tiDefault('gegen').fsprint }; });
ok(sty.wing === 'build' && sty.counter === 'never' && sty.neutral === 'final' && sty.fs === 'sprint', 'a style picked sets its overlap: WING PLAY ' + sty.wing + ', COUNTER-ATTACK ' + sty.counter + ', the rest ' + sty.neutral + '; the forwards SPRINT by default');

// --- BACK LINE TO (v299): with the ball deep in their third, as far up as the men who stay at the back go ------------------
const push = await page.evaluate(() => { const T = window.__T, out = {};
  for(const v of ['deep', 'half', 'bal', 'high']){ T.setTeamForm('G', 'atk', '4-1-3'); window.__plain(); T.reset(); window.__clearIns(); T.TI().G.dpush = v;
    window.__liv(); window.__men('R').forEach((q, i) => window.__at(q, 6 + i * 1.5, -20 + i * 5)); window.__at(T.keepers().find(q => q.team === 'R'), 1, 0);
    const st = window.__by('G', 'ST', 'atk', 0); window.__at(st, 92, -8); window.__give(st);
    const S = T.teamPlan('G', 1 / 60), cbs = window.__men('G').filter(q => T.posOf(q, 'atk') === 'CB').map(q => window.__job(S, q));
    out[v] = cbs.length ? Math.max(...cbs.map(j => j.u)) : null; }
  return out; });
ok(push.deep <= 40.5 && push.half <= 50.5 && push.half > push.deep + 5 && push.bal <= 60.5 && push.bal > push.half + 5 && push.high > push.bal + 3 && push.high <= 70.5,
  `BACK LINE TO, the ball 92 m up: the centre-backs as far as ${push.deep} m OUR HALF, ${push.half} HALFWAY, ${push.bal} BALANCED (as before), ${push.high} HIGH`);

// --- FWD SPRINT: City on the ball in their half, Liverpool's forwards pressing up -- sprints counted, JOG and SPRINT ----------
const sprints = async v => page.evaluate(async v => { const T = window.__T; T.setTeamForm('G', 'atk', '3-2-3'); window.__plain(); T.reset(); window.__clearIns(); window.__aiAll = true;
  Object.assign(T.TI().G, { aline: 'press', loe: 74, dl: 50, fsprint: v });
  let n = 0, frames = 0;
  for(let i = 0; i < 4; i++){ T.reset(); window.__liv(); window.__city(16, [-12, 0, 12], 30);
    for(const q of window.__men('G')) if(T.roleIn(q, 'def') === 'ATT') window.__at(q, 70, (q.homeY - T.YC) / T.M * 0.5);
    const cb = window.__men('R').filter(q => T.posOf(q, 'def') === 'CB')[1]; window.__give(cb); window.__SP = { G: 0, R: 0 };
    const t0 = T.simNow(); await new Promise(res => { (function tick(){ if(T.oppHasBallTeam('G')) frames++; if(T.simNow() - t0 > 2.5) return res(); requestAnimationFrame(tick); })(); });
    n += window.__SP.G; }
  window.__aiAll = false; window.__SP = null; return { n, frames }; }, v);
const sp = { sprint: await sprints('sprint'), jog: await sprints('jog') };
info('their side on the ball, our forwards pressing (forward sprint frames / frames with theirs on it): SPRINT ' + sp.sprint.n + '/' + sp.sprint.frames + ', JOG ' + sp.jog.n + '/' + sp.jog.frames);
ok(sp.jog.n === 0 && sp.jog.frames > 30, `FWD SPRINT: JOG -- not one forward sprints while they have it (${sp.jog.n} frames of ${sp.jog.frames})`);
ok(sp.sprint.n > 0, `SPRINT -- they do, closing down (${sp.sprint.n} frames)`);

process.exitCode = rep.finish();
await browser.close();
