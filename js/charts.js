const room = new WebsimSocket();

export function setupCharts() {
  room.collection('action').subscribe(updateCharts);
}

function updateCharts(actions) {
  const userActions = actions.filter(
    action => action.username === room.party.client.username
  );
  
  updateImpactScore(userActions);
  updateMetrics(userActions);
  updateImpactChart(userActions);
}

function updateImpactScore(actions) {
  const totalImpact = calculateTotalImpact(actions);
  const score = Math.min(Math.round((totalImpact / 1000) * 100), 100);
  
  const scoreText = document.querySelector('.score');
  const scorePath = document.querySelector('.circular-chart path:last-of-type');
  
  scoreText.textContent = score;
  scorePath.setAttribute('stroke-dasharray', `${score}, 100`);
}

function updateMetrics(actions) {
  const metrics = document.querySelector('.metrics');
  const now = new Date();
  const lastMonth = new Date(now.setMonth(now.getMonth() - 1));
  
  const currentMonthActions = actions.filter(
    a => new Date(a.timestamp) > lastMonth
  );
  const previousMonthActions = actions.filter(
    a => new Date(a.timestamp) <= lastMonth && 
        new Date(a.timestamp) > new Date(lastMonth.setMonth(lastMonth.getMonth() - 1))
  );

  const currentImpact = calculateTotalImpact(currentMonthActions);
  const previousImpact = calculateTotalImpact(previousMonthActions);
  const change = previousImpact ? 
    ((currentImpact - previousImpact) / previousImpact * 100) : 0;

  metrics.innerHTML = `
    <div class="metric">
      <h3>Carbon Impact Saved</h3>
      <div class="metric-value">${currentImpact.toFixed(1)} kg</div>
      <div class="trend ${change >= 0 ? 'positive' : ''}">
        ${change >= 0 ? '↑' : '↓'} ${Math.abs(change).toFixed(1)}% vs. last month
      </div>
    </div>
    <div class="metric">
      <h3>Total Actions</h3>
      <div class="metric-value">${currentMonthActions.length}</div>
      <div class="trend">This Month</div>
    </div>
    <div class="metric">
      <h3>Active Streak</h3>
      <div class="metric-value">${calculateStreak(actions)} days</div>
      <div class="trend">Keep it up!</div>
    </div>
  `;
}

function calculateTotalImpact(actions) {
  const impactFactors = {
    transport: 0.2,
    energy: 0.5,
    food: 2.5,
    waste: 1.5,
    water: 0.0003
  };

  return actions.reduce((total, action) => {
    return total + (action.amount * impactFactors[action.type] || 0);
  }, 0);
}

function calculateStreak(actions) {
  if (!actions.length) return 0;
  
  const dates = actions.map(a => new Date(a.timestamp).toDateString());
  const uniqueDates = [...new Set(dates)].sort();
  
  let streak = 1;
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  
  if (!uniqueDates.includes(today) && !uniqueDates.includes(yesterday)) {
    return 0;
  }

  for (let i = uniqueDates.length - 1; i > 0; i--) {
    const current = new Date(uniqueDates[i]);
    const previous = new Date(uniqueDates[i - 1]);
    const diffDays = (current - previous) / (1000 * 60 * 60 * 24);
    
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}

function updateImpactChart(actions) {
  const ctx = document.getElementById('impactChart').getContext('2d');
  const typeData = {
    transport: 0,
    energy: 0,
    food: 0,
    waste: 0,
    water: 0
  };

  actions.forEach(action => {
    if (typeData[action.type] !== undefined) {
      typeData[action.type] += action.amount;
    }
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(typeData).map(t => t.charAt(0).toUpperCase() + t.slice(1)),
      datasets: [{
        label: 'Impact by Category',
        data: Object.values(typeData),
        backgroundColor: [
          'rgba(76, 175, 80, 0.2)',
          'rgba(76, 175, 80, 0.3)',
          'rgba(76, 175, 80, 0.4)',
          'rgba(76, 175, 80, 0.5)',
          'rgba(76, 175, 80, 0.6)'
        ],
        borderColor: Array(5).fill('rgba(76, 175, 80, 1)'),
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Amount (in respective units)'
          }
        }
      }
    }
  });
}