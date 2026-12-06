const raiz = document.getElementById('srt-app');
const t = JSON.parse(raiz.dataset.i18n);

const campoLista = document.getElementById('srt-lista');
const btnSortear = document.getElementById('srt-btn-sortear');
const resultadoEl = document.getElementById('srt-resultado');
const painelResultado = document.getElementById('srt-painel-resultado');
const erroEl = document.getElementById('srt-erro');

// Retorna um índice aleatório seguro no intervalo [0, total - 1] sem viés de módulo
function sortearIndice(total) {
  if (total <= 1) return 0;
  const limite = Math.floor(0x100000000 / total) * total;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limite);
  return buffer[0] % total;
}

// Executa o sorteio a partir dos itens informados
btnSortear.addEventListener('click', () => {
  const linhas = campoLista.value.split('\n');
  const itens = linhas.map((linha) => linha.trim()).filter((linha) => linha.length > 0);

  if (itens.length === 0) {
    erroEl.textContent = t.msg_erro_vazio;
    erroEl.hidden = false;
    painelResultado.hidden = true;
    resultadoEl.textContent = '';
    return;
  }

  erroEl.hidden = true;
  const indice = sortearIndice(itens.length);
  const itemSorteado = itens[indice];

  resultadoEl.textContent = t.msg_resultado_prefixo + itemSorteado;
  painelResultado.hidden = false;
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
