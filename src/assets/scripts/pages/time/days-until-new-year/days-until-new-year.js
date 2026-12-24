const raiz = document.getElementById('dtn-app');

let t = {};
if (raiz && raiz.dataset.i18n) {
  try {
    t = JSON.parse(raiz.dataset.i18n);
  } catch (e) {
    console.warn('JSON inválido em data-i18n:', e);
  }
}

const elDias = document.getElementById('dtn-contador-dias');
const elHoras = document.getElementById('dtn-contador-horas');
const elMinutos = document.getElementById('dtn-contador-minutos');
const elSegundos = document.getElementById('dtn-contador-segundos');
const elAnoAlvo = document.getElementById('dtn-ano-alvo');
const elMensagemVirada = document.getElementById('dtn-mensagem-virada');

function obterIdiomaDoSite() {
  const langAttr = document.documentElement.getAttribute('lang');
  return langAttr && langAttr.trim() !== '' ? langAttr.trim() : null;
}

function atualizarContador() {
  if (!elDias || !elHoras || !elMinutos || !elSegundos || !elAnoAlvo) {
    return;
  }

  const idiomaSite = obterIdiomaDoSite();
  const agora = new Date();
  const anoAtual = agora.getFullYear();

  // Próxima meia-noite de 1º de janeiro no horário local do dispositivo
  const anoAlvo = anoAtual + 1;
  const dataAlvo = new Date(anoAlvo, 0, 1, 0, 0, 0, 0);
  const diferenca = dataAlvo.getTime() - agora.getTime();

  elAnoAlvo.textContent = anoAlvo;

  if (diferenca <= 0) {
    elDias.textContent = '00';
    elHoras.textContent = '00';
    elMinutos.textContent = '00';
    elSegundos.textContent = '00';
    if (elMensagemVirada) elMensagemVirada.hidden = false;
    return;
  }

  if (elMensagemVirada) elMensagemVirada.hidden = true;

  const totalSegundos = Math.floor(diferenca / 1000);
  const dias = Math.floor(totalSegundos / 86400);
  const horas = Math.floor((totalSegundos % 86400) / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;

  // Formata os números usando o idioma definido na tag <html lang="...">
  const locales = idiomaSite ? [idiomaSite] : [];

  const formatadorDoisDigitos = new Intl.NumberFormat(locales, {
    minimumIntegerDigits: 2,
    useGrouping: false
  });

  const formatadorDias = new Intl.NumberFormat(locales, {
    useGrouping: false
  });

  elDias.textContent = formatadorDias.format(dias);
  elHoras.textContent = formatadorDoisDigitos.format(horas);
  elMinutos.textContent = formatadorDoisDigitos.format(minutos);
  elSegundos.textContent = formatadorDoisDigitos.format(segundos);
}

atualizarContador();
setInterval(atualizarContador, 1000);