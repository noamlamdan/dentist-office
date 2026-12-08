// Going to the dentist: the puzzle (build the chair and the tool stand from the app's own pieces) and the game (shine Yeti's teeth with
// the polisher, the squirter and the straw). No scores, no timers, no wrong moves: a tool that is not up yet just wobbles.
import { Text, Sprite, Assets } from '../vendor/pixi.min.mjs';
import { Container, Graphics, Circle, E, stage, defineScreen, go, drag, punch, sfx, sparkle, confetti, captions, invite, loadClips, playClip } from './engine.js?v=8';
import { makeButton } from './art.js?v=8';
import { BTN, homeButton } from './braces_ui.js?v=8';
import { t } from './lang.js?v=8';
import { PIECES } from './puzzle_pieces.js?v=8';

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

// ---------- the puzzle ----------
loadClips(Object.fromEntries(PIECES.map(p => ['name_' + p.key, `voice/${p.key}.mp3`])));
let naming = null, nameId = 0;
function sayName(key) {
  const id = ++nameId;
  if (naming) naming.stop(); naming = null;
  playClip('name_' + key).then(h => { if (id === nameId) naming = h; else h && h.stop(); }).catch(() => {});
}
// Noam 2026-12-08: empty places are solid (the darker teal), like the app's; the loose pieces pack into one tight rectangle; a piece's name
// pops up in a little bubble when it is touched (no big title); with the captions on, a line says what the piece does.
const tell = words => { cap().textContent = t(words); cap().classList.add('on'); };       // shows only while the captions are on
const SHELF = [        // rows of the rectangle, left to right; a list inside a row is a column, top to bottom
  ['backrest', 'tool-stand', ['leg-rest', 'foot-pedal'], ['headrest', 'lift-piston']],
  ['polisher', 'squirter', 'straw', 'tool-tray', 'mirror'],
  ['seat', 'foot-plate', 'chair-base'],
];
defineScreen('puzzle', ({ view, tl }) => {
  const { cx } = stage, U = 52, K = U / 151.125;                  // 52 stage units to one app unit
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const at = p => ({ x: cx - 361 + (p.x + 0.4) * U, y: 770 - p.y * U });
  const ghosts = view.addChild(new Container()), built = view.addChild(new Container()), shelf = view.addChild(new Container()), ui = view.addChild(new Container());
  built.sortableChildren = true;
  homeButton(tl, ui);
  tell('Build the dentist’s chair! Drag each part to its place.');
  // the name bubble: white, with a little tail, the same as the Intro and Inventions buttons' on the movie page
  const bub = ui.addChild(new Container()), bubG = bub.addChild(new Graphics()), bubT = bub.addChild(label('', 26)); bub.visible = false; let bubId = 0;
  function showName(name, x, y) {
    bubT.text = t(name); const w = bubT.width + 34, h = 46;
    bubG.clear().roundRect(-w / 2, -h - 12, w, h, 16).fill(0xffffff).moveTo(-9, -13).lineTo(0, 0).lineTo(9, -13).fill(0xffffff);
    bubT.position.set(0, -h / 2 - 12); bub.position.set(x, y); bub.visible = true; bub.alpha = 1; bub.scale.set(0.3); tl.stop(bub); tl.tween(bub, { s: 1 }, 0.22, E.outBack);
    const id = ++bubId; tl.wait(1.7).then(() => { if (id === bubId) tl.tween(bub, { alpha: 0 }, 0.25).then(() => { if (id === bubId) bub.visible = false; }); });
  }
  // where each loose piece waits: one tight rectangle, every row flush at both ends
  const size = Object.fromEntries(PIECES.map(p => [p.key, { w: p.w * K, h: p.h * K }]));
  const colW = c => Array.isArray(c) ? Math.max(...c.map(k => size[k].w)) : size[c].w;
  const colH = c => Array.isArray(c) ? c.reduce((a, k) => a + size[k].h, 0) + 10 * (c.length - 1) : size[c].h;
  const rowW = SHELF.map(r => r.reduce((a, c) => a + colW(c), 0)), W_ = Math.max(...rowW.map((w, i) => w + 10 * (SHELF[i].length - 1)));
  const rowH = SHELF.map(r => Math.max(...r.map(colH)));
  const X0 = stage.W - 50 - W_, total = rowH.reduce((a, b) => a + b, 0) + 14 * (SHELF.length - 1);
  const homes = {}; let y0 = 485 - total / 2 + 20;
  SHELF.forEach((row, i) => {
    const gap = (W_ - rowW[i]) / (row.length - 1); let x = X0;
    row.forEach(c => {
      const w = colW(c); let y = y0 + rowH[i] - colH(c);          // columns stand on the row's bottom line
      (Array.isArray(c) ? c : [c]).forEach(k => { homes[k] = { x: x + w / 2, y: y + size[k].h / 2 }; y += size[k].h + 10; });
      x += w + gap;
    });
    y0 += rowH[i] + 14;
  });
  window.__puzzle = { homes, goals: Object.fromEntries(PIECES.map(p => [p.key, at(p)])) };      // for the test script
  let placed = 0; const done = {};
  Promise.all(PIECES.flatMap(p => [Assets.load(`art/puzzle/${p.key}.png`), Assets.load(`art/puzzle/${p.key}-s.png`)])).then(tex => {
    if (tl.dead) return;
    PIECES.forEach((part, n) => {
      const goal = at(part), home = homes[part.key];
      const g = ghosts.addChild(new Sprite(tex[n * 2 + 1])); g.anchor.set(0.5); g.scale.set(K); g.position.set(goal.x, goal.y);
      const p = shelf.addChild(new Sprite(tex[n * 2])); p.anchor.set(0.5); p.position.set(home.x, home.y); p.scale.set(K);
      p.eventMode = 'static'; p.cursor = 'pointer';
      p.on('pointerdown', e => {
        if (p.done) return;
        sfx.lift(); shelf.addChild(p);
        showName(part.name, p.x, p.y - size[part.key].h / 2 - 6); sayName(part.key); tell(part.line);
        const off = { x: p.x - shelf.toLocal(e.global).x, y: p.y - shelf.toLocal(e.global).y };
        drag(e, {
          move(q) { p.position.set(q.x + off.x, q.y + off.y); bub.position.set(p.x, p.y - size[part.key].h / 2 - 6); },
          end() {
            if (Math.hypot(p.x - goal.x, p.y - goal.y) < 120) {
              p.done = true; p.eventMode = 'none'; placed++; done[part.key] = p;
              built.addChild(p); p.zIndex = part.z;
              tl.tween(p, { x: goal.x, y: goal.y }, 0.18, E.outBack); sfx.clunk(); punch(tl, built, 0.02);
              sparkle(goal, [0xffffff, PINK], 6, 80);
              // the chair base hides the lift piston: it stays see-through until the piston is in
              if (done['chair-base']) done['chair-base'].alpha = done['lift-piston'] ? 1 : 0.55;
              if (placed === PIECES.length) finish();
            } else { sfx.boing(); tl.tween(p, { x: home.x, y: home.y }, 0.3, E.outBack); }
          },
        });
      });
    });
  }).catch(() => {});
  async function finish() {
    await tl.wait(0.4);
    try { localStorage.setItem('dentist-puzzle-done', '1'); } catch (e) {}
    confetti(); sfx.fanfare(); ghosts.visible = false;
    tell('You built it! The chair, its pedal, and all the tools.');
    endButtons(tl, ui, [['game', () => go('game', { round: 1 })], ['puzzle', () => go('puzzle')], ['movie', () => { location.href = 'movie/?play'; }]], cx + 230, 470);
  }
  return {};
});

// ---------- the game: shine Yeti's teeth ----------
function toothShape(s) {
  const g = new Graphics();
  g.moveTo(-84 * s, -168 * s).bezierCurveTo(-84 * s, -212 * s, -38 * s, -214 * s, 0, -196 * s).bezierCurveTo(38 * s, -214 * s, 84 * s, -212 * s, 84 * s, -168 * s)
    .bezierCurveTo(84 * s, -120 * s, 66 * s, -92 * s, 58 * s, -44 * s).bezierCurveTo(54 * s, -14 * s, 34 * s, -4 * s, 26 * s, -26 * s).bezierCurveTo(20 * s, -44 * s, 12 * s, -56 * s, 0, -56 * s)
    .bezierCurveTo(-12 * s, -56 * s, -20 * s, -44 * s, -26 * s, -26 * s).bezierCurveTo(-34 * s, -4 * s, -54 * s, -14 * s, -58 * s, -44 * s).bezierCurveTo(-66 * s, -92 * s, -84 * s, -120 * s, -84 * s, -168 * s).fill(0xffffff);
  g.circle(-17 * s, -132 * s, 7 * s).fill(0x000000).circle(17 * s, -132 * s, 7 * s).fill(0x000000);
  g.ellipse(-34 * s, -118 * s, 11 * s, 7 * s).fill(0xf87964).ellipse(34 * s, -118 * s, 11 * s, 7 * s).fill(0xf87964);
  g.moveTo(-9 * s, -120 * s).quadraticCurveTo(0, -108 * s, 9 * s, -120 * s).stroke({ width: 4.2 * s, color: 0x000000, cap: 'round' });
  return g;
}
const TOOLS = [
  { key: 'polisher', tip: [0.84, 0.06], say: 'Sticky spots on Yeti’s teeth! Drag the polisher over each spot to rub it away.' },
  { key: 'squirter', tip: [0.8, 0.04], say: 'Bubbles! Drag the squirter over them to wash them off.' },
  { key: 'straw', tip: [0.84, 0.04], say: 'Now drag the little straw into the water to drink it up.' },
];
defineScreen('game', ({ view, tl }, opts = {}) => {
  const { cx } = stage, round = opts.round || 1;
  view.addChild(new Graphics().rect(-400, -400, 2400, 1700).fill(BG));
  const B = { x: cx - 270, y: 480, r: 330 };                      // the round window onto Yeti's teeth, like the movie's
  const win = view.addChild(new Container());
  const mask = view.addChild(new Graphics().circle(B.x, B.y, B.r).fill(0xffffff)); win.mask = mask;
  win.addChild(new Graphics().circle(B.x, B.y, B.r).fill(INK));
  const n = Math.min(5, 2 + round), s = Math.min(1.45, 600 / (n * 178));
  const gumY = B.y + 150, teeth = [], spots = [], foam = [];
  const teethC = win.addChild(new Container()), dirt = win.addChild(new Container());
  for (let i = 0; i < n; i++) {
    const tx = B.x + (i - (n - 1) / 2) * 178 * s, g = teethC.addChild(toothShape(s)); g.position.set(tx, gumY + 34 * s); teeth.push(g);
    [[-36, -176], [40, -160], [-4, -84]].forEach(([dx, dy], k) => {
      if (round === 1 && k === 2 && i % 2) return;
      const q = dirt.addChild(new Graphics()); const r = (15 + ((i * 7 + k * 5) % 6)) * s;
      q.circle(0, 0, r).fill(0xc9d94a).circle(r * 0.5, r * 0.45, r * 0.55).fill(0xc9d94a).circle(-r * 0.3, -r * 0.2, r * 0.22).fill(0xa9ba2c);
      q.position.set(tx + dx * s, gumY + 34 * s + dy * s); spots.push({ g: q, life: 1 });
    });
  }
  win.addChild(new Graphics().rect(B.x - B.r, gumY, B.r * 2, B.r).fill(PINK));
  const puddle = win.addChild(new Graphics()); let level = 0;
  const drawPuddle = () => { puddle.clear(); if (level > 0.01) puddle.ellipse(B.x, gumY + 16, 250 * level, 30 * Math.min(1, level * 1.6)).fill(WATER); };
  const foamC = win.addChild(new Container());
  view.addChild(new Graphics().circle(B.x, B.y, B.r).stroke({ width: 18, color: 0xffffff }));
  const ui = view.addChild(new Container()), toolsC = view.addChild(new Container());
  homeButton(tl, ui);
  let step = -1, ring = null, held = null;
  const tools = [];
  Promise.all(TOOLS.map(o => Assets.load(`art/puzzle/${o.key}.png`))).then(tex => {
    if (tl.dead) return;
    TOOLS.forEach((o, i) => {
      const sp = toolsC.addChild(new Sprite(tex[i])); sp.anchor.set(o.tip[0], o.tip[1]); sp.scale.set(0.62);
      const home = { x: cx + 330 + i * 170, y: 330 }; sp.position.set(home.x, home.y);
      sp.eventMode = 'static'; sp.cursor = 'pointer';
      const tool = { o, sp, home, i }; tools.push(tool);
      sp.on('pointerdown', e => {
        if (step > 2) return;
        if (i !== step) { sfx.boing(); punch(tl, sp, 0.1, 0.35); say(TOOLS[step].say); return; }      // not its turn yet: a wobble, and the words again
        sfx.lift(); held = tool; if (ring) { ring.stop(); ring = null; }
        const off = { x: sp.x - toolsC.toLocal(e.global).x, y: sp.y - toolsC.toLocal(e.global).y };
        drag(e, {
          move(q) { sp.position.set(q.x + off.x, q.y + off.y); },
          end() { held = null; tl.tween(sp, { x: home.x, y: home.y }, 0.3, E.outBack); if (step <= 2) ringOn(); },
        });
      });
    });
    next();
  }).catch(() => {});
  function ringOn() { if (ring) ring.stop(); if (step <= 2 && tools[step]) { const h = tools[step].home; ring = invite(tl, ui, h.x - 20, h.y + 150, 90); } }
  function next() {
    step++;
    tools.forEach(q => { q.sp.alpha = q.i === step ? 1 : 0.4; if (q.i !== step && q !== held) tl.tween(q.sp, { x: q.home.x, y: q.home.y }, 0.3, E.outBack); });
    if (step <= 2) { say(TOOLS[step].say); ringOn(); } else finish();
  }
  let tick = 0;
  tl.every(dt => {
    tick += dt;
    if (!held || held.i !== step) return;            // only the tool whose turn it is does anything
    const p = held.sp.position;
    if (step === 0) {
      let left = 0;
      for (const q of spots) {
        if (q.life <= 0) continue;
        if (Math.hypot(p.x - q.g.x, p.y - q.g.y) < 46 * s + 20) {
          q.life -= dt * 2.4; q.g.scale.set(Math.max(0, q.life)); q.g.rotation += dt * 9;
          if (tick > 0.09) { tick = 0; sfx.plink(Math.floor(Math.random() * 5)); }
          if (q.life <= 0) {
            q.g.visible = false; sparkle({ x: q.g.x, y: q.g.y }, [0xffffff, 0xf2e703], 5, 60); sfx.pop(1.3);
            const f = foamC.addChild(new Graphics());
            for (let k = 0; k < 5; k++) f.circle((k - 2) * 11 * s, ((k * 7) % 5 - 2) * 6 * s, (9 + (k * 3) % 5) * s).fill({ color: 0xffffff, alpha: 0.92 }).stroke({ width: 2, color: 0xdfe3e8 });
            f.position.set(q.g.x, q.g.y); f.scale.set(0); tl.tween(f, { s: 1 }, 0.25, E.outBack); foam.push({ g: f, life: 1 });
          }
        }
        if (q.life > 0) left++;
      }
      if (!left) next();
    } else if (step === 1) {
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
    } else if (step === 2) {
      if (Math.abs(p.x - B.x) < 250 * level + 50 && Math.abs(p.y - (gumY + 16)) < 70) {
        level -= dt * 0.55; drawPuddle();
        if (tick > 0.11) { tick = 0; sfx.slurp(level); }
        if (level <= 0.02) { level = 0; drawPuddle(); next(); }
      }
    }
  });
  async function finish() {
    if (ring) ring.stop();
    tools.forEach(q => { q.sp.eventMode = 'none'; tl.tween(q.sp, { x: q.home.x, y: q.home.y, alpha: 1 }, 0.3, E.outBack); });
    teeth.forEach((g, i) => tl.wait(i * 0.09).then(() => { punch(tl, g, 0.1, 0.4); sparkle({ x: g.x, y: g.y - 150 * s }, [0xffffff, 0xf2e703], 6, 90); sfx.plink(i + 2); }));
    await tl.wait(0.7);
    try { localStorage.setItem('dentist-game-done', '1'); } catch (e) {}
    confetti(); sfx.fanfare(); say('Shiny teeth, Yeti!');
    endButtons(tl, ui, [['game', () => go('game', { round: round + 1 })], ['puzzle', () => go('puzzle')], ['movie', () => { location.href = 'movie/?play'; }]], cx + 300, 720);
  }
  return {};
});
