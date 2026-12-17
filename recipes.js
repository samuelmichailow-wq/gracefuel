
import {
  foodMetrics
} from './food-database.js';

// GraceFuel - Personal recipes

export const recipeLabels = {
  de: [
    'Meine Rezepte',
    'Rezept erstellen',
    'Rezeptname',
    'Zutaten',
    'Zutat hinzufügen',
    'Portionen',
    'Gesamtes Rezept',
    'Pro Portion',
    'Speichern',
    'Bearbeiten',
    'Löschen',
    'Portion hinzufügen',
    'Noch keine Rezepte'
  ],
  en: [
    'My recipes',
    'Create recipe',
    'Recipe name',
    'Ingredients',
    'Add ingredient',
    'Servings',
    'Entire recipe',
    'Per serving',
    'Save',
    'Edit',
    'Delete',
    'Add serving',
    'No recipes yet'
  ],
  ru: [
    'Мои рецепты',
    'Создать рецепт',
    'Название рецепта',
    'Ингредиенты',
    'Добавить ингредиент',
    'Порции',
    'Весь рецепт',
    'На порцию',
    'Сохранить',
    'Редактировать',
    'Удалить',
    'Добавить порцию',
    'Пока нет рецептов'
  ],
  es: [
    'Mis recetas',
    'Crear receta',
    'Nombre de receta',
    'Ingredientes',
    'Añadir ingrediente',
    'Porciones',
    'Receta completa',
    'Por porción',
    'Guardar',
    'Editar',
    'Eliminar',
    'Añadir porción',
    'Todavía no hay recetas'
  ],
  fr: [
    'Mes recettes',
    'Créer une recette',
    'Nom de la recette',
    'Ingrédients',
    'Ajouter un ingrédient',
    'Portions',
    'Recette entière',
    'Par portion',
    'Enregistrer',
    'Modifier',
    'Supprimer',
    'Ajouter une portion',
    'Aucune recette'
  ],
  pt: [
    'Minhas receitas',
    'Criar receita',
    'Nome da receita',
    'Ingredientes',
    'Adicionar ingrediente',
    'Porções',
    'Receita inteira',
    'Por porção',
    'Salvar',
    'Editar',
    'Excluir',
    'Adicionar porção',
    'Nenhuma receita'
  ]
};

function round(value) {
  return Math.round(value * 100) / 100;
}

function positive(value) {
  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    number <= 0
  ) {
    throw Error('Invalid quantity');
  }

  return number;
}

export function normalizeIngredient(item) {
  const name = String(
    item.name || ''
  ).trim().slice(0, 200);

  if (!name) {
    throw Error('Ingredient name required');
  }

  const amount = positive(item.amount);

  const unit = item.amountUnit;

  if (!['g', 'ml'].includes(unit)) {
    throw Error('Invalid ingredient unit');
  }

  const nutrients = {};

  for (const key of foodMetrics) {
    const raw = item.nutrients?.[key];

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

  if (
    foodMetrics.every(
      key => nutrients[key] === null
    )
  ) {
    throw Error('Nutrition values required');
  }

  return {
    id: String(
      item.id || crypto.randomUUID()
    ),
    name,
    amount,
    amountUnit: unit,
    nutrients,
    source: String(
      item.source || 'manual'
    ).slice(0, 200),
    estimated: item.estimated === true
  };
}

export function ingredientTotals(item) {
  const ingredient =
    normalizeIngredient(item);

  const result = {};

  for (const key of foodMetrics) {
    const value =
      ingredient.nutrients[key];

    result[key] = value === null
      ? null
      : value * ingredient.amount / 100;
  }

  return result;
}

export function normalizeRecipe(recipe) {
  const name = String(
    recipe.name || ''
  ).trim().slice(0, 200);

  if (!name) {
    throw Error('Recipe name required');
  }

  const servings = positive(
    recipe.servings
  );

  if (
    !Array.isArray(recipe.ingredients) ||
    !recipe.ingredients.length ||
    recipe.ingredients.length > 50
  ) {
    throw Error('Invalid ingredients');
  }

  return {
    id: String(
      recipe.id || crypto.randomUUID()
    ),
    name,
    servings,
    ingredients: recipe.ingredients.map(
      normalizeIngredient
    )
  };
}

export function recipeTotals(recipe) {
  const normalized =
    normalizeRecipe(recipe);

  const totals = {};
  const complete = {};

  for (const key of foodMetrics) {
    totals[key] = 0;
    complete[key] = true;
  }

  for (const ingredient of normalized.ingredients) {
    const values =
      ingredientTotals(ingredient);

    for (const key of foodMetrics) {
      if (values[key] === null) {
        complete[key] = false;
      } else {
        totals[key] += values[key];
      }
    }
  }

  const perServing = {};

  for (const key of foodMetrics) {
    if (!complete[key]) {
      totals[key] = null;
      perServing[key] = null;
      continue;
    }

    perServing[key] = round(
      totals[key] / normalized.servings
    );

    totals[key] = round(totals[key]);
  }

  return {
    totals,
    perServing,
    complete
  };
}

export function readRecipes(state) {
  return Array.isArray(state.recipes)
    ? state.recipes
    : [];
}

export function updateRecipes(
  state,
  action,
  recipe
) {
  const recipes = readRecipes(state);

  if (action === 'remove') {
    return recipes.filter(
      item => item.id !== recipe.id
    );
  }

  if (action !== 'save') {
    throw Error('Invalid recipe action');
  }

  const item = normalizeRecipe(recipe);

  const exists = recipes.some(
    current => current.id === item.id
  );

  if (!exists && recipes.length >= 30) {
    throw Error('Recipe limit reached');
  }

  return [
    item,
    ...recipes.filter(
      current => current.id !== item.id
    )
  ];
}

export function recipePortion(
  recipe,
  portions
) {
  const normalized =
    normalizeRecipe(recipe);

  const quantity = positive(portions);

  const result = {};

  const { totals } =
    recipeTotals(normalized);

  for (const key of foodMetrics) {
    result[key] = totals[key] === null
      ? null
      : round(
          totals[key] /
          normalized.servings *
          quantity
        );
  }

  return {
    recipeId: normalized.id,
    name: normalized.name,
    portions: quantity,
    values: result,
    source: 'recipe'
  };
}
