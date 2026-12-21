const raiz = document.getElementById('tt-app');
if (raiz) {
  const t = JSON.parse(raiz.dataset.i18n);

  const tempoSelect = document.getElementById('tt-tempo-select');
  const textoArea = document.getElementById('tt-texto-area');
  const entradaInput = document.getElementById('tt-entrada-input');
  const reiniciarBtn = document.getElementById('tt-reiniciar-btn');
  const ppmSaida = document.getElementById('tt-ppm-saida');
  const precisaoSaida = document.getElementById('tt-precisao-saida');
  const tempoSaida = document.getElementById('tt-tempo-saida');
  const resultadoModal = document.getElementById('tt-resultado-modal');
  const resultadoPpmValor = document.getElementById('tt-resultado-ppm-valor');
  const resultadoPrecisaoValor = document.getElementById('tt-resultado-precisao-valor');
  const tentarNovamenteBtn = document.getElementById('tt-tentar-novamente-btn');

  // Dicionário de abreviações para a unidade por segundo (p/s, w/s, etc.) conforme o idioma
  const unidadesPorSegundo = {
    id: 'k/d',
    de: 'w/s',
    en: 'w/s',
    es: 'p/s',
    fr: 'm/s',
    hi: 'श/स',
    it: 'p/s',
    pt: 'p/s',
    ru: 'с/с',
    zh: '字/秒',
    ko: '단/초'
  };

  function obterSiglaPorSegundo() {
    const idioma = obterIdiomaAtual();
    return unidadesPorSegundo[idioma] || 'p/s';
  }

  // Bancos de frases multilíngues expandidos (com pelo menos 10 frases em cada idioma)
  const bancosDeFrases = {
    id: [
      "Teknologi berkembang pesat di dunia modern memberikan solusi baru untuk tantangan sehari-hari.",
      "Belajar pemrograman membutuhkan dedikasi konstan dan banyak latihan untuk menulis kode yang bersih.",
      "Kebiasaan membaca memperluas wawasan intelektual, merangsang kreativitas dan meningkatkan komunikasi.",
      "Inovasi digital mengubah cara kita bekerja, belajar, dan berinteraksi secara global.",
      "Kesehatan mental dan fisik sama pentingnya untuk mencapai keseimbangan hidup yang optimal.",
      "Sains membantu kita memahami fenomena alam dengan metode yang objektif dan rasional.",
      "Kolaborasi tim yang solid mempercepat pencapaian tujuan bersama dalam proyek apa pun.",
      "Seni dan musik memberikan ekspresi mendalam bagi emosi serta keindahan jiwa manusia.",
      "Pendidikan berkualitas adalah fondasi utama untuk membangun masa depan bangsa yang maju.",
      "Keberlanjutan lingkungan menjadi tanggung jawab bersama demi generasi masa depan."
    ],
    de: [
      "Technologie entwickelt sich in der modernen Welt rasant weiter und bietet neue Lösungen für Probleme.",
      "Das Programmieren zu lernen erfordert ständige Hingabe, Geduld und viel Übung im Schreiben von Code.",
      "Die Gewohnheit zu lesen erweitert den intellektuellen Horizont und fördert die Kreativität.",
      "Wissenschaft und Forschung treiben den kontinuierlichen Fortschritt der menschlichen Zivilisation voran.",
      "Eine ausgewogene Ernährung und regelmäßige Bewegung sind der Schlüssel zu einem gesunden Leben.",
      "Effiziente Kommunikation ist das Fundament für erfolgreiche Zusammenarbeit in jedem Unternehmen.",
      "Die Natur bietet uns unerschöpfliche Inspiration für Kunst, Design und architektonische Meisterwerke.",
      "Kritisches Denken hilft uns dabei, komplexe Probleme analytisch zu betrachten und zu lösen.",
      "Nachhaltiges Handeln schützt die natürlichen Ressourcen unseres wunderschönen Planeten.",
      "Musik verbindet Menschen über alle kulturellen und sprachlichen Grenzen hinweg."
    ],
    en: [
      "Technology advances rapidly in the modern world bringing new solutions to everyday challenges.",
      "Learning programming requires constant dedication patience and plenty of practice writing clean code.",
      "The habit of reading broadens intellectual horizons stimulates creativity and improves communication.",
      "Maintaining a balanced routine with good nutrition and adequate sleep is fundamental for health.",
      "Human creativity combined with efficient digital tools allows the creation of innovative projects.",
      "Science and curiosity drive humanity forward helping us unlock the deepest mysteries of the universe.",
      "Effective teamwork creates an environment where great ideas can flourish and transform reality.",
      "Exploring new places and cultures opens our minds to diverse perspectives and lifestyles.",
      "Environmental sustainability ensures that future generations can enjoy a thriving and green planet.",
      "Dedication and perseverance are essential traits for achieving long term personal and professional goals."
    ],
    es: [
      "La tecnología avanza rápidamente en el mundo moderno aportando nuevas soluciones cotidianas.",
      "Aprender programación exige dedicación constante, paciencia y mucha práctica escribiendo código.",
      "El hábito de la lectura amplía el horizonte intelectual, estimula la creatividad y la comunicación.",
      "La ciencia y la investigación impulsan el progreso continuo de nuestra civilización actual.",
      "Mantener una dieta equilibrada y hacer ejercicio regularmente garantiza una vida sana.",
      "La comunicación efectiva es el pilar fundamental para el éxito de cualquier equipo.",
      "El arte y la cultura enriquecen el espíritu humano y fomentan la empatía global.",
      "El pensamiento crítico permite analizar situaciones complejas y tomar decisiones acertadas.",
      "Proteger el medio ambiente es una tarea urgente para preservar los recursos naturales.",
      "La perseverancia y el esfuerzo diario transforman los sueños en realidades tangibles."
    ],
    fr: [
      "La technologie progresse rapidement dans le monde moderne apportant de nouvelles solutions.",
      "Apprendre la programmation exige un dévouement constant et beaucoup de pratique du code.",
      "L'habitude de la lecture élargit l'horizon intellectuel et stimule la créativité humaine.",
      "La science et la recherche scientifique ouvrent la voie vers un avenir plus radieux.",
      "Une alimentation saine et une activité physique régulière garantissent un mode de vie équilibré.",
      "Le travail d'équipe favorise l'échange d'idées novatrices et la résolution de problèmes.",
      "L'art sous toutes ses formes nourrit l'imagination et exprime les émotions profondes.",
      "La protection de la nature est un engagement crucial pour préserver la planète.",
      "La curiosité intellectuelle stimule l'apprentissage continu tout au long de la vie.",
      "La persévérance est la clé indispensable pour surmonter tous les obstacles."
    ],
    hi: [
      "आधुनिक दुनिया में तकनीक तेजी से आगे बढ़ रही है और रोजमर्रा की चुनौतियों के लिए नए समाधान ला रही है.",
      "प्रोग्रामिंग सीखना निरंतर समर्पण, धैर्य और साफ कोड लिखने के लिए बहुत अभ्यास की मांग करता है.",
      "पढ़ने की आदत बौद्धिक क्षितिज को व्यापक बनाती है, रचनात्मकता को प्रोत्साहित करती है.",
      "विज्ञान और अनुसंधान मानव सभ्यता की निरंतर प्रगति को बढ़ावा देते हैं.",
      "संतुलित आहार और नियमित व्यायाम एक स्वस्थ जीवन शैली की नींव हैं.",
      "प्रभावी संचार किसी भी संगठन में सफल सहयोग के लिए आवश्यक है.",
      "प्रकृति हमें कला और वास्तुकला के लिए असीम प्रेरणा प्रदान करती है.",
      "गंभीर सोच हमें जटिल समस्याओं का तार्किक समाधान खोजने में मदद करती है.",
      "पर्यावरण संरक्षण हमारी आने वाली पीढ़ियों के लिए एक महत्वपूर्ण जिम्मेदारी है.",
      "संगीत सभी सांस्कृतिक और भाषाई सीमाओं से परे लोगों को एकजुट करता है."
    ],
    it: [
      "La tecnologia avanza rapidamente nel mondo moderno portando nuove soluzioni alle sfide quotidiane.",
      "Imparare a programmare richiede dedizione costante, pazienza e molta pratica nella scrittura del codice.",
      "L'abitudine alla lettura amplia gli orizzonti intellettuali e stimola fortemente la creatività.",
      "La scienza e la ricerca guidano il progresso continuo della civiltà umana moderna.",
      "Una dieta equilibrata e il movimento regolare sono essenziali per il benessere psicofisico.",
      "La comunicazione efficace è il pilastro per una collaborazione aziendale vincente.",
      "L'arte e la cultura arricchiscono lo spirito e promuovono la comprensione reciproca.",
      "Il pensiero critico permette di analizzare le situazioni con maggiore consapevolezza.",
      "La sostenibilità ambientale protegge le risorse naturali per le future generazioni.",
      "La passione e la costanza sono i veri motori del successo personale e collettivo."
    ],
    pt: [
      "A tecnologia avança rapidamente no mundo moderno trazendo novas soluções para os desafios cotidianos e conectando pessoas em todas as partes do globo.",
      "Estudar programação exige dedicação constante paciência para resolver erros lógicos e muita prática na escrita de códigos limpos e funcionais.",
      "O hábito da leitura amplia o horizonte intelectual estimula a criatividade e melhora significativamente a capacidade de comunicação escrita e oral.",
      "Manter uma rotina equilibrada com boa alimentação prática de exercícios físicos e noites adequadas de sono é fundamental para a saúde e o bem estar.",
      "A criatividade humana combinada com ferramentas digitais eficientes permite a criação de projetos inovadores que transformam a maneira como vivemos.",
      "A ciência e a curiosidade movem a humanidade ajudando a desvendar os mistérios mais profundos do universo com métodos racionais.",
      "O trabalho em equipe eficaz cria um ambiente onde grandes ideias podem florescer e gerar resultados surpreendentes no dia a dia.",
      "Explorar novos lugares e culturas abre nossas mentes para perspectivas diversas enriquecendo nossa visão de mundo e empatia.",
      "A sustentabilidade ambiental garante que as futuras gerações possam desfrutar de um planeta próspero limpo e cheio de vida.",
      "A dedicação e a perseverança são traços essenciais para alcançar objetivos de longo prazo tanto na vida pessoal quanto profissional."
    ],
    ru: [
      "Технологии стремительно развиваются в современном мире, предлагая новые решения повседневных задач.",
      "Изучение программирования требует постоянной преданности делу, терпения и практики написания кода.",
      "Привычка читать расширяет интеллектуальный кругозор, стимулирует творчество и улучшает общение.",
      "Наука и исследования ведут человечество вперед к новым технологическим вершинам.",
      "Здоровый образ жизни включает правильное питание и регулярные физические нагрузки.",
      "Эффективное сотрудничество помогает командам достигать амбициозных целей.",
      "Природа вдохновляет художников и архитекторов на создание великих произведений.",
      "Критическое мышление позволяет принимать взвешенные решения в сложных ситуациях.",
      "Защита окружающей среды является залогом благополучия нашей планеты.",
      "Настойчивость и трудолюбие всегда приводят к желаемым результатам."
    ],
    zh: [
      "科技在现代世界中飞速发展，为日常挑战带来新的解决方案并连接全球各地的人们。",
      "学习编程需要持续的奉献、解决逻辑错误的耐心以及编写清晰且功能性代码的大量实践。",
      "阅读习惯拓宽了智力视野，激发了创造力，并显著提高了书面和口头沟通能力。",
      "保持营养均衡和充足睡眠的健康生活方式是身体健康的基础。",
      "人类的创造力与高效的数字工具相结合，能够创造出改变世界的创新项目。",
      "科学和好奇心推动着人类不断探索宇宙中最深奥的秘密。",
      "高效的团队合作能够创造一个让伟大想法蓬勃发展的良好环境。",
      "探索新的地方和文化能够极大地开阔我们的视野并增强理解力。",
      "环境保护确保了我们的子孙后代能够享有一个绿色繁荣的星球。",
      "坚持不懈和全情投入是实现长期个人和职业目标的必备品质。"
    ],
    ko: [
      "현대 세계에서 기술은 빠르게 발전하여 일상의 과제에 대한 새로운 솔루션을 제공합니다.",
      "프로그래밍을 배우는 것은 지속적인 헌신과 논리적 오류를 해결하는 인내심이 필요합니다.",
      "독서 습관은 지적 지평을 넓히고 창의성을 자극하며 의사소통 능력을 크게 향상시킵니다.",
      "균형 잡힌 식단과 규칙적인 운동은 건강한 삶을 유지하는 데 필수적입니다.",
      "인간의 창의력과 효율적인 디지털 도구의 결합은 혁신적인 프로젝트를 가능하게 합니다.",
      "과학과 호기심은 인류가 우주의 깊은 신비를 풀 수 있도록 앞으로 나아가게 합니다.",
      "효과적인 팀워크는 훌륭한 아이디어가 피어나고 현실을 바꿀 수 있는 환경을 만듭니다.",
      "새로운 장소와 문화를 탐험하는 것은 우리의 마음을 열어 다양한 관점을 포용하게 합니다.",
      "환경 지속 가능성은 미래 세대가 번영하고 푸른 지구를 즐길 수 있도록 보장합니다.",
      "헌신과 끈기는 장기적인 개인적 및 직업적 목표를 달성하는 데 필수적인 자질입니다."
    ]
  };

  function obterIdiomaAtual() {
    const langHtml = (document.documentElement.lang || 'en').toLowerCase().trim();
    const codigoBase = langHtml.split('-')[0];
    if (bancosDeFrases[codigoBase]) {
      return codigoBase;
    }
    return 'en';
  }

  let textoAtual = '';
  let tempoTotal = tempoSelect ? parseInt(tempoSelect.value, 10) : 60;
  let tempoRestante = tempoTotal;
  let timerId = null;
  let jogoAtivo = false;
  let jogoIniciado = false;
  let totalCaracteresDigitados = 0;
  let totalCaracteresCorretos = 0;
  let indiceCursor = 0;
  let estadoCaracteres = [];
  let emComposicao = false;

  // Guarda as frases restantes por idioma até acabarem todas
  let filasDeFrases = {};

  function obterNumeroAleatorio(max) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  }

  function embaralharArray(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = obterNumeroAleatorio(i + 1);
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function resetarFilasDeFrases() {
    filasDeFrases = {};
  }

  function obterProximaFrase(idioma) {
    const frasesBase = bancosDeFrases[idioma] || bancosDeFrases['en'];
    if (!filasDeFrases[idioma] || filasDeFrases[idioma].length === 0) {
      filasDeFrases[idioma] = embaralharArray(frasesBase);
    }
    return filasDeFrases[idioma].pop();
  }

  function gerarTextoBloco() {
    const idioma = obterIdiomaAtual();
    let textoGerado = '';
    for (let i = 0; i < 4; i++) {
      textoGerado += obterProximaFrase(idioma) + ' ';
    }
    return textoGerado.trim();
  }

  function renderizarTexto() {
    if (!textoArea) return;
    textoArea.textContent = '';

    for (let i = 0; i < textoAtual.length; i++) {
      const span = document.createElement('span');
      span.textContent = textoAtual[i];

      if (i < indiceCursor) {
        span.className = estadoCaracteres[i] === 'correto' ? 'tt-correto' : 'tt-incorreto';
      } else if (i === indiceCursor) {
        span.className = 'tt-atual';
      }

      textoArea.appendChild(span);
    }

    const spanAtual = textoArea.querySelector('.tt-atual');
    if (spanAtual) {
      spanAtual.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function atualizarEstatisticas() {
    const tempoDecorrido = tempoTotal - tempoRestante;
    let ppm = 0;
    let pps = 0;
    if (tempoDecorrido > 0) {
      const palavrasCorretas = totalCaracteresCorretos / 5;
      ppm = Math.round(palavrasCorretas / (tempoDecorrido / 60));
      pps = Number((palavrasCorretas / tempoDecorrido).toFixed(2));
    }

    const sigla = obterSiglaPorSegundo();
    if (ppmSaida) ppmSaida.textContent = `${ppm} (${pps} ${sigla})`;

    let precisao = 100;
    if (totalCaracteresDigitados > 0) {
      precisao = Math.round((totalCaracteresCorretos / totalCaracteresDigitados) * 100);
    }
    if (precisaoSaida) precisaoSaida.textContent = precisao + '%';
    if (tempoSaida) tempoSaida.textContent = tempoRestante;
  }

  function finalizarTeste() {
    jogoAtivo = false;
    clearInterval(timerId);
    if (entradaInput) entradaInput.disabled = true;

    const tempoDecorrido = tempoTotal - tempoRestante;
    let ppmFinal = 0;
    let ppsFinal = 0;
    if (tempoDecorrido > 0) {
      const palavrasCorretas = totalCaracteresCorretos / 5;
      ppmFinal = Math.round(palavrasCorretas / (tempoDecorrido / 60));
      ppsFinal = Number((palavrasCorretas / tempoDecorrido).toFixed(2));
    }
    let precisaoFinal = 100;
    if (totalCaracteresDigitados > 0) {
      precisaoFinal = Math.round((totalCaracteresCorretos / totalCaracteresDigitados) * 100);
    }

    const sigla = obterSiglaPorSegundo();
    if (resultadoPpmValor) resultadoPpmValor.textContent = `${ppmFinal} PPM (${ppsFinal} ${sigla})`;
    if (resultadoPrecisaoValor) resultadoPrecisaoValor.textContent = precisaoFinal + '%';
    if (resultadoModal) resultadoModal.hidden = false;
  }

  function iniciarTimer() {
    timerId = setInterval(() => {
      tempoRestante--;
      atualizarEstatisticas();
      if (tempoRestante <= 0) {
        finalizarTeste();
      }
    }, 1000);
  }

  function reiniciarTeste() {
    clearInterval(timerId);
    jogoAtivo = true;
    jogoIniciado = false;
    emComposicao = false;
    tempoTotal = tempoSelect ? parseInt(tempoSelect.value, 10) : 60;
    tempoRestante = tempoTotal;
    totalCaracteresDigitados = 0;
    totalCaracteresCorretos = 0;
    indiceCursor = 0;
    estadoCaracteres = [];
    resetarFilasDeFrases();

    textoAtual = gerarTextoBloco() + ' ' + gerarTextoBloco();
    if (entradaInput) {
      entradaInput.value = '';
      entradaInput.disabled = false;
    }
    if (resultadoModal) resultadoModal.hidden = true;
    if (textoArea) textoArea.scrollTop = 0;

    atualizarEstatisticas();
    renderizarTexto();
    if (entradaInput) entradaInput.focus();
  }

  function processarEntrada() {
    if (!jogoAtivo || !entradaInput) return;

    if (!jogoIniciado) {
      jogoIniciado = true;
      iniciarTimer();
    }

    const valorDigitado = entradaInput.value;
    const tamanhoAnterior = indiceCursor;
    indiceCursor = valorDigitado.length;

    if (indiceCursor > tamanhoAnterior) {
      for (let i = tamanhoAnterior; i < indiceCursor; i++) {
        totalCaracteresDigitados++;
        if (valorDigitado[i] === textoAtual[i]) {
          estadoCaracteres[i] = 'correto';
          totalCaracteresCorretos++;
        } else {
          estadoCaracteres[i] = 'incorreto';
        }
      }
    } else if (indiceCursor < tamanhoAnterior) {
      for (let i = indiceCursor; i < tamanhoAnterior; i++) {
        if (estadoCaracteres[i] === 'correto') {
          totalCaracteresCorretos--;
        }
        estadoCaracteres[i] = null;
      }
    }

    if (indiceCursor >= textoAtual.length - 30) {
      textoAtual += ' ' + gerarTextoBloco();
    }

    renderizarTexto();
    atualizarEstatisticas();
  }

  if (tempoSelect) {
    tempoSelect.addEventListener('change', () => {
      reiniciarTeste();
    });
  }

  if (entradaInput) {
    entradaInput.addEventListener('compositionstart', () => {
      emComposicao = true;
    });

    entradaInput.addEventListener('compositionend', () => {
      emComposicao = false;
      processarEntrada();
    });

    entradaInput.addEventListener('input', () => {
      if (emComposicao) return;
      processarEntrada();
    });
  }

  if (reiniciarBtn) {
    reiniciarBtn.addEventListener('click', reiniciarTeste);
  }

  if (tentarNovamenteBtn) {
    tentarNovamenteBtn.addEventListener('click', reiniciarTeste);
  }

  if (resultadoModal) {
    resultadoModal.addEventListener('click', (e) => {
      if (e.target === resultadoModal) {
        reiniciarTeste();
      }
    });
  }

  reiniciarTeste();
}