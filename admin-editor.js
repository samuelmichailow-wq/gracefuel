
export function adminEditor({
  root,
  api,
  valid,
  close
}) {
  if (!valid()) return;

  root.replaceChildren();

  const heading = document.createElement('h2');
  heading.textContent = 'Neue Andacht';

  const form = document.createElement('form');

  const fields = [
    ['title', 'Titel'],
    ['author', 'Autor'],
    ['originalWork', 'Originalwerk'],
    ['references', 'Bibelstellen'],
    ['source', 'Originalquelle'],
    ['license', 'Lizenz']
  ];

  for (const [key, label] of fields) {
    const wrapper = document.createElement('label');
    wrapper.textContent = label;

    const input = document.createElement('input');
    input.name = key;
    input.required = true;
    input.maxLength = 500;

    if (key === 'source') {
      input.type = 'url';
    }

    wrapper.append(input);
    form.append(wrapper);
  }

  function selectField(name, label, options) {
    const wrapper = document.createElement('label');
    wrapper.textContent = label;

    const select = document.createElement('select');
    select.name = name;

    for (const [value, text] of options) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      select.append(option);
    }

    wrapper.append(select);
    form.append(wrapper);
  }

  selectField('category', 'Thema', [
    ['faith', 'Glaube'],
    ['prayer', 'Gebet'],
    ['gratitude', 'Dankbarkeit'],
    ['love', 'Gottes Liebe'],
    ['discipline', 'Disziplin'],
    ['hope', 'Hoffnung'],
    ['temptation', 'Versuchung'],
    ['forgiveness', 'Vergebung'],
    ['discipleship', 'Nachfolge'],
    ['suffering', 'Leid und Sorgen'],
    ['grace', 'Gnade'],
    ['growth', 'Geistliches Wachstum']
  ]);

  selectField('language', 'Originalsprache', [
    ['en', 'Englisch'],
    ['de', 'Deutsch'],
    ['ru', 'Russisch'],
    ['es', 'Spanisch'],
    ['fr', 'Französisch'],
    ['pt', 'Portugiesisch']
  ]);

  const label = document.createElement('label');
  label.textContent = 'Vollständiger Originaltext';

  const text = document.createElement('textarea');
  text.name = 'originalText';
  text.required = true;
  text.rows = 15;
  text.maxLength = 50000;

  label.append(text);
  form.append(label);

  const confirmation = document.createElement('label');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.required = true;

  confirmation.append(
    checkbox,
    document.createTextNode(
      ' Der Text stammt von einem menschlichen Autor.'
    )
  );

  form.append(confirmation);

  const save = document.createElement('button');
  save.type = 'submit';
  save.textContent = 'Als Entwurf speichern';
  save.className = 'primary-action';

  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = 'Abbrechen';
  back.onclick = close;

  const status = document.createElement('p');

  form.append(save, back, status);
  root.append(heading, form);

  let busy = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopPropagation();

    if (!valid() || busy) return;

    busy = true;
    save.disabled = true;

    try {
      const data = new FormData(form);

      const value = key =>
        String(data.get(key) || '').trim();

      const source = new URL(value('source'));

      if (source.protocol !== 'https:') {
        throw Error('HTTPS-Quelle erforderlich.');
      }

      const references = value('references')
        .split(';')
        .map(x => x.trim())
        .filter(Boolean);

      const originalText = String(
        data.get('originalText') || ''
      );

      if (
        !checkbox.checked ||
        !originalText.trim() ||
        !references.length ||
        fields.some(([key]) => !value(key))
      ) {
        throw Error('Bitte alle Angaben ausfüllen.');
      }

      const id = crypto.randomUUID();
      const language = value('language');

      const item = {
        id,
        title: value('title'),
        author: value('author'),
        originalWork: value('originalWork'),
        category: value('category'),
        bibleReferences: references,
        source: source.href,
        license: value('license'),
        originalLanguage: language,
        originalText,
        origin: 'human',

        status: 'draft',
        published: false,

        rights: {
          approved: false,
          commercialUse: false
        },

        theology: {
          approved: false
        },

        translations: {
          [language]: {
            title: value('title'),
            text: originalText,
            source: source.href,
            origin: 'original',
            approved: false,
            rightsApproved: false,
            commercialUse: false
          }
        },

        createdAt: api.serverTimestamp(),
        updatedAt: api.serverTimestamp()
      };

      if (!valid()) {
        throw Error('Administratorzugang abgelaufen.');
      }

      await api.setDoc(
        api.doc(api.db, 'devotionals', id),
        item
      );

      if (valid()) {
        close();
      }

    } catch (error) {
      if (valid()) {
        status.textContent = error.message;
      }
    } finally {
      busy = false;
      save.disabled = false;
    }
  });
}
