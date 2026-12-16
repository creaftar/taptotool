const raiz = document.getElementById('cea-app');
const t = JSON.parse(raiz.dataset.i18n);

const elAcertos = document.getElementById('cea-valor-acertos');
const elErros = document.getElementById('cea-valor-erros');
const elTaxa = document.getElementById('cea-taxa-acerto');
const btnAcerto = document.getElementById('cea-btn-acerto');
const btnErro = document.getElementById('cea-btn-erro');
const btnZerar = document.getElementById('cea-btn-zerar');

let acertos = 0;
let erros = 0;

function atualizarInterface() {
  elAcertos.textContent = acertos;
  elErros.textContent = erros;

  const total = acertos + erros;
  let taxa = 0;

  if (total > 0) {
    taxa = (acertos / total) * 100;
  }

  elTaxa.textContent = taxa.toFixed(1).replace('.0', '') + '%';
}

btnAcerto.addEventListener('click', () => {
  if (acertos < 999999999) {
    acertos++;
    atualizarInterface();
  }
});

btnErro.addEventListener('click', () => {
  if (erros < 999999999) {
    erros++;
    atualizarInterface();
  }
});

btnZerar.addEventListener('click', () => {
  acertos = 0;
  erros = 0;
  atualizarInterface();
});
