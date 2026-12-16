
export const devotionalPolicy = {
  aiGeneratedDevotionals: false,
  originalSourceRequired: true,
  copyrightReviewRequired: true,
  theologicalReviewRequired: true,
  translationReviewRequired: true,
  humanApprovalRequired: true
};

export const devotionalContent = [];

export function getApprovedDevotionals(lang = 'de') {
  return devotionalContent
    .filter(item => {
      const translation = item.translations?.[lang];

      return (
        item.origin === 'human' &&
        item.author &&
        item.originalWork &&
        item.source &&
        item.rights?.approved === true &&
        item.theology?.approved === true &&
        Boolean(item.theology?.reviewedBy) &&
        translation?.approved === true &&
        Boolean(translation?.reviewedBy) &&
        Boolean(translation?.source) &&
        translation?.rightsApproved === true &&
        item.published === true
      );
    })
    .map(item => ({
      id: item.id,
      author: item.author,
      originalWork: item.originalWork,
      source: item.source,
      bibleReferences: item.bibleReferences,
      category: item.category,
      ...item.translations[lang]
    }));
}
