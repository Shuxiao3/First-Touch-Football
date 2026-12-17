// FOOTBALL CLASSIC, PACE'S FLOOR (v267). A man's speed and acceleration under 5 come up, keeping six tenths of the way
// under it (a 1 is a 2.6, a 2 a 3.2, a 3 a 3.8, a 4 a 4.4 -- v340, in tenths; to the half point to v339: 2.5, 3, 4, 4.5),
// and from 5 up they're as they were, the top where it was. A man's
// made off the floor and nudged a little lower elsewhere to the rating he's made at; an exhibition side's men too; age
// takes a man's legs no lower than 2.5. A career saved before has every outfielder's pace lifted once (what he has, his
// best and his ceiling) and is rated again; the stars and the keepers as they were, and a second load changes nothing.
// On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-pace-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });

// --- the floor itself ----------------------------------------------------------------------------------------------------------
r = await K(`[1,1.5,2,2.5,3,3.5,4,4.5,5,6,8,10].map(v=>v+'>'+paceLiftR(v)).join(' ')`);
info('the floor: ' + r);
ok(r === '1>2.6 1.5>2.9 2>3.2 2.5>3.5 3>3.8 3.5>4.1 4>4.4 4.5>4.7 5>5 6>6 8>8 10>10', 'under 5, six tenths of the way under it kept (1 to 2.6, 2 to 3.2, 3 to 3.8, 4 to 4.4: v340, to the tenth); 5 and up as they were, 10 still 10');

// --- a new career: nobody under it, the top where it was, every man his rating ---------------------------------------------------
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Pace Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
r = await K(`(()=>{ const d=CAREER.data, W=d.world, all=[...d.roster,...(W.free||[]),...Object.values(W.clubs).flatMap(c=>c.players||[])].filter(p=>p.role!=='GK'&&!p.star);
  const sp=all.map(p=>mgStats(p).speed), ac=all.map(p=>mgStats(p).acceleration), med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  const d2=[...d.roster,...Object.values(W.clubs).filter(c=>c.tier===1).flatMap(c=>c.players)].filter(p=>p.role!=='GK').map(p=>mgStats(p).speed);
  const top=Object.values(W.clubs).filter(c=>c.tier===4).flatMap(c=>c.players).filter(p=>p.role!=='GK'&&!p.star).map(p=>Math.max(mgStats(p).speed,mgStats(p).acceleration));
  const off=all.filter(p=>Math.abs(cwOverall(p.role,mgStats(p),p.style)-p.ovr)>0).length;
  return { n:all.length, minS:Math.min(...sp), minA:Math.min(...ac), d2med:med(d2), d2low:d2.filter(v=>v<3).length, top:Math.max(...top), off, flag:!!d.pace267 }; })()`);
info('a new career: ' + JSON.stringify(r));
ok(r.n > 600 && r.minS >= 2.5 && r.minA >= 2.5 && r.d2med >= 4 && r.top >= 9 && r.off === 0 && r.flag,
  'a new career: of ' + r.n + ' outfielders none under 2.5 for speed or acceleration; Division 2\'s middle man ' + r.d2med + ' for speed; the Premier Division\'s quickest still ' + r.top + '; every man rates what he was made at; the career marked as made off the floor');

// --- made at a low rating: off the floor, and the rest of his game pays for it ----------------------------------------------------
r = await K(`(()=>{ const o={lo:9,sum:0,n:0}; for(let i=1;i<=400;i++){ const p={role:['DEF','MID','ATT'][i%3], style:null, ovr:40, seed:i*7919, age:24}; const s=mgDeriveStats(p);
    o.lo=Math.min(o.lo,s.speed,s.acceleration); o.sum+=Math.abs(cwOverall(p.role,s,p.style)-40); o.n++; } return { lo:o.lo, off:o.sum/o.n }; })()`);
info('made at 40: ' + JSON.stringify(r));
ok(r.lo >= 2.5 && r.off < 0.5, '400 men made at 40 (as low as Division 2 goes): none slower than 2.5, each rated 40 (off by ' + r.off.toFixed(2) + ' on average)');

// --- an exhibition side's men: off the floor too ---------------------------------------------------------------------------------
r = await K(`(()=>{ let lo=9, seen=0; for(let i=1;i<=300;i++){ const R=cwMul(i*104729), role=['DEF','MID','ATT'][i%3], st=genStyledStats(role,null,R,-3); lo=Math.min(lo,st.speed,st.acceleration); seen++; }
  const gk=genStyledStats('GK',null,cwMul(7),-3); return { lo, seen, gk:gk.speed }; })()`);
ok(r.lo >= 2.5, 'an exhibition side\'s outfielders, made three points down: none slower than 2.5 (' + r.seen + ' made)');

// --- age: no lower than the floor -------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=mgNewPlayer(d,'DEF',50,36,{}); devInit(p); const st=devUnpack(p.at); st.speed=3; st.acceleration=2.5; p.at=devPack(st); p.bs=p.at;
  for(let i=0;i<40;i++){ p.age=36; devTick(d,p,{T:0,gw:4}); } const s=mgStats(p); return { speed:s.speed, accel:s.acceleration }; })()`);
info('age: ' + JSON.stringify(r));
ok(r.speed === 2.5 && r.accel === 2.5, 'a 36-year-old untrained for 120 weeks: his speed from 3 down to 2.5 and no further, his acceleration at 2.5 kept (' + JSON.stringify(r) + ')');

// --- a career saved before: lifted once, rated again; stars and keepers as they were ----------------------------------------------
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)), W=d.world; delete d.pace267;
  const men=Object.values(W.clubs).flatMap(c=>c.players), p=men.find(x=>x.role==='DEF'&&!x.star), gk=men.find(x=>x.role==='GK'), star=men.find(x=>x.star&&x.role!=='GK');
  const set=(x,v)=>{ const st=devUnpack(x.at); st.speed=v; st.acceleration=v; x.at=devPack(st); const cl=devUnpack(x.cl); cl.speed=Math.max(cl.speed,v); cl.acceleration=Math.max(cl.acceleration,v); x.cl=devPack(cl); x.ovr=clamp(cwOverall(x.role,st,x.style),32,97); };
  set(p,1); const o0=p.ovr; const g0=devUnpack(gk.at).speed, s0=devUnpack(star.at).speed;
  { const st=devUnpack(star.at); st.speed=Math.min(st.speed,2); star.at=devPack(st); } const s1=devUnpack(star.at).speed;
  mgMigrate(d); const a=devUnpack(p.at), cl=devUnpack(p.cl), once={ sp:a.speed, ac:a.acceleration, cl:Math.min(cl.speed,cl.acceleration), ovr:p.ovr, o0, gk:devUnpack(gk.at).speed===g0, star:devUnpack(star.at).speed===s1, flag:d.pace267 };
  mgMigrate(d); const b=devUnpack(p.at); once.again=b.speed===a.speed&&b.acceleration===a.acceleration; return once; })()`);
info('a save from before: ' + JSON.stringify(r));
ok(r.sp === 2.6 && r.ac === 2.6 && r.cl >= 2.6 && r.ovr > r.o0 && r.gk && r.star && r.flag && r.again,
  'a career from before: a defender at 1 and 1 up to 2.6 and 2.6 (v340: 2.5 to the half point), his ceiling with them, rated again (' + r.o0 + ' to ' + r.ovr + '); a keeper and a star as they were; loaded again, no further');

process.exitCode = rep.finish();
await browser.close();
