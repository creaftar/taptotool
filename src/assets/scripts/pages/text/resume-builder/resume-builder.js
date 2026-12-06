const raiz = document.getElementById('cv-app');
const t = JSON.parse(raiz.dataset.i18n);

const inputNome = document.getElementById('cv-nome');
const inputCargo = document.getElementById('cv-cargo');
const inputEmail = document.getElementById('cv-email');
const inputTelefone = document.getElementById('cv-telefone');
const inputLocal = document.getElementById('cv-local');
const inputResumo = document.getElementById('cv-resumo');
const inputExperiencia = document.getElementById('cv-experiencia');
const inputFormacao = document.getElementById('cv-formacao');
const inputHabilidades = document.getElementById('cv-habilidades');

const preview = document.getElementById('cv-preview');
const btnGerar = document.getElementById('cv-gerar');
const btnImprimir = document.getElementById('cv-imprimir');

function atualizarPreview() {
  const nomeVal = inputNome.value.trim() || t.placeholder_nome;
  const cargoVal = inputCargo.value.trim() || t.placeholder_cargo;
  const emailVal = inputEmail.value.trim() || t.placeholder_email;
  const telefoneVal = inputTelefone.value.trim() || t.placeholder_telefone;
  const localVal = inputLocal.value.trim() || t.placeholder_local;
  const resumoVal = inputResumo.value.trim() || t.placeholder_resumo;
  const experienciaVal = inputExperiencia.value.trim() || t.placeholder_experiencia;
  const formacaoVal = inputFormacao.value.trim() || t.placeholder_formacao;
  const habilidadesVal = inputHabilidades.value.trim() || t.placeholder_habilidades;

  preview.textContent = '';

  const docHeader = document.createElement('div');
  docHeader.className = 'cv-doc-header';

  const hNome = document.createElement('h3');
  hNome.className = 'cv-doc-nome';
  hNome.textContent = nomeVal;
  docHeader.appendChild(hNome);

  const pCargo = document.createElement('p');
  pCargo.className = 'cv-doc-cargo';
  pCargo.textContent = cargoVal;
  docHeader.appendChild(pCargo);

  const divContatos = document.createElement('div');
  divContatos.className = 'cv-doc-contatos';

  const sEmail = document.createElement('span');
  sEmail.className = 'cv-doc-email';
  sEmail.textContent = emailVal;
  divContatos.appendChild(sEmail);

  const sTel = document.createElement('span');
  sTel.className = 'cv-doc-tel';
  sTel.textContent = telefoneVal;
  divContatos.appendChild(sTel);

  const sLoc = document.createElement('span');
  sLoc.className = 'cv-doc-loc';
  sLoc.textContent = localVal;
  divContatos.appendChild(sLoc);

  docHeader.appendChild(divContatos);
  preview.appendChild(docHeader);

  const secoes = [
    { titulo: t.rotulo_resumo, valor: resumoVal },
    { titulo: t.rotulo_experiencia, valor: experienciaVal },
    { titulo: t.rotulo_formacao, valor: formacaoVal },
    { titulo: t.rotulo_habilidades, valor: habilidadesVal }
  ];

  secoes.forEach(secao => {
    const divSec = document.createElement('div');
    divSec.className = 'cv-doc-section';

    const hSecTit = document.createElement('h4');
    hSecTit.className = 'cv-doc-sectitulo';
    hSecTit.textContent = secao.titulo;
    divSec.appendChild(hSecTit);

    const pSecVal = document.createElement('p');
    pSecVal.className = 'cv-doc-secval';
    pSecVal.style.whiteSpace = 'pre-wrap';
    pSecVal.textContent = secao.valor;
    divSec.appendChild(pSecVal);

    preview.appendChild(divSec);
  });
}

const campos = [
  inputNome, inputCargo, inputEmail, inputTelefone,
  inputLocal, inputResumo, inputExperiencia, inputFormacao, inputHabilidades
];

campos.forEach(campo => {
  campo.addEventListener('input', atualizarPreview);
});

btnGerar.addEventListener('click', () => {
  atualizarPreview();
});

btnImprimir.addEventListener('click', () => {
  window.print();
});

// ---- Tap to Tool: gadget de colar/copiar/apagar dos textareas (adicionado pelo Integrador; o visual vem de addons/copytext.css) ----
(() => {
  const iniciar = () => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const verificadores = [...document.querySelectorAll('.tt-area-wrap')].map((raiz) => {
      const area = raiz.querySelector('textarea'), colar = raiz.querySelector('[data-tt-paste]'), erro = raiz.querySelector('[data-tt-erro]');
      const botoes = [...raiz.querySelectorAll('[data-tt-icones] button')];
      if (!area || !colar) return null;
      let mostrandoErro = false, vazioAntes = null;
      const avisarErro = async () => {
        if (mostrandoErro || !erro) return;
        mostrandoErro = true;
        erro.style.opacity = '1'; erro.style.height = '15%'; erro.style.zIndex = '2';
        await espera(3000);
        erro.style.opacity = '0'; erro.style.height = '0%';
        await espera(900);
        erro.style.zIndex = '0'; mostrandoErro = false;
      };
      const icones = (visivel) => {
        let t = 50;
        botoes.forEach((b) => {
          t += t;
          setTimeout(() => {
            b.style.transform = visivel ? 'translateX(0%)' : 'translateX(100%)'; b.style.opacity = visivel ? '1' : '0';
            b.style.userSelect = visivel ? 'all' : 'none'; b.style.cursor = visivel ? 'pointer' : 'auto';
          }, t);
        });
      };
      const atualizar = () => {
        const vazio = area.value.length === 0;
        if (vazio === vazioAntes) return;
        vazioAntes = vazio;
        colar.style.visibility = vazio ? 'visible' : 'hidden';
        icones(!vazio);
      };
      const avisarMudanca = () => area.dispatchEvent(new Event('input', { bubbles: true }));
      colar.addEventListener('click', async () => {
        try { area.value = await navigator.clipboard.readText(); avisarMudanca(); } catch { avisarErro(); }
        atualizar();
      });
      raiz.querySelector('[data-tt-copiar]')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(area.value); } catch { avisarErro(); }
      });
      raiz.querySelector('[data-tt-apagar]')?.addEventListener('click', () => { area.value = ''; avisarMudanca(); atualizar(); });
      area.addEventListener('input', atualizar);
      atualizar();
      return atualizar;
    }).filter(Boolean);
    // O texto também muda por código (botões da própria ferramenta): confere de novo depois de qualquer clique
    document.addEventListener('click', () => setTimeout(() => verificadores.forEach((v) => v()), 0));
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', iniciar) : iniciar();
})();
