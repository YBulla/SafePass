
const API_URL = "https://safepass-1-6uau.onrender.com";

const campoSenha = document.getElementById("senha");
const botaoGerar = document.getElementById("gerar");
const botaoMostrar = document.getElementById("mostrar");
const botaoCopiar = document.getElementById("copiar");

const tamanho = document.getElementById("tamanho");
const valorTamanho = document.getElementById("valorTamanho");

const maiusculas = document.getElementById("maiusculas");
const minusculas = document.getElementById("minusculas");
const numeros = document.getElementById("numeros");
const simbolos = document.getElementById("simbolos");

const nivelForca = document.getElementById("nivelForca");
const progressoForca = document.getElementById("progressoForca");

const listaHistorico = document.getElementById("listaHistorico");
const botaoLimparHistorico = document.getElementById("limparHistorico");

let senhaVisivel = false;

tamanho.addEventListener("input", () => {
    valorTamanho.textContent = tamanho.value;
});

async function gerarSenha() {
    const configuracoes = {
        tamanho: Number(tamanho.value),
        maiusculas: maiusculas.checked,
        minusculas: minusculas.checked,
        numeros: numeros.checked,
        simbolos: simbolos.checked
    };

    if (!Object.values(configuracoes).slice(1).some(Boolean)) {
        alert("Selecione pelo menos um tipo de caractere.");
        return;
    }

    botaoGerar.disabled = true;
    botaoGerar.textContent = "Gerando...";

    try {
        const resposta = await fetch(API_URL + "/gerar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(configuracoes)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao gerar senha.");
        }

        campoSenha.value = dados.senha;
        senhaVisivel = true;
        campoSenha.type = "text";

        atualizarForca(dados.senha);
        adicionarHistorico(dados.senha);

    } catch (erro) {
        console.error("Erro SafePass:", erro);
        alert(
            "Não foi possível gerar a senha.\n\n" +
            "Detalhes: " + erro.message
        );
    } finally {
        botaoGerar.disabled = false;
        botaoGerar.textContent = "Gerar senha";
    }
}

function atualizarForca(senha) {
    let pontos = 0;

    if (senha.length >= 12) pontos++;
    if (/[A-Z]/.test(senha)) pontos++;
    if (/[a-z]/.test(senha)) pontos++;
    if (/[0-9]/.test(senha)) pontos++;
    if (/[^A-Za-z0-9]/.test(senha)) pontos++;

    if (pontos <= 2) {
        nivelForca.textContent = "Fraca";
        progressoForca.style.width = "25%";
    } else if (pontos <= 3) {
        nivelForca.textContent = "Média";
        progressoForca.style.width = "50%";
    } else if (pontos === 4) {
        nivelForca.textContent = "Forte";
        progressoForca.style.width = "75%";
    } else {
        nivelForca.textContent = "Muito forte";
        progressoForca.style.width = "100%";
    }
}

function adicionarHistorico(senha) {
    const item = document.createElement("li");
    item.textContent = senha;

    listaHistorico.prepend(item);

    while (listaHistorico.children.length > 10) {
        listaHistorico.removeChild(listaHistorico.lastChild);
    }
}

botaoMostrar.addEventListener("click", () => {
    senhaVisivel = !senhaVisivel;
    campoSenha.type = senhaVisivel ? "text" : "password";
});

botaoCopiar.addEventListener("click", async () => {
    if (!campoSenha.value) {
        alert("Gere uma senha primeiro.");
        return;
    }

    try {
        await navigator.clipboard.writeText(campoSenha.value);
        alert("Senha copiada!");
    } catch (erro) {
        alert("Não foi possível copiar a senha.");
    }
});

botaoLimparHistorico.addEventListener("click", () => {
    listaHistorico.innerHTML = "";
});

botaoGerar.addEventListener("click", gerarSenha);
