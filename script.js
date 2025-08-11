// Definição dos símbolos com seus nomes
const simbolos = [
    { nome: '🐯' },
    { nome: '💰' },
    { nome: '🍊' },
    { nome: '🎋' },
    { nome: '🍒' }
];

// Elementos da interface
const reels = Array.from({ length: 9 }, (_, i) => document.getElementById(`reel-${i}`));
const betButtons = document.querySelectorAll('.bet-button');
const customBetInput = document.getElementById('custom-bet');
const numRoundsInput = document.getElementById('num-rounds');
const startButton = document.getElementById('start-button');
const spinButton = document.getElementById('spin-button');
const stopButton = document.getElementById('stop-button'); // Novo botão
const muteButton = document.getElementById('mute-button');
const balanceDisplay = document.getElementById('balance');
const messageDisplay = document.getElementById('message');
const backgroundMusic = document.getElementById('background-music');
const winSound = document.getElementById('win-sound');

// Variáveis do jogo
let balance = 1000.00;
let currentBet = 1.00;
let roundsLeft = 0;
let isSpinning = false;
let isStopping = false; // Novo controle para parar as rodadas

// --- Controles de Áudio ---
function setupAudio() {
    backgroundMusic.volume = 0.1; // Volume baixo
    winSound.volume = 0.5; // Volume moderado
    backgroundMusic.play().catch(e => console.log("Erro ao tocar a música:", e));
}

function toggleMute() {
    backgroundMusic.muted = !backgroundMusic.muted;
    winSound.muted = !winSound.muted;
    muteButton.textContent = backgroundMusic.muted ? '🔇' : '🔊';
}

function playWinSound() {
    winSound.currentTime = 0;
    winSound.play();
}

// Função para obter um símbolo aleatório
function getSimboloAleatorio() {
    const randomIndex = Math.floor(Math.random() * simbolos.length);
    return simbolos[randomIndex].nome;
}

// Lógica de animação de alternância
let animationInterval;
function startAnimation() {
    reels.forEach(reel => reel.classList.add('blinking-icon'));
    animationInterval = setInterval(() => {
        reels.forEach(reel => reel.textContent = getSimboloAleatorio());
    }, 100);
}

function stopAnimation() {
    reels.forEach(reel => reel.classList.remove('blinking-icon'));
    clearInterval(animationInterval);
}

// Função principal para iniciar a rodada
function girar() {
    if (isSpinning || balance < currentBet) {
        messageDisplay.textContent = 'Saldo insuficiente ou jogo em andamento!';
        return;
    }

    // Se o botão de parar foi pressionado, encerra o jogo
    if (isStopping) {
        roundsLeft = 0;
        isStopping = false;
        spinButton.disabled = false;
        startButton.disabled = false;
        stopButton.disabled = true;
        messageDisplay.textContent = 'Rodadas paradas.';
        return;
    }

    isSpinning = true;
    spinButton.disabled = true;
    startButton.disabled = true;
    stopButton.disabled = false; // Habilita o botão de parar
    messageDisplay.textContent = '';
    messageDisplay.className = 'message';
    
    reels.forEach(reel => reel.classList.remove('winning-icon'));

    balance -= currentBet;
    balanceDisplay.textContent = balance.toFixed(2);

    startAnimation();

    setTimeout(() => {
        stopAnimation();
        const resultados = gerarResultado();
        exibirResultados(resultados);
        verificarVitoria(resultados);
        isSpinning = false;
        
        roundsLeft--;
        if (roundsLeft > 0) {
            setTimeout(girar, 1000);
        } else {
            spinButton.disabled = false;
            startButton.disabled = false;
            stopButton.disabled = true; // Desabilita o botão de parar quando as rodadas terminam
        }
    }, 3000);
}

// Lógica de geração de resultados
function gerarResultado() {
    const resultados = [];
    const isWin = Math.random() < 0.2; // 20% de chance de vitória

    if (isWin) {
        // Gera uma vitória com um símbolo aleatório
        const simboloVencedor = getSimboloAleatorio();
        for (let i = 0; i < 9; i++) {
            resultados.push(simboloVencedor);
        }
    } else {
        for (let i = 0; i < 9; i++) {
            resultados.push(getSimboloAleatorio());
        }
    }

    return resultados;
}

// Exibe os resultados
function exibirResultados(resultados) {
    reels.forEach((reel, index) => {
        reel.textContent = resultados[index];
    });
}

// Lógica de verificação de vitória com percentual de ganho
function verificarVitoria(resultados) {
    let vitoriasTotais = 0;
    
    const linhasDePagamento = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    linhasDePagamento.forEach(linha => {
        const [a, b, c] = linha;
        if (resultados[a] === resultados[b] && resultados[b] === resultados[c]) {
            const percentualGanho = Math.random() * (3.00 - 0.10) + 0.10; // 10% a 300%
            vitoriasTotais += currentBet * percentualGanho;

            reels[a].classList.add('winning-icon');
            reels[b].classList.add('winning-icon');
            reels[c].classList.add('winning-icon');
        }
    });

    if (vitoriasTotais > 0) {
        balance += vitoriasTotais;
        balanceDisplay.textContent = balance.toFixed(2);
        messageDisplay.textContent = `Vitória! Você ganhou R$${vitoriasTotais.toFixed(2)}!`;
        messageDisplay.classList.add('win');
        playWinSound();

        if (Math.random() < 0.1) {
            messageDisplay.textContent += ' RODADA BÔNUS!';
            roundsLeft += 1;
        }
    } else {
        messageDisplay.textContent = 'Não foi dessa vez.';
        messageDisplay.classList.add('lose');
    }
}

// Event Listeners para os botões de aposta
betButtons.forEach(button => {
    button.addEventListener('click', () => {
        betButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentBet = parseFloat(button.dataset.bet);
        customBetInput.value = '';
    });
});

customBetInput.addEventListener('input', () => {
    betButtons.forEach(btn => btn.classList.remove('active'));
    currentBet = parseFloat(customBetInput.value) || 0;
});

// Event Listener para o botão Iniciar
startButton.addEventListener('click', () => {
    roundsLeft = parseInt(numRoundsInput.value) || 1;
    girar();
});

// Evento para o botão de Girar (para girar uma única rodada)
spinButton.addEventListener('click', () => {
    roundsLeft = 1;
    girar();
});

// Novo Event Listener para o botão Parar
stopButton.addEventListener('click', () => {
    isStopping = true;
});

// Evento para o botão de Mute
muteButton.addEventListener('click', toggleMute);

// Inicializa a tela com símbolos aleatórios e o áudio
exibirResultados(Array.from({ length: 9 }, () => getSimboloAleatorio()));
betButtons[0].classList.add('active'); // Botão de R$1,00 inicia ativo

document.addEventListener('click', setupAudio, { once: true });