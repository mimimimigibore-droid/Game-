let currentGame = null;
let gameInterval = null;

function openGame(gameName) {
    const modal = document.getElementById('game-modal');
    const container = document.getElementById('game-container');
    
    modal.style.display = 'block';
    
    switch(gameName) {
        case 'snake':
            loadSnakeGame(container);
            break;
        case 'tictactoe':
            loadTicTacToe(container);
            break;
        case 'memory':
            loadMemoryGame(container);
            break;
        case 'whack':
            loadWhackGame(container);
            break;
    }
}

function closeGame() {
    const modal = document.getElementById('game-modal');
    modal.style.display = 'none';
    
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
    
    const container = document.getElementById('game-container');
    container.innerHTML = '';
}

// Snake Game
function loadSnakeGame(container) {
    container.innerHTML = `
        <h2>🐍 Snake Game</h2>
        <div class="game-info">
            <span>Score: <span id="snake-score">0</span></span>
        </div>
        <canvas id="snake-canvas" class="game-canvas" width="400" height="400"></canvas>
        <div class="game-controls">
            <button onclick="startSnakeGame()">Start Game</button>
            <button onclick="resetSnakeGame()">Reset</button>
        </div>
        <p style="text-align: center; margin-top: 15px;">Use arrow keys to control the snake</p>
    `;
    
    initSnakeGame();
}

let snake = [];
let snakeDirection = 'right';
let snakeFood = {};
let snakeScore = 0;
let snakeCanvas, snakeCtx;

function initSnakeGame() {
    snakeCanvas = document.getElementById('snake-canvas');
    snakeCtx = snakeCanvas.getContext('2d');
    resetSnakeGame();
}

function resetSnakeGame() {
    if (gameInterval) clearInterval(gameInterval);
    
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    snakeDirection = 'right';
    snakeScore = 0;
    document.getElementById('snake-score').textContent = snakeScore;
    placeSnakeFood();
    drawSnakeGame();
}

function startSnakeGame() {
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(updateSnakeGame, 100);
}

function placeSnakeFood() {
    snakeFood = {
        x: Math.floor(Math.random() * 20),
        y: Math.floor(Math.random() * 20)
    };
}

function updateSnakeGame() {
    const head = {...snake[0]};
    
    switch(snakeDirection) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    
    // Check collision with walls
    if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) {
        alert('Game Over! Score: ' + snakeScore);
        resetSnakeGame();
        return;
    }
    
    // Check collision with self
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            alert('Game Over! Score: ' + snakeScore);
            resetSnakeGame();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Check if food eaten
    if (head.x === snakeFood.x && head.y === snakeFood.y) {
        snakeScore += 10;
        document.getElementById('snake-score').textContent = snakeScore;
        placeSnakeFood();
    } else {
        snake.pop();
    }
    
    drawSnakeGame();
}

function drawSnakeGame() {
    snakeCtx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    snakeCtx.fillRect(0, 0, 400, 400);
    
    // Draw snake
    snakeCtx.fillStyle = '#4ade80';
    for (let segment of snake) {
        snakeCtx.fillRect(segment.x * 20, segment.y * 20, 18, 18);
    }
    
    // Draw food
    snakeCtx.fillStyle = '#f87171';
    snakeCtx.fillRect(snakeFood.x * 20, snakeFood.y * 20, 18, 18);
}

document.addEventListener('keydown', (e) => {
    if (!snakeCanvas) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (snakeDirection !== 'down') snakeDirection = 'up';
            e.preventDefault();
            break;
        case 'ArrowDown':
            if (snakeDirection !== 'up') snakeDirection = 'down';
            e.preventDefault();
            break;
        case 'ArrowLeft':
            if (snakeDirection !== 'right') snakeDirection = 'left';
            e.preventDefault();
            break;
        case 'ArrowRight':
            if (snakeDirection !== 'left') snakeDirection = 'right';
            e.preventDefault();
            break;
    }
});

// Tic-Tac-Toe Game
function loadTicTacToe(container) {
    container.innerHTML = `
        <h2>⭕ Tic-Tac-Toe</h2>
        <div class="game-info">
            <span id="ttt-status">Player X's turn</span>
        </div>
        <div id="ttt-board" style="display: grid; grid-template-columns: repeat(3, 100px); gap: 5px; justify-content: center; margin: 20px 0;"></div>
        <div class="game-controls">
            <button onclick="resetTicTacToe()">New Game</button>
            <button onclick="toggleTTTAI()">Toggle AI: <span id="ai-status">OFF</span></button>
        </div>
    `;
    
    initTicTacToe();
}

let tttBoard = ['', '', '', '', '', '', '', '', ''];
let tttCurrentPlayer = 'X';
let tttGameActive = true;
let tttAIEnabled = false;

function initTicTacToe() {
    tttBoard = ['', '', '', '', '', '', '', '', ''];
    tttCurrentPlayer = 'X';
    tttGameActive = true;
    renderTTTBoard();
    updateTTTStatus();
}

function renderTTTBoard() {
    const board = document.getElementById('ttt-board');
    board.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.style.cssText = 'width: 100px; height: 100px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 3rem; cursor: pointer; border-radius: 10px; transition: background 0.2s;';
        cell.textContent = tttBoard[i];
        cell.onclick = () => makeTTTMove(i);
        cell.onmouseover = () => { if (!tttBoard[i]) cell.style.background = 'rgba(255,255,255,0.3)'; };
        cell.onmouseout = () => { if (!tttBoard[i]) cell.style.background = 'rgba(255,255,255,0.2)'; };
        board.appendChild(cell);
    }
}

function makeTTTMove(index) {
    if (!tttGameActive || tttBoard[index]) return;
    
    tttBoard[index] = tttCurrentPlayer;
    renderTTTBoard();
    
    if (checkTTTWin()) {
        document.getElementById('ttt-status').textContent = `Player ${tttCurrentPlayer} wins!`;
        tttGameActive = false;
        return;
    }
    
    if (tttBoard.every(cell => cell)) {
        document.getElementById('ttt-status').textContent = "It's a draw!";
        tttGameActive = false;
        return;
    }
    
    tttCurrentPlayer = tttCurrentPlayer === 'X' ? 'O' : 'X';
    updateTTTStatus();
    
    if (tttAIEnabled && tttCurrentPlayer === 'O' && tttGameActive) {
        setTimeout(makeTTTAIMove, 500);
    }
}

function makeTTTAIMove() {
    const emptyCells = tttBoard.map((cell, index) => cell === '' ? index : null).filter(i => i !== null);
    const randomMove = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    makeTTTMove(randomMove);
}

function checkTTTWin() {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (tttBoard[a] && tttBoard[a] === tttBoard[b] && tttBoard[a] === tttBoard[c]) {
            return true;
        }
    }
    return false;
}

function updateTTTStatus() {
    document.getElementById('ttt-status').textContent = `Player ${tttCurrentPlayer}'s turn`;
}

function resetTicTacToe() {
    initTicTacToe();
}

function toggleTTTAI() {
    tttAIEnabled = !tttAIEnabled;
    document.getElementById('ai-status').textContent = tttAIEnabled ? 'ON' : 'OFF';
}

// Memory Game
function loadMemoryGame(container) {
    container.innerHTML = `
        <h2>🧠 Memory Game</h2>
        <div class="game-info">
            <span>Moves: <span id="memory-moves">0</span></span>
            <span style="margin-left: 20px;">Pairs: <span id="memory-pairs">0</span>/8</span>
        </div>
        <div id="memory-board" style="display: grid; grid-template-columns: repeat(4, 80px); gap: 10px; justify-content: center; margin: 20px 0;"></div>
        <div class="game-controls">
            <button onclick="resetMemoryGame()">New Game</button>
        </div>
    `;
    
    initMemoryGame();
}

let memoryCards = [];
let memoryFlippedCards = [];
let memoryMoves = 0;
let memoryPairs = 0;
let memoryLocked = false;

const memoryEmojis = ['🎮', '🎲', '🎯', '🎪', '🎨', '🎭', '🎪', '🎵'];

function initMemoryGame() {
    memoryCards = [...memoryEmojis, ...memoryEmojis].sort(() => Math.random() - 0.5);
    memoryFlippedCards = [];
    memoryMoves = 0;
    memoryPairs = 0;
    memoryLocked = false;
    
    document.getElementById('memory-moves').textContent = memoryMoves;
    document.getElementById('memory-pairs').textContent = memoryPairs;
    
    renderMemoryBoard();
}

function renderMemoryBoard() {
    const board = document.getElementById('memory-board');
    board.innerHTML = '';
    
    memoryCards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.style.cssText = 'width: 80px; height: 80px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; cursor: pointer; border-radius: 10px; transition: transform 0.3s, background 0.3s;';
        card.dataset.index = index;
        card.dataset.emoji = emoji;
        card.onclick = () => flipMemoryCard(card);
        board.appendChild(card);
    });
}

function flipMemoryCard(card) {
    if (memoryLocked) return;
    if (memoryFlippedCards.includes(card)) return;
    if (card.textContent) return;
    
    card.textContent = card.dataset.emoji;
    card.style.background = 'rgba(255,255,255,0.4)';
    card.style.transform = 'rotateY(180deg)';
    memoryFlippedCards.push(card);
    
    if (memoryFlippedCards.length === 2) {
        memoryMoves++;
        document.getElementById('memory-moves').textContent = memoryMoves;
        
        const [card1, card2] = memoryFlippedCards;
        
        if (card1.dataset.emoji === card2.dataset.emoji) {
            memoryPairs++;
            document.getElementById('memory-pairs').textContent = memoryPairs;
            memoryFlippedCards = [];
            
            if (memoryPairs === 8) {
                setTimeout(() => alert(`Congratulations! You won in ${memoryMoves} moves!`), 300);
            }
        } else {
            memoryLocked = true;
            setTimeout(() => {
                card1.textContent = '';
                card2.textContent = '';
                card1.style.background = 'rgba(255,255,255,0.2)';
                card2.style.background = 'rgba(255,255,255,0.2)';
                card1.style.transform = 'rotateY(0deg)';
                card2.style.transform = 'rotateY(0deg)';
                memoryFlippedCards = [];
                memoryLocked = false;
            }, 1000);
        }
    }
}

function resetMemoryGame() {
    initMemoryGame();
}

// Whack-a-Mole Game
function loadWhackGame(container) {
    container.innerHTML = `
        <h2>🔨 Whack-a-Mole</h2>
        <div class="game-info">
            <span>Score: <span id="whack-score">0</span></span>
            <span style="margin-left: 20px;">Time: <span id="whack-time">30</span>s</span>
        </div>
        <div id="whack-board" style="display: grid; grid-template-columns: repeat(3, 100px); gap: 10px; justify-content: center; margin: 20px 0;"></div>
        <div class="game-controls">
            <button onclick="startWhackGame()">Start Game</button>
            <button onclick="resetWhackGame()">Reset</button>
        </div>
    `;
    
    initWhackGame();
}

let whackScore = 0;
let whackTime = 30;
let whackInterval = null;
let whackMoleInterval = null;
let whackGameActive = false;

function initWhackGame() {
    whackScore = 0;
    whackTime = 30;
    whackGameActive = false;
    
    document.getElementById('whack-score').textContent = whackScore;
    document.getElementById('whack-time').textContent = whackTime;
    
    renderWhackBoard();
}

function renderWhackBoard() {
    const board = document.getElementById('whack-board');
    board.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const hole = document.createElement('div');
        hole.style.cssText = 'width: 100px; height: 100px; background: rgba(139, 69, 19, 0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 3rem; cursor: pointer; border: 4px solid rgba(139, 69, 19, 0.8);';
        hole.dataset.index = i;
        hole.onclick = () => whackMole(hole);
        board.appendChild(hole);
    }
}

function startWhackGame() {
    if (whackGameActive) return;
    
    whackGameActive = true;
    whackScore = 0;
    whackTime = 30;
    
    document.getElementById('whack-score').textContent = whackScore;
    document.getElementById('whack-time').textContent = whackTime;
    
    whackInterval = setInterval(() => {
        whackTime--;
        document.getElementById('whack-time').textContent = whackTime;
        
        if (whackTime <= 0) {
            endWhackGame();
        }
    }, 1000);
    
    whackMoleInterval = setInterval(showMole, 800);
}

function showMole() {
    const holes = document.querySelectorAll('#whack-board div');
    holes.forEach(hole => {
        hole.textContent = '';
    });
    
    const randomHole = holes[Math.floor(Math.random() * holes.length)];
    randomHole.textContent = '🐹';
}

function whackMole(hole) {
    if (!whackGameActive) return;
    if (hole.textContent !== '🐹') return;
    
    whackScore += 10;
    document.getElementById('whack-score').textContent = whackScore;
    hole.textContent = '💥';
    
    setTimeout(() => {
        hole.textContent = '';
    }, 200);
}

function endWhackGame() {
    whackGameActive = false;
    clearInterval(whackInterval);
    clearInterval(whackMoleInterval);
    
    const holes = document.querySelectorAll('#whack-board div');
    holes.forEach(hole => {
        hole.textContent = '';
    });
    
    alert(`Game Over! Final Score: ${whackScore}`);
}

function resetWhackGame() {
    if (whackInterval) clearInterval(whackInterval);
    if (whackMoleInterval) clearInterval(whackMoleInterval);
    
    whackGameActive = false;
    initWhackGame();
}
