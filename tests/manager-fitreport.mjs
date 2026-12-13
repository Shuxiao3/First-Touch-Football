// FOOTBALL CLASSIC, THE FITNESS REPORT (v308): the morning of each of your games, under the table, a paper on your
// nine's legs -- each man's fitness and wear, the side's and the bench's -- and for each man under 85% the fittest best
// fit for his place among the men not in the nine (a keeper for the keeper, his own part of the side first, at least 10
// points fresher, nobody hurt, nobody put up twice). REST HIM swaps them as the Team sheet does, PUT HIM BACK undoes it, REST
// ALL does every one, TO TEAM SHEET opens Gameplan's Team sheet. It needs no answer: going on with it unread, it's one to
// read. On a copy of the game that lets the test reach it.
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

// --- to a matchday: the table, then the fitness report -------------------------------------------------------------------
// (the side as the test sets it: the nine fresh but two -- a midfielder at 62% and worn, a defender at 78% -- and everyone
// not in it fresh, so each has a man to come in)
r = await K(`(()=>{ const d=CAREER.data; let n=0; while(!(d.pile&&pileLeft(d).some(x=>x.k==='table'))&&n++<30) mgForward(d);
  const lu=ensureLineup(d), R=d.roster, nine=[lu.gk,...lu.atk];
  for(const p of R){ p.cond=1; delete p.wear; }
  const mid=lu.atk.map(i=>R[i]).find(p=>p.role==='MID'), def=lu.atk.map(i=>R[i]).find(p=>p.role==='DEF'); mid.cond=0.62; mid.wear=0.4; def.cond=0.78;
  window.__t={ mid:mid.id, def:def.id, lu:JSON.stringify(lu) };
  d.pile.opened=false; mgSave(d); renderHub(); pileShow(d);
  const m=document.getElementById('pileModal'); return { kinds:pileLeft(d).map(x=>x.k), modal:m.classList.contains('on'), stamp:(m.querySelector('.plStamp span')||{}).textContent, day:d.wday,
    under:[...m.querySelectorAll('.plUnder span')].map(s=>s.textContent) }; })()`);
ok(r.kinds.join() === 'table,fit' && r.modal && r.stamp === 'MATCHDAY' && r.under.includes('THE FITNESS REPORT'),
  'the morning of a game (' + r.day + '): the matchday paper on top, THE FITNESS REPORT under it (' + r.kinds.join(', ') + ')');
await press('next');
const paper = () => K(`(()=>{ const d=CAREER.data, m=document.getElementById('pileModal'), lu=ensureLineup(d), R=d.roster;
  return { stamp:(m.querySelector('.plStamp span')||{}).textContent, title:(m.querySelector('.plTitle')||{}).textContent,
    facts:[...m.querySelectorAll('.plF')].map(f=>f.querySelector('i').textContent+' '+f.querySelector('b').textContent),
    cells:[...m.querySelectorAll('.plFit span')].map(s=>s.textContent), ins:[...m.querySelectorAll('.plFit span.in')].length,
    rows:[...m.querySelectorAll('.plRow')].map(s=>s.textContent), rest:[...m.querySelectorAll('[data-pile="frest1"]')].map(b=>[+b.dataset.pid,+b.dataset.in]),
    slips:[...m.querySelectorAll('.plBtns button')].map(b=>b.textContent.trim()), nine:[lu.gk,...lu.atk].map(i=>R[i].id), lu:JSON.stringify(lu) }; })()`);
r = await paper();
info(JSON.stringify({ title: r.title, facts: r.facts, cells: r.cells, rows: r.rows, slips: r.slips }));
const t = await K('window.__t');
ok(r.stamp === 'THE FITNESS REPORT' && r.title === 'One of your nine is tired', 'NEXT: the fitness report -- "' + r.title + '"');
ok(r.facts.join('|') === 'THE NINE ' + Math.round((7 + 0.62 + 0.78) / 9 * 100) + '%|TIRED 1|WORN 1|THE BENCH 100%',
  'its numbers first: the nine\'s fitness on average, how many tired (under 70%) and worn, the bench\'s (' + r.facts.join(', ') + ')');
ok(r.cells.length === 9 && r.cells.filter(c => /62%WORN$/.test(c)).length === 1 && r.cells.filter(c => /78%$/.test(c)).length === 1 && r.cells.filter(c => /100%$/.test(c)).length === 7,
  'every man in the nine, his position, his name and his fitness, WORN by the worn one (' + r.cells.join(', ') + ')');
r.plan = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), nine=[lu.gk,...lu.atk], out=R.filter((p,i)=>!nine.includes(i)&&p.role!=='GK'&&!p.inj);
  const taken=new Set(); return fitPlan(d).map(({p,q,j})=>{ const day=x=>condOvr(x,fitAt(d,x,j)), best=!!q&&out.filter(x=>!taken.has(x)).every(x=>day(x)<=day(q)+1e-9); if(q) taken.add(q);
    return { p:p.id, pr:natPos(p), q:q&&q.id, qr:q&&natPos(q), qin:q?nine.includes(R.indexOf(q)):null, qc:q?condOf(q):null, best, at:q?Math.round(fitAt(d,q,j)):null }; }); })()`);
ok(r.plan.length === 2 && r.plan[0].p === t.mid && r.plan[1].p === t.def && r.plan.every(x => x.q != null && !x.qin && x.qc >= 0.95) && r.plan[0].q !== r.plan[1].q,
  'the two short of their best, the worst first, each with a fresh man not in the nine, a different one each (' + r.plan.map(x => x.qr + ' for ' + x.pr).join(', ') + ')');
ok(r.plan.every(x => x.best), 'each the best for that spot today of the men not in the nine (the worst off first: nobody put up twice): his rating there, as the Team sheet shows it, less his fitness (' + r.plan.map(x => x.qr + ' ' + x.at).join(', ') + ')');
ok(r.rows.length === 2 && /rest him for/.test(r.rows[0]) && r.rest.length === 2 && r.rest[0][0] === t.mid && r.slips.join('|') === 'NEXT|TO TEAM SHEET|REST ALL 2',
  'a row each with REST HIM, and the slips NEXT, TO TEAM SHEET, REST ALL 2 (' + r.slips.join(', ') + ')');

// --- REST HIM: the man coming in takes his place (with and without the ball), he takes the other's ------------------------
const before = r;
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=JSON.parse(window.__t.lu), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id) }; })()`);
const lu0 = r;
await press('frest1', '[data-pid="' + t.mid + '"]');
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id), gk:id(lu.gk),
  squad:careerLineupYours(d).squad.map(e=>e.lookKey) }; })()`);
const qIn = before.plan[0].q, ai = lu0.atk.indexOf(t.mid), di = lu0.def.indexOf(t.mid);
ok(r.atk[ai] === qIn && r.def[di] === qIn && !r.atk.includes(t.mid) && (lu0.bench.indexOf(qIn) < 5 ? r.bench.slice(0, 5).includes(t.mid) : r.bench.includes(t.mid)) && r.squad.includes(qIn) && !r.squad.slice(0, 9).includes(t.mid),
  'REST HIM: the fresh man takes the tired one\'s place in the shape with the ball and without it, and the tired one his (on the bench, if he came off it); the side you play is the new one');
r = await paper();
ok(r.title === 'One of your nine is short of his best' && r.ins === 1 && r.rows.some(x => /^In: .+ for /.test(x)) && r.rows.length === 2 && r.slips.join('|') === 'NEXT|TO TEAM SHEET',
  'the paper as it is now: "' + r.title + '", the man brought in marked, "In: … for …" with PUT HIM BACK, and the one row left (' + r.slips.join(', ') + ')');
await press('fback');
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), id=i=>R[i].id; return { atk:lu.atk.map(id), def:lu.def.map(id), bench:lu.bench.map(id) }; })()`);
ok(JSON.stringify(r) === JSON.stringify(lu0), 'PUT HIM BACK: the side exactly as it was');

// --- REST ALL -----------------------------------------------------------------------------------------------------------
await press('frest');
r = await paper();
ok(r.title === 'Your nine are fresh for today' && r.ins === 2 && !r.nine.includes(t.mid) && !r.nine.includes(t.def) && r.facts[0] === 'THE NINE 100%' && r.rows.filter(x => /^In: /.test(x)).length === 2 && /Everyone starts with his legs/.test(await K(`document.querySelector('#pileModal .plPaper').textContent`)),
  'REST ALL 2: both rested, "' + r.title + '" (' + r.facts.join(', ') + ')');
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

// --- it needs no answer; TO TEAM SHEET -----------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, x=pileLeft(d).find(y=>y.k==='fit'), B=pileBody(d,x)[2]; return { acts:B.map(b=>b[1]), read:B.every(([,a])=>PILE_READ.has(a)) }; })()`);
ok(r.read, 'going on with it unread, it\'s one TO READ, not one that NEEDS AN ANSWER (' + r.acts.join(', ') + ')');
await K(`(()=>{ const d=CAREER.data; pilePaint(d); return 1; })()`);
await press('fsel');
r = await K(`(()=>({ bldg:curBldg, tab:curTab.plan, modal:document.getElementById('pileModal').classList.contains('on'), left:pileLeft(CAREER.data).map(x=>x.k) }))()`);
ok(r.bldg === 'plan' && r.tab === 'Team sheet' && !r.modal && !r.left.includes('fit'), 'TO TEAM SHEET: Gameplan\'s Team sheet open, the report read');
await K('hideBldg()');

// --- every matchday: the next one has its own ---------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; mgPlayGame(d,null,null); d.press=null; let n=0; while(!(pileLeft(d).some(x=>x.k==='table'))&&n++<12) mgForward(d);
  return { kinds:pileLeft(d).map(x=>x.k), day:d.wday }; })()`);
ok(r.kinds.join() === 'table,fit', 'the next matchday (' + r.day + ') has its own: ' + r.kinds.join(', '));

await page.screenshot({ path: join(tmpdir(), 'fitreport.png') }).catch(() => {});
await browser.close();
process.exitCode = rep.finish();
