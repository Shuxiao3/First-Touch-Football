// FOOTBALL CLASSIC, THE GROUND PART BY PART (v281; a stand of its own v264-v280; v353 layout A's GROUND). The Stadium's
// GROUND: the ground drawn from above, each stand a block (built: its name and seats; to build now: its price; later: a
// lock), the corners (the extensions, then the corner stands), the ad boards along the North and South; a tap on one, its
// part in the card at the top right (what it adds, NEEDED or BUILT, BUILD and its price, greyed with why not); under it the
// next level's card: its parts, the NEEDED first, how many of them are built, and LEVEL UP (greyed with why: the parts it
// needs, then the clubhouse, then the money); what comes with a level is built at once. The Park (level 3) brings the
// terraces: the East or West 35% fewer seats, the first change free, every change after $50 a seat; covered stands (level
// 4) the corners, the away sections, a VIP section to buy and the ground's name; the grand stadium (level 5) the top
// tiers, the owner's box (global presence), more boards and a roof. The boards go along the stands that have them, in
// order. Not the money, or over what the board lets the club owe, and the button says why. A save from before v281 keeps
// its level, with every part it needs built, its VIP seats and at least its boards. The Stadium's SPONSORS: every place a
// sponsor can have, a row each (ALL, TAKEN, OPEN), what they pay a week at the top; the place picked in the card, its deal
// or its offers (TAKE, NOT NOW); a red badge on the tab for the offers. On a copy the test can reach.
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
const tap = async sel => { await page.click(sel); await page.waitForTimeout(150); };
const clk = async sel => { await page.evaluate(s => document.querySelector(s).click(), sel); await page.waitForTimeout(150); };   // (a row or a button, wherever the list has scrolled)
const pick = async id => { await clk(`#bpBody .laPrs .laPr[data-v="${id}"]`); };   // (a part off the level's card)
const build = async id => { await clk(`#bpBody .laPart [data-stad="part"][data-id="${id}"]`); };   // (the picked part's BUILD)
// what GROUND shows: the head's chip; the drawing (each stand and corner: built, open to build, lock, none; its two lines),
// the ad boards' strips, what's lit; the picked part's card (its name, its chips, its button and why it's greyed); the
// level's card (its head, its parts: ✓ built, name, price, opt for one it doesn't need, * picked; LEVEL UP and why not)
const look = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const pos = e => [...e.classList].find(c => /^(n|s|e|w|nw|ne|sw|se|an|as)$/.test(c)), how = e => ['built', 'open', 'lock', 'none', 'offers'].find(c => e.classList.contains(c)) || 'built';
  const P = B.querySelector('.laPart'), pb = P && P.querySelector('.laBtn'), L = B.querySelector('.laLv'), hd = L && L.querySelector('.laLvHd'), lb = L && L.querySelector(':scope > .laBtn'), em = hd && hd.querySelector('em'), M = document.getElementById('bpMsg');
  return { chip: t(document.getElementById('bpChip')), tab: t(document.querySelector('#bldgPanel .bpTab.on')),
    stands: q('.laGround .laSt:not(.c)').map(e => pos(e) + ':' + how(e)).join(' '), corners: q('.laGround .laSt.c').map(e => pos(e) + ':' + how(e)).join(' '),
    blk: Object.fromEntries(q('.laGround .laSt').map(e => [pos(e), t(e.querySelector('b')) + '|' + t(e.querySelector('i'))])),
    lockWhy: Object.fromEntries(q('.laGround .laSt.lock').map(e => [pos(e), e.dataset.xpl])),
    ads: q('.laGround .laAds').map(e => pos(e) + ':' + how(e) + ':' + t(e)).join(' / '), lit: q('.laGround .on').map(pos).join(' '),
    part: P ? { name: t(P.querySelector(':scope > b')), chips: q('.laChips span', P).map(t).join(','), btn: pb ? t(pb) + (pb.disabled ? ' off' : '') : '', why: pb && pb.disabled ? pb.dataset.xpl : '', xpl: P.dataset.xpl || '' } : null,
    hd: hd ? [t(hd.querySelector('span')), t(em), t(hd.querySelector(':scope > b'))].filter(Boolean).join('|') : null, hdWhy: em ? em.dataset.xpl : '',
    parts: q('.laPrs .laPr').map(e => (e.classList.contains('done') ? '✓ ' : '') + t(e.querySelector('span')) + ' ' + t(e.querySelector('b')) + (e.classList.contains('opt') && !e.classList.contains('done') ? ' opt' : '') + (e.classList.contains('on') ? ' *' : '')),
    need: q('.laPrs .laPr:not(.opt)').map(e => e.dataset.v + (e.classList.contains('done') ? '✓' : '')).join(' '),   // (the parts it needs, by their ids, ✓ built)
    go: lb ? t(lb) + (lb.disabled ? ' off' : '') : t(L && L.querySelector('.laMax')), goWhy: lb && lb.disabled ? lb.dataset.xpl : '',
    msg: M.classList.contains('on') ? t(M) : '' }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, north:groundOfYours(d).lvl, news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0, next:stadCapNext(S) }; })()`);
// SPONSORS: the tab's badge, the list's chips and its $/wk, its rows (the place by its key -- data-v: kit, N, S, E, W,
// ground, a board's b<n> or free<stand><n> -- its name, who has it or the offers; * picked, lock), the card (its name and
// line, the offers in it, what's empty, its buttons). (The places' names in the rows are getting shorter, NORTH and a line
// under it: the rows are read by their keys, a name only by the word it starts with.)
const sp = () => page.evaluate(() => { const B = document.getElementById('bpBody'), t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', q = (s, r = B) => [...r.querySelectorAll(s)], C = B.querySelector('.laR .laCard');
  return { badge: document.querySelector('#bldgPanel .bpTab[data-tab="Sponsors"]').dataset.n || '', chips: q('.laTop .laChip').map(e => t(e) + (e.classList.contains('on') ? '*' : '')).join(' / '), wk: t(B.querySelector('.laTop .laRightT')),
    rows: q('.laRows .laRow[data-k="spSel"]').map(r => ({ k: r.dataset.v, nm: t(r.querySelector('.laNm b')), who: t(r.querySelector('.laSp')), on: r.classList.contains('on'), lock: r.classList.contains('lock') })),
    card: C ? { name: t(C.querySelector('.laWho b')), sub: t(C.querySelector('.laWho i')), offs: q('.laOff', C).length, none: t(C.querySelector('.laNone')), acts: q('.laActs .laBtn', C).map(e => t(e) + (e.disabled ? ' off' : '')).join(' / ') } : null,
    sign: B.querySelectorAll('[data-stad="spsign"]').length }; });
const rs = x => x.k + '|' + x.who + (x.on ? '*' : '') + (x.lock ? ' lock' : '');   // (a row in short: its key, who has it or what's offered)
const SP_WORD = { N: 'NORTH', S: 'SOUTH', E: 'EAST', W: 'WEST', C: 'CORNER', G: 'GOAL', ground: 'GROUND', kit: 'SHIRT' }, word = (x, at) => x.nm.startsWith(SP_WORD[at || x.k]);   // (the word a place's name starts with)

// --- THE BLEACHERS --------------------------------------------------------------------------------------------------------
await open_('stadium'); await tab('Ground');
let a = await look(), s = await st();
info('the bleachers: ' + JSON.stringify({ a, next: s.next }));
ok(a.tab === 'Ground' && a.chip === 'LEVEL 1 · 1,400 SEATS' && a.stands === 'n:built w:lock e:lock s:open' && a.corners === 'nw:none ne:open sw:none se:open'
   && a.blk.n === 'NORTH BLEACHERS|1,400 SEATS' && a.blk.s === 'SOUTH BLEACHERS|$125K' && a.blk.ne === 'N. EXTENSION|$80K' && a.blk.se === 'S. EXTENSION|$80K'
   && a.lockWhy.w === 'West Stand comes with the four stands (level 2).' && a.lockWhy.e === 'East Stand comes with the four stands (level 2).'
   && a.ads === 'an:built:2 FREE / as:open:AD BOARD · $50K' && s.next === 5400,
  'GROUND (v353): LEVEL 1 · 1,400 SEATS by the title (v359: 1,500 in v354-v358, 900 before); the ground from above -- the North bleachers built (1,400 seats), the South to build ($125K), the North and South extensions ($80K) at the corners, the East and West locked till the four stands; the North\'s ad board, two places FREE (v349: two to a board), one to build on the South; the four stands would seat 5,400');
ok(a.lit === 's' && a.part && a.part.name === 'South bleachers' && a.part.chips === '+1,400 SEATS,NEEDED' && a.part.btn === 'BUILD · $125K' && a.part.xpl === 'South bleachers: 1,400 more seats. The next level needs it built.'
   && a.hd === 'LEVEL 2 · 4 STANDS|0/3' && a.parts.join(' / ') === 'South bleachers $125K * / North extension $80K / South extension $80K / An ad board on the South bleachers $50K opt'
   && a.go === 'LEVEL UP · $500K off' && a.goWhy === 'First build 3 more parts: the South bleachers and the North extension and the rest.',
  'the first NEEDED part picked and lit: the South bleachers, +1,400 SEATS, NEEDED, BUILD · $125K; the level card: LEVEL 2 · 4 STANDS, 0 of the 3 it needs, the NEEDED first, then the board; LEVEL UP greyed till the three are built (' + a.goWhy + ')');
await pick('S1x'); const sx = (await look()).part;
await pick('S1b'); const sb = (await look()).part;
info('the South\'s extension and board: ' + JSON.stringify({ sx, sb }));
ok(sx.name === 'South extension' && sx.btn === 'BUILD · $80K off' && sx.why === 'Build the South Bleachers first.' && sb.name === 'An ad board on the South bleachers' && sb.chips === '+1 BOARD' && sb.btn === 'BUILD · $50K off' && sb.why === 'Build the South Bleachers first.',
  'the South\'s extension ($80K) and its board ($50K) greyed till it\'s built: "Build the South Bleachers first."');

// --- A STAND TAPPED: its next part; a part bought -----------------------------------------------------------------------------
await tap('#bpBody .laGround .laSt.n');
a = await look(); const n0 = a;
await build('N1x');
s = await st(); a = await look();
info('the North extension: ' + JSON.stringify({ n0: { lit: n0.lit, part: n0.part }, s, a: { chip: a.chip, blk: a.blk.n, corners: a.corners, part: a.part, hd: a.hd, parts: a.parts } }));
ok(n0.lit === 'n ne' && n0.part.name === 'North extension' && n0.part.chips === '+500 SEATS,NEEDED' && n0.part.btn === 'BUILD · $80K' && n0.parts[1] === 'North extension $80K *',
  'the North bleachers tapped: its next part in the card, the North extension (+500 SEATS, NEEDED, BUILD · $80K), lit on the drawing and the level card');
ok(s.budget === 1920000 && s.cap === 1900 && s.bld === -80000 && s.news === 'Stand Town build the North extension at Stand Park: 500 more seats, room for 1,900.'
   && a.chip === 'LEVEL 1 · 1,900 SEATS' && a.blk.n === 'NORTH BLEACHERS|1,900 SEATS' && a.corners === 'nw:none ne:none sw:none se:open'
   && a.part.name === 'North extension' && a.part.chips === '+500 SEATS,BUILT' && a.part.btn === 'BUILT off' && a.hd === 'LEVEL 2 · 4 STANDS|1/3' && a.parts.includes('✓ North extension BUILT *'),
  'BUILD: the North extension, $80,000, 500 seats more (1,900 on the stand and by the title), in the papers and the books\' building; the card stays on it, BUILT; 1 of the 3');
await tap('#bpBody .laGround .laSt.s'); a = await look();
const south0 = a;
await build('S1');
await tap('#bpBody .laGround .laAds.as'); const board0 = (await look()).part;
await build('S1b');
s = await st(); const nb = s.news;
await tap('#bpBody .laGround .laSt.c.se'); const ext0 = (await look()).part;
await build('S1x');
s = await st(); a = await look();
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building and decorating<\\/span><b[^>]*>-\\$335,000</.test(h), other:/Anything else/.test(h) }; })()`);
info('the South bleachers: ' + JSON.stringify({ south0: { lit: south0.lit, part: south0.part, ads: south0.ads }, board0, ext0, s, nb, a: { blk: a.blk.s, ads: a.ads, corners: a.corners, hd: a.hd }, books }));
ok(south0.lit === 's' && south0.part.name === 'South bleachers' && south0.part.btn === 'BUILD · $125K' && board0.name === 'An ad board on the South bleachers' && board0.btn === 'BUILD · $50K'
   && ext0.name === 'South extension' && ext0.btn === 'BUILD · $80K',
  'the South tapped: its bleachers ($125K); once they\'re built, its ad board ($50K, the strip by the pitch) and its extension ($80K, the corner) to build');
ok(nb === 'Stand Park: an ad board on the South bleachers; 2 ad boards round the pitch, places for 4 sponsors.' && s.cap === 3800 && s.boards === 2 && s.budget === 1665000
   && a.blk.s === 'SOUTH BLEACHERS|1,900 SEATS' && a.ads === 'an:built:2 FREE / as:built:2 FREE' && a.corners === 'nw:none ne:none sw:none se:none' && books.bld && !books.other,
  'the South bleachers, its board and its extension: 3,800 seats, 2 boards ("' + nb + '"), two places FREE on each; the week\'s money says Building and decorating -$335,000 and nothing else unaccounted');

// --- LEVEL UP: four stands ------------------------------------------------------------------------------------------------
const ready = a;
await clk('#bpBody .laLv [data-stad="upgrade"]');
s = await st(); a = await look();
const cn2 = await page.$$eval('#bpBody .laGround .laSt.c', ns => ns.map(n => [...n.classList].find(c => c.length === 2) + ':' + n.dataset.v + ':' + n.textContent.trim()).join(' / '));   // (the corners at four stands: which part each picks)
info('four stands: ' + JSON.stringify({ ready: { hd: ready.hd, go: ready.go }, s, a, cn2 }));
ok(ready.hd === 'LEVEL 2 · 4 STANDS|3/3' && ready.go === 'LEVEL UP · $500K' && !ready.goWhy, 'the needed built (3 of 3): LEVEL UP · $500K');
ok(s.lvl === 2 && s.budget === 1165000 && s.cap === 5400 && s.boards === 2 && s.north === 2 && s.bld === -835000 && s.news === 'Stand Town build Stand Park up to level 2 (Four stands): room for 5,400.'
   && a.chip === 'LEVEL 2 · 5,400 SEATS' && a.stands === 'n:built w:open e:open s:built' && a.blk.w === 'WEST STAND|$200K' && a.blk.n === 'NORTH STAND|2,700 SEATS' && a.ads === 'an:built:2 FREE / as:built:2 FREE'
   && /^LEVEL 3 · PARK\|/.test(a.hd) && a.parts.length === 8 && a.parts.slice(0, 6).every(p => !/opt|✓/.test(p)) && a.parts.slice(6).every(p => / opt$/.test(p)) && s.next === 13700,
  'LEVEL UP, $500,000: four stands -- the North and South rebuilt as stands (5,400 seats), by their names now (NORTH STAND), the East and West to build ($200K); the match\'s ground with it; the level card the Park\'s, the six NEEDED first, then two boards; in the books\' building');

// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await tap('#bpBody .laGround .laSt.e'); a = await look();
const poor = { part: a.part, err: await K(`partBuy(CAREER.data,'E2')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
const ids = await page.$$eval('#bpBody .laPrs .laPr:not(.done)', ns => ns.map(n => n.dataset.v)), whys = {};
for(const id of ids){ await pick(id); const p = (await look()).part; whys[id] = p.btn.endsWith(' off') ? p.why : 'ON ' + p.btn; }
const owe = { err: await K(`partBlock(CAREER.data,'E2')`), same: await K(`BOARD_NO`), want: await K(`Object.fromEntries(${JSON.stringify(ids)}.map(id=>[id,partBlock(CAREER.data,id)]))`), whys };
info('no money: ' + JSON.stringify({ poor, owe }));
ok(poor.part.name === 'East Stand' && poor.part.btn === 'BUILD · $200K off' && poor.part.why === 'Not enough budget: it costs $200,000.' && poor.err === 'Not enough budget: it costs $200,000.'
   && owe.err === owe.same && ids.length === 8 && JSON.stringify(whys) === JSON.stringify(owe.want) && ['E2', 'W2', 'N2x', 'S2x'].every(id => whys[id] === owe.same),
  '$1,000: the East Stand\'s BUILD greyed, saying what it costs; over what the club may owe, every part\'s BUILD greyed (' + ids.length + ' of them), the board\'s no on each but those that wait for their stand');
await K(`(()=>{ const d=CAREER.data; d.budget=1120000; for(const id of ['E2','W2','E2x','W2x','N2x','S2x']) partBuy(d,id); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
s = await st(); a = await look();
const clubWhy = await K(`stadBlock(CAREER.data)`), cabin = await K(`CLUB_LV[2].n.toLowerCase()`), cabinS = await K(`clubShort(2)`);
info('the clubhouse: ' + JSON.stringify({ s, hd: a.hd, hdWhy: a.hdWhy, go: a.go, goWhy: a.goWhy, clubWhy }));
ok(s.cap === 10200 && s.budget === 220000 && clubWhy === 'That needs clubhouse 2 (' + cabin + ').' && a.stands === 'n:built w:built e:built s:built'
   && a.hd === 'LEVEL 3 · PARK|NEEDS ' + cabinS + '|6/6' && a.hdWhy === 'Level 3 needs clubhouse 2 (' + cabin + ').' && a.go === 'LEVEL UP · $900K off' && a.goWhy === clubWhy,
  'the six bought: 10,200 seats, four stands, the level card\'s six NEEDED built (6/6, the parts on it: the level before\'s, built, are off it); the Park waits for clubhouse 2: NEEDS ' + cabinS + ' on the level card, LEVEL UP greyed (' + clubWhy + ')');

// --- THE PARK: the second tiers, a stand's name, the terraces -----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=5000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody .laLv [data-stad="upgrade"]');
s = await st(); a = await look();
const open3 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('the Park: ' + JSON.stringify({ s, chip: a.chip, hd: a.hd, need: a.need, open3 }));
ok(s.lvl === 3 && s.cap === 13700 && s.seats === 'N:7000,S:3500,E:1600,W:1600' && a.chip === 'LEVEL 3 · 13,700 SEATS' && /^LEVEL 4 · COVERED\|/.test(a.hd) && /\|0\/3$/.test(a.hd) && a.need.split(' ').sort().join() === 'E3,S3,W3' && open3 === 'N:1 S:0 E:0 W:0 ground:0',
  'the Park ($900,000): the North\'s second tier with it (13,700 seats), each stand its own price; three more NEEDED, the other three second tiers (0 of 3: ' + a.need + '); the North\'s name open to sponsors, the rest once they have their second tier');
await tap('#bpBody .laGround .laSt.e'); a = await look(); const e0 = a;
await pick('E3t'); const t0 = (await look()).part;
await tap('#bpBody .laGround .laSt.e'); await build('E3'); a = await look(); const e1 = a;
await pick('E3t'); const t1 = (await look()).part;
const loy0 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .laPart [data-stad="terr"][data-id="E"]');
s = await st(); a = await look(); const e2 = a, s2 = s;
const loy1 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .laPart [data-stad="terr"][data-id="E"]');
s = await st(); a = await look();
info('the East: ' + JSON.stringify({ e0: { part: e0.part, parts: e0.parts }, t0, e1: { blk: e1.blk.e, part: e1.part }, t1, e2: { blk: e2.blk.e, part: e2.part, parts: e2.parts }, s2, s, a: { blk: a.blk.e, part: a.part }, loy0, loy1 }));
ok(e0.part.name === 'East second tier' && e0.part.chips === '+1,600 SEATS,NEEDED' && e0.part.btn === 'BUILD · $350K'
   && ['The East as a terrace FREE opt', 'An ad board behind the East goal $100K opt', 'An ad board on the East Stand $70K opt'].every(p => e0.parts.includes(p))
   && t0.name === 'The East as a terrace' && t0.chips === '−35% SEATS' && t0.btn === 'TERRACE · FREE off' && t0.why === 'First the East second tier.',
  'the East Stand at the Park: its second tier NEEDED, $350K; its boards ($70K, $100K) to buy; a terrace, free, once the second tier\'s built');
ok(e1.blk.e === 'EAST STAND|3,200 SEATS' && e1.part.name === 'East second tier' && e1.part.btn === 'BUILT off' && t1.btn === 'TERRACE · FREE' && !t1.why,
  'the second tier built: 3,200 seats on the East; the terrace FREE the first time');
ok(e2.blk.e === 'EAST STAND|2,080 TERRACE' && e2.part.chips === 'TERRACE,BUILT' && e2.part.btn === 'SEATS · $160K' && e2.parts.includes('✓ The East as a terrace BUILT *') && s2.budget === s.budget + 160000
   && s2.news === 'The East Stand at Stand Park is a terrace now: 2,080 standing, cheaper, and the loudest end of the ground.' && loy1 === loy0 + 3,
  'the East a terrace, free: 2,080 of its 3,200 (65%), TERRACE on the drawing; the loyalty settles 3 higher; back to seats $160,000 ($50 a seat, v359; $25 in v354-v358)');
ok(s.cap === 13700 + 1600 && a.blk.e === 'EAST STAND|3,200 SEATS' && a.part.btn === 'TERRACE · $160K' && a.part.chips === '−35% SEATS' && s.news === 'The East Stand at Stand Park has its seats back: 3,200 of them.',
  'seated again for $160,000: 3,200 seats; a terrace again would cost the same');
// (a stand's name for a sponsor: the Stadium's SPONSORS, a row each -- open once it has its second tier)
await tab('Sponsors'); let v = await sp(); await tab('Ground');
const names = v.rows.filter(x => ['N', 'S', 'E', 'W', 'ground'].includes(x.k));
info('the names at the Park: ' + JSON.stringify(names.map(x => rs(x) + ' (' + x.nm + ')')));
ok(names.map(rs).join(' / ') === 'N|FREE / S|2ND TIER lock / E|FREE / W|2ND TIER lock / ground|LEVEL 4 lock' && names.every(x => word(x)),
  'SPONSORS at the Park: the North\'s and the East\'s names FREE (their second tiers built), the South\'s and West\'s locked till theirs (2ND TIER), the ground\'s at LEVEL 4');

// --- COVERED STANDS: the corners, the away sections, the VIP section, the ground's name ----------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['S3','W3']) partBuy(d,id); d.lv.club=3; d.budget=20000000; MGUI.part=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody .laLv [data-stad="upgrade"]');
s = await st(); a = await look();
const open4 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('covered stands: ' + JSON.stringify({ s, a: { chip: a.chip, hd: a.hd, corners: a.corners, blk: a.blk, part: a.part, parts: a.parts.slice(0, 5) }, open4 }));
ok(s.lvl === 4 && s.cap === 26400 && s.seats === 'N:8700,S:8700,E:4200,W:4200,away:600' && a.chip === 'LEVEL 4 · 26,400 SEATS' && /^LEVEL 5 · GRAND\|/.test(a.hd) && a.corners === 'nw:open ne:open sw:open se:open'
   && ['nw', 'ne', 'sw', 'se'].every(c => a.blk[c] === c.toUpperCase() + '|$500K') && a.part.name === 'North-east corner'
   && a.parts.slice(0, 4).join(' / ') === 'North-east corner $500K * / North-west corner $500K / South-east corner $500K / South-west corner $500K' && open4 === 'N:1 S:1 E:1 W:1 ground:1',
  'covered stands ($7M): every stand rebuilt under cover (26,400), the away sections in the North and South (300 each, at the going rate), the four corners to build ($500K each, NEEDED first), the ground\'s name open to sponsors');
await tap('#bpBody .laGround .laSt.c.sw'); a = await look(); const c0 = a;
await tap('#bpBody .laGround .laSt.c.ne'); await build('NE4');
s = await st(); a = await look();
info('the corners: ' + JSON.stringify({ c0: { lit: c0.lit, part: c0.part }, s, corners: a.corners, ne: a.blk.ne, part: a.part }));
ok(c0.lit === 'sw' && c0.part.name === 'South-west corner' && c0.part.chips === '+2,000 SEATS,NEEDED' && c0.part.btn === 'BUILD · $500K'
   && s.cap === 28400 && a.corners === 'nw:open ne:built sw:open se:open' && a.blk.ne === 'NE|BUILT' && a.part.chips === '+2,000 SEATS,BUILT' && s.news === 'Stand Town build the North-east corner at Stand Park: 2,000 more seats, room for 28,400.',
  'a corner tapped: its own part (the south-west, +2,000 SEATS, $500K); the north-east built, 2,000 seats, BUILT on the drawing');
await pick('N4v'); const vip0 = (await look()).part;
await build('N4v');
s = await st();
ok(vip0.name === 'North VIP section' && vip0.chips === '600 VIP SEATS' && vip0.btn === 'BUILD · $1.5M'
   && s.seats === 'N:8100,S:8700,E:4200,W:4200,C:2000,vipN:600,away:600' && /^Stand Town open the North VIP section at Stand Park: 600 seats at four times the going rate\.$/.test(s.news),
  'the North VIP section ($1.5M, 600 VIP SEATS): 600 of the North\'s seats at four times the going rate');

// --- THE GRAND STADIUM: the top tiers, the owner's box, the boards, the roof ----------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['NW4','SE4','SW4']) partBuy(d,id); d.lv.club=4; d.budget=100000000; MGUI.part=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody .laLv [data-stad="upgrade"]');
s = await st(); a = await look();
const box = await K(`(()=>{ const d=CAREER.data, a=presTarget(d); partBuy(d,'N5o'); return [a, presTarget(d), (d.news[0]||{}).t]; })()`);
const roof = await K(`(()=>{ const d=CAREER.data; for(const id of ['E2b','W2b','E3b','W3b','N3b','S3b','G5b','C5b','G5r','S5v']) partBuy(d,id); const S=stadOf(d); return { boards:S.boards, G:standBoards(S,'G'), C:standBoards(S,'C'), news:d.news.slice(0,4).map(n=>n.t) }; })()`);
const corner = await K(`standSeats(stadOf(CAREER.data),'C')/4`);
await K(`paintBuilding()`); await page.waitForTimeout(80); a = await look();
info('the grand stadium: ' + JSON.stringify({ s, box, roof, corner, chip: a.chip, corners: a.corners, hd: a.hd, go: a.go }));
ok(s.lvl === 5 && s.cap === 54400 && s.north === 5 && corner === 3050 && a.chip === 'LEVEL 5 · 54,400 SEATS' && a.corners === 'nw:built ne:built sw:built se:built' && /^LEVEL 5 · GRAND\|/.test(a.hd) && a.go === 'AS BIG AS IT GETS',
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
await K(`paintBuilding()`); await page.waitForTimeout(80); a = await look();
ok(a.ads.startsWith('an:built:') && a.ads.includes(' / as:built:') && !/FREE|OFFER/.test(a.ads), 'on the drawing the North\'s and South\'s boards carry their sponsors\' names, no place FREE (' + a.ads + ')');

// --- THE STADIUM'S SPONSORS: every place, TAKEN and OPEN, the offers ------------------------------------------------------------
await back(); await open_('stadium'); await tab('Sponsors');
const wkNow = () => K(`(()=>{ const f=computeFinance(CAREER.data); return kPrice(f.dealsWk+f.boardsWk)+'/wk'; })()`);
v = await sp(); const wk0 = await wkNow(), ats = await K(`stadOf(CAREER.data).ads.map(a=>a.at)`);   // (where each board place is: a taken one's key b<n>, the nth ad's stand)
const brd = v.rows.slice(0, 32), at = brd.map(x => /^b\d+$/.test(x.k) ? ats[+x.k.slice(1)] : '?').join('');
info('SPONSORS: ' + JSON.stringify(Object.assign({}, v, { rows: v.rows.slice(0, 2).map(x => rs(x) + ' (' + x.nm + ')').concat(['...'], v.rows.slice(-7).map(rs)), at })));
ok(v.badge === '' && v.chips === 'ALL 38* / TAKEN 32 / OPEN 6' && v.wk === wk0 && v.rows.length === 38 && v.rows[0].on && v.rows.filter(x => x.on).length === 1
   && at === 'NNNNSSSSEEEEWWWWCCCCCCCCGGGGGGGG' && brd.every((x, i) => word(x, at[i]) && x.who && !/FREE|OFFER/.test(x.who))
   && v.rows.slice(32).map(rs).join(' / ') === 'kit|FREE / N|FREE / S|FREE / E|FREE / W|FREE / ground|FREE' && v.rows.slice(32).every(x => word(x))
   && /^END EARLY · \$/.test(v.card.acts) && !v.sign,
  'SPONSORS: what they pay a week at the top (' + v.wk + '); every place a row -- the 32 board places, each taken, along the North, South, East and West four each, the corners and by the goals eight (' + at + '), the first picked -- and what\'s open: the shirt, the four stands\' names, the ground\'s; no offers, no badge');
await clk('#bpBody .laTop [data-k="laSp"][data-v="open"]'); v = await sp();
ok(v.chips === 'ALL 38 / TAKEN 32 / OPEN 6*' && v.rows.map(x => x.k).join() === 'kit,N,S,E,W,ground', 'OPEN: the shirt, the four stands\' names and the ground\'s');
await clk('#bpBody .laTop [data-k="laSp"][data-v="all"]');
await K(`(()=>{ const d=CAREER.data; d.spOff=[spOfferFor(d,'kit',new Set()), spOfferFor(d,'N',new Set())]; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
v = await sp(); const two = v;
await clk('#bpBody .laCard [data-stad="spsign"]'); v = await sp(); const signed = v, wk1 = await wkNow();
await clk('#bpBody .laRows [data-k="spSel"][data-v="N"]'); const nOff = (await sp()).card;
await clk('#bpBody .laCard [data-stad="spno"]'); v = await sp();
info('the offers: ' + JSON.stringify({ two: { badge: two.badge, rows: two.rows.slice(32).map(rs), card: two.card }, signed: { badge: signed.badge, chips: signed.chips, shirt: rs(signed.rows[32]), wk: signed.wk, card: signed.card }, nOff, after: { badge: v.badge, rows: v.rows.slice(32).map(rs), card: v.card } }));
ok(two.badge === '2' && rs(two.rows[32]) === 'kit|1 OFFER*' && rs(two.rows[33]) === 'N|1 OFFER' && /^SHIRT\b/.test(two.card.name) && /1 offer$/.test(two.card.sub) && two.card.offs === 1 && /^TAKE .+ \/ NOT NOW$/.test(two.card.acts) && two.sign === 1,
  'two offers waiting: a red 2 on the SPONSORS tab; the shirt and the North Stand each 1 OFFER; the shirt\'s picked first, its offer in the card, TAKE or NOT NOW');
ok(signed.badge === '1' && signed.chips === 'ALL 38* / TAKEN 33 / OPEN 5' && signed.rows[32].k === 'kit' && signed.rows[32].who && !/FREE|OFFER/.test(signed.rows[32].who) && signed.wk === wk1 && wk1 !== wk0
   && /^NORTH\b/.test(nOff.name) && nOff.offs === 1 && /^TAKE .+ \/ NOT NOW$/.test(nOff.acts),
  'TAKE: the shirt\'s deal signed (TAKEN 33, ' + wk1 + '), the badge 1; the North Stand\'s offer still there');
ok(v.badge === '' && rs(v.rows[33]) === 'N|FREE*' && /^NORTH\b/.test(v.card.name) && /free$/.test(v.card.sub) && v.card.none === 'NO OFFERS YET' && !v.card.acts && !v.sign,
  'NOT NOW: the North Stand\'s offer gone, its name FREE, NO OFFERS YET; no badge');
await clk('#bpBody .laTop [data-k="laSp"][data-v="taken"]'); v = await sp(); const tk = v;
await clk('#bpBody .laTop [data-k="laSp"][data-v="open"]'); v = await sp();
ok(tk.rows.length === 33 && tk.rows.some(x => x.k === 'kit' && x.who && !/FREE/.test(x.who)) && v.rows.length === 5 && !v.rows.some(x => x.k === 'kit'), 'the shirt TAKEN now, no longer OPEN');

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
