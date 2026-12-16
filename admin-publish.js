
const languages = {
  de: 'Deutsch',
  en: 'Englisch',
  ru: 'Russisch',
  es: 'Spanisch',
  fr: 'Französisch',
  pt: 'Portugiesisch'
};

function hasText(value) {
  return typeof value === 'string' &&
    value.trim().length > 0;
}

function validSource(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function canPublish(item, lang) {
  if (!item || !Object.hasOwn(languages, lang)) {
    return false;
  }

  const t = item.translations?.[lang];

  if (!t) return false;

  if (
    item.status === 'disabled' ||
    item.origin !== 'human' ||
    item.rights?.approved !== true ||
    item.rights?.commercialUse !== true ||
    item.theology?.approved !== true ||
    t.approved !== true ||
    t.rightsApproved !== true ||
    t.commercialUse !== true ||
    !hasText(t.reviewedBy) ||
    !hasText(t.title) ||
    !hasText(t.text) ||
    !validSource(t.source) ||
    !hasText(item.author) ||
    !hasText(item.originalWork) ||
    !hasText(item.category) ||
    !Array.isArray(item.bibleReferences) ||
    !item.bibleReferences.length ||
    !item.bibleReferences.every(hasText)
  ) {
    return false;
  }

  if (lang === item.originalLanguage) {
    return (
      t.origin === 'original' &&
      t.text === item.originalText &&
      hasText(item.license)
    );
  }

  return (
    t.origin === 'human' &&
    hasText(t.translator) &&
    hasText(t.license)
  );
}

function publicDocument(item, lang, api) {
  if (!canPublish(item, lang)) {
    throw Error(
      'Diese Sprachfassung ist nicht freigegeben.'
    );
  }

  const t = item.translations[lang];

  const isOriginal =
    lang === item.originalLanguage;

  const result = {
    id: item.id + '_' + lang,
    devotionalId: item.id,
    language: lang,
    title: t.title,
    text: t.text,
    author: item.author,
    originalWork: item.originalWork,
    category: item.category,
    bibleReferences: item.bibleReferences,
    source: t.source,
    license: isOriginal
      ? item.license
      : t.license,
    published: true,
    updatedAt: api.serverTimestamp()
  };

  if (!isOriginal) {
    result.translator = t.translator;
  }

  return result;
}

export async function publishLanguage({
  api,
  valid,
  item,
  lang,
  publish = true
}) {
  if (!valid()) {
    throw Error('Zugriff abgelaufen.');
  }

  if (!navigator.onLine) {
    throw Error(
      'Internetverbindung erforderlich.'
    );
  }

  if (!Object.hasOwn(languages, lang)) {
    throw Error('Ungültige Sprache.');
  }

  const uid = api.auth.currentUser?.uid;

  if (!uid) {
    throw Error('Anmeldung erforderlich.');
  }

  const ref = api.doc(
    api.db,
    'devotionals',
    item.id
  );

  await api.runTransaction(
    api.db,
    async tx => {
      if (
        !valid() ||
        api.auth.currentUser?.uid !== uid
      ) {
        throw Error('Zugriff abgelaufen.');
      }

      const snapshot = await tx.get(ref);

      if (!snapshot.exists()) {
        throw Error(
          'Andacht nicht mehr vorhanden.'
        );
      }

      const current = {
        ...snapshot.data(),
        id: snapshot.id
      };

      if (
        JSON.stringify(current.updatedAt) !==
        JSON.stringify(item.updatedAt)
      ) {
        throw Error(
          'Andacht wurde geändert. Bitte neu öffnen.'
        );
      }

      const entries = [];

      for (const language of
        Object.keys(languages)) {

        const publicRef = api.doc(
          api.db,
          'publicDevotionals',
          current.id + '_' + language
        );

        const publicSnapshot =
          await tx.get(publicRef);

        entries.push({
          language,
          ref: publicRef,
          exists: publicSnapshot.exists()
        });
      }

      if (
        publish &&
        !canPublish(current, lang)
      ) {
        throw Error(
          'Erforderliche Prüfungen fehlen.'
        );
      }

      const selected = new Set(
        entries
          .filter(entry =>
            entry.exists &&
            current.published === true &&
            current.status === 'approved' &&
            canPublish(
              current,
              entry.language
            )
          )
          .map(entry => entry.language)
      );

      if (publish) {
        selected.add(lang);
      } else {
        selected.delete(lang);
      }

      if (
        !valid() ||
        api.auth.currentUser?.uid !== uid
      ) {
        throw Error('Zugriff abgelaufen.');
      }

      for (const entry of entries) {
        if (selected.has(entry.language)) {
          tx.set(
            entry.ref,
            publicDocument(
              current,
              entry.language,
              api
            )
          );
        } else if (entry.exists) {
          tx.delete(entry.ref);
        }
      }

      tx.update(ref, {
        published: selected.size > 0,

        status: current.status === 'disabled'
          ? 'disabled'
          : selected.size > 0
            ? 'approved'
            : 'pending',

        updatedAt: api.serverTimestamp()
      });
    }
  );
}

export async function getPublishedLanguages({
  api,
  valid,
  item
}) {
  if (!valid()) {
    throw Error('Zugriff abgelaufen.');
  }

  const result = [];

  for (const lang of Object.keys(languages)) {
    const ref = api.doc(
      api.db,
      'publicDevotionals',
      item.id + '_' + lang
    );

    const snapshot =
      await api.getDocFromServer(ref);

    if (!valid()) {
      throw Error('Zugriff abgelaufen.');
    }

    if (
      snapshot.exists() &&
      snapshot.data().published === true &&
      item.status === 'approved' &&
      item.published === true &&
      canPublish(item, lang)
    ) {
      result.push(lang);
    }
  }

  return result;
}
