// Script du motif de l'accueil (constitution, principe I : exception encadrée, 1 Ko au plus).
// Cette source est minifiée au build par src/lib/motif-script.ts ; elle est placée juste après le motif.
(() => {
  const motif = document.currentScript.previousElementSibling;
  const data = motif.dataset;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  if (calme.matches) return;

  // Clic ou appui : la pièce avance d'un cran (compteur --n lu par le CSS), sans jamais revenir.
  motif.addEventListener('click', (e) => {
    const piece = e.target.closest('.t');
    if (piece && !calme.matches) {
      piece.style.setProperty('--n', (+piece.style.getPropertyValue('--n') || 0) + 1);
    }
  });

  // Souris : l'entrée sur une pièce joue un indice (changement de ton) jusqu'au bout, même si le pointeur part.
  motif.addEventListener(
    'pointerenter',
    (e) => {
      if (e.pointerType === 'mouse' && e.target.classList.contains('t') && !calme.matches) {
        e.target.classList.add('i');
      }
    },
    true,
  );
  motif.addEventListener('animationend', (e) => {
    if (e.animationName === 'motif-ton') e.target.closest('.t').classList.remove('i');
  });

  // Tirage : une forme au hasard ; si ce n'est pas la forme par défaut, on charge son fichier.
  const formes = data.formes.split(' ');
  const forme = formes[Math.floor(Math.random() * formes.length)];
  if (forme === data.defaut) return;
  data.etat = 'attente';
  const fin = () => {
    delete data.etat;
  };
  try {
    fetch(data.source + forme + '.html', { signal: AbortSignal.timeout(1000) })
      .then((reponse) => (reponse.ok ? reponse.text() : Promise.reject()))
      .then((html) => {
        motif.innerHTML = html;
      })
      .catch(() => {})
      .then(fin);
  } catch {
    fin();
  }
})();
