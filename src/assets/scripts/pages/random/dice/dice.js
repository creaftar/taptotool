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

let animacaoIntervalo = null;
let animacaoTimeout = null;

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

// Atualiza todas as 6 faces do cubo 3D sólido de acordo com o resultado
function atualizarCubo(elementoDado, valor, faces) {
  const faceFrente = elementoDado.querySelector('.dt-face-frente');
  const faceCostas = elementoDado.querySelector('.dt-face-costas');
  const faceDireita = elementoDado.querySelector('.dt-face-direita');
  const faceEsquerda = elementoDado.querySelector('.dt-face-esquerda');
  const faceCima = elementoDado.querySelector('.dt-face-cima');
  const faceBaixo = elementoDado.querySelector('.dt-face-baixo');

  let valCostas;
  let valDireita;
  let valEsquerda;
  let valCima;
  let valBaixo;

  if (faces === 6) {
    valCostas = 7 - valor;
    if (valor === 1 || valor === 6) {
      valDireita = 2;
      valEsquerda = 5;
      valCima = 3;
      valBaixo = 4;
    } else if (valor === 2 || valor === 5) {
      valDireita = 6;
      valEsquerda = 1;
      valCima = 3;
      valBaixo = 4;
    } else {
      valDireita = 1;
      valEsquerda = 6;
      valCima = 2;
      valBaixo = 5;
    }
  } else {
    const passo = Math.max(1, Math.floor(faces / 6));
    valCostas = ((valor + passo * 3 - 1) % faces) + 1;
    valDireita = ((valor + passo - 1) % faces) + 1;
    valEsquerda = ((valor + passo * 2 - 1) % faces) + 1;
    valCima = ((valor + passo * 4 - 1) % faces) + 1;
    valBaixo = ((valor + passo * 5 - 1) % faces) + 1;
  }

  renderizarFace(faceFrente, valor);
  renderizarFace(faceCostas, valCostas);
  renderizarFace(faceDireita, valDireita);
  renderizarFace(faceEsquerda, valEsquerda);
  renderizarFace(faceCima, valCima);
  renderizarFace(faceBaixo, valBaixo);
}

// Cria o elemento do cubo 3D perfeito com suas 6 faces
function criarCubo() {
  const cenario = document.createElement('div');
  cenario.className = 'dt-cenario dt-em-rolagem';

  const cubo = document.createElement('div');
  cubo.className = 'dt-dado dt-rolando';

  const lados = ['frente', 'costas', 'direita', 'esquerda', 'cima', 'baixo'];
  for (let i = 0; i < lados.length; i++) {
    const face = document.createElement('div');
    face.className = 'dt-face dt-face-' + lados[i];
    cubo.appendChild(face);
  }

  cenario.appendChild(cubo);
  return { cenario, cubo };
}

// Interrompe qualquer animação em andamento e reabilita o botão
function pararAnimacao() {
  if (animacaoIntervalo !== null) {
    clearInterval(animacaoIntervalo);
    animacaoIntervalo = null;
  }
  if (animacaoTimeout !== null) {
    clearTimeout(animacaoTimeout);
    animacaoTimeout = null;
  }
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

// Executa a rolagem com rotação 3D nos dados antes de fixar os valores finais
btnLancar.addEventListener('click', () => {
  esconderErro();
  pararAnimacao();

  // Valores padrão se os campos estiverem vazios: 1 dado de 6 faces
  const qtdTexto = qtdInput.value.trim();
  const facesTexto = facesInput.value.trim();

  const qtd = qtdTexto === '' ? 1 : Number(qtdTexto);
  const faces = facesTexto === '' ? 6 : Number(facesTexto);

  // Validação: valores inteiros válidos
  if (!Number.isInteger(qtd) || !Number.isInteger(faces) || qtd <= 0 || faces <= 1) {
    mostrarErro(t.erro_valor_invalido);
    return;
  }

  // Validação: limite de segurança de até 100 dados
  if (qtd > 100) {
    mostrarErro(t.erro_limite_maximo);
    return;
  }

  // Remove os dados anteriores sem usar innerHTML
  while (listaDados.firstChild) {
    listaDados.removeChild(listaDados.firstChild);
  }

  // Oculta a soma e exibe a área dos dados durante o sorteio
  somaTotal.textContent = '';
  somaTotal.hidden = true;
  areaResultado.hidden = false;

  const dadosCenarios = [];
  const dadosCubos = [];

  // Cria os cubos 3D e adiciona à grade
  for (let i = 0; i < qtd; i++) {
    const { cenario, cubo } = criarCubo();
    atualizarCubo(cubo, sortearDado(faces), faces);
    listaDados.appendChild(cenario);
    dadosCenarios.push(cenario);
    dadosCubos.push(cubo);
  }

  btnLancar.disabled = true;

  // Atualiza os valores durante a rolagem para efeito dinâmico
  animacaoIntervalo = setInterval(() => {
    for (let i = 0; i < dadosCubos.length; i++) {
      atualizarCubo(dadosCubos[i], sortearDado(faces), faces);
    }
  }, 100);

  // Finaliza a rolagem após 700ms, assentando os cubos na perspectiva 3D
  animacaoTimeout = setTimeout(() => {
    clearInterval(animacaoIntervalo);
    animacaoIntervalo = null;

    let total = 0;
    for (let i = 0; i < dadosCubos.length; i++) {
      const valorFinal = sortearDado(faces);
      total += valorFinal;
      atualizarCubo(dadosCubos[i], valorFinal, faces);
      dadosCubos[i].classList.remove('dt-rolando');
      dadosCubos[i].classList.add('dt-assentando');
      dadosCenarios[i].classList.remove('dt-em-rolagem');
    }

    somaTotal.textContent = t.soma_total + total;
    somaTotal.hidden = false;
    btnLancar.disabled = false;
    animacaoTimeout = null;
  }, 700);
});

// Reseta todos os campos, animações e saídas para o estado inicial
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
