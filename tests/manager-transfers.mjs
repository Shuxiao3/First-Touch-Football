// FOOTBALL CLASSIC, THE TRANSFER MARKET (v83): your phone rings on the first day of pre-season. Each club prices its own
// men: the younger the dearer; potential only as far as its scouts see it (a club with poor scouts prices a man on what he
// is now, one with good scouts on what he could be); a man in fine form gets noticed; two bids or more over its price and
// it knows it has a gem (and asks more than the best of them); and no two clubs quite alike. YOUR BIDS are answered in
// time: well under the price, no, at once; a quarter over, yes, at once; near it, they make you wait till Monday -- then
// yes, or the price they want (more, with another club in, who gets him if you don't match it in a week); meet it and
// he's yours; sign him at the wage a man as good as he is earns. A man who's come on a lot asks for a new deal: give it
// him, or say not now (it stings), or leave him waiting (every three weeks it costs him). On a copy of the game that lets
// the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-xfer-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Ade Moss'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 }); await page.waitForTimeout(150);

// --- THE PHONE: it rings on the first day of pre-season -------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, m=document.getElementById('storyModal'); return { phase:d.phase, day:d.day, md:d.md, phone:d.story.phone, on:m.classList.contains('on'), text:m.innerText.replace(/\\s+/g,' ') }; })()`);
info('day one: ' + JSON.stringify(r));
ok(r.phase === 'summer' && r.day === 20 && r.md === 0 && r.phone === 1 && r.on && /YOUR PHONE IS RINGING/.test(r.text), 'a new career, the first day of pre-season: the phone is ringing');
await page.click('#storyModal [data-st="answer"]'); await page.waitForTimeout(60);
const call = await page.evaluate(() => document.querySelector('#storyModal .stCard').innerText.replace(/\s+/g, ' '));
await page.click('#storyModal [data-st="phone"]'); await page.waitForTimeout(60);
r = await K(`(()=>{ const d=CAREER.data; return { market:d.lv.market, phone:d.story.phone, budget:d.budget }; })()`);
ok(/Pre-season starts today/.test(call) && r.market === 1 && r.phone === 2, 'answered: the chairman, pre-season and the window open, transfers through the phone ("' + call.slice(12, 80) + '...")');
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.budget=5e6; mgSave(d); return 1; })()`);

// --- WHAT A CLUB ASKS ------------------------------------------------------------------------------------------------------
// one man (rated 60) put through clubs set up by hand: their scouts (sc) and temperament (gr), his age, potential and form
r = await K(`(()=>{ const d=CAREER.data, C=mgAiClubs(d), a=C[0], b=C[1];
  const man=(age,pot,fm,ovr)=>{ const p=mgNewPlayer(d,'MID',ovr||60,age,{sub:'CM',pot,until:d.season+2}); p.ovr=ovr||60; p.pot=pot; p.fm=fm; return p; };
  const at=(c,sc,gr,p)=>{ mgClubEye(c); const s0=c.sc,g0=c.gr; c.sc=sc; c.gr=gr; c.players.push(p); const v=mgAsk(d,p,c); c.players.pop(); c.sc=s0; c.gr=g0; return v; };
  const out={};
  out.age=[at(a,0.5,1,man(19,60)), at(a,0.5,1,man(24,60)), at(a,0.5,1,man(29,60)), at(a,0.5,1,man(33,60))];
  out.poorScouts=[at(a,0,1,man(19,60)), at(a,0,1,man(19,85))];
  out.goodScouts=[at(a,1,1,man(19,60)), at(a,1,1,man(19,85))];
  out.form=[at(a,0,1,man(19,85,6.6)), at(a,0,1,man(19,85,7.6))];
  out.temper=[at(a,0.5,0.9,man(24,70)), at(b,0.5,1.2,man(24,70))];
  const g=man(19,85); a.players.push(g); const s0=a.sc; a.sc=0; out.gem0=mgAsk(d,g,a); mgBidSeen(g,out.gem0*1.1,out.gem0); out.gem1=mgAsk(d,g,a);
  mgBidSeen(g,out.gem0*1.3,out.gem0); out.gem2=mgAsk(d,g,a); out.mk=g.mk; a.players.pop(); a.sc=s0;
  out.eyes=C.map(c=>mgClubEye(c).sc); out.temps=C.map(c=>c.gr);
  const as=(role,sub)=>{ const p=mgNewPlayer(d,role,66,25,{sub,pot:66,until:d.season+2}); p.ovr=66; p.pot=66; return p; }, ps=[['ATT','STK'],['ATT','WNG'],['MID','CM'],['DEF','CB'],['GK','GK'],['DEF','FB']].map(x=>as(...x));
  out.low=[['MID','CM'],['DEF','FB'],['GK','GK']].map(x=>{ const p=as(...x); p.ovr=p.pot=55; return mgValue(d,p); }); out.top=[['MID','CM'],['DEF','FB'],['GK','GK']].map(x=>{ const p=as(...x); p.ovr=p.pot=82; return mgValue(d,p); });
  out.pos=ps.map(p=>at(a,0.5,1,p)); out.posVal=ps.map(p=>mgValue(d,p));
  return out; })()`);
info('asks: ' + JSON.stringify(r));
ok(r.age[0] > r.age[1] && r.age[1] > r.age[2] && r.age[2] > r.age[3], 'the younger the dearer: the same man, rated 60, at 19, 24, 29 and 33: ' + r.age.join(', '));
ok(r.poorScouts[0] === r.poorScouts[1], 'a club with poor scouts prices a 19-year-old on what he is: the same whether his ceiling is 60 or 85 (' + r.poorScouts.join(', ') + ')');
ok(r.goodScouts[1] > r.goodScouts[0] * 1.8, 'one with good scouts on what he could be: ' + r.goodScouts.join(' -> '));
ok(r.form[1] > r.form[0], 'a man in fine form gets noticed, even by poor scouts: ' + r.form.join(' -> '));
ok(r.temper[0] !== r.temper[1] && new Set(r.temps).size > 1 && new Set(r.eyes).size > 1, 'no two clubs quite alike: the same man ' + r.temper.join(' or ') + ' (temperaments ' + r.temps.slice(0, 5).join(', ') + '...; scouts ' + r.eyes.slice(0, 5).join(', ') + '...)');
const dn = a => a.every((v, i) => !i || a[i - 1] > v);
const nearK = (a, b, k) => Math.abs(a / b - k) <= 0.06;   // (v149: the change list's prices by position -- rounded to the $10,000 or $100,000)
ok(nearK(r.posVal[0], r.posVal[2], 1.1) && nearK(r.posVal[1], r.posVal[2], 1.1) && nearK(r.posVal[3], r.posVal[2], 0.55) && nearK(r.posVal[4], r.posVal[2], 0.656) && nearK(r.posVal[5], r.posVal[2], 0.737) && r.pos[0] > r.pos[2] && r.pos[1] > r.pos[2] && r.pos[3] < r.pos[2] * 0.7 && r.pos[4] < r.pos[2] * 0.75 && r.pos[4] > r.pos[3]
   && nearK(r.low[1], r.low[0], 0.85) && nearK(r.low[2], r.low[0], 0.75) && nearK(r.top[1], r.top[0], 0.55) && nearK(r.top[2], r.top[0], 0.5),   // (v306: a full-back and a keeper by his level)
  'by position, as the real market has it (v149: the change list\'s -- a striker or a winger a tenth over a midfielder, a centre-back 55%; v306: a full-back and a keeper by his level, 85% and 75% of a midfielder\'s at 57 and under, 55% and 50% from 81 -- at 66, 74% and 66%): the same man, rated 66 at 25, asked ' + r.pos.join(', ') + ' as a striker, a winger, a midfielder, a centre-back, a keeper and a full-back (worth to you ' + r.posVal.join(', ') + '; at 55, a midfielder, a full-back and a keeper ' + r.low.join(', ') + '; at 82 ' + r.top.join(', ') + ')');
ok(r.gem1 === r.gem0 && r.mk.n === 2 && r.gem2 >= r.gem0 * 1.3 * 1.08 - 10, 'one bid over their price changes nothing (' + r.gem1 + '); a second, and they know they have a gem: ' + r.gem2 + ', over the best bid');

// --- YOUR BIDS ------------------------------------------------------------------------------------------------------------
// a man at a club with room to sell; bids at fractions of their price, the dice fixed where it matters
r = await K(`(()=>{ const d=CAREER.data, out={}, rnd=Math.random;
  const pick=()=>{ for(const c of mgAiClubs(d)){ if(c.players.length<14||Math.abs(c.tier-d.tier)>0) continue; const p=c.players.find(x=>x.role!=='GK'&&!mgWontCome(d,x)&&!(d.bids||[]).some(b=>b.pid===x.id)&&mgAsk(d,x,c)>=500); if(p) return {p,c}; } };   /* (a man with a price: one asking next to nothing rounds a 90% bid up to it) */
  const go=(k,fee,dice)=>{ const {p,c}=pick(), ask=mgAsk(d,p,c); Math.random=()=>dice; const res=mgBid(d,p.id,mgRound(ask*fee)); Math.random=rnd; return {p,c,ask,res,B:mgBidOf(d,p.id)}; };
  let t=go('low',0.7,0.5); out.low={res:t.res, B:!!t.B};
  t=go('high',1.3,0.99); out.high={res:t.res, st:t.B&&t.B.st};
  t=go('near',0.9,0.99); out.near={res:t.res, st:t.B&&t.B.st};
  // Monday, nobody else in (the dice high): 90% of it, and they want a little more than you bid
  Math.random=()=>0.99; d.weeks=(d.weeks||0)+1; mgBidReplies(d); Math.random=rnd;
  out.nearMon={st:t.B.st, ask:t.B.ask, fee:t.B.fee, price:t.ask};
  // meet it: his
  out.meet=mgBid(d,t.p.id,t.B.ask); out.meetSt=mgBidOf(d,t.p.id).st;
  // and sign him: at the wage a man as good as he is earns, for the agreed fee
  const b0=d.budget, n0=d.roster.length, fee=mgBidOf(d,t.p.id).fee, err=mgSignDeal(d,t.p.id,fee,2), him=d.roster.find(x=>x.id===t.p.id);
  out.sign={err, mine:!!him, wage:him&&him.wage, demand:him&&mgDemand(d,him,true), paid:b0-d.budget, fee, n:d.roster.length-n0, left:!!mgBidOf(d,t.p.id)};
  // ANOTHER CLUB IN: 90% of it on Monday, a rival bidding more (the dice low) -- they want more; left a week, he goes there
  // (90%, not 95%: at an ask of about $3,000 95% and the rival's 98% round to the same $2,900, and yours is as good as his)
  t=go('rival',0.9,0.99); Math.random=()=>0.01; d.weeks++; mgBidReplies(d); Math.random=rnd;
  out.rival={st:t.B.st, ask:t.B.ask, rf:t.B.rf, rivalClub:t.B.rival, fee:t.B.fee};
  d.weeks++; mgBidReplies(d); const where=mgFind(d,t.p.id);
  out.rivalAfter={gone:!mgBidOf(d,t.p.id), club:where&&where.club&&where.club.id, from:t.c.id};
  // THE WINDOW SHUTS on a bid
  t=go('shut',0.9,0.99); const ph=d.phase; d.phase='league'; d.md=MG_HALF+1; mgBidReplies(d); out.shut=!mgBidOf(d,t.p.id); d.phase=ph; d.md=0;
  return out; })()`);
info('bids: ' + JSON.stringify(r));
ok(!r.low.res.ok && !r.low.res.wait && /turn it down: it’d take around/.test(r.low.res.msg) && !r.low.B, 'well under their price (70%): no, at once, and what it would take ("' + r.low.res.msg + '")');
ok(r.high.res.ok && r.high.st === 'yes', 'a quarter over and more (130%): they take it there and then');
ok(r.near.res.wait && r.near.st === 'wait', 'near it (90%): they make you wait -- an answer on Monday');
ok(r.nearMon.st === 'more' && r.nearMon.ask > r.nearMon.fee, 'Monday, nobody else in: they want more than you bid -- ' + r.nearMon.ask + ' for your ' + r.nearMon.fee + ' (their price ' + r.nearMon.price + ')');
ok(r.meet.ok && r.meetSt === 'yes', 'meet it, and he\'s yours to sign');
ok(!r.sign.err && r.sign.mine && r.sign.wage === r.sign.demand && r.sign.paid === r.sign.fee && r.sign.n === 1 && !r.sign.left,
  'signed: the fee paid (' + r.sign.paid + '), his wage what a man as good as he is earns (' + r.sign.wage + '), the bid done with');
ok(r.rival.st === 'more' && r.rival.rivalClub && r.rival.ask > r.rival.rf && r.rival.ask <= r.rival.rf * 1.1 + 50 && r.rival.rf > r.rival.fee, 'another club in for him, bidding more (' + r.rival.rf + ' to your ' + r.rival.fee + '): match ' + r.rival.ask + ' this week');
ok(r.rivalAfter.gone && r.rivalAfter.club === r.rival.rivalClub && r.rivalAfter.club !== r.rivalAfter.from, 'left a week: he joins the other club');
ok(r.shut, 'the window shuts: the bid is off');

// --- ON HIS CARD: bid near their price, and it waits; the Bids tab lists your bids (v108; it was the Offers tab) -----------
// (v353: layout A -- BUY a list, the man tapped in short on the right; MAKE A BID turns his card to its deal side)
r = await K(`(()=>{ const d=CAREER.data; for(const c of mgAiClubs(d)){ if(c.tier!==d.tier||c.players.length<14) continue; const p=c.players.find(x=>x.role!=='GK'&&!mgWontCome(d,x)&&!mgBidOf(d,x.id)); if(p) return {id:p.id, name:p.name}; } })()`);
await page.click('#chCampus [data-bldg="market"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
await page.click(`#bpBody .laRow[data-pid="${r.id}"]`); await page.waitForTimeout(60);
const short = await page.textContent('#bpBody .laCard');
await page.click('#bpBody .laCard [data-mside="deal"]'); await page.waitForTimeout(60);
await K(`(()=>{ const d=CAREER.data, f=mgFind(d,${r.id}); MGUI.bid={pid:${r.id},fee:mgRound(mgAsk(d,f.p,f.club)*0.9)}; mgRerender(); return 1; })()`); await page.waitForTimeout(60);
const before = await page.innerText('#bpBody .mgCard');
await K(`(()=>{ window.__rnd=Math.random; Math.random=()=>0.99; return 1; })()`);
await page.click('#bpBody [data-mg="bid"]'); await page.waitForTimeout(60);
await K(`(()=>{ Math.random=window.__rnd; return 1; })()`);
const after = await page.innerText('#bpBody .mgCard');
await page.click('#bldgPanel .bpTab:text-is("Bids")'); await page.waitForTimeout(80);
const offers = await page.innerText('#bpBody'), hisRow = await page.innerText(`#bpBody .laRow[data-pid="${r.id}"]`).catch(() => '');
await page.click(`#bpBody .laRow[data-pid="${r.id}"]`); await page.waitForTimeout(60);
const bidCard = await page.innerText('#bpBody .laCard');
const bar = await K(`(()=>{ const d=CAREER.data, b=document.getElementById('chBudget'); return { up:document.getElementById('careerHub').classList.contains('barUp'), shown:!!b&&b.getBoundingClientRect().height>0, txt:b&&b.textContent, want:money(d.budget) }; })()`);
ok(short.includes(r.name) && /ASKING/.test(short) && /MAKE A BID/.test(short) && /ASKING/.test(before) && /YOUR BID/.test(after) && /answer Monday/.test(after)
   && /CURRENT/.test(offers) && offers.includes(r.name) && /THINKING/.test(hisRow) && /YOUR BID/.test(bidCard) && /NEW BID/.test(bidCard) && /WITHDRAW/.test(bidCard) && bar.up && bar.shown && bar.txt === bar.want,
  'on his card: ASKING and MAKE A BID; on its deal side your bid in -- "answer Monday"; BIDS lists it (CURRENT, THINKING), his card there NEW BID and WITHDRAW (v361); the budget on the bar over the page (' + bar.txt + ')');
// Monday's answer, a counter: THEY WANT on his card -- MEET it, SIGN HIM: AGREED on his deal side, and he's yours
await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
const meetTxt = await K(`(()=>{ const d=CAREER.data, B=mgBidOf(d,${r.id}); B.st='more'; B.ask=mgRound(B.fee*1.15); B.rival=null; mgRerender(); return 'MEET '+kPrice(B.ask); })()`); await page.waitForTimeout(60);
await page.click(`#bpBody .laRow[data-pid="${r.id}"]`); await page.waitForTimeout(60);
const counter = await page.innerText('#bpBody .laCard');
await page.click('#bpBody .laCard [data-mg="meet"]'); await page.waitForTimeout(60);
const agreed0 = await page.innerText('#bpBody .laCard');
await page.click('#bpBody .laCard [data-mside="deal"]'); await page.waitForTimeout(60);
const agreed = await page.innerText('#bpBody .mgCard');
await page.click('#bpBody [data-mg="sign"]'); await page.waitForTimeout(80);
const signedUI = await K(`(()=>{ const d=CAREER.data; return { mine:d.roster.some(p=>p.id===${r.id}), bid:!!mgBidOf(d,${r.id}) }; })()`);
ok(/THEY WANT/.test(counter) && counter.includes(meetTxt) && /NEW BID/.test(counter) && /WALK AWAY/.test(counter) && /SIGN HIM/.test(agreed0) && /AGREED/.test(agreed) && signedUI.mine && !signedUI.bid,
  'a counter on his card (THEY WANT, ' + meetTxt + ', NEW BID, WALK AWAY); MEET it: SIGN HIM, AGREED on his deal side; SIGN HIM: he\'s yours');
// another counter: on the Bids tab, his row tapped, his card there; WALK AWAY drops it
const r2 = await K(`(()=>{ const d=CAREER.data; for(const c of mgAiClubs(d)){ if(c.tier!==d.tier||c.players.length<14) continue; const p=c.players.find(x=>x.role!=='GK'&&!mgWontCome(d,x)&&!mgBidOf(d,x.id)); if(p){
  mgBidSet(d,{p,club:c},mgRound(mgAsk(d,p,c)*0.9),'more',{ask:mgAsk(d,p,c),rival:null}); MGUI.sel=null; return {id:p.id, name:p.name}; } } })()`);
await page.evaluate(() => { const b = document.querySelector('#signModal.on [data-sg="done"]'); if(b) b.click(); });   // (the man just signed: DONE)
await page.click('#bldgPanel .bpTab:text-is("Bids")'); await page.waitForTimeout(80);
await page.click(`#bpBody .laRow[data-pid="${r2.id}"]`); await page.waitForTimeout(80);
const viaBids = { tab: await page.textContent('#bldgPanel .bpTab.on').catch(() => ''), card: await page.innerText('#bpBody .laCard') };
await page.click('#bpBody .laCard [data-mg="walk"]'); await page.waitForTimeout(60);
const walked = await K(`!!mgBidOf(CAREER.data,${r2.id})`);
ok(viaBids.tab === 'Bids' && viaBids.card.includes(r2.name) && /ASKING/.test(viaBids.card) && /ACCEPT \$/.test(viaBids.card) && /COUNTER/.test(viaBids.card) && /DECLINE/.test(viaBids.card) && !walked,
  'from the Bids tab, his row: his card on BIDS itself (ASKING, ACCEPT $, COUNTER, DECLINE); DECLINE drops the bid');
// HAGGLING (v116): their figure isn't take it or leave it -- a counter between yours and theirs, answered there and then
const hg = await K(`(()=>{ const d=CAREER.data, out={}; d.budget=5e6;
  const set=()=>{ for(const c of mgAiClubs(d)){ if(c.tier!==d.tier||c.players.length<14) continue; const p=c.players.find(x=>x.role!=='GK'&&!mgWontCome(d,x)&&!mgBidOf(d,x.id)&&!x.loan);
    if(p){ mgBidSet(d,{p,club:c},40000,'more',{ask:50000,rival:null}); return mgBidOf(d,p.id); } } };   // (round figures, for the test)
  let B=set(); const pid=B.pid, a0=B.ask, f0=B.fee; out.a0=a0; out.f0=f0;
  out.same=mgCounter(d,pid,f0); out.sameSt=mgBidOf(d,pid).st;                                  // no more than you bid before: nothing moves
  B.lo=43000;                                                                                     // (what they'd settle for, set for the test)
  const c1=41200; out.r1=mgCounter(d,pid,c1); B=mgBidOf(d,pid); out.a1=B.ask; out.c1=c1; out.st1=B.st;
  out.r2=mgCounter(d,pid,41800); B=mgBidOf(d,pid); out.a2=B.ask;
  out.r3=mgCounter(d,pid,42400); B=mgBidOf(d,pid); out.a3=B.ask; out.firm=!!B.firm;
  out.r4=mgCounter(d,pid,B.ask-mgRound(B.ask*0.01)); out.st4=mgBidOf(d,pid).st;                // their last word: no more of it
  out.lastLo=out.a3>=B.lo;
  let C=set(); C.lo=46000; out.ok=mgCounter(d,C.pid,C.lo); out.okSt=mgBidOf(d,C.pid).st; out.okFee=mgBidOf(d,C.pid).fee; out.lo=C.lo;   // at what they'd settle for: a deal
  let R=set(); R.rival=mgAiClubs(d)[1].id; R.rf=47600; out.rv=mgCounter(d,R.pid,46000); out.rvLo=R.lo; out.rf=R.rf; out.rvSt=mgBidOf(d,R.pid).st;   // another club in: never under its fee
  for(const x of [pid,C.pid,R.pid]) d.bids=d.bids.filter(b=>b.pid!==x);
  return JSON.parse(JSON.stringify(out)); })()`);
info('haggling: ' + JSON.stringify(hg));
ok(hg.same.more && /no more than you bid/.test(hg.same.msg) && hg.sameSt === 'more', 'a counter no higher than your bid: nothing moves ("' + hg.same.msg + '")');
ok(hg.r1.more && hg.st1 === 'more' && hg.a1 < hg.a0 && hg.a1 > hg.c1 && hg.a2 < hg.a1 && hg.a3 <= hg.a2 && hg.firm && hg.lastLo,
  'a counter between: they come down part of the way (' + hg.a0 + ' > ' + hg.a1 + ' > ' + hg.a2 + ' > ' + hg.a3 + '), never under what they\'d settle for; the third is their last word');
ok(/won’t move/.test(hg.r4.msg) && hg.st4 === 'more', '...after it, they won\'t move ("' + hg.r4.msg + '")');
ok(hg.ok.ok && hg.okSt === 'yes' && hg.okFee === hg.lo, 'a counter at what they\'d settle for: they accept (' + hg.okFee + ')');
ok(hg.rv.more && hg.rvLo >= hg.rf && hg.rvSt === 'more', 'another club in for him: never under its fee (' + hg.rf + ': they\'d settle for ' + hg.rvLo + ')');
// ...and on his card: COUNTER, its fee between theirs and yours, + and −, answered there and then (v353: NEW BID on his
// card in short turns it to its deal side)
const r3 = await K(`(()=>{ const d=CAREER.data; for(const c of mgAiClubs(d)){ if(c.tier!==d.tier||c.players.length<14) continue; const p=c.players.find(x=>x.role!=='GK'&&!mgWontCome(d,x)&&!mgBidOf(d,x.id)&&!x.loan&&!ntLeft(d,c.id,x.id)); if(p){
  mgBidSet(d,{p,club:c},40000,'more',{ask:50000,rival:null}); const B=mgBidOf(d,p.id); B.lo=49500; MGUI.bid=null; mgRerender(); return {id:p.id, ask:B.ask, fee:B.fee}; } } })()`);
await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
await page.click(`#bpBody .laRow[data-pid="${r3.id}"]`); await page.waitForTimeout(60);
const newBid = await page.innerText('#bpBody .laCard');
await page.click('#bpBody .laCard [data-mside="deal"]'); await page.waitForTimeout(60);
const cardH = await page.innerText('#bpBody .mgCard'); await page.click('#bpBody .mgStep [data-mg="bidstep"][data-dir="1"]'); await page.waitForTimeout(50);
const stepped = await K(`MGUI.bid&&MGUI.bid.fee`); await page.click('#bpBody [data-mg="counter"]'); await page.waitForTimeout(80);
const cardH2 = { msg: await page.textContent('#bpMsg').catch(() => ''), B: await K(`(()=>{ const B=mgBidOf(CAREER.data,${r3.id}); return B&&{ask:B.ask, fee:B.fee, st:B.st}; })()`) };
info('haggling on his card: ' + JSON.stringify({ r3, stepped, cardH2 }));
ok(/NEW BID/.test(newBid) && /THEY WANT/.test(cardH) && /COUNTER/.test(cardH) && cardH.includes('$45,000') && stepped === 46300 && stepped <= r3.ask
   && cardH2.B && cardH2.B.st === 'more' && cardH2.B.ask < r3.ask && cardH2.B.fee === stepped && /come down/.test(cardH2.msg),
  'on his card: NEW BID, then THEY WANT, and COUNTER with a fee between (' + stepped + ' after a +): they come down there and then ("' + cardH2.msg + '")');
await K(`(()=>{ const d=CAREER.data; d.bids=d.bids.filter(b=>b.pid!==${r3.id}); MGUI.sel=null; return 1; })()`);
// BUY'S FILTERS (v116; v353: layout A; v360: the columns' heads sort it; v403: POSITION, a drop-down with each position and
// how many, then that position's playstyles in another; the divisions and the Champions Cup one at a time, a button either
// side; FREE AGENTS a page of its own); a tap on a column's head sorts by it, again the other way. (v116-v352: a man's own POSITION, DM or STK, and TYPE, his
// archetype, in chips: layout A has neither; v353-v359: SORT's menu -- rating, potential, the price either way, age either way)
await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
await K(`(()=>{ const d=CAREER.data; d.budget=20000; Object.assign(MGUI,{laPo:'ALL',laSty:'ALL',soBuy:null,drop:null,sel:null}); mgRerender(); return 1; })()`); await page.waitForTimeout(60);
const rows = () => page.evaluate(() => [...document.querySelectorAll('#bpBody .mgPaneL .laRow')].map(r => ({ id: +r.dataset.pid, pos: r.querySelector('.laPos').textContent, amt: r.querySelector('.laAmt').textContent, ovr: r.querySelector('.laNum b').textContent, pt: (r.querySelector('.laPot') || {}).textContent || '', sty: (r.querySelector('.laSty') || {}).textContent || '' })));
// (each row's man as the game has him: his line, his name, his style, the price or wage the list sorts on and shows, his potential as the list sorts it)
const facts = L => K(`(()=>{ const d=CAREER.data; return ${JSON.stringify(L.map(x => x.id))}.map(id=>{ const f=mgFind(d,id), pr=f.club?mgAsk(d,f.p,f.club):mgFreeAskSeen(d,f.p).wage; return { po:natPos(f.p), name:f.p.name, style:f.p.style, pr, shown:kPrice(pr), pot:laPot(d,f.p,f.club?{club:f.club}:{free:true})[2] }; }); })()`);
const listed = async () => { const L = await rows(); return { L, F: await facts(L) }; };
const pick = async (k, v) => { await page.click(`#bpBody [data-mg="mdrop"][data-k="${k}"]`); await page.waitForTimeout(60); const opts = await page.$$eval('#bpBody .laDdP [data-mg="filt"]', ns => ns.map(n => n.textContent.trim()));
  const vals = await page.$$eval(`#bpBody .laDdP [data-mg="filt"][data-k="${k}"]`, ns => ns.map(n => n.dataset.v)); const v1 = typeof v === 'function' ? v(vals) : v;
  await page.click(`#bpBody .laDdP [data-mg="filt"][data-k="${k}"][data-v="${v1}"]`); await page.waitForTimeout(80); return { opts, v: v1 }; };
const heads = () => page.$$eval('#bpBody .laCols .laHead', ns => ns.map(n => n.textContent + (n.classList.contains('on') ? '*' : '')));
const head = async k => { await page.click(`#bpBody .laCols [data-mg="lasort"][data-k="${k}"]`); await page.waitForTimeout(80); return heads(); };
const chips = () => page.$$eval('#bpBody .laTop .laChip', ns => ns.map(n => n.textContent + (n.classList.contains('on') ? '*' : '')));
const step = async i => { await page.click(`#bpBody .laStep .laStB >> nth=${i}`); await page.waitForTimeout(80); return page.evaluate(() => ({ n: document.querySelector('#bpBody .laStep > b').textContent, off: [...document.querySelectorAll('#bpBody .laStB')].map(b => b.disabled) })); };
const all0 = await rows(), chips0 = await chips(), heads0 = await heads();
const pMid = await pick('laPo', 'CM'), mid = await listed(), chipsMid = await chips();
await pick('laPo', 'GK'); const gk = await listed();
await pick('laPo', 'ALL'); const allAgain = await rows();
const div0 = await K('CAREER.data.tier'), ladder = []; for(let i = 0; i < 4; i++) ladder.push(await step(1));
const cl = await listed(), clN = await K(`(()=>{ const d=CAREER.data, I=mkCLIds(d); return { n:I.reduce((a,id)=>a+d.world.clubs[id].players.length,0), abroad:I.filter(id=>d.world.clubs[id].euro).length, mine:mkInCL(d) }; })()`);
const clMan = await K(`(()=>{ const d=CAREER.data, B=d.budget, c=mkCLIds(d).map(i=>d.world.clubs[i]).find(c=>c.euro), p=c.players.find(p=>!mgWontCome(d,p))||Object.assign(c.players[0],{}); d.budget=1e9; const ask=mgAsk(d,p,c); d.budget=B; return { club:c.name, ask, shown:mkDivFor(d,c) }; })()`);
for(let i = 0; i < 4; i++) await step(0);
const hDear = await head('pr'); const dear = await listed();
const hCheap = await head('pr'); const cheap = await listed();
const hName = await head('name'); const az = (await listed()).F.map(f => f.name);
await K(`(()=>{ const d=CAREER.data, L=mgAiClubs(d).filter(c=>c.tier===(MGUI.tier||d.tier)).flatMap(c=>c.players); for(const p of L.slice(0,4)){ d.kn=d.kn||{}; d.kn[p.id]=2; } return 1; })()`);
await head('pot'); const pot = await rows(), potKnown = (await facts(pot)).map(f => f.pot);
await pick('laPo', 'CB'); const cbs = await rows(); const sty = await pick('laSty', vs => vs.find(v => v !== 'ALL')); const styL = await listed(), styDrop = await page.textContent('#bpBody [data-mg="mdrop"][data-k="laSty"]');
await pick('laPo', 'ALL'); const noSty = !(await page.$('#bpBody [data-mg="mdrop"][data-k="laSty"]')); const hBack = await head('r'); const back = await rows();
const asc = a => a.every((v, i) => !i || a[i - 1] <= v), desc = a => a.every((v, i) => !i || a[i - 1] >= v);
info('BUY\'s filters: ' + JSON.stringify({ all: all0.length, mid: mid.L.length, gk: gk.L.length, chips0, chipsMid, heads0, hDear, cheap: cheap.F.slice(0, 4).map(f => f.pr), dear: dear.F.slice(0, 4).map(f => f.pr), az: az.slice(0, 4), pot: pot.slice(0, 5).map(r => r.ovr + ' ' + r.pt), sty: sty.opts.slice(0, 3), styN: styL.L.length }));
ok(String(chips0) === 'POSITION▾,◀,▶' && pMid.opts.length === 10 && /^All positions/.test(pMid.opts[0]) && pMid.opts[5] === 'CMCentral mid' + mid.L.length && mid.L.length > 0 && mid.L.length < all0.length && mid.F.every(f => f.po === 'CM') && String(chipsMid) === 'CM▾*,ALL STYLES▾,◀,▶'
   && gk.L.length > 0 && gk.F.every(f => f.po === 'GK') && allAgain.length === all0.length,
  'POSITION (v403): the nine, each with how many; Central mid, and only them (' + mid.L.length + ' of ' + all0.length + '), their styles beside it; Goalkeeper, only keepers (' + gk.L.length + '); All positions, everyone again');
ok(div0 === 1 && ladder.map(x => x.n).join() === 'DIVISION 1,NATIONAL DIVISION,PREMIER DIVISION,CHAMPIONS CUP' && ladder[3].off.join() === 'false,true' && !clN.mine && clN.abroad >= 12 && cl.L.length === clN.n && clMan.ask > 0 && clMan.shown === 'cl',
  'the divisions, a button either side (v403): from Division 2 up to the Champions Cup, in it or not, all its clubs\' men to buy (' + cl.L.length + ' at ' + clN.abroad + ' clubs abroad and the ones from here; ' + clMan.club + ' ask ' + clMan.ask + ')');
ok(String(heads0) === 'POS,PLAYER,SKILL,STYLE,RATING ▼*,POTENTIAL,PRICE' && String(hDear) === 'POS,PLAYER,SKILL,STYLE,RATING,POTENTIAL,PRICE ▼*' && /PRICE ▲\*/.test(String(hCheap)) && /PLAYER ▲\*/.test(String(hName))
   && desc(dear.F.map(f => f.pr)) && asc(cheap.F.map(f => f.pr)) && cheap.F.every((f, i) => f.shown === cheap.L[i].amt) && cheap.L.length === all0.length
   && az.every((n, i) => !i || az[i - 1].localeCompare(n) <= 0) && /RATING ▼\*/.test(String(hBack)) && back.length === all0.length,
  'the heads sort it (v360): RATING ▼ to start; PRICE dearest first, again cheapest (the PRICE column what they ask); PLAYER A to Z; RATING again (' + hDear + ')');
ok(sty.opts[0] === 'All styles' + cbs.length && sty.opts.length > 2 && sty.opts.every(o => /\d+$/.test(o)) && styL.L.length > 0 && styL.L.length < cbs.length && styL.F.every(f => f.style === sty.v && f.po === 'CB')
   && styL.L.every(r => r.sty && r.sty === styL.L[0].sty) && sty.opts.some(o => o.toUpperCase() === styDrop.replace('▾', '') + styL.L.length) && noSty,
  'a position\'s playstyles (v403; every style there is since v360): only its own, each with how many; one picked, only men of that style (' + styDrop + ', ' + styL.L.length + ' of ' + cbs.length + ' centre-backs)');
// ...and FREE AGENTS has them too (v117), its column the wage he'd ask (v403: a page of its own, after SELL; a chip of BUY's since v353)
await page.click('#bldgPanel .bpTab:text-is("Free agents")'); await page.waitForTimeout(80); await pick('laPo', 'ALL');
const faChips = await chips(), faTier = !!(await page.$('#bpBody .laStep')), tabsN = await page.$$eval('#bldgPanel .bpTab', ns => ns.map(n => n.textContent.replace(/\d+$/, '').trim()));
const faHeads = await head('pr'); const fa3 = await listed(); await head('pr'); const fa4 = (await listed()).F.map(f => f.pr);
const f5 = await pick('laPo', 'CB'); const fa5 = await listed(); await pick('laPo', 'ALL'); await head('r');
const faAll = await K('CAREER.data.world.free.length'), faFoot = await page.textContent('#bpBody .laFoot').catch(() => '');
info('free agents, sorted: ' + JSON.stringify({ n: faAll, chips: faChips, heads: faHeads, wageDown: fa3.F.slice(0, 3).map(f => f.pr), wageUp: fa4.slice(0, 3), def: fa5.L.length, foot: faFoot }));
ok(String(tabsN) === 'Buy,Bids,Sell,Free agents' && String(faChips) === 'POSITION▾' && !faTier && /WAGE ▼\*/.test(String(faHeads)) && fa3.L.length === faAll
   && desc(fa3.F.map(f => f.pr)) && fa3.F.every((f, i) => f.shown === fa3.L[i].amt) && asc(fa4) && fa5.L.length > 0 && fa5.L.length < faAll && fa5.F.every(f => f.po === 'CB') && faFoot === faAll + ' FREE AGENTS',
   'FREE AGENTS, a page after SELL (v403): POSITION and the heads too, no division -- the wage he asks either way (in its WAGE column), Centre-back only centre-backs (' + fa5.L.length + ' of ' + faAll + '); its foot, ' + faFoot);
await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
ok(potKnown.slice(0, 4).every(v => v > 0) && desc(potKnown.filter(v => v > 0)) && potKnown.slice(4).every(v => v < 0) && /^\d+(–\d+)?$/.test(pot[0].pt) && pot.slice(-1)[0].pt === '?',
  'POTENTIAL\'s head: the men your scouts know, best first (' + pot[0].pt + '; v171-v352 a POT column, v353-v359 under the rating); the rest after, a ? for theirs');
// the Bids tab's history (v108; v353: THIS SEASON, a chip of BIDS; v360: PAST): the one you signed, and the one you walked away from -- and the season's count
await page.click('#bldgPanel .bpTab:text-is("Bids")'); await page.waitForTimeout(80);
await page.click('#bpBody .laTop .laChip[data-k="laBids"][data-v="season"]'); await page.waitForTimeout(80);
const hist = await K(`(()=>{ const d=CAREER.data, L=d.bidLog||[], R=[...document.querySelectorAll('#bpBody .laRow')].map(e=>e.textContent), row=n=>R.find(t=>t.includes(n))||'';
  return { log:L.slice(0,4).map(e=>e.name+':'+e.out), n:L.filter(e=>e.season===(d.season||1)).length, rows:R.length, chip:document.querySelector('#bpBody .laChip[data-k="laBids"][data-v="season"]').textContent,
    txt:document.getElementById('bpBody').textContent, signed:row(${JSON.stringify(r.name)}), walked:row(${JSON.stringify(r2.name)}) }; })()`);
info('the bids log: ' + JSON.stringify(hist.log) + ' -- ' + hist.chip);
ok(hist.log.includes(r.name + ':signed') && hist.log.includes(r2.name + ':walked') && /ANSWER/.test(hist.txt) && /SIGNED/.test(hist.signed) && /YOU WALKED AWAY/.test(hist.walked) && hist.chip === 'PAST ' + hist.n && hist.rows === hist.n,
  'the Bids tab keeps how each one went (PAST): ' + r.name + ' SIGNED, ' + r2.name + ' YOU WALKED AWAY; the season\'s bids counted on its chip (' + hist.chip + ')');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(60);

// --- A MAN WHO'S COME ON asks for a new deal -------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, out={}, R=d.roster.filter(p=>p.role!=='GK'&&p.age>=23), p=R[0], q=R[1];   /* (v109: the young don't ask in their first season with you) */
  for(const x of [p,q]){ x.until=d.season+2; x.ovr+=8; delete x.wantsOut; x.mor=6.5; }
  d.news=[]; mgContractAsks(d); out.asked=!!p.cAsk&&!!q.cAsk; out.news=d.news.map(n=>n.t).filter(t=>/a new deal: /.test(t)&&(t.startsWith(p.name+' ')||t.startsWith(q.name+' '))).length;   /* (theirs: another of the squad may have come on enough to ask too) */
  out.want=p.cAsk&&p.cAsk.wage; out.wage=p.wage;
  // not now (p): a point off, and no asking again for eight weeks -- checked as the weeks go by below
  const m1=p.mor; out.no=mgContractNo(d,p.id); out.noMor=[m1,p.mor]; const no0=d.weeks||0;
  // three weeks unanswered (q): it costs him a point
  const m0=q.mor; d.weeks=(d.weeks||0)+3; mgContractAsks(d); out.waited=[m0,q.mor]; out.again3=!!p.cAsk;
  // ...and three more: a point again, and he stops asking (till eight weeks on)
  const qa={mor:q.mor}; d.weeks+=3; mgContractAsks(d); out.gaveUp={mor:[qa.mor,q.mor], asking:!!q.cAsk, back:q.cNot-d.weeks};
  d.weeks=no0+9; mgContractAsks(d); out.again9=!!p.cAsk;
  delete q.cNot; mgContractAsks(d);   // (q asking again, for the GIVE IT HIM below)
  // give it him: his new wage, his deal no shorter
  const u0=q.until, err=mgRenew(d,d.roster.indexOf(q),1); out.give={err, wage:q.wage, want:mgRenewWage(d,q), until:q.until, u0, asked:!!q.cAsk};
  return out; })()`);
info('new deals: ' + JSON.stringify(r));
ok(r.asked && r.news === 2 && r.want >= r.wage * 1.3, 'two men who\'ve come on a lot (8 points), with two seasons left: each asks for a new deal (' + r.want + ' a week, on ' + r.wage + ')');
ok(r.waited[1] === r.waited[0] - 1, 'left waiting three weeks: a point off his mood (' + r.waited.join(' -> ') + ')');
ok(r.gaveUp.mor[1] === r.gaveUp.mor[0] - 1 && !r.gaveUp.asking && r.gaveUp.back === 8, 'three more: another point, and he stops asking -- till eight weeks on (' + r.gaveUp.mor.join(' -> ') + ')');
ok(!r.no && r.noMor[1] === r.noMor[0] - 1 && !r.again3 && r.again9, 'NOT NOW: a point off, and he asks again eight weeks on (not at three)');
ok(!r.give.err && r.give.wage === r.give.want && r.give.until === r.give.u0 && !r.give.asked, 'GIVE IT HIM: his new wage (' + r.give.wage + '), his deal no shorter, the ask settled');

// --- WHO ASKS, WHEN, AND FOR WHAT (v109): the young are modest, a man in his prime knows his worth, a fine season more so;
// the hometown hero never asks ---------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, base=d.roster.find(p=>p.role!=='GK'&&!p.loan&&!p.hometown&&!hasTrait(p,d,'loyal')), keep=JSON.parse(JSON.stringify(base)), out={};
  const at=(age,form,over)=>{ Object.assign(base,{age, ovr:70, rn:10, rs:62, goals:form?19:0, as:0, cs:0, hist:[], evs:[], until:d.season+2, since:d.season-1, loan:null});   /* (rated 70: worth hundreds a week, so the steps show through the rounding) */ delete base.cAsk; delete base.cNot; delete base.wantsOut;
    const mkt=mgMarketWage(d,base); base.wage=Math.round(mkt/over); const top0=d.news[0]; mgContractAsks(d); const P=cPush(d,base), fresh=[];
    for(const x of d.news){ if(x===top0) break; fresh.push(x); }   /* (what's new -- the news is kept to 90 -- and his: another may have asked too) */
    const his=fresh.find(x=>x.t.startsWith(base.name+' '));
    return { at:+P.at.toFixed(2), ask:+P.ask.toFixed(2), asked:!!base.cAsk, want:base.cAsk?base.cAsk.wage:null, mkt, said:his?his.t:'' }; };
  out.y20=at(20,false,1.5); out.y22=at(22,false,1.5); out.a23=at(23,false,1.5); out.p27=at(27,false,1.5); out.p27f=at(27,true,1.5); out.v32=at(32,false,1.5);
  out.p27lo=at(27,false,1.25); out.a23lo=at(23,false,1.25); out.p27flo=at(27,true,1.1);
  for(const k of Object.keys(keep)) base[k]=keep[k]; for(const k of ['cAsk','cNot']) if(!(k in keep)) delete base[k]; return out; })()`);
info('who asks (what he\'d get 50% over his wage, then 25%, then 10%): ' + JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [v.at, v.ask, v.asked, v.want, v.mkt]]))));
const near = (a, b) => Math.abs(a - b) <= (b >= 1e5 ? 1e4 : b >= 1e4 ? 1e3 : b >= 1e3 ? 100 : 10) / 2 + 1;   // (wages are rounded: to $10 under $1,000, $100 under $10,000...)
ok(!r.y20.asked && r.y22.asked && near(r.y22.want, r.y22.mkt * 0.94) && r.a23.asked && near(r.a23.want, r.a23.mkt) && /would like a new deal/.test(r.y22.said),
  'the young are modest: worth half as much again as his wage, a man of 20 doesn\'t ask yet; at 22 he does -- for 6% under what he\'d get ($' + r.y22.want + ' of $' + r.y22.mkt + ')');
ok(r.p27.asked && near(r.p27.want, r.p27.mkt * 1.05) && r.p27lo.asked && !r.a23lo.asked && /knows what he.s worth/.test(r.p27.said),
  'in his prime he knows his worth: he asks sooner (a quarter over his wage at 27, not at 23) and for 5% more than it ($' + r.p27.want + ' of $' + r.p27.mkt + ')');
ok(r.p27f.asked && near(r.p27f.want, r.p27f.mkt * 1.2) && r.p27flo.asked && /fine season/.test(r.p27f.said) && r.v32.asked && near(r.v32.want, r.v32.mkt),
  'after a fine season (19 goals) sooner still -- a tenth over his wage is enough -- and for a fifth more ($' + r.p27f.want + '); a man of 32 as before ($' + r.v32.want + ')');
// the wonderkid: signs for half his wage -- worth twice that the day he signs -- and waits his first season out
r = await K(`(()=>{ const d=CAREER.data, S=d.story; S.kid=1; S.kidAsk={name:'Tobi Wonder', ovr:64, pot:88}; const err=mgSignKid(d,'CM'), k=d.roster.find(p=>p.id===S.kidId);
  delete k.cAsk; delete k.cNot; mgContractAsks(d); const first=!!k.cAsk, mkt=mgMarketWage(d,k), wage=k.wage;
  k.since=d.season-1; mgContractAsks(d); const next=k.cAsk?k.cAsk.wage:null, said=(d.news.find(x=>x.t.startsWith(k.name+' ')&&/a new deal/.test(x.t))||{t:''}).t;
  return { err, first, next, mkt, wage, said }; })()`);
ok(!r.err && !r.first && r.mkt >= r.wage * 1.6 && r.next && r.next < r.mkt && r.next >= r.wage && /would like a new deal/.test(r.said),
  'the wonderkid signs for half his wage (on $' + r.wage + ', worth $' + r.mkt + ') and doesn\'t ask in his first season; in his second he would like a new deal, for less than he could get ($' + r.next + ')');
// last season's: early in a new one it still counts, and fades as the games go by
r = await K(`(()=>{ const d=CAREER.data, base=d.roster.find(p=>p.role!=='GK'&&!p.loan&&!p.hometown), keep=JSON.parse(JSON.stringify(base));
  Object.assign(base,{age:27, rn:0, rs:0, goals:0, as:0, cs:0, evs:[], hist:[[d.season-1,'X',1,30,19,0,64,0]]}); const a=+cForm(d,base).toFixed(2);
  Object.assign(base,{rn:8, rs:52}); const b=+cForm(d,base).toFixed(2); Object.assign(base,{rn:16, rs:104}); const c=+cForm(d,base).toFixed(2);
  for(const k of Object.keys(keep)) base[k]=keep[k]; return { a, b, c }; })()`);
// what makes a fine season: against what's usual for his place -- goals for a forward, fewer for a midfielder, fewer
// still for a defender, clean sheets for a keeper or defender; a Player of the Month; not his ratings
const fine = await K(`(()=>{ const d=CAREER.data, base=d.roster.find(p=>!p.loan&&!p.hometown), keep=JSON.parse(JSON.stringify(base)), f=(role,o)=>{ Object.assign(base,{role, rn:10, rs:62, goals:0, as:0, cs:0, evs:[], hist:[]},o); return +cForm(d,base).toFixed(2); };
  const out={ att10:f('ATT',{goals:10}), att14:f('ATT',{goals:14}), att19:f('ATT',{goals:19}), mid11:f('MID',{goals:9,as:4}), def5:f('DEF',{goals:4,as:1}), def9cs:f('DEF',{cs:9}),
    gk12cs:f('GK',{cs:12}), gk20g:f('GK',{goals:20}), rated:f('MID',{rn:10, rs:80}), potm:f('MID',{evs:[[d.season,'D2 Player of the Month']]}), potmOld:f('MID',{evs:[[d.season-1,'D2 Player of the Month']]}) };
  for(const k of Object.keys(keep)) base[k]=keep[k]; return out; })()`);
info('a fine season: ' + JSON.stringify(fine));
ok(fine.att10 === 0.1 && fine.att14 === 0.5 && fine.att19 === 1 && fine.mid11 === 0.5 && fine.def5 === 0.5 && fine.def9cs === 0.5 && fine.gk12cs === 1 && fine.gk20g === 0 && fine.rated === 0 && fine.potm === 0.75 && fine.potmOld === 0,
  'a fine season is against his place in the side: a forward\'s 14 goals (10 isn\'t), a midfielder\'s 9 and 4 assists, a defender\'s 4 and 1 or 9 clean sheets, a keeper\'s clean sheets (not goals); a Player of the Month this season; not his average rating (8.0 alone counts for nothing)');
ok(r.a === 1 && r.b > 0 && r.b < r.a && r.c === 0, 'a fine season last time counts early in the next (' + r.a + '), less as this one\'s games go by (' + r.b + ' after 8), and not at all after 15 (' + r.c + ')');
// the hometown hero: comes home cheap, never asks however he plays, and renews on what he's on
r = await K(`(()=>{ const d=CAREER.data; d.story.vet=0; d.md=Math.max(d.md||0,2); mgStory(d); const v=d.roster.find(p=>p.id===d.story.vetId);
  v.until=d.season+2; v.ovr+=8; Object.assign(v,{rn:10, rs:80, goals:20, cs:12}); delete v.cAsk; delete v.cNot; mgContractAsks(d); const asked=!!v.cAsk, w0=v.wage, renew=mgRenewWage(d,v), mkt=mgMarketWage(d,v);
  const old=JSON.parse(JSON.stringify(d)), ov=old.roster.find(p=>p.id===d.story.vetId); delete ov.hometown; ov.cAsk={wage:999,wk:0}; mgMigrate(old);
  return { home:!!v.hometown, asked, w0, renew, mkt, mig:!!ov.hometown && !ov.cAsk }; })()`);
ok(r.home && !r.asked && r.renew === r.w0 && r.mkt > r.w0 * 3 && r.mig,
  'the hometown hero (on $' + r.w0 + ' a week, worth $' + r.mkt + '): eight points better and a fine season, and he never asks for a new deal; a new one keeps him on what he\'s on; a career from before has him so too');

// ...and he's never a keeper: forty homecomings, not one in goal (with a keeper one time in eight, as before v109, all forty
// would miss the goal one time in two hundred)
r = await K(`(()=>{ const d=CAREER.data, roles={}; for(let i=0;i<40;i++){ d.story.vet=0; mgStory(d); const v=d.roster.find(p=>p.id===d.story.vetId); roles[v.role]=(roles[v.role]||0)+1; mgRosterRemove(d,d.roster.indexOf(v)); } return roles; })()`);
ok(!r.GK && Object.values(r).reduce((a, b) => a + b, 0) === 40 && Object.keys(r).length >= 2, 'the hometown hero is never a keeper: forty homecomings, ' + JSON.stringify(r));

process.exitCode = rep.finish();
await browser.close();
