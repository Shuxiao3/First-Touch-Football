// FOOTBALL CLASSIC, THE CAREER'S PAGES REARRANGED (v263; v274: GAMEPLAN, and FINANCES gone -- its Contracts the
// SQUAD's, its Sponsors the Stadium's). The rail: CLUBHOUSE, GAMEPLAN, TRAINING, SQUAD, STADIUM, TRANSFERS, then the
// physio, the scouts and the academy. (v353, layout A) The Clubhouse: CLUB, BUILDING and RECORDS, its level in the chip by
// the title. BUILDING its levels as rows, the next picked: what it'd open, UPGRADE and the bank against it, and no other
// building's upgrade on it; CLUB four tiles (the bank, the fans, loyalty, global presence) with a line each, and what
// moved the one picked; RECORDS the club's records and the season. GAMEPLAN: Team sheet and Tactics (v311; v285 Tactics
// and Selection). TRAINING: its staff, no tabs (v285: the pitch's tab gone). SQUAD: Mood (a row a man, the unhappiest
// first, the one picked in the card) and Contracts (the squad and their deals, RENEW in the card). The Stadium: Ground
// (drawn from above, the level's parts), Tickets (the price, the crowd and the gate, five prices round it; no BACK TO
// THE GOING RATE) and Sponsors (every place, who has it, the offers). NEWS, FIXTURES (and the League) and the Clubhouse's
// CLUB from the hub's top bar; DECORATE a button on the campus, a padlock on it till clubhouse 3. The SQUAD counts the
// men asking for a new deal, the Stadium the sponsors' offers waiting, on the rail and on their tabs. On a copy the test
// can reach.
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

// --- THE CLUBHOUSE (v353, layout A): CLUB, BUILDING AND RECORDS; the campus's CLUBHOUSE opens on BUILDING ---------------------
let p = await rail('club');
// BUILDING (v366, the A7 page): the clubhouse's levels down a line (its number or a tick, its name, what it opens, its price),
// the one picked in the card -- its cost against what you have, everything it opens, UPGRADE for the next
const bld = () => K(`(()=>{ const B=document.getElementById('bpBody'), c=B.querySelector('.laR .laCard'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', u=c&&c.querySelector('.laActs .tplBtn');
  return { rows:[...B.querySelectorAll('.bdL .bdR[data-mg="thlv"]')].map(r=>r.dataset.k+(r.classList.contains('on')?'*':'')+' '+t('.bdT b',r)+' '+['done','next','later'].find(k=>r.classList.contains(k))+(t(':scope > strong',r)?' '+t(':scope > strong',r):'')).join(' / '),
    name:t('.bdH',c), box:[...c.querySelectorAll('.laBox')].map(e=>t('i',e)+' '+t('b',e)).join(' | '), opens:[...c.querySelectorAll('.bdO > div')].map(e=>t('b',e)+(t('span > i',e)?':'+t('span > i',e):'')).join(' / '), xpl:[...c.querySelectorAll('.bdO > div')].every(e=>e.dataset.xpl),
    btn:u?u.textContent:'', off:!!(u&&u.disabled), why:u&&u.dataset.xpl||'', done:t('.bdOk',c), chip:document.getElementById('bpChip').textContent,
    others:[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"],[data-mg="goclub"]')].filter(e=>e.dataset.b!=='club').length }; })()`);
const lvTap = async k => { await page.click(`#bpBody .bdR[data-mg="thlv"][data-k="${k}"]`); await page.waitForTimeout(100); };
const c2 = await bld(); await lvTap(1); const c1 = await bld(); await lvTap(3); const c3 = await bld();
info('BUILDING: ' + JSON.stringify({ c2, c1, c3 }));
ok(/CLUBHOUSE/.test(p.title) && p.tabs === 'Club,Building,Records' && p.on === 'Building' && c2.chip === 'LEVEL 1 · THE SHED',
  'the Clubhouse\'s tabs (v353): Club, Building and Records, the campus\'s CLUBHOUSE on Building; its level in the chip by the title (' + c2.chip + ')');
ok(c2.rows === '1 The shed done / 2* The cabin next $400K / 3 The clubhouse later $2M / 4 The hall later $8M' && c2.name === 'The cabin' && c2.box === 'COST $400K | YOU HAVE $250K'
   && /Physio/.test(c2.opens) && /Scouts/.test(c2.opens) && /Training:up to level 2/.test(c2.opens) && /Stadium:up to level 3/.test(c2.opens) && /Shirt sponsor/.test(c2.opens) && c2.xpl && c2.btn === 'UPGRADE · $400K' && c2.off && /budget/.test(c2.why) && !c2.others
   && c1.name === 'The shed' && c1.done === 'BUILT' && !c1.btn && !c1.others && c3.btn === 'BUILD LEVEL 2 FIRST' && c3.off,
  'BUILDING: the four levels down a line, each one\'s price at the right, the next (The cabin) picked -- $400K against the $250K you have, what it opens (' + c2.opens + '), UPGRADE greyed (' + c2.why + '); LEVEL 1 tapped: The shed, BUILT; LEVEL 3: BUILD LEVEL 2 FIRST; no other building\'s upgrade on it');
await lvTap(2);
await K(`(()=>{ const d=CAREER.data; d.budget=1000000; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody .laCard [data-mg="up"][data-b="club"]'); await page.waitForTimeout(250);
let r = await K(`(()=>{ const d=CAREER.data; return { lv:lvOf(d,'club'), budget:d.budget, physio:!document.querySelector('#chCampus [data-bldg="physio"]').classList.contains('locked') }; })()`);
const u2 = await bld(); await lvTap(3); const u3 = await bld();
info('UPGRADE: ' + JSON.stringify({ r, u2, u3 }));
ok(r.lv === 2 && r.budget === 600000 && u2.name === 'The cabin' && u2.done === 'BUILT' && u2.btn === '' && u2.chip === 'LEVEL 2 · THE CABIN'
   && u2.rows === '1 The shed done / 2* The cabin done / 3 The clubhouse next $2M / 4 The hall later $8M' && u3.box === 'COST $2M | YOU HAVE $600K' && u3.btn === 'UPGRADE · $2M' && u3.off && r.physio,
  'UPGRADE with $1M: the cabin ($400K paid), its card BUILT, a tick on its row and the chip LEVEL 2; the next (The Clubhouse) $2M against $600K; the physio\'s plot open on the rail');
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
// (v366, the A7 page) MOOD: a row a man, the unhappiest first; nobody tapped, the dressing room beside them (what you can do
// for the whole squad); a man tapped, his card: why, who he gets on with, and the six things you can do with him
const sq = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', c=B.querySelector('.laR .laCard'), R=[...B.querySelectorAll('.laRows .laRow')];
  const mor=id=>{ const p=d.roster.find(x=>x.id===id); return p.mor??MOR0; }, w=d.roster.reduce((a,p)=>a+(p.wage||0),0);
  return { rows:R.length, n:d.roster.length, pids:R.map(r=>+r.dataset.pid), on:R.filter(r=>r.classList.contains('on')).map(r=>+r.dataset.pid), chips:[...B.querySelectorAll('.laTop .laChip')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(','),
    low:R.every((r,i)=>!i||mor(+R[i-1].dataset.pid)<=mor(+r.dataset.pid)), card:c?t('.a7Nm b',c):'', top:c?t('.a7Top',c):'', team:c?[...c.querySelectorAll('[data-mg="team"]')].map(b=>b.dataset.k).join():'', subs:c?[...c.querySelectorAll('.m7T b')].map(b=>b.textContent).join():'',
    acts:c?[...c.querySelectorAll('.laActs .tplBtn')].map(b=>b.textContent).join(' / '):'', chip:document.getElementById('bpChip').textContent, want:money(w)+'/WK', up:B.querySelectorAll('[data-mg="up"]').length, pid3:d.roster[3].id, name3:d.roster[3].name }; })()`);
r = await sq();
await page.click('#bpBody .laRows .laRow >> nth=0'); await page.waitForTimeout(150); const man = await sq();
info('SQUAD: ' + JSON.stringify({ r, man: { on: man.on, card: man.card, subs: man.subs } }));
ok(/SQUAD/.test(p.title) && p.tabs === 'Mood,Contracts' && p.on === 'Mood' && r.chip === r.want && r.chips === 'ALL ' + r.n + '*,UNHAPPY 0' && r.rows === r.n && r.low && !r.on.length && r.card === 'Dressing room' && r.team === 'talk,meal,off,win' && !r.up
   && man.on.join() === String(r.pids[0]) && man.card !== r.card && man.subs === 'TALK,HIS ROLE,BONUS,TIME OFF,PAIR UP,TRAINING',
  'SQUAD (v269): Mood (v274: Contracts its second tab; v366 the A7 page) -- the wage bill in the chip (' + r.chip + '), a row a man (' + r.rows + ') the unhappiest first, the dressing room beside them till one\'s tapped (' + r.team + '), then his card (' + man.card + ': ' + man.subs + '), no building to put up on it');
// --- CONTRACTS, THE SQUAD'S SECOND TAB (v274: Finances' before; Finances gone, and its overview with it) -------------------
await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(150);
r = await sq();
await page.click(`#bpBody .laRows .laRow[data-pid="${r.pid3}"]`); await page.waitForTimeout(150);
const deal = await sq();
info('CONTRACTS: ' + JSON.stringify({ chips: r.chips, chip: r.chip, on: r.on, deal: { on: deal.on, card: deal.card, acts: deal.acts } }));
ok(r.rows === r.n && r.chip === r.want && deal.on.join() === String(r.pid3) && r.name3.endsWith(deal.card.split(' ').pop()) && deal.acts === 'RENEW / CUT / LIST',
  'Contracts: the squad, every man (' + r.n + '), the wage bill by the title here too; a man tapped: his row lit and his deal in the card, ' + deal.acts + ' (v366; the wage on the button v353-v365)');
await back();

// --- THE STADIUM (v366, the A7 page): GROUND, TICKETS AND SPONSORS -------------------------------------------------------------
p = await rail('stadium');
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', lu=B.querySelector('.laActs [data-stad="upgrade"], .laActs .laBtn');
  return { chip:document.getElementById('bpChip').textContent, want:'LEVEL '+S.lvl+' · '+stadCap(d).toLocaleString()+' SEATS', title:groundName(d).toUpperCase(), pitch:!!B.querySelector('.gdGr .gdP'),
    built:[...B.querySelectorAll('.gdGr .gdSt.built')].map(e=>t('b',e)).join(), secs:[...B.querySelectorAll('.laR .a7Sec b')].map(e=>e.textContent).join(), parts:B.querySelectorAll('.laR .gdR[data-v]').length, up:lu?lu.textContent+(lu.disabled?' off':''):'' }; })()`);
info('GROUND: ' + JSON.stringify(r));
ok(p.tabs === 'Ground,Tickets,Sponsors' && p.on === 'Ground' && p.title === r.title && r.chip === r.want && r.pitch && r.built === 'NORTH BLEACHERS' && r.secs === 'UPGRADES AT THIS LEVEL,LEVEL 2 · FOUR STANDS' && r.parts === 4 && /^LEVEL UP · \$[\d.]+[KM] off$/.test(r.up),
  'the Stadium: Ground, Tickets and Sponsors (v353; Ticket, Stands and Sponsors v274-v352), its level and seats in the chip (' + r.chip + '); GROUND from above with the North bleachers built, the level\'s ' + r.parts + ' upgrades beside it and LEVEL UP not yet');
await page.click('#bldgPanel .bpTab:text-is("Tickets")'); await page.waitForTimeout(150);
const tk = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', s0=computeFinance(d).seats.filter(x=>!x.away)[0];
  return { price:t('.a7Step > strong'), step:B.querySelectorAll('.a7Step button').length, boxes:[...B.querySelectorAll('.laR .laBox > i')].map(e=>e.textContent).join(), sec:t('.laR .a7Sec b'), games:B.querySelectorAll('.laR .tkG').length, home:(d.gateLog||[]).filter(g=>g.s===(d.season||1)).length, pic:[...B.querySelectorAll('.gdGr .gdSt.built i')].map(e=>e.textContent).join(),
    now:s0.price, guess:/NEXT|CROWD|GOING RATE/.test(B.textContent), books:B.querySelectorAll('.finRow').length }; })()`);
const t0 = await tk();
await page.click('#bpBody .laR .a7Step button >> nth=1'); await page.waitForTimeout(150);
const t1 = await tk();
info('TICKETS: ' + JSON.stringify({ t0, t1 }));
ok(t0.price === '$' + t0.now && t0.pic === t0.price && t0.step === 2 && t0.boxes === 'THIS SEASON,SEATS FILLED' && t0.sec === 'LAST HOME GAMES' && t0.games === t0.home && !t0.guess && !t0.books && t1.now === t0.now + 1 && t1.price === '$' + t1.now && t1.pic === t1.price,
  'TICKETS: the price (' + t0.price + ', − and +) by the ground with it on the stand; + and it\'s ' + t1.price + ' on both; the home games that have been under it (' + t0.games + '), the season\'s takings and how full; nothing guessed about the next one, no books');
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'';
  return { heads:[...B.querySelectorAll('.laRows .laGrp')].map(e=>e.textContent).join(), rows:[...B.querySelectorAll('.laRows .laRow')].map(r=>r.dataset.v+':'+t('.spN',r)+(t('.laTag',r)?' '+t('.laTag',r):'')+(r.classList.contains('on')?'*':'')).join(' / '), wk:t('.laR .a7Top b'), sec:t('.laR .a7Sec b'), none:t('.laR .laNone'),
    badge:(document.querySelector('#bpTabs .bpTab[data-tab="Sponsors"]')||{}).dataset?.n||'' }; })()`);
info('SPONSORS: ' + JSON.stringify(r));
ok(r.heads === 'NORTH BOARD,SHIRT,STAND NAMES,GROUND NAME' && r.rows === 'freeN0:Empty / freeN1:Empty / kit:Empty / N: NEEDS ITS 2ND TIER / ground: NEEDS LEVEL 4' && r.wk === '$0' && r.sec === 'LAST GAMES' && r.none === 'NO GAMES YET' && !r.badge,
  'SPONSORS (v366; YOUR SPONSORS and OFFERS v264-v352): every place a sponsor can have, under the board or the stand it\'s on (' + r.heads + '): the North bleachers\' two and the shirt (the cabin\'s) empty, a stand\'s name with its second tier, the ground\'s at level 4; what they pay a week (' + r.wk + ') and the last games beside them');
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
// (v366, the A7 page) the Clubhouse's CLUB: four tiles -- the club's value, the fans, loyalty and global presence -- each its
// number, the week's change and a line of the last weeks; beside them what moved any of them this week. One opened: its graph
// over the four, how far back, and what moved it
const clv = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', T=[...B.querySelectorAll('.clTs > .clTl')], G=B.querySelector('.clBig:not(.out)');
  return { on:(document.querySelector('#bpTabs .bpTab.on')||{}).textContent||'', tiles:T.map(e=>t('.clTH b',e)).join(','), vals:T.map(e=>t(':scope > strong',e)).join(','),
    want:[['v',cvNow(d).v],['f',fansOf(d)],['l',loyOf(d)],['p',presOf(d)]].map(x=>clFig(...x)).join(','), lines:T.filter(e=>e.querySelector('.clSp polyline')).length,
    open:G?t('.clBH b',G):'', fig:G?t('.clBH strong',G):'', rg:G?[...G.querySelectorAll('.clRg button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join():'',
    secs:[...B.querySelectorAll('.laR .a7Sec b')].map(e=>e.textContent).join(), rows:[...B.querySelectorAll('.laR .clR')].map(e=>e.textContent), none:t('.laR .laNone') }; })()`);
const CLT = 'CLUB VALUE,FANS,LOYALTY,GLOBAL PRESENCE';
p = await box('#careerHub .chCoin[data-ft="Club overview"]');
const cv = await clv();
await page.click('#bpTabs .bpTab:text-is("Records")'); await page.waitForTimeout(150);
const rec = () => K(`(()=>{ const B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', c=B.querySelector('.laR .laCard');
  return { chips:[...B.querySelectorAll('.laTop .laChip')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(','), rows:[...B.querySelectorAll('.laRows .laRec')].map(r=>t('.laNm b',r)).join(','),
    card:c?t('.laWho b',c):'', boxes:c?[...c.querySelectorAll('.laBox > i')].map(e=>e.textContent).join(','):'', acts:c?[...c.querySelectorAll('.laActs .tplBtn')].map(b=>b.textContent).join(' / '):'' }; })()`);
const ra = await rec();
await page.click('#bpBody .laTop .laChip[data-v="season"]'); await page.waitForTimeout(150);
const rs = await rec();
await page.click('#bpBody .laCard [data-mg="lago"][data-t="League"]'); await page.waitForTimeout(150);
const toLg = { ...(await at()), box: !!(await page.$('#bpBody .lgBox')) };
info('CLUB and RECORDS: ' + JSON.stringify({ cv, ra, rs, toLg }));
ok(/CLUBHOUSE/.test(p.title) && cv.on === 'Club' && cv.tiles === CLT && cv.vals === cv.want && cv.lines === 4,
  'the money\'s coin: the Clubhouse on CLUB (v366; its Club overview v323-v352), the four tiles with what each is now (' + cv.vals + ') and a line each' + (cv.open ? ', ' + cv.open + ' open' : ''));
ok(ra.chips === 'ALL TIME*,THIS SEASON' && ra.rows === 'Most goals,Most games,Biggest win,Best crowd,Record signing,Record sale,Youngest,Youngest scorer' && rs.chips === 'ALL TIME,THIS SEASON*' && rs.rows === 'Most goals,Most assists,Most games,Biggest win,Best crowd,Top signing'
   && ra.card === 'SEASON 1' && ra.boxes === 'WON,DRAWN,LOST,GOALS,POINTS,PLAYED,SEASONS,PROMOTIONS,TITLES' && ra.acts === 'LEAGUE TABLE / FIXTURES' && /FIXTURES/.test(toLg.title) && toLg.on === 'League' && toLg.box,
  'RECORDS (v353; the Club overview\'s RECORDS and HISTORY before): the club\'s records ALL TIME (' + ra.rows.split(',').length + ') and THIS SEASON (' + rs.rows.split(',').length + '), the season\'s card beside them (won, drawn and lost, the goals, the seasons, promotions and titles); its LEAGUE TABLE a tap to the League');
await back();

// --- (v352) THE CAREER BAR ON THE PAGES: the money and the fans in sight on the pages that spend or earn them, not the Gameplan --
const bars = await K(`(()=>{ const out=[], la=[]; for(const id of ['club','train','squad','market','stadium','physio','scouting','academy','decor','plan','news','fixtures']){ openBuilding(id);
    const H=document.getElementById('careerHub'), t=document.querySelector('#careerHub .chTop').getBoundingClientRect(), i=document.querySelector('#bldgPanel .bpInner').getBoundingClientRect(), m=document.querySelector('#careerHub .chTop [data-hub="menu"]');
    const hit=document.elementFromPoint(t.left+t.width/2, t.top+t.height/2), up=H.classList.contains('barUp');
    out.push(id+':'+(up&&t.height>0&&t.bottom<=i.top&&t.top>=0&&H.querySelector('.chTop').contains(hit)&&m.getBoundingClientRect().width>0?'bar':up?'BAD':'-'));
    if(document.getElementById('bldgPanel').classList.contains('laOn')) la.push(id+(Math.abs(i.left-t.left)<=1&&Math.abs(i.right-t.right)<=1&&Math.abs(t.left-12)<=1?'':' '+Math.round(i.left)+'-'+Math.round(i.right)+' under '+Math.round(t.left)+'-'+Math.round(t.right))); hideBldg(); }
  return { pages: out.join(','), la: la.join(','), after: document.getElementById('careerHub').classList.contains('barUp') }; })()`);
ok(bars.pages === 'club:bar,train:bar,squad:bar,market:bar,stadium:bar,physio:bar,scouting:bar,academy:bar,decor:bar,plan:-,news:-,fixtures:-' && !bars.after,
  'the career bar (the club, the week, the four coins and MENU) over the Clubhouse, Training, Squad, Transfers, Stadium, Physio, Scouting, Academy and Decorate, the page under it; not over the Gameplan, the news or the fixtures, and gone back on the campus (' + bars.pages + ')');
ok(bars.la === 'club,squad,market,stadium', 'layout A\'s four pages (v353): the Clubhouse, the Squad, Transfers and the Stadium as wide as the career bar over them, 12 px in from each side (' + bars.la + ')');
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
await K(`(()=>{ const d=CAREER.data, p=d.roster[2]; p.cAsk={wage:p.wage*2, wk:d.weeks||0}; d.spOff=[spOfferFor(d,'board',new Set())]; mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(100);
B = await badges();
info('the rail\'s counts: ' + JSON.stringify(B));
ok(B.squad === '1|1 man wants a new deal' && B.stadium === '1|1 sponsor’s offer waiting' && B.club === '' && !('finance' in B), 'a man asking for a new deal and a sponsor\'s offer: the SQUAD 1 and the Stadium 1, each said on it (v274: FINANCES 2 before); the Clubhouse counts nothing');
// (v353) and on the page, a red count on the tab that has it: the SQUAD's Contracts, the Stadium's Sponsors -- there the offer on the place it's for, TAKE it
const tabN = () => page.evaluate(() => [...document.querySelectorAll('#bpTabs .bpTab')].map(n => n.textContent + (n.dataset.n ? '[' + n.dataset.n + ']' : '')).join(','));
await rail('squad'); const sqN = await tabN(); await back();
await rail('stadium'); const stN = await tabN();
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
const sp = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', c=B.querySelector('.laR .laCard');
  return { first:[...B.querySelectorAll('.laRows .laRow')].slice(0,1).map(r=>t('.spN',r)+(t('.laTag',r)?' '+t('.laTag',r):'')).join(), card:t('.a7Nm b',c), now:t('.spNow .spH b',c), offs:c.querySelectorAll('.spOf').length, acts:[...c.querySelectorAll('.laActs .tplBtn')].map(b=>b.textContent).join(' / '), ads:stadOf(d).ads.length, spOff:(d.spOff||[]).length }; })()`);
await page.click('#bpBody .laRows .laRow >> nth=0'); await page.waitForTimeout(150);
const so = await sp();
await page.click('#bpBody .laCard .laActs .tplBtn.pri'); await page.waitForTimeout(150);
const st = await sp(); const stN2 = await tabN();
await back();
B = await badges();
info('the tabs\' counts: ' + JSON.stringify({ sqN, stN, so, st, stN2, B }));
ok(sqN === 'Mood,Contracts[1]' && stN === 'Ground,Tickets,Sponsors[1]' && /1 OFFER/.test(so.first) && so.offs === 1 && so.ads === 0 && /^TAKE/.test(so.acts)
   && st.ads === 1 && !st.spOff && !/OFFER/.test(st.first) && !st.offs && stN2 === 'Ground,Tickets,Sponsors' && B.stadium === '',
  'on the pages (v353, v366): Contracts [1] and Sponsors [1]; the offer on the North board\'s first place (' + so.first + '), tapped, its terms and ' + so.acts + '; TAKE: the board taken (' + st.first + '), no offers left, the counts gone');

// --- (v323) FANS, GLOBAL PRESENCE AND LOYALTY: THEIR RECORD, AND (v353) A TILE EACH ON THE CLUBHOUSE'S CLUB, A LINE AND WHAT MOVED IT ---------
const sim = await K(`(()=>{ const d=CAREER.data, f0=d.fl&&d.fl.p[0]&&d.fl.p[0].slice(); let k=0; while(k++<16){ if(d.phase==='review'){ mgNewSeason(d); continue; } if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); }
  mgSave(d); renderHub(); const L=d.fl, l=L.p[L.p.length-1], sum=i=>L.e.reduce((a,e)=>a+e.v[i],0);
  return { f0, pts:L.p.length, ev:L.e.length, games:L.e.filter(e=>/^(Won|Drew|Lost) \\d+–\\d+ v /.test(e.x)).length, weeks:L.e.filter(e=>e.x==='week').length,
    gap:[Math.abs(sum(0)-(l[2]-L.p[0][2])), Math.abs(sum(1)-(l[3]-L.p[0][3])), Math.abs(sum(2)-(l[4]-L.p[0][4]))].map(n=>Math.round(n*10)/10), tol:[L.e.length, L.e.length*0.1] }; })()`);
info('the fans\' record after 16 days: ' + JSON.stringify(sim));
ok(sim.f0 && sim.f0[0] === 1 && sim.games >= 3 && sim.weeks >= 3 && sim.pts > sim.games && sim.gap[0] <= sim.tol[0] && sim.gap[1] <= sim.tol[1] + 0.05 && sim.gap[2] <= sim.tol[1] + 0.05,
  'the fans\' record: a point from the first day, ' + sim.games + ' games and ' + sim.weeks + ' weeks among what moved them, and those moves add up to where each went (off by ' + sim.gap.join(', ') + ')');
// what moved each this month (four weeks), the latest first
const mv = await K(`(()=>{ const d=CAREER.data; cvNote(d); const now=flT(d), of=k=>{ const r=clPts(d,k).filter(p=>p[0]<now-4+0.05).pop(); return clEv(d,k).filter(e=>(!r||e.t>r[0]+1e-9)&&!clNil(k,e.v)); }, last=k=>{ const e=of(k).pop(); return e?e.x:'-'; };
  return { n:['f','l','p'].map(k=>of(k).length), last:['f','l','p'].map(last) }; })()`);
await K(`(()=>{ CAREER.data.press=null; if(CAREER.data.pile) CAREER.data.pile.opened=true; pileHide(); ['pressModal','storyModal'].forEach(k=>document.getElementById(k).classList.remove('on')); return 1; })()`);   // (no press conference and no papers over the page)
const tile = async k => { if(await page.$('#bpBody .clBig:not(.out) .a7Back')){ await page.click('#bpBody .clBig .a7Back'); await page.waitForTimeout(600); } if(!k) return clv(); await page.click(`#bpBody .clTl[data-v="${k}"]`); await page.waitForTimeout(600); return clv(); };
await page.click('#careerHub .chCoin[data-ft="Fans"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(600);   // (v352: the fans' coin, the overview box's row before)
const fv = await clv();
const lv = await tile('l'), pv = await tile('p'), bv = await tile('v'), av = await tile(null);
info('CLUB after 16 days: ' + JSON.stringify({ mv, fv: { ...fv, rows: fv.rows.length + ' ' + fv.rows[0] }, lv: [lv.open, lv.fig, lv.rows.length, lv.rows[0]], pv: [pv.open, pv.fig, pv.rows.length, pv.rows[0]], bv: [bv.open, bv.fig, bv.secs, bv.rows], av: [av.open, av.secs, av.rows] }));
ok(fv.on === 'Club' && fv.open === 'FANS' && fv.tiles === CLT && fv.vals === fv.want && fv.lines === 4 && fv.rg === 'MONTH*,6 MONTHS,SEASON,5 SEASONS' && fv.secs === 'WHAT MOVED IT' && mv.n[0] > 0 && fv.rows.length === mv.n[0] && fv.rows[0].includes(mv.last[0]),
  'the hub\'s fans coin: the Clubhouse\'s CLUB with FANS opened over the four tiles (v366; its Fans tab v323-v352), over a MONTH, 6 MONTHS, the SEASON or 5 SEASONS; beside it what moved it, the latest first (' + fv.rows.length + ', the latest ' + fv.rows[0] + ')');
ok(lv.open === 'LOYALTY' && lv.rows.length === mv.n[1] && (!mv.n[1] || lv.rows[0].includes(mv.last[1])) && pv.open === 'GLOBAL PRESENCE' && pv.rows.length === mv.n[2] && (!mv.n[2] || pv.rows[0].includes(mv.last[2]))
   && bv.open === 'CLUB VALUE' && bv.secs === 'MADE UP OF,WHAT MOVED IT' && bv.rows.length > 0 && !av.open && av.secs === 'THIS WEEK',
  'BACK and another tile: LOYALTY (' + lv.rows.length + ' rows), GLOBAL PRESENCE (' + pv.rows.length + ') and the CLUB VALUE, what it\'s made up of over what moved it (' + bv.rows.length + '); all shut, everything THIS WEEK (' + av.rows.length + ')');
// the club's value: over each stretch, what moved it adds up to how far it went (the small change of each kind left out), a second season too
const adds = () => K(`(()=>{ const d=CAREER.data, n=s=>{ const m=/([+−])\\$([\\d.]+)([KM]?)/.exec(s||''); return m?(m[1]==='−'?-1:1)*m[2]*(m[3]==='M'?1e6:m[3]==='K'?1e3:1):0; }, out=[], was=[MGUI.clK,MGUI.flRg];
  for(const r of ['month','six','season','five']){ MGUI.clK='v'; MGUI.flRg=r; paintBuilding(true); const R=[...document.querySelectorAll('#bpBody .clRs .clR b')].map(e=>n(e.textContent)), h=document.querySelector('#bpBody .clBig .clBH em'); out.push([Math.round(n(h&&h.textContent)),Math.round(R.reduce((a,b)=>a+b,0)),R.length]); }
  [MGUI.clK,MGUI.flRg]=was; paintBuilding(true); return { out, lo:cvNow(d).v*0.001, s:d.season }; })()`);
const fits = a => a.out.every(([h, r]) => Math.abs(h - r) <= Math.max(500, a.lo) * 5 + Math.abs(h) * 0.02);
const ad1 = await adds();
await back();
await page.click('#careerHub .chCoin[data-ft="Loyalty"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toL = await clv(); await back();
await page.click('#careerHub .chCoin[data-ft="Global presence"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toP = await clv(); await back();
await page.click('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toC = await at();
await back();
ok(toL.on === 'Club' && toL.open === 'LOYALTY' && toP.on === 'Club' && toP.open === 'GLOBAL PRESENCE' && toC.on === 'Building',
  'the hub\'s Loyalty and Global presence coins land on CLUB with their tile open (v366; their own tabs v323-v352), the campus\'s CLUBHOUSE on Building');

// on into a second season: the club's value from where the first one left it, and the lists still add up
await K(`(()=>{ const d=CAREER.data; let k=0; while(k++<900&&!(d.season===2&&(d.weeks||0)&&d.md>3)){ if(d.phase==='review'){ if(!d.review) mgSeasonEnd(d); mgNewSeason(d); continue; } if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); }
  mgSave(d); hideBldg(); MGUI.clK='v'; curTab.club='Club'; openBuilding('club'); MGUI.clK='v'; paintBuilding(true); return 1; })()`);
await K(`(()=>{ CAREER.data.press=null; if(CAREER.data.pile) CAREER.data.pile.opened=true; pileHide(); ['pressModal','storyModal'].forEach(k=>document.getElementById(k).classList.remove('on')); return 1; })()`);   // (no press conference and no papers over the page)
const ad2 = await adds();
ok(fits(ad1) && fits(ad2) && ad2.s === 2, 'the club\'s value over a month, six months, the season and five: what moved it comes to how far it went (' + ad1.out.map(x => x.slice(0, 2).join('/')).join(', ') + '; into season ' + ad2.s + ' ' + ad2.out.map(x => x.slice(0, 2).join('/')).join(', ') + ')');

process.exitCode = rep.finish();
await browser.close();
