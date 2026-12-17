
// GraceFuel 96.6 - Privacy consent foundation

export const PRIVACY_VERSION = 'draft-1';

export const PRIVACY_READY = false;

export const privacyLabels = {
  de: {
    title: 'Datenschutz',
    notice: 'Ich habe die Datenschutzerklärung zur Kenntnis genommen.',
    consent: 'Ich willige ausdrücklich in die Verarbeitung meiner Gesundheitsdaten und religiösen Angaben für die persönlichen Funktionen von GraceFuel ein.',
    withdraw: 'Meine Einwilligung kann ich jederzeit mit Wirkung für die Zukunft widerrufen.',
    pending: 'Die Datenschutzerklärung befindet sich noch in Vorbereitung.'
  },

  en: {
    title: 'Privacy',
    notice: 'I have read the privacy policy.',
    consent: 'I explicitly consent to the processing of my health data and religious information for the personal features of GraceFuel.',
    withdraw: 'I can withdraw my consent at any time with effect for the future.',
    pending: 'The privacy policy is still under preparation.'
  },

  ru: {
    title: 'Конфиденциальность',
    notice: 'Я ознакомился с политикой конфиденциальности.',
    consent: 'Я даю явное согласие на обработку моих данных о здоровье и религиозных сведений для персональных функций GraceFuel.',
    withdraw: 'Я могу отозвать своё согласие в любое время с действием на будущее.',
    pending: 'Политика конфиденциальности находится в разработке.'
  },

  es: {
    title: 'Privacidad',
    notice: 'He leído la política de privacidad.',
    consent: 'Doy mi consentimiento explícito para el tratamiento de mis datos de salud e información religiosa para las funciones personales de GraceFuel.',
    withdraw: 'Puedo retirar mi consentimiento en cualquier momento con efectos futuros.',
    pending: 'La política de privacidad está en preparación.'
  },

  fr: {
    title: 'Confidentialité',
    notice: 'J’ai pris connaissance de la politique de confidentialité.',
    consent: 'Je consens explicitement au traitement de mes données de santé et de mes informations religieuses pour les fonctionnalités personnelles de GraceFuel.',
    withdraw: 'Je peux retirer mon consentement à tout moment pour l’avenir.',
    pending: 'La politique de confidentialité est en préparation.'
  },

  pt: {
    title: 'Privacidade',
    notice: 'Li a política de privacidade.',
    consent: 'Dou o meu consentimento explícito para o tratamento dos meus dados de saúde e informações religiosas para as funcionalidades pessoais do GraceFuel.',
    withdraw: 'Posso retirar o meu consentimento a qualquer momento com efeitos futuros.',
    pending: 'A política de privacidade está em preparação.'
  }
};

export function mountPrivacyConsent({
  root,
  lang = 'de',
  valid = () => true
}) {
  if (!root || !valid()) return;

  const form = root.querySelector('#account');

  if (!form) return;

  if (form.querySelector('#gf-privacy-consent')) {
    return;
  }

  const register = form.querySelector(
    'button[value="register"]'
  );

  if (!register) return;

  const l = privacyLabels[lang] ||
    privacyLabels.en;

  const section = document.createElement('section');

  section.id = 'gf-privacy-consent';

  section.style.cssText = `
    margin:14px 0;
    padding:14px;
    border:1px solid #444;
    border-radius:10px;
  `;

  const heading = document.createElement('h3');

  heading.textContent = l.title;
  heading.style.color = '#c9a76a';

  section.append(heading);

  function addCheckbox(name, text) {
    const label = document.createElement('label');

    label.style.cssText = `
      display:flex;
      align-items:flex-start;
      gap:10px;
      margin:12px 0;
    `;

    const input = document.createElement('input');

    input.type = 'checkbox';
    input.name = name;
    input.checked = false;
    input.disabled = !PRIVACY_READY;

    input.style.cssText = `
      width:20px;
      height:20px;
      flex-shrink:0;
      accent-color:#c9a76a;
    `;

    const span = document.createElement('span');

    span.textContent = text;

    label.append(input, span);
    section.append(label);
  }

  addCheckbox('privacyNotice', l.notice);
  addCheckbox('sensitiveDataConsent', l.consent);

  const withdraw = document.createElement('p');

  withdraw.textContent = l.withdraw;
  withdraw.className = 'muted';

  section.append(withdraw);

  if (!PRIVACY_READY) {
    const warning = document.createElement('p');

    warning.textContent = l.pending;
    warning.style.color = '#c9a76a';

    section.append(warning);
  }

  register.before(section);
}
