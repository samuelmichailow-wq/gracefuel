
const source =
  'https://commonwealpress.org/files/morning-and-evening/morning-and-evening-reader.html';

const candidates = [
  {
    id: 'spurgeon-prayer-001',
    category: 'prayer',
    title: 'Bleibe im Gebet',
    bibleReferences: ['Colossians 4:2'],
    originalEntry: 'January 2 Morning'
  },
  {
    id: 'spurgeon-growth-001',
    category: 'growth',
    title: 'Wachse in der Gnade',
    bibleReferences: ['2 Peter 3:18'],
    originalEntry: 'January 4 Morning'
  },
  {
    id: 'spurgeon-hope-001',
    category: 'hope',
    title: 'Neue Kraft durch Gott',
    bibleReferences: ['Isaiah 41:1'],
    originalEntry: 'January 2 Evening'
  },
  {
    id: 'spurgeon-love-001',
    category: 'love',
    title: 'Freude in Christus',
    bibleReferences: ['Song of Solomon 1:4'],
    originalEntry: 'January 1 Evening'
  },
  {
    id: 'spurgeon-discipleship-001',
    category: 'discipleship',
    title: 'Bereite dem Herrn den Weg',
    bibleReferences: ['Luke 3:4'],
    originalEntry: 'January 3 Evening'
  }
];

export const devotionalReview = candidates.map(
  item => ({
    ...item,
    author: 'Charles Haddon Spurgeon',
    originalWork: 'Morning and Evening',
    origin: 'human',
    originalLanguage: 'en',
    source,
    license: 'CC0-1.0',
    originalText: null,

    rights: {
      approved: false
    },

    theology: {
      approved: false,
      reviewedBy: null,
      reviewedAt: null,
      notes: []
    },

    translations: {},

    published: false
  })
);
