// FOOTBALL CLASSIC, THE REAL GAME'S MONEY (v149): a man's worth as the real market has it -- $150,000 for a midfielder
// of 55 in his prime, each point 22% more, by position (a striker or a winger a tenth more ... a keeper 38%) and never
// over the most the real game has paid for one ($200M a striker ... $70M a keeper), the veteran's slide steeper; an
// asking price never more than a quarter over that; a wage $2,000 a week at 55, each point 16% more; a coach's twenty
// times what it was. The money round it rescaled: the TV, the partners, the gate, the prizes, the cups, the computer
// clubs' budgets, what the buildings, the scouts and the decorations cost, a new club's $350,000 (v271) -- so a mid-table
// club's season nets what the change list reckons (within a quarter) in every league, and a new club's first season
// about $1.8M. A league game's TV money is the week's broadcast, no more; a cup tie brings more. The hometown hero
// is never sold. And a career kept from before is put into the new money once. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-econ-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Ledger Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); return 1; })()`);

// --- WHAT A MAN'S WORTH, AND WHAT HE EARNS -------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, role={STK:'ATT',WNG:'ATT',WM:'MID',AM:'MID',CM:'MID',DM:'MID',CB:'DEF',FB:'DEF',GK:'GK'};
  const man=(pos,ovr,age,pot)=>({role:role[pos],subRole:pos,ovr,pot:pot??ovr,age:age??26,until:d.season+3,style:null}), v=(pos,ovr,age,pot)=>mgValue(d,man(pos,ovr,age,pot));
  const caps=Object.fromEntries(['STK','WNG','WM','AM','CM','DM','CB','FB','GK'].map(k=>[k,v(k,95)]));
  const club=mgAiClubs(d).find(c=>c.tier===4), star=man('GK',95); star.id=-1; const ask=mgAsk(d,star,club);
  // (v229: every rating two up, the money where it was for a man of his standing -- each figure at two over what it was)
  // (v391: the leagues' ratings came down and the money didn't -- each figure at what a man of that standing rates now, payR's other way about)
  const at=x=>lineOn(PAY_R.map(([a,b])=>[b,a]),x);
  return { stk79:v('STK',at(81)), cm65:v('CM',at(67)), cm55:v('CM',at(57)), stk90:v('STK',at(92)), caps, age:[v('CM',77,28),v('CM',77,32),v('CM',77,34)], ask, gkCap:valCap(star),
    wage:[53,57,67,77,81,87,92,96].map(x=>mgWage(at(x))), staff:[1,5,9].map(staffWage), start:d.budget, bill:d.roster.reduce((a,p)=>a+p.wage,0), n:d.roster.length, avg:+(d.roster.reduce((a,p)=>a+p.ovr,0)/d.roster.length).toFixed(1) }; })()`);
info('values and wages: ' + JSON.stringify(r));
const M = x => +(x / 1e6).toFixed(1);
// (v349: every price and wage 30% lower -- PAY_K -- as the game's money is)
ok(Math.abs(r.stk79 - 13.3e6) <= 0.7e6 && Math.abs(r.cm65 - 0.77e6) <= 0.07e6 && r.cm55 === 105000 && Math.abs(r.stk90 - 118e6) <= 1.5e6,
  'in his prime, a striker of what was 81 (77 since v391) is worth $' + M(r.stk79) + 'M, a midfielder of 67 $' + M(r.cm65) + 'M (of 57 $' + r.cm55.toLocaleString() + '), a striker of 92 $' + M(r.stk90) + 'M (79, 65, 55 and 90 before v229; $19M, $1.1M, $150,000 and $169M before v349)');
ok(r.caps.STK === 140e6 && r.caps.WNG === 140e6 && r.caps.WM === 140e6 && r.caps.AM === 133e6 && r.caps.CM === 126e6 && r.caps.DM === 84e6 && r.caps.CB === 70e6 && r.caps.FB === 56e6 && r.caps.GK === 49e6,
  'and never more than the most the real game has paid, less 30% (v349): at 95, $' + Object.entries(r.caps).map(([k, x]) => k + ' ' + M(x) + 'M').join(', '));
ok(Math.abs(r.age[1] / r.age[0] - 0.3) < 0.02 && Math.abs(r.age[2] / r.age[0] - 0.15) < 0.02 && r.ask <= r.gkCap * 1.25 + 50000,   // (rounded to the $100K step: mgRound)
  'the veteran\'s slide: at 32 three-tenths of his prime\'s worth, at 34 15%; an asking price never more than a quarter over his position\'s most (a keeper of 95: $' + M(r.ask) + 'M asked)');
ok(Math.abs(r.wage[0] - 770) <= 30 && r.wage[1] === 1400 && Math.abs(r.wage[4] - 48300) <= 700 && Math.abs(r.wage[7] - 439000) <= 2100 && r.staff[0] === 350 && r.staff[2] === 6800,
  'a wage of $' + r.wage.map(w => w.toLocaleString()).join(', $') + ' a week for a man of the standing of a 53, 57, 67, 77, 81, 87, 92 and 96 before v391 (51 to 94 before v229); a coach $' + r.staff.map(w => w.toLocaleString()).join(', $') + ' at 1, 5 and 9 (twenty times what it was; v349 30% less; v354 half)');
// (v230: a new club's men vary -- 46 to 52 on average -- so the bill does, about $8,000 to $17,000)
ok(r.start === 350000 && r.bill >= 7000 && r.bill <= 20000, 'a new club: $' + r.start.toLocaleString() + ' in the bank, its ' + r.n + ' men (rated ' + r.avg + ') on $' + r.bill.toLocaleString() + ' a week');

// --- THE MONEY ROUND IT ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, out={};
  for(const t of [1,2,3,4]){ const c=JSON.parse(JSON.stringify(d)); c.tier=t; c.fans=FAN_USUAL[t]; c.loy=LOY0; c.pres=PRES_USUAL[t]; c.stadium={lvl:Math.min(STAD_MAX,t), ads:[], deals:{}}; c.lg=null; c.staff=[];   /* (v281: its league's usual fans, loyalty and presence; a ground of its level, what it needs built) */
    const L=MG_LEVEL[t]; c.roster=[]; for(let i=0;i<19;i++){ const o=L+(i%5)-2; c.roster.push({id:9e6+i,name:'X'+i,role:'MID',ovr:o,wage:mgWage(o),age:26}); }
    const f=computeFinance(c), fh=computeFinance(c,{home:true,competition:'league',oppOvr:L}), bc=f.broadcastWk+tvFixed(c)*(MG_CLUBS-7)/MG_CLUBS*0.8;   /* (v350: the league's deal by a mid-table place, and a usual audience) */
    out[t]={partners:f.sponsorWk, tv:f.broadcastWk, fixed:tvFixed(c), aud:tvAudUsual(c), rate:goingBase(c), going:goingRate(c), cap:f.capacity, att:fh.attendance, gate:fh.homeGate, shirts:f.shirtWk, net:Math.round(26*(bc+f.commercialWk+f.shirtWk-f.wageWk)+13*fh.homeGate+13*f.awayGate)}; }
  const B=(k,l)=>BLD_LV[k][l].cost;
  return { mid:out, prize:MG_PRIZE, ai:MG_AI_BUDGET, cl:[CUP.cl.entry,CUP.cl.prize[0],CUP.cl.prize[6],CUP.cl.prize[8]], fa:[CUP.fashion.prize[0],CUP.fashion.prize[4]], coco:[CUP.coco.prize[0],CUP.coco.prize[5]],
    club:CLUB_LV.slice(2).map(x=>x.cost), train:[B('train',2),B('train',3),B('train',4)], physio:[1,2,3,4].map(l=>B('physio',l)), scout:[1,2,3].map(l=>B('scouting',l)), acad:[1,2,3].map(l=>B('academy',l)),
    stad:STAD_LEVELS.slice(2).map(x=>x.cost), scoutOne:MG_SCOUT_COST, deco:[Math.min(...Object.values(DECO_COST)),Math.max(...Object.values(DECO_COST))],
    tvA:(()=>{ const ids=d.lg[d.tier].ids.filter(id=>id!==d.clubId).sort((a,b)=>tvPullOf(d,a)-tvPullOf(d,b)), lo=ids[0], hi=ids[ids.length-1], A=(o,x)=>tvAud(d,Object.assign({opp:o,competition:'flat'},x||{}));
      return { lo:A(lo), hi:A(hi), derby:A(lo,{derby:true}), r1:A(lo,{competition:'cup',cup:'coco',round:0}), fin:A(lo,{competition:'cup',cup:'coco',round:5}), semi:A(lo,{competition:'playoff semi-final'}), pf:A(lo,{competition:'playoff final'}), cl:A(lo,{competition:'cup',cup:'cl',round:8}),
        money:tvMoney(A(lo)), per:TV_PER, noBump:typeof broadcastGameBump }; })(), week:broadcastFor(d) }; })()`);
info('the money: ' + JSON.stringify(r));
// (v349: the TV a third, the partners half, the wages 30% less -- and here no boards sold, whose money doubled: v281-v348 1.5M, 10M, 38M, 162M)
// (v350: no partners, and the TV half the league's deal, half by the audience -- a usual club's usual audience here)
// (v354: three times the crowd -- GATE_X; in the Premier Division the grounds are full already, so a little more)
const want = { 1: 1.1e6, 2: 5.9e6, 3: 17.8e6, 4: 89e6 };
ok([1, 2, 3, 4].every(t => r.mid[t].partners === undefined && r.mid[t].fixed === [0, 7500, 41500, 150000, 535000][t] && r.mid[t].aud === [0, 60000, 330000, 1090000, 2560000][t] && r.mid[t].tv === r.mid[t].fixed + Math.round(r.mid[t].aud * 0.17) && r.mid[t].rate === [0, 25, 30, 40, 60][t] && r.mid[t].going >= r.mid[t].rate && r.mid[t].going <= Math.round(r.mid[t].rate * 1.5)),
  'each league\'s TV (v350: half its deal, $7,500 to $535k a week at the bottom, and $0.17 a viewer -- a usual club\'s usual audience 60,000 to 2.56M: $' + [1, 2, 3, 4].map(t => r.mid[t].tv.toLocaleString()).join(', $') + ' a week), no partners (v350) and going rate for a seat ($25, $30, $40, $60; v281: up to half as much again when more want in than there are seats -- $' + [1, 2, 3, 4].map(t => r.mid[t].going).join(', $') + ' for a usual club)');
ok([1, 2, 3, 4].every(t => Math.abs(r.mid[t].net / want[t] - 1) <= 0.25),
  'a mid-table club\'s season before prizes and transfers: ' + [1, 2, 3, 4].map(t => '$' + M(r.mid[t].net) + 'M (measured for v354: ~$' + M(want[t]) + 'M)').join(', ') + ' -- each within a quarter (v349: no boards sold)');
ok(r.prize[1] === 500000 && r.prize[4] === 60e6 && r.ai[1] === 280000 && r.ai[4] === 105e6 && r.cl.join() === '12000000,2500000,8000000,15000000' && r.fa.join() === '500000,5000000' && r.coco.join() === '50000,400000',
  'the league prizes ($0.5M to $60M), the computer clubs\' budgets ($0.28M to $105M; v349 30% less), the Continental Champions Cup ($12M in it, $2.5M a group game won, $8M to $15M a knockout round), the cups ($0.5M to $5M a round, $50k to $400k)');
// (v170) THE HANDOFF'S TUNING: the Player of the Month's prize, the shirts, the league prize's floor and its own line,
// and the computer clubs' dearest deals
const T = await K(`(()=>{ return { potm:[1,2,3,4].map(t=>POTM_PRIZE[t]), shirt:[SHIRT_NEAR,SHIRT_FAR], share:[1,2,7,13,14].map(p=>+lgPrizeShare(p).toFixed(3)), last:mgRound(MG_PRIZE[1]*lgPrizeShare(MG_CLUBS)),
  lname:LDG_NAME.league, top:+(AI_DEAL_SHARE[1]*345e6/1e6).toFixed(1), floor:+(AI_SETTLE*250e6/1e6).toFixed(1), clubs:MG_CLUBS }; })()`);
info('the handoff\'s tuning: ' + JSON.stringify(T));
ok(T.potm.join() === '25000,100000,300000,1000000', 'the Player of the Month\'s prize: $25k, $100k, $300k, $1M by the league (v170: $2,500 to $40,000) -- the Player of the Year four times it, the Golden Boot and Glove twice');
ok(T.shirt.join() === '1,0.18', 'shirts: every fan buys, $1 a week near the ground and 18 cents abroad, times the loyalty (v349: three times it; v281-v348 33 and 6 cents; v170-v280: $3.30 to $5.40 a fan who\'d come, by the league)');
ok(T.clubs === 14 && T.share[0] === 1 && T.share[4] === 0.1 && T.share[3] === 0.1 && T.share[2] > 0.1 && T.last === 50000 && T.lname === 'League prize money',
  'the league\'s prize money never under a tenth of the champions\' (' + T.share.join(', ') + ' for 1st, 2nd, 7th, 13th, 14th): 14th in Division 2 $' + T.last + ' (v170: $7,300), on a line of its own in the week\'s money ("' + T.lname + '")');
ok(T.top >= T.floor, 'the richest Premier Division club ($345M) can go for a man asking $250M: what his club would settle for ($' + T.floor + 'M) is within the 65% it spends on one man ($' + T.top + 'M; v170: only an ask under 60% of its money, $207M)');
ok(r.club.join() === '400000,2000000,8000000' && r.train.join() === '150000,700000,2500000' && r.physio.join() === '75000,300000,1000000,3000000' && r.scout.join() === '200000,250000,1200000'
  && r.acad.join() === '400000,200000,1000000' && r.stad.join() === '500000,900000,7000000,50000000' && r.scoutOne[1] === 3000 && r.scoutOne[4] === 100000 && r.deco[0] === 2500 && r.deco[1] === 200000,
  'what it costs: the clubhouse $0.4M, $2M, $8M; the stadium\'s levels $0.5M, $0.9M, $7M, $50M (v281: and their parts; v354-v358: half; v359: the sheet\'s, the grand stadium $50M); the rest as the change list has them; scouting a man $3k to $100k; the decorations, given back at what they cost ($2,500 to $200,000; v376)');
{ const A = r.tvA; info('the TV audience: ' + JSON.stringify(A));
  ok(A.noBump === 'undefined' && A.hi > A.lo && Math.abs(A.derby / A.lo - 1.5) < 0.01 && A.r1 > A.lo && A.fin > A.r1 * 2 && Math.abs(A.semi / A.lo - 1.6) < 0.01 && Math.abs(A.pf / A.lo - 2.2) < 0.01 && A.cl > A.fin && A.per === 0.17 && Math.abs(A.money - A.lo * 0.17) <= 1,
    'v350: THE TV AUDIENCE -- the league\'s smallest draw ' + A.lo.toLocaleString() + ', its biggest ' + A.hi.toLocaleString() + '; a derby half as many again, a cup\'s first round ' + A.r1.toLocaleString() + ' and its final ' + A.fin.toLocaleString() + ', a playoff semi-final 1.6 times and its final 2.2, the Continental Champions Cup final ' + A.cl.toLocaleString() + '; $0.17 a viewer (no cup TV bump)'); }

// --- HOME TO STAY ---------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; mgMarketOpen(d); d.phase='summer'; d.day=20; const p=mgNewPlayer(d,'ATT',76,34,{until:d.season+1}); p.hometown=true; mgRosterAdd(d,p);
  d.offers=[]; for(let i=0;i<300;i++) mgAiBids(d,5,1);
  const bids=d.offers.filter(o=>o.pid===p.id).length, any=d.offers.length, c=mgAiClubs(d).find(c=>c.tier===d.tier), loan=mgLoanOut(d,p.id,c.id);
  MGUI.sel=p.id; const card=mgSaleActions(d,p); return { pid:p.id, bids, any, loan, card, listed:!!d.listed[p.id], tab:mgSellingTab(d).includes('HOME TO STAY') }; })()`);
ok(r.bids === 0 && r.any > 0 && /won’t be sold/.test(r.loan) && /came home to finish his career here/.test(r.card) && !/LIST HIM/.test(r.card) && r.tab,
  'the hometown hero: no club bids for him (' + r.bids + ' of ' + r.any + ' bids), no loan ("' + r.loan + '"), and on the selling screen HOME TO STAY: "He came home to finish his career here. He won\'t be sold." -- no LIST HIM');
await K(`(()=>{ mgSave(CAREER.data); return 1; })()`);
r = await page.evaluate(pid => { const d = JSON.parse(localStorage.getItem('ft_mgr_slot1')); const p = d.roster.find(x => x.id === pid); return !!p && p.hometown === true; }, r.pid);
ok(r, '...and it\'s kept with the career when it\'s saved');

// --- A NEW CLUB'S FIRST SEASON, NO TRANSFERS --------------------------------------------------------------------------------------------
await page.click('#smItems [data-act="new"]').catch(() => {});
r = await K(`(()=>{ const d=CAREER.data; d.roster=d.roster.filter(p=>!p.hometown); d.phase='summer'; const b0=d.budget, s0=d.season; let i=0;
  while(i<4000&&d.season===s0&&!d.review){ if(mgNextGame(d)) mgSim(d); else mgForward(d); i++; }
  return { b0, b1:Math.round(d.budget), pos:mgPos(d) }; })()`);
const net = r.b1 - r.b0;
info('the first season: ' + JSON.stringify(r));
ok(net >= 0.4e6 && net <= 2e6, 'a new club\'s first season, no transfers and no boards sold: +$' + M(net) + 'M (' + r.pos + 'th) -- v349 (v281-v348 $1.35M to $3.3M; the change list reckoned about $1.8M); where it finishes moves it ($1.8M 14th to $2.9M 9th, measured: the TV and the prize go by the table)');

// --- A CAREER KEPT FROM BEFORE: put into the new money, once ------------------------------------------------------------------------------
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)), W=d.world, p=d.roster[0], c=mgAiClubs(d).find(c=>c.tier===4), coach={id:99,k:'tec',r:5,wage:250};
  // (as v148 had it: the old wages, the old bank, the old budgets -- v229: each man's money at what he was rated then, two
  // down on today's, as the migration reads it)
  const all=[...d.roster,...(W.free||[]),...Object.values(W.clubs).flatMap(c=>c.players||[])]; for(const q of all) q.wage=WAGE_V148(q.ovr-2);
  d.staff=[coach]; d.budget=45000; c.budget=6000000; d.listed={[p.id]:Math.round(valueV148(d,Object.assign({},p,{ovr:p.ovr-2,pot:p.pot!=null?p.pot-2:p.pot})))}; d.ticketPrice=7; delete d.w149;
  const w0=p.wage, v0=d.listed[p.id];
  mgMigrate(d); const once={ budget:d.budget, wage:p.wage, want:mgWage(p.ovr), coach:coach.wage, ai:c.budget, listed:d.listed[p.id], value:mgValue(d,p), price:d.ticketPrice, flag:d.w149 };
  mgMigrate(d); once.again=d.budget===once.budget&&p.wage===once.wage; once.w0=w0; once.v0=v0; return once; })()`);
info('a career from before: ' + JSON.stringify(r));
ok(r.flag && r.budget === 45000 * 22 && Math.abs(r.wage - r.want) <= r.want * 0.02 && r.coach === 3500 && r.ai === 105e6 && Math.abs(r.listed - r.value) <= Math.max(r.value * 0.02, 100) && r.price === 35 && r.again,   // (v250: or a rounding step, $100 -- both are rounded to it below $100,000)
  'a career from before: the bank $45,000 -> $' + r.budget.toLocaleString() + ' (22 times), a man on the going wage still on it ($' + r.w0 + ' -> $' + r.wage.toLocaleString() + '), a coach $250 -> $' + r.coach.toLocaleString() + ', a Premier Division club $6M -> $' + M(r.ai) + 'M, a man listed at his worth still at it ($' + r.v0.toLocaleString() + ' -> $' + r.listed.toLocaleString() + '), a $7 seat $' + r.price + ' -- and only once');

process.exitCode = rep.finish();
await browser.close();
