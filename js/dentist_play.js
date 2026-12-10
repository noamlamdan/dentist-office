// Going to the dentist: the puzzle (build the chair and the tool stand from the app's own pieces) and the game (shine Yeti's teeth with
// the polisher, the squirter and the straw). No scores, no timers, no wrong moves: a tool that is not up yet just wobbles.
import { Text, Sprite, Assets } from '../vendor/pixi.min.mjs';
import { Container, Graphics, Circle, Rectangle, E, stage, defineScreen, go, drag, punch, sfx, sparkle, confetti, puff, captions, invite, loadClips, playClip } from './engine.js?v=77';
import { makeButton } from './art.js?v=77';
import { BTN, homeButton } from './braces_ui.js?v=77';
import { t } from './lang.js?v=77';
import { SETS } from './puzzle_sets.js?v=77';

const BG = 0x88cdcd, INK = 0x3e2648, PINK = 0xf186b5, WATER = 0x3f9be0;
const FONT = 'Comfortaa, Nunito, sans-serif';
const label = (text, size, fill = INK) => { const x = new Text({ text: t(text), style: { fontFamily: FONT, fontWeight: '700', fontSize: size, fill, align: 'center' } }); x.anchor.set(0.5); return x; };
const cap = () => document.getElementById('cap');
const say = words => { captions.set(true, false); cap().textContent = t(words); cap().classList.add('on'); };
const endButtons = (tl, ui, items, x, y) => items.forEach(([k, onTap], n) => {
  const b = ui.addChild(makeButton(tl, { ...BTN[k], r: n === 0 ? 100 : 70, onTap }));
  b.position.set(x + n * 200, y); b.scale.set(0);
  tl.wait(0.2 + n * 0.12).then(() => tl.tween(b, { s: 1 }, 0.4, E.outBack));
});

// ---------- the voice: whatever the words at the top say is also said aloud (Noam 2026-12-08: "we always need audio") ----------
const SAY = ['flood', 'toomany', 'drops', 'candy', 'twinkle', 'polish', 'squirt', 'straw', 'shiny', 'mirror', 'food', 'sticky', 'top', 'sticker', 'floss', 'brush', 'almost', 'bugs', 'gold', 'takeapart', ...Object.keys(SETS).flatMap(k => ['pick_' + k, 'done_' + k])];
loadClips(Object.fromEntries(SAY.map(k => ['say_' + k, `voice/say_${k}.mp3`])));
let voiceH = null, voiceId = 0;
async function speak(...keys) {                  // one line after another; a new call cuts the old one off
  const id = ++voiceId;
  if (voiceH) voiceH.stop(); voiceH = null;
  for (const k of keys) {
    const h = await playClip(k).catch(() => null);
    if (id !== voiceId) { h && h.stop(); return; }
    voiceH = h;
    await new Promise(r => setTimeout(r, ((h && h.dur) || 0) * 1000 + 150));
    if (id !== voiceId) return;
  }
}

// ---------- the puzzle ----------
loadClips(Object.fromEntries(Object.values(SETS).flatMap(s_ => s_.pieces).map(p => ['name_' + p.v, `voice/${p.v}.mp3`])));
// Noam 2026-12-08: empty places are solid (the darker teal), like the app's; the loose pieces pack into one tight rectangle; a piece's name
// pops up in a little bubble when it is touched (no big title); with the captions on, a line says what the piece does.
const tell = words => { cap().textContent = t(words); cap().classList.add('on'); };       // shows only while the captions are on
// Noam 2026-12-08: four puzzles, one for each thing in the office, and a first screen to choose from: the light, the chair, the tools,
// the X-ray machine.
const ORDER = ['chair', 'light', 'tools', 'xray'];
// Where the loose pieces wait: one neat rectangle for each puzzle. A shelf is columns side by side; a column is rows top to bottom; a row is
// pieces left to right. Columns share one height and rows share their column's width, so every edge is flush.
const SHELVES = {
  light: [[['light-arm']], [['light-shade'], ['light-rim'], ['light-lens1', 'light-lens2', 'light-lens3'], ['light-hub', 'light-chip1', 'light-chip2', 'light-chip3']]],
  chair: [[['backrest'], ['pipe']], [['foot-plate'], ['seat'], ['chair-base', 'lift-piston', 'headrest'], ['wires']], [['leg-rest'], ['oil-tank', 'motor', 'pump', 'valve', 'computer'], ['foot-pedal']]],
  tools: [[['tool-stand']], [['tool-tray', 'suction-pump', 'compressor', 'water-bottle', 'waste-bottle'], ['squirter', 'water-tube', 'straw', 'air-tube', 'polisher', 'shaft', 'pol-motor', 'gears', 'mirror'], ['suction-tube', 'stand-air', 'stand-water']]],
  xray: [[['xray-column']], [['xray-screen']], [['xray-arm'], ['xray-base', 'xray-wheel1', 'xray-wheel2'], ['xray-head', 'xray-tube']], [['xray-beam']]],
};
defineScreen('puzzle', ({ view, tl }) => {
  const { cx } = stage;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const ui = view.addChild(new Container()); homeButton(tl, ui);
  // Noam 2026-12-08: "There's too much voiceover ... just show the 4, make them much bigger ... not being in a circle. And as soon as you
  // click on them, have it say the name of the invention." No title, no question: four big pictures, each on a soft patch of floor.
  // Noam 2026-12-10: "When the 4 puzzle pieces come up, have an audio and closed captions that say, tap to take them apart."
  tell('Tap to take them apart.'); tl.wait(0.7).then(() => { if (!tl.dead && !picked) speak('say_takeapart'); });
  // Noam 2026-12-10: "make the inventions a little bigger within the circles ... The dentist chair can move up and to the right a little
  // ... maybe the dentist chair is actually fine. The other ones can grow."
  const FIT = { chair: [1.3, 10, -14], light: [1.56, 0, 0], tools: [1.56, 0, 0], xray: [1.56, 0, 0] };
  let picked = false;
  ORDER.forEach((k, n) => {
    // Noam 2026-12-08: "Go back to showing the 4 puzzles in circles, but just make them bigger": two rows of two, each circle 190 across its
    // radius (they were 140), the picture filling it
    const c = view.addChild(new Container()), x = cx + (n % 2 ? 1 : -1) * 215, y = n < 2 ? 252 : 662, r = 190;
    c.position.set(x, y);
    c.addChild(new Graphics().circle(0, r * 0.07, r).fill(0x6fbaba)), c.addChild(new Graphics().circle(0, 0, r).fill(BG).stroke({ width: 9, color: 0xffffff }));
    Assets.load(`art/puzzle/thumb-${k}.png`).then(tex => { if (tl.dead) return; const sp = c.addChild(new Sprite(tex)); sp.anchor.set(0.5); const f = FIT[k] || [1.3, 0, 0]; sp.position.set(f[1], f[2]); sp.scale.set(Math.min(r * f[0] / tex.width, r * f[0] / tex.height)); }).catch(() => {});
    c.eventMode = 'static'; c.cursor = 'pointer'; c.hitArea = new Circle(0, 0, r * 1.05);
    c.on('pointerdown', () => { if (!picked) { sfx.tap(); tl.tween(c, { s: 0.95 }, 0.08); } });
    c.on('pointertap', async () => {
      if (picked) return; picked = true;
      sfx.pop(1.1); speak('say_pick_' + k); tl.tween(c, { s: 1.08 }, 0.25, E.outBack);      // its name, as it is pressed
      await tl.wait(0.95);
      if (!tl.dead) go('build', { set: k });
    });
    c.scale.set(0); tl.wait(0.15 + n * 0.1).then(() => tl.tween(c, { s: 1 }, 0.4, E.outBack));
  });
  return {};
});
defineScreen('build', ({ view, tl, opts = {} }) => {
  const { cx } = stage, key = SETS[opts.set] ? opts.set : 'chair', set = SETS[key], PCS = set.pieces;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const ghosts = view.addChild(new Container()), built = view.addChild(new Container()), shelf = view.addChild(new Container()), ui = view.addChild(new Container());
  built.sortableChildren = true; ghosts.sortableChildren = true;
  homeButton(tl, ui);
  // back to the four choices: bottom left, where the movie page has its Intro and Inventions buttons (Noam 2026-12-08)
  const back = ui.addChild(makeButton(tl, { ...BTN.puzzle, r: 46, onTap: () => go('puzzle') })); back.position.set(78, 824);
  // Noam 2026-12-08: no "Build the chair! Drag each part to its place" any more. The invention stands whole on the left, wobbles, and
  // falls apart onto the shelf, the way the syringe site's puzzle opens; that shows what to do without a word.
  cap().classList.remove('on'); let live = false;
  // the name bubble: white, with a little tail, the same as the Intro and Inventions buttons' on the movie page
  const bub = ui.addChild(new Container()), bubG = bub.addChild(new Graphics()), bubT = bub.addChild(label('', 26)); bub.visible = false; let bubId = 0;
  function showName(name, x, y) {
    bubT.text = t(name); const w = bubT.width + 34, h = 46;
    bubG.clear().roundRect(-w / 2, -h - 12, w, h, 16).fill(0xffffff).moveTo(-9, -13).lineTo(0, 0).lineTo(9, -13).fill(0xffffff);
    bubT.position.set(0, -h / 2 - 12); bub.position.set(x, Math.max(80, y)); bub.visible = true; bub.alpha = 1; bub.scale.set(0.3); tl.stop(bub); tl.tween(bub, { s: 1 }, 0.22, E.outBack);
    const id = ++bubId; tl.wait(1.7).then(() => { if (id === bubId) tl.tween(bub, { alpha: 0 }, 0.25).then(() => { if (id === bubId) bub.visible = false; }); });
  }
  // sizes: the finished machine on the left, the loose pieces in one tight rectangle on the right; both shrink together until they fit
  const x0 = Math.min(...PCS.map(p => p.X - p.w / 2)), x1 = Math.max(...PCS.map(p => p.X + p.w / 2)), y0 = Math.min(...PCS.map(p => p.Y - p.h / 2)), y1 = Math.max(...PCS.map(p => p.Y + p.h / 2));
  const leftW = cx - 150, leftH = 640, rightW = stage.W - cx - 80, rightH = 660;
  const byKey = Object.fromEntries(PCS.map(p => [p.key, p])), G = 26;      // G: the gap between pieces, in art px
  const cols = SHELVES[key].map(rows => {
    const rs = rows.map(r => ({ items: r.map(k => byKey[k]), w: r.reduce((a, k) => a + byKey[k].w, 0) + G * (r.length - 1), h: Math.max(...r.map(k => byKey[k].h)) }));
    return { rows: rs, w: Math.max(...rs.map(r => r.w)), h: rs.reduce((a, r) => a + r.h, 0) + G * (rs.length - 1) };
  });
  const SW = cols.reduce((a, c) => a + c.w, 0) + G * (cols.length - 1), SH = Math.max(...cols.map(c => c.h));
  const K = Math.min(leftW / (x1 - x0), leftH / (y1 - y0), rightW / SW, rightH / SH, 0.5);
  // Noam 2026-12-10: "For all the puzzles, bring the parts a little closer to the left. They don't need to have such huge spacing between
  // the complete and the parts": the pieces start a fixed, modest gap to the right of the finished machine (it used to hug the right
  // edge), and the two together sit in the middle of the page, clear of the buttons on the left.
  const WW = (x1 - x0) * K, GAP = Math.max(40, Math.min(96, stage.W - 160 - WW - SW * K)), L0 = Math.max(130, (stage.W - (WW + GAP + SW * K)) / 2);
  const at = p => ({ x: L0 + WW / 2 + (p.X - (x0 + x1) / 2) * K, y: 470 + (p.Y - (y0 + y1) / 2) * K });
  const homes = {}; let sx = L0 + WW + GAP; const sy = 480 - SH * K / 2;
  cols.forEach(c => {
    const vgap = c.rows.length > 1 ? (SH - c.rows.reduce((a, r) => a + r.h, 0)) / (c.rows.length - 1) : 0;
    let y = c.rows.length > 1 ? 0 : (SH - c.h) / 2;
    c.rows.forEach(r => {
      const nat = r.items.reduce((a, p) => a + p.w, 0), hgap = r.items.length > 1 ? (c.w - nat) / (r.items.length - 1) : 0;
      let x = r.items.length > 1 ? 0 : (c.w - nat) / 2;
      r.items.forEach(p => { homes[p.key] = { x: sx + (x + p.w / 2) * K, y: sy + (y + r.h - p.h / 2) * K }; x += p.w + hgap; });
      y += r.h + vgap;
    });
    sx += (c.w + G) * K;
  });
  let placed = 0; const done = {};
  window.__puzzle = { homes, goals: Object.fromEntries(PCS.map(p => [p.key, at(p)])), done: () => Object.keys(done).filter(k => !k.startsWith('at:')) };      // for the test script
  Promise.all(PCS.flatMap(p => [Assets.load(`art/puzzle/${p.key}.png`), Assets.load(`art/puzzle/${p.key}-s.png`)])).then(tex => {
    if (tl.dead) return;
    const loose = [];
    PCS.forEach((part, n) => {
      const goal = at(part), home = homes[part.key];
      const g = ghosts.addChild(new Sprite(tex[n * 2 + 1])); g.anchor.set(0.5); g.scale.set(K); g.position.set(goal.x, goal.y); g.zIndex = part.z;
      const p = built.addChild(new Sprite(tex[n * 2])); p.anchor.set(0.5); p.position.set(goal.x, goal.y); p.scale.set(K); p.zIndex = part.z; loose.push({ p, home });      // whole at first
      p.eventMode = 'static'; p.cursor = 'pointer'; if (Math.max(part.w, part.h) * K < 90) {         // small pieces: an easy touch, but never reaching over a neighbour (a row of tiny pieces sits close together)
        const tiny = PCS.filter(o => o !== part && Math.max(o.w, o.h) * K < 90).map(o => Math.hypot(homes[o.key].x - home.x, homes[o.key].y - home.y));
        p.hitArea = new Circle(0, 0, Math.min(45, ...tiny.map(d_ => d_ / 2 - 1)) / K);
      } else if (Math.min(part.w, part.h) * K < 44) {      // long thin pieces (a tube, a shaft, a pipe): a finger-wide place to press
        const hw = Math.max(part.w, 44 / K), hh = Math.max(part.h, 44 / K); p.hitArea = new Rectangle(-hw / 2, -hh / 2, hw, hh);
      }
      p.on('pointerdown', e => {
        if (p.done || !live) return;
        sfx.lift(); shelf.addChild(p);
        showName(part.name, p.x, p.y - part.h * K / 2 - 6); speak('name_' + part.v);      // its name, and nothing more (Noam 2026-12-08: "Just call the part name")
        const off = { x: p.x - shelf.toLocal(e.global).x, y: p.y - shelf.toLocal(e.global).y };
        drag(e, {
          move(q) { p.position.set(q.x + off.x, q.y + off.y); bub.position.set(p.x, Math.max(80, p.y - part.h * K / 2 - 6)); },
          end() {
            // look-alike pieces (the three lenses, the two wheels) may go in any of their places
            const twins = PCS.filter(o => o.v === part.v && Math.abs(o.w - part.w) < 4 && Math.abs(o.h - part.h) < 4 && !done['at:' + o.key]).map(o => ({ o, g: at(o) })).sort((a, b) => Math.hypot(p.x - a.g.x, p.y - a.g.y) - Math.hypot(p.x - b.g.x, p.y - b.g.y));
            const best = twins[0];
            if (best && Math.hypot(p.x - best.g.x, p.y - best.g.y) < 120) {
              p.done = true; p.eventMode = 'none'; placed++; done[part.key] = p; done['at:' + best.o.key] = p; p.slot = best.o.key;
              built.addChild(p); p.zIndex = best.o.z;
              tl.tween(p, { x: best.g.x, y: best.g.y }, 0.18, E.outBack); sfx.clunk(); punch(tl, built, 0.02);
              sparkle(best.g, [0xffffff, PINK], 6, 80);
              // a piece that hides others stays see-through until they are in
              PCS.forEach(o => { const c = done['at:' + o.key]; if (c && o.cover) c.alpha = o.cover.every(k => done['at:' + k]) ? 1 : 0.5; });
              if (placed === PCS.length) finish();
            } else { sfx.boing(); tl.tween(p, { x: home.x, y: home.y }, 0.3, E.outBack); }
          },
        });
      });
    });
    // the opening: whole, a wobble, then it pops apart onto the shelf (left to right, top to bottom)
    ghosts.alpha = 0;
    (async () => {
      await tl.wait(0.8);
      await tl.run(0.5, u => { built.x = Math.sin(u * 26) * 7 * u; });
      built.x = 0; if (tl.dead) return;
      const mid = at({ X: (x0 + x1) / 2, Y: (y0 + y1) / 2 });
      sfx.pop(0.8); puff(mid, 0xffffff, 9, 22);
      tl.tween(ghosts, { alpha: 1 }, 0.4);
      loose.sort((a, b) => a.home.x - b.home.x || a.home.y - b.home.y);
      await Promise.all(loose.map((q, i) => tl.wait(i * 0.06).then(() => { sfx.pop(1 + i * 0.05); shelf.addChild(q.p); return tl.tween(q.p, { x: q.home.x, y: q.home.y }, 0.5, E.outBack); })));
      live = true;
    })();
  }).catch(() => {});
  async function finish() {
    await tl.wait(0.4);
    try { localStorage.setItem('dentist-puzzle-done', '1'); } catch (e) {}
    confetti(); sfx.fanfare(); ghosts.visible = false;
    tell(`You built the ${set.name}!`); speak('say_done_' + key);
    // on to the next one, with no end screen: the choices come back after a moment
    await tl.wait(2.6);
    if (!tl.dead) go('puzzle');
  }
  return {};
});

// ---------- the game: shine Yeti's teeth ----------
// Levels build up (Noam 2026-12-08: "it needs to build up different levels, different difficulties, keep engaging"):
//   1  three teeth a row: polish the spots, wash the bubbles, drink the water
//   2  four teeth, and some spots are hiding: the mirror finds them first
//   3  five teeth, and food is stuck between them: the squirter washes it out
//   4  top and bottom teeth
//   5  some spots are extra sticky and take twice the rubbing
//   6+ the lot, with more of everything
// Still no scores, timers or wrong moves. Every level earns a sticker, and the game opens on the level you had reached.
function toothShape(s, f = 1) {                 // f = -1: a top tooth, hanging down (its face stays the right way up)
  const g = new Graphics(), Y = v => v * s * f;
  g.moveTo(-84 * s, Y(-168)).bezierCurveTo(-84 * s, Y(-212), -38 * s, Y(-214), 0, Y(-196)).bezierCurveTo(38 * s, Y(-214), 84 * s, Y(-212), 84 * s, Y(-168))
    .bezierCurveTo(84 * s, Y(-120), 66 * s, Y(-92), 58 * s, Y(-44)).bezierCurveTo(54 * s, Y(-14), 34 * s, Y(-4), 26 * s, Y(-26)).bezierCurveTo(20 * s, Y(-44), 12 * s, Y(-56), 0, Y(-56))
    .bezierCurveTo(-12 * s, Y(-56), -20 * s, Y(-44), -26 * s, Y(-26)).bezierCurveTo(-34 * s, Y(-4), -54 * s, Y(-14), -58 * s, Y(-44)).bezierCurveTo(-66 * s, Y(-92), -84 * s, Y(-120), -84 * s, Y(-168)).fill(0xffffff);
  const ey = Y(-132);
  g.circle(-17 * s, ey, 7 * s).fill(0x000000).circle(17 * s, ey, 7 * s).fill(0x000000);
  g.ellipse(-34 * s, ey + 14 * s, 11 * s, 7 * s).fill(0xf87964).ellipse(34 * s, ey + 14 * s, 11 * s, 7 * s).fill(0xf87964);
  g.moveTo(-9 * s, ey + 12 * s).quadraticCurveTo(0, ey + 24 * s, 9 * s, ey + 12 * s).stroke({ width: 4.2 * s, color: 0x000000, cap: 'round' });
  return g;
}
const FACE_AT = {"polisher": {"x": 144.5, "y": 362.5, "w": 81, "h": 37, "col": "f9b9d2", "W": 197, "H": 495}, "squirter": {"x": 66.5, "y": 338.5, "w": 81, "h": 37, "col": "5ea5c9", "W": 139, "H": 471}, "straw": {"x": 85.5, "y": 349.5, "w": 81, "h": 37, "col": "f7931e", "W": 138, "H": 482}, "mirror": {"x": 275.0, "y": 82.0, "w": 68, "h": 32, "col": "c9ced6", "W": 390, "H": 156}};
const TOOL = {
  // tip: where the working end is in the art. lean: how far a held tool leans, so its handle goes off to the right, to a right hand.
  // On the TOP teeth the tip points up; on the BOTTOM teeth the tool is mirrored top to bottom, so the tip points down
  // (Noam 2026-12-08: "the tools can clean things properly facing up, or you flip them ... they need to be mirrored as well").
  // face: where the art's own little face is (px in the picture); the game covers it and draws one that always stays upright.
  // (Noam 2026-12-08: for the top teeth the tools do not flip, "they can just turn 45 degrees and clean from the bottom up")
  mirror: { tip: [0.1, 0.5], lean: 0.785, face: FACE_AT.mirror }, polisher: { tip: [0.16, 0.06], lean: 0.785, face: FACE_AT.polisher },
  squirter: { tip: [0.2, 0.04], lean: 0.785, face: FACE_AT.squirter }, straw: { tip: [0.16, 0.04], lean: 0.785, face: FACE_AT.straw },
  // Noam 2026-12-08 (later): "more intuitive to take the squirter and the straw and to turn them on a 45-degree angle to either clean the
  // top or the bottom as opposed to have them straight up and down": held, they lean 45 degrees, tip up-left for the top teeth and (mirrored
  // top to bottom) tip down-left for the bottom teeth; the handle trails off to the lower or upper left, under the finger.
  // Noam 2026-12-08: "Everywhere change the position of the tools to face left ... Then they're in a perfect position to be cleaning top
  // teeth": the three powered tools now bend to the LEFT (as they stand in the tray), so on the top teeth they work just as they are, with
  // no turn at all; on the bottom teeth they are mirrored top to bottom, as before.
};
TOOL.floss = { lean: -0.785, draw() {              // a floss pick: a little fork with the floss across it; the floss is its working end
  const c = new Container(), g = c.addChild(new Graphics());
  g.roundRect(-13, 62, 26, 300, 13).fill(0x2fb5a3);
  g.moveTo(-40, -6).lineTo(-40, 40).quadraticCurveTo(-40, 70, 0, 70).quadraticCurveTo(40, 70, 40, 40).lineTo(40, -6).stroke({ width: 16, color: 0x2fb5a3, cap: 'round', join: 'round' });
  g.moveTo(-40, 0).lineTo(40, 0).stroke({ width: 6, color: 0xffffff, cap: 'round' });
  return c;
} };
TOOL.brush = { lean: -0.785, draw() {              // a toothbrush: the bristles are its working end
  const c = new Container(), g = c.addChild(new Graphics());
  for (let i = 0; i < 5; i++) g.roundRect(-34, -62 + i * 26, 44, 20, 9).fill(0xffffff);
  g.roundRect(0, -74, 34, 150, 16).fill(0x783382).roundRect(4, 60, 26, 330, 13).fill(0x783382).roundRect(4, 160, 26, 120, 13).fill(0xf186b5);
  c.pivot.set(-30, 0);
  return c;
} };
const STEP = {
  floss: { tool: 'floss', key: 'say_floss', words: 'Time to floss! Slide the floss up and down between the teeth.' },
  brush: { tool: 'brush', key: 'say_brush', words: 'Now it’s time to brush! Make little circles on every tooth, before the sand runs out.' },
  bugs: { tool: 'polisher', key: 'say_bugs', words: 'Look, sugar bugs! Catch them with the polisher.' },
  mirror: { tool: 'mirror', key: 'say_mirror', words: 'Some spots are hiding. Drag the mirror over the teeth to find them.' },
  food: { tool: 'squirter', key: 'say_food', words: 'Food is stuck between the teeth! Drag the squirter over it to wash it out.' },
  polish: { tool: 'polisher', key: 'say_polish', words: 'Sticky spots on Yeti’s teeth! Drag the polisher over each spot to rub it away.' },
  wash: { tool: 'squirter', key: 'say_squirt', words: 'Bubbles! Drag the squirter over them to wash them off.' },
  straw: { tool: 'straw', key: 'say_straw', words: 'Now drag the little straw into the water to drink it up.' },
  // things that MOVE and have to be caught (from the 9th sticker on)
  drops: { tool: 'straw', key: 'say_drops', words: 'Drip, drip! Catch the drops with the little straw.' },
  candy: { tool: 'squirter', key: 'say_candy', words: 'Candy is flying by! Wash it away with the squirter.' },
  twinkle: { tool: 'mirror', key: 'say_twinkle', words: 'A sparkle is hopping from tooth to tooth! Catch it with the mirror.' },
};
// After level 5 the game keeps changing (Noam 2026-12-08: "after 5 stars it gets repetitive"): flossing between the teeth, a toothbrush round
// against a sand timer (no losing: finish in time and the sticker is gold; if the sand runs out it just turns over), and sugar bugs that wander
// and have to be caught. From level 6 the rounds rotate through five different plans.
const LATER = [['mirror', 'floss', 'polish', 'wash', 'straw'], ['brush', 'wash', 'straw'], ['bugs', 'polish', 'wash', 'straw'], ['floss', 'polish', 'brush', 'wash', 'straw'], ['mirror', 'food', 'bugs', 'polish', 'wash', 'straw']];
// From the 9th round on (Noam 2026-12-08: "after 8 stickers, it feels redundant ... a time-based or a catching something that's moving"),
// three new kinds of step join in, all about catching things that move: drops falling from the top to catch with the straw, candy
// flying across to wash away with the squirter, and a sparkle hopping from tooth to tooth to catch with the mirror. They get a little
// quicker as the rounds go on; nothing is ever lost (a missed drop falls again, a candy comes round again).
const LATER2 = [['twinkle', 'polish', 'wash', 'straw'], ['candy', 'floss', 'brush', 'wash', 'straw'], ['bugs', 'drops', 'polish', 'wash', 'straw'],
  ['twinkle', 'food', 'candy', 'polish', 'wash', 'straw'], ['brush', 'drops', 'wash', 'straw'], ['floss', 'twinkle', 'bugs', 'polish', 'wash', 'straw']];
function levelOf(n) {
  const plan = n === 1 ? ['polish', 'wash', 'straw'] : n === 2 ? ['mirror', 'polish', 'wash', 'straw'] : n <= 5 ? ['mirror', 'food', 'polish', 'wash', 'straw'] : n <= 8 ? LATER[(n - 6) % LATER.length] : LATER2[(n - 9) % LATER2.length];
  return { n: n <= 6 ? [3, 4, 5, 4, 5, 5][n - 1] : 4 + (n % 2), rows: n >= 4 ? 2 : 1, sticky: n >= 5, extra: n >= 6 && n % 2 === 0, plan, hidden: plan.includes('mirror'), food: plan.includes('food') };
}
export const savedLevel = () => { try { return Math.max(1, Number(localStorage.getItem('dentist-game-level')) || 1); } catch (e) { return 1; } };
const STICKER = [0xf2e703, 0xf186b5, 0xf7931e, 0x2fb5a3, 0x783382, 0x3f9be0];
function starShape(r, c) {
  const g = new Graphics(), pts = [];
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; pts.push(Math.cos(a) * q, Math.sin(a) * q); }
  g.poly(pts).fill(0xffffff).stroke({ width: r * 0.34, color: 0xffffff, join: 'round' });
  g.poly(pts.map(v => v * 0.8)).fill(c).stroke({ width: r * 0.2, color: c, join: 'round' });
  return g;
}
defineScreen('game', ({ view, tl, opts = {} }) => {
  const { cx } = stage, round = opts.round || 1, L = levelOf(round);
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const B = { x: cx - 270, y: 480, r: 330 };                      // the round window onto Yeti's teeth, like the movie's
  const win = view.addChild(new Container());
  win.mask = view.addChild(new Graphics().circle(B.x, B.y, B.r).fill(0xffffff));
  win.addChild(new Graphics().circle(B.x, B.y, B.r).fill(INK));
  const s = L.rows === 2 ? Math.min(0.95, 600 / (L.n * 178)) : Math.min(1.45, 600 / (L.n * 178));
  const gumY = L.rows === 2 ? B.y + 215 : B.y + 150, baseLo = gumY + 34 * s, baseUp = B.y - 215 - 34 * s;
  const teeth = [], spots = [], foam = [], bits = [], gaps = [], bugs = [];
  const teethC = win.addChild(new Container()), bitsC = win.addChild(new Container()), dirt = win.addChild(new Container());
  const rows = L.rows === 2 ? [[baseLo, 1], [baseUp, -1]] : [[baseLo, 1]];
  rows.forEach(([base, f], r) => {
    for (let i = 0; i < L.n; i++) {
      const tx = B.x + (i - (L.n - 1) / 2) * 178 * s, g = teethC.addChild(toothShape(s, f)); g.position.set(tx, base); teeth.push(g);
      g.f = f; g.prog = 0;
      [[-36, -176], [40, -160], [-4, -84], [30, -92]].forEach(([dx, dy], k) => {
        if (!L.plan.includes('polish')) return;
        if (k === 3 && !L.extra) return;
        if (k === 2 && !L.extra && (i + r) % 2) return;
        if (round === 1 && k === 1 && i === 1) return;
        const hidden = L.hidden && k === 0 && (i + r) % 2 === 0, sticky = L.sticky && k === 1 && (i + r) % 2 === 1;
        const q = dirt.addChild(new Graphics()), rad = (15 + ((i * 7 + k * 5) % 6)) * s * (sticky ? 1.25 : 1), col = sticky ? 0x9fb02a : 0xc9d94a;
        q.circle(0, 0, rad).fill(col).circle(rad * 0.5, rad * 0.45, rad * 0.55).fill(col).circle(-rad * 0.3, -rad * 0.2, rad * 0.22).fill(sticky ? 0x7d8c1c : 0xa9ba2c);
        q.position.set(tx + dx * s, base + dy * s * f);
        const sp = { g: q, life: sticky ? 2 : 1, max: sticky ? 2 : 1, hidden };
        if (hidden) {                                // it cannot be seen yet: only a little twinkle gives it away
          q.visible = false;
          sp.tw = dirt.addChild(new Graphics()); star4(sp.tw, 9 * s); sp.tw.position.copyFrom(q.position);
        }
        spots.push(sp);
      });
      if (L.plan.includes('floss') && i < L.n - 1) {     // plaque hiding between two teeth, where only floss can reach
        const b = bitsC.addChild(new Graphics());
        for (let k = 0; k < 3; k++) b.circle((k % 2 ? 3 : -3) * s, (-150 + k * 42) * s * f, 8 * s).fill(0xe7d36a);
        b.position.set(tx + 89 * s, base); gaps.push({ g: b, x: tx + 89 * s, y0: Math.min(base - 210 * s * f, base - 30 * s * f), y1: Math.max(base - 210 * s * f, base - 30 * s * f), life: 1 });
      }
      if (L.food && i < L.n - 1) {                   // a bit of food wedged between two teeth, by the gum
        const b = bitsC.addChild(new Graphics()), c = [0xf7931e, 0x63bd7d, 0xec7059][(i + r) % 3];
        b.roundRect(-13 * s, -20 * s, 26 * s, 40 * s, 9 * s).fill(c); b.rotation = ((i % 2) - 0.5) * 0.5;
        b.position.set(tx + 89 * s, base - 78 * s * f); bits.push({ g: b, life: 1, f });
      }
    }
  });
  function star4(g, r) { g.moveTo(0, -r).quadraticCurveTo(r * 0.15, -r * 0.15, r, 0).quadraticCurveTo(r * 0.15, r * 0.15, 0, r).quadraticCurveTo(-r * 0.15, r * 0.15, -r, 0).quadraticCurveTo(-r * 0.15, -r * 0.15, 0, -r).fill(0xffffff); }
  win.addChild(new Graphics().rect(B.x - B.r, gumY, B.r * 2, B.r).fill(PINK));
  if (L.rows === 2) win.addChild(new Graphics().rect(B.x - B.r, B.y - B.r, B.r * 2, B.r - 215).fill(PINK));
  const puddle = win.addChild(new Graphics()); let level = 0;
  const drawPuddle = () => { puddle.clear(); if (level > 0.01) puddle.ellipse(B.x, gumY + 16, 250 * level, 30 * Math.min(1, level * 1.6)).fill(WATER); };
  const foamC = win.addChild(new Container());
  view.addChild(new Graphics().circle(B.x, B.y, B.r).stroke({ width: 18, color: 0xffffff }));
  const ui = view.addChild(new Container()), toolsC = view.addChild(new Container());
  homeButton(tl, ui);
  // the stickers earned so far, along the bottom right
  let earned = 0; try { earned = Number(localStorage.getItem('dentist-stickers')) || 0; } catch (e) {}
  const strip = ui.addChild(new Container());
  const stripAt = k => ({ x: cx + 330 + (k % 8) * 56, y: 838 });
  for (let k = Math.max(0, earned - 8); k < earned; k++) { const st = strip.addChild(starShape(20, STICKER[k % STICKER.length])); const q = stripAt(k - Math.max(0, earned - 8)); st.position.set(q.x, q.y); }
  // this level's steps, and the tools it needs
  const steps = L.plan.map(k => ({ k, ...STEP[k] }));
  const names = ['mirror', 'floss', 'polisher', 'brush', 'squirter', 'straw'].filter(k => steps.some(q => q.tool === k));
  // the sugar bugs: little round fellows that wander over the teeth; they wait out of sight until their turn
  const bugsC = win.addChild(new Container()); bugsC.visible = false;
  const makeBug = i => {
    const tg = teeth[(i * 3 + 1) % teeth.length], g = bugsC.addChild(new Graphics()), r = 19 * s;
    g.circle(0, 0, r).fill(0x783382).circle(-r * 0.38, -r * 0.15, r * 0.3).fill(0xffffff).circle(r * 0.38, -r * 0.15, r * 0.3).fill(0xffffff)
      .circle(-r * 0.34, -r * 0.12, r * 0.14).fill(0x000000).circle(r * 0.42, -r * 0.12, r * 0.14).fill(0x000000);
    g.moveTo(-r * 0.3, r * 0.42).quadraticCurveTo(0, r * 0.7, r * 0.3, r * 0.42).stroke({ width: 3 * s, color: 0xffffff, cap: 'round' });
    const q = { g, life: 1, bx: tg.x, by: tg.y - 130 * s * tg.f, ph: i * 1.7, sp: 0.9 + 0.06 * Math.min(round, 14) + (i % 3) * 0.15 }; bugs.push(q); return q;
  };
  const nb0 = L.plan.includes('bugs') ? Math.min(7, 3 + Math.floor(round / 3)) : 0; for (let i = 0; i < nb0; i++) makeBug(i);
  // Noam 2026-12-08: "make it get more and more hard ... If you don't catch it in time, they pool up ... and then you lose kind of thing".
  // The drops come faster and faster and every missed one raises the water in Yeti's mouth; the sugar bugs keep arriving. If the water
  // reaches the top, or the bugs get to be too many, that step simply starts over ("Oh no ... Let's try again"): no sticker is lost.
  const BUG_CAP = 11, bugEvery = Math.max(3.2, 6.5 - round * 0.15); let bugT = 0, failing = false;
  // ---- the moving things of the later rounds: drops (straw), candy (squirter), a hopping sparkle (mirror) ----
  const moversC = win.addChild(new Container()), drops = [], candies = []; let hop = null, caught = 0, need = 0, pips = [];
  const pipRow = n => {                               // how many are still to catch: a row of little rings under the window that fill in
    pips.forEach(g => g.destroy()); pips = [];
    for (let i = 0; i < n; i++) { const g = ui.addChild(new Graphics().circle(0, 0, 9).stroke({ width: 4, color: 0xffffff })); g.position.set(B.x + (i - (n - 1) / 2) * 30, B.y + B.r + 34); pips.push(g); }
  };
  const pipFill = i => { const g = pips[i]; if (g) { g.clear().circle(0, 0, 11).fill(0xffffff); punch(tl, g, 0.3, 0.3); } };
  const pipsOff = () => { pips.forEach(g => tl.tween(g, { alpha: 0 }, 0.4).then(() => g.destroy())); pips = []; };
  const floodG = win.addChild(new Graphics()), FH = gumY - (B.y - 30), missMax = Math.max(6, 12 - Math.floor(round / 5)); let flood = 0, dropEl = 0;
  const drawFlood = () => { floodG.clear(); if (flood > 0.005) { const top = gumY - flood * FH; floodG.rect(B.x - B.r, top, B.r * 2, gumY - top + 60).fill({ color: WATER, alpha: 0.8 }).rect(B.x - B.r, top, B.r * 2, 6).fill({ color: 0xffffff, alpha: 0.5 }); } };
  const addDrop = t0 => { const g = moversC.addChild(new Graphics()); g.poly([-9, 0, 0, -20, 9, 0]).fill(WATER).circle(0, 4, 10.5).fill(WATER).circle(-3, 1, 3).fill({ color: 0xffffff, alpha: 0.7 }); g.visible = false; drops.push({ g, t: t0, on: false, vy: 0 }); };
  const dropWait = () => Math.max(0.12, 0.9 - dropEl * 0.025) * (0.5 + Math.random());
  function startDrops() {
    need = Math.min(12, 6 + Math.floor(round / 4)); caught = 0; pipRow(need); dropEl = 0; flood = 0; drawFlood();
    while (drops.length > 3) drops.pop().g.destroy();
    while (drops.length < 3) addDrop(0.4 + drops.length * 0.9);
    drops.forEach((q, i) => { q.on = false; q.g.visible = false; q.t = 0.4 + i * 0.9; });
  }
  function softFail(kind) {                           // too much: a gentle start-over of this one step
    if (failing) return; failing = true;
    sfx.boing(); tell(kind === 'drops' ? 'Oh no, too much water! Let’s try again.' : 'Oh no, too many sugar bugs! Let’s try again.'); speak(kind === 'drops' ? 'say_flood' : 'say_toomany');
    if (kind === 'drops') {
      drops.forEach(q => { q.on = false; q.g.visible = false; });
      const f0 = flood; tl.run(1.6, u => { flood = f0 * (1 - u); drawFlood(); }).then(() => { startDrops(); failing = false; });
    } else {
      bugs.slice(nb0).forEach(q => { if (q.life > 0) { q.life = 0; tl.tween(q.g, { s: 0, alpha: 0 }, 0.4).then(() => { q.g.visible = false; }); } });
      bugT = 0; tl.wait(1.8).then(() => { failing = false; });
    }
  }
  function startCandy() {
    const n = Math.min(7, 3 + Math.floor(round / 4));
    for (let i = 0; i < n; i++) {
      const g = moversC.addChild(new Graphics()), c = [0xf186b5, 0xf7931e, 0x63bd7d, 0x3f9be0][i % 4];
      g.poly([-14, 0, -30, -12, -30, 12]).fill(c).poly([14, 0, 30, -12, 30, 12]).fill(c).roundRect(-17, -12, 34, 24, 10).fill(c).roundRect(-5, -12, 10, 24, 2).fill({ color: 0xffffff, alpha: 0.75 });
      candies.push({ g, life: 1, x: B.x + B.r + 70 + i * 170, y0: L.rows === 2 ? B.y + ((i % 3) - 1) * 46 : B.y - 70 - (i % 3) * 52, v: 80 + 6 * Math.min(round, 18) + (i % 3) * 22, ph: i * 1.3 });
    }
  }
  const hopSpot = i => ({ x: teeth[i].x, y: teeth[i].y - 130 * s * teeth[i].f });
  function hopTo(i) { hop.i = i; hop.t = 0; const q = hopSpot(i); hop.g.position.set(q.x, q.y); hop.g.scale.set(0); tl.stop(hop.g); tl.tween(hop.g, { s: 1 }, 0.25, E.outBack); }
  function startTwinkle() {
    need = round > 14 ? 6 : 5; caught = 0; pipRow(need);
    const g = moversC.addChild(new Graphics()); g.circle(0, 0, 34 * s).fill({ color: 0xf2e703, alpha: 0.35 }); star4(g, 30 * s);
    hop = { g, i: 0, t: 0, every: Math.max(1.0, 2.0 - round * 0.04) }; hopTo(Math.floor(Math.random() * teeth.length));
  }
  const hopOn = () => { let i = Math.floor(Math.random() * (teeth.length - 1)); if (i >= hop.i) i++; hopTo(i); };
  // the sand timer of the toothbrush round
  const glass = ui.addChild(new Graphics()); glass.position.set(cx + 190, 250);      // clear of the words at the top glass.visible = false;
  let sand = 0, sandOn = false, late = false; const SAND_T = Math.max(14, teeth.length * 3.2);
  const drawGlass = () => {
    const f = Math.min(1, sand / SAND_T), w = 40, h = 58;
    glass.clear().moveTo(-w, -h).lineTo(w, -h).lineTo(4, 0).lineTo(w, h).lineTo(-w, h).lineTo(-4, 0).closePath().fill(0xffffff);
    const a = 1 - f; if (a > 0.02) glass.moveTo(-(w - 8) * a - 2, -(h - 8) * a).lineTo((w - 8) * a + 2, -(h - 8) * a).lineTo(2, -3).lineTo(-2, -3).closePath().fill(0xf2a900);
    if (f > 0.02) glass.moveTo(-(w - 8), h - 6).lineTo(w - 8, h - 6).lineTo((w - 8) * (1 - f), h - 6 - (h - 14) * f).lineTo(-(w - 8) * (1 - f), h - 6 - (h - 14) * f).closePath().fill(0xf2a900);
    glass.roundRect(-w - 6, -h - 10, 2 * w + 12, 12, 6).fill(INK).roundRect(-w - 6, h - 2, 2 * w + 12, 12, 6).fill(INK);
  };
  let step = -1, ring = null, held = null; const tools = {};
  Promise.all(names.map(k => TOOL[k].draw ? null : Assets.load(`art/puzzle/${k}.png`))).then(tex => {
    const gapX = Math.min(150, 380 / Math.max(1, names.filter(k => k !== 'mirror').length - 1));      // (the whole row stays on the page, even with four tools)
    if (tl.dead) return;
    let col = 0;
    names.forEach((k, i) => {
      const sp = toolsC.addChild(TOOL[k].draw ? TOOL[k].draw() : new Sprite(tex[i])); if (sp.anchor) sp.anchor.set(...TOOL[k].tip); sp.scale.set(0.62);
      if (TOOL[k].face) {
      // its face: the drawn one is covered in the body's colour, and a new one rides along, always the right way up
      const F = TOOL[k].face, fpt = { x: F.x - TOOL[k].tip[0] * F.W, y: F.y - TOOL[k].tip[1] * F.H };
      sp.addChild(new Graphics().roundRect(fpt.x - F.w / 2, fpt.y - F.h / 2, F.w, F.h, 8).fill(parseInt(F.col, 16)));
      const face = toolsC.addChild(new Graphics());
      face.circle(-8.5, -2.5, 3.4).fill(0x000000).circle(8.5, -2.5, 3.4).fill(0x000000).ellipse(-17, 4, 5.6, 3.4).fill(0xf87964).ellipse(17, 4, 5.6, 3.4).fill(0xf87964);
      face.moveTo(-4.5, 3).quadraticCurveTo(0, 9, 4.5, 3).stroke({ width: 2.3, color: 0x000000, cap: 'round' });
      tl.every(() => { if (sp.destroyed || face.destroyed) return; toolsC.addChild(face); face.position.copyFrom(toolsC.toLocal(sp.toGlobal(fpt))); face.alpha = sp.alpha; });
      }
      const home = k === 'mirror' ? { x: cx + 330, y: 690 } : { x: cx + 330 + (col++) * gapX - 50, y: 300 };      // (a picture tool hangs from its tip, which is now on its left: its place moves left to keep it on the page)
      if (TOOL[k].draw) sp.hitArea = new Rectangle(-75, -90, 150, 490);      // thin things, easy to grab (a drawn tool stands under its tip; the others hang left of theirs)
      sp.position.set(home.x, home.y);
      sp.eventMode = 'static'; sp.cursor = 'pointer';
      const tool = { k, sp, home }; tools[k] = tool;
      sp.on('pointerdown', e => {
        if (step >= steps.length) return;
        if (k !== steps[step].tool) { sfx.boing(); punch(tl, sp, 0.1, 0.35); tell(steps[step].words); speak(steps[step].key); return; }      // not its turn: a wobble, and the words again
        sfx.lift(); held = tool; if (ring) { ring.stop(); ring = null; }
        toolsC.addChild(sp); tl.stop(sp);
        let low = null;                              // working on the bottom teeth (mirrored, tip down) or the top teeth (tip up)
        const at = q => {
          const free = steps[step] && (steps[step].k === 'candy' || steps[step].k === 'drops');      // chasing things through the middle of the mouth: the tool never turns over, its tip stays just up and left of the finger
          const want = free ? false : L.rows === 1 ? true : low === null ? q.y > B.y : low ? q.y > B.y - 40 : q.y > B.y + 40;      // a little slack, so it does not flicker at the middle
          // Noam 2026-12-10: "All the tools, when you clean the up teeth, need to be at a 45-degree angle where the top is on the left
          // side and the bottom is on the right side. And when they're cleaning the bottom [teeth, the tool's] bottom needs to be on the
          // left side, again, 45-degree angle, and the top on the right side." So every tool is held the same way: on the top teeth its
          // working end points up and to the left, the handle trailing down to the right; on the bottom teeth it is turned over, the
          // working end down and to the right, the handle up to the left. (The brush's bristles then face the teeth both times.)
          if (want !== low) { low = want; sp.scale.set(0.62, low ? -0.62 : 0.62); tl.stop(sp); tl.tween(sp, { rotation: -0.785 }, 0.15, E.out); }
          sp.position.set(q.x + (low ? 60 : -60), q.y + (low ? 90 : -90));      // the finger holds the handle: the working end is just off it, up-left or down-right
        };
        at(toolsC.toLocal(e.global));
        drag(e, {
          move(q) { at(q); },
          end() { held = null; sp.scale.set(0.62); tl.stop(sp); tl.tween(sp, { x: home.x, y: home.y, rotation: 0 }, 0.3, E.outBack); if (step < steps.length) ringOn(); },
        });
      });
    });
    window.__game = { state: () => ({ flood, failing, bugs: bugs.filter(q => q.life > 0).length, bugAt: bugs.filter(q => q.life > 0).map(q => ({ x: q.g.x, y: q.g.y })) }), movers: () => ({ drops: drops.filter(q => q.on).map(q => ({ x: q.g.x, y: q.g.y })), candies: candies.filter(q => q.life > 0).map(q => ({ x: q.g.x, y: q.g.y })), hop: hop && { x: hop.g.x, y: hop.g.y }, caught, need }), steps: steps.map(q => q.k), tools: steps.map(q => q.tool), homes: Object.fromEntries(Object.values(tools).map(q => [q.k, q.home])) };      // for the test script
    next(true);
  }).catch(e => console.error(e));
  function ringOn() {
    if (ring) ring.stop(); ring = null;
    const tool = steps[step] && tools[steps[step].tool]; if (!tool || held === tool) return;
    // Noam 2026-12-10: "Have that circle in the center of the tool, because we don't know which tool you mean when it's not centered on it"
    const lb = tool.sp.getLocalBounds(), k_ = Math.abs(tool.sp.scale.x);
    ring = invite(tl, ui, tool.home.x + (lb.x + lb.width / 2) * k_, tool.home.y + (lb.y + lb.height / 2) * k_, tool.k === 'mirror' ? 80 : 90);
  }
  function next(first) {
    step++;
    if (step >= steps.length) return finish();
    const st = steps[step];
    Object.values(tools).forEach(q => { q.sp.alpha = q.k === st.tool ? 1 : 0.4; });
    if (st.k === 'bugs') { bugsC.visible = true; bugs.forEach((q, i) => { q.g.scale.set(0); tl.wait(i * 0.08).then(() => tl.tween(q.g, { s: 1 }, 0.3, E.outBack)); }); }
    if (st.k === 'brush') { glass.visible = true; sand = 0; sandOn = false; late = false; drawGlass(); }
    if (st.k === 'drops') startDrops(); if (st.k === 'candy') startCandy(); if (st.k === 'twinkle') startTwinkle();
    tell(st.words);
    const keys = [st.key];
    if (first && round === 4) keys.unshift('say_top');                    // the first time both rows show
    if (st.k === 'polish' && L.sticky) keys.push('say_sticky');
    speak(...keys);
    ringOn();
  }
  let tick = 0, tw = 0, last = null;
  tl.every(dt => {
    tick += dt; tw += dt;
    for (const q of bugs) if (q.life > 0) q.g.position.set(q.bx + Math.sin(tw * q.sp + q.ph) * 70 * s, q.by + Math.cos(tw * q.sp * 1.3 + q.ph) * 46 * s);
    const now = steps[step] && steps[step].k;         // the moving things keep moving whether or not a tool is held
    if (now === 'drops' && !failing) {
      dropEl += dt;
      if (drops.length < Math.min(6, 3 + Math.floor(dropEl / 7))) addDrop(0.2);      // more of them as time goes by
      for (const q of drops) {
        if (!q.on) { q.t -= dt; if (q.t <= 0) { q.g.position.set(B.x + (Math.random() - 0.5) * 2 * (B.r - 120), B.y - B.r + 24); q.vy = 105 + Math.random() * 55 + Math.min(round, 20) * 3 + dropEl * 2.5; q.on = true; q.g.visible = true; q.g.alpha = 1; } }
        else {
          q.g.y += q.vy * dt;
          if (q.g.y > gumY - 6 - flood * FH) {         // missed: it lands in the water, and the water rises
            q.on = false; q.g.visible = false; q.t = dropWait(); sfx.drip();
            flood = Math.min(1, flood + 1 / missMax); drawFlood();
            if (flood >= 1) softFail('drops');
          }
        }
      }
    }
    if (now === 'bugs' && !failing) {                   // more sugar bugs keep arriving until they are all caught
      const alive = bugs.filter(q => q.life > 0).length;
      if (alive > 0) { bugT += dt; if (bugT > bugEvery) { bugT = 0; const q = makeBug(bugs.length); q.g.scale.set(0); tl.tween(q.g, { s: 1 }, 0.3, E.outBack); sfx.pop(0.7); } }
      if (alive >= BUG_CAP) softFail('bugs');
    }
    if (now === 'candy') for (const q of candies) if (q.life > 0) {
      q.x -= q.v * dt * (q.wet ? 0.35 : 1); q.wet = false; if (q.x < B.x - B.r - 70) q.x = B.x + B.r + 70;
      q.g.position.set(q.x, q.y0 + Math.sin(tw * 2 + q.ph) * 26); q.g.rotation = Math.sin(tw * 3 + q.ph) * 0.3;
    }
    if (now === 'twinkle' && hop) { hop.t += dt; hop.g.rotation = tw * 0.9; if (hop.t > hop.every) hopOn(); }
    if (sandOn && steps[step] && steps[step].k === 'brush') {
      sand += dt; drawGlass();
      if (sand >= SAND_T) { sand = 0; late = true; tell('Almost there! Keep brushing.'); speak('say_almost'); tl.tween(glass, { rotation: glass.rotation + Math.PI }, 0.5, E.outBack); }
    }
    const moved = held && last ? Math.hypot(held.sp.x - last.x, held.sp.y - last.y) : 0, dyMoved = held && last ? Math.abs(held.sp.y - last.y) : 0;
    last = held ? { x: held.sp.x, y: held.sp.y } : null;
    for (const q of spots) if (q.tw) { q.tw.alpha = 0.35 + 0.65 * Math.abs(Math.sin(tw * 2.2 + q.g.x * 0.03)); q.tw.rotation = tw * 0.8; }
    if (!held || step >= steps.length || held.k !== steps[step].tool) return;            // only the tool whose turn it is does anything
    const p = held.sp.position, mode = steps[step].k;
    if (mode === 'floss') {
      let left = 0;
      for (const q of gaps) {
        if (q.life <= 0) continue;
        if (Math.abs(p.x - q.x) < 34 * s + 16 && p.y > q.y0 - 40 && p.y < q.y1 + 40) {
          q.life -= dyMoved / (330 * s); q.g.alpha = Math.max(0.15, q.life);
          if (dyMoved > 2 && tick > 0.1) { tick = 0; sfx.plink(1 + Math.floor(Math.random() * 3)); }
          if (q.life <= 0) { q.g.visible = false; sparkle({ x: q.x, y: (q.y0 + q.y1) / 2 }, [0xffffff, 0xf2e703], 5, 60); sfx.pop(1.2); }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (mode === 'brush') {
      sandOn = true; let left = 0;
      for (const g of teeth) {
        if (g.prog >= 1) continue;
        const ty = g.y - 130 * s * g.f;
        if (Math.hypot(p.x - g.x, p.y - ty) < 95 * s + 20) {
          g.prog += moved / (520 * s);
          if (!g.fm) {                                 // toothbrush foam: a frothy ring of little bubbles round the tooth (not the polisher's few big blobs)
            g.fm = foamC.addChild(new Graphics());
            for (let k = 0; k < 26; k++) {
              const a = k / 26 * Math.PI * 2, wob = ((k * 37) % 11) / 11, rx = (66 + 16 * wob) * s, ry = (88 + 18 * (((k * 53) % 7) / 7)) * s, rad = (7 + ((k * 29) % 9)) * s;
              g.fm.circle(Math.cos(a) * rx, Math.sin(a) * ry, rad).fill({ color: 0xffffff, alpha: 0.96 });
            }
            for (let k = 0; k < 9; k++) g.fm.circle((((k * 41) % 13) / 13 - 0.5) * 150 * s, (((k * 17) % 11) / 11 - 0.5) * 200 * s, (3 + (k % 3) * 1.5) * s).fill({ color: 0xffffff, alpha: 0.9 });
            for (let k = 0; k < 26; k += 3) { const a = k / 26 * Math.PI * 2; g.fm.circle(Math.cos(a) * 70 * s - 3 * s, Math.sin(a) * 92 * s - 3 * s, 2.2 * s).fill({ color: 0xbfe6ee, alpha: 0.9 }); }
            g.fm.position.set(g.x, ty);
          }
          g.fm.alpha = Math.min(1, g.prog); g.fm.scale.set(0.5 + 0.5 * Math.min(1, g.prog));
          if (moved > 2 && tick > 0.09) { tick = 0; sfx.plink(Math.floor(Math.random() * 4)); }
          if (g.prog >= 1) { sparkle({ x: g.x, y: ty }, [0xffffff, 0xf2e703], 5, 60); sfx.pop(1.3); foam.push({ g: g.fm, life: 1 }); }
        }
        if (g.prog < 1) left++;
      }
      if (!left) { sandOn = false; tl.tween(glass, { alpha: 0 }, 0.4); next(); }
    } else if (mode === 'bugs') {
      if (failing) return;
      let left = 0;
      for (const q of bugs) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 50 * s + 26) {
          q.life -= dt * 3.2; q.g.rotation += dt * 14;
          if (q.life <= 0) { sfx.pop(1.4); sparkle({ x: q.g.x, y: q.g.y }, [0xffffff, 0x783382], 6, 70); tl.tween(q.g, { s: 0, alpha: 0 }, 0.2).then(() => { q.g.visible = false; }); }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (mode === 'drops') {
      if (failing) return;
      if (flood > 0.01 && p.y > gumY - flood * FH - 12 && Math.abs(p.x - B.x) < B.r) {      // the straw in the water drinks it down
        flood = Math.max(0, flood - dt * 0.22); drawFlood(); if (tick > 0.12) { tick = 0; sfx.slurp(flood); }
      }
      for (const q of drops) if (q.on && Math.hypot(p.x - q.g.x, p.y - q.g.y) < 56) {
        q.on = false; q.g.visible = false; q.t = dropWait();
        pipFill(caught); caught++; sfx.slurp(0.6); sparkle({ x: q.g.x, y: q.g.y }, [0xffffff, WATER], 5, 60);
        if (caught >= need) { drops.forEach(o => { o.on = false; o.g.visible = false; o.t = 1e9; }); pipsOff(); const f0 = flood; tl.run(0.8, u => { flood = f0 * (1 - u); drawFlood(); }); next(); return; }
      }
    } else if (mode === 'candy') {
      let left = 0;
      for (const q of candies) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 62) {
          q.wet = true; q.life -= dt * 2.2; q.g.alpha = 0.35 + 0.65 * Math.max(0, q.life);
          if (tick > 0.08) { tick = 0; sfx.drip(); const w_ = win.addChild(new Graphics().ellipse(0, 0, 7, 11).fill(WATER)); w_.position.set(q.g.x + (Math.random() - 0.5) * 30, q.g.y); tl.tween(w_, { y: w_.y + 90, alpha: 0 }, 0.3, E.in).then(() => w_.destroy()); }
          if (q.life <= 0) { sfx.pop(1.1); sparkle({ x: q.g.x, y: q.g.y }, [0xffffff, 0xf186b5], 6, 70); tl.tween(q.g, { s: 0, alpha: 0 }, 0.2).then(() => { q.g.visible = false; }); }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (mode === 'twinkle') {
      if (hop && Math.hypot(p.x - hop.g.x, p.y - hop.g.y) < 60 * s + 34) {
        pipFill(caught); caught++; sfx.plink(2 + caught); sparkle({ x: hop.g.x, y: hop.g.y }, [0xffffff, 0xf2e703], 7, 80);
        if (caught >= need) { const g = hop.g; hop = null; tl.tween(g, { s: 0, alpha: 0 }, 0.25).then(() => g.destroy()); pipsOff(); next(); return; }
        hopOn();
      }
    } else if (mode === 'mirror') {
      let left = 0;
      for (const q of spots) {
        if (!q.hidden) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 60 * s + 30) {
          q.hidden = false; q.tw.destroy(); q.tw = null; q.g.visible = true; q.g.scale.set(0); tl.tween(q.g, { s: 1 }, 0.3, E.outBack);
          sparkle({ x: q.g.x, y: q.g.y }, [0xffffff], 5, 50); sfx.plink(4);
        } else left++;
      }
      if (!left) next();
    } else if (mode === 'food') {
      let left = 0;
      for (const q of bits) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 50 * s + 30) {
          q.life -= dt * 1.7; q.g.x += Math.sin(tick * 90) * 1.5;
          if (tick > 0.08) { tick = 0; sfx.drip(); const d = win.addChild(new Graphics().ellipse(0, 0, 7, 11).fill(WATER)); d.position.set(q.g.x + (Math.random() - 0.5) * 30, q.g.y); tl.tween(d, { y: d.y + 90 * q.f, alpha: 0 }, 0.3, E.in).then(() => d.destroy()); }
          if (q.life <= 0) { sfx.pop(0.9); tl.tween(q.g, { y: q.g.y + 260 * q.f, rotation: q.g.rotation + 3, alpha: 0 }, 0.5, E.in).then(() => { q.g.visible = false; }); }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (mode === 'polish') {
      let left = 0;
      for (const q of spots) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 46 * s + 20) {
          q.life -= dt * 2.4; q.g.scale.set(Math.max(0, q.life / q.max)); q.g.rotation += dt * 9;
          if (tick > 0.09) { tick = 0; sfx.plink(Math.floor(Math.random() * 5)); }
          if (q.life <= 0) {
            q.g.visible = false; sparkle({ x: q.g.x, y: q.g.y }, [0xffffff, 0xf2e703], 5, 60); sfx.pop(1.3);
            const fm = foamC.addChild(new Graphics());
            for (let k = 0; k < 5; k++) fm.circle((k - 2) * 11 * s, ((k * 7) % 5 - 2) * 6 * s, (9 + (k * 3) % 5) * s).fill({ color: 0xffffff, alpha: 0.92 }).stroke({ width: 2, color: 0xdfe3e8 });
            fm.position.set(q.g.x, q.g.y); fm.scale.set(0); tl.tween(fm, { s: 1 }, 0.25, E.outBack); foam.push({ g: fm, life: 1 });
          }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (mode === 'wash') {
      let left = 0;
      for (const q of foam) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 60 * s + 24) {
          q.life -= dt * 2.6; q.g.alpha = Math.max(0, q.life);
          if (tick > 0.07) {
            tick = 0; sfx.drip();
            const d = win.addChild(new Graphics().ellipse(0, 0, 8, 12).fill(WATER)); d.position.set(q.g.x + (Math.random() - 0.5) * 40, q.g.y);
            tl.tween(d, { y: gumY + 10 }, 0.35, E.in).then(() => d.destroy());
          }
          if (q.life <= 0) { q.g.visible = false; level = Math.min(1, level + 1 / foam.length); drawPuddle(); }
        }
        if (q.life > 0) left++;
      }
      if (!left) { level = 1; drawPuddle(); next(); }
    } else if (mode === 'straw') {
      if (Math.abs(p.x - B.x) < 250 * level + 50 && Math.abs(p.y - (gumY + 16)) < 120) {      // generous: the finger must not have to go right down to the screen's bottom edge
        level -= dt * 0.55; drawPuddle();
        if (tick > 0.11) { tick = 0; sfx.slurp(level); }
        if (level <= 0.02) { level = 0; drawPuddle(); next(); }
      }
    }
  });
  async function finish() {
    if (ring) ring.stop();
    Object.values(tools).forEach(q => { q.sp.eventMode = 'none'; tl.tween(q.sp, { x: q.home.x, y: q.home.y, rotation: 0, alpha: 1 }, 0.4, E.out); });
    teeth.forEach((g, i) => tl.wait(i * 0.07).then(() => { punch(tl, g, 0.1, 0.4); sparkle({ x: g.x, y: g.y }, [0xffffff, 0xf2e703], 4, 70); sfx.plink(i % 6 + 2); }));
    await tl.wait(0.8);
    try { localStorage.setItem('dentist-game-done', '1'); localStorage.setItem('dentist-game-level', String(round + 1)); localStorage.setItem('dentist-stickers', String(earned + 1)); } catch (e) {}
    const gold = L.plan.includes('brush') && !late;
    confetti(); sfx.fanfare(); tell(gold ? 'Shiny teeth, Yeti! Wow, you earned a gold sticker!' : 'Shiny teeth, Yeti! You earned a sticker!'); speak('say_shiny', gold ? 'say_gold' : 'say_sticker');
    // the sticker: it pops up big, then flies to its place in the row
    const st = ui.addChild(starShape(gold ? 92 : 70, gold ? 0xffc21f : STICKER[earned % STICKER.length])); st.position.set(cx + 470, 300); st.scale.set(0);
    if (gold) sparkle({ x: cx + 470, y: 300 }, [0xffffff, 0xffc21f], 14, 190);
    await tl.tween(st, { s: 1 }, 0.45, E.outBack); await tl.wait(0.7);
    const q = stripAt(Math.min(earned, 7)); if (earned >= 8) strip.children.forEach(c => tl.tween(c, { x: c.x - 56 }, 0.3));
    tl.tween(st, { x: q.x, y: q.y, s: 20 / (gold ? 92 : 70) }, 0.5, E.out); sfx.chime();
    // Noam 2026-12-08: no buttons between levels ("it feels like the game is over"): the next, harder mouth simply comes. Home is always top left.
    await tl.wait(2.2);
    if (!tl.dead) go('game', { round: round + 1 });
  }
  return {};
});
