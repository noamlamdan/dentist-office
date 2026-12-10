// Going to the dentist: the opening page (home). The movie and its inventions are their own page (movie/).
import { app, boot, go, advance, clock, currentScreen, stage, root } from './engine.js?v=73';
import { loadArt } from './art.js?v=73';
import './dentist_site.js?v=73';
import './dentist_play.js?v=73';
import { langButton } from './lang.js?v=73';
langButton();

const q = new URLSearchParams(location.search);
await Promise.all([boot(), loadArt()]);
document.getElementById('wait').classList.add('gone');
clock.manual = q.has('test');
const start = q.get('start');
if (start === 'game') go('game', { round: Number(q.get('round')) || 1 });
else go(start === 'build' ? 'build' : start === 'puzzle' ? 'puzzle' : 'open', { set: q.get('set') });
window.__zz = { app, go, advance, stage, root, screen: currentScreen };
