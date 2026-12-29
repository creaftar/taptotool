const raiz = document.getElementById('ct-app');
const t = JSON.parse(raiz.dataset.i18n);

const txtOriginal = document.getElementById('ct-texto-original');
const txtModificado = document.getElementById('ct-texto-modificado');
const btnComparar = document.getElementById('ct-botao-comparar');
const btnLimpar = document.getElementById('ct-botao-limpar');
const resultado = document.getElementById('ct-resultado');
const resultSection = raiz.querySelector('.ct-result-section');

// Algoritmo simples de diff por linhas para desempenho otimizado no navegador
function calcularDiff(original, modificado) {
  const linhasOrig = original.split(/\r?\n/);
  const linhasMod = modificado.split(/\r?\n/);
  
  let html = '';
  let maxLinhas = Math.max(linhasOrig.length, linhasMod.length);

  // Tratamento para textos idênticos
  if (original === modificado) {
    return `<div class="ct-aviso-info" role="alert"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${t.mensagem_sem_alteracoes}</div>`;
  }

  html += '<div class="ct-diff-box">';
  
  // Abordagem otimizada linha a linha
  for (let i = 0; i < maxLinhas; i++) {
    const lOrig = linhasOrig[i];
    const lMod = linhasMod[i];

    if (lOrig === lMod) {
      // Linha inalterada
      html += `<div class="ct-linha ct-igual"><span class="ct-numero">${i + 1}</span><span class="ct-conteudo"> ${escapeHtml(lOrig || '')}</span></div>`;
    } else {
      if (lOrig !== undefined) {
        // Linha removida
        html += `<div class="ct-linha ct-removida"><span class="ct-numero">-</span><span class="ct-conteudo">-${escapeHtml(lOrig)}</span></div>`;
      }
      if (lMod !== undefined) {
        // Linha adicionada
        html += `<div class="ct-linha ct-adicionada"><span class="ct-numero">+</span><span class="ct-conteudo">+${escapeHtml(lMod)}</span></div>`;
      }
    }
  }

  html += '</div>';
  return html;
}

// Segurança básica contra XSS ao renderizar o diff
function escapeHtml(texto) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Ação de comparar textos
btnComparar.addEventListener('click', () => {
  const valOrig = txtOriginal.value;
  const valMod = txtModificado.value;

  if (!valOrig.trim() && !valMod.trim()) {
    resultado.innerHTML = `<p class="ct-aviso-info" role="alert">${t.mensagem_vazio}</p>`;
    resultSection.classList.add('ct-visible');
    return;
  }

  resultado.innerHTML = calcularDiff(valOrig, valMod);
  resultSection.classList.add('ct-visible');
});

// Ação de limpar campos e resultados
btnLimpar.addEventListener('click', () => {
  txtOriginal.value = '';
  txtModificado.value = '';
  resultado.innerHTML = `<p class="ct-placeholder-msg">${t.mensagem_vazio}</p>`;
  resultSection.classList.remove('ct-visible');
  txtOriginal.focus();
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
