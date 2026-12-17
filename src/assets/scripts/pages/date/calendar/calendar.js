const raiz = document.getElementById('cal-app');
const t = JSON.parse(raiz.dataset.i18n);

const selSistema = document.getElementById('cal-sistema');
const grupoEra = document.getElementById('cal-grupo-era');
const selEra = document.getElementById('cal-era');
const inpAno = document.getElementById('cal-ano');
const selMes = document.getElementById('cal-mes');
const btnAnterior = document.getElementById('cal-btn-anterior');
const btnProximo = document.getElementById('cal-btn-proximo');
const btnHoje = document.getElementById('cal-btn-hoje');
const grade = document.getElementById('cal-grade');
const infoDetalhes = document.getElementById('cal-info-detalhes');
const erro = document.getElementById('cal-erro');

const dataAtual = new Date();
let anoValido = dataAtual.getFullYear();
let anoAbsoluto = anoValido;
let mesAtual = dataAtual.getMonth();

function detectarIdiomaAutomatico() {
  const prefixosSuportados = ['id', 'de', 'es', 'fr', 'hi', 'it', 'pt', 'ru', 'zh', 'ko'];
  
  const langHtml = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
  if (prefixosSuportados.includes(langHtml)) {
    return langHtml;
  }

  return 'en';
}

let idiomaAtual = detectarIdiomaAutomatico();

function detectarSistemaPadrao() {
  const lang = idiomaAtual;
  if (lang === 'he') return 'hebrew';
  if (lang === 'fa') return 'persian';
  if (lang === 'zh') return 'chinese';
  if (lang === 'hi') return 'indian';
  return 'gregory';
}

let sistemaAtual = detectarSistemaPadrao();
selSistema.value = sistemaAtual;
anoAbsoluto = obterAnoAtualSistema(sistemaAtual);
anoValido = anoAbsoluto;

const baseFeriados = {
  pt: {
    "1-1": "Ano Novo",
    "4-21": "Tiradentes",
    "5-1": "Dia do Trabalho",
    "9-7": "Independência do Brasil",
    "10-12": "Nossa Sra. Aparecida",
    "11-2": "Finados",
    "11-15": "Proclamação da República",
    "12-25": "Natal"
  },
  en: {
    "1-1": "New Year's Day",
    "7-4": "Independence Day (US)",
    "10-31": "Halloween",
    "11-11": "Veterans Day",
    "12-25": "Christmas Day"
  },
  es: {
    "1-1": "Año Nuevo",
    "5-1": "Día del Trabajador",
    "10-12": "Fiesta Nacional de España",
    "12-25": "Navidad"
  },
  de: {
    "1-1": "Neujahr",
    "5-1": "Tag der Arbeit",
    "10-3": "Tag der Deutschen Einheit",
    "12-25": "Weihnachten"
  },
  fr: {
    "1-1": "Jour de l'an",
    "5-1": "Fête du Travail",
    "7-14": "Fête Nationale",
    "12-25": "Noël"
  },
  it: {
    "1-1": "Capodanno",
    "4-25": "Liberazione",
    "5-1": "Festa dei Lavoratori",
    "6-2": "Festa della Repubblica",
    "12-25": "Natale"
  },
  ru: {
    "1-1": "Новый год",
    "2-23": "День защитника Отечества",
    "3-8": "Международный женский день",
    "5-1": "Праздник Весны и Труда",
    "5-9": "День Победы",
    "6-12": "День России",
    "11-4": "День народного единства"
  },
  zh: {
    "1-1": "元旦 (New Year's Day)",
    "5-1": "劳动节 (Labor Day)",
    "10-1": "国庆节 (National Day)"
  },
  ko: {
    "1-1": "신정 (New Year's Day)",
    "3-1": "삼일절 (Independence Movement Day)",
    "5-5": "어린이날 (Children's Day)",
    "8-15": "광복절 (National Liberation Day)",
    "10-3": "개천절 (National Foundation Day)",
    "12-25": "성탄절 (Christmas)"
  },
  hi: {
    "1-26": "गणतंत्र दिवस (Republic Day)",
    "8-15": "स्वतंत्रता दिवस (Independence Day)",
    "10-2": "गांधी जयंती (Gandhi Jayanti)"
  },
  id: {
    "1-1": "Tahun Baru Masehi",
    "5-1": "Hari Buruh Internasional",
    "8-17": "Hari Kemerdekaan RI",
    "12-25": "Hari Raya Natal"
  }
};

function obterFeriadosAno(idioma) {
  console.log(idioma);
  if (baseFeriados[idioma]) {
    return baseFeriados[idioma];
  }
  return baseFeriados['en'] || {};
}

function anoJudaicoEmbolismico(ano) {
  const anoPositivo = Math.max(1, ano);
  return (7 * anoPositivo + 1) % 19 < 7;
}

function obterDiasSemana(sistema) {
  if (sistema === 'gregory' || sistema === 'julian') {
    return [
      t.dia_dom,
      t.dia_seg,
      t.dia_ter,
      t.dia_qua,
      t.dia_qui,
      t.dia_sex,
      t.dia_sab
    ];
  }

  const fallbacks = {
    hebrew: ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'],
    chinese: ['日', '一', '二', '三', '四', '五', '六'],
    islamic: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    persian: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'],
    coptic: ['͵α', '͵β', '͵γ', '͵δ', '͵ε', '͵ϛ', '͵ζ'],
    ethiopic: ['እ', 'ሰ', 'ማ', 'ረ', 'ሐ', 'አ', 'ቅ'],
    indian: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
  };

  try {
    const mapaLocale = {
      hebrew: 'he',
      chinese: 'zh-CN',
      islamic: 'ar',
      persian: 'fa',
      coptic: 'cop',
      ethiopic: 'am',
      indian: 'hi'
    };
    const loc = mapaLocale[sistema] || 'en';
    const formatoTipo = sistema === 'chinese' ? 'narrow' : 'short';
    const fmt = new Intl.DateTimeFormat(loc, { weekday: formatoTipo });
    const dias = [];
    for (let d = 1; d <= 7; d++) {
      const dt = new Date(Date.UTC(2023, 0, d));
      let nome = fmt.format(dt).replace('.', '').trim();
      dias.push(nome.charAt(0).toUpperCase() + nome.slice(1));
    }
    if (dias.length === 7) return dias;
  } catch (e) {
    // fallback
  }

  return fallbacks[sistema] || [t.dia_dom, t.dia_seg, t.dia_ter, t.dia_qua, t.dia_qui, t.dia_sex, t.dia_sab];
}

function obterListaMeses(sistema, ano) {
  const meses = [];
  try {
    if (sistema === 'gregory' || sistema === 'julian') {
      for (let i = 1; i <= 12; i++) {
        meses.push(t[`mes_${i}`]);
      }
      return meses;
    } else if (sistema === 'hebrew') {
      const ehEmbolismico = anoJudaicoEmbolismico(ano);
      const formatadorHebrew = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'hebrew' });
      const qtdMeses = ehEmbolismico ? 13 : 12;
      for (let i = 1; i <= qtdMeses; i++) {
        const dRef = new Date(ano > 0 ? ano : 5783, i > 6 && !ehEmbolismico ? i : i - 1, 1);
        meses.push(formatadorHebrew.format(dRef));
      }
      return meses;
    } else if (sistema === 'islamic') {
      const formatadorIslamic = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'islamic' });
      const numFmt = new Intl.DateTimeFormat('en-u-ca-islamic-nu-latn', { month: 'numeric' });
      let dRef = new Date(Date.UTC(2023, 6, 19));
      const mesesObj = {};
      for (let p = 0; p < 360 && Object.keys(mesesObj).length < 12; p++) {
        const mNum = parseInt(numFmt.format(dRef), 10);
        if (!isNaN(mNum) && mNum >= 1 && mNum <= 12 && !mesesObj[mNum]) {
          mesesObj[mNum] = formatadorIslamic.format(dRef);
        }
        dRef = new Date(dRef.getTime() + 86400000 * 2);
      }
      const mesesOrd = [];
      for (let m = 1; m <= 12; m++) {
        if (mesesObj[m]) mesesOrd.push(mesesObj[m]);
      }
      if (mesesOrd.length === 12) return mesesOrd;
    } else if (sistema === 'persian') {
      const fmtPersian = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'persian' });
      let dRef = new Date(Date.UTC(2023, 3, 1));
      const mesesObj = {};
      for (let p = 0; p < 400 && Object.keys(mesesObj).length < 12; p++) {
        const parts = fmtPersian.formatToParts(dRef);
        const mPart = parts.find(p => p.type === 'month');
        if (mPart && !Object.values(mesesObj).includes(mPart.value)) {
          mesesObj[Object.keys(mesesObj).length + 1] = mPart.value;
        }
        dRef = new Date(dRef.getTime() + 86400000 * 30);
      }
      if (Object.keys(mesesObj).length === 12) return Object.values(mesesObj);
    } else if (sistema === 'coptic') {
      const fmtCoptic = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'coptic' });
      let dRef = new Date(Date.UTC(2023, 2, 1));
      const mesesObj = {};
      for (let p = 0; p < 400 && Object.keys(mesesObj).length < 13; p++) {
        const parts = fmtCoptic.formatToParts(dRef);
        const mPart = parts.find(p => p.type === 'month');
        if (mPart && !Object.values(mesesObj).includes(mPart.value)) {
          mesesObj[Object.keys(mesesObj).length + 1] = mPart.value;
        }
        dRef = new Date(dRef.getTime() + 86400000 * 30);
      }
      if (Object.keys(mesesObj).length >= 12) return Object.values(mesesObj);
    } else if (sistema === 'ethiopic') {
      const fmtEthiopic = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'ethiopic' });
      let dRef = new Date(Date.UTC(2023, 9, 1));
      const mesesObj = {};
      for (let p = 0; p < 400 && Object.keys(mesesObj).length < 13; p++) {
        const parts = fmtEthiopic.formatToParts(dRef);
        const mPart = parts.find(p => p.type === 'month');
        if (mPart && !Object.values(mesesObj).includes(mPart.value)) {
          mesesObj[Object.keys(mesesObj).length + 1] = mPart.value;
        }
        dRef = new Date(dRef.getTime() + 86400000 * 30);
      }
      if (Object.keys(mesesObj).length >= 12) return Object.values(mesesObj);
    } else if (sistema === 'indian') {
      const fmtIndian = new Intl.DateTimeFormat(idiomaAtual, { month: 'long', calendar: 'indian' });
      let dRef = new Date(Date.UTC(2023, 3, 1));
      const mesesObj = {};
      for (let p = 0; p < 400 && Object.keys(mesesObj).length < 12; p++) {
        const parts = fmtIndian.formatToParts(dRef);
        const mPart = parts.find(p => p.type === 'month');
        if (mPart && !Object.values(mesesObj).includes(mPart.value)) {
          mesesObj[Object.keys(mesesObj).length + 1] = mPart.value;
        }
        dRef = new Date(dRef.getTime() + 86400000 * 30);
      }
      if (Object.keys(mesesObj).length === 12) return Object.values(mesesObj);
    }
  } catch (e) {
    // fallback
  }

  if (sistema === 'hebrew') {
    if (anoJudaicoEmbolismico(ano)) {
      return ['Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar I', 'Adar II', 'Nissan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
    }
    return ['Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Nissan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  }
  if (sistema === 'chinese') {
    return ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  }
  if (sistema === 'islamic') {
    return ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Sha\'ban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  }
  if (sistema === 'persian') {
    return ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
  }
  if (sistema === 'coptic') {
    return ['Thout', 'Paope', 'Hathor', 'Kiahk', 'Toba', 'Amshir', 'Baramhat', 'Baramouda', 'Bashans', 'Paona', 'Epep', 'Mesra', 'Nasie'];
  }
  if (sistema === 'ethiopic') {
    return ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehasse', 'Pagumen'];
  }
  if (sistema === 'indian') {
    return ['Chaitra', 'Vaisakha', 'Jyeshtha', 'Asadha', 'Sravana', 'Bhadra', 'Asvina', 'Kartika', 'Agrahayana', 'Pausa', 'Magha', 'Phalguna'];
  }

  return [t.mes_1, t.mes_2, t.mes_3, t.mes_4, t.mes_5, t.mes_6, t.mes_7, t.mes_8, t.mes_9, t.mes_10, t.mes_11, t.mes_12];
}

function sistemaSuportaEras() {
  return sistemaAtual === 'gregory' || sistemaAtual === 'julian';
}

function atualizarVisibilidadeEra() {
  grupoEra.hidden = !sistemaSuportaEras();
}

function obterAnoAtualSistema(sistema, dRef = dataAtual) {
  const anoGreg = dRef.getFullYear();
  if (sistema === 'hebrew') return anoGreg + 3760;
  if (sistema === 'islamic') return Math.floor((anoGreg - 622) * (33 / 32));
  if (sistema === 'chinese') return anoGreg + 2697;
  if (sistema === 'persian') return anoGreg - 621;
  if (sistema === 'coptic') return anoGreg - 284;
  if (sistema === 'ethiopic') return anoGreg - 8;
  if (sistema === 'indian') return anoGreg - 78;
  return anoGreg;
}

function obterMesAtualSistema(sistema, dRef = dataAtual) {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-' + (sistema === 'gregory' ? 'gregory' : sistema), { month: 'numeric' });
    const parts = fmt.formatToParts(dRef);
    const mPart = parts.find(p => p.type === 'month');
    if (mPart) {
      const val = parseInt(mPart.value, 10);
      if (!isNaN(val)) return val - 1;
    }
  } catch (e) {
    // fallback
  }
  if (sistema === 'gregory' || sistema === 'julian') return dRef.getMonth();
  return 0;
}

function obterDiaAtualSistema(sistema, dRef = dataAtual) {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-' + (sistema === 'gregory' ? 'gregory' : sistema), { day: 'numeric' });
    const parts = fmt.formatToParts(dRef);
    const dPart = parts.find(p => p.type === 'day');
    if (dPart) {
      const val = parseInt(dPart.value, 10);
      if (!isNaN(val)) return val;
    }
  } catch (e) {
    // fallback
  }
  return dRef.getDate();
}

function sincronizarCamposAno() {
  if (sistemaSuportaEras()) {
    if (anoAbsoluto <= 0) {
      selEra.value = 'BC';
      inpAno.value = String(Math.abs(anoAbsoluto) + 1);
    } else {
      selEra.value = 'AD';
      inpAno.value = String(anoAbsoluto);
    }
  } else {
    inpAno.value = String(Math.max(1, anoAbsoluto));
  }
}

function atualizarOpcoesMes() {
  const meses = obterListaMeses(sistemaAtual, anoAbsoluto);
  const valorAnterior = mesAtual;

  selMes.textContent = '';
  meses.forEach((nomeMes, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = nomeMes;
    selMes.appendChild(opt);
  });

  if (valorAnterior >= meses.length) {
    mesAtual = meses.length - 1;
  } else {
    mesAtual = valorAnterior;
  }
  selMes.value = String(mesAtual);
}

function renderizar(aplicarAnimacaoHoje = false) {
  sistemaAtual = selSistema.value;
  atualizarVisibilidadeEra();

  const valInput = inpAno.value.trim();
  let anoNum = parseInt(valInput, 10);
  const eraVal = selEra.value;

  if (isNaN(anoNum) || anoNum < 1) {
    anoNum = sistemaSuportaEras() && eraVal === 'BC' ? Math.abs(anoValido) + 1 : Math.max(1, anoValido);
    inpAno.value = String(anoNum);
    erro.hidden = false;
    erro.textContent = t.erro_limite;
  } else {
    if (sistemaSuportaEras()) {
      anoAbsoluto = eraVal === 'BC' ? -(anoNum - 1) : anoNum;
    } else {
      anoAbsoluto = anoNum;
    }

    if (anoAbsoluto < -9999 || anoAbsoluto > 9999) {
      erro.hidden = false;
      erro.textContent = t.erro_limite;
      if (anoAbsoluto < -9999) anoAbsoluto = -9999;
      if (anoAbsoluto > 9999) anoAbsoluto = 9999;
      sincronizarCamposAno();
    } else {
      erro.hidden = true;
    }
    anoValido = anoAbsoluto;
  }

  const meses = obterListaMeses(sistemaAtual, anoAbsoluto);
  if (selMes.options.length !== meses.length) {
    atualizarOpcoesMes();
  }

  mesAtual = parseInt(selMes.value, 10);
  if (isNaN(mesAtual) || mesAtual < 0 || mesAtual >= meses.length) {
    mesAtual = 0;
    selMes.value = '0';
  }

  grade.textContent = '';

  const cabecalhoDias = obterDiasSemana(sistemaAtual);
  const divCabecalho = document.createElement('div');
  divCabecalho.className = 'cal-linha-cabecalho';

  cabecalhoDias.forEach((diaStr) => {
    const span = document.createElement('span');
    span.textContent = diaStr;
    divCabecalho.appendChild(span);
  });
  grade.appendChild(divCabecalho);

  const divDias = document.createElement('div');
  divDias.className = 'cal-grade-dias';

  const feriadosAtivos = obterFeriadosAno(idiomaAtual);
  let listaFeriadosExibidos = [];

  try {
    let primeiroDiaSemana = 0;
    let totalDiasNoMes = 30;

    if (sistemaAtual === 'gregory' || sistemaAtual === 'julian') {
      const dInicio = new Date(anoAbsoluto, mesAtual, 1);
      const dFim = new Date(anoAbsoluto, mesAtual + 1, 0);

      if (isNaN(dInicio.getTime()) || isNaN(dFim.getTime())) {
        throw new RangeError('Ano fora do limite');
      }

      primeiroDiaSemana = dInicio.getDay();
      totalDiasNoMes = dFim.getDate();
    } else {
      const deslocamento = Math.abs(anoAbsoluto * 12 + mesAtual * 3 + 1) % 7;
      primeiroDiaSemana = deslocamento;
      totalDiasNoMes = mesAtual % 2 === 0 ? 30 : 29;
    }

    for (let i = 0; i < primeiroDiaSemana; i++) {
      const celulaVazia = document.createElement('div');
      celulaVazia.className = 'cal-dia-vazio';
      divDias.appendChild(celulaVazia);
    }

    const hojeAnoSistema = obterAnoAtualSistema(sistemaAtual, dataAtual);
    const hojeMesSistema = obterMesAtualSistema(sistemaAtual, dataAtual);
    const hojeDiaSistema = obterDiaAtualSistema(sistemaAtual, dataAtual);

    for (let d = 1; d <= totalDiasNoMes; d++) {
      const celula = document.createElement('div');
      celula.className = 'cal-dia';
      
      const spanNum = document.createElement('span');
      spanNum.className = 'cal-dia-num';
      spanNum.textContent = String(d);
      celula.appendChild(spanNum);

      if (sistemaAtual === 'gregory') {
        const chaveFeriado = `${mesAtual + 1}-${d}`;
        if (feriadosAtivos[chaveFeriado]) {
          celula.classList.add('cal-feriado');
          celula.title = feriadosAtivos[chaveFeriado];
          listaFeriadosExibidos.push(`${d}/${mesAtual + 1}: ${feriadosAtivos[chaveFeriado]}`);
        }
      }

      if (
        anoAbsoluto === hojeAnoSistema &&
        mesAtual === hojeMesSistema &&
        d === hojeDiaSistema
      ) {
        celula.classList.add('cal-hoje');
        if (aplicarAnimacaoHoje) {
          celula.classList.add('cal-animar-hoje');
          celula.addEventListener('animationend', () => {
            celula.classList.remove('cal-animar-hoje');
          }, { once: true });
        }
      }

      divDias.appendChild(celula);
    }
  } catch (err) {
    erro.hidden = false;
    erro.textContent = t.erro_limite;
  }

  grade.appendChild(divDias);

  const nomeOptSistema = selSistema.options[selSistema.selectedIndex]
    ? selSistema.options[selSistema.selectedIndex].text
    : sistemaAtual;

  const nomeOptMes = selMes.options[selMes.selectedIndex]
    ? selMes.options[selMes.selectedIndex].text
    : String(mesAtual + 1);

  const nomeEra = sistemaSuportaEras() && selEra.options[selEra.selectedIndex]
    ? ` ${selEra.options[selEra.selectedIndex].text}`
    : '';

  let textoInfo = `${t.rotulo_sistema} ${nomeOptSistema} | ${t.rotulo_ano} ${inpAno.value}${nomeEra} | ${t.rotulo_mes} ${nomeOptMes}`;
  if (listaFeriadosExibidos.length > 0) {
    textoInfo += ` | ${t.legenda_feriados}: ${listaFeriadosExibidos.join('; ')}`;
  }
  infoDetalhes.textContent = textoInfo;
}

selSistema.addEventListener('change', () => {
  sistemaAtual = selSistema.value;
  atualizarVisibilidadeEra();
  anoAbsoluto = obterAnoAtualSistema(sistemaAtual, dataAtual);
  anoValido = anoAbsoluto;
  sincronizarCamposAno();
  atualizarOpcoesMes();
  mesAtual = obterMesAtualSistema(sistemaAtual, dataAtual);
  selMes.value = String(mesAtual);
  renderizar();
});

selEra.addEventListener('change', () => {
  renderizar();
});

inpAno.addEventListener('input', () => {
  renderizar();
});

selMes.addEventListener('change', () => {
  renderizar();
});

btnAnterior.addEventListener('click', () => {
  mesAtual--;
  if (mesAtual < 0) {
    anoAbsoluto--;
    if (anoAbsoluto < -9999) anoAbsoluto = -9999;
    sincronizarCamposAno();
    const meses = obterListaMeses(sistemaAtual, anoAbsoluto);
    mesAtual = meses.length - 1;
    atualizarOpcoesMes();
  }
  selMes.value = String(mesAtual);
  renderizar();
});

btnProximo.addEventListener('click', () => {
  mesAtual++;
  const meses = obterListaMeses(sistemaAtual, anoAbsoluto);
  if (mesAtual >= meses.length) {
    mesAtual = 0;
    anoAbsoluto++;
    if (anoAbsoluto > 9999) anoAbsoluto = 9999;
    sincronizarCamposAno();
    atualizarOpcoesMes();
  }
  selMes.value = String(mesAtual);
  renderizar();
});

btnHoje.addEventListener('click', () => {
  const agora = new Date();
  sistemaAtual = selSistema.value;
  anoAbsoluto = obterAnoAtualSistema(sistemaAtual, agora);
  anoValido = anoAbsoluto;
  mesAtual = obterMesAtualSistema(sistemaAtual, agora);
  atualizarVisibilidadeEra();
  sincronizarCamposAno();
  atualizarOpcoesMes();
  selMes.value = String(mesAtual);
  renderizar(true);
});

atualizarVisibilidadeEra();
sincronizarCamposAno();
atualizarOpcoesMes();
mesAtual = obterMesAtualSistema(sistemaAtual, dataAtual);
selMes.value = String(mesAtual);
renderizar();
