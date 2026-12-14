const raiz = document.getElementById('gp-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputCorBase = document.getElementById('gp-cor-base');
const selectHarmonia = document.getElementById('gp-harmonia-select');
const btnGerarBase = document.getElementById('gp-btn-gerar-base');
const btnAleatorio = document.getElementById('gp-btn-aleatorio');
const containerPaleta = document.getElementById('gp-container-paleta');
const pErro = document.getElementById('gp-erro');

// Converte HEX para HSL
function hexParaHsl(hex) {
  let limpo = hex.replace('#', '');
  if (limpo.length === 3) {
    limpo = limpo.split('').map(c => c + c).join('');
  }
  const r = parseInt(limpo.substring(0, 2), 16) / 255;
  const g = parseInt(limpo.substring(2, 4), 16) / 255;
  const b = parseInt(limpo.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// Converte HSL para HEX
function hslParaHex(h, s, l) {
  h = (h % 360 + 360) % 360;
  s = Math.max(0, Math.min(100, s));
  l = Math.max(0, Math.min(100, l));
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

// Gera números aleatórios seguros usando crypto
function getRandomInt(min, max) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return min + (array[0] % (max - min + 1));
}

// Processa e valida o HEX digitado
function obterHexValidado() {
  let valor = inputCorBase.value.trim();
  if (valor.length > 0 && !valor.startsWith('#')) {
    valor = '#' + valor;
  }
  
  const regexHex = /^#([0-9A-Fa-f]{3}){1,2}$/;
  if (!regexHex.test(valor)) {
    pErro.textContent = "Código HEX inválido. Usando cor padrão (#3498DB).";
    pErro.hidden = false;
    return '#3498DB';
  }

  pErro.hidden = true;
  return valor.toUpperCase();
}

// Copia o código HEX específico para a área de transferência com feedback visual isolado
function copiarHexUnico(hex, rotuloEl, blocoEl) {
  navigator.clipboard.writeText(hex).then(() => {
    const textoOriginal = rotuloEl.textContent;
    rotuloEl.textContent = t.copiado_sucesso;
    blocoEl.classList.add('gp-copiado-ativo');
    setTimeout(() => {
      rotuloEl.textContent = textoOriginal;
      blocoEl.classList.remove('gp-copiado-ativo');
    }, 1500);
  }).catch(() => {
    const textarea = document.createElement('textarea');
    textarea.value = hex;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    const textoOriginal = rotuloEl.textContent;
    rotuloEl.textContent = t.copiado_sucesso;
    blocoEl.classList.add('gp-copiado-ativo');
    setTimeout(() => {
      rotuloEl.textContent = textoOriginal;
      blocoEl.classList.remove('gp-copiado-ativo');
    }, 1500);
  });
}

// Copia todos os códigos da paleta para a área de transferência
function copiarPaletaInteira(paletaHex, btnPaletaEl, wrapperEl) {
  const textoPaleta = paletaHex.join(', ');
  navigator.clipboard.writeText(textoPaleta).then(() => {
    const spanEl = btnPaletaEl.querySelector('span');
    const textoOriginal = spanEl.textContent;
    spanEl.textContent = t.copiado_paleta_sucesso;
    wrapperEl.classList.add('gp-paleta-copiada-ativo');
    setTimeout(() => {
      spanEl.textContent = textoOriginal;
      wrapperEl.classList.remove('gp-paleta-copiada-ativo');
    }, 1500);
  }).catch(() => {
    const textarea = document.createElement('textarea');
    textarea.value = textoPaleta;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    const spanEl = btnPaletaEl.querySelector('span');
    const textoOriginal = spanEl.textContent;
    spanEl.textContent = t.copiado_paleta_sucesso;
    wrapperEl.classList.add('gp-paleta-copiada-ativo');
    setTimeout(() => {
      spanEl.textContent = textoOriginal;
      wrapperEl.classList.remove('gp-paleta-copiada-ativo');
    }, 1500);
  });
}

// Gera paleta harmoniosa baseada em regras científicas (para o grid aleatório)
function gerarPaletaHarmoniosaGrid(qtdCores) {
  const hBase = getRandomInt(0, 360);
  const sBase = getRandomInt(50, 85);
  const lBase = getRandomInt(45, 65);
  
  const harmonias = ['analoga', 'complementar', 'triade', 'monocromatica'];
  const harmoniaEscolhida = harmonias[getRandomInt(0, harmonias.length - 1)];
  
  let paleta = [];
  for (let i = 0; i < qtdCores; i++) {
    let hCalc = hBase;
    let sCalc = sBase;
    let lCalc = lBase;

    if (harmoniaEscolhida === 'analoga') {
      hCalc = (hBase + (i - Math.floor(qtdCores / 2)) * 25 + 360) % 360;
      sCalc = Math.min(90, Math.max(30, sBase + (i % 2 === 0 ? 5 : -5)));
    } else if (harmoniaEscolhida === 'complementar') {
      if (i >= Math.floor(qtdCores / 2)) {
        hCalc = (hBase + 180) % 360;
      }
      lCalc = Math.min(85, Math.max(25, lBase + ((i % 2 === 0 ? 1 : -1) * (i * 6))));
    } else if (harmoniaEscolhida === 'triade') {
      const offsets = [0, 120, 240];
      hCalc = (hBase + offsets[i % 3] + (Math.floor(i / 3) * 15)) % 360;
    } else if (harmoniaEscolhida === 'monocromatica') {
      const minL = 20;
      const maxL = 85;
      lCalc = Math.round(minL + (i * ((maxL - minL) / Math.max(1, (qtdCores - 1)))));
      sCalc = Math.max(30, sBase - (i * 3));
    }

    paleta.push(hslParaHex(hCalc, sCalc, lCalc));
  }
  return paleta;
}

// Renderiza no mínimo 16 containers de paletas de cores em grid com animações suaves
function exibirMultiplasPaletas() {
  containerPaleta.className = '';
  containerPaleta.classList.add('gp-grid-multiplas');
  containerPaleta.textContent = '';
  
  const totalContainers = 16;
  
  for (let i = 0; i < totalContainers; i++) {
    const qtdCores = getRandomInt(4, 6);
    const paletaHex = gerarPaletaHarmoniosaGrid(qtdCores);
    
    const wrapperItem = document.createElement('div');
    wrapperItem.className = 'gp-wrapper-item gp-animar-surgimento';
    wrapperItem.style.animationDelay = `${i * 0.03}s`;

    const containerItem = document.createElement('div');
    containerItem.className = 'gp-container-item';
    
    paletaHex.forEach((hex) => {
      const blocoCor = document.createElement('div');
      blocoCor.className = 'gp-bloco-cor';
      blocoCor.style.backgroundColor = hex;
      blocoCor.setAttribute('title', t.botao_copiar);

      const rotuloHex = document.createElement('span');
      rotuloHex.className = 'gp-rotulo-hex';
      rotuloHex.textContent = hex;

      blocoCor.appendChild(rotuloHex);

      blocoCor.addEventListener('click', (e) => {
        e.stopPropagation();
        copiarHexUnico(hex, rotuloHex, blocoCor);
      });

      containerItem.appendChild(blocoCor);
    });

    const btnCopiarPaleta = document.createElement('button');
    btnCopiarPaleta.type = 'button';
    btnCopiarPaleta.className = 'gp-btn-copiar-paleta';
    btnCopiarPaleta.innerHTML = `<i class="fa-solid fa-copy" aria-hidden="true"></i><span>${t.botao_copiar_paleta}</span>`;
    btnCopiarPaleta.addEventListener('click', () => {
      copiarPaletaInteira(paletaHex, btnCopiarPaleta, wrapperItem);
    });

    wrapperItem.appendChild(containerItem);
    wrapperItem.appendChild(btnCopiarPaleta);
    containerPaleta.appendChild(wrapperItem);
  }
}

// Gera paleta baseada na cor escolhida, garantindo que a cor base exata esteja obrigatoriamente no meio
function gerarPaletaBaseItemComCorExata(hexBase, harmonia, qtdDesejada = 10) {
  const hslBase = hexParaHsl(hexBase);
  let paleta = [];
  const meioIndex = Math.floor(qtdDesejada / 2);

  for (let i = 0; i < qtdDesejada; i++) {
    if (i === meioIndex) {
      paleta.push(hexBase);
      continue;
    }

    let hCalc = hslBase.h;
    let sCalc = hslBase.s;
    let lCalc = hslBase.l;
    
    const distancia = i - meioIndex;

    if (harmonia === 'analoga') {
      hCalc = (hslBase.h + distancia * 15 + 360) % 360;
      sCalc = Math.min(95, Math.max(30, hslBase.s + (distancia % 2 === 0 ? 5 : -5)));
    } else if (harmonia === 'complementar') {
      if (i > meioIndex) {
        hCalc = (hslBase.h + 180) % 360;
      }
      lCalc = Math.min(88, Math.max(25, hslBase.l + (distancia * 6)));
    } else if (harmonia === 'triade') {
      const offsets = [0, 120, 240];
      hCalc = (hslBase.h + offsets[Math.abs(distancia) % 3] + (distancia * 5)) % 360;
    } else if (harmonia === 'monocromatica') {
      const minL = 20;
      const maxL = 90;
      const passoL = (maxL - minL) / (qtdDesejada - 1);
      lCalc = Math.round(minL + (i * passoL));
      sCalc = Math.max(20, hslBase.s - (Math.abs(distancia) * 2));
    }

    paleta.push(hslParaHex(hCalc, sCalc, lCalc));
  }

  return paleta;
}

// Renderiza uma única paleta preenchendo a área de resultados com quantidade fixa de 10 cores
function exibirPaletaUnica(paletaHex) {
  containerPaleta.className = '';
  containerPaleta.classList.add('gp-container-paleta-unica');
  containerPaleta.textContent = '';

  const wrapperItem = document.createElement('div');
  wrapperItem.className = 'gp-wrapper-item-unico gp-animar-surgimento';

  const containerItem = document.createElement('div');
  containerItem.className = 'gp-container-item-unico';

  paletaHex.forEach((hex) => {
    const blocoCor = document.createElement('div');
    blocoCor.className = 'gp-bloco-cor';
    blocoCor.style.backgroundColor = hex;
    blocoCor.setAttribute('title', t.botao_copiar);

    const rotuloHex = document.createElement('span');
    rotuloHex.className = 'gp-rotulo-hex';
    rotuloHex.textContent = hex;

    blocoCor.appendChild(rotuloHex);

    blocoCor.addEventListener('click', (e) => {
      e.stopPropagation();
      copiarHexUnico(hex, rotuloHex, blocoCor);
    });

    containerItem.appendChild(blocoCor);
  });

  const btnCopiarPaleta = document.createElement('button');
  btnCopiarPaleta.type = 'button';
  btnCopiarPaleta.className = 'gp-btn-copiar-paleta';
  btnCopiarPaleta.innerHTML = `<i class="fa-solid fa-copy" aria-hidden="true"></i><span>${t.botao_copiar_paleta}</span>`;
  
  btnCopiarPaleta.addEventListener('click', () => {
    copiarPaletaInteira(paletaHex, btnCopiarPaleta, wrapperItem);
  });

  wrapperItem.appendChild(containerItem);
  wrapperItem.appendChild(btnCopiarPaleta);
  containerPaleta.appendChild(wrapperItem);
}

// Evento do botão aleatório
function acaoGerarAleatorio() {
  pErro.hidden = true;
  exibirMultiplasPaletas();
}

// Evento do botão baseado na cor com padrão fixo de 10 cores incluindo a cor exata no meio
function acaoGerarBase() {
  const hexBase = obterHexValidado();
  inputCorBase.value = hexBase;
  const harmonia = selectHarmonia.value;

  const paletaGerada = gerarPaletaBaseItemComCorExata(hexBase, harmonia, 10);
  exibirPaletaUnica(paletaGerada);
}

btnAleatorio.addEventListener('click', acaoGerarAleatorio);
btnGerarBase.addEventListener('click', acaoGerarBase);

// Inicializa com paletas aleatórias harmoniosas ao carregar
acaoGerarAleatorio();
