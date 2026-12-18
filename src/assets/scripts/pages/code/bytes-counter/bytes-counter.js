const raiz = document.getElementById('cb-app');
const t = JSON.parse(raiz.dataset.i18n);

const campoTexto = document.getElementById('cb-entrada-texto');
const inputArquivo = document.getElementById('cb-arquivo-input');
const btnLimpar = document.getElementById('cb-btn-limpar');

const saidaBytes = document.getElementById('cb-saida-bytes');
const saidaKb = document.getElementById('cb-saida-kb');
const saidaMb = document.getElementById('cb-saida-mb');
const saidaCaracteres = document.getElementById('cb-saida-caracteres');
const saidaLinhas = document.getElementById('cb-saida-linhas');

const encoder = new TextEncoder();

function atualizarMetricas(texto) {
  const bytes = encoder.encode(texto).length;
  const kb = bytes / 1024;
  const mb = bytes / 1048576;
  const caracteres = [...texto].length;
  
  // Conta linhas considerando quebras de linha ou texto vazio
  const linhas = texto === '' ? 0 : texto.split(/\r\n|\r|\n/).length;

  saidaBytes.textContent = bytes.toLocaleString();
  saidaKb.textContent = kb.toFixed(2);
  saidaMb.textContent = mb.toFixed(4);
  saidaCaracteres.textContent = caracteres.toLocaleString();
  saidaLinhas.textContent = linhas.toLocaleString();
}

// Atualização em tempo real conforme digita ou cola texto
campoTexto.addEventListener('input', () => {
  if (inputArquivo.value) {
    inputArquivo.value = '';
  }
  atualizarMetricas(campoTexto.value);
});

// Leitura de arquivo local via API File
inputArquivo.addEventListener('change', (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) {
    return;
  }

  const leitor = new FileReader();
  leitor.onload = (e) => {
    const conteudo = e.target.result;
    campoTexto.value = '';
    
    // Calcula o tamanho em bytes direto do ArrayBuffer para precisão binária exata
    const bytes = conteudo.byteLength;
    const kb = bytes / 1024;
    const mb = bytes / 1048576;

    saidaBytes.textContent = bytes.toLocaleString();
    saidaKb.textContent = kb.toFixed(2);
    saidaMb.textContent = mb.toFixed(4);
    saidaCaracteres.textContent = '-';
    saidaLinhas.textContent = '-';
  };
  leitor.readAsArrayBuffer(arquivo);
});

// Botão para limpar entradas e saídas
btnLimpar.addEventListener('click', () => {
  campoTexto.value = '';
  inputArquivo.value = '';
  atualizarMetricas('');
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
