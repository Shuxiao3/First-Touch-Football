// FOOTBALL CLASSIC, THE STANDS YOU'VE BUILT, IN THE MATCH (v390): the East and the West behind the goals, the corners, the
// North's extension and extra row -- each there once it's bought and not before, at every level of the ground, as full as it
// sold; other clubs' grounds have theirs too. And the picture itself: supporters behind the goals, the goal in front of them,
// the pitch between the lines as it was, nothing left behind when the camera goes, and the time it takes.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ends-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, viewport: { width: 844, height: 390 } });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await page.waitForFunction(() => PITCH.ready && PITCH.cfg.side, null, { timeout: 8000 });

// --- PART BY PART ----------------------------------------------------------------------------------------------------------------
// the career's ground with these parts bought (all: every part up to a level), and what the match is given
await K(`window.__g=(lvl,got,o={})=>{ const d=CAREER.data, S=stadOf(d); S.lvl=lvl; S.got={}; S.terr=o.terr||{}; for(const p of PARTS) if(p.lv<=(o.all||0)&&p.k!=='terr') S.got[p.id]=1; for(const x of got) S.got[x]=1; stadOf(d); d.capacity=stadCapOf(S); return groundOfYours(d); }`);
const at = async (lvl, got, o) => K(`(()=>{ const g=__g(${lvl},${JSON.stringify(got)},${JSON.stringify(o || {})}); PITCH.setGround(g); const e=x=>x?[x.lv,x.up,x.terr].join(''):'-'; return [g.ext, e(g.ends.W), e(g.ends.E), g.cor.NW+''+g.cor.NE, Object.keys(PITCH.cfg.ends).sort().join('')].join(' '); })()`);
const four = ['S1', 'N1x', 'S1x'], park = [...four, 'E2', 'W2', 'E2x', 'W2x', 'N2x', 'S2x'];
let r = {};
for(const [k, ...a] of [['new', 1, []], ['ext', 1, ['N1x']], ['none', 2, four], ['east', 2, [...four, 'E2']], ['both', 2, [...four, 'E2', 'W2', 'W2x', 'N2x']], ['park', 3, park], ['west3', 3, [...park, 'W3']], ['terr', 3, [...park, 'W3', 'E3'], { terr: { E: 1 } }],
  ['cov', 4, [], { all: 3 }], ['nw', 4, ['NW4'], { all: 3 }], ['cor', 4, ['NW4', 'NE4'], { all: 3 }], ['grand', 5, [], { all: 5 }]]) r[k] = await at(...a);
info(JSON.stringify(r));
ok(r.new === '0 - - 00 ' && r.ext === '1 - - 00 ', 'a new ground: the North\'s bleachers alone, longer once the extension\'s bought, nothing behind the goals');
ok(r.none === '0 - - 00 ' && r.east === '0 - 200 00 E' && r.both === '1 210 200 00 EW', 'four stands: the East is behind the right-hand goal once it\'s bought, the West behind the left, their extra rows and the North\'s with the upgrades');
ok(r.park === '0 210 210 00 EW' && r.west3 === '0 310 210 00 EW' && r.terr === '0 310 311 00 EW', 'the Park: each end as it was till its second tier\'s bought, then under its roof; the East a terrace if you\'ve made it one');
ok(r.cov === '0 410 410 00 EW' && r.nw === '0 410 410 10 EW' && r.cor === '0 410 410 11 EW' && r.grand === '0 510 510 11 EW', 'covered: both ends rebuilt, each corner filled in once it\'s bought; the grand stadium all the way round');

// --- AS FULL AS THEY SOLD ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ __g(4,[],{all:4}); const d=CAREER.data; d.lastGate={att:0,cap:1,seats:[['N',.9],['S',.5],['E',.25],['W',.6],['C',.1]].map(([id,f])=>({id,cap:1000,att:1000*f}))}; const g=groundOfYours(d); PITCH.setGround(g);
  const E=PITCH.cfg.ends, share=(e,c)=>{ const on=e.on.filter(s=>(s.y<24)===c).length; return on; }; const out={ n:g.fill, W:[g.ends.W.fill,g.ends.W.corner], E:[g.ends.E.fill], on:{W:E.W.here/E.W.n, E:E.E.here/E.E.n}, one:PITCH.cfg.crowd.fill };
  const again=groundOfYours(d); PITCH.setGround(again); const ids=E.W.on.map(s=>s.id+':'+s.im).join(); out.same=PITCH.cfg.ends.W.on.map(s=>s.id+':'+s.im).join()===ids;
  d.lastGate.seats=[{id:'B',cap:1000,att:400}]; const b=__g(2,${JSON.stringify([...four, 'E2', 'W2'])}); out.b=[b.fill,b.ends.W.fill,b.ends.E.fill];
  const opp=Object.keys(d.world.clubs).find(x=>x!==d.clubId), m={opp,home:true,competition:'league',oppOvr:mgStrength(d,opp)}; __g(4,[],{all:4}); d.fans=9000; const f=computeFinance(d,m).seats, h=groundOfYours(d,m), of=id=>{ const s=f.find(x=>x.id===id); return s.att/s.cap; }; out.game=[h.fill-of('N'),h.ends.W.fill-of('W'),h.ends.E.fill-of('E'),h.ends.W.corner-of('C')].every(v=>Math.abs(v)<1e-9); d.lastGate=null; return out; })()`);
ok(r.n === 0.9 && r.one === 0.9 && r.W.join() === '0.6,0.1' && r.E.join() === '0.25' && r.on.W > 0.45 && r.on.W < 0.61 && r.on.E > 0.2 && r.on.E < 0.27, 'each stand as full as it was: the North 90%, the West 60 (' + Math.round(r.on.W * 100) + '% of its places taken, the corner\'s with them), the East 25 (' + Math.round(r.on.E * 100) + '%)');
ok(r.same && r.b.join() === '0.4,0.4,0.4' && r.game, 'the same people in the same seats till the next game; one price for the ground, one crowd all round; a game\'s stands as full as its own tickets');

// --- OTHER CLUBS' GROUNDS ------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, L=Object.values(d.world.clubs).filter(c=>c.id!==d.clubId), G=L.map(c=>groundOfClub(c)), two=G.filter(g=>g.lvl>1); return { n:G.length, same:L.every((c,i)=>JSON.stringify(groundOfClub(c))===JSON.stringify(G[i])),
  low:G.filter(g=>g.lvl===1).every(g=>!g.ends.W&&!g.ends.E), high:G.filter(g=>g.lvl>=4).every(g=>g.ends.W.lv===g.lvl&&g.ends.E.lv===g.lvl), bowl:G.filter(g=>g.lvl===5).every(g=>g.cor.NW&&g.cor.NE), kinds:new Set(two.map(g=>JSON.stringify([g.lvl,g.ext,g.cor,g.ends.W&&[g.ends.W.lv,g.ends.W.up,g.ends.W.terr],g.ends.E&&[g.ends.E.lv,g.ends.E.up,g.ends.E.terr]]))).size,
  boards:G.every(g=>g.far.length+['W','E'].reduce((a,k)=>a+(g.ends[k]?g.ends[k].boards.length:0),0)===STAD_LEVELS[g.lvl].boards) }; })()`);
ok(r.same && r.low && r.high && r.bowl && r.boards && r.kinds >= 12, 'the other ' + r.n + ' clubs\' grounds have their own ends, corners and terraces (' + r.kinds + ' sorts), the same every time, with every board they have');

// --- THE PICTURE -----------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); hubToMenu(); return 1; })()`); await page.waitForTimeout(200);
await page.click('#smItems [data-act="exhibition"]', { timeout: 5000 }); await page.waitForSelector('#exhPanel.show', { timeout: 5000 }); await page.click('#exhGo'); await page.waitForTimeout(900);
await K(`(()=>{ paused=true; window.__pix=(cam,x0,y0,x1,y1)=>{ camX=cam; PITCH.cfg.now=1000; PITCH.draw(); const k=PXK; return cv.getContext('2d').getImageData(Math.round(x0*k),Math.round(y0*k),Math.round((x1-x0)*k),Math.round((y1-y0)*k)).data; }; window.__diff=(a,b)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) n++; return n/(a.length/4); }; return 1; })()`);
const EXH = await page.evaluate(() => ({ ends: Object.values(PITCH.cfg.ends).map(e => [e.lv, e.cor, e.on.length, e.boards.length]) }));
ok(EXH.ends.length === 2 && EXH.ends.every(e => e[0] === 4 && e[1] && e[2] > 100 && e[3] === 4), 'away from a career: stands all the way round too, ' + EXH.ends.map(e => e[2]).join(' and ') + ' supporters behind the goals');
r = await K(`(()=>{ const out={}, E=(lv,o)=>Object.assign({lv,fill:1,boards:[],boards2:[]},o), at=(x,y,z,cam)=>[W/2+(x-cam)*(.55+.5*y/1700), 100+412*y/1700-z*upAt(y)];
  const none={lvl:4,cor:{},ends:{},boards:[]}, both={lvl:4,cor:{NW:1,NE:1},ends:{W:E(4),E:E(4)},boards:[]}, empty={lvl:4,cor:{NW:1,NE:1},ends:{W:E(4,{fill:0}),E:E(4,{fill:0})},boards:[]};
  const pic=(g,cam)=>{ PITCH.setGround(g); return __pix(cam,0,0,W,HH0); }; const HH0=H;
  // the pitch between the lines and the far side's middle: the same with or without them
  const mid=g=>{ PITCH.setGround(g); return __pix(camMin,W*.45,112,W,H); }; out.pitch=__diff(mid(none),mid(both));
  const half=g=>{ PITCH.setGround(Object.assign({},g,{fill:1})); return __pix(FW/2,W*.15,0,W*.85,H); };   // (v395: from halfway, a corner's bend is just in at each edge; and full, as the same share of a longer stand seats a few others)
  out.left=__diff(pic(none,camMin),pic(both,camMin)); out.right=__diff(pic(none,camMax),pic(both,camMax)); out.middle=__diff(half(none),half(both));
  out.crowd=__diff(pic(empty,camMin),pic(both,camMin));
  // nothing left behind: to an end and away again, and round the levels, the same picture
  const a=pic(both,FW*.3); pic(both,camMin); pic(both,camMax); out.back=__diff(a,pic(both,FW*.3)); pic({lvl:5,cor:{NW:1,NE:1},ends:{W:E(5),E:E(5)},boards:[]},camMin); out.again=__diff(a,pic(both,FW*.3));
  // the goal is in front of the supporters: its near post, white, all the way up, at each end
  const post=(side,cam)=>{ PITCH.setGround(both); camX=cam; PITCH.draw(); PITCH.front(side); const gx=side>0?FW:0, y=YC-GOAL_W/2, a=at(gx,y,8,cam), b=at(gx,y,GOAL_H-10,cam), k=PXK; let n=0, N=12; for(let i=0;i<N;i++){ const X=a[0]+(b[0]-a[0])*i/N, Y=a[1]+(b[1]-a[1])*i/N, d=cv.getContext('2d').getImageData(Math.round(X*k),Math.round(Y*k),1,1).data; if(d[0]>235&&d[1]>235&&d[2]>235) n++; } return n/N; };
  out.post=[post(-1,camMin),post(1,camMax)];
  const t=g=>{ PITCH.setGround(g); camX=camMin; PITCH.draw(); const L=[]; for(let i=0;i<30;i++){ camX=camMin+i*4; const t0=performance.now(); PITCH.draw(); L.push(performance.now()-t0); } return L.sort((a,b)=>a-b)[15]; }; out.ms=[t(none),t(both)]; return out; })()`);
info('drawing: ' + r.ms.map(v => v.toFixed(1)).join(' and ') + ' ms without and with an end in view');
ok(r.pitch === 0 && r.left > 0.05 && r.right > 0.05 && r.middle === 0, 'an end shows as the camera gets to it (' + Math.round(r.left * 100) + '% of the picture on the left, ' + Math.round(r.right * 100) + ' on the right), never over the pitch or from the middle');
ok(r.crowd > 0.01, 'its supporters are in it');
ok(r.back === 0 && r.again === 0, 'nothing\'s left behind as the camera goes there and back, or from one ground to the next');
ok(r.post.every(v => v > 0.8), 'the goal stands in front of them');
ok(r.ms[1] < r.ms[0] + 25, 'and they don\'t hold the match up');

// --- THE CORNERS (v395) ----------------------------------------------------------------------------------------------------------------
// a filled corner turns: its rows go round a bend from behind the goal to face the camera, its wall and its roof with them, and it
// lands on the far stand with nothing of that stand left showing behind it; nobody's sat over the roof; the boards are clear of it
r = await K(`(()=>{ const out={}, B=n=>Array.from({length:n},(_,i)=>({name:'Board '+i,short:'B'+i,col:['#111111','#f0f0f0']})), E=(lv,o)=>Object.assign({lv,fill:1,boards:B(3),boards2:[]},o);
  const G=(lv,f,cor,n=6)=>({lvl:lv,name:'x',fill:f,cor,far:B(n),far2:[],boards:B(n),ends:{W:E(lv,{fill:f}),E:E(lv,{fill:f})}}), two={NW:1,NE:1}, fit=fitStage; fitStage=()=>{}; setView(2556,1179); PITCH.resize&&PITCH.resize();
  for(const lv of [4,5]){ const o=out[lv]={}; PITCH.setGround(G(lv,1,two)); const e=PITCH.cfg.ends.W, bend=e.on.filter(s=>s.s<108), row=k=>bend.filter(s=>s.k===k), Q=[];
    // each row's on its own circle, about the same middle, and turns from the side to the front
    for(const k of [0,1,2]){ const L=row(k), d=L.map(s=>Math.hypot(s.x-92,s.y-108)); Q.push(L.length>4&&Math.max(...d)-Math.min(...d)<1&&L.some(s=>s.front)&&L.some(s=>!s.front)&&Math.max(...L.map(s=>s.x))-Math.min(...L.map(s=>s.x))>120); }
    o.round=Q.every(Boolean); o.straight=e.on.filter(s=>s.y>=108).every(s=>Math.abs(s.x+98+s.u)<1e-6&&!s.front); o.n=bend.length;
    const x=PITCH.cfg.ends.E.on.filter(s=>s.s<108); o.mirror=x.length===bend.length&&x.every(s=>s.x>FW-400);
    // from the camera: the wall's foot runs on without a jump, all the way to the far stand, on both sides (the last dot of the track before the grass, a column at a time)
    const foot=(cam,side)=>{ camX=cam; PITCH.cfg.now=1000; PITCH.draw(); const w=cv.width, a=cv.getContext('2d').getImageData(0,0,w,Math.round(cv.height*.5)), P=[], pave=[226,226,211]; for(let i=0;i<w*.45;i+=3){ const X=side<0?i:w-1-i; let y=-1; for(let j=0;j<a.height;j++){ const q=(j*w+X)*4; if(a.data[q]===pave[0]&&a.data[q+1]===pave[1]&&a.data[q+2]===pave[2]) y=j; } P.push(y); } return P; };
    const L=foot(camMin,-1), R=foot(camMax,1), jump=P=>{ const q=P.map((y,i)=>[y,i]).filter(p=>p[0]>0); let m=0, up=0; for(let i=1;i<q.length;i++) if(q[i][1]===q[i-1][1]+1&&q[i][1]>P.length*.42){ m=Math.max(m,Math.abs(q[i][0]-q[i-1][0])); } return m; };
    o.jump=[jump(L),jump(R)];
    // over the roofs, all along: the same picture whether it's full or empty
    const above=f=>{ PITCH.setGround(G(lv,f,two)); camX=camMin; PITCH.draw(); return cv.getContext('2d').getImageData(0,0,Math.round(cv.width*.3),17).data; }; o.over=__diff(above(0),above(1));
    // the boards along the far side start past the corner
    for(const cam of [camMin,FW/2-100]) for(const n of [4,6]){ const g=G(lv,1,two,n); PITCH.setGround(g); const M=__M; const x0=M.x0+(FW-2625)/2+PITCH.boardsAt(g)[0][0]/M.k; if(!(x0>=92)) o.board=x0; } }
  // an open corner is as it was: the end stops short, with the trees past it
  PITCH.setGround(G(4,1,{NW:0,NE:1})); const w=PITCH.cfg.ends.W; out.open=!w.cor&&w.on.every(s=>s.y>=24&&!s.front)&&PITCH.cfg.ends.E.cor; fitStage=fit; fit(); return out; })()`  .replace('__M', 'PITCH_ART_META'));
info(JSON.stringify(r));
for(const lv of [4, 5]) { const o = r[lv], n = lv === 4 ? 'covered' : 'grand';
  ok(o.round && o.straight && o.mirror, n + ': a filled corner\'s rows go round a bend, ' + o.n + ' supporters on it, side on by the goal and facing you by the far stand; the same on the other side');
  ok(o.jump.every(v => v <= 12), n + ': its wall runs round to the far stand without a break');
  ok(o.over === 0 && o.board == null, n + ': nobody over the roof, and the far side\'s boards clear of it'); }
ok(r.open, 'a corner that isn\'t filled in is as it was: a gap, and the trees');

rep.finish() && process.exitCode === undefined && (process.exitCode = 1);
await browser.close();
