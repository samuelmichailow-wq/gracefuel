
import {
  foodMetrics,
  searchOnlineFoods,
  lookupBarcode
} from './food-database.js';

import {
  openBarcodeScanner
} from './barcode.js';

export const recipeToolLabels = {
  de: [
    'Portionen ändern',
    'Anzahl der Portionen',
    'Online suchen',
    'Barcode scannen',
    'Produkte werden gesucht…',
    'Keine Produkte gefunden',
    'Speichern',
    'Abbrechen',
    'Suche fehlgeschlagen'
  ],
  en: [
    'Edit servings',
    'Number of servings',
    'Search online',
    'Scan barcode',
    'Searching products…',
    'No products found',
    'Save',
    'Cancel',
    'Search failed'
  ],
  ru: [
    'Изменить порции',
    'Количество порций',
    'Поиск онлайн',
    'Сканировать штрихкод',
    'Поиск продуктов…',
    'Продукты не найдены',
    'Сохранить',
    'Отмена',
    'Ошибка поиска'
  ],
  es: [
    'Editar porciones',
    'Número de porciones',
    'Buscar en línea',
    'Escanear código',
    'Buscando productos…',
    'Sin resultados',
    'Guardar',
    'Cancelar',
    'Error de búsqueda'
  ],
  fr: [
    'Modifier les portions',
    'Nombre de portions',
    'Rechercher en ligne',
    'Scanner le code-barres',
    'Recherche en cours…',
    'Aucun produit trouvé',
    'Enregistrer',
    'Annuler',
    'Échec de la recherche'
  ],
  pt: [
    'Editar porções',
    'Número de porções',
    'Pesquisar online',
    'Escanear código',
    'Pesquisando produtos…',
    'Nenhum produto encontrado',
    'Salvar',
    'Cancelar',
    'Falha na pesquisa'
  ]
};

export function changeRecipePortions(
  entry,
  portions
) {
  const previous = Number(entry.portions);
  const next = Number(portions);

  if (
    entry.source !== 'recipe' ||
    !Number.isFinite(previous) ||
    previous <= 0 ||
    !Number.isFinite(next) ||
    next <= 0
  ) {
    throw Error('Invalid recipe portions');
  }

  const values = {
    ...entry.values
  };

  const base = {
    ...entry.recipeServingValues
  };

  for (const key of foodMetrics) {
    if (
      !Object.prototype.hasOwnProperty.call(
        base,
        key
      )
    ) {
      const value = entry.values?.[key];

      base[key] = value == null
        ? null
        : value / previous;
    }

    if (base[key] === null) {
      values[key] = null;
      continue;
    }

    const result = base[key] * next;

    if (
      !Number.isFinite(result) ||
      result < 0
    ) {
      throw Error('Invalid nutrition value');
    }

    values[key] =
      Math.round(result * 100) / 100;
  }

  return {
    ...entry,
    portions: next,
    recipeServingValues: base,
    values
  };
}

export function recipeOnlineTools({
  root,
  lang = 'de',
  choose,
  valid = () => true
}) {
  const l = recipeToolLabels[lang] ||
    recipeToolLabels.de;

  let busy = false;

  const alive = () =>
    root.isConnected && valid();

  const search =
    document.createElement('input');

  search.type = 'search';
  search.placeholder = l[2];

  const results =
    document.createElement('div');

  const status =
    document.createElement('p');

  function button(text, action) {
    const b =
      document.createElement('button');

    b.type = 'button';
    b.textContent = text;

    b.onclick = () => {
      if (alive() && !busy) {
        action();
      }
    };

    return b;
  }

  function display(foods) {
    if (!alive()) return;

    results.replaceChildren();

    status.textContent =
      foods.length ? '' : l[5];

    for (const food of foods) {
      const card =
        document.createElement('div');

      card.className = 'faith-card';

      const title =
        document.createElement('strong');

      title.textContent = food.name;

      card.append(title);

      if (food.brand) {
        const brand =
          document.createElement('p');

        brand.textContent = food.brand;
        card.append(brand);
      }

      const source =
        document.createElement('a');

      source.textContent =
        'Open Food Facts';

      source.href =
        'https://world.openfoodfacts.org/';

      source.target = '_blank';
      source.rel = 'noopener noreferrer';

      card.append(
        source,
        button('+', () => choose(food))
      );

      results.append(card);
    }
  }

  async function run(action) {
    if (!alive() || busy) return;

    busy = true;
    results.replaceChildren();
    status.textContent = l[4];

    try {
      const foods = await action();

      if (!alive()) return;

      display(
        Array.isArray(foods)
          ? foods
          : foods
            ? [foods]
            : []
      );

    } catch (error) {
      if (alive()) {
        status.textContent = l[8];
      }

    } finally {
      busy = false;
    }
  }

  function onlineSearch() {
    const query = search.value.trim();

    if (query.length < 2) return;

    run(() => searchOnlineFoods(query));
  }

  search.onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onlineSearch();
    }
  };

  root.append(
    search,

    button(l[2], onlineSearch),

    button(l[3], () => {
      openBarcodeScanner({
        lang,
        valid: alive,

        onResult: code => {
          if (!alive()) return;

          run(() => lookupBarcode(code));
        }
      });
    }),

    status,
    results
  );
}
