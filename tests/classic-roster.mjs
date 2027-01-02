// FOOTBALL CLASSIC, THE TYPES IN EACH POSITION (v143): three in each of the three middles -- a holding midfielder (DM) the
// Anchor, the Deep creator and the new Cover midfielder; a central one (CM) the Box-to-box, the Ball-winner and the new
// Mezzala; an attacking one (AM) the Playmaker (a central midfielder's before), the Shadow striker and the Trequartista --
// and the Inside forward gone from the wingers, his share to the rest. How common each is in its position, out of a
// hundred; where each plays; their stats' shape; the exhibition clubs' men; and what's kept from before -- an Inside
// forward (a career's, a kept side's) re-labelled as the winger his stats fit best, his stats and rating as they were, and
// a playmaker in a career an attacking midfielder. (v144: DM the ball-winner 40, the deep creator 35, the anchor 25; CM the
// new complete midfielder 40, the box-to-box 25, the cover midfielder 20 -- a CM's now -- and the mezzala 15; AM the
// playmaker 50, the trequartista 35, the shadow striker 15; the wingers the winger 40, the trickster 25, the new pacey
// winger 20, the inverted winger 15; the strikers the complete forward 25, the poacher 25, the speedster 20, the target
// man 20, the false nine 10 -- the pressing forward gone in v145, re-labelled as the striker his stats fit best; the keepers the all-rounder 40, the shot-stopper 35, the sweeper
// keeper 25 -- the one-on-one keeper gone, re-labelled as the keeper his keeping fits best.)
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__M={STYLES, SUB_STYLES, ARCH, typeKept, inferStyle, posFit, natPos, CLUBS, clubSquadGen, clubSide, slotStylesFor, cwStatsForOVR, cwOverall, cwMul, STYLE_REF, OUT_KEYS, GK_KEYS, OVR_REF, mgDeriveStats, MAKE_SD_OF, '
  + 'mgMigrate, mgStats, get d(){ return CAREER&&CAREER.data; }};\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-roster-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;

// --- THE TYPES IN EACH POSITION, AND HOW COMMON ----------------------------------------------------------------------------
const ro = await page.evaluate(() => { const M = window.__M, S = M.SUB_STYLES, out = {};
  out.lists = ['DM', 'CM', 'AM', 'WM', 'WNG', 'STK', 'GK'].map(k => k + ' ' + S[k].map(x => x + ' ' + M.STYLES[x].w).join(', ') + ' = ' + S[k].reduce((a, x) => a + M.STYLES[x].w, 0));
  out.sums = Object.keys(S).map(k => k + ' ' + S[k].reduce((a, x) => a + M.STYLES[x].w, 0)).join(' ');
  out.gone = ['insidefwd', 'onevone', 'pressfwd', 'mwinger', 'trickster', 'speedster', 'defwinger', 'paceywinger', 'power'].some(k => k in M.STYLES);
  const fit = k => ['CB', 'DM', 'CM', 'AM', 'WM', 'W', 'ST'].map(s => ({ main: 'M', wide: 'w', second: 's', out: '.', far: 'x' })[M.posFit(k, s)]).join('');   // (at CB DM CM AM WM W ST; x: far out of position, v300)
  out.fit = ['ballwinner', 'completemid', 'covermid', 'mezzala', 'playmaker', 'wideplaymaker', 'winger'].map(k => k + ' ' + fit(k)).join(', ');
  out.names = ['ballwinner', 'completemid', 'covermid', 'mezzala', 'playmaker', 'winger'].map(k => M.STYLES[k].name).join(', ');
  out.invfb = M.posFit('invfb', 'CM');
  return out; });
info('the types: ' + ro.lists.join(' | ') + ' -- fits at CB DM CM AM WM W ST: ' + ro.fit);
ok(ro.lists.join(' | ') === 'DM ballwinner 22, deepcreator 18, anchor 15, completedm 13, pivot 12, halfback 10, regista 10 = 100 | CM completemid 24, boxtobox 15, covermid 12, holdingmid 11, mezzala 10, metronome 10, boxcrasher 9, carrier 9 = 100 | AM playmaker 50, trequartista 35, shadow 15 = 100 | WM widemid 48, wideplaymaker 28, crosser 24 = 100 | WNG winger 38, invwinger 19, wideforward 19, raumdeuter 12, widetarget 12 = 100 | STK complete 23, poacher 22, advanced 19, target 17, falsenine 10, second 9 = 100 | GK allround 40, shotstopper 35, sweeperkeeper 25 = 100',
  'v356: DM the ball-winner 22, the deep creator 18, the anchor 15, the new complete DM 13 and double pivot 12, the half-back 10 and regista 10 (v355); CM the complete midfielder 24, the box-to-box 15, the cover midfielder 12, the new holding midfielder 11, the mezzala 10, the metronome 10, the box crasher 9 and ball carrier 9; AM the playmaker 50, the trequartista 35, the shadow striker 15; (v411, with no defensive winger, pacey winger or power forward) the wide midfielder 48, the wide playmaker 28, the crosser 24; the wingers 38, 19 (inverted), the wide forward 19, the raumdeuter 12 and the wide target man 12; the strikers 23, 22, the advanced forward 19, the target man 17, the false nine 10 and the second striker 9; the keepers 40, 35, 25');
ok(!ro.gone && /^(\w+ 100 ?)+$/.test(ro.sums), 'no Inside forward, One-on-one keeper, Pressing forward, Wide runner (v355), Trickster, Speedster, Defensive winger (v411), Pacey winger or Power forward any more, and every position\'s shares come to a hundred (' + ro.sums + ')');
ok(ro.fit === 'ballwinner .Ms..xx, completemid xsMs..., covermid .sM..xx, mezzala x.Mss.., playmaker x.sM..., wideplaymaker x..sMw., winger xx..wM.' && ro.invfb === 'second'
   && ro.names === 'Ball-winner, Complete midfielder, Cover midfielder, Mezzala, Playmaker, Winger',
  'where they play: the ball-winner a DM (CM too), the complete midfielder a CM (DM and AM too), the cover midfielder a CM (DM too), the mezzala a CM (AM and WM), the playmaker an AM (CM), the wide playmaker AM too (and the wing a point off, v356), the winger a winger (WM a point off); an inverted full-back CM too (' + ro.fit + ')');

// --- THEIR STATS: the shape of the man, at the same rating ------------------------------------------------------------------
const st = await page.evaluate(() => { const M = window.__M, out = {}, avg = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);   // (v411: the average of 600, a style's men being of three kinds -- the middle of 60 before)
  const KEYS = ['speed', 'interceptions', 'defIQ', 'dribbling', 'stamina', 'crossing', 'passAcc', 'ballControl', 'tackle', 'offIQ', 'shotAcc', 'strength'];
  for(const [k, role] of [['anchor', 'MID'], ['deepcreator', 'MID'], ['ballwinner', 'MID'], ['completemid', 'MID'], ['boxtobox', 'MID'], ['covermid', 'MID'], ['mezzala', 'MID'], ['playmaker', 'MID'], ['winger', 'ATT'], ['invwinger', 'ATT']]){
    const S = { ovr: [] }; for(const x of KEYS) S[x] = [];   // (v182: his style's make in one -- cwStatsForOVR takes it)
    for(let i = 0; i < 600; i++){ const s = M.cwStatsForOVR(role, 67, M.cwMul(1000 + 7919 * i), k);   // (v229: 67, where 65 was -- every rating two up)
      for(const x of KEYS) S[x].push(s[x]); S.ovr.push(M.cwOverall(role, s, k)); }   // (v411: by his playstyle's weights, as he's rated)
    out[k] = { ovr: avg(S.ovr) }; for(const x of KEYS) out[k][x] = avg(S[x]); }
  return out; });
const low = k => Math.min(...['passAcc', 'ballControl', 'tackle', 'interceptions', 'defIQ', 'offIQ', 'shotAcc', 'stamina', 'strength', 'dribbling'].map(x => st[k][x]));
info('at a rating of 67, the average: ' + Object.entries(st).map(([k, v]) => k + ' ' + JSON.stringify(v)).join(' | '));
// (v183: the types' make is the master sheet's -- what's checked is that its order holds at the same rating: wherever two
// of a line's types are three points or more apart on the sheet's 1 to 20, the one with more has more here too. It
// checked the cover midfielder against the holders and the complete midfielder's weakest stat, as v143 and v144 made them)
const ord = await page.evaluate(KEYS => { const M = window.__M, ks = Object.keys(KEYS), out = { pairs: 0, wrong: [] };
  for(const a of ks) for(const b of ks){ if(a >= b || M.STYLES[a].role !== M.STYLES[b].role) continue; const r = M.STYLES[a].role;
    for(const x of Object.keys(KEYS[a])){ if(x === 'ovr') continue; const sa = 2 * (M.ARCH[r][x] + (M.STYLES[a].d[x] || 0)), sb = 2 * (M.ARCH[r][x] + (M.STYLES[b].d[x] || 0));
      if(Math.abs(sa - sb) < 3) continue; out.pairs++; if((sa > sb) !== (KEYS[a][x] > KEYS[b][x])) out.wrong.push(a + '/' + b + ' ' + x + ' sheet ' + sa + '-' + sb + ', at 67 ' + KEYS[a][x] + '-' + KEYS[b][x]); } }
  return out; }, st);
info('the sheet\'s order at a rating of 67: ' + JSON.stringify(ord));
ok(ord.pairs >= 40 && ord.wrong.length === 0, 'at the same rating the types keep the master sheet\'s order: every one of ' + ord.pairs + ' stats where two of a line\'s types are three points or more apart on the sheet');
ok(st.winger.speed > st.invwinger.speed && st.winger.crossing >= st.invwinger.crossing + 0.5,
  'the winger: quicker than the inverted winger (' + st.winger.speed + ' to ' + st.invwinger.speed + ') and the better crosser (' + st.winger.crossing + ' to ' + st.invwinger.crossing + ')');
ok(st.mezzala.dribbling >= st.boxtobox.dribbling + 0.2 && st.mezzala.dribbling >= st.ballwinner.dribbling + 0.2,   // (v192: a point over them on the sheet, half a point here -- two before. v340: in tenths the middle man shows it as it is, 0.2 to 0.4 over them -- the half points rounded it up to half)
  'the mezzala dribbles (' + st.mezzala.dribbling + ', the box-to-box ' + st.boxtobox.dribbling + ', the ball-winner ' + st.ballwinner.dribbling + ')');
ok(Object.values(st).every(v => Math.abs(v.ovr - 67) <= 1), 'and every one of them is the rating he was made for: a type is the kind of man, not how good (' + Object.values(st).map(v => v.ovr).join(' ') + ')');

// --- (v182) THE MASTER SHEET: every type's usual make is the sheet's numbers (his line's averages and the type's offsets,
// halved from its 1 to 20) -- made as a career makes a man, at the rating those numbers rate, 200 men of each average
// them, every one exactly the rating he was made for (v202: by his playstyle's weights); and his stats scatter on a bell curve as wide as his style is good at them (v193): its best stats
// half a point a standard deviation (the sheet's 1), its worst 0.7 (1.4), the rest between in the sheet's order (v192: half a point on all of them) ------
const sh = await page.evaluate(() => { const M = window.__M, out = { worst: 0, worstK: '', off: 0, n: 0 };
  for(const k in M.STYLES){ const S = M.STYLES[k], role = S.role, keys = role === 'GK' ? [...M.OUT_KEYS, ...M.GK_KEYS] : M.OUT_KEYS, T = Math.round(M.STYLE_REF[k] * 10), sum = {};
    for(let i = 0; i < 200; i++){ const s = M.mgDeriveStats({ role, ovr: T, style: k, seed: 5000 + i }); if(M.cwOverall(role, s, k) !== T) out.off++; out.n++; for(const x of keys) sum[x] = (sum[x] || 0) + s[x]; }   // (as a career makes him)
    let e = 0; for(const x of keys) e += Math.abs(sum[x] / 200 - (M.ARCH[role][x] + (S.d[x] || 0))) * 2; e /= keys.length;   // (on the sheet's 1 to 20)
    if(e > out.worst){ out.worst = +e.toFixed(3); out.worstK = k; } }
  // the spread by how good his style is at it: 3000 Wingers (v411: Pacey wingers, before) at his style's rating -- his pace, his best (and never
  // nudged to the rating), and his heading, his worst (a minor stat: never nudged either). (v229: it was his
  // pace and Def IQ -- his Def IQ a 2 on the sheet now, the game's 1, and no man goes under that: there a stat
  // scatters only upwards)
  const W = 'winger', role = 'ATT', T = Math.round(M.STYLE_REF[W] * 10), made = [];
  for(let i = 0; i < 3000; i++) made.push(M.cwStatsForOVR(role, T, M.cwMul(20000 + i), W));
  const sdOf = x => { const a = made.map(s => s[x]), m = a.reduce((p, q) => p + q, 0) / a.length; return +Math.sqrt(a.reduce((p, q) => p + (q - m) * (q - m), 0) / a.length).toFixed(3); };
  out.paceSd = sdOf('speed'); out.defSd = sdOf('heading');
  // and the table: every style's best stat 0.5, its worst 0.7, and the rest between in the order the sheet has them
  out.bad = [];
  for(const k in M.MAKE_SD_OF){ if(k[0] === '@') continue; const t = M.MAKE_SD_OF[k], S = M.STYLES[k], v = x => M.ARCH[S.role][x] + (S.d[x] || 0), ks = Object.keys(t), sds = ks.map(x => t[x]);
    if(Math.abs(Math.min(...sds) - 0.5) > 1e-9 || Math.abs(Math.max(...sds) - 0.7) > 1e-9) out.bad.push(k + ' ' + Math.min(...sds) + ' to ' + Math.max(...sds));
    for(const a of ks) if(ks.some(b => v(a) > v(b) && !(t[a] < t[b])) || ks.some(b => v(a) === v(b) && t[a] !== t[b])) out.bad.push(k + ' ' + a); }
  const st = M.MAKE_SD_OF.stopper; out.stopper = { strength: st.strength, speed: +st.speed.toFixed(3), crossing: st.crossing };
  return out; });
info('the master sheet: ' + JSON.stringify(sh));
// (v391, v411: each man's his own shape, so 200 of them average a little less near it than when they were all alike)
ok(sh.worst <= 0.35 && sh.off === 0, 'every type made at the rating its numbers rate has the master sheet\'s numbers -- 200 men of each, the worst a ' + sh.worst + ' of a point off them on average (the ' + sh.worstK + '), on the sheet\'s 1 to 20 -- and every one of the ' + sh.n + ' the rating he was made for');
ok(!sh.bad.length && sh.stopper.strength === 0.5 && sh.stopper.crossing === 0.7 && sh.stopper.speed > 0.5 && sh.stopper.speed < 0.7,
  'how widely a style\'s men scatter goes by how good it is at the stat: its best half a point a standard deviation (the sheet\'s 1), its worst 0.7 (1.4), the rest between in the sheet\'s order -- the Stopper\'s strength ' + sh.stopper.strength + ', his speed ' + sh.stopper.speed + ', his crossing ' + sh.stopper.crossing + (sh.bad.length ? ' (out: ' + sh.bad.slice(0, 4).join(', ') + ')' : ''));
ok(sh.paceSd >= 1.1 && sh.paceSd <= 1.9 && sh.defSd >= 0.45 && sh.defSd <= 0.95,
  'and two men of a style aren\'t the same man (0.51 and 0.7 to v390): 3000 Wingers made at his rating, his pace (his best) ' + sh.paceSd + ' a standard deviation (v411: a sprinter or not) and his heading (his worst) ' + sh.defSd);

// --- THE EXHIBITION CLUBS' MEN --------------------------------------------------------------------------------------------
const ex = await page.evaluate(() => { const M = window.__M, n = {}, at = { DM: {}, CM: {}, AM: {} };
  for(const c of M.CLUBS){ const sq = M.clubSquadGen(c); for(const e of sq) if(e && e.style){ n[e.style] = (n[e.style] || 0) + 1; const p = M.natPos(e); if(at[p]) at[p][e.style] = (at[p][e.style] || 0) + 1; } }
  const lists = ['3-1-3-1', '3-2-1-2'].map(f => M.slotStylesFor(f).filter(Boolean).flat());
  return { n, at, inLists: ['insidefwd', 'onevone', 'pressfwd', 'mwinger', 'trickster', 'speedster', 'defwinger', 'paceywinger', 'power'].filter(k => lists.flat().includes(k)), clubs: M.CLUBS.length }; });
info('the ' + ex.clubs + ' exhibition clubs\' men in the middle: ' + JSON.stringify(ex.at));
ok(!ex.n.insidefwd && !ex.n.onevone && !ex.n.pressfwd && !ex.n.mwinger && !ex.n.trickster && !ex.n.speedster && !ex.n.defwinger && !ex.n.paceywinger && !ex.n.power && !ex.inLists.length, 'no Inside forward, One-on-one keeper, Pressing forward, Wide runner, Trickster, Speedster, Defensive winger, Pacey winger or Power forward in any exhibition club, nor in any spot\'s list');
ok((ex.at.AM.playmaker || 0) > 0 && (ex.at.DM.ballwinner || 0) > 0 && (ex.at.CM.completemid || 0) > 0 && (ex.n.winger || 0) > 0,
  'their attacking midfielders include playmakers (' + (ex.at.AM.playmaker || 0) + '), their holding ones ball-winners (' + (ex.at.DM.ballwinner || 0) + '), their central ones complete midfielders (' + (ex.at.CM.completemid || 0) + '); wingers among their men (' + (ex.n.winger || 0) + ')');

// --- AN INSIDE FORWARD KEPT FROM BEFORE: the winger his stats fit best, as he was ---------------------------------------------
// (one made as v142 made them: a winger's averages and the Inside forward's offsets, a little either way)
const rl = await page.evaluate(() => { const M = window.__M, was = { speed:1, acceleration:1, dribbling:0.5, shotAcc:1, offIQ:1, composure:0.5, strength:-1.5, crossing:-1, curve:-0.5, heading:-0.5 };
  const R = M.cwMul(77), tally = {};
  for(let i = 0; i < 300; i++){ const s = {}; for(const k in M.ARCH.ATT) s[k] = Math.max(1, Math.min(10, Math.round((M.ARCH.ATT[k] + (was[k] || 0) + (R() * 2 - 1) * 0.9) * 2) / 2));
    const t = M.typeKept('insidefwd', 'ATT', s); tally[t] = (tally[t] || 0) + 1; }
  const wasK = { keeperSpd:1, gkDiveRange:1, composure:0.5, gkReach:-0.5, gkHandling:-0.5, gkReflex:-0.5 }, ktally = {};
  for(let i = 0; i < 300; i++){ const s = {}; for(const k in M.ARCH.GK) s[k] = Math.max(1, Math.min(10, Math.round((M.ARCH.GK[k] + (wasK[k] || 0) + (R() * 2 - 1) * 0.9) * 2) / 2));
    const t = M.typeKept('onevone', 'GK', s); ktally[t] = (ktally[t] || 0) + 1; }
  const wasP = { acceleration:1, stamina:2, tackle:1, strength:0.5, defIQ:0.5, interceptions:0.5, shotAcc:-0.5, composure:-0.5, ballControl:-0.5 }, ptally = {};   // (v145: a Pressing forward as v144 made him)
  for(let i = 0; i < 300; i++){ const s = {}; for(const k in M.ARCH.ATT) s[k] = Math.max(1, Math.min(10, Math.round((M.ARCH.ATT[k] + (wasP[k] || 0) + (R() * 2 - 1) * 0.9) * 2) / 2));
    const t = M.typeKept('pressfwd', 'ATT', s); ptally[t] = (ptally[t] || 0) + 1; }
  // ...a side kept on the exhibition screen with one in it
  const c = M.CLUBS[3], side = M.clubSide(c.id), i = side.squad.findIndex(e => e && e.role === 'ATT');
  const e = side.squad[i]; e.style = 'insidefwd'; const stats0 = JSON.stringify(e.stats);
  const all = JSON.parse(localStorage.getItem('ft_clubsq') || '{}') || {}; all[c.id] = side; localStorage.setItem('ft_clubsq', JSON.stringify(all));
  const back = M.clubSide(c.id).squad[i]; localStorage.removeItem('ft_clubsq');
  return { tally, ktally, ptally, kept: { style: back.style, same: JSON.stringify(back.stats) === stats0 } }; });
info('300 Inside forwards made as v142 made them, re-labelled: ' + JSON.stringify(rl.tally) + '; 300 One-on-one keepers made as v143 made them: ' + JSON.stringify(rl.ktally) + '; one in a kept side: ' + JSON.stringify(rl.kept));
const WT = ['winger', 'invwinger', 'wideforward', 'raumdeuter', 'widetarget'], tl = rl.tally, nW = WT.reduce((a, k) => a + (tl[k] || 0), 0), kt = rl.ktally, nK = ['allround', 'shotstopper', 'sweeperkeeper'].reduce((a, k) => a + (kt[k] || 0), 0);
ok(nW === 300, 'an Inside forward from before is the winger his stats fit best (' + JSON.stringify(tl) + ')');
const ST = ['complete', 'poacher', 'advanced', 'target', 'falsenine', 'second'], pt = rl.ptally, nP = ST.reduce((a, k) => a + (pt[k] || 0), 0);
ok(nP === 300 && (pt.complete || 0) > 120, 'a Pressing forward from before (v145) is the striker his stats fit best -- most of them Complete forwards (' + JSON.stringify(pt) + ')');
ok(nK === 300 && (kt.sweeperkeeper || 0) > 150, 'a One-on-one keeper from before is the keeper his keeping fits best -- most of them Sweeper keepers, quick off their line as he was (' + JSON.stringify(kt) + ')');
ok(WT.includes(rl.kept.style) && rl.kept.same, 'one in an exhibition side kept from before: re-labelled (' + rl.kept.style + '), his stats as they were');

// --- A CAREER KEPT FROM BEFORE: its Inside forwards re-labelled, its playmakers attacking midfielders -------------------------
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150); await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
if(await page.isVisible('#confirmModal.on')) await page.click('#confirmModal [data-cf="yes"]');
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 }); await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Fenmoor Athletic');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
const cr = await page.evaluate(() => { const M = window.__M, d = JSON.parse(JSON.stringify(M.d)), W = d.world; M.mgMigrate(d);   // (as it's kept now, first)
  const all = [...d.roster, ...(W.free || []), ...(d.youth || []), ...Object.values(W.clubs).flatMap(c => c.players || [])];
  const wing = all.filter(p => p.role === 'ATT' && p.subRole === 'WNG').slice(0, 12), mids = all.filter(p => p.role === 'MID' && p.style === 'playmaker');
  const bw = all.filter(p => p.role === 'MID' && p.style === 'ballwinner'), cm = all.filter(p => p.role === 'MID' && p.style === 'covermid'), gks = all.filter(p => p.role === 'GK').slice(0, 6);
  const sts = all.filter(p => p.role === 'ATT' && p.subRole === 'STK').slice(0, 8);
  const before = wing.concat(gks, sts).map(p => ({ at: p.at, ovr: p.ovr }));
  for(const p of wing) p.style = 'insidefwd';                      // (a career saved with Inside forwards in it)
  for(const p of gks) p.style = 'onevone';                         // (...and One-on-one keepers)
  for(const p of sts) p.style = 'pressfwd';                        // (...and Pressing forwards: v145)
  const wms = all.filter(p => p.role === 'MID' && p.subRole === 'WM' && !p.star).slice(0, 8), trk = all.filter(p => p.role === 'ATT' && p.subRole === 'WNG' && !p.star && !wing.includes(p)).slice(0, 8);
  const spd = all.filter(p => p.role === 'ATT' && p.subRole === 'STK' && !p.star && !sts.includes(p)).slice(0, 8), at355 = wms.concat(trk, spd).map(p => p.at);
  for(const p of wms) p.style = 'mwinger'; for(const p of trk){ p.style = 'trickster'; delete p.sp; } for(const p of spd) p.style = 'speedster';   // (v355: a career saved with Wide runners, Tricksters and Speedsters in it)
  for(const p of mids) p.subRole = 'CM';                           // (...its playmakers central midfielders, as they were before v143)
  for(const p of bw) p.subRole = 'CM'; for(const p of cm) p.subRole = 'DM';   // (...its ball-winners CMs and its cover midfielders DMs, as in v143)
  M.mgMigrate(d);
  const rated = p => p.ovr === Math.max(32, Math.min(p.star ? 99 : 97, M.cwOverall(p.role, M.mgStats(p), p.style)));   // (a star can be 99)
  const moved = wing.concat(gks, sts).map((p, i) => p.ovr - before[i].ovr);
  return { wing: wing.map(p => p.style), gks: gks.map(p => p.style), sts: sts.map(p => p.style), same: wing.concat(gks, sts).every((p, i) => p.at === before[i].at && rated(p)),
    moved: Math.max(...moved.map(Math.abs)), wms: wms.map(p => p.style), trk: trk.map(p => p.style), spd: spd.map(p => p.style), trkSp: trk.map(p => p.sp),
    same355: wms.concat(trk, spd).every((p, i) => p.at === at355[i] && rated(p)) && wms.every(p => p.subRole === 'WM') && trk.every(p => p.subRole === 'WNG') && spd.every(p => p.subRole === 'STK'), mids: mids.length, midsAM: mids.filter(p => p.subRole === 'AM').length,
    bw: bw.length, bwDM: bw.filter(p => p.subRole === 'DM').length, cm: cm.length, cmCM: cm.filter(p => p.subRole === 'CM').length,
    leftover: all.filter(p => ['insidefwd', 'onevone', 'pressfwd', 'mwinger', 'trickster', 'speedster'].includes(p.style)).length }; });
info('a career kept from before: its Inside forwards now ' + cr.wing.join(' ') + '; its Pressing forwards ' + cr.sts.join(' ') + '; its One-on-one keepers ' + cr.gks.join(' ') + '; ' + cr.midsAM + ' of its ' + cr.mids + ' playmakers AMs, ' + cr.bwDM + ' of ' + cr.bw + ' ball-winners DMs, ' + cr.cmCM + ' of ' + cr.cm + ' cover midfielders CMs');
ok(cr.wing.length === 12 && cr.wing.every(s => WT.includes(s)) && cr.gks.every(s => ['allround', 'shotstopper', 'sweeperkeeper'].includes(s)) && cr.sts.length === 8 && cr.sts.every(s => ST.includes(s)) && cr.same && !cr.leftover,
  'a career kept from before: every Inside forward the winger his stats fit best, every Pressing forward the striker, every One-on-one keeper the keeper -- yours, the clubs\', free, youth -- their attributes as they were, each rated by the style he\'s labelled (v355; the most any moved ' + cr.moved + ')');
info('...its Wide runners now ' + cr.wms.join(' ') + '; its Tricksters ' + cr.trk.join(' ') + ' (ceilings ' + cr.trkSp.join(' ') + '); its Speedsters ' + cr.spd.join(' '));
const WM4 = ['widemid', 'wideplaymaker', 'crosser'];
ok(cr.wms.length === 8 && cr.wms.every(s => WM4.includes(s)) && cr.trk.length === 8 && cr.trk.every(s => WT.includes(s)) && cr.spd.length === 8 && cr.spd.every(s => ST.includes(s)) && cr.same355 && cr.trkSp.every(v => v === 5),
  'v355: a Wide runner kept from before is the wide midfielder his stats fit best, a Trickster the winger (his ceiling five stars, as it was), a Speedster the striker -- their attributes as they were, each rated by his new style');
ok(cr.mids > 0 && cr.midsAM === cr.mids && cr.bwDM === cr.bw && cr.cmCM === cr.cm, 'and its playmakers attacking midfielders, its ball-winners holding ones, its cover midfielders central ones (' + cr.midsAM + '/' + cr.mids + ', ' + cr.bwDM + '/' + cr.bw + ', ' + cr.cmCM + '/' + cr.cm + ')');

process.exitCode = rep.finish();
await browser.close();
