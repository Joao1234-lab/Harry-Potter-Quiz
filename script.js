
const API_URL = "https://hp-api.onrender.com/api/characters";

const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const nextButton = document.getElementById("nextButton");

const questionNumber = document.getElementById("questionNumber");
const scoreDisplay = document.getElementById("score");
const progress = document.getElementById("progress");

const characterImage = document.getElementById("characterImage");
const questionTitle = document.getElementById("question");
const answersContainer = document.getElementById("answers");
const feedback = document.getElementById("feedback");

const finalMessage = document.getElementById("finalMessage");
const finalScore = document.getElementById("finalScore");

let personagens = [];
let perguntas = [];
let perguntaAtual = 0;
let pontuacao = 0;
let respondeu = false;

// Busca os personagens na API
async function buscarPersonagens() {
    startButton.disabled = true;
    startButton.textContent = "Carregando personagens...";

    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Erro ao acessar a API.");
        }

        const dados = await resposta.json();

        // Mantém personagens com nome e imagem
        personagens = dados.filter(personagem =>
            personagem.name &&
            personagem.image &&
            personagem.image.trim() !== ""
        );

        if (personagens.length < 4) {
            throw new Error("Não existem personagens suficientes.");
        }

        startButton.disabled = false;
        startButton.textContent = "Começar o Quiz";

    } catch (erro) {
        console.error(erro);

        startButton.textContent = "Tentar carregar novamente";
        startButton.disabled = false;

        feedback.textContent =
            "Não foi possível carregar os personagens. Verifique sua internet e tente novamente.";
    }
}

// Embaralha uma lista
function embaralhar(lista) {
    return [...lista].sort(() => Math.random() - 0.5);
}

// Cria as perguntas
function criarPerguntas() {
    const selecionados = embaralhar(personagens).slice(0, 10);

    perguntas = selecionados.map(personagem => {
        const alternativas = embaralhar([
            personagem,
            ...embaralhar(
                personagens.filter(p =>
                    p.name !== personagem.name
                )
            ).slice(0, 3)
        ]);

        return {
            personagem: personagem,
            alternativas: alternativas
        };
    });

    perguntaAtual = 0;
    pontuacao = 0;
}

// Inicia o jogo
function iniciarQuiz() {
    criarPerguntas();

    startScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");

    mostrarPergunta();
}

// Mostra a pergunta atual
function mostrarPergunta() {
    respondeu = false;

    const pergunta = perguntas[perguntaAtual];
    const personagem = pergunta.personagem;

    questionNumber.textContent =
        `Pergunta ${perguntaAtual + 1} de ${perguntas.length}`;

    scoreDisplay.textContent = `Pontos: ${pontuacao}`;

    progress.style.width =
        `${(perguntaAtual / perguntas.length) * 100}%`;

    characterImage.src = personagem.image;
    characterImage.alt = "Personagem misterioso";

    questionTitle.textContent =
        "Quem é este personagem de Harry Potter?";

    feedback.textContent = "";
    nextButton.classList.add("hidden");

    answersContainer.innerHTML = "";

    pergunta.alternativas.forEach(alternativa => {
        const button = document.createElement("button");

        button.classList.add("answer-button");
        button.textContent = alternativa.name;

        button.addEventListener("click", () => {
            verificarResposta(alternativa, button);
        });

        answersContainer.appendChild(button);
    });
}

// Verifica se a resposta está correta
function verificarResposta(alternativa, botaoSelecionado) {
    if (respondeu) return;

    respondeu = true;

    const correta = perguntas[perguntaAtual].personagem;

    const botoes = answersContainer.querySelectorAll("button");

    botoes.forEach(botao => {
        botao.disabled = true;

        if (botao.textContent === correta.name) {
            botao.classList.add("correct");
        }
    });

    if (alternativa.name === correta.name) {
        pontuacao += 10;
        feedback.textContent = "Muito bem! Resposta correta!";
        feedback.style.color = "#73d58b";
    } else {
        botaoSelecionado.classList.add("wrong");
        feedback.textContent =
            `Resposta incorreta! O personagem era ${correta.name}.`;

        feedback.style.color = "#ff7777";
    }

    scoreDisplay.textContent = `Pontos: ${pontuacao}`;

    nextButton.textContent =
        perguntaAtual === perguntas.length - 1
            ? "Ver resultado"
            : "Próxima pergunta";

    nextButton.classList.remove("hidden");
}

// Avança para a próxima pergunta
function proximaPergunta() {
    perguntaAtual++;

    if (perguntaAtual < perguntas.length) {
        mostrarPergunta();
    } else {
        mostrarResultado();
    }
}

// Mostra a pontuação final
function mostrarResultado() {
    quizScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    progress.style.width = "100%";

    finalScore.textContent =
        `${pontuacao} de ${perguntas.length * 10} pontos`;

    if (pontuacao >= 80) {
        finalMessage.textContent =
            "Excelente! Você conhece muito bem o mundo bruxo!";
    } else if (pontuacao >= 50) {
        finalMessage.textContent =
            "Muito bom! Você está no caminho para se tornar um grande bruxo!";
    } else {
        finalMessage.textContent =
            "Continue estudando magia e tente novamente!";
    }
}

// Eventos dos botões
startButton.addEventListener("click", () => {
    if (personagens.length >= 4) {
        iniciarQuiz();
    } else {
        buscarPersonagens();
    }
});

nextButton.addEventListener("click", proximaPergunta);

restartButton.addEventListener("click", iniciarQuiz);

// Carrega a API quando a página abre
buscarPersonagens();
