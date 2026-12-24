// FOOTBALL CLASSIC, YOUR SPONSORS ON THE MATCH'S BOARDS (v378): the boards along the far side of the pitch at home are the
// ones the Stadium has, each with the two firms that share it there, their whole names on them; one board after another turns
// from one firm to the other and back, and a board with one firm stays on it. All of the biggest ground's sixteen boards are
// along the side, and the match's buttons along the top don't cover them.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-boards-')), 'classic.html');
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

// --- WHO'S ON THEM ----------------------------------------------------------------------------------------------------------------
await K(`window.__set=(lvl,n)=>{ const d=CAREER.data; const S=stadOf(d); S.lvl=lvl; S.got={}; for(const p of PARTS) if(p.lv<=lvl&&!p.terr&&p.k!=='terr') S.got[p.id]=1; stadOf(d); const R=rng32(7), L=[];
  for(let i=0;L.length<n&&i<400;i++){ const z=spMakeSized(R,i%5); if(!L.some(a=>a.sp.name===z.name)) L.push({sp:z,wk:3000,until:9,since:1}); } S.ads=L; adsAlong(S); return S; }`);
let r = await K(`(()=>{ const d=CAREER.data, out={}; for(const [k,l,n] of [['none',2,0],['one',2,1],['two',2,2],['five',2,5],['full',5,999]]){ const S=__set(l,n===999?AD_PER*(__set(5,0).boards):n), g=groundOfYours(d);
  const pairs=g.boards.map((b,i)=>[b.name||b.short,g.boards2[i].name||g.boards2[i].short]), stad=[]; for(const st of ['N','S','E','W','C','G']){ const A=S.ads.filter(a=>a.at===st).map(a=>a.sp.name); for(let i=0;i<standBoards(S,st);i++) stad.push(A.slice(i*2,i*2+2)); }
  out[k]={n:S.boards,ads:S.ads.length,pairs,stad}; } return out; })()`);
const same = o => { const want = o.stad.filter(p => p.length).map(p => [p[0], p[1] || p[0]].join('|')).sort(), got = o.pairs.filter(p => p[0] !== 'YOUR AD HERE').map(p => p.join('|')).sort(); return JSON.stringify(want) === JSON.stringify(got); };
ok(r.none.pairs.length === r.none.n && r.none.pairs.every(p => p[0] === 'YOUR AD HERE'), 'nobody signed: all ' + r.none.n + ' boards say YOUR AD HERE');
ok(['one', 'two', 'five', 'full'].every(k => same(r[k])), 'each board has the firms the Stadium has on it, two to a board: ' + r.five.pairs.map(p => p.join(' / ')).join('; '));
ok(r.two.pairs.filter(p => p[0] !== 'YOUR AD HERE').length === 1 && r.one.pairs.filter(p => p[0] !== 'YOUR AD HERE' && p[0] === p[1]).length === 1, 'two firms share the first board; one alone has it to itself');
ok(new Set(r.full.pairs.flat()).size === r.full.ads && r.full.ads === 2 * r.full.n, 'the biggest ground, full: all ' + r.full.ads + ' of your sponsors on its ' + r.full.n + ' boards');

// --- THEIR NAMES, AND THE TURN ------------------------------------------------------------------------------------------------------
await page.waitForFunction(() => PITCH.ready, null, { timeout: 8000 });
r = await K(`(()=>{ const d=CAREER.data, out={}; for(const [k,l,n] of [['five',2,5],['full',5,999]]){ const S=__set(l,n===999?AD_PER*__set(5,0).boards:n), g=groundOfYours(d); PITCH.setGround(g); const A=PITCH.boardsAt(g);
  out[k]={n:g.boards.length, at:A, turn:PITCH.cfg.turn.map(t=>t[2]), two:g.boards.map((b,i)=>b!==g.boards2[i]?i:-1).filter(i=>i>=0), strip2:!!PITCH.cfg.strip2, over:A.some((b,i)=>i&&b[0]<=A[i-1][1]),
    says:g.boards.map((b,i)=>PITCH.boardSays(b,A[i][1]-A[i][0]))}; }
  const S=__set(2,1); PITCH.setGround(groundOfYours(d)); out.still={turn:PITCH.cfg.turn.length,strip2:!!PITCH.cfg.strip2};
  const names=[]; for(let z=0;z<5;z++) for(const a of SP_SIZES[z].a) for(const b of SP_SIZES[z].b) names.push({name:a+' '+b,short:a.toUpperCase()}); const w=n=>PITCH.boardsAt({lvl:2,boards:Array(n)})[0], W=n=>{ const q=n===16?PITCH.boardsAt({lvl:5,boards:Array(16)})[0]:w(n); return q[1]-q[0]; };
  out.names={n:names.length, whole:names.filter(s=>PITCH.boardSays(s,W(6))===PITCH.bdTxt(s.name)).length, some:names.filter(s=>PITCH.boardSays(s,W(16))).length};
  const at=t=>PITCH.boardAt(1,t); out.t=[1000,6000,6590,6900,7200,12900,14100].map(at); return out; })()`);
ok(r.names.whole === r.names.n && r.names.some === r.names.n, 'the whole name of every one of the game\'s ' + r.names.n + ' firms fits on a board with six along the side, and with sixteen each still says whose it is');
ok(r.five.says.includes('YOUR AD HERE') && r.five.says.filter(s => s.includes(' ')).length === r.five.n, 'whole names on the boards of a small ground: ' + r.five.says.join(', '));
ok(r.full.at.length === 16 && r.full.n === 16 && !r.full.over && r.full.at[0][0] >= 80 && r.full.at[15][1] <= 970, 'all 16 of the biggest ground\'s boards are along the side, none over another (14 were before)');
ok(r.five.turn.join() === r.five.two.join() && r.five.turn.length === 2 && r.full.turn.length === 16, 'the boards with two firms turn (' + r.five.turn.length + ' of ' + r.five.n + ' with five signed, all 16 full)');
ok(r.still.turn === 0 && !r.still.strip2, 'one firm alone: its board doesn\'t turn');

// the turn itself: it stays, turns, stays on the other, and comes back; the next board a moment later. Without motion, just the change
await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.waitForTimeout(50);
r = await K(`(()=>{ const f=(i,t)=>PITCH.boardAt(i,t), hold=[]; let turning=0, last=null, flips=0; for(let t=0;t<27600;t+=20){ const [k,u]=f(0,t); if(u>0) turning+=20; if(last!=null&&k!==last) flips++; last=k; }
  return {a:f(0,3000),b:f(0,6450),c:f(0,8000),d:f(0,13350),e:f(0,15000),turning,flips,lag:[f(0,6100)[1]>0,f(1,6100)[1]>0]}; })()`);
ok(r.a[0] === 0 && !r.a[1] && Math.abs(r.b[1] - 0.5) < 0.01 && r.c[0] === 1 && !r.c[1] && r.d[0] === 1 && r.d[1] > 0.4 && r.e[0] === 0 && r.flips === 3 && r.turning < 4 * 900, 'a board shows one firm for six seconds, turns to the other in under one, and back again');
ok(r.lag[0] && !r.lag[1], 'and the next along starts a moment after it');
await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(50);
r = await K(`[PITCH.boardAt(0,6450),PITCH.boardAt(0,7000)]`);
ok(r[0][1] === 0 && r[0][0] === 0 && r[1][0] === 1, 'with reduced motion there\'s no turning, only the other name');

// --- IN A MATCH, AT HOME: they're on the pitch's far side, clear of the buttons ----------------------------------------------------
await K(`(()=>{ const d=CAREER.data; MGUI.noPile=true; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); __set(2,5); d.capacity=stadCapOf(stadOf(d)); d.phase='league'; d.md=0; d.wday='mon'; d.pile=null; mgForward(d);
  for(let n=0;n<8&&!(mgNextGame(d)||{}).home;n++){ if(d.wday==='mon') mgForward(d); else mgPlayGame(d,null,null); d.press=null; d.pile=null; if(d.wday==='mon') mgForward(d); } d.pile=null; d.press=null; MGUI.money=null; mgSave(d); renderHub(); })()`);
await page.click('#careerHub [data-mg="play"]'); await page.waitForTimeout(1200);
for(let i = 0; i < 4; i++){ const y = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /PLAY ANYWAY|KICK OFF|CONTINUE/i.test(b.innerText)); if(b) b.click(); return !!b; }); if(!y) break; await page.waitForTimeout(600); }
await page.waitForFunction(() => PITCH.cfg.ground && PITCH.cfg.ground.boards, null, { timeout: 8000 });
for(const [w, h] of [[667, 375], [844, 390], [932, 430]]){ await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(500);
  const m = await page.evaluate(() => { const c = document.getElementById('c'), b = c.getBoundingClientRect(), k = b.height / c.height, y = b.top + (PITCH.boardRows[0] * 2) * k + ((c.clientTop || 0)); 
    const hud = [...document.querySelectorAll('button,[data-hud]')].filter(e => e.offsetParent && e.getBoundingClientRect().top < 40 && e.getBoundingClientRect().height > 8 && e.getBoundingClientRect().left > b.left + b.width * 0.22).map(e => e.getBoundingClientRect().bottom);
    return { y, hud: Math.max(...hud), n: hud.length, foot: b.top + PITCH.boardRows[1] * 2 * k }; });
  ok(m.n > 0 && m.y >= m.hud - 1, 'at ' + w + 'x' + h + ' the boards (from ' + m.y.toFixed(0) + ') are under the match\'s buttons (down to ' + m.hud.toFixed(0) + '), not behind them'); }

rep.finish() && process.exitCode === undefined && (process.exitCode = 1);
await browser.close();
