const raiz = document.getElementById('css-app');
const t = JSON.parse(raiz.dataset.i18n);

const entrada = document.getElementById('css-entrada');
const saida = document.getElementById('css-saida');
const botaoFormatar = document.getElementById('css-botao-formatar');
const botaoLimpar = document.getElementById('css-botao-limpar');
const botaoCopiar = document.getElementById('css-botao-copiar');
const msgAviso = document.getElementById('css-mensagem-aviso');

// Exibe mensagem de aviso para o usuário
function mostrarAviso(texto) {
  msgAviso.textContent = texto;
  msgAviso.hidden = false;
}

// Oculta todas as mensagens ativas
function limparMensagens() {
  msgAviso.hidden = true;
}

// Atualiza o estado do botão de cópia com base no conteúdo da saída
function atualizarEstadoCopiar() {
  if (saida.value.trim()) {
    botaoCopiar.removeAttribute('disabled');
  } else {
    botaoCopiar.setAttribute('disabled', 'true');
  }
}

entrada.addEventListener('input', () => {
  limparMensagens();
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
    atualizarEstadoCopiar();
    return;
  }

  try {
    const resultado = formatarCSS(conteudo);
    saida.value = resultado;
    atualizarEstadoCopiar();
  } catch (e) {
    saida.value = conteudo.trim();
    atualizarEstadoCopiar();
  }
});

// Ação de copiar o código formatado
botaoCopiar.addEventListener('click', async () => {
  if (!saida.value.trim()) return;

  const textoOriginal = botaoCopiar.innerHTML;

  try {
    await navigator.clipboard.writeText(saida.value);
  } catch (err) {
    saida.focus();
    saida.select();
    try {
      document.execCommand('copy');
    } catch (e) {
      return;
    }
  }

  botaoCopiar.textContent = t.botao_copiado;
  botaoCopiar.setAttribute('disabled', 'true');

  setTimeout(() => {
    botaoCopiar.innerHTML = textoOriginal;
    atualizarEstadoCopiar();
  }, 2000);
});

// Ação de limpar os campos
botaoLimpar.addEventListener('click', () => {
  entrada.value = '';
  saida.value = '';
  limparMensagens();
  atualizarEstadoCopiar();
  entrada.focus();
});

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
