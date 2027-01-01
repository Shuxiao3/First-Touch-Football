// FOOTBALL CLASSIC, A DAY AT A TIME (v379): NEXT DAY moves the career one day on, whatever the week -- its date in the top bar,
// games on their Wednesdays and Saturdays, the evening after them, the week's papers on Monday, a bid, a sponsor or the town on a
// day of its own through the week -- and the month's calendar shows it going by: your crest hopping to the next square, the
// games, results and what happened on their days, the sun down and up again over the ground beside it. The date in the top
// bar opens the calendar any time. The blue button runs the days on to the next game or till something needs you. A career
// saved before it, in the middle of a week, goes on from the right day. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-day-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, post: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.lv.market=2; d.lv.club=2; for(const m of document.querySelectorAll('#pileModal,#pressModal,#storyModal')) m.classList.remove('on'); MGUI.noPile=true; mgSave(d); renderHub(); window.S0=JSON.stringify(d); return 1; })()`);
let r;

// --- A SEASON AND A SUMMER, A DAY AT A TIME: no day missed, none twice; every game on its day ------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data=JSON.parse(S0), bad=[], g={wed:0,sat:0}, post={}, early=[]; let days=0, a=absDay(d), wk=d.weeks, seen=new Set(), mons=0, runs=[];
  for(let i=0;i<900&&!(d.season===2&&d.phase==='league');i++){ d.mom=null; d.press=null; for(const p of d.roster){ p.cAsk=null; p.wantsOut=false; }
    if(d.phase==='review'){ mgNewSeason(d); a=absDay(d); wk=d.weeks; continue; }
    if(d.wday!=='mon'){ const x=mgNextGame(d), w=dowOf(d); if(w!==(d.wday==='wed'?2:5)||daysTo(d,x.kind)!==0) bad.push(daySay(dayN(d))+' '+d.wday); g[d.wday]++; mgPlayGame(d,null,null,true); if(d.phase!=='review'&&(absDay(d)!==a||d.wday!=='mon'||d.gd!==w)) bad.push('after '+daySay(dayN(d))); continue; }
    const held=(d.post||[]).map(p=>p.x.k); mgDay(d); if(d.phase==='review') continue; days++; const b=absDay(d), w=dowOf(d);
    if(b!==a+1) bad.push(daySay(absAt(a).n)+' to '+daySay(absAt(b).n)); a=b; if(!w){ mons++; if(d.weeks!==wk+1) bad.push('week '+d.weeks); wk=d.weeks; } else if(d.weeks!==wk) bad.push('week in a week');
    for(const x of (d.pile&&d.pile.list)||[]) if(x.id&&POST_K.has(x.k)&&!seen.has(x.id)){ seen.add(x.id); post[w]=(post[w]||0)+1; }
    for(const p of d.post||[]) if(p.x.k==='offer'&&(d.offers||[]).some(o=>o.id===p.o.id)) early.push(p.x.k); }
  return { bad:bad.slice(0,6), n:bad.length, g, days, mons, post, early:early.length, end:mgPhaseLabel(d) }; })()`);
info(JSON.stringify(r));
ok(r.n === 0 && r.g.sat >= 26 && r.days >= 360 && r.mons >= 51, 'a year walked: ' + r.days + ' days, each the one after the last, a new week every Monday; ' + r.g.sat + ' Saturday games, each played on its day, that evening after it' + (r.n ? ' -- ' + r.bad.join(' | ') : ''));
const wkd = [1, 2, 3, 4].reduce((t, k) => t + (r.post[k] || 0), 0);
ok(wkd >= 5 && !r.post[5] && !r.post[6] && r.early === 0, 'bids, sponsors, loans and the town come on days of their own, Monday to Friday, and aren\'t seen before (by weekday: ' + JSON.stringify(r.post) + ')');

// --- THE DAY'S BUTTON AND THE BLUE ONE -----------------------------------------------------------------------------------------------------------
const hub = () => page.evaluate(() => ({ top: document.getElementById('chPhase').textContent, play: (document.querySelector('#chBottom .chPlay') || {}).textContent, cal: document.getElementById('calPane').className, sky: document.getElementById('cpDay').classList.contains('on') }));
const to = f => K(`(()=>{ const d=CAREER.data=JSON.parse(S0), f=${f}; for(let i=0;i<400&&!f(d);i++){ if(d.wday!=='mon') mgPlayGame(d,null,null,true); else mgDay(d); } d.press=null; d.night=null; d.mom=null; d.pile=null; d.post=[]; d.offers=[]; MGUI.money=null; calShut(); mgSave(d); renderHub(); return absDay(d); })()`);
let a0 = await to(`d=>d.phase==='league'&&d.md===4&&dowOf(d)===1`);
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(250);
const mid = await page.evaluate(() => { const c = document.querySelector('#calPane'), g = c.querySelector('.calG').getBoundingClientRect(), w = c.querySelector('.calW').getBoundingClientRect(); return { on: c.classList.contains('on'), run: c.classList.contains('run'), month: c.querySelector('.calHd b').textContent, heads: getComputedStyle(c.querySelector('[data-cal="x"]')).visibility + getComputedStyle(c.querySelector('[data-cal="x"]')).display, in: w.left >= g.left - 1 && w.right <= g.right + 1, sky: document.getElementById('cpDay').classList.contains('on') }; });
await page.waitForTimeout(1500);
const land = await K(`(()=>{ const c=document.querySelector('#calPane .cd.at'), w=document.querySelector('#calPane .calW').getBoundingClientRect(), R=c.getBoundingClientRect(); return { a:+c.dataset.a, now:absDay(CAREER.data), off:Math.round(Math.abs(w.left-R.left)+Math.abs(w.top-R.top)), say:document.getElementById('cpDayT').textContent }; })()`);
await page.waitForTimeout(900); let h = await hub();
info(JSON.stringify({ mid, land, h }));
ok(mid.on && mid.run && mid.sky && mid.in && /October/i.test(mid.month) && land.a === land.now && land.now === a0 + 1 && land.off <= 3 && land.say === 'Wed 14 Oct' && !/\bon\b/.test(h.cal) && !h.sky && /^Wed 14 Oct/.test(h.top),
  'NEXT DAY: October\'s calendar with the sky beside it, your crest from the 13th to the 14th; then the hub again, ' + h.top);
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(300); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(300); h = await hub();
const two = await K('absDay(CAREER.data)');
ok(two === a0 + 3 && h.sky && /\bon\b/.test(h.cal), 'pressed again while it plays: that day done, and the next under way, the calendar still up (' + (two - a0) + ' days on)');
await page.keyboard.press('Escape'); await page.waitForTimeout(400); h = await hub();
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(250); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(2500); h = await hub();
ok(/^Sat 17 Oct/.test(h.top) && /PLAY/.test(h.play), 'a hurried press doesn\'t start the game when the day turns out to be Saturday: ' + h.top + ', ' + h.play.trim());
a0 = await to(`d=>d.phase==='league'&&d.md===4&&dowOf(d)===0`);
await page.click('#chBottom [data-mg="week"]'); await page.waitForTimeout(4200); h = await hub();
ok(/^Sat 17 Oct/.test(h.top) && /PLAY/.test(h.play) && !h.sky && !/\bon\b/.test(h.cal), 'the blue button runs the days on to Saturday\'s game: ' + h.top);
// (a bid on the Tuesday stops it there)
await to(`d=>d.phase==='league'&&d.md===4&&dowOf(d)===0`);
const bid = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(x=>x.role!=='GK'), c=mgAiClubs(d)[3]; d.post=[{on:2,x:{id:(d.pileSeq=(d.pileSeq||0)+1),k:'offer',oid:9999,fresh:true},o:{id:9999,pid:p.id,club:c.id,fee:62000,wk:d.wkN},n:'x'}]; mgSave(d); return p.name; })()`);
await page.click('#chBottom [data-mg="week"]'); await page.waitForTimeout(2900); h = await hub(); const note = await page.textContent('#chNote');
r = await K(`(()=>{ const d=CAREER.data; return { offer:d.offers.some(o=>o.id===9999), left:pileLeft(d).map(x=>x.k).join(), cal:(d.cal||[]).filter(x=>x[0]===absDay(d)).map(x=>x[1]).join() }; })()`);
ok(/^Wed 14 Oct/.test(h.top) && r.offer && /offer/.test(r.left) && /offer/.test(r.cal) && note.includes(bid), 'a bid on the Wednesday stops them there: ' + h.top + ', "' + note + '", in the papers and on the calendar');

// --- THE SKY BESIDE IT (v409): the Stadium page's ground, by day and by night ----------------------------------------------------------------------
{ const s = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), keep=JSON.stringify(d.stadium), el=document.getElementById('cpDay'), cv=document.getElementById('cpDayCv'), g=cv.getContext('2d'), out={}; el.classList.add('on');
    const at=th=>{ daySky(d,cv,el)(th,5000); return g.getImageData(0,0,cv.width,cv.height).data; }, lum=(p,x0,y0,x1,y1)=>{ let t=0, n=0; for(let y=Math.round(y0*cv.height);y<y1*cv.height;y++) for(let x=Math.round(x0*cv.width);x<x1*cv.width;x++){ const i=(y*cv.width+x)*4; t+=p[i]*.3+p[i+1]*.59+p[i+2]*.11; n++; } return Math.round(t/n); }, diff=(a,b)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) n++; return n; };
    const all=lv=>{ S.lvl=lv; S.work=[]; S.got={}; for(const p of PARTS) if(p.lv<=lv&&p.k!=='terr') S.got[p.id]=1; };
    out.lv=[1,2,3,4,5].map(lv=>{ all(lv); const a=at(0), b=at(Math.PI), c=at(Math.PI/2), w=parseFloat(cv.style.width)*devicePixelRatio/cv.width; return { noon:lum(a,0,0,1,1), night:lum(b,0,0,1,1), pitch:lum(b,.42,.52,.58,.66), sky:lum(b,0,0,1,.15), set:diff(a,c)/cv.width/cv.height, dot:+w.toFixed(3), covers:cv.width*w>=el.clientWidth*devicePixelRatio-.01&&cv.height*w>=el.clientHeight*devicePixelRatio-.01 }; });
    all(2); const full=at(0); for(const p of PARTS) if(p.st==='E') delete S.got[p.id]; const less=at(0); out.built=diff(full,less); S.work=[{k:'part',id:'E2',from:absDay(d)-7,to:absDay(d)+7}]; out.work=diff(less,at(0));
    d.stadium=JSON.parse(keep); el.classList.remove('on'); return out; })()`);
  info(JSON.stringify(s));
  ok(s.lv.every(x => x.night < x.noon * .62 && x.sky < 45 && x.set > .6) && s.lv[0].pitch < 70 && s.lv.slice(1).every(x => x.pitch > s.lv[0].pitch * 1.6),
    'the ground from the air by day and by night at every level: ' + s.lv.map(x => x.noon + '/' + x.night).join(', ') + ' bright; floodlights on the pitch from level 2 (' + s.lv.map(x => x.pitch).join(', ') + ')');
  ok(s.lv.every(x => x.covers && Math.abs(x.dot - Math.round(x.dot)) < .01) && s.built > 300 && s.work > 100, 'a dot is a whole number of the screen\'s (' + s.lv.map(x => x.dot).join(', ') + '), the box full; a stand that\'s built shows (' + s.built + ' dots of it), and builders at work (' + s.work + ')'); }

// --- THE CALENDAR ANY TIME ---------------------------------------------------------------------------------------------------------------------
await to(`d=>d.phase==='league'&&d.md===8&&dowOf(d)===2`);
await page.click('[data-hub="cal"]'); await page.waitForTimeout(150);
const cal = () => K(`(()=>{ const c=document.getElementById('calPane'), G=c.querySelector('.calG').getBoundingClientRect(), D=[...c.querySelectorAll('.cd')]; return { on:c.classList.contains('on')&&!c.classList.contains('run'), month:c.querySelector('.calHd b').textContent, n:D.length, own:D.filter(x=>!x.classList.contains('o')).length, at:(c.querySelector('.cd.at .cdN')||{}).textContent, games:D.filter(x=>x.classList.contains('g')&&!x.classList.contains('o')).map(x=>x.dataset.xpl), bad:/undefined|NaN|null/.test(c.textContent+[...c.querySelectorAll('[data-xpl]')].map(x=>x.dataset.xpl).join()), out:D.filter(x=>{ const b=x.getBoundingClientRect(); return b.right>G.right+1||b.bottom>G.bottom+1||[...x.querySelectorAll('.cdE > *')].some(e=>{ const m=e.getBoundingClientRect(); return m.right>b.right+1||m.left<b.left-1; }); }).length, small:Math.min(...[...c.querySelectorAll('.cdN')].map(x=>parseFloat(getComputedStyle(x).fontSize))) }; })()`);
let c = await cal(); info(JSON.stringify(c));
ok(c.on && /November/i.test(c.month) && c.own === 30 && c.at === '18' && !c.bad && !c.out && c.games.length === 3 && c.games[0].startsWith('Sat 14 Nov: Matchday 8') && /\d–\d(\.|$)/.test(c.games[0]) && /^Sat 21 Nov: Matchday 9/.test(c.games[1]) && !/\d–\d/.test(c.games[1]),
  'the date in the top bar opens the month: today marked (' + c.at + '), the games on their Saturdays, the one played with its score ("' + c.games[0] + '"), none in the week off, nothing out of its square');
await page.click('#calPane [data-cal="prev"]'); await page.waitForTimeout(80); const prev = await cal();
for(let i = 0; i < 3; i++){ await page.click('#calPane [data-cal="next"]'); await page.waitForTimeout(60); } const jan = await cal(); info(JSON.stringify([prev, jan]));
ok(/October/i.test(prev.month) && prev.games.length === 5 && prev.games.every(x => /\d–\d(\.|$)/.test(x)) && /January/i.test(jan.month) && jan.games.length === 4 && !jan.bad && !jan.out, 'the arrows turn the months: October\'s five games and their scores; January\'s ' + jan.games.length + ', from the 9th after the winter break');
await page.click('#calPane [data-cal="x"]'); await page.waitForTimeout(80); const shut = await cal(); await page.click('[data-hub="cal"]'); await page.waitForTimeout(80); await page.keyboard.press('Escape'); await page.waitForTimeout(80); const esc = await cal();
ok(!shut.on && !esc.on && await page.evaluate(() => document.getElementById('careerHub').classList.contains('show')), 'its ✕ or Escape closes it, still on the hub');

// --- EVERY MONTH OF THE YEAR, AND EVERY SCREEN ------------------------------------------------------------------------------------------------
const sz = []; for(const [w, hh] of [[667, 375], [844, 390], [932, 430], [1280, 720]]){ await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(120);
  sz.push(await K(`(()=>{ const d=CAREER.data=JSON.parse(S0); renderHub(); calOpen(d); for(let i=0;i<14;i++){ const pv=document.querySelector('#calPane [data-cal="prev"]'); if(pv.disabled) break; pv.click(); } const bad=[], names=[]; for(let i=0;i<16;i++){ const c=document.getElementById('calPane'), P=c.getBoundingClientRect(); names.push(c.querySelector('.calHd b').textContent); if(/undefined|NaN/.test(c.textContent+[...c.querySelectorAll('[data-xpl]')].map(x=>x.dataset.xpl).join())) bad.push('text'); if(P.bottom>innerHeight||P.right>innerWidth) bad.push('pane');
    for(const x of c.querySelectorAll('.cd')){ const b=x.getBoundingClientRect(), e=x.querySelector('.cdE'), E=e.firstElementChild&&e.firstElementChild.getBoundingClientRect(); if(b.bottom>P.bottom||b.right>P.right) bad.push('square'); if(E&&E.width&&(E.bottom>b.bottom+1||E.left<b.left-1||E.right>b.right+1)) bad.push('mark '+x.dataset.xpl); }
    const nx=c.querySelector('[data-cal="next"]'); if(nx.disabled) break; nx.click(); } calShut(); return { names, bad:bad.slice(0,3), n:bad.length }; })()`)); }
info(JSON.stringify(sz[0]));
ok(sz.every(x => x.n === 0) && new Set(sz[0].names).size >= 12, 'every month of the season\'s year, at four sizes of screen: nothing out of its square (' + sz[0].names.join(' ') + ')');
await page.setViewportSize({ width: 844, height: 390 });

// --- A CAREER SAVED BEFORE, IN THE MIDDLE OF A WEEK -------------------------------------------------------------------------------------------
r = await K(`(()=>{ const old=(f)=>{ const d=JSON.parse(S0); for(let i=0;i<300&&!f(d);i++){ if(d.wday!=='mon') mgPlayGame(d,null,null,true); else mgDay(d); } for(const k of ['dow','gd','gwk','post','cal']) delete d[k]; const o=JSON.parse(JSON.stringify(d)); mgMigrate(o); CAREER.data=o; calShut(); renderHub(); const was=mgPhaseLabel(o); if(o.wday==='mon') mgDay(o); else mgPlayGame(o,null,null,true); const next=mgPhaseLabel(o); for(let i=0;i<9;i++){ if(o.wday!=='mon') mgPlayGame(o,null,null,true); else mgDay(o); } o.press=null; calOpen(o); const t=/undefined|NaN/.test(document.getElementById('calPane').textContent+[...document.getElementById('calPane').querySelectorAll('[data-xpl]')].map(x=>x.dataset.xpl).join()); calShut(); return [was,next,mgPhaseLabel(o),t]; };
  return [old(d=>d.phase==='league'&&d.md===3&&d.wday==='sat'), old(d=>d.phase==='league'&&d.md===3&&dowOf(d)===0), old(d=>d.phase==='winter'&&d.md===13&&dowOf(d)===0)]; })()`);
info(JSON.stringify(r));
ok(r[0][0] === 'Week 4 of 52 · Sat 10 Oct' && r[0][1] === 'Week 4 of 52 · Sat 10 Oct' && r[1][0] === 'Week 4 of 52 · Mon 5 Oct' && r[1][1] === 'Week 4 of 52 · Tue 6 Oct' && /Winter break · week 15 of 52 · Mon 21 Dec/.test(r[2][0]) && r.every(x => !x[3]),
  'a career saved before it goes on from the right day: ' + r.map(x => x[0].split('· ').pop() + ' → ' + x[2].split('· ').pop()).join(', '));

rep.finish() && process.exitCode === undefined && (process.exitCode = 1);
await browser.close();
