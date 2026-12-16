

import {
  translationPolicy
} from './devotional-policy.js';

export const devotionalPolicy = {
  ...translationPolicy,
  aiGeneratedDevotionals: false,
  originalSourceRequired: true,
  copyrightReviewRequired: true,
  theologicalReviewRequired: true,
  translationReviewRequired: true,
  humanApprovalRequired: true
};

export const devotionalContent = [];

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

export function isApprovedDevotional(
  item,
  lang = 'de'
) {
  if (!item || typeof item !== 'object') {
    return false;
  }

  if (
    !translationPolicy.supportedLanguages
      .includes(lang)
  ) {
    return false;
  }

  return (
    item.published === true &&
    item.language === lang &&

    hasText(item.id) &&
    hasText(item.devotionalId) &&

    item.id ===
      item.devotionalId + '_' + lang &&

    hasText(item.title) &&
    hasText(item.text) &&
    hasText(item.author) &&
    hasText(item.originalWork) &&
    hasText(item.license) &&

    categories.includes(item.category) &&
    validSource(item.source) &&

    Array.isArray(item.bibleReferences) &&
    item.bibleReferences.length > 0 &&
    item.bibleReferences.every(hasText)
  );
}

function formatDevotional(item) {
  return {
    id: item.devotionalId,
    publicId: item.id,
    language: item.language,
    author: item.author,
    originalWork: item.originalWork,
    source: item.source,
    license: item.license,
    translator: item.translator || null,
    bibleReferences: item.bibleReferences,
    category: item.category,
    title: item.title,
    text: item.text
  };
}

export function getApprovedDevotionals(
  lang = 'de'
) {
  return devotionalContent
    .filter(item =>
      isApprovedDevotional(item, lang)
    )
    .map(formatDevotional);
}

export async function loadApprovedDevotionals({
  api,
  lang = 'de',
  valid = () => true
}) {
  if (
    !translationPolicy.supportedLanguages
      .includes(lang)
  ) {
    return [];
  }

  if (!valid()) return [];

  if (!api?.db) {
    throw Error(
      'Firebase ist nicht verbunden.'
    );
  }

  if (!navigator.onLine) {
    throw Error(
      'Internetverbindung erforderlich.'
    );
  }

  const reference = api.collection(
    api.db,
    'publicDevotionals'
  );

  const request = api.query(
    reference,

    api.where(
      'language',
      '==',
      lang
    ),

    api.where(
      'published',
      '==',
      true
    )
  );

  const snapshot =
    await api.getDocsFromServer(request);

  if (!valid()) return [];

  return snapshot.docs
    .map(doc => ({
      ...doc.data(),
      id: doc.id
    }))
    .filter(item =>
      isApprovedDevotional(item, lang)
    )
    .map(formatDevotional)
    .sort((a, b) =>
      a.title.localeCompare(b.title, lang)
    );
}

export async function loadPublishedDevotional({
  api,
  id,
  lang = 'de',
  valid = () => true
}) {
  if (!valid()) return null;

  if (
    !hasText(id) ||
    !translationPolicy.supportedLanguages
      .includes(lang)
  ) {
    return null;
  }

  if (!api?.db || !navigator.onLine) {
    throw Error(
      'Internetverbindung erforderlich.'
    );
  }

  const reference = api.doc(
    api.db,
    'publicDevotionals',
    id + '_' + lang
  );

  const snapshot =
    await api.getDocFromServer(reference);

  if (!valid() || !snapshot.exists()) {
    return null;
  }

  const item = {
    ...snapshot.data(),
    id: snapshot.id
  };

  if (!isApprovedDevotional(item, lang)) {
    return null;
  }

  return formatDevotional(item);
}

