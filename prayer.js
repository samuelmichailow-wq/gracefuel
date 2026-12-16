
const prayerLabels = {
  de: [
    'Mein Gebetstagebuch','Gebetsanliegen',
    'Erhörte Gebete','Neues Gebetsanliegen',
    'Titel','Dein Gebet','Speichern',
    'Als erhört markieren','Wieder öffnen',
    'Löschen','Bearbeiten','Noch keine Gebete',
    'Zurück','Gebet wirklich löschen?'
  ],
  en: [
    'My Prayer Journal','Prayer requests',
    'Answered prayers','New prayer request',
    'Title','Your prayer','Save',
    'Mark as answered','Reopen',
    'Delete','Edit','No prayers yet',
    'Back','Delete this prayer?'
  ],
  ru: [
    'Мой молитвенный дневник','Молитвенные нужды',
    'Отвеченные молитвы','Новая молитва',
    'Название','Твоя молитва','Сохранить',
    'Молитва услышана','Открыть снова',
    'Удалить','Редактировать','Пока нет молитв',
    'Назад','Удалить молитву?'
  ],
  es: [
    'Mi diario de oración','Peticiones',
    'Oraciones respondidas','Nueva petición',
    'Título','Tu oración','Guardar',
    'Marcar como respondida','Reabrir',
    'Eliminar','Editar','Sin oraciones',
    'Volver','¿Eliminar oración?'
  ],
  fr: [
    'Mon journal de prière','Sujets de prière',
    'Prières exaucées','Nouvelle prière',
    'Titre','Ta prière','Enregistrer',
    'Marquer comme exaucée','Rouvrir',
    'Supprimer','Modifier','Aucune prière',
    'Retour','Supprimer cette prière ?'
  ],
  pt: [
    'Meu diário de oração','Pedidos de oração',
    'Orações respondidas','Novo pedido',
    'Título','Sua oração','Salvar',
    'Marcar como respondida','Reabrir',
    'Excluir','Editar','Nenhuma oração',
    'Voltar','Excluir esta oração?'
  ]
};

export function prayerJournal({
  root,
  lang = 'de',
  get,
  save,
  close
}) {
  const t = prayerLabels[lang] || prayerLabels.de;

  let answered = false;
  let editing = null;

  function element(tag,text) {
    const node = document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function button(text,action) {
    const b = element('button',text);

    b.type = 'button';
    b.onclick = action;

    b.style.cssText = `
      padding:12px;
      margin:4px;
      border:1px solid #665437;
      border-radius:12px;
      background:#202020;
      color:#e4c58c;
    `;

    return b;
  }

  function card() {
    const node = element('div');

    node.style.cssText = `
      background:#191919;
      border:1px solid #51432d;
      border-radius:16px;
      padding:16px;
      margin:12px 0;
    `;

    return node;
  }

  function prayers() {
    return get() || [];
  }

  async function commit(items) {
    try {
      await save(items);
      editing = null;
      render();
    } catch (error) {
      alert(error.message);
    }
  }

  function render() {
    root.replaceChildren();

    root.appendChild(
      button('← ' + t[12],close)
    );

    const heading = element('h1',t[0]);
    heading.style.color = '#c9a76a';

    root.appendChild(heading);

    const stats = card();

    stats.append(
      element('h3',t[1] + ': ' +
        prayers().filter(p => !p.answered).length),

      element('h3',t[2] + ': ' +
        prayers().filter(p => p.answered).length)
    );

    root.appendChild(stats);

    root.append(
      button(t[1],() => {
        answered = false;
        render();
      }),

      button(t[2],() => {
        answered = true;
        render();
      }),

      button('+ ' + t[3],() => {
        editing = {
          id:crypto.randomUUID(),
          title:'',
          note:'',
          answered:false,
          date:new Date().toISOString()
        };

        render();
      })
    );

    if (editing) {
      const form = card();

      const title = element('input');
      title.placeholder = t[4];
      title.value = editing.title;
      title.maxLength = 150;

      const note = element('textarea');
      note.placeholder = t[5];
      note.value = editing.note;
      note.rows = 6;
      note.maxLength = 10000;

      for (const input of [title,note]) {
        input.style.cssText = `
          width:100%;
          box-sizing:border-box;
          padding:14px;
          margin:8px 0;
          background:#101010;
          color:#f5f0e6;
          border:1px solid #665437;
          border-radius:10px;
          font-size:16px;
        `;
      }

      form.append(
        title,
        note,

        button(t[6],async () => {
          if (!title.value.trim()) return;

          const item = {
            ...editing,
            title:title.value.trim(),
            note:note.value.trim()
          };

          await commit([
            ...prayers().filter(p => p.id !== item.id),
            item
          ]);
        }),

        button(t[12],() => {
          editing = null;
          render();
        })
      );

      root.appendChild(form);
    }

    const items = prayers()
      .filter(p => Boolean(p.answered) === answered)
      .sort((a,b) => b.date.localeCompare(a.date));

    if (!items.length) {
      root.appendChild(element('p',t[11]));
    }

    for (const prayer of items) {
      const item = card();

      const title = element('h3',prayer.title);
      title.style.color = '#c9a76a';

      const date = element(
        'small',
        new Date(prayer.date).toLocaleDateString(lang)
      );

      const note = element('p',prayer.note);
      note.style.whiteSpace = 'pre-wrap';

      item.append(title,date,note);

      if (prayer.answeredAt) {
        item.appendChild(element(
          'small',
          '✓ ' + new Date(prayer.answeredAt)
            .toLocaleDateString(lang)
        ));
      }

      item.append(
        button(
          prayer.answered ? t[8] : '✓ ' + t[7],
          async () => {
            await commit(prayers().map(p =>
              p.id === prayer.id ? {
                ...p,
                answered:!p.answered,
                answeredAt:p.answered
                  ? null : new Date().toISOString()
              } : p
            ));
          }
        ),

        button(t[10],() => {
          editing = {...prayer};
          render();
        }),

        button(t[9],async () => {
          if (!confirm(t[13])) return;

          await commit(
            prayers().filter(p => p.id !== prayer.id)
          );
        })
      );

      root.appendChild(item);
    }
  }

  render();
}
