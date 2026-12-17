
import { foodMetrics } from './food-database.js';

export function normalizeFood(food) {
  const name = String(food.name || '')
    .trim()
    .slice(0, 200);

  if (!name) {
    throw Error('Food name required');
  }

  const nutrients = {};

  for (const key of foodMetrics) {
    const raw = food.nutrients?.[key];

    if (raw == null || raw === '') {
      nutrients[key] = null;
      continue;
    }

    const value = Number(raw);

    if (!Number.isFinite(value) || value < 0) {
      throw Error('Invalid nutrition value');
    }

    nutrients[key] = value;
  }

  if (Object.values(nutrients)
      .every(value => value === null)) {
    throw Error('Nutrition values required');
  }

  return {
    id: String(
      food.id || crypto.randomUUID()
    ).slice(0, 150),

    name,

    brand: String(
      food.brand || ''
    ).slice(0, 150),

    barcode: food.barcode
      ? String(food.barcode)
      : null,

    source: String(
      food.source || 'manual'
    ),

    sourceUrl: String(
      food.sourceUrl || ''
    ),

    estimated: food.estimated === true,

    basis: food.basis === '100ml'
      ? '100ml'
      : food.basis === '100g'
        ? '100g'
        : '100g-or-100ml',

    nutrients
  };
}

export function readFoodLibrary(state) {
  const library = state.foodLibrary || {};

  return {
    favorites: Array.isArray(library.favorites)
      ? library.favorites
      : [],

    recent: Array.isArray(library.recent)
      ? library.recent
      : [],

    custom: Array.isArray(library.custom)
      ? library.custom
      : []
  };
}

export function updateFoodLibrary(
  state,
  action,
  food
) {
  const library = readFoodLibrary(state);

  if (action === 'removeCustom') {
    const id = String(food.id);

    library.custom = library.custom
      .filter(item => item.id !== id);

    library.favorites = library.favorites
      .filter(item => item.id !== id);

    return library;
  }

  const item = normalizeFood(food);

  if (action === 'toggleFavorite') {
    const exists = library.favorites
      .some(x => x.id === item.id);

    if (exists) {
      library.favorites = library.favorites
        .filter(x => x.id !== item.id);
    } else {
      if (library.favorites.length >= 100) {
        throw Error('Favorite limit reached');
      }

      library.favorites = [
        item,
        ...library.favorites
      ];
    }
  }

  else if (action === 'recent') {
    library.recent = [
      item,
      ...library.recent.filter(
        x => x.id !== item.id
      )
    ].slice(0, 20);
  }

  else if (action === 'saveCustom') {
    const exists = library.custom
      .some(x => x.id === item.id);

    if (!exists && library.custom.length >= 100) {
      throw Error('Custom food limit reached');
    }

    library.custom = [
      item,
      ...library.custom.filter(
        x => x.id !== item.id
      )
    ];

    library.favorites = library.favorites
      .map(x => x.id === item.id ? item : x);
  }

  else {
    throw Error('Unknown library action');
  }

  return library;
}

export const libraryLabels = {
  de: [
    'Favoriten',
    'Zuletzt verwendet',
    'Meine Lebensmittel',
    'Als Favorit speichern',
    'Favorit entfernen',
    'Lebensmittel dauerhaft speichern',
    'Noch keine Lebensmittel',
    'Gespeichert',
    'Lebensmittel entfernen'
  ],

  en: [
    'Favorites',
    'Recently used',
    'My foods',
    'Add to favorites',
    'Remove favorite',
    'Save food permanently',
    'No foods yet',
    'Saved',
    'Remove food'
  ],

  ru: [
    'Избранное',
    'Недавние продукты',
    'Мои продукты',
    'В избранное',
    'Удалить из избранного',
    'Сохранить продукт',
    'Пока нет продуктов',
    'Сохранено',
    'Удалить продукт'
  ],

  es: [
    'Favoritos',
    'Usados recientemente',
    'Mis alimentos',
    'Añadir a favoritos',
    'Quitar favorito',
    'Guardar alimento',
    'Todavía no hay alimentos',
    'Guardado',
    'Eliminar alimento'
  ],

  fr: [
    'Favoris',
    'Utilisés récemment',
    'Mes aliments',
    'Ajouter aux favoris',
    'Retirer des favoris',
    'Enregistrer cet aliment',
    'Aucun aliment',
    'Enregistré',
    'Supprimer cet aliment'
  ],

  pt: [
    'Favoritos',
    'Usados recentemente',
    'Meus alimentos',
    'Adicionar aos favoritos',
    'Remover favorito',
    'Salvar alimento',
    'Nenhum alimento ainda',
    'Salvo',
    'Remover alimento'
  ]
};

import {
  foodQuality
} from './food-database.js';

// GraceFuel Version 90.1

const previousNormalizeFood =
  normalizeFood;

normalizeFood = function (food) {
  const item =
    previousNormalizeFood(food);

  let sourceUrl = '';

  try {
    const url = new URL(
      food.sourceUrl || ''
    );

    if (url.protocol === 'https:') {
      sourceUrl = url.href.slice(
        0,
        1000
      );
    }
  } catch {}

  return {
    ...item,

    source: item.source.slice(0, 100),

    sourceUrl,

    barcode: item.barcode
      ? item.barcode.slice(0, 32)
      : null,

    quality: foodQuality(food),

    modified:
      food.modified === true ||
      food.quality === 'modified',

    verified: false,

    originalSource: String(
      food.originalSource ||
      food.source ||
      'manual'
    ).slice(0, 100)
  };
};

const previousLibraryUpdate =
  updateFoodLibrary;

updateFoodLibrary = function (
  state,
  action,
  food
) {
  const library =
    previousLibraryUpdate(
      state,
      action,
      food
    );

  if (action === 'removeCustom') {
    library.recent =
      library.recent.filter(
        item =>
          item.id !== String(food.id)
      );
  }

  return library;
};
