
import {
  reviewCriteria,
  buildReview
} from './admin-review.js';

export function adminLanguageReview({
  root,
  api,
  valid,
  item,
  lang,
  close
}) {
  if (!valid()) return;

  root.replaceChildren();

  function element(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  const languages = {
    de: 'Deutsch',
    en: 'Englisch',
    ru: 'Russisch',
    es: 'Spanisch',
    fr: 'Französisch',
    pt: 'Portugiesisch'
  };

  const translation = item.translations?.[lang];

  const back = element('button', 'Zurück');
  back.type = 'button';

  let busy = false;

  back.onclick = () => {
    if (valid() && !busy) close();
  };

  root.append(
    back,
    element(
      'h2',
      'Sprachprüfung: ' + (languages[lang] || lang)
    )
  );

  if (!translation?.text?.trim()) {
    root.append(
      element('p', 'Keine Sprachfassung vorhanden.')
    );
    return;
  }

  if (
    item.rights?.approved !== true ||
    item.rights?.commercialUse !== true ||
    item.theology?.approved !== true ||
    item.status === 'disabled'
  ) {
    root.append(
      element(
        'p',
        'Zuerst muss die Quellenprüfung und theologische Prüfung abgeschlossen sein. Die Andacht darf nicht deaktiviert sein.'
      )
    );
    return;
  }

  const original = element('div');
  original.className = 'faith-card';

  const originalText = element(
    'p', item.originalText || ''
  );

  originalText.style.whiteSpace = 'pre-wrap';

  original.append(
    element('h3', 'Originaltext'),
    originalText
  );

  const preview = element('div');
  preview.className = 'faith-card';

  const translatedText = element(
    'p', translation.text
  );

  translatedText.style.whiteSpace = 'pre-wrap';

  preview.append(
    element('h3', translation.title || ''),
    element(
      'p',
      'Übersetzer: ' +
      (translation.translator || 'Originalautor')
    ),
    element(
      'p',
      'Lizenz: ' +
      (
        translation.license ||
        (lang === item.originalLanguage
          ? item.license
          : '') ||
        'Nicht angegeben'
      )
    ),
    translatedText
  );

  try {
    const source = new URL(translation.source);

    if (source.protocol === 'https:') {
      const link = element(
        'a', 'Quelle öffnen'
      );

      link.href = source.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      preview.append(link);
    }
  } catch {}

  const form = element('form');

  const checks = {};

  for (const [key, description] of
    reviewCriteria.language) {

    const label = element('label');

    const input = element('input');
    input.type = 'checkbox';
    input.required = true;

    checks[key] = input;

    label.append(
      input,
      document.createTextNode(
        ' ' + description
      )
    );

    form.append(label);
  }

  const extraChecks = [
    [
      'commercialUse',
      'Kommerzielle Nutzung ausdrücklich erlaubt'
    ],
    [
      'redistribution',
      'Weiterverbreitung in der App erlaubt'
    ]
  ];

  for (const [key, description] of extraChecks) {
    const label = element('label');

    const input = element('input');
    input.type = 'checkbox';
    input.required = true;

    checks[key] = input;

    label.append(
      input,
      document.createTextNode(
        ' ' + description
      )
    );

    form.append(label);
  }

  const reviewerLabel = element(
    'label', 'Name des Prüfers'
  );

  const reviewer = element('input');
  reviewer.required = true;
  reviewer.maxLength = 150;

  reviewerLabel.append(reviewer);

  const noteLabel = element(
    'label', 'Anmerkungen'
  );

  const note = element('textarea');
  note.rows = 5;
  note.maxLength = 5000;

  noteLabel.append(note);

  const warning = element(
    'p',
    'Nur tatsächlich geprüfte Angaben bestätigen. Die Sprachfreigabe veröffentlicht die Andacht noch nicht.'
  );

  warning.style.color = '#c9a76a';

  const save = element(
    'button', 'Sprachfassung freigeben'
  );

  save.type = 'submit';
  save.className = 'primary-action';

  const status = element('p');

  form.append(
    reviewerLabel,
    noteLabel,
    warning,
    save,
    status
  );

  root.append(original, preview, form);

  const ready = () =>
    valid() && form.isConnected;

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
        'Sprachprüfung wird gespeichert…';

      try {
        const uid = api.auth.currentUser?.uid;

        if (!uid) {
          throw Error(
            'Anmeldung erforderlich.'
          );
        }

        const answers = Object.fromEntries(
          Object.entries(checks).map(
            ([key, input]) => [
              key, input.checked
            ]
          )
        );

        if (!Object.values(answers).every(
          value => value === true
        )) {
          throw Error(
            'Alle Prüfkriterien müssen erfüllt sein.'
          );
        }

        const review = buildReview({
          group: 'language',
          answers,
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

            if (
              current.rights?.approved !== true ||
              current.rights?.commercialUse !== true ||
              current.theology?.approved !== true ||
              current.origin !== 'human' ||
              current.status === 'disabled'
            ) {
              throw Error(
                'Erforderliche Freigaben fehlen.'
              );
            }

            if (!Object.hasOwn(languages, lang)) {
              throw Error('Ungültige Sprache.');
            }

            const selected =
              current.translations?.[lang];

            if (
              !selected?.text?.trim() ||
              !selected?.title?.trim()
            ) {
              throw Error(
                'Sprachfassung unvollständig.'
              );
            }

            const source = new URL(
              selected.source
            );

            if (source.protocol !== 'https:') {
              throw Error(
                'Gültige Originalquelle erforderlich.'
              );
            }

            const isOriginal =
              lang === current.originalLanguage;

            if (isOriginal) {
              if (
                selected.origin !== 'original' ||
                selected.text !== current.originalText ||
                !current.license?.trim()
              ) {
                throw Error(
                  'Originaltext oder Lizenz ungültig.'
                );
              }
            } else {
              if (
                selected.origin !== 'human' ||
                !selected.translator?.trim() ||
                !selected.license?.trim()
              ) {
                throw Error(
                  'Übersetzer oder Lizenz fehlt.'
                );
              }
            }

            const translations = {
              ...current.translations,

              [lang]: {
                ...selected,
                approved: true,
                rightsApproved: true,
                commercialUse: true,

                reviewedBy: review.reviewedBy,
                recordedBy: uid,
                reviewedAt: review.reviewedAt,

                reviewCriteria: answers,
                reviewNote: review.note
              }
            };

            if (
              !ready() ||
              api.auth.currentUser?.uid !== uid
            ) {
              throw Error(
                'Zugriff abgelaufen.'
              );
            }

            tx.update(ref, {
              translations,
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
