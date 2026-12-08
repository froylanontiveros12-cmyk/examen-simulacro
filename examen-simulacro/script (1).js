// ============================================
//  SIMULACRO DE EXÁMENES - Lógica principal
//  Puedes editar o añadir preguntas fácilmente
// ============================================

const questions = [
  {
    question: "¿Cuál es el resultado de 15 × 8 + 12?",
    options: ["120", "132", "140", "128"],
    correct: 1 // 132
  },
  {
    question: "¿En qué año se descubrió América?",
    options: ["1492", "1500", "1488", "1519"],
    correct: 0
  },
  {
    question: "¿Cuál es la capital de Francia?",
    options: ["Londres", "Madrid", "París", "Berlín"],
    correct: 2
  },
  {
    question: "¿Qué gas es esencial para la respiración humana?",
    options: ["Nitrógeno", "Dióxido de carbono", "Oxígeno", "Hidrógeno"],
    correct: 2
  },
  {
    question: "¿Cuántos planetas tiene el sistema solar (oficialmente)?",
    options: ["7", "8", "9", "10"],
    correct: 1
  },
  {
    question: "¿Quién escribió 'Don Quijote de la Mancha'?",
    options: ["Lope de Vega", "Miguel de Cervantes", "Garcilaso de la Vega", "Francisco de Quevedo"],
    correct: 1
  },
  {
    question: "¿Cuál es el río más largo del mundo?",
    options: ["Amazonas", "Nilo", "Yangtsé", "Misisipi"],
    correct: 0 // Según muchas fuentes modernas el Amazonas es el más largo
  },
  {
    question: "¿Qué es la fotosíntesis?",
    options: [
      "Proceso de respiración de las plantas",
      "Proceso por el cual las plantas fabrican su alimento usando luz solar",
      "Forma de reproducción de las plantas",
      "Movimiento de las plantas hacia la luz"
    ],
    correct: 1
  },
  {
    question: "¿Cuántos continentes hay en la Tierra?",
    options: ["5", "6", "7", "8"],
    correct: 2
  },
  {
    question: "¿Cuál es el símbolo químico del agua?",
    options: ["O2", "CO2", "H2O", "NaCl"],
    correct: 2
  }
];

// Estado de la aplicación
let currentQuestion = 0;
let answers = [];
let timerInterval = null;
let timeLeft = 15 * 60; // 15 minutos en segundos
let timerEnabled = true;

// Elementos del DOM
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');

const btnStart = document.getElementById('btn-start');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnRestart = document.getElementById('btn-restart');
const btnHome = document.getElementById('btn-home');
const timerToggle = document.getElementById('timer-toggle');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionCounter = document.getElementById('question-counter');
const progressFill = document.getElementById('progress-fill');
const timerEl = document.getElementById('timer');

// Inicialización
document.getElementById('total-questions').textContent = questions.length;
document.getElementById('time-limit').textContent = Math.floor(timeLeft / 60);

// Event listeners
btnStart.addEventListener('click', startQuiz);
btnPrev.addEventListener('click', () => navigate(-1));
btnNext.addEventListener('click', () => navigate(1));
btnRestart.addEventListener('click', startQuiz);
btnHome.addEventListener('click', goHome);
timerToggle.addEventListener('change', (e) => {
  timerEnabled = e.target.checked;
});

function showScreen(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
}

function startQuiz() {
  currentQuestion = 0;
  answers = new Array(questions.length).fill(null);
  timeLeft = 15 * 60;
  timerEnabled = timerToggle.checked;

  showScreen(quizScreen);
  renderQuestion();
  updateProgress();

  if (timerEnabled) {
    timerEl.style.display = 'block';
    startTimer();
  } else {
    timerEl.style.display = 'none';
    clearInterval(timerInterval);
  }
}

function startTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      finishQuiz();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  timerEl.classList.remove('warning', 'danger');
  if (timeLeft <= 60) {
    timerEl.classList.add('danger');
  } else if (timeLeft <= 180) {
    timerEl.classList.add('warning');
  }
}

function renderQuestion() {
  const q = questions[currentQuestion];
  questionText.textContent = q.question;
  optionsContainer.innerHTML = '';

  q.options.forEach((opt, index) => {
    const div = document.createElement('div');
    div.className = 'option' + (answers[currentQuestion] === index ? ' selected' : '');
    div.innerHTML = `
      <span class="option-letter">${String.fromCharCode(65 + index)}</span>
      <span>${opt}</span>
    `;
    div.addEventListener('click', () => selectOption(index));
    optionsContainer.appendChild(div);
  });

  // Botones
  btnPrev.disabled = currentQuestion === 0;
  btnNext.textContent = currentQuestion === questions.length - 1 ? 'Finalizar' : 'Siguiente';
}

function selectOption(index) {
  answers[currentQuestion] = index;
  renderQuestion(); // Re-render para marcar la selección
}

function navigate(direction) {
  if (direction === 1 && currentQuestion === questions.length - 1) {
    finishQuiz();
    return;
  }

  currentQuestion += direction;
  if (currentQuestion < 0) currentQuestion = 0;
  if (currentQuestion >= questions.length) currentQuestion = questions.length - 1;

  renderQuestion();
  updateProgress();
}

function updateProgress() {
  questionCounter.textContent = `Pregunta ${currentQuestion + 1} de ${questions.length}`;
  const percent = ((currentQuestion + 1) / questions.length) * 100;
  progressFill.style.width = `${percent}%`;
}

function finishQuiz() {
  clearInterval(timerInterval);
  showScreen(resultsScreen);
  showResults();
}

function showResults() {
  let correctCount = 0;
  const reviewContainer = document.getElementById('review-container');
  reviewContainer.innerHTML = '';

  questions.forEach((q, i) => {
    const isCorrect = answers[i] === q.correct;
    if (isCorrect) correctCount++;

    const item = document.createElement('div');
    item.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
    
    const userAnswer = answers[i] !== null ? q.options[answers[i]] : 'Sin responder';
    const correctAnswer = q.options[q.correct];

    item.innerHTML = `
      <div class="review-q">${i + 1}. ${q.question}</div>
      <div class="review-a">
        Tu respuesta: <strong>${userAnswer}</strong><br>
        ${!isCorrect ? `Correcta: <span class="correct-ans">${correctAnswer}</span>` : '✓ Correcto'}
      </div>
    `;
    reviewContainer.appendChild(item);
  });

  const percent = Math.round((correctCount / questions.length) * 100);
  document.getElementById('score-percent').textContent = `${percent}%`;
  document.getElementById('score-fraction').textContent = `${correctCount}/${questions.length}`;

  // Animar círculo
  const circumference = 2 * Math.PI * 45; // r=45
  const offset = circumference - (percent / 100) * circumference;
  const scoreProgress = document.getElementById('score-progress');
  scoreProgress.style.strokeDasharray = circumference;
  scoreProgress.style.strokeDashoffset = offset;

  // Mensaje y emoji según resultado
  const emoji = document.getElementById('results-emoji');
  const message = document.getElementById('results-message');

  if (percent >= 90) {
    emoji.textContent = '🏆';
    message.textContent = '¡Excelente! Dominas el tema.';
  } else if (percent >= 70) {
    emoji.textContent = '🎉';
    message.textContent = '¡Muy bien! Buen resultado.';
  } else if (percent >= 50) {
    emoji.textContent = '👍';
    message.textContent = 'Aprobado. Sigue practicando.';
  } else {
    emoji.textContent = '📖';
    message.textContent = 'Necesitas repasar más. ¡No te rindas!';
  }
}

function goHome() {
  clearInterval(timerInterval);
  showScreen(startScreen);
}

// Evitar que se pierda el progreso accidentalmente
window.addEventListener('beforeunload', (e) => {
  if (quizScreen.classList.contains('active')) {
    e.preventDefault();
    e.returnValue = '';
  }
});
