// FOOTBALL CLASSIC, QUICK SUBS: at the top of the screen, first of the right-hand group (v228: the Studio's match screen;
// it was just left of your man's card), SUBS and how many you've left (three
// a match). Pressed -- and only pressed: it never drops down by itself, and stays down until you press it again -- it
// drops down a short list, a sub a line, small: in a career match your planned subs first (the training pitch's
// Selection tab), then your most tired men, each with the man on the bench who'd do his job best on fresh legs. When one of yours
// gets too tired the chip lights up (v179: his ceiling under 70% -- it was 60%). v179: A TAP MAKES THE SUB AT THE NEXT
// BREAK IN PLAY -- a throw-in, a goal kick -- the man waiting, his line ringed, the sub counted; tapped again, he stays
// on; with the ball dead already, there and then (the man on fresh legs, one fewer, the man off gone for good). (Till
// v179 there and then always, and a man with the ball at his feet once he'd played it.) With no subs left it's gone, and
// it's never there in a lab. A tap on it is a tap on it, not on the game. ALL SUBS opens the match's tactics. The
// Selection tab: tap a man on the pitch and one on the bench to pair them, up to three; in the match they're first.
// On a copy of the game that lets the test reach the match's men and its subs, and the career.
import { open, STAR } from './_harness.mjs';
import { devices } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__K={ ev:s=>eval(s) };\n  const LAB_TITLE=');
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');   // (injuries off: a man hurt in a match would change who plays -- manager-injury.mjs is injuries' test)
patch('  // ===== END MANAGER CAREER', '  window.__MG={get d(){ return CAREER&&CAREER.data; }, mgPlay, mgForward, mgNextGame, ensureLineup, mgSave};\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-qsubs-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });   // (an exhibition: no Monday papers to put aside, and nothing between a click and the match)
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const simFor = async secs => { const t0 = await K('simNow'); await page.waitForFunction(t => window.__K.ev('simNow') > t, t0 + secs, { timeout: 60000, polling: 100 }); };   // (that much of the match, however fast it runs)
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await K('P.halfMin.val=5');   // (a long half: no half time while the test runs)
const box = sel => page.evaluate(s => { const e = document.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const state = () => page.evaluate(() => { const w = document.getElementById('qsWrap');
  return { shown: getComputedStyle(w).display !== 'none', open: w.classList.contains('open'), hot: w.classList.contains('hot'), left: document.getElementById('qsLeft').textContent,
    rows: [...document.querySelectorAll('#qsDrop .qsRow')].map(r => ({ qs: r.dataset.qs, text: r.innerText.replace(/\s+/g, ' ').trim(), plan: r.classList.contains('plan'), wait: r.classList.contains('wait'), h: r.getBoundingClientRect().height })),
    none: !!document.querySelector('#qsDrop .qsNone'), msg: document.getElementById('qsMsg').classList.contains('on') ? document.getElementById('qsMsg').innerText : '',
    all: !!document.querySelector('#qsDrop [data-qs="all"]'), head: ((document.querySelector('#qsDrop .qsHd') || {}).innerText || '').replace(/\s+/g, ' ').trim(),
    pips: [...document.querySelectorAll('#qsPips i')].map(i => i.className || 'on').join(','), badge: getComputedStyle(document.getElementById('qsHot')).display !== 'none' ? document.getElementById('qsHot').textContent : '' }; });

// THE CHIP: there at kick-off, SUBS 3, first of the top row's right-hand group -- just left of THEIR MAN, on your man's
// card's line (v390: the arrow for the way you're kicking, between them since v228, is gone)
let S = await state(); const chip = await box('#qsWrap'), card = await box('#rPlayer'), dir = await box('#rTheir'), score = await box('#rScore');
ok(S.shown && S.left === '3' && !S.open, 'at kick-off the SUBS chip is up there, with 3 left, shut');
ok(chip && card && dir && score && chip.r <= dir.l && dir.l - chip.r < 16 && chip.l > score.r && Math.abs(chip.t - card.t) < 2, 'it sits first on the right, just left of THEIR MAN (' + Math.round(dir.l - chip.r) + ' px), on your man\'s card\'s line');
// (v390) its panel stays inside its own outline (on an iPhone it stuck out of the button's right side), and no arrow beside it
{ const f = await page.evaluate(() => { const b = document.getElementById('qsBtn'), B = b.getBoundingClientRect(), cs = getComputedStyle(b), bl = parseFloat(cs.borderLeftWidth), br = parseFloat(cs.borderRightWidth);
    const K = [...b.children].filter(e => getComputedStyle(e).position !== 'absolute' && e.offsetWidth).map(e => e.getBoundingClientRect()); return { w: b.offsetWidth, L: Math.min(...K.map(r => r.left)) - B.left - bl, R: B.right - br - Math.max(...K.map(r => r.right)), n: K.length, set: b.style.width || cs.width, dir: !!document.getElementById('rDir') }; });
  ok(f.n >= 2 && f.L >= -0.5 && f.R >= -0.5 && !f.dir, 'the button\'s panel is inside its outline (' + f.w + ' px wide, ' + f.L.toFixed(1) + ' to spare on the left, ' + f.R.toFixed(1) + ' on the right), and the arrow is gone'); }
await page.click('#qsBtn'); await page.waitForTimeout(150); S = await state();
ok(S.open && S.none && S.rows.length === 1 && S.rows[0].qs === 'force' && S.all && S.head === 'QUICK SUBS 3 LEFT ✕' && S.pips === 'on,on,on' && !S.badge,
  'v309: pressed at kick-off, nobody tired: QUICK SUBS · 3 LEFT · ✕ over "No one\'s tired yet", the most tired man\'s row (FORCE SUB) and ALL SUBS; three pips lit on the chip, no badge (' + S.head + ')');
await simFor(12); S = await state();
ok(S.open, 'down, it stays down (12 s of the match on) until it\'s pressed again');
await page.click('#qsBtn'); await page.waitForTimeout(150); S = await state();
ok(!S.open, 'pressed again, it goes back up');

// TOO TIRED: one of yours worn down to half his ceiling -- it doesn't drop down; the chip lights up, that's all; pressed,
// he's first, with the bench's best at his spot, on a small one-line row
const worn = await K(`(()=>{ const p=players.filter(q=>q.team==='G'&&q!==controlled)[1]; p.staminaCap=0.5; p.stamina=0.45; return {si:p.squadIdx, name:p.pname}; })()`);
await simFor(1.5); S = await state();
ok(!S.open && S.hot && S.badge === '1', 'one of yours worn down to half his ceiling: it doesn\'t drop down by itself, the chip just lights up, a badge of 1 at its corner (v309)');
const thr = await K('({ tired:QS_TIRED, list:QS_LIST })');
ok(thr.tired === 0.7 && thr.list === 0.9, 'it lights up for a man whose stamina can only come back to under 70% (v179; it was 60%), and he\'s on the list under 90% (it was 85%)');
await page.click('#qsBtn'); await page.waitForTimeout(150); S = await state();
const sug = await K(`qsSuggest().map(s=>({out:s.out,inn:s.inn,rIn:s.rIn,rOut:s.rOut,cap:s.cap}))`);
const best = await K(`(()=>{ const s=qsSuggest()[0], sl=qsSlot(s.out); return Math.max(...mtBench('G').filter(si=>SQUAD.G[si].role!=='GK').map(si=>mtRating(SQUAD.G[si],sl.role,spotFit(sl)))); })()`);   // (his spot's fit: v127, a back three's outside spot takes a full-back too)
info('worn out (' + worn.name + '): ' + JSON.stringify(S.rows));
ok(S.rows.length >= 1 && S.rows[0].text.includes(worn.name.split(' ').slice(-1)[0]) && sug[0].out === worn.si && sug[0].rIn === best && sug[0].rIn > sug[0].rOut * (0.74 + 0.26 * sug[0].cap),
  `pressed, he's first, with the bench's best at his spot (${sug[0] && sug[0].rIn}, against his ${sug[0] && sug[0].rOut} on tired legs)`);
const dropBox = await box('#qsDrop');
const day = await K(`(()=>{ const s=qsSuggest()[0], ei=SQUAD.G[s.inn]; return s.pos+' '+Math.round(s.rOut*qsLegs(s.cap))+' ▸ '+Math.round(s.rIn*qsLegs(ei.cond??1)); })()`);   // (on the day: each man's rating at the spot on the legs he has)
ok(Math.abs(dropBox.w - 256) <= 1 && S.rows.every(r => r.h >= 40 && r.h <= 48) && S.rows[0].text.endsWith(day) && /\d+%/.test(S.rows[0].text) && !/OFF|ON |FRESH/.test(S.rows[0].text),
  `v309: a box 256 px wide (${Math.round(dropBox.w)}), a sub a row of two lines ${Math.round(S.rows[0].h)} px high -- the man off and his legs over the man on and the two at the spot on the day ("${S.rows[0].text}")`);

// THE SUB (v179: at the next break in play): the ball in play -- our keeper with it in his hands, nothing to send it out
// for a few seconds -- tap his line: he's waiting, still on, his line ringed, the sub counted; the ball out over the
// touchline, a throw-in: the bench man's on in his place, fresh; two left; the man off can't come back
const live = () => K(`(()=>{ const kp=keepers.find(k=>k.team==='G'); restartT=0; restartInfo=null; scoredT=0; offsideT=0; kickT=0; kp.mode='hold'; kp.holdT=1.0; kp.heldT=0; kp.goalKick=false; kp.x=kp.homeX; kp.y=YC; gkHold=kp;
  ball.ownedBy=null; ball.dribbler=null; ball.x=kp.x-kp.side*18; ball.y=kp.y; ball.z=6; ball.vx=ball.vy=ball.vz=0; return !deadBall(); })()`);
const outBall = () => K(`(()=>{ gkHold=null; for(const k of keepers) if(k.mode==='hold') k.mode='line'; ball.ownedBy=null; ball.dribbler=null; ball.x=FW/2; ball.y=-ball.r*3; ball.vx=0; ball.vy=-60; ball.z=0; ball.vz=0; ball.lastTouch='R'; return 1; })()`);
const isLive = await live();
await page.click('#qsDrop .qsRow'); await page.waitForTimeout(150);
const wait1 = await K(`({ stillOn:players.some(q=>q.team==='G'&&q.squadIdx===${sug[0].out}), q:SUBS.G.q.length, used:SUBS.G.used })`); S = await state();
ok(isLive && wait1.stillOn && wait1.q === 1 && wait1.used === 0 && S.left === '2' && S.hot && /AT THE BREAK/.test(S.msg),
  `tapped with the ball in play: he waits for the next break in play -- still on, the sub counted (${S.left} left), "${S.msg}"`);
await outBall(); await page.waitForTimeout(300);
const after = await K(`(()=>{ const p=players.find(q=>q.team==='G'&&q.squadIdx===${sug[0].inn}); return { on:!!p, name:p&&p.pname, cap:p&&+p.staminaCap.toFixed(2), st:p&&+p.stamina.toFixed(2),
  offOn:players.some(q=>q.team==='G'&&q.squadIdx===${sug[0].out}), used:SUBS.G.used, q:SUBS.G.q.length, benchHasOff:mtBench('G').includes(${sug[0].out}), thr:!!lastRestart&&lastRestart.type==='throw' }; })()`);
S = await state();
ok(after.thr && after.on && !after.offOn && after.cap >= 0.99 && after.st >= 0.9 && after.q === 0, `the ball out for a throw-in: ${after.name} on in his place, on fresh legs`);
ok(after.used === 1 && S.left === '2' && !after.benchHasOff, 'one sub used (2 left), and the man off isn\'t on the bench to come back');
ok(!S.open && /ON .* OFF/.test(S.msg), `it says who's on and who's off ("${S.msg}")`);

// TAP IT AGAIN: the rest worn down, the ball in play; the first it suggests tapped -- waiting, his line ringed; tapped
// again, the sub's off and he stays on; tapped once more, waiting; then the ball out over our own end line off one of
// theirs, a goal kick: off he goes (one left)
await K(`players.filter(q=>q.team==='G'&&q.squadIdx!==${sug[0].inn}).forEach((q,i)=>{ q.staminaCap=0.45+i*0.01; q.stamina=0.4; })`);
await page.waitForTimeout(300); await live();
const w2 = await K(`(()=>{ const s=qsSuggest()[0]; return s?{si:s.out, row:s.out+':'+s.inn}:null; })()`);
if(!(await state()).open){ await page.click('#qsBtn'); await page.waitForTimeout(150); }
await page.click(`#qsDrop .qsRow[data-qs="${w2 && w2.row}"]`); await page.waitForTimeout(120);
if(!(await state()).open){ await page.click('#qsBtn'); await page.waitForTimeout(150); }
S = await state(); const ringed = S.rows.some(r => r.wait && r.qs === (w2 && w2.row) && /AT THE BREAK$/.test(r.text)) && S.pips === 'on,wait,used' && /1 AT THE BREAK/.test(S.head), q1 = await K('SUBS.G.q.length');
await page.click(`#qsDrop .qsRow[data-qs="${w2 && w2.row}"]`); await page.waitForTimeout(150);
const cancelled = await K(`({ q:SUBS.G.q.length, stillOn:players.some(q=>q.team==='G'&&q.squadIdx===${w2 && w2.si}), used:SUBS.G.used })`); S = await state();
ok(w2 && ringed && q1 === 1 && cancelled.q === 0 && cancelled.stillOn && cancelled.used === 1 && S.left === '2', 'tapped with the ball in play, his line ringed and waiting (AT THE BREAK; on the chip a pip ringed); tapped again, he stays on (the sub back: 2 left)');
if(!S.open){ await page.click('#qsBtn'); await page.waitForTimeout(150); }
await page.click(`#qsDrop .qsRow[data-qs="${w2 && w2.row}"]`); await page.waitForTimeout(120);
await K(`(()=>{ gkHold=null; for(const k of keepers) if(k.mode==='hold') k.mode='line'; const a=atkOf('G'), gx=a>0?0:FW; ball.ownedBy=null; ball.dribbler=null; ball.x=gx-a*ball.r*3; ball.y=YC+GOAL_W; ball.vx=-a*60; ball.vy=0; ball.z=0; ball.vz=0; ball.lastTouch='R'; return 1; })()`);
await page.waitForTimeout(300);
const gone = await K(`({ stillOn:players.some(q=>q.team==='G'&&q.squadIdx===${w2 && w2.si}), used:SUBS.G.used, gk:!!lastRestart&&lastRestart.type==='goalkick', dead:deadBall() })`); S = await state();
ok(gone.gk && !gone.stillOn && gone.used === 2 && S.shown && S.left === '1', 'tapped once more, waiting; the ball out off one of theirs over our end line, a goal kick: off he goes (one left)');

// THE THIRD: with the ball dead already (the goal kick not taken yet) a tap's a sub there and then -- its word on who's
// on, then the chip goes
if(!S.open){ await page.click('#qsBtn'); await page.waitForTimeout(150); }
await K(`(()=>{ const kp=keepers.find(k=>k.team==='G'); if(!(gkHold&&gkHold.goalKick)){ kp.mode='hold'; kp.holdT=1.0; kp.heldT=0; kp.goalKick=true; gkHold=kp; } else gkHold.heldT=0; return deadBall(); })()`);
await page.click('#qsDrop .qsRow'); await page.waitForTimeout(150);
const g3 = await K(`({ used:SUBS.G.used, q:SUBS.G.q.length, t:simNow })`); S = await state();
ok(g3.used === 3 && g3.q === 0 && S.shown && /ON .* OFF/.test(S.msg) && S.left === '0', `the ball dead already (a goal kick to be taken): a third sub there and then (three a match), and its word on who's on ("${S.msg}")`);
await page.waitForFunction(t => window.__K.ev('simNow') > t + 2.8, g3.t, { timeout: 30000, polling: 100 }); S = await state();
ok(!S.shown, '...and then, no subs left, the chip\'s gone');
await browser.close();

// ON A PHONE: a tap on the chip opens it and isn't a tap on the game; it's small there too; ALL SUBS opens the match's
// tactics; in a lab it's never there
const { chromium } = await import('playwright');
const b3 = await chromium.launch(), ctx = await b3.newContext({ ...devices['iPhone 14 landscape'] }); await ctx.addInitScript(STAR); const ph = await ctx.newPage();
await ph.goto('file://' + copy); await ph.waitForTimeout(800);
await ph.tap('#smItems [data-act="exhibition"]'); await ph.waitForSelector('#exhPanel.show'); await ph.tap('#exhGo'); await ph.waitForTimeout(1200);
const KP = s => ph.evaluate(s => window.__K.ev(s), s);
await KP(`players.filter(q=>q.team==='G').forEach((q,i)=>{ q.staminaCap=0.5+i*0.01; })`);   // (three to suggest: the list at its longest)
await ph.tap('#qsBtn'); await ph.waitForTimeout(200);
const t1 = await KP(`({ open:document.getElementById('qsWrap').classList.contains('open'), taps:Object.keys(tapStart).filter(k=>tapStart[k]).length, trap:trapHeld })`);
ok(t1.open && t1.taps === 0 && !t1.trap, 'on a phone, a tap on the chip opens it and isn\'t taken as a tap on the game');
const fit = await ph.evaluate(() => { const r = document.getElementById('qsDrop').getBoundingClientRect(), c = document.getElementById('rPlayer').getBoundingClientRect(), q = document.getElementById('qsWrap').getBoundingClientRect();
  return { l: r.left, r: r.right, b: r.bottom, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, rows: document.querySelectorAll('#qsDrop .qsRow').length, row: Math.abs(c.top - q.top) < 2 }; });
ok(fit.l >= 0 && fit.r <= fit.vw && fit.b <= fit.vh && fit.row && fit.rows === 3 && fit.w <= 260,
  `...and three subs down it is ${Math.round(fit.w)}x${Math.round(fit.h)} px of a ${fit.vw}x${fit.vh} screen, on it, the chip on the card's line`);
await ph.tap('#qsDrop [data-qs="all"]'); await ph.waitForTimeout(250);
const tac = await KP(`({ tac:document.getElementById('mtacOv').classList.contains('on'), open:document.getElementById('qsWrap').classList.contains('open') })`);
ok(tac.tac && !tac.open, 'ALL SUBS opens the match\'s tactics');
await KP(`(()=>{ closeMatchTac(); closePause(); LAB.on=true; })()`); await ph.waitForTimeout(150);
const lab = await ph.evaluate(() => getComputedStyle(document.getElementById('qsWrap')).display);
await KP('LAB.on=false');
ok(lab === 'none', 'in a lab it isn\'t there');
await b3.close();

// A CAREER: Gameplan's Team sheet (v311; Selection before), its QUICK SUBS -- tap a man of the nine and one on the bench to
// pair them; pair him again and the new pair takes the old one's place; ✕ takes one off; up to three. Then the match:
// your pairs first on the list, nobody tired, and a tap on one is that sub
const { browser: b4, page: pc, rep: r4 } = await open({ url: 'file://' + copy, papers: 'aside' });   // (a career: its Monday papers put aside)
pc.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await pc.click('#smItems [data-act="new"]'); await pc.waitForTimeout(150); await pc.click('#newSlotList .slotBtn >> nth=0');
await pc.waitForSelector('#mgrMaker.on', { timeout: 4000 }); await pc.fill('#mgName', 'Sam Okafor'); await pc.fill('#mgClubIn', 'Fenmoor Athletic');
await pc.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await pc.waitForSelector('#careerHub.show', { timeout: 8000 }); await pc.waitForTimeout(300);
if(await pc.isVisible('#storyModal.on')){ await pc.click('#storyModal [data-st="answer"]'); await pc.waitForTimeout(40); await pc.click('#storyModal [data-st="phone"]'); await pc.waitForTimeout(40); }   // (the phone rings on the first day of pre-season: answered)
// (v274) GAMEPLAN's Selection, v311 its Team sheet, v312 its pitch: the nine on it, THE BENCH in the dock under it, QUICK SUBS a
// chip there popping up the three (v316: at the end of the Team sheet's strip; v315 under the pitch on TACTICS, + ADD taking
// you over to the Team sheet for the two men and back). + ADD and a man of each (the pitch and the bench, either first) into the next free one, the three popping up again; a quick sub tapped, its
// pop-up: when the match is to suggest it (his stamina under, the match past, either or both), v285 MAKE IT BY ITSELF (v315: AUTO, a switch beside EITHER / BOTH on top),
// REMOVE, DONE (no CHANGE); a row moved, the order changed
await pc.click('#chCampus [data-bldg="plan"]'); await pc.waitForSelector('#bldgPanel.show'); const noSubs = !(await pc.$('#bldgPanel .bpTab:text-is("Subs")')); await pc.click('#bldgPanel .bpTab:text-is("Team sheet")'); await pc.waitForTimeout(120);   // (v316: the Team sheet, QUICK SUBS at its strip's end; v315 TACTICS; v311-v314 the Team sheet; Selection before)
const tab = () => pc.evaluate(() => ({ plan: JSON.stringify(__MG.d.qsubs || []),
  rows: [...document.querySelectorAll('#bpBody .shQsPop .gpQs')].map(e => e.classList.contains('empty') ? '-' : [...e.querySelectorAll('.shQn')].map(n => n.textContent).join(' ') + (e.querySelector('.qpWhen') ? ' ' + e.querySelector('.qpWhen').textContent : '')),
  head: (document.querySelector('#bpBody .shQsPop .gpPopHd b') || {}).textContent || '', chip: (document.querySelector('#bpBody .shCh[data-mg="shqs"] b') || {}).textContent || '',
  xi: document.querySelectorAll('#bpBody .shPf .shTile.pc').length, bench: parseInt((document.querySelector('#bpBody .shDock .shDkLbl:not(.nt) b') || {}).textContent || '0', 10),   // (v315: the dock's BENCH label counts them; v313-v314 its SQUAD switch)
  on: (document.querySelector('#bpTabs .bpTab.on') || {}).textContent || '',
  can: document.querySelectorAll('#bpBody .shPf .shTile.qpCan').length + '/' + document.querySelectorAll('#bpBody .shDockL .shTile.qpCan').length,
  mode: !!document.querySelector('#bpBody .shDock [data-mg="qpmode"]'), off: document.querySelectorAll('#bpBody .shPf .shTile.qpOn').length, lit: document.querySelectorAll('#bpBody .shDockL .shTile.qpOn').length,
  paired: document.querySelectorAll('#bpBody .shDockL .shTile.paired').length, at: window.__K.ev('MGUI.qpAt'),
  pop: (document.querySelector('#bpBody .gpPop[data-mg="qpclose"] .gpPopHd') || {}).textContent || '', togs: [...document.querySelectorAll('#bpBody .gpPop .gpPopRow:not(.gpTogs) .gpSw[role="switch"]')].map(e => e.classList.contains('on') && e.getAttribute('aria-checked') === 'true' ? 'ON' : 'OFF').join(),   // (v315: a switch each, not ON / OFF)
  order: [...document.querySelectorAll('#bpBody .gpPop .gpPopRow')].map(r => r.classList.contains('gpTogs') ? [...r.querySelectorAll('.gpSwW')].map(e => e.textContent).join('/') : (r.querySelector('.gpPopL') || {}).textContent).join(' | '),
  bothOff: !!document.querySelector('#bpBody .gpPop .gpBoth.off .gpSw:disabled'),
  both: [...document.querySelectorAll('#bpBody .gpPop .gpBoth .gpSwW')].map(e => e.textContent + (e.classList.contains('lit') ? '*' : '')).join() + (document.querySelector('#bpBody .gpPop .gpBoth') && !document.querySelector('#bpBody .gpPop .gpBoth .gpSw[role="switch"]') ? ' (no switch)' : ''),   // (v314: EITHER, a switch, BOTH)
  auto: (e => e ? (e.classList.contains('on') && e.getAttribute('aria-checked') === 'true' ? 'ON' : 'OFF') : '')(document.querySelector('#bpBody .gpPop .gpAuto .gpSw[role="switch"]')),   // (v314: MAKE IT BY ITSELF a switch, no line after it)
  words: (e => e ? (/SUGGEST IT WHEN/.test(e.textContent) ? 'SUGGEST ' : '') + (/MAKE IT BY ITSELF|ALWAYS FIRST/.test(e.textContent) ? 'OLD ' : '') + (e.querySelector('.gpPopX, .gpTog') ? 'LINE' : '') : '')(document.querySelector('#bpBody .gpPop .gpPopC')),
  foot: [...document.querySelectorAll('#bpBody .gpPop[data-mg="qpclose"] .gpPopFoot button')].map(e => e.textContent).join() }));   // (v285: the foot REMOVE and DONE)
const ids = await pc.evaluate(() => { const d = __MG.d, lu = __MG.ensureLineup(d), R = d.roster, bn = lu.bench.slice(0, 5).map((ri, i) => ({ ri, k: 10 + i - 1, gk: R[ri].role === 'GK' }));
  return { x: lu.atk.map(i => R[i].id), xri: lu.atk, b: bn.filter(x => !x.gk).map(x => R[x.ri].id), bk: bn.filter(x => !x.gk).map(x => x.k), gk: (bn.find(x => x.gk) || {}).k }; });
const three = async () => { if(!(await pc.$('#bpBody .shQsPop'))){ await pc.click('#bpBody .shCh[data-mg="shqs"]'); await pc.waitForTimeout(80); } };   // (v312: the QUICK SUBS chip pops the three up)
const plus = async () => { await three(); await pc.click('#bpBody .shQsPop .shQs.empty'); await pc.waitForTimeout(80); };
const tapXi = async i => { await pc.click(`#bpBody .shPf .shTile[data-k="${i + 1}"]`); await pc.waitForTimeout(80); };   // (v312: the nine on the pitch, the keeper k 0)
const tapB = async j => { await pc.click(`#bpBody .shDockL .shTile[data-k="${ids.bk[j]}"]`); await pc.waitForTimeout(80); };
const pop = async k => { await three(); await pc.click(`#bpBody .shQsPop .gpQs[data-qk="${k}"]`); await pc.waitForTimeout(100); };
const mg = async (a, extra = '') => { await pc.click(`#bpBody .gpPop [data-mg="${a}"]${extra}`); await pc.waitForTimeout(80); };
const C0 = await tab(); await three(); const T0 = await tab();
await plus(); const Tm = await tab(); const gkNo = await pc.$eval(`#bpBody .shDockL .shTile[data-k="${ids.gk}"]`, e => e.classList.contains('qpNo'));
await tapXi(1); const Tl = await tab(); await tapB(0); const T1 = await tab();
await plus(); await tapB(1); const Tb = await tab(); await tapXi(4); const T2 = await tab();
await plus(); await tapXi(6); await tapB(3); const T4 = await tab();
info('Team sheet, quick subs: ' + JSON.stringify({ T0: { head: T0.head, xi: T0.xi, bench: T0.bench, rows: T0.rows }, Tm: { can: Tm.can, at: Tm.at }, T1: T1.rows, T2: T2.rows, T4: T4.rows }));
const inDock = !!(await pc.$('#bpBody .shDock .shDkQs .shCh[data-mg="shqs"]'));
ok(noSubs && C0.on === 'Team sheet' && inDock && C0.chip === '0 OF 3' && !C0.head && T0.head === '0 OF 3' && T0.rows.join() === '-,-,-' && !T0.mode,
  'no Subs tab: QUICK SUBS a chip at the end of the Team sheet\'s strip (v316; under TACTICS\' pitch v315, the dock\'s PLAN v312-v314, a list under the bench v311), 0 OF 3; tapped, the three pop up to fill');
ok(Tm.on === 'Team sheet' && Tm.xi === 9 && Tm.bench === 5 && Tm.mode && !Tm.head && Tm.can === '8/4' && gkNo && Tm.at === 0 && Tl.off === 1 && T1.on === 'Team sheet' && !T1.mode && T1.plan === JSON.stringify([{ off: ids.x[1], on: ids.b[0] }]) && T1.head === '1 OF 3' && T1.rows[0] !== '-',
  '+ ADD: the nine on the pitch and THE BENCH\'s five in the dock, the eight and the bench\'s four lit to pick (its keeper not), the first to plan, the chip ✕ STOP; a man on the pitch then one on the bench: paired into it, the three up again, still on the Team sheet (v316; v315 over from TACTICS and back) (' + T1.rows[0] + ')');
ok(Tb.lit === 1 && T2.plan === JSON.stringify([{ off: ids.x[1], on: ids.b[0] }, { off: ids.x[4], on: ids.b[1] }]) && T4.head === '3 OF 3' && !T4.rows.includes('-') && T4.chip === '3 OF 3'
   && T4.plan === JSON.stringify([{ off: ids.x[1], on: ids.b[0] }, { off: ids.x[4], on: ids.b[1] }, { off: ids.x[6], on: ids.b[3] }]),
  '...the bench first, then the pitch: just the same, into the next free one; a third, and no + ADD left (' + T4.chip + ')');
// the pop-up: QS2 tapped -- nothing set (EITHER / BOTH greyed); his stamina ON (70%), down a step; the match ON (60′), up a step; BOTH
await pop(1); const P0 = await tab();
await mg('qpst'); await mg('qpstd', '[data-d="-1"]'); await mg('qpmn'); await mg('qpmnd', '[data-d="1"]'); const P1 = await tab();
await mg('qpboth', '[data-v="1"]'); const P2 = await tab();
await mg('qpauto'); const PA = await tab(); await mg('qpclose'); const PAr = (await tab()).rows[1]; await pop(1); await mg('qpauto'); const PB = await tab();   // (v312: the three are under the pop-up: AUTO read with it shut)   // (v285: MAKE IT BY ITSELF on, and off again)
await mg('qpclose'); const P3 = await tab();
const qp2 = JSON.parse(P3.plan)[1];
info('the pop-up: ' + JSON.stringify({ P0: [P0.pop, P0.togs, P0.order, P0.bothOff, P0.auto, P0.words, P0.foot], P1: [P1.togs, P1.both, P1.bothOff, P1.words], P2: P2.both, PA: [PA.togs, PA.auto, PAr], row: P3.rows[1], qp2 }));
ok(/^QUICK SUB 2/.test(P0.pop) && P0.order === 'EITHER/BOTH/AUTO | HIS STAMINA UNDER | THE MATCH PAST' && P0.togs === 'OFF,OFF' && P0.bothOff && P1.togs === 'ON,ON' && !P1.bothOff
   && P1.both === 'EITHER*,BOTH' && P2.both === 'EITHER,BOTH*' && !P3.pop && qp2.st === 0.65 && qp2.min === 65 && qp2.both === true && / ≤65% & 65′$/.test(P3.rows[1]) && P0.words === '' && P1.words === '',
  'a quick sub tapped: its pop-up -- on top one row of switches, EITHER / BOTH and AUTO (v315), then his stamina under (70%, a step down: 65%) and the match past (60′, a step on: 65′), each with a switch (v315; ON / OFF buttons before); EITHER / BOTH greyed till both are on, then a switch; no SUGGEST IT WHEN (v314); DONE, and the row says so (' + P3.rows[1] + ')');
{ const q = JSON.parse(PA.plan)[1], q2 = JSON.parse(PB.plan)[1];
  ok(P0.auto === 'OFF' && P0.foot === 'REMOVE,DONE' && PA.togs === 'ON,ON' && PA.auto === 'ON' && PA.words === '' && q.auto === true && / · AUTO$/.test(PAr)
     && PB.auto === 'OFF' && !('auto' in q2),
    'AUTO a switch, off, and on (v315: AUTO, beside EITHER / BOTH; v314 MAKE IT BY ITSELF; v285 an ON/OFF button), the row says AUTO (' + PAr + '); off again, gone from the plan; the foot REMOVE and DONE, no CHANGE'); }
await pop(2); await mg('qpdel'); const T5 = await tab();
ok(T5.plan === JSON.stringify([{ off: ids.x[1], on: ids.b[0] }, qp2]) && T5.rows[2] === '-' && !T5.pop, 'REMOVE: the third gone, its row free again');
// a row carried onto another: the order changes (v311: the three tiles may sit side by side)
const ctr = k => pc.$eval(`#bpBody .gpQs[data-qk="${k}"]`, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
{ const A = await ctr(1), B = await ctr(0); await pc.mouse.move(A.x, A.y); await pc.mouse.down(); for(let i = 1; i <= 8; i++){ await pc.mouse.move(A.x + (B.x - A.x) * i / 8, A.y + (B.y - A.y) * i / 8); await pc.waitForTimeout(15); } await pc.mouse.up(); await pc.waitForTimeout(150); }
const T6 = await tab();
ok(T6.plan === JSON.stringify([qp2, { off: ids.x[1], on: ids.b[0] }]) && !T6.pop, 'QS2 carried onto QS1: they change order, the pop-up not opened by it');
// (v313) the three put away, the Team sheet's dock: the two men on the bench in a quick sub marked so
{ const dn = await pc.$('#bpBody .shQsPop .gpPopFoot [data-mg="shqsx"]'); if(dn){ await dn.click(); await pc.waitForTimeout(80); }
  const Tq = await tab(), chs = await pc.$$eval('#bpBody .shSide .shCh', cs => cs.map(c => c.dataset.mg || c.dataset.tdrop).join()), bar = await pc.$$eval('#bpBody .shBar .shCh', cs => cs.map(c => c.dataset.mg || c.dataset.tdrop).join());
  ok(Tq.paired === 2 && chs === 'shqs' && bar === 'form,width,style', 'v313: the Team sheet\'s squad marks the two men on the bench in a quick sub (' + Tq.paired + '); v316 QUICK SUBS the one chip with them (' + chs + '; v322 down the right, at the panel\'s foot), v322 the plan\'s chips under the pitch (' + bar + ')'); }
// for the match: QS1 with no when (first on the list from the kick-off), QS2 past 60 minutes only
await pop(0); await mg('qpst'); await mg('qpmn'); await mg('qpclose'); await pop(1); await mg('qpmn'); await mg('qpclose');
const plan = await pc.evaluate(() => JSON.stringify(__MG.d.qsubs));
ok(plan === JSON.stringify([{ off: ids.x[4], on: ids.b[1] }, { off: ids.x[1], on: ids.b[0], min: 60 }]), 'both of its whens OFF, QS1 is first on the list from the kick-off again; QS2 waits for the hour (' + plan + ')');
// the match: weeks on to the first game (a new career starts in pre-season), the plan as it was, then kick-off
await pc.click('#bpBody .shQsPop .gpPopFoot [data-mg="shqsx"]'); await pc.waitForTimeout(80);   // (v312: the three shut with DONE)
await pc.click('#bldgPanel .bpTopBack'); await pc.waitForTimeout(100);
const kept = await pc.evaluate(() => { const d = __MG.d, was = JSON.stringify(d.qsubs); let n = 0; while(!__MG.mgNextGame(d) && n++ < 400) __MG.mgForward(d); __MG.mgSave(d);
  return { days: n, same: JSON.stringify(d.qsubs) === was }; });
await pc.evaluate(() => __MG.mgPlay(__MG.d)); await pc.waitForTimeout(1200);
ok(kept.same && await pc.evaluate(() => window.__K.ev("SCREEN==='match'&&!!careerFix")), `the plan is kept with the career (${kept.days} days on to the first game), and it's a career match`);
const KC = s => pc.evaluate(s => window.__K.ev(s), s);
await pc.click('#qsBtn'); await pc.waitForTimeout(200);
const want = await KC(`(()=>{ const d=CAREER.data, si=id=>SQUAD.G.findIndex(e=>e&&e.ri!=null&&d.roster[e.ri].id===id); return d.qsubs.map(q=>si(q.off)+':'+si(q.on)); })()`);
const tired = await KC(`players.filter(q=>q.team==='G'&&q.staminaCap<0.85).length`);
const M = await pc.evaluate(() => [...document.querySelectorAll('#qsDrop .qsRow')].map(r => ({ qs: r.dataset.qs, plan: r.classList.contains('plan') })));
info('the career match, pressed: ' + JSON.stringify({ want, rows: M, tired }));
ok(M.length >= 1 && M[0].plan && M[0].qs === want[0] && !M.some(r => r.qs === want[1]) && !tired, 'in the match, pressed with nobody tired: your planned sub first on the list, lit as yours -- the one for the hour not on it yet (v274)');
await pc.click('#qsDrop .qsRow >> nth=0'); await pc.waitForTimeout(250);
const subbed = () => KC(`(()=>{ const [o,i]=${JSON.stringify(want[0])}.split(':').map(Number); return { on:players.some(q=>q.team==='G'&&q.squadIdx===i), off:players.some(q=>q.team==='G'&&q.squadIdx===o), used:SUBS.G.used, wait:SUBS.G.q.some(x=>x.out===o&&x.inn===i) }; })()`);
let done = await subbed(); const waited = done.wait;   // (v179: the ball in play, he waits for the next break)
if(waited){ await KC(`(()=>{ gkHold=null; for(const k of keepers) if(k.mode==='hold') k.mode='line'; ball.ownedBy=null; ball.dribbler=null; ball.x=FW/2; ball.y=-ball.r*3; ball.vx=0; ball.vy=-60; ball.z=0; ball.vz=0; ball.lastTouch='R'; return 1; })()`);   // (the ball out for a throw-in)
  for(let i = 0; i < 50 && done.wait; i++){ await pc.waitForTimeout(100); done = await subbed(); } }
ok(done.on && !done.off && done.used === 1, 'a tap on the first: that sub' + (waited ? ', at the next break in play (the ball out for a throw-in)' : ', there and then (the ball dead)'));
// (v274) the hour come: QS2 on the list, first, and the SUBS chip lit for it
await KC(`(()=>{ half=2; matchClock=halfLenSec()*(16/45); return 1; })()`); await pc.waitForTimeout(400);
const hr = await KC(`(()=>({ min:Math.round(matchMin()), hot:document.getElementById('qsWrap')?document.getElementById('qsWrap').classList.contains('hot'):null }))()`);
if(!(await pc.isVisible('#qsDrop .qsRow'))){ await pc.click('#qsBtn'); await pc.waitForTimeout(200); }
const M2 = await pc.evaluate(() => [...document.querySelectorAll('#qsDrop .qsRow')].map(r => ({ qs: r.dataset.qs, plan: r.classList.contains('plan') })));
info('past the hour: ' + JSON.stringify({ hr, rows: M2 }));
ok(hr.min >= 60 && M2.length >= 1 && M2[0].plan && M2[0].qs === want[1], 'past the hour (' + hr.min + '′): the planned sub that waited for it first on the list, lit as yours');
await b4.close();

process.exit(rep.finish() ? 1 : 0);
