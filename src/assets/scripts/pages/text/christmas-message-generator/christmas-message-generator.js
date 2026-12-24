const raiz = document.getElementById('gmn-app');
const t = JSON.parse(raiz.dataset.i18n);

const selDestinatario = document.getElementById('gmn-destinatario');
const containerTom = document.getElementById('gmn-tom');
const botoesTom = containerTom.querySelectorAll('.gmn-botao-tom');
const inputRemetente = document.getElementById('gmn-nome-remetente');
const btnGerar = document.getElementById('gmn-botao-gerar');
const txtResultado = document.getElementById('gmn-resultado');
const btnCopiar = document.getElementById('gmn-botao-copiar');
const spanTextoCopiar = btnCopiar.querySelector('span');

// Armazena o tom ativo atual
let tomAtual = 'emocionante';

// Armazena o último texto gerado para evitar repetição imediata ao clicar novamente
let ultimoTextoGerado = '';

// Banco de variações incluindo obrigatoriamente todas as chaves dinâmicas requisitadas (1 a 150)
const bancoVariacoes = {
  familia: {
    emocionante: [t.msg_dinamica_1, t.msg_dinamica_5, t.msg_dinamica_6, t.msg_dinamica_7, t.msg_dinamica_8, t.msg_dinamica_41, t.msg_dinamica_51, t.msg_dinamica_52, t.msg_dinamica_53, t.msg_dinamica_69, t.msg_dinamica_80, t.msg_dinamica_86, t.msg_dinamica_91, t.msg_dinamica_96, t.msg_dinamica_101, t.msg_dinamica_111, t.msg_dinamica_116, t.msg_dinamica_121, t.msg_dinamica_122, t.msg_dinamica_123, t.msg_dinamica_124, t.msg_dinamica_125],
    divertido: [t.msg_dinamica_2, t.msg_dinamica_9, t.msg_dinamica_10, t.msg_dinamica_42, t.msg_dinamica_54, t.msg_dinamica_55, t.msg_dinamica_70, t.msg_dinamica_71, t.msg_dinamica_81, t.msg_dinamica_106, t.msg_dinamica_141, t.msg_dinamica_142],
    formal: [t.msg_dinamica_3, t.msg_dinamica_43, t.msg_dinamica_56, t.msg_dinamica_143, t.msg_dinamica_144],
    religioso: [t.msg_dinamica_4, t.msg_dinamica_44, t.msg_dinamica_57, t.msg_dinamica_58, t.msg_dinamica_72]
  },
  amigos: {
    emocionante: [t.msg_dinamica_11, t.msg_dinamica_14, t.msg_dinamica_17, t.msg_dinamica_18, t.msg_dinamica_20, t.msg_dinamica_45, t.msg_dinamica_59, t.msg_dinamica_82, t.msg_dinamica_87, t.msg_dinamica_97, t.msg_dinamica_102, t.msg_dinamica_112, t.msg_dinamica_126, t.msg_dinamica_127, t.msg_dinamica_128, t.msg_dinamica_129, t.msg_dinamica_130],
    divertido: [t.msg_dinamica_12, t.msg_dinamica_15, t.msg_dinamica_16, t.msg_dinamica_19, t.msg_dinamica_46, t.msg_dinamica_60, t.msg_dinamica_61, t.msg_dinamica_62, t.msg_dinamica_73, t.msg_dinamica_74, t.msg_dinamica_83, t.msg_dinamica_92, t.msg_dinamica_107, t.msg_dinamica_117, t.msg_dinamica_141, t.msg_dinamica_142],
    formal: [t.msg_dinamica_13, t.msg_dinamica_47, t.msg_dinamica_143, t.msg_dinamica_144, t.msg_dinamica_145],
    religioso: [t.msg_dinamica_48, t.msg_dinamica_64, t.msg_dinamica_143, t.msg_dinamica_144, t.msg_dinamica_145]
  },
  cliente: {
    emocionante: [t.msg_dinamica_22, t.msg_dinamica_24, t.msg_dinamica_27, t.msg_dinamica_131, t.msg_dinamica_132, t.msg_dinamica_133],
    divertido: [t.msg_dinamica_26, t.msg_dinamica_28, t.msg_dinamica_98, t.msg_dinamica_131, t.msg_dinamica_132, t.msg_dinamica_141],
    formal: [t.msg_dinamica_21, t.msg_dinamica_23, t.msg_dinamica_25, t.msg_dinamica_30, t.msg_dinamica_49, t.msg_dinamica_63, t.msg_dinamica_68, t.msg_dinamica_75, t.msg_dinamica_79, t.msg_dinamica_84, t.msg_dinamica_88, t.msg_dinamica_93, t.msg_dinamica_103, t.msg_dinamica_108, t.msg_dinamica_113, t.msg_dinamica_118],
    religioso: [t.msg_dinamica_29, t.msg_dinamica_76, t.msg_dinamica_89, t.msg_dinamica_94, t.msg_dinamica_99, t.msg_dinamica_104, t.msg_dinamica_109, t.msg_dinamica_114, t.msg_dinamica_119, t.msg_dinamica_134, t.msg_dinamica_135]
  },
  amor: {
    emocionante: [t.msg_dinamica_31, t.msg_dinamica_33, t.msg_dinamica_36, t.msg_dinamica_38, t.msg_dinamica_40, t.msg_dinamica_50, t.msg_dinamica_65, t.msg_dinamica_66, t.msg_dinamica_77, t.msg_dinamica_85, t.msg_dinamica_90, t.msg_dinamica_95, t.msg_dinamica_100, t.msg_dinamica_105, t.msg_dinamica_110, t.msg_dinamica_115, t.msg_dinamica_120, t.msg_dinamica_136, t.msg_dinamica_137, t.msg_dinamica_138, t.msg_dinamica_139, t.msg_dinamica_140, t.msg_dinamica_146, t.msg_dinamica_147, t.msg_dinamica_148, t.msg_dinamica_149, t.msg_dinamica_150],
    divertido: [t.msg_dinamica_32, t.msg_dinamica_34, t.msg_dinamica_35, t.msg_dinamica_37, t.msg_dinamica_39, t.msg_dinamica_67, t.msg_dinamica_78, t.msg_dinamica_146, t.msg_dinamica_147, t.msg_dinamica_148],
    formal: [t.msg_dinamica_36, t.msg_dinamica_146, t.msg_dinamica_147, t.msg_dinamica_148, t.msg_dinamica_149],
    religioso: [t.msg_dinamica_38, t.msg_dinamica_146, t.msg_dinamica_147, t.msg_dinamica_148, t.msg_dinamica_150]
  }
};

// Função segura para escolher um item aleatório usando crypto.getRandomValues
function escolherAleatorio(array) {
  const arrayUint = new Uint32Array(1);
  window.crypto.getRandomValues(arrayUint);
  const indice = arrayUint[0] % array.length;
  return array[indice];
}

function gerarMensagem() {
  const destinatario = selDestinatario.value || 'familia';
  const tom = tomAtual || 'emocionante';
  const remetente = inputRemetente.value.trim();

  const grupoDestinatario = bancoVariacoes[destinatario] || bancoVariacoes['familia'];
  const listaOpcoes = grupoDestinatario[tom] || grupoDestinatario['emocionante'] || Object.values(grupoDestinatario)[0];
  
  let textoBase = escolherAleatorio(listaOpcoes);

  if (listaOpcoes.length > 1) {
    let tentativas = 0;
    while (textoBase === ultimoTextoGerado && tentativas < 5) {
      textoBase = escolherAleatorio(listaOpcoes);
      tentativas++;
    }
  }

  let mensagemFinal = textoBase;

  // Adiciona remetente se preenchido, utilizando a assinatura obtida de t.rotulo_assinatura
  if (remetente !== '') {
    mensagemFinal += `\n\n${t.rotulo_assinatura}\n${remetente}`;
  }

  ultimoTextoGerado = textoBase;
  txtResultado.value = mensagemFinal;
}

// Gerencia a seleção dos botões de tom
botoesTom.forEach(botao => {
  botao.addEventListener('click', () => {
    botoesTom.forEach(b => {
      b.classList.remove('gmn-ativo');
      b.setAttribute('aria-checked', 'false');
    });
    botao.classList.add('gmn-ativo');
    botao.setAttribute('aria-checked', 'true');
    tomAtual = botao.getAttribute('data-valor');
    gerarMensagem();
  });
});

// Ouvintes de evento para atualizar a mensagem automaticamente ao alterar as seleções ou digitar o remetente
selDestinatario.addEventListener('change', gerarMensagem);
inputRemetente.addEventListener('input', gerarMensagem);

// Evento do botão gerar (garante nova variação mesmo com as mesmas seleções)
btnGerar.addEventListener('click', () => {
  gerarMensagem();
});

let temporizadorFeedback = null;

// Evento do botão copiar interno alterando o próprio texto do botão
btnCopiar.addEventListener('click', async () => {
  if (!txtResultado.value) {
    gerarMensagem();
  }

  const textoParaCopiar = txtResultado.value;

  try {
    await navigator.clipboard.writeText(textoParaCopiar);
    ativarFeedbackCopia();
  } catch (err) {
    txtResultado.select();
    try {
      document.execCommand('copy');
      ativarFeedbackCopia();
    } catch (fallbackErr) {
      // Falha silenciosa no caso de restrições severas do navegador
    }
  }
});

function ativarFeedbackCopia() {
  spanTextoCopiar.textContent = t.botao_copiado;
  btnCopiar.classList.add('gmn-copiado');
  
  if (temporizadorFeedback) {
    clearTimeout(temporizadorFeedback);
  }

  temporizadorFeedback = setTimeout(() => {
    spanTextoCopiar.textContent = t.botao_copiar;
    btnCopiar.classList.remove('gmn-copiado');
  }, 2500);
}

// Gera uma mensagem inicial ao carregar a ferramenta
gerarMensagem();
