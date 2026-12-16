
const scannerLabels = {
  de: [
    'Barcode scannen',
    'Halte den Barcode in den markierten Bereich.',
    'Abbrechen',
    'Kamera wird gestartet …',
    'Kamera konnte nicht geöffnet werden.',
    'Barcode manuell eingeben',
    'Suchen'
  ],
  en: [
    'Scan barcode',
    'Place the barcode inside the marked area.',
    'Cancel',
    'Starting camera …',
    'Unable to open camera.',
    'Enter barcode manually',
    'Search'
  ],
  ru: [
    'Сканировать штрихкод',
    'Поместите штрихкод в рамку.',
    'Отмена',
    'Запуск камеры …',
    'Не удалось открыть камеру.',
    'Ввести штрихкод вручную',
    'Поиск'
  ],
  es: [
    'Escanear código',
    'Coloca el código dentro del marco.',
    'Cancelar',
    'Iniciando cámara …',
    'No se pudo abrir la cámara.',
    'Introducir código manualmente',
    'Buscar'
  ],
  fr: [
    'Scanner le code-barres',
    'Placez le code dans le cadre.',
    'Annuler',
    'Démarrage de la caméra …',
    'Impossible d’ouvrir la caméra.',
    'Saisir le code manuellement',
    'Rechercher'
  ],
  pt: [
    'Escanear código de barras',
    'Coloque o código dentro da moldura.',
    'Cancelar',
    'Iniciando câmera …',
    'Não foi possível abrir a câmera.',
    'Inserir código manualmente',
    'Pesquisar'
  ]
};

let activeScanner = null;

export function closeBarcodeScanner() {
  if (activeScanner) {
    activeScanner();
  }
}

export function validBarcode(value) {
  const code = String(value).trim();

  if (
    !/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/
      .test(code)
  ) return false;

  let sum = 0;
  let weight = 3;

  for (let i = code.length - 2; i >= 0; i--) {
    sum += Number(code[i]) * weight;
    weight = weight === 3 ? 1 : 3;
  }

  return (10 - sum % 10) % 10 ===
    Number(code.at(-1));
}

export function openBarcodeScanner({
  lang = 'de',
  onResult,
  onClose = () => {},
  valid = () => true
}) {
  closeBarcodeScanner();

  const t =
    scannerLabels[lang] ||
    scannerLabels.de;

  let closed = false;
  let controls = null;
  let stream = null;

  const overlay = document.createElement('div');

  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', t[0]);

  overlay.style.cssText = `
    position:fixed;
    inset:0;
    z-index:99999;
    background:#101010;
    color:#f5f0e6;
    overflow:auto;
    padding:24px;
    padding-top:max(24px,env(safe-area-inset-top));
    box-sizing:border-box;
  `;

  function element(tag, text) {
    const node = document.createElement(tag);

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function button(text, action) {
    const b = element('button', text);

    b.type = 'button';

    b.style.cssText = `
      width:100%;
      padding:15px;
      margin:8px 0;
      border:1px solid #c9a76a;
      border-radius:12px;
      background:#c9a76a;
      color:#101010;
      font-size:16px;
      font-weight:600;
    `;

    b.onclick = action;

    return b;
  }

  const title = element('h2', t[0]);
  title.style.color = '#c9a76a';

  const hint = element('p', t[1]);

  const status = element('p', t[3]);
  status.style.color = '#c9a76a';

  const frame = element('div');

  frame.style.cssText = `
    position:relative;
    width:100%;
    max-width:600px;
    margin:20px auto;
    aspect-ratio:4/3;
    background:#000;
    overflow:hidden;
    border-radius:20px;
    border:1px solid #51432d;
  `;

  const video = element('video');

  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;

  video.setAttribute('playsinline', '');

  video.style.cssText = `
    width:100%;
    height:100%;
    object-fit:cover;
  `;

  const marker = element('div');

  marker.style.cssText = `
    position:absolute;
    left:10%;
    right:10%;
    top:32%;
    bottom:32%;
    border:2px solid #c9a76a;
    border-radius:12px;
    pointer-events:none;
  `;

  const line = element('div');

  line.style.cssText = `
    position:absolute;
    top:50%;
    left:5%;
    right:5%;
    height:2px;
    background:#c9a76a;
  `;

  marker.append(line);
  frame.append(video, marker);

  const manual = element('input');

  manual.type = 'text';
  manual.inputMode = 'numeric';
  manual.maxLength = 14;
  manual.placeholder = t[5];
  manual.setAttribute('aria-label', t[5]);

  manual.style.cssText = `
    width:100%;
    box-sizing:border-box;
    background:#202020;
    color:#f5f0e6;
    padding:15px;
    border:1px solid #665437;
    border-radius:12px;
    font-size:16px;
  `;

  function stopCamera() {
    try {
      controls?.stop();
    } catch {}

    try {
      stream?.getTracks()
        .forEach(track => track.stop());
    } catch {}

    try {
      video.srcObject?.getTracks()
        .forEach(track => track.stop());
    } catch {}

    video.pause();
    video.srcObject = null;
  }

  function close(notify = true) {
    if (closed) return;

    closed = true;

    stopCamera();

    document.removeEventListener(
      'visibilitychange',
      visibilityChanged
    );

    window.removeEventListener(
      'pagehide',
      pageHidden
    );

    overlay.remove();

    if (activeScanner === close) {
      activeScanner = null;
    }

    if (notify) onClose();
  }

  function visibilityChanged() {
    if (document.hidden) close();
  }

  function pageHidden() {
    close();
  }

  function finish(code) {
    if (closed) return;

    if (!valid()) {
      close(false);
      return;
    }

    if (!validBarcode(code)) return;

    close(false);

    onResult(String(code).trim());
  }

  const manualButton = button(t[6], () => {
    if (!validBarcode(manual.value)) {
      manual.setCustomValidity(
        'Invalid barcode / EAN / UPC'
      );

      manual.reportValidity();
      return;
    }

    manual.setCustomValidity('');
    finish(manual.value);
  });

  manual.oninput = () => {
    manual.setCustomValidity('');
  };

  overlay.append(
    title,
    hint,
    frame,
    status,
    manual,
    manualButton,
    button(t[2], () => close())
  );

  document.body.append(overlay);

  activeScanner = close;

  document.addEventListener(
    'visibilitychange',
    visibilityChanged
  );

  window.addEventListener(
    'pagehide',
    pageHidden
  );

  async function startCamera() {
    try {
      if (
        !window.isSecureContext ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        throw Error('Camera unavailable');
      }

      stream =
        await navigator.mediaDevices.getUserMedia({
          audio: false,

          video: {
            facingMode: {
              ideal: 'environment'
            },

            width: {
              ideal: 1280
            },

            height: {
              ideal: 720
            }
          }
        });

      if (closed || !valid()) {
        stopCamera();
        close(false);
        return;
      }

      const {
        BrowserMultiFormatReader
      } = await import(
        'https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm'
      );

      if (closed || !valid()) {
        stopCamera();
        close(false);
        return;
      }

      const reader =
        new BrowserMultiFormatReader();

      controls = await reader.decodeFromStream(
        stream,
        video,
        result => {
          if (closed) return;

          if (!valid()) {
            close(false);
            return;
          }

          if (result) {
            finish(result.getText());
          }
        }
      );

      if (closed || !valid()) {
        stopCamera();
        close(false);
        return;
      }

      status.textContent = '';

    } catch (error) {
      stopCamera();

      if (!closed) {
        status.textContent = t[4];
        console.error(error);
      }
    }
  }

  startCamera();

  return close;
}
