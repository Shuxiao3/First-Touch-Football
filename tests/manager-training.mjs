// FOOTBALL CLASSIC, TRAINING (v367): the week's plan (five days, what each brings and what it takes), the coaches' kinds and
// the perk each can teach, the one on ones, the report every third week and the moments at training. On a copy the test can
// reach: the rules by themselves first, then the five pages and the pop-up, tapped as you would, on three phones.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-training-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s), T = q => page.$$eval(q, ns => ns.map(n => n.innerText.replace(/\s*\n\s*/g, ' / ').trim()));
await page.setViewportSize({ width: 852, height: 393 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
await K(`(()=>{ window.HV=o=>{ const k=['lr','pro','ad','rs','du','ch','te','am','lo']; return k.map(x=>devEnc((o||{})[x]??5.5)).join(''); }; return 1; })()`);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); d.budget=2e6; d.lv.club=3; d.lv.academy=1; mgSave(d); renderHub(); return 1; })()`);
const mk = `const mk=(k,r,n,ty,pk)=>coachSpec({id:900+STAFF_ORDER.indexOf(k),k,r,wage:mgRound(staffWage(r)),name:n,ty,pk});`;

// --- a career saved before v367 --------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data; d.staff=[{id:41,k:'fin',r:5.2,wage:1600,name:'Old Friend',up:['shotAcc'],dn:[]},{id:42,k:'youth',r:4,wage:300,name:'Young Lad',up:['fin'],dn:[]}]; delete d.plan; delete d.rep; mgMigrate(d); const c=d.staff[0], a=[c.ty,c.pk];
  mgMigrate(d); return { plan:planKey(planOf(d)), ty:!!CO_TYPES[c.ty], pk:c.pk===null||CO_PERKS.fin.includes(c.pk), same:a[0]===c.ty&&a[1]===c.pk, youth:d.staff[1].ty, o1:coSpots(c)+'/'+coSpots(d.staff[1]) }; })()`);
ok(r.plan === 'bal' && r.ty && r.pk && r.same && r.o1 === '2/0', 'a career saved before: the Balanced plan, its coach a kind (and a perk or none, his field\'s), the same every load; two places for one on ones at 5.2, none with the youth coach ' + JSON.stringify(r));

// --- the plan: what each week takes and gives ------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; for(let i=0;i<5&&d.phase==='summer';i++) mgForward(d); const out={}; for(const p of d.roster) p.cond=0.72; d.fh=[nineCond(d)];
  for(const k in PLAN_SET) out[k]={sat:+planCast(d,PLAN_SET[k]).h[5].toFixed(3), grow:STAFF_ORDER.map(f=>+planGrow(d,f,PLAN_SET[k]).toFixed(2)), mood:planPts(PLAN_SET[k]), inj:planInj(PLAN_SET[k]), sh:planShape(PLAN_SET[k])}; return out; })()`);
info('the four plans: ' + JSON.stringify(r)); const sum = a => a.reduce((x, y) => x + y, 0);
ok(r.light.sat > r.bal.sat && r.bal.sat > r.hard.sat && sum(r.hard.grow) > sum(r.bal.grow) && sum(r.bal.grow) > sum(r.light.grow) && r.hard.inj > r.bal.inj && r.bal.inj >= r.light.inj && r.hard.mood < r.bal.mood,
  'the plans trade: Hard brings them on most and Light least, but Hard leaves tired legs on Saturday (' + r.hard.sat + ', ' + r.bal.sat + ' Balanced, ' + r.light.sat + ' Light), more injuries and lower moods');
r = await K(`(()=>{ const d=CAREER.data, o=[]; const go=(plan,n)=>{ d.plan=plan; const L=[]; for(let i=0;i<n;i++){ while((d.wday||'mon')!=='mon'){ mgPlayGame(d,null,null); d.press=null; if(!mgNextGame(d)) break; } const f=planCast(d).h, cup=planCup(d); mgForward(d); if(!cup) L.push(Math.max(...f.map((x,j)=>Math.abs(x-(d.fh[j]??x))))); while(mgNextGame(d)&&d.wday!=='mon'){ mgPlayGame(d,null,null); d.press=null; } d.mom=null; } return L; };
  return go(['fit','out','def','rest','shape'],4).concat(go(PLAN_SET.hard.slice(),3)).map(x=>+x.toFixed(4)); })()`);
ok(r.length > 3 && Math.max(...r) < 0.006, 'the fitness the plan shows is the fitness they have, every morning of it (furthest off ' + Math.max(...r) + ', ' + r.length + ' weeks)');
r = await K(`(()=>{ const d=CAREER.data; while((d.wday||'mon')!=='mon') { mgPlayGame(d,null,null); d.press=null; } d.plan=['out','rest','shape','fin','shape']; const b0=d.budget, c=planCost(d); const cup=planCup(d); mgForward(d); if(d.wday==='wed') mgPlayGame(d,null,null); const p=d.roster[0], st=mgStats(p), pl=planStats(d,st), B=bstOf(d,p), g=careerLineupYours(d); const x={ cost:c, paid:b0-d.budget>=c, shp:d.shp, cup, up:+(pl.offIQ/st.offIQ).toFixed(3), part:B.parts.some(q=>q.l==='Match plan'), field:(()=>{ const e=(g.G||g.squad||g)[0]; return 1; })() }; mgPlayGame(d,null,null); d.press=null; x.after=d.shp||0; d.plan=null; return x; })()`);
ok(r.paid && r.cost >= 1500 && r.shp === (r.cup ? 1 : 2) && r.up === 1 + .02 * r.shp && r.part && r.after === 0, 'a team day costs ' + r.cost + '; two days of the match plan put +4% on every stat for Saturday, on his card as "Match plan", and are gone after it ' + JSON.stringify(r));

// --- the kinds of coach, and what a one on one brings ---------------------------------------------------------------------------------------
r = await K(`(()=>{ ${mk} const d=CAREER.data, g=(ty,p)=>coGrow(Object.assign(mk('fin',6,'x',ty,null)),p), Y=mgNewPlayer(d,'ATT',55,19,{pot:80,sub:'STK'}), O=mgNewPlayer(d,'ATT',60,31,{pot:60,sub:'STK'}), Z=mgNewPlayer(d,'ATT',55,25,{pot:70,sub:'STK'}); Y.hv=O.hv=HV({}); Z.hv=HV({pro:1}); const n=v=>+v.toFixed(2);
  return { hot:n(g('hot',Y)), club:n(g('club',Y)), young:[n(g('young',Y)),n(g('young',O))], old:[n(g('old',Y)),n(g('old',O))], task:[n(g('task',Y)),n(g('task',Z))], perf:n(g('perf',Y)), happy:n(coGrow(Object.assign(mk('fin',6,'x','perf',null),{hp:1}),Y)/g('perf',Y)) }; })()`);
ok(r.hot > r.task[0] && r.task[0] > 1 && r.club < 1 && r.young[0] > 1 && r.young[1] < 1 && r.old[0] < 1 && r.old[1] > 1 && r.task[1] < r.task[0] && r.happy > 1, 'the coaches\' kinds: a Hothead brings them on fastest, a Club man slower; a Youth man the young, an Old hand the old; a Taskmaster little for a man who cuts corners; a happy one more ' + JSON.stringify(r));
r = await K(`(()=>{ ${mk} const d=CAREER.data; d.staff=[mk('fit',2.6,'Cole Iqbal','club',null),mk('fin',7.2,'Tom Mayer','perf','quickshot'),mk('def',4.2,'Owen Kade','task',null),mk('gk',3.6,'Mateo Sandoval','father',null)];
  const fin=coachOf(d,'fin'), L=()=>d.roster.filter(p=>o1Can(fin,p)&&!o1For(d,p.id)).sort((a,b)=>o1Gain(d,fin,b)[0]-o1Gain(d,fin,a)[0]), o={spots:d.staff.map(coSpots).join()}; const L0=L(), has=p=>(p.pk||[]).concat(careerPerks(p)).includes('quickshot'), q0=L0.find(p=>!has(p)&&careerPerks(p).length<3), rest=L0.filter(p=>p!==q0), A=[rest[0],q0,rest[1],rest[2]]; o.put=A.map(p=>o1Put(d,'fin',p.id)); o.keeper=o1Can(fin,d.roster.find(p=>p.role==='GK'));
  const x=o1For(d,A[0].id); o.two=x.e.ks.length; const st=devUnpack(A[1].at); st.shotAcc=5; A[1].at=devPack(st); o.why=perkWhy(fin,A[1]); o1Learn(d,A[1].id); o.no=o1For(d,A[1].id).e.pk||null; st.shotAcc=6.4; A[1].at=devPack(st); o.why2=perkWhy(fin,A[1]); o1Learn(d,A[1].id); o.pk=o1For(d,A[1].id).e.pk; o.odds=o1Odds(fin,A[1]).o;
  const rnd=Math.random; for(let i=0;i<12;i++){ if(i===11) Math.random=()=>0.01; staffWeek(d); if(i===5) o.half=o1For(d,A[1].id).e.pw; } Math.random=rnd; o.got=careerPerks(A[1]).includes('quickshot'); o.back=(o1For(d,A[1].id)||{e:{}}).e.pk||null; o.paper=!!(wkLog(d).perk||[]).length;
  o1Off(d,A[0].id); o.off=!o1For(d,A[0].id); window.Q=A[1].id; window.P0=A[2].id; return o; })()`);
ok(r.spots === '1,3,2,1' && r.put.slice(0, 3).every(e => e === null) && !!r.put[3] && !r.keeper && r.two === 2, 'one on ones: one man with a coach, two from 4.0, three from 7.0; the next refused (' + r.put[3] + '); a keeper not with the finishing coach; a new man on his two best');
info('the lessons: ' + JSON.stringify(r));
ok(r.why && r.why.need === 'shotAcc' && !r.no && r.why2 === null && r.pk === 'quickshot' && r.half === 6 && r.got && !r.back && r.paper && r.off && r.odds >= 20 && r.odds <= 90, 'a perk taught: not till his stats are there (' + JSON.stringify(r.why) + '), then twelve weeks of lessons, and he has it, with a paper to say so');
r = await K(`(()=>{ const d=CAREER.data, skills=new Set(Object.values(CO_PERKS).flat()); return { n:skills.size, all:[...skills].every(k=>PERKS[k]&&!PERKS[k].star), move:[...skills].filter(k=>/star|skill|trick/i.test(PERKS[k].n+k)) }; })()`);
ok(r.n >= 15 && !r.move.length, 'what a coach can teach is a perk, never a skill move (' + r.n + ' of them)');

// --- the report ------------------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; const n0=d.rep.wk.length; for(let w=0;w<7;w++){ mgForward(d); let g; while((g=mgNextGame(d))&&d.wday!=='mon'){ mgPlayGame(d,null,null); d.press=null; } d.mom=null; } const R=d.rep, ids=Object.keys(R.m), S=o=>Object.values(o).reduce((a,x)=>a+x,0);
  return { n0, wk:R.wk, now:Math.min(d.md+1,MG_MD), men:ids.length, squad:d.roster.length, sum:+ids.reduce((a,i)=>{ const h=R.m[i].h; return a+h[h.length-1]-h[h.length-2]; },0).toFixed(2), by:+S(R.by).toFixed(2), kb:+(JSON.stringify(R).length/1024).toFixed(1), h:Math.max(...ids.map(i=>R.m[i].h.length)) }; })()`);
ok(r.wk.length > r.n0 && r.wk.length <= 8 && r.wk.at(-1) <= r.now && r.now - r.wk.at(-1) < 3 && r.men === r.squad && Math.abs(r.sum - r.by) < 0.6 && r.kb < 9 && r.h <= 8, 'the report, every third week: the squad\'s change (' + r.sum + ') is what the parts come to (' + r.by + '), its week the one the top bar says (' + r.wk.join() + ', now ' + r.now + '), ' + r.kb + ' KB in the save');

// --- the pages, tapped -----------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.budget=2e6; d.mom=null; d.pile=null; d.offers=[]; mgSave(d); renderHub(); pileHide(); return 1; })()`);
await page.click('#chCampus [data-bldg="train"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const tab = async t => { await page.click(`#bldgPanel .bpTab[data-tab="${t}"]`); await page.waitForTimeout(130); };
const rows = await T('#bpBody .laRows .laRow');
ok(rows.length === 5 && /^FIT \/ Cole Iqbal \/ Club man \/ 2\.6/.test(rows[0]) && /Vacant/.test(rows[1]) && /Quickshot/.test(rows[2]), 'COACHES: ' + rows.join(' | '));
await page.click('#bpBody .laRow[data-v="def"]'); await page.waitForTimeout(120); const cd = await page.innerText('#bpBody .laCard.tr');
ok(/Owen Kade/.test(cd) && /Taskmaster/.test(cd) && /GROWTH ▲▲/.test(cd) && /LAZY MEN ▼▼/.test(cd) && /No perk/.test(cd) && /LET GO · \$/.test(cd), 'his card: his kind and what it does, what he trains, his perk or none, LET GO ' + JSON.stringify(cd.split('\n').join(' / ')));
await tab('Plan'); await page.click('#bpBody .laChip[data-v="hard"]'); await page.waitForTimeout(120);
const pl = await T('#bpBody .trD b'), big = () => page.textContent('#bpBody .a7Bg b'), hard = await big(); await page.click('#bpBody .laChip[data-v="light"]'); await page.waitForTimeout(120); const light = await big();
ok(pl.join() === 'Fitness,Finishing,Defending,Fitness,Technical,Match' && parseInt(light) >= parseInt(hard) && await K('planKey(planOf(CAREER.data))') === 'light', 'PLAN: HARD\'s week (' + pl.join(', ') + ') leaves them ' + hard + ' fit on Saturday, LIGHT\'s ' + light + '; the one tapped is the plan');
await page.click('#bpBody .trD[data-v="1"]'); await page.waitForTimeout(120); const op = await T('#bpBody .trO b'); await page.click('#bpBody .trO[data-v="out"]'); await page.waitForTimeout(120);
r = await K(`(()=>({k:planOf(CAREER.data)[1], pre:planKey(planOf(CAREER.data))}))()`);
ok(op.length === 7 && r.k === 'out' && r.pre == null && /Tuesday/.test(await page.innerText('#bpBody .laCard.tr')), 'a day tapped: the seven it could be (' + op.join(', ') + '), a tap to change it, and the plan\'s your own');
await page.click('#bpBody .a7Back'); await page.waitForTimeout(100); ok(/Your own/.test(await page.innerText('#bpBody .laCard.tr')) && /WHO FEELS IT/.test(await page.innerText('#bpBody .laCard.tr')), 'back to the week: Your own, its growth, injuries, moods and cost, and who feels it');
await tab('One on one'); const adds = await page.$$('#bpBody .trS.add'); await page.click('#bpBody .trS.add[data-v="def"]'); await page.waitForTimeout(120);
const cs = await T('#bpBody .trC'), who = await K(`(()=>{ const c=coachOf(CAREER.data,'def'); return CAREER.data.roster.filter(p=>o1Can(c,p)&&!o1For(CAREER.data,p.id)).length; })()`); await page.click('#bpBody .trC >> nth=0'); await page.waitForTimeout(120);
r = await K(`(()=>({n:o1Of(CAREER.data,coachOf(CAREER.data,'def')).length, ks:o1Of(CAREER.data,coachOf(CAREER.data,'def'))[0].ks.length}))()`); const m1 = await page.innerText('#bpBody .laCard.tr');
ok(adds.length >= 3 && cs.length === who && r.n === 1 && r.ks === 2 && /NEW/.test(m1) && /WORKS ON/.test(m1) && /2 OF 2/.test(m1) && /TAKE HIM OFF/.test(m1), 'ONE ON ONE: ADD, the men who could have it, most to gain first (' + cs.length + '), a tap and he has it');
await page.click('#bpBody .trG2 button.on >> nth=0'); await page.waitForTimeout(100); const one = (await T('#bpBody .trG2 button.on')).length; await page.click('#bpBody .laActs .laBtn'); await page.waitForTimeout(120);
ok(one === 1 && await K(`o1Of(CAREER.data,coachOf(CAREER.data,'def')).length`) === 0, 'his stats a tap on or off, and TAKE HIM OFF');
await tab('Report'); const rr = await T('#bpBody .laRows .laRow'), ro = await page.innerText('#bpBody .laCard.tr'); await page.click('#bpBody .laRow >> nth=0'); await page.waitForTimeout(120); const rm = await page.innerText('#bpBody .laCard.tr');
ok(rr.length === await K('CAREER.data.roster.length') && /WHERE IT CAME FROM/.test(ro) && /Games/.test(ro) && /No coach/.test(ro) && /WHOLE SQUAD/.test(ro) && /THIS REPORT/.test(rm) && /GAMES/.test(rm) && /(GIVE HIM A ONE ON ONE|ONE ON ONE WITH)/.test(rm), 'REPORT: every man and how far he\'s come, what the squad\'s change came from; a man, his line and why');
await page.click('#bpBody .laRow.on'); await page.waitForTimeout(100); await page.click('#bpBody .trFr button >> nth=0'); await page.waitForTimeout(120); ok(/WHAT HE’S ADDED/.test(await page.innerText('#bpBody .laCard.tr')), 'a coach of the report: what he\'s added, report by report, and his men');

// --- everything on them fits, on three phones ------------------------------------------------------------------------------------------------
const bad = [];
for(const [w, h] of [[852, 393], [667, 375], [844, 340]]){ await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(200);
  const see = async (t, x, n) => { await K(`(()=>{ ${mk} const d=CAREER.data; curTab.train=${JSON.stringify(t)}; openBuilding('train'); ${x} paintBuilding(true); return 1; })()`); await page.waitForTimeout(60);
    const o = await page.evaluate(() => { const c = document.querySelector('#bpBody .laCard.tr'), L = document.querySelector('#bpBody .laL'), T = document.getElementById('bpTabs'); const out = []; if(c && c.scrollHeight > c.clientHeight + 1) out.push('card ' + c.scrollHeight + '>' + c.clientHeight); if(T.scrollWidth > T.clientWidth + 1) out.push('tabs'); if(L && L.scrollWidth > L.clientWidth + 1) out.push('list wide'); const E = document.querySelector('#bpBody .laRows.trEq'); if(E && E.scrollHeight > E.clientHeight + 1) out.push('rows'); for(const b of document.querySelectorAll('#bpBody .laRow .trT > b, #bpBody .trS > :is(b, i), #bpBody .trTy > b')) if(b.offsetWidth && (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height > 30)) out.push('cut ' + b.textContent); return out; }); if(o.length) bad.push(w + 'x' + h + ' ' + n + ': ' + o.join()); };
  for(const f of ['fit', 'tec', 'fin', 'def', 'gk']) for(const pk of await K(`CO_PERKS['${f}'].concat(null)`)) await see('Coaches', `d.staff=d.staff.filter(c=>c.k!=='${f}').concat(mk('${f}',5.4,'Bartholomew Stone','perf',${JSON.stringify(pk)})); trU().co='${f}';`, 'coach ' + f + ' ' + pk);
  for(let i = 0; i < 3; i++) await see('Hire', `{ const A=[...new Set(Object.values(CO_PERKS).flat())]; staffCands(d).forEach((c,j)=>{ c.pk=A[(${i}*10+j)%A.length]; }); }`, 'hire ' + i);
  for(const k of ['light', 'bal', 'hard', 'big']) await see('Plan', `d.plan=PLAN_SET.${k}.slice();`, 'plan ' + k); await see('Plan', 'trU().day=3;', 'day');
  await K(`(()=>{ const d=CAREER.data; for(const f of ['fit','tec','fin','def','gk']){ const c=coachOf(d,f); c.o1=[]; for(const p of d.roster.filter(p=>o1Can(c,p)&&!o1For(d,p.id)).slice(0,2)) o1Put(d,f,p.id); } return 1; })()`);
  await see('One on one', '', 'one on one'); for(const f of ['fit', 'tec', 'fin', 'def', 'gk']) await see('One on one', `{ const c=coachOf(d,'${f}'); c.pk=CO_PERKS['${f}'][0]; MGUI.sel=o1Of(d,c)[0].pid; mgSide='sum'; }`, 'man with ' + f);
  await see('One on one', `{ const c=coachOf(d,'fin'), e=o1Of(d,c)[0]; e.pk='quickshot'; e.pw=4; MGUI.sel=e.pid; mgSide='sum'; }`, 'lessons'); await see('Report', '', 'report'); await see('Report', `trU().sea='1';`, 'season'); await see('Report', `MGUI.sel=d.roster[2].id; mgSide='sum';`, 'report man'); await see('Report', `trU().rc='fin';`, 'report coach'); }
ok(!bad.length, 'every card fits at 852x393, 667x375 and 844x340, a coach of each field with each perk' + (bad.length ? ': ' + bad.join(' | ') : ''));

// --- the moments -----------------------------------------------------------------------------------------------------------------------------
await page.setViewportSize({ width: 852, height: 393 }); await K(`(()=>{ hideBldg(); return 1; })()`);
const mom = k => K(`(()=>{ const d=CAREER.data; d.wday='mon'; d.press=null; MGUI.money=null; if('${k}'==='climb'){ const c=coachOf(d,'fin'); c.ty='climb'; c.cw=9; c.r=5; c.hold=null; } if('${k}'==='late') d.roster.filter(p=>!p.inj&&p.role!=='GK')[4].hv=HV({pro:1}); let m=null; for(let i=0;i<90&&!m;i++) m=MOM_CAN['${k}'](d); if(!m) return null; d.mom=Object.assign({k:'${k}',w:d.weeks},m); mgSave(d); _mom=null; window.__momOff=false; renderHub(); return momView(d); })()`);
for(const k of ['bust', 'late', 'row', 'fly', 'climb']){ const v = await mom(k); if(!v){ ok(false, 'the moment ' + k + ': none'); continue; } await page.waitForTimeout(100);
  const s = await page.evaluate(() => { const c = document.querySelector('#trainModal.on .momCard'); return c ? { t: c.querySelector('.momHd b').textContent, n: c.querySelectorAll('.momOs [data-mom]').length, men: c.querySelectorAll('.momSc .cardBody').length, fits: c.scrollHeight <= c.clientHeight + 1 && c.getBoundingClientRect().top >= 0, cut: [...c.querySelectorAll('.momOs b, .momOs > button > span')].filter(b => b.scrollWidth > b.clientWidth + 1).length } : null; });
  const i = k === 'climb' ? 1 : 2, b0 = await K('[CAREER.data.budget,CAREER.data.tm,CAREER.data.staff.length]'); await page.click(`#trainModal [data-mom="${i}"]`); await page.waitForTimeout(100);
  const a = await page.evaluate(() => { const c = document.querySelector('#trainModal.on .momCard'); return { t: c.querySelector('.momHd b').textContent, on: (c.querySelector('.momOs .on') || {}).innerText || '', off: c.querySelectorAll('.momOs .off').length }; }), b1 = await K('[CAREER.data.budget,CAREER.data.tm,CAREER.data.staff.length,!!CAREER.data.mom]');
  await page.click('#trainModal [data-mom="go"]'); await page.waitForTimeout(100); const shut = !(await page.$('#trainModal.on')); info(k + ': ' + JSON.stringify({ s, a, b0, b1 }));
  ok(s && s.n === 4 && s.men >= 3 && s.fits && !s.cut && a.off === 3 && a.t !== s.t && /[+−]\d|NO |SPOTS|\$/.test(a.on) && !b1[3] && shut && (k !== 'climb' || (b1[0] > b0[0] && b1[2] === b0[2] - 1)), 'a moment: ' + s.t + '; four answers; ' + a.on.split('\n')[0] + ': ' + a.t + (k === 'climb' ? ' (the money in, the post empty)' : '')); }
await K(`(()=>{ const d=CAREER.data; let m=null; for(let i=0;i<90&&!m;i++) m=MOM_CAN.bust(d); d.mom=Object.assign({k:'bust',w:d.weeks},m); mgSave(d); _mom=null; return 1; })()`);
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)); const V=momView(d); d.mom.a=-5; const gone=momView(d); return { again:!!V&&V.o.length===4, gone }; })()`); ok(r.again && !r.gone, 'a moment waits through a save, and lapses if its man has gone since');
r = await K(`(()=>{ const d=CAREER.data; d.mom=null; delete d.momW; let n=0, close=0, last=-99; for(let i=0;i<120;i++){ d.weeks++; momWeek(d); if(d.mom){ n++; if(d.weeks-last<MOM_GAP) close++; last=d.weeks; d.mom=null; } } return { n, close }; })()`); ok(r.n >= 12 && r.n <= 45 && !r.close, 'one now and then, never two within three weeks (' + r.n + ' in 120 weeks)');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
