
const translations = {
  de: {
    title: 'Andachtsbibliothek',
    discover: 'Entdecken',
    favorites: 'Favoriten',
    back: 'Zurück',
    empty: 'Noch keine Favoriten',
    pending: 'Andachtstext folgt nach Prüfung.',
    topics: ['Glaube','Gebet','Dankbarkeit','Disziplin','Hoffnung','Versuchung'],
    titles: [
      'Gott von ganzem Herzen vertrauen',
      'Beten ohne Unterlass',
      'Dankbar in jeder Lebenslage',
      'Selbstbeherrschung',
      'Hoffnung in schwierigen Zeiten',
      'Versuchungen widerstehen'
    ],
    refs: [
      'Sprüche 3,5–6',
      '1. Thessalonicher 5,17',
      '1. Thessalonicher 5,18',
      'Galater 5,22–23',
      'Römer 15,13',
      'Jakobus 4,7'
    ]
  },
  en: {
    title: 'Devotional Library',
    discover: 'Discover',
    favorites: 'Favorites',
    back: 'Back',
    empty: 'No favorites yet',
    pending: 'Devotional text pending review.',
    topics: ['Faith','Prayer','Gratitude','Discipline','Hope','Temptation'],
    titles: [
      'Trust God with all your heart',
      'Pray without ceasing',
      'Give thanks in all circumstances',
      'Self-control',
      'Hope in difficult times',
      'Resisting temptation'
    ],
    refs: [
      'Proverbs 3:5–6',
      '1 Thessalonians 5:17',
      '1 Thessalonians 5:18',
      'Galatians 5:22–23',
      'Romans 15:13',
      'James 4:7'
    ]
  },
  ru: {
    title: 'Духовные размышления',
    discover: 'Обзор',
    favorites: 'Избранное',
    back: 'Назад',
    empty: 'Пока нет избранного',
    pending: 'Текст будет добавлен после проверки.',
    topics: ['Вера','Молитва','Благодарность','Дисциплина','Надежда','Искушение'],
    titles: [
      'Доверяй Богу всем сердцем',
      'Непрестанно молитесь',
      'Благодарность во всех обстоятельствах',
      'Воздержание',
      'Надежда в трудные времена',
      'Противостояние искушениям'
    ],
    refs: [
      'Притчи 3:5–6',
      '1 Фессалоникийцам 5:17',
      '1 Фессалоникийцам 5:18',
      'Галатам 5:22–23',
      'Римлянам 15:13',
      'Иакова 4:7'
    ]
  },
  es: {
    title: 'Biblioteca devocional',
    discover: 'Explorar',
    favorites: 'Favoritos',
    back: 'Volver',
    empty: 'Sin favoritos',
    pending: 'Texto pendiente de revisión.',
    topics: ['Fe','Oración','Gratitud','Disciplina','Esperanza','Tentación'],
    titles: [
      'Confía en Dios de todo corazón',
      'Ora sin cesar',
      'Da gracias en toda circunstancia',
      'Dominio propio',
      'Esperanza en tiempos difíciles',
      'Resistir la tentación'
    ],
    refs: [
      'Proverbios 3:5–6',
      '1 Tesalonicenses 5:17',
      '1 Tesalonicenses 5:18',
      'Gálatas 5:22–23',
      'Romanos 15:13',
      'Santiago 4:7'
    ]
  },
  fr: {
    title: 'Bibliothèque de méditations',
    discover: 'Découvrir',
    favorites: 'Favoris',
    back: 'Retour',
    empty: 'Aucun favori',
    pending: 'Texte en attente de validation.',
    topics: ['Foi','Prière','Gratitude','Discipline','Espérance','Tentation'],
    titles: [
      'Faire confiance à Dieu de tout son cœur',
      'Prier sans cesse',
      'Rendre grâce en toute circonstance',
      'Maîtrise de soi',
      'Espérance dans les moments difficiles',
      'Résister à la tentation'
    ],
    refs: [
      'Proverbes 3:5–6',
      '1 Thessaloniciens 5:17',
      '1 Thessaloniciens 5:18',
      'Galates 5:22–23',
      'Romains 15:13',
      'Jacques 4:7'
    ]
  },
  pt: {
    title: 'Biblioteca devocional',
    discover: 'Explorar',
    favorites: 'Favoritos',
    back: 'Voltar',
    empty: 'Nenhum favorito',
    pending: 'Texto aguardando revisão.',
    topics: ['Fé','Oração','Gratidão','Disciplina','Esperança','Tentação'],
    titles: [
      'Confie em Deus de todo o coração',
      'Ore sem cessar',
      'Dê graças em todas as circunstâncias',
      'Domínio próprio',
      'Esperança em tempos difíceis',
      'Resistir à tentação'
    ],
    refs: [
      'Provérbios 3:5–6',
      '1 Tessalonicenses 5:17',
      '1 Tessalonicenses 5:18',
      'Gálatas 5:22–23',
      'Romanos 15:13',
      'Tiago 4:7'
    ]
  }
};

export function devotionalLibrary({
  root,
  lang = 'de',
  get,
  save,
  close
}) {
  const t = translations[lang] || translations.de;
  let favoritesOnly = false;
  let selected = null;
  let busy = false;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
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
    b.onclick = action;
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
    return Array.isArray(values) ? values : [];
  }

  async function toggleFavorite(id) {
    if (busy || !root.isConnected) return;
    busy = true;

    try {
      const current = favorites();

      const next = current.includes(id)
        ? current.filter(x => x !== id)
        : [...current, id];

      await save(next);

      if (root.isConnected) render();

    } catch (error) {
      alert(error.message);
    } finally {
      busy = false;
    }
  }

  function render() {
    if (!root.isConnected) return;

    root.replaceChildren();

    root.appendChild(
      button('← ' + t.back, () => {
        if (selected !== null) {
          selected = null;
          render();
        } else {
          close();
        }
      })
    );

    const heading = element('h1', t.title);
    heading.style.color = '#c9a76a';
    root.appendChild(heading);

    if (selected !== null) {
      const id = selected;
      const item = card();

      const category = element('small', t.topics[id]);
      category.style.color = '#c9a76a';

      const title = element('h2', t.titles[id]);
      const reference = element('p', t.refs[id]);
      reference.style.color = '#e4c58c';

      item.append(
        category,
        title,
        reference,
        element('p', t.pending),
        button(
          favorites().includes(id)
            ? '♥ ' + t.favorites
            : '♡ ' + t.favorites,
          () => toggleFavorite(id)
        )
      );

      root.appendChild(item);
      return;
    }

    root.append(
      button(t.discover, () => {
        favoritesOnly = false;
        render();
      }),
      button('♡ ' + t.favorites, () => {
        favoritesOnly = true;
        render();
      })
    );

    const ids = t.titles
      .map((_, i) => i)
      .filter(id =>
        !favoritesOnly || favorites().includes(id)
      );

    if (!ids.length) {
      root.appendChild(element('p', t.empty));
    }

    for (const id of ids) {
      const item = card();

      const category = element(
        'small',
        t.topics[id].toUpperCase()
      );

      category.style.color = '#c9a76a';

      const title = element('h3', t.titles[id]);

      const reference = element('p', t.refs[id]);
      reference.style.color = '#e4c58c';

      item.append(
        category,
        title,
        reference,
        button(t.discover, () => {
          selected = id;
          render();
        }),
        button(
          favorites().includes(id) ? '♥' : '♡',
          () => toggleFavorite(id)
        )
      );

      root.appendChild(item);
    }
  }

  render();
}
