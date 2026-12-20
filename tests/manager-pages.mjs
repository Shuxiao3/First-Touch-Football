// FOOTBALL CLASSIC, THE CAREER'S PAGES REARRANGED (v263; v274: GAMEPLAN, and FINANCES gone -- its Contracts the
// SQUAD's, its Sponsors the Stadium's). The rail: CLUBHOUSE, GAMEPLAN, TRAINING, SQUAD, STADIUM, TRANSFERS, then the
// physio, the scouts and the academy. The Clubhouse, the club's town hall: what's open at the level it's at, a
// level tapped for what it'd unlock, UPGRADE, and no other building's upgrade on it (v323: and tabs -- Club overview, Fans,
// Global presence, Loyalty, each with its graph and WHAT MOVED IT, the BANK in the level panel). GAMEPLAN: Team sheet and
// Instructions (v311; v285 Tactics and Selection). TRAINING: its staff, no tabs (v285: the pitch's tab gone). SQUAD: Mood (the dressing room's mood in its well, a row a man, the dressing room
// beside them) and Contracts (the squad and their deals). The Stadium: Ticket (a price a stand, no BACK TO THE GOING
// RATE), Stands and Sponsors. NEWS, FIXTURES (and the League) and the Club overview from the hub's boxes; DECORATE a button on the
// campus, a padlock on it till clubhouse 3. The SQUAD counts the men asking for a new deal, the Stadium the sponsors'
// offers waiting. On a copy the test can reach.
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
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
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
ok(R.ids === 'club,plan,train,squad,stadium,market,physio,scouting,academy' && /^CLUBHOUSE,GAMEPLAN,TRAINING,SQUAD,STADIUM,[A-Z ]+,/.test(R.names) && !/FINANCES/.test(R.names) && R.hs.every(h => h >= 24) && R.apart && R.low,
  'the rail: CLUBHOUSE, GAMEPLAN (v274), TRAINING, SQUAD (v269), STADIUM, TRANSFERS, then the physio, the scouts and the academy -- no FINANCES (v274), nine buttons, none on another, all on the screen (' + R.hs[0] + ' px tall)');
let B = await badges();
ok(!('finance' in B) && B.club === '' && B.stadium === '' && B.squad === '' && B.plan === '', 'a new career: nothing counted on the Clubhouse, GAMEPLAN, the Stadium or the SQUAD (the deals ending this season are no nag)');

// --- THE CLUBHOUSE: THE CLUB'S TOWN HALL, AND ITS TABS ---------------------------------------------------------------------------
let p = await rail('club');
const thNow = await K(`(document.querySelector('#bpBody .thWell')||{}).textContent`);
await page.click('#bpBody .clNode[data-k="2"]'); await page.waitForTimeout(100);   // (v274: the level you're at first; the next a tap)
let r = await K(`(()=>{ const B=document.getElementById('bpBody'), u=B.querySelector('.bpR .tplBtn'); return { well:(B.querySelector('.thWell')||{}).textContent, btn:u&&u.textContent, off:!!(u&&u.disabled), rows:B.querySelectorAll('.thRow').length,
  others:[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"],[data-mg="goclub"]')].filter(e=>e.dataset.b!=='club').length }; })()`);
const bank = await page.evaluate(() => { const b = [...document.querySelectorAll('#bldgPanel .thBank')]; return { n: b.length, inLvl: !!(b[0] && b[0].closest('.bpLvl')), t: b[0] && b[0].textContent, dot: b[0] && getComputedStyle(b[0], '::before').content }; });
ok(p.tabs === 'Clubhouse,Club overview,Fans,Global presence,Loyalty' && p.on === 'Clubhouse' && bank.n === 1 && bank.inLvl && bank.t === 'BANK $250K' && (bank.dot === 'none' || bank.dot === 'normal'),
  'the Clubhouse\'s tabs (v323): Clubhouse, Club overview, Fans, Global presence, Loyalty, on the Clubhouse; the BANK in its level panel, no dot before it (' + JSON.stringify(bank) + ')');
ok(/CLUBHOUSE/.test(p.title) && thNow === 'OPEN AT LEVEL 1THE SHED' && r.well === 'LEVEL 2 WOULD UNLOCKTHE CABIN' && r.rows === 5 && r.btn === 'UPGRADE · $400K' && r.off && !r.others,
  'the Clubhouse: OPEN AT LEVEL 1, and LEVEL 2 tapped: WOULD UNLOCK THE CABIN, five rows, UPGRADE · $400K (not with $250K), and no other building\'s upgrade on it');
await K(`(()=>{ const d=CAREER.data; d.budget=1000000; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody .bpR [data-mg="up"][data-b="club"]'); await page.waitForTimeout(250);
r = await K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'); return { lv:lvOf(d,'club'), budget:d.budget, lvl:(B.querySelector('.bpLvl')||{}).textContent, well:(B.querySelector('.thWell')||{}).textContent,
  btn:(B.querySelector('.bpR .tplBtn')||{}).textContent, physio:!document.querySelector('#chCampus [data-bldg="physio"]').classList.contains('locked') }; })()`);
info('UPGRADE: ' + JSON.stringify(r));
ok(r.lv === 2 && r.budget === 600000 && r.lvl === 'THE CABINLEVEL 2 OF 4BANK $600K' && r.well === 'OPEN AT LEVEL 2THE CABIN' && r.btn === undefined && r.physio,
  'UPGRADE with $1M: the cabin ($400K paid), the page now what the cabin has open (v274: the next a tap away); the physio\'s plot open on the rail');
await back();

// --- GAMEPLAN (v274; v285 two tabs), TRAINING (v285: its staff, no tabs) AND THE SQUAD (v269) ---------------------------------
p = await rail('plan');
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { parts:['.shP .shPf .shField','.shP .shSdHd [data-mg="best8"]','.shP .shDock .shDockL'].map(q=>!!B.querySelector(q)).join(),
  seg:[...B.querySelectorAll('.shSeg2 .tplSegB')].map(n=>n.firstChild.textContent).join(), men:B.querySelectorAll('.shPf .shTile.pc').length }; })()`);
r.chips = await K(`[...document.querySelectorAll('#bpBody .shCh')].map(c=>c.querySelector('.shChT i').textContent+(c.closest('.shDkQs')?'@end':'')).join()`);
ok(/GAMEPLAN/.test(p.title) && p.tabs === 'Team sheet,Tactics' && p.on === 'Team sheet' && r.parts === 'true,true,true' && r.seg === '' && r.men === 9 && r.chips === 'SHAPE,WIDTH,STYLE,QUICK SUBS@end',
  'GAMEPLAN (v311; the pitch v312): Team sheet and TACTICS (v315; Instructions before), the Team sheet first, the men alone -- the nine on the pitch, under it WITH BALL / WITHOUT and SHAPE, WIDTH and STYLE (v322), down the right SQUAD with BEST 9, the bench and the men not taken (v322; under the pitch v313-v321; v315: no SQUAD / PLAN switch), QUICK SUBS at its foot (v316) -- ' + p.tabs + ' ' + JSON.stringify(r));
await page.click('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(150);
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { head:(B.querySelector('.shI .shShHd > span')||{}).textContent, seg:[...B.querySelectorAll('.shI .shPh .shPhB')].map(n=>n.textContent).join('|'), tag:(B.querySelector('.shI .shShPh')||{}).textContent, x:B.querySelectorAll('.shI .shShX').length, rows:B.querySelectorAll('.shI .shTi').length,
  pitch:!!B.querySelector('.shI .shPf .shField'), dots:B.querySelectorAll('.shI .shPf .shDot').length, tiles:B.querySelectorAll('.shI .shTile').length, old:B.querySelectorAll('.tiPitch').length,
  chips:[...B.querySelectorAll('.shI .shBar .shPlan .shCh .shChT i')].map(n=>n.textContent).join(), rail:!!B.querySelector('.shI .shRail') }; })()`);
ok(r.head === 'INSTRUCTIONS' && r.seg === 'WITH BALL|WITHOUT' && r.tag === 'WITH THE BALL' && !r.x && r.rows >= 4 && r.pitch && r.dots === 9 && !r.tiles && !r.old && r.chips === 'SHAPE,WIDTH,STYLE' && !r.rail,
  'GAMEPLAN\'s TACTICS (v313 Instructions): the pitch with the nine as dots, whole (v322), INSTRUCTIONS down the right with which half it\'s for, no ✕ and no rail (v315-v321 a card over half the pitch, its lines\' rail in it); under the pitch WITH BALL or WITHOUT and SHAPE, WIDTH and STYLE (v315; QUICK SUBS there till v316) -- ' + JSON.stringify(r));
await back();
p = await rail('train');
r = await K(`(()=>({ head:(document.querySelector('#bpBody .stfHead span')||{}).textContent||'', posts:document.querySelectorAll('#bpBody .coPost').length, up:document.querySelectorAll('#bpBody [data-mg="up"]').length }))()`);
ok(/TRAINING/.test(p.title) && p.tabs === '' && /^YOUR STAFF · \d OF 5$/.test(r.head.trim()) && r.posts === 5 && !r.up,
  'TRAINING (v285): its staff and no tabs (the pitch\'s tab gone; its level the clubhouse\'s) -- ' + r.head.trim() + ', a tile a post, no building to put up on it');
await back();
p = await rail('squad');
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { head:(B.querySelector('.sqHead span')||{}).textContent||'', rows:B.querySelectorAll('.sqMoodL .mgRow').length, n:CAREER.data.roster.length,
  room:(B.querySelector('.sqRoom .sqWho b')||{}).textContent||'', up:B.querySelectorAll('[data-mg="up"]').length }; })()`);
ok(/SQUAD/.test(p.title) && p.tabs === 'Mood,Contracts' && p.on === 'Mood' && /^DRESSING ROOM · [A-Z ]+ \d\.\d$/.test(r.head.trim()) && r.rows === r.n && r.room === 'THE DRESSING ROOM' && !r.up,
  'SQUAD (v269): Mood (v274: Contracts its second tab) -- ' + r.head.trim() + ', a row a man (' + r.rows + '), the dressing room beside them, no building to put up on it');
// --- CONTRACTS, THE SQUAD'S SECOND TAB (v274: Finances' before; Finances gone, and its overview with it) -------------------
await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(150);
r = await K(`(()=>({ n:document.querySelectorAll('#bpBody .sqList .mgRow').length, want:CAREER.data.roster.length, pid:CAREER.data.roster[3].id }))()`);
await page.evaluate(id => document.querySelector(`#bpBody .sqList .mgRow[data-pid="${id}"]`).click(), r.pid); await page.waitForTimeout(150);
const deal = await page.$$eval('#bpBody .sqFoot .tplBtn', ns => ns.map(n => n.textContent).join(' / '));
ok(r.n === r.want && deal === 'SELL / CUT / NEW DEAL', 'Contracts: the squad, every man (' + r.n + '), a man tapped in short with SELL, CUT (v314) and NEW DEAL');
await back();

// --- THE STADIUM: TICKET, STANDS AND SPONSORS (v274) ------------------------------------------------------------------------
p = await rail('stadium');
r = await K(`(()=>{ const B=document.getElementById('bpBody'); return { tk:B.querySelectorAll('.tkRow').length, rate:!!B.querySelector('[data-stad="seatrate"]')||/BACK TO THE GOING RATE/.test(B.textContent), head:(B.querySelector('.bpSect')||{}).textContent, books:B.querySelectorAll('.finRow').length,
  tiles:[...B.querySelectorAll('.stTiles .clLbl')].map(e=>e.textContent).join(',') }; })()`);
ok(p.tabs === 'Ticket,Stands,Sponsors' && p.on === 'Ticket' && r.tk >= 1 && !r.rate && !r.books && r.tiles === 'FANS,LOYALTY,PRESENCE,LAST CROWD' && /^TICKETS · GOING RATE \$\d+/.test(r.head),
  'the Stadium: Ticket, Stands and Sponsors (v274); TICKET a price a stand (' + r.tk + ' rows), no BACK TO THE GOING RATE (v281: the going rate on its head), no books (tiles: ' + r.tiles + ')');
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
r = await K(`(()=>({ seg:[...document.querySelectorAll('#bpBody .spSegB')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(' / '), calls:/WHO CALLS/.test(document.getElementById('bpBody').textContent), rows:document.querySelectorAll('#bpBody .spRow').length }))()`);
await page.click('#bpBody [data-stad="spview"][data-v="offers"]'); await page.waitForTimeout(150);   // (v264: YOUR SPONSORS, then OFFERS)
const offv = await K(`(()=>({ calls:/WHO CALLS/.test(document.getElementById('bpBody').textContent), on:(document.querySelector('#bpBody .spSegB.on')||{}).textContent }))()`);
ok(/^YOUR SPONSORS · \d+\* \/ OFFERS · \d+$/.test(r.seg) && !r.calls && r.rows > 0 && offv.calls && /^OFFERS · \d+$/.test(offv.on),
  'Sponsors: the Stadium\'s (v274) -- YOUR SPONSORS (' + r.rows + ' rows: nobody yet, and what\'s open) and OFFERS (WHO CALLS) (v264)');
await back();

// --- FROM THE HUB'S TOP BAR, ITS NEXT GAME AND THE MENU (v352: the NEWS, FIXTURES and CLUB OVERVIEW boxes gone) -----------------
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
p = await box('#hubMenu [data-hm="news"]');
ok(/NEWS/.test(p.title) && p.tabs === '' && await page.$('#bpBody .tplPage, #bpBody .nwList, #bpBody .tplBox'), 'the MENU\'s NEWS (v352; the hub\'s NEWS box before): the news, a page of its own (' + p.title + ')');
await back();
p = await box('#careerHub .chNext');
const fx = await page.$$eval('#bpBody .mgFx', ns => ns.length);
await page.click('#bldgPanel .bpTab:text-is("League")'); await page.waitForTimeout(150);
const lg = !!(await page.$('#bpBody .lgBox'));
ok(/FIXTURES/.test(p.title) && p.tabs === 'Fixtures,League' && p.on === 'Fixtures' && fx > 0 && lg, 'the hub\'s next game (v352; the FIXTURES box before): Fixtures (' + fx + ' games) and the League, a page of their own');
await back();
// (v285) the fans' Loyalty and the club's Global presence, out of 100; (v352) four coins in the top bar: the money, the fans, Loyalty, Global presence
const ov = await K(`(()=>{ const d=CAREER.data, R=[...document.querySelectorAll('#careerHub .chTop .chCoin')]; return { rows: R.map(e=>e.dataset.ft).join(','), ic: R.map(e=>e.querySelector('.hic').dataset.ic).join(','),
  budget: document.getElementById('chBudget').textContent, wantB: money(Math.round(d.budget)), fans: document.getElementById('chLoyal').textContent, wantF: fansShort(fansOf(d)),
  loy: document.getElementById('chLoy').textContent, pres: document.getElementById('chPres').textContent, want: [String(Math.round(loyOf(d))), String(Math.round(presOf(d)))], cap: !!document.getElementById('chCap'),
  sub: document.getElementById('chSub').textContent, old: document.querySelectorAll('#careerHub .chNews, #careerHub .chFix, #careerHub .chOver').length }; })()`);
ok(ov.rows === 'Club overview,Fans,Loyalty,Global presence' && ov.ic === 'funds,fans,loyalty,presence' && ov.budget === ov.wantB && ov.fans === ov.wantF && ov.loy === ov.want[0] && ov.pres === ov.want[1] && /^\d+$/.test(ov.loy) && /^\d+$/.test(ov.pres) && !ov.cap && !ov.old && /^Division 2 · \d+(st|nd|rd|th)$/.test(ov.sub),
  'the hub\'s top bar (v352): four coins, the money (' + ov.budget + '), the fans (' + ov.fans + '), Loyalty ' + ov.loy + ' and Global presence ' + ov.pres + '; the league and place under the club\'s name (' + ov.sub + '); no NEWS, FIXTURES or CLUB OVERVIEW boxes');
p = await box('#careerHub .chCoin[data-ft="Club overview"]');
const wells = await page.$$eval('#bpBody .clTpl .tplWell', ns => ns.map(n => n.textContent).join(' | '));
ok(/CLUBHOUSE/.test(p.title) && p.on === 'Club overview' && wells === 'THE CLUB NOW | HISTORY | RECORDS', 'the money\'s coin: the Clubhouse on its Club overview tab (v323; THE CLUB before), the club now, its history and its records (' + wells + ')');
await back();

// --- (v352) THE CAREER BAR ON THE PAGES: the money and the fans in sight on the pages that spend or earn them, not the Gameplan --
const bars = await K(`(()=>{ const out=[]; for(const id of ['club','train','squad','market','stadium','physio','scouting','academy','decor','plan','news','fixtures']){ openBuilding(id);
    const H=document.getElementById('careerHub'), t=document.querySelector('#careerHub .chTop').getBoundingClientRect(), i=document.querySelector('#bldgPanel .bpInner').getBoundingClientRect(), m=document.querySelector('#careerHub .chTop [data-hub="menu"]');
    const hit=document.elementFromPoint(t.left+t.width/2, t.top+t.height/2), up=H.classList.contains('barUp');
    out.push(id+':'+(up&&t.height>0&&t.bottom<=i.top&&t.top>=0&&H.querySelector('.chTop').contains(hit)&&m.getBoundingClientRect().width>0?'bar':up?'BAD':'-')); hideBldg(); }
  return { pages: out.join(','), after: document.getElementById('careerHub').classList.contains('barUp') }; })()`);
ok(bars.pages === 'club:bar,train:bar,squad:bar,market:bar,stadium:bar,physio:bar,scouting:bar,academy:bar,decor:bar,plan:-,news:-,fixtures:-' && !bars.after,
  'the career bar (the club, the week, the four coins and MENU) over the Clubhouse, Training, Squad, Transfers, Stadium, Physio, Scouting, Academy and Decorate, the page under it; not over the Gameplan, the news or the fixtures, and gone back on the campus (' + bars.pages + ')');
const live = await K(`(()=>{ const d=CAREER.data, b0=d.budget; openBuilding('market'); d.budget=b0-123456; paintBuilding(); const t=document.getElementById('chBudget').textContent, want=money(Math.round(d.budget)); d.budget=b0; hideBldg(); renderHub(); return { t, want }; })()`);
ok(live.t === live.want, 'the bar keeps up: money spent on a page is off the coin at once (' + live.t + ')');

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

// --- WHAT'S WAITING: THE SQUAD AND THE STADIUM (v274) --------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, p=d.roster[2]; p.cAsk={wage:p.wage*2, wk:d.weeks||0}; d.spOff=[{id:1, k:'board', sp:{name:'Acme Pies', short:'ACME'}, sz:0, wk:1000, yrs:1, m:1, at:d.weeks||0}]; mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(100);
B = await badges();
info('the rail\'s counts: ' + JSON.stringify(B));
ok(B.squad === '1|1 man wants a new deal' && B.stadium === '1|1 sponsor’s offer waiting' && B.club === '' && !('finance' in B), 'a man asking for a new deal and a sponsor\'s offer: the SQUAD 1 and the Stadium 1, each said on it (v274: FINANCES 2 before); the Clubhouse counts nothing');

// --- (v323) FANS, GLOBAL PRESENCE AND LOYALTY: A TAB EACH IN THE CLUBHOUSE, A GRAPH AND WHAT MOVED IT ------------------------------
const sim = await K(`(()=>{ const d=CAREER.data, f0=d.fl&&d.fl.p[0]&&d.fl.p[0].slice(); let k=0; while(k++<16){ if(d.phase==='review'){ mgNewSeason(d); continue; } if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); }
  mgSave(d); renderHub(); const L=d.fl, l=L.p[L.p.length-1], sum=i=>L.e.reduce((a,e)=>a+e.v[i],0);
  return { f0, pts:L.p.length, ev:L.e.length, games:L.e.filter(e=>/^(Won|Drew|Lost) \\d+–\\d+ v /.test(e.x)).length, weeks:L.e.filter(e=>e.x==='week').length,
    gap:[Math.abs(sum(0)-(l[2]-L.p[0][2])), Math.abs(sum(1)-(l[3]-L.p[0][3])), Math.abs(sum(2)-(l[4]-L.p[0][4]))].map(n=>Math.round(n*10)/10), tol:[L.e.length, L.e.length*0.1] }; })()`);
info('the fans\' record after 16 days: ' + JSON.stringify(sim));
ok(sim.f0 && sim.f0[0] === 1 && sim.games >= 3 && sim.weeks >= 3 && sim.pts > sim.games && sim.gap[0] <= sim.tol[0] && sim.gap[1] <= sim.tol[1] + 0.05 && sim.gap[2] <= sim.tol[1] + 0.05,
  'the fans\' record: a point from the first day, ' + sim.games + ' games and ' + sim.weeks + ' weeks among what moved them, and those moves add up to where each went (off by ' + sim.gap.join(', ') + ')');
const flv = () => page.evaluate(() => { const B = document.getElementById('bpBody'), t = (s, e) => ((e || B).querySelector(s) || {}).textContent || '';
  return { on: (document.querySelector('#bpTabs .bpTab.on') || {}).textContent || '', name: t('.flTpl .tipQ'), rg: [...B.querySelectorAll('.flRg button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join(','),
    tiles: [...B.querySelectorAll('.flTile span')].map(e => e.textContent).join(','), line: !!B.querySelector('.flGraph polyline.flLine'), ref: t('.flRefT'), rows: B.querySelectorAll('.flRow').length,
    first: t('.flRow span'), n: t('.flTpl .flN'), tip: !!(B.querySelector('.flTpl .tipQ') || {}).dataset?.tip }; });
await page.click('#careerHub .chCoin[data-ft="Fans"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);   // (v352: the fans' coin, the overview box's row before)
let fv = await flv();
info('Fans: ' + JSON.stringify(fv));
ok(fv.on === 'Fans' && fv.name === 'FANS' && fv.tip && fv.rg === 'MONTH,6 MONTHS,SEASON*,5 SEASONS' && fv.tiles === 'NOW,THE SEASON,HEADING FOR' && fv.line && /^LEAGUE’S USUAL /.test(fv.ref) && fv.rows > 0 && +fv.n === fv.rows,
  'the hub\'s Fans row: the Clubhouse\'s Fans tab -- FANS (a hold for its words), MONTH, 6 MONTHS, SEASON (on) and 5 SEASONS, NOW, THE SEASON and HEADING FOR, the graph with the league\'s usual, and WHAT MOVED IT (' + fv.rows + ' rows, the latest ' + fv.first + ')');
await page.click('#bpBody .flRg [data-r="month"]'); await page.waitForTimeout(120);
const sv = fv;
fv = await flv();
const mo = fv;
await page.click('#bpTabs .bpTab[data-tab="Loyalty"]'); await page.waitForTimeout(150);
const lv = await flv();
await page.click('#bpTabs .bpTab[data-tab="Global presence"]'); await page.waitForTimeout(150);
const pv = await flv();
ok(mo.rg === 'MONTH*,6 MONTHS,SEASON,5 SEASONS' && mo.tiles === 'NOW,THE MONTH,HEADING FOR' && mo.rows > 0 && mo.rows < sv.rows &&
   lv.name === 'LOYALTY' && lv.rg.startsWith('MONTH*') && lv.tiles === 'NOW,THE MONTH,SETTLES AT' && lv.ref === 'NORMAL 35' && lv.line &&
   pv.name === 'GLOBAL PRESENCE' && pv.rg.startsWith('MONTH*') && pv.tiles === 'NOW,THE MONTH,HEADING FOR' && /^LEAGUE’S USUAL /.test(pv.ref) && pv.line,
  'MONTH: the month\'s moves (' + mo.rows + ' of the season\'s ' + sv.rows + '), and the stretch kept on the other two tabs -- Loyalty (NORMAL 35, SETTLES AT; ' + lv.rows + ' rows) and Global presence (HEADING FOR; ' + pv.rows + ' rows)');
await page.click('#bpBody .flRg [data-r="season"]'); await page.waitForTimeout(100);
await page.click('#bpTabs .bpTab[data-tab="Club overview"]'); await page.waitForTimeout(150);
const go = await page.$$eval('#bpBody .clTpl .clKv.clGoT', ns => ns.map(n => n.dataset.t + (n.querySelector('.clGoA') ? '›' : '') + (n.dataset.tip ? '+tip' : '')).join(','));
await page.click('#bpBody .clKv.clGoT[data-t="Loyalty"]'); await page.waitForTimeout(150);
const toL = await flv();
await back();
await page.click('#careerHub .chCoin[data-ft="Global presence"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toP = await flv();
await back();
await page.click('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toC = await at();
await back();
ok(go === 'Fans›+tip,Loyalty›+tip,Global presence›+tip' && toL.on === 'Loyalty' && toL.name === 'LOYALTY' && toP.on === 'Global presence' && toP.name === 'GLOBAL PRESENCE' && toC.on === 'Clubhouse',
  'the Club overview\'s Fans, Loyalty and Global presence rows (a › and a hold each) tap to their tabs, as do the hub\'s; the campus\'s CLUBHOUSE opens on the Clubhouse (' + go + ')');

process.exitCode = rep.finish();
await browser.close();
