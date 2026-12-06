const raiz = document.getElementById('gn-app');
const t = JSON.parse(raiz.dataset.i18n);

const selTipo = document.getElementById('gn-tipo');
const inpQuantidade = document.getElementById('gn-quantidade');
const btnGerar = document.getElementById('gn-gerar');
const btnCopiarTodos = document.getElementById('gn-copiar-todos');
const divResultado = document.getElementById('gn-resultado');
const divAviso = document.getElementById('gn-aviso');

// Sílabas e padrões fonéticos para geração procedural
const silabas = {
  masculinoInic: ['Al', 'Mar', 'Jos', 'Car', 'Dan', 'Fer', 'Lu', 'Mat', 'Rod', 'Thi', 'Bru', 'Gui', 'Hen', 'Leo', 'Vic'],
  masculinoMeio: ['to', 'cos', 'ni', 'el', 'on', 'do', 'as', 'pe', 'ri', 'zo', 'van', 'mi', 'ke', 'or', 'so'],
  masculinoFim: ['s', 'o', 'go', 'us', 'an', 'el', 'io', 'or', 'to', 'en'],
  
  femininoInic: ['Ana', 'Maria', 'Jul', 'Beat', 'Cam', 'Car', 'Lar', 'Mari', 'Vit', 'Gabri', 'Leti', 'Rafa', 'Val', 'Eli', 'Sof'],
  femininoMeio: ['na', 'ri', 'ta', 'li', 'an', 'el', 'is', 'ciel', 'ne', 'ra', 'mi', 'or', 'va', 'di'],
  femininoFim: ['a', 'e', 'h', 'is', 'ia', 'yna', 'elle', 'i'],

  sobrenomeInic: ['Sil', 'Sanç', 'Olive', 'Rodri', 'Fer', 'Sou', 'Alv', 'Pere', 'Mart', 'Gonç', 'Rib', 'Barb', 'Carv', 'Dias', 'Campos'],
  sobrenomeMeio: ['va', 'to', 'ra', 'gue', 'nan', 'zei', 'te', 'pi', 'ri', 'za', 'do', 'vel', 'que', 'res', 'ne'],
  sobrenomeFim: ['es', 'os', 'as', 'is', 'in', 'ar', 'er', 'or', 'z', 'd']
};

// Função segura para obter número aleatório sem viés usando crypto
function obterAleatorio(max) {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

function escolherItem(lista) {
  return lista[obterAleatorio(lista.length)];
}

function gerarNomeUnico(tipo) {
  if (tipo === 'sobrenome') {
    return escolherItem(silabas.sobrenomeInic) + escolherItem(silabas.sobrenomeMeio) + escolherItem(silabas.sobrenomeFim);
  }
  if (tipo === 'fantasia') {
    const prefixes = ['Thur', 'Val', 'Mor', 'Cor', 'Syl', 'Zeph', 'Nyx', 'Drak', 'Kael', 'Ael', 'Balth', 'Xan'];
    const roots = ['dor', 'mir', 'ath', 'gorn', 'vane', 'ius', 'ion', 'ryn', 'thor', 'ox'];
    const suffixes = ['', 'ia', 'or', 'ix', 'us', 'en', 'ar'];
    return prefixes[obterAleatorio(prefixes.length)] + roots[obterAleatorio(roots.length)] + suffixes[obterAleatorio(suffixes.length)];
  }
  
  const isFem = tipo === 'feminino';
  const inicList = isFem ? silabas.femininoInic : silabas.masculinoInic;
  const meioList = isFem ? silabas.femininoMeio : silabas.masculinoMeio;
  const fimList = isFem ? silabas.femininoFim : silabas.masculinoFim;

  return escolherItem(inicList) + escolherItem(meioList) + escolherItem(fimList);
}

function gerarNomeCompleto() {
  const primeiro = gerarNomeUnico(obterAleatorio(2) === 0 ? 'masculino' : 'feminino');
  const sobrenome1 = gerarNomeUnico('sobrenome');
  let sobrenome2 = gerarNomeUnico('sobrenome');
  while (sobrenome1 === sobrenome2) {
    sobrenome2 = gerarNomeUnico('sobrenome');
  }
  return `${primeiro} ${sobrenome1} ${sobrenome2}`;
}

function copiarTexto(texto, elementoBotao) {
  if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(texto).then(() => {
      const originalTexto = elementoBotao.textContent;
      elementoBotao.textContent = t.mensagem_sucesso_copia;
      setTimeout(() => {
        elementoBotao.textContent = originalTexto;
      }, 2000);
    }).catch(() => {
      executarFallbackCopia(texto, elementoBotao);
    });
  } else {
    executarFallbackCopia(texto, elementoBotao);
  }
}

function executarFallbackCopia(texto, elementoBotao) {
  const textarea = document.createElement('textarea');
  textarea.value = texto;
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    const originalTexto = elementoBotao.textContent;
    elementoBotao.textContent = t.mensagem_sucesso_copia;
    setTimeout(() => {
      elementoBotao.textContent = originalTexto;
    }, 2000);
  } catch (e) {
    // Falha silenciosa caso o navegador bloqueie
  }
  document.body.removeChild(textarea);
}

function executarGeracao() {
  let qtd = parseInt(inpQuantidade.value, 10);

  // Casos de borda para quantidade
  if (isNaN(qtd) || inpQuantidade.value.trim() === '') {
    qtd = 10;
    inpQuantidade.value = '10';
  } else if (qtd < 1) {
    qtd = 1;
    inpQuantidade.value = '1';
  } else if (qtd > 50) {
    qtd = 50;
    inpQuantidade.value = '50';
  }

  const tipo = selTipo.value;
  divResultado.replaceChildren();

  const listaNomes = [];

  for (let i = 0; i < qtd; i++) {
    let nomeGerado = '';
    if (tipo === 'completo') {
      nomeGerado = gerarNomeCompleto();
    } else {
      nomeGerado = gerarNomeUnico(tipo);
    }
    listaNomes.push(nomeGerado);

    const linhaItem = document.createElement('div');
    linhaItem.className = 'gn-item-nome';

    const spanTexto = document.createElement('span');
    spanTexto.textContent = nomeGerado;

    const btnCopiarUnitario = document.createElement('button');
    btnCopiarUnitario.type = 'button';
    btnCopiarUnitario.className = 'gn-btn-copiar-unitario';
    btnCopiarUnitario.textContent = t.botao_copiar_individual;
    
    const valorParaCopiar = nomeGerado;
    btnCopiarUnitario.addEventListener('click', () => {
      copiarTexto(valorParaCopiar, btnCopiarUnitario);
    });

    linhaItem.appendChild(spanTexto);
    linhaItem.appendChild(btnCopiarUnitario);
    divResultado.appendChild(linhaItem);
  }

  divResultado.dataset.nomesGerados = JSON.stringify(listaNomes);
}

btnGerar.addEventListener('click', executarGeracao);

btnCopiarTodos.addEventListener('click', () => {
  const dadosNomes = divResultado.dataset.nomesGerados;
  if (!dadosNomes) {
    executarGeracao();
  }
  const lista = JSON.parse(divResultado.dataset.nomesGerados || '[]');
  if (lista.length > 0) {
    copiarTexto(lista.join('\n'), btnCopiarTodos);
  }
});

// Geração inicial padrão ao carregar
executarGeracao();
