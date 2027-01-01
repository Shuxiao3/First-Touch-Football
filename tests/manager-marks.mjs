// v400: THEIR MEN YOU PICK OUT. Scouting's Next game (and the Gameplan's SCOUTING) lets you TARGET the ones to go at and WATCH the ones to
// look out for: an icon over each in the match, the targets while you have the ball, the watched while they have it. DOUBLE TEAM and ALWAYS
// MARK: one man each, from the Gameplan's TACTICS (tap the label, pick him off their shape) or his own card: a second man of yours goes to him
// whenever he has the ball; the nearest of yours stays on him whenever he hasn't. He's taken off and it's nobody again. All of it only once your
// opponent scout has watched them (an exhibition's free to)
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let src = readFileSync(join(ROOT, 'classic.html'), 'utf8');
const put = (a, b) => { if(src.split(a).length !== 2) throw new Error('anchor: ' + a); src = src.replace(a, () => b); };
put('  const LAB_TITLE=', '  window.__KM=c=>eval(c);\n  const LAB_TITLE=');
put('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
put('\n  function draw(){', '\n  function draw(){ if(window.__nodraw) return;');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-marks-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s), M = s => page.evaluate(s => window.__KM(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Marks Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; PREFS.seenCtl=1; INJ_OFF=true; window.__nightOff=true; window.__momOff=1; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); while(d.phase!=='league') mgNextWeek(d); d.press=null; d.pile=null; d.lv.scouting=1; scOpen(d,1); d.sc.op=null; d.sc.nx=null; mgSave(d); renderHub(); return 1; })()`);

// --- before anybody has watched them ----------------------------------------------------------------------------------------------
const tac = () => K(`(()=>{ MGUI.eyPop=null; tacPhase='def'; curTab.plan='Tactics'; openBuilding('plan'); return 1; })()`);
const rows = () => page.evaluate(() => [...document.querySelectorAll('.shI .eyB')].map(b => b.dataset.eyk + ':' + b.querySelector('b').textContent + (b.classList.contains('on') ? ' on' : '') + (b.classList.contains('off') ? ' off' : '')));
await tac(); await page.waitForTimeout(80); const none = await rows(); await page.click('#bpBody [data-eyk="dbl"]'); await page.waitForTimeout(80);
const went = await K(`curTab.plan+','+!!document.querySelector('.eyPop')+','+!!document.querySelector('#bpBody .opP')`);
await tac(); await page.click('#bpBody [data-ctphase="atk"]'); await page.waitForTimeout(80); const withBall = await rows();
ok(none.join() === 'dbl:Scout them first off,mrk:Scout them first off' && went === 'Scouting,false,true' && !withBall.length, 'nobody has watched them: DOUBLE TEAM and ALWAYS MARK (without the ball only) say so, and a tap goes to Scouting');

// --- picked -------------------------------------------------------------------------------------------------------------------------------
const ids = await K(`(()=>{ const d=CAREER.data, g=mgNextGame(d); d.sc.nx={key:scKey(d,g),opp:g.opp,on:0,rep:1,lv:3,rt:3,k:[3,3,3],pw:8,tgt:[],wat:[],dbl:null,mrk:null}; const W=scSaw(d), X=scNine(d); return {weak:W.weak.map(q=>q.p.id),dan:W.dan.map(q=>q.p.id),gk:X.L.find(q=>!q.i).p.id}; })()`);
await tac(); await page.waitForTimeout(80); const free = await rows(); await page.click('#bpBody [data-eyk="dbl"]'); await page.waitForTimeout(120);
const pop = await page.evaluate(() => { const P = document.querySelector('#bpBody .eyPop'), R = P.querySelector('.gpPopC').getBoundingClientRect(), F = P.querySelector('.shPf').getBoundingClientRect(), T = [...P.querySelectorAll('.opMan')]; return { t: P.querySelector('.eyH b').textContent, men: T.length, tap: T.filter(x => x.dataset.eyp).length, in: R.top >= 0 && R.bottom <= innerHeight && R.left >= 0 && R.right <= innerWidth, out: T.filter(x => { const r = x.querySelector('.shTM').getBoundingClientRect(); return r.bottom > F.bottom + 2 || r.left < F.left - 2 || r.right > F.right + 2; }).length, none: P.querySelector('.eyNo').disabled }; });
await page.click(`#bpBody .eyPop [data-eyp="${ids.dan[0]}"]`); await page.waitForTimeout(80); const dbl = await rows();
await page.click('#bpBody [data-eyk="mrk"]'); await page.waitForTimeout(80); await page.click(`#bpBody .eyPop [data-eyp="${ids.dan[1]}"]`); await page.waitForTimeout(80); const both = await rows();
await page.click('#bpBody [data-eyk="mrk"]'); await page.waitForTimeout(80); await page.click('#bpBody .eyPop .eyNo'); await page.waitForTimeout(80); const cleared = await rows();
await page.click('#bpBody [data-eyk="mrk"]'); await page.waitForTimeout(80); { const p = await page.evaluate(() => { const a = document.querySelector('#bpBody .eyPop').getBoundingClientRect(); return [a.left + 5, a.top + a.height / 2]; }); await page.mouse.click(...p); } await page.waitForTimeout(80); const shut = await page.$('#bpBody .eyPop');
info(JSON.stringify({ none, free, pop, dbl, both, cleared }));
ok(free.join() === 'dbl:Nobody,mrk:Nobody' && pop.t === 'DOUBLE TEAM' && pop.men === 9 && pop.tap === 8 && pop.in && !pop.out && pop.none, 'watched: the label opens their shape, nine men on it and the eight outfield ones to tap');
ok(/^dbl:(?!Nobody).+ on,mrk:Nobody$/.test(dbl.join()) && /^dbl:.+ on,mrk:.+ on$/.test(both.join()) && /^dbl:.+ on,mrk:Nobody$/.test(cleared.join()) && !shut, 'one picked for each, NOBODY takes it back, a tap outside shuts it');

// --- into the match -----------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, N=d.sc.nx; N.tgt=${JSON.stringify(ids.weak)}; N.wat=${JSON.stringify(ids.dan)}; N.dbl=${ids.dan[0]}; N.mrk=${ids.dan[1]}; hideBldg(); mgPlay(d); return 1; })()`); await page.waitForTimeout(300);
await page.evaluate(() => { for(const b of document.querySelectorAll('.show button, .on button')) if(/PLAY ANYWAY/i.test(b.textContent)){ b.click(); break; } }); await page.waitForTimeout(300);
let r = await M(`(()=>{ const id=i=>SQUAD.R[i].lookKey, o={tgt:[...EYE.tgt].map(id),wat:[...EYE.wat].map(id),dbl:id(EYE.dbl),mrk:id(EYE.mrk)}; const ic=a=>{ EYE.atk=a; return players.filter(p=>p.team==='R').map(p=>[id(p.squadIdx),eyeOf(p).join('+')]).filter(x=>x[1]); }; o.atk=ic(true); o.def=ic(false); o.you=players.filter(p=>p.team==='G').flatMap(eyeOf).length; EYE.atk=true; return o; })()`);
info(JSON.stringify(r)); const of = (L, i) => (L.find(x => x[0] === i) || [])[1];
ok(r.tgt.sort().join() === ids.weak.slice().sort().join() && r.wat.sort().join() === ids.dan.slice().sort().join() && r.dbl === ids.dan[0] && r.mrk === ids.dan[1], 'what you picked goes into the match');
ok(r.atk.length === ids.weak.length && r.atk.every(x => x[1] === 'tgt') && of(r.def, ids.dan[0]) === 'dbl' && of(r.def, ids.dan[1]) === 'mrk' && ids.dan.slice(2).every(i => of(r.def, i) === 'wat') && r.def.length === ids.dan.length && !r.you, 'over their heads: a target while you have the ball; while they have it, two men, a magnet or a warning');

// --- what your men do (the same game left to run, with and without) ------------------------------------------------------------------------------
await page.evaluate(() => { const M = window.__KM; window.__nodraw = true; let q = null; window.requestAnimationFrame = cb => { q = cb; return 1; }; window.__run = async (secs, mode) => { await new Promise(r => setTimeout(r, 60)); let t = (window.__t = window.__t || performance.now() + 1e5); const o = { on: 0, n: 0, off: 0, far: 0, d: 0, tags: {} };
  const I = M(`(()=>{ const A=players.filter(p=>p.team==='R'&&!p.isGK), a=A.filter(p=>p.role==='ATT')[0].squadIdx, b=A.filter(p=>p.role==='MID')[0].squadIdx; EYE.dbl=${mode}?a:null; EYE.mrk=${mode}?b:null; EYE.t=-1; window.__I=[a,b]; return 1; })()`);
  window.__S = window.__S || M(`()=>{ const c=heldBy(); if(!c||c.team!=='R'||gkHold||restartInfo||scoredT>0) return null; const at=i=>players.find(p=>p.team==='R'&&p.squadIdx===i), a=at(__I[0]), b=at(__I[1]), G=players.filter(p=>p.team==='G'&&!p.isGK&&p!==controlled), D=o=>G.map(q=>dist(q,o)/MK).sort((x,y)=>x-y); return [c===a?D(a).filter(x=>x<5).length:null, b&&c!==b?D(b)[0]:null, G.map(p=>p.dbgTag).filter(x=>x==='DOUBLE'||x==='MARK-MAN')]; }`);
  let T = 0; for(let i = 0; i < secs * 60; i++){ const f = q; q = null; if(f) f(t += 16.67); if(i % 600 === 599) await new Promise(r => setTimeout(r, 0)); const s = window.__S(); if(!s){ T = 0; continue; } T = s[0] == null ? 0 : T + 1; if(T > 45){ o.on++; o.n += s[0]; } if(s[1] != null){ o.off++; o.d += s[1]; if(s[1] > 5) o.far++; } for(const k of s[2]) o.tags[k] = (o.tags[k] || 0) + 1; }
  window.__t = t; return { on: o.on, near: +(o.n / Math.max(1, o.on)).toFixed(2), d: +(o.d / Math.max(1, o.off)).toFixed(2), far: Math.round(100 * o.far / Math.max(1, o.off)), tags: o.tags }; }; });
const run = (s, m) => page.evaluate(([s, m]) => window.__run(s, m), [s, m]), A = await run(150, false), B = await run(150, true); info('left to run: nobody picked ' + JSON.stringify(A) + '; picked ' + JSON.stringify(B));
ok(!Object.keys(A.tags).length && B.tags.DOUBLE > 60 && B.tags['MARK-MAN'] > 300, 'nobody picked: nobody does anything different; picked: a second man goes to one, somebody is always on the other');
ok(B.far < 40 && B.far < A.far * 0.7, 'the man you always mark: your nearest man ' + B.d + ' m off him (' + A.d + ' left to the shape), more than 5 m off ' + B.far + '% of the time (' + A.far + '%)');

// --- in the match's own Gameplan, and taken off ------------------------------------------------------------------------------------------
await page.evaluate(() => { window.__nodraw = false; });
await M(`(()=>{ EYE.dbl=players.find(p=>p.team==='R'&&p.role==='ATT').squadIdx; EYE.mrk=null; openMatchTac(false,'tac'); MT.view='tac'; MT.phase='def'; renderMatchTac(); return 1; })()`); await page.waitForTimeout(120);
const live = await rows(); await page.click('#mtacBody [data-eyk="mrk"]'); await page.waitForTimeout(120); const lp = await page.$$eval('#mtacBody .eyPop .opMan', x => x.length);
await page.click('#mtacBody .eyPop .opMan[data-eyp] >> nth=5'); await page.waitForTimeout(100); const live2 = await rows(), two = await M(`JSON.stringify([EYE.dbl!=null,EYE.mrk!=null])`);
await page.click('#mtViews [data-v="them"]'); await page.waitForTimeout(120); const n0 = await M(`EYE.wat.size+','+EYE.tgt.size`); await page.click('#mtacBody .opP .opTg[data-eyt] >> nth=0'); await page.waitForTimeout(80); const n1 = await M(`EYE.wat.size+','+EYE.tgt.size`);
info(JSON.stringify({ live, lp, live2, two, n0, n1 }));
ok(live.length === 2 && / on$/.test(live[0]) && lp === 9 && / on$/.test(live2[1]) && two === '[true,true]' && n0 !== n1, 'and while you play: both on its TACTICS, picked off them as they stand, the targets and warnings on its SCOUTING');
r = await M(`(()=>{ const on=()=>LINEUP.R.atk, inn=()=>SQUAD.R.findIndex((e,i)=>e&&e.role!=='GK'&&!on().includes(i)&&!SUBS.R.off.includes(i)), a=EYE.dbl, b=EYE.mrk, o=[]; if(a===b) EYE.mrk=null; const other=on().find(i=>i!==a&&i!==b&&!EYE.tgt.has(i)); matchSub('R',other,inn()); o.push(EYE.dbl===a); const nm=SQUAD.R[a], x=inn(); matchSub('R',a,x); o.push(EYE.dbl,EYE.wat.has(a),EYE.tgt.has(a)); aiSubSay([{eo:nm,ei:SQUAD.R[x]}]); o.push(document.getElementById('qsMsg').innerText.replace(/\\s+/g,' ')); EYE.gone=null; return o; })()`);
info(JSON.stringify(r));
ok(r[0] === true && r[1] === null && !r[2] && !r[3] && /DOUBLE TEAM/.test(r[4]) && /NOBODY/.test(r[4]), 'somebody else taken off changes nothing; the man himself, and it is nobody again, and the message says so');

// --- an exhibition -------------------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ mtResume(); careerFix=null; return 1; })()`);
r = await M(`(()=>{ eyeReset(); const E=eyeGet(true,null); eyeSet(true,null,'dbl',LINEUP.R.atk[3]); const F=eyeGet(true,null); eyeSet(true,null,'dbl',LINEUP.R.atk[3]); return [!!E,F.dbl===LINEUP.R.atk[3],eyeGet(true,null).dbl]; })()`);
ok(r.join() === 'true,true,', 'an exhibition: free to, with nobody to send');

process.exitCode = rep.finish();
await browser.close();
