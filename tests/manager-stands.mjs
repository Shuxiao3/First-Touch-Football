// FOOTBALL CLASSIC, THE GROUND PART BY PART (v281; a stand of its own v264-v280). The Stadium's Stands: the ground from
// above, TAP A STAND, its tiles SEATS, LAST CROWD and BOARDS, the five levels, and this level's parts, the NEEDED first:
// each built, to buy (its price; greyed with why not), or the level it comes with. A level's parts marked NEEDED before
// the next level (BUILD THE n NEEDED FIRST), then the clubhouse it needs, then BUILD IT; what comes with a level is built
// at once. A tap on a stand opens its own panel: its name, THE GROUND to go back, its seats, last crowd, name (open to
// sponsors once it has its second tier) and boards two by two, then ITS PARTS. The Park (level 3) brings the terraces: the
// East or West 35% fewer seats, the first change free, every change after $50 a seat; covered stands (level 4) the corners,
// the away sections, a VIP section to buy and the ground's name; the grand stadium (level 5) the top tiers, the owner's box
// (global presence), more boards and a roof. The boards go along the stands that have them, in order. Not the money, or
// over what the board lets the club owe, and the button says why. A save from before v281 keeps its level, with every part
// it needs built, its VIP seats and at least its boards. The Stadium's Sponsors: the money, YOUR SPONSORS (what's OPEN) and
// OFFERS. On a copy the test can reach.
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

const open_ = async id => { await page.click(`#careerHub [data-bldg="${id}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150); };
const tab = async t => { await page.click(`#bldgPanel .bpTab:text-is("${t}")`); await page.waitForTimeout(150); };
const back = async () => { await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150); };
const tap = async sel => { await page.click(sel); await page.waitForTimeout(150); };
const clk = async sel => { await page.evaluate(s => document.querySelector(s).click(), sel); await page.waitForTimeout(150); };   // (a part's button, on whatever page of the list)
// what the Stands tab shows: the plan (each stand: built, :build to tap, :none), the corners, what's lit; the ground's tiles,
// the parts list's head and its parts (name, ✓, tags, [button, off]), the foot -- or a stand's panel: its name, its rows
const look = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null, P = B.querySelector('.sgSide.sgOne');
  const part = c => c.classList.contains('sgAds') ? [...c.children].map(t).join(',') : t(c);
  const prow = e => { const b = e.querySelector('button'), pn = e.querySelector('.sgPn');
    return [pn.firstChild.textContent, e.querySelector('.sgMk').textContent, ...[...e.querySelectorAll('.sgTag')].map(t)].filter(Boolean).join(' ') + (b ? ' [' + t(b) + (b.disabled ? ' off' : '') + ']' : ''); };
  const hd = B.querySelector('.sgParts .sgLvHd'), go = B.querySelector('.clGo'), gb = go && go.querySelector('button');
  return { tap: (B.querySelector('.sgHd .tipQ') || { dataset: {} }).dataset.tip || null,
    stands: q('.sgPlan .sgS').map(e => [...e.classList].find(c => c.length === 1) + (e.classList.contains('none') ? (e.dataset.stad ? ':build' : ':none') : '')).join(' '),
    corners: q('.sgPlan .sgC').map(e => [...e.classList].find(c => c.length === 2) + (e.classList.contains('none') ? ':none' : '')).join(' '),
    lit: q('.sgPlan .on').map(e => e.dataset.id).join(' '), seatsE: t(B.querySelector('.sgS.e .sgSeats')),
    tiles: q('.sgSide:not(.sgOne) .clTile').map(e => [...e.children].map(t).join('|')).join(' / '), path: !!B.querySelector('.sgSide .clPath'),
    hd: hd ? hd.firstChild.textContent + '|' + t(hd.querySelector('em')) : null, parts: q('.sgParts .sgPart').map(prow),
    why: q('.sgParts button[disabled]').map(e => e.dataset.xpl).join(' / '),
    go: t(go), goOff: !!(gb && gb.disabled), goWhy: gb ? gb.dataset.xpl || '' : '', club: !!B.querySelector('.clGo [data-mg="goclub"]'),
    name: P ? t(P.querySelector('.sgWell > span')) : null, gback: P ? t(P.querySelector('.sgWell .sgBack')) : null,
    rows: P ? q('.sgRow', P).map(r => [...r.children].filter(c => !c.classList.contains('hic')).map(part).join('|')) : [] }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, north:groundOfYours(d).lvl, news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0 }; })()`);

// --- THE BLEACHERS --------------------------------------------------------------------------------------------------------
await open_('stadium'); await tab('Stands');
let a = await look();
info('the bleachers: ' + JSON.stringify(a));
ok(/^Tap a stand to see it/.test(a.tap) && !a.lit && a.name === null && a.path && a.tiles === 'SEATS|900|LEVEL 2 ▸ 3,600 / LAST CROWD|— / AD PLACES|0 OF 2|LEVEL 2 ▸ 8'   /* (v349: two sponsors to a board) */
   && a.stands === 'n w:none e:none s:build' && a.corners === '' && a.hd === 'LEVEL 1 · BLEACHERS|3 NEEDED',
  'the Stands tab: the ground from above, a hold on THE GROUND says tap a stand (v322; it was TAP A STAND) -- the North bleachers, the South to build; the tiles SEATS 900 (3,600 at four stands), LAST CROWD, AD PLACES 0 OF 2 (v349: two to a board); the five levels; the parts, 3 NEEDED');
ok(a.parts.join(' / ') === 'South bleachers NEEDED [$150K] / North extension NEEDED [$90K] / South extension NEEDED [$90K off] / An ad board on the South bleachers [$50K off] / North bleachers ✓ BUILT'
   && a.why === 'Build the South Bleachers first. / Build the South Bleachers first.'
   && a.go === 'BUILD THE 3 NEEDED FIRSTLEVEL 2' && a.goOff && a.goWhy === 'First build 3 more parts: the South bleachers and the North extension and the rest.',
  'the parts, the NEEDED first: the South bleachers $150K, the North extension $90K, the South\'s extension and board once it\'s built; the North bleachers BUILT; LEVEL 2 waits for the three (' + a.goWhy + ')');

// --- A STAND TAPPED: its panel; a part bought -------------------------------------------------------------------------------
await tap('#bpBody .sgS.n');
a = await look();
info('the North bleachers: ' + JSON.stringify(a));
ok(a.lit === 'N' && a.name === 'NORTH BLEACHERS' && a.gback === 'THE GROUND' && !a.path
   && a.rows.join(' / ') === 'SEATS|900 / LAST CROWD|— / NAME|SECOND TIER / AD PLACES|FREE,FREE|0 OF 2' && a.hd === 'ITS PARTS|$25 A SEAT, THE GROUND'
   && a.parts.join(' / ') === 'North bleachers ✓ BUILT / North extension NEEDED [$90K] / North rebuilt as a stand LEVEL 2 / North Stand upgrade LEVEL 2 · $120K',
  'a stand tapped: lit, its own panel -- NORTH BLEACHERS, THE GROUND to go back; SEATS 900, LAST CROWD none yet, NAME once it has a second tier, AD PLACES two (one board), bare; ITS PARTS to the next level');
await clk('#bpBody .sgOne [data-stad="part"][data-id="N1x"]');
let s = await st(); a = await look();
info('the North extension: ' + JSON.stringify({ s, rows: a.rows, parts: a.parts }));
ok(s.budget === 1910000 && s.cap === 1200 && s.bld === -90000 && s.news === 'Stand Town build the North extension at Stand Park: 300 more seats, room for 1,200.'
   && a.rows[0] === 'SEATS|1,200' && a.parts[1] === 'North extension ✓ BUILT' && a.name === 'NORTH BLEACHERS',
  'a part bought from the panel: the North extension, $90,000, 300 seats more (1,200), in the papers and the books\' building; the panel stays open');
await tap('#bpBody .sgBack');
await tap('#bpBody .sgS.s'); a = await look();
const south0 = a;
await clk('#bpBody .sgOne [data-stad="part"][data-id="S1"]'); await clk('#bpBody .sgOne [data-stad="part"][data-id="S1b"]');
s = await st(); const nb = s.news;
await clk('#bpBody .sgOne [data-stad="part"][data-id="S1x"]');
s = await st(); a = await look();
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building and decorating<\\/span><b[^>]*>-\\$380,000</.test(h), other:/Anything else/.test(h) }; })()`);
info('the South bleachers: ' + JSON.stringify({ south0, s, nb, a: { rows: a.rows, parts: a.parts }, books }));
ok(south0.lit === 'S' && south0.name === 'SOUTH BLEACHERS' && south0.rows.join(' / ') === 'SEATS|NOT BUILT / LAST CROWD|— / NAME|SECOND TIER / AD PLACES||0 OF 0'
   && south0.parts.join(' / ') === 'South bleachers NEEDED [$150K] / An ad board on the South bleachers [$50K off] / South extension NEEDED [$90K off] / South rebuilt as a stand LEVEL 2 / South Stand upgrade LEVEL 2 · $120K',
  'a stand not built: its panel says so, its parts the bleachers first ($150K), then its board and extension');
ok(nb === 'Stand Park: an ad board on the South bleachers; 2 ad boards round the pitch, places for 4 sponsors.' && s.cap === 2400 && s.boards === 2 && s.budget === 1620000 && a.rows.join(' / ') === 'SEATS|1,200 / LAST CROWD|— / NAME|SECOND TIER / AD PLACES|FREE,FREE|0 OF 2'
   && books.bld && !books.other,
  'the South bleachers, its board and its extension: 2,400 seats, 2 boards ("' + nb + '"); the week\'s money says Building and decorating -$380,000 and nothing else unaccounted');

// --- BUILD IT: four stands ------------------------------------------------------------------------------------------------
await tap('#bpBody .sgBack'); a = await look();
const ready = a;
await clk('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
info('four stands: ' + JSON.stringify({ ready: { hd: ready.hd, go: ready.go, off: ready.goOff, tiles: ready.tiles }, s, a }));
ok(ready.hd === 'LEVEL 1 · BLEACHERS|READY' && /BUILD IT$/.test(ready.go) && !ready.goOff && ready.tiles === 'SEATS|2,400|LEVEL 2 ▸ 3,600 / LAST CROWD|— / AD PLACES|0 OF 4|LEVEL 2 ▸ 8',
  'the needed built: READY, BUILD IT');
ok(s.lvl === 2 && s.budget === 1120000 && s.cap === 3600 && s.boards === 2 && s.north === 2 && s.bld === -880000 && s.news === 'Stand Town build Stand Park up to level 2 (Four stands): room for 3,600.'
   && a.stands === 'n w:build e:build s' && a.hd === 'LEVEL 2 · 4 STANDS|6 NEEDED' && a.tiles === 'SEATS|3,600|LEVEL 3 ▸ 9,800 / LAST CROWD|— / AD PLACES|0 OF 4|LEVEL 3 ▸ 16'
   && a.parts.slice(0, 6).every(p => /NEEDED/.test(p)) && /✓ BUILT$/.test(a.parts[a.parts.length - 1]),
  'BUILD IT, $500,000: four stands -- the North and South rebuilt as stands (3,600 seats), the East and West to build; the match\'s ground with it; the six NEEDED first; in the books\' building');
await tap('#bpBody .sgS.n'); a = await look(); const nName = a.name; await tap('#bpBody .sgBack');

// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const poor = { why: a.why, err: await K(`partBuy(CAREER.data,'E2')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const owe = { err: await K(`partBlock(CAREER.data,'E2')`), same: await K(`BOARD_NO`), off: a.parts.filter(p => / off\]$/.test(p)).length, n: a.parts.filter(p => /\[/.test(p)).length };
info('no money: ' + JSON.stringify({ nName, poor, owe }));
ok(nName === 'NORTH STAND' && /^Not enough budget: it costs \$150,000\./.test(poor.why) && poor.err === 'Not enough budget: it costs $150,000.' && owe.err === owe.same && owe.off === owe.n,
  'the North Stand by name now; $1,000: the East Stand greyed, saying what it costs; over what the club may owe, every part the board\'s no');
await K(`(()=>{ const d=CAREER.data; d.budget=1120000; for(const id of ['E2','W2','E2x','W2x','N2x','S2x']) partBuy(d,id); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
s = await st(); a = await look();
const clubWhy = await K(`stadBlock(CAREER.data)`), cabin = await K(`CLUB_LV[2].n.toLowerCase()`);
info('the clubhouse: ' + JSON.stringify({ s, go: a.go, club: a.club, clubWhy }));
ok(s.cap === 7400 && s.budget === 420000 && a.club && clubWhy === 'That needs clubhouse 2 (' + cabin + ').' && a.stands === 'n w e s',
  'the six bought: 7,400 seats, four stands; the Park waits for clubhouse 2 (' + clubWhy + '), the foot a way to the CLUBHOUSE');

// --- THE PARK: the second tiers, a stand's name, the terraces -----------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=5000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
const open3 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('the Park: ' + JSON.stringify({ s, hd: a.hd, open3 }));
ok(s.lvl === 3 && s.cap === 9800 && s.seats === 'N:4800,S:2400,E:1300,W:1300' && a.hd === 'LEVEL 3 · PARK|3 NEEDED' && open3 === 'N:1 S:0 E:0 W:0 ground:0',
  'the Park ($900,000): the North\'s second tier with it (9,800 seats), each stand its own price; the North\'s name open to sponsors, the rest once they have their second tier');
await tap('#bpBody .sgS.e'); a = await look();
const e0 = a;
await clk('#bpBody .sgOne [data-stad="part"][data-id="E3"]'); a = await look(); const e1 = a;
const loy0 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .sgOne [data-stad="terr"][data-id="E"]');
s = await st(); a = await look(); const e2 = a, s2 = s;
const loy1 = await K(`loySettle(CAREER.data)`);
await clk('#bpBody .sgOne [data-stad="terr"][data-id="E"]');
s = await st(); a = await look();
info('the East: ' + JSON.stringify({ e0: e0.parts, e1: { rows: e1.rows, parts: e1.parts }, e2: { rows: e2.rows, parts: e2.parts, seatsE: e2.seatsE }, s2, s, a: a.parts, loy0, loy1 }));
ok(e0.rows[2] === 'NAME|SECOND TIER' && e0.parts.join(' / ') === 'East Stand ✓ BUILT / An ad board on the East Stand [$75K] / East Stand upgrade ✓ BUILT / East second tier NEEDED [$350K] / The East as a terrace [TERRACE · FREE off] / An ad board behind the East goal [$100K] / East rebuilt, covered LEVEL 4'
   && e1.rows[0] === 'SEATS|2,600' && e1.rows[2] === 'NAME|FREE' && e1.parts[4] === 'The East as a terrace [TERRACE · FREE]',
  'the East Stand at the Park: its second tier $350K, a terrace once that\'s built; then 2,600 seats, its name FREE to sponsors, the terrace FREE the first time');
ok(e2.rows[0] === 'SEATS|TERRACE|1,690' && e2.seatsE === '1,690 · TERRACE' && e2.parts[4] === 'The East as a terrace ✓ [SEATS · $130K]' && s2.budget === s.budget + 130000
   && s2.news === 'The East Stand at Stand Park is a terrace now: 1,690 standing, cheaper, and the loudest end of the ground.' && loy1 === loy0 + 3,
  'the East a terrace, free: 1,690 of its 2,600 (65%), on the plan too; the loyalty settles 3 higher; back to seats $130,000 ($50 a seat)');
ok(s.cap === 9800 + 1300 && a.parts[4] === 'The East as a terrace [TERRACE · $130K]' && s.news === 'The East Stand at Stand Park has its seats back: 2,600 of them.',
  'seated again for $130,000: 2,600 seats; a terrace again would cost the same');

// --- COVERED STANDS: the corners, the away sections, the VIP section, the ground's name ----------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['S3','W3']) partBuy(d,id); d.lv.club=3; d.budget=20000000; MGUI.stand=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
const open4 = await K(`['N','S','E','W','ground'].map(k=>k+':'+(spOpen(CAREER.data,k)?1:0)).join(' ')`);
info('covered stands: ' + JSON.stringify({ s, a: { hd: a.hd, corners: a.corners, parts: a.parts.slice(0, 5) }, open4 }));
ok(s.lvl === 4 && s.cap === 19300 && s.seats === 'N:6000,S:6000,E:3350,W:3350,away:600' && a.hd === 'LEVEL 4 · COVERED|4 NEEDED' && a.corners === 'nw:none ne:none sw:none se:none'
   && a.parts.slice(0, 4).join(' / ') === 'North-east corner NEEDED [$750K] / North-west corner NEEDED [$750K] / South-east corner NEEDED [$750K] / South-west corner NEEDED [$750K]' && open4 === 'N:1 S:1 E:1 W:1 ground:1',
  'covered stands ($7M): every stand rebuilt under cover (19,300), the away sections in the North and South (300 each, at the going rate), the four corners NEEDED first, the ground\'s name open to sponsors');
await tap('#bpBody .sgC.ne'); a = await look(); const c0 = a;
await clk('#bpBody .sgOne [data-stad="part"][data-id="NE4"]');
s = await st(); a = await look();
info('the corners: ' + JSON.stringify({ c0: { lit: c0.lit, name: c0.name, rows: c0.rows, parts: c0.parts }, s, corners: a.corners, rows: a.rows }));
ok(c0.lit === 'C C C C' && c0.name === 'THE CORNERS' && c0.rows.join(' / ') === 'SEATS|NOT BUILT / LAST CROWD|— / AD PLACES||0 OF 0'
   && c0.parts.join(' / ') === 'North-east corner NEEDED [$750K] / North-west corner NEEDED [$750K] / South-east corner NEEDED [$750K] / South-west corner NEEDED [$750K] / The corners’ top tier LEVEL 5 / Ads at the corners LEVEL 5 · $400K'
   && s.cap === 20800 && a.corners === 'nw:none ne sw:none se:none' && a.rows[0] === 'SEATS|1,500' && s.news === 'Stand Town build the North-east corner at Stand Park: 1,500 more seats, room for 20,800.',
  'a corner tapped: THE CORNERS, one panel (no name of their own); the north-east built, 1,500 seats, on the plan');
await K(`(()=>{ const d=CAREER.data; partBuy(d,'N4v'); MGUI.stand=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
s = await st();
ok(s.seats === 'N:5400,S:6000,E:3350,W:3350,C:1500,vipN:600,away:600' && /^Stand Town open the North VIP section at Stand Park: 600 seats at four times the going rate\.$/.test(s.news),
  'the North VIP section ($1.5M): 600 of the North\'s seats at four times the going rate');

// --- THE GRAND STADIUM: the top tiers, the owner's box, the boards, the roof ----------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const id of ['NW4','SE4','SW4']) partBuy(d,id); d.lv.club=4; d.budget=100000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
const box = await K(`(()=>{ const d=CAREER.data, a=presTarget(d); partBuy(d,'N5o'); return [a, presTarget(d), (d.news[0]||{}).t]; })()`);
const roof = await K(`(()=>{ const d=CAREER.data; for(const id of ['E2b','W2b','E3b','W3b','N3b','S3b','G5b','C5b','G5r','S5v']) partBuy(d,id); const S=stadOf(d); return { boards:S.boards, G:standBoards(S,'G'), C:standBoards(S,'C'), news:d.news.slice(0,4).map(n=>n.t) }; })()`);
const corner = await page.evaluate(() => document.querySelector('#bpBody .sgC.ne').dataset.xpl);
await K(`paintBuilding()`); await page.waitForTimeout(80); a = await look();
info('the grand stadium: ' + JSON.stringify({ s, box, roof, corner, go: a.go }));
ok(s.lvl === 5 && s.cap === 45300 && s.north === 5 && corner === 'North-east corner: 2,550 seats.' && a.go === 'AS BIG AS IT GETS',
  'the grand stadium ($35M): the top tiers, the corners\' among them (45,300; a corner 2,550); AS BIG AS IT GETS');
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

// --- THE STADIUM'S SPONSORS: the money, YOUR SPONSORS, OFFERS -------------------------------------------------------------------
await back(); await open_('stadium'); await tab('Sponsors');
const sp = () => page.evaluate(() => { const B = document.getElementById('bpBody'), t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null;
  return { tiles: [...B.querySelectorAll('.spTiles .clLbl')].map(t).join(','), seg: [...B.querySelectorAll('.spSegB')].map(e => t(e) + (e.classList.contains('on') ? '*' : '') + (e.classList.contains('new') ? '!' : '')).join(' / '),
    rows: [...B.querySelectorAll('.stBox .spRow')].filter(r => r.querySelector('.k')).map(r => t(r.querySelector('.k')) + (r.querySelector('.sub') ? t(r.querySelector('.sub')) : '')),
    open: [...B.querySelectorAll('.spOpenRow .clChip')].map(e => t(e) + (e.classList.contains('warn') ? '!' : '')).join(','), calls: !!B.querySelector('.spCall') && /WHO CALLS/.test(B.textContent),
    sign: B.querySelectorAll('[data-stad="spsign"]').length, none: t(B.querySelector('.spRow .v.dim')) }; });
let v = await sp();
info('YOUR SPONSORS: ' + JSON.stringify(v));
ok(v.tiles === 'SPONSORS,TV AUDIENCE,TV' && v.seg === 'YOUR SPONSORS · 32* / OFFERS · 0' && v.rows[0] === 'BOARD· the North Stand' && v.rows[28] === 'BOARD· by the goals' && v.rows[32] === 'OPEN'
   && v.open === 'SHIRT,NORTH STAND,SOUTH STAND,EAST STAND,WEST STAND,GROUND' && !v.calls && !v.sign,
  'Sponsors: the money on top (v350: TV AUDIENCE for the partners); YOUR SPONSORS (32) lit -- the boards and where each is -- and what\'s OPEN (the shirt, the four stands\' names, the ground\'s)');
await K(`(()=>{ const d=CAREER.data; d.spOff=[spOfferFor(d,'kit',new Set()), spOfferFor(d,'N',new Set())]; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
v = await sp(); const segNew = v.seg;
await tap('#bpBody [data-stad="spview"][data-v="offers"]'); v = await sp();
ok(segNew === 'YOUR SPONSORS · 32* / OFFERS · 2!' && v.seg === 'YOUR SPONSORS · 32 / OFFERS · 2*!' && v.calls && v.sign === 2 && !v.rows.length && !v.open,
  'two offers waiting: OFFERS · 2 in the warning colour; OFFERS shows WHO CALLS and the two, SIGN or NO');
await tap('#bpBody [data-stad="spsign"]'); v = await sp(); const signed = v.seg;
await tap('#bpBody [data-stad="spno"]'); v = await sp();
ok(signed === 'YOUR SPONSORS · 33 / OFFERS · 1*!' && v.seg === 'YOUR SPONSORS · 33 / OFFERS · 0*' && v.none === 'NO OFFERS WAITING' && v.calls,
  'SIGN: the deal to YOUR SPONSORS (33), OFFERS still open; NO: NO OFFERS WAITING, WHO CALLS still there');
await tap('#bpBody [data-stad="spview"][data-v="now"]'); v = await sp();
ok(v.seg === 'YOUR SPONSORS · 33* / OFFERS · 0' && v.rows[0] === 'SHIRT' && !/SHIRT/.test(v.open), 'YOUR SPONSORS again: the shirt\'s deal first, the shirt no longer OPEN');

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
ok(r.keep === '45300 16 true' && r.a === '3 14800 8 false false 1 {"N":40,"vipN":120}' && r.b === '5 45300 16 NS roof' && r.c === '1 2400 1' && r.e === '4 25300 N',
  'a save keeps its parts; one from before v281 keeps its level with every part it needs built (the Park 14,800, the grand stadium 45,300), at least as many boards as it had (8, 16), its VIP seats and roof; the old executive boxes and members\' club gone; a save from before v103 the level that seated as many');

process.exitCode = rep.finish();
await browser.close();
