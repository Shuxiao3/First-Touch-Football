// AFTER THE MATCH (v375): the STADIUM SUMMARY and the FUND SUMMARY, one moving page under the hub's top bar. The whole
// ground from above, every stand it could ever have, the built ones lit and their seats in the colour of who sat there;
// who came, told apart without touching how many or what they paid; the money into the budget, the top bar's with it, and
// nothing about what it could buy; SKIP, AGAIN, CONTINUE; an away game; and that it fits, nothing cut short, from a small
// phone up. On a copy of the game the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-after-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep, errs = []; page.on('pageerror', e => errs.push(e.message));
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Riverside');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await K(`(()=>{ window.__momOff=true; window.__pwOff=true; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); return d.phase; })()`);

// a game of yours, played to this score, and back at the club: the after-match page up. lv: the ground built out to that level
const PG = `['storyModal','pileModal','pressModal','trainModal']`;
const after = ({ home, you, them, lv = 0, fans = 0, cup = false, pre = '' }) => K(`(()=>{ const d=CAREER.data; for(const id of ${PG}){ const m=document.getElementById(id); if(m) m.classList.remove('on'); } document.getElementById('moneyModal').classList.remove('on'); aftEnd(); d.press=null;
  if(${lv}){ d.stadium.lvl=${lv}; d.stadium.got={}; PARTS.filter(p=>p.lv<=${lv}&&p.k!=='terr').forEach(p=>{ d.stadium.got[p.id]=1; }); } if(${fans}) d.fans=${fans}; ${pre}
  let g; for(let i=0;i<30;i++){ g=mgNextGame(d); if(!g){ mgNextWeek(d); continue; } if(${cup}?g.kind==='cup':g.kind==='league'&&!!g.home===${!!home}) break; mgPlayGame(d,null,null); d.press=null; }
  if(d.wday==='mon') mgForward(d); mgFitXI(d); ensureLineup(d); g=mgNextGame(d); MGUI.money=null; renderHub(); const t0=d.budget;
  scoreG=${you}; scoreR=${them}; goalLog.length=0; finishCareerMatch({opp:g.opp,home:g.home,kind:g.kind}); document.getElementById('matchReport').style.display='none'; renderHub();
  const M=AFT&&AFT.M; return { up:mgUpOn('moneyModal'), kind:g.kind, home:!!g.home, was:t0, to:Math.round(d.ledger[0].budget),   /* (the books as this game closed: the month's shirts come on the Monday, with their own paper) */ M:M&&{from:M.from,to:M.to,gate:M.gate}, att:M&&M.crowd&&M.crowd.att, cap:M&&M.crowd&&M.crowd.cap, who:M&&M.crowd&&M.crowd.who }; })()`);
const go = async () => { await page.click('#moneyModal [data-mn="go"]'); await page.waitForTimeout(60); };
const see = () => K(`(()=>{ const c=document.querySelector('#moneyModal.on .mnCard'); if(!c) return null; const num=t=>(/−/.test(t)?-1:1)*(+t.replace(/[^0-9]/g,'')), $=k=>c.querySelector('[data-a="'+k+'"]'), T=k=>$(k)?$(k).textContent:null;
  return { title:c.querySelector('.mnTitle').textContent, go:c.querySelector('[data-mn="go"]').textContent.trim(), again:!c.querySelector('[data-mn="again"]').hidden, run:AFT.run, t:AFT.t, pct:T('pct'), word:T('word'), who:[...c.querySelectorAll('.amRow')].map(r=>num(r.children[2].textContent)), gate:$('gate')?num(T('gate')):null,
    cards:[...c.querySelectorAll('.amCard')].map(r=>[r.children[0].textContent,num(r.children[1].textContent)]), bud:num(T('bud')), top:document.getElementById('chBudget').textContent, bars:c.querySelectorAll('.amBars rect').length, stamp:$('stamp')?$('stamp').getAttribute('opacity'):null, text:c.innerText.replace(/\\s+/g,' ') }; })()`);
const ground = () => K(`(()=>{ const c=document.querySelector('#moneyModal .amGr svg'), S=stadOf(CAREER.data), G=AFT.G, col={}; for(const p of c.querySelectorAll('[data-a="seats"] path')) col[p.getAttribute('fill')]=(col[p.getAttribute('fill')]||0)+(p.getAttribute('d').match(/M/g)||[]).length;
  return { all:[...c.querySelectorAll('.amSt')].map(r=>r.dataset.st).join(), lit:[...c.querySelectorAll('.amSt.on')].map(r=>r.dataset.st).join(), want:G_SPOTS.filter(k=>['N','S','E','W'].includes(k)?gBuilt(S,k):cornerHas(S,k)).join(), col, seats:AFT.seats.length }; })()`);

// --- a home win on the first ground: the two bleachers lit, the rest of the ground standing empty -----------------------------
let g = await after({ home: true, you: 2, them: 1, fans: 11500, pre: `d.stadium.got=Object.assign(d.stadium.got||{},{S1:1});` }), s = await see(), gr = await ground();
info('a home win: ' + JSON.stringify(g)); info(JSON.stringify(s)); info(JSON.stringify(gr));
ok(g.up && s.title === 'STADIUM SUMMARY' && gr.all === 'NW,N,NE,W,E,SW,S,SE' && gr.lit === 'N,S', 'the whole ground from above, all eight places a stand can stand, the ones that are built lit: ' + gr.lit);
const sh = c => (gr.col[c] || 0) / gr.seats;
ok(g.who.y + g.who.n + g.who.t === g.att && g.who.t > 0 && g.who.n > 0 && [['#2fb06f', 'y'], ['#b58bea', 'n'], ['#6fc3ef', 't']].every(([c, k]) => Math.abs(sh(c) - g.who[k] / g.cap) < 0.02),
  'who came adds up to the crowd (' + g.att + '), and the seats are filled in their colours in those shares: yours ' + g.who.y + ', neutrals ' + g.who.n + ', theirs ' + g.who.t);
ok(s.who.join() === [g.who.y, g.who.n, g.who.t, g.cap - g.att].join() && s.gate === Math.round(g.M.gate) && s.pct === Math.round(g.att / g.cap * 100) + '%', 'its numbers beside it: ' + s.who.join(', ') + ' and $' + s.gate + ' at the gate');
await page.click('#moneyModal .amRow[data-who="n"]'); const dim = await K(`[...document.querySelectorAll('#moneyModal [data-a="seats"] path')].map(p=>p.getAttribute('fill')+' '+p.getAttribute('opacity'))`);
ok(dim.every(x => (/^#b58bea/.test(x) ? / 1$/ : / 0\.16$/).test(x)), 'a tap on Neutrals: their seats stay lit, the others dim'); await page.click('#moneyModal .amRow[data-who="n"]');
const w = await K(`(()=>{ const d=CAREER.data, G=d.lastGate, m={opp:G.opp,competition:'league'}, P=d.pres, at=(p,pr)=>{ d.pres=p; const X=JSON.parse(JSON.stringify(G)); X.seats.forEach(x=>{ x.price=seatFair(d,x.id)*pr; }); const r=gateWho(d,X,m); d.pres=P; return r; };
  return { low:at(5,1).n, wide:at(60,1).n, dear:at(60,1.4).n, derby:gateWho(d,G,{...m,derby:1}).t, usual:gateWho(d,G,m).t, max:Math.max(...Object.keys(d.world.clubs).slice(0,60).map(id=>gateWho(d,G,{opp:id,competition:'cup'}).t)), cap:G.cap }; })()`);
ok(w.wide > w.low && w.dear < w.wide * 0.4 && w.derby >= w.usual && w.max <= w.cap * 0.2 + 1, 'neutrals come for a club that is known (' + w.low + ' to ' + w.wide + ') and stay away from dear tickets (' + w.dear + '); theirs come in numbers for a derby (' + w.usual + ' to ' + w.derby + '), never more than a fifth of the ground');

// --- CONTINUE: the money into the budget -----------------------------------------------------------------------------------------
await go(); s = await see(); info(JSON.stringify(s));
const sum = s.cards.reduce((a, c) => a + c[1], 0);
ok(s.title === 'FUND SUMMARY' && s.cards[0][0] === 'THE GATE' && s.cards[s.cards.length - 1][0] === 'WAGES' && s.cards[s.cards.length - 1][1] < 0 && Math.abs(s.bud - g.to) <= 1 && Math.abs(g.M.from + sum - g.to) <= s.cards.length + 1 && s.top === '$' + s.bud.toLocaleString('en-US'),
  'CONTINUE: the money, a card for each thing that made or cost it (' + s.cards.map(c => c.join(' ')).join(', ') + '), into YOUR BUDGET, $' + s.bud + ', the top bar\'s the same');
ok(!/upgrade|next stand|to go|coins/i.test(s.text) && s.bars >= 2, 'nothing about a next upgrade or what it could buy; the last weeks\' budgets as bars beside it (' + s.bars + ')');
await go(); ok(!(await K(`mgUpOn('moneyModal')`)) && !(await K(`document.getElementById('careerHub').classList.contains('mnUp')||document.getElementById('careerHub').classList.contains('barUp')`)) && (await K(`document.getElementById('chBudget').textContent`)) === '$' + (await K(`Math.round(CAREER.data.budget)`)).toLocaleString('en-US'), 'CONTINUE: the club, the top bar as it was');

// --- as it moves: a bad day at the ground, played, skipped and played again ---------------------------------------------------------
await page.emulateMedia({ reducedMotion: 'no-preference' });
g = await after({ home: true, you: 0, them: 3, fans: 1500 }); await page.waitForTimeout(350); const a = await see(); await page.waitForTimeout(1500); const b = await see();
ok(a.run && b.run && b.t > a.t + 1 && b.who[0] > a.who[0] && a.go === 'SKIP' && !a.again && b.top === '$' + (g.to - (await K(`AFT.F.L.reduce((a,l)=>a+l.v,0)`))).toLocaleString('en-US'), 'it plays by itself: your fans coming in (' + a.who[0] + ', then ' + b.who[0] + '), SKIP to go on, the top bar still at the budget before the game');
await go(); s = await see();
ok(!s.run && s.again && /^CONTINUE/.test(s.go) && s.who[0] + s.who[1] + s.who[2] === g.att && /EMPTY SEATS/i.test(s.text) && /LEFT EARLY/i.test(s.text) && /^(HALF|NEARLY) EMPTY$/.test(s.word), 'SKIP: the end of it, a thin crowd said so (' + s.pct + ', ' + s.word + '), what the empty seats cost and who left early; AGAIN and CONTINUE');
await page.click('#moneyModal [data-mn="again"]'); await page.waitForTimeout(150); const c2 = await see(); ok(c2.run && c2.t < 1.5 && c2.go === 'SKIP', 'AGAIN: from the start');
await go(); await go(); await page.waitForTimeout(250); const f0 = await see(); ok(f0.run && f0.title === 'STADIUM SUMMARY' || f0.title === 'FUND SUMMARY', 'CONTINUE: the ground slides away for the money');
await page.waitForFunction(() => /CONTINUE/.test((document.querySelector('#moneyModal.on [data-mn="go"]') || {}).textContent || ''), null, { timeout: 15000 }); s = await see();
ok(s.title === 'FUND SUMMARY' && Math.abs(s.bud - g.to) <= 1 && s.again, 'left alone, the money plays to its end by itself: $' + s.bud + ' (in the books ' + g.to + ')');
await go();

// --- the best crowd of the season, and an away game ------------------------------------------------------------------------------------
await page.emulateMedia({ reducedMotion: 'reduce' });
g = await after({ home: true, you: 3, them: 1, lv: 5, fans: 900000, pre: 'd.pres=40;' }); s = await see(); gr = await ground(); info(JSON.stringify(g)); info(JSON.stringify(gr));
ok(gr.lit === gr.want && gr.lit.split(',').length === 8 && s.stamp === '1', 'the ground built right out: all eight lit, and BEST CROWD THIS SEASON stamped on it');
await go(); await go();
g = await after({ home: false, you: 1, them: 2 }); s = await see(); info(JSON.stringify(s));
ok(g.up && s.title === 'FUND SUMMARY' && s.pct === null && !/STADIUM/.test(s.text) && Math.abs(s.bud - g.to) <= 1 && /your share/i.test(s.text), 'an away game: the money alone, the gate your share of it, to $' + s.bud + ' (in the books ' + g.to + ')'); await go();

// --- a club in debt: the bars hang under the line; and a cup tie (the club put into one: the bottom division has none) ------------------------
const barsOf = () => K(`(()=>{ const y0=+document.querySelector('.amBars path').getAttribute('d').split(' ')[1].split('h')[0]; return { y0, r:[...document.querySelectorAll('.amBars rect')].map(e=>[+e.getAttribute('y'),+e.getAttribute('height')]) }; })()`);
g = await after({ home: false, you: 0, them: 1, pre: 'd.budget=-9e6; d.ledger[0].budget=-9e6; d.roster.forEach(p=>{ p.wage=9000; });' }); s = await see(); let br = await barsOf(); info(JSON.stringify(s)); info(JSON.stringify(br));
const under = br.r.filter(([y]) => y >= br.y0 - 1);
ok(s.bud < -5e6 && Math.abs(s.bud - g.to) <= 1 && s.top.startsWith('-') && under.length >= 2 && br.r.every(([y, h]) => y >= 0 && y + h <= 62.5) && /IN THE RED/.test(s.text), 'in debt: YOUR BUDGET ' + s.bud + ' in the red, its weeks hanging under the line (' + under.length + ' bars), none off the picture'); await go();
await K(`(()=>{ window.__SV=JSON.stringify(CAREER.data); const d=CAREER.data, T=d.cup.coco.r[0].ties[0], g=d.md-1; window.__CAL=CUP_CAL[g]; window.__g=g; CUP_CAL[g]=['coco',0]; d.mw=g-1; T[0]=d.clubId; T[2]=T[3]=T[4]=null; return 1; })()`);
g = await after({ cup: true, home: true, you: 2, them: 0 }); s = await see(); const tw = s.who[2] / g.att; info(JSON.stringify(g)); await go(); s = await see(); info(JSON.stringify(s));
ok(g.kind === 'cup' && tw > 0 && s.cards.some(c => c[0] === 'PRIZE MONEY' && c[1] === 50000) && !s.cards.some(c => c[0] === 'WAGES') && /THIS GAME/.test(s.text) && Math.abs(s.bud - g.to) <= 1, 'a cup tie won: its prize among the cards (' + s.cards.map(c => c.join(' ')).join(', ') + '), no wages, what THIS GAME came to; to $' + s.bud + ' (in the books ' + g.to + ')'); await go();
await K(`(()=>{ if(__CAL) CUP_CAL[__g]=__CAL; else delete CUP_CAL[__g]; CAREER.data=JSON.parse(__SV); MGUI.money=null; renderHub(); return 1; })()`);

// --- it fits: nothing off the screen, over the buttons or cut short -------------------------------------------------------------------------
const fits = () => K(`(()=>{ const c=document.querySelector('#moneyModal.on .mnCard'), bad=[], vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0, st=c.querySelector('.amStage').getBoundingClientRect();
  for(const e of c.querySelectorAll('.mnTitle,.amRes,.amSteps,.amRow > *,.amGate b,.amGate small,.amGate span,.amSad b,.amSad small,.amCard b,.amCard small,.amCard span,.amNow b,.amTag b,.amTag small,.amLoy')){ if(!vis(e)) continue; const r=e.getBoundingClientRect(); const q=document.createRange(); q.selectNodeContents(e); if(e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.matches('.amRow span,.amGate span,.amCard span')&&q.getBoundingClientRect().width>r.width+.3)) bad.push('cut '+(e.className||e.tagName)+' '+e.textContent); if(r.right>innerWidth+.5||r.left<-.5||r.bottom>innerHeight+.5) bad.push('off '+(e.className||e.tagName)+' '+e.textContent); }
  const foot=[...c.querySelectorAll('.amFoot button')].filter(vis).map(e=>e.getBoundingClientRect()); for(const e of c.querySelectorAll('.amRow,.amGate,.amSad,.amBank,.amCard,.amLoy')){ if(!vis(e)) continue; const r=e.getBoundingClientRect(); for(const f of foot) if(r.bottom>f.top+.5&&r.right>f.left&&r.left<f.right) bad.push('under a button '+e.className); if(r.bottom>st.bottom+.5) bad.push('below '+e.className); }
  return bad; })()`);
const out = [], kinds = [{ home: true, you: 0, them: 3, lv: 1, fans: 1500, pre: 'd.budget=214000;' }, { home: true, you: 3, them: 1, lv: 5, fans: 900000, pre: `d.budget=128640200; d.stadium.ads=[{sp:{name:'Kestrel Bank'},t:{k:'steady',base:210000,pt:70000}}]; d.roster.forEach(p=>{ p.wage=95000; });` }];
for(const o of kinds){ await after(o); await K(`(()=>{ window.__M=AFT.M; return 1; })()`);
  for(const [vw, vh] of [[568, 320], [640, 360], [667, 375], [844, 340], [844, 390], [932, 430], [1280, 720]]){ await page.setViewportSize({ width: vw, height: vh });
    await K(`(()=>{ CAREER.data.press=null; for(const id of ['pressModal','moneyModal']) document.getElementById(id).classList.remove('on'); aftEnd(); MGUI.money=window.__M; renderHub(); return 1; })()`);   // (the same game's page again, at this size)
    const x = await fits(); if(x.length) out.push(vw + 'x' + vh + ' stadium: ' + x.join('; ')); await go(); const y = await fits(); if(y.length) out.push(vw + 'x' + vh + ' funds: ' + y.join('; ')); await go(); } }
info('what does not fit: ' + JSON.stringify(out)); ok(!out.length, 'a poor day and a rich one, on seven screens from 568x320 to 1280x720: nothing cut short, off the page or under the buttons');
ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | '));
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
