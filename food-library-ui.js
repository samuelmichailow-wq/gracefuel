
import {
  libraryLabels,
  normalizeFood
} from './food-library.js';

import {
  foodMetrics
} from './food-database.js';

export function foodLibraryUI({
  root,
  lang = 'de',
  get,
  change,
  choose,
  valid = () => true
}) {
  const t = libraryLabels[lang] ||
    libraryLabels.de;

  let tab = 'favorites';
  let busy = false;

  const tabs = [
    ['favorites', t[0]],
    ['recent', t[1]],
    ['custom', t[2]]
  ];

  const alive = () =>
    root.isConnected && valid();

  function el(tag, text) {
    const node = document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function button(text, action) {
    const b = el('button', text);

    b.type = 'button';
    b.onclick = action;

    b.style.cssText = `
      padding:10px;
      margin:4px;
      border:1px solid #665437;
      border-radius:10px;
      background:#202020;
      color:#e4c58c;
      font-size:14px;
    `;

    return b;
  }

  async function perform(action, food) {
    if (!alive() || busy) return;

    busy = true;

    try {
      await change(action, food);

    } catch (error) {
      if (alive()) {
        alert(error.message);
      }

    } finally {
      busy = false;

      if (alive()) render();
    }
  }

  function foodCard(food) {
    const card = el('div');

    card.style.cssText = `
      padding:12px;
      margin:8px 0;
      background:#191919;
      border:1px solid #51432d;
      border-radius:12px;
    `;

    const library = get();

    const favorite = library.favorites
      .some(x => x.id === food.id);

    const title = el('strong', food.name);

    const n = food.nutrients || {};

    const summary = el(
      'p',
      (n.kcal ?? '—') + ' kcal · ' +
      (n.protein ?? '—') + ' g P · ' +
      (food.basis === '100ml'
        ? '100 ml'
        : food.basis === '100g'
          ? '100 g'
          : '100 g / ml')
    );

    summary.style.color = '#b9b3a8';

    const star = button(
      favorite ? '★' : '☆',

      () => perform(
        'toggleFavorite',
        food
      )
    );

    star.setAttribute(
      'aria-label',
      favorite ? t[4] : t[3]
    );

    star.setAttribute(
      'aria-pressed',
      String(favorite)
    );

    const add = button('+', () => {
      if (alive() && !busy) {
        choose(food);
      }
    });

    card.append(
      title,
      summary,
      star,
      add
    );

    if (tab === 'custom') {
      card.append(
        button(t[8], () => {
          if (confirm(t[8] + '?')) {
            perform('removeCustom', food);
          }
        })
      );
    }

    return card;
  }

  function render() {
    if (!alive()) return;

    root.replaceChildren();

    const navigation = el('div');

    navigation.style.cssText = `
      display:flex;
      flex-wrap:wrap;
      gap:4px;
      margin:12px 0;
    `;

    for (const [key, label] of tabs) {
      const b = button(label, () => {
        if (busy) return;

        tab = key;
        render();
      });

      if (tab === key) {
        b.style.background = '#c9a76a';
        b.style.color = '#101010';
      }

      b.setAttribute(
        'aria-pressed',
        String(tab === key)
      );

      navigation.append(b);
    }

    root.append(navigation);

    const library = get();

    const foods = Array.isArray(library[tab])
      ? library[tab]
      : [];

    if (!foods.length) {
      const empty = el('p', t[6]);

      empty.style.color = '#999999';

      root.append(empty);
    }

    for (const food of foods) {
      root.append(foodCard(food));
    }
  }

  render();

  return {
    refresh: render
  };
}

export function createFoodSnapshot({
  food,
  name,
  fields,
  amountUnit = 'g',
  custom = false
}) {
  const nutrients = {};

  for (const key of foodMetrics) {
    const raw = fields[key]?.value.trim();

    if (raw === '' || raw == null) {
      nutrients[key] = null;
      continue;
    }

    const value = Number(raw);

    if (!Number.isFinite(value) || value < 0) {
      throw Error('Invalid nutrition value');
    }

    nutrients[key] = value;
  }

  const original = food.nutrients || {};

  const changed =
    name.trim() !== food.name ||
    foodMetrics.some(
      key =>
        (original[key] ?? null) !==
        nutrients[key]
    );

  const id =
    custom && (
      !food.id ||
      !String(food.id).startsWith('custom-')
    )
      ? 'custom-' + crypto.randomUUID()
      : changed && !custom
        ? 'custom-' + crypto.randomUUID()
        : food.id ||
          'custom-' + crypto.randomUUID();

  return normalizeFood({
    ...food,

    id,
    name,
    nutrients,

    basis: amountUnit === 'ml'
      ? '100ml'
      : '100g',

    source: custom || changed
      ? 'manual'
      : food.source,

    estimated: food.estimated === true
  });
}

import {
  foodQuality
} from './food-database.js';

// GraceFuel Version 90.2

export const qualityLabels = {
  de: {
    estimated: 'Geschätzte Referenzwerte',
    external: 'Übernommene Produktdaten',
    manual: 'Eigene Angaben',
    modified: 'Manuell veränderte Angaben',
    source: 'Quelle',
    check: 'Mit der Verpackung abgleichen',
    missing: 'Nährwerte teilweise unbekannt'
  },
  en: {
    estimated: 'Estimated reference values',
    external: 'Imported product data',
    manual: 'Manual entry',
    modified: 'Manually modified data',
    source: 'Source',
    check: 'Check the product packaging',
    missing: 'Some nutrients are unknown'
  },
  ru: {
    estimated: 'Приблизительные значения',
    external: 'Данные из базы продуктов',
    manual: 'Собственные данные',
    modified: 'Изменённые вручную данные',
    source: 'Источник',
    check: 'Сверьте данные с упаковкой',
    missing: 'Некоторые значения неизвестны'
  },
  es: {
    estimated: 'Valores aproximados',
    external: 'Datos importados',
    manual: 'Datos propios',
    modified: 'Datos modificados',
    source: 'Fuente',
    check: 'Comprobar el envase',
    missing: 'Algunos nutrientes desconocidos'
  },
  fr: {
    estimated: 'Valeurs approximatives',
    external: 'Données importées',
    manual: 'Saisie manuelle',
    modified: 'Données modifiées',
    source: 'Source',
    check: 'Vérifier sur l’emballage',
    missing: 'Certaines valeurs sont inconnues'
  },
  pt: {
    estimated: 'Valores aproximados',
    external: 'Dados importados',
    manual: 'Dados próprios',
    modified: 'Dados modificados',
    source: 'Fonte',
    check: 'Verificar a embalagem',
    missing: 'Alguns nutrientes desconhecidos'
  }
};

export function foodQualityInfo(
  food,
  lang = 'de'
) {
  const t =
    qualityLabels[lang] ||
    qualityLabels.de;

  const quality = foodQuality(food);

  const box =
    document.createElement('div');

  box.style.cssText = `
    padding:10px;
    margin:8px 0;
    border-left:2px solid #c9a76a;
    color:#b9b3a8;
    font-size:13px;
    overflow-wrap:anywhere;
  `;

  function line(text) {
    const node =
      document.createElement('div');

    node.textContent = text;
    node.style.margin = '4px 0';

    box.append(node);
  }

  line(t[quality]);

  if (
    food.estimated &&
    quality !== 'estimated'
  ) {
    line(t.estimated);
  }

  const source =
    food.originalSource ||
    food.source;

  if (source === 'Open Food Facts') {
    line(t.source + ': Open Food Facts');
    line(t.check);

    try {
      const url = new URL(
        food.sourceUrl || ''
      );

      if (
        url.protocol === 'https:' &&
        (
          url.hostname === 'openfoodfacts.org' ||
          url.hostname.endsWith(
            '.openfoodfacts.org'
          )
        )
      ) {
        const link =
          document.createElement('a');

        link.textContent =
          'Open Food Facts';

        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.color = '#c9a76a';

        box.append(link);
      }
    } catch {}
  }

  if (
    foodMetrics.some(
      key => food.nutrients?.[key] == null
    )
  ) {
    line(t.missing);
  }

  return box;
}

createFoodSnapshot = function ({
  food,
  name,
  fields,
  amountUnit = 'g',
  custom = false
}) {
  const nutrients = {};

  for (const key of foodMetrics) {
    const field = fields[key];

    if (field?.validity?.badInput) {
      throw Error('Invalid nutrition value');
    }

    const raw = field?.value?.trim();

    if (raw == null || raw === '') {
      nutrients[key] = null;
      continue;
    }

    const value = Number(raw);

    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      throw Error('Invalid nutrition value');
    }

    nutrients[key] = value;
  }

  const basis = amountUnit === 'ml'
    ? '100ml'
    : '100g';

  const changed =
    name.trim() !== food.name ||
    foodMetrics.some(
      key =>
        (food.nutrients?.[key] ?? null) !==
        nutrients[key]
    ) ||
    (
      ['100g', '100ml'].includes(food.basis) &&
      food.basis !== basis
    );

  const originalSource =
    food.originalSource ||
    food.source ||
    'manual';

  const modified =
    food.modified === true ||
    food.quality === 'modified' ||
    (
      changed &&
      originalSource !== 'manual'
    );

  const quality = modified
    ? 'modified'
    : foodQuality(food);

  const ownId = String(
    food.id || ''
  ).startsWith('custom-');

  const id =
    !food.id ||
    (custom && !ownId) ||
    (changed && !ownId)
      ? 'custom-' + crypto.randomUUID()
      : food.id;

  return normalizeFood({
    ...food,
    id,
    name,
    nutrients,
    basis,
    quality,
    modified,
    originalSource,
    verified: false,

    source: modified
      ? 'manual'
      : food.source || 'manual',

    estimated: food.estimated === true
  });
};
