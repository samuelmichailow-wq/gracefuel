
// GraceFuel 92.1 - Workout extras

export function trainingExtras({
  get, save, root
}) {

const translations = {
  de: [
    'Satznotiz', 'Übungsnotiz',
    'Trainingsnotiz', 'Musik & Motivation',
    'Playlist-Link', 'Musik öffnen',
    'Pause', 'Fortsetzen',
    'Bibel lesen', 'Motivation anzeigen',
    'Tonsignal', 'Vibration'
  ],
  en: [
    'Set note', 'Exercise note',
    'Workout note', 'Music & motivation',
    'Playlist link', 'Open music',
    'Pause', 'Resume',
    'Read the Bible', 'Show motivation',
    'Sound', 'Vibration'
  ],
  ru: [
    'Заметка к подходу', 'Заметка к упражнению',
    'Заметка к тренировке', 'Музыка и мотивация',
    'Ссылка на плейлист', 'Открыть музыку',
    'Пауза', 'Продолжить',
    'Читать Библию', 'Показать мотивацию',
    'Звук', 'Вибрация'
  ],
  es: [
    'Nota de serie', 'Nota de ejercicio',
    'Nota de entrenamiento', 'Música y motivación',
    'Enlace de playlist', 'Abrir música',
    'Pausa', 'Continuar',
    'Leer la Biblia', 'Mostrar motivación',
    'Sonido', 'Vibración'
  ],
  fr: [
    'Note de série', 'Note d’exercice',
    'Note de séance', 'Musique et motivation',
    'Lien de playlist', 'Ouvrir la musique',
    'Pause', 'Reprendre',
    'Lire la Bible', 'Afficher la motivation',
    'Son', 'Vibration'
  ],
  pt: [
    'Nota da série', 'Nota do exercício',
    'Nota do treino', 'Música e motivação',
    'Link da playlist', 'Abrir música',
    'Pausa', 'Continuar',
    'Ler a Bíblia', 'Mostrar motivação',
    'Som', 'Vibração'
  ]
};

const t = i =>
  (translations[get().lang] ||
   translations.en)[i];

const active = () =>
  get().training?.active;

const settings = () =>
  get().training.extras ??= {
    playlist: '',
    motivation: true,
    sound: true,
    vibration: true
  };

let audio = null;
let previous = null;
let previousState = null;
let observedRoot = null;

const references = [
  'Philippians 4:13',
  'Isaiah 40:31',
  'Colossians 3:23',
  '1 Corinthians 9:24–27',
  'Psalm 18:32',
  '2 Timothy 1:7',
  'Hebrews 12:1–2'
];

function unlockAudio() {
  try {
    const Audio =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!Audio) return;

    audio ??= new Audio();

    if (audio.state === 'suspended') {
      audio.resume().catch(()=>{});
    }
  } catch {}
}

function signal() {
  const options = settings();

  if (options.vibration) {
    navigator.vibrate?.([200,100,200]);
  }

  if (!options.sound || !audio) return;

  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 880;

    gain.gain.setValueAtTime(
      0.12,audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,audio.currentTime+0.7
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime+0.7);
  } catch {}
}

function button(label, action) {
  const b = document.createElement('button');

  b.type = 'button';
  b.textContent = label;
  b.onclick = action;

  return b;
}

function note(label, object, key) {
  const area = document.createElement('textarea');
  const wrapper = document.createElement('label');
  const state = get();

  wrapper.className = 'gf-training-note';

  area.placeholder = label;
  area.value = object[key] || '';
  area.maxLength = 1000;
  area.rows = 2;

  area.addEventListener('change',()=>{
    if (get() !== state) return;

    object[key] = area.value;
    save();
  });

  wrapper.append(area);

  return wrapper;
}

function validMusicLink(value) {
  try {
    const url = new URL(value);

    return url.protocol === 'https:' &&
      [
        'open.spotify.com',
        'music.apple.com'
      ].includes(url.hostname);
  } catch {
    return false;
  }
}

function checkbox(label,key) {
  const wrapper = document.createElement('label');
  const input = document.createElement('input');
  const state = get();

  input.type = 'checkbox';
  input.checked = Boolean(settings()[key]);

  input.onchange = () => {
    if (get() !== state) return;

    settings()[key] = input.checked;
    save();
  };

  wrapper.append(input,' '+label);

  return wrapper;
}

function musicCard() {
  const card = document.createElement('article');
  const heading = document.createElement('h3');
  const input = document.createElement('input');
  const state = get();

  card.className = 'gf-training-extras';
  heading.textContent = t(3);

  input.type = 'url';
  input.placeholder = t(4);
  input.value = settings().playlist || '';

  input.onchange = () => {
    if (get() !== state) return;

    const value = input.value.trim();

    if (value && !validMusicLink(value)) {
      input.value = settings().playlist || '';
      return;
    }

    settings().playlist = value;
    save();
  };

  const open = button(t(5),()=>{
    const url = settings().playlist;

    if (validMusicLink(url)) {
      window.open(
        url,'_blank','noopener,noreferrer'
      );
    }
  });

  card.append(
    heading,input,open,
    checkbox(t(9),'motivation'),
    checkbox(t(10),'sound'),
    checkbox(t(11),'vibration')
  );

  return card;
}

function timerExtras(timer,w) {
  const state = get();
  const controls = document.createElement('div');
  const motivation = document.createElement('div');

  controls.className = 'gf-timer-controls';
  motivation.className = 'gf-workout-motivation';

  function adjust(seconds) {
    if (get()!==state || active()!==w) return;

    if (w.pausedRemaining != null) {
      w.pausedRemaining = Math.max(
        0,w.pausedRemaining+seconds*1000
      );
    } else {
      w.until = Math.max(
        Date.now(),
        Math.max(Date.now(),w.until||0)
          +seconds*1000
      );
    }

    save();
    tick();
  }

  const pause = button(
    w.pausedRemaining != null ? t(7) : t(6),
    ()=>{
      if (get()!==state || active()!==w) return;

      if (w.pausedRemaining != null) {
        w.until = Date.now()+w.pausedRemaining;
        delete w.pausedRemaining;
      } else {
        const remaining = Math.max(
          0,(w.until||0)-Date.now()
        );

        if (!remaining) return;

        w.pausedRemaining = remaining;
        w.until = 0;
      }

      pause.textContent =
        w.pausedRemaining != null
          ? t(7) : t(6);

      previous = null;
      save();
      tick();
    }
  );

  controls.append(
    button('−30 s',()=>adjust(-30)),
    pause,
    button('+30 s',()=>adjust(30))
  );

  const motto = document.createElement('strong');
  motto.textContent = 'GOD FIRST. ALWAYS.';

  const reference = document.createElement('p');

  reference.textContent = references[
    Math.floor(Date.now()/86400000)
      %references.length
  ];

  const link = document.createElement('a');

  link.href = 'https://www.bible.com/';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = t(8);

  motivation.append(motto,reference,link);

  timer.after(controls,motivation);
}

function tick() {
  const r = root();
  const w = active();
  const state = get();

  if (previousState !== state) {
    previous = null;
    previousState = state;
  }

  if (!w) {
    previous = null;
    return;
  }

  const paused = w.pausedRemaining != null;

  const remaining = Math.max(
    0,
    paused
      ? w.pausedRemaining
      : (w.until||0)-Date.now()
  );

  const clock = r?.querySelector('#tr-clock');

  if (clock && paused) {
    const seconds = Math.ceil(remaining/1000);

    clock.textContent =
      String(Math.floor(seconds/60))
        .padStart(2,'0') +
      ':' +
      String(seconds%60).padStart(2,'0');

    clock.classList.remove('tr-ready');
  }

  const motivation = r?.querySelector(
    '.gf-workout-motivation'
  );

  if (motivation) {
    motivation.hidden =
      !settings().motivation ||
      remaining<=0;
  }

  if (
    !paused &&
    previous?.id===w.id &&
    previous.until===w.until &&
    previous.remaining>0 &&
    remaining===0
  ) {
    signal();
  }

  previous = {
    id:w.id,
    until:w.until,
    remaining
  };
}

function enhance() {
  const r = root();
  const w = active();

  if (!r) return;

  if (observedRoot !== r) {
    observer.disconnect();

    observer.observe(r,{
      childList:true
    });

    observedRoot = r;
  }

  if (!get().training) return;

  if (!r.querySelector('.gf-training-extras')) {
    r.append(musicCard());
  }

  const timer = r.querySelector('.tr-timer');

  if (
    w && timer &&
    !r.querySelector('.gf-timer-controls')
  ) {
    timerExtras(timer,w);

    timer.parentElement.append(
      note(t(2),w,'note')
    );

    w.exercises.forEach((exercise,i)=>{
      const rows = r.querySelectorAll(
        `[data-set^="${i},"][data-set$=",kg"]`
      );

      const article = rows[0]?.closest('article');

      if (article) {
        article.append(
          note(t(1),exercise,'note')
        );
      }

      rows.forEach((input,j)=>{
        const row = input.closest('.tr-set');
        const set = exercise.sets[j];

        if (row && set) {
          row.after(note(t(0),set,'note'));
        }
      });
    });
  }

  tick();
}

const observer = new MutationObserver(enhance);

document.addEventListener('click',e=>{
  if (!root()?.contains(e.target)) return;

  unlockAudio();

  const w = active();

  const action = e.target.closest(
    '[data-tr]'
  )?.dataset.tr;

  if (
    w &&
    (action==='rest' || action==='skip')
  ) {
    delete w.pausedRemaining;
    previous = null;
  }
},true);

document.addEventListener('change',e=>{
  const w = active();

  if (
    w &&
    root()?.contains(e.target) &&
    e.target.dataset.set?.endsWith(',done') &&
    e.target.checked
  ) {
    delete w.pausedRemaining;
    previous = null;
  }
},true);

setInterval(()=>{
  if (root()) enhance();
  tick();
},250);

return {enhance};

}

// GraceFuel 92.2 - Sound test

const trainingExtras92 = trainingExtras;

trainingExtras = function(options) {
  const original = trainingExtras92(options);

  let audioContext = null;

  async function playSignal() {
    try {
      const Audio = window.AudioContext ||
        window.webkitAudioContext;

      audioContext ??= new Audio();

      await audioContext.resume();

      const start = audioContext.currentTime;

      for (let i = 0; i < 3; i++) {
        const oscillator =
          audioContext.createOscillator();

        const gain =
          audioContext.createGain();

        const time = start + i * 0.35;

        oscillator.type = 'sine';
        oscillator.frequency.value = 950;

        gain.gain.setValueAtTime(0.5,time);

        gain.gain.exponentialRampToValueAtTime(
          0.001,time + 0.25
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(time);
        oscillator.stop(time + 0.3);
      }
    } catch (error) {
      alert(error.message);
    }
  }

  function enhanceSound() {
    const card = options.root()?.querySelector(
      '.gf-training-extras'
    );

    if (!card || card.querySelector(
      '.gf-sound-test'
    )) return;

    const button = document.createElement('button');

    const labels = {
      de: '🔊 Signalton testen',
      en: '🔊 Test sound',
      ru: '🔊 Проверить звук',
      es: '🔊 Probar sonido',
      fr: '🔊 Tester le son',
      pt: '🔊 Testar som'
    };

    button.type = 'button';
    button.className = 'gf-sound-test';

    button.textContent =
      labels[options.get().lang] || labels.en;

    button.onclick = playSignal;

    card.append(button);
  }

  setInterval(enhanceSound,500);

  return original;
};

// GraceFuel 94.1 - Simplified training settings

const trainingExtras922 = trainingExtras;

trainingExtras = function(options) {

  const original = trainingExtras922(options);

  const headings = {
    de:'Trainingseinstellungen',
    en:'Workout settings',
    ru:'Настройки тренировки',
    es:'Ajustes de entrenamiento',
    fr:'Paramètres d’entraînement',
    pt:'Configurações de treino'
  };

  function simplify() {

    const card = options.root()?.querySelector(
      '.gf-training-extras'
    );

    if (!card) return;

    card.querySelectorAll(
      'input[type="url"], button'
    ).forEach(element=>element.remove());

    const heading = card.querySelector('h3');

    const title =
      headings[options.get().lang] ||
      headings.en;

    if (heading && heading.textContent!==title) {
      heading.textContent = title;
    }
  }

  setInterval(simplify,250);

  return {
    ...original,

    enhance() {
      original.enhance();
      simplify();
    }
  };
};
