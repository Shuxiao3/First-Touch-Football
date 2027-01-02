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
await K(`(()=>{ const d=window.__d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); hubToMenu(); return 1; })()`); await page.waitForTimeout(200);
await page.click('#smItems [data-act="exhibition"]', { timeout: 5000 }); await page.waitForSelector('#exhPanel.show', { timeout: 5000 }); await page.click('#exhGo'); await page.waitForTimeout(900);
await K(`(()=>{ paused=true; window.__pix=(cam,x0,y0,x1,y1)=>{ camX=cam; PITCH.cfg.now=1000; PITCH.draw(); const k=PXK; return cv.getContext('2d').getImageData(Math.round(x0*k),Math.round(y0*k),Math.round((x1-x0)*k),Math.round((y1-y0)*k)).data; }; window.__diff=(a,b)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) n++; return n/(a.length/4); }; return 1; })()`);
const EXH = await page.evaluate(() => ({ ends: Object.values(PITCH.cfg.ends).map(e => [e.lv, e.cor, e.on.length, e.boards.length]) }));
ok(EXH.ends.length === 2 && EXH.ends.every(e => e[0] === 4 && e[1] && e[2] > 100 && e[3] === 4), 'away from a career: stands all the way round too, ' + EXH.ends.map(e => e[2]).join(' and ') + ' supporters behind the goals');
r = await K(`(()=>{ const out={}, E=(lv,o)=>Object.assign({lv,fill:1,boards:[],boards2:[]},o), at=(x,y,z,cam)=>[W/2+(x-cam)*(.55+.5*y/1700), HORIZON+(NEAR_Y-HORIZON)*y/1700-z*upAt(y)];
  const none={lvl:4,cor:{},ends:{},boards:[]}, both={lvl:4,cor:{NW:1,NE:1},ends:{W:E(4),E:E(4)},boards:[]}, empty={lvl:4,cor:{NW:1,NE:1},ends:{W:E(4,{fill:0}),E:E(4,{fill:0})},boards:[]};
  const pic=(g,cam)=>{ PITCH.setGround(g); return __pix(cam,0,0,W,HH0); }; const HH0=H;
  // the pitch between the lines and the far side's middle: the same with or without them
  const mid=g=>{ PITCH.setGround(g); return __pix(camMin,W*.45,142,W,H); }; out.pitch=__diff(mid(none),mid(both));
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
  for(const lv of [4,5]){ const o=out[lv]={}; PITCH.setGround(G(lv,1,two)); const e=PITCH.cfg.ends.W, bend=e.on.filter(s=>s.s<108), row=k=>bend.filter(s=>s.k===k&&!s.t), Q=[];
    // each row's on its own circle, about the same middle, and turns from the side to the front
    for(const k of [0,1,2]){ const L=row(k), d=L.map(s=>Math.hypot(s.x-92,s.y-108)); Q.push(L.length>4&&Math.max(...d)-Math.min(...d)<1&&L.some(s=>s.front)&&L.some(s=>!s.front)&&Math.max(...L.map(s=>s.x))-Math.min(...L.map(s=>s.x))>120); }
    o.round=Q.every(Boolean); o.straight=e.on.filter(s=>s.y>=108).every(s=>Math.abs(s.x+98+s.u)<1e-6&&!s.front); o.n=bend.length;
    const x=PITCH.cfg.ends.E.on.filter(s=>s.s<108); o.mirror=x.length===bend.length&&x.every(s=>s.x>FW-400);
    // from the camera: the wall's foot runs on without a jump, all the way to the far stand, on both sides (the last dot of the track before the grass, a column at a time)
    const foot=(cam,side)=>{ camX=cam; PITCH.cfg.now=1000; PITCH.draw(); const w=cv.width, a=cv.getContext('2d').getImageData(0,0,w,Math.round(cv.height*.5)), P=[], pave=[226,226,211]; for(let i=0;i<w*.45;i+=3){ const X=side<0?i:w-1-i; let y=-1; for(let j=0;j<a.height;j++){ const q=(j*w+X)*4; if(a.data[q]===pave[0]&&a.data[q+1]===pave[1]&&a.data[q+2]===pave[2]) y=j; } P.push(y); } return P; };
    const L=foot(camMin,-1), R=foot(camMax,1), jump=P=>{ const q=P.map((y,i)=>[y,i]).filter(p=>p[0]>0); let m=0, up=0; for(let i=1;i<q.length;i++) if(q[i][1]===q[i-1][1]+1&&q[i][1]>P.length*.42){ m=Math.max(m,Math.abs(q[i][0]-q[i-1][0])); } return m; };
    o.jump=[jump(L),jump(R)];
    // over the roofs, all along: the same picture whether it's full or empty
    const above=f=>{ PITCH.setGround(G(lv,f,two)); camX=camMin; PITCH.draw(); return cv.getContext('2d').getImageData(0,0,Math.round(cv.width*(lv===5?.012:.3)),17).data; };   // (the grand stadium's goes off the top of the screen: what's in sight of it is in the corner)
    o.over=__diff(above(0),above(1));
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

// --- WHOSE GROUND IT IS (v396) -----------------------------------------------------------------------------------------------------------
// every club's ground is its own: its colours, what's behind it, how its grass is cut, its roofs, its name; yours like nobody's
r = await K(`(()=>{ const d=__d, y=yourLook(d), L=Object.values(d.world.clubs).filter(c=>c.id!==d.clubId), A=L.map(c=>groundOfClub(c,y).look), out={ n:L.length, y, uniq:new Set(A.map(l=>[l.main,l.trim,l.back,l.mow,l.roof].join())).size,
    like:A.filter(l=>l.back===y.back||l.mow===y.mow||l.roof===y.roof).length+L.reduce((n,k)=>{ const Y=clubLook(k); return n+L.filter(c=>{ if(c===k) return false; const l=clubLook(c,Y); return l.back===Y.back||l.mow===Y.mow||l.roof===Y.roof; }).length; },0), near:A.filter(l=>kitApart(l.main,y.main)<.25&&kitApart(l.trim,y.main)>.35).length, kit:L.every((c,i)=>c.home.slice(0,2).sort().join()===[A[i].main,A[i].trim].sort().join()), name:L.every((c,i)=>A[i].name===c.name), again:JSON.stringify(L.map(c=>groundOfClub(c,y).look))===JSON.stringify(A),
    backs:new Set(A.map(l=>l.back)).size, mows:new Set(A.map(l=>l.mow)).size, mine:groundOfYours(d).look };
  // in its colours, at every level: how much of its far side is its first colour (or near it), against another club's
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), LK=(main,trim,o)=>Object.assign({main,trim,name:'Dunmore',back:'hills',mow:'across',roof:'#3a3d49'},o), share=(g,h)=>{ PITCH.setGround(g); const c=PITCH.cfg.strip, D=c.getContext('2d').getImageData(0,0,c.width,c.height).data, m=hx(h); let n=0; for(let i=0;i<D.length;i+=4) if(D[i+3]&&Math.hypot(D[i]-m[0],D[i+1]-m[1],D[i+2]-m[2])<60) n++; return n/(D.length/4); };
  out.dress=[1,2,3,4,5].map(lvl=>[share({lvl,look:LK('#7a1eb4','#f4d23c')},'#7a1eb4'),share({lvl,look:LK('#d3232e','#ffffff')},'#7a1eb4')]);
  // the crowd that came is the crowd that came, whoever's it is
  const n=l=>{ PITCH.setGround({lvl:4,name:'x',fill:.6,look:l}); return PITCH.cfg.crowd.here; }; out.crowd=[n(null),n(LK('#d3232e','#ffffff'))];
  // the Stadium page's little picture of yours leaves the match's ground alone; the grass is cut the way it says, and back again
  const G={lvl:4,look:LK('#d3232e','#ffffff')}, band=()=>{ const a=__pix(FW/2,W*.3,140,W*.7,H-20); return a; }; PITCH.setGround(G); const was=band(), sk=PITCH.cfg.skin, bk=PITCH.cfg.back; const pic=PITCH.picture(Object.assign({},G,{look:LK('#17824a','#ffffff',{back:'city',mow:'rings'})}),190); out.pic=pic.length>2000&&PITCH.cfg.skin===sk&&PITCH.cfg.back===bk&&__diff(was,band())===0;
  const CUTS=['stripes','checks','across','rings','wide','slant','diamonds','halves','arrows','rays','waves','plain'], cutPic=CUTS.map(mow=>{ PITCH.setGround({lvl:4,look:LK('#d3232e','#ffffff',{mow})}); return __pix(FW/2,W*.3,140,W*.7,H-20); });
  out.apart=Math.min(...cutPic.flatMap((a,i)=>cutPic.slice(i+1).map(b=>__diff(a,b)))); out.all=CUTS.slice().sort().join()===Object.keys(LOOK_CUTS).sort().join(); out.yours=Object.keys(LOOK_CUTS).filter(m=>!LOOK_MOW.includes(m)&&A.some(l=>l.mow===m)).length;   // (v410: every cut apart from every other, and the five that are only yours)
  out.mow=['stripes','checks','across','rings','wide','slant','diamonds'].map(mow=>{ PITCH.setGround({lvl:4,look:LK('#d3232e','#ffffff',{mow})}); return __diff(was,band()); }); PITCH.setGround(G); out.same=__diff(was,band());
  out.view=['harbour','town','hills','works','city','castle','woods'].map(back=>{ PITCH.setGround({lvl:1,look:LK('#d3232e','#ffffff',{back})}); return Array.from(__pix(camMin,0,16,W*.3,60)); }).map((a,i,all)=>i?__diff(a,all[i-1]):1);
  // away from a career it's your side's; with no club to it, as it always was
  setTeamsFromClubs(); out.exh=[PITCH.cfg.skin&&PITCH.cfg.skin.k.name,clubById(EXH.play.you).name]; PITCH.setGround(null); out.none=PITCH.cfg.skin===null&&PITCH.cfg.back===null; return out; })()`);
info(JSON.stringify(r));
ok(r.uniq > r.n * 0.9 && r.backs >= 6 && r.mows >= 6 && r.kit && r.name && r.again, 'the ' + r.n + ' other clubs\' grounds are in their own colours and under their own names, ' + r.uniq + ' looks among them, the same every time');
ok(r.like === 0 && r.near === 0 && JSON.stringify(r.mine) === JSON.stringify(r.y), 'none has your ground\'s view, its grass or its roof, whichever club is yours, nor its colour when it has another to be in');
ok(r.dress.every(([a, b]) => a > 0.06 && b < 0.01) && r.crowd[0] === r.crowd[1], 'its seats, its walls and its supporters are in its colours at every level (' + r.dress.map(v => Math.round(v[0] * 100) + '%').join(', ') + ' of the far side), as many of them as came');
ok(r.mow.filter(v => v > 0.1).length === 6 && r.mow[2] === 0 && r.same === 0 && r.view.every(v => v > 0.2), 'seven ways of cutting the grass and seven views past the stand, each different');
ok(r.all && r.apart > 0.1 && r.yours === 0, 'the twelve cuts you can pick are all different in a match (the nearest two ' + Math.round(r.apart * 100) + '% apart), and the five new ones are only ever yours (v410)');
ok(r.pic, 'the Stadium page\'s picture doesn\'t change the ground a match is on');
ok(r.exh[0] === r.exh[1] && r.none, 'an exhibition is at your side\'s ground (' + r.exh[0] + ')');

// --- A TERRACE IS A WALL (v396; v397: plain rows of them and a few flags) ---------------------------------------------------------------------------------------------------------
// one steep bank from the front wall to a roof over its back, nine rows of people standing close (fifteen at the grand stadium); round a filled-in corner it comes down to the far stand
r = await K(`(()=>{ const out={}, B=n=>Array.from({length:n},(_,i)=>({name:'Board '+i,short:'B'+i,col:['#111111','#f0f0f0']})), look={main:'#7a1eb4',trim:'#f4d23c',name:'Granby',back:'hills',mow:'stripes',roof:'#3a3d49'}, E=(lv,terr,fill=1)=>({lv,terr,fill,corner:fill,boards:B(3),boards2:[]});
  const G=(lv,terr,c,fill)=>({lvl:lv,name:'x',look,cor:{NW:c,NE:c},far:B(4),far2:[],boards:B(4),ends:{W:E(lv,terr,fill),E:E(lv,terr,fill)}}), fit=fitStage; fitStage=()=>{}; setView(2556,1179); PITCH.resize&&PITCH.resize();
  const near=e=>e.on.filter(s=>s.y>=140&&s.y<1400), top=e=>Math.max(...e.on.map(s=>s.z)), wall=(cam,x0,x1)=>{ const a=__pix(cam,x0,40,x1,330), m=[122,30,180], t=[244,210,60]; let n=0; for(let i=0;i<a.length;i+=4) if(Math.hypot(a[i]-m[0],a[i+1]-m[1],a[i+2]-m[2])<70||Math.hypot(a[i]-t[0],a[i+1]-t[1],a[i+2]-t[2])<70) n++; return n/(a.length/4); };
  for(const [k,lv,c] of [['3',3,0],['4',4,1],['4 open',4,0],['5',5,1]]){ const o=out[k]={}; PITCH.setGround(G(lv,0,c)); const s=PITCH.cfg.ends.W, sn=near(s).length, sz=top(s); PITCH.setGround(G(lv,1,c)); const w=PITCH.cfg.ends.W, e=PITCH.cfg.ends.E;
    o.is=!s.terr&&w.terr&&e.terr; o.rows=new Set(near(w).map(q=>q.k)).size; o.more=near(w).length/sn; o.up=top(w)-sz; o.steep=(top(w)-Math.min(...w.on.map(q=>q.z)))/((o.rows-1)*20); o.both=Math.abs(w.on.length-e.on.length); const F=w.on.filter(q=>q.fl!=null); o.flags=F.length; o.of=w.on.length; o.apart=Math.min(...F.map(a=>Math.min(...F.filter(b=>b!==a).map(b=>Math.hypot(a.y-b.y,(a.z-b.z)*1.4)))));
    if(c){ const bend=w.on.filter(q=>q.s<108); o.round=Array.from({length:o.rows},(_,i)=>i).every(r=>{ const L=bend.filter(q=>q.k===r).map(q=>Math.hypot(q.x-92,q.y-108)); return L.length>4&&Math.max(...L)-Math.min(...L)<1; }); }
    // on both sides, in the club's colours; nobody over the roof; half full they're behind the goal, not spread thin
    o.seen=[wall(camMin,0,W*.08),wall(camMax,W*.92,W)]; const roof=f=>{ PITCH.setGround(G(lv,1,c,f)); return __pix(camMin,0,0,W*.012,60); }; o.over=__diff(roof(0),roof(1));
    PITCH.setGround(G(lv,1,c,.4)); const h=PITCH.cfg.ends.W, mid=h.on.filter(q=>Math.abs(q.y-YC)<300).length, side=h.on.filter(q=>q.y>YC+420).length; o.goal=[h.here/h.n,mid,side]; }
  PITCH.setGround(G(2,1,0)); out.two=PITCH.cfg.ends.W.terr; fitStage=fit; fit(); return out; })()`);
info(JSON.stringify(r));
for(const k of ['3', '4', '4 open', '5']) { const o = r[k], n = 'level ' + k;
  const rows = k === '5' ? 15 : 9;
  ok(o.is && o.rows === rows && (k === '5' ? o.more > 1.2 && o.up > 10 : o.more > 1.8 && o.up > 30) && o.steep > 0.8 && o.both < 12, n + ': a terrace is one bank of ' + rows + ' rows, ' + o.more.toFixed(1) + ' times the people of its seats, ' + Math.round(o.up) + ' higher');
  ok(o.flags >= 8 && o.flags < o.of / 30 && o.apart > 50, n + ': a few flags over them, ' + o.flags + ' among ' + o.of + ', never two together (the nearest pair ' + Math.round(o.apart) + ' apart)');
  ok(o.seen.every(v => v > 0.28) && (k === '5' || o.over === 0), n + ': a wall of the club\'s colours behind both goals (' + o.seen.map(v => Math.round(v * 100) + '%').join(', ') + '), ' + (k === '5' ? 'up off the top of the screen' : 'nobody over its roof'));
  if(o.round != null) ok(o.round, n + ': its rows go round the corner, all ' + rows);
  ok(Math.abs(o.goal[0] - 0.4) < 0.02 && o.goal[1] > o.goal[2] * 2.5, n + ': 40% full, they stand together behind the goal (' + o.goal[1] + ' there, ' + o.goal[2] + ' off to its side)'); }
ok(r.two === false, 'a bleacher at level 2 has its seats, whatever it\'s told');
// --- THE MORE LOYAL, THE MORE FLAGS (v398): on the far stand and both ends, seats or a terrace; the ones there stay as more go up; and no board or flag of the far side's where a corner's bend takes over
r = await K(`(()=>{ const d=__d, out={g:{}}, B=n=>Array.from({length:n},(_,i)=>({name:'Board '+i,short:'B'+i,col:['#111111','#f0f0f0']})), look={main:'#7a1eb4',trim:'#f4d23c',name:'Granby',back:'hills',mow:'stripes',roof:'#3a3d49'};
  for(const [lv,terr] of [[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1]]){ const at=[], E=()=>({lv,terr,fill:.9,corner:.9,boards:B(2),boards2:[]});
    for(const loy of [0,20,35,50,70,100,null]){ const c=lv>3?1:0, g={lvl:lv,fill:.9,name:'x',look,cor:{NW:c,NE:c},far:B(4),far2:[],boards:B(4),ends:{W:E(),E:E()}}; if(loy!=null) g.loy=loy; PITCH.setGround(g); const e=PITCH.cfg.ends, F=[e.W,e.E].map(k=>new Set(k.on.filter(q=>q.fl!=null).map(q=>q.id))); at.push({loy,far:PITCH.cfg.flags,ends:F[0].size+F[1].size,F}); }
    out.g[lv+(terr?' terrace':' seats')]={ at:at.map(a=>[a.loy,a.far,a.ends]), stay:at.slice(0,5).every((a,i)=>a.F.every((s,k)=>[...s].every(id=>at[i+1].F[k].has(id)))) }; }
  const keep=d.loy; out.yours=[12,64].map(y=>{ d.loy=y; return groundOfYours(d).loy; }); d.loy=keep;
  const t=d.tier||1, lg=d.lg[t], any=lg.ids.find(id=>id!==d.clubId); out.start=clubLoy(d,d.world.clubs[any]);   // (nobody's played: the usual)
  d.lg[t]=JSON.parse(JSON.stringify(lg)); for(const day of d.lg[t].fx.slice(0,7)) for(const m of day) if(m[2]==null){ m[2]=lg.ids.indexOf(m[0])%4; m[3]=lg.ids.indexOf(m[1])%3; }
  const T=mgTable(d,t), C=T.map((r,i)=>[i,clubLoy(d,d.world.clubs[r.id])]); d.lg[t]=lg; out.theirs=[C[C.length-1][1],C[0][1],C.every((v,i)=>!i||v[1]<C[i-1][1])];
  setMatchGround(null); return out; })()`);
for(const k in r.g) { const o = r.g[k], v = Object.fromEntries(o.at.map(a => [a[0], a]));
  ok(v[0][1] === 0 && v[0][2] === 0 && v[20][1] + v[20][2] > 0 && [1, 2].every(i => v[20][i] <= v[35][i] && v[35][i] < v[70][i] && v[70][i] < v[100][i]) && v[100][1] >= v[35][1] * 2.5 && v[100][2] >= v[35][2] * 2.5, 'level ' + k + ': more flags the more loyal they are (loyalty, far stand, ends: ' + o.at.map(a => (a[0] ?? 'none given') + ', ' + a[1] + ', ' + a[2]).join('; ') + ')');
  ok(o.stay && v[null][1] === v[35][1] && v[null][2] === v[35][2], 'level ' + k + ': the flags that were there stay as more go up; none given, as at 35'); }
ok(r.yours.join() === '12,64' && r.start === 35 && r.theirs[0] === 25 && r.theirs[1] === 45 && r.theirs[2], 'your ground has your loyalty, another club\'s goes by its place in the table, the usual till it has played (' + r.theirs.slice(0, 2).map(v => v.toFixed(1)).join(' to ') + ')');
// ...and they're people standing there: a head and a chest each, nothing held up, nothing on them (v397)
r = await K(`(()=>{ const im=PITCH.cfg.terr.fans, c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0); const D=x.getImageData(0,0,c.width,c.height).data, w=im.width/64, h=im.height; let wide=0, tall=0; for(let k=0;k<64;k++){ let a=99,b=-1,t=99; for(let i=0;i<w;i++) for(let j=0;j<h;j++) if(D[(j*c.width+k*w+i)*4+3]){ a=Math.min(a,i); b=Math.max(b,i); t=Math.min(t,j); } wide=Math.max(wide,b-a+1); tall=Math.max(tall,h-t); } return { wide, tall, w, h }; })()`);
ok(r.wide <= 13 && r.tall <= 16, 'they stand with their arms down: none wider than ' + r.wide + ' dots or taller than ' + r.tall + ', no scarves over their heads');

// --- THE GRAND STADIUM IS TALL (v397) ---------------------------------------------------------------------------------------------------
// three tiers on the far side, the pitch started lower to make room for them; the ends go up as far and off the top; every other ground as it was
r = await K(`(()=>{ const out={}, B=n=>Array.from({length:n},(_,i)=>({name:'Board '+i,short:'B'+i,col:['#111111','#f0f0f0']})), E=lv=>({lv,fill:1,boards:B(3),boards2:[]}), G=lv=>({lvl:lv,name:'x',fill:1,look:{main:'#7a1eb4',trim:'#f4d23c',name:'Granby',back:'hills',mow:'stripes',roof:'#3a3d49'},cor:{NW:1,NE:1},far:B(4),far2:[],boards:B(4),ends:{W:E(lv),E:E(lv)}}), fit=fitStage; fitStage=()=>{}; setView(2556,1179); PITCH.resize&&PITCH.resize();
  for(const lv of [4,5,3,2,5]){ PITCH.setGround(lv===2?Object.assign(G(2),{cor:{}}):G(lv)); const o=out[lv]={}, C=PITCH.cfg, e=C.ends.W; camX=FW/2; o.far=proj(FW/2,0,0).y; o.near=proj(FW/2,FH,0).y; o.men=[proj(FW/2,0,0).scale,proj(FW/2,FH,0).scale].map(v=>+v.toFixed(3)).join(); o.tall=C.strip.height; o.fans=C.crowd.here; o.top=Math.max(...e.on.map(q=>q.z)); o.tiers=new Set(e.on.map(q=>q.t)).size; o.end=e.on.length; o.rows=new Set(e.on.map(q=>q.t+'|'+q.k)).size;
    { const X=e.on.filter(q=>q.y>108&&q.y<508), zs=X.map(q=>q.z), f=C.strip.getContext('2d').getImageData(C.strip.width>>1,0,1,C.strip.height).data; o.hi=Math.max(...zs); let t=0; while(f[t*4+3]===0||(f[t*4]===168&&f[t*4+1]===216&&f[t*4+2]===240)) t++; o.farUp=Math.round(C.strip.height/2-t/2); }   // (v399: how tall the far stand is, in its own dots)
    // how much of the far side is over the screen's top edge, and how far up the stand goes: its foot to its roof, or the screen's top
    PITCH.cfg.now=1000; PITCH.draw(); const c=cv.getContext('2d'), sky=d=>d[0]===168&&d[1]===216&&d[2]===240; let y=0; while(y<200&&sky(c.getImageData(cv.width>>1,y,1,1).data)) y++; o.roof=y;
    // a swipe on the glass is the same line on the grass: there and back
    let m=0; for(const [x0,y0,dx,dy] of [[0,200,30,0],[0,200,0,30],[300,900,25,-25],[-300,1500,-20,30]]){ const a=proj(FW/2+x0,y0,0), b=proj(FW/2+x0+dx,y0+dy,0), d=screenDirToPitch(b.x-a.x,b.y-a.y,y0,FW/2+x0), L=Math.hypot(d.x,d.y)||1, M=Math.hypot(dx,dy); m=Math.max(m,Math.abs(d.x/L*dy/M-d.y/L*dx/M)); } o.aim=m; }
  PITCH.setGround(null); out.none=proj(FW/2,0,0).y; out.pic=PITCH.picture(G(5),190).length; out.still=proj(FW/2,0,0).y; fitStage=fit; fit(); return out; })()`);
info(JSON.stringify(r));
ok(r[5].tall > r[4].tall * 1.1 && r[5].fans > r[4].fans * 2 && r[5].roof < 20, 'the grand stadium\'s far side is ' + (r[5].tall / r[4].tall).toFixed(2) + ' times as tall as the covered ground\'s, with ' + r[5].fans + ' people on it (' + r[4].fans + '), up to the top of the screen');
// (v399) every side of a ground is as tall: one tier of four rows at level 2, two tiers of three at 3 and 4, three at 5, the far side's the same
ok(r[2].tiers === 1 && r[2].rows === 4 && [3, 4].every(l => r[l].tiers === 2 && r[l].rows === 6 && r[l].tall - r[2].tall === 40 && r[l].fans > r[2].fans * 1.4) && r[3].hi === r[4].hi && r[3].hi > r[2].hi * 1.8, 'two tiers on every side from level 3, the far stand ' + (r[3].tall / r[2].tall).toFixed(2) + ' times as tall as one tier\'s and the ends ' + (r[3].hi / r[2].hi).toFixed(1));
ok(r[5].tiers === 3 && r[5].top > r[4].top * 1.8 && r[5].end > r[4].end * 1.5, 'its ends too: three tiers, ' + Math.round(r[5].top / r[4].top * 10) / 10 + ' times as high');
ok(r[5].far === 144 && r[4].far === 130 && r[3].far === 130 && r[2].far === 100 && r.none === 130 && r.still === 130 && [2, 3, 4, 5].every(l => Math.abs(r[l].near - r[4].near) < 3 && r[l].men === r[4].men), 'the pitch starts lower there (144) than under two tiers (130) or one (100), its near side where it was and the men as big');
ok([3, 4, 5].every(l => r[l].aim < 0.06), 'a swipe goes the way it\'s drawn there too');

rep.finish() && process.exitCode === undefined && (process.exitCode = 1);
await browser.close();
