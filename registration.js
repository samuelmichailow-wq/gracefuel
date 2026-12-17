
// GraceFuel 96.5 - Registration age gate

const registrationLabels = {
  de: [
    'Ich bin mindestens 16 Jahre alt.',
    'Ein persönliches Konto ist erst ab 16 Jahren verfügbar.',
    'Die App kann auch ohne Konto genutzt werden.'
  ],
  en: [
    'I am at least 16 years old.',
    'Personal accounts are available from age 16.',
    'You can also use the app without an account.'
  ],
  ru: [
    'Мне исполнилось 16 лет.',
    'Личный аккаунт доступен с 16 лет.',
    'Приложением можно пользоваться без аккаунта.'
  ],
  es: [
    'Tengo al menos 16 años.',
    'Las cuentas personales están disponibles desde los 16 años.',
    'También puedes usar la aplicación sin cuenta.'
  ],
  fr: [
    'J’ai au moins 16 ans.',
    'Les comptes personnels sont accessibles dès 16 ans.',
    'Vous pouvez utiliser l’application sans compte.'
  ],
  pt: [
    'Tenho pelo menos 16 anos.',
    'As contas pessoais estão disponíveis a partir dos 16 anos.',
    'Também podes utilizar a aplicação sem conta.'
  ]
};

export function mountRegistration({
  root,
  lang = 'de',
  valid = () => true
}) {
  if (!root || !valid()) return;

  const form = root.querySelector('#account');

  if (!form) return;

  if (form.querySelector('#gf-registration-age')) {
    return;
  }

  const register = form.querySelector(
    'button[value="register"]'
  );

  if (!register) return;

  const l =
    registrationLabels[lang] ||
    registrationLabels.en;

  const section = document.createElement('div');

  section.id = 'gf-registration-age';

  section.style.cssText = `
    margin:14px 0;
    padding:12px;
    border:1px solid #444;
    border-radius:10px;
  `;

  const label = document.createElement('label');

  label.style.cssText = `
    display:flex;
    align-items:center;
    gap:10px;
  `;

  const checkbox = document.createElement('input');

  checkbox.type = 'checkbox';
  checkbox.name = 'minimumAgeConfirmed';
  checkbox.checked = false;

  checkbox.style.cssText = `
    width:20px;
    height:20px;
    flex-shrink:0;
    accent-color:#c9a76a;
  `;

  const text = document.createElement('span');

  text.textContent = l[0];

  label.append(checkbox, text);

  const info = document.createElement('p');

  info.textContent = l[2];
  info.className = 'muted';

  section.append(label, info);

  register.before(section);

  register.disabled = true;

  checkbox.addEventListener('change', () => {
    register.disabled =
      !valid() || !checkbox.checked;
  });

  form.addEventListener('submit', event => {
    if (
      event.submitter?.value !== 'register'
    ) return;

    if (!valid() || !checkbox.checked) {
      event.preventDefault();
      event.stopImmediatePropagation();

      alert(l[1]);
    }
  }, true);
}
