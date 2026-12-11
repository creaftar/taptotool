const raiz = document.getElementById('jsf-app');
const t = JSON.parse(raiz.dataset.i18n);

const entrada = document.getElementById('jsf-entrada');
const saida = document.getElementById('jsf-saida');
const indentacaoSelect = document.getElementById('jsf-indentacao');
const btnFormatar = document.getElementById('jsf-btn-formatar');
const btnLimpar = document.getElementById('jsf-btn-limpar');
const btnCopiar = document.getElementById('jsf-btn-copiar');
const aviso = document.getElementById('jsf-aviso');

// Exibe mensagem temporária de aviso/sucesso na área de saída
function mostrarAviso(mensagem, tempo = 3000) {
  aviso.textContent = mensagem;
  aviso.hidden = false;
  setTimeout(() => {
    aviso.hidden = true;
  }, tempo);
}

// Formatador robusto e seguro 100% no navegador para blocos JS com tratamento de imports e preservação exata de comentários
function formatarJavaScript(codigo, tipoIndentacao) {
  let indentStr = '    ';
  if (tipoIndentacao === '2') {
    indentStr = '  ';
  } else if (tipoIndentacao === 'tab') {
    indentStr = '\t';
  }

  let limpo = codigo.trim();
  if (!limpo) return '';

  let formatado = '';
  let nivel = 0;
  let dentroDeString = false;
  let caractereString = '';
  let escape = false;
  let i = 0;

  while (i < limpo.length) {
    let c = limpo[i];
    let proximo = limpo[i + 1] || '';

    // Tratamento de strings (mantém exatamente o conteúdo interno sem alterações)
    if (dentroDeString) {
      formatado += c;
      if (escape) {
        escape = false;
      } else if (c === '\\') {
        escape = true;
      } else if (c === caractereString) {
        dentroDeString = false;
      }
      i++;
      continue;
    }

    if (c === '"' || c === "'" || c === '`') {
      dentroDeString = true;
      caractereString = c;
      formatado += c;
      i++;
      continue;
    }

    // Preservação exata de comentários de uma linha (//) sem quebras indesejadas
    if (c === '/' && proximo === '/') {
      let comentarioFim = limpo.indexOf('\n', i);
      if (comentarioFim === -1) comentarioFim = limpo.length;
      let comentario = limpo.substring(i, comentarioFim).trim();
      formatado = formatado.trimEnd();
      formatado += '\n' + indentStr.repeat(Math.max(0, nivel)) + comentario + '\n' + indentStr.repeat(nivel);
      i = comentarioFim;
      continue;
    }

    // Preservação exata de comentários de bloco (/**/ ou /*****/) sem quebras indesejadas
    if (c === '/' && proximo === '*') {
      let blocoFim = limpo.indexOf('*/', i);
      if (blocoFim === -1) blocoFim = limpo.length;
      else blocoFim += 2;
      let comentarioBloco = limpo.substring(i, blocoFim);
      formatado = formatado.trimEnd();
      formatado += '\n' + indentStr.repeat(Math.max(0, nivel)) + comentarioBloco + '\n' + indentStr.repeat(nivel);
      i = blocoFim;
      continue;
    }

    // Tratamento especial para declarações de import mantendo a linha limpa e coesa
    if (limpo.startsWith('import', i) && (i === 0 || /\s|[;{}]/.test(limpo[i - 1]))) {
      let importFim = limpo.indexOf(';', i);
      if (importFim === -1) importFim = limpo.indexOf('\n', i);
      if (importFim === -1) importFim = limpo.length;
      else importFim += 1;
      
      let blocoImport = limpo.substring(i, importFim);
      // Normaliza espaços múltiplos dentro da linha do import mas preserva a estrutura de linha única se desejado
      let importNormalizado = blocoImport.replace(/\s+/g, ' ').trim();
      formatado = formatado.trimEnd();
      formatado += '\n' + indentStr.repeat(Math.max(0, nivel)) + importNormalizado + '\n' + indentStr.repeat(nivel);
      i = importFim;
      continue;
    }

    if (c === '{') {
      formatado += ' {\n';
      nivel++;
      formatado += indentStr.repeat(nivel);
    } else if (c === '}') {
      nivel = Math.max(0, nivel - 1);
      formatado = formatado.trimEnd();
      formatado += '\n' + indentStr.repeat(nivel) + '}\n' + indentStr.repeat(nivel);
    } else if (c === ';') {
      formatado += ';\n' + indentStr.repeat(nivel);
    } else if (c === ',') {
      formatado += ', ';
    } else if (c === '\n') {
      formatado = formatado.trimEnd();
      formatado += '\n' + indentStr.repeat(nivel);
    } else {
      if (c === ' ' && (formatado.endsWith(' ') || formatado.endsWith('\n'))) {
        i++;
        continue;
      }
      formatado += c;
    }

    i++;
  }

  return formatado
    .split('\n')
    .map(linha => linha.trimEnd())
    .join('\n')
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    .trim();
}

btnFormatar.addEventListener('click', () => {
  const textoEntrada = entrada.value;
  if (!textoEntrada.trim()) {
    mostrarAviso(t.mensagem_erro_vazio);
    saida.value = '';
    return;
  }

  try {
    const tipo = indentacaoSelect.value;
    const resultado = formatarJavaScript(textoEntrada, tipo);
    saida.value = resultado;
  } catch (e) {
    mostrarAviso(t.mensagem_erro_vazio);
  }
});

btnLimpar.addEventListener('click', () => {
  entrada.value = '';
  saida.value = '';
  aviso.hidden = true;
  entrada.focus();
});

btnCopiar.addEventListener('click', () => {
  const textoSaida = saida.value;
  if (!textoSaida.trim()) {
    mostrarAviso(t.mensagem_erro_vazio);
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textoSaida).then(() => {
      mostrarAviso(t.mensagem_sucesso_copia);
    }).catch(() => {
      copiarFallback(textoSaida);
    });
  } else {
    copiarFallback(textoSaida);
  }
});

function copiarFallback(texto) {
  saida.select();
  try {
    document.execCommand('copy');
    mostrarAviso(t.mensagem_sucesso_copia);
  } catch (err) {
    mostrarAviso(t.mensagem_erro_vazio);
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
