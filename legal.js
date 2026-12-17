
// GraceFuel 96.2 - Legal interface

const legalLabels = {
  de: [
    'Rechtliches',
    'Datenschutzerklärung',
    'Impressum',
    'Nutzungsbedingungen',
    'Kontakt & Support',
    'Zurück',
    'Dieser Bereich befindet sich in Vorbereitung.'
  ],
  en: [
    'Legal',
    'Privacy policy',
    'Legal notice',
    'Terms of use',
    'Contact & support',
    'Back',
    'This section is under preparation.'
  ],
  ru: [
    'Правовая информация',
    'Политика конфиденциальности',
    'Информация о владельце',
    'Условия использования',
    'Контакты и поддержка',
    'Назад',
    'Этот раздел находится в разработке.'
  ],
  es: [
    'Información legal',
    'Política de privacidad',
    'Aviso legal',
    'Condiciones de uso',
    'Contacto y soporte',
    'Volver',
    'Esta sección está en preparación.'
  ],
  fr: [
    'Informations légales',
    'Politique de confidentialité',
    'Mentions légales',
    'Conditions d’utilisation',
    'Contact et assistance',
    'Retour',
    'Cette section est en préparation.'
  ],
  pt: [
    'Informações legais',
    'Política de privacidade',
    'Aviso legal',
    'Termos de utilização',
    'Contato e suporte',
    'Voltar',
    'Esta seção está em preparação.'
  ]
};

export function mountLegal({
  root,
  lang = 'de',
  valid = () => true
}) {
  if (!root || !valid()) return;

  if (root.querySelector('#gf-legal')) return;

  const l = legalLabels[lang] || legalLabels.en;

  const card = document.createElement('section');

  card.id = 'gf-legal';
  card.className = 'faith-card';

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
      event.stopPropagation();

      if (valid()) action();
    };

    return button;
  }

  function showPage(index) {
    if (!valid()) return;

    card.replaceChildren();

    const title = document.createElement('h3');
    title.textContent = l[index];
    title.style.color = '#c9a76a';

    const info = document.createElement('p');
    info.textContent = l[6];

    card.append(
      createButton('← ' + l[5], showMenu),
      title,
      info
    );
  }

  function showMenu() {
    if (!valid()) return;

    card.replaceChildren();

    const title = document.createElement('h3');

    title.textContent = l[0];
    title.style.color = '#c9a76a';

    card.append(title);

    for (let i = 1; i <= 4; i++) {
      card.append(
        createButton(l[i] + ' ›', () => showPage(i))
      );
    }
  }

  root.append(card);
  showMenu();
}
