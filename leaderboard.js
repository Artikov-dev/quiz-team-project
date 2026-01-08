// Load and display leaderboard
function loadLeaderboard() {
  const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]")
  const container = document.getElementById("leaderboardContainer")
  const emptyState = document.getElementById("emptyState")

  if (leaderboard.length === 0) {
    container.classList.add("hidden")
    emptyState.classList.remove("hidden")
    return
  }

  leaderboard.sort((a, b) => b.score - a.score)

  container.innerHTML = leaderboard
    .map((player, index) => {
      const rankClass = index === 0 ? "rank-1" : index === 1 ? "rank-2" : index === 2 ? "rank-3" : ""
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
}

// Initialize on page load
window.addEventListener("DOMContentLoaded", loadLeaderboard)
