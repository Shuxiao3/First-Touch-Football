// FOOTBALL CLASSIC, PLAYER DEVELOPMENT: a man's 27 attributes are his own (stored, a letter a tenth since v340) and his
// rating is what they rate; every third week each moves along a hidden meter -- filled by the room under its ceiling
// (his potential, hidden: reached, never passed), his age, his training, his minutes (diminishing returns), his
// professionalism, how quickly he learns, how much it matters to him, and his momentum; drained by age (his legs from 29,
// his touch from 31, reading the game never) and by bad training -- and below his best it comes back faster. The dice
// are his, the season's and the week's (a reload gives the same). The season's end grows nobody now; the review says how
// far each of yours came. Over seasons the world neither balloons nor wastes away. On a copy that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-dev-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await K(`(()=>{ window.D=mgNewCareer({slot:'1',manager:'T',clubName:'Dev Town',colors:['#c00','#fff'],code:'DEV',crest:{s:0,c:['#c00','#fff','#000']}}); D.story={vet:2,kid:2,phone:2};
  // a man of a given age and rating, his ceiling given, made as the world makes them
  window.XMK=(age,ovr,pot,role)=>{ const sub=role==='DEF'?'CB':role==='ATT'?'STK':role==='GK'?'GK':'CM', want=SUB_STYLES[sub]&&SUB_STYLES[sub][0];
    let p; for(let i=0;i<60;i++){ p=mgNewPlayer(D,role||'MID',ovr,age,{pot:pot??ovr,sub}); if(!want||p.style===want) break; }   // (v127: his position's commonest archetype every run -- a box-to-box midfielder -- so his dice are the same too)
    p.hv='jjjjjjjjj'; p.seed=424242; p.mo=0; return p; };   // (an ordinary man in every hidden way, the same dice each run)
  window.XCLONE=p=>Object.assign(JSON.parse(JSON.stringify(p)),{id:p.id+100000});
  window.XTICKS=(p,n,x)=>{ for(let i=0;i<n;i++){ D.weeks=(D.weeks||0)+3; if(x.gw) p.mw=x.gw*(x.share??1); devTick(D,p,x); } return p; };
  return 1; })()`);

// --- stored attributes -----------------------------------------------------------------------------------------
r = await K(`(()=>{ const all=[...D.roster,...mgAiClubs(D).flatMap(c=>c.players),...D.world.free];
  const okAt=all.every(p=>/^![#-~]{27}$/.test(p.at)&&/^![#-~]{27}$/.test(p.cl)&&/^![#-~]{27}$/.test(p.bs)&&/^[a-s]{9}$/.test(p.hv));   // (v340: a letter a tenth, a ! first; the hidden values a letter a half point still)   // (v370: 27, Long passing last)
  const rates=all.every(p=>p.ovr===clamp(cwOverall(p.role,devUnpack(p.at),p.style),32,p.star?99:97)), pot=all.every(p=>p.pot>=p.ovr&&p.pot===Math.max(p.ovr,clamp(cwOverall(p.role,devUnpack(p.cl),p.style),30,99)));   // (v202: by his playstyle)
  const under=all.every(p=>{ const a=devUnpack(p.at), c=devUnpack(p.cl); return DEV_KEYS.every(k=>c[k]>=a[k]); });
  const hv=all.flatMap(p=>Object.values(hvOf(p))), hvMean=hv.reduce((a,b)=>a+b,0)/hv.length;
  const p=D.roster[0], s0=JSON.stringify(mgStats(p)), a=devUnpack(p.at); a.speed=Math.min(10,a.speed+1.5); p.at=devPack(a);
  const s1=mgStats(p), e=careerLineupYours(D).squad.find(x=>x.ri===0);
  return { n:all.length, okAt, rates, pot, under, hvMin:Math.min(...hv), hvMax:Math.max(...hv), hvMean:+hvMean.toFixed(2), plays:s1.speed===a.speed&&e&&e.stats.speed===a.speed&&JSON.stringify(s1)!==s0 }; })()`);
info('attributes: ' + JSON.stringify(r));
ok(r.okAt && r.rates && r.pot && r.under, 'all ' + r.n + ' men: their own attributes, ceilings, bests and hidden values stored; the rating what the attributes rate, the potential what the ceilings rate, every attribute at or under its ceiling');
ok(r.hvMin >= 1 && r.hvMax <= 10 && Math.abs(r.hvMean - 5.5) < 0.4, 'the hidden values 1 to 10 in half points, about 5.5 on average (' + r.hvMean + ')');
ok(r.plays, 'what\'s stored is what plays: an attribute changed, his card and his match entry change with it');

// --- A MAN'S RATING (v122): weights out of 5, every stat counting for something --------------------------------------------
r = await K(`(()=>{ const OUTF=OUT_KEYS, lines=['DEF','MID','ATT'], o={};
  o.every=lines.every(l=>OUTF.every(k=>OVR_W[l][k]>=1&&OVR_W[l][k]<=6)&&Object.values(OVR_W[l]).some(v=>v===5)&&OVR_W[l].speed===6&&OUTF.every(k=>k==='speed'||OVR_W[l][k]<6)&&OVR_W[l].acceleration===5);   // (v144: pace the dearest -- speed 6, above every other, acceleration 5)
  o.gk=Object.entries(OVR_W.GK).map(([k,v])=>k+' '+v).join(', ');
  o.gkOk=GK_KEYS.every(k=>OVR_W.GK[k]>=2)&&['composure','passAcc','ballControl'].every(k=>OVR_W.GK[k]===1)&&Object.keys(OVR_W.GK).length===9;
  o.usual=['GK','DEF','MID','ATT'].map(r=>{ const s={}; for(const k in ARCH[r]) s[k]=ARCH[r][k]-STAT_DROP; return cwOverall(r,s)+'/'+Math.round(OVR_REF[r][0]*10); });   // (v229: his line's averages a point down, two up on what they rated then)
  // a defender: his shooting 1 and 10, and his tackling the same way
  const p=D.roster.find(q=>q.role==='DEF')||mgAiClubs(D).flatMap(c=>c.players).find(q=>q.role==='DEF'), st=devUnpack(p.at), at=o2=>cwOverall('DEF',Object.assign({},st,o2));
  o.shoot=[at({shotAcc:1,shotPower:1,longShots:1}),at({shotAcc:10,shotPower:10,longShots:10})]; o.tackle=[at({tackle:1,slideTackle:1,interceptions:1}),at({tackle:10,slideTackle:10,interceptions:10})];
  // a world rated on v121's weights, read now: every man rated again (his potential too), the leagues where they were
  // (v182) a world as a save from before v122 holds it: its men made the old way -- each style's offsets as they were (d181),
  // put on with the rest of his game (never his pace) moved to his rating -- not from the master sheet's numbers, which
  // no save that old has
  const oldMake=p=>{ const role=p.role, T=p.ovr, s=cwStatsForOVR(role,T,cwMul((p.seed>>>0)||1)), d=(STYLES[p.style]&&STYLES[p.style].d181)||{}, w=OVR_W[role], main=ovrMainBut(role);
    for(const k in d) s[k]=clamp(Math.round((s[k]+d[k])*2)/2,1,10);
    for(let it=0;it<12;it++){ const cur=cwOverall(role,s); if(Math.abs(cur-T)<=1) break; const step=cur<T?0.5:-0.5; for(const k of main) s[k]=clamp(s[k]+step,1,10); }
    const ks=ovrMainBut(role).sort((a,b)=>w[a]-w[b]); for(let it=0;it<60;it++){ const cur=cwOverall(role,s); if(cur===T) break; const k=ks[it%ks.length]; s[k]=clamp(s[k]+(cur<T?0.5:-0.5),1,10); }
    return s; };
  const all=[...D.roster,...mgAiClubs(D).flatMap(c=>c.players),...D.world.free], old=q=>clamp(Math.round(ovrMean(devUnpack(q.at),OVR_W_V121[q.role])*10),30,95);
  // (v229: and every stat a point up on today's, as a save from before v229 has them -- loaded, they come down a point
  // and the man's rated two up: every man the migration touches put back after)
  const up=x=>{ const o=devUnpack(x); for(const k in o) o[k]=clamp(o[k]+STAT_DROP,1,10); return devPack(o); }, every=[...new Set([...D.roster,...(D.youth||[]),...D.world.free,...Object.values(D.world.clubs).flatMap(c=>c.players||[])])];
  const keepAll=every.map(q=>[q.ovr,q.pot,q.at,q.cl,q.bs,q.fa]), ka=D.story&&D.story.kidAsk?Object.assign({},D.story.kidAsk):null;
  for(const q of all) if(q.at&&q.style) q.at=devPack(oldMake(q));
  for(const q of every){ if(q.at) q.at=up(q.at); if(q.cl) q.cl=up(q.cl); if(q.bs) q.bs=up(q.bs); }
  const tier=()=>{ const t={}; for(const c of mgAiClubs(D)){ (t[c.tier]=t[c.tier]||[]).push(...c.players.map(q=>q.ovr)); } return Object.values(t).map(v=>v.reduce((a,x)=>a+x,0)/v.length); };
  for(const q of all) q.ovr=old(q); const was=tier(), w0=all.map(q=>q.ovr); delete D.w122; delete D.st229; mgMigrate(D);
  const dd=all.map((q,i)=>q.ovr-w0[i]), now=tier();
  o.mig={ flag:D.w122, rated:all.every(q=>q.ovr===clamp(cwOverall(q.role,devUnpack(q.at)),32,q.star?99:97)), mean:+(dd.reduce((a,v)=>a+v,0)/dd.length).toFixed(2), most:Math.max(...dd.map(Math.abs)),
    same:+(dd.filter(v=>v===0).length/dd.length).toFixed(2), tiers:was.map((v,i)=>+(now[i]-v).toFixed(2)) };
  every.forEach((q,i)=>{ [q.ovr,q.pot,q.at,q.cl,q.bs,q.fa]=keepAll[i]; }); if(ka) D.story.kidAsk=ka;
  return o; })()`);
info('ratings out of 5: ' + JSON.stringify(r));
ok(r.every && r.gkOk, 'every outfield stat counts for every outfield line, 1 to 5 (the line\'s game 5) -- and his pace above all since v144, speed 6 and acceleration 5; a keeper\'s: his keeping, his feet a little (' + r.gk + ')');
ok(r.usual.every(x => x.split('/')[0] === x.split('/')[1]), 'a man of each line\'s usual make rates what he did on v121\'s weights (' + r.usual.join(', ') + ')');
ok(r.shoot[1] > r.shoot[0] && r.shoot[1] - r.shoot[0] >= 3 && r.shoot[1] - r.shoot[0] <= 8 && r.tackle[1] - r.tackle[0] > 2 * (r.shoot[1] - r.shoot[0]),
  'a defender\'s shooting counts a little now: ' + r.shoot.join(' -> ') + ' from all 1s to all 10s (his tackling the same way: ' + r.tackle.join(' -> ') + ')');
ok(r.mig.flag && r.mig.rated && r.mig.mean >= 2 && r.mig.mean <= 4 && r.mig.most <= 14 && r.mig.tiers.every(v => v >= 1.5 && v <= 5),   // (v229: two up -- every rating two higher, every stat a point lower; v230: a little more on the curve, the lower leagues most)   // (v144: a quick man or a slow one moves further, his pace dearer -- up to 6 here; it was 3 at most on v122's weights)   // (v267: the old world here is made on today's make, a slow man's pace off the floor, so he moves a point or two further: 13 at most, it was 11)
  'a career rated on v121\'s weights, read: every man rated again on these (' + Math.round(r.mig.same * 100) + '% the same, ' + (r.mig.mean >= 0 ? '+' : '') + r.mig.mean + ' on average, none by more than ' + r.mig.most + '), each league\'s average where it was, two up as every rating is now and a little more on the curve, the lower leagues most (' + r.mig.tiers.join(', ') + ')');

// --- a career from before Handling (v77): 25 letters a man -- his Handling from the rest of his keeping, his rating as it was
r = await K(`(()=>{ const ps=[...D.roster,...mgAiClubs(D).flatMap(c=>c.players)].filter(p=>p.role==='GK').slice(0,6), cut=s=>{ const o=devUnpack(s); return DEV_KEYS.slice(0,25).map(k=>devEnc(o[k])).join(''); };   // (v340: as such a save has it, a letter a half point)
  const w0=Object.fromEntries(Object.entries(OVR_W_V121.GK).filter(([k])=>k!=='gkHandling')), old=st=>{ let s=0,n=0; for(const k in w0){ s+=st[k]*w0[k]; n+=w0[k]; } return Math.round(s/n*10); };   // (his rating as it was then: no Handling in it, v121's weights)
  const v121=st=>{ const w=OVR_W_V121.GK; let s=0,n=0; for(const k in w){ s+=st[k]*w[k]; n+=w[k]; } return Math.round(s/n*10); };
  const was=ps.map(p=>({ ovr:p.ovr, at:p.at, pg:p.pg })); for(const p of ps){ p.at=cut(p.at); p.cl=cut(p.cl); p.bs=cut(p.bs); p.ovr=old(devUnpack(p.at)); if(p.pg) p.pg=p.pg.slice(0,50); }
  const read=ps.map(p=>{ const a=devUnpack(p.at); return a.gkHandling===gkHandlingFor(a)&&Math.abs(v121(a)-p.ovr)<=1; });
  delete D.w122; delete D.st163; mgMigrate(D);   // (a save that old was rated on v121's weights: read, it's rated again on v122's -- and from before v163 too)
  const len=ps.every(p=>devIsT(p.at)&&p.at.length===28&&p.cl.length===28&&p.bs.length===28&&(!p.pg||p.pg.length===54)), same=ps.every((p,i)=>{ const a=devUnpack(p.at), w=devUnpack(was[i].at); return DEV_KEYS.slice(0,25).every(k=>Math.abs(a[k]-w[k])<=0.25); });   // (v340: packed in tenths now, a ! first; the rest as they were to the half point)
  const rate=ps.every(p=>Math.abs(cwOverall(p.role,devUnpack(p.at))-p.ovr)<=1), meters=ps.every(p=>devUnpackPg(p.pg).every(v=>isFinite(v)));
  return { n:ps.length, read:read.every(Boolean), len, same, rate, meters, h:ps.map(p=>devUnpack(p.at).gkHandling) }; })()`);
info('from before Handling: ' + JSON.stringify(r));
ok(r.n >= 6 && r.read && r.len && r.same && r.rate && r.meters, 'a career saved before Handling: each man\'s from the rest of his keeping (keepers ' + r.h.join(', ') + '), his rating as it was; stored as 27 now (v163: Long passing after it), the rest untouched');

// --- every third week; the same dice on a reload ------------------------------------------------------------------
r = await K(`(()=>{ const d=D, seen=[]; d.lv.market=0;
  for(let i=0;i<7;i++){ const before=d.roster.map(p=>p.at+p.pg).join(); mgWeekStart(d); const after=d.roster.map(p=>p.at+p.pg).join(); seen.push(d.weeks+':'+(before===after?'-':'dev')); }
  const snap=JSON.stringify(d), a=JSON.parse(snap), b=JSON.parse(snap); a.weeks=b.weeks=(Math.floor(d.weeks/3)+1)*3-1; mgWeekStart(a); mgWeekStart(b);
  const by=d=>{ const m=new Map(); for(const p of [...d.roster,...mgAiClubs(d).flatMap(c=>c.players),...d.world.free]) m.set(p.id,p.at+p.pg+p.mo); return m; }, ma=by(a), mb=by(b);
  let n=0, diff=0; for(const [id,v] of ma){ if(!mb.has(id)||id>=d.world.nextId) continue; n++; if(mb.get(id)!==v) diff++; }   // (the market's moves after it are the market's dice: the men there were before it, compared by who they are)
  const same=diff===0&&n>700;
  return { seen, same }; })()`);
ok(r.seen.filter(x => /dev/.test(x)).every(x => +x.split(':')[0] % 3 === 0) && r.seen.some(x => /dev/.test(x)), 'development every third week, and only then: ' + r.seen.join(' '));
ok(r.same, 'the same week from the same save, twice: the same development to the tenth (a reload changes nothing)');

// --- twins: the same 18-year-old, two careers ----------------------------------------------------------------------
r = await K(`(()=>{ const a=XMK(18,58,72), b=XCLONE(a), c=XCLONE(a), s0=a.ovr; hvOf(a);   // (v202: made at 58 on his line's weights, rated by his playstyle -- 58 or a point either side: from where he starts)
  XTICKS(a,10,{T:0.95,gw:4,share:1}); XTICKS(b,10,{T:0.55,gw:4,share:0}); XTICKS(c,10,{T:0.75,gw:4,share:0.5});
  const prog=p=>{ const st=devUnpack(p.at), pg=devUnpackPg(p.pg); return +DEV_KEYS.reduce((s,k,i)=>s+st[k]*2+pg[i]/5,0).toFixed(2); };   // (in half points, the meters too -- v340: a meter's whole a tenth, a fifth of one)
  return { start:s0, starter:a.ovr, bench:b.ovr, half:c.ovr, pot:a.pot, prog:[prog(a),prog(c),prog(b)] }; })()`);
ok(r.prog[0] > r.prog[1] && r.prog[1] > r.prog[2] && r.starter - r.bench >= 2 && r.bench >= r.start - 2,   // (v144: on the bench with poor training a point down at most -- bad weeks take a little of his legs, and his pace counts the most now; it was never down. v202: two at most -- a complete midfielder's stamina counts 5 by his playstyle, 4 by his line)
  'twins at 18 (' + r.start + ', a ceiling of ' + r.pot + '), a season on: a regular with good training ' + r.starter + ', half the games ' + r.half + ', on the bench with poor training ' + r.bench + ' (all he\'s grown, in half points: ' + r.prog.join(', ') + ')');

// --- the ceiling: reached, never passed ------------------------------------------------------------------------------
r = await K(`(()=>{ const p=XMK(19,60,70); for(let i=0;i<80;i++){ XTICKS(p,1,{T:1,gw:3,share:1}); p.age=19+Math.floor(i/10)>23?23:19+Math.floor(i/10); }
  const a=devUnpack(p.at), c=devUnpack(p.cl), rel=devRel(p); const over=DEV_KEYS.filter(k=>a[k]>c[k]), top=DEV_KEYS.filter(k=>rel[k]>=0.7), at=top.filter(k=>a[k]===c[k]);
  return { ovr:p.ovr, pot:p.pot, over:over.length, top:top.length, at:at.length }; })()`);
ok(r.over === 0 && r.at >= r.top / 2 && r.ovr <= r.pot, 'eight years of the best of everything (from 60, a ceiling of ' + r.pot + '): ' + r.ovr + ', ' + r.at + ' of his ' + r.top + ' most important attributes at their ceiling, none past it');

// --- age: legs go from 29, reading the game never -------------------------------------------------------------------
r = await K(`(()=>{ const p=XMK(33,75,75,'DEF'), a0=devUnpack(p.at); XTICKS(p,10,{T:0.8,gw:4,share:1}); const a1=devUnpack(p.at);
  const phy=['speed','acceleration','agility','stamina','strength'].reduce((s,k)=>s+a1[k]-a0[k],0), iq=['offIQ','defIQ'].map(k=>a1[k]-a0[k]);
  const y=XMK(26,75,77,'DEF'), y0=devUnpack(y.at); XTICKS(y,10,{T:0.8,gw:4,share:1}); const y1=devUnpack(y.at), yphy=['speed','acceleration','agility','stamina','strength'].reduce((s,k)=>s+y1[k]-y0[k],0);
  return { ovr:[75,p.ovr], phy, iq, y:[75,y.ovr], yphy }; })()`);
ok(r.phy <= -1.5 && r.iq.every(x => x >= 0) && r.ovr[1] < 75 && r.yphy >= 0, 'a season at 33, playing every week: his legs ' + r.phy + ' (five attributes, summed), Off IQ and Def IQ ' + r.iq.join(' and ') + ', his rating 75 to ' + r.ovr[1] + '; at 26 his legs ' + (r.yphy >= 0 ? '+' : '') + r.yphy);

// --- the way back: below his best, a man gets back faster -------------------------------------------------------------
r = await K(`(()=>{ const a=XMK(24,66,72), b=XCLONE(a), keys=['passAcc','ballControl','dribbling'];
  const st=devUnpack(a.at), cl=devUnpack(a.cl); for(const k of keys){ cl[k]=Math.max(cl[k],st[k]); }
  // a: dropped 1.5 from his best; b: the same now, never better (his best where he is)
  const sa=devUnpack(a.at); for(const k of keys){ sa[k]-=1.5; } a.at=devPack(sa); b.at=a.at; b.bs=a.at; b.cl=a.cl;
  XTICKS(a,4,{T:0.75,gw:4,share:1}); XTICKS(b,4,{T:0.75,gw:4,share:1});
  const ga=keys.reduce((s,k)=>s+devUnpack(a.at)[k]-sa[k],0), gb=keys.reduce((s,k)=>s+devUnpack(b.at)[k]-sa[k],0); return { ga, gb }; })()`);
ok(r.ga > r.gb && r.ga >= 1, 'three attributes a point and a half under his best: twelve weeks on he\'s won back ' + r.ga + ' of it; a man the same who\'s never been better, ' + r.gb);

// --- the rust: little training, no games ------------------------------------------------------------------------------
r = await K(`(()=>{ const p=XMK(25,62,62), a0=devUnpack(p.at); XTICKS(p,10,{T:0.35,M:0.15}); const a1=devUnpack(p.at);
  const g=k=>devGroup(k), sum=f=>DEV_KEYS.filter(f).reduce((s,k)=>s+a1[k]-a0[k],0);
  return { ovr:p.ovr, phy:sum(k=>g(k)==='phy'), tec:sum(k=>g(k)==='tec'), iq:a1.offIQ-a0.offIQ+a1.defIQ-a0.defIQ }; })()`);
ok(r.ovr < 62 && r.phy + r.tec < 0 && r.iq >= 0, 'a season with no club at 25: his legs and his touch go (' + r.phy + ', ' + r.tec + '), his reading of the game doesn\'t (' + r.iq + '); 62 to ' + r.ovr);

// --- minutes: diminishing returns; a simulated game's subs ----------------------------------------------------------------
r = await K(`(()=>{ const m=[devMinutes(0),devMinutes(0.5),devMinutes(1)];
  const c=mgAiClubs(D).find(k=>k.tier===2), xi=mgPickEight(c.players,{kind:'league'},D,c); for(const p of c.players){ p.mw=0; } const apps=c.players.map(p=>p.apps||0);
  mgTireGame(D,c.id,xi,false); const subs=c.players.filter(p=>!xi.includes(p)&&p.mw>0);
  return { m, xi:xi.every(p=>p.mw===1), subs:subs.length, subMw:subs.map(p=>p.mw), subApps:subs.every(p=>(p.apps||0)===apps[c.players.indexOf(p)]+1), gw:c.gw }; })()`);
ok(r.m.join() === '0,0.75,1', 'minutes: half the games is three quarters of the good of all of them');
ok(r.xi && r.subs === 2 && r.subMw.every(x => x === 0.35) && r.subApps && r.gw >= 1, 'a computer club\'s simulated game: its eight a game each, two off the bench a third of one (and an appearance)');

// --- the season's end grows nobody; the review says how far each of yours came; the news says who moved --------------------
await K(`(()=>{ const d=D; d.lv.market=0; window.XW0=d.weeks; for(const x of d.news) x.old=1; /* (v340: the lines from before this season not counted) */ let n=0; while(d.phase!=='review'&&n++<500){ if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); } return 1; })()`);
r = await K(`(()=>{ const d=D, R=d.review, news=d.news.filter(x=>!x.old&&/^The coaches’ report:/.test(x.t)).length;
  const grew=R.grew.length, okG=R.grew.every(g=>{ const p=d.roster.find(x=>x.name===g.name); return !p||p.ovr===g.to; });
  return { grew, okG, news, weeks:d.weeks, devWeeks:Math.floor(d.weeks/3)-Math.floor(window.XW0/3) }; })()`);   // (v340: how many weeks of development the season had)
ok(r.okG && r.grew > 0, 'the review: ' + r.grew + ' of yours changed over the season (where each began it, where he is)');
ok(r.news >= 1 && r.news <= r.devWeeks, 'a line in the news every third week your men move: ' + r.news + ' this season, of ' + r.devWeeks + ' weeks of development (v340: in tenths someone moves most of them)');

// --- a few seasons: the world neither balloons nor wastes away -----------------------------------------------------------
r = await K(`(()=>{ const d=D, tier=()=>[1,2,3,4].map(t=>{ const L=mgAiClubs(d).filter(c=>c.tier===t).flatMap(c=>mgEight(c.players)); return +(L.reduce((a,p)=>a+p.ovr,0)/L.length).toFixed(1); });
  const n85=()=>mgAiClubs(d).flatMap(c=>c.players).filter(p=>p.ovr>=85).length, s0=tier(), c0=n85();
  for(let s=0;s<4;s++){ mgNewSeason(d); let n=0; while(d.phase!=='review'&&n++<500){ if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); } }
  return { s0, s4:tier(), c0, c4:n85(), kb:Math.round(JSON.stringify(d).length/1024) }; })()`);
info('the world: ' + JSON.stringify(r));
ok(r.s4.every((v, i) => Math.abs(v - r.s0[i]) <= 4) && r.c4 <= Math.max(2 * r.c0, r.c0 + 15), 'five seasons on, each league\'s best eights within four points of where they began (' + r.s0.join('/') + ' to ' + r.s4.join('/') + '), 85+ men ' + r.c0 + ' to ' + r.c4);
ok(r.kb < 705, 'the save after five seasons: ' + r.kb + ' KB (v391: under 705: 681 to 696, by the run; v375: under 690: 665 to 673 before it, the perks each man can learn and the physio in it, and about 1 KB for who came to each game; v367: under 670, the training reports about 5 KB of it; v354: under 660, each man\'s perk print about 10 KB of it; v323: under 640, the fans\' record about 25 KB of it; 600 before)');

// --- a career from before development: everyone's attributes as they were ---------------------------------------------------
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(D)); const p=mgAiClubs(d)[0].players[0]; delete p.at; delete p.cl; delete p.bs; delete p.hv; delete p.pg; p.ovr=61; const want=JSON.stringify(mgDeriveStats(p));
  mgMigrate(d); return { has:!!p.at, same:DEV_KEYS.every(k=>devUnpack(p.at)[k]===JSON.parse(want)[k]), ovr:p.ovr }; })()`);
ok(r.has && r.same && r.ovr === 61, 'a career saved before development: each man\'s attributes made as they always were (his rating unchanged)');

// --- (v340) a career saved before tenths: a letter a half point, each meter a half point's worth -------------------------------
// every attribute where it was; each meter's way to the next half point kept, as tenths (whole ones onto the attribute,
// within his ceiling and the floor: 1, or pace's), his rating with them; loaded again, nothing more moves
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(D)), all=x=>[...x.roster,...mgAiClubs(x).flatMap(c=>c.players),...x.world.free,...(x.youth||[])], half=s=>{ const o=devUnpack(s); return DEV_KEYS.map(k=>devEnc(o[k])).join(''); };
  let seed=7; const rnd=()=>(seed=seed*16807%2147483647)/2147483647, was={};
  for(const p of all(d)){ p.at=half(p.at); p.cl=half(p.cl||p.at); p.bs=half(p.bs||p.at); p.pg=devPackPg(DEV_KEYS.map(()=>rnd()*1.8-0.9)); delete p.pgT; was[p.id]={ at:devUnpack(p.at), cl:devUnpack(p.cl), pg:devUnpackPg(p.pg) }; }
  mgMigrate(d); let n=0, bad=[], moved=0, kept=0, ceil=0, floor=0;
  for(const p of all(d)){ const w=was[p.id]; if(!w) continue; n++; const st=devUnpack(p.at), pg=devUnpackPg(p.pg);
    DEV_KEYS.forEach((k,i)=>{ const now=st[k]+pg[i]*STAT_STEP, then=w.at[k]+w.pg[i]*0.5; if(st[k]!==w.at[k]) moved++;
      if(Math.abs(now-then)<0.011) kept++; else if(now<then) ceil++; else floor++; if(Math.abs(now-then)>=0.011&&!(w.pg[i]>0&&st[k]>=w.cl[k]&&now<then)&&!(w.pg[i]<0&&now>then&&st[k]<=(STYLE_PACE_KEYS.includes(k)&&p.role!=='GK'?Math.min(PACE_MIN,w.at[k]):1))) bad.push(p.name+' '+k+' '+w.at[k]+'+'+w.pg[i].toFixed(2)+' -> '+st[k]+'+'+pg[i].toFixed(2)); }); }
  const fmt=all(d).every(p=>devIsT(p.at)&&devIsT(p.cl)&&devIsT(p.bs)&&p.pgT), rated=all(d).every(p=>p.ovr===clamp(cwOverall(p.role,devUnpack(p.at),p.style),32,p.star?99:97)), under=all(d).every(p=>{ const w=was[p.id], a=devUnpack(p.at); return !w||DEV_KEYS.every(k=>a[k]<=w.at[k]||a[k]<=w.cl[k]); });   /* (nothing raised past his ceiling) */
  const once=JSON.stringify(d); mgMigrate(d);
  return { n, bad:bad.slice(0,4), nBad:bad.length, moved, kept, ceil, floor, of:n*DEV_KEYS.length, fmt, rated, under, again:JSON.stringify(d)===once }; })()`);
info('a save from before tenths: ' + JSON.stringify(r));
ok(r.n > 500 && !r.nBad && r.moved > r.n && r.fmt && r.rated && r.under && r.again,
  'v340: a career saved in half points: every attribute where it was, each meter\'s way to the next half point kept as tenths (' + r.moved + ' attributes a tenth or more on at once, ' + r.kept + ' of ' + r.of + ' to the hundredth, ' + r.ceil + ' stopped at a ceiling, ' + r.floor + ' at the floor -- 1, or pace\'s 2.5; none raised past his ceiling), saved in tenths, rated as they are, and loaded again nothing moves');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
