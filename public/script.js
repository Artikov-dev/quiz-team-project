// Check for daily challenge
function checkDailyChallenge() {
  const today = new Date().toISOString().split("T")[0]
  const savedPlayer = localStorage.getItem("last_player_name")

  if (savedPlayer) {
    const profileKey = `user_profile_${savedPlayer}`
    const profile = JSON.parse(localStorage.getItem(profileKey) || "{}")

    if (profile.quizHistory) {
      const todayQuiz = profile.quizHistory.find((quiz) => quiz.date.split("T")[0] === today)

      if (!todayQuiz) {
        document.getElementById("dailyChallengeContainer").classList.remove("hidden")
      }
    } else {
      document.getElementById("dailyChallengeContainer").classList.remove("hidden")
    }
  } else {
    document.getElementById("dailyChallengeContainer").classList.remove("hidden")
  }
}

// Load leaderboard
function loadLeaderboard() {
  const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]")
  const topPlayers = leaderboard.sort((a, b) => b.score - a.score).slice(0, 3)

  if (topPlayers.length > 0) {
    const container = document.getElementById("topPlayersContainer")
    const previewContainer = document.getElementById("leaderboardPreview")

    container.innerHTML = topPlayers
      .map((player, index) => {
        const rankClass = index === 0 ? "rank-1" : index === 1 ? "rank-2" : "rank-3"
        const date = new Date(player.date).toLocaleDateString()

        return `
                <div class="player-item">
                    <div class="player-rank ${rankClass}">
                        ${
                          index === 0
                            ? `
                            <svg class="icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                            </svg>
                        `
                            : index + 1
                        }
                    </div>
                    <div class="player-info">
                        <div class="player-name">${player.name}</div>
                        <div class="player-date">${date}</div>
                    </div>
                    <div class="player-score">${player.score.toFixed(1)}</div>
                </div>
            `
      })
      .join("")

    previewContainer.classList.remove("hidden")
  }
}

// Handle form submission
document.getElementById("startForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const name = document.getElementById("playerName").value.trim()
  if (name) {
    localStorage.setItem("last_player_name", name)
    localStorage.setItem("current_player", name)
    window.location.href = "settings.html"
  }
})

// Auto-fill name if returning user
window.addEventListener("DOMContentLoaded", () => {
  const savedName = localStorage.getItem("last_player_name")
  if (savedName) {
    document.getElementById("playerName").value = savedName
  }

  checkDailyChallenge()
  loadLeaderboard()
})
