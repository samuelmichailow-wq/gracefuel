
export async function exportPersonalData({
  api,
  valid
}) {
  const account = api?.auth?.currentUser;

  if (!account?.emailVerified) {
    throw new Error('Verified account required');
  }

  const uid = account.uid;

  function checkAccount() {
    if (
      !valid() ||
      api.auth.currentUser?.uid !== uid ||
      !api.auth.currentUser?.emailVerified
    ) {
      throw new Error('Account changed');
    }
  }

  checkAccount();

  const userRef = api.doc(
    api.db, 'users', uid
  );

  const prayersRef = api.collection(
    api.db, 'users', uid, 'prayers'
  );

  const [userData, prayers] = await Promise.all([
    api.getDocFromServer(userRef),
    api.getDocsFromServer(prayersRef)
  ]);

  checkAccount();

  const result = {
    application: 'GraceFuel',
    exportVersion: 1,
    exportedAt: new Date().toISOString(),

    account: {
      uid,
      email: account.email,
      emailVerified: account.emailVerified
    },

    personalData: userData.exists()
      ? userData.data()
      : {},

    prayers: prayers.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    }))
  };

  const blob = new Blob(
    [JSON.stringify(result, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download =
    'gracefuel-export-' +
    new Date().toISOString().slice(0, 10) +
    '.json';

  checkAccount();

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(
    () => URL.revokeObjectURL(url),
    60000
  );

  return true;
}
