(async () => {
  async function carregarScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  try {
    if (typeof window.PDFLib === 'undefined') {
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');
    }
    if (typeof window.pdfjsLib === 'undefined') {
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  } catch (e) {
    // Falha ao carregar bibliotecas externas
  }

  const raiz = document.getElementById('dpdf-app');
  if (!raiz) return;
  const t = JSON.parse(raiz.dataset.i18n);

  const inputFile = document.getElementById('dpdf-input-file');
  const dropzone = document.getElementById('dpdf-arquivo');
  const btnSelecionar = document.getElementById('dpdf-btn-selecionar');
  const nomeArquivoEl = document.getElementById('dpdf-nome-arquivo');
  const valPaginas = document.getElementById('dpdf-val-paginas');
  const valTamanho = document.getElementById('dpdf-val-tamanho');
  const previewSecao = document.getElementById('dpdf-preview-secao');
  const previewContainer = document.getElementById('dpdf-preview');
  
  const btnModoTodas = document.getElementById('dpdf-btn-modo-todas');
  const btnModoIntervalos = document.getElementById('dpdf-btn-modo-intervalos');
  const btnModoTamanho = document.getElementById('dpdf-btn-modo-tamanho');

  const blocoIntervalos = document.getElementById('dpdf-bloco-intervalos');
  const inputIntervalos = document.getElementById('dpdf-intervalos');
  const blocoTamanho = document.getElementById('dpdf-bloco-tamanho');
  const inputTamanhoMax = document.getElementById('dpdf-tamanho-max');
  const selectUnidade = document.getElementById('dpdf-unidade-tamanho');
  const checkCompressao = document.getElementById('dpdf-permitir-compressao');
  const btnDividir = document.getElementById('dpdf-btn-dividir');
  const msgErro = document.getElementById('dpdf-erro');
  const secaoResultados = document.getElementById('dpdf-secao-resultados');
  const listaArquivos = document.getElementById('dpdf-lista-arquivos');
  const btnBaixarTodos = document.getElementById('dpdf-btn-baixar-todos');
  const btnLimpar = document.getElementById('dpdf-btn-limpar');

  let arquivoAtualBytes = null;
  let pdfDocOriginal = null;
  let pdfJsDocOriginal = null;
  let dadosPdf = { paginas: 0, tamanho: 0, nome: '' };
  let arquivosGerados = [];
  let urlsCriadas = [];
  let modoAtual = 'todas';

  // Função auxiliar para rolar a janela considerando a navbar de 62px
  function rolarParaElemento(elemento) {
    const topoElemento = elemento.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({
      top: topoElemento - 62,
      behavior: 'smooth'
    });
  }

  function mostrarErro(chaveMsg) {
    msgErro.textContent = t[chaveMsg] || chaveMsg;
    msgErro.hidden = false;
  }

  function limparErro() {
    msgErro.textContent = '';
    msgErro.hidden = true;
  }

  function revogarUrls() {
    urlsCriadas.forEach(url => URL.revokeObjectURL(url));
    urlsCriadas = [];
  }

  btnSelecionar.addEventListener('click', (e) => {
    e.stopPropagation();
    inputFile.click();
  });

  dropzone.addEventListener('click', () => {
    inputFile.click();
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processarArquivo(e.dataTransfer.files[0]);
    }
  });

  inputFile.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processarArquivo(e.target.files[0]);
    }
  });

  function atualizarPreviewVisualizacao() {
    const cards = previewContainer.querySelectorAll('.dpdf-preview-card');
    cards.forEach((card, idx) => {
      const numPag = idx + 1;
      card.classList.remove('destacado');
      if (modoAtual === 'todas') {
        card.classList.add('destacado');
      } else if (modoAtual === 'intervalos') {
        const val = inputIntervalos.value;
        const pagsValidas = validarIntervalosSilencioso(val, dadosPdf.paginas);
        if (pagsValidas.includes(numPag)) {
          card.classList.add('destacado');
        }
      } else if (modoAtual === 'tamanho') {
        card.classList.add('destacado');
      }
    });
  }

  function validarIntervalosSilencioso(str, maxPaginas) {
    if (!str.trim()) return [];
    const partes = str.split(',');
    const paginasValidas = new Set();
    const regexIntervalo = /^\s*(\d+)\s*-\s*(\d+)\s*$/;
    const regexUnico = /^\s*(\d+)\s*$/;

    for (let parte of partes) {
      if (!parte.trim()) continue;
      if (regexIntervalo.test(parte)) {
        const match = parte.match(regexIntervalo);
        let inicio = parseInt(match[1], 10);
        let fim = parseInt(match[2], 10);
        if (inicio > fim) {
          const temp = inicio;
          inicio = fim;
          fim = temp;
        }
        if (inicio < 1 || fim > maxPaginas) continue;
        for (let i = inicio; i <= fim; i++) {
          paginasValidas.add(i);
        }
      } else if (regexUnico.test(parte)) {
        const match = parte.match(regexUnico);
        const p = parseInt(match[1], 10);
        if (p < 1 || p > maxPaginas) continue;
        paginasValidas.add(p);
      }
    }
    return Array.from(paginasValidas);
  }

  function definirModo(modo) {
    modoAtual = modo;
    btnModoTodas.classList.remove('ativo');
    btnModoIntervalos.classList.remove('ativo');
    btnModoTamanho.classList.remove('ativo');

    if (modo === 'todas') {
      btnModoTodas.classList.add('ativo');
      blocoIntervalos.hidden = true;
      blocoTamanho.hidden = true;
    } else if (modo === 'intervalos') {
      btnModoIntervalos.classList.add('ativo');
      blocoIntervalos.hidden = false;
      blocoTamanho.hidden = true;
    } else if (modo === 'tamanho') {
      btnModoTamanho.classList.add('ativo');
      blocoIntervalos.hidden = true;
      blocoTamanho.hidden = false;
    }
    atualizarPreviewVisualizacao();
  }

  btnModoTodas.addEventListener('click', () => definirModo('todas'));
  btnModoIntervalos.addEventListener('click', () => definirModo('intervalos'));
  btnModoTamanho.addEventListener('click', () => definirModo('tamanho'));
  inputIntervalos.addEventListener('input', () => atualizarPreviewVisualizacao());

  async function processarArquivo(file) {
    limparErro();
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      mostrarErro('erro_arquivo_invalido');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      arquivoAtualBytes = arrayBuffer;
      dadosPdf.nome = file.name;
      dadosPdf.tamanho = file.size;

      if (!window.PDFLib || !window.pdfjsLib) {
        mostrarErro('erro_arquivo_invalido');
        return;
      }

      try {
        pdfDocOriginal = await window.PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      } catch (err) {
        if (err.message && err.message.toLowerCase().includes('password')) {
          mostrarErro('erro_senha');
          return;
        }
        mostrarErro('erro_arquivo_invalido');
        return;
      }

      const totalPags = pdfDocOriginal.getPageCount();
      dadosPdf.paginas = totalPags;

      if (totalPags <= 1) {
        mostrarErro('erro_pagina_unica');
        return;
      }

      const loadingTask = window.pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
      pdfJsDocOriginal = await loadingTask.promise;

      nomeArquivoEl.textContent = file.name;
      valPaginas.textContent = totalPags;
      valTamanho.textContent = (file.size / (1024 * 1024)).toFixed(2) + ' MB';

      // Exibe o preview rolando ao topo do elemento com ajuste de 62px
      previewSecao.style.display = 'flex';
      rolarParaElemento(previewSecao);
      secaoResultados.style.display = 'none';
      definirModo('todas');

      await gerarPreviewsReais(totalPags);
    } catch (err) {
      mostrarErro('erro_arquivo_invalido');
    }
  }

  async function gerarPreviewsReais(total) {
    previewContainer.textContent = '';

    for (let i = 1; i <= total; i++) {
      const card = document.createElement('div');
      card.className = 'dpdf-preview-card destacado';

      const thumbContainer = document.createElement('div');
      thumbContainer.className = 'dpdf-preview-thumb';

      const canvas = document.createElement('canvas');
      thumbContainer.appendChild(canvas);

      const badgeNum = document.createElement('span');
      badgeNum.textContent = `Pág ${i}`;

      card.appendChild(thumbContainer);
      card.appendChild(badgeNum);
      previewContainer.appendChild(card);

      try {
        const page = await pdfJsDocOriginal.getPage(i);
        const viewport = page.getViewport({ scale: 0.4 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        await page.render({ canvasContext: context, viewport }).promise;
      } catch (e) {
        // Renderização individual falhou
      }
    }
    atualizarPreviewVisualizacao();
  }

  function validarIntervalos(str, maxPaginas) {
    const partes = str.split(',');
    const paginasValidas = new Set();
    const regexIntervalo = /^\s*(\d+)\s*-\s*(\d+)\s*$/;
    const regexUnico = /^\s*(\d+)\s*$/;

    for (let parte of partes) {
      if (!parte.trim()) continue;
      if (regexIntervalo.test(parte)) {
        const match = parte.match(regexIntervalo);
        let inicio = parseInt(match[1], 10);
        let fim = parseInt(match[2], 10);
        if (inicio > fim) {
          const temp = inicio;
          inicio = fim;
          fim = temp;
        }
        if (inicio < 1 || fim > maxPaginas) return null;
        for (let i = inicio; i <= fim; i++) {
          paginasValidas.add(i);
        }
      } else if (regexUnico.test(parte)) {
        const match = parte.match(regexUnico);
        const p = parseInt(match[1], 10);
        if (p < 1 || p > maxPaginas) return null;
        paginasValidas.add(p);
      } else {
        return null;
      }
    }
    return Array.from(paginasValidas).sort((a, b) => a - b);
  }

  btnDividir.addEventListener('click', async () => {
    limparErro();
    let gruposPaginas = [];

    if (modoAtual === 'todas') {
      for (let i = 1; i <= dadosPdf.paginas; i++) {
        gruposPaginas.push([i]);
      }
    } else if (modoAtual === 'intervalos') {
      const val = inputIntervalos.value;
      if (!val.trim()) {
        mostrarErro('erro_intervalo_invalido');
        return;
      }
      const pags = validarIntervalos(val, dadosPdf.paginas);
      if (!pags || pags.length === 0) {
        mostrarErro('erro_intervalo_invalido');
        return;
      }
      gruposPaginas = pags.map(p => [p]);
    } else if (modoAtual === 'tamanho') {
      const tamMaxVal = parseFloat(inputTamanhoMax.value);
      if (isNaN(tamMaxVal) || tamMaxVal <= 0) {
        mostrarErro('erro_tamanho_invalido');
        return;
      }
      const unidade = selectUnidade.value;
      const limiteBytes = unidade === 'mb' ? tamMaxVal * 1024 * 1024 : tamMaxVal * 1024;
      
      let grupoAtual = [];
      let pesoAtual = 0;
      const pesoMedioPagina = dadosPdf.tamanho / dadosPdf.paginas;

      for (let i = 1; i <= dadosPdf.paginas; i++) {
        if (pesoMedioPagina > limiteBytes && !checkCompressao.checked) {
          mostrarErro('status_pagina_excedeu');
        }
        if (pesoAtual + pesoMedioPagina > limiteBytes && grupoAtual.length > 0) {
          gruposPaginas.push(grupoAtual);
          grupoAtual = [i];
          pesoAtual = pesoMedioPagina;
        } else {
          grupoAtual.push(i);
          pesoAtual += pesoMedioPagina;
        }
      }
      if (grupoAtual.length > 0) {
        gruposPaginas.push(grupoAtual);
      }
    }

    try {
      await gerarArquivosFinais(gruposPaginas);
      secaoResultados.style.display = 'flex';
      rolarParaElemento(secaoResultados);
    } catch (err) {
      mostrarErro('erro_memoria');
    }
  });

  async function gerarArquivosFinais(grupos) {
    revogarUrls();
    arquivosGerados = [];
    listaArquivos.textContent = '';

    for (let indice = 0; indice < grupos.length; indice++) {
      const grupo = grupos[indice];
      const novoPdf = await window.PDFLib.PDFDocument.create();
      const indices0Based = grupo.map(p => p - 1);
      const paginasCopiadas = await novoPdf.copyPages(pdfDocOriginal, indices0Based);
      paginasCopiadas.forEach(pagina => novoPdf.addPage(pagina));

      const pdfBytes = await novoPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      urlsCriadas.push(url);

      const nomeGerado = dadosPdf.nome.replace(/\.pdf$/i, '') + `_parte_${indice + 1}.pdf`;
      const tamanhoRealFormatado = blob.size > 1024 * 1024 
        ? (blob.size / (1024 * 1024)).toFixed(2) + ' MB' 
        : (blob.size / 1024).toFixed(1) + ' KB';

      arquivosGerados.push({ nome: nomeGerado, url: url, paginas: grupo.join(', ') });

      const itemDiv = document.createElement('div');
      itemDiv.className = 'dpdf-item-arquivo';

      const infoSpan = document.createElement('span');
      infoSpan.className = 'dpdf-info-texto';
      infoSpan.textContent = `${nomeGerado} (Págs: ${grupo.join(', ')}) - ${tamanhoRealFormatado}`;

      const btnDownload = document.createElement('a');
      btnDownload.href = url;
      btnDownload.download = nomeGerado;
      btnDownload.className = 'dpdf-btn-download';
      btnDownload.innerHTML = '<i class="fa-solid fa-download" aria-hidden="true"></i>';
      btnDownload.setAttribute('title', t.btn_baixar_individual);

      itemDiv.appendChild(infoSpan);
      itemDiv.appendChild(btnDownload);
      listaArquivos.appendChild(itemDiv);
    }
  }

  btnBaixarTodos.addEventListener('click', () => {
    arquivosGerados.forEach((arq, index) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = arq.url;
        a.download = arq.nome;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, index * 300);
    });
  });

  btnLimpar.addEventListener('click', () => {
    revogarUrls();
    arquivoAtualBytes = null;
    pdfDocOriginal = null;
    pdfJsDocOriginal = null;
    dadosPdf = { paginas: 0, tamanho: 0, nome: '' };
    arquivosGerados = [];
    inputFile.value = '';
    limparErro();
    previewSecao.style.display = 'none';
    secaoResultados.style.display = 'none';
    rolarParaElemento(dropzone);
  });
})();
