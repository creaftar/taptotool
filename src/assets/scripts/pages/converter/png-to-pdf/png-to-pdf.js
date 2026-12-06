const raiz = document.getElementById('p2p-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputImagem = document.getElementById('p2p-entrada-imagem');
const dropArea = document.getElementById('p2p-drop-area');
const containerPreviewDetalhado = document.getElementById('p2p-container-preview-detalhado');
const previewContainer = document.getElementById('p2p-preview-container');
const contadorPaginas = document.getElementById('p2p-contador-paginas');
const statusMsg = document.getElementById('p2p-saida-status');

let listaImagens = [];

// Garante estado inicial invisível conforme regra solicitada
containerPreviewDetalhado.hidden = true;

function mostrarErro(mensagem) {
  statusMsg.textContent = mensagem;
  statusMsg.hidden = false;
}

function mostrarSucesso(mensagem) {
  statusMsg.textContent = mensagem;
  statusMsg.hidden = false;
}

function atualizarPreview() {
  while (previewContainer.firstChild) {
    previewContainer.removeChild(previewContainer.firstChild);
  }

  if (listaImagens.length === 0) {
    containerPreviewDetalhado.hidden = true;
    return;
  }

  containerPreviewDetalhado.hidden = false;

  listaImagens.forEach((imgObj, index) => {
    const wrap = document.createElement('div');
    wrap.className = 'p2p-preview-item';
    
    const pageHeader = document.createElement('div');
    pageHeader.className = 'p2p-page-number-label';
    pageHeader.textContent = `Página ${index + 1}`;
    wrap.appendChild(pageHeader);

    const imgPreview = document.createElement('img');
    imgPreview.src = imgObj.dataUrl;
    imgPreview.alt = `${t.texto_preview} ${index + 1}`;
    wrap.appendChild(imgPreview);
    
    previewContainer.appendChild(wrap);
  });

  const total = listaImagens.length;
  contadorPaginas.textContent = `Página ${total} de ${total}`;
}

function processarArquivos(arquivos) {
  const arquivosValidos = Array.from(arquivos).filter(arq => arq.type === 'image/png');
  
  if (arquivosValidos.length === 0) {
    mostrarErro(t.mensagem_erro_formato);
    return;
  }

  let concluidos = 0;
  const novasImagens = [];

  arquivosValidos.forEach((arquivo, i) => {
    const leitor = new FileReader();
    leitor.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let largura = img.width;
        let altura = img.height;
        
        const maxDimensoes = 4000;
        if (largura > maxDimensoes || altura > maxDimensoes) {
          if (largura > altura) {
            altura = Math.round((altura * maxDimensoes) / largura);
            largura = maxDimensoes;
          } else {
            largura = Math.round((largura * maxDimensoes) / altura);
            altura = maxDimensoes;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgb(255, 255, 255)';
        ctx.fillRect(0, 0, largura, altura);
        ctx.drawImage(img, 0, 0, largura, altura);
        
        novasImagens[i] = {
          dataUrl: canvas.toDataURL('image/png'),
          largura: largura,
          altura: altura
        };

        concluidos++;
        if (concluidos === arquivosValidos.length) {
          listaImagens = listaImagens.concat(novasImagens);
          atualizarPreview();
          statusMsg.hidden = true;
        }
      };
      img.src = e.target.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

inputImagem.addEventListener('change', (e) => {
  if (e.target.files && e.target.files.length > 0) {
    processarArquivos(e.target.files);
    inputImagem.value = '';
  }
});

dropArea.addEventListener('click', () => {
  inputImagem.click();
});

window.addEventListener('paste', (e) => {
  const itens = e.clipboardData.items;
  const arquivosEncontrados = [];
  for (let i = 0; i < itens.length; i++) {
    if (itens[i].type === 'image/png' || itens[i].type.startsWith('image/')) {
      const arquivo = itens[i].getAsFile();
      if (arquivo) {
        arquivosEncontrados.push(arquivo);
      }
    }
  }
  if (arquivosEncontrados.length > 0) {
    processarArquivos(arquivosEncontrados);
  } else if (e.clipboardData.files.length > 0) {
    processarArquivos(e.clipboardData.files);
  } else {
    mostrarErro(t.mensagem_erro_formato);
  }
});

function gerarPDFMultiplas(imagens) {
  return new Promise((resolve) => {
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margem = 40;
    
    const maxWidth = pageWidth - (margem * 2);
    const maxHeight = pageHeight - (margem * 2);

    let pdfText = `%%PDF-1.7\n`;
    let objetos = [];
    
    objetos.push(`<< /Type /Catalog /Pages 2 0 R >>`);
    
    let pageKidsRef = [];
    let imageObjectIndices = [];
    let contentObjectIndices = [];
    
    let nextObjIndex = 3;
    
    imagens.forEach((imgObj, idx) => {
      const pageIdx = nextObjIndex++;
      const imgIdx = nextObjIndex++;
      const contentIdx = nextObjIndex++;
      
      pageKidsRef.push(`${pageIdx} 0 R`);
      imageObjectIndices.push({ index: imgIdx, img: imgObj });
      contentObjectIndices.push({ index: contentIdx, page: pageIdx, imgRef: imgIdx });
    });

    const pagesObjIndex = 2;
    objetos.push(`<< /Type /Pages /Kids [${pageKidsRef.join(' ')}] /Count ${imagens.length} >>`);

    let imageStreamsData = [];

    imagens.forEach((imgObj, idx) => {
      const imgInfo = imageObjectIndices[idx];
      const contentInfo = contentObjectIndices[idx];
      
      const imgW = imgObj.largura;
      const imgH = imgObj.altura;
      
      const ratio = Math.min(maxWidth / imgW, maxHeight / imgH);
      const w = imgW * ratio;
      const h = imgH * ratio;
      
      const x = (pageWidth - w) / 2;
      const y = (pageHeight - h) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = imgW;
      canvas.height = imgH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgb(255, 255, 255)';
      ctx.fillRect(0, 0, imgW, imgH);
      
      const tempImg = new Image();
      tempImg.src = imgObj.dataUrl;
      ctx.drawImage(tempImg, 0, 0);
      
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const base64Data = jpegDataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      imageStreamsData.push({
        pageIdx: contentInfo.page,
        imgIdx: imgInfo.index,
        contentIdx: contentInfo.index,
        imgW,
        imgH,
        bytes,
        w,
        h,
        x,
        y
      });
    });

    imageStreamsData.forEach(item => {
      objetos[item.pageIdx - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im${item.imgIdx} ${item.imgIdx} 0 R >> >> /Contents ${item.contentIdx} 0 R >>`;
      
      objetos[item.imgIdx - 1] = `<< /Type /XObject /Subtype /Image /Width ${item.imgW} /Height ${item.imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${item.bytes.length} >>\nstream\n`;
      
      const streamContent = `q\n${item.w} 0 0 ${item.h} ${item.x} ${item.y} cm\n/Im${item.imgIdx} Do\nQ`;
      objetos[item.contentIdx - 1] = `<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream`;
    });

    let pdfBodyBytesList = [];
    let currentOffset = 0;
    
    const encoder = new TextEncoder();
    const headerBytes = encoder.encode(pdfText);
    pdfBodyBytesList.push(headerBytes);
    currentOffset += headerBytes.length;

    let xrefOffsets = [0];
    
    objetos.forEach((objContent, index) => {
      const objNumber = index + 1;
      const isImageObj = imageStreamsData.some(i => i.imgIdx === objNumber);
      
      let objHeaderStr = `${objNumber} 0 obj\n`;
      let objHeaderBytes = encoder.encode(objHeaderStr);
      
      xrefOffsets.push(currentOffset);
      pdfBodyBytesList.push(objHeaderBytes);
      currentOffset += objHeaderBytes.length;

      if (isImageObj) {
        const itemData = imageStreamsData.find(i => i.imgIdx === objNumber);
        const dictBytes = encoder.encode(objContent);
        pdfBodyBytesList.push(dictBytes);
        currentOffset += dictBytes.length;
        
        pdfBodyBytesList.push(itemData.bytes);
        currentOffset += itemData.bytes.length;

        const endStreamBytes = encoder.encode(`\nendstream\nendobj\n`);
        pdfBodyBytesList.push(endStreamBytes);
        currentOffset += endStreamBytes.length;
      } else {
        const fullObjStr = objContent + `\nendobj\n`;
        const fullObjBytes = encoder.encode(fullObjStr);
        pdfBodyBytesList.push(fullObjBytes);
        currentOffset += fullObjBytes.length;
      }
    });

    const xrefOffset = currentOffset;
    let xrefStr = `xref\n0 ${objetos.length + 1}\n`;
    xrefStr += `0000000000 65535 f \n`;
    for (let i = 1; i <= objetos.length; i++) {
      const off = String(xrefOffsets[i]).padStart(10, '0');
      xrefStr += `${off} 00000 n \n`;
    }

    const trailerStr = `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    
    const footerBytes = encoder.encode(xrefStr + trailerStr);
    pdfBodyBytesList.push(footerBytes);

    let totalLength = pdfBodyBytesList.reduce((acc, curr) => acc + curr.length, 0);
    let finalBuffer = new Uint8Array(totalLength);
    let offset = 0;
    pdfBodyBytesList.forEach(chunk => {
      finalBuffer.set(chunk, offset);
      offset += chunk.length;
    });

    resolve(new Blob([finalBuffer], { type: 'application/pdf' }));
  });
}

containerPreviewDetalhado.addEventListener('click', async () => {
  if (listaImagens.length === 0) {
    mostrarErro(t.mensagem_vazio);
    return;
  }
  
  try {
    const pdfBlob = await gerarPDFMultiplas(listaImagens);
    const pdfBlobUrl = URL.createObjectURL(pdfBlob);
    
    const link = document.createElement('a');
    link.href = pdfBlobUrl;
    link.download = 'convertido.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    mostrarSucesso(t.mensagem_sucesso);
  } catch (err) {
    mostrarErro(t.mensagem_erro_formato);
  }
});
