
export const mealTypes = [
  'breakfast',
  'lunch',
  'dinner',
  'snacks'
];

export const mealLabels = {
  de: [
    'Frühstück',
    'Mittagessen',
    'Abendessen',
    'Snacks',
    'Ernährungstagebuch',
    'Heute',
    'Mahlzeit auswählen',
    'Bearbeiten',
    'Speichern',
    'Noch keine Einträge',
    'Tagesübersicht',
    'Protein',
    'Ohne Mahlzeit',
    'Lebensmittel hinzufügen',
    'Datum'
  ],
  en: [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Snacks',
    'Food diary',
    'Today',
    'Select meal',
    'Edit',
    'Save',
    'No entries yet',
    'Daily overview',
    'Protein',
    'Unassigned',
    'Add food',
    'Date'
  ],
  ru: [
    'Завтрак',
    'Обед',
    'Ужин',
    'Перекусы',
    'Дневник питания',
    'Сегодня',
    'Выбрать приём пищи',
    'Редактировать',
    'Сохранить',
    'Нет записей',
    'Итоги дня',
    'Белок',
    'Без категории',
    'Добавить продукт',
    'Дата'
  ],
  es: [
    'Desayuno',
    'Almuerzo',
    'Cena',
    'Tentempiés',
    'Diario de alimentación',
    'Hoy',
    'Seleccionar comida',
    'Editar',
    'Guardar',
    'Sin registros',
    'Resumen diario',
    'Proteína',
    'Sin categoría',
    'Añadir alimento',
    'Fecha'
  ],
  fr: [
    'Petit-déjeuner',
    'Déjeuner',
    'Dîner',
    'Collations',
    'Journal alimentaire',
    'Aujourd’hui',
    'Choisir un repas',
    'Modifier',
    'Enregistrer',
    'Aucune entrée',
    'Résumé quotidien',
    'Protéines',
    'Sans catégorie',
    'Ajouter un aliment',
    'Date'
  ],
  pt: [
    'Café da manhã',
    'Almoço',
    'Jantar',
    'Lanches',
    'Diário alimentar',
    'Hoje',
    'Selecionar refeição',
    'Editar',
    'Salvar',
    'Nenhum registro',
    'Resumo diário',
    'Proteína',
    'Sem categoria',
    'Adicionar alimento',
    'Data'
  ]
};

export function localDate() {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1)
      .padStart(2, '0'),
    String(d.getDate())
      .padStart(2, '0')
  ].join('-');
}

export function validMealDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const d = new Date(
    value + 'T12:00:00'
  );

  if (!Number.isFinite(d.getTime())) {
    return false;
  }

  const actual = [
    d.getFullYear(),
    String(d.getMonth() + 1)
      .padStart(2, '0'),
    String(d.getDate())
      .padStart(2, '0')
  ].join('-');

  return actual === value &&
    value <= localDate();
}

export function shiftMealDate(date, offset) {
  if (!validMealDate(date)) {
    return localDate();
  }

  const d = new Date(
    date + 'T12:00:00'
  );

  d.setDate(d.getDate() + offset);

  const next = [
    d.getFullYear(),
    String(d.getMonth() + 1)
      .padStart(2, '0'),
    String(d.getDate())
      .padStart(2, '0')
  ].join('-');

  return next > localDate()
    ? localDate()
    : next;
}

export function suggestedMeal() {
  const hour = new Date().getHours();

  if (hour < 10) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';

  return 'snacks';
}

export function entriesForDate(
  entries,
  date
) {
  return (entries || []).filter(
    entry => entry.date === date
  );
}

export function isFoodEntry(entry) {
  const values = entry.values || {};

  return [
    'kcal',
    'protein',
    'carbs',
    'fat',
    'sugar',
    'fiber',
    'salt'
  ].some(key => values[key] != null);
}

export function groupMeals(entries, date) {
  const groups = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: [],
    unassigned: [],
    other: []
  };

  for (
    const entry of entriesForDate(
      entries,
      date
    )
  ) {
    if (!isFoodEntry(entry)) {
      groups.other.push(entry);
      continue;
    }

    const meal = mealTypes.includes(
      entry.meal
    )
      ? entry.meal
      : 'unassigned';

    groups[meal].push(entry);
  }

  return groups;
}

export function mealTotals(entries) {
  const result = {};

  const metrics = [
    'kcal',
    'protein',
    'carbs',
    'fat',
    'sugar',
    'fiber',
    'salt',
    'water',
    'creatine',
    'weight'
  ];

  for (const key of metrics) {
    result[key] = null;
  }

  for (const entry of entries || []) {
    for (const key of metrics) {
      const value = entry.values?.[key];

      if (
        typeof value !== 'number' ||
        !Number.isFinite(value)
      ) continue;

      if (key === 'weight') {
        result[key] = value;
      } else {
        result[key] =
          (result[key] ?? 0) + value;
      }
    }
  }

  for (const key of metrics) {
    if (result[key] !== null) {
      result[key] =
        Math.round(result[key] * 100) / 100;
    }
  }

  return result;
}

export function updateMealEntry(
  entries,
  id,
  changes
) {
  const current = entries.find(
    entry => entry.id === id
  );

  if (!current) {
    throw Error('Entry not found');
  }

  const date = changes.date ??
    current.date;

  const meal = changes.meal ??
    current.meal ??
    'unassigned';

  if (!validMealDate(date)) {
    throw Error('Invalid date');
  }

  if (
    !mealTypes.includes(meal) &&
    meal !== 'unassigned'
  ) {
    throw Error('Invalid meal');
  }

  const name = String(
    changes.name ?? current.name
  ).trim().slice(0, 200);

  if (!name) {
    throw Error('Name required');
  }

  return entries.map(entry =>
    entry.id === id
      ? {
          ...entry,
          name,
          date,
          meal
        }
      : entry
  );
}

import {
  foodMetrics
} from './food-database.js';

export function updateFullMealEntry(
  entries,
  id,
  changes
) {
  const updated = updateMealEntry(
    entries,
    id,
    changes
  );

  return updated.map(entry => {
    if (entry.id !== id) {
      return entry;
    }

    const next = { ...entry };

    if (changes.amount !== undefined) {
      const amount = Number(
        changes.amount
      );

      if (
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        throw Error('Invalid amount');
      }

      if (
        !['g', 'ml'].includes(
          changes.amountUnit
        )
      ) {
        throw Error('Invalid unit');
      }

      next.amount = amount;
      next.amountUnit =
        changes.amountUnit;
    }

    if (changes.values) {
      const values = {
        ...entry.values
      };

      for (const key of foodMetrics) {
        if (
          !Object.prototype.hasOwnProperty.call(
            changes.values,
            key
          )
        ) continue;

        const value = changes.values[key];

        if (value === null) {
          values[key] = null;
          continue;
        }

        if (
          typeof value !== 'number' ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          throw Error(
            'Invalid nutrition value'
          );
        }

        values[key] = value;
      }

      if (
        foodMetrics.every(
          key => values[key] == null
        )
      ) {
        throw Error(
          'Nutrition values required'
        );
      }

      next.values = values;
    }

    return next;
  });
const originalMealUpdate = updateMealEntry;

updateMealEntry = function (
  entries,
  id,
  changes
) {
  const updated = originalMealUpdate(
    entries,
    id,
    changes
  );

  return updated.map(entry => {
    if (entry.id !== id) {
      return entry;
    }

    const next = { ...entry };

    if (changes.amount !== undefined) {
      const amount = Number(
        changes.amount
      );

      if (
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        throw Error('Invalid amount');
      }

      if (
        !['g', 'ml'].includes(
          changes.amountUnit
        )
      ) {
        throw Error('Invalid unit');
      }

      next.amount = amount;
      next.amountUnit =
        changes.amountUnit;
    }

    if (changes.values) {
      const values = {
        ...entry.values
      };

      for (const key of [
        'kcal',
        'protein',
        'carbs',
        'fat',
        'sugar',
        'fiber',
        'salt'
      ]) {
        if (
          !Object.prototype.hasOwnProperty.call(
            changes.values,
            key
          )
        ) continue;

        const value = changes.values[key];

        if (
          value !== null &&
          (
            typeof value !== 'number' ||
            !Number.isFinite(value) ||
            value < 0
          )
        ) {
          throw Error(
            'Invalid nutrition value'
          );
        }

        values[key] = value;
      }

      next.values = values;
    }

    return next;
  });
};

}
