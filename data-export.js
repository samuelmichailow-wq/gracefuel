


// GraceFuel 97.3 - Personal data export

export async function exportPersonalData({
  api,
  valid = () => true
}) {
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

  const uid = account.uid;

  function checkAccount() {
    const current = api.auth.currentUser;

    if (
      !valid() ||
      !current ||
      current.uid !== uid ||
      !current.emailVerified
    ) {
      throw new Error(
        'Account changed.'
      );
    }
  }

  checkAccount();

  const userRef = api.doc(
    api.db,
    'users',
    uid
  );

  const prayersRef = api.collection(
    api.db,
    'users',
    uid,
    'prayers'
  );

  const reportsRef = api.query(
    api.collection(
      api.db,
      'devotionalReports'
    ),
    api.where('uid', '==', uid)
  );

  const privacyRef = api.doc(
    api.db,
    'privacyConsents',
    uid
  );

  const [
    userData,
    prayers,
    reports,
    privacy
  ] = await Promise.all([
    api.getDocFromServer(userRef),
    api.getDocsFromServer(prayersRef),
    api.getDocsFromServer(reportsRef),
    api.getDocFromServer(privacyRef)
  ]);

  checkAccount();

  const result = {
    application: 'GraceFuel',

    exportVersion: 3,

    exportedAt:
      new Date().toISOString(),

    account: {
      uid,
      email: account.email,
      emailVerified:
        account.emailVerified
    },

    personalData:
      userData.exists()
        ? userData.data()
        : {},

    prayers:
      prayers.docs.map(item => ({
        ...item.data(),
        id: item.id
      })),

    devotionalReports:
      reports.docs.map(item => ({
        ...item.data(),
        id: item.id
      })),

    privacyConsent:
      privacy.exists()
        ? privacy.data()
        : null
  };

  const blob = new Blob(
    [JSON.stringify(result, null, 2)],
    {
      type: 'application/json;charset=utf-8'
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download =
    'GraceFuel-Daten-' +
    new Date().toISOString().slice(0, 10) +
    '.json';

  try {
    checkAccount();

    document.body.append(link);

    link.click();
  } finally {
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  }

  return true;
}
