// FOOTBALL CLASSIC, THE CAREER'S PAGES REARRANGED (v263). The rail: CLUBHOUSE, TRAINING, SQUAD, STADIUM, TRANSFERS,
// FINANCES, then the physio, the scouts and the academy. The Clubhouse one page, the club's town hall: the clubhouse it
// is, what the next unlocks, UPGRADE, and no other building's upgrade on it. TRAINING: Tactics, Selection, Pitch and
// Staff (the coaches, v269: a page of their own v263-v268). SQUAD (v269, in STAFF's place): how the men feel, a page of
// its own -- the dressing room's mood in its well, a row a man, the dressing room beside them. FINANCES: Overview (the bank, a week, the wages and the season's transfers as
// tiles, the books under them), Contracts (the squad and their deals) and Sponsors (the Stadium's before). The Stadium:
// Ticket (a price a stand, no BACK TO THE GOING RATE) and Stands. NEWS, FIXTURES (and the League) and THE CLUB from the
// hub's boxes; DECORATE a button on the campus, a padlock on it till clubhouse 3. FINANCES counts the men asking for a
// new deal and the sponsors' offers waiting, and nothing else does. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-pages-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Page Town');
await page.evaluate(() => { for(let i = 0; i < 3; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  d.budget=250000; d.offers=[]; d.bids=[]; d.spOff=[]; for(const p of d.roster){ delete p.cAsk; delete p.inj; } mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);
const at = () => page.evaluate(() => ({ title: document.getElementById('bpTitle').textContent, tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(n => n.textContent).join(','), on: (document.querySelector('#bpTabs .bpTab.on') || {}).textContent || '' }));
const rail = async id => { await page.click(`#chCampus [data-bldg="${id}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150); return at(); };
const box = async sel => { await page.click(sel); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150); return at(); };
const back = async () => { await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150); };
const badges = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#chCampus .bldg')].map(b => { const g = b.querySelector('.bBadge');
  return [b.dataset.bldg, g && getComputedStyle(g).display !== 'none' && g.textContent ? g.textContent + '|' + g.title : '']; })));

// --- THE RAIL ----------------------------------------------------------------------------------------------------------------
const R = await page.$$eval('#chCampus .bldg', ns => { const r = ns.map(n => n.getBoundingClientRect());
  return { ids: ns.map(n => n.dataset.bldg).join(), names: ns.map(n => (n.querySelector('.bn') || n).textContent.trim()).join(), hs: r.map(b => Math.round(b.height)),
    apart: r.every((b, i) => !i || b.top >= r[i - 1].bottom - 0.5), low: Math.max(...r.map(b => b.bottom)) <= innerHeight }; });
info('the rail: ' + JSON.stringify(R));
ok(R.ids === 'club,train,squad,stadium,market,finance,physio,scouting,academy' && /^CLUBHOUSE,TRAINING,SQUAD,STADIUM,[A-Z ]+,FINANCES,/.test(R.names) && R.hs.every(h => h >= 24) && R.apart && R.low,
  'the rail: CLUBHOUSE, TRAINING, SQUAD (v269), STADIUM, TRANSFERS, FINANCES, then the physio, the scouts and the academy -- nine buttons, none on another, all on the screen (' + R.hs[0] + ' px tall)');
let B = await badges();
ok(B.finance === '' && B.club === '' && B.stadium === '' && B.squad === '', 'a new career: nothing counted on FINANCES (the deals ending this season are no nag), the Clubhouse, the Stadium or the SQUAD');

// --- THE CLUBHOUSE: ONE PAGE, THE CLUB'S TOWN HALL ---------------------------------------------------------------------------
let p = await rail('club');
let r = await K(`(()=>{ const B=document.getElementById('bpBody'), u=B.querySelector('.bpR .tplBtn'); return { well:(B.querySelector('.thWell')||{}).textContent, btn:u&&u.textContent, off:!!(u&&u.disabled), rows:B.querySelectorAll('.thRow').length,
  others:[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"],[data-mg="goclub"]')].filter(e=>e.dataset.b!=='club').length }; })()`);
ok(/CLUBHOUSE/.test(p.title) && p.tabs === '' && r.well === 'LEVEL 2 UNLOCKSTHE CABIN' && r.rows === 5 && r.btn === 'UPGRADE · $400K' && r.off && !r.others,
  'the Clubhouse: one page, no tabs -- LEVEL 2 UNLOCKS THE CABIN, five rows, UPGRADE · $400K (not with $250K), and no other building\'s upgrade on it');
await K(`(()=>{ const d=CAREER.data; d.budget=1000000; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody .bpR [data-mg="up"][data-b="club"]'); await page.waitForTimeout(250);
r = await K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'); return { lv:lvOf(d,'club'), budget:d.budget, lvl:(B.querySelector('.bpLvl')||{}).textContent, well:(B.querySelector('.thWell')||{}).textContent,
  btn:(B.querySelector('.bpR .tplBtn')||{}).textContent, physio:!document.querySelector('#chCampus [data-bldg="physio"]').classList.contains('locked') }; })()`);
info('UPGRADE: ' + JSON.stringify(r));
ok(r.lv === 2 && r.budget === 600000 && r.lvl === 'THE CABINLEVEL 2 OF 4' && r.well === 'LEVEL 3 UNLOCKSTHE CLUBHOUSE' && r.btn === 'UPGRADE · $2M' && r.physio,
  'UPGRADE with $1M: the cabin ($400K paid), the page now what clubhouse 3 unlocks and UPGRADE · $2M; the physio\'s plot open on the rail');
await back();

// --- TRAINING (STAFF ITS FOURTH TAB) AND THE SQUAD (v269) ----------------------------------------------------------------------
p = await rail('train');
ok(/TRAINING/.test(p.title) && p.tabs === 'Tactics,Selection,Pitch,Staff', 'TRAINING: Tactics, Selection, Pitch and Staff (' + p.tabs + ')');
await page.click('#bpTabs .bpTab:text-is("Staff")'); await page.waitForTimeout(150);
r = await K(`(()=>({ on:(document.querySelector('#bpTabs .bpTab.on')||{}).textContent||'', head:(document.querySelector('#bpBody .stfHead span')||{}).textContent||'', posts:document.querySelectorAll('#bpBody .coPost').length, up:document.querySelectorAll('#bpBody [data-mg="up"]').length }))()`);
ok(r.on === 'Staff' && /^YOUR STAFF · \d OF 5$/.test(r.head.trim()) && r.posts === 5 && !r.up, 'Training\'s Staff tab (v269): ' + r.head.trim() + ', a tile a post, no building to put up on it');
await page.click('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(100);
await back();
p = await rail('squad');
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { head:(B.querySelector('.sqHead span')||{}).textContent||'', rows:B.querySelectorAll('.sqMoodL .mgRow').length, n:CAREER.data.roster.length,
  room:(B.querySelector('.sqRoom .sqWho b')||{}).textContent||'', up:B.querySelectorAll('[data-mg="up"]').length }; })()`);
ok(/SQUAD/.test(p.title) && p.tabs === '' && /^DRESSING ROOM · [A-Z ]+ \d\.\d$/.test(r.head.trim()) && r.rows === r.n && r.room === 'THE DRESSING ROOM' && !r.up,
  'SQUAD (v269): a page of its own, no tabs -- ' + r.head.trim() + ', a row a man (' + r.rows + '), the dressing room beside them, no building to put up on it');
await back();

// --- FINANCES ------------------------------------------------------------------------------------------------------------------
p = await rail('finance');
r = await K(`(()=>{ const B=document.getElementById('bpBody'), s=B.querySelector('.stBox'); return { tiles:[...B.querySelectorAll('.stTiles .clTile .clLbl')].map(e=>e.textContent).join(','), bank:(B.querySelector('.stTiles .clTile b')||{}).textContent,
  books:s?s.querySelectorAll('.finRow').length:0, bud:!!s&&[...s.querySelectorAll('.finRow')].some(e=>/^Budget/.test(e.textContent)), wells:s?[...s.querySelectorAll('.tplWell')].length:0 }; })()`);
info('Finances\' overview: ' + JSON.stringify(r));
ok(/FINANCES/.test(p.title) && p.tabs === 'Overview,Contracts,Sponsors' && p.on === 'Overview' && /^BANK,A WEEK(, PRE-SEASON)?,WAGES,TRANSFERS$/.test(r.tiles) && r.bank === '$600,000' && r.books >= 4 && !r.bud,
  'FINANCES: Overview, Contracts and Sponsors; the overview four tiles (' + r.tiles + '; the bank ' + r.bank + ') and the books under them (' + r.books + ' rows), no Budget row (the BANK tile says it)');
await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(150);
r = await K(`(()=>({ n:document.querySelectorAll('#bpBody .sqList .mgRow').length, want:CAREER.data.roster.length, pid:CAREER.data.roster[3].id }))()`);
await page.evaluate(id => document.querySelector(`#bpBody .sqList .mgRow[data-pid="${id}"]`).click(), r.pid); await page.waitForTimeout(150);
const deal = await page.$$eval('#bpBody .sqFoot .tplBtn', ns => ns.map(n => n.textContent).join(' / '));
ok(r.n === r.want && deal === 'SELL / NEW DEAL', 'Contracts: the squad, every man (' + r.n + '), a man tapped in short with SELL and NEW DEAL (the Clubhouse\'s Squad, moved)');
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
r = await K(`(()=>({ seg:[...document.querySelectorAll('#bpBody .spSegB')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(' / '), calls:/WHO CALLS/.test(document.getElementById('bpBody').textContent), rows:document.querySelectorAll('#bpBody .spRow').length }))()`);
await page.click('#bpBody [data-stad="spview"][data-v="offers"]'); await page.waitForTimeout(150);   // (v264: YOUR SPONSORS, then OFFERS)
const offv = await K(`(()=>({ calls:/WHO CALLS/.test(document.getElementById('bpBody').textContent), on:(document.querySelector('#bpBody .spSegB.on')||{}).textContent }))()`);
ok(/^YOUR SPONSORS · \d+\* \/ OFFERS · \d+$/.test(r.seg) && !r.calls && r.rows > 0 && offv.calls && /^OFFERS · \d+$/.test(offv.on),
  'Sponsors: in Finances now -- YOUR SPONSORS (' + r.rows + ' rows: nobody yet, and what\'s open) and OFFERS (WHO CALLS) (v264)');
await back();

// --- THE STADIUM ---------------------------------------------------------------------------------------------------------------
p = await rail('stadium');
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { tk:B.querySelectorAll('.tkRow').length, rate:!!B.querySelector('[data-stad="seatrate"]')||/GOING RATE/.test(B.textContent), books:B.querySelectorAll('.finRow').length,
  tiles:[...B.querySelectorAll('.stTiles .clLbl')].map(e=>e.textContent).join(',') }; })()`);
ok(p.tabs === 'Ticket,Stands' && p.on === 'Ticket' && r.tk >= 1 && !r.rate && !r.books,
  'the Stadium: Ticket and Stands; TICKET a price a stand (' + r.tk + ' rows), no BACK TO THE GOING RATE, the books in Finances now (tiles: ' + r.tiles + ')');
await back();

// --- FROM THE HUB'S BOXES ------------------------------------------------------------------------------------------------------
p = await box('#careerHub .chNews');
ok(/NEWS/.test(p.title) && p.tabs === '' && await page.$('#bpBody .tplPage, #bpBody .nwList, #bpBody .tplBox'), 'the hub\'s NEWS box: the news, a page of its own (' + p.title + ')');
await back();
p = await box('#careerHub .chFix');
const fx = await page.$$eval('#bpBody .mgFx', ns => ns.length);
await page.click('#bldgPanel .bpTab:text-is("League")'); await page.waitForTimeout(150);
const lg = !!(await page.$('#bpBody .lgBox'));
ok(/FIXTURES/.test(p.title) && p.tabs === 'Fixtures,League' && p.on === 'Fixtures' && fx > 0 && lg, 'the hub\'s FIXTURES box: Fixtures (' + fx + ' games) and the League, a page of their own');
await back();
p = await box('#careerHub .chOver');
const wells = await page.$$eval('#bpBody .clTpl .tplWell', ns => ns.map(n => n.textContent).join(' | '));
ok(/THE CLUB/.test(p.title) && p.tabs === '' && wells === 'THE CLUB NOW | HISTORY | RECORDS', 'the hub\'s CLUB OVERVIEW (MORE ›): THE CLUB, the club now, its history and its records (' + wells + ')');
await back();

// --- DECORATE ON THE CAMPUS ------------------------------------------------------------------------------------------------------
const dec = () => page.evaluate(() => { const b = document.querySelector('#careerHub .cpDecor'), r = b.getBoundingClientRect(); return { lock: b.classList.contains('lock'), ic: b.querySelector('.hic').dataset.ic, t: b.textContent.trim(), on: r.width > 0 && r.bottom <= innerHeight && r.right <= innerWidth }; });
let d0 = await dec();
p = await box('#careerHub .cpDecor');
const locked = await page.textContent('#bpBody');
await back();
await K(`(()=>{ const d=CAREER.data; d.lv.club=3; mgSave(d); renderHub(); return 1; })()`); await page.waitForTimeout(150);
const d1 = await dec();
p = await box('#careerHub .cpDecor');
ok(d0.t === 'DECORATE' && d0.on && d0.lock && d0.ic === 'lock' && /COMES WITH CLUBHOUSE 3/.test(locked) && !d1.lock && d1.ic === 'decorate' && p.tabs === 'Trees,Garden,Plaza',
  'DECORATE on the campus: a padlock on it at the cabin (its page says it comes with clubhouse 3); at clubhouse 3 open, Trees, Garden and Plaza');
await back();

// --- WHAT'S WAITING, ON FINANCES --------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, p=d.roster[2]; p.cAsk={wage:p.wage*2, wk:d.weeks||0}; d.spOff=[{id:1, k:'board', sp:{name:'Acme Pies', short:'ACME'}, sz:0, wk:1000, yrs:1, m:1, at:d.weeks||0}]; mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(100);
B = await badges();
info('the rail\'s counts: ' + JSON.stringify(B));
ok(B.finance === '2|1 man wants a new deal · 1 sponsor’s offer waiting' && B.club === '' && B.stadium === '', 'a man asking for a new deal and a sponsor\'s offer: FINANCES 2, each said on it; the Clubhouse and the Stadium count nothing');

process.exitCode = rep.finish();
await browser.close();
