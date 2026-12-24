// FOOTBALL CLASSIC, THE TABLE AND THE BRACKETS AFTER A GAME (v376): once you're back at the club and done with the
// report, the money and the press, the round your game was in plays by itself, once, over the hub -- a league round's
// results come in, the points go up and the clubs move to their new places, each with how many it went; a cup or playoff
// night's goals go in and the winners go through. Then the papers. What it ends on is the finished picture, the same as
// opened by hand; SKIP goes to it, AGAIN plays it over, X or Escape closes it; no motion asked for and it doesn't move.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-nights-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true, nights: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 852, height: 393 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ window.__momOff=true; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; d.lv.market=1; mgStoryShow(d); for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); d.pile=null; d.press=null; pileHide(); mgForward(d); for(const m of document.querySelectorAll('#pileModal,#pressModal,#storyModal')) m.classList.remove('on'); renderHub(); return 1; })()`);

// what's up over the hub now; and what the pane shows: its rows from the top down (its club, points and how far it went), its results, whether anything on it still moves
const up = () => K(`(()=>{ const on=id=>{ const m=document.getElementById(id); return !!m&&m.classList.contains('on')&&getComputedStyle(m).display!=='none'; }; const r=document.getElementById('matchReport'); if(r&&getComputedStyle(r).display!=='none') return 'report';
  if(on('moneyModal')) return document.querySelector('#moneyModal .mnTitle').textContent.split(' ')[0].toLowerCase(); if(on('pressModal')) return 'press'; if(on('brPane')) return 'pane'; if(on('pileModal')) return 'papers'; if(on('fitModal')) return 'fit'; return ''; })()`);
const see = () => K(`(()=>{ const el=document.getElementById('brPane'), st=el.querySelector('.brStage'), R=st.getBoundingClientRect(), seen=e=>{ for(let x=e;x&&x!==st;x=x.parentElement) if(+getComputedStyle(x).opacity<.05) return false; return true; };
  const txt=e=>[...e.childNodes].map(n=>n.nodeType===3?n.data:n.nodeType===1&&seen(n)?txt(n):'').join('');
  const rows=[...st.querySelectorAll('.brTb .rw')].map(r=>({y:r.getBoundingClientRect().top,n:r.querySelector('.n').textContent,p:+txt(r.querySelector('.p')),m:txt(r.querySelector('.m')||r.querySelector('.p')),me:r.classList.contains('me')})).sort((a,b)=>a.y-b.y);
  return { on:el.classList.contains('on'), go:BRV.go, tab:BRV.tab, tabs:[...el.querySelectorAll('.brT')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' '), btns:[...el.querySelectorAll('.brB')].map(b=>b.dataset.br).join(), rows, moving:st.getAnimations({subtree:true}).filter(a=>a.playState==='running').length,
    res:[...st.querySelectorAll('.brRs')].map(r=>txt(r.querySelector('b'))), out:[...st.querySelectorAll('.brIn *')].filter(e=>{ if(e.closest('.brPp,.brFly,.brGl')||!e.getClientRects().length) return false; const r=e.getBoundingClientRect(); return r.width&&(r.left<R.left-6||r.right>R.right+6||r.top<R.top-6||r.bottom>R.bottom+6); }).length }; })()`);
// back at the club after a game: everything that comes up, in the order it does, each closed as you would
const back = async (stop) => { const seen = []; for(let i = 0; i < 60; i++){ const u = await up(); if(!u) break; if(seen[seen.length - 1] !== u) seen.push(u); if(u === stop) break;
    if(u === 'report') await K(`(()=>{ const b=[...document.querySelectorAll('#matchReport button')].filter(b=>b.offsetParent); (b.find(b=>/CLUB|HUB|CONTINUE/i.test(b.textContent))||b[b.length-1]).click(); return 1; })()`);
    else if(u === 'stadium' || u === 'fund') await K(`document.querySelector('#moneyModal [data-mn="go"]').click()`);
    else if(u === 'press') await K(`(document.querySelector('#pressModal [data-pr="skip"]')||document.querySelector('#pressModal [data-pr="next"]')).click()`);
    else if(u === 'pane') await K(`document.querySelector('#brPane [data-br="x"]').click()`); else break;
    await page.waitForTimeout(60); } return seen; };

// --- A SIMULATED LEAGUE GAME: the table by itself, moving ----------------------------------------------------------------------------------
const t = await K(`(()=>{ const d=CAREER.data; for(let i=0;i<40&&!(d.md===5&&d.wday==='sat');i++){ if(d.wday==='mon') mgForward(d); else { mgPlayGame(d,null,null); d.press=null; } } d.night=null; d.pile=null; MGUI.money=null; renderHub(); return [d.md,d.wday]; })()`);
info('on ' + t.join(' ') + ', up: ' + (await up() || 'nothing'));
await K(`document.querySelector('#chBottom [data-mg="sim"]').click()`); await page.waitForTimeout(80);
let order = await back('pane'), s = await see();
info('after simulating: ' + order.join(' > ') + '; ' + s.tabs + ' [' + s.btns + '] moving ' + s.moving);
ok(order[order.length - 1] === 'pane' && s.on && s.go && s.tab === 'lt' && s.btns === 'skip,x' && s.moving > 20, 'simulated, and back at the club: the league table opens by itself and plays (' + order.join(', ') + ')');
const was = await K(`(()=>{ const d=CAREER.data, L=d.lg[d.tier]; const f=n=>mgTableOf(L.ids,L.fx.slice(0,n)).map(r=>({id:r.id,n:mgNameOf(d,r.id),p:r.pts})); return { a:f(5), b:f(6), res:L.fx[5].map(m=>[m[0],m[1],m[2]+'–'+m[3]]), you:d.clubId }; })()`);
ok(s.rows.length === 14 && s.rows.map(r => r.p).join() === was.a.map(r => r.p).join() && s.rows.every(r => !r.m) && s.res.every(x => x === '·'), 'it starts as the table was: ' + s.rows.slice(0, 4).map(r => r.n + ' ' + r.p).join(', ') + ' ...');
await page.waitForFunction(() => !window.__K.ev('BRV.go'), null, { timeout: 15000 }); await page.waitForTimeout(40); const e = await see();
const mv = was.b.map((r, i) => was.a.findIndex(x => x.id === r.id) - i);
info('ends: ' + e.rows.map(r => r.n + ' ' + r.p + ' ' + r.m).join(' | '));
ok(e.rows.map(r => r.p).join() === was.b.map(r => r.p).join() && e.rows.findIndex(r => r.me) === was.b.findIndex(r => r.id === was.you), 'and ends as it is: every club in its place with its points, yours ' + (e.rows.findIndex(r => r.me) + 1) + 'th');
ok(e.rows.map(r => r.m).join() === mv.map(x => x > 0 ? '▲' + x : x < 0 ? '▼' + -x : '').join() && mv.some(x => x > 0) && mv.some(x => x < 0), 'the movers with how many places they went, up and down (' + e.rows.map(r => r.m).filter(Boolean).join(' ') + ')');
const y0 = was.res.find(m => m[0] === was.you || m[1] === was.you)[2];
ok(e.res.length === 7 && e.res[0] === y0 && e.res.slice().sort().join() === was.res.map(m => m[2]).sort().join(), 'the round\'s seven results beside it, yours first (' + e.res.join(', ') + ')');
ok(!e.moving && !e.go && e.btns === 'again,x' && e.out === 0, 'done by itself, nothing moving, nothing outside the pane; AGAIN and the X');

// --- AGAIN, SKIP, the X, Escape: and not by itself a second time ----------------------------------------------------------------------------------
const pic = () => K(`document.querySelector('#brPane .brStage').innerHTML`), p0 = await pic();
await page.click('#brPane [data-br="again"]'); s = await see(); ok(s.go && s.moving > 20 && s.btns === 'skip,x', 'AGAIN plays it over');
await page.click('#brPane [data-br="skip"]'); s = await see(); ok(!s.go && !s.moving && await pic() === p0, 'SKIP goes to its end, the same picture');
await page.click('#brPane [data-br="again"]'); await page.click('#brPane .brStage', { position: { x: 200, y: 100 } }); s = await see(); ok(!s.go && s.on, 'a tap on it while it plays does too');
await page.keyboard.press('Escape'); await page.waitForTimeout(40); s = await see(); ok(!s.on, 'Escape closes it');
await K('renderHub()'); ok(!(await see()).on, 'and it isn\'t up again: once a game');
await page.click('#chNextB'); await page.waitForTimeout(60); s = await see(); ok(s.on && !s.go && s.tab === 'lt', 'a tap on the next game\'s box: the table, still'); await page.click('#brPane [data-br="x"]');

// --- A GAME YOU PLAYED: the report, the money, the press, then it, then the papers -----------------------------------------------------------------------
const played = await K(`(()=>{ const d=CAREER.data; d.pile=null; d.press=null; let g; for(let i=0;i<30;i++){ if(d.wday==='mon'){ mgForward(d); continue; } g=mgNextGame(d); if(g.home&&g.kind==='league') break; mgPlayGame(d,null,null); d.press=null; if(d.night) d.night.seen=true; }
  d.pile=null; MGUI.money=null; mgFitXI(d); ensureLineup(d); renderHub(); scoreG=2; scoreR=1; goalLog.length=0; ['G','R','G'].forEach((x,i)=>goalLog.push({team:x,half:1,time:20+i*30,p:null}));
  finishCareerMatch({opp:g.opp,home:g.home,kind:g.kind}); const rep=getComputedStyle(document.getElementById('matchReport')).display!=='none', early=document.getElementById('brPane').classList.contains('on'); document.getElementById('matchReport').style.display='none'; renderHub(); return { rep, early, night:d.night, press:!!d.press }; })()`);
info('played: ' + JSON.stringify(played)); order = await back(); info('then ' + order.join(' > '));
ok(!played.early && order.join() === 'stadium,fund,press,pane', 'a game you played: ' + order.join(', then ') + '; nothing over the report');
ok(JSON.stringify(played.night.g) === '[1,0,1]' && played.night.k === 'lt', 'it knows the order your goals went in');

// --- A CUP NIGHT AND THE PLAYOFFS: the bracket plays, and ends on the finished picture ----------------------------------------------------------------------------
const cup = await K(`(()=>{ const d=CAREER.data, id=d.clubId, o=d.div[4][5]; window.__nightOff=true; for(const t of [1,4]) d.div[t]=d.div[t].map(x=>x===id?o:x===o?id:x); d.world.clubs[id].tier=4; d.world.clubs[o].tier=1; d.tier=4; d.phase='league'; d.md=0; d.mw=-1; d.wday='mon'; mgNewFixtures(d); d.clQual=[id].concat(d.div[4].filter(x=>x!==id).slice(0,3)); mgCupsStart(d); d.pile=null; d.press=null;
  window.QN=[]; window.till=stop=>{ for(let i=0;i<200;i++){ d.pile=null; d.press=null; MGUI.money=null; if(d.phase==='winter'||d.wday==='mon'){ mgForward(d); continue; } for(const p of d.roster){ delete p.inj; p.cond=1; } const g=mgNextGame(d); if(!g||d.phase==='review') return null;
      const sc=g.kind==='cup'?(g.leg===1?[1,1]:[2,1]):g.kind==='playoff'?[2,1]:null; mgPlayGame(d,sc,sc?[...Array(sc[0]).fill('G'),...Array(sc[1]).fill('R')].map((t,i)=>({team:t,half:1,time:10+i})):null); d.pile=null; d.press=null; if(stop(g)) return {k:g.key||g.kind,r:g.r,leg:g.leg,label:g.label}; } return null; }; return 1; })()`);
const night = async (stop, name, want) => { const g = await K(`till(${stop})`); if(!g){ ok(false, name + ': no such night'); return; }
  await K(`(()=>{ window.__nightOff=false; CAREER.data.night.seen=false; renderHub(); return 1; })()`); await page.waitForTimeout(60); const a = await see();
  await page.waitForFunction(() => !window.__K.ev('BRV.go'), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(40); const b = await see(), end = await pic(); await K(`brPaint(CAREER.data)`); const still = await pic(), T = await K(`document.querySelector('#brPane .brStage').innerText.replace(/\\s+/g,' ').slice(0,300)`);
  info(g.label + ': ' + a.tabs + ', moving ' + a.moving + '; ends: ' + T); await K(`(()=>{ brClose(true); window.__nightOff=true; return 1; })()`);
  ok(a.on && a.go && a.moving > 3 && !b.go && !b.moving && end === still && b.out === 0 && want(a, b, T), name + ': plays by itself, ends still on the finished picture, all of it inside the pane'); };
await night(`g=>g.key==='cl'&&g.r===0`, 'a Champions Cup group night', (a, b) => a.tab === 'cl' && b.rows.length === 4 && b.res.length === 8);
await night(`g=>g.key==='coco'&&g.r===0`, 'a cup\'s first round', a => a.tab === 'coco');
// (a Wednesday's cup game, simulated on the hub: Saturday's papers wait till the bracket's closed)
const wed = await K(`(()=>{ const d=CAREER.data; for(let i=0;i<40&&!(d.wday==='wed'&&mgNextGame(d).key==='cl');i++){ if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); d.pile=null; d.press=null; MGUI.money=null; } d.night=null; window.__nightOff=false; MGUI.noPile=false; renderHub(); return d.wday; })()`);
await K(`document.querySelector('#chBottom [data-mg="sim"]').click()`); await page.waitForTimeout(80); order = await back('papers'); info('a ' + wed + ' night simulated: ' + order.join(' > '));
const eve = await K(`(()=>{ const d=CAREER.data, x=[dowOf(d),d.wday,pileLeft(d).length].join(); mgForward(d); renderHub(); return x+' '+d.wday; })()`); await page.waitForTimeout(80); const then = await up();
ok(/^(press,)?pane$/.test(order.join()) && eve === '2,mon,0 sat' && then === 'papers', 'a Wednesday\'s cup night: the round, and the hub that evening; Saturday\'s papers on Saturday (v379: ' + order.join() + ' / ' + eve + ' / ' + then + ')'); await K(`(()=>{ window.__nightOff=true; CAREER.data.pile=null; pileHide(); return 1; })()`);
await night(`g=>g.key==='fashion'&&g.r===1`, 'the Fashion Cup\'s last sixteen', a => a.tab === 'fashion');
await night(`g=>g.key==='cl'&&g.r===6&&g.leg===1`, 'a quarter-final\'s first game', a => a.tab === 'cl');
await night(`g=>g.key==='cl'&&g.r===6&&g.leg===2`, 'its second, a side through', a => a.tab === 'cl');
await night(`g=>g.key==='coco'&&g.r===5`, 'a final won', a => a.tab === 'coco');
await K(`(()=>{ const d=CAREER.data, id=d.clubId, o=d.div[1][5]; for(const t of [1,4]) d.div[t]=d.div[t].map(x=>x===id?o:x===o?id:x); d.world.clubs[id].tier=1; d.world.clubs[o].tier=4; d.tier=1; d.phase='league'; d.md=25; d.mw=25; d.wday='mon'; mgNewFixtures(d); d.po=null; d.night=null; const L=d.lg[1], pw=d.div[1].filter(x=>x!==id); pw.splice(3,0,id); L.fx.slice(0,25).forEach(day=>day.forEach(m=>{ const a=pw.indexOf(m[0]), b=pw.indexOf(m[1]); m[2]=a<b?1:0; m[3]=a<b?0:1; })); for(const t of [2,3,4]) d.lg[t].fx.slice(0,25).forEach(day=>day.forEach(m=>{ m[2]=1; m[3]=0; })); return 1; })()`);
await night(`g=>g.kind==='playoff'&&/semi/i.test(g.label)`, 'a playoff semi-final', (a, b, T) => a.tab === 'po' && /DIVISION 1/.test(T));
await night(`g=>g.kind==='playoff'&&/final/i.test(g.label)&&!/semi/i.test(g.label)`, 'the playoff final won, up a division', (a, b, T) => a.tab === 'po' && /DIVISION 1/.test(T));

// --- NO MOTION ASKED FOR: the finished picture at once ------------------------------------------------------------------------------------------
await page.emulateMedia({ reducedMotion: 'reduce' }); await K(`(()=>{ window.__nightOff=false; CAREER.data.night.seen=false; renderHub(); return 1; })()`); await page.waitForTimeout(40); s = await see();
ok(s.on && !s.go && !s.moving && s.btns === 'x', 'with reduced motion: it opens finished, nothing moves and there\'s no SKIP or AGAIN');

process.exitCode = rep.finish();
await browser.close();
