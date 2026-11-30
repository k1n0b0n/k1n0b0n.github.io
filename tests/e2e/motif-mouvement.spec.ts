import { expect, test, type Page } from '@playwright/test';

const IDS = ['c2', 'c3', 'c4', 'h1', 'h2', 'h3', 'h4', 't2', 't4', 't6'];

type Fenetre = { __cls?: number };

/** Impose la forme tirée et mesure les décalages de mise en page. */
async function preparer(page: Page, id = 'h2') {
  const index = IDS.indexOf(id);
  await page.addInitScript(
    ([i, n]) => {
      Math.random = () => ((i ?? 0) + 0.5) / (n ?? 1);
      new PerformanceObserver((liste) => {
        for (const entree of liste.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[]) {
          if (!entree.hadRecentInput) {
            (window as unknown as Fenetre).__cls =
              ((window as unknown as Fenetre).__cls ?? 0) + entree.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    },
    [index, IDS.length] as const,
  );
}

/** Centre de la pièce la plus proche du milieu du motif (les pièces des bords sont recadrées). */
async function pieceCentrale(page: Page) {
  return page.evaluate(() => {
    const motif = document.querySelector('.motif')?.getBoundingClientRect();
    const pieces = [...document.querySelectorAll('.motif .t')];
    if (!motif) throw new Error('motif introuvable');
    const cx = motif.x + motif.width / 2;
    const cy = motif.y + motif.height / 2;
    let meilleure = 0;
    let distance = Infinity;
    pieces.forEach((piece, index) => {
      const boite = piece.getBoundingClientRect();
      const d = Math.hypot(boite.x + boite.width / 2 - cx, boite.y + boite.height / 2 - cy);
      if (d < distance) {
        distance = d;
        meilleure = index;
      }
    });
    const boite = pieces[meilleure]?.getBoundingClientRect();
    return {
      index: meilleure,
      x: (boite?.x ?? 0) + (boite?.width ?? 0) / 2,
      y: (boite?.y ?? 0) + (boite?.height ?? 0) / 2,
    };
  });
}

/** Angle de la rotation portée par le cran (le `g` de la pièce), en degrés dans [0, 360). */
const angleDuCran = (page: Page, index: number) =>
  page.evaluate((i) => {
    const g = document.querySelectorAll('.motif .t')[i]?.querySelector('g') as SVGGElement | null;
    const m = g?.getCTM();
    if (!m) return Number.NaN;
    const degres = (Math.atan2(m.b, m.a) * 180) / Math.PI;
    return Math.round((((degres % 360) + 360) % 360) * 10) / 10;
  }, index);

/** Opacité du tracé de la pièce (porte l'indice de survol). */
const opaciteDuTrace = (page: Page, index: number) =>
  page.evaluate(
    (i) =>
      Number(
        getComputedStyle(
          document.querySelectorAll('.motif .t')[i]?.querySelector('path') as Element,
        ).opacity,
      ),
    index,
  );

const boiteDeLaPiece = (page: Page, index: number) =>
  page.evaluate((i) => {
    const b = document.querySelectorAll('.motif .t')[i]?.getBoundingClientRect();
    return b ? [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 100) / 100) : [];
  }, index);

const attendre = (page: Page, ms: number) => page.waitForTimeout(ms);

/** Écart entre deux angles, en degrés, modulo 360 (Firefox ajoute la rotation fixe de l'svg à celle du cran). */
const ecart = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};

test.describe('Mouvement maîtrisé (US2)', () => {
  test('« réduire les animations » coupe tout : arrivée, indice, clic, aucune requête de variante', async ({
    browser,
  }) => {
    const contexte = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 },
    });
    const page = await contexte.newPage();
    const appels: string[] = [];
    page.on('request', (requete) => {
      if (requete.url().includes('/motif/')) appels.push(requete.url());
    });
    await preparer(page, 'c2');
    await page.goto('/');
    await attendre(page, 150);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const opaques = await page.evaluate(() =>
      [...document.querySelectorAll('.motif .t')].every(
        (piece) => getComputedStyle(piece).opacity === '1',
      ),
    );
    expect(opaques).toBe(true);
    await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', 'h2');
    expect(appels).toEqual([]);

    const piece = await pieceCentrale(page);
    const base = await angleDuCran(page, piece.index);
    await page.mouse.move(5, 5);
    await page.mouse.move(piece.x, piece.y, { steps: 3 });
    await attendre(page, 100);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await expect(page.locator('.motif .t.i')).toHaveCount(0);
    await page.mouse.click(piece.x, piece.y);
    await attendre(page, 200);
    expect(
      await page.evaluate(
        (i) =>
          (document.querySelectorAll('.motif .t')[i] as HTMLElement).style.getPropertyValue('--n'),
        piece.index,
      ),
    ).toBe('');
    expect(ecart(await angleDuCran(page, piece.index), base)).toBeLessThan(0.6);
    await contexte.close();
  });

  test('l’arrivée se termine seule en moins de 5 secondes, même avec une variante lente', async ({
    page,
  }) => {
    await page.route('**/motif/*.html', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    });
    await preparer(page, 'c2');
    await page.goto('/');
    await page.waitForFunction(
      () =>
        document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length === 0,
      undefined,
      {
        timeout: 5000,
      },
    );
    // Variante arrivée à temps (c2) ou attente de 1 seconde dépassée (forme par défaut) : dans les deux cas l'arrivée est finie.
    await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', /^(c2|h2)$/);
  });

  test('l’arrivée pose les pièces en cascade puis fait pivoter vingt pièces, au plus 8 à la fois', async ({
    page,
  }) => {
    await preparer(page, 'h2');
    await page.goto('/');
    const mesure = await page.evaluate(() => {
      const animations = document.getAnimations() as CSSAnimation[];
      const poses = animations.filter((a) => a.animationName === 'motif-pose');
      const pivots = animations.filter((a) => a.animationName === 'motif-pivote');
      const delais = (liste: CSSAnimation[]) =>
        liste.map((a) => Number(a.effect?.getTiming().delay ?? 0));
      return { poses: delais(poses), pivots: delais(pivots) };
    });
    expect(mesure.poses.length).toBeGreaterThan(100);
    expect(new Set(mesure.poses).size).toBeGreaterThanOrEqual(15);
    expect(mesure.pivots).toHaveLength(20);
    const departs = mesure.pivots.map((d) => d / 1000).sort((a, b) => a - b);
    expect(new Set(departs).size).toBe(20);
    expect(departs[0]).toBeCloseTo(0.8, 2);
    expect((departs.at(-1) ?? 0) + 0.9).toBeLessThanOrEqual(3.9);
    let maximum = 0;
    for (let t = 0; t < 4; t += 0.01) {
      maximum = Math.max(maximum, departs.filter((d) => d <= t && t < d + 0.9).length);
    }
    expect(maximum).toBeLessThanOrEqual(8);
  });

  test('seules transform et opacity sont animées, et rien ne décale la mise en page', async ({
    page,
  }) => {
    await preparer(page, 'h2');
    await page.goto('/');
    const piece = await pieceCentrale(page);
    await page.mouse.move(piece.x, piece.y, { steps: 3 });
    await page.mouse.click(piece.x, piece.y);
    const proprietes = await page.evaluate(async () => {
      const trouvees = new Set<string>();
      const relever = () => {
        for (const animation of document.getAnimations()) {
          const effet = animation.effect as KeyframeEffect | null;
          if (animation instanceof CSSTransition) trouvees.add(animation.transitionProperty);
          for (const image of effet?.getKeyframes() ?? []) {
            for (const nom of Object.keys(image)) {
              if (!['offset', 'easing', 'composite', 'computedOffset'].includes(nom))
                trouvees.add(nom);
            }
          }
        }
      };
      for (let i = 0; i < 30; i++) {
        relever();
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      return [...trouvees];
    });
    expect(proprietes.length).toBeGreaterThan(0);
    for (const nom of proprietes) expect(['transform', 'opacity']).toContain(nom);
    expect(await page.evaluate(() => (window as unknown as Fenetre).__cls ?? 0)).toBe(0);
  });

  test('le survol joue un indice qui ne déplace rien et revient seul, sans faire avancer la pièce', async ({
    page,
  }) => {
    await preparer(page, 'h2');
    await page.goto('/');
    await page.waitForFunction(
      () =>
        document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length === 0,
      undefined,
      {
        timeout: 6000,
      },
    );
    const piece = await pieceCentrale(page);
    const avant = {
      boite: await boiteDeLaPiece(page, piece.index),
      angle: await angleDuCran(page, piece.index),
    };
    await page.mouse.move(5, 5);
    await page.mouse.move(piece.x, piece.y, { steps: 2 });
    await expect(page.locator('.motif .t.i')).toHaveCount(1);
    let plusBas = 1;
    for (let i = 0; i < 12; i++) {
      plusBas = Math.min(plusBas, await opaciteDuTrace(page, piece.index));
      await attendre(page, 25);
    }
    expect(plusBas).toBeLessThan(0.75);
    await attendre(page, 500);
    expect(await opaciteDuTrace(page, piece.index)).toBe(1);
    await expect(page.locator('.motif .t.i')).toHaveCount(0);
    expect(await boiteDeLaPiece(page, piece.index)).toEqual(avant.boite);
    expect(await angleDuCran(page, piece.index)).toBe(avant.angle);
    expect(
      await page.evaluate(
        (i) =>
          (document.querySelectorAll('.motif .t')[i] as HTMLElement).style.getPropertyValue('--n'),
        piece.index,
      ),
    ).toBe('');
  });

  test('l’indice va jusqu’au bout, sans saut, même si le pointeur quitte la pièce avant la fin', async ({
    page,
  }) => {
    await preparer(page, 'h2');
    await page.goto('/');
    await page.waitForFunction(
      () =>
        document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length === 0,
      undefined,
      {
        timeout: 6000,
      },
    );
    const piece = await pieceCentrale(page);
    await page.mouse.move(5, 5);
    // Garde déterministe, indépendante de la cadence d'images : l'animation du ton va à son terme
    // (animationend) et n'est jamais coupée en route (animationcancel).
    await page.evaluate(() => {
      const compte = { fin: 0, annule: 0 };
      (window as unknown as { __ton: typeof compte }).__ton = compte;
      document.addEventListener(
        'animationend',
        (e) => {
          if (e.animationName === 'motif-ton') compte.fin++;
        },
        true,
      );
      document.addEventListener(
        'animationcancel',
        (e) => {
          if (e.animationName === 'motif-ton') compte.annule++;
        },
        true,
      );
    });
    const suivi = page.evaluate(
      (i) =>
        new Promise<[number, number][]>((resolve) => {
          const trace = document.querySelectorAll('.motif .t')[i]?.querySelector('path') as Element;
          const valeurs: [number, number][] = [];
          let debut = -1;
          // L'instant de l'image (et non performance.now) : c'est à lui que correspond la valeur lue.
          const boucle = (instant: number) => {
            if (debut < 0) debut = instant;
            valeurs.push([instant, Number(getComputedStyle(trace).opacity)]);
            if (instant - debut < 900) requestAnimationFrame(boucle);
            else resolve(valeurs);
          };
          requestAnimationFrame(boucle);
        }),
      piece.index,
    );
    await attendre(page, 50);
    await page.mouse.move(piece.x, piece.y);
    await attendre(page, 120);
    await page.mouse.move(5, 5);
    const mesures = await suivi;
    const valeurs = mesures.map(([, opacite]) => opacite);
    // Vitesse maximale de variation de l'opacité (par seconde) : un saut brutal la ferait exploser,
    // alors qu'une image lente (machine chargée) ne l'augmente pas.
    let vitesse = 0;
    for (let i = 1; i < mesures.length; i++) {
      const [t0, v0] = mesures[i - 1] ?? [0, 0];
      const [t1, v1] = mesures[i] ?? [1, 0];
      if (t1 > t0) vitesse = Math.max(vitesse, Math.abs(v1 - v0) / ((t1 - t0) / 1000));
    }
    expect(Math.min(...valeurs)).toBeLessThan(0.75);
    expect(valeurs.at(-1)).toBe(1);
    expect(vitesse).toBeLessThan(12);
    const evenements = await page.evaluate(
      () => (window as unknown as { __ton: { fin: number; annule: number } }).__ton,
    );
    expect(evenements).toEqual({ fin: 1, annule: 0 });
    await expect(page.locator('.motif .t.i')).toHaveCount(0);
  });

  for (const [id, pas] of [
    ['h2', 60],
    ['c4', 90],
    ['h1', 120],
    ['c3', 180],
  ] as const) {
    test(`le clic fait tourner la pièce d’un cran exact et cumulatif (forme ${id} : ${pas}°)`, async ({
      page,
    }) => {
      await preparer(page, id);
      await page.goto('/');
      await page.waitForFunction(
        () =>
          document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length ===
          0,
        undefined,
        {
          timeout: 6000,
        },
      );
      const piece = await pieceCentrale(page);
      await page.mouse.move(piece.x, piece.y, { steps: 2 });
      const base = await angleDuCran(page, piece.index);
      await page.mouse.click(piece.x, piece.y);
      await attendre(page, 1200);
      expect(ecart(await angleDuCran(page, piece.index), base + pas)).toBeLessThan(0.6);
      // deux clics rapides : deux crans de plus
      await page.mouse.click(piece.x, piece.y);
      await page.mouse.click(piece.x, piece.y);
      await attendre(page, 1300);
      expect(ecart(await angleDuCran(page, piece.index), base + 3 * pas)).toBeLessThan(0.6);
      // la pièce reste en place quand le pointeur part : aucun retour
      await page.mouse.move(5, 5);
      await attendre(page, 300);
      expect(ecart(await angleDuCran(page, piece.index), base + 3 * pas)).toBeLessThan(0.6);
      // un tour complet de crans ramène le dessin d’origine
      const tours = 360 / pas;
      const total = Math.ceil(3 / tours) * tours;
      for (let i = 3; i < total; i++) {
        await page.mouse.click(piece.x, piece.y);
        await attendre(page, 60);
      }
      await attendre(page, 1300);
      expect(ecart(await angleDuCran(page, piece.index), base)).toBeLessThan(0.6);
      expect(
        await page.evaluate(
          (i) =>
            Number(
              (document.querySelectorAll('.motif .t')[i] as HTMLElement).style.getPropertyValue(
                '--n',
              ),
            ),
          piece.index,
        ),
      ).toBe(total);
    });
  }

  test('le cran va toujours à son terme, même si le pointeur part tout de suite', async ({
    page,
  }) => {
    await preparer(page, 'h2');
    await page.goto('/');
    await page.waitForFunction(
      () =>
        document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length === 0,
      undefined,
      {
        timeout: 6000,
      },
    );
    const piece = await pieceCentrale(page);
    const base = await angleDuCran(page, piece.index);
    await page.mouse.click(piece.x, piece.y);
    await page.mouse.move(5, 5);
    await attendre(page, 1300);
    expect(ecart(await angleDuCran(page, piece.index), base + 60)).toBeLessThan(0.6);
  });

  test('sur tactile : un appui fait un cran, sans indice de survol ; le défilement fait pivoter de nombreuses pièces', async ({
    browser,
    browserName,
  }) => {
    const contexte = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
    const page = await contexte.newPage();
    await preparer(page, 'h2');
    await page.goto('/');
    await page.waitForFunction(
      () =>
        document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length === 0,
      undefined,
      {
        timeout: 6000,
      },
    );
    expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
    const piece = await pieceCentrale(page);
    const base = await angleDuCran(page, piece.index);
    await page.touchscreen.tap(piece.x, piece.y);
    await expect(page.locator('.motif .t.i')).toHaveCount(0);
    await attendre(page, 1200);
    expect(ecart(await angleDuCran(page, piece.index), base + 60)).toBeLessThan(0.6);

    // Amélioration progressive (FR-008) : seul Chromium est vérifié ici. WebKit sous Linux (CI) annonce
    // `animation-timeline: scroll()` sans animer ; WebKit sous macOS et Firefox sont couverts par le reste du test.
    const pris = await page.evaluate(() => CSS.supports('animation-timeline: scroll()'));
    if (pris && browserName === 'chromium') {
      const matrices = async (defilement: number) => {
        // « instant » : la page défile en douceur par défaut, ce qui fausserait la mesure.
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), defilement);
        await attendre(page, 150);
        return page.evaluate(() =>
          [...document.querySelectorAll('.motif .t svg')].map(
            (svg) => getComputedStyle(svg).transform,
          ),
        );
      };
      const initiales = await matrices(0);
      const milieu = await matrices(250);
      const finales = await matrices(2000);
      const enMouvement = milieu.filter((m, i) => m !== initiales[i] && m !== finales[i]).length;
      expect(enMouvement / milieu.length).toBeGreaterThanOrEqual(1 / 3);
    }
    await contexte.close();
  });
});
