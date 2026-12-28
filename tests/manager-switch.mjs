// FOOTBALL CLASSIC, THE GAMEPLAN BETWEEN WITH BALL AND WITHOUT (v384): the men go straight from one shape to the other. On
// both tabs, in the career and in a match: no man off the line from where he was to where he'll be (they jumped the height of
// their plates first), a man who stays where he is doesn't move, nobody's picture is drawn afresh (they blinked), and each
// stands on the screen's own dots.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-sw-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 }); await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ window.__momOff=true; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); while(!mgNextGame(d)||d.wday==='mon') mgDay(d); d.pile=null; d.offers=[]; d.formation='3-3-2'; d.formDef='4-3-1'; tacPhase='atk'; mgSave(d); renderHub(); return 1; })()`);
await page.emulateMedia({ reducedMotion: 'no-preference' });

// every frame from the tap to after the slide: each man's feet, his picture, how far his box is off the dots
const run = (box, key, ph) => page.evaluate(([box, key, ph]) => new Promise(res => { const el = document.getElementById(box), F = [], t0 = performance.now();
  const snap = () => { const o = {}; for(const e of el.querySelectorAll('.shPf .shTile.pc, .shI .shDot[data-ri]')){ const q = (e.querySelector('.shOval,.shBody') || e).getBoundingClientRect(), b = e.getBoundingClientRect(), f = v => { const x = v * devicePixelRatio % 1; return Math.min(x, 1 - x); }; o[e.dataset.ri ?? e.dataset.si] = [q.left + q.width / 2, q.bottom, e.querySelector('img'), Math.max(f(b.left), f(b.top))]; } F.push(o); };
  snap(); const b = el.querySelector(`[${key}="${ph}"]`); if(!b){ res(null); return; } b.click();
  const go = () => { snap(); if(performance.now() - t0 < 700){ requestAnimationFrame(go); return; } const out = [];
    for(const k in F[0]){ const a = F[0][k], z = F[F.length - 1][k]; if(!z) continue; const ln = Math.hypot(z[0] - a[0], z[1] - a[1]); let off = 0, back = 0, was = 0;
      for(const f of F){ const p = f[k]; if(!p) continue; const t = ln ? ((p[0] - a[0]) * (z[0] - a[0]) + (p[1] - a[1]) * (z[1] - a[1])) / ln : 0, u = ln ? Math.min(ln, Math.max(0, t)) / ln : 0; off = Math.max(off, Math.hypot(p[0] - a[0] - u * (z[0] - a[0]), p[1] - a[1] - u * (z[1] - a[1]))); back = Math.max(back, was - t); was = Math.max(was, t); }
      out.push({ ln: Math.round(ln), off, back, same: a[2] === z[2], frac: z[3] }); } res({ men: out, frames: F.length }); }; requestAnimationFrame(go); }), [box, key, ph]);
const check = async (where, box, key) => { for(const ph of ['def', 'atk']){ const r = await run(box, key, ph), m = r && r.men; if(!m || m.length < 8){ ok(false, where + ': no men'); continue; }
  const mx = k => Math.max(...m.map(x => x[k]));
  ok(mx('off') < 1 && mx('back') < 1 && m.every(x => x.same) && mx('frac') < 0.06 && mx('ln') > 25, `${where}, to ${ph === 'def' ? 'WITHOUT' : 'WITH BALL'}: ${m.length} men, up to ${mx('ln')} px, ${mx('off').toFixed(1)} off the line, ${mx('back').toFixed(1)} back, the same pictures, ${mx('frac').toFixed(2)} off the dots (${r.frames} frames)`); } };
await page.evaluate(() => [...document.querySelectorAll('#careerHub button')].find(b => /GAMEPLAN/.test(b.innerText)).click()); await page.waitForTimeout(400);
const tab = async (root, t) => { await page.evaluate(([root, t]) => { const b = [...document.querySelectorAll(root + ' button')].find(b => b.textContent.trim().toUpperCase() === t); if(b) b.click(); }, [root, t]); await page.waitForTimeout(300); };
for(const t of ['TEAM SHEET', 'TACTICS']){ await tab('#bldgPanel', t); await check('the career, ' + t, 'bpBody', 'data-ctphase'); }

// --- IN THE MATCH ------------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ hideBldg(); renderHub(); return 1; })()`); await page.waitForTimeout(150);
await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(150);
await page.evaluate(() => { const b = document.querySelector('#ctlModal.on [data-ctl="go"]'); if(b) b.click(); }); await page.waitForFunction(() => window.__K.ev(`SCREEN`) === 'match', null, { timeout: 8000 }); await page.waitForTimeout(900);
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
await page.evaluate(() => [...document.querySelectorAll('#pauseMenu button')].find(b => /GAMEPLAN/.test(b.textContent)).click()); await page.waitForTimeout(400);
for(const t of ['TEAM SHEET', 'TACTICS']){ await page.evaluate(t => { const m = document.getElementById('mtacBody').closest('[id]').parentElement.closest('div') || document; const b = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width && b.textContent.trim().toUpperCase() === t).pop(); if(b) b.click(); }, t); await page.waitForTimeout(300); await check('the match, ' + t, 'mtacBody', 'data-mtph'); }

process.exitCode = rep.finish();
await browser.close();
