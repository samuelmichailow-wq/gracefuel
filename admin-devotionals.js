
export async function adminDevotionals({
  root,
  api,
  valid
}) {
  if (!valid()) return;

  root.replaceChildren();

  const title = document.createElement('h2');
  title.textContent = 'Andachtsverwaltung';

  const status = document.createElement('p');
  status.textContent = 'Andachten werden geladen…';

  const list = document.createElement('div');

  root.append(title, status, list);

  try {
    const reference = api.collection(
      api.db,
      'devotionals'
    );

    const snapshot =
      await api.getDocsFromServer(reference);

    if (!valid() || !root.isConnected) return;

    const items = snapshot.docs.map(d => ({
      ...d.data(),
      id: d.id
    }));

    const published = items.filter(
      x => x.published === true
    );

    const pending = items.filter(
      x => x.status === 'pending'
    );

    status.textContent =
      items.length + ' Andachten insgesamt';

    const summary = document.createElement('div');
    summary.className = 'faith-card';

    const statistics = [
      ['Alle Andachten', items.length],
      ['Veröffentlicht', published.length],
      ['Zur Prüfung', pending.length],
      ['Nicht veröffentlicht',
        items.length - published.length]
    ];

    for (const [label, count] of statistics) {
      const row = document.createElement('p');
      row.textContent = label + ': ' + count;
      summary.append(row);
    }

    list.append(summary);

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'faith-card';

      const heading = document.createElement('h3');

      heading.textContent =
        item.translations?.de?.title ||
        item.translations?.en?.title ||
        item.title ||
        item.id;

      const author = document.createElement('p');
      author.textContent = item.author || '—';

      const state = document.createElement('p');

      state.textContent =
        item.published === true
          ? 'Veröffentlicht'
          : 'Nicht veröffentlicht';

      card.append(heading, author, state);
      list.append(card);
    }

  } catch (error) {
    if (valid() && root.isConnected) {
      status.textContent =
        'Andachten konnten nicht geladen werden.';
      console.error(error);
    }
  }
}
