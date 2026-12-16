
export const devotionalStatus = Object.freeze({
  DRAFT: 'draft',
  TEST: 'test',
  APPROVED: 'approved',
  DISABLED: 'disabled'
});

export const reportReasons = [
  'theological_error',
  'incorrect_translation',
  'incorrect_bible_reference',
  'copyright_issue',
  'other'
];

export function canDisplayDevotional(
  item,
  { testMode = false } = {}
) {
  if (!item || item.origin !== 'human') {
    return false;
  }

  if (item.rights?.approved !== true) {
    return false;
  }

  if (item.rights?.commercialUse !== true) {
    return false;
  }

  if (
    item.status === devotionalStatus.APPROVED
  ) {
    return item.theology?.approved === true;
  }

  if (
    item.status === devotionalStatus.TEST
  ) {
    return testMode === true;
  }

  return false;
}
