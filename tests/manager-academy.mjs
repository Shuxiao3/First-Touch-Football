// FOOTBALL CLASSIC, THE ACADEMY (v384): the lads, each with something to work on, a man of yours to learn from and a week
// (the academy, your first team, out on loan); intake day, who stays, who gets four weeks and who goes home; their own
// league; the staff; and who came through. On a copy the test can reach: the rules by themselves, two seasons at random,
// then the six tabs tapped as you would, on three phones.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-academy-')), 'classic.html');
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
// the league's first Monday, a level 2 building with three lads in it, all of the same age and mood; FRESH() puts that back
await K(`(()=>{ window.__momOff=1; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.lv.club=4; d.lv.market=1; bldUp(d,'academy'); d.lv.academy=2; acSettle(d); INJ_OFF=true; for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); d.pile=[]; d.offers=[]; d.budget=5e6; d.ast=[]; delete d.acand; d.ac={aim:'all'};
  d.youth=['CM','CB','STK'].map((pos,i)=>{ const p=mgNewPlayer(d,SUB_ROLE[pos],46-i,16,{sub:pos,pot:75}); p.y0=p.ovr; return p; }); window.BASE=JSON.stringify(d);
  window.FRESH=()=>{ const k=CAREER.data; for(const x of Object.keys(k)) delete k[x]; Object.assign(k,JSON.parse(BASE)); MGUI.ac=null; MGUI.sel=null; return k; };
  window.STEP=d=>{ delete d.mom; if((d.wday||'mon')!=='mon') mgPlayGame(d,null,null,true); else mgDay(d); }; window.TY=(c,t)=>{ c.yt=t; return c; }; return 1; })()`);

// --- a lad's plan ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; const d=FRESH(), p=d.youth[0]; const M=yMentors(d,p); o.men=[M.length,M.every(x=>(x[0].age||25)>=23&&x[1]>=1.02&&x[1]<=1.35),M[0][1]>=M[M.length-1][1]]; const g0=yRate(d,p); ySet(d,p,'ment',M[0][0].id); const g1=yRate(d,p); o.ment=[+g0.toFixed(2),+g1.toFixed(2)]; o.busy=yMentors(d,d.youth[1]).some(x=>x[0].id===M[0][0].id); ySet(d,p,'ment',M[0][0].id); o.off=!p.ment;
  // what he works on is what comes on
  const grow=(fo,N)=>{ const a={}; for(let i=0;i<N;i++){ FRESH(); const q=CAREER.data.youth[0]; if(fo) ySet(CAREER.data,q,'fo',fo); const s0=mgStats(q); for(let k=0;k<8;k++){ CAREER.data.weeks=(CAREER.data.weeks||0)+3; yDevelop(CAREER.data); } const s1=mgStats(q); for(const x of ['tackle','slideTackle','interceptions']) a.def=(a.def||0)+s1[x]-s0[x]; for(const x of ['shotAcc','shotPow','longShots']) a.fin=(a.fin||0)+((s1[x]||0)-(s0[x]||0)); } return [+(a.def/N).toFixed(2),+(a.fin/N).toFixed(2)]; };
  o.def=grow('def',12); o.fin=grow('fin',12);
  const e=FRESH(), q=e.youth[0], b=yBench(e); o.ready=[yReady(e,q),(()=>{ yXp(q,10); return yReady(e,q); })(),yReady(e,Object.assign(JSON.parse(JSON.stringify(q)),{ovr:Math.round(b),xp:0}))];
  const wk=n=>{ const d=FRESH(), p=d.youth[0]; if(n) ySet(d,p,'yw',n); for(let i=0;i<21;i++){ STEP(d); while((d.wday||'mon')!=='mon') STEP(d); } return +(p.xp||0).toFixed(1); }; o.xp=[wk(''),wk('first')]; return o; })()`);
info('his plan: ' + JSON.stringify(r));
ok(r.men[0] === 4 && r.men[1] && r.men[2] && r.ment[1] > r.ment[0] && !r.busy && r.off,
  'four men of yours he could learn from, the best for him first, one lad each: ' + r.ment[0] + ' a month becomes ' + r.ment[1]);
ok(r.def[0] > r.fin[0] && r.fin[1] > r.def[1] && r.ready[1] === r.ready[0] + 10 && Math.abs(r.ready[2] - 66) <= 2 && r.xp[1] > r.xp[0],
  'TACKLES brings on his defending, GOALS his finishing; READY is how near your bench he is (66% at its level), and training with the first team makes him readier (' + r.xp.join(' v ') + ')');

// --- out on loan ----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(), p=d.youth[0]; const L=yLoans(d,p); o.n=[L.length,L.every((x,i)=>!i||x.min<=L[0].min),L.map(x=>x.min)]; o.rate=L.map(x=>+yRate(d,p,{wk:'loan',yl:x}).toFixed(2)); o.err=ySend(d,p,L[0].cid); o.at=[p.yl&&p.yl.cid===L[0].cid,yWk(p),acSquad(d).includes(p)]; const m0=yMor(p); for(let i=0;i<28;i++) STEP(d); const m1=yMor(p); ySet(d,p,'yw','aca'); o.back=[!p.yl,yWk(p),yMor(p)<m1]; o.mood=[+m0.toFixed(1),+m1.toFixed(1)];
  d=FRESH(); p=d.youth[0]; ySend(d,p,yLoans(d,p)[0].cid); acSeason(d); o.may=[!p.yl,yWk(p)]; return o; })()`);
info('a loan: ' + JSON.stringify(r));
ok(r.n[0] === 3 && r.n[1] && r.rate[0] >= Math.max(...r.rate) - 0.35 && !r.err && r.at.join() === 'true,loan,false' && r.back.join() === 'true,aca,true' && r.mood[1] >= r.mood[0] - 0.5 && r.may.join() === 'true,aca',
  'three clubs would take him, the first giving him most games (' + Math.round(r.n[2][0] * 100) + '%); he’s home in May, or sooner if you want him, and unhappy about it');

// --- intake day --------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; o.n=[1,2,3].map(l=>{ const d=FRESH(); d.lv.academy=l; acIntake(d); return acWait(d).length; }); o.max=[1,2,3].map(l=>{ const d=FRESH(); d.lv.academy=l; return acMax(d); });
  let d, W; for(let t=0;t<9;t++){ d=FRESH(); acIntake(d); W=acWait(d); o.left=acLeft(d); W[0].v='keep'; W[1].v='trial'; W[2].v='go'; const [a,b,c]=W.map(x=>x.p.id); const see0=acSee(d,W[1]); o.err=acDone(d); o.after=[d.youth.some(p=>p.id===a),d.youth.some(p=>p.id===b),d.ac.int.list.some(x=>x.p.id===b&&x.to),d.youth.some(p=>p.id===c),d.ac.int.list.length]; const t0=absDay(d); let n=0; while(!acWait(d).length&&n++<45) STEP(d); W=acWait(d); if(!W.length) continue;   // (one in five goes elsewhere: try again)
  o.back=[absDay(d)-t0,W.length,W[0]&&W[0].p.id===b,acSee(d,W[0]),see0]; break; }
  // too many kept; and nobody to decide: the coach does
  d=FRESH(); acIntake(d); for(const x of acWait(d)) x.v='keep'; o.over=[acWait(d).length,acLeft(d),acDone(d)]; d=FRESH(); acIntake(d); acSettle(d); o.settle=[acWait(d).length,d.youth.length,acMax(d)];
  const q=(l,k)=>{ let s=0; for(let i=0;i<150;i++){ const d=FRESH(); d.lv.academy=l; if(k) d.ast=[{id:1,name:'A',k:'spt',r:8,yt:'father',wage:1}]; s+=acLad(d).ovr; } return +(s/150).toFixed(1); }; o.q=[q(1),q(3),q(3,1)];
  // (v399) the rooms: bought, once the building's up to them; a dorm is a place and a lad, the common room their moods, the pitch and the gym how quick
  { const d=FRESH(); d.lv.academy=1; d.fac={}; d.budget=3e6; const m=[acMax(d),youthBase(d)]; o.no=facBuild(d,'academy','dorm2'); o.b0=[facBuild(d,'academy','room'),facBuild(d,'academy','room'),d.budget,facN(d,'mood')]; d.lv.academy=3; for(const k of ['dorm2','pitch','dorm3','gym']) facBuild(d,'academy',k); o.fac=[m[0],acMax(d),+(youthBase(d)-m[1]).toFixed(2),d.budget]; acIntake(d); o.fac.push(acWait(d).length); d.budget=10; d.fac={}; o.poor=facBuild(d,'academy','gym'); } return o; })()`);
info('intake day: ' + JSON.stringify(r));
ok(r.n.join() === '4,4,4' && r.max.join() === '6,6,6' && r.left === 3 && !r.err && r.after.join() === 'true,false,true,false,1',
  'four lads and six places, whatever the building (v399: the dorms are bought): one stays, one gets four weeks, one goes home');
ok(!!r.no && !r.b0[0] && !!r.b0[1] && r.b0[2] === 2950000 && r.b0[3] === 1 && r.fac.join() === '6,8,0.2,' + (2950000 - 80000 - 120000 - 400000 - 1100000) + ',6' && !!r.poor,
  'the rooms (v399): bought once the building’s up to them and the money’s there; two dorms are two places and two lads more, the pitch and the gym bring them on quicker (' + JSON.stringify([r.no, r.b0, r.fac, r.poor]) + ')');
ok(r.back[0] >= 26 && r.back[0] <= 32 && r.back[1] === 1 && r.back[2] && r.back[3][0] < r.back[4][0] && r.back[3][1] <= r.back[4][1] && !!r.over[2] && r.over[0] > r.over[1] && r.settle[0] === 0 && r.settle[1] === r.settle[2] && Math.abs(r.q[1] - r.q[0]) < 2.5 && r.q[2] > r.q[1] + 3,
  'after ' + r.back[0] + ' days he’s back for you to decide, and you know him better; no more than there are places; if you never look the coach fills them; better lads from a better talent spotter, not from the building (v399) (' + r.q.join(', ') + ')');

// --- their games -------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); const G=acLeague(d); o.lg=[G.T.length,G.T.some(x=>x.id===d.clubId),!!acNext(d)]; let g=0, n=0; while(!['playoffs','review'].includes(d.phase)&&n++<700) STEP(d); o.end=[G.r,G.T.every(x=>x.pts>=0),G.T.reduce((a,x)=>a+x.gf-x.ga,0),acTable(G).length,acNext(d)===null,d.md]; o.played=d.youth.filter(p=>p.y0).every(p=>p.lm!=null);
  const run=aim=>{ let pts=0, xp=0, mo=0; for(let i=0;i<30;i++){ const d=FRESH(); acOf(d).aim=aim; for(const p of d.youth) p.mor=6; const G=acLeague(d); for(let k=0;k<10;k++) acPlay(d); pts+=G.T.find(x=>x.id===d.clubId).pts; for(const p of d.youth){ xp+=p.xp||0; } } return [+(pts/30).toFixed(1),+(xp/90).toFixed(1)]; }; o.win=run('win'); o.new=run('new'); 
  d=FRESH(); const S=acSend(d); o.dn=S.length; if(S.length){ const p=S[0][0]; acOf(d).dn=p.id; const c0=condOf(p), f0=p.fm; acPlay(d); o.sent=[d.ac.lg.last.dn&&d.ac.lg.last.dn[0]===p.id,d.ac.dn==null]; } return o; })()`);
info('their games: ' + JSON.stringify(r));
ok(r.lg.join() === '6,true,true' && r.end[0] === 10 && r.end[1] && r.end[2] === 0 && r.end[4] && r.played,
  'six clubs’ youngsters, ten games over the season, a table that adds up, a mark for every lad');
ok(r.win[0] > r.new[0] && r.new[1] > r.win[1] && r.dn >= 1 && r.dn <= 3 && r.sent[0] && r.sent[1],
  'WIN IT takes more points (' + r.win[0] + ' v ' + r.new[0] + '), TRY THINGS makes them readier (' + r.new[1] + ' v ' + r.win[1] + '); one of yours sent down plays the one game');

// --- the staff, and who came through -----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={}; let d=FRESH(); const C=acCands(d); o.c=[C.length,['spt','tut','gkc'].map(k=>C.filter(x=>x.k===k).length).join('')]; for(const c of C) c.r=Math.min(c.r,3); const s=C.find(x=>x.k==='spt'), g=C.find(x=>x.k==='gkc'); o.hire=acHire(d,s.id); o.gk=acHire(d,g.id); o.two=acHire(d,C.filter(x=>x.k==='spt')[1].id); const b=d.budget; o.fire=acFire(d,s.id); o.cost=b-d.budget===s.wage*4; o.none=!acAt(d,'spt');
  d=FRESH(); d.budget=5e6; const p=d.youth[0], l0=d.loyalty; o.up=mgPromoteYouth(d,p.id); o.g=[d.grads.length,d.grads[0].pid===p.id,d.grads[0].st,p.hg===1||p.hg===true,hgOf(d)]; const q=mgFind(d,p.id).p; const cl=mgAiClubs(d)[4]; gradSold(d,q,120000); o.sold=[d.grads[0].st,d.grads[0].fee]; 
  d=FRESH(); d.budget=5e6; let up=0; for(const x of d.youth.slice()) if(!mgPromoteYouth(d,x.id)) up++; o.mark=[up,hgOf(d),d.gmk||0]; return o; })()`);
info('the staff, the graduates: ' + JSON.stringify(r));
ok(r.c[0] === 9 && r.c[1] === '333' && !r.hire && !!r.gk && !!r.two && !r.fire && r.cost && r.none, 'three to choose from for each post; one at a time; a keepers’ coach only at level 3; four weeks’ wages to let one go');
ok(!r.up && r.g[0] === 1 && r.g[1] && r.g[2] === 'yours' && r.g[3] && r.sold.join() === 'sold,120000' && r.mark[1] >= 3 && r.mark[2] === 3, 'a lad signed is a graduate, and homegrown; sold, it says for how much; three homegrown men is the first mark');

// --- two seasons at random -------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const o={bad:[]}, d=FRESH(); let n=0, mx=0, up=0, sz=0; for(let i=0;i<900&&n<700;i++){ if(d.phase==='review'){ mgNewSeason(d); continue; } if((d.wday||'mon')==='mon'){ n++; d.budget=5e6; for(const p of d.youth){ if(Math.random()<.02){ const L=yLoans(d,p); if(!p.yl&&!p.tr&&L.length) ySend(d,p,mgPick(L).cid); } if(Math.random()<.02) ySet(d,p,'yw',mgPick(['aca','first'])); if(Math.random()<.02) ySet(d,p,'fo',mgPick(['fit','tec','def','fin'])); if(Math.random()<.02){ const M=yMentors(d,p); if(M.length) ySet(d,p,'ment',mgPick(M)[0].id); } } if(Math.random()<.002&&d.youth.length&&d.roster.length<MG_MAX&&!mgPromoteYouth(d,mgPick(d.youth).id)) up++; for(const x of acWait(d)) if(Math.random()<.3&&(acWait(d).filter(q=>q.v==='keep').length<acLeft(d))) x.v=mgPick(['keep','keep','trial','go']); if(Math.random()<.1) acDone(d); } STEP(d); mx=Math.max(mx,d.youth.length); if(d.youth.length>acMax(d)) o.bad.push('too many'); for(const p of d.youth) if(!isFinite(p.ovr)||p.age>19) o.bad.push(p.age+' '+p.ovr); } o.n=[d.season,n,mx,d.youth.length,up,d.grads?d.grads.length:0,JSON.stringify(d.ac).length]; o.bad=[...new Set(o.bad)].slice(0,4); return o; })()`);
info('two seasons: ' + JSON.stringify(r));
ok(!r.bad.length && r.n[0] >= 2 && r.n[2] <= 7 && r.n[6] < 25000, 'two seasons of it at random: never more lads than places, none stays past 19');

// --- tapped -----------------------------------------------------------------------------------------------------------------------------------------------
const tap = async (a, v) => { await page.click('#bldgPanel [data-mg="ac"][data-a="' + a + '"]' + (v == null ? '' : '[data-v="' + v + '"]') + ' >> nth=0', { timeout: 3000 }); await page.waitForTimeout(40); };
const tab = async t => { await page.click('#bpTabs .bpTab[data-tab="' + t + '"]', { timeout: 3000 }); await page.waitForTimeout(40); };
const text = q => page.evaluate(q => (document.querySelector(q) || { innerText: '' }).innerText.replace(/\s+/g, ' '), q), card = () => text('#bpBody .laCard');
const fits = () => page.evaluate(() => { const b = document.querySelector('#bpBody .laR'); if(!b) return []; const R = b.getBoundingClientRect(), t = [...document.querySelectorAll('#bpTabs .bpTab')].pop().getBoundingClientRect(), o = []; if(t.right > innerWidth) o.push('tabs ' + Math.round(t.right)); for(const e of b.querySelectorAll('.tplBtn, .laBox, .laChip, .yM, .yT, .scNd')){ const r = e.getBoundingClientRect(); if(r.width && (r.bottom > R.bottom + 1 || r.right > R.right + 1)) o.push((e.innerText || '').slice(0, 20) + ' ' + Math.round(r.bottom - R.bottom)); } return o; });
const bad = []; const P = {};
for(const [w, h] of [[844, 390], [740, 360], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  const look = async n => { const o = await fits(); if(o.length) bad.push(w + ' ' + n + ': ' + o.slice(0, 3).join('; ')); };
  await K(`(()=>{ const d=FRESH(); acLeague(d); acPlay(d); acIntake(d); curTab.academy='Lads'; renderHub(); openBuilding('academy'); return 1; })()`);
  await look('lads'); const id = await K(`CAREER.data.youth[0].id`); P.rows = await page.$$eval('#bpBody .laRow', x => x.length); const Y = q => K(`(()=>{ const d=CAREER.data, p=d.youth.find(x=>x.id===${id}); return ${q}; })()`);
  await tap('l', id); await look('a lad'); await tap('fo', 'def'); P.fo = await Y('p.fo'); const m = await Y('yMentors(d,p)[1][0].id'); await tap('ment', m); P.ment = await Y('p.ment&&p.ment.by===' + m); await tap('wk', 'first'); P.wk = await Y('yWk(p)');
  await tap('wk', 'loan'); await look('loan'); const c = await Y('yLoans(d,p)[1].cid'); await tap('lc', c); await tap('send'); P.loan = await Y('p.yl&&p.yl.cid===' + JSON.stringify(c)); await tap('wk', 'aca'); P.ask = await Y('!!p.yl'); await tap('wk', 'aca'); P.home = await Y('!p.yl');
  await page.click('#bpBody .a7Nm[data-mside]'); await page.waitForTimeout(60); P.full = /PERSONALITY/.test(await text('#bpBody')) && /AGE/.test(await text('#bpBody')); await tab('Lads');
  const last = await K(`CAREER.data.youth[2].id`); await tap('l', last); await tap('drop'); P.sure = /SURE/.test(await card()); await tap('drop'); P.gone = await K(`!CAREER.data.youth.some(p=>p.id===${last})`);
  await tap('l', id); await tap('sign'); P.sign = await K(`CAREER.data.roster.some(p=>p.id===${id})&&!CAREER.data.youth.some(p=>p.id===${id})`);
  await tab('Intake'); await look('intake'); const I = await K(`acWait(CAREER.data).map(x=>x.p.id)`); P.on = await page.$$eval('#bpBody .yL', x => x.length); await tap('in', I[0]); await look('intake lad'); await tap('v', 'keep'); await tap('in', I[1]); await tap('v', 'trial'); await tap('in', I[2]); await tap('v', 'go'); await tap('done'); P.left = await card(); await tap('done'); P.int = await K(`(()=>{ const d=CAREER.data; return [d.youth.some(p=>p.id===${I[0]}),acWait(d).length,d.ac.int.list.length,curTab.academy].join(); })()`);
  await tab('Games'); await look('games'); await tap('aim', 'win'); P.aim = await K(`CAREER.data.ac.aim`); const dn = await K(`acSend(CAREER.data)[0][0].id`); await tap('dn', dn); P.dn = await K(`CAREER.data.ac.dn===${dn}`); P.games = await text('#bpBody .laL');
  await tab('Staff'); await tap('post', 'spt'); await look('staff'); P.c = await page.$$eval('#bpBody .phC', x => x.length); await K(`(()=>{ for(const c of acCands(CAREER.data)) c.r=Math.min(c.r,2); return 1; })()`); await tap('cd'); await look('a candidate'); await tap('hire'); P.spt = await K(`!!acAt(CAREER.data,'spt')`); await look('hired'); await tap('fire'); await tap('fire'); P.out = await K(`!acAt(CAREER.data,'spt')`); await tap('post', 'gkc'); P.lock = await card();
  await tab('Graduates'); await look('graduates'); P.gr = await text('#bpBody'); await tap('g'); P.gfull = /PERSONALITY/.test(await text('#bpBody')); await tab('Building'); P.lv = /Level 3/.test(await text('#bpBody'));
  info(w + ': ' + JSON.stringify({ ...P, left: P.left.slice(-40), games: P.games.slice(0, 60), lock: P.lock.slice(0, 50), gr: P.gr.slice(0, 80) }));
  ok(P.rows === 3 && P.fo === 'def' && P.ment && P.wk === 'first' && P.loan && P.ask && P.home && P.full && P.sure && P.gone && P.sign, w + ': tapped: a lad’s work, his mentor and his week; out on loan and back on the second tap; one let go on the second tap, one signed');
  ok(P.on === 4 && /GO HOME\?/.test(P.left) && P.int === 'true,0,1,Lads', w + ': intake day: one stays, one for four weeks, one home, and the last after it has asked');
  ok(P.aim === 'win' && P.dn && P.c === 3 && P.spt && P.out && /LEVEL 3/.test(P.lock) && /Homegrown/.test(P.gr) && P.gfull && P.lv, w + ': the coach told, a man sent down, a spotter hired and let go, a graduate’s card opened');
}
// --- the decision it brings ---------------------------------------------------------------------------------------------------------------
await K(`(()=>{ window.RAISE=(k,m)=>{ const d=CAREER.data; d.wday='mon'; d.press=null; d.night=null; d.pile=[]; MGUI.money=null; hideBldg(); if(!m) return null; d.mom=Object.assign({k,w:d.weeks},m); _mom=null; window.__momOff=false; renderHub(); return momView(d).t; }; return 1; })()`);
const mome = () => page.evaluate(() => { const c = document.querySelector('#trainModal.on .momCard'); return c ? { t: c.querySelector('.momHd b').textContent, n: c.querySelectorAll('.momOs [data-mom]').length, men: c.querySelectorAll('.momSc .cardBody').length, all: c.innerText.replace(/\s+/g, ' '), fits: c.scrollHeight <= c.clientHeight + 1 && c.getBoundingClientRect().top >= 0 && c.getBoundingClientRect().bottom <= innerHeight + 1 } : null; });
for(const [w, h] of [[844, 390], [667, 375]]){
  await page.setViewportSize({ width: w, height: h });
  const up = () => K(`(()=>{ const d=FRESH(); let m=null; for(let i=0;i<60&&!m;i++) m=MOM_CAN.big(d); window.LAD=m&&m.a; return RAISE('big',m); })()`), t1 = await up(), a = await mome();
  await page.click('#trainModal [data-mom="0"]'); await page.waitForTimeout(80); const prm = await K(`!!CAREER.data.youth.find(p=>p.id===LAD).prm`), a2 = await mome(); await page.click('#trainModal [data-mom="go"]');
  await up(); const b0 = await K('CAREER.data.budget'); await page.click('#trainModal [data-mom="2"]'); await page.waitForTimeout(80); const b = await mome(), sold = await K(`(()=>{ const d=CAREER.data, f=mgFind(d,LAD); return [!d.youth.some(p=>p.id===LAD),!!f&&!!f.club&&!f.mine,d.budget-${b0}>0,(d.son||[]).length].join(); })()`); await page.click('#trainModal [data-mom="go"]'); await page.waitForTimeout(60);
  // sold on by them: a fifth of it comes to you
  const cut = await K(`(()=>{ const d=CAREER.data, f=mgFind(d,LAD), to=mgAiClubs(d).find(c=>c!==f.club&&c.players.length<MG_MAX), b=d.budget; to.budget=1e8; mgMoveAi(d,f.p,f.club,to,100000); return [d.budget-b,(d.son||[]).length].join(); })()`);
  info(w + ', a bigger club wants him: ' + JSON.stringify({ t1, a, prm, fits: [a2 && a2.fits, b && b.fits], sold, cut, q: b && / \? /.test(b.all) }));
  ok(a && /want/.test(t1) && a.n === 4 && a.fits && a2.fits && b.fits && prm && sold === 'true,true,true,1' && cut === '20000,0' && !/ \? /.test(b.all), w + ': a bigger club wants your best lad: a promise he’ll hold you to, or the money and a fifth of the next fee ($20,000 of $100,000)');
}
ok(!bad.length, 'nothing runs out of its card or off the tabs on three phones' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));
ok(!errs.length, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
