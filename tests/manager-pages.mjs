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
// BUILDING: the clubhouse's levels a row each (its name, BUILT / NOW / NEXT / LOCKED), the one picked in the card -- its name, what
// it opens (OPEN NOW for one you have), its price against the bank, UPGRADE for the next
const bld = () => K(`(()=>{ const B=document.getElementById('bpBody'), c=B.querySelector('.laR .laCard'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', u=c&&c.querySelector('.laActs .tplBtn');
  return { rows:[...B.querySelectorAll('.laRows .laRow[data-mg="thlv"]')].map(r=>r.dataset.k+(r.classList.contains('on')?'*':'')+' '+t('.laNm b',r)+' '+t('.laEnd',r)).join(' / '),
    name:t('.laWho b',c), sub:t('.laWho i',c), big:t('.laBig b',c), bank:t('.laBig i',c), lbl:t('.laOpens .laLbl',c),
    opens:[...c.querySelectorAll('.laOpen')].map(e=>t('span',e)+(e.querySelector('em')?' NEW':'')+':'+t('b',e)).join(' / '),
    btn:u?u.textContent:'', off:!!(u&&u.disabled), why:u&&u.dataset.xpl||'', chip:document.getElementById('bpChip').textContent,
    others:[...B.querySelectorAll('[data-mg="up"],[data-mg="goto"],[data-mg="goclub"]')].filter(e=>e.dataset.b!=='club').length }; })()`);
const lvTap = async k => { await page.click(`#bpBody .laRow[data-mg="thlv"][data-k="${k}"]`); await page.waitForTimeout(100); };
const c2 = await bld(); await lvTap(1); const c1 = await bld();
info('BUILDING: ' + JSON.stringify({ c2, c1 }));
ok(/CLUBHOUSE/.test(p.title) && p.tabs === 'Club,Building,Records' && p.on === 'Building' && c2.chip === 'LEVEL 1 · THE SHED' && c2.bank === 'BANK $250K',
  'the Clubhouse\'s tabs (v353): Club, Building and Records, the campus\'s CLUBHOUSE on Building; its level in the chip by the title (' + c2.chip + '), the BANK under the next level\'s price (' + c2.bank + ')');
ok(c2.rows === '1 THE SHED NOW / 2* THE CABIN NEXT / 3 THE CLUBHOUSE LOCKED / 4 THE HALL LOCKED' && c2.name === 'THE CABIN' && c2.sub === 'level 2 of 4' && c2.big === '$400K' && c2.lbl === 'OPENS'
   && c2.opens === 'TRAINING PITCH:LEVEL 2 / PHYSIO NEW:UP TO LEVEL 2 / SCOUTS’ HOUSE NEW:LEVEL 1 / STADIUM:UP TO LEVEL 3 / SHIRT SPONSOR NEW:ON OFFER' && c2.btn === 'UPGRADE · $400K' && c2.off && /budget/.test(c2.why) && !c2.others
   && c1.name === 'THE SHED' && c1.big === 'BUILT' && c1.lbl === 'OPEN NOW' && c1.opens === 'TRAINING PITCH:LEVEL 1 / STADIUM:UP TO LEVEL 2' && c1.btn === '' && !c1.others,
  'BUILDING: the four levels, the next (THE CABIN) picked -- what it opens, five rows, UPGRADE · $400K (not with $250K: ' + c2.why + '); LEVEL 1 tapped: THE SHED, BUILT, what it has open, no button; no other building\'s upgrade on it');
await lvTap(2);
await K(`(()=>{ const d=CAREER.data; d.budget=1000000; mgSave(d); paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await page.click('#bpBody .laCard [data-mg="up"][data-b="club"]'); await page.waitForTimeout(250);
let r = await K(`(()=>{ const d=CAREER.data; return { lv:lvOf(d,'club'), budget:d.budget, physio:!document.querySelector('#chCampus [data-bldg="physio"]').classList.contains('locked') }; })()`);
const u2 = await bld(); await lvTap(3); const u3 = await bld();
info('UPGRADE: ' + JSON.stringify({ r, u2, u3 }));
ok(r.lv === 2 && r.budget === 600000 && u2.name === 'THE CABIN' && u2.big === 'BUILT' && u2.lbl === 'OPEN NOW' && u2.btn === '' && u2.chip === 'LEVEL 2 · THE CABIN'
   && u2.rows === '1 THE SHED BUILT / 2* THE CABIN NOW / 3 THE CLUBHOUSE NEXT / 4 THE HALL LOCKED' && u3.bank === 'BANK $600K' && u3.btn === 'UPGRADE · $2M' && u3.off && r.physio,
  'UPGRADE with $1M: the cabin ($400K paid), its card now what the cabin has open, NOW on its row and the chip LEVEL 2; the next (THE CLUBHOUSE) against BANK $600K; the physio\'s plot open on the rail');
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
// (v353, layout A) MOOD: a row a man, the unhappiest first, the first picked; his card: his mood, its last weeks, why, TALK and START HIM
const sq = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', c=B.querySelector('.laR .laCard'), R=[...B.querySelectorAll('.laRows .laRow')];
  const mor=id=>{ const p=d.roster.find(x=>x.id===id); return p.mor??MOR0; }, w=d.roster.reduce((a,p)=>a+(p.wage||0),0);
  return { rows:R.length, n:d.roster.length, pids:R.map(r=>+r.dataset.pid), on:R.filter(r=>r.classList.contains('on')).map(r=>+r.dataset.pid), chips:[...B.querySelectorAll('.laTop .laChip')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(','),
    low:R.every((r,i)=>!i||mor(+R[i-1].dataset.pid)<=mor(+r.dataset.pid)), card:c?t('.laWho b',c):'', cardPid:c&&c.querySelector('.laActs [data-pid]')?+c.querySelector('.laActs [data-pid]').dataset.pid:null,
    acts:c?[...c.querySelectorAll('.laActs .tplBtn')].map(b=>b.textContent).join(' / '):'', chip:document.getElementById('bpChip').textContent, want:d.roster.length+'/'+MG_MAX+' · '+money(w)+'/WK',
    room:B.querySelectorAll('.sqRoom').length, up:B.querySelectorAll('[data-mg="up"]').length,
    renew:(()=>{ const p=d.roster[3]; return 'RENEW · '+money(mgRenewWage(d,p)); })(), pid3:d.roster[3].id, name3:d.roster[3].name }; })()`);
r = await sq();
info('SQUAD: ' + JSON.stringify(r));
ok(/SQUAD/.test(p.title) && p.tabs === 'Mood,Contracts' && p.on === 'Mood' && r.chip === r.want && r.chips.startsWith('ALL ' + r.n + '*,UNHAPPY 0') && /^ALL \d+\*,UNHAPPY 0(,ROOM \d+\.\d)?$/.test(r.chips) && r.rows === r.n && r.low && r.on.length === 1 && r.on[0] === r.pids[0]
   && r.cardPid === r.pids[0] && /^TALK \/ (START HIM|IN THE NINE)$/.test(r.acts) && !r.up,
  'SQUAD (v269): Mood (v274: Contracts its second tab; v353 layout A) -- the squad and its wage bill in the chip (' + r.chip + '), a row a man (' + r.rows + ') the unhappiest first, the first picked and his card beside them (' + r.card + ': ' + r.acts + '), no building to put up on it');
if(/,ROOM /.test(r.chips)){   // (the dressing room, a chip of Mood's when the page has it: the side's mood on it, THE DRESSING ROOM in the card)
  await page.click('#bpBody .laTop .laChip[data-k="laMood"][data-v="room"]'); await page.waitForTimeout(150);
  const rm = await K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), q=s=>B.querySelector(s); return { chips:[...B.querySelectorAll('.laTop .laChip')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(','), tm:(d.tm??MOR0).toFixed(1),
    room:(q('.laR .sqRoom .sqWho b')||{}).textContent||'', mood:(q('.laR .sqRoom .sqKv b')||{}).textContent||'', rows:B.querySelectorAll('.laRows .laRow').length, on:B.querySelectorAll('.laRows .laRow.on').length }; })()`);
  ok(rm.chips.endsWith(',ROOM ' + rm.tm + '*') && rm.room === 'THE DRESSING ROOM' && /^[A-Z ]+ \d\.\d$/.test(rm.mood) && rm.mood.endsWith(' ' + rm.tm) && rm.rows === r.n && !rm.on,
    'Mood\'s ROOM chip, the side\'s mood on it (' + rm.tm + '): THE DRESSING ROOM in the card, its mood ' + rm.mood + ', the squad still listed and nobody picked');
  await page.click('#bpBody .laTop .laChip[data-k="laMood"][data-v="all"]'); await page.waitForTimeout(150); }
// --- CONTRACTS, THE SQUAD'S SECOND TAB (v274: Finances' before; Finances gone, and its overview with it) -------------------
await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(150);
r = await sq();
await page.click(`#bpBody .laRows .laRow[data-pid="${r.pid3}"]`); await page.waitForTimeout(150);
const deal = await sq();
ok(r.rows === r.n && /^ALL \d+\*,ENDING \d+$/.test(r.chips) && deal.on.length === 1 && deal.on[0] === r.pid3 && deal.card.startsWith(r.name3) && [deal.renew + ' / OFFER LESS / LET GO', deal.renew + ' / OFFER LESS / CUT'].includes(deal.acts),   // (the third LET GO or CUT, as the page's words settle)
  'Contracts: the squad, every man (' + r.n + '), a man tapped: his row lit and his deal in the card, ' + deal.acts + ' (v353; SELL, CUT and NEW DEAL v314-v352)');
await back();

// --- THE STADIUM (v353, layout A): GROUND, TICKETS AND SPONSORS -------------------------------------------------------------
p = await rail('stadium');
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', lu=B.querySelector('.laLv > .laBtn');
  return { chip:document.getElementById('bpChip').textContent, want:'LEVEL '+S.lvl+' · '+stadCap(d).toLocaleString()+' SEATS', title:groundName(d).toUpperCase(), pitch:!!B.querySelector('.laGround .laPitch'),
    built:[...B.querySelectorAll('.laGround .laSt.built')].map(e=>t('b',e)).join(), part:t('.laPart > b'), build:t('.laPart .laBtn'), lvl:t('.laLvHd > span'), parts:B.querySelectorAll('.laPrs .laPr').length, up:lu?lu.textContent+(lu.disabled?' off':''):'' }; })()`);
info('GROUND: ' + JSON.stringify(r));
ok(p.tabs === 'Ground,Tickets,Sponsors' && p.on === 'Ground' && p.title === r.title && r.chip === r.want && r.pitch && r.built === 'NORTH BLEACHERS' && /^BUILD · \$/.test(r.build) && /^LEVEL 2 · /.test(r.lvl) && r.parts >= 3 && /^LEVEL UP · \$[\d.]+[KM] off$/.test(r.up),
  'the Stadium: Ground, Tickets and Sponsors (v353; Ticket, Stands and Sponsors v274-v352), its level and seats in the chip (' + r.chip + '); GROUND the pitch from above with the North bleachers built, a part picked to BUILD (' + r.part + '), the next level\'s ' + r.parts + ' parts and LEVEL UP not yet');
await page.click('#bldgPanel .bpTab:text-is("Tickets")'); await page.waitForTimeout(150);
const tk = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', secs=computeFinance(d).seats.filter(x=>!x.away), s0=secs[0];
  return { price:t('.laStep > b'), step:B.querySelectorAll('.laStep [data-stad="seat-"], .laStep [data-stad="seat+"]').length, boxes:[...B.querySelectorAll('.laTk .laBox > i')].map(e=>e.textContent).join(), crowd:t('.laTk .laBox:nth-child(1) > b'), gate:t('.laTk .laBox:nth-child(2) > b'),
    guide:[...B.querySelectorAll('.laGuide .laG')].map(e=>t('b',e)+(e.classList.contains('on')?'*':'')).join(), lit:t('.laGuide .laG.on b'), litCrowd:t('.laGuide .laG.on .laGb > i'), litGate:t('.laGuide .laG.on > u'),
    secs:B.querySelectorAll('.laSecs .laChip').length, nSecs:secs.length, now:s0.price, rate:!!B.querySelector('[data-stad="seatrate"]')||/BACK TO THE GOING RATE/.test(B.textContent), books:B.querySelectorAll('.finRow').length,
    next:t('.laHgs .laHg.next .laNm > b')+' '+t('.laHgs .laHg.next .laW > em') }; })()`);
const t0 = await tk();
await page.click('#bpBody .laGuide .laG.on + .laG'); await page.waitForTimeout(150);   // (a dearer price off the guide: v353's seatset)
const t1 = await tk();
info('TICKETS: ' + JSON.stringify({ t0, t1 }));
ok(t0.price === '$' + t0.now && t0.step === 2 && t0.boxes === 'CROWD,GATE' && /^\$\d+\*?(,\$\d+\*?){4}$/.test(t0.guide) && t0.lit === t0.price && t0.litCrowd === t0.crowd.split(' / ')[0] && t0.litGate === t0.gate
   && t0.secs === (t0.nSecs > 1 ? t0.nSecs : 0) && !t0.rate && !t0.books && /^v .+ NEXT$/.test(t0.next)
   && t1.now > t0.now && t1.price === '$' + t1.now && t1.lit === t1.price && t1.litGate === t1.gate,
  'TICKETS: the price (' + t0.price + ', − and +) a section at a time (' + t0.nSecs + '), the crowd and the gate it brings, the guide five prices round it (' + t0.guide + ') lit at it; a dearer one tapped is the price (' + t1.price + '); the next home game first under HOME GAMES; no BACK TO THE GOING RATE, no books');
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
const sp = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', c=B.querySelector('.laR .laCard');
  return { chips:[...B.querySelectorAll('.laTop .laChip')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')).join(','), wk:t('.laTop .laRightT'),
    rows:[...B.querySelectorAll('.laRows .laRow')].map(r=>t('.laNm b',r)+(r.querySelector('.laNm i')?' '+t('.laNm i',r):'')+':'+t('.laSp',r)+(r.classList.contains('on')?'*':'')).join(' / '),
    card:c?t('.laWho b',c):'', offs:c?c.querySelectorAll('.laOff').length:0, acts:c?[...c.querySelectorAll('.laActs .tplBtn')].map(b=>b.textContent).join(' / '):'', none:c?t('.laNone',c):'',
    ads:stadOf(d).ads.length, spOff:(d.spOff||[]).length, badge:(document.querySelector('#bpTabs .bpTab[data-tab="Sponsors"]')||{}).dataset?.n||'' }; })()`);
r = await sp();
await page.click('#bpBody .laTop .laChip[data-v="open"]'); await page.waitForTimeout(150);
const spo = await sp();
info('SPONSORS: ' + JSON.stringify({ r, spo }));
ok(r.chips === 'ALL 5*,TAKEN 0,OPEN 3' && r.wk === '$0/wk' && r.rows === 'NORTH BOARD 1 of 2:FREE* / NORTH BOARD 2 of 2:FREE / SHIRT:FREE / NORTH STAND:2ND TIER / GROUND NAME:LEVEL 4' && r.card === 'NORTH BOARD 1 of 2' && r.none === 'NO OFFERS YET' && !r.acts
   && spo.chips === 'ALL 5,TAKEN 0,OPEN 3*' && spo.rows === 'NORTH BOARD 1 of 2:FREE* / NORTH BOARD 2 of 2:FREE / SHIRT:FREE',
  'SPONSORS (v353; YOUR SPONSORS and OFFERS v264-v352): every place a sponsor can have, ALL, TAKEN and OPEN (' + r.chips + '), what they pay a week (' + r.wk + '): the two places on the North bleachers\' board and the shirt (the cabin\'s) free, a stand\'s name with its second tier, the ground\'s at level 4; the first picked, no offers yet; OPEN the three free');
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
// (v353, layout A) the money's coin: the Clubhouse's CLUB, the BANK's tile lit -- four tiles, the bank, the fans, loyalty and
// global presence, each its number and a line of the season, the picked one's moves beside them (the bank's: THE WEEK'S MONEY)
const clv = () => K(`(()=>{ const d=CAREER.data, B=document.getElementById('bpBody'), t=(s,e)=>((e||B).querySelector(s)||{}).textContent||'', T=[...B.querySelectorAll('.laTiles .laTile')];
  return { on:(document.querySelector('#bpTabs .bpTab.on')||{}).textContent||'', tiles:T.map(e=>t('.laTileH',e)+(e.classList.contains('on')?'*':'')).join(','), vals:T.map(e=>t(':scope > b',e)).join(','),
    want:[kMoney(Math.round(d.budget||0)),fansShort(fansOf(d)),String(Math.round(loyOf(d))),String(Math.round(presOf(d)))].join(','), lines:T.filter(e=>e.querySelector('.laSpk polyline')).length,
    ref:T.filter(e=>e.querySelector('.laSpk .laRef')).map(e=>e.dataset.v).join(), well:t('.laR .tplWell'), heads:[...B.querySelectorAll('.laR .laEvH')].map(e=>e.textContent).join(','),
    rows:[...B.querySelectorAll('.laR .laEv')].map(e=>e.textContent), none:t('.laR .laNone') }; })()`);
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
ok(/CLUBHOUSE/.test(p.title) && cv.on === 'Club' && cv.tiles === 'BANK*,FANS,LOYALTY,GLOBAL PRESENCE' && cv.vals === cv.want && cv.well === 'THE WEEK’S MONEY' && cv.heads === 'THIS WEEK' && cv.rows.join() === 'Building−$400K',
  'the money\'s coin: the Clubhouse on CLUB (v353; its Club overview v323-v352), the bank\'s tile lit, the four tiles with what each is now (' + cv.vals + '); THE WEEK\'S MONEY beside them, this week the cabin (' + cv.rows.join() + ')');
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
const so = await sp();
await page.click('#bpBody .laCard .laActs .tplBtn.pri'); await page.waitForTimeout(150);
const st = await sp(); const stN2 = await tabN();
await back();
B = await badges();
info('the tabs\' counts: ' + JSON.stringify({ sqN, stN, so, st, stN2, B }));
ok(sqN === 'Mood,Contracts[1]' && stN === 'Ground,Tickets,Sponsors[1]' && /^NORTH BOARD 1 of 2:1 OFFER\*/.test(so.rows) && so.offs === 1 && /^TAKE .+ \/ NOT NOW$/.test(so.acts)
   && st.ads === 1 && !st.spOff && /^ALL \d+,TAKEN 1,OPEN \d+$/.test(st.chips.replace('*', '')) && !/OFFER/.test(st.rows) && stN2 === 'Ground,Tickets,Sponsors' && B.stadium === '',
  'on the pages (v353): Contracts [1] and Sponsors [1]; the offer on the North board\'s first place, picked, TAKE or NOT NOW; TAKE: the board taken (TAKEN 1), no offers left, the counts gone (' + so.acts + ')');

// --- (v323) FANS, GLOBAL PRESENCE AND LOYALTY: THEIR RECORD, AND (v353) A TILE EACH ON THE CLUBHOUSE'S CLUB, A LINE AND WHAT MOVED IT ---------
const sim = await K(`(()=>{ const d=CAREER.data, f0=d.fl&&d.fl.p[0]&&d.fl.p[0].slice(); let k=0; while(k++<16){ if(d.phase==='review'){ mgNewSeason(d); continue; } if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); }
  mgSave(d); renderHub(); const L=d.fl, l=L.p[L.p.length-1], sum=i=>L.e.reduce((a,e)=>a+e.v[i],0);
  return { f0, pts:L.p.length, ev:L.e.length, games:L.e.filter(e=>/^(Won|Drew|Lost) \\d+–\\d+ v /.test(e.x)).length, weeks:L.e.filter(e=>e.x==='week').length,
    gap:[Math.abs(sum(0)-(l[2]-L.p[0][2])), Math.abs(sum(1)-(l[3]-L.p[0][3])), Math.abs(sum(2)-(l[4]-L.p[0][4]))].map(n=>Math.round(n*10)/10), tol:[L.e.length, L.e.length*0.1] }; })()`);
info('the fans\' record after 16 days: ' + JSON.stringify(sim));
ok(sim.f0 && sim.f0[0] === 1 && sim.games >= 3 && sim.weeks >= 3 && sim.pts > sim.games && sim.gap[0] <= sim.tol[0] && sim.gap[1] <= sim.tol[1] + 0.05 && sim.gap[2] <= sim.tol[1] + 0.05,
  'the fans\' record: a point from the first day, ' + sim.games + ' games and ' + sim.weeks + ' weeks among what moved them, and those moves add up to where each went (off by ' + sim.gap.join(', ') + ')');
// what each tile's moves should be: the season's, the latest first (40 at most)
const mv = await K(`(()=>{ const d=CAREER.data, Lg=flLog(d), S=d.season||1, of=i=>Lg.e.filter(e=>e.v[i]&&e.s===S), last=i=>{ const e=of(i).pop(); return e?'W'+e.w+(e.x==='week'?'The week':e.x):'-'; };
  return { n:[0,1,2].map(i=>Math.min(40,of(i).length)), last:[0,1,2].map(last), pts:Lg.p.filter(p=>p[1]===S).length }; })()`);
const tile = async k => { await page.click(`#bpBody .laTile[data-v="${k}"]`); await page.waitForTimeout(120); return clv(); };
await page.click('#careerHub .chCoin[data-ft="Fans"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);   // (v352: the fans' coin, the overview box's row before)
const fv = await clv();
const lv = await tile('l'), pv = await tile('p'), bv = await tile('b');
info('CLUB after 16 days: ' + JSON.stringify({ mv, fv: { ...fv, rows: fv.rows.length + ' ' + fv.rows[0] }, lv: lv.well + ' ' + lv.rows.length, pv: pv.well + ' ' + pv.rows.length, bv: { well: bv.well, heads: bv.heads, rows: bv.rows.length } }));
ok(fv.on === 'Club' && fv.tiles === 'BANK,FANS*,LOYALTY,GLOBAL PRESENCE' && fv.vals === fv.want && fv.lines === 4 && fv.ref === 'f,l,p' && fv.well === 'WHAT MOVED FANS' && mv.n[0] > 0 && fv.rows.length === mv.n[0] && fv.rows[0].startsWith(mv.last[0]),
  'the hub\'s fans coin: the Clubhouse\'s CLUB, the FANS tile lit (v353; its Fans tab v323-v352) -- each tile its number and the season\'s line (four lines, the league\'s usual dashed on three), and WHAT MOVED FANS beside them, the season\'s moves the latest first (' + fv.rows.length + ', the latest ' + fv.rows[0] + ')');
ok(lv.tiles === 'BANK,FANS,LOYALTY*,GLOBAL PRESENCE' && lv.well === 'WHAT MOVED LOYALTY' && lv.rows.length === mv.n[1] && (!mv.n[1] || lv.rows[0].startsWith(mv.last[1]))
   && pv.tiles === 'BANK,FANS,LOYALTY,GLOBAL PRESENCE*' && pv.well === 'WHAT MOVED GLOBAL PRESENCE' && pv.rows.length === mv.n[2] && (!mv.n[2] || pv.rows[0].startsWith(mv.last[2]))
   && bv.tiles === 'BANK*,FANS,LOYALTY,GLOBAL PRESENCE' && bv.well === 'THE WEEK’S MONEY' && bv.heads === 'THIS WEEK,LAST WEEK' && bv.rows.length > 0,
  'a tile tapped, its moves: LOYALTY (' + lv.rows.length + ' rows), GLOBAL PRESENCE (' + pv.rows.length + ') and the BANK, THIS WEEK\'s money and LAST WEEK\'s (' + bv.rows.length + ' rows)');
await back();
await page.click('#careerHub .chCoin[data-ft="Loyalty"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toL = await clv(); await back();
await page.click('#careerHub .chCoin[data-ft="Global presence"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toP = await clv(); await back();
await page.click('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const toC = await at();
await back();
ok(toL.on === 'Club' && /LOYALTY\*/.test(toL.tiles) && toL.well === 'WHAT MOVED LOYALTY' && toP.on === 'Club' && /GLOBAL PRESENCE\*/.test(toP.tiles) && toP.well === 'WHAT MOVED GLOBAL PRESENCE' && toC.on === 'Building',
  'the hub\'s Loyalty and Global presence coins land on CLUB with their tile lit (v353; their own tabs v323-v352), the campus\'s CLUBHOUSE on Building');

process.exitCode = rep.finish();
await browser.close();
