const raiz = document.getElementById('cp-app');
const t = JSON.parse(raiz.dataset.i18n);

const numJogadoresInput = document.getElementById('cp-num-jogadores');
const btnReiniciar = document.getElementById('cp-reiniciar');
const gridJogadores = document.getElementById('cp-grid-jogadores');

let jogadoresEstado = [];

function obterPadroesNomes(index) {
  const chavesPadrao = [
    t.jogador_1_padrao,
    t.jogador_2_padrao,
    t.jogador_3_padrao,
    t.jogador_4_padrao,
    t.jogador_5_padrao,
    t.jogador_6_padrao,
    t.jogador_7_padrao,
    t.jogador_8_padrao
  ];
  return chavesPadrao[index] || `${t.jogador_1_padrao.replace(/\d+$/, '')} ${index + 1}`;
}

function renderizarJogadores() {
  let qtd = parseInt(numJogadoresInput.value, 10);
  if (isNaN(qtd) || qtd < 1) {
    qtd = 1;
  }
  if (qtd > 99) {
    qtd = 99;
  }

  const novoEstado = [];
  for (let i = 0; i < qtd; i++) {
    const estadoAntigo = jogadoresEstado[i];
    novoEstado.push({
      nome: estadoAntigo ? estadoAntigo.nome : obterPadroesNomes(i),
      pontos: estadoAntigo ? estadoAntigo.pontos : 0,
      padrao: obterPadroesNomes(i)
    });
  }
  jogadoresEstado = novoEstado;

  gridJogadores.textContent = '';

  jogadoresEstado.forEach((j, index) => {
    const idCard = `cp-card-p${index + 1}`;
    const idNome = `cp-p${index + 1}-nome`;
    const idMenos = `cp-p${index + 1}-menos`;
    const idMais = `cp-p${index + 1}-mais`;
    const idPontos = `cp-p${index + 1}-pontos`;

    const card = document.createElement('div');
    card.className = 'cp-jogador-card';
    card.id = idCard;

    const cabecalho = document.createElement('div');
    cabecalho.className = 'cp-cabecalho-jogador';

    const labelNome = document.createElement('label');
    labelNome.setAttribute('for', idNome);
    labelNome.className = 'cp-sr-only';
    labelNome.textContent = j.padrao;

    const inputNome = document.createElement('input');
    inputNome.id = idNome;
    inputNome.type = 'text';
    inputNome.placeholder = t.placeholder_nome;
    inputNome.value = j.nome;

    inputNome.addEventListener('input', () => {
      jogadoresEstado[index].nome = inputNome.value;
    });

    inputNome.addEventListener('blur', () => {
      if (inputNome.value.trim() === '') {
        inputNome.value = j.padrao;
        jogadoresEstado[index].nome = j.padrao;
      }
    });

    cabecalho.appendChild(labelNome);
    cabecalho.appendChild(inputNome);

    const corpo = document.createElement('div');
    corpo.className = 'cp-corpo-jogador';

    const btnMenos = document.createElement('button');
    btnMenos.id = idMenos;
    btnMenos.className = 'cp-btn-acao cp-btn-menos';
    btnMenos.type = 'button';
    btnMenos.setAttribute('aria-label', t.botao_menos);
    btnMenos.textContent = t.botao_menos;

    btnMenos.addEventListener('click', () => {
      jogadoresEstado[index].pontos -= 1;
      spanPontos.textContent = jogadoresEstado[index].pontos;
    });

    const containerPontos = document.createElement('div');
    containerPontos.className = 'cp-container-pontos';

    const spanPontos = document.createElement('span');
    spanPontos.id = idPontos;
    spanPontos.className = 'cp-pontos';
    spanPontos.setAttribute('aria-live', 'polite');
    spanPontos.textContent = j.pontos;
    
    containerPontos.appendChild(spanPontos);

    const btnMais = document.createElement('button');
    btnMais.id = idMais;
    btnMais.className = 'cp-btn-acao cp-btn-mais';
    btnMais.type = 'button';
    btnMais.setAttribute('aria-label', t.botao_mais);
    btnMais.textContent = t.botao_mais;

    btnMais.addEventListener('click', () => {
      jogadoresEstado[index].pontos += 1;
      spanPontos.textContent = jogadoresEstado[index].pontos;
    });

    corpo.appendChild(btnMenos);
    corpo.appendChild(containerPontos);
    corpo.appendChild(btnMais);

    card.appendChild(cabecalho);
    card.appendChild(corpo);

    gridJogadores.appendChild(card);
  });
}

numJogadoresInput.addEventListener('input', () => {
  renderizarJogadores();
});

numJogadoresInput.addEventListener('blur', () => {
  let qtd = parseInt(numJogadoresInput.value, 10);
  if (isNaN(qtd) || qtd < 1) {
    numJogadoresInput.value = '1';
    renderizarJogadores();
  }
});

btnReiniciar.addEventListener('click', () => {
  jogadoresEstado.forEach((j, index) => {
    j.pontos = 0;
    const spanPontos = document.getElementById(`cp-p${index + 1}-pontos`);
    if (spanPontos) {
      spanPontos.textContent = '0';
    }
  });
});

renderizarJogadores();
