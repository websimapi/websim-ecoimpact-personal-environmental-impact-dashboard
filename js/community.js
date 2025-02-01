const leaderboardData = [
  { name: 'Sarah J.', impact: '12.5 tons CO2' },
  { name: 'Michael R.', impact: '10.2 tons CO2' },
  { name: 'Emma L.', impact: '9.8 tons CO2' },
  { name: 'David K.', impact: '8.5 tons CO2' },
  { name: 'Lisa M.', impact: '7.9 tons CO2' }
];

export function setupCommunity() {
  const leaderboard = document.querySelector('.leaderboard-list');
  
  leaderboardData.forEach((user, index) => {
    const item = document.createElement('div');
    item.className = 'leaderboard-item';
    item.innerHTML = `
      <div class="rank">#${index + 1}</div>
      <div class="name">${user.name}</div>
      <div class="impact">${user.impact}</div>
    `;
    leaderboard.appendChild(item);
  });
}