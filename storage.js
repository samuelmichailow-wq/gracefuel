
 
// GraceFuel v91.2
// Central storage management

const managedFields = [
  'lang',
  'goals',
  'journal',
  'favorites',
  'training',
  'bibleAnnotations',
  'biblePosition'
];

const sessions = new WeakMap();

const clone = value =>
  value === undefined
    ? undefined
    : JSON.parse(JSON.stringify(value));

function equal(a, b) {
  if (a === b) return true;

  if (
    !a || !b ||
    typeof a !== 'object' ||
    typeof b !== 'object'
  ) return false;

  if (
    Array.isArray(a) !== Array.isArray(b)
  ) return false;

  const keys = Object.keys(a);

  return keys.length === Object.keys(b).length &&
    keys.every(key =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      equal(a[key], b[key])
    );
}

function sizeOf(value) {
  return new TextEncoder()
    .encode(JSON.stringify(value)).length;
}

function checkSize(value) {
  if (sizeOf(value) > 800000) {
    throw Error(
      'Storage limit reached. Export your data before adding more.'
    );
  }
}

function pendingKey(uid) {
  return 'gf-pending-' + (uid || 'guest');
}

function snapshotFields(state) {
  const result = {};

  for (const key of managedFields) {
    if (state[key] !== undefined) {
      result[key] = clone(state[key]);
    }
  }

  return result;
}

export function normalizeState(raw, fresh) {
  const defaults = fresh();

  const result = {
    ...defaults,
    ...(
      raw &&
      typeof raw === 'object' &&
      !Array.isArray(raw)
        ? raw : {}
    )
  };

  if (
    !['de','en','ru','es','fr','pt']
      .includes(result.lang)
  ) {
    result.lang = 'de';
  }

  for (const key of [
    'entries',
    'journal',
    'favorites'
  ]) {
    if (!Array.isArray(result[key])) {
      result[key] = [];
    }
  }

  if (
    !result.goals ||
    typeof result.goals !== 'object' ||
    Array.isArray(result.goals)
  ) {
    result.goals = clone(defaults.goals);
  }

  return result;
}

export function readLocalState(key, fresh) {
  try {
    return normalizeState(
      JSON.parse(
        localStorage.getItem(key) || 'null'
      ),
      fresh
    );
  } catch {
    return fresh();
  }
}

export function initializeStorage(
  state,
  remote = state
) {
  sessions.set(state, {
    baseline: snapshotFields(remote),
    queue: Promise.resolve(),
    revision: 0,
    pending: 0,
    error: null
  });
}

export function saveLocalState(state, uid) {
  localStorage.setItem(
    'gf-' + (uid || 'guest'),
    JSON.stringify(state)
  );
}

export function readPendingStorage(uid) {
  const raw = localStorage.getItem(
    pendingKey(uid)
  );

  return raw ? JSON.parse(raw) : null;
}

export function clearPendingStorage(uid) {
  localStorage.removeItem(pendingKey(uid));
}

export function storageStatus(state) {
  const session = sessions.get(state);

  return {
    initialized: Boolean(session),
    pending: session?.pending || 0,
    error: session?.error || null
  };
}

export async function saveAccountState({
  state,
  uid,
  api,
  valid
}) {
  const session = sessions.get(state);

  if (!session) {
    throw Error('Storage not initialized');
  }

  if (!valid()) {
    throw Error('Account changed');
  }

  const snapshot = snapshotFields(state);
  const revision = ++session.revision;

  session.pending++;

  async function execute() {
    if (!valid()) {
      throw Error('Account changed');
    }

    const changes = {};

    for (const key of managedFields) {
      if (
        snapshot[key] !== undefined &&
        !equal(
          snapshot[key],
          session.baseline[key]
        )
      ) {
        changes[key] = clone(snapshot[key]);
      }
    }

    if (!uid) {
      checkSize(state);
      saveLocalState(state, null);

      session.baseline = snapshot;
      session.error = null;

      return true;
    }

    if (!Object.keys(changes).length) {
      return true;
    }

    const existing = readPendingStorage(uid);

    if (existing) {
      for (const key of Object.keys(
        existing.changes || {}
      )) {
        const previous =
          existing.baseline?.[key];

        if (
          !equal(
            previous,
            session.baseline[key]
          ) &&
          !equal(
            existing.changes[key],
            session.baseline[key]
          )
        ) {
          throw Error(
            'Unresolved local backup. Recovery required.'
          );
        }
      }
    }

    const pending = {
      uid,
      revision,
      createdAt: new Date().toISOString(),
      baseline: clone(session.baseline),
      changes: clone(changes)
    };

    localStorage.setItem(
      pendingKey(uid),
      JSON.stringify(pending)
    );

    if (!navigator.onLine) {
      throw Error(
        'Offline. Changes backed up locally.'
      );
    }

    if (
      !api ||
      api.auth.currentUser?.uid !== uid ||
      !api.auth.currentUser?.emailVerified
    ) {
      throw Error('Verified account required');
    }

    const ref = api.doc(
      api.db,
      'users',
      uid
    );

    await api.runTransaction(
      api.db,
      async tx => {
        if (!valid()) {
          throw Error('Account changed');
        }

        const doc = await tx.get(ref);

        if (!valid()) {
          throw Error('Account changed');
        }

        const remote = doc.exists()
          ? doc.data()
          : {};

        for (const key of Object.keys(changes)) {
          if (
            !equal(
              remote[key],
              session.baseline[key]
            ) &&
            !equal(
              remote[key],
              changes[key]
            )
          ) {
            throw Error(
              'Storage conflict: ' + key
            );
          }
        }

        checkSize({
          ...remote,
          ...changes
        });

        tx.set(
          ref,
          changes,
          { mergeFields: Object.keys(changes) }
        );
      }
    );

    if (!valid()) {
      throw Error('Account changed');
    }

    for (const key of Object.keys(changes)) {
      session.baseline[key] =
        clone(changes[key]);
    }

    saveLocalState(state, uid);

    const backup = readPendingStorage(uid);

    if (backup?.revision === revision) {
      clearPendingStorage(uid);
    }

    session.error = null;

    return true;
  }

  const operation = session.queue
    .then(execute)
    .catch(error => {
      session.error = error.message;
      throw error;
    })
    .finally(() => {
      session.pending--;
    });

  session.queue = operation.catch(() => {});

  return operation;
}

export async function waitForStorage(state) {
  const session = sessions.get(state);

  if (session) {
    await session.queue;
  }

  return storageStatus(state);
}

// GraceFuel 91.4 - Backup recovery

export async function recoverPendingStorage({
  state,
  uid,
  api,
  valid
}) {
  if (!uid || !valid()) {
    throw Error('Account unavailable');
  }

  if (!navigator.onLine) {
    throw Error('Internet connection required');
  }

  const session = sessions.get(state);

  if (!session) {
    throw Error('Storage not initialized');
  }

  if (session.pending) {
    throw Error('Please wait');
  }

  const backup = readPendingStorage(uid);

  if (!backup) return false;

  if (backup.uid !== uid) {
    throw Error('Invalid backup account');
  }

  const changes = backup.changes;

  if (
    !changes ||
    typeof changes !== 'object' ||
    Array.isArray(changes)
  ) {
    throw Error('Invalid backup');
  }

  const keys = Object.keys(changes);

  if (
    !keys.length ||
    keys.some(key => !managedFields.includes(key))
  ) {
    throw Error('Invalid backup fields');
  }

  for (const key of keys) {
    if (
      !equal(state[key], session.baseline[key]) &&
      !equal(state[key], changes[key])
    ) {
      throw Error('New local changes exist');
    }
  }

  const ref = api.doc(api.db, 'users', uid);

  session.pending++;

  const operation = session.queue.then(async () => {
    if (!valid()) {
      throw Error('Account changed');
    }

    await api.runTransaction(api.db, async tx => {
      if (!valid()) {
        throw Error('Account changed');
      }

      const snap = await tx.get(ref);

      if (!valid()) {
        throw Error('Account changed');
      }

      const remote = snap.exists()
        ? snap.data()
        : {};

      for (const key of keys) {
        if (
          !equal(remote[key], backup.baseline?.[key]) &&
          !equal(remote[key], changes[key])
        ) {
          throw Error('Recovery conflict: ' + key);
        }
      }

      checkSize({
        ...remote,
        ...changes
      });

      tx.set(ref, changes, {
        mergeFields: keys
      });
    });

    if (!valid()) {
      throw Error('Account changed');
    }

    for (const key of keys) {
      if (
        equal(state[key], session.baseline[key]) ||
        equal(state[key], changes[key])
      ) {
        state[key] = clone(changes[key]);
      }

      session.baseline[key] = clone(changes[key]);
    }

    saveLocalState(state, uid);

    if (equal(readPendingStorage(uid), backup)) {
      clearPendingStorage(uid);
    }

    session.error = null;

    return true;
  }).finally(() => {
    session.pending--;
  });

  session.queue = operation.catch(() => {});

  return operation;
}
