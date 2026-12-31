const raiz = document.getElementById('vj-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputJson = document.getElementById('vj-input-json');
const numerosLinha = document.getElementById('vj-numeros-linha');
const btnValidar = document.getElementById('vj-btn-validar');
const btnLimpar = document.getElementById('vj-btn-limpar');
const resultado = document.getElementById('vj-resultado');

// Atualiza o painel de numeração de linhas do editor estilo IDE
function atualizarLinhas() {
  const texto = inputJson.value;
  const totalLinhas = texto.split('\n').length;
  
  let linhasHtml = '';
  for (let i = 1; i <= totalLinhas; i++) {
    linhasHtml += i + '<br>';
  }
  numerosLinha.innerHTML = linhasHtml;
}

// Sincroniza a rolagem vertical do textarea com o painel de numeração de linhas
function sincronizarRolagem() {
  numerosLinha.scrollTop = inputJson.scrollTop;
}

// Função auxiliar para calcular linha e coluna com base na posição do caractere
function obterLinhaColuna(texto, posicao) {
  if (posicao === undefined || posicao < 0) return null;
  const linhas = texto.substring(0, posicao).split('\n');
  const linha = linhas.length;
  const coluna = linhas[linhas.length - 1].length + 1;
  return { linha, coluna };
}

// Função para pré-processar o JSON corrigindo erros comuns de digitação em JSON estrito
function converterParaJsonValido(texto) {
  let resultadoStr = '';
  let i = 0;
  let dentroDeString = false;
  let caractereAspas = '';
  let dentroComentarioLinha = false;
  let dentroComentarioBloco = false;

  while (i < texto.length) {
    const c = texto[i];
    const proximo = texto[i + 1] || '';

    if (!dentroDeString && !dentroComentarioLinha && !dentroComentarioBloco && c === '/' && proximo === '*') {
      dentroComentarioBloco = true;
      i += 2;
      continue;
    }
    if (dentroComentarioBloco && c === '*' && proximo === '/') {
      dentroComentarioBloco = false;
      i += 2;
      continue;
    }
    if (dentroComentarioBloco) {
      i++;
      continue;
    }

    if (!dentroDeString && !dentroComentarioLinha && c === '/' && proximo === '/') {
      dentroComentarioLinha = true;
      i += 2;
      continue;
    }
    if (dentroComentarioLinha && (c === '\n' || c === '\r')) {
      dentroComentarioLinha = false;
    }
    if (dentroComentarioLinha) {
      i++;
      continue;
    }

    if (!dentroDeString && (c === '"' || c === "'")) {
      dentroDeString = true;
      caractereAspas = c;
      resultadoStr += '"';
      i++;
      continue;
    }

    if (dentroDeString) {
      if (c === '\\') {
        resultadoStr += c + proximo;
        i += 2;
        continue;
      }
      if (c === caractereAspas) {
        dentroDeString = false;
        resultadoStr += '"';
        i++;
        continue;
      }
      if (caractereAspas === "'" && c === '"') {
        resultadoStr += '\\"';
        i++;
        continue;
      }
      resultadoStr += c;
      i++;
      continue;
    }

    resultadoStr += c;
    i++;
  }

  resultadoStr = resultadoStr
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/\bundefined\b/g, 'null')
    .replace(/\bNaN\b/g, 'null');

  resultadoStr = resultadoStr.replace(/,\s*([}\]])/g, '$1');

  return resultadoStr;
}

// Função simples para evitar injeção de HTML
function saneiaHtml(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}

// Valida o JSON digitado pelo usuário
function validarJson() {
  const valor = inputJson.value;

  if (valor.trim() === '') {
    resultado.className = 'vj-alerta vj-alerta-info';
    resultado.setAttribute('role', 'status');
    resultado.removeAttribute('hidden');
    resultado.innerHTML = `<i class="fa-solid fa-circle-info" aria-hidden="true"></i> <span>${t.titulo_principal}</span>`;
    return;
  }

  if (valor.length > 1000000) {
    resultado.className = 'vj-alerta vj-alerta-erro';
    resultado.setAttribute('role', 'alert');
    resultado.removeAttribute('hidden');
    resultado.innerHTML = `<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> <span>Aviso: O texto é muito longo e pode afetar a performance do navegador.</span>`;
    return;
  }

  try {
    JSON.parse(valor);
    
    resultado.className = 'vj-alerta vj-alerta-sucesso';
    resultado.setAttribute('role', 'status');
    resultado.removeAttribute('hidden');
    
    resultado.innerHTML = `
      <div class="vj-status-cabecalho">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
        <strong>${t.status_valido}</strong>
      </div>
    `;
  } catch (erroOriginal) {
    let objetoParseadoRelaxed = null;
    try {
      const convertido = converterParaJsonValido(valor);
      objetoParseadoRelaxed = JSON.parse(convertido);
    } catch (e) {
      // Mantém falha se persistir
    }

    let mensagemErro = erroOriginal.message;
    let posicao = null;

    const matchPosicao = mensagemErro.match(/(?:position\s+|at\s+position\s+|char\s*)(\d+)/i);
    if (matchPosicao) {
      posicao = parseInt(matchPosicao[1], 10);
    } else {
      const matchLinhaCol = mensagemErro.match(/line\s+(\d+)\s+column\s+(\d+)/i);
      if (matchLinhaCol) {
        const linhaAlvo = parseInt(matchLinhaCol[1], 10);
        const colunaAlvo = parseInt(matchLinhaCol[2], 10);
        const linhasTexto = valor.split('\n');
        posicao = 0;
        for (let i = 0; i < linhaAlvo - 1 && i < linhasTexto.length; i++) {
          posicao += linhasTexto[i].length + 1;
        }
        posicao += colunaAlvo - 1;
      }
    }

    if (posicao === null) {
      if (mensagemErro.includes('True') || mensagemErro.includes('Unexpected token \'T\'') || mensagemErro.includes('Unexpected token T')) {
        const idx = valor.indexOf('True');
        if (idx !== -1) posicao = idx;
      } else if (mensagemErro.includes('undefined')) {
        const idx = valor.indexOf('undefined');
        if (idx !== -1) posicao = idx;
      } else if (mensagemErro.includes('NaN')) {
        const idx = valor.indexOf('NaN');
        if (idx !== -1) posicao = idx;
      }
    }

    let detalhesPosicao = '';
    if (posicao !== null && !isNaN(posicao)) {
      const posLinhaCol = obterLinhaColuna(valor, posicao);
      if (posLinhaCol && t.template_erro_posicao) {
        detalhesPosicao = t.template_erro_posicao
          .replace('{linha}', posLinhaCol.linha)
          .replace('{coluna}', posLinhaCol.coluna);
      }
    } else {
      const linhas = valor.split('\n');
      for (let l = 0; l < linhas.length; l++) {
        if (linhas[l].includes("'") || linhas[l].includes('True') || linhas[l].includes('undefined') || linhas[l].includes('NaN')) {
          if (t.template_erro_posicao) {
            detalhesPosicao = t.template_erro_posicao
              .replace('{linha}', l + 1)
              .replace('{coluna}', 1);
          }
          break;
        }
      }
    }

    resultado.className = 'vj-alerta vj-alerta-erro';
    resultado.setAttribute('role', 'alert');
    resultado.removeAttribute('hidden');

    resultado.innerHTML = `
      <div class="vj-status-cabecalho">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
        <strong>${t.status_invalido}</strong>
      </div>
      <p class="vj-erro-texto">${t.erro_detalhe} ${saneiaHtml(mensagemErro)}${detalhesPosicao}</p>
    `;
  }
}

// Limpa o campo de entrada e o resultado
function limparCampos() {
  inputJson.value = '';
  atualizarLinhas();
  resultado.innerHTML = '';
  resultado.className = '';
  resultado.setAttribute('hidden', 'true');
  inputJson.focus();
}

btnValidar.addEventListener('click', validarJson);
btnLimpar.addEventListener('click', limparCampos);

inputJson.addEventListener('input', () => {
  atualizarLinhas();
  if (inputJson.value.trim() === '') {
    resultado.innerHTML = '';
    resultado.className = '';
    resultado.setAttribute('hidden', 'true');
  }
});

inputJson.addEventListener('scroll', sincronizarRolagem);
inputJson.addEventListener('keydown', () => {
  setTimeout(atualizarLinhas, 0);
});

atualizarLinhas();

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
