// FOOTBALL CLASSIC, THE NEW PLAYSTYLES IN A CAREER FROM BEFORE THEM (v365): a career begun before v355 and v356 has none
// of their styles, since a man keeps the one he was made with. Opened now, some of the men at other clubs and without one
// take one up, once: every style about as common as in a career begun now, each man's rating, potential and wage as they
// were. Your men, the stars, a man on loan and anyone you've scouted or bid for stay as they are; so does a career that has
// the styles already. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-sty-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);

// --- a career begun now has them, and isn't touched ---------------------------------------------------------------------------------------
await K(`(()=>{ window.__S={ all:d=>[...Object.entries(d.world.clubs).flatMap(([id,c])=>(c.players||[]).map(p=>({p,g:c.euro?'e':c.tier}))),...d.world.free.map(p=>({p,g:1}))].filter(x=>x.p.role!=='GK'),
  snap:p=>JSON.stringify([p.style,p.subRole,p.at,p.cl,p.bs,p.ovr,p.pot,p.wage,p.hv,p.seed]) }; return 1; })()`);
const now = await K(`(()=>{ const d=JSON.parse(JSON.stringify(CAREER.data)), a=JSON.stringify(d.world); const flag=d.sty365; delete d.sty365; mgMigrate(d); return {flag,same:JSON.stringify(d.world)===a,again:d.sty365}; })()`);
ok(now.flag === true && now.same && now.again, 'a career begun now has the styles from the start, and opening it changes nobody, flag or no flag ' + JSON.stringify(now));

// --- one from before them ---------------------------------------------------------------------------------------------------------------------
const r = await K(`(()=>{ const S=window.__S, d=JSON.parse(JSON.stringify(CAREER.data)), N=new Set(STY_V355), OLD={DM:['ballwinner','deepcreator','anchor'],CM:['completemid','boxtobox','covermid','mezzala'],WM:['widemid','wideplaymaker'],WNG:['winger','paceywinger','invwinger'],STK:['complete','poacher','target','falsenine']};
  delete d.sty365; for(const p of [...S.all(d).map(x=>x.p),...d.roster]) if(N.has(p.style)&&!p.star){ const L=OLD[STYLES[p.style].sub]; mgRestyle(p,L[p.id%L.length]); }
  const base=S.all(d).filter(x=>!x.p.star).map(x=>x.p), cm=base.filter(p=>p.subRole==='CM'), held=cm.filter((p,i)=>i%5===0).slice(0,30);
  held.forEach((p,i)=>{ if(i%3===0) p.loan={from:'c1',until:d.season}; else if(i%3===1){ d.kn=d.kn||{}; d.kn[p.id]=1; } else (d.bids=d.bids||[]).push({id:900+i,pid:p.id,club:'c1',fee:1000,st:'wait',wk:0}); });
  const none=S.all(d).filter(x=>N.has(x.p.style)&&!x.p.star).length, was=new Map(S.all(d).map(x=>[x.p.id,S.snap(x.p)])), stars=S.all(d).filter(x=>x.p.star).map(x=>S.snap(x.p)).join(), mine=JSON.stringify(d.roster);
  const e=JSON.parse(JSON.stringify(d)); mgMigrate(d); mgMigrate(e); const after=JSON.stringify(d.world);
  const o={none,twice:JSON.stringify(e.world)===after,n:0,ovr:0,pot:0,wage:0,own:0,cl:0,bs:0,pace:0,rated:0,sub:0,off:[],news:d.news[0].t,mine:JSON.stringify(d.roster)===mine,stars:S.all(d).filter(x=>x.p.star).map(x=>S.snap(x.p)).join()===stars,
    held:held.every(p=>S.snap(p)===was.get(p.id)), heldNew:held.filter(p=>N.has(p.style)).length};
  for(const {p} of S.all(d)){ const q=JSON.parse(was.get(p.id)); if(q[0]===p.style){ if(S.snap(p)!==was.get(p.id)) o.own++; continue; } o.n++; if(!N.has(p.style)) o.own++;
    if(q[5]!==p.ovr) o.ovr++; if(q[6]!==p.pot) o.pot++; if(q[7]!==p.wage) o.wage++; if(q[1]!==p.subRole||STYLES[p.style].sub!==p.subRole) o.sub++; if(q[8]!==p.hv||q[9]!==p.seed) o.own++;
    const at=devUnpack(p.at), cl=devUnpack(p.cl), bs=devUnpack(p.bs); if(OUT_KEYS.some(k=>cl[k]<at[k])) o.cl++; if(OUT_KEYS.some(k=>bs[k]<at[k]||bs[k]>cl[k])) o.bs++; if(at.speed<PACE_MIN||at.acceleration<PACE_MIN) o.pace++; if(cwOverall(p.role,at,p.style)!==p.ovr) o.rated++; }
  // how many of each there are, against what there'd be: by group and position, to the man (the central midfielders, some of them left out here, only roughly)
  const G={}; for(const {p,g} of S.all(d)) if(!p.star) ((G[g]=G[g]||{})[p.subRole]=G[g][p.subRole]||[]).push(p.style);
  o.cnt={}; for(const g in G) for(const sub in G[g]) for(const k of SUB_STYLES[sub]) if(N.has(k)){ const c=G[g][sub].filter(s=>s===k).length, w=G[g][sub].length*STYLES[k].w/100; o.cnt[k]=(o.cnt[k]||0)+c; if(sub==='CM'){ o.cmN=(o.cmN||0)+c; o.cmW=(o.cmW||0)+w; } else if(Math.abs(c-w)>=1.001) o.off.push(g+' '+sub+' '+k+' '+c+' for '+w.toFixed(1)); }
  mgMigrate(d); o.once=JSON.stringify(d.world)===after; window.__D=d; return o; })()`);
info(r.n + ' men restyled; ' + Object.entries(r.cnt).map(([k, n]) => k + ' ' + n).join(', '));
ok(r.none === 0 && r.n > 90 && Object.keys(r.cnt).length === 16 && Object.values(r.cnt).every(n => n >= 2), 'a career from before them, with none, has all sixteen once it\'s opened (' + r.n + ' men)');
ok(r.off.length === 0 && r.cmN > r.cmW * .75 && r.cmN < r.cmW + 6, 'each as common as in a career begun now, division by division, to the man; the central midfielders, some of them left out, nearly (' + r.cmN + ' for ' + r.cmW.toFixed(1) + ') ' + JSON.stringify(r.off));
ok(!r.ovr && !r.pot && !r.wage && !r.rated && !r.sub, 'every one of them with the rating, potential, wage and position he had, rated by his new style ' + JSON.stringify([r.ovr, r.pot, r.wage, r.rated, r.sub]));
ok(!r.cl && !r.bs && !r.pace && !r.own, 'his ceiling and his best no lower than he is, his pace off its floor, who he is as it was; nobody else touched ' + JSON.stringify([r.cl, r.bs, r.pace, r.own]));
ok(r.mine && r.stars, 'your men and the stars as they were');
ok(r.held && r.heldNew === 0, 'a man on loan, one you\'ve scouted and one you\'ve bid for, as they were');
ok(r.twice && r.once, 'the same men every time it\'s opened, and only once');
ok(new RegExp('^New playstyles are in: ' + r.n + ' players').test(r.news), 'the news says so: ' + r.news);

// --- they're there to be found: Transfers' STYLE filter --------------------------------------------------------------------------------------
await K(`(()=>{ const d=window.__D; d.story={vet:2,kid:2,phone:2}; for(const id in d.world.clubs) CAREER.data.world.clubs[id]=d.world.clubs[id]; CAREER.data.world.free=d.world.free; CAREER.data.story=d.story; mgMarketOpen(CAREER.data); mgSave(CAREER.data); renderHub(); openBuilding('market'); return 1; })()`);
const styles = await K(`(()=>{ const out=new Set(); for(const t of [1,2,3,4]) for(const k of ['CM','WNG','DM']){ MGUI.tier=t; MGUI.sel=null; MGUI.laPo=k; MGUI.drop='laSty'; paintBuilding(); for(const b of document.querySelectorAll('#bpBody .laDdP[data-k="laSty"] .laDdO:not(:disabled) > b')) out.add(b.textContent.trim().toUpperCase()); } MGUI.drop=null; return [...out]; })()`);
ok(['HOLDING MIDFIELDER', 'WIDE FORWARD', 'COMPLETE DM', 'DOUBLE PIVOT'].every(s => styles.includes(s)), 'Transfers\' STYLE filter lists them (' + styles.length + ' styles)');

process.exitCode = rep.finish();
await browser.close();
