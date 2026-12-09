// Время начала уроков
const lessonTimes = [
    { start: '8:00', end: '8:45' },
    { start: '9:05', end: '9:50' },
    { start: '10:00', end: '10:45' },
    { start: '10:55', end: '11:40' },
    { start: '12:00', end: '12:45' },
    { start: '13:05', end: '13:50' },
    { start: '14:00', end: '14:45' }
];

// Расписание уроков на неделю (пн-сб)
const schedule = {
    1: [
        'Разговоры о важном',
        'Физкультура',
        'Физкультура',
        'Алгебра',
        'Русский язык',
        'История',
        'Биология'
    ],
    2: [
        'Физика',
        'Литература',
        'Геометрия',
        'Химия',
        'Иностранный язык',
        'География',
        'Музыка'
    ],
    3: [
        'Иностранный язык',
        'Русская словесность',
        'История',
        'Биология',
        'ОБЗР',
        'Алгебра',
        'Математическая логика'
    ],
    4: [
        'Химия',
        'География',
        'Русский язык',
        'Литература',
        'Физика',
        'Геометрия',
        'Вероятность и статистика'
    ],
    5: [
        'История',
        'Информатика',
        'Труды',
        'Иностранный язык',
        'Русский язык',
        'Алгебра'
    ],
    6: []  // Суббота — выходной
};

// Названия дней недели (короткие)
const dayNamesShort = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

// Текущая выбранная дата
let selectedDate = new Date();

// Функция для получения даты по смещению от текущей
function getDateByOffset(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date;
}

// Функция для форматирования даты
function formatDate(date) {
    const day = date.getDate();
    const month = date.toLocaleDateString('ru-RU', { month: 'short' });
    return `${day} ${month}`;
}

// Функция для рендера кнопок с датами
function renderWeekDates() {
    const weekDatesContainer = document.getElementById('week-dates');
    weekDatesContainer.innerHTML = '';
    
    // Показываем 7 дней: от -3 до +3 от текущего дня
    for (let i = -3; i <= 3; i++) {
        const date = getDateByOffset(i);
        const dayOfWeek = date.getDay();
        
        // Пропускаем воскресенье (0)
        if (dayOfWeek === 0) continue;
        
        const btn = document.createElement('button');
        btn.className = 'date-btn';
        btn.textContent = `${dayNamesShort[dayOfWeek]}, ${formatDate(date)}`;
        
        // Помечаем выходные (суббота = 6)
        if (dayOfWeek === 6) {
            btn.classList.add('weekend');
        }
        
        // Помечаем активную дату
        if (date.toDateString() === selectedDate.toDateString()) {
            btn.classList.add('active');
        }
        
        btn.addEventListener('click', () => {
            selectedDate = date;
            renderWeekDates();
            renderLessons();
        });
        
        weekDatesContainer.appendChild(btn);
    }
}

// Функция для рендера уроков
function renderLessons() {
    const dayOfWeek = selectedDate.getDay();
    const todayLessons = schedule[dayOfWeek] || [];
    
    const lessonsList = document.getElementById('lessons-list');
    lessonsList.innerHTML = '';
    
    if (todayLessons.length === 0) {
        lessonsList.innerHTML = '<li class="empty-day">В этот день уроков нет — можно отдохнуть! 🎉</li>';
    } else {
        todayLessons.forEach((lesson, index) => {
            const li = document.createElement('li');
            
            const lessonInfo = document.createElement('div');
            lessonInfo.className = 'lesson-info';
            
            const lessonName = document.createElement('div');
            lessonName.className = 'lesson-name';
            lessonName.textContent = lesson;
            
            const lessonTime = document.createElement('div');
            lessonTime.className = 'lesson-time';
            lessonTime.textContent = `${lessonTimes[index].start} - ${lessonTimes[index].end}`;
            
            lessonInfo.appendChild(lessonName);
            lessonInfo.appendChild(lessonTime);
            li.appendChild(lessonInfo);
            
            lessonsList.appendChild(li);
        });
    }
}

// Инициализация
renderWeekDates();
renderLessons();
// === ИГРА "НАЙДИ ПАРУ" ===

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval;
let isLocked = false;

const emojis = ['🎮', '🎯', '🎲', '🎨', '🎭', '🎪', '🎬', '🎸'];

function showGame() {
    document.getElementById('schedule-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    initGame();
}

function showSchedule() {
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('schedule-screen').classList.remove('hidden');
    clearInterval(timerInterval);
}

function initGame() {
    const gameBoard = document.getElementById('game-board');
    gameBoard.innerHTML = '';
    
    // Создаём пары эмодзи
    const gameEmojis = [...emojis, ...emojis];
    cards = shuffleArray(gameEmojis);
    
    // Создаём карточки
    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.index = index;
        card.dataset.emoji = emoji;
        card.addEventListener('click', flipCard);
        gameBoard.appendChild(card);
    });
    
    // Сброс статистики
    matchedPairs = 0;
    moves = 0;
    timer = 0;
    flippedCards = [];
    isLocked = false;
    
    updateStats();
    document.getElementById('win-message').classList.add('hidden');
    
    // Запуск таймера
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timer++;
        document.getElementById('timer').textContent = timer;
    }, 1000);
}

function flipCard() {
    if (isLocked) return;
    if (this.classList.contains('flipped')) return;
    if (this.classList.contains('matched')) return;
    
    this.classList.add('flipped');
    this.textContent = this.dataset.emoji;
    flippedCards.push(this);
    
    if (flippedCards.length === 2) {
        moves++;
        updateStats();
        checkMatch();
    }
}

function checkMatch() {
    isLocked = true;
    const [card1, card2] = flippedCards;
    
    if (card1.dataset.emoji === card2.dataset.emoji) {
        // Совпадение!
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            flippedCards = [];
            isLocked = false;
            
            if (matchedPairs === emojis.length) {
                gameWon();
            }
        }, 500);
    } else {
        // Не совпало
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.textContent = '';
            card2.textContent = '';
            flippedCards = [];
            isLocked = false;
        }, 1000);
    }
}

function gameWon() {
    clearInterval(timerInterval);
    document.getElementById('final-moves').textContent = moves;
    document.getElementById('final-time').textContent = timer;
    document.getElementById('win-message').classList.remove('hidden');
}

function restartGame() {
    initGame();
}

function updateStats() {
    document.getElementById('moves').textContent = moves;
}

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}
