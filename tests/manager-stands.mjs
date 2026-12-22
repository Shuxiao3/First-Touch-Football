// FOOTBALL CLASSIC, THE GROUND PART BY PART (v281; a stand of its own v264-v280; layout A v353-v365; the A7 page v366).
// The Stadium's GROUND: the ground drawn from above, each stand and corner a block (built: its name and seats; to build now:
// its price; later: a lock). Beside it the ground's own card -- its seats of what this level can hold, the upgrades left, a
// row each with their seats and cost, what the next level needs first, and LEVEL UP (greyed with why: the parts it needs,
// then the clubhouse, then the money) -- or, a stand tapped, its card: what's built on it, what can be, the one picked and
// BUILD (greyed with why not, or how much is short); BACK, the ground's. The Park (level 3) brings the terraces: the East or
// West 35% fewer seats, the first change free, every change after $50 a seat; covered stands (level 4) the corners, the away
// sections, a VIP section to buy and the ground's name; the grand stadium (level 5) the top tiers, the owner's box (global
// presence), more boards and a roof. The boards go along the stands that have them, in order. A save from before v281 keeps
// its level, with every part it needs built, its VIP seats and at least its boards. The Stadium's SPONSORS: every place a
// sponsor can have, a row each under the board or stand it's on; what's sure a week beside them, or the place tapped: its
// deal and its offers (TAKE, NOT NOW); a red badge on the tab for the offers. On a copy the test can reach.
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
const home = async () => { if(await page.$('#bpBody .laR .a7Back')) await clk('#bpBody .laR .a7Back'); };   // (BACK: the ground's own card)
const stand = async id => { await home(); await clk(`#bpBody .gdGr .gdSt.at${id}`); };                          // (a stand or a corner tapped)
const pick = async id => { await home(); await clk(`#bpBody .laR .gdR[data-v="${id}"]`); };                    // (a part off the ground's list: its stand's card, the part picked)
const row = async id => { await clk(`#bpBody .laR .gdR[data-v="${id}"]`); };                                  // (a part on the card that's up)
const build = async id => { await clk(`#bpBody .laActs [data-stad="part"][data-id="${id}"]`); };               // (the picked part's BUILD)
const up = async () => { await home(); await clk('#bpBody .laActs [data-stad="upgrade"]'); };
// what GROUND shows: the head's chip; the drawing (each stand and corner: built, open to build, locked; its two lines; what's
// lit); the card beside it: the ground's own (its seats of what they could be, how many upgrades are left, a row each, the
// next level's line, LEVEL UP and why not) or a stand's (its name, its line, its seats, its rows, the picked one's button)
const look = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const at = e => [...e.classList].find(c => /^at/.test(c)).slice(2), how = e => ['built', 'open', 'lock'].find(c => e.classList.contains(c)), P = q('.gdGr .gdSt'), C = B.querySelector('.laR .laCard'), b = C.querySelector('.laActs .laBtn'), S = q('.a7Sec', C).map(t), M = document.getElementById('bpMsg');
  return { chip: t(document.getElementById('bpChip')), tab: t(document.querySelector('#bldgPanel .bpTab.on')),
    pic: P.map(e => at(e) + ':' + how(e)).join(' '), blk: Object.fromEntries(P.map(e => [at(e), t(e.querySelector('b')) + '|' + t(e.querySelector('i'))])), lit: P.filter(e => e.classList.contains('on')).map(at).join(' '),
    name: t(C.querySelector('.a7Hd .a7Nm b')), sub: t(C.querySelector('.a7Hd .a7Nm i')), seats: t(C.querySelector('.a7Top')), sec: S,
    rows: q('.gdR', C).map(e => t(e.querySelector('span')) + ' ' + t(e.querySelector('i')) + ' ' + t(e.querySelector('b')) + (e.classList.contains('on') ? ' *' : '')), ids: q('.gdR[data-v]', C).map(e => e.dataset.v).join(' '),
    btn: b ? t(b) + (b.disabled ? ' off' : '') : t(C.querySelector('.laMax')), why: b && b.disabled ? b.dataset.xpl : '', msg: M.classList.contains('on') ? t(M) : '' }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, north:groundOfYours(d).lvl, news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0, next:stadCapNext(S) }; })()`);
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
let a = await look(), s = await st();
info('the bleachers: ' + JSON.stringify({ a, next: s.next }));
const L4 = 'NW:lock N:built NE:lock W:lock E:lock SW:lock S:open SE:lock';
ok(a.tab === 'Ground' && a.chip === 'LEVEL 1 · 1,400 SEATS' && a.pic === L4 && a.blk.N === 'NORTH BLEACHERS|1,400 SEATS' && a.blk.S === 'SOUTH BLEACHERS|$125K' && a.lit === '' && s.next === 5400,
  'GROUND (v366, the A7 page): LEVEL 1 · 1,400 SEATS by the title; the ground from above, bigger -- the North bleachers built (1,400 seats), the South to build ($125K), the rest locked');
ok(/^1,400 ?SEATS ?of 3,800$/.test(a.seats) && /^UPGRADES AT THIS LEVEL ?4 LEFT$/.test(a.sec[0]) && a.rows.join(' / ') === 'South bleachers +1,400 $125K / North extension +500 $80K / South extension +500 $80K / South ad board 2 ads $50K'
   && /^LEVEL 2 · FOUR STANDS ?3 TO BUILD$/.test(a.sec[1]) && a.btn === 'LEVEL UP · $500K off' && a.why === 'First build 3 more parts: the South bleachers and the North extension and the rest.',
  'nobody tapped: the ground\'s card -- 1,400 seats of the 3,800 this level can hold; the four upgrades left, a row each, what it needs first; LEVEL 2 · FOUR STANDS, 3 TO BUILD, LEVEL UP greyed till they are (' + a.why + ')');
await pick('S1x'); const sx = await look();
await row('S1b'); const sb = await look();
info('the South\'s extension and board: ' + JSON.stringify({ sx, sb }));
ok(sx.lit === 'S' && sx.name === 'South Bleachers' && sx.rows.join(' / ') === 'Bleachers +1,400 $125K / Ad board 2 ads $50K / Extension +500 $80K *' && sx.btn === 'BUILD · $80K off' && sx.why === 'Build the South Bleachers first.' && sb.btn === 'BUILD · $50K off' && sb.why === sx.why,
  'an upgrade tapped in that list: its stand lit and its card up, the part picked; the South\'s extension ($80K) and its board ($50K) greyed till it\'s built: "Build the South Bleachers first."');

// --- A STAND TAPPED: what's on it and what can be; a part bought ------------------------------------------------------------------
await stand('N'); const n0 = await look();
await build('N1x'); s = await st(); a = await look();
info('the North extension: ' + JSON.stringify({ n0, s, a }));
ok(n0.lit === 'N' && n0.name === 'North Bleachers' && n0.rows.join(' / ') === 'Bleachers 1,400 BUILT / Ad board 2 ads BUILT / Extension +500 $80K *' && n0.btn === 'BUILD · $80K',
  'the North bleachers tapped: what\'s built on them (1,400 seats, an ad board) and what can be, the next one picked (Extension, +500, BUILD · $80K)');
ok(s.budget === 1920000 && s.cap === 1900 && s.bld === -80000 && s.news === 'Stand Town build the North extension at Stand Park: 500 more seats, room for 1,900.'
   && a.chip === 'LEVEL 1 · 1,900 SEATS' && a.blk.N === 'NORTH BLEACHERS|1,900 SEATS' && a.name === 'North Bleachers' && a.rows.join(' / ') === 'Bleachers 1,400 BUILT / Extension 500 BUILT / Ad board 2 ads BUILT' && !a.btn,
  'BUILD: the North extension, $80,000, 500 seats more (1,900 on the stand and by the title), in the papers and the books\' building; the card stays, all of it BUILT');
await stand('S'); const south0 = await look();
await build('S1'); const south1 = await look();
await row('S1b'); await build('S1b'); s = await st(); const nb = s.news;
await stand('SE'); const ext0 = await look();
await home(); await pick('S1x'); await build('S1x'); s = await st(); a = await look();
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building and decorating<\\/span><b[^>]*>-\\$335,000</.test(h), other:/Anything else/.test(h) }; })()`);
await home(); const ready = await look();
info('the South bleachers: ' + JSON.stringify({ south0, south1, ext0, s, nb, a, ready, books }));
ok(south0.btn === 'BUILD · $125K' && /^Bleachers .*\*$/.test(south0.rows[0]) && south1.blk.S === 'SOUTH BLEACHERS|1,400 SEATS' && south1.btn === 'BUILD · $80K' && /^Extension .*\*$/.test(south1.rows[2]),
  'the South tapped: its bleachers picked ($125K); built, the next it needs picked by itself (the extension, $80K)');
ok(ext0.lit === 'SE' && ext0.name === 'South-east corner' && ext0.sub === 'Comes with level 4' && ext0.rows.join() === 'Corner stand +2,000 $500K' && !ext0.btn,
  'a corner not to come till level 4: its card says so, and what it will bring (+2,000 seats, $500K), nothing to tap');
ok(nb === 'Stand Park: an ad board on the South bleachers; 2 ad boards round the pitch, places for 4 sponsors.' && s.cap === 3800 && s.boards === 2 && s.budget === 1665000
   && a.blk.S === 'SOUTH BLEACHERS|1,900 SEATS' && books.bld && !books.other,
  'the South bleachers, its board and its extension: 3,800 seats, 2 boards ("' + nb + '"); the week\'s money says Building and decorating -$335,000 and nothing else unaccounted');

// --- LEVEL UP: four stands ------------------------------------------------------------------------------------------------
await up(); s = await st(); a = await look();
info('four stands: ' + JSON.stringify({ s, a }));
ok(/^3,800 ?SEATS ?of 3,800$/.test(ready.seats) && /ALL BUILT$/.test(ready.sec[0]) && !ready.rows.length && ready.btn === 'LEVEL UP · $500K' && !ready.why, 'all of it built (3,800 of 3,800, ALL BUILT): LEVEL UP · $500K');
ok(s.lvl === 2 && s.budget === 1165000 && s.cap === 5400 && s.boards === 2 && s.north === 2 && s.bld === -835000 && s.news === 'Stand Town build Stand Park up to level 2 (Four stands): room for 5,400.'
   && a.chip === 'LEVEL 2 · 5,400 SEATS' && a.pic === 'NW:lock N:built NE:lock W:open E:open SW:lock S:built SE:lock' && a.blk.W === 'WEST STAND|$200K' && a.blk.N === 'NORTH STAND|2,700 SEATS'
   && /^LEVEL 3 · PARK ?6 TO BUILD$/.test(a.sec[1]) && a.ids === 'E2 W2 E2x W2x N2x S2x E2b W2b' && s.next === 13700,
  'LEVEL UP, $500,000: four stands -- the North and South rebuilt as stands (5,400 seats), by their names now (NORTH STAND), the East and West to build ($200K); the match\'s ground with it; the six the Park needs first in the list, then two boards; in the books\' building');
// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await stand('E'); a = await look();
const poor = { name: a.name, btn: a.btn, why: a.why, err: await K(`partBuy(CAREER.data,'E2')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await home(); const ids = (await look()).ids.split(' '), whys = {};
for(const id of ids){ await pick(id); const p = await look(); whys[id] = p.btn.endsWith(' off') ? p.why : 'ON ' + p.btn; }
const owe = { err: await K(`partBlock(CAREER.data,'E2')`), same: await K(`BOARD_NO`), want: await K(`Object.fromEntries(${JSON.stringify(ids)}.map(id=>[id,partBlock(CAREER.data,id)]))`), whys };
info('no money: ' + JSON.stringify({ poor, owe }));
ok(poor.name === 'East Stand' && poor.btn === '$199K SHORT off' && poor.why === 'Not enough budget: it costs $200,000.' && poor.err === 'Not enough budget: it costs $200,000.'
   && owe.err === owe.same && ids.length === 8 && JSON.stringify(whys) === JSON.stringify(owe.want) && ['E2', 'W2', 'N2x', 'S2x'].every(id => whys[id] === owe.same),
  '$1,000: the East Stand\'s button says how much is short ($199K) and is greyed, a hold saying what it costs; over what the club may owe, every part\'s BUILD greyed (' + ids.length + ' of them), the board\'s no on each but those that wait for their stand');
await K(`(()=>{ const d=CAREER.data; d.budget=1120000; for(const id of ['E2','W2','E2x','W2x','N2x','S2x']) partBuy(d,id); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await home(); s = await st(); a = await look();
const clubWhy = await K(`stadBlock(CAREER.data)`), cabin = await K(`CLUB_LV[2].n.toLowerCase()`), cabinS = await K(`clubShort(2)`);
info('the clubhouse: ' + JSON.stringify({ s, sec: a.sec, seats: a.seats, btn: a.btn, why: a.why, clubWhy, cabinS }));
ok(s.cap === 10200 && s.budget === 220000 && clubWhy === 'That needs clubhouse 2 (' + cabin + ').' && ['N', 'S', 'E', 'W'].every(k => /SEATS$|^\w+ STAND\|[\d,]+$/.test(a.blk[k]))
   && a.sec[1].replace(/ ?NEEDS/, ' NEEDS') === 'LEVEL 3 · PARK NEEDS ' + cabinS && a.btn === 'LEVEL UP · $900K off' && a.why === clubWhy,
  'the six bought: 10,200 seats, four stands; the Park waits for clubhouse 2: NEEDS ' + cabinS + ' over LEVEL UP, greyed (' + clubWhy + ')');

// --- THE PARK: the second tiers, a stand's name, the terraces -----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=5000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); s = await st(); a = await look();
const open3 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`), need3 = await K(`gLeft(stadOf(CAREER.data)).filter(p=>p.need).map(p=>p.id).sort().join()`);
info('the Park: ' + JSON.stringify({ s, chip: a.chip, sec: a.sec, ids: a.ids, need3, open3 }));
ok(s.lvl === 3 && s.cap === 13700 && s.seats === 'N:7000,S:3500,E:1600,W:1600' && a.chip === 'LEVEL 3 · 13,700 SEATS' && /^LEVEL 4 · COVERED( STANDS)? ?3 TO BUILD$/.test(a.sec[1]) && need3 === 'E3,S3,W3' && a.ids.split(' ').slice(0, 3).sort().join() === need3 && open3 === 'N:1 S:0 E:0 W:0 ground:0',
  'the Park ($900,000): the North\'s second tier with it (13,700 seats), each stand its own price; three more to build, the other three second tiers, first in the list; the North\'s name open to sponsors, the rest once they have their second tier');
await stand('E'); const e0 = await look();
await build('E3'); const e1 = await look();
await row('E3t'); const t1 = await look();
const loy0 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .laActs [data-stad="terr"][data-id="E"]');
const s2 = await st(), loy1 = await K(`loySettle(CAREER.data)`); await row('E3t'); const e2 = await look();
await clk('#bpBody .laActs [data-stad="terr"][data-id="E"]');
s = await st(); await row('E3t'); a = await look();
info('the East: ' + JSON.stringify({ e0: { rows: e0.rows, btn: e0.btn }, e1: { blk: e1.blk.E, rows: e1.rows, btn: e1.btn }, t1: { btn: t1.btn, rows: t1.rows }, e2: { blk: e2.blk.E, btn: e2.btn, rows: e2.rows }, s2, s, a: { blk: a.blk.E, btn: a.btn, rows: a.rows }, loy0, loy1 }));
ok(e0.rows.join(' / ') === 'Stand 1,600 BUILT / Ad board 2 ads $70K / Second tier +1,600 $350K * / Ads behind the goal 2 ads $100K' && e0.btn === 'BUILD · $350K' && e1.blk.E === 'EAST STAND|3,200' && e1.rows[1] === 'Second tier 1,600 BUILT' && e1.rows.some(x => /^Terrace −1,120 FREE/.test(x)) && t1.btn === 'MAKE IT A TERRACE · FREE' && !t1.why,
  'the East Stand at the Park: its second tier picked first, $350K; its two boards ($70K, and behind the goal $100K, a name each); the tier built, 3,200 seats and a terrace offered, FREE the first time (1,120 fewer places)');
ok(e2.blk.E === 'EAST STAND|2,080' && e2.btn === 'PUT SEATS BACK · $160K' && e2.rows[0] === 'Terrace 1,040 BUILT' && s2.budget === s.budget + 160000
   && s2.news === 'The East Stand at Stand Park is a terrace now: 2,080 standing, cheaper, and the loudest end of the ground.' && loy1 === loy0 + 3,
  'the East a terrace, free: 2,080 of its 3,200 (65%); the loyalty settles 3 higher; back to seats $160,000 ($50 a seat, v359)');
ok(s.cap === 13700 + 1600 && a.blk.E === 'EAST STAND|3,200' && a.btn === 'MAKE IT A TERRACE · $160K' && s.news === 'The East Stand at Stand Park has its seats back: 3,200 of them.',
  'seated again for $160,000: 3,200 seats; a terrace again would cost the same');
// (a stand's name for a sponsor: the Stadium's SPONSORS, a row each -- open once it has its second tier)
await tab('Sponsors'); let v = await sp(); await tab('Ground');
const names = v.rows.filter(x => ['N', 'S', 'E', 'W', 'ground'].includes(x.k));
info('the names at the Park: ' + JSON.stringify(names.map(x => rs(x) + ' (' + x.g + ' / ' + x.nm + ')')));
ok(names.map(rs).join(' / ') === 'N|Empty / S||NEEDS ITS 2ND TIER lock / E|Empty / W||NEEDS ITS 2ND TIER lock / ground||NEEDS LEVEL 4 lock' && names.slice(0, 4).every(x => x.g === 'STAND NAMES') && names[4].g === 'GROUND NAME',
  'SPONSORS at the Park: under STAND NAMES the North\'s and the East\'s Empty (their second tiers built), the South\'s and West\'s locked till theirs, the ground\'s till level 4');

// --- COVERED STANDS: the corners, the away sections, the VIP section, the ground's name ----------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['S3','W3']) partBuy(d,id); d.lv.club=3; d.budget=20000000; MGUI.part=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); s = await st(); a = await look();
const open4 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('covered stands: ' + JSON.stringify({ s, a, open4 }));
ok(s.lvl === 4 && s.cap === 26400 && s.seats === 'N:8700,S:8700,E:4200,W:4200,away:600' && a.chip === 'LEVEL 4 · 26,400 SEATS' && /^LEVEL 5 · GRAND STADIUM ?4 TO BUILD$/.test(a.sec[1]) && a.pic === 'NW:open N:built NE:open W:built E:built SW:open S:built SE:open'
   && ['NW', 'NE', 'SW', 'SE'].every(c => a.blk[c] === '|$500K') && a.rows.slice(0, 4).join(' / ') === 'NE corner +2,000 $500K / NW corner +2,000 $500K / SE corner +2,000 $500K / SW corner +2,000 $500K' && new Set(a.rows.map(x => x.replace(/ (\+|\d+ (ads|VIP)).*/, ''))).size === a.rows.length && open4 === 'N:1 S:1 E:1 W:1 ground:1',
  'covered stands ($7M): every stand rebuilt under cover (26,400), the away sections in the North and South (300 each, at the going rate), the four corners to build ($500K each, first in the list), no two rows the same name, the ground\'s name open to sponsors');
await stand('SW'); const c0 = await look();
await stand('NE'); await build('NE4'); s = await st(); a = await look();
info('the corners: ' + JSON.stringify({ c0: { lit: c0.lit, name: c0.name, rows: c0.rows, btn: c0.btn }, s, pic: a.pic, ne: a.blk.NE, name: a.name, rows: a.rows }));
ok(c0.lit === 'SW' && c0.name === 'South-west corner' && c0.rows.join() === 'Corner stand +2,000 $500K *' && c0.btn === 'BUILD · $500K'
   && s.cap === 28400 && a.pic === 'NW:open N:built NE:built W:built E:built SW:open S:built SE:open' && a.blk.NE === '|2,000' && a.rows.join() === 'Corner stand 2,000 BUILT' && s.news === 'Stand Town build the North-east corner at Stand Park: 2,000 more seats, room for 28,400.',
  'a corner tapped: its own part (the south-west, +2,000, $500K); the north-east built, its 2,000 seats on the drawing');
await pick('N4v'); const vip0 = await look();
await build('N4v'); s = await st();
info('the VIP section: ' + JSON.stringify({ rows: vip0.rows, btn: vip0.btn, s }));
ok(vip0.name === 'North Stand' && vip0.rows.includes('VIP section 600 VIP $1.5M *') && vip0.rows.includes('Away section 300 BUILT') && vip0.btn === 'BUILD · $1.5M'
   && s.seats === 'N:8100,S:8700,E:4200,W:4200,C:2000,vipN:600,away:600' && /^Stand Town open the North VIP section at Stand Park: 600 seats at four times the going rate\.$/.test(s.news),
  'the North VIP section ($1.5M, 600 VIP): 600 of the North\'s seats at four times the going rate');

// --- THE GRAND STADIUM: the top tiers, the owner's box, the boards, the roof ----------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['NW4','SE4','SW4']) partBuy(d,id); d.lv.club=4; d.budget=100000000; MGUI.part=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await up(); s = await st(); a = await look();
const box = await K(`(()=>{ const d=CAREER.data, a=presTarget(d); partBuy(d,'N5o'); return [a, presTarget(d), (d.news[0]||{}).t]; })()`);
const roof = await K(`(()=>{ const d=CAREER.data; for(const id of ['E2b','W2b','E3b','W3b','N3b','S3b','G5b','C5b','G5r','S5v']) partBuy(d,id); const S=stadOf(d); return { boards:S.boards, G:standBoards(S,'G'), C:standBoards(S,'C'), news:d.news.slice(0,4).map(n=>n.t) }; })()`);
const corner = await K(`standSeats(stadOf(CAREER.data),'C')/4`);
await K(`paintBuilding()`); await page.waitForTimeout(80); await home(); a = await look();
info('the grand stadium: ' + JSON.stringify({ s, box, roof, corner, a }));
ok(s.lvl === 5 && s.cap === 54400 && s.north === 5 && corner === 3050 && a.chip === 'LEVEL 5 · 54,400 SEATS' && !/open|lock/.test(a.pic) && a.btn === 'AS BIG AS IT GETS',
  'the grand stadium ($50M): the top tiers, the corners\' among them (54,400; a corner 3,050); AS BIG AS IT GETS');
ok(box[1] === box[0] + 4 && box[2] === 'Stand Town build an owner’s box at Stand Park: the club’s name goes further round the world.'
   && roof.boards === 16 && roof.G === 4 && roof.C === 4 && roof.news.includes('Stand Town put a roof over Stand Park.') && roof.news.includes('Stand Park: ads by the goals, as on TV; 12 ad boards round the pitch, places for 24 sponsors.'),
  'the owner\'s box: global presence heads 4 higher; the ads by the goals and at the corners, four each (16 boards); a roof');

// --- the boards along the stands ----------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), taken=new Set(), err=[]; let at16='', o17=null; for(let i=0;i<33;i++){ const o=spOfferFor(d,'board',taken); taken.add(o.sp.short); d.spOff.push(o); err.push(spSign(d,o.id)); if(i===31) at16=S.ads.map(a=>a.at).join(''); o17=o; }   /* (v349: two to a board, 32 places) */
  const n17=S.ads.length, in17=S.ads.some(a=>a.sp.name===o17.sp.name), early=/deal for .* early for /.test((d.news[1]||{}).t||'');
  const at=at16; for(const x of S.ads) delete x.at; const again=stadOf(d).ads.map(a=>a.at).join(''); mgSave(d); return { at, again, last:err.pop(), ok:err.every(e=>!e), pic:groundOfYours(d).boards.length, n17, in17, early }; })()`);
info('the boards: ' + JSON.stringify(r));
ok(r.at === 'NNNNSSSSEEEEWWWWCCCCCCCCGGGGGGGG' && r.again === r.at && r.ok && r.last === null && r.n17 === 32 && r.in17 && r.early && r.pic === 16,
  'a board signed goes along the first stand with a bare place, two to a board (v349): the North, South, East and West four each, the corners eight, by the goals eight; a thirty-third takes the place of one whose deal it ends early (v305), still 32; a save\'s boards put along them as it\'s read; the match shows all 16 boards');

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
