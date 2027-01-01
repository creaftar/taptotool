const raiz = document.getElementById('md-app');
const t = JSON.parse(raiz.dataset.i18n);

// Seleção de elementos
const btnLancar = document.getElementById('md-botao-lancar');
const btnResetar = document.getElementById('md-botao-resetar');
const divResultado = document.getElementById('md-resultado');
const elTotal = document.getElementById('md-total');
const elTotalCara = document.getElementById('md-total-cara');
const elTotalCoroa = document.getElementById('md-total-coroa');
const elPorcentagemCara = document.getElementById('md-porcentagem-cara');
const elPorcentagemCoroa = document.getElementById('md-porcentagem-coroa');

// Estado da aplicação
let estatisticas = {
  total: 0,
  cara: 0,
  coroa: 0
};

// Acumulador de rotações para manter a continuidade fluida do eixo Y
let totalRotacoesY = 35;

// Função segura para gerar número aleatório usando crypto (sem viés de módulo)
function sortearMoeda() {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % 2 === 0 ? 'cara' : 'coroa';
}

// Atualiza os elementos visuais de estatísticas
function atualizarInterface() {
  elTotal.textContent = estatisticas.total.toLocaleString();
  elTotalCara.textContent = estatisticas.cara.toLocaleString();
  elTotalCoroa.textContent = estatisticas.coroa.toLocaleString();

  if (estatisticas.total === 0) {
    elPorcentagemCara.textContent = '0%';
    elPorcentagemCoroa.textContent = '0%';
  } else {
    const pCara = ((estatisticas.cara / estatisticas.total) * 100).toFixed(1);
    const pCoroa = ((estatisticas.coroa / estatisticas.total) * 100).toFixed(1);
    elPorcentagemCara.textContent = `${pCara}%`;
    elPorcentagemCoroa.textContent = `${pCoroa}%`;
  }
}

// Executa a animação inicial usando exatamente o mesmo comportamento visual do reset
function dispararAnimacaoInicial() {
  estatisticas.total = 0;
  estatisticas.cara = 0;
  estatisticas.coroa = 0;
  totalRotacoesY = 35;

  const spanTexto = divResultado.querySelector('.md-valor-texto');
  if (spanTexto) spanTexto.textContent = t.aguardando_lancamento;
  divResultado.classList.remove('md-cara', 'md-coroa', 'md-animating');
  
  const coinObject = divResultado.querySelector('.md-coin-object');
  if (coinObject) {
    coinObject.style.transform = 'rotateY(35deg) rotateX(15deg) rotateZ(0deg)';
  }

  atualizarInterface();
}

// Evento de lançamento com animação natural de arremesso vertical e rotação sincronizada
btnLancar.addEventListener('click', () => {
  btnLancar.disabled = true;
  btnResetar.disabled = true;

  divResultado.classList.remove('md-cara', 'md-coroa');
  divResultado.classList.add('md-animating');
  const spanTexto = divResultado.querySelector('.md-valor-texto');
  if (spanTexto) spanTexto.textContent = '...';

  // 1. Sorteia o resultado ANTES da animação para garantir correspondência exata
  const resultado = sortearMoeda();
  
  // 2. Define o ângulo alvo exato para a face sorteada
  const voltasExtras = 2160;
  const faceAlvo = resultado === 'coroa' ? 180 : 0;
  
  const restoAtual = totalRotacoesY % 360;
  const diferenca = (faceAlvo - restoAtual + 360) % 360;
  totalRotacoesY += voltasExtras + diferenca;
  
  const coinObject = divResultado.querySelector('.md-coin-object');
  if (coinObject) {
    coinObject.style.setProperty('--target-rot', `${totalRotacoesY}deg`);
    coinObject.style.transform = `rotateY(${totalRotacoesY}deg) rotateX(0deg) rotateZ(0deg)`;
  }

  // Duração exata sincronizada com a animação CSS (1600ms)
  setTimeout(() => {
    estatisticas.total++;
    if (resultado === 'cara') {
      estatisticas.cara++;
      if (spanTexto) spanTexto.textContent = t.rotulo_cara.replace(':', '');
      divResultado.classList.add('md-cara');
    } else {
      estatisticas.coroa++;
      if (spanTexto) spanTexto.textContent = t.rotulo_coroa.replace(':', '');
      divResultado.classList.add('md-coroa');
    }

    divResultado.classList.remove('md-animating');
    
    if (coinObject) {
      coinObject.style.transform = `rotateY(${totalRotacoesY}deg) rotateX(0deg) rotateZ(0deg)`;
    }

    atualizarInterface();

    btnLancar.disabled = false;
    btnResetar.disabled = false;
  }, 1600);
});

// Evento de resetar estatísticas (limpa os dados sem disparar animações na moeda)
btnResetar.addEventListener('click', () => {
  dispararAnimacaoInicial();
});

// Dispara a animação automática ao abrir a página (idêntica ao reset)
dispararAnimacaoInicial();
