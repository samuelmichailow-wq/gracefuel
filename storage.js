
 // GraceFuel Version 91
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

  if (Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }

  const keys = Object.keys(a);

  return keys.length === Object.keys(b).length &&
    keys.every(key =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      equal(a[key], b[key])
    );
}

export function readLocalState(key, fresh) {
  try {
    const raw = JSON.parse(
      localStorage.getItem(key) || 'null'
    );

    if (!raw || typeof raw !== 'object') {
      return fresh();
    }

    return normalizeState(raw, fresh);

  } catch {
    return fresh();
  }
}

export function normalizeState(raw, fresh) {
  const defaults = fresh();

  const result = {
    ...defaults,
    ...raw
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
    result.goals = defaults.goals;
  }

  return result;
}

export function initializeStorage(
  state,
  remote = state
) {
  const baseline = {};

  for (const key of managedFields) {
    baseline[key] = clone(remote[key]);
  }

  sessions.set(state, {
    baseline,
    queue: Promise.resolve()
  });
}

export function saveLocalState(state, uid) {
  localStorage.setItem(
    'gf-' + (uid || 'guest'),
    JSON.stringify(state)
  );
}

export function saveAccountState({
  state,
  uid,
  api,
  valid
}) {
  const session = sessions.get(state);

  if (!session) {
    return Promise.reject(
      Error('Storage not initialized')
    );
  }

  const snapshot = {};

  for (const key of managedFields) {
    snapshot[key] = clone(state[key]);
  }

  async function execute() {
    if (!valid()) {
      throw Error('Account changed');
    }

    if (!uid) {
      saveLocalState(state, null);

      session.baseline = snapshot;

      return;
    }

    if (!navigator.onLine) {
      throw Error(
        'Internet connection required to save'
      );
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
        changes[key] = snapshot[key];
      }
    }

    if (!Object.keys(changes).length) {
      return;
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
              'Storage conflict: ' + key +
              '. Reload before saving again.'
            );
          }
        }

        tx.set(ref, changes, {
          merge: true
        });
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
  }

  const operation =
    session.queue.then(execute);

  session.queue =
    operation.catch(() => {});

  return operation;
}

export async function waitForStorage(state) {
  const session = sessions.get(state);

  if (session) {
    await session.queue;
  }
}
