const raiz = document.getElementById('cte-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputDisciplina = document.getElementById('cte-disciplina');
const btnIniciar = document.getElementById('cte-iniciar');
const btnPausar = document.getElementById('cte-pausar');
const btnParar = document.getElementById('cte-parar');
const btnLimpar = document.getElementById('cte-limpar');
const displayTempo = document.getElementById('cte-tempo-display');
const listaRegistros = document.getElementById('cte-lista-registros');
const displayTempoTotal = document.getElementById('cte-tempo-total');

let segundosBloco = 0;
let segundosTotal = 0;
let intervalo = null;
let estado = 'parado';
let registros = [];
let memoriaRegistros = [];
let usarMemoriaFallback = false;

// Gerenciamento do IndexedDB com fallback para memória se indisponível
function abrirBancoDados() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      usarMemoriaFallback = true;
      resolve(null);
      return;
    }
    const requisicao = indexedDB.open('tap_to_tool_estudos', 1);
    requisicao.onupgradeneeded = (evento) => {
      const db = evento.target.result;
      if (!db.objectStoreNames.contains('blocos')) {
        db.createObjectStore('blocos', { keyPath: 'id', autoIncrement: true });
      }
    };
    requisicao.onsuccess = (evento) => resolve(evento.target.result);
    requisicao.onerror = () => {
      usarMemoriaFallback = true;
      resolve(null);
    };
  });
}

async function carregarRegistrosDB() {
  if (usarMemoriaFallback) {
    registros = [...memoriaRegistros];
    recalcularTotaisERenderizar();
    return;
  }
  
  try {
    const db = await abrirBancoDados();
    if (!db) {
      registros = [...memoriaRegistros];
      recalcularTotaisERenderizar();
      return;
    }
    const transacao = db.transaction('blocos', 'readonly');
    const store = transacao.objectStore('blocos');
    const requisicao = store.getAll();
    
    requisicao.onsuccess = (evento) => {
      const resultado = evento.target.result || [];
      // Ordena decrescente por timestamp
      resultado.sort((a, b) => b.timestamp - a.timestamp);
      registros = resultado;
      recalcularTotaisERenderizar();
    };
    requisicao.onerror = () => {
      registros = [...memoriaRegistros];
      recalcularTotaisERenderizar();
    };
  } catch (err) {
    registros = [...memoriaRegistros];
    recalcularTotaisERenderizar();
  }
}

async function salvarRegistroDB(disciplina, tempo) {
  const novoRegistro = { disciplina, tempo, timestamp: Date.now() };
  
  if (usarMemoriaFallback) {
    memoriaRegistros.unshift(novoRegistro);
    registros = [...memoriaRegistros];
    recalcularTotaisERenderizar();
    return;
  }

  try {
    const db = await abrirBancoDados();
    if (!db) {
      memoriaRegistros.unshift(novoRegistro);
      registros = [...memoriaRegistros];
      recalcularTotaisERenderizar();
      return;
    }
    const transacao = db.transaction('blocos', 'readwrite');
    const store = transacao.objectStore('blocos');
    store.add(novoRegistro);
    
    transacao.oncomplete = () => {
      carregarRegistrosDB();
    };
    transacao.onerror = () => {
      memoriaRegistros.unshift(novoRegistro);
      registros = [...memoriaRegistros];
      recalcularTotaisERenderizar();
    };
  } catch (err) {
    memoriaRegistros.unshift(novoRegistro);
    registros = [...memoriaRegistros];
    recalcularTotaisERenderizar();
  }
}

async function limparRegistrosDB() {
  memoriaRegistros = [];
  
  if (usarMemoriaFallback) {
    registros = [];
    recalcularTotaisERenderizar();
    return;
  }

  try {
    const db = await abrirBancoDados();
    if (!db) {
      registros = [];
      recalcularTotaisERenderizar();
      return;
    }
    const transacao = db.transaction('blocos', 'readwrite');
    const store = transacao.objectStore('blocos');
    store.clear();
    
    transacao.oncomplete = () => {
      registros = [];
      recalcularTotaisERenderizar();
    };
    transacao.onerror = () => {
      registros = [];
      recalcularTotaisERenderizar();
    };
  } catch (err) {
    registros = [];
    recalcularTotaisERenderizar();
  }
}

function recalcularTotaisERenderizar() {
  segundosTotal = registros.reduce((acc, reg) => acc + reg.tempo, 0);
  atualizarDisplayTotal();
  renderizarLista();
}

function formatarTempo(totalSegundos) {
  const horas = Math.floor(totalSegundos / 3600).toString().padStart(2, '0');
  const minutos = Math.floor((totalSegundos % 3600) / 60).toString().padStart(2, '0');
  const segundos = (totalSegundos % 60).toString().padStart(2, '0');
  return `${horas}:${minutos}:${segundos}`;
}

function atualizarDisplay() {
  displayTempo.textContent = formatarTempo(segundosBloco);
}

function atualizarDisplayTotal() {
  displayTempoTotal.textContent = formatarTempo(segundosTotal);
}

function renderizarLista() {
  while (listaRegistros.firstChild) {
    listaRegistros.removeChild(listaRegistros.firstChild);
  }

  if (registros.length === 0) {
    const liVazio = document.createElement('li');
    liVazio.className = 'cte-vazio';
    liVazio.textContent = t.mensagem_sem_registros;
    listaRegistros.appendChild(liVazio);
    return;
  }

  registros.forEach((reg) => {
    const li = document.createElement('li');
    li.className = 'cte-item-registro';
    
    const spanNome = document.createElement('span');
    spanNome.textContent = reg.disciplina;
    
    const spanTempo = document.createElement('span');
    spanTempo.textContent = formatarTempo(reg.tempo);
    
    li.appendChild(spanNome);
    li.appendChild(spanTempo);
    listaRegistros.appendChild(li);
  });
}

btnIniciar.addEventListener('click', () => {
  if (estado === 'rodando') return;

  estado = 'rodando';
  inputDisciplina.disabled = true;

  if (!intervalo) {
    intervalo = setInterval(() => {
      segundosBloco++;
      atualizarDisplay();
    }, 1000);
  }
});

btnPausar.addEventListener('click', () => {
  if (estado !== 'rodando') return;

  estado = 'pausado';
  clearInterval(intervalo);
  intervalo = null;
});

btnParar.addEventListener('click', () => {
  if (estado === 'parado' && segundosBloco === 0) return;

  let nomeDisciplina = inputDisciplina.value.trim();
  if (nomeDisciplina === '') {
    nomeDisciplina = 'Estudo Geral';
  }

  if (segundosBloco > 0) {
    salvarRegistroDB(nomeDisciplina, segundosBloco);
  }

  clearInterval(intervalo);
  intervalo = null;
  estado = 'parado';
  segundosBloco = 0;
  atualizarDisplay();
  inputDisciplina.value = '';
  inputDisciplina.disabled = false;
});

btnLimpar.addEventListener('click', () => {
  clearInterval(intervalo);
  intervalo = null;
  estado = 'parado';
  segundosBloco = 0;
  segundosTotal = 0;
  limparRegistrosDB();
  
  atualizarDisplay();
  atualizarDisplayTotal();
  inputDisciplina.value = '';
  inputDisciplina.disabled = false;
});

// Inicialização dos dados ao carregar a página
carregarRegistrosDB();
