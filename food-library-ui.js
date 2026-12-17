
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
