// ========== РАСПИСАНИЕ ==========
const lessons = [
    { time: '8:30', name: 'Математика' },
    { time: '9:20', name: 'Русский язык' },
    { time: '10:20', name: 'Физика' },
    { time: '11:20', name: 'История' },
    { time: '12:20', name: 'Английский' }
];

const lessonsList = document.getElementById('lessons-list');
lessons.forEach(l => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${l.time}</span><span>${l.name}</span>`;
    lessonsList.appendChild(li);
});

const weekDates = document.getElementById('week-dates');
const today = new Date();
const dayNames = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
weekDates.textContent = `${dayNames[today.getDay()]}, ${today.toLocaleDateString('ru-RU')}`;

// ========== НАВИГАЦИЯ ==========
const screens = {
    schedule: document.getElementById('schedule-screen'),
    menu: document.getElementById('games-menu-screen'),
    blockblast: document.getElementById('blockblast-screen'),
    dino: document.getElementById('dino-screen')
};

function showScreen(name) {
    Object.values(screens).forEach(s => s.style.display = 'none');
    screens[name].style.display = 'block';
    if (name === 'blockblast') initBlockBlast();
    if (name === 'dino') initDino();
    if (name !== 'dino') stopDino();
}

document.getElementById('to-games-btn').onclick = () => showScreen('menu');
document.getElementById('back-to-schedule-btn').onclick = () => showScreen('schedule');
document.getElementById('to-blockblast-btn').onclick = () => showScreen('blockblast');
document.getElementById('to-dino-btn').onclick = () => showScreen('dino');
document.getElementById('back-to-games-1').onclick = () => showScreen('menu');
document.getElementById('back-to-games-2').onclick = () => showScreen('menu');

// ========== BLOCK BLAST ==========
let bbGame = null;

function initBlockBlast() {
    if (bbGame && bbGame.running) return;
    const canvas = document.getElementById('bb-canvas');
    const ctx = canvas.getContext('2d');
    const SIZE = 8;
    const CELL = canvas.width / SIZE;
    const COLORS = ['#3b82f6','#ef4444','#10b981','#f59e0b','#8b5cf6','#ec4899'];

    const grid = Array(SIZE).fill(null).map(() => Array(SIZE).fill(null));
    let score = 0;
    let pieces = [];

    const SHAPES = [
        [[1]],
        [[1,1]],
        [[1],[1]],
        [[1,1,1]],
        [[1],[1],[1]],
        [[1,1],[1,1]],
        [[1,1,1],[1,1,1],[1,1,1]],
        [[1,0],[1,1]],
        [[0,1],[1,1]],
        [[1,1,1],[1,0,0]]
    ];

    function randomPiece() {
        const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        return { shape, color };
    }

    function drawGrid() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < SIZE; y++) {
            for (let x = 0; x < SIZE; x++) {
                ctx.fillStyle = grid[y][x] || '#e2e8f0';
                ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
            }
        }
    }

    function drawPieces() {
        const container = document.getElementById('pieces-container');
        container.innerHTML = '';
        pieces.forEach((p, idx) => {
            const box = document.createElement('div');
            box.className = 'piece-box';
            const pc = document.createElement('canvas');
            pc.width = 60; pc.height = 60;
            const pctx = pc.getContext('2d');
            const cs = 60 / Math.max(p.shape.length, p.shape[0].length);
            p.shape.forEach((row, y) => {
                row.forEach((v, x) => {
                    if (v) {
                        pctx.fillStyle = p.color;
                        pctx.fillRect(x * cs + 1, y * cs + 1, cs - 2, cs - 2);
                    }
                });
            });
            box.appendChild(pc);
            box.onclick = () => selectPiece(idx);
            container.appendChild(box);
        });
    }

    let selectedIdx = -1;
    function selectPiece(idx) {
        selectedIdx = idx;
        document.querySelectorAll('.piece-box').forEach((b, i) => {
            b.style.border = i === idx ? '2px solid #3b82f6' : '2px solid transparent';
        });
    }

    function canPlace(piece, gx, gy) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const nx = gx + x, ny = gy + y;
                    if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE) return false;
                    if (grid[ny][nx]) return false;
                }
            }
        }
        return true;
    }

    function placePiece(piece, gx, gy) {
        piece.shape.forEach((row, y) => {
            row.forEach((v, x) => {
                if (v) grid[gy + y][gx + x] = piece.color;
            });
        });
        // Очистка линий
        let cleared = 0;
        for (let y = SIZE - 1; y >= 0; y--) {
            if (grid[y].every(c => c)) {
                grid.splice(y, 1);
                grid.unshift(Array(SIZE).fill(null));
                cleared++;
                y++;
            }
        }
        for (let x = 0; x < SIZE; x++) {
            if (grid.every(row => row[x])) {
                for (let y = 0; y < SIZE; y++) grid[y][x] = null;
                cleared++;
            }
        }
        score += piece.shape.flat().filter(v=>v).length * 10 + cleared * 50;
        document.getElementById('bb-score').textContent = score;
    }

    canvas.onclick = (e) => {
        if (selectedIdx < 0) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        const gx = Math.floor(x / CELL);
        const gy = Math.floor(y / CELL);
        const piece = pieces[selectedIdx];
        if (canPlace(piece, gx - Math.floor(piece.shape[0].length/2), gy - Math.floor(piece.shape.length/2))) {
            placePiece(piece, gx - Math.floor(piece.shape[0].length/2), gy - Math.floor(piece.shape.length/2));
            pieces.splice(selectedIdx, 1);
            selectedIdx = -1;
            if (pieces.length === 0) {
                pieces = [randomPiece(), randomPiece(), randomPiece()];
            }
            drawGrid();
            drawPieces();
        }
    };

    bbGame = { running: true };
    pieces = [randomPiece(), randomPiece(), randomPiece()];
    drawGrid();
    drawPieces();
}

// ========== ДИНОЗАВРИК ==========
let dinoGame = null;

function initDino() {
    if (dinoGame && dinoGame.running) return;
    const canvas = document.getElementById('dino-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const dino = { x: 30, y: H - 50, w: 25, h: 30, vy: 0, jumping: false };
    const GRAVITY = 0.6, JUMP = -11;
    let obstacles = [];
    let score = 0, speed = 3, timer = 0;
    let running = true;

    function jump() {
        if (!dino.jumping && running) {
            dino.jumping = true;
            dino.vy = JUMP;
        } else if (!running) {
            initDino();
        }
    }

    canvas.onclick = jump;
    canvas.ontouchstart = (e) => { e.preventDefault(); jump(); };

    function loop() {
        if (!running) return;
        ctx.clearRect(0, 0, W, H);

        // Земля
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, H - 20, W, 20);

        // Дино
        if (dino.jumping) {
            dino.vy += GRAVITY;
            dino.y += dino.vy;
            if (dino.y >= H - 50) {
                dino.y = H - 50;
                dino.jumping = false;
                dino.vy = 0;
            }
        }
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(dino.x, dino.y, dino.w, dino.h);
        ctx.fillStyle = 'white';
        ctx.fillRect(dino.x + 16, dino.y + 6, 4, 4);

        // Препятствия
        timer++;
        if (timer > 50 + Math.random() * 60) {
            obstacles.push({ x: W, y: H - 40, w: 18, h: 20 });
            timer = 0;
        }
        obstacles.forEach(o => {
            o.x -= speed;
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(o.x, o.y, o.w, o.h);
        });
        obstacles = obstacles.filter(o => o.x + o.w > 0);

        // Столкновение
        for (let o of obstacles) {
            if (dino.x < o.x + o.w && dino.x + dino.w > o.x &&
                dino.y < o.y + o.h && dino.y + dino.h > o.y) {
                running = false;
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = 'white';
                ctx.font = 'bold 22px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Game Over', W/2, H/2 - 10);
                ctx.font = '14px sans-serif';
                ctx.fillText('Нажми для рестарта', W/2, H/2 + 15);
                return;
            }
        }

        score++;
        if (score % 200 === 0) speed += 0.3;
        document.getElementById('dino-score').textContent = Math.floor(score / 10);

        dinoGame = { running: true, loop, stop: () => running = false };
        requestAnimationFrame(loop);
    }

    dinoGame = { running: true, stop: () => running = false };
    loop();
}

function stopDino() {
    if (dinoGame) dinoGame.stop();
}
