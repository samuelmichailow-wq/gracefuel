
// GraceFuel 97.2 - Privacy storage

import {
  legalConfig
} from './legal-config.js';

const supportedLanguages = [
  'de', 'en', 'ru', 'es', 'fr', 'pt'
];

function requireAccount(api, valid) {
  const account = api?.auth?.currentUser;

  if (
    !valid() ||
    !account ||
    !account.emailVerified
  ) {
    throw new Error(
      'Verified account required.'
    );
  }

  return account.uid;
}

function checkAccount(api, uid, valid) {
  if (
    requireAccount(api, valid) !== uid
  ) {
    throw new Error(
      'Account changed.'
    );
  }
}

export async function readPrivacyConsent({
  api,
  valid = () => true
}) {
  const uid = requireAccount(api, valid);

  const ref = api.doc(
    api.db,
    'privacyConsents',
    uid
  );

  const snapshot =
    await api.getDocFromServer(ref);

  checkAccount(api, uid, valid);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
}

export async function savePrivacyDraft({
  api,
  minimumAgeConfirmed,
  privacyNotice = false,
  language = 'de',
  valid = () => true
}) {
  const uid = requireAccount(api, valid);

  if (
    legalConfig.privacyVersion !== 'draft-1'
  ) {
    throw new Error(
      'Unsupported privacy version.'
    );
  }

  if (minimumAgeConfirmed !== true) {
    throw new Error(
      'Minimum age confirmation required.'
    );
  }

  if (typeof privacyNotice !== 'boolean') {
    throw new Error(
      'Invalid privacy notice status.'
    );
  }

  if (!supportedLanguages.includes(language)) {
    throw new Error(
      'Unsupported language.'
    );
  }

  const ref = api.doc(
    api.db,
    'privacyConsents',
    uid
  );

  const data = {
    version: legalConfig.privacyVersion,
    minimumAgeConfirmed: true,
    privacyNotice,
    healthConsent: false,
    religiousConsent: false,
    language,
    updatedAt: api.serverTimestamp()
  };

  checkAccount(api, uid, valid);

  await api.runTransaction(
    api.db,
    async transaction => {
      checkAccount(api, uid, valid);

      await transaction.get(ref);

      checkAccount(api, uid, valid);

      transaction.set(ref, data);
    }
  );

  checkAccount(api, uid, valid);

  return readPrivacyConsent({
    api,
    valid
  });
}

export async function deletePrivacyRecord({
  api,
  valid = () => true
}) {
  const uid = requireAccount(api, valid);

  const ref = api.doc(
    api.db,
    'privacyConsents',
    uid
  );

  checkAccount(api, uid, valid);

  await api.deleteDoc(ref);

  checkAccount(api, uid, valid);

  const snapshot =
    await api.getDocFromServer(ref);

  checkAccount(api, uid, valid);

  if (snapshot.exists()) {
    throw new Error(
      'Privacy record deletion not confirmed.'
    );
  }

  return true;
}

export function privacyStatus(record) {
  return {
    version: record?.version || null,

    currentVersion:
      record?.version ===
      legalConfig.privacyVersion,

    minimumAgeConfirmed:
      record?.minimumAgeConfirmed === true,

    privacyNotice:
      record?.privacyNotice === true,

    healthConsent: false,

    religiousConsent: false,

    active: false
  };
}
