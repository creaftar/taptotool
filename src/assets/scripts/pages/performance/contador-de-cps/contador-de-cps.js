const raiz = document.getElementById('cps-app');
const t = JSON.parse(raiz.dataset.i18n);

const tempoSelect = document.getElementById('cps-tempo-select');
const areaClique = document.getElementById('cps-area-clique');
const tempoRestanteEl = document.getElementById('cps-tempo-restante');
const cliquesAtuaisEl = document.getElementById('cps-cliques-atuais');
const resultadoFinalEl = document.getElementById('cps-resultado-final');
const btnReiniciar = document.getElementById('cps-btn-reiniciar');

let tempoTotal = 5;
let tempoRestante = 5;
let cliques = 0;
let emAndamento = false;
let testeFinalizado = false;
let timerId = null;

function atualizarTempoRestanteTexto() {
  tempoRestanteEl.textContent = tempoRestante;
}

function atualizarCliquesTexto() {
  cliquesAtuaisEl.textContent = cliques;
}

tempoSelect.addEventListener('change', () => {
  if (emAndamento) return;
  const valor = parseInt(tempoSelect.value, 10);
  if (valor === 5 || valor === 10 || valor === 15) {
    tempoTotal = valor;
  } else {
    tempoTotal = 5;
  }
  tempoRestante = tempoTotal;
  atualizarTempoRestanteTexto();
});

areaClique.addEventListener('click', () => {
  if (testeFinalizado) return;

  if (!emAndamento) {
    emAndamento = true;
    tempoSelect.disabled = true;

    timerId = setInterval(() => {
      tempoRestante--;
      atualizarTempoRestanteTexto();

      if (tempoRestante <= 0) {
        clearInterval(timerId);
        finalizarTeste();
      }
    }, 1000);
  }

  cliques++;
  atualizarCliquesTexto();
});

function finalizarTeste() {
  emAndamento = false;
  testeFinalizado = true;

  const duracaoEfetiva = tempoTotal > 0 ? tempoTotal : 5;
  const cpsCalculado = (cliques / duracaoEfetiva).toFixed(2);

  resultadoFinalEl.textContent = `${t.resultado_cps_rotulo} ${cpsCalculado} (${cliques} cliques em ${duracaoEfetiva}s)`;
  resultadoFinalEl.hidden = false;
  btnReiniciar.hidden = false;
  areaClique.hidden = true;
}

btnReiniciar.addEventListener('click', () => {
  if (timerId) {
    clearInterval(timerId);
  }

  const valorSelecionado = parseInt(tempoSelect.value, 10);
  tempoTotal = (valorSelecionado === 5 || valorSelecionado === 10 || valorSelecionado === 15) ? valorSelecionado : 5;
  tempoRestante = tempoTotal;
  cliques = 0;
  emAndamento = false;
  testeFinalizado = false;
  timerId = null;

  tempoSelect.disabled = false;
  atualizarTempoRestanteTexto();
  atualizarCliquesTexto();

  resultadoFinalEl.hidden = true;
  resultadoFinalEl.textContent = '';
  btnReiniciar.hidden = true;
  areaClique.hidden = false;
});

atualizarTempoRestanteTexto();
atualizarCliquesTexto();
