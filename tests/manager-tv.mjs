// FOOTBALL CLASSIC, THE TV AUDIENCE (v350): how many watch each game of yours -- the league's usual, times your club's
// draw and the other club's (their fans, global presence and loyalty), times what's on it (a derby, a cup round, a
// playoff, a race late in the season); the TV money half the league's deal (by your place) and half $0.17 a viewer, a
// game at a time, cups too; the TV AUDIENCE sponsor deal, a bonus for every game watched by its mark or more; the
// season's audiences on the Sponsors' TV AUDIENCE tile and the game's on the FUND SUMMARY; no partners, and a career
// from before put right once. On a copy of the game the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-tv-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Riverside');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.on', { timeout: 4000 }).catch(() => {});
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgSave(d); return 1; })()`);

// --- the draw ------------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, t=d.tier, o={fans:d.fans,pres:d.pres,loy:d.loy}, set=x=>{ Object.assign(d,o,x); return tvAudUsual(d); };
  const usual=set({fans:FAN_USUAL[t],pres:PRES_USUAL[t],loy:LOY0}), fans2=set({fans:FAN_USUAL[t]*2,pres:PRES_USUAL[t],loy:LOY0}), pres=set({fans:FAN_USUAL[t],pres:PRES_USUAL[t]+20,loy:LOY0}), loy=set({fans:FAN_USUAL[t],pres:PRES_USUAL[t],loy:65});
  Object.assign(d,o); return { usual, fans2, pres, loy, lg:TV_USUAL[t], none:'sponsorWk' in d, fin:'sponsorWk' in computeFinance(d), m350:d.m350 }; })()`);
info('the draw: ' + JSON.stringify(r));
ok(r.usual === r.lg && r.fans2 > r.usual * 1.3 && r.pres > r.usual * 1.3 && r.loy > r.usual * 1.4, 'a club of the league\'s usual fans, presence and loyalty draws its usual audience (' + r.usual.toLocaleString() + '); twice the fans ' + r.fans2.toLocaleString() + ', 20 points more presence ' + r.pres.toLocaleString() + ', loyalty 65 ' + r.loy.toLocaleString());
ok(!r.none && !r.fin && r.m350 === true, 'a new career: no partners (no sponsorWk, in the save or the week\'s money)');

// --- a league game: its audience and its TV money ---------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; let n=0; while((d.phase!=='league'||!mgNextGame(d)||mgNextGame(d).kind!=='league')&&n++<20) mgForward(d);
  const L=[]; for(let i=0;i<6;i++){ while(d.wday==='mon') mgForward(d); const g=mgNextGame(d); if(!g) break; const fx=tvFixed(d), rep=mgPlayGame(d,null,null); d.press=null;
    if(rep&&rep.mine) L.push({k:g.kind, aud:rep.mine.aud, wkAud:rep.wk.aud, tv:rep.wk.tv, fixed:tvFixed(d), ldg:d.ledger[0].tv, inc:rep.wk.income, sp:rep.wk.sp, gate:rep.wk.gate}); }
  return { L, A:d.tvA, s:d.season }; })()`);
info('six games: ' + JSON.stringify(r.L));
ok(r.L.length >= 5 && r.L.every(g => g.aud > 0 && g.wkAud === g.aud && g.tv === (g.k === 'league' ? g.fixed : 0) + Math.round(g.aud * 0.17) && g.ldg === g.tv && g.inc === g.tv + g.sp + g.gate),
  'each league game: its audience, and the TV the league\'s deal by your place and $0.17 a viewer (' + r.L.map(g => g.aud.toLocaleString() + ' watched, $' + g.tv.toLocaleString()).join('; ') + '); the week\'s income the TV, the sponsors and the gate -- no partners');
ok(r.A && r.A.s === r.s && r.A.n === r.L.length && r.A.last === r.L[r.L.length - 1].aud && r.A.best === Math.max(...r.L.map(g => g.aud)) && r.A.all.length === r.A.n, 'the season\'s audiences kept: ' + r.A.n + ' games, the last ' + r.A.last.toLocaleString() + ', the best ' + r.A.best.toLocaleString());

// --- what's on it -----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, t=d.tier, ids=d.lg[t].ids.filter(id=>id!==d.clubId), A=(o,x)=>tvAud(d,Object.assign({opp:o,competition:'league'},x||{}));
  const by=ids.slice().sort((a,b)=>tvPullOf(d,a)-tvPullOf(d,b)), lo=by[0], hi=by[by.length-1], md0=d.md;
  const T=mgTable(d,t), pos=T.findIndex(r=>r.id===d.clubId)+1, early=A(lo), races=[[1,1],[1,6],[1,9],[1,12],[2,12],[4,5],[4,8]].map(([a,b])=>TV_RACE(a,b));
  d.md=MG_MD; const late=A(lo), race=TV_RACE(t,pos); d.md=md0;
  const out={ lo:A(lo), hi:A(hi), derby:A(lo,{derby:true}), early, late, race, pos,
    races, cup:[0,1,2,3,4,5].map(r=>A(lo,{competition:'cup',cup:'coco',round:r})), fa:A(lo,{competition:'cup',cup:'fashion',round:0}), semi:A(lo,{competition:'playoff semi-final'}), fin:A(lo,{competition:'playoff final'}) };
  // a club from a league above in a cup draws more than one of yours
  const up=d.lg[Math.min(4,t+1)].ids[0]; out.upPull=tvPullOf(d,up); out.loPull=tvPullOf(d,lo);
  return out; })()`);
info('what\'s on it: ' + JSON.stringify(r));
ok(r.hi > r.lo && Math.abs(r.derby / r.lo - 1.5) < 0.01, 'the other club counts: the league\'s smallest draw ' + r.lo.toLocaleString() + ', its biggest ' + r.hi.toLocaleString() + '; the derby half as many again (' + r.derby.toLocaleString() + ')');
ok(r.cup.every((v, i) => i === 0 || v > r.cup[i - 1]) && r.cup[0] > r.lo && r.cup[5] > r.cup[4] * 1.3 && r.fa > r.cup[0] && Math.abs(r.semi / r.lo - 1.6) < 0.01 && Math.abs(r.fin / r.lo - 2.2) < 0.01,
  'a cup tie more the further it goes (' + r.cup.map(v => v.toLocaleString()).join(', ') + ' in the Coco Cup; the Fashion Cup more), a playoff semi-final 1.6 times a league game and its final 2.2');
ok((r.race > 0 ? r.late > r.early : r.late === r.early) && r.races.join() === '0.5,0.3,0,0,0.35,0.3,0', 'late in the season, a game in a race draws more (' + r.pos + 'th: ' + r.early.toLocaleString() + ' early, ' + r.late.toLocaleString() + ' on the last day): half as many again at the top, 30% for promotion, the playoffs or the top four, 35% at the bottom where there\'s a drop (Division 2 has none), mid-table nothing (' + r.races.join(', ') + ')');
ok(r.upPull > r.loPull, 'a club from the league above draws more than any of yours (its pull ' + r.upPull.toFixed(2) + ' against ' + r.loPull.toFixed(2) + ')');

// --- the TV AUDIENCE deal -------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, keep=Object.assign({},SP_MIX[2]); for(const k in SP_MIX[2]) delete SP_MIX[2][k]; SP_MIX[2].tv=1;
  const T=spTermsFor(d,'N',2,10000,Math.random); for(const k in SP_MIX[2]) delete SP_MIX[2][k]; Object.assign(SP_MIX[2],keep);
  const x={sp:{name:'Harbour Town Radio',short:'HTR',sz:2}, wk:10000, t:T.t, until:d.season+1}, m=T.t.x;
  const over=spWeekPay(d,x,{aud:m,opp:1}), under=spWeekPay(d,x,{aud:m-100,opp:1});
  const S=stadOf(d), ads0=S.ads.slice(); S.ads.push(x); const cup=spCupPaid(d,{aud:m+1000,opp:d.lg[d.tier].ids.find(id=>id!==d.clubId)}), cupNo=spCupPaid(d,{aud:m-1000,opp:d.lg[d.tier].ids.find(id=>id!==d.clubId)}); const news=d.news[0]&&d.news[0].t; S.ads=ads0;
  const L=tvAudList(d), n=L.filter(a=>a>=m).length;
  return { t:T.t, over, under, cup, cupNo, news:typeof news==='string'?news:JSON.stringify(d.news[0]), exp:spWeekExp(d,x), expWant:Math.round(T.t.base+T.t.pay*tvOver(d,T.t.x)), played:(d.tvA&&d.tvA.all||[]).length, amt:spAmtTxt(x), body:spTermsBody(d,x,true), name:SP_TERMS.tv.n, risk:SP_RISK[SP_TERMS.tv.risk], share:n/L.length, n, edge:SP_EDGE.tv, mix:SP_MIX.map(z=>z.tv||0) }; })()`);
info('the TV AUDIENCE deal: ' + JSON.stringify(r));
ok(r.t.k === 'tv' && r.t.base === 3500 && r.t.x >= 100 && String(r.t.x).replace(/0+$/, '').length <= 2 && r.share >= 0.25 && r.share <= 0.65 && Math.abs(r.t.pay - Math.round(10000 * (1.15 - 0.35) * 26 / r.n / 10) * 10) <= 10,
  'a TV AUDIENCE offer for a $10,000 place: $3,500 a week and $' + r.t.pay.toLocaleString() + ' for every game watched by ' + r.t.x.toLocaleString() + ' or more -- a mark ' + Math.round(r.share * 100) + '% of your league games reach as things stand, so it comes to about 1.15 times the flat fee');
ok(r.over[0] === r.t.base + r.t.pay && /watching on TV/.test(r.over[1]) && r.under[0] === r.t.base && !r.under[1] && r.cup === r.t.pay && r.cupNo === 0,
  'it pays its bonus for a game at the mark (' + r.over[0].toLocaleString() + ', "' + r.over[1] + '"), not one short of it; a cup tie over it pays the bonus too');
ok(r.exp === r.expWant && r.exp >= r.t.base && r.exp <= r.t.base + r.t.pay && r.name === 'TV AUDIENCE' && r.risk === 'SOME RISK' && r.edge === 1.15 && r.mix.join() === '0,0,2,2,3' && new RegExp('/' + '[0-9.]+[KM]?$').test(r.amt) && /watch on TV, cups too · about [0-9,]+ a league game/.test(r.body),
  'TV AUDIENCE, SOME RISK: about $' + r.exp.toLocaleString() + ' a week as things stand (the base and the bonus times the share of the season\'s ' + r.played + ' games so far at the mark, the fixtures\' once five are played: between the base and the two together); "' + r.amt + '"; "' + r.body + '"; asked by a town firm and up');

// --- the tiles and the fund summary ---------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), T=tvAudTile(d);
  MGUI.money={label:'X', home:true, from:0, inc:0, gate:0, tv:0, pool:0, prize:0, wages:1000, tvAll:20000, aud:43200, sponsors:500, to:0, fans:0, fansNow:loyOf(d), crowd:null};
  moneyShow(d); const c=document.querySelector('#moneyModal .mnCard'), rows=[...c.querySelectorAll('.mnList > .mnRow')].map(r=>r.textContent.replace(/\\s+/g,' ').trim()), hs=[...c.querySelectorAll('.mnList > .mnRow')].map(r=>Math.round(r.getBoundingClientRect().height));
  document.getElementById('moneyModal').classList.remove('on');
  return { tile:T, rows, hs, wk:f.broadcastWk, fixed:tvFixed(d), exp:tvAudExp(d), list:tvAudList(d).length }; })()`);
info('tiles and the fund summary: ' + JSON.stringify(r));
ok(r.tile[0] === 'TV AUDIENCE' && /^[0-9.]+[KM]?$/.test(r.tile[1]) && /Your last game: [0-9,]+ watched/.test(r.tile[2]) && r.wk === r.fixed + Math.round(r.exp * 0.17) && r.list === 26,
  'the Sponsors\' TV AUDIENCE tile (' + r.tile[1] + ': "' + r.tile[2].slice(0, 90) + '..."); a week\'s TV as things stand, the deal and your average league audience (' + r.exp.toLocaleString() + ', from your 26 league games)');
ok(r.rows.some(t => /^The TV · 43,200 watched\+\$20,000$/.test(t)) && !r.rows.some(t => /Partners/.test(t)) && r.hs.slice(0, -1).every(h => h === 24),
  'the FUND SUMMARY: the TV with how many watched on its line (' + r.rows.join(' | ') + '); no partners; every line its 24 px');

// --- a career from before -----------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)); delete d.m350; d.sponsorWk=30000; d.news=[]; mgMigrate(d);
  return { gone:!('sponsorWk' in d), m350:d.m350, news:d.news.map(x=>x.t||x).filter(t=>/partners are gone/.test(String(t))).length }; })()`);
info('a career from before: ' + JSON.stringify(r));
ok(r.gone && r.m350 === true && r.news === 1, 'a career from before v350: its partners gone, once, with a line in the news');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
