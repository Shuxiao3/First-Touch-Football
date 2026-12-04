// FOOTBALL CLASSIC, A STAND OF ITS OWN (v264). The Stadium's Stands: the ground from above, TAP A STAND, and its tiles
// SEATS, LAST CROWD and BOARDS (no FANS: the Ticket tab has them). A tap on a stand lights it and opens its own panel on
// the right: its name, THE GROUND to go back, then a row each for its seats (what's been built on it as a pill), the
// last home game's crowd in it, its name's sponsor (FREE, or the covered stands it waits for) and its boards (a chip a
// sponsor, a bare one FREE, n OF m); then MORE SEATS (a tenth more of its seats, three times at each ground, a quarter
// dearer each time) and MORE BOARDS (two more along it, eight weeks of the least a board pays), each with its pips. A tap
// on it again, on the pitch or on THE GROUND, back. What's built counts in the ground's seats, the seats each stand sells
// (the Ticket tab) and the boards round the pitch; it's in the books' building, as a new ground now is; it stays when the
// ground goes up a level (the bleachers' to the North and South Stands) and a new ground can be extended three times
// again. A board signed goes along the first stand with a bare place. Not enough money, or over what the board lets the
// club owe, and the button says why. Finances' Sponsors: the money on top, then YOUR SPONSORS (each deal, a board's
// stand, what's OPEN) or OFFERS (WHO CALLS, the offers, SIGN or NO). On a copy the test can reach.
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
  return { tap: t(B.querySelector('.sgHd em')), lit: q('.sgS.on').map(e => e.className.replace(/\b(sgS|on)\b/g, '').trim() + ':' + e.dataset.id).join(' '),
    tiles: q('.sgSide:not(.sgOne) .clTile').map(e => [...e.children].map(t).join('|')).join(' / '), path: !!B.querySelector('.sgSide .clPath'),
    name: P ? t(P.querySelector('.sgWell > span')) : null, gback: P ? t(P.querySelector('.sgWell .sgBack')) : null,
    rows: P ? q('.sgRow', P).map(r => [...r.children].filter(c => !c.classList.contains('hic')).map(part).join('|')) : [],
    crowd: P && q('.sgRow', P)[1] ? (q('.sgRow', P)[1].querySelector('b') || {}).className : null,
    chips: P ? q('.sgRow', P).map(r => r.querySelectorAll('.spChip').length).join(',') : '',
    ups: P ? q('.sgUp', P).map(u => { const b = u.querySelector('.tplBtn'); return t(u.querySelector('.sgUpHd')) + ':' + u.querySelectorAll('.bsPips i.on').length + '/' + u.querySelectorAll('.bsPips i').length + ':' + t(b) + (b.disabled ? ':disabled' : '') + (b.classList.contains('off') ? ':off' : ''); }) : [],
    why: P ? q('.sgUp .tplBtn[disabled]', P).map(e => e.dataset.xpl).join(' / ') : '' }; });
const st = () => K(`(()=>{ const d=CAREER.data, S=stadOf(d), f=computeFinance(d); return { lvl:S.lvl, budget:Math.round(d.budget), cap:f.capacity, seats:f.seats.map(x=>x.id+':'+x.cap).join(','),
  boards:S.boards, ads:S.ads.map(a=>a.at).join(''), ex:JSON.stringify(S.ex||{}), news:(d.news[0]||{}).t||'', bld:(d.wl&&d.wl.L.building)||0, tk:[...document.querySelectorAll('#bpBody .tkRow .tkN i')].map(e=>e.textContent).join(' / ') }; })()`);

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
   && a.rows.join(' / ') === 'SEATS|1,800 / LAST CROWD|— / NAME|COVERED STANDS / BOARDS|FREE|0 OF 1'
   && a.ups.join(' / ') === 'MORE SEATS:0/3:+180 SEATS · $72K / MORE BOARDS:0/2:+1 BOARD · $20K',
  'a stand tapped: lit (the bleachers down both sides, one stand), its own panel on the right -- THE BLEACHERS, THE GROUND to go back; SEATS 1,800, LAST CROWD none yet, NAME waiting for covered stands, BOARDS one, bare; MORE SEATS +180 for $72K, MORE BOARDS +1 for $20K');

// --- MORE SEATS: a tenth more, three times, a quarter dearer each time -----------------------------------------------------------
await tap('#bpBody .sgUp [data-stad="extend"]');
let s = await st(); a = await look();
info('extended once: ' + JSON.stringify({ s, rows: a.rows, ups: a.ups }));
ok(s.budget === 1928000 && s.cap === 1980 && s.seats === 'B:1980' && s.ex === '{"B":{"seats":180,"spots":0,"n":1}}' && s.bld === -72000 && /^Stand Town\b.* extend the bleachers: 180 more seats, room for 1,980\.$/.test(s.news)
   && a.rows[0] === 'SEATS|+180|1,980' && a.ups[0] === 'MORE SEATS:1/3:+180 SEATS · $90K',
  'MORE SEATS: $72,000 for 180 more (a tenth of the bleachers\' 1,800), the ground 1,980, the bleachers selling them, the books\' building, the news; on the panel +180 and 1,980, one pip, the next $90K');
await tap('#bpBody .sgUp [data-stad="extend"]'); await tap('#bpBody .sgUp [data-stad="extend"]');
s = await st(); a = await look();
const more = await K(`standExtend(CAREER.data,'B')`);
info('extended three times: ' + JSON.stringify({ s, ups: a.ups, more }));
ok(s.budget === 1730000 && s.cap === 2340 && s.ex === '{"B":{"seats":540,"spots":0,"n":3}}' && a.ups[0] === 'MORE SEATS:3/3:AS BIG AS IT GOES:off' && /as big as it goes at this ground/.test(more),
  'three times at a ground ($72K, $90K, $108K: 540 more, 2,340 in all), then AS BIG AS IT GOES, and no fourth (' + more + ')');

// --- MORE BOARDS: two more along it ---------------------------------------------------------------------------------------------
await tap('#bpBody .sgUp [data-stad="spot"]');
s = await st(); a = await look();
info('a board more: ' + JSON.stringify({ s, rows: a.rows, ups: a.ups }));
ok(s.budget === 1710000 && s.boards === 2 && s.bld === -290000 && /^A new ad board along the bleachers: 2 round the pitch\.$/.test(s.news) && a.rows[3] === 'BOARDS|FREE,FREE|0 OF 2' && a.ups[1] === 'MORE BOARDS:1/2:+1 BOARD · $20K',
  'MORE BOARDS: $20,000 (eight weeks of a local firm\'s least for a board, $20,000 at least) for a board more along the bleachers -- 2 round the pitch, both bare on the panel, one pip');
await tap('#bpBody .sgUp [data-stad="spot"]');
s = await st(); a = await look();
const spot3 = await K(`standSpot(CAREER.data,'B')`);
const books = await K(`(()=>{ const d=CAREER.data, h=ldgRows(d.wl,Math.round(d.budget)); return { bld:/Building and decorating<\\/span><b[^>]*>-\\$310,000</.test(h), other:/Anything else/.test(h) }; })()`);
ok(s.boards === 3 && a.ups[1] === 'MORE BOARDS:2/2:NO ROOM FOR MORE:off' && /no room for another board/.test(spot3) && books.bld && !books.other,
  'two at most (NO ROOM FOR MORE, and no third: "' + spot3 + '"); the week\'s money says Building and decorating -$310,000 and nothing else unaccounted');
await back(); await open_('stadium'); await tab('Stands');
a = await look();
ok(a.tiles === 'SEATS|2,340|LEVEL 2 ▸ 4,740 / LAST CROWD|— / BOARDS|0 OF 3|LEVEL 2 ▸ 5' && !a.lit && a.name === null,
  'the ground\'s tiles count what\'s built (2,340 seats, 3 boards) and the next ground with it (4,740 and 5); the stadium opened again, no stand open');
await tab('Ticket'); s = await st(); await tab('Stands');
ok(/^2,340 seats/.test(s.tk), 'the Ticket tab: the bleachers sell all 2,340 (' + s.tk + ')');

// --- BACK TO THE GROUND: the stand again, the pitch, THE GROUND ------------------------------------------------------------------
const shut = [];
await tap('#bpBody .sgS.n'); await tap('#bpBody .sgS.n'); a = await look(); shut.push(a.name === null && a.tap === 'TAP A STAND' && a.path);
await tap('#bpBody .sgS.s'); await tap('#bpBody .sgPitch'); a = await look(); shut.push(a.name === null && a.path);
await tap('#bpBody .sgS.n'); await tap('#bpBody .sgBack'); a = await look(); shut.push(a.name === null && a.path);
ok(shut.every(Boolean), 'back to the ground: a tap on the stand again, on the pitch, or on THE GROUND (' + shut.join() + ')');

// --- A NEW GROUND: what's built stays, the bleachers' to the North and South Stands -----------------------------------------------
await tap('#bpBody [data-stad="upgrade"]');
s = await st();
info('the big bleachers: ' + JSON.stringify(s));
ok(s.lvl === 2 && s.budget === 890000 && s.cap === 4740 && s.seats === 'N:2310,S:2370,vip:60' && s.boards === 5 && s.ex === '{"N":{"seats":270,"spots":2,"n":0},"S":{"seats":270,"spots":0,"n":0}}'
   && s.bld === -1110000 && /room for 4,740\.$/.test(s.news),
  'BUILD IT: the big bleachers, and what was built on the bleachers stays -- half the seats each side (4,740 in all), the two boards along the North Stand (5 round the pitch); the $800,000 in the books\' building too; three extensions again');
await tap('#bpBody .sgS.n'); a = await look();
const aN = a; await tap('#bpBody .sgS.s'); a = await look();
info('the stands at level 2: ' + JSON.stringify({ N: aN.rows, Nu: aN.ups, S: a.rows, Su: a.ups }));
ok(aN.name === 'NORTH STAND' && aN.rows.join(' / ') === 'SEATS|+270|2,370 / LAST CROWD|— / NAME|COVERED STANDS / BOARDS|FREE,FREE,FREE,FREE|0 OF 4' && aN.ups.join(' / ') === 'MORE SEATS:0/3:+210 SEATS · $168K / MORE BOARDS:2/2:NO ROOM FOR MORE:off'
   && a.name === 'SOUTH STAND' && a.rows.join(' / ') === 'SEATS|+270|2,370 / LAST CROWD|— / NAME|COVERED STANDS / BOARDS|FREE|0 OF 1' && a.ups.join(' / ') === 'MORE SEATS:0/3:+210 SEATS · $168K / MORE BOARDS:0/2:+1 BOARD · $20K' && a.lit === 's:S',
  'the North Stand: 2,370 seats (+270, its VIP seats among them), four boards (two of its own, the two built), more seats again (+210, $168K), no more boards; the South Stand the other half, one board, both to build');

// --- the boards along the stands --------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), taken=new Set(), err=[]; for(let i=0;i<6;i++){ const o=spOfferFor(d,'board',taken); taken.add(o.sp.short); d.spOff.push(o); err.push(spSign(d,o.id)); }
  const at=S.ads.map(a=>a.at).join(''); for(const x of S.ads) delete x.at; const again=stadOf(d).ads.map(a=>a.at).join(''); mgSave(d); paintBuilding(); return { at, again, err:err.map(e=>e||'ok').join(' / ') }; })()`);
await page.waitForTimeout(100); a = await look();
info('the boards: ' + JSON.stringify(r) + ' ' + JSON.stringify(a.rows));
ok(r.at === 'NNNNS' && r.again === 'NNNNS' && /^ok \/ ok \/ ok \/ ok \/ ok \/ Every board’s taken\.$/.test(r.err) && a.rows[3] === a.rows[3].replace(/FREE/g, '') && /\|1 OF 1$/.test(a.rows[3]) && a.chips === '0,0,0,1',
  'a board signed goes along the first stand with a bare place: four along the North Stand, the fifth the South\'s, no sixth; a save from before has its boards put along them as it\'s read; the South Stand\'s panel its sponsor\'s chip, 1 OF 1');

// --- not the money, or over what the board lets the club owe ----------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=1000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const poor = { ups: a.ups.join(' / '), why: a.why, err: await K(`standExtend(CAREER.data,'S')`) };
await K(`(()=>{ const d=CAREER.data; d.budget=-debtLimitOf(d)-1; paintBuilding(); return 1; })()`); await page.waitForTimeout(80); a = await look();
const owe = { why: a.why, err: await K(`standSpot(CAREER.data,'S')`), same: await K(`BOARD_NO`) };
info('no money: ' + JSON.stringify({ poor, owe }));
ok(poor.ups === 'MORE SEATS:0/3:+210 SEATS · $168K:disabled / MORE BOARDS:0/2:+1 BOARD · $20K:disabled' && poor.why === 'Not enough budget: it costs $168,000. / Not enough budget: it costs $20,000.' && poor.err === 'Not enough budget: it costs $168,000.'
   && owe.why === owe.same + ' / ' + owe.same && owe.err === owe.same,
  'with $1,000 both buttons off, each saying what it costs; over what the club may owe, the board\'s no on both');
await K(`(()=>{ const d=CAREER.data; d.budget=900000; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);

// --- the last crowd in a stand ---------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), seats=f.seats.map(x=>Object.assign({},x,{att:x.id==='S'?x.cap:Math.round(x.cap*0.4)})), att=seats.reduce((a,x)=>a+x.att,0);
  gateNote(d,{attendance:att, capacity:f.capacity, homeGate:0, seats},{opp:1}); paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
a = await look(); const crS = a.rows[1] + ' ' + a.crowd;
await tap('#bpBody .sgS.n'); a = await look(); const crN = a.rows[1] + ' ' + a.crowd;
ok(crS === 'LAST CROWD|2,370 · 100% good' && crN === 'LAST CROWD|948 · 40% warn', 'LAST CROWD: the last home game in the stand -- the South Stand full (' + crS + '), the North two in five, its VIP seats with it (' + crN + ')');

// --- a stand's name, at covered stands -------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; d.lv.club=2; d.budget=4000000; const e=stadUpgrade(d), o=spOfferFor(d,'E',new Set()); d.spOff.push(o); spSign(d,o.id); MGUI.stand='E'; mgSave(d); paintBuilding(); return { e, nm:o.sp.name, wk:o.wk }; })()`);
await page.waitForTimeout(80); a = await look();
info('the East End named: ' + JSON.stringify({ r, a: { name: a.name, rows: a.rows, lit: a.lit } }));
ok(r.e === null && a.lit === 'e:E' && a.name === (r.nm + ' End').toUpperCase() && /^NAME\|[^|]+\|\$[\d.]+K?\/WK · S\d+$/.test(a.rows[2]) && a.chips.split(',')[2] === '1',
  'covered stands: a stand\'s name a sponsor\'s -- the East End\'s panel ' + a.name + ', its NAME row the firm\'s chip and what it pays till when');
await tap('#bpBody .sgS.w'); a = await look();
ok(a.rows[2] === 'NAME|FREE' && /^SEATS\|1,190$/.test(a.rows[0]), 'the West End: its name FREE, 1,190 seats');

// --- FINANCES' SPONSORS: the money, YOUR SPONSORS, OFFERS ---------------------------------------------------------------------------
await back(); await open_('finance'); await tab('Sponsors');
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
await back(); await open_('finance'); await tab('Sponsors'); v = await sp();
ok(/^YOUR SPONSORS · 7\*/.test(v.seg), 'Finances opened again: YOUR SPONSORS');

// --- saves --------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, a=JSON.parse(JSON.stringify(d)), b=JSON.parse(JSON.stringify(d)); delete b.stadium.ex; for(const x of b.stadium.ads) delete x.at;
  return { same:stadCap(a)===stadCap(d)&&stadOf(a).boards===stadOf(d).boards, old:[stadCap(b), stadOf(b).boards, stadOf(b).ads.map(x=>x.at).join('')].join(' '), now:[stadCap(d), stadOf(d).boards].join(' ') }; })()`);
info('saves: ' + JSON.stringify(r));
ok(r.same && r.old === '8500 6 NNSSE' && r.now === '9040 8', 'a save keeps what\'s built (9,040 seats and 8 boards at covered stands); one from before it has the ground as it was (8,500 and 6), its boards along the stands');

process.exitCode = rep.finish();
await browser.close();
