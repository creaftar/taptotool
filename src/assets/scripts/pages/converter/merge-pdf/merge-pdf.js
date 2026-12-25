const raiz = document.getElementById('jpdf-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputArquivos = document.getElementById('jpdf-arquivos');
const dropzone = document.getElementById('jpdf-dropzone');
const conteudoDinamico = document.getElementById('jpdf-conteudo-dinamico');
const listaArquivos = document.getElementById('jpdf-lista');
const grupoCompressao = document.getElementById('jpdf-grupo-compressao');
const permitirCompressao = document.getElementById('jpdf-permitir-compressao');
const botaoProcessar = document.getElementById('jpdf-botao-processar');
const elementoErro = document.getElementById('jpdf-erro');
const elementoInfoGeral = document.getElementById('jpdf-info-geral');
const elementoInfoDetalhes = document.getElementById('jpdf-info-detalhes');

// Lista global de páginas individuais (cada elemento representa uma página isolada de um PDF)
let paginasSelecionadas = [];

// Variáveis para controle de seleção múltipla (estilo Windows: clique, segurar e arrastar / retângulo de seleção)
let selecionadosIndices = new Set();
let isSelecting = false;
let startX = 0;
let startY = 0;
let selectionBox = null;

// Garante o carregamento dinâmico da biblioteca PDF.js para renderização de miniaturas e contagem de páginas
let pdfjsLibCarregada = false;
function carregarPdfJs() {
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    pdfjsLibCarregada = true;
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        pdfjsLibCarregada = true;
        resolve();
      } else {
        reject(new Error('PDF.js não inicializado'));
      }
    };
    script.onerror = () => reject(new Error('Erro ao carregar PDF.js'));
    document.head.appendChild(script);
  });
}

// Carregamento dinâmico da biblioteca pdf-lib para manipulação/junção de PDFs nativa no navegador sem servidor
let pdfLibCarregada = false;
function carregarPdfLib() {
  if (window.PDFLib) {
    pdfLibCarregada = true;
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
    script.onload = () => {
      if (window.PDFLib) {
        pdfLibCarregada = true;
        resolve();
      } else {
        reject(new Error('pdf-lib não inicializado'));
      }
    };
    script.onerror = () => reject(new Error('Erro ao carregar pdf-lib'));
    document.head.appendChild(script);
  });
}

// Gerencia a exibição de erros de forma acessível
function mostrarErro(mensagem) {
  elementoErro.textContent = mensagem;
  elementoErro.hidden = false;
}

function limparErro() {
  elementoErro.textContent = '';
  elementoErro.hidden = true;
}

// Formata o tamanho do arquivo em MB
function formatarTamanho(bytes) {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

// Atualiza a visibilidade dos controles dinâmicos de acordo com a existência de páginas selecionadas
function atualizarVisibilidadeControles() {
  const temPaginas = paginasSelecionadas.length > 0;
  
  if (temPaginas) {
    conteudoDinamico.style.display = 'flex';
    conteudoDinamico.hidden = false;
    grupoCompressao.hidden = false;
    botaoProcessar.hidden = false;
  } else {
    conteudoDinamico.style.display = 'none';
    conteudoDinamico.hidden = true;
    grupoCompressao.hidden = true;
    botaoProcessar.hidden = true;
  }
}

// Atualiza o painel de Preview e Informações Gerais com base nas páginas carregadas
async function atualizarInfoGeral() {
  if (paginasSelecionadas.length === 0) {
    elementoInfoGeral.hidden = true;
    elementoInfoDetalhes.innerHTML = '';
    atualizarVisibilidadeControles();
    return;
  }

  atualizarVisibilidadeControles();
  elementoInfoGeral.hidden = false;

  // Soma o tamanho estimado dos arquivos originais envolvidos
  const arquivosUnicosSet = new Set(paginasSelecionadas.map(p => p.file));
  let tamanhoTotalBytes = 0;
  arquivosUnicosSet.forEach(file => {
    tamanhoTotalBytes += file.size;
  });

  const totalPaginasGeral = paginasSelecionadas.length;

  elementoInfoDetalhes.innerHTML = `
    <div class="jpdf-info-item-nome">${nomeExibicaoDinamico(arquivosUnicosSet)}</div>
    <div class="jpdf-info-bloco-secundario">
      <div class="jpdf-info-item-paginas">${t.rotulo_total_paginas} ${totalPaginasGeral}</div>
      <div class="jpdf-info-item-tamanho">${t.rotulo_tamanho_original} ${formatarTamanho(tamanhoTotalBytes)}</div>
    </div>
  `;

  // Rola a janela para exibir o container de informações gerais compensando a nav fixa de 62px
  setTimeout(() => {
    const rect = elementoInfoGeral.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const posicaoAlvo = rect.top + scrollTop - 62;
    window.scrollTo({
      top: posicaoAlvo,
      behavior: 'smooth'
    });
  }, 100);
}

function nomeExibicaoDinamico(arquivosUnicosSet) {
  const nomesArquivos = Array.from(arquivosUnicosSet).map(f => f.name);
  if (nomesArquivos.length === 1) {
    return `${nomesArquivos[0]}`;
  }
  return `${nomesArquivos.length} arquivos combinados (${nomesArquivos.join(', ')})`;
}

// Renderiza a página específica do PDF no container de preview
async function renderizarPaginaIndividual(file, numeroPagina1Based, containerIcone) {
  try {
    if (!pdfjsLibCarregada) {
      await carregarPdfJs();
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDoc = await loadingTask.promise;
    
    const pagina = await pdfDoc.getPage(numeroPagina1Based);
    const viewportOriginal = pagina.getViewport({ scale: 1 });
    const escala = 100 / viewportOriginal.width;
    const viewport = pagina.getViewport({ scale: escala });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const context = canvas.getContext('2d');

    await pagina.render({ canvasContext: context, viewport: viewport }).promise;
    
    containerIcone.innerHTML = '';
    const paginaWrapper = document.createElement('div');
    paginaWrapper.className = 'jpdf-pagina-mini';
    paginaWrapper.appendChild(canvas);
    containerIcone.appendChild(paginaWrapper);
  } catch (erro) {
    containerIcone.innerHTML = '<i class="fa-solid fa-file-pdf" aria-hidden="true"></i>';
  }
}

// Cria o elemento do card de preview para uma página individual
function criarCardPreviewPagina(infoPagina, indice) {
  const card = document.createElement('div');
  card.className = 'jpdf-item-preview';
  card.draggable = true;
  card.dataset.indice = indice;

  if (selecionadosIndices.has(indice)) {
    card.classList.add('jpdf-selecionado');
  }

  const iconePreview = document.createElement('div');
  iconePreview.className = 'jpdf-preview-icone';
  iconePreview.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>';

  // Renderiza a página individual correspondente
  renderizarPaginaIndividual(infoPagina.file, infoPagina.pageIndex + 1, iconePreview);

  const infoContainer = document.createElement('div');
  infoContainer.className = 'jpdf-preview-info';

  const spanNome = document.createElement('span');
  spanNome.textContent = infoPagina.file.name;
  spanNome.className = 'jpdf-nome-arquivo';

  const spanInfo = document.createElement('span');
  spanInfo.textContent = `Pág. ${infoPagina.pageIndex + 1} (#${indice + 1})`;
  spanInfo.className = 'jpdf-numero-pagina';

  infoContainer.appendChild(spanNome);
  infoContainer.appendChild(spanInfo);

  const btnRemover = document.createElement('button');
  btnRemover.type = 'button';
  btnRemover.className = 'jpdf-botao-remover';
  btnRemover.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
  btnRemover.title = 'Remover';
  btnRemover.addEventListener('click', (e) => {
    e.stopPropagation();
    const idxAtual = paginasSelecionadas.indexOf(infoPagina);
    if (idxAtual !== -1) {
      paginasSelecionadas.splice(idxAtual, 1);
      selecionadosIndices.delete(idxAtual);
      // Remapeia índices selecionados
      const novosSelecionados = new Set();
      selecionadosIndices.forEach(idx => {
        if (idx > idxAtual) novosSelecionados.add(idx - 1);
        else if (idx < idxAtual) novosSelecionados.add(idx);
      });
      selecionadosIndices = novosSelecionados;

      card.remove();
      atualizarIndicesCards();
      atualizarInfoGeral();
    }
  });

  card.appendChild(iconePreview);
  card.appendChild(infoContainer);
  card.appendChild(btnRemover);

  // Clique individual com suporte a Ctrl / Shift para seleção múltipla
  card.addEventListener('mousedown', (e) => {
    if (e.target.closest('.jpdf-botao-remover')) return;
    const idx = parseInt(card.dataset.indice, 10);
    if (e.ctrlKey || e.metaKey) {
      if (selecionadosIndices.has(idx)) {
        selecionadosIndices.delete(idx);
        card.classList.remove('jpdf-selecionado');
      } else {
        selecionadosIndices.add(idx);
        card.classList.add('jpdf-selecionado');
      }
    } else if (!selecionadosIndices.has(idx)) {
      document.querySelectorAll('.jpdf-item-preview').forEach(c => c.classList.remove('jpdf-selecionado'));
      selecionadosIndices.clear();
      selecionadosIndices.add(idx);
      card.classList.add('jpdf-selecionado');
    }
  });

  // Eventos de Drag and Drop para reordenar os cartões de preview (individual ou em bloco selecionado)
  card.addEventListener('dragstart', (e) => {
    const idx = parseInt(card.dataset.indice, 10);
    if (!selecionadosIndices.has(idx)) {
      document.querySelectorAll('.jpdf-item-preview').forEach(c => c.classList.remove('jpdf-selecionado'));
      selecionadosIndices.clear();
      selecionadosIndices.add(idx);
      card.classList.add('jpdf-selecionado');
    }
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => card.classList.add('jpdf-arrastando'), 0);
  });

  card.addEventListener('dragend', () => {
    document.querySelectorAll('.jpdf-item-preview').forEach(item => {
      item.classList.remove('jpdf-arrastando', 'jpdf-drag-over');
    });
  });

  card.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    card.classList.add('jpdf-drag-over');
  });

  card.addEventListener('dragleave', () => {
    card.classList.remove('jpdf-drag-over');
  });

  card.addEventListener('drop', (e) => {
    e.preventDefault();
    card.classList.remove('jpdf-drag-over');
    const indiceDestino = parseInt(card.dataset.indice, 10);
    
    // Extrai todos os índices selecionados ordenados
    const indicesOrdenados = Array.from(selecionadosIndices).sort((a, b) => a - b);
    if (indicesOrdenados.length === 0) return;

    // Pega as páginas correspondentes
    const paginasMovidas = indicesOrdenados.map(i => paginasSelecionadas[i]);

    // Remove as páginas movidas da lista original (de trás para frente para não alterar índices)
    for (let i = indicesOrdenados.length - 1; i >= 0; i--) {
      paginasSelecionadas.splice(indicesOrdenados[i], 1);
    }

    // Calcula o novo índice de destino real
    let novoIndiceDestino = paginasSelecionadas.indexOf(paginasSelecionadas[indiceDestino]);
    if (novoIndiceDestino === -1) {
      novoIndiceDestino = paginasSelecionadas.length;
    } else {
      const primeiroMovidoOrigem = indicesOrdenados[0];
      if (primeiroMovidoOrigem < indiceDestino) {
        novoIndiceDestino++;
      }
    }

    // Insere as páginas na nova posição
    paginasSelecionadas.splice(novoIndiceDestino, 0, ...paginasMovidas);

    // Atualiza a seleção para os novos índices
    selecionadosIndices.clear();
    paginasMovidas.forEach(pag => {
      const novoIdx = paginasSelecionadas.indexOf(pag);
      if (novoIdx !== -1) selecionadosIndices.add(novoIdx);
    });

    atualizarListaPaginas();
  });

  return card;
}

// Seleção por retângulo (marquise selection - clique, segurar e arrastar na área da lista estilo Windows)
listaArquivos.addEventListener('mousedown', (e) => {
  if (e.target.closest('.jpdf-item-preview') || e.button !== 0) return;
  
  if (!e.ctrlKey && !e.metaKey) {
    document.querySelectorAll('.jpdf-item-preview').forEach(c => c.classList.remove('jpdf-selecionado'));
    selecionadosIndices.clear();
  }

  isSelecting = true;
  const rectLista = listaArquivos.getBoundingClientRect();
  startX = e.clientX - rectLista.left + listaArquivos.scrollLeft;
  startY = e.clientY - rectLista.top + listaArquivos.scrollTop;

  if (!selectionBox) {
    selectionBox = document.createElement('div');
    selectionBox.className = 'jpdf-selection-box';
    listaArquivos.appendChild(selectionBox);
  }
  selectionBox.style.left = `${startX}px`;
  selectionBox.style.top = `${startY}px`;
  selectionBox.style.width = '0px';
  selectionBox.style.height = '0px';
  selectionBox.hidden = false;
});

document.addEventListener('mousemove', (e) => {
  if (!isSelecting || !selectionBox) return;
  const rectLista = listaArquivos.getBoundingClientRect();
  const currentX = e.clientX - rectLista.left + listaArquivos.scrollLeft;
  const currentY = e.clientY - rectLista.top + listaArquivos.scrollTop;

  const left = Math.min(startX, currentX);
  const top = Math.min(startY, currentY);
  const width = Math.abs(currentX - startX);
  const height = Math.abs(currentY - startY);

  selectionBox.style.left = `${left}px`;
  selectionBox.style.top = `${top}px`;
  selectionBox.style.width = `${width}px`;
  selectionBox.style.height = `${height}px`;

  // Verifica intersecção com cada card
  const cards = listaArquivos.querySelectorAll('.jpdf-item-preview');
  cards.forEach((card, idx) => {
    const cardRect = card.getBoundingClientRect();
    const listaRect = listaArquivos.getBoundingClientRect();
    
    const cardLeft = cardRect.left - listaRect.left + listaArquivos.scrollLeft;
    const cardTop = cardRect.top - listaRect.top + listaArquivos.scrollTop;
    const cardRight = cardLeft + cardRect.width;
    const cardBottom = cardTop + cardRect.height;

    const boxRight = left + width;
    const boxBottom = top + height;

    const intersecta = !(cardRight < left || cardLeft > boxRight || cardBottom < top || cardTop > boxBottom);

    if (intersecta) {
      selecionadosIndices.add(idx);
      card.classList.add('jpdf-selecionado');
    } else {
      if (!e.ctrlKey && !e.metaKey) {
        selecionadosIndices.delete(idx);
        card.classList.remove('jpdf-selecionado');
      }
    }
  });
});

document.addEventListener('mouseup', () => {
  if (isSelecting) {
    isSelecting = false;
    if (selectionBox) {
      selectionBox.hidden = true;
    }
  }
});

// Atualiza apenas os números/índices exibidos nos cards sem recriá-los do zero
function atualizarIndicesCards() {
  const cards = listaArquivos.children;
  Array.from(cards).forEach((card, index) => {
    card.dataset.indice = index;
    if (selecionadosIndices.has(index)) {
      card.classList.add('jpdf-selecionado');
    } else {
      card.classList.remove('jpdf-selecionado');
    }
    const spanInfo = card.querySelector('.jpdf-numero-pagina');
    if (spanInfo) {
      const pagObj = paginasSelecionadas[index];
      if (pagObj) {
        spanInfo.textContent = `Pág. ${pagObj.pageIndex + 1} (#${index + 1})`;
      }
    }
  });
}

// Atualiza a interface da lista completa de páginas
function atualizarListaPaginas() {
  listaArquivos.innerHTML = '';
  
  paginasSelecionadas.forEach((pagObj, indice) => {
    const card = criarCardPreviewPagina(pagObj, indice);
    listaArquivos.appendChild(card);
  });

  atualizarInfoGeral();
}

// Processa a seleção de arquivos novos validando extensões e separando cada página
async function adicionarArquivos(listaFiles) {
  limparErro();
  let invalidoEncontrado = false;
  const novasPaginasAdicionadas = [];

  if (!pdfjsLibCarregada) {
    try {
      await carregarPdfJs();
    } catch (e) {
      mostrarErro(t.erro_arquivo_invalido);
      return;
    }
  }

  for (const file of Array.from(listaFiles)) {
    const nomeMinusculo = file.name.toLowerCase();
    if (file.type === 'application/pdf' || nomeMinusculo.endsWith('.pdf')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        
        // Separa cada página do PDF carregado como uma entidade independente
        for (let i = 0; i < pdfDoc.numPages; i++) {
          novasPaginasAdicionadas.push({
            file: file,
            pageIndex: i
          });
        }
      } catch (err) {
        invalidoEncontrado = true;
      }
    } else {
      invalidoEncontrado = true;
    }
  }

  if (invalidoEncontrado && novasPaginasAdicionadas.length === 0) {
    mostrarErro(t.erro_arquivo_invalido);
  } else if (invalidoEncontrado) {
    mostrarErro(t.erro_arquivo_invalido);
  }

  if (novasPaginasAdicionadas.length > 0) {
    const indiceInicio = paginasSelecionadas.length;
    paginasSelecionadas.push(...novasPaginasAdicionadas);

    if (listaArquivos.children.length === 0) {
      atualizarListaPaginas();
    } else {
      novasPaginasAdicionadas.forEach((pagObj, offset) => {
        const indice = indiceInicio + offset;
        const card = criarCardPreviewPagina(pagObj, indice);
        listaArquivos.appendChild(card);
      });
      atualizarIndicesCards();
      atualizarInfoGeral();
    }
  }
}

inputArquivos.addEventListener('change', (e) => {
  const files = e.target.files;
  if (files && files.length > 0) {
    const filesArray = Array.from(files);
    inputArquivos.value = '';
    adicionarArquivos(filesArray);
  }
});

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('jpdf-ativo');
});

dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('jpdf-ativo');
});

dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('jpdf-ativo');
  if (e.dataTransfer.files.length > 0) {
    adicionarArquivos(e.dataTransfer.files);
  }
});

// Ação de processar e baixar unindo todas as páginas ordenadas em um único PDF via pdf-lib
botaoProcessar.addEventListener('click', async () => {
  limparErro();

  if (paginasSelecionadas.length === 0) {
    mostrarErro(t.erro_sem_arquivos);
    return;
  }

  try {
    botaoProcessar.disabled = true;
    const textoOriginalBotao = botaoProcessar.innerHTML;
    botaoProcessar.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Processando...';

    if (!pdfLibCarregada) {
      await carregarPdfLib();
    }

    const { PDFDocument } = window.PDFLib;
    const pdfFinal = await PDFDocument.create();

    const cacheDocumentosPdf = new Map();

    for (const pagObj of paginasSelecionadas) {
      let pdfAtual = cacheDocumentosPdf.get(pagObj.file);
      if (!pdfAtual) {
        const arrayBuffer = await pagObj.file.arrayBuffer();
        try {
          pdfAtual = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        } catch (loadErr) {
          throw new Error('PDF_CORROMPIDO_OU_INVALIDO');
        }
        cacheDocumentosPdf.set(pagObj.file, pdfAtual);
      }

      const [paginaCopiada] = await pdfFinal.copyPages(pdfAtual, [pagObj.pageIndex]);
      pdfFinal.addPage(paginaCopiada);
    }

    const usarCompressao = permitirCompressao.checked;
    const pdfBytes = await pdfFinal.save({ useObjectStreams: usarCompressao });

    const blobCombinado = new Blob([pdfBytes], { type: 'application/pdf' });
    const urlBlob = URL.createObjectURL(blobCombinado);
    
    const linkTemp = document.createElement('a');
    linkTemp.href = urlBlob;
    linkTemp.download = 'documento_unido.pdf';
    document.body.appendChild(linkTemp);
    linkTemp.click();
    document.body.removeChild(linkTemp);
    
    setTimeout(() => {
      URL.revokeObjectURL(urlBlob);
    }, 1000);

    botaoProcessar.innerHTML = textoOriginalBotao;
    botaoProcessar.disabled = false;
  } catch (erro) {
    botaoProcessar.innerHTML = '<i class="fa-solid fa-file-pdf" aria-hidden="true"></i> ' + t.botao_processar;
    botaoProcessar.disabled = false;
    mostrarErro(t.erro_arquivo_invalido);
  }
});

// Inicialização de estado visível
atualizarVisibilidadeControles();
