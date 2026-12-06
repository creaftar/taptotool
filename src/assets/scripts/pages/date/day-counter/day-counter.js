const raiz = document.getElementById('dc-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputInicio = document.getElementById('dc-data-inicio');
const inputFim = document.getElementById('dc-data-fim');
const checkIncluirFim = document.getElementById('dc-incluir-fim');
const outputDias = document.getElementById('dc-resultado-dias');
const outputDetalhes = document.getElementById('dc-resultado-detalhes');
const blocoErro = document.getElementById('dc-erro');

function calcularDiferenca() {
  const valInicio = inputInicio.value;
  const valFim = inputFim.value;

  blocoErro.hidden = true;
  blocoErro.textContent = '';

  // Caso de borda: datas vazias
  if (!valInicio || !valFim) {
    outputDias.textContent = '--';
    outputDetalhes.textContent = '';
    if (valInicio || valFim) {
      blocoErro.textContent = t.erro_data_vazia;
      blocoErro.hidden = false;
    }
    return;
  }

  const [anoInicio, mesInicio, diaInicio] = valInicio.split('-').map(Number);
  const [anoFim, mesFim, diaFim] = valFim.split('-').map(Number);

  // Validação básica de datas inválidas geradas manualmente ou pelo navegador
  const dataInicioObj = new Date(anoInicio, mesInicio - 1, diaInicio);
  const dataFimObj = new Date(anoFim, mesFim - 1, diaFim);

  if (
    dataInicioObj.getFullYear() !== anoInicio ||
    dataInicioObj.getMonth() !== mesInicio - 1 ||
    dataInicioObj.getDate() !== diaInicio ||
    dataFimObj.getFullYear() !== anoFim ||
    dataFimObj.getMonth() !== mesFim - 1 ||
    dataFimObj.getDate() !== diaFim
  ) {
    outputDias.textContent = '--';
    outputDetalhes.textContent = '';
    blocoErro.textContent = t.erro_data_vazia;
    blocoErro.hidden = false;
    return;
  }

  // Caso de borda: data de início posterior à data de fim
  if (dataInicioObj > dataFimObj) {
    outputDias.textContent = '--';
    outputDetalhes.textContent = '';
    blocoErro.textContent = t.erro_data_posterior;
    blocoErro.hidden = false;
    return;
  }

  // Cálculo da diferença em milissegundos convertidos para dias (calendário local)
  const diffTime = dataFimObj.getTime() - dataInicioObj.getTime();
  let diffDias = Math.round(diffTime / (1000 * 60 * 60 * 24));

  // Regra: se a caixa de inclusão estiver marcada, soma 1 dia
  if (checkIncluirFim.checked) {
    diffDias += 1;
  }

  outputDias.textContent = diffDias;

  // Cálculo de semanas e anos aproximados para exibição em detalhes
  const semanasAprox = (diffDias / 7).toFixed(1).replace('.', ',');
  const anosAprox = (diffDias / 365.25).toFixed(1).replace('.', ',');
  
  const textoSemanas = t.detalhes_semanas.replace('{semanas}', semanasAprox);
  const textoAnos = t.detalhes_anos.replace('{anos}', anosAprox);

  outputDetalhes.textContent = `${textoSemanas} | ${textoAnos}`;
}

inputInicio.addEventListener('input', calcularDiferenca);
inputFim.addEventListener('input', calcularDiferenca);
checkIncluirFim.addEventListener('change', calcularDiferenca);
