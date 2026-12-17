

// GraceFuel 96.9 - Legal interface

import { legalContent } from './legal-content.js';

import {
  legalConfig,
  legalStatus
} from './legal-config.js';

const legalLabels = {
  de: [
    'Rechtliches',
    'Datenschutzerklärung',
    'Impressum',
    'Nutzungsbedingungen',
    'Kontakt & Support',
    'Zurück',
    'Entwurf – noch nicht rechtlich geprüft.',
    'Dieser Text ist derzeit nur auf Deutsch verfügbar.'
  ],
  en: [
    'Legal',
    'Privacy policy',
    'Legal notice',
    'Terms of use',
    'Contact & support',
    'Back',
    'Draft – not yet legally reviewed.',
    'This text is currently only available in German.'
  ],
  ru: [
    'Правовая информация',
    'Политика конфиденциальности',
    'Информация о владельце',
    'Условия использования',
    'Контакты и поддержка',
    'Назад',
    'Проект – юридическая проверка ещё не проведена.',
    'Этот текст пока доступен только на немецком языке.'
  ],
  es: [
    'Información legal',
    'Política de privacidad',
    'Aviso legal',
    'Condiciones de uso',
    'Contacto y soporte',
    'Volver',
    'Borrador – pendiente de revisión legal.',
    'Este texto solo está disponible en alemán.'
  ],
  fr: [
    'Informations légales',
    'Politique de confidentialité',
    'Mentions légales',
    'Conditions d’utilisation',
    'Contact et assistance',
    'Retour',
    'Projet – en attente de validation juridique.',
    'Ce texte est actuellement disponible uniquement en allemand.'
  ],
  pt: [
    'Informações legais',
    'Política de privacidade',
    'Aviso legal',
    'Termos de utilização',
    'Contato e suporte',
    'Voltar',
    'Rascunho – revisão jurídica pendente.',
    'Este texto está disponível apenas em alemão.'
  ]
};

const legalPages = [
  'privacy',
  'imprint',
  'terms',
  'support'
];

export function mountLegal({
  root,
  lang = 'de',
  valid = () => true
}) {
  if (!root || !valid()) return;

  if (root.querySelector('#gf-legal')) return;

  const l = legalLabels[lang] ||
    legalLabels.en;

  const card = document.createElement('section');

  card.id = 'gf-legal';
  card.className = 'faith-card';

  card.style.cssText = `
    width:100%;
    min-width:0;
    box-sizing:border-box;
    overflow-wrap:anywhere;
  `;

  function createButton(label, action) {
    const button = document.createElement('button');

    button.type = 'button';
    button.textContent = label;

    button.style.cssText = `
      display:block;
      width:100%;
      margin:8px 0;
      text-align:left;
      padding:14px;
      border:1px solid #444;
      border-radius:10px;
      background:#191919;
      color:#e8dfce;
    `;

    button.onclick = event => {
      event.preventDefault();
      event.stopPropagation();

      if (valid()) action();
    };

    return button;
  }

  function addParagraph(text, muted = false) {
    const p = document.createElement('p');

    p.textContent = text;

    p.style.cssText = `
      font-size:14px;
      line-height:1.65;
      margin:10px 0;
      color:${muted ? '#aaa' : '#e8dfce'};
      white-space:pre-wrap;
    `;

    card.append(p);
  }

  function addHeading(text) {
    const heading = document.createElement('h3');

    heading.textContent = text;

    heading.style.cssText = `
      color:#c9a76a;
      margin:18px 0 10px;
    `;

    card.append(heading);
  }

  function showPage(index) {
    if (!valid()) return;

    card.replaceChildren();

    card.append(
      createButton('← ' + l[5], showMenu)
    );

    addHeading(l[index + 1]);

    if (!legalStatus().ready) {
      addParagraph(l[6], true);
    }

    const key = legalPages[index];

    const translated =
      legalContent[lang]?.[key];

    const content =
      translated ||
      legalContent.de?.[key] ||
      [];

    if (!translated && lang !== 'de') {
      addParagraph(l[7], true);
    }

    for (const paragraph of content) {
      if (/^\d+\.\s/.test(paragraph)) {
        addHeading(paragraph);
      } else {
        addParagraph(paragraph);
      }
    }

    if (
      key === 'support' &&
      legalConfig.email.trim()
    ) {
      const link = document.createElement('a');

      link.href = 'mailto:' +
        legalConfig.email.trim();

      link.textContent = legalConfig.email;

      link.style.color = '#c9a76a';

      card.append(link);
    }

    card.scrollIntoView({
      block: 'start'
    });
  }

  function showMenu() {
    if (!valid()) return;

    card.replaceChildren();

    addHeading(l[0]);

    legalPages.forEach((key, index) => {
      card.append(
        createButton(
          l[index + 1] + ' ›',
          () => showPage(index)
        )
      );
    });
  }

  root.append(card);

  showMenu();
}
