// FOOTBALL CLASSIC, THE MONEY: shirt sales (passive, with each week's money: your fans, a star, the club's mood); the
// boards come with the stands, bare to start -- one round a new ground, nobody on it and no offers (v103) -- and the
// sponsors who call are the club's size: local businesses for a new club (a coffee shop, the tyre place), the town's
// firms a league up, national companies and global brands at the top, each paying by results (v304: a local business a
// steady deal, the bigger the firm the riskier its terms); a season target pays 60% of its fee every week and a bonus at the season's end for hitting its target -- a
// league finish, wins, goals, clean sheets or full crowds, in one to three tiers, the highest reached paying -- shown on
// its offer, by the deal through the season, and in the season's review. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-money-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Money Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgSave(d); return 1; })()`);

// --- shirt sales ---------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), s=shirtSales(d), F0=d.fans, tm0=d.tm;
  const at=o=>{ Object.assign(d,o); const v=shirtSales(d).wk; d.fans=F0; d.tm=tm0; return v; };
  const best=popTop(d,1)[0], p0=best.pop; best.pop=95; const star=shirtSales(d).wk; best.pop=p0;   // (v105: a star is a man the fans love -- his popularity)
  return { wk:f.shirtWk, s, more:at({fans:F0*2}), happy:at({tm:9}), low:at({tm:2}), star, pool:f.poolWk===f.broadcastWk+f.commercialWk+f.shirtWk&&f.sponsorWk===undefined }; })()`);
info('shirt sales: ' + JSON.stringify(r));
ok(r.wk > 0 && r.wk === r.s.wk && r.pool && Math.abs(r.more - 2 * r.wk) <= 2, 'shirt sales: ' + r.wk + ' a week from ' + Math.round(r.s.fans) + ' fans, counted in a typical week (paid each Monday v105-v353, each month since v354: see manager-deadline); twice the fans, twice the sales (' + r.more + ')');
ok(r.star > r.wk && r.happy > r.wk && r.low < r.wk, 'a star sells shirts (' + r.star + ' with a man the fans idolise, popularity 95), a happy club more (' + r.happy + '), an unhappy one fewer (' + r.low + ')');

// --- the boards come with the stands: one round a new ground, bare, and nobody calling yet (v103) -------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), b0=S.boards, ads0=S.ads.length, offers0=(d.spOff||[]).length, deals0=Object.keys(S.deals).length, buy=boardBuy(d), wk0=computeFinance(d).boardsWk, drawn=groundOfYours(d).boards.map(b=>b.short);
  d.budget=1e6; const fin=()=>{ for(const w of S.work||[]) w.to=0; workDay(d); d.bltQ=[]; }, blocked=stadUpgrade(d); for(const id of ['S1','N1x','S1x']){ partBuy(d,id); fin(); } const up=stadUpgrade(d); fin(); const b1=stadOf(d).boards, pb=partBuy(d,'S1b'); fin(); const S2=stadOf(d);
  return { b0, ads0, offers0, deals0, buy, wk0, drawn, kit:spOpen(d,'kit'), stand:spOpen(d,'N'), ground:spOpen(d,'ground'), blocked, up, b1, pb, b2:S2.boards, ads1:S2.ads.length, lvl:S2.lvl, drawn1:groundOfYours(d).boards.length }; })()`);
info('the boards: ' + JSON.stringify(r));
ok(r.b0 === 1 && r.ads0 === 0 && r.offers0 === 0 && r.deals0 === 0 && r.wk0 === 0 && r.drawn.join() === 'YOUR AD HERE' && /part by part/.test(r.buy),
  'a new career\'s ground: one board round the pitch, bare ("' + r.drawn[0] + '"), nothing coming in from it, no sponsors and no offers; none to buy');
ok(!r.kit && !r.stand && !r.ground && /^First build 3 more parts/.test(r.blocked) && r.up === null && r.lvl === 2 && r.b1 === 1 && r.pb === null && r.b2 === 2 && r.ads1 === 0 && r.drawn1 === 2,
  'the shirt, the stands\' names and the ground\'s not open to sponsors yet; the next level waits for the parts it needs, and brings no board itself; a board is a part to buy (the South bleachers\' $50K): 2 round the pitch, bare till someone takes them');

// --- who calls: the club's size -- local businesses first, then bigger and bigger ----------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), was={tier:d.tier, lvl:S.lvl, fans:d.fans, pres:d.pres, md:d.md};
  const gen=(k,n)=>{ const L=[]; for(let i=0;i<n;i++){ const o=spOfferFor(d,k,new Set()); if(o) L.push(o); } return L; }, out={};
  const at=(tier,lvl,fans)=>{ d.tier=tier; S.lvl=lvl; d.fans=Math.round(FAN_USUAL[tier]*fans); d.pres=PRES_USUAL[tier]; d.md=0; return Math.round(spStanding(d)*10)/10; };
  out.st=[at(1,1,1)]; const loc=gen('board',80); out.loc={sz:[...new Set(loc.map(o=>o.sz))].join(), names:loc.slice(0,4).map(o=>o.sp.name+' $'+o.wk), fee:loc.every(o=>o.n1.wk>=2250&&o.n1.wk<=6000), bonus:loc.some(o=>o.m), yrs:loc.every(o=>o.yrs>=0.5&&o.yrs<=1.5)&&new Set(loc.map(o=>o.yrs)).size===3, steady:loc.every(o=>o.t&&o.t.k==='steady'&&o.n1.t.base===r10(o.n1.wk*0.55)&&o.n1.t.pt===r10(o.n1.wk*0.25)),
    trades:loc.every(o=>SP_SIZES[0].b.some(t=>o.sp.name.endsWith(' '+t))), short:loc.every(o=>o.sp.short.length<=12)};
  out.st.push(at(2,2,1)); const town=gen('board',80); out.town={sz:town.filter(o=>o.sz===1).length, n:town.length};
  out.st.push(at(4,5,2)); const top=gen('kit',60); out.top={sz:[...new Set(top.map(o=>o.sz))].sort().join(), fee:Math.min(...top.map(o=>o.wk)), steady:top.filter(o=>o.t.k==='steady').length, yrs:top.every(o=>o.yrs>=(o.sz>=4?2:1.5)&&o.yrs<=(o.sz>=4?4:3.5))};
  // (v304) the terms by the size of firm: a local business steady, the town's firms mostly, the bigger the riskier
  out.bySz=[0,1,2,3,4].map(sz=>{ const C={}; for(let i=0;i<900;i++){ const k=spTermsFor(d,'kit',sz,10000,Math.random).t.k; C[k]=(C[k]||0)+1; } return C; });
  out.risky=out.bySz.map(C=>Math.round(100*Object.entries(C).reduce((a,[k,n])=>a+(SP_TERMS[k].risk===2?n:0),0)/900));
  // the places' bonuses, from a town firm up
  at(3,4,1); const kinds=['kit','ground','N'], all=[]; for(const k of kinds) for(const o of gen(k,120)) if(o.t.k==='target') all.push([k,o]);   // (v304: a season target's bonus; the other terms have none)
  const pick={kit:DEAL_PICK.kit, ground:DEAL_PICK.ground, N:DEAL_PICK.stand};
  out.metOk=all.every(([k,o])=>o.m&&pick[k].includes(o.m.k)); out.tiers=[...new Set(all.map(([k,o])=>o.m.t.length))].sort().join();
  out.harder=all.every(([k,o])=>o.m.t.every((x,i,A)=>!i||(x[1]>A[i-1][1]&&(o.m.k==='pos'?x[0]<A[i-1][0]:x[0]>A[i-1][0]))));
  out.kinds=[...new Set(all.map(([k,o])=>o.m.k))].sort().join(); out.base=all.every(([k,o])=>o.m&&o.n1.t.base===r10(o.n1.wk*0.6)); out.gname=all.filter(([k])=>k==='ground').every(([k,o])=>o.ground&&o.sz>=1);
  const kit=all.find(([k,o])=>k==='kit'&&o.m.t.length===3)[1]; out.kit={wk:kit.n1.wk, t:kit.n1.m.t, txt:dealMetTxt(kit.n1.m)};   // (v305: at a year -- its length scales it)
  d.tier=was.tier; S.lvl=was.lvl; d.fans=was.fans; d.pres=was.pres; d.md=was.md; return out; })()`);
info('who calls: ' + JSON.stringify(r));
ok(r.st[0] === 0 && r.loc.sz === '0' && r.loc.fee && !r.loc.bonus && r.loc.yrs && r.loc.trades && r.loc.short && r.loc.steady,
  'a new club: only local businesses call (' + r.loc.names.join(', ') + '), worth $2,250 to $6,000 a week flat for a board (v149: the real game\'s money -- it was $45 to $120, and $15 to $40 before v130), for half a season to a season and a half (v305: a season before); a steady deal (v304): 55% of that every week, a quarter of it for every league point');
ok(r.st[1] > 22 && r.town.sz > r.town.n * 0.5 && r.st[2] > 88 && /4/.test(r.top.sz) && r.top.fee >= 2050 && r.top.yrs,   // (a national company's $2,300 and up, a three-season deal a tenth less a week; v130: it was $2,000)
  'a league up and a bigger ground, mostly the town\'s firms (' + r.town.sz + ' of ' + r.town.n + '); at the top with a grand stadium, national companies and global brands (sizes ' + r.top.sz + '), the shirt worth ' + r.top.fee + ' a week and up');
ok(Object.keys(r.bySz[0]).join() === 'steady' && r.bySz[1].steady > 360 && !r.bySz[4].steady && !r.bySz[4].target && ['top', 'run', 'big', 'reach'].every(k => r.bySz[4][k] > 90) && r.top.steady === 0
  && r.risky[0] === 0 && r.risky[1] < r.risky[2] && r.risky[2] <= r.risky[4] + 15 && r.risky[4] >= 40,
  'what they ask for (v304): a local business steady, the town\'s firms mostly steady, the bigger the firm the riskier -- a place in the table, win runs, big games, global presence (risky by size: ' + r.risky.join('%, ') + '%)');
ok(r.metOk && r.base && r.tiers === '1,2,3' && r.harder && /pos/.test(r.kinds) && /crowd/.test(r.kinds) && /goals|cs/.test(r.kinds) && r.gname,
  'a season target (v304, from a town firm up): 60% of the fee a week and a bonus for a target: the shirt\'s a finish or wins, the ground\'s full crowds, a stand\'s goals, clean sheets or crowds (' + r.kinds + '); one to three tiers, each harder one paying more');
ok(r.kit.t.map(x => x[1]).join() === [5, 13, 22].map(w => Math.max(10, Math.round(r.kit.wk * w / 10) * 10)).join(), 'a three-tier target: 5, 13 and 22 weeks of the flat fee (v304; it was 3, 7 and 12 on top of the whole fee every week -- ' + r.kit.txt + ', on ' + r.kit.wk + ')');

// --- the season: where you stand, the bonus, the review --------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d); S.deals={};
  S.deals.kit={sp:spMake(rng32(1)), wk:400, until:d.season+1, since:d.season, m:{k:'pos', t:[[10,1200],[6,2800],[2,4800]]}};
  S.deals.ground={sp:spMake(rng32(2)), wk:300, until:d.season, since:d.season, ground:'Apex Park', m:{k:'crowd', t:[[0.75,2400]]}};
  S.deals.N={sp:spMake(rng32(3)), wk:100, until:d.season, since:d.season, m:{k:'goals', t:[[35,400],[48,1200]]}};
  const keep=dealNow; dealNow=(d,k)=>({pos:4, crowd:0.6, goals:40, wins:12, cs:6})[k];
  const tiers=['kit','ground','N'].map(k=>dealTier(d,S.deals[k].m)); const b0=d.budget, R={}; dealBonuses(d,R); const paid=d.budget-b0; dealNow=keep;
  d.crowd={n:0,sum:0}; const f=computeFinance(d); applyWeek(d,{home:true}); const c1=d.crowd.n; applyWeek(d,{home:false}); const c2=d.crowd.n;
  return { tiers, paid, bonus:R.bonus, news:d.news.slice(0,4).map(n=>n.t), crowd:[c1,c2,+(d.crowd.sum).toFixed(3), +(f.attendance/f.capacity).toFixed(3)] }; })()`);
info('the season\'s end: ' + JSON.stringify(r));
ok(r.tiers.join() === '1,-1,0' && r.paid === 2800 + 400 && r.bonus.length === 3 && r.bonus.some(b => b.amt === 0 && /^not /.test(b.lbl)) && r.news.some(t => /bonus of \$2,800: top 6/.test(t)),
  'at the season\'s end each deal pays its highest tier reached: 4th is top 6 for the shirt (+$2,800, not top 2), 40 goals the first of a stand\'s two (+$400), crowds short of 75% nothing; the news says so');
ok(r.crowd[0] === 1 && r.crowd[1] === 1 && r.crowd[2] === r.crowd[3], 'the home crowds are counted for the ground\'s sponsor, a home game at a time (away games not)');

// --- what you see: the offers, the deals with where you stand, the review ---------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.crowd={n:2,sum:1.4}; d.md=3; mgSave(d); renderHub(); return 1; })()`);   // (three games in: where you stand)
await page.click('#chCampus [data-bldg="stadium"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Sponsors")');   // (v263: Finances' Sponsors -- the Stadium's before)
await page.waitForTimeout(150);
// (v353, layout A: a place a row -- the boards, the shirt, the stands, the ground's name -- its deal or offers in the card beside)
const spCard = async key => { const row = await page.$(`#bpBody .laRow[data-k="spSel"][data-v="${key}"]`); if(!row) return null; await row.click(); await page.waitForTimeout(120);
  return page.evaluate(() => { const C = document.querySelector('#bpBody .laR .laCard'); return C ? { terms: [...C.querySelectorAll('.spNow,.spOf')].map(e => e.dataset.xpl), said: [...C.querySelectorAll('.spNow .spL,.spOf .spL')].map(e => e.textContent), offs: C.querySelectorAll('.spOf').length,   // (v366: the terms in full on a hold)
    acts: [...C.querySelectorAll('.laActs .laBtn')].map(e => e.textContent).join(' / ') } : null; }); };
const kitC = await spCard('kit'), grC = await spCard('ground');
const deals = [kitC && kitC.terms[0] || '', grC && grC.terms[0] || ''];
const boards = await page.$$eval('#bpBody .laRow[data-k="spSel"][data-v^="free"] .spN', ns => ns.map(n => n.textContent));   /* (v349: the places on them, two to a board) */   // (v264: the bare boards among what's OPEN)
const putUp = await page.$('#bpBody [data-stad="board"]');
await K(`(()=>{ const d=CAREER.data, S=stadOf(d); delete S.deals.N; d.tier=2; const bonused=k=>{ for(let i=0;i<200;i++){ const o=spOfferFor(d,k,new Set()); if(o&&o.m) return o; } }; d.spOff=[bonused('N'), bonused('kit')]; d.tier=1; mgSave(d); return 1; })()`);   // (two from town firms: a smaller one, now and then, has no bonus)
await page.click('#bldgPanel .bpTab:text-is("Sponsors")'); await page.waitForTimeout(150);
const offC = [await spCard('N'), await spCard('kit')];   // (v353: an open place's offers on its card; a taken one's rival under its deal)
const offers = offC.map(c => c && c.offs === 1 ? c.terms[c.terms.length - 1] + ' | ' + c.acts : '');
info('the Sponsors tab: ' + JSON.stringify({ deals, boards, offers }));
ok(/At the season’s end: .*top 10 \+\$1\.2K · top 6 \+\$2\.8K · top 2 \+\$4\.8K · now \d+(st|nd|rd|th)\.$/.test(deals[0]) && /At the season’s end: .*75% full \+\$2\.4K · now 70% full\.$/.test(deals[1]) && kitC.said.length === 1 && boards.length > 0 && boards.every(t => t === 'Empty') && !putUp,
  'the Sponsors tab (v366: a place a row, its deal on its card, NOW): what it pays (' + kitC.said[0] + '), on a hold each deal\'s bonus and where you stand ("' + deals[0] + '"), the bare boards a row each (' + boards.length + ', Empty) with no buying');
ok(offers.length === 2 && offers.every(t => /At the season’s end: .+\. \| .*(TAKE|SWITCH).+ \/ NOT NOW$/.test(t)), 'the offers on the places they\'re for, each with its terms (v304) and its bonus on a hold, TAKE (or SWITCH, a taken one) or NOT NOW ("' + offers[0] + '")');
// --- (v305) a deal's length, its end, a rival for a taken place, ending one early ------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), out={}, ph=d.phase, md=d.md, se=d.season, wk0=d.weeks, lvc=d.lv.club, bud=d.budget, deals=S.deals, ads=S.ads.slice();
  const o=spOfferFor(d,'kit',new Set()), w1=o.n1.wk; spLenSet(o,0.5); const a=[o.yrs,o.wk,o.t.k]; spLenSet(o,4); const b=[o.yrs,o.wk]; const all=[1,2,3,4,5,6,7,8].map(h=>{ spLenSet(o,h/2); return o.wk; }); out.fw={w1, all}; spLenSet(o,9); const c=o.yrs; spLenSet(o,2); const wk2=o.wk; spLenSet(o,1); out.len={w1, a, b, c, one:o.wk, two:wk2};
  d.phase='summer'; d.season=3; out.ends=[spUntil(d,0.5), spUntil(d,1), spUntil(d,4)];
  d.phase='league'; d.md=5; out.ends.push(spUntil(d,0.5), spUntil(d,1)); d.md=20; out.ends.push(spUntil(d,0.5)); d.phase='winter'; d.md=13; out.ends.push(spUntil(d,0.5), spUntil(d,1.5));
  out.txt=[spEndShort(3.5), spEndLong(3.5), spEndShort(3), spYrsTxt(0.5), spYrsTxt(1.5), spYrsTxt(2)].join('|');
  d.season=se; d.phase='league'; d.md=0; d.lv.club=2; S.deals={kit:{sp:spMake(rng32(9)), wk:1000, until:se+1, since:se, t:{k:'steady', base:550, pt:250}}};
  out.brk=[spBreak(d,S.deals.kit)]; d.md=13; out.brk.push(spBreak(d,S.deals.kit)); d.md=0;
  S.ads=[]; while(S.ads.length<adSlots(S)) S.ads.push({sp:spMake(rng32(20+S.ads.length)), wk:500+100*S.ads.length, until:se+2, since:se});
  // the calls: a taken place has another firm waiting nearly all the time (v402), three a week at most, an offer there three weeks
  S.wait={}; d.spOff=[]; let n=0, most=0, open=0, old=0, two=0; const has={}; for(let w=0;w<207;w++){ d.weeks=(d.weeks||0)+1; const m=spOffers(d), rv=m.filter(x=>!spOpen(d,x.k)).length; n+=rv; most=Math.max(most,rv); open+=m.length-rv; if(w>7){ for(const k of ['kit','board']) has[k]=(has[k]||0)+(d.spOff.some(o=>o.k===k)?1:0); old=Math.max(old,...d.spOff.map(o=>d.weeks-o.at),0); two=Math.max(two,d.spOff.filter(o=>o.k==='kit').length); } }
  out.rival={n, most, open, has, old, two, wk:spFresh(d), seen:(()=>{ d.spOff.forEach(o=>o.seen=1); return spFresh(d); })()}; d.spOff=[];
  // signing a rival: the deal it replaces ends early, at its price
  d.budget=1e6; const ro=spOfferFor(d,'kit',new Set()); ro.id=999; spLenSet(ro,2); d.spOff=[ro]; const cost=spBreak(d,S.deals.kit);
  const err=spSign(d,999); out.sign={err, paid:1e6-d.budget, cost, now:S.deals.kit.sp.name===ro.sp.name, until:S.deals.kit.until, news:d.news.slice(0,2).map(x=>x.t)};
  const ro2=spOfferFor(d,'kit',new Set()); ro2.id=998; d.spOff=[ro2]; d.budget=10; out.poor=spSign(d,998); d.budget=1e6;
  const pk=S.ads[1], rp=spOfferFor(d,'board',new Set(S.ads.map(x=>x.sp.short))); rp.id=996; d.spOff=[rp]; const at1=pk.at; spSign(d,996,'b1'); const nb=S.ads.find(x=>x.sp.name===rp.sp.name); out.pick={gone:!S.ads.includes(pk), in:!!nb, same:nb&&nb.at===at1}; S.ads.splice(S.ads.indexOf(nb),1); S.ads.splice(1,0,pk);
  const cheap=S.ads[0].sp.name, rb=spOfferFor(d,'board',new Set()); rb.id=997; d.spOff=[rb]; spSign(d,997); out.board={gone:!S.ads.some(x=>x.sp.name===cheap), in:S.ads.some(x=>x.sp.name===rb.sp.name), full:S.ads.length===adSlots(S)};   /* (v349: two to a board) */
  const x1=S.ads[1], c1=spBreak(d,x1), b0=d.budget; out.end={err:spEnd(d,'b1'), paid:b0-d.budget, c1, left:S.ads.length, gone:!S.ads.includes(x1)};
  // a deal to the winter break ends there, paid on half its target; one to the season's end runs on
  S.deals={kit:{sp:spMake(rng32(30)), wk:800, until:se-0.5, since:se-1, m:{k:'wins', t:[[9,2000],[12,4000]]}}, ground:{sp:spMake(rng32(31)), wk:800, until:se, since:se, ground:'Apex Park'}};
  const keep=dealNow; dealNow=(d,k)=>({wins:6})[k]; const b1=d.budget; dealsExpire(d,true); dealNow=keep;
  out.half={kit:!S.deals.kit, ground:!!S.deals.ground, paid:d.budget-b1, news:d.news.slice(0,8).map(x=>x.t)};   /* (v349: twice the boards, more of them running out alongside) */
  d.season=se+1; dealsExpire(d); out.half.after=!S.deals.ground;
  d.phase=ph; d.md=md; d.season=se; d.weeks=wk0; d.lv.club=lvc; d.budget=bud; S.deals=deals; S.ads=ads; d.spOff=[]; out.se=se; return out; })()`);
info('v305 lengths and ends: ' + JSON.stringify(r));
ok(r.len.a[0] === 0.5 && r.len.b[0] === 4 && r.len.c === 4 && Math.abs(r.len.two - r.len.w1) <= 5 && Math.abs(r.len.a[1] - r.len.w1 * 0.75) <= 5 && Math.abs(r.len.b[1] - r.len.w1 * 1.2) <= 5 && r.fw.all.every((v, i, A) => !i || v > A[i - 1]),
  'a deal\'s length (v305): half a season to four, yours to set; (v412) the longer it is the more it pays a week: half a season three quarters of the firm\'s fee (' + r.len.a[1] + ' of ' + r.len.w1 + '), two seasons all of it, four a fifth over (' + r.len.b[1] + '), its terms with it');
ok(r.ends.join() === '2.5,3,6,3,3.5,3.5,3,4' && r.txt === 'MID-S4|the winter break of season 4|S3|½ YR|1½ YRS|2 YRS',
  'it runs to the next winter break or season\'s end: from a pre-season, half a season to the winter break, a year to the season\'s end; five weeks in, a year to the next winter break (' + r.ends.join(', ') + '; "' + r.txt + '")');
ok(r.brk[0] === 20800 && r.brk[1] === 15600, 'ending a deal early: 40% of its fee for every league week left ($1,000 a week, two seasons left: $20,800; a season and a half: $15,600)');
ok(r.rival.has.kit >= 170 && r.rival.has.board >= 170 && r.rival.most <= 3 && r.rival.old <= 2 && r.rival.two <= 2 && r.rival.seen === 0 && r.rival.wk >= 1,
  'with every place taken there\'s nearly always another firm to weigh the deal against (v402): one waiting for the shirt in ' + r.rival.has.kit + ' weeks of 199, for a board in ' + r.rival.has.board + '; two at most for the shirt, an offer there three weeks; the mark goes once you\'ve seen them');
ok(r.pick.gone && r.pick.in && r.pick.same, 'every board taken, you pick whose deal ends for the new firm, and it goes up on the same stand');
ok(!r.sign.err && r.sign.paid === r.sign.cost && r.sign.cost > 0 && r.sign.now && r.sign.until === r.se + 1 && r.sign.news.some(t => /early for .*: \$[\d,]+ to settle it/.test(t)) && /^Ending .* costs \$/.test(r.poor),
  'signing a rival ends the deal it replaces early, at its price (' + r.sign.cost + '), the news says so; without the money, not');
ok(r.board.gone && r.board.in && r.board.full && !r.end.err && r.end.paid === r.end.c1 && r.end.gone,
  'a board: the deal cheapest to end goes; END on a deal ends it early, its price paid (' + r.end.c1 + ')');
ok(r.half.kit && r.half.ground && r.half.paid === 2000 && r.half.news.some(t => /as their deal ends at the winter break: 6 wins by the half/.test(t)) && r.half.after,
  'a deal to the winter break ends there, paid on half its target (6 wins: half of 12, half its $4,000); one to the season\'s end runs on to it');
// the screen (v353, layout A): a place's offers a row each on its card, an offer's LENGTH − +; a deal's END EARLY (why a hold on it), then PAY
await K(`(()=>{ const d=CAREER.data; d.spOff=[]; for(let i=0;i<7;i++){ const o=spOfferFor(d,['kit','board'][i%2],new Set()); o.id=500+i; d.spOff.push(o); } mgSave(d); mgRerender(); return 1; })()`);
await page.waitForTimeout(200);
await page.click('#bpBody .laRow[data-k="spSel"][data-v="kit"]'); await page.waitForTimeout(150);
const kitOffs = await page.$$eval('#bpBody .laR .spOf', ns => ns.map(n => n.dataset.v).join());
await page.evaluate(() => document.querySelector('#bpBody .laR .spOf[data-v="500"] .spH').click()); await page.waitForTimeout(120);
const lenOf = () => page.$eval('#bpBody .laR .spOf.on', n => n.dataset.v + ' ' + n.querySelector('.spLn > b').textContent + ' | ' + n.querySelector('.spL').textContent), len0 = await lenOf();
await page.evaluate(() => document.querySelector('#bpBody .laR .spLn [data-stad="splen"][data-id="500"][data-dir="1"]').click()); await page.waitForTimeout(150);
const len1 = await lenOf(), wksOf = s => +s.match(/(\d+) games?$/)[1];   // (v377: the league's games, not weeks)
info('the offers: ' + JSON.stringify({ kitOffs, len0, len1 }));
ok(kitOffs === '500,502,504,506' && len0.startsWith('500 ') && len1.startsWith('500 ') && len1 !== len0 && wksOf(len1) > wksOf(len0),
  'the shirt\'s card: its four offers a row each (' + kitOffs + '), the one tapped with its LENGTH − + (' + len0 + ' to ' + len1 + ')');
await page.click('#bpBody .laRow[data-k="spSel"][data-v="ground"]'); await page.waitForTimeout(150);
const endB = await page.$eval('#bpBody .laR .laActs [data-stad="spend"]', n => [n.textContent, n.dataset.xpl || '']);
await page.click('#bpBody .laR .laActs [data-stad="spend"]'); await page.waitForTimeout(150);
const pay = await page.$eval('#bpBody .laR .laActs [data-stad="spendgo"]', n => n.textContent);
await page.click('#bpBody .laR .laActs [data-stad="spendgo"]'); await page.waitForTimeout(150);
const gone = await K('!stadOf(CAREER.data).deals.ground'), endNow = await page.$('#bpBody .laR .laActs [data-stad="spend"]');
info('END: ' + JSON.stringify({ endB, pay, gone }));
ok(/^END IT · PAY \$[\d.]+K?$/.test(endB[0]) && /^Ending .+’s deal early costs \$[\d,]+: 40% of its \$[\d.]+K? fee for each of the \d+ league games? left\.$/.test(endB[1]) && pay === endB[0].replace('END IT · ', '') && gone && !endNow,
  'a deal\'s card: END IT and its price, and why a hold on it ("' + endB[1] + '"); then PAY to be sure (' + pay + '), and the deal is gone');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);
// the review and the books
r = await K(`(()=>{ const d=CAREER.data; d.review={season:d.season,tier:d.tier,pos:4,result:'STAYED UP',prize:1000,grew:[],expired:[],retired:[],youthOut:[],moves:{1:{table:d.div[1],up:[],down:[]},2:{table:d.div[2],up:[],down:[]},3:{table:d.div[3],up:[],down:[]},4:{table:d.div[4],up:[],down:[]}},
    bonus:[{sp:'Apex Motors',lbl:'top 6',amt:2800},{sp:'Kestrel Bank',lbl:'not 75% full',amt:0}]}; const h=mgReviewBody(d).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '); const b=mgFinanceTab(d).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '); d.review=null;
  return { review:h.slice(h.indexOf('SPONSORS'),h.indexOf('SPONSORS')+90), books:/Shirt sales \\(paid monthly\\) \\$[\\d,]+/.test(b) }; })()`);   // (v105: the shirts were each Monday's; v354 each month's)
info('the review and the books: ' + JSON.stringify(r));
ok(/SPONSORS’ BONUSES Apex Motors · top 6 \+\$2,800 Kestrel Bank · not 75% full none/.test(r.review) && r.books,   /* (v250: none, as the review's other boxes have it) */ 'the season\'s review lists the sponsors\' bonuses; the books, the shirt sales (paid monthly, v354)');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
