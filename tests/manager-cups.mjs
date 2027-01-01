// FOOTBALL CLASSIC, THE CUPS' DRAWS AND THE TIES OVER TWO GAMES (v376): from a cup's last sixteen (the Champions Cup's
// quarter-finals) who can meet who is settled to the final -- each round's ties are the last one's winners two by two, in
// order. The Continental Champions Cup's quarter-finals and semi-finals over two games, weeks 16 and 18, 21 and 23, a
// group's winner at home in the second: the goals of both together, level the side with more away from home, level there
// too penalties. A round's money once, when the tie's done. A save from before: its rounds put in the bracket's order,
// a quarter-final or semi-final not yet played made two games, one that is due by its old Wednesday played as it was drawn.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-cups-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
// (in the Premier Division and all three cups; a side that wins what it's told to: SC a game's score by what it is, yours first)
await K(`(()=>{ const d=CAREER.data, id=d.clubId, o=d.div[4][5]; d.story={vet:2,kid:2,phone:2}; for(const t of [1,4]) d.div[t]=d.div[t].map(x=>x===id?o:x===o?id:x); d.world.clubs[id].tier=4; d.world.clubs[o].tier=1; d.tier=4; d.lv.market=1;
  d.phase='league'; d.md=0; d.mw=-1; d.wday='mon'; mgNewFixtures(d); d.clQual=[id].concat(d.div[4].filter(x=>x!==id).slice(0,3)); mgCupsStart(d); window.S0=JSON.stringify(d);
  window.SC=g=>[3,1];
  window.step=()=>{ const d=CAREER.data; if(d.phase==='winter'||d.wday==='mon'){ mgForward(d); d.pile=null; return null; } for(const p of d.roster){ delete p.inj; p.cond=1; } const g=mgNextGame(d); if(!g){ mgForward(d); return null; }
    const wk=d.md+1, b=d.budget, s=g.kind==='cup'?SC(g):null, rep=mgPlayGame(d,s,s?Array(s[0]).fill({team:'G'}).concat(Array(s[1]).fill({team:'R'})).map((x,i)=>({...x,half:1,time:10+i})):null); d.press=null; d.pile=null; return {g,wk,m:rep.mine,rep}; };
  // the bracket holds: every round drawn after its first is the one before's winners, two by two in order
  window.holds=(d,k)=>{ const L=k==='cl'?d.cup.cl.ko:d.cup[k].r, b=k==='cl'?0:cupBk[k]; for(let r=b+1;r<L.length;r++) for(let i=0;i<L[r].ties.length;i++){ const t=L[r].ties[i], w=[2*i,2*i+1].map(j=>{ const m=L[r-1].ties[j]; return m[m[4]]; }); if(!w.every(x=>t.slice(0,2).includes(x))) return k+' round '+r+' tie '+i; } return ''; };
  return 1; })()`);

// --- A TIE'S ARITHMETIC ------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const T=(f,m)=>tieOf(['A','B',m[0],m[1],m[2]],f&&['B','A',f[0],f[1]]);   /* (f: at B's ground, B's goals first; m: at A's) */
  return { one:T(null,[2,1,0]), agg:T([1,2],[0,0,0]), away:T([1,1],[0,0,0]), away2:T([2,1],[1,0,0]), awayB:T([0,1],[1,2,1]), pens:T([1,0],[1,0,1]), pens2:T([1,2],[1,2,0]), half:T([1,2],[null,null,null]) }; })()`);
info('ties: ' + JSON.stringify(r));
ok(r.one.t.join() === '2,1' && r.one.how === '' && r.agg.t.join() === '2,1' && r.agg.how === '', 'one game: its score; two: the goals of both together (won 2–1 away, 0–0 at home: through 2–1)');
ok(r.away.how === 'away' && r.away.t.join() === '1,1' && r.away.aw.join() === '1,0' && r.away2.t.join() === '2,2' && r.away2.how === 'away' && r.awayB.t.join() === '2,2' && r.awayB.aw.join() === '1,2',
  'level over both: the side with more goals away from home (1–1 there, 0–0 here; lost 2–1, won 1–0; won 1–0 there, lost 2–1 here: theirs)');
ok(r.pens.how === 'pens' && r.pens.t.join() === '1,1' && r.pens2.how === 'pens' && r.pens2.aw.join() === '2,2' && r.half.w === null && r.half.how === '' && r.half.t.join() === '2,1', 'level there too: penalties; after the first game nothing\'s settled');

// --- A SEASON, WON ALL THE WAY -----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ window.LOG=[]; SC=g=>g.leg===1?(g.home?[1,1]:[1,2]):g.leg===2?(g.r===6?(g.home?[1,0]:[2,2]):(g.home?[2,0]:[1,0])):[3,1];
  for(let n=0;n<200&&CAREER.data.phase!=='review'&&CAREER.data.phase!=='playoffs';n++){ const x=step(); if(!x) continue; if(x.g.kind!=='cup') continue; const L=CAREER.data.ledger[0];
    LOG.push({k:x.g.key,r:x.g.r,leg:x.g.leg||0,home:x.g.home,wk:x.wk,lab:x.g.label,sh:x.g.short,you:x.m.you,them:x.m.them,through:x.m.through,pens:!!x.m.pens,away:!!x.m.away,agg:x.m.agg||null,prize:x.m.prize||0,word:mgResultWord(x.m)}); }
  const d=CAREER.data; return { log:LOG, holds:['coco','fashion','cl'].map(k=>holds(d,k)).join(''), win:['coco','fashion','cl'].map(k=>d.cup[k].win===d.clubId), runs:['coco','fashion','cl'].map(k=>mgCupRun(d,k)),
    l1:d.cup.cl.ko.map(R=>!!R.l1), rev:d.cup.cl.ko.slice(0,2).every(R=>R.l1.every((f,i)=>f[0]===R.ties[i][1]&&f[1]===R.ties[i][0]&&f[2]!=null)),
    grp:(()=>{ const T=d.cup.cl.gr.map(g=>mgTableOf(g.ids,g.fx).map(x=>x.id)), q=d.cup.cl.ko[0].ties; return { host:q.every(t=>T.some(g=>g[0]===t[0])&&T.some(g=>g[1]===t[1])), apart:T.every(g=>{ const at=[g[0],g[1]].map(id=>q.findIndex(t=>t.includes(id))>>1); return at[0]!==at[1]; }) }; })(),
    news:d.news.map(x=>x.t).filter(t=>/quarter-final|semi-final|over the two games|away goals/.test(t)) }; })()`);
for(const x of r.log) info(x.lab + ' (week ' + x.wk + ', ' + (x.home ? 'home' : 'away') + '): ' + x.you + '–' + x.them + (x.agg ? ', ' + x.agg.join('–') + ' in all' : '') + ' ' + x.word + (x.prize ? ' $' + x.prize : ''));
const cl = r.log.filter(x => x.k === 'cl'), ko = cl.filter(x => x.r >= 6);
ok(ko.map(x => x.r + '.' + x.leg + '@' + x.wk).join(' ') === '6.1@16 6.2@18 7.1@21 7.2@23 8.0@26' && ko.length === 5, 'the Champions Cup\'s quarter-final over two games, weeks 16 and 18, the semi-final weeks 21 and 23, the final one game, week 26 (' + ko.map(x => x.sh).join(', ') + ')');
ok(ko[0].home !== ko[1].home && ko[2].home !== ko[3].home && r.rev && r.l1.join() === 'true,true,false' && r.grp.host && r.grp.apart, 'one at each ground, the first the other way about; a group\'s winners at home in the second, and two from one group on opposite sides of the bracket, not to meet before the final');
ok(ko.filter(x => x.leg === 1).every(x => x.through === null && !x.prize) && ko.filter(x => x.leg !== 1).map(x => x.prize).join() === '8000000,10000000,15000000', 'the first game settles nothing and pays nothing; the round\'s money once, when it\'s done ($8M, $10M, $15M)');
ok(ko[1].through === true && ko[1].agg && (ko[1].agg[0] > ko[1].agg[1] || ko[1].away || ko[1].pens) && ko[3].through === true, 'through on the two together: ' + ko[1].word + ' (' + ko[1].agg.join('–') + '), ' + ko[3].word + ' (' + ko[3].agg.join('–') + ')');
ok(r.holds === '' && r.win.every(Boolean) && r.runs.every(x => x === 'WINNERS'), 'all three won, and every cup\'s bracket kept from its first round to the final: each round\'s ties the winners of the last, two by two' + (r.holds ? ' -- ' + r.holds : ''));

// --- OUT, ON AWAY GOALS AND ON PENALTIES; the words for it everywhere ---------------------------------------------------------------------------
const lose = async (sc, want) => K(`(()=>{ CAREER.data=JSON.parse(S0); const out=[]; SC=${sc}; for(let n=0;n<160&&CAREER.data.phase!=='review'&&CAREER.data.phase!=='playoffs';n++){ const x=step(); if(!x||x.g.key!=='cl'||x.g.r!==6) continue; const d=CAREER.data;
    out.push({leg:x.g.leg,home:x.g.home,you:x.m.you,them:x.m.them,through:x.m.through,pens:!!x.m.pens,away:!!x.m.away,agg:x.m.agg||null,word:mgResultWord(x.m),news:d.news[0].t,next:d.cup.cl.ko.length,run:mgCupRun(d,'cl')});
    if(x.g.leg===2){ brOpen('fx',false); out.push([...document.querySelectorAll('#brPane .lgF.cup')].map(e=>e.innerText.replace(/\\s+/g,' ')).filter(t=>/Champions Cup · quarter/.test(t)).reverse()); brClose(true); break; } } return out; })()`);
// (away goals: level 2–2 in all, one side with two of them away. You home first: 1–1, then 1–1 can't be; so 1–2 at one ground and 1–0 at the other)
let q = await lose('g=>g.r<6?[3,1]:g.r>6||g.key!=="cl"?[3,1]:g.home?[1,1]:[0,0]');
info('level, more goals away: ' + JSON.stringify(q));
ok(q[1].away && !q[1].pens && q[1].through === false && q[1].agg.join() === '1,1' && q[1].word === 'OUT ON AWAY GOALS' && /out on away goals/.test(q[1].news), '1–1 at home and 0–0 away: out on away goals ("' + q[1].news + '")');
info('its rows in the fixtures: ' + JSON.stringify(q[2]));
ok(q[2].length === 2 && /Champions Cup · quarter-final.*, leg 1 0–0$/.test(q[2][0]) && /Champions Cup · quarter-final.*, leg 2 1–1 1–1 away goals$/.test(q[2][1]), 'both games in the fixtures: ' + q[2].join(' | '));
q = await lose('g=>g.r<6?[3,1]:g.r>6||g.key!=="cl"?[3,1]:g.home?[1,1]:[2,2]');
ok(q[1].away && q[1].through === true && q[1].agg.join() === '3,3' && q[1].word === 'THROUGH ON AWAY GOALS', '1–1 at home and 2–2 away: through on away goals');
q = await lose('g=>g.r<6?[3,1]:g.r>6||g.key!=="cl"?[3,1]:[1,1]');
info('level everywhere: ' + JSON.stringify(q[1]));
ok(q[1].pens && !q[1].away && q[1].agg.join() === '2,2' && /^(THROUGH|OUT) ON PENALTIES$/.test(q[1].word), '1–1 twice: ' + q[1].word.toLowerCase());
q = await lose('g=>g.r<6?[3,1]:g.r>6||g.key!=="cl"?[3,1]:g.leg===1?[0,3]:[2,0]');
ok(q[0].word && q[0].through === null && q[1].through === false && q[1].you > q[1].them && q[1].agg.join() === '2,3' && /out 2–3 over the two games/.test(q[1].news), 'lost 3–0, then won 2–0: out all the same ("' + q[1].news + '")');

// --- A SAVE FROM BEFORE IT -----------------------------------------------------------------------------------------------------------------------
// (its rounds drawn afresh each time, so in any order, its quarter-finals in the groups' order and every tie one game; loaded at each week of the season, then played out)
const old = at => K(`(()=>{ CAREER.data=JSON.parse(S0); SC=g=>[3,1]; let n=0; while(CAREER.data.md<${at}&&n++<200) step(); const d=CAREER.data, C=d.cup;
  for(const k of ['coco','fashion']) for(const R of C[k].r) R.ties=mgShuffle(R.ties.slice()); const K0=C.cl.ko;
  K0.forEach((R,i)=>{ if(i<2){ const mid=R.l1&&R.l1[0][2]!=null&&R.ties[0][2]==null; if(mid&&i) for(const t of R.ties){ t[2]=1; t[3]=0; t[4]=0; } delete R.l1; if(i===1) R.ties=mgShuffle(R.ties.slice()); } });
  if(K0[0]){ const q=K0[0].ties; K0[0].ties=[q[0],q[2],q[1],q[3]]; if(K0.length>1) K0[0].ties=mgShuffle(K0[0].ties); }
  if(K0[0]&&K0[0].ties[0][2]!=null&&!K0[1]){ const w=K0[0].ties.map(m=>m[m[4]]); K0.push({ties:[[w[0],w[3],null,null,null],[w[2],w[1],null,null,null]]}); }   /* (its quarter-finals were on week 18's Wednesday, its semi-finals on week 21's) */
  if(K0[1]&&K0[1].ties[0][2]!=null&&!K0[2]) K0.push({ties:[K0[1].ties.map(m=>m[m[4]]).concat([null,null,null])]});   /* (and the final) */
  delete d.m376; mgMigrate(d); const h=['coco','fashion','cl'].map(k=>holds(d,k)).join(''), two=C.cl.ko.map(R=>R.l1?2:1).join(''), qf=C.cl.ko[0]&&C.cl.ko[0].ties[0][2]!=null; let g=0; const pay=[];
  while(CAREER.data.phase==='league'||CAREER.data.phase==='winter'){ if(g++>200) break; const x=step(); if(x&&x.g.key==='cl'&&x.g.r>=6) pay.push(x.g.r+'.'+(x.g.leg||0)+'@'+x.wk+':'+(x.m.prize||0)/1e6); }
  const e=CAREER.data; return { at:${at}, mw:d.mw, h, two, qf, h2:['coco','fashion','cl'].map(k=>holds(e,k)).join(''), win:['coco','fashion','cl'].map(k=>e.cup[k].win?1:0).join(''), pay:pay.join(' ') }; })()`);
const L = []; for(const at of [0, 3, 8, 13, 15, 16, 17, 19, 20, 21, 23, 25]) L.push(await old(at));
for(const x of L) info('loaded after matchday ' + x.at + ': ' + JSON.stringify(x));
ok(L.every(x => x.h === '' && x.h2 === ''), 'a save from before v376, loaded at any week: its rounds in the bracket\'s order, and the bracket kept to the end');
ok(L.every(x => x.win === '111'), 'every cup still has its winner');
ok(L.every(x => { const n = {}; for(const p of x.pay.split(' ').filter(Boolean)){ const [k, v] = p.split(':'); if(+v) n[k[0]] = (n[k[0]] || 0) + 1; } return Object.values(n).every(c => c === 1); }), 'no round paid twice');
ok(L.find(x => x.at === 13).pay.startsWith('6.1@16:0 6.2@18:8') && L.find(x => x.at === 15).pay.startsWith('6.1@16:0 6.2@18:8'), 'its quarter-finals not yet played: over two games');
ok(/^6\.0@18:8 7\.1@21/.test(L.find(x => x.at === 16).pay) || /^7\.1@21/.test(L.find(x => x.at === 17).pay), 'one whose first Wednesday had gone: played as it was drawn, one game, and the semi-finals over two');
ok(L.every(x => !x.pay || /8\.0@26:15/.test(x.pay)) && L.filter(x => x.pay).length >= 11, 'the final one game, in week 26, whenever it was loaded (after matchday 21 you were out, here)');

process.exitCode = rep.finish();
await browser.close();
