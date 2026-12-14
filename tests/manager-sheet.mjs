// FOOTBALL CLASSIC, GAMEPLAN AS A PITCH (v312; a team sheet v311). Gameplan's tabs are TEAM SHEET and TACTICS (v315;
// INSTRUCTIONS v311-v314). TEAM
// SHEET: THE NINE stand on their spots on a pitch seen from the touchline, our goal on the left, a disc each (v313: his
// face in a ring that shows his fitness, his rating on the shoulder, his position and name on a plate under it). Over the
// far stand: what a tap or a carry does, how many are under 85%, BEST 9. Under it the dock: the bench and the men not taken
// side by side in one strip that scrolls sideways (v313-v314: that was SQUAD, beside PLAN's six chips; v315 the Team sheet
// is the men alone, the plan on TACTICS: SHAPE, WIDTH, STYLE -- menus, opening up; v316 QUICK SUBS, the three popped up, at the strip's end). A man
// tapped: his card pops up, every stat showing. A man carried: the rest show the swap, and held over one his own place
// shows who'd take it; put down, the two change places (a man not taken onto a bench man too). WITHOUT, two of the nine
// swapped change only where they defend. TACTICS (v313 INSTRUCTIONS): the pitch again, the nine as numbered dots; the sheet over
// the half they don't use (WITHOUT THE BALL on the right, WITH THE BALL on the left), each choice a button, the winger
// rows greyed without wingers; the row last touched drawn on the pitch; the lines dragged on the pitch. (v315: the sheet
// slides across when the side flips; no ENGAGE WITH row, FORWARDS two ways; no note, N CHANGED or BACK TO USUAL -- in the
// card under its rows the lines' rail, the whole pitch small, a line taken along it anywhere, under the card too; under the
// pitch where the card leaves it free, the plan's four chips.) On a copy the
// test can reach.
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
ok(tabs.join('|') === 'Team sheet*|Tactics', 'Gameplan\'s tabs: TEAM SHEET (open) and TACTICS (v315; INSTRUCTIONS before) (' + tabs.join(', ') + ')');

// --- THE NINE ON THE PITCH -------------------------------------------------------------------------------------------------------
const P = '#bpBody .shPf ';
const tileOf = k => '#bpBody .shTile[data-k="' + k + '"]';
const tabTo = async t => { if(!(await page.$(`#bpTabs .bpTab.on[data-tab="${t}"]`))){ await page.click(`#bpTabs .bpTab[data-tab="${t}"]`); await page.waitForTimeout(150); } };
const tabOn = () => page.$eval('#bpTabs .bpTab.on', e => e.textContent);
const chip = async sel => { await tabTo('Tactics'); await page.click(sel); };   // (v315: the plan's chips under TACTICS' pitch; v313-v314 the Team sheet dock's PLAN)
const qsChip = () => page.evaluate(() => { const c = document.querySelector('#bpBody .shDock .shDkQs .shCh'); return c ? c.querySelector('.shChT i').textContent + ' ' + c.querySelector('.shChT b').textContent : null; });   // (v316) QUICK SUBS at the Team sheet strip's end
const nine = () => page.$$eval('#bpBody .shPf .shTile.pc', ts => ts.map(t => { const r = t.getBoundingClientRect(), q = s => (t.querySelector(s) || {}).textContent;
  return { k: +t.dataset.k, ri: +t.dataset.ri, o: q('.shTO'), pos: q('.shTP'), nm: q('.shTN'), face: !!t.querySelector('img.shFace'), bar: (t.querySelector('.shCond i') || { style: {} }).style.width,
    x: r.left + r.width / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
let N = await nine();
const want = await K(`(()=>{ const d=CAREER.data, S=sheetSpots(d,'atk'), L=selList(d.lineup); return [...S].map(([ri,sp])=>{ const p=d.roster[ri]; return {k:L.indexOf(ri), role:sp.role, bar:Math.round(condOf(p)*100)+'%',
  o:String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))), pos:natPos(p), nm:surname(p.name)}; }); })()`);
const tw = k => N.find(t => t.k === k);
ok(N.length === 9 && want.every(w => { const t = tw(w.k); return t && t.o === w.o && t.pos === w.pos && t.nm === w.nm && t.bar === w.bar && t.face; }),
  'THE NINE on the pitch, a tile each: his face, his rating at his spot, his position, his name, his fitness under them (' + N.map(t => t.o + ' ' + t.pos + ' ' + t.nm).join(', ') + ')');
{ const xs = role => want.filter(w => w.role === role).map(w => tw(w.k).x), avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  const gk = xs('GK'), df = xs('DEF'), md = xs('MID'), at = xs('ATT');
  ok(gk.length === 1 && gk[0] < Math.min(...df) && avg(df) < avg(md) && avg(md) < avg(at), 'seen from the touchline, our goal on the left: the keeper nearest it, then the back, the middle and the front (' + [gk[0], avg(df), avg(md), avg(at)].map(Math.round).join(' < ') + ')'); }
const lay = await page.evaluate(() => { const f = document.querySelector('#bpBody .shPf').getBoundingClientRect(), s = document.querySelector('#bpBody .shStrip').getBoundingClientRect(), T = [...document.querySelectorAll('#bpBody .shPf .shTile.pc')].map(e => e.getBoundingClientRect());
  let over = 0, out = 0; for(let i = 0; i < T.length; i++){ const a = T[i]; out = Math.max(out, f.left - a.left, a.right - f.right, s.bottom - a.top, a.bottom - f.bottom);
    for(let j = i + 1; j < T.length; j++){ const b = T[j]; if(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) over++; } }
  return { over, out: Math.round(out) }; });
ok(!lay.over && lay.out <= 0, 'no tile on another, none off the pitch or up in the strip (' + JSON.stringify(lay) + ')');
const strip = await page.evaluate(() => { const q = s => document.querySelector('#bpBody .shStrip ' + s); return { tip: q('.shTip').textContent, under: q('.shUnder').textContent, best: !!q('[data-mg="best8"]'),
  tired: document.querySelectorAll('#bpBody .shPf .shTile.pc.tired').length }; });
ok(strip.tip === 'TAP FOR HIS CARD · DRAG TO SWAP' && strip.under === '2 UNDER 85%' && strip.tired === 2 && strip.best, 'over the far stand: TAP FOR HIS CARD · DRAG TO SWAP, "2 UNDER 85%" (those two ringed), BEST 9 (' + JSON.stringify(strip) + ')');
const chips = async () => { await tabTo('Tactics'); return page.$$eval('#bpBody .shPlan .shChips .shCh', cs => cs.map(c => c.querySelector('.shChT i').textContent + ' ' + c.querySelector('.shChT b').textContent)); };
let ch = await chips();
ok(ch.join('|') === 'SHAPE 3-3-2|WIDTH BALANCED|STYLE BALANCED', 'the plan\'s three chips, under TACTICS\' pitch (v316: QUICK SUBS gone to the Team sheet; v315 four; the Team sheet dock\'s six v313-v314) (' + ch.join(', ') + ')');
await tabTo('Team sheet');
const dock = await K(`(()=>{ const d=CAREER.data, l=d.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N);
  return { seg:document.querySelectorAll('#bpBody .shSeg2, #bpBody .shCh').length, want:1, qs:(c=>c?c.dataset.mg+' '+c.textContent:'')(document.querySelector('#bpBody .shDock > .shDkQs:last-child .shCh')),
    lbl:[...document.querySelectorAll('#bpBody .shDockL .shDkLbl')].map(e=>e.textContent).join('|'), wl:'BENCH'+(nb-n8)+'|NOT TAKEN'+(L.length-nb),
    ks:[...document.querySelectorAll('#bpBody .shDockL .shTile.bn')].map(e=>+e.dataset.k).join(), wk:Array.from({length:L.length-n8},(_,i)=>n8+i).join(),
    order:[...document.querySelectorAll('#bpBody .shDockL > *')].flatMap(e=>e.classList.contains('shDkNt')?[...e.children]:[e]).map(e=>e.classList.contains('shDkLbl')?e.textContent.replace(/[0-9]/g,''):e.dataset.k).join(),
    // (v317) the men not taken: in a box of their own, two high, no face showing, half a bench man's height
    nt:(()=>{ const T=[...document.querySelectorAll('#bpBody .shDkNt > .shTile.bn.shNt')], B=document.querySelector('#bpBody .shDockL .shTile.bn:not(.shNt)'), bh=B.getBoundingClientRect().height, r=T.map(e=>e.getBoundingClientRect());
      return { n:T.length, want:L.length-nb, faces:T.filter(e=>getComputedStyle(e.querySelector('.shFW')).display!=='none').length, half:r.every(x=>x.height<=bh/2+1), rows:new Set(r.map(x=>Math.round(x.top))).size,
        cols:new Set(r.map(x=>Math.round(x.left))).size }; })() }; })()`);
ok(dock.seg === dock.want && dock.qs === 'shqs QUICK SUBS0 OF 3▲' && dock.lbl === dock.wl && dock.ks === dock.wk && /^BENCH,(\d+,)+NOT TAKEN,\d+/.test(dock.order)
  && dock.nt.n === dock.nt.want && !dock.nt.faces && dock.nt.half && dock.nt.rows === Math.min(2, dock.nt.n) && dock.nt.cols === Math.ceil(dock.nt.n / 2), 'the dock: the bench and the men not taken side by side in one strip, each labelled with its count (v313); v315 no SQUAD / PLAN switch; v316 the one chip QUICK SUBS 0 OF 3 at the strip\'s end; v317 the men not taken without faces, half the height, two high (' + JSON.stringify(dock) + ')');

// --- A MAN TAPPED: HIS CARD POPS UP, EVERY STAT SHOWING (v312, the canvas's F2) -----------------------------------------------------
const lu = () => K(`(()=>{ const d=CAREER.data, l=ensureLineup(d), id=i=>d.roster[i].id; return { gk:id(l.gk), atk:l.atk.map(id), def:l.def.map(id), bench:l.bench.map(id) }; })()`);
const card = () => page.evaluate(() => { const c = document.querySelector('#bpBody .shPop .shCard'); if(!c) return null; const q = s => c.querySelector(s);
  return { name: q('.shKitNm b').textContent, rate: q('.shKitR b').textContent, at: q('.shKitR i').textContent, fit: q('.shFitN').textContent, fitW: q('.shFitW').textContent,
    ticks: [...c.querySelectorAll('.shFitBar u')].map(u => u.style.left).join(','),
    six: [...c.querySelectorAll('.shSixA .shSG')].map(g => g.dataset.grp + ' ' + g.querySelector('.shSGH b').textContent + (g.classList.contains('one') ? ' bar' : ' [' + [...g.querySelectorAll('.shSGP')].map(r => r.firstChild.textContent + ' ' + r.querySelector('b').textContent).join('; ') + ']')),
    toOpen: c.querySelectorAll('[data-six]').length, spots: c.querySelectorAll('.shWhere .shSpot').length, now: [...c.querySelectorAll('.shWhere .shSpot.now i')].map(e => e.textContent).join(','),
    btns: c.querySelectorAll('button.tplBtn, [data-mg="shswap"], [data-mg="gpcard"]').length, form: /FORM|MOOD|MORALE/i.test(c.textContent) }; });
const cardWant = k => K(`(()=>{ const d=CAREER.data, ri=selList(d.lineup)[${k}], p=d.roster[ri], sp=sheetSpots(d,'atk').get(ri), st=mgStats(p), G=p.role==='GK'?SIX_GK:SIX;
  return { name:p.name, fit:Math.round(condOf(p)*100)+'%', rate:String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))), at:'AT '+sp.lbl, pos:SH_SLOT[sp.pos]||sp.pos,
    six:G.map(([k,,ks])=>k+' '+(ks.reduce((a,x)=>a+(+st[x]||0),0)/ks.length).toFixed(1)+(ks.length<2?' bar':' ['+ks.map(x=>(STAT_LABEL[x]||x)+' '+(+st[x]||0).toFixed(1)).join('; ')+']')) }; })()`);
await page.click(tileOf(2)); await page.waitForTimeout(150);
const c2 = await card(), want2 = await cardWant(2);
const lit0 = await page.$$eval('#bpBody .shTile.qpOn, #bpBody .shTile.at', r => r.length);
ok(c2 && c2.name === want2.name && c2.rate === want2.rate && c2.at === want2.at && c2.fit === want2.fit && c2.ticks === '' && /fresh|85%|65%|injured/i.test(c2.fitW) && !c2.form && lit0 === 0,
  'a man tapped: his card pops up over the pitch -- his name, his rating where he plays (' + (c2 && c2.rate + ' ' + c2.at) + '), FITNESS up top, big (' + (c2 && c2.fit + ', "' + c2.fitW + '"') + '), its bar unmarked (v315: no marks at 85% and 65%); no form or mood; nobody picked behind it');
ok(c2 && c2.six.join('|') === want2.six.join('|') && !c2.toOpen, 'the six two by two, every stat in each showing with its own bar, nothing to open (v312: D3\'s grid; one at a time before) (' + (c2 && c2.six.join(' | ')) + ')');
ok(c2 && c2.spots === 8 && c2.now === want2.pos && !c2.btns, 'where he plays: his rating at the eight spots, where he is now ringed (' + (c2 && c2.now) + '); no buttons under it');
await page.click('#bpBody .shCard .shX'); await page.waitForTimeout(120);
ok(!(await page.$('#bpBody .shPop')), '✕: the card shuts');
await page.click(tileOf(0)); await page.waitForTimeout(150);
{ const c0 = await card(), w0 = await cardWant(0);
  ok(c0 && c0.six.join('|') === w0.six.join('|') && c0.six.filter(x => / bar$/.test(x)).length === 5 && c0.spots === 9,
    'the keeper\'s card: his six, the one-stat ones a bar each, KICKING its four; GK among where he plays (' + (c0 && c0.six.join(' | ')) + ')'); }
const offAt = await page.evaluate(() => { const a = document.querySelector('#bpBody .shPop').getBoundingClientRect(), c = document.querySelector('#bpBody .shCard').getBoundingClientRect(); return { x: (a.left + c.left) / 2, y: a.top + a.height / 2 }; });
await page.mouse.click(offAt.x, offAt.y); await page.waitForTimeout(120);
ok(!(await page.$('#bpBody .shPop')), 'a tap off the card: it shuts');

// A MAN CARRIED: he lifts and a copy follows the finger; every other man shows the swap (what each would be worth at
// the carried man's spot); the tip PUT HIM ON A MAN. Held over one: his own place shows the other there, "<NAME> ON
// HERE". Put down on him, the two swap; let go anywhere else, nothing moves
const mid = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
const carry = async (from, to, peek, held) => { const A = await mid(tileOf(from)); await page.mouse.move(A.x, A.y); await page.mouse.down();
  await page.mouse.move(A.x + 5, A.y + 5); await page.mouse.move(A.x + 12, A.y + 12); await page.waitForTimeout(60);
  const seen = peek ? await page.evaluate(peek) : null;
  const B = to == null ? await mid('#bpBody .shStrip .shTip') : await mid(tileOf(to)); await page.mouse.move(B.x, B.y, { steps: 6 }); await page.waitForTimeout(60);
  const over = held ? await page.evaluate(held) : null;
  await page.mouse.up(); await page.waitForTimeout(150); return held ? { seen, over } : seen; };
const heldOver = () => { const t = document.querySelector('#bpBody .shTile.lifted'); return t ? { prev: t.classList.contains('shPrev'), tag: (t.querySelector('.shOnTag') || {}).textContent, nm: (t.querySelector('.shTN') || {}).textContent,
  ghost: !!document.querySelector('body > .shTile.pxGhost'), over: [...document.querySelectorAll('#bpBody .shTile.dropOver')].map(e => +e.dataset.k).join() } : null; };
let before = await lu();
const pick = await carry(2, null, () => ({ lifted: [...document.querySelectorAll('#bpBody .shTile.lifted')].map(r => +r.dataset.k), at: document.querySelectorAll('#bpBody .shTile.at').length, card: !!document.querySelector('#bpBody .shPop'),
  ghost: !!document.querySelector('body > .shTile.pxGhost'), tip: document.querySelector('#bpBody .shTip').textContent, go: document.querySelector('#bpBody .shTip').classList.contains('go'),
  atOK: window.__K.ev(`(()=>{ const d=CAREER.data, L=selList(d.lineup), S=sheetSpots(d,'atk'), sp=S.get(L[2]); return [...document.querySelectorAll('#bpBody .shTile.at')].every(e=>{ const p=d.roster[L[+e.dataset.k]]; return e.querySelector('.shTO').textContent===String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))); }); })()`) }));
let after = await lu();
const atWant = await K(`(()=>{ const l=CAREER.data.lineup; return 8+selList(l).length-(1+l.atk.length); })()`);
ok(pick.lifted.join() === '2' && pick.ghost && !pick.card && pick.at === atWant && pick.tip === 'PUT HIM ON A MAN: THEY SWAP' && pick.go,
  'a man carried: he lifts, a copy follows the finger, every other man (eight of the nine, the bench and the men not taken) the swap, the tip PUT HIM ON A MAN (' + JSON.stringify(pick) + ', want ' + atWant + ')');
ok(pick.atOK, 'each of them his rating at the carried man\'s spot');
ok(JSON.stringify(after) === JSON.stringify(before) && !(await page.$('#bpBody .shTile.at')) && !(await page.$('#bpBody .shPop')) && (await page.$eval('#bpBody .shTip', e => e.textContent)) === 'TAP FOR HIS CARD · DRAG TO SWAP',
  'let go off the men: nothing moves, the swap shown no more, no card; the tip TAP FOR HIS CARD · DRAG TO SWAP again');
// a man off the bench carried: the nine show him at each of their spots; held over one, his tile shows that man, TO THE BENCH; put down, they change places
before = await lu();
const nm4 = await K(`surname(CAREER.data.roster[selList(CAREER.data.lineup)[4]].name)`);
const bc = await carry(10, 4, () => window.__K.ev(`(()=>{ const d=CAREER.data, L=selList(d.lineup), p=d.roster[L[10]], S=sheetSpots(d,'atk'), r=[...document.querySelectorAll('#bpBody .shPf .shTile.at')];
  return r.length===9 && r.every(e=>{ const sp=S.get(L[+e.dataset.k]); return e.querySelector('.shTO').textContent===String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))); }); })()`), heldOver);
after = await lu();
ok(bc.seen, 'a man off the bench carried: each of the nine\'s tiles shows him at that spot');
ok(bc.over && bc.over.prev && bc.over.over === '4' && bc.over.nm === nm4 && bc.over.tag === nm4.toUpperCase() + ' TO THE BENCH', 'held over one of the nine: that man lit, and the bench man\'s own tile shows him, "' + (bc.over && bc.over.tag) + '"');
ok(after.atk[3] === before.bench[1] && after.bench.includes(before.atk[3]) && !(await page.$('#bpBody .shTile.at')) && !(await page.$('#bpBody .shPop')), 'put down on him: the man off the bench and the one of the nine change places, no card');
// two of the nine WITH BALL: everywhere
before = await lu();
const nm2 = await K(`surname(CAREER.data.roster[selList(CAREER.data.lineup)[2]].name)`);
const two = await carry(1, 2, null, heldOver);
after = await lu();
ok(two.over && two.over.prev && two.over.tag === nm2.toUpperCase() + ' ON HERE', 'one of the nine held over another: his place shows the other, "' + (two.over && two.over.tag) + '"');
const di = (l, id) => l.def.indexOf(id);
ok(after.atk[0] === before.atk[1] && after.atk[1] === before.atk[0] && di(after, before.atk[0]) === di(before, before.atk[1]) && di(after, before.atk[1]) === di(before, before.atk[0]), 'two of the nine WITH BALL: they change places with the ball and without it');
// WITHOUT: only where they defend
await chip('#bpBody .shShSeg [data-ctphase="def"]'); await page.waitForTimeout(500); await tabTo('Team sheet');
ok(await K(`tacPhase`) === 'def' && !(await page.$('#bpBody .shCh[data-ctphase]')), 'WITHOUT picked on TACTICS\' card (v315; the SHOWING chip v312-v314): the Team sheet shows the nine where they defend');
before = await lu();
const kd = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return [L.indexOf(d.lineup.def[0]), L.indexOf(d.lineup.def[2])]; })()`);
await carry(kd[0], kd[1]);
after = await lu();
ok(after.atk.join() === before.atk.join() && after.def[0] === before.def[2] && after.def[2] === before.def[0], 'two of the nine WITHOUT: only their spots without the ball change');
await chip('#bpBody .shShSeg [data-ctphase="atk"]'); await page.waitForTimeout(500);
ok(await K(`tacPhase`) === 'atk' && (await page.$eval('#bpBody .shShSeg .tplSegB.lit', e => e.textContent)) === 'WITH BALL', 'WITH BALL again');

// --- SHAPE, WIDTH AND STYLE: MENUS OPENING UP ------------------------------------------------------------------------------------------
await chip('#bpBody [data-tdrop="form"]'); await page.waitForTimeout(120);
const fm = await page.evaluate(() => { const m = document.querySelector('#bpBody .shChW .tbMenu'), c = document.querySelector('#bpBody [data-tdrop="form"]'); return m ? { n: m.querySelectorAll('.formBtn').length, up: m.getBoundingClientRect().bottom <= c.getBoundingClientRect().top + 1, on: c.classList.contains('on') } : null; });
ok(fm && fm.n === 16 && fm.up && fm.on, 'SHAPE tapped: the menu of all sixteen, opening up over the pitch (' + JSON.stringify(fm) + ')');
await page.click('#bpBody .shChW .tbMenu .formBtn[data-cform="4-2-2"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.formation`) === '4-2-2' && (await page.$$('#bpBody .shI .shPf .shDot')).length === 9 && (await chips())[0] === 'SHAPE 4-2-2', 'a shape from it: 4-2-2, still nine on the pitch');
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-3-2'); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await chip('#bpBody [data-tdrop="width"]'); await page.waitForTimeout(100);
await page.click('#bpBody .shChW .tbMenu [data-cwidth="1.18"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.width.atk`) === 1.18 && (await chips())[1] === 'WIDTH WIDE', 'WIDTH: WIDE from its menu');
await K(`(()=>{ CAREER.data.width.atk=1; mgSave(CAREER.data); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await chip('#bpBody [data-tdrop="style"]'); await page.waitForTimeout(100);
await page.click('#bpBody .shChW .tbMenu [data-cstyle="gegen"]'); await page.waitForTimeout(150);
const sty = await K(`({s:styleKey(CAREER.data.style), dline:CAREER.data.ti.dline, want:tiDefault('gegen').dline})`);
ch = await chips();
ok(sty.s === 'gegen' && sty.dline === sty.want && ch[2] === 'STYLE GEGENPRESS' && !(await page.$('#bpBody .shI .shDotC')), 'STYLE: GEGENPRESS from its menu, its instructions with it, so no row marked changed (' + JSON.stringify(sty) + ', ' + ch[2] + ')');

// --- SQUAD: THE BENCH AND THE MEN NOT TAKEN SIDE BY SIDE (v313, the canvas's G3) ---------------------------------------------------
await tabTo('Team sheet');
before = await lu();
const nt = await K(`(()=>{ const l=CAREER.data.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N); return { k:nb, b:n8+1, id:CAREER.data.roster[L[nb]].id, bid:CAREER.data.roster[L[n8+1]].id }; })()`);
await carry(nt.k, nt.b);
after = await lu();
const BN = await K(`BENCH_N`);
ok(after.bench.slice(0, BN).includes(nt.id) && !after.bench.slice(0, BN).includes(nt.bid) && after.bench.slice(BN).includes(nt.bid) && after.atk.join() === before.atk.join(), 'SQUAD: a man not taken put down on a bench man -- he\'s on the bench, the other not taken, the nine as they were (' + JSON.stringify({ nt, bench: after.bench }) + ')');
{ const A = await mid(tileOf(3)); await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x + 6, A.y + 6); await page.mouse.move(A.x + 14, A.y + 14); await page.waitForTimeout(80);
  const op = await page.evaluate(() => ({ seg: (document.querySelector('#bpBody .shSeg2 .tplSegB.lit') || {}).dataset?.v, men: document.querySelectorAll('#bpBody .shDockL .shTile.bn').length, chips: !!document.querySelector('#bpBody .shChips') }));
  const B = await mid('#bpBody .shStrip .shTip'); await page.mouse.move(B.x, B.y, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(150);
  ok(!op.seg && op.men > 0 && !op.chips, 'a man of the nine carried: the dock\'s men there to drop him on (v315: always -- v313-v314 PLAN turned to SQUAD) (' + JSON.stringify(op) + ')'); }

// --- QUICK SUBS: THE CHIP, THE THREE, AN EMPTY ONE ----------------------------------------------------------------------------------
await tabTo('Team sheet'); await page.click('#bpBody .shDkQs .shCh[data-mg="shqs"]'); await page.waitForTimeout(120);   // (v316 on the Team sheet; v315 under TACTICS' pitch)
const qp0 = await page.evaluate(() => ({ pop: !!document.querySelector('#bpBody .shQsPop'), empty: document.querySelectorAll('#bpBody .shQsPop .shQs.empty').length, head: document.querySelector('#bpBody .shQsPop .gpPopHd b').textContent }));
ok(qp0.pop && qp0.empty === 3 && qp0.head === '0 OF 3', 'QUICK SUBS tapped: the three pop up, each + ADD (' + JSON.stringify(qp0) + ')');
await page.click('#bpBody .shQs.empty >> nth=1'); await page.waitForTimeout(120);
const qp = await K(`({m:MGUI.qpMode, at:MGUI.qpAt, pop:!!document.querySelector('#bpBody .shQsPop'), tip:document.querySelector('#bpBody .shTip').textContent,
  gk:document.querySelector('#bpBody .shTile[data-k="0"]').classList.contains('qpNo'), can:document.querySelectorAll('#bpBody .shTile.qpCan').length, stop:(document.querySelector('#bpBody .shDock .shDkQs .shCh.on[data-mg="qpmode"] b')||{}).textContent, squad:document.querySelector('#bpTabs .bpTab.on').textContent==='Team sheet',
  want:(()=>{ const d=CAREER.data, l=d.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N); return n8-1+L.slice(n8,nb).filter(ri=>d.roster[ri].role!=='GK').length; })()})`);
ok(qp.m && qp.at === 0 && !qp.pop && qp.tip === 'ONE OF THE NINE, ONE OFF THE BENCH' && qp.gk && qp.can === qp.want && qp.stop === '✕ STOP' && qp.squad,
  '+ ADD: planning the first on the Team sheet (v316: no hop; v315 from TACTICS), the pop-up out of the way, the keepers not to be picked (the rest ringed), the chip at the strip\'s end lit, ✕ STOP (' + JSON.stringify(qp) + ')');
const kOn = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); for(let k=9;k<14;k++) if(d.roster[L[k]]&&d.roster[L[k]].role!=='GK') return k; return 9; })()`);
await page.click(tileOf(8)); await page.waitForTimeout(100);
ok(await page.$eval('#bpBody .shTip', e => e.textContent) === 'NOW THE OTHER MAN', 'one of the nine tapped: NOW THE OTHER MAN');
await page.click(tileOf(kOn)); await page.waitForTimeout(150);
const qs = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return { q:(d.qsubs||[]).map(x=>x.off+'>'+x.on), want:d.roster[L[8]].id+'>'+d.roster[L[${kOn}]].id, pop:!!document.querySelector('#bpBody .shQsPop'),
  tiles:[...document.querySelectorAll('#bpBody .shQsPop .shQs[data-qk]')].map(e=>e.textContent), tab:document.querySelector('#bpTabs .bpTab.on').textContent }; })()`);
ok(qs.q.length === 1 && qs.q[0] === qs.want && qs.pop && qs.tiles.length === 1 && /▼.*▲/.test(qs.tiles[0]) && qs.tab === 'Team sheet', 'then a man off the bench: the quick sub planned, still on the Team sheet (v316; v315 back to TACTICS) with the three up, its tile ▼ off ▲ on (' + JSON.stringify(qs) + ')');
await page.click('#bpBody .shQsPop [data-mg="shqsx"].tplBtn'); await page.waitForTimeout(100);
ok(!(await page.$('#bpBody .shQsPop')) && (await qsChip()) === 'QUICK SUBS 1 OF 3', 'DONE: the pop-up shuts, the chip 1 OF 3');
ok((await page.$$eval('#bpBody .shTile .shTQ', e => e.map(x => x.textContent).join())) === 'QS1,QS1', 'the Team sheet: the man coming off and the man to come on, each tagged QS1');

// --- TACTICS (v313 INSTRUCTIONS: the canvas's I2 and I3) ------------------------------------------------------------------------
await tabTo('Tactics');
ok(await tabOn() === 'Tactics' && !(await page.$('#bpBody .shCh[data-tab]')), 'the TACTICS tab (v315: no INSTRUCTIONS chip to it, the tab says TACTICS)');
const insSeen = () => page.evaluate(() => { const q = s => document.querySelector('#bpBody .shI ' + s), f = q('.shPf').getBoundingClientRect(), sh = q('.shSheet').getBoundingClientRect();
  return { ph: q('.shPf').dataset.shlines, side: sh.left < f.left + f.width / 2 ? 'left' : 'right', rows: [...document.querySelectorAll('#bpBody .shI .shTi')].map(r => r.dataset.tirow || 'off'),
    off: [...document.querySelectorAll('#bpBody .shI .shTi.off em')].map(e => e.textContent), offBtns: document.querySelectorAll('#bpBody .shI .shTi.off .shOpt:disabled').length,
    dots: document.querySelectorAll('#bpBody .shI .shDot').length, hot: document.querySelectorAll('#bpBody .shI .shDot.hot').length, tags: [...document.querySelectorAll('#bpBody .shI .shTg[data-shtag]')].map(e => e.textContent),
    dotC: document.querySelectorAll('#bpBody .shI .shDotC').length, seg: (q('.shShSeg .tplSegB.lit') || {}).textContent,
    // (v315) no count, no BACK TO USUAL, no note; the lines' rail in the card, under its rows
    gone: document.querySelectorAll('#bpBody .shI .shStrip, #bpBody .shI .shChg, #bpBody .shI .shReset, #bpBody .shI .shTipBox, #bpBody .shI .shUsual').length,
    rail: [...document.querySelectorAll('#bpBody .shI .shRail .shRlTg')].map(e => e.textContent + (e.classList.contains('y') ? '*' : '')),
    railSide: (r => r ? (r.left + r.width / 2 < f.left + f.width / 2 ? 'left' : 'right') : '')(q('.shRail') && q('.shRail').getBoundingClientRect()), railIn: !!q('.shSheet .shRail'),
    planSide: (r => r ? (r.left + r.width / 2 < f.left + f.width / 2 ? 'left' : 'right') : '')(q('.shPlan') && q('.shPlan').getBoundingClientRect()), planUnder: !!q('.shPlan') && q('.shPlan').getBoundingClientRect().top >= f.bottom - 1 }; });
let iv = await insSeen();
ok(iv.ph === 'atk' && iv.side === 'left' && iv.seg === 'WITH BALL' && iv.rows.join() === 'off,off,wmmove,dover,dp' && iv.dots === 9 && iv.tags.join() === 'BACK LINE UP TO 60 m ⇆',
  'INSTRUCTIONS, WITH THE BALL: the nine as dots on the pitch, the sheet on the left over our half, its rows WINGER RUNS, WINGER WIDTH, WIDE MIDS, DEF OVERLAP and BACK LINE UP TO, the line on the pitch (' + JSON.stringify(iv) + ')');
ok(iv.off.length === 2 && iv.off.every(x => x === 'NO WINGERS IN A 3-3-2') && iv.offBtns === 6, 'no wingers in 3-3-2: the two winger rows greyed, NO WINGERS IN A 3-3-2, their choices shut');
ok(!iv.gone && iv.railIn && iv.railSide === 'left' && iv.rail.join() === 'BACK LINE UP TO 60 m ⇆' && iv.planUnder && iv.planSide === 'right', 'no N CHANGED, BACK TO USUAL or note on it (v315); the lines\' rail in the card under its rows, BACK LINE UP TO on it; the plan\'s chips under the pitch on the right (' + JSON.stringify(iv) + ')');
await K(`(()=>{ const d=CAREER.data; d.style=setStyle('G','neutral'); d.ti=tiDefault(d.style); mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
iv = await insSeen();
ok(!iv.dotC, 'as the style has them: no dots');
// (v315) the side flipped: the sheet slides across, eased, and ends on the other side
const sl0 = await page.$eval('#bpBody .shI .shSheet', e => e.getBoundingClientRect().left);
await page.click('#bpBody .shI .shShSeg [data-ctphase="def"]'); await page.waitForTimeout(60);
const sl1 = await page.$eval('#bpBody .shI .shSheet', e => ({ left: e.getBoundingClientRect().left, tr: getComputedStyle(e).transitionProperty, ms: getComputedStyle(e).transitionDuration }));
await page.waitForTimeout(600);
iv = await insSeen();
const sl2 = await page.$eval('#bpBody .shI .shSheet', e => ({ left: e.getBoundingClientRect().left, tf: getComputedStyle(e).transform }));
ok(sl1.left < sl0 + 100 && /transform/.test(sl1.tr) && sl1.ms === '0.45s' && sl2.left > sl0 + 300 && sl2.tf === 'none',
  'WITHOUT tapped: the sheet slides from the left to the right in 0.45 s, eased (' + Math.round(sl0) + ' -> ' + Math.round(sl1.left) + ' after 60 ms -> ' + Math.round(sl2.left) + ' px) (v315)');
ok(iv.ph === 'def' && iv.side === 'right' && iv.seg === 'WITHOUT' && iv.rows.join() === 'dline,dtk,mtk,aline,fsprint' && iv.tags.join() === 'DEF 32 m ⇆,ENGAGE 54 m ⇆' && iv.railIn && iv.railSide === 'right' && iv.rail.join() === 'DEF 32 m ⇆,ENGAGE 54 m ⇆' && iv.planSide === 'left',
  'WITHOUT: the sheet on the right over their half, five rows (v315: no ENGAGE WITH -- it comes with the style), the DEF and ENGAGE lines on the pitch and on the card\'s rail; the plan\'s chips under the pitch, now on the left (' + JSON.stringify(iv) + ')');
{ const fo = await page.$$eval('#bpBody .shI [data-cti="aline"]', e => e.map(x => x.textContent).join());
  const eng = await K(`[tiDefault('counter').eng, tiDefault('neutral').eng, tiClean({eng:'mid'},'neutral').eng, tiClean({aline:'conserve'},'neutral').aline]`);
  ok(fo === 'DEFEND THE LINE,PRESS UP' && String(eng) === 'mid,fwd,fwd,line', 'FORWARDS: DEFEND THE LINE or PRESS UP (v315: no CONSERVE, a kept one DEFEND THE LINE); ENGAGE WITH the style\'s -- a COUNTER-ATTACK\'s midfield, the rest\'s forwards, a kept one dropped (' + fo + '; ' + eng + ')'); }
await page.click('#bpBody .shI [data-cti="dline"][data-v="trap"]'); await page.waitForTimeout(150);
iv = await insSeen();
const trap = await page.evaluate(() => ({ on: [...document.querySelectorAll('#bpBody .shI .shTi[data-tirow="dline"] .shOpt.on')].map(e => e.textContent).join(), row: document.querySelector('#bpBody .shI .shTi[data-tirow="dline"]').classList.contains('on'),
  gh: document.querySelectorAll('#bpBody .shI .shGh').length, yl: document.querySelectorAll('#bpBody .shI .shDraw line.yl').length, ar: document.querySelectorAll('#bpBody .shI .shDraw line.ar').length,
  tags: [...document.querySelectorAll('#bpBody .shI .shTg:not([data-shtag])')].map(e => e.textContent).join(), usual: (document.querySelector('#bpBody .shI .shUsual') || {}).textContent }));
ok(await K(`CAREER.data.ti.dline`) === 'trap' && trap.on === 'OFFSIDE TRAP' && trap.row && iv.dotC === 1 && !trap.usual && !iv.gone,
  'OFFSIDE TRAP tapped: lit orange, the row lit with a dot (v315: no note or usual under the pitch, no count) (' + JSON.stringify({ iv, trap }) + ')');
ok(iv.hot === 3 && trap.gh === 3 && trap.ar === 3 && trap.yl === 1 && /OFFSIDE LINE/.test(trap.tags) && /OFFSIDE(,|$)/.test(trap.tags), 'drawn on the pitch: the back three lit, stepping up (arrows, where they end), the offside line and a runner caught OFFSIDE (' + JSON.stringify(trap) + ')');
// the lines, dragged on the pitch
const lineAt = (k, v) => K(`(()=>{ const el=document.querySelector('#bpBody .shI .shPf'), r=el.getBoundingClientRect(), [x,y]=shAt(CAREER.data.ti.${k}/PITCH_LEN,${v}); return {x:r.left+x/100*r.width, y:r.top+y/100*r.height}; })()`);
const pxPerM = await K(`document.querySelector('#bpBody .shI .shPf').getBoundingClientRect().width*(SH_FW0+(SH_FW1-SH_FW0)*.5)/100/PITCH_LEN`);
const loe0 = await K(`CAREER.data.ti.loe`);
{ const A = await lineAt('dl', .5); await page.mouse.move(A.x + 2, A.y); await page.mouse.down(); await page.mouse.move(A.x + 2 + 6 * pxPerM, A.y, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200); }
iv = await insSeen();
ok(await K(`CAREER.data.ti.dl`) === 38 && await K(`CAREER.data.ti.loe`) === loe0 && iv.tags[0] === 'DEF 38 m ⇆' && iv.rail.join() === 'DEF 38 m ⇆*,ENGAGE 54 m ⇆',
  'the DEF line dragged up 6 m on the pitch: 38 m, ENGAGE where it was; the rail with it, DEF lit (' + JSON.stringify(iv) + ')');
// (v315) THE RAIL: ENGAGE taken along it to 75 m -- under the sheet on the pitch above, its stretch shaded on the rail
{ const R = await page.$eval('#bpBody .shI .shRail .shRlP', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const T = await page.$eval('#bpBody .shI .shRail .shRlTg[data-shrail-k="loe"]', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const L = await K('PITCH_LEN'); await page.mouse.move(T.x, T.y); await page.mouse.down(); await page.mouse.move(T.x + (75 - loe0) / L * R.w, T.y, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(200);
  const rv = await page.evaluate(() => { const off = document.querySelector('#bpBody .shI .shRlOff'), sh = document.querySelector('#bpBody .shI .shSheet').getBoundingClientRect(), tg = document.querySelector('#bpBody .shI .shTg[data-shtag="loe"]').getBoundingClientRect();
    return { off: parseFloat(off.style.left), tagIn: tg.right <= sh.left + 1 }; });
  iv = await insSeen();
  ok(await K(`CAREER.data.ti.loe`) === 75 && await K(`CAREER.data.ti.dl`) === 38 && iv.rail.join() === 'DEF 38 m ⇆,ENGAGE 75 m ⇆*' && iv.tags.join() === 'DEF 38 m ⇆,ENGAGE 75 m ⇆' && rv.tagIn && rv.off > 40 && rv.off < 75 / L * 100,
    'ENGAGE taken along the rail to 75 m, under the sheet up on the pitch (its tag held at the sheet\'s edge), the rail shaded from ' + Math.round(rv.off) + '% where the sheet hides the pitch (v315) (' + JSON.stringify({ iv, rv }) + ')'); }
{ const R = await page.$eval('#bpBody .shI .shRail .shRlP', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }), L = await K('PITCH_LEN');
  await page.mouse.click(R.x + 60 / L * R.w, R.y + R.h / 2); await page.waitForTimeout(150);
  ok(await K(`CAREER.data.ti.loe`) === 60 && await K(`CAREER.data.ti.dl`) === 38, 'a tap on the rail at 60 m: the nearer line, ENGAGE, put there'); }
await page.click('#bpBody .shI .shShSeg [data-ctphase="atk"]'); await page.waitForTimeout(200);
await page.click('#bpBody .shI .shTi[data-tirow="dp"] .shOpt.st >> nth=1'); await page.waitForTimeout(120);
ok(await K(`CAREER.data.ti.dp`) === 61 && (await page.$eval('#bpBody .shI .shOptV', e => e.textContent)) === '61 m' && (await insSeen()).rail.join() === 'BACK LINE UP TO 61 m ⇆*', 'WITH BALL, BACK LINE UP TO +: 61 m, on the rail too');
{ const A = await lineAt('dp', .5); await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x + 9 * pxPerM, A.y, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200); }
iv = await insSeen();
ok(await K(`CAREER.data.ti.dp`) === 70 && iv.tags.join() === 'BACK LINE UP TO 70 m ⇆' && iv.rail.join() === 'BACK LINE UP TO 70 m ⇆*' && await K(`CAREER.data.ti.dl`) === 38,
  'its line dragged on the pitch to 70 m (the others put) (' + JSON.stringify(iv) + ')');
await page.click('#bpBody .shI .shShX'); await page.waitForTimeout(150);
ok(await tabOn() === 'Team sheet', '✕: back on the team sheet');
await tabTo('Tactics');
// wingers in the shape: their rows open
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-2-3'); paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
{ const w = await insSeen();
  ok(w.rows.join() === 'wmove,wwidth,off,dover,dp' && w.off.join() === 'NO WIDE MIDS IN A 3-2-3', 'a shape with wingers (3-2-3): the winger rows open, WIDE MIDS greyed (no wide midfielders in it) (' + JSON.stringify(w) + ')'); }
await page.click('#bpBody .shI [data-cti="wmove"][data-v="run"]'); await page.waitForTimeout(120);
{ const r = await page.evaluate(() => ({ hot: document.querySelectorAll('#bpBody .shI .shDot.hot').length, ar: document.querySelectorAll('#bpBody .shI .shDraw line.ar').length, them: document.querySelectorAll('#bpBody .shI .shThem').length }));
  ok(r.hot === 2 && r.ar === 2 && r.them === 4, 'WINGER RUNS: RUN IN BEHIND drawn -- the two wingers lit, running in behind their back four (' + JSON.stringify(r) + ')'); }

// --- THE FITNESS WARNING'S BUTTON --------------------------------------------------------------------------------------------------
const fw = await K(`/TO TEAM SHEET/.test(String(fitWarnShow))`);
ok(fw, 'the fitness warning\'s way back: TO TEAM SHEET');

process.exitCode = rep.finish();
await browser.close();
