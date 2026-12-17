
import {
  statisticMetrics,
  statisticUnits,
  statisticLabels,
  statisticMetricLabels,
  calculateStatistics
} from './nutrition-stats.js';

// GraceFuel Version 89

const extraLabels = {
  de: ['Niedrigster Wert', 'Höchster Wert', 'Letzter Wert', 'Verlauf', 'Nur erfasste Werte werden berücksichtigt.'],
  en: ['Lowest value', 'Highest value', 'Latest value', 'History', 'Only recorded values are included.'],
  ru: ['Минимум', 'Максимум', 'Последнее значение', 'Динамика', 'Учитываются только записанные значения.'],
  es: ['Valor mínimo', 'Valor máximo', 'Último valor', 'Historial', 'Solo se incluyen valores registrados.'],
  fr: ['Valeur minimale', 'Valeur maximale', 'Dernière valeur', 'Historique', 'Seules les valeurs enregistrées sont incluses.'],
  pt: ['Valor mínimo', 'Valor máximo', 'Último valor', 'Histórico', 'Apenas valores registrados são considerados.']
};

export function nutritionStatsUI({
  root,
  lang = 'de',
  get,
  valid = () => true
}) {
  const t = statisticLabels[lang] ||
    statisticLabels.de;

  const m = statisticMetricLabels[lang] ||
    statisticMetricLabels.de;

  const x = extraLabels[lang] ||
    extraLabels.de;

  let period = 7;
  let metric = 'protein';

  const alive = () =>
    root.isConnected && valid();

  function el(tag, text) {
    const node =
      document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function card() {
    const box = el('div');

    box.style.cssText = `
      padding:16px;
      margin:12px 0;
      border:1px solid #51432d;
      border-radius:16px;
      background:#191919;
    `;

    return box;
  }

  function button(text, selected, action) {
    const b = el('button', text);

    b.type = 'button';

    b.style.cssText = `
      flex:1;
      padding:12px 6px;
      border:1px solid #665437;
      border-radius:10px;
      background:${selected
        ? '#c9a76a'
        : '#202020'};
      color:${selected
        ? '#101010'
        : '#e4c58c'};
      font-size:14px;
    `;

    b.onclick = () => {
      if (alive()) action();
    };

    return b;
  }

  function format(value) {
    if (
      value === null ||
      !Number.isFinite(value)
    ) return '—';

    return new Intl.NumberFormat(
      lang,
      {
        maximumFractionDigits: 2
      }
    ).format(value);
  }

  function valueText(value) {
    return format(value) +
      ' ' + statisticUnits[metric];
  }

  function statCard(label, value) {
    const box = card();

    box.style.margin = '0';

    const title = el('small', label);
    const number = el('h3', value);

    title.style.color = '#bcb6aa';

    number.style.cssText = `
      color:#c9a76a;
      margin:8px 0 0;
      overflow-wrap:anywhere;
    `;

    box.append(title, number);

    return box;
  }

  function grid() {
    const box = el('div');

    box.style.cssText = `
      display:grid;
      grid-template-columns:
        repeat(2,minmax(0,1fr));
      gap:10px;
      margin:12px 0;
    `;

    return box;
  }

  function svgEl(tag, attrs = {}) {
    const node =
      document.createElementNS(
        'http://www.w3.org/2000/svg',
        tag
      );

    for (
      const [key, value]
      of Object.entries(attrs)
    ) {
      node.setAttribute(
        key,
        String(value)
      );
    }

    return node;
  }

  function chart(stats) {
    const box = card();

    box.append(
      el(
        'h3',
        m[statisticMetrics.indexOf(metric)] +
        ' · ' + x[3]
      )
    );

    if (!stats.recordedDays) {
      box.append(el('p', t[8]));
      return box;
    }

    const width = 340;
    const height = 220;

    const left = 48;
    const right = 12;
    const top = 18;
    const bottom = 178;

    const plotWidth =
      width - left - right;

    const plotHeight =
      bottom - top;

    const points = stats.points;

    const isWeight =
      metric === 'weight';

    const min = isWeight
      ? Math.max(
          0,
          stats.minimum -
          Math.max(
            0.5,
            (stats.maximum -
              stats.minimum) * 0.2
          )
        )
      : 0;

    const max = isWeight
      ? stats.maximum +
        Math.max(
          0.5,
          (stats.maximum -
            stats.minimum) * 0.2
        )
      : Math.max(
          1,
          stats.maximum || 0,
          stats.goal || 0
        ) * 1.15;

    const range = max - min;

    const svg = svgEl('svg', {
      viewBox:
        `0 0 ${width} ${height}`,
      width: '100%',
      role: 'img',
      'aria-label':
        m[statisticMetrics.indexOf(metric)]
    });

    const y = value =>
      bottom -
      ((value - min) / range) *
      plotHeight;

    const step =
      plotWidth / points.length;

    const pointX = index =>
      left + step * (index + 0.5);

    for (let i = 0; i <= 4; i++) {
      const value =
        min + range * i / 4;

      const pos = y(value);

      svg.append(
        svgEl('line', {
          x1: left,
          x2: width - right,
          y1: pos,
          y2: pos,
          stroke: '#383838',
          'stroke-dasharray': '3 4'
        })
      );

      const label = svgEl('text', {
        x: left - 6,
        y: pos + 3,
        fill: '#bcb6aa',
        'font-size': 9,
        'text-anchor': 'end'
      });

      label.textContent =
        format(value);

      svg.append(label);
    }

    if (
      !isWeight &&
      stats.goal !== null
    ) {
      svg.append(
        svgEl('line', {
          x1: left,
          x2: width - right,
          y1: y(stats.goal),
          y2: y(stats.goal),
          stroke: '#f5e1b8',
          'stroke-width': 1.5,
          'stroke-dasharray': '5 4'
        })
      );
    }

    let previous = null;

    points.forEach((point, index) => {
      const px = pointX(index);

      const known =
        typeof point.value === 'number' &&
        Number.isFinite(point.value) &&
        point.value >= 0 &&
        (!isWeight || point.value > 0);

      if (known) {
        const py = y(point.value);

        let mark;

        if (isWeight) {
          if (previous !== null) {
            svg.append(
              svgEl('line', {
                x1: previous.x,
                y1: previous.y,
                x2: px,
                y2: py,
                stroke: '#c9a76a',
                'stroke-width': 2
              })
            );
          }

          mark = svgEl('circle', {
            cx: px,
            cy: py,
            r: 3.5,
            fill: '#c9a76a'
          });

          previous = {
            x: px,
            y: py
          };

        } else {
          const barWidth =
            Math.min(34, step * 0.7);

          mark = svgEl('rect', {
            x: px - barWidth / 2,
            y: Math.min(py, bottom - 2),
            width: barWidth,
            height: Math.max(
              2,
              bottom - py
            ),
            rx: 2,
            fill: '#c9a76a'
          });
        }

        const title = svgEl('title');

        title.textContent =
          point.date + ': ' +
          valueText(point.value);

        mark.append(title);

        svg.append(mark);

      } else {
        previous = null;

        const missing = svgEl('text', {
          x: px,
          y: bottom - 4,
          fill: '#777777',
          'font-size': 9,
          'text-anchor': 'middle'
        });

        missing.textContent = '—';

        svg.append(missing);
      }

      if (
        points.length <= 7 ||
        index === 0 ||
        index === points.length - 1 ||
        index % 7 === 0
      ) {
        const label = svgEl('text', {
          x: px,
          y: bottom + 18,
          fill: '#bcb6aa',
          'font-size': 9,
          'text-anchor': 'middle'
        });

        const date = new Date(
          point.date + 'T12:00:00'
        );

        label.textContent =
          new Intl.DateTimeFormat(
            lang,
            {
              day: 'numeric',
              month: 'numeric'
            }
          ).format(date);

        svg.append(label);
      }
    });

    box.append(svg);

    if (
      !isWeight &&
      stats.goal !== null
    ) {
      box.append(
        el(
          'small',
          '┄ ' + t[5] + ': ' +
          valueText(stats.goal)
        )
      );
    }

    return box;
  }

  function render() {
    if (!alive()) return;

    root.replaceChildren();

    const heading = el('h2', t[0]);

    heading.style.color = '#c9a76a';

    root.append(heading);

    const periods = el('div');

    periods.style.cssText = `
      display:flex;
      gap:6px;
      margin:12px 0;
    `;

    [1, 7, 30].forEach((days, index) => {
      periods.append(
        button(
          t[index + 1],
          period === days,
          () => {
            period = days;
            render();
          }
        )
      );
    });

    root.append(periods);

    const select = el('select');

    select.style.cssText = `
      width:100%;
      padding:14px;
      border:1px solid #665437;
      border-radius:12px;
      background:#191919;
      color:#e4c58c;
      font-size:16px;
    `;

    statisticMetrics.forEach(
      (key, index) => {
        const option = el(
          'option',
          m[index]
        );

        option.value = key;

        select.append(option);
      }
    );

    select.value = metric;

    select.onchange = () => {
      if (!alive()) return;

      metric = select.value;

      render();
    };

    root.append(select);

    const state = get() || {};

    const stats = calculateStatistics(
      state.entries || [],
      metric,
      period,
      state.goals?.[metric] ?? null
    );

    const overview = grid();

    overview.append(
      statCard(
        t[4],
        valueText(stats.average)
      ),

      statCard(
        t[6],
        stats.recordedDays +
        ' / ' + period
      ),

      statCard(
        x[0],
        valueText(stats.minimum)
      ),

      statCard(
        x[1],
        valueText(stats.maximum)
      ),

      statCard(
        x[2],
        valueText(stats.latest)
      )
    );

    if (metric === 'weight') {
      overview.append(
        statCard(
          t[9],
          valueText(stats.weightChange)
        )
      );

    } else {
      overview.append(
        statCard(
          t[5],
          valueText(stats.goal)
        )
      );
    }

    root.append(
      overview,
      chart(stats)
    );

    if (stats.goalReached !== null) {
      const goalBox = card();

      const percentage =
        stats.recordedDays

          ? Math.round(
              stats.goalReached /
              stats.recordedDays * 100
            )

          : 0;

      goalBox.append(
        el('h3', t[7]),

        el(
          'p',
          stats.goalReached +
          ' / ' +
          stats.recordedDays
        )
      );

      if (stats.recordedDays) {
        const track = el('div');

        track.style.cssText = `
          height:9px;
          border-radius:20px;
          background:#333333;
          overflow:hidden;
        `;

        const fill = el('div');

        fill.style.cssText = `
          height:100%;
          width:${percentage}%;
          background:#c9a76a;
          border-radius:20px;
        `;

        track.append(fill);

        goalBox.append(
          track,
          el('p', percentage + '%')
        );
      }

      root.append(goalBox);
    }

    const note = el('small', x[4]);

    note.style.color = '#999999';

    root.append(note);
  }

  render();

  return {
    refresh: render
  };
}
