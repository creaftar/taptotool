const raiz = document.getElementById('wd-app');
const t = JSON.parse(raiz.dataset.i18n);

// Dicionários de palavras e layouts de teclado para os 11 idiomas suportados
const dadosIdiomas = {
  en: {
    palavras: ["APPLE", "BEACH", "CHAIR", "DANCE", "EAGLE", "FAITH", "GRACE", "HOUSE", "IMAGE", "JUICE", "KNIFE", "LEMON", "MUSIC", "NIGHT", "OCEAN", "PARTY", "QUEEN", "RADIO", "SMILE", "TRAIN", "UNITY", "VOICE", "WATER", "YOUTH", "ZEBRA", "PLANT", "BRICK", "CLOUD", "DRIVE", "FLAME"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  pt: {
    palavras: ["ABRIL", "ACIMA", "AGORA", "AGUAS", "AINDA", "ALUNO", "AMIGO", "ANDAR", "ANEXO", "ANTES", "APOIO", "AREIA", "AROMA", "ASTRO", "AUDIO", "AUTOR", "AVISO", "BAIXO", "BANCO", "BARCO", "BASTA", "BEIJO", "BICHO", "BOLSA", "BOMBA", "BORDA", "BRAVO", "BREVE", "BRISA", "CAIXA", "CALMA", "CALOR", "CAMPO", "CANAL", "CANTO", "CAPAZ", "CARGA", "CARRO", "CARTA", "CASAL", "CASCO", "CENA", "CERTO", "CHAVE", "CHEFE", "CHEIO", "CHORO", "CICLO", "CINCO", "CINZA", "CLARO", "CLIMA", "COISA", "COMUM", "CORPO", "CORTE", "COSTA", "CURSO", "CURTO", "CUSTO", "DANCA", "DEDO", "DENTE", "DENSO", "DIETA", "DISCO", "DIZER", "DOCE", "DUELO", "DUPLO", "EIXO", "ELITE", "EMAIL", "ENFIM", "ENTAO", "ERRO", "ESCOLA", "ETAPA", "EXAME", "EXATO", "FALAR", "FALHA", "FAROL", "FATAL", "FATIA", "FAUNA", "FAVOR", "FECHA", "FELIZ", "FERIA", "FESTA", "FIBRA", "FICHA", "FILHO", "FILME", "FINAL", "FIRME", "FLUXO", "FOCO", "FOLHA", "FONTE", "FORCA", "FORMA", "FORTE", "FORUM", "FOSCO", "FRACO", "FRUTA", "FUGA", "FUNDO", "FURIA", "GANHO", "GARFO", "GARRA", "GASTO", "GELO", "GERAR", "GIRAR", "GLOBO", "GOLPE", "GORDO", "GRAMA", "GRATO", "GRAVE", "GRUPO", "GUIA", "HARPA", "HASTE", "HEROI", "HOMEM", "HONRA", "HORA", "HOTEL", "HUMOR", "IDADE", "IDEAL", "IDEIA", "IGUAL", "IMPAR", "INDIO", "IRADO", "JANTAR", "JOGAR", "JOGOS", "JOVEM", "JUIZ", "JULHO", "JUNHO", "JUNTO", "JUSTO", "LAGOA", "LANCE", "LARGO", "LARVA", "LASCA", "LAUDO", "LAVAR", "LEGAL", "LEITE", "LENTO", "LEQUE", "LETRA", "LEVAR", "LIBRA", "LIDAR", "LIMPO", "LINHA", "LISTA", "LIVRE", "LIVRO", "LOCAL", "LOCAR", "LONGE", "LOUCO", "LUCRO", "LUME", "LUNAR", "MACRO", "MAGIA", "MAGNO", "MAGRO", "MAIOR", "MALTA", "MANGA", "MAPA", "MARCA", "MASSA", "MATAR", "MATIZ", "MEDO", "MEIGO", "MEIOS", "MELAO", "MENOR", "MENOS", "MENTE", "MESAS", "MESMO", "METAL", "METRO", "MICRO", "MIDIA", "MILHO", "MINHA", "MIOLO", "MODAL", "MODAS", "MODEM", "MODO", "MOEDA", "MOLHO", "MONTE", "MORAL", "MORAR", "MORRO", "MOTEL", "MOTOR", "MOVEL", "MUDAR", "MUNDO", "MURAL", "MUSICA", "NADAR", "NARIZ", "NATAL", "NAVIO", "NEGRA", "NEGRO", "NESTA", "NESTE", "NETOS", "NICHO", "NINHO", "NIVEL", "NOBRE", "NOITE", "NORMA", "NORTE", "NOSSA", "NOSSO", "NOTAR", "NOTAS", "NOVEL", "NOZES", "NUNCA", "NUVEM", "OASIS", "OBRA", "OCASO", "ODOR", "OLHAR", "OLHO", "OMBRO", "ONDE", "ONTEM", "OPCAO", "OPERA", "OPTAR", "ORDEM", "OURO", "OUSAR", "OUTRO", "OVAL", "PADRE", "PAGAR", "PALCO", "PALHA", "PALMA", "PAPEL", "PARTE", "PASSO", "PASTA", "PATIO", "PAUTA", "PAVIO", "PECA", "PEDAL", "PEDRA", "PEDIR", "PEIXE", "PELAS", "PELOS", "PENAS", "PENSA", "PERDA", "PERTO", "PESAR", "PESCA", "PESO", "PIANO", "PILAR", "PILHA", "PINHO", "PISTA", "PLACA", "PLANO", "PLEBE", "POBRE", "POEMA", "POETA", "PONTO", "PORCO", "PORTO", "POSTE", "PRAIA", "PRATA", "PRATO", "PRAXE", "PRECO", "PRESO", "PRETO", "PROVA", "PULGA", "PULSO", "PURA", "QUASE", "QUEDA", "QUERO", "QUIBE", "QUINTO", "RADIO", "RAIVA", "RAIZ", "RAMPA", "RAPAZ", "RASGO", "RATO", "RAZAO", "REDOR", "REGRA", "REINO", "RENDA", "RESTA", "RETRO", "RITMO", "RITOS", "RIVAL", "ROCHA", "RODA", "ROSTO", "ROUPA", "ROXO", "RURAL", "SABER", "SABOR", "SABRE", "SACOS", "SAIR", "SALDO", "SALSA", "SALTO", "SALVA", "SAMBA", "SANTO", "SAPO", "SARAU", "SAUDE", "SECAO", "SECAR", "SECOS", "SEDE", "SEIVA", "SELA", "SELO", "SENSO", "SENTA", "SERAO", "SERIE", "SERVO", "SESTA", "SETE", "SEXTO", "SINAL", "SIRVA", "SOBRA", "SODIO", "SOLAR", "SOLDA", "SOLO", "SOLTO", "SOMAR", "SONDA", "SONHO", "SOPRO", "SORTE", "SUAVE", "SUMIR", "SUPER", "SUPOR", "SURDO", "SURGE", "SURTO", "TABUA", "TACAR", "TALCO", "TALHA", "TAMPA", "TARDE", "TECLA", "TEIAS", "TEMA", "TEMPO", "TENSO", "TENTA", "TERCO", "TERMO", "TERRA", "TESTE", "TETOS", "TEXTO", "TIARA", "TIGRE", "TIL", "TINTO", "TIPOS", "TIROU", "TITIO", "TOADA", "TOMAR", "TOMATE", "TOMBA", "TONEL", "TONTO", "TOPOS", "TORRE", "TOSCO", "TOTAL", "TOTEM", "TRAGO", "TRAJE", "TRAMA", "TRAPO", "TRATO", "TRAVA", "TREME", "TREZE", "TRIGO", "TRINA", "TROCA", "TRONO", "TROPA", "TURMA", "TURVO", "UNIAO", "UNICO", "UNIDO", "URGIR", "USINA", "VACAS", "VAGAR", "VALES", "VALOR", "VALSA", "VAPOR", "VARIA", "VASOS", "VASTO", "VEDAR", "VELHO", "VELOS", "VELOZ", "VENDA", "VENHO", "VENTO", "VERAO", "VERBO", "VERDE", "VERSO", "VERTE", "VESGA", "VETOR", "VIDA", "VIDRO", "VIELA", "VINHO", "VIOLA", "VIRAL", "VIRAR", "VISAO", "VISTA", "VITAL", "VIVE", "VIVO", "VOCAL", "VODKA", "VOGAL", "VOLTA", "VOTAR", "VOZES", "VULGO", "ZELAR", "ZEROS", "ZINCO", "ZONA"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ç"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  es: {
    palavras: ["PLATO", "PERRO", "GATO", "LIBRO", "AGUUA", "FUEGO", "CASAS", "PLAYA", "NOCHE", "LUNES", "CANTO", "FRUTA", "VERDE", "BLANCO", "NEGRO", "BRAZO", "CURSO", "DARDO", "ERROR", "FESTA", "GRITO", "HIELO", "JARRA", "LAPIZ", "MANGO", "NORTE", "RADIO", "SALUD", "TAPIA", "VALOR"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  fr: {
    palavras: ["TABLE", "BLANC", "CHIEN", "CHAT", "LIVRE", "ROUGE", "POMME", "VERTE", "PLAGE", "FLEUR", "ARBRE", "FRERE", "SOEUR", "COEUR", "CORPS", "ROUTE", "TERRE", "DANSE", "MONDE", "PIANO", "RADIO", "SALUT", "TRAIN", "USAGE", "VERRE", "AIGLE", "BANCS", "CAMPS", "DRAPE", "EFFET"],
    linhasTeclado: [
      ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"],
      ["ENTER", "W", "X", "C", "V", "B", "N", "BACKSPACE"]
    ]
  },
  it: {
    palavras: ["PESCE", "MARE", "MONDO", "PIANO", "RADIO", "FORTE", "VERDE", "ROSSO", "BIANCO", "NEGRO", "FESTA", "TORRE", "TRENO", "NOTTE", "CUORE", "CARNE", "LAVO", "CAMPO", "LUNGO", "CORPO", "PARTE", "SENSO", "TESTA", "VOCE", "ZONA", "AIUTO", "BANCO", "CANTO", "DONNA", "ERBA"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  de: {
    palavras: ["APFEL", "BAUM", "BLAU", "BUCH", "FISCH", "HAUS", "KATZE", "LAMPE", "MILCH", "NACHT", "SCHLAF", "STEIN", " TISCH", "VOGEL", "WASSER", "WIND", "ZEIT", "AUTO", "BLUME", "ERDE", "FEUER", "GLUEK", "GRUEN", "KUNST", "LICHT", "MUSIK", "PFERD", "RAUM", "SONNE", "TRAUM"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Z", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Y", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  id: {
    palavras: ["AYAM", "BOLA", "BUAH", "CUKA", "DADA", "DESA", "GULA", "HIJAU", "KACA", "KOTA", "MATA", "MEJA", "ORANG", "PADI", "RODA", "SAPI", "SATE", "SOPIR", "SUSU", "TANAH", "TIGA", "TOKO", "UBI", "USUS", "WARNA", "ANGIN", "BADAI", "BULAN", "CAHAYA", "DANAU"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  hi: {
    palavras: ["KAMAL", "KALAM", "PATAL", "DHARTI", "KSHITI", "JYOTI", "ANANT", "BHUMI", "SURYA", "CHAND", "SAGAR", "PARVAT", "JANGAL", "KAMNA", "VANI", "ASHRA", "PRANA", "KARMA", "DHARMA", "MOKSHA", "TEJAS", "AMRIT", "MAMTA", "SHAKTI", "BUDDHI", "SNEHA", "PREMA", "SEVAK", "BHAJAN", "KIRAN"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  ru: {
    palavras: ["КНИГА", "ГОРОД", "ЗЕМЛЯ", "ОКЕАН", "ПТИЦА", "РАДОСТЬ", "СОЛНЦЕ", "ТРАВА", "ШКОЛА", "ЯБЛОКО", "ВОДА", "ДЕРЕВО", "ЖИЗНЬ", "ЗВЕЗДА", "МОРЕ", "НОЧЬ", "ПЕСНЯ", "РЕКА", "СЕРДЦЕ", "ЦВЕТ", "ВЕТЕР", "ГОЛОВ", "ДОРОГА", "КРОВЬ", "ЛУНА", "МЕЧТА", "НЕБО", "ПОЛЕ", "СНЕГ", "УТРО"],
    linhasTeclado: [
      ["Й", "Ц", "У", "К", "Е", "Н", "Г", "Ш", "Щ", "З", "Х"],
      ["Ф", "Ы", "В", "А", "П", "Р", "О", "Л", "Д", "Ж", "Э"],
      ["ENTER", "Я", "Ч", "С", "М", "И", "Т", "Ь", "Б", "Ю", "BACKSPACE"]
    ]
  },
  zh: {
    palavras: ["TIANQ", "DIQIU", "SHUIF", "HUOYAN", "MUCAI", "JINSH", "FENGZ", "LEIYU", "XINGK", "YUEGU", "TAIYU", "HAIAN", "SHANM", "CAOYU", "HUAXI", "NIAOY", "YUYIN", "SHENG", "WENH", "GUOJ", "CHENG", "XUEX", "GONGZ", "RENL", "SHIJ", "KEXU", "YISU", "JIAZH", "XINW", "SHENG"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  },
  ko: {
    palavras: ["SADAO", "NAMUL", "MULDI", "BULSS", "HORSE", "OCEAN", "SKYBL", "GREEN", "PAPER", "TABLE", "CHAIR", "HOUSE", "STONE", "FRUIT", "PLANT", "LIGHT", "SOUND", "MUSIC", "WORLD", "PEACE", " SMILE", "HEART", "DREAM", "STARS", "CLOCK", "BREAD", "WATER", "WINDY", "CLOUD", "SLEEP"],
    linhasTeclado: [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ]
  }
};

// Determinar idioma ativo a partir da URL (/pt/games/wordle/ ou /games/wordle/)
function detectarIdioma() {
  const path = window.location.pathname;
  const match = path.match(/^\/([a-z]{2})\/games\/wordle\//);
  if (match && dadosIdiomas[match[1]]) {
    return match[1];
  }
  return 'en';
}

const idiomaAtivo = detectarIdioma();
const configIdioma = dadosIdiomas[idiomaAtivo] || dadosIdiomas['en'];
const palavrasBase = configIdioma.palavras;

function palavraEhValida(palavra) {
  if (palavra.length !== 5) return false;
  if (palavrasBase.includes(palavra)) return true;
  if (!/^[A-ZÑÇЙ-Я]{5}$/.test(palavra)) return false;
  return true;
}

function obterChaveDataAtual() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${idiomaAtivo}-${ano}-${mes}-${dia}`;
}

function obterPalavraDoDia() {
  const dataStr = obterChaveDataAtual();
  let hash = 0;
  for (let i = 0; i < dataStr.length; i++) {
    hash = (hash << 5) - hash + dataStr.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % palavrasBase.length;
  return palavrasBase[index];
}

let palavraOculta = obterPalavraDoDia();
let linhaAtual = 0;
let colunaAtual = 0;
let tentativas = Array(6).fill("").map(() => Array(5).fill(""));
let jogoTerminado = false;
let animando = false; // Flag para bloquear novas interações durante a animação/avaliação
let statusTeclas = {};

const gridEl = document.getElementById('wd-grid');
const tecladoEl = document.getElementById('wd-teclado');
const mensagemEl = document.getElementById('wd-mensagem-status');
const botaoAjuda = document.getElementById('wd-botao-ajuda');
const modalAjuda = document.getElementById('wd-modal-ajuda');
const botaoFecharAjuda = document.getElementById('wd-botao-fechar-ajuda');
const botaoEstatisticas = document.getElementById('wd-botao-estatisticas');
const modalEstatisticas = document.getElementById('wd-modal-estatisticas');
const botaoFecharModal = document.getElementById('wd-botao-fechar-modal');
const botaoCompartilhar = document.getElementById('wd-botao-compartilhar');
const statJogos = document.getElementById('wd-stat-jogos');
const statVitorias = document.getElementById('wd-stat-vitorias');
const statSequencia = document.getElementById('wd-stat-sequencia');
const statMaxima = document.getElementById('wd-stat-maxima');
const countdownTimer = document.getElementById('wd-countdown-timer');
const graficoDistribuicao = document.getElementById('wd-grafico-distribuicao');

// Renderizar teclado virtual dinamicamente baseado no idioma
function inicializarTecladoVisual() {
  tecladoEl.textContent = "";
  configIdioma.linhasTeclado.forEach(linha => {
    const linhaDiv = document.createElement('div');
    linhaDiv.className = 'wd-teclado-linha';
    linha.forEach(teclaStr => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'wd-tecla';
      botao.setAttribute('data-key', teclaStr);
      if (teclaStr === 'ENTER') {
        botao.classList.add('wd-tecla-larga');
        botao.textContent = t.tecla_enter;
      } else if (teclaStr === 'BACKSPACE') {
        botao.classList.add('wd-tecla-larga');
        botao.textContent = t.tecla_apagar;
      } else {
        botao.textContent = teclaStr;
      }

      botao.addEventListener('click', () => {
        if (animando) return; // Bloqueia cliques durante animação
        if (teclaStr === 'ENTER') {
          tratarEnter();
        } else if (teclaStr === 'BACKSPACE') {
          tratarApagar();
        } else {
          tratarEntradaLetra(teclaStr);
        }
      });

      linhaDiv.appendChild(botao);
    });
    tecladoEl.appendChild(linhaDiv);
  });
}

// Sistema de persistência com IndexedDB puro
let db = null;
const dbRequest = indexedDB.open('TapToToolWordleDB', 3);

dbRequest.onupgradeneeded = (e) => {
  const database = e.target.result;
  if (!database.objectStoreNames.contains('progresso')) {
    database.createObjectStore('progresso', { keyPath: 'data' });
  }
  if (!database.objectStoreNames.contains('estatisticas')) {
    database.createObjectStore('estatisticas', { keyPath: 'id' });
  }
};

dbRequest.onsuccess = (e) => {
  db = e.target.result;
  carregarProgressoDiario();
};

function salvarProgressoNoDB() {
  if (!db) return;
  const tx = db.transaction('progresso', 'readwrite');
  const store = tx.objectStore('progresso');
  store.put({
    data: obterChaveDataAtual(),
    tentativas: tentativas,
    linhaAtual: linhaAtual,
    jogoTerminado: jogoTerminado,
    statusTeclas: statusTeclas
  });
}

function atualizarEstatisticasDB(vitoria, tentativasUsadas = 0) {
  if (!db) return;
  const statId = `geral-${idiomaAtivo}`;
  const tx = db.transaction('estatisticas', 'readwrite');
  const store = tx.objectStore('estatisticas');
  const req = store.get(statId);
  
  req.onsuccess = () => {
    let stats = req.result || { 
      id: statId, 
      jogos: 0, 
      vitorias: 0, 
      sequencia: 0, 
      maxima: 0, 
      distribuicao: [0, 0, 0, 0, 0, 0, 0] 
    };
    if (!Array.isArray(stats.distribuicao) || stats.distribuicao.length !== 7) {
      stats.distribuicao = [0, 0, 0, 0, 0, 0, 0];
    }
    stats.jogos++;
    if (vitoria) {
      stats.vitorias++;
      stats.sequencia++;
      if (stats.sequencia > stats.maxima) {
        stats.maxima = stats.sequencia;
      }
      if (tentativasUsadas >= 1 && tentativasUsadas <= 6) {
        stats.distribuicao[tentativasUsadas - 1]++;
      }
    } else {
      stats.sequencia = 0;
      stats.distribuicao[6]++; // Índice 6 representa as derrotas (caveira)
    }
    store.put(stats);
  };
}

// Redesenho completo do gráfico de distribuição inspirado no term.ooo
function renderizarGraficoDistribuicao(distribuicao) {
  graficoDistribuicao.textContent = "";
  const arrayDist = (Array.isArray(distribuicao) && distribuicao.length === 7) ? distribuicao : [0, 0, 0, 0, 0, 0, 0];
  const maxValor = Math.max(...arrayDist, 1);
  
  for (let i = 0; i < 7; i++) {
    const valor = arrayDist[i];
    const porcentagem = Math.max(Math.round((valor / maxValor) * 100), valor > 0 ? 8 : 4);

    const linhaBarra = document.createElement('div');
    linhaBarra.className = 'wd-grafico-linha';

    const rotuloNum = document.createElement('span');
    rotuloNum.className = 'wd-grafico-rotulo';
    if (i < 6) {
      rotuloNum.textContent = String(i + 1);
    } else {
      const iconeCaveira = document.createElement('i');
      iconeCaveira.className = 'fa-solid fa-skull';
      iconeCaveira.setAttribute('aria-hidden', 'true');
      rotuloNum.appendChild(iconeCaveira);
    }

    const barraExterna = document.createElement('div');
    barraExterna.className = 'wd-grafico-barra-externa';

    const barraInterna = document.createElement('div');
    barraInterna.className = 'wd-grafico-barra-interna';
    barraInterna.style.width = '0%';
    
    setTimeout(() => {
      barraInterna.style.width = `${porcentagem}%`;
    }, 60);

    const valorTexto = document.createElement('span');
    valorTexto.className = 'wd-grafico-valor';
    valorTexto.textContent = String(valor);

    barraInterna.appendChild(valorTexto);
    barraExterna.appendChild(barraInterna);
    linhaBarra.appendChild(rotuloNum);
    linhaBarra.appendChild(barraExterna);
    graficoDistribuicao.appendChild(linhaBarra);
  }
}

function carregarEstatisticasParaModal() {
  if (!db) {
    renderizarGraficoDistribuicao([0, 0, 0, 0, 0, 0, 0]);
    return;
  }
  const statId = `geral-${idiomaAtivo}`;
  const tx = db.transaction('estatisticas', 'readonly');
  const store = tx.objectStore('estatisticas');
  const req = store.get(statId);
  req.onsuccess = () => {
    const stats = req.result || { 
      jogos: 0, 
      vitorias: 0, 
      sequencia: 0, 
      maxima: 0, 
      distribuicao: [0, 0, 0, 0, 0, 0, 0] 
    };
    statJogos.textContent = stats.jogos;
    const taxaVitorias = stats.jogos > 0 ? Math.round((stats.vitorias / stats.jogos) * 100) : 0;
    statVitorias.textContent = taxaVitorias + '%';
    statSequencia.textContent = stats.sequencia;
    statMaxima.textContent = stats.maxima;

    const distribuicaoSegura = (Array.isArray(stats.distribuicao) && stats.distribuicao.length === 7) ? stats.distribuicao : [0, 0, 0, 0, 0, 0, 0];
    renderizarGraficoDistribuicao(distribuicaoSegura);
  };
  req.onerror = () => {
    renderizarGraficoDistribuicao([0, 0, 0, 0, 0, 0, 0]);
  };
}

function carregarProgressoDiario() {
  if (!db) return;
  const tx = db.transaction('progresso', 'readonly');
  const store = tx.objectStore('progresso');
  const req = store.get(obterChaveDataAtual());
  req.onsuccess = () => {
    const dados = req.result;
    if (dados) {
      tentativas = dados.tentativas;
      linhaAtual = dados.linhaAtual;
      jogoTerminado = dados.jogoTerminado;
      statusTeclas = dados.statusTeclas || {};
      reconstruirEstadoVisual();
    }
  };
}

function reconstruirEstadoVisual() {
  inicializarGrid();
  for (let r = 0; r < linhaAtual; r++) {
    const palavraTentada = tentativas[r].join("");
    if (palavraTentada.length === 5) {
      avaliarLinhaVisual(r, palavraTentada, false);
    }
  }
  atualizarGridVisual();
  atualizarTecladoVisual();

  if (jogoTerminado) {
    if (tentativas[linhaAtual - 1] && tentativas[linhaAtual - 1].join("") === palavraOculta) {
      mostrarMensagem(t.msg_vitoria, 0);
    } else {
      mostrarMensagem(t.msg_derrota + palavraOculta, 0);
    }
    modalEstatisticas.hidden = false;
    carregarEstatisticasParaModal();
  }
}

function avaliarLinhaVisual(r, palavraTentada, comAnimacao = true) {
  const letrasOcultas = palavraOculta.split("");
  const letrasTentadas = palavraTentada.split("");
  const resultadoAvaliacao = Array(5).fill("ausente");

  for (let i = 0; i < 5; i++) {
    if (letrasTentadas[i] === letrasOcultas[i]) {
      resultadoAvaliacao[i] = "correto";
      letrasOcultas[i] = null;
      letrasTentadas[i] = null;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (letrasTentadas[i] !== null) {
      const indexOculto = letrasOcultas.indexOf(letrasTentadas[i]);
      if (indexOculto !== -1) {
        resultadoAvaliacao[i] = "presente";
        letrasOcultas[indexOculto] = null;
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    const celula = document.getElementById(`wd-celula-${r}-${i}`);
    if (celula) {
      const estado = resultadoAvaliacao[i];
      if (comAnimacao) {
        setTimeout(() => {
          celula.classList.add('wd-revelando', `wd-${estado}`);
          setTimeout(() => {
            celula.classList.remove('wd-revelando');
          }, 300);
        }, i * 250);
      } else {
        celula.classList.add(`wd-${estado}`);
      }
    }
  }
}

function inicializarGrid() {
  gridEl.textContent = "";
  for (let r = 0; r < 6; r++) {
    const linhaDiv = document.createElement('div');
    linhaDiv.className = 'wd-linha-grid';
    for (let c = 0; c < 5; c++) {
      const celulaDiv = document.createElement('div');
      celulaDiv.className = 'wd-celula';
      celulaDiv.id = `wd-celula-${r}-${c}`;
      
      celulaDiv.addEventListener('click', () => {
        if (jogoTerminado || animando || r !== linhaAtual) return;
        colunaAtual = c;
        atualizarGridVisual();
      });

      linhaDiv.appendChild(celulaDiv);
    }
    gridEl.appendChild(linhaDiv);
  }
}

function atualizarGridVisual() {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 5; c++) {
      const celula = document.getElementById(`wd-celula-${r}-${c}`);
      if (celula) {
        const letra = tentativas[r][c];
        celula.textContent = letra;
        
        celula.classList.remove('wd-ativo');
        if (letra !== "") {
          celula.classList.add('wd-preenchida');
        } else {
          celula.classList.remove('wd-preenchida');
        }

        if (!jogoTerminado && !animando && r === linhaAtual && c === colunaAtual) {
          celula.classList.add('wd-ativo');
        }
      }
    }
  }
}

function mostrarMensagem(texto, duracao = 3000) {
  mensagemEl.textContent = texto;
  mensagemEl.hidden = false;
  if (duracao > 0) {
    setTimeout(() => {
      if (mensagemEl.textContent === texto) {
        mensagemEl.hidden = true;
      }
    }, duracao);
  }
}

function tratarEntradaLetra(letra) {
  if (jogoTerminado || animando) return;
  if (linhaAtual >= 6) return;
  
  tentativas[linhaAtual][colunaAtual] = letra.toUpperCase();
  
  if (colunaAtual < 4) {
    colunaAtual++;
  }
  
  atualizarGridVisual();
  salvarProgressoNoDB();
}

function tratarApagar() {
  if (jogoTerminado || animando) return;
  if (linhaAtual >= 6) return;

  if (tentativas[linhaAtual][colunaAtual] !== "") {
    tentativas[linhaAtual][colunaAtual] = "";
  } else if (colunaAtual > 0) {
    colunaAtual--;
    tentativas[linhaAtual][colunaAtual] = "";
  }

  atualizarGridVisual();
  mensagemEl.hidden = true;
  salvarProgressoNoDB();
}

function tratarEnter() {
  if (jogoTerminado || animando) return;
  
  const palavraTentada = tentativas[linhaAtual].join("");

  if (palavraTentada.length < 5) {
    mostrarMensagem(t.msg_poucas_letras);
    return;
  }

  if (!palavraEhValida(palavraTentada)) {
    mostrarMensagem(t.msg_palavra_invalida);
    return;
  }

  // Ativa a flag de animação para bloquear novas entradas e cliques enquanto avalia
  animando = true;
  atualizarGridVisual(); // Remove destaque da célula ativa durante animação

  avaliarLinhaVisual(linhaAtual, palavraTentada, true);

  setTimeout(() => {
    for (let i = 0; i < 5; i++) {
      const letra = tentativas[linhaAtual][i];
      const celula = document.getElementById(`wd-celula-${linhaAtual}-${i}`);
      let estado = "ausente";
      if (celula.classList.contains('wd-correto')) estado = "correto";
      else if (celula.classList.contains('wd-presente')) estado = "presente";
      
      atualizarEstadoTeclado(letra, estado);
    }

    atualizarTecladoVisual();

    if (palavraTentada === palavraOculta) {
      jogoTerminado = true;
      animando = false;
      atualizarEstatisticasDB(true, linhaAtual + 1);
      salvarProgressoNoDB();
      mostrarMensagem(t.msg_vitoria, 0);
      carregarEstatisticasParaModal();
      modalEstatisticas.hidden = false;
      atualizarGridVisual();
      return;
    }

    linhaAtual++;
    colunaAtual = 0;
    animando = false; // Libera novas entradas após a animação concluir
    salvarProgressoNoDB();

    if (linhaAtual === 6) {
      jogoTerminado = true;
      atualizarEstatisticasDB(false, 0);
      salvarProgressoNoDB();
      mostrarMensagem(t.msg_derrota + palavraOculta, 0);
      carregarEstatisticasParaModal();
      modalEstatisticas.hidden = false;
      atualizarGridVisual();
      return;
    }

    atualizarGridVisual();
  }, 5 * 250 + 300);
}

function atualizarEstadoTeclado(letra, estado) {
  const hierarquia = { 'ausente': 1, 'presente': 2, 'correto': 3 };
  const atual = statusTeclas[letra];
  if (!atual || hierarquia[estado] > hierarquia[atual]) {
    statusTeclas[letra] = estado;
  }
}

function atualizarTecladoVisual() {
  const teclas = raiz.querySelectorAll('.wd-tecla[data-key]');
  teclas.forEach(tecla => {
    const letra = tecla.getAttribute('data-key');
    const estado = statusTeclas[letra];
    tecla.classList.remove('wd-correto', 'wd-presente', 'wd-ausente');
    if (estado) {
      tecla.classList.add(`wd-${estado}`);
    }
  });
}

function gerarTextoCompartilhamento() {
  let emojisGrid = "";
  for (let r = 0; r < linhaAtual; r++) {
    let linhaStr = "";
    for (let c = 0; c < 5; c++) {
      const celula = document.getElementById(`wd-celula-${r}-${c}`);
      if (celula) {
        if (celula.classList.contains('wd-correto')) linhaStr += "🟩";
        else if (celula.classList.contains('wd-presente')) linhaStr += "🟨";
        else linhaStr += "⬛";
      }
    }
    emojisGrid += linhaStr + "\n";
  }

  const acertou = tentativas[linhaAtual - 1] && tentativas[linhaAtual - 1].join("") === palavraOculta;
  const tentativasStr = acertou ? `${linhaAtual}/6` : `X/6`;
  const streakAtual = statSequencia.textContent || "0";
  const idiomaNome = idiomaAtivo.toUpperCase();

  return `Wordle (${idiomaNome}) - Tentativa: ${tentativasStr} | Sequência: ${streakAtual} 🔥\n\n${emojisGrid}\nJogue grátis em Tap to Tool: ${window.location.href}`;
}

async function tratarCompartilhamento() {
  const textoCompartilhar = gerarTextoCompartilhamento();
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: t.titulo_jogo,
        text: textoCompartilhar
      });
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(textoCompartilhar);
    mostrarMensagem(t.msg_copiado_supr, 2500);
  } catch (e) {
    const textareaTemp = document.createElement('textarea');
    textareaTemp.value = textoCompartilhar;
    document.body.appendChild(textareaTemp);
    textareaTemp.select();
    try {
      document.execCommand('copy');
      mostrarMensagem(t.msg_copiado_supr, 2500);
    } catch (err) {
      mostrarMensagem(t.msg_palavra_invalida, 2500);
    }
    document.body.removeChild(textareaTemp);
  }
}

function atualizarCountdown() {
  const agora = new Date();
  const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
  const diff = amanha - agora;
  
  const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const segundos = Math.floor((diff % (1000 * 60)) / 1000);
  
  countdownTimer.textContent = `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

setInterval(atualizarCountdown, 1000);
atualizarCountdown();

document.addEventListener('keydown', (e) => {
  if (animando) return; // Bloqueia teclado físico durante animação
  const key = e.key.toUpperCase();
  if (key === 'ENTER') {
    tratarEnter();
  } else if (key === 'BACKSPACE') {
    tratarApagar();
  } else if (/^[A-ZÑÇЙ-Я]$/.test(key)) {
    tratarEntradaLetra(key);
  }
});

botaoAjuda.addEventListener('click', () => {
  modalAjuda.hidden = false;
});

botaoFecharAjuda.addEventListener('click', () => {
  modalAjuda.hidden = true;
});

botaoEstatisticas.addEventListener('click', () => {
  carregarEstatisticasParaModal();
  modalEstatisticas.hidden = false;
});

botaoFecharModal.addEventListener('click', () => {
  modalEstatisticas.hidden = true;
});

botaoCompartilhar.addEventListener('click', () => {
  tratarCompartilhamento();
});

inicializarTecladoVisual();
inicializarGrid();
carregarEstatisticasParaModal();
