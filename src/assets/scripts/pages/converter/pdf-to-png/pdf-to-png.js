const raiz = document.getElementById('p2p-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputArquivo = document.getElementById('p2p-arquivo-pdf');
const placeholderArquivo = document.getElementById('p2p-placeholder-arquivo');
const seletorPagina = document.getElementById('p2p-seletor-pagina');
const seletorEscala = document.getElementById('p2p-escala-resolucao');
const botaoConverter = document.getElementById('p2p-botao-converter');
const areaProgresso = document.getElementById('p2p-area-progresso');
const textoProgresso = document.getElementById('p2p-texto-progresso');
const barraPreenchimento = document.getElementById('p2p-barra-preenchimento');
const containerResultados = document.getElementById('p2p-container-resultados');
const listaResultados = document.getElementById('p2p-lista-resultados');
const botaoBaixarTodos = document.getElementById('p2p-botao-baixar-todos');
const msgSucesso = document.getElementById('p2p-msg-sucesso');
const p2pErro = document.getElementById('p2p-erro');

let arquivoAtual = null;
let imagensGeradas = [];

const mostrarErro = (mensagem) => {
  p2pErro.textContent = mensagem;
  p2pErro.hidden = false;
};

const limparErro = () => {
  p2pErro.textContent = '';
  p2pErro.hidden = true;
};

inputArquivo.addEventListener('change', async (e) => {
  limparErro();
  imagensGeradas = [];
  containerResultados.hidden = true;
  msgSucesso.hidden = true;
  listaResultados.textContent = '';
  
  const arquivo = e.target.files[0];
  if (!arquivo) {
    placeholderArquivo.textContent = t.placeholder_arquivo;
    arquivoAtual = null;
    return;
  }

  placeholderArquivo.textContent = arquivo.name;

  const nomeMinusculo = arquivo.name.toLowerCase();
  const tipoMime = arquivo.type;
  const ehPdfPeloTipo = tipoMime === 'application/pdf' || tipoMime === 'application/x-pdf';
  const ehPdfPelaExtensao = nomeMinusculo.endsWith('.pdf');

  if (!ehPdfPeloTipo && !ehPdfPelaExtensao) {
    mostrarErro(t.msg_erro_formato);
    inputArquivo.value = '';
    placeholderArquivo.textContent = t.placeholder_arquivo;
    arquivoAtual = null;
    return;
  }

  try {
    areaProgresso.hidden = false;
    textoProgresso.textContent = t.msg_carregando;
    
    const arrayBuffer = await arquivo.arrayBuffer();
    
    if (typeof window.pdfjsLib === 'undefined') {
      mostrarErro(t.msg_erro_formato);
      areaProgresso.hidden = true;
      arquivoAtual = null;
      return;
    }

    if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = '';
    }
    
    const carregamentoPdf = window.pdfjsLib.getDocument({ data: arrayBuffer });
    arquivoAtual = await carregamentoPdf.promise;

    seletorPagina.textContent = '';
    const optionTodas = document.createElement('option');
    optionTodas.value = 'todas';
    optionTodas.textContent = t.opcao_todas_paginas;
    seletorPagina.appendChild(optionTodas);

    for (let i = 1; i <= arquivoAtual.numPages; i++) {
      const opt = document.createElement('option');
      opt.value = i.toString();
      opt.textContent = i.toString();
      seletorPagina.appendChild(opt);
    }

    areaProgresso.hidden = true;
  } catch (err) {
    areaProgresso.hidden = true;
    if (err && (err.name === 'PasswordException' || (err.message && err.message.toLowerCase().includes('password')))) {
      mostrarErro(t.msg_erro_senha);
    } else {
      mostrarErro(t.msg_erro_formato);
    }
    inputArquivo.value = '';
    placeholderArquivo.textContent = t.placeholder_arquivo;
    arquivoAtual = null;
  }
});

botaoConverter.addEventListener('click', async () => {
  limparErro();

  if (!inputArquivo.files || inputArquivo.files.length === 0) {
    mostrarErro(t.msg_erro_formato);
    return;
  }

  if (!arquivoAtual) {
    mostrarErro(t.msg_erro_formato);
    return;
  }

  imagensGeradas = [];
  listaResultados.textContent = '';
  containerResultados.hidden = true;
  msgSucesso.hidden = true;
  areaProgresso.hidden = false;
  barraPreenchimento.style.width = '0%';

  try {
    const paginasAlvo = [];
    const valorSelecao = seletorPagina.value;

    if (valorSelecao === 'todas') {
      for (let i = 1; i <= arquivoAtual.numPages; i++) {
        paginasAlvo.push(i);
      }
    } else {
      paginasAlvo.push(parseInt(valorSelecao, 10));
    }

    const escala = parseFloat(seletorEscala.value) || 2;
    const totalPaginas = paginasAlvo.length;

    for (let index = 0; index < totalPaginas; index++) {
      const numPagina = paginasAlvo[index];
      textoProgresso.textContent = `${t.msg_carregando} (${index + 1}/${totalPaginas})`;
      barraPreenchimento.style.width = `${((index + 1) / totalPaginas) * 100}%`;

      const pagina = await arquivoAtual.getPage(numPagina);
      const viewport = pagina.getViewport({ scale: escala });
      
      const canvas = document.createElement('canvas');
      const contexto = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await pagina.render({ canvasContext: contexto, viewport: viewport }).promise;

      const dadosUrl = canvas.toDataURL('image/png');
      const nomeArquivo = `pagina-${numPagina}.png`;
      imagensGeradas.push({ nome: nomeArquivo, url: dadosUrl });

      const itemCard = document.createElement('div');
      itemCard.className = 'p2p-item-resultado';

      const imgMiniatura = document.createElement('img');
      imgMiniatura.src = dadosUrl;
      imgMiniatura.alt = nomeArquivo;
      itemCard.appendChild(imgMiniatura);

      const infoTexto = document.createElement('span');
      infoTexto.textContent = nomeArquivo;
      itemCard.appendChild(infoTexto);

      const botaoDownload = document.createElement('button');
      botaoDownload.type = 'button';
      botaoDownload.className = 'p2p-botao-individual';
      botaoDownload.textContent = t.botao_baixar_individual;
      botaoDownload.addEventListener('click', () => {
        const linkFicticio = document.createElement('a');
        linkFicticio.href = dadosUrl;
        linkFicticio.download = nomeArquivo;
        linkFicticio.click();
      });
      itemCard.appendChild(botaoDownload);

      listaResultados.appendChild(itemCard);
    }

    areaProgresso.hidden = true;
    containerResultados.hidden = false;
    msgSucesso.hidden = false;
    botaoBaixarTodos.hidden = imagensGeradas.length <= 1;
  } catch (err) {
    areaProgresso.hidden = true;
    mostrarErro(t.msg_erro_formato);
  }
});

botaoBaixarTodos.addEventListener('click', () => {
  imagensGeradas.forEach((imgObj, i) => {
    setTimeout(() => {
      const linkFicticio = document.createElement('a');
      linkFicticio.href = imgObj.url;
      linkFicticio.download = imgObj.nome;
      linkFicticio.click();
    }, i * 300);
  });
});
