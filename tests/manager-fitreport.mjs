// FOOTBALL CLASSIC, THE FITNESS REPORT (v308; in your office v408): the morning of a game, with any of your nine under 85%, the
// fitness man comes in by himself: who's tired, and for each the best man for his place today among those not in the nine (a
// keeper for the keeper, his own part of the side first, at least 10 points fresher, nobody hurt, nobody put up twice). A tap
// on a pair swaps them as the Team sheet does, another puts them back, REST ALL does every one, TEAM SHEET opens Gameplan's. With
// all nine fresh nobody comes. It needs no answer. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-fitrep-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const press = async (a, extra = '') => { await page.click('#pileModal [data-pile="' + a + '"]' + extra); await page.waitForTimeout(80); };
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Kit Moreno'); await page.fill('#mgClubIn', 'Fitness Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgSave(d); renderHub(); return 1; })()`);

// --- to a matchday: he comes in only when someone's tired ------------------------------------------------------------------
// (the side as the test sets it: the nine fresh but two -- a midfielder at 62% and worn, a defender at 78% -- and everyone
// not in it fresh, so each has a man to come in)
r = await K(`(()=>{ const d=CAREER.data; let n=0; while(!(d.wday!=='mon'&&mgNextGame(d)&&d.pile&&d.pile.day===d.wday)&&n++<30) mgForward(d);
  const lu=ensureLineup(d), R=d.roster; for(const p of R){ p.cond=1; delete p.wear; } d.pile.opened=false; renderHub(); pileShow(d); const m=document.getElementById('pileModal'), fresh={ n:pileLeft(d).length, modal:m.classList.contains('on') };
  const mid=lu.atk.map(i=>R[i]).find(p=>p.role==='MID'), def=lu.atk.map(i=>R[i]).find(p=>p.role==='DEF'); mid.cond=0.62; mid.wear=0.4; def.cond=0.78;
  window.__t={ mid:mid.id, def:def.id, midN:lastN(mid.name), defN:lastN(def.name), lu:JSON.stringify(lu) };
  d.pile.opened=false; mgSave(d); renderHub(); pileShow(d);
  return { fresh, kinds:pileLeft(d).map(x=>x.k), modal:m.classList.contains('on'), day:d.wday }; })()`);
ok(r.fresh.n === 0 && !r.fresh.modal, 'the morning of a game (' + r.day + '), all nine fresh: nobody comes');
ok(r.kinds.join() === 'fit' && r.modal, 'two of them tired: the fitness man comes in by himself');
const paper = () => K(`(()=>{ const d=CAREER.data, m=document.getElementById('pileModal'), lu=ensureLineup(d), R=d.roster;
  return { t:(m.querySelector('.prBub p')||{dataset:{}}).dataset.s, sw:[...m.querySelectorAll('.ofSw')].map(b=>({ a:b.dataset.pile, pid:+b.dataset.pid, in:+b.dataset.in, on:b.classList.contains('on'), t:[...b.querySelectorAll('b,em')].map(e=>e.textContent).join(' '), c:[...b.querySelectorAll('em')].map(e=>e.className).join() })),
    slips:[...m.querySelectorAll('.ofB .prBtn')].map(b=>b.dataset.pile+':'+b.querySelector('span').textContent.trim()), nine:[lu.gk,...lu.atk].map(i=>R[i].id), lu:JSON.stringify(lu) }; })()`);
r = await paper();
info(JSON.stringify(r));
const t = await K('window.__t');
ok(r.t === 'Two of the nine are tired, boss.', '"' + r.t + '"');
r.plan = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), nine=[lu.gk,...lu.atk], out=R.filter((p,i)=>!nine.includes(i)&&p.role!=='GK'&&!p.inj);
  const taken=new Set(); return fitPlan(d).map(({p,q,j})=>{ const day=x=>condOvr(x,fitAt(d,x,j)), best=!!q&&out.filter(x=>!taken.has(x)).every(x=>day(x)<=day(q)+1e-9); if(q) taken.add(q);
    return { p:p.id, pr:natPos(p), q:q&&q.id, qr:q&&natPos(q), qn:q&&lastN(q.name), qin:q?nine.includes(R.indexOf(q)):null, qc:q?condOf(q):null, best, at:q?Math.round(fitAt(d,q,j)):null }; }); })()`);
ok(r.plan.length === 2 && r.plan[0].p === t.mid && r.plan[1].p === t.def && r.plan.every(x => x.q != null && !x.qin && x.qc >= 0.95) && r.plan[0].q !== r.plan[1].q,
  'the two short of their best, the worst first, each with a fresh man not in the nine, a different one each (' + r.plan.map(x => x.qr + ' for ' + x.pr).join(', ') + ')');
ok(r.plan.every(x => x.best), 'each the best for that spot today of the men not in the nine (the worst off first: nobody put up twice): his rating there, as the Team sheet shows it, less his fitness (' + r.plan.map(x => x.qr + ' ' + x.at).join(', ') + ')');
ok(r.sw.length === 2 && r.sw.every((x, i) => x.a === 'frest1' && !x.on && x.pid === r.plan[i].p && x.in === r.plan[i].q) && r.sw[0].t === t.midN + ' 62% ' + r.plan[0].qn + ' 100%' && r.sw[0].c === 'dn,up' && /78%/.test(r.sw[1].t) && r.sw[1].c === 'wn,up' && r.slips.join('|') === 'frest:REST ALL 2|next:OK|fsel:TEAM SHEET',
  'a box a pair, the tired man and his fitness (red under 70%), who\'d come in and his (' + r.sw.map(x => x.t).join(' | ') + '); REST ALL 2, OK, TEAM SHEET');

// --- a tap on a pair: the man coming in takes his place (with and without the ball), he takes the other's ------------------------
const before = r;
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=JSON.parse(window.__t.lu), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id) }; })()`);
const lu0 = r;
await press('frest1', '[data-pid="' + t.mid + '"]');
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id), gk:id(lu.gk),
  squad:careerLineupYours(d).squad.map(e=>e.lookKey) }; })()`);
const qIn = before.plan[0].q, ai = lu0.atk.indexOf(t.mid), di = lu0.def.indexOf(t.mid);
ok(r.atk[ai] === qIn && r.def[di] === qIn && !r.atk.includes(t.mid) && (lu0.bench.indexOf(qIn) < 5 ? r.bench.slice(0, 5).includes(t.mid) : r.bench.includes(t.mid)) && r.squad.includes(qIn) && !r.squad.slice(0, 9).includes(t.mid),
  'the fresh man takes the tired one\'s place in the shape with the ball and without it, and the tired one his (on the bench, if he came off it); the side you play is the new one');
r = await paper();
ok(r.t === t.defN + ' is tired, boss.' && r.sw.length === 2 && r.sw[0].on && r.sw[0].a === 'fback' && r.sw[0].pid === qIn && r.sw[0].in === t.mid && !r.sw[1].on && r.slips.join('|') === 'next:OK|fsel:TEAM SHEET',
  'as it is now: "' + r.t + '", the pair swapped lit, the other left (' + r.slips.join(', ') + ')');
await press('fback');
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id) }; })()`);
ok(JSON.stringify(r) === JSON.stringify(lu0), 'a tap on it again: the side exactly as it was');

// --- REST ALL -----------------------------------------------------------------------------------------------------------
await press('frest');
r = await paper();
ok(r.t === 'They’ve all got their legs today, boss.' && r.sw.length === 2 && r.sw.every(x => x.on) && !r.nine.includes(t.mid) && !r.nine.includes(t.def),
  'REST ALL 2: both rested, "' + r.t + '"');
await press('fback');
await press('fback');

// --- the keeper's place, the hurt, nobody fresher -----------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), nine=[lu.gk,...lu.atk], gk=R[lu.gk], out=R.filter((p,i)=>!nine.includes(i));
  gk.cond=0.6; const gks=out.filter(p=>p.role==='GK'); const res={};
  res.gk=(fitPlan(d).find(x=>x.p===gk)||{}).q; res.gk=res.gk&&res.gk.role;
  for(const p of gks) p.cond=0.65; res.noGk=(fitPlan(d).find(x=>x.p===gk)||{}).q===null;   /* (no keeper fresher: nobody, never an outfielder) */
  for(const p of gks) p.cond=1; gk.cond=1;
  const mid=R.find(p=>p.id===window.__t.mid), best=fitPlan(d).find(x=>x.p===mid).q; best.inj={d:10,k:'knock'}; const next=fitPlan(d).find(x=>x.p===mid).q; delete best.inj;
  res.hurt=next&&next!==best&&!next.inj;
  for(const p of out) if(p.role===mid.role) p.cond=0.7; const pl=fitPlan(d).find(x=>x.p===mid), near=pl.q, day=q=>condOvr(q,fitAt(d,q,pl.j));
  res.near=near?near.role:null; res.best=!!near&&out.filter(q=>q.role!=='GK'&&!q.inj&&condOf(q)>=mid.cond+0.1).every(q=>day(q)<=day(near)); for(const p of out) p.cond=1;
  res.gks=gks.length; return res; })()`);
ok(r.gks > 0 && r.gk === 'GK' && r.noGk, 'the keeper\'s place: only a keeper comes in for him (' + r.gk + '), and with none fresher, nobody (an outfielder never)');
ok(r.hurt, 'a hurt man is never put up: the next best is');
ok(r.near !== 'MID' && r.best, 'the best man for his spot on the day (his rating there, less his fitness) of those 10 points fresher: with every midfielder not in it at 70%, a man from another part ' + (r.near ? '(' + r.near + ')' : '(nobody)'));

// --- it needs no answer; TEAM SHEET ------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, x=pileLeft(d).find(y=>y.k==='fit'); return { asks:ofAsks(d,x), acts:ofSay(d,x).B.map(b=>b.a) }; })()`);
ok(!r.asks, 'left at the door, he isn\'t one who needs an answer (' + r.acts.join(', ') + ')');
await K(`(()=>{ const d=CAREER.data; pilePaint(d); return 1; })()`);
await press('fsel');
r = await K(`(()=>({ bldg:curBldg, tab:curTab.plan, modal:document.getElementById('pileModal').classList.contains('on'), left:pileLeft(CAREER.data).map(x=>x.k) }))()`);
ok(r.bldg === 'plan' && r.tab === 'Team sheet' && !r.modal && !r.left.includes('fit'), 'TEAM SHEET: Gameplan\'s Team sheet open, and he\'s gone');
await K('hideBldg()');

// --- the next matchday ------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; mgPlayGame(d,null,null); d.press=null; let n=0; while(!(d.wday!=='mon'&&mgNextGame(d)&&d.pile.day===d.wday)&&n++<12) mgForward(d);
  for(const p of d.roster) p.cond=1; const a=pileLeft(d).map(x=>x.k); d.roster[ensureLineup(d).atk[4]].cond=0.7; return { a, b:pileLeft(d).map(x=>x.k), day:d.wday }; })()`);
ok(r.a.length === 0 && r.b.join() === 'fit', 'the next matchday (' + r.day + '): again, only with someone tired');

await browser.close();
process.exitCode = rep.finish();
