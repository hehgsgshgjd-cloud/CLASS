// ========== РАСПИСАНИЕ ==========
const lessons = [
    { time: '8:30', name: 'Математика' },
    { time: '9:20', name: 'Русский язык' },
    { time: '10:20', name: 'Физика' },
    { time: '11:20', name: 'История' },
    { time: '12:20', name: 'Английский' }
];

const lessonsList = document.getElementById('lessons-list');
lessons.forEach(lesson => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${lesson.time}</span><span>${lesson.name}</span>`;
    lessonsList.appendChild(li);
});

const weekDates = document.getElementById('week-dates');
const today = new Date();
const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
weekDates.textContent = `${dayNames[today.getDay()]}, ${today.toLocaleDateString('ru-RU')}`;

// ========== ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ ==========
const scheduleScreen = document.getElementById('schedule-screen');
const gameScreen = document.getElementById('game-screen');
const toGameBtn = document.getElementById('to-game-btn');
const toScheduleBtn = document.getElementById('to-schedule-btn');

toGameBtn.addEventListener('click', () => {
    scheduleScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    startGame();
});

toScheduleBtn.addEventListener('click', () => {
    gameScreen.style.display = 'none';
    scheduleScreen.style.display = 'block';
    stopGame();
});

// ========== ИГРА ДИНОЗАВРИК ==========
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

let gameRunning = false;
let animationId;
let score = 0;
let gameSpeed = 3;

const dino = {
    x: 30,
    y: 100,
    width: 30,
    height: 30,
    jumping: false,
    jumpVelocity: 0,
    gravity: 0.8,
    jumpPower: -12
};

let obstacles = [];
let obstacleTimer = 0;

function startGame() {
    if (gameRunning) return;
    gameRunning = true;
    score = 0;
    gameSpeed = 3;
    dino.y = 100;
    dino.jumping = false;
    obstacles = [];
    scoreEl.textContent = score;
    gameLoop();
}

function stopGame() {
    gameRunning = false;
    if (animationId) cancelAnimationFrame(animationId);
}

function jump() {
    if (!dino.jumping && gameRunning) {
        dino.jumping = true;
        dino.jumpVelocity = dino.jumpPower;
    }
}

canvas.addEventListener('click', jump);
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    jump();
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameScreen.style.display !== 'none') {
        e.preventDefault();
        jump();
    }
});

function update() {
    // Динозавр
    if (dino.jumping) {
        dino.jumpVelocity += dino.gravity;
        dino.y += dino.jumpVelocity;
        if (dino.y >= 100) {
            dino.y = 100;
            dino.jumping = false;
            dino.jumpVelocity = 0;
        }
    }

    // Препятствия
    obstacleTimer++;
    if (obstacleTimer > 60 + Math.random() * 60) {
        obstacles.push({
            x: canvas.width,
            y: 110,
            width: 20,
            height: 20
        });
        obstacleTimer = 0;
    }

    obstacles.forEach(obs => {
        obs.x -= gameSpeed;
    });

    obstacles = obstacles.filter(obs => obs.x + obs.width > 0);

    // Столкновение
    for (let obs of obstacles) {
        if (dino.x < obs.x + obs.width &&
            dino.x + dino.width > obs.x &&
            dino.y < obs.y + obs.height &&
            dino.y + dino.height > obs.y) {
            gameOver();
            return;
        }
    }

    // Счёт
    score++;
    if (score % 100 === 0) gameSpeed += 0.5;
    scoreEl.textContent = Math.floor(score / 10);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Земля
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 130, canvas.width, 20);

    // Динозавр
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(dino.x + 20, dino.y + 5, 5, 5);

    // Препятствия
    ctx.fillStyle = '#ef4444';
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    });
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

function gameOver() {
    gameRunning = false;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Игра окончена!', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '16px sans-serif';
    ctx.fillText('Нажми для рестарта', canvas.width / 2, canvas.height / 2 + 20);

    canvas.onclick = () => {
        canvas.onclick = jump;
        startGame();
    };
}

// Начальная отрисовка
draw();
