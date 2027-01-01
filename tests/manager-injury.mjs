// FOOTBALL CLASSIC, INJURIES: a man can get hurt -- mostly in a game, now and then in training. The risk goes up when
// he's tired, past 29, not durable (hidden), or just back from one; a better physio brings it down (a point more
// durability for everyone a level). A knock, a strain, a torn muscle, now and then something serious, worse the older
// and the less durable, lighter and shorter with a better physio, and back fitter; from
// 28 a tear or worse takes something off his legs for good, and their decline comes sooner. He heals by the day and
// comes back short of fitness. The computer never picks a man who's hurt; yours, if he's in your nine at kick-off, is
// replaced by the best fit off the bench, and the injured aren't among the subs. A season of them, the news saying who.
// In a live match he slows (no sprinting, his legs' ceiling down to 40%, not back at half-time) and stays on, a red
// cross over his head, till you take him off (v180): he tops the quick subs (the chip lights, it doesn't drop down), and
// tapped he goes at the next break in play. The report lists him. And everywhere he's marked: the squad, Training's
// the team sheet (its rows and its small pitch), his card, the hub (v353, layout A: the Squad's MOOD rows, his card in
// short and in full). On a copy of the game that lets the test reach it.
import { open, toMatchday } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-inj-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
// a career through the menu (the hub, its buildings), its first-season arrivals done with
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Hurt Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); window.XP=(age,role)=>{ const p=mgNewPlayer(d,role||'MID',60,age||25,{sub:role==='GK'?'GK':'CM'}); p.hv='jjjjjjjjj'; p.ws=''; return p; }; window.PHY=r=>({id:990,name:'Ola Lind',k:'phy',r:r||10,gw:[2,2,2,2],wage:1}); mgSave(d); return 1; })()`);

// --- the risk ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=(f)=>{ const p=XP(); f(p); return injRisk(d,p,1,null); };
  const base=R(p=>{}), tired=R(p=>p.cond=0.6), old=R(p=>p.age=33), frail=R(p=>p.hv='jjjjcjjjj'), hardy=R(p=>p.hv='jjjjrjjjj'), back=R(p=>p.injB=21);
  d.med=[PHY()]; const phys=R(p=>{}); d.med=[]; INJ_OFF=true; const off=R(p=>{}); INJ_OFF=false;
  return { base, tired, old, frail, hardy, back, phys, off }; })()`);
info('the risk a game: ' + JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +(v * 100).toFixed(2) + '%']))));
ok(r.base > 0.008 && r.base < 0.02 && r.tired > r.base && r.old > r.base && r.frail > r.base && r.hardy < r.base && Math.abs(r.back / r.base - 2.5) < 0.01 && r.phys < r.base && r.off === 0,
  'a full game\'s risk about ' + (r.base * 100).toFixed(1) + '%: more tired, older, less durable, just back (x2.5); less durable-built, with a good physio');

// --- how bad, how long ---------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=XP(), N=4000, k={}, t={}; for(let i=0;i<N;i++){ const a=injKind(p,Math.random()); k[a]=(k[a]||0)+1; const b=injKind(p,Math.random(),true); t[b]=(t[b]||0)+1; }
  const pct=o=>Object.fromEntries(Object.entries(o).map(([a,v])=>[a,Math.round(v/N*100)]));
  const days=(kind,phys)=>{ d.med=phys?[PHY()]:[]; let s=0, lo=1e9, hi=0; for(let i=0;i<300;i++){ const q=XP(); q.age=24; injHurt(d,q,kind,null,''); s+=q.inj.d; lo=Math.min(lo,q.inj.d); hi=Math.max(hi,q.inj.d); } d.med=[]; d.news.length=0; return {mean:Math.round(s/300),lo,hi}; };   // (yours: how good the physio you hire is)
  return { game:pct(k), train:pct(t), knock:days('knock',0), strain:days('strain',0), tear:days('tear',0), serious:days('serious',0), tearPhys:days('tear',4) }; })()`);
info('how bad: ' + JSON.stringify(r));
ok(Math.abs(r.game.knock - 55) <= 6 && Math.abs(r.game.strain - 30) <= 6 && r.game.tear >= 6 && r.game.tear <= 18 && r.game.serious >= 1 && r.game.serious <= 7 && r.train.knock >= 75,
  'in a game: a knock ' + r.game.knock + '%, a strain ' + r.game.strain + '%, a torn muscle ' + r.game.tear + '%, something serious ' + r.game.serious + '%; in training, mostly knocks (' + r.train.knock + '%)');
ok(r.knock.lo >= 2 && r.knock.hi <= 8 && r.strain.lo >= 10 && r.strain.hi <= 28 && r.tear.lo >= 30 && r.tear.hi <= 90 && r.serious.lo >= 120 && r.serious.hi <= 270,
  'out for: a knock ' + r.knock.lo + '-' + r.knock.hi + ' days, a strain ' + r.strain.lo + '-' + r.strain.hi + ', a tear ' + r.tear.lo + '-' + r.tear.hi + ', something serious ' + r.serious.lo + '-' + r.serious.hi);
ok(r.tearPhys.mean < r.tear.mean * 0.8, 'the best physio gets a man back sooner (a tear: ' + r.tear.mean + ' days on average, ' + r.tearPhys.mean + ' with the best)');

// --- the physio you hire (v399: the man, not the building): a point more durability for everyone every 2.5 he's rated (fewer
// and lighter), back sooner and fitter; the building itself changes none of it -----------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=XP(); delete p.injB; delete p.cond; const P=L=>{ d.med=L?[PHY(L*2.5)]:[]; }, R=[0,1,2,3,4].map(L=>{ P(L); return injRisk(d,p,1,null); }); d.med=[]; const B=[0,1,2,3,4].map(L=>{ d.lv.physio=L; return injRisk(d,p,1,null); }); d.lv.physio=0;
  const N=6000, bad=L=>{ P(L); const du=injDu(d,p,null); let n=0; for(let i=0;i<N;i++){ const k=injKind(p,Math.random(),false,du); if(k==='tear'||k==='serious') n++; } return +(n/N*100).toFixed(1); };
  const s0=bad(0), s4=bad(4), back=L=>{ P(L); const q=XP(); q.inj={k:'strain',d:1}; d.roster.push(q); injHeal(d,1); d.roster.pop(); return +condOf(q).toFixed(2); };
  const b0=back(0), b4=back(4), hardy=XP(); hardy.hv='jjjjsjjjj'; P(4); const cap=injDu(d,hardy,null); d.med=[];
  d.lv.physio=2; MGUI.thLv=2; const screen=phBuild(d).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '); MGUI.thLv=null; d.lv.physio=0;
  return { R:R.map(x=>+(x*100).toFixed(2)), B:B.every(x=>x===B[0]), ratio:+(R[4]/R[0]).toFixed(2), s0, s4, b0, b4, cap, screen }; })()`);
info('the physio: ' + JSON.stringify(r));
ok(r.R.every((v, i) => !i || v < r.R[i - 1]) && r.ratio > 0.36 && r.ratio < 0.5 && r.B, 'the better your physio, the fewer hurt: an ordinary man\'s risk a game ' + r.R.join('%, ') + '% with none and one rated 2.5, 5, 7.5 and 10; the building alone changes nothing');
ok(r.s4 < r.s0 * 0.8 && r.b0 === 0.8 && r.b4 === 0.96 && r.cap === 10, 'lighter too (a tear or worse ' + r.s0 + '% of the time with none, ' + r.s4 + '% with the best), and back fitter (' + r.b0 + ', ' + r.b4 + ' with the best); nobody past 10');
ok(/Level 2 2nd bed Fitness scientist Better staff rated up to 6\.0/.test(r.screen) && !/%/.test(r.screen), 'the physio\'s BUILDING tab says what a level lets you have, beds and staff, and no percentages (v399): ' + r.screen.slice(r.screen.lastIndexOf('Level 2')));

// --- late in a career: a bad one takes something off his legs, and they go sooner ------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, a=XP(30), b=XCL(a), a0=devUnpack(a.at), K4=['speed','acceleration','agility','stamina'];
  injHurt(d,a,'tear',{tier:2},''); const a1=devUnpack(a.at), legs=k=>K4.reduce((s,x)=>s+k[x],0), lost=legs(a0)-legs(a1); delete a.inj;
  const prog=p=>{ const st=devUnpack(p.at), pg=devUnpackPg(p.pg); return K4.reduce((s,k)=>s+st[k]*2+pg[DEV_KEYS.indexOf(k)]/5,0); }, pa=prog(a), pb=prog(b);   // (in half points, the meters too -- v340: a meter's whole a tenth, a fifth of one)
  for(let i=1;i<=10;i++){ d.weeks=99+3*i; a.mw=b.mw=4; devTick(d,a,{T:0.8,gw:4}); devTick(d,b,{T:0.8,gw:4}); }
  const young=XP(24); injHurt(d,young,'tear',{tier:2},'');
  return { lost, decl:a.decl, fallA:+(pa-prog(a)).toFixed(2), fallB:+(pb-prog(b)).toFixed(2), young:young.decl||0 }; })()`.replace('XCL(a)', 'Object.assign(JSON.parse(JSON.stringify(a)),{id:a.id+50000})'));
ok(r.lost === 0.5 && r.decl > 0 && r.fallA > r.fallB + 0.5 && r.young === 0,
  'a torn muscle at 30: half a point off his legs at once, and in the season after they fall ' + r.fallA + ' half points against his uninjured twin\'s ' + r.fallB + '; at 24 it heals clean');

// --- healing -----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster[3]; p.ws=''; injHurt(d,p,'strain',null,'in training'); const days=p.inj.d;
  const news=(d.news.slice(0,3).map(n=>n.t).find(t=>/is out for/.test(t)))||d.news[0].t;
  mgDays(d,days-1); const still=!!p.inj; mgDays(d,1); const healed=!p.inj, back=p.injB, cond=condOf(p); mgDays(d,INJ_BACK); return { days, news, still, healed, back, cond, clear:!p.injB }; })()`);
ok(r.still && r.healed && r.back === 21 && r.cond <= 0.8 && r.clear && /is out for \d+ weeks? \(an? [a-z]+ (strain|sprain), in training\)/.test(r.news),
  'hurt (the news: "' + r.news + '"), he heals by the day: out ' + r.days + ' days, back a short of fitness (' + Math.round(r.cond * 100) + '%), three risky weeks after it');
// (v116) one of your nine hurt between games: out of the side there and then
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), ri=lu.atk[2], p=d.roster[ri]; d.news=[]; injHurt(d,p,'knock',null,'in training');
  const l2=ensureLineup(d), rep=(d.news.map(n=>n.t).find(t=>/takes his place in the side/.test(t)))||''; const out={ out8:!l2.atk.includes(ri)&&l2.gk!==ri, inn:l2.atk[2]!==ri&&!d.roster[l2.atk[2]].inj, rep }; delete p.inj; delete p.injB; return out; })()`);
ok(r.out8 && r.inn && /takes his place in the side/.test(r.rep), 'one of your nine hurt: out of it there and then, the best fit off the bench in his place, and the news says so ("' + r.rep + '")');

// --- who plays: never a hurt man for the computer; yours replaced at kick-off, none on the bench -------------------------------
r = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d)[0], best=mgEight(c.players), hurt=best[3]; hurt.inj={k:'strain',d:14};
  const pick=mgPickEight(c.players,{kind:'league'},d,c); delete hurt.inj;
  const lu=ensureLineup(d), R=d.roster, bri=lu.bench[1]; R[bri].inj={k:'tear',d:40};
  const ri=lu.atk.find(i=>lu.bench.slice(0,BENCH_N).some(b=>b!==bri&&R[b].role===R[i].role))??lu.atk[2], man=R[ri]; man.inj={k:'knock',d:5}; const role=man.role;   // (a man one of the five subs plays beside: v262, the subs first)
  const sw=mgFitXI(d), squad=careerLineupYours(d).squad;
  const k=lu.atk.indexOf(ri)>=0?-1:0, slot=sw.length?lu.atk.indexOf(sw[0][1]&&R.indexOf(sw[0][1])):-1, now=slot>=0?lu.atk[slot]:ri, inn=R[now];
  const out={ ai:!pick.includes(hurt), swapped:sw.length===1&&sw[0][0]===man&&!lu.atk.includes(ri), sameRole:inn.role===role, notInj:!inn.inj, benchOk:!squad.some(e=>R[e.ri]&&R[e.ri].inj), def:lu.def.includes(now)&&!lu.def.includes(ri) };
  delete man.inj; delete R[bri].inj; return out; })()`);
ok(r.ai, 'the computer leaves a man who\'s hurt out of its nine');
ok(r.swapped && r.sameRole && r.notInj && r.def && r.benchOk, 'one of your nine hurt at kick-off: the best fit off the bench (his line\'s) takes his place, with the ball and without it; nobody hurt among the subs');

// --- a season of them -----------------------------------------------------------------------------------------------------------
// (each of yours in the news as it happens: the news keeps its last 90 lines, and a season of many can push the first off)
r = await K(`(()=>{ const d=CAREER.data; d.news.length=0; let n=0, mine=0, told=0; const orig=injHurt; injHurt=function(a,p,k,c,h){ orig(a,p,k,c,h); n++; if(!c){ mine++; if(a.news.slice(0,3).some(x=>x.t.startsWith(p.name+' is out for')||x.t.startsWith(p.name+' has broken down: out for'))) told++; } };
  let s=0; while(d.phase!=='review'&&s++<500){ if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); } injHurt=orig;
  return { n, mine, told, news:d.news.filter(x=>/is out for|has broken down: out for/.test(x.t)).length, lines:d.news.length, nowHurt:[...mgAiClubs(d).flatMap(c=>c.players)].filter(p=>p.inj).length }; })()`);
info('a season: ' + JSON.stringify(r));
ok(r.n >= 150 && r.n <= 500 && r.told === r.mine && r.news <= r.mine, 'a season: ' + r.n + ' injuries across the four leagues (about ' + (r.n / 56).toFixed(1) + ' a club), ' + r.mine + ' of yours, each in the news');

// --- a live match: hurt in it -- v180: he stays on, slowed, a red cross over his head, till you take him off: the quick
// subs put him first, for your planned man for him if you'd one, else the bench's best at his spot (rated by the spot's
// fit: v127, a back three's outside spot takes a full-back too); tapped, he goes at the next break in play (v179: here the
// ball's sent out for a throw-in). A break with nothing asked and he's still on. With no subs left he plays on, slowed.
// (v116-v179 he came off by himself.) ------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; mgNewSeason(d); d.story={vet:2,kid:2,phone:2}; for(const p of d.roster){ delete p.inj; delete p.injB; } while(d.roster.length<14) d.roster.push(XP(24)); ensureLineup(d); d.qsubs=[]; INJ_OFF=true; while(!mgNextGame(d)) mgForward(d); mgSave(d); renderHub(); return 1; })()`);
await page.emulateMedia({ reducedMotion: 'reduce' }); await toMatchday(page); await page.waitForTimeout(150);
await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(1500);
await K(`(()=>{ window.__hm={n:0}; const o=drawHurtMark; drawHurtMark=function(x,y){ window.__hm.n++; return o(x,y); }; return 1; })()`);   // (the cross over his head, counted as it's drawn)
await page.waitForTimeout(400); const hm0 = await K(`window.__hm.n`);
const hurtMan = (pick, plan) => K(`(()=>{ const d=CAREER.data, rid=si=>d.roster[SQUAD.G[si].ri].id;
  const p=players.filter(q=>q.team==='G'&&!HURT.G.has(q.squadIdx)&&qsSlot(q.squadIdx))[${pick}], si=p.squadIdx, sl=qsSlot(si);
  const val=b=>{ const e=SQUAD.G[b]; return mtRating(e,sl.role,spotFit(sl))*qsLegs(e.cond??1); }, pool=mtBench('G').filter(b=>SQUAD.G[b].role!=='GK'&&!HURT.G.has(b)), bench=pool.slice().sort((a,b)=>val(a)-val(b));
  const worst=bench[0], best=pool.reduce((m,b)=>val(b)>val(m)?b:m);   /* (v340: of two as good, the first on the bench, as the game takes him) */ d.qsubs=${plan}?[{off:rid(si), on:rid(worst)}]:[];
  if(ball.ownedBy===p||ball.dribbler===p){ ball.ownedBy=null; ball.dribbler=null; ball.lastTouch=null; }
  const onNow=()=>players.some(x=>x.team==='G'&&x.squadIdx===si);
  const out=()=>{ gkHold=null; ball.ownedBy=null; ball.dribbler=null; ball.x=FW/2; ball.y=-ball.r*3; ball.lastTouch='R'; checkOutOfPlay(); subsAtBreak(); };   // (the ball out for a throw-in: a break in play)
  const away=()=>{ restartInfo=null; restartT=0; outBall=null; ball.x=FW/2; ball.y=YC; ball.vx=ball.vy=0; ball.lastTouch=null; };   // (and the throw-in put away again: the scenes after want a loose ball)
  const name=SQUAD.G[si].name; hurtInMatch(p);
  const msg0=document.getElementById('qsMsg').textContent, queued0=SUBS.G.q.length, mark=isHurt(p);
  out(); const brk=deadBall(), onAtBreak=onNow(); away();
  QS.key=''; qsTick(0); const hot=document.getElementById('qsWrap').classList.contains('hot');
  QS.open=true; QS.key=''; qsTick(0); const row0=((document.querySelector('#qsDrop .qsRow')||{}).textContent||'').trim(); QS.open=false; QS.key=''; qsTick(0);
  const sug=qsSuggest(), first=sug[0]||null; let waited=false, waitOn=false;
  if(first){ qsMake(first); waited=SUBS.G.q.some(x=>x.out===si); waitOn=onNow(); if(waited){ out(); away(); } }
  const q=players.find(x=>x.team==='G'&&x.squadIdx===si);
  return { si, name, worst, best, hurt:HURT.G.has(si), mark, msg0, queued0, brk, onAtBreak, hot, row0, n:sug.length, first:first&&{out:first.out, inn:first.inn, planned:first.planned},
    on:!!q, cap:q?+q.staminaCap.toFixed(2):null, worstOn:players.some(x=>x.team==='G'&&x.squadIdx===worst), bestOn:players.some(x=>x.team==='G'&&x.squadIdx===best),
    used:SUBS.G.used, waited, waitOn, msg:document.getElementById('qsMsg').textContent }; })()`);
const h1 = await hurtMan(1, true), h2 = await hurtMan(2, false);
await K(`(()=>{ SUBS.G.used=SUB_MAX; return 1; })()`); const h3 = await hurtMan(0, false);
await page.waitForTimeout(700);
const live = await K(`(()=>{ const p=players.find(q=>q.team==='G'&&q.squadIdx===${h3.si}); return { cap:p?+p.staminaCap.toFixed(2):null, sprint:!!(p&&p.sprint) }; })()`);
const hm1 = await K(`window.__hm.n`);
info('hurt in a live match: ' + JSON.stringify({ h1, h2, h3, live, hm0, hm1 }));
ok(h1.hurt && h1.mark && h1.queued0 === 0 && /✚ .* IS HURT/.test(h1.msg0) && h1.brk && h1.onAtBreak && h1.hot && /^✚/.test(h1.row0),
  'hurt in the match, one of yours stays on: nothing asked for him, still on at a break in play; the chip lights and he tops its list with a cross by him ("' + h1.msg0 + '", "' + h1.row0 + '")');
ok(h1.first && h1.first.out === h1.si && h1.first.inn === h1.worst && h1.first.planned && h1.worst !== h1.best && !h1.on && h1.worstOn && h1.used === 1 && /✚ .* HURT · .* ON/.test(h1.msg) && (!h1.waited || h1.waitOn),
  '...tapped, he comes off at the next break in play (' + (h1.waited ? 'on till the ball went out for a throw-in' : 'the ball dead already') + ') -- for the man you planned for him (the bench\'s weakest at his spot, not its best): "' + h1.msg + '"');
ok(h2.hurt && h2.onAtBreak && h2.first && h2.first.out === h2.si && h2.first.inn === h2.best && !h2.first.planned && !h2.on && h2.bestOn && h2.used === 2,
  '...with no plan for him, the bench\'s best at his spot is the one offered, and on (one more sub used: ' + h2.used + ')');
ok(h3.hurt && h3.on && h3.n === 0 && live.cap !== null && live.cap <= 0.4 && h3.used === 3, '...and with no subs left he plays on, slowed (his legs\' ceiling at ' + Math.round((live.cap || 0) * 100) + '%)');
ok(hm0 === 0 && hm1 > 0, 'the red cross over his head is drawn while he\'s on hurt (' + hm1 + ' frames), and over nobody before (' + hm0 + ')');
await K(`(()=>{ half=1; ball.ownedBy=null; ball.dribbler=null; ball.lastTouch=null; ball.vx=ball.vy=0; matchClock=halfLenSec(); return 1; })()`); await page.waitForTimeout(2600);   // (nobody's ball as the clock runs out: no advantage to play, the whistle at once)
const ht = await K(`(()=>{ const p=players.find(q=>q.team==='G'&&q.squadIdx===${h3.si}); return { half, cap:p?+p.staminaCap.toFixed(2):null }; })()`);
ok(ht.half === 2 && ht.cap !== null && ht.cap <= 0.4, 'half-time: the others get some of their legs back, he doesn\'t (' + Math.round(ht.cap * 100) + '%)');
await K(`(()=>{ finishCareerMatch(careerFix); return 1; })()`); await page.waitForTimeout(500);
r = await K(`(()=>{ const d=CAREER.data, f=n=>{ const p=d.roster.find(x=>x.name===n); return p&&p.inj; }; return { inj:f(${JSON.stringify(h1.name)}), all:[${JSON.stringify(h1.name)},${JSON.stringify(h2.name)},${JSON.stringify(h3.name)}].filter(f).length, rows:[...document.querySelectorAll('#matchReport .mrGl.inj')].map(e=>e.textContent),
  listed:[${JSON.stringify(h1.name)},${JSON.stringify(h2.name)},${JSON.stringify(h3.name)}].every(n=>[...document.querySelectorAll('#matchReport .mrGl.inj')].some(e=>e.textContent.includes(n.split(' ').slice(-1)[0]))) }; })()`);
ok(r.inj && r.all === 3 && r.listed && r.rows.length === 3 && r.rows.every(t => /^✚ .+ · .+, /.test(t)), 'after it, the injuries are theirs, the three of them (his: ' + (r.inj ? r.inj.k + ', ' + r.inj.d + ' days' : 'none') + '), and the report lists them under your goals (v248: ' + r.rows.join(' | ') + ')');

// --- marked everywhere ---------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const p of d.roster){ delete p.inj; } const lu=ensureLineup(d); d.roster[lu.atk[0]].inj={k:'strain',d:15}; window.HURTNAME=d.roster[lu.atk[0]].name; mgSave(d); renderHub(); return 1; })()`);
await page.click('#mrNextBtn').catch(() => {}); await page.waitForTimeout(100); await page.click('#mrContinueBtn').catch(() => {}); await page.waitForTimeout(200);
const hubMk = await K(`['plan','physio'].map(k=>document.querySelector('#chCampus [data-bldg="'+k+'"]').title).join('|')`);   // (v376: nothing on the hub for him -- he's out of the nine by himself, and there's no physio to see him; its warning lines went with the campus)
await page.click('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);   // (v274: GAMEPLAN)
const tok = await page.$$eval('#bpBody .shPf .shTile.inj', ns => ns.length);   // (v312: the Gameplan's pitch; v311 the team sheet's small one)
const sel = await page.$$eval('#bpBody .shDockL .shTile.inj .injX', ns => ns.length);   // (v313: the dock's SQUAD, the bench and the men not taken in one strip; v312 BENCH or NOT TAKEN; v311 the team sheet's rows)
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);   // (v353, layout A: MOOD first, OUT 2W under his name; v171-v352 the Contracts' rows, which have no mark in layout A)
const hp = await K('CAREER.data.roster.find(p=>p.name===HURTNAME).id');
const row = await page.$$eval('#bpBody .laRows .laRow .laNm em.bad', ns => ns.map(n => n.textContent).filter(t => /^OUT/.test(t))), rowHis = await page.$$eval(`#bpBody .laRows .laRow[data-pid="${hp}"] .laNm em.bad`, ns => ns.map(n => n.textContent).join());
await page.click(`#bpBody .laRows .laRow[data-pid="${hp}"]`); await page.waitForTimeout(150);   // (v366: him in short, his time off: a week at home not for a man who's hurt)
await page.click('#bpBody .laR [data-k="sqSub"][data-v="off"]'); await page.waitForTimeout(100);
const start = await page.evaluate(() => { const b = document.querySelector('#bpBody .m7O[data-v="home"]'); return b ? (b.disabled ? 'off:' : 'on:') + (b.dataset.xpl || '') : ''; });
await page.click('#bpBody .laR .a7Nm'); await page.waitForTimeout(150);   // (his name: his card in full)
const hurtBox = await page.$$eval('#bpBody .laFull .laBox', L => { const e = L.find(x => /INJURED/.test(x.textContent)); return e ? e.textContent + '|' + (e.dataset.xpl || '') : ''; });
info('marked: ' + JSON.stringify({ hubMk, tok, sel, row, rowHis, start, card: hurtBox }));
ok(!/hurt/.test(hubMk) && tok === 0 && sel === 1 && row.length === 1 && /^OUT 2W$/.test(row[0]) && rowHis.split(',')[0] === row[0] && start === 'off:He’s injured: he’s off already.' && /^INJURED2 weeks\|A strain\.$/.test(hurtBox),
  'out of the nine by himself (v262) and marked on the pages (nothing to do about him on the hub): not on the Gameplan\'s pitch, once in its dock, the squad (' + row[0] + ' under his name on MOOD, his row alone), a week at home not for him ("' + start.replace(/^off:/, '') + '"), and on his card in full how long, and what it is held (' + hurtBox + ')');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
