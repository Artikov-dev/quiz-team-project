let categories = []
let practiceMode = false

// Load categories from API
async function loadCategories() {
  try {
    const response = await fetch("https://opentdb.com/api_category.php")
    const data = await response.json()
    categories = data.trivia_categories

    const select = document.getElementById("category")
    categories.forEach((cat) => {
      const option = document.createElement("option")
      option.value = cat.id
      option.textContent = cat.name
      select.appendChild(option)
    })
  } catch (error) {
    console.error("Error loading categories:", error)
  }
}

// Toggle practice mode
document.getElementById("practiceModeToggle").addEventListener("click", function () {
  practiceMode = !practiceMode
  this.classList.toggle("active")

  const buttonText = document.getElementById("buttonText")
  buttonText.textContent = practiceMode ? "Start Practice" : "Launch Mission"
})

// Handle form submission
document.getElementById("settingsForm").addEventListener("submit", async (e) => {
  e.preventDefault()

  const playerName = localStorage.getItem("current_player")
  if (!playerName) {
    window.location.href = "index.html"
    return
  }

  const amount = document.getElementById("amount").value
  const category = document.getElementById("category").value
  const difficulty = document.getElementById("difficulty").value
  const timePerQuestion = document.getElementById("timePerQuestion").value

  const settings = {
    amount: Number.parseInt(amount),
    category,
    difficulty,
    timePerQuestion: Number.parseInt(timePerQuestion),
    isPracticeMode: practiceMode,
  }

  localStorage.setItem("quiz_settings", JSON.stringify(settings))

  // Show loading state
  const startButton = document.getElementById("startButton")
  startButton.disabled = true
  document.getElementById("buttonText").textContent = "Loading..."

  // Fetch questions
  try {
    const url = new URL("https://opentdb.com/api.php")
    url.searchParams.append("amount", amount)
    url.searchParams.append("type", "multiple")
    if (category !== "any") {
      url.searchParams.append("category", category)
    }
    url.searchParams.append("difficulty", difficulty)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (!data.results || data.results.length === 0) {
      throw new Error("No questions returned")
    }

    // Process questions
    const questions = data.results.map((q) => {
      const allAnswers = [q.correct_answer, ...q.incorrect_answers].map(decodeHtml).sort(() => Math.random() - 0.5)

      return {
        question: decodeHtml(q.question),
        correctAnswer: decodeHtml(q.correct_answer),
        allAnswers,
        difficulty: q.difficulty,
      }
    })

    localStorage.setItem("quiz_questions", JSON.stringify(questions))
    window.location.href = "quiz.html"
  } catch (error) {
    console.error("Error fetching questions:", error)
    const errorDiv = document.getElementById("errorMessage")
    errorDiv.textContent = "Failed to load quiz questions. Please try again."
    errorDiv.classList.remove("hidden")
    startButton.disabled = false
    document.getElementById("buttonText").textContent = practiceMode ? "Start Practice" : "Launch Mission"
  }
})

// Decode HTML entities
function decodeHtml(html) {
  const txt = document.createElement("textarea")
  txt.innerHTML = html
  return txt.value
}

// Initialize page
window.addEventListener("DOMContentLoaded", () => {
  const playerName = localStorage.getItem("current_player")
  if (!playerName) {
    window.location.href = "index.html"
    return
  }

  document.getElementById("playerNameDisplay").textContent = `Player: ${playerName}`
  loadCategories()
})
