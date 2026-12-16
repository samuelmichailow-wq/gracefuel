
export async function checkAdmin({
  user,
  db,
  doc,
  getDocFromServer
}) {
  if (!user || user.emailVerified !== true) {
    return false;
  }

  try {
    const reference = doc(
      db,
      'admins',
      user.uid
    );

    const snapshot =
      await getDocFromServer(reference);

    if (!snapshot.exists()) {
      return false;
    }

    const data = snapshot.data();

    return (
      data.role === 'admin' &&
      data.active === true
    );

  } catch (error) {
    console.error(
      'Admin verification failed:',
      error
    );

    return false;
  }
}
