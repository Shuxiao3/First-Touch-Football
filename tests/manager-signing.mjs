// FOOTBALL CLASSIC, A SIGNING'S WORTH AND A SALE'S (v156): a man to buy or sign no longer shows what he'd do for your
// nine (v162: it told you which men were better without a rating to go on -- scouted or not, no YOUR NINE on his card,
// and the deal side still fits the narrowest phone); a man from your academy sold, his agent takes a tenth (in the bank and the week's money); an ambitious man turned down for a bigger
// club minds, and says so; a star at a small club draws bids a little more (0.12 a window week, not 0.08) and, when no
// bid comes, a club watching him -- interest you can see nearly every window. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-sgn-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Signing Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgMarketOpen(d); MGUI.noPile=true; pileHide(); d.budget=2e7; mgSave(d); renderHub(); return 1; })()`);

// --- NOTHING ON WHAT HE'D DO FOR YOUR NINE (v162) ------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, all=mgAiClubs(d).flatMap(c=>c.players.map(p=>[p,c])), xi=mgStarters(d), weak=xi.filter(q=>q.role==='MID').sort((a,b)=>a.ovr-b.ovr)[0];
  const mids=all.filter(([p])=>p.role==='MID'&&!mgKnown(d,p)).sort((a,b)=>a[0].ovr-b[0].ovr);   // (v177: the world's random -- a man that much worse isn't always in it: the worst there is, then)
  const good=all.find(([p])=>p.role==='MID'&&p.ovr>=weak.ovr+6&&!mgKnown(d,p))||mids[mids.length-1], poor=all.find(([p])=>p.role==='MID'&&p.ovr<=weak.ovr-3&&!mgKnown(d,p))||mids[0], txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
  const seen=[txt(mgBuyActions(d,good[0],good[1],false)), txt(mgBuyActions(d,poor[0],poor[1],false)), txt(mgFreeActions(d,d.world.free[0],false))];
  knUp(d,good[0],3,3); seen.push(txt(mgBuyActions(d,good[0],good[1],true)));
  return { nine:seen.filter(t=>/YOUR NINE|→/.test(t)).length, facts:seen.map(t=>t.slice(0,90)), gone:typeof nineWith==='undefined'&&typeof nineFact==='undefined' }; })()`);
info('the deal side: ' + r.facts.join(' | '));
ok(!r.nine && r.gone, 'a man to buy or sign shows nothing of what he\'d do for your nine -- unscouted, better or worse than yours, a free agent, or scouted (' + r.facts.length + ' cards)');
// the deal side on the narrowest phone: on it, and no YOUR NINE
await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(150);
await K(`(()=>{ curTab.market='Buy'; openBuilding('market'); paintBuilding(); return 1; })()`); await page.waitForTimeout(200);
let over = 0, seen = 0; const fits = [];
const fit = () => page.evaluate(() => { const P = document.querySelector('#bpBody .mgPaneR .mgPaneScroll'); return { by: P.scrollHeight - P.clientHeight, nine: /YOUR NINE/.test(P.textContent) }; });
for(let i = 0; i < 4; i++){ const rows = page.locator('#bpBody .laRow:visible'); if(i >= await rows.count()) break; await rows.nth(i).click(); await page.waitForTimeout(80);
  const s = await fit();   // (v353: him in short, MAKE A BID at its foot)
  await page.click('#bpBody .laCard [data-mside="deal"]'); await page.waitForTimeout(80);
  const f = await fit(); fits.push(s.by + '/' + f.by);
  seen++; if(s.by > 1 || f.by > 1 || s.nine || f.nine) over++; }
ok(seen >= 3 && over === 0, 'on the narrowest phone (640x360) him in short and the deal side fit, and say nothing of your nine (' + seen + ' men; over by ' + fits.join(', ') + ')');
await page.setViewportSize({ width: 1100, height: 1000 }); await K(`(()=>{ hideBldg(); return 1; })()`);

// --- HIS AGENT'S CUT ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d).find(k=>k.tier===d.tier), sell=(p,fee)=>{ c.budget=1e8; const o={id:++d.offerSeq, pid:p.id, club:c.id, fee, wk:d.wkN||0}; d.offers.push(o); const b0=d.budget, t0=(d.wl&&d.wl.L.transfers)||0; const err=mgAcceptOffer(d,o.id); return { err, got:d.budget-b0, led:((d.wl&&d.wl.L.transfers)||0)-t0 }; };
  d.offers=[]; d.offerSeq=d.offerSeq||0; const A=d.roster.filter(p=>!p.hometown&&!p.loan&&p.role!=='GK'); A[0].hg=1; delete A[1].hg;
  const hg=sell(A[0],500000), plain=sell(A[1],500000); return { hg, plain, news:d.news.slice(0,3).map(n=>n.t||n).join(' | ') }; })()`);
info('sold: ' + JSON.stringify(r));
ok(!r.hg.err && r.hg.got === 450000 && r.hg.led === 450000 && !r.plain.err && r.plain.got === 500000 && /his agent takes \$50,000/.test(r.news),
  'a man from your academy sold for $500,000: $450,000 to the club, his agent a tenth (and the week\'s money says so); anyone else, all of it');

// --- HE HEARS OF IT ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, up=mgAiClubs(d).find(k=>k.tier>d.tier), same=mgAiClubs(d).find(k=>k.tier===d.tier), [a,b]=d.roster.filter(p=>!p.hometown&&!p.loan&&p.role!=='GK').slice(0,2);
  const setAm=(p,v)=>{ if(!p.hv) p.hv=hvMake(p); const h=typeof p.hv==='string'?p.hv.split(''):p.hv.slice(); h[HV_KEYS.indexOf('am')]=devEnc(v); p.hv=typeof p.hv==='string'?h.join(''):h; };
  setAm(a,8.5); setAm(b,3); a.mor=6.5; b.mor=6.5; delete a.wantsOut;
  const bid=(p,c)=>{ const o={id:++d.offerSeq, pid:p.id, club:c.id, fee:400000, wk:d.wkN||0}; d.offers.push(o); return mgRejectOffer(d,o.id); };
  const m1=bid(a,up), mA=a.mor, m2=bid(b,up), mB=b.mor, m3=bid(a,same), mA2=a.mor; return { m1, mA, m2, mB, m3, mA2, up:up.name }; })()`);
ok(/wanted the move to/.test(r.m1) && Math.abs(r.mA - 5.9) < 1e-6 && r.m2 === null && r.mB === 6.5 && r.m3 === null && r.mA2 === r.mA,
  'a bid turned down: an ambitious man wanting the club a league up minds ("' + r.m1 + '", his mood 6.5 to ' + r.mA + '); a content man doesn\'t, nor anyone over a club of your own league');

// --- INTEREST YOU CAN SEE --------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.filter(q=>!q.hometown&&!q.loan&&q.role!=='GK')[2], keep={ovr:p.ovr, tier:d.tier}; p.ovr=MG_LEVEL[d.tier]+8; delete d.listed[p.id]; delete p.wantsOut;
  let bids=0, calls=0; for(let i=0;i<3000;i++){ d.offers=[]; mgAiBids(d,1); calls++; if(d.offers.some(o=>o.pid===p.id)) bids++; }
  // a window: three weeks of pre-season (k 1.5), thirteen league weeks (0.15), the winter break (1.5) -- does he draw a bid, or a club watching him?
  let seen=0; const W=300; for(let w=0;w<W;w++){ delete p.watch; d.season=100+w; d.phase='summer'; d.md=0; const n0=d.news.length; let bid=false;
    for(const [k,ph,md] of [[1.5,'summer',0],[1.5,'summer',0],[1.5,'summer',0],...Array.from({length:13},(_,i)=>[0.15,'league',i]),[1.5,'winter',13]]){ d.phase=ph; d.md=md; d.offers=[]; mgAiBids(d,k); if(d.offers.some(o=>o.pid===p.id)) bid=true; }
    if(bid||p.watch!=null) seen++; }   // (p.watch: the window a club was seen watching him -- the news says so)
  p.ovr=keep.ovr; d.offers=[]; return { rate:Math.round(bids/calls*1000)/10, seen:Math.round(100*seen/W) }; })()`);
ok(r.rate >= 10 && r.rate <= 14.5 && r.seen >= 80, 'a star at a small club (8 over the league\'s level): a bid ' + r.rate + '% of window weeks (it was 8%); over a window a bid or a club watching him ' + r.seen + '% of the time');

// --- A BARGAIN (v319) ----------------------------------------------------------------------------------------------------------------
// the same man listed at his value, at 60% of it, and at 130%: 2000 weeks each. Under his value, a bid most weeks, two or three
// clubs at once, and each bidding more of the asking price (but still under what he's worth); over it, as often as at his value
// but (v320) at around his worth, not the price asked
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.filter(q=>!q.hometown&&!q.loan&&q.role!=='GK')[3], N=2000; delete p.wantsOut; delete p.fa; const v=mgValue(d,p);
  const run=ask=>{ d.listed[p.id]=ask; let weeks=0, bids=0, fee=0, most=0, top=0; for(let i=0;i<N;i++){ d.offers=[]; mgAiBids(d,1); const o=d.offers.filter(o=>o.pid===p.id); if(o.length) weeks++; bids+=o.length; most=Math.max(most,o.length); for(const x of o){ fee+=x.fee/ask; top=Math.max(top,x.fee/ask); } }
    return { week:Math.round(weeks/N*100), per:Math.round(bids/N*100)/100, fee:bids?Math.round(fee/bids*100)/100:0, most, top:+top.toFixed(3) }; };
  const at=run(v), cheap=run(mgRound(v*0.6)), dear=run(mgRound(v*1.3)); delete d.listed[p.id]; d.offers=[]; return { v, at, cheap, dear }; })()`);
info('listed at his value, 60% and 130%: ' + JSON.stringify(r));
ok(r.at.week >= 42 && r.at.week <= 58 && r.at.most === 1 && r.cheap.week >= r.at.week + 22 && r.cheap.per >= r.at.per * 2.2 && r.cheap.most === 3
  && r.cheap.fee > r.at.fee + 0.08 && r.cheap.fee * 0.6 < 0.75 && Math.abs(r.dear.week - r.at.week) <= 8 && r.dear.fee * 1.3 >= 0.92 && r.dear.fee * 1.3 <= 1.1 && r.dear.top <= 1.001,
  'a bargain draws a crowd: listed at his value, a bid ' + r.at.week + '% of weeks (' + r.at.per + ' a week, ' + r.at.fee + ' of the asking price); at 60% of it, ' + r.cheap.week + '% (' + r.cheap.per + ' a week, up to ' + r.cheap.most + ' clubs, ' + r.cheap.fee + ' of the asking price: still under his worth); at 130%, ' + r.dear.week + '% of weeks, as at his value, but (v320) bids around his worth, ' + r.dear.fee + ' of the asking price (' + (r.dear.fee * 1.3).toFixed(2) + ' of his value), never over it');

process.exitCode = rep.finish();
await browser.close();
