
"use strict";

const gradeCores = document.getElementById("grade-cores");
const botaoGerar = document.getElementById("botao-gerar");
const botaoTema = document.getElementById("botao-tema");
const mensagemStatus = document.getElementById("mensagem-status");

const seletorPrimeiraCor = document.getElementById("cor-primeira");
const seletorSegundaCor = document.getElementById("cor-segunda");

const valorContraste = document.getElementById("valor-contraste");

const classificacaoContraste = document.getElementById(
    "classificacao-contraste"
);

const indicadorContraste = document.getElementById(
    "indicador-contraste"
);

const iconeTema = document.getElementById("icone-tema");
const metaTema = document.querySelector('meta[name="theme-color"]');

const cores = [];

let temporizadorMensagem;

/* Geração de cores */

function gerarCodigoHexadecimal() {
    const numero = Math.floor(Math.random() * 16777216);

    return "#" + numero.toString(16).padStart(6, "0").toUpperCase();
}

function hexadecimalParaRgb(hex) {
    const valor = hex.replace("#", "");

    return {
        r: parseInt(valor.substring(0, 2), 16),
        g: parseInt(valor.substring(2, 4), 16),
        b: parseInt(valor.substring(4, 6), 16)
    };
}

function rgbParaHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const maior = Math.max(r, g, b);
    const menor = Math.min(r, g, b);

    let h = 0;
    let s = 0;

    const l = (maior + menor) / 2;

    if (maior !== menor) {
        const diferenca = maior - menor;

        s = l > 0.5
            ? diferenca / (2 - maior - menor)
            : diferenca / (maior + menor);

        switch (maior) {
            case r:
                h = (g - b) / diferenca + (g < b ? 6 : 0);
                break;

            case g:
                h = (b - r) / diferenca + 2;
                break;

            case b:
                h = (r - g) / diferenca + 4;
                break;
        }

        h /= 6;
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

function criarCor() {
    const hex = gerarCodigoHexadecimal();
    const rgb = hexadecimalParaRgb(hex);
    const hsl = rgbParaHsl(rgb.r, rgb.g, rgb.b);

    return {
        hex,
        rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
        hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
    };
}

/* Exibição da paleta */

function exibirPaleta() {
    gradeCores.innerHTML = "";

    cores.forEach((cor, indice) => {
        const cartao = document.createElement("article");

        cartao.className = "cor-card";

        cartao.innerHTML = `
            <div
                class="cor-amostra"
                style="--cor: ${cor.hex}"
                role="img"
                aria-label="Amostra da cor ${cor.hex}"
            ></div>

            <div class="cor-detalhes">
                <span class="cor-hex">${cor.hex}</span>

                <span class="cor-propriedade">
                    <strong>RGB</strong>
                    ${cor.rgb}
                </span>

                <span class="cor-propriedade">
                    <strong>HSL</strong>
                    ${cor.hsl}
                </span>

                <button
                    class="botao-copiar"
                    type="button"
                    data-indice="${indice}"
                    aria-label="Copiar código ${cor.hex}"
                >
                    Copiar HEX
                </button>
            </div>
        `;

        gradeCores.appendChild(cartao);
    });

    atualizarSeletores();
}

/* Seleção das cores para contraste */

function atualizarSeletores() {
    seletorPrimeiraCor.innerHTML = "";
    seletorSegundaCor.innerHTML = "";

    cores.forEach((cor, indice) => {
        const opcaoPrimeira = document.createElement("option");
        const opcaoSegunda = document.createElement("option");

        opcaoPrimeira.value = indice;
        opcaoSegunda.value = indice;

        opcaoPrimeira.textContent = `Cor ${indice + 1} — ${cor.hex}`;
        opcaoSegunda.textContent = `Cor ${indice + 1} — ${cor.hex}`;

        seletorPrimeiraCor.appendChild(opcaoPrimeira);
        seletorSegundaCor.appendChild(opcaoSegunda);
    });

    seletorPrimeiraCor.value = "0";
    seletorSegundaCor.value = "1";

    analisarContraste();
}

/* Análise de contraste */

function calcularLuminosidade(hex) {
    const rgb = hexadecimalParaRgb(hex);

    const canais = [rgb.r, rgb.g, rgb.b].map(valor => {
        const normalizado = valor / 255;

        return normalizado <= 0.04045
            ? normalizado / 12.92
            : Math.pow((normalizado + 0.055) / 1.055, 2.4);
    });

    return (
        0.2126 * canais[0] +
        0.7152 * canais[1] +
        0.0722 * canais[2]
    );
}

function calcularContraste(corA, corB) {
    const luminosidadeA = calcularLuminosidade(corA);
    const luminosidadeB = calcularLuminosidade(corB);

    const maisClara = Math.max(luminosidadeA, luminosidadeB);
    const maisEscura = Math.min(luminosidadeA, luminosidadeB);

    return (maisClara + 0.05) / (maisEscura + 0.05);
}

function analisarContraste() {
    const primeira = Number(seletorPrimeiraCor.value);
    const segunda = Number(seletorSegundaCor.value);

    if (
        !Number.isInteger(primeira) ||
        !Number.isInteger(segunda) ||
        !cores[primeira] ||
        !cores[segunda]
    ) {
        return;
    }

    const resultado = calcularContraste(
        cores[primeira].hex,
        cores[segunda].hex
    );

    const aprovado = resultado >= 4.5;

    valorContraste.textContent = `${resultado.toFixed(2)}:1`;

    indicadorContraste.className = aprovado
        ? "indicador-contraste aprovado"
        : "indicador-contraste reprovado";

    classificacaoContraste.textContent = aprovado
        ? "Adequado para textos comuns"
        : "Abaixo de 4,5:1 para textos comuns";
}

/* Mensagens */

function mostrarMensagem(mensagem) {
    mensagemStatus.textContent = mensagem;

    clearTimeout(temporizadorMensagem);

    temporizadorMensagem = setTimeout(() => {
        mensagemStatus.textContent = "";
    }, 3000);
}

/* Cópia dos códigos */

async function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(texto);
            return true;
        } catch (erro) {
            // Utiliza o método alternativo abaixo.
        }
    }

    const campoTemporario = document.createElement("textarea");

    campoTemporario.value = texto;
    campoTemporario.setAttribute("readonly", "");
    campoTemporario.style.position = "fixed";
    campoTemporario.style.opacity = "0";

    document.body.appendChild(campoTemporario);

    campoTemporario.select();
    campoTemporario.setSelectionRange(0, texto.length);

    let copiado = false;

    try {
        copiado = document.execCommand("copy");
    } catch (erro) {
        copiado = false;
    }

    campoTemporario.remove();

    return copiado;
}

gradeCores.addEventListener("click", async evento => {
    const botao = evento.target.closest(".botao-copiar");

    if (!botao) {
        return;
    }

    const indice = Number(botao.dataset.indice);
    const cor = cores[indice];

    if (!cor) {
        return;
    }

    const copiado = await copiarTexto(cor.hex);

    if (copiado) {
        mostrarMensagem(`Código ${cor.hex} copiado.`);
    } else {
        mostrarMensagem("Não foi possível copiar o código.");
    }
});

/* Nova paleta */

function gerarPaleta() {
    cores.length = 0;

    for (let indice = 0; indice < 5; indice++) {
        cores.push(criarCor());
    }

    exibirPaleta();

    mostrarMensagem("Uma nova paleta foi gerada.");
}

/* Tema claro e escuro */

function atualizarTema() {
    const temaClaroAtivo =
        document.documentElement.dataset.theme === "light";

    botaoTema.setAttribute(
        "aria-pressed",
        String(temaClaroAtivo)
    );

    botaoTema.setAttribute(
        "aria-label",
        temaClaroAtivo
            ? "Ativar tema escuro"
            : "Ativar tema claro"
    );

    iconeTema.textContent = temaClaroAtivo ? "☾" : "☀";

    if (metaTema) {
        metaTema.setAttribute(
            "content",
            temaClaroAtivo ? "#f5f7f8" : "#0b1014"
        );
    }
}

function alternarTema() {
    const temaAtual = document.documentElement.dataset.theme;

    document.documentElement.dataset.theme =
        temaAtual === "dark" ? "light" : "dark";

    atualizarTema();
}

/* Eventos */

botaoGerar.addEventListener("click", gerarPaleta);
botaoTema.addEventListener("click", alternarTema);

seletorPrimeiraCor.addEventListener(
    "change",
    analisarContraste
);

seletorSegundaCor.addEventListener(
    "change",
    analisarContraste
);

/* Inicialização */

atualizarTema();
gerarPaleta();
