

import {
  recipeLabels,
  normalizeRecipe,
  normalizeIngredient,
  recipeTotals,
  recipePortion
} from './recipes.js';

import {
  getStandardFoods,
  foodMetrics
} from './food-database.js';

import {
  recipeOnlineTools
} from './recipe-tools.js';

import {
  closeBarcodeScanner
} from './barcode.js';

// GraceFuel Version 86

const extraLabels = {
  de: ['Zurück', 'Suchen', 'Menge', 'Abbrechen', 'Eigene Zutat', 'Nährwerte pro 100 g/ml', 'Menge der Portionen', 'Einheit'],
  en: ['Back', 'Search', 'Amount', 'Cancel', 'Custom ingredient', 'Nutrition per 100 g/ml', 'Number of servings', 'Unit'],
  ru: ['Назад', 'Поиск', 'Количество', 'Отмена', 'Свой ингредиент', 'На 100 г/мл', 'Количество порций', 'Единица'],
  es: ['Volver', 'Buscar', 'Cantidad', 'Cancelar', 'Ingrediente propio', 'Valores por 100 g/ml', 'Número de porciones', 'Unidad'],
  fr: ['Retour', 'Rechercher', 'Quantité', 'Annuler', 'Ingrédient personnel', 'Valeurs pour 100 g/ml', 'Nombre de portions', 'Unité'],
  pt: ['Voltar', 'Pesquisar', 'Quantidade', 'Cancelar', 'Ingrediente próprio', 'Valores por 100 g/ml', 'Número de porções', 'Unidade']
};

const metricLabels = {
  de: ['Kalorien', 'Protein', 'Kohlenhydrate', 'Fett', 'Zucker', 'Ballaststoffe', 'Salz'],
  en: ['Calories', 'Protein', 'Carbs', 'Fat', 'Sugar', 'Fiber', 'Salt'],
  ru: ['Калории', 'Белок', 'Углеводы', 'Жиры', 'Сахар', 'Клетчатка', 'Соль'],
  es: ['Calorías', 'Proteína', 'Carbohidratos', 'Grasa', 'Azúcar', 'Fibra', 'Sal'],
  fr: ['Calories', 'Protéines', 'Glucides', 'Lipides', 'Sucre', 'Fibres', 'Sel'],
  pt: ['Calorias', 'Proteína', 'Carboidratos', 'Gordura', 'Açúcar', 'Fibra', 'Sal']
};

export function recipesUI({
  root,
  lang = 'de',
  get,
  getLibrary,
  change,
  add,
  close,
  valid = () => true
}) {
  const t = recipeLabels[lang] ||
    recipeLabels.de;

  const x = extraLabels[lang] ||
    extraLabels.de;

  const m = metricLabels[lang] ||
    metricLabels.de;

  let draft = null;
  let busy = false;

  const alive = () =>
    root.isConnected && valid();

  function el(tag, text) {
    const node =
      document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function button(text, action, primary = false) {
    const b = el('button', text);

    b.type = 'button';

    b.style.cssText = `
      padding:12px;
      margin:4px;
      border:1px solid #665437;
      border-radius:10px;
      background:${primary ? '#c9a76a' : '#202020'};
      color:${primary ? '#101010' : '#e4c58c'};
      font-size:14px;
    `;

    b.onclick = () => {
      if (alive() && !busy) {
        action();
      }
    };

    return b;
  }

  function card() {
    const box = el('div');

    box.style.cssText = `
      padding:15px;
      margin:12px 0;
      border:1px solid #51432d;
      border-radius:16px;
      background:#191919;
    `;

    return box;
  }

  function input(type, value = '') {
    const field = el('input');

    field.type = type;
    field.value = value;

    if (type === 'number') {
      field.min = '0';
      field.step = 'any';
    }

    field.style.cssText = `
      width:100%;
      box-sizing:border-box;
      padding:12px;
      margin:6px 0;
      border:1px solid #665437;
      border-radius:10px;
      background:#101010;
      color:#f5f0e6;
      font-size:16px;
    `;

    return field;
  }

  async function perform(action) {
    if (!alive() || busy) return;

    busy = true;

    try {
      await action();

    } catch (error) {
      if (alive()) {
        alert(error.message);
      }

    } finally {
      busy = false;
    }
  }

  function nutritionSummary(values) {
    const box = el('div');

    foodMetrics.forEach((key, index) => {
      const value = values[key];

      box.append(
        el(
          'p',
          m[index] + ': ' +
          (value == null
            ? '—'
            : value +
              (key === 'kcal'
                ? ' kcal'
                : ' g'))
        )
      );
    });

    return box;
  }

  function startRecipe(recipe = null) {
    draft = recipe
      ? structuredClone(recipe)
      : {
          id: crypto.randomUUID(),
          name: '',
          servings: 1,
          ingredients: []
        };

    renderEditor();
  }

  function renderList() {
    if (!alive()) return;

    closeBarcodeScanner();

    draft = null;

    root.replaceChildren(
      button('← ' + x[0], close),
      el('h2', t[0]),
      button(
        '+ ' + t[1],
        () => startRecipe(),
        true
      )
    );

    const recipes = get() || [];

    if (!recipes.length) {
      root.append(el('p', t[12]));
    }

    recipes.forEach(recipe => {
      const box = card();

      box.append(
        el('h3', recipe.name),
        el(
          'p',
          recipe.servings + ' ' + t[5]
        )
      );

      try {
        const { perServing } =
          recipeTotals(recipe);

        box.append(
          el('strong', t[7]),
          nutritionSummary(perServing)
        );

      } catch (error) {
        box.append(el('p', error.message));
      }

      box.append(
        button(
          t[9],
          () => startRecipe(recipe)
        ),

        button(t[10], () => {
          if (!confirm(recipe.name + '?')) {
            return;
          }

          perform(async () => {
            await change('remove', recipe);

            if (alive()) renderList();
          });
        }),

        button(
          '+ ' + t[11],
          () => renderPortion(recipe),
          true
        )
      );

      root.append(box);
    });
  }

  function renderEditor() {
    if (!alive() || !draft) return;

    closeBarcodeScanner();

    root.replaceChildren();

    const title = input(
      'text',
      draft.name
    );

    title.placeholder = t[2];

    title.oninput = () => {
      draft.name = title.value;
    };

    const servings = input(
      'number',
      draft.servings
    );

    servings.min = '0.1';

    servings.oninput = () => {
      draft.servings = servings.value;
      refreshTotals();
    };

    root.append(
      button('← ' + x[3], renderList),
      el('h2', t[1]),
      el('label', t[2]),
      title,
      el('label', t[5]),
      servings,
      el('h3', t[3])
    );

    draft.ingredients.forEach(
      (ingredient, index) => {
        const box = card();

        box.append(
          el('strong', ingredient.name),
          el(
            'p',
            ingredient.amount + ' ' +
            ingredient.amountUnit
          ),

          button(t[9], () => {
            renderIngredient(
              ingredient,
              index
            );
          }),

          button('×', () => {
            draft.ingredients.splice(
              index,
              1
            );

            renderEditor();
          })
        );

        root.append(box);
      }
    );

    root.append(
      button(
        '+ ' + t[4],
        renderFoodPicker,
        true
      )
    );

    const overview = card();

    root.append(overview);

    function refreshTotals() {
      overview.replaceChildren();

      if (!draft.ingredients.length) {
        return;
      }

      try {
        const result = recipeTotals({
          ...draft,
          name: draft.name || 'Recipe'
        });

        overview.append(
          el('h3', t[6]),
          nutritionSummary(result.totals),
          el('h3', t[7]),
          nutritionSummary(
            result.perServing
          )
        );

      } catch (error) {
        overview.append(
          el('p', error.message)
        );
      }
    }

    refreshTotals();

    root.append(
      button(t[8], () => {
        perform(async () => {
          const recipe =
            normalizeRecipe(draft);

          await change('save', recipe);

          if (alive()) renderList();
        });
      }, true)
    );
  }

  function chooseFood(food) {
    if (!alive() || !draft) return;

    closeBarcodeScanner();

    renderIngredient({
      name: food.name,
      amount: 100,

      amountUnit:
        food.basis === '100ml'
          ? 'ml'
          : 'g',

      nutrients: {
        ...food.nutrients
      },

      source: food.source,
      estimated: food.estimated

    }, null, food.basis ||
      '100g-or-100ml');
  }

  function renderFoodPicker() {
    if (!alive() || !draft) return;

    closeBarcodeScanner();

    root.replaceChildren(
      button('← ' + x[0], renderEditor),
      el('h2', t[4])
    );

    const library = getLibrary() || {};

    const foods = [
      ...(library.favorites || []),
      ...(library.recent || []),
      ...(library.custom || []),
      ...getStandardFoods(lang)
    ];

    const unique = [
      ...new Map(
        foods.map(food => [
          food.id,
          food
        ])
      ).values()
    ];

    const search = input('search');

    search.placeholder = x[1];

    const results = el('div');

    const onlineRoot = card();

    function refresh() {
      results.replaceChildren();

      const query = search.value
        .trim()
        .toLowerCase();

      unique.filter(food =>
        String(food.name || '')
          .toLowerCase()
          .includes(query)
      ).slice(0, 100).forEach(food => {
        const box = card();

        box.append(
          el('strong', food.name),

          button('+', () => {
            chooseFood(food);
          })
        );

        results.append(box);
      });
    }

    search.oninput = refresh;

    root.append(
      onlineRoot,
      search,

      button(
        '+ ' + x[4],
        () => renderIngredient({
          name: '',
          amount: 100,
          amountUnit: 'g',
          nutrients: {}
        })
      ),

      results
    );

    recipeOnlineTools({
      root: onlineRoot,
      lang,

      valid: () =>
        alive() &&
        onlineRoot.isConnected &&
        !!draft,

      choose: chooseFood
    });

    refresh();
  }

  function renderIngredient(
    ingredient,
    index = null,
    basis = null
  ) {
    if (!alive() || !draft) return;

    closeBarcodeScanner();

    root.replaceChildren(
      button('← ' + x[3], renderEditor),
      el('h2', t[4])
    );

    const name = input(
      'text',
      ingredient.name
    );

    const amount = input(
      'number',
      ingredient.amount
    );

    const unit = el('select');

    for (const value of ['g', 'ml']) {
      const option = el('option', value);

      option.value = value;

      unit.append(option);
    }

    unit.value =
      ingredient.amountUnit || 'g';

    const knownBasis =
      basis === '100g' ||
      basis === '100ml' ||
      index !== null;

    unit.disabled = knownBasis;

    const confirmed = el('input');

    confirmed.type = 'checkbox';
    confirmed.checked =
      basis !== '100g-or-100ml';

    const confirmation = el('label');

    confirmation.append(
      confirmed,
      document.createTextNode(
        ' ' + x[7] + ': 100 ' + unit.value
      )
    );

    unit.onchange = () => {
      confirmed.checked = false;

      confirmation.replaceChildren(
        confirmed,
        document.createTextNode(
          ' ' + x[7] + ': 100 ' + unit.value
        )
      );
    };

    root.append(
      el('label', t[2]),
      name,
      el('label', x[2]),
      amount,
      el('label', x[7]),
      unit
    );

    if (!knownBasis) {
      root.append(confirmation);
    }

    root.append(el('h3', x[5]));

    const fields = {};

    foodMetrics.forEach((key, i) => {
      const field = input(
        'number',
        ingredient.nutrients?.[key] ?? ''
      );

      fields[key] = field;

      root.append(
        el('label', m[i]),
        field
      );
    });

    root.append(
      button(t[8], () => {
        try {
          if (
            !knownBasis &&
            !confirmed.checked
          ) {
            throw Error(x[7]);
          }

          if (
            amount.validity.badInput ||
            Object.values(fields).some(
              field => field.validity.badInput
            )
          ) {
            throw Error('Invalid number');
          }

          const nutrients =
            Object.fromEntries(
              foodMetrics.map(key => [
                key,
                fields[key].value
              ])
            );

          const changed =
            name.value.trim() !==
              ingredient.name ||
            foodMetrics.some(key => {
              const raw = nutrients[key];

              const value = raw === ''
                ? null
                : Number(raw);

              return value !==
                (ingredient.nutrients?.[key]
                  ?? null);
            });

          const next = normalizeIngredient({
            ...ingredient,
            name: name.value,
            amount: amount.value,
            amountUnit: unit.value,
            nutrients,

            source: changed
              ? 'manual'
              : ingredient.source
          });

          if (index === null) {
            if (
              draft.ingredients.length >= 50
            ) {
              throw Error(
                'Ingredient limit reached'
              );
            }

            draft.ingredients.push(next);

          } else {
            draft.ingredients[index] = next;
          }

          renderEditor();

        } catch (error) {
          alert(error.message);
        }
      }, true)
    );
  }

  function renderPortion(recipe) {
    if (!alive()) return;

    root.replaceChildren(
      button('← ' + x[0], renderList),
      el('h2', recipe.name)
    );

    const quantity = input(
      'number',
      1
    );

    quantity.min = '0.1';

    const overview = card();

    function refresh() {
      overview.replaceChildren();

      try {
        const entry = recipePortion(
          recipe,
          quantity.value
        );

        overview.append(
          nutritionSummary(entry.values)
        );

      } catch (error) {
        overview.append(
          el('p', error.message)
        );
      }
    }

    quantity.oninput = refresh;

    root.append(
      el('label', x[6]),
      quantity,
      overview,

      button(t[11], () => {
        perform(async () => {
          const entry = recipePortion(
            recipe,
            quantity.value
          );

          const normalized =
            normalizeRecipe(recipe);

          const { totals } =
            recipeTotals(normalized);

          const recipeServingValues = {};

          for (const key of foodMetrics) {
            recipeServingValues[key] =
              totals[key] === null
                ? null
                : totals[key] /
                  normalized.servings;
          }

          await add({
            id: crypto.randomUUID(),
            ...entry,
            recipeServingValues
          });

          if (alive()) close();
        });
      }, true)
    );

    refresh();
  }

  renderList();

  return {
    refresh: renderList
  };
}
