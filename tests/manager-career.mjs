// FOOTBALL CLASSIC, MANAGER CAREER: create a manager and club -- its short name (suggested from its name, or your own
// three letters, no other club's) and its crest (made on the card) -- walk every building, buy, sell and sign in
// pre-season, simulate a season a week at a time (pre-season, the league's weeks, the winter break) to the review,
// start the next one. Then, on a copy of
// the game that lets the test reach the season code: a strong side is promoted (and lands in Division 1 with a full
// fixture list, its ground as it was), a top-six side plays the playoffs, the goals in a played match go to the men
// who scored them, and THE GROUND: a field with two bleachers to start, built up a level at a time, its boards coming
// with the stands (one to start, bare), sponsors' offers for a board, the shirt (from the second season), the stands'
// names and the ground's, their deals paid weekly and run out. Then THE
// CLUBHOUSE and what it unlocks: a new career has the shed, the stadium and a rough training pitch; the transfer market
// (your phone) and the physio are the first things to buy; each clubhouse after it needs the next league up and the
// money, and opens the next buildings and levels (the stadium's too); the training pitch's level locks shapes, styles
// and instructions; FITNESS AND THE CUPS (a game's cost, a day's rest by the physio, Division 2 league-only and always
// fresh, the National Division's Coco and Fashion Cups midweek, the Premier Division's Continental Champions Cup, a busy season with no
// physio against the best); WHO YOU TAKE, Gameplan's Team sheet (v311; Selection's list before: a bar dragged onto the nine, or off it, changes
// places; on the bench or in the rest it goes in where it's put, the others moving along); the physio's level shows in
// a match (half-time, tiring) and a simulated one; decorations bought one at a
// time and put down anywhere free, moved, put away. Last, THE CAMPUS (the hub): drawn as the club has it -- the stadium
// as built, its name, the clubhouse at its level with your crest and letters, each building or its plot, the
// decorations where they were put -- a building tapped on it opens with the camera going in on it and comes back out
// the same way; TRANSFERS is on your phone (straight in); NEXT DAY sets the sun behind your stadium (a tap ends it).
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const anchor = '  // ===== END MANAGER CAREER';
if(src.split(anchor).length !== 2) throw new Error('instrumenting: anchor not found once: ' + anchor);
src = src.replace(anchor, '  window.__MG={get d(){ return CAREER&&CAREER.data; }, mgForward, mgPlayGame, mgPos, mgWindowOpen, mgNextGame, mgSave, renderHub, mgStarters, '
  + 'mgMarketOpen, careerPerks, stadOf, stadUpgrade, partBuy, stadNeeds, stadCapOf, boardBuy, spOfferFor, spSign, spOpen, spMake, spWeekExp, dealsExpire, computeFinance, groundOfYours, groundOfClub, mgSetTeams, mgNewSeason, STAD_LEVELS, '
  + 'CAMPUS, CAMPUS_META, crestFor, lvOf, bldUp, bldBlock, mgScout, mgMigrate, mgStrength, mgSimStr, cpPieces, decoFree, decoMakeRoom, physioWear, physioBack, get FORMS(){ return FORMS; }, '
  + 'get DECO_SHOP(){ return DECO_SHOP; }, get BLD_LV(){ return BLD_LV; }, get CLUB_LV(){ return CLUB_LV; }, get PLACE(){ return PLACE; }, set fix(v){ careerFix=v; }, '
  + 'mgFreeAsk, mgDemand, mgNewFreeAgent, mgIdleYear, mgSetOvr, devTick, devUnpack, mgToFree, mgRerender, get MGUI(){ return MGUI; }, ensureLineup, careerLineupYours, get MG_MAX(){ return MG_MAX; }, '
  + 'mgAiBids, mgRenew, ddDay, mgAcceptOffer, FREE_OVER, FREE_OVER_MAX, get FREE_WAGE(){ return FREE_WAGE; }, get mgNoSale(){ return mgNoSale; }, get FS_MSG(){ return FS_MSG; }, '
  + 'mgCupsStart, condOf, condTire, condCost, COND_DAY, mgRest, spUntil, spBreak, wearOf, mgWearOff, mgTireGame, WEAR_GAME, WEAR_SLOW, WEAR_OFF, mgNewFixtures, mgAutoLineup, mgPlayoffsOut, get CUP_CAL(){ return CUP_CAL; }, MG_LEVEL, EURO_CLUBS, MG_LEAGUE, mgEuroClubs, mgEuro, STARS, STAR_KEYS, styleOf, '
  + 'get G(){ return MATCH_GROUND; }, get V(){ return VENUE; }, get T(){ return TEAM; }};\n' + anchor);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-mgr-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('ft_mgr_slot1')));
async function create(club){
  if(await page.isVisible('#careerHub')){ if(await page.isVisible('#bldgPanel')) await page.click('#bldgPanel .bpTopBack'); await page.click('#careerHub [data-hub="menu"]'); await page.click('#hubMenu [data-hm="main"]'); }   // (v261: MENU's pop-out, then BACK TO MAIN MENU)
  await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
  await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
  if(await page.isVisible('#confirmModal.on')) await page.click('#confirmModal [data-cf="yes"]');
  await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
  await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', club);
  await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
  if(club !== 'Story Town') await page.evaluate(() => { const d = __MG.d; d.story = { vet: 2, kid: 2, phone: 2 }; __MG.mgSave(d); __MG.renderHub(); });   // (its two arrivals: only Story Town's)
}
const msg = () => page.$eval('#bpMsg', e => e.classList.contains('on') ? e.textContent : '').catch(() => '');   // (a toast along the bottom)
const bottom = () => page.textContent('#chBottom');

// --- creation ------------------------------------------------------------------------
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0');
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
ok(await page.isDisabled('#mgGo'), 'START is off until both names are in');
{ const line = await page.getAttribute('#mgrMaker .mkL .tplWell.tipQ', 'data-tip');
  ok(/with a weak squad and \$350,000\.$/.test(line.trim()), 'v273: what a career starts with, $350,000 (it said $20,000), a hold on YOU AND YOUR CLUB (v322; it was a line under the fields): "' + line.trim() + '"'); }
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Fenmoor Athletic');
ok(await page.getAttribute('#mgCode', 'placeholder') === 'FEN' && await page.textContent('#mkSbCode') === 'FEN' && /^data:image\/png/.test(await page.getAttribute('#mkSbCrest', 'src')),
  'the short name it suggests, FEN, on the scoreboard beside the crest');
await page.fill('#mgCode', 'fm'); await page.waitForTimeout(30);
ok(await page.isDisabled('#mgGo'), 'two letters: START waits for a third');
await page.fill('#mgCode', 'fmr'); await page.waitForTimeout(30);
ok(await page.inputValue('#mgCode') === 'FMR' && !(await page.isDisabled('#mgGo')) && await page.textContent('#mkSbCode') === 'FMR', 'three letters, in capitals: FMR');
// (v242) the steps in order: KIT, CREST and FORMATION (v282) locked till NEXT has got you there; START CAREER only on the last
{ const r = await page.evaluate(() => { const t = k => document.querySelector('#mgrMaker [data-mm="tab"][data-t="'+k+'"]'), g = document.getElementById('mgGo');
    return { kit: t('kit').disabled, crest: t('crest').disabled, form: t('form').disabled, btn: g.textContent.trim(), act: g.dataset.mm, sb: !!document.querySelector('#mkSbBox .mkSbClk') && !!document.querySelector('#mkSbBox .mkSbNums') }; });
  ok(r.kit && r.crest && r.form && /^Next/i.test(r.btn) && r.act === 'next', 'v242: on CLUB, KIT, CREST and FORMATION are locked and the button is NEXT (' + JSON.stringify(r) + ')');
  ok(r.sb, 'v242: ON THE SCOREBOARD is a mock of the match\'s score box: the clock in its well, the crests and letters, the score by the strips'); }
await page.click('#mgGo');
{ const r = await page.evaluate(() => ({ tab: (document.querySelector('#mgrMaker .mkTab.on')||{}).dataset.t, crest: document.querySelector('#mgrMaker [data-mm="tab"][data-t="crest"]').disabled, club: document.querySelector('#mgrMaker [data-mm="tab"][data-t="club"]').disabled, btn: document.getElementById('mgGo').textContent.trim() }));
  ok((r.tab === 'kit' && r.crest && !r.club && /^Next/i.test(r.btn)), 'v242: NEXT took you to KIT -- CLUB open to go back to, CREST still locked, NEXT again (' + JSON.stringify(r) + ')'); }
await page.click('#mgrMaker [data-mm="pri"][data-c="#1d4fa3"]'); await page.click('#mgrMaker [data-mm="sec"][data-c="#f2d23c"]');
await page.click('#mgGo');
ok(/^Next/i.test(await page.textContent('#mgGo')) && (await page.getAttribute('#mgGo', 'data-mm')) === 'next' && await page.isDisabled('#mgrMaker [data-mm="tab"][data-t="form"]'), 'v282: on CREST the button is NEXT, FORMATION still locked');
// (v333) the crest as the master sheet makes one, a tab for each part: SHAPE (a shield or a roundel, its trim), MIDDLE (a
// pattern or an emblem, the emblems by theme), COLOURS
const cycTo = async (a, k, want) => { for(let i = 0; i < 16; i++){ if((await page.textContent('#mgrMaker .mkL .mkCrVal')) === want) return true;
  await page.click(`#mgrMaker [data-mm="${a}"]${k ? `[data-k="${k}"]` : ''}[data-d="1"]`); } return false; };
{ const tabs = await page.$$eval('#mgrMaker .mkSub', ns => ns.map(n => n.textContent + (n.classList.contains('on') ? '*' : '')).join(' '));
  ok(tabs === 'SHAPE* MIDDLE COLOURS', 'v333: the crest step\'s three tabs, SHAPE first: ' + tabs); }
await page.click('#mgrMaker [data-mm="ct"][data-v="roundel"]');
ok(await cycTo('cr', 'ring', 'ROPE'), 'v333: a roundel, its ring ROPE');
await page.click('#mgrMaker [data-mm="ct"][data-v="shield"]');
ok(await cycTo('cr', 's', 'FRENCH'), 'v333: back to a shield, FRENCH (thirteen shields)');
await page.click('#mgrMaker [data-mm="ctrim"][data-v="gold"]'); await page.click('#mgrMaker [data-mm="ctog"][data-k="inner"]');
await page.click('#mgrMaker [data-mm="ctab"][data-t="mid"]'); await page.click('#mgrMaker [data-mm="cmid"][data-v="pattern"]');
ok(await page.$$eval('#mgrMaker .mkPats .formBtn', ns => ns.length) === 16, 'v333: sixteen patterns to pick from');
await page.click('#mgrMaker [data-mm="cpat"][data-n="HOOPS"]');
await page.click('#mgrMaker [data-mm="cmid"][data-v="emblem"]');
ok(await cycTo('cth', '', 'LAND ANIMALS'), 'v333: the emblems by theme, LAND ANIMALS');
{ const n = await page.$$eval('#mgrMaker .mkEmb', ns => ns.map(b => b.dataset.n).join(','));
  ok(n === 'BEE,LION,WOLF,BEAR,BULL,RAM,STAG,TIGER,BADGER,ELEPHANT,GOAT,HOUND', 'v333: its twelve emblems, each a button with the emblem on it: ' + n); }
await page.click('#mgrMaker [data-mm="cemb"][data-n="LION"]');
ok((await page.textContent('#mkCrCap')) === 'FRENCH · LION', 'v333: under the crest, what it is: ' + await page.textContent('#mkCrCap'));
await page.click('#mgrMaker [data-mm="ctab"][data-t="cols"]');
await page.click('#mgrMaker [data-mm="part"][data-i="2"]'); await page.click('#mgrMaker [data-mm="crc"][data-c="#ffb43c"]');
await page.click('#mgGo');   // (v282: on to FORMATION, the last step -- 3-3-2 unless you pick another; manager-formation.mjs picks others)
{ const r = await page.evaluate(() => ({ tab: (document.querySelector('#mgrMaker .mkTab.on')||{}).dataset.t, on: [...document.querySelectorAll('#mgrMaker .mkForms .formBtn.on')].map(b => b.dataset.f), n: document.querySelectorAll('#mgrMaker .mkForms .formBtn').length,
    dots: [...document.querySelectorAll('#mgrMaker .mkPitch b')].map(b => b.textContent).join(' '), btn: document.getElementById('mgGo').textContent.trim(), act: document.getElementById('mgGo').dataset.mm }));
  ok(r.tab === 'form' && r.n === 16 && String(r.on) === '3-3-2' && r.dots === 'GK CB CB CB WM CM WM ST ST' && /Start career/i.test(r.btn) && r.act === 'go', 'v282: FORMATION, the last: the sixteen shapes, 3-3-2 picked, it on the pitch, and START CAREER (' + JSON.stringify(r) + ')'); }
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
ok(await page.evaluate(() => JSON.stringify(__MG.d.story)) === '{"vet":0,"kid":0,"phone":1}', 'a new career has its first season\'s two arrivals to come, and the phone ringing (the window\'s first day)');
await page.evaluate(() => { const d = __MG.d; d.story = { vet: 2, kid: 2, phone: 2 }; __MG.mgSave(d); __MG.renderHub(); });   // (they're Story Town's, below)
let d = await save();
ok(d.kind === 'manager' && d.manager.name === 'Sam Okafor' && d.clubName === 'Fenmoor Athletic', 'saved: the manager and the club');
ok(String(d.colors) === '#1d4fa3,#f2d23c', 'the colours you picked');
{ const me = d.world.clubs[d.clubId], cr = me.crest || {};
  ok(me.code === 'FMR' && d.clubCode === 'FMR' && Object.values(d.world.clubs).filter(c => c.code === 'FMR').length === 1, 'your club is FMR, and no other club is');
  ok(cr.t === 'shield' && cr.s === 'FRENCH' && cr.ring === 'ROPE' && JSON.stringify(cr.mid) === '{"k":"emblem","n":"LION"}' && cr.trim === 'gold' && cr.inner === true && cr.thick === false
    && String(cr.c) === '#1d4fa3,#f2d23c,#ffb43c' && cr.v === 3, 'v333: your crest as you made it: ' + JSON.stringify(cr));
  // (v333) a crest saved before then (a shape, a pattern AND an emblem, by number) becomes one of the sheet's: the emblem
  // kept if it had one, its colour the secondary; else the pattern; a LETTER dropped; BLOCK a TOMBSTONE. (v332's move of
  // an emblem counted in the old list of ten still comes first: the old TREE, 6, a BALL.) One made since is left alone.
  const mv = await page.evaluate(() => { const M = __MG, out = {}, C = ['#111111', '#222222', '#333333'];
    for(const [k, o] of [['crown', { s: 1, p: 3, e: 2, ev: 2 }], ['tree', { s: 0, p: 0, e: 6 }], ['letter', { s: 2, p: 3, e: 5, ev: 2 }], ['block', { s: 3, p: 0, e: 0, ev: 2 }], ['new', null]]){
      const c = JSON.parse(JSON.stringify(M.d)); if(o) c.world.clubs[c.clubId].crest = Object.assign({ c: C, l: 'F' }, o);
      M.mgMigrate(c); const r = c.world.clubs[c.clubId].crest; out[k] = [r.t, r.s, r.mid.k, r.mid.n || '', r.c.join(' ').replace(/#/g, ''), r.v].join('/'); }
    return out; });
  ok(JSON.stringify(mv) === '{"crown":"shield/ROUND/emblem/CROWN/111111 333333 222222/3","tree":"shield/SHIELD/emblem/BALL/111111 333333 222222/3",'
    + '"letter":"shield/CLASSIC/pattern/HOOPS/111111 222222 333333/3","block":"shield/TOMBSTONE/none//111111 222222 333333/3","new":"shield/FRENCH/emblem/LION/1d4fa3 f2d23c ffb43c/3"}',
    'v333: an old save\'s crest made one of the master sheet\'s, once: ' + JSON.stringify(mv));
  ok(/^data:image\/png/.test(await page.getAttribute('#chCrest', 'src')), 'and over the club\'s name in town'); }
ok(d.tier === 1 && [1, 2, 3, 4].every(t => d.div[t].length === 14) && d.div[1].includes(d.clubId), 'four leagues of 14, you in Division 2');
ok(d.roster.length === 15 && d.budget === 350000 && d.phase === 'summer' && d.day === 1 && d.wday === 'mon' && d.wkN === 1 && Object.values(d.world.clubs).every(c => c.id === d.clubId || c.players.length === 15), 'a 15-man squad (every club\'s 15: v124, nine a side), $350,000 (v271: $250,000 from v149, $20,000 before), the first Monday of pre-season');
ok(!d.roster.some(p => p.stats) && d.roster.every(p => /^![#-~]{28}$/.test(p.at) && /^![#-~]{28}$/.test(p.cl) && /^[a-s]{9}$/.test(p.hv)), 'each man\'s own attributes in the save, a letter a tenth (v340: a ! first; a letter a half point before) -- 28 since v163 (and his ceilings; his hidden values still a letter a half point)');
ok((await page.textContent('#chSub')).includes('Division 2'), 'the hub: ' + await page.textContent('#chSub'));   // (v352: under the club's name in the top bar)

// --- every building, every tab: a new career has the shed, the stadium and the training pitch; the transfer market is
// your phone, not bought (it rings on the first day of pre-season); the physio, the scouts' house and the academy wait for the next
// clubhouses ---------------------------------------------------------------------------------------------------------
ok(JSON.stringify(d.lv) === '{"club":1,"train":1,"physio":0,"market":0,"scouting":0,"academy":0}' && d.deco.length === 0 && d.youth.length === 0,
  'a new career: the shed, the training pitch, nothing else built, nothing bought, no academy, so no youngsters');
for(const b of ['club', 'plan', 'train', 'squad', 'stadium', 'market', 'physio', 'scouting', 'academy']){   // (v274: GAMEPLAN, FINANCES gone)   // (v263: STAFF and FINANCES on the rail; v269: SQUAD in STAFF's place)
  await page.click(`#chCampus [data-bldg="${b}"]`); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(60);
  const tabs = await page.$$eval('#bldgPanel .bpTab', ns => ns.map(n => n.textContent)), chip = await page.textContent(`#chCampus [data-bldg="${b}"] .bPrice`);
  if(b === 'market'){ const sect = await page.textContent('#bpBody .clName'), body = await page.$eval('#bpBody .clChip', e => e.textContent + ' ' + e.dataset.xpl);   // (v173: its state a chip, the words a tap on it)
    ok(!tabs.length && sect === 'YOUR PHONE' && /^NOT YET /.test(body) && /hasn’t rung yet: it will when the transfer window opens/.test(body) && !(await page.$('#bpBody [data-mg="up"]')) && await page.$eval(`#chCampus [data-bldg="${b}"]`, e => e.classList.contains('locked')),
      'market: your phone, not for sale -- it hasn\'t rung yet (locked in the menu)'); }
  else if(['physio', 'scouting', 'academy'].includes(b)){ const sect = await page.$$eval('#bpBody .clId .clChip', ns => ns.map(n => n.textContent).join(' · '));   // (v173: NOT BUILT, and the clubhouse it waits for, as chips)
    const sub = await page.$eval(`#chCampus [data-bldg="${b}"] .bn`, e => e.dataset.sub || ''), path = await page.$$eval('#bpBody .clNode', ns => ns.map(n => n.className.replace('clNode ', '')));
    const way = await page.$eval('#bpBody .clGo .clHave', e => e.textContent);
    ok(!tabs.length && /^NOT BUILT · NEEDS (CABIN|CLUBHOUSE)$/.test(sect) && /^needs clubhouse [23]$/.test(sub) && path[0] === 'next lock' && path.slice(1).every(x => /^later/.test(x)) && /^(CABIN|CLUBHOUSE) \$/.test(way)
       && await page.$('#bpBody .clGo [data-mg="goclub"]') && await page.$eval(`#chCampus [data-bldg="${b}"]`, e => e.classList.contains('locked')),
      b + ': ' + sect.toLowerCase() + ' ("' + sub + '" in the menu), its levels (' + path.join(', ') + '), the clubhouse on the way against your money (' + way + '), and a way to the clubhouse'); }
  else if(b === 'club'){   // (v353, layout A: CLUB, BUILDING and RECORDS, the campus's CLUBHOUSE on BUILDING -- its levels as rows, the next picked; v263-v352 a town hall, the level you're at first)
    const card = () => page.evaluate(() => { const c = document.querySelector('#bpBody .laR .laCard'), t = s => (c.querySelector(s) || {}).textContent || '';
      return { name: t('.bdH'), box: [...c.querySelectorAll('.laBox')].map(e => e.querySelector('i').textContent + ' ' + e.querySelector('b').textContent).join(' | '), rows: c.querySelectorAll('.bdO > div').length, btn: t('.laActs .tplBtn'), done: t('.bdOk'), on: (document.querySelector('#bpTabs .bpTab.on') || {}).textContent }; });
    const next = await card(); await page.click('#bpBody .bdR[data-mg="thlv"][data-k="1"]'); await page.waitForTimeout(60); const now = await card();
    ok(tabs.join() === 'Club,Building,Records' && next.on === 'Building' && next.name === 'The cabin' && /^COST \$400K \| YOU HAVE \$/.test(next.box) && next.rows >= 3 && next.btn === 'UPGRADE · $400K'
       && now.name === 'The shed' && now.done === 'BUILT' && !now.btn && !(await page.$('#bpBody [data-mg="up"]:not([data-b="club"])')),
      'club: ' + (await page.textContent('#bpTitle')) + ' -- its tabs (v353: Club, Building and Records), on Building the next level picked (v366): ' + next.name + ', ' + next.box + ', ' + next.rows + ' things it opens, ' + next.btn + '; LEVEL 1 tapped: ' + now.name + ', ' + now.done); }
  else if(b === 'train'){ const head = (await page.textContent('#bpBody .stfHead span')).trim(), posts = await page.$$eval('#bpBody .coPost', ns => ns.length);   // (v285: its staff, no tabs -- the pitch's tab gone, its level the clubhouse's)
    ok(!tabs.length && /^YOUR STAFF · \d OF 5$/.test(head) && posts === 5 && !(await page.$('#bpBody [data-mg="up"]')), 'train: ' + (await page.textContent('#bpTitle')) + ' -- its staff, no tabs (v285): ' + head + ', a tile a post, nothing to build'); }
  else if(b === 'squad'){ const rows = await page.$$eval('#bpBody .laRows .laRow', ns => ns.length), room = await page.$$eval('#bpBody .laR .laCard [data-mg="team"]', ns => ns.length);
    ok(tabs.join() === 'Mood,Contracts' && rows === d.roster.length && room === 4, 'squad: ' + (await page.textContent('#bpTitle')) + ' -- Mood and Contracts (v274), a row a man (' + rows + '), the dressing room beside them and the four things you can do for it (v366)'); }
  else { for(const t of tabs){ await page.click(`#bldgPanel .bpTab:text-is("${t}")`); await page.waitForTimeout(60); }
    ok(tabs.length >= 2, b + ': ' + (await page.textContent('#bpTitle')) + ' -- ' + tabs.join(', ')); }
  await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(50);
}

// --- the market: scout, bid a quarter over the asking price (they take that there and then), sign him ---------------
await page.evaluate(() => { const M = __MG, d = M.d; M.mgMarketOpen(d); M.mgSave(d); M.renderHub(); });   // (the call: see THE FIRST SEASON'S TWO ARRIVALS)
await page.click('#chCampus [data-bldg="market"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80);
d = await save();
ok(d.lv.market === 1 && d.budget === 350000 && await page.isVisible('#bldgPanel .bpTab:text-is("Buy")'), 'the phone\'s rung: on the transfer market, nothing paid, its tabs open up (v353: Buy, Bids and Sell)');
await page.evaluate(() => { const M = __MG, d = M.d; d.budget = 2000000; M.mgSave(d); });   // (v149: a season's money to spend -- a new club's $350,000 buys one cheap man, if that, at today's prices)
await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);   // (v353: BUY, Search's before)
let signed = false;
for(let i = 0; i < 10 && !signed; i++){                          // the first man who'd come and whom we can afford (page 1: ten men)
  await page.click(`#bpBody .laRows .laRow >> nth=${i}`); await page.waitForTimeout(60);   // (v353: a tap picks him, in short)
  if(await page.$('#bpBody [data-mside="deal"]')){ await page.click('#bpBody [data-mside="deal"]'); await page.waitForTimeout(60); }   // (his card turned over: his deal)
  const card = await page.innerText('#bpBody .mgCard');
  const ask = +(card.match(/ASKING\s*\$([\d,]+)/) || [0, '999999'])[1].replace(/,/g, '');
  if(i === 0) ok(!(await page.$('#bpBody [data-mg="scout"]')) && /scouts’ house/.test(await page.textContent('#bpBody')), 'no scouts\' house: his rating a range, and no SCOUT HIM');
  if(/won’t drop/.test(card) || ask > 1500000) continue;   // (v353: the next row's tap picks him; a tap again no longer lets one go)
  for(let k = 0; k < 5; k++){ await page.click('#bpBody [data-mg="bidstep"][data-dir="1"]'); await page.waitForTimeout(20); }   // (+5% a tap)
  if(await page.$('#bpBody [data-mg="scout"]')){ await page.click('#bpBody [data-mg="scout"]'); await page.waitForTimeout(60); ok(/Scouted/.test(await msg()), 'scouted: ' + await msg()); }
  await page.click('#bpBody [data-mg="bid"]'); await page.waitForTimeout(60);
  info(await msg());
  if(await page.$('#bpBody [data-mg="sign"]')){ await page.click('#bpBody [data-mg="sign"]'); await page.waitForTimeout(60); signed = /Signed/.test(await msg()); }
}
d = await save();
ok(signed && d.roster.length === 16 && d.budget < 2000000, 'signed a man for a quarter over the asking price: squad 16, budget ' + d.budget);
const newMan = d.roster[15];
ok(newMan.until >= d.season && newMan.wage > 0 && d.lineup.bench.indexOf(15) >= 5, 'he has a contract, and isn\'t taken till you pick him (the bench is five)');

// --- selling: put the worst man on the list ------------------------------------------------
await page.click('#bldgPanel .bpTab:text-is("Sell")'); await page.waitForTimeout(60);   // (v353: SELL, Selling's before)
await page.click('#bpBody .laRows .laRow >> nth=-1'); await page.waitForTimeout(60);
await page.click('#bpBody .laCard [data-mg="list"]'); await page.waitForTimeout(60);   // (v353: PUT UP FOR SALE on his card in short)
d = await save();
ok(Object.keys(d.listed).length === 1, 'one man on the transfer list: ' + await msg());
await page.click('#bldgPanel .bpTopBack');

// --- THE WEEK: pre-season's three Mondays (NEXT WEEK), then the league's -- FORWARD TO MATCHDAY, Saturday morning's
// SIMULATE / PLAY, the next Monday -- the winter break after week 13 (BACK TO THE LEAGUE, the window shut after it), the
// rest (each week just turning: the day's end is THE CAMPUS's) ----------------------------------------------------------
await page.emulateMedia({ reducedMotion: 'reduce' });
const mid = () => page.getAttribute('#chPhase', 'data-mid');
const wk0 = [await bottom(), await mid()];
for(let i = 0; i < 4 && /NEXT WEEK|START THE SEASON/.test(await bottom()); i++){ await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(50); }
d = await save();
const mon1 = [await bottom(), await mid()];
ok(/NEXT WEEK/.test(wk0[0]) && /Pre-season · week 1 of 3 · Monday/.test(wk0[1]) && d.phase === 'league' && d.md === 0 && d.wday === 'mon' && d.wkN === 4
   && /FORWARD TO MATCHDAY/.test(mon1[0]) && /Week 1 of 26 · Monday/.test(mon1[1]) && await page.evaluate(() => __MG.mgWindowOpen(__MG.d)),
  'three weeks of pre-season (' + wk0.join(' / ') + '), then the league\'s first Monday, the window still open: ' + mon1.join(' / '));
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(60);
d = await save(); const sat1 = [await bottom(), await mid()];
ok(d.wday === 'sat' && d.md === 0 && /SIMULATE/.test(sat1[0]) && /PLAY/.test(sat1[0]) && /^Saturday · Matchday 1\/26/.test(sat1[1]), 'FORWARD TO MATCHDAY: Saturday morning, PLAY or SIMULATE (' + sat1[1] + ')');
await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(60);
d = await save();
ok(d.md === 1 && d.wday === 'mon' && d.wkN === 5 && /FORWARD TO MATCHDAY/.test(await bottom()), 'simulated: the next Monday (week ' + (d.md + 1) + ')');
for(let i = 0; i < 12; i++){ await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(30); await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(30); }
d = await save();
ok(d.phase === 'winter' && d.md === 13 && d.wday === 'mon' && /BACK TO THE LEAGUE/.test(await bottom()) && await page.evaluate(() => __MG.mgWindowOpen(__MG.d)), 'the winter break after week 13, the window\'s last week: ' + await bottom());
ok(d.lg[1].fx.slice(0, 13).every(day => day.every(m => m[2] != null)) && d.lg[4].fx[12].every(m => m[2] != null), 'thirteen rounds played in every league');
ok(d.week === 13 && d.ledger.length === 12, 'a week paid per round');
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(60);
d = await save();
ok(d.phase === 'league' && d.md === 13 && d.wday === 'mon' && d.offers.length === 0 && !(await page.evaluate(() => __MG.mgWindowOpen(__MG.d))), 'back to the league, the window shut till the summer');
for(let i = 0; i < 40 && /FORWARD|SIMULATE/.test(await bottom()); i++){ const fw = /FORWARD/.test(await bottom()); await page.click('#chBottom [data-mg="' + (fw ? 'forward' : 'sim') + '"]'); await page.waitForTimeout(30); }
for(let i = 0; i < 3 && !/REVIEW/.test(await bottom()); i++){ await page.click('#chBottom [data-mg="continue"]'); await page.waitForTimeout(50); }
d = await save();
ok(d.phase === 'review' && d.review && d.review.pos >= 1, 'the season ends in the review: ' + (d.review && d.review.pos + ', ' + d.review.result));
await page.click('#chBottom [data-mg="review"]'); await page.waitForTimeout(150);
// (v250) THE REVIEW AS ITS TEMPLATE: the header on the grid (CAMPUS two columns wide with its mark, the title at 18); where
// you finished at 28 in a well over the middle four columns of a box 88 high, three boxes of four columns under it, 104
// high, 8 apart; NEXT four columns wide at the foot on the right; no frame round the page; each box after starts a page
{ const L = await page.evaluate(() => { const q = s => document.querySelector(s), R = s => { const r = q(s).getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const pr=document.createElement('i'); pr.style.cssText='position:fixed;left:0;top:0;height:1px;width:var(--tplC)'; document.body.appendChild(pr); const col=pr.getBoundingClientRect().width; pr.remove();
    const trio = [...document.querySelectorAll('#bpBody .rvTrio > .tplBox')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height)]; });
    const shown = [...document.querySelectorAll('#bpBody > *')].filter(e => e.getClientRects().length && !e.classList.contains('fitPager')).map(e => e.className);
    return { col, back: R('.bpTopBack'), backIc: !!q('.bpTopBack .hic svg'), title: getComputedStyle(q('#bpTitle')).fontSize, top: R('#bpBody .rvTop'), pos: R('#bpBody .rvPos'), posFs: getComputedStyle(q('#bpBody .rvPos')).fontSize, trio,
      next: R('#bpFoot [data-mg="rvnext"], #bpFoot [data-mg="newseason"]'), body: getComputedStyle(q('#bpBody')).boxShadow + ' / ' + getComputedStyle(q('#bpBody')).backgroundColor, shown }; });
  info('the review on the grid: ' + JSON.stringify({ top: L.top, pos: L.pos, trio: L.trio, next: L.next, shown: L.shown }));
  const near = (a, b, t = 2) => Math.abs(a - b) <= t;
  ok(near(L.back.w, L.col * 2 + 8) && L.back.h === 36 && L.backIc && L.title === '18px' && L.top.h === 88 && L.pos.h === 48 && L.posFs === '28px' && near(L.pos.w, L.col * 4 + 24) && near(L.pos.x + L.pos.w / 2, L.top.x + L.top.w / 2)
    && L.trio.length === 3 && L.trio.every(t => near(t[1], L.col * 4 + 24) && t[2] === 104) && near(L.trio[1][0] - L.trio[0][0] - L.trio[0][1], 8) && near(L.next.w, L.col * 4 + 24) && near(L.next.r, L.top.r) && L.next.h === 36
    && /^none/.test(L.body) && L.shown.length === 2 && /rvTop/.test(L.shown[0]) && /rvTrio/.test(L.shown[1]),
    'v250: the review as its template -- CAMPUS two columns with its mark and the title at 18; the place at 28 in a well over the middle four columns of a box 88 high, three boxes of four columns under it, NEXT four columns at the foot; no frame round the page, and nothing else on the first page'); }
// (v242) the review's pages: NEXT along the foot, a small arrow back by it once past the first, START SEASON 2 on the last;
// the pages' own arrows not shown
{ const foot = () => page.evaluate(() => { const f = document.getElementById('bpFoot'), pg = document.querySelector('#bpBody > .fitPager');
    return { next: !!f.querySelector('[data-mg="rvnext"]'), back: !!f.querySelector('[data-mg="rvback"]'), start: !!f.querySelector('[data-mg="newseason"]'), text: f.innerText.replace(/\s+/g, ' ').trim(), pager: !!pg && getComputedStyle(pg).display !== 'none' }; });
  let f = await foot(); const f0 = f; let pages = 1;
  for(let i = 0; i < 12 && f.next; i++){ await page.click('#bpFoot [data-mg="rvnext"]'); await page.waitForTimeout(120); f = await foot(); pages++; }
  ok(!f0.back && !f0.pager && (f0.next || f0.start) && f.start && !f.next && (pages === 1 || f.back), 'v242: the review -- ' + (pages > 1 ? 'NEXT through its ' + pages + ' pages, the arrow back by it after the first, ' : 'one page, ') + 'START SEASON 2 on the last; no ◀ 1 / ' + pages + ' ▶ (' + f.text + ')');
  if(pages > 1){ await page.click('#bpFoot [data-mg="rvback"]'); await page.waitForTimeout(120); const b = await foot();
    ok(b.next && !b.start, 'v242: the arrow back: a page back, and NEXT again'); await page.click('#bpFoot [data-mg="rvnext"]'); await page.waitForTimeout(120); } }
ok((await page.innerText('#bldgPanel')).includes('START SEASON 2'), 'the review offers season 2');
await page.click('#bldgPanel [data-mg="newseason"]'); await page.waitForTimeout(120);
d = await save();
ok(d.season === 2 && d.phase === 'summer' && d.day === 1 && d.wday === 'mon' && d.wkN === 1 && [1, 2, 3, 4].every(t => d.div[t].length === 14), 'season 2: pre-season\'s first Monday, four leagues of 14');
ok(d.manager.history.length === 1 && d.roster.every(p => p.apps === 0), 'season 1 is in your history, the season numbers start again');
ok(d.roster.length >= 13 && d.roster.some(p => p.role === 'GK'), 'never short: ' + d.roster.length + ' men, a keeper among them');

// --- promotion: a squad of 75s ---------------------------------------------------------------
await create('Strong Town');
let r = await page.evaluate(() => { const M = __MG, d = M.d; for(const p of d.roster) M.mgSetOvr(p, 75);
  let n = 0; while(d.phase !== 'review' && n++ < 300){ if(d.wday === 'mon') M.mgForward(d); else M.mgPlayGame(d, null, null); }
  M.mgSave(d); M.renderHub(); return { pos: d.review.pos, result: d.review.result, up: d.review.up }; });
ok(r.pos === 1 && r.up && /CHAMPIONS/.test(r.result), 'a squad of 75s wins Division 2: ' + r.result);
await page.click('#chBottom [data-mg="review"]'); await page.waitForTimeout(120);
for(let i = 0; i < 12 && await page.$('#bpFoot [data-mg="rvnext"]'); i++){ await page.click('#bpFoot [data-mg="rvnext"]'); await page.waitForTimeout(80); }   // (v242: NEXT to the last page)
await page.click('#bldgPanel [data-mg="newseason"]'); await page.waitForTimeout(120);
d = await save();
ok(d.tier === 2 && d.lg[2].ids.includes(d.clubId) && d.lg[2].fx.filter(day => day.some(m => m[0] === d.clubId || m[1] === d.clubId)).length === 26,
   'promoted: Division 1, 26 games');
ok(d.sponsorWk === undefined &&   /* (v350: no partners -- v349 half what they were) */
   d.stadium.lvl === 1 && d.capacity === 1400, 'no partners\' money (v350); the ground is as it was built (promotion builds nothing)');

// --- the playoffs: a top-six side, until one finishes 3rd to 6th -------------------------------------
let po = null;
for(let k = 0; k < 30 && !po; k++){   // (v291: the dressing room spreads a side of 59s from 2nd to 11th; v359: about 1 in 6 makes the top six, so 30 tries)
  await create('Playoff Rovers');
  po = await page.evaluate(() => { const M = __MG, d = M.d; for(const p of d.roster) M.mgSetOvr(p, 59);
    let n = 0; while(d.phase !== 'playoffs' && d.phase !== 'review' && n++ < 300){ if(d.wday === 'mon') M.mgForward(d); else M.mgPlayGame(d, null, null); }
    M.mgSave(d); M.renderHub(); return d.phase === 'playoffs' ? { pos: M.mgPos(d), g: M.mgNextGame(d) } : null; });
}
ok(po && po.g && po.g.label === 'Playoff semi-final', 'in the playoffs (' + (po && po.pos) + '), a semi-final to play');
if(po){
  const pob = await bottom(); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(80);
  ok(/FORWARD TO MATCHDAY/.test(pob) && /SIMULATE/.test(await bottom()), 'the playoffs\' week: its Monday, then Saturday\'s semi-final');
  await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(80);
  d = await save();
  if(d.phase === 'playoffs'){ ok(d.po[1].final && d.po[1].final.includes(d.clubId) && d.wday === 'mon', 'won the semi: into the final, the week after');
    await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(80); await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(80); d = await save(); }
  ok(d.phase === 'review' && d.review.up === (d.po[1].winner === d.clubId), 'the playoff winner goes up: ' + d.review.result);
}

// --- a played match: the goals go to the men who scored them ------------------------------------------
await create('Goal Town');
r = await page.evaluate(() => { const M = __MG, d = M.d; while(d.phase === 'summer') M.mgForward(d);
  const st = M.mgStarters(d), lu = d.lineup, a = lu.atk[lu.atk.length - 1], b = lu.atk[0];
  const logs = [{ team: 'G', scorerRi: a, scorerName: d.roster[a].name }, { team: 'G', scorerRi: a, scorerName: d.roster[a].name },
                { team: 'G', scorerRi: b, scorerName: d.roster[b].name, ownGoal: false }, { team: 'R', scorerRi: null, scorerName: 'X' }];
  const rep = M.mgPlayGame(d, [3, 1], logs); M.mgSave(d);
  return { a: d.roster[a].goals, b: d.roster[b].goals, apps: st.map(p => p.apps), you: rep.mine.you, md: d.md }; });
ok(r.a === 2 && r.b === 1 && r.you === 3 && r.md === 1, 'goals credited from the goal log: 2 and 1');
ok(r.apps.length === 9 && r.apps.every(n => n === 1), 'an appearance each for the nine who started');

// --- THE GROUND: built up a level at a time, its boards with it, sponsors for a board, the shirt and the names ---------
await create('Ground Town');
r = await page.evaluate(() => { const M = __MG, d = M.d, S = M.stadOf(d), out = {}, offer = k => { const o = M.spOfferFor(d, k, new Set()); d.spOff = [o]; return o; };
  out.start = { lvl: S.lvl, cap: M.computeFinance(d).capacity, boards: S.boards, ads: S.ads.length, deals: Object.keys(S.deals).length, offers: (d.spOff || []).length };
  d.budget = 1000000; out.needs = M.stadUpgrade(d); for(const id of ['S1', 'N1x', 'S1x']) M.partBuy(d, id);   /* (v281: the parts the next level needs, first) */
  const b1 = d.budget; d.budget = 100000; out.poor = M.stadUpgrade(d); d.budget = b1;
  out.up = M.stadUpgrade(d); out.lvl2 = { lvl: S.lvl, cap: M.computeFinance(d).capacity, cost: 1000000 - d.budget };
  const b0 = d.budget; out.board = M.boardBuy(d); out.boardCost = b0 - d.budget; out.boardsN = S.boards; out.bare = M.computeFinance(d).boardsWk;
  const ob = offer('board'); out.bsign = M.spSign(d, ob.id); out.bagain = M.spSign(d, ob.id); out.boardWk = [M.spWeekExp(d, S.ads[0]), M.computeFinance(d).boardsWk, S.ads.length, S.ads[0].t && S.ads[0].t.k];   /* (v304: a local firm's a steady deal -- about this a week, as things stand) */
  out.kitShut = M.spOpen(d, 'kit'); const ok0 = offer('kit'); out.kitNo = M.spSign(d, ok0.id);
  d.season = 2; out.kitStill = M.spOpen(d, 'kit'); d.lv = d.lv || {}; d.lv.club = 2; out.kitOpen = M.spOpen(d, 'kit'); const ok1 = offer('kit');   /* (v108: the cabin opens the shirt, not the second season) */ const exp = M.spUntil(d, ok1.yrs); out.sign = M.spSign(d, ok1.id); out.deal = S.deals.kit && { wk: S.deals.kit.wk, until: S.deals.kit.until, yrs: ok1.yrs, s: d.season, exp };
  const ok2 = offer('kit'), first = S.deals.kit, cost = M.spBreak(d, first), bk = d.budget = Math.max(d.budget, cost + 1); out.again = M.spSign(d, ok2.id); out.over = S.deals.kit !== first && bk - d.budget === cost;   // (v305: a second replaces it, the first ended early at its price)
  const oe = offer('E'); out.east = M.spSign(d, oe.id);
  S.lvl = 4; const og = offer('ground'); out.gsign = M.spSign(d, og.id); out.gname = M.groundOfYours(d).name; out.gwant = og.ground;
  const f2 = M.computeFinance(d); out.dealsWk = f2.dealsWk; out.sumWk = [M.spWeekExp(d, S.deals.kit) + M.spWeekExp(d, S.deals.ground), f2.poolWk, f2.broadcastWk + f2.boardsWk + f2.dealsWk + f2.shirtWk];   /* (v350: no partners) */
  const opp = d.div[1].find(id => id !== d.clubId);
  M.mgSetTeams(d, { opp, home: true }); out.home = { lvl: M.G.lvl, boards: M.G.boards.length, want: S.boards, bare: M.G.boards.filter(b => b.short === 'YOUR AD HERE').length, venue: M.V, kit: M.T.G.kit.slice() };
  M.mgSetTeams(d, { opp, home: false }); const theirs = M.groundOfClub(d.world.clubs[opp]); out.away = { lvl: M.G.lvl, want: theirs.lvl, boards: M.G.boards.length, wantB: theirs.boards.length, venue: M.V, name: theirs.name };
  const ku = S.deals.kit.until, gu = S.deals.ground.until, bu = S.ads[0].until;
  d.season = Math.min(ku, gu) + 1; M.dealsExpire(d); out.mid = Object.keys(S.deals).sort().join(); out.boardGone = S.ads.length === 0 && bu < d.season;   // the shorter one ends first
  d.season = Math.max(ku, gu) + 1; M.dealsExpire(d); out.left = Object.keys(S.deals); out.ends = [ku, gu]; out.gone = (d.spGone || []).map(g => g.k).sort().join(); d.season = 1; S.lvl = 2;
  const old = { capacity: 6000, clubName: 'Old Town' }; M.stadOf(old); out.old = { lvl: old.stadium.lvl, cap: M.stadCapOf(old.stadium) };
  const fresh = { clubName: 'New Town' }; M.stadOf(fresh); out.fresh = fresh.stadium.lvl;
  const was = { clubName: 'Was Town', season: 3, tier: 1, loyalty: 1000, stadium: { lvl: 1, boards: 6, ads: [1, 2, 3, 4, 5, 6].map(i => M.spMake(() => i / 7)), deals: {}, bids: {} } }; M.stadOf(was);
  out.was = { ads: was.stadium.ads.map(a => a.sp.short + ' $' + a.wk + ' till S' + a.until), bids: 'bids' in was.stadium };
  return out; });
info('the ground: ' + JSON.stringify(r));
ok(r.start.lvl === 1 && r.start.cap === 1400 && r.start.boards === 1 && r.start.ads === 0 && r.start.deals === 0 && r.start.offers === 0, 'a new career\'s ground: a pitch and the North bleachers, 1,400 seats (v359; 1,500 in v354-v358, 900 before), one board and nothing on it, no sponsors, no offers');
ok(/^First build 3 more parts/.test(r.needs) && /costs \$500,000/.test(r.poor) && r.up === null && r.lvl2.lvl === 2 && r.lvl2.cap === 5400 && r.lvl2.cost === 785000,
  'the next level (four stands, 5,400 seats) waits for the parts it needs ($285,000: the South bleachers and the two extensions), then costs $500,000 (v359: the sheet\'s; half in v354-v358) -- and waits till you have it');
ok(/part by part/.test(r.board) && r.boardCost === 0 && r.boardsN === 1 && r.bare === 0, 'no boards to buy here: they\'re parts of the stands (one at level 2 till one\'s bought), bare');
ok(r.bsign === null && /gone/.test(r.bagain) && r.boardWk[0] === r.boardWk[1] && r.boardWk[2] === 1 && r.boardWk[3] === 'steady', 'a local firm\'s offer for a board signed: a steady deal (v304), about ' + r.boardWk[0] + ' a week in the books; the same offer twice, no');
ok(!r.kitShut && /isn’t open/.test(r.kitNo) && !r.kitStill && r.kitOpen && r.sign === null && r.deal && r.deal.until === r.deal.exp && r.deal.until >= r.deal.s - 0.5 && r.again === null && r.over,
  'the shirt: shut to sponsors on the shed ("' + r.kitNo + '") and still in the second season; open once you move into the cabin (v108); one signed, to ' + r.deal.until + ' (v305: to a winter break or a season\'s end); a second signed over it ends the first early, at its price');
ok(/isn’t open/.test(r.east) && r.gsign === null && r.gname === r.gwant, 'no East End to name at level 2; with four stands, the ground renamed for its sponsor (' + r.gname + ')');
ok(r.sumWk[1] === r.sumWk[2] && r.dealsWk === r.sumWk[0], 'the deals in the week\'s books (about what they pay, as things stand: v304), with the TV, boards and shirt sales (v350: no partners)');
ok(r.home.lvl === 4 && r.home.boards === r.home.want && r.home.bare === r.home.want - 1 && r.home.venue === r.gname && r.home.kit.length === 5,
  'at home: your stand drawn, your boards up (' + r.home.boards + ', ' + r.home.bare + ' of them YOUR AD HERE), at ' + r.home.venue + ', the sponsor on the shirt');
ok(r.away.lvl === r.away.want && r.away.boards === r.away.wantB && r.away.venue === r.away.name, 'away: their ground (' + r.away.name + ', level ' + r.away.lvl + ')');
ok(r.left.length === 0 && r.mid === (r.ends[0] === r.ends[1] ? '' : r.ends[0] < r.ends[1] ? 'ground' : 'kit') && r.boardGone && /board/.test(r.gone) && /kit/.test(r.gone),
  'each deal runs out when its seasons are up (the shirt\'s after season ' + r.ends[0] + ', the name\'s after ' + r.ends[1] + ', the board\'s first), each for the Monday papers');
ok(r.old.lvl === 3 && r.old.cap === 20400 && r.fresh === 1, 'a save from before: the level that seated as many (6,000 -> the Park, every part it needs built: 20,400)');
ok(r.was.ads.length === 2 && r.was.ads.every(a => /\$20 till S3$/.test(a)) && !r.was.bids, 'a save from before v103: its boards let at once become deals to its season\'s end, as many as the ground has now (two at the bleachers: ' + r.was.ads.join(', ') + ')');

// --- THE CLUBHOUSE AND WHAT IT UNLOCKS: the market not for sale (the phone), the physio with the cabin; the next clubhouse for the
// money alone (v108: it used to need the next league up too) -- all of them in Division 2; each one opens more (the scouts' house with the cabin, the academy and the
// decorations with the clubhouse, the last levels with the hall), the stadium's levels too ------------------------------
await create('Club Town');
r = await page.evaluate(() => { const M = __MG, d = M.d, him = d.world.clubs[d.div[1].find(id => id !== d.clubId)].players[0].id, out = {};
  const lv = () => JSON.stringify(d.lv), spend = f => { const b = d.budget, e = f(); return [e, b - d.budget]; };
  const stadUp = () => { for(const p of M.stadNeeds(M.stadOf(d))) M.partBuy(d, p.id); return M.bldUp(d, 'stadium'); };   // (v281: the parts each level needs, then the level)
  out.start = lv(); out.noScout = M.mgScout(d, him); d.budget = 1e9;
  out.scout0 = M.bldUp(d, 'scouting'); out.acad0 = M.bldUp(d, 'academy'); out.stad2 = stadUp(); out.stad3 = stadUp();
  out.market = spend(() => M.bldUp(d, 'market')); out.physio = spend(() => M.bldUp(d, 'physio')); M.mgMarketOpen(d);
  d.budget = 1000; out.club2poor = M.bldUp(d, 'club'); d.budget = 1e9; out.tier = d.tier; out.top = d.top || d.tier;
  out.club2b = spend(() => M.bldUp(d, 'club')); out.scout = spend(() => M.bldUp(d, 'scouting')); out.scouted = M.mgScout(d, him);
  out.phys1 = spend(() => M.bldUp(d, 'physio')); out.phys2 = spend(() => M.bldUp(d, 'physio')); out.phys3 = M.bldUp(d, 'physio');
  out.train2 = [M.lvOf(d, 'train'), d.lv.club]; out.train3 = spend(() => M.bldUp(d, 'train')); out.stad3b = stadUp(); out.acad1 = M.bldUp(d, 'academy');   // (v285: the training pitch comes with the clubhouse, nothing to buy)
  out.club3 = spend(() => M.bldUp(d, 'club')); out.acad = spend(() => M.bldUp(d, 'academy')); out.youth = d.youth.length; out.acad2 = M.bldUp(d, 'academy');
  out.club4 = spend(() => M.bldUp(d, 'club')); out.club5 = M.bldUp(d, 'club');
  for(const id of ['train', 'train', 'physio', 'physio', 'physio', 'scouting', 'scouting', 'academy', 'academy']) M.bldUp(d, id); stadUp(); stadUp();
  out.full = lv() + ' train ' + M.lvOf(d, 'train') + ' stadium ' + M.stadOf(d).lvl; out.more = ['train', 'physio', 'scouting', 'academy', 'stadium'].map(id => M.bldUp(d, id)).filter(Boolean).length;
  out.news = d.news.slice(0, 40).map(n => n.t).filter(t => /move into|open the|build up/.test(t)).length;
  // careers from before: one built up (everything as it was, and a clubhouse that holds it all), one that had only begun
  const pre = JSON.parse(JSON.stringify(d)); delete pre.lv; delete pre.deco; delete pre.store; pre.scoutLvl = 2; pre.academy = 3; M.mgMigrate(pre);
  const v49 = JSON.parse(JSON.stringify(d)); delete v49.lv; delete v49.deco; delete v49.store; v49.built = { scouting: 1 }; v49.decor = { lamps: 1, bikes: 1 }; v49.budget = 0; M.mgMigrate(v49);
  out.pre = JSON.stringify(pre.lv); out.v49 = [JSON.stringify(v49.lv), v49.budget];
  M.renderHub(); return out; });
info('the clubhouse: ' + JSON.stringify(r));
ok(/needs clubhouse 2/.test(r.scout0) && /needs clubhouse 3/.test(r.acad0) && /needs clubhouse 2/.test(r.stad3) && r.stad2 === null && /scouts’ house/.test(r.noScout),
  'the shed: no scouts\' house (clubhouse 2) or academy (3), the stadium to level 2 but not 3, and no scouting');
ok(/phone rings on the first day of pre-season/.test(r.market[0]) && r.market[1] === 0 && /needs clubhouse 2/.test(r.physio[0]) && r.physio[1] === 0,
  'in the shed the transfer market isn\'t for sale ("' + r.market[0] + '") and the physio waits for clubhouse 2');
ok(/budget/.test(r.club2poor) && r.club2b[0] === null && r.club2b[1] === 400000 && r.tier === 1 && r.top === 1,
  'the cabin: for the money alone, in Division 2 (never promoted) -- $400,000 (v149; it was $30,000. v108: it used to wait for Division 1)');
ok(r.phys1[0] === null && r.phys1[1] === 75000 && r.phys2[1] === 300000 && /clubhouse 3/.test(r.phys3), 'the cabin brings the physio ($75,000) and its level 2 ($300,000); its 3rd waits for clubhouse 3');
ok(r.scout[0] === null && r.scout[1] === 200000 && r.scouted === null && String(r.train2) === '2,2' && /clubhouse 3/.test(r.train3[0]) && r.train3[1] === 0 && r.stad3b === null && /clubhouse 3/.test(r.acad1),
  'with the cabin: the scouts\' house ($200,000) and scouting, the training pitch at level 2 with it (v285: nothing to pay; v274 $150,000), the stadium to 3; not yet the academy');
ok(r.club3[1] === 2000000 && r.acad[0] === null && r.acad[1] === 400000 && r.youth > 0 && /clubhouse 4/.test(r.acad2),
  'the clubhouse ($2M): the academy ($400,000), its first ' + r.youth + ' youngsters in at once; its next level waits for the hall');
ok(r.club4[1] === 8000000 && /as good as it gets/.test(r.club5) && r.full === '{"club":4,"train":1,"physio":4,"market":1,"scouting":3,"academy":3} train 4 stadium 5' && r.more === 5 && r.news >= 8,
  'the hall ($8M): everything to its last level, the training pitch at 4 with it (v285: never bought, its own level left at 1), the stadium to 5, and no further; the news says so as it goes');
ok(r.pre === '{"club":4,"train":4,"physio":0,"market":1,"scouting":2,"academy":3}' && r.v49[0] === '{"club":1,"train":1,"physio":0,"market":1,"scouting":1,"academy":0}' && r.v49[1] === 2400,
  'careers from before: one built up keeps it all (the hall, its scouting and academy as they were); one that had only begun starts in the shed, its plants\' money back ($2,400)');

// --- THE TRAINING PITCH: nothing locked at any level (v130: its level locked shapes and styles before); the instructions
// all open (v106) -- and the clubhouse says its level (v285) ------------------------------------------------------------------------
const clubLv = await page.evaluate(() => { const d = __MG.d, c = d.lv.club; d.lv.club = 1; d.lv.train = 1; __MG.mgSave(d); return c; });   // (v285: the training pitch's level the clubhouse's -- the shed's for level 1)
const tl1 = await page.evaluate(() => __MG.lvOf(__MG.d, 'train'));
await page.click('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(80);   // (v274: GAMEPLAN; v311: the shape on its Team sheet, v285-v310 its Tactics)
const locks = async () => { const o = {}; await page.click('#bldgPanel .bpTab:text-is("Tactics")'); await page.waitForTimeout(80);   // (v315: the plan's chips under TACTICS' pitch; v313-v314 the Team sheet dock's PLAN)
  await page.click('#bpBody [data-tdrop="form"]'); await page.waitForTimeout(60); o.forms = await page.$$eval('#bpBody .formBtn.locked, #bpBody .formBtn[disabled]', ns => ns.map(n => n.dataset.cform)); o.open = await page.$$eval('#bpBody .formBtn:not([disabled])', ns => ns.length);
  await page.click('#bpBody [data-tdrop="form"]'); await page.waitForTimeout(60);
  await page.click('#bpBody [data-tdrop="style"]'); await page.waitForTimeout(60); o.styles = await page.$$eval('#bpBody .tbOpt.locked, #bpBody .tbOpt[disabled]', ns => ns.length);
  o.free = await page.$$eval('#bpBody .tbOpt:not(.locked)', ns => ns.map(n => n.textContent).join()); await page.click('#bpBody [data-tdrop="style"]'); await page.waitForTimeout(60);
  await page.click('#bldgPanel .bpTab:text-is("Tactics")'); await page.waitForTimeout(80);   // (v311: the team's instructions their own tab, v315 TACTICS; v112 the team's)
  o.instr = await page.$$eval('#bpBody .shI .shTi', ns => ns.map(n => (n.querySelector('.locked') ? 'locked ' : '') + n.querySelector('.shTiL').textContent).join(', '));
  return o; };
const l1 = await locks(), nForms = await page.evaluate(() => Object.keys(__MG.FORMS).length);
await page.evaluate(c => { const d = __MG.d; d.lv.club = c; __MG.mgSave(d); }, clubLv); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(80);
const l4 = await locks(), tl4 = await page.evaluate(() => __MG.lvOf(__MG.d, 'train'));
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(80);
info('training locks: ' + JSON.stringify({ l1, l4, nForms }));
ok(tl1 === 1 && !l1.forms.length && l1.open === nForms && nForms === 16 && !l1.styles && /GEGENPRESS/.test(l1.free) && /CONTROL POSSESSION/.test(l1.free) && !/locked/.test(l1.instr) && l1.instr.length > 0,
  'training pitch level 1 (the shed\'s): all ' + l1.open + ' shapes and every style open from the start (v130: they were locked by its level), and every team instruction (v106, the team\'s from v112: ' + l1.instr + ')');
ok(tl4 === 4 && !l4.forms.length && l4.open === nForms && !l4.styles && !/locked/.test(l4.instr), 'level 4 (the hall\'s): the same');
// (v285: the Pitch tab gone -- the clubhouse says what level the training pitch is at with it, and what it trains)
await page.click('#chCampus [data-bldg="club"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80);   // (v353: on BUILDING)
await page.click(`#bpBody .bdR[data-mg="thlv"][data-k="${clubLv}"]`); await page.waitForTimeout(60);   // (the level it's at: an earlier tap on another level is remembered)
const pitchRow = await page.evaluate(() => { const r = [...document.querySelectorAll('#bpBody .laCard .bdO > div')].find(e => /Training/.test(e.querySelector('b').textContent)); return r ? r.querySelector('span > i').textContent + ' | ' + r.dataset.xpl : ''; });
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(80);
ok(/^up to level 4 \| Clubhouse 4 \(the hall\) brings the training pitch to level 4 with it: training ×0\.86\.$/.test(pitchRow), 'the clubhouse says where the training pitch is with it, and what it trains (v285: the Pitch tab gone): ' + pitchRow);

// --- WHO YOU TAKE: Gameplan's Team sheet (v311; Selection before) -- the squad (twenty-two at most, v317; twenty-one before): the keeper and the
// eight a row each, and beside them THE BENCH (five) or NOT TAKEN, one list or the other. A bar dragged onto another and
// the two change places, spots and all (v262: on the bench or in the rest it went in where it was put and the others
// moved along); a man of the bench and one not taken, carried over the other half of the switch (that list opens) and put down.
// The small pitch shows the nine, and a match takes the fourteen --------------------
r = await page.evaluate(() => { const M = __MG, d = M.d; window.__keepSel = JSON.stringify({ roster: d.roster, lineup: d.lineup }); let id = 880000;
  while(d.roster.length < M.MG_MAX){ const p = JSON.parse(JSON.stringify(d.roster[d.roster.length % 12])); p.id = ++id; p.num = 60 + d.roster.length; p.name = 'Test Extra' + d.roster.length; d.roster.push(p); }
  d.lineup = null; const lu = M.ensureLineup(d); M.mgSave(d); M.renderHub();   // (picked afresh, as BEST 9 picks them)
  return { n: d.roster.length, max: M.MG_MAX, firstSub: d.roster[lu.bench[0]].role, benchGK: lu.bench.slice(0, 5).some(i => d.roster[i].role === 'GK'), keepers: d.roster.filter(p => p.role === 'GK').length }; });
await page.click('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Team sheet")'); await page.waitForTimeout(80);   // (v311: GAMEPLAN's Team sheet; v274 its Selection)
const selLu = () => page.evaluate(() => { const d = __MG.d, l = __MG.ensureLineup(d), id = i => d.roster[i].id; return { gk: id(l.gk), atk: l.atk.map(id), def: l.def.map(id), bench: l.bench.map(id) }; });
const selAt = k => '#bpBody .shTile[data-k="' + k + '"]';   // (v312: the nine on the pitch, the rest in the dock under it)
const showFor = async k => {};   // (v315: the dock the squad alone -- the bench and the men not taken in one strip; v313-v314 SQUAD, switched to)
// where a man's tile is, and whether it's off either end of the dock's strip (it scrolls sideways)
const tileAt = k => page.$eval(selAt(k), e => { const r = e.getBoundingClientRect(), L = e.closest('.shDockL'), lr = L && L.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, lf: !!lr && r.left < lr.left - 1, rt: !!lr && r.right > lr.right + 1, up: !!lr && r.top < lr.top - 1, dn: !!lr && r.bottom > lr.bottom + 1,
    ll: lr && lr.left, lr: lr && lr.right, ly: lr && lr.top + lr.height / 2, lt: lr && lr.top, lb: lr && lr.bottom, lx: lr && lr.left + lr.width / 2 }; });
const rollTo = async b => { for(let n = 0; n < 120; n++){ const B = await tileAt(b); if(!B.lf && !B.rt && !B.up && !B.dn) break;
  if(B.up || B.dn) await page.mouse.move(B.lx, B.up ? B.lt + 4 : B.lb - 4); else await page.mouse.move(B.lf ? B.ll + 4 : B.lr - 4, B.ly); await page.waitForTimeout(50); } };   // (held at an end of the strip, it rolls on; v322: the panel's list, up and down)
const selDrag = async (a, b) => { await showFor(a); await showFor(b);
  await page.$eval(selAt(a), e => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  const A = await tileAt(a); await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x + 4, A.y + 4); await page.mouse.move(A.x + 10, A.y + 10);
  await rollTo(b); const B = await tileAt(b); await page.mouse.move(B.x, B.y, { steps: 6 });
  await page.waitForTimeout(30);
  const mark = await page.evaluate(() => [...document.querySelectorAll('#bpBody .selRow.dropOver')].map(n => n.dataset.k + ' swap').join());
  await page.mouse.up(); await page.waitForTimeout(80); return mark; };
// (v311 to v312: the bench and the men not taken one list or the other, a tile carried over the other half of BENCH / NOT
// TAKEN and held till that list opened. v313: SQUAD has both in one strip -- a plain drag along it)
const selFlip = selDrag;
// (the men of one part of SQUAD's strip: after its BENCH label, or after NOT TAKEN)
const listKs = async v => { await showFor(9); return page.$eval('#bpBody .shDockL', (L, v) => { let cur = null; const out = [];
  for(const e of [...L.children].flatMap(e => e.classList.contains('shDkNt') || e.classList.contains('shDkBn') ? [...e.children] : [e])){ if(e.classList.contains('shDkLbl')) cur = e.classList.contains('nt') ? 'rest' : 'bench'; else if(e.dataset.k != null && cur === v) out.push(e.dataset.k); } return out.join(' '); }, v); };   // (v317: the men not taken in a box of their own, two high)
const nineKs = await page.$$eval('#bpBody .shPf .shTile.pc[data-k]', ns => ns.map(r => r.dataset.k));
const lay = { cols: ['xi ' + nineKs.length, 'bench ' + await listKs('bench'), 'rest ' + await listKs('rest')], top: await page.$eval('#bpBody .shPf .shTile[data-k="0"] .shTP', e => e.textContent).catch(() => '') };
const S0 = await selLu(), m1 = await selDrag(16, 2), S1 = await selLu();             // one not taken onto the pitch: they change places
const m2 = await selDrag(12, 9), S2 = await selLu();                                 // the bench's fourth to its first: the others along one
const m3 = await selFlip(14, 10), S3 = await selLu();                                // the rest's first carried along the strip onto the bench's second: they change places
const m4 = await selDrag(4, 11), S4 = await selLu();                                 // one on the pitch onto the bench: they change places
const m5 = await selFlip(9, 21), S5 = await selLu();                                 // the bench's first carried along the strip onto the last of the rest: they change places (v262)
const shown = nineKs.length + (await listKs('bench')).split(' ').length + (await listKs('rest')).split(' ').length;
const tac = await page.evaluate(() => { const d = __MG.d; return { pitch: document.querySelectorAll('#bpBody .shPf .shTile.pc').length, match: __MG.careerLineupYours(d).squad.length }; });
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(80);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Contracts")'); await page.waitForTimeout(80);
const sqSum = await page.textContent('#bpChip'); await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(80);   // (v353: the squad's count in the chip by the title; v252-v352 in its box's well)
// (v323: sorted once you're off the team sheet -- here the Gameplan left for the clubhouse)
const sorted = await page.evaluate(() => { const d = __MG.d, l = __MG.ensureLineup(d), o = i => d.roster[i].ovr || 0, dn = a => a.every((x, i) => !i || o(a[i - 1]) >= o(x)); return dn(l.bench.slice(0, 5)) && dn(l.bench.slice(5)); });
await page.evaluate(() => { const d = __MG.d, k = JSON.parse(window.__keepSel); d.roster = k.roster; d.lineup = k.lineup; __MG.mgSave(d); __MG.renderHub(); });
info('selection: ' + JSON.stringify({ r, lay, m: [m1, m2, m3, m4, m5], tac, shown, sqSum }));
// (v265: the bench and the men not taken each best first, whatever's dropped where -- a man goes to his place by his rating)
const part = (L, i) => i < 5 ? L.bench.slice(0, 5) : L.bench.slice(5), same = (a, b) => a.slice().sort().join() === b.slice().sort().join();
const sw = (A, B, x, y) => A.atk[A.atk.indexOf(x)] === x && B.atk[A.atk.indexOf(x)] === y && B.def[A.def.indexOf(x)] === y && part(B, A.bench.indexOf(y)).includes(x);
ok(r.n === 22 && r.max === 22 && /^\$[\d,]+\/WK$/.test(sqSum) && r.benchGK,   // (v171: the count over the list -- "most 22, fewest 13" a tap on it; v317 twenty-two, twenty-one before)
  'a squad is twenty-two at most (v317), the wage bill by the Squad\'s title (v366: ' + sqSum + '); picked afresh, the next keeper on the bench (v265: in his place by his rating, ' + r.firstSub + ' first)');
ok(String(lay.cols) === 'xi 9,bench 9 10 11 12 13,rest 14 15 16 17 18 19 20 21' && lay.top === 'GK',
  'the Team sheet (v311: GAMEPLAN\'s): the nine on the pitch (v312; a row each v311), the keeper k 0; under it SQUAD (v313): BENCH, the five, then NOT TAKEN, the eight, in one strip');
ok(m1 === '2 swap' && sw(S0, S1, S0.atk[1], S0.bench[7]),
  'one not taken dragged onto a man on the pitch: they change places, his spot with the ball and without it his');
ok(m2 === '9 swap' && same(S2.bench.slice(0, 5), S1.bench.slice(0, 5)) && S2.bench.slice(5).join() === S1.bench.slice(5).join(),
  'the bench\'s fourth dragged onto its first: the same five (v323: the two change places, sorted once you leave; v265-v322 best first at once; v262-v264 the two changed places)');
ok(m3 === '10 swap' && S3.bench.slice(0, 5).includes(S2.bench[5]) && S3.bench.slice(5).includes(S2.bench[1]) && S3.bench.length === S2.bench.length,
  'the first not taken carried along SQUAD\'s strip (v313; v311-v312 held over BENCH till it opened) onto the bench\'s second: they change places, he on the bench and the other not taken');
ok(m4 === '11 swap' && sw(S3, S4, S3.atk[3], S3.bench[2]), 'one on the pitch dragged onto the bench: they change places');
ok(m5 === '21 swap' && S5.bench.slice(5).includes(S4.bench[0]) && S5.bench.slice(0, 5).includes(S4.bench[S4.bench.length - 1]) && shown === 22 && sorted,
  'the bench\'s first carried along the strip onto the last man not taken (it rolling on to him): they change places -- and, off the team sheet, the bench and the men not taken each best first (v265; v323 once you\'ve left it)');
ok(tac.pitch === 9 && tac.match === 14, 'the team sheet\'s pitch shows the nine; a match takes the fourteen');

// --- THE PHYSIO: in a career match your side tires more slowly and gets more back at half-time; a little in a simulated
// game too -------------------------------------------------------------------------------------------------------------
r = await page.evaluate(() => { const M = __MG, d = M.d, me = { team: 'G' }, them = { team: 'R' }, out = {};
  M.fix = null; out.none = [M.physioBack(me), M.physioWear(me)];
  M.fix = { physio: 1 }; out.l1 = [M.physioBack(me), M.physioWear(me), M.physioBack(them), M.physioWear(them)];
  M.fix = { physio: 4 }; out.l4 = [M.physioBack(me), +M.physioWear(me).toFixed(2)]; M.fix = null;
  const L = d.lv.physio; d.lv.physio = 0; const s0 = M.mgSimStr(d, d.clubId) - M.mgStrength(d, d.clubId); d.lv.physio = 4; out.sim = [s0, +(M.mgSimStr(d, d.clubId) - M.mgStrength(d, d.clubId)).toFixed(2)]; d.lv.physio = L;
  return out; });
ok(String(r.none) === '0.5,1' && String(r.l1) === '0.6,0.92,0.5,1' && String(r.l4) === '0.85,0.68' && String(r.sim) === '0,0',
  'the physio: half the legs back at half-time without one (v121; a quarter before), 60% at level 1 up to 85% at 4; tiring 8% slower a level (yours, not theirs); nothing hidden in a simulated game (v155: it was +1.6 at level 4, yours alone)');

// --- DECORATIONS: bought from DECORATE and put down where you like (somewhere free), moved, put away, put out again ------
// (v263: DECORATE a button on the campus, beside PAPERS -- v244-v262 the Clubhouse's last tab; its MOVE THEM on its screen)
const decorOpen = async () => { await page.click('#careerHub .cpDecor'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80); };
await decorOpen();
const decoTabs = await page.$$eval('#bldgPanel .bpTab', ns => ns.map(n => n.textContent));
const b0 = (await save()).budget;
await page.click('#bpBody [data-mg="dbuy"][data-id="oak"]'); await page.waitForTimeout(150); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
const left = await page.evaluate(() => ({ on: __MG.PLACE.on, cls: document.getElementById('careerHub').classList.contains('placing'), panel: document.getElementById('bldgPanel').classList.contains('show'), n: (__MG.d.deco || []).length, budget: __MG.d.budget }));
ok(!left.on && !left.cls && left.panel && left.n === 0 && left.budget === b0, 'Escape while one is being put down: left, nothing paid, back in the shop');
await page.click('#bpBody [data-mg="dbuy"][data-id="oak"]'); await page.waitForTimeout(150);
const placing = await page.evaluate(() => ({ on: __MG.PLACE.on, k: __MG.PLACE.k, ok: __MG.PLACE.ok, bar: document.getElementById('cpPlace').textContent, cls: document.getElementById('careerHub').classList.contains('placing'), panel: document.getElementById('bldgPanel').classList.contains('show') }));
// drag it onto the clubhouse (red: it can't go there), then to the lawn by the stadium (green)
const toScreen = (x, y) => page.evaluate(([x, y]) => { const v = document.getElementById('cpView').getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(document.getElementById('cpWorld')).transform); return [v.left + m.e + x * m.a, v.top + m.f + y * m.a]; }, [x, y]);
const g0 = await page.evaluate(() => [__MG.PLACE.x, __MG.PLACE.y]), from = await toScreen(g0[0] + 30, g0[1] + 50), club = await page.evaluate(() => __MG.cpPieces(__MG.d).find(p => p.id === 'club'));
const onClub = await toScreen(club.x + club.box[2] / 2, club.y + club.box[3] - 20), lawn = await toScreen(560, 160);
await page.mouse.move(from[0], from[1]); await page.mouse.down(); await page.mouse.move(onClub[0], onClub[1], { steps: 6 }); await page.waitForTimeout(60);
const red = await page.evaluate(() => __MG.PLACE.ok); await page.mouse.move(lawn[0], lawn[1], { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80);
const green = await page.evaluate(() => ({ ok: __MG.PLACE.ok, x: __MG.PLACE.x, y: __MG.PLACE.y, btn: !document.querySelector('#cpPlace [data-cp="ok"]').disabled }));
await page.click('#cpPlace [data-cp="ok"]'); await page.waitForTimeout(100);
d = await save();
ok(decoTabs.join() === 'Trees,Garden,Plaza' && placing.on && placing.k === 'oak' && placing.cls && !placing.panel && /PUT IT HERE/.test(placing.bar),
  'DECORATE: Trees, Garden, Plaza; an oak bought -- the shop shut, the oak over the campus to put down: ' + placing.bar.replace(/\s+/g, ' '));
ok(red === false && green.ok && green.btn && d.deco.length === 1 && d.deco[0].k === 'oak' && d.deco[0].x === green.x && d.budget === b0 - 20000,
  'dragged onto the clubhouse it can\'t go (red); onto the lawn it can (green): put down there, $20,000 paid');
await decorOpen(); await page.click('#bpFoot [data-hub="move"]'); await page.waitForTimeout(60);
const oak = await toScreen(d.deco[0].x + 30, d.deco[0].y + 40); await page.mouse.click(oak[0], oak[1]); await page.waitForTimeout(80);
const picked = await page.evaluate(() => ({ k: __MG.PLACE.k, idx: __MG.PLACE.idx, bar: document.getElementById('cpPlace').textContent }));
await page.click('#cpPlace [data-cp="store"]'); await page.waitForTimeout(60); await page.click('#cpPlace [data-cp="done"]'); await page.waitForTimeout(60);
d = await save(); const stored = [d.deco.length, d.store.oak];
await decorOpen(); await page.click('#bpBody [data-mg="dout"][data-id="oak"]'); await page.waitForTimeout(120);
await page.click('#cpPlace [data-cp="ok"]'); await page.waitForTimeout(80);
d = await save();
ok(picked.k === 'oak' && /PUT AWAY/.test(picked.bar) && String(stored) === '0,1' && d.deco.length === 1 && !d.store.oak && d.budget === b0 - 20000,
  'MOVE: tapped, the oak is picked up; PUT AWAY puts it in store; PUT ONE OUT puts it down again (nothing more to pay)');
r = await page.evaluate(() => { const M = __MG, d = M.d, P = M.cpPieces(d), club = P.find(p => p.id === 'club'), sp = M.CAMPUS_META.deco.oak.s;
  const onIt = M.decoFree(d, 'oak', club.fp[0] + 10, club.fp[1] + club.fp[3] - sp[3] - 2), inStad = M.decoFree(d, 'oak', 300, 20), offEdge = M.decoFree(d, 'oak', 750, 300);
  d.deco.push({ k: 'pine', x: club.fp[0] + 20, y: club.fp[1] + 10 - M.CAMPUS_META.deco.pine.s[3] + 20 }); const n = M.decoMakeRoom(d);
  M.mgSave(d); M.renderHub(); return { onIt, inStad, offEdge, n, store: d.store.pine || 0 }; });
ok(!r.onIt && !r.inStad && !r.offEdge && r.n === 1 && r.store === 1, 'nothing goes down on a building, in the stadium or off the edge; one in a new building\'s way goes into store');

// (v351: the hub as v346 had it, the club town undone: a save from v347 to v350 has its decorations on the town's grid,
// {k, gx, gy}; on load they go into store, with a line in the news, and the ones put down by the pixel stay where they are)
r = await page.evaluate(() => { const M = __MG, d = M.d; d.store = { pine: 1 }; d.deco = [{ k: 'oak', gx: 4, gy: 9 }, { k: 'oak', gx: 6, gy: 9 }, { k: 'bench', x: 40, y: 300 }];
  delete d.m351; const keep = d.news; d.news = []; M.mgMigrate(d); const news = d.news.map(x => x.t);
  M.mgMigrate(d); const again = d.news.length; d.news = news.map(t => ({ t })).concat(keep || []).slice(0, 90);
  return { deco: JSON.stringify(d.deco), store: JSON.stringify(d.store), m351: d.m351, news, again }; });
ok(r.deco === '[{"k":"bench","x":40,"y":300}]' && r.store === '{"pine":1,"oak":2}' && r.m351 === true && r.news.length === 1 && /back as they were: your 2 decorations are in store/.test(r.news[0]) && r.again === 1,
  'v351: the town\'s grid decorations go into store (oak 2, the pine already there kept) with one line in the news; the pixel ones stay; a second load does nothing (' + r.deco + ' ' + r.store + ' ' + JSON.stringify(r.news) + ')');

// --- THE CAMPUS: the hub draws the club as it is -- its stadium at its level with its name, the clubhouse at its level
// with your crest and letters, each building or its plot, the decorations -- and draws it again as it's built up; a
// building tapped on the campus lights its button, the camera goes in on it with its name over it, it opens, and back
// out the camera comes back out --------------------------------------------------------------------------------------
await page.emulateMedia({ reducedMotion: 'no-preference' });
await create('Campus Town');
await page.evaluate(() => __MG.renderHub()); await page.waitForTimeout(100);
r = await page.evaluate(() => { const M = __MG, d = M.d, CM = M.CAMPUS_META, cv = document.getElementById('cpCanvas'), me = d.world.clubs[d.clubId];
  const hash = (c, b) => { const p = c.getContext('2d').getImageData(b[0], b[1], b[2], b[3]).data; let s = 0; for(let i = 0; i < p.length; i++) s = (s * 31 + p[i]) >>> 0; return s; };
  const full = [0, 0, CM.w, CM.h], draw = o => { const c = document.createElement('canvas'); c.width = CM.w; c.height = CM.h; M.CAMPUS.draw(c, o); return c; };
  const mine = () => ({ stad: M.stadOf(d).lvl, name: M.groundOfYours(d).name, crest: M.crestFor(me), code: me.code, pieces: M.cpPieces(d), deco: d.deco }), but = o => Object.assign(mine(), o);
  const S = CM.stad[1].sign, nameAt = [S.cx - 40, S.y + CM.oys, 80, 9], band = [0, 0, CM.w, CM.foot];
  const C1 = CM.club[1], crestAt = [C1.x + C1.c[0], C1.y + C1.c[1], 8, 9];
  const out = { lvl: M.stadOf(d).lvl, name: M.groundOfYours(d).name, asClub: hash(cv, full) === hash(draw(mine()), full),
    named: hash(draw(mine()), nameAt) !== hash(draw(but({ name: 'Kestrel Arena' })), nameAt), crested: hash(draw(mine()), crestAt) !== hash(draw(but({ crest: null })), crestAt),
    levels: new Set([1, 2, 3, 4, 5].map(l => hash(draw(but({ stad: l })), band))).size, pieces: M.cpPieces(d).map(p => p.id + (p.plot ? '(plot)' : '')).join() };
  d.budget = 1e7; d.top = 4; const before = hash(cv, full);
  M.bldUp(d, 'club'); M.renderHub(); out.club2 = hash(cv, full) !== before && hash(cv, full) === hash(draw(mine()), full);
  const C2 = CM.club[2], codeAt = [C2.x + C2.code[0] - 8, C2.y + C2.code[1], 16, 5]; out.coded = hash(draw(mine()), codeAt) !== hash(draw(but({ code: null })), codeAt);
  out.pieces2 = M.cpPieces(d).map(p => p.id + (p.plot ? '(plot)' : '')).join();
  M.bldUp(d, 'club'); M.bldUp(d, 'club'); out.clubs = new Set([1, 2, 3, 4].map(l => { d.lv.club = l; return hash(draw(mine()), full); })).size;
  for(const id of ['physio', 'scouting', 'academy']) M.bldUp(d, id); out.pieces4 = M.cpPieces(d).map(p => p.id + (p.plot ? '(plot)' : '')).join();
  d.deco = [{ k: 'lamp', x: 40, y: 330 }]; const withLamp = hash(draw(mine()), full); d.deco = []; out.decoDrawn = withLamp !== hash(draw(mine()), full);
  const s0 = hash(cv, band); for(const p of M.stadNeeds(M.stadOf(d))) M.partBuy(d, p.id); out.up = M.bldUp(d, 'stadium'); M.renderHub(); out.rebuilt = hash(cv, band) !== s0 && hash(cv, full) === hash(draw(mine()), full);
  M.mgSave(d); return out; });
info('the campus: ' + JSON.stringify(r));
ok(r.asClub && r.named && r.crested && r.levels === 5, 'the campus is the club\'s: its stadium at level ' + r.lvl + ' with ' + r.name + ' on its gate, its crest on the shed; each level of the stadium its own');
ok(r.pieces === 'club,train' && r.pieces2 === 'club,train,physio(plot),scouting(plot)' && r.pieces4 === 'club,train,physio,scouting,academy',
  'what stands on it: the shed and the training pitch; the physio\'s and the scouts\' plots with the cabin; every building once it\'s up');
ok(r.club2 && r.coded && r.clubs === 4 && r.decoDrawn, 'the cabin drawn as soon as you move in, your letters on its board; four clubhouses, each its own; a decoration where it was put');
ok(r.up === null && r.rebuilt, 'the stadium built up a level, drawn again at once');
{ const tf = () => page.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.getElementById('cpWorld')).transform); return [m.a, m.e, m.f]; });
  const at = await page.evaluate(() => { const b = document.querySelector('#cpHots [data-bldg="stadium"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  const m0 = await tf(); await page.mouse.click(at[0], at[1]); await page.waitForTimeout(90);
  const mid = await page.evaluate(() => ({ sel: [...document.querySelectorAll('#chCampus .bldg.sel')].map(e => e.dataset.bldg).join(), tag: document.getElementById('cpTag').classList.contains('on') ? document.getElementById('cpTag').textContent : '' }));
  let m1 = await tf(); for(let i = 0; i < 30 && m1[0] <= m0[0]; i++){ await page.waitForTimeout(50); m1 = await tf(); }   // (under load the zoom can take a frame or two to start)
  await page.waitForSelector('#bldgPanel.show', { timeout: 2000 }); const title = await page.textContent('#bpTitle'), back = await page.textContent('#bldgPanel .bpTopBack');
  await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(450); const m2 = await tf(), lit = await page.$$eval('#chCampus .bldg.sel', ns => ns.length);
  ok(m1[0] > m0[0] && mid.sel === 'stadium' && /STADIUM/.test(mid.tag) && title === r.name.toUpperCase() && /CAMPUS/.test(back),
    'the ground tapped on the campus: STADIUM lit, the camera in on it (x' + m1[0].toFixed(2) + ' from x' + m0[0].toFixed(2) + '), then ' + title + ', back to the ' + back.replace(/[^A-Z ]/g, '').trim());
  ok(m2.join() === m0.join() && !lit, 'back out: the camera where it was, nothing lit');
  const t0 = await tf(); await page.click('#chCampus [data-bldg="market"]'); await page.waitForTimeout(40);
  const phone = { open: await page.isVisible('#bldgPanel.show'), title: await page.textContent('#bpTitle'), still: (await tf()).join() === t0.join() };
  await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(100);
  ok(phone.open && phone.title === 'TRANSFERS' && phone.still, 'TRANSFERS: on your phone, open at once, the camera not moving'); }

// --- THE DAY'S END: a week moving on (NEXT WEEK, FORWARD TO MATCHDAY) sets the sun behind your stadium (the moon up and
// down, the sun up again) over the campus, the menu waiting; it ends by itself, a tap ends it sooner, and it doesn't play
// for a player who asks for less motion (in pre-season here: each press a week) -------------------------------------------
const pre = () => page.evaluate(() => { const d = __MG.d; d.phase = 'summer'; d.day = 1; d.wday = 'mon'; __MG.mgSave(d); __MG.renderHub(); });
await pre(); await page.waitForTimeout(80); const w0 = await page.evaluate(() => __MG.d.weeks);
await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(500);
const scene = await page.evaluate(w0 => { const el = document.getElementById('cpDay'), cv = document.getElementById('cpDayCv'), g = cv.getContext('2d'), px = g.getImageData(0, 0, cv.width, cv.height).data, cols = new Set();
  for(let i = 0; i < px.length; i += 4 * 97) cols.add(px[i] + ',' + px[i + 1] + ',' + px[i + 2]);
  return { on: el.classList.contains('on'), cols: cols.size, waits: getComputedStyle(document.querySelector('#careerHub .cpNav')).pointerEvents === 'none', wk: __MG.d.weeks - w0 }; }, w0);
await page.waitForTimeout(3300);
const after = await page.evaluate(() => ({ on: document.getElementById('cpDay').classList.contains('on'), label: document.getElementById('cpDayT').textContent, menu: getComputedStyle(document.querySelector('#careerHub .cpNav')).pointerEvents }));
await pre(); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(300); await page.click('#cpDay'); await page.waitForTimeout(350);
const tapped = await page.evaluate(w0 => ({ on: document.getElementById('cpDay').classList.contains('on'), wk: __MG.d.weeks - w0 }), w0);
await pre(); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(200);
await page.evaluate(() => document.querySelector('#chBottom [data-mg="forward"]').click()); await page.waitForTimeout(60);   // (a key on it, the tap blocked)
const twice = await page.evaluate(w0 => __MG.d.weeks - w0, w0); await page.keyboard.press('Escape'); await page.waitForTimeout(350);
const escd = await page.evaluate(w0 => ({ on: document.getElementById('cpDay').classList.contains('on'), wk: __MG.d.weeks - w0, hub: document.getElementById('careerHub').classList.contains('show') }), w0);
await pre(); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(150);
const still = await page.evaluate(w0 => ({ on: document.getElementById('cpDay').classList.contains('on'), wk: __MG.d.weeks - w0 }), w0);
info('the day\'s end: ' + JSON.stringify({ scene, after, tapped, twice, escd, still }));
ok(scene.on && scene.cols > 20 && scene.waits && scene.wk === 1 && !after.on && after.label === 'PRE-SEASON · WEEK 2 OF 3 · MONDAY' && after.menu !== 'none',
  'NEXT WEEK: the week turns, the sun goes down behind your stadium and comes up again (' + scene.cols + ' colours in it), the menu waiting; then ' + after.label + ', and it\'s gone');
ok(!tapped.on && tapped.wk === 2 && twice === 3 && !escd.on && escd.wk === 3 && escd.hub && !still.on && still.wk === 4,
  'a tap ends it at once; NEXT WEEK again while it plays does nothing, Escape ends it (still on the campus); with less motion asked for, it doesn\'t play (the week still turns)');

// --- FREE AGENTS: mostly old hands gone past their best, asking their wage; a younger man asks over the odds -- two and
// a half times his wage at 21, sliding to his wage at 29 -- and up to twelve weeks of that to sign; none young with a
// future (a club has him the day he's free); a season without a club nobody grows, and the old lose a point more. v178:
// nobody wanted them -- eight under their leagues' mid-table, Division 2's or Division 1's -- and a man who'd walk into
// most sides in your league wants FREE_OVER weeks of his wage to sign for every point over its mid-table less three;
// and nobody bids for a man you've signed on a free. v358: FREE_WAGE, the wage twice that (the fee weeks of the old one),
// and a man signed on a free can't be sold (mgNoSale) -------------------------------------------------------------------
await create('Free Town');
const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
r = await page.evaluate(() => { const M = __MG, d = M.d, F = d.world.free, out = { n: F.length, old: F.filter(p => p.age >= 29).length };
  out.room = Math.max(0, ...F.filter(p => p.age <= 24).map(p => p.pot - p.ovr));
  const man = (age, ovr) => ({ ovr: ovr || 54, age, role: 'MID' }), ask = (age, ovr) => Object.assign(M.mgFreeAsk(d, man(age, ovr)), { fair: M.mgDemand(d, man(age, ovr), false) });
  Object.assign(out, { a21: ask(21), a25: ask(25), a29: ask(29), a33: ask(33), o60: ask(29, 60), o64: ask(29, 64), o72: ask(29, 72), y60: ask(25, 60), tier: d.tier, fo: M.FREE_OVER, foMax: M.FREE_OVER_MAX, fw: M.FREE_WAGE });   // (v229: two up with the ratings)
  // (the generator: 3000 men as summers bring them, against Division 2's mid-table)
  const G = []; for(let i = 0; i < 3000; i++) G.push(M.mgNewFreeAgent(d).ovr); G.sort((a, b) => a - b);
  out.gen = { med: G[1500], q95: G[2850], atLv: G.filter(v => v >= M.MG_LEVEL[1]).length / G.length, at62: G.filter(v => v >= 62).length / G.length };
  const mk = (age, ovr) => { const p = M.mgNewFreeAgent(d); p.role = 'MID'; p.age = age; delete p.at; p.pot = ovr; p.ovr = ovr; M.mgSetOvr(p, ovr); return p; };
  const young = mk(22, 55), vet = mk(31, 60), twin = JSON.parse(JSON.stringify(vet));   // (the vet's twin at a club: training and games)
  for(let w = 1; w <= 10; w++){ d.weeks = 3 * w; M.devTick(d, young, { T: 0.35, M: 0.15 }); M.devTick(d, vet, { T: 0.35, M: 0.15 }); M.devTick(d, twin, { T: 0.75, gw: 3 }); twin.mw = 3; }
  M.mgIdleYear(young); M.mgIdleYear(vet); out.young = [young.age, young.ovr, young.idle]; out.vet = [vet.age, vet.ovr, vet.idle, twin.ovr];
  const c = Object.values(d.world.clubs).find(k => k.id !== d.clubId && k.tier === 2), star = c.players[0];   // (a 21-year-old with a future, let go)
  Object.assign(star, { age: 21, ovr: 58, pot: 72 }); c.players.splice(0, 1); M.mgToFree(d, star, c);
  out.star = { free: d.world.free.includes(star), club: (Object.values(d.world.clubs).find(k => k.players.includes(star)) || {}).name || null };
  return out; });
info('free agents: ' + JSON.stringify(r));
ok(r.old >= r.n / 2 && r.room <= 4, 'the free agents: ' + r.old + ' of ' + r.n + ' are 29 or over, and none at 24 or under has more than 4 to grow into');
ok(r.gen.med <= 48 && r.gen.q95 <= 58 && r.gen.atLv < 0.07 && r.gen.at62 < 0.01,
  'nobody wanted them: of 3000 free agents the middle man is rated ' + r.gen.med + ', one in twenty ' + r.gen.q95 + ' or more, ' + (r.gen.atLv * 100).toFixed(1) + '% at Division 2\'s mid-table (57) or over and ' + (r.gen.at62 * 100).toFixed(1) + '% at 62 (v177: 52, 67, a third and one in seven -- v229: every rating two up)');
const wks = a => a.fee / (a.wage / r.fw), x2 = (a, k) => Math.abs(a.wage / a.fair - k * r.fw) < 0.06;   // (v358: the fee in weeks of the wage before FREE_WAGE)
ok(r.tier === 1 && Math.abs(wks(r.o60) - 6 * r.fo) < 0.6 && Math.abs(wks(r.o64) - 10 * r.fo) < 0.6 && Math.abs(wks(r.o72) - r.foMax) < 0.6 && 18 * r.fo > r.foMax && r.fw === 2 && x2(r.o60, 1) && Math.abs(wks(r.y60) - (6 + 6 * r.fo)) < 0.8,
  'one who\'d walk into most sides in Division 2 wants a fee to sign at any age, two weeks\' wage for every point over 54: a 60 of 29 ' + money(r.o60.fee) + ' (' + wks(r.o60).toFixed(1) + ' weeks of his old wage; now ' + money(r.o60.wage) + ', twice his ' + money(r.o60.fair) + '), a 64 ' + wks(r.o64).toFixed(1) + ' weeks, a 72 thirty at most (' + wks(r.o72).toFixed(1) + '); at 25 on top of the young man\'s six (' + wks(r.y60).toFixed(1) + ')');
ok(x2(r.a21, 2.5) && Math.abs(wks(r.a21) - 12) < 0.7 && x2(r.a25, 1.75) && Math.abs(wks(r.a25) - 6) < 0.4   // (v149: the fee rounded to $10,000 at that size)
   && x2(r.a29, 1) && !r.a29.fee && x2(r.a33, 1) && !r.a33.fee,
  'what they ask (a 54 in Division 2; v358, twice what they did): at 21 ' + money(r.a21.wage) + '/wk and ' + money(r.a21.fee) + ' to sign (his wage ' + money(r.a21.fair) + '); at 25 ' + money(r.a25.wage) + ' and ' + money(r.a25.fee) + '; at 29 and 33 twice his wage (' + money(r.a29.wage) + ') and nothing to sign');
ok(r.young[0] === 23 && r.young[1] <= 55 && r.young[2] === 1 && r.vet[0] === 32 && r.vet[1] < r.vet[3] && r.vet[1] < 60 && r.vet[2] === 1,
  'a season without a club (little training, no games): the young man doesn\'t grow (55 to ' + r.young[1] + '), the old one loses more than he would at a club (60 to ' + r.vet[1] + '; at a club ' + r.vet[3] + ')');
ok(!r.star.free && r.star.club, 'a 21-year-old with a future let go: ' + r.star.club + ' have him the same day');
// signing a young one: his card says what he wants a week and to sign; SIGN HIM pays the fee
await page.evaluate(() => { const M = __MG, d = M.d; d.budget = 250000; M.mgMarketOpen(d); M.mgSave(d); });
await page.click('#chCampus [data-bldg="market"]'); await page.waitForSelector('#bldgPanel.show'); await page.click('#bldgPanel .bpTab:text-is("Buy")'); await page.waitForTimeout(80);
if(!(await page.$('#bpBody .laChip.on[data-k="laFree"]'))){ await page.click('#bpBody .laChip[data-k="laFree"]'); await page.waitForTimeout(80); }   // (v353: BUY's FREE AGENTS chip; their own tab before)
const fa = await page.evaluate(() => { const M = __MG, d = M.d;
  const p = d.world.free.find(q => q.age >= 21 && q.age <= 26) || Object.assign(d.world.free[0], { age: 23 });
  Object.assign(p, { ovr: 58, pot: 59 }); M.MGUI.sel = p.id;   // (v229: 58, 56 before -- every rating two up)
  M.mgRerender(); const a = M.mgFreeAsk(d, p); return { id: p.id, age: p.age, wage: a.wage, fee: a.fee, budget: d.budget }; });
await page.waitForTimeout(80);
if(await page.$('#bpBody [data-mside="deal"]')){ await page.click('#bpBody [data-mside="deal"]'); await page.waitForTimeout(60); }   // (his card turned over: his deal)
const faCard = await page.innerText('#bpBody .mgCard');
await page.click('#bpBody [data-mg="signfree"]'); await page.waitForTimeout(80);
d = await save(); const him = d.roster.find(p => p.id === fa.id);
ok(/TO SIGN/.test(faCard) && fa.fee > 0 && him && him.wage === fa.wage && d.budget === fa.budget - fa.fee,
  'a ' + fa.age + '-year-old signed: ' + money(fa.fee) + ' to sign him (the budget ' + money(fa.budget) + ' to ' + money(d.budget) + '), ' + money(fa.wage) + '/wk');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(60);
// (v178) NOBODY BIDS FOR HIM -- v358: AND HE CAN'T BE SOLD: in pre-season, made a star (three over Division 2's mid-table:
// a club would watch him, and bid one week in eight), 300 weeks' worth of bids for your men and none for him, nor watching;
// on the list somehow, none; come on four points, none; on a new deal with you, none and still not for sale. Deadline day:
// him the best of your squad and none of the late bids for him (200 deadline days); not signed on a free, some. An offer
// for him is refused: he can't be sold
const nb = await page.evaluate(id => { const M = __MG, d = M.d, p = d.roster.find(q => q.id === id), lv = M.MG_LEVEL[d.tier], out = { fa: p.fa, fs: p.fs, ovr0: p.ovr };
  d.phase = 'summer'; d.listed = d.listed || {}; delete p.wantsOut;
  const set = v => { p.ovr = v; M.mgSetOvr(p, v); p.ovr = v; };
  const bids = () => { let n = 0; for(let i = 0; i < 300; i++){ d.offers = []; M.mgAiBids(d, 1); if(d.offers.some(o => o.pid === p.id)) n++; } return n; };
  const watched = () => d.news.filter(x => x.t.endsWith(' have been watching ' + p.name + '.')).length;
  set(lv + 3); out.no = M.mgNoSale(p) === M.FS_MSG; out.watch = -watched(); out.star = bids(); out.watch += watched();
  d.listed[p.id] = 20000; out.listed = bids(); delete d.listed[p.id];
  set(p.fa + 4); out.grown = bids(); set(lv + 3);
  const late = () => { let n = 0; for(let i = 0; i < 200; i++){ d.offers = []; M.ddDay(d); if(d.offers.some(o => o.dd && o.pid === p.id)) n++; } return n; };
  const top = Math.max(...d.roster.map(q => q.ovr)) + 1; set(top); out.dd = late(); out.ddFree = (delete p.fs, late()); p.fs = 1; set(lv + 3);
  const c = Object.values(d.world.clubs).find(k => k.id !== d.clubId && k.budget > 1e6 && k.players.length < M.MG_MAX), n0 = d.roster.length;
  d.offers = [{ id: 9999, pid: p.id, club: c.id, fee: 1000000, wk: d.wkN || 0 }]; out.accept = M.mgAcceptOffer(d, 9999); out.acceptNo = out.accept === M.FS_MSG; out.stays = d.roster.length === n0 && d.roster.includes(p);
  out.renew = M.mgRenew(d, d.roster.indexOf(p), 2); out.fsAfter = p.fs ?? null; out.renewed = bids();
  d.offers = []; set(out.ovr0); d.phase = 'league'; M.mgSave(d); return out; }, fa.id);
info('signed on a free, the bids: ' + JSON.stringify(nb));
ok(nb.fa === 58 && nb.fs === 1 && nb.no && nb.star === 0 && nb.watch === 0 && nb.listed === 0 && nb.grown === 0 && nb.renew === null && nb.fsAfter === 1 && nb.renewed === 0,
  'a man you signed on a free can\'t be sold (he was ' + nb.fa + '): a star now, 300 weeks of bids and none for him, nor watching him; on the list, ' + nb.listed + '; come on four points, ' + nb.grown + '; on a new deal, ' + nb.renewed + ' (v178 to v357: listed, on four points or a new deal, the bids came)');
ok(nb.dd === 0 && nb.ddFree > 10, 'deadline day: the best of your squad, signed on a free, draws none of the late bids (200 deadline days; ' + nb.ddFree + ' once he isn\'t)');
ok(nb.acceptNo && nb.stays, 'an offer for him: "' + nb.accept + '" -- he stays');
// a career from before v178: the men you'd signed on a free are found in the transfers' log (his last arrival, and what
// he was then); one you bought isn't marked. v358, once: those men can't be sold -- off the list, their bids gone, and
// no longer asking out; one you bought, as he was
const mig = await page.evaluate(() => { const M = __MG, d = M.d, [a, b] = d.roster.filter(q => !q.loan && !q.hometown && q.fa == null && !q.fs).slice(0, 2);
  d.tx.unshift({ s: d.season, dir: 'in', name: b.name, ovr: b.ovr, club: 'Somewhere FC', fee: 1000 }, { s: d.season, dir: 'in', name: a.name, ovr: a.ovr - 1, club: 'free agent', fee: 0 });
  d.listed = d.listed || {}; d.listed[a.id] = 50000; d.listed[b.id] = 50000; a.wantsOut = true; const c = Object.values(d.world.clubs).find(k => k.id !== d.clubId);
  d.offers = [{ id: 9001, pid: a.id, club: c.id, fee: 90000, wk: 0 }, { id: 9002, pid: b.id, club: c.id, fee: 90000, wk: 0 }];
  delete d.fa178; delete d.fs358; M.mgMigrate(d);
  const out = { a: a.fa ?? null, aOvr: a.ovr, b: b.fa ?? null, flag: d.fa178 === true, fs: [a.fs ?? null, b.fs ?? null], listed: [!!d.listed[a.id], !!d.listed[b.id]],
    offers: d.offers.map(o => o.id).join(), out: !!a.wantsOut, flag2: d.fs358 === true };
  delete a.fa; delete a.fs; delete d.listed[b.id]; d.offers = []; d.tx.splice(0, 2); M.mgSave(d); return out; });
ok(mig.a === mig.aOvr - 1 && mig.b === null && mig.flag, 'a career from before v178: a man whose last arrival was as a free agent is marked signed on a free (as he was then, ' + mig.a + '); one you bought, not');
ok(mig.flag2 && mig.fs.join() === '1,' && mig.listed.join() === 'false,true' && mig.offers === '9002' && !mig.out,
  'a career from before v358: the man signed on a free can\'t be sold (off the list, his bid gone, no longer asking out); the man you bought still listed, his bid there');

// --- THE FIRST SEASON'S TWO ARRIVALS: after the 2nd game a hometown veteran of the top flight (rated in the 70s, 33 to 35)
// joins on under a third of his wage; after the 5th a 16-year-old wonderkid (in the 60s, a ceiling of 85 to 90) asks to
// join, and you pick where he plays and how ---------------------------------------------------------------------------
await create('Story Town');
const games = n => page.evaluate(n => { const M = __MG, d = M.d; d.phase = 'league'; d.day = 0; for(let i = 0; i < n; i++) M.mgPlayGame(d); d.press = null; M.mgSave(d); M.renderHub(); return d.md; }, n);   // (v148: the press conference sent the assistant, as a player would -- the story waits for it: one at a time)
const story = () => page.evaluate(() => ({ on: document.getElementById('storyModal').classList.contains('on'), text: document.querySelector('#storyModal .stCard').innerText.replace(/\s+/g, ' ') }));
const ring = await story();
// (v249) THE STORY CARD AS ITS TEMPLATE: a box eight columns wide and 224 high, the face 96 square in a well 16 in from its
// corner, the title at 16 beside it, the one button four columns wide 16 in from the foot and the right
const stl = await page.evaluate(() => { const c = document.querySelector('#storyModal .stCard'), f = c.querySelector('.stFace'), b = c.querySelector('.stGo'), t = c.querySelector('.stTitle'), R = e => e.getBoundingClientRect(), cr = R(c), fr = R(f), br = R(b);
  const pr=document.createElement('i'); pr.style.cssText='position:fixed;left:0;top:0;height:1px;width:var(--tplC)'; document.body.appendChild(pr); const col=pr.getBoundingClientRect().width; pr.remove();
  return { w: Math.round(cr.width), col, h: Math.round(cr.height), face: [Math.round(fr.left - cr.left), Math.round(fr.top - cr.top), Math.round(fr.width), Math.round(fr.height)].join(), btn: [Math.round(cr.right - br.right), Math.round(cr.bottom - br.bottom), Math.round(br.width), Math.round(br.height)], tFont: getComputedStyle(t).fontSize, tLeft: Math.round(R(t).left - cr.left), ic: !!b.querySelector('.hic svg') }; });
info('the story card: ' + JSON.stringify(stl));
ok(Math.abs(stl.w - (stl.col * 8 + 56)) <= 2 && stl.h === 224 && stl.face === '16,16,96,96' && stl.btn[0] === 16 && stl.btn[1] === 16 && Math.abs(stl.btn[2] - (stl.col * 4 + 4)) <= 2 && stl.btn[3] === 36 && stl.tFont === '16px' && stl.tLeft === 128 && stl.ic,
  'v249: the story card as its template -- eight columns wide, the face in a well at its corner, the title 128 in at 16, ANSWER (and its phone) four columns wide at the foot on the right');
await page.click('#storyModal [data-st="answer"]'); await page.waitForTimeout(60); const call = await story();
await page.click('#storyModal [data-st="phone"]'); await page.waitForTimeout(60); const s1 = await story();
const mk = await page.evaluate(() => ({ market: __MG.d.lv.market, budget: __MG.d.budget, news: __MG.d.news.some(n => /transfers go through your phone/.test(n.t)) }));
ok(ring.on && /YOUR PHONE IS RINGING/.test(ring.text) && /THE CHAIRMAN/.test(call.text) && /Pre-season starts today/.test(call.text) && /TRANSFERS IS OPEN/.test(call.text) && !s1.on && mk.market === 1 && mk.news,
  'on the first day of pre-season your phone rings -- ANSWER: the chairman, transfers go through it now ("' + call.text.slice(12, 90) + '..."); TRANSFERS is open, nothing paid');
await games(1); const s1b = await story(); await games(1); const s2 = await story();
const vet = await page.evaluate(() => { const M = __MG, d = M.d, p = d.roster.find(x => x.id === d.story.vetId); return p && { age: p.age, ovr: p.ovr, role: p.role, wage: p.wage, fair: M.mgDemand(d, p, false), until: p.until, season: d.season, n: d.roster.length }; });
await page.click('#storyModal [data-st="ok"]'); await page.waitForTimeout(60); const s3 = await story();
ok(!s1b.on && s2.on && /HOMETOWN HERO/.test(s2.text) && vet && vet.ovr >= 72 && vet.ovr <= 81 && vet.age >= 33 && vet.age <= 35 && vet.role !== 'GK' && vet.wage < vet.fair / 3 && vet.until === vet.season + 1 && !s3.on,
  'then a veteran comes home: ' + (vet ? vet.age + ', rated ' + vet.ovr + ', ' + vet.role + ' (never a keeper), on ' + money(vet.wage) + '/wk (he\'d ask ' + money(vet.fair) + ')' : 'nobody') + ' -- "' + s2.text.slice(0, 90) + '..."');
await games(2); const s4 = await story(); await games(1); const s5 = await story();
await page.click('#storyModal [data-st="pos"][data-v="WNG"]'); await page.waitForTimeout(40); await page.click('#storyModal [data-st="sty"][data-v="invwinger"]'); await page.waitForTimeout(40);
const s6 = await story(); s6.text = await page.$eval('#storyModal [data-st="sty"][data-v="invwinger"]', e => e.dataset.tip || '');   // (v322: what the style does, a hold on it)
await page.click('#storyModal [data-st="sign"]'); await page.waitForTimeout(60); const s7 = await story();
const kid = await page.evaluate(() => { const d = __MG.d, p = d.roster.find(x => x.id === d.story.kidId); return p && { age: p.age, ovr: p.ovr, pot: p.pot, role: p.role, sub: p.subRole, style: p.style, story: d.story.kid }; });
ok(!s4.on && s5.on && /WONDERKID/.test(s5.text) && /Cuts inside from the flank/.test(s6.text) && !s7.on && kid && kid.age === 16 && kid.ovr >= 61 && kid.ovr <= 72 && kid.pot >= 87 && kid.pot <= 93
   && kid.role === 'ATT' && kid.sub === 'WNG' && kid.style === 'invwinger' && kid.story === 2,   // (v143: an inverted winger -- the inside forward's gone)
  'after the 5th, a wonderkid asks to join; WNG and INVERTED WINGER picked, he signs: ' + (kid ? kid.age + ', rated ' + kid.ovr + ', a ceiling of ' + kid.pot + ', ' + kid.sub + ' ' + kid.style : 'nobody'));

// --- FITNESS AND THE CUPS: a man's fitness carries from one game to the next -- a game costs him a quarter of it or so,
// a day's rest gives back a share of what he's short (more with a better physio) -- and a live match starts with it as his
// legs' ceiling. Division 2 plays only the league, a game a week, and your eight settle short of fresh (v291: fresh for
// every one before). Division 1 and up play the Coco
// Cup, the National Division and up the Fashion Cup too, the Premier Division's top four the Continental Champions Cup (with eleven from
// abroad): each round midweek, after the league matchday its calendar says ------------------------------------------
{ await create('Cup Town');
const season = () => page.evaluate(() => { const M = __MG, d = M.d, seq = [], kick = [], gk = []; let n = 0, hub = '', ledgerCup = false;
  while(d.phase !== 'review' && n++ < 500){ if(d.wday === 'mon'){ M.mgForward(d); continue; } const g = M.mgNextGame(d); if(!g){ M.mgPlayoffsOut(d); continue; }
    const xi = M.mgStarters(d).filter(p => !p.inj && !(p.injB > 0)), kp = xi.find(p => p.role === 'GK'); if(kp) gk.push([M.condOf(kp), g.kind]);   // (v313: the keeper on his own: he tires less)
    kick.push(xi.filter(p => p.role !== 'GK').map(p => [M.condOf(p), M.condCost(p)])); seq.push(g.kind === 'cup' ? g.key + g.r + '@' + (d.md - 1) : g.kind[0] + d.md);
    if(g.kind === 'cup' && !hub){ M.mgSave(d); M.renderHub(); hub = (document.querySelector('#chNextB .chNgS') || {}).textContent || ''; }   // (v244: the hub's NEXT GAME box)
    M.mgPlayGame(d, null, null); if(g.kind === 'cup' && d.ledger[0] && d.ledger[0].cup) ledgerCup = true; }   // (the books keep the last twelve: looked at as it's played)
  M.mgSave(d); M.renderHub(); const all = kick.flat().map(e => e[0]), mean = a => a.reduce((t, b) => t + b, 0) / a.length;
  return { seq, hub, avg: mean(all), low: Math.min(...all), early: mean(kick.slice(1, 6).flat().map(e => e[0])), late: mean(kick.slice(-6).flat().map(e => e[0])), wins: ['coco', 'fashion', 'cl'].map(k => d.cup[k].win ? 1 : 0).join(''),
    runs: (d.review && d.review.cups || []).map(x => x.join(' ')).join(', '), ledgerCup, gkLow: gk.length ? Math.min(...gk.map(e => e[0])) : null, gkAvg: gk.length ? mean(gk.map(e => e[0])) : null }; });
r = await page.evaluate(() => { const M = __MG, d = M.d, out = {}; d.story = { vet: 2, kid: 2, phone: 2 };
  const p = d.roster[d.lineup.atk[0]]; M.careerPerks(p); p.pk = []; delete p.wear; M.condTire(p, 1); out.after = +M.condOf(p).toFixed(3);   // (v234: without his perks -- Reliable would get his legs back quicker: see classic-perks; v359: rolled first, or a man whose stats moved rolls them again)
  out.wear = +(M.wearOf(p) / M.condCost(p)).toFixed(3);   // (v305: a game's wear, as a share of what it cost him)
  delete p.wear; d.lv.physio = 0; M.mgRest(d, 1); out.day0 = +(M.condOf(p) - out.after).toFixed(3);
  d.lv.physio = 4; M.mgRest(d, 1); out.day4 = +(M.condOf(p) - out.after - out.day0).toFixed(3); d.lv.physio = 0;
  p.cond = 0.6; out.entry = M.careerLineupYours(d).squad.find(e => e.lookKey === p.id).cond;
  p.wear = 1; M.mgRest(d, 1); out.worn = +(M.condOf(p) - 0.6).toFixed(4);   // (v305: fully worn, a day gives back 60% less; v320: never under 3 points)
  p.cond = 0.9; M.mgRest(d, 1); out.wornNear = +(M.condOf(p) - 0.9).toFixed(4);   // (v320: the floor -- 0.4% of the 10% he's short would be 0.4 points)
  p.cond = 0.6; M.mgRest(d, 14); out.fortnight = M.condOf(p); p.cond = 0.63; p.wear = 1;   // (v320: a fortnight's rest, fully worn: fresh)
  M.mgWearOff(d); out.off = M.wearOf(p); const q = d.roster.find(x => x !== p); q.wear = 0.5; const inj = d.roster.map(x => [x.inj, x.injB]), w = d.mgw; M.mgTireGame(d, d.clubId, [p], false);
  out.sat = M.wearOf(q); out.played = M.wearOf(p) > 0.5; d.mgw = w; d.roster.forEach((x, i) => { delete x.wear; delete x.cond; if(inj[i][0]) x.inj = inj[i][0]; else delete x.inj; if(inj[i][1] != null) x.injB = inj[i][1]; else delete x.injB; });
  out.in = ['coco', 'fashion', 'cl'].map(k => d.cup[k].in.includes(d.clubId) ? 1 : 0).join('');
  // (v313) a keeper: rested (no game in the last five days) a game costs him a quarter of an outfield man's; four days after one, 0.8 of it; five days without a game clear his wear
  const k = d.roster[d.lineup.gk], c = M.condCost(k); delete k.cond; delete k.wear; delete k.kd; M.careerPerks(k); k.pk = [];
  M.condTire(k, 1); out.kEasy = +((1 - M.condOf(k)) / c).toFixed(3); M.mgRest(d, 4); const k4 = M.condOf(k); M.condTire(k, 1); out.kTight = +((k4 - M.condOf(k)) / c).toFixed(3);
  out.kWear = M.wearOf(k) > 0; M.mgRest(d, 4); out.kWear4 = M.wearOf(k) > 0; M.mgRest(d, 1); out.kWear5 = M.wearOf(k); out.kd = 'kd' in k; delete k.cond; delete k.wear; delete k.kd;
  return out; });
let sn = await season();
info('fitness: ' + JSON.stringify(r) + '; Division 2: ' + JSON.stringify({ games: sn.seq.length, avg: sn.avg, low: sn.low, early: sn.early, late: sn.late, gk: [sn.gkAvg, sn.gkLow] }));
const nearC = (a, b) => Math.abs(a - b) <= 0.002, w0 = 1 - r.after, w4 = w0 - r.day0;
ok(r.after >= 0.6 && r.after <= 0.8 && nearC(r.day0, w0 * 0.168) && nearC(r.day4, w4 * 0.2625) && r.entry === 0.6,   // (v319: 5% faster than v291's 16% and 25%; v230-v290: a set 4.5% and 7.5% a day)
  'a game costs a man ' + Math.round(w0 * 100) + '% of his fitness; a day\'s rest gives back 16.8% of what he\'s short with no physio (v319: it was 16%; ' + Math.round(r.day0 * 1000) / 10 + '%), 26.25% with the best (v319: 25%; ' + Math.round(r.day4 * 1000) / 10 + '% of the ' + Math.round(w4 * 100) + '% left); a live match takes his fitness with him (his legs\' ceiling)');
ok(r.in === '000' && !sn.seq.some(x => /@/.test(x)) && sn.early >= 0.83 && sn.early - sn.late >= 0.07 && sn.late <= 0.8 && sn.low >= 0.5 && sn.wins === '111',   // (v305: wear -- they keep sliding; v291: settling short of fresh, about 90%; v230-v290: fresh for nearly every game, 98% or more)
  'Division 2 plays only the league (' + sn.seq.length + ' games): a game a week, and your eight, never rested, keep sliding (' + Math.round(sn.early * 100) + '% at kick-off in the first games, ' + Math.round(sn.late * 100) + '% in the last six; the most tired ' + Math.round(sn.low * 100) + '%); the cups are played above it, each to a winner');
ok(Math.abs(r.wear - 0.25) <= 0.002 + 1e-9 && r.worn === 0.03 && r.wornNear === 0.03 && r.fortnight === 1 && r.off === 0.5 && r.sat === 0.25 && r.played,
  'wear (v305): a game adds a quarter of what it cost him (' + r.wear + '); fully worn, a day gives back 60% less -- but (v320) never under 3 points (' + r.worn + ' at 60%, not 2.69 of the 40% he\'s short; ' + r.wornNear + ' at 90%), so a fortnight\'s rest has him fresh (' + r.fortnight + '); a week without a game, or a game sat out, clears half of it; a man who played keeps his');
ok(r.kEasy === 0.25 && r.kTight === 0.8 && r.kWear && r.kWear4 && r.kWear5 === 0 && !r.kd && sn.gkLow >= 0.95,
  'v313, keepers: a game after five days or more without one costs a keeper a quarter of what it would an outfield man (' + r.kEasy + '), one four days after his last 0.8 of it (' + r.kTight + '); five days without a game clear his wear; so with a game a week he starts every one '
  + Math.round(sn.gkLow * 100) + '% fit or more (' + Math.round(sn.gkAvg * 100) + '% on average)');

await create('Cup City');
r = await page.evaluate(() => { const M = __MG, d = M.d; d.story = { vet: 2, kid: 2, phone: 2 };
  const other = d.div[3][0]; d.div[3][0] = d.clubId; d.div[1][d.div[1].indexOf(d.clubId)] = other; d.world.clubs[other].tier = 1; d.world.clubs[d.clubId].tier = 3; d.tier = 3;
  for(const p of d.roster) M.mgSetOvr(p, Math.round(M.MG_LEVEL[3] + (p.ovr - 50) * 0.5));
  M.mgAutoLineup(d); M.mgNewFixtures(d); M.mgCupsStart(d); const C = d.cup;
  return { coco: [C.coco.in.length, C.coco.r[0].ties.length, C.coco.r[0].byes.length].join(), fashion: [C.fashion.in.length, C.fashion.r[0].ties.length, C.fashion.r[0].byes.length].join(),
    cl: [C.cl.in.length, C.cl.gr.map(g => g.ids.length).join('+'), C.cl.in.filter(id => d.world.clubs[id].euro).length, C.cl.in.filter(id => d.div[4].includes(id)).length].join(),
    in: ['coco', 'fashion', 'cl'].map(k => C[k].in.includes(d.clubId) ? 1 : 0).join(''), l2: d.div[1].some(id => C.coco.in.includes(id) || C.fashion.in.includes(id) || C.cl.in.includes(id)),
    abroad: Object.values(d.world.clubs).filter(c => c.euro).every(c => !d.div[1].concat(d.div[2], d.div[3], d.div[4]).includes(c.id)), cal: __MG.CUP_CAL }; });
const cal = r.cal; sn = await season();
const cupAt = sn.seq.map((x, i) => [x, i]).filter(([x]) => /@/.test(x));
const onCal = cupAt.every(([x, i]) => { const m = x.match(/^(\w+?)(\d+)@(\d+)$/), c = cal[m[3]]; return c && c[0] === m[1] && String(c[1]) === m[2] && sn.seq[i - 1] === 'l' + m[3]; });
await page.click('#careerHub .chNext'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(80);   // (v263: FIXTURES, from the hub's box -- the Clubhouse's tab before; v352 the next game's strip)
const fxCup = await page.$$eval('#bpBody .mgFx.cup', ns => ns.map(n => n.querySelector('.md').textContent)); await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(80);
info('National Division: ' + JSON.stringify({ r: { coco: r.coco, fashion: r.fashion, cl: r.cl, in: r.in }, cups: cupAt.map(x => x[0]), hub: sn.hub, runs: sn.runs, fxCup }));
ok(r.coco === '42,10,22' && r.fashion === '28,12,4' && r.cl === '16,4+4+4+4,12,4' && !r.l2 && r.abroad,
  'the cups: the Coco Cup Division 1 and up (42: ten first-round ties, 22 byes), the Fashion Cup the National Division and up (28: twelve ties, four byes), the Continental Champions Cup four from the Premier Division (in a first season its four strongest) and twelve from abroad (v197) in four groups of four; none for Division 2, and the clubs from abroad in no league');
ok(r.in === '110' && cupAt.length >= 1 && onCal && /Cup · /.test(sn.hub) && sn.wins === '111' && /coco/.test(sn.runs) && /fashion/.test(sn.runs) && sn.ledgerCup && fxCup.length >= 1,
  'in the National Division, the Coco and Fashion Cups (no Continental Champions Cup): ' + cupAt.length + ' cup games, each the midweek after the league matchday its calendar says ("' + sn.hub + '" in the hub\'s NEXT GAME), in the fixtures and the books; the review says how far ('
  + sn.runs + '); every cup won by someone');

const busy = phys => page.evaluate(phys => { const M = __MG, d = M.d; d.story = { vet: 2, kid: 2, phone: 2 };
  const other = d.div[4][0]; d.div[4][0] = d.clubId; d.div[1][d.div[1].indexOf(d.clubId)] = other; d.world.clubs[other].tier = 1; d.world.clubs[d.clubId].tier = 4; d.tier = 4;
  for(const p of d.roster) M.mgSetOvr(p, Math.round(M.MG_LEVEL[4] + (p.ovr - 50) * 0.5));
  d.lv.physio = phys; M.mgAutoLineup(d); M.mgNewFixtures(d); d.clQual = [d.clubId, ...d.div[4].filter(x => x !== d.clubId).slice(0, 5)]; M.mgCupsStart(d);
  return d.cup.cl.in.includes(d.clubId); }, phys);
// (v359: two seasons each, averaged -- how far a side goes in the cups swings one season's numbers by several points)
const busy2 = async phys => { const S = [], I = [];
  for(let k = 0; k < 2; k++){ await create('Busy Town'); I.push(await busy(phys)); S.push(await season()); }
  const av = f => (S[0][f] + S[1][f]) / 2, lo = f => Math.min(S[0][f], S[1][f]);
  return [I.every(Boolean), { seq: S[0].seq.length <= S[1].seq.length ? S[0].seq : S[1].seq, avg: av('avg'), low: lo('low'), early: av('early'), late: av('late'), gkAvg: av('gkAvg'), gkLow: lo('gkLow') }]; };
const [in0, b0] = await busy2(0), [in4, b4] = await busy2(4);
info('a busy season: ' + JSON.stringify({ none: [b0.seq.length, b0.avg, b0.low, b0.early, b0.late, b0.gkAvg, b0.gkLow], best: [b4.seq.length, b4.avg, b4.low, b4.early, b4.late, b4.gkAvg, b4.gkLow] }));
ok(in0 && in4 && b0.seq.filter(x => /^cl/.test(x)).length >= 6 && b0.avg < 0.8 && b0.low < 0.6 && b4.avg > 0.74 && b4.avg > b0.avg + 0.04 && b4.low > b0.low,   // (v305: wear, never rested -- 71% and 78%; v291: 0.88 -- the last of it comes slowly; v229: 0.93; 0.95 before)
  'the Premier Division\'s top four in the Continental Champions Cup (six group games and more, midweek): with no physio your eight start a game ' + Math.round(b0.avg * 100) + '% fit on average, down to '
  + Math.round(b0.low * 100) + '%; with the best physio ' + Math.round(b4.avg * 100) + '% (the most tired ' + Math.round(b4.low * 100) + '%: a man with poor Stamina, or past 30, still runs down)');
ok(b0.gkLow < 0.85 && b4.gkLow < 0.9 && b0.gkAvg < 0.95 && b0.gkAvg > b0.avg + 0.1,
  'v313: a keeper with two games a week (a Wednesday after a Saturday, a Saturday after a Wednesday) tires: down to ' + Math.round(b0.gkLow * 100) + '% with no physio, ' + Math.round(b4.gkLow * 100) + '% with the best ('
  + Math.round(b0.gkAvg * 100) + '% on average, the eight ' + Math.round(b0.avg * 100) + '%)');

// THE CONTINENTAL CHAMPIONS CUP (v196; v197: Seville FC the twelfth from abroad, and the top four alone go in): the
// leagues' new names; the twelve clubs from abroad, each in its own colours and letters; who's in -- the Premier
// Division's top four last season, in a first season its four strongest -- and the season's end keeping the top four
// for the next; a career from before v196 has its ten old clubs from abroad renamed in place (ids and all) and the
// other two made, its own letters kept; one from v196 keeps its eleven as they are and gets the twelfth
r = await page.evaluate(() => { const M = __MG, d = M.d, W = d.world, E = M.EURO_CLUBS, out = {};
  out.leagues = [1, 2, 3, 4].map(t => M.MG_LEAGUE[t]).join();
  out.names = W.euro.map(id => W.clubs[id].name).join(); out.codes = W.euro.map(id => W.clubs[id].code).join();
  out.kits = W.euro.length === E.length && W.euro.every((id, i) => { const c = W.clubs[id], e = E[i]; return c.euro && c.tier === 4 && c.colors.join() === e[3].join() && c.home[0] === e[3][0] && c.home[1] === e[3][1] && c.home[2] === (e[4] ? e[3][0] : e[3][1]) && c.away[0] === e[3][1]; });
  out.end = { n: d.clQual.length, top: d.clQual.join() === d.review.moves[4].table.slice(0, 4).join(), hold: d.clHold === undefined };
  const P = d.div[4].filter(x => x !== d.clubId), a = P.slice(0, 4), ours = () => { M.mgCupsStart(d); return d.cup.cl.in.filter(id => !W.clubs[id].euro).join(); };
  d.clQual = a; out.top4 = ours() === a.join() && d.cup.cl.in.length === 16 && d.cup.cl.in.filter(id => W.clubs[id].euro).length === 12;
  const avg = id => W.clubs[id].players.reduce((t, p) => t + p.ovr, 0) / W.clubs[id].players.length;   // (the squads made afresh with the season: at their levels)
  out.lvl = W.euro.map(id => Math.round(avg(id) - M.MG_LEVEL[4] - W.clubs[id].bias)); out.gap = +(avg(W.euro[0]) - avg(W.euro[10])).toFixed(1);
  delete d.clQual; const best = d.div[4].slice().sort((x, y) => M.mgStrength(d, y) - M.mgStrength(d, x)).slice(0, 4); out.first = ours() === best.join();
  d.clQual = [d.clubId].concat(a.slice(0, 3)); ours(); out.news = /^Busy Town are in the Continental Champions Cup \(\$12,000,000\): drawn with /.test(d.news[0].t);   // (yours in the four: the news says so)
  // a career from v196: its eleven as they were (a club here had PAR, so Paris Eiffel's PAI), no Seville FC -- it keeps
  // the eleven untouched and gets the twelfth
  const par = d.div[2][0], parWas = W.clubs[par].code, C = id => W.clubs[id];
  const eleven = W.euro.slice(0, 11), sev = W.euro[11]; W.clubs[par].code = 'PAR'; C(eleven[3]).code = 'PAI';
  delete W.clubs[sev]; W.euro = eleven.slice(); W.eu196 = true; delete W.euroN;
  M.mgMigrate(d);
  out.v196 = { n: W.euro.length, same: W.euro.slice(0, 11).join() === eleven.join(), pai: C(eleven[3]).code, sev: C(W.euro[11]).name + ' ' + C(W.euro[11]).code, squad: C(W.euro[11]).players.length >= 9, flag: W.euroN === 12 && !W.eu196 };
  // a career from before v196: its ten clubs from abroad under their old names and letters (Red Star Ardelia's RED among
  // them), no eleventh or twelfth; a club here has PAR
  const OLD = [['Inter Vallera', 'VAL'], ['Real Montalba', 'MON'], ['Dinamo Korvesk', 'DIN'], ['Olympia Thessara', 'OLY'], ['Sporting Lusano', 'LUS'], ['Union Brennstadt', 'UNI'],
    ['Athletic Corvara', 'COR'], ['Lokomotiv Savro', 'LOK'], ['Red Star Ardelia', 'RED'], ['FC Vestholm', 'VES']];
  const ids = W.euro.slice(0, 10); ids.forEach((id, i) => { C(id).name = OLD[i][0]; C(id).code = OLD[i][1]; });
  for(const id of W.euro.slice(10)) delete W.clubs[id]; W.euro = ids.slice(); delete W.euroN;
  M.mgMigrate(d);
  out.mig = { n: W.euro.length, same: W.euro.slice(0, 10).join() === ids.join(), names: W.euro.map(id => C(id).name).join() === E.map(e => e[0]).join(),
    made: W.euro.slice(10).every(id => !ids.includes(id) && C(id).euro && C(id).players.length >= 9), par: C(W.euro[3]).code, parHere: C(par).code, red: C(W.euro[5]).code, flag: W.euroN === 12 };
  const twice = W.euro.join(); M.mgMigrate(d); out.mig.again = W.euro.join() === twice;
  W.clubs[par].code = parWas; return out; });
info('the Continental Champions Cup: ' + JSON.stringify(r));
ok(r.leagues === 'Division 2,Division 1,National Division,Premier Division'
   && r.names === 'Madrid Royale,Catalunya Garnet,Madrid Athletics,Paris Eiffel,Milan Centrale,Milan Red,Bergamont Juvenile,Bohemia Munich,Dortmund Yellow,Lisbon FC,Istanbul FC,Seville FC'
   && r.codes === 'ROY,CAT,ATH,PAR,CEN,RED,JUV,BOH,DOR,LIS,IST,SEV' && r.kits && r.gap >= 4,
  'the leagues are Division 2, Division 1, the National Division and the Premier Division; the twelve from abroad (Seville FC the twelfth, v197), each in its own colours and letters, their squads made each season at their level (' + r.lvl.join(',') + ' off it; Madrid Royale\'s men ' + r.gap + ' better than Istanbul FC\'s)');
ok(r.end.n === 4 && r.end.top && r.end.hold && r.top4 && r.first && r.news,
  'who\'s in: the season\'s end keeps the Premier Division\'s top four for the next (no holders on record), and they go in with the twelve from abroad -- sixteen; in a first season its four strongest');
ok(r.v196.n === 12 && r.v196.same && r.v196.pai === 'PAI' && r.v196.sev === 'Seville FC SEV' && r.v196.squad && r.v196.flag,
  'a career from v196: its eleven kept as they were (Paris Eiffel still ' + r.v196.pai + '), Seville FC made the twelfth with a squad');
ok(r.mig.n === 12 && r.mig.same && r.mig.names && r.mig.made && r.mig.par !== 'PAR' && r.mig.parHere === 'PAR' && r.mig.red === 'RED' && r.mig.flag && r.mig.again,
  'a career from before v196: its ten clubs from abroad renamed in place (ids and all), the other two made with squads; a club here with PAR keeps it (Paris Eiffel is ' + r.mig.par + '), the old letters give way (Milan Red is ' + r.mig.red + ', Red Star Ardelia\'s once); once only');

// THE STARS IN A CAREER (v198): a new career has the fifteen at their clubs -- Van Veers at Livermoore, Nagala Kone at
// Chaelsae (v199), Igor Viking and Kyle da Bastion at Mancunian City, the rest at the clubs from abroad -- each in for the weakest man in his position
// there (the squad still fifteen), as he was made: his numbers, his age, his style, his potential his rating, his
// playstyle UNIQUE on his card. A club from abroad's new squad each season keeps its stars; a career from before gets
// them when it's loaded, once.
await create('Star Town');
r = await page.evaluate(() => { const M = __MG, d = M.d, W = d.world, E = M.STARS, out = {};
  const where = k => { for(const c of Object.values(W.clubs)){ const p = c.players.find(x => x.star === k); if(p) return [c, p]; } return [null, null]; };
  out.at = E.map(s => (where(s.key)[0] || {}).name || '-').join(',') === E.map(s => s.career).join(',');
  out.made = E.every(s => { const [c, p] = where(s.key), st = M.devUnpack(p.at);
    return p.uniq && M.styleOf(p).name === 'Unique' && p.style === s.base && p.age === s.age && p.pot === p.ovr && p.at === p.cl && p.sp === s.sk && c.players.length === 15 && M.STAR_KEYS.every((k, i) => st[k] === Math.max(1, s.v[i] / 2)); });   // (v231: a 1 on the sheet is the game's 1)
  out.ovr = E.map(s => s.name + ' ' + where(s.key)[1].ovr).join(', ');
  const ids = () => E.map(s => (where(s.key)[1] || {}).id).join(), before = ids();
  M.mgEuro(d, true); out.kept = ids() === before && W.euro.every(id => W.clubs[id].players.length === 15);
  for(const c of Object.values(W.clubs)) c.players = c.players.filter(p => !p.star); delete W.stars;   // (a career from before: no stars, none on record)
  M.mgMigrate(d); out.mig = E.filter(s => where(s.key)[1]).length; const once = ids(); M.mgMigrate(d); out.once = ids() === once; out.n = E.length;
  // a career from v198: Van Veers as Van Vander, no Nagala Kone -- loaded, he's Van Veers and Nagala Kone's at Chaelsae
  where('vander')[1].name = 'Van Vander'; const [kc, kp] = where('kone'); kc.players.splice(kc.players.indexOf(kp), 1); delete W.stars.kone;
  M.mgMigrate(d); out.v198 = where('vander')[1].name + ' / ' + ((where('kone')[0] || {}).name || '-');
  // (v200) a star changed on the sheet: loaded, a saved career has him as he is now -- numbers, skill stars, age (by as
  // much as it changed), club; one of yours (Van Veers signed) takes the change but stays yours
  const ms = E.find(x => x.key === 'mancala'), vs = E.find(x => x.key === 'vander'), keepM = JSON.parse(JSON.stringify(ms)), keepV = JSON.parse(JSON.stringify(vs));
  const [mc0, mp0] = where('mancala'), age0 = mp0.age, [vc, vp] = where('vander'); vc.players.splice(vc.players.indexOf(vp), 1); d.roster.push(vp);
  Object.assign(ms, { v: ms.v.map(x => Math.min(20, x + 1)), sk: 5, career: 'Paris Eiffel', age: ms.age + 2 }); Object.assign(vs, { sk: 4, career: 'Mancunian City' });
  const parisN = Object.values(W.clubs).find(c => c.name === 'Paris Eiffel').players.length;   // (its squad as it is: he's in for a man)
  M.mgMigrate(d); const [mc1, mp1] = where('mancala'), st1 = M.devUnpack(mp1.at);
  out.sync = [mc0.name + ' > ' + mc1.name, mp1.sp, mp1.age - age0, M.STAR_KEYS.every((k, i) => st1[k] === Math.max(1, ms.v[i] / 2)), mc1.players.length === parisN, d.roster.includes(vp) && vp.sp === 4].join(' | ');
  const again = mp1.id + ':' + mp1.age; M.mgMigrate(d); out.syncOnce = (where('mancala')[1].id + ':' + where('mancala')[1].age) === again;
  Object.assign(ms, keepM); Object.assign(vs, keepV);
  // (v201) a career from before v200: its stars as v200 had them -- Mancala then a ball-winner with Nagala Kone's
  // numbers (a wing-back on the sheet since: he becomes one), Luka Magic as he was (four years on in his career: kept)
  const [, mp2] = where('mancala'), [, lp] = where('magic'); M.mgMigrate(d);
  for(const p of [mp2, lp]){ delete p.starSig; delete p.starAge; } mp2.style = 'ballwinner'; mp2.subRole = 'DM'; mp2.role = 'MID'; const lAge = lp.age += 4;
  M.mgMigrate(d); out.pre200 = [mp2.style, mp2.subRole, mp2.role, lp.age === lAge].join(' ');
  return out; });
info('the stars in a career: ' + r.ovr);
ok(r.at && r.made, 'a new career: the thirty-three stars at their clubs (the Premier League\'s counterparts and the clubs from abroad), each as he was made, his playstyle UNIQUE, the squads still fifteen');
ok(r.pre200 === 'wingback FB DEF true', 'a career from before v200 (v201): a star changed on the sheet since is as he is now (Mancala a wing-back: ' + r.pre200 + '), one unchanged kept as his career made him');
ok(r.sync === 'Madrid Royale > Paris Eiffel | 5 | 2 | true | true | true' && r.syncOnce, 'a star changed on the sheet (v200): a saved career has him as he is now when it\'s loaded -- ' + r.sync + ' (club, skill stars, years older, numbers, in for a man at his new club, one of yours changed and still yours) -- once');
ok(r.kept && r.mig === r.n && r.n === 33 && r.once && r.v198 === 'Van Veers / Chaelsae', 'a club from abroad\'s new squad keeps its stars; a career from before gets all thirty-three when it\'s loaded, once; one from v198 has Van Veers by his name now and gets Nagala Kone at Chaelsae (' + r.v198 + ')');

r = await page.evaluate(() => { const M = __MG, d = M.d; delete d.cup; delete d.mw; M.mgMigrate(d); return { off: !!(d.cup && d.cup.off), g: (M.mgNextGame(d) || {}).kind || null }; });
ok(r.off && r.g !== 'cup', 'a career from before the cups: none this season (they start with its next)'); }

process.exitCode = rep.finish();
await browser.close();
