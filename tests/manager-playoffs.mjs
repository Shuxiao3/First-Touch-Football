// FOOTBALL CLASSIC, THE PLAYOFFS (v384): the top two go up; 3rd, 4th and 5th play for one more place. 4th v 5th at 4th's
// ground on the first Saturday, the winner at 3rd's the Saturday after, and that game's winner goes up. 3rd sits the first
// Saturday out: the days run on, the other game is played without you, and the hub has the two it could be till then. The
// table marks 3rd to 5th, 6th's season is over. A save already in the old playoffs (3rd v 6th, 4th v 5th) plays them out.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-po-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, nights: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s), SH = process.env.SHOTS;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
// the league over, you finished in place pos (every game won by the higher of the two)
await K(`(()=>{ window.__nightOff=true; window.__momOff=true; const d0=CAREER.data; d0.story={vet:2,kid:2,phone:2}; mgStoryShow(d0); MGUI.noPile=true; pileHide(); window.S0=JSON.stringify(d0);
  window.ended=pos=>{ const d=CAREER.data=JSON.parse(S0), id=d.clubId; d.phase='league'; d.md=26; d.mw=26; d.wday='mon'; d.dow=0; d.gd=null; d.po=null; d.night=null; d.pile=null;
    for(const t of [1,2,3,4]){ const pw=d.div[t].filter(x=>x!==id); if(t===d.tier) pw.splice(pos-1,0,id); d.lg[t].fx.forEach(day=>day.forEach(m=>{ const a=pw.indexOf(m[0]), b=pw.indexOf(m[1]); m[2]=a<b?1:0; m[3]=a<b?0:1; })); }
    mgStartPlayoffs(d); mgSave(d); return d; };
  window.quiet=d=>{ d.pile=null; d.press=null; d.offers=[]; d.bbo=null; d.mom=null; MGUI.money=null; pileHide(); };
  return 1; })()`);

// --- WHO PLAYS WHOM ------------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const o={}; for(const pos of [1,2,3,4,5,6,7]){ const d=ended(pos), T=mgTable(d,1).map(x=>x.id), P=d.po&&d.po[1], g=mgNextGame(d); o[pos]={pos:mgPos(d),phase:d.phase,wait:poWait(d),g:g&&[g.label,g.home,T.indexOf(g.opp)+1],P:P&&[P.seeds.length,T.indexOf(P.bye)+1,P.semis.length,T.indexOf(P.semis[0][0])+1,T.indexOf(P.semis[0][1])+1],up:d.review&&d.review.up,res:d.review&&d.review.result}; } return o; })()`);
info(JSON.stringify(r));
ok([3, 4, 5].every(p => r[p].P.join() === '3,3,1,4,5' && r[p].phase === 'playoffs'), 'three of them: 4th at home to 5th, 3rd waiting');
ok(r[3].wait && !r[3].g && r[4].g.join() === 'Playoff semi-final,true,5' && r[5].g.join() === 'Playoff semi-final,false,4', '4th and 5th play the first Saturday; 3rd has no game yet');
ok([1, 2].every(p => r[p].phase === 'review' && r[p].up) && [6, 7].every(p => r[p].phase === 'review' && !r[p].up && r[p].res === 'STAYED UP'), 'the top two are up, 6th and below are done: ' + r[6].res);

// --- 3RD: A SATURDAY WITHOUT A GAME, THE FINAL AT HOME A WEEK LATER -------------------------------------------------------------------------
r = await K(`(()=>{ const d=ended(3), L=[]; quiet(d); let n=0; const b0=d.budget, at=()=>[yrWeek(d),ywOf(d),dowOf(d),d.wday,d.poRound,absDay(d)]; L.push(at());
  const h0=hubNext(d), txt=()=>{ renderHub(); return document.getElementById('chNextB').innerText.replace(/\\s+/g,' '); }; const t0=txt(), w0=mgForwardWord(d); let night=null, t1=null;
  while(!mgNextGame(d)||d.wday==='mon'){ if(++n>16) break; mgDay(d); quiet(d); L.push(at()); if(d.poRound===1&&!night){ night=d.night&&{...d.night}; t1=txt(); } }
  const g=mgNextGame(d), P=d.po[1]; return {L,h0,t0,w0,t1,night,n,g,P,me:d.clubId,semi:[d.world.clubs[P.semis[0][0]].code,d.world.clubs[P.semis[0][1]].code],opp:mgNameOf(d,P.semis[0][P.semis[0][4]]),paid:d.budget-b0,news:d.news.slice(0,12).map(x=>x.t||x[1]||x)}; })()`);
info(JSON.stringify({ L: r.L.map(x => x.join('/')).join(' '), h0: r.h0, t0: r.t0, t1: r.t1, night: r.night, g: r.g, w0: r.w0 }));
ok(r.L.every((x, i) => !i || x[5] === r.L[i - 1][5] + 1) && r.n === 12, 'twelve days, one a press, every date once: a week and a Saturday (' + r.n + ')');
ok(r.L[5].join().startsWith('32,31,5,mon,1') && r.L[7].join().startsWith('32,32,0,mon,1') && r.L[12].join().startsWith('32,32,5,sat,1'), 'the other game on the Saturday of week 31, yours on the Saturday of week 32');
ok(r.g.label === 'Playoff final' && r.g.home && r.P.semis[0][2] != null && r.P.final[0] === r.me && r.P.final[1] === r.P.semis[0][r.P.semis[0][4]], 'the final: you at home to the winner of 4th and 5th');
ok(r.h0.or.length === 2 && r.semi.every(c => r.t0.includes(c)) && /final/i.test(r.t0) && r.w0 === 'NEXT DAY', 'the hub while you wait: the final, and the two it could be (' + r.t0 + ')');
ok(r.t1.includes(r.opp) && r.night && r.night.k === 'po' && r.night.r === 0, 'then it\'s ' + r.opp + ', and the bracket plays');
ok(JSON.stringify(r.news).includes('Playoff semi-final'), 'the result is in the news');
ok(r.paid === 0, 'no game, no gate and no wages, like a week off');
for(const win of [true, false]){ r = await K(`(()=>{ const d=ended(3); let n=0; while(!mgNextGame(d)||d.wday==='mon'){ if(++n>16) break; mgDay(d); quiet(d); } mgPlayGame(d,${win ? '[2,1]' : '[0,1]'},[]); quiet(d); let k=0; const D=[]; if(d.phase!=='review') for(;k<9&&d.phase!=='review';k++) mgDay(d);
    const me=d.review; mgNewSeason(d); return { up:me.up, res:me.result, tier:d.tier, wk:yrWeek(d), day:d.day, ups:d.div[2].filter(x=>JSON.parse(S0).div[1].includes(x)).length }; })()`);
  ok(r.up === win && r.tier === (win ? 2 : 1) && r.ups === 3 && r.wk === 33 && (win || r.res === 'LOST IN THE PLAYOFFS'), (win ? 'won: up a division' : 'lost: ' + r.res) + '; three go up; the off-season from week 33'); }

// --- 4TH AND 5TH ------------------------------------------------------------------------------------------------------------------------
for(const pos of [4, 5]){ r = await K(`(()=>{ const out={}; for(const w of [0,1]){ const d=ended(${pos}); let n=0; const go=()=>{ while(d.wday==='mon'&&n++<20){ mgDay(d); quiet(d); } }; go(); const home=mgNextGame(d).home, T=mgTable(d,1).map(x=>x.id); mgPlayGame(d,w?[3,0]:[0,3],[]); quiet(d);
    if(!w){ let k=0; while(d.phase!=='review'&&k++<9) mgDay(d); out.lost=[d.phase,d.review.result,d.review.up]; continue; }
    out.home=home; go(); const g=mgNextGame(d); out.fin=[g.label,g.home,T.indexOf(g.opp)+1,yrWeek(d),dowOf(d)]; mgPlayGame(d,[1,0],[]); quiet(d); let k=0; while(d.phase!=='review'&&k++<9) mgDay(d); out.won=[d.review.up,d.po[1].winner===d.clubId]; } return out; })()`);
  ok(r.home === (pos === 4) && r.lost.join() === 'review,LOST IN THE PLAYOFFS,false' && r.fin.join() === 'Playoff final,false,3,32,5' && r.won.join() === 'true,true', ordinal(pos) + ': ' + (pos === 4 ? 'at home' : 'away') + ' first; lose and it\'s over, win and it\'s the final at 3rd\'s ground a week later, for a place up'); }
function ordinal(n){ return n + 'th'; }

// --- THE TABLE AND THE WORDS ----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=ended(4); d.phase='league'; const h=document.createElement('div'); h.innerHTML=mgTableHtml(d,1); const z=[...h.querySelectorAll('tr')].map(x=>x.className); return { z, t:h.innerHTML }; })()`);
ok(r.z.filter(c => /\bpo\b/.test(c)).length === 3 && /4th plays 5th, and the winner plays 3rd/.test(r.t), 'the table marks three places, and says who plays whom');

// --- A SAVE ALREADY IN THE OLD PLAYOFFS ---------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=ended(4), T=mgTable(d,1).map(x=>x.id); for(const t of [1,2,3]){ const s=mgTable(d,t).slice(2,6).map(x=>x.id); d.po[t]={seeds:s,semis:[[s[0],s[3],null,null,null],[s[1],s[2],null,null,null]],final:null,winner:null}; }
  let n=0; const go=()=>{ while(d.wday==='mon'&&n++<20){ mgDay(d); quiet(d); } }; go(); const g=mgNextGame(d); mgPlayGame(d,[2,0],[]); quiet(d); renderHub(); brOpen('po',false); const tx=document.querySelector('#brPane .brStage').innerText; brClose(true); go(); const f=mgNextGame(d); mgPlayGame(d,[1,0],[]); quiet(d); let k=0; while(d.phase!=='review'&&k++<9) mgDay(d);
  return { a:[g.label,g.home,T.indexOf(g.opp)+1], b:[f.label,[3,6].includes(T.indexOf(f.opp)+1)], up:d.review.up, all:d.po[1].seeds.every(x=>tx.includes(d.world.clubs[x].code)||tx.includes(mgNameOf(d,x).split(' ')[0])) }; })()`);
ok(r.all && r.a.join() === 'Playoff semi-final,true,5' && r.b.join() === 'Playoff final,true' && r.up, 'a save in the middle of the old ones: 4th v 5th, then 3rd or 6th, and up');

// --- THE BRACKET, ON A PHONE ------------------------------------------------------------------------------------------------------------------
const VP = [[844, 390], [667, 375], [740, 360], [1180, 820]];
for(const [w, h] of VP){ await page.setViewportSize({ width: w, height: h });
  for(const [pos, step] of [[3, 0], [3, 1], [5, 1]]){ const o = await K(`(()=>{ const d=ended(${pos}); let n=0; if(${step}){ if(${pos}===3){ while(d.poRound===0&&n++<9){ mgDay(d); quiet(d); } } else { while(d.wday==='mon'&&n++<9){ mgDay(d); quiet(d); } mgPlayGame(d,[2,1],[]); } } quiet(d); renderHub(); brOpen('po',false); return 1; })()`); await page.waitForTimeout(60);
    const s = await page.evaluate(() => { const st = document.querySelector('#brPane .brStage'), R = st.getBoundingClientRect(), T = [...st.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.textContent.trim() || e.tagName === 'IMG' || e.tagName === 'CANVAS')).map(e => e.getBoundingClientRect()).filter(q => q.width);
      return { text: st.innerText.replace(/\s+/g, ' '), out: T.filter(q => q.left < R.left - 1 || q.right > R.right + 1 || q.top < R.top - 1 || q.bottom > R.bottom + 1).length, tabs: document.querySelectorAll('#brPane [data-k="po"]').length }; });
    ok(s.out === 0 && /Harbour/i.test(s.text), `${w}x${h}, ${pos === 3 ? '3rd' : pos + 'th'}, ${step ? 'after' : 'before'} the first game: the bracket inside its pane`); if(SH) await page.screenshot({ path: `${SH}/po-${w}-${pos}-${step}.png` });
    await K(`(()=>{ brClose(true); renderHub(); return 1; })()`); await page.waitForTimeout(40); if(SH) await page.screenshot({ path: `${SH}/hub-${w}-${pos}-${step}.png` });
    const c = await page.evaluate(() => { const b = document.getElementById('chNextB'), R = b.getBoundingClientRect(); return [...b.querySelectorAll('.ngC, .ngC b, .ngC i, .ngC img')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.left < R.left - 1 || q.right > R.right + 1 || q.bottom > R.bottom + 1 || e.scrollWidth > e.clientWidth + 1); }).length; });
    ok(c === 0, `${w}x${h}, ${pos === 3 ? '3rd' : pos + 'th'}, ${step ? 'after' : 'before'}: the hub's next game fits`); } }

// --- THE CALENDAR WHILE YOU WAIT ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=ended(3), G=calGames(d); return Object.entries(G).map(([a,g])=>[+a-absDay(d),g.n,!!g.tbd]).filter(x=>x[0]>=0&&x[0]<20); })()`);
ok(JSON.stringify(r) === '[[12,"Playoff final",true]]', 'the calendar: the final on its Saturday, nobody named yet (' + JSON.stringify(r) + ')');

process.exitCode = rep.finish();
await browser.close();
