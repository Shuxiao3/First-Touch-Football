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
ok(tabs.join('|') === 'Team sheet*|Tactics|Scouting', 'Gameplan\'s tabs: TEAM SHEET (open), TACTICS (v315; INSTRUCTIONS before) and SCOUTING (v399) (' + tabs.join(', ') + ')');

// --- THE NINE ON THE PITCH -------------------------------------------------------------------------------------------------------
const P = '#bpBody .shPf ';
const tileOf = k => '#bpBody .shTile[data-k="' + k + '"]';
const tabTo = async t => { if(!(await page.$(`#bpTabs .bpTab.on[data-tab="${t}"]`))){ await page.click(`#bpTabs .bpTab[data-tab="${t}"]`); await page.waitForTimeout(150); } };
const tabOn = () => page.$eval('#bpTabs .bpTab.on', e => e.textContent);
const chip = async sel => { await tabTo('Tactics'); await page.click(sel); };   // (v315: the plan's chips under TACTICS' pitch; v313-v314 the Team sheet dock's PLAN)
const qsChip = () => page.evaluate(() => { const c = document.querySelector('#bpBody .shDock .shDkQs .shCh'); return c ? c.querySelector('.shChT i').textContent + ' ' + c.querySelector('.shChT b').textContent : null; });   // (v316) QUICK SUBS at the Team sheet strip's end
const nine = () => page.$$eval('#bpBody .shPf .shTile.pc', ts => ts.map(t => { const r = t.getBoundingClientRect(), q = s => (t.querySelector(s) || {}).textContent;
  return { k: +t.dataset.k, ri: +t.dataset.ri, o: q('.shTO'), pos: q('.shTP'), nm: q('.shTN'), face: !!t.querySelector('.shMan img.shBody'), bar: (t.querySelector('.shCond i') || { style: {} }).style.width,
    x: r.left + r.width / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
let N = await nine();
const want = await K(`(()=>{ const d=CAREER.data, S=sheetSpots(d,'atk'), L=selList(d.lineup); return [...S].map(([ri,sp])=>{ const p=d.roster[ri]; return {k:L.indexOf(ri), role:sp.role, bar:Math.round(condOf(p)*100)+'%',
  o:String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))), pos:natPos(p), nm:surname(p.name)}; }); })()`);
const tw = k => N.find(t => t.k === k);
ok(N.length === 9 && want.every(w => { const t = tw(w.k); return t && t.o === w.o && t.pos === w.pos && t.nm === w.nm && t.bar === w.bar && t.face; }),
  'THE NINE on the pitch, a tile each (v341: all of him standing, v313-v340 his face): his rating at his spot, his position, his name, his fitness under them (' + N.map(t => t.o + ' ' + t.pos + ' ' + t.nm).join(', ') + ')');
{ const xs = role => want.filter(w => w.role === role).map(w => tw(w.k).x), avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  const gk = xs('GK'), df = xs('DEF'), md = xs('MID'), at = xs('ATT');
  ok(gk.length === 1 && gk[0] < Math.min(...df) && avg(df) < avg(md) && avg(md) < avg(at), 'seen from the touchline, our goal on the left: the keeper nearest it, then the back, the middle and the front (' + [gk[0], avg(df), avg(md), avg(at)].map(Math.round).join(' < ') + ')'); }
// (v341) the strip's two badges sit in the pitch's top corners: no man's head under one (v311-v340 the strip a band over the far stand, the men below it)
const lay = await page.evaluate(() => { const f = document.querySelector('#bpBody .shPf').getBoundingClientRect(), B = [...document.querySelectorAll('#bpBody .shStrip > *')].map(e => e.getBoundingClientRect()), T = [...document.querySelectorAll('#bpBody .shPf .shTile.pc')].map(e => e.getBoundingClientRect()),
    M = [...document.querySelectorAll('#bpBody .shPf .shTile.pc .shMan')].map(e => e.getBoundingClientRect()), hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
  let over = 0, out = 0, badge = 0; for(let i = 0; i < T.length; i++){ const a = T[i]; out = Math.max(out, f.left - a.left, a.right - f.right, f.top - a.top, a.bottom - f.bottom);
    for(let j = i + 1; j < T.length; j++) if(hit(a, T[j])) over++; }
  for(const m of M) for(const b of B) if(hit({ left: m.left + 4, right: m.right - 4, top: m.top, bottom: m.bottom }, b)) badge++;
  return { over, out: Math.round(out), badge, n: M.length }; });
ok(!lay.over && lay.out <= 0 && !lay.badge && lay.n === 9, 'no man on another, none off the pitch, none under the strip\'s badges (' + JSON.stringify(lay) + ')');
// (v342) the men a size smaller, five thirds of the art's size (30 by 46.7; v341 twice it), on the pitch and on the bench; and
// the bench on its stadium's floor, lv1 to lv5 as the stadium goes up: mud under their boots at 1 and 2, a seat behind each at 5
const lv0 = await K(`stadOf(CAREER.data).lvl`), bl = [];
for (const lv of [1, 2, 3, 4, 5]) { await K(`(()=>{ const d=CAREER.data; stadOf(d).lvl=${lv}; paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
  bl.push(await page.evaluate(() => { const b = document.querySelector('#bpBody .shDkBn'), m = b && b.querySelector('.shTile.bn .shMan'), pe = m && getComputedStyle(m, '::before');
    return { cls: b ? [...b.classList].filter(c => /^lv\d$/.test(c)).join() : '', art: b ? getComputedStyle(b).backgroundImage.split('gradient(').length > 10 : false, pe: pe ? pe.content : '', w: pe ? pe.width : '' }; })); }
await K(`(()=>{ const d=CAREER.data; stadOf(d).lvl=${lv0}; paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
const size = await page.evaluate(() => [...document.querySelectorAll('#bpBody .shPf .shTile.pc .shMan, #bpBody .shDkBn .shTile.bn .shMan')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }));
ok(bl.map(x => x.cls).join('|') === 'lv1|lv2|lv3|lv4|lv5' && bl.every(x => x.art), 'the bench\'s floor goes with the stadium: lv1 to lv5, each drawn (v342; v341 turf at every level) (' + bl.map(x => x.cls + (x.art ? '' : ' bare')).join(', ') + ')');
ok(bl[0].w === '32px' && bl[1].w === '32px' && bl[2].pe === 'none' && bl[3].pe === 'none' && bl[4].w === '36px', 'mud under their boots at the bleachers and the four stands, a seat behind each man at the grand stadium, nothing of his own at 3 and 4 (' + bl.map(x => x.pe === 'none' ? '-' : x.w).join(', ') + ')');
ok(size.length >= 14 && size.every(s => s === '30x47'), 'every man on the pitch and the bench five thirds of the art\'s size: 30 by 47 (v342; v341 36 by 56) (' + [...new Set(size)].join(', ') + ')');
const strip = await page.evaluate(() => { const q = s => document.querySelector('#bpBody .shStrip ' + s); return { tip: q('.shTip').textContent, how: /^Tap a man for his card\. Drag him onto another man/.test(q('.shTip').dataset.tip || ''), under: q('.shUnder').textContent, best: !!document.querySelector('#bpBody .shSdHd [data-mg="best8"]'),
  tired: document.querySelectorAll('#bpBody .shPf .shTile.pc.tired').length }; });
ok(strip.tip === '?' && strip.how && strip.under === '2 UNDER 85%' && strip.tired === 2 && strip.best, 'over the far stand: a ? that says how the sheet works when held or tapped (v322; it said TAP FOR HIS CARD · DRAG TO SWAP), "2 UNDER 85%" (those two ringed); BEST 9 up in the SQUAD panel\'s head (v322) (' + JSON.stringify(strip) + ')');
const chips = async () => { await tabTo('Tactics'); return page.$$eval('#bpBody .shPlan .shChips .shCh', cs => cs.map(c => c.querySelector('.shChT i').textContent + ' ' + c.querySelector('.shChT b').textContent)); };
let ch = await chips();
ok(ch.join('|') === 'SHAPE 3-3-2|WIDTH BALANCED|STYLE BALANCED', 'the plan\'s three chips, under TACTICS\' pitch (v316: QUICK SUBS gone to the Team sheet; v315 four; the Team sheet dock\'s six v313-v314) (' + ch.join(', ') + ')');
await tabTo('Team sheet');
const dock = await K(`(()=>{ const d=CAREER.data, l=d.lineup, L=selList(l), n8=1+l.atk.length, nb=Math.min(L.length,n8+BENCH_N);
  return { seg:document.querySelectorAll('#bpBody .shSeg2, #bpBody .shSide .shCh').length, want:1, qs:(c=>c?c.dataset.mg+' '+c.textContent:'')(document.querySelector('#bpBody .shDock > .shDkQs:last-child .shCh')),
    lbl:[...document.querySelectorAll('#bpBody .shDockL .shDkLbl')].map(e=>e.textContent).join('|'), wl:'BENCH'+(nb-n8)+'|NOT TAKEN'+(L.length-nb),
    ks:[...document.querySelectorAll('#bpBody .shDockL .shTile.bn')].map(e=>+e.dataset.k).join(), wk:Array.from({length:L.length-n8},(_,i)=>n8+i).join(),
    order:[...document.querySelectorAll('#bpBody .shDockL > *')].flatMap(e=>e.classList.contains('shDkNt')||e.classList.contains('shDkBn')?[...e.children]:[e]).map(e=>e.classList.contains('shDkLbl')?e.textContent.replace(/[0-9]/g,''):e.dataset.k).join(),
    // (v317) the men not taken: in a box of their own, two high, no face showing, half a bench man's height
    nt:(()=>{ const T=[...document.querySelectorAll('#bpBody .shDkNt > .shTile.bn.shNt')], B=document.querySelector('#bpBody .shDockL .shTile.bn:not(.shNt)'), bh=B.getBoundingClientRect().height, r=T.map(e=>e.getBoundingClientRect());
      return { n:T.length, want:L.length-nb, faces:T.filter(e=>getComputedStyle(e.querySelector('.shMan')).display!=='none').length, half:r.every(x=>x.height<=bh-12), rows:new Set(r.map(x=>Math.round(x.top))).size,
        cols:new Set(r.map(x=>Math.round(x.left))).size }; })() }; })()`);
ok(dock.seg === dock.want && dock.qs === 'shqs QUICK SUBS0 OF 3▲' && dock.lbl === dock.wl && dock.ks === dock.wk && /^BENCH,(\d+,)+NOT TAKEN,\d+/.test(dock.order)
  && dock.nt.n === dock.nt.want && !dock.nt.faces && dock.nt.half && dock.nt.rows === Math.ceil(dock.nt.n / 2) && dock.nt.cols === Math.min(2, dock.nt.n), 'the dock: the bench and the men not taken side by side in one strip, each labelled with its count (v313); v315 no SQUAD / PLAN switch; v316 the one chip QUICK SUBS 0 OF 3 at the strip\'s end; v317 the men not taken without faces, two high; v322 smaller than a bench man, the panel down the right; v341 the bench on turf, the men not taken two by two (' + JSON.stringify(dock) + ')');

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
const heldOver = () => { const t = document.querySelector('#bpBody .shTile.lifted'), g = document.querySelector('body > .shTile.pxGhost'), o = document.querySelector('#bpBody .shTile.dropOver'), c = document.querySelector('body > .shCmp');
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.top, r.bottom]; }, gm = g && mid(g), om = o && mid(o), cm = c && mid(c);
  return t ? { prev: t.classList.contains('shPrev'), tag: (t.querySelector('.shOnTag') || {}).textContent, nm: (t.querySelector('.shTN') || {}).textContent,
  ghost: !!g, over: [...document.querySelectorAll('#bpBody .shTile.dropOver')].map(e => +e.dataset.k).join(),
  centred: !!(gm && om) && Math.abs(gm[0] - om[0]) < 1.5 && Math.abs(gm[1] - om[1]) < 1.5, cmp: c ? c.textContent : '', cmpAbove: !!(cm && gm) && cm[3] <= gm[2] + 0.5 } : null; };
let before = await lu();
const pick = await carry(2, null, () => ({ lifted: [...document.querySelectorAll('#bpBody .shTile.lifted')].map(r => +r.dataset.k), at: document.querySelectorAll('#bpBody .shTile.at').length, card: !!document.querySelector('#bpBody .shPop'),
  ghost: !!document.querySelector('body > .shTile.pxGhost'), tip: document.querySelector('#bpBody .shTip').textContent, go: document.querySelector('#bpBody .shTip').classList.contains('go'),
  atOK: window.__K.ev(`(()=>{ const d=CAREER.data, L=selList(d.lineup), S=sheetSpots(d,'atk'), sp=S.get(L[2]); return [...document.querySelectorAll('#bpBody .shTile.at')].every(e=>{ const p=d.roster[L[+e.dataset.k]]; return e.querySelector('.shTO').textContent===String(ovrShownOf(p,ovrAt(p,sp.role,sp.pos))); }); })()`) }));
let after = await lu();
const atWant = await K(`(()=>{ const l=CAREER.data.lineup; return 8+selList(l).length-(1+l.atk.length); })()`);
ok(pick.lifted.join() === '2' && pick.ghost && !pick.card && pick.at === atWant && pick.tip === 'PUT HIM ON A MAN: THEY SWAP' && pick.go,
  'a man carried: he lifts, a copy follows the finger, every other man (eight of the nine, the bench and the men not taken) the swap, the tip PUT HIM ON A MAN (' + JSON.stringify(pick) + ', want ' + atWant + ')');
ok(pick.atOK, 'each of them his rating at the carried man\'s spot');
ok(JSON.stringify(after) === JSON.stringify(before) && !(await page.$('#bpBody .shTile.at')) && !(await page.$('#bpBody .shPop')) && (await page.$eval('#bpBody .shTip', e => e.textContent)) === '?',
  'let go off the men: nothing moves, the swap shown no more, no card; the ? again');
// a man off the bench carried: the nine show him at each of their spots; held over one, his tile shows that man, TO THE BENCH; put down, they change places
before = await lu();
const nm4 = await K(`surname(CAREER.data.roster[selList(CAREER.data.lineup)[4]].name)`);
const cmpWant = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup), off=d.roster[L[4]], on=d.roster[L[10]], sp=sheetSpots(d,'atk').get(L[4]);
  return '▼'+ovrShownOf(off,ovrAt(off,sp.role,sp.pos))+natPos(off)+surname(off.name)+'▲'+ovrShownOf(on,ovrAt(on,sp.role,sp.pos))+natPos(on)+surname(on.name); })()`);
const bc = await carry(10, 4, () => window.__K.ev(`(()=>{ const d=CAREER.data, L=selList(d.lineup), p=d.roster[L[10]], S=sheetSpots(d,'atk'), r=[...document.querySelectorAll('#bpBody .shPf .shTile.vs')];
  return r.length===9 && !document.querySelector('#bpBody .shPf .shTile.at') && r.every(e=>{ const q=d.roster[L[+e.dataset.k]], sp=S.get(L[+e.dataset.k]), v=ovrShownOf(p,ovrAt(p,sp.role,sp.pos)), o=ovrShownOf(q,ovrAt(q,sp.role,sp.pos)), c=e.querySelector('.shTV');
    return e.querySelector('.shTO').textContent===String(o) && c && c.textContent.slice(1)===String(v) && c.classList.contains(v>o?'up':v<o?'dn':'eq'); }); })()`), heldOver);
after = await lu();
ok(bc.seen, 'a man off the bench carried: each of the nine keeps his own rating on his plate, and by his head the carried man\'s at that spot, ▲ above his, ▼ under (v348; v311-v347 the carried man\'s alone)');
ok(bc.over && bc.over.centred && bc.over.cmp === cmpWant && bc.over.cmpAbove, 'held over one of the nine: the carried man centred on the finger (v348), and over him both ratings at that spot, the one going off and the one coming on ("' + (bc.over && bc.over.cmp) + '", centred ' + (bc.over && bc.over.centred) + ', above ' + (bc.over && bc.over.cmpAbove) + ')');
ok(bc.over && bc.over.prev && bc.over.over === '4' && bc.over.nm === nm4 && bc.over.tag === nm4.toUpperCase() + ' TO THE BENCH', 'held over one of the nine: that man lit, and the bench man\'s own tile shows him, "' + (bc.over && bc.over.tag) + '"');
ok(after.atk[3] === before.bench[1] && after.bench.includes(before.atk[3]) && !(await page.$('#bpBody .shTile.at')) && !(await page.$('#bpBody .shTile.vs')) && !(await page.$('body > .shCmp')) && !(await page.$('#bpBody .shPop')), 'put down on him: the man off the bench and the one of the nine change places, no card, the ratings box gone');
// two of the nine WITH BALL: everywhere
before = await lu();
const nm2 = await K(`surname(CAREER.data.roster[selList(CAREER.data.lineup)[2]].name)`);
const two = await carry(1, 2, null, heldOver);
after = await lu();
ok(two.over && two.over.prev && two.over.tag === nm2.toUpperCase() + ' ON HERE', 'one of the nine held over another: his place shows the other, "' + (two.over && two.over.tag) + '"');
const di = (l, id) => l.def.indexOf(id);
ok(after.atk[0] === before.atk[1] && after.atk[1] === before.atk[0] && di(after, before.atk[0]) === di(before, before.atk[1]) && di(after, before.atk[1]) === di(before, before.atk[0]), 'two of the nine WITH BALL: they change places with the ball and without it');
// WITHOUT: only where they defend
await chip('#bpBody .shPh [data-ctphase="def"]'); await page.waitForTimeout(500); await tabTo('Team sheet');
ok(await K(`tacPhase`) === 'def' && !(await page.$('#bpBody .shCh[data-ctphase]')), 'WITHOUT picked on TACTICS\' card (v315; the SHOWING chip v312-v314): the Team sheet shows the nine where they defend');
before = await lu();
const kd = await K(`(()=>{ const d=CAREER.data, L=selList(d.lineup); return [L.indexOf(d.lineup.def[0]), L.indexOf(d.lineup.def[2])]; })()`);
await carry(kd[0], kd[1]);
after = await lu();
ok(after.atk.join() === before.atk.join() && after.def[0] === before.def[2] && after.def[2] === before.def[0], 'two of the nine WITHOUT: only their spots without the ball change');
await chip('#bpBody .shPh [data-ctphase="atk"]'); await page.waitForTimeout(500);
ok(await K(`tacPhase`) === 'atk' && (await page.$eval('#bpBody .shPh .shPhB.on', e => e.textContent)) === 'WITH BALL', 'WITH BALL again');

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
  const op = await page.evaluate(() => ({ seg: (document.querySelector('#bpBody .shSeg2 .tplSegB.lit') || {}).dataset?.v, men: document.querySelectorAll('#bpBody .shDockL .shTile.bn').length, chips: !!document.querySelector('#bpBody .shDock .shChips') }));   // (v322: the plan's chips under the pitch on the Team sheet too, none in the squad's panel)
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
const insSeen = () => page.evaluate(() => { const q = s => document.querySelector('#bpBody .shI ' + s), f = q('.shPf').getBoundingClientRect(), sh = q('.shSheet').getBoundingClientRect(), bar = q('.shBar').getBoundingClientRect();
  return { ph: q('.shPf').dataset.shlines, side: sh.left >= f.right - 1 && sh.top <= f.top + 1 && sh.bottom >= bar.bottom - 1 ? 'right' : 'over', rows: [...document.querySelectorAll('#bpBody .shI .shTi')].map(r => r.dataset.tirow || 'off'),
    off: [...document.querySelectorAll('#bpBody .shI .shTi.off em')].map(e => e.textContent), offBtns: document.querySelectorAll('#bpBody .shI .shTi.off .shOpt:disabled').length,
    dots: document.querySelectorAll('#bpBody .shI .shDot').length, hot: document.querySelectorAll('#bpBody .shI .shDot.hot').length, tags: [...document.querySelectorAll('#bpBody .shI .shTg[data-shtag]')].map(e => e.textContent + (e.querySelector('svg.shTgI') ? ' ⇆' : '')),   /* (v341: the two arrows drawn, ' ⇆' typed before) */
    dotC: document.querySelectorAll('#bpBody .shI .shDotC').length, seg: (document.querySelector('#bpBody .shI .shBar .shPh .shPhB.on') || {}).textContent, phTag: (q('.shShPh') || {}).textContent,
    // (v315) no count, no BACK TO USUAL; (v322) no ✕, no rail, no strip over the pitch; what the row tapped does in a note at the panel's foot
    gone: document.querySelectorAll('#bpBody .shI .shStrip, #bpBody .shI .shChg, #bpBody .shI .shReset, #bpBody .shI .shTipBox, #bpBody .shI .shUsual, #bpBody .shI .shRail, #bpBody .shI .shShX, #bpBody .shI .shOptV').length,
    note: (q('.shSheet .shNote') || {}).textContent || '', planUnder: !!q('.shBar .shPlan') && bar.top >= f.bottom - 1 && bar.right <= sh.left + 1 }; });
let iv = await insSeen();
ok(iv.ph === 'atk' && iv.side === 'right' && iv.seg === 'WITH BALL' && iv.phTag === 'WITH THE BALL' && iv.rows.join() === 'off,off,wmmove,dover,trA' && iv.dots === 9 && iv.tags.join() === 'DEF HEIGHT ⇆',
  'INSTRUCTIONS, WITH THE BALL (v322): the nine as dots on the whole pitch, the rows down the right (WITH THE BALL at their head): WINGER RUNS, WINGER WIDTH, WIDE MIDS, DEF OVERLAP and TRANSITION, the back line\'s top a line on the pitch, DEF HEIGHT (no BACK LINE UP TO row) (' + JSON.stringify(iv) + ')');
ok(iv.off.length === 2 && iv.off.every(x => x === 'NO WINGERS IN A 3-3-2') && iv.offBtns === 6, 'no wingers in 3-3-2: the two winger rows shut, NO WINGERS IN A 3-3-2, their choices shut');
ok(!iv.gone && iv.planUnder && !iv.note, 'no N CHANGED, BACK TO USUAL, ✕ or rail (v322), no note (v322: what a choice does, a tip while it\'s held); WITH BALL / WITHOUT and the plan\'s chips under the pitch (' + JSON.stringify(iv) + ')');
await K(`(()=>{ const d=CAREER.data; d.style=setStyle('G','neutral'); d.ti=tiDefault(d.style); mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
iv = await insSeen();
ok(!iv.dotC, 'as the style has them: no dots');
// (v322) the side flipped: the panel stays where it is (v315-v321 the sheet slid across to the other half)
const sl0 = await page.$eval('#bpBody .shI .shSheet', e => e.getBoundingClientRect().left);
await page.click('#bpBody .shI .shPh [data-ctphase="def"]'); await page.waitForTimeout(300);
iv = await insSeen();
const sl2 = await page.$eval('#bpBody .shI .shSheet', e => e.getBoundingClientRect().left);
ok(Math.abs(sl2 - sl0) < 1, 'WITHOUT tapped: the instructions stay down the right (v322; v315-v321 the sheet slid across) (' + Math.round(sl0) + ' -> ' + Math.round(sl2) + ' px)');
ok(iv.ph === 'def' && iv.side === 'right' && iv.seg === 'WITHOUT' && iv.phTag === 'WITHOUT THE BALL' && iv.rows.join() === 'dline,dtk,mtk,aline,fsprint,trD' && iv.tags.join() === 'BACK LINE ⇆,ENGAGE ⇆' && await K(`[CAREER.data.ti.dl,CAREER.data.ti.loe].join()`) === '32,54' && iv.planUnder,
  'WITHOUT: six rows, TRANSITION last (v322; v315-v321 five: no ENGAGE WITH -- it comes with the style), the BACK LINE and ENGAGE lines on the pitch (v322: their names alone; DEF and ENGAGE with the metres before), the plan\'s chips still under the pitch (' + JSON.stringify(iv) + ')');
{ const fo = await page.$$eval('#bpBody .shI [data-cti="aline"]', e => e.map(x => x.textContent).join());
  const eng = await K(`[tiDefault('counter').eng, tiDefault('neutral').eng, tiClean({eng:'mid'},'neutral').eng, tiClean({aline:'conserve'},'neutral').aline]`);
  ok(fo === 'DEFEND THE LINE,PRESS UP' && String(eng) === 'mid,fwd,fwd,line', 'FORWARDS: DEFEND THE LINE or PRESS UP (v315: no CONSERVE, a kept one DEFEND THE LINE); ENGAGE WITH the style\'s -- a COUNTER-ATTACK\'s midfield, the rest\'s forwards, a kept one dropped (' + fo + '; ' + eng + ')'); }
await page.click('#bpBody .shI [data-cti="dline"][data-v="trap"]'); await page.waitForTimeout(150);
iv = await insSeen();
const trap = await page.evaluate(() => ({ on: [...document.querySelectorAll('#bpBody .shI .shTi[data-tirow="dline"] .shOpt.on')].map(e => e.textContent).join(), row: document.querySelector('#bpBody .shI .shTi[data-tirow="dline"]').classList.contains('on'),
  gh: document.querySelectorAll('#bpBody .shI .shGh').length, yl: document.querySelectorAll('#bpBody .shI .shDraw line.yl').length, ar: document.querySelectorAll('#bpBody .shI .shDraw line.ar').length,
  tags: [...document.querySelectorAll('#bpBody .shI .shTg:not([data-shtag])')].map(e => e.textContent).join(),
  out: (() => { const f = document.querySelector('#bpBody .shI .shPf').getBoundingClientRect(); return [...document.querySelectorAll('#bpBody .shI .shTg')].filter(e => { const r = e.getBoundingClientRect(); return r.top < f.top - .5 || r.bottom > f.bottom + .5 || r.left < f.left - .5 || r.right > f.right + .5; }).map(e => e.textContent); })(), usual: (document.querySelector('#bpBody .shI .shUsual') || {}).textContent,
  tip: [...document.querySelectorAll('#bpBody .shI .shTi[data-tirow="dline"] .shOpt')].map(e => [e.dataset.tiph, (e.dataset.tip || '').length]) }));
ok(await K(`CAREER.data.ti.dline`) === 'trap' && trap.on === 'OFFSIDE TRAP' && trap.row && iv.dotC === 1 && !trap.usual && !iv.gone && !iv.note && trap.tip.every(([h, n], i) => h === ['HOLD THE LINE', 'OFFSIDE TRAP', 'FOLLOW RUNNERS', 'PRESS UP'][i] && n > 30),
  'OFFSIDE TRAP tapped: lit orange, the row lit with a dot; what each choice does its tip, held (v322; no note at the panel\'s foot) (' + JSON.stringify({ iv, trap }) + ')');
ok(iv.hot === 3 && trap.gh === 3 && trap.ar === 3 && trap.yl === 1 && /OFFSIDE LINE/.test(trap.tags) && /OFFSIDE(,|$)/.test(trap.tags) && !trap.out.length, 'drawn on the pitch: the back three lit, stepping up (arrows, where they end), the offside line and a runner caught OFFSIDE, every tag inside the pitch (v341: OFFSIDE LINE under the far touchline, the pitch taller) (' + JSON.stringify(trap) + ')');
// the lines, dragged on the pitch (v322: the only way -- the rail's gone); a line's tag says how far up it is while it's held
const lineAt = (k, v) => K(`(()=>{ const el=document.querySelector('#bpBody .shI .shPf'), r=el.getBoundingClientRect(), [x,y]=shAt(CAREER.data.ti.${k}/PITCH_LEN,${v}); return {x:r.left+x/100*r.width, y:r.top+y/100*r.height}; })()`);
const pxPerM = await K(`document.querySelector('#bpBody .shI .shPf').getBoundingClientRect().width*(SH_FW0+(SH_FW1-SH_FW0)*.5)/100/PITCH_LEN`);
const drag = async (k, dm) => { const A = await lineAt(k, .5); await page.mouse.move(A.x + 2, A.y); await page.mouse.down(); await page.mouse.move(A.x + 2 + dm * pxPerM, A.y, { steps: 5 });
  const held = await insSeen(); await page.mouse.up(); await page.waitForTimeout(200); return held; };
const loe0 = await K(`CAREER.data.ti.loe`);
{ const held = await drag('dl', 6); iv = await insSeen();
  ok(await K(`CAREER.data.ti.dl`) === 38 && await K(`CAREER.data.ti.loe`) === loe0 && held.tags.join() === 'BACK LINE 38 m ⇆,ENGAGE ⇆' && iv.tags.join() === 'BACK LINE ⇆,ENGAGE ⇆',
    'the BACK LINE dragged up 6 m on the pitch: 38 m, ENGAGE where it was; its tag BACK LINE 38 m while it\'s held, BACK LINE once let go (' + held.tags.join() + ' / ' + iv.tags.join() + ')'); }
{ await drag('loe', 75 - loe0);
  ok(await K(`CAREER.data.ti.loe`) === 75 && await K(`CAREER.data.ti.dl`) === 38, 'ENGAGE dragged on the pitch to 75 m (v322: anywhere on it, nothing over the pitch; v315-v321 under the sheet by the rail)'); }
{ await drag('loe', 30 - 75);
  ok(await K(`CAREER.data.ti.loe`) === 53 && await K(`CAREER.data.ti.dl`) === 38, 'ENGAGE dragged back into the back line: it stops 15 m in front of it, at 53 m (v322; 14 m before)'); }
await page.click('#bpBody .shI .shPh [data-ctphase="atk"]'); await page.waitForTimeout(200);
{ const held = await drag('dp', 10); iv = await insSeen();
  ok(await K(`CAREER.data.ti.dp`) === 70 && held.tags.join() === 'DEF HEIGHT 70 m ⇆' && iv.tags.join() === 'DEF HEIGHT ⇆' && await K(`CAREER.data.ti.dl`) === 38,
    'WITH BALL, the back line\'s top dragged on the pitch to 70 m (v322: DEF HEIGHT, the metres while it\'s held; no BACK LINE UP TO − and + any more), the others put (' + held.tags.join() + ')'); }
await tabTo('Tactics');
// wingers in the shape: their rows open
await K(`(()=>{ setCareerForm(CAREER.data,'atk','3-2-3'); paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
{ const w = await insSeen();
  ok(w.rows.join() === 'wmove,wwidth,off,dover,trA' && w.off.join() === 'NO WIDE MIDS IN A 3-2-3', 'a shape with wingers (3-2-3): the winger rows open, WIDE MIDS greyed (no wide midfielders in it) (' + JSON.stringify(w) + ')'); }
await page.click('#bpBody .shI [data-cti="wmove"][data-v="run"]'); await page.waitForTimeout(120);
{ const r = await page.evaluate(() => ({ hot: document.querySelectorAll('#bpBody .shI .shDot.hot').length, ar: document.querySelectorAll('#bpBody .shI .shDraw line.ar').length, them: document.querySelectorAll('#bpBody .shI .shThem').length }));
  ok(r.hot === 2 && r.ar === 2 && r.them === 4, 'WINGER RUNS: RUN IN BEHIND drawn -- the two wingers lit, running in behind their back four (' + JSON.stringify(r) + ')'); }
// (v325) no dot on another: 3-1-3-1 COMPACT GEGENPRESS, the back line near halfway (it was piled past halfway: the striker on a midfielder)
{ const keep = await K(`(()=>{ const d=CAREER.data; return JSON.stringify({f:d.formation, fd:d.formDef, w:d.width, s:d.style, ti:d.ti, ph:tacPhase}); })()`);
  const apart = () => page.evaluate(() => { const D = [...document.querySelectorAll('#bpBody .shI .shPf .shDot')].map(e => { const b = e.getBoundingClientRect(); return { n: e.textContent, x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; }), o = [];
    for(let i = 0; i < D.length; i++) for(let j = i + 1; j < D.length; j++) if(Math.hypot(D[i].x - D[j].x, D[i].y - D[j].y) < D[i].w) o.push(D[i].n + '/' + D[j].n); return { n: D.length, o }; });
  const seen = [];
  for(const [f, dl, loe] of [['3-1-3-1', 48, 66], ['4-3-1', 55, 70], ['3-4-1', 10, 25]]) for(const ph of ['def', 'atk']){
    await K(`(()=>{ const d=CAREER.data; d.formation='${f}'; d.formDef='${f}'; d.lineup=null; ensureLineup(d); d.width.def=0.85; d.width.atk=0.85; d.style=setStyle('G','gegen'); d.ti=tiDefault(d.style); d.ti.dl=${dl}; d.ti.loe=${loe}; tacPhase='${ph}'; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(120);
    const a = await apart(); seen.push(f + ' ' + ph + ': ' + a.n + (a.o.length ? ' ' + a.o.join() : '')); }
  ok(seen.every(s => /: 9$/.test(s)), 'TACTICS\' pitch (v325): no dot on another, with the ball or without, the back line deep, near halfway or high (' + seen.join('; ') + ')');
  await K(`(()=>{ const d=CAREER.data, o=${keep}; d.formation=o.f; d.formDef=o.fd; d.lineup=null; ensureLineup(d); d.width=o.w; d.style=o.s; d.ti=o.ti; tacPhase=o.ph; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100); }

// --- THE FITNESS WARNING'S BUTTON --------------------------------------------------------------------------------------------------
const fw = await K(`/\['sel','TEAM SHEET'\]/.test(String(fitWarnShow))`);
ok(fw, 'the fitness warning\'s way back: TEAM SHEET');

process.exitCode = rep.finish();
await browser.close();
