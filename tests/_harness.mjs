// Shared harness for the browser tests. Requires playwright on NODE_PATH or linked into
// tests/node_modules — see tests/README.md.
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

export const GAME = 'file://' + resolve(dirname(fileURLToPath(import.meta.url)), '..', 'index.html');

export function reporter(){
  let fails = 0;
  const errs = [];
  return {
    errs,
    ok(cond, msg){ if(!cond) fails++; console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); },
    info(msg){ console.log('  ....  ' + msg); },
    finish(){
      // file:// pages log a cert error for the Google Fonts link; it is not a game fault
      const real = errs.filter(e => !/ERR_CERT_AUTHORITY_INVALID/.test(e));
      if(real.length) console.log('\nERRORS:\n' + real.join('\n'));
      console.log(fails ? ('\n' + fails + ' FAILED') : '\nall passed');
      return fails;
    }
  };
}

// DIFFICULTY (v89): a test plays the computer at STAR -- full strength, as it always played -- unless it sets a level
// itself (v228: a fresh browser starts at CHAMPION, the one level with no choice, and the game keeps a level only with dk,
// settings kept since then -- so a level a test sets goes with dk). Run before every page load, as an init script. And (v148) a test plays on
// at half-time (no break: HALF-TIME's PLAY ON), without the tips over the pitch, the controls card taken as seen --
// unless it sets them itself (manager-flow.mjs is theirs).
export const STAR = () => { if(window.__rpOff === undefined) window.__rpOff = true;   // (v322: no goal replays -- a test of them, classic-replay.mjs, turns them on)
  if(window.__tutOff === undefined) window.__tutOff = true;   // (v407: no tutorial before a first match on a phone's page; open() does the same for pages without this)
  if(window.__ftOff === undefined) window.__ftOff = true;   // (v348: no moment on the pitch at full time -- a test of it, classic-fulltime.mjs, turns it on)
  try{ const o = JSON.parse(localStorage.getItem('ftc_prefs') || '{}') || {}; let ch = false;
  if(!o.diff || o.dk !== 1){ o.diff = o.diff || 'star'; o.dk = 1; ch = true; } if(o.ht == null){ o.ht = 'on'; ch = true; } if(o.tips == null){ o.tips = 0; ch = true; } if(o.seenCtl == null){ o.seenCtl = 1; ch = true; }
  if(o.ev == null){ o.oppShift = 0; o.ev = 1; ch = true; }   // (v242: the exhibition's opponents ELITE in the game -- the tests' matches as they were built, as they are; ev 0 for settings from before v242)
  if(ch) localStorage.setItem('ftc_prefs', JSON.stringify(o)); }catch(e){} };

// THE MONDAY PAPERS (v103) open over the career hub each Monday, and THE PRESS CONFERENCE after each game (v104). A test
// of the career that isn't about them puts them aside -- the ✕, or the assistant sent, as a player would -- whenever
// they're in the way of a click: the manager tests by default, others
// with papers: 'aside' (or pileAside on a page of their own); papers: true leaves them be (a test of the pile itself).
// Tests that never reach a career have no handler at all: nothing between a click and a match.
// HE'S YOURS (v164): the overview of a man just signed (or on a new deal) -- a career test that isn't about it closes it
// (DONE, one after another) whenever it's in the way of a click, the papers aside or not; signs: true leaves it be (a test
// of it: manager-signed.mjs). A page gets it once.
const SIGNED_ASIDE = new WeakSet();
export async function signAside(page){
  if(SIGNED_ASIDE.has(page)) return; SIGNED_ASIDE.add(page);
  await page.addLocatorHandler(page.locator('#signModal.on'), async () => {
    await page.evaluate(() => { for(let i = 0; i < 9; i++){ const m = document.getElementById('signModal'); if(!m || !m.classList.contains('on')) break; const b = m.querySelector('[data-sg="done"]'); if(b) b.click(); else m.classList.remove('on'); } });
  });
}
export async function pileAside(page, { moments, nights } = {}){
  await signAside(page);
  if(moments !== true) await page.addInitScript(() => { window.__momOff = true; });   // (v367: no moment at training over a Monday's hub -- moments: true for a test of them)
  if(nights !== true) await page.addInitScript(() => { window.__nightOff = true; });   // (v376: the table or the bracket doesn't open by itself after a game -- nights: true for a test of it)
  await page.addInitScript(() => { window.__pwOff = true; });   // (v241: and no word about papers left unread, as you go on -- a test of that has papers: true)
  await page.addLocatorHandler(page.locator('#pileModal.on'), async () => {
    await page.evaluate(() => { const x = document.querySelector('#pileModal.on [data-pile="close"]'); if(x) x.click(); else { const m = document.getElementById('pileModal'); if(m) m.classList.remove('on'); } });
  });
  // (and THE MONEY back at the club after a match you played, v106: CONTINUE)
  await page.addLocatorHandler(page.locator('#moneyModal.on'), async () => {
    await page.evaluate(() => { for(let i = 0; i < 80; i++){ const x = document.querySelector('#moneyModal.on [data-mn="go"]'); if(x) x.click(); else break; }   // (v375: the STADIUM and then the FUND SUMMARY, each SKIP to its end and then CONTINUE)
      const m = document.getElementById('moneyModal'); if(m && m.classList.contains('on') && !m.querySelector('[data-mn="go"]')) m.classList.remove('on'); });
  });
  // (and THE PRESS CONFERENCE after a game, v104: SEND THE ASSISTANT)
  await page.addLocatorHandler(page.locator('#pressModal.on'), async () => {
    await page.evaluate(() => { const x = document.querySelector('#pressModal.on [data-pr="skip"]') || document.querySelector('#pressModal.on [data-pr="next"]'); if(x) x.click(); else { const m = document.getElementById('pressModal'); if(m) m.classList.remove('on'); } });
  });
}

export async function open({ fastFrames = false, url = GAME, papers, signs, fitWarn, moments, nights, post } = {}){
  const browser = await chromium.launch();
  // (v407) no tutorial before a first match, on a page a test makes for itself either (a phone's): tut: true for a test of it
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async ({ tut, ...o } = {}) => { const c = await newContext(o); if(!tut) await c.addInitScript(() => { window.__tutOff = true; }); return c; };
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  await page.addInitScript(STAR);
  const career = /(^|[\/\\])manager-[^\/\\]*$/.test(process.argv[1] || '');
  if(papers === 'aside' || (papers === undefined && career)) await pileAside(page, { moments, nights });
  else if(career){ if(moments !== true) await page.addInitScript(() => { window.__momOff = true; }); if(nights !== true) await page.addInitScript(() => { window.__nightOff = true; }); }   // (v367, v376)
  if(career && post !== true) await page.addInitScript(() => { window.__postMon = true; });   // (v379: a week's bids, sponsors and town calls all there on its Monday -- post: true for a test of their own days)
  if(career && signs !== true) await signAside(page);   // (v164: the papers left be or not)
  if(fitWarn !== true) await page.addInitScript(() => { window.__fwOff = true; });   // (v310: no BEFORE KICK-OFF word on PLAY or SIMULATE with a man under 85% -- fitWarn: true for a test of it)
  const rep = reporter();
  page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
  if(fastFrames){
    // The sim clamps dt at 33ms, so a match cannot be fast-forwarded by inflating
    // timestamps -- it has to be stepped. Pump rAF off a timer instead of the vsync
    // clock and a 6-minute match plays out in about a minute of wall time.
    await page.addInitScript(() => { let vt = 0;
      window.requestAnimationFrame = cb => { setTimeout(() => { vt += 33; cb(vt); }, 0); return 0; }; });
  }
  await page.goto(url);
  await page.waitForTimeout(700);
  return { browser, page, rep };
}

// (v379) THE DAYS RUN ON, on the hub, to the morning of the next game (or the review): the blue button beside NEXT DAY,
// again each time something in the papers stops them
export async function toMatchday(page, most = 40){
  for(let i = 0; i < most && await page.$('#chBottom [data-mg="week"]'); i++){ await page.click('#chBottom [data-mg="week"]');
    await page.waitForFunction(() => !document.getElementById('careerHub').classList.contains('dayscene'), null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(40); } }

// EXHIBITION opens the match setup (two clubs, the player you control); take the defaults and kick off.
// tap: true on a touch page.
export async function startExhibition(page, { tap = false } = {}){
  const press = sel => tap ? page.tap(sel) : page.click(sel);
  await press('#smItems [data-act="exhibition"]');
  await page.waitForSelector('#exhPanel.show', { timeout: 5000 });
  await press('#exhGo');
}

// Walk the real new-game flow: create-a-pro, pick a legal squad, land in the career hub.
export async function createCareer(page, { name = 'Rowan Pike', buy = {} } = {}){
  await page.click('#smItems [data-act="new"]');
  await page.waitForTimeout(250);
  await page.click('#newSlotList .slotBtn >> nth=1');          // SLOT 1
  await page.waitForSelector('#charMaker.on', { timeout: 5000 });
  await page.fill('#mkName', name);
  for(const [tree, ids] of Object.entries(buy)){
    await page.click(`#charMaker [data-tab="${tree}"]`);
    await page.waitForTimeout(70);
    for(const id of ids){                                       // tap to select, tap again to buy
      const sel = `#charMaker [data-node="${id}"]`;
      await page.click(sel); await page.waitForTimeout(40);
      await page.click(sel); await page.waitForTimeout(40);
    }
  }
  await page.click('#charMaker [data-mk="next"]');
  await page.waitForTimeout(250);
  const need = [1, 4, 5, 4];                                    // GK / DEF / MID / ATT = 14
  for(let g = 0; g < 4; g++){
    for(let i = 0; i < need[g]; i++){                           // the pool re-renders per pick
      await page.locator('#charMaker .mkPool').nth(g).locator('[data-pick]').nth(i).click();
      await page.waitForTimeout(25);
    }
  }
  await page.click('#charMaker [data-mk="create"]');
  await page.waitForSelector('#careerHub.show', { timeout: 5000 });
}

export const readSave = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem('ft_save_slot1')));

// Play the next fixture through to the match report, driving real input the whole way so
// the tracking hooks actually fire. Standing still exercises none of them.
let botTurn = 0;   // shot / pass alternation, carried across matches: each kick-off is ours, so a
                   // season's kick-offs alone give both a shot and a pass
let passTurn = 0;  // which way along the pitch the next pass is aimed
export async function playMatch(page){
  await page.click('#careerHub [data-hub="play"]');
  await page.waitForTimeout(400);
  let over = false;
  const onBall = () => page.textContent('#rState').then(t => t === 'dribbling').catch(() => false);
  // Receiving takes a timed trap now -- an untrapped pass runs past you -- so one hand keeps
  // pressing Space. The whiff lockout means it only catches some passes, which is plenty.
  const trap = (async () => {
    while(!over){ await page.keyboard.press('Space').catch(() => {}); await page.waitForTimeout(60); }
  })();
  // Another keeps moving: mostly forward, now and then up the pitch (and lets go while a pass is aimed).
  let aiming = false;
  const move = (async () => {
    let i = 0;
    while(!over){
      if(aiming){ await page.waitForTimeout(40); continue; }
      const fwd = (++i % 7 < 5) ? 'd' : 'w';
      await page.keyboard.down(fwd).catch(() => {}); await page.waitForTimeout(600);
      await page.keyboard.up(fwd).catch(() => {});
    }
    for(const k of ['d', 'w']) await page.keyboard.up(k).catch(() => {});
  })();
  // And the moment we have the ball (the state chip reads "dribbling") we play it: a shot and a
  // pass in turn, so both hooks fire. The pass is aimed along the pitch, one way and then the other
  // (so back toward our own half in either half): up front a forward ball often has nobody to find,
  // and a kick into space isn't a pass. Off the ball, J now and then calls for it.
  const play = (async () => {
    let t = 0;
    while(!over){
      if(await onBall()){
        if(botTurn++ % 2 === 0){
          await page.keyboard.down('k').catch(() => {}); await page.waitForTimeout(300);
          await page.keyboard.up('k').catch(() => {});
        } else {
          const aim = (passTurn++ % 2) ? 'a' : 'd';
          aiming = true;
          for(const k of ['d', 'w']) await page.keyboard.up(k).catch(() => {});
          await page.keyboard.down(aim).catch(() => {});
          await page.keyboard.press('j').catch(() => {});
          await page.waitForTimeout(250);                  // (a quick tap waits a moment for a double-tap)
          await page.keyboard.up(aim).catch(() => {});
          aiming = false;
        }
        await page.waitForTimeout(300);
      } else {
        if(++t % 12 === 0) await page.keyboard.press('j').catch(() => {});
        await page.waitForTimeout(50);
      }
    }
    await page.keyboard.up('k').catch(() => {});
  })();
  await page.waitForFunction(
    () => document.getElementById('matchReport').style.display === 'block',
    null, { timeout: 300000, polling: 500 });
  over = true;
  await Promise.all([trap, move, play].map(x => x.catch(() => {})));
  return page.textContent('#matchReport');
}
