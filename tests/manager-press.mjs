// FOOTBALL CLASSIC, THE PRESS CONFERENCE (v293): three questions after a game -- the result, one of your men, then the
// season or the week ahead -- four answers each. Every situation has its own questions, most of them asked more than one
// way, and none the same way twice running. The result: a derby won, drawn or lost; the playoffs (the final won, the
// semi-final won, out); a cup tie won or lost on penalties, won or lost; a giant-killing and a shock defeat; a big win and
// a heavy defeat; a win with a clean sheet, a win, a goalless draw, a draw, a defeat. One of yours: a man hurt, a
// hat-trick, the keeper's clean sheet, the man of the match, a youngster, one who wants out, one not playing, the captain, else the best man on the day.
// Then: a winning run, a losing run, a run unbeaten, top of the league, the top two, the playoff places, the drop zone,
// the derby next, the window open, the next game. Every word filled in, every answer short enough to sit on one line, an
// answer about a man moving his mood; and on the screen, QUESTION 1 OF 3 and four answers. On a copy of the game that
// lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-press-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Press Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } }); await page.waitForTimeout(400);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgMarketOpen(d); for(let i=0;i<3;i++) mgForward(d); d.pile=null; mgSave(d); renderHub(); return 1; })()`);

// --- THE BANK: four answers to every question, after a win and after a game not won; every word filled in --------------
let r = await K(`(()=>{ const V={opp:'Opp FC', club:'Press Town', s:'2–1', you:2, them:1, cup:'Coco Cup', name:'A. Player', age:19, n:4, next:'Next FC', stage:'final', did:'was outstanding'}, bad=[], long=[], dash=[];
  let qs=0, ans=0, keys=0, ways=0;
  for(const k in PRESS_BANK){ keys++; const B=PRESS_BANK[k]; if(B.length>1) ways++;
    for(const won of [true,false]){ d0=CAREER.data; const L=d0.pressLast; d0.pressLast={}; const seen=new Set();
      for(let i=0;i<40&&seen.size<B.length;i++){ const x=pressAsk(d0,k,Object.assign({},V,{won}),{id:-1}); seen.add(x.q);
        if(x.a.length!==4) bad.push(k+': '+x.a.length+' answers');
        for(const t of [x.q,...x.a.map(a=>a.t)]){ if(/[{}]/.test(t)) bad.push(k+': '+t); if(/\\u2014/.test(t)) dash.push(t); }
        for(const a of x.a) if(a.t.length>52) long.push(a.t); if(x.q.length>90) long.push(x.q); }
      d0.pressLast=L; }
    qs+=B.length; ans+=B.reduce((s,x)=>s+x.a.length,0); }
  return { keys, ways, qs, ans, bad:[...new Set(bad)].slice(0,5), long:[...new Set(long)], dash }; })()`.replace('d0=CAREER.data;', 'const d0=CAREER.data;'));
info('the bank: ' + JSON.stringify(r));
ok(r.bad.length === 0 && r.dash.length === 0 && r.keys >= 35 && r.qs >= 60, 'every question has four answers, after a win and after a game not won, every word filled in: ' + r.qs + ' questions in ' + r.keys + ' situations (v292: 14 questions, 3 answers each), ' + r.ways + ' of them asked more than one way' + (r.bad.length ? ' -- ' + r.bad.join(' | ') : ''));
ok(r.long.length === 0, 'and short enough for one line: answers 52 characters at most, questions 90' + (r.long.length ? ' -- ' + r.long.join(' | ') : ''));

// --- WHAT THEY ASK: a game set up each way, the conference made from it -----------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), xi=[lu.gk,...lu.atk].map(i=>R[i]), out=R.filter(p=>!xi.includes(p)), gk=R[lu.gk], mine=mgStrength(d,d.clubId);
  const opp=d.div[d.tier].find(id=>id!==d.clubId&&id!==d.rival), cupK=Object.keys(CUP)[0], keep={tier:d.tier, rival:d.rival, md:d.md, cap:d.cap, ages:xi.map(p=>p.age)};
  const reset=()=>{ for(const p of R){ p.wantsOut=false; p.mor=6.5; } d.streak=0; d.lstreak=0; d.unb=0; d.cap=null; d.pressLastT=null; d.tier=keep.tier; d.rival=keep.rival; d.md=keep.md; xi.forEach((p,i)=>p.age=keep.ages[i]); };
  const mk=o=>{ const m=Object.assign({opp:o.derby?d.rival:opp, home:true, you:2, them:1, win:true, draw:false, scorers:[], competition:'league', oppOvr:Math.round(mine)}, o.m||{}); m.derby=!!o.derby;
    return {mine:m, g:Object.assign({kind:'league', label:'Matchday 6'}, o.g||{}), rat:o.rat||[{name:xi[6].name,r:6.9}], inj:o.inj||[], posAfter:o.pos||8}; };
  const run=(o,pre)=>{ reset(); if(pre) pre(); const P=pressMake(d,mk(o)); return P.qs.map(q=>q.key); };
  const L=(y,t,x={})=>Object.assign({m:{you:y,them:t,win:y>t,draw:y===t}},x);
  const res={
    derbyWin:run(Object.assign(L(2,1),{derby:true})), derbyDraw:run(Object.assign(L(1,1),{derby:true})), derbyLoss:run(Object.assign(L(0,1),{derby:true})),
    poFinalWin:run({g:{kind:'playoff',label:'Playoff final'}, m:{you:1,them:0,win:true,through:true,competition:'playoff final'}}),
    poSemiWin:run({g:{kind:'playoff',label:'Playoff semi-final'}, m:{you:2,them:2,win:true,draw:true,pens:true,through:true,competition:'playoff semi-final'}}),
    poOut:run({g:{kind:'playoff',label:'Playoff semi-final'}, m:{you:0,them:1,win:false,through:false,competition:'playoff semi-final'}}),
    cupPensWin:run({g:{kind:'cup',label:'Cup'}, m:{you:1,them:1,win:true,draw:true,pens:true,through:true,cup:cupK,competition:'cup'}}),
    cupPensOut:run({g:{kind:'cup',label:'Cup'}, m:{you:1,them:1,win:false,draw:true,pens:true,through:false,cup:cupK,competition:'cup'}}),
    cupThrough:run({g:{kind:'cup',label:'Cup'}, m:{you:2,them:0,win:true,through:true,cup:cupK,competition:'cup'}}),
    cupOut:run({g:{kind:'cup',label:'Cup'}, m:{you:0,them:2,win:false,through:false,cup:cupK,competition:'cup'}}),
    upsetWin:run(L(1,0,{m:{you:1,them:0,win:true,draw:false,oppOvr:Math.round(mine)+9}})), upsetLoss:run(L(0,1,{m:{you:0,them:1,win:false,draw:false,oppOvr:Math.round(mine)-9}})),
    bigWin:run(L(4,0)), heavyLoss:run(L(0,4)), winNil:run(L(1,0)), win:run(L(2,1)), draw0:run(L(0,0)), draw:run(L(1,1)), loss:run(L(1,2)),
    hurt:run(Object.assign(L(2,1),{inj:[{name:xi[2].name}]})), hattrick:run(L(3,1,{m:{you:3,them:1,win:true,draw:false,scorers:[xi[5].name,xi[5].name,xi[5].name]}})),
    keeper:run(L(1,0,{rat:[{name:gk.name,r:7.6}]})), star:run(L(2,1,{m:{you:2,them:1,win:true,draw:false,scorers:[xi[4].name,xi[4].name]}})),
    starRated:run(L(2,1,{rat:[{name:xi[3].name,r:8.1}]})), young:run(L(2,1,{rat:[{name:xi[3].name,r:7.2}]}),()=>{ xi[3].age=18; }),
    wantsOut:run(L(2,1),()=>{ out[0].wantsOut=true; }), sad:run(L(2,1),()=>{ out[1].mor=3; }), captain:run(L(2,1),()=>{ d.cap=xi[1].id; }), mom:run(L(2,1)),
    winRun:run(L(2,1),()=>{ d.streak=4; }), lossRun:run(L(0,1),()=>{ d.lstreak=3; }), unbeaten:run(L(1,1),()=>{ d.unb=6; }),
    top:run(Object.assign(L(2,1),{pos:1}),()=>{ d.md=8; }), promo:run(Object.assign(L(2,1),{pos:2}),()=>{ d.md=8; }), playoffs:run(Object.assign(L(2,1),{pos:5}),()=>{ d.md=8; }),
    drop:run(Object.assign(L(0,1),{pos:MG_CLUBS}),()=>{ d.md=8; d.tier=2; }), nextDerby:run(L(2,1),()=>{ d.rival=mgNextGame(d).opp; }), weekAhead:run(L(2,1),()=>{ const nx=mgNextGame(d).opp; if(d.rival===nx) d.rival=d.lg[d.tier].ids.find(id=>id!==nx&&id!==d.clubId); }) };   // (the club's own rival can be next up by chance: then it's a derby)
  const nx=mgNextGame(d), big=mgStrength(d,nx.opp)-mine>=PRESS_UPSET, win=mgWindowOpen(d);
  reset(); return { res, big, win }; })()`);
info('the keys asked, by scene: ' + JSON.stringify(r.res));
const R = r.res, first = ['derbyWin', 'derbyDraw', 'derbyLoss', 'poFinalWin', 'poSemiWin', 'poOut', 'cupPensWin', 'cupPensOut', 'cupThrough', 'cupOut', 'upsetWin', 'upsetLoss', 'bigWin', 'heavyLoss', 'winNil', 'win', 'draw0', 'draw', 'loss'];
const wrong1 = first.filter(k => R[k][0] !== k);
ok(wrong1.length === 0, 'the result asked about: each of the ' + first.length + ' kinds of game its own (' + first.join(', ') + ')' + (wrong1.length ? ' -- wrong: ' + wrong1.map(k => k + ' got ' + R[k][0]).join(', ') : ''));
const second = { hurt: 'hurt', hattrick: 'hattrick', keeper: 'keeper', star: 'star', starRated: 'star', young: 'young', wantsOut: 'wantsOut', sad: 'sad', captain: 'captain', mom: 'mom' };
const wrong2 = Object.keys(second).filter(k => R[k][1] !== second[k]);
ok(wrong2.length === 0, 'then one of yours: a man hurt, a hat-trick, the keeper\'s clean sheet, two goals, the best rating, a youngster, one who wants out, one not playing, the captain, and otherwise the best man on the day' + (wrong2.length ? ' -- wrong: ' + wrong2.map(k => k + ' got ' + R[k][1]).join(', ') : ''));
const third = { winRun: 'winRun', lossRun: 'lossRun', unbeaten: 'unbeaten', top: 'top', promo: 'promo', playoffs: 'playoffs', drop: 'drop', nextDerby: 'nextDerby', weekAhead: r.big ? 'nextBig' : r.win ? 'window' : 'next' };
const wrong3 = Object.keys(third).filter(k => R[k][R[k].length - 1] !== third[k]);
ok(wrong3.length === 0 && R.win.length === 3, 'and then the season or the week ahead: a winning run, a losing run, unbeaten, top, the top two, the playoff places, the drop zone, the derby next, and otherwise ' + third.weekAhead + ' -- three questions after an ordinary win (' + R.win.join(', ') + ')' + (wrong3.length ? ' -- wrong: ' + wrong3.map(k => k + ' got ' + R[k][R[k].length - 1]).join(', ') : ''));

// --- NEVER THE SAME WAY TWICE RUNNING; THE THIRD QUESTION TURNS OVER --------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, opp=d.div[d.tier].find(id=>id!==d.clubId&&id!==d.rival); d.streak=4; d.unb=4; d.pressLastT=null;
  const mk=()=>({mine:{opp, home:true, you:2, them:1, win:true, draw:false, scorers:[], competition:'league', oppOvr:Math.round(mgStrength(d,d.clubId))}, g:{kind:'league',label:'Matchday 6'}, rat:[], inj:[], posAfter:8});
  const P=[]; for(let i=0;i<6;i++){ const x=pressMake(d,mk()); P.push({q:x.qs[0].q, t:x.qs[x.qs.length-1].key}); }
  d.streak=0; d.unb=0; return P; })()`);
const rep1 = r.filter((x, i) => i && x.q === r[i - 1].q).length, turn = r.filter((x, i) => i && x.t === r[i - 1].t).length;
ok(rep1 === 0 && turn === 0, 'six wins in a row asked about: never the same way twice running (' + [...new Set(r.map(x => x.q))].length + ' ways), and the last question on the run, then the week ahead, then the run (' + r.map(x => x.t).join(', ') + ')');

// --- AN ANSWER ABOUT A MAN: his mood --------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster, lu=ensureLineup(d), p=R[lu.atk[2]], opp=d.div[d.tier].find(id=>id!==d.clubId&&id!==d.rival); p.mor=6;
  d.press=pressMake(d,{mine:{opp, home:true, you:2, them:1, win:true, draw:false, scorers:[], competition:'league', oppOvr:60}, g:{kind:'league',label:'Matchday 6'}, rat:[], inj:[{name:p.name}], posAfter:8});
  d.press.i=1; const q=d.press.qs[1], ai=q.a.findIndex(a=>a.fx.mor&&a.fx.mor[1]>0), was=p.mor; const said=pressAnswer(d,ai);
  return { name:p.name, a:q.a[ai].t, was, now:p.mor, id:q.a[ai].fx.mor[0]===p.id, said }; })()`);
ok(r.id && r.now > r.was, 'asked about ' + r.name + '\'s injury, "' + r.a + '": his mood ' + r.was + ' -> ' + r.now + ' (' + r.said.join(' ') + ')');

// --- ON THE SCREEN ----------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.press=null; d.pile=null; d.pressLastT=null; mgSim(d); return 1; })()`); await page.waitForTimeout(200);
for(let i = 0; i < 6; i++){ if(await page.evaluate(() => document.getElementById('pressModal').classList.contains('on'))) break;
  await page.evaluate(() => { for(const id of ['matchReport','storyModal','moneyModal']){ const el = document.getElementById(id); if(el) el.querySelectorAll('button').forEach(bt => { if(/NEXT|CONTINUE|DONE|OK|CLOSE|▶/.test(bt.textContent) && bt.offsetParent) bt.click(); }); } }); await page.waitForTimeout(200); }
r = await page.evaluate(() => { const m = document.getElementById('pressModal'), c = m.querySelector('.prCard'); const v = document.documentElement, q = m.querySelector('.prBub.q'), b = [...m.querySelectorAll('.prBtn')].map(x => x.getBoundingClientRect()), cv = m.querySelector('canvas.prScene');
  return { on: m.classList.contains('on'), ask: q ? q.textContent : '', pips: m.querySelectorAll('.prPips i').length, n: m.querySelectorAll('[data-pr="ans"]').length, skip: !!m.querySelector('[data-pr="skip"]'),
    full: c.clientWidth >= v.clientWidth - 1 && c.clientHeight >= v.clientHeight - 1, scene: !!cv && cv.getBoundingClientRect().width >= v.clientWidth - 1 && cv.width < v.clientWidth / 2,
    fits: b.every(r => r.left >= 0 && r.top >= 0 && r.right <= v.clientWidth && r.bottom <= v.clientHeight) && [...m.querySelectorAll('.prAns .prBtn')].every(x => x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1) }; });
r.q0 = await K(`(()=>{ const d=CAREER.data; return d.press?d.press.qs[0].q:''; })()`); r.qs = await K(`(()=>{ const d=CAREER.data; return d.press?d.press.qs.length:0; })()`);
ok(r.on && r.n === 4 && r.skip && r.full && r.scene && r.fits && r.pips === r.qs && r.qs >= 2 && r.ask.includes(r.q0), 'v406: after a game the press room is the whole screen, drawn in big dots, a reporter\'s bubble asking "' + r.q0 + '", ' + r.pips + ' dots for ' + r.qs + ' questions, four answers and SKIP, nothing off the screen or cut' + (r.on && r.fits && r.full ? '' : ' -- ' + JSON.stringify(r)));
// (v406) an answer: your bubble, what came of it as chips that say why on a hold, NEXT, and then the next question
await page.evaluate(() => document.querySelector('#pressModal [data-pr="ans"]').click()); await page.waitForTimeout(150);
r = await page.evaluate(() => { const m = document.getElementById('pressModal'); return { you: (m.querySelector('.prBub.you') || {}).textContent, fx: m.querySelectorAll('.prFx').length, no: !!m.querySelector('.prFx.no'), next: !!m.querySelector('[data-pr="next"]'), ans: m.querySelectorAll('[data-pr="ans"]').length, skip: !!m.querySelector('[data-pr="skip"]') }; });
Object.assign(r, await K(`(()=>{ const L=CAREER.data.press.last; return { a:L.a, k:(L.fx||[]).length, said:L.said.length }; })()`));
ok(r.you && r.you.includes(r.a) && r.next && !r.ans && !r.skip && (r.k ? r.fx === r.k && r.said === r.k : r.no), 'v406: answered, "' + r.a + '" over you, ' + (r.k ? r.k + ' thing' + (r.k > 1 ? 's' : '') + ' it changed, each a chip' : 'and nobody minded') + ', and NEXT');
await page.evaluate(() => document.querySelector('#pressModal [data-pr="next"]').click()); await page.waitForTimeout(150);
r = await page.evaluate(() => { const m = document.getElementById('pressModal'); return { on: m.classList.contains('on'), ask: (m.querySelector('.prBub.q') || {}).textContent, did: m.querySelectorAll('.prPips .did').length, n: m.querySelectorAll('[data-pr="ans"]').length }; }); r.q1 = await K(`CAREER.data.press?CAREER.data.press.qs[1].q:''`);
ok(r.on && r.did === 1 && r.n === 4 && r.q1 && r.ask.includes(r.q1), 'v406: NEXT, and the second question is asked ("' + r.q1 + '"), the first dot done');

process.exitCode = rep.finish();
await browser.close();
