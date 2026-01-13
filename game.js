// Configuration du jeu
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

// Constantes du jeu
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms entre chaque frame

// Variables du jeu
let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop = null;
let isPaused = false;
let gameStarted = false;

// Initialisation
highScoreElement.textContent = highScore;

// Contrôles clavier
document.addEventListener('keydown', handleKeyPress);

function handleKeyPress(e) {
    if (!gameStarted) return;

    if (e.key === ' ') {
        togglePause();
        return;
    }

    if (isPaused) return;

    switch(e.key) {
        case 'ArrowUp':
            if (dy === 0) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy === 0) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx === 0) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx === 0) { dx = 1; dy = 0; }
            break;
    }
}

// Boutons
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);

function startGame() {
    // Toujours réinitialiser le jeu au démarrage
    resetGame();

    gameStarted = true;
    isPaused = false;
    startBtn.textContent = 'Recommencer';
    pauseBtn.disabled = false;

    if (!gameLoop) {
        gameLoop = setInterval(update, GAME_SPEED);
    }
}

function togglePause() {
    if (!gameStarted) return;

    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Reprendre' : 'Pause';
}

function resetGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    generateFood();
}

function update() {
    if (isPaused || !gameStarted) return;

    // Attendre que le joueur choisisse une direction avant de bouger
    if (dx === 0 && dy === 0) {
        draw();
        return;
    }

    // Déplacer le serpent
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Vérifier les collisions avec les murs
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Vérifier les collisions avec le corps
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    // Ajouter la nouvelle tête
    snake.unshift(head);

    // Vérifier si le serpent a mangé la nourriture
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();

        // Mettre à jour le meilleur score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        // Retirer la queue si pas de nourriture mangée
        snake.pop();
    }

    draw();
}

function draw() {
    // Effacer le canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dessiner la grille
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }

    // Dessiner la nourriture
    ctx.fillStyle = '#ff4757';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff4757';
    ctx.fillRect(
        food.x * GRID_SIZE + 2,
        food.y * GRID_SIZE + 2,
        GRID_SIZE - 4,
        GRID_SIZE - 4
    );
    ctx.shadowBlur = 0;

    // Dessiner le serpent
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Tête du serpent
            ctx.fillStyle = '#2ecc71';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#2ecc71';
        } else {
            // Corps du serpent
            ctx.fillStyle = '#27ae60';
            ctx.shadowBlur = 5;
            ctx.shadowColor = '#27ae60';
        }

        ctx.fillRect(
            segment.x * GRID_SIZE + 1,
            segment.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
    });
    ctx.shadowBlur = 0;
}

function generateFood() {
    let validPosition = false;

    while (!validPosition) {
        food = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };

        // Vérifier que la nourriture n'est pas sur le serpent
        validPosition = !snake.some(segment =>
            segment.x === food.x && segment.y === food.y
        );
    }
}

function gameOver() {
    clearInterval(gameLoop);
    gameLoop = null;
    gameStarted = false;
    pauseBtn.disabled = true;
    startBtn.textContent = 'Recommencer';

    // Message de game over
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 20);

    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);

    if (score === highScore && score > 0) {
        ctx.fillStyle = '#ffd700';
        ctx.fillText('Nouveau record!', canvas.width / 2, canvas.height / 2 + 50);
    }
}

// Dessiner l'écran initial
draw();
ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#fff';
ctx.font = 'bold 30px Arial';
ctx.textAlign = 'center';
ctx.fillText('Appuyez sur Démarrer', canvas.width / 2, canvas.height / 2);
