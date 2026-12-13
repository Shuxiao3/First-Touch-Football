// FOOTBALL CLASSIC, THEIR SUBS (v306): in a career match you play, the computer's side has a bench (five of its fit men
// not in its nine, its next keeper first) and makes its own subs at a break in play, looked at once a break: a man hurt
// at the first, for the bench's best at his spot; a tired man (his ceiling under 70%) from the 55th minute or at
// half-time, one flagging (under 85%) from the 70th, when the bench has a man who'd do his job better on fresh legs; a sub
// kept back for a man hurt till the 75th; two at a break at most. Each is said under the SUBS chip, their name first.
// After the game the men who came on have a game and their minutes, the man hurt his injury. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ts-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Bench Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; PREFS.seenCtl=1; INJ_OFF=true; while(!mgNextGame(d)) mgForward(d);
  const g=mgNextGame(d), c=d.world.clubs[g.opp]; c.players[c.players.length-1].inj={k:'strain',d:9}; window.__opp=g.opp; mgSave(d); return 1; })()`);
await K(`(()=>{ mgPlay(CAREER.data); return SCREEN; })()`); await page.waitForTimeout(1200);

// --- THEIR BENCH ------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[__opp], nine=new Set(MG_LIVE_XI.ids), b=mtBench('R').map(i=>SQUAD.R[i]), P=c.players;
  const pl=b.map(e=>P.find(p=>p.id===e.lookKey)), fit=P.filter(p=>!p.inj&&!nine.has(p.id)), bestOut=fit.filter(p=>p.role!=='GK').map(p=>condOvr(p)).sort((x,y)=>y-x).slice(0,4);
  return { n:SQUAD.R.length, nb:b.length, gk:b[0]&&b[0].role, anyGk:fit.some(p=>p.role==='GK'), inNine:pl.some(p=>p&&nine.has(p.id)), inj:pl.some(p=>p&&p.inj), found:pl.every(Boolean),
    rest:pl.filter(p=>p.role!=='GK').map(p=>Math.round(condOvr(p))), best:bestOut.map(Math.round), code:TEAM.R.code }; })()`);
info('their bench: ' + JSON.stringify(r));
ok(r.n === 9 + r.nb && r.nb === 5 && (!r.anyGk || r.gk === 'GK') && !r.inNine && !r.inj && r.found && r.rest.slice(0, 4).join() === r.best.join(),
  'their bench: five of their fit men not in their nine (' + r.n + ' in the squad for it), their next keeper first, then the best of the rest; the man hurt left out');

// --- A MAN HURT, A MAN TIRED --------------------------------------------------------------------------------------------------
const setup = `const at=(h,m)=>{ half=h; matchClock=halfLenSec()*((m-(h===1?0:45))/45); }, men=()=>players.filter(q=>q.team==='R'&&q.squadIdx!=null&&aiSlot('R',q.squadIdx));
  const out=()=>{ gkHold=null; kickT=0; scoredT=0; offsideT=0; breakT=0; ball.ownedBy=null; ball.dribbler=null; ball.x=FW/2; ball.y=-ball.r*3; ball.lastTouch='G'; checkOutOfPlay(); };
  const away=()=>{ restartInfo=null; restartT=0; outBall=null; kickT=0; ball.x=FW/2; ball.y=YC; ball.vx=ball.vy=0; ball.lastTouch=null; aiSubs(); };
  const on=si=>players.some(q=>q.team==='R'&&q.squadIdx===si), msg=()=>document.getElementById('qsMsg').textContent;
  const mains=()=>men().filter(q=>{ const sl=aiSlot('R',q.squadIdx); return posFit(fitPos(SQUAD.R[q.squadIdx]),spotFit(sl))==='main'; });   // (in his own position: his rating there is his card's)`;
r = await K(`(()=>{ ${setup}
  at(1,20); away(); const p=men()[2], si=p.squadIdx, name=surname(SQUAD.R[si].name); hurtInMatch(p);
  const inPlay=on(si)&&SUBS.R.used===0;
  out(); const brk=deadBall(); aiSubs(); const used=SUBS.R.used, gone=!on(si), inn=SUBS.R.on[0], innOn=on(inn), m=msg();
  const sl=aiSlot('R',inn); away();
  return { name, inPlay, brk, used, gone, innOn, m, slot:!!sl, hurt:HURT.R.has(si), off:SUBS.R.off.join() === String(si) }; })()`);
info('a man of theirs hurt: ' + JSON.stringify(r));
ok(r.inPlay && r.brk && r.used === 1 && r.gone && r.innOn && r.slot && r.hurt && r.off && new RegExp('^' + (await K('TEAM.R.code')).toUpperCase() + ' ✚ ' + r.name + ' HURT · .+ ON$').test(r.m),
  'one of theirs hurt in the 20th minute plays on with the ball in play, and at the next break in play he\'s off for the bench\'s best at his spot: "' + r.m + '"');

r = await K(`(()=>{ ${setup}
  const a=mains().filter(q=>!SUBS.R.on.includes(q.squadIdx))[0], ea=SQUAD.R[a.squadIdx]; a.staminaCap=0.5; ea.ovr=15;
  at(1,40); out(); aiSubs(); const at40=SUBS.R.used;
  away(); at(2,60); out(); aiSubs(); const at60=SUBS.R.used, gone=!on(SUBS.R.off[1]);
  const m=msg(); aiSubs(); const again=SUBS.R.used; away();
  return { at40, at60, again, gone, off:SUBS.R.off.length, m }; })()`);
info('a man of theirs run into the ground: ' + JSON.stringify(r));
ok(r.at40 === 1 && r.at60 === 2 && r.again === 2 && r.gone && r.off === 2 && / ON · .+ OFF$/.test(r.m),
  'one of theirs out on his feet (a ceiling of 50%) plays on in the 40th minute; at a break in the 60th he\'s off ("' + r.m + '"), looked at once a break');

r = await K(`(()=>{ ${setup}
  const M=mains().filter(q=>!SUBS.R.on.includes(q.squadIdx)), a=M[0], b=M[1]; for(const q of [a,b]){ q.staminaCap=0.5; SQUAD.R[q.squadIdx].ovr=15; }
  at(2,65); out(); aiSubs(); const kept=SUBS.R.used; away();
  at(2,80); out(); aiSubs(); const late=SUBS.R.used; away();
  return { kept, late, left:SUB_MAX-SUBS.R.used }; })()`);
info('the last sub: ' + JSON.stringify(r));
ok(r.kept === 2 && r.late === 3 && r.left === 0, 'their last sub kept back for a man hurt till the 75th minute (two tired men in the 65th, none made); in the 80th it\'s used on the more tired');

// --- a new game: two at a break at most, a tired star stays on, half-time, flagging from the 70th ------------------------------
r = await K(`(()=>{ ${setup}
  SUBS.R={used:0,on:[],off:[],q:[]}; AIS.brk=false; HURT.R.clear();   // (as if a new game: those who came off are on the bench again, nobody hurt)
  const stars=mains().slice(0,3); for(const q of men()){ q.staminaCap=1; } for(const q of stars){ q.staminaCap=0.6; SQUAD.R[q.squadIdx].ovr=95; }
  at(2,60); out(); aiSubs(); const star=SUBS.R.used; away();
  for(const q of stars) SQUAD.R[q.squadIdx].ovr=15;
  at(2,46); out(); aiSubs(true); const ht=SUBS.R.used; away();
  SUBS.R={used:0,on:[],off:[],q:[]}; for(const q of men()){ q.staminaCap=1; } const f=mains().filter(q=>SQUAD.R[q.squadIdx].ovr!==15)[0]; f.staminaCap=0.8; SQUAD.R[f.squadIdx].ovr=15;
  at(2,65); out(); aiSubs(); const flag65=SUBS.R.used; away();
  at(2,72); out(); aiSubs(); const flag72=SUBS.R.used; away();
  SUBS.R={used:0,on:[],off:[],q:[]}; for(const q of men()){ q.staminaCap=1; }
  return { star, ht, flag65, flag72 }; })()`);
info('when they sub: ' + JSON.stringify(r));
ok(r.star === 0 && r.ht === 2 && r.flag65 === 0 && r.flag72 === 1,
  'a tired star (95) stays on: the bench has nobody who\'d do his job better; three tired men at half-time, two off (two at a break at most); one flagging (80%) stays on in the 65th and comes off in the 72nd');

// --- after the game: the men who came on have a game and their minutes, the man hurt his injury (the next game) -----------------
await K(`(()=>{ half=2; matchClock=halfLenSec()-0.05; return 1; })()`);
await page.waitForFunction(() => window.__K.ev('SCREEN') === 'hub', null, { timeout: 30000 }); await page.waitForTimeout(400);
await K(`(()=>{ const d=CAREER.data; while(!mgNextGame(d)) mgForward(d); const g=mgNextGame(d); window.__opp=g.opp;
  for(const p of d.world.clubs[g.opp].players){ delete p.inj; } mgSave(d); mgPlay(d); return SCREEN; })()`); await page.waitForTimeout(1200);
await K(`(()=>{ const d=CAREER.data, P=d.world.clubs[__opp].players; window.__b={}; for(const p of P) __b[p.id]={apps:p.apps||0}; window.__sh={}; const o=condTire; condTire=function(p,sh){ if(p&&p.id!=null) __sh[p.id]=sh; return o(p,sh); }; return 1; })()`);   // (each man's share of the game, as it's paid for)
r = await K(`(()=>{ ${setup} INJ_OFF=false;
  const M=mains(), h=M[0], t=M[1], hid=SQUAD.R[h.squadIdx].lookKey; hurtInMatch(h); t.staminaCap=0.5; SQUAD.R[t.squadIdx].ovr=15;
  at(2,80); out(); aiSubs(); away(); window.__sub={hid, on:SUBS.R.on.map(si=>SQUAD.R[si].lookKey), off:SUBS.R.off.map(si=>SQUAD.R[si].lookKey)};
  half=2; matchClock=halfLenSec()-0.05; return SUBS.R.used; })()`);
await page.waitForFunction(() => window.__K.ev('SCREEN') === 'hub' && !window.__K.ev('careerFix'), null, { timeout: 30000 });
await page.waitForTimeout(400);
r = await K(`(()=>{ const d=CAREER.data, P=d.world.clubs[__opp].players, by=id=>P.find(p=>p.id===id), s=__sub;
  return { on:s.on.map(id=>[(by(id).apps||0)-__b[id].apps, __sh[id]]), off:s.off.map(id=>__sh[id]), inj:!!(by(s.hid)||{}).inj, n:s.on.length }; })()`);
info('after the game: ' + JSON.stringify(r));
ok(r.n === 2 && r.on.every(([a, sh]) => a === 1 && sh === 0.4) && r.off.every(sh => sh === 0.6) && r.inj,
  'after the game the men of theirs who came on have a game each and 0.4 of its minutes, the men taken off 0.6, and the man hurt is injured');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
