// FOOTBALL CLASSIC, A BUILDING NOT UP YET (v383): Physio, Scouting and Academy before they're built are the Physio's Building
// page, a row a level and the one tapped on the card, and Transfers before the phone rings is what it opens, locked, and the
// phone. On five screens nothing is cut off or runs over the price, on any level; CLUBHOUSE n FIRST goes to the clubhouse;
// short of money BUILD is locked and says why, with it it's paid, up, and its tabs open; ringing, ANSWER picks the phone up.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-locked-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await page.emulateMedia({ reducedMotion: 'reduce' });
const tap=s=>page.evaluate(q=>{ const e=document.querySelector(q); if(!e||e.disabled) return false; e.click(); return true; },s), T=s=>page.evaluate(q=>(document.querySelector(q)||{}).textContent||'',s);
const fit=()=>page.evaluate(()=>{ const B=document.getElementById('bpBody').getBoundingClientRect(), out=[]; for(const e of document.querySelectorAll('#bpBody .bdR,#bpBody .bdT>span>i,#bpBody .phV>span,#bpBody .phV>b,#bpBody .laBtn,#bpBody .bdH,#bpBody .bdR>strong,#bpBody .lvPh>*,#bpChip.on')){ const r=e.getBoundingClientRect(); if(!r.width) continue; if(r.right>innerWidth+.5||r.bottom>innerHeight+.5||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline') out.push(e.className+':'+e.textContent.slice(0,24)); } 
  for(const v of document.querySelectorAll('#bpBody .phV')){ if(v.scrollHeight>v.clientHeight+1) out.push('table over '+(v.scrollHeight-v.clientHeight)); } for(const r of document.querySelectorAll('#bpBody .bdR')){ const s=r.querySelector('strong'), l=[...r.querySelectorAll('.bdT>span>i')].filter(x=>x.offsetWidth).pop(); if(s&&l&&l.getBoundingClientRect().right>s.getBoundingClientRect().left-2) out.push('chip under price: '+r.textContent.slice(0,40)); } return out; });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgSave(d); renderHub(); return 1; })()`);
for(const [w,h] of [[667,375],[740,360],[568,320],[844,390],[1180,820]]){ await page.setViewportSize({width:w,height:h}); await page.waitForTimeout(150); const o=[];
  for(const b of ['physio','scouting','academy','market']){ await K(`openBuilding('${b}')`); const n=b==='market'?1:b==='physio'?4:3; for(let k=1;k<=n;k++){ if(b!=='market') await tap('#bpBody .bdR[data-k="'+k+'"]'); await page.waitForTimeout(60); const f=await fit(); if(f.length) o.push(b+k+' '+f.join(' / ')); } if(b!=='market') await tap('#bpBody .bdR[data-k="1"]'); }
  ok(!o.length,w+'x'+h+': nothing cut off, on any level'+(o.length?'\n      '+o.join('\n      '):'')); }
await page.setViewportSize({width:844,height:390});
// taps
await K(`openBuilding('scouting')`); await tap('#bpBody .bdR[data-k="3"]'); ok(await T('#bpBody .bdH')==='Level 3'&&/BUILD LEVEL 2 FIRST/.test(await T('#bpBody .laBtn'))&&await page.$eval('#bpBody .laBtn',e=>e.disabled),'a later level: what comes first, not to press');
await tap('#bpBody .bdR[data-k="1"]'); ok(await tap('#bpBody [data-mg="goclub"]')&&await K('curBldg')==='club'&&await T('#bpTabs .on')==='Building','CLUBHOUSE 2 FIRST: to the clubhouse, its Building tab',await T('#bpTabs .on'));
for(const [b,cl,c] of [['physio',2,75000],['scouting',2,200000],['academy',3,400000]]){ await K(`(()=>{ const d=CAREER.data; d.lv.club=${cl}; d.budget=${c-1}; openBuilding('${b}'); return 1; })()`); const s=await page.$eval('#bpBody [data-mg="up"]',e=>[e.disabled,e.textContent,e.dataset.xpl||''].join('|')); 
  await K(`(()=>{ CAREER.data.budget=${c+5}; openBuilding('${b}'); return 1; })()`); const chip=await T('#bpChip'); const did=await tap('#bpBody [data-mg="up"]'); await page.waitForTimeout(80);
  ok(/^true\|BUILD · \$/.test(s)&&/Not enough budget/.test(s)&&chip==='NOT BUILT'&&did&&await K(`lvOf(CAREER.data,'${b}')`)===1&&await K('CAREER.data.budget')===5&&await page.$$eval('#bpTabs .bpTab',n=>n.length)>=3,b+': short of money, locked and says why; with it, BUILD puts it up, paid, and its tabs open',s+' '+chip+' '+did); }
// the phone
await K(`(()=>{ const d=CAREER.data; d.lv.market=0; d.story.phone=0; d.phase='league'; d.md=20; openBuilding('market'); return 1; })()`); ok(await T('#bpChip')==='WINDOW SHUT'&&!await page.$('#bpBody .laBtn'),'transfers: the window shut, nothing to press');
await K(`(()=>{ const d=CAREER.data; d.phase='summer'; d.md=0; d.story.phone=1; openBuilding('market'); return 1; })()`); ok(await T('#bpChip')==='RINGING'&&await tap('#bpBody [data-mg="answer"]'),'ringing: ANSWER'); await page.waitForTimeout(200);
ok(await page.evaluate(()=>document.getElementById('storyModal').classList.contains('on'))&&/THE CHAIRMAN/.test(await T('#storyModal')),'and the chairman’s on it',await T('#storyModal')); await tap('#storyModal [data-st="phone"]'); await page.waitForTimeout(100); await K(`openBuilding('market')`); ok(await K(`lvOf(CAREER.data,'market')`)===1&&await page.$$eval('#bpTabs .bpTab',n=>n.map(e=>e.textContent).join())==='Buy,Bids,Sell','GOT IT: transfers open');

process.exitCode = rep.finish();
await browser.close();
