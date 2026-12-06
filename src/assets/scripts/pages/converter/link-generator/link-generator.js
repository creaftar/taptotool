const raiz = document.getElementById('gl-app');
const t = JSON.parse(raiz.dataset.i18n);

const tipoLink = document.getElementById('gl-tipo-link');
const inputDestino = document.getElementById('gl-input-destino');
const inputAssunto = document.getElementById('gl-input-assunto');
const inputMensagem = document.getElementById('gl-input-mensagem');
const btnGerar = document.getElementById('gl-btn-gerar');
const btnQrcode = document.getElementById('gl-btn-qrcode');
const resultado = document.getElementById('gl-resultado');
const btnCopiar = document.getElementById('gl-btn-copiar');
const erro = document.getElementById('gl-erro');
const msgCopiado = document.getElementById('gl-copiado');

const containerDestino = document.getElementById('gl-container-destino');
const containerAssunto = document.getElementById('gl-container-assunto');
const containerMensagem = document.getElementById('gl-container-mensagem');
const containerResultado = document.getElementById('gl-container-resultado');

// Atualiza a visibilidade dos campos e botões de acordo com o tipo selecionado
function atualizarCampos() {
  const tipo = tipoLink.value;
  const isSite = tipo === 'site';

  containerDestino.hidden = isSite;
  containerAssunto.hidden = tipo !== 'email';
  containerMensagem.hidden = isSite;
  btnGerar.hidden = isSite;
  containerResultado.hidden = isSite;
  btnCopiar.hidden = isSite;
  btnQrcode.hidden = !isSite;

  erro.hidden = true;
  msgCopiado.hidden = true;
}

tipoLink.addEventListener('change', atualizarCampos);
atualizarCampos();

// Redireciona para o gerador de QR Code ao clicar no botão específico de site
btnQrcode.addEventListener('click', () => {
  window.location.href = '/pt/encrypt/qrcode-generator/';
});

// Gera o link formatado com base nas regras de cada tipo
btnGerar.addEventListener('click', () => {
  erro.hidden = true;
  msgCopiado.hidden = true;
  resultado.value = '';

  const destino = inputDestino.value.trim();
  
  if (destino === '') {
    erro.textContent = t.erro_destino_vazio;
    erro.hidden = false;
    return;
  }

  const tipo = tipoLink.value;
  const assunto = inputAssunto.value;
  const mensagem = inputMensagem.value;

  let linkGerado = '';

  if (tipo === 'email') {
    let mailto = 'mailto:' + encodeURIComponent(destino);
    const params = [];
    if (assunto.trim() !== '') {
      params.push('subject=' + encodeURIComponent(assunto));
    }
    if (mensagem.trim() !== '') {
      params.push('body=' + encodeURIComponent(mensagem));
    }
    if (params.length > 0) {
      mailto += '?' + params.join('&');
    }
    linkGerado = mailto;
  } else if (tipo === 'telefone') {
    const apenasDigitos = destino.replace(/\D/g, '');
    
    if (apenasDigitos.length > 11 || (apenasDigitos.length > 9 && !apenasDigitos.startsWith('0'))) {
      linkGerado = 'https://wa.me/' + apenasDigitos;
      if (mensagem.trim() !== '') {
        linkGerado += '?text=' + encodeURIComponent(mensagem);
      }
    } else {
      linkGerado = 'tel:' + apenasDigitos;
    }
  } else if (tipo === 'sms') {
    const apenasDigitos = destino.replace(/\D/g, '');
    let sms = 'sms:' + apenasDigitos;
    if (mensagem.trim() !== '') {
      sms += '?body=' + encodeURIComponent(mensagem);
    }
    linkGerado = sms;
  }

  resultado.value = linkGerado;
});

// Copia o link gerado para a área de transferência
btnCopiar.addEventListener('click', async () => {
  if (resultado.value === '') return;

  try {
    await navigator.clipboard.writeText(resultado.value);
    msgCopiado.textContent = t.mensagem_copiado;
    msgCopiado.hidden = false;
  } catch (err) {
    resultado.select();
    try {
      document.execCommand('copy');
      msgCopiado.textContent = t.mensagem_copiado;
      msgCopiado.hidden = false;
    } catch (e) {
      // Falha silenciosa caso o navegador bloqueie
    }
  }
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
