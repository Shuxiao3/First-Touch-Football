// FOOTBALL CLASSIC, THREE KINDS OF MAN TO A STYLE (v411): every playstyle has three kinds of player in it, and a man's one of
// them, with a little of a second: two of a style at the same rating are told apart by their stats, without anything odd in
// them, and what the style is for is never given away. And a career from before: everyone made again once, yours too, at the
// rating, potential and wage he had, with the perks of your men and of those you've scouted; no Defensive winger, Pacey winger
// or Power forward left in it. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-kinds-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);

// --- the kinds themselves --------------------------------------------------------------------------------------------------------
const t = await K(`(()=>{ const bad=[]; let n=0; for(const k in STYLES) if(!KINDS[k]) bad.push(k+' has none'); for(const k in KINDS) if(!STYLES[k]) bad.push(k+' is no style');
  for(const k in KINDS){ const L=KINDS[k].split('|'), ok=x=>x.split(' ').every(a=>KIND_K[a]); n++; if(L.length!==4) bad.push(k+' '+(L.length-1)+' kinds'); if(L[0]!=='*'&&!ok(L[0])) bad.push(k+' '+L[0]);
    for(const q of L.slice(1)){ const [nm,u,d]=q.split(':'); if(!ok(u)||!ok(d)||u.split(' ').some(x=>d.split(' ').includes(x))) bad.push(k+' '+nm); if(L[0]!=='*'&&d.split(' ').some(x=>L[0].split(' ').includes(x))) bad.push(k+' '+nm+' gives away what it is for'); } }
  return {n,bad,gone:['defwinger','paceywinger','power'].filter(k=>STYLES[k]||STYLE_SHEET[k]||OVR_STY[k])}; })()`);
ok(t.n === 44 && !t.bad.length, 'each of the ' + t.n + ' playstyles has three kinds of man, better at some things and worse at others, none worse at what the style is for' + (t.bad.length ? ': ' + t.bad.join(', ') : ''));
ok(!t.gone.length, 'no Defensive winger, Pacey winger or Power forward' + (t.gone.length ? ': ' + t.gone : ''));

// --- two men of a style, as good as each other -------------------------------------------------------------------------------------
const v = await K(`(()=>{ const kindOf=s=>{ const r=cwMul(s); for(let i=0;i<ALL_STAT_KEYS.length;i++) r(); return Math.min(2,Math.floor(r()*3)); };
  const o={ n:0, off:0, two:0, three:0, pairs:0, odd:{}, core:[], all:[], kinds:[], least:9, leastK:'' };
  for(const s in STYLES){ const S=STYLES[s], ks=S.role==='GK'?ALL_STAT_KEYS:OUT_KEYS, L=[]; for(let i=0;i<240;i++){ const x=madeTo(S.role,[56,68,80][i%3],cwMul(7919*i+13),s); o.n++; if(cwOverall(S.role,x,s)!==[56,68,80][i%3]) o.off++; L.push([x,kindOf(7919*i+13),i%3]); }
    const c=[0,1,2].map(k=>L.filter(q=>q[1]===k).length); if(Math.min(...c)<50) o.kinds.push(s+' '+c);
    if(S.role==='GK') continue;
    for(const [x] of L){ const w=x.curve>Math.max(x.passAcc,x.crossing,x.shotAcc)+1.5?'curve well over his passing, crossing and finishing':S.sub==='CB'&&x.curve>8?'a centre-back with an 8 for curve':S.sub==='CB'&&x.defIQ<4&&x.tackle<4&&x.interceptions<4?'a centre-back who cannot defend':Math.abs(x.speed-x.acceleration)>4?'speed nothing like his acceleration':null; if(w) o.odd[w]=(o.odd[w]||0)+1; }
    let a2=0,a3=0,c2=0; for(let i=0;i+3<L.length;i++){ const [x,a,ta]=L[i],[y,b]=L[i+3]; if(a===b) continue; c2++; const d=ks.map(k=>Math.abs(x[k]-y[k])); a2+=d.filter(z=>z>=2).length; a3+=d.filter(z=>z>=3).length; } o.pairs+=c2; o.two+=a2; o.three+=a3; if(KINDS[s][0]!=='*'&&a2/c2<o.least){ o.least=+(a2/c2).toFixed(1); o.leastK=s; }
    const mean=(f,k)=>{ const q=L.filter(f); return q.reduce((z,[x])=>z+x[k],0)/q.length; }; if(KINDS[s][0]!=='*') for(const k of KINDS[s].split('|')[0].split(' ').map(x=>KIND_K[x])) for(const j of [0,1,2]){ const d=mean(q=>q[1]===j,k)-mean(()=>true,k); if(d<-1) o.core.push(s+' '+k+' '+d.toFixed(1)); } }
  o.two=+(o.two/o.pairs).toFixed(1); o.three=+(o.three/o.pairs).toFixed(1);
  { const S=STYLES.completemid, A=[], B=[]; for(let i=0;i<300;i++){ A.push(madeTo('MID',68,cwMul(31*i+5),'completemid')); B.push(madeTo('MID',68,cwMul(31*i+5),'boxtobox')); } const low=L=>L.reduce((a,x)=>a+Math.min(...OUT_KEYS.filter(k=>OVR_STY.completemid[k]>=3).map(k=>x[k])),0)/L.length; o.all=[low(A).toFixed(1),low(B).toFixed(1)]; }
  return o; })()`);
info(JSON.stringify(v));
ok(v.off === 0, 'every one of ' + v.n + ' men is exactly the rating he was made for');
ok(!v.kinds.length, 'the three kinds of a style are about as common as each other' + (v.kinds.length ? ': ' + v.kinds.join(', ') : ''));
ok(v.two >= 4.3 && v.three >= 1.6, 'two outfield men of a style and a rating, one kind and another: two points or more apart on ' + v.two + ' of their 21 stats (one or two to v410), three or more on ' + v.three + ' (hardly ever)');
ok(v.least >= 2.5, 'and not in one style less than two and a half (' + v.leastK + ' ' + v.least + '), but for the ones with no weak spot');
ok(!v.core.length, 'what a style is for is there in all three kinds' + (v.core.length ? ': ' + v.core.join(', ') : ''));
ok(Object.values(v.odd).reduce((a, x) => a + x, 0) <= v.n * 0.003, 'nothing odd in them: hardly a man whose curve is well over his passing, crossing and finishing, a centre-back who can\'t defend, or the like ' + JSON.stringify(v.odd));
ok(+v.all[0] > +v.all[1], 'a Complete midfielder still has no weak spot: his weakest of what counts ' + v.all[0] + ', a Box-to-box\'s ' + v.all[1]);

// --- a career from before ------------------------------------------------------------------------------------------------------------
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
const c = await K(`(()=>{ const all=d=>[...d.roster.map(p=>[p,'me']),...(d.youth||[]).map(p=>[p,'me']),...d.ac.int.list.map(x=>[x.p,'me']),...d.world.free.map(p=>[p,'free']),...Object.values(d.world.clubs).flatMap(c=>c.players.map(p=>[p,d.kn[p.id]?'known':'ai']))];
  const fresh=JSON.parse(JSON.stringify(CAREER.data)), f0=JSON.stringify(fresh.world)+JSON.stringify(fresh.roster); mgMigrate(fresh); const o={flag:CAREER.data.m411===true,same:JSON.stringify(fresh.world)+JSON.stringify(fresh.roster)===f0};
  const d=JSON.parse(JSON.stringify(CAREER.data)); delete d.m411; d.kn=d.kn||{}; acOf(d); acIntake(d); const AI=Object.values(d.world.clubs).filter(c=>c.id!==d.clubId); AI.slice(0,6).forEach(c=>c.players.forEach(p=>d.kn[p.id]=1));
  // made some other way than now (another man's seed's make), a while of training in them, some older than their best; and men of the styles that are gone, yours among them
  const R=all(d).map(x=>x[0]).filter(p=>!p.star); R.forEach((p,i)=>{ const sd=p.seed; p.seed=(sd+77777)>>>0; delete p.at; delete p.cl; delete p.bs; delete p.pk; devInit(p); p.seed=sd; for(let w=0;w<8;w++) devTick(d,p,{T:0.7,gw:3,M:0.7}); });
  const wid={WM:'defwinger',WNG:'paceywinger',STK:'power'}; let gone=0, mineGone=0; R.forEach((p,i)=>{ const g=wid[p.subRole]; if(g&&p.role!=='GK'&&(i%3===0||d.roster.includes(p)&&!mineGone)){ p.style=g; gone++; if(d.roster.includes(p)) mineGone++; } });
  for(const [p] of all(d)) careerPerks(p); d.roster[1].pkl=['engine'];
  const was=new Map(all(d).map(([p])=>[p.id,JSON.parse(JSON.stringify(p))])), e=JSON.parse(JSON.stringify(d)); mgMigrate(d); mgMigrate(e);
  Object.assign(o,{gone,mineGone,n:0,moved:0,ovr:0,pot:0,wage:0,hid:0,rated:0,left:0,lost:[],cap:0,stars:0,starsN:0,pg:0,twice:JSON.stringify(e.world)===JSON.stringify(d.world)});
  for(const [p,g] of all(d)){ const q=was.get(p.id); if(p.star){ o.starsN++; if(p.at===q.at&&p.ovr===q.ovr) o.stars++; continue; } o.n++; if(p.at!==q.at) o.moved++; if(p.ovr!==q.ovr) o.ovr++; if(p.pot!==Math.max(q.ovr,q.pot)) o.pot++; if(p.wage!==q.wage) o.wage++; if(p.hv!==q.hv||p.seed!==q.seed||p.age!==q.age||(p.pg||'')!==(q.pg||'')||p.mo!==q.mo) o.hid++;
    const at=devUnpack(p.at), cl=devUnpack(p.cl), bs=devUnpack(p.bs); if(cwOverall(p.role,at,p.style)!==p.ovr||cwOverall(p.role,cl,p.style)!==p.pot) o.rated++; if(DEV_KEYS.some(k=>bs[k]<at[k]||bs[k]>cl[k])) o.cap++; if(!STYLES[p.style]||(p.role!=='GK'&&STYLES[p.style].sub!==p.subRole)) o.left++;
    if(g==='me'||g==='known'){ const h=(q.pkl||[]).concat((q.pk||[]).filter(k=>!(q.pkl||[]).includes(k))).slice(0,3), n=careerPerks(p); if(h.some(k=>!n.includes(k))) o.lost.push(p.name); } }
  const s1=JSON.stringify(d.world)+JSON.stringify(d.roster); mgMigrate(d); o.once=JSON.stringify(d.world)+JSON.stringify(d.roster)===s1; return o; })()`);
info('a career from before: ' + JSON.stringify(c));
ok(c.flag && c.same, 'a career begun now has the kinds from the start, and opening it changes nobody');
ok(c.n > 800 && c.moved === c.n && c.stars === c.starsN && c.starsN > 20, 'one from before: every man but the stars made again once, yours and the academy\'s too (' + c.n + ' men, ' + c.starsN + ' stars as they were)');
ok(!c.ovr && !c.pot && !c.wage && !c.rated, 'at the rating, the potential and the wage he had ' + JSON.stringify([c.ovr, c.pot, c.wage, c.rated]));
ok(!c.hid && !c.cap, 'who he is and the way he was going as they were, his best between what he is and what he can be ' + JSON.stringify([c.hid, c.cap]));
ok(!c.lost.length, 'your men and the ones you\'ve scouted keep every perk they had' + (c.lost.length ? ': ' + c.lost.join(', ') : ''));
ok(c.gone > 60 && c.mineGone > 0 && !c.left, c.gone + ' Defensive wingers, Pacey wingers and Power forwards, ' + c.mineGone + ' of them yours: each another style of his position now, as good as he was');
ok(c.twice && c.once, 'the same men every time it\'s opened, and only once');

process.exitCode = rep.finish();
await browser.close();
