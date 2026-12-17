
const standardFoods = [
  // Fleisch, Fisch und Eier
  ['chicken','Hähnchenbrust, roh','Chicken breast, raw',110,23,0,2],
  ['turkey','Putenbrust, roh','Turkey breast, raw',110,24,0,1.5],
  ['beef','Rinderhack, 15 % Fett','Ground beef, 15% fat',215,19,0,15],
  ['salmon','Lachs, roh','Salmon, raw',208,20,0,13],
  ['tuna','Thunfisch im eigenen Saft','Tuna in water',116,26,0,1],
  ['egg','Hühnerei','Egg',143,12.6,0.7,9.5],

  // Milchprodukte
  ['quark','Magerquark','Low-fat quark',67,12,4,0.2],
  ['skyr','Skyr natur','Plain skyr',63,11,4,0.2],
  ['milk','Milch, 1,5 %','Milk, 1.5% fat',47,3.4,4.9,1.5],
  ['gouda','Gouda','Gouda cheese',356,25,2,27],
  ['yogurt','Naturjoghurt, 3,5 %','Plain yogurt',65,3.5,4.7,3.5],
  ['cottage','Körniger Frischkäse','Cottage cheese',98,12,3,4],

  // Kohlenhydrate
  ['oats','Haferflocken','Oats',370,13,59,7],
  ['rice-raw','Reis, ungekocht','Rice, uncooked',350,7,78,0.7],
  ['rice-cooked','Reis, gekocht','Rice, cooked',130,2.7,28,0.3],
  ['pasta-raw','Nudeln, ungekocht','Pasta, uncooked',350,12,72,1.5],
  ['pasta-cooked','Nudeln, gekocht','Pasta, cooked',155,5.5,30,1],
  ['potato','Kartoffeln, gekocht','Boiled potatoes',87,1.9,20,0.1],
  ['bread','Weizenvollkornbrot','Whole wheat bread',230,9,40,3],

  // Obst und Gemüse
  ['banana','Banane','Banana',89,1.1,23,0.3],
  ['apple','Apfel','Apple',52,0.3,14,0.2],
  ['orange','Orange','Orange',47,0.9,12,0.1],
  ['strawberry','Erdbeeren','Strawberries',32,0.7,7.7,0.3],
  ['broccoli','Brokkoli, roh','Broccoli, raw',34,2.8,6.6,0.4],
  ['cucumber','Gurke','Cucumber',15,0.7,3.6,0.1],
  ['tomato','Tomate','Tomato',18,0.9,3.9,0.2],
  ['carrot','Karotte','Carrot',41,0.9,9.6,0.2],

  // Fette und Nüsse
  ['almond','Mandeln','Almonds',579,21,22,50],
  ['walnut','Walnüsse','Walnuts',654,15,14,65],
  ['olive-oil','Olivenöl','Olive oil',884,0,0,100]
];

export const foodMetrics = [
  'kcal',
  'protein',
  'carbs',
  'fat',
  'sugar',
  'fiber',
  'salt'
];

function numberOrNull(value) {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) return null;

  const n = Number(value);

  return Number.isFinite(n) && n >= 0
    ? n
    : null;
}

export function getStandardFoods(lang = 'de') {
  return standardFoods.map(row => {
    const [
      id,
      de,
      en,
      kcal,
      protein,
      carbs,
      fat
    ] = row;

    return {
      id: 'standard-' + id,
      name: lang === 'de' ? de : en,
      names: { de, en },
      brand: '',
      barcode: null,
      source: 'standard',
      estimated: true,
      basis: '100g',

      nutrients: {
        kcal,
        protein,
        carbs,
        fat,
        sugar: null,
        fiber: null,
        salt: null
      }
    };
  });
}

export function searchStandardFoods(
  query = '',
  lang = 'de'
) {
  const q = String(query)
    .trim()
    .toLowerCase();

  return getStandardFoods(lang)
    .filter(food =>
      [
        food.name,
        food.names.de,
        food.names.en
      ].join(' ')
        .toLowerCase()
        .includes(q)
    );
}

function formatProduct(product, lang) {
  const n = product.nutriments || {};

  const name =
    product['product_name_' + lang] ||
    product.product_name ||
    product.product_name_en ||
    product.code;

  if (!name) return null;

  const nutrients = {
    kcal: numberOrNull(
      n['energy-kcal_100g']
    ),
    protein: numberOrNull(
      n.proteins_100g
    ),
    carbs: numberOrNull(
      n.carbohydrates_100g
    ),
    fat: numberOrNull(
      n.fat_100g
    ),
    sugar: numberOrNull(
      n.sugars_100g
    ),
    fiber: numberOrNull(
      n.fiber_100g
    ),
    salt: numberOrNull(
      n.salt_100g
    )
  };

  if (
    Object.values(nutrients)
      .every(value => value === null)
  ) return null;

  return {
    id: 'off-' + product.code,
    name,
    brand: product.brands || '',
    barcode: String(product.code || ''),
    image: product.image_front_small_url || '',
    source: 'Open Food Facts',
    sourceUrl:
      'https://world.openfoodfacts.org/product/' +
      encodeURIComponent(product.code),
    estimated: false,
    basis: '100g-or-100ml',
    nutrients
  };
}

async function requestJSON(url) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    12000
  );

  try {
    const response = await fetch(url, {
      signal: controller.signal
    });

    if (!response.ok) {
      throw Error(
        'Product database unavailable'
      );
    }

    return await response.json();

  } finally {
    clearTimeout(timeout);
  }
}

const fields = [
  'code',
  'product_name',
  'product_name_de',
  'product_name_en',
  'product_name_ru',
  'product_name_es',
  'product_name_fr',
  'product_name_pt',
  'brands',
  'nutriments',
  'image_front_small_url'
].join(',');

export async function lookupBarcode(
  barcode,
  lang = 'de'
) {
  const code = String(barcode).trim();

  if (
    !/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/
      .test(code)
  ) {
    throw Error('Invalid barcode');
  }

  const url =
    'https://world.openfoodfacts.org/api/v2/product/' +
    encodeURIComponent(code) +
    '?fields=' +
    encodeURIComponent(fields);

  const data = await requestJSON(url);

  if (
    data.status !== 1 ||
    !data.product
  ) return null;

  return formatProduct(
    {
      ...data.product,
      code
    },
    lang
  );
}

export async function searchOnlineFoods(
  query,
  lang = 'de'
) {
  const q = String(query).trim();

  if (q.length < 3) return [];

  const params = new URLSearchParams({
    search_terms: q,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '20',
    fields
  });

  const data = await requestJSON(
    'https://world.openfoodfacts.org/cgi/search.pl?' +
    params.toString()
  );

  return (data.products || [])
    .map(product =>
      formatProduct(product, lang)
    )
    .filter(Boolean);
}

export function calculateNutrition(
  food,
  amount
) {
  const quantity = Number(amount);

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    throw Error('Invalid quantity');
  }

  const result = {};

  for (const key of foodMetrics) {
    const value = food.nutrients?.[key];

    result[key] =
      value === null ||
      value === undefined
        ? null
        : Math.round(
            value * quantity / 100 * 100
          ) / 100;
  }

  return result;
}

// GraceFuel Version 90.1

const localizedFoodNames = {
  chicken: [
    'Куриная грудка, сырая',
    'Pechuga de pollo cruda',
    'Blanc de poulet cru',
    'Peito de frango cru'
  ],
  turkey: [
    'Грудка индейки, сырая',
    'Pechuga de pavo cruda',
    'Blanc de dinde cru',
    'Peito de peru cru'
  ],
  beef: [
    'Говяжий фарш, 15% жира',
    'Carne picada de vacuno, 15% grasa',
    'Bœuf haché, 15% de matière grasse',
    'Carne bovina moída, 15% de gordura'
  ],
  salmon: [
    'Лосось, сырой',
    'Salmón crudo',
    'Saumon cru',
    'Salmão cru'
  ],
  tuna: [
    'Тунец в собственном соку',
    'Atún al natural',
    'Thon au naturel',
    'Atum ao natural'
  ],
  egg: [
    'Куриное яйцо',
    'Huevo',
    'Œuf',
    'Ovo'
  ],
  quark: [
    'Обезжиренный творог',
    'Quark desnatado',
    'Quark maigre',
    'Quark magro'
  ],
  skyr: [
    'Скир натуральный',
    'Skyr natural',
    'Skyr nature',
    'Skyr natural'
  ],
  milk: [
    'Молоко 1,5%',
    'Leche 1,5%',
    'Lait 1,5%',
    'Leite 1,5%'
  ],
  gouda: [
    'Сыр Гауда',
    'Queso Gouda',
    'Gouda',
    'Queijo Gouda'
  ],
  yogurt: [
    'Натуральный йогурт 3,5%',
    'Yogur natural 3,5%',
    'Yaourt nature 3,5%',
    'Iogurte natural 3,5%'
  ],
  cottage: [
    'Зернёный творог',
    'Queso cottage',
    'Fromage cottage',
    'Queijo cottage'
  ],
  oats: [
    'Овсяные хлопья',
    'Copos de avena',
    'Flocons d’avoine',
    'Flocos de aveia'
  ],
  'rice-raw': [
    'Рис, сухой',
    'Arroz crudo',
    'Riz cru',
    'Arroz cru'
  ],
  'rice-cooked': [
    'Рис, варёный',
    'Arroz cocido',
    'Riz cuit',
    'Arroz cozido'
  ],
  'pasta-raw': [
    'Макароны, сухие',
    'Pasta seca',
    'Pâtes sèches',
    'Massa crua'
  ],
  'pasta-cooked': [
    'Макароны, варёные',
    'Pasta cocida',
    'Pâtes cuites',
    'Massa cozida'
  ],
  potato: [
    'Картофель, варёный',
    'Patatas cocidas',
    'Pommes de terre cuites',
    'Batatas cozidas'
  ],
  bread: [
    'Цельнозерновой пшеничный хлеб',
    'Pan integral de trigo',
    'Pain complet de blé',
    'Pão integral de trigo'
  ],
  banana: [
    'Банан',
    'Plátano',
    'Banane',
    'Banana'
  ],
  apple: [
    'Яблоко',
    'Manzana',
    'Pomme',
    'Maçã'
  ],
  orange: [
    'Апельсин',
    'Naranja',
    'Orange',
    'Laranja'
  ],
  strawberry: [
    'Клубника',
    'Fresas',
    'Fraises',
    'Morangos'
  ],
  broccoli: [
    'Брокколи, сырая',
    'Brócoli crudo',
    'Brocoli cru',
    'Brócolis cru'
  ],
  cucumber: [
    'Огурец',
    'Pepino',
    'Concombre',
    'Pepino'
  ],
  tomato: [
    'Помидор',
    'Tomate',
    'Tomate',
    'Tomate'
  ],
  carrot: [
    'Морковь',
    'Zanahoria',
    'Carotte',
    'Cenoura'
  ],
  almond: [
    'Миндаль',
    'Almendras',
    'Amandes',
    'Amêndoas'
  ],
  walnut: [
    'Грецкие орехи',
    'Nueces',
    'Noix',
    'Nozes'
  ],
  'olive-oil': [
    'Оливковое масло',
    'Aceite de oliva',
    'Huile d’olive',
    'Azeite de oliva'
  ]
};

const previousStandardFoods =
  getStandardFoods;

getStandardFoods = function (lang = 'de') {
  return previousStandardFoods(lang)
    .map(food => {
      const id = food.id.replace(
        /^standard-/,
        ''
      );

      const translated =
        localizedFoodNames[id] || [];

      const names = {
        ...food.names,
        ru: translated[0],
        es: translated[1],
        fr: translated[2],
        pt: translated[3]
      };

      return {
        ...food,
        names,

        name:
          names[lang] ||
          names.en ||
          food.name,

        estimated: true,
        verified: false,
        quality: 'estimated'
      };
    });
};

searchStandardFoods = function (
  query = '',
  lang = 'de'
) {
  const clean = value =>
    String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const q = clean(query);

  return getStandardFoods(lang)
    .filter(food =>
      clean(
        Object.values(food.names)
          .filter(Boolean)
          .join(' ')
      ).includes(q)
    );
};

export function foodQuality(food) {
  if (
    food.quality === 'modified' ||
    food.modified === true
  ) return 'modified';

  if (
    food.estimated === true ||
    food.source === 'standard'
  ) return 'estimated';

  if (
    food.source === 'Open Food Facts'
  ) return 'external';

  return 'manual';
}

calculateNutrition = function (
  food,
  amount
) {
  const quantity = Number(amount);

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    throw Error('Invalid quantity');
  }

  const result = {};

  for (const key of foodMetrics) {
    const value = food.nutrients?.[key];

    if (value == null || value === '') {
      result[key] = null;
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

    const calculated =
      value * quantity / 100;

    const rounded =
      Math.round(calculated * 100) / 100;

    if (!Number.isFinite(rounded)) {
      throw Error(
        'Nutrition value out of range'
      );
    }

    result[key] = rounded;
  }

  return result;
};
