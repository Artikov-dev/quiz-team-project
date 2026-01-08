let questions = []
let settings = {}
let currentQuestionIndex = 0
let currentScore = 0
let correctCount = 0
let incorrectCount = 0
let timeLeft = 10
let timerInterval = null
let isAnswered = false

// Calculate score based on difficulty
function calculateScore(difficulty) {
  const scores = { easy: 0.5, medium: 1, hard: 1.5 }
  return scores[difficulty] || 1
}

// Initialize quiz
function initQuiz() {
  const playerName = localStorage.getItem("current_player")
  if (!playerName) {
    window.location.href = "index.html"
    return
  }

  const questionsData = localStorage.getItem("quiz_questions")
  const settingsData = localStorage.getItem("quiz_settings")

  if (!questionsData || !settingsData) {
    window.location.href = "settings.html"
    return
  }

  questions = JSON.parse(questionsData)
  settings = JSON.parse(settingsData)
  timeLeft = settings.timePerQuestion

  loadQuestion()
  startTimer()
}

// Load current question
function loadQuestion() {
  const question = questions[currentQuestionIndex]
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100

  document.getElementById("progressFill").style.width = `${progressPercent}%`
  document.getElementById("questionNumber").textContent = `QUERY ${currentQuestionIndex + 1} / ${questions.length}`
  document.getElementById("questionText").textContent = question.question

  const answersContainer = document.getElementById("answersContainer")
  answersContainer.innerHTML = question.allAnswers
    .map(
      (answer, index) => `
        <button class="answer-option" data-answer="${answer}">
            ${answer}
        </button>
    `,
    )
    .join("")

  // Add click handlers
  document.querySelectorAll(".answer-option").forEach((btn) => {
    btn.addEventListener("click", () => handleAnswer(btn.dataset.answer))
  })

  // Reset state
  isAnswered = false
  document.getElementById("nextButton").classList.add("hidden")
}

// Start timer
function startTimer() {
  const circumference = 2 * Math.PI * 45
  const circle = document.getElementById("timerCircle")
  circle.style.strokeDasharray = circumference

  if (timerInterval) clearInterval(timerInterval)

  timerInterval = setInterval(() => {
    timeLeft--
    document.getElementById("timerText").textContent = timeLeft

    const offset = circumference - (timeLeft / settings.timePerQuestion) * circumference
    circle.style.strokeDashoffset = offset

    if (timeLeft <= 0) {
      clearInterval(timerInterval)
      if (!isAnswered) {
        handleAnswer(null)
      }
    }
  }, 1000)
}

// Handle answer selection
function handleAnswer(selectedAnswer) {
  if (isAnswered) return

  isAnswered = true
  clearInterval(timerInterval)

  const question = questions[currentQuestionIndex]
  const isCorrect = selectedAnswer === question.correctAnswer

  if (isCorrect) {
    currentScore += calculateScore(question.difficulty)
    correctCount++
  } else {
    incorrectCount++
  }

  // Update UI
  document.getElementById("scoreDisplay").textContent = currentScore.toFixed(1)

  // Highlight answers
  document.querySelectorAll(".answer-option").forEach((btn) => {
    btn.classList.add("disabled")

    if (btn.dataset.answer === question.correctAnswer) {
      btn.classList.add("correct")
    } else if (btn.dataset.answer === selectedAnswer) {
      btn.classList.add("incorrect")
    }
  })

  // Show next button
  const nextButton = document.getElementById("nextButton")
  nextButton.classList.remove("hidden")
  nextButton.textContent = currentQuestionIndex < questions.length - 1 ? "Next Query" : "View Results"
}

// Handle next question
document.getElementById("nextButton").addEventListener("click", () => {
  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++
    timeLeft = settings.timePerQuestion
    loadQuestion()
    startTimer()
  } else {
    // Save results and go to results page
    const results = {
      score: currentScore,
      correct: correctCount,
      incorrect: incorrectCount,
      total: questions.length,
    }

    localStorage.setItem("quiz_results", JSON.stringify(results))

    // Save to leaderboard if not practice mode
    if (!settings.isPracticeMode) {
      const playerName = localStorage.getItem("current_player")
      const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]")

      leaderboard.push({
        name: playerName,
        score: currentScore,
        date: new Date().toISOString(),
      })

      leaderboard.sort((a, b) => b.score - a.score)
      localStorage.setItem("leaderboard", JSON.stringify(leaderboard))
    }

    window.location.href = "results.html"
  }
})

// Handle exit button
document.getElementById("exitButton").addEventListener("click", () => {
  if (confirm("Are you sure you want to exit? Your progress will be lost.")) {
    window.location.href = "index.html"
  }
})

// Initialize on page load
window.addEventListener("DOMContentLoaded", initQuiz)
