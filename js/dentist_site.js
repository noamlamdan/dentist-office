// Going to the dentist: the opening page, which is also home. One big play button for the movie, and two smaller ones for the puzzle and the game,
// which are in dentist_play.js. Built from the orthodontist site's opening page (Braces/site2/js/braces_site.js).
// The movie is its own page (movie/), because it stops for taps and drags; its home button comes back here.
import { Text, Sprite, Assets } from '../vendor/pixi.min.mjs';
import { Container, Graphics, Circle, COL, E, stage, defineScreen, go, drag, punch, sfx, sparkle, confetti, captions, invite, loadClips, playClip } from './engine.js?v=73';
import { makeButton, makeYeti } from './art.js?v=73';
import { BTN, homeButton } from './braces_ui.js?v=73';
import { t, lang } from './lang.js?v=73';
import { savedLevel } from './dentist_play.js?v=73';
const tr = t;

const BG = 0x88cdcd, INK = 0x3e2648, PINK = 0xf186b5, PINK_D = 0xdd5a9a, PAD = 0xaeb7c3, WING = 0xced5de, WING_D = 0x7f8999, WIRE = 0x7f8999, YEL = 0xf2e703;
const FONT = 'Comfortaa, Nunito, sans-serif';
const label = (text, size, fill = INK) => { const t = new Text({ text: tr(text), style: { fontFamily: FONT, fontWeight: '700', fontSize: size, fill, align: 'center' } }); t.anchor.set(0.5); return t; };
const cap = () => document.getElementById('cap');
const say = words => { captions.set(true, false); cap().textContent = t(words); cap().classList.add('on'); };

// ---------- the opening page: what you see when you scan the sticker. Like the Syringe site's: who this is for, and one big play button
// that goes straight to the movie. (The three-button screen below is where the home buttons lead.) ----------
const star = (g, x, y, r) => g.moveTo(x, y - r).quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y).quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r)
  .quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y).quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r).fill(0xffffff);
const openPage = ({ view, tl }) => {
  const { cx } = stage;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  cap().classList.remove('on');
  // the stars twinkle, softly: each one swells and dims a little in its own time
  const stars = [[-630, 230, 40], [-190, 190, 18], [-640, 640, 20], [-560, 830, 14], [-130, 760, 36], [-120, 430, 13]].map(([x, y, r], n) => {
    const g = view.addChild(new Graphics()); star(g, 0, 0, r); g.position.set(cx + x, y); return { g, ph: n * 1.9, sp: 1.1 + (n % 3) * 0.35 };
  });
  let st = 0;
  tl.every(dt => { st += dt; stars.forEach(q => { const u = 0.5 + 0.5 * Math.sin(st * q.sp + q.ph); q.g.scale.set(0.86 + 0.2 * u); q.g.alpha = 0.6 + 0.4 * u; }); });
  // Yeti from the sticker, but standing straight (the sticker art leans 8 degrees, so it is turned back about his soles): braces on his top teeth, one arm up, waving; plain black eyes and the waving arm is his own hanging arm mirrored and turned hand-up, as on the Characters sheet (intro/yeti_wave_fix.py), to match the Yeti of the movie
  const yeti = view.addChild(new Container()); yeti.position.set(cx - 340, 800); yeti.scale.set(0.285); yeti.rotation = 8 * Math.PI / 180;
  Promise.all([Assets.load('art/yeti_wave_arm.svg'), Assets.load('art/yeti_wave_body.svg')]).then(([ta, tb]) => {
    if (tl.dead) return;
    const arm = new Sprite(ta), body = new Sprite(tb);
    body.pivot.set(1090, 2168);                       // his soles
    arm.pivot.set(592, 1243); arm.position.set(592 - 1090, 1243 - 2168);      // the arm turns where it joins the body
    // he blinks: for a moment each eye is covered in his face's green, with a short dark line for the shut lid
    const lids = new Graphics(); lids.pivot.set(1090, 2168); lids.visible = false;
    for (const [ex, ey] of [[829, 793.7], [985.7, 769.8]]) { lids.circle(ex, ey, 55).fill(0x69cba1); lids.moveTo(ex - 40, ey + 6).quadraticCurveTo(ex + 3, ey + 30, ex + 42, ey - 6).stroke({ width: 15, color: 0x030405, cap: 'round' }); }
    yeti.addChild(arm, body, lids);
    let bl = 0, next = 2.2;
    tl.every(dt => { bl += dt; if (bl > next + 0.14) { bl = 0; next = 2.6 + Math.random() * 2.4; } lids.visible = bl > next; });
    let w = 0;
    tl.every(dt => { w += dt; const ph = w % 3.6, amp = ph < 1.8 ? Math.sin(Math.PI * ph / 1.8) : 0; arm.rotation = amp * 0.13 * Math.sin(ph * 10.5); });      // a few waves, a rest, again
  }).catch(() => {});
  const L = cx - 110;                                 // the words' left edge
  const left = (words, size, wrap) => { const x = new Text({ text: tr(words), style: { fontFamily: FONT, fontWeight: '700', fontSize: size, fill: INK, align: 'left', wordWrap: !!wrap, wordWrapWidth: wrap || 0, lineHeight: size * 1.36 } }); x.anchor.set(0, 0); return view.addChild(x); };
  const room = stage.W - L - 50;                       // on a squarer screen (a tablet) there is less room beside Yeti: the words shrink to fit
  const ttl = left('Going to the dentist?', 104); ttl.position.set(L, 150); if (ttl.width > room) ttl.scale.set(room / ttl.width);
  const para = left('Meet the clever inventions that keep your smile sparkling.', 38, Math.min(760, room)); para.position.set(L, 300);
  // no lonely last word: when the words take more than one line, narrow the wrap until the lines are about the same length
  { const full = para.style.wordWrapWidth, h = para.height; if (h > 38 * 1.36 * 1.5) { let lo = full * 0.4, hi = full; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; para.style.wordWrapWidth = m; if (para.height > h + 1) lo = m; else hi = m; } para.style.wordWrapWidth = hi; } }
  const PY = Math.min(650, Math.max(590, 300 + para.height + 140));      // the play button sits clear under the words, however many lines they take
  // Three buttons in the order to do them: the movie, the puzzle, the game. The one that comes next is the big one (with the inviting ring);
  // the other two are small. First visit: the movie. Back home after the movie: the puzzle. After the puzzle: the game. After the game: none.
  const next = 'movie';                               // the puzzle and the game are not made yet: the movie is always the big button
  let bx = L + 6;
  ['movie', 'puzzle', 'game'].forEach((k, n) => {
    const onTap = k === 'movie' ? () => { location.href = 'movie/?play'; } : k === 'puzzle' ? () => go('puzzle') : () => go('game', { round: savedLevel() });      // the level you had reached
    const big = k === next, r = big ? 104 : 64;
    const b = view.addChild(makeButton(tl, { ...BTN[k], r, onTap }));
    b.position.set(bx + r, PY + (big || !next ? 0 : 10)); b.scale.set(0);
    tl.wait(0.3 + n * 0.12).then(() => tl.tween(b, { s: 1 }, big ? 0.45 : 0.4, E.outBack));
    if (big) invite(tl, view, bx + r, PY, 124);
    bx += 2 * r + 34;
  });
  // along the bottom: who made this
  const fy = 838;
  const cr = left('© 2026 Zizzlelab. All rights reserved.', 20); cr.alpha = 0.6; cr.position.set(60, fy - 12);
  const pill = view.addChild(new Graphics());      // its left edge lines up with the title and the words above
  const by = left('Made with curiosity by', 24); by.alpha = 0.75; by.position.set(L + 28, fy - 16);
  const lx = L + 28 + by.width + 14;                   // the logo follows the words, whatever their length
  pill.roundRect(L, fy - 36, lx - L + 150, 72, 36).fill(0xffffff);
  Assets.load('art/zizzlelab.svg').then(tex => { if (tl.dead) return; const sp = new Sprite(tex); sp.height = 34; sp.scale.x = sp.scale.y; sp.position.set(lx, fy - 18); view.addChild(sp); }).catch(() => {});
  return {};
};

defineScreen('open', openPage);
defineScreen('hub', openPage);                    // every home button lands on the opening page
