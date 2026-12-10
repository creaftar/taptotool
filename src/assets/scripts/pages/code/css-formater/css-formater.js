const raiz = document.getElementById('css-app');
const t = JSON.parse(raiz.dataset.i18n);

const entrada = document.getElementById('css-entrada');
const saida = document.getElementById('css-saida');
const botaoFormatar = document.getElementById('css-botao-formatar');
const botaoLimpar = document.getElementById('css-botao-limpar');
const botaoCopiar = document.getElementById('css-botao-copiar');
const msgAviso = document.getElementById('css-mensagem-aviso');
const pasteOverlay = document.getElementById('css-paste-overlay');

let temporizadorBotaoCopiar = null;

// Exibe mensagem de aviso para o usuário
function mostrarAviso(texto) {
  msgAviso.textContent = texto;
  msgAviso.hidden = false;
}

// Oculta todas as mensagens ativas
function limparMensagens() {
  msgAviso.hidden = true;
}

// Atualiza a visibilidade do overlay de clique para colar
function atualizarOverlayColar() {
  if (entrada.value.trim().length > 0) {
    pasteOverlay.classList.add('css-oculto');
  } else {
    pasteOverlay.classList.remove('css-oculto');
  }
}

// Ao clicar no overlay, foca na textarea ou tenta colar do clipboard
pasteOverlay.addEventListener('click', async () => {
  entrada.focus();
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      const textoClipboard = await navigator.clipboard.readText();
      if (textoClipboard) {
        entrada.value = textoClipboard;
        atualizarOverlayColar();
      }
    }
  } catch (e) {
    // Se falhar ou não houver permissão, apenas foca na textarea
  }
});

entrada.addEventListener('input', () => {
  atualizarOverlayColar();
  limparMensagens();
});

entrada.addEventListener('paste', () => {
  setTimeout(atualizarOverlayColar, 10);
});

// Formata e identa o código CSS sem uso de bibliotecas externas
function formatarCSS(codigo) {
  if (!codigo || !codigo.trim()) return '';

  let formatado = '';
  let nivelIdentacao = 0;
  const identacao = '  ';
  let i = 0;
  let emAspas = false;
  let caractereAspas = '';
  let emComentario = false;

  const tamanho = codigo.length;

  while (i < tamanho) {
    const char = codigo[i];
    const proximoChar = codigo[i + 1];

    // Tratamento de comentários /* ... */
    if (!emAspas && char === '/' && proximoChar === '*') {
      emComentario = true;
      formatado += '/*';
      i += 2;
      continue;
    }

    if (emComentario) {
      formatado += char;
      if (char === '*' && proximoChar === '/') {
        emComentario = false;
        formatado += '/\n' + identacao.repeat(nivelIdentacao);
        i += 2;
        continue;
      }
      i++;
      continue;
    }

    // Tratamento de strings (aspas simples ou duplas)
    if (!emAspas && (char === '"' || char === "'")) {
      emAspas = true;
      caractereAspas = char;
      formatado += char;
      i++;
      continue;
    } else if (emAspas) {
      formatado += char;
      if (char === caractereAspas && codigo[i - 1] !== '\\') {
        emAspas = false;
      }
      i++;
      continue;
    }

    // Espaços em branco fora de strings e comentários
    if (/\s/.test(char)) {
      if (formatado.length > 0 && !formatado.endsWith('\n') && !formatado.endsWith(' ')) {
        formatado += ' ';
      }
      i++;
      continue;
    }

    // Abertura de bloco {
    if (char === '{') {
      formatado = formatado.trimEnd();
      formatado += ' {\n';
      nivelIdentacao++;
      formatado += identacao.repeat(nivelIdentacao);
      i++;
    }
    // Fechamento de bloco }
    else if (char === '}') {
      formatado = formatado.trimEnd();
      nivelIdentacao = Math.max(0, nivelIdentacao - 1);
      formatado += '\n' + identacao.repeat(nivelIdentacao) + '}\n\n' + identacao.repeat(nivelIdentacao);
      i++;
    }
    // Fim de declaração ;
    else if (char === ';') {
      formatado = formatado.trimEnd();
      formatado += ';\n' + identacao.repeat(nivelIdentacao);
      i++;
    }
    // Separador de propriedade ou valores :
    else if (char === ':') {
      formatado = formatado.trimEnd();
      formatado += ': ';
      i++;
    }
    // Vírgula em seletores/valores
    else if (char === ',') {
      formatado = formatado.trimEnd();
      formatado += ', ';
      i++;
    }
    // Demais caracteres
    else {
      formatado += char;
      i++;
    }
  }

  // Limpeza final de linhas em branco excessivas
  return formatado
    .split('\n')
    .map(linha => linha.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Ação de formatar o código CSS
botaoFormatar.addEventListener('click', () => {
  limparMensagens();
  const conteudo = entrada.value;

  if (!conteudo.trim()) {
    mostrarAviso(t.mensagem_vazio);
    saida.value = '';
    return;
  }

  try {
    const resultado = formatarCSS(conteudo);
    saida.value = resultado;
  } catch (e) {
    saida.value = conteudo.trim();
  }
});

// Ação de limpar os campos
botaoLimpar.addEventListener('click', () => {
  entrada.value = '';
  saida.value = '';
  atualizarOverlayColar();
  limparMensagens();
  entrada.focus();
});

// Ação de copiar o resultado para a área de transferência com feedback visual (utilizando t.mensagem_copiado e t.botao_copiado_sucesso)
botaoCopiar.addEventListener('click', async () => {
  limparMensagens();
  const textoParaCopiar = saida.value;

  if (!textoParaCopiar.trim()) {
    mostrarAviso(t.mensagem_vazio);
    return;
  }

  let copiadoComSucesso = false;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(textoParaCopiar);
      copiadoComSucesso = true;
    } else {
      saida.select();
      document.execCommand('copy');
      copiadoComSucesso = true;
    }
  } catch (err) {
    saida.select();
    try {
      document.execCommand('copy');
      copiadoComSucesso = true;
    } catch (e) {
      mostrarAviso(t.mensagem_vazio);
    }
  }

  if (copiadoComSucesso) {
    const textoSucessoBotao = t.botao_copiado_sucesso || 'Copiado';

    botaoCopiar.disabled = true;
    botaoCopiar.classList.add('css-btn-sucesso');
    
    const iconeBotao = botaoCopiar.querySelector('i');
    if (iconeBotao) {
      iconeBotao.className = 'fa-solid fa-check';
    }
    
    let textoNode = Array.from(botaoCopiar.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
    if (textoNode) {
      textoNode.nodeValue = ' ' + textoSucessoBotao;
    } else {
      botaoCopiar.appendChild(document.createTextNode(' ' + textoSucessoBotao));
    }

    // Exibe a mensagem de sucesso definida no plano (t.mensagem_copiado)
    if (t.mensagem_copiado) {
      mostrarAviso(t.mensagem_copiado);
    }

    if (temporizadorBotaoCopiar) {
      clearTimeout(temporizadorBotaoCopiar);
    }

    temporizadorBotaoCopiar = setTimeout(() => {
      botaoCopiar.disabled = false;
      botaoCopiar.classList.remove('css-btn-sucesso');
      
      if (iconeBotao) {
        iconeBotao.className = 'fa-solid fa-copy';
      }
      
      let nodeAtual = Array.from(botaoCopiar.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
      if (nodeAtual) {
        nodeAtual.nodeValue = ' ' + t.botao_copiar;
      }
      limparMensagens();
    }, 2000);
  }
});

// Inicialização do estado do overlay
atualizarOverlayColar();

// ---- Tap to Tool: gadget de colar/copiar/apagar dos textareas (adicionado pelo Integrador; o visual vem de addons/copytext.css) ----
(() => {
  const iniciar = () => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const verificadores = [...document.querySelectorAll('.tt-area-wrap')].map((raiz) => {
      const area = raiz.querySelector('textarea'), colar = raiz.querySelector('[data-tt-paste]'), erro = raiz.querySelector('[data-tt-erro]');
      const botoes = [...raiz.querySelectorAll('[data-tt-icones] button')];
      if (!area || !colar) return null;
      let mostrandoErro = false, vazioAntes = null;
      const avisarErro = async () => {
        if (mostrandoErro || !erro) return;
        mostrandoErro = true;
        erro.style.opacity = '1'; erro.style.height = '15%'; erro.style.zIndex = '2';
        await espera(3000);
        erro.style.opacity = '0'; erro.style.height = '0%';
        await espera(900);
        erro.style.zIndex = '0'; mostrandoErro = false;
      };
      const icones = (visivel) => {
        let t = 50;
        botoes.forEach((b) => {
          t += t;
          setTimeout(() => {
            b.style.transform = visivel ? 'translateX(0%)' : 'translateX(100%)'; b.style.opacity = visivel ? '1' : '0';
            b.style.userSelect = visivel ? 'all' : 'none'; b.style.cursor = visivel ? 'pointer' : 'auto';
          }, t);
        });
      };
      const atualizar = () => {
        const vazio = area.value.length === 0;
        if (vazio === vazioAntes) return;
        vazioAntes = vazio;
        colar.style.visibility = vazio ? 'visible' : 'hidden';
        icones(!vazio);
      };
      const avisarMudanca = () => area.dispatchEvent(new Event('input', { bubbles: true }));
      colar.addEventListener('click', async () => {
        try { area.value = await navigator.clipboard.readText(); avisarMudanca(); } catch { avisarErro(); }
        atualizar();
      });
      raiz.querySelector('[data-tt-copiar]')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(area.value); } catch { avisarErro(); }
      });
      raiz.querySelector('[data-tt-apagar]')?.addEventListener('click', () => { area.value = ''; avisarMudanca(); atualizar(); });
      area.addEventListener('input', atualizar);
      atualizar();
      return atualizar;
    }).filter(Boolean);
    // O texto também muda por código (botões da própria ferramenta): confere de novo depois de qualquer clique
    document.addEventListener('click', () => setTimeout(() => verificadores.forEach((v) => v()), 0));
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', iniciar) : iniciar();
})();
