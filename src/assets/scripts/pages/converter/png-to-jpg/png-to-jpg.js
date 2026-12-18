const raiz = document.getElementById('p2j-app');
const t = JSON.parse(raiz.dataset.i18n);

const areaUpload = document.getElementById('p2j-area-upload');
const inputArquivo = document.getElementById('p2j-input-arquivo');
const corFundo = document.getElementById('p2j-cor-fundo');
const sliderQualidade = document.getElementById('p2j-slider-qualidade');
const valorQualidade = document.getElementById('p2j-valor-qualidade');
const painelPrevia = document.getElementById('p2j-painel-previa');
const imgPrevia = document.getElementById('p2j-img-previa');
const infoArquivo = document.getElementById('p2j-info-arquivo');
const msgErro = document.getElementById('p2j-msg-erro');
const msgStatus = document.getElementById('p2j-msg-status');

// Estado da imagem em memória
let imagemCarregada = null;
let nomeArquivoOriginal = '';
let tamanhoBytesOriginal = 0;
let urlPreviewAtual = null;

// Exibe mensagem de erro e oculta o estado de processamento
function exibirErro(mensagem) {
  msgErro.textContent = mensagem;
  msgErro.hidden = false;
  msgStatus.hidden = true;
}

// Limpa mensagens de erro da tela
function limparErro() {
  msgErro.hidden = true;
  msgErro.textContent = '';
}

// Converte bytes para formato legível (B, KB, MB)
function formatarTamanho(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

// Substitui a extensão original .png por .jpg
function obterNomeJpg(nomeOriginal) {
  return nomeOriginal.replace(/\.png$/i, '') + '.jpg';
}

// Dispara o download do arquivo JPG gerado
function baixarJpg() {
  if (!urlPreviewAtual || !nomeArquivoOriginal) return;

  const link = document.createElement('a');
  link.href = urlPreviewAtual;
  link.download = obterNomeJpg(nomeArquivoOriginal);
  link.click();
}

// Processa a conversão usando Canvas para aplicar cor de fundo sólida e compressão JPG
function converterParaJpg() {
  if (!imagemCarregada) return;

  msgStatus.hidden = false;
  limparErro();

  try {
    const canvas = document.createElement('canvas');
    canvas.width = imagemCarregada.naturalWidth;
    canvas.height = imagemCarregada.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      exibirErro(t.erro_leitura);
      return;
    }

    // Preenche com a cor sólida selecionada para cobrir transparências do PNG
    ctx.fillStyle = corFundo.value;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Renderiza a imagem PNG sobre a cor de fundo
    ctx.drawImage(imagemCarregada, 0, 0);

    const qualidade = parseInt(sliderQualidade.value, 10) / 100;

    canvas.toBlob(
      (blob) => {
        msgStatus.hidden = true;

        if (!blob) {
          exibirErro(t.erro_leitura);
          return;
        }

        // Revoga a URL anterior para liberar memória do navegador
        if (urlPreviewAtual) {
          URL.revokeObjectURL(urlPreviewAtual);
        }

        urlPreviewAtual = URL.createObjectURL(blob);
        imgPrevia.src = urlPreviewAtual;

        // Exibe o painel de pré-visualização quando a imagem é processada com sucesso
        painelPrevia.hidden = false;

        const nomeJpg = obterNomeJpg(nomeArquivoOriginal);
        const dimensoes = `${imagemCarregada.naturalWidth} × ${imagemCarregada.naturalHeight} px`;

        infoArquivo.textContent = `${t.info_nome} ${nomeJpg} | ${t.info_dimensoes} ${dimensoes} | ${t.info_tamanho_original} ${formatarTamanho(tamanhoBytesOriginal)} | ${t.info_tamanho_novo} ${formatarTamanho(blob.size)}`;
      },
      'image/jpeg',
      qualidade
    );
  } catch (e) {
    // Alerta caso a resolução da imagem exceda os limites de memória do Canvas
    exibirErro(t.erro_leitura);
  }
}

// Valida formato e carrega nova imagem localmente substituindo o estado anterior
function carregarArquivo(arquivo) {
  if (!arquivo) return;

  limparErro();

  const ehPngMime = arquivo.type === 'image/png';
  const ehPngExtensao = arquivo.name.toLowerCase().endsWith('.png');

  if (!ehPngMime && !ehPngExtensao) {
    exibirErro(t.erro_formato_invalido);
    return;
  }

  // Revoga URL antiga ao carregar novo arquivo
  if (urlPreviewAtual) {
    URL.revokeObjectURL(urlPreviewAtual);
    urlPreviewAtual = null;
  }

  nomeArquivoOriginal = arquivo.name;
  tamanhoBytesOriginal = arquivo.size;

  msgStatus.hidden = false;

  const urlTemporaria = URL.createObjectURL(arquivo);
  const img = new Image();

  img.onload = () => {
    URL.revokeObjectURL(urlTemporaria);
    imagemCarregada = img;

    // Habilita controles após o carregamento bem-sucedido
    corFundo.disabled = false;
    sliderQualidade.disabled = false;

    converterParaJpg();
  };

  img.onerror = () => {
    URL.revokeObjectURL(urlTemporaria);
    exibirErro(t.erro_leitura);
  };

  img.src = urlTemporaria;
}

// Seleção de arquivo via clique e teclado na área de upload
areaUpload.addEventListener('click', () => {
  inputArquivo.click();
});

areaUpload.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    inputArquivo.click();
  }
});

inputArquivo.addEventListener('change', () => {
  if (inputArquivo.files && inputArquivo.files[0]) {
    carregarArquivo(inputArquivo.files[0]);
  }
});

// Suporte a arrastar e soltar (drag-and-drop)
areaUpload.addEventListener('dragover', (e) => {
  e.preventDefault();
  areaUpload.classList.add('p2j-arrastando');
});

areaUpload.addEventListener('dragleave', () => {
  areaUpload.classList.remove('p2j-arrastando');
});

areaUpload.addEventListener('drop', (e) => {
  e.preventDefault();
  areaUpload.classList.remove('p2j-arrastando');

  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
    carregarArquivo(e.dataTransfer.files[0]);
  }
});

// Reação ao controle de qualidade
sliderQualidade.addEventListener('input', () => {
  valorQualidade.textContent = `${sliderQualidade.value}%`;
  converterParaJpg();
});

// Atualiza a cor de fundo apenas ao concluir a seleção para evitar travamento ao arrastar
corFundo.addEventListener('change', () => {
  converterParaJpg();
});

// Disparo de download ao clicar ou pressionar Enter/Espaço sobre a imagem de preview
imgPrevia.addEventListener('click', () => {
  baixarJpg();
});

imgPrevia.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    baixarJpg();
  }
});
