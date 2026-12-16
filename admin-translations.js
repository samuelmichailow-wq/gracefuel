

import {
  adminLanguageReview
} from './admin-language-review.js';

import {
  canPublish,
  publishLanguage,
  getPublishedLanguages
} from './admin-publish.js';

export const translationLanguages = {
  de: 'Deutsch',
  en: 'Englisch',
  ru: 'Russisch',
  es: 'Spanisch',
  fr: 'Französisch',
  pt: 'Portugiesisch'
};

const flags = {
  de: '🇩🇪',
  en: '🇬🇧',
  ru: '🇷🇺',
  es: '🇪🇸',
  fr: '🇫🇷',
  pt: '🇵🇹'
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

export async function adminTranslations({
  root, api, valid, item, close
}) {
  if (!valid()) return;

  root.replaceChildren();

  let active = true;
  let busy = false;

  const ready = () =>
    valid() && active && root.isConnected;

  const heading = element(
    'h2',
    'Übersetzungen und Veröffentlichung'
  );

  const title = element(
    'h3', item.title || item.id
  );

  title.style.color = '#c9a76a';

  const author = element(
    'p', item.author || '—'
  );

  const back = button('← Andachtsverwaltung');

  back.onclick = () => {
    if (!ready() || busy) return;

    active = false;
    close();
  };

  const feedback = element(
    'p', 'Veröffentlichungen werden geladen…'
  );

  root.append(
    back, heading, title, author, feedback
  );

  let publishedLanguages;

  try {
    publishedLanguages =
      await getPublishedLanguages({
        api, valid: ready, item
      });

    if (!ready()) return;

    feedback.textContent = '';

  } catch (error) {
    if (ready()) {
      feedback.textContent =
        'Veröffentlichungen konnten nicht geladen werden: ' +
        error.message;
    }

    return;
  }

  const available = Object.keys(
    translationLanguages
  ).filter(
    lang =>
      item.translations?.[lang]?.text?.trim()
  ).length;

  const approved = Object.keys(
    translationLanguages
  ).filter(lang => {
    const t = item.translations?.[lang];

    return t?.approved === true &&
           t?.rightsApproved === true &&
           t?.commercialUse === true;
  }).length;

  const summary = element('div');
  summary.className = 'faith-card';

  summary.append(
    element(
      'p',
      'Sprachfassungen: ' + available + ' / 6'
    ),
    element(
      'p',
      'Geprüft: ' + approved + ' / 6'
    ),
    element(
      'p',
      'Veröffentlicht: ' +
      publishedLanguages.length + ' / 6'
    )
  );

  const list = element('div');

  root.append(summary, list);

  const canReview =
    item.rights?.approved === true &&
    item.rights?.commercialUse === true &&
    item.theology?.approved === true &&
    item.status !== 'disabled' &&
    item.published !== true;

  async function changePublication(
    lang, shouldPublish, status
  ) {
    if (!ready() || busy) return;

    const question = shouldPublish
      ? translationLanguages[lang] +
        ' zur Veröffentlichung freigeben?'
      : translationLanguages[lang] +
        ' zurückziehen?';

    if (!confirm(question)) return;

    busy = true;

    const controls = [
      ...root.querySelectorAll('button')
    ];

    const previous = controls.map(
      control => control.disabled
    );

    controls.forEach(
      control => control.disabled = true
    );

    status.textContent =
      'Änderung wird gespeichert…';

    try {
      await publishLanguage({
        api,
        valid: ready,
        item,
        lang,
        publish: shouldPublish
      });

      if (ready()) {
        active = false;
        close();
      }

    } catch (error) {
      if (ready()) {
        status.textContent = error.message;
      }
    } finally {
      busy = false;

      controls.forEach(
        (control, index) => {
          control.disabled = previous[index];
        }
      );
    }
  }

  for (const [lang, name] of
    Object.entries(translationLanguages)) {

    const card = element('div');
    card.className = 'faith-card';

    const translation =
      item.translations?.[lang];

    const exists =
      !!translation?.text?.trim();

    const isOriginal =
      lang === item.originalLanguage;

    const isApproved =
      exists &&
      translation.approved === true &&
      translation.rightsApproved === true &&
      translation.commercialUse === true;

    const isPublished =
      publishedLanguages.includes(lang);

    const languageTitle = element(
      'h3', flags[lang] + ' ' + name
    );

    const status = element(
      'p',
      isOriginal
        ? 'Originalsprache'
        : exists
          ? 'Übersetzung vorhanden'
          : 'Übersetzung fehlt'
    );

    const approval = element(
      'p',
      isApproved
        ? '✓ Sprachprüfung abgeschlossen'
        : '○ Sprachprüfung ausstehend'
    );

    approval.style.color = '#c9a76a';

    const publication = element(
      'p',
      isPublished
        ? '✓ Veröffentlicht'
        : canPublish(item, lang)
          ? 'Bereit zur Veröffentlichung'
          : 'Nicht veröffentlicht'
    );

    publication.style.color = isPublished
      ? '#8fbd94'
      : '#c9a76a';

    card.append(
      languageTitle,
      status,
      approval,
      publication
    );

    if (exists) {
      card.append(
        element(
          'p', translation.title || ''
        )
      );
    }

    if (!isOriginal) {
      const edit = button(
        exists
          ? 'Übersetzung bearbeiten'
          : '+ Übersetzung hinzufügen'
      );

      edit.onclick = () => {
        if (!ready() || busy) return;

        active = false;
        openEditor(lang, name);
      };

      card.append(edit);
    }

    if (exists) {
      const review = button(
        isApproved
          ? 'Sprachprüfung erneut öffnen'
          : 'Sprachfassung überprüfen'
      );

      review.style.color = '#c9a76a';
      review.disabled = !canReview;

      review.onclick = () => {
        if (
          !ready() ||
          busy ||
          !canReview
        ) return;

        active = false;

        adminLanguageReview({
          root, api, valid, item, lang,
          close
        });
      };

      card.append(review);

      if (!canReview) {
        const warning = element(
          'p',
          item.status === 'disabled'
            ? 'Andacht ist deaktiviert.'
            : item.published === true
              ? 'Vor einer erneuten Prüfung alle Veröffentlichungen zurückziehen.'
              : 'Zuerst Quellenprüfung und theologische Prüfung abschließen.'
        );

        warning.style.color = '#c9a76a';

        card.append(warning);
      }
    }

    const publish = button(
      isPublished
        ? 'Veröffentlichung zurückziehen'
        : 'Veröffentlichen'
    );

    publish.className = 'primary-action';

    publish.disabled =
      !isPublished &&
      !canPublish(item, lang);

    if (isPublished) {
      publish.style.color = '#e47777';
    }

    const result = element('p');

    publish.onclick = () => {
      if (publish.disabled) return;

      changePublication(
        lang,
        !isPublished,
        result
      );
    };

    card.append(publish, result);
    list.append(card);
  }

  function openEditor(lang, name) {
    if (!valid()) return;

    root.replaceChildren();

    const current =
      item.translations?.[lang] || {};

    const heading = element(
      'h2',
      flags[lang] + ' Übersetzung: ' + name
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
        key === 'text'
          ? 'textarea'
          : 'input'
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
      'Beim Speichern werden alle Veröffentlichungen dieser Andacht zurückgezogen. Die bearbeitete Sprache muss erneut geprüft werden.'
    );

    warning.style.color = '#c9a76a';

    const save = button(
      'Übersetzung speichern'
    );

    save.type = 'submit';
    save.className = 'primary-action';

    const cancel = button('Abbrechen');
    const status = element('p');

    const editorReady = () =>
      valid() && form.isConnected;

    cancel.onclick = () => {
      if (editorReady() && !busy) {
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

        if (!editorReady() || busy) return;

        if (!navigator.onLine) {
          status.textContent =
            'Internetverbindung erforderlich.';
          return;
        }

        if (!confirm(
          'Übersetzung speichern und bisherige Veröffentlichungen zurückziehen?'
        )) return;

        busy = true;
        save.disabled = true;
        cancel.disabled = true;

        status.textContent =
          'Übersetzung wird gespeichert…';

        try {
          const uid = api.auth.currentUser?.uid;

          if (!uid) {
            throw Error(
              'Anmeldung erforderlich.'
            );
          }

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
              if (
                !editorReady() ||
                api.auth.currentUser?.uid !== uid
              ) {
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
                commercialUse: false,

                reviewedBy: null,
                reviewedAt: null
              };

              if (
                !editorReady() ||
                api.auth.currentUser?.uid !== uid
              ) {
                throw Error(
                  'Zugriff abgelaufen.'
                );
              }

              for (const language of
                Object.keys(translationLanguages)) {

                tx.delete(
                  api.doc(
                    api.db,
                    'publicDevotionals',
                    item.id + '_' + language
                  )
                );
              }

              tx.update(ref, {
                translations,
                published: false,

                status:
                  latest.status === 'disabled'
                    ? 'disabled'
                    : 'pending',

                updatedAt: api.serverTimestamp()
              });
            }
          );

          if (editorReady()) close();

        } catch (error) {
          if (editorReady()) {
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

