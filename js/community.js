const room = new WebsimSocket();

export async function setupCommunity() {
  // Subscribe to all user actions
  room.collection('action').subscribe(updateLeaderboard);
  updateCommunityStats();
}

function calculateUserImpact(actions) {
  const impactFactors = {
    transport: 0.2, // kg CO2 per km
    energy: 0.5,    // kg CO2 per kwh
    food: 2.5,      // kg CO2 per kg
    waste: 1.5,     // kg CO2 per kg
    water: 0.0003   // kg CO2 per L
  };

  return actions.reduce((total, action) => {
    return total + (action.amount * impactFactors[action.type] || 0);
  }, 0);
}

async function updateLeaderboard(actions) {
  const leaderboard = document.querySelector('.leaderboard-list');
  leaderboard.innerHTML = '';

  // Group actions by user
  const userImpacts = {};
  actions.forEach(action => {
    if (!userImpacts[action.username]) {
      userImpacts[action.username] = [];
    }
    userImpacts[action.username].push(action);
  });

  // Calculate total impact per user
  const leaderboardData = Object.entries(userImpacts)
    .map(([username, actions]) => ({
      username,
      impact: calculateUserImpact(actions)
    }))
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 5);

  // Render leaderboard
  leaderboardData.forEach((user, index) => {
    const item = document.createElement('div');
    item.className = 'leaderboard-item';
    item.innerHTML = `
      <div class="rank">#${index + 1}</div>
      <div class="user">
        <img src="https://images.websim.ai/avatar/${user.username}" class="avatar" />
        <span>${user.username}</span>
      </div>
      <div class="impact">${user.impact.toFixed(1)} kg CO2 saved</div>
    `;
    leaderboard.appendChild(item);
  });
}

async function updateCommunityStats() {
  const actions = await room.collection('action').getList();
  const stats = document.querySelector('.community-stats');
  
  const totalImpact = calculateUserImpact(actions);
  const activeUsers = new Set(actions.map(a => a.username)).size;
  
  stats.innerHTML = `
    <div class="stat">
      <h3>Total Community Impact</h3>
      <div class="value">${totalImpact.toFixed(1)} kg CO2 saved</div>
    </div>
    <div class="stat">
      <h3>Active Members</h3>
      <div class="value">${activeUsers}</div>
    </div>
    <div class="stat">
      <h3>Total Actions</h3>
      <div class="value">${actions.length}</div>
    </div>
  `;
}