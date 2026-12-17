
import {
  foodLibraryUI,
  createFoodSnapshot
} from './food-library-ui.js';

import {
  libraryLabels
} from './food-library.js';

import {
  searchStandardFoods,
  searchOnlineFoods,
  lookupBarcode,
  calculateNutrition,
  foodMetrics
} from './food-database.js';

import {
  openBarcodeScanner,
  closeBarcodeScanner
} from './barcode.js';

const labels = {
  de: [
    'Ernährung',
    'Lebensmittel suchen',
    'Barcode scannen',
    'Online suchen',
    'Beliebte Lebensmittel',
    'Eigene Eingabe',
    'Menge (g)',
    'Hinzufügen',
    'Zurück',
    'Keine Produkte gefunden',
    'Produkte werden gesucht …',
    'Heute gegessen',
    'Löschen',
    'Kalorien',
    'Protein',
    'Kohlenhydrate',
    'Fett',
    'Zucker',
    'Ballaststoffe',
    'Salz',
    'Lebensmittelname',
    'Ungefähre Referenzwerte',
    'Nährwerte pro 100 g',
    'Nicht angegeben',
    'Speichern fehlgeschlagen',
    'Nährwertbasis prüfen'
  ],
  en: [
    'Nutrition',
    'Search foods',
    'Scan barcode',
    'Search online',
    'Popular foods',
    'Manual entry',
    'Amount (g)',
    'Add',
    'Back',
    'No products found',
    'Searching …',
    'Eaten today',
    'Delete',
    'Calories',
    'Protein',
    'Carbs',
    'Fat',
    'Sugar',
    'Fiber',
    'Salt',
    'Food name',
    'Estimated reference values',
    'Nutrition per 100 g',
    'Not specified',
    'Unable to save',
    'Check nutrition basis'
  ],
  ru: [
    'Питание',
    'Поиск продуктов',
    'Сканировать штрихкод',
    'Поиск онлайн',
    'Популярные продукты',
    'Ручной ввод',
    'Количество (г)',
    'Добавить',
    'Назад',
    'Продукты не найдены',
    'Поиск …',
    'Сегодня съедено',
    'Удалить',
    'Калории',
    'Белок',
    'Углеводы',
    'Жиры',
    'Сахар',
    'Клетчатка',
    'Соль',
    'Название продукта',
    'Приблизительные значения',
    'На 100 г',
    'Не указано',
    'Ошибка сохранения',
    'Проверьте единицы измерения'
  ],
  es: [
    'Nutrición',
    'Buscar alimentos',
    'Escanear código',
    'Buscar en línea',
    'Alimentos populares',
    'Entrada manual',
    'Cantidad (g)',
    'Añadir',
    'Volver',
    'Sin resultados',
    'Buscando …',
    'Consumido hoy',
    'Eliminar',
    'Calorías',
    'Proteína',
    'Carbohidratos',
    'Grasa',
    'Azúcar',
    'Fibra',
    'Sal',
    'Nombre',
    'Valores aproximados',
    'Por 100 g',
    'No indicado',
    'Error al guardar',
    'Comprobar unidades'
  ],
  fr: [
    'Nutrition',
    'Rechercher des aliments',
    'Scanner le code-barres',
    'Rechercher en ligne',
    'Aliments populaires',
    'Saisie manuelle',
    'Quantité (g)',
    'Ajouter',
    'Retour',
    'Aucun résultat',
    'Recherche …',
    'Consommé aujourd’hui',
    'Supprimer',
    'Calories',
    'Protéines',
    'Glucides',
    'Lipides',
    'Sucre',
    'Fibres',
    'Sel',
    'Nom',
    'Valeurs approximatives',
    'Pour 100 g',
    'Non renseigné',
    'Échec de l’enregistrement',
    'Vérifier les unités'
  ],
  pt: [
    'Nutrição',
    'Pesquisar alimentos',
    'Escanear código',
    'Pesquisar online',
    'Alimentos populares',
    'Entrada manual',
    'Quantidade (g)',
    'Adicionar',
    'Voltar',
    'Nenhum resultado',
    'Pesquisando …',
    'Consumido hoje',
    'Excluir',
    'Calorias',
    'Proteína',
    'Carboidratos',
    'Gordura',
    'Açúcar',
    'Fibra',
    'Sal',
    'Nome',
    'Valores aproximados',
    'Por 100 g',
    'Não informado',
    'Erro ao salvar',
    'Verificar unidades'
  ]
};

export function nutrition({
  root,
  lang = 'de',
  get,
  add,
  
  remove,
  getLibrary,
  changeLibrary,
  valid = () => true

}) {
  const t = labels[lang] || labels.de;

  const lt = libraryLabels[lang] ||
    libraryLabels.de;

  let selected = null;
  let query = '';
  let onlineResults = [];
  let onlineMode = false;
  let busy = false;
  let requestId = 0;
  let notice = '';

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
      padding:13px;
      margin:5px 0;
      border:1px solid #665437;
      border-radius:12px;
      background:#202020;
      color:#e4c58c;
      font-size:15px;
    `;

    return b;
  }

  function card() {
    const node = el('div');

    node.style.cssText = `
      background:#191919;
      border:1px solid #51432d;
      border-radius:16px;
      padding:16px;
      margin:12px 0;
    `;

    return node;
  }

  function input(type, placeholder) {
    const node = el('input');

    node.type = type;
    node.placeholder = placeholder;

    node.style.cssText = `
      width:100%;
      box-sizing:border-box;
      padding:14px;
      margin:8px 0;
      border:1px solid #665437;
      border-radius:12px;
      background:#101010;
      color:#f5f0e6;
      font-size:16px;
    `;

    return node;
  }

  function choose(food) {
    if (!alive() || busy) return;

    requestId++;
    selected = food;
    notice = '';
    render();
  }

  async function onlineSearch() {
    if (!alive() || busy) return;

    const q = query.trim();

    if (q.length < 3) return;

    const id = ++requestId;

    notice = t[10];
    render();

    try {
      const results =
        await searchOnlineFoods(q, lang);

      if (!alive() || id !== requestId) return;

      onlineResults = results;
      onlineMode = true;
      notice = results.length ? '' : t[9];

    } catch (error) {
      if (!alive() || id !== requestId) return;

      notice = error.message;
    }

    if (alive() && id === requestId) {
      render();
    }
  }

  function scan() {
    if (!alive() || busy) return;

    requestId++;

    openBarcodeScanner({
      lang,
      valid: alive,

      onResult: async code => {
        if (!alive()) return;

        const id = ++requestId;

        notice = t[10];
        render();

        try {
          const food =
            await lookupBarcode(code, lang);

          if (!alive() || id !== requestId) {
            return;
          }

          if (food) {
            choose(food);
          } else {
            notice = t[9];
            render();
          }

        } catch (error) {
          if (!alive() || id !== requestId) {
            return;
          }

          notice = error.message;
          render();
        }
      }
    });
  }

  function renderFood(food) {
    const box = card();

    box.append(
      el('h3', food.name),
      el('small', food.brand || '')
    );

    const n = food.nutrients || {};

    const summary = [
      n.kcal == null
        ? '— kcal'
        : n.kcal + ' kcal',

      n.protein == null
        ? '— ' + t[14]
        : n.protein + ' g ' + t[14]
    ].join(' · ');

    box.append(
      el('p', summary),
      el(
        'small',
        food.estimated
          ? t[21]
          : food.source || ''
      ),
      button('+ ' + t[7], () => choose(food))
    );

    return box;
  }

  function renderDetail() {
    const food = selected;

    root.append(
      button('← ' + t[8], () => {
        selected = null;
        render();
      })
    );

    const box = card();

    const name = input('text', t[20]);
    name.value = food.name || '';

    const amount = input('number', t[6]);
    amount.min = '0.1';
    amount.step = 'any';
    amount.value = '100';

    const amountLabel = el('label', t[6]);

    box.append(
      name,
      amountLabel,
      amount,
      el('h3', t[22])
    );

    const fields = {};

    foodMetrics.forEach((key, index) => {
      const label = el('label', t[13 + index]);

      const field = input(
        'number',
        t[23]
      );

      field.min = '0';
      field.step = 'any';

      const value = food.nutrients?.[key];

      field.value =
        value == null ? '' : String(value);

      fields[key] = field;

      box.append(label, field);
    });

    let basisConfirmed = null;
    let basisSelect = null;

    if (food.source === 'Open Food Facts') {
      box.append(el('p', t[25]));

      basisSelect = el('select');

      const grams = el('option', '100 g');
      grams.value = 'g';

      const ml = el('option', '100 ml');
      ml.value = 'ml';

      basisSelect.append(grams, ml);

      basisConfirmed = input('checkbox', '');

      basisConfirmed.style.width = 'auto';

      const confirmation = el('label', t[25]);

      confirmation.append(basisConfirmed);

      basisSelect.onchange = () => {
        basisConfirmed.checked = false;

        amountLabel.textContent =
          basisSelect.value === 'ml'
            ? t[6].replace('(g)', '(ml)')
            : t[6];

        amount.placeholder =
          amountLabel.textContent;
      };

      box.append(basisSelect, confirmation);
    }

    const preview = card();

    function values() {
      const nutrients = {};

      for (const key of foodMetrics) {
        const raw = fields[key].value.trim();

        if (raw === '') {
          nutrients[key] = null;
          continue;
        }

        const n = Number(raw);

        if (!Number.isFinite(n) || n < 0) {
          throw Error('Invalid nutrition value');
        }

        nutrients[key] = n;
      }

      return calculateNutrition(
        { nutrients },
        Number(amount.value)
      );
    }

    function updatePreview() {
      preview.replaceChildren();

      try {
        const calculated = values();

        foodMetrics.forEach((key, index) => {
          const value = calculated[key];

          preview.append(
            el(
              'p',
              t[13 + index] + ': ' +
              (
                value == null
                  ? '—'
                  : value +
                    (key === 'kcal' ? ' kcal' : ' g')
              )
            )
          );
        });

      } catch {
        preview.textContent = '—';
      }
    }

    amount.oninput = updatePreview;

    Object.values(fields).forEach(field => {
      field.oninput = updatePreview;
    });

    const saveButton = button(
      t[7],
      async () => {
        if (!alive() || busy) return;

        try {
          if (!name.value.trim()) {
            name.focus();
            return;
          }

          if (
            basisConfirmed &&
            !basisConfirmed.checked
          ) {
            basisConfirmed.focus();
            return;
          }

          const calculated = values();

          if (
            Object.values(calculated)
              .every(value => value === null)
          ) {
            throw Error(t[23]);
          }

          busy = true;
          saveButton.disabled = true;

          await add({
            id: crypto.randomUUID(),
            date: new Date()
              .toLocaleDateString('sv-SE'),

            
            name: name.value.trim(),
            amount: Number(amount.value),
            amountUnit:
              basisSelect?.value ||
              (food.basis === '100ml'
                ? 'ml'
                : 'g'),

            foodSnapshot: snapshot(),

            values: calculated,
            source: food.source || 'manual',
            barcode: food.barcode || null

          });

          if (!alive()) return;

          selected = null;
          notice = '';
          render();

        } catch (error) {
          if (alive()) {
            alert(t[24] + ': ' + error.message);
          }

        } finally {
          busy = false;
          saveButton.disabled = false;
        }
      }
    );

    saveButton.style.background = '#c9a76a';
    saveButton.style.color = '#101010';
    saveButton.style.width = '100%';

    if (food.estimated) {
      box.append(el('p', t[21]));
    }

    if (food.sourceUrl) {
      try {
        const url = new URL(food.sourceUrl);

        if (url.protocol === 'https:') {
          const link = el('a', 'Open Food Facts');

          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.style.color = '#c9a76a';

          box.append(link);
        }
      } catch {}
    }

    
    if (food.basis === '100ml') {
      amountLabel.textContent =
        t[6].replace('(g)', '(ml)');

      amount.placeholder =
        amountLabel.textContent;
    }

    function snapshot(custom = false) {
      if (
        basisConfirmed &&
        !basisConfirmed.checked
      ) {
        throw Error(t[25]);
      }

      return createFoodSnapshot({
        food,
        name: name.value,
        fields,
        amountUnit:
          basisSelect?.value ||
          (food.basis === '100ml'
            ? 'ml'
            : 'g'),
        custom
      });
    }

    async function saveToLibrary(action) {
      if (!alive() || busy) return;

      try {
        const item = snapshot(
          action === 'saveCustom'
        );

        busy = true;

        await changeLibrary(action, item);

        if (alive()) {
          selected = item;
          render();
          alert(lt[7]);
        }

      } catch (error) {
        if (alive()) alert(error.message);

      } finally {
        busy = false;
      }
    }

    box.append(preview, saveButton);

    if (getLibrary && changeLibrary) {
      const favorite = getLibrary()
        .favorites.some(
          x => x.id === food.id
        );

      box.append(
        button(
          favorite
            ? '★ ' + lt[4]
            : '☆ ' + lt[3],

          () => saveToLibrary(
            'toggleFavorite'
          )
        ),

        button(
          lt[5],

          () => saveToLibrary(
            'saveCustom'
          )
        )
      );
    }


    root.append(box);

    updatePreview();
  }

  function render() {
    if (!alive()) return;

    root.replaceChildren();

    root.append(el('h2', t[0]));

    if (selected) {
      renderDetail();
      return;
    }

    const search = input('search', t[1]);

    search.value = query;

    const scanButton = button(
      '▣ ' + t[2],
      scan
    );

    scanButton.style.background = '#c9a76a';
    scanButton.style.color = '#101010';
    scanButton.style.width = '100%';

    root.append(
      search,
      scanButton,
      button(t[3], onlineSearch),

      button(t[5], () => {
        choose({
          name: '',
          source: 'manual',
          nutrients: {}
        });
      })
    );

    if (notice) {
      root.append(el('p', notice));
    }

    if (getLibrary && changeLibrary) {
      const libraryRoot = el('div');

      root.append(libraryRoot);

      foodLibraryUI({
        root: libraryRoot,
        lang,
        get: getLibrary,
        change: changeLibrary,
        choose,
        valid: alive
      });
    }

    const results = el('div');

    root.append(results);

    function renderResults() {
      results.replaceChildren();

      const foods = onlineMode
        ? onlineResults
        : searchStandardFoods(query, lang);

      results.append(
        el('h3', onlineMode ? t[3] : t[4])
      );

      if (!foods.length) {
        results.append(el('p', t[9]));
        return;
      }

      foods.forEach(food => {
        results.append(renderFood(food));
      });
    }

    search.oninput = () => {
      requestId++;
      query = search.value;
      onlineMode = false;
      notice = '';
      renderResults();
    };

    search.onkeydown = event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        onlineSearch();
      }
    };

    renderResults();

    root.append(el('h3', t[11]));

    const today = new Date()
      .toLocaleDateString('sv-SE');

    const entries = (get() || [])
      .filter(item => item.date === today);

    entries.forEach(item => {
      const box = card();

      box.append(
        el('h3', item.name),

        el(
          'p',
          item.values?.kcal == null
            ? '— kcal'
            : item.values.kcal + ' kcal'
        ),

        button(t[12], async () => {
          if (!alive() || busy) return;

          if (!confirm(t[12] + '?')) return;

          busy = true;

          try {
            await remove(item.id);

            if (alive()) render();

          } catch (error) {
            if (alive()) alert(error.message);

          } finally {
            busy = false;
          }
        })
      );

      root.append(box);
    });
  }

  render();

  return () => {
    requestId++;
    closeBarcodeScanner();
  };
}
