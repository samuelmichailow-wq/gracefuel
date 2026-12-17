
import {
  foodMetrics
} from './food-database.js';

export const editLabels = {
  de: [
    'Menge',
    'Nährwerte der gesamten Menge',
    'Nährwerte automatisch anpassen',
    'Kalorien',
    'Protein',
    'Kohlenhydrate',
    'Fett',
    'Zucker',
    'Ballaststoffe',
    'Salz',
    'Nicht angegeben',
    'Ungültiger Wert'
  ],
  en: [
    'Amount',
    'Nutrition for the entire amount',
    'Adjust nutrition automatically',
    'Calories',
    'Protein',
    'Carbs',
    'Fat',
    'Sugar',
    'Fiber',
    'Salt',
    'Not specified',
    'Invalid value'
  ],
  ru: [
    'Количество',
    'Пищевая ценность всей порции',
    'Автоматический пересчёт',
    'Калории',
    'Белок',
    'Углеводы',
    'Жиры',
    'Сахар',
    'Клетчатка',
    'Соль',
    'Не указано',
    'Неверное значение'
  ],
  es: [
    'Cantidad',
    'Valores de toda la porción',
    'Ajustar automáticamente',
    'Calorías',
    'Proteína',
    'Carbohidratos',
    'Grasa',
    'Azúcar',
    'Fibra',
    'Sal',
    'No indicado',
    'Valor no válido'
  ],
  fr: [
    'Quantité',
    'Valeurs pour toute la portion',
    'Ajuster automatiquement',
    'Calories',
    'Protéines',
    'Glucides',
    'Lipides',
    'Sucre',
    'Fibres',
    'Sel',
    'Non renseigné',
    'Valeur invalide'
  ],
  pt: [
    'Quantidade',
    'Valores da porção inteira',
    'Ajustar automaticamente',
    'Calorias',
    'Proteína',
    'Carboidratos',
    'Gordura',
    'Açúcar',
    'Fibra',
    'Sal',
    'Não informado',
    'Valor inválido'
  ]
};

export function mealEditFields({
  root,
  entry,
  lang = 'de'
}) {
  const t = editLabels[lang] ||
    editLabels.de;

  const originalAmount =
    typeof entry.amount === 'number' &&
    Number.isFinite(entry.amount) &&
    entry.amount > 0
      ? entry.amount
      : null;

  const unit =
    entry.amountUnit === 'ml'
      ? 'ml'
      : 'g';

  const originalValues = {
    ...entry.values
  };

  function el(tag, text) {
    const node = document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function numberInput(value) {
    const field = el('input');

    field.type = 'number';
    field.min = '0';
    field.step = 'any';

    field.value = value == null
      ? ''
      : String(value);

    field.placeholder = t[10];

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

  const amount = numberInput(
    originalAmount
  );

  amount.min = '0.1';

  const automatic = el('input');

  automatic.type = 'checkbox';
  automatic.checked =
    originalAmount !== null;

  automatic.disabled =
    originalAmount === null;

  automatic.style.width = 'auto';

  const automaticLabel = el('label');

  automaticLabel.append(
    automatic,
    document.createTextNode(
      ' ' + t[2]
    )
  );

  root.append(
    el('label', t[0] + ' (' + unit + ')'),
    amount,
    automaticLabel,
    el('h3', t[1])
  );

  const fields = {};

  foodMetrics.forEach((key, index) => {
    const field = numberInput(
      originalValues[key]
    );

    fields[key] = field;

    root.append(
      el(
        'label',
        t[3 + index] +
        (key === 'kcal'
          ? ' (kcal)'
          : ' (g)')
      ),
      field
    );
  });

  function recalculate() {
    if (
      !automatic.checked ||
      originalAmount === null
    ) return;

    const next = Number(amount.value);

    if (
      !Number.isFinite(next) ||
      next <= 0
    ) return;

    const factor = next / originalAmount;

    for (const key of foodMetrics) {
      const original = originalValues[key];

      fields[key].value =
        original == null
          ? ''
          : String(
              Math.round(
                original * factor * 100
              ) / 100
            );
    }
  }

  amount.oninput = recalculate;

  automatic.onchange = recalculate;

  Object.values(fields).forEach(field => {
    field.oninput = () => {
      automatic.checked = false;
    };
  });

  return {
    getChanges() {
      const values = {
        ...originalValues
      };

      for (const key of foodMetrics) {
        const raw =
          fields[key].value.trim();

        if (!raw) {
          values[key] = null;
          continue;
        }

        const value = Number(raw);

        if (
          !Number.isFinite(value) ||
          value < 0
        ) {
          throw Error(t[11]);
        }

        values[key] = value;
      }

      if (
        foodMetrics.every(
          key => values[key] == null
        )
      ) {
        throw Error(t[11]);
      }

      const result = { values };

      if (amount.value.trim() !== '') {
        const value = Number(amount.value);

        if (
          !Number.isFinite(value) ||
          value <= 0
        ) {
          throw Error(t[11]);
        }

        result.amount = value;
        result.amountUnit = unit;

      } else if (originalAmount !== null) {
        throw Error(t[11]);
      }

      return result;
    }
  };
}
