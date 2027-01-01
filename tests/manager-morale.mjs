// FOOTBALL CLASSIC, CHARACTER AND MORALE: traits drawn from a man's hidden values (never his numbers), each with a good
// side and a cost, coming out over his first weeks at the club and sooner when you talk to him. Morale, his and the
// side's: the side moves with results against what was expected, softened by a leader's armband and sharpened by a
// hot-head's; each man by his minutes against what he expects, his form, the side's mood, his resilience. Match day:
// high, a little more stamina and composure; low, less of those and of his reading of the game (a lot less at rock
// bottom), played or simulated. A long low costs his touch in training. An unhappy, ambitious man asks to leave (the
// market comes for him, he won't renew); a loyal servant renews for less and may not go. The captain and his vice: the
// side's strongest leaders till you name them. A word with him (v103, in place of the check-ins): an unhappy man asks
// for one in the Monday papers, the two unhappiest a week. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-mor-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });   // (it goes through the Monday papers itself)
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Mood Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
// hidden values by letter, in the order lr pro ad rs du ch te am lo ('a' 1 ... 'j' 5.5 ... 's' 10)
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.lv.market=1; window.HV=(o)=>{ const k=['lr','pro','ad','rs','du','ch','te','am','lo'], v=Object.assign({lr:5.5,pro:5.5,ad:5.5,rs:5.5,du:5.5,ch:5.5,te:5.5,am:5.5,lo:5.5},o); return k.map(x=>devEnc(v[x])).join(''); }; mgSave(d); return 1; })()`);

// --- traits: from his hidden values -------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster[0], t=o=>{ p.hv=HV(o); return traitsOf(p,d).map(x=>x.n).join('|'); };
  const out={ plain:t({}), leader:t({ch:8,te:7}), charis:t({ch:8,te:4.5}), hot:t({te:2}), calm:t({te:8.5}), ambit:t({am:8.5}), quiet:t({pro:8,ch:3}), poor:t({pro:2}), determ:t({rs:8,am:7}),
    frust:t({am:7.5,te:3.5}), team:t({am:4,lo:7,te:6}), incon:t({te:3,rs:3}) };
  p.since=d.season; out.loyalNew=t({lo:8}); p.since=d.season-3; out.loyalOld=t({lo:8}); p.since=d.season;
  const tr=TRAITS.find(x=>x.k==='leader'); out.sides=!!(tr.up&&tr.down); out.short=TRAITS.every(x=>x.n.length<=24&&x.up.length<=28&&x.down.length<=28);
  return out; })()`);
info('traits: ' + JSON.stringify(r));
ok(r.plain === '' && r.leader === 'Natural Leader' && r.charis === 'Charismatic' && /Hot-Headed/.test(r.hot) && r.calm === 'Calm Under Pressure' && r.ambit === 'Highly Ambitious'
   && r.quiet === 'Quiet Professional' && r.poor === 'Poor Trainer' && /Determined/.test(r.determ) && /Easily Frustrated/.test(r.frust) && r.team === 'Team Player' && /Inconsistent/.test(r.incon),
  'traits drawn from his hidden values: an ordinary man none; a leader, a hot-head, the calm, the ambitious, the quiet professional, the poor trainer, the determined, the easily frustrated, the team player, the inconsistent');
ok(r.loyalNew === '' && r.loyalOld === 'Loyal Servant' && r.sides && r.short, 'a Loyal Servant only after three seasons at the club; each trait a good side and a cost, all in a few words');
// --- RESTED (v362): left out while he's tired -- the yellow a tenth of what it'd cost him, the red nothing; a week he's
// rested isn't held against a promise of games; the fresh mind it as they did
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, p=R.filter(q=>q.role!=='GK').sort((a,b)=>b.ovr-a.ovr)[0], keep=JSON.stringify([p.hv,p.mor,p.fm,p.cond,p.prom||null,d.tm,d.mgw]), o={}; p.hv=HV({});
  const wk=(c,prom)=>{ delete p.sqr; p.mor=6.5; p.fm=FORM_BASE; d.tm=6.5; d.rf=[]; d.mgw=0; for(const q of R){ q.wmw=0; delete q.wrs; } if(c===1) delete p.cond; else p.cond=c; if(prom) p.prom={k:0,n:0}; else delete p.prom;
    mgTireGame(d,d.clubId,R.filter(q=>q!==p).slice(0,9),false); const x=p.wrs||0; morWeek(d); return { d:+(p.mor-6.5).toFixed(2), x, left:p.wrs==null, k:p.prom?p.prom.k:null }; };
  o.fresh=wk(1); o.green=wk(0.86); o.yellow=wk(0.84); o.yellow2=wk(0.66); o.red=wk(0.64); o.prom=wk(0.5,1); o.promF=wk(1,1); delete p.prom; delete p.sqr;   // (v401: his role looks back four weeks: each of these a week on its own)
  p.mor=6.5; d.mgw=0; p.fm=FORM_BASE; d.tm=6.5; morWeek(d); o.none=+(p.mor-6.5).toFixed(2); p.mor=6.5; d.mgw=1; p.wmw=1; p.wrs=1; d.tm=6.5; morWeek(d); o.up=+(p.mor-6.5).toFixed(2); p.mor=6.5; d.mgw=1; p.wmw=1; d.tm=6.5; morWeek(d); o.up0=+(p.mor-6.5).toFixed(2);
  const K0=JSON.parse(keep); p.hv=K0[0]; p.mor=K0[1]; p.fm=K0[2]; if(K0[3]==null) delete p.cond; else p.cond=K0[3]; delete p.prom; d.tm=K0[5]; d.mgw=K0[6]; for(const q of R){ q.wmw=0; delete q.cond; } return o; })()`);
info('left out for a week, by his fitness: ' + JSON.stringify(r));
ok(r.fresh.d < -0.5 && r.green.d === r.fresh.d && r.yellow.d <= r.none /* (v367: under 0 before; some squads pull him up a touch that week anyway) */ && r.yellow.d >= r.fresh.d * 0.2 && r.yellow2.d === r.yellow.d && r.red.d === r.none && r.red.x === 1 && r.red.left,
  'left out for the week: fresh, his mood drops ' + -r.fresh.d + '; tired in the yellow only ' + -r.yellow.d + '; in the red not at all (' + r.red.d + ', the same as a week without a game)');
ok(r.prom.k === 0 && r.promF.k === 1 && r.up === r.up0, 'a week he was rested in the red isn\'t counted against a promise of games (fresh, it is); rest never lifts a man who played');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster[1]; p.hv=HV({ch:8,te:7,am:8.5}); p.kt=0; p.kw=0; const n0=(p.kt||0); for(let i=0;i<4;i++){ d.wday='mon'; morWeek(d); } return { n0, n4:p.kt, of:traitsOf(p,d).length }; })()`);
ok(r.n0 === 0 && r.n4 === 1 && r.of === 2, 'yours come out over his first weeks: none known at first, one after four weeks (of his ' + r.of + ')');

// --- the side's mood: results against what was expected; the captain's character -------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, s=mgStrength(d,d.clubId); const run=(cap,res,opp)=>{ d.tm=6.5; const c=d.roster.find(x=>x.id===d.cap); c.hv=HV(cap); morAfterGame(d,{win:res===1,draw:res===0,oppOvr:opp}); return +(d.tm-6.5).toFixed(2); };
  const lu=ensureLineup(d); d.cap=d.roster[lu.atk[0]].id;
  const run10=()=>{ d.tm=6.5; const c=d.roster.find(x=>x.id===d.cap); c.hv=HV({}); for(let i=0;i<10;i++) morAfterGame(d,{win:false,draw:false,oppOvr:s+10}); return +(d.tm-6.5).toFixed(2); };
  return { upset:run({},1,s+10), expected:run({},1,s-10), shock:run({},-1,s-10), leaderLoss:run({ch:8.5,te:7},-1,s-10), hotLoss:run({te:2},-1,s-10), betterLoss:run({},-1,s+10), ten:run10() }; })()`);
info('the side after a game: ' + JSON.stringify(r));
ok(r.upset > r.expected && r.expected > 0 && r.shock < 0 && r.leaderLoss > r.shock && r.hotLoss < r.shock, 'a win over a better side lifts it most (' + r.upset + ', an expected one ' + r.expected + '); a shock loss sinks it (' + r.shock + '), less under a Natural Leader\'s armband (' + r.leaderLoss + '), more under a hot-head\'s (' + r.hotLoss + ')');
ok(r.betterLoss <= -0.3 && r.betterLoss > r.shock && r.ten <= -2.5,   /* (v176: at least the floor's worth, give or take his leaders -- -0.4 was chancy, -0.38 a run) */ 'and no defeat is a shrug (v170): losing to a better side costs ' + r.betterLoss + ' (it was about -0.14), and ten in a row ' + r.ten + ' before any coming back');

// --- his week: minutes against what he expects ------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), star=d.roster[lu.atk[0]], sub=d.roster[lu.bench[2]];
  const wk=(p,share,o)=>{ delete p.sqr; p.hv=HV(o||{}); p.mor=6.5; p.fm=6.6; d.tm=6.5; d.mgw=2; for(const q of d.roster) q.wmw=0; p.wmw=2*share; morWeek(d); return +(p.mor-6.5).toFixed(2); };
  return { benchedAmbitious:wk(star,0,{am:8.5}), benchedFrust:wk(star,0,{am:8,te:3}), playing:wk(star,1,{}), benchedTeam:wk(sub,0,{am:4,lo:7,te:6}) }; })()`);
info('his week: ' + JSON.stringify(r));
ok(r.benchedAmbitious < -0.2 && r.benchedFrust < r.benchedAmbitious && r.playing >= -0.09 /* (v367: -0.05 was chancy, -0.06 a run in five by the squad dealt) */ && r.benchedTeam > r.benchedAmbitious, 'a week on the bench: an ambitious man down ' + r.benchedAmbitious + ', the easily frustrated more (' + r.benchedFrust + '), a team player hardly (' + r.benchedTeam + '); playing every game, he\'s fine (' + r.playing + ')');

// --- match day ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, tm0=d.tm, lu=ensureLineup(d), p=d.roster[lu.atk[1]], st=mgStats(p), entry=()=>careerLineupYours(d).squad.find(e=>e.ri===lu.atk[1]).stats; d.tm=MOR0;   // (the side settled: his own mood alone -- v155, the side's is on top)
  p.mor=9.6; const hi=entry(); p.mor=1; const lo=entry(); p.mor=6.5; const mid=entry(); const s0=mgStrength(d,d.clubId); for(const q of d.roster) q.mor=1; const sLow=mgStrength(d,d.clubId); for(const q of d.roster) q.mor=9.6; const sHigh=mgStrength(d,d.clubId); for(const q of d.roster) q.mor=6.5; d.tm=tm0;
  const ks=['stamina','composure','offIQ','defIQ'];   // (each down MOR_DOWN's most -- or as far as 1, for one already that low)
  return { hi:[hi.stamina-st.stamina,hi.composure-st.composure,hi.offIQ-st.offIQ].map(v=>+v.toFixed(2)),   /* (v340: stats in tenths -- 6.3+1 isn't 7.3 to the last bit) */ lo:ks.map(k=>+(lo[k]-st[k]).toFixed(2)), loWant:ks.map(k=>+(Math.max(1,st[k]-MOR_DOWN[1])-st[k]).toFixed(2)), mid:mid.stamina===st.stamina&&mid.offIQ===st.offIQ, s:[+(sLow-s0).toFixed(1),+(sHigh-s0).toFixed(1)] }; })()`);
info('match day: ' + JSON.stringify(r));
ok(r.hi.join() === '1,1,0' && r.lo.join() === r.loWant.join() && r.lo.some(v => v === -0.9) && r.mid,   /* (v176: a man already low only down to 1 -- the check was chancy) */ 'match day: on top of the world, +1 stamina and composure (his reading of the game as it is); at rock bottom, -0.9 on every attribute (v291: -2.75 from v170, too much once moods went low; v150-v169: -1.5 on stamina, composure, Off IQ and Def IQ; one already low only down to 1): ' + r.lo.join(', ') + '; settled, as he is');
ok(r.s[0] < 0 && r.s[1] > 0, 'and a simulated game feels it: the side ' + r.s[0] + ' on paper all low, +' + r.s[1] + ' all high');

// --- the dressing room on the pitch, and no healing at the bottom (v170) -------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, tm0=d.tm, lu=ensureLineup(d), p=d.roster[lu.bench[0]]||d.roster[d.roster.length-1];
  d.tm=3; const low=tmOvr(d); d.tm=10; const high=tmOvr(d); d.tm=6.5;
  p.hv=HV({am:7}); p.mor=3; p.fm=FORM_BASE; const path=[]; for(let i=0;i<4;i++){ d.mgw=2; for(const q of d.roster) q.wmw=2; p.wmw=0; d.tm=6.5; d.wday='mon'; morWeek(d); path.push(+p.mor.toFixed(2)); }
  d.tm=tm0; return { low, high, path }; })()`);
info('the dressing room and the bottom: ' + JSON.stringify(r));
ok(r.low <= -0.5 && r.high > 0 && r.high < -r.low, 'a dressing room in the gutter (3) costs the side ' + r.low + ' a man on the day (v170: it was a quarter of a point a stat, as much as a buoyant one gives -- that\'s +' + r.high + ')');
ok(r.path.slice(0, 3).every(m => m < 4), 'a benched, ambitious man at 3 is still under 4 three weeks on with nothing done for him (' + r.path.join(', ') + '): out of there it\'s minutes, results and a word');

// --- development: a long low costs his touch ------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, mk=()=>{ const p=mgNewPlayer(d,'MID',64,27,{pot:64,sub:'CM'}); p.hv=HV({}); p.seed=4242; p.mo=0; p.fm=6.6; return p; }, a=mk(), b=JSON.parse(JSON.stringify(a));
  a.mor=2; b.mor=6.5; const tec=p=>{ const st=devUnpack(p.at), pg=devUnpackPg(p.pg); return DEV_KEYS.filter(k=>devGroup(k)==='tec').reduce((s,k)=>s+st[k]*2+pg[DEV_KEYS.indexOf(k)],0); }, t0=tec(a);
  for(let i=0;i<8;i++){ d.weeks=500+3*i; a.mw=b.mw=4; devTick(d,a,{T:0.75,gw:4}); devTick(d,b,{T:0.75,gw:4}); } return { low:+(tec(a)-t0).toFixed(2), ok:+(tec(b)-t0).toFixed(2) }; })()`);
ok(r.low < r.ok - 1, 'twenty-four weeks unhappy at 27: his touch ' + r.low + ' half points, against ' + r.ok + ' for his settled twin');

// --- wanting out ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find((q,i)=>i>=4&&!q.loan&&!mgNoSale(q)&&q.role!=='GK'); p.hv=HV({am:8.5});   // (v358: an ordinary man -- the hometown hero, or one signed on a free, never asks out)
  let weeks=0; for(;weeks<30&&!p.wantsOut;weeks++){ p.mor=2; d.wday='mon'; morWeek(d); }
  const news=d.news.some(x=>x.t===p.name+' wants to leave '+d.clubName+'.'); d.phase='summer'; d.offers=[]; for(let i=0;i<6;i++) mgAiBids(d,1.5); const bids=d.offers.filter(o=>o.pid===p.id).length;
  const renew=mgRenew(d,d.roster.indexOf(p),2); p.mor=7; d.wday='mon'; morWeek(d); const settled=!p.wantsOut;
  return { weeks, news, bids, renew, settled }; })()`);
ok(r.news && r.weeks < 30 && r.bids >= 1 && /won’t sign/.test(r.renew) && r.settled, 'an unhappy, ambitious man asks to leave (' + r.weeks + ' weeks): the news says so, clubs bid for him as if he were listed (' + r.bids + '), he won\'t renew ("' + r.renew + '"); happy again, he settles');

// --- the loyal servant ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find((q,i)=>i>=5&&!q.loan&&!mgNoSale(q)&&!q.wantsOut&&q.role!=='GK'); p.hv=HV({lo:8.5});   // (v358: one who can be sold, not asking out)
  p.since=d.season-4; p.ovr=Math.max(p.ovr,62); const full=mgDemand(d,p,false), w=mgRenewWage(d,p); let kept=0;   // (good enough to ask more than the least wage: 15% off shows)
  for(let i=0;i<40;i++){ const c=mgAiClubs(d).find(k=>k.budget>100000&&k.players.length<MG_MAX)||mgAiClubs(d)[0]; c.budget=Math.max(c.budget,1e7); d.offers=[{id:9000+i,pid:p.id,club:c.id,fee:1000,wk:d.wkN}]; const err=mgAcceptOffer(d,9000+i);
    if(err&&/doesn’t want to go/.test(err)) kept++; else if(!err){ const k=Object.values(d.world.clubs).find(x=>x.players.includes(p)); k.players.splice(k.players.indexOf(p),1); mgRosterAdd(d,p); p.since=d.season-4; } }
  return { full, w, kept }; })()`);
ok(r.w < r.full && r.kept >= 10 && r.kept <= 30, 'a Loyal Servant renews for less (' + r.w + ' against ' + r.full + ') and half the time won\'t go (' + r.kept + ' of 40 sales refused)');

// --- the armband ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; d.cap=null; d.vice=null; mgCaptains(d); const by=d.roster.slice().sort((a,b)=>leadOf(b,d)-leadOf(a,d));
  const auto=d.cap===by[0].id&&d.vice===by[1].id; const p=d.roster.find(x=>x.id!==d.cap&&x.id!==d.vice); const sen=d.roster.find(x=>x!==p&&x.id!==d.cap);
  sen.hv=HV({am:8,ch:9}); sen.age=30; p.hv=HV({ch:4}); p.mor=6.5; sen.mor=6.5; const err=mgSetCaptain(d,p.id,false);
  return { auto, err, cap:d.cap===p.id, pUp:p.mor, senDown:sen.mor, news:d.news[0].t }; })()`);
ok(r.auto && !r.err && r.cap && r.pUp === 7.5 && r.senDown === 5.5 && /new captain/.test(r.news), 'the armband: till you name them, the side\'s strongest leaders; named, he\'s lifted (6.5 to ' + r.pUp + '), and an ambitious senior passed over minds (' + r.senDown + ')');
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(120);
const capName = await K('CAREER.data.roster.find(p=>p.id===CAREER.data.cap).name');
await page.click(`#bpBody .laRow:has-text("${capName}")`); await page.waitForTimeout(150);   // (v353, layout A: him in short, then a tap on its head his card in full)
const capShort = await page.textContent('#bpBody .laR .laCard .a7Nm b');
const short = await page.textContent('#bpBody .laR .laCard .a7Nm i:not(.hic)');
await page.click('#bpBody .laR .a7Nm'); await page.waitForTimeout(150);
const head = await page.textContent('#bpBody .laFN b');
ok(/C$/.test(capShort.trim()) && !/captain/.test(short) && /C★*$/.test(head.trim()), 'his card says so, with the C by his name (v403: a band, not a word): in short "' + capShort.trim() + ' ' + short.trim() + '", in full ' + head.trim());

// --- a word with him, in your office on a Monday: the unhappiest now and then (v348; the two unhappiest a week v103-v347) ---------------
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);
await K(`(()=>{ const d=CAREER.data; d.phase='league'; d.wday='mon'; d.bids=[]; d.offers=[]; d.spOff=[]; for(const p of d.roster){ p.kt=0; p.mor=6.5; delete p.cAsk; delete p.wantsOut; }
  d.roster[2].hv=HV({ch:8,te:7}); d.roster[2].mor=3; d.roster[3].mor=4.6; d.roster[4].mor=4.2; d.roster[5].mor=4.9; pileBuild(d,{dev:null}); mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data, W=pileLeft(d).filter(x=>x.k==='word'), b=document.querySelector('#careerHub .cpPapers'); return { words:W.map(x=>d.roster.findIndex(p=>p.id===x.pid)), modal:document.getElementById('pileModal').classList.contains('on'), side:!!b&&getComputedStyle(b).display!=='none', n:document.getElementById('cpPapersN').dataset.k, left:pileLeft(d).length }; })()`);
info('the papers: ' + JSON.stringify(r));
await page.click('#careerHub .cpPapers'); await page.waitForTimeout(150);
ok(!r.modal && r.side && r.n === '!' && r.left > 0 && await K(`document.getElementById('pileModal').classList.contains('on')`) && r.words.length === 1 && r.words[0] === 2,
  'a Monday: the office waits behind its button (' + r.left + ' of them, its mark on), open when pressed, and the unhappiest asks for a word -- ' + r.words.join(' and ') + ', the one alone (v348; v103-v347 the two unhappiest)');
const n2 = await K('CAREER.data.roster[2].name');
for(let i = 0; i < 12; i++){   // (the others first, till he's in)
  if(/^Got a minute, boss\?/.test(await page.$eval('#pileModal .prBub p', e => e.dataset.s))) break;
  await page.click('#pileModal .ofB [data-pile="next"], #pileModal .ofB [data-pile="later"]'); await page.waitForTimeout(80); }
const ask = await page.innerText('#pileModal .ofCard');
await page.click('#pileModal .ofB [data-pile="talk"]'); await page.waitForTimeout(120);
const box = await page.innerText('#pileModal .ofCard');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster[2]; return { mor:p.mor, kt:p.kt }; })()`);
info('a word: ' + JSON.stringify({ ask, box, r }));
ok(/Got a minute, boss\?/.test(ask) && /MOOD\s*3\.0/.test(ask) && /Thanks for the chat, boss/.test(box) && /MOOD\s*3\.8 \(\+0\.8\)/.test(box) && /FITNESS\s*\d+%/.test(box) && /NEW TRAIT\s*NATURAL LEADER/.test(box) && r.mor === 3.8 && r.kt === 1,
  'an unhappy man asks for a minute and says what\'s wrong; talked to, his mood and how it moved, his fitness, a trait out ("' + box.split('\n').filter(Boolean).join(' / ') + '"); it lifts him (3 to ' + r.mor + ')');
r = await K(`(()=>{ const d=CAREER.data; d.wday='sat'; renderHub(); const sat={left:pileLeft(d).length, modal:document.getElementById('pileModal').classList.contains('on')}; d.wday='mon'; pileHide(); renderHub(); return sat; })()`);
ok(r.left === 0 && !r.modal, 'not on a matchday: the papers are Monday\'s');
// (v348) now and then: nobody the week after one asked; then the next unhappiest under 4.5 (4.6 and 4.9 never); the man you
// talked to not again for five weeks
r = await K(`(()=>{ const d=CAREER.data, out=[]; for(let i=0;i<6;i++){ d.weeks=(d.weeks||0)+1; pileBuild(d,{dev:null});
    out.push(pileLeft(d).filter(x=>x.k==='word').map(x=>d.roster.findIndex(p=>p.id===x.pid)).join('+')||'-'); } pileHide(); renderHub(); return out; })()`);
ok(r.join() === '-,4,-,-,2,-', 'a word now and then (v348): the next six Mondays ' + r.join(' ') + ' -- none the week after one, the next unhappiest under 4.5, the one you talked to five weeks on');
await K(`(()=>{ pileHide(); curTab.squad='Contracts'; openBuilding('squad'); return 1; })()`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.click(`#bpBody .laRow:has-text("${n2}")`); await page.waitForTimeout(150);
const longest = await page.$$eval('#bpBody .laR .laCard *', ns => Math.max(...ns.filter(e => !e.children.length).map(e => e.textContent.trim().length)));   // (v353: him in short, layout A's card)
ok(longest > 0 && longest <= 32, 'nothing on the card longer than a short line (' + longest + ' characters)');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
