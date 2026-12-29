const raiz = document.getElementById('p2p-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputArquivo = document.getElementById('p2p-input-arquivo');
const nomeArquivoSpan = document.getElementById('p2p-nome-arquivo');
const selectQualidade = document.getElementById('p2p-qualidade');
const botaoConverter = document.getElementById('p2p-botao-converter');
const divProgresso = document.getElementById('p2p-progresso');
const divErro = document.getElementById('p2p-erro');
const areaResultados = document.getElementById('p2p-area-resultados');
const botaoBaixarTodos = document.getElementById('p2p-botao-baixar-todos');
const dropZone = document.getElementById('p2p-drop-zone');

let imagensGeradas = [];
let arquivoAtual = null;

['dragenter', 'dragover'].forEach(eventName => {
  dropZone.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('p2p-dragover');
  });
});

['dragleave', 'drop'].forEach(eventName => {
  dropZone.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('p2p-dragover');
  });
});

dropZone.addEventListener('drop', (e) => {
  const dt = e.dataTransfer;
  if (dt && dt.files && dt.files.length > 0) {
    inputArquivo.files = dt.files;
    processarSelecaoArquivo(dt.files[0]);
  }
});

inputArquivo.addEventListener('change', () => {
  if (inputArquivo.files && inputArquivo.files.length > 0) {
    processarSelecaoArquivo(inputArquivo.files[0]);
  }
});

function processarSelecaoArquivo(file) {
  divErro.hidden = true;
  divProgresso.hidden = true;
  areaResultados.textContent = '';
  botaoBaixarTodos.hidden = true;
  imagensGeradas = [];

  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    divErro.textContent = t.erro_arquivo_invalido;
    divErro.hidden = false;
    inputArquivo.value = '';
    nomeArquivoSpan.textContent = '';
    arquivoAtual = null;
    return;
  }

  arquivoAtual = file;
  nomeArquivoSpan.textContent = file.name;
}

class RobustPdfParser {
  constructor(bytes) {
    this.bytes = bytes;
    this.latin1Str = new TextDecoder('latin1').decode(bytes);
    this.objects = new Map();
  }

  parse() {
    if (/\/Encrypt\b/i.test(this.latin1Str)) {
      throw new Error('PDF_PROTECTED');
    }

    const objRegex = /(\d+)\s+(\d+)\s+obj\b/g;
    let match;
    while ((match = objRegex.exec(this.latin1Str)) !== null) {
      const id = parseInt(match[1], 10);
      const objStart = match.index + match[0].length;
      const endObjIndex = this.latin1Str.indexOf('endobj', objStart);
      if (endObjIndex === -1) continue;

      const objContent = this.latin1Str.substring(objStart, endObjIndex);
      const streamStartMatch = /stream\r?\n/.exec(objContent) || /stream\r/.exec(objContent) || /stream\n/.exec(objContent);
      let isStream = false;
      let streamBytes = null;
      let headerText = objContent;

      if (streamStartMatch) {
        isStream = true;
        const streamHeaderEnd = streamStartMatch.index;
        headerText = objContent.substring(0, streamHeaderEnd);
        const dataStartOffset = objStart + streamHeaderEnd + streamStartMatch[0].length;
        const endStreamIndex = this.latin1Str.indexOf('endstream', dataStartOffset);

        if (endStreamIndex !== -1) {
          let dataEndOffset = endStreamIndex;
          if (this.bytes[dataEndOffset - 1] === 10) dataEndOffset--;
          if (this.bytes[dataEndOffset - 1] === 13) dataEndOffset--;
          streamBytes = this.bytes.subarray(dataStartOffset, Math.max(dataStartOffset, dataEndOffset));
        }
      }

      this.objects.set(id, { id, header: headerText, streamBytes, isStream });
    }
  }

  async decompressStream(streamBytes, header) {
    if (!streamBytes || streamBytes.length === 0) return new Uint8Array(0);
    const isFlate = /\/Filter\s*(\/FlateDecode|\/Fl\b|\[\s*\/FlateDecode)/i.test(header);
    if (!isFlate) return streamBytes;

    try {
      const ds = new DecompressionStream('deflate');
      const writer = ds.writable.getWriter();
      writer.write(streamBytes);
      writer.close();
      const res = new Response(ds.readable);
      const buf = await res.arrayBuffer();
      return new Uint8Array(buf);
    } catch (e1) {
      try {
        const rawBytes = (streamBytes[0] === 0x78) ? streamBytes.subarray(2, streamBytes.length - 4) : streamBytes;
        const dsRaw = new DecompressionStream('deflate-raw');
        const writer = dsRaw.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        const res = new Response(dsRaw.readable);
        const buf = await res.arrayBuffer();
        return new Uint8Array(buf);
      } catch (e2) {
        return streamBytes;
      }
    }
  }

  getPages() {
    const pages = [];
    for (const [id, obj] of this.objects.entries()) {
      const h = obj.header;
      if (/\/Type\s*\/Page\b/i.test(h) && !/\/Type\s*\/Pages\b/i.test(h)) {
        let w = 612;
        let hDim = 792;
        const mbMatch = h.match(/\/MediaBox\s*\[\s*([\d\.-]+)\s+([\d\.-]+)\s+([\d\.-]+)\s+([\d\.-]+)\s*\]/i);
        if (mbMatch) {
          const x0 = parseFloat(mbMatch[1]);
          const y0 = parseFloat(mbMatch[2]);
          const x1 = parseFloat(mbMatch[3]);
          const y1 = parseFloat(mbMatch[4]);
          w = Math.abs(x1 - x0) || 612;
          hDim = Math.abs(y1 - y0) || 792;
        }

        let contentsRef = null;
        const contentsMatch = h.match(/\/Contents\s+(\d+)\s+0\s+R/i);
        if (contentsMatch) {
          contentsRef = parseInt(contentsMatch[1], 10);
        }

        pages.push({ id, width: w, height: hDim, contentObj: obj, header: h, contentsRef });
      }
    }

    if (pages.length === 0) {
      for (const [id, obj] of this.objects.entries()) {
        if (obj.isStream) {
          pages.push({ id, width: 612, height: 792, contentObj: obj, header: obj.header, contentsRef: null });
        }
      }
    }
    return pages;
  }
}

async function renderizarPagina(paginaObj, parser, scale) {
  const width = paginaObj.width || 612;
  const height = paginaObj.height || 792;
  const canvasWidth = Math.round(width * scale);
  const canvasHeight = Math.round(height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');

  // Fundo branco opaco impecável
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Renderização robusta de imagens incorporadas (JPEG/PNG) encontradas no documento
  for (const [id, obj] of parser.objects.entries()) {
    if (obj.isStream && /\/Subtype\s*\/Image\b/i.test(obj.header)) {
      try {
        let imgBytes = await parser.decompressStream(obj.streamBytes, obj.header);
        const isJpeg = obj.header.includes('DCTDecode');
        const mime = isJpeg ? 'image/jpeg' : 'image/png';
        const blob = new Blob([imgBytes], { type: mime });
        const img = new Image();
        const url = URL.createObjectURL(blob);
        img.src = url;
        await img.decode();
        URL.revokeObjectURL(url);
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      } catch (e) {}
    }
  }

  // Se houver stream de conteúdo de texto/desenho, decodifica e rasteriza mantendo o fundo intacto
  if (paginaObj.contentsRef && parser.objects.has(paginaObj.contentsRef)) {
    try {
      const contentObj = parser.objects.get(paginaObj.contentsRef);
      const decompressedBytes = await parser.decompressStream(contentObj.streamBytes, contentObj.header);
      const contentStr = new TextDecoder('latin1').decode(decompressedBytes);

      ctx.save();
      ctx.scale(scale, scale);
      
      // Sistema de coordenadas padrão do PDF: origem no canto inferior esquerdo com Y crescendo para cima.
      // Convertemos para que a origem fique no canto superior esquerdo para facilitar a renderização de texto padrão.
      ctx.translate(0, height);
      ctx.scale(1, -1);

      ctx.fillStyle = '#111111';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1;

      let currentFontSize = 11;
      let currentX = 54;
      let currentY = height - 54;
      let ctm = [1, 0, 0, 1, 0, 0]; // Current Transformation Matrix

      function multiplyMatrix(m1, m2) {
        return [
          m1[0]*m2[0] + m1[2]*m2[1], m1[1]*m2[0] + m1[3]*m2[1],
          m1[0]*m2[2] + m1[2]*m2[3], m1[1]*m2[2] + m1[3]*m2[3],
          m1[0]*m2[4] + m1[2]*m2[5] + m1[4], m1[1]*m2[4] + m1[3]*m2[5] + m1[5]
        ];
      }

      // Parser robusto por blocos BT...ET (Text Objects) do PDF
      const btRegex = /BT([\s\S]*?)ET/g;
      let btMatch;
      while ((btMatch = btRegex.exec(contentStr)) !== null) {
        const textBlock = btMatch[1];
        const lines = textBlock.split('\n');
        
        currentX = 54;
        currentY = height - 54;
        ctm = [1, 0, 0, 1, 0, 0];

        for (const line of lines) {
          const trimmed = line.trim();

          const tfMatch = trimmed.match(/\/F\d+\s+([\d\.]+)\s+Tf/);
          if (tfMatch) {
            currentFontSize = parseFloat(tfMatch[1]) || 11;
          }

          const cmMatch = trimmed.match(/([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+cm/);
          if (cmMatch) {
            const m = [parseFloat(cmMatch[1]), parseFloat(cmMatch[2]), parseFloat(cmMatch[3]), parseFloat(cmMatch[4]), parseFloat(cmMatch[5]), parseFloat(cmMatch[6])];
            ctm = multiplyMatrix(ctm, m);
          }

          const tmMatch = trimmed.match(/([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+Tm/);
          if (tmMatch) {
            currentX = parseFloat(tmMatch[5]);
            currentY = parseFloat(tmMatch[6]);
          }

          const tdMatch = trimmed.match(/([-\d\.]+)\s+([-\d\.]+)\s+Td/);
          if (tdMatch) {
            currentX += parseFloat(tdMatch[1]);
            currentY += parseFloat(tdMatch[2]);
          }

          if (trimmed.endsWith('Tj') || trimmed.includes('TJ')) {
            let textMatches = [];
            if (trimmed.endsWith('Tj')) {
              const tjContent = trimmed.match(/\((.*?)\)\s*Tj/);
              if (tjContent) textMatches.push(tjContent[1]);
            } else {
              const tjArrayContent = trimmed.match(/\[(.*?)\]\s*TJ/);
              if (tjArrayContent) {
                const innerParts = tjArrayContent[1].match(/\((.*?)\)/g);
                if (innerParts) {
                  innerParts.forEach(p => textMatches.push(p.replace(/^\(|\)$/g, '')));
                }
              }
            }

            if (textMatches.length > 0) {
              const fullText = textMatches.join(' ');
              if (fullText.trim().length > 0) {
                ctx.save();
                ctx.font = `${Math.max(8, currentFontSize)}px "Segoe UI", Arial, sans-serif`;
                ctx.translate(currentX, currentY);
                ctx.scale(1, -1);
                ctx.fillText(fullText, 0, 0);
                ctx.restore();
              }
            }
          }
        }
      }

      // Caso o PDF não use blocos BT/ET explícitos, tenta leitura linha a linha genérica
      if (!contentStr.includes('BT') || !contentStr.includes('ET')) {
        const lines = contentStr.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          const tfMatch = trimmed.match(/\/F\d+\s+([\d\.]+)\s+Tf/);
          if (tfMatch) {
            currentFontSize = parseFloat(tfMatch[1]) || 11;
          }
          const tmMatch = trimmed.match(/([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+([-\d\.]+)\s+Tm/);
          if (tmMatch) {
            currentX = parseFloat(tmMatch[5]);
            currentY = parseFloat(tmMatch[6]);
          }
          if (trimmed.endsWith('Tj')) {
            const tjContent = trimmed.match(/\((.*?)\)\s*Tj/);
            if (tjContent && tjContent[1].trim().length > 0) {
              ctx.save();
              ctx.font = `${Math.max(8, currentFontSize)}px "Segoe UI", Arial, sans-serif`;
              ctx.translate(currentX, currentY);
              ctx.scale(1, -1);
              ctx.fillText(tjContent[1], 0, 0);
              ctx.restore();
              currentY -= currentFontSize * 1.2;
            }
          }
        }
      }

      ctx.restore();
    } catch (e) {}
  }

  return canvas;
}

function criarZipBlob(listaArquivos) {
  const partes = [];
  const cdPartes = [];
  let offset = 0;

  function calcCRC(bytes) {
    let crc = -1;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ -1) >>> 0;
  }

  listaArquivos.forEach(item => {
    const nomeBytes = new TextEncoder().encode(item.nome);
    const dataBytes = item.bytes;
    const crc = calcCRC(dataBytes);

    const lh = new Uint8Array(30 + nomeBytes.length);
    const vLh = new DataView(lh.buffer);
    vLh.setUint32(0, 0x04034b50, true);
    vLh.setUint16(4, 20, true);
    vLh.setUint16(6, 0, true);
    vLh.setUint16(8, 0, true);
    vLh.setUint16(10, 0, true);
    vLh.setUint16(12, 0, true);
    vLh.setUint32(14, crc, true);
    vLh.setUint32(18, dataBytes.length, true);
    vLh.setUint32(22, dataBytes.length, true);
    vLh.setUint16(26, nomeBytes.length, true);
    vLh.setUint16(28, 0, true);
    lh.set(nomeBytes, 30);

    const cdh = new Uint8Array(46 + nomeBytes.length);
    const vCdh = new DataView(cdh.buffer);
    vCdh.setUint32(0, 0x02014b50, true);
    vCdh.setUint16(4, 20, true);
    vCdh.setUint16(6, 20, true);
    vCdh.setUint16(8, 0, true);
    vCdh.setUint16(10, 0, true);
    vCdh.setUint16(12, 0, true);
    vCdh.setUint16(14, 0, true);
    vCdh.setUint32(16, crc, true);
    vCdh.setUint32(20, dataBytes.length, true);
    vCdh.setUint32(24, dataBytes.length, true);
    vCdh.setUint16(28, nomeBytes.length, true);
    vCdh.setUint16(30, 0, true);
    vCdh.setUint16(32, 0, true);
    vCdh.setUint16(34, 0, true);
    vCdh.setUint16(36, 0, true);
    vCdh.setUint32(38, 0, true);
    vCdh.setUint32(42, offset, true);
    cdh.set(nomeBytes, 46);

    partes.push(lh, dataBytes);
    cdPartes.push(cdh);
    offset += lh.length + dataBytes.length;
  });

  let cdSize = 0;
  cdPartes.forEach(cd => cdSize += cd.length);

  const eocd = new Uint8Array(22);
  const vEocd = new DataView(eocd.buffer);
  vEocd.setUint32(0, 0x06054b50, true);
  vEocd.setUint16(4, 0, true);
  vEocd.setUint16(6, 0, true);
  vEocd.setUint16(8, listaArquivos.length, true);
  vEocd.setUint16(10, listaArquivos.length, true);
  vEocd.setUint32(12, cdSize, true);
  vEocd.setUint32(16, offset, true);
  vEocd.setUint16(20, 0, true);

  return new Blob([...partes, ...cdPartes, eocd], { type: 'application/zip' });
}

botaoConverter.addEventListener('click', async () => {
  divErro.hidden = true;
  divProgresso.hidden = true;
  areaResultados.textContent = '';
  botaoBaixarTodos.hidden = true;
  imagensGeradas = [];

  if (!arquivoAtual) {
    divErro.textContent = t.erro_arquivo_invalido;
    divErro.hidden = false;
    return;
  }

  const scale = parseInt(selectQualidade.value, 10) || 1;

  try {
    const arrayBuffer = await arquivoAtual.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (bytes.length < 5 || bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46) {
      throw new Error('INVALID_PDF');
    }

    const parser = new RobustPdfParser(bytes);
    parser.parse();
    const paginas = parser.getPages();

    if (paginas.length === 0) {
      throw new Error('NO_PAGES');
    }

    const nomeBase = arquivoAtual.name.replace(/\.[^/.]+$/, '');
    const totalPaginas = paginas.length;

    for (let i = 0; i < totalPaginas; i++) {
      divProgresso.textContent = t.mensagem_processando
        .replace('{atual}', i + 1)
        .replace('{total}', totalPaginas);
      divProgresso.hidden = false;

      const canvas = await renderizarPagina(paginas[i], parser, scale);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const nomeFinal = `${nomeBase}-pagina-${i + 1}.jpg`;

      const byteString = atob(dataUrl.split(',')[1]);
      const pngBytes = new Uint8Array(byteString.length);
      for (let j = 0; j < byteString.length; j++) {
        pngBytes[j] = byteString.charCodeAt(j);
      }

      imagensGeradas.push({ nome: nomeFinal, bytes: pngBytes });

      const card = document.createElement('div');
      card.className = 'p2p-card-resultado';

      const labelPagina = document.createElement('span');
      labelPagina.className = 'p2p-label-pagina';
      labelPagina.textContent = `Página ${i + 1}`;

      const btnBaixarUnico = document.createElement('button');
      btnBaixarUnico.type = 'button';
      btnBaixarUnico.className = 'p2p-botao-baixar-unico';
      btnBaixarUnico.textContent = t.botao_baixar_individual;

      btnBaixarUnico.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = nomeFinal;
        link.href = dataUrl;
        link.click();
      });

      card.appendChild(labelPagina);
      card.appendChild(canvas);
      card.appendChild(btnBaixarUnico);
      areaResultados.appendChild(card);

      if (i % 3 === 0) {
        await new Promise(resolve => setTimeout(resolve, 5));
      }
    }

    divProgresso.textContent = t.mensagem_sucesso;
    divProgresso.hidden = false;

    if (imagensGeradas.length > 1) {
      botaoBaixarTodos.hidden = false;
    }

  } catch (err) {
    divProgresso.hidden = true;
    divErro.textContent = err.message === 'PDF_PROTECTED' ? t.erro_leitura : t.erro_leitura;
    divErro.hidden = false;
  }
});

botaoBaixarTodos.addEventListener('click', () => {
  if (imagensGeradas.length === 0) return;
  const zipBlob = criarZipBlob(imagensGeradas);
  const urlZip = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.download = 'imagens-pdf.zip';
  link.href = urlZip;
  link.click();
  setTimeout(() => URL.revokeObjectURL(urlZip), 2000);
});
