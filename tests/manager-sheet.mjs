// FOOTBALL CLASSIC, GAMEPLAN AS A TEAM SHEET (v311). Gameplan's tabs are TEAM SHEET and INSTRUCTIONS. TEAM SHEET: THE
// NINE as rows, a line at a time from the keeper up (the spot's chip, his face, his name, "X AT Y" off his own spot, his
// fitness, his rating there); THE BENCH or NOT TAKEN beside it; QUICK SUBS three tiles (an empty one plans that one); on
// the right the shape small and upright (a shirt number a man), TEAM and FITNESS, BEST 9 and SHAPE, WIDTH, STYLE each
// ‹ value ›. A man tapped is picked: the other rows show the swap, the right is his card (◀ TEAM SHEET; SQUAD CARD ▸ to
// the Squad); a second man tapped and the two change places. WITHOUT, two of the nine swapped change only where they
// defend. INSTRUCTIONS: rows ‹ value › in two columns, a dot on each changed from the style's usual, the winger rows shut
// without wingers, a row's note on the right, ALL BACK TO USUAL. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-sheet-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Sheet Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  for(const p of d.roster) delete p.inj; d.formation='3-3-2'; d.formDef='3-3-2'; d.lineup=null; ensureLineup(d);
  const l=d.lineup; d.roster[l.atk[3]].cond=0.79; d.roster[l.atk[6]].cond=0.6; mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);

// --- THE TABS --------------------------------------------------------------------------------------------------------------------
await page.click('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const tabs = await page.$$eval('#bpTabs .bpTab', b => b.map(x => x.textContent + (x.classList.contains('on') ? '*' : '')));
ok(tabs.join('|') === 'Team sheet*|Instructions', 'Gameplan\'s tabs: TEAM SHEET (open) and INSTRUCTIONS (' + tabs.join(', ') + ')');

// --- THE NINE --------------------------------------------------------------------------------------------------------------------
const nine = () => page.$$eval('#bpBody .shNine .shRow', rs => rs.map(r => ({ k: +r.dataset.k, chip: (r.querySelector('.shChip') || {}).textContent, cls: (r.querySelector('.shChip') || { className: '' }).className,
  nm: r.querySelector('.shNm').textContent, pct: (r.querySelector('.shPct') || {}).textContent, ovr: r.querySelector('.shOvr').textContent, face: !!r.querySelector('img.shFace'), h: r.getBoundingClientRect().height })));
let N = await nine();
ok(N.length === 9 && N[0].chip === 'GK' && N[0].cls.includes(' gk') && N.slice(1, 4).every(r => r.chip === 'CB' && r.cls.includes(' def')) && N.slice(4, 7).every(r => r.cls.includes(' mid')) && N.slice(7).every(r => r.chip === 'STK' && r.cls.includes(' att')),
  'THE NINE: nine rows, the keeper first, then each line from the back, its chip coloured by the line (' + N.map(r => r.chip).join(' ') + ')');
ok(N.every(r => r.face && r.h >= 20 && r.h <= 31), 'each row his face, 20 to 30 high (' + N.map(r => Math.round(r.h)).join(',') + ')');
const want = await K(`(()=>{ const d=CAREER.data, S=sheetSpots(d,'atk'), L=selList(d.lineup); return [...S].map(([ri,sp])=>({k:L.indexOf(ri), pct:Math.round(condOf(d.roster[ri])*100)+'%', ovr:String(ovrShownOf(d.roster[ri],ovrAt(d.roster[ri],sp.role,sp.pos)))})); })()`);
ok(want.every(w => { const r = N.find(x => x.k === w.k); return r && r.pct === w.pct && r.ovr === w.ovr; }), 'each row his fitness and his rating at his spot (' + N.map(r => r.pct + ' ' + r.ovr).join(', ') + ')');
const right = await page.evaluate(() => { const q = s => document.querySelector('#bpBody .shSide ' + s); return { dots: document.querySelectorAll('#bpBody .shPitch .shDot').length, tired: document.querySelectorAll('#bpBody .shPitch .shDot.tired').length,
  team: q('.shBig') && q('.shBig').textContent, fit: q('.shFitN') && q('.shFitN').textContent, under: q('.shUnder') && q('.shUnder').textContent, best: !!q('[data-mg="best8"]'), steps: [...document.querySelectorAll('#bpBody .shStep')].map(s => s.querySelector('.shLbl').textContent + ' ' + s.querySelector('.shVal').textContent) }; });
ok(right.dots === 9 && right.tired === 2 && /^\d+$/.test(right.team) && /%$/.test(right.fit) && right.under === '2 under 85%' && right.best, 'the right: nine shirt numbers on the small pitch (two ringed, under 85%), TEAM, FITNESS, "2 under 85%", BEST 9 (' + JSON.stringify(right) + ')');
ok(right.steps.join('|') === 'SHAPE 3-3-2|WIDTH BALANCED|STYLE BALANCED', 'SHAPE, WIDTH and STYLE as ‹ value › (' + right.steps.join(', ') + ')');

// --- A MAN TAPPED: HIS CARD POPS UP (v311, the canvas's E1) ---------------------------------------------------------------------------
const lu = () => K(`(()=>{ const d=CAREER.data, l=ensureLineup(d), id=i=>d.roster[i].id; return { gk:id(l.gk), atk:l.atk.map(id), def:l.def.map(id), bench:l.bench.map(id) }; })()`);
const rowOf = k => '#bpBody .shRow[data-k="' + k + '"]';
const card = () => page.evaluate(() => { const c = document.querySelector('#bpBody .shPop .shCard'); if(!c) return null; const q = s => c.querySelector(s);
  return { name: q('.shKitNm b').textContent, rate: q('.shKitR b').textContent, at: q('.shKitR i').textContent, fit: q('.shFitN').textContent, fitW: q('.shFitW').textContent, fitCls: q('.shFitB').className,
    ticks: [...c.querySelectorAll('.shFitBar u')].map(u => u.style.left).join(','), six: [...c.querySelectorAll('.shSixR')].map(r => r.dataset.six + ' ' + r.querySelector('b').textContent),
    open: [...c.querySelectorAll('.shSixG.on .shSixPT')].map(e => e.textContent), spots: c.querySelectorAll('.shWhere .shSpot').length, now: [...c.querySelectorAll('.shWhere .shSpot.now i')].map(e => e.textContent).join(','),
    btns: [...c.querySelectorAll('.shCardBtns .tplBtn')].map(b => b.textContent + (b.disabled ? '(off)' : '')), form: /FORM|MOOD|MORALE/i.test(c.textContent) }; });
await K(`(()=>{ sixOpen=null; return 1; })()`);
await page.click(rowOf(2)); await page.waitForTimeout(150);
const c2 = await card();
const want2 = await K(`(()=>{ const d=CAREER.data, ri=selList(d.lineup)[2], p=d.roster[ri], sp=sheetSpots(d,'atk').get(ri), st=mgStats(p);
  return { name:p.name, fit:Math.round(condOf(p)*100)+'%', rate:String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))), at:'AT '+sp.lbl, pos:SH_SLOT[sp.pos]||sp.pos,
    six:SIX.map(([k,,ks])=>k+' '+(ks.reduce((a,x)=>a+(+st[x]||0),0)/ks.length).toFixed(1)), def:SIX[5][2].map(x=>(STAT_LABEL[x]||x)+(+st[x]||0).toFixed(1)) }; })()`);
const lit0 = await page.$$eval('#bpBody .shRow.qpOn, #bpBody .shRow.at', r => r.length);
ok(c2 && c2.name === want2.name && c2.rate === want2.rate && c2.at === want2.at && c2.fit === want2.fit && c2.ticks === '85%,65%' && /fresh|85%|65%|injured/i.test(c2.fitW) && !c2.form && lit0 === 0,
  'a man tapped: his card pops up over the sheet -- his name, his rating where he plays (' + (c2 && c2.rate + ' ' + c2.at) + '), FITNESS up top, big (' + (c2 && c2.fit + ', "' + c2.fitW + '"') + '), marked at 85% and 65%; no form or mood; nobody picked behind it');
ok(c2 && c2.six.join() === want2.six.join() && c2.open.length === 0 && c2.spots === 8 && c2.now === want2.pos && c2.btns.join() === '⇅ SWAP HIM,QUICK SUB,SQUAD CARD',
  'the six a row each, his own numbers (' + (c2 && c2.six.join(', ')) + '), none open; where he plays: his rating at the eight spots, where he is now ringed (' + (c2 && c2.now) + '); SWAP HIM, QUICK SUB, SQUAD CARD');
await page.click('#bpBody .shCard [data-six="DEF"]'); await page.waitForTimeout(150);
const c2d = await card();
ok(c2d && c2d.open.join() === want2.def.join() && !!(await page.$('#bpBody .shPop .shCard')), 'DEFENDING tapped: it opens where it is, its four stats under it (' + (c2d && c2d.open.join(', ')) + '), the card still up');
await page.click('#bpBody .shCard [data-six="DEF"]'); await page.waitForTimeout(120);
ok(((await card()) || {}).open.length === 0, 'tapped again: shut');
await page.click('#bpBody .shCard [data-six="PAC"]'); await page.waitForTimeout(120);
await page.click('#bpBody .shCard .shX'); await page.waitForTimeout(120);
ok(!(await page.$('#bpBody .shPop')), '✕: the card shuts');
await page.click(rowOf(3)); await page.waitForTimeout(120);
ok(((await card()) || {}).open.length === 3, 'the next man\'s card: PACE still open, as the six on the old card kept theirs');
const offAt = await page.evaluate(() => { const a = document.querySelector('#bpBody .shPop').getBoundingClientRect(), c = document.querySelector('#bpBody .shCard').getBoundingClientRect(); return { x: (a.left + c.left) / 2, y: a.top + a.height / 2 }; });
await page.mouse.click(offAt.x, offAt.y); await page.waitForTimeout(120);
ok(!(await page.$('#bpBody .shPop')), 'a tap off the card: it shuts');
await K(`(()=>{ sixOpen=null; return 1; })()`);
// SWAP HIM: his row lit, every other row the swap; the steppers wait
const swapHim = async k => { await page.click(rowOf(k)); await page.waitForTimeout(100); await page.click('#bpBody .shCard [data-mg="shswap"]'); await page.waitForTimeout(120); };
await swapHim(2);
const pick = await page.evaluate(() => ({ on: [...document.querySelectorAll('#bpBody .shRow.qpOn')].map(r => +r.dataset.k), at: document.querySelectorAll('#bpBody .shRow.at').length, card: !!document.querySelector('#bpBody .shPop'),
  arm: (document.querySelector('#bpBody .shSide .shArm b') || {}).textContent, dot: (document.querySelector('#bpBody .shDot.on') || { dataset: {} }).dataset.ri, steps: document.querySelectorAll('#bpBody .shStep').length, tip: document.querySelector('#bpBody .shNine .shTip').textContent }));
const ri2 = await K(`selList(CAREER.data.lineup)[2]`), num2 = await K(`'#'+CAREER.data.roster[selList(CAREER.data.lineup)[2]].num`);
ok(pick.on.join() === '2' && !pick.card && pick.at === 13 && /THEY SWAP/.test(pick.tip) && (pick.arm || '').startsWith('⇅ ' + num2) && +pick.dot === ri2 && pick.steps === 0,
  'SWAP HIM: the card shuts, his row lit and his number on the small pitch, every other row (eight of the nine, the five on the bench) the swap, a strip with CANCEL where the steppers were (' + JSON.stringify(pick) + ')');
const atOK = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup), S=sheetSpots(d,'atk'), sp=S.get(L[2]), r=[...document.querySelectorAll('#bpBody .shRow.at')];
  return r.every(e=>{ const p=d.roster[L[+e.dataset.k]]; return e.querySelector('.shOvr').textContent===String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))); }); })()`);
ok(atOK, 'each of them his rating at the picked man\'s spot');
await page.click('#bpBody .shArm [data-mg="gpunpick"]'); await page.waitForTimeout(120);
ok(!(await page.$('#bpBody .shRow.qpOn')) && (await page.$$('#bpBody .shStep')).length === 3, 'CANCEL: nobody picked, the steppers back');
// a man off the bench picked: the nine show him at each of their spots
await swapHim(10);
const benchAt = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup), p=d.roster[L[10]], S=sheetSpots(d,'atk'), r=[...document.querySelectorAll('#bpBody .shNine .shRow.at')];
  return r.length===9 && r.every(e=>{ const sp=S.get(L[+e.dataset.k]); return e.querySelector('.shOvr').textContent===String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))); }); })()`);
ok(benchAt, 'SWAP HIM on a man of the bench: each of the nine\'s rows shows him at that spot');
// the other man tapped: they change places (a man of the bench for one of the nine)
let before = await lu();
await page.click(rowOf(4)); await page.waitForTimeout(150);
let after = await lu();
ok(after.atk[3] === before.bench[1] && after.bench.includes(before.atk[3]) && !(await page.$('#bpBody .shRow.qpOn')) && !(await page.$('#bpBody .shPop')), 'the other man tapped: the man of the bench and the one of the nine change places, nobody picked, no card');
// two of the nine WITH BALL: everywhere
before = await lu();
await swapHim(1); await page.click(rowOf(2)); await page.waitForTimeout(150);
after = await lu();
const di = (l, id) => l.def.indexOf(id);
ok(after.atk[0] === before.atk[1] && after.atk[1] === before.atk[0] && di(after, before.atk[0]) === di(before, before.atk[1]) && di(after, before.atk[1]) === di(before, before.atk[0]), 'two of the nine WITH BALL: they change places with the ball and without it');
// WITHOUT: only where they defend
await page.click('#bpBody .shPh [data-ctphase="def"]'); await page.waitForTimeout(500);
const hd = await page.$eval('#bpBody .shNine .gpHd span', e => e.textContent);
ok(/WITHOUT/.test(hd), 'WITHOUT: the nine\'s head says so (' + hd + ')');
before = await lu();
const kd = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return [L.indexOf(d.lineup.def[0]), L.indexOf(d.lineup.def[2])]; })()`);
await swapHim(kd[0]); await page.click(rowOf(kd[1])); await page.waitForTimeout(150);
after = await lu();
ok(after.atk.join() === before.atk.join() && after.def[0] === before.def[2] && after.def[2] === before.def[0], 'two of the nine WITHOUT: only their spots without the ball change');
await page.click('#bpBody .shPh [data-ctphase="atk"]'); await page.waitForTimeout(500);

// --- A NUMBER ON THE SMALL PITCH IS HIS ROW ----------------------------------------------------------------------------------------
const ri5 = await K(`selList(CAREER.data.lineup)[5]`), nm5 = await K(`CAREER.data.roster[selList(CAREER.data.lineup)[5]].name`);
await page.click('#bpBody .shDot[data-ri="' + ri5 + '"]'); await page.waitForTimeout(120);
ok(((await card()) || {}).name === nm5, 'a shirt number on the small pitch tapped: his card, as his row (' + nm5 + ')');
// QUICK SUB on the card: him in the next sub, the other man to tap
await page.click('#bpBody .shCard [data-mg="shqs"]'); await page.waitForTimeout(120);
const qsc = await K(`({m:MGUI.qpMode, sel:MGUI.qpSel, id:CAREER.data.roster[selList(CAREER.data.lineup)[5]].id, card:!!document.querySelector('#bpBody .shPop')})`);
ok(qsc.m && qsc.sel && qsc.sel.side === 'xi' && qsc.sel.id === qsc.id && !qsc.card, 'QUICK SUB on his card: planning a quick sub with him going off, one of the bench to tap (' + JSON.stringify(qsc) + ')');
await page.click('#bpBody [data-mg="qpmode"]'); await page.waitForTimeout(100);
const gkQs = await K(`(()=>{ MGUI.shCard=CAREER.data.lineup.gk; paintBuilding(); const b=document.querySelector('#bpBody .shCard [data-mg="shqs"]'); const r=b&&b.disabled; MGUI.shCard=null; paintBuilding(); return r; })()`);
ok(gkQs, 'the keeper\'s card: QUICK SUB off (a quick sub is one of the eight for one of the bench)');

// --- SQUAD CARD --------------------------------------------------------------------------------------------------------------------
await page.click(rowOf(3)); await page.waitForTimeout(100);
const pid3 = await K(`CAREER.data.roster[selList(CAREER.data.lineup)[3]].id`);
await page.click('#bpBody .shCard [data-mg="gpcard"]'); await page.waitForTimeout(200);
const sq = await K(`({b:curBldg, t:curTab.squad, sel:MGUI.sel})`);
ok(sq.b === 'squad' && sq.t === 'Contracts' && sq.sel === pid3, 'SQUAD CARD: the Squad open on him (' + JSON.stringify(sq) + ')');
await K(`(()=>{ curTab.plan='Team sheet'; openBuilding('plan'); paintBuilding(); return 1; })()`); await page.waitForTimeout(150);

// --- THE STEPPERS ------------------------------------------------------------------------------------------------------------------
await page.click('#bpBody .shStep:nth-child(1) .shArr[data-d="1"]'); await page.waitForTimeout(150);
let f = await K(`({a:CAREER.data.formation, v:document.querySelector('#bpBody .shStep .shVal').textContent})`);
ok(f.a === '3-3-2 (2)' && f.v === '3-3-2 (2)', 'SHAPE ›: the next shape (' + JSON.stringify(f) + ')');
await page.click('#bpBody .shStep:nth-child(1) .shArr[data-d="-1"]'); await page.click('#bpBody .shStep:nth-child(1) .shArr[data-d="-1"]'); await page.waitForTimeout(150);
f = await K(`({a:CAREER.data.formation, last:Object.keys(FORMS).filter(x=>!DEF_ONLY.includes(x)).slice(-1)[0]})`);
ok(f.a === f.last, 'SHAPE ‹ from the first: round to the last (' + JSON.stringify(f) + ')');
await page.click('#bpBody .shStep:nth-child(1) .shArr[data-d="1"]'); await page.waitForTimeout(150);
await page.click('#bpBody .shStep:nth-child(2) .shArr[data-d="1"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.width.atk`) === 1.18, 'WIDTH ›: BALANCED to WIDE');
await page.click('#bpBody .shStep:nth-child(2) .shArr[data-d="-1"]'); await page.waitForTimeout(100);
await page.click('#bpBody .shStep:nth-child(3) .shArr[data-d="1"]'); await page.waitForTimeout(150);
const sty = await K(`({s:styleKey(CAREER.data.style), dline:CAREER.data.ti.dline, want:tiDefault('gegen').dline, v:document.querySelectorAll('#bpBody .shStep .shVal')[2].textContent})`);
ok(sty.s === 'gegen' && sty.dline === sty.want && sty.v === 'GEGENPRESS', 'STYLE ›: the next style, its instructions with it (' + JSON.stringify(sty) + ')');
await page.click('#bpBody .shStep:nth-child(1) .shVal'); await page.waitForTimeout(120);
ok((await page.$$('#bpBody .shSteps .tbMenu .formBtn')).length === 16, 'the shape\'s value tapped: the menu of all sixteen');
await page.click('#bpBody .shSteps .tbMenu .formBtn[data-cform="4-2-2"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.formation`) === '4-2-2' && (await nine()).length === 9, 'a shape from the menu: 4-2-2, still nine rows');
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-3-2'); return 1; })()`); await page.waitForTimeout(100);

// --- BENCH | NOT TAKEN -------------------------------------------------------------------------------------------------------------
await page.click('#bpBody .shSeg2 [data-v="rest"]'); await page.waitForTimeout(120);
const rest = await K(`(()=>{ const d=CAREER.data, l=d.lineup, nb=Math.min(selList(l).length,1+l.atk.length+BENCH_N); return { rows:[...document.querySelectorAll('#bpBody .shBench .shRow')].map(e=>+e.dataset.k), want:selList(l).length-nb, nb }; })()`);
ok(rest.rows.length === rest.want && rest.rows.every(k => k >= rest.nb), 'NOT TAKEN: the men not taken in the list (' + JSON.stringify(rest) + ')');
await page.click('#bpBody .shSeg2 [data-v="bench"]'); await page.waitForTimeout(100);

// --- QUICK SUBS: AN EMPTY TILE ------------------------------------------------------------------------------------------------------
await page.click('#bpBody .shQs.empty >> nth=1'); await page.waitForTimeout(100);
const qp = await K(`({m:MGUI.qpMode, at:MGUI.qpAt, lit:[...document.querySelectorAll('#bpBody .shQs')].findIndex(e=>e.classList.contains('on'))})`);
ok(qp.m && qp.at === 0 && qp.lit === 0, 'an empty quick-sub tile tapped: planning one, the first free tile lit (' + JSON.stringify(qp) + ')');
const kOn = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); for(let k=9;k<14;k++) if(d.roster[L[k]]&&d.roster[L[k]].role!=='GK') return k; return 9; })()`);
await page.click(rowOf(8)); await page.click(rowOf(kOn)); await page.waitForTimeout(150);
const qs = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return { q:(d.qsubs||[]).map(x=>x.off+'>'+x.on), want:d.roster[L[8]].id+'>'+d.roster[L[${kOn}]].id, tiles:[...document.querySelectorAll('#bpBody .shQs[data-qk]')].map(e=>e.textContent) }; })()`);
ok(qs.q.length === 1 && qs.q[0] === qs.want && qs.tiles.length === 1 && /▼.*▲/.test(qs.tiles[0]), 'a man of the nine and one of the bench: the quick sub planned, its tile ▼ off ▲ on (' + JSON.stringify(qs) + ')');

// --- INSTRUCTIONS ------------------------------------------------------------------------------------------------------------------
await page.click('#bldgPanel .bpTab:text-is("Instructions")'); await page.waitForTimeout(150);
const ins = await page.evaluate(() => ({ cols: [...document.querySelectorAll('#bpBody .shTiCol .gpHd span')].map(e => e.textContent), atk: document.querySelectorAll('#bpBody .shC1 .shTi').length, def: document.querySelectorAll('#bpBody .shC2 .shTi').length,
  off: [...document.querySelectorAll('#bpBody .shTi.off .shTiV')].map(e => e.textContent), note: (document.querySelector('#bpBody .shTiNone') || {}).textContent, pitch: !!document.querySelector('#bpBody .shSide .tiPitch[data-tipitch="cti"]'),
  head: document.querySelector('#bpBody .shSide .gpHd b').textContent, reset: document.querySelector('#bpBody .shReset').disabled }));
ok(ins.cols.join('|') === 'WITH THE BALL|WITHOUT THE BALL' && ins.def === 6 && ins.pitch, 'INSTRUCTIONS: WITH THE BALL and WITHOUT THE BALL a column each (six rows without), the lines\' pitch on the right (' + JSON.stringify(ins) + ')');
ok(ins.off.length === 2 && ins.off.every(x => x === 'NO WINGERS') && /wingers/.test(ins.note || ''), 'no wingers in 3-3-2: the two winger rows shut, NO WINGERS, and a line saying when they open');
info('gegenpress set above: ' + ins.head + ', reset ' + (ins.reset ? 'off' : 'on'));
await K(`(()=>{ const d=CAREER.data; d.style=setStyle('G','neutral'); d.ti=tiDefault(d.style); mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
ok(await page.$eval('#bpBody .shReset', b => b.disabled) && (await page.$eval('#bpBody .shSide .gpHd b', e => e.textContent)) === 'AS USUAL', 'as the style has them: AS USUAL, ALL BACK TO USUAL off');
const dl0 = await K(`CAREER.data.ti.dline`);
await page.click('#bpBody .shTi[data-tirow="dline"] .shArr >> nth=1'); await page.waitForTimeout(150);
const dl = await page.evaluate(() => ({ v: document.querySelector('#bpBody .shTi[data-tirow="dline"] .shTiV').textContent, on: document.querySelector('#bpBody .shTi[data-tirow="dline"]').classList.contains('on'), dot: !!document.querySelector('#bpBody .shTi[data-tirow="dline"] .shDotC'),
  tip: document.querySelector('#bpBody .shTipBox b').textContent, head: document.querySelector('#bpBody .shSide .gpHd b').textContent, reset: document.querySelector('#bpBody .shReset').disabled }));
const dlv = await K(`({v:CAREER.data.ti.dline, want:TI_OPTS.dline.opts[(TI_OPTS.dline.opts.findIndex(x=>x[0]==='${dl0}')+1)%TI_OPTS.dline.opts.length]})`);
ok(dlv.v === dlv.want[0] && dl.v === dlv.want[1] && dl.on && dl.dot && dl.tip === 'DEFENDERS · ' + dlv.want[1] && dl.head === '1 CHANGED' && !dl.reset,
  'DEFENDERS ›: the next setting, the row lit with a dot, its note on the right, 1 CHANGED, ALL BACK TO USUAL on (' + JSON.stringify(dl) + ')');
await page.click('#bpBody .shTi[data-tirow="eng"] .shArr >> nth=0'); await page.waitForTimeout(120);
ok(await page.$eval('#bpBody .shSide .gpHd b', e => e.textContent) === '2 CHANGED', 'ENGAGE WITH ‹: 2 CHANGED');
// (v311) WITH THE BALL's pitch: the furthest up the back line goes, dragged
const pits = await page.evaluate(() => ({ names: [...document.querySelectorAll('#bpBody .shSide .shPitchL')].map(e => e.textContent), n: document.querySelectorAll('#bpBody .shSide .tiPitch').length,
  atk: [...document.querySelectorAll('#bpBody .shSide .tiPitch.atk .tiL')].map(e => e.dataset.til).join(','), tag: (document.querySelector('#bpBody .shSide .tiTag.dp') || {}).textContent }));
const dlLoe0 = await K(`[CAREER.data.ti.dl, CAREER.data.ti.loe].join(',')`);
{ const bx = await page.locator('#bpBody .shSide .tiPitch.atk').boundingBox(), y = bx.y + bx.height / 2;
  await page.mouse.move(bx.x + bx.width * 0.58, y); await page.mouse.down(); await page.mouse.move(bx.x + bx.width * (70.2 / 99.75), y, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200); }
const dp = await page.evaluate(() => ({ head: document.querySelector('#bpBody .shSide .gpHd b').textContent, tip: (document.querySelector('#bpBody .shTipBox b') || {}).textContent, tag: (document.querySelector('#bpBody .shSide .tiTag.dp') || {}).textContent }));
const dpv = await K(`[CAREER.data.ti.dp, CAREER.data.ti.dl, CAREER.data.ti.loe].join(',')`);
ok(pits.names.join('|') === 'WITHOUT THE BALL|WITH THE BALL' && pits.n === 2 && pits.atk === 'dp' && pits.tag === 'BACK LINE UP TO 60 m'
   && dpv.split(',')[0] === '70' && dpv.split(',').slice(1, 3).join(',') === dlLoe0 && dp.head === '3 CHANGED' && dp.tip === 'BACK LINE UP TO · 70 m' && dp.tag === 'BACK LINE UP TO 70 m',
  'v311: two pitches, WITHOUT and WITH THE BALL; the back line\'s top dragged from 60 to 70 m (the other two lines stay put), 3 CHANGED, its note on the right (' + JSON.stringify({ pits, dp, dpv }) + ')');
await page.click('#bpBody .shReset'); await page.waitForTimeout(150);
const back = await K(`(()=>{ const d=CAREER.data, u=tiDefault(d.style); return TI_KEYS.every(k=>(d.ti[k]||TI_OPTS[k].dflt)===(u[k]||TI_OPTS[k].dflt))&&d.ti.dp===60; })()`);
ok(back && (await page.$$('#bpBody .shDotC')).length === 0, 'ALL BACK TO USUAL: every instruction the style\'s usual (the back line\'s top 60 m again), no dots');
// wingers in the shape: their rows open
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-2-3'); paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
{ const w = await page.evaluate(() => ({ off: [...document.querySelectorAll('#bpBody .shTi.off .shTiV')].map(e => e.textContent).join(','), open: ['wmove', 'wwidth'].every(k => !!document.querySelector('#bpBody .shTi[data-tirow="' + k + '"]:not(.off)')), note: (document.querySelector('#bpBody .shTiNone') || {}).textContent || '' }));
  ok(w.open && w.off === 'NO WIDE MIDS' && /wide midfielders/.test(w.note), 'a shape with wingers (3-2-3): the winger rows open, WIDE MIDS shut (no wide midfielders in it) (' + JSON.stringify(w) + ')'); }

// --- THE FITNESS WARNING'S BUTTON --------------------------------------------------------------------------------------------------
const fw = await K(`/TO TEAM SHEET/.test(String(fitWarnShow))`);
ok(fw, 'the fitness warning\'s way back: TO TEAM SHEET');

process.exitCode = rep.finish();
await browser.close();
