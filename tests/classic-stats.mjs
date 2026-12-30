// FOOTBALL CLASSIC, PASSING IN TWO, ONE COMPOSURE: Passing is SHORT PASSING and LONG PASSING (v163). A pass goes by Short
// passing up to 12 m and by Long passing from 32 m, a blend of the two between (a quarter Long at 17 m, half at 22 m,
// three-quarters at 27 m); a man's range and his wind-up go by Long passing. Composure was split in two as well then, in
// traffic and in the final third; since v370 it's one again, and covers everything. A career from before v163 gets Long
// passing once, from each man's own Short passing by his role and archetype; one from v163 to v369 has Final third
// composure taken out of every man's strings, his other stats, his meters and his perks as they were.
// On a copy the test can reach.
import { open, startExhibition } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-st-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);

// --- THE STATS ------------------------------------------------------------------------------------------------------------------
let r = await K(`({ out:OUT_KEYS.join(','), lab:[STAT_LABEL.passAcc,STAT_LABEL.longPass,STAT_LABEL.composure], dials:[P.passAcc.label,P.longPass.label,P.composure.label], gone:[OUT_KEYS,ALL_STAT_KEYS,DEV_KEYS,STAR_KEYS].every(k=>!k.includes('compFinal'))&&!('compFinal' in P),
  six:SIX.filter(g=>g[0]==='PAS'||g[0]==='SHO'||g[0]==='TEC').map(g=>g[0]+':'+g[2].join('/')).join(' '),
  w:['DEF','MID','ATT'].map(k=>[OVR_W[k].passAcc,OVR_W[k].longPass,OVR_W[k].composure].join('/')).join(' '), gk:[OVR_W.GK.passAcc,OVR_W.GK.composure,OVR_W.GK.longPass||0].join('/') })`);
info('the stats: ' + JSON.stringify(r));
ok(/passAcc,longPass,composure,crossing/.test(r.out) && r.lab.join('|') === 'Short pass|Long pass|Composure' && /^Short passing/.test(r.dials[0]) && /^Long passing/.test(r.dials[1]) && /^Composure \(stat/.test(r.dials[2]) && r.gone,
  'Passing is Short passing and Long passing, Composure one stat again (v370): on the cards "' + r.lab.join('", "') + '", and Final third composure is nowhere');
ok(r.six === 'TEC:ballControl/dribbling/composure/curve PAS:passAcc/longPass/crossing/offIQ SHO:shotAcc/shotPower/longShots' && r.w === '1/1/2 3/2/4 1/1/4' && r.gk === '1/1/0',
  'the card: Long passing under PASSING, Composure under TECHNIQUE; in the ratings Composure weighs what it did before it was split (a defender 2, a midfielder 4, a forward 4; a keeper as he was)');

// --- THE PASS'S STAT, BY ITS LENGTH ----------------------------------------------------------------------------------------------
r = await K(`(()=>{ const p={stats:{passAcc:9,longPass:3}}; return [6,12,17,22,27,32,45].map(m=>+passStatAt(p,m*MK).toFixed(2)); })()`);
ok(r.join() === '9,9,7.5,6,4.5,3,3', 'a pass goes by Short passing up to 12 m, Long passing from 32 m, a blend between -- Short 9 and Long 3 at 6, 12, 17, 22, 27, 32 and 45 m: ' + r.join(', '));

// --- ON THE PITCH: a short passer and a long passer --------------------------------------------------------------------------------
await startExhibition(page); await page.waitForTimeout(1500);
r = await K(`(()=>{ const c=players.find(q=>q.team==='G'&&!q.isGK), keep=c.stats, atk=atkOf(c.team), where=[c.x,c.y]; c.x=atk>0?FW*0.3:FW*0.7; c.y=YC;
  const far=[]; for(const o of [...players,...keepers]) if(o.team!==c.team){ far.push([o,o.x,o.y]); o.x=atk>0?FW*0.97:FW*0.03; o.y=40; }   // (nobody near him)
  const spr=(st,m)=>{ c.stats=Object.assign({},keep,st); let s=0; for(let i=0;i<4000;i++) s+=Math.abs(passSpray(m*MK,c)); c.stats=keep; return +(s/4000*180/Math.PI).toFixed(3); };
  const S={passAcc:10,longPass:1}, L={passAcc:1,longPass:10};
  const out={ s8:spr(S,8), l8:spr(L,8), s40:spr(S,40), l40:spr(L,40), pf:+pressureOn(c).toFixed(2) };
  c.stats=Object.assign({},keep,S); out.rS=Math.round(passRangeOf(c)); c.stats=Object.assign({},keep,L); out.rL=Math.round(passRangeOf(c)); c.stats=keep;
  for(const [o,x,y] of far){ o.x=x; o.y=y; } [c.x,c.y]=where; return out; })()`);
info('the spray, degrees off on average -- Short 10/Long 1: ' + r.s8 + ' at 8 m, ' + r.s40 + ' at 40 m; Short 1/Long 10: ' + r.l8 + ', ' + r.l40 + ' (pressure ' + r.pf + ')');
ok(r.pf === 0 && r.s8 < r.l8 * 0.5 && r.l40 < r.s40 * 0.25, 'on the pitch, nobody near: the short passer is truer at 8 m (' + r.s8 + '° to ' + r.l8 + '°), the long passer far truer at 40 m (' + r.l40 + '° to ' + r.s40 + '°)');
ok(r.rS === 281 && r.rL === 713, 'how far a man can hit it well goes by his Long passing: ' + r.rS + ' px at Long 1, ' + r.rL + ' at 10');

// --- ONE COMPOSURE, WHEREVER HE IS (v370) -------------------------------------------------------------------------------------------
r = await K(`(()=>{ const c=players.find(q=>q.team==='G'&&!q.isGK), keep=c.stats, atk=atkOf(c.team), where=[c.x,c.y]; c.y=YC;
  const o=players.find(q=>q.team!==c.team&&!q.isGK), ow=[o.x,o.y], others=[]; for(const q of [...players,...keepers]) if(q.team!==c.team&&q!==o){ others.push([q,q.x,q.y]); q.x=atk>0?FW*0.5:FW*0.5; q.y=10; }
  const pl=(v,f)=>{ c.stats=Object.assign({},keep,{composure:v}); c.x=atk>0?f*FW:(1-f)*FW; o.x=c.x+atk*40; o.y=c.y; return +poiseLoss(c).toFixed(2); };
  const out={ own9:pl(9,0.3), deep9:pl(9,0.85), own2:pl(2,0.3), deep2:pl(2,0.85) };
  for(const [q,x,y] of others){ q.x=x; q.y=y; } [o.x,o.y]=ow; c.stats=keep; [c.x,c.y]=where; return out; })()`);
info('poise lost with a man on him, Composure 9 and 2: ' + JSON.stringify(r));
ok(r.own9 === 0.2 && r.deep9 === 0.2 && r.own2 === 0.9 && r.deep2 === 0.9, 'his Composure does for everything, in his own half and deep in theirs: 0.2 lost at 9 with a man on him, 0.9 at 2');

// --- EVERY MAN HAS THEM ----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const all=[...SQUAD.G,...SQUAD.R]; return { n:all.length, both:all.filter(e=>isFinite(e.stats.longPass)&&isFinite(e.stats.composure)&&!('compFinal' in e.stats)).length }; })()`);
ok(r.n >= 18 && r.both === r.n, 'every man of an exhibition side has Long passing and one Composure (' + r.both + ' of ' + r.n + ')');
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Stat Town'); await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
r = await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); const all=[...d.roster,...Object.values(d.world.clubs).flatMap(c=>c.players)];
  return { st163:!!d.st163, n:all.length, len:[...new Set(all.map(p=>(mgStats(p),p.at.length-(devIsT(p.at)?1:0))))].join(','), rated:all.every(p=>p.ovr===clamp(cwOverall(p.role,mgStats(p),p.style),32,p.star?99:97)) }; })()`);   // (v230: a star to 99)   // (v202: by his playstyle)
ok(r.st163 && r.len === '27' && r.rated, 'a new career: every man\'s 27 attributes, Long passing the last (' + r.n + ' men), each rated by them');

// --- A CAREER FROM BEFORE ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, keep=d.roster.map(p=>[p.at,p.cl,p.bs,p.ovr,p.pot]); const cut=s=>{ const o=devUnpack(s); return DEV_KEYS.slice(0,26).map(k=>devEnc(o[k])).join(''); };   // (v340: as such a save has it, a letter a half point)
  for(const p of d.roster){ p.at=cut(p.at); p.cl=cut(p.cl); p.bs=cut(p.bs); } delete d.st163; mgMigrate(d);
  const bad=[]; for(const p of d.roster){ const st=mgStats(p), A=ARCH[p.role], s=STYLES[p.style]&&STYLES[p.style].d||{};
    const lp=clamp(Math.round((st.passAcc+(A.longPass+(s.longPass||0))-(A.passAcc+(s.passAcc||0)))*10)/10,1,10);   // (v340: to the tenth)
    if(!devIsT(p.at)||p.at.length!==28||st.longPass!==lp||p.ovr!==clamp(cwOverall(p.role,st),32,99)||devUnpack(p.cl).longPass<st.longPass) bad.push(p.name); }
  const eg=d.roster.find(p=>p.style==='deepcreator'||p.style==='playmaker'||p.style==='ballplayer')||d.roster[1], es=mgStats(eg);
  const out={ st163:!!d.st163, bad, n:d.roster.length, eg:[eg.style,es.passAcc,es.longPass] };
  d.roster.forEach((p,i)=>{ [p.at,p.cl,p.bs,p.ovr,p.pot]=keep[i]; }); return out; })()`);
info('a career from before: ' + JSON.stringify(r));
ok(r.st163 && !r.bad.length, 'a career from before (26 attributes a man): once, as it\'s loaded, every man\'s Long passing from his own Short passing, moved as his role and archetype move it (' + r.eg.join(' ') + '), his ceiling with them, and his rating on the new weights (' + r.n + ' men)');

// --- (v370) A CAREER WITH FINAL THIRD COMPOSURE ------------------------------------------------------------------------------------------------
// as v369 saved it: 28 attributes in every man's strings (Final third composure the last), his meters the same, a star's
// mark today's (v392: one from before it has the sheet's new numbers: manager-career). Loaded: everything else exactly as it was, a man of yours who'd lose a perk by it keeps it,
// a star isn't put back to his sheet; loaded again, nothing more
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)), men=x=>[...x.roster,...(x.youth||[]),...x.world.free,...Object.values(x.world.clubs).flatMap(c=>c.players)], all=men(d), Y=new Set(d.roster);
  const L=devEncT(6.5); for(const p of all){ if(!p.pg) p.pg=devPackPg(devUnpackPg(p.pg)); }
  const mt=p=>devUnpackPg(p.pg).slice(0,27).join(), was=all.map(p=>({ at:p.at, cl:p.cl, bs:p.bs, pg:mt(p) }));
  const c=d.roster.find(p=>p.role==='ATT'), st=devUnpack(c.at); st.composure=3; c.at=devPack(st); was[all.indexOf(c)].at=c.at; c.pk=['clutch','fox']; c.pkv=354;
  const star=all.find(p=>p.star), z=star&&devUnpack(star.at); if(star){ z.speed=Math.max(1,z.speed-0.7); star.at=devPack(z); was[all.indexOf(star)].at=star.at; star.starSig=starSig(STARS.find(s=>s.key===star.star)); }
  for(const p of all){ p.at+=L; p.cl+=L; p.bs+=L; p.pg+='!!'; } c.pkAt=pkKey(c); d.wr=230; mgMigrate(d);
  const at=JSON.stringify(d); let n=0, bad=0; all.forEach((p,i)=>{ n++; const w=was[i]; if(p.at!==w.at||p.cl!==w.cl||p.bs!==w.bs||p.pg.length!==54||mt(p)!==w.pg) bad++; });
  mgMigrate(d); return { n, bad, same:JSON.stringify(d)===at, rated:all.every(p=>p.ovr===clamp(cwOverall(p.role,mgStats(p),p.style),32,p.star?99:97)), pk:careerPerks(c), star:star?[star.star,mgStats(star).speed===z.speed,star.starSig===starSig(STARS.find(s=>s.key===star.star))]:null, L }; })()`);
info('v370, a career with Final third composure: ' + JSON.stringify(r));
ok(r.L && r.n > 500 && !r.bad && r.rated && r.same, 'a career with Final third composure, loaded: it goes out of every man\'s strings, every other stat, ceiling and meter exactly as it was (' + r.n + ' men), each rated again; loaded again, nothing more');
ok(r.pk.includes('clutch') && r.pk.includes('fox'), 'a man of yours with Clutch and Fox in the box and too little Composure for them keeps them (' + r.pk.join(', ') + ')');
ok(r.star && r.star[1] && r.star[2], 'a star keeps what he is, not put back to his sheet (' + (r.star || ['none'])[0] + ')');

// --- (v229) EVERY STAT A POINT LOWER, EVERY RATING TWO UP ---------------------------------------------------------------------------------------
// The sheets' numbers two lower (a point on the game's 1 to 10) and the ratings calibrated two higher: the leagues' levels
// 57, 65, 73 and 81 then (57, 64.6, 70.4 and 76.8 since v391). A career as v228 saved it (every stat a point up on
// today's, every rating two down), loaded: once, every stat a point down and every man two up on his rating, his wage as it
// was; loaded again, nothing more. (On a copy of the career.)
r = await K(`(()=>{ const now=CAREER.data, d=JSON.parse(JSON.stringify(now)), men=x=>[...x.roster,...x.world.free,...Object.values(x.world.clubs).flatMap(c=>c.players)];
  const avg=(x,t)=>{ const ov=(x.div[t]||[]).flatMap(id=>(x.world.clubs[id]||{}).players||[]).map(p=>p.ovr); return +(ov.reduce((a,v)=>a+v,0)/ov.length).toFixed(2); };
  const all=men(d), was=men(now);
  for(const p of all){ for(const f of ['at','cl','bs']) if(p[f]){ const o=devUnpack(p[f]); for(const k in o) o[k]=clamp(o[k]+STAT_DROP,1,10); p[f]=devPack(o); } if(p.ovr!=null) p.ovr-=2; if(p.pot!=null) p.pot-=2; if(p.fa!=null) p.fa-=2; }
  const old=[1,2,3,4].map(t=>avg(d,t)); delete d.st229; d.wr=228; mgMigrate(d);
  const mig=[1,2,3,4].map(t=>avg(d,t)), at=all.map(p=>p.at).join(), ov=all.map(p=>p.ovr).join(); mgMigrate(d);
  let same=0; all.forEach((p,i)=>{ const a=devUnpack(p.at), b=devUnpack(was[i].at); if(Object.keys(b).every(k=>a[k]===b[k]||b[k]>9)) same++; });
  return { lv:[1,2,3,4].map(t=>MG_LEVEL[t]), now:[1,2,3,4].map(t=>avg(now,t)), up:mig.map((v,i)=>+(v-old[i]).toFixed(2)), again:all.map(p=>p.at).join()===at&&all.map(p=>p.ovr).join()===ov,
    same, n:all.length, wages:all.every((p,i)=>p.wage===was[i].wage), flag:!!d.st229 }; })()`);
info('v229, a point lower and two up: ' + JSON.stringify(r));
ok(r.lv.join() === '57,64.6,70.4,76.8' && Math.abs(r.now[3] - 76.8) <= 2, 'the leagues\' levels 57, 64.6, 70.4 and 76.8 (v391; 57, 65, 73 and 81 from v229), and a new career\'s Premier Division men ' + r.now[3] + ' on average (its four leagues ' + r.now.join(', ') + ')');
ok(r.flag && r.up.every(v => Math.abs(v - 2) <= 0.3) && r.same >= r.n * 0.95 && r.wages && r.again, 'a career from before, loaded: every stat a point lower (' + r.same + ' of ' + r.n + ' men as a new career has them -- a 9.5 or a 10 comes back a 9), each league two up on its rating (' + r.up.join(', ') + '), every wage as it was; loaded again, nothing more');

// --- THE CARD ------------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role==='MID'); curTab.squad='Contracts'; openBuilding('squad'); MGUI.sel=p.id; mgSide='rate'; paintBuilding();   // (v366: his card in full)
  const of=h=>{ const b=[...document.querySelectorAll('#bpBody .laFull .laBlk')].find(x=>x.querySelector('.laBlkH i').textContent===h); return b?[...b.querySelectorAll('.laBlkR > span')].map(e=>e.querySelector('.lg')?e.querySelector('.lg').textContent:e.textContent):[]; };
  const pas=of('PASSING'), sho=of('SHOOTING'); hideBldg(); return { pas, sho }; })()`);
ok(r.pas.join() === 'Short pass,Long pass,Crossing,Off IQ' && r.sho.join() === 'Shot acc,Shot power,Long shots', 'his card: PASSING ' + r.pas.join(', ') + '; SHOOTING ' + r.sho.join(', '));

process.exitCode = rep.finish();
await browser.close();
