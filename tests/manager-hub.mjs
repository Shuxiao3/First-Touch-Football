// FOOTBALL CLASSIC, THE HUB SAYS WHAT'S WAITING AND WHAT'S NEXT (v153; v376 C1 G of the hub's mockups): a path, not a loop --
// a card a page, its name and its icon; a locked one a padlock, "needs clubhouse 2" its title; a building that isn't up,
// or a level waiting for its clubhouse, shows THE WAY TO IT, each clubhouse on the way in order, ticked as done, the next
// lit with your money against its price; and the clubhouse says what each one UNLOCKS, ticked. What's waiting on you a
// small orange mark in the card's corner, what it is in its title (v153 to v375: counted, and said in lines over the
// campus); the next game on the left, two crests and VS. A deal running out said at the season's start too. On a copy the
// test can reach. (v263: the clubhouse a town hall, what the next unlocks and UPGRADE -- v353, layout A, the Clubhouse's
// BUILDING tab, a level a row, the one picked on its card; the sponsors' offers on the STADIUM, v274.)
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-hub-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Path Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); d.budget=250000; d.offers=[]; d.bids=[]; d.spOff=[]; for(const p of d.roster){ delete p.cAsk; delete p.inj; p.cond=1; } mgSave(d); renderHub(); return 1; })()`);
const rail = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#chCampus .bldg')].map(b => [b.dataset.bldg, {
  t: b.innerText.trim(), title: b.title, say: b.getAttribute('aria-label'), locked: b.classList.contains('locked'), k: b.querySelector('.bBadge').dataset.k || '', ic: !!b.querySelector('.hic svg') }])));

// --- A PATH, NOT A LOOP --------------------------------------------------------------------------------------------------------------
let R = await rail();
info('the cards at clubhouse 1: ' + JSON.stringify(R));
ok(Object.keys(R).join() === 'squad,plan,train,market,stadium,club,physio,scouting,academy' && Object.entries(R).every(([k, x]) => x.ic && (k === 'squad' ? /^[A-Z]+\n2$/ : /^[A-Z]+$/).test(x.t)),
  'v376: a card a page, three by three, and on each only its name and its icon, the SQUAD\'s with the talks you have left in a bubble (v401) (' + Object.values(R).map(x => x.t).join(', ') + ')');
ok(R.physio.locked && R.physio.k === 'lock' && R.physio.title === 'requires Clubhouse level 2' && R.scouting.title === 'requires Clubhouse level 2' && R.academy.title === 'requires Clubhouse level 3' && !R.club.locked && R.club.title === '',
  'a locked card has a padlock in its corner, and says what it waits for held or to a screen reader ("' + R.physio.say + '", "' + R.academy.say + '" -- it was a lock and "2", which read as a building at level 2)');
// (v383: a building not up yet, in the Physio's look -- its levels a row each with the clubhouse each waits for, the first
// picked, what it changes in the card and off to the clubhouse; v173 to v382 a picture, a path of levels and chips)
let r = await K(`(()=>{ const d=CAREER.data, B=document.createElement('div'); B.innerHTML=mgBuildBody(d,'academy'); return { chip:laChip(d,'academy')[0], name:B.querySelector('.bdH').textContent, what:B.querySelector('.bdH').dataset.xpl||'',
  rows:[...B.querySelectorAll('.bdR')].map(e=>e.className.replace(/bdR| ln| ok/g,'').trim()+' '+((e.querySelector('i.wn')||{}).textContent||'')+' '+e.querySelector('strong').textContent), go:(B.querySelector('.laActs [data-mg="goclub"]')||{}).textContent||'', up:!!B.querySelector('[data-mg="up"]') }; })()`);
info('the academy, waiting: ' + JSON.stringify(r));
ok(r.chip === 'NOT BUILT' && r.name === 'Level 1' && /^Youngsters of your own/.test(r.what) && r.rows.map(x => x.replace(/ +/g, ' ')).join(' | ') === 'next on $400K | later $200K | later $1M' && r.go === 'REQUIRES CLUBHOUSE LEVEL 3' && !r.up,
  'a building waiting for its clubhouse: NOT BUILT, its levels and what each costs (' + r.rows.join(', ') + '), and off to the clubhouse (' + r.go + '), no BUILD');
r = await K(`(()=>{ const d=CAREER.data, b=d.budget; d.budget=1e7; bldUp(d,'club'); bldUp(d,'physio'); bldUp(d,'physio'); d.budget=b; renderHub(); MGUI.thLv=null; const B=document.createElement('div'); B.innerHTML=phBuild(d);   // (v373: PHYSIO's BUILDING tab, as the clubhouse's)
  return { lv:lvOf(d,'physio'), rows:[...B.querySelectorAll('.bdR')].map(e=>e.className.replace(/bdR| ln| ok/g,'').trim()+' '+((e.querySelector('i.wn')||{}).textContent||'')), go:(B.querySelector('.laActs [data-mg="goclub"]')||{}).textContent||'', up:!!B.querySelector('[data-mg="up"]') }; })()`);
ok(r.lv === 2 && r.rows.map(x => x.trim()).join(' | ') === 'done | done | next on | later' && r.go === 'REQUIRES CLUBHOUSE LEVEL 3' && !r.up,
  'a level waiting for its clubhouse (the physio\'s 3rd at the cabin): ' + r.rows.join(', ') + ', and off to the clubhouse (' + r.go + ')');
R = await rail();
ok(!R.physio.locked && R.physio.k === '' && !R.scouting.locked && R.scouting.k === '!' && R.scouting.title === 'can be built for $200,000' && R.academy.title === 'requires Clubhouse level 3' && R.academy.k === 'lock' && R.club.k === '', 'at the cabin: the scouts\' house can be built (its mark: "' + R.scouting.title + '"), the academy still "requires Clubhouse level 3", nothing on the clubhouse');
r = await K(`(()=>{ const d=CAREER.data; curTab.club='Building'; openBuilding('club'); MGUI.thLv=lvOf(d,'club')+1; paintBuilding(); const B=document.getElementById('bpBody');   // (v366, the A7 page: the Clubhouse's BUILDING tab, its levels down a line, the next one picked: its cost against what you have, what it opens, UPGRADE)
  const card=()=>B.querySelector('.laR .laCard'), btn=()=>{ const e=card()&&card().querySelector('.laActs [data-mg="up"][data-b="club"]'); return e?e.textContent+(e.disabled?':off':''):''; }, tx=s=>((card()&&card().querySelector(s))||{}).textContent||'';
  const rows=[...card().querySelectorAll('.bdO > div')].map(e=>e.querySelector('b').textContent+(e.querySelector('span > i')?':'+e.querySelector('span > i').textContent:'')).join(' / ');
  const head=tx('.bdH'), lit=[...B.querySelectorAll('.bdL .bdR.on')].map(e=>e.dataset.mg+':'+e.dataset.k).join(), box=()=>[...card().querySelectorAll('.laBox')].map(e=>e.querySelector('i').textContent+' '+e.querySelector('b').textContent).join(' | ');
  const b0=d.budget; d.budget=1e7; paintBuilding(); const up=btn(); d.budget=100000; paintBuilding(); const short=btn(), why=((card()&&card().querySelector('[data-mg="up"]'))||{dataset:{}}).dataset.xpl||'', big=box();
  const others=[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"]')].filter(e=>e.dataset.b!=='club').length, tab=(document.querySelector('#bldgPanel .bpTab.on')||{}).textContent||''; d.budget=b0; hideBldg();
  return { tab, lit, head, up, short, why, big, rows, others }; })()`);   // (v263-v352: the clubhouse a town hall, its well LEVEL 3 WOULD UNLOCK -- v251-v262 its row in THE BUILDINGS, v172 its path as nodes, J2)
info('the clubhouse: ' + JSON.stringify(r));
ok(r.tab === 'Building' && r.lit === 'thlv:3' && r.head === 'The clubhouse' && /Academy/.test(r.rows) && !/Decorations/.test(r.rows)   /* (v376: no decorations) */
   && r.up === 'UPGRADE · $2M' && r.short === 'UPGRADE · $2M:off' && r.why === 'Not enough budget: it costs $2,000,000.' && r.big === '' && !r.others,
  'the clubhouse at the cabin, its BUILDING tab (v366): level 3 picked, what it opens on its card (' + r.rows + ') and its price on UPGRADE, not to be tapped while it\'s more than you have; no other building\'s upgrade on it');

// --- WHAT'S WAITING ON YOU -----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, S=d.season, c=mgAiClubs(d).find(k=>k.tier===d.tier), xi=mgStarters(d);
  mgMarketOpen(d); d.phase='league'; d.md=Math.max(d.md,1);
  for(const p of R) p.until=S+2; R[1].until=S; R[2].until=S; R[3].until=S; R[3].cGo=S;   // (two deals ending, and one let go)
  R[4].cAsk={wage:R[4].wage*2, wk:d.weeks||0};                                            // (a man asking)
  const hurt=xi.find(p=>p.role!=='GK'), tired=xi.filter(p=>p.role!=='GK'&&p!==hurt)[0]; hurt.inj={k:'knock',d:5}; tired.cond=0.6;
  d.offers=[{id:++d.offerSeq, pid:R[5].id, club:c.id, fee:100000, wk:(d.wkN||0)-1}, {id:++d.offerSeq, pid:R[6].id, club:c.id, fee:90000, wk:d.wkN||0}];   // (one from last week: its last)
  const t=c.players[0]; d.bids=[{id:++d.bidSeq, pid:t.id, club:c.id, fee:500000, st:'yes', wk:d.weeks||0}];
  d.spOff=[{id:1, k:'board', sp:{name:'Acme Pies', short:'ACME'}, sz:0, wk:1000, yrs:1, m:1, at:d.weeks||0}];
  mgSave(d); renderHub(); return { t:surname(t.name), c:c.name }; })()`);
R = await rail();
info('the cards with work waiting: ' + JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, x]) => [k, x.k + ' ' + x.title]))));
ok(R.club.k === '' && R.plan.k === '!' && !/hurt/.test(R.plan.title) && /1 man in your nine tired/.test(R.plan.title)
   && R.stadium.k === '!' && /1 sponsor’s offer waiting/.test(R.stadium.title) && R.squad.k === '!2' && /1 man wants a new deal · 2 player talks to have/.test(R.squad.title) && R.market.k === '!' && /2 bids for your men/.test(R.market.title) && /1 answer to your bids/.test(R.market.title),
  'what\'s waiting, a small orange mark in the card\'s corner (v376; a count before): GAMEPLAN one tired (the man hurt is out of the nine by himself; v274), the squad a man asking for a new deal, the stadium a sponsor\'s offer, transfers two bids and a club\'s yes -- what it is in the card\'s title');
const G = await page.evaluate(() => { const B = document.querySelectorAll('#careerHub .bldg, #careerHub .chNextB, #careerHub .chFoot button'), r = e => e.getBoundingClientRect(), g = r(document.querySelector('.chGame')), c = [...document.querySelectorAll('#chCampus .bldg')].map(r);
  const over = [...document.querySelectorAll('#careerHub .bn, #careerHub .chNextB b, #careerHub .chNextB span, #careerHub .chPlay')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent);
  return { left: c.every(x => x.left >= g.right), w: new Set(c.map(x => Math.round(x.width))).size, over, n: B.length, vs: (document.querySelector('.chNextB .ngV b') || {}).textContent, crests: document.querySelectorAll('.chNextB .ngC img, .chNextB .ngC canvas, .chNextB .ngC svg').length,
    names: [...document.querySelectorAll('.chNextB .ngC > b')].map(e => e.textContent), top: document.querySelector('.chNextB .ngTop').innerText, warn: !!document.getElementById('chWarn'), pic: !!document.querySelector('#cpCanvas, #cpView, .cpDecor') }; });
info('the next game: ' + JSON.stringify(G));
ok(G.left && G.w === 1 && !G.over.length && G.vs === 'VS' && G.crests === 2 && G.names[/AWAY/.test(G.top) ? 1 : 0] === 'Path Town' && !G.warn && !G.pic,
  'the next game on the left: ' + G.top + ', ' + G.names.join(' VS ') + ', a crest each; the cards beside it; nothing cut; no lines of warnings, no picture of the campus and no DECORATE');
await K(`(()=>{ const d=CAREER.data, own=d.world.clubs[d.clubId]; d.budget=-debtLimitOf(d)-5000; d.staff=[]; renderHub(); return 1; })()`); const R2 = await rail(); await K(`(()=>{ CAREER.data.budget=250000; renderHub(); return 1; })()`);
ok(/the club owes \$5,000 more than the board allows/.test(R2.club.title) && R2.train.title === 'no coach yet' && R2.scouting.k === '', 'over the board\'s limit: the Clubhouse has its mark ("' + R2.club.title + '"), nothing can be built; no coach: Training\'s');
r = await K(`(()=>{ const d=CAREER.data, t=()=>document.querySelector('#chCampus [data-bldg="squad"]').title; d.md=MG_MD-8; renderHub(); const a=t(); d.md=1; renderHub(); const b=t(); return { a, b, wl:(d.md=MG_HALF-1, mgWindowWeeks(d)) }; })()`);
ok(/2 deals end this season/.test(r.a) && !/deals? end/.test(r.b) && r.wl === 3, 'and in its time: the deals that end with the season from its last eight weeks (it was six)');

// --- A DEAL RUNNING OUT, SAID IN TIME --------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; MGUI.noPile=true; d.phase='summer'; d.day=20; d.wkN=0; d.md=0; mgWeekStart(d); const first=d.pile.list.some(x=>x.k==='ending');
  d.day=21; mgWeekStart(d); const second=d.pile.list.some(x=>x.k==='ending'); return { first, second, wk:d.wkN }; })()`);
ok(r.first && !r.second, 'a deal into its last season: pre-season\'s first Monday\'s papers say so (then the winter break, the last four weeks and the playoffs, and the clubhouse\'s count all season)');

process.exitCode = rep.finish();
await browser.close();
