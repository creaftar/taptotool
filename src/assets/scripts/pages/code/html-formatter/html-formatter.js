const raiz = document.getElementById('fh-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputHtml = document.getElementById('fh-input-html');
const outputHtml = document.getElementById('fh-output-html');
const btnFormat = document.getElementById('fh-btn-format');
const btnClear = document.getElementById('fh-btn-clear');
const btnCopy = document.getElementById('fh-btn-copy');
const copyIcon = document.getElementById('fh-copy-icon');
const copyText = document.getElementById('fh-copy-text');
const msgAlert = document.getElementById('fh-msg-alert');

// Identifica tags que não exigem fechamento no HTML padrão
const selfClosingTags = tagName => {
  const list = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];
  return list.includes(tagName.toLowerCase());
};

// Exibe mensagens informativas ou de erro sem quebrar a execução
const showAlert = (message) => {
  msgAlert.textContent = message;
  msgAlert.hidden = false;
};

// Oculta mensagens de alerta
const hideAlert = () => {
  msgAlert.textContent = '';
  msgAlert.hidden = true;
};

// Parser simplificado para identar o HTML respeitando o aninhamento com padrão fixo de 2 espaços
const formatHtml = (html) => {
  const indentChar = '  ';
  const cleaned = html.replace(/>\s+</g, '><').trim();
  const tokenRegex = /(<\/?[a-zA-Z0-9\-]+(?: [^>]*)?>|<!--[\s\S]*?-->|[^<]+)/g;
  let match;
  let indentLevel = 0;
  let formatted = '';

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const token = match[0].trim();
    if (!token) continue;

    const isComment = token.startsWith('<!--');
    const isClosing = token.startsWith('</');
    const tagNameMatch = token.match(/^<\/?([a-zA-Z0-9\-]+)/);
    const tagName = tagNameMatch ? tagNameMatch[1] : '';
    const isSelfClosing = token.endsWith('/>') || (tagName && selfClosingTags(tagName));
    const isOpening = token.startsWith('<') && !isClosing && !isSelfClosing && !isComment;

    if (isClosing && indentLevel > 0) {
      indentLevel--;
    }

    const currentIndent = indentChar.repeat(Math.max(0, indentLevel));
    
    if (isOpening || isClosing || isSelfClosing || isComment) {
      formatted += (formatted ? '\n' : '') + currentIndent + token;
    } else {
      formatted += (formatted ? '\n' : '') + currentIndent + token;
    }

    if (isOpening) {
      indentLevel++;
    }
  }

  return formatted || cleaned;
};

// Executa a formatação ao clicar no botão correspondente
btnFormat.addEventListener('click', () => {
  hideAlert();
  const rawValue = inputHtml.value;

  if (!rawValue.trim()) {
    showAlert(t.mensagem_vazio);
    return;
  }

  try {
    const result = formatHtml(rawValue);
    outputHtml.value = result;
  } catch (e) {
    outputHtml.value = rawValue;
  }
});

// Limpa todos os campos e reajusta o foco
btnClear.addEventListener('click', () => {
  inputHtml.value = '';
  outputHtml.value = '';
  hideAlert();
  inputHtml.focus();
});

// Gerencia o feedback visual de sucesso ao copiar o conteúdo usando textContent em vez de innerHTML
const handleCopySuccess = () => {
  btnCopy.disabled = true;
  btnCopy.classList.add('fh-btn-copied');
  copyIcon.className = 'fa-solid fa-check';
  copyText.textContent = t.botao_copiado;
  
  setTimeout(() => {
    btnCopy.disabled = false;
    btnCopy.classList.remove('fh-btn-copied');
    copyIcon.className = 'fa-solid fa-copy';
    copyText.textContent = t.botao_copiar;
  }, 2000);
};

// Copia o conteúdo gerado para a área de transferência
btnCopy.addEventListener('click', () => {
  hideAlert();
  const textToCopy = outputHtml.value;

  if (!textToCopy.trim()) {
    showAlert(t.mensagem_vazio);
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy).then(() => {
      handleCopySuccess();
    }).catch(() => {
      fallbackCopy();
    });
  } else {
    fallbackCopy();
  }
});

// Método alternativo de cópia para contextos restritos
const fallbackCopy = () => {
  outputHtml.focus();
  outputHtml.select();
  try {
    document.execCommand('copy');
    handleCopySuccess();
  } catch (err) {
    // Silencia falhas de cópia manual restrita
  }
};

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
