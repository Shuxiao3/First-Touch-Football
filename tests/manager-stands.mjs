// FOOTBALL CLASSIC, A STAND OF ITS OWN (v264), AT ITS OWN LEVEL (v266). The Stadium's Stands: the ground from above, TAP A
// STAND, each stand its own level as pips, and its tiles SEATS, LAST CROWD and BOARDS (no FANS: the Ticket tab has them). A
// tap on a stand lights it and opens its own panel on the right: its name, THE GROUND to go back, then a row each for its
// seats, the last home game's crowd in it, its name's sponsor (FREE once it's a covered stand, its own level 3) and its
// boards (a chip a sponsor, a bare one FREE, n OF m); then STAND LEVEL and MORE BOARDS (two more along it, eight weeks of
// the least a board pays), each with its pips. STAND LEVEL: the bleachers go up with the ground; from the big bleachers each
// stand can go a level ahead of the ground on its own (an end not built yet, a tap to BUILD IT), for its share of seventy
// percent of that ground's price, with that level's clubhouse; then A LEVEL AHEAD till the ground catches up. BUILD IT on
// the ground brings every stand short of it up to it and costs that much less for each stand already there; nothing ever
// comes down. A tap on the stand again, on the pitch or on THE GROUND, back. What's built counts in the ground's seats, the
// seats each stand sells (the Ticket tab), the boards round the pitch, the North Stand in the match, and the books'
// building. A board signed goes along the first stand with a bare place. Not enough money, the clubhouse, or over what the
// board lets the club owe, and the button says why. Finances' Sponsors: the money on top, then YOUR SPONSORS (each deal, a
// board's stand, what's OPEN) or OFFERS (WHO CALLS, the offers, SIGN or NO). Saves from before: each stand at the ground's
// level, what MORE SEATS built (v264-v265) kept. On a copy the test can reach.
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
await page.evaluate(() => { for(let i = 0; i < 3; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  d.budget=2000000; d.spOff=[]; d.wl={w:d.weeks||0, s:d.season, b0:2000000, L:{}}; mgSave(d); renderHub(); return 1; })()`);   // (the week's books from the $2M: every dollar spent in a line of its own)
await page.waitForTimeout(150);

const open_ = async id => { await page.click(`#chCampus [data-bldg="${id}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150); };
const tab = async t => { await page.click(`#bldgPanel .bpTab:text-is("${t}")`); await page.waitForTimeout(150); };
const back = async () => { await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150); };
const tap = async sel => { await page.click(sel); await page.waitForTimeout(150); };
// what the Stands tab shows: the left well, the stands lit, the ground's tiles -- or the stand's panel: its name, its rows
// (each thing in it, | between; the boards' chips , between) and its two cards (pips on / all, the button, :disabled / :off)
const look = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null, P = B.querySelector('.sgSide.sgOne');
  const part = c => c.classList.contains('sgAds') ? [...c.children].map(t).join(',') : t(c);
  return { tap: t(B.querySelector('.sgHd em')), stands: q('.sgPlan .sgS').map(e => e.className.replace(/\b(sgS|on)\b/g, '').trim().replace(/ none$/, '') + ':' + (e.classList.contains('none') ? 'none' : e.querySelectorAll('.bsPips i.on').length)).join(' '), lit: q('.sgS.on').map(e => e.className.replace(/\b(sgS|on)\b/g, '').trim() + ':' + e.dataset.id).join(' '),
    tiles: q('.sgSide:not(.sgOne) .clTile').map(e => [...e.children].map(t).join('|')).join(' / '), path: !!B.querySelector('.sgSide .clPath'),
    name: P ? t(P.querySelector('.sgWell > span')) : null, gback: P ? t(P.querySelector('.sgWell .sgBack')) : null,
    rows: P ? q('.sgRow', P).map(r => [...r.children].filter(c => !c.classList.contains('hic')).map(part).join('|')) : [],
    crowd: P && q('.sgRow', P)[1] ? (q('.sgRow', P)[1].querySelector('b') || {}).className : null,
    chips: P ? q('.sgRow', P).map(r => r.querySelectorAll('.spChip').length).join(',') : '',
    ups: P ? q('.sgUp', P).map(u => { const b = u.querySelector('.tplBtn'); return t(u.querySelector('.sgUpHd')) + ':' + u.querySelectorAll('.bsPips i.on').length + '/' + u.querySelectorAll('.bsPips i').length + ':' + t(b) + (b.disabled ? ':disabled' : '') + (b.classList.contains('off') ? ':off' : ''); }) : [],
    why: P ? q('.sgUp .tplBtn[disabled]', P).map(e => e.dataset.xpl).join(' / ') : '' }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, sl:JSON.stringify(S.sl||{}), budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, gc:groundCost(S), north:groundOfYours(d).lvl, ads:S.ads.map(a=>a.at).join(''), ex:JSON.stringify(S.ex||{}), news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0, tk:[...document.querySelectorAll('#bpBody .tkRow .tkN i')].map(e=>e.textContent).join(' / ') }; })()`);

// --- THE GROUND, AND A STAND TAPPED --------------------------------------------------------------------------------------------
await open_('stadium'); await tab('Stands');
let a = await look();
info('the ground: ' + JSON.stringify(a));
ok(a.tap === 'TAP A STAND' && !a.lit && a.name === null && a.path && a.tiles === 'SEATS|1,800|LEVEL 2 ▸ 4,200 / LAST CROWD|— / BOARDS|0 OF 1|LEVEL 2 ▸ 3',
  'the Stands tab: the ground from above, TAP A STAND; the tiles SEATS, LAST CROWD and BOARDS, no FANS (the Ticket tab has them); the five levels and BUILD IT');
await tap('#bpBody .sgS.n');
a = await look();
info('the bleachers: ' + JSON.stringify(a));
ok(a.lit === 'n:B s:B' && a.tap === null && a.name === 'THE BLEACHERS' && a.gback === 'THE GROUND' && !a.path
   && a.rows.join(' / ') === 'SEATS|1,800 / LAST CROWD|— / NAME|COVERED STAND / BOARDS|FREE|0 OF 1'
   && a.ups.join(' / ') === 'STAND LEVEL:1/5:UP WITH THE GROUND:off / MORE BOARDS:0/2:+1 BOARD · $20K'
   && /^The bleachers are one stand/.test(await K(`standUp(CAREER.data,'B')`)),
  'a stand tapped: lit (the bleachers down both sides, one stand), its own panel on the right -- THE BLEACHERS, THE GROUND to go back; SEATS 1,800, LAST CROWD none yet, NAME waiting for a covered stand, BOARDS one, bare; STAND LEVEL 1, up with the ground, MORE BOARDS +1 for $20K');

// --- MORE BOARDS: two more along it ---------------------------------------------------------------------------------------------
await tap('#bpBody .sgUp [data-stad="spot"]');
let s = await st(); a = await look();
info('a board more: ' + JSON.stringify({ s, rows: a.rows, ups: a.ups }));
ok(s.budget === 1980000 && s.boards === 2 && s.bld === -20000 && /^A new ad board along the bleachers: 2 round the pitch\.$/.test(s.news) && a.rows[3] === 'BOARDS|FREE,FREE|0 OF 2' && a.ups[1] === 'MORE BOARDS:1/2:+1 BOARD · $20K',
  'MORE BOARDS: $20,000 (eight weeks of a local firm\'s least for a board, $20,000 at least) for a board more along the bleachers -- 2 round the pitch, both bare on the panel, one pip; in the books\' building');
await tap('#bpBody .sgUp [data-stad="spot"]');
s = await st(); a = await look();
const spot3 = await K(`standSpot(CAREER.data,'B')`);
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building and decorating<\\/span><b[^>]*>-\\$40,000</.test(h), other:/Anything else/.test(h) }; })()`);
ok(s.boards === 3 && a.ups[1] === 'MORE BOARDS:2/2:NO ROOM FOR MORE:off' && /no room for another board/.test(spot3) && books.bld && !books.other,
  'two at most (NO ROOM FOR MORE, and no third: "' + spot3 + '"); the week\'s money says Building and decorating -$40,000 and nothing else unaccounted');
await back(); await open_('stadium'); await tab('Stands');
a = await look();
ok(a.tiles === 'SEATS|1,800|LEVEL 2 ▸ 4,200 / LAST CROWD|— / BOARDS|0 OF 3|LEVEL 2 ▸ 5' && !a.lit && a.name === null,
  'the ground\'s tiles count the boards built (3) and the next ground with them (5); the stadium opened again, no stand open');

// --- BACK TO THE GROUND: the stand again, the pitch, THE GROUND ------------------------------------------------------------------
const shut = [];
await tap('#bpBody .sgS.n'); await tap('#bpBody .sgS.n'); a = await look(); shut.push(a.name === null && a.tap === 'TAP A STAND' && a.path);
await tap('#bpBody .sgS.s'); await tap('#bpBody .sgPitch'); a = await look(); shut.push(a.name === null && a.path);
await tap('#bpBody .sgS.n'); await tap('#bpBody .sgBack'); a = await look(); shut.push(a.name === null && a.path);
ok(shut.every(Boolean), 'back to the ground: a tap on the stand again, on the pitch, or on THE GROUND (' + shut.join() + ')');

// --- A NEW GROUND: each stand at its level, the bleachers' boards to the North Stand ------------------------------------------------
await tap('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
info('the big bleachers: ' + JSON.stringify({ s, stands: a.stands }));
ok(s.lvl === 2 && s.sl === '{"N":2,"S":2}' && s.budget === 1160000 && s.cap === 4200 && s.seats === 'N:2040,S:2100,vip:60' && s.boards === 5 && s.north === 2
   && s.bld === -840000 && /room for 4,200\.$/.test(s.news) && a.stands === 'n:2 w:none e:none s:2' && s.gc === 3000000,
  'BUILD IT: the big bleachers, the North and South Stands at level 2 (two pips each), the ends not built; the two boards along the North Stand (5 round the pitch); the $800,000 in the books\' building too');
await tap('#bpBody .sgS.n'); a = await look();
const aN = a; await tap('#bpBody .sgS.s'); a = await look();
info('the stands at level 2: ' + JSON.stringify({ N: aN.rows, Nu: aN.ups, S: a.rows, Su: a.ups }));
ok(aN.name === 'NORTH STAND' && aN.rows.join(' / ') === 'SEATS|2,100 / LAST CROWD|— / NAME|COVERED STAND / BOARDS|FREE,FREE,FREE,FREE|0 OF 4' && /^STAND LEVEL:2\/5:\+960 SEATS · \$756K:disabled \/ MORE BOARDS:2\/2:NO ROOM FOR MORE:off$/.test(aN.ups.join(' / '))
   && a.name === 'SOUTH STAND' && a.rows.join(' / ') === 'SEATS|2,100 / LAST CROWD|— / NAME|COVERED STAND / BOARDS|FREE|0 OF 1' && /^STAND LEVEL:2\/5:\+960 SEATS · \$756K:disabled \/ MORE BOARDS:0\/2:\+1 BOARD · \$20K$/.test(a.ups.join(' / ')) && a.lit === 's:S'
   && a.why === 'That needs clubhouse 2 (' + await K(`CLUB_LV[2].n.toLowerCase()`) + ').',
  'the North Stand: 2,100 seats (its VIP seats among them), four boards (two of its own, the two built), no more boards; the South Stand the other half, one board; each a level up for +960 seats and $756K, waiting for clubhouse 2 (' + a.why + ')');

// --- the boards along the stands --------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), taken=new Set(), err=[]; for(let i=0;i<6;i++){ const o=spOfferFor(d,'board',taken); taken.add(o.sp.short); d.spOff.push(o); err.push(spSign(d,o.id)); }
  const at=S.ads.map(a=>a.at).join(''); for(const x of S.ads) delete x.at; const again=stadOf(d).ads.map(a=>a.at).join(''); mgSave(d); paintBuilding(); return { at, again, err:err.map(e=>e||'ok').join(' / ') }; })()`);
await page.waitForTimeout(100); a = await look();
info('the boards: ' + JSON.stringify(r) + ' ' + JSON.stringify(a.rows));
ok(r.at === 'NNNNS' && r.again === 'NNNNS' && /^ok \/ ok \/ ok \/ ok \/ ok \/ Every board’s taken\.$/.test(r.err) && a.rows[3] === a.rows[3].replace(/FREE/g, '') && /\|1 OF 1$/.test(a.rows[3]) && a.chips === '0,0,0,1',
  'a board signed goes along the first stand with a bare place: four along the North Stand, the fifth the South\'s, no sixth; a save from before has its boards put along them as it\'s read; the South Stand\'s panel its sponsor\'s chip, 1 OF 1');

// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const poor = { ups: a.ups.join(' / '), why: a.why, err: await K(`standUp(CAREER.data,'S')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const owe = { why: a.why, err: await K(`standSpot(CAREER.data,'S')`), up: await K(`standUp(CAREER.data,'S')`), same: await K(`BOARD_NO`) };
info('no money: ' + JSON.stringify({ poor, owe }));
ok(poor.ups === 'STAND LEVEL:2/5:+960 SEATS · $756K:disabled / MORE BOARDS:0/2:+1 BOARD · $20K:disabled' && poor.why === 'Not enough budget: it costs $756,000. / Not enough budget: it costs $20,000.' && poor.err === 'Not enough budget: it costs $756,000.'
   && owe.why === owe.same + ' / ' + owe.same && owe.err === owe.same && owe.up === owe.same,
  'clubhouse 2 and $1,000: both buttons off, each saying what it costs; over what the club may owe, the board\'s no on both');
await K(`(()=>{ const d=CAREER.data; d.budget=1160000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);

// --- the last crowd in a stand ---------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), seats=f.seats.map(x=>Object.assign({},x,{att:x.id==='S'?x.cap:Math.round(x.cap*0.4)})), att=seats.reduce((a,x)=>a+x.att,0);
  gateNote(d,{attendance:att, capacity:f.capacity, homeGate:0, seats},{opp:1}); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
a = await look(); const crS = a.rows[1] + ' ' + a.crowd;
await tap('#bpBody .sgS.n'); a = await look(); const crN = a.rows[1] + ' ' + a.crowd;
ok(crS === 'LAST CROWD|2,100 · 100% good' && crN === 'LAST CROWD|840 · 40% warn', 'LAST CROWD: the last home game in the stand -- the South Stand full (' + crS + '), the North two in five, its VIP seats with it (' + crN + ')');
await tap('#bpBody .sgBack');

// --- STAND LEVELS: an end built, a stand a level ahead, the ground for less ----------------------------------------------------------
await tap('#bpBody .sgS.e'); a = await look();
info('the East End, not built: ' + JSON.stringify(a));
ok(a.lit === 'e none:E' && a.name === 'EAST END' && a.rows.join(' / ') === 'SEATS|NOT BUILT / LAST CROWD|— / NAME|COVERED STAND / BOARDS||0 OF 0' && a.ups.join(' / ') === 'STAND LEVEL:0/5:BUILD IT · $294K / MORE BOARDS:0/2:BUILD IT FIRST:off',
  'an end not built: a tap opens its panel -- NOT BUILT, no boards; STAND LEVEL none, BUILD IT for $294K (its share of seventy percent of the covered stands\' $3M), MORE BOARDS once it\'s built');
await tap('#bpBody .sgUp [data-stad="standup"]');
s = await st(); a = await look();
info('the East End built: ' + JSON.stringify({ s, a }));
ok(s.lvl === 2 && s.sl === '{"N":2,"S":2,"E":3}' && s.budget === 866000 && s.cap === 5390 && s.seats === 'N:2040,S:2100,E:1190,vip:60' && s.gc === 2706000 && s.bld === -1134000
   && /^Stand Town build the East End, an open terrace: 1,190 seats, room for 5,390\.$/.test(s.news)
   && a.rows.join(' / ') === 'SEATS|1,190 / LAST CROWD|— / NAME|FREE / BOARDS||0 OF 0' && a.ups.join(' / ') === 'STAND LEVEL:3/5:A LEVEL AHEAD:off / MORE BOARDS:0/2:+1 BOARD · $20K'
   && a.lit === 'e:E' && a.stands === 'n:2 w:none e:3 s:2',
  'BUILD IT: the East End, an open terrace at level 3 ahead of the ground -- 1,190 seats (5,390 in all), selling from now, its name open to sponsors (a covered stand\'s level), boards to build; A LEVEL AHEAD; the next ground $294K less ($2,706,000); in the books\' building');
const ahead = await K(`standUp(CAREER.data,'E')`);
await tap('#bpBody .sgS.n'); a = await look(); const nUp = a.ups[0];
await tap('#bpBody .sgUp [data-stad="standup"]');
s = await st(); a = await look();
info('the North Stand a level up: ' + JSON.stringify({ ahead, nUp, s, a }));
ok(/^The East End is a level ahead of the ground: the ground next\.$/.test(ahead) && nUp === 'STAND LEVEL:2/5:+960 SEATS · $756K'
   && s.sl === '{"N":3,"S":2,"E":3}' && s.budget === 110000 && s.cap === 6350 && s.seats === 'N:3000,S:2100,E:1190,vip:60' && s.gc === 1950000 && s.north === 3
   && /^Stand Town build the North Stand up a level, a covered stand: 3,060 seats, room for 6,350\.$/.test(s.news)
   && a.rows[0] === 'SEATS|3,060' && a.rows[2] === 'NAME|FREE' && a.ups[0] === 'STAND LEVEL:3/5:A LEVEL AHEAD:off',
  'no further than a level ahead ("' + ahead + '"); the North Stand up a level for $756K: a covered stand, 3,060 seats, its name open, the match\'s North Stand covered; the next ground $1,950,000');
await tab('Ticket'); const tk = (await st()).tk; await tab('Stands'); await tap('#bpBody .sgBack');
a = await look();
const node = await page.evaluate(() => { const n = document.querySelector('#bpBody .clNode.next'); return n.querySelector('em').textContent + ' ' + n.dataset.xpl; });
const goX = await page.evaluate(() => document.querySelector('#bpBody .clGo .clHave').dataset.xpl);
info('the ground with stands ahead: ' + JSON.stringify({ tk, tiles: a.tiles, stands: a.stands, node, goX }));
ok(/^3,000 seats.*\/ 2,100 seats.*\/ 1,190 seats/.test(tk) && a.tiles.split(' / ')[0] === 'SEATS|6,350|LEVEL 3 ▸ 8,500' && a.tiles.split(' / ')[2] === 'BOARDS|5 OF 5|LEVEL 3 ▸ 8'
   && a.stands === 'n:3 w:none e:3 s:2' && /^\$1\.9\d?M Covered stands, \$1,950,000 \(\$3,000,000, less the North Stand and the East End, built up to it already\)/.test(node)
   && /^Covered stands costs \$1,950,000 \(\$3,000,000, less the North Stand and the East End, built up to it already\); you have \$110,000\. Every stand short of it goes up to it/.test(goX),
  'the Ticket tab sells each stand at its own level; the ground: 6,350 seats now, 8,500 at covered stands, each stand its own pips; the next ground $1,950,000, its $3M less the stands already up to it');
await K(`(()=>{ const d=CAREER.data; d.budget=2000000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await tap('#bpBody [data-stad="upgrade"]');
s = await st(); a = await look();
info('covered stands: ' + JSON.stringify({ s, stands: a.stands }));
ok(s.lvl === 3 && s.sl === '{"N":3,"S":3,"E":3,"W":3}' && s.budget === 50000 && s.cap === 8500 && s.seats === 'N:2910,S:3060,E:1190,W:1190,vip:150' && s.boards === 8 && a.stands === 'n:3 w:3 e:3 s:3'
   && s.bld === -3840000 && /open their covered stands at .*: room for 8,500\.$/.test(s.news),
  'BUILD IT at $1,950,000: covered stands, the South Stand and the West End up to it, the North Stand and the East End as they were; 8,500 seats, 8 boards; the East End, the North Stand and the ground $3M in all in the books\' building, as the ground alone would have been');

// --- a stand's name, once it's covered ----------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, o=spOfferFor(d,'E',new Set()); d.spOff.push(o); spSign(d,o.id); MGUI.stand='E'; mgSave(d); paintBuilding(); return { nm:o.sp.name, wk:o.wk }; })()`);
await page.waitForTimeout(80); a = await look();
info('the East End named: ' + JSON.stringify({ r, a: { name: a.name, rows: a.rows, lit: a.lit } }));
ok(a.lit === 'e:E' && a.name === (r.nm + ' End').toUpperCase() && /^NAME\|[^|]+\|\$[\d.]+K?\/WK · S\d+$/.test(a.rows[2]) && a.chips.split(',')[2] === '1',
  'a covered stand: its name a sponsor\'s -- the East End\'s panel ' + a.name + ', its NAME row the firm\'s chip and what it pays till when');
await tap('#bpBody .sgS.w'); a = await look();
ok(a.rows[2] === 'NAME|FREE' && /^SEATS\|1,190$/.test(a.rows[0]) && a.ups[0] === 'STAND LEVEL:3/5:+2,010 SEATS · $1.4M:disabled' && a.why === 'That needs clubhouse 3 (' + await K(`CLUB_LV[3].n.toLowerCase()`) + ').',
  'the West End: its name FREE, 1,190 seats, a level up for +2,010 and $1.4M once there\'s clubhouse 3 (' + a.ups[0] + ')');

// --- FINANCES' SPONSORS: the money, YOUR SPONSORS, OFFERS ---------------------------------------------------------------------------
await back(); await open_('stadium'); await tab('Sponsors');
const sp = () => page.evaluate(() => { const B = document.getElementById('bpBody'), t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null;
  return { tiles: [...B.querySelectorAll('.spTiles .clLbl')].map(t).join(','), seg: [...B.querySelectorAll('.spSegB')].map(e => t(e) + (e.classList.contains('on') ? '*' : '') + (e.classList.contains('new') ? '!' : '')).join(' / '),
    rows: [...B.querySelectorAll('.stBox .spRow')].filter(r => r.querySelector('.k')).map(r => t(r.querySelector('.k')) + (r.querySelector('.sub') ? t(r.querySelector('.sub')) : '')).join(' / '),
    open: [...B.querySelectorAll('.spOpenRow .clChip')].map(e => t(e) + (e.classList.contains('warn') ? '!' : '')).join(','), calls: !!B.querySelector('.spCall') && /WHO CALLS/.test(B.textContent),
    sign: B.querySelectorAll('[data-stad="spsign"]').length, none: t(B.querySelector('.spRow .v.dim')) }; });
let v = await sp();
info('YOUR SPONSORS: ' + JSON.stringify(v));
ok(v.tiles === 'SPONSORS,PARTNERS,TV' && v.seg === 'YOUR SPONSORS · 6* / OFFERS · 0' && v.rows === 'EAST END / BOARD· North Stand / BOARD· North Stand / BOARD· North Stand / BOARD· North Stand / BOARD· South Stand / OPEN'
   && v.open === '3 BOARDS,SHIRT,NORTH STAND,SOUTH STAND,WEST END,GROUND · FOUR STANDS!' && !v.calls && !v.sign,
  'Sponsors: the money on top as before; YOUR SPONSORS (6) lit -- the East End\'s name, the five boards and the stand each is along -- and what\'s OPEN (3 boards, the shirt, three stands; the ground waiting for four stands)');
await K(`(()=>{ const d=CAREER.data; d.spOff=[spOfferFor(d,'kit',new Set()), spOfferFor(d,'N',new Set())]; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
v = await sp(); const segNew = v.seg;
await tap('#bpBody [data-stad="spview"][data-v="offers"]'); v = await sp();
info('OFFERS: ' + JSON.stringify(v));
ok(segNew === 'YOUR SPONSORS · 6* / OFFERS · 2!' && v.seg === 'YOUR SPONSORS · 6 / OFFERS · 2*!' && v.calls && v.sign === 2 && !v.rows && !v.open,
  'two offers waiting: OFFERS · 2 in the warning colour; OFFERS shows WHO CALLS and the two, SIGN or NO');
await tap('#bpBody [data-stad="spsign"]'); v = await sp(); const signed = v.seg;
await tap('#bpBody [data-stad="spno"]'); v = await sp();
ok(signed === 'YOUR SPONSORS · 7 / OFFERS · 1*!' && v.seg === 'YOUR SPONSORS · 7 / OFFERS · 0*' && v.none === 'NO OFFERS WAITING' && v.calls,
  'SIGN: the deal to YOUR SPONSORS (7), OFFERS still open; NO: NO OFFERS WAITING, WHO CALLS still there');
await tap('#bpBody [data-stad="spview"][data-v="now"]'); v = await sp();
ok(v.seg === 'YOUR SPONSORS · 7* / OFFERS · 0' && /^SHIRT \/ EAST END \/ BOARD/.test(v.rows) && !/SHIRT,|SHIRT$/.test(v.open), 'YOUR SPONSORS again: the shirt\'s deal first, the shirt no longer OPEN');
await back(); await open_('stadium'); await tab('Sponsors'); v = await sp();
ok(/^YOUR SPONSORS · 7\*/.test(v.seg), 'the Stadium\'s Sponsors opened again: YOUR SPONSORS');

// --- saves --------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, a=JSON.parse(JSON.stringify(d)), b=JSON.parse(JSON.stringify(d)), c=JSON.parse(JSON.stringify(d)); delete b.stadium.ex; delete b.stadium.sl; for(const x of b.stadium.ads) delete x.at;
  c.stadium.lvl=2; delete c.stadium.sl; c.stadium.ex={N:{seats:270,spots:2,n:3},S:{seats:270,spots:0,n:3}}; c.stadium.ads=[]; c.stadium.deals={};
  stadOf(d).sl.N=4; const up=JSON.parse(JSON.stringify(d));
  return { same:stadCap(a)===8500&&stadOf(a).boards===8, old:[stadCap(b), stadOf(b).boards, stadOf(b).ads.map(x=>x.at).join(''), JSON.stringify(stadOf(b).sl)].join(' '),
    v265:[stadCap(c), stadOf(c).boards, JSON.stringify(stadOf(c).sl), groundCost(stadOf(c))].join(' '), kept:[stadCap(up), JSON.stringify(stadOf(up).sl)].join(' ') }; })()`);
info('saves: ' + JSON.stringify(r));
ok(r.same && r.old === '8500 6 NNSSE {"N":3,"S":3,"E":3,"W":3}' && r.v265 === '4740 5 {"N":2,"S":2} 3000000' && r.kept === '10240 {"N":4,"S":3,"E":3,"W":3}',
  'a save keeps each stand\'s level (8,500 seats, 8 boards; the North Stand a level ahead, 10,240); one from before stand levels has each stand at the ground\'s level, its boards along the stands, and what MORE SEATS built kept (4,740 at the big bleachers)');

process.exitCode = rep.finish();
await browser.close();
