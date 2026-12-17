
// GraceFuel 93.0 - Training statistics

export function trainingStats({get,root}) {

const labels = {
  de: [
    'Trainingsübersicht','Letzte 7 Tage',
    'Letzte 30 Tage','Trainings',
    'Volumen','Persönliche Rekorde',
    'Bestgewicht','Wiederholungen',
    'Trainingsdetails','Keine Daten',
    'Letztes Training','Notizen',
    'Gewichtsentwicklung','Vorletztes Training'
  ],
  en: [
    'Workout overview','Last 7 days',
    'Last 30 days','Workouts',
    'Volume','Personal records',
    'Best weight','Repetitions',
    'Workout details','No data',
    'Last workout','Notes',
    'Weight progression','Previous workout'
  ],
  ru: [
    'Обзор тренировок','Последние 7 дней',
    'Последние 30 дней','Тренировки',
    'Объём','Личные рекорды',
    'Максимальный вес','Повторения',
    'Детали тренировки','Нет данных',
    'Последняя тренировка','Заметки',
    'Прогресс веса','Предыдущая тренировка'
  ],
  es: [
    'Resumen','Últimos 7 días',
    'Últimos 30 días','Entrenamientos',
    'Volumen','Récords personales',
    'Peso máximo','Repeticiones',
    'Detalles','Sin datos',
    'Último entrenamiento','Notas',
    'Progreso de peso','Entrenamiento anterior'
  ],
  fr: [
    'Résumé','7 derniers jours',
    '30 derniers jours','Séances',
    'Volume','Records personnels',
    'Poids maximal','Répétitions',
    'Détails','Aucune donnée',
    'Dernière séance','Notes',
    'Progression du poids','Séance précédente'
  ],
  pt: [
    'Resumo','Últimos 7 dias',
    'Últimos 30 dias','Treinos',
    'Volume','Recordes pessoais',
    'Peso máximo','Repetições',
    'Detalhes','Sem dados',
    'Último treino','Notas',
    'Progressão de peso','Treino anterior'
  ]
};

const t = i =>
  (labels[get().lang] || labels.en)[i];

const fmt = n =>
  Number(n).toLocaleString(get().lang,{
    maximumFractionDigits:2
  });

const history = () =>
  [...(get().training?.history || [])]
    .sort((a,b)=>b.end-a.end);

const sets = workout =>
  (workout.exercises || [])
    .flatMap(e=>e.sets || [])
    .filter(s=>s.done);

const volume = workout =>
  sets(workout).reduce(
    (a,s)=>a+Number(s.kg)*Number(s.reps),0
  );

function node(tag,text,className) {
  const el = document.createElement(tag);

  if (text != null) el.textContent = text;
  if (className) el.className = className;

  return el;
}

function card(title) {
  const el = node(
    'article',null,'gf-stats-card'
  );

  el.append(node('h3',title));

  return el;
}

function notes(parent,object) {
  if (!object.note?.trim()) return;

  parent.append(
    node(
      'p',
      t(11)+': '+object.note,
      'gf-history-note'
    )
  );
}

function period(days) {
  const start = new Date();

  start.setHours(0,0,0,0);
  start.setDate(start.getDate()-days+1);

  const workouts = history().filter(
    w=>w.end>=start.getTime() &&
       w.end<=Date.now()
  );

  const result = card(
    days===7?t(1):t(2)
  );

  result.append(
    node('p',t(3)+': '+workouts.length),
    node(
      'strong',
      fmt(workouts.reduce(
        (a,w)=>a+volume(w),0
      ))+' kg',
      'gf-stats-value'
    ),
    node('small',t(4))
  );

  return result;
}

function records() {
  const result = card(t(5));
  const map = new Map();

  for (const w of history()) {
    for (const e of w.exercises || []) {
      const completed = (e.sets || [])
        .filter(s=>s.done);

      if (!completed.length) continue;

      const key = e.name.trim().toLowerCase();

      const current = map.get(key) || {
        name:e.name,
        kg:0,
        reps:0
      };

      for (const s of completed) {
        if (
          s.kg>current.kg ||
          (s.kg===current.kg &&
           s.reps>current.reps)
        ) {
          current.kg = s.kg;
          current.reps = s.reps;
        }
      }

      map.set(key,current);
    }
  }

  for (const record of map.values()) {
    const row = node(
      'div',null,'gf-record-row'
    );

    row.append(
      node('strong',record.name),
      node(
        'span',
        fmt(record.kg)+' kg × '+record.reps
      )
    );

    result.append(row);
  }

  if (!map.size) {
    result.append(node('p',t(9)));
  }

  return result;
}

function workoutDetails(w) {
  const details = node('details');

  details.className = 'gf-workout-details';

  details.append(
    node(
      'summary',
      w.name+' · '+
      new Date(w.end).toLocaleDateString(
        get().lang
      )
    ),
    node('p',t(4)+': '+fmt(volume(w))+' kg')
  );

  notes(details,w);

  for (const e of w.exercises || []) {
    details.append(node('h4',e.name));

    notes(details,e);

    (e.sets || []).forEach((s,i)=>{
      const row = node('div');

      row.append(
        node(
          'p',
          (s.done?'✓ ':'○ ')+
          '#'+(i+1)+' · '+
          fmt(s.kg)+' kg × '+s.reps
        )
      );

      notes(row,s);
      details.append(row);
    });
  }

  return details;
}

function comparison() {
  const workouts = history();
  const result = card(t(10));
  const last = workouts[0];

  if (!last) {
    result.append(node('p',t(9)));
    return result;
  }

  result.append(
    node('h4',last.name),
    node(
      'strong',
      fmt(volume(last))+' kg',
      'gf-stats-value'
    )
  );

  const previous = workouts.slice(1).find(
    w=>w.planId===last.planId
  );

  if (previous) {
    const old = volume(previous);
    const diff = volume(last)-old;

    result.append(
      node(
        'p',
        t(13)+': '+fmt(old)+' kg'
      ),
      node(
        'strong',
        (diff>0?'+':'')+fmt(diff)+' kg'
      )
    );
  }

  return result;
}

function progression() {
  const result = card(t(12));
  const workouts = history();

  const names = [...new Set(
    workouts.flatMap(w=>
      (w.exercises || []).map(e=>e.name)
    )
  )];

  if (!names.length) {
    result.append(node('p',t(9)));
    return result;
  }

  const select = node('select');
  const chart = node('div');

  for (const name of names) {
    const option = node('option',name);
    option.value = name;
    select.append(option);
  }

  function draw() {
    chart.replaceChildren();

    const points = workouts
      .slice().reverse()
      .map(w=>{
        const completed = w.exercises
          .filter(e=>e.name===select.value)
          .flatMap(e=>e.sets || [])
          .filter(s=>s.done);

        if (!completed.length) return null;

        return {
          date:w.end,
          kg:Math.max(
            ...completed.map(s=>s.kg)
          )
        };
      })
      .filter(Boolean)
      .slice(-20);

    if (!points.length) {
      chart.append(node('p',t(9)));
      return;
    }

    const max = Math.max(
      1,...points.map(p=>p.kg)
    );

    for (const point of points) {
      const row = node(
        'div',null,'gf-progress-row'
      );

      const bar = node(
        'div',null,'gf-progress-track'
      );

      const fill = node(
        'div',null,'gf-progress-fill'
      );

      fill.style.width =
        (point.kg/max*100)+'%';

      bar.append(fill);

      row.append(
        node(
          'small',
          new Date(point.date)
            .toLocaleDateString(get().lang)
        ),
        bar,
        node('strong',fmt(point.kg)+' kg')
      );

      chart.append(row);
    }
  }

  select.onchange = draw;
  result.append(select,chart);
  draw();

  return result;
}

function enhance() {
  const r = root();

  if (
    !r ||
    r.querySelector('.gf-training-stats')
  ) return;

  const section = node(
    'section',null,'gf-training-stats'
  );

  section.append(
    node('h2',t(0)),
    period(7),
    period(30),
    comparison(),
    records(),
    progression()
  );

  const details = card(t(8));

  for (const w of history()) {
    details.append(workoutDetails(w));
  }

  if (!history().length) {
    details.append(node('p',t(9)));
  }

  section.append(details);
  r.append(section);
}

return {enhance};

}
