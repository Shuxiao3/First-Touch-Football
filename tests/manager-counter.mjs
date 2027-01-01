// FOOTBALL CLASSIC, YOUR FIGURE BACK, A NEW BID, NO TALKS (v361): a club's bid for one of yours can be countered -- they
// pay it (he's sold), come up part of the way (three times at most, the third their last word), or pull out if you ask far
// too much; a bid of yours they're still thinking about can be raised (NEW BID, more only) or withdrawn; and a deal that
// falls through -- you walk away or withdraw, they give up waiting, you turn their bid down, they pull out -- keeps that
// club from talking to you about that man for twelve weeks, either way. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ctr-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgMarketOpen(d); d.lv.scouting=3; d.budget=50e6; mgSave(d); renderHub(); return 1; })()`);
const acts = () => page.$$eval('#bpBody .laCard .laActs > button', bs => bs.map(b => b.textContent + (b.disabled ? '(off)' : '')));
const say = () => page.evaluate(() => [...document.querySelectorAll('#note, .note, #mgSay, .mgSay')].map(e => e.textContent).join(' | '));

// --- NEW BID: a bid they're thinking about, raised ---------------------------------------------------------------------------------
const b0 = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d).filter(k=>k.tier===d.tier).sort((a,b)=>b.players.length-a.players.length)[0], p=c.players.filter(x=>x.role!=='GK').sort((a,b)=>a.ovr-b.ovr)[0];
  d.kn[p.id]=3; const ask=mgAsk(d,p,c), B=mgBidSet(d,{p,club:c},mgRound(ask*0.9),'wait');
  MGUI.sel=p.id; MGUI.laBids='now'; curTab.market='Bids'; mgSide='sum'; openBuilding('market'); paintBuilding(); return { pid:p.id, club:c.id, ask, fee:B.fee }; })()`);
await page.waitForTimeout(100);
const a0 = await acts();
const low = await K(`mgBid(CAREER.data,${b0.pid},${b0.fee}).msg`);
await page.click('#bpBody .laCard .laActs > button[data-mside="deal"]'); await page.waitForTimeout(100);
const deal = await page.innerText('#bpBody');
const shown = await page.$eval('#bpBody .mgStep b, #bpBody .mgStepV, #bpBody [data-mg="bidstep"] ~ b', e => e.textContent).catch(() => '');
await page.click('#bpBody [data-mg="bid"]'); await page.waitForTimeout(100);
const b1 = await K(`(()=>{ const d=CAREER.data, L=d.bids.filter(b=>b.pid===${b0.pid}); return { n:L.length, fee:L[0]&&L[0].fee, st:L[0]&&L[0].st, side:mgSide, news:d.news.slice(-3).join(' / ') }; })()`);
info('new bid: ' + JSON.stringify({ a0, low, shown, b1 }));
ok(a0.join(',') === 'NEW BID,WITHDRAW' && /has to be more/.test(low) && /NEW BID/.test(deal) && /answer Monday/i.test(deal) && b1.n === 1 && b1.fee > b0.fee && b1.fee >= b0.ask && (b1.st === 'wait' || b1.st === 'yes'),
  'a bid they\'re thinking about: NEW BID and WITHDRAW (not a dead ANSWER MONDAY); the same figure again is turned away (' + low + '); a new bid replaces it ($' + b0.fee.toLocaleString() + ' -> $' + (b1.fee || 0).toLocaleString() + ', ' + b1.st + ')');

// --- WITHDRAW: NO TALKS ------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, B=mgBidOf(d,${b0.pid}); if(B) B.st='wait'; mgSide='sum'; paintBuilding(); return 1; })()`); await page.waitForTimeout(60);
await page.click('#bpBody .laCard .laActs > button[data-mg="walk"]'); await page.waitForTimeout(100);
const w = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(b0.club)}], f=mgFind(d,${b0.pid});
  MGUI.sel=${b0.pid}; MGUI.laPo='ALL'; MGUI.laSty='ALL'; MGUI.tier=d.tier; curTab.market='Buy'; mgSide='sum'; paintBuilding();
  const row=document.querySelector('#bpBody .laRow[data-pid="${b0.pid}"]');
  return { left:ntLeft(d,c.id,${b0.pid}), bid:mgBid(d,${b0.pid},mgAsk(d,f.p,c)*2).msg||'', loan:mgLoanWhy(d,f.p,c)||'', log:(d.bidLog[0]||{}).out, row:row?row.textContent:'', bids:d.bids.filter(b=>b.pid===${b0.pid}).length }; })()`);
await page.waitForTimeout(60);
const a1 = await acts();
const later = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(b0.club)}], f=mgFind(d,${b0.pid}); d.weeks+=11; const mid=ntLeft(d,c.id,${b0.pid}); d.weeks+=1; ntPrune(d);
  const r=mgBid(d,${b0.pid},mgRound(mgAsk(d,f.p,c)*0.9)); d.bids=d.bids.filter(b=>b.pid!==${b0.pid}); return { mid, end:ntLeft(d,c.id,${b0.pid}), kept:Object.keys(d.noTalk||{}).length, r:r.wait||r.ok?'in':r.msg }; })()`);
info('withdrawn: ' + JSON.stringify({ w, a1, later }));
ok(w.left === 12 && w.bids === 0 && w.log === 'walked' && /won’t talk to you about .* for 12 more weeks: the last deal fell through/.test(w.bid) && /won’t talk/.test(w.loan) && /NO TALKS/.test(w.row)
   && a1.length && /^NO TALKS · 12 WKS\(off\)$/.test(a1[0]),
  'a bid withdrawn: that club won\'t talk to you about him for 12 weeks -- no bid (even twice their price), no loan; his row says NO TALKS and his card\'s button is off (' + a1[0] + ')');
ok(later.mid === 1 && later.end === 0 && later.r === 'in', 'and after twelve Mondays they\'ll talk again (a week to go after eleven; a bid in after twelve)');

// --- a bid under 85% turned down: not a deal fallen through (they say what it'd take) -----------------------------------------------
const lo = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(b0.club)}], p=c.players.find(x=>x.id!==${b0.pid}&&x.role!=='GK'); const ask=mgAsk(d,p,c);
  const m=mgBid(d,p.id,mgRound(ask*0.5)).msg; return { m, left:ntLeft(d,c.id,p.id), again:(r=>r.ok||r.wait?'in':r.msg)(mgBid(d,p.id,mgRound(ask*1.3))) }; })()`);
info('lowball: ' + JSON.stringify(lo));
ok(/turn it down/.test(lo.m) && lo.left === 0 && lo.again === 'in', 'a bid under 85% turned down on the spot doesn\'t stop the talks: you can bid what it\'d take');

// --- they gave up waiting: NO TALKS -------------------------------------------------------------------------------------------------
const gu = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d).filter(k=>k.tier===d.tier&&k.id!==${JSON.stringify(b0.club)}).sort((a,b)=>b.players.length-a.players.length)[0], p=c.players.find(x=>x.role!=='GK');
  const B=mgBidSet(d,{p,club:c},mgRound(mgAsk(d,p,c)*0.9),'more',{ask:mgAsk(d,p,c),rival:null}); B.wk=(d.weeks||0)-1; mgBidReplies(d); return { gone:!mgBidOf(d,p.id), left:ntLeft(d,c.id,p.id), out:(d.bidLog[0]||{}).out }; })()`);
info('gave up: ' + JSON.stringify(gu));
ok(gu.gone && gu.out === 'gaveup' && gu.left === 12, 'they gave up waiting for you to meet their figure: no talks about him for 12 weeks');

// --- YOUR FIGURE BACK: an offer for one of yours --------------------------------------------------------------------------------------
const mk = `(top,k)=>{ const d=CAREER.data, p=d.roster.filter(x=>!mgNoSale(x)&&!x.loan&&x.id!==d.cap&&x.id!==d.vice).sort((a,b)=>b.ovr-a.ovr)[k||0], c=mgAiClubs(d).find(x=>x.tier===d.tier&&x.players.length<MG_MAX);
  c.budget=Math.max(c.budget,mgValue(d,p)*5); const fee=mgRound(mgValue(d,p)*0.9); d.offers=d.offers.filter(o=>o.pid!==p.id); d.offerSeq=(d.offerSeq||0)+1;
  const o={id:d.offerSeq,pid:p.id,club:c.id,fee,wk:d.wkN||0}; if(top) o.top=mgRoundF(fee*top); d.offers.push(o); return {o,p,c,d}; }`;
const s0 = await K(`(()=>{ const {o,p,d}=(${mk})(1.2,0); delete d.listed[p.id]; MGUI.sel=p.id; MGUI.laSell='all'; MGUI.ctr=null; curTab.market='Sell'; mgSide='sum'; paintBuilding(); return { oid:o.id, pid:p.id, fee:o.fee }; })()`);
await page.waitForTimeout(80);
const a2 = await acts();
await page.click('#bpBody .laCard .laActs > button[data-mg="ctr"]'); await page.waitForTimeout(80);
const pan0 = await page.innerText('#bpBody .laCard'), chips = await page.$$eval('#bpBody .laPrQ > .laChip', bs => bs.map(b => b.textContent));
const f0 = await K(`ofFee(CAREER.data,CAREER.data.offers.find(o=>o.id===${s0.oid}))`);
await page.click('#bpBody [data-mg="ctrstep"][data-dir="1"]'); await page.waitForTimeout(60);
const f1 = await K(`ofFee(CAREER.data,CAREER.data.offers.find(o=>o.id===${s0.oid}))`);
const a3 = await acts();
info('the counter panel: ' + JSON.stringify({ a2, chips, f0, f1, a3, pan: pan0.split('\n').slice(0, 14).join(' / ') }));
ok(a2.join(',') === 'ACCEPT ' + await K(`kPrice(${s0.fee})`) + ',COUNTER,DECLINE' && / BID\s*\$/.test(pan0) && /YOU ASK/.test(pan0) && /\+15%/.test(pan0) && chips.length === 4 && chips[0] === '+10%'
   && f0 === await K(`mgRoundF(${s0.fee}*1.15)`) && f1 > f0 && a3[0] === 'CANCEL' && /^ASK /.test(a3[1]),
  'an offer for one of yours: ACCEPT, COUNTER, DECLINE; COUNTER puts your figure over his card -- 15% on their bid to start, − and +, four quick figures, CANCEL and ASK');
// their top is 20% on their bid: 1.15 and a step is within it -- he's sold, at your figure
const r0 = await K(`(()=>{ const d=CAREER.data, b=d.budget, n=d.roster.length; return { b, n }; })()`);
await page.click('#bpBody .laCard .laActs > button[data-mg="ctrgo"]'); await page.waitForTimeout(100);
const r1 = await K(`(()=>{ const d=CAREER.data; return { gone:!d.roster.some(p=>p.id===${s0.pid}), got:d.budget-${r0.b}, tx:(d.tx[0]||{}).fee, offer:d.offers.some(o=>o.id===${s0.oid}) }; })()`);
info('sold at your figure: ' + JSON.stringify(r1));
ok(r1.gone && !r1.offer && r1.tx === f1 && r1.got > s0.fee, 'within what they\'d go to: they pay it and he\'s sold, at your figure ($' + f1.toLocaleString() + ', not their $' + s0.fee.toLocaleString() + ')');

// over their top: they come up part of the way; three times, their last word; no COUNTER then
const up = await K(`(()=>{ const {o,p}=(${mk})(1.2,0), id=o.id, was=o.fee, out=[];
  for(let i=0;i<3;i++){ const r=mgOfferCounter(CAREER.data,id,mgRoundF(o.top*1.1)); out.push([r.more?'more':r.ok?'ok':r.off?'off':'?',o.fee,!!o.firm]); }
  const r4=mgOfferCounter(CAREER.data,id,mgRoundF(o.top*1.1)); MGUI.sel=p.id; MGUI.ctr=null; mgSide='sum'; paintBuilding();
  return { was, top:o.top, out, r4:r4.msg, firm:o.firm, box:(document.querySelector('#bpBody .laCard .laBox em')||{}).textContent, pid:p.id, oid:id }; })()`);
await page.waitForTimeout(60);
const a4 = await acts();
info('they come up: ' + JSON.stringify({ up, a4 }));
ok(up.out.every(x => x[0] === 'more') && up.out[0][1] > up.was && up.out[1][1] >= up.out[0][1] && up.out[2][1] <= up.top && up.firm && /won’t go higher/.test(up.r4)
   && up.box === 'THEIR LAST WORD' && !a4.some(t => /COUNTER/.test(t)),
  'over what they\'d go to: they come up part of the way ($' + up.was.toLocaleString() + ' -> ' + up.out.map(x => '$' + x[1].toLocaleString()).join(' -> ') + ', never over $' + up.top.toLocaleString() + '), the third time their last word -- no more COUNTER');
// far too much: they pull out, NO TALKS -- and that club bids for him no more
const po = await K(`(()=>{ const {o,p,c,d}=(${mk})(1,1), r=mgOfferCounter(d,o.id,mgRoundF(o.fee*2)); const left=ntLeft(d,c.id,p.id);
  d.listed[p.id]=mgRound(mgValue(d,p)*0.5); let n=0; for(let i=0;i<40;i++){ d.offers=d.offers.filter(x=>x.pid!==p.id); mgAiBids(d,3); n+=d.offers.filter(x=>x.pid===p.id&&x.club===c.id).length; }
  const any=d.offers.filter(x=>x.pid===p.id).length; d.offers=d.offers.filter(x=>x.pid!==p.id); delete d.listed[p.id];
  return { off:!!r.off, msg:r.msg, gone:!d.offers.some(x=>x.id===o.id), left, n, any }; })()`);
info('pulled out: ' + JSON.stringify(po));
ok(po.off && po.gone && /pull out/.test(po.msg) && po.left === 12 && po.n === 0, 'ask far too much (twice what they\'d go to) and they pull out: no talks about him for 12 weeks, and that club doesn\'t bid for him again (0 bids in 40 rounds; other clubs ' + po.any + ')');
// DECLINE: NO TALKS
const dc = await K(`(()=>{ const {o,p,c,d}=(${mk})(0,2); mgRejectOffer(d,o.id); return { left:ntLeft(d,c.id,p.id) }; })()`);
ok(dc.left === 12, 'their bid declined: that club won\'t come back for him for 12 weeks');

// --- THE PAPERS: the offer's page has your figure and COUNTER --------------------------------------------------------------------------
const pp = await K(`(()=>{ const {o,d}=(${mk})(0,2); const V=ofSay(d,{k:'offer',oid:o.id,id:999}); o.firm=true; const V2=ofSay(d,{k:'offer',oid:o.id,id:999}); d.offers=d.offers.filter(x=>x!==o);
  return { t:V.t, fig:V.B.some(b=>b.a==='ocounter'&&b.st&&b.st.a==='ofee'&&/^\\$/.test(b.v)), B:V.B.map(b=>b.a), B2:V2.B.map(b=>b.a), last:/last word/.test(V2.t) }; })()`);
info('papers: ' + JSON.stringify(pp));
ok(pp.fig && pp.B.join(',').startsWith('accept,ocounter,reject') && !pp.B2.includes('ocounter') && pp.last, 'their man in your office (v408): ACCEPT, COUNTER with your figure on it and − and +, REJECT; their last word, no COUNTER');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
