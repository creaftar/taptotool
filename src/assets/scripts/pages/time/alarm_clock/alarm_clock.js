import('./data.js');
import { GerarAlarmesSalvos } from './GerenciadorAlarmes.js';
import { StartRelogio } from './horario.js';
import { ExportarAlarmesJSON, ImportarAlarmesJSON } from './ExportImportAlarmes.js';

const btnExportar = document.getElementById('btn-exportar-alarmes');
const btnImportar = document.getElementById('btn-importar-alarmes');
const inputImportar = document.getElementById('input-importar-alarmes');

btnExportar?.addEventListener('click', () => {
  ExportarAlarmesJSON();
});

btnImportar?.addEventListener('click', () => {
  inputImportar?.click();
});

inputImportar?.addEventListener('change', async (evento) => {
  const arquivo = evento.target.files?.[0];
  if (!arquivo) return;

  try {
    await ImportarAlarmesJSON(arquivo, { substituir: true });
  } catch (erro) {
    console.error('Erro ao importar alarmes:', erro);
  } finally {
    // Permite selecionar o mesmo arquivo novamente depois
    evento.target.value = '';
  }
});

StartRelogio();

const FATOR_DE_ACELERACAO = 2.5;
const containerScrollHorizontal = document.getElementById('container-geracao-alarmes');

if (containerScrollHorizontal) {
    containerScrollHorizontal.addEventListener('wheel', (evento) => {
        evento.preventDefault(); 
        containerScrollHorizontal.scrollTo({
            left: containerScrollHorizontal.scrollLeft + (evento.deltaY * FATOR_DE_ACELERACAO),
            behavior: 'smooth' 
        });
    });
}

await GerarAlarmesSalvos();