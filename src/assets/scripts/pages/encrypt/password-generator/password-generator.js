const raiz = document.getElementById('pw-app');
const t = JSON.parse(raiz.dataset.i18n);

const resultado = document.getElementById('pw-resultado');
const erro = document.getElementById('pw-erro');
const tamanho = document.getElementById('pw-tamanho');
const maiusculas = document.getElementById('pw-maiusculas');
const minusculas = document.getElementById('pw-minusculas');
const numeros = document.getElementById('pw-numeros');
const simbolos = document.getElementById('pw-simbolos');
const acentos = document.getElementById('pw-acentos');
const btnGerar = document.getElementById('pw-gerar');
const btnCopiar = document.getElementById('pw-copiar');
const copiarTexto = document.getElementById('pw-copiar-texto');

// Retorna os alfabetos básicos sem acento e os conjuntos de acentuados baseados no idioma do usuário
function obterConjuntosPorIdioma() {
  const idioma = (navigator.language || '').toLowerCase().slice(0, 2);

  const extensoesIdioma = {
    pt: { maiusculas: 'ÁÀÂÃÉÊÍÓÔÕÚÇ', minusculas: 'áàâãéêíóôõúç' },
    es: { maiusculas: 'ÁÉÍÓÚÜÑ', minusculas: 'áéíóúüñ' },
    fr: { maiusculas: 'ÀÂÆÇÉÈÊËÎÏÔÙÛÜŒ', minusculas: 'àâæçéèêëîïôùûüœ' },
    de: { maiusculas: 'ÄÖÜẞ', minusculas: 'äöüß' },
    it: { maiusculas: 'ÀÈÉÌÒÙ', minusculas: 'àèéìòù' }
  };

  const extra = extensoesIdioma[idioma] || { maiusculas: 'ÁÀÂÃÉÊÍÓÔÕÚÇ', minusculas: 'áàâãéêíóôõúç' };

  return {
    maiusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    minusculas: 'abcdefghijklmnopqrstuvwxyz',
    numeros: '0123456789',
    simbolos: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    acentos: extra.maiusculas + extra.minusculas
  };
}

// Gera um número inteiro no intervalo [0, max - 1] sem viés de módulo
function obterInteiroAleatorio(max) {
  const limite = Math.floor(0xffffffff / max) * max;
  const buffer = new Uint32Array(1);
  let valorAleatorio;
  do {
    crypto.getRandomValues(buffer);
    valorAleatorio = buffer[0];
  } while (valorAleatorio >= limite);
  return valorAleatorio % max;
}

// Embaralha os elementos com algoritmo Fisher-Yates usando aleatoriedade segura
function embaralharArray(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = obterInteiroAleatorio(i + 1);
    const temp = lista[i];
    lista[i] = lista[j];
    lista[j] = temp;
  }
}

function gerarSenha() {
  // Limpa erro anterior imediatamente antes de qualquer validação
  erro.hidden = true;
  erro.textContent = '';

  // Se o campo estiver vazio, adota 12 como padrão conforme o plano
  const valorTexto = tamanho.value.trim();
  const len = valorTexto === '' ? 12 : parseInt(valorTexto, 10);

  // Se for inválido ou estiver fora do limite [6, 64], exibe erro e interrompe sem gerar
  if (isNaN(len) || len < 6 || len > 64) {
    erro.textContent = t.msg_limite_tamanho;
    erro.hidden = false;
    return;
  }

  // Conjuntos base sem acentuação e acentuados separados
  const conjuntos = obterConjuntosPorIdioma();

  // Identifica quais categorias foram marcadas pelo usuário
  const gruposEscolhidos = [];
  if (maiusculas.checked) gruposEscolhidos.push(conjuntos.maiusculas);
  if (minusculas.checked) gruposEscolhidos.push(conjuntos.minusculas);
  if (numeros.checked) gruposEscolhidos.push(conjuntos.numeros);
  if (simbolos.checked) gruposEscolhidos.push(conjuntos.simbolos);
  if (acentos.checked) gruposEscolhidos.push(conjuntos.acentos);

  // Exibe erro se nenhuma categoria estiver ativa
  if (gruposEscolhidos.length === 0) {
    erro.textContent = t.msg_erro_selecao;
    erro.hidden = false;
    return;
  }

  const caracteresSenha = [];
  let conjuntoCompleto = '';

  // Garante a inclusão de pelo menos um caractere de cada grupo escolhido
  for (let i = 0; i < gruposEscolhidos.length; i++) {
    const grupo = gruposEscolhidos[i];
    conjuntoCompleto += grupo;
    const indice = obterInteiroAleatorio(grupo.length);
    caracteresSenha.push(grupo[indice]);
  }

  // Preenche as posições restantes
  const restantes = len - caracteresSenha.length;
  for (let i = 0; i < restantes; i++) {
    const indice = obterInteiroAleatorio(conjuntoCompleto.length);
    caracteresSenha.push(conjuntoCompleto[indice]);
  }

  // Embaralha para distribuir os caracteres obrigatórios
  embaralharArray(caracteresSenha);
  resultado.value = caracteresSenha.join('');
}

let timeoutCopiar = null;

function copiarSenha() {
  const texto = resultado.value;
  if (!texto) return;

  const aplicarFeedback = () => {
    copiarTexto.textContent = t.btn_copiado;
    if (timeoutCopiar) clearTimeout(timeoutCopiar);
    timeoutCopiar = setTimeout(() => {
      copiarTexto.textContent = t.btn_copiar;
    }, 2000);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto)
      .then(aplicarFeedback)
      .catch(() => {
        resultado.select();
        document.execCommand('copy');
        aplicarFeedback();
      });
  } else {
    resultado.select();
    document.execCommand('copy');
    aplicarFeedback();
  }
}

btnGerar.addEventListener('click', gerarSenha);
btnCopiar.addEventListener('click', copiarSenha);

// Gera a primeira senha automaticamente ao inicializar
gerarSenha();
