
export const dashboardText = {
  de: {
    slogan: "GOTT ZUERST. IMMER.",
    today: "Heute",
    nutrition: "Ernährung",
    faith: "Glaube",
    training: "Training",
    profile: "Profil",
    dailyVerse: "Dein täglicher Bibelimpuls",
    paraphrase: "Sinngemäß",
    addMeal: "Mahlzeit hinzufügen",
    bible: "Bibel lesen",
    share: "Teilen",
    saved: "Gespeichert",
    favorites: "Favoriten",
    of: "von",
    refs: [
      "Matthäus 6,11",
      "1. Timotheus 4,4–5",
      "Psalm 107,1"
    ]
  },
  en: {
    slogan: "GOD FIRST. ALWAYS.",
    today: "Today",
    nutrition: "Nutrition",
    faith: "Faith",
    training: "Training",
    profile: "Profile",
    dailyVerse: "Your daily Bible inspiration",
    paraphrase: "Paraphrase",
    addMeal: "Add meal",
    bible: "Read the Bible",
    share: "Share",
    saved: "Saved",
    favorites: "Favorites",
    of: "of",
    refs: [
      "Matthew 6:11",
      "1 Timothy 4:4–5",
      "Psalm 107:1"
    ]
  },
  ru: {
    slogan: "БОГ НА ПЕРВОМ МЕСТЕ. ВСЕГДА.",
    today: "Сегодня",
    nutrition: "Питание",
    faith: "Вера",
    training: "Тренировка",
    profile: "Профиль",
    dailyVerse: "Библейское вдохновение дня",
    paraphrase: "Пересказ",
    addMeal: "Добавить приём пищи",
    bible: "Читать Библию",
    share: "Поделиться",
    saved: "Сохранено",
    favorites: "Избранное",
    of: "из",
    refs: [
      "Матфея 6:11",
      "1 Тимофею 4:4–5",
      "Псалом 106:1 (107:1)"
    ]
  },
  es: {
    slogan: "DIOS PRIMERO. SIEMPRE.",
    today: "Hoy",
    nutrition: "Nutrición",
    faith: "Fe",
    training: "Entrenamiento",
    profile: "Perfil",
    dailyVerse: "Tu inspiración bíblica diaria",
    paraphrase: "Paráfrasis",
    addMeal: "Añadir comida",
    bible: "Leer la Biblia",
    share: "Compartir",
    saved: "Guardado",
    favorites: "Favoritos",
    of: "de",
    refs: [
      "Mateo 6:11",
      "1 Timoteo 4:4–5",
      "Salmos 107:1"
    ]
  },
  fr: {
    slogan: "DIEU D'ABORD. TOUJOURS.",
    today: "Aujourd’hui",
    nutrition: "Nutrition",
    faith: "Foi",
    training: "Entraînement",
    profile: "Profil",
    dailyVerse: "Ton inspiration biblique du jour",
    paraphrase: "Paraphrase",
    addMeal: "Ajouter un repas",
    bible: "Lire la Bible",
    share: "Partager",
    saved: "Enregistré",
    favorites: "Favoris",
    of: "sur",
    refs: [
      "Matthieu 6:11",
      "1 Timothée 4:4–5",
      "Psaume 107:1"
    ]
  },
  pt: {
    slogan: "DEUS PRIMEIRO. SEMPRE.",
    today: "Hoje",
    nutrition: "Nutrição",
    faith: "Fé",
    training: "Treino",
    profile: "Perfil",
    dailyVerse: "Sua inspiração bíblica diária",
    paraphrase: "Paráfrase",
    addMeal: "Adicionar refeição",
    bible: "Ler a Bíblia",
    share: "Compartilhar",
    saved: "Salvo",
    favorites: "Favoritos",
    of: "de",
    refs: [
      "Mateus 6:11",
      "1 Timóteo 4:4–5",
      "Salmos 107:1"
    ]
  }
};

const paths = {
  home: '<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>',
  food: '<path d="M3 3v7a4 4 0 0 0 8 0V3M7 3v18M20 3c-4 3-5 8-5 11h5M20 3v18"/>',
  bible: '<path d="M12 5c-3-3-7-3-10-2v16c4-1 7 0 10 2 3-2 6-3 10-2V3c-3-1-7-1-10 2zM12 5v16"/>',
  training: '<path d="M6 4v16M3 8v8M18 4v16M21 8v8M6 12h12"/>',
  profile: '<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4M9 14l6 4"/>'
};

export function icon(name) {
  return `<svg width="23" height="23"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true">
    ${paths[name] || ""}
  </svg>`;
}

export function navigation(lang, page) {
  const t = dashboardText[lang] || dashboardText.de;

  const items = [
    [0, "home", t.today],
    [1, "food", t.nutrition],
    [2, "bible", t.faith],
    [6, "training", t.training],
    [7, "profile", t.profile]
  ];

  return items.map(([id, symbol, label]) => {
    const active = page === id ||
      (id === 7 && [3, 4, 5].includes(page));

    return `<button type="button"
      data-page="${id}"
      class="${active ? "active" : ""}"
      ${active ? 'aria-current="page"' : ""}>
      ${icon(symbol)}
      ${label}
    </button>`;
  }).join("");
}

export function dailyCard(lang, index, verse, saved) {
  const t = dashboardText[lang] || dashboardText.de;

  return `
    <div class="faith-caption">
      ${t.dailyVerse.toUpperCase()}
    </div>

    <p>${verse}</p>

    <div class="faith-reference">
      ${t.refs[index]} · ${t.paraphrase}
    </div>

    <div class="faith-actions">
      <button type="button" id="favorite"
        aria-label="${t.favorites}"
        aria-pressed="${Boolean(saved)}">
        ${icon("bookmark")}
        ${saved ? "✓ " + t.saved : t.favorites}
      </button>

      <button type="button" id="shareVerse"
        aria-label="${t.share}">
        ${icon("share")}
        ${t.share}
      </button>
    </div>
  `;
}

export function dashboard({
  lang, goals, total, name, unit, date
}) {
  const t = dashboardText[lang] || dashboardText.de;
  const format = new Intl.NumberFormat(lang, {
    maximumFractionDigits: 1
  });

  const kcal = Math.max(0, total("kcal", date));
  const target = Number(goals.kcal) || 0;
  const percent = target > 0
    ? Math.min(100, kcal / target * 100)
    : 0;

  const macros = ["protein", "carbs", "fat"]
    .filter(k => Number(goals[k]) > 0);

  const other = Object.keys(goals)
    .filter(k =>
      !["kcal", "protein", "carbs", "fat"].includes(k)
      && Number(goals[k]) > 0
    );

  const goalKeys = ['kcal','protein','carbs','fat','sugar','fiber','water','salt','creatine'];
  const goalText = {
    de:['Ziele bearbeiten','Ziele speichern','Leer oder 0 = Ziel ausblenden'],
    en:['Edit goals','Save goals','Blank or 0 = hide goal'],
    ru:['Изменить цели','Сохранить цели','Пусто или 0 = скрыть цель'],
    es:['Editar objetivos','Guardar objetivos','Vacío o 0 = ocultar objetivo'],
    fr:['Modifier les objectifs','Enregistrer les objectifs','Vide ou 0 = masquer l’objectif'],
    pt:['Editar metas','Salvar metas','Vazio ou 0 = ocultar meta']
  }[lang] || ['Edit goals','Save goals','Blank or 0 = hide goal'];
  const goalEditor = `<details style="margin-top:12px">
    <summary style="cursor:pointer;color:var(--gold,#c9a76a)">${goalText[0]}</summary>
    <form id="goals" style="margin-top:12px">
      <p class="muted">${goalText[2]}</p>
      ${goalKeys.map(k=>`<label>${name(k)} (${unit(k)})<input type="number" name="${k}" min="0" step="any" value="${Number(goals[k])>0?Number(goals[k]):''}"></label>`).join('')}
      <input type="hidden" name="weight" value="${Number(goals.weight)||0}">
      <button type="submit" class="primary-action">${goalText[1]}</button>
    </form>
  </details>`;

  function metric(k) {
    const value = Math.max(0, total(k, date));
    const goal = Number(goals[k]);

    return `<div class="macro-item">
      <div class="macro-heading">
        <b>${name(k)}</b>
        <span>${format.format(value)} /
          ${format.format(goal)} ${unit(k)}</span>
      </div>
      <progress
        aria-label="${name(k)}"
        max="${goal}"
        value="${Math.min(value, goal)}">
      </progress>
    </div>`;
  }

  return `
    <div class="dashboard-card">
      <div class="dashboard-grid">
        ${target > 0 ? `<div class="calorie-ring"
          style="--progress:${percent}%">
          <div class="calorie-content">
            <strong>${format.format(kcal)}</strong>
            <small>
              ${target > 0
                ? t.of + " " + format.format(target)
                : ""}
              kcal
            </small>
          </div>
        </div>` : ""}

        <div>
          ${macros.map(metric).join("")}
        </div>
      </div>

      <button type="button"
        class="primary-action" data-page="1">
        + ${t.addMeal}
      </button>
      ${goalEditor}
    </div>

    ${other.length ? `
      <div class="dashboard-card">
        ${other.map(metric).join("")}
      </div>
    ` : ""}
  `;
}
