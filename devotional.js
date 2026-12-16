

import {
  loadApprovedDevotionals,
  loadPublishedDevotional
} from './devotional-content.js';

const categories = [
  'faith',
  'prayer',
  'gratitude',
  'love',
  'discipline',
  'hope',
  'temptation',
  'forgiveness',
  'discipleship',
  'suffering',
  'grace',
  'growth'
];

const labels = {
  de: [
    'Andachtsbibliothek',
    'Alle Andachten',
    'Favoriten',
    'Zurück',
    'Andachten suchen …',
    'Alle Autoren',
    'Keine passenden Andachten',
    'Quelle öffnen',
    'Autor',
    'Alle Themen',
    'Andachten werden geladen …',
    'Andachten konnten nicht geladen werden.',
    'Aktualisieren',
    'Andacht lesen',
    'Übersetzer',
    'Lizenz',
    'Andacht nicht mehr verfügbar.'
  ],
  en: [
    'Devotional Library',
    'All devotionals',
    'Favorites',
    'Back',
    'Search devotionals …',
    'All authors',
    'No matching devotionals',
    'Open source',
    'Author',
    'All topics',
    'Loading devotionals …',
    'Unable to load devotionals.',
    'Refresh',
    'Read devotional',
    'Translator',
    'License',
    'Devotional no longer available.'
  ],
  ru: [
    'Духовные размышления',
    'Все размышления',
    'Избранное',
    'Назад',
    'Поиск …',
    'Все авторы',
    'Нет подходящих текстов',
    'Открыть источник',
    'Автор',
    'Все темы',
    'Загрузка …',
    'Не удалось загрузить тексты.',
    'Обновить',
    'Читать',
    'Переводчик',
    'Лицензия',
    'Текст больше недоступен.'
  ],
  es: [
    'Biblioteca devocional',
    'Todos los devocionales',
    'Favoritos',
    'Volver',
    'Buscar …',
    'Todos los autores',
    'Sin resultados',
    'Abrir fuente',
    'Autor',
    'Todos los temas',
    'Cargando …',
    'No se pudieron cargar los textos.',
    'Actualizar',
    'Leer devocional',
    'Traductor',
    'Licencia',
    'Devocional no disponible.'
  ],
  fr: [
    'Bibliothèque de méditations',
    'Toutes les méditations',
    'Favoris',
    'Retour',
    'Rechercher …',
    'Tous les auteurs',
    'Aucun résultat',
    'Ouvrir la source',
    'Auteur',
    'Tous les thèmes',
    'Chargement …',
    'Impossible de charger les textes.',
    'Actualiser',
    'Lire la méditation',
    'Traducteur',
    'Licence',
    'Méditation indisponible.'
  ],
  pt: [
    'Biblioteca devocional',
    'Todos os devocionais',
    'Favoritos',
    'Voltar',
    'Pesquisar …',
    'Todos os autores',
    'Sem resultados',
    'Abrir fonte',
    'Autor',
    'Todos os temas',
    'Carregando …',
    'Não foi possível carregar os textos.',
    'Atualizar',
    'Ler devocional',
    'Tradutor',
    'Licença',
    'Devocional indisponível.'
  ]
};

const topicLabels = {
  de: [
    'Glaube',
    'Gebet',
    'Dankbarkeit',
    'Gottes Liebe',
    'Disziplin',
    'Hoffnung',
    'Versuchung',
    'Vergebung',
    'Nachfolge',
    'Leid und Sorgen',
    'Gnade',
    'Geistliches Wachstum'
  ],
  en: [
    'Faith',
    'Prayer',
    'Gratitude',
    'God’s Love',
    'Discipline',
    'Hope',
    'Temptation',
    'Forgiveness',
    'Discipleship',
    'Suffering',
    'Grace',
    'Spiritual Growth'
  ],
  ru: [
    'Вера',
    'Молитва',
    'Благодарность',
    'Божья любовь',
    'Дисциплина',
    'Надежда',
    'Искушение',
    'Прощение',
    'Следование за Христом',
    'Страдания',
    'Благодать',
    'Духовный рост'
  ],
  es: [
    'Fe',
    'Oración',
    'Gratitud',
    'Amor de Dios',
    'Disciplina',
    'Esperanza',
    'Tentación',
    'Perdón',
    'Discipulado',
    'Sufrimiento',
    'Gracia',
    'Crecimiento espiritual'
  ],
  fr: [
    'Foi',
    'Prière',
    'Gratitude',
    'Amour de Dieu',
    'Discipline',
    'Espérance',
    'Tentation',
    'Pardon',
    'Vie de disciple',
    'Souffrance',
    'Grâce',
    'Croissance spirituelle'
  ],
  pt: [
    'Fé',
    'Oração',
    'Gratidão',
    'Amor de Deus',
    'Disciplina',
    'Esperança',
    'Tentação',
    'Perdão',
    'Discipulado',
    'Sofrimento',
    'Graça',
    'Crescimento espiritual'
  ]
};

const sessions = new WeakMap();

export function devotionalLibrary({
  root,
  lang = 'de',
  api = null,
  valid = () => true,
  get,
  save,
  close
}) {
  if (!Object.hasOwn(labels, lang)) {
    lang = 'de';
  }

  const t = labels[lang];
  const topics = topicLabels[lang];

  const session = {};
  sessions.set(root, session);

  let active = true;
  let items = [];
  let selected = null;
  let category = '';
  let author = '';
  let query = '';
  let favoritesOnly = false;
  let busy = false;
  let loading = false;
  let message = '';
  let requestNumber = 0;

  const ready = () =>
    active &&
    valid() &&
    root.isConnected &&
    sessions.get(root) === session;

  function element(tag, text) {
    const node = document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function button(text, action) {
    const b = element('button', text);

    b.type = 'button';

    b.style.cssText = `
      padding:12px;
      margin:4px;
      border:1px solid #665437;
      border-radius:12px;
      background:#202020;
      color:#e4c58c;
    `;

    b.onclick = () => {
      if (ready()) action();
    };

    return b;
  }

  function card() {
    const node = element('div');

    node.style.cssText = `
      background:#191919;
      border:1px solid #51432d;
      border-radius:16px;
      padding:16px;
      margin:12px 0;
    `;

    return node;
  }

  function favorites() {
    const values = get();

    return Array.isArray(values)
      ? values.filter(
          id => typeof id === 'string'
        )
      : [];
  }

  function categoryName(id) {
    const index = categories.indexOf(id);
    return topics[index] || id || '';
  }

  function references(item) {
    return Array.isArray(item.bibleReferences)
      ? item.bibleReferences.join(' · ')
      : '';
  }

  async function toggleFavorite(id) {
    if (busy || !ready()) return;

    busy = true;

    try {
      const current = favorites();

      const next = current.includes(id)
        ? current.filter(x => x !== id)
        : [...current, id];

      await save(next);

      if (ready()) render();

    } catch (error) {
      if (ready()) {
        alert(error.message);
      }
    } finally {
      busy = false;
    }
  }

  async function reload() {
    if (!ready() || busy) return;

    const request = ++requestNumber;

    loading = true;
    message = '';
    items = [];
    selected = null;

    render();

    try {
      const result =
        await loadApprovedDevotionals({
          api,
          lang,
          valid: () =>
            ready() &&
            request === requestNumber
        });

      if (
        !ready() ||
        request !== requestNumber
      ) return;

      items = result;

      if (
        author &&
        !items.some(x => x.author === author)
      ) {
        author = '';
      }

    } catch (error) {
      if (
        ready() &&
        request === requestNumber
      ) {
        message = t[11];
        console.error(error);
      }

    } finally {
      if (
        ready() &&
        request === requestNumber
      ) {
        loading = false;
        render();
      }
    }
  }

  async function openDevotional(id) {
    if (!ready() || busy || loading) {
      return;
    }

    const request = ++requestNumber;

    loading = true;
    message = '';
    selected = null;

    render();

    try {
      const item =
        await loadPublishedDevotional({
          api,
          id,
          lang,
          valid: () =>
            ready() &&
            request === requestNumber
        });

      if (
        !ready() ||
        request !== requestNumber
      ) return;

      if (!item) {
        items = items.filter(x => x.id !== id);
        message = t[16];
      } else {
        items = items.map(
          x => x.id === id ? item : x
        );

        selected = item.id;
      }

    } catch (error) {
      if (
        ready() &&
        request === requestNumber
      ) {
        message = t[11];
        console.error(error);
      }

    } finally {
      if (
        ready() &&
        request === requestNumber
      ) {
        loading = false;
        render();
      }
    }
  }

  function render() {
    if (!ready()) return;

    root.replaceChildren();

    root.appendChild(
      button('← ' + t[3], () => {
        if (selected !== null) {
          selected = null;
          reload();
        } else {
          active = false;
          requestNumber++;
          close();
        }
      })
    );

    const heading = element('h1', t[0]);
    heading.style.color = '#c9a76a';

    root.appendChild(heading);

    if (loading) {
      root.appendChild(
        element('p', t[10])
      );

      return;
    }

    if (message) {
      const warning = element('p', message);
      warning.style.color = '#c9a76a';

      root.appendChild(warning);
    }

    if (selected !== null) {
      const item = items.find(
        x => x.id === selected
      );

      if (!item) {
        selected = null;
        render();
        return;
      }

      const detail = card();

      const title = element(
        'h2', item.title
      );

      const reference = element(
        'p', references(item)
      );

      reference.style.color = '#e4c58c';

      const text = element(
        'p', item.text
      );

      text.style.cssText = `
        white-space:pre-wrap;
        line-height:1.8;
      `;

      detail.append(
        element(
          'small',
          categoryName(item.category)
        ),
        title,
        reference,
        element(
          'p', t[8] + ': ' + item.author
        ),
        text,
        element('p', item.originalWork)
      );

      if (item.translator) {
        detail.append(
          element(
            'p',
            t[14] + ': ' + item.translator
          )
        );
      }

      detail.append(
        element(
          'small',
          t[15] + ': ' + item.license
        )
      );

      try {
        const url = new URL(item.source);

        if (url.protocol === 'https:') {
          const link = element('a', t[7]);

          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.style.color = '#c9a76a';

          detail.appendChild(element('p'))
            .appendChild(link);
        }
      } catch {}

      detail.appendChild(
        button(
          favorites().includes(item.id)
            ? '♥ ' + t[2]
            : '♡ ' + t[2],
          () => toggleFavorite(item.id)
        )
      );

      root.appendChild(detail);
      return;
    }

    root.append(
      button(t[1], () => {
        favoritesOnly = false;
        category = '';
        author = '';
        query = '';
        render();
      }),

      button('♡ ' + t[2], () => {
        favoritesOnly = true;
        category = '';
        author = '';
        query = '';
        render();
      }),

      button('↻ ' + t[12], reload)
    );

    const search = element('input');

    search.type = 'search';
    search.placeholder = t[4];
    search.value = query;

    search.style.cssText = `
      width:100%;
      box-sizing:border-box;
      padding:14px;
      margin:12px 0;
      background:#101010;
      color:#f5f0e6;
      border:1px solid #665437;
      border-radius:12px;
      font-size:16px;
    `;

    root.appendChild(search);

    const topicGrid = element('div');

    topicGrid.style.cssText = `
      display:grid;
      grid-template-columns:
        repeat(2,minmax(0,1fr));
      gap:6px;
      margin:12px 0;
    `;

    categories.forEach((id, index) => {
      const b = button(topics[index], () => {
        category = category === id ? '' : id;
        render();
      });

      if (category === id) {
        b.style.background = '#665437';
      }

      topicGrid.appendChild(b);
    });

    root.appendChild(topicGrid);

    const authors = element('select');

    const allAuthors = element(
      'option', t[5]
    );

    allAuthors.value = '';
    authors.appendChild(allAuthors);

    [...new Set(items.map(x => x.author))]
      .sort((a, b) =>
        a.localeCompare(b, lang)
      )
      .forEach(name => {
        const option = element(
          'option', name
        );

        option.value = name;
        authors.appendChild(option);
      });

    authors.value = author;

    authors.onchange = () => {
      author = authors.value;
      renderList();
    };

    root.appendChild(authors);

    const list = element('div');
    root.appendChild(list);

    function renderList() {
      if (!ready()) return;

      list.replaceChildren();

      const filtered = items.filter(item => {
        if (
          favoritesOnly &&
          !favorites().includes(item.id)
        ) return false;

        if (
          category &&
          item.category !== category
        ) return false;

        if (
          author &&
          item.author !== author
        ) return false;

        const searchable = [
          item.title,
          item.author,
          item.text,
          references(item),
          categoryName(item.category)
        ].join(' ').toLocaleLowerCase(lang);

        return searchable.includes(
          query.toLocaleLowerCase(lang)
        );
      });

      if (!filtered.length) {
        list.appendChild(
          element('p', t[6])
        );

        return;
      }

      filtered.forEach(item => {
        const entry = card();

        const topic = element(
          'small',
          categoryName(item.category)
        );

        topic.style.color = '#c9a76a';

        entry.append(
          topic,
          element('h3', item.title),
          element('p', item.author),
          element('small', references(item)),

          button(
            t[13] + ' →',
            () => openDevotional(item.id)
          ),

          button(
            favorites().includes(item.id)
              ? '♥'
              : '♡',
            () => toggleFavorite(item.id)
          )
        );

        list.appendChild(entry);
      });
    }

    search.oninput = () => {
      query = search.value;
      renderList();
    };

    renderList();
  }

  reload();
}
