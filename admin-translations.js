
export const translationLanguages = {
  de: 'Deutsch',
  en: 'Englisch',
  ru: 'Russisch',
  es: 'Spanisch',
  fr: 'Französisch',
  pt: 'Portugiesisch'
};

export function adminTranslations({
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
    'h2', 'Übersetzungen verwalten'
  );

  const title = element(
    'h3', item.title || item.id
  );

  const back = element(
    'button', 'Zurück'
  );

  back.type = 'button';

  let busy = false;

  back.onclick = () => {
    if (valid() && !busy) close();
  };

  const list = element('div');

  root.append(back, heading, title, list);

  for (const [lang, name] of
    Object.entries(translationLanguages)) {

    const card = element('div');
    card.className = 'faith-card';

    const translation =
      item.translations?.[lang];

    const isOriginal =
      lang === item.originalLanguage;

    const languageTitle = element('h3', name);

    const status = element(
      'p',
      isOriginal
        ? 'Originalsprache'
        : translation
          ? 'Übersetzung vorhanden'
          : 'Übersetzung fehlt'
    );

    const approval = element(
      'p',
      translation?.approved === true &&
      translation?.rightsApproved === true &&
      translation?.commercialUse === true
        ? '✓ Freigegeben'
        : '○ Prüfung ausstehend'
    );

    approval.style.color = '#c9a76a';

    card.append(
      languageTitle,
      status,
      approval
    );

    if (!isOriginal) {
      const edit = element(
        'button',
        translation
          ? 'Übersetzung bearbeiten'
          : '+ Übersetzung hinzufügen'
      );

      edit.type = 'button';

      edit.onclick = () => {
        if (!valid() || busy) return;

        openEditor(lang, name);
      };

      card.append(edit);
    }

    list.append(card);
  }

  function openEditor(lang, name) {
    if (!valid()) return;

    root.replaceChildren();

    const current =
      item.translations?.[lang] || {};

    const heading = element(
      'h2', 'Übersetzung: ' + name
    );

    const form = element('form');

    const fields = [
      ['title', 'Übersetzter Titel'],
      ['translator', 'Name des Übersetzers'],
      ['source', 'Quelle der Übersetzung'],
      ['license', 'Lizenz'],
      ['text', 'Vollständiger Text']
    ];

    for (const [key, label] of fields) {
      const wrapper = element('label', label);

      const input = element(
        key === 'text' ? 'textarea' : 'input'
      );

      input.name = key;
      input.required = true;
      input.value = current[key] || '';

      input.maxLength =
        key === 'text' ? 50000 : 500;

      if (key === 'source') {
        input.type = 'url';
      }

      if (key === 'text') {
        input.rows = 15;
      }

      wrapper.append(input);
      form.append(wrapper);
    }

    const confirmation = element('label');

    const checkbox = element('input');
    checkbox.type = 'checkbox';
    checkbox.required = true;

    confirmation.append(
      checkbox,
      document.createTextNode(
        ' Diese Übersetzung wurde von einem Menschen erstellt.'
      )
    );

    const warning = element(
      'p',
      'Die Übersetzung bleibt bis zur Prüfung unveröffentlicht.'
    );

    warning.style.color = '#c9a76a';

    const save = element(
      'button', 'Übersetzung speichern'
    );

    save.type = 'submit';
    save.className = 'primary-action';

    const cancel = element(
      'button', 'Abbrechen'
    );

    cancel.type = 'button';

    const status = element('p');

    const ready = () =>
      valid() && form.isConnected;

    cancel.onclick = () => {
      if (ready() && !busy) {
        adminTranslations({
          root, api, valid, item, close
        });
      }
    };

    form.append(
      confirmation,
      warning,
      save,
      cancel,
      status
    );

    root.append(heading, form);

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
        cancel.disabled = true;

        status.textContent =
          'Übersetzung wird gespeichert…';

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

          const ref = api.doc(
            api.db, 'devotionals', item.id
          );

          await api.runTransaction(
            api.db,
            async tx => {
              if (!ready()) {
                throw Error('Zugriff abgelaufen.');
              }

              const snap = await tx.get(ref);

              if (!snap.exists()) {
                throw Error(
                  'Andacht nicht mehr vorhanden.'
                );
              }

              const latest = snap.data();

              if (
                JSON.stringify(latest.updatedAt)
                !== JSON.stringify(item.updatedAt)
              ) {
                throw Error(
                  'Andacht wurde zwischenzeitlich geändert.'
                );
              }

              if (
                !Object.hasOwn(
                  translationLanguages, lang
                ) ||
                lang === latest.originalLanguage
              ) {
                throw Error(
                  'Ungültige Übersetzungssprache.'
                );
              }

              const translations = {
                ...(latest.translations || {})
              };

              translations[lang] = {
                title: value('title'),
                translator: value('translator'),
                source: source.href,
                license: value('license'),
                text: String(
                  data.get('text') || ''
                ),

                origin: 'human',
                approved: false,
                rightsApproved: false,
                commercialUse: false
              };

              if (!ready()) {
                throw Error('Zugriff abgelaufen.');
              }

              tx.update(ref, {
                translations,
                published: false,
                status: latest.status === 'disabled'
                  ? 'disabled'
                  : 'pending',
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
          cancel.disabled = false;
        }
      }
    );
  }
}
