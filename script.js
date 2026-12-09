// ========== РАСПИСАНИЕ ==========
const lessonTimes = ['8:00', '9:05', '10:00', '10:55', '12:00', '13:05', '14:00'];

const scheduleData = {
    'Пн': [
        { time: '8:00', name: 'Разговор о важном' },
        { time: '9:05', name: 'Физра' },
        { time: '10:00', name: 'Физра' },
        { time: '10:55', name: 'Алгебра' },
        { time: '12:00', name: 'Русский язык' },
        { time: '13:05', name: 'История' },
        { time: '14:00', name: 'Биология' }
    ],
    'Вт': [
        { time: '8:00', name: 'Физика' },
        { time: '9:05', name: 'Литература' },
        { time: '10:00', name: 'Геометрия' },
        { time: '10:55', name: 'Химия' },
        { time: '12:00', name: 'Английский язык' },
        { time: '13:05', name: 'География' },
        { time: '14:00', name: 'Музыка' }
    ],
    'Ср': [
        { time: '8:00', name: 'Английский язык' },
        { time: '9:05', name: 'Русская словесность' },
        { time: '10:00', name: 'История' },
        { time: '10:55', name: 'Биология' },
        { time: '12:00', name: 'ОБЗР' },
        { time: '13:05', name: 'Алгебра' },
        { time: '14:00', name: 'Мат. логика' }
    ],
    'Чт': [
        { time: '8:00', name: 'Химия' },
        { time: '9:05', name: 'География' },
        { time: '10:00', name: 'Русский язык' },
        { time: '10:55', name: 'Литература' },
        { time: '12:00', name: 'Физика' },
        { time: '13:05', name: 'Геометрия' },
        { time: '14:00', name: 'Вероятность и статистика' }
    ],
    'Пт': [
        { time: '8:00', name: 'История' },
        { time: '9:05', name: 'Информатика' },
        { time: '10:00', name: 'Труды' },
        { time: '10:55', name: 'Английский язык' },
        { time: '12:00', name: 'Русский язык' },
        { time: '13:05', name: 'Алгебра' }
    ],
    'Сб': []
};

const dayNames = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const dayNamesFull = {
    'Пн': 'Понедельник',
    'Вт': 'Вторник',
    'Ср': 'Среда',
    'Чт': 'Четверг',
    'Пт': 'Пятница',
    'Сб': 'Суббота'
};

let weekOffset = 0;
const lessonsList = document.getElementById('lessons-list');

function getMonday(d) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
}

function formatDate(date) {
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function renderSchedule() {
    lessonsList.innerHTML = '';
    const monday = getMonday(new Date());
    monday.setDate(monday.getDate() + weekOffset * 7);
    
    const today = new Date();
    const todayDay = dayNames[today.getDay()];
    
    const weekDays = ['Пн','Вт','Ср','Чт','Пт','Сб'];
    
    weekDays.forEach(day => {
        const daySection = document.createElement('div');
        daySection.className = 'day-section';
        
        const isToday = day === todayDay && weekOffset === 0;
        
        const header = document.createElement('div');
        header.className = 'day-header' + (isToday ? ' today' : '');
        header.textContent = `${dayNamesFull[day]} ${isToday ? '(сегодня)' : ''}`;
        daySection.appendChild(header);
        
        const lessons = scheduleData[day] || [];
        if (lessons.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'no-lessons';
            empty.textContent = 'Выходной 🎉';
            daySection.appendChild(empty);
        } else {
            const ul = document.createElement('ul');
            ul.className = 'day-lessons';
            lessons.forEach((l, i) => {
                const li = document.createElement('li');
                li.innerHTML = `<span><b>${i+1}.</b> ${l.time}</span><span>${l.name}</span>`;
                ul.appendChild(li);
            });
            daySection.appendChild(ul);
        }
        
        lessonsList.appendChild(daySection);
    });
    
    const weekEnd = new Date(monday);
    weekEnd.setDate(weekEnd.getDate() + 5);
    document.getElementById('current-week-label').textContent = 
        `${formatDate(monday)} — ${formatDate(weekEnd)}`;
}

document.getElementById('prev-week').onclick = () => { weekOffset--; renderSchedule(); };
document.getElementById('next-week').onclick = () => { weekOffset++; renderSchedule(); };

renderSchedule();

// ========== НАВИГАЦИЯ ==========
const screens = {
    schedule: document.getElementById('schedule-screen'),
    menu: document.getElementById('games-menu-screen'),
    blockblast: document.getElementById('blockblast-screen'),
    dino: document.getElementById('dino-screen')
};

let currentGame = null;

function showScreen(name) {
    if (currentGame === 'dino') stopDino();
    if (currentGame === 'blockblast') resetBlockBlast();

    Object.values(screens).forEach(s => s.style.display = 'none');
    screens[name].style.display = 'block';
    currentGame = name;

    if (name === 'blockblast') setTimeout(initBlockBlast, 50);
    if (name === 'dino') setTimeout(initDino, 50);
}

document.getElementById('to-games-btn').onclick = () => showScreen('menu');
document.getElementById('back-to-schedule-btn').onclick = () => showScreen('schedule');
document.getElementById('to-blockblast-btn').onclick = () => showScreen('blockblast');
document.getElementById('to-dino-btn').onclick = () => showScreen('dino');
document.getElementById('back-to-games-1').onclick = () => showScreen('menu');
document.getElementById('back-to-games-2').onclick = () => showScreen('menu');

// ========== BLOCK BLAST ==========
let bbState = null;
let bbAnimFrame = null;

function resetBlockBlast() {
    if (bbAnimFrame) cancelAnimationFrame(bbAnimFrame);
    bbState = null;
    const container = document.getElementById('pieces-container');
    if (container) container.innerHTML = '';
}

function initBlockBlast() {
    resetBlockBlast();

    const canvas = document.getElementById('bb-canvas');
    const ctx = canvas.getContext('2d');
    const SIZE = 8;
    const CELL = canvas.width / SIZE;
    const COLORS = ['#3b82f6','#ef4444','#10b981','#f59e0b','#8b5cf6','#ec4899'];

    const grid = Array(SIZE).fill(null).map(() => Array(SIZE).fill(null));
    let score = 0;
    let pieces = [];
    let selectedIdx = -1;
    let gameOver = false;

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
        [[1,1,1],[1,0,0]],
        [[1,1],[1,0]],
        [[1,1,1,1]]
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
                ctx.fillStyle = '#f1f5f9';
                ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
            }
        }
        for (let y = 0; y < SIZE; y++) {
            for (let x = 0; x < SIZE; x++) {
                if (grid[y][x]) {
                    ctx.fillStyle = grid[y][x];
                    ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
                    ctx.fillStyle = 'rgba(255,255,255,0.3)';
                    ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, 4);
                }
            }
        }
    }

    function drawPieces() {
        const container = document.getElementById('pieces-container');
        container.innerHTML = '';
        pieces.forEach((p, idx) => {
            const box = document.createElement('div');
            box.className = 'piece-box';
            if (idx === selectedIdx) box.style.border = '2px solid #3b82f6';
            const pc = document.createElement('canvas');
            pc.width = 60; pc.height = 60;
            const pctx = pc.getContext('2d');
            const cs = 60 / Math.max(p.shape.length, p.shape[0].length);
            const offsetX = (60 - p.shape[0].length * cs) / 2;
            const offsetY = (60 - p.shape.length * cs) / 2;
            p.shape.forEach((row, y) => {
                row.forEach((v, x) => {
                    if (v) {
                        pctx.fillStyle = p.color;
                        pctx.fillRect(offsetX + x * cs + 1, offsetY + y * cs + 1, cs - 2, cs - 2);
                        pctx.fillStyle = 'rgba(255,255,255,0.3)';
                        pctx.fillRect(offsetX + x * cs + 1, offsetY + y * cs + 1, cs - 2, 3);
                    }
                });
            });
            box.appendChild(pc);
            box.onclick = () => {
                if (gameOver) return;
                selectedIdx = idx;
                drawPieces();
            };
            container.appendChild(box);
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
        score += piece.shape.flat().filter(v => v).length * 10 + cleared * 50;
        document.getElementById('bb-score').textContent = score;
    }

    function checkGameOver() {
        for (let p of pieces) {
            for (let y = 0; y < SIZE; y++) {
                for (let x = 0; x < SIZE; x++) {
                    if (canPlace(p, x, y)) return false;
                }
            }
        }
        return true;
    }

    canvas.onclick = (e) => {
        if (selectedIdx < 0 || gameOver) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        const gx = Math.floor(x / CELL);
        const gy = Math.floor(y / CELL);
        const piece = pieces[selectedIdx];
        const px = gx - Math.floor(piece.shape[0].length / 2);
        const py = gy - Math.floor(piece.shape.length / 2);

        if (canPlace(piece, px, py)) {
            placePiece(piece, px, py);
            pieces.splice(selectedIdx, 1);
            selectedIdx = -1;
            if (pieces.length === 0) {
                pieces = [randomPiece(), randomPiece(), randomPiece()];
            }
            drawGrid();
            drawPieces();
            if (checkGameOver()) {
                gameOver = true;
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = 'white';
                ctx.font = 'bold 24px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Игра окончена!', canvas.width / 2, canvas.height / 2 - 10);
                ctx.font = '16px sans-serif';
                ctx.fillText('Счёт: ' + score, canvas.width / 2, canvas.height / 2 + 20);
            }
        }
    };

    bbState = { running: true };
    pieces = [randomPiece(), randomPiece(), randomPiece()];
    drawGrid();
    drawPieces();
}

// ========== ДИНОЗАВРИК ==========
let dinoState = null;
let dinoAnimFrame = null;

function stopDino() {
    if (dinoState) dinoState.running = false;
    if (dinoAnimFrame) cancelAnimationFrame(dinoAnimFrame);
    dinoState = null;
}

function initDino() {
    stopDino();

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

        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(0, 0, W, H - 20);

        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, H - 20, W, 20);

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
        ctx.fillRect(dino.x + 16, dino.y + 6, 5, 5);
        ctx.fillStyle = 'black';
        ctx.fillRect(dino.x + 18, dino.y + 7, 3, 3);

        timer++;
        if (timer > 50 + Math.random() * 60) {
            const h = 15 + Math.random() * 15;
            obstacles.push({ x: W, y: H - 20 - h, w: 16, h: h });
            timer = 0;
        }
        obstacles.forEach(o => {
            o.x -= speed;
            ctx.fillStyle = '#10b981';
            ctx.fillRect(o.x, o.y, o.w, o.h);
            ctx.fillStyle = '#059669';
            ctx.fillRect(o.x + 2, o.y + 2, 4, o.h - 4);
        });
        obstacles = obstacles.filter(o => o.x + o.w > 0);

        for (let o of obstacles) {
            if (dino.x < o.x + o.w - 3 && dino.x + dino.w > o.x + 3 &&
                dino.y < o.y + o.h && dino.y + dino.h > o.y) {
                running = false;
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = 'white';
                ctx.font = 'bold 22px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Game Over!', W/2, H/2 - 10);
                ctx.font = '14px sans-serif';
                ctx.fillText('Нажми для рестарта', W/2, H/2 + 15);
                return;
            }
        }

        score++;
        if (score % 200 === 0) speed += 0.3;
        document.getElementById('dino-score').textContent = Math.floor(score / 10);

        dinoAnimFrame = requestAnimationFrame(loop);
    }

    dinoState = { running: true };
    loop();
}
