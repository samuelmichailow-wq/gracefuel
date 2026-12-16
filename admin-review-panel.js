
import {
  reviewCriteria,
  buildReview
} from './admin-review.js';

export function adminReviewPanel({
  root,
  api,
  valid,
  item,
  close
}) {
  if (!valid()) return;

  root.replaceChildren();

  function element(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  const heading = element(
    'h2', 'Andacht überprüfen'
  );

  const title = element(
    'h3', item.title || item.id
  );

  title.style.color = '#c9a76a';

  const author = element(
    'p', item.author || '—'
  );

  const preview = element('div');
  preview.className = 'faith-card';

  const original = element(
    'p', item.originalText || ''
  );

  original.style.whiteSpace = 'pre-wrap';

  preview.append(
    element('h3', 'Originaltext'),
    original
  );

  try {
    const source = new URL(item.source);

    if (source.protocol === 'https:') {
      const link = element(
        'a', 'Originalquelle öffnen'
      );

      link.href = source.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      preview.append(link);
    }
  } catch {}

  const form = element('form');

  const groups = [
    ['rights', 'Quellen- und Lizenzprüfung'],
    ['theology', 'Theologische Prüfung']
  ];

  const inputs = {};

  for (const [group, label] of groups) {
    const card = element('div');
    card.className = 'faith-card';

    card.append(element('h3', label));

    inputs[group] = {};

    for (const [key, description] of
      reviewCriteria[group]) {

      const wrapper = element('label');

      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.required = true;

      inputs[group][key] = checkbox;

      wrapper.append(
        checkbox,
        document.createTextNode(
          ' ' + description
        )
      );

      card.append(wrapper);
    }

    form.append(card);
  }

  const reviewerLabel = element(
    'label', 'Name des Prüfers'
  );

  const reviewer = element('input');
  reviewer.required = true;
  reviewer.maxLength = 150;

  reviewerLabel.append(reviewer);

  const noteLabel = element(
    'label', 'Anmerkungen zur Prüfung'
  );

  const note = element('textarea');
  note.rows = 5;
  note.maxLength = 5000;

  noteLabel.append(note);

  const warning = element(
    'p',
    'Nur tatsächlich überprüfte Kriterien bestätigen. Die Andacht bleibt unveröffentlicht.'
  );

  warning.style.color = '#c9a76a';

  const save = element(
    'button', 'Prüfung speichern'
  );

  save.type = 'submit';
  save.className = 'primary-action';

  const back = element('button', 'Abbrechen');
  back.type = 'button';

  const status = element('p');

  let busy = false;

  const ready = () =>
    valid() && form.isConnected;

  back.onclick = () => {
    if (ready() && !busy) close();
  };

  form.append(
    reviewerLabel,
    noteLabel,
    warning,
    save,
    back,
    status
  );

  root.append(
    heading,
    title,
    author,
    preview,
    form
  );

  form.addEventListener(
    'submit',
    async event => {
      event.preventDefault();
      event.stopPropagation();

      if (!ready() || busy) return;

      if (!navigator.onLine) {
        status.textContent =
          'Internetverbindung erforderlich.';
        return;
      }

      busy = true;
      save.disabled = true;
      back.disabled = true;

      status.textContent =
        'Prüfung wird gespeichert…';

      try {
        const uid = api.auth.currentUser?.uid;

        if (!uid) {
          throw Error('Anmeldung erforderlich.');
        }

        const answers = {};

        for (const [group] of groups) {
          answers[group] = Object.fromEntries(
            Object.entries(inputs[group]).map(
              ([key, input]) => [
                key, input.checked
              ]
            )
          );
        }

        const rights = buildReview({
          group: 'rights',
          answers: answers.rights,
          reviewer: reviewer.value,
          uid,
          note: note.value
        });

        const theology = buildReview({
          group: 'theology',
          answers: answers.theology,
          reviewer: reviewer.value,
          uid,
          note: note.value
        });

        const ref = api.doc(
          api.db, 'devotionals', item.id
        );

        await api.runTransaction(
          api.db,
          async tx => {
            if (
              !ready() ||
              api.auth.currentUser?.uid !== uid
            ) {
              throw Error('Zugriff abgelaufen.');
            }

            const snap = await tx.get(ref);

            if (!snap.exists()) {
              throw Error(
                'Andacht nicht mehr vorhanden.'
              );
            }

            const current = snap.data();

            if (
              JSON.stringify(current.updatedAt)
              !== JSON.stringify(item.updatedAt)
            ) {
              throw Error(
                'Andacht wurde zwischenzeitlich geändert.'
              );
            }

            if (
              current.origin !== 'human' ||
              !current.originalText?.trim()
            ) {
              throw Error(
                'Gültiger menschlicher Originaltext erforderlich.'
              );
            }

            if (
              !ready() ||
              api.auth.currentUser?.uid !== uid
            ) {
              throw Error('Zugriff abgelaufen.');
            }

            tx.update(ref, {
              rights: {
                ...rights,
                commercialUse: true,
                reviewedAt: api.serverTimestamp()
              },

              theology: {
                ...theology,
                reviewedAt: api.serverTimestamp()
              },

              status: 'pending',
              published: false,
              updatedAt: api.serverTimestamp()
            });
          }
        );

        if (ready()) close();

      } catch (error) {
        if (ready()) {
          status.textContent = error.message;
        }
      } finally {
        busy = false;
        save.disabled = false;
        back.disabled = false;
      }
    }
  );
}
