// FOOTBALL CLASSIC, TACTICS: a shape with the ball and one without it (v127: eleven, every one for either -- 2-3-3 and
// 2-4-2, attacking only, gone; v124: nine a side; v126: the two with five at the back gone), width as COMPACT / BALANCED / WIDE, seven styles each
// with its own block without the ball (no posture to set), anyone in any position (the keeper too), the team's instructions
// (v112: no man's or spot's own -- the lines to drag, a style's own set, kept with the career, the same in the match), skill stars in
// the match (each man's own, one to five: which moves each allows is classic-moves.mjs), and POSITIONS: a man's own, his
// second ones (CB: FB; FB: WM, CB; DM: CM, CB; CM: DM, AM, WM; AM: CM, W, ST; WM: FB, W; W: WM, ST; ST: W -- v127, DM and
// AM positions of their own again) and the rest -- what each costs his Off IQ and Def IQ in a match (the spot with the ball his
// Off IQ, the one without it his Def IQ), his rating there, the marks on the team sheet (v311), the computer's clubs picking
// their men by them. On a copy of the game that lets the test reach the match.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={statOf, posPenOf, natPos, posFit, fitPos, fitOfP, POS_MAIN, POS_SECOND, STYLES, FIT_PEN, rateAt, players:()=>players, SUBS:()=>SUBS, controlled:()=>controlled, forms:()=>[myForm,myFormDef,rForm,rFormDef], LINEUP:()=>LINEUP, SQUAD:()=>SQUAD, TAC, CLUBS, defFormFor, cwFormFor, postureOf, styleKey, setStyle, ATK_ONLY, DEF_ONLY, POS_OF, TI:()=>TI, tiDefault, holderOf:t=>{ holderCache[t]=null; return holderOf(t); }};\n  const LAB_TITLE=');
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');   // (injuries off: a man hurt in a match would change who plays -- manager-injury.mjs is injuries' test)
patch('  // ===== END MANAGER CAREER', '  window.__S={get d(){ return CAREER&&CAREER.data; }, mgSave, careerStars, natPos, posFit, fitPos, spotFit, ovrAt, careerSquad, careerSlots, cwFormFor, mgAiClubs, careerMapDef, defFormFor, postureOf, TI_OPTS, sheetSpots, fitCls, FIT_COL, shAt, PITCH_LEN};\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-tac-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: 'aside' });   // (a career: its Monday papers put aside)
const { ok, info } = rep;
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('ft_mgr_slot1')));

// --- the computer defends in a shape there is (none for attacking only now: v127) ------------------------------------
const STYLES = ['neutral','gegen','control','wing','direct','counter'];   // (v204: one COUNTER-ATTACK for the two counters)
const bad = await page.evaluate(STYLES => { const T = window.__T, out = [];
  for(const c of T.CLUBS) for(const po of ['press','neutral','lowblock']){ const f = T.defFormFor(c.form, po); if(T.ATK_ONLY.includes(f) || !T.POS_OF[f]) out.push(c.id + ' ' + po + ' ' + f); }
  for(const st of STYLES) for(let i = 0; i < 40; i++){ const club = { name: 'Club ' + i, style: st };   // (each style without the ball in its own block)
    const f = T.defFormFor(T.cwFormFor(club), T.postureOf(st)); if(T.ATK_ONLY.includes(f) || !T.POS_OF[f]) out.push(st + ' ' + f); }
  return out; }, STYLES);
ok(bad.length === 0 && !(await page.evaluate(() => window.__T.ATK_ONLY.length)), 'every computer side defends in one of the shapes, none of them for attacking only (v127: 2-3-3 and 2-4-2 gone)' + (bad.length ? ': ' + bad.slice(0, 4).join(', ') : ''));
const badA = await page.evaluate(STYLES => { const T = window.__T, out = [];
  for(const c of T.CLUBS) if(T.DEF_ONLY.includes(c.form)) out.push(c.id);
  for(const st of STYLES) for(let i = 0; i < 40; i++){ const f = T.cwFormFor({ name: 'Club ' + i, style: st }); if(T.DEF_ONLY.includes(f)) out.push(st + ' ' + f); }
  return out; }, STYLES);
ok(badA.length === 0, 'no computer side attacks in a shape for defending only (there are none now)');

// --- a career: the tactics screen ------------------------------------------------------------------
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0');
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Fenmoor Athletic');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
if(await page.isVisible('#storyModal.on')){ await page.click('#storyModal [data-st="answer"]'); await page.waitForTimeout(40); await page.click('#storyModal [data-st="phone"]'); await page.waitForTimeout(40); }   // (the phone rings on the first day of pre-season: answered)
await page.emulateMedia({ reducedMotion: 'reduce' });   // (the buildings open at once, the days just turn)
await page.evaluate(() => { const d = window.__S.d; d.lv.train = 4; window.__S.mgSave(d); });   // (every shape, style and instruction: the training pitch's locks are manager-career.mjs's)
await page.click('#chCampus [data-bldg="plan"]'); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(100);
// (v311: GAMEPLAN's TEAM SHEET -- the nine a row each, THE BENCH or NOT TAKEN beside them, and on the right the shape small
// with WITH BALL / WITHOUT, BEST 9 and SHAPE, WIDTH and STYLE, each ‹ value › with its menu on the value; the team's
// instructions a tab of their own, INSTRUCTIONS. v285-v310 TACTICS in three columns, BEST 9 on SELECTION)
// (v315) the plan's chips under the pitch on TACTICS (v313-v314 the Team sheet dock's PLAN), the Team sheet the men alone
const tab = async t => { if(!(await page.$(`#bpTabs .bpTab.on[data-tab="${t}"]`))){ await page.click(`#bpTabs .bpTab[data-tab="${t}"]`); await page.waitForTimeout(100); } };
const plan = () => tab('Tactics');
// the shape, the width and the style: a menu on each one's value -- open one, pick from it (it closes)
const menu = async k => { await tab('Tactics'); if(!(await page.$(`#bpBody [data-tdrop="${k}"].on`))){ await page.click(`#bpBody [data-tdrop="${k}"]`); await page.waitForTimeout(60); } };
const shut = async () => { if(await page.$('#bpBody [data-tdrop].on')){ await page.click('#bpBody [data-tdrop].on'); await page.waitForTimeout(60); } };
// (v312) WITH THE BALL or WITHOUT: v315 the card's WITH BALL / WITHOUT on TACTICS (v312-v314 the SHOWING chip)
const phase = async v => { await plan(); if(await page.$(`#bpBody [data-ctphase="${v}"]`)){ await page.click(`#bpBody [data-ctphase="${v}"]`); await page.waitForTimeout(80); } };
const pick = async (k, sel) => { await menu(k); await page.click('#bpBody ' + sel); await page.waitForTimeout(80); };
await plan(); ok(/WITH BALL/.test(await page.textContent('#bpBody .shPh .shPhB.on')) && !(await page.$('#bpBody .shCh[data-ctphase]')), 'WITH BALL lit under the pitch, a tap for WITHOUT (v322: under the pitch on both tabs; v315-v321 on the card; v312 a chip in the dock, v313 on its PLAN)');
await menu('form');
ok(!(await page.isDisabled('#bpBody [data-cform="3-1-3-1"]')), 'with the ball, 3-1-3-1 can be picked');
ok((await page.$$('#bpBody [data-cform]')).length === 16 && !(await page.$('#bpBody [data-cform="5-2-1"]')) && !(await page.$('#bpBody [data-cform="2-3-3"]')), 'sixteen shapes (v213: five of them copies), none with five or two at the back (v126: 5-2-1 and 5-1-2 gone; v127: 2-3-3 and 2-4-2)');
await page.click('#bpBody [data-cform="3-2-3"]'); await page.waitForTimeout(80);
await pick('width', '[data-cwidth="1.18"]');
await phase('def');
await menu('form');
ok((await page.$$('#bpBody [data-cform]:not([disabled])')).length === 16, 'without it, every one of them can be picked too (v127: none for attacking only)');
await page.click('#bpBody [data-cform="4-2-2"]'); await page.waitForTimeout(80);
ok((await save()).formDef === '4-2-2', 'without it, a back four: 4-2-2');
await pick('form', '[data-cform="4-3-1"]');
await pick('width', '[data-cwidth="0.84"]');
let d = await save();
ok(d.formation === '3-2-3' && d.formDef === '4-3-1', 'saved: 3-2-3 with the ball, 4-3-1 without');
ok(d.width.atk === 1.18 && d.width.def === 0.84, 'saved: wide with the ball, compact without');
ok(d.lineup.def.length === 8 && [...d.lineup.def].sort().join() === [...d.lineup.atk].sort().join(), 'the same eight defend, in the defending spots');
await menu('width');
const widths = await page.$$eval('#bpBody [data-cwidth]', ns => ns.map(n => n.textContent));
ok(String(widths) === 'COMPACT,BALANCED,WIDE', 'width: ' + widths.join(' / '));
await shut();
// six styles, each with its own block without the ball: no posture to set (a gegenpress presses high, a counter-attack sits a little deep)
ok(!(await page.$('#bpBody [data-tdrop="posture"]')) && !(await page.$('#bpBody [data-cposture]')), 'without the ball: no posture menu');
await menu('style');
const styles = await page.$$eval('#bpBody [data-cstyle]', ns => ns.map(n => n.textContent));
ok(String(styles) === 'BALANCED,GEGENPRESS,CONTROL POSSESSION,WING PLAY,DIRECT,COUNTER-ATTACK', 'the styles: ' + styles.join(' / '));
await page.click('#bpBody [data-cstyle="counter"]'); await page.waitForTimeout(80);
d = await save();
ok(d.style === 'counter' && !('posture' in d), 'picked without the ball, it is the style (nothing else saved): ' + d.style);
await phase('atk');
ok(!(await page.$('#bpBody [data-tdrop="posture"]')) && (await page.textContent('#bpBody [data-tdrop="style"] .shChT b')) === 'COUNTER', 'with the ball: the same style (v312: COUNTER on its chip, the menu has it whole), and no posture menu');
await pick('style', '[data-cstyle="gegen"]');
d = await save();
ok(d.style === 'gegen', 'GEGENPRESS picked: ' + d.style);
const blocks = await page.evaluate(STYLES => { const T = window.__T, o = {};
  for(const s of STYLES){ T.setStyle('R', s); o[s] = [T.TAC.R.off, T.TAC.R.def, T.TAC.R.brk].filter(Boolean).join('/'); }
  T.setStyle('R', 'neutral');
  o.old = [['tiki','neutral'], ['counter','lowblock'], ['counter','neutral'], ['counter','press'], ['neutral','press'], ['neutral','lowblock'], ['wing','press'], ['fluid',null], ['dcounter',null]].map(a => T.styleKey(a[0], a[1])).join();
  return o; }, STYLES);
ok(blocks.gegen === 'gegen/press' && blocks.counter === 'counter/lowblock/mixed' && blocks.control === 'control/neutral'
   && ['neutral','wing','direct'].every(s => blocks[s] === s + '/neutral'), 'each style its own block: ' + JSON.stringify(blocks));
ok(blocks.old === 'control,counter,counter,counter,gegen,neutral,wing,counter,counter', 'an old save\'s style and posture read as one of the new styles (tiki-taka, counter low / mid / high, balanced pressing, balanced low, wing pressing; v204: FLUID COUNTER and DIRECT COUNTER a COUNTER-ATTACK): ' + blocks.old);

// DRAGGING: pick a man up and put him on another (a mouse drags at once; a finger holds him first: see classic-ui)
const centre = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
async function drag(a, b, peek){ const p = await centre(a), q = await centre(b); await page.mouse.move(p.x, p.y); await page.mouse.down();
  for(let i = 1; i <= 8; i++){ await page.mouse.move(p.x + (q.x - p.x) * i / 8, p.y + (q.y - p.y) * i / 8); await page.waitForTimeout(15); }
  const seen = peek ? await page.evaluate(peek) : null; await page.mouse.up(); await page.waitForTimeout(100); return seen; }

// anyone anywhere: the keeper out, a defender in goal (v311: his row dragged onto the keeper's; the tactics pitch's men before)
const gkBefore = d.lineup.gk, field = d.lineup.atk[0];
await phase('atk'); await tab('Team sheet');
ok(!(await page.$('[data-imove]')), 'no MOVE button: a man is moved by dragging him onto another (v311; v312 on the pitch)');
await drag('#bpBody .shTile[data-k="1"]', '#bpBody .shTile[data-k="0"]');
d = await save();
ok(d.lineup.gk === field && d.lineup.atk.includes(gkBefore) && d.lineup.def.includes(gkBefore), 'an outfielder in goal, the keeper outfield (both phases)');
const tok = await page.$eval('#bpBody .shPf .shTile[data-k="0"]', e => { const o = e.querySelector('.shTP'); return { far: o.style.color === 'var(--bad)', pos: o.textContent, ovr: parseInt(e.querySelector('.shTO').textContent, 10) }; });
ok(tok.far && tok.ovr < d.roster[field].ovr, 'far out of position (v300: in goal) he plays below his rating, his position in red on his tile (v312: ' + tok.pos + '): ' + tok.ovr + ' in goal, ' + d.roster[field].ovr + ' as a ' + d.roster[field].role);
await page.click('#bpBody .shSdHd [data-mg="best8"]'); await page.waitForTimeout(80);
d = await save();
ok(d.roster[d.lineup.gk].role === 'GK', 'BEST 9 (v312: over the pitch\'s far stand) puts a keeper back in goal');

// THE TEAM'S INSTRUCTIONS (v112: no man's own, nor a spot's; v161: without the ball only; v284: with the ball the wingers'
// and the overlaps). v311: a tab of their own, INSTRUCTIONS. v313: on the pitch -- the nine as dots, a sheet over the half
// they aren't about (WITH BALL over ours, WITHOUT over theirs) with a row of choices each, the one picked lit, a row the
// shape has no men for greyed; the lines (without the ball the defensive line and the line of engagement: in range, never
// closer than 14 m; with it the back line's top) dragged on the pitch, or by their tags; v315: under the pitch a rail with
// the lines' tags, which drags them where the sheet covers them (no note, no ENGAGE WITH row: it comes with the style). Kept with the career, a style's own when it's picked. (v285-v310: in TACTICS' right column, a man tapped his
// card in their place; v311-v312 two columns of ‹ value › rows beside two small pitches)
const panel = () => page.evaluate(() => { const B = document.querySelector('#bpBody .shI'); if(!B) return null;
  const rows = [...B.querySelectorAll('.shShRows .shTi')], lbl = r => r.querySelector('.shTiL > span').textContent;
  return { head: B.querySelector('.shShHd > span').textContent, seg: (B.querySelector('.shPh .shPhB.on') || {}).textContent, lines: (o => [o.dl, o.loe, o.dp].map(Math.round).join())(window.__S.d.ti), ph: B.querySelector('.shPf').dataset.shlines,
    rows: rows.filter(r => !r.classList.contains('off')).map(lbl), off: rows.filter(r => r.classList.contains('off')).map(lbl),
    on: [...B.querySelectorAll('.shOpt.on[data-cti]')].map(b => b.dataset.cti + '=' + b.dataset.v), tags: [...B.querySelectorAll('.shTg[data-shtag]')].map(n => n.textContent.replace(' ⇆', '')),
    dots: B.querySelectorAll('.shDot').length, rail: B.querySelectorAll('.shRail, .shRlTg').length, gone: B.querySelectorAll('.shTipBox, .shReset, [data-cti="eng"]').length, men: B.querySelectorAll('.shTile, .shPop').length, best: !!B.querySelector('[data-mg="best8"]') }; });
// a choice tapped: lit once it's taken
const setTi = async (k, v) => { const b = await page.$(`#bpBody .shI .shOpt[data-cti="${k}"][data-v="${v}"]`); if(!b) return false; await b.click(); await page.waitForTimeout(80);
  return !!(await page.$(`#bpBody .shI .shOpt.on[data-cti="${k}"][data-v="${v}"]`)); };
let lu = d.lineup;
const sheetTi = await page.$$eval('#bpBody .shTi, #bpBody .tiPitch, #bpBody .shSheet', ns => ns.length);
await tab('Tactics');
let pn = await panel();
info('with the ball: ' + (pn && pn.rows.join(', ') + ' (shut: ' + pn.off.join(', ') + ') -- ' + pn.on.join(' ')));
ok(pn && pn.head === 'INSTRUCTIONS' && pn.seg === 'WITH BALL' && pn.ph === 'atk' && pn.dots === 9 && !pn.men && !pn.best && !sheetTi
   && String(pn.rows) === 'WINGER RUNS,WINGER WIDTH,DEF OVERLAP,TRANSITION' && String(pn.off) === 'WIDE MIDS' && String(pn.tags) === 'DEF HEIGHT' && pn.on.includes('wmove=bal') && pn.on.includes('dover=final') && pn.on.includes('trA=bal'),
  'v311: the instructions a tab of their own (none on the Team sheet); v313 on the pitch, the nine as dots (no tiles, no BEST 9), the sheet\'s WITH BALL lit -- with the ball (v284) the wingers\' rows for this shape, wingers in it, and DEF OVERLAP, WIDE MIDS shut; v322 the back line\'s top dragged on the pitch alone, its tag DEF HEIGHT (no BACK LINE UP TO row), and TRANSITION last, BALANCED: ' + (pn && pn.rows.join(', ')));
const w1 = await setTi('wmove', 'feet'), w2 = await setTi('dover', 'build'); d = await save();
ok(w1 && w2 && d.ti.wmove === 'feet' && d.ti.dover === 'build', 'with the ball, set and kept with the career: WINGER RUNS ' + d.ti.wmove + ', DEF OVERLAP ' + d.ti.dover);
await page.click('#bpBody .shI .shPh [data-ctphase="def"]'); await page.waitForTimeout(150);
pn = await panel();
ok(pn && pn.seg === 'WITHOUT' && pn.ph === 'def' && String(pn.rows) === 'DEFENDERS,DEF TACKLES,MID TACKLES,FORWARDS,FWD SPRINT,TRANSITION' && !pn.off.length,
  'WITHOUT: ' + (pn && pn.rows.join(', ')));
ok(String(pn.tags) === 'BACK LINE,ENGAGE' && pn.lines.startsWith('46,68,') && pn.on.includes('dtk=tackle') && pn.on.includes('mtk=tackle') && pn.on.includes('aline=press') && pn.on.includes('trD=press'), 'GEGENPRESS picked, its instructions came with it (v322: TRANSITION QUICK PRESS too) (the lines at ' + pn.lines + '; v322 their tags BACK LINE and ENGAGE, no metres till one is dragged): ' + pn.tags.join(', ') + ' -- ' + pn.on.join(' '));
// the lines dragged (v313: on the pitch, or by a line's tag, which may sit off it, clear of the sheet): the line of engagement
// up 6 m, about 74; the back line up into it stops at 50 m (as high as it goes); the line of engagement back down into it
// stops 14 m in front of it
const dragLine = async (k, dm, byTag) => { const g = await page.evaluate(([k, dm, byTag]) => { const S = window.__S, el = document.querySelector('#bpBody .shI .shPf'), r = el.getBoundingClientRect(), o = S.d.ti, P = (m, v) => S.shAt(m / S.PITCH_LEN, v);
    let x, y, v = 0.5; if(byTag){ const t = el.querySelector('.shTg[data-shtag="' + k + '"]').getBoundingClientRect(), y0 = S.shAt(0, 0)[1], y1 = S.shAt(0, 1)[1]; x = t.left + t.width / 2; y = t.top + t.height / 2; v = Math.min(1, Math.max(0, ((y - r.top) / r.height * 100 - y0) / (y1 - y0))); }
    else { const p = P(o[k], v); x = r.left + p[0] / 100 * r.width; y = r.top + p[1] / 100 * r.height; }
    return { x, y, dx: (P(o[k] + dm, v)[0] - P(o[k], v)[0]) / 100 * r.width }; }, [k, dm, byTag]);
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x + g.dx, g.y, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80); };
await dragLine('loe', 6, true); d = await save(); const l1 = [d.ti.dl, d.ti.loe];
await dragLine('dl', 26, false); d = await save(); const l2 = [d.ti.dl, d.ti.loe];
await dragLine('loe', -34, true); d = await save(); const l3 = [d.ti.dl, d.ti.loe];
pn = await panel();
const held = await (async () => { const t = await page.$eval('#bpBody .shI .shTg[data-shtag="loe"]', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(t.x, t.y); await page.mouse.down(); await page.waitForTimeout(60); const s = await page.$eval('#bpBody .shI .shTg[data-shtag="loe"]', e => e.textContent.replace(' ⇆', '')); await page.mouse.up(); await page.waitForTimeout(80); return s; })();
pn = await panel();
ok(l1[0] === 46 && Math.abs(l1[1] - 74) <= 1 && l2.join() === '50,' + l1[1] && l3.join() === '50,65' && String(pn.tags) === 'BACK LINE,ENGAGE' && held === 'ENGAGE 65 m',
  'the lines dragged: the line of engagement up by its tag (' + l1 + '), the back line up into it on the pitch stopping at its highest (' + l2 + '), the line of engagement down into it stopping 15 m short (' + l3 + '; v322 15 m, 14 before); its tag says how far up only while it\'s held (' + held + ')');
await setTi('dline', 'trap'); await setTi('dtk', 'front');
pn = await panel();
ok(!pn.rail && !pn.gone, 'v322: no rail under the rows (v315-v321), the lines dragged on the pitch alone; no ENGAGE WITH row');
// back on the Team sheet a man tapped: his card pops up over it (the instructions on their own tab, as they were)
await tab('Team sheet'); await page.click('#bpBody .shTile[data-k="5"]'); await page.waitForTimeout(80);
const cardUp = !!(await page.$('#bpBody .shPop .shCard')); await page.click('#bpBody .shCard .shX'); await page.waitForTimeout(60);
await tab('Tactics'); pn = await panel();
ok(cardUp && pn && pn.on.includes('dline=trap') && pn.on.includes('dtk=front'), 'a man tapped on the Team sheet: his card; back on INSTRUCTIONS the same set, the team\'s -- ' + (pn && pn.on.join(' ')));
d = await save();
const tiKeep = d.ti;
ok(tiKeep.eng === 'fwd' && tiKeep.dline === 'trap' && tiKeep.dtk === 'front' && tiKeep.mtk === 'tackle' && tiKeep.aline === 'press' && tiKeep.wmove === 'feet' && tiKeep.dover === 'build' && !('build' in tiKeep) && !['druns', 'mruns', 'aruns', 'wide'].some(k => k in tiKeep),
  'kept with the career (v315: ENGAGE WITH the style\'s, GEGENPRESS\'s forwards), and none of the old with-the-ball settings among it: ' + JSON.stringify(tiKeep));
const posRi = { st: lu.atk[5], cb: lu.def[0], cm: lu.def[4] };
await phase('atk'); await tab('Team sheet');   // (back to the shape with the ball)

// two of the nine swapped (v311: on the Team sheet -- his row carried onto the other's, and while it's carried the other
// rows show what he'd be worth at each man's spot. The tactics pitch's drag before)
const a0 = lu.atk[1], b0 = lu.atk[2], def0 = d.lineup.def.slice();
const fits = await drag('#bpBody .shTile[data-k="2"]', '#bpBody .shTile[data-k="3"]', () => document.querySelectorAll('#bpBody .shPf .shTile.at').length);
d = await save();
ok(fits >= 6, 'while a man is carried, the other men show what he\'d be worth at their spots (' + fits + ' of the nine)');
ok(d.lineup.atk[1] === b0 && d.lineup.atk[2] === a0 && d.lineup.def.indexOf(a0) === def0.indexOf(b0) && d.lineup.def.indexOf(b0) === def0.indexOf(a0),
  'swapped with another WITH BALL: they change places with the ball and without it (v311: the sheet; WITHOUT only where they defend, manager-sheet.mjs)');
const dots = await page.$$eval('#bpBody .shPf .shTile.pc[data-ri]', ns => ns.length);
ok(dots === 9, 'the nine on the pitch, a tile each where he plays (v312; the shape small beside rows v311) (' + dots + ')');
lu = d.lineup;
// Contracts (v265; v353 layout A's rows): the list and the man picked, no little pitch beside them (the team is Training's)
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(60); await page.click('#chCampus [data-bldg="squad"]'); await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(100);
const ctr = await page.evaluate(() => ({ list: document.querySelectorAll('#bpBody .laRows .laRow').length, pitch: document.querySelectorAll('#bpBody .sqPitch, #bpBody .tpitch, #bpBody .ptk').length }));
ok(ctr.list >= 14 && !ctr.pitch, 'Contracts: the list (' + ctr.list + ' men), no pitch beside it');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(60); await page.click('#chCampus [data-bldg="plan"]'); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(80);

// --- POSITIONS: his own, his second ones, the rest ------------------------------------------------------------------
const fit = await page.evaluate(() => { const S = window.__S, T = window.__T, spots = ['CB','FB','DM','CM','AM','WM','W','ST'], o = {};
  for(const nat of ['CB','FB','DM','CM','AM','WM','WNG','STK']) o[nat] = spots.map(sp => ({ main: 'M', wide: 'w', second: 's', out: '.', far: 'x' })[S.posFit(nat, sp)]).join('');
  o.pen = T.FIT_PEN; return o; });
info('fits (CB FB DM CM AM WM W ST; M his own, s a second, . out of it, x far out of it): ' + Object.entries(fit).filter(([k]) => k !== 'pen').map(([k, v]) => k + ' ' + v).join(' | '));
ok(fit.CB === 'Ms..xxxx' && fit.FB === 'sM..xs.x' && fit.DM === 's.Ms..xx' && fit.CM === 'x.sMss..' && fit.AM === 'xx.sM.ss' && fit.WM === 'xs...Mw.' && fit.WNG === 'x.x..wMs' && fit.STK === 'xx....sM',
  'a man without an archetype: his own position and his second ones, as given -- a holding, a central and an attacking midfielder each his own (v127), covering the next one along; far out of position at the other end (v300)');
// v118: an ARCHETYPE says where he plays -- its own spots, and the ones it covers -- not his position
const tf = await page.evaluate(() => { const S = window.__S, T = window.__T, spots = ['CB','FB','DM','CM','AM','WM','W','ST'], o = {};
  for(const k in T.STYLES) if(T.STYLES[k].role !== 'GK') o[k] = spots.map(sp => ({ main: 'M', wide: 'w', second: 's', out: '.', far: 'x' })[S.posFit(k, sp)]).join('');
  o.gk = ['allround','shotstopper','sweeperkeeper'].map(k => S.posFit(k, 'GK') + '/' + S.posFit(k, 'CB')).join(' ');   // (v144: three keepers -- no one-on-one keeper)
  o.fpCover = S.fitPos({ role: 'DEF', subRole: 'CB', style: 'cover' }); o.fpNone = S.fitPos({ role: 'DEF', subRole: 'CB' }); o.fpWas = S.fitPos({ role: 'MID', subRole: 'AM', style: 'creator' });
  return o; });
info('archetypes\' fits (CB FB DM CM AM WM W ST): ' + Object.entries(tf).filter(([k]) => !['gk','fpCover','fpNone','fpWas'].includes(k)).map(([k, v]) => k + ' ' + v).join(' | '));
const WANT = { stopper: 'M...xxxx', cover: 'Ms..x.xx', ballplayer: 'M.s..xxx', widecb: 'Ms..x.xx', libero: 'M.Ms..xx', fullback: '.M..xs.x', wingback: 'xM...Msx', deffb: 'sM..x.xx', invfb: '.Mss.sxx',
  ballwinner: '..Ms..xx', deepcreator: '..Ms..xx', anchor: 's.Msx.xx', completemid: 'x.sMs...', boxtobox: 'x.sMss..', covermid: '..sM..xx', mezzala: 'x..Mss..', playmaker: 'xx.sM...', trequartista: 'xx.sM.ss', shadow: 'xx.sM..s', widemid: 'xs.s.Mwx', wideplaymaker: 'x...sMw.',
  halfback: 's.Msx.xx', regista: '..Ms..xx', metronome: 'x.sM..x.', boxcrasher: 'x..Ms...', carrier: 'x..Mss..', defwinger: 'xs...Mw.', crosser: 'xs...Mwx',   // (v355: the new ones; no wide runner, trickster or speedster)
  completedm: '..Ms..xx', pivot: '..Ms..xx', holdingmid: '..sM..xx',   // (v356; w: a wide man in the other wide spot, a point off)
  wideforward: 'xxx..wMs', raumdeuter: 'xxx.swMs', widetarget: 'x.x..wMs', advanced: 'xxx...sM', power: '.xx..x.M', second: 'xx..s..M',
  winger: 'x.x..wM.', paceywinger: 'x.x..wMs', invwinger: 'x.x..wM.', complete: 'xx....sM', poacher: 'xxx....M', target: '.xx..x.M', falsenine: 'xx..s..M' };   // (v300: x far out of position -- a winger at centre-back)   // (v145: no pressing forward)   // (v127: DM and AM spots, and the central midfielders sorted among them; v143: the cover midfielder and the mezzala, the playmaker an AM, no inside forward; v144: the ball-winner a DM, the cover midfielder a CM, the complete midfielder and the pacey winger, an inverted full-back to CM too, a wide playmaker to AM)
const tfBad = Object.keys(WANT).filter(k => tf[k] !== WANT[k]);
ok(!tfBad.length && Object.keys(tf).length === 3 + 1 + Object.keys(WANT).length, 'every archetype\'s own spots and second ones, as agreed: a stopper only a centre-back, a libero a centre-back and a holding midfielder, a wing-back a full-back and a wide midfielder (and a winger at a push), an anchor a holding midfielder who covers centre-back, a false nine a striker who can drop into the hole' + (tfBad.length ? ' -- wrong: ' + tfBad.map(k => k + ' ' + tf[k]).join(', ') : ''));
ok(tf.gk === 'main/far main/far main/far' && tf.fpCover === 'cover' && tf.fpNone === 'CB' && tf.fpWas === 'trequartista', 'a keeper\'s three types (v144): in goal and nowhere else (v300: far out of position outfield); a man goes by his archetype, one without by his position, and a Creator kept from before is a Trequartista (' + tf.gk + ')');
ok(fit.pen.second.offIQ > fit.pen.second.defIQ && fit.pen.second.defIQ > 0 && fit.pen.out.offIQ >= 2 * fit.pen.second.offIQ && fit.pen.out.defIQ >= 2 * fit.pen.second.offIQ && fit.pen.far.offIQ > fit.pen.out.offIQ && fit.pen.far.defIQ > fit.pen.out.defIQ,
  'in a second position a little off his Def IQ out of possession (' + fit.pen.second.defIQ + ') and a little more off his Off IQ on the ball (' + fit.pen.second.offIQ + '); out of position a good deal of both (' + fit.pen.out.offIQ + ', ' + fit.pen.out.defIQ + '); far out of position more again (' + fit.pen.far.offIQ + ', ' + fit.pen.far.defIQ + ')');
// (v311) the marks on the Team sheet: each of the nine's position on his tile (v312; his rating in his row v311) coloured by how he fits his spot, and his card's
// WHERE HE PLAYS every spot coloured the same way, his own ringed (the tactics pitch's men before)
const cardMarks = { n: 0, bad: [], two: [] };
for(let k = 0; k < 9; k++){ await page.click(`#bpBody .shTile[data-k="${k}"]`); await page.waitForTimeout(80);
  const r = await page.evaluate(k => { const S = window.__S, d = S.d, l = d.lineup, ri = [l.gk, ...l.atk][k], p = d.roster[ri], sp = S.sheetSpots(d, 'atk').get(ri), out = [];
    const cls = { main: 'f0', wide: 'f1', second: 'f1', out: 'f2', far: 'f3' }; let now = null;
    for(const s of document.querySelectorAll('#bpBody .shCard .shSpot')){ const lbl = s.querySelector('i').textContent, pos = { STK: 'ST', WNG: 'W' }[lbl] || lbl, has = (s.className.match(/\bf[0-3]\b/) || [''])[0], want = cls[S.posFit(S.fitPos(p), pos)];
      if(s.classList.contains('now')) now = pos; if(has !== want) out.push(S.natPos(p) + '@' + pos + ':' + has); }
    const o = document.querySelector('#bpBody .shTile[data-k="' + k + '"] .shTP'), rc = o ? o.style.color : '?', fc = S.fitCls(S.fitPos(p), sp.role, sp.pos), want = S.FIT_COL[fc] || '';
    if(rc !== want) out.push(S.natPos(p) + ' at ' + sp.pos + ': tile ' + (rc || 'plain') + ', not ' + (want || 'plain'));
    const own = String(sp.pos).split('/')[0], two = own !== sp.pos;   // (a spot two positions fit -- a back three's outside one, CB/FB -- rings the first, CB)
    if(now !== own) out.push(S.natPos(p) + ' at ' + sp.pos + ': ' + (now || 'nothing') + ' ringed');
    return { out, two: two ? S.natPos(p) + ' at ' + sp.pos : null }; }, k);
  cardMarks.n++; cardMarks.bad.push(...r.out); if(r.two) cardMarks.two.push(r.two); await page.click('#bpBody .shCard .shX'); await page.waitForTimeout(60); }
info('his own spot ringed on his card for each of the nine' + (cardMarks.two.length ? ' (a spot two positions fit, ringed at the first: ' + cardMarks.two.join(', ') + ')' : ''));
const marks = await page.evaluate(() => { const S = window.__S, d = S.d, out = { n: 0, bad: [], rate: [] };
  // one man, his rating in each position: his own, a second one, out of it (a cover CB: full-back's a second position of his)
  const p = d.roster.find(q => S.natPos(q) === 'CB') || d.roster.find(q => q.role === 'DEF'), st0 = p.style; p.style = 'cover';
  out.rate = [p.ovr, S.ovrAt(p, 'DEF', 'CB'), S.ovrAt(p, 'DEF', 'FB'), S.ovrAt(p, 'MID', 'WM'), S.natPos(p)]; p.style = st0;
  // the computer's clubs: how their men fit the spots they're picked for
  const n = { main: 0, second: 0, out: 0, far: 0 }, nd = { main: 0, second: 0, out: 0, far: 0 }; for(const c of S.mgAiClubs(d)){ const f = S.cwFormFor(c), sq = S.careerSquad(c, f), sp = S.careerSlots(f, 'atk');
    sq.slice(1).forEach((e, i) => n[S.posFit(S.fitPos(e), S.spotFit(sp[i]))]++);
    // ...and without the ball, in their defending shape
    const fd = S.defFormFor(f, S.postureOf(c.style)), dp = S.careerSlots(fd, 'def'), roster = sq.slice(1);
    S.careerMapDef({ lineup: { atk: [0, 1, 2, 3, 4, 5, 6, 7] }, formation: f, formDef: fd, roster }).forEach((ri, k) => nd[S.posFit(S.fitPos(roster[ri]), S.spotFit(dp[k]))]++); }
  out.clubs = n; out.clubsDef = nd;
  // who defends where: a 3-2-3 in a 4-3-1 needs a fourth defender from midfield -- the anchor (centre-back's one of his
  // second positions) rather than the playmaker beside him (out of position there). (v127: it was a 2-4-2 in a 3-4-1)
  const hold = { formation: '3-2-3', formDef: '4-3-1', lineup: { atk: [0, 1, 2, 3, 4, 5, 6, 7] }, roster: [['CB','cover'], ['CB','stopper'], ['CB','widecb'], ['DM','anchor'], ['CM','playmaker'], ['WNG','winger'], ['STK','poacher'], ['WNG','wideforward']].map(([sub, style]) => ({ role: sub === 'CB' ? 'DEF' : sub === 'STK' || sub === 'WNG' ? 'ATT' : 'MID', subRole: sub, style })) };
  const hp = S.careerSlots('4-3-1', 'def'), hm = S.careerMapDef(hold); out.hold = [hp[hm.indexOf(3)].pos, hp[hm.indexOf(4)].pos];
  return out; });
marks.n = cardMarks.n; marks.bad = cardMarks.bad;
info('your team sheet: ' + marks.n + ' men' + (marks.bad.length ? ', wrong: ' + marks.bad.join(' ') : '') + '; a ' + marks.rate[4] + ' rated ' + marks.rate[0] + ': ' + marks.rate.slice(1, 4).join(' / ') + ' at CB / FB / WM; the computer\'s clubs\' men in their spots: ' + JSON.stringify(marks.clubs));
ok(marks.n >= 8 && !marks.bad.length, 'on the Team sheet (v311) a man in a second position of his has his rating in lime, one out of position in amber, one far out of it in red, one in his own as it was -- in his row, and at every spot on his card\'s WHERE HE PLAYS');
ok(marks.rate[1] === marks.rate[0] && marks.rate[2] < marks.rate[0] && marks.rate[0] - marks.rate[2] <= 3 && marks.rate[3] < marks.rate[2],
  'his rating: his own in his own position (' + marks.rate[1] + '), a little less in a second (' + marks.rate[2] + '), less again out of position (' + marks.rate[3] + ')');
const cl = marks.clubs, all = cl.main + cl.second + cl.out + cl.far;
ok(cl.main / all >= 0.5 && (cl.out + cl.far) / all <= 0.08 && cl.far / all <= 0.02,   // (v204: over thirty new worlds 1.6% to 6.4% out of position, 3.2% to 7% before the counters were one; 5% failed one world in four, so 8%)
   'the computer\'s clubs pick each spot\'s man by position: ' + Math.round(cl.main / all * 100) + '% in their own, ' + Math.round(cl.second / all * 100) + '% in a second, ' + Math.round(cl.out / all * 100) + '% out of position, ' + Math.round(cl.far / all * 100) + '% far out of it');
const cd = marks.clubsDef, allD = cd.main + cd.second + cd.out + cd.far;
ok(marks.hold.join() === 'CB,CM' && (cd.out + cd.far) / allD <= 0.10 && cd.far / allD <= 0.03,   // (v118: archetypes are choosier than positions were -- about 6% now, 4% before; over 120 new worlds 3.6% to 8.8%, so 10%: 8% failed one world in fourteen)
   'who defends where: his own position before another (a 3-2-3 defending in a 4-3-1: the anchor drops into the back four, not the playmaker: ' + marks.hold.join(' / ') + '; the computer\'s clubs without the ball ' + Math.round(cd.main / allD * 100) + '% in their own, ' + Math.round(cd.second / allD * 100) + '% in a second, ' + (cd.out / allD * 100).toFixed(1) + '% out of position, ' + (cd.far / allD * 100).toFixed(1) + '% far out of it)');

// --- the match: the shapes, the instructions and the stars reach the pitch ----------------------------
await page.click('#bldgPanel .bpTopBack');
await page.emulateMedia({ reducedMotion: 'reduce' });
for(let i = 0; i < 40 && !/PLAY/.test(await page.textContent('#chBottom')); i++){ await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(40); }
await page.evaluate(id => { window.__S.d.roster.find(q => q.id === id).cond = 0.6; }, d.roster[posRi.st].id);   // (the striker 60% fit: a game too many)
await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(600);
const ids = { st: d.roster[posRi.st].id, cb: d.roster[posRi.cb].id, cm: d.roster[posRi.cm].id };
const m = await page.evaluate(ids => { const T = window.__T, f = T.forms(), G = T.players().filter(p => p.team === 'G'), R = T.players().filter(p => p.team === 'R');
  const count = (ps, k) => { const o = {}; for(const p of ps){ const r = p[k].role; o[r] = (o[r] || 0) + 1; } return o; };
  const by = id => G.find(p => p.lookKey === id);
  const posOK = G.every(p => p.slotAtk.pos === T.POS_OF[f[0]][p.slotAtk.si] && p.slotDef.pos === T.POS_OF[f[1]][p.slotDef.si]);
  return { f, gAtk: count(G, 'slotAtk'), gDef: count(G, 'slotDef'), rDef: count(R, 'slotDef'), posOK, sty: [T.TAC.G.style, T.TAC.G.def, T.TAC.R.style, T.TAC.R.def, T.postureOf(T.TAC.R.style)],
    ti: T.TI().G, tiR: T.TI().R, tiR0: T.tiDefault(T.TAC.R.style), stars: G.map(p => p.stars),
    legs: [by(ids.st).staminaCap, Math.min(...G.filter(p => p.lookKey !== ids.st).map(p => p.staminaCap))],
    want: G.map(p => { const S = window.__S, r = S.d.roster.find(q => q.id === p.lookKey); return r ? S.careerStars(r) : null; }) }; }, ids);
ok(m.f[0] === '3-2-3' && m.f[1] === '4-3-1', 'your shapes in the match: ' + m.f[0] + ' / ' + m.f[1]);
ok(Math.abs(m.legs[0] - 0.6) < 0.03 && m.legs[1] > 0.97, 'a man 60% fit starts the match with his legs\' ceiling at ' + Math.round(m.legs[0] * 100) + '% (the fresh ones at ' + Math.round(m.legs[1] * 100) + '%)');
ok(m.gAtk.DEF === 3 && m.gAtk.ATT === 3 && m.gDef.DEF === 4 && m.gDef.ATT === 1, 'with the ball 3-2-3, without it 4-3-1: ' + JSON.stringify(m.gAtk) + ' ' + JSON.stringify(m.gDef));
ok(!m.f[3] || !['2-3-3','2-4-2'].includes(m.f[3]), 'the opposition defends in ' + m.f[3]);
ok(m.posOK, 'every spot in the match knows what it is (CB, FB, DM, CM, AM, WM, W, ST)');
ok(JSON.stringify(m.ti) === JSON.stringify(tiKeep), 'your team instructions in the match, as you left them: ' + JSON.stringify(m.ti));
ok(JSON.stringify(m.tiR) === JSON.stringify(m.tiR0), 'theirs: their style\'s own (' + m.sty[2] + ')');
ok(m.sty[0] === 'gegen' && m.sty[1] === 'press' && m.sty[3] === m.sty[4], 'your GEGENPRESS presses in the match (its forwards pressing up, the line of engagement high); they (' + m.sty[2] + ') defend in their style\'s block: ' + m.sty.join(' / '));
ok(m.stars.every(s => s >= 1 && s <= 5) && m.stars.join() === m.want.join(), 'every man in the match has his own skill stars (one to five, for his age): ' + m.stars.join(''));
// IN THE MATCH: a man's spots cost him -- with the ball his Off IQ, without it his Def IQ -- as they fit his position
const iq = await page.evaluate(() => { const T = window.__T, p = T.players().find(q => q.team === 'G' && (T.POS_SECOND[T.fitOfP(q)] || []).length) || T.players().find(q => q.team === 'G');   // (a man with a second position: his archetype's, v118)
  const keepIQ = [p.stats.offIQ, p.stats.defIQ]; p.stats.offIQ = Math.max(p.stats.offIQ, 5); p.stats.defIQ = Math.max(p.stats.defIQ, 5);   // (v230: 5 at least while he's looked at -- a man made with an IQ of 2 has hardly a cost to show over the floor of 1)
  const nat = T.fitOfP(p), keep = [p.slotAtk, p.slotDef], base = [+p.stats.offIQ.toFixed(2), +p.stats.defIQ.toFixed(2)], spot = pos => Object.assign({}, p.slotAtk, { pos, fit: pos });   // (its fit its own: v127, a back three's outside spot's is CB/FB)
  const at = (a, d) => { p.slotAtk = spot(a); p.slotDef = spot(d); return [+T.statOf(p, 'offIQ', 0).toFixed(2), +T.statOf(p, 'defIQ', 0).toFixed(2)]; };
  const own = (T.POS_MAIN[nat] || ['CB'])[0], sec = (T.POS_SECOND[nat] || ['FB'])[0], away = ['ST', 'CB', 'FB', 'W', 'DM', 'AM', 'WM', 'CM'].find(s => T.posFit(nat, s) === 'out'), far = ['CB', 'ST', 'FB', 'W', 'DM', 'AM', 'WM', 'CM'].find(s => T.posFit(nat, s) === 'far');
  const r = { nat, base, own: at(own, own), secAtk: at(sec, own), secDef: at(own, sec), out: at(away, away), far: far ? at(far, far) : null };
  p.slotAtk = keep[0]; p.slotDef = keep[1]; p.stats.offIQ = keepIQ[0]; p.stats.defIQ = keepIQ[1]; return r; });
info('a ' + iq.nat + ' (Off IQ, Def IQ ' + iq.base.join(', ') + '): ' + JSON.stringify(iq));
ok(iq.own.join() === iq.base.join() && iq.secAtk[0] < iq.base[0] && iq.secAtk[1] === iq.base[1] && iq.secDef[0] === iq.base[0] && iq.secDef[1] < iq.base[1]
   && iq.base[0] - iq.secAtk[0] > iq.base[1] - iq.secDef[1] && iq.out[0] < iq.secAtk[0] && iq.out[1] < iq.secDef[1] && iq.far && iq.far[0] < iq.out[0] && iq.far[1] < iq.out[1],
  'in the match: in his own position his IQ as it is; a second position with the ball costs a little Off IQ, without it a little less Def IQ; out of position a good deal of both; far out of it more again (v300)');

// SUBS: the pause menu's TACTICS (v318: the Gameplan), then a man off the bench dragged onto one of yours -- he comes on, on fresh legs
await page.evaluate(() => document.getElementById('menuBtn').click()); await page.waitForTimeout(150);
const pm = await page.$$eval('#pauseGrid [data-pause]', ns => ns.filter(n => getComputedStyle(n).display !== 'none').map(n => n.dataset.pause));
ok(String(pm) === 'tactics,skills,controls,settings,exit,simrest,back' && !(await page.$('#pauseQuick')), 'the pause menu: TACTICS, SKILL MOVES, CONTROLS (v148), SETTINGS, EXIT, SIM THE REST (v106), BACK (no quick row)');
await page.click('#pauseGrid [data-pause="tactics"]'); await page.waitForTimeout(200);
const mt = await page.evaluate(() => ({ title: document.getElementById('mtTitle').textContent, tab: (document.querySelector('#mtViews .bpTab.on') || {}).textContent,
  dots: document.querySelectorAll('#mtacBody .shI .shPf .shDot').length, rows: document.querySelectorAll('#mtacBody .shI .shSheet .shTi').length,
  chips: [...document.querySelectorAll('#mtacBody .shI .shPlan [data-mtdrop]')].map(b => b.dataset.mtdrop).join(','), go: !!document.querySelector('#mtacBody .shI .shSheet .shSdFt [data-mt="resume"]'),
  bench: document.querySelectorAll('#mtacBody .shTile').length }));
ok(mt.title === 'GAMEPLAN' && mt.tab === 'TACTICS' && mt.dots === 9 && mt.rows > 3 && mt.chips === 'form,width,style' && mt.go && !mt.bench,
  'the match\'s tactics (v318: the Gameplan\'s TACTICS): the nine as dots on the pitch (' + mt.dots + '), the instructions\' sheet beside it, BACK TO THE GAME at its foot (v322), SHAPE, WIDTH and STYLE under the pitch, no tiles');
// (v318) its TEAM SHEET -- the nine on the pitch, the bench in the dock; a man's card a tap away; a man off the bench
// carried onto one on the pitch comes on (v243 to v317 PLAYER SWAP: the two tapped, then MAKE THE SWAP)
await page.click('#mtacOv [data-mt="view"][data-v="sheet"]'); await page.waitForTimeout(200);
const pre = await page.evaluate(() => ({ bench: document.querySelectorAll('#mtacBody .shTile[data-mk="bench"]').length, head: document.getElementById('mtSubs').textContent, tab: (document.querySelector('#mtViews .bpTab.on') || {}).textContent,
  men: document.querySelectorAll('#mtacBody .shPf .shTile.pc').length, faces: document.querySelectorAll('#mtacBody .shPf .shTile.pc .shMan img.shBody').length, ring: document.querySelectorAll('#mtacBody .shPf .shTile.pc .shTM .shCond').length,
  lv: [...(document.querySelector('#mtacBody .shDkBn') || { classList: [] }).classList].filter(c => /^lv\d$/.test(c)).join(), seat: (m => m ? getComputedStyle(m, '::before').width : '')(document.querySelector('#mtacBody .shDkBn .shTile.bn .shMan')) }));
ok(pre.tab === 'TEAM SHEET' && pre.bench === 5 && pre.men === 9 && pre.faces === 9 && pre.ring === 9 && /SUBS LEFT 3/.test(pre.head),
  'its TEAM SHEET: the nine on the pitch, each standing over his plate with his legs on it (v341), the bench of five in the dock, three subs a match: ' + pre.head);
const lvW = await page.evaluate(() => window.__S.d && window.__S.d.stadium ? window.__S.d.stadium.lvl : 1);
ok(pre.lv === 'lv' + lvW && pre.seat === (lvW <= 2 ? '32px' : lvW === 5 ? '36px' : 'auto'), 'a career match\'s bench is its own stadium\'s, level ' + lvW + ' (v342; an exhibition\'s the grand stadium\'s): ' + pre.lv + ' ' + pre.seat);
await page.click('#mtacBody .shPf .shTile.pc[data-mk="field"] >> nth=1'); await page.waitForTimeout(150);
const mcd = await page.evaluate(() => ({ card: !!document.querySelector('#mtacBody .shPop .shCard'), fl: (document.querySelector('#mtacBody .shCard .shFitL') || {}).textContent, at: (document.querySelector('#mtacBody .shCard .shKitR i') || {}).textContent }));
await page.click('#mtacBody .shCard .shX'); await page.waitForTimeout(120);
const mcd2 = await page.evaluate(() => !!document.querySelector('#mtacBody .shCard'));
ok(mcd.card && mcd.fl === 'STAMINA' && /^AT /.test(mcd.at || '') && !mcd2, 'a tap on one of the nine: his card (the Gameplan\'s), his STAMINA where the career has his fitness, his rating AT his spot; ✕ shuts it');
const onName = await page.$eval('#mtacBody .shTile[data-mk="bench"]', e => e.querySelector('.shTN').textContent.replace('✚', '').trim());
const offSi = await page.$$eval('#mtacBody .shPf .shTile.pc[data-mk="field"]', ns => +ns[2].dataset.si);
await drag('#mtacBody .shTile[data-mk="bench"]', `#mtacBody .shTile[data-si="${offSi}"]`); await page.waitForTimeout(120);
const sub = await page.evaluate(offSi => { const T = window.__T, S = T.SUBS().G, p = T.players().find(q => q.team === 'G' && q.squadIdx === S.on[0]);
  return { used: S.used, off: S.off[0], name: p && p.pname, legs: p && p.stamina, head: document.getElementById('mtSubs').textContent, gone: document.querySelectorAll('#mtacBody .shDkNt .shTile.mtOff').length }; }, offSi);
ok(sub.used === 1 && sub.off === offSi && (sub.name || '').endsWith(onName) && sub.legs === 1 && /SUBS LEFT 2/.test(sub.head) && sub.gone === 1,
   'a man off the bench carried onto one on the pitch: ' + sub.name + ' on, fresh legs, ' + sub.head + ', the man off in the dock\'s OFF');
// the second and third subs, then a fourth that isn't allowed
for(const k of [3, 4, 5]){ const si = await page.$$eval('#mtacBody .shPf .shTile.pc[data-mk="field"]', (ns, k) => +ns[k].dataset.si, k); await drag('#mtacBody .shTile[data-mk="bench"]', `#mtacBody .shTile[data-si="${si}"]`); await page.waitForTimeout(100); }
const sub3 = await page.evaluate(() => ({ used: window.__T.SUBS().G.used, head: document.getElementById('mtSubs').textContent, bench: document.querySelectorAll('#mtacBody .shTile[data-mk="bench"]').length,
  no: document.querySelectorAll('#mtacBody .shTile[data-mk="bench"].qpNo').length }));
ok(sub3.used === 3 && /SUBS LEFT 0/.test(sub3.head) && sub3.bench === 2 && sub3.no === 2, 'a second sub and a third, and no fourth: ' + sub3.used + ' made, ' + sub3.head + ', ' + sub3.bench + ' left on the bench, greyed');
await page.click('#mtacOv [data-mt="back"]'); await page.waitForTimeout(80); await page.click('#pauseMenu [data-pause="back"]');

// the holder: the midfield going forward (an engine setting since v161 -- each line's runs with the ball are its style's -- set here to try it), one still holds
const hk = await page.evaluate(() => { const T = window.__T, h0 = T.holderOf('G'); if(!h0) return {}; const keep = T.TI().G.mruns;
  T.TI().G.mruns = 'fwd'; const h1 = T.holderOf('G'); T.TI().G.mruns = keep; T.holderOf('G');
  return { h0: h0.lookKey, h1: h1 && h1.lookKey }; });
ok(hk.h0 && hk.h1 === hk.h0, 'the midfield going forward, it keeps its holder (one holds, the others go)');

process.exitCode = rep.finish();
await browser.close();
