let toggleThemeEl = document.getElementById("toggleTheme");
let htmlEl = document.documentElement;

toggleThemeEl.addEventListener('click', SetTheme);

function SetTheme(){
    if(localStorage.getItem('tema') == 'claro'){
        localStorage.setItem('tema', 'escuro');
        htmlEl.classList.remove('claro');
        htmlEl.classList.add('escuro');
    }
    else{
        localStorage.setItem('tema', 'claro');
        htmlEl.classList.remove('escuro');
        htmlEl.classList.add('claro');
    }
    ConfigTheme();
}

ConfigTheme();

/**
 * Função para definir o tema instantâneamente quando carregar a página e evitar FOUC (Flash of Unstyled Content)
 * @returns void
 */
function ConfigTheme() {
    // Seu sol personalizado corrigido para aparecer perfeitamente
    const iconeSol = '<svg width="21px" height="21px" viewBox="32 24 32 32" fill="currentColor"><path d="m 48.116786,55.661727 c -1.596584,-2.769238 -1.649584,-2.673017 1.472325,-2.673017 1.483963,0 2.698115,0.07764 2.698115,0.172538 0,0.296664 -2.393157,4.28574 -2.67601,4.460554 -0.147752,0.09132 -0.820245,-0.790718 -1.49443,-1.960075 z m -9.519853,-5.015901 c 0.844957,-3.095949 0.675726,-3.046952 2.871575,-0.83141 1.888812,1.905751 1.888812,1.905751 0.432901,2.381672 -3.793179,1.239945 -4.035025,1.126487 -3.304476,-1.550262 z m 20.285686,2.035575 c -0.412212,-0.142985 -1.346276,-0.41366 -2.075699,-0.6015 -1.32622,-0.341528 -1.32622,-0.341528 0.699729,-2.289345 1.114274,-1.071299 2.092388,-1.881378 2.17359,-1.800176 0.146705,0.146705 1.285951,4.343557 1.295775,4.773487 0.0067,0.292988 -1.141383,0.247762 -2.093395,-0.08247 z M 47.101652,49.55841 c -5.088762,-1.815206 -7.28194,-7.074438 -4.905672,-11.763779 3.874684,-7.646321 15.683869,-4.734238 15.575405,3.840814 -0.07035,5.561656 -5.657859,9.710742 -10.669733,7.922965 z M 35.498954,43.066301 c -2.648599,-1.591918 -2.698955,-1.349114 0.674529,-3.252423 1.723796,-0.97256 1.723796,-0.97256 1.723796,1.754173 0,1.499703 -0.10118,2.713846 -0.224843,2.698097 -0.123664,-0.01575 -1.101731,-0.555681 -2.173482,-1.199847 z m 25.482199,-1.302045 c 0,-3.104219 -0.03981,-3.080531 2.619801,-1.558989 2.631645,1.505545 2.634158,1.272165 -0.03029,2.815406 -2.781943,1.611296 -2.589513,1.704663 -2.589513,-1.256417 z M 39.276221,34.981107 c -0.07878,-0.236235 -0.410873,-1.407584 -0.737988,-2.602999 -0.687178,-2.511237 -0.760481,-2.453767 2.163783,-1.696428 2.810243,0.727809 2.799812,0.682858 0.652366,2.811216 -1.332651,1.320805 -1.979511,1.784034 -2.078161,1.488211 z m 18.247957,-1.48913 c -2.052801,-2.075433 -2.052918,-2.075135 1.139771,-2.857544 2.389687,-0.585623 2.458933,-0.552895 2.041786,0.965012 -0.174334,0.634371 -0.458697,1.726751 -0.631913,2.427511 -0.401252,1.623288 -0.418496,1.61967 -2.549644,-0.534979 z M 46.890996,29.90878 c 0,-0.542433 2.497809,-4.474703 2.745234,-4.321786 0.265389,0.164019 2.650996,4.16412 2.650996,4.445095 0,0.0949 -1.214152,0.172537 -2.698115,0.172537 -1.5749,0 -2.698115,-0.123159 -2.698115,-0.295846 z"/></svg>';

    // Mantido o seu ícone de lua original intacto
    const iconeLua = '<i class="fa-solid fa-moon"></i>';

    const toggleTheme = document.getElementById('toggleTheme');
    if (!toggleTheme) return;

    if (localStorage.getItem('tema') == "claro") {
        toggleTheme.innerHTML = iconeSol;
    } else if (localStorage.getItem('tema') == "escuro") {
        toggleTheme.innerHTML = iconeLua;
    } else {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            toggleTheme.innerHTML = iconeLua;
        } else {
            toggleTheme.innerHTML = iconeSol;
        }
    }
}