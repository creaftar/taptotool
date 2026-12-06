import('./pesquisar.js');
import('./definirDivAtiva.js');

let bloco0El = document.getElementById("bloco0");
let menuLateralEl = document.getElementById("container-opcaoAside");
let containerConteudoEl = document.getElementById("container-conteudo");
let cardElements = containerConteudoEl.querySelectorAll('.card');
let textIcons = menuLateralEl.querySelectorAll('.aside-text-icon');
var isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
var opcaoAtivaEl = menuLateralEl.querySelector("#opcaoAtiva");
let placeholderAsideEl = document.getElementById("placeholder-aside-container");
let pesquisarFerramentaInp = document.getElementById("pesquisar-ferramenta");
let lupaAsideEl = document.getElementById("lupa-aside");
let hrAside = menuLateralEl.querySelectorAll('.hr-aside');

// Função auxiliar para verificar se o menu está aberto (considerando que começa aberto com 250px)
function EstaAberto() {
    // Se a largura estiver vazia ou for 250px, consideramos aberto (já que ele inicia aberto)
    let largura = menuLateralEl.style.width;
    return largura === "" || largura === "250px";
}

// O botão hambúrguer alterna entre abrir e fechar
function AlternarMenu() {
    if (EstaAberto()) {
        FecharMenu();
    } else {
        AbrirMenu();
    }
}

// Vinculando os eventos aos botões de controle
bloco0El.addEventListener("click", AlternarMenu);
lupaAsideEl.addEventListener("click", FecharMenu);

function AbrirMenu(){
    if(isMobile){
        hrAside.forEach(hr => hr.style.visibility = "visible");
        menuLateralEl.style.visibility = "visible";    
    }
    menuLateralEl.style.width = "250px";
    placeholderAsideEl.style.width = "250px";
    DesabilitarCards();
    HabilitarTextIcons();
    pesquisarFerramentaInp.focus();
}

function FecharMenu(){
    menuLateralEl.style.width = "64px";
    placeholderAsideEl.style.width = "64px";
    containerConteudoEl.style.opacity = "1";
    HabilitarCards();
    DesabilitarTextIcons();
    if(isMobile){
        hrAside.forEach(hr => hr.style.visibility = "hidden");
        menuLateralEl.style.visibility = "hidden";
    }
}

function HabilitarTextIcons(){
    textIcons.forEach(textIcon => {
        textIcon.style.display = "block";
    });
    pesquisarFerramentaInp.style.display = "block";
}

function DesabilitarTextIcons(){
    textIcons.forEach(textIcon => {
        textIcon.style.display = "none";
    });
    pesquisarFerramentaInp.style.display = "none";
}

function HabilitarCards(){
    cardElements.forEach(card => {
        card.classList.remove("desativar-cliques");
    });
}

function DesabilitarCards(){
    cardElements.forEach(card => {
        card.classList.add("desativar-cliques");
    });
}