// FOOTBALL CLASSIC, THE CAMPUS SAYS WHAT'S WAITING AND WHAT'S NEXT (v153): a path, not a loop -- the rail names what a
// locked building waits for ("needs clubhouse 2", not "2"), the clubhouse what the next one costs, with your money
// against it; a building that isn't up, or a level waiting for its clubhouse, shows THE WAY TO IT, each clubhouse on
// the way in order, ticked as done, the next lit with your money against its price; and the clubhouse says what each
// one UNLOCKS, ticked. What's waiting on you counted on the rail (deals ending and men asking, your nine's keeper and
// its hurt and tired, sponsors' offers, bids for your men and answers to yours), and what has a deadline inside two
// weeks said on the campus, four at most and the rest a tap away. A deal running out said at the season's start too. On
// a copy the test can reach. (v263: the clubhouse a town hall, what the next unlocks and UPGRADE -- v353, layout A, the
// Clubhouse's BUILDING tab, a level a row, the one picked on its card; the deals and the sponsors' offers counted on the
// STADIUM (v274; FINANCES v263-v273), and the campus's lines send you there.)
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
  sub: (b.querySelector('.bn') || {}).dataset ? b.querySelector('.bn').dataset.sub || '' : '', price: (b.querySelector('.bPrice') || {}).textContent || '', locked: b.classList.contains('locked'),
  badge: (b.querySelector('.bBadge') || {}).style && b.querySelector('.bBadge').style.display !== 'none' ? b.querySelector('.bBadge').textContent : '', title: (b.querySelector('.bBadge') || {}).title || '',
  bar: (b.querySelector('.bProg i') || {}).style ? b.querySelector('.bProg i').style.width : null }])));

// --- A PATH, NOT A LOOP --------------------------------------------------------------------------------------------------------------
let R = await rail();
info('the rail at clubhouse 1: ' + JSON.stringify(R));
ok(R.physio.locked && R.physio.sub === 'needs clubhouse 2' && R.scouting.sub === 'needs clubhouse 2' && R.academy.sub === 'needs clubhouse 3' && !/\d/.test(R.physio.price + R.academy.price)
   && R.club.sub === '' && R.club.bar === null,   // (v262: the clubhouse's button plain)
  'the rail: a locked building says what it waits for ("' + R.physio.sub + '", "' + R.academy.sub + '" -- it was a lock and "2", which read as a building at level 2); the clubhouse what the next costs ("' + R.club.sub + '"), your $250,000 a bar ' + R.club.bar + ' of the way');
// (v173: a building's screen -- its levels a path with a lock on a level its clubhouse isn't up to, the clubhouse it
// waits for on a chip, your money against the next clubhouse and a way there; it was THE WAY TO IT, a list)
const scr = k => `(h=>{ const B=document.createElement('div'); B.innerHTML=h; const go=B.querySelector('.clGo .clHave');
  return { chips:[...B.querySelectorAll('.clId .clChip')].map(e=>e.textContent).join(' · '), nodes:[...B.querySelectorAll('.clNode')].map(e=>e.className.replace('clNode ','')), n1:(B.querySelector('.clNode.next')||{dataset:{}}).dataset.xpl||'',
    go:go&&go.textContent, gox:go&&go.dataset.xpl, club:!!B.querySelector('.clGo [data-mg="goclub"]'), up:!!B.querySelector('[data-mg="up"]') }; })(${k})`;
let r = await K(`(()=>{ const d=CAREER.data; return { acad:${scr("mgBuildBody(d,'academy')")} }; })()`);
info('the academy, waiting: ' + JSON.stringify(r.acad));
ok(r.acad.chips === 'NOT BUILT · NEEDS CLUBHOUSE' && r.acad.nodes.join(' | ') === 'next lock | later lock | later lock' && /^Level 1, \$400,000: .*It needs clubhouse 3 \(the clubhouse\)\.$/.test(r.acad.n1)
   && r.acad.go === 'CABIN $250K / $400K' && r.acad.gox === 'First the cabin (clubhouse 2): $400,000; you have $250,000. Then clubhouse 3.' && r.acad.club && !r.acad.up,
  'a building waiting for its clubhouse: NEEDS CLUBHOUSE, its levels locked, level 1 its price and the clubhouse it needs a tap away; the cabin first, your money against it ($250K of $400K), then clubhouse 3; ◀ CLUBHOUSE, no BUILD IT');
r = await K(`(()=>{ const d=CAREER.data, b=d.budget; d.budget=1e7; bldUp(d,'club'); bldUp(d,'physio'); bldUp(d,'physio'); d.budget=b; renderHub(); MGUI.thLv=null; const B=document.createElement('div'); B.innerHTML=phBuild(d);   // (v373: PHYSIO's BUILDING tab, as the clubhouse's)
  return { lv:lvOf(d,'physio'), rows:[...B.querySelectorAll('.bdR')].map(e=>e.className.replace(/bdR| ln| ok/g,'').trim()+' '+((e.querySelector('i.wn')||{}).textContent||'')), go:(B.querySelector('.laActs [data-mg="goclub"]')||{}).textContent||'', up:!!B.querySelector('[data-mg="up"]') }; })()`);
ok(r.lv === 2 && r.rows.map(x => x.trim()).join(' | ') === 'done | done | next on CLUBHOUSE 3 | later CLUBHOUSE 4' && r.go === 'CLUBHOUSE 3 FIRST' && !r.up,
  'a level waiting for its clubhouse (the physio\'s 3rd at the cabin): ' + r.rows.join(', ') + ', and off to the clubhouse (' + r.go + ')');
R = await rail();
ok(!R.physio.locked && R.physio.sub === '' && R.scouting.price === '$200K' && R.academy.sub === 'needs clubhouse 3' && R.club.sub === '', 'at the cabin: the scouts\' house its price ($200K), the academy still "needs clubhouse 3", the clubhouse\'s button still plain (v262)');
r = await K(`(()=>{ const d=CAREER.data; curTab.club='Building'; openBuilding('club'); MGUI.thLv=lvOf(d,'club')+1; paintBuilding(); const B=document.getElementById('bpBody');   // (v366, the A7 page: the Clubhouse's BUILDING tab, its levels down a line, the next one picked: its cost against what you have, what it opens, UPGRADE)
  const card=()=>B.querySelector('.laR .laCard'), btn=()=>{ const e=card()&&card().querySelector('.laActs [data-mg="up"][data-b="club"]'); return e?e.textContent+(e.disabled?':off':''):''; }, tx=s=>((card()&&card().querySelector(s))||{}).textContent||'';
  const rows=[...card().querySelectorAll('.bdO > div')].map(e=>e.querySelector('b').textContent+(e.querySelector('span > i')?':'+e.querySelector('span > i').textContent:'')).join(' / ');
  const head=tx('.bdH'), lit=[...B.querySelectorAll('.bdL .bdR.on')].map(e=>e.dataset.mg+':'+e.dataset.k).join(), box=()=>[...card().querySelectorAll('.laBox')].map(e=>e.querySelector('i').textContent+' '+e.querySelector('b').textContent).join(' | ');
  const b0=d.budget; d.budget=1e7; paintBuilding(); const up=btn(); d.budget=100000; paintBuilding(); const short=btn(), why=((card()&&card().querySelector('[data-mg="up"]'))||{dataset:{}}).dataset.xpl||'', big=box();
  const others=[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"]')].filter(e=>e.dataset.b!=='club').length, tab=(document.querySelector('#bldgPanel .bpTab.on')||{}).textContent||''; d.budget=b0; hideBldg();
  return { tab, lit, head, up, short, why, big, rows, others }; })()`);   // (v263-v352: the clubhouse a town hall, its well LEVEL 3 WOULD UNLOCK -- v251-v262 its row in THE BUILDINGS, v172 its path as nodes, J2)
info('the clubhouse: ' + JSON.stringify(r));
ok(r.tab === 'Building' && r.lit === 'thlv:3' && r.head === 'The clubhouse' && /Academy/.test(r.rows) && /Decorations/.test(r.rows)
   && r.up === 'UPGRADE · $2M' && r.short === 'UPGRADE · $2M:off' && r.why === 'Not enough budget: it costs $2,000,000.' && r.big === 'COST $2M | YOU HAVE $100K' && !r.others,
  'the clubhouse at the cabin, its BUILDING tab (v366): level 3 picked, what it opens on its card (' + r.rows + '), what it costs against what you have (' + r.big + '), UPGRADE not to be tapped while it\'s more than that; no other building\'s upgrade on it');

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
info('the rail with work waiting: ' + JSON.stringify({ club: [R.club.badge, R.club.title], train: [R.train.badge, R.train.title], stadium: [R.stadium.badge, R.stadium.title], market: [R.market.badge, R.market.title], squad: [R.squad.badge, R.squad.title], plan: [R.plan.badge, R.plan.title] }));
ok(R.club.badge === '' && R.plan.badge === '1' && !/hurt/.test(R.plan.title) && /tired/.test(R.plan.title) && R.train.badge === ''
   && R.stadium.badge === '1' && /1 sponsor’s offer waiting/.test(R.stadium.title) && +R.squad.badge >= 1 && /1 man wants a new deal/.test(R.squad.title) && R.market.badge === '3' && /2 bids for your men/.test(R.market.title) && /1 answer to your bids/.test(R.market.title),
  'what\'s waiting, counted on the rail: nothing on the clubhouse (v262), GAMEPLAN 1 (one tired; the man hurt is out of the nine by himself; v274), the squad a man asking for a new deal and the stadium a sponsor\'s offer (v274: Finances\' v263-v273), transfers 3 (two bids, a club\'s yes)');
const warn = () => page.evaluate(() => { const w = document.getElementById('chWarn'); return { text: w.textContent, more: (w.querySelector('[data-hub="warnall"]') || {}).textContent || '' }; });
let W = await warn();
info('the campus\'s line: ' + JSON.stringify(W));
ok(/\+\d+ MORE/.test(W.more), 'more than four things to say: the first three, and +' + W.more.replace(/\D/g, '') + ' MORE');
await page.click('#chWarn [data-hub="warnall"]'); await page.waitForTimeout(100);
W = await warn();
info('all of it: ' + W.text);
ok(/2 bids for your players — one lapses this week · Transfers/.test(W.text) && W.text.includes(r.c + ' say yes for ' + r.t + ' — sign him before the window shuts') && /1 sponsor’s offer — two weeks to answer · Stadium/.test(W.text)
   && /wants a new deal · Squad/.test(W.text) && /2 contracts end this season/.test(W.text) === false && W.more === 'LESS',
  'tapped, all of it, each with when: a bid lapsing this week, a club\'s yes to sign before the window shuts, a sponsor\'s offer with two weeks to answer, a man asking for a new deal; LESS takes it back');
r = await K(`(()=>{ const d=CAREER.data; d.md=MG_MD-8; renderHub(); const a=document.getElementById('chWarn').textContent; d.md=MG_HALF-1; renderHub(); const b=document.getElementById('chWarn').textContent; d.md=1; renderHub(); return { a, b, wl:(d.md=MG_HALF-1, mgWindowWeeks(d)) }; })()`);
ok(/2 contracts end this season: renew in the Squad’s Contracts/.test(r.a) && /The transfer window shuts in two weeks/.test(r.b) && r.wl === 2,
  'and in its time: the deals that end with the season from its last eight weeks (it was six), the window shutting from two weeks out');
await page.click('#chWarn [data-hub="warnall"]').catch(() => {}); await page.waitForTimeout(80);

// --- A DEAL RUNNING OUT, SAID IN TIME --------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; MGUI.noPile=true; d.phase='summer'; d.day=1; d.wkN=0; d.md=0; mgWeekStart(d); const first=d.pile.list.some(x=>x.k==='ending');
  mgWeekStart(d); const second=d.pile.list.some(x=>x.k==='ending'); return { first, second, wk:d.wkN }; })()`);
ok(r.first && !r.second, 'a deal into its last season: the season\'s first Monday\'s papers say so (then the winter break, the last four weeks and the playoffs, and the clubhouse\'s count all season)');

process.exitCode = rep.finish();
await browser.close();
