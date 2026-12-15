const raiz = document.getElementById('cc-app');
const t = JSON.parse(raiz.dataset.i18n);

const canvas = document.getElementById('cc-color-wheel');
const ctx = canvas.getContext('2d');
const inputHex = document.getElementById('cc-base-hex');
const activeHarmonyNameEl = document.getElementById('cc-active-harmony-name');
const rangeHue = document.getElementById('cc-range-hue');
const rangeSat = document.getElementById('cc-range-saturation');
const rangeLight = document.getElementById('cc-range-lightness');
const valHue = document.getElementById('cc-val-hue');
const valSat = document.getElementById('cc-val-saturation');
const valLight = document.getElementById('cc-val-lightness');
const paletteOutput = document.getElementById('cc-palette-output');
const btnCopy = document.getElementById('cc-copy-palette');
const btnRandom = document.getElementById('cc-random-btn');

const harmonyButtonsMap = {
  custom: document.getElementById('cc-harmony-custom-btn'),
  analogous: document.getElementById('cc-harmony-analogous-btn'),
  monochromatic: document.getElementById('cc-harmony-monochromatic-btn'),
  triad: document.getElementById('cc-harmony-triad-btn'),
  complementary: document.getElementById('cc-harmony-complementary-btn'),
  'split-complementary': document.getElementById('cc-harmony-split-complementary-btn'),
  square: document.getElementById('cc-harmony-square-btn'),
  compound: document.getElementById('cc-harmony-compound-btn'),
  shades: document.getElementById('cc-harmony-shades-btn')
};

let activeHarmony = 'complementary';
let baseH = 204;
let baseS = 70;
let baseL = 53;
let currentPalette = [];
let isDragging = false;
let draggedMarkerIndex = null;

function setHarmony(harmonyKey) {
  const btn = harmonyButtonsMap[harmonyKey];
  if (!btn) return;
  activeHarmony = harmonyKey;

  const harmonyName = btn.getAttribute('data-name') || harmonyKey;
  activeHarmonyNameEl.textContent = harmonyName;

  Object.keys(harmonyButtonsMap).forEach((key) => {
    const b = harmonyButtonsMap[key];
    const isActive = key === harmonyKey;
    if (isActive) {
      b.classList.add('cc-active');
      b.setAttribute('aria-pressed', 'true');
    } else {
      b.classList.remove('cc-active');
      b.setAttribute('aria-pressed', 'false');
    }
  });

  calculatePalette();
}

Object.keys(harmonyButtonsMap).forEach((key) => {
  harmonyButtonsMap[key].addEventListener('click', () => {
    setHarmony(key);
  });
});

function drawColorWheel() {
  const width = canvas.width;
  const height = canvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const radius = cx - 20;

  ctx.clearRect(0, 0, width, height);

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= radius) {
        let angle = Math.atan2(dy, dx) * (180 / Math.PI);
        if (angle < 0) angle += 360;

        const hue = angle;
        const sat = (distance / radius) * 100;
        const light = baseL;

        const rgb = hslToRgb(hue / 360, sat / 100, light / 100);
        const index = (y * width + x) * 4;

        data[index] = rgb[0];
        data[index + 1] = rgb[1];
        data[index + 2] = rgb[2];
        data[index + 3] = 255;
      } else if (distance < radius + 1.5) {
        const alpha = Math.max(0, Math.min(1, (radius + 1.5 - distance) / 1.5));
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const hue = angle < 0 ? angle + 360 : angle;
        const sat = 100;
        const rgb = hslToRgb(hue / 360, sat / 100, baseL / 100);
        const index = (y * width + x) * 4;

        data[index] = rgb[0];
        data[index + 1] = rgb[1];
        data[index + 2] = rgb[2];
        data[index + 3] = Math.round(alpha * 255);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Marcadores da paleta limpos e nítidos
  currentPalette.forEach((color, index) => {
    const visualAngle = color.h;
    const rad = (visualAngle * Math.PI) / 180;
    const distFactor = (color.s / 100) * (radius - 10);
    const mx = cx + distFactor * Math.cos(rad);
    const my = cy + distFactor * Math.sin(rad);

    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, index === 0 ? 14 : 11, 0, 2 * Math.PI);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
    
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = index === 0 ? 'var(--destaque)' : 'rgba(var(--padrao), 0.65)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.restore();
  });
}

function hslToRgb(h, s, l) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function hslToHex(h, s, l) {
  const rgb = hslToRgb(h / 360, s / 100, l / 100);
  return `#${rgb.map(x => x.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function hexToHsl(hex) {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  if (cleanHex.length !== 6 || !/^[0-9A-Fa-f]{6}$/.test(cleanHex)) {
    return null;
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.min(100, Math.max(0, Math.round(s * 100))),
    l: Math.min(100, Math.max(0, Math.round(l * 100)))
  };
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function calculatePalette() {
  if (activeHarmony === 'custom' && currentPalette.length === 5) {
    currentPalette = currentPalette.map((c) => ({
      h: c.h,
      s: clamp(c.s, 0, 100),
      l: clamp(c.l, 0, 100),
      hex: hslToHex(c.h, clamp(c.s, 0, 100), clamp(c.l, 0, 100))
    }));
    renderPalette();
    drawColorWheel();
    return;
  }

  let rawColors = [];

  switch (activeHarmony) {
    case 'analogous':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH - 30 + 360) % 360, s: baseS, l: baseL },
        { h: (baseH - 15 + 360) % 360, s: baseS, l: clamp(baseL + 5, 0, 100) },
        { h: (baseH + 15) % 360, s: baseS, l: clamp(baseL - 5, 0, 100) },
        { h: (baseH + 30) % 360, s: baseS, l: baseL }
      ];
      break;
    case 'complementary':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 180) % 360, s: baseS, l: baseL },
        { h: baseH, s: clamp(baseS - 30, 0, 100), l: clamp(baseL + 20, 0, 100) },
        { h: (baseH + 180) % 360, s: clamp(baseS - 30, 0, 100), l: clamp(baseL - 15, 0, 100) },
        { h: baseH, s: clamp(baseS - 15, 0, 100), l: clamp(baseL - 25, 0, 100) }
      ];
      break;
    case 'split-complementary':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 150) % 360, s: baseS, l: baseL },
        { h: (baseH + 210) % 360, s: baseS, l: baseL },
        { h: baseH, s: clamp(baseS - 25, 0, 100), l: clamp(baseL + 15, 0, 100) },
        { h: (baseH + 180) % 360, s: clamp(baseS - 20, 0, 100), l: clamp(baseL - 20, 0, 100) }
      ];
      break;
    case 'triad':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 120) % 360, s: baseS, l: baseL },
        { h: (baseH + 240) % 360, s: baseS, l: baseL },
        { h: baseH, s: clamp(baseS - 30, 0, 100), l: clamp(baseL + 20, 0, 100) },
        { h: (baseH + 120) % 360, s: clamp(baseS - 20, 0, 100), l: clamp(baseL - 15, 0, 100) }
      ];
      break;
    case 'square':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 90) % 360, s: baseS, l: baseL },
        { h: (baseH + 180) % 360, s: baseS, l: baseL },
        { h: (baseH + 270) % 360, s: baseS, l: baseL },
        { h: baseH, s: clamp(baseS - 25, 0, 100), l: clamp(baseL + 20, 0, 100) }
      ];
      break;
    case 'compound':
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 30) % 360, s: baseS, l: baseL },
        { h: (baseH + 150) % 360, s: baseS, l: baseL },
        { h: (baseH + 180) % 360, s: baseS, l: baseL },
        { h: (baseH + 210) % 360, s: baseS, l: baseL }
      ];
      break;
    case 'shades':
      rawColors = [
        { h: baseH, s: baseS, l: clamp(baseL + 30, 0, 100) },
        { h: baseH, s: baseS, l: clamp(baseL + 15, 0, 100) },
        { h: baseH, s: baseS, l: baseL },
        { h: baseH, s: baseS, l: clamp(baseL - 15, 0, 100) },
        { h: baseH, s: baseS, l: clamp(baseL - 30, 0, 100) }
      ];
      break;
    case 'monochromatic':
      rawColors = [
        { h: baseH, s: clamp(baseS - 40, 0, 100), l: clamp(baseL + 25, 0, 100) },
        { h: baseH, s: clamp(baseS - 20, 0, 100), l: clamp(baseL + 10, 0, 100) },
        { h: baseH, s: baseS, l: baseL },
        { h: baseH, s: clamp(baseS + 20, 0, 100), l: clamp(baseL - 15, 0, 100) },
        { h: baseH, s: clamp(baseS + 40, 0, 100), l: clamp(baseL - 30, 0, 100) }
      ];
      break;
    case 'custom':
    default:
      rawColors = [
        { h: baseH, s: baseS, l: baseL },
        { h: (baseH + 45) % 360, s: clamp(baseS - 10, 0, 100), l: baseL },
        { h: (baseH + 135) % 360, s: baseS, l: baseL },
        { h: (baseH + 225) % 360, s: clamp(baseS + 10, 0, 100), l: baseL },
        { h: (baseH + 315) % 360, s: clamp(baseL - 10, 0, 100), l: baseL }
      ];
      break;
  }

  currentPalette = rawColors.map((c) => ({
    h: c.h,
    s: clamp(c.s, 0, 100),
    l: clamp(c.l, 0, 100),
    hex: hslToHex(c.h, clamp(c.s, 0, 100), clamp(c.l, 0, 100))
  }));

  renderPalette();
  drawColorWheel();
}

function renderPalette() {
  paletteOutput.textContent = '';
  currentPalette.forEach((color) => {
    const card = document.createElement('div');
    card.className = 'cc-palette-item';
    card.style.backgroundColor = color.hex;
    card.setAttribute('title', color.hex);

    const spanHex = document.createElement('span');
    spanHex.className = 'cc-hex-text';
    spanHex.textContent = color.hex;

    card.appendChild(spanHex);

    card.addEventListener('click', () => {
      copyToClipboard(color.hex, card);
    });

    paletteOutput.appendChild(card);
  });
}

function updateBaseColor(h, s, l, updateInputs = true) {
  baseH = clamp(h, 0, 360);
  baseS = clamp(s, 0, 100);
  baseL = clamp(l, 0, 100);

  const hex = hslToHex(baseH, baseS, baseL);

  if (updateInputs) {
    inputHex.value = hex;
    rangeHue.value = baseH;
    rangeSat.value = baseS;
    rangeLight.value = baseL;
  }

  valHue.textContent = `${baseH}°`;
  valSat.textContent = `${baseS}%`;
  valLight.textContent = `${baseL}%`;

  calculatePalette();
}

rangeHue.addEventListener('input', () => {
  updateBaseColor(parseInt(rangeHue.value, 10), baseS, baseL, false);
});

rangeSat.addEventListener('input', () => {
  updateBaseColor(baseH, parseInt(rangeSat.value, 10), baseL, false);
});

rangeLight.addEventListener('input', () => {
  updateBaseColor(baseH, baseS, parseInt(rangeLight.value, 10), false);
});

function handleCanvasInteraction(e, isStart = false) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  const clientX = e.clientX || (e.touches && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0].clientY);
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = cx - 20;

  const dx = x - cx;
  const dy = y - cy;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;

  let hue = Math.round(angle);

  const distance = Math.sqrt(dx * dx + dy * dy);
  let sat = Math.round((distance / radius) * 100);
  sat = clamp(sat, 0, 100);

  if (activeHarmony === 'custom') {
    if (isStart) {
      draggedMarkerIndex = null;
      let minDistance = 45;
      currentPalette.forEach((color, index) => {
        const visualAngle = color.h;
        const rad = (visualAngle * Math.PI) / 180;
        const distFactor = (color.s / 100) * (radius - 10);
        const mx = cx + distFactor * Math.cos(rad);
        const my = cy + distFactor * Math.sin(rad);
        const d = Math.sqrt((x - mx) ** 2 + (y - my) ** 2);
        if (d < minDistance) {
          minDistance = d;
          draggedMarkerIndex = index;
        }
      });
      if (draggedMarkerIndex === null) {
        let closestDist = Infinity;
        currentPalette.forEach((color, index) => {
          const visualAngle = color.h;
          const rad = (visualAngle * Math.PI) / 180;
          const distFactor = (color.s / 100) * (radius - 10);
          const mx = cx + distFactor * Math.cos(rad);
          const my = cy + distFactor * Math.sin(rad);
          const d = Math.sqrt((x - mx) ** 2 + (y - my) ** 2);
          if (d < closestDist) {
            closestDist = d;
            draggedMarkerIndex = index;
          }
        });
      }
    }

    if (draggedMarkerIndex !== null) {
      currentPalette[draggedMarkerIndex].h = hue;
      currentPalette[draggedMarkerIndex].s = sat;

      if (draggedMarkerIndex === 0) {
        baseH = hue;
        baseS = sat;
        inputHex.value = hslToHex(baseH, baseS, baseL);
        rangeHue.value = baseH;
        rangeSat.value = baseS;
        valHue.textContent = `${baseH}°`;
        valSat.textContent = `${baseS}%`;
      }

      calculatePalette();
    }
  } else {
    updateBaseColor(hue, sat, baseL, true);
  }
}

canvas.addEventListener('mousedown', (e) => {
  isDragging = true;
  handleCanvasInteraction(e, true);
});

window.addEventListener('mousemove', (e) => {
  if (isDragging) {
    handleCanvasInteraction(e, false);
  }
});

window.addEventListener('mouseup', () => {
  isDragging = false;
  draggedMarkerIndex = null;
});

canvas.addEventListener('touchstart', (e) => {
  isDragging = true;
  handleCanvasInteraction(e, true);
});

window.addEventListener('touchmove', (e) => {
  if (isDragging) {
    handleCanvasInteraction(e, false);
  }
});

window.addEventListener('touchend', () => {
  isDragging = false;
  draggedMarkerIndex = null;
});

inputHex.addEventListener('input', () => {
  let val = inputHex.value.trim();
  if (!val.startsWith('#')) {
    val = '#' + val;
  }
  const hsl = hexToHsl(val);
  if (hsl) {
    updateBaseColor(hsl.h, hsl.s, hsl.l, true);
  }
});

function copyToClipboard(textToCopy, cardElement = null) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy).then(() => {
      if (cardElement) {
        showItemFeedback(cardElement);
      } else {
        showCopyBtnFeedback();
      }
    }).catch(() => {
      fallbackCopy(textToCopy, cardElement);
    });
  } else {
    fallbackCopy(textToCopy, cardElement);
  }
}

function fallbackCopy(text, cardElement) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    if (cardElement) {
      showItemFeedback(cardElement);
    } else {
      showCopyBtnFeedback();
    }
  } catch (err) {
    // Silently fail
  }
  document.body.removeChild(textArea);
}

function showItemFeedback(cardElement) {
  const originalText = cardElement.querySelector('.cc-hex-text').textContent;
  const hexSpan = cardElement.querySelector('.cc-hex-text');
  hexSpan.textContent = t.msg_copiado;
  cardElement.classList.add('cc-copied');
  setTimeout(() => {
    hexSpan.textContent = originalText;
    cardElement.classList.remove('cc-copied');
  }, 1500);
}

function showCopyBtnFeedback() {
  const textSpan = btnCopy.querySelector('.cc-btn-text');
  if (!textSpan) return;
  const originalText = textSpan.textContent;
  textSpan.textContent = t.msg_copiado;
  btnCopy.classList.add('cc-copied');
  setTimeout(() => {
    textSpan.textContent = originalText;
    btnCopy.classList.remove('cc-copied');
  }, 1500);
}

btnCopy.addEventListener('click', () => {
  const allHexes = currentPalette.map((c) => c.hex).join(', ');
  copyToClipboard(allHexes, null);
});

btnRandom.addEventListener('click', () => {
  const randomBuffer = new Uint32Array(4);
  crypto.getRandomValues(randomBuffer);

  const randomH = randomBuffer[0] % 360;
  const randomS = randomBuffer[1] % 101;
  const randomL = randomBuffer[2] % 101;

  const harmonyKeys = Object.keys(harmonyButtonsMap);
  const randomHarmony = harmonyKeys[randomBuffer[3] % harmonyKeys.length];

  setHarmony(randomHarmony);
  updateBaseColor(randomH, randomS, randomL, true);
});

updateBaseColor(baseH, baseS, baseL, true);
setHarmony(activeHarmony);
