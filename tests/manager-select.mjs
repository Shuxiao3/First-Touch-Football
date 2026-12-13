// FOOTBALL CLASSIC, WHO YOU TAKE AND WHO YOU BUY (v262). Gameplan's Team sheet (v311; Training's Selection before): a man dragged onto another and the two
// change places, wherever they are (on the bench and among the men not taken he went in where he was put and the others
// moved along); the bar he'll land on lit while he's carried. Nobody hurt in the nine or on the bench, whenever the side
// is read: the best fit takes a hurt man's place (from the bench, else the men not taken), and a hurt man dragged at the
// nine or the bench lights the bar red and moves nothing. Transfers' Search: a TEAM filter, one club's men, its code on
// the button, back to ALL in another division. And the hub's Clubhouse button plain: no bar, no count, no next price.
// On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-sel-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Pick Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
// twenty-one men, nobody hurt, picked afresh
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true; let id=880000;
  while(d.roster.length<MG_MAX){ const p=JSON.parse(JSON.stringify(d.roster[d.roster.length%12])); p.id=++id; p.num=60+d.roster.length; p.name='Test Extra'+d.roster.length; d.roster.push(p); }
  for(const p of d.roster) delete p.inj; d.lineup=null; ensureLineup(d); mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);

// --- THE HUB'S CLUBHOUSE BUTTON ----------------------------------------------------------------------------------------------
const club = await page.evaluate(() => { const b = document.querySelector('#chCampus [data-bldg="club"]'), g = b.querySelector('.bBadge'), bn = b.querySelector('.bn');
  return { bar: !!b.querySelector('.bProg'), badge: g && getComputedStyle(g).display !== 'none' ? g.textContent : '', sub: bn ? bn.dataset.sub || '' : '', text: b.textContent.trim() }; });
ok(!club.bar && club.badge === '' && club.sub === '' && /^CLUBHOUSE$/.test(club.text), 'the hub\'s Clubhouse button: its name and nothing else -- no bar, no count, no next price (' + JSON.stringify(club) + ')');

// --- SELECTION: A DROP SWAPS ---------------------------------------------------------------------------------------------------
await page.click('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(100);   // (v311: GAMEPLAN's TEAM SHEET; v274: GAMEPLAN's Selection)
const lu = () => K(`(()=>{ const d=CAREER.data, l=ensureLineup(d), id=i=>d.roster[i].id; return { gk:id(l.gk), atk:l.atk.map(id), bench:l.bench.map(id) }; })()`);
// (v274: the nine are on the pitch beside the list -- a man of them is his card there; the bench and the men not taken a
// list that scrolls: a bar out of view is reached by carrying the man to the list's edge, and it rolls on)
// (v311: the team sheet -- the nine a row each, the bench and the men not taken the list beside them that scrolls; v312:
// the nine on the pitch, the bench and the men not taken a strip under it that scrolls sideways)
const selAt = async k => '#bpBody .shTile[data-k="' + k + '"]';
const drag = async (a, b) => { const at = async k => { const sel = await selAt(k); return page.$eval(sel, e => { const r = e.getBoundingClientRect(), L = e.closest('.shDockL'), lr = L && L.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, lf: !!lr && r.left < lr.left - 1, rt: !!lr && r.right > lr.right + 1, ll: lr && lr.left, lr: lr && lr.right, ly: lr && lr.top + lr.height / 2 }; }); };
  const sa = await selAt(a); await page.$eval(sa, e => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  const A = await at(a); await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x, A.y + 4); await page.mouse.move(A.x, A.y + 10);
  // (v274) a man out of the strip's view: carried to its end, it rolls on till he's there
  for(let n = 0; n < 60; n++){ const B = await at(b); if(!B.lf && !B.rt) break; await page.mouse.move(B.lf ? B.ll + 4 : B.lr - 4, B.ly); await page.waitForTimeout(50); }
  const B = await at(b);
  for(let i = 1; i <= 6; i++) await page.mouse.move(A.x + (B.x - A.x) * i / 6, A.y + 10 + (B.y - A.y - 10) * i / 6);
  await page.waitForTimeout(30);
  const lit = await K(`(()=>{ const L=selList(ensureLineup(CAREER.data)); return [...document.querySelectorAll('#bpBody .selRow.dropOver, #bpBody .selRow.dropNo, #bpBody .ptk.dropOver, #bpBody .ptk.dropNo')].map(n => (n.dataset.k!=null ? n.dataset.k : L.indexOf(+n.dataset.ri)) + ' ' + (n.classList.contains('dropOver') ? 'lit' : 'red')).join(); })()`);
  await page.mouse.up(); await page.waitForTimeout(100); return lit; };
// (v265: the bench and the men not taken each best first -- benchSort -- whatever's dropped where: a man put on the bench
// goes to his place on it by his rating, the one he put off to his among the rest)
const best = () => K(`(()=>{ const d=CAREER.data, l=ensureLineup(d), o=i=>d.roster[i].ovr||0, dn=a=>a.every((x,i)=>!i||o(a[i-1])>=o(x)); return dn(l.bench.slice(0,BENCH_N))&&dn(l.bench.slice(BENCH_N)); })()`);
const set5 = L => L.bench.slice(0, 5).slice().sort().join(), rest = L => L.bench.slice(5).slice().sort().join();
let L0 = await lu(); const s0 = await best(); const b1 = await drag(12, 9); let L1 = await lu(); const s1 = await best();
ok(s0 && s1 && b1 === '9 lit' && set5(L1) === set5(L0) && rest(L1) === rest(L0),   // (the same men each side of the line, best first: two of one rating, as the copied extras can be, may stand either way round)
   'the bench\'s fourth dragged onto its first: the man he lands on lit while he\'s carried -- and the bench stays best first (v265: it\'s sorted by rating), the same five');
// (v311: the bench and the men not taken are one list or the other -- BENCH, NOT TAKEN -- so one not taken goes on the
// bench by carrying his row over BENCH: held there, that list opens, and he's put down on the man there)
const list = async v => { await page.click('#bpBody [data-mg="shlist"][data-v="' + v + '"]'); await page.waitForTimeout(100); };
const mid = async sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
const flipDrag = async (a, v, b) => { const A = await mid(await selAt(a)); await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x, A.y + 4); await page.mouse.move(A.x, A.y + 10);
  const S = await mid('#bpBody [data-mg="shlist"][data-v="' + v + '"]'); await page.mouse.move(S.x, S.y, { steps: 6 }); await page.waitForTimeout(120);
  const held = await K(`!!document.querySelector('#bpBody .shSeg2 [data-v="${v}"].flipOver')`); await page.waitForTimeout(450);
  const open = await K(`MGUI.shList==='rest'?'rest':'bench'`); const B = await mid(await selAt(b)); await page.mouse.move(B.x, B.y, { steps: 6 }); await page.waitForTimeout(30);
  const lit = await K(`[...document.querySelectorAll('#bpBody .selRow.dropOver')].map(n=>n.dataset.k).join()`); await page.mouse.up(); await page.waitForTimeout(120); return { held, open, lit }; };
await list('rest'); const b2 = await flipDrag(14, 'bench', 10); let L2 = await lu(); const s2 = await best();
ok(s2 && b2.held && b2.open === 'bench' && b2.lit === '10' && L2.bench.slice(0, 5).includes(L1.bench[5]) && L2.bench.slice(5).includes(L1.bench[1]) && L2.bench.length === L1.bench.length,
   'the first not taken carried over BENCH: it lights, the bench opens, and put down on the bench\'s second they change places (he\'s on the bench, the other not taken), each where his rating puts him (' + JSON.stringify(b2) + ')');
await list('rest'); const b3 = await drag(16, 3); let L3 = await lu(); const s3 = await best();
ok(s3 && b3 === '3 lit' && L3.atk[2] === L2.bench[7] && L3.bench.slice(5).includes(L2.atk[2]) && set5(L3) === set5(L2), 'one not taken dragged onto a man on the pitch: they change places (the one off among the rest, by his rating)');

// --- NOBODY HURT IN THE NINE OR ON THE BENCH -------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, R=d.roster, l=ensureLineup(d), s=R[l.atk[1]], b=R[l.bench[2]]; s.inj={k:'strain',d:14}; b.inj={k:'knock',d:6};
  const l2=ensureLineup(d), nine=[l2.gk,...l2.atk].map(i=>R[i]), bench=l2.bench.slice(0,BENCH_N).map(i=>R[i]), rest=l2.bench.slice(BENCH_N).map(i=>R[i]);
  window.HURT=[s.id,b.id]; mgSave(d); return { nine:nine.some(p=>p.inj), bench:bench.some(p=>p.inj), rest:rest.filter(p=>p.inj).length, s:rest.includes(s), b:rest.includes(b), news:mgFitXI(d).length }; })()`);
ok(!r.nine && !r.bench && r.rest === 2 && r.s && r.b, 'a man hurt in the nine and one on the bench: both out by themselves, among the men not taken, the best fits in their places (' + JSON.stringify(r) + ')');
await page.click('#bldgPanel .bpTab:text-is("Instructions")'); await page.waitForTimeout(80); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(120);
await list('rest'); const hurtK = await page.evaluate(() => [...document.querySelectorAll('#bpBody .selRow.inj')].map(e => +e.dataset.k));
   // (v274: no pages: the drag brings his bar into view)
const before = await lu(); const red = await drag(hurtK[0], 2); const after = await lu();
const note = await page.textContent('#chNote').catch(() => '');
info('a hurt man carried to the pitch: ' + red + ' -- ' + note);
ok(red === '2 red' && JSON.stringify(after) === JSON.stringify(before) && /is injured/.test(note), 'a hurt man carried onto a man on the pitch: that man lights red, nothing moves, and a note says he\'s injured');

// --- TRANSFERS: TEAM ----------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.market=1; mgMarketOpen(d); mgSave(d); return 1; })()`);
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(100); await page.click('#chCampus [data-bldg="market"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.click('#bpBody [data-mg="mdrop"][data-k="mclub"]'); await page.waitForTimeout(100);
const opts = await page.$$eval('#bpBody .mkMenu [data-mg="filt"]', ns => ns.map(n => ({ v: n.dataset.v, t: n.textContent })));
const want = await K(`(()=>{ const d=CAREER.data, ids=d.div[d.tier].filter(id=>id!==d.clubId); return { n:ids.length, mine:String(d.clubId) }; })()`);
ok(opts.length === want.n + 1 && opts[0].v === 'ALL' && !opts.some(o => o.v === want.mine), 'TEAM: ALL, then every club in the division (' + want.n + '), yours not among them');
const pick = opts[3];
await page.click(`#bpBody .mkMenu [data-mg="filt"][data-v="${pick.v}"]`); await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(pick.v)}]||d.world.clubs[+${JSON.stringify(pick.v)}];
  const rows=[...document.querySelectorAll('#bpBody .mgRow')].map(e=>e.textContent), btn=document.querySelector('#bpBody [data-mg="mdrop"][data-k="mclub"]').textContent;
  return { code:c.code, n:rows.length, all:rows.every(t=>t.includes(c.code)), btn, well:(document.querySelector('#bpBody .tplWell')||{}).textContent||'' }; })()`);
info('one club: ' + JSON.stringify(r));
ok(r.n > 0 && r.all && r.btn.includes(r.code) && new RegExp('(^|\\D)' + r.n + ' PLAYERS?').test(r.well), 'a club picked: only its men, the count in the well, its code on the button (' + r.code + ')');
await page.click('#bpBody [data-mg="mdrop"][data-k="tier"]'); await page.waitForTimeout(100);   // (v274: DIVISION a menu, not a stepper)
await page.click('#bpBody .mkMenu [data-mg="filt"][data-k="tier"]:not(.on) >> nth=0'); await page.waitForTimeout(150);
r = await K(`({ club:MGUI.mclub, btn:document.querySelector('#bpBody [data-mg="mdrop"][data-k="mclub"]').textContent })`);
ok(r.club === 'ALL' && /TEAM/.test(r.btn), 'another division: TEAM back to ALL');

process.exitCode = rep.finish();
await browser.close();
