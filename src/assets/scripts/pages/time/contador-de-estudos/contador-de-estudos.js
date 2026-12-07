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

// Gerencia o armazenamento em memória na sessão conforme restrições de ambiente do Tap to Tool
function carregarRegistrosSessao() {
  registros = [...memoriaRegistros];
  segundosTotal = registros.reduce((acc, reg) => acc + reg.tempo, 0);
  atualizarDisplayTotal();
  renderizarLista();
}

function salvarRegistroSessao(disciplina, tempo) {
  const novoRegistro = { disciplina, tempo, timestamp: Date.now() };
  memoriaRegistros.unshift(novoRegistro);
  registros = [...memoriaRegistros];
}

function limparRegistrosSessao() {
  memoriaRegistros = [];
  registros = [];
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
    salvarRegistroSessao(nomeDisciplina, segundosBloco);
    segundosTotal += segundosBloco;
    atualizarDisplayTotal();
    renderizarLista();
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
  limparRegistrosSessao();
  
  atualizarDisplay();
  atualizarDisplayTotal();
  renderizarLista();
  inputDisciplina.value = '';
  inputDisciplina.disabled = false;
});

// Inicialização dos dados da sessão atual
carregarRegistrosSessao();
