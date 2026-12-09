// ========== ДАННЫЕ ==========
const scheduleData = {
    'Пн': [
        { time: '8:00', name: 'Разговор о важном', icon: '🇷🇺' },
        { time: '9:05', name: 'Физра', icon: '🏃' },
        { time: '10:00', name: 'Физра', icon: '🏃' },
        { time: '10:55', name: 'Алгебра', icon: '🧮' },
        { time: '12:00', name: 'Русский язык', icon: '📖' },
        { time: '13:05', name: 'История', icon: '🏛️' },
        { time: '14:00', name: 'Биология', icon: '🧬' }
    ],
    'Вт': [
        { time: '8:00', name: 'Физика', icon: '⚛️' },
        { time: '9:05', name: 'Литература', icon: '📚' },
        { time: '10:00', name: 'Геометрия', icon: '📐' },
        { time: '10:55', name: 'Химия', icon: '⚗️' },
        { time: '12:00', name: 'Английский язык', icon: '🇬🇧' },
        { time: '13:05', name: 'География', icon: '🌍' },
        { time: '14:00', name: 'Музыка', icon: '🎵' }
    ],
    'Ср': [
        { time: '8:00', name: 'Английский язык', icon: '🇬🇧' },
        { time: '9:05', name: 'Русская словесность', icon: '📖' },
        { time: '10:00', name: 'История', icon: '🏛️' },
        { time: '10:55', name: 'Биология', icon: '🧬' },
        { time: '12:00', name: 'ОБЗР', icon: '🛡️' },
        { time: '13:05', name: 'Алгебра', icon: '🧮' },
        { time: '14:00', name: 'Мат. логика', icon: '🔢' }
    ],
    'Чт': [
        { time: '8:00', name: 'Химия', icon: '⚗️' },
        { time: '9:05', name: 'География', icon: '🌍' },
        { time: '10:00', name: 'Русский язык', icon: '📖' },
        { time: '10:55', name: 'Литература', icon: '📚' },
        { time: '12:00', name: 'Физика', icon: '⚛️' },
        { time: '13:05', name: 'Геометрия', icon: '📐' },
        { time: '14:00', name: 'Вероятность и статистика', icon: '📊' }
    ],
    'Пт': [
        { time: '8:00', name: 'История', icon: '🏛️' },
        { time: '9:05', name: 'Информатика', icon: '💻' },
        { time: '10:00', name: 'Труды', icon: '🔨' },
        { time: '10:55', name: 'Английский язык', icon: '🇬🇧' },
        { time: '12:00', name: 'Русский язык', icon: '📖' },
        { time: '13:05', name: 'Алгебра', icon: '🧮' }
    ],
    'Сб': []
};

const dayNames = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const dayNamesFull = {
    'Пн': 'Понедельник', 'Вт': 'Вторник', 'Ср': 'Среда',
    'Чт': 'Четверг', 'Пт': 'Пятница', 'Сб': 'Суббота'
};

// ========== ТЕМА ==========
const themeBtn = document.getElementById('theme-btn');
const body = document.body;

function setTheme(theme) {
    if (theme === 'light') {
        body.classList.add('light');
        themeBtn.textContent = '☀️';
    } else {
        body.classList.remove('light');
        themeBtn.textContent = '🌙';
    }
    localStorage.setItem('theme', theme);
}

const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);
themeBtn.onclick = () => {
    setTheme(body.classList.contains('light') ? 'dark' : 'light');
};

// ========== ВКЛАДКИ ==========
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'homework') renderHomework();
    };
});

// ========== РАСПИСАНИЕ ==========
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

function parseTime(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
}

function renderSchedule() {
    lessonsList.innerHTML = '';
    const monday = getMonday(new Date());
    monday.setDate(monday.getDate() + weekOffset * 7);
    const today = new Date();
    const todayDay = dayNames[today.getDay()];
    const nowMinutes = today.getHours() * 60 + today.getMinutes();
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
                const lessonMinutes = parseTime(l.time);
                const nextLessonMinutes = lessons[i + 1] ? parseTime(lessons[i + 1].time) : lessonMinutes + 45;
                const isCurrent = isToday && nowMinutes >= lessonMinutes && nowMinutes < nextLessonMinutes;
                if (isCurrent) li.classList.add('current');
                
                const hw = getHomework(day, i);
                li.innerHTML = `
                    <span class="lesson-icon">${l.icon}</span>
                    <span class="lesson-num">${i+1}.</span>
                    <span class="lesson-time">${l.time}</span>
                    <span class="lesson-name">${l.name}</span>
                    ${hw ? `<span class="lesson-hw">📝</span>` : ''}
                `;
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

    updateTimer();
}

function updateTimer() {
    const timerEl = document.getElementById('next-lesson-timer');
    const today = new Date();
    const todayDay = dayNames[today.getDay()];
    const nowMinutes = today.getHours() * 60 + today.getMinutes();
    const lessons = scheduleData[todayDay] || [];

    let nextLesson = null;
    for (const l of lessons) {
        if (parseTime(l.time) > nowMinutes) {
            nextLesson = l;
            break;
        }
    }

    if (nextLesson) {
        const diff = parseTime(nextLesson.time) - nowMinutes;
        const h = Math.floor(diff / 60);
        const m = diff % 60;
        timerEl.innerHTML = `⏰ Следующий урок: <b>${nextLesson.icon} ${nextLesson.name}</b><br><span class="time">${h > 0 ? h + 'ч ' : ''}${m} мин</span>`;
    } else {
        timerEl.innerHTML = '✅ Уроки на сегодня закончились!';
    }
}

document.getElementById('prev-week').onclick = () => { weekOffset--; renderSchedule(); };
document.getElementById('next-week').onclick = () => { weekOffset++; renderSchedule(); };

setInterval(updateTimer, 60000);
renderSchedule();

// ========== ДЗ ==========
function getHomeworkKey(day, idx) {
    return `hw_${day}_${idx}`;
}
function getHomework(day, idx) {
    return localStorage.getItem(getHomeworkKey(day, idx));
}
function setHomework(day, idx, text) {
    if (text.trim()) localStorage.setItem(getHomeworkKey(day, idx), text);
    else localStorage.removeItem(getHomeworkKey(day, idx));
}

function renderHomework() {
    const list = document.getElementById('homework-list');
    list.innerHTML = '';
    const today = new Date();
    const todayDay = dayNames[today.getDay()];
    const weekDays = ['Пн','Вт','Ср','Чт','Пт','Сб'];

    weekDays.forEach(day => {
        const lessons = scheduleData[day] || [];
        if (lessons.length === 0) return;
        const daySection = document.createElement('div');
        daySection.className = 'day-section';
        const header = document.createElement('div');
        header.className = 'day-header' + (day === todayDay ? ' today' : '');
        header.textContent = dayNamesFull[day];
        daySection.appendChild(header);

        const ul = document.createElement('ul');
        ul.className = 'day-lessons';
        lessons.forEach((l, i) => {
            const hw = getHomework(day, i) || '';
            const li = document.createElement('li');
            li.style.flexDirection = 'column';
            li.style.alignItems = 'stretch';
            li.innerHTML = `
                <div style="display:flex;align-items:center;margin-bottom:8px;">
                    <span class="lesson-icon">${l.icon}</span>
                    <span class="lesson-num">${i+1}.</span>
                    <span class="lesson-name" style="flex:1;">${l.name}</span>
                    <span class="lesson-time">${l.time}</span>
                </div>
                <textarea class="hw-item-text" data-day="${day}" data-idx="${i}" placeholder="Домашнее задание...">${hw}</textarea>
            `;
            ul.appendChild(li);
        });
        daySection.appendChild(ul);
        list.appendChild(daySection);
    });

    list.querySelectorAll('.hw-item-text').forEach(ta => {
        ta.oninput = () => {
            setHomework(ta.dataset.day, +ta.dataset.idx, ta.value);
            renderSchedule();
        };
    });
}

// Импорт из дневника
document.getElementById('import-btn').onclick = () => {
    const text = document.getElementById('import-text').value;
    if (!text.trim()) return;
    
    const lines = text.split('\n').filter(l => l.trim());
    const dayMap = {
        'понедельник': 'Пн', 'пон': 'Пн', 'пн': 'Пн',
        'вторник': 'Вт', 'вт': 'Вт',
        'среда': 'Ср', 'ср': 'Ср',
        'четверг': 'Чт', 'чт': 'Чт', 'чет': 'Чт',
        'пятница': 'Пт', 'пт': 'Пт', 'пят': 'Пт',
        'суббота': 'Сб', 'сб': 'Сб'
    };

    let currentDay = null;
    let lessonIdx = 0;
    let imported = 0;

    lines.forEach(line => {
        const lower = line.toLowerCase().trim();
        let matchedDay = null;
        for (const [key, val] of Object.entries(dayMap)) {
            if (lower.startsWith(key)) { matchedDay = val; break; }
        }
        if (matchedDay) {
            currentDay = matchedDay;
            lessonIdx = 0;
            return;
        }
        if (currentDay && line.trim()) {
            const hwText = line.replace(/^\d+[\.\)]?\s*/, '').trim();
            if (hwText && scheduleData[currentDay] && scheduleData[currentDay][lessonIdx]) {
                setHomework(currentDay, lessonIdx, hwText);
                lessonIdx++;
                imported++;
            }
        }
    });

    alert(`Импортировано ДЗ: ${imported} записей!`);
    document.getElementById('import-text').value = '';
    renderSchedule();
};

// ========== ТЕСТ ==========
const questions = {
    math: [
        { q: 'Сколько будет 7 × 8?', a: ['54', '56', '48', '64'], correct: 1 },
        { q: 'Чему равен √144?', a: ['11', '12', '13', '14'], correct: 1 },
        { q: 'Решите: 2x + 6 = 14. Чему равен x?', a: ['3', '4', '5', '6'], correct: 1 },
        { q: 'Сумма углов треугольника?', a: ['90°', '180°', '270°', '360°'], correct: 1 },
        { q: 'Чему равно 2⁵?', a: ['16', '25', '32', '64'], correct: 2 }
    ],
    russian: [
        { q: 'Сколько букв в русском алфавите?', a: ['32', '33', '34', '31'], correct: 1 },
        { q: 'Какое слово пишется с большой буквы?', a: ['москва', 'река', 'город', 'школа'], correct: 0 },
        { q: 'Сколько падежей в русском языке?', a: ['5', '6', '7', '4'], correct: 1 },
        { q: 'Часть речи "бежать"?', a: ['Существительное', 'Глагол', 'Прилагательное', 'Наречие'], correct: 1 },
        { q: 'Антоним слова "большой"?', a: ['Огромный', 'Маленький', 'Крупный', 'Длинный'], correct: 1 }
    ],
    english: [
        { q: 'Перевод "apple"?', a: ['Апельсин', 'Яблоко', 'Груша', 'Банан'], correct: 1 },
        { q: 'Как сказать "спасибо"?', a: ['Please', 'Sorry', 'Thank you', 'Hello'], correct: 2 },
        { q: 'Множественное число "child"?', a: ['Childs', 'Children', 'Childes', 'Childer'], correct: 1 },
        { q: 'Прошедшее время "go"?', a: ['Goed', 'Gone', 'Went', 'Going'], correct: 2 },
        { q: 'Артикул перед "apple"?', a: ['a', 'an', 'the', 'без артикля'], correct: 1 }
    ],
    physics: [
        { q: 'Единица измерения силы?', a: ['Джоуль', 'Ньютон', 'Ватт', 'Паскаль'], correct: 1 },
        { q: 'Скорость света (примерно)?', a: ['300 000 км/с', '150 000 км/с', '500 000 км/с', '1 000 000 км/с'], correct: 0 },
        { q: 'Формула силы?', a: ['F = m/a', 'F = m·a', 'F = m+a', 'F = a/m'], correct: 1 },
        { q: 'Сколько планет в Солнечной системе?', a: ['7', '8', '9', '10'], correct: 1 },
        { q: 'Единица измерения тока?', a: ['Вольт', 'Ом', 'Ампер', 'Ватт'], correct: 2 }
    ],
    history: [
        { q: 'В каком году началась ВОВ?', a: ['1939', '1941', '1942', '1945'], correct: 1 },
        { q: 'Кто первый космонавт?', a: ['Титов', 'Гагарин', 'Леонов', 'Королёв'], correct: 1 },
        { q: 'Год основания Москвы?', a: ['1147', '1247', '1047', '1347'], correct: 0 },
        { q: 'Первый президент РФ?', a: ['Путин', 'Ельцин', 'Горбачёв', 'Медведев'], correct: 1 },
        { q: 'Век Петра I?', a: ['XVI', 'XVII', 'XVII-XVIII', 'XIX'], correct: 2 }
    ]
};

let currentTest = null;
let testIdx = 0;
let testScore = 0;
let testAnswered = false;

document.querySelectorAll('.subject-btn').forEach(btn => {
    btn.onclick = () => startTest(btn.dataset.subject);
});

function startTest(subject) {
    let pool;
    if (subject === 'random') {
        const keys = Object.keys(questions);
        pool = questions[keys[Math.floor(Math.random() * keys.length)]];
    } else {
        pool = questions[subject];
    }
    currentTest = [...pool].sort(() => Math.random() - 0.5);
    testIdx = 0;
    testScore = 0;
    document.getElementById('test-card').style.display = 'block';
    showQuestion();
}

function showQuestion() {
    testAnswered = false;
    const q = currentTest[testIdx];
    document.getElementById('test-progress').textContent = `Вопрос ${testIdx + 1} из ${currentTest.length}`;
    document.getElementById('test-question').textContent = q.q;
    document.getElementById('test-result').style.display = 'none';
    document.getElementById('test-next').style.display = 'none';

    const answersEl = document.getElementById('test-answers');
    answersEl.innerHTML = '';
    q.a.forEach((ans, i) => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = ans;
        btn.onclick = () => checkAnswer(i, btn);
        answersEl.appendChild(btn);
    });
}

function checkAnswer(idx, btn) {
    if (testAnswered) return;
    testAnswered = true;
    const q = currentTest[testIdx];
    const buttons = document.querySelectorAll('.answer-btn');

    if (idx === q.correct) {
        btn.classList.add('correct');
        testScore++;
    } else {
        btn.classList.add('wrong');
        buttons[q.correct].classList.add('correct');
    }

    if (testIdx < currentTest.length - 1) {
        document.getElementById('test-next').style.display = 'block';
    } else {
        const resultEl = document.getElementById('test-result');
        const percent = Math.round(testScore / currentTest.length * 100);
        resultEl.style.display = 'block';
        if (percent >= 70) {
            resultEl.className = 'test-result good';
            resultEl.textContent = `🎉 Отлично! ${testScore}/${currentTest.length} (${percent}%)`;
        } else {
            resultEl.className = 'test-result bad';
            resultEl.textContent = `📚 Надо подучить! ${testScore}/${currentTest.length} (${percent}%)`;
        }
        document.getElementById('test-next').style.display = 'block';
        document.getElementById('test-next').textContent = '🔄 Начать заново';
        document.getElementById('test-next').onclick = () => {
            document.getElementById('test-card').style.display = 'none';
            document.getElementById('test-next').textContent = 'Следующий →';
            document.getElementById('test-next').onclick = nextQuestion;
        };
    }
}

function nextQuestion() {
    testIdx++;
    showQuestion();
}
