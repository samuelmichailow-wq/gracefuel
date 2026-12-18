
import {
  foodLibraryUI,
  createFoodSnapshot,
  foodQualityInfo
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

// GraceFuel Version 90.3

const labels = {
  de: [
    'Ernährung',
    'Lebensmittel suchen',
    'Barcode scannen',
    'Online suchen',
    'Beliebte Lebensmittel',
    'Eigene Eingabe',
    'Menge',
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
    'Nährwerte pro',
    'Nicht angegeben',
    'Speichern fehlgeschlagen',
    'Nährwertbasis bestätigen',
    'Ungültige Eingabe',
    'Online-Suche fehlgeschlagen'
  ],
  en: [
    'Nutrition',
    'Search foods',
    'Scan barcode',
    'Search online',
    'Popular foods',
    'Manual entry',
    'Amount',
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
    'Nutrition per',
    'Not specified',
    'Unable to save',
    'Confirm nutrition basis',
    'Invalid input',
    'Online search failed'
  ],
  ru: [
    'Питание',
    'Поиск продуктов',
    'Сканировать штрихкод',
    'Поиск онлайн',
    'Популярные продукты',
    'Ручной ввод',
    'Количество',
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
    'Пищевая ценность на',
    'Не указано',
    'Ошибка сохранения',
    'Подтвердите единицы измерения',
    'Неверный ввод',
    'Ошибка поиска'
  ],
  es: [
    'Nutrición',
    'Buscar alimentos',
    'Escanear código',
    'Buscar en línea',
    'Alimentos populares',
    'Entrada manual',
    'Cantidad',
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
    'Valores por',
    'No indicado',
    'Error al guardar',
    'Confirmar unidades',
    'Entrada no válida',
    'Error de búsqueda'
  ],
  fr: [
    'Nutrition',
    'Rechercher des aliments',
    'Scanner le code-barres',
    'Rechercher en ligne',
    'Aliments populaires',
    'Saisie manuelle',
    'Quantité',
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
    'Valeurs pour',
    'Non renseigné',
    'Échec de l’enregistrement',
    'Confirmer les unités',
    'Saisie incorrecte',
    'Échec de la recherche'
  ],
  pt: [
    'Nutrição',
    'Pesquisar alimentos',
    'Escanear código',
    'Pesquisar online',
    'Alimentos populares',
    'Entrada manual',
    'Quantidade',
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
    'Valores por',
    'Não informado',
    'Erro ao salvar',
    'Confirmar unidades',
    'Entrada inválida',
    'Erro na pesquisa'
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
  let searching = false;
  let requestId = 0;
  let notice = '';
  let stopped = false;

  let savedAmount = '100';

  const alive = () =>
    !stopped &&
    root.isConnected &&
    valid();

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

    b.onclick = () => {
      if (alive() && !busy) {
        action();
      }
    };

    b.style.cssText = `
      padding:13px;
      margin:5px 0;
      border:1px solid #665437;
      border-radius:12px;
      background:#202020;
      color:#e4c58c;
      font-size:15px;
      max-width:100%;
      box-sizing:border-box;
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
      min-width:0;
      max-width:100%;
      box-sizing:border-box;
      overflow-wrap:anywhere;
    `;

    return node;
  }

  function input(type, placeholder) {
    const node = el('input');

    node.type = type;
    node.placeholder = placeholder;

    node.style.cssText = `
      width:100%;
      min-width:0;
      max-width:100%;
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
    searching = false;

    closeBarcodeScanner();

    selected = food;
    savedAmount = '100';
    notice = '';

    render();
  }

  async function onlineSearch() {
    if (!alive() || busy || searching) {
      return;
    }

    const q = query.trim();

    if (q.length < 2) {
      notice = ({de:'Bitte mindestens zwei Zeichen eingeben.',en:'Enter at least two characters.',ru:'Введите минимум два символа.',es:'Introduce al menos dos caracteres.',fr:'Saisissez au moins deux caractères.',pt:'Introduza pelo menos dois caracteres.'})[lang] || 'Enter at least two characters.';
      render();
      return;
    }

    const id = ++requestId;

    searching = true;
    notice = t[10];

    render();

    try {
      const results =
        await searchOnlineFoods(q, lang);

      if (!alive() || id !== requestId) {
        return;
      }

      onlineResults = results;
      onlineMode = true;

      notice = results.length
        ? ''
        : t[9];

    } catch (error) {
      if (!alive() || id !== requestId) {
        return;
      }

      notice = t[26] + (error?.message ? ` (${error.message})` : '');

    } finally {
      if (alive() && id === requestId) {
        searching = false;
        render();
      }
    }
  }

  function scan() {
    if (!alive() || busy || searching) {
      return;
    }

    requestId++;

    openBarcodeScanner({
      lang,
      valid: alive,

      onResult: async code => {
        if (!alive()) return;

        const id = ++requestId;

        searching = true;
        notice = t[10];

        render();

        try {
          const food =
            await lookupBarcode(code, lang);

          if (!alive() || id !== requestId) {
            return;
          }

          searching = false;

          if (food) {
            choose(food);
          } else {
            notice = t[9];
            render();
          }

        } catch {
          if (!alive() || id !== requestId) {
            return;
          }

          searching = false;
          notice = t[26];

          render();
        }
      }
    });
  }

  function renderFood(food) {
    const box = card();

    const n = food.nutrients || {};

    const basis =
      food.basis === '100ml'
        ? '100 ml'
        : food.basis === '100g'
          ? '100 g'
          : '100 g / ml';

    box.append(
      el('h3', food.name),
      el('small', food.brand || ''),

      el(
        'p',
        (n.kcal ?? '—') + ' kcal · ' +
        (n.protein ?? '—') + ' g ' +
        t[14] + ' / ' + basis
      ),

      foodQualityInfo(food, lang),

      button(
        '+ ' + t[7],
        () => choose(food)
      )
    );

    return box;
  }

  function renderDetail() {
    const food = selected;

    root.append(
      button('← ' + t[8], () => {
        selected = null;
        savedAmount = '100';
        render();
      })
    );

    const box = card();

    const name = input('text', t[20]);

    name.value = food.name || '';
    name.maxLength = 200;

    const amount = input('number', t[6]);

    amount.min = '0.1';
    amount.step = 'any';
    amount.value = savedAmount;

    const amountLabel = el('label', t[6]);

    const basisSelect = el('select');

    basisSelect.style.cssText = `
      width:100%;
      min-width:0;
      padding:12px;
      margin:8px 0;
      background:#101010;
      color:#f5f0e6;
      border:1px solid #665437;
      border-radius:12px;
      font-size:16px;
      box-sizing:border-box;
    `;

    const grams = el('option', '100 g');
    grams.value = 'g';

    const ml = el('option', '100 ml');
    ml.value = 'ml';

    basisSelect.append(grams, ml);

    basisSelect.value =
      food.basis === '100ml'
        ? 'ml'
        : 'g';

    const unknownBasis =
      food.basis === '100g-or-100ml' &&
      (
        food.source === 'Open Food Facts' ||
        food.originalSource === 'Open Food Facts'
      );

    const fixedBasis =
      food.source === 'standard' ||
      (
        food.source === 'Open Food Facts' &&
        !unknownBasis
      );

    basisSelect.disabled = fixedBasis;

    const heading = el('h3');

    let basisConfirmed = null;

    box.append(
      name,
      basisSelect
    );

    if (unknownBasis) {
      basisConfirmed = input('checkbox', '');

      basisConfirmed.style.width = 'auto';

      const confirmation = el('label');

      confirmation.append(
        basisConfirmed,
        document.createTextNode(
          ' ' + t[24]
        )
      );

      box.append(confirmation);
    }

    box.append(
      amountLabel,
      amount,
      heading
    );

    const fields = {};

    foodMetrics.forEach((key, index) => {
      const label = el(
        'label',
        t[13 + index]
      );

      const field = input(
        'number',
        t[22]
      );

      field.min = '0';
      field.step = 'any';

      const value = food.nutrients?.[key];

      field.value =
        value == null
          ? ''
          : String(value);

      fields[key] = field;

      box.append(label, field);
    });

    const qualityRoot = el('div');
    const preview = card();

    function updateBasis() {
      const unit = basisSelect.value;

      amountLabel.textContent =
        t[6] + ' (' + unit + ')';

      amount.placeholder =
        amountLabel.textContent;

      heading.textContent =
        t[21] + ' 100 ' + unit;
    }

    function readNutrients() {
      const nutrients = {};

      for (const key of foodMetrics) {
        const field = fields[key];

        if (field.validity.badInput) {
          throw Error(t[25]);
        }

        const raw = field.value.trim();

        if (raw === '') {
          nutrients[key] = null;
          continue;
        }

        const n = Number(raw);

        if (
          !Number.isFinite(n) ||
          n < 0
        ) {
          throw Error(t[25]);
        }

        nutrients[key] = n;
      }

      return nutrients;
    }

    function values() {
      const quantity = Number(amount.value);

      if (
        amount.validity.badInput ||
        !Number.isFinite(quantity) ||
        quantity < 0.1
      ) {
        throw Error(t[25]);
      }

      return calculateNutrition(
        {
          nutrients: readNutrients()
        },
        quantity
      );
    }

    function snapshot(custom = false) {
      if (
        basisConfirmed &&
        !basisConfirmed.checked
      ) {
        throw Error(t[24]);
      }

      return createFoodSnapshot({
        food,
        name: name.value,
        fields,
        amountUnit: basisSelect.value,
        custom
      });
    }

    function updatePreview() {
      preview.replaceChildren();

      qualityRoot.replaceChildren();

      try {
        const nutrients = readNutrients();

        const changed =
          name.value.trim() !== food.name ||
          foodMetrics.some(
            key =>
              (food.nutrients?.[key] ?? null) !==
              nutrients[key]
          ) ||
          (
            ['100g', '100ml'].includes(food.basis) &&
            food.basis !==
              (basisSelect.value === 'ml'
                ? '100ml'
                : '100g')
          );

        const originalSource =
          food.originalSource ||
          food.source ||
          'manual';

        const modified =
          food.modified === true ||
          food.quality === 'modified' ||
          (
            changed &&
            originalSource !== 'manual'
          );

        qualityRoot.append(
          foodQualityInfo({
            ...food,
            nutrients,
            modified,
            originalSource,
            quality: modified
              ? 'modified'
              : food.quality
          }, lang)
        );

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
                    (key === 'kcal'
                      ? ' kcal'
                      : ' g')
              )
            )
          );
        });

      } catch {
        preview.textContent = '—';
      }
    }

    basisSelect.onchange = () => {
      if (basisConfirmed) {
        basisConfirmed.checked = false;
      }

      updateBasis();
      updatePreview();
    };

    name.oninput = updatePreview;

    amount.oninput = () => {
      savedAmount = amount.value;
      updatePreview();
    };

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

          const calculated = values();
          const item = snapshot();

          if (
            Object.values(calculated)
              .every(value => value === null)
          ) {
            throw Error(t[22]);
          }

          busy = true;
          saveButton.disabled = true;

          await add({
            id: crypto.randomUUID(),

            date: new Date()
              .toLocaleDateString('sv-SE'),

            name: item.name,

            amount: Number(amount.value),

            amountUnit: basisSelect.value,

            foodSnapshot: item,

            values: calculated,

            source: item.source,

            originalSource:
              item.originalSource,

            sourceUrl:
              item.sourceUrl || '',

            quality: item.quality,

            estimated:
              item.estimated === true,

            modified:
              item.modified === true,

            barcode:
              item.barcode || null
          });

          if (!alive()) return;

          selected = null;
          savedAmount = '100';
          notice = '';

          render();

        } catch (error) {
          if (alive()) {
            alert(
              t[23] + ': ' +
              error.message
            );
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

    async function saveToLibrary(action) {
      if (!alive() || busy) return;

      try {
        const item = snapshot(
          action === 'saveCustom'
        );

        savedAmount = amount.value;

        busy = true;

        await changeLibrary(action, item);

        if (alive()) {
          selected = item;
          render();
          alert(lt[7]);
        }

      } catch (error) {
        if (alive()) {
          alert(error.message);
        }

      } finally {
        busy = false;
      }
    }

    box.append(
      qualityRoot,
      preview,
      saveButton
    );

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

    updateBasis();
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

    scanButton.disabled = searching;

    const onlineButton = button(
      t[3],
      () => { query = search.value; onlineSearch(); }
    );

    onlineButton.disabled = searching;

    root.append(
      search,
      scanButton,
      onlineButton,

      button(t[5], () => {
        choose({
          name: '',
          source: 'manual',
          basis: '100g',
          nutrients: {}
        });
      })
    );

    const status = el('p', notice);
    status.setAttribute('role', 'status');
    status.style.color = '#e4c58c';
    status.style.minHeight = '1.2em';

    root.append(status);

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
        el(
          'h3',
          onlineMode ? t[3] : t[4]
        )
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

      searching = false;
      query = search.value;
      onlineMode = false;
      notice = '';

      status.textContent = '';

      scanButton.disabled = false;
      onlineButton.disabled = false;

      renderResults();
    };

    search.onkeydown = event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        query = search.value;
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
        )
      );

      if (item.foodSnapshot) {
        box.append(
          foodQualityInfo(
            item.foodSnapshot,
            lang
          )
        );
      }

      box.append(
        button(t[12], async () => {
          if (!alive() || busy) return;

          if (!confirm(t[12] + '?')) {
            return;
          }

          busy = true;

          try {
            await remove(item.id);

            if (alive()) render();

          } catch (error) {
            if (alive()) {
              alert(error.message);
            }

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
    stopped = true;
    requestId++;
    closeBarcodeScanner();
  };
}
