const raiz = document.getElementById('rld-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputEntrada = document.getElementById('rld-entrada');
const inputSaida = document.getElementById('rld-saida');
const grupoSaida = document.getElementById('rld-grupo-saida');
const acoesInferiores = document.getElementById('rld-acoes-inferiores');
const checkMaiusculas = document.getElementById('rld-sensivel-maiusculas');
const checkAparar = document.getElementById('rld-aparar-espacos');
const btnProcessar = document.getElementById('rld-botao-processar');
const btnCopiar = document.getElementById('rld-botao-copiar');
const divContador = document.getElementById('rld-contador');

// Função para atualizar o texto do contador com base no modelo do plano
function atualizarContador(total, removidas, restantes) {
  let texto = t.contador_linhas;
  texto = texto.replace('{total}', total);
  texto = texto.replace('{removidas}', removidas);
  texto = texto.replace('{restantes}', restantes);
  divContador.textContent = texto;
}

// Inicializa o contador zerado
atualizarContador(0, 0, 0);

// Listener para limpar os resultados automaticamente quando o campo de entrada estiver vazio
inputEntrada.addEventListener('input', () => {
  if (inputEntrada.value.trim() === '') {
    inputSaida.value = '';
    atualizarContador(0, 0, 0);
    grupoSaida.classList.remove('rld-visivel');
    grupoSaida.classList.add('rld-oculto');
    acoesInferiores.classList.remove('rld-visivel');
    acoesInferiores.classList.add('rld-oculto');
  }
});

// Processa a remoção de duplicatas tratando tanto linhas individuais quanto textos corridos divididos por frases (. ! ?)
btnProcessar.addEventListener('click', () => {
  const textoBruto = inputEntrada.value;
  
  // Trata caso de borda: entrada vazia
  if (!textoBruto) {
    inputSaida.value = '';
    atualizarContador(0, 0, 0);
    grupoSaida.classList.remove('rld-visivel');
    grupoSaida.classList.add('rld-oculto');
    acoesInferiores.classList.remove('rld-visivel');
    acoesInferiores.classList.add('rld-oculto');
    return;
  }

  const sensivelMaiusculas = checkMaiusculas.checked;
  const apararEspacos = checkAparar.checked;

  // Normaliza quebras de linha
  const textoNormalizado = textoBruto.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const linhasBrutas = textoNormalizado.split('\n');

  const itensMantidos = [];
  const chavesVistas = new Set();
  let totalOriginal = 0;
  let totalRemovidas = 0;

  // Processa linha por linha. Se a linha contiver um texto corrido com pontuação de frase (. ! ?),
  // divide também por frases para eliminar repetições misturadas no mesmo parágrafo.
  for (let l = 0; l < linhasBrutas.length; l++) {
    let linhaAtual = linhasBrutas[l];
    
    let pedacos = [];
    
    if (/[.!?]\s+[A-ZÀ-Úa-zà-ú]/.test(linhaAtual)) {
      const partesFrases = linhaAtual.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g);
      if (partesFrases && partesFrases.length > 1) {
        pedacos = partesFrases;
      } else {
        pedacos = [linhaAtual];
      }
    } else {
      pedacos = [linhaAtual];
    }

    let linhaProcessadaResultados = [];
    
    for (let p = 0; p < pedacos.length; p++) {
      let pedacoAtual = pedacos[p];
      totalOriginal++;

      let chaveComparacao = pedacoAtual;

      if (apararEspacos) {
        chaveComparacao = chaveComparacao.trim();
      }

      if (!sensivelMaiusculas) {
        chaveComparacao = chaveComparacao.toLowerCase();
      }

      if (chaveComparacao === '' && pedacoAtual === '') {
        itensMantidos.push(pedacoAtual);
        continue;
      }

      if (!chavesVistas.has(chaveComparacao)) {
        chavesVistas.add(chaveComparacao);
        linhaProcessadaResultados.push(pedacoAtual);
      } else {
        totalRemovidas++;
      }
    }

    if (pedacos.length > 1) {
      itensMantidos.push(linhaProcessadaResultados.join(''));
    } else {
      if (linhaProcessadaResultados.length > 0) {
        itensMantidos.push(linhaProcessadaResultados[0]);
      }
    }
  }

  const totalRestantes = itensMantidos.length;
  const totalItensOriginal = linhasBrutas.length;
  const realRemovidas = Math.max(0, totalItensOriginal - totalRestantes);

  inputSaida.value = itensMantidos.join('\n');
  atualizarContador(totalItensOriginal, realRemovidas, totalRestantes);

  // Exibe a saída e as ações inferiores com transição suave removendo a classe oculto e adicionando visivel
  grupoSaida.classList.remove('rld-oculto');
  grupoSaida.classList.add('rld-visivel');
  acoesInferiores.classList.remove('rld-oculto');
  acoesInferiores.classList.add('rld-visivel');
});

// Copia o resultado para a área de transferência com suporte a fallback
btnCopiar.addEventListener('click', () => {
  const textoSaida = inputSaida.value;
  if (!textoSaida) return;

  const textoOriginalBotao = btnCopiar.innerHTML;

  const feedbackSucesso = () => {
    btnCopiar.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> ${t.mensagem_copiado}`;
    setTimeout(() => {
      btnCopiar.innerHTML = textoOriginalBotao;
    }, 2000);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textoSaida).then(feedbackSucesso).catch(() => {
      copiarFallback(textoSaida, feedbackSucesso);
    });
  } else {
    copiarFallback(textoSaida, feedbackSucesso);
  }
});

// Método alternativo para copiar texto caso navigator.clipboard falhe
function copiarFallback(texto, callbackSucesso) {
  try {
    inputSaida.select();
    const sucesso = document.execCommand('copy');
    window.getSelection().removeAllRanges();
    if (sucesso) {
      callbackSucesso();
    }
  } catch (e) {
    // Falha silenciosa se o ambiente não permitir cópia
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
