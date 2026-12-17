
// GraceFuel 96.8 - Preliminary legal content

import { legalConfig } from './legal-config.js';

export const legalContent = {
  de: {
    privacy: [
      'ENTWURF – Noch nicht zur öffentlichen Freigabe bestimmt.',

      '1. Verantwortlicher',

      'Verantwortlicher für GraceFuel ist ' +
        legalConfig.operator + '.',

      'Anschrift: ' +
        (legalConfig.address || 'Wird ergänzt.'),

      'Kontakt: ' +
        (legalConfig.email || 'Wird ergänzt.'),

      '2. Zweck der Anwendung',

      'GraceFuel unterstützt Nutzer beim Bibellesen, bei der persönlichen Glaubenspraxis sowie bei der Dokumentation von Ernährung und Training.',

      '3. Personenbezogene Daten',

      'Je nach Nutzung können Kontodaten, Ernährungsdaten, Körpergewicht, Trainingsdaten, persönliche Notizen, Gebetsanliegen und Einstellungen verarbeitet werden.',

      '4. Besonders geschützte Daten',

      'Gesundheitsdaten und Angaben zur religiösen Überzeugung können unter Artikel 9 der Datenschutz-Grundverordnung fallen.',

      '5. Externe Dienste',

      'GraceFuel verwendet GitHub Pages, Firebase Authentication, Cloud Firestore, Open Food Facts und ZXing. Die konkreten Datenübermittlungen und Rechtsgrundlagen werden vor der Freigabe dokumentiert.',

      '6. Lokale Speicherung',

      'Die Anwendung verwendet lokalen Browserspeicher und einen Service Worker. Dadurch können Einstellungen und bestimmte Inhalte auf dem Gerät gespeichert werden.',

      '7. Minderjährige',

      'Persönliche Cloud-Konten sind zunächst für Personen ab 16 Jahren vorgesehen. Der allgemeine Glaubensbereich soll allen Altersgruppen zugänglich sein.',

      '8. Rechte der Nutzer',

      'Nutzer haben nach Maßgabe der DSGVO insbesondere Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Beschwerde bei einer Datenschutzaufsichtsbehörde.',

      'Eine erteilte Einwilligung kann mit Wirkung für die Zukunft widerrufen werden.',

      '9. Entwicklungsstatus',

      'Die vollständigen Angaben zu Rechtsgrundlagen, Empfängern, Speicherdauer, internationalen Datenübermittlungen und Datenschutzrechten werden vor der öffentlichen Freigabe ergänzt.'
    ],

    imprint: [
      'ENTWURF',

      'GraceFuel',

      legalConfig.operator,

      'Anschrift: ' +
        (legalConfig.address || 'Wird ergänzt.'),

      'E-Mail: ' +
        (legalConfig.email || 'Wird ergänzt.'),

      'Deutschland'
    ],

    terms: [
      'ENTWURF',

      '1. Nutzung',

      'GraceFuel ist als kostenlose Web-Anwendung vorgesehen.',

      '2. Benutzerkonto',

      'Persönliche Cloud-Konten sind zunächst ab 16 Jahren vorgesehen.',

      '3. Ernährung und Training',

      'Die bereitgestellten Informationen dienen der persönlichen Dokumentation und allgemeinen Information. Sie ersetzen keine medizinische Beratung.',

      'Nährwertangaben können unvollständig sein oder von tatsächlichen Produktwerten abweichen.',

      '4. Glaubensinhalte',

      'GraceFuel stellt christliche Inhalte und Funktionen zur persönlichen Glaubenspraxis bereit.',

      '5. Verfügbarkeit',

      'Die Anwendung befindet sich in Entwicklung. Funktionen können verändert oder vorübergehend eingeschränkt werden.'
    ],

    support: [
      'Kontakt & Support',

      'Bei technischen Problemen, Datenschutzfragen oder fehlerhaften Inhalten kannst du dich an den Betreiber wenden.',

      'E-Mail: ' +
        (legalConfig.email || 'Wird ergänzt.')
    ]
  }
};
