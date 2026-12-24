// FOOTBALL CLASSIC, THE YEAR OF 52 WEEKS (v377): week 1 the league's first Saturday; its 26 games run to week 30 with four
// weeks off among them (one after the 7th, a winter break of two after the 13th, one after the 20th), the playoffs weeks 31
// and 32, and the off-season the rest -- the men on holiday till week 50, then three weeks of pre-season -- however far the
// playoffs went. The off-season runs on till something needs you, or a week at a time; nobody trains, comes on, gets hurt or
// has anything to say in it. A season's development, fans and events count as many weeks as they did. Old saves carried over.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-year-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });

// --- THE CALENDAR ----------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, at=(phase,md,day,poRound)=>yrWeek({phase,md,day,poRound});
  return { off:Object.values(MG_OFF).reduce((a,b)=>a+b,0), last:MG_LAST_WK, out:MG_OUT, md:[1,7,8,13,14,20,21,26].map(mdWeek), lg:[0,6,7,12,13,19,20,25].map(m=>at('league',m)), br:[at('winter',7,1),at('winter',13,1),at('winter',13,2),at('winter',20,1)],
    po:[at('playoffs',26,0,0),at('playoffs',26,0,1),at('playoffs',26,0,2)], sum:[at('summer',0,1),at('summer',0,19),at('summer',0,20),at('summer',0,22)], hol:[1,19,20,22].map(day=>holSum({phase:'summer',day})),
    start:{day:d.day,phase:d.phase,lab:mgPhaseLabel(d),short:mgWeekShort(d),word:mgForwardWord(d),tw:d.tw,y52:d.y52} }; })()`.replace('MG_LAST_WK','MG_END'));
info(JSON.stringify(r));
ok(r.off === 4 && r.last === 30 && r.out === 22 && r.md.join() === '1,7,9,14,17,23,25,30' && r.lg.join() === r.md.join(), 'four weeks off: the league\'s 26 games in weeks 1 to 30 (the 8th in week 9, the 14th in 17, the 21st in 25)');
ok(r.br.join() === '8,15,16,24' && r.po.join() === '31,32,32' && r.sum.join() === '31,49,50,52' && r.hol.join() === 'true,true,false,false', 'the weeks off 8, 15, 16 and 24; the playoffs 31 and 32; the off-season from 31, pre-season weeks 50 to 52');
ok(r.start.phase === 'summer' && r.start.day === 20 && r.start.lab === 'Pre-season · week 50 of 52 · Mon 24 Aug' && r.start.short === 'Mon 24 Aug' && r.start.word === 'NEXT DAY' && r.start.tw === 1 && r.start.y52, 'a new career starts at pre-season: ' + r.start.lab);

// --- A YEAR, WEEK BY WEEK, THEN EACH WAY IT CAN END --------------------------------------------------------------------------------------
await K(`(()=>{ window.S0=JSON.stringify(CAREER.data);
  // a season from its first Monday to the next one's end: what each Monday was
  window.year=()=>{ const d=CAREER.data=JSON.parse(S0), L=[], s=d.season; let last=-1;
    for(let i=0;i<900;i++){ if(d.season>s&&d.phase==='league') break;
      if(d.wday==='mon'&&d.weeks!==last){ last=d.weeks; L.push({w:yrWeek(d),ph:d.phase,md:d.md,day:d.day,tw:d.tw,wk:d.weeks,lab:mgPhaseLabel(d),dl:isDeadline(d),win:mgWindowOpen(d),ww:mgWindowWeeks(d),wkN:d.wkN,s:d.season,pile:d.pile?d.pile.list.map(x=>x.k):null,inj:d.roster.filter(p=>p.inj>0).length}); }
      d.offers=[]; d.bbo=null; d.mom=null; for(const p of d.roster){ p.wantsOut=false; p.cAsk=null; if(d.phase!=='summer') p.cond=1; }
      if(d.phase==='review'){ mgNewSeason(d); continue; }
      const g=mgNextGame(d); if(d.wday==='mon'||!g){ mgForward(d); continue; }
      mgPlayGame(d,null); d.press=null; }
    return L; };
  return 1; })()`);
r = await K(`(()=>{ const out={}; const L=year(); out.n=L.length; const S1=L.filter(x=>x.s===1), S2=L.filter(x=>x.s===2);
  out.weeks=S1.map(x=>x.w); out.w2=S2.map(x=>x.w); out.po=S1.filter(x=>x.ph==='playoffs').length; out.day0=S2[0].day; out.labs=L.filter(x=>[8,9,15,16,24,31,50,51].includes(x.w)).map(x=>x.lab);
  out.dl=L.filter(x=>x.dl).map(x=>x.w); out.win=L.map(x=>x.win?1:0).join(''); out.wwBad=L.filter(x=>x.win&&x.ww<1||!x.win&&x.ww).length; out.wk1=L.map((x,i)=>i&&x.wk!==L[i-1].wk+1?i:0).filter(Boolean);
  out.ww=S2.map(x=>x.ww).join(); out.tw=[S1[0].tw,S1[S1.length-1].tw,S2[0].tw,S2[S2.length-1].tw];
  out.hp=S2.filter(x=>x.ph==='summer'&&x.day<20).map(x=>x.pile); out.p1=(S2.find(x=>x.day===20)||{}).pile; return out; })()`);
info('season 1: ' + r.weeks.join(' ')); info('then: ' + r.w2.join(' ')); info(r.labs.join(' | ')); info('off-season papers: ' + JSON.stringify(r.hp)); info('pre-season papers: ' + r.p1);
const seq = r.weeks.slice(3).concat(r.w2);
ok(r.weeks.slice(0, 3).join() === '50,51,52' && seq.join() === [...Array(52)].map((_, i) => i + 1).join() && r.wk1.length === 0, 'three weeks of pre-season, then a year of 52 Mondays, every week once, in order');
ok(r.day0 === 1 + r.po && r.w2[0] === 31 + r.po, 'the off-season from the week after your last game (week ' + r.w2[0] + ')');
ok(r.dl.join() === '16', 'deadline day once: week 16, the winter break\'s second');
ok(r.wwBad === 0 && r.ww.split(',').map(Number).every((x, i, A) => !i || x === A[i - 1] - 1), 'the window open from the off-season to it, its weeks counted down');
ok(r.hp.slice(1).every(p => !p || p.every(k => !/^(mor|next|derby|scout|out|word|contract|phys|shirts|money)$/.test(k))) && r.p1 && r.p1.includes('mor') && r.p1.includes('word'), 'papers in the off-season only when something has happened; the full pile again in pre-season');
const tw = r.tw; ok(tw[3] - tw[1] === 3 && tw[2] === tw[1], 'the off-season\'s weeks don\'t count towards development, pre-season\'s three do (' + tw.join(' ') + ')');
r = await K(`(()=>{ const f=(P,poR)=>{ const d=JSON.parse(S0); const id=d.clubId, o=d.div[d.tier].filter(x=>x!==id); d.po={}; d.po[d.tier]=P(id,o); return poWks(d); };
  const wks=pk=>{ const d=JSON.parse(S0); d.phase='summer'; d.md=0; d.day=1+pk; let n=0; while(d.phase!=='league'){ mgNextWeek(d); n++; } return {first:MG_END+pk, n, last:yrWeek({phase:'summer',day:22})}; };
  return { p0:f((me,o)=>({semis:[[o[0],o[1]],[o[2],o[3]]],final:null})), p1:f((me,o)=>({semis:[[me,o[1]],[o[2],o[3]]],final:[o[1],o[2]]})), p2:f((me,o)=>({semis:[[me,o[1]],[o[2],o[3]]],final:[me,o[2]]})), w:[0,1,2].map(wks) }; })()`);
ok(r.p0 === 0 && r.p1 === 1 && r.p2 === 2 && r.w.every(x => x.first + x.n === 52), 'out of the playoffs, out in the semi-final or in the final: 52 weeks each time (' + r.w.map(x => x.first + '+' + x.n).join(', ') + ')');

// --- THE OFF-SEASON: THE MEN AWAY ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data=JSON.parse(S0); d.phase='summer'; d.day=2; d.season=2; d.wkN=2; d.wday='mon'; const p=d.roster.find(x=>x.role!=='GK'), q=d.roster.find(x=>x!==p&&x.role!=='GK'), z=d.roster.find(x=>x!==p&&x!==q);
  const W=d.weeks, h0=d.roster.map(x=>[x.id,x.ovr,x.mor??null].join()).join('|'), f0=[d.fans,d.pres??null].join(), sp0=(d.shirtAcc||0), tw0=d.tw; for(const x of d.roster) x.cond=0.6;
  p.cAsk={wk:W}; q.ment={by:z.id,until:W+4}; z.fut=W+3; z.noc={w:W+6,id:1};
  const why=talkCan(d,p,'praise'), care=careOpts(d,p).map(o=>o.why||o[3]||''), tm=teamWhy(d,'win');
  for(let i=0;i<8;i++){ mgNextWeek(d); d.offers=[]; }
  return { dw:d.weeks-W, day:d.day, same:d.roster.map(x=>[x.id,x.ovr,x.mor??null].join()).join('|')===h0, tw:d.tw-tw0, fans:[d.fans,d.pres??null].join()===f0, acc:(d.shirtAcc||0)<=sp0, cond:d.roster.filter(x=>condOf(x)<0.95).length,
    clocks:[d.weeks-(p.cAsk?p.cAsk.wk:-99), q.ment?q.ment.until-d.weeks:null, z.fut-d.weeks, z.noc?z.noc.w-d.weeks:null], inj:d.roster.filter(x=>x.inj>0).length, why, care, tm, mom:d.mom||null }; })()`);
info(JSON.stringify(r));
ok(r.dw === 8 && r.day === 10 && r.same && r.tw === 0 && r.fans && r.acc && r.inj === 0 && !r.mom, 'eight weeks of the off-season: nobody comes on, sours, gets hurt; the fans and the shop as they were');
ok(r.clocks.join() === '0,4,3,6' && r.cond === 0, 'what\'s counted in weeks for a man waits for him; everyone\'s rested');
ok(/holiday/.test(r.why) && /holiday/.test(r.tm), 'no talks and nothing for the side till they\'re back: "' + r.why + '"');

// --- THE DAYS RUN ON TO PRE-SEASON, TILL SOMETHING NEEDS YOU (v379: the blue button; the orange one's a day) --------------------------------------------------------------------------------------
r = await K(`(()=>{ const out=[]; for(let i=0;i<40;i++){ const d=CAREER.data=JSON.parse(S0); d.phase='summer'; d.day=1; d.season=2; d.wkN=1; d.wday='mon'; d.offers=[]; d.lv.market=2; const w0=d.weeks, x=mgRunOn(d); out.push({n:d.weeks-w0,day:d.day,k:x&&x.k!=='pre'?x.k:null,pre:!!x&&x.k==='pre',dow:dowOf(d),say:x&&x.k!=='pre'?runSay(d,x):'',ph:d.phase}); } return out; })()`);
info('stops: ' + r.map(x => (x.k || 'pre') + '@' + x.day).join(' ')); info(r.filter(x => x.say).slice(0, 3).map(x => x.say).join(' | '));
ok(r.every(x => x.ph === 'summer' && x.day <= 20 && x.n === x.day - 1 && (x.k || x.pre && x.day === 20 && x.dow === 0)) && r.some(x => x.k) && r.filter(x => x.say).every(x => /\.$/.test(x.say) && !/^Week/.test(x.say)), 'it stops for a bid, an answer or a man on offer, and never past pre-season\'s first Monday');

// (and on the hub: the day's button, the blue one that runs the days on beside it)
r = await K(`(()=>{ const d=CAREER.data=JSON.parse(S0); d.phase='summer'; d.day=5; d.season=2; d.wkN=5; d.wday='mon'; d.offers=[]; d.pile=null; renderHub(); const h=document.getElementById('careerHub'), b=h.querySelector('.chPlay[data-mg="forward"]'), w=h.querySelector('[data-mg="week"]');
  return { b:b&&b.textContent.trim(), w:!!w, act:hubWeekAct(d), top:document.getElementById('chPhase').textContent.trim(), next:hubNext(d)&&hubNext(d).day }; })()`);
info(JSON.stringify(r));
ok(/NEXT DAY/.test(r.b) && r.w && r.act === 'forward' && /^Mon 10 May · Off-season/.test(r.top) && r.next === 'Matchday 1 · Sat 19 Sep', 'the hub in week 35 (' + r.top + '): ' + r.b + ', the days running on beside it, matchday 1 on its date');
const wk = await K(`(()=>{ const d=CAREER.data, a=absDay(d); document.querySelector('#careerHub [data-mg="forward"]').click(); const one=absDay(CAREER.data)-a; CAREER.data.lv.market=0; CAREER.data.post=[]; document.querySelector('#careerHub [data-mg="week"]').click(); return {one,day:CAREER.data.day,ph:CAREER.data.phase,dow:dowOf(CAREER.data)}; })()`);
ok(wk.one === 1 && wk.ph === 'summer' && wk.dow === 0 && wk.day > 6, 'NEXT DAY goes one day; the blue one runs on (to ' + (wk.day === 20 ? 'pre-season\'s first Monday' : 'week ' + (30 + wk.day)) + ')');

// --- THE WEEKS OFF -------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const out={}; const mk=(ph,md,day)=>{ const d=CAREER.data=JSON.parse(S0); d.phase=ph; d.md=md; d.day=day; d.season=1; d.wkN=20; d.wday='mon'; d.offers=[]; d.pile=null; d.lg[d.tier].fx.slice(0,md).forEach(R=>R.forEach(m=>{ m[2]=m[3]=1; })); return d; };
  for(const md of [7,13,20]){ const d=mk('league',md,0); mgAfterRound(d); const a={ph:d.phase,day:d.day,lab:mgPhaseLabel(d),word:mgForwardWord(d),next:hubNext(d).day,n:d.news[0].t}; let n=0, tw=d.tw; while(d.phase==='winter'){ mgNextWeek(d); n++; } a.n2=n; a.tw=d.tw-tw; a.back=[d.phase,d.md,yrWeek(d)].join(); a.win=mgWindowOpen(d); out[md]=a; }
  const d=mk('league',3,0); mgAfterRound(d); out[3]={ph:d.phase};
  const p=mk('winter',13,1); out.miss=[phMiss(p,7),phMiss(p,14),phMiss(p,15),phMiss(p,22),phMiss(mk('league',7,0),8),phMiss(mk('league',6,0),10),phMiss(mk('league',6,0),20)]; out.dev=[devIn(Object.assign(mk('league',5,0),{tw:6})),devIn(Object.assign(mk('league',5,0),{tw:8})),devIn(Object.assign(mk('league',6,0),{tw:7}))];
  out.deal=[laWksLeft(mk('league',0,0)),laWksLeft(mk('winter',13,1)),laWksLeft(mk('league',25,0)),laWksLeft(mk('summer',0,20))]; return out; })()`);
info(JSON.stringify(r));
ok(r[3].ph === 'league' && [7, 13, 20].every(m => r[m].ph === 'winter' && r[m].day === 1 && r[m].back.startsWith('league,' + m)) && r[7].n2 === 1 && r[13].n2 === 2 && r[20].n2 === 1, 'a week off after the 7th and the 20th, two after the 13th, then the league');
ok(r[7].lab === 'Week off · week 8 of 52 · Mon 2 Nov' && r[13].lab === 'Winter break · week 15 of 52 · Mon 21 Dec' && r[7].word === 'NEXT DAY' && r[13].word === 'NEXT DAY' && r[7].win && !r[13].win && !r[20].win, 'they\'re called so; the window shuts after the winter break\'s');
ok(r[7].next === 'Matchday 8 · Sat 14 Nov' && r[13].next === 'Matchday 14 · Sat 9 Jan', 'the next game: ' + r[7].next + ', ' + r[13].next);
ok(r.miss.join() === '0,0,0,1,1,1,2' , 'a hurt man misses games, not weeks off (' + r.miss.join(' ') + ')');
ok(r.dev.join() === '4,1,3', 'the coaches\' next report over a week off (' + r.dev.join(' ') + ')');
ok(r.deal.join() === '30,16,1,33', 'a deal\'s weeks left: ' + r.deal.join(', '));

// --- THE FIXTURES' DATES (v379; the weeks of the year before) ------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data=JSON.parse(S0); d.phase='league'; d.md=0; d.wday='mon'; const h=mgFixturesTab(d).split('<div class="mgFx').slice(1).filter(x=>/^( next)?"/.test(x)).map(x=>(x.match(/class="md">([^<]+)</)||[])[1]);
  const at=[]; for(const m of [0,6,7,12,13,19,20,25]){ d.md=m; at.push(daySay(wkN0(yrWeek(d),5),'s')===h[m]); }
  d.cup=null; const c=[]; for(const g in CUP_CAL) if(CUP_CAL[g][0]==='coco') c.push(cupWeeks(d,'coco',CUP_CAL[g][1]).map(w=>daySay(wkN0(w,5),'s')).join()); return { h, at, c, off:[8,15,16,24].map(w=>daySay(wkN0(w,5),'s')) }; })()`);
info(JSON.stringify(r));
ok(r.h.length === 26 && r.h[0] === '19 Sep' && r.h[25] === '10 Apr' && r.off.every(w => !r.h.includes(w)) && r.at.every(Boolean), 'the fixtures give their games by date, as the top bar and the calendar do (' + r.h[0] + ' to ' + r.h[25] + ', none on ' + r.off.join(', ') + ')');
ok(r.c.length >= 4 && r.c.every(w => r.h.includes(w)), 'a cup night\'s week is one with a league game (its Saturdays: ' + r.c.join(', ') + ')');

// --- THE SAME SEASON'S WORTH -------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const c=(ph,md,day)=>wkCounts({phase:ph,md,day}); let n=0; for(let i=20;i<=22;i++) n+=c('summer',0,i); for(let m=0;m<26;m++) n+=c('league',m,0); n+=c('winter',13,1);
  const off=[c('summer',0,1),c('summer',0,19),c('winter',7,1),c('winter',13,2),c('winter',20,1)]; let bids=0, loans=0; for(let i=2;i<=22;i++){ const d={phase:'summer',day:i,season:2}; bids+=bizK(d); loans+=bizP(d,0.3,0.12); }
  return { n, off, bids:Math.round(bids*100)/100, loans:Math.round(loans*100)/100, first:bizK({phase:'summer',day:20,season:1}) }; })()`);
info(JSON.stringify(r));
ok(r.n === 30 && r.off.every(x => !x), 'thirty weeks a season count, as before (3 of pre-season, 26 of the league, one of the winter break)');
ok(Math.abs(r.bids - 4.5) < 0.4 && Math.abs(r.loans - 0.9) < 0.1 && r.first === 1.5, 'a summer\'s bids and loans as many as in the three weeks it was (' + r.bids + ' to 4.5, ' + r.loans + ' to 0.9)');

// --- TIRED MEN: eight seasons, nobody ever rested ------------------------------------------------------------------------------------------------
const sl = []; for(let k = 0; k < 8; k++) sl.push(await K(`(()=>{ const d=CAREER.data=JSON.parse(S0); MGUI.noPile=true; for(const p of d.roster) mgSetOvr(p,75); const kick=[]; let n=0;
  while(d.phase!=='review'&&n++<400){ d.pile=null; d.mom=null; if(d.wday==='mon'){ mgForward(d); continue; } const g=mgNextGame(d); if(!g){ mgPlayoffsOut(d); continue; }
    if(g.kind==='league') kick.push(mgStarters(d).filter(p=>!p.inj&&!(p.injB>0)&&p.role!=='GK').map(p=>condOf(p))); mgPlayGame(d,null,null); d.press=null; }
  const m=a=>a.reduce((t,b)=>t+b,0)/a.length; MGUI.noPile=false; return [m(kick.slice(1,6).flat()),m(kick.slice(-6).flat())]; })()`));
const avg = i => sl.reduce((t, x) => t + x[i], 0) / sl.length;
ok(avg(0) - avg(1) >= 0.04 && avg(1) > 0.8 && avg(1) < 0.9, 'never rested, your men still slide with the weeks off in it: ' + Math.round(avg(0) * 100) + '% in the first games, ' + Math.round(avg(1) * 100) + '% in the last six (eight seasons)');

// --- OLD SAVES -----------------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const old=(ph,md,day)=>{ const d=JSON.parse(S0); delete d.y52; delete d.tw; d.phase=ph; d.md=md; d.day=day; d.weeks=17; d.wkN=17; mgMigrate(d); const a=[d.phase,d.md,d.day,yrWeek(d),d.tw,d.y52].join(); mgMigrate(d); return [a,[d.phase,d.md,d.day,yrWeek(d),d.tw,d.y52].join()===a]; };
  return [old('summer',0,1),old('summer',0,3),old('winter',13,1),old('league',10,0)]; })()`);
info(JSON.stringify(r));
ok(r.every(x => x[1]) && r.map(x => x[0]).join(' ') === 'summer,0,20,50,17,true summer,0,22,52,17,true winter,13,2,16,17,true league,10,0,12,17,true', 'a save from before: its pre-season weeks 50 to 52, its winter break the last week of it, the league where it was; once');

rep.finish() && process.exitCode === undefined && (process.exitCode = 1);
await browser.close();
