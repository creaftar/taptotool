const raiz = document.getElementById('fmt-app');
const t = JSON.parse(raiz.dataset.i18n);

const textoEntrada = document.getElementById('fmt-texto-entrada');
const textoSaida = document.getElementById('fmt-texto-saida');
const removerQuebras = document.getElementById('fmt-remover-quebras');
const removerEspacos = document.getElementById('fmt-remover-espacos');
const botaoLimpar = document.getElementById('fmt-limpar-tudo');
const botaoCopiar = document.getElementById('fmt-copiar');
const feedback = document.getElementById('fmt-feedback');

let timeoutFeedback = null;

// Função principal de formatação baseada nas regras e casos de borda
function formatarTexto() {
  const entrada = textoEntrada.value;

  // Caso de borda: entrada vazia ou contendo apenas espaços/quebras resulta em saída vazia
  if (!entrada || entrada.trim() === '') {
    textoSaida.value = '';
    return;
  }

  let resultado = entrada;

  // Regra: remover quebras de linha extras (substitui quebras por espaço)
  if (removerQuebras.checked) {
    resultado = resultado.replace(/\r?\n+/g, ' ');
  }

  // Regra: remover espaços múltiplos, tabulações e limpar extremidades
  if (removerEspacos.checked) {
    if (removerQuebras.checked) {
      // Se as quebras já viraram espaços, compacta todos os espaços em branco
      resultado = resultado.replace(/\s+/g, ' ').trim();
    } else {
      // Se mantêm as quebras, limpa espaços de cada linha individualmente e múltiplos espaços internos
      resultado = resultado
        .split(/\r?\n/)
        .map(linha => linha.replace(/[ \t]+/g, ' ').trim())
        .join('\n');
    }
  }

  textoSaida.value = resultado;
}

// Eventos em tempo real conforme o usuário digita ou altera as opções
textoEntrada.addEventListener('input', formatarTexto);
removerQuebras.addEventListener('change', formatarTexto);
removerEspacos.addEventListener('change', formatarTexto);

// Botão para limpar os campos
botaoLimpar.addEventListener('click', () => {
  textoEntrada.value = '';
  textoSaida.value = '';
  feedback.hidden = true;
  textoEntrada.focus();
});

// Botão para copiar o texto formatado com feedback visual temporário
botaoCopiar.addEventListener('click', () => {
  const textoParaCopiar = textoSaida.value;
  
  if (!textoParaCopiar) {
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textoParaCopiar).then(() => {
      mostrarFeedback();
    }).catch(() => {
      copiarFallback(textoParaCopiar);
    });
  } else {
    copiarFallback(textoParaCopiar);
  }
});

// Método de suporte para cópia em navegadores antigos
function copiarFallback(texto) {
  textoSaida.focus();
  textoSaida.select();
  try {
    document.execCommand('copy');
    mostrarFeedback();
  } catch (err) {
    // Falha silenciosa caso o navegador bloqueie
  }
}

// Exibe mensagem de sucesso temporária
function mostrarFeedback() {
  feedback.textContent = t.mensagem_copiado;
  feedback.hidden = false;
  
  if (timeoutFeedback) {
    clearTimeout(timeoutFeedback);
  }
  
  timeoutFeedback = setTimeout(() => {
    feedback.hidden = true;
  }, 2500);
}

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
