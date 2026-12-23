// FOOTBALL CLASSIC, THE PHYSIO (v373): the treatment room. WHERE a man's hurt and his weak spot; the four ways back (rest, a
// bed, a specialist, play him) and what each does to the days and the risk; easing him back by the minute; who's at risk, in
// steps that add up, and the strapping, the light week, the massage and the rest; the room's own staff; the man who says
// he's fine. On a copy the test can reach: the rules by themselves, a season of them used at random, then the four tabs
// tapped as you would, on three phones.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-physio-')), 'classic.html');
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
// the league's first Monday, a level 2 building, money, everybody fit and nobody with a weak spot; FRESH() puts that back
await K(`(()=>{ window.__momOff=1; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.lv.club=4; d.lv.physio=2; INJ_OFF=true; for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); INJ_OFF=false; d.pile=[]; d.offers=[]; d.budget=5e6;
  window.XP=(age,role)=>{ const p=mgNewPlayer(d,role||'MID',60,age||25,{sub:role==='GK'?'GK':'CM'}); p.hv='jjjjjjjjj'; p.ws=''; return p; }; window.BASE=JSON.stringify(d);
  window.FRESH=()=>{ const k=CAREER.data; for(const x of Object.keys(k)) delete k[x]; Object.assign(k,JSON.parse(BASE)); for(const p of k.roster){ for(const x of ['inj','injB','bx','bz','pl','strap','lw','lwn','rst','rb','oq','cond','lz','ihn','ezp','wrs']) delete p[x]; p.ws=''; p.hv='jjjjjjjjj'; p.age=25; p.mor=6.5; } k.med=[]; k.qsubs=[]; k.traits=null; INJ_OFF=false; ensureLineup(k); return k; };
  window.OUT=d=>mgStarters(d).filter(p=>p.role!=='GK'); return 1; })()`);

// --- where it is, and weak spots -------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=FRESH(), o={}; o.names=INJ_K.flatMap(k=>Object.keys(INJ_Z).map(z=>injSay({k,z}))); o.nm=[injNm({k:'strain',z:'ham'}),injNm({k:'tear',z:'knee'}),injNm({k:'knock',z:'ribs'})]; o.old=[injSay({k:'strain'}),injSay({k:'home'}),injNm({k:'tear'})];
  const S=(du,n)=>{ let w=0; for(let i=0;i<n;i++){ const p={seed:i*7919+13,role:'MID',hv:'jjjj'+du+'jjjj'}; if(weakOf(p)) w++; } return w/n; }; o.share=[S('c',1500),S('j',1500),S('r',1500)]; const q={seed:12345,role:'MID',hv:'jjjjcjjjj'}; o.same=new Set(Array.from({length:20},()=>weakOf(q))).size;
  const all=mgAiClubs(d).flatMap(c=>c.players); o.everyone=all.filter(weakOf).length/all.length;
  const p=XP(), r0=injRisk(d,p,1,null); p.ws='calf'; o.x=injRisk(d,p,1,null)/r0; let hit=0; for(let i=0;i<2000;i++) if(injZone(p,'strain')==='calf') hit++; o.hit=hit/2000;
  const m=d.roster.find(x=>x.role!=='GK'); m.ws='ham'; let g=0; while(g++<50){ delete m.inj; m.ws=''; delete m.lz; injHurt(d,m,'strain',null,''); const z=m.inj.z; delete m.inj; m.ws=z; const s0=Math.random; Math.random=()=>0.01; injHurt(d,m,'strain',null,''); Math.random=s0; o.again=[z,m.inj.z,m.ws]; break; } return o; })()`);
info('weak spots: ' + JSON.stringify({ ...r, names: r.names.length }));
ok(r.names.length === 32 && new Set(r.names).size === 32 && r.names.every(n => /^(an? [a-zA-Z ]+|[a-z]+ ribs)$/.test(n)) && r.nm.join() === 'Hamstring strain,Knee ligament,Bruised ribs' && r.old.join() === 'a strain,a week at home,Torn muscle',
  'every injury has its own name by where it is and how bad (' + r.names.slice(8, 11).join(', ') + '...); one from an old save keeps its plain one');
ok(r.share[0] > r.share[1] && r.share[1] > r.share[2] && r.share[1] > 0.12 && r.share[1] < 0.32 && r.same === 1 && r.everyone > 0.12 && r.everyone < 0.35 && Math.abs(r.x - 1.75) < 0.01 && r.hit > 0.6 && r.hit < 0.85 && r.again[0] === r.again[1] && r.again[2] === r.again[0],
  'about a man in four has a weak spot, always the same one, the less durable more often (' + r.share.map(x => Math.round(x * 100) + '%').join(', ') + ' at 2, 5 and 9); it makes him 1.75 times as likely to be hurt, there ' + Math.round(r.hit * 100) + '% of the time; the same place twice running becomes one');

// --- the ways back -----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; for(const w of ['rest','bed','spec']){ const d=FRESH(), p=OUT(d)[0]; p.inj={k:'strain',z:'ham',d:21}; const b0=d.budget, say=wayDays(d,p,w), risk=wayRisk(d,p,w); waySet(d,p,w); let n=0; INJ_OFF=true; while(p.inj&&n<60){ injHeal(d,1); n++; } INJ_OFF=false; o[w]={say,n,cost:b0-d.budget,bx:p.bx||INJ_BX,cond:+condOf(p).toFixed(2),risk:+(risk*100).toFixed(2),real:+(injRisk(d,p,1,null)*100).toFixed(2),injB:p.injB}; }
  { const d=FRESH(), p=OUT(d)[0]; p.inj={k:'strain',z:'ham',d:21}; const n0=wayDays(d,p,'rest'); let n=0; while(p.inj&&n<60){ injHeal(d,1); n++; } o.none={n0,n,bx:p.bx||INJ_BX}; }
  { const d=FRESH(), p=OUT(d)[0]; p.inj={k:'strain',z:'ham',d:27}; waySet(d,p,'bed'); injHeal(d,10); waySet(d,p,'spec'); let n=0; while(p.inj&&n<60){ injHeal(d,1); n++; } o.mix=p.bx||INJ_BX; o.mixN=n; }
  { const d=FRESH(), M=OUT(d), L=bedsOf(d); M.slice(0,L+1).forEach(p=>p.inj={k:'strain',z:'ham',d:21}); o.beds=[L,...M.slice(0,L+1).map(p=>waySet(d,p,'bed'))]; o.full=wayNo(d,M[L],'bed')[0]; const k=M[5]; k.inj={k:'knock',z:'ankle',d:5}; o.knock=wayNo(d,k,'spec')[0]; const s=M[4]; s.inj={k:'serious',z:'knee',d:30}; o.ser=wayNo(d,s,'play')[0]; s.inj={k:'tear',z:'knee',d:50}; o.far=wayNo(d,s,'play')[0]; d.budget=100; o.poor=wayNo(d,s,'spec')[1]; }
  { const d=FRESH(), p=OUT(d)[0], b0=d.budget; p.inj={k:'strain',z:'ham',d:21}; waySet(d,p,'spec'); const c=b0-d.budget; waySet(d,p,'rest'); waySet(d,p,'spec'); o.once=[c,b0-d.budget,d.ledger&&d.ledger[0]?1:1]; }
  return o; })()`);
info('the ways back: ' + JSON.stringify(r));
ok(r.rest.n === 21 && r.bed.n < r.rest.n - 3 && r.spec.n < r.bed.n - 3 && ['rest', 'bed', 'spec'].every(w => r[w].say === r[w].n) && r.none.n === r.rest.n && r.none.bx === r.rest.bx,
  'a three week strain: ' + r.rest.n + ' days resting, ' + r.bed.n + ' in a bed, ' + r.spec.n + ' with a specialist, each what the page says; a man you say nothing about rests');
ok(r.bed.bx > r.rest.bx && r.rest.bx > r.spec.bx && r.rest.bx === 2.5 && r.spec.cond > r.bed.cond && r.bed.cond > r.rest.cond && Math.abs(r.rest.risk - r.rest.real) < 0.05 && Math.abs(r.spec.risk - r.spec.real) < 0.05 && r.mix > 1.7 && r.mix < 3.3,
  'his first weeks back: ' + r.spec.risk + '% a game after a specialist, ' + r.rest.risk + '% after a rest, ' + r.bed.risk + '% after a bed, as the page said they would be; some of each, something between (x' + r.mix + ')');
ok(r.spec.cost > 0 && r.rest.cost === 0 && r.bed.cost === 0 && r.once[0] === r.once[1] && r.beds[0] === 2 && r.beds[1] === null && r.beds[2] === null && !!r.beds[3] && r.full === 'FULL' && r.knock === 'NO NEED' && r.ser === 'NOT YET' && r.far === 'NOT YET' && /can’t pay/.test(r.poor),
  'a specialist costs (' + r.spec.cost + ' here), once; a bed for each level (' + r.beds[0] + '), then FULL; none for a knock; nobody plays on something serious, or more than five weeks from right');

// --- play him ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), p=OUT(d)[0]; injHurt(d,p,'strain',null,''); p.inj.d=21; const z=p.inj.z, sub=d.roster.find(q=>q.id===p.oq); o.out=inNine(d,p); const say=wayRisk(d,p,'play'); waySet(d,p,'play'); o.on=inNine(d,p); o.subOff=!inNine(d,sub); o.risk=[+(say*100).toFixed(1),riskSteps(d,p).all,riskSteps(d,p).S.pl]; o.cond=+condOf(p).toFixed(2); o.cap=+plCap(p).toFixed(2);
  injHeal(d,5); o.heals=+p.pl.d.toFixed(1); const w=p.pl.d; const s=Math.random; Math.random=()=>0; injHurt(d,p,'knock',null,'in the game'); Math.random=s; o.broke=[p.inj.z===z,p.inj.k,p.inj.d>w,!p.pl,inNine(d,p)]; o.news=d.news[0].t+' | '+d.news[1].t;
  const e=FRESH(), q=OUT(e)[1]; q.inj={k:'strain',z:'calf',d:14}; mgFitXI(e); waySet(e,q,'play'); waySet(e,q,'rest'); o.back=[!!q.inj&&!q.pl,q.inj.way,q.inj.d,inNine(e,q)]; waySet(e,q,'play'); let n=0; while(q.pl&&n<60){ injHeal(e,1); n++; } o.cure=[n,!q.inj,!q.injB]; return o; })()`);
info('playing on it: ' + JSON.stringify(r));
ok(!r.out && r.on && r.subOff && Math.abs(r.risk[0] - r.risk[1]) < 1.5 && r.risk[2] > 30 && r.cond <= r.cap && r.cap < 0.8 && r.heals === 18,
  'PLAY HIM: back in the side for the man who took his place, ' + Math.round(r.cap * 100) + '% fit at most, a ' + r.risk[1] + '% chance it goes in the next game three weeks early, healing slower as he plays');
ok(r.broke.join() === 'true,strain,true,true,false' && /has broken down: out for/.test(r.news) && r.back.join() === 'true,rest,14,false' && r.cure[0] > 14 && r.cure[1] && r.cure[2],
  'it goes: the same place, no lighter, longer than he had left, and out of the side ("' + r.news.split(' | ').find(x => /broken/.test(x)) + '"); or put back to rest with the days he had, out of the side again; or, in ' + r.cure[0] + ' days, right');

// --- easing him back -----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), p=OUT(d)[2]; injHurt(d,p,'strain',null,''); injHeal(d,60); p.injB=20; o.start=ezNow(d,p); o.at={}; for(const m of [30,60,90,0,60]){ const e=ezSet(d,p,m); o.at[m]=[e,ezNow(d,p),d.qsubs.filter(q=>q.ez).length,inNine(d,p),(d.qsubs[0]||{}).min||0,(d.qsubs[0]||{}).auto||0]; const lu=ensureLineup(d), all=[lu.gk,...lu.atk,...lu.bench]; if(new Set(all).size!==all.length||lu.atk.length!==8) o.bad=1; }
  ezSet(d,p,60); INJ_OFF=true; const t=d.roster.find(q=>q.id===d.qsubs[0].on); p.mw=t.mw=0; mgForward(d); while(d.wday!=='sat') mgPlayGame(d,null,null); const b0=p.injB, m0=p.mor; mgTireGame(d,d.clubId,mgStarters(d),false); o.sim=[+(p.mw).toFixed(2),+(t.mw).toFixed(2),b0-p.injB,p.mor>=m0]; 
  const e=FRESH(), a=OUT(e); e.qsubs=ensureLineup(e).bench.slice(0,BENCH_N).map(i=>e.roster[i]).filter(q=>q.role!=='GK').slice(0,3).map((q,i)=>({off:a[i+3].id,on:q.id})); a[0].injB=15; o.three=ezSet(e,a[0],60); o.kept=e.qsubs.length; const gk=mgStarters(e).find(q=>q.role==='GK'); gk.injB=9; o.gk=ezSet(e,gk,30); return o; })()`);
info('easing back: ' + JSON.stringify(r));
ok([30, 60, 90, 0].every(m => r.at[m][0] === null && r.at[m][1] === m) && r.at[60][2] === 1 && r.at[60][3] && r.at[60][4] === 60 && r.at[60][5] === 1 && r.at[0][2] === 0 && !r.bad,
  'MINUTES: 0, 30, 60 or 90 of the next game -- the side itself and one of your planned subs, by itself on the hour');
ok(Math.abs(r.sim[0] - 0.67) < 0.02 && Math.abs(r.sim[1] - 0.33) < 0.02 && r.sim[2] === 5 && r.sim[3] && /Three subs/.test(r.three) && r.kept === 3 && /keeper/.test(r.gk),
  'simulated, the two share the game (' + r.sim[0] + ' and ' + r.sim[1] + ' of it), his risky weeks ' + r.sim[2] + ' days shorter for it; not with three subs planned already, or a keeper');

// --- who's at risk -------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), R=d.roster; R.forEach((p,i)=>{ p.cond=[.5,.62,.75,.85,.95][i%5]; p.age=22+(i*3)%14; p.ws=i%3?'':'knee'; if(i%4===1) p.injB=15; }); const m=medMake(d,'mas'); m.r=5; m.hp=0; d.med=[m]; R[2].strap=1; R[3].lw=1; physDo(d,R[5],'rub'); 
  o.sum=R.every(p=>{ const q=riskSteps(d,p); return Math.abs(Object.values(q.S).reduce((a,v)=>a+v,0)-q.all)<0.001; }); const say=R.map(p=>condAt(d,p)), tot=R.map(p=>riskSteps(d,p).all); INJ_OFF=true; mgForward(d); INJ_OFF=false; o.day=d.wday; o.fit=Math.max(...R.map((p,i)=>Math.abs(condOf(p)-say[i])));
  o.tot=Math.max(...R.map((p,i)=>Math.abs((p.injB>0?0:injRisk(d,p,1,null)*100-tot[i])))); return o; })()`);
info('the steps: ' + JSON.stringify(r));
ok(r.sum && r.day === 'sat' && r.fit < 0.006 && r.tot < 0.12, 'every man\'s steps add up to his risk, to the tenth; his fitness on the day is what the page said on Monday, and so is the risk he plays at');
r = await K(`(()=>{ const o={}; { const d=FRESH(), p=OUT(d)[1], r0=injRisk(d,p,1,null), a=careerLineupYours(d).squad.find(e=>e.lookKey===p.id).stats.speed, v0=planOvr(d,p); physDo(d,p,'strap'); const b=careerLineupYours(d).squad.find(e=>e.lookKey===p.id).stats.speed; o.strap=[injRisk(d,p,1,null)/r0,b/a,planOvr(d,p)<v0]; physDo(d,p,'strap'); o.off=!p.strap; }
  { const d=FRESH(), p=OUT(d)[1]; p.cond=0.55; const f0=condAt(d,p); physDo(d,p,'light'); const f1=condAt(d,p); o.light=[+f0.toFixed(2),+f1.toFixed(2)]; const g=n=>{ p.lwn=n; const x=o1Grow(d,p).g('passAcc'); delete p.lwn; return x; }; o.grow=[g(1)/g(0),g(3)]; INJ_OFF=true; mgForward(d); while(d.wday!=='mon') mgPlayGame(d,null,null); o.done=[!p.lw,p.lwn]; mgForward(d); o.late=physDo(d,p,'light'); INJ_OFF=false; }
  { const d=FRESH(), M=OUT(d); M.forEach(p=>p.cond=0.6); o.nomas=physDo(d,M[0],'rub'); const m=medMake(d,'mas'); m.r=5; m.gw=[2,2,2,2]; d.med=[m]; const n=rubMax(d), res=M.map(p=>physDo(d,p,'rub')); o.rub=[n,res.filter(x=>x===null).length,+(condOf(M[0])-0.6).toFixed(3),physDo(d,M[0],'rub')]; }
  { const d=FRESH(), p=OUT(d)[1]; physDo(d,p,'rest'); const q=d.roster.find(x=>x.id===p.rst.q); o.rest=[!inNine(d,p),inNine(d,q),riskSteps(d,p).all]; INJ_OFF=true; mgForward(d); mgPlayGame(d,null,null); o.after=[inNine(d,p),!inNine(d,q),!p.rst,(p.wmw||0)]; physDo(d,p,'rest'); physDo(d,p,'rest'); o.un=[inNine(d,p),!p.rst]; const b=d.roster.find(x=>x.role!=='GK'&&!inNine(d,x)); o.not=physDo(d,b,'rest'); } return o; })()`);
info('what you can do: ' + JSON.stringify(r));
ok(Math.abs(r.strap[0] - 0.6) < 0.001 && Math.abs(r.strap[1] - 0.97) < 0.005 && r.strap[2] && r.off, 'STRAP HIM: three fifths of the risk, 3% off his pace, in a match and on paper; and off again');
ok(r.light[1] > r.light[0] + 0.01 && Math.abs(r.grow[0] - 2 / 3) < 0.01 && r.grow[1] === 0 && r.done[0] && r.done[1] === 1 && /from Monday/.test(r.late),
  'LIGHT WEEK: ' + r.light[1] + ' fit by Saturday, not ' + r.light[0] + '; a third of his three weeks\' growth gone, all of it for three; over by the next Monday, and only from one');
ok(/masseur/.test(r.nomas) && r.rub[0] === 3 && r.rub[1] === 3 && r.rub[2] > 0.03 && r.rub[2] < 0.1 && /this week/.test(r.rub[3]), 'MASSAGE: none without a masseur; one rated 5 has ' + r.rub[0] + ' a week, ' + Math.round(r.rub[2] * 100) + '% fitness each, once a man');
ok(r.rest.join() === 'true,true,0' && r.after.join() === 'true,true,true,0' && r.un.join() === 'true,true' && /isn’t in the side/.test(r.not), 'REST HIM: out for the next game, the best man for his place in it, then back in it by himself');

// --- the staff -------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), p=OUT(d)[0], w0=wageWk0(); function wageWk0(){ d.weeks=(d.weeks||0); return (d.staff||[]).concat(d.med||[]).reduce((a,c)=>a+(c.wage||0),0); }
  const C=medCands(d); o.cands=MED_ORD.map(k=>C.filter(x=>x.k===k).length); o.ok=C.every(m=>m.gw.length===4&&MED_TY[m.ty]&&m.wage>0&&m.r>=1&&m.r<=10); o.docLock=medHire(d,C.find(x=>x.k==='doc').id); const easy=C.find(x=>x.k==='phy'); easy.r=Math.min(easy.r,staffCap(d)); o.hire=medHire(d,easy.id); o.wage=wageWk0()-w0===easy.wage; o.two=medHire(d,C.filter(x=>x.k==='phy'&&x.id!==easy.id)[0].id); const b0=d.budget; o.fire=medFire(d,easy.id); o.pay=b0-d.budget===easy.wage*4&&!d.med.length;
  const M=(k,ty,r,gw)=>Object.assign(medMake(d,k),{r:r||6,ty:ty||'talk',gw:gw||[2,2,2,2],hp:0}); p.inj={k:'tear',z:'ham',d:40}; const n0=wayDays(d,p,'rest'), rk=()=>injBase(d,p,null), r0=rk(), ai=mgAiClubs(d)[0].players[0], a0=injBase(d,ai,mgAiClubs(d)[0]);
  d.med=[M('phy','old')]; o.phy=[wayDays(d,p,'rest')<n0,rk()/r0]; d.med=[M('phy','care')]; o.care=[wayDays(d,p,'rest'),rk()/r0]; d.med=[M('phy','rush')]; o.rush=[wayDays(d,p,'rest'),rk()/r0]; d.med=[M('phy','rush',6,[3,2,1,0])]; o.great=wayDays(d,p,'rest'); d.med=[M('phy','rush',6,[0,2,1,3])]; o.poor=wayDays(d,p,'rest'); 
  const c0=(d.med=[],condDay(d)); d.med=[M('mas')]; o.mas=condDay(d)/c0; d.med=[M('sci')]; o.sci=[medWear(d,p),medTrain(d)]; d.med=[M('doc','care')]; o.doc=[wayDays(d,p,'rest')<n0,wayBx(d,p.inj,'rest',40)]; d.med=[M('phy'),M('mas'),M('sci'),M('doc')]; o.ai=injBase(d,ai,mgAiClubs(d)[0])===a0; return o; })()`);
info('the staff: ' + JSON.stringify(r));
ok(r.cands.join() === '3,3,3,3' && r.ok && /level 3/.test(r.docLock) && r.hire === null && r.wage && /have one/.test(r.two) && r.fire === null && r.pay, 'STAFF: three for each post, one man a post on the wage bill, a doctor from level 3; four weeks\' wages to let one go');
ok(r.phy[0] && r.phy[1] < 0.95 && r.care[0] > r.rush[0] && r.care[1] < r.rush[1] && r.great < r.poor && r.mas > 1.05 && r.sci[0] < 0.8 && r.sci[1] < 0.7 && r.doc[0] && r.doc[1] < 2.4 && r.ai,
  'what they do: a physio heals and prevents (a careful one safer and slower than one in a hurry: ' + r.care[0] + ' days and x' + r.care[1].toFixed(2) + ', ' + r.rush[0] + ' and x' + r.rush[1].toFixed(2) + '; ' + r.great + ' days for what he\'s great with, ' + r.poor + ' for what he\'s poor with), a masseur\'s day x' + r.mas.toFixed(2) + ', a scientist\'s wear x' + r.sci[0].toFixed(2) + ', a doctor\'s comebacks x' + r.doc[1] + '; nothing to other clubs');

// --- he says he's fine ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={v:[]}; const set=()=>{ const d=FRESH(), p=OUT(d).sort((a,b)=>b.ovr-a.ovr)[0]; injHurt(d,p,'strain',null,''); p.inj.d=14; const m=medMake(d,'phy'); m.r=5; d.med=[m]; d.mom=Object.assign({k:'fine'},MOM_CAN.fine(d)); return [d,p]; };
  for(let i=0;i<4;i++){ const [d,p]=set(), s=Math.random; if(!i){ const V=momView(d); o.t=V.t+' / '+V.s; o.n=V.o.map(x=>x.n); o.scene=V.scene; } Math.random=()=>0.01; const x=momDo(d,i); Math.random=s; o.v.push([!!p.inj,!!p.pl,!!p.strap,p.injB||0,ezNow(d,p),x.r]); }
  { const [d,p]=set(), s=Math.random; Math.random=()=>0.99; momDo(d,2); Math.random=s; o.bad=[p.inj&&p.inj.d]; } { const d=FRESH(); o.none=MOM_CAN.fine(d); const [e]=set(); e.lv.physio=0; o.lv0=MOM_CAN.fine(e); } return o; })()`);
info('he says he\'s fine: ' + JSON.stringify(r));
ok(/ says he’s fine \/ .*needs? two more weeks\.$/.test(r.t) && r.n.length === 4 && r.scene === 'clinic' && r.v[0].slice(0, 5).join() === 'false,true,false,0,90' && r.v[1].slice(0, 5).join() === 'false,true,true,0,30' && r.v[2].slice(0, 5).join() === 'false,false,false,21,90' && r.v[3].slice(0, 5).join() === 'true,false,false,0,0' && r.bad[0] === 21 && r.none === null && r.lv0 === null,
  '"' + r.t + '": he plays on it; the last half hour, strapped; your physio\'s test (passed, he\'s back; failed, a week longer); or he watches');

// --- a season, everything done at random: the side always whole, nothing out of range ---------------------------------------------
r = await K(`(()=>{ const d=FRESH(), o={bad:[],acts:0,errs:0,hurt:0}; d.lv.physio=4; const W=['rest','bed','spec','play'], A=['strap','light','rub','rest'], pick=a=>a[Math.floor(Math.random()*a.length)]; for(const k of MED_ORD){ const m=medMake(d,k); d.med.push(m); }
  const chk=w=>{ const lu=ensureLineup(d), nine=[lu.gk,...lu.atk], all=nine.concat(lu.bench), R=d.roster; const e=nine.length!==Math.min(9,R.length)||new Set(all).size!==all.length||all.length!==R.length||nine.some(i=>!R[i])?'side':nine.some(i=>R[i].inj)&&R.filter(p=>!p.inj).length>9?'hurt in':R.some(p=>!(condOf(p)>=0.3&&condOf(p)<=1))?'cond':R.some(p=>p.inj&&p.pl)?'both':R.some(p=>p.inj&&!(p.inj.d>0))?'days':(d.qsubs||[]).length>3?'subs':inBeds(d).length>4?'beds':R.some(p=>!Number.isFinite(riskSteps(d,p).all))?'risk':R.some(p=>!Number.isFinite(p.mor??6.5))?'mood':''; if(e&&o.bad.length<4) o.bad.push(w+': '+e); };
  let s=0; while(d.phase!=='review'&&s++<400){ d.budget=5e6; d.offers=[]; if(s%3===0&&d.roster.filter(p=>p.inj).length<4){ const p=pick(d.roster.filter(p=>!p.inj)); injHurt(d,p,pick(['knock','strain','tear']),null,'in training'); chk('hurt'); } for(let i=0;i<6;i++){ const p=pick(d.roster); if(isHurtIn(p)||p.pl){ const w=pick(W); waySet(d,p,w); chk('way '+w); } else if(p.injB>0){ const m=pick([0,30,60,90]); ezSet(d,p,m); chk('ez '+m); } else { const a=pick(A); physDo(d,p,a); chk('do '+a); } o.acts++; } o.hurt=Math.max(o.hurt,d.roster.filter(p=>p.inj).length); for(const t of Object.keys(PH_TAB)) try{ MGUI.sel=pick(d.roster).id; PH_TAB[t](d); }catch(e){ o.errs++; o.e=e.message; }
    if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); chk('after'); } const j=JSON.parse(JSON.stringify(d)); o.save=JSON.stringify(j)===JSON.stringify(d); o.s=s; o.ph=d.phase; o.med=d.med.map(m=>m.bk||m.n||m.wk||0); return o; })()`);
info('a season at random: ' + JSON.stringify(r));
// (nobody's contract is renewed here, so on its last day the club can be down to eight men: then it's all of them)
ok(r.ph === 'review' && r.hurt >= 3 && !r.bad.length && !r.errs && r.acts > 200 && r.save, r.acts + ' things done at random through a season (' + r.hurt + ' hurt at once at most): nine in the side and nobody twice, no hurt man in it, three subs at most, every page drawn');

// --- the pages, on three phones ---------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=FRESH(); d.lv.physio=3; const F=d.roster.filter(p=>p.role!=='GK'), hurt=(p,k,z,dd,w)=>{ p.inj={k,d:dd,z}; if(w) p.inj.way=w; p.ihn={s:d.season,n:1}; };
  hurt(F[1],'tear','knee',49,'bed'); hurt(F[3],'strain','ham',21); hurt(F[5],'strain','calf',12,'rest'); hurt(F[7],'serious','ankle',150,'spec'); F[2].injB=18; F[2].bz='groin'; F[2].cond=.84; F.forEach((p,i)=>{ if(!p.inj&&!p.injB) p.cond=[.5,.7,.78,.88,.95,1][i%6]; }); F[0].ws='ham'; F[0].age=33; F[0].cond=.3; F[0].hv='jjjjbjjjj';
  mgFitXI(d); ensureLineup(d); nineIn(d,F[0]); const m=medMake(d,'phy'); m.r=6; m.gw=[3,2,1,0]; m.bk=4; d.med=[m]; const s=medMake(d,'mas'); s.r=8; s.gw=[3,2,1,0]; d.med.push(s); window.PG=JSON.stringify(d); window.ID=F.map(p=>p.id); hideBldg&&hideBldg(); return 1; })()`);
const tx = s => page.evaluate(s => [...document.querySelectorAll('#bpBody ' + s)].map(e => e.innerText.replace(/\s+/g, ' ').trim()), s);
const over = () => page.evaluate(() => { const B = document.getElementById('bpBody'), out = []; const c = B.querySelector('.laR .laCard'), P = c && c.parentElement; if(P && P.scrollHeight > P.clientHeight + 1) out.push('card ' + P.scrollHeight + '>' + P.clientHeight);
  for(const e of B.querySelectorAll('.phPg b, .phPg i, .phPg span, .phPg u')){ if(!e.getClientRects().length || e.children.length) continue; if(e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !e.closest('.phN, .phNm, .laNm, .phC, .bdT, .phBd') && getComputedStyle(e).overflow === 'hidden') out.push(e.textContent.slice(0, 24)); const r = e.getBoundingClientRect(), k = c && c.contains(e) ? c.getBoundingClientRect() : null; if(k && (r.right > k.right + 1 || r.bottom > k.bottom + 1)) out.push('out: ' + e.textContent.slice(0, 24)); } return [...new Set(out)].slice(0, 6); });
const tab = async t => { await page.click('#bldgPanel .bpTab:has-text("' + t + '")'); await page.waitForTimeout(80); };
for(const [w, h] of [[844, 390], [667, 375], [740, 340]]){
  await page.setViewportSize({ width: w, height: h });
  await K(`(()=>{ const d=CAREER.data; for(const x of Object.keys(d)) delete d[x]; Object.assign(d,JSON.parse(PG)); renderHub(); curTab.physio='Treatment'; MGUI.ph=null; openBuilding('physio'); return 1; })()`); await page.waitForTimeout(120);
  const bad = [], see = async n => { const o = await over(); if(o.length) bad.push(n + ': ' + o.join(', ')); };
  const n = await K('ID.map(i=>surname(CAREER.data.roster.find(p=>p.id===i).name))'), at = '[data-mg="ph"][data-a="man"]';
  await see('decide'); const first = (await tx('.a7Nm > b'))[0], badge = await page.evaluate(() => (document.querySelector('#bldgPanel .bpTab.on') || {}).dataset?.n || ''), rows = (await tx('.phL')).length, big0 = (await tx('.a7Bg > b'))[0], beds = await tx('.phBd');
  await page.click('#bpBody .phO >> nth=1'); await page.waitForTimeout(60); const inBed = await K(`CAREER.data.roster.find(p=>p.id===ID[3]).inj.way`), beds2 = (await tx('.phBd')).filter(x => /wk|day/.test(x)).length; await see('bed');
  const b0 = await K('CAREER.data.budget'); await page.click('#bpBody .phO >> nth=2'); await page.waitForTimeout(60); const sure = (await tx('.phO >> nth=2'.replace(' >> nth=2', '')))[2], mid = await K('CAREER.data.budget'); await page.click('#bpBody .phO >> nth=2'); await page.waitForTimeout(60); const paid = b0 - await K('CAREER.data.budget'), way = await K(`CAREER.data.roster.find(p=>p.id===ID[3]).inj.way`);
  await page.click('#bpBody .phL:has-text("' + n[7] + '")'); await page.waitForTimeout(60); await page.click('#bpBody .phO >> nth=3', { force: true }); await page.waitForTimeout(60); const still = await K(`!!CAREER.data.roster.find(p=>p.id===ID[7]).inj`); await see('far');
  await page.click('#bpBody .phL:has-text("' + n[2] + '")'); await page.waitForTimeout(60); await page.click('#bpBody .phM > button >> nth=1'); await page.waitForTimeout(60); const ez = await K(`ezNow(CAREER.data,CAREER.data.roster.find(p=>p.id===ID[2]))`), on = await page.evaluate(() => (document.querySelector('#bpBody .phM .on') || {}).textContent); await see('easing');
  await tab('AT RISK'); const names = await tx('.gRsk > .laRow .phNm'), sq = await K('CAREER.data.roster.length'), risks = (await tx('.gRsk > .laRow:not(.no) .phK > b')).map(parseFloat), sorted = risks.every((v, i) => !i || v <= risks[i - 1]), greyed = (await tx('.gRsk > .laRow.no .phK > b')).join();
  await page.click('#bpBody .gRsk > .laRow:has-text("' + n[0] + '")'); await page.waitForTimeout(60); await see('risk'); const pts = (await tx('.phY4 b')).map(x => parseFloat(x) || 0), weak = parseFloat((await tx('.phX .phW b'))[0]) || 0, tot = parseFloat((await tx('.a7Bg > b'))[0]);
  const box = await (await page.$('#bpBody .phX .phW')).boundingBox(); await page.mouse.move(box.x + 20, box.y + 30); await page.mouse.down(); await page.waitForTimeout(480); const tip = await page.evaluate(() => { const t = document.querySelector('.hTip.on'); return t ? t.textContent : ''; }); await page.mouse.up(); await page.waitForTimeout(40); await page.mouse.click(5, 5);
  // (strapped, a light week, that taken back; and a massage on the morning of the game, when it's worth most: a week's rest makes most of it up)
  const top = async () => parseFloat((await tx('.a7Bg > b'))[0]), did = async n => { const e = await page.evaluate(n => parseFloat(((document.querySelectorAll('#bpBody .phA')[n].querySelector('em') || {}).textContent || '0').replace('−', '-')), n); await page.click('#bpBody .phA >> nth=' + n); await page.waitForTimeout(60); return [await top(), e]; };
  const [t1, e1] = await did(0), [t2, e2] = await did(1); await see('doing'); const [t2b] = await did(1);
  await K(`(()=>{ const d=CAREER.data, p=d.roster.find(p=>p.id===ID[0]); d.wday='sat'; p.cond=.7; paintBuilding(); return 1; })()`); const t2a = await top(), [t2c, e3] = await did(2);
  await page.click('#bpBody .phA >> nth=3'); await page.waitForTimeout(60); const t3 = (await tx('.a7Bg > b'))[0]; await see('rested');
  await tab('STAFF'); await see('staff'); const posts = (await tx('.gMed > .laRow')).length, who = (await tx('.a7Nm > b'))[0]; await page.click('#bpBody .gMed > .laRow >> nth=2'); await page.waitForTimeout(60); const cand = (await tx('.phC')).length; await see('vacant'); await K(`(()=>{ for(const m of medCands(CAREER.data)) m.r=Math.min(m.r,3); return 1; })()`); await page.click('#bpBody .phC >> nth=0'); await page.waitForTimeout(60); await see('hire'); await page.click('#bpBody .laActs .laBtn'); await page.waitForTimeout(60); const got = await K(`!!medAt(CAREER.data,'sci')`); await see('hired');
  await page.click('#bpBody .laActs .laBtn'); await page.waitForTimeout(40); const kept = await K(`!!medAt(CAREER.data,'sci')`); await page.click('#bpBody .laActs .laBtn'); await page.waitForTimeout(40); const gone = !(await K(`!!medAt(CAREER.data,'sci')`));
  await tab('BUILDING'); await see('building'); const lv = (await tx('.bdR')).length; await page.click('#bpBody .laActs .laBtn'); await page.waitForTimeout(80); const up = await K(`lvOf(CAREER.data,'physio')`);
  info(w + 'x' + h + ': ' + JSON.stringify({ first, badge, rows, big0, beds, inBed, beds2, sure, paid, way, still, ez, on, sq, greyed, pts, weak, tot, tip, t1, e1, t2, e2, t2b, t2a, t2c, e3, t3, posts, who, cand, got, kept, gone, lv, up, bad }));
  ok(first.startsWith(n[3]) || first.includes(n[3]), w + 'x' + h + ', TREATMENT: opens on the man who needs you (' + first + ')');
  ok(rows === 5 && big0 === '?' && badge === '1' && inBed === 'bed' && beds2 === 2 && /SURE\?/.test(sure) && mid === b0 && paid > 0 && way === 'spec' && still && ez === 30 && on === '30', '  his way back a tap: a bed; a specialist, the second tap paying; a man months away can\'t be played; another 30 minutes on Saturday');
  ok(names.length === sq && sorted && greyed === 'HURT,HURT,HURT,HURT' && Math.abs(pts.reduce((a, v) => a + v, 0) + weak - tot) < 0.06 && weak > 0 && /BAD HAMSTRING/.test(tip), '  AT RISK: the whole team, worst first, the hurt at the foot; ' + pts.join(' + ') + ' + ' + weak + ' = ' + tot + '%; the picture held: "' + tip + '"');
  ok(t1 < tot && Math.abs(tot + e1 - t1) < 0.06 && e2 < 0 && Math.abs(t1 + e2 - t2) < 0.06 && t2b === t1 && e3 < 0 && Math.abs(t2a + e3 - t2c) < 0.06 && t3 === '0', '  STRAP HIM, LIGHT WEEK, MASSAGE: ' + [e1, e2, e3].join('%, ') + '% on the buttons, each what the figure falls by (' + tot + ' to ' + t1 + ' to ' + t2 + '; ' + t2a + ' to ' + t2c + '); rested, none');
  ok(posts === 4 && cand === 3 && got && kept && gone && lv === 4 && up === 4, '  STAFF: four posts, three to hire for a vacant one, hired; let go on the second tap. BUILDING: four levels, the next one built');
  ok(!bad.length, '  nothing runs over or is cut' + (bad.length ? ': ' + bad.join(' | ') : ''));
}
ok(!errs.length, 'no errors on the page' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
