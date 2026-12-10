const raiz = document.getElementById('pom-app');
const t = JSON.parse(raiz.dataset.i18n);

const btnPomodoro = document.getElementById('pom-modo-pomodoro');
const btnPausaCurta = document.getElementById('pom-modo-pausa-curta');
const btnPausaLonga = document.getElementById('pom-modo-pausa-longa');
const displayTempo = document.getElementById('pom-display-tempo');
const botaoIniciar = document.getElementById('pom-botao-iniciar');
const botaoProximo = document.getElementById('pom-botao-proximo');
const indicadorStatus = document.getElementById('pom-indicador-status');
const listaTarefas = document.getElementById('pom-lista-tarefas');
const botaoAdicionarTarefa = document.getElementById('pom-botao-adicionar-tarefa');
const formularioTarefa = document.getElementById('pom-formulario-tarefa');
const inputNomeTarefa = document.getElementById('pom-input-nome-tarefa');
const inputEstimativaTarefa = document.getElementById('pom-input-estimativa-tarefa');
const botaoSalvarTarefa = document.getElementById('pom-botao-salvar-tarefa');
const botaoCancelarTarefa = document.getElementById('pom-botao-cancelar-tarefa');

let modoAtual = 'pomodoro';
let tempos = {
  pomodoro: 25 * 60,
  'pausa-curta': 5 * 60,
  'pausa-longa': 15 * 60
};
let tempoRestante = tempos.pomodoro;
let temporizadorId = null;
let rodando = false;
let tarefas = [];
let tarefaAtivaId = null;
let contadorCiclosPomodoro = 0;

// Funções de Persistência com IndexedDB (nativo, sem bibliotecas externas)
function abrirBancoDados() {
  return new Promise((resolve, reject) => {
    const requisicao = indexedDB.open('TapToToolPomodoroDB', 1);
    requisicao.onerror = () => reject(requisicao.error);
    requisicao.onsuccess = () => resolve(requisicao.result);
    requisicao.onupgradeneeded = (evento) => {
      const db = evento.target.result;
      if (!db.objectStoreNames.contains('estado')) {
        db.createObjectStore('estado');
      }
    };
  });
}

async function salvarEstadoNoDB() {
  try {
    const db = await abrirBancoDados();
    const transacao = db.transaction('estado', 'readwrite');
    const store = transacao.objectStore('estado');
    const dados = {
      tempoRestante,
      modoAtual,
      contadorCiclosPomodoro,
      tarefas,
      tarefaAtivaId
    };
    store.put(dados, 'sessao');
  } catch (e) {
    // Fallback silencioso em caso de restrições severas do navegador
  }
}

async function carregarEstadoDoDB() {
  try {
    const db = await abrirBancoDados();
    return new Promise((resolve) => {
      const transacao = db.transaction('estado', 'readonly');
      const store = transacao.objectStore('estado');
      const requisicao = store.get('sessao');
      requisicao.onsuccess = () => {
        if (requisicao.result) {
          const res = requisicao.result;
          if (typeof res.tempoRestante === 'number') tempoRestante = res.tempoRestante;
          if (typeof res.modoAtual === 'string') modoAtual = res.modoAtual;
          if (typeof res.contadorCiclosPomodoro === 'number') contadorCiclosPomodoro = res.contadorCiclosPomodoro;
          if (Array.isArray(res.tarefas)) tarefas = res.tarefas;
          if (res.tarefaAtivaId !== undefined) tarefaAtivaId = res.tarefaAtivaId;
        }
        resolve();
      };
      requisicao.onerror = () => resolve();
    });
  } catch (e) {
    // Fallback silencioso
  }
}

function atualizarDisplay() {
  const minutos = Math.floor(tempoRestante / 60);
  const segundos = tempoRestante % 60;
  displayTempo.textContent = `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
  document.title = `${displayTempo.textContent} - Pomodoro`;
}

function aplicarModoVisual() {
  btnPomodoro.classList.remove('pom-ativo');
  btnPausaCurta.classList.remove('pom-ativo');
  btnPausaLonga.classList.remove('pom-ativo');

  if (modoAtual === 'pomodoro') {
    btnPomodoro.classList.add('pom-ativo');
    indicadorStatus.textContent = t.tempo_foco;
  } else {
    if (modoAtual === 'pausa-curta') btnPausaCurta.classList.add('pom-ativo');
    else btnPausaLonga.classList.add('pom-ativo');
    indicadorStatus.textContent = t.tempo_pausa;
  }
  atualizarDisplay();
}

function alterarModo(novoModo) {
  pararTemporizador();
  modoAtual = novoModo;
  tempoRestante = tempos[modoAtual];
  aplicarModoVisual();
  botaoProximo.hidden = true;
  salvarEstadoNoDB();
}

function iniciarTemporizador() {
  if (rodando) {
    pararTemporizador();
    return;
  }

  rodando = true;
  botaoIniciar.textContent = t.botao_pausar;
  botaoProximo.hidden = true;

  let tempoFim = Date.now() + tempoRestante * 1000;

  temporizadorId = setInterval(() => {
    const agora = Date.now();
    tempoRestante = Math.round((tempoFim - agora) / 1000);

    if (tempoRestante <= 0) {
      tempoRestante = 0;
      atualizarDisplay();
      pararTemporizador();
      tocarAlerta();
      
      if (modoAtual === 'pomodoro') {
        incrementarProgressoTarefaAtiva();
      }

      transitarProximoModo();
      return;
    }

    atualizarDisplay();
    salvarEstadoNoDB();
  }, 250);
}

function pararTemporizador() {
  rodando = false;
  clearInterval(temporizadorId);
  temporizadorId = null;
  botaoIniciar.textContent = t.botao_iniciar;
  if (!rodando && tempoRestante < tempos[modoAtual]) {
    botaoProximo.hidden = false;
  }
  salvarEstadoNoDB();
}

function tocarAlerta() {
  try {
    const contextoAudio = new (window.AudioContext || window.webkitAudioContext)();
    const oscilador = contextoAudio.createOscillator();
    const ganho = contextoAudio.createGain();
    oscilador.type = 'sine';
    oscilador.frequency.setValueAtTime(587.33, contextoAudio.currentTime);
    ganho.gain.setValueAtTime(0.1, contextoAudio.currentTime);
    oscilador.connect(ganho);
    ganho.connect(contextoAudio.destination);
    oscilador.start();
    oscilador.stop(contextoAudio.currentTime + 0.6);
  } catch (e) {
    // Fallback silencioso se Web Audio API não estiver disponível
  }
}

function transitarProximoModo() {
  if (modoAtual === 'pomodoro') {
    contadorCiclosPomodoro++;
    if (contadorCiclosPomodoro % 4 === 0) {
      alterarModo('pausa-longa');
    } else {
      alterarModo('pausa-curta');
    }
  } else {
    alterarModo('pomodoro');
  }
}

function incrementarProgressoTarefaAtiva() {
  if (!tarefaAtivaId && tarefas.length > 0) {
    const primeiraPendente = tarefas.find(tItem => tItem.concluidos < tItem.estimativa) || tarefas[0];
    tarefaAtivaId = primeiraPendente.id;
  }

  const tarefaAtiva = tarefas.find(tItem => tItem.id === tarefaAtivaId);
  if (tarefaAtiva) {
    if (tarefaAtiva.concluidos < tarefaAtiva.estimativa) {
      tarefaAtiva.concluidos++;
    }
    
    if (tarefaAtiva.concluidos >= tarefaAtiva.estimativa) {
      const proximaNaoConcluida = tarefas.find(tItem => tItem.concluidos < tItem.estimativa);
      if (proximaNaoConcluida) {
        tarefaAtivaId = proximaNaoConcluida.id;
      }
    }
  }
  renderizarTarefas();
  salvarEstadoNoDB();
}

function renderizarTarefas() {
  if (tarefas.length > 0) {
    const ativaAtual = tarefas.find(tItem => tItem.id === tarefaAtivaId);
    if (!ativaAtual || ativaAtual.concluidos >= ativaAtual.estimativa) {
      const proximaPendente = tarefas.find(tItem => tItem.concluidos < tItem.estimativa);
      if (proximaPendente) {
        tarefaAtivaId = proximaPendente.id;
      } else {
        tarefaAtivaId = tarefas[0].id;
      }
    }
  } else {
    tarefaAtivaId = null;
  }

  listaTarefas.textContent = '';
  if (tarefas.length === 0) {
    return;
  }

  tarefas.forEach((tarefa, indice) => {
    const elementoTarefa = document.createElement('div');
    elementoTarefa.className = 'pom-item-tarefa';
    if (tarefa.id === tarefaAtivaId) {
      elementoTarefa.classList.add('pom-tarefa-selecionada');
    }
    if (tarefa.concluidos >= tarefa.estimativa) {
      elementoTarefa.classList.add('pom-concluida');
    }

    const info = document.createElement('span');
    info.className = 'pom-tarefa-info';
    info.textContent = tarefa.nome;

    const estimativa = document.createElement('span');
    estimativa.className = 'pom-tarefa-estimativa';
    estimativa.textContent = ` (${tarefa.concluidos}/${tarefa.estimativa})`;

    const acoes = document.createElement('div');
    acoes.className = 'pom-tarefa-acoes';

    const btnConcluir = document.createElement('button');
    btnConcluir.type = 'button';
    btnConcluir.className = 'pom-btn-acao';
    btnConcluir.setAttribute('aria-label', t.tarefa_concluida);
    btnConcluir.title = t.tarefa_concluida;
    
    const iconeConcluir = document.createElement('i');
    iconeConcluir.className = 'fa-solid fa-check';
    iconeConcluir.setAttribute('aria-hidden', 'true');
    btnConcluir.appendChild(iconeConcluir);

    btnConcluir.addEventListener('click', () => {
      if (tarefa.concluidos < tarefa.estimativa) {
        tarefa.concluidos++;
      } else {
        tarefa.concluidos = 0;
      }
      renderizarTarefas();
      salvarEstadoNoDB();
    });

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = 'pom-btn-acao';
    btnExcluir.setAttribute('aria-label', t.botao_cancelar);
    btnExcluir.title = t.botao_cancelar;

    const iconeExcluir = document.createElement('i');
    iconeExcluir.className = 'fa-solid fa-trash';
    iconeExcluir.setAttribute('aria-hidden', 'true');
    btnExcluir.appendChild(iconeExcluir);

    btnExcluir.addEventListener('click', () => {
      tarefas.splice(indice, 1);
      renderizarTarefas();
      salvarEstadoNoDB();
    });

    elementoTarefa.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      tarefaAtivaId = tarefa.id;
      renderizarTarefas();
      salvarEstadoNoDB();
    });

    acoes.appendChild(btnConcluir);
    acoes.appendChild(btnExcluir);
    
    elementoTarefa.appendChild(info);
    elementoTarefa.appendChild(estimativa);
    elementoTarefa.appendChild(acoes);

    listaTarefas.appendChild(elementoTarefa);
  });
}

btnPomodoro.addEventListener('click', () => alterarModo('pomodoro'));
btnPausaCurta.addEventListener('click', () => alterarModo('pausa-curta'));
btnPausaLonga.addEventListener('click', () => alterarModo('pausa-longa'));

botaoIniciar.addEventListener('click', iniciarTemporizador);

botaoProximo.addEventListener('click', () => {
  if (modoAtual === 'pomodoro') {
    incrementarProgressoTarefaAtiva();
  }
  transitarProximoModo();
});

botaoAdicionarTarefa.addEventListener('click', () => {
  formularioTarefa.hidden = false;
  botaoAdicionarTarefa.hidden = true;
  inputNomeTarefa.focus();
});

botaoCancelarTarefa.addEventListener('click', () => {
  formularioTarefa.hidden = true;
  botaoAdicionarTarefa.hidden = false;
  inputNomeTarefa.value = '';
  inputEstimativaTarefa.value = '1';
});

botaoSalvarTarefa.addEventListener('click', () => {
  const nome = inputNomeTarefa.value.trim();
  if (!nome) {
    inputNomeTarefa.focus();
    return;
  }

  let estimativa = parseInt(inputEstimativaTarefa.value, 10);
  if (isNaN(estimativa) || estimativa < 1) {
    estimativa = 1;
  }

  const arrayAleatorio = new Uint32Array(1);
  crypto.getRandomValues(arrayAleatorio);
  const idUnico = 't_' + arrayAleatorio[0].toString(36);

  tarefas.push({
    id: idUnico,
    nome: nome,
    estimativa: estimativa,
    concluidos: 0
  });

  inputNomeTarefa.value = '';
  inputEstimativaTarefa.value = '1';
  formularioTarefa.hidden = true;
  botaoAdicionarTarefa.hidden = false;
  renderizarTarefas();
  salvarEstadoNoDB();
});

window.addEventListener('beforeunload', () => {
  salvarEstadoNoDB();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    salvarEstadoNoDB();
  }
});

// Inicialização assíncrona recuperando os dados salvos
carregarEstadoDoDB().then(() => {
  aplicarModoVisual();
  renderizarTarefas();
});
