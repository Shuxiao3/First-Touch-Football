// FOOTBALL CLASSIC, RUNNING (v413, v414). WHAT A LEVEL'S WORTH, off the Speed lab: Speed his top speed, Acceleration how long he
// takes to get to it, Agility how he turns, brakes and stops -- four marks each (levels 1, 4, 7, 10), straight between
// them. HE EASES INTO HIS TOP SPEED: quick off the mark, the last of it coming slowly, and over a run no more ground lost
// than an even build to it in the time his Acceleration says. And the reads that go by it: how long a run takes him
// (runTime, runFar) against the man himself, run by hand; a through ball to a man standing still no further off than he
// gets to. On a copy of the game that lets the test step a man by hand.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('anchor not once: ' + from); src = src.replace(from, to); };
patch('\n  const LAB_TITLE=', '\n  window.__K=s=>eval(s);\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-run-')), 'classic.html'); writeFileSync(copy, src);
const { browser, page, rep } = await open({ url: 'file://' + copy }); const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(400);
const R = await page.evaluate(() => window.__K(`(()=>{
  const q=players.find(o=>o!==controlled&&o.role==='MID'&&o.team==='G'), DT=1/60, out={}; ball.ownedBy=null;
  const set=(sp,ac,ag)=>{ q.stats=Object.assign({},q.stats,{speed:sp,acceleration:ac,agility:ag}); q.pk=null; q.x=300; q.y=YC; q.vx=q.vy=0; q.state='normal'; q.stamina=q.staminaCap=1; q.sprintMoT=0; q.sprint=true; q.goingForBall=q.intercepting=false; q.engageCap=1; q.adFace=null; q.guard=null; q.facing={x:1,y:0}; };
  const go=(ix,iy)=>{ q.sprint=true; q.stamina=q.staminaCap=1; q.goingForBall=q.intercepting=false; q.engageCap=1; ball.x=FW-60; ball.y=q.y; ball.vx=ball.vy=0; stepOutfield(q,ix,iy,DT); return Math.hypot(q.vx,q.vy); };
  // a standing start: seconds to three quarters and to 98% of his top speed, and the ground lost in 2.5 s on a man at it all along
  const start=(sp,ac)=>{ set(sp,ac,5); const top=sprintSpeedOf(q); let a=0,b=0; for(let i=1;i<=150;i++){ const v=go(1,0); if(!a&&v>=top*0.75) a=i*DT; if(!b&&v>=top*0.98) b=i*DT; } return {a:+a.toFixed(3), b:+b.toFixed(3), lost:+(2.5-(q.x-300)/top).toFixed(3)}; };
  out.acc=[1,4,7,10].map(v=>start(5.3,v)); out.accLv=[1,4,7,10].map(v=>moveLv('acc',v)); out.mid=[2.5,8.5].map(v=>moveLv('acc',v));
  out.top=[1,4,7,10].map(v=>{ set(v,8,5); return [runSpeedOf(q)/25,sprintSpeedOf(q)/25]; });
  // Agility: how far round his run has come after a fifth of a second told to turn square; flat out to nothing, pushing back; and the stick let go
  const flat=()=>{ q.vx=sprintSpeedOf(q); q.vy=0; q.facing={x:1,y:0}; };
  out.agi=[1,4,7,10].map(v=>{ set(5.3,8,v); flat(); for(let i=0;i<12;i++) go(0,1); const turn=Math.atan2(q.vy,q.vx)*57.3, kept=Math.hypot(q.vx,q.vy)/sprintSpeedOf(q);
    set(5.3,8,v); flat(); let br=0; while(q.vx>6&&br<2){ go(-1,0); br+=DT; } set(5.3,8,v); flat(); let st=0; const v0=q.vx; while(Math.hypot(q.vx,q.vy)>v0*0.1&&st<2){ q.sprint=false; stepOutfield(q,0,0,DT); st+=DT; }
    return {turn:+turn.toFixed(0), kept:+kept.toFixed(2), brake:+br.toFixed(2), stop:+st.toFixed(2)}; });
  // the read of it: runTime to 4, 8 and 16 m, from standing, on the run, and going the other way, against him run by hand; runFar the other way about
  out.read=[]; for(const ac of [2,5.5,9]) for(const on of [0,120,-120]) for(const m of [4,8,16]){ set(5.3,ac,5.5); q.vx=on; const top=sprintSpeedOf(q), T=runTime(q,m*25,1,0,top), F=runFar(q,T,1,0,top)/25; let t=0; while(q.x-300<m*25&&t<5){ go(1,0); t+=DT; } out.read.push({ac,on,m,T:+T.toFixed(2),t:+t.toFixed(2),F:+F.toFixed(2)}); }
  // a through ball: a man standing still, and the same man on the run
  const L=on=>{ set(5.3,4,5); q.vx=on*atkOf('G'); q.runTarget=null; const p=controlled; p.x=q.x-200*atkOf('G'); p.y=q.y; ball.x=p.x; ball.y=p.y; ball.ownedBy=p; const was=Math.random; Math.random=()=>0.5; try{ thruBall(p,q,{dx:atkOf('G')*80,dy:0}); }finally{ Math.random=was; } return Math.hypot(ball.thru.x-q.x,ball.thru.y-q.y)/25; };
  out.thru=[L(0),L(sprintSpeedOf(q))].map(v=>+v.toFixed(1));
  return out; })()`));
info(JSON.stringify(R));
ok(JSON.stringify(R.accLv) === '[0.9,0.6,0.35,0.1]' && Math.abs(R.mid[0] - 0.75) < 1e-9 && Math.abs(R.mid[1] - 0.225) < 1e-9, 'Acceleration 1, 4, 7 and 10: ' + R.accLv.join(', ') + ' s from standing to flat out, straight between them (2.5: ' + R.mid[0] + ')');
ok(R.top.map(t => t[1].toFixed(1)).join() === '6.0,6.8,7.6,8.6' && R.top.every((t, i) => !i || t[0] > R.top[i - 1][0]), 'top speed: ' + R.top.map(t => t[1].toFixed(1)).join(', ') + ' m/s at Speed 1, 4, 7, 10');
ok(R.acc.every(a => a.b - a.a > a.a * 0.45) && R.acc.every((a, i) => !i || a.a < R.acc[i - 1].a), 'he eases into it: three quarters of it in ' + R.acc.map(a => a.a.toFixed(2)).join(', ') + ' s, and the rest in ' + R.acc.map(a => (a.b - a.a).toFixed(2)).join(', ') + ' more');
ok(R.acc.every((a, i) => Math.abs(a.lost - R.accLv[i] / 2) < 0.05), 'and it costs him no more ground than an even build in the time his Acceleration says: ' + R.acc.map(a => a.lost.toFixed(2)).join(', ') + ' s of his top speed, against ' + R.accLv.map(v => (v / 2).toFixed(2)).join(', '));
ok(R.agi.every((a, i) => !i || (a.turn > R.agi[i - 1].turn && a.brake < R.agi[i - 1].brake && a.stop < R.agi[i - 1].stop)), 'Agility: in a fifth of a second told to turn square his run is ' + R.agi.map(a => a.turn).join(', ') + ' degrees round; flat out to nothing in ' + R.agi.map(a => a.brake).join(', ') + ' s pushing back, ' + R.agi.map(a => a.stop).join(', ') + ' with the stick let go');
ok(R.agi[3].turn > R.agi[0].turn * 2.5 && R.agi[0].brake > 0.5 && R.agi[3].brake < 0.3, 'and it tells: level 10 turns ' + (R.agi[3].turn / R.agi[0].turn).toFixed(1) + ' times as far as level 1, and brakes in ' + R.agi[3].brake + ' s to ' + R.agi[0].brake);
{ const off = R.read.map(r => Math.abs(r.T - r.t)), w = R.read[off.indexOf(Math.max(...off))]; ok(Math.max(...off) < 0.16 && R.read.every(r => Math.abs(r.F - r.m) < 0.02), 'how long a run takes him is read as he runs it: within ' + Math.max(...off).toFixed(2) + ' s over 4, 8 and 16 m, standing, on the run or going the other way (the furthest out: ' + JSON.stringify(w) + ')'); }
ok(R.thru[0] < R.thru[1] && R.thru[0] >= 3.5, 'a through ball to a man standing still goes ' + R.thru[0] + ' m ahead of him, to one on the run ' + R.thru[1]);
process.exitCode = rep.finish(); await browser.close();
