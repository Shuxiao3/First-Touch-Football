// FOOTBALL CLASSIC, THE GROUND PART BY PART (v281; a stand of its own v264-v280; layout A v353-v365; the A7 page v366; from the
// air, and built over weeks, v402). The Stadium's GROUND: the ground drawn from the air, each stand and corner with its seats,
// what it costs to build, or the builders' weeks left. Beside it the ground's own card -- its seats of what this level can hold,
// what's being built and the upgrades left; its second face the next level: its seats, what it brings, how long and how much,
// LEVEL UP (greyed with why: the parts it needs, then the clubhouse, then the money) -- or, a stand tapped, its card: what's on
// it, then a face for each thing that can be built there. What's paid for takes its weeks (an ad board 1, a stand 3, a level 4 to
// 13); it's shown on the hub when it's done. The Park (level 3) brings the terraces: the East or West 35% fewer seats, the first
// change free, every change after $50 a seat; covered stands (level 4) the corners, the away sections, a VIP section to buy and
// the ground's name; the grand stadium (level 5) the top tiers, the owner's box (global presence), more boards and a roof. The
// boards go along the stands that have them, in order. A save from before v281 keeps its level, with every part it needs built,
// its VIP seats and at least its boards. The Stadium's SPONSORS: every place a sponsor can have, a row each under the board or
// stand it's on; what's sure a week beside them, or the place tapped: its deal and its offers (TAKE, NOT NOW); a red badge on
// the tab for the offers. The pitch tapped (v410): the twelve cuts of grass. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-stands-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Stand Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  d.budget=2000000; d.spOff=[]; d.wl={w:d.weeks||0, s:d.season, b0:2000000, L:{}}; mgSave(d); renderHub(); return 1; })()`);   // (the week's books from the $2M: every dollar spent in a line of its own)
await page.waitForTimeout(150);

const open_ = async id => { await page.click(`#chCampus [data-bldg="${id}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150); };
const tab = async t => { await page.click(`#bldgPanel .bpTab:text-is("${t}")`); await page.waitForTimeout(150); };
const back = async () => { await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150); };
const clk = async sel => { await page.evaluate(s => document.querySelector(s).click(), sel); await page.waitForTimeout(150); };   // (a row or a button, wherever the list has scrolled)
const home = async () => { if(await page.$('#bpBody .laR .a7Back')) await clk('#bpBody .laR .a7Back'); await turn('gd', 0); };   // (BACK: the ground's own card, its list)
const turn = async (k, i) => { await K(`(()=>{ (MGUI.sw=MGUI.sw||{}).${k}=${i}; paintBuilding(); return 1; })()`); await page.waitForTimeout(60); };   // (the card turned to a face)
const stand = async id => { await home(); await clk(`#bpBody .gdAir .gdS.at${id}`); };                        // (a stand or a corner tapped)
const pick = async id => { await home(); await clk(`#bpBody .laR .gdR[data-v="${id}"]`); };                    // (a part off the ground's list: its stand's card, turned to that part)
const row = async id => { await turn('gs', 0); await clk(`#bpBody .laR .gdR[data-v="${id}"]`); };             // (a part off the stand's own list)
const build = async id => { await clk(`#bpBody .laActs [data-stad="part"][data-id="${id}"]`); };               // (the picked part's BUILD)
const level = async () => { await home(); await turn('gd', 1); };                                              // (the next level's face)
const up = async () => { await level(); await clk('#bpBody .laActs [data-stad="upgrade"]'); };
// the builders finish whatever they're on (v402: a job takes its weeks; the days themselves are checked once below)
const finish = async () => { await K(`(()=>{ const d=CAREER.data; for(const w of stadOf(d).work||[]) w.to=absDay(d); workDay(d); d.bltQ=[]; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); };
// what GROUND shows: the head's chip; the drawing's labels (each stand and corner: built, open to build, the builders on it;
// what it says; what's lit); the card beside it: its name when a stand's up, its faces' titles and the one it's turned to, the
// list on its first face, or a job's (how big, what it says, its time and its cost, BUILD and why not, or how far it's got)
const look = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const at = e => [...e.classList].find(c => /^at/.test(c)).slice(2), how = e => e.querySelector('i.wk') ? 'site' : ['built', 'open'].find(c => e.classList.contains(c)), P = q('.gdAir .gdS:not(.atP)'), C = B.querySelector('.laR .laCard'), sw = C.querySelector('.swF'), f = +sw.dataset.f, F = q('.swP', sw), X = F[f], b = X.querySelector('.laActs .laBtn');
  return { chip: t(document.getElementById('bpChip')), tab: t(document.querySelector('#bldgPanel .bpTab.on')),
    pic: P.map(e => at(e) + ':' + how(e)).join(' '), blk: Object.fromEntries(P.map(e => [at(e), t(e.querySelector('i'))])), lit: P.filter(e => e.classList.contains('on')).map(at).join(' '), all: t(B.querySelector('.gdAll')),
    name: t(C.querySelector('.a7Hd .a7Nm b')), faces: F.map(e => e.dataset.t).join(' / '), face: F[f].dataset.t, seats: t(F[0].querySelector('.a7Top')),
    rows: q('.gdR', F[0]).map(e => t(e.querySelector('span')) + ' ' + t(e.querySelector('i')) + (e.classList.contains('done') ? ' BUILT' : ' ' + t(e.querySelector('b')))), ids: q('.gdR[data-v]', F[0]).map(e => e.dataset.v).join(' '), done: t(F[0].querySelector('.gdDone')),
    big: t(X.querySelector('.gdBig')), says: t(X.querySelector('.gdSay')), news: q('.gdNew span', X).map(t).join(), box: q('.laBox', X).map(t).join(' / '), bar: t(X.querySelector('.gdWkT')),
    btn: b ? t(b) + (b.disabled ? ' off' : '') : '', why: b && b.disabled ? b.dataset.xpl : '' }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, north:groundOfYours(d).lvl, news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0, next:stadCapNext(S), work:(S.work||[]).map(w=>(w.id||w.st||w.lv)+':'+workLeft(d,w)).join(' ') }; })()`);
// SPONSORS: the tab's badge, the rows under their headings (the place by its key -- data-v: kit, N, S, E, W, ground, a
// board's b<n> or free<stand><n> -- its heading, who has it or what's in the way, its offers; * picked, lock), the card (its
// name and line, the offers in it, its buttons; nobody picked, what's sure a week)
const sp = () => page.evaluate(() => { const B = document.getElementById('bpBody'), t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', q = (s, r = B) => [...r.querySelectorAll(s)], C = B.querySelector('.laR .laCard');
  let g = ''; const rows = []; for(const e of q('.laRows > *')){ if(e.classList.contains('laGrp')){ g = t(e); continue; } if(e.dataset.k !== 'spSel') continue; rows.push({ k: e.dataset.v, g, nm: t(e.querySelector('.spW')), who: t(e.querySelector('.spN')), tag: t(e.querySelector('.laTag')), on: e.classList.contains('on'), lock: e.classList.contains('lock') }); }
  return { badge: document.querySelector('#bldgPanel .bpTab[data-tab="Sponsors"]').dataset.n || '', rows, wk: t(C.querySelector('.a7Top b')),
    card: { name: t(C.querySelector('.a7Nm b')), sub: t(C.querySelector('.a7Nm i')), offs: q('.spOf', C).length, now: t(C.querySelector('.spNow .spH b')), none: t(C.querySelector('.laNone')), acts: q('.laActs .laBtn', C).map(e => t(e) + (e.disabled ? ' off' : '')).join(' / ') },
    sign: B.querySelectorAll('[data-stad="spsign"]').length }; });
const rs = x => x.k + '|' + x.who + (x.tag ? '|' + x.tag : '') + (x.on ? '*' : '') + (x.lock ? ' lock' : '');   // (a row in short)

// --- THE BLEACHERS --------------------------------------------------------------------------------------------------------
await open_('stadium'); await tab('Ground');
let a = await look(), s = await st(); await level(); const l2 = await look();
info('the bleachers: ' + JSON.stringify({ a, l2, next: s.next }));
ok(a.tab === 'Ground' && a.chip === 'LEVEL 1 · 1,400 SEATS' && a.pic === 'N:built S:open' && a.blk.N === '1,400' && a.blk.S === '+ $125K' && a.lit === '' && s.next === 5400 && await page.$$eval('#bpBody .gdAir canvas', n => n.length && n[0].width > 120 && n[0].height > 90),
  'GROUND (v402, from the air): LEVEL 1 · 1,400 SEATS by the title; the ground drawn a dot at a time -- the North bleachers built (1,400 on them), the South to build (+ $125K), nothing for what comes later');
ok(/^1,400 ?SEATS ?of 3,800$/.test(a.seats) && a.faces === 'LEVEL 1 · BLEACHERS / LEVEL 2 · FOUR STANDS' && a.rows.join(' / ') === 'South bleachers +1,400 $125K / North extension +500 $80K / South extension +500 $80K / South ad board 2 ads $50K'
   && /^5,400 ?SEATS$/.test(l2.big) && l2.news === 'East and West stands,Bigger North and South' && /^TIME ?4 weeks \/ COST ?\$500K$/.test(l2.box) && l2.btn === '3 TO BUILD FIRST off' && l2.why === 'First build 3 more parts: the South bleachers and the North extension and the rest.',
  'nobody tapped: the ground\'s card, two faces -- 1,400 seats of the 3,800 this level can hold and the four upgrades left, what it needs first; then LEVEL 2, its 5,400 seats, what it brings, 4 weeks, $500K, greyed: 3 TO BUILD FIRST (' + l2.why + ')');
await pick('S1b'); const sb = await look(); await pick('S1x'); const sx = await look();
info('the South\'s extension and board: ' + JSON.stringify({ sx, sb }));
ok(sx.lit === 'S' && sx.name === 'South Bleachers' && sx.faces === 'NEW BLEACHERS' && /^\+1,400 ?SEATS$/.test(sx.big) && sx.btn === 'BUILD' && sb.face === 'NEW BLEACHERS',
  'an upgrade tapped in that list: its stand lit and its card up; the South\'s extension and its board wait for the bleachers, so the one face is theirs');

// --- A STAND TAPPED: what's on it and what can be; a part paid for, and the weeks it takes -------------------------------------
await stand('N'); const n0 = await look(); await turn('gs', 1); const n1 = await look();
await build('N1x'); s = await st(); const nw = await look(); const s0 = s;
info('the North extension: ' + JSON.stringify({ n0, n1, s, nw }));
ok(n0.lit === 'N' && n0.name === 'North Bleachers' && n0.faces === 'THE STAND / Extension' && n0.rows.join(' / ') === 'Bleachers 1,400 BUILT / Ad board 2 ads BUILT / Extension +500 $80K' && /^\+500 ?SEATS$/.test(n1.big) && /^1,400 → 1,900$/.test(n1.says) && /^TIME ?2 weeks \/ COST ?\$80K$/.test(n1.box) && n1.btn === 'BUILD',
  'the North bleachers tapped: what\'s built on them (1,400 seats, an ad board) and what can be; the next face the extension: +500 SEATS, 1,400 → 1,900, 2 weeks, $80K, BUILD');
ok(s.budget === 1920000 && s.cap === 1400 && s.bld === -80000 && s.work === 'N1x:2' && /^The builders start at Stand Park: North extension, ready on .+\.$/.test(s.news)
   && nw.chip === 'LEVEL 1 · 1,400 SEATS' && nw.pic === 'N:site S:open' && nw.blk.N === '2 WKS' && /^2 WEEKS ?READY [A-Z\d ]+$/.test(nw.bar) && !nw.btn && nw.rows.some(x => /^North extension \+500 2 WKS$/.test(x)),
  'BUILD (v402): the $80,000 paid and the builders there -- still 1,400 seats; the North a building site, 2 WKS on it, its card 2 WEEKS and the day it\'s ready; "' + s.news + '"');
// the days go by: nothing the day before, up on the day, in the news and ready for the hub to show
const days = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), w=S.work[0], keep=JSON.stringify([w.from,w.to]), out=[]; for(const n of [7,13,14]){ w.from-=n-(out.length?[7,13,14][out.length-1]:0); w.to=w.from+14; workDay(d); out.push([n,(S.work||[]).length?workLeft(d,S.work[0]):0,stadCapOf(S)]); } const b=(d.bltQ||[])[0]; return { out, keep, b:b&&{ id:b.w.id, seats:b.seats, was:!!b.was.got.N1x, now:!!b.now.got.N1x }, cap:d.capacity, news:d.news[0].t }; })()`);
await K(`(()=>{ CAREER.data.bltQ=[]; paintBuilding(); return 1; })()`); await page.waitForTimeout(60); await turn('gs', 0); s = await st(); a = await look();
info('the days: ' + JSON.stringify({ days, a }));
ok(JSON.stringify(days.out) === '[[7,1,1400],[13,1,1400],[14,0,1900]]' && days.b.id === 'N1x' && days.b.seats.join() === '1400,1900' && !days.b.was && days.b.now && days.cap === 1900 && days.news === 'The North extension at Stand Park is open: 500 more seats, room for 1,900.'
   && a.chip === 'LEVEL 1 · 1,900 SEATS' && a.blk.N === '1,900' && a.faces === 'THE STAND' && a.rows.join(' / ') === 'Bleachers 1,400 BUILT / Extension 500 BUILT / Ad board 2 ads BUILT',
  'a week in, a week to go; the day before, still 1,400 seats; two weeks to the day, 1,900 -- kept for the hub to show, before and after; "' + days.news + '"');
await stand('S'); const south0 = await look();
await build('S1'); const busy = { ext: await K(`partBlock(CAREER.data,'S1x')`), ads: await K(`partBlock(CAREER.data,'S1b')`) }; await finish(); await stand('S'); const south1 = await look();
await row('S1b'); await build('S1b'); const adW = (await st()).work; await finish(); s = await st(); const nb = s.news;
await pick('S1x'); await build('S1x'); await finish(); s = await st(); await home(); a = await look();
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building<\\/span><b[^>]*>-\\$335,000</.test(h), other:/Anything else/.test(h) }; })()`);
await level(); const ready = await look();
info('the South bleachers: ' + JSON.stringify({ south0, south1, busy, adW, s, nb, a, ready, books }));
ok(/^TIME ?2 weeks \/ COST ?\$125K$/.test(south0.box) && south0.btn === 'BUILD' && /^The builders are there already: 2 weeks to go\.$/.test(busy.ext) && south1.blk.S === '1,400' && south1.faces === 'THE STAND / Extension / Ad board',
  'the South tapped: its bleachers ($125K, 2 weeks); while they\'re going up nothing else can start on it ("' + busy.ext + '"); up, its extension and its ad board a face each');
ok(adW === 'S1b:1' && nb === 'Stand Park: an ad board on the South bleachers; 2 ad boards round the pitch, places for 4 sponsors.' && s.cap === 3800 && s.boards === 2 && s.budget === 1665000
   && a.blk.S === '1,900' && a.done === 'ALL BUILT' && books.bld && !books.other,
  'the South bleachers, its board (a week) and its extension: 3,800 seats, 2 boards ("' + nb + '"); ALL BUILT; the week\'s money says Building -$335,000 and nothing else unaccounted');

// --- LEVEL UP: four stands ------------------------------------------------------------------------------------------------
await up(); const lw = await look(), lws = await st(), lwb = [await K(`stadBlock(CAREER.data)`), await K(`partBlock(CAREER.data,'E2')`)]; await finish(); s = await st(); await home(); a = await look(); await level(); const l3 = await look();
info('four stands: ' + JSON.stringify({ lw, lws, lwb, s, a, l3 }));
ok(ready.btn === 'LEVEL UP' && !ready.why && lws.lvl === 1 && lws.cap === 3800 && lws.work === '2:4' && lw.all === '4 WEEKS' && /^4 WEEKS/.test(lw.bar) && lwb[0] === 'It’s being built: 4 weeks to go.',
  'all of it built: LEVEL UP; paid, the whole ground a building site for 4 weeks (still level 1, its 3,800 seats open), 4 WEEKS in the middle of the picture and on the card');
ok(s.lvl === 2 && s.budget === 1165000 && s.cap === 5400 && s.boards === 2 && s.north === 2 && s.bld === -835000 && s.news === 'Stand Park is finished: level 2, four stands, with room for 5,400.'
   && a.chip === 'LEVEL 2 · 5,400 SEATS' && a.pic === 'N:built W:open E:open S:built' && a.blk.W === '+ $200K' && a.blk.N === '2,700'
   && l3.btn === '6 TO BUILD FIRST off' && /^TIME ?7 weeks \/ COST ?\$900K$/.test(l3.box) && a.ids === 'E2 W2 E2x W2x N2x S2x E2b W2b' && s.next === 13700,
  'finished: four stands -- the North and South rebuilt (5,400 seats), the East and West to build ($200K); the match\'s ground with it; the six the Park needs first in the list, then two boards; the Park 7 weeks, $900K; in the books\' building');
// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await stand('E'); a = await look();
const poor = { name: a.name, btn: a.btn, why: a.why, err: await K(`partBuy(CAREER.data,'E2')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
a = await look(); const owe = { btn: a.btn, why: a.why, same: await K(`BOARD_NO`), lv: await K(`partBlock(CAREER.data,'N2x')`) };
info('no money: ' + JSON.stringify({ poor, owe }));
ok(poor.name === 'East Stand' && poor.btn === '$199K SHORT off' && poor.why === 'Not enough budget: it costs $200,000.' && poor.err === poor.why && owe.btn === 'BUILD off' && owe.why === owe.same && owe.lv === owe.same,
  '$1,000: the East Stand\'s button says how much is short ($199K) and is greyed, a hold saying what it costs; over what the club may owe, BUILD greyed with the board\'s no');
await K(`(()=>{ const d=CAREER.data; d.budget=1120000; const b=id=>{ partBuy(d,id); for(const w of stadOf(d).work) w.to=0; workDay(d); }; for(const id of ['E2','W2','E2x','W2x','N2x','S2x']) b(id); d.bltQ=[]; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await level(); s = await st(); a = await look();
const clubWhy = await K(`stadBlock(CAREER.data)`);
info('the clubhouse: ' + JSON.stringify({ s, seats: a.seats, btn: a.btn, why: a.why, clubWhy, blk: a.blk }));
ok(s.cap === 10200 && s.budget === 220000 && clubWhy === 'Requires Clubhouse level 2.' && ['N', 'S', 'E', 'W'].every(k => /^[\d,]+$/.test(a.blk[k])) && a.btn === 'REQUIRES CLUBHOUSE LEVEL 2 off' && a.why === clubWhy,
  'the six bought: 10,200 seats, four stands; the Park waits for clubhouse 2: REQUIRES CLUBHOUSE LEVEL 2 on its greyed button');

// --- THE PARK: the second tiers, a stand's name, the terraces -----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=5000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); await finish(); s = await st(); await home(); a = await look(); await level(); const l4 = await look();
const open3 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`), need3 = await K(`gLeft(stadOf(CAREER.data)).filter(p=>p.need).map(p=>p.id).sort().join()`);
info('the Park: ' + JSON.stringify({ s, chip: a.chip, ids: a.ids, need3, open3, l4 }));
ok(s.lvl === 3 && s.cap === 13700 && s.seats === 'N:7000,S:3500,E:1600,W:1600' && a.chip === 'LEVEL 3 · 13,700 SEATS' && l4.face === 'LEVEL 4 · COVERED STANDS' && l4.btn === '3 TO BUILD FIRST off' && /^TIME ?10 weeks/.test(l4.box) && need3 === 'E3,S3,W3' && a.ids.split(' ').slice(0, 3).sort().join() === need3 && open3 === 'N:1 S:0 E:0 W:0 ground:0',
  'the Park ($900,000): the North\'s second tier with it (13,700 seats), each stand its own price; three more to build, the other three second tiers, first in the list; the North\'s name open to sponsors, the rest once they have their second tier');
await stand('E'); const e0 = await look(); await turn('gs', 1); const e0f = await look();
await build('E3'); const e3w = (await st()).work; await finish(); await stand('E'); const e1 = await look();
await row('E3t'); const t1 = await look();
const loy0 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .laActs [data-stad="terr"][data-id="E"]'); const tw = (await st()).work; await finish();
const s2 = await st(), loy1 = await K(`loySettle(CAREER.data)`); await stand('E'); const e2 = await look(); await row('E3t'); const t2 = await look();
await clk('#bpBody .laActs [data-stad="terr"][data-id="E"]'); await finish();
s = await st(); await stand('E'); await row('E3t'); a = await look();
info('the East: ' + JSON.stringify({ e0: { rows: e0.rows, faces: e0.faces }, e0f, e3w, e1: { blk: e1.blk.E, rows: e1.rows, faces: e1.faces }, t1, tw, e2: { blk: e2.blk.E, rows: e2.rows }, t2, s2, s, a: { blk: a.blk.E, btn: a.btn, box: a.box }, loy0, loy1 }));
ok(e0.rows.join(' / ') === 'Stand 1,600 BUILT / Second tier +1,600 $350K / Ad board 2 ads $70K / Ads behind the goal 2 ads $100K' && e0f.face === 'Second tier' && /^TIME ?4 weeks \/ COST ?\$350K$/.test(e0f.box) && e3w === 'E3:4' && e1.blk.E === '3,200' && e1.rows[1] === 'Second tier 1,600 BUILT' && e1.rows.some(x => /^Terrace −1,120 FREE/.test(x)) && /^−1,120 ?SEATS$/.test(t1.big) && /COST ?Free$/.test(t1.box) && t1.btn === 'MAKE IT A TERRACE' && !t1.why,
  'the East Stand at the Park: its second tier its first job, $350K and 4 weeks; its two boards ($70K, and behind the goal $100K, a name each); the tier built, 3,200 seats and a terrace offered, free the first time (1,120 fewer places)');
ok(tw === 'E:1' && e2.blk.E === '2,080' && t2.btn === 'PUT SEATS BACK' && /COST ?\$160K$/.test(t2.box) && e2.rows[0] === 'Terrace 1,040 BUILT' && s2.budget === s.budget + 160000
   && s2.news === 'The East Stand at Stand Park is a terrace now: 2,080 standing, cheaper, and the loudest end of the ground.' && loy1 === loy0 + 3,
  'the East a terrace, free, in a week: 2,080 of its 3,200 (65%); the loyalty settles 3 higher; back to seats $160,000 ($50 a seat, v359)');
ok(s.cap === 13700 + 1600 && a.blk.E === '3,200' && a.btn === 'MAKE IT A TERRACE' && /COST ?\$160K$/.test(a.box) && s.news === 'The East Stand at Stand Park has its seats back: 3,200 of them.',
  'seated again for $160,000: 3,200 seats; a terrace again would cost the same');
// (a stand's name for a sponsor: the Stadium's SPONSORS, a row each -- open once it has its second tier)
await tab('Sponsors'); let v = await sp(); await tab('Ground');
const names = v.rows.filter(x => ['N', 'S', 'E', 'W', 'ground'].includes(x.k));
info('the names at the Park: ' + JSON.stringify(names.map(x => rs(x) + ' (' + x.g + ' / ' + x.nm + ')')));
ok(names.map(rs).join(' / ') === 'N|Empty / S||NEEDS ITS 2ND TIER lock / E|Empty / W||NEEDS ITS 2ND TIER lock / ground||NEEDS LEVEL 4 lock' && names.slice(0, 4).every(x => x.g === 'STAND NAMES') && names[4].g === 'GROUND NAME',
  'SPONSORS at the Park: under STAND NAMES the North\'s and the East\'s Empty (their second tiers built), the South\'s and West\'s locked till theirs, the ground\'s till level 4');

// --- COVERED STANDS: the corners, the away sections, the VIP section, the ground's name ----------------------------------------
const buyAll = ids => K(`(()=>{ const d=CAREER.data; for(const id of ${JSON.stringify(ids)}){ partBuy(d,id); for(const w of stadOf(d).work||[]) w.to=0; workDay(d); } d.bltQ=[]; MGUI.part=null; paintBuilding(); return 1; })()`);
await buyAll(['S3', 'W3']); await K(`(()=>{ const d=CAREER.data; d.lv.club=3; d.budget=20000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); await finish(); s = await st(); await home(); a = await look(); await level(); const l5 = await look();
const open4 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('covered stands: ' + JSON.stringify({ s, a, l5, open4 }));
ok(s.lvl === 4 && s.cap === 26400 && s.seats === 'N:8700,S:8700,E:4200,W:4200,away:600' && a.chip === 'LEVEL 4 · 26,400 SEATS' && l5.face === 'LEVEL 5 · GRAND STADIUM' && l5.btn === '4 TO BUILD FIRST off' && /^TIME ?13 weeks \/ COST ?\$50M$/.test(l5.box) && a.pic.split(' ').sort().join(' ') === 'E:built N:built NE:open NW:open S:built SE:open SW:open W:built'
   && ['NW', 'NE', 'SW', 'SE'].every(c => a.blk[c] === '+ $500K') && a.rows.slice(0, 4).join(' / ') === 'NE corner +2,000 $500K / NW corner +2,000 $500K / SE corner +2,000 $500K / SW corner +2,000 $500K' && new Set(a.rows.map(x => x.replace(/ (\+|\d+ (ads|VIP)).*/, ''))).size === a.rows.length && open4 === 'N:1 S:1 E:1 W:1 ground:1',
  'covered stands ($7M): every stand rebuilt under cover (26,400), the away sections in the North and South (300 each, at the going rate), the four corners to build ($500K each, first in the list), no two rows the same name, the ground\'s name open to sponsors; the grand stadium 13 weeks');
await stand('SW'); const c0 = await look();
await stand('NE'); await build('NE4'); const cw = (await st()).work; await finish(); s = await st(); await stand('NE'); a = await look();
info('the corners: ' + JSON.stringify({ c0, cw, s, pic: a.pic, ne: a.blk.NE, name: a.name, rows: a.rows }));
ok(c0.lit === 'SW' && c0.name === 'South-west corner' && c0.faces === 'NEW CORNER' && /^\+2,000 ?SEATS$/.test(c0.big) && /^TIME ?5 weeks \/ COST ?\$500K$/.test(c0.box) && c0.btn === 'BUILD' && cw === 'NE4:5'
   && s.cap === 28400 && /NE:built/.test(a.pic) && a.blk.NE === '2,000' && a.rows.join() === 'Corner stand 2,000 BUILT' && s.news === 'The North-east corner at Stand Park is open: 2,000 more seats, room for 28,400.',
  'a corner tapped: its own job (the south-west, +2,000, $500K, 5 weeks); the north-east built, its 2,000 seats on the drawing');
await pick('N4v'); const vip0 = await look();
await build('N4v'); await finish(); s = await st();
info('the VIP section: ' + JSON.stringify({ vip0, s }));
ok(vip0.name === 'North Stand' && vip0.face === 'VIP section' && /^600 ?VIP SEATS$/.test(vip0.big) && vip0.says === 'Four times the ticket price' && vip0.rows.includes('VIP section 600 VIP $1.5M') && vip0.rows.includes('Away section 300 BUILT') && /^TIME ?4 weeks \/ COST ?\$1\.5M$/.test(vip0.box) && vip0.btn === 'BUILD'
   && s.seats === 'N:8100,S:8700,E:4200,W:4200,C:2000,vipN:600,away:600' && s.news === 'The North VIP section at Stand Park is open: 600 seats at four times the going rate.',
  'the North VIP section ($1.5M, 600 VIP): 600 of the North\'s seats at four times the going rate');

// --- THE GRAND STADIUM: the top tiers, the owner's box, the boards, the roof ----------------------------------------------------
await buyAll(['NW4', 'SE4', 'SW4']); await K(`(()=>{ const d=CAREER.data; d.lv.club=4; d.budget=100000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); const gw = await st(); await finish(); s = await st(); const pre = await K(`presTarget(CAREER.data)`); await buyAll(['N5o']);
const box = [pre, await K(`presTarget(CAREER.data)`), await K(`CAREER.data.news[0].t`)], roofW = await K(`partWks(PART.G5r)`);
await buyAll(['E2b', 'W2b', 'E3b', 'W3b', 'N3b', 'S3b', 'G5b', 'C5b', 'G5r', 'S5v']);
const roof = await K(`(()=>{ const d=CAREER.data, S=stadOf(d); return { boards:S.boards, G:standBoards(S,'G'), C:standBoards(S,'C'), news:d.news.slice(0,40).map(n=>n.t) }; })()`);
const corner = await K(`standSeats(stadOf(CAREER.data),'C')/4`);
await home(); a = await look();
info('the grand stadium: ' + JSON.stringify({ gw: gw.work, s, box, roofW, roof, corner, a }));
ok(gw.work === '5:13' && gw.lvl === 4 && s.lvl === 5 && s.cap === 54400 && s.north === 5 && corner === 3050 && a.chip === 'LEVEL 5 · 54,400 SEATS' && !/open|site/.test(a.pic) && a.done === 'ALL BUILT' && a.faces === 'LEVEL 5 · GRAND STADIUM',
  'the grand stadium ($50M, 13 weeks): the top tiers, the corners\' among them (54,400; a corner 3,050); ALL BUILT, no next level');
ok(box[1] === box[0] + 4 && box[2] === 'The owner’s box at Stand Park is open: the club’s name goes further round the world.' && roofW === 8
   && roof.boards === 16 && roof.G === 4 && roof.C === 4 && roof.news.includes('There’s a roof over Stand Park.') && roof.news.includes('Stand Park: ads by the goals, as on TV; 12 ad boards round the pitch, places for 24 sponsors.'),
  'the owner\'s box: global presence heads 4 higher; the ads by the goals and at the corners, four each (16 boards); a roof, 8 weeks');

// --- THE OPENING (v402): what the builders have finished, shown on the hub, one after another ------------------------------------
await back();
const opn = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), m=document.getElementById('builtModal'), t=s=>(m.querySelector(s)||{}).textContent||'', out=[], keep=window.__momOff; window.__momOff=false; d.mom=null; d.capQ=d.season; const S0=JSON.stringify({lvl:S.lvl,got:S.got});
  S.lvl=1; S.got={S1:1,N1x:1,S1x:1}; S.work=[{k:'part',id:'S1b',from:absDay(d)-7,to:absDay(d)},{k:'lvl',lv:2,from:absDay(d)-28,to:absDay(d)}]; workDay(d); builtShow(d);
  for(let i=0;i<4&&m.classList.contains('on');i++){ out.push(m.textContent.replace(/\\s+/g,' ').trim()); m.querySelector('[data-blt]').click(); } const o=JSON.parse(S0); S.lvl=o.lvl; S.got=o.got; S.work=[]; stadOf(d); d.capacity=stadCapOf(S); window.__momOff=keep; return { out, left:(d.bltQ||[]).length, on:m.classList.contains('on') }; })()`);
info('the opening: ' + JSON.stringify(opn));
ok(opn.out.length === 2 && /NOW UP.*South.*ad/i.test(opn.out[0]) && /\+2 ?ADS/i.test(opn.out[0]) && /STADIUM COMPLETE · LEVEL 2.*Four stands/i.test(opn.out[1]) && /5,400/.test(opn.out[1]) && /\+1,600/.test(opn.out[1]) && !opn.left && !opn.on,
  'back on the hub: the new ad board, then STADIUM COMPLETE · LEVEL 2, Four stands, 5,400 seats, 1,600 more; CONTINUE, one after another, and it\'s gone');
await open_('stadium');

// --- the boards along the stands ----------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), taken=new Set(), err=[]; let at16='', o17=null; for(let i=0;i<33;i++){ const o=spOfferFor(d,'board',taken); taken.add(o.sp.short); d.spOff.push(o); err.push(spSign(d,o.id)); if(i===31) at16=S.ads.map(a=>a.at).join(''); o17=o; }   /* (v349: two to a board, 32 places) */
  const n17=S.ads.length, in17=S.ads.some(a=>a.sp.name===o17.sp.name), early=/deal for .* early for /.test((d.news[1]||{}).t||'');
  const at=at16; for(const x of S.ads) delete x.at; const again=stadOf(d).ads.map(a=>a.at).join(''); mgSave(d); return { at, again, last:err.pop(), ok:err.every(e=>!e), pic:groundOfYours(d).boards.length, n17, in17, early }; })()`);
info('the boards: ' + JSON.stringify(r));
ok(r.at === 'NNNNSSSSEEEEWWWWCCCCCCCCGGGGGGGG' && r.again === r.at && r.ok && r.last === null && r.n17 === 32 && r.in17 && r.early && r.pic === 16,
  'a board signed goes along the first stand with a bare place, two to a board (v349): the North, South, East and West four each, the corners eight, by the goals eight; a thirty-third takes the place of one whose deal it ends early (v305), still 32; a save\'s boards put along them as it\'s read; the match shows all 16 boards');

// --- HOW THE GRASS IS CUT (v410) ------------------------------------------------------------------------------------------------
// the pitch tapped: twelve cuts, the one you have lit; a tap cuts it, in the picture, the match and the days going by, for nothing
await back(); await open_('stadium'); await finish(); await home();
const gcut = () => page.evaluate(() => { const C = document.querySelector('#bpBody .laR'), c = document.querySelector('#bpBody .gdAir canvas'), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 7; for(let i = 0; i < D.length; i += 4) h = (h * 31 + D[i] * 7 + D[i + 1] * 3 + D[i + 2]) | 0;
  const B = [...C.querySelectorAll('.gdCut')], P = b => { const k = b.querySelector('canvas'); return k.width + 'x' + k.height + [...k.getContext('2d').getImageData(0, 0, k.width, k.height).data].reduce((a, v) => (a * 31 + v) | 0, 7); };
  return { ids: B.map(b => b.dataset.id), on: B.filter(b => b.classList.contains('on') && b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.id), text: C.textContent.replace(/\s+/g, ' ').trim(), names: B.map(b => b.getAttribute('aria-label')), pics: new Set(B.map(P)).size, air: h }; });
const cutOf = () => K(`(()=>{ const d=CAREER.data; return { mow:stadOf(d).mow||'', look:yourLook(d).mow, match:groundOfYours(d).look.mow, funds:d.budget }; })()`);
const own = await cutOf(), head0 = await page.$$('#bpBody .gdS.atP'); await clk('#bpBody .gdAir .gdS.atP'); const cut0 = await gcut(), seen = [];
for(const id of cut0.ids){ await clk(`#bpBody .gdCut[data-id="${id}"]`); const g = await gcut(), m = await cutOf(); seen.push({ id, lit: g.on.join(), air: g.air, mow: m.mow, look: m.look, match: m.match, funds: m.funds }); }
info('the cuts: ' + JSON.stringify({ own, cut0, seen }));
ok(head0.length === 1 && cut0.ids.length === 12 && cut0.pics === 12 && cut0.on.join() === own.look && own.mow === '' && cut0.text === 'The pitch',
  'the pitch on the picture tapped: twelve little pitches, each cut its own way, the one it always had lit (' + own.look + '), and no words but The pitch');
ok(seen.every(s => s.lit === s.id && s.mow === s.id && s.look === s.id && s.match === s.id && s.funds === own.funds) && new Set(seen.map(s => s.air)).size === 12,
  'a tap cuts it that way: lit, the ground from the air changed, the next home match the same, and nothing paid');
// its name only on a press and hold, and the hold cuts nothing
const tipOn = () => page.evaluate(() => { const b = document.querySelector('.hTip.on, #xplTip.on'); return b ? b.textContent : ''; });
const w0 = await page.locator('#bpBody .gdCut[data-id="waves"]').boundingBox(); await page.mouse.click(w0.x + w0.width / 2, w0.y + w0.height / 2); await page.waitForTimeout(150); const tapTip = await tipOn(), tapCut = (await cutOf()).mow;
const a0 = await page.locator('#bpBody .gdCut[data-id="arrows"]').boundingBox(); await page.mouse.move(a0.x + a0.width / 2, a0.y + a0.height / 2); await page.mouse.down(); await page.waitForTimeout(600); const holdTip = await tipOn(); await page.mouse.up(); await page.waitForTimeout(150); const holdCut = (await cutOf()).mow;
info('a tap and a hold: ' + JSON.stringify({ tapTip, tapCut, holdTip, holdCut }));
ok(tapTip === '' && tapCut === 'waves' && holdTip === 'Arrows' && holdCut === 'waves', 'a tap says nothing; a press and hold names it, and doesn\'t cut it');
await clk('#bpBody .gdCut[data-id="rays"]'); await clk('#bpBody .laR .a7Back'); const shut = await page.$$('#bpBody .gdCut');
await tab('Tickets'); const tk = await page.$$('#bpBody .gdS.atP'); await tab('Ground');
r = await K(`(()=>{ const d=CAREER.data, y=yourLook(d), kept=JSON.parse(JSON.stringify(readSave(CAREER.key))), old=JSON.parse(JSON.stringify(d)), bad=JSON.parse(JSON.stringify(d)); delete old.stadium.mow; bad.stadium.mow='zigzag';
  const L=Object.values(d.world.clubs).filter(c=>c.id!==d.clubId), say={};
  for(const m of ['rays','checks']){ stadOf(d).mow=m; say[m]=L.filter(c=>groundOfClub(c,yourLook(d)).look.mow===m).length; } stadOf(d).mow='rays';
  return { kept:stadOf(kept).mow, again:yourLook(kept).mow, old:yourLook(old).mow, bad:yourLook(bad).mow, say }; })()`);
info('kept: ' + JSON.stringify(r));
ok(!shut.length && !tk.length && r.kept === 'rays' && r.again === 'rays', 'BACK: the ground\'s own card; no pitch to tap on TICKETS; the cut is in the save');
ok(r.old === own.look && r.bad === own.look && r.say.rays === 0 && r.say.checks === 0, 'a save from before has the cut it always had (' + r.old + '), and no other club ever has yours');
// the mowers: the old cut ahead of them, the new one behind, and off the far end
await page.emulateMedia({ reducedMotion: 'no-preference' }); await clk('#bpBody .gdAir .gdS.atP');
const roll = await page.evaluate(async () => { const c = () => { const k = document.querySelector('#bpBody .gdAir canvas'), D = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let h = 7; for(let i = 0; i < D.length; i += 4) h = (h * 31 + D[i] * 7 + D[i + 1] * 3 + D[i + 2]) | 0; return h; }, w = t => new Promise(r => setTimeout(r, t));
  const a = c(); document.querySelector('#bpBody .gdCut[data-id="plain"]').click(); await w(300); const m1 = c(); await w(400); const m2 = c(); await w(2200); const z = c(); await w(300); return { a, m1, m2, z, z2: c() }; });
await page.emulateMedia({ reducedMotion: 'reduce' }); const still_ = seen.find(s => s.id === 'plain').air;
info('the mowers: ' + JSON.stringify(roll));
ok(new Set([roll.a, roll.m1, roll.m2, roll.z]).size === 4 && roll.z === roll.z2 && roll.z === still_, 'the mowers drive across it, and leave it cut, the same as with motion off');

// --- THE STADIUM'S SPONSORS: every place, the offers ---------------------------------------------------------------------------
await back(); await open_('stadium'); await tab('Sponsors');
const wkNow = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d); return kPrice([...S.ads,...Object.values(S.deals)].reduce((a,x)=>a+spBaseOf(d,x),0)); })()`);
v = await sp(); const wk0 = await wkNow();
const brd = v.rows.filter(x => /^b\d+$/.test(x.k)), heads = brd.reduce((m, x) => (m[x.g] = (m[x.g] || 0) + 1, m), {});
info('SPONSORS: ' + JSON.stringify(Object.assign({}, v, { rows: v.rows.slice(0, 2).concat(v.rows.slice(-7)), heads, n: v.rows.length })));
ok(v.badge === '' && v.rows.length === 38 && !v.rows.some(x => x.on) && v.wk === wk0 && JSON.stringify(heads) === '{"NORTH BOARD":4,"SOUTH BOARD":4,"EAST BOARD":4,"WEST BOARD":4,"CORNER BOARDS":8,"GOAL BOARDS":8}' && brd.every(x => x.who && x.who !== 'Empty')
   && v.rows.slice(32).map(rs).join(' / ') === 'kit|Empty / N|Empty / S|Empty / E|Empty / W|Empty / ground|Empty' && !v.sign,
  'SPONSORS (v366): every place a row under the board or stand it\'s on -- the 32 board places, each taken, four a stand and eight each at the corners and the goals; the shirt, the four stands\' names and the ground\'s, Empty -- and what\'s sure a week beside them (' + v.wk + '); no offers, no badge');
await K(`(()=>{ const d=CAREER.data; d.spOff=[spOfferFor(d,'kit',new Set()), spOfferFor(d,'N',new Set())]; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody .laRows [data-k="spSel"][data-v="kit"]'); const two = await sp();
await clk('#bpBody .laCard [data-stad="spsign"]'); const signed = await sp();
if(await page.$('#bpBody .laR .a7Back')) await clk('#bpBody .laR .a7Back'); const all1 = await sp(), wk1 = await wkNow();
await clk('#bpBody .laRows [data-k="spSel"][data-v="N"]'); const nOff = (await sp()).card;
await clk('#bpBody .laCard [data-stad="spno"]'); v = await sp();
const by = (x, k) => x.rows.find(r => r.k === k);
info('the offers: ' + JSON.stringify({ two: { badge: two.badge, kit: rs(by(two, 'kit')), N: rs(by(two, 'N')), card: two.card, sign: two.sign }, signed: { badge: signed.badge, kit: rs(by(signed, 'kit')), card: signed.card }, wk1, all: all1.wk, nOff, after: { badge: v.badge, N: rs(by(v, 'N')), card: v.card, sign: v.sign } }));
ok(two.badge === '2' && rs(by(two, 'kit')) === 'kit|Empty|1 OFFER*' && rs(by(two, 'N')) === 'N|Empty|1 OFFER' && two.card.name === 'Shirt' && two.card.offs === 1 && /^TAKE .+ \/ NOT NOW$/.test(two.card.acts) && two.sign === 1,
  'two offers waiting: a red 2 on the SPONSORS tab; the shirt and the North Stand each 1 OFFER; the shirt tapped, its offer in the card, TAKE or NOT NOW');
ok(signed.badge === '1' && by(signed, 'kit').who !== 'Empty' && signed.card.now === by(signed, 'kit').who && /^END IT · PAY \$/.test(signed.card.acts) && all1.wk === wk1 && wk1 !== wk0
   && nOff.name === 'North Stand’s name' && nOff.offs === 1 && /^TAKE .+ \/ NOT NOW$/.test(nOff.acts),
  'TAKE: the shirt\'s deal signed (' + signed.card.now + ' NOW on its card, END IT and its price; ' + wk1 + ' a week in all), the badge 1; the North Stand\'s offer still there');
ok(v.badge === '' && rs(by(v, 'N')) === 'N|Empty*' && v.card.none === 'NO OFFERS YET' && !v.card.acts && !v.sign, 'NOT NOW: the North Stand\'s offer gone, its name Empty, NO OFFERS YET; no badge');

// --- saves --------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, base=JSON.parse(JSON.stringify(d)), mk=(st,seats)=>{ const x=JSON.parse(JSON.stringify(base)); x.stadium=st; if(seats) x.seats=seats; return x; };
  const same=JSON.parse(JSON.stringify(d)); const keep=[stadCap(same), stadOf(same).boards, Object.keys(stadOf(same).got).length===Object.keys(stadOf(d).got).length].join(' ');
  const a=mk({lvl:3, sl:{N:3,S:3,E:3,W:3}, ex:{N:{seats:270,spots:2,n:3}}, ads:[], deals:{}}, {vip:120, box:300, club:90, N:40}), A=stadOf(a);
  const b=mk({lvl:5, boards:16, ads:[], deals:{}}), B=stadOf(b);
  const c=mk({lvl:1, sl:{N:1,S:1}, ads:[], deals:{}}), C=stadOf(c);
  const e=mk(null); delete e.stadium; e.capacity=9000; delete e.fans; const E=stadOf(e);
  return { keep, a:[A.lvl, stadCapOf(A), A.boards, 'sl' in A, 'ex' in A, A.v281, JSON.stringify(a.seats)].join(' '), b:[B.lvl, stadCapOf(B), B.boards, vipSecOf(B).join(''), partHas(B,PART.G5r)?'roof':''].join(' '),
    c:[C.lvl, stadCapOf(C), C.boards].join(' '), e:[E.lvl, stadCapOf(E), vipSecOf(E).join('')].join(' ') }; })()`);
info('saves: ' + JSON.stringify(r));
ok(r.keep === '54400 16 true' && r.a === '3 20400 8 false false 1 {"N":40,"vipN":120}' && r.b === '5 54400 16 NS roof' && r.c === '1 3800 1' && r.e === '4 34400 N',
  'a save keeps its parts; one from before v281 keeps its level with every part it needs built (the Park 20,400, the grand stadium 54,400), at least as many boards as it had (8, 16), its VIP seats and roof; the old executive boxes and members\' club gone; a save from before v103 the level that seated as many');

process.exitCode = rep.finish();
await browser.close();
