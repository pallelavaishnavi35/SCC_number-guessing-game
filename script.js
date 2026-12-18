
const level = document.getElementById("level");
const attemptsDisplay = document.getElementById("attempts");
const scoreDisplay = document.getElementById("score");
const bestScoreDisplay = document.getElementById("bestScore");
const guessInput = document.getElementById("guessInput");
const submitBtn = document.getElementById("submitBtn");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const message = document.getElementById("message");
const previousGuesses = document.getElementById("previousGuesses");
const progressBar = document.getElementById("progressBar");
const rangeText = document.getElementById("rangeText");
const themeBtn = document.getElementById("themeBtn");

const difficulties = {
    easy: { max: 50, attempts: 10 },
    medium: { max: 100, attempts: 7 },
    hard: { max: 500, attempts: 5 }
};

let secretNumber = 0;
let maxAttempts = 7;
let attempts = 7;
let score = 0;
let guesses = [];
let gameActive = false;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;
bestScoreDisplay.textContent = bestScore;

// Sound effects
function playSound(frequency) {
    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.frequency.value = frequency;
        gain.gain.value = 0.1;

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.2);
        oscillator.onended = () => audio.close();
    } catch (error) {
        console.log("Sound is unavailable.");
    }
}

// Start game
function startGame() {
    const selected = difficulties[level.value];

    secretNumber = Math.floor(Math.random() * selected.max) + 1;

    maxAttempts = selected.attempts;
    attempts = maxAttempts;
    score = 0;
    guesses = [];

    gameActive = true;

    attemptsDisplay.textContent = attempts;
    scoreDisplay.textContent = score;

    guessInput.disabled = false;
    submitBtn.disabled = false;
    level.disabled = true;

    guessInput.value = "";
    guessInput.min = 1;
    guessInput.max = selected.max;

    previousGuesses.textContent = "No guesses yet";

    rangeText.textContent =
        `Enter a number between 1 and ${selected.max}`;

    message.textContent = "Good luck! Make your first guess.";

    progressBar.style.width = "100%";

    startBtn.disabled = true;
    startBtn.textContent = "Game Started";

    guessInput.focus();
}

// Update attempts progress
function updateProgress() {
    const percentage = (attempts / maxAttempts) * 100;

    progressBar.style.width = percentage + "%";

    if (percentage <= 30) {
        progressBar.style.background = "#ff4757";
    } else {
        progressBar.style.background =
            "linear-gradient(90deg, #31d6a0, #5b65e8)";
    }
}

// Submit guess
function checkGuess() {

    if (!gameActive) return;

    const guess = Number(guessInput.value);

    if (
        guessInput.value.trim() === "" ||
        !Number.isInteger(guess)
    ) {
        message.textContent = "⚠️ Please enter a valid whole number!";
        return;
    }

    const maxNumber = difficulties[level.value].max;

    if (guess < 1 || guess > maxNumber) {
        message.textContent =
            `⚠️ Enter a number between 1 and ${maxNumber}.`;
        return;
    }

    if (guesses.includes(guess)) {
        message.textContent = "⚠️ You already guessed this number!";
        return;
    }

    guesses.push(guess);
    attempts--;

    attemptsDisplay.textContent = attempts;

    previousGuesses.textContent = guesses.join(" , ");

    updateProgress();

    // Correct guess
    if (guess === secretNumber) {

        score = 100 + (attempts * 20);

        scoreDisplay.textContent = score;

        message.textContent =
            `🎉 Congratulations! You guessed ${secretNumber} correctly!`;

        playSound(800);

        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem("bestScore", bestScore);
            bestScoreDisplay.textContent = bestScore;
        }

        endGame();

        return;
    }

    playSound(300);

    // Hint system
    if (guess > secretNumber) {
        message.textContent = "📉 Too High! Try a smaller number.";
    } else {
        message.textContent = "📈 Too Low! Try a bigger number.";
    }

    // Game over
    if (attempts === 0) {

        message.textContent =
            `😢 Game Over! The correct number was ${secretNumber}.`;

        endGame();

        return;
    }

    guessInput.value = "";
    guessInput.focus();
}

// End game
function endGame() {
    gameActive = false;

    guessInput.disabled = true;
    submitBtn.disabled = true;
    level.disabled = false;

    startBtn.disabled = false;
    startBtn.textContent = "Play Again";
}

// Restart game
function restartGame() {
    gameActive = false;

    guessInput.disabled = true;
    submitBtn.disabled = true;

    level.disabled = false;

    attempts = difficulties[level.value].attempts;
    maxAttempts = attempts;

    attemptsDisplay.textContent = attempts;
    scoreDisplay.textContent = "0";

    guessInput.value = "";

    previousGuesses.textContent = "No guesses yet";

    message.textContent = "Click Start Game to begin!";

    rangeText.textContent =
        `Enter a number between 1 and ${difficulties[level.value].max}`;

    progressBar.style.width = "100%";
    progressBar.style.background =
        "linear-gradient(90deg, #31d6a0, #5b65e8)";

    startBtn.disabled = false;
    startBtn.textContent = "Start Game";
}

// Change difficulty
level.addEventListener("change", function () {
    const selected = difficulties[level.value];

    attempts = selected.attempts;

    attemptsDisplay.textContent = attempts;

    rangeText.textContent =
        `Enter a number between 1 and ${selected.max}`;
});

// Theme toggle
themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        themeBtn.textContent = "☀️";
    } else {
        themeBtn.textContent = "🌙";
    }
});

// Button events
startBtn.addEventListener("click", startGame);

submitBtn.addEventListener("click", checkGuess);

restartBtn.addEventListener("click", restartGame);

// Enter key support
guessInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        checkGuess();
    }
});
