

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

function hasText(value) {
  return typeof value === 'string'
    && value.trim().length > 0;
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
    !translationPolicy.supportedLanguages.includes(lang)
  ) {
    return false;
  }

  const translation = item.translations?.[lang];

  if (!translation) return false;

  const originalLanguage =
    lang === item.originalLanguage;

  return (
    item.published === true &&

    hasText(item.id) &&
    hasText(item.author) &&
    hasText(item.originalWork) &&
    hasText(item.originalText) &&
    hasText(item.category) &&

    item.origin === 'human' &&
    validSource(item.source) &&

    Array.isArray(item.bibleReferences) &&
    item.bibleReferences.length > 0 &&
    item.bibleReferences.every(hasText) &&

    item.rights?.approved === true &&
    item.rights?.commercialUse === true &&
    hasText(item.rights?.reviewedBy) &&

    item.theology?.approved === true &&
    hasText(item.theology?.reviewedBy) &&
    hasText(item.theology?.reviewedAt) &&

    translation.approved === true &&
    translation.rightsApproved === true &&
    translation.commercialUse === true &&
    hasText(translation.reviewedBy) &&
    hasText(translation.reviewedAt) &&

    hasText(translation.title) &&
    hasText(translation.text) &&
    validSource(translation.source) &&

    (
      originalLanguage
        ? translation.origin === 'original'
          && translation.text === item.originalText
        : translation.origin === 'human'
          && hasText(translation.translator)
    )
  );
}

export function getApprovedDevotionals(
  lang = 'de'
) {
  return devotionalContent
    .filter(item =>
      isApprovedDevotional(item, lang)
    )
    .map(item => {
      const translation = item.translations[lang];

      return {
        id: item.id,
        author: item.author,
        originalWork: item.originalWork,
        source: item.source,
        translationSource: translation.source,
        translator: translation.translator || null,
        bibleReferences: item.bibleReferences,
        category: item.category,
        title: translation.title,
        text: translation.text
      };
    });
}
