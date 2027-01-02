// FOOTBALL CLASSIC ON A PHONE, LANDSCAPE: every screen fits -- its title, tabs and main buttons on the screen at
// 844x390, 844x340 (Safari's bar showing) and 667x375 (an iPhone SE) -- and nothing scrolls but a list of players (v171:
// swiped, its filters and count fixed over it, N MORE at its foot): what else doesn't fit goes over pages (◀ 1 / 3 ▶): the start menu, Settings (a player's settings only: the feel dials are the game's own, a
// developer's with ?dev), SKILL MOVES (every move over pages, its name whole, its drawing drawn and its clip playing; from
// the pause menu too, the match waiting while it's open), the exhibition setup, a new career (Start on screen), the hub,
// every building's tabs (the Team sheet's rows too, v311), the market's list and the squad's (25 men, every one reached by a finger), the tactics, the pause menu and the match's tactics, the match report. The menus are framed in pixels
// (a dark outline, a light rim, rounded corners), in four colour schemes. A finger that moves on a man lifts him at once
// (a tap just shows his card) and the stand-in follows it from where he was picked up; the men on the tactics pitch show
// their faces (the bench doesn't), his card has two sides (his ratings, all of him; his spot's instructions), and the
// other phase's shape is a small name box off each spot's corner; each man's number and name sit in his token with room
// round them, clear of its edges. The width shows on the pitch (a four across the middle spreads from COMPACT to WIDE)
// and no man covers another or hangs off it, at every size; in a match (v318) the Gameplan as the career's: TACTICS the
// nine as dots, the instructions' card and the plan's chips with BACK TO THE GAME, no man's card; TEAM SHEET the nine
// apart and the bench, and his card (his STAMINA) a tap away (v243-v317 TACTICS and PLAYER SWAP on an upright pitch).
// On a narrow phone (640x360) every man's card fits, in the Office and in a match. The
// game is as wide as the phone: no bands, the buttons over the pitch's corner, the HUD just the score, the clock, your
// man's window (his number, full name and position, his stamina and skill stars: top right beside the menu, at every
// size) and the menu. (v353) Layout A's pages -- the market, the stadium, the squad and the clubhouse, a list and a card
// or four tiles -- fit at every size and at 640x360: nothing out of its box, no button, chip, tab, box, tile or place's
// name cut, the head's chip clear of the tabs, a card's body whole.
import { chromium } from 'playwright';
import { reporter, STAR, pileAside } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={ctlShow:o=>ctlShow(o), ctlHide:()=>ctlHide(), controlled:()=>controlled, players:()=>players, setControlled, sim:()=>simNow, mateAt:(x,y)=>mateAtClient(x,y), scr:q=>{ const s=proj(q.x,q.y,PLAYER_H*0.45), r=rect(); return {x:r.left+s.x*r.width/W, y:r.top+s.y*r.height/H}; }, theirBall:()=>{ const o=players.find(p=>p.team!==controlled.team&&p.role!==\'G\'); own(o,o.r+ball.r+5); }, camX:()=>camX, shirt:t=>shirtCol(t), sides:(g,r)=>{ if(g){ EXH.play.you=g; EXH.play.opp=r; setTeamsFromClubs(); } return [EXH.play.you,EXH.play.opp]; }, clear:()=>{ for(const p of players) if(p.team!==controlled.team){ p.x=FW-60; p.vx=p.vy=0; } }, end:()=>{ if(careerFix) finishCareerMatch(careerFix); }};\n  const LAB_TITLE=');
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');   // (injuries off: a man hurt in a match would change who plays -- manager-injury.mjs is injuries' test)
patch('  // ===== END MANAGER CAREER', '  window.__MG={get d(){ return CAREER&&CAREER.data; }, setPref, bldUp, mgMarketOpen, lvOf, mgForward, mgPlayGame, mgWindowOpen, mgSave, renderHub, STYLES, setCareerForm, FORMS, ATK_ONLY, DEF_ONLY, mgNewPlayer, paintBuilding, ensureLineup, natPos, spOfferFor, acSettle};\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ui-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const browser = await chromium.launch();
const SIZES = [[844, 390], [844, 340], [667, 375]];

// on screen: every one of these is wholly inside the viewport (and the page itself doesn't scroll) -- and NOTHING
// scrolls: no box on the screen can be scrolled, and a box too short for what's in it is over pages, nothing cut off
// (v171: but a list of players, .plPane, is the one box that scrolls -- swiped, never paged; v242 the settings' list,
// .setScroll; v277 the skill moves' list, .skList; v322 the Gameplan's squad list down the right, .shDockL, and its instructions' rows, .shShRows, six of them WITHOUT THE BALL with TRANSITION;
// v366 the A7 cards' lists, .a7Scr: a stand's parts, the home games, the last games' sponsors, what moved the club's numbers)
const LISTS = ['plPane', 'setScroll', 'skList', 'shDockL', 'shShRows', 'a7Scr', 'gdRs', 'bdO', 'lgS'];
async function onScreen(page, sels){ return page.evaluate(({ sels, LISTS }) => { const W = innerWidth, H = innerHeight, out = [];
  for(const s of sels) for(const el of document.querySelectorAll(s)){ const cs = getComputedStyle(el); if(cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if(r.width < 1 || r.height < 1) continue;
    const pg = el.closest('.swP'); if(pg && Math.abs(pg.getBoundingClientRect().left - pg.closest('.swW').getBoundingClientRect().left) > 4) continue;   // (v402: on a page of a card that turns, not the one showing)
    if(r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push(s + ' at ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')); }
  const se = document.scrollingElement; if(se.scrollHeight > H + 1) out.push('the page scrolls (' + se.scrollHeight + ')');
  const shown = el => { for(let e = el; e && e !== document.body; e = e.parentElement){ const c = getComputedStyle(e); if(c.display === 'none' || c.visibility === 'hidden') return false; } return el.getClientRects().length > 0; };
  for(const el of document.querySelectorAll('body *')){ const cs = getComputedStyle(el);
    if((/auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1 && !LISTS.some(c => el.classList.contains(c)) || /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && !el.classList.contains('shDockL')) && shown(el))   // (v312: the Gameplan's dock, a strip of men, scrolls sideways -- J3, lists scroll)
      out.push('a box scrolls: ' + (el.id || el.className) + ' ' + Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth) + ' px'); }
  for(const el of document.querySelectorAll('[data-pages]')){ if(!shown(el)) continue;   // (v248: a box marked fitOut has its pager under it -- that's all that may hang below it)
    const pg = el.classList.contains('fitOut') ? el.querySelector(':scope > .fitPager') : null, under = pg ? Math.max(0, pg.offsetTop + pg.offsetHeight - el.clientHeight) : 0;
    if(el.scrollHeight > el.clientHeight + under + 2) out.push('cut off, not paged: ' + el.dataset.pages + ' ' + el.scrollHeight + '/' + el.clientHeight); }
  return out; }, { sels, LISTS }); }
// (v353) LAYOUT A'S PAGES FIT: nothing out of its box (the list's, the card's, a tile's; a list that scrolls is checked,
// not the rows below its fold), no words cut on a button, a chip, a tab, a box's label or number, a tile, a card's head,
// a part's name or a place's or a level's name in a list (a man's name in a list, or a man's line in
// MOOD, may end in ...), the head's chip clear of the title and the tabs. Cut is what the box clips: its words past its
// padding's edge (a word into the padding still shows whole), or taller than it
const CUT = e => { const cs = getComputedStyle(e); if(cs.overflow === 'visible' && cs.textOverflow !== 'ellipsis') return false;
  const rg = document.createRange(); rg.selectNodeContents(e); const q = [...rg.getClientRects()].filter(x => x.width > 0); if(!q.length) return false;
  const r = e.getBoundingClientRect(), L = r.left + parseFloat(cs.borderLeftWidth), R = r.right - parseFloat(cs.borderRightWidth);
  return Math.min(...q.map(x => x.left)) < L - 1 || Math.max(...q.map(x => x.right)) > R + 1 || e.scrollHeight > e.clientHeight + 1 && cs.overflowY !== 'visible' && !/auto|scroll/.test(cs.overflowY); };
const CUTJS = { content: 'window.__laCut = ' + CUT.toString() + ';' };   // (in each page, for LAFIT and the man in short)
const LAFIT = () => { const CUT = window.__laCut; const P = document.getElementById('bldgPanel'), B = document.getElementById('bpBody'), bad = []; if(!P.classList.contains('laOn')) return bad;
  const AWAY = e => { const p = e.closest('.swS, .swP'); if(!p) return false; if(p.classList.contains('swS')) return true; const w = p.closest('.swW').getBoundingClientRect(); return Math.abs(p.getBoundingClientRect().left - w.left) > 4; };   // (v401: a card that turns: its strip, and the pages of it not showing)
  const SC = '.plPane, .a7Scr, .gdRs, .bdO, .laMenu, .laFaceW, .clSp, .clG', nm = e => (typeof e.className === 'string' && e.className ? e.className.split(' ').pop() : e.tagName.toLowerCase());
  for(const box of B.querySelectorAll('.laPg > .tplBox, .laR2 > .tplBox, .clTl, .gdBox, .laCard')){ const R = box.getBoundingClientRect();
    for(const e of box.querySelectorAll('*')){ if(!e.getClientRects().length || AWAY(e)) continue; const s = e.parentElement.closest(SC); if(s && box.contains(s) || e.closest('.phBeds > svg, .yIn > svg, .yGm > svg')) continue;   // (v373: the treatment room is a picture cut to its strip; the beds on it are checked; v384: so are the academy's ground and its lads)
      const r = e.getBoundingClientRect(); if(r.width < 1 || r.height < 1) continue;
      const by = Math.max(R.left - r.left, r.right - R.right, R.top - r.top, r.bottom - R.bottom); if(by > 1) bad.push(nm(e) + ' out of ' + nm(box) + ' by ' + Math.round(by) + ' px'); } }
  for(const e of [document.getElementById('bpTitle'), document.getElementById('bpChip'), ...P.querySelectorAll('#bpTabs .bpTab, #bpBody *')]){ if(!e || !e.getClientRects().length) continue;
    if(e.closest('.laRow[data-pid], .laWhy')) continue;
    if(![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if(CUT(e)) bad.push('cut: "' + e.textContent.trim().slice(0, 32) + '" (' + nm(e) + ')'); }
  const ch = document.getElementById('bpChip').getBoundingClientRect(), t = document.querySelector('#bpTabs .bpTab'), ti = document.getElementById('bpTitle').getBoundingClientRect();
  if(t && ch.width && ch.right > t.getBoundingClientRect().left - 2) bad.push('the chip under the tabs');
  if(ch.width && ti.right > ch.left + 1) bad.push('the title under the chip');
  return [...new Set(bad)]; };
// NO MAN COVERS ANOTHER on a tactics pitch, and none hangs off it -- and how far its midfield spreads, top to bottom
// (v312) the nine's tiles on the Gameplan's pitch (v318: the match's too; the old upright pitch's check gone with it), none on another, off the pitch or up in the strip over it, and
// how far the eight spread across it (seen from the touchline: up and down the screen)
const apartTiles = (page, root = '#bpBody') => page.evaluate(root => { const P = document.querySelector(root + ' .shPf'), pr = P.getBoundingClientRect(), sb = pr.top;   // (v318: root, the career's or the match's; v341: the pitch's top -- the strip's badges stand in its corners, the men kept off them)
  const bd = [...document.querySelectorAll(root + ' .shStrip > *')].map(e => e.getBoundingClientRect()).filter(q => q.width);
  const E = [...P.querySelectorAll('.shTile.pc')], T = E.map(e => e.getBoundingClientRect());
  // (v315: what you see of each man -- his ring, the badge standing up off it and his plate -- not just his tile: a badge on the plate of the man above counts)
  const V = E.map(e => { const rs = [...e.querySelectorAll('.shMan,.shTM')].map(c => c.getBoundingClientRect()).filter(q => q.width); return { left: Math.min(...rs.map(q => q.left)), right: Math.max(...rs.map(q => q.right)), top: Math.min(...rs.map(q => q.top)), bottom: Math.max(...rs.map(q => q.bottom)) }; });
  let over = 0, out = 0; for(let i = 0; i < T.length; i++){ const a = T[i], va = V[i]; out = Math.max(out, pr.left - va.left, va.right - pr.right, sb - va.top, va.bottom - pr.bottom);
    const m = E[i].querySelector('.shMan').getBoundingClientRect(); for(const q of bd) if(Math.min(m.right - 4, q.right) - Math.max(m.left + 4, q.left) > 0.5 && Math.min(m.bottom, q.bottom) - Math.max(m.top + 4, q.top) > 0.5) over++;   // (v341: a man under a corner badge)
    for(let j = i + 1; j < T.length; j++){ const b = T[j], vb = V[j]; if(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) over++;
      else if(Math.min(va.right, vb.right) - Math.max(va.left, vb.left) > 0.5 && Math.min(va.bottom, vb.bottom) - Math.max(va.top, vb.top) > 0.5) over++; } }
  const F = E.filter(e => e.dataset.k !== '0').map(e => e.getBoundingClientRect()), VF = V.filter((v, i) => E[i].dataset.k !== '0');
  // (v315: room -- how much of the pitch's height his outfield men have, from the strip to the foot, and vspan how much of it they fill, badges up)
  return { n: T.length, over, out: Math.round(out), span: F.length ? Math.round(Math.max(...F.map(r => r.bottom)) - Math.min(...F.map(r => r.top))) : 0, sm: P.classList.contains('sm'),
    vspan: VF.length ? Math.round(Math.max(...VF.map(r => r.bottom)) - Math.min(...VF.map(r => r.top))) : 0, room: Math.round(pr.bottom - sb),
    // (v315: fill -- the outfield men already reach from the strip, badges up, to the foot, the lowest standing as low as a man can: nowhere left to spread to)
    fill: VF.length > 0 && Math.min(...VF.map(r => r.top)) - sb <= 6 && pr.bottom - Math.max(...F.map(r => r.bottom)) <= 6 }; }, root);
// YOUR MAN'S WINDOW in a match, top right beside the menu: what it says (his number, name, position, how many of its
// stars are lit, how far its stamina bar is filled) against the man you control, and where it sits among the HUD's chips
const hudWin = page => page.evaluate(() => { const c = window.__T.controlled(), R = e => e.getBoundingClientRect(), W = R(document.getElementById('rPlayer')), M = R(document.getElementById('menuBtn')), S = R(document.getElementById('stageWrap'));
  const nm = document.getElementById('rpName'), st = document.querySelector('#rpStars .stars'), fill = document.getElementById('rpSt'), chips = [...document.querySelectorAll('#readout .chip')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(R);
  const over = chips.some((a, i) => chips.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5));
  return { num: document.getElementById('rpNum').textContent, name: nm.textContent, pos: document.getElementById('rpPos').textContent, lit: st ? st.textContent.length - (st.querySelector('i') ? st.querySelector('i').textContent.length : 0) : -1,
    fill: +(R(fill).width / R(fill.parentElement).width).toFixed(3), col: fill.style.background, cNum: c.num, cName: c.pname, cUniq: !!c.uniq, cStars: c.stars, cSt: +c.stamina.toFixed(3),
    cut: nm.scrollWidth > nm.clientWidth, top: Math.round(W.top - S.top), gap: Math.round(M.left - W.right), level: Math.abs(W.top - M.top) < 1 && Math.abs(W.bottom - M.bottom) < 1, inside: W.left >= S.left && M.right <= S.right, over }; });
const ini = n => n.includes(' ') ? n[0] + '. ' + n.slice(n.indexOf(' ') + 1) : n;   // (v228: a name too long for the narrower window has his first name's initial)
const winOk = (v, full) => v.num === '#' + v.cNum && (full || v.cUniq || /\s/.test(v.cName) ? v.name === v.cName || v.name === ini(v.cName) : v.name.split(' ').length === 2 && v.name.endsWith(' ' + v.cName))   // (v201: a man with a first name already -- a star's -- shown as he is; v202: a star with one name too) && v.pos.length >= 2 && v.lit === Math.max(1, Math.min(5, v.cStars || 1))
  && Math.abs(v.fill - v.cSt) <= 0.02 && !v.cut && v.top <= 12 && v.gap >= 0 && v.gap <= 12 && v.level && v.inside && !v.over;
// INSTRUCTIONS in a tactics screen's menus (v116: not on his card; v265: on the training pitch as in a match, in the
// panel beside the pitch, over BEST 9 when the menus are up): lit or not, on the screen
const insTop = (page, root) => page.evaluate(root => { const R = document.querySelector(root + ' .tbRight'), b = R && R.querySelector('.tbIns'), bs = R && R.querySelector('.tbBest'), r = b && b.getBoundingClientRect();
  return { there: !!b, lit: !!(b && b.classList.contains('go')), text: b ? b.textContent : '', inside: !!r && r.right <= innerWidth && r.left >= 0, back: !!(R && R.querySelector('.tacBack')),
    left: !!b && (!bs || r.bottom <= bs.getBoundingClientRect().top + 1) }; }, root);
// THE SKILL MOVES PAGE as it is on the screen: each page's moves (▶ to the next), any whose name or card is cut off, and
// whether each move showing has its drawing drawn and its clip moving
async function skillsPage(page){   // (v246: as its template -- the moves as rows on the right, the one picked drawn and playing on the left)
  const all = await page.evaluate(() => [...document.querySelectorAll('#skList .skRow')].map(r => r.dataset.skpick));
  const cut = await page.evaluate(() => [...document.querySelectorAll('#skList .skRow')].filter(r => { const n = r.querySelector('.skName'), q = r.getBoundingClientRect(), L = r.closest('.skList').getBoundingClientRect();
    return n.scrollWidth > n.clientWidth + 1 || r.scrollWidth > r.clientWidth + 1 || q.left < L.left - 1 || q.right > L.right + 1; }).map(r => r.dataset.skpick));   // (v277: below the fold is fine -- the list scrolls)
  // (v277) ONE COLUMN, and it scrolls: every row the list's width; scrolled to the bottom, the last row whole in it -- and
  // picked there, the list stays where it is
  const col = await page.evaluate(() => { const L = document.getElementById('skList'), lr = L.getBoundingClientRect(), rows = [...L.querySelectorAll('.skRow')];
    const one = rows.every(r => Math.abs(r.getBoundingClientRect().left - rows[0].getBoundingClientRect().left) < 1 && r.getBoundingClientRect().width > lr.width - 4);
    L.scrollTop = L.scrollHeight; const last = rows[rows.length - 1], q = last.getBoundingClientRect(), reach = q.bottom <= lr.bottom + 1 && q.top >= lr.top - 1;
    const at = L.scrollTop; last.click(); const kept = at > 0 && Math.abs(L.scrollTop - at) < 1 && document.querySelector('#skList .skRow.on') === L.lastElementChild;
    L.scrollTop = 0; return { one, reach, kept }; });
  const seen = [];
  for(const k of all){ await page.evaluate(k => document.querySelector('#skList [data-skpick="' + k + '"]').click(), k); await page.waitForTimeout(40);
    seen.push(await page.evaluate(k => { const c = document.querySelector('#skGrid .skCard'), on = document.querySelector('#skList .skRow.on'); return c && on && c.dataset.sk === k && on.dataset.skpick === k ? k : '-'; }, k)); }
  const px = () => page.evaluate(() => [...document.querySelectorAll('#skGrid .skCard')].filter(c => c.getClientRects().length).map(c => {
    const sum = cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 0, n = 0; for(let i = 0; i < d.length; i += 4){ h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; if(d[i + 3]) n++; } return [h, n]; };
    return { drawn: sum(c.querySelector('.skDraw'))[1], clip: sum(c.querySelector('.skClip'))[0] }; }));
  await page.waitForFunction(() => [...document.querySelectorAll('#skGrid .skCard')].filter(c => c.getClientRects().length).every(c => c.querySelector('.skDraw').dataset.drawn), null, { timeout: 1500 }).catch(() => {});
  const a = await px(); await page.waitForTimeout(450); const b = await px();
  return { all, seen, cut, ...col, pages: 1, drawn: a.length === 1 && a.every(x => x.drawn > 50), moving: a.some((x, i) => b[i] && x.clip !== b[i].clip) }; }
async function newCareer(page){
  await page.tap('#smItems [data-act="new"]'); await page.waitForTimeout(200); await page.tap('#newSlotList .slotBtn >> nth=1'); await page.waitForTimeout(300);
  await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Fenmoor Athletic'); await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
  await page.evaluate(() => { const d = __MG.d; d.story = { vet: 2, kid: 2, phone: 2 }; __MG.mgSave(d); __MG.renderHub(); }); }   // (the first season's two arrivals: manager-career's)

for(const [w, h] of SIZES){
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR); await ctx.addInitScript(CUTJS);
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700);
  const fails = [], check = async (what, sels) => { const bad = await onScreen(page, sels); if(bad.length) fails.push(what + ': ' + bad.slice(0, 2).join('; ')); };
  const lafails = [], lafit = async what => { const bad = await page.evaluate(LAFIT); if(bad.length) lafails.push(what + ': ' + bad.slice(0, 3).join('; ')); };   // (v353)
  await check('start menu', ['#smItems .smBtn']);
  const footOnTitle = await page.evaluate(() => [...document.querySelectorAll('.cfFoot')].filter(f => f.getClientRects().length).length);   // (v343: no footer anywhere now)
  await page.tap('#smItems [data-act="settings"]'); await page.waitForTimeout(150);
  await check('settings', ['#settingsOverlay .tplTitle', '#setRows .setOpt', '[data-setclose]']);
  if(w === 844 && h === 390){
    const st = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#setRows .setLbl')].map(e => e.firstChild.textContent), dials: document.querySelectorAll('#settingsOverlay .dial').length,
      dev: document.querySelector('[data-setdev]').getClientRects().length ? 'shown' : 'none' }));   // (v246: its row hidden, not the button)
    ok(String(st.rows) === 'MATCH LENGTH,HALF-TIME,TIPS' && st.dials === 0 && st.dev === 'none', 'Settings: a player\'s settings only (' + st.rows.join(', ') + '), no feel dials -- and no DIFFICULTY (v228: CHAMPION), no EXHIBITION OPPONENTS, GRAPHICS or TEXT SIZE (v242)');
    // (v136) MATCH LENGTH: 4 minutes unless you pick another (it was 3) -- and a 3 kept from before, picked or not, is the
    // new 4, where a 3 picked from now on stays 3
    const mlOn = pg => pg.evaluate(() => { const r = [...document.querySelectorAll('#setRows .setRow')].find(x => /MATCH LENGTH/.test(x.textContent)), on = r && r.querySelector('.setOpt.on'); return on ? on.textContent : null; });
    const fresh = await mlOn(page);
    const keptAs = async o => { const c = await browser.newContext({ viewport: { width: 1100, height: 800 } }); await c.addInitScript(o => { try{ localStorage.setItem('ftc_prefs', JSON.stringify(o)); }catch(e){} }, o);
      const pg = await c.newPage(); await pg.goto('file://' + copy); await pg.waitForTimeout(500); await pg.click('#smItems [data-act="settings"]'); await pg.waitForTimeout(150); const v = await mlOn(pg); await c.close(); return v; };
    const old3 = await keptAs({ halfMin: 3, diff: 'star' }), new3 = await keptAs({ halfMin: 3, diff: 'star', pv: 1 }), old5 = await keptAs({ halfMin: 5, diff: 'star' });
    ok(fresh === '4 MIN' && old3 === '4 MIN' && new3 === '3 MIN' && old5 === '5 MIN', `MATCH LENGTH: 4 minutes unless you pick another (${fresh}); a 3 kept from before is the new 4 (${old3}), one picked since stays (${new3}), a 5 kept as it was (${old5}) (v136)`);
    const frame = await page.$eval('#settingsOverlay .setBox', e => getComputedStyle(e).boxShadow);   // (v246: settings a page as its template, its list in a box)
    const radius = await page.$eval('#settingsOverlay .setBox', e => parseFloat(getComputedStyle(e).borderTopLeftRadius));
    const btnR = await page.$eval('#setRows .setOpt', e => parseFloat(getComputedStyle(e).borderTopLeftRadius));
    const fill = await page.$eval('#settingsOverlay .setBox', e => getComputedStyle(e).backgroundColor);
    // (v240: as the match screen's boxes -- a dark outline, one thin light rim, a dark see-through fill, 6 px corners; 10 before, and a second, darker rim)
    ok(/11, 15, 30/.test(frame) && /230, 238, 255/.test(frame) && !/127, 147, 196/.test(frame) && /rgba\(20, 26, 44, 0\.9\)/.test(fill) && radius === 6 && btnR >= 3, 'the menus are boxed as the match screen\'s: a dark outline, one thin light rim, a dark see-through fill, rounded corners (' + radius + ' / ' + btnR + ' px; ' + fill + ')');
    // (v221) ONE COLOUR SCHEME: no COLOURS row, no other scheme in the stylesheet, and a pick saved from before (RUBY) opens in BLUE
    const one = await page.evaluate(() => { let rules = 0; for(const sh of document.styleSheets){ let rs; try{ rs = sh.cssRules; }catch(e){ continue; } for(const r of rs) if(r.selectorText && /data-theme/.test(r.selectorText)) rules++; }
      return { opts: document.querySelectorAll('#setRows [data-pref="theme"]').length, rules, font: getComputedStyle(document.querySelector('#setRows .setOpt')).fontFamily }; });
    const was = await browser.newContext({ viewport: { width: 1100, height: 800 } }); await was.addInitScript(() => { try{ localStorage.setItem('ftc_prefs', JSON.stringify({ theme: 'ruby', diff: 'star', pv: 1 })); }catch(e){} });
    const wp = await was.newPage(); await wp.goto('file://' + copy); await wp.waitForTimeout(500);
    const kept = await wp.evaluate(() => ({ theme: document.documentElement.dataset.theme || '', btn: getComputedStyle(document.querySelector('#smItems .smBtn:not(.sel)')).backgroundImage })); await was.close();
    ok(one.opts === 0 && one.rules === 0 && kept.theme === '' && /106, 168, 248/.test(kept.btn), 'one colour scheme: no COLOURS in Settings, no other scheme in the page, and a RUBY picked before opens in BLUE (' + kept.btn.slice(0, 48) + ')');
    // (v222) THE TITLE PAGE'S PICTURE: a stadium behind the start menu, under a wash of the screen colour; the picture decodes;
    // no other screen has it
    const tp = await page.evaluate(async () => { const c = getComputedStyle(document.getElementById('startMenu')), m = c.backgroundImage.match(/url\("?(data:image\/webp;base64,[^")]+)/);
      const dims = m ? await new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = m[1]; }) : null;
      const plain = ['exhPanel', 'careerHub', 'settingsOverlay', 'newPanel'].every(id => { const n = document.getElementById(id); return !n || !/url\(/.test(getComputedStyle(n).backgroundImage); });
      return { wash: /rgba\(18, 26, 51, 0\.62\)/.test(c.backgroundImage), size: c.backgroundSize, dims, plain }; });
    ok(tp.wash && tp.dims && tp.dims[0] === 1672 && tp.dims[1] === 941 && /cover/.test(tp.size) && tp.plain, 'the title page has its stadium picture, the Studio\'s since v227 (' + (tp.dims || ['none']).join(' x ') + '), filling the screen under a wash of the screen colour, and no other screen has it (v222)');
    // (v223) THE TITLE IS THE LOGO: Fulltime 9's logo where the words were, as tall as there's room for, above the menu and never
    // on it, and the whole menu on the screen -- the shortest phone, an iPhone 15, and a Pro Max (whose menu ran off the bottom)
    const logoAt = async (w, h) => { const c = await browser.newContext({ viewport: { width: w, height: h } });
      await c.addInitScript(() => { try{ localStorage.setItem('ftc_prefs', JSON.stringify({ diff: 'star', pv: 1 })); }catch(e){} });
      const pg = await c.newPage(); await pg.goto('file://' + copy); await pg.waitForTimeout(600);
      const r = await pg.evaluate(() => { const img = document.querySelector('#startMenu .smLogo img'); if(!img) return null; const b = img.getBoundingClientRect();
        const btns = [...document.querySelectorAll('#smItems .smBtn')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
        return { nat: [img.naturalWidth, img.naturalHeight], alt: img.alt, top: b.top, bottom: b.bottom, h: b.height, first: Math.min(...btns.map(x => x.top)), last: Math.max(...btns.map(x => x.bottom)),
          words: /FOOTBALL\.? CLASSIC/i.test(document.getElementById('startMenu').innerText) }; });
      await c.close(); return r; };
    const sizes = [[844, 340], [852, 393], [932, 430]], lg = [];
    for(const [w, h] of sizes) lg.push(await logoAt(w, h));
    ok(lg.every((r, i) => r && r.nat[0] === 491 && r.nat[1] === 159 && /Fulltime 9/.test(r.alt) && !r.words && r.top >= 0 && r.bottom <= r.first && r.last <= sizes[i][1] && Math.round(r.h) === 64 && Math.round(r.top) === 8),   // (v246: 64 high, 8 down, as the template)
      'the title is the Fulltime 9 logo, above the menu with the menu whole on the screen: ' + lg.map((r, i) => r ? sizes[i].join('x') + ' ' + Math.round(r.h) + ' px tall, the last button at ' + Math.round(r.last) : 'no logo').join('; ') + ' (v223)');
    // (v224) THE TITLE PAGE AS LAID OUT IN THE STUDIO, AND ONE FONT: CONTINUE, LOAD GAME, NEW CAREER, EXHIBITION and SETTINGS in one
    // column down the middle, 257 wide and 12 apart, NEW CAREER lit with no game saved, the labs off it; Roboto Condensed for every word
    { const c = await browser.newContext({ viewport: { width: 852, height: 393 } }); const pg = await c.newPage(); await pg.goto('file://' + copy); await pg.waitForTimeout(800);
      const t = await pg.evaluate(async () => { await document.fonts.ready;
        const btns = [...document.querySelectorAll('#smItems .smBtn')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect();
          return { t: b.textContent.replace('▶', '').trim(), l: r.left, w: r.width, top: r.top, bottom: r.bottom, sel: b.classList.contains('sel'), font: getComputedStyle(b).fontFamily }; });
        let ftc = 0; for(const sh of document.styleSheets){ let rs; try{ rs = sh.cssRules; }catch(e){ continue; } for(const r of rs) if(r.selectorText && r.style && /^\s*['"]?FTC Dot/.test(r.style.fontFamily || '') && !/^(#pressModal|#paperWarn|:is\(#pressModal, #pileModal\))/.test(r.selectorText)) ftc++; }   // (style rules: the pixel font's own @font-face is there for the symbols; the press room, v406, and your office, v408, are all in pixels)
        return { btns, ftc, rc: document.fonts.check('600 14px "Roboto Condensed"'), labs: [...document.querySelectorAll('#smItems [data-act$="lab"], #smItems [data-act="skills"]')].filter(b => b.offsetParent).length }; });
      await c.close();
      const bt = t.btns, gaps = bt.slice(1).map((x, i) => Math.round(x.top - bt[i].bottom)), lit = bt.find(x => x.sel);
      ok(bt.map(x => x.t).join(',') === 'CONTINUE,LOAD GAME,NEW CAREER,EXHIBITION,SETTINGS' && bt.every(x => Math.abs(x.l - bt[0].l) < 1 && Math.abs(x.w - 232) < 1.5 && Math.abs(x.l + x.w / 2 - 426) < 1.5)
        && gaps.every(g => g === 8) && lit && lit.t === 'NEW CAREER' && t.labs === 0,   // (v246: four columns of the grid, 8 apart, as the template)
        'the title page as its template: ' + bt.map(x => x.t).join(', ') + ', one column down the middle, ' + Math.round(bt[0] ? bt[0].w : 0) + ' wide, ' + gaps.join('/') + ' apart, ' + (lit ? lit.t : 'nothing') + ' lit, ' + t.labs + ' labs (v224)');
      ok(t.rc && t.ftc === 0 && bt.every(x => /^"?Roboto Condensed/.test(x.font)), 'one font for every word: Roboto Condensed, loaded, and no rule leading with the pixel font (kept for the symbols alone) (v224)'); }
    ok(/^"?Roboto Condensed/.test(one.font), 'one font throughout: Roboto Condensed since v224 (' + one.font + ')');
  }
  await page.tap('[data-setclose]'); await page.waitForTimeout(100);
  await page.$eval('#smItems [data-act="skills"]', b => b.click()); await page.waitForTimeout(300);
  await check('skill moves', ['#skillsOverlay .tplTitle', '#skillsOverlay .skHint', '#skGrid .skCard', '#skList', '[data-skclose]']);   // (v277: the list scrolls -- its rows below aren't on the screen till it's scrolled)
  { const sk = await skillsPage(page);
    ok(sk.all.length === 35 && sk.all[2] === 'touch' && sk.seen.join() === sk.all.join() && !sk.cut.length && sk.drawn && sk.moving && sk.one && sk.reach && sk.kept,
      w + 'x' + h + ': SKILL MOVES as its template (v246; v387 twenty-eight, v389 thirty-four, v412 thirty-five, in one column on the right that scrolls: the last scrolled to, ' + (sk.kept ? 'and picked where it is' : 'BUT picking it jumps the list') + '): all the moves as rows, each name whole and each picked in turn into the box on the left, what to draw drawn and its clip playing' + (sk.cut.length ? ' -- cut: ' + sk.cut.join(', ') : '') + (sk.seen.join() !== sk.all.join() ? ' -- seen ' + sk.seen.join(' ') : '') + (!sk.drawn ? ' -- not drawn' : '') + (!sk.moving ? ' -- clips still' : '')); }
  await page.tap('[data-skclose]'); await page.waitForTimeout(100);
  // (v246) THE START SECTION AS ITS TEMPLATES: on the grid (twelve columns 8 apart between the margins, C one column) --
  // NEW CAREER's slots in a box from the third column to the tenth, 56 high and 8 apart, BACK top left (two columns by 36,
  // 8 down) and the title beside it; the maker's two boxes, seven columns and five, CLUB KIT CREST at the header's right
  // end; HOW TO PLAY's eight in two columns of four, down the first then the second
  { const G = await page.evaluate(() => { const cs = getComputedStyle(document.documentElement), px = v => parseFloat(v);
      const t = document.createElement('div'); t.style.cssText = 'position:fixed;left:var(--tplL);width:var(--tplC);top:0;height:1px'; document.body.appendChild(t); const r = t.getBoundingClientRect(); t.remove(); return { L: r.left, C: r.width }; });
    const near = (a, b) => Math.abs(a - b) <= 1;
    await page.tap('#smItems [data-act="new"]'); await page.waitForTimeout(200);
    const sl = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), b = R(document.querySelector('#newPanel .tplBack')), ti = R(document.querySelector('#newPanel .tplTitle')), box = R(document.getElementById('newSlotList')),
      rows = [...document.querySelectorAll('#newSlotList .slotBtn')].map(R); return { b: [b.left, b.top, b.width, b.height], ti: ti.left - b.right, box: [box.left, box.top, box.width], below: innerHeight - 16 - box.bottom, h: rows.map(q => Math.round(q.height)), gap: rows.slice(1).map((q, i) => Math.round(q.top - rows[i].bottom)),
        menu: getComputedStyle(document.querySelector('#startMenu > .smCenter')).visibility }; });
    const slOk = near(sl.b[0], G.L) && sl.b[1] === 8 && near(sl.b[2], 2 * G.C + 8) && sl.b[3] === 36 && sl.ti >= 6 && sl.ti <= 12 && near(sl.box[0], G.L + 2 * G.C + 16) && sl.box[1] >= 52 && Math.abs((sl.box[1] - 52) - sl.below) <= 1 && near(sl.box[2], 8 * G.C + 56)
      && sl.h.join() === '56,56,56' && sl.gap.join() === '8,8' && sl.menu === 'hidden';
    await page.tap('#newSlotList .slotBtn >> nth=2'); await page.waitForSelector('#mgrMaker.on', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(200);
    const mk = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), l = R(document.querySelector('#mgrMaker .mkL')), r = R(document.querySelector('#mgrMaker .mkR')), tabs = [...document.querySelectorAll('#mgrMaker .tplTabs .mkTab')].map(R), go = R(document.getElementById('mgGo'));
      return { l: [l.left, l.top, l.width], r: [r.left, r.width, innerWidth - r.right], tabsEnd: innerWidth - tabs[tabs.length - 1].right, tabs: tabs.map(q => Math.round(q.width) + 'x' + Math.round(q.height)), goIn: go.left >= r.left && go.right <= r.right && go.bottom <= r.bottom, wells: [...document.querySelectorAll('#mgrMaker .tplWell')].map(w => w.textContent) }; });
    const mkOk = near(mk.l[0], G.L) && mk.l[1] === 52 && near(mk.l[2], 7 * G.C + 48) && near(mk.r[1], 5 * G.C + 32) && near(mk.r[2], G.L) && near(mk.tabsEnd, G.L) && mk.tabs.join() === '60x36,60x36,60x36,60x36' && mk.goIn && mk.wells.join() === 'YOU AND YOUR CLUB,ON THE SCOREBOARD';
    await page.tap('#mgrMaker [data-mm="cancel"]'); await page.waitForTimeout(200);
    await page.evaluate(() => { const b = document.querySelector('#newPanel [data-act="back"]'); if(b && b.offsetParent) b.click(); }); await page.waitForTimeout(150);
    await page.evaluate(() => window.__T && window.__T.ctlShow ? window.__T.ctlShow({}) : null);
    const ct = await page.evaluate(() => { const m = document.getElementById('ctlModal'); if(!m.classList.contains('on')) return null; const R = e => e.getBoundingClientRect(), rows = [...m.querySelectorAll('.ctlRow')].map(e => ({ k: e.querySelector('b').textContent, r: R(e) })), go = R(m.querySelector('[data-ctl="go"]')), card = R(m.querySelector('.ctlCard'));
      return { order: rows.map(x => x.k).join(), cols: [...new Set(rows.map(x => Math.round(x.r.left)))].length, h: [...new Set(rows.map(x => Math.round(x.r.height)))].join(), firstCol: rows.slice(0, 4).every(x => Math.round(x.r.left) === Math.round(rows[0].r.left)), go: [Math.round(card.right - go.right), Math.round(card.bottom - go.bottom)], tap: rows.every(x => true) }; });
    if(ct) await page.evaluate(() => window.__T.ctlHide());
    ok(slOk && mkOk && (!ct || (ct.order === 'MOVE,PASS,SHOOT,CROSS,SKILL,DEFENDING,CORNERS,MENU' && ct.cols === 2 && (ct.h === '48' || (h < 370 && ct.h === '44')) && ct.firstCol && ct.go[0] <= 6 && ct.go[1] <= 6)),
      w + 'x' + h + ': the Start screens as their templates (v246): NEW CAREER\'s slots in a box from the 3rd column to the 10th (v292: in the middle between the header and the foot), 56 high and 8 apart, BACK (2 columns by 36, 8 down) and the title beside it, the menu hidden behind; the maker\'s boxes 7 and 5 columns, CLUB KIT CREST 60 x 36 at the header\'s end, NEXT in the right box' + (ct ? '; HOW TO PLAY\'s eight in two columns of four, BACK TO THE GAME bottom right' : '')
      + (slOk && mkOk && (!ct || ct.order === 'MOVE,PASS,SHOOT,CROSS,SKILL,DEFENDING,CORNERS,MENU') ? '' : ' -- ' + JSON.stringify({ G, sl, mk, ct }))); }
  await page.tap('#smItems [data-act="exhibition"]'); await page.waitForTimeout(200);
  await check('exhibition', ['#exhGo', '#exhPanel [data-act="back"]']);
  await page.tap('#exhPanel [data-act="back"]'); await page.waitForTimeout(100);
  await page.tap('#smItems [data-act="new"]'); await page.waitForTimeout(200); await page.tap('#newSlotList .slotBtn >> nth=1'); await page.waitForTimeout(300);
  await check('new career', ['#mgGo', '#mgrMaker [data-mm="cancel"]', '#mgName', '#mgClubIn']);
  await page.tap('#mgrMaker [data-mm="cancel"]'); await page.waitForTimeout(200);
  await newCareer(page);
  await check('hub', ['#chBottom button', '#chCampus .bldg', '#chCampus .bn', '.chMenuBtn', '.cpStats', '.cpPapers', '.chCoin', '#chNextB', '#chNextB .ngTop', '#chNextB .ngC > b', '#chNextB .ngC > i']);   // (v352: the coins in the top bar; v376: the next game on the left, the cards)
  { // (v376) THE HUB AS C1 G OF ITS MOCKUPS: the top bar over a box and nine cards -- the next game on the left, wider than a
    // card, its button and the papers' at its foot; the cards three by three beside it, as tall as it; the week in the top bar whole
    await page.waitForTimeout(150);
    const c = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), ph = document.getElementById('chPhase'), rg = document.createRange(); rg.selectNodeContents(ph); const top = R(document.querySelector('.chTop')), g = R(document.querySelector('.chGame')), B = [...document.querySelectorAll('#chCampus .bldg')].map(R), nav = R(document.getElementById('chCampus')), btn = R(document.getElementById('chBottom')), pap = R(document.querySelector('.cpPapers'));
      const mid = (a, b) => Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) < 1, C = [...document.querySelectorAll('#chCampus .bldg')];
      return { week: rg.getBoundingClientRect().width <= R(ph).width + 0.05, phase: ph.textContent, bar: top.bottom <= g.top && top.bottom <= nav.top, side: g.right <= nav.left && Math.abs(g.top - nav.top) < 1.5 && Math.abs(g.bottom - nav.bottom) < 1.5, wide: g.width > B[0].width * 1.2,
        cols: new Set(B.map(b => Math.round(b.left))).size, rows: new Set(B.map(b => Math.round(b.top))).size, foot: btn.bottom <= g.bottom && pap.right <= btn.left && btn.right <= g.right, set: C.every(e => mid(R(e.querySelector('.bn')), R(e)) && mid(R(e.querySelector('.hic')), R(e)) && R(e.querySelector('.hic')).top >= R(e.querySelector('.bn')).bottom - 1),
        clash: C.filter(e => { const b = R(e.querySelector('.bBadge')), s = document.createRange(); s.selectNodeContents(e.querySelector('.bn')); const n = s.getBoundingClientRect(); return b.width && n.right > b.left - 1 && n.bottom > b.top && n.top < b.bottom; }).map(e => e.dataset.bldg).join(), play: parseFloat(getComputedStyle(document.querySelector('#chBottom button')).fontSize) }; });
    ok(c.week && c.bar && c.side && c.wide && c.cols === 3 && c.rows === 3 && c.foot && c.set && !c.clash && c.play >= 12,
      w + 'x' + h + ': the hub as C1 G (v376) -- the next game on the left, its button (' + c.play + ' px) and the papers\' at its foot, nine cards three by three beside it, name over icon, no mark on a name, the week whole ("' + c.phase + '")' + (c.clash ? ' -- on a name: ' + c.clash : ''));
    await page.evaluate(() => { const a = document.getElementById('chNextB'); a.click(); }); await page.waitForTimeout(400);   // (the table, over the hub)
    await check('the table', ['#brPane', '#brPane .brHead button', '#brPane .brStage']);
    for(const t of ['fx', 'st']){ await page.tap('#brPane .brHead [data-k="' + t + '"]'); await page.waitForTimeout(120); await check(t === 'fx' ? 'the fixtures' : 'the stats', ['#brPane', '#brPane .brHead button', '#brPane .brStage', '#brPane .lgB']); }   // (v399)
    await page.tap('#brPane [data-br="x"]'); await page.waitForTimeout(150);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });   // (the buildings open at once; NEXT DAY's sunset is manager-career.mjs's)
  const audit = [];   // (v177, the handoff's J1: no sentence longer than a label on a building's screen, by default -- its words a tap away)
  const HUBBOX = { history: '#careerHub .chCoin[data-ft="Club overview"]' };   // (v263: NEWS, FIXTURES and THE CLUB from the hub's boxes; v352: the next game for FIXTURES, the funds coin for THE CLUB, NEWS in the MENU)
  const openB = async b => { if(b === 'news' || b === 'fixtures'){ await page.tap('.chTop [data-hub="menu"]'); await page.waitForSelector('#hubMenu [data-hm="' + b + '"]'); await page.tap('#hubMenu [data-hm="' + b + '"]'); }
    else await page.tap(HUBBOX[b] || `#chCampus [data-bldg="${b}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80); };
  const J1 = () => [...document.querySelectorAll('#bldgPanel *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
    .map(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim()).filter(t => t.length > 48);
  await page.evaluate(() => { const M = window.__MG; M.mgMarketOpen(M.d); M.mgSave(M.d); M.renderHub(); });   // (v399: TRANSFERS before the phone's answered is the phone)
  for(const b of ['club', 'plan', 'train', 'squad', 'stadium', 'market', 'physio', 'scouting', 'academy', 'news', 'history']){   // (v399: the FIXTURES beside the table, above)   // (v274: GAMEPLAN, FINANCES gone)   // (v269: SQUAD in STAFF's place, the coaches Training's fourth tab)
    await openB(b);
    let tabs = await page.$$eval('#bpTabs .bpTab', ns => ns.map(n => n.textContent));
    if(!tabs.length && await page.$('#bpBody .laActs [data-mg="goclub"]')){   // (not yet: its levels, the clubhouse it needs -- then the clubhouse built up to it; v383: in the Physio's look)
      await check(b + ' / waits for its clubhouse', ['.bpTopBack', '#bpBody', '#bpChip', '#bpBody .laActs .tplBtn', '#bpBody .bdR', '#bpBody .phV']); await lafit(b + ' / waits for its clubhouse');
      await page.evaluate(() => { const M = window.__MG, d = M.d; d.budget = 1e9; d.top = 4; while(M.lvOf(d, 'club') < 4) M.bldUp(d, 'club'); M.mgSave(d); M.renderHub(); });
      await page.tap('.bpTopBack'); await page.waitForTimeout(80); await openB(b); }
    if(!tabs.length && await page.$('#bpBody .laActs [data-mg="up"]') && await page.$('#bpBody .lvPg')){   // (one to buy: NOT BUILT, what it'd do, BUILD IT -- then its own screen)
      await check(b + ' / to buy', ['.bpTopBack', '#bpBody', '#bpChip', '#bpBody .laActs .tplBtn', '#bpBody .bdR', '#bpBody .phV']); await lafit(b + ' / to buy');
      await page.evaluate(() => { window.__MG.d.budget = 1e9; }); await page.tap('#bpBody .laActs [data-mg="up"]'); await page.waitForTimeout(150);
      tabs = await page.$$eval('#bpTabs .bpTab', ns => ns.map(n => n.textContent)); }
    if(!tabs.length){ await check(b, ['.bpTopBack', '#bpBody', '.mgPager', '#bpFoot .mgBtn', '#bpBody .clGo .mgBtn', '#bpBody .clGo .tplBtn', '#bpBody .bsTiles', '#bpBody .thRow', '#bpBody .clKv']);
      if(w === 844 && h === 390 && ['club', 'squad', 'history'].includes(b)) for(const x of await page.evaluate(J1)) audit.push(b + ': "' + x.slice(0, 70) + '"'); }   // (v263: the pages with no tabs now, in J1's audit as they were as tabs; v269: the SQUAD's)
    for(const t of tabs){ await page.tap(`#bpTabs .bpTab:text-is("${t}")`); await page.waitForTimeout(80);
      await check(b + ' / ' + t, ['.bpTopBack', '#bpTabs .bpTab', '#bpBody', '.mgPager', '.tbBestS', '.selRow', '.shTile', '.shCh', '.shDkLbl', '.shOpt', '.shPh .shPhB', '.shSdHd .tbBestS', '.shNote',   // (v311: GAMEPLAN's Team sheet -- v312 its pitch, the tiles, the dock's chips and switch, BEST 9; v313 the dock's SQUAD -- and Instructions, v313 their sheet's choices and switch, ✕ and BACK TO USUAL; v315 the rail's tags, BACK TO USUAL gone)
        '#bpChip', '#bpBody .laTop .laChip', '#bpBody .laTop .laDrop', '#bpBody .laActs .tplBtn', '#bpBody .clTl', '#bpBody .bdR', '#bpBody .gdS', '#bpBody .a7Pm', '#bpBody .a7Back']);   // (v353: layout A's head chip, chips and buttons; v366 the club's tiles, the levels, the ground's stands, a price's - and +, a card's way back)
      await lafit(b + ' / ' + t);
      if(w === 844 && h === 390 && b !== 'news') for(const x of await page.evaluate(J1)) audit.push(b + ' / ' + t + ': "' + x.slice(0, 70) + '"');   // (v177: J1's audit -- the news is the game's voice)
      if(b === 'stadium' && t !== 'Sponsors'){ await page.tap('#bpBody .gdS.built'); await page.waitForTimeout(80);   // (v353: a stand tapped, its own card -- on GROUND what's on it and what can be, on TICKETS its price and its home games -- at every size)
        await check(b + ' / ' + t + ' / a stand', ['#bpBody .laCard', '#bpBody .a7Back', '#bpBody .laActs .tplBtn', '#bpBody .a7Pm']); await lafit(b + ' / ' + t + ' / a stand');
        if(w === 844 && h === 390) for(const x of await page.evaluate(J1)) audit.push(b + ' / ' + t + ' / a stand: "' + x.slice(0, 70) + '"'); }
      if(b === 'club' && t === 'Club') for(const k of ['v', 'f']){ await page.evaluate(k => { const M = window.__MG; document.querySelector('#bpBody .clTl[data-v="' + k + '"]').click(); }, k); await page.waitForTimeout(600);   // (v366: a tile opened over the four, its graph and what moved it)
        await check(b + ' / ' + t + ' / ' + k, ['#bpBody .clBig', '#bpBody .clBH .a7Back', '#bpBody .clRg button', '#bpBody .laCard']); await lafit(b + ' / ' + t + ' / ' + k);
        if(w === 844 && h === 390) for(const x of await page.evaluate(J1)) audit.push(b + ' / ' + k + ': "' + x.slice(0, 70) + '"');
        await page.tap('#bpBody .clBH .a7Back'); await page.waitForTimeout(600); }
      if(b === 'squad') { await page.tap('#bpBody .laRows .laRow'); await page.waitForTimeout(80);   // (v366: a man tapped, his card over the dressing room's or the wage bill's)
        await check(b + ' / ' + t + ' / a man', ['#bpBody .laCard', '#bpBody .a7Back', '#bpBody .laActs .tplBtn', '#bpBody .m7T']); await lafit(b + ' / ' + t + ' / a man');
        if(w === 844 && h === 390) for(const x of await page.evaluate(J1)) audit.push(b + ' / ' + t + ' / a man: "' + x.slice(0, 70) + '"'); }
      if(b === 'stadium' && t === 'Sponsors'){   // (v353: an ad board's offer in its card, TAKE and NOT NOW -- v264-v352 the sponsors' OFFERS -- at every size)
        await page.evaluate(() => { const M = window.__MG, d = M.d; d.spOff = [M.spOfferFor(d, 'board', new Set())]; M.mgSave(d); M.paintBuilding(); }); await page.waitForTimeout(80); await page.tap('#bpBody .laRows .laRow:has(.laTag)'); await page.waitForTimeout(80);
        await check(b + ' / ' + t + ' / an offer', ['#bpBody .spOf', '#bpBody .a7Back', '#bpBody .laActs .tplBtn']); await lafit(b + ' / ' + t + ' / an offer');
        if(w === 844 && h === 390) for(const x of await page.evaluate(J1)) audit.push(b + ' / an offer: "' + x.slice(0, 70) + '"');
        await page.evaluate(() => { const M = window.__MG, d = M.d; d.spOff = []; M.mgSave(d); M.paintBuilding(); }); await page.waitForTimeout(80); } }
    await page.tap('.bpTopBack'); await page.waitForTimeout(80);
  }
  ok(!fails.length, w + 'x' + h + ': every menu screen fits, and nothing on it scrolls but a list (one waiting for its clubhouse, one to buy, every building\'s every tab, a stand tapped on GROUND, a sponsor\'s offer, SQUAD, GAMEPLAN, NEWS, FIXTURES, THE CLUB)' + (fails.length ? ' -- ' + fails.slice(0, 3).join(' | ') : ''));
  ok(!lafails.length, w + 'x' + h + ': layout A\'s pages (v353: the clubhouse, the squad, the stadium, the market, every tab) -- nothing out of its box, no button, chip, tab, box, tile, part\'s, place\'s or level\'s name cut, the chip clear of the tabs' + (lafails.length ? ' -- ' + lafails.slice(0, 10).join(' | ') : ''));
  if(w === 844 && h === 390) ok(!audit.length, 'J1\'s audit: no building\'s screen, any tab (and the town hall, THE CLUB, v263, and the SQUAD, v269), shows a sentence longer than a label by default (48 characters; the news excepted)' + (audit.length ? ' -- ' + audit.slice(0, 4).join(' | ') : ''));
  { // (v343) NO FOOTER: the grass along the career's foot (v225) is gone, and the campus and every building run down to the
    // safe line instead: 21 px up at 393 high, 8 px at the least (372 px down at 390 high; 8 px above the foot on a shorter screen)
    const low = sel => page.evaluate(sel => { const page = sel === '#careerHub' ? ['#chCampus', '.chGame', '#chBottom'] : ['#bldgPanel .bpInner'];
      return Math.max(...page.map(s => document.querySelector(s).getBoundingClientRect().bottom)); }, sel);
    const want = h - Math.max(8, h - 372), feet = await page.evaluate(() => document.querySelectorAll('.cfFoot').length);
    const hubL = await low('#careerHub');
    await page.tap('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(100); const bldL = await low('#bldgPanel');
    await page.tap('.bpTopBack'); await page.waitForTimeout(80);
    ok(feet === 0 && footOnTitle === 0 && Math.abs(hubL - want) < 1.5 && Math.abs(bldL - want) < 1.5, w + 'x' + h + ': no grass along the foot (v343): the campus ends at '
      + Math.round(hubL) + ' px and the Clubhouse at ' + Math.round(bldL) + ' px, on the safe line (' + want + ' px)'); }
  if(w === 844 && h === 390){   // (v220) THE CAREER BACK IN THE PIXEL KIT: Fulltime 9's look (v206) and its type (v207) taken off the hub and the Tactics
    const hub = await page.evaluate(() => { const q = s => document.querySelector(s), fam = e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(), n = parseInt(hex.slice(1), 16);
      return { ft: [...document.querySelectorAll('#ftTop, .ftCard, .ftCampus, .tacV, .tpV, .ptkFig')].length, crest: !!q('.chTop #chClub'), week: !!q('#careerHub .chGame #chBottom'), strip: !!q('.chTop #cpStats'),
        font: fam(q('#chClub')), bg: getComputedStyle(q('#careerHub')).backgroundColor, want: 'rgb(' + (n >> 16) + ', ' + (n >> 8 & 255) + ', ' + (n & 255) + ')',
        roboto: [...document.fonts].some(f => /Roboto/.test(f.family)) }; });
    await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80);   // (v274: GAMEPLAN)
    await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(120);   // (v311: the Team sheet; the Tactics before)
    const tac = await page.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(), f = R('#bpBody .shPf'), k = R('#bpBody .shDock');
      const mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, T = [...document.querySelectorAll('#bpBody .shPf .shTile.pc')], gk = T.find(e => e.dataset.k === '0'), F = T.filter(e => e !== gk);
      const bar = R('#bpBody .shBar');   // (v322: the squad down the right, the box's whole height; under the pitch WITH BALL / WITHOUT and the chips)
      return { below: k.left >= f.right - 1 && k.top <= f.top + 1 && k.bottom >= bar.bottom - 1 && bar.top >= f.bottom - 1 && bar.right <= k.left + 1 && !document.querySelector('#bpBody .shDock [data-tdrop], #bpBody .shSeg2'), side: !!gk && F.length === 8 && F.every(e => mid(e) > mid(gk)),
        faces: T.filter(e => e.querySelector('.shMan img.shBody')).length, figs: document.querySelectorAll('#bpBody .ptkFig, #bpBody .tpV').length, font: getComputedStyle(document.getElementById('bpTitle')).fontFamily.split(',')[0].replace(/["']/g, '').trim() }; });
    await page.tap('.bpTopBack'); await page.waitForTimeout(80);
    ok(!hub.ft && hub.crest && hub.week && hub.strip && hub.font === 'Roboto Condensed' && hub.bg === hub.want && hub.roboto,
      'the career\'s home in the pixel kit: no Fulltime 9 cards or cream (the hub on the scheme\'s ' + hub.bg + '); v244: the crest, the club and the week in the top bar, the week\'s button beside it; its words in Roboto Condensed (v224)');
    ok(tac.below && tac.side && tac.faces === 9 && !tac.figs && tac.font === 'Roboto Condensed',
      'the Team sheet as a pitch (v312; three columns v311, the Tactics\' big pitch v226-v310): seen from the touchline, the keeper on the left and the eight beyond him, each shown by his face (' + tac.faces + '); the squad down the right (v322; the dock under it v313-v321), the men alone, and under the pitch WITH BALL / WITHOUT and the plan\'s chips (v322; v315-v321 on TACTICS alone); the title in Roboto Condensed (v224)');
  }
  { // THE WIDTH SHOWS ON THE PITCH and nobody overlaps: a four across the middle (3-4-1), COMPACT and WIDE, on the Gameplan's pitch (v312; v311 the team sheet's small one, the training pitch's before)
    await page.evaluate(() => { const d = window.__MG.d; d.lv.train = 4; window.__MG.mgSave(d); });   // (every shape: the training pitch's locks are manager-career.mjs's)
    await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForTimeout(120); await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(120);
    const d0 = await page.evaluate(() => [window.__MG.d.formation, window.__MG.d.width.atk]);
    // (v315: SHAPE and WIDTH under the pitch on TACTICS -- v313-v314 the dock's PLAN -- WITH BALL / WITHOUT on its card; the men on the Team sheet)
    const tabTo = async t => { await page.tap(`#bpTabs .bpTab:text-is("${t}")`); await page.waitForTimeout(120); };
    const showPh = async v => { await tabTo('Tactics'); await page.tap(`#bpBody .shPh [data-ctphase="${v}"]`); await page.waitForTimeout(100); await tabTo('Team sheet'); };
    const set = async (form, wd) => { await tabTo('Tactics'); await page.tap('#bpBody [data-tdrop="form"]'); await page.waitForTimeout(60); await page.tap(`#bpBody [data-cform="${form}"]`); await page.waitForTimeout(80);
      await page.tap('#bpBody [data-tdrop="width"]'); await page.waitForTimeout(60); await page.tap(`#bpBody [data-cwidth="${wd}"]`); await page.waitForTimeout(80); await tabTo('Team sheet'); };
    await set('3-4-1', '0.84'); const cpt = await apartTiles(page);
    await set('3-4-1', '1.18'); const wde = await apartTiles(page);
    await set('3-3-2', '0.84'); const c3 = await apartTiles(page); await set('3-3-2', '1.18'); const w3 = await apartTiles(page);
    // (v315) EVERY SHAPE, with the ball and without: no man on another (his badge and plate counted), none off the pitch
    const allBad = [], def0 = await page.evaluate(() => window.__MG.d.formDef);
    for(const ph of ['atk', 'def']){
      if(ph === 'def') await showPh('def');
      for(const f of await page.evaluate(() => Object.keys(window.__MG.FORMS))){
        await page.evaluate(([f, ph]) => { const M = window.__MG; M.setCareerForm(M.d, ph, f); M.paintBuilding(); }, [f, ph]); await page.waitForTimeout(40);
        const t = await apartTiles(page); if(t.over || t.out > 0) allBad.push(f + ' ' + ph + ' ' + JSON.stringify(t)); }
      if(ph === 'def') await showPh('atk'); }
    await page.evaluate(f => { const M = window.__MG; M.setCareerForm(M.d, 'def', f); M.paintBuilding(); }, def0);   // (his shape without the ball as it was)
    await set(d0[0], String(d0[1])); await page.tap('.bpTopBack'); await page.waitForTimeout(80);
    ok(!allBad.length, w + 'x' + h + ': every shape (' + 16 + '), with the ball and without -- no man on another, his badge and plate counted, none off the pitch (v315; v312-v314 counted the tiles only, and a badge sat on the plate of the man above)' + (allBad.length ? ' -- ' + allBad.slice(0, 4).join('; ') : ''));
    info(w + 'x' + h + ' the pitch: ' + JSON.stringify({ cpt, wde, c3, w3 }));
    ok(cpt.n === 9 && !cpt.out && !wde.out && !c3.out && !w3.out && !cpt.over && !wde.over && !c3.over && !w3.over && (w3.span > c3.span + 4 || w3.span >= c3.span && (c3.fill || c3.vspan >= c3.room - 12)),
      w + 'x' + h + ': a four across the middle (3-4-1), COMPACT and WIDE -- no tile off the pitch, up in its strip, or on another (v312: shPitchFit' + (cpt.sm || wde.sm ? ', the small tiles' : '') + '); a three (3-3-2), WIDE spreads it ' + c3.span + ' -> ' + w3.span + ' px' + (w3.span > c3.span + 4 ? '' : ' (v315: COMPACT already fills the pitch' + (c3.fill ? ', strip to foot,' : ', ' + c3.vspan + ' of ' + c3.room + ' px,') + ' with every badge clear)')
      + (cpt.over + wde.over + c3.over + w3.over ? ' -- ' + (cpt.over + wde.over + c3.over + w3.over) + ' overlapping' : '')
      + (cpt.out + wde.out ? ' -- off the pitch by ' + Math.max(cpt.out, wde.out) + ' px' : '')); }
  { // A LIST OF PLAYERS SCROLLS (v171: the handoff's J3), never over pages -- a finger up it, no buttons. The market's at
    // 844x390: no pager, eleven rows and more on the screen at once, the count over it the rows in it, a swipe moves it and
    // the filters and the column heads stay put (sticky), N MORE counts down and goes at the end, where the last man is.
    // Then the squad's, at every size: 25 men in it, every one reached by swiping from the top, the count 25, eleven rows
    // and more seen at once on a phone (844x390, 667x375; Safari's bar showing, 844x340, ten); and a finger ACROSS a man,
    // toward the little pitch, still carries him to a spot. (v353, layout A: BUY's list, its chips and heads over it and no
    // count; the squad's count on its ALL chip; five rows seen at once, rows of 34 to 37)
    const cdp = await ctx.newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const swipe = async (sel, dy) => { const r = await page.$eval(sel, e => { const q = e.getBoundingClientRect(); return { x: q.left + q.width * 0.4, y: q.top + q.height * 0.8 }; });
      await T('touchStart', r.x, r.y); for(let i = 1; i <= 10; i++){ await T('touchMove', r.x, r.y - dy * i / 10); await page.waitForTimeout(16); }
      await page.waitForTimeout(120); await T('touchEnd', r.x, r.y - dy); await page.waitForTimeout(150); };   // (held still at the end: no fling)
    const look = sel => page.evaluate(sel => { const b = document.querySelector(sel), br = b.getBoundingClientRect(), t = b.querySelector('.plTop'), top = t ? t.getBoundingClientRect().bottom : br.top, P = b.parentElement;
      const rows = [...b.querySelectorAll('.mgRow')].filter(r => r.getClientRects().length), seen = rows.filter(r => { const q = r.getBoundingClientRect(); return q.top >= top - 1 && q.bottom <= br.bottom + 1; }).map(r => r.dataset.pid);
      const fade = P.querySelector(':scope > .plFade'), f = b.querySelector('.mkFilters') || P.querySelector('.mkFilters, :scope > .laTop'), fr = f && f.getBoundingClientRect(), c = b.querySelector('.plCols') || P.querySelector('.plCols, :scope > .laCols'), cr = c && c.getBoundingClientRect();   /* (v257: the market's filters and heads over the list, in its box; v353 layout A's chips and heads) */
      const nb = b.querySelector('.plN') || P.querySelector('.plN, :scope > .laTop .laChip[data-v="all"] b');   /* (v252: the squad's count in its box's well, over the rows; v353 on its ALL chip) */
      return { pager: !!P.querySelector('.fitPager, [data-pages]'), rows: rows.length, seen, n: nb ? +nb.textContent : NaN, last: rows.length ? seen.includes(rows[rows.length - 1].dataset.pid) : true,
        more: fade && !fade.classList.contains('end') ? parseInt(fade.textContent) || 0 : 0, end: !!fade && fade.classList.contains('end'), st: Math.round(b.scrollTop), max: b.scrollHeight - b.clientHeight,
        stuck: (!f || fr.top >= br.top - 1 && fr.bottom <= top + 1) && !!cr && cr.top >= br.top - 1 && cr.bottom <= top + 1 || !!cr && !b.contains(c) && cr.bottom <= br.top + 1 && (!f || fr.bottom <= br.top + 1) }; }, sel);
    const L = '#bpBody .mgPaneL .plPane';
    if(w === 844 && h === 390){
      await page.tap('#chCampus [data-bldg="market"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Buy")'); await page.waitForTimeout(150);   // (v353: BUY, SEARCH before)
      const a = await look(L); await swipe(L, 150); const b = await look(L);
      await page.evaluate(L => { const e = document.querySelector(L); e.scrollTop = e.scrollHeight; e.dispatchEvent(new Event('scroll')); }, L); await page.waitForTimeout(100); const z = await look(L);
      info('the market list: ' + JSON.stringify({ top: { rows: a.rows, seen: a.seen.length, n: a.n, more: a.more }, swiped: { st: b.st, seen: b.seen.length, more: b.more, stuck: b.stuck }, end: { st: z.st, max: z.max, last: z.last, more: z.more, end: z.end } }));
      ok(!a.pager && a.rows > 30 && a.seen.length >= 5 && a.more > 0 && a.more <= a.rows - a.seen.length, 'the market\'s list (BUY): no pages, ' + a.seen.length + ' rows on the screen at once, ' + a.rows + ' in it, ' + a.more + ' MORE');   // (v225: 10 rows, the footer under the page; 11 before. v257: 7, the template's well, filters and heads over them. v352: 6, the career bar over the page. v353: 5, layout A's rows of 37 -- and no count over it)
      ok(b.st >= 100 && b.more < a.more && b.stuck && !b.seen.includes(a.seen[0]), 'a finger up it: it moves (' + b.st + ' px), N MORE counts down (' + a.more + ' -> ' + b.more + '), the filters and the column heads stay where they were');
      ok(z.st >= z.max - 1 && z.last && z.end && z.more === 0, 'at its foot: the last man on the screen, and no N MORE');
      await page.tap('.bpTopBack'); await page.waitForTimeout(80); }
    { const n0 = await page.evaluate(() => { const M = window.__MG, d = M.d, n0 = d.roster.length, R = ['GK', 'DEF', 'MID', 'ATT'];
        while(d.roster.length < 25) d.roster.push(M.mgNewPlayer(d, R[d.roster.length % 4], 45, 24)); M.mgSave(d); M.renderHub(); return n0; });
      await page.tap('#chCampus [data-bldg="squad"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Contracts")'); await page.waitForTimeout(150);
      const a = await look(L), got = new Set(a.seen); let z = a, k = 0;
      while(z.st < z.max - 1 && k++ < 20){ await swipe(L, 120); z = await look(L); z.seen.forEach(x => got.add(x)); }
      const want = 5, back = (await onScreen(page, ['.bpTopBack', '#bpTabs .bpTab', '#bpBody .mgPaneL .laTop .laChip', '#bpBody .mgPaneL .laCols'])).length;   // (v252: the template's rows of 28, eight on the screen -- 11 and 10 before, rows of 22. v352: seven, six at 844x340, the career bar over the page. v353: five, layout A's rows of 34 to 37, its chips and heads over them)
      info(w + 'x' + h + ' the squad: ' + JSON.stringify({ n: a.n, rows: a.rows, seen: a.seen.length, swipes: k, reached: got.size, more0: a.more, endMore: z.more, end: z.end }));
      ok(!a.pager && a.n === 25 && a.rows === 25 && a.seen.length >= want && got.size === 25 && z.end && !back,
        w + 'x' + h + ': a squad of 25 -- ' + a.seen.length + ' rows seen at once, every man reached by swiping from the top (' + got.size + ' in ' + k + ' swipes, no taps), 25 over the list and 25 in it');
      const np = await page.evaluate(() => document.querySelectorAll('#bpBody .sqPitch, #bpBody .tpitch, #bpBody .ptk').length);
      ok(!np, w + 'x' + h + ': Contracts has no little pitch beside the list (v265: the team is Training\'s; v252-v264 a man dragged from the list onto it)');
      { await page.evaluate(L => { const e = document.querySelector(L); e.scrollTop = e.scrollHeight; e.dispatchEvent(new Event('scroll')); }, L); await page.waitForTimeout(80);
        const s0 = await page.$eval(L, e => e.scrollTop), pid = (await look(L)).seen.slice(-2)[0];
        await page.tap(`#bpBody .laRows .laRow[data-pid="${pid}"]`); await page.waitForTimeout(150);
        const p = await page.evaluate(([L, pid]) => ({ st: document.querySelector(L).scrollTop, on: !!document.querySelector(`#bpBody .laRows .laRow.on[data-pid="${pid}"]`), card: !!document.querySelector('#bpBody .mgPaneR .laCard .a7Nm b') }), [L, pid]);
        ok(p.on && p.card && Math.abs(p.st - s0) <= 2, w + 'x' + h + ': a man near the foot of the list tapped: his card in short (v353), his row lit, and the list where it was (' + Math.round(s0) + ' -> ' + Math.round(p.st) + ' px)'); }
      await page.evaluate(n0 => { const M = window.__MG, d = M.d; d.lineup = null; d.roster.splice(n0); M.mgSave(d); M.renderHub(); }, n0);
      await page.tap('.bpTopBack'); await page.waitForTimeout(80); }
  }
  { // (v366) THE CLUBHOUSE'S BUILDING, the A7 page (v263-v352 a town hall, v353 layout A's rows) -- at every size: its three
    // tabs (CLUB, BUILDING, RECORDS), no pages, nothing off it or out of its box, no words cut; down the left the four levels
    // (a tick or its number, its name, what it opens, its price), the next picked; the card: its name, what it costs against
    // what you have, everything it opens with its mark, UPGRADE; level 1 tapped: BUILT; level 3: BUILD LEVEL 2 FIRST; at
    // the hall, BUILT, no button. Every level a tap to its card, everything there a tap from its sentence
    const lv0 = await page.evaluate(() => { const d = __MG.d, v = d.lv.club; d.lv.club = 1; __MG.mgSave(d); return v; });   // (at the shed: the hall's after, as an earlier scene left it)
    const b0 = await page.evaluate(() => { const d = __MG.d, v = d.budget; d.budget = 250000; __MG.mgSave(d); return v; });
    await page.tap('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
    const hall = async () => { const r = await page.evaluate(() => { const B = document.getElementById('bpBody'), q = s => [...B.querySelectorAll(s)], t = e => e ? e.textContent.trim() : undefined, C = B.querySelector('.laCard');
      const btn = C && C.querySelector('.laActs .tplBtn');
      return { tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(e => e.textContent).join(), on: t(document.querySelector('#bpTabs .bpTab.on')), chip: t(document.getElementById('bpChip')), paged: !!document.querySelector('#bldgPanel .fitPager'),
        rows: q('.bdL .bdR').map(e => e.dataset.k + ':' + t(e.querySelector('.bdT b')) + ':' + (t(e.querySelector(':scope > strong')) || 'built') + ':' + (e.classList.contains('done') ? 'done' : e.classList.contains('next') ? 'next' : 'later') + (e.classList.contains('on') ? '*' : '')).join(' / '),
        name: t(C && C.querySelector('.bdH')), box: q('.laCard .laBox').map(e => t(e.querySelector('i')) + ' ' + t(e.querySelector('b'))).join(' | '), red: /--bad/.test((q('.laCard .laBox b')[1] || { getAttribute(){ return ''; } }).getAttribute('style') || ''), done: t(C && C.querySelector('.bdOk')),
        opens: q('.bdO > div').map(e => t(e.querySelector('b')) + (e.querySelector('span > i') ? ':' + t(e.querySelector('span > i')) : '') + (e.querySelector('.hic svg') ? '*' : '')).join(' / '),
        btn: btn ? btn.textContent : undefined, off: !!btn && btn.disabled, others: q('[data-mg="up"], [data-mg="goto"], [data-mg="goclub"]').filter(e => e.dataset.b !== 'club').length,
        noTap: q('.bdO > div').filter(e => !e.dataset.xpl).map(t).concat(q('.bdL .bdR').filter(e => e.dataset.mg !== 'thlv').map(t)) }; });
      r.fit = (await onScreen(page, ['.bpTopBack', '#bpTabs .bpTab', '#bpChip', '#bpBody', '#bpBody .laCard', '#bpBody .bdR', '#bpBody .laActs .tplBtn'])).concat(await page.evaluate(LAFIT)); return r; };
    const lvTap = async k => { await page.tap(`#bpBody .bdR[data-mg="thlv"][data-k="${k}"]`); await page.waitForTimeout(120); };
    const c = await hall(); await lvTap(1); const c1 = await hall(); await lvTap(3); const c3 = await hall(); await lvTap(2);
    await page.evaluate(([lv, b0]) => { const d = __MG.d; d.lv.club = lv; d.budget = b0; __MG.mgSave(d); __MG.paintBuilding(); }, [lv0, b0]); await page.waitForTimeout(150); await lvTap(lv0);
    const c4 = await hall();
    if(w === 844 && h === 390) info('the Clubhouse\'s BUILDING: ' + JSON.stringify(c) + ' / LEVEL 1 tapped: ' + JSON.stringify({ name: c1.name, done: c1.done, opens: c1.opens, btn: c1.btn }) + ' / LEVEL 3: ' + JSON.stringify({ name: c3.name, box: c3.box, btn: c3.btn, off: c3.off }) + ' / at clubhouse ' + lv0 + ': ' + JSON.stringify({ chip: c4.chip, rows: c4.rows, name: c4.name, done: c4.done, opens: c4.opens, btn: c4.btn }));
    ok(c.tabs === 'Club,Building,Records' && c.on === 'Building' && !c.paged && !c.fit.length && c.chip === 'LEVEL 1 · THE SHED'
       && /^1:The shed:built:done \/ 2:The cabin:\$400K:next\* \/ 3:The clubhouse:\$[\d.]+[KM]:later \/ 4:The hall:\$[\d.]+[KM]:later$/.test(c.rows)
       && c.name === 'The cabin' && c.box === '' && c.opens === 'Physio:up to level 2* / Scouts* / Shirt sponsor* / Training:up to level 2* / Stadium:up to level 3*' && c.btn === 'UPGRADE · $400K' && c.off
       && c1.name === 'The shed' && c1.done === 'BUILT' && !c1.box && c1.opens === 'Training* / Stadium:up to level 2*' && c1.btn === undefined && !c1.fit.length
       && c3.name === 'The clubhouse' && c3.btn === 'REQUIRES LEVEL 2' && c3.off && !c3.fit.length && !c.others && !c1.others && !c3.others && !c.noTap.length && !c1.noTap.length
       && lv0 === 4 && c4.tabs === 'Club,Building,Records' && !c4.paged && !c4.fit.length && c4.chip === 'LEVEL 4 · THE HALL' && c4.rows === '1:The shed:built:done / 2:The cabin:built:done / 3:The clubhouse:built:done / 4:The hall:built:done*'
       && c4.name === 'The hall' && c4.done === 'BUILT' && c4.opens.split(' / ').length >= 3 && /Training:up to level 4\*/.test(c4.opens) && c4.btn === undefined && !c4.others,
      w + 'x' + h + ': the Clubhouse\'s BUILDING (v366, the A7 page) -- CLUB, BUILDING and RECORDS, no pages, nothing off it, out of its box or cut; the four levels down a line, the shed done, the cabin next and picked, each with its price; the card the cabin, no boxes, the five things it opens with their marks, UPGRADE · $400K not to be tapped; level 1 tapped: BUILT, no button; level 3: REQUIRES LEVEL 2; no other building\'s upgrade; at the hall, all four done, BUILT'
      + (c.fit.length || c1.fit.length || c3.fit.length || c4.fit.length || c.noTap.length || c.paged ? ' -- ' + JSON.stringify({ paged: c.paged, fit: c.fit.slice(0, 4), fit1: c1.fit.slice(0, 2), fit3: c3.fit.slice(0, 2), fit4: c4.fit.slice(0, 4), noTap: c.noTap.concat(c1.noTap) }) : ''));
    await page.tap('.bpTopBack'); await page.waitForTimeout(80); }
  { // (v353) THE CLUB, from the hub's money coin (v263-v352 the club overview: THE CLUB NOW, HISTORY and RECORDS, rows of 24)
    // -- at every size: the Clubhouse's CLUB tab, four tiles (v366: CLUB VALUE, FANS, LOYALTY, GLOBAL PRESENCE), each
    // its number, its line and a tap to open it; beside them what moved any of them THIS WEEK; no pages, nothing off it, out of its box or cut,
    // no buildings on it. Then RECORDS: ALL TIME, eight rows; THIS SEASON, six; the season's card, nine boxes (won, drawn,
    // lost; goals, points, played; seasons, promotions, titles), its body whole, LEAGUE TABLE and FIXTURES
    await page.tap('#careerHub .chCoin[data-ft="Club overview"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);   // (v352: the funds coin, the CLUB OVERVIEW box before)
    const look = async () => { const r = await page.evaluate(() => { const B = document.getElementById('bpBody'), q = s => [...B.querySelectorAll(s)], t = e => e ? e.textContent.trim() : undefined, C = B.querySelector('.laCard');
      return { title: t(document.getElementById('bpTitle')), tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(e => e.textContent).join(), on: t(document.querySelector('#bpTabs .bpTab.on')), paged: !!document.querySelector('#bldgPanel .fitPager'),
        tiles: q('.clTs > .clTl').map(e => t(e.querySelector('.clTH b'))).join(), vals: q('.clTs > .clTl > strong').map(t).join(), lines: q('.clTl .clSp polyline').length, open: !!B.querySelector('.clBig:not(.out)'), well: t(B.querySelector('.laR .a7Sec b')),
        noTap: q('.clTs > .clTl').filter(e => e.dataset.mg !== 'la' || e.dataset.k !== 'clK').length, bld: q('.clBld, [data-mg="up"], [data-mg="goto"]').length,
        chips: q('.laTop .laChip').map(e => t(e) + (e.classList.contains('on') ? '*' : '')).join(), recs: q('.laRows .laRow > .laNm:first-child b').map(t).join(' / '),
        card: t(C && C.querySelector('.laWho b')), boxes: C ? [...C.querySelectorAll('.laBox i')].map(t).join() : '', acts: C ? [...C.querySelectorAll('.laActs .tplBtn')].map(t).join(' / ') : '' }; });
      r.fit = (await onScreen(page, ['.bpTopBack', '#bpTabs .bpTab', '#bpChip', '#bpBody', '#bpBody .clTl', '#bpBody .laTop .laChip', '#bpBody .laCard', '#bpBody .laActs .tplBtn'])).concat(await page.evaluate(LAFIT)); return r; };
    const c = await look();
    await page.tap('#bpTabs .bpTab:text-is("Records")'); await page.waitForTimeout(120); const r = await look();
    await page.tap('#bpBody .laTop .laChip[data-k="laRec"][data-v="season"]'); await page.waitForTimeout(120); const rs = await look();
    await page.tap('#bpBody .laTop .laChip[data-k="laRec"][data-v="all"]'); await page.waitForTimeout(80);
    if(w === 844 && h === 390) info('THE CLUB: ' + JSON.stringify(c) + ' / RECORDS: ' + JSON.stringify(r) + ' / THIS SEASON: ' + rs.recs);
    ok(/CLUBHOUSE/.test(c.title) && c.tabs === 'Club,Building,Records' && c.on === 'Club' && !c.paged && !c.fit.length && c.tiles === 'CLUB VALUE,FANS,LOYALTY,GLOBAL PRESENCE' && /^\$[\d.]+[KM]?,/.test(c.vals) && c.lines === 4 && !c.open
       && c.well === 'THIS WEEK' && !c.noTap && !c.bld,
      w + 'x' + h + ': the CLUB tab from the hub\'s money coin (v366, the A7 page; v263-v352 the club overview\'s three boxes) -- CLUB VALUE (' + c.vals.split(',')[0] + '), FANS, LOYALTY and GLOBAL PRESENCE as tiles, a line each, each a tap to open it, what moved them THIS WEEK beside them; no pages, nothing off it, out of its box or cut, no buildings on it'
      + (c.fit.length || c.paged ? ' -- ' + JSON.stringify({ paged: c.paged, fit: c.fit.slice(0, 4) }) : ''));
    ok(r.on === 'Records' && r.chips === 'ALL TIME*,THIS SEASON' && r.recs === 'Most goals / Most games / Biggest win / Best crowd / Record signing / Record sale / Youngest / Youngest scorer'
       && rs.recs === 'Most goals / Most assists / Most games / Biggest win / Best crowd / Top signing' && r.card === 'SEASON 1' && r.boxes === 'WON,DRAWN,LOST,GOALS,POINTS,PLAYED,SEASONS,PROMOTIONS,TITLES'
       && r.acts === 'LEAGUE TABLE / FIXTURES' && !r.paged && !r.fit.length && !rs.fit.length,
      w + 'x' + h + ': RECORDS (v353; seven rows on the club overview before) -- ALL TIME eight rows, THIS SEASON six, the season\'s card its nine boxes whole and its body not scrolling, LEAGUE TABLE and FIXTURES; no pages, nothing off it, out of its box or cut'
      + (r.fit.length || rs.fit.length ? ' -- ' + JSON.stringify({ fit: r.fit.slice(0, 4), season: rs.fit.slice(0, 2) }) : ''));
    await page.tap('.bpTopBack'); await page.waitForTimeout(80); }
  { // THE GROUND FROM THE AIR (v402; from above v175-v401) -- at 844x390: the ground drawn in whole dots, filling its box; at
    // level 1 the North bleachers (their seats on them) and the South to build (its price); the card the whole ground, two
    // faces: this level's parts a row each with what it costs, then the next level, LEVEL UP not to be tapped yet. At level 4
    // four stands each with its seats and the four corners to build; a tap on the North Stand lights it and puts its own
    // jobs in the card, with a way back. And at every size the level 4 pages fit: GROUND, TICKETS and SPONSORS
    const plan = async stand => { await page.tap('#chCampus [data-bldg="stadium"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Ground")'); await page.waitForTimeout(150);
      const G = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = s => [...B.querySelectorAll(s)], t = e => e ? e.textContent.trim() : undefined, at = e => /\bat(\w+)/.exec(e.className)[1], lv = B.querySelector('.laActs [data-stad="upgrade"], .laActs .laBtn');
        const cv = B.querySelector('.gdAir canvas'), bx = B.querySelector('.gdAir').getBoundingClientRect(), dot = cv.clientWidth / cv.width * devicePixelRatio, F = q('.laCard .swP');
        return { built: q('.gdAir .gdS.built').map(e => at(e) + ':' + /^[\d,]+$/.test(t(e.querySelector('i')))).join(' '), open: q('.gdAir .gdS.open').map(e => at(e) + ':' + t(e.querySelector('i'))).join(' '),
          fills: cv.clientWidth >= bx.width - 1 && cv.clientHeight >= bx.height - 1, whole: Math.abs(dot - Math.round(dot)) < 0.02, dot: +dot.toFixed(2),
          lit: q('.gdAir .gdS.on').map(at).join(), name: t(B.querySelector('.laCard .a7Nm b')), secs: F.map(e => e.dataset.t).join(), costs: F[0] ? F[0].querySelectorAll('.gdR[data-v]').length : 0, up: t(lv), upOff: !!lv && lv.disabled, back: !!B.querySelector('.laCard .a7Back'), paged: !!B.querySelector('.fitPager') }; });
      const r = await G(); if(stand){ await page.tap('#bpBody .gdAir .gdS.atN'); await page.waitForTimeout(120); r.n = await G(); }
      await page.tap('.bpTopBack'); await page.waitForTimeout(80); return r; };
    const lv0 = await page.evaluate(() => { const d = __MG.d, v = d.stadium.lvl; d.stadium.lvl = 1; __MG.mgSave(d); return v; });
    if(w === 844 && h === 390){ const p1 = await plan();
      await page.evaluate(() => { const d = __MG.d; d.stadium.lvl = 4; __MG.mgSave(d); }); const p4 = await plan(true);
      info('the ground from above: ' + JSON.stringify({ p1, p4 }));
      ok(p1.built === 'N:true' && /^S:\+ \$[\d.]+K$/.test(p1.open) && p1.fills && p1.whole && !p1.paged && !p1.lit && !p1.back && /^LEVEL 1 · BLEACHERS,LEVEL 2 · /.test(p1.secs) && p1.costs >= 3 && /TO BUILD FIRST$/.test(p1.up) && p1.upOff
         && p4.built === 'N:true W:true E:true S:true' && p4.open.split(' ').filter(x => /^(NW|NE|SW|SE):/.test(x)).length === 4 && /LEVEL 5 · /.test(p4.secs)
         && p4.n.lit === 'N' && /^North/.test(p4.n.name) && p4.n.secs.split(',').length >= 2 && p4.n.back,
        'GROUND, the ground from the air (v402): at level 1 the North bleachers with their seats, the South to build (a price), drawn in whole dots (' + p1.dot + ' of the screen\'s) and filling its box; the card this level\'s ' + p1.costs + ' upgrades with their prices, then the next level, not to be tapped yet; at 4 four stands with their seats and four corners to build, the North Stand tapped lit and its own jobs in the card with a way back'); }
    await page.evaluate(() => { const d = __MG.d; d.stadium.lvl = 4; __MG.mgSave(d); });
    const lv4 = []; await page.tap('#chCampus [data-bldg="stadium"]'); await page.waitForTimeout(150);
    for(const t of ['Ground', 'Tickets', 'Sponsors']){ await page.tap(`#bpTabs .bpTab:text-is("${t}")`); await page.waitForTimeout(120);
      const bad = (await onScreen(page, ['.bpTopBack', '#bpTabs .bpTab', '#bpChip', '#bpBody', '#bpBody .laTop .laChip', '#bpBody .laActs .tplBtn', '#bpBody .gdS', '#bpBody .a7Pm'])).concat(await page.evaluate(LAFIT));
      if(bad.length) lv4.push(t + ': ' + bad.slice(0, 3).join('; ')); }
    await page.tap('.bpTopBack'); await page.waitForTimeout(80);
    await page.evaluate(lv => { const d = __MG.d; d.stadium.lvl = lv; delete d.stadium.sl; __MG.mgSave(d); }, lv0);   // (v266: each stand back at the ground's level)
    ok(!lv4.length, w + 'x' + h + ': the stadium at level 4 (four stands, four sections) -- GROUND, TICKETS and SPONSORS on the screen, nothing scrolling but a list, nothing out of its box or cut (v353)' + (lv4.length ? ' -- ' + lv4.join(' | ') : '')); }
  // a match: the pause menu, the match's tactics, the report
  const mf = [], mcheck = async (what, sels) => { const bad = await onScreen(page, sels); if(bad.length) mf.push(what + ': ' + bad.slice(0, 2).join('; ')); };
  await page.emulateMedia({ reducedMotion: 'reduce' }); for(let i = 0; i < 40; i++){ if(!(await page.$('#chBottom [data-mg="forward"]'))) break; await page.tap('#chBottom [data-mg="forward"]'); await page.waitForTimeout(60); }   // (by its selector: the Monday papers put aside redraw the hub)
  await page.tap('#chBottom [data-mg="play"]'); await page.waitForTimeout(1200);
  const hw = await hudWin(page);
  ok(winOk(hw, true), w + 'x' + h + ': your man\'s window, top right beside the menu and level with it: ' + hw.num + ' ' + hw.name + ' ' + hw.pos + ', ' + hw.lit + ' stars lit, stamina ' + Math.round(hw.fill * 100) + '% -- his, all of it on screen and over no other chip' + (winOk(hw, true) ? '' : ' ' + JSON.stringify(hw)));
  await page.evaluate(() => document.getElementById('menuBtn').click()); await page.waitForTimeout(150);
  await mcheck('pause', ['#pauseGrid .pauseBtn']);
  // (v247) the menu as its template: a card six columns wide -- MENU and its line, six buttons in pairs 36 high with their
  // marks (SIM THE REST's ⏭ its own), BACK TO THE GAME lit along the foot
  { const pm = await page.evaluate(() => { const t = document.createElement('div'); t.style.cssText = 'position:fixed;width:calc(var(--tplC) * 6 + 40px);height:1px'; document.body.appendChild(t); const w6 = t.getBoundingClientRect().width; t.remove();
      const card = document.querySelector('#pauseMenu .pauseMain').getBoundingClientRect(), B = [...document.querySelectorAll('#pauseGrid .pauseBtn')].filter(b => b.getClientRects().length), back = document.querySelector('#pauseGrid .pauseBack');
      return { w: card.width, w6, n: B.length, h: [...new Set(B.map(b => Math.round(b.getBoundingClientRect().height)))].join(), marks: B.filter(b => b.querySelector('.hic svg')).length, lit: getComputedStyle(back).backgroundImage.includes('255, 156, 64'), back: back.textContent.trim(), title: getComputedStyle(document.querySelector('#pauseMenu .pauseTitle')).textAlign }; });
    ok(Math.abs(pm.w - Math.max(300, pm.w6)) <= 1.5 && pm.n === 7 && pm.h === '36' && pm.marks === 6 && pm.lit && pm.back === 'BACK TO THE GAME' && pm.title === 'left',
      w + 'x' + h + ': the menu as its template (v247): six columns wide, MENU to the left, six buttons in pairs with their marks, 36 high, BACK TO THE GAME lit (' + JSON.stringify(pm) + ')'); }
  if(w === 844 && h === 390) ok(!(await page.$('#pauseQuick, #pqMenu')), 'the pause menu: six buttons (SIM THE REST among them, v106), no quick-tactics row');
  await page.tap('#pauseGrid [data-pause="skills"]'); await page.waitForTimeout(300);
  await mcheck('skill moves, in a match', ['#skillsOverlay .pauseTitle', '#skGrid .skCard', '[data-skclose]']);
  { const t0 = await page.evaluate(() => window.__T.sim()); await page.waitForTimeout(400); const t1 = await page.evaluate(() => window.__T.sim());
    await page.tap('[data-skclose]'); await page.waitForTimeout(150);
    const menu = await page.evaluate(() => document.getElementById('pauseMenu').classList.contains('on') && !document.getElementById('skillsOverlay').classList.contains('on'));
    ok(t0 === t1 && menu, w + 'x' + h + ': SKILL MOVES from the pause menu: the match waits while it\'s open, and BACK goes back to the menu'); }
  await page.tap('#pauseGrid [data-pause="tactics"]'); await page.waitForTimeout(200);
  await mcheck('match tactics', ['#mtacOv .bpTopBack', '#mtTeams .bpTab', '#mtViews .bpTab', '#mtacBody [data-mtdrop]', '#mtacBody .shPh .shPhB', '#mtacBody .shTi', '#mtacBody .mtGo']);
  // (v318) the match's tactics as the career's Gameplan: from the pause, its TACTICS tab -- the nine as dots, the
  // instructions' card beside them, SHAPE, WIDTH and STYLE under the pitch with BACK TO THE GAME; no man's card
  const tv = await page.evaluate(() => { const v = document.querySelector('#mtViews .bpTab.on'), go = document.querySelector('#mtacBody .shSdFt .mtGo');
    return { title: document.getElementById('mtTitle').textContent, view: v && v.textContent.trim(), dots: document.querySelectorAll('#mtacBody .shPf .shDot').length, tiles: document.querySelectorAll('#mtacBody .shTile').length,
      card: !!document.querySelector('#mtacBody .shCard'), chips: [...document.querySelectorAll('#mtacBody [data-mtdrop]')].map(b => b.dataset.mtdrop).join(), go: !!go && /BACK TO THE GAME/.test(go.textContent) }; });
  ok(tv.title === 'GAMEPLAN' && tv.view === 'TACTICS' && tv.dots === 9 && !tv.tiles && !tv.card && tv.chips === 'form,width,style' && tv.go,
    w + 'x' + h + ': the match\'s tactics as the career\'s Gameplan (v318): GAMEPLAN on its TACTICS tab, the nine as dots, SHAPE, WIDTH and STYLE under the pitch with BACK TO THE GAME, no man\'s card ' + JSON.stringify(tv));
  // (...and its TEAM SHEET: the nine on the pitch, none on another, the bench in the dock, and a tap on one his card with his STAMINA)
  await page.tap('#mtViews [data-v="sheet"]'); await page.waitForTimeout(150);
  await mcheck('match team sheet', ['#mtacBody .shPf .shTile.pc', '#mtacBody .shDock .shTile', '#mtacBody .shSdFt .mtGo']);
  const ms = await apartTiles(page, '#mtacBody');
  await page.click('#mtacBody .shPf .shTile.pc >> nth=1'); await page.waitForTimeout(120);
  await mcheck('his card, in a match', ['#mtacBody .shPop .shCard .shKitNm', '#mtacBody .shPop .shX']);
  const lg = await page.evaluate(() => ({ fl: (document.querySelector('#mtacBody .shCard .shFitL') || {}).textContent, view: (document.querySelector('#mtViews .bpTab.on') || {}).textContent }));
  ok(ms.n === 9 && !ms.over && ms.out <= 0 && lg.fl === 'STAMINA' && /TEAM SHEET/.test(lg.view || ''),
    w + 'x' + h + ': the match\'s TEAM SHEET (v318): the nine apart on the pitch, and his card a tap away with his STAMINA (v243-v317: PLAYER SWAP) ' + JSON.stringify({ ms, lg }));
  if(await page.$('#mtacBody .shPop .shX')){ await page.tap('#mtacBody .shPop .shX'); await page.waitForTimeout(80); }
  await page.tap('#mtacOv [data-mt="back"]'); await page.waitForTimeout(100); await page.tap('#pauseGrid [data-pause="back"]');
  await page.evaluate(() => window.__T.end()); await page.waitForTimeout(400);
  await mcheck('match report', ['#mrNextBtn', '#matchReport .mrScore']);                     // (v106: THE RESULT, then NEXT)
  await page.tap('#mrNextBtn'); await page.waitForTimeout(150);
  await mcheck('match report, your players', ['#mrContinueBtn', '#matchReport .mrScroll']);   //  (YOUR PLAYERS, then CONTINUE; v265: the list that scrolls, not the table in it)
  ok(!mf.length, w + 'x' + h + ': the pause menu, the match\'s tactics and the report fit' + (mf.length ? ' -- ' + mf.slice(0, 3).join(' | ') : ''));
  await ctx.close();
}

// THE SEASON REVIEW: a long page of the season -- START SEASON 2 stays on the screen (844x340)
{ const ctx = await browser.newContext({ viewport: { width: 844, height: 340 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR);
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700); await newCareer(page);
  await page.evaluate(() => { const M = __MG, d = M.d; let n = 0; while(d.phase !== 'review' && n++ < 300){ if(d.wday === 'mon') M.mgForward(d); else M.mgPlayGame(d, null, null); } M.mgSave(d); M.renderHub(); });
  await page.tap('#chBottom [data-mg="review"]'); await page.waitForTimeout(200);
  const btn = await page.$('#bpFoot [data-mg="rvnext"]') ? '#bpFoot [data-mg="rvnext"]' : '#bpFoot [data-mg="newseason"]';   // (v242: NEXT till the last page)
  const bad = await onScreen(page, [btn, '.bpTopBack', '#bpBody']);
  ok(!bad.length && await page.isVisible(btn), 'the season review: its button (' + (await page.textContent(btn)).trim() + ') pinned on the screen' + (bad.length ? ' -- ' + bad.join(' | ') : ''));
  await ctx.close(); }

// A FINGER (v312: on the Gameplan's pitch; v311 the team sheet's rows, the tactics pitch's men before): touch a man and move, and he's up at once --
// no hold (a quick tap pops up his card) -- on a real touch
{ const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(() => { window.__tutOff = true; });   // (v407: the match, not the tutorial before a first one)
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700); await newCareer(page); await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => { const d = window.__MG.d; d.lv.train = 4; window.__MG.mgSave(d); });
  await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150);
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const row = k => `#bpBody .shTile[data-k="${k}"]`, shut = async () => { if(await page.$('#bpBody .shPop .shX')){ await page.tap('#bpBody .shPop .shX'); await page.waitForTimeout(100); } };
  const at = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; });
  const order = () => page.evaluate(() => window.__MG.ensureLineup(window.__MG.d).atk.join());
  const o0 = await order(), a = await at(row(2)), b = await at(row(4)), nm2 = await page.evaluate(() => { const d = window.__MG.d; return d.roster[window.__MG.ensureLineup(d).atk[1]].name; });
  await touch('touchStart', a.x, a.y); await page.waitForTimeout(80); await touch('touchEnd', a.x, a.y); await page.waitForTimeout(150);
  const tapCard = await page.evaluate(() => (document.querySelector('#bpBody .shPop .shCard .shKitNm b') || {}).textContent || '');
  ok(await order() === o0 && tapCard === nm2, 'a quick tap pops up his card (v311: the team sheet\'s; v285 the right column\'s) and moves nobody (' + tapCard + ')');
  await shut();
  await touch('touchStart', a.x, a.y); await page.waitForTimeout(400); await touch('touchEnd', a.x, a.y); await page.waitForTimeout(150);
  ok(await order() === o0 && !(await page.$('.pxGhost')), 'a finger held still, however long, lifts nobody');
  await shut();
  await touch('touchStart', a.x, a.y); await page.waitForTimeout(20); await touch('touchMove', a.x + 12 + (b.x - a.x) / 8, a.y + (b.y - a.y) / 8); await page.waitForTimeout(30);
  const lifted = await page.evaluate(() => !!document.querySelector('.pxGhost'));
  for(let i = 2; i <= 8; i++){ await touch('touchMove', a.x + 12 - 12 * i / 8 + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await page.waitForTimeout(20); }   // (v312: across the pitch to him, not down a column)
  await touch('touchEnd', b.x, b.y); await page.waitForTimeout(200);
  const o1 = (await order()).split(','), w0 = o0.split(',');
  ok(lifted && o1[1] === w0[3] && o1[3] === w0[1] && !(await page.$('#bpBody .shPop')), 'a finger that moves lifts him at once, no hold; dropped on another, they swap (and no card pops up)');
  // ...and the stand-in sits centred under the finger (v348; up and to the right of it before, 10 px across and 70% of his
  // tile up), then follows the finger by as much as it's moved; let go on no man, nobody moves
  const c = await at(row(3)), tok = await page.$eval(row(3), e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; }), o2 = await order();
  await touch('touchStart', c.x + 5, c.y + 3); await page.waitForTimeout(20);
  await touch('touchMove', c.x + 25, c.y + 13); await page.waitForTimeout(40);
  const g0 = await page.$eval('.pxGhost', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; });
  await touch('touchMove', c.x + 45, c.y + 23); await page.waitForTimeout(40);
  const g1 = await page.$eval('.pxGhost', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; });
  const off = await at('#bpTitle'); await touch('touchMove', off.x, off.y); await page.waitForTimeout(40); await touch('touchEnd', off.x, off.y); await page.waitForTimeout(150);   // (let go on the title: on no man)
  ok(Math.abs(g0.l - tok.l - 25) < 1.5 && Math.abs(g0.t - tok.t - 13) < 1.5 && Math.abs(g1.l - g0.l - 20) < 1.5 && Math.abs(g1.t - g0.t - 10) < 1.5 && await order() === o2 && !(await page.$('.pxGhost')),
    'the stand-in sits centred under the finger, moved as far as it has from his own middle, 25,13 (' + [g0.l - tok.l, g0.t - tok.t].map(Math.round) + '), moves with the finger (' + [g1.l - g0.l, g1.t - g0.t].map(Math.round) + '), and let go on no man, nobody moves');
  // HIS CARD (v311: the design canvas's E1, popped up over the sheet, F2 over the pitch v312; v265-v310 in the tactics' right
  // column): all of him on his kit, his rating, name and stars; FITNESS up top; the six two by two, every stat in each
  // showing (v312; one tapped opened them v311); all of it in its box, nothing over pages, nothing scrolling, no long text
  const card = () => page.evaluate(() => { const C = document.querySelector('#bpBody .shPop .shCard'); if(!C) return null;
    const P = C.closest('.shPop').getBoundingClientRect(), r = C.getBoundingClientRect(), body = C.querySelector('.shKitBody img'), six = C.querySelector('.shSixA'), f = C.querySelector('.shFitB');
    const cut = [...C.querySelectorAll('.shSGP > span:first-child, .shSGH span')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
    return { body: body ? [body.naturalWidth, body.naturalHeight] : null, ovr: !!C.querySelector('.shKitR b'), stars: !!C.querySelector('.shKitNm .stars'), name: (C.querySelector('.shKitNm b') || {}).textContent || '',
      fitTop: !!f && !!six && six.getBoundingClientRect().top >= f.getBoundingClientRect().bottom - 1,
      six: C.querySelectorAll('.shSixA .shSG').length, parts: C.querySelectorAll('.shSixA .shSGP').length, bars: C.querySelectorAll('.shSixA .shSGP .shSGB i').length, open: C.querySelectorAll('[data-six]').length, cut,
      inBox: r.top >= P.top - 1 && r.bottom <= P.bottom + 1 && r.left >= P.left - 1 && r.right <= P.right + 1, fits: C.scrollHeight <= C.clientHeight + 1 && (!six || six.scrollHeight <= six.clientHeight + 1),
      inSix: !six || [...six.querySelectorAll('.shSGP')].every(e => e.getBoundingClientRect().bottom <= r.bottom + 1),
      paged: !!C.querySelector('.fitPager'), long: [...C.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim().length > 48).map(e => e.textContent.trim()) }; });
  await page.click(row(7)); await page.waitForTimeout(150); const s1 = await card(); await shut();   // (a click: what's on the card, not how it's opened -- the tap is above)
  info('the card: ' + JSON.stringify({ s1 }));
  ok(!!s1 && !!s1.body && s1.body[1] > s1.body[0] && s1.ovr && s1.stars && !!s1.name && s1.fitTop && s1.six === 6 && s1.inBox && s1.fits && s1.inSix && !s1.paged && !s1.long.length,
    'his card (v312: F2, over the pitch): all of him, head to toe (' + (s1 && s1.body || []).join('x') + '), his rating, name and stars, FITNESS above the rest, the six two by two, all of it in its box, no long text');
  ok(!!s1 && s1.parts === 21 && s1.bars === 21 && !s1.open && !s1.cut.length, '...every stat of the six showing, its name and a coloured bar for each (' + (s1 && s1.parts) + '), nothing to open, no name cut short' + (s1 && s1.cut.length ? ' -- ' + s1.cut.join(', ') : ''));
  // ...WITHOUT picked (v315 on TACTICS' card; v312-v314 the SHOWING chip), the Team sheet shows the shape without the ball (another shape: the men elsewhere)
  const phase = async v => { await page.tap('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(120); await page.click(`#bpBody .shPh [data-ctphase="${v}"]`); await page.waitForTimeout(150);
    await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150); };
  const dots = () => page.$$eval('#bpBody .shPf .shTile.pc', ns => ns.map(e => { const r = e.getBoundingClientRect(); return { k: e.dataset.ri, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
  const def0 = await page.evaluate(() => { const M = window.__MG, d = M.d, was = d.formDef, f = Object.keys(M.FORMS).find(x => M.FORMS[x].join() !== M.FORMS[d.formation].join() && !M.ATK_ONLY.includes(x) && !M.DEF_ONLY.includes(x)); M.setCareerForm(d, 'def', f); return was; });
  await phase('atk'); await page.waitForTimeout(300);
  const sp0 = await dots(); await phase('def'); await page.waitForTimeout(300); const sp1 = await dots();
  const moved = sp1.filter(q => { const o = sp0.find(z => z.k === q.k); return o && Math.hypot(o.x - q.x, o.y - q.y) > 3; });
  ok(sp1.length === 9 && moved.length >= 3, 'WITHOUT picked on TACTICS, the Team sheet shows the shape without the ball (' + moved.length + ' of the nine elsewhere; v312-v314 the SHOWING chip; v161-v310 the big pitch\'s men slid there)');
  await page.evaluate(was => { const M = window.__MG; M.setCareerForm(M.d, 'def', was); }, def0); await phase('atk');
  // ...each of the nine on his tile his rating, his own position (coloured by how he fits the spot) and his name
  const own = await page.evaluate(() => { const M = window.__MG, d = M.d, all = [...d.roster, ...Object.values(d.world.clubs).flatMap(c => c.players || [])];
    return { tiles: [...document.querySelectorAll('#bpBody .shPf .shTile.pc')].map(t => { const p = d.roster[+t.dataset.ri]; return { o: t.querySelector('.shTO').textContent, pos: t.querySelector('.shTP').textContent, nm: t.querySelector('.shTN').textContent, want: M.natPos(p), last: p.name.split(' ').slice(-1)[0] }; }),
      midStyles: Object.values(M.STYLES).filter(S => S.role === 'MID').map(S => S.sub + ' ' + S.name), wngNotAtt: all.filter(p => p.subRole === 'WNG' && p.role !== 'ATT').length,
      wm: all.filter(p => p.subRole === 'WM' && p.role === 'MID').length }; });
  ok(own.tiles.length === 9 && own.tiles.every(t => /^\d+$/.test(t.o) && t.pos === t.want && t.nm.includes(t.last)), 'every man of the nine shows on his tile his rating, his own position and his name (' + own.tiles.map(t => t.o + ' ' + t.pos + ' ' + t.nm).join(', ') + ')');
  ok(!own.midStyles.some(x => /WNG|Winger/.test(x)) && !own.wngNotAtt && own.wm > 0, 'a winger is an attacker: no midfielder is a winger; wide midfielders are WM (' + own.wm + ' in the world; midfield styles ' + own.midStyles.join(', ') + ')');
  // THE TEAM'S INSTRUCTIONS (v311: their own tab; v285-v310 the right column of the Tactics; v313 on the pitch, the nine
  // as dots and a sheet over half of it, WITH BALL or WITHOUT): a row a setting, DEF OVERLAP among them with the ball, no
  // ratings; v315 no note (J1: no sentence), the lines' rail under the pitch instead
  await page.tap('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(150); await page.tap('#bpBody .shPh [data-ctphase="atk"]'); await page.waitForTimeout(150);
  const ins = () => page.evaluate(() => { return { rows: document.querySelectorAll('#bpBody .shI .shTi').length, dover: !!document.querySelector('#bpBody [data-cti="dover"]'),
    dots: document.querySelectorAll('#bpBody .shI .shPf .shDot').length, sheet: !!document.querySelector('#bpBody .shI .shSheet'), rail: document.querySelectorAll('#bpBody .shI .shRail, #bpBody .shI .shRlTg').length, note: !!document.querySelector('#bpBody .shI .shSheet .shNote'), tag: [...document.querySelectorAll('#bpBody .shI .shTg[data-shtag]')].map(e => e.textContent.replace(' ⇆', '')).join(), gone: document.querySelectorAll('#bpBody .shTipBox, #bpBody .shReset').length, six: document.querySelectorAll('#bpBody .shSixG, #bpBody .sixC, #bpBody .shI .shTO').length }; });
  // (v322) what a choice does: a tip over it while it's held -- the hold choosing nothing -- and no note under the rows (v315-v321 one, once a row was tapped)
  const i0 = await ins(), hOpt = page.locator('#bpBody .shTi[data-tirow="dover"] .shOpt:not(.on)').first(), hTxt = await hOpt.textContent(), hb = await hOpt.boundingBox(), v0 = await page.evaluate(() => window.__MG.d.ti.dover || 'final');
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down(); await page.waitForTimeout(550);
  const tip = await page.evaluate(() => { const b = document.querySelector('.hTip.on'), r = b && b.getBoundingClientRect(); return b ? { t: b.textContent, in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight } : { t: '' }; });
  await page.mouse.up(); await page.waitForTimeout(120); const i1 = await ins(), v1 = await page.evaluate(() => window.__MG.d.ti.dover || 'final');
  await page.tap('#bpBody .shTi[data-tirow="dover"] .shOpt.on'); await page.waitForTimeout(120); const i2 = await ins();
  ok(i0.rows === 5 && i0.dover && i0.dots === 9 && i0.sheet && !i0.rail && !i0.note && i0.tag === 'DEF HEIGHT' && !i0.gone && !i0.six && !i1.rail && !i1.note && !i2.note && !i1.gone && i1.rows === i0.rows
    && tip.t.startsWith(hTxt) && tip.t.length > hTxt.length + 20 && tip.in && v1 === v0,
    'the team\'s instructions on their own tab (v311): v313 the nine as dots on the pitch; v322 the rows down the right WITH BALL (' + i0.rows + ' rows, DEF OVERLAP and TRANSITION among them), no ratings, no BACK LINE UP TO row nor rail (the line dragged on the pitch, its tag ' + i0.tag + '); what a choice does in a tip over it while it\'s held ("' + tip.t.slice(0, 60) + '...", on the screen), the hold choosing nothing (DEF OVERLAP ' + v0 + ' then ' + v1 + '), and no note under the rows, tapped or not');
  // (v311: the tactics pitch's tokens -- their room, their faces, no box for the other phase's man -- gone with it; v312 the pitch's tiles in their place)
  await page.tap('#bpBody .shPlan [data-tdrop="style"]'); await page.waitForTimeout(100);   // (v315: STYLE under the TACTICS pitch; v313-v314 the Team sheet dock's PLAN)
  const opts = await page.$$eval('.tbMenu .tbOpt', ns => ns.map(n => ({ t: n.textContent, i: n.querySelectorAll('i').length }))), offMenu = await onScreen(page, ['.tbMenu .tbOpt']);
  ok(opts.length === 6 && opts.every(o => !o.i) && !offMenu.length, 'the style menu: six names (v204: one COUNTER-ATTACK), no descriptions, all of it on the screen (' + opts.map(o => o.t).join(', ') + ')' + (offMenu.length ? ' -- ' + offMenu[0] : ''));
  await ctx.close(); }

// A NARROW PHONE (640x360): the nine on the pitch, each name inside his tile (v312; v311 a row each, the tactics pitch's
// tokens before); and his card fits its box, every man's (every rating showing; the team's instructions their own
// tab), with the longest name put out of position: his name on one line, his rating amber, and no line of text saying so
// (nor "on the bench") -- Office and match
{ const ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR);   // (v148: and the controls card taken as seen -- it'd stop PLAY)
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700); await newCareer(page);
  const ri = await page.evaluate(() => { const d = window.__MG.d, lu = d.lineup, on = new Set(lu.atk.concat([lu.gk]));
    const L = ['Kieran Whitlock', 'Tyrese Beaumont', 'Callum Oyelaran', 'Marco Devreese', 'Leo Ahlberg', 'Iker Castillo', 'Yuki Sandoval', 'Dani Bondarenko'];
    let k = 0; d.roster.forEach((p, i) => { if(!on.has(i) && k < L.length) p.name = L[k++]; });
    const f = lu.atk.find(i => d.roster[i].role === 'ATT') ?? lu.atk.find(i => d.roster[i].role !== 'DEF') ?? lu.atk[1], j = lu.atk.indexOf(f);   // a forward
    [lu.atk[0], lu.atk[j]] = [lu.atk[j], lu.atk[0]];                                                                                            // in the first spot: a defender's
    d.roster[f].name = 'Samuel Lindqvist'; d.roster[f].num = 23; d.lv.train = 4; window.__MG.mgSave(d); return f; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150);   // (v311: the Team sheet; the Tactics before)
  const nine = await page.evaluate(() => { const T = [...document.querySelectorAll('#bpBody .shPf .shTile.pc')], W = innerWidth, H = innerHeight;
    return { n: T.length, seen: T.every(t => { const r = t.getBoundingClientRect(); return r.top >= -0.5 && r.bottom <= H + 0.5 && r.left >= -0.5 && r.right <= W + 0.5; }),
      inside: T.every(t => { const r = t.getBoundingClientRect(), n = t.querySelector('.shTN'), q = n.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && n.scrollWidth <= n.clientWidth + 1; }),
      sm: document.querySelector('#bpBody .shPf').classList.contains('sm') }; });
  ok(nine.n === 9 && nine.seen && nine.inside, 'a narrow phone (640x360): the nine on the pitch (v312; a row each v311), all on the screen, every name whole inside his tile ' + JSON.stringify(nine));
  // (v311: his card pops up over the sheet -- E1: his rating where he plays coloured by how far that is from his own
  // position, AT the spot under it, and WHERE HE PLAYS marking the spot; no line of text saying why)
  const shut = async (root = '#bpBody') => { if(await page.$(root + ' .shPop .shX')){ await page.tap(root + ' .shPop .shX'); await page.waitForTimeout(80); } };   // (v318: root, the career's or the match's)
  await page.click('#bpBody .shTile[data-k="1"]'); await page.waitForTimeout(100);   // (the forward put in the first spot: a defender's)
  const head = await page.evaluate(() => { const C = document.querySelector('#bpBody .shPop .shCard'), nm = C.querySelector('.shKitNm b'), fs = e => parseFloat(getComputedStyle(e).fontSize), o = C.querySelector('.shKitR b');
    return { name: nm.textContent, oneLine: nm.getBoundingClientRect().height < fs(nm) * 2, whole: nm.scrollWidth <= nm.clientWidth + 1, amber: /var\(--(warn|bad)\)/.test(o.getAttribute('style') || ''),
      at: (C.querySelector('.shKitR i') || {}).textContent || '', now: [...(C.querySelector('.shSpot.now') || { classList: [] }).classList].filter(c => /^f\d$/.test(c)).join(), text: C.innerText }; });
  await shut(); await page.click('#bpBody .shTile[data-k="0"]'); await page.waitForTimeout(100);
  const gkText = await page.evaluate(() => document.querySelector('#bpBody .shPop .shCard').innerText); await shut();
  info('out of position: ' + JSON.stringify({ name: head.name, oneLine: head.oneLine, whole: head.whole, amber: head.amber, at: head.at, now: head.now }));
  ok(head.oneLine && head.whole && head.amber && /^AT [A-Z]+$/.test(head.at) && /^f[23]$/.test(head.now) && !/out of position|on the bench|in reserve|subbed off/i.test(head.text + ' ' + gkText),
    '...the longest name out of position: "' + head.name + '" whole on one line, his rating amber (red far out of position) ' + head.at + ', and where he plays marks the spot off his best (' + head.now + '); no line of text saying so, nor for the keeper in goal');
  const fits = (root = '#bpBody') => page.evaluate(root => { const C = document.querySelector(root + ' .shPop .shCard'); if(!C) return false; const P = C.closest('.shPop').getBoundingClientRect(), r = C.getBoundingClientRect(), six = C.querySelector('.shSixA'), inC = [...C.querySelectorAll('.shCardM > *, .shCardR > *, .shSGP')].every(e => e.getBoundingClientRect().bottom <= r.bottom + 1);
    return r.top >= P.top - 1 && r.bottom <= P.bottom + 1 && r.left >= P.left - 1 && r.right <= P.right + 1 && C.scrollHeight <= C.clientHeight + 1 && six.scrollHeight <= six.clientHeight + 1 && inC && !C.querySelector('.fitPager'); }, root);
  // (v311) every man of the nine clicked, his card up: it fits its box (v312: every rating showing); ✕ shuts it
  const walk = async () => { const n = await page.$$eval('#bpBody .shPf .shTile.pc', ns => ns.length), bad = []; let views = 0;
    for(let i = 0; i < n; i++){ await page.click(`#bpBody .shTile[data-k="${i}"]`); await page.waitForTimeout(60);
      if(await page.$('#bpBody .shCard')){ views++; if(!await fits()) bad.push(i + ' card'); }
      await shut(); }
    return { n, views, bad }; };
  const wo = await walk();
  // (and the team's instructions, their own tab: v313 the sheet over the pitch, with the ball then without; a choice tapped; v315 the rail)
  await page.tap('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(150);
  for(const ph of ['atk', 'def']){ await page.tap(`#bpBody .shPh [data-ctphase="${ph}"]`); await page.waitForTimeout(150); await page.tap('#bpBody .shTi[data-tirow] .shOpt.on >> nth=0'); await page.waitForTimeout(100);
    const off = await onScreen(page, ['#bpBody .shSheet', '#bpBody .shShHd', '#bpBody .shRail', '#bpBody .shRlTg', '#bpBody .shTg[data-shtag]']);
    if(off.length || (ph === 'atk' && !(await page.$('#bpBody [data-cti="dover"]'))) || (await page.$$('#bpBody .shPf .shDot')).length !== 9 || (await page.$('#bpBody .shTipBox'))) wo.bad.push('the team\'s instructions ' + ph + (off.length ? ': ' + off[0] : '')); else wo.views++; }
  await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(100);
  await page.tap('.bpTopBack'); await page.waitForTimeout(100);
  await page.emulateMedia({ reducedMotion: 'reduce' }); for(let i = 0; i < 40; i++){ if(!(await page.$('#chBottom [data-mg="forward"]'))) break; await page.tap('#chBottom [data-mg="forward"]'); await page.waitForTimeout(60); }   // (by its selector: the Monday papers put aside redraw the hub)
  await page.tap('#chBottom [data-mg="play"]'); await page.waitForTimeout(1200);
  const hw = await hudWin(page);
  ok(winOk(hw, true), '...in a match, your man\'s window at the top right beside the menu, his name whole (' + hw.num + ' ' + hw.name + ' ' + hw.pos + ')' + (winOk(hw, true) ? '' : ' ' + JSON.stringify(hw)));
  await page.evaluate(() => document.getElementById('menuBtn').click()); await page.waitForTimeout(150);
  await page.tap('#pauseGrid [data-pause="tactics"]'); await page.waitForTimeout(200);
  // (v318: the match's Gameplan as the career's -- TACTICS, with the ball then without, its card of instructions, the
  // lines' rail and the plan's chips on the screen; then its TEAM SHEET, the nine apart, and every man's card, on the
  // pitch and on the bench, fitting. v243-v317: TACTICS and PLAYER SWAP on an upright pitch)
  const wm = { views: 0, bad: [] };
  for(const ph of ['atk', 'def']){ await page.tap(`#mtacBody [data-mtph="${ph}"]`); await page.waitForTimeout(150); wm.views++;
    const off = await onScreen(page, ['#mtacBody .shSheet', '#mtacBody .shShHd', '#mtacBody .shRlTg', '#mtacBody [data-mtdrop]', '#mtacBody .shSdFt .mtGo']);
    if(off.length || (await page.$$('#mtacBody .shPf .shDot')).length !== 9) wm.bad.push('instructions ' + ph + (off.length ? ': ' + off[0] : '')); }
  await page.tap('#mtacBody [data-mtph="atk"]'); await page.waitForTimeout(80);
  await page.tap('#mtViews [data-v="sheet"]'); await page.waitForTimeout(150); const mp = await apartTiles(page, '#mtacBody');
  for(const si of await page.$$eval('#mtacBody .shTile[data-mk]', ns => ns.map(e => e.dataset.si))){ await page.click(`#mtacBody .shTile[data-si="${si}"]`); await page.waitForTimeout(60); wm.views++;
    if(!await fits('#mtacBody')) wm.bad.push('card ' + si); await shut('#mtacBody'); }
  ok(mp.n === 9 && !mp.over && mp.out <= 0, '...in a match (v318), its TEAM SHEET: the nine on the match\'s pitch, nobody overlapping or hanging off it ' + JSON.stringify(mp));
  ok(wo.views >= 10 && wm.views >= 12 && !wo.bad.length && !wm.bad.length, '...and every man\'s card fits its box, every rating showing (v312), and the team\'s instructions: ' + wo.views + ' views in the Office (v311: the team sheet\'s cards); in a match (v318, its Gameplan) the instructions with and without the ball, and every man\'s card, on the pitch and on the bench, ' + wm.views + ' views' + (wo.bad.length || wm.bad.length ? ' -- over: ' + wo.bad.concat(wm.bad).join(', ') : ''));
  await ctx.close(); }

// A MAN'S CARD IN A BUILDING (the squad, the market, the academy) never goes over pages, any side -- his ratings (a
// category open), his deal or his career -- and has no long text on it; and a full squad on the team sheet (v311; the
// Selection tab's three columns before), the small pitch keeping its height, all on the screen -- on the shortest phone
// (844x340) and the narrowest (640x360). (v353) Layout A's man in short first, in its box: his head, its boxes and its
// buttons whole, its body not scrolling -- then his card, a tap on its head; and at 640x360 every layout A page fits
for(const [w, h] of [[844, 340], [640, 360]]){
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR); await ctx.addInitScript(CUTJS);
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700); await newCareer(page);
  const R = await page.evaluate(() => { const d = window.__MG.d, R = d.roster, other = Object.values(d.world.clubs).filter(c => c.id !== d.clubId);
    d.listed[R[3].id] = 900; R[3].ovr = 85; d.offers = d.offers || []; d.offerSeq = d.offerSeq || 0;   // a man listed, a man with three bids, the longest name (v230: the listed man rated 85 -- a new deal's six-figure wage, its row the longest)
    for(const [k, fee] of [[0, 12500], [1, 9800], [2, 9000]]) d.offers.push({ id: ++d.offerSeq, pid: R[5].id, club: other[k].id, fee });
    R[0].name = 'Samuel Lindqvist'; window.__MG.mgSave(d); return R.map(p => String(p.id)); });
  const card = () => page.evaluate(() => { const P = document.querySelector('.mgPaneR .mgPaneScroll'), c = P && P.querySelector('.mgCard');
    return { fits: !!P && P.scrollHeight <= P.clientHeight + 1 && P.scrollWidth <= P.clientWidth + 1, paged: !!(P && P.querySelector('.fitPager')), flips: c ? c.querySelectorAll('.mgSides [data-mside]').length : 0, tabsIn: (t => !!t && !!P && t.getBoundingClientRect().bottom <= P.getBoundingClientRect().bottom + 1)(c && c.querySelector('.mgSides')),
      tabH: c && c.querySelector('.mgSideT') ? Math.round(c.querySelector('.mgSideT').getBoundingClientRect().height) : 0, tabCut: c ? [...c.querySelectorAll('.mgSideT')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent) : [],
      long: c ? [...c.querySelectorAll('.mgHint')].concat([...c.querySelectorAll('*')].filter(e => !e.closest('.mgCardHead') && !e.children.length && e.textContent.trim().length > 32)).map(e => e.textContent.trim().slice(0, 40)) : ['no card'],
      cut: c ? [...c.querySelectorAll('.mgFact b')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent) : [],
      over: P && P.scrollHeight > P.clientHeight + 1 ? P.scrollHeight + ' in ' + P.clientHeight + '; two lines: ' + [...P.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim() && e.getClientRects().length > 1).map(e => e.textContent.trim().slice(0, 24)).join(' | ') : '' }; });
  const views = [], bad = [];
  const walk = async (bldg, tab, pids, chip) => { await page.tap(`#chCampus [data-bldg="${bldg}"]`); await page.waitForTimeout(150); await page.tap(`#bpTabs .bpTab:text-is("${tab}")`); await page.waitForTimeout(150);
    if(chip && !(await page.$(`#bpBody .laTop .laChip.on[data-k="${chip}"]`))){ await page.tap(`#bpBody .laTop .laChip[data-k="${chip}"]`); await page.waitForTimeout(150); }   // (v353: FREE AGENTS a chip of BUY)
    const LAD = '#bpBody .laL .laRow[data-a="l"]';   // (v384: a lad's row says whose it is in data-v)
    const ids = pids || await page.$$eval('.mgPaneL .mgRow[data-pid]:not(.fitHide), ' + LAD, ns => ns.slice(0, 3).map(n => n.dataset.pid || n.dataset.v));
    if(!ids.length) bad.push(tab + ': nobody on the list');
    for(const id of ids){ await page.evaluate(id => document.querySelector(`.mgPaneL .mgRow[data-pid="${id}"], #bpBody .laL .laRow[data-a="l"][data-v="${id}"]`).click(), id); await page.waitForTimeout(80);
      const headOf = '.mgPaneR .laCard .laHd.go, .mgPaneR .laCard .a7Nm[data-mside]';   // (v366: the squad's, his name)
      if(await page.$(headOf)){   // (v353: layout A's man in short -- his head, his boxes, his buttons, all in its box; then his card, a tap on his head)
        const s = await page.evaluate(() => { const B = document.querySelector('.mgPaneR'), br = B.getBoundingClientRect(), C = B.querySelector('.laCard'), body = C.querySelector('.laBody') || C.parentElement;
          const out = [...C.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return !e.closest('.laStrip') && r.height > 0 && r.width > 0 && (r.bottom > br.bottom + 1 || r.right > br.right + 1 || r.top < br.top - 1 || r.left < br.left - 1); }).map(e => e.className).slice(0, 3);   // (v360: the faces turned away sit in the face's window, which clips them; the window itself is checked)
          return { out, scrolls: body.scrollHeight > body.clientHeight + 1, boxes: C.querySelectorAll('.laBox').length, btns: [...C.querySelectorAll('.laActs .tplBtn')].map(b => b.textContent).join(' / '),
            cut: [...C.querySelectorAll('.laWho b, .a7Nm > b, .a7Nm > i, .laBig b, .laBig i, .laBox i, .laBox b, .laActs .tplBtn, .laNext')].filter(window.__laCut).map(e => e.textContent) }; });
        views.push(s); if(s.out.length || s.scrolls || s.cut.length || s.boxes < 2 || !s.btns || tab === 'Contracts' && !/^RENEW \/ CUT \/ (LIST|DELIST)$/.test(s.btns)) bad.push(tab + ' in short ' + JSON.stringify(s));
        await page.tap(headOf); await page.waitForTimeout(80);
        if(await page.$('#bpBody .laFull')){   // (v360: the market's man in full -- across the page, six blocks of his stats, his boxes and buttons; BACK to him in short. No sides to walk)
          const f = await page.evaluate(() => { const F = document.querySelector('#bpBody .laFull'), fr = F.getBoundingClientRect();
            const out = [...F.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.width > 0 && (r.bottom > fr.bottom + 1 || r.right > fr.right + 1 || r.top < fr.top - 1 || r.left < fr.left - 1); }).map(e => e.className).slice(0, 3);
            return { out, blks: F.querySelectorAll('.laBlk').length, clip: [...F.querySelectorAll('.laBlk, .laFMind, .laFL, .laFR')].filter(e => e.scrollHeight > e.clientHeight + 1).map(e => e.className),
              btns: [...F.querySelectorAll('.laActs .tplBtn')].map(b => b.textContent).join(' / '), cut: [...F.querySelectorAll('.laFN > b, .laFHb b, .laBox i, .laBox b, .laBlkH, .laActs .tplBtn, .laBack')].filter(window.__laCut).map(e => e.textContent.slice(0, 24)) }; });
          views.push(f); if(f.out.length || f.blks !== 6 || f.clip.length || tab !== 'Contracts' && !f.btns || f.cut.length) bad.push(tab + ' in full ' + JSON.stringify(f));
          await page.tap('#bpBody .laFull .laBack'); await page.waitForTimeout(80); continue; } }
      else if(await page.$('.mgPaneR .sqSum')){   // (v252: the squad's man in short -- his well, five rows, SELL and NEW DEAL, all in its box; then his card, a tap on his well)
        const s = await page.evaluate(() => { const B = document.querySelector('.mgPaneR'), br = B.getBoundingClientRect(), S = B.querySelector('.sqSum');
          const out = [...S.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && (r.bottom > br.bottom + 1 || r.right > br.right + 1); }).map(e => e.className).slice(0, 3);
          return { out, rows: S.querySelectorAll('.sqKv').length, btns: [...S.querySelectorAll('.sqFoot .tplBtn')].map(b => b.textContent).join(' / '), cut: [...S.querySelectorAll('.sqKv b, .tplBtn')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }; });
        views.push(s); if(s.out.length || (tab === 'Contracts' ? s.rows !== 5 || s.btns !== 'SELL / CUT / NEW DEAL' : s.rows < 4) || s.cut.length) bad.push(tab + ' in short ' + JSON.stringify(s));   // (v257: the market's men in short too, their own buttons)
        await page.tap('.mgPaneR .sqMan'); await page.waitForTimeout(60); }
      for(const side of ['rate', 'deal', 'career', 'mind']){   // (his card's four sides, a tab each along its foot: v116)
        const tb = await page.$(`.mgPaneR .mgSides [data-mside="${side}"]`); if(tb){ await tb.tap(); await page.waitForTimeout(60); }
        const r = await card(); views.push(r); if(!r.fits || r.paged || r.long.length || r.cut.length || r.flips !== 4 || !r.tabsIn || r.tabH < 28 || r.tabCut.length) bad.push(tab + ' ' + side + ' ' + JSON.stringify(r));
        if(side === 'rate' && await page.$('.mgPaneR [data-six="DEF"]')){ await page.tap('.mgPaneR [data-six="DEF"]'); await page.waitForTimeout(60);
          const r2 = await card(); views.push(r2); if(!r2.fits || r2.paged) bad.push(tab + ' DEF open'); await page.tap('.mgPaneR [data-six="DEF"]'); await page.waitForTimeout(40); } } }
    await page.tap('.bpTopBack'); await page.waitForTimeout(100); };
  await page.evaluate(() => { const M = window.__MG, d = M.d; d.budget = 1e9; d.top = 4; while(M.lvOf(d, 'club') < 3) M.bldUp(d, 'club');   // (on the market, and the academy, to look at its lads)
    M.mgMarketOpen(d); M.bldUp(d, 'academy'); M.acSettle(d); M.bldUp(d, 'scouting'); d.lv.train = 4; d.budget = 1e6; M.mgSave(d); M.renderHub(); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await walk('squad', 'Contracts', [R[0], R[3], R[5]]);   // (v263: the squad's Finances' Contracts; v274: the Squad's)
  await walk('market', 'Sell', [R[3], R[5]]); await walk('market', 'Buy'); await walk('market', 'Free agents'); await walk('academy', 'Lads');   // (v353: SELL and BUY -- SELLING and SEARCH before; v403: FREE AGENTS a page again)
  ok(views.length >= 28 && !bad.length, w + 'x' + h + ': a man\'s card in a building never goes over pages, any of its four sides, its tabs along its foot (28 px and taller, every label whole), no long text on it, no fact cut short; and in short (v353) his head, boxes and buttons whole in its box, its body not scrolling (' + views.length + ' views: the squad, selling with three bids, the market, free agents, the academy)' + (bad.length ? ' -- ' + bad.slice(0, 2).join(' | ') : ''));
  if(w === 640){   // (v353) LAYOUT A ON THE NARROWEST PHONE: every tab of the clubhouse, the squad, the stadium and the market on the screen, nothing scrolling but a list, nothing out of its box or cut
    const lab = [];
    for(const b of ['club', 'squad', 'stadium', 'market', 'scouting', 'academy']){ await page.tap(`#chCampus [data-bldg="${b}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(120);
      for(const t of await page.$$eval('#bpTabs .bpTab', ns => ns.map(n => n.textContent))){ await page.tap(`#bpTabs .bpTab:text-is("${t}")`); await page.waitForTimeout(120);
        const bad = (await onScreen(page, ['.bpTopBack', '#bpTabs .bpTab', '#bpChip', '#bpBody', '#bpBody .laTop .laChip', '#bpBody .laTop .laDrop', '#bpBody .laActs .tplBtn', '#bpBody .clTl', '#bpBody .bdR', '#bpBody .gdS', '#bpBody .a7Pm'])).concat(await page.evaluate(LAFIT));
        if(bad.length) lab.push(b + ' / ' + t + ': ' + bad.slice(0, 3).join('; ')); }
      await page.tap('.bpTopBack'); await page.waitForTimeout(80); }
    ok(!lab.length, w + 'x' + h + ': layout A\'s pages (the clubhouse, the squad, the stadium, the market, v384 scouting and the academy, every tab) on the screen, nothing scrolling but a list, nothing out of its box, no button, chip, box, tile, part\'s, place\'s or level\'s name cut, the chip clear of the tabs' + (lab.length ? ' -- ' + lab.join(' | ') : '')); }
  await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForTimeout(150); await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(200);   // (v311: the Team sheet)
  const pitch0 = await page.$eval('#bpBody .shPf', e => Math.round(e.getBoundingClientRect().height));
  const grow = n => page.evaluate(n => { const d = window.__MG.d; let id = 990000 + d.roster.length; while(d.roster.length < n){ const p = JSON.parse(JSON.stringify(d.roster[d.roster.length % 15])); p.id = ++id; p.num = d.roster.length + 1; d.roster.push(p); d.lineup.bench.push(d.roster.length - 1); } window.__MG.mgSave(d); }, n);
  const redraw = async () => { await page.tap('#bpTabs .bpTab:text-is("Tactics")'); await page.waitForTimeout(120); await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(250); };
  // ...the Team sheet (v312 a pitch; v311 three columns, Selection's v285-v310): the nine on it; under it BENCH, a tile a
  // man, or NOT TAKEN, the rest (v317 two high, without faces) -- the strip scrolling sideways, every tile of each the same size -- and QUICK SUBS a chip beside
  // it at the strip's end (v316); the pitch keeping its height, BEST 9 over it, all on the screen
  const look = () => page.evaluate(() => { const L = document.querySelector('#bpBody .shDockL'), bars = [...L.querySelectorAll('.shTile')], b = L.getBoundingClientRect(), nt = L.querySelector('.shDkLbl.nt');
    const after = e => !!(nt.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);   // (v313: the bench, then NOT TAKEN's label, then the rest -- one strip)
    return { ks: bars.filter(r => !after(r)).map(r => +r.dataset.k), rk: bars.filter(after).map(r => +r.dataset.k), lbl: [...L.querySelectorAll('.shDkLbl')].map(e => e.textContent).join('|'), hs: bars.map(r => Math.round(r.getBoundingClientRect().height)), ws: bars.map(r => Math.round(r.getBoundingClientRect().width)), box: b.top >= -0.5 && b.bottom <= innerHeight + 0.5 && b.left >= -0.5 && b.right <= innerWidth + 0.5,
      scrolls: L.scrollHeight > L.clientHeight + 4 && getComputedStyle(L).overflowY === 'auto', allIn: bars.every(r => { const a = r.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.left >= b.left - 1 && a.right <= b.right + 1; }),   // (v322: down the panel, scrolling up and down)
      // (v317) the men not taken without faces, two high: their own sizes, a bench man's height halved
      bh: bars.filter(r => !r.classList.contains('shNt')).map(r => Math.round(r.getBoundingClientRect().height)), bw: bars.filter(r => !r.classList.contains('shNt')).map(r => Math.round(r.getBoundingClientRect().width)),
      nh: bars.filter(r => r.classList.contains('shNt')).map(r => Math.round(r.getBoundingClientRect().height)), nw: bars.filter(r => r.classList.contains('shNt')).map(r => Math.round(r.getBoundingClientRect().width)),
      ntAll: bars.filter(after).every(r => r.classList.contains('shNt') && getComputedStyle(r.querySelector('.shMan')).display === 'none'), more: L.parentElement.classList.contains('more') }; });
  const sel = async () => { const B = await look();   // (v315: the dock the squad alone)
    const o = await page.evaluate(() => { const bt = document.querySelector('#bpBody .shSdHd [data-mg="best8"]'), r = bt && bt.getBoundingClientRect();
      return { xi: document.querySelectorAll('#bpBody .shPf .shTile.pc').length, pitch: Math.round(document.querySelector('#bpBody .shPf').getBoundingClientRect().height),
        best: !!r && r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5, pg: document.querySelectorAll('#bpBody .selPg, #bpBody [data-pages]').length }; });
    // (QUICK SUBS: v316 a chip at the strip's end, right of it and on the screen, v317 narrow; v315 under TACTICS' pitch; v313-v314 on the dock's PLAN)
    const qs = await page.evaluate(() => { const c = document.querySelector('#bpBody .shDock .shDkQs .shCh[data-mg="shqs"]'), L = document.querySelector('#bpBody .shDockL'); if(!c) return false;
      const a = c.getBoundingClientRect(), b = L.getBoundingClientRect(); return a.top >= b.bottom - 0.5 && a.right <= innerWidth + 0.5 && a.top >= -0.5 && a.bottom <= innerHeight + 0.5 && a.width >= b.width - 8 && a.height >= 36; });   // (v322: across the panel's foot, under the list; v317-v321 64 wide at the strip's end, stacked; 118 v316)
    const same = a => a.length && Math.min(...a) === Math.max(...a);
    return { cols: 'xi ' + o.xi + ', bench ' + B.ks.length + ', rest ' + B.rk.length, lbl: B.lbl, order: B.ks.concat(B.rk).every((k, i) => k === i + 9), h: [Math.min(...B.bh), Math.max(...B.bh)], w: [Math.min(...B.bw), Math.max(...B.bw)],
      nt: same(B.nh) && same(B.nw) && B.ntAll && B.nh[0] < B.bh[0] ? B.nw[0] + 'x' + B.nh[0]   /* (v341: shorter than a bench man, two to a row, so wider) */ : 'no: ' + JSON.stringify([B.nw, B.nh, B.ntAll]), more: B.more, inside: B.box && o.best,
      scrolls: B.scrolls, allIn: B.allIn, qs, pg: o.pg, pitch: o.pitch }; };
  await grow(22); await redraw(); const s20 = await sel();   // a full squad (v317: 22; 21 before): the nine, the bench's five, eight not taken
  info('the Team sheet, 22 men: ' + JSON.stringify(s20));
  ok(s20.pitch === pitch0 && s20.cols === 'xi 9, bench 5, rest 8' && s20.lbl === 'BENCH5|NOT TAKEN8' && s20.order && s20.h[0] === s20.h[1] && s20.w[0] === s20.w[1] && s20.h[0] >= 44 && !/^no/.test(s20.nt) && s20.inside && (s20.scrolls || s20.allIn) && s20.qs
    && (s20.allIn ? !s20.more : s20.more) && !s20.pg,
    w + 'x' + h + ': a full squad of 22 (v317): the team sheet (v312) has the nine on its pitch, the pitch keeping its height (' + s20.pitch + ' px); down the right (v322; under it v313-v321) the SQUAD, BENCH then NOT TAKEN in one list (v313; one or the other v311-v312), '
    + s20.cols + ', in order, every bench tile ' + s20.w[0] + 'x' + s20.h[0] + ' px, every man not taken ' + s20.nt + ' px, shorter, two to a row and without his figure (v317; v341 two to a row), the list scrolling up and down (no pages, v274) with a fade at its foot while there\'s more, or all of it in view, BEST 9 on the screen, QUICK SUBS across the panel\'s foot (v322; v316 at the strip\'s end)');
  await grow(23); await redraw(); const s22 = await sel();   // (a squad from before the limit)
  ok(s22.pitch === pitch0 && s22.cols === 'xi 9, bench 5, rest 9' && s22.order && s22.h[0] === s22.h[1] && s22.w[0] === s22.w[1] && !/^no/.test(s22.nt) && s22.inside && (s22.allIn ? !s22.more : s22.more) && !s22.pg,
    w + 'x' + h + ': a squad of 23 from before: still the nine and the pitch its height; NOT TAKEN nine long (' + s22.nt + '), the bench ' + s22.w[0] + 'x' + s22.h[0] + ' px, the list all in view, or a fade at its foot for the rest');
  await ctx.close(); }

// AS WIDE AS THE PHONE: no bands -- the game screen is the screen, wider than 920 (more pitch across); the buttons
// stand over its bottom-right corner, the stick starts anywhere on the left, and the HUD (v228: as the Studio's match
// screen has it) is the clock and the score on the left; SUBS, the way you're kicking, THEIR MAN, your man's window and
// the menu on the right -- and the buttons where it puts them, PASS the biggest
{ const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(() => { window.__tutOff = true; });   // (v407: the match, not the tutorial before a first one)
  const page = await ctx.newPage(); await pileAside(page); page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(700);
  await page.tap('#smItems [data-act="exhibition"]'); await page.waitForTimeout(250); await page.tap('#exhGo'); await page.waitForTimeout(1200);
  const g = await page.evaluate(() => { const s = document.getElementById('stageWrap').getBoundingClientRect(), c = document.getElementById('c'), b = ['kickBtn','shootBtn','crossBtn','skillBtn'].map(id => document.getElementById(id).getBoundingClientRect());
    return { left: s.left, width: s.width, height: s.height, W: Math.round(c.width / c.height * 540), inside: b.every(r => r.left >= s.left && r.right <= s.right + 1 && r.bottom <= s.bottom + 1 && r.left > s.left + s.width * 0.6 && r.top > s.top + s.height * 0.35),
      chips: [...document.querySelectorAll('#readout .chip')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id || e.textContent.trim().slice(0, 6)),
      at: Object.fromEntries([...document.querySelectorAll('#readout .chip')].filter(e => getComputedStyle(e).display !== 'none').map(e => { const r = e.getBoundingClientRect(); return [e.id, [+(r.left - s.left).toFixed(1), +(s.right - r.right).toFixed(1), +r.width.toFixed(1)]]; })),
      btn: Object.fromEntries(['kickBtn','shootBtn','crossBtn','skillBtn'].map((id, i) => [id, [+b[i].width.toFixed(1), +(s.right - b[i].right).toFixed(1), +(s.bottom - b[i].bottom).toFixed(1)]])) }; });
  ok(g.left === 0 && Math.abs(g.width - 844) < 1 && Math.abs(g.height - 390) < 2 && g.W > 1100, 'the game fills the phone: ' + Math.round(g.width) + 'x' + Math.round(g.height) + ', ' + g.W + ' wide inside (no bands)');
  ok(g.inside, 'the buttons stand over the bottom-right corner of the pitch, as they did before the bands');
  ok(g.chips.join(' ') === 'rBox qsBtn rTheir rPlayer menuBtn', 'the HUD (v228: the Studio\'s match screen; v232: the clock and the score one box; v390: no arrow): the score box; SUBS, THEIR MAN, your man\'s window and the menu -- no ? (the controls are in the menu), no ball speed, possession or touch grade (' + g.chips.join(' ') + ')');
  // (where the Studio puts them, on its 852 x 393 phone: the clock 34 px in, the menu 26 px from the right, 11.5 px
  // between; your man's window 169 wide, theirs 90.5, the menu 32 -- and the buttons from the bottom-right corner)
  { const A = g.at, ids = g.chips, near = (a, b, t = 1) => Math.abs(a - b) <= t, gaps = ids.slice(1).map((id, i) => +(A[id][0] - (g.width - A[ids[i]][1])).toFixed(1));
    info('the HUD at 844 x 390: ' + JSON.stringify({ at: A, btn: g.btn, gaps }));
    ok(near(A.rBox[0], 34) && near(A.rBox[2], 122) && near(A.menuBtn[1], 26) && near(A.menuBtn[2], 32) && near(A.rPlayer[2], 169) && near(A.rTheir[2], 90.5)
      && ['rTheir', 'rPlayer', 'menuBtn'].every(id => near(gaps[ids.indexOf(id) - 1], 11.5)),
      'the row where the Studio has it: the score box ' + A.rBox[0] + ' px in and ' + A.rBox[2] + ' wide (v232), the menu ' + A.menuBtn[1] + ' px from the right, ' + gaps.join(' / ') + ' px between; your man\'s window ' + A.rPlayer[2] + ' wide, theirs ' + A.rTheir[2] + ', the menu ' + A.menuBtn[2]);
    const B = g.btn, want = { kickBtn: [96, 42, 21], shootBtn: [64, 42, 132.5], crossBtn: [64, 158.5, 26], skillBtn: [58, 132.5, 117] };
    ok(Object.keys(want).every(k => want[k].every((v, i) => near(B[k][i], v))), 'the buttons where the Studio has them, from the bottom-right corner (size, right, bottom): PASS ' + B.kickBtn.join('/') + ', SHOOT ' + B.shootBtn.join('/') + ', CROSS ' + B.crossBtn.join('/') + ', SKILL ' + B.skillBtn.join('/')); }
  // (v232) the match screen as the scoreboard mockups have it: the score box (the clock in its well, in orange, its half
  // under it; the crests or the clubs' letters; the score in a narrow panel), the rest of the row a well and a panel
  // each at 36 px, and the buttons rings in their own colours with a drawing over the name
  const look = await page.evaluate(() => { const cs = (id, ps) => getComputedStyle(document.getElementById(id), ps), R = id => document.getElementById(id).getBoundingClientRect();
    const btn = id => { const c = cs(id), b = cs(id, '::before'); return { ring: /inset/.test(c.boxShadow) && /radial-gradient/.test(c.backgroundImage), ico: /svg/.test(b.webkitMaskImage || b.maskImage || ''), w: Math.round(R(id).width) }; };
    return { box: [Math.round(R('rBox').width), Math.round(R('rBox').height)], well: Math.round(R('rClockChip').width), clock: cs('rClock').color, half: document.getElementById('rHalf').textContent,
      nums: Math.round(document.querySelector('#rScore .sbNums').getBoundingClientRect().width), right: ['qsBtn', 'rTheir', 'rPlayer', 'menuBtn'].map(id => Math.round(R(id).height)),
      wells: ['qsBtn', 'rTheir', 'rPlayer'].every(id => document.querySelector('#' + id + ' .hW') && document.querySelector('#' + id + ' .hW').getBoundingClientRect().width > 20),
      btns: ['kickBtn', 'shootBtn', 'crossBtn', 'skillBtn'].map(btn),
      // (v233) by each side's score a strip in the shirt it's wearing
      strips: ['::before', '::after'].map(ps => getComputedStyle(document.querySelector('#rScore .sbNums'), ps).backgroundColor),
      shirts: ['G', 'R'].map(t => { const h = window.__T.shirt(t); return 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')'; }) }; });
  info('the match screen\'s look (v232): ' + JSON.stringify(look));
  ok(look.box[0] === 122 && look.box[1] === 46 && look.well >= 60 && look.clock === 'rgb(255, 156, 64)' && /^(1ST|2ND) HALF$/.test(look.half) && look.nums === 28 && look.right.every(h => h === 36) && look.wells
     && look.btns.every(b => b.ring && b.ico),
    'the match screen as the mockups have it (v232): one score box ' + look.box.join(' x ') + ' -- the clock in orange in its well, "' + look.half + '" under it, the score in a ' + look.nums + ' px panel; SUBS, THEIR MAN and YOUR MAN a well and a panel each, the row 36 px; every button a ring with a drawing over its name');
  ok(look.strips[0] === look.shirts[0] && look.strips[1] === look.shirts[1] && look.strips[0] !== look.strips[1],
    'by each side\'s score a strip in the shirt it\'s wearing (v233): ' + look.strips.join(' over ') + ' -- the shirts on the pitch ' + look.shirts.join(' and '));
  // ...and when the shirts clash, the change kit's: Liverpool out of red against Arsenal (then the sides as they were)
  const clash = await page.evaluate(() => { const T = window.__T, was = T.sides(), n = document.querySelector('#rScore .sbNums'), col = ps => getComputedStyle(n, ps).backgroundColor;
    T.sides('ARS', 'LIV'); const r = { top: col('::before'), bottom: col('::after'), shirt: T.shirt('R') }; T.sides(was[0], was[1]); return r; });
  ok(clash.top === 'rgb(212, 32, 42)' && clash.bottom === 'rgb(14, 59, 46)' && clash.shirt === '#0e3b2e',
    '...the change kit\'s when the shirts clash: Arsenal\'s red ' + clash.top + ' over Liverpool\'s change green ' + clash.bottom);
  const e1 = await hudWin(page);
  ok(winOk(e1, false), 'an exhibition: his window says who he is -- a club\'s man has only his surname, so he\'s given a first name (' + e1.num + ' ' + e1.name + ' ' + e1.pos + ')' + (winOk(e1, false) ? '' : ' ' + JSON.stringify(e1)));
  // (looked at two frames on: a tired man standing gets it back quickly, and the game soon switches you to whoever's best placed)
  await page.evaluate(() => new Promise(res => { const T = window.__T, c = T.controlled(), q = T.players().find(p => p.team === c.team && p !== c && p.pname !== c.pname);
    T.setControlled(q); q.stamina = 0.2; q.stars = 1; requestAnimationFrame(() => requestAnimationFrame(res)); }));
  const e2 = await hudWin(page);
  ok(winOk(e2, false) && e2.name !== e1.name && e2.cSt < 0.3 && /--bad/.test(e2.col), 'switch to another man and the window\'s his: ' + e2.num + ' ' + e2.name + ', one star lit, his stamina a fifth full and red (' + Math.round(e2.fill * 100) + '%)' + (winOk(e2, false) ? '' : ' ' + JSON.stringify(e2)));
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 3 }] });
  await page.evaluate(() => window.__T.clear());   // (their men sent off up the pitch: it's the stick on trial, not whether he's tackled)
  const x0 = 70, c0 = await page.evaluate(() => window.__T.controlled().x), t0 = await page.evaluate(() => window.__T.sim());
  await touch('touchStart', x0, 230); for(let i = 1; i <= 6; i++){ await touch('touchMove', x0 + i * 8, 230); await page.waitForTimeout(40); }
  for(let i = 0; i < 100 && await page.evaluate(t => window.__T.sim() - t < 0.75, t0); i++) await page.waitForTimeout(50);   // (held for 0.75 s of play, however busy the machine)
  const c1 = await page.evaluate(() => window.__T.controlled().x); await touch('touchEnd', x0, 230);
  ok(Math.abs(c1 - c0) > 30, 'a thumb on the left of the screen drives your man (' + Math.round(c1 - c0) + ' px)');
  // a tap on the grass on the right (off the buttons) doesn't switch you; a tap on one of your men does. (The game runs
  // on between finding the spot and the tap landing: on a busy machine a man can run off his spot, or onto the grass,
  // in between -- so each is tried afresh up to three times. Every tap on the grass switching, or none on a man, fails.)
  const who = () => page.evaluate(() => window.__T.controlled().num);
  let grass = null, n0 = null, n1 = null, mate = null, n2 = null;
  for(let k = 0; k < 3 && !(grass && n1 === n0); k++){
    grass = await page.evaluate(() => { const T = window.__T; T.theirBall(); for(let y = 70; y <= 200; y += 10) for(let x = 470; x <= 760; x += 10) if(!T.mateAt(x, y) && !document.elementFromPoint(x, y).closest('.actBtn,#menuBtn,.chip')) return { x, y }; return null; });
    if(!grass) break; n0 = await who(); await touch('touchStart', grass.x, grass.y); n1 = await who(); await touch('touchEnd', grass.x, grass.y); }
  const settle = async () => { let x = null; for(let i = 0; i < 40; i++){ await page.waitForTimeout(100); const x2 = await page.evaluate(() => window.__T.camX()); if(x !== null && Math.abs(x2 - x) < 1) return; x = x2; } };   // (the camera gone over to the ball, and still: v125, a longer way on the longer pitch)
  for(let k = 0; k < 3 && !(mate && n2 === mate.num); k++){
    await page.evaluate(() => window.__T.theirBall()); await settle();
    mate = await page.evaluate(() => { const T = window.__T; const c = T.controlled(); for(const q of T.players()){ if(q.team !== c.team || q === c || q.role === 'G') continue; const s = T.scr(q); if(s.x > 20 && s.x < 440 && s.y > 60 && s.y < 330 && T.mateAt(s.x, s.y) === q) return { num: q.num, x: s.x, y: s.y }; } return null; });
    if(!mate) break; await touch('touchStart', mate.x, mate.y); n2 = await who(); await touch('touchEnd', mate.x, mate.y); }
  ok(grass && n1 === n0 && mate && n2 === mate.num, 'a tap on the grass doesn\'t switch you (#' + n0 + ' still); a tap on one of your men does (#' + n2 + ')');
  // (v228) THEIR MAN, beside yours: theirs on the ball -- his number, surname and position, and his stamina
  const th = await page.evaluate(() => new Promise(res => { const T = window.__T; T.theirBall(); const o = T.players().find(p => p.team !== T.controlled().team && p.role !== 'G');
    requestAnimationFrame(() => requestAnimationFrame(() => { const nm = document.getElementById('rtName'), bar = document.getElementById('rtSt');
      res({ num: document.getElementById('rtNum').textContent, name: nm.textContent, pos: document.getElementById('rtPos').textContent, oNum: o.num, oName: String(o.pname || ''), oSt: +o.stamina.toFixed(3),
        fill: +(bar.getBoundingClientRect().width / bar.parentElement.getBoundingClientRect().width).toFixed(3), xpl: document.getElementById('rTheir').dataset.xpl }); })); }));
  ok(th.num === '#' + th.oNum && th.name === th.oName.split(' ').slice(-1)[0] && th.pos.length >= 2 && Math.abs(th.fill - th.oSt) <= 0.03 && th.xpl === 'their',
    'THEIR MAN, beside yours: theirs on the ball, ' + th.num + ' ' + th.name + ' ' + th.pos + ', his stamina ' + Math.round(th.fill * 100) + '% -- and a tap says what it is (v228)' + (th.num === '#' + th.oNum ? '' : ' ' + JSON.stringify(th)));
  await ctx.close(); }

// (v224) SKILL MOVES WHEN THE FIRST FRAME IS STAMPED BEFORE THE PAGE OPENED: a frame's time can be a moment before the
// tap that opened the page (a busy phone, or a tap handled inside a frame). The clips used to go to frame -1 then, the
// ball had no picture, and the throw stopped every clip for good; now they start at 0 and play, nothing thrown
{ const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR);
  const page = await ctx.newPage(); await pileAside(page); const errs = []; page.on('pageerror', e => errs.push(e.message.slice(0, 70)));
  await page.goto('file://' + copy); await page.waitForTimeout(700);
  await page.evaluate(() => { const real = performance.now.bind(performance); performance.now = () => real() + 80;   // (the page opened 80 ms "after" the next frames)
    try{ document.querySelector('#smItems [data-act="skills"]').click(); } finally { performance.now = real; } });
  await page.waitForTimeout(500);
  const px = () => page.evaluate(() => [...document.querySelectorAll('#skGrid .skCard')].filter(c => c.getClientRects().length).map(c => { const cv = c.querySelector('.skClip'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let h = 0; for(let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; return h; }));
  const a = await px(); await page.waitForTimeout(450); const b = await px();
  ok(!errs.length && a.length > 0 && a.some((h, i) => b[i] !== undefined && h !== b[i]), 'SKILL MOVES opened with the first frames stamped before it: the clips play from the start, nothing thrown (' + (errs[0] || 'no errors') + ') (v224)');
  await ctx.close(); }

process.exitCode = rep.finish();
await browser.close();
