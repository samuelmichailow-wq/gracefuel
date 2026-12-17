
// GraceFuel 96.8 - Legal configuration

export const legalConfig = Object.freeze({
  appName: 'GraceFuel',
  operator: 'Samuel Michailow',
  country: 'Deutschland',

  address: '',
  email: '',

  platform: 'PWA',
  minimumAccountAge: 16,

  freeOfCharge: true,
  advertising: false,

  hosting: 'GitHub Pages',
  authentication: 'Firebase Authentication',
  database: 'Cloud Firestore',
  foodDatabase: 'Open Food Facts',
  barcodeLibrary: 'ZXing',

  languages: [
    'de',
    'en',
    'ru',
    'es',
    'fr',
    'pt'
  ],

  privacyVersion: 'draft-1',
  legalReviewed: false,
  publicReleaseReady: false
});

export function legalStatus() {
  const missing = [];

  if (!legalConfig.address.trim()) {
    missing.push('address');
  }

  if (!legalConfig.email.trim()) {
    missing.push('email');
  }

  if (!legalConfig.legalReviewed) {
    missing.push('legalReview');
  }

  return {
    missing,
    ready:
      missing.length === 0 &&
      legalConfig.publicReleaseReady
  };
}
