const raiz = document.getElementById('gbp-app');
const t = JSON.parse(raiz.dataset.i18n);

const txtPalavras = document.getElementById('gbp-palavras');
const selTamanho = document.getElementById('gbp-tamanho');
const numQuantidade = document.getElementById('gbp-quantidade');
const chkEspacoLivre = document.getElementById('gbp-espaco-livre');
const btnGerar = document.getElementById('gbp-gerar');
const btnImprimir = document.getElementById('gbp-imprimir');
const msgErro = document.getElementById('gbp-erro');
const divResultado = document.getElementById('gbp-resultado');

// Função para gerar número aleatório seguro usando crypto evitando viés
function obterInteiroAleatorio(maximo) {
  const limite = Math.floor(4294967296 / maximo) * maximo;
  const array = new Uint32Array(1);
  do {
    window.crypto.getRandomValues(array);
  } while (array[0] >= limite);
  return array[0] % maximo;
}

// Embaralhamento Fisher-Yates com crypto
function embaralharArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = obterInteiroAleatorio(i + 1);
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

btnGerar.addEventListener('click', () => {
  msgErro.hidden = true;
  divResultado.textContent = '';

  const tamanho = parseInt(selTamanho.value, 10);
  const totalCelulas = tamanho * tamanho;
  const usarLivre = chkEspacoLivre.checked && (tamanho % 2 !== 0);

  // Processa as palavras ignorando linhas em branco
  const linhas = txtPalavras.value.split('\n');
  const palavras = [];
  for (let i = 0; i < linhas.length; i++) {
    const palavraLimpa = linhas[i].trim();
    if (palavraLimpa !== '') {
      palavras.push(palavraLimpa);
    }
  }

  const minSemLivre = totalCelulas;
  const minComLivre = totalCelulas - 1;
  const minimoNecessario = usarLivre ? minComLivre : minSemLivre;

  if (palavras.length < minimoNecessario) {
    let textoErro = t.erro_palavras_insuficientes;
    textoErro = textoErro.replace('{min}', minSemLivre);
    textoErro = textoErro.replace('{tamanho}', tamanho + 'x' + tamanho);
    textoErro = textoErro.replace('{min_livre}', minComLivre);
    msgErro.textContent = textoErro;
    msgErro.hidden = false;
    return;
  }

  let quantidade = parseInt(numQuantidade.value, 10);
  if (isNaN(quantidade) || quantidade < 1) {
    quantidade = 1;
    numQuantidade.value = 1;
  }

  // Gera as cartelas
  for (let c = 0; c < quantidade; c++) {
    const cartelaEl = document.createElement('div');
    cartelaEl.className = 'gbp-cartela';

    const tituloEl = document.createElement('h3');
    tituloEl.textContent = t.cartela_titulo + ' #' + (c + 1);
    cartelaEl.appendChild(tituloEl);

    const gradeEl = document.createElement('div');
    gradeEl.className = 'gbp-grade gbp-grade-' + tamanho;
    gradeEl.style.gridTemplateColumns = 'repeat(' + tamanho + ', 1fr)';

    // Prepara as palavras para esta cartela
    const palavrasEmbaralhadas = embaralharArray([...palavras]);
    const celulas = [];
    let indicePalavra = 0;
    const meio = Math.floor(tamanho / 2);

    for (let i = 0; i < tamanho; i++) {
      for (let j = 0; j < tamanho; j++) {
        const ehCentro = usarLivre && i === meio && j === meio;
        if (ehCentro) {
          celulas.push(t.espaco_livre_texto);
        } else {
          celulas.push(palavrasEmbaralhadas[indicePalavra]);
          indicePalavra++;
        }
      }
    }

    // Renderiza as células na grade
    for (let i = 0; i < celulas.length; i++) {
      const celulaEl = document.createElement('div');
      celulaEl.className = 'gbp-celula';
      const ehCentro = usarLivre && Math.floor(i / tamanho) === meio && (i % tamanho) === meio;
      if (ehCentro) {
        celulaEl.classList.add('gbp-livre');
      }
      celulaEl.textContent = celulas[i];
      gradeEl.appendChild(celulaEl);
    }

    cartelaEl.appendChild(gradeEl);
    divResultado.appendChild(cartelaEl);
  }
});

btnImprimir.addEventListener('click', () => {
  if (divResultado.children.length === 0) {
    btnGerar.click();
  }
  if (divResultado.children.length > 0) {
    window.print();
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
