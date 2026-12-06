const raiz = document.getElementById('cnpj-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputPontuacao = document.getElementById('cnpj-pontuacao');
const inputQuantidade = document.getElementById('cnpj-quantidade');
const btnGerar = document.getElementById('cnpj-btn-gerar');
const btnCopiar = document.getElementById('cnpj-btn-copiar');
const areaSaida = document.getElementById('cnpj-saida');
const aviso = document.getElementById('cnpj-aviso');

// Gera números aleatórios seguros sem viés de módulo
function gerarDigitoAleatorio(max) {
  const array = new Uint32Array(1);
  const limiteMaximo = Math.floor(4294967296 / max) * max;
  let valor;
  do {
    crypto.getRandomValues(array);
    valor = array[0];
  } while (valor >= limiteMaximo);
  return valor % max;
}

// Calcula o dígito verificador do CNPJ
function calcularDigito(base, pesos) {
  let soma = 0;
  for (let i = 0; i < base.length; i++) {
    soma += parseInt(base[i], 10) * pesos[i];
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

// Gera um único CNPJ válido
function gerarCnpjUnico() {
  let base = '';
  for (let i = 0; i < 8; i++) {
    base += gerarDigitoAleatorio(10);
  }
  base += '0001';

  const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const digito1 = calcularDigito(base, pesos1);

  const baseComDigito1 = base + digito1;
  const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const digito2 = calcularDigito(baseComDigito1, pesos2);

  return base + digito1 + digito2;
}

// Formata o CNPJ se a opção estiver ativa
function formatarCnpj(cnpj, comPontuacao) {
  if (!comPontuacao) {
    return cnpj;
  }
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

// Exibe avisos temporários ou persistentes
function mostrarAviso(mensagem) {
  aviso.textContent = mensagem;
  aviso.hidden = false;
  setTimeout(() => {
    aviso.hidden = true;
  }, 3000);
}

// Ação de gerar CNPJs
btnGerar.addEventListener('click', () => {
  let qtd = parseInt(inputQuantidade.value, 10);

  if (isNaN(qtd) || qtd < 1) {
    qtd = 1;
    inputQuantidade.value = 1;
  } else if (qtd > 50) {
    qtd = 50;
    inputQuantidade.value = 50;
  }

  const cnpjs = [];
  const comPontuacao = inputPontuacao.checked;

  for (let i = 0; i < qtd; i++) {
    const cnpjBruto = gerarCnpjUnico();
    cnpjs.push(formatarCnpj(cnpjBruto, comPontuacao));
  }

  areaSaida.value = cnpjs.join('\n');
  aviso.hidden = true;
});

// Ação de copiar para a área de transferência
btnCopiar.addEventListener('click', () => {
  const texto = areaSaida.value.trim();

  if (texto === '') {
    mostrarAviso(t.mensagem_vazio);
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(() => {
      mostrarAviso(t.mensagem_copiado);
    }).catch(() => {
      copiarFallback(texto);
    });
  } else {
    copiarFallback(texto);
  }
});

// Método alternativo de cópia para navegadores antigos
function copiarFallback(texto) {
  areaSaida.select();
  try {
    const sucesso = document.execCommand('copy');
    if (sucesso) {
      mostrarAviso(t.mensagem_copiado);
    } else {
      mostrarAviso(t.mensagem_vazio);
    }
  } catch (err) {
    mostrarAviso(t.mensagem_vazio);
  }
}
