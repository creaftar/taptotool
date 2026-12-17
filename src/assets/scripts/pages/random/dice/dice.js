const raiz = document.getElementById('dt-app');
const t = JSON.parse(raiz.dataset.i18n);

const qtdInput = document.getElementById('dt-qtd-dados');
const facesInput = document.getElementById('dt-faces-dado');
const btnLancar = document.getElementById('dt-btn-lancar');
const btnLimpar = document.getElementById('dt-btn-limpar');
const erroAlerta = document.getElementById('dt-erro');
const areaResultado = document.getElementById('dt-resultado');
const listaDados = document.getElementById('dt-lista-dados');
const somaTotal = document.getElementById('dt-soma-total');

let timeoutsAtivos = [];
let audioCtx = null;

// Inicializa o contexto de áudio sob demanda para respeitar políticas de autoplay do navegador
function obterAudioContexto() {
  if (!audioCtx) {
    const AudioContextoClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextoClass) {
      audioCtx = new AudioContextoClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Reproduz som sintético perfeitamente isolado e customizado para cada dado, com ganho mais audível
function tocarSomDado(frequenciaBase = 160) {
  const ctx = obterAudioContexto();
  if (!ctx) return;

  try {
    const agora = ctx.currentTime;
    
    // Cada chamada instancia seus próprios nós independentes na Web Audio API
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequenciaBase + (Math.random() * 50 - 25), agora);
    osc.frequency.exponentialRampToValueAtTime(40, agora + 0.04);

    ganho.gain.setValueAtTime(0.22, agora);
    ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.04);

    osc.connect(ganho);
    ganho.connect(ctx.destination);

    osc.start(agora);
    osc.stop(agora + 0.04);
  } catch (e) {
    // Silencia qualquer restrição de autoplay ou bloqueio do navegador
  }
}

// Sorteia um número de 1 até o total de faces sem viés estatístico
function sortearDado(faces) {
  const maxUint = 0xffffffff;
  const limite = maxUint - (maxUint % faces);
  const buffer = new Uint32Array(1);
  let valor = 0;
  do {
    crypto.getRandomValues(buffer);
    valor = buffer[0];
  } while (valor >= limite);
  return (valor % faces) + 1;
}

// Renderiza bolinhas para valores de 1 a 6 ou número legível para valores maiores
function renderizarFace(elementoFace, valor) {
  if (!elementoFace) return;
  while (elementoFace.firstChild) {
    elementoFace.removeChild(elementoFace.firstChild);
  }

  if (valor >= 1 && valor <= 6) {
    const gradePips = document.createElement('div');
    gradePips.className = 'dt-pips dt-pips-' + valor;
    for (let i = 0; i < valor; i++) {
      const pip = document.createElement('span');
      pip.className = 'dt-pip';
      gradePips.appendChild(pip);
    }
    elementoFace.appendChild(gradePips);
  } else {
    const rotuloNumero = document.createElement('span');
    rotuloNumero.className = 'dt-numero';
    rotuloNumero.textContent = String(valor);
    elementoFace.appendChild(rotuloNumero);
  }
}

// Retorna a rotação exata e limpa em graus (múltiplos exatos de 90) para alinhar perfeitamente qualquer face escolhida
function obterRotacaoFace(indiceFace) {
  let rx = 0;
  let ry = 0;

  switch (indiceFace) {
    case 0: rx = 0; ry = 0; break;       // Frente
    case 1: rx = 0; ry = -90; break;    // Direita
    case 2: rx = -90; ry = 0; break;    // Cima
    case 3: rx = 90; ry = 0; break;     // Baixo
    case 4: rx = 0; ry = 90; break;     // Esquerda
    case 5: rx = 0; ry = 180; break;    // Costas
    default: rx = 0; ry = 0; break;
  }

  return { rx, ry };
}

// Distribui os valores numéricos pelas 6 faces de forma rigorosamente alinhada à rotação visual
function atualizarCuboComValores(elementoDado, valorPrincipal, faces) {
  if (!elementoDado) return;
  const faceFrente = elementoDado.querySelector('.dt-face-frente');
  const faceDireita = elementoDado.querySelector('.dt-face-direita');
  const faceCima = elementoDado.querySelector('.dt-face-cima');
  const faceBaixo = elementoDado.querySelector('.dt-face-baixo');
  const faceEsquerda = elementoDado.querySelector('.dt-face-esquerda');
  const faceCostas = elementoDado.querySelector('.dt-face-costas');

  const valoresFaces = new Array(6);
  valoresFaces[0] = valorPrincipal;

  for (let i = 1; i < 6; i++) {
    valoresFaces[i] = (((valorPrincipal + i * Math.max(1, Math.floor(faces / 6)) - 1) % faces) + 1);
  }

  if (faceFrente) renderizarFace(faceFrente, valoresFaces[0]);
  if (faceDireita) renderizarFace(faceDireita, valoresFaces[1]);
  if (faceCima) renderizarFace(faceCima, valoresFaces[2]);
  if (faceBaixo) renderizarFace(faceBaixo, valoresFaces[3]);
  if (faceEsquerda) renderizarFace(faceEsquerda, valoresFaces[4]);
  if (faceCostas) renderizarFace(faceCostas, valoresFaces[5]);

  return valoresFaces[0];
}

// Interrompe qualquer animação em andamento e reabilita o botão
function pararAnimacao() {
  for (let i = 0; i < timeoutsAtivos.length; i++) {
    clearTimeout(timeoutsAtivos[i]);
  }
  timeoutsAtivos = [];
  btnLancar.disabled = false;
}

// Exibe mensagem de erro e oculta os resultados
function mostrarErro(mensagem) {
  pararAnimacao();
  erroAlerta.textContent = mensagem;
  erroAlerta.hidden = false;
  areaResultado.hidden = true;
}

// Limpa qualquer mensagem de erro ativa
function esconderErro() {
  erroAlerta.textContent = '';
  erroAlerta.hidden = true;
}

// Executa a rolagem com rotação 3D orgânica e desaceleração independente em cada dado
btnLancar.addEventListener('click', () => {
  esconderErro();
  pararAnimacao();

  const qtdTexto = qtdInput.value.trim();
  const facesTexto = facesInput.value.trim();

  const qtd = qtdTexto === '' ? 1 : Number(qtdTexto);
  const faces = facesTexto === '' ? 6 : Number(facesTexto);

  if (!Number.isInteger(qtd) || !Number.isInteger(faces) || qtd <= 0 || faces <= 1) {
    mostrarErro(t.erro_valor_invalido);
    return;
  }

  if (qtd > 100) {
    mostrarErro(t.erro_limite_maximo);
    return;
  }

  if (faces > 10000) {
    mostrarErro(t.erro_limite_faces);
    return;
  }

  while (listaDados.firstChild) {
    listaDados.removeChild(listaDados.firstChild);
  }

  somaTotal.textContent = '';
  somaTotal.hidden = true;
  areaResultado.hidden = false;
  btnLancar.disabled = true;

  const valoresFinais = [];
  let dadosFinalizados = 0;

  for (let i = 0; i < qtd; i++) {
    const valorSorteado = sortearDado(faces);
    valoresFinais.push(valorSorteado);

    const cenario = document.createElement('div');
    cenario.className = 'dt-cenario dt-em-rolagem';

    const cubo = document.createElement('div');
    cubo.className = 'dt-dado dt-rolando';

    const lados = ['frente', 'costas', 'direita', 'esquerda', 'cima', 'baixo'];
    for (let j = 0; j < lados.length; j++) {
      const face = document.createElement('div');
      face.className = 'dt-face dt-face-' + lados[j];
      cubo.appendChild(face);
    }

    atualizarCuboComValores(cubo, valorSorteado, faces);

    cenario.appendChild(cubo);
    listaDados.appendChild(cenario);

    // Variação orgânica espaçada na duração e atrasos para maior tempo entre a parada de um dado e outro
    const tempoParada = 1800 + Math.random() * 1400 + (i * 120);
    const frequenciaDado = 140 + (i % 5) * 15;

    const voltasExtrasX = (4 + Math.floor(Math.random() * 3)) * 360;
    const voltasExtrasY = (4 + Math.floor(Math.random() * 3)) * 360;
    
    const indiceFaceDestino = 0;
    const { rx: rxFinal, ry: ryFinal } = obterRotacaoFace(indiceFaceDestino);

    const rotXTotal = voltasExtrasX + rxFinal;
    const rotYTotal = voltasExtrasY + ryFinal;

    cubo.style.setProperty('--dt-rot-x-final', rotXTotal + 'deg');
    cubo.style.setProperty('--dt-rot-y-final', rotYTotal + 'deg');
    cubo.style.animationDuration = (tempoParada / 1000) + 's';

    // Disparos de áudio perfeitamente sincronizados com os momentos de impacto e rolagem da animação prolongada
    tocarSomDado(frequenciaDado);
    const tIntervalo1 = setTimeout(() => tocarSomDado(frequenciaDado), tempoParada * 0.30);
    const tIntervalo2 = setTimeout(() => tocarSomDado(frequenciaDado), tempoParada * 0.70);
    timeoutsAtivos.push(tIntervalo1, tIntervalo2);

    const timeoutDado = setTimeout((cuboRef, cenarioRef, rxF, ryF, freq) => {
      cuboRef.classList.remove('dt-rolando');
      cuboRef.classList.add('dt-assentando');
      cenarioRef.classList.remove('dt-em-rolagem');

      cuboRef.style.transform = 'rotateX(' + rxF + 'deg) rotateY(' + ryF + 'deg)';
      tocarSomDado(freq - 20); // Som encorpado final ao assentar na mesa

      dadosFinalizados++;

      if (dadosFinalizados === qtd) {
        const somaCalculada = valoresFinais.reduce((acumulador, atual) => acumulador + atual, 0);
        somaTotal.textContent = t.soma_total + somaCalculada;
        somaTotal.hidden = false;
        btnLancar.disabled = false;
      }
    }, tempoParada, cubo, cenario, rxFinal, ryFinal, frequenciaDado);

    timeoutsAtivos.push(timeoutDado);
  }
});

btnLimpar.addEventListener('click', () => {
  pararAnimacao();
  qtdInput.value = '';
  facesInput.value = '';
  esconderErro();

  while (listaDados.firstChild) {
    listaDados.removeChild(listaDados.firstChild);
  }

  somaTotal.textContent = '';
  somaTotal.hidden = true;
  areaResultado.hidden = true;
});
