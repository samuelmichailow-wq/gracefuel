

import { adminEditor } from './admin-editor.js';

export async function adminDevotionals({
  root,
  api,
  valid
}) {
  if (!valid()) return;

  root.replaceChildren();

  const title = document.createElement('h2');
  title.textContent = 'Andachtsverwaltung';

  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'primary-action';
  add.textContent = '+ Andacht hinzufügen';

  let active = true;

  add.onclick = () => {
    if (!valid()) return;

    active = false;

    adminEditor({
      root,
      api,
      valid,
      close: () => {
        if (valid()) {
          adminDevotionals({
            root,
            api,
            valid
          });
        }
      }
    });
  };

  const status = document.createElement('p');
  status.textContent = 'Andachten werden geladen…';

  const list = document.createElement('div');

  root.append(title, add, status, list);

  try {
    const reference = api.collection(
      api.db,
      'devotionals'
    );

    const snapshot =
      await api.getDocsFromServer(reference);

    if (
      !valid() ||
      !root.isConnected ||
      !active
    ) return;

    const items = snapshot.docs.map(d => ({
      ...d.data(),
      id: d.id
    }));

    const published = items.filter(
      x => x.published === true
        && x.status === 'approved'
    );

    const pending = items.filter(
      x => x.status === 'draft'
        || x.status === 'test'
        || x.status === 'pending'
    );

    const disabled = items.filter(
      x => x.status === 'disabled'
    );

    status.textContent =
      items.length + ' Andachten insgesamt';

    const summary = document.createElement('div');
    summary.className = 'faith-card';

    const statistics = [
      ['Alle Andachten', items.length],
      ['Veröffentlicht', published.length],
      ['Zur Prüfung', pending.length],
      ['Deaktiviert', disabled.length]
    ];

    for (const [label, count] of statistics) {
      const row = document.createElement('p');
      row.textContent = label + ': ' + count;
      summary.append(row);
    }

    list.append(summary);

    const statusLabels = {
      draft: 'Entwurf',
      test: 'Testversion',
      pending: 'Zur Prüfung',
      approved: 'Freigegeben',
      disabled: 'Deaktiviert'
    };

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
        'Status: ' +
        (statusLabels[item.status] || 'Unbekannt');

      state.style.color = '#c9a76a';

      const publication = document.createElement('p');

      publication.textContent =
        item.published === true &&
        item.status === 'approved'
          ? 'Veröffentlicht'
          : 'Nicht veröffentlicht';

      card.append(
        heading,
        author,
        state,
        publication
      );

      list.append(card);
    }

  } catch (error) {
    if (
      valid() &&
      root.isConnected &&
      active
    ) {
      status.textContent =
        'Andachten konnten nicht geladen werden.';

      console.error(error);
    }
  }
}
