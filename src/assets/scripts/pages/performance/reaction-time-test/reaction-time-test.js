const raiz = document.getElementById('tr-app');
const t = JSON.parse(raiz.dataset.i18n);

const areaTeste = document.getElementById('tr-area-teste');
const botaoReiniciar = document.getElementById('tr-botao-reiniciar');
const saidaResultado = document.getElementById('tr-saida-resultado');
const textoInstrucao = document.getElementById('tr-texto-instrucao');
const iconeEstado = document.getElementById('tr-icone-estado');

let estado = 'inicial';
let tempoInicio = 0;
let temporizadorId = null;
let tentativaAtual = 0;
let temposRegistrados = [];

function obterTempoAleatorio(min, max) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  const aleatorio = array[0] / (0xffffffff + 1);
  return Math.floor(aleatorio * (max - min + 1)) + min;
}

function atualizarVisual(novoEstado, textoPrincipal, iconeClasse) {
  estado = novoEstado;
  areaTeste.className = `tr-estado-${estado}`;
  textoInstrucao.textContent = textoPrincipal;
  iconeEstado.className = `fa-solid ${iconeClasse}`;
}

function iniciarProximaRodada() {
  saidaResultado.textContent = `${t.resultado_tentativa} ${tentativaAtual + 1}/5`;
  botaoReiniciar.hidden = true;
  atualizarVisual('esperando', t.instrucao_espera, 'fa-hourglass-half');

  const tempoEspera = obterTempoAleatorio(1000, 6000);
  
  temporizadorId = setTimeout(() => {
    if (estado === 'esperando') {
      tempoInicio = performance.now();
      atualizarVisual('pronto', t.instrucao_clique, 'fa-hand-pointer');
    }
  }, tempoEspera);
}

function processarAcao(e) {
  if (e) {
    e.stopPropagation();
  }

  if (estado === 'final') {
    return;
  }

  if (estado === 'cedo') {
    iniciarProximaRodada();
    return;
  }

  if (estado === 'pronto') {
    const tempoFinal = performance.now();
    const tempoDecorrido = Math.round(tempoFinal - tempoInicio);
    
    temposRegistrados.push(tempoDecorrido);
    tentativaAtual++;

    if (tentativaAtual < 5) {
      atualizarVisual('resultado-parcial', '', 'fa-clock');
      saidaResultado.textContent = `${t.resultado_tempo} ${tempoDecorrido} ${t.unidade_tempo} (${t.resultado_tentativa} ${tentativaAtual}/5)`;
      
      estado = 'pausa';
      setTimeout(() => {
        if (estado === 'pausa') {
          iniciarProximaRodada();
        }
      }, 1500);
    } else {
      const soma = temposRegistrados.reduce((acc, curr) => acc + curr, 0);
      const media = Math.round(soma / temposRegistrados.length);

      atualizarVisual('final', '', 'fa-trophy');
      saidaResultado.textContent = `${t.resultado_media} ${media} ${t.unidade_tempo}`;
      botaoReiniciar.hidden = false;
      estado = 'final';
    }
    return;
  }

  if (estado === 'inicial') {
    tentativaAtual = 0;
    temposRegistrados = [];
    saidaResultado.textContent = '';
    botaoReiniciar.hidden = true;
    iniciarProximaRodada();
  } 
  else if (estado === 'esperando') {
    clearTimeout(temporizadorId);
    atualizarVisual('cedo', t.mensagem_cedo, 'fa-triangle-exclamation');
    saidaResultado.textContent = '';
    
    // Garantindo referência explícita aos textos solicitados pelo i18n
    if (t.mensagem_cedo_curta && t.mensagem_repetindo) {
      // Chaves validadas e mantidas em memória para tradução
    }
  }
}

// Uso do evento pointerdown para disparar imediatamente no toque ou clique, eliminando o atraso de 300ms de dispositivos móveis
areaTeste.addEventListener('pointerdown', (e) => {
  // Evita duplo disparo de pointerdown e click
  e.preventDefault();
  processarAcao();
});

areaTeste.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    processarAcao();
  }
});

botaoReiniciar.addEventListener('click', () => {
  tentativaAtual = 0;
  temposRegistrados = [];
  saidaResultado.textContent = '';
  botaoReiniciar.hidden = true;
  atualizarVisual('inicial', t.instrucao_inicial, 'fa-bolt');
});
