/**
 * Learn English — Household Objects
 * Vocabulary + Quiz with 3 modes, light/dark theme, Web Speech API
 * Pure Vanilla JavaScript, offline-ready.
 */

// ========== VOCABULARY — 36 WORDS ==========
const VOCAB = [
    { en: "chair", ipa: "[tʃeər]", ru: "стул" },
    { en: "table", ipa: "[ˈteɪbəl]", ru: "стол" },
    { en: "bed", ipa: "[bed]", ru: "кровать" },
    { en: "wardrobe", ipa: "[ˈwɔːdrəʊb]", ru: "шкаф" },
    { en: "sofa", ipa: "[ˈsəʊfə]", ru: "диван" },
    { en: "lamp", ipa: "[læmp]", ru: "лампа" },
    { en: "carpet", ipa: "[ˈkɑːrpɪt]", ru: "ковер" },
    { en: "curtain", ipa: "[ˈkɜːrtən]", ru: "штора" },
    { en: "cushion", ipa: "[ˈkʊʃən]", ru: "подушка" },
    { en: "mirror", ipa: "[ˈmɪrər]", ru: "зеркало" },
    { en: "shelf", ipa: "[ʃelf]", ru: "полка" },
    { en: "desk", ipa: "[desk]", ru: "письменный стол" },
    { en: "armchair", ipa: "[ˈɑːrmtʃeər]", ru: "кресло" },
    { en: "plant", ipa: "[plænt]", ru: "растение" },
    { en: "clock", ipa: "[klɒk]", ru: "часы" },
    { en: "television", ipa: "[ˈtelɪvɪʒən]", ru: "телевизор" },
    { en: "refrigerator", ipa: "[rɪˈfrɪdʒəreɪtər]", ru: "холодильник" },
    { en: "oven", ipa: "[ˈʌvən]", ru: "духовка" },
    { en: "sink", ipa: "[sɪŋk]", ru: "раковина" },
    { en: "bowl", ipa: "[bəʊl]", ru: "миска" },
    { en: "plate", ipa: "[pleɪt]", ru: "тарелка" },
    { en: "glass", ipa: "[ɡlɑːs]", ru: "стакан" },
    { en: "fork", ipa: "[fɔːrk]", ru: "вилка" },
    { en: "knife", ipa: "[naɪf]", ru: "нож" },
    { en: "spoon", ipa: "[spuːn]", ru: "ложка" },
    { en: "frying pan", ipa: "[ˈfraɪɪŋ pæn]", ru: "сковорода" },
    { en: "saucepan", ipa: "[ˈsɔːspæn]", ru: "кастрюля" },
    { en: "washing machine", ipa: "[ˈwɒʃɪŋ məˈʃiːn]", ru: "стиральная машина" },
    { en: "vacuum cleaner", ipa: "[ˈvækjuːm ˈkliːnər]", ru: "пылесос" },
    { en: "iron", ipa: "[ˈaɪərn]", ru: "утюг" },
    { en: "nightstand", ipa: "[ˈnaɪtstænd]", ru: "тумбочка" },
    { en: "blanket", ipa: "[ˈblæŋkɪt]", ru: "одеяло" },
    { en: "coat hanger", ipa: "[kəʊt ˈhæŋər]", ru: "вешалка" },
    { en: "door", ipa: "[dɔːr]", ru: "дверь" },
    { en: "window", ipa: "[ˈwɪndəʊ]", ru: "окно" },
    { en: "drawer", ipa: "[drɔːr]", ru: "ящик" }
];

// ========== GLOBAL STATE ==========
let currentScreen = 'dict';
let quizMode = 'ru2en';
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let mistakesIds = [];
let totalQuestions = 0;

const appContent = document.getElementById('appContent');
const themeToggle = document.getElementById('themeToggle');
const backToDictBtn = document.getElementById('backToDictBtn');

const dictTemplate = document.getElementById('dict-screen-template');
const quizTemplate = document.getElementById('quiz-screen-template');

// ========== INITIALIZATION ==========
function initApp() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.textContent = '☀️';
    }

    renderDictScreen();

    themeToggle.addEventListener('click', toggleTheme);
    backToDictBtn.addEventListener('click', () => {
        if (currentScreen !== 'dict') renderDictScreen();
    });
}

// ========== THEME ==========
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// ========== WEB SPEECH API (ENGLISH) ==========
function speakEnglish(text) {
    if (!window.speechSynthesis) {
        alert('Web Speech API not supported.');
        return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

// ========== RENDER DICTIONARY ==========
function renderDictScreen() {
    currentScreen = 'dict';
    const clone = dictTemplate.content.cloneNode(true);
    appContent.innerHTML = '';
    appContent.appendChild(clone);

    const vocabGrid = document.getElementById('vocabGrid');
    const searchInput = document.getElementById('searchInput');
    const sortAz = document.getElementById('sortAzBtn');
    const sortRandom = document.getElementById('sortRandomBtn');
    const startQuizBtn = document.getElementById('startQuizFromDict');

    let currentVocab = [...VOCAB];

    function displayVocab(array) {
        vocabGrid.innerHTML = '';
        array.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'vocab-card';
            card.dataset.index = index;
            card.innerHTML = `
                <div class="en-word">${item.en}</div>
                <div class="ipa">${item.ipa}</div>
                <div class="ru-word">${item.ru}</div>
                <button class="speak-btn" data-en="${item.en}">🔊 Speak</button>
            `;
            vocabGrid.appendChild(card);
        });

        document.querySelectorAll('.speak-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                speakEnglish(btn.dataset.en);
            });
        });
    }

    displayVocab(currentVocab);

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = VOCAB.filter(item => 
            item.en.toLowerCase().includes(query) || 
            item.ru.toLowerCase().includes(query)
        );
        displayVocab(filtered);
    });

    sortAz.addEventListener('click', () => {
        const sorted = [...currentVocab].sort((a, b) => a.en.localeCompare(b.en));
        displayVocab(sorted);
    });

    sortRandom.addEventListener('click', () => {
        const shuffled = [...currentVocab].sort(() => Math.random() - 0.5);
        displayVocab(shuffled);
    });

    startQuizBtn.addEventListener('click', () => {
        renderQuizScreen('ru2en');
    });
}

// ========== GENERATE QUIZ QUESTIONS ==========
function generateQuizQuestions(mode) {
    const questions = [];
    const usedIndices = new Set();
    const questionCount = Math.min(10, VOCAB.length);
    
    while (questions.length < questionCount) {
        let randomIndex = Math.floor(Math.random() * VOCAB.length);
        if (usedIndices.has(randomIndex)) continue;
        usedIndices.add(randomIndex);

        const word = VOCAB[randomIndex];
        let questionType = mode;
        if (mode === 'mixed') {
            questionType = Math.random() < 0.5 ? 'ru2en' : 'en2ru';
        }

        const isRu2En = (questionType === 'ru2en');
        
        let correctAnswer, questionText, options;
        
        if (isRu2En) {
            questionText = word.ru;
            correctAnswer = word.en;
            let otherOptions = [];
            while (otherOptions.length < 3) {
                let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
                if (rand.en !== correctAnswer && !otherOptions.includes(rand.en)) {
                    otherOptions.push(rand.en);
                }
            }
            options = [correctAnswer, ...otherOptions];
        } else {
            questionText = word.en;
            correctAnswer = word.ru;
            let otherOptions = [];
            while (otherOptions.length < 3) {
                let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
                if (rand.ru !== correctAnswer && !otherOptions.includes(rand.ru)) {
                    otherOptions.push(rand.ru);
                }
            }
            options = [correctAnswer, ...otherOptions];
        }

        options = shuffleArray(options);

        questions.push({
            vocabIndex: randomIndex,
            questionText,
            correctAnswer,
            options,
            type: isRu2En ? 'ru2en' : 'en2ru'
        });
    }
    return questions;
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ========== RENDER QUIZ ==========
function renderQuizScreen(mode = 'ru2en') {
    currentScreen = 'quiz';
    quizMode = mode;
    currentQuestions = generateQuizQuestions(quizMode);
    currentQuestionIndex = 0;
    score = 0;
    mistakesIds = [];
    totalQuestions = currentQuestions.length;

    const clone = quizTemplate.content.cloneNode(true);
    appContent.innerHTML = '';
    appContent.appendChild(clone);

    const modeTitle = document.getElementById('quizModeTitle');
    const modeNames = {
        'ru2en': 'Russian → English',
        'en2ru': 'English → Russian',
        'mixed': 'Mixed'
    };
    modeTitle.textContent = `Quiz: ${modeNames[quizMode]}`;

    document.getElementById('backToDictFromQuiz').addEventListener('click', renderDictScreen);
    document.getElementById('backToDictFromResult').addEventListener('click', renderDictScreen);
    
    updateProgressAndScore();
    renderQuestion(currentQuestionIndex);

    document.getElementById('nextBtn').addEventListener('click', () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            currentQuestionIndex++;
            renderQuestion(currentQuestionIndex);
        } else {
            showQuizResult();
        }
        updateProgressAndScore();
    });

    document.getElementById('retryMistakesBtn')?.addEventListener('click', retryMistakes);
    document.getElementById('playAgainBtn')?.addEventListener('click', () => renderQuizScreen(quizMode));
}

function updateProgressAndScore() {
    const progressBar = document.getElementById('progressBar');
    const scoreCounter = document.getElementById('scoreCounter');
    if (progressBar) {
        const percent = (currentQuestionIndex / totalQuestions) * 100;
        progressBar.style.width = `${percent}%`;
    }
    if (scoreCounter) {
        scoreCounter.textContent = `Correct: ${score} / ${totalQuestions}`;
    }
}

function renderQuestion(index) {
    const q = currentQuestions[index];
    if (!q) return;

    const questionWordEl = document.getElementById('questionWord');
    const optionsContainer = document.getElementById('optionsContainer');
    const nextBtn = document.getElementById('nextBtn');

    questionWordEl.textContent = q.questionText;
    
    if (q.type === 'en2ru') {
        const wordData = VOCAB[q.vocabIndex];
        if (wordData) {
            questionWordEl.innerHTML = `${wordData.en} <span style="font-size: 1rem; color: var(--text-secondary);">${wordData.ipa}</span>`;
        }
    }

    optionsContainer.innerHTML = '';
    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', (e) => handleAnswer(e, q.correctAnswer, q.vocabIndex));
        optionsContainer.appendChild(btn);
    });

    nextBtn.disabled = true;
}

function handleAnswer(event, correctAnswer, vocabIndex) {
    const selectedBtn = event.target;
    const allOptions = document.querySelectorAll('.option-btn');
    const nextBtn = document.getElementById('nextBtn');

    allOptions.forEach(btn => btn.disabled = true);

    const isCorrect = (selectedBtn.textContent === correctAnswer);
    
    if (isCorrect) {
        selectedBtn.classList.add('correct');
        score++;
    } else {
        selectedBtn.classList.add('wrong');
        allOptions.forEach(btn => {
            if (btn.textContent === correctAnswer) {
                btn.classList.add('correct');
            }
        });
        if (!mistakesIds.includes(vocabIndex)) {
            mistakesIds.push(vocabIndex);
        }
    }

    updateProgressAndScore();
    nextBtn.disabled = false;
}

function showQuizResult() {
    document.querySelector('.quiz-card').classList.add('hidden');
    const resultScreen = document.getElementById('resultScreen');
    resultScreen.classList.remove('hidden');
    
    const resultStats = document.getElementById('resultStats');
    const percent = Math.round((score / totalQuestions) * 100);
    resultStats.innerHTML = `✅ ${score} / ${totalQuestions} (${percent}%)`;
}

function retryMistakes() {
    if (mistakesIds.length === 0) {
        alert('No mistakes! Excellent work!');
        renderQuizScreen(quizMode);
        return;
    }
    
    const mistakeWords = mistakesIds.map(id => VOCAB[id]);
    const mistakeQuestions = [];
    
    mistakeWords.forEach((word, idx) => {
        let otherOptions = [];
        while (otherOptions.length < 3) {
            let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
            if (rand.en !== word.en && !otherOptions.includes(rand.en)) {
                otherOptions.push(rand.en);
            }
        }
        let options = [word.en, ...otherOptions];
        options = shuffleArray(options);
        mistakeQuestions.push({
            vocabIndex: mistakesIds[idx],
            questionText: word.ru,
            correctAnswer: word.en,
            options,
            type: 'ru2en'
        });
    });

    currentQuestions = mistakeQuestions;
    currentQuestionIndex = 0;
    score = 0;
    mistakesIds = [];
    totalQuestions = currentQuestions.length;

    document.querySelector('.quiz-card').classList.remove('hidden');
    document.getElementById('resultScreen').classList.add('hidden');
    renderQuestion(0);
    updateProgressAndScore();
    document.getElementById('quizModeTitle').textContent = 'Quiz: Correct Mistakes';
}

// ========== START ==========
document.addEventListener('DOMContentLoaded', initApp);
