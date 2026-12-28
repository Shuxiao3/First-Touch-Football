// FOOTBALL CLASSIC, SCOUTING (v384): scouts who go out for weeks and come back with men half known. Who they are and what
// they know; a trip and what it brings; how far out they can be; a closer look; a rival after the same man; the next
// opponent watched, and a plan for him. On a copy the test can reach: the rules by themselves, then the four tabs tapped as
// you would, on three phones.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-scouting-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const errs = []; page.on('pageerror', e => errs.push(e.message));
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.setViewportSize({ width: 844, height: 390 });
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
// the league's first Monday, a level 2 building, money and the phone; FRESH() puts that back
await K(`(()=>{ window.__momOff=1; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.lv.club=4; d.lv.market=1; bldUp(d,'scouting'); d.lv.scouting=2; INJ_OFF=true; for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); d.pile=[]; d.offers=[]; d.budget=5e6; delete d.sc; scOpen(d,2); window.BASE=JSON.stringify(d);
  window.FRESH=()=>{ const k=CAREER.data; for(const x of Object.keys(k)) delete k[x]; Object.assign(k,JSON.parse(BASE)); MGUI.sc=null; MGUI.sel=null; return k; };
  window.MAN=(d,o)=>Object.assign(scMake(d,'net',5),{ty:'net',r:5,eye:[1,1,1,1],kn:{home:2,north:2,coast:2,isles:2,abroad:0},right:[2,4]},JSON.parse(JSON.stringify(o||{})));
  window.AWAY=(d,s,b,n)=>{ const f=absDay(d); s.job=Object.assign({k:'trip',on:f-(b.wk||4)*7,to:f},b); return scBack(d,s); };
  // (a day at a time, its game played when there's one)
  window.STEP=d=>{ delete d.mom; if((d.wday||'mon')!=='mon') mgPlayGame(d,null,null,true); else mgDay(d); }; return 1; })()`);

// --- the scouts ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}, d=FRESH(); o.men=scMen(d).length; o.max=[1,2,3].map(l=>{ d.lv.scouting=l; return scMax(d); }); d.lv.scouting=0; o.none=scMax(d); d.lv.scouting=2; const C=scCands(d); o.c=[C.length,new Set(C.map(x=>x.ty)).size,C===scCands(d)]; const b0=d.budget, c=C.find(x=>x.r<=staffCap(d))||C[0]; c.r=Math.min(c.r,staffCap(d)); o.hire=scHire(d,c.id); o.n=scMen(d).length; o.full=scHire(d,scCands(d)[0].id); const b1=d.budget; o.fire=scFire(d,c.id); o.cost=[b1-d.budget,c.wage*4]; o.wk=scWageOf?scWageOf(d):0; return o; })()`.replace("o.wk=scWageOf?scWageOf(d):0; ", ''));
info('the scouts: ' + JSON.stringify(r));
ok(r.men === 2 && r.max.join() === '2,3,4' && r.none === 0 && r.c.join() === '3,3,true' && !r.hire && r.n === 3 && !!r.full && !r.fire && r.cost[0] === r.cost[1],
  'a level 1 building keeps two scouts, then three, then four; three different men to hire from; letting one go costs four weeks’ wages');

// --- a trip ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(), s=scMen(d)[0]; const B={reg:'north',pos:'CB',fo:'ready',wk:2}; const e=scEst(d,s,B), b0=d.budget; o.err=scSend(d,s.id,B); o.cost=[b0-d.budget,e.cost]; o.again=scSend(d,s.id,B); o.abroad=scSend(d,scMen(d)[1].id,{reg:'abroad',pos:'ANY',fo:'ready',wk:2}); o.home=scHome(d).length; let n=0; const t0=absDay(d); while(s.job&&n++<60) STEP(d); o.away=absDay(d)-t0; o.found=scFinds(d).length; o.e=[e.lo,e.hi]; 
  const run=(b,m,N)=>{ let k=0, bad=0, L=[]; for(let i=0;i<N;i++){ d=FRESH(); d.sc.men=[MAN(d,m)]; const S=d.sc.men[0]; AWAY(d,S,b); for(const f of scFinds(d)){ const p=mgFind(d,f.pid).p; k++; L.push([p,f]); if(b.pos!=='ANY'&&natPos(p)!==b.pos) bad++; } } return {n:+(k/N).toFixed(2),bad,L}; };
  const T=(b,m,N)=>{ const x=run(b,m,N||40); return [x.n,x.bad]; };
  o.cb=T({reg:'home',pos:'CB',fo:'ready',wk:4}); o.long=T({reg:'home',pos:'ANY',fo:'ready',wk:8}); o.short=T({reg:'home',pos:'ANY',fo:'ready',wk:2}); o.lost=T({reg:'home',pos:'ANY',fo:'ready',wk:8},{kn:{home:0,north:0,coast:0,isles:0,abroad:0}});
  const y=run({reg:'home',pos:'ANY',fo:'young',wk:8},{},40).L; o.young=Math.max(...y.map(x=>x[0].age||25)); o.reg=(()=>{ const L=run({reg:'coast',pos:'ANY',fo:'ready',wk:8},{},40).L; return L.filter(x=>x[1].cid&&scReg(CAREER.data,CAREER.data.world.clubs[x[1].cid],x[0])!=='coast').length; })();
  return o; })()`);
info('a trip: ' + JSON.stringify(r));
ok(!r.err && r.cost[0] === r.cost[1] && r.cost[0] > 0 && !!r.again && !!r.abroad && r.home === 1 && r.away >= 14 && r.away <= 17 && r.found >= r.e[0] && r.found <= r.e[1],
  'sending a scout costs what it says (' + r.cost[0] + ') and he’s gone two weeks (' + r.away + ' days), with as many as the page said (' + r.e.join(' to ') + ': ' + r.found + '); nobody goes abroad before level 3');
ok(r.cb[1] === 0 && r.long[1] === 0 && r.long[0] > r.short[0] && r.long[0] > r.lost[0] && r.young <= 21 && r.reg === 0,
  'he brings what he was sent for: the position, 21 or under for YOUNG, only clubs from that part of the country; more in 8 weeks than 2 (' + r.long[0] + ' v ' + r.short[0] + '), and more where he knows people (' + r.long[0] + ' v ' + r.lost[0] + ')');

// --- how far out he is ---------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}, B={reg:'home',pos:'ANY',fo:'ready',wk:8}; const go=(m,N)=>{ let e=0,n=0,out=0,inn=0,lim=0; for(let i=0;i<N;i++){ const d=FRESH(); d.sc.men=[MAN(d,m)]; const s=d.sc.men[0], w=scOff(s); lim=w; AWAY(d,s,B); for(const f of scFinds(d)){ const p=mgFind(d,f.pid).p, q=scRange(f); if(f.k[0]>=3) continue; n++; e+=Math.abs(f.e[0]-p.ovr); if(p.ovr>=q[0]-1&&p.ovr<=q[1]+1) inn++; } } return {off:lim,mean:+(e/n).toFixed(2),inside:+(inn/n).toFixed(2),n}; };
  o.poor=go({r:1.5,ty:'net'},40); o.fine=go({r:9,ty:'old'},40);
  // what the list says of a man who's only been seen once
  const d=FRESH(); d.sc.men=[MAN(d,{r:5})]; AWAY(d,d.sc.men[0],B); let two=0, q=0, ex=0; for(const f of scFinds(d)){ const p=mgFind(d,f.pid).p, k=scK(d,f,p); if(k[0]<3){ if(/[–-]/.test(scRtT(f,p,k))) two++; else ex++; } if(k[1]===0&&scPoT(p,k)==='?') q++; else if(k[1]===0) ex++; } o.say=[two,q,ex]; return o; })()`);
info('how far out: ' + JSON.stringify(r));
ok(r.poor.off > r.fine.off && r.poor.mean > r.fine.mean + 0.5 && r.poor.inside > 0.75 && r.fine.inside > 0.75 && r.say[0] > 0 && r.say[2] === 0,
  'a poor scout is out by ' + r.poor.mean + ' on average (±' + r.poor.off + ' at most), a fine one by ' + r.fine.mean + ' (±' + r.fine.off + '); his rating is a range until he’s known, his potential a ? until somebody has looked');

// --- a closer look, a rival, a new season ---------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); d.sc.men=[MAN(d,{r:6}),MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); let f=scFinds(d)[0], p=mgFind(d,f.pid).p; f.k=[1,0,1,0]; const c=mgFind(d,f.pid).club, b0=d.budget; o.err=scCheck(d,f.pid,1); o.cost=[b0-d.budget,scChkCost(d,p,c)]; o.busy=scHome(d).length; const s=scMen(d).find(x=>x.job); let n=0; const t0=absDay(d); while(s.job&&n++<40){ delete f.rv; STEP(d); } o.days=absDay(d)-t0; f=scFind(d,p.id); o.k=f&&f.k; o.pot=f&&scPoT(p,scK(d,f,p)); o.cap=f&&(()=>{ f.k[1]=2; return scCheck(d,f.pid,1); })();
  // a rival: gone when his time is up, unless you've a bid in
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); f=scFinds(d)[0]; const cl=mgAiClubs(d).find(x=>x!==mgFind(d,f.pid).club&&x.tier===d.tier); cl.budget=9e7; f.rv={cid:cl.id,to:absDay(d)}; const pid=f.pid, R=Math.random; Math.random=()=>0.9; scRivalDue(d,f); Math.random=R; o.lost=[!scFind(d,pid),mgFind(d,pid).club===cl,scLog(d).lost.length];
  // the summer: only the watched ones stay
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); const w=scFinds(d)[0].pid; scFinds(d)[0].w=1; const n0=scFinds(d).length; scSeason(d); o.sum=[n0,scFinds(d).length,scFinds(d)[0]&&scFinds(d)[0].pid===w];
  // signed: counted by how he turned out
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); f=scFinds(d)[0]; p=mgFind(d,f.pid).p; f.e[0]=p.ovr+5; delete f.j; const g0=d.sc.men[0].right.slice(); scGot(d,p); o.got=[scLog(d).poor.length,!scFind(d,p.id),d.sc.men[0].right[1]-g0[1],d.sc.men[0].right[0]-g0[0]]; return o; })()`);
info('looks, rivals, summers: ' + JSON.stringify(r));
ok(!r.err && r.cost[0] === r.cost[1] && r.cost[0] > 0 && r.busy === 1 && r.days >= 7 && r.days <= 9 && r.k && r.k[1] >= 1 && r.pot !== '?' && !!r.cap,
  'CHECK NEXT: a week and ' + r.cost[0] + ' to know his potential (' + r.pot + '), as far as a level 2 building can tell');
ok(r.lost.join() === 'true,true,1' && r.sum[0] > 1 && r.sum[1] === 1 && r.sum[2] && r.got.join() === '1,true,1,0',
  'a man somebody else wants goes to them when their time is up; in the summer only the ones you WATCH stay on the list; one who’s five worse than he was told counts against his scout');

// --- the next game ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), s=scMen(d)[0]; s.job={k:'watch',on:absDay(d)}; o.at=!!scNx(d); let n=0; while(!scNx(d)&&n<9&&(d.wday||'mon')==='mon'){ delete d.mom; mgDay(d); n++; } o.days=n; const X=scNine(d), g=mgNextGame(d); o.nine=[X.L.length,X.c.id===g.opp,X.L.find(q=>q.p===X.weak).sl.role,X.L.find(q=>q.p===X.dan).sl.role]; const back=X.L.filter(q=>q.sl&&q.sl.role==='DEF'); o.same=JSON.stringify(X.L.map(q=>[q.p.id,q.r]))===JSON.stringify(scNine(d).L.map(q=>[q.p.id,q.r])); o.weak=back.every(q=>q.r>=X.L.find(y=>y.p===X.weak).r-1e-9); o.mk=scMarkers(d,X.dan).length;
  const T=c=>careerSquad(X.c,X.form,X.L.map(q=>q.p)), Y=()=>careerSquad(null,null,mgStarters(d)); const run=plan=>{ d.sc.nx.plan=plan; const G=Y(), R=T(), a=JSON.stringify(R), b=JSON.stringify(G); scPlanPlay(d,g,G,R); const id=X[plan==='two'?'dan':'weak'].id, m=JSON.parse(a).find(e=>e.lookKey===id), q=R.find(e=>e.lookKey===id); return {same:a===JSON.stringify(R),them:R.filter((e,i)=>JSON.stringify(e.stats)!==JSON.stringify(JSON.parse(a)[i].stats)).length,you:b!==JSON.stringify(G),on:+Object.keys(m.stats).reduce((a,k)=>a+q.stats[k]-m.stats[k],0).toFixed(2),lift:+scLift(d,d.clubId,g.opp).toFixed(2)}; };
  o.none=run(null); d.sc.nx.plan=null; o.weakP=run('weak'); o.two=run('two'); o.press=run('press'); o.back=back.length; d.sc.nx.key='x'; const G=Y(), R=T(), a=JSON.stringify(R); scPlanPlay(d,g,G,R); o.other=a===JSON.stringify(R); return o; })()`);
info('the next game: ' + JSON.stringify(r));
ok(!r.at && r.days >= 1 && r.days <= 4 && r.nine[0] === 9 && r.nine[1] && r.nine[2] === 'DEF' && r.nine[3] !== 'DEF' && r.weak && r.same && r.mk === 4,
  'a man sent to watch them is back in ' + r.days + ' days with their nine: the weakest of the back line, by where he plays, and the best of the rest');
ok(r.none.same && r.none.lift === 0 && r.weakP.on < 0 && r.two.on < 0 && r.press.them === r.back + 1 && [r.weakP, r.two, r.press].every(x => x.you && x.lift > 0.1 && x.lift < 0.6) && r.other,
  'a plan is worth something and costs something: their weak man worse on the ball, their danger man quieter, their back line and keeper hurried; nothing in any other game');

// --- a season of it at random -----------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={bad:[]}, d=FRESH(); let n=0, f=0, mx=0; for(let i=0;i<330&&d.phase!=='review';i++){ if((d.wday||'mon')!=='mon'){ STEP(d); continue; } for(const s of scHome(d)) if(Math.random()<.4) scSend(d,s.id,{reg:mgPick(['home','north','coast','isles']),pos:mgPick(SC_POS),fo:mgPick(['ready','young','cheap']),wk:mgPick(SC_WKS)}); const x=mgPick(scFinds(d)); if(x&&Math.random()<.1) scCheck(d,x.pid,mgPick([0,1,2,3])); d.budget=5e6; STEP(d); n++; mx=Math.max(mx,scFinds(d).length); for(const s of scMen(d)) if(s.job&&s.job.to!=null&&s.job.to<absDay(d)-3) o.bad.push('late '+s.name); for(const y of scFinds(d)) if(!mgFind(d,y.pid)) o.bad.push('ghost'); } o.n=[n,scLog(d).n,mx,scLog(d).lost.length,JSON.stringify(d.sc).length]; o.bad=o.bad.slice(0,4); return o; })()`);
info('a season: ' + JSON.stringify(r));
ok(!r.bad.length && r.n[1] > 5 && r.n[1] < 80 && r.n[2] <= 30 && r.n[4] < 12000, 'a season of trips at random: ' + r.n[1] + ' men found, ' + r.n[3] + ' lost to others, nobody stuck away, ' + r.n[4] + ' characters saved');

// --- tapped -----------------------------------------------------------------------------------------------------------------------------
const tap = async (a, v, x) => { await page.click('#bldgPanel [data-mg="' + (x || 'sc') + '"][data-a="' + a + '"]' + (v == null ? '' : '[data-v="' + v + '"]') + ' >> nth=0', { timeout: 3000 }); await page.waitForTimeout(40); };
const tab = async t => { await page.click('#bpTabs .bpTab[data-tab="' + t + '"]', { timeout: 3000 }); await page.waitForTimeout(40); };
const card = () => page.evaluate(() => (document.querySelector('#bpBody .laCard') || { innerText: '' }).innerText.replace(/\s+/g, ' '));
const fits = () => page.evaluate(() => { const b = document.querySelector('#bpBody .laR'), R = b.getBoundingClientRect(), t = [...document.querySelectorAll('#bpTabs .bpTab')].pop().getBoundingClientRect(), o = []; if(t.right > innerWidth) o.push('tabs ' + Math.round(t.right)); for(const e of b.querySelectorAll('.tplBtn, .laBox, .laChip, .scT')){ const r = e.getBoundingClientRect(); if(r.width && (r.bottom > R.bottom + 1 || r.right > R.right + 1)) o.push((e.innerText || '').slice(0, 20) + ' ' + Math.round(r.bottom - R.bottom)); } return o; });
const bad = []; let P = {};
for(const [w, h] of [[844, 390], [740, 360], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:5}),MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); for(const f of scFinds(d)){ f.k=[1,0,1,0]; const p=mgFind(d,f.pid).p; if(d.known) delete d.known[p.id]; delete p.kn; } curTab.scouting='Scouts'; renderHub(); openBuilding('scouting'); return 1; })()`);
  const look = async n => { const o = await fits(); if(o.length) bad.push(w + ' ' + n + ': ' + o.slice(0, 3).join('; ')); };
  await look('scouts'); const id = await K(`scMen(CAREER.data)[0].id`);
  await tap('s', id); await tap('br', 'reg:coast'); await tap('br', 'pos:STK'); await tap('br', 'fo:young'); await tap('br', 'wk:2'); await look('brief'); P.brief = await card();
  await tap('send', id); P.job = await K(`(()=>{ const j=scMen(CAREER.data)[0].job; return j&&[j.reg,j.pos,j.fo,j.wk].join(); })()`);
  await tap('s', id); await look('away'); P.away = await card(); await tap('call', id); P.home = await K(`!!scMen(CAREER.data)[0].job`); if(P.home){ await tap('call', id); P.home = await K(`!!scMen(CAREER.data)[0].job`); }
  await tap('s', 'new'); await look('hire'); P.cands = await page.$$eval('#bpBody .phC', x => x.length); await K(`(()=>{ for(const c of scCands(CAREER.data)) c.r=Math.min(c.r,2); return 1; })()`); await tap('cd'); await look('candidate'); await tap('hire'); P.men = await K(`scMen(CAREER.data).length`); await tap('card', 1); await look('his card'); await tap('fire'); P.sure = await card(); await tap('fire'); P.men2 = await K(`scMen(CAREER.data).length`);
  await tab('Finds'); await look('finds'); P.rows = await page.$$eval('#bpBody .laRow', x => x.length); P.n = await K(`scFinds(CAREER.data).length`);
  await tap('fl', 'new'); await tap('fl', ''); const f = await K(`(()=>{ const d=CAREER.data; return scFinds(d).find(f=>scK(d,f,mgFind(d,f.pid).p)[1]<2).pid; })()`); await tap('f', f); await look('man'); P.man = await card();
  await tap('w', f); P.w = await K(`!!scFind(CAREER.data,${f}).w`); await tap('cmp', 1); await look('compare'); P.cmp = await card(); await tap('cmp', ''); await tap('pt', 1); await look('check'); await tap('chk', 1); P.chk = await K(`(()=>{ const s=scChkBy(CAREER.data,${f}); return s&&s.job.part; })()`); await look('checking');
  await page.click('#bpBody .a7Nm[data-mside]'); await page.waitForTimeout(60); P.full = await page.evaluate(() => /BACK/.test(document.querySelector('#bpBody').innerText) && /PERSONALITY/.test(document.querySelector('#bpBody').innerText)); 
  await tab('Next game'); await look('nobody there'); await tap('watch'); await look('there'); P.there = await card();
  await K(`(()=>{ const d=CAREER.data; d.sc.nx.rep=1; return 1; })()`); await tab('Next game');
  await look('plan'); await tap('plan', 'weak'); P.p1 = await K(`CAREER.data.sc.nx.plan`); await tap('plan', 'weak'); P.p0 = await K(`CAREER.data.sc.nx.plan`); const dan = await K(`scNine(CAREER.data).dan.id`); await tap('m', dan); await look('danger man'); const mk = await K(`scMarkers(CAREER.data,scNine(CAREER.data).dan)[1][0].id`); await tap('mk', mk); P.mk = await K(`[CAREER.data.sc.nx.plan,CAREER.data.sc.nx.mk===${mk}].join()`); await tap('m', ''); 
  await tab('Building'); await look('levels'); P.lv = await page.evaluate(() => document.querySelector('#bpBody').innerText.replace(/\s+/g, ' ')); await tab('Finds'); await tap('f', f); await tap('bid', f); P.bid = await page.evaluate(() => (document.querySelector('#bldgPanel').innerText.match(/TRANSFERS/) || [''])[0]);
  info(w + ': ' + JSON.stringify({ ...P, brief: P.brief.slice(0, 60), away: P.away.slice(0, 40), man: P.man.slice(0, 80), cmp: P.cmp.slice(0, 60), there: P.there.slice(0, 40), lv: P.lv.slice(0, 60), sure: P.sure.slice(-40) }));
  ok(P.job === 'coast,STK,young,2' && P.home === false && P.cands === 3 && P.men === 3 && /SURE\?/.test(P.sure) && P.men2 === 2, w + ': tapped: a scout sent for a young striker on the coast, called back, a third hired and let go');
  ok(P.rows === P.n && P.n > 0 && P.w && P.chk === 1 && P.full && /THEY WANT|NO CLUB/.test(P.man) && /BID|SIGN HIM/.test(P.cmp) && P.bid === 'TRANSFERS', w + ': the finds: watched, compared, a scout sent to check his potential, the full card from his name, BID opens Transfers');
  ok(P.p1 === 'weak' && P.p0 === null && P.mk === 'two,true' && /Level 3/.test(P.lv), w + ': the next game: a plan picked and dropped, a man of yours put on their danger man');
}
ok(!bad.length, 'nothing runs out of its card or off the tabs on three phones' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));

// --- the decision it brings ---------------------------------------------------------------------------------------------------------------
await K(`(()=>{ window.RAISE=(k,m)=>{ const d=CAREER.data; d.wday='mon'; d.press=null; d.night=null; d.pile=[]; MGUI.money=null; hideBldg(); if(!m) return null; d.mom=Object.assign({k,w:d.weeks},m); _mom=null; window.__momOff=false; renderHub(); return momView(d).t; }; return 1; })()`);
const mome = () => page.evaluate(() => { const c = document.querySelector('#trainModal.on .momCard'); return c ? { t: c.querySelector('.momHd b').textContent, n: c.querySelectorAll('.momOs [data-mom]').length, men: c.querySelectorAll('.momSc .cardBody').length, all: c.innerText.replace(/\s+/g, ' '), fits: c.scrollHeight <= c.clientHeight + 1 && c.getBoundingClientRect().top >= 0 && c.getBoundingClientRect().bottom <= innerHeight + 1 } : null; });
for(const [w, h] of [[844, 390], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  r = await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); let L=scFinds(d).filter(f=>mgFind(d,f.pid).club); const f=L[0]; f.k=[2,0,1,0]; f.w=1; f.rv={cid:mgAiClubs(d).find(c=>c!==mgFind(d,f.pid).club&&c.players.length<MG_MAX&&c.budget>1e5).id,to:absDay(d)+9}; const m=MOM_CAN.rival(d); window.PID=f.pid; return [RAISE('rival',m),f.pid]; })()`);
  const a = await mome(); await page.click('#trainModal [data-mom="3"]'); await page.waitForTimeout(100); const b = await mome(), gone = await K(`[!scFind(CAREER.data,PID),!CAREER.data.mom,scLog(CAREER.data).lost.length].join()`); await page.click('#trainModal [data-mom="go"]'); await page.waitForTimeout(60);
  await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:6})]; AWAY(d,d.sc.men[0],{reg:'home',pos:'ANY',fo:'ready',wk:8}); const f=scFinds(d).filter(f=>mgFind(d,f.pid).club)[0]; f.rv={cid:mgAiClubs(d).find(c=>c!==mgFind(d,f.pid).club).id,to:absDay(d)+9}; window.PID=f.pid; return RAISE('rival',MOM_CAN.rival(d)); })()`);
  await page.click('#trainModal [data-mom="0"]'); await page.waitForTimeout(80); await page.click('#trainModal [data-mom="go"]'); await page.waitForTimeout(150);
  const bid = await page.evaluate(() => document.querySelector('#bldgPanel.show') ? document.querySelector('#bldgPanel').innerText.replace(/\s+/g, ' ') : ''), sel = await K('MGUI.sel===PID'); await K('hideBldg()');
  info(w + ', another club after him: ' + JSON.stringify({ a, b: b && b.t, gone, sel, bid: bid.slice(0, 80) }));
  ok(a && /are watching/.test(a.t) && a.n === 4 && a.men >= 2 && a.fits && b && b.fits && gone === 'true,true,1' && sel && /TRANSFERS/.test(bid) && /MAKE A BID/.test(bid), w + ': another club after one of your finds: four choices; let go, he’s theirs; BID NOW opens Transfers on him');
}
await K(`(()=>{ window.__momOff=true; return 1; })()`);

// --- Transfers' own SCOUT ------------------------------------------------------------------------------------------------------------------
await page.setViewportSize({ width: 844, height: 390 });
await K(`(()=>{ FRESH(); renderHub(); openBuilding('market'); return 1; })()`); await page.click('#bpTabs .bpTab[data-tab="Buy"]'); await page.click('#bpBody .laRow >> nth=1'); await page.waitForTimeout(60);
r = await K(`[MGUI.sel,scHome(CAREER.data).length]`);
const txt = await page.evaluate(() => [...document.querySelectorAll('#bpBody .laActs .tplBtn, #bpBody .laActs button')].map(b => b.innerText.replace(/\s+/g, ' ')).join('|'));
const has = await page.$('#bpBody [data-mg="scout"]'); if(has) await has.click(); await page.waitForTimeout(80);
const after = await K(`(()=>{ const d=CAREER.data, s=scMen(d).find(x=>x.job); return [scHome(d).length,s&&s.job.k,s&&s.job.pid,s&&s.job.to-absDay(d)]; })()`);
info('from Transfers: ' + JSON.stringify(r) + ' ' + txt + ' -> ' + JSON.stringify(after));
ok(/SCOUT · /.test(txt) && after[0] === r[1] - 1 && after[1] === 'chk' && after[2] === r[0] && after[3] >= 6 && after[3] <= 8, 'SCOUT in Transfers sends a scout to look at him: back in a week');
ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
