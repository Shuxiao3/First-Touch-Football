// FOOTBALL CLASSIC, SAVES KEPT WITH YOUR ACCOUNT (v283). On the published page each career slot is copied to the game's
// database, into the player's own part of it, so a browser whose storage comes back empty (an update, a cleared
// browser, another device) gets its careers back. Here a stand-in for the page's platform (window.claude: db and
// user, a store in memory) plays that part. A career made goes up (the save gzipped, in pieces when it's big, its head
// last); a fresh browser on the same account gets it back (LOAD GAME says so, CONTINUE opens it) with the settings;
// a newer copy wins either way; a slot deleted stays deleted; a refused write leaves the game on the browser alone;
// and off the published page (no window.claude) nothing changes.
import { open, STAR, pileAside } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const anchor = '  // ===== END MANAGER CAREER';
if(src.split(anchor).length !== 2) throw new Error('instrumenting: anchor not found once: ' + anchor);
src = src.replace(anchor, '  window.__K={ev:s=>eval(s)};\n' + anchor);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-cloud-')), 'classic.html');
writeFileSync(copy, src);
const URL_ = 'file://' + copy;

// the platform's stand-in: claude.use('db') a store in memory (path -> body), claude.use('user') an id
const MOCK = cfg => {
  const store = cfg.store || {}; window.__store = store; window.__writes = 0;
  const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const snap = path => { const ex = Object.prototype.hasOwnProperty.call(store, path), d = ex ? Object.freeze(clone(store[path])) : undefined;
    return { id: path.split('/').pop(), exists: ex, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } }; };
  const refuse = () => cfg.refuse ? Promise.reject({ code: 'invalid_argument', message: 'refused' }) : null;
  const doc = path => ({ id: path.split('/').pop(), path,
    get: async () => snap(path),
    set: async d => { const r = refuse(); if(r) return r; if(JSON.stringify(d).length > 262144) return Promise.reject({ code: 'invalid_argument', message: 'over 256 KiB' }); await null; store[path] = clone(d); window.__writes++; },
    update: async d => { store[path] = Object.assign(store[path] || {}, clone(d)); },
    delete: async () => { const r = refuse(); if(r) return r; delete store[path]; window.__writes++; },
    collection: sub => col(path + '/' + sub) });
  const col = path => ({ path, doc: id => doc(path + '/' + id),
    get: async () => { const n = path.split('/').length + 1, docs = Object.keys(store).filter(k => k.startsWith(path + '/') && k.split('/').length === n).sort().map(snap); return { docs, size: docs.length, empty: !docs.length }; } });
  const db = Object.freeze({ doc, collection: col }), user = Object.freeze({ id: async () => cfg.uid || 'u_test', isOwner: async () => true });
  window.claude = { use: async name => name === 'db' ? db : name === 'user' ? user : null };
};

const { browser, page, rep } = await open({ url: 'about:blank' });
const { ok, info } = rep;
const K = (pg, s) => pg.evaluate(s => window.__K.ev(s), s);
const pulled = pg => pg.waitForFunction(() => window.__K && window.__K.ev('CLOUD.pulled'), null, { timeout: 8000 });
const P = 'data/users/u_test/';
// a page of its own (a browser of its own: its own storage), the stand-in's store as given, and local storage as given
async function fresh({ store = {}, local = {}, refuse = false, mock = true } = {}){
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 } }), pg = await ctx.newPage();
  await pg.addInitScript(STAR);
  if(Object.keys(local).length) await pg.addInitScript(l => { if(!sessionStorage.getItem('__seeded')){ for(const k in l) localStorage.setItem(k, l[k]); sessionStorage.setItem('__seeded', '1'); } }, local);
  if(mock) await pg.addInitScript(MOCK, { store, refuse });
  await pileAside(pg);
  pg.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  pg.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
  await pg.goto(URL_); await pg.waitForTimeout(700);
  return { ctx, pg };
}
async function create(pg, club){
  await pg.click('#smItems [data-act="new"]'); await pg.waitForTimeout(150);
  await pg.click('#newSlotList .slotBtn >> nth=0'); await pg.waitForTimeout(100);
  if(await pg.isVisible('#confirmModal.on')) await pg.click('#confirmModal [data-cf="yes"]');
  await pg.waitForSelector('#mgrMaker.on', { timeout: 4000 });
  await pg.fill('#mgName', 'Sam Okafor'); await pg.fill('#mgClubIn', club);
  await pg.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
  await pg.waitForSelector('#careerHub.show', { timeout: 6000 });
  await K(pg, `(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgSave(d); renderHub(); return 1; })()`);
}
const store = pg => pg.evaluate(() => JSON.parse(JSON.stringify(window.__store)));
const heads = st => Object.fromEntries(Object.entries(st).filter(([k]) => /\/(s\d|prefs)$/.test(k)).map(([k, v]) => [k.split('/').pop(), v]));
const pieces = (st, id) => Object.keys(st).filter(k => k.startsWith(P + id + '.')).sort();
const toMenu = async pg => { if(await pg.isVisible('#careerHub')){ if(await pg.isVisible('#bldgPanel')) await pg.click('#bldgPanel .bpTopBack'); await pg.click('#careerHub [data-hub="menu"]'); await pg.click('#hubMenu [data-hm="main"]'); await pg.waitForTimeout(200); } };

// --- A: a career made goes up ------------------------------------------------------------------------
const A = await fresh();
await pulled(A.pg);
ok(/saves kept with your account/.test(await A.pg.textContent('#smVer')), 'on the published page the title says so: ' + await A.pg.textContent('#smVer'));
await K(A.pg, `(()=>{ PREFS.halfMin=5; savePrefs(); return 1; })()`);
await create(A.pg, 'Cloud Town');
const firstRaw = await A.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1'));
ok(await K(A.pg, 'CLOUD.dirty.has("ft_mgr_slot1")'), 'a save marks its slot to go up (after a pause, not on every write)');
await K(A.pg, 'cloudPush()');
let st = await store(A.pg), h = heads(st);
{ const loc = JSON.parse(await A.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1')));
  const ps = pieces(st, 's1'), back = await A.pg.evaluate(async ([P, n]) => { let t = ''; for(let i = 0; i < n; i++) t += window.__store[P + 's1.' + i].t; return JSON.parse(await window.__K.ev('textToRaw')(t)).clubName; }, [P, ps.length]);
  ok(h.s1 && h.s1.u === loc.updated && h.s1.n === ps.length && ps.every(k => st[k].u === loc.updated), 'it went up: the head (its stamp, ' + (h.s1 && h.s1.n) + ' piece) and its pieces, each with the save\'s stamp');
  ok(back === 'Cloud Town' && /^FTC1:/.test(st[P + 's1.0'].t), 'the pieces are the save gzipped, and read back to it (' + back + ')');
  ok(h.prefs && JSON.parse(h.prefs.keys.ftc_prefs).halfMin === 5, 'the settings went up with it (a half of 5 minutes)'); }
// a big save: in pieces; smaller again, the piece it no longer has gone
await K(A.pg, `(()=>{ const d=CAREER.data; let s=''; for(let i=0;i<330000;i++) s+=String.fromCharCode(33+Math.floor(Math.random()*90)); d.pad=s; mgSave(d); return 1; })()`);
await K(A.pg, 'cloudPush()'); st = await store(A.pg); h = heads(st);
const bigN = h.s1.n;
ok(bigN >= 2 && pieces(st, 's1').length === bigN && pieces(st, 's1').every(k => st[k].t.length <= 200000), 'a big save goes up in pieces of 200,000 characters at most (' + bigN + ')');
await K(A.pg, `(()=>{ const d=CAREER.data; delete d.pad; mgSave(d); return 1; })()`);
await K(A.pg, 'cloudPush()'); st = await store(A.pg); h = heads(st);
ok(h.s1.n === 1 && pieces(st, 's1').length === 1, 'smaller again: one piece, the others gone');
const storeA = st;

// --- B: a browser with nothing of its own gets it back --------------------------------------------------
const B = await fresh({ store: storeA });
await pulled(B.pg);
{ const r = await B.pg.evaluate(() => { const d = JSON.parse(localStorage.getItem('ft_mgr_slot1') || 'null'); return { club: d && d.clubName, cont: !document.querySelector('#smItems [data-needsave]').classList.contains('disabled') }; });
  ok(r.club === 'Cloud Town' && r.cont, 'a new browser on the same account: the career is back, CONTINUE lit (' + JSON.stringify(r) + ')');
  ok(await K(B.pg, 'PREFS.halfMin') === 5, 'and the settings with it, in the game at once (a half of 5 minutes)'); }
await B.pg.click('#smItems [data-act="load"]'); await B.pg.waitForTimeout(200);
{ const t = await B.pg.textContent('#loadPanel');
  ok(/Brought back from your account: SLOT 1\./.test(t) && /CLOUD TOWN/.test(t), 'LOAD GAME says which slot came back, and shows it'); }
await B.pg.click('#slotList .slotBtn >> nth=0'); await B.pg.waitForSelector('#careerHub.show', { timeout: 6000 });
ok(await K(B.pg, 'CAREER.data.clubName') === 'Cloud Town', 'and it opens: Cloud Town\'s hub');
// a change here goes up, newer than the copy there
await K(B.pg, `(()=>{ const d=CAREER.data; d.budget+=1234; mgSave(d); return 1; })()`); await K(B.pg, 'cloudPush()');
const stB = await store(B.pg);
{ const loc = JSON.parse(await B.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1')));
  ok(heads(stB).s1.u === loc.updated && heads(stB).s1.u > heads(storeA).s1.u, 'played on there, it goes up again, the newer copy'); }

// --- C: an older copy in the browser gives way to the account's newer one; a newer one goes up ----------------
const C = await fresh({ store: stB, local: { ft_mgr_slot1: firstRaw } });
await pulled(C.pg);
{ const loc = JSON.parse(await C.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1')));
  ok(loc.updated === heads(stB).s1.u && loc.budget === JSON.parse(firstRaw).budget + 1234, 'an older copy here: the account\'s newer one replaces it'); }
await C.ctx.close();
const newer = JSON.parse(await B.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1'))); newer.updated += 60000; newer.budget += 1;
const D = await fresh({ store: storeA, local: { ft_mgr_slot1: JSON.stringify(newer) } });
await pulled(D.pg); await K(D.pg, 'cloudPush()');
{ const loc = JSON.parse(await D.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1'))), hd = heads(await store(D.pg)).s1;
  ok(loc.updated === newer.updated && hd.u === newer.updated, 'a newer copy here stays, and goes up'); }
await D.ctx.close();

// --- E: a slot deleted stays deleted --------------------------------------------------------------------
await toMenu(B.pg);
await B.pg.click('#smItems [data-act="load"]'); await B.pg.waitForTimeout(200);
await B.pg.click('#slotList .slotDel >> nth=0'); await B.pg.waitForTimeout(100); await B.pg.click('#confirmModal [data-cf="yes"]');
await B.pg.waitForTimeout(900); await K(B.pg, 'cloudPush()');
const stE = await store(B.pg);
ok(heads(stE).s1 && heads(stE).s1.gone === true && !pieces(stE, 's1').length, 'deleted here: its head marked gone, its pieces deleted');
const F = await fresh({ store: stE });
await pulled(F.pg);
ok(!(await F.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1'))), 'a new browser: the deleted career doesn\'t come back');
await F.ctx.close();
const G = await fresh({ store: stE, local: { ft_mgr_slot1: firstRaw } });
await pulled(G.pg);
ok(!(await G.pg.evaluate(() => localStorage.getItem('ft_mgr_slot1'))), 'a browser with an older copy of it: that goes too (deleted since)');
await G.ctx.close(); await B.ctx.close();

// --- H: writes refused (a viewer who can't write): the browser alone, as before --------------------------------
const H = await fresh({ refuse: true });
await pulled(H.pg); await create(H.pg, 'Local Town'); await K(H.pg, 'cloudPush()');
{ const r = await H.pg.evaluate(() => ({ on: window.__K.ev('CLOUD.on'), w: window.__writes, loc: !!localStorage.getItem('ft_mgr_slot1') }));
  ok(!r.on && r.w === 0 && r.loc, 'a write refused: kept in the browser only, quietly (' + JSON.stringify(r) + ')'); }
await H.ctx.close();

// --- I: off the published page (no window.claude): no change ----------------------------------------------------
const I = await fresh({ mock: false });
await I.pg.waitForTimeout(500);
{ const r = await I.pg.evaluate(() => ({ on: window.__K.ev('CLOUD.on'), ver: document.getElementById('smVer').textContent }));
  ok(!r.on && /^build \d+$/.test(r.ver), 'off the published page: nothing kept elsewhere, the title as before (' + r.ver + ')'); }
// a career that comes back into the slot a new one is being made in, while it's being made: asked first
await I.pg.click('#smItems [data-act="new"]'); await I.pg.waitForTimeout(150);
await I.pg.click('#newSlotList .slotBtn >> nth=0'); await I.pg.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await I.pg.fill('#mgName', 'Sam Okafor'); await I.pg.fill('#mgClubIn', 'New Town');
for(let i = 0; i < 3; i++){ await I.pg.click('#mgGo'); await I.pg.waitForTimeout(80); }
await I.pg.evaluate(raw => localStorage.setItem('ft_mgr_slot1', raw), firstRaw);
await I.pg.click('#mgGo'); await I.pg.waitForTimeout(200);
{ const q = await I.pg.isVisible('#confirmModal.on') ? await I.pg.textContent('#confirmModal') : '';
  ok(/came back into slot 1 from your account/.test(q) && !(await I.pg.isVisible('#careerHub.show')), 'a career back in the slot while the new one was being made: START asks before it goes over it'); }
await I.pg.click('#confirmModal [data-cf="yes"]'); await I.pg.waitForSelector('#careerHub.show', { timeout: 6000 });
ok(await K(I.pg, 'CAREER.data.clubName') === 'New Town', '...and, told yes, starts the new one there');
await I.ctx.close(); await A.ctx.close();

const fails = rep.finish();
await browser.close();
process.exit(fails ? 1 : 0);
