// Состояние приложения
let currentRound = 0;
let currentWorks = [];
let checked = false;
let totalScore = 0;
let currentStreak = 0;
let username = "";
let startTime = null;
let totalTime = 0;
let timerInterval = null;
let totalCorrectAnswers = 0;
let totalQuestions = 0;

// Элементы DOM
const entryScreen = document.getElementById('entryScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');
const finalScreen = document.getElementById('finalScreen');
const timelineScreen = document.getElementById('timelineScreen');

const usernameInput = document.getElementById('usernameInput');
const startBtn = document.getElementById('startBtn');
const playerNameHeader = document.getElementById('playerNameHeader');
const currentRoundDisplay = document.getElementById('currentRound');
const totalRoundsDisplay = document.getElementById('totalRoundsDisplay');
const scoreDisplay = document.getElementById('scoreDisplay');
const progressBar = document.getElementById('progressBar');
const progressPercent = document.getElementById('progressPercent');
const roundTitle = document.getElementById('roundTitle');
const cardsContainer = document.getElementById('cardsContainer');
const checkBtn = document.getElementById('checkBtn');
const nextRoundBtn = document.getElementById('nextRoundBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewTimelineBtn = document.getElementById('viewTimelineBtn');

const restartBtn = document.getElementById('restartBtn');
const restartModal = document.getElementById('restartModal');
const cancelRestartBtn = document.getElementById('cancelRestartBtn');
const confirmRestartBtn = document.getElementById('confirmRestartBtn');

// Элементы для таймлайна
const backToResultsBtn = document.getElementById('backToResultsBtn');
const timelinePlayerName = document.getElementById('timelinePlayerName');
const timelineAccuracy = document.getElementById('timelineAccuracy');
const timelineScore = document.getElementById('timelineScore');
const timelineTime = document.getElementById('timelineTime');
const timelineItems = document.getElementById('timelineItems');
const playAgainFromTimelineBtn = document.getElementById('playAgainFromTimelineBtn');
const shareResultsBtn = document.getElementById('shareResultsBtn');
const shareResultsBtnFinal = document.getElementById('shareResultsBtnFinal');

// Элементы для таймера и статистики
const streakDisplay = document.getElementById('streakDisplay');
const timerDisplay = document.getElementById('timerDisplay');
const finalAccuracy = document.getElementById('finalAccuracy');
const finalTime = document.getElementById('finalTime');

// Форматирование времени
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Запуск таймера
function startTimer() {
    startTime = Date.now();
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
}

// Обновление таймера
function updateTimer() {
    if (!startTime) return;

    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    totalTime = elapsedSeconds;

    if (timerDisplay) {
        timerDisplay.textContent = formatTime(elapsedSeconds);
    }
}

// Остановка таймера
function stopTimer() {
    clearInterval(timerInterval);
}

// Инициализация
function init() {
    totalRoundsDisplay.textContent = rounds.length;

    const savedUsername = localStorage.getItem('username');
    if (savedUsername) {
        username = savedUsername;
        startQuiz();
    } else {
        showEntryScreen();
    }
}

// Показать экран входа
function showEntryScreen() {
    entryScreen.classList.remove('hidden');
    quizScreen.classList.add('hidden');
    resultsScreen.classList.add('hidden');
    finalScreen.classList.add('hidden');
    timelineScreen.classList.add('hidden');
    stopTimer();
    usernameInput.focus();
}

// Начать квиз
function startQuiz() {
    entryScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    playerNameHeader.textContent = username;

    // Сбрасываем статистику
    totalCorrectAnswers = 0;
    totalQuestions = rounds.reduce((sum, round) => sum + round.works.length, 0);

    // Обновляем отображение страйка
    if (streakDisplay) {
        streakDisplay.textContent = currentStreak;
    }

    // Запускаем таймер
    startTimer();

    loadRound(currentRound);
}

// Загрузить раунд
function loadRound(roundIndex) {
    if (roundIndex >= rounds.length) {
        showFinalScreen();
        return;
    }

    currentRound = roundIndex;
    currentRoundDisplay.textContent = roundIndex + 1;
    scoreDisplay.textContent = totalScore;
    roundTitle.textContent = rounds[roundIndex].title;

    // Обновляем отображение страйка
    if (streakDisplay) {
        streakDisplay.textContent = currentStreak;
    }

    // Рассчитать прогресс
    const totalWorks = rounds.reduce((sum, round) => sum + round.works.length, 0);
    const completedWorks = rounds.slice(0, roundIndex).reduce((sum, round) => sum + round.works.length, 0);
    const progress = (completedWorks / totalWorks) * 100;
    progressBar.style.width = progress + '%';
    progressPercent.textContent = Math.round(progress) + '% Завершено';

    currentWorks = [...rounds[roundIndex].works];
    shuffleArray(currentWorks);

    checked = false;

    resultsScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');

    renderCards();
}

// Перемешать массив
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Отрисовать карточки
function renderCards() {
    cardsContainer.innerHTML = '';

    currentWorks.forEach((work, index) => {
        const card = document.createElement('div');
        card.className = 'group flex items-center bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-colors';
        card.id = `card-${index}`;

        card.innerHTML = `
<div class="bg-slate-100 dark:bg-slate-700 rounded-lg size-16 flex-shrink-0 overflow-hidden">
    <img class="w-full h-full object-cover" src="${work.image}" alt="${work.title}" onerror="this.parentElement.innerHTML='<span class=\\'material-symbols-outlined text-slate-400\\'>menu_book</span>'"/>
    </div>
<div class="flex-1 ml-4">
    <h3 class="font-bold text-slate-900 dark:text-white text-base md:text-lg">${work.title}</h3>
    <p class="text-slate-500 dark:text-slate-400 text-sm italic">${work.author}</p>
</div>
<div class="flex flex-col gap-1 ml-4">
    <button onclick="moveUp(${index})" class="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all ${index === 0 ? 'opacity-30 cursor-not-allowed' : ''}" ${index === 0 ? 'disabled' : ''}>
        <span class="material-symbols-outlined">expand_less</span>
    </button>
    <button onclick="moveDown(${index})" class="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all ${index === currentWorks.length - 1 ? 'opacity-30 cursor-not-allowed' : ''}" ${index === currentWorks.length - 1 ? 'disabled' : ''}>
        <span class="material-symbols-outlined">expand_more</span>
    </button>
</div>
    `;

        cardsContainer.appendChild(card);
    });
}

// Переместить вверх
function moveUp(index) {
    if (index === 0 || checked) return;
    [currentWorks[index], currentWorks[index - 1]] = [currentWorks[index - 1], currentWorks[index]];
    renderCards();
}

// Переместить вниз
function moveDown(index) {
    if (index === currentWorks.length - 1 || checked) return;
    [currentWorks[index], currentWorks[index + 1]] = [currentWorks[index + 1], currentWorks[index]];
    renderCards();
}

// Проверить ответ
function checkAnswer() {
    if (checked) return;

    checked = true;

    const correctWorks = [...rounds[currentRound].works].sort((a, b) => a.sortYear - b.sortYear);

    let correctCount = 0;
    const userAnswers = [];

    currentWorks.forEach((work, index) => {
        const isCorrect = work.title === correctWorks[index].title;
        if (isCorrect) correctCount++;
        userAnswers.push({ work, isCorrect });
    });

    // Обновляем общее количество правильных ответов
    totalCorrectAnswers += correctCount;

    // Рассчитать баллы за этот раунд
    const pointsPerAnswer = 5 + currentStreak;
    const roundScore = correctCount * pointsPerAnswer;
    totalScore += roundScore;

    // Обновить стрик
    const isPerfectRound = correctCount === currentWorks.length;
    if (isPerfectRound) {
        currentStreak++;
    } else {
        currentStreak = 0;
    }

    scoreDisplay.textContent = totalScore;

    showResultsScreen(correctCount, userAnswers, correctWorks, roundScore);
}

// Показать экран результатов
function showResultsScreen(correctCount, userAnswers, correctWorks, roundScore) {
    quizScreen.classList.add('hidden');
    resultsScreen.classList.remove('hidden');

    document.getElementById('resultTitle').textContent = `${correctCount} из ${currentWorks.length} верно`;

    const feedbackCards = document.getElementById('feedbackCards');
    feedbackCards.innerHTML = '';

    userAnswers.forEach(({ work, isCorrect }) => {
        const cardClass = isCorrect ? 'bg-success-bg dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50' : 'bg-error-bg dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50';
        const textClass = isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400';
        const titleClass = isCorrect ? 'text-emerald-900 dark:text-emerald-100' : 'text-rose-900 dark:text-rose-100';
        const subtitleClass = isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300';
        const iconClass = isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
        const icon = isCorrect ? 'check_circle' : 'cancel';
        const label = isCorrect ? 'Верная позиция' : 'Неверная позиция';

        feedbackCards.innerHTML += `
<div class="flex items-center gap-4 p-4 rounded-xl ${cardClass} border">
    <div class="w-16 h-20 bg-slate-200 dark:bg-slate-700 rounded shadow-sm shrink-0 overflow-hidden">
    <img class="w-full h-full object-cover" src="${work.image}" alt="${work.title}" onerror="this.parentElement.innerHTML='<div class=\\'flex items-center justify-center h-full\\'><span class=\\'material-symbols-outlined text-slate-400\\'>menu_book</span></div>'"/>
    </div>
<div class="flex flex-col grow">
    <div class="flex justify-between items-start">
        <p class="text-[10px] font-bold uppercase tracking-wider ${textClass}">${label}</p>
        <span class="material-symbols-outlined ${iconClass} text-sm">${icon}</span>
    </div>
    <p class="${titleClass} text-base font-bold leading-tight">${work.title}</p>
    <p class="${subtitleClass} text-xs">${work.author}</p>
</div>
</div>
`;
    });

    const timelineContainer = document.getElementById('timelineContainer');
    timelineContainer.innerHTML = '<div class="timeline-line opacity-30"></div>';

    correctWorks.forEach(work => {
        timelineContainer.innerHTML += `
<div class="relative flex items-center gap-4">
    <div class="absolute -left-[30px] size-5 rounded-full bg-primary border-4 border-background-light dark:border-background-dark z-10"></div>
<div class="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm grow flex justify-between items-center">
    <div>
        <p class="text-xs font-bold text-primary">${work.sortYear}</p>
        <p class="text-sm font-semibold">${work.title}</p>
    </div>
    <span class="material-symbols-outlined text-slate-400 text-sm">schedule</span>
</div>
</div>
`;
    });
}

// Рестарт
function restart() {
    restartModal.classList.remove('hidden');
}

// Следующий раунд
function nextRound() {
    loadRound(currentRound + 1);
}

// Показать финальный экран
function showFinalScreen() {
    stopTimer();
    quizScreen.classList.add('hidden');
    resultsScreen.classList.add('hidden');
    timelineScreen.classList.add('hidden');
    finalScreen.classList.remove('hidden');

    document.getElementById('finalPlayerNameHeader').textContent = username;
    document.getElementById('finalCongrats').textContent = `Отличная работа, ${username}!`;
    document.getElementById('finalScoreDisplay').textContent = totalScore;

    // Получаем случайную цитату
    const randomQuote = getRandomQuote();

    // Обновляем цитату на странице через ID
    const quoteTextElement = document.getElementById('finalQuoteText');
    const quoteAuthorElement = document.getElementById('finalQuoteAuthor');

    if (quoteTextElement) {
        quoteTextElement.textContent = `"${randomQuote.text}"`;
    }

    if (quoteAuthorElement) {
        quoteAuthorElement.textContent = `— ${randomQuote.author}`;
    }

    // Обновляем статистику
    updateFinalStats();
}

// Обновить статистику на финальном экране
function updateFinalStats() {
    // Вычисляем точность
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrectAnswers / totalQuestions) * 100) : 0;

    // Обновляем элементы
    if (finalAccuracy) {
        finalAccuracy.textContent = accuracy + '%';
    }

    if (finalTime) {
        finalTime.textContent = formatTime(totalTime);
    }
}

// Показать страницу таймлайна
function showTimeline() {
    finalScreen.classList.add('hidden');
    timelineScreen.classList.remove('hidden');

    // Обновляем данные
    timelinePlayerName.textContent = username;
    timelineScore.textContent = totalScore;
    timelineTime.textContent = formatTime(totalTime);

    // Рассчитываем точность
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrectAnswers / totalQuestions) * 100) : 0;
    timelineAccuracy.textContent = accuracy + '%';

    // Генерируем элементы таймлайна
    generateTimelineItems();
}

// Генерация элементов таймлайна
function generateTimelineItems() {
    timelineItems.innerHTML = '';

    // Собираем все произведения из всех раундов
    let allWorks = [];
    rounds.forEach(round => {
        // Берем произведения в правильном порядке (отсортированные по году)
        const sortedWorks = [...round.works].sort((a, b) => a.sortYear - b.sortYear);
        allWorks = allWorks.concat(sortedWorks);
    });

    // Убираем дубликаты (если произведение встречается в нескольких раундах)
    const uniqueWorks = [];
    const seenTitles = new Set();

    allWorks.forEach(work => {
        if (!seenTitles.has(work.title)) {
            seenTitles.add(work.title);
            uniqueWorks.push(work);
        }
    });

    // Сортируем все уникальные произведения по году
    uniqueWorks.sort((a, b) => a.sortYear - b.sortYear);

    // Генерируем элементы таймлайна
    uniqueWorks.forEach((work, index) => {
        const isLeft = index % 2 === 0;

        const timelineItem = document.createElement('div');
        timelineItem.className = `relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0`;

        timelineItem.innerHTML = `
            <!-- Левая сторона (для десктопа) -->
            <div class="w-full md:w-5/12 text-right ${isLeft ? '' : 'md:hidden'}">
                <div class="pr-12">
                    <span class="text-primary font-bold text-xl block mb-1">${work.sortYear}</span>
                    <h4 class="text-2xl font-bold mb-2 text-slate-900 dark:text-white">${work.title}</h4>
                    <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${work.author}</p>
                </div>
            </div>
            
            <!-- Точка на таймлайне -->
            <div class="absolute left-1/2 -translate-x-1/2 z-10 hidden md:flex items-center justify-center">
                <div class="size-5 bg-white dark:bg-slate-800 border-4 border-primary rounded-full shadow-sm"></div>
            </div>
            
            <!-- Правая сторона (для десктопа) -->
            <div class="w-full md:w-5/12 ${isLeft ? 'md:pl-12' : 'md:pr-12'}">
                <div class="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-primary/30 transition-all">
                    <div class="flex ${isLeft ? '' : 'flex-row-reverse'} gap-5">
                        <!-- Изображение книги -->
                        <div class="w-28 h-40 flex-shrink-0 bg-slate-100 dark:bg-slate-700 rounded-xl shadow-sm overflow-hidden">
                            <img src="${work.image}" alt="${work.title}" class="w-full h-full object-cover" 
                                 onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 fill=%22%23f1f5f9%22/><text x=%2250%22 y=%2255%22 font-family=%22Arial%22 font-size=%2214%22 text-anchor=%22middle%22 fill=%2294a3b8%22>📚</text></svg>'">
                        </div>
                        
                        <!-- Информация о книге -->
                        <div class="flex-1 ${isLeft ? '' : 'text-right'}">
                            <div class="flex flex-col h-full ${isLeft ? '' : 'items-end'}">
                                <div class="mb-auto">
                                    <!-- Для мобильных -->
                                    <div class="md:hidden flex ${isLeft ? '' : 'flex-row-reverse'} justify-between items-start mb-2">
                                        <span class="text-primary font-bold">${work.sortYear}</span>
                                    </div>
                                    <h4 class="text-lg font-bold mb-1 md:hidden text-slate-900 dark:text-white">${work.title}</h4>
                                    
                                    <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">${work.author}</span>
                                    <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 italic">
                                        "${work.title}"
                                    </p>
                                </div>
                                
                                <!-- Теги -->
                                <div class="mt-4 flex items-center gap-2 ${isLeft ? '' : 'flex-row-reverse'}">
                                    <span class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase">
                                        ${work.genre || 'Классика'}
                                    </span>
                                    <span class="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-[10px] font-bold rounded-full uppercase">
                                        Изучено
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Правая сторона (только для десктопа, когда элемент справа) -->
            <div class="w-full md:w-5/12 text-left ${isLeft ? 'hidden' : ''}">
                <div class="pl-12">
                    <span class="text-primary font-bold text-xl block mb-1">${work.sortYear}</span>
                    <h4 class="text-2xl font-bold mb-2 text-slate-900 dark:text-white">${work.title}</h4>
                    <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${work.author}</p>
                </div>
            </div>
        `;

        timelineItems.appendChild(timelineItem);
    });
}

// Начать заново
function playAgain() {
    // Скрываем все экраны
    quizScreen.classList.add('hidden');
    resultsScreen.classList.add('hidden');
    finalScreen.classList.add('hidden');
    timelineScreen.classList.add('hidden');

    // Сбрасываем состояние
    currentRound = 0;
    totalScore = 0;
    currentStreak = 0;
    startTime = null;
    totalTime = 0;
    totalCorrectAnswers = 0;
    totalQuestions = 0;

    // Показываем экран входа
    entryScreen.classList.remove('hidden');

    // Сбрасываем поля входа
    usernameInput.value = '';
    usernameInput.focus();
}

// Функция для кнопки "Поделиться"
function shareResults() {
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrectAnswers / totalQuestions) * 100) : 0;
    const shareText = `Я только что прошёл квиз "Хронология литературы" с результатом ${totalScore} баллов и точностью ${accuracy}%! 🎯\n\nПроверьте свои знания классики!`;

    if (navigator.share) {
        navigator.share({
            title: 'Хронология литературы - Мои результаты',
            text: shareText,
            url: window.location.href,
        });
    } else {
        // Копирование в буфер обмена
        navigator.clipboard.writeText(shareText)
            .then(() => alert('Результаты скопированы в буфер обмена! 📋\n\n' + shareText))
            .catch(() => alert('Не удалось поделиться результатами. Скопируйте текст вручную:\n\n' + shareText));
    }
}

function getRandomQuote() {
    const randomIndex = Math.floor(Math.random() * literaryQuotes.length);
    return literaryQuotes[randomIndex];
}

// События
startBtn.addEventListener('click', () => {
    const name = usernameInput.value.trim();
    if (name) {
        username = name;
        localStorage.setItem('username', username);
        startQuiz();
    } else {
        alert('Пожалуйста, введите ваше имя');
    }
});

usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startBtn.click();
});

checkBtn.addEventListener('click', checkAnswer);
restartBtn.addEventListener('click', restart);
nextRoundBtn.addEventListener('click', nextRound);
playAgainBtn.addEventListener('click', playAgain);
viewTimelineBtn.addEventListener('click', showTimeline);
backToResultsBtn.addEventListener('click', () => {
    timelineScreen.classList.add('hidden');
    finalScreen.classList.remove('hidden');
});

playAgainFromTimelineBtn.addEventListener('click', playAgain);

cancelRestartBtn.addEventListener('click', () => {
    restartModal.classList.add('hidden');
});

confirmRestartBtn.addEventListener('click', () => {
    localStorage.clear();

    currentRound = 0;
    totalScore = 0;
    currentStreak = 0;
    username = "";
    startTime = null;
    totalTime = 0;
    totalCorrectAnswers = 0;
    totalQuestions = 0;
    stopTimer();

    restartModal.classList.add('hidden');
    showEntryScreen();
});

// Добавляем обработчики для кнопок поделиться
if (shareResultsBtn) {
    shareResultsBtn.addEventListener('click', shareResults);
}

if (shareResultsBtnFinal) {
    shareResultsBtnFinal.addEventListener('click', shareResults);
}

// Запуск
init();
