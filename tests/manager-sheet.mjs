// FOOTBALL CLASSIC, GAMEPLAN AS A PITCH (v312; a team sheet v311). Gameplan's tabs are TEAM SHEET and INSTRUCTIONS. TEAM
// SHEET: THE NINE stand on their spots on a pitch seen from the touchline, our goal on the left, a tile each (his face,
// his rating there, his position coloured by how he fits it, his name, his fitness under them). Over the far stand: what
// a tap or a carry does, how many are under 85%, BEST 9. Under it the dock: BENCH or NOT TAKEN, its men a strip that
// scrolls sideways, and six chips -- SHAPE, WIDTH, STYLE (menus, opening up), SHOWING (with the ball or without),
// INSTRUCTIONS (the tab) and QUICK SUBS (the three, popped up). A man tapped: his card pops up, every stat showing. A man
// carried: the rest show the swap, and held over one his own place shows who'd take it; put down, the two change places.
// WITHOUT, two of the nine swapped change only where they defend. INSTRUCTIONS: rows ‹ value › in two columns, a dot on
// each changed from the style's usual, the winger rows shut without wingers, a row's note on the right, ALL BACK TO
// USUAL. On a copy the test can reach.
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

// --- THE NINE ON THE PITCH -------------------------------------------------------------------------------------------------------
const P = '#bpBody .shPf ';
const tileOf = k => '#bpBody .shTile[data-k="' + k + '"]';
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
const chips = () => page.$$eval('#bpBody .shChips .shCh', cs => cs.map(c => c.querySelector('.shChT i').textContent + ' ' + c.querySelector('.shChT b').textContent));
let ch = await chips();
ok(ch.join('|') === 'SHAPE 3-3-2|WIDTH BALANCED|STYLE BALANCED|SHOWING WITH BALL|INSTRUCTIONS AS USUAL|QUICK SUBS 0 OF 3', 'the dock\'s six chips (' + ch.join(', ') + ')');
const dock = await K(`(()=>{ const d=CAREER.data, l=d.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N);
  return { seg:[...document.querySelectorAll('#bpBody .shSeg2 [data-mg="shlist"]')].map(b=>b.textContent+(b.classList.contains('lit')?'*':'')).join('|'), want:'BENCH'+(nb-n8)+'*|NOT TAKEN'+(L.length-nb),
    ks:[...document.querySelectorAll('#bpBody .shDockL .shTile.bn')].map(e=>+e.dataset.k).join(), wk:Array.from({length:nb-n8},(_,i)=>n8+i).join() }; })()`);
ok(dock.seg === dock.want && dock.ks === dock.wk, 'the dock: BENCH (lit) and NOT TAKEN with their counts, the bench\'s men in it (' + JSON.stringify(dock) + ')');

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
ok(c2 && c2.name === want2.name && c2.rate === want2.rate && c2.at === want2.at && c2.fit === want2.fit && c2.ticks === '85%,65%' && /fresh|85%|65%|injured/i.test(c2.fitW) && !c2.form && lit0 === 0,
  'a man tapped: his card pops up over the pitch -- his name, his rating where he plays (' + (c2 && c2.rate + ' ' + c2.at) + '), FITNESS up top, big (' + (c2 && c2.fit + ', "' + c2.fitW + '"') + '), marked at 85% and 65%; no form or mood; nobody picked behind it');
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
ok(pick.lifted.join() === '2' && pick.ghost && !pick.card && pick.at === 13 && pick.tip === 'PUT HIM ON A MAN: THEY SWAP' && pick.go,
  'a man carried: he lifts, a copy follows the finger, every other man (eight of the nine, the five on the bench) the swap, the tip PUT HIM ON A MAN (' + JSON.stringify(pick) + ')');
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
await page.click('#bpBody .shCh[data-ctphase="def"]'); await page.waitForTimeout(500);
ch = await chips();
ok(ch[3] === 'SHOWING WITHOUT' && await K(`tacPhase`) === 'def', 'SHOWING tapped: WITHOUT, the nine where they defend (' + ch[3] + ')');
before = await lu();
const kd = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return [L.indexOf(d.lineup.def[0]), L.indexOf(d.lineup.def[2])]; })()`);
await carry(kd[0], kd[1]);
after = await lu();
ok(after.atk.join() === before.atk.join() && after.def[0] === before.def[2] && after.def[2] === before.def[0], 'two of the nine WITHOUT: only their spots without the ball change');
await page.click('#bpBody .shCh[data-ctphase="atk"]'); await page.waitForTimeout(500);
ok((await chips())[3] === 'SHOWING WITH BALL', 'tapped again: WITH BALL');

// --- SHAPE, WIDTH AND STYLE: MENUS OPENING UP ------------------------------------------------------------------------------------------
await page.click('#bpBody [data-tdrop="form"]'); await page.waitForTimeout(120);
const fm = await page.evaluate(() => { const m = document.querySelector('#bpBody .shChW .tbMenu'), c = document.querySelector('#bpBody [data-tdrop="form"]'); return m ? { n: m.querySelectorAll('.formBtn').length, up: m.getBoundingClientRect().bottom <= c.getBoundingClientRect().top + 1, on: c.classList.contains('on') } : null; });
ok(fm && fm.n === 16 && fm.up && fm.on, 'SHAPE tapped: the menu of all sixteen, opening up over the pitch (' + JSON.stringify(fm) + ')');
await page.click('#bpBody .shChW .tbMenu .formBtn[data-cform="4-2-2"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.formation`) === '4-2-2' && (await nine()).length === 9 && (await chips())[0] === 'SHAPE 4-2-2', 'a shape from it: 4-2-2, still nine on the pitch');
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-3-2'); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody [data-tdrop="width"]'); await page.waitForTimeout(100);
await page.click('#bpBody .shChW .tbMenu [data-cwidth="1.18"]'); await page.waitForTimeout(150);
ok(await K(`CAREER.data.width.atk`) === 1.18 && (await chips())[1] === 'WIDTH WIDE', 'WIDTH: WIDE from its menu');
await K(`(()=>{ CAREER.data.width.atk=1; mgSave(CAREER.data); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody [data-tdrop="style"]'); await page.waitForTimeout(100);
await page.click('#bpBody .shChW .tbMenu [data-cstyle="gegen"]'); await page.waitForTimeout(150);
const sty = await K(`({s:styleKey(CAREER.data.style), dline:CAREER.data.ti.dline, want:tiDefault('gegen').dline})`);
ch = await chips();
ok(sty.s === 'gegen' && sty.dline === sty.want && ch[2] === 'STYLE GEGENPRESS' && ch[4] === 'INSTRUCTIONS AS USUAL', 'STYLE: GEGENPRESS from its menu, its instructions with it, so still AS USUAL (' + JSON.stringify(sty) + ', ' + ch[2] + ')');

// --- BENCH | NOT TAKEN -------------------------------------------------------------------------------------------------------------
await page.click('#bpBody .shSeg2 [data-v="rest"]'); await page.waitForTimeout(120);
const rest = await K(`(()=>{ const d=CAREER.data, l=d.lineup, nb=Math.min(selList(l).length,1+l.atk.length+BENCH_N); return { rows:[...document.querySelectorAll('#bpBody .shDockL .shTile')].map(e=>+e.dataset.k), want:selList(l).length-nb, nb }; })()`);
ok(rest.rows.length === rest.want && rest.rows.every(k => k >= rest.nb), 'NOT TAKEN: the men not taken in the dock (' + JSON.stringify(rest) + ')');
await page.click('#bpBody .shSeg2 [data-v="bench"]'); await page.waitForTimeout(100);

// --- QUICK SUBS: THE CHIP, THE THREE, AN EMPTY ONE ----------------------------------------------------------------------------------
await page.click('#bpBody .shCh[data-mg="shqs"]'); await page.waitForTimeout(120);
const qp0 = await page.evaluate(() => ({ pop: !!document.querySelector('#bpBody .shQsPop'), empty: document.querySelectorAll('#bpBody .shQsPop .shQs.empty').length, head: document.querySelector('#bpBody .shQsPop .gpPopHd b').textContent }));
ok(qp0.pop && qp0.empty === 3 && qp0.head === '0 OF 3', 'QUICK SUBS tapped: the three pop up, each + ADD (' + JSON.stringify(qp0) + ')');
await page.click('#bpBody .shQs.empty >> nth=1'); await page.waitForTimeout(120);
const qp = await K(`({m:MGUI.qpMode, at:MGUI.qpAt, pop:!!document.querySelector('#bpBody .shQsPop'), tip:document.querySelector('#bpBody .shTip').textContent,
  gk:document.querySelector('#bpBody .shTile[data-k="0"]').classList.contains('qpNo'), can:document.querySelectorAll('#bpBody .shTile.qpCan').length, stop:(document.querySelector('#bpBody .shCh[data-mg="qpmode"] b')||{}).textContent,
  want:(()=>{ const d=CAREER.data, l=d.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N); return n8-1+L.slice(n8,nb).filter(ri=>d.roster[ri].role!=='GK').length; })()})`);
ok(qp.m && qp.at === 0 && !qp.pop && qp.tip === 'ONE OF THE NINE, ONE OFF THE BENCH' && qp.gk && qp.can === qp.want && qp.stop === '✕ STOP',
  '+ ADD: planning the first, the pop-up out of the way, the keepers not to be picked (the rest ringed), the chip ✕ STOP (' + JSON.stringify(qp) + ')');
const kOn = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); for(let k=9;k<14;k++) if(d.roster[L[k]]&&d.roster[L[k]].role!=='GK') return k; return 9; })()`);
await page.click(tileOf(8)); await page.waitForTimeout(100);
ok(await page.$eval('#bpBody .shTip', e => e.textContent) === 'NOW THE OTHER MAN', 'one of the nine tapped: NOW THE OTHER MAN');
await page.click(tileOf(kOn)); await page.waitForTimeout(150);
const qs = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return { q:(d.qsubs||[]).map(x=>x.off+'>'+x.on), want:d.roster[L[8]].id+'>'+d.roster[L[${kOn}]].id, pop:!!document.querySelector('#bpBody .shQsPop'),
  tiles:[...document.querySelectorAll('#bpBody .shQsPop .shQs[data-qk]')].map(e=>e.textContent), qs:[...document.querySelectorAll('#bpBody .shTile .shTQ')].map(e=>e.textContent).join() }; })()`);
ok(qs.q.length === 1 && qs.q[0] === qs.want && qs.pop && qs.tiles.length === 1 && /▼.*▲/.test(qs.tiles[0]) && qs.qs === 'QS1,QS1', 'then a man off the bench: the quick sub planned, the three back up with its tile ▼ off ▲ on, both men tagged QS1 (' + JSON.stringify(qs) + ')');
await page.click('#bpBody .shQsPop [data-mg="shqsx"].tplBtn'); await page.waitForTimeout(100);
ok(!(await page.$('#bpBody .shQsPop')) && (await chips())[5] === 'QUICK SUBS 1 OF 3', 'DONE: the pop-up shuts, the chip 1 OF 3');

// --- INSTRUCTIONS ------------------------------------------------------------------------------------------------------------------
await page.click('#bpBody .shCh[data-tab="Instructions"]'); await page.waitForTimeout(150);
ok(await page.$eval('#bpTabs .bpTab.on', e => e.textContent) === 'Instructions', 'the INSTRUCTIONS chip: the Instructions tab');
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
await page.click('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150);
ok((await chips())[4] === 'INSTRUCTIONS 3 CHANGED', 'back on the pitch, the INSTRUCTIONS chip counts them: 3 CHANGED');
await page.click('#bpBody .shCh[data-tab="Instructions"]'); await page.waitForTimeout(150);
await page.click('#bpBody .shReset'); await page.waitForTimeout(150);
const back = await K(`(()=>{ const d=CAREER.data, u=tiDefault(d.style); return TI_KEYS.every(k=>(d.ti[k]||TI_OPTS[k].dflt)===(u[k]||TI_OPTS[k].dflt))&&d.ti.dp===60; })()`);
ok(back && (await page.$$('#bpBody .shDotC')).length === 0, 'ALL BACK TO USUAL: every instruction the style\'s usual (the back line\'s top 60 m again), no dots');
// wingers in the shape: their rows open
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-2-3'); paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
{ const w = await page.evaluate(() => ({ off: [...document.querySelectorAll('#bpBody .shTi.off .shTiV')].map(e => e.textContent).join(','), open: ['wmove', 'wwidth'].every(k => !!document.querySelector('#bpBody .shTi[data-tirow="' + k + '"]:not(.off)')), note: (document.querySelector('#bpBody .shTiNone') || {}).textContent || '' }));
  ok(w.open && w.off === 'NO WIDE MIDS' && /wide mids/.test(w.note), 'a shape with wingers (3-2-3): the winger rows open, WIDE MIDS shut (no wide midfielders in it) (' + JSON.stringify(w) + ')'); }

// --- THE FITNESS WARNING'S BUTTON --------------------------------------------------------------------------------------------------
const fw = await K(`/TO TEAM SHEET/.test(String(fitWarnShow))`);
ok(fw, 'the fitness warning\'s way back: TO TEAM SHEET');

process.exitCode = rep.finish();
await browser.close();
