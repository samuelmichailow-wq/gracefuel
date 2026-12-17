
import {
  localDate,
  shiftMealDate,
  mealTotals,
  entriesForDate
} from './meal-journal.js';

// GraceFuel Version 88

export const statisticMetrics = [
  'kcal',
  'protein',
  'carbs',
  'fat',
  'sugar',
  'fiber',
  'water',
  'salt',
  'creatine',
  'weight'
];

export const statisticUnits = {
  kcal: 'kcal',
  protein: 'g',
  carbs: 'g',
  fat: 'g',
  sugar: 'g',
  fiber: 'g',
  water: 'ml',
  salt: 'g',
  creatine: 'g',
  weight: 'kg'
};

export const statisticLabels = {
  de: [
    'Ernährungsstatistik',
    'Heute',
    '7 Tage',
    '30 Tage',
    'Durchschnitt',
    'Tagesziel',
    'Erfasste Tage',
    'Ziel erreicht',
    'Keine Daten',
    'Gewichtsveränderung'
  ],
  en: [
    'Nutrition statistics',
    'Today',
    '7 days',
    '30 days',
    'Average',
    'Daily goal',
    'Logged days',
    'Goal reached',
    'No data',
    'Weight change'
  ],
  ru: [
    'Статистика питания',
    'Сегодня',
    '7 дней',
    '30 дней',
    'Среднее',
    'Цель на день',
    'Дни с записями',
    'Цель достигнута',
    'Нет данных',
    'Изменение веса'
  ],
  es: [
    'Estadísticas nutricionales',
    'Hoy',
    '7 días',
    '30 días',
    'Promedio',
    'Objetivo diario',
    'Días registrados',
    'Objetivo alcanzado',
    'Sin datos',
    'Cambio de peso'
  ],
  fr: [
    'Statistiques nutritionnelles',
    'Aujourd’hui',
    '7 jours',
    '30 jours',
    'Moyenne',
    'Objectif quotidien',
    'Jours enregistrés',
    'Objectif atteint',
    'Aucune donnée',
    'Variation du poids'
  ],
  pt: [
    'Estatísticas nutricionais',
    'Hoje',
    '7 dias',
    '30 dias',
    'Média',
    'Meta diária',
    'Dias registrados',
    'Meta atingida',
    'Sem dados',
    'Variação de peso'
  ]
};

export const statisticMetricLabels = {
  de: [
    'Kalorien', 'Protein',
    'Kohlenhydrate', 'Fett',
    'Zucker', 'Ballaststoffe',
    'Wasser', 'Salz',
    'Kreatin', 'Gewicht'
  ],
  en: [
    'Calories', 'Protein',
    'Carbs', 'Fat',
    'Sugar', 'Fiber',
    'Water', 'Salt',
    'Creatine', 'Weight'
  ],
  ru: [
    'Калории', 'Белок',
    'Углеводы', 'Жиры',
    'Сахар', 'Клетчатка',
    'Вода', 'Соль',
    'Креатин', 'Вес'
  ],
  es: [
    'Calorías', 'Proteína',
    'Carbohidratos', 'Grasa',
    'Azúcar', 'Fibra',
    'Agua', 'Sal',
    'Creatina', 'Peso'
  ],
  fr: [
    'Calories', 'Protéines',
    'Glucides', 'Lipides',
    'Sucre', 'Fibres',
    'Eau', 'Sel',
    'Créatine', 'Poids'
  ],
  pt: [
    'Calorias', 'Proteína',
    'Carboidratos', 'Gordura',
    'Açúcar', 'Fibra',
    'Água', 'Sal',
    'Creatina', 'Peso'
  ]
};

function round(value) {
  return Math.round(value * 100) / 100;
}

export function statisticDays(
  entries,
  days = 7
) {
  if (![1, 7, 30].includes(days)) {
    throw Error('Invalid period');
  }

  const today = localDate();
  const result = [];

  for (
    let offset = days - 1;
    offset >= 0;
    offset--
  ) {
    const date = shiftMealDate(
      today,
      -offset
    );

    const items = entriesForDate(
      entries,
      date
    );

    result.push({
      date,
      values: mealTotals(items),
      entryCount: items.length
    });
  }

  return result;
}

export function calculateStatistics(
  entries,
  metric,
  days = 7,
  goal = null
) {
  if (!statisticMetrics.includes(metric)) {
    throw Error('Invalid metric');
  }

  const records = statisticDays(
    entries,
    days
  );

  const points = records.map(record => ({
    date: record.date,
    value: record.values[metric]
  }));

  const recorded = points.filter(
    point =>
      typeof point.value === 'number' &&
      Number.isFinite(point.value) &&
      point.value >= 0 &&
      (
        metric !== 'weight' ||
        point.value > 0
      )
  );

  const count = recorded.length;

  const sum = recorded.reduce(
    (total, point) =>
      total + point.value,
    0
  );

  const average = count
    ? round(sum / count)
    : null;

  const minimum = count
    ? Math.min(
        ...recorded.map(p => p.value)
      )
    : null;

  const maximum = count
    ? Math.max(
        ...recorded.map(p => p.value)
      )
    : null;

  const latest = count
    ? recorded[count - 1].value
    : null;

  const first = count
    ? recorded[0].value
    : null;

  const weightChange =
    metric === 'weight' && count >= 2
      ? round(latest - first)
      : null;

  const numericGoal = Number(goal);

  const validGoal =
    Number.isFinite(numericGoal) &&
    numericGoal > 0
      ? numericGoal
      : null;

  // Minimum intake targets only.
  // Other goals are shown as reference values.

  const minimumGoalMetrics = [
    'protein',
    'fiber',
    'water'
  ];

  const goalReached =
    validGoal !== null &&
    minimumGoalMetrics.includes(metric)

      ? recorded.filter(
          point =>
            point.value >= validGoal
        ).length

      : null;

  return {
    metric,
    days,
    points,
    recordedDays: count,
    average,
    minimum,
    maximum,
    latest,
    weightChange,
    goal: validGoal,
    goalReached
  };
}
