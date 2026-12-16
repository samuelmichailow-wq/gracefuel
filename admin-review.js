
export const reviewCriteria = {
  rights: [
    ['humanAuthor', 'Menschlicher Originalautor bestätigt'],
    ['sourceVerified', 'Originalquelle überprüft'],
    ['commercialUse', 'Kommerzielle Nutzung erlaubt'],
    ['redistribution', 'Weiterverbreitung erlaubt']
  ],

  theology: [
    ['scripture', 'Die Bibel ist maßgebliche Grundlage'],
    ['context', 'Bibelstellen werden im Kontext verwendet'],
    ['trinity', 'Keine Aussagen gegen die Dreieinigkeit'],
    ['christ', 'Keine Aussagen gegen die Gottheit Jesu'],
    ['salvation', 'Keine Verfälschung der Erlösung aus Gnade'],
    ['resurrection', 'Keine Leugnung der Auferstehung'],
    ['discipleship', 'Biblisches Verständnis der Nachfolge'],
    ['promises', 'Keine falschen Heilsversprechen'],
    ['revelation', 'Keine erfundenen göttlichen Offenbarungen']
  ],

  language: [
    ['meaning', 'Ursprüngliche Bedeutung erhalten'],
    ['references', 'Bibelstellen korrekt wiedergegeben'],
    ['humanOrigin', 'Menschlicher Text bestätigt'],
    ['translationRights', 'Nutzungsrechte geklärt']
  ]
};

export function reviewComplete(group, answers) {
  const criteria = reviewCriteria[group];

  if (!criteria || !answers) return false;

  return criteria.every(
    ([key]) => answers[key] === true
  );
}

export function buildReview({
  group,
  answers,
  reviewer,
  uid,
  note = ''
}) {
  if (!reviewComplete(group, answers)) {
    throw Error(
      'Nicht alle Prüfkriterien sind erfüllt.'
    );
  }

  if (
    typeof reviewer !== 'string' ||
    !reviewer.trim()
  ) {
    throw Error('Name des Prüfers erforderlich.');
  }

  if (typeof uid !== 'string' || !uid) {
    throw Error('Administratorkonto erforderlich.');
  }

  const checked = Object.fromEntries(
    reviewCriteria[group].map(
      ([key]) => [key, true]
    )
  );

  return {
    approved: true,
    reviewedBy: reviewer.trim(),
    recordedBy: uid,
    reviewedAt: new Date().toISOString(),
    criteria: checked,
    note: String(note).trim().slice(0, 5000)
  };
}
