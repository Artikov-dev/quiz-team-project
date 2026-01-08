// Display results
function displayResults() {
  const playerName = localStorage.getItem("current_player")
  const resultsData = localStorage.getItem("quiz_results")

  if (!playerName || !resultsData) {
    window.location.href = "index.html"
    return
  }

  const results = JSON.parse(resultsData)

  document.getElementById("playerNameResults").textContent = `Player: ${playerName}`
  document.getElementById("finalScore").textContent = results.score.toFixed(1)
  document.getElementById("correctCount").textContent = results.correct
  document.getElementById("incorrectCount").textContent = results.incorrect

  const accuracy = ((results.correct / results.total) * 100).toFixed(0)
  document.getElementById("accuracy").textContent = `${accuracy}%`
}

// Initialize on page load
window.addEventListener("DOMContentLoaded", displayResults)
