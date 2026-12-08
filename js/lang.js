// The site's words in French. Every line is written in English where it is used; t() gives its French when French is chosen.
// The choice is shared with the movie page (localStorage 'dentist-lang'); ?lang=fr asks for it too.
const FR = {
 "Going to the dentist?": "Tu vas chez le dentiste?",
 "Meet the clever machines that keep your smile sparkling.": "Découvre les machines futées qui font briller ton sourire.",
 "Build the dentist’s chair! Drag each part to its place.": "Construis la chaise du dentiste! Glisse chaque pièce à sa place.",
 "The dentist’s chair!": "La chaise du dentiste!",
 "You built it! The chair, its pedal, and all the tools.": "Tu as réussi! La chaise, sa pédale et tous les outils.",
 "Sticky spots on Yeti’s teeth! Drag the polisher over each spot to rub it away.": "Des taches collantes sur les dents de Yeti! Glisse la polisseuse sur chaque tache pour la frotter.",
 "Bubbles! Drag the squirter over them to wash them off.": "Des bulles! Glisse le petit jet dessus pour les rincer.",
 "Now drag the little straw into the water to drink it up.": "Maintenant, glisse la petite paille dans l’eau pour l’aspirer.",
 "Shiny teeth, Yeti!": "Quelles dents brillantes, Yeti!",
 "Lift piston": "Piston",
 "Chair base": "Base de la chaise",
 "Foot plate": "Socle",
 "Foot pedal": "Pédale",
 "Leg rest": "Repose-jambes",
 "Seat": "Siège",
 "Backrest": "Dossier",
 "Headrest": "Appuie-tête",
 "Tool stand": "Support à outils",
 "Tool tray": "Plateau",
 "Mirror": "Miroir",
 "Squirter": "Petit jet",
 "Straw": "Paille",
 "Polisher": "Polisseuse",
 "The lift piston pushes the whole chair up.": "Le piston soulève toute la chaise.",
 "The base holds the chair up. The piston hides inside it.": "La base soutient la chaise. Le piston se cache dedans.",
 "The foot plate keeps the chair steady on the floor.": "Le socle garde la chaise bien stable sur le sol.",
 "The foot pedal has three buttons: up, lean back, and down.": "La pédale a trois boutons : monter, s’incliner et descendre.",
 "The leg rest holds your legs up.": "Le repose-jambes soutient tes jambes.",
 "The seat is where you sit.": "Le siège, c’est là où tu t’assois.",
 "The backrest tips back so you can lie down.": "Le dossier s’incline pour que tu puisses t’allonger.",
 "The headrest holds your head still.": "L’appuie-tête garde ta tête bien en place.",
 "The tool stand rolls the tools right up to the chair.": "Le support roule les outils jusqu’à la chaise.",
 "The tray keeps every tool in its place.": "Le plateau garde chaque outil à sa place.",
 "The little mirror lets the dentist see behind your teeth.": "Le petit miroir permet au dentiste de voir derrière tes dents.",
 "The squirter sprays water and air.": "Le petit jet envoie de l’eau et de l’air.",
 "The straw drinks up the water.": "La paille aspire l’eau.",
 "The polisher spins to make your teeth shiny.": "La polisseuse tourne pour faire briller tes dents.",
 "Some spots are hiding. Drag the mirror over the teeth to find them.": "Des taches se cachent. Glisse le miroir sur les dents pour les trouver.",
 "Food is stuck between the teeth! Drag the squirter over it to wash it out.": "De la nourriture est coincée entre les dents! Glisse le petit jet dessus pour l’enlever.",
 "Shiny teeth, Yeti! You earned a sticker!": "Quelles dents brillantes, Yeti! Tu as gagné un autocollant!",
 "Getting braces": "Les broches",
 "Getting braces?": "Des broches bientôt?",
 "Meet the tiny invention that’s about to move your teeth.": "Voici la petite invention qui va bientôt déplacer tes dents.",
 "© 2026 Zizzlelab. All rights reserved.": "© 2026 Zizzlelab. Tous droits réservés.",
 "Made with curiosity by": "Créé avec curiosité par",
 "Watch how braces work, build one, then try it on Yeti!": "Regarde, construis, puis pose des broches à Yeti!",
 "Watch": "Regarder",
 "Puzzle": "Casse-tête",
 "Play": "Jouer",
 "Tooth": "Dent",
 "Glue": "Colle",
 "Bracket": "Boîtier",
 "Wire": "Fil",
 "Band": "Élastique",
 "Wax": "Cire",
 "Braces!": "Des broches!",
 "This is the tooth the braces will move.": "Voici la dent que les broches vont déplacer.",
 "A dab of special glue sticks the bracket to the tooth.": "Une goutte de colle spéciale fixe le boîtier sur la dent.",
 "The bracket is a tiny handle, one on each tooth.": "Le boîtier est une toute petite poignée, une sur chaque dent.",
 "The wire slides into the slot and gently pulls the teeth into line.": "Le fil se glisse dans la fente et aligne doucement les dents.",
 "A stretchy band holds the wire in. You choose the colour!": "Un petit élastique retient le fil. C’est toi qui choisis la couleur!",
 "Roll a little wax into a ball and press it over a bracket that rubs your cheek. It stays on until you take it off.": "Roule un peu de cire en boule et presse-la sur un boîtier qui frotte contre ta joue. Elle reste en place jusqu’à ce que tu l’enlèves.",
 "Build the braces! Drag each part onto the tooth, starting with the tooth.": "Construis les broches! Glisse chaque pièce à sa place, en commençant par la dent.",
 "You built it! Tooth, glue, bracket, wire, band and wax.": "Tu as réussi! Dent, colle, boîtier, fil, élastique et cire.",
 "Not yet! First the tooth.": "Pas encore! D’abord la dent.",
 "Not yet! First the glue.": "Pas encore! D’abord la colle.",
 "Not yet! First the bracket.": "Pas encore! D’abord le boîtier.",
 "Not yet! First the wire.": "Pas encore! D’abord le fil.",
 "Not yet! First the band.": "Pas encore! D’abord l’élastique.",
 "Not yet! First the wax.": "Pas encore! D’abord la cire.",
 "Banana": "Banane",
 "Apple": "Pomme",
 "Carrot": "Carotte",
 "Soft and easy.": "Molle et facile.",
 "Crunchy! Worth double.": "Croquante! Ça vaut le double.",
 "Very hard! Worth triple, if every bracket holds.": "Très dure! Ça vaut le triple, si tous les boîtiers tiennent.",
 "Hold the bracket to squeeze on the glue. Let go when the dab fills the ring.": "Appuie sur le boîtier pour mettre la colle. Relâche quand la goutte remplit l’anneau.",
 "A bit little": "Pas assez",
 "Too much!": "Trop!",
 "Just right!": "Parfait!",
 "Now drag it to the middle of the tooth.": "Maintenant, glisse-le au milieu de la dent.",
 "Right in the middle!": "En plein milieu!",
 "Close": "Presque",
 "Crooked": "De travers",
 "Pick up the blue light and hold its tip on each bracket until the ring is full. That makes the glue hard.": "Prends la lumière bleue et tiens son bout sur chaque boîtier jusqu’à ce que l’anneau soit plein. Ça durcit la colle.",
 "Still soft": "Encore molle",
 "Drag the wire through every bracket.": "Glisse le fil dans tous les boîtiers.",
 "Boing! The wire will not sit in a crooked bracket. Drag that bracket to the middle of its tooth.": "Boing! Le fil ne tient pas dans un boîtier de travers. Glisse ce boîtier au milieu de sa dent.",
 "Now the wire again.": "Maintenant, le fil encore une fois.",
 "Pick a colour, then tap each bracket to snap its band on.": "Choisis une couleur, puis touche chaque boîtier pour y mettre son élastique.",
 "The bite test! What should Yeti bite? Harder food is worth more, but weak brackets pop off.": "Le test de la bouchée! Que va croquer Yeti? Un aliment plus dur vaut plus de points, mais les boîtiers fragiles se décollent.",
 "Pop!": "Pop!",
 "Uh-oh, one bracket popped off! Put it on again: a good dab of glue, and a full blue light.": "Oh oh, un boîtier s’est décollé! Remets-le : une bonne goutte de colle, et la lumière bleue jusqu’au bout.",
 "Every bracket held. Watch the teeth line up!": "Tous les boîtiers ont tenu. Regarde les dents s’aligner!",
 "Tap to play again": "Touche pour rejouer"
};
const PAT = [
  [/^Round (\d+): (\d+) teeth this time, and the targets are smaller\.$/, m => `Manche ${m[1]} : ${m[2]} dents cette fois, et les cibles sont plus petites.`],
  [/^Uh-oh, (\d+) brackets popped off! .*$/, m => `Oh oh, ${m[1]} boîtiers se sont décollés! Remets-les : une bonne goutte de colle, et la lumière bleue jusqu’au bout.`],
  [/^Tap for round (\d+)$/, m => `Touche pour la manche ${m[1]}`],
  [/^Round (\d+): (\d+) of (\d+) brackets held on the first bite\. (.*)$/, m => `Manche ${m[1]} : ${m[2]} boîtiers sur ${m[3]} ont tenu à la première bouchée. ${m[4] === 'A perfect job!' ? 'Un travail parfait!' : 'Vise les trois étoiles!'}`],
];
let saved = null;
try { saved = localStorage.getItem('dentist-lang'); } catch (e) { /* private window */ }
const asked = new URLSearchParams(location.search).get('lang');
export const lang = asked === 'fr' || asked === 'en' ? asked : saved === 'fr' ? 'fr' : 'en';
document.documentElement.lang = lang;
export function t(s) {
  if (lang !== 'fr' || typeof s !== 'string') return s;
  if (FR[s]) return FR[s];
  for (const [re, f] of PAT) { const m = re.exec(s); if (m) return f(m); }
  return s;
}
// the round language button, right of the captions button: it names the other language, and a tap changes to it
export function langButton() {
  const b = document.getElementById('lg');
  b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="36" font-weight="700" fill="#fff">' + (lang === 'fr' ? 'EN' : 'FR') + '</text></svg>';      // drawn letters: dead centre in the circle, and never cut off
  b.setAttribute('aria-label', lang === 'fr' ? 'English' : 'Français');
  b.addEventListener('click', () => {
    try { localStorage.setItem('dentist-lang', lang === 'fr' ? 'en' : 'fr'); } catch (e) { /* private window */ }
    const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.href;
  });
}
