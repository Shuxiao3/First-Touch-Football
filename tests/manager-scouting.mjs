// FOOTBALL CLASSIC, SCOUTING (v400; v384's trips before): player scouts who find men for you week after week, for their wage
// and nothing else, and one who watches whoever you play next. Who they are; what they find and how far out they can be; a
// closer look; replacing one you have; a rival after the same man; what the opponent scout saw, and a plan from it; a career
// from before. On a copy the test can reach: the rules by themselves, then the four tabs tapped as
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
  window.MAN=(d,o)=>Object.assign(scMake(d,'net',5),{ty:'net',r:5,eye:[1,1,1,1],look:{pos:'ANY',fo:'ready'},pg:0,right:[2,4]},JSON.parse(JSON.stringify(o||{})));
  window.OPP=(d,o)=>{ const s=Object.assign(scMakeOp(d,'tape'),{r:5,eye:[2,2,2],on:absDay(d)-9},JSON.parse(JSON.stringify(o||{}))); d.sc.op=s; return s; };
  // (n of them found by him, what he's looking for as he is)
  window.FIND=(d,s,n)=>{ for(let i=0;i<n;i++){ const p=scSpot(d,s); if(p) scNew(d,s,p,scLearn(d,s)); } return scFinds(d); };
  // (a day at a time, its game played when there's one)
  window.STEP=d=>{ delete d.mom; if((d.wday||'mon')!=='mon') mgPlayGame(d,null,null,true); else mgDay(d); }; return 1; })()`);

// --- the scouts ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); o.max=[0,1,2,3].map(l=>{ d.lv.scouting=l; return scMax(d); }); d.lv.scouting=2; o.men=scMen(d).length; o.op=scOp(d);
  for(const op of [false,true]){ const C=scCands(d,op); o['c'+(+op)]=[C.length,new Set(C.map(x=>x.ty)).size,C===scCands(d,op)]; for(const x of C){ x.r=3; x.wage=300; } }
  o.full=scHire(d,scCands(d)[0].id); const b0=d.budget, mine=scMen(d)[1]; mine.look={pos:'STK',fo:'young'}; const c=scCands(d)[0], w=mine.wage; o.rep=scHire(d,c.id,mine.id); o.cost=[b0-d.budget,w*4]; o.now=[scMen(d).length,scMen(d).includes(c),scMen(d).includes(mine),c.look.pos+c.look.fo];
  const q=scCands(d,true)[0]; o.opp=scHire(d,q.id); o.is=scOp(d)===q; const q2=scCands(d,true)[0], b1=d.budget; o.opp2=scHire(d,q2.id); o.is2=[scOp(d)===q2,b1-d.budget===q.wage*4]; o.pay=[computeFinance(d).wageWk??-1]; const wg=scAll(d).reduce((a,s)=>a+s.wage,0); d.sc.men=[]; d.sc.op=null; o.pay.push((computeFinance(d).wageWk??-1)+wg);
  return o; })()`);
info('the scouts: ' + JSON.stringify(r));
ok(r.max.join() === '0,1,2,3' && r.men === 2 && !r.op && r.c0.join() === '3,3,true' && r.c1.join() === '3,3,true' && !!r.full, 'a player scout for each level of the building, up to three, and a place for an opponent scout; three different men of each to hire');
ok(!r.rep && r.cost[0] === r.cost[1] && r.now.join() === '2,true,false,STKyoung' && !r.opp && r.is && !r.opp2 && r.is2.join() === 'true,true' && r.pay[0] === r.pay[1], 'one hired in the place of one you have: the other goes with four weeks’ wages, and the new one looks for what he was looking for; the same for the opponent scout; all of them on the wage bill');

// --- what they find --------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); d.sc.men=[MAN(d,{pg:2.2})]; d.sc.hd=absDay(d)-7; const b0=d.budget; o.got=scHand(d).length; o.paid=b0-d.budget; o.pile=pileLeft(d).filter(x=>x.k==='scout').length; o.again=scHand(d).length;
  // over a year of it: a poor one, a fine one; two of them; one with a closer look to do finds nobody
  const yr=L=>{ let n=0; for(let k=0;k<4;k++){ d=FRESH(); d.sc.men=L.map(m=>MAN(d,m)); d.sc.hd=absDay(d); for(let w=0;w<30;w++){ d.sc.hd=absDay(d)-7; n+=scHand(d).length; d.sc.finds=[]; } } return +(n/120).toFixed(2); };
  o.poor=yr([{r:2}]); o.fine=yr([{r:9}]); o.two=yr([{r:9},{r:9}]); o.busy=yr([{r:9,job:{k:'chk',pid:1,to:1e9}}]);
  const run=(m,N)=>{ const L=[]; for(let i=0;i<(N||12);i++){ d=FRESH(); d.sc.men=[MAN(d,m)]; for(const f of FIND(d,d.sc.men[0],6)) L.push([mgFind(d,f.pid).p,f]); } return L; };
  o.cb=run({look:{pos:'CB',fo:'ready'}}).filter(x=>natPos(x[0])!=='CB').length; o.young=Math.max(...run({look:{pos:'ANY',fo:'young'}}).map(x=>x[0].age||25));
  const mean=L=>+(L.reduce((a,b)=>a+b,0)/Math.max(1,L.length)).toFixed(2), pot=ty=>mean(run({ty,r:5,look:{pos:'ANY',fo:'young'}},30).map(x=>x[1].pe)), rt=ty=>mean(run({ty,r:5},30).map(x=>x[1].e[0]-x[0].ovr));
  o.pot={dream:pot('dream'),old:pot('old'),hard:pot('hard')}; o.rt={old:rt('old'),hard:rt('hard')}; return o; })()`);
info('what they find: ' + JSON.stringify(r));
ok(r.got === 2 && r.paid === 0 && r.pile === 1 && r.again === 0 && r.poor > 0.1 && r.fine > r.poor * 2 && r.two > r.fine * 1.6 && r.busy === 0, 'nobody goes anywhere and nothing’s paid but wages: once a week what they’ve found, one paper; a good one finds ' + r.fine + ' a week, a poor one ' + r.poor + ', two of them ' + r.two + ', one with a closer look to do none');
ok(r.cb === 0 && r.young <= 21 && r.pot.dream > 3 && r.pot.dream > r.pot.old + 2.5 && r.pot.hard < r.pot.old - 2 && r.rt.hard < r.rt.old - 1, 'they look for what you tell them: the position, 21 or under for YOUNG; a Dreamer makes a lad’s potential ' + r.pot.dream + ' too high, one who’s Hard to please ' + -r.pot.hard + ' too low');

// --- how far out he is ---------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const go=(m,N)=>{ let e=0,n=0,inn=0,lim=0; for(let i=0;i<N;i++){ const d=FRESH(); d.sc.men=[MAN(d,m)]; const s=d.sc.men[0]; lim=scOff(s); for(const f of FIND(d,s,7)){ const p=mgFind(d,f.pid).p, q=scRange(f); if(f.k[0]>=3) continue; n++; e+=Math.abs(f.e[0]-p.ovr); if(p.ovr>=q[0]-1&&p.ovr<=q[1]+1) inn++; } } return {off:lim,mean:+(e/n).toFixed(2),inside:+(inn/n).toFixed(2)}; };
  o.poor=go({r:1.5,ty:'net'},30); o.fine=go({r:9,ty:'old'},30);
  // what the list says of a man who's only been seen once
  const d=FRESH(); d.sc.men=[MAN(d,{r:5})]; FIND(d,d.sc.men[0],12); let two=0, q=0, ex=0; for(const f of scFinds(d)){ const p=mgFind(d,f.pid).p, k=scK(d,f,p); if(k[0]<3){ if(/[–-]/.test(scRtT(f,p,k))) two++; else ex++; } if(k[1]===0&&scPoT(f,p,k)==='?') q++; else if(k[1]===0) ex++; } o.say=[two,q,ex]; return o; })()`);
info('how far out: ' + JSON.stringify(r));
ok(r.poor.off > r.fine.off && r.poor.mean > r.fine.mean + 0.5 && r.poor.inside > 0.75 && r.fine.inside > 0.75 && r.say[0] > 0 && r.say[2] === 0,
  'a poor scout is out by ' + r.poor.mean + ' on average (±' + r.poor.off + ' at most), a fine one by ' + r.fine.mean + ' (±' + r.fine.off + '); his rating is a range until he’s known, his potential a ? until somebody has looked');

// --- a closer look, a rival, a new season ---------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); d.sc.men=[MAN(d,{r:6}),MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); let f=scFinds(d)[0], p=mgFind(d,f.pid).p; f.k=[1,0,1,0]; const b0=d.budget; o.err=scCheck(d,f.pid,1); o.cost=b0-d.budget; o.in=scDays(MAN(d,{r:6})); o.busy=scHome(d).length; const s=scMen(d).find(x=>x.job); let n=0; const t0=absDay(d); while(s.job&&n++<40){ delete f.rv; STEP(d); } o.days=absDay(d)-t0; f=scFind(d,p.id); o.k=f&&f.k; o.pot=f&&scPoT(f,p,scK(d,f,p)); o.cap=f&&(()=>{ f.k[1]=2; return scCheck(d,f.pid,1); })();
  // a rival: gone when his time is up, unless you've a bid in
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); f=scFinds(d)[0]; const cl=mgAiClubs(d).find(x=>x!==mgFind(d,f.pid).club&&x.tier===d.tier); cl.budget=9e7; f.rv={cid:cl.id,to:absDay(d)}; const pid=f.pid, R=Math.random; Math.random=()=>0.9; scRivalDue(d,f); Math.random=R; o.lost=[!scFind(d,pid),mgFind(d,pid).club===cl,scLog(d).lost.length];
  // the summer: only the watched ones stay
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); const w=scFinds(d)[0].pid; scFinds(d)[0].w=1; const n0=scFinds(d).length; scSeason(d); o.sum=[n0,scFinds(d).length,scFinds(d)[0]&&scFinds(d)[0].pid===w];
  // signed: counted by how he turned out
  d=FRESH(); d.sc.men=[MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); f=scFinds(d)[0]; p=mgFind(d,f.pid).p; f.e[0]=p.ovr+5; delete f.j; const g0=d.sc.men[0].right.slice(); scGot(d,p); o.got=[scLog(d).poor.length,!scFind(d,p.id),d.sc.men[0].right[1]-g0[1],d.sc.men[0].right[0]-g0[0]]; return o; })()`);
info('looks, rivals, summers: ' + JSON.stringify(r));
ok(!r.err && r.cost === 0 && r.busy === 1 && r.in === 5 && r.days >= 5 && r.days <= 7 && r.k && r.k[1] >= 1 && r.pot !== '?' && !!r.cap,
  'CHECK NEXT: ' + r.days + ' days and nothing to pay to know his potential (' + r.pot + '), as far as a scout that good can tell');
ok(r.lost.join() === 'true,true,1' && r.sum[0] > 1 && r.sum[1] === 1 && r.sum[2] && r.got.join() === '1,true,1,0',
  'a man somebody else wants goes to them when their time is up; in the summer only the ones you WATCH stay on the list; one who’s five worse than he was told counts against his scout');

// --- the next game ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); o.days=[2,5,9].map(x=>{ d=FRESH(); d.sc.nx=null; OPP(d,{r:x}); let n=0; while(!scNx(d)&&n<9&&(d.wday||'mon')==='mon'){ delete d.mom; mgDay(d); n++; } return n; }); d=FRESH(); d.sc.nx=null; d.sc.op=null; let n=0; while(!scNx(d)&&n<5&&(d.wday||'mon')==='mon'){ mgDay(d); n++; } o.nobody=!!scNx(d);
  // what he says of them, by how good he is with each
  const g=mgNextGame(d), T=e=>{ OPP(d,{r:5,eye:e}); d.sc.nx.rep=0; d.sc.nx.on=absDay(d)-9; scNx(d); return scSaw(d); }; const A=T([3,3,3]), B=T([0,0,0]), X=scNine(d), O=X.L.filter(q=>q.sl), D=O.filter(q=>q.sl.role==='DEF'); o.nine=[X.L.length,X.c.id===g.opp,A.N.opp===g.opp]; o.n=[A.dan.length,A.weak.length,B.dan.length,B.weak.length];
  o.best=[A.dan[0].at>=Math.max(...O.map(q=>q.at))-3,A.weak[0].gd<=Math.min(...D.map(q=>q.gd))+3,A.weak.every(q=>q.sl.role==='DEF')]; const w=A.weak[0].sl.x; o.side=w<36?A.side===-1:w>64?A.side===1:!A.ov.length?A.side===0:true; o.same=JSON.stringify(T([3,3,3]).dan.map(q=>q.p.id))===JSON.stringify(A.dan.map(q=>q.p.id)); o.ov=[scGoes({style:'wing'},{p:{style:'boxtobox',pos:'FB'},sl:{role:'DEF',x:20}}),scGoes(X.c,{p:{style:'wingback'},sl:{role:'DEF',x:20}}),scGoes(X.c,{p:{style:'wingback'},sl:{role:'MID',x:20}})];
  const P=o=>{ Object.assign(d.sc.nx,{tgt:[],wat:[],dbl:null,mrk:null},o); return +scLift(d,d.clubId,g.opp).toFixed(3); }, dn=A.dan[0].p.id, wk=A.weak[0].p.id, tame=O.slice().sort((a,b)=>a.at-b.at)[0].p.id;
  o.lift=[P({}),P({tgt:[wk]}),P({wat:[dn]}),P({dbl:dn}),P({mrk:dn}),P({tgt:[wk],wat:[dn],dbl:dn,mrk:(A.dan[1]||A.dan[0]).p.id}),P({dbl:tame}),+scLift(d,g.opp,d.clubId)]; P({tgt:[wk],dbl:dn}); d.sc.nx.opp='zz'; o.other=scLift(d,d.clubId,g.opp); return o; })()`);
info('the next game: ' + JSON.stringify(r));
ok(r.days.every(x => x >= 1 && x <= 4) && r.days[2] <= r.days[0] && !r.nobody && r.nine.join() === '9,true,true' && r.n[0] > r.n[2] && r.n[1] >= r.n[3] && r.best.every(Boolean) && r.side && r.same && r.ov[1] && !r.ov[2],
  'an opponent scout has whoever you play next ready in ' + r.days[2] + ' to ' + r.days[0] + ' days: the men to watch, the weak ones at the back and the side to go down; a better eye names more of them; nobody hired, nothing known');
ok(r.lift[0] === 0 && r.lift.slice(1, 5).every(x => x > 0) && r.lift[3] > r.lift[2] && r.lift[5] > r.lift[3] && r.lift[5] < 1 && r.lift[6] < r.lift[3] && r.lift[7] === 0 && r.other === 0,
  'the men you pick out count in a game played for you too: their weak man targeted, their best watched, doubled or marked, all of it more (' + r.lift.slice(1, 6).join(', ') + '); the wrong man doubled less (' + r.lift[6] + '); nothing for them, nor in any other game');

// --- a career from before v400 ------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), old=(j)=>{ const s=MAN(d); delete s.look; s.kn={home:3}; if(j) s.job=j; return s; }; d.lv.scouting=2; d.sc.men=[old({k:'watch',on:1}),old({k:'trip',reg:'north',pos:'STK',fo:'young',wk:4,to:9e5}),old({k:'chk',pid:1,part:1,to:9e5,c:3000})]; d.sc.op=null; const w=d.sc.men[0].name; delete d.m400; mgMigrate(d); o.men=scMen(d).map(s=>[s.look.pos,s.look.fo,s.job?s.job.k:'',!!s.kn]); o.op=scOp(d)&&scOp(d).name===w&&scOp(d).k; o.in=scMen(d).length<=scMax(d); return o; })()`);
info('from before: ' + JSON.stringify(r));
ok(r.op === 'opp' && r.in && JSON.stringify(r.men) === '[["STK","young","",false],["ANY","ready","chk",false]]', 'a career from before: whoever was watching your next opponent is the opponent scout; one on a trip is home, still looking for what he was; a closer look goes on');

// --- a season of it at random -----------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={bad:[]}, d=FRESH(); OPP(d); let n=0, f=0, mx=0; for(let i=0;i<330&&d.phase!=='review';i++){ if((d.wday||'mon')!=='mon'){ STEP(d); continue; } for(const s of scHome(d)) if(Math.random()<.1) s.look={pos:mgPick(SC_POS),fo:mgPick(SC_FO)}; const x=mgPick(scFinds(d)); if(x&&Math.random()<.1) scCheck(d,x.pid,mgPick([0,1,2,3])); d.budget=5e6; STEP(d); n++; mx=Math.max(mx,scFinds(d).length); for(const s of scMen(d)) if(s.job&&s.job.to!=null&&s.job.to<absDay(d)-3) o.bad.push('late '+s.name); for(const y of scFinds(d)) if(!mgFind(d,y.pid)) o.bad.push('ghost'); } o.n=[n,scLog(d).n,mx,scLog(d).lost.length,JSON.stringify(d.sc).length]; o.bad=o.bad.slice(0,4); return o; })()`);
info('a season: ' + JSON.stringify(r));
ok(!r.bad.length && r.n[1] > 5 && r.n[1] < 90 && r.n[2] <= 30 && r.n[4] < 12000, 'a season of it at random: ' + r.n[1] + ' men found, ' + r.n[3] + ' lost to others, nobody stuck away, ' + r.n[4] + ' characters saved');

// --- tapped -----------------------------------------------------------------------------------------------------------------------------
const tap = async (a, v, x) => { await page.click('#bldgPanel [data-mg="' + (x || 'sc') + '"][data-a="' + a + '"]' + (v == null ? '' : '[data-v="' + v + '"]') + ' >> nth=0', { timeout: 3000 }); await page.waitForTimeout(40); };
const tab = async t => { await page.click('#bpTabs .bpTab[data-tab="' + t + '"]', { timeout: 3000 }); await page.waitForTimeout(40); };
const card = () => page.evaluate(() => (document.querySelector('#bpBody .laCard, #bpBody .opP .shSide') || { innerText: '' }).innerText.replace(/\s+/g, ' '));
const fits = () => page.evaluate(() => { const b = document.querySelector('#bpBody .laR, #bpBody .opP .shSide'), R = b.getBoundingClientRect(), t = [...document.querySelectorAll('#bpTabs .bpTab')].pop().getBoundingClientRect(), o = []; if(t.right > innerWidth) o.push('tabs ' + Math.round(t.right)); for(const e of b.querySelectorAll('.tplBtn, .laBox, .laChip, .scT, .opR, .opHd')){ const f = e.closest('.swF'); if(f && +f.dataset.f !== [...f.querySelectorAll('.swP')].indexOf(e.closest('.swP'))) continue; const r = e.getBoundingClientRect(); if(r.width && (r.bottom > R.bottom + 1 || r.right > R.right + 1)) o.push((e.innerText || '').slice(0, 20) + ' ' + Math.round(r.bottom - R.bottom)); } return o; });
const bad = []; let P = {};
for(const [w, h] of [[844, 390], [740, 360], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:5}),MAN(d,{r:6})]; d.sc.op=null; d.sc.nx=null; FIND(d,d.sc.men[0],9); for(const f of scFinds(d)){ f.k=[1,0,1,0]; const p=mgFind(d,f.pid).p; if(d.known) delete d.known[p.id]; delete p.kn; } for(const op of [false,true]) for(const c of scCands(d,op)){ c.r=Math.min(c.r,4); c.wage=300; } MGUI.sw={}; tacPhase='atk'; MGUI.opm=null; curTab.scouting='Scouts'; renderHub(); openBuilding('scouting'); return 1; })()`);
  const look = async n => { const o = await fits(); if(o.length) bad.push(w + ' ' + n + ': ' + o.slice(0, 3).join('; ')); };
  const turn = async () => { await page.click('#bpBody .swHd', { timeout: 3000 }); await page.waitForTimeout(40); };
  await look('scouts'); P.rowsS = await page.evaluate(() => document.querySelector('#bpBody .laL').innerText.replace(/\s+/g, ' ')); const id = await K(`scMen(CAREER.data)[0].id`);
  await tap('s', id); await look('looking for'); await tap('lk', 'pos:STK'); await tap('lk', 'fo:young'); P.look = await K(`(()=>{ const l=scMen(CAREER.data)[0].look; return l.pos+','+l.fo; })()`); await turn(); await look('how good'); P.good = await card(); await turn(); await look('his way'); P.way = await card();
  await tap('rep', id); await look('instead'); P.cands = await page.$$eval('#bpBody .laL .laRow', x => x.length); await page.click('#bpBody .laL .laRow >> nth=2'); await page.waitForTimeout(40); await look('candidate'); await tap('hire'); P.sure = await card(); await tap('hire'); P.men = await K(`[scMen(CAREER.data).length,!scBy(CAREER.data,${id}),scMen(CAREER.data)[1].look.pos].join()`);
  await tap('s', ''); await tap('new', 'opp'); await look('opponent scouts'); await tap('hire'); P.op = await K(`!!scOp(CAREER.data)`); await look('the opponent scout'); P.opc = await card(); await tap('fire'); P.sure2 = await card(); await tap('fire'); P.op2 = await K(`!!scOp(CAREER.data)`);
  await tab('Finds'); await look('finds'); P.rows = await page.$$eval('#bpBody .laRow', x => x.length); P.n = await K(`scFinds(CAREER.data).length`);
  await tap('fl', 'new'); await tap('fl', ''); const f = await K(`(()=>{ const d=CAREER.data; return scFinds(d).find(f=>scK(d,f,mgFind(d,f.pid).p)[1]<2&&scK(d,f,mgFind(d,f.pid).p)[0]<3).pid; })()`); await tap('f', f); await look('man'); P.man = await card();
  await tap('w', f); P.w = await K(`!!scFind(CAREER.data,${f}).w`); await tap('cmp', 1); await look('compare'); P.cmp = await card(); await tap('cmp', ''); await tap('pt', 1); await look('check'); await tap('chk', 1); P.chk = await K(`(()=>{ const s=scChkBy(CAREER.data,${f}); return s&&s.job.part; })()`); await look('checking');
  await page.click('#bpBody .a7Nm[data-mside]'); await page.waitForTimeout(60); P.full = await page.evaluate(() => /BACK/.test(document.querySelector('#bpBody').innerText) && /PERSONALITY/.test(document.querySelector('#bpBody').innerText)); 
  await tab('Next game'); await look('nobody watching'); P.hire = await card();
  await K(`(()=>{ const d=CAREER.data; OPP(d,{r:8,eye:[3,3,3]}); d.sc.nx.on=absDay(d)-9; return 1; })()`); await tab('Next game'); await look('attacking'); P.atk = await card(); const W = await K(`(()=>{ const W=scSaw(CAREER.data); return [W.weak[0].p.id,W.dan.map(q=>q.p.id)]; })()`);
  const eye = async (k, id) => { await page.click('#bpBody [data-eyt="' + k + '"][data-eyid="' + id + '"] >> nth=0'); await page.waitForTimeout(40); }, N = () => K(`(()=>{ const N=CAREER.data.sc.nx; return [N.tgt.length,N.wat.length,N.dbl,N.mrk].join(); })()`);
  await eye('tgt', W[0]); P.p1 = await N(); P.ic = await page.$$eval('#bpBody .opMan .opIs', x => x.length); await eye('tgt', W[0]); P.p0 = await N(); await turn(); await look('their nine'); P.nine = await page.$$eval('#bpBody .opL:not(.big) .opR', x => x.length); await turn();
  await page.click('#bpBody .opP [data-ctphase="def"]'); await page.waitForTimeout(60); await look('defending'); P.def = await card(); P.red = await page.$$eval('#bpBody .opMan.dan', x => x.length); await page.click('#bpBody .opMan[data-opm="' + W[1][0] + '"]'); await page.waitForTimeout(60); await look('danger man'); P.dm = await card(); for(const k of ['wat', 'dbl', 'mrk']) await eye(k, W[1][0]); await look('picked'); P.mk = await N() === [0, 1, W[1][0], W[1][0]].join(); await page.click('#bpBody .opHd .a7Back'); await page.waitForTimeout(40);
  await tab('Building'); await look('levels'); P.lv = await page.evaluate(() => document.querySelector('#bpBody').innerText.replace(/\s+/g, ' ')); await tab('Finds'); await tap('f', f); await tap('bid', f); P.bid = await page.evaluate(() => (document.querySelector('#bldgPanel').innerText.match(/TRANSFERS/) || [''])[0]);
  const c = (x, n) => (x || '').slice(0, n); info(w + ': ' + JSON.stringify({ ...P, rowsS: c(P.rowsS, 120), good: c(P.good, 90), way: c(P.way, 90), sure: P.sure.slice(-40), sure2: P.sure2.slice(-40), opc: c(P.opc, 60), man: c(P.man, 80), cmp: c(P.cmp, 60), hire: P.hire.slice(-30), atk: c(P.atk, 80), def: c(P.def, 80), dm: c(P.dm, 60), lv: c(P.lv, 60) }));
  ok(!/[$]/.test(P.rowsS) && P.look === 'STK,young' && /HOW GOOD/.test(P.good) && /HIS WAY/.test(P.way) && P.cands === 4 && /SURE\?/.test(P.sure) && P.men === '2,true,STK', w + ': tapped: what he looks for set on his card, its faces turned, and another hired in his place (two taps), looking for the same');
  ok(P.op && /WATCHING/.test(P.opc) && /SURE\?/.test(P.sure2) && !P.op2, w + ': an opponent scout hired, and let go');
  ok(P.rows === P.n && P.n > 0 && P.w && P.chk === 1 && P.full && /THEY WANT|NO CLUB/.test(P.man) && /BID|SIGN HIM/.test(P.cmp) && P.bid === 'TRANSFERS', w + ': the finds: watched, compared, his potential checked, the full card from his name, BID opens Transfers');
  ok(/HIRE A SCOUT/.test(P.hire) && /GO (DOWN YOUR (LEFT|RIGHT)|THROUGH THE MIDDLE)/.test(P.atk) && /Weak:/.test(P.atk) && P.p1 === '1,0,,' && P.ic === 1 && P.p0 === '0,0,,' && P.nine === 9 && /WATCH/.test(P.def) && /Best:/.test(P.def) && P.red > 0 && /BEST AT/.test(P.dm) && P.mk && /Level 3/.test(P.lv), w + ': the next game both ways: who to go at and where, one made a target and dropped; who to watch, one tapped, watched, doubled and always marked');
}
ok(!bad.length, 'nothing runs out of its card or off the tabs on three phones' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));

// --- the decision it brings ---------------------------------------------------------------------------------------------------------------
await K(`(()=>{ window.RAISE=(k,m)=>{ const d=CAREER.data; d.wday='mon'; d.press=null; d.night=null; d.pile=[]; MGUI.money=null; hideBldg(); if(!m) return null; d.mom=Object.assign({k,w:d.weeks},m); _mom=null; window.__momOff=false; renderHub(); return momView(d).t; }; return 1; })()`);
const mome = () => page.evaluate(() => { const c = document.querySelector('#trainModal.on .momCard'); return c ? { t: c.querySelector('.momHd b').textContent, n: c.querySelectorAll('.momOs [data-mom]').length, men: c.querySelectorAll('.momSc .cardBody').length, all: c.innerText.replace(/\s+/g, ' '), fits: c.scrollHeight <= c.clientHeight + 1 && c.getBoundingClientRect().top >= 0 && c.getBoundingClientRect().bottom <= innerHeight + 1 } : null; });
for(const [w, h] of [[844, 390], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  r = await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); let L=scFinds(d).filter(f=>mgFind(d,f.pid).club); const f=L[0]; f.k=[2,0,1,0]; f.w=1; f.rv={cid:mgAiClubs(d).find(c=>c!==mgFind(d,f.pid).club&&c.players.length<MG_MAX&&c.budget>1e5).id,to:absDay(d)+9}; const m=MOM_CAN.rival(d); window.PID=f.pid; return [RAISE('rival',m),f.pid]; })()`);
  const a = await mome(); await page.click('#trainModal [data-mom="3"]'); await page.waitForTimeout(100); const b = await mome(), gone = await K(`[!scFind(CAREER.data,PID),!CAREER.data.mom,scLog(CAREER.data).lost.length].join()`); await page.click('#trainModal [data-mom="go"]'); await page.waitForTimeout(60);
  await K(`(()=>{ const d=FRESH(); d.sc.men=[MAN(d,{r:6})]; FIND(d,d.sc.men[0],9); const f=scFinds(d).filter(f=>mgFind(d,f.pid).club)[0]; f.rv={cid:mgAiClubs(d).find(c=>c!==mgFind(d,f.pid).club).id,to:absDay(d)+9}; window.PID=f.pid; return RAISE('rival',MOM_CAN.rival(d)); })()`);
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
ok(/(^|\|)SCOUT(\||$)/.test(txt) && after[0] === r[1] - 1 && after[1] === 'chk' && after[2] === r[0] && after[3] >= 3 && after[3] <= 7, 'SCOUT in Transfers has a scout look into him: ' + after[3] + ' days, nothing to pay');
ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
