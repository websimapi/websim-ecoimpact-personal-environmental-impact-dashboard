const actions = [
  {
    title: 'Switch to LED Bulbs',
    description: 'Replace your old bulbs with LED alternatives to save energy and reduce costs.',
    impact: '120 kg CO2/year',
    difficulty: 'Easy'
  },
  {
    title: 'Start Composting',
    description: 'Reduce waste and create nutrient-rich soil by composting food scraps.',
    impact: '90 kg CO2/year',
    difficulty: 'Medium'
  },
  {
    title: 'Use Public Transport',
    description: 'Take public transport instead of driving to reduce emissions.',
    impact: '2,400 kg CO2/year',
    difficulty: 'Medium'
  }
];

export function setupActions() {
  const container = document.querySelector('.action-cards');
  
  actions.forEach(action => {
    const card = document.createElement('div');
    card.className = 'action-card';
    card.innerHTML = `
      <h3>${action.title}</h3>
      <p>${action.description}</p>
      <div class="action-meta">
        <span>Impact: ${action.impact}</span>
        <span>Difficulty: ${action.difficulty}</span>
      </div>
    `;
    container.appendChild(card);
  });
}