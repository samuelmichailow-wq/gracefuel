

import {
  mealTypes,
  mealLabels,
  localDate,
  validMealDate,
  shiftMealDate,
  suggestedMeal,
  groupMeals,
  mealTotals,
  entriesForDate
} from './meal-journal.js';

import {
  mealEditFields
} from './meal-edit.js';

import {
  recipePortionEditor
} from './recipe-tools.js';

// GraceFuel Version 87

const portionLabels = {
  de: 'Portion(en)',
  en: 'Serving(s)',
  ru: 'Порции',
  es: 'Porciones',
  fr: 'Portions',
  pt: 'Porções'
};

export function mealJournalUI({
  root,
  lang = 'de',
  get,
  addFood,
  update,
  remove,
  valid = () => true,
  initialDate = localDate(),
  initialMeal = suggestedMeal(),
  onSelection = () => {}
}) {
  const t = mealLabels[lang] ||
    mealLabels.de;

  let date = validMealDate(initialDate)
    ? initialDate
    : localDate();

  let meal = mealTypes.includes(initialMeal)
    ? initialMeal
    : suggestedMeal();

  let busy = false;

  const icons = ['☀', '◉', '☾', '◇'];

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

  function button(text, action) {
    const b = el('button', text);

    b.type = 'button';

    b.onclick = () => {
      if (alive() && !busy) {
        action();
      }
    };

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

  function input(type, value) {
    const field = el('input');

    field.type = type;
    field.value = value;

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

  function selectDate(next) {
    if (
      !alive() ||
      busy ||
      !validMealDate(next)
    ) return;

    date = next;

    onSelection({ date, meal });

    render();
  }

  async function perform(action) {
    if (!alive() || busy) return;

    busy = true;

    try {
      await action();

      if (alive()) render();

    } catch (error) {
      if (alive()) {
        alert(error.message);
      }

    } finally {
      busy = false;
    }
  }

  function editEntry(entry, box) {
    if (!alive() || busy) return;

    box.replaceChildren();

    const name = input(
      'text',
      entry.name
    );

    const dateField = input(
      'date',
      entry.date
    );

    dateField.max = localDate();

    const mealField = el('select');

    const options = [
      ...mealTypes,
      'unassigned'
    ];

    options.forEach((key, index) => {
      const option = el(
        'option',
        index === 4 ? t[12] : t[index]
      );

      option.value = key;

      mealField.append(option);
    });

    mealField.value =
      mealTypes.includes(entry.meal)
        ? entry.meal
        : 'unassigned';

    box.append(
      name,
      el('label', t[14]),
      dateField,
      el('label', t[6]),
      mealField
    );

    const nutritionFields = el('div');

    box.append(nutritionFields);

    // Select the correct editor.

    const editor =
      entry.source === 'recipe'

        ? recipePortionEditor({
            root: nutritionFields,
            entry,
            lang
          })

        : mealEditFields({
            root: nutritionFields,
            entry,
            lang
          });

    const saveButton = button(
      t[8],

      () => {
        if (!alive() || busy) return;

        if (!name.value.trim()) {
          name.focus();
          return;
        }

        if (
          !validMealDate(dateField.value)
        ) {
          dateField.focus();
          return;
        }

        perform(async () => {
          const changes =
            editor.getChanges();

          await update(entry.id, {
            name: name.value.trim(),
            date: dateField.value,
            meal: mealField.value,
            ...changes
          });
        });
      }
    );

    saveButton.style.background =
      '#c9a76a';

    saveButton.style.color =
      '#101010';

    box.append(
      saveButton,
      button('×', render)
    );
  }

  function summary(entries) {
    const totals = mealTotals(entries);

    return (
      (totals.kcal ?? '—') + ' kcal · ' +
      (totals.protein ?? '—') +
      ' g ' + t[11]
    );
  }

  function entryCard(entry) {
    const box = el('div');

    box.style.cssText = `
      padding:10px 0;
      border-top:1px solid #333333;
    `;

    box.append(
      el('strong', entry.name)
    );

    if (
      entry.source === 'recipe' &&
      Number.isFinite(entry.portions) &&
      entry.portions > 0
    ) {
      box.append(
        el(
          'p',
          entry.portions + ' ' +
          (
            portionLabels[lang] ||
            portionLabels.de
          )
        )
      );

    } else if (
      typeof entry.amount === 'number' &&
      entry.amount > 0
    ) {
      box.append(
        el(
          'p',
          entry.amount + ' ' +
          (entry.amountUnit || 'g')
        )
      );
    }

    box.append(
      el('p', summary([entry])),

      button(t[7], () => {
        editEntry(entry, box);
      }),

      button('×', () => {
        if (confirm(entry.name + '?')) {
          perform(() => remove(entry.id));
        }
      })
    );

    return box;
  }

  function mealCard(
    key,
    title,
    entries,
    allowAdd = true
  ) {
    const box = card();

    if (key === meal) {
      box.style.borderColor = '#c9a76a';
    }

    const heading = el('h3', title);

    heading.style.color = '#c9a76a';

    box.append(
      heading,
      el('p', summary(entries))
    );

    if (!entries.length) {
      box.append(el('small', t[9]));
    }

    entries.forEach(entry => {
      box.append(entryCard(entry));
    });

    if (allowAdd) {
      const add = button(
        '+ ' + t[13],

        () => {
          if (!alive() || busy) return;

          meal = key;

          onSelection({ date, meal });

          addFood({ date, meal });
        }
      );

      add.style.background = '#c9a76a';
      add.style.color = '#101010';
      add.style.width = '100%';

      box.append(add);
    }

    return box;
  }

  function render() {
    if (!alive()) return;

    root.replaceChildren();

    root.append(el('h2', t[4]));

    const dateField = input(
      'date',
      date
    );

    dateField.max = localDate();

    dateField.onchange = () => {
      if (
        busy ||
        !validMealDate(dateField.value)
      ) {
        dateField.value = date;
        return;
      }

      selectDate(dateField.value);
    };

    const navigation = el('div');

    const next = button('→', () => {
      selectDate(
        shiftMealDate(date, 1)
      );
    });

    next.disabled =
      date === localDate();

    navigation.append(
      button('←', () => {
        selectDate(
          shiftMealDate(date, -1)
        );
      }),

      button(t[5], () => {
        selectDate(localDate());
      }),

      next
    );

    root.append(
      dateField,
      navigation
    );

    const entries = get() || [];

    const groups = groupMeals(
      entries,
      date
    );

    const totals = mealTotals(
      entriesForDate(entries, date)
    );

    const overview = card();

    const heading = el('h3', t[10]);

    heading.style.color = '#c9a76a';

    const calories = el(
      'h2',
      (totals.kcal ?? '—') + ' kcal'
    );

    calories.style.color = '#c9a76a';

    overview.append(
      heading,
      calories,

      el(
        'p',
        t[11] + ': ' +
        (totals.protein ?? '—') + ' g'
      )
    );

    root.append(overview);

    mealTypes.forEach((key, index) => {
      root.append(
        mealCard(
          key,
          icons[index] + ' ' + t[index],
          groups[key]
        )
      );
    });

    if (groups.unassigned.length) {
      root.append(
        mealCard(
          'unassigned',
          t[12],
          groups.unassigned,
          false
        )
      );
    }
  }

  render();

  return {
    refresh: render,

    getSelection: () => ({
      date,
      meal
    })
  };
}

