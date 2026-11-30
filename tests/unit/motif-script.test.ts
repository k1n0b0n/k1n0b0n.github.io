import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { MOTIF_SCRIPT_MAX_BYTES, buildMotifScript } from '../../src/lib/motif-script';

const source = readFileSync('src/scripts/motif.js', 'utf8');

describe('script du motif (principe I, constitution v1.4.0)', () => {
  it('pèse au plus 1 024 octets avant compression', async () => {
    const code = await buildMotifScript();
    expect(MOTIF_SCRIPT_MAX_BYTES).toBe(1024);
    expect(Buffer.byteLength(code)).toBeLessThanOrEqual(1024);
  });

  it('ne charge qu’un seul fichier du site : un appel fetch, aucune URL absolue', async () => {
    const code = await buildMotifScript();
    for (const texte of [source, code]) {
      expect(texte.match(/\bfetch\s*\(/g)).toHaveLength(1);
      expect(texte).not.toMatch(/https?:|\/\/[a-z]/i);
      expect(texte).not.toMatch(/\bimport\b|\brequire\b|\beval\b|XMLHttpRequest|WebSocket/);
      expect(texte).not.toMatch(/cookie|localStorage|sessionStorage|indexedDB/i);
    }
  });

  it('est une syntaxe JavaScript valide (script classique en ligne)', async () => {
    const code = await buildMotifScript();
    expect(() => new Function(code)).not.toThrow();
    expect(code.startsWith('(')).toBe(true);
  });
});

type Reponse = { ok: boolean; text: () => Promise<string> };
type Gestionnaire = (evenement: Record<string, unknown>) => void;

interface Motif {
  dataset: Record<string, string | undefined>;
  innerHTML: string;
  addEventListener: (type: string, gestionnaire: Gestionnaire, capture?: boolean) => void;
}

/** Pièce simulée : classes, propriétés CSS en ligne et recherche de la pièce parente. */
function pieceSimulee() {
  const classes = new Set(['t']);
  const proprietes = new Map<string, string>();
  const piece = {
    classList: {
      add: (nom: string) => classes.add(nom),
      remove: (nom: string) => classes.delete(nom),
      contains: (nom: string) => classes.has(nom),
    },
    style: {
      setProperty: (nom: string, valeur: string | number) => proprietes.set(nom, String(valeur)),
      getPropertyValue: (nom: string) => proprietes.get(nom) ?? '',
    },
    closest: (selecteur: string) => (selecteur === '.t' ? piece : null),
  };
  return { piece, classes, proprietes };
}

/** Cible qui n'est dans aucune pièce (le fond, la figure). */
const horsPiece = {
  classList: { contains: () => false },
  closest: () => null,
};

/** Exécute le script livré avec un navigateur minimal simulé. */
async function lancer(options: {
  hasard?: number;
  reduit?: boolean;
  reponse?: () => Promise<Reponse>;
}) {
  const gestionnaires: { type: string; gestionnaire: Gestionnaire; capture: boolean }[] = [];
  const motif: Motif = {
    dataset: { formes: 'c2 c3 h2 t6', defaut: 'h2', source: '/motif/' },
    innerHTML: '<figure>par défaut</figure>',
    addEventListener: (type, gestionnaire, capture = false) =>
      gestionnaires.push({ type, gestionnaire, capture }),
  };
  const reponse =
    options.reponse ?? (async () => ({ ok: true, text: async () => '<figure>tirée</figure>' }));
  const fetchSimule = vi.fn((_adresse: string) => reponse());
  const calme = { matches: options.reduit ?? false };
  const code = await buildMotifScript();
  const mathSimule = Object.create(Math) as Math;
  mathSimule.random = () => options.hasard ?? 0.6; // 0,6 : la forme par défaut (h2)
  new Function('document', 'matchMedia', 'fetch', 'AbortSignal', 'Math', code)(
    { currentScript: { previousElementSibling: motif } },
    () => calme,
    fetchSimule,
    { timeout: () => 'signal' },
    mathSimule,
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const envoyer = (type: string, evenement: Record<string, unknown>) =>
    gestionnaires.filter((g) => g.type === type).forEach((g) => g.gestionnaire(evenement));
  return { motif, fetchSimule, calme, gestionnaires, envoyer };
}

describe('tirage de la forme (navigateur simulé)', () => {
  it('ne fait rien si la forme tirée est la forme par défaut', async () => {
    const { motif, fetchSimule } = await lancer({ hasard: 0.6 });
    expect(fetchSimule).not.toHaveBeenCalled();
    expect(motif.dataset['etat']).toBeUndefined();
    expect(motif.innerHTML).toBe('<figure>par défaut</figure>');
  });

  it('charge le fichier de la forme tirée et remplace le contenu', async () => {
    const { motif, fetchSimule } = await lancer({ hasard: 0.1 }); // c2
    expect(fetchSimule).toHaveBeenCalledTimes(1);
    expect(fetchSimule.mock.calls[0]?.[0]).toBe('/motif/c2.html');
    expect(motif.innerHTML).toBe('<figure>tirée</figure>');
    expect(motif.dataset['etat']).toBeUndefined();
  });

  it('garde la forme par défaut et retire l’attente si le chargement échoue', async () => {
    const { motif } = await lancer({
      hasard: 0.1,
      reponse: () => Promise.reject(new Error('réseau')),
    });
    expect(motif.innerHTML).toBe('<figure>par défaut</figure>');
    expect(motif.dataset['etat']).toBeUndefined();
  });

  it('garde la forme par défaut si le serveur répond une erreur', async () => {
    const { motif } = await lancer({
      hasard: 0.9,
      reponse: async () => ({ ok: false, text: async () => 'x' }),
    });
    expect(motif.innerHTML).toBe('<figure>par défaut</figure>');
    expect(motif.dataset['etat']).toBeUndefined();
  });

  it('pose l’attente pendant le chargement puis la retire', async () => {
    let finir: (valeur: Reponse) => void = () => {};
    const attente = new Promise<Reponse>((resolve) => {
      finir = resolve;
    });
    const { motif } = await lancer({ hasard: 0.1, reponse: () => attente });
    expect(motif.dataset['etat']).toBe('attente');
    finir({ ok: true, text: async () => 'y' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(motif.dataset['etat']).toBeUndefined();
    expect(motif.innerHTML).toBe('y');
  });
});

describe('« réduire les animations »', () => {
  it('rend le script inerte : aucun écouteur, aucune requête, rien de modifié', async () => {
    const { motif, fetchSimule, gestionnaires } = await lancer({ hasard: 0.1, reduit: true });
    expect(gestionnaires).toHaveLength(0);
    expect(fetchSimule).not.toHaveBeenCalled();
    expect(motif.dataset['etat']).toBeUndefined();
    expect(motif.innerHTML).toBe('<figure>par défaut</figure>');
  });

  it('ignore aussi les gestes si la préférence est activée après le chargement', async () => {
    const { calme, envoyer } = await lancer({});
    const { piece, classes, proprietes } = pieceSimulee();
    calme.matches = true;
    envoyer('click', { target: piece });
    envoyer('pointerenter', { target: piece, pointerType: 'mouse' });
    expect(proprietes.size).toBe(0);
    expect(classes.has('i')).toBe(false);
  });
});

describe('cran au clic (Cran.n)', () => {
  it('fait avancer la pièce d’un cran à chaque clic, sans jamais revenir', async () => {
    const { envoyer } = await lancer({});
    const { piece, proprietes } = pieceSimulee();
    expect(proprietes.get('--n')).toBeUndefined();
    for (let attendu = 1; attendu <= 7; attendu++) {
      envoyer('click', { target: piece });
      expect(proprietes.get('--n')).toBe(String(attendu));
    }
  });

  it('ne fait rien pour un clic hors des pièces', async () => {
    const { envoyer } = await lancer({});
    expect(() => envoyer('click', { target: horsPiece })).not.toThrow();
  });
});

describe('indice au survol (Cran.indice)', () => {
  it('s’écoute en capture sur le motif', async () => {
    const { gestionnaires } = await lancer({});
    const entree = gestionnaires.find((g) => g.type === 'pointerenter');
    expect(entree?.capture).toBe(true);
  });

  it('pose la classe d’indice quand la souris entre sur une pièce', async () => {
    const { envoyer } = await lancer({});
    const { piece, classes } = pieceSimulee();
    envoyer('pointerenter', { target: piece, pointerType: 'mouse' });
    expect(classes.has('i')).toBe(true);
  });

  it('ignore le toucher, le stylet et les éléments qui ne sont pas une pièce', async () => {
    const { envoyer } = await lancer({});
    const { piece, classes } = pieceSimulee();
    envoyer('pointerenter', { target: piece, pointerType: 'touch' });
    envoyer('pointerenter', { target: piece, pointerType: 'pen' });
    envoyer('pointerenter', { target: horsPiece, pointerType: 'mouse' });
    expect(classes.has('i')).toBe(false);
  });

  it('retire la classe à la fin de l’animation du ton, et seulement de celle-là', async () => {
    const { envoyer } = await lancer({});
    const { piece, classes } = pieceSimulee();
    envoyer('pointerenter', { target: piece, pointerType: 'mouse' });
    envoyer('animationend', { target: piece, animationName: 'motif-pose' });
    expect(classes.has('i')).toBe(true);
    envoyer('animationend', { target: piece, animationName: 'motif-ton' });
    expect(classes.has('i')).toBe(false);
  });
});
