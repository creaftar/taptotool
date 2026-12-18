import { Alarme } from './Alarme.ts';
import {
  alarmes,
  SalvarAlarmeNoBanco,
  DeletarAlarmeDoBanco
} from './GerenciadorAlarmes.js';

const FORMATO_VERSAO = 1;

/**
 * Exporta todos os alarmes atuais para um arquivo JSON.
 */
export function ExportarAlarmesJSON() {
  const listaAlarmes = [];

  alarmes.forEach((alarme, index) => {
    const dados = typeof alarme.toObject === 'function'
      ? alarme.toObject()
      : { ...alarme };

    // Garante que a ordem visual seja preservada ao importar em outro lugar
    if (dados.posicao === undefined || dados.posicao === null) {
      dados.posicao = index;
    }

    listaAlarmes.push(dados);
  });

  const payload = {
    app: 'taptotool-alarm-clock',
    versao: FORMATO_VERSAO,
    exportadoEm: new Date().toISOString(),
    alarmes: listaAlarmes
  };

  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dataArquivo = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `alarmes-taptotool-${dataArquivo}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  // Libera o objeto URL logo após disparar o download
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Remove os alarmes atuais da tela, do Map e do IndexedDB antes de substituir.
 */
async function LimparAlarmesAtuais() {
  const idsExistentes = Array.from(alarmes.keys());

  for (const id of idsExistentes) {
    const alarmeAtual = alarmes.get(id);
    if (alarmeAtual && typeof alarmeAtual.Parar === 'function') {
      alarmeAtual.Parar();
    }
    if (alarmeAtual && typeof alarmeAtual.GetDiv === 'function') {
      alarmeAtual.GetDiv()?.remove();
    }
    await DeletarAlarmeDoBanco(id);
    alarmes.delete(id);
  }
}

/**
 * Importa alarmes a partir de um objeto File (.json).
 * @param {File} arquivo
 * @param {object} opcoes - { substituir: boolean }
 */
export async function ImportarAlarmesJSON(arquivo, opcoes = { substituir: true }) {
  if (!arquivo) return;

  const texto = await arquivo.text();
  let parsed;

  try {
    parsed = JSON.parse(texto);
  } catch {
    throw new Error('Arquivo JSON inválido.');
  }

  // Aceita tanto o formato envelopado { alarmes: [...] } quanto um array direto [...]
  const listaRecebida = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.alarmes)
      ? parsed.alarmes
      : null;

  if (!listaRecebida) {
    throw new Error('Estrutura de alarmes não encontrada no arquivo.');
  }

  const containerAlarmesEl = document.getElementById('container-alarmes');

  if (opcoes.substituir) {
    await LimparAlarmesAtuais();
  }

  // Ordena pela posição salva, se existir
  const ordenados = [...listaRecebida].sort((a, b) => (a?.posicao ?? 0) - (b?.posicao ?? 0));

  let maiorId = 0;

  for (let i = 0; i < ordenados.length; i++) {
    const dadosOriginais = ordenados[i];
    if (!dadosOriginais || typeof dadosOriginais !== 'object') continue;

    // Se estiver mesclando (substituir: false), evita colisão de ID com alarmes já existentes
    const dadosParaCriar = { ...dadosOriginais };
    if (!opcoes.substituir && alarmes.has(dadosParaCriar.id)) {
      delete dadosParaCriar.id;
    }
    if (dadosParaCriar.posicao === undefined || dadosParaCriar.posicao === null) {
      dadosParaCriar.posicao = i;
    }

    const novoAlarme = new Alarme(dadosParaCriar);
    const idAlarme = novoAlarme.GetId();

    if (typeof idAlarme === 'number' && idAlarme > maiorId) {
      maiorId = idAlarme;
    }

    alarmes.set(idAlarme, novoAlarme);

    if (containerAlarmesEl) {
      containerAlarmesEl.appendChild(novoAlarme.CriarDiv());
    }

    if (typeof novoAlarme.SetColorLooping === 'function') {
      novoAlarme.SetColorLooping();
    }

    await SalvarAlarmeNoBanco(novoAlarme);
  }

  // Mantém o contador estático da classe Alarme alinhado para futuros novos alarmes
  if (typeof Alarme._contadorAlarme === 'number' && maiorId >= Alarme._contadorAlarme) {
    Alarme._contadorAlarme = maiorId + 1;
  }
}