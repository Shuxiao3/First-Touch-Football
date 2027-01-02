// FOOTBALL CLASSIC, SKILL MOVES AND SKILL STARS (v276: the skill moves sheet's moves). What you draw on SKILL is read
// against the way your man is going -- the way he's running, else the way he's facing -- as a stick is in other football
// games, so a shape is the same move whichever way he's going on the pitch: a straight stroke anywhere in the half in front
// of him a KNOCK-ON (1 star), in the half behind him a DRAG-BACK (2), a sharp V back behind him and out the other side a V
// DRAG (2), an L to the side then on a CROQUETA (on then to the side: nothing), a circle a ROULETTE, an L back then to the
// side a DRAG TURN (3), a curl out to one side, round behind and out the other an ELASTICO (4), back then ahead a RAINBOW,
// ahead then back a SOMBRERO (5) -- the L and the circle at a sprint the SPRINT CROQUETA (4) and the SPRINT ROULETTE (5),
// his stars allowing. A tap on SKILL pops the ball up (BALL POP, 2) and, with it up in his reach, juggles it (JUGGLE, 3);
// the sombrero only off a ball popped up. A move above his stars doesn't happen. Each move from a run at a man 3 m in front
// of him (who leaves the ball alone): the knock-on along the grass the way drawn, out of his reach and run on to; the
// drag-back turned back; the V drag facing on, the ball behind him and out the other side; the drag turn dragged back and
// out to the side drawn; the croqueta across, slower than he came in, the sprint croqueta at nearly his sprint; the roulette
// -- the ball a little to the side he's going and then diagonally on, never out on the other side; him round it facing
// it, then in front of it with his back to the man, then out seven-eighths of the way round going diagonally away past
// him -- and the sprint roulette out of it at nearly his sprint; the elastico out to one side, back in to his feet and on
// past the man on the other, along the grass; the rainbow over both their heads; the ball pop up to about his waist and
// down by him; the juggle off a pop at his knee, up again -- and he has it again after. The sombrero, off a ball pop, with
// his back to a man 1.5 m behind him: over his own head and the man's, to drop past him, and he goes round him to it. A
// slide goes under a ball popped up above the knee, and wins it off his feet.
// HOLDING SKILL (not drawing): with the stick he strafes -- the way he faced kept, slower than running with it, slower again
// backing up; without it he shields -- his back to the man, quicker round at Off IQ 10 than at 1; a man at the ball's side
// can't nick it off a good dribbler shielding it (Dribbling and Ball control 10) and can off a poor one; and he's planted:
// a man leaning on him moves him less than he would off the stick, a strong shielder hardly at all.
// SKILL STARS: a ceiling drawn by position and the league his rating belongs in (five-stars rare and most of them the
// top league's wingers; a centre-back three at most; the lower leagues' defenders one or two), grown into by 19 to 23 and
// perhaps one of them lost in his thirties; in a new career's world, and its news when your man gains or loses one.
// THE SKILL MOVES PAGE: each move's drawing, drawn as a finger would, is read as that move; its clip (recorded from the
// game by tools/clips/record_skill_clips.cjs) is as old as the moves' code, ends with him on the ball, and shows the move.
// On a copy of the game that lets the test reach the moves and the stars, its frames stepped at a steady 60 a second.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={readSkill, skillFor, startSkill, mkSkill, stepSkill:dt=>skillStep(controlled,dt), cam:v=>{ camX=v; }, setSkill:s=>{ skill=s; }, skill:()=>skill, grade:()=>lastGrade, controlled:()=>controlled, players:()=>players, keepers:()=>keepers, ball:()=>ball, simNow:()=>simNow, atkOf, FW, YC, proj, screenDirToPitch, SKILL_STARS, SKILL_NAME, '
  + 'STAR_ODDS, starPot, starsAt, starLeague, careerStars, careerStarPot, entryStars, get SKILL_CLIPS(){ return SKILL_CLIPS; }, get SKILL_DRAWS(){ return SKILL_DRAWS; }, SKILL_KINDS, clipSig:()=>hashStr(String(mkSkill)+String(skillStep)+JSON.stringify(SKILL_PATH)), SKILL_SPRINT, SOLD_AFTER, BURST, runSpeedOf, readyShot:()=>{ shootHeld=true; shootCharge=0.3; windUp=windUp||{}; }, shotOn:()=>shootHeld, fakeShot, hold:()=>holdMode, skillTap, startSlide, SK_KNEE, sprintSpeedOf, press:()=>{ skillG={t0:simNow, pts:[{x:500,y:300}], mouse:false}; }, release:()=>{ skillG=null; holdMode=null; }, nickWindowOf, freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; oneTouch=null; ftAim=null; recvAuto=null; skill=null; skillCd=0; bpLate=null; }};\n  const LAB_TITLE=');
patch('  // ===== END MANAGER CAREER', '  window.__S={get d(){ return CAREER&&CAREER.data; }, careerStars, careerStarPot, starLeague, starsAt, natPos, mgAgeWorld, mgYouthIntake};\n  // ===== END MANAGER CAREER');
patch('  function checkOffsideTouch(t){\n', '  function checkOffsideTouch(t){\n    if(window.__noOffside) return false;\n');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick) return {ix:window.__stick.x, iy:window.__stick.y};\n');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-moves-')), 'classic.html');
writeFileSync(copy, src);

const browser = await chromium.launch();
const rep = reporter(), { ok, info } = rep;
const newPage = async () => { const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } }); await page.addInitScript(STAR);
  page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
  return page; };
const page = await newPage();
// every frame 1/60 s on, whoever asks for it (the game, and the scenes below): the same run every time
await page.addInitScript(() => { let vt = 0, q = [], armed = false;
  window.requestAnimationFrame = cb => { q.push(cb); if(!armed){ armed = true; setTimeout(() => { armed = false; vt += 1000 / 60; const run = q; q = []; for(const f of run) f(vt); }, 0); } return 0; }; });
await page.goto('file://' + copy); await page.waitForTimeout(700);
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
await page.evaluate(() => { window.__noOffside = true; });

// --- WHAT YOU DRAW: the shapes, drawn on the screen relative to the way he's going there ----------------------------
// u along his way on the screen, v across it (+ his right); `fx, fy` his way on the pitch
const SHAPES = `(() => {
  const seg = (pts, u0, v0, u1, v1) => { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 2.5); for(let i = 1; i <= n; i++) pts.push([u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n]); return pts; };   // (a point every 2.5 px, as a finger gives)
  const S = {};
  S.lineAhead = seg([[0, 0]], 0, 0, 40, 6, 8);
  S.lineAheadSide = seg([[0, 0]], 0, 0, 10, 40, 8);                 // (80 degrees off: still in the half in front of him)
  S.lineBackSide = seg([[0, 0]], 0, 0, -12, 40, 8);                 // (100 degrees off: in the half behind him)
  S.lineBack = seg([[0, 0]], 0, 0, -40, 5, 8);
  S.L = seg(seg([[0, 0]], 0, 0, 0, 35, 7), 0, 35, 35, 35, 7);           // (to his right, then on)
  S.Lback = seg(seg([[0, 0]], 0, 0, 35, 0, 7), 35, 0, 35, 35, 7);       // (on, then to his right: the croqueta's old L)
  S.circleCW = []; for(let i = 0; i <= 40; i++){ const t = i / 40 * Math.PI * 2.1; S.circleCW.push([25 * Math.sin(t), 25 - 25 * Math.cos(t)]); }
  S.twiceCW = []; for(let i = 0; i <= 80; i++){ const t = i / 80 * Math.PI * 3.8; S.twiceCW.push([25 * Math.sin(t), 25 - 25 * Math.cos(t)]); }   // (v389: twice round)
  S.loopLeft = seg([[-30, 0]], -30, 0, 0, 0); for(let i = 1; i <= 24; i++){ const t = i / 24 * Math.PI * 2; S.loopLeft.push([13 * Math.sin(t) + i / 4, -13 + 13 * Math.cos(t)]); } seg(S.loopLeft, 6, 0, 38, 0);   // (v389: a stroke ahead, a loop in it on his left)
  S.circleACW = []; for(let i = 0; i <= 40; i++){ const t = i / 40 * Math.PI * 2.1; S.circleACW.push([25 * Math.sin(t), -25 + 25 * Math.cos(t)]); }
  S.vRight = seg(seg([[25, 30]], 25, 30, -37, 0, 7), -37, 0, 25, -24, 8);   // (from his right, back behind him, out ahead on his left)
  S.vLeft = seg(seg([[25, -30]], 25, -30, -37, 0, 7), -37, 0, 25, 24, 8);
  S.turnRight = seg(seg([[32, 0]], 32, 0, -12, 1, 7), -12, 1, -12, 27, 8);   // (back, then out to his right)
  S.turnLeft = seg(seg([[32, 0]], 32, 0, -12, -1, 7), -12, -1, -12, -27, 8);
  S.turnLean = seg(seg([[0, 0]], 0, 0, -36, 25, 7), -36, 25, -19, 50, 8);   // (v279: a right angle whose back stroke leans 35 degrees to his right: the second stroke out to his right, 35 degrees ahead of across)
  S.turnLeanL = S.turnLean.map(([u, v]) => [u, -v]);
  S.turnWide = seg(seg([[0, 0]], 0, 0, -40, 0, 7), -40, 0, -40 + 0.5 * 32, 0.87 * 32, 8);   // (back, then out to his right at 120 degrees: too wide for a drag turn)
  S.curlRight = seg([[15, 6]], 15, 6, 15, 25); for(let i = 1; i <= 30; i++){ const t = i / 30 * Math.PI * 1.15; S.curlRight.push([-9 + 24 * Math.cos(t), 25 * Math.cos(t * 0.87)]); }   // (out to his right, round behind him, out on his left)
  S.curlLeft = S.curlRight.map(([u, v]) => [u, -v]);   // (the elastico till v279: nothing now)
  S.sRight = []; for(let i = 0; i <= 40; i++){ const t = i / 40; S.sRight.push([-35 + 70 * t, 14 * Math.sin(2 * Math.PI * t)]); }   // (v280: an S ahead, out to his right, then across to his left)
  S.sLeft = S.sRight.map(([u, v]) => [u, -v]);
  S.sLetter = []; for(let i = 0; i <= 24; i++){ const t = i / 24 * Math.PI; S.sLetter.push([15 - 15 * Math.cos(t), 15 * Math.sin(t)]); }   // (round, as the letter: a half circle to his right, one to his left)
  for(let i = 1; i <= 24; i++){ const t = i / 24 * Math.PI; S.sLetter.push([45 - 15 * Math.cos(t), -15 * Math.sin(t)]); }
  S.lineWobble = []; for(let i = 0; i <= 18; i++){ const t = i / 18; S.lineWobble.push([45 * t, 3 * Math.sin(4 * Math.PI * t)]); }   // (a stroke ahead, a finger's wobble in it)
  S.backAhead = seg(seg([[0, 0]], 0, 0, -35, 0, 7), -35, 0, 5, 4, 8);
  S.backAheadPop = S.backAhead; S.backAheadOut = seg(seg([[0, 0]], 0, 0, -35, 0, 7), -35, 0, 5, 15, 8);   // (v387: straight back and ahead is the heel to heel; the same a little open, the V drag)
  S.arc200 = []; for(let i = 0; i <= 30; i++){ const t = i / 30 * Math.PI * 200 / 180; S.arc200.push([25 * Math.sin(t), 25 - 25 * Math.cos(t)]); }   // (v386: little more than half a circle, open)
  S.vWide = seg(seg([[0, 0]], 0, 0, -36, 12, 7), -36, 12, 0, 44, 8).map(([u, v]) => [u, v]);   // (v386: back, then on ahead and out: 120 degrees)
  S.vRound = S.vRight.map((q, i, a) => { let u = 0, v = 0, n = 0; for(let j = -4; j <= 4; j++){ const k = a[Math.max(0, Math.min(a.length - 1, i + j))]; u += k[0]; v += k[1]; n++; } return [u / n, v / n]; });   // (v386: its corner rounded)
  S.aheadBack = seg(seg([[0, 0]], 0, 0, 35, 0, 7), 35, 0, -5, 4, 8); S.aheadBackPop = S.aheadBack;
  S.chopRight = seg(seg([[0, 0]], 0, 0, 34, 0), 34, 0, 8, 23);         // (v387: ahead, then back and out to his right)
  S.chopLeft = S.chopRight.map(([u, v]) => [u, -v]);
  S.tripleRight = []; for(let i = 0; i <= 45; i++){ const t = i / 45; S.tripleRight.push([-40 + 80 * t, 11 * Math.sin(3 * Math.PI * t)]); }   // (v387: an S with one more bend: out to his right, his left, his right)
  S.tripleLeft = S.tripleRight.map(([u, v]) => [u, -v]); S.leftRight = seg(seg([[0, 0]], 0, 0, 4, -35, 7), 4, -35, 8, 5, 8);
  S.rightLeft = seg(seg([[0, 0]], 0, 0, 4, 35, 7), 4, 35, 8, -5, 8);   // (out to one side and straight back: the step-over, v387)
  return S; })()`;
// the shape drawn for a man running (or standing) facing f on the pitch: canvas px
const DRAW = `((T, p, f, name) => { const a = T.proj(p.x, p.y), b = T.proj(p.x + f.x * 20, p.y + f.y * 20), l = Math.hypot(b.x - a.x, b.y - a.y),
  F = { x: (b.x - a.x) / l, y: (b.y - a.y) / l }, R = { x: -F.y, y: F.x };
  return window.__SH[name].map(([u, v]) => ({ x: 500 + F.x * u + R.x * v, y: 400 + F.y * u + R.y * v })); })`;
await page.evaluate(`window.__SH = ${SHAPES}; window.__DRAW = ${DRAW};`);

const gest = await page.evaluate(() => { const T = window.__T, p = T.controlled(), out = {}, keep = { x: p.x, y: p.y };
  for(const q of T.players()) if(q !== p){ q.x = 40; q.y = 40; q.vx = q.vy = 0; }   // (v389: nobody by him: a stroke at a man is a nutmeg)
  p.stars = 5; p.x = T.FW / 2; p.y = T.YC; T.cam(p.x);   // (the camera on him: off to one side, the way a stroke shows on the pitch leans)
  for(const [fx, fy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
    const f = { x: fx, y: fy }, right = { x: -fy, y: fx }, key = fx > 0 ? 'E' : fx < 0 ? 'W' : fy > 0 ? 'S' : 'N';
    p.vx = fx * 150; p.vy = fy * 150; p.facing = { x: fx, y: fy };
    for(const name of Object.keys(window.__SH)){ const pop = /Pop$/.test(name), B = T.ball(), was = [B.ownedBy, B.popBy, B.popKind], wz = B.z; if(pop){ B.ownedBy = null; B.popBy = p; B.popKind = name === 'backAheadPop' ? 'bpop' : 'pop'; B.x = p.x; B.y = p.y; B.z = name === 'backAheadPop' ? 0 : T.SK_KNEE; }   // (v386: the rainbow's only read with the ball up off his back pop)
      const g = T.readSkill(window.__DRAW(T, p, f, name)), m = g && T.skillFor(p, g);
      out[key + ' ' + name] = !m ? null : { g: g.kind, kind: m.kind, side: m.side, sense: m.sense,
        ahead: m.d ? +(m.d.x * fx + m.d.y * fy).toFixed(2) : null, across: m.d ? +(m.d.x * right.x + m.d.y * right.y).toFixed(2) : null }; [B.ownedBy, B.popBy, B.popKind] = was; B.z = wz; } }
  // standing still, it's the way he faces; and the same stroke on the screen, one way and the other
  p.vx = p.vy = 0; p.facing = { x: 1, y: 0 }; const stroke = window.__DRAW(T, p, { x: 1, y: 0 }, 'lineAhead');
  out.standing = (T.skillFor(p, T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'lineBack'))) || {}).kind;
  p.vx = 150; out.strokeGoingThatWay = (T.skillFor(p, T.readSkill(stroke)) || {}).kind;
  p.vx = -150; p.facing = { x: -1, y: 0 }; out.strokeGoingTheOther = (T.skillFor(p, T.readSkill(stroke)) || {}).kind;
  // wherever he is on the screen (the camera off to one side of him), the way he's going there is his way on the pitch
  let worst = 0; for(const [x, y] of [[T.FW * 0.2, T.YC * 0.4], [T.FW * 0.8, T.YC * 1.6], [T.FW / 2, T.YC]]) for(let a = 0; a < 8; a++){
    const f = { x: Math.cos(a * Math.PI / 4), y: Math.sin(a * Math.PI / 4) }, s0 = T.proj(x, y), s1 = T.proj(x + f.x * 4, y + f.y * 4), u = T.screenDirToPitch(s1.x - s0.x, s1.y - s0.y, y, x);
    worst = Math.max(worst, Math.acos(Math.min(1, u.x * f.x + u.y * f.y)) * 57.3); }
  out.worst = +worst.toFixed(2);
  p.vx = p.vy = 0; p.x = keep.x; p.y = keep.y; return out; });
const W = ['E', 'W', 'S', 'N'], all = (name, test) => W.every(w => gest[w + ' ' + name] && test(gest[w + ' ' + name]));
const show = name => W.map(w => { const m = gest[w + ' ' + name]; return w + ':' + (m ? m.kind + (m.ahead != null ? '(' + m.ahead + ',' + m.across + ')' : '') + (m.side ? ' side ' + m.side : '') + (m.sense ? ' sense ' + m.sense : '') : '-'); }).join(' ');
info('running east, west, south and north: ' + Object.keys(gest).filter(k => k.startsWith('E ')).map(k => k.slice(2) + ' ' + show(k.slice(2))).join(' | '));
ok(all('lineAhead', m => m.kind === 'knock' && m.ahead > 0.85) && all('lineAheadSide', m => m.kind === 'knock' && m.ahead >= 0 && m.across > 0.6),
  'a stroke in the half in front of him is a KNOCK-ON, that way (straight on, or 80 degrees off to his right), whichever way he\'s going: ' + show('lineAheadSide'));
ok(all('lineBack', m => m.kind === 'dragback' && m.ahead < -0.9) && all('lineBackSide', m => m.kind === 'dragback' && m.ahead < 0 && m.across > 0.5),
  'a stroke in the half behind him is a DRAG-BACK, that way: ' + show('lineBackSide'));
ok(all('L', m => m.kind === 'croq' && m.across > 0.8) && all('Lback', m => m.kind === 'mcgeady' && m.side === 1), 'an L to the side then on is a CROQUETA, to the side it starts: ' + show('L') + '; on then to the side, a MCGEADY SPIN out to that side (v387): ' + show('Lback'));
ok(all('circleCW', m => m.kind === 'spin' && m.sense === 1) && all('circleACW', m => m.kind === 'spin' && m.sense === -1), 'a circle is a ROULETTE, round the way it was drawn: ' + show('circleCW'));
ok(all('vRight', m => m.kind === 'vdrag' && m.side === -1) && all('vLeft', m => m.kind === 'vdrag' && m.side === 1), 'a sharp V back behind him and out ahead the other side is a V DRAG, out the side it ends on: ' + show('vRight') + ' / ' + show('vLeft'));
ok(all('turnRight', m => m.kind === 'dragturn' && m.across > 0.8) && all('turnLeft', m => m.kind === 'dragturn' && m.across < -0.8), 'a right angle, back then to the side, is a DRAG TURN, out that way: ' + show('turnRight'));
ok(all('turnLean', m => m.kind === 'dragturn' && m.across > 0.75) && all('turnLeanL', m => m.kind === 'dragturn' && m.across < -0.75) && W.every(w => !gest[w + ' turnWide'] || gest[w + ' turnWide'].kind !== 'dragturn'),
  'a right angle whose back stroke leans is still a DRAG TURN (not a V drag), out the way drawn: ' + show('turnLean') + ' / ' + show('turnLeanL') + '; a corner of 120 degrees is not: ' + show('turnWide'));
ok(all('sRight', m => m.kind === 'elastico' && m.side === -1) && all('sLeft', m => m.kind === 'elastico' && m.side === 1) && all('sLetter', m => m.kind === 'elastico' && m.side === -1),
  'an S, out to one side then across to the other, is an ELASTICO, out the side it swings to last (a lazy S or one round as the letter): ' + show('sRight') + ' / ' + show('sLeft') + ' / ' + show('sLetter') + ' (v280)');
ok(W.every(w => !gest[w + ' curlRight'] && !gest[w + ' curlLeft']) && all('lineWobble', m => m.kind === 'knock' && m.ahead > 0.9),
  'a curl out to one side and round behind (the elastico till v279) is nothing now, so a roulette not quite closed is never an elastico; a stroke ahead with a wobble in it still a KNOCK-ON: ' + show('curlRight') + ' / ' + show('lineWobble') + ' (v280)');
ok(all('arc200', m => m.kind === 'spin' && m.sense === 1), 'a roulette needn\'t be closed: 200 degrees of a circle will do: ' + show('arc200') + ' (v386)');
ok(all('vWide', m => m.kind === 'vdrag') && all('vRound', m => m.kind === 'vdrag' && m.side === -1) && all('backAheadOut', m => m.kind === 'vdrag' && m.side === 1), 'a V however drawn is a V DRAG: open, its corner rounded, or straight back and out again: ' + show('vWide') + ' / ' + show('vRound') + ' / ' + show('backAheadOut') + ' (v386)');
ok(all('backAhead', m => m.kind === 'heel'), 'straight back, then ahead, is a HEEL TO HEEL: ' + show('backAhead') + ' (v387)');
ok(all('chopRight', m => m.kind === 'chop' && m.side === 1) && all('chopLeft', m => m.kind === 'chop' && m.side === -1), 'ahead, then back and out to one side, is a CHOP, out that side: ' + show('chopRight') + ' / ' + show('chopLeft') + ' (v387)');
ok(all('rightLeft', m => m.kind === 'stepover' && m.side === -1) && all('leftRight', m => m.kind === 'stepover' && m.side === 1), 'out to one side and back is a STEP-OVER, and he leaves the other way: ' + show('rightLeft') + ' / ' + show('leftRight') + ' (v387)');
ok(all('tripleRight', m => m.kind === 'triple' && m.side === 1) && all('tripleLeft', m => m.kind === 'triple' && m.side === -1), 'an S with one more bend is a TRIPLE ELASTICO, out the side of its last: ' + show('tripleRight') + ' / ' + show('tripleLeft') + ' (v387)');
ok(all('backAheadPop', m => m.kind === 'rainbow') && all('aheadBackPop', m => m.kind === 'sombrero'), 'back then ahead again, the ball up off his back pop, is a RAINBOW, ahead then back, the ball up, a SOMBRERO: ' + show('aheadBackPop'));
ok(gest.worst < 1, 'a way on the screen is read back as the way on the pitch it shows, the camera off to one side of him or not (out by ' + gest.worst + ' degrees at worst)');
ok(gest.standing === 'dragback' && gest.strokeGoingThatWay === 'knock' && gest.strokeGoingTheOther === 'dragback',
  'standing, it\'s the way he faces; the same stroke on the screen is a knock-on going that way and a drag-back going the other (' + gest.strokeGoingThatWay + ', ' + gest.strokeGoingTheOther + ')');

// --- HIS STARS: a move above them doesn't happen -------------------------------------------------------------------
// (the sprint croqueta and the sprint roulette drawn at a sprint; the ball pop and the juggle a tap; the sombrero off a pop)
const gate = await page.evaluate(() => { const T = window.__T, p = T.controlled(), b = T.ball(), out = {};
  const shape = { dspin: 'twiceCW', hocus: 'loopLeft', rabona: 'lineBack', tornado: 'circleCW', bhnut: 'lineBack', knock: 'lineAhead', dragback: 'lineBack', vdrag: 'vRight', croq: 'L', spin: 'circleCW', dragturn: 'turnRight', scroq: 'L', elastico: 'sRight', rainbow: 'backAhead', sombrero: 'aheadBack', sspin: 'circleCW',
    stepover: 'rightLeft', sstep: 'rightLeft', chop: 'chopRight', schop: 'chopRight', nutmeg: 'lineAhead', mcgeady: 'Lback', smcgeady: 'Lback', heel: 'backAhead', sheel: 'backAhead', triple: 'tripleRight', selastico: 'sRight', fake: 'lineAheadSide', sfake: 'lineAheadSide' };   // (v387)
  const foe = T.players().find(q => q.team !== p.team), foeAt = { x: foe.x, y: foe.y };
  const set = (st, kind) => { T.freeze(); p.state = 'normal'; p.stars = st; p.x = T.FW / 2; p.y = T.YC; p.facing = { x: 1, y: 0 }; p.noTouchT = 0;
    const fast = !!T.SKILL_SPRINT[kind]; p.sprint = fast; p.vx = fast ? T.sprintSpeedOf(p) * 0.97 : 150; p.vy = 0; if(kind === 'nutmeg' || kind === 'bhnut'){ foe.x = p.x + (kind === 'nutmeg' ? 45 : -45); foe.y = p.y; foe.state = 'normal'; } else { foe.x = foeAt.x; foe.y = foeAt.y; }   // (v387: the nutmeg's a stroke at a man; v389: behind him, the back-heel nutmeg)
    b.ownedBy = p; b.x = p.x + 14; b.y = p.y; b.z = 0; b.vz = 0; b.vx = p.vx; b.vy = 0; b.popBy = null; b.dribbler = null; b.dribbleGrace = 0;
    if(kind === 'sombrero' || kind === 'juggle' || kind === 'rainbow' || kind === 'tornado' || kind === 'seal'){ b.ownedBy = null; b.dribbler = p; b.dribbleGrace = 1; b.popBy = p; b.popKind = kind === 'rainbow' ? 'bpop' : 'pop'; b.z = T.SK_KNEE; b.vz = -20; if(kind === 'rainbow') b.x = p.x - 10; } };   // (popped up, at his knee; v279: the rainbow's back-popped, behind him)
  for(const [kind, need] of Object.entries(T.SKILL_STARS)) for(const st of [need - 1, need]){ if(st < 1 || kind === 'shield' || kind === 'seal' || kind === 'touch') continue;   // (v389: the seal dribble's a hold, not a drawing: classic-fivestars)
    set(st, kind);
    const did = kind === 'fake' || kind === 'sfake' || kind === 'rabona' ? (T.readyShot(), T.fakeShot(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, shape[kind])))) : kind === 'pop' || kind === 'juggle' ? T.skillTap() : kind === 'bpop' ? (T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'lineBack'))), T.skillTap())   // (v279: a tap as he drags it back)
      : T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, shape[kind]))), sk = T.skill();
    out[kind + st] = { did, kind: sk && sk.kind, grade: T.grade(), side: sk && sk.s }; if(kind === 'fake') out.fakeShotOn = out.fakeShotOn || {}, out.fakeShotOn[st] = T.shotOn(); T.freeze(); }
  foe.x = foeAt.x; foe.y = foeAt.y;
  // below the sprint moves' stars, at a sprint: the ordinary croqueta and roulette; the sombrero shape with the ball on the grass: nothing
  set(3, 'scroq'); T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'L'))); out.croqAtSprint3 = T.skill() && T.skill().kind;
  set(4, 'sspin'); T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'circleCW'))); out.spinAtSprint4 = T.skill() && T.skill().kind;
  set(5, 'croq'); out.sombGround = T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'aheadBack'))); out.sombGroundKind = T.skill() && T.skill().kind;
  set(5, 'croq'); out.rbGround = T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'backAhead'))); out.rbGroundKind = T.skill() && T.skill().kind;   // (v386: the rainbow's stroke on the grass, the heel to heel, v387; v279: off a ball pop, nothing)
  set(5, 'juggle'); out.rbPop = T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'backAhead'))); out.rbPopGrade = T.grade();
  set(4, 'dragback'); T.startSkill(T.readSkill(window.__DRAW(T, p, { x: 1, y: 0 }, 'lineBack'))); for(let i = 0; i < 60 && T.skill(); i++) T.stepSkill(1 / 60);   // (and a tap just after the drag-back: still the back pop)
  out.lateTap = T.skillTap() && T.skill() && T.skill().kind;
  T.freeze(); p.sprint = false; p.stars = 5; return out; });
const SH1 = await page.evaluate(() => window.__T.SKILL_STARS.shield);
const needs = { knock: 1, dragback: 2, vdrag: 2, pop: 2, croq: 3, spin: 3, dragturn: 3, juggle: 3, scroq: 4, elastico: 4, bpop: 4, rainbow: 5, sombrero: 5, sspin: 5,
  stepover: 2, fake: 2, chop: 3, nutmeg: 3, mcgeady: 3, heel: 3, schop: 4, sstep: 4, sfake: 4, sheel: 4, triple: 5, selastico: 5, smcgeady: 5, dspin: 5, hocus: 5, rabona: 5, tornado: 5, bhnut: 5 };   // (v387; v388: new levels for the McGeady, heel to heel and sprint fake shot)
const ordinary = { scroq: 'croq', sspin: 'spin', sfake: 'fake', schop: 'chop', sstep: 'stepover', selastico: 'elastico', smcgeady: 'mcgeady', sheel: 'heel', triple: 'elastico', heel: 'vdrag', nutmeg: 'knock', dspin: 'spin', hocus: 'spin', rabona: 'fake', bhnut: 'dragback' };   // (a star short at a sprint: the ordinary one, see below)
const gateOK = Object.entries(needs).every(([k, n]) => gate[k + n].did && gate[k + n].kind === k
  && (n === 1 || (ordinary[k] ? gate[k + (n - 1)].kind === ordinary[k] : !gate[k + (n - 1)].did && /★ ONLY$/.test(gate[k + (n - 1)].grade))));
info('not as they should be: ' + Object.entries(needs).filter(([k, n]) => !(gate[k + n].did && gate[k + n].kind === k && (n === 1 || (ordinary[k] ? gate[k + (n - 1)].kind === ordinary[k] : !gate[k + (n - 1)].did)))).map(([k, n]) => k + ' ' + JSON.stringify([gate[k + (n - 1)], gate[k + n]])).join(' ') || 'none');
info(Object.entries(gate).map(([k, v]) => k + ':' + (v && typeof v === 'object' ? (v.did ? 'yes' : 'no (' + v.grade + ')') : v)).join(' '));
ok(gateOK, 'every move needs its stars: the knock-on 1; the drag-back, V drag and ball pop 2; the croqueta, roulette, drag turn and juggle 3; the sprint croqueta, elastico and back pop 4; the rainbow, sombrero and sprint roulette 5 -- and (v387) the step-over and fake shot 2, the chop, nutmeg, McGeady spin and heel to heel 3, the triple elastico 5, their sprint versions one or two more (v388); the double roulette, hocus pocus, rabona fake, tornado and back-heel nutmeg 5 (v389), one short the roulette, fake shot and drag-back (one short: "' + gate.rainbow4.grade + '", "' + gate.bpop3.grade + '")');
ok(gate.croqAtSprint3 === 'croq' && gate.spinAtSprint4 === 'spin', 'at a sprint, below the sprint move\'s stars, the L and the circle are the ordinary croqueta and roulette (' + gate.croqAtSprint3 + ', ' + gate.spinAtSprint4 + ')');
ok(gate.sombGround && gate.sombGroundKind === 'chop', 'the sombrero\'s stroke with the ball on the grass is a chop (v387; nothing till then)');
ok(gate.fakeShotOn[1] === true && gate.fakeShotOn[2] === false, 'the fake shot calls the shot off -- and under its stars the shot is still on (v387)');
ok(gate.rbGround && gate.rbGroundKind === 'heel' && !gate.rbPop && /BACK POP FIRST/.test(gate.rbPopGrade), 'the rainbow\'s stroke with the ball on the grass is a heel to heel (v387), and off a ball pop nothing, "' + gate.rbPopGrade + '" (v279: only off a back pop)');
ok(gate.lateTap === 'bpop', 'a tap just after the drag-back is still the back pop (' + gate.lateTap + ')');
ok(SH1 === 1, 'the shield is a one-star move, so every man has it (' + SH1 + ')');

// --- EACH MOVE, from a run at a man 3 m in front of him who leaves the ball alone ----------------------------------
// where he and the ball are after it (along his run, across it: + his right), which way he faces, how high it went; the
// move's own frames (sk). back: standing still with his back to the man, 1.5 m behind him
const scene = (kind, o) => page.evaluate(({ kind, o }) => new Promise(res => { const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0];
  T.freeze(); window.__stick = null;
  for(const q of T.players()) if(q !== p){ q.x = T.FW / 2 - atk * 400; q.y = 60; q.vx = q.vy = 0; }
  for(const k of T.keepers()) k.y = 30;
  const DX = o.back ? -34 : o.noDef ? 600 : 70;   // (the ball pop and the juggle: nobody in his way -- the pop against a slide is below)
  p.x = T.FW / 2; p.y = T.YC; p.vx = o.back ? 0 : atk * (o.sprint ? T.sprintSpeedOf(p) * 0.97 : 150); p.vy = 0; p.facing = { x: atk, y: 0 }; p.stars = 5; p.state = 'normal'; p.noTouchT = 0; p.skill = null; p.stamina = 1; p.sprint = !!o.sprint;
  Object.assign(p.stats, { speed: 7, acceleration: 8, agility: 8.5, ballControl: 9, dribbling: 6.5, offIQ: 9.5 });   // (v144: the man the moves were measured on -- a box-to-box midfielder of the exhibition side's, whoever's in his place now: the side's men change with the types)
  d.x = p.x + atk * DX; d.y = p.y + 6; d.vx = d.vy = 0; d.state = 'normal'; d.noTouchT = 99; d.tackleCd = 99;   // (nor slides in)
  b.ownedBy = p; b.x = p.x + atk * 14; b.y = p.y; b.z = 0; b.vx = p.vx; b.vy = 0; b.vz = 0; b.lob = null; b.thru = null; b.dribbler = null; b.dribbleGrace = 0; b.intendedRcv = null; b.curveSpinT = 0; b.popBy = null;
  const mk = it => { const m = { kind: it.kind }; if(it.d) m.d = { x: it.d[0] * atk, y: it.d[1] * atk }; if(it.sense) m.sense = it.sense; if(it.side) m.side = it.side;
    T.setSkill(T.mkSkill(p, m)); b.ownedBy = p; b.popBy = null; };
  const seq = o.seq || [{ kind, d: o.d, sense: o.sense, side: o.side }]; let si = 1; mk(seq[0]);   // (v276: the juggle and the sombrero off a ball pop first)
  const sp0 = Math.round(Math.hypot(p.vx, p.vy)), x0 = p.x, y0 = p.y, t0 = T.simNow(), rel = (x, y) => [Math.round((x - x0) * atk), Math.round((y - y0) * atk)];
  let top = 0, end = null, passed = null, sep = 0, land = null, peaks = 0, up = false, atZ = null, behindUp = null; const path = [], sk = [];
  window.__stick = o.go ? { x: o.go[0] * atk, y: o.go[1] * atk } : null;
  (function tick(){ const t = T.simNow() - t0; top = Math.max(top, b.z); d.x = x0 + atk * DX; d.y = y0 + 6; d.vx = d.vy = 0; d.noTouchT = 99; d.tackleCd = 99;
    if(b.vz > 20 && b.z >= 6){ if(!up && behindUp == null) behindUp = Math.round(((b.x - p.x) * p.facing.x + (b.y - p.y) * p.facing.y)); up = true; } else if(up && b.vz < 0){ up = false; peaks++; }   // (how many times it's gone up, past 6 px, and come down; v279: the first time, how far ahead of him -- behind, the back pop)
    if(si < seq.length && !T.skill()){ const it = seq[si];
      if(it.when === 'knee' ? !b.ownedBy && b.vz < 0 && b.z <= T.SK_KNEE + 1 : !b.ownedBy && b.z > 10 && b.vz < 40){ atZ = +b.z.toFixed(1); mk(it); si++; } }
    const face = Math.round(Math.atan2(p.facing.y * atk, p.facing.x * atk) * 57.3);
    if(!end && !T.skill() && si >= seq.length) end = { t: +t.toFixed(2), face, loose: !b.ownedBy, ball: rel(b.x, b.y), sp: Math.round(Math.hypot(p.vx, p.vy)) };
    const pm = rel(p.x, p.y), bm = rel(b.x, b.y); path.push({ man: pm, ball: bm, z: Math.round(b.z) });
    if(T.skill()) sk.push({ man: pm, ball: bm, face }); else sep = Math.max(sep, Math.round(Math.hypot(b.x - p.x, b.y - p.y)));
    if(land == null && end && top > 20 && b.z <= 0) land = bm;                            // (where a ball in the air first comes down)
    if(passed == null && pm[0] >= 70) passed = pm[1];                                     // (his side as he goes by the man)
    if(t < (o.T || 1.4)) return requestAnimationFrame(tick);
    const ballBy = path.find(s => s.ball[0] >= 70), over = x => { const q = path.find(s => s.ball[0] <= x); return q ? q.z : null; };
    window.__stick = null; p.sprint = false;
    res({ end, sp0, peaks, atZ, man: rel(p.x, p.y), ball: rel(b.x, b.y), top: Math.round(top), has: b.ownedBy === p, near: Math.round(Math.hypot(b.x - p.x, b.y - p.y)), passed, sep, land, sk,
      behindUp, overHim: o.back ? over(0) : null, overMan: o.back ? over(DX) : null, ballBy: ballBy && { across: ballBy.ball[1], z: ballBy.z } }); })(); }), { kind, o });
const mv = {};
for(const [key, kind, o] of [['knock', 'knock', { d: [0.6, -0.8] }], ['dragback', 'dragback', { d: [-0.9, 0.4] }], ['croq', 'croq', { d: [0, 1] }], ['spinCW', 'spin', { sense: 1 }], ['spinACW', 'spin', { sense: -1 }],
  ['vdrag', 'vdrag', { side: -1 }], ['dragturn', 'dragturn', { d: [0, 1], go: [0, 1] }], ['scroq', 'scroq', { d: [0, 1], sprint: true }], ['sspin', 'sspin', { sense: 1, sprint: true }],
  ['rainbow', 'rainbow', { T: 2.4, seq: [{ kind: 'bpop' }, { kind: 'rainbow', when: 'top' }] }], ['rainbowCPU', 'rainbow', {}], ['bpop', 'bpop', { noDef: true, T: 1.6 }], ['sombrero', 'sombrero', { back: true, T: 2.2, seq: [{ kind: 'pop' }, { kind: 'sombrero', side: 1, when: 'top' }] }], ['elastico', 'elastico', { side: -1 }],
  ['pop', 'pop', { go: [1, 0], noDef: true }], ['juggle', 'juggle', { go: [1, 0], noDef: true, T: 1.8, seq: [{ kind: 'pop' }, { kind: 'juggle', when: 'knee' }] }]]) mv[key] = await scene(kind, o);
for(const [k, r] of Object.entries(mv)) info(k + ': ' + JSON.stringify({ ...r, sk: undefined }));
const got = r => r.has || r.near < 30;
ok(mv.knock.end.t <= 0.15 && mv.knock.top <= 3 && mv.knock.end.loose && mv.knock.sep >= 50 && mv.knock.ball[1] <= -20 && mv.knock.ball[0] >= 20 && got(mv.knock),
  'KNOCK-ON: over in ' + mv.knock.end.t + ' s, the ball along the grass (' + mv.knock.top + ' px up at most) the way drawn, ' + mv.knock.sep + ' px off him at most, and he runs on to it');
ok(Math.abs(mv.dragback.end.face) >= 120 && mv.dragback.ball[0] < mv.dragback.man[0] && mv.dragback.has, 'DRAG-BACK: he turns back with it (facing ' + mv.dragback.end.face + ' degrees), the ball behind where he was going');
ok(mv.croq.man[1] >= 30 && Math.abs(mv.croq.end.face) <= 5 && mv.croq.has && mv.croq.end.sp <= 0.8 * mv.croq.sp0,
  'CROQUETA: across the way the L went (' + mv.croq.man[1] + ' px), still facing on -- and he slows for it (v387: less, the better he is): out at ' + mv.croq.end.sp + ' px/s, in at ' + mv.croq.sp0);
ok(mv.scroq.man[1] >= 30 && Math.abs(mv.scroq.end.face) <= 5 && mv.scroq.has && mv.scroq.end.sp >= 0.9 * mv.scroq.sp0 && mv.scroq.sp0 > 170,
  'SPRINT CROQUETA: across the same (' + mv.scroq.man[1] + ' px), at a sprint, and hardly any of it lost: out at ' + mv.scroq.end.sp + ' px/s, in at ' + mv.scroq.sp0);
ok(mv.spinCW.end.face <= -20 && mv.spinCW.end.face >= -70 && mv.spinCW.man[1] <= -30 && mv.spinACW.end.face >= 20 && mv.spinACW.end.face <= 70 && mv.spinACW.man[1] >= 30 && mv.spinCW.has && mv.spinACW.has,
  'ROULETTE: out of the spin seven-eighths of the way round, going diagonally away past the man -- clockwise to his left (facing ' + mv.spinCW.end.face + ', ' + mv.spinCW.man[1] + ' px across), anticlockwise to his right (' + mv.spinACW.end.face + ', ' + mv.spinACW.man[1] + ' px)');
// the roulette's own frames: the ball and him, the clockwise one to his left (s -1) and the other to his right (+1)
const rlt = (r, s) => { const q = r.sk, at = deg => q.reduce((b, x) => Math.abs(Math.abs(x.face) - deg) < Math.abs(Math.abs(b.face) - deg) ? x : b, q[0]);
  const wrong = Math.max(...q.map(x => -s * x.ball[1])), qu = at(90), ha = at(180), first = q.find(x => s * x.ball[1] >= 6);
  return { wrong, quarter: { face: qu.face, manOff: s * (qu.man[1] - qu.ball[1]) }, half: { face: ha.face, ahead: ha.man[0] - ha.ball[0] }, firstWay: first ? first.ball[0] : null }; };
const rCW = rlt(mv.spinCW, -1), rACW = rlt(mv.spinACW, 1);
info('the roulette, clockwise: ' + JSON.stringify(rCW) + ' | anticlockwise: ' + JSON.stringify(rACW));
ok([rCW, rACW].every(r => r.wrong <= 3 && r.firstWay != null && r.firstWay <= 25),
  'ROULETTE: the ball goes a little to the side he\'s going first, then diagonally on -- never out on the other side, where the man is (' + rCW.wrong + ' / ' + rACW.wrong + ' px at most that way)');
ok([rCW, rACW].every(r => r.quarter.manOff >= 12 && Math.abs(r.quarter.face) >= 70 && Math.abs(r.quarter.face) <= 110 && r.half.ahead >= 12 && Math.abs(r.half.face) >= 160),
  'ROULETTE: he goes round it facing it -- a quarter of the way round he\'s to that side of the ball (' + rCW.quarter.manOff + ' px), facing it -- then in front of it with his back to the man (' + rCW.half.ahead + ' px ahead of it, facing ' + rCW.half.face + ')');
ok(mv.sspin.end.face <= -20 && mv.sspin.end.face >= -70 && mv.sspin.end.sp >= 0.85 * mv.sspin.sp0 && mv.spinCW.end.sp <= 0.8 * Math.max(150, mv.spinCW.sp0) && mv.sspin.has,
  'SPRINT ROULETTE: out of it diagonally as the roulette (facing ' + mv.sspin.end.face + '), at nearly his sprint (' + mv.sspin.end.sp + ' px/s of ' + mv.sspin.sp0 + '); the roulette slows him (' + mv.spinCW.end.sp + ' px/s)');
// the V drag's own frames: facing on all the while; the ball shown to his right (where the V starts), behind him, then out on his left
{ const q = mv.vdrag.sk, faceOn = q.every(x => Math.abs(x.face) <= 5), right = Math.max(...q.map(x => x.ball[1] - x.man[1])), behind = Math.min(...q.map(x => x.ball[0] - x.man[0]));
  info('the V drag: facing on ' + faceOn + ', the ball out to his right ' + right + ' px, behind him ' + behind + ' px; out facing ' + mv.vdrag.end.face + ', ' + mv.vdrag.man[1] + ' px across');
  ok(faceOn && right >= 8 && behind <= -3 && mv.vdrag.end.face <= -25 && mv.vdrag.end.face >= -60 && mv.vdrag.man[1] <= -15 && mv.vdrag.has,
    'V DRAG: facing on all the while, the ball shown to the side the V starts on (' + right + ' px), dragged behind him (' + behind + ' px), and out diagonally ahead to the other side (facing ' + mv.vdrag.end.face + ', ' + mv.vdrag.man[1] + ' px across)'); }
{ const q = mv.dragturn.sk, behind = Math.min(...q.map(x => x.ball[0] - x.man[0]));
  ok(behind <= -5 && mv.dragturn.end.face >= 60 && mv.dragturn.end.face <= 120 && mv.dragturn.man[1] >= 20 && mv.dragturn.has,
    'DRAG TURN: dragged back behind him (' + behind + ' px), and he turns out with it the way drawn, to his right (facing ' + mv.dragturn.end.face + ', ' + mv.dragturn.man[1] + ' px across)'); }
ok(mv.rainbow.atZ > 10 && mv.rainbow.top >= 60 && mv.rainbow.ball[0] >= 150 && got(mv.rainbow), 'RAINBOW off a back pop (met ' + mv.rainbow.atZ + ' px up): over both their heads (' + mv.rainbow.top + ' px up) to drop well past the man (' + mv.rainbow.ball[0] + ' px on), and he\'s on to it');
ok(mv.rainbowCPU.top >= 60 && mv.rainbowCPU.ball[0] >= 150 && got(mv.rainbowCPU), 'RAINBOW as the computer does it, the back pop and the flick in one go: over the man (' + mv.rainbowCPU.top + ' px up, ' + mv.rainbowCPU.ball[0] + ' px on)');
{ const q = mv.bpop, faceOn = q.sk.every(x => Math.abs(x.face) <= 12), upBehind = q.behindUp;
  ok(faceOn && q.top >= 15 && q.top <= 45 && upBehind != null && upBehind <= -4 && q.peaks === 1 && got(q),
    'BACK POP: facing on, he rolls it back and pops it up behind him (' + upBehind + ' px behind him as it goes up, ' + q.top + ' px up), and he has it again once it\'s down'); }
ok(mv.sombrero.atZ > 10 && mv.sombrero.overHim >= 40 && mv.sombrero.overMan >= 50 && mv.sombrero.land && mv.sombrero.land[0] <= -50 && got(mv.sombrero),
  'SOMBRERO off a ball pop (met ' + mv.sombrero.atZ + ' px up), his back to the man: over his own head (' + mv.sombrero.overHim + ' px up) and the man\'s (' + mv.sombrero.overMan + ' px), to come down past him (' + (mv.sombrero.land && mv.sombrero.land[0]) + ' px back), and he goes round him to it');
{ const q = mv.elastico.sk, rightAt = q.reduce((a, x, i) => x.ball[1] - x.man[1] > q[a].ball[1] - q[a].man[1] ? i : a, 0), right = q[rightAt].ball[1] - q[rightAt].man[1];
  const inBy = Math.min(...q.slice(rightAt).filter(x => Math.abs(x.ball[1] - x.man[1]) <= 4).map(x => Math.hypot(x.ball[0] - x.man[0], x.ball[1] - x.man[1])));
  info('the elastico: out to his right ' + right + ' px, back across ' + Math.round(inBy) + ' px in front of him, then ' + mv.elastico.ball[1] + ' px to his left, ' + mv.elastico.top + ' px up at most');
  ok(right >= 10 && inBy <= 22 && mv.elastico.top <= 3 && mv.elastico.end.loose && mv.elastico.ball[1] <= -20 && mv.elastico.ball[0] >= 45 && got(mv.elastico),
    'ELASTICO, one sweep: out to his right (' + right + ' px), back in close across his feet (' + Math.round(inBy) + ' px off him), and loose on along the grass past the man on his left (' + mv.elastico.ball[1] + ' px across), and he has it'); }
ok(mv.pop.top >= 10 && mv.pop.top <= 32 && mv.pop.peaks === 1 && mv.pop.ball[0] >= 60 && got(mv.pop),
  'BALL POP: up to about his waist (' + mv.pop.top + ' px) and on with him as he runs (' + mv.pop.ball[0] + ' px on), and he has it again as it comes down');
ok(mv.juggle.atZ <= 11 && mv.juggle.peaks >= 2 && got(mv.juggle), 'JUGGLE: the pop met at his knee (' + mv.juggle.atZ + ' px) and up again (' + mv.juggle.peaks + ' times up), and he has it again after');
// --- THE BALL POP AGAINST A SLIDE: one of theirs slides in from in front as he pops it up -- and as he doesn't -----------
const slide = await page.evaluate(() => new Promise(res => { const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0], out = {};
  const go = (pop, n) => new Promise(r => { T.freeze(); window.__stick = { x: atk, y: 0 };
    for(const q of T.players()) if(q !== p && q !== d){ q.x = T.FW / 2 - atk * 400; q.y = 60; q.vx = q.vy = 0; }
    p.x = T.FW / 2; p.y = T.YC; p.vx = atk * 150; p.vy = 0; p.facing = { x: atk, y: 0 }; p.stars = 5; p.state = 'normal'; p.noTouchT = 0; p.stamina = 1;
    b.ownedBy = p; b.x = p.x + atk * 14; b.y = p.y; b.z = 0; b.vx = p.vx; b.vy = 0; b.vz = 0; b.dribbler = null; b.dribbleGrace = 0; b.popBy = null; b.lastTouch = p.team;
    const dx = p.x + atk * 78, pin = () => { d.x = dx; d.y = p.y; d.vx = d.vy = 0; d.state = 'normal'; d.tackleCd = 0; d.noTouchT = 99; d.stamina = 1; d.facing = { x: -atk, y: 0 }; };   // (where he is till he slides; he takes nothing but with the slide)
    pin(); if(pop) T.skillTap(); const t0 = T.simNow(); let slid = false, theirs = false, back = false;
    (function tick(){ const t = T.simNow() - t0; if(!slid) pin();
      if(!slid && t >= (pop ? 0.16 : 0.06)){ slid = true; T.startSlide(d); }
      if(b.ownedBy && b.ownedBy.team !== p.team || b.lastTouch !== p.team) theirs = true;
      if(pop && t > 0.3 && b.ownedBy === p) back = true;   // (the pop: his again as it comes down)
      if(t < (pop ? 1.6 : 0.9) && !(pop && (back || theirs))) return requestAnimationFrame(tick);
      r({ his: pop ? back : b.ownedBy === p || (b.dribbler === p && !b.ownedBy), theirs }); })(); });
  (async () => { let popKept = 0, groundLost = 0; const N = 6;
    for(let i = 0; i < N; i++){ const a = await go(true); if(a.his && !a.theirs) popKept++; const g = await go(false); if(!g.his) groundLost++; }
    window.__stick = null; T.freeze(); res({ popKept, groundLost, N }); })(); }));
info('a slide from in front: ' + JSON.stringify(slide));
ok(slide.popKept >= slide.N - 1 && slide.groundLost >= slide.N - 1, 'BALL POP against a slide from in front: it goes under the ball (his ' + slide.popKept + ' times of ' + slide.N + '); with it at his feet the slide wins it (' + slide.groundLost + ' of ' + slide.N + ')');

// --- HOLDING SKILL: strafing with the stick, shielding without it --------------------------------------------------
const hold = await page.evaluate(() => new Promise(res => { const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0], out = {};
  const st0 = Object.assign({}, p.stats), dst0 = Object.assign({}, d.stats);
  const reset = (st, dst) => { T.freeze(); T.release(); window.__stick = null;
    for(const q of T.players()) if(q !== p){ q.x = T.FW / 2 - atk * 400; q.y = 60; q.vx = q.vy = 0; q.noTouchT = 99; q.tackleCd = 99; }
    for(const k of T.keepers()) k.y = 30;
    p.x = T.FW / 2; p.y = T.YC; p.vx = p.vy = 0; p.facing = { x: atk, y: 0 }; p.state = 'normal'; p.skill = null; p.stamina = 1; p.sprint = false; p.noTouchT = 0;
    p.stats = Object.assign({}, st0, st || {}); d.stats = Object.assign({}, dst0, dst || {}); d.state = 'normal';
    b.ownedBy = p; b.x = p.x + atk * 20; b.y = p.y; b.z = 0; b.vx = b.vy = 0; b.vz = 0; b.dribbler = null; b.dribbleGrace = 0; };
  const run = (secs, each) => new Promise(r => { const t0 = T.simNow(); (function tick(){ const t = T.simNow() - t0; if(each) each(t); if(t < secs) return requestAnimationFrame(tick); r(); })(); });
  const faceOff = () => Math.round(Math.atan2(p.facing.y * atk, p.facing.x * atk) * 57.3), sp = () => Math.round(Math.hypot(p.vx, p.vy));
  (async () => {
    // (1) the stick across him: off it, he turns and runs that way with it; SKILL held, he strafes it, still facing on
    reset(); window.__stick = { x: 0, y: 1 }; await run(0.8); out.free = { sp: sp(), face: faceOff() };
    reset(); T.press(); window.__stick = { x: 0, y: 1 }; await run(0.8); out.strafe = { kind: T.hold() && T.hold().kind, sp: sp(), face: faceOff(), ball: Math.round(Math.hypot(b.x - p.x, b.y - p.y)) };
    reset(); T.press(); window.__stick = { x: -atk, y: 0 }; await run(0.8); out.backUp = { sp: sp(), face: faceOff() };
    // (2) shielding: a man walks round behind him -- how far off his back the man is, at Off IQ 10 and 1
    for(const iq of [10, 1]){ reset({ offIQ: iq }); T.press(); await run(0.2); let err = 0, n = 0;
      await run(1.4, t => { const a = Math.atan2(0, -atk) + 1.6 * t; d.x = p.x + 40 * Math.cos(a); d.y = p.y + 40 * Math.sin(a); d.vx = d.vy = 0; d.noTouchT = 99;
        if(t > 0.4){ let e = Math.atan2(p.facing.y, p.facing.x) - (a + Math.PI); while(e > Math.PI) e -= 2 * Math.PI; while(e < -Math.PI) e += 2 * Math.PI; err += Math.abs(e); n++; } });
      out['err' + iq] = Math.round(err / Math.max(1, n) * 57.3); out['kind' + iq] = T.hold() && T.hold().kind; }
    // (3) a man at the ball's side (45 degrees off it, in reach), a good tackler: can he nick it?
    const nick = async (st, held) => { reset(st, { tackle: 10, defIQ: 10 }); if(held) T.press(); await run(0.2);
      const put = () => { d.x = p.x + atk * 25.5; d.y = p.y + 25.5; d.vx = d.vy = 0; d.noTouchT = 0; d.tackleCd = 99; d.state = 'normal'; };
      put(); await run(0.25, put); return b.ownedBy === p; };
    out.keptGood = await nick({ dribbling: 10, ballControl: 10 }, true); out.keptPoor = await nick({ dribbling: 1, ballControl: 1 }, true); out.keptGoodOff = await nick({ dribbling: 10, ballControl: 10 }, false);
    out.win = [Math.round(T.nickWindowOf({ stats: { dribbling: 10, ballControl: 10 } }) * 57.3), Math.round(T.nickWindowOf({ stats: { dribbling: 1, ballControl: 1 } }) * 57.3)];
    // (4) a man leaning on his back for a second: how far he's moved -- level men held and not, 9 against 3 and 3 against 9 held
    const lean = async (s1, s2, held) => { reset({ strength: s1 }, { strength: s2 }); if(held) T.press(); await run(0.2); const x0 = p.x, y0 = p.y;
      await run(1, () => { const gap = p.r + d.r + 2 - 3; d.x = p.x - atk * gap; d.y = p.y; d.vx = d.vy = 0; d.noTouchT = 99; });
      return Math.round(Math.hypot(p.x - x0, p.y - y0)); };
    out.lean = { levelHeld: await lean(5.5, 5.5, true), levelFree: await lean(5.5, 5.5, false), strongHeld: await lean(9, 3, true), weakHeld: await lean(3, 9, true) };
    reset(); p.stats = st0; d.stats = dst0; T.release(); res(out); })(); }));
info('holding SKILL: ' + JSON.stringify(hold));
ok(hold.strafe.kind === 'strafe' && Math.abs(hold.strafe.face) <= 5 && Math.abs(hold.free.face) >= 80 && hold.strafe.sp < 0.8 * hold.free.sp && hold.strafe.sp >= 0.3 * hold.free.sp && hold.strafe.ball <= 30 && hold.backUp.sp < hold.strafe.sp && Math.abs(hold.backUp.face) <= 5,
  'SKILL held and the stick across him, he strafes: still facing on (' + hold.strafe.face + ' degrees; off it he turns that way, ' + hold.free.face + '), ' + hold.strafe.sp + ' px/s against ' + hold.free.sp + ' running across with it, the ball at his feet (' + hold.strafe.ball + ' px), slower again backing up (' + hold.backUp.sp + ')');
ok(hold.kind10 === 'shield' && hold.kind1 === 'shield' && hold.err10 <= 25 && hold.err10 < hold.err1,
  'SKILL held and the stick left alone, he shields it: his back to a man walking round him, ' + hold.err10 + ' degrees off it on average at Off IQ 10 and ' + hold.err1 + ' at 1');
ok(hold.keptGood && !hold.keptPoor && !hold.keptGoodOff && hold.win[0] === 30 && hold.win[1] === 80,
  'shielding, a man 45 degrees off the ball\'s side can\'t nick it off a good dribbler (Dribbling and Ball control 10: only within ' + hold.win[0] + ' degrees of it) -- he can off a poor one (' + hold.win[1] + ' degrees), and off the good one not shielding');
ok(hold.lean.levelHeld < 0.8 * hold.lean.levelFree && hold.lean.strongHeld <= 12 && hold.lean.weakHeld >= 4 * hold.lean.strongHeld,
  'shielding he\'s planted: a level man leaning on his back for a second moves him ' + hold.lean.levelHeld + ' px (' + hold.lean.levelFree + ' off the stick); Strength 9 against 3 hardly at all (' + hold.lean.strongHeld + '), 3 against 9 a long way (' + hold.lean.weakHeld + ')');

// --- THE SKILL MOVES PAGE: its drawings are the moves, its clips are this game's -----------------------------------
const pg = await page.evaluate(() => { const T = window.__T, p = T.controlled(), foe = T.players().find(q => q.team !== p.team), out = { read: {}, clips: {} };
  out.sig = [T.SKILL_CLIPS.sig, T.clipSig()]; out.ones = T.SKILL_KINDS.filter(k => T.SKILL_STARS[k] === 1).join(' ');
  p.x = T.FW / 2; p.y = T.YC; p.facing = { x: 1, y: 0 }; out.tapHold = T.SKILL_KINDS.filter(k => typeof T.SKILL_DRAWS[k] === 'string').map(k => k + ':' + T.SKILL_DRAWS[k]).join(' ');
  for(const k of T.SKILL_KINDS){
    const fast = !!T.SKILL_SPRINT[k]; p.sprint = fast; p.stars = 5; if(k === 'nutmeg' || k === 'bhnut'){ foe.x = p.x + (k === 'nutmeg' ? 45 : -45); foe.y = p.y; foe.state = 'normal'; } else { foe.x = p.x - 500; foe.y = 60; } p.vx = fast ? T.sprintSpeedOf(p) * 0.97 : 150; p.vy = 0;   // (the sprint moves drawn at a sprint)
    const P = T.SKILL_DRAWS[k], pts = [];                                 // (a point every 2 px along it, as a finger gives)
    for(let i = 0; i < (typeof P === 'string' ? 0 : P.length); i++){ if(!i){ pts.push({ x: 500 + P[0][0] * 1.3, y: 400 + P[0][1] * 1.3 }); continue; }
      const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3 / 2));
      for(let j = 1; j <= n; j++) pts.push({ x: 500 + (a[0] + (b[0] - a[0]) * j / n) * 1.3, y: 400 + (a[1] + (b[1] - a[1]) * j / n) * 1.3 }); }
    const B = T.ball(), was = [B.ownedBy, B.popBy, B.popKind]; if(k === 'rainbow'){ B.ownedBy = null; B.popBy = p; B.popKind = 'bpop'; }   // (v386: it's read off his back pop)
    const wz = B.z; if(k === 'sombrero' || k === 'tornado'){ B.ownedBy = null; B.popBy = p; B.popKind = 'pop'; B.x = p.x; B.y = p.y; B.z = T.SK_KNEE; }   // (v387: read with the ball up; on the grass, the chop)
    const g = pts.length && T.readSkill(pts), m = g && T.skillFor(p, g); [B.ownedBy, B.popBy, B.popKind] = was; B.z = wz;
    if(typeof P !== 'string') out.read[k] = m ? { kind: m.kind, side: m.side, sense: m.sense, d: m.d && [+m.d.x.toFixed(2), +m.d.y.toFixed(2)] } : null;
    const c = T.SKILL_CLIPS[k]; if(!c) continue; const f = c.f, n = f.length / 13, o = (n - 1) * 13, col = j => Array.from({ length: n }, (_, i) => f[i * 13 + j]);
    const z = col(12); let peaks = 0, up = false; for(let i = 1; i < n; i++){ if(z[i] > z[i - 1] + 0.5 && z[i] >= 6) up = true; else if(up && z[i] < z[i - 1]){ up = false; peaks++; } }
    out.clips[k] = { n, end: Math.round(Math.hypot(f[o + 10] - f[o], f[o + 11] - f[o + 1])), endZ: f[o + 12], top: Math.max(...z), peaks, minY: Math.min(...col(1)), maxY: Math.max(...col(1)), minX: Math.min(...col(0)), maxX: Math.max(...col(0)),
      minBallX: Math.min(...col(10)), minBallY: Math.min(...col(11)), runs: col(2).some(a => a === 1), slides: col(2).filter((a, i) => i && a === 0 && Math.hypot(f[i * 13] - f[i * 13 - 13], f[i * 13 + 1] - f[i * 13 - 12]) > 1).length }; }
  out.bpopTap = !!T.SKILL_DRAWS.bpop.tap;   // (v279: the back pop's drawing, the drag-back's stroke and then a tap)
  p.vx = p.vy = 0; p.sprint = false; return out; });
info('the drawings read as: ' + Object.entries(pg.read).map(([k, m]) => k + '->' + (m ? m.kind + (m.side ? ' side ' + m.side : '') + (m.sense ? ' sense ' + m.sense : '') + (m.d ? ' (' + m.d + ')' : '') : '-')).join(' | '));
info('the clips: ' + JSON.stringify(pg.clips));
const R = pg.read, T_BPOP_TAP = pg.bpopTap;
const FK = { touch: 'knock', bpop: 'dragback', fake: 'knock', sfake: 'knock', rabona: 'dragback' };   // (v387: the fake shot's stroke is a knock-on's, SHOOT held; v389: the rabona's a drag-back's)
ok(Object.keys(R).length === 31 && R.touch.d[0] > 0 && R.touch.d[1] < 0 && R.hocus.side === 1 && R.dspin.side === -1 && R.tornado.side === 1 && Object.entries(R).every(([k, m]) => m && m.kind === (FK[k] || k)) && R.stepover.side === -1 && R.chop.side === 1 && R.mcgeady.side === 1 && R.triple.side === 1 && T_BPOP_TAP && R.croq.d[1] > 0.8 && R.scroq.d[1] > 0.8 && R.spin.sense === 1 && R.sspin.sense === 1 && R.dragturn.d[1] > 0.8
   && R.vdrag.side === -1 && R.elastico.side === -1 && R.knock.d[0] > 0 && R.knock.d[1] < 0 && R.dragback.d[0] < 0 && pg.tapHold === 'shield:hold pop:tap juggle:tap seal:tap hold',
  'every drawing on the page, drawn as a finger would, is read as its own move (the back pop\'s stroke a drag-back, with its tap) -- the way its clip does it (the croqueta to his right, the roulette clockwise, the drag turn out to his right, the V drag and the elastico out to his left; the sprint ones at a sprint); the ball pop and the juggle a tap, the shield a hold (' + pg.tapHold + ')');
ok(pg.sig[0] === pg.sig[1], 'the clips were recorded from these moves (' + pg.sig[0] + ' / ' + pg.sig[1] + ')' + (pg.sig[0] === pg.sig[1] ? '' : ' -- a move has changed: node tools/clips/record_skill_clips.cjs'));
const C = pg.clips;
ok(Object.values(C).every(c => c.slides <= 1), '(v399) he runs up to the move and away from it in every clip, never sliding along standing still (' + Object.entries(C).filter(([, c]) => c.slides > 1).map(([k, c]) => k + ' ' + c.slides).join(', ') + ')');
ok(Object.keys(C).length === 35 && Object.entries(C).every(([k, c]) => c.n >= 20 && (c.runs || k === 'shield') && c.end <= 34 && c.endZ <= 14), 'a clip of every move, thirty-five (v412: the directional first touch), each with him running at the man first (the shield standing) and ending with him on the ball');
ok(pg.ones === 'shield knock touch' && C.touch.minBallX <= -200 && C.touch.maxX >= 90 && C.touch.minY <= -20 && C.touch.n <= 90, '(v412) the directional first touch is a one-star move, so everyone\'s: listed with the shield and the knock-on, its clip the ball coming to him and his first touch out past the man (' + C.touch.n + ' frames)');
ok(C.rainbow.top >= 60 && C.rainbow.peaks >= 2 && C.bpop.top >= 15 && C.bpop.top <= 45 && C.sombrero.top >= 50 && C.sombrero.minBallX <= -50 && C.sombrero.peaks >= 2 && C.elastico.top <= 3 && C.elastico.minBallY <= -20 && C.knock.top <= 3 && C.spin.minY <= -30 && C.sspin.minY <= -30 && C.croq.maxY >= 30 && C.scroq.maxY >= 30
   && C.dragturn.maxY >= 30 && C.vdrag.minY <= -30 && C.pop.top >= 10 && C.pop.top <= 32 && C.juggle.peaks >= 2 && C.shield.maxX - C.shield.minX <= 2 && C.shield.minBallX <= -10,
  'the clips show the moves: the rainbow high over the man off a back pop, the back pop up behind him (' + C.bpop.top + ' px), the sombrero, off a pop, back over his own head (' + C.rainbow.top + ', ' + C.sombrero.top + ' px), the elastico along the grass to his left, the knock-on along the grass, the roulettes out to his left, the croquetas and the drag turn to his right, the V drag to his left, the pop up to his waist (' + C.pop.top + ' px), the juggle up twice, the shield standing with the ball kept round from the man');
await page.close();

// --- SKILL STARS: the odds of each ceiling ------------------------------------------------------------------------
const cp = await newPage();
await cp.goto('file://' + copy); await cp.waitForTimeout(600);
const odds = await cp.evaluate(() => { const T = window.__T, O = T.STAR_ODDS, o = {};
  o.sums = Object.entries(O).every(([k, rows]) => rows.every(r => Math.abs(r.reduce((a, x) => a + x, 0) - 100) < 1e-6));
  // (v354: MORE SKILLERS -- every row v353's a half step up: half of each count moved up a star, a centre-back's capped at three)
  const V353 = { CB: [[94,6,0,0,0],[86,14,0,0,0],[72,27,1,0,0],[52,42,6,0,0]], FB: [[76,23,1,0,0],[64,32,4,0,0],[55,38.5,6,0.5,0],[30,41,22,6,1]],
    DM: [[62,34,4,0,0],[45,45,9,1,0],[30,50,17,3,0],[15,48,30.5,6.2,0.3]], AM: [[42,43,14,1,0],[28,46,23,3,0],[15,42,36,7,0],[5,30,47,17.4,0.6]],
    WM: [[45,41,13,1,0],[32,45,20,3,0],[18,43,32,6.5,0.5],[8,34,40,17,1]], STK: [[40,46,13,1,0],[25,49,23,3,0],[12,42,38,7.7,0.3],[5,22,51.5,19.5,2]],
    WNG: [[28,47,22,3,0],[14,45,35,6,0],[6,30,46,17.7,0.3],[0,13,45,38,4]] };   // (v355: no trickster's row)
  o.shift = Object.entries(V353).every(([k, rows]) => rows.every((r, l) => { const n = r.map((v, i) => v / 2 + (i ? r[i - 1] / 2 : 0)); n[4] += r[4] / 2;
    if(k === 'CB'){ n[2] += n[3] + n[4]; n[3] = n[4] = 0; } return n.every((v, i) => Math.abs(v - O[k][l][i]) < 1e-9); }));
  const top = k => V353[k][3], pl = k => O[k][3], up = (T, k) => T[k][3][3] + T[k][3][4];
  o.twice = ['STK', 'WNG', 'AM', 'WM'].every(k => up(O, k) >= 1.5 * up(V353, k)) && ['STK', 'AM', 'WM'].every(k => up(O, k) >= 1.9 * up(V353, k));
  o.cb = O.CB.every(r => r[3] === 0 && r[4] === 0) && pl('CB')[0] + pl('CB')[1] >= 70;
  o.lowDef = ['CB', 'FB'].every(k => [O[k][0], O[k][1]].every(r => r[0] + r[1] >= 80));
  o.lowFive = Object.entries(O).every(([k, rows]) => rows[0][4] <= 1.5 && rows[1][4] <= 3);
  o.wing = pl('WNG')[3] + pl('WNG')[4] >= 60 && Object.keys(O).every(k => k === 'WNG' || pl(k)[4] < pl('WNG')[4]);
  o.stk = pl('STK')[2] + pl('STK')[3] >= 65 && pl('STK')[4] <= 12;
  o.mid = pl('DM')[4] <= 4 && pl('CM')[4] <= 4 && pl('AM')[4] <= 10 && pl('WM')[4] > pl('AM')[4] && pl('WM')[4] < pl('STK')[4];
  o.fb = pl('FB')[4] <= 4;
  // (v355) no trickster now (v354 had him five stars at any age): no style's five stars of itself -- a wide forward of 16
  // with a five-star ceiling short of it, one of 34 who drew two stars two
  const wf = { role: 'ATT', subRole: 'WNG', style: 'wideforward', ovr: 52, pot: 54, age: 16, id: 7, seed: 7, sp: 5 }, wf2 = Object.assign({}, wf, { age: 28, ovr: 80, pot: 80, id: 9, seed: 9, sp: 2 });
  o.trk = !('TRK' in O) && T.careerStars(wf) <= 3 && T.careerStarPot(wf) === 5 && T.careerStars(wf2) === 2 && T.careerStarPot(wf2) === 2;
  // drawn: u spread evenly over 0..1 gives each ceiling its share
  const n = [0, 0, 0, 0, 0]; for(let i = 0; i < 10000; i++) n[T.starPot('WNG', 82, (i + 0.5) / 10000) - 1]++;   // (v229: 82, 80 before -- every rating two up)
  o.drawn = n.map(x => x / 100); o.leagues = [T.starLeague(60), T.starLeague(61), T.starLeague(69), T.starLeague(77)].join('');   // (v229: two up with the ratings)
  return o; });
info('a top-league winger\'s ceiling 1..5, drawn: ' + odds.drawn.join('% ') + '%');
ok(odds.sums && odds.leagues === '1234' && odds.drawn.join() === '0,6.5,29,41.5,23', 'each position\'s odds in each league add up, and a draw gives each ceiling its share');
ok(odds.shift && odds.twice, 'more skillers (v354): every row of the odds v353\'s a half step up, so about twice as many four and five-star strikers and midfielders (half as many again of the wingers, most of them four or five already)');
ok(odds.cb && odds.lowDef, 'a centre-back three stars at most (the top league\'s 7 in 10 one or two); the lower two leagues\' defenders one or two, 8 in 10 or more');
ok(odds.lowFive, 'five-stars hardly any in the lowest league (1.5 in 100 at most), a few in the next (3 at most)');
ok(odds.wing && odds.stk && odds.mid && odds.fb, 'in the top league: wingers mostly four or five stars and the most five-stars; strikers mostly three or four, some five; a five-star midfielder rare (the wide one a little less); a full-back hardly ever');
ok(odds.trk, 'no Trickster now (v355): no style five stars of itself, every man his own drawn ceiling, grown into');

// --- grown into, and perhaps one lost: his stars at each age -------------------------------------------------------
const ages = await cp.evaluate(() => { const T = window.__T, o = { mono: true, young: true, prime: true, lose: 0, peaks: {}, n: 2000 };
  for(let seed = 1; seed <= o.n; seed++){ let prev = 0, peak = null;
    for(let age = 15; age <= 36; age++){ const s = T.starsAt(5, age, seed);
      if(age <= 31 && s < prev) o.mono = false; if(age <= 31) prev = s;
      if(peak == null && s === 5) peak = age; }
    if(T.starsAt(5, 16, seed) !== 3 || T.starsAt(2, 16, seed) !== 1) o.young = false;
    for(let age = 24; age <= 31; age++) if(T.starsAt(5, age, seed) !== 5 || T.starsAt(3, age, seed) !== 3) o.prime = false;
    const old = T.starsAt(5, 36, seed); if(old === 4) o.lose++; else if(old !== 5) o.mono = false;
    o.peaks[peak] = (o.peaks[peak] || 0) + 1; }
  o.one = T.starsAt(1, 16, 7) === 1 && T.starsAt(1, 36, 7) === 1 && T.starsAt(4, null, 7) === 4;
  return o; });
info('reaching his ceiling at (age: men of 2000) ' + JSON.stringify(ages.peaks) + '; a star gone by 36: ' + ages.lose);
ok(ages.young && ages.mono && Object.keys(ages.peaks).every(a => a >= 19 && a <= 23) && Object.keys(ages.peaks).length === 5,
  'a star or two short when he\'s young (a five-star ceiling three stars at 16), grown into by 19 to 23, never going back before he\'s old');
ok(ages.prime && Math.abs(ages.lose / ages.n - 0.55) < 0.04, 'his ceiling through his prime; about half lose one in their thirties (' + Math.round(ages.lose / ages.n * 100) + '% by 36), never more');
ok(ages.one, 'a one-star man is one star at any age; with no age (an exhibition club\'s), his ceiling');

// --- IN A NEW CAREER'S WORLD ----------------------------------------------------------------------------------------
await cp.click('#smItems [data-act="new"]'); await cp.waitForTimeout(200); await cp.click('#newSlotList .slotBtn >> nth=1'); await cp.waitForTimeout(300);
await cp.fill('#mgName', 'Sam Okafor'); await cp.fill('#mgClubIn', 'Fenmoor Athletic'); await cp.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await cp.waitForSelector('#careerHub.show', { timeout: 8000 });
if(await cp.isVisible('#storyModal.on')){ await cp.click('#storyModal [data-st="answer"]'); await cp.waitForTimeout(40); await cp.click('#storyModal [data-st="phone"]'); await cp.waitForTimeout(40); }   // (the phone rings on the first day of pre-season: answered)
const world = await cp.evaluate(() => { const S = window.__S, d = S.d, o = { men: 0, gk: true, cb: true, cur: true, low5: 0, trk: 0, fives: [], young: 0, youngShort: true, prime: true };
  for(const t of [1, 2, 3, 4]) for(const id of d.div[t]){ const ps = id === d.clubId ? d.roster : d.world.clubs[id].players;
    for(const p of ps){ o.men++; const sp = S.careerStarPot(p), s = S.careerStars(p);
      if(p.role === 'GK'){ if(sp !== 1 || s !== 1) o.gk = false; continue; }
      if(S.natPos(p) === 'CB' && sp > 3) o.cb = false;
      if(s > sp || s < 1) o.cur = false;
      const rl = S.starLeague(((p.ovr || 60) + (p.pot || p.ovr || 60)) / 2);
      if(sp === 5){ o.fives.push(S.natPos(p) + ' ' + p.age); if(rl <= 2) o.low5++; }
      if(p.age >= 24 && p.age <= 31 && s !== sp) o.prime = false; } }
  for(let i = 0; i < 3 && (d.youth || []).length < 8; i++) S.mgYouthIntake(d);   // (the academy's lads, 16 and 17)
  for(const p of [...d.youth, ...d.roster]) if(p.role !== 'GK' && p.age < 19 && S.careerStarPot(p) >= 2){ o.young++; if(S.careerStars(p) >= S.careerStarPot(p)) o.youngShort = false; }
  // your man grows into another star: the news says so
  const p = d.roster.find(q => q.role !== 'GK'); p.sp = 5; let a = 15; while(a < 23 && !(S.starsAt(5, a + 1, (p.seed >>> 0) || p.id || 1) > S.starsAt(5, a, (p.seed >>> 0) || p.id || 1))) a++;
  p.age = a; const before = S.careerStars(p), R = { grew: [], retired: [], expired: [], youthOut: [] };
  S.mgAgeWorld(d, R); o.news = (d.news || []).map(n => n.t).find(t => t.startsWith(p.name + ' has grown into another skill star')) || null; o.from = before; o.to = S.careerStars(p);
  return o; });
info(world.men + ' men; ' + world.fives.length + ' five-star ceilings: ' + (world.fives.join(', ') || 'none') + '; ' + world.young + ' in the academy with a ceiling of two stars or more');
ok(world.gk && world.cb && world.cur, 'in a new career\'s world: every keeper one star, no centre-back over three, no man over his ceiling');
ok(world.fives.length <= 45 && world.low5 <= 8 && world.fives.filter(f => f.startsWith('FB ')).length <= 3, 'five-stars a few in every hundred (' + world.fives.length + ' in the world), few whose rating belongs in the lower two leagues (' + world.low5 + '), three full-backs at most');
ok(world.youngShort && world.prime, 'the academy\'s lads short of their ceilings (' + world.young + ' of them with two stars or more to come' + (world.youngShort ? '' : ', NOT all short') + '), everyone 24 to 31 at his' + (world.prime ? '' : ' (NOT)'));
ok(world.news && world.to === world.from + 1, 'a year on, your man has grown into another star, and the news says so: "' + world.news + '"');

process.exitCode = rep.finish();
await browser.close();
