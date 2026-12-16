const raiz = document.getElementById('mg-app');
const t = JSON.parse(raiz.dataset.i18n);

const seletorTecnica = document.getElementById('mg-seletor-tecnica');
const seletorDuracao = document.getElementById('mg-seletor-duracao');
const containerInputRodadas = document.getElementById('mg-container-input-rodadas');
const inputRodadasPersonalizadas = document.getElementById('mg-input-rodadas-personalizadas');
const chkVozer = document.getElementById('mg-voz-ativa');
const chkSino = document.getElementById('mg-som-sino');
const avisoVoz = document.getElementById('mg-aviso-voz');
const avisoWimHof = document.getElementById('mg-aviso-wimhof');
const btnIniciar = document.getElementById('mg-btn-iniciar');
const btnParar = document.getElementById('mg-btn-parar');
const circuloVisual = document.getElementById('mg-circulo-visual');
const textoFase = document.getElementById('mg-texto-fase');
const contagemFase = document.getElementById('mg-contagem-fase');
const tempoRestante = document.getElementById('mg-tempo-restante');
const statMinutos = document.getElementById('mg-stat-minutos');
const statSessoes = document.getElementById('mg-stat-sessoes');
const listaDiario = document.getElementById('mg-lista-diario');
const btnLimparDiario = document.getElementById('mg-btn-limpar-diario');

let estado = 'parado';
let tecnicaAtual = 'quadrada';
let totalRodadas = 5;
let rodadaAtual = 1;
let fitaFases = [];
let indiceFaseAtual = 0;
let tempoInicioFaseMs = 0;
let tempoPausadoNaFaseMs = 0;
let duracaoFaseAtualMs = 0;
let timerId = null;
let audioCtx = null;
let sessoesSalvas = [];

const TECNICAS = {
  quadrada: { inspirar: 4, segurar1: 4, expirar: 4, segurar2: 4 },
  '478': { inspirar: 4, segurar1: 7, expirar: 8, segurar2: 0 },
  coerencia: { inspirar: 5, segurar1: 0, expirar: 5, segurar2: 0 },
  calmante: { inspirar: 4, segurar1: 0, expirar: 6, segurar2: 0 },
  triangular: { inspirar: 4, segurar1: 4, expirar: 4, segurar2: 0 },
  wimhof: 'especial'
};

function sortearTextoExpiracao() {
  const buf = new Uint8Array(1);
  crypto.getRandomValues(buf);
  return (buf[0] % 2 === 0) ? t.fase_expire : t.fase_solte;
}

function obterIdiomaAtual() {
  const match = window.location.pathname.match(/^\/([a-z]{2})(?:\/|$)/i);
  if (match) {
    const cod = match[1].toLowerCase();
    if (cod === 'pt') return 'pt-BR';
    if (cod === 'es') return 'es-ES';
    if (cod === 'en') return 'en-US';
    return cod;
  }
  if (document.documentElement && document.documentElement.lang) {
    const langDoc = document.documentElement.lang.trim();
    if (langDoc) return langDoc;
  }
  if (navigator.language) {
    return navigator.language;
  }
  return 'pt-BR';
}

function verificarSuporteVoz() {
  if (!('speechSynthesis' in window)) {
    chkVozer.checked = false;
    chkVozer.disabled = true;
    avisoVoz.hidden = false;
  }
}

function alternarAvisoWimHof() {
  avisoWimHof.hidden = (seletorTecnica.value !== 'wimhof');
}

function gerenciarSeletorRodadas() {
  if (seletorDuracao.value === 'personalizado') {
    containerInputRodadas.hidden = false;
  } else {
    containerInputRodadas.hidden = true;
  }
}

function obterRodadasSelecionadas() {
  if (seletorDuracao.value === 'personalizado') {
    let val = parseInt(inputRodadasPersonalizadas.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 100) val = 100;
    inputRodadasPersonalizadas.value = val.toString();
    return val;
  }
  const valNum = parseInt(seletorDuracao.value, 10);
  return isNaN(valNum) ? 5 : valNum;
}

function carregarDiario() {
  try {
    const dados = localStorage.getItem('mg_diario_sessoes');
    if (dados) {
      sessoesSalvas = JSON.parse(dados);
    }
  } catch (e) {
    sessoesSalvas = [];
  }
  atualizarUIEstatisticas();
}

function salvarDiario() {
  try {
    localStorage.setItem('mg_diario_sessoes', JSON.stringify(sessoesSalvas));
  } catch (e) {
    // Armazenamento temporário em memória se localStorage bloqueado
  }
}

function calcularMinutosSessao(tec, rodadas) {
  let segPorRodada = 0;
  if (tec === 'wimhof') {
    segPorRodada = (30 * 3.5) + 60 + 15;
  } else {
    const p = TECNICAS[tec];
    segPorRodada = p.inspirar + p.segurar1 + p.expirar + p.segurar2;
  }
  return Math.max(1, Math.round((segPorRodada * rodadas) / 60));
}

function atualizarUIEstatisticas() {
  const totalSessoes = sessoesSalvas.length;
  let totalMinutos = 0;
  const mapaPraticas = {};

  sessoesSalvas.forEach(s => {
    const mins = s.duracao || calcularMinutosSessao(s.tecnica, s.rodadas || 5);
    totalMinutos += mins;
    const dataObj = new Date(s.data);
    const chaveData = dataObj.getFullYear() + '-' + String(dataObj.getMonth() + 1).padStart(2, '0') + '-' + String(dataObj.getDate()).padStart(2, '0');
    if (!mapaPraticas[chaveData]) {
      mapaPraticas[chaveData] = { sessoes: 0, minutos: 0 };
    }
    mapaPraticas[chaveData].sessoes += 1;
    mapaPraticas[chaveData].minutos += mins;
  });

  statMinutos.textContent = totalMinutos.toString();
  statSessoes.textContent = totalSessoes.toString();

  while (listaDiario.firstChild) {
    listaDiario.removeChild(listaDiario.firstChild);
  }

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth();
  
  const containerCalendario = document.createElement('div');
  containerCalendario.className = 'mg-calendario-container';

  const cabecalhoMes = document.createElement('div');
  cabecalhoMes.className = 'mg-calendario-cabecalho';
  const nomeMesFormatado = hoje.toLocaleDateString(obterIdiomaAtual(), { month: 'long', year: 'numeric' });
  cabecalhoMes.textContent = nomeMesFormatado.charAt(0).toUpperCase() + nomeMesFormatado.slice(1);
  containerCalendario.appendChild(cabecalhoMes);

  const gridDias = document.createElement('div');
  gridDias.className = 'mg-calendario-grid';

  const primeiroDiaSemana = new Date(anoAtual, mesAtual, 1).getDay();
  const totalDiasMes = new Date(anoAtual, mesAtual + 1, 0).getDate();

  for (let i = 0; i < 7; i++) {
    const diaExemplo = new Date(2023, 0, 1 + i);
    const labelDia = diaExemplo.toLocaleDateString(obterIdiomaAtual(), { weekday: 'narrow' });
    const cellHeader = document.createElement('div');
    cellHeader.className = 'mg-cal-head';
    cellHeader.textContent = labelDia;
    gridDias.appendChild(cellHeader);
  }

  for (let i = 0; i < primeiroDiaSemana; i++) {
    const cellVazia = document.createElement('div');
    cellVazia.className = 'mg-cal-dia mg-cal-vazio';
    gridDias.appendChild(cellVazia);
  }

  for (let d = 1; d <= totalDiasMes; d++) {
    const cellDia = document.createElement('div');
    cellDia.className = 'mg-cal-dia';
    cellDia.textContent = d.toString();

    const chave = anoAtual + '-' + String(mesAtual + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    
    if (d === hoje.getDate()) {
      cellDia.classList.add('mg-cal-hoje');
    }

    if (mapaPraticas[chave]) {
      cellDia.classList.add('mg-cal-praticado');
      const ponto = document.createElement('span');
      ponto.className = 'mg-cal-ponto';
      cellDia.appendChild(ponto);
      cellDia.title = mapaPraticas[chave].minutos + ' min (' + mapaPraticas[chave].sessoes + ' x)';
    }

    gridDias.appendChild(cellDia);
  }

  containerCalendario.appendChild(gridDias);
  listaDiario.appendChild(containerCalendario);

  const containerHistorico = document.createElement('ul');
  containerHistorico.className = 'mg-historico-lista';

  if (sessoesSalvas.length === 0) {
    const liVazio = document.createElement('li');
    liVazio.className = 'mg-diario-vazio';
    liVazio.textContent = t.diario_vazio;
    containerHistorico.appendChild(liVazio);
  } else {
    const ultimasSessoes = sessoesSalvas.slice(-30).reverse();
    ultimasSessoes.forEach(s => {
      const li = document.createElement('li');
      li.className = 'mg-diario-item';
      
      const dataObj = new Date(s.data);
      const dataFormatada = dataObj.toLocaleDateString(obterIdiomaAtual()) + ' ' + dataObj.toLocaleTimeString(obterIdiomaAtual(), { hour: '2-digit', minute: '2-digit' });
      
      let nomeTecnicaTexto = t.opcao_quadrada;
      if (s.tecnica === '478') nomeTecnicaTexto = t.opcao_478;
      if (s.tecnica === 'coerencia') nomeTecnicaTexto = t.opcao_coerencia;
      if (s.tecnica === 'calmante') nomeTecnicaTexto = t.opcao_calmante;
      if (s.tecnica === 'triangular') nomeTecnicaTexto = t.opcao_triangular;
      if (s.tecnica === 'wimhof') nomeTecnicaTexto = t.opcao_wimhof;

      const nRodadas = s.rodadas || 5;
      li.textContent = dataFormatada + ' — ' + nomeTecnicaTexto + ' (' + nRodadas + ' rodadas)';
      containerHistorico.appendChild(li);
    });
  }

  listaDiario.appendChild(containerHistorico);
}

function tocarSino() {
  if (!chkSino.checked) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(432, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 2.0);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 2.0);
  } catch (e) {
    // Ignora erros de inicialização em navegadores com áudio restrito
  }
}

function selecionarVozNativa(vozes, langAtivo) {
  if (!vozes || vozes.length === 0) return null;
  const langNorm = langAtivo.toLowerCase().replace('_', '-');
  const prefixo = langNorm.split('-')[0];

  const vozesDoIdioma = vozes.filter(v => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    return vLang.startsWith(prefixo);
  });

  if (vozesDoIdioma.length === 0) return null;

  let melhorVoz = vozesDoIdioma.find(v => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    const nome = (v.name || '').toLowerCase();
    return vLang === langNorm && (nome.includes('natural') || nome.includes('neural') || nome.includes('google') || nome.includes('online'));
  });

  if (!melhorVoz) {
    melhorVoz = vozesDoIdioma.find(v => (v.lang || '').toLowerCase().replace('_', '-') === langNorm);
  }

  if (!melhorVoz) {
    melhorVoz = vozesDoIdioma[0];
  }

  return melhorVoz;
}

function falarVoz(textoFalar) {
  if (!chkVozer.checked || !('speechSynthesis' in window)) return;
  
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textoFalar);
    const langAtivo = obterIdiomaAtual();
    utterance.lang = langAtivo;

    const vozes = window.speechSynthesis.getVoices();
    const vozAdequada = selecionarVozNativa(vozes, langAtivo);
    if (vozAdequada) {
      utterance.voice = vozAdequada;
    }

    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    // Ignora fala durante pausa ou encerramento
  }
}

if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

function construirFitaFases(tec) {
  fitaFases = [];
  if (tec === 'wimhof') {
    for (let i = 1; i <= 30; i++) {
      fitaFases.push({ tipo: 'inspirar', duracao: 2, texto: t.fase_inspire, contador: i + '/30' });
      fitaFases.push({ tipo: 'expirar', duracao: 1.5, texto: t.fase_expire, contador: i + '/30' });
    }
    fitaFases.push({ tipo: 'retencao_vazio', duracao: 60, texto: t.fase_retencao_vazio });
    fitaFases.push({ tipo: 'retencao_cheio', duracao: 15, texto: t.fase_retencao_cheio });
    return;
  }

  const padrao = TECNICAS[tec];
  if (padrao.inspirar > 0) fitaFases.push({ tipo: 'inspirar', duracao: padrao.inspirar, texto: t.fase_inspire });
  if (padrao.segurar1 > 0) fitaFases.push({ tipo: 'segurar', duracao: padrao.segurar1, texto: t.fase_segure });
  if (padrao.expirar > 0) fitaFases.push({ tipo: 'expirar', duracao: padrao.expirar, texto: t.fase_expire });
  if (padrao.segurar2 > 0) fitaFases.push({ tipo: 'segurar', duracao: padrao.segurar2, texto: t.fase_segure });
}

function centralizarCirculo() {
  circuloVisual.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function iniciarSessao() {
  tecnicaAtual = seletorTecnica.value;
  totalRodadas = obterRodadasSelecionadas();
  rodadaAtual = 1;
  
  seletorTecnica.disabled = true;
  seletorDuracao.disabled = true;
  inputRodadasPersonalizadas.disabled = true;
  chkVozer.disabled = true;
  chkSino.disabled = true;

  btnIniciar.textContent = t.btn_pausar;
  btnParar.hidden = false;

  estado = 'preparando';
  contagemFase.textContent = '3';
  textoFase.textContent = t.fase_prepare;
  tempoRestante.textContent = totalRodadas.toString();
  
  centralizarCirculo();

  circuloVisual.style.transition = 'none';
  circuloVisual.style.transform = 'scale(1)';

  let contagemPrep = 3;
  tocarSino();
  
  timerId = setInterval(() => {
    contagemPrep--;
    if (contagemPrep > 0) {
      contagemFase.textContent = contagemPrep.toString();
    } else {
      clearInterval(timerId);
      comecarCiclosReais();
    }
  }, 1000);
}

function comecarCiclosReais() {
  estado = 'executando';
  construirFitaFases(tecnicaAtual);
  indiceFaseAtual = 0;
  
  executarFaseAtual();
  timerId = setInterval(loopSessao, 50);
}

function executarFaseAtual() {
  const fase = fitaFases[indiceFaseAtual];
  duracaoFaseAtualMs = fase.duracao * 1000;
  tempoInicioFaseMs = Date.now();
  tempoPausadoNaFaseMs = 0;

  let textoExibido = fase.texto;
  if (fase.tipo === 'expirar') {
    textoExibido = sortearTextoExpiracao();
  }

  textoFase.textContent = textoExibido;
  falarVoz(textoExibido);
  tocarSino();

  const rodadasRestantesCount = totalRodadas - rodadaAtual + 1;
  tempoRestante.textContent = rodadasRestantesCount.toString();

  // Aplicação da transição de escala fluida e contínua conforme a fase atual
  circuloVisual.style.transition = `transform ${fase.duracao}s ease-in-out`;
  if (fase.tipo === 'inspirar') {
    circuloVisual.style.transform = 'scale(1.38)';
  } else if (fase.tipo === 'expirar' || fase.tipo === 'retencao_vazio') {
    circuloVisual.style.transform = 'scale(1)';
  } else if (fase.tipo === 'segurar' || fase.tipo === 'retencao_cheio') {
    // Se a fase anterior foi inspirar, trava expandido; se foi expirar, trava contraído
    const anteriorEraInspirar = (indiceFaseAtual > 0 && fitaFases[indiceFaseAtual - 1].tipo === 'inspirar');
    circuloVisual.style.transform = anteriorEraInspirar ? 'scale(1.38)' : 'scale(1)';
  }
}

function loopSessao() {
  if (estado !== 'executando') return;

  const agora = Date.now();
  const fase = fitaFases[indiceFaseAtual];
  const decorridoFaseMs = agora - tempoInicioFaseMs;
  const restanteFaseMs = duracaoFaseAtualMs - decorridoFaseMs;

  if (restanteFaseMs > 0) {
    if (fase.contador) {
      contagemFase.textContent = fase.contador;
    } else {
      contagemFase.textContent = Math.ceil(restanteFaseMs / 1000).toString();
    }
  } else {
    indiceFaseAtual++;
    if (indiceFaseAtual >= fitaFases.length) {
      indiceFaseAtual = 0;
      rodadaAtual++;
      if (rodadaAtual > totalRodadas) {
        finalizarSessaoComSucesso();
        return;
      }
    }
    executarFaseAtual();
  }
}

function pausarSessao() {
  estado = 'pausado';
  clearInterval(timerId);
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  const agora = Date.now();
  tempoPausadoNaFaseMs = agora - tempoInicioFaseMs;

  btnIniciar.textContent = t.btn_retomar;
  
  const estiloComputado = window.getComputedStyle(circuloVisual);
  const transformAtual = estiloComputado.getPropertyValue('transform');
  circuloVisual.style.transition = 'none';
  circuloVisual.style.transform = transformAtual;
}

function retomarSessao() {
  estado = 'executando';
  btnIniciar.textContent = t.btn_pausar;

  centralizarCirculo();

  const agora = Date.now();
  tempoInicioFaseMs = agora - tempoPausadoNaFaseMs;

  const restanteFaseSegundos = Math.max(0.1, (duracaoFaseAtualMs - tempoPausadoNaFaseMs) / 1000);
  
  const fase = fitaFases[indiceFaseAtual];
  circuloVisual.style.transition = `transform ${restanteFaseSegundos}s ease-in-out`;
  if (fase.tipo === 'inspirar') {
    circuloVisual.style.transform = 'scale(1.38)';
  } else if (fase.tipo === 'expirar' || fase.tipo === 'retencao_vazio') {
    circuloVisual.style.transform = 'scale(1)';
  } else {
    const anteriorEraInspirar = (indiceFaseAtual > 0 && fitaFases[indiceFaseAtual - 1].tipo === 'inspirar');
    circuloVisual.style.transform = anteriorEraInspirar ? 'scale(1.38)' : 'scale(1)';
  }

  timerId = setInterval(loopSessao, 50);
}

function pararSessao() {
  clearInterval(timerId);
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  estado = 'parado';
  
  seletorTecnica.disabled = false;
  seletorDuracao.disabled = false;
  inputRodadasPersonalizadas.disabled = false;
  if ('speechSynthesis' in window) {
    chkVozer.disabled = false;
  }
  chkSino.disabled = false;

  btnIniciar.textContent = t.btn_iniciar;
  btnParar.hidden = true;
  
  textoFase.textContent = t.fase_prepare;
  contagemFase.textContent = '';
  tempoRestante.textContent = '0';
  
  circuloVisual.style.transition = 'transform 0.5s ease-in-out';
  circuloVisual.style.transform = 'scale(1)';
}

function finalizarSessaoComSucesso() {
  clearInterval(timerId);
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  estado = 'concluido';
  
  tocarSino();
  falarVoz(t.fase_concluido);
  
  textoFase.textContent = t.fase_concluido;
  contagemFase.textContent = '';
  tempoRestante.textContent = '0';

  const duracaoMinutosCalculada = calcularMinutosSessao(tecnicaAtual, totalRodadas);
  
  sessoesSalvas.push({
    data: new Date().toISOString(),
    tecnica: tecnicaAtual,
    rodadas: totalRodadas,
    duracao: duracaoMinutosCalculada
  });
  salvarDiario();
  atualizarUIEstatisticas();

  setTimeout(() => {
    pararSessao();
  }, 3500);
}

seletorTecnica.addEventListener('change', alternarAvisoWimHof);
seletorDuracao.addEventListener('change', gerenciarSeletorRodadas);

btnIniciar.addEventListener('click', () => {
  if (estado === 'parado') {
    iniciarSessao();
  } else if (estado === 'executando') {
    pausarSessao();
  } else if (estado === 'pausado') {
    retomarSessao();
  }
});

btnParar.addEventListener('click', () => {
  pararSessao();
});

btnLimparDiario.addEventListener('click', () => {
  if (window.confirm(t.confirmar_limpar)) {
    sessoesSalvas = [];
    try {
      localStorage.removeItem('mg_diario_sessoes');
    } catch (e) {
      // Ignora erro
    }
    atualizarUIEstatisticas();
  }
});

verificarSuporteVoz();
alternarAvisoWimHof();
gerenciarSeletorRodadas();
carregarDiario();
tempoRestante.textContent = '0';
