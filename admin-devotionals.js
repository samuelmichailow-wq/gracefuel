
import { adminTranslations } from './admin-translations.js';
import { adminReviewPanel } from './admin-review-panel.js';
import { adminEditor } from './admin-editor.js';

const categories = {
  faith: 'Glaube',
  prayer: 'Gebet',
  gratitude: 'Dankbarkeit',
  love: 'Gottes Liebe',
  discipline: 'Disziplin',
  hope: 'Hoffnung',
  temptation: 'Versuchung',
  forgiveness: 'Vergebung',
  discipleship: 'Nachfolge',
  suffering: 'Leid und Sorgen',
  grace: 'Gnade',
  growth: 'Geistliches Wachstum'
};

const languages = [
  'de', 'en', 'ru', 'es', 'fr', 'pt'
];

const statusLabels = {
  draft: 'Entwurf',
  test: 'Testversion',
  pending: 'Zur Prüfung',
  approved: 'Freigegeben',
  disabled: 'Deaktiviert'
};

function element(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function button(text) {
  const node = element('button', text);
  node.type = 'button';
  return node;
}

export async function adminDevotionals({
  root,
  api,
  valid
}) {
  if (!valid()) return;

  root.replaceChildren();

  let active = true;
  let busy = false;

  const ready = () =>
    valid() && active && root.isConnected;

  const refresh = () => {
    if (!valid()) return;

    active = false;

    adminDevotionals({
      root, api, valid
    });
  };

  const title = element(
    'h2', 'Andachtsverwaltung'
  );

  const add = button('+ Andacht hinzufügen');
  add.className = 'primary-action';

  add.onclick = () => {
    if (!ready() || busy) return;

    active = false;

    adminEditor({
      root,
      api,
      valid,
      close: refresh
    });
  };

  const status = element(
    'p', 'Andachten werden geladen…'
  );

  const list = element('div');

  root.append(title, add, status, list);

  try {
    const snapshot = await api.getDocsFromServer(
      api.collection(api.db, 'devotionals')
    );

    if (!ready()) return;

    const items = snapshot.docs.map(d => ({
      ...d.data(),
      id: d.id
    }));

    const published = items.filter(
      x => x.published === true &&
           x.status === 'approved'
    );

    const pending = items.filter(
      x => ['draft', 'test', 'pending']
        .includes(x.status)
    );

    const disabled = items.filter(
      x => x.status === 'disabled'
    );

    status.textContent =
      items.length + ' Andachten insgesamt';

    const summary = element('div');
    summary.className = 'faith-card';

    const statistics = [
      ['Alle Andachten', items.length],
      ['Veröffentlicht', published.length],
      ['Zur Prüfung', pending.length],
      ['Deaktiviert', disabled.length]
    ];

    for (const [label, count] of statistics) {
      summary.append(
        element('p', label + ': ' + count)
      );
    }

    list.append(summary);

    for (const item of items) {
      const card = element('div');
      card.className = 'faith-card';

      const heading = element(
        'h3',
        item.translations?.de?.title ||
        item.translations?.en?.title ||
        item.title ||
        item.id
      );

      const author = element(
        'p', item.author || '—'
      );

      const state = element(
        'p',
        'Status: ' +
        (statusLabels[item.status] || 'Unbekannt')
      );

      state.style.color = '#c9a76a';

      const publication = element(
        'p',
        item.published === true &&
        item.status === 'approved'
          ? 'Veröffentlicht'
          : 'Nicht veröffentlicht'
      );

      const rightsStatus = element(
        'p',
        item.rights?.approved === true &&
        item.rights?.commercialUse === true
          ? '✓ Quellenprüfung abgeschlossen'
          : '○ Quellenprüfung ausstehend'
      );

      const theologyStatus = element(
        'p',
        item.theology?.approved === true
          ? '✓ Theologische Prüfung abgeschlossen'
          : '○ Theologische Prüfung ausstehend'
      );

      const languageStatus = element(
        'p',
        '○ Sprachprüfung separat erforderlich'
      );

      const count = languages.filter(
        lang =>
          item.translations?.[lang]?.text?.trim()
      ).length;

      const translationCount = element(
        'p',
        'Sprachfassungen: ' + count + ' / 6'
      );

      translationCount.style.color = '#c9a76a';

      const review = button(
        'Andacht überprüfen'
      );

      review.style.color = '#c9a76a';

      review.disabled =
        item.status === 'disabled';

      review.onclick = () => {
        if (!ready() || busy) return;

        if (item.status === 'disabled') return;

        active = false;

        adminReviewPanel({
          root,
          api,
          valid,
          item,
          close: refresh
        });
      };

      const translations = button(
        'Übersetzungen verwalten'
      );

      translations.style.color = '#c9a76a';

      translations.onclick = () => {
        if (!ready() || busy) return;

        active = false;

        adminTranslations({
          root,
          api,
          valid,
          item,
          close: refresh
        });
      };

      const edit = button(
        'Andacht bearbeiten'
      );

      edit.style.color = '#c9a76a';

      const disable = button(
        'Andacht deaktivieren'
      );

      disable.disabled =
        item.status === 'disabled';

      const remove = button(
        'Andacht löschen'
      );

      remove.style.color = '#e47777';

      const feedback = element('p');

      edit.onclick = () => {
        if (!ready() || busy) return;

        active = false;

        editDevotional({
          root,
          api,
          valid,
          item,
          close: refresh
        });
      };

      async function change(action) {
        if (
          !ready() ||
          busy ||
          !card.isConnected
        ) return;

        if (!navigator.onLine) {
          feedback.textContent =
            'Internetverbindung erforderlich.';
          return;
        }

        const question = action === 'delete'
          ? 'Diese Andacht endgültig löschen?'
          : 'Diese Andacht deaktivieren?';

        if (!confirm(question)) return;

        busy = true;

        review.disabled = true;
        translations.disabled = true;
        edit.disabled = true;
        disable.disabled = true;
        remove.disabled = true;
        add.disabled = true;

        feedback.textContent =
          'Änderung wird gespeichert…';

        try {
          const ref = api.doc(
            api.db, 'devotionals', item.id
          );

          await api.runTransaction(
            api.db,
            async tx => {
              if (!ready()) {
                throw Error(
                  'Zugriff abgelaufen.'
                );
              }

              const snap = await tx.get(ref);

              if (!snap.exists()) {
                throw Error(
                  'Andacht nicht mehr vorhanden.'
                );
              }

              if (!ready()) {
                throw Error(
                  'Zugriff abgelaufen.'
                );
              }

              if (
                JSON.stringify(
                  snap.data().updatedAt
                ) !==
                JSON.stringify(item.updatedAt)
              ) {
                throw Error(
                  'Andacht wurde geändert. Bitte neu öffnen.'
                );
              }

              if (action === 'delete') {
                tx.delete(ref);
              } else {
                tx.update(ref, {
                  status: 'disabled',
                  published: false,
                  updatedAt: api.serverTimestamp()
                });
              }
            }
          );

          if (ready()) refresh();

        } catch (error) {
          if (ready()) {
            feedback.textContent = error.message;
          }
        } finally {
          busy = false;

          review.disabled =
            item.status === 'disabled';

          translations.disabled = false;
          edit.disabled = false;

          disable.disabled =
            item.status === 'disabled';

          remove.disabled = false;
          add.disabled = false;
        }
      }

      disable.onclick = () =>
        change('disable');

      remove.onclick = () =>
        change('delete');

      card.append(
        heading,
        author,
        state,
        publication,
        rightsStatus,
        theologyStatus,
        languageStatus,
        translationCount,
        review,
        translations,
        edit,
        disable,
        remove,
        feedback
      );

      list.append(card);
    }

  } catch (error) {
    if (ready()) {
      status.textContent =
        'Andachten konnten nicht geladen werden.';

      console.error(error);
    }
  }
}

function editDevotional({
  root,
  api,
  valid,
  item,
  close
}) {
  if (!valid()) return;

  root.replaceChildren();

  const heading = element(
    'h2', 'Andacht bearbeiten'
  );

  const form = element('form');

  const fields = [
    ['title', 'Titel'],
    ['author', 'Autor'],
    ['originalWork', 'Originalwerk'],
    ['source', 'Originalquelle'],
    ['license', 'Lizenz'],
    ['bibleReferences', 'Bibelstellen'],
    ['category', 'Thema'],
    ['originalText', 'Originaltext']
  ];

  for (const [key, label] of fields) {
    const wrapper = element('label', label);

    let input;

    if (key === 'category') {
      input = element('select');

      for (const [value, name] of
        Object.entries(categories)) {

        const option = element(
          'option', name
        );

        option.value = value;
        input.append(option);
      }

    } else {
      input = element(
        key === 'originalText'
          ? 'textarea'
          : 'input'
      );

      input.maxLength =
        key === 'originalText' ? 50000 : 500;

      if (key === 'originalText') {
        input.rows = 15;
      }

      if (key === 'source') {
        input.type = 'url';
      }
    }

    input.name = key;
    input.required = true;

    input.value = key === 'bibleReferences'
      ? (item[key] || []).join('; ')
      : (item[key] || '');

    wrapper.append(input);
    form.append(wrapper);
  }

  const warning = element(
    'p',
    'Änderungen setzen alle bisherigen Freigaben zurück.'
  );

  warning.style.color = '#c9a76a';

  const confirmation = element('label');

  const checkbox = element('input');
  checkbox.type = 'checkbox';
  checkbox.required = true;

  confirmation.append(
    checkbox,
    document.createTextNode(
      ' Der Originaltext stammt weiterhin von einem menschlichen Autor.'
    )
  );

  const save = button('Änderungen speichern');
  save.type = 'submit';
  save.className = 'primary-action';

  const back = button('Abbrechen');
  const status = element('p');

  let saving = false;

  const ready = () =>
    valid() && form.isConnected;

  back.onclick = () => {
    if (ready() && !saving) close();
  };

  form.append(
    warning,
    confirmation,
    save,
    back,
    status
  );

  root.append(heading, form);

  form.addEventListener(
    'submit',
    async event => {
      event.preventDefault();
      event.stopPropagation();

      if (!ready() || saving) return;

      if (!navigator.onLine) {
        status.textContent =
          'Internetverbindung erforderlich.';
        return;
      }

      saving = true;
      save.disabled = true;
      back.disabled = true;

      status.textContent =
        'Wird gespeichert…';

      try {
        const data = new FormData(form);

        const value = key =>
          String(data.get(key) || '').trim();

        if (
          !checkbox.checked ||
          fields.some(([key]) => !value(key))
        ) {
          throw Error(
            'Bitte alle Angaben ausfüllen.'
          );
        }

        const source = new URL(value('source'));

        if (source.protocol !== 'https:') {
          throw Error(
            'HTTPS-Quelle erforderlich.'
          );
        }

        const references =
          value('bibleReferences')
            .split(';')
            .map(x => x.trim())
            .filter(Boolean);

        if (!references.length) {
          throw Error(
            'Bibelstelle erforderlich.'
          );
        }

        if (!Object.hasOwn(
          categories, value('category')
        )) {
          throw Error('Ungültiges Thema.');
        }

        const originalText = String(
          data.get('originalText') || ''
        );

        const ref = api.doc(
          api.db, 'devotionals', item.id
        );

        await api.runTransaction(
          api.db,
          async tx => {
            if (!ready()) {
              throw Error(
                'Zugriff abgelaufen.'
              );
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

            if (!languages.includes(
              current.originalLanguage
            )) {
              throw Error(
                'Ungültige Originalsprache.'
              );
            }

            const translations = {};

            for (const [lang, translation] of
              Object.entries(
                current.translations || {}
              )) {

              translations[lang] = {
                ...translation,
                approved: false,
                rightsApproved: false,
                commercialUse: false,
                reviewedBy: null,
                reviewedAt: null
              };
            }

            translations[
              current.originalLanguage
            ] = {
              title: value('title'),
              text: originalText,
              source: source.href,
              license: value('license'),
              origin: 'original',
              approved: false,
              rightsApproved: false,
              commercialUse: false
            };

            if (!ready()) {
              throw Error(
                'Zugriff abgelaufen.'
              );
            }

            tx.update(ref, {
              title: value('title'),
              author: value('author'),
              originalWork: value('originalWork'),
              source: source.href,
              license: value('license'),
              bibleReferences: references,
              category: value('category'),
              originalText,

              status: current.status === 'disabled'
                ? 'disabled'
                : 'draft',

              published: false,

              rights: {
                approved: false,
                commercialUse: false
              },

              theology: {
                approved: false
              },

              translations,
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
        saving = false;
        save.disabled = false;
        back.disabled = false;
      }
    }
  );
}
