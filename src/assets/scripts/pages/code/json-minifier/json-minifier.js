const raiz = document.getElementById('mj-app');
const t = JSON.parse(raiz.dataset.i18n);

const entrada = document.getElementById('mj-entrada');
const saida = document.getElementById('mj-saida');
const botaoMinificar = document.getElementById('mj-botao-minificar');
const botaoCopiar = document.getElementById('mj-botao-copiar');
const botaoLimpar = document.getElementById('mj-botao-limpar');
const elementoErro = document.getElementById('mj-erro');

// Função auxiliar para remover comentários do tipo // e /* */ para evitar erro no JSON.parse
function removerComentariosJson(str) {
  let semComentarioLinha = str.replace(/\/\/.*/g, '');
  let semComentariosBloco = semComentarioLinha.replace(/\/\*[\s\S]*?\*\//g, '');
  return semComentariosBloco;
}

// Ação de minificar
botaoMinificar.addEventListener('click', () => {
  const valorBruto = entrada.value;

  // Caso de borda: entrada vazia
  if (!valorBruto.trim()) {
    saida.value = '';
    elementoErro.hidden = true;
    return;
  }

  try {
    // Remove comentários para compatibilidade estendida
    const limpo = removerComentariosJson(valorBruto);
    
    // Converte para objeto e depois stringifica sem espaços (minificado)
    const objetoJson = JSON.parse(limpo);
    saida.value = JSON.stringify(objetoJson);
    
    // Oculta erro se houver sucesso
    elementoErro.hidden = true;
  } catch (erro) {
    // Caso de borda: JSON inválido
    elementoErro.textContent = t.mensagem_erro_json;
    elementoErro.hidden = false;
    saida.value = '';
  }
});

// Ação de limpar
botaoLimpar.addEventListener('click', () => {
  entrada.value = '';
  saida.value = '';
  elementoErro.hidden = true;
  botaoCopiar.innerHTML = `<i class="fa-solid fa-copy" aria-hidden="true"></i> ${t.botao_copiar}`;
});

// Ação de copiar
botaoCopiar.addEventListener('click', () => {
  const textoParaCopiar = saida.value;
  if (!textoParaCopiar) return;

  const textoOriginalBotao = botaoCopiar.innerHTML;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textoParaCopiar).then(() => {
      botaoCopiar.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> ${t.mensagem_sucesso_copia}`;
      setTimeout(() => {
        botaoCopiar.innerHTML = textoOriginalBotao;
      }, 2000);
    }).catch(() => {
      copiarFallback(textoParaCopiar, textoOriginalBotao);
    });
  } else {
    copiarFallback(textoParaCopiar, textoOriginalBotao);
  }
});

// Método de fallback para cópia
function copiarFallback(texto, textoOriginalBotao) {
  saida.select();
  try {
    document.execCommand('copy');
    botaoCopiar.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> ${t.mensagem_sucesso_copia}`;
    setTimeout(() => {
      botaoCopiar.innerHTML = textoOriginalBotao;
    }, 2000);
  } catch (err) {
    // Falha silenciosa caso o navegador bloqueie
  }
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
