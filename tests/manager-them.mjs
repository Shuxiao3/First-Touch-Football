// FOOTBALL CLASSIC, THEIR SIDE IN A CAREER (v399; v400: what the opponent scout saw). No walking into the other dressing
// room: in a career match the Gameplan has no tab of theirs to open, only SCOUTING, their nine where they stand, two ways:
// YOU ATTACK (them without the ball, who's weak and the side to go down) and YOU DEFEND (them with it, who to watch). Nobody
// watching: who plays where, no more; the better he is the closer their ratings. Nothing on it changes anything. An
// exhibition still has both sides' tabs. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-them-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Them Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; INJ_OFF=true; window.__nightOff=true; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); while(d.phase!=='league') mgNextWeek(d); d.kn={}; d.press=null; d.pile=null; mgSave(d); renderHub(); return 1; })()`);
const see = () => page.evaluate(() => { const B = document.querySelector('#mtacOv.on #mtacBody .opP') || document.querySelector('#bpBody .opP'), N = [...(B ? B.querySelectorAll('.opL:not(.big) .opR') : [])]; return B ? { men: B.querySelectorAll('.opMan').length, chips: [...B.querySelectorAll('.shCh b')].map(e => e.textContent), rt: N.map(e => e.querySelector('strong').textContent), stars: N.filter(e => e.querySelector('.stars')).length,
  wk: B.querySelectorAll('.opMan.wk').length, dan: B.querySelectorAll('.opMan.dan').length, lane: !!B.querySelector('.opLn'), plans: B.querySelectorAll('.opL.big .opTg').length, off: [...B.querySelectorAll('.shCh')].every(b => b.disabled), foot: (B.querySelector('.mtGo') || { textContent: '' }).textContent, t: B.querySelector('.shSide').innerText.replace(/\s+/g, ' ') } : null; });
const lv = n => K(`(()=>{ const d=CAREER.data, g=mgNextGame(d); d.sc=Object.assign({men:[],finds:[]},d.sc); d.sc.op=null; d.sc.nx={key:scKey(d,g),opp:g.opp,on:0,rep:${n}?1:0,lv:${n},rt:${n},k:[${n},${n},${n}],pw:5,tgt:[],wat:[],dbl:null,mrk:null}; MGUI.opm=null; MGUI.sw={}; tacPhase='atk'; curTab.plan='Scouting'; openBuilding('plan'); return [cwFormFor(d.world.clubs[g.opp]), cwDefFormFor(d.world.clubs[g.opp],cwFormFor(d.world.clubs[g.opp]))]; })()`);
const def = async () => { await page.click('#bpBody .opP [data-ctphase="def"]'); await page.waitForTimeout(120); return see(); };

// --- before the game, by how good the opponent scout is -----------------------------------------------------------------------
const form = await lv(0), a = await see(), a2 = await def(); await lv(1); const b = await see(), b2 = await def(); await lv(2); const c = await see(); await lv(3); const e = await see(), e2 = await def();
info(JSON.stringify({ a, b, c, e, e2 }));
ok(a.men === 9 && a.chips[0] === form[1] && a2.chips[0] === form[0] && a.chips[1] === '?' && a.chips[2] === '?' && a.rt.length === 9 && a.rt.every(x => x === '?') && !a.stars && !a.wk && !a2.dan && !a.lane && !a.plans && /SCOUT/.test(a.foot), 'nobody watching them: their shape without the ball as you attack (' + a.chips[0] + ') and with it as you defend (' + a2.chips[0] + '), and who plays where, no more');
const w = L => L.map(x => x.split('–').map(Number)).map(([p, q]) => q - p);
ok(b.chips.every(x => x !== '?') && w(b.rt).every(x => x === 4) && !b.stars && b.wk === 1 && b.lane && b.plans === 1 && b2.dan === 1 && b2.plans === 1, 'an opponent scout: how they play and press (' + b.chips.slice(1).join(', ') + '), a man to go at, the side to go down, a man to watch, each one\'s rating to within a few (' + b.rt[0] + ')');
ok(w(c.rt).every(x => x === 2) && c.stars === 8, 'a better one: nearer (' + c.rt[0] + '), and their stars');
ok(e.rt.every(x => /^\d+$/.test(x)) && e.wk >= 1 && e2.dan === 3 && e.rt.every((x, i) => { const [p, q] = c.rt[i].split('–').map(Number), [r, s] = b.rt[i].split('–').map(Number); return +x >= p && +x <= q && +x >= r && +x <= s; }), 'the best: every rating as it is, inside what the others said, and three men to watch');
// the side he sends you down is the side their weak man is on: the first man of their line is on your left, at the top of the screen, as he stands in a match
const sd = await K(`(()=>{ const d=CAREER.data, W=scSaw(d), q=W.weak[0]; return [W.side,q.sl.x]; })()`); await page.click('#bpBody .opP [data-ctphase="atk"]'); await page.waitForTimeout(120);
const at = await page.evaluate(() => { const P = document.querySelector('#bpBody .opP .shPf').getBoundingClientRect(), y = e => { const r = e.getBoundingClientRect(); return (r.top + r.height / 2 - P.top) / P.height; }, m = document.querySelector('#bpBody .opMan.wk'), l = document.querySelector('#bpBody .opLn path'); return [y(m), y(l), document.querySelector('#bpBody .opP .swHd b').textContent]; });
info('the side: ' + JSON.stringify([sd, at]));
ok(sd[0] > 0 ? at[1] > 0.5 && /RIGHT/.test(at[2]) : sd[0] < 0 ? at[1] < 0.5 && /LEFT/.test(at[2]) : /MIDDLE/.test(at[2]) && Math.abs(at[1] - 0.5) < 0.2, 'the lit side is the one he says: ' + at[2]);

// --- in the match -------------------------------------------------------------------------------------------------------------
await lv(1); await K(`(()=>{ hideBldg(); PREFS.seenCtl=1; mgPlay(CAREER.data); openMatchTac(); return 1; })()`); await page.waitForTimeout(300);
const tabs = () => page.evaluate(() => [[...document.querySelectorAll('#mtViews .bpTab')].map(x => x.textContent).join(), document.querySelectorAll('#mtTeams .bpTab').length]);
const T = await tabs(), was = await K(`JSON.stringify([rForm,rFormDef,TAC.R,TI.R,LINEUP.R])`);
await page.click('#mtViews [data-v="them"]'); await page.waitForTimeout(150); const m = await see();
// (where they really stand: the match's own spots, top to bottom, are the view's)
const real = await K(`(()=>{ const V=new Map([...document.querySelectorAll('#mtacBody .opMan')].map(e=>[+e.dataset.opm,parseFloat(e.style.top)])); return players.filter(p=>p.team==='R'&&p.role==='DEF').map(p=>[p.homeY,V.get((SQUAD.R[p.squadIdx]||{}).lookKey)]).filter(x=>x[1]!=null).sort((p,q)=>p[0]-q[0]).map(x=>x.map(Math.round)); })()`).catch(e => String(e).slice(0, 200));
info('where they stand: ' + JSON.stringify(real));
ok(Array.isArray(real) && real.length >= 3 && real.every((x, i) => !i || x[1] >= real[i - 1][1] - 1), 'their back line stands the way round it does out there');
await page.evaluate(() => { for(const x of document.querySelectorAll('#mtacBody .opP .shCh')) x.click(); document.querySelector('#mtacBody .opMan').click(); }); await page.waitForTimeout(100); const one = await see();
const now = await K(`JSON.stringify([rForm,rFormDef,TAC.R,TI.R,LINEUP.R])`), card = await page.$('#mtacBody .shCard');
ok(T[0] === 'TEAM SHEET,TACTICS,SCOUTING' && T[1] === 0 && m.men === 9 && w(m.rt).every(x => x === 4) && m.wk <= 1 && m.plans === m.wk && /BACK TO THE GAME/.test(m.foot) && m.off, 'in the match: no tab of theirs, SCOUTING the same view (' + m.rt[0] + ') with the men you go at still yours to change, BACK TO THE GAME at its foot');
ok(was === now && !card && /FORM/.test(one.t) && /FITNESS/.test(one.t), 'one of them tapped shows what\'s known of him, and nothing on it changes them');

// --- an exhibition: both sides, as before --------------------------------------------------------------------------------------
await K(`(()=>{ mtResume(); careerFix=null; openMatchTac(); return 1; })()`); await page.waitForTimeout(150); const X = await tabs();
ok(X[0] === 'TEAM SHEET,TACTICS' && X[1] === 2, 'not a career\'s: both sides\' tabs, as before');

process.exitCode = rep.finish();
await browser.close();
