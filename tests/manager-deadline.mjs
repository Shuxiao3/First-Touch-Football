// FOOTBALL CLASSIC, DEADLINE DAY AND THE FANS (v105): every man's popularity (1-99, on his card: how good he is against
// his league, his season, his years, the armband, the academy, his honours; yours a fifth of the way to it each Monday, a
// new man eight under it; an honour lifts him at once); your three most popular bring more through the gate and sell the
// shirts -- paid each month now (v354; each Monday v105-v353), not with a matchday's money (THE CLUB SHOP paper); the matchday paper (the table on the
// morning of each of your games); the dressing room, every man, each Monday; DEADLINE DAY (the winter break's Monday:
// the clubs desperate, the sellers' prices down, every bid answered there and then, a bigger club's late bid); and a
// bigger club's youngster on a buyback clause (taken back if he comes on, or the clause runs out). On a copy of the game
// that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-deadline-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });   // (it goes through the papers itself)
const { ok, info } = rep;
await page.evaluate(() => { window.__pwOff = true; });   // (v241: it puts the papers aside and goes on, so no word about papers unread; manager-papers tests that)
const K = s => page.evaluate(s => window.__K.ev(s), s);
const on = id => page.evaluate(id => document.getElementById(id).classList.contains('on'), id);
const aside = () => K(`(()=>{ const d=CAREER.data; if(d.pile) d.pile.opened=true; d.press=null; pileHide(); document.getElementById('pressModal').classList.remove('on'); return 1; })()`);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Ade Kowalski'); await page.fill('#mgClubIn', 'Deadline Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgMarketOpen(d); mgStoryShow(d); mgSave(d); renderHub(); return 1; })()`);

// --- POPULARITY ----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, P=d.roster.map(p=>popOf(d,p)), p=d.roster[0]; curTab.squad='Contracts'; openBuilding('squad'); MGUI.sel=p.id; mgSide='rate'; paintBuilding();
  const el=[...document.querySelectorAll('#bpBody .laFull [data-xpl]')].map(e=>/Popularity (\\d+) of 99/.exec(e.dataset.xpl)).find(Boolean); return { P, ok:P.every(v=>Number.isInteger(v)&&v>=1&&v<=99), card:el?+el[1]:null, want:popOf(d,p), name:p.name }; })()`);
ok(r.ok && r.card === r.want, 'every man has a popularity, 1-99 (' + r.P.join(' ') + '), under his value on his card (v366: held): ' + r.name + ' ' + r.card);
await K('hideBldg()');
r = await K(`(()=>{ const d=CAREER.data, b=Object.assign({},d.roster[1],{id:-7,role:'MID',ovr:74,goals:0,as:0,cs:0,rn:0,rs:0,fame:0,hg:0,age:25,since:d.season}), T=(o,t,m,id)=>popTarget(d,Object.assign({},b,o),t||d.tier,!!m,id);
  const s8={goals:8,rn:4,rs:30}, keep=d.cup; d.cup={cl:{in:[-99]}}; const cl=T(s8,4,false,-99)-T(s8,4,false,null); d.cup=keep;
  return { q:[57,62,72,82,92].map(v=>Math.round(popQ(v))), L2:Math.round(T(s8,1)), L1:Math.round(T(s8,2)), CH:Math.round(T(s8,3)), PL:Math.round(T(s8,4)), cl:+cl.toFixed(1),
    goals1:+(T({goals:4},1)-T({},1)).toFixed(2), goals4:+(T({goals:4},4)-T({},4)).toFixed(2), form4:+(T({rn:4,rs:30},4)-T({},4)).toFixed(2), hg1:+(T({hg:1},1)-T({},1)).toFixed(2), fame:+(T({fame:10},1)-T({},1)).toFixed(2),
    years:+(T({since:d.season-2},1,1)-T({},1,1)).toFixed(2), cap:+(T({id:d.cap},1,1)-T({},1,1)).toFixed(2) }; })()`);
info('popularity, across the game: ' + JSON.stringify(r));
ok(r.q.join() === '6,11,26,49,80' && r.L2 < r.L1 && r.L1 < r.CH && r.CH < r.PL && r.PL - r.L2 >= 15,
  'one scale for the whole game (v161): how good he is first, on a steep curve (57, 62, 72, 82, 92: ' + r.q.join(', ') + '), and the same man with the same season (a 74, eight goals, 7.5 a game) far better known the bigger the stage -- Division 2 ' + r.L2 + ', Division 1 ' + r.L1 + ', the National Division ' + r.CH + ', the Premier Division ' + r.PL);
ok(r.goals1 === 1.5 && r.goals4 === 6 && r.form4 === 12 && r.hg1 === 1.5 && r.fame === 10 && r.years === 1.5 && r.cap === 1.25 && r.cl === 12.2,
  'what he does counts by the stage: four goals +' + r.goals1 + ' in Division 2, +' + r.goals4 + ' in the Premier Division, his form +' + r.form4 + ' there; the academy +' + r.hg1 + ', two years with you +' + r.years + ', the armband +' + r.cap + ' in Division 2; his honours +' + r.fame + ' wherever (they were sized as he won them); a side in the Continental Champions Cup +' + r.cl + ' on the same season');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster[2], t=popTarget(d,p,d.tier,true), s=t>=21?t-20:t+20; p.pop=s; popWeek(d); const a=p.pop;   /* (20 off it, under or over, clear of the floor at 1) */
  const q=mgNewPlayer(d,'MID',60,24,{until:d.season+1}); mgRosterAdd(d,q); const tq=popTarget(d,q,d.tier,true), pq=q.pop; mgRosterRemove(d,d.roster.indexOf(q));
  return { moved:+Math.abs(a-s).toFixed(2), pq, tq:+(tq-8*POP_STAGE[d.tier]).toFixed(1) }; })()`);
ok(Math.abs(r.moved - 4) < 0.11 && Math.abs(r.pq - r.tq) < 0.11, 'a man of yours goes a fifth of the way to it each Monday (20 off it: ' + r.moved + '), and a new man starts under it, eight by the stage (' + r.pq + ')');
r = await K(`(()=>{ const d=CAREER.data; d.potm={s:d.season, snap:{}}; for(const id of d.div[d.tier]) for(const p of mgPlayersOf(d,id)){ p.rn=0; p.rs=0; p.goals=0; }
  const me=d.roster.find(p=>!p.loan); me.rn=4; me.rs=33; me.goals=3; popOf(d,me); const p0=me.pop, f0=me.fame||0; d.wkLog={}; mgPotm(d); const potm=[+(me.pop-p0).toFixed(1), +((me.fame||0)-f0).toFixed(1), !!(d.wkLog.potm&&d.wkLog.potm.you)];
  const st=d.roster[3]; popOf(d,st); const s0=st.pop; d.press={qs:[{q:'?', a:[{t:'He’s the best I’ve worked with.', fx:{pop:[st.id,3]}}]}], i:0}; const said=pressAnswer(d,0); d.press=null;
  const sz=POP_STAGE[d.tier]; return { potm, press:+(st.pop-s0).toFixed(1), said, want:[+(10*sz).toFixed(1), Math.round(5*sz*10)/10, +(3*sz).toFixed(1)] }; })()`);
ok(r.potm[2] && r.potm[0] === r.want[0] && r.potm[1] === r.want[1] && r.press === r.want[2] && /popularity/.test(r.said.join(' ')),
  'an honour lifts him at once, as big as the stage (Division 2: a quarter): the Player of the Month +' + r.potm[0] + ' (and +' + r.potm[1] + ' to his honours, which last), the manager\'s praise at a press conference +' + r.press + ' ("' + r.said.join(' ') + '")');

// --- the fans through the gate, and the shirts -------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, keep=d.roster.map(p=>(popOf(d,p),p.pop)), f0=computeFinance(d); const T=d.roster.slice(0,3), as=v=>v/POP_LOCAL[d.tier]; for(const p of d.roster) p.pop=Math.min(p.pop,as(30)); for(const p of T) p.pop=as(70);   /* (v161: by the league's usual -- 70 as before) */
  const f1=computeFinance(d), books=(mgFinanceTab(d).match(/Your stars’ draw.*?\\+(\\d+)% through the gate/)||[])[1]; const s1=shirtSales(d).wk; for(const p of d.roster) p.pop=as(40); const s40=shirtSales(d).wk;
  d.roster.forEach((p,i)=>p.pop=keep[i]); return { d0:f0.draw, d1:f1.draw, a0:f0.attendance/f0.draw, a1:f1.attendance, cap:f1.capacity, books, s1, s40, popF:shirtSales(d).popF, at:Math.round(as(70)) }; })()`);
ok(Math.abs(r.d1 - 1.1) < 1e-9 && Math.abs(r.a1 - r.a0 * 1.1) <= 2 && r.a1 < r.cap && r.books === '10',
  'your three most popular bring people through the gate, against the league\'s usual: at ' + r.at + ' in Division 2 (as 70 was before), 10% more (' + Math.round(r.a0) + ' -> ' + r.a1 + '), in the books too ("+' + r.books + '%")');
ok(r.s1 > r.s40 * 1.2, 'and sell the shirts: ' + r.s1 + ' a week with three at 70, ' + r.s40 + ' with nobody over 40');
// (v354: the shirts are put by each Monday and paid into the bank on the month's last -- every fourth week, SHIRT_MONTH)
r = await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), w=applyWeek(d,{home:true}), R=Math.random; Math.random=()=>0.995;
  d.weeks=Math.ceil((d.weeks||0)/SHIRT_MONTH)*SHIRT_MONTH; d.shirtAcc=0; const gains=[], papers=[], sold=[];
  /* (sold: each week's as it starts -- the fans move a little in the week start, so within 3%) */
  try{ for(let i=0;i<SHIRT_MONTH;i++){ const b0=d.budget; sold.push(shirtSales(d).wk); mgWeekStart(d); gains.push(d.budget-b0); papers.push((d.pile&&d.pile.list.find(y=>y.k==='shirts'))||null);   /* (each Monday's papers a new pile) */ } } finally { Math.random=R; }
  const x=papers[SHIRT_MONTH-1], best=popTop(d,1)[0];
  return { game:w.income-w.gate-w.tv, pool:f.poolWk-f.shirtWk-f.broadcastWk, gains, none:papers.slice(0,-1).every(p=>!p), month:Math.round(sold.reduce((a,v)=>a+v,0)), wk:x&&x.wk, top:x&&x.top, best:best.id,
    acc:d.shirtAcc, title:x&&pileBody(d,x)[0], want:x&&'The club shop: +'+money(x.wk)+' in shirts this month', ledger:(d.wl&&d.wl.L.shirts)||0 }; })()`);
info('a month of shirts: ' + JSON.stringify({ gains: r.gains, month: r.month, wk: r.wk, ledger: r.ledger }));
ok(r.game === r.pool && r.none && r.gains.slice(0, -1).every(g => g === 0) && r.wk > 0 && Math.abs(r.wk - r.month) <= r.month * 0.03 && r.gains[3] === r.wk && r.acc === 0 && r.ledger === r.wk,
  'the shirts aren\'t a matchday\'s money (a game pays the rest, the TV apart: ' + r.game + ') but the month\'s (v354): nothing in the bank for three Mondays, then the four weeks\' +' + r.wk + ' on the fourth (' + r.gains.join(', ') + ')');
ok(r.title === r.want && r.top.length === 3 && r.top[0][0] === r.best && r.top[0][1] >= r.top[1][1] && r.top[1][1] >= r.top[2][1],
  'THE CLUB SHOP in that Monday\'s papers ("' + r.title + '"): the best sellers, the most popular first (' + r.top.map(x => x[1] + '%').join(', ') + '), the season\'s shirts so far');

// --- THE MATCHDAY PAPER --------------------------------------------------------------------------------------------------------
await aside();
await page.emulateMedia({ reducedMotion: 'reduce' });
for(let i = 0; i < 40 && !/PLAY/.test(await page.textContent('#chBottom')); i++){ await aside(); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(60); }
r = await K(`(()=>{ const d=CAREER.data, m=document.getElementById('pileModal'); return { wday:d.wday, md:d.md, kinds:pileLeft(d).map(x=>x.k), day:d.pile&&d.pile.day, modal:m.classList.contains('on'),
  stamp:(m.querySelector('.plStamp span')||{}).textContent, title:(m.querySelector('.plTitle')||{}).textContent, rows:m.querySelectorAll('.plTr').length, you:m.querySelectorAll('.plTr.you').length, opp:m.querySelectorAll('.plTr.opp').length,
  btn:[...document.querySelectorAll('#chBottom button')].map(b=>b.getAttribute('aria-label')||b.textContent).join(' ') }; })()`);
ok(r.wday === 'sat' && r.modal && r.kinds.join() === 'table,fit' && r.day === 'sat' && r.stamp === 'MATCHDAY' && r.rows === 14 && r.you === 1 && r.opp === 1 && /The season starts today/.test(r.title),
  'the morning of the first game: the matchday paper opens by itself -- the table (' + r.rows + ' clubs, yours and today\'s opponents marked): "' + r.title + '", and under it the fitness report (v308)');
ok(/PLAY/.test(r.btn) && /simulate/.test(r.btn) && !/PAPERS/.test(r.btn), 'and the hub has PLAY and SIMULATE, as before (' + r.btn.trim() + ')');
await page.click('#pileModal .plBtns [data-pile="next"]'); await page.waitForTimeout(100);
r = await K(`(()=>{ const m=document.getElementById('pileModal'); return { stamp:(m.querySelector('.plStamp span')||{}).textContent, title:(m.querySelector('.plTitle')||{}).textContent }; })()`);
ok(r.stamp === 'THE FITNESS REPORT' && r.title === 'Your nine are fresh for today', 'NEXT: the fitness report, "' + r.title + '" (all fresh on the first day: see manager-fitreport)');
await page.click('#pileModal .plBtns [data-pile="next"]'); await page.waitForTimeout(100);
r = await K(`(()=>{ const d=CAREER.data; return { left:pileLeft(d).length }; })()`);
ok(!(await on('pileModal')) && r.left === 0, 'NEXT: read, and gone');
r = await K(`(()=>{ const d=CAREER.data; mgPlayGame(d,null,null); d.press=null; const mon={kinds:pileLeft(d).map(x=>x.k), day:d.pile.day}; mgForward(d);
  const x=pileLeft(d)[0], was=(d.tbl0&&d.tbl0.pos)||{}, mv=x.rows.every((r,i)=>r.mv===(was[r.id]?was[r.id]-(i+1):0)), me=x.rows.findIndex(r=>r.id===d.clubId), B=pileBody(d,x);
  return { mon, k:x.k, mv, moved:x.rows.filter(r=>r.mv).length, title:B[0], gaps:pileGaps(d,x), want:ordinal(me+1)+' in '+MG_LEAGUE[d.tier]+', '+x.rows[me].pts+' point'+(x.rows[me].pts===1?'':'s'), cup:pileStamp(d,{k:'table',kind:'cup'}) }; })()`);
ok(r.mon.kinds[0] === 'mor' && r.mon.day === 'mon' && r.k === 'table' && r.mv && r.moved > 0 && r.title === r.want && /off the top|Top of the league|level on points with the top/.test(r.gaps),
  'a week on: the Monday pile, then the next matchday\'s table -- who\'s gone up or down since the last round (' + r.moved + ' clubs), "' + r.title + '", ' + r.gaps.replace(/<[^>]+>/g, ''));
ok(r.cup === 'CUP DAY', 'a cup tie\'s morning has the table too, stamped ' + r.cup);

// --- THE DRESSING ROOM, EVERY MAN, EACH MONDAY -----------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; let n=0; do{ mgPlayGame(d,null,null); d.press=null; }while(d.wday!=='mon'&&n++<4); const x=pileLeft(d)[0]; d.pile.opened=false; renderHub(); pileShow(d,true);
  const m=document.getElementById('pileModal'), S=[...m.querySelectorAll('.plMor span')];
  return { k:x.k, all:x.all.length, n:d.roster.length, cells:S.length, sample:S.slice(0,3).map(s=>s.textContent), moods:x.all.every(([id,v])=>{ const p=d.roster.find(q=>q.id===id); return p&&Math.abs((p.mor??MOR0)-v)<0.051; }),
    sorted:x.all.every((a,i)=>!i||x.all[i-1][1]>=a[1]) }; })()`);
ok(r.k === 'mor' && r.all === r.n && r.cells === r.n && r.moods && r.sorted, 'each Monday the dressing room comes first, and every man in it: his mood and how it\'s moved (' + r.cells + ' of ' + r.n + ': ' + r.sample.join(' | ') + ')');
await aside();

// --- DEADLINE DAY --------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; let n=0; while(!isDeadline(d)&&n++<90){ if(d.wday==='mon') mgForward(d); else { mgPlayGame(d,null,null); d.press=null; } } d.pile.opened=false; renderHub();
  const L=pileLeft(d), x=L.find(y=>y.k==='deadline'), B=x&&pileBody(d,x);
  return { phase:d.phase, kinds:L.map(y=>y.k), title:B&&B[0], text:B&&B[1].join(' '), warn:document.querySelector('#chCampus [data-bldg="market"]').title, btns:B&&B[2].map(b=>b[0]) }; })()`);
ok(r.phase === 'winter' && r.kinds[0] === 'mor' && r.kinds[1] === 'deadline' && r.title === 'Deadline day' && /shuts tonight/.test(r.text) && /^the window shuts tonight/.test(r.warn) && r.btns.includes('TO THE MARKET'),
  'the winter break\'s last Monday is DEADLINE DAY: its paper after the dressing room ("' + r.text.replace(/<[^>]+>/g, '').slice(0, 90) + '..."), on TRANSFERS too, its mark on the hub (v376), and TO THE MARKET');
await aside();
r = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d).filter(c=>c.tier===d.tier).sort((a,b)=>b.players.length-a.players.length)[0], p=c.players.slice().sort((a,b)=>b.ovr-a.ovr)[0];
  const a1=mgAsk(d,p,c); d.phase='league'; const a0=mgAsk(d,p,c); d.phase='winter'; return { a0, a1, dd:DD_ASK }; })()`);
// (each price is rounded -- to the 1000 between 10,000 and 100,000 -- so the cut is DD_ASK of the price give or take half a step of each)
const step = v => v >= 1e6 ? 1e5 : v >= 1e5 ? 1e4 : v >= 1e4 ? 1e3 : v >= 1e3 ? 100 : 10;
ok(r.dd > 0.8 && r.dd < 0.9 && r.a1 < r.a0 && Math.abs(r.a1 - r.a0 * r.dd) <= r.dd * step(r.a0) / 2 + step(r.a1) / 2,
  'the sellers cut their prices (' + Math.round((1 - r.dd) * 100) + '%): ' + r.a0 + ' in a window week, ' + r.a1 + ' on deadline day');
r = await K(`(()=>{ const d=CAREER.data; d.budget=Math.max(d.budget,5e5); const out=[];
  for(const c of mgAiClubs(d).filter(c=>c.tier===d.tier&&c.players.length>13)){ const e8=mgEight(c.players), p=c.players.find(p=>!e8.includes(p)&&!p.loan&&p.role!=='GK'); if(!p||mgWontCome(d,p)) continue;
    const res=mgBid(d,p.id,mgRound(mgAsk(d,p,c)*0.93)), B=mgBidOf(d,p.id); out.push([res.ok?'ok':res.more?'more':res.wait?'wait':'no', B&&B.st]); if(out.length>=5) break; }
  return out; })()`);
ok(r.length >= 3 && r.every(x => (x[0] === 'ok' && x[1] === 'yes') || (x[0] === 'more' && x[1] === 'more')), 'every bid you make is answered there and then: ' + r.map(x => x[0]).join(', ') + ' (no "on Monday")');
r = await K(`(()=>{ const d=CAREER.data, R=Math.random; let x; Math.random=()=>0.01; try{ x=ddDay(d); } finally { Math.random=R; }
  const o=(d.offers||[]).find(y=>y.id===x.big), p=o&&d.roster.find(q=>q.id===o.pid), c=o&&d.world.clubs[o.club], top=d.roster.filter(q=>!q.loan).sort((a,b)=>b.ovr-a.ovr).slice(0,3).map(q=>q.id);
  d.pile.list=d.pile.list.filter(y=>y.k!=='offer'); d.pile.list.push({id:++d.pileSeq,k:'offer',oid:o.id,fresh:true}); const y=d.pile.list[d.pile.list.length-1];
  return { dd:o&&o.dd, ratio:o&&o.fee/mgValue(d,p), tier:c&&c.tier, mine:d.tier, top:!!p&&top.includes(p.id), stamp:pileStamp(d,y), text:pileBody(d,y)[1].join(' ') }; })()`);
ok(r.dd && r.ratio >= 1.4 && r.tier > r.mine && r.top && r.stamp === 'A DEADLINE-DAY BID' && /gone when the window shuts/.test(r.text),
  'a bigger club comes in late for one of your best three, at ' + r.ratio.toFixed(2) + ' times his worth: "' + r.stamp + '"');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>!q.loan&&q.role!=='GK'), R=Math.random, ask=mgValue(d,p); d.listed[p.id]=ask; const fee=prem=>{ d.offers=d.offers.filter(o=>o.pid!==p.id); Math.random=()=>0.3; try{ mgAiBids(d,1,prem); } finally { Math.random=R; } const o=d.offers.find(o=>o.pid===p.id); return o?o.fee:0; };
  const f1=fee(1), f2=fee(DD_BID); delete d.listed[p.id]; d.offers=d.offers.filter(o=>o.pid!==p.id); return { f1, f2 }; })()`);
ok(r.f1 > 0 && r.f2 / r.f1 > 1.12 && r.f2 / r.f1 < 1.28, 'the clubs are desperate: their bids a fifth dearer on deadline day (' + r.f1 + ' -> ' + r.f2 + ')');

// --- A BIGGER CLUB'S YOUNGSTER, ON A BUYBACK CLAUSE ------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; d.budget=Math.max(d.budget,2e6); while(d.roster.length>16){ const i=d.roster.findIndex((p,j)=>!mgStarters(d).includes(p)&&!mgCanLose(d,j)); if(i<0) break; mgToFree(d,mgRosterRemove(d,i)); }
  const R=Math.random; let o=null; Math.random=()=>0.01; try{ o=wkBuyback(d); } finally { Math.random=R; } if(!o) return null; const f=mgFind(d,o.pid), c=f.club, e8=mgEight(c.players);
  window.__bb=o; return { o, tier:c.tier, mine:d.tier, age:f.p.age, eight:e8.includes(f.p), fee:mgRound(mgAsk(d,f.p,c)*BB_OFF), back:mgRound(o.fee*BB_X), season:d.season }; })()`);
ok(!!r && r.tier > r.mine && r.age <= 21 && !r.eight && r.o.fee === r.fee && r.o.back === r.back && r.o.until === r.season + 1,
  'a bigger club (' + (r && LG(r.tier)) + ') offers you a youngster it has no use for (' + (r && r.age) + ', out of its eight, ' + (r && r.o.why) + '): a fifth under its price (' + (r && r.o.fee) + '), back for twice that (' + (r && r.o.back) + ') to the end of next season');
function LG(t){ return ['', 'Division 2', 'Division 1', 'the National Division', 'the Premier Division'][t] || t; }
r = await K(`(()=>{ const d=CAREER.data, o=window.__bb; d.pile={w:d.weeks, day:d.wday, list:[Object.assign({id:++d.pileSeq,k:'bboffer'},o)], opened:false}; renderHub(); pileShow(d,true);
  const m=document.getElementById('pileModal'); return { stamp:(m.querySelector('.plStamp span')||{}).textContent, title:(m.querySelector('.plTitle')||{}).textContent, text:m.querySelector('.plPaper').textContent, btns:[...m.querySelectorAll('.plBtns button')].map(b=>b.textContent) }; })()`);
ok(r.stamp === 'A BUYBACK DEAL' && /offer you/.test(r.title) && /buyback clause/.test(r.text) && r.btns.join() === 'SIGN HIM,NO THANKS,LATER', 'its paper: "' + r.title + '", the catch spelt out, SIGN HIM / NO THANKS / LATER');
await page.click('#pileModal [data-pile="bbsign"]'); await page.waitForTimeout(120);
r = await K(`(()=>{ const d=CAREER.data, o=window.__bb, p=d.roster.find(q=>q.id===o.pid); if(!p) return null; curTab.squad='Contracts'; openBuilding('squad'); MGUI.sel=p.id; mgSide='sum'; paintBuilding();
  const card=document.querySelector('#bpBody .laCard').innerHTML; hideBldg(); mgSide='rate'; return { bb:p.bb, card:/BUYBACK/.test(card)&&card.includes(money(o.back)) }; })()`);
ok(!!r && r.bb && r.bb.fee === (await K('window.__bb.back')) && r.card, 'SIGN HIM: he\'s yours, the clause on his card (who, for what, till when)');
r = await K(`(()=>{ const d=CAREER.data, o=window.__bb, p=d.roster.find(q=>q.id===o.pid), c=d.world.clubs[o.cid]; const quiet=bbCheck(d).length;   // (he hasn't come on: nothing)
  p.ovr=Math.max(p.bb.ovr0+4, MG_LEVEL[c.tier]-5); c.budget=Math.max(c.budget,o.back*2); while(c.players.length>=MG_MAX) c.players.pop();
  const n0=d.wkN; d.phase='summer'; d.day=1; d.wkN=1; const b0=d.budget, out=bbCheck(d); d.phase='winter'; d.day=2; d.wkN=n0; const x=out[0], back=c.players.includes(p);
  return { quiet, k:x&&x.k, back, paid:d.budget-b0, want:o.back, gone:!d.roster.includes(p), title:x&&(d.pile.list.push(Object.assign({id:++d.pileSeq},x)), pileBody(d,d.pile.list[d.pile.list.length-1])[0]) }; })()`);
ok(r.quiet === 0 && r.k === 'bbback' && r.back && r.gone && r.paid === r.want, 'a window\'s start: not come on, nothing; come on, and they use it -- he goes back, and ' + r.paid + ' comes in ("' + r.title + '")');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>!q.loan), c=mgAiClubs(d).find(c=>c.tier>d.tier); p.bb={cid:c.id, fee:1e5, until:d.season-1, ovr0:p.ovr}; d.day=1; const out=bbCheck(d), x=out.find(y=>y.pid===p.id);
  d.day=2; return { k:x&&x.k, kept:d.roster.includes(p), clause:!!p.bb }; })()`);
ok(r.k === 'bbend' && r.kept && !r.clause, 'the clause run out (to the end of last season, never used): he\'s all yours, and the papers say so');

// --- back to the league: the window's shut -------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; mgForward(d); return { phase:d.phase, open:mgWindowOpen(d), offers:(d.offers||[]).length, dd:isDeadline(d) }; })()`);
ok(r.phase === 'league' && !r.open && r.offers === 0 && !r.dd, 'after the deadline: back to the league, the window shut, the bids gone');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
