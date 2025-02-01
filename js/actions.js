const room = new WebsimSocket();

const ACTION_CONFIGS = {
  transport: {
    unit: 'km',
    label: 'Distance traveled sustainably',
    placeholder: 'Enter distance in kilometers',
    examples: 'e.g., cycling, walking, public transport',
    min: 0,
    max: 1000
  },
  energy: {
    unit: 'kwh',
    label: 'Energy saved',
    placeholder: 'Enter kilowatt hours saved',
    examples: 'e.g., using LED bulbs, turning off unused devices',
    min: 0,
    max: 1000
  },
  food: {
    unit: 'kg',
    label: 'Sustainable food choices',
    placeholder: 'Enter kilograms of sustainable food',
    examples: 'e.g., plant-based meals, local produce',
    min: 0,
    max: 100
  },
  waste: {
    unit: 'kg',
    label: 'Waste reduced/recycled',
    placeholder: 'Enter kilograms of waste',
    examples: 'e.g., recycling, composting',
    min: 0,
    max: 100
  },
  water: {
    unit: 'L',
    label: 'Water saved',
    placeholder: 'Enter liters of water',
    examples: 'e.g., shorter showers, fixing leaks',
    min: 0,
    max: 1000
  }
};

export function setupActions() {
  const form = document.getElementById('actionForm');
  const typeSelect = form.querySelector('[name="actionType"]');
  const amountInput = form.querySelector('[name="amount"]');
  const unitSelect = form.querySelector('[name="unit"]');
  const helpText = document.getElementById('actionHelpText');
  
  // Set up type select options with better labels
  typeSelect.innerHTML = `
    <option value="">Select action type...</option>
    ${Object.entries(ACTION_CONFIGS).map(([value, config]) => `
      <option value="${value}">${config.label}</option>
    `).join('')}
  `;

  // Auto-select unit and update help text when type changes
  typeSelect.addEventListener('change', () => {
    const config = ACTION_CONFIGS[typeSelect.value];
    if (config) {
      unitSelect.value = config.unit;
      amountInput.placeholder = config.placeholder;
      amountInput.min = config.min;
      amountInput.max = config.max;
      helpText.textContent = config.examples;
      helpText.style.display = 'block';
    } else {
      helpText.style.display = 'none';
    }
  });

  // Validate amount input
  amountInput.addEventListener('input', () => {
    const config = ACTION_CONFIGS[typeSelect.value];
    if (config) {
      const value = parseFloat(amountInput.value);
      if (value < config.min) amountInput.value = config.min;
      if (value > config.max) amountInput.value = config.max;
    }
  });

  form.addEventListener('submit', handleActionSubmit);
  
  // Subscribe to action updates
  room.collection('action').subscribe(updateActionList);

  // Initial update
  updateActionList(room.collection('action').getList());
}

async function handleActionSubmit(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const type = formData.get('actionType');
  const amount = parseFloat(formData.get('amount'));
  
  if (!type || !amount || isNaN(amount)) {
    alert('Please fill in all fields correctly');
    return;
  }

  const config = ACTION_CONFIGS[type];
  if (amount < config.min || amount > config.max) {
    alert(`Please enter an amount between ${config.min} and ${config.max}`);
    return;
  }

  const action = {
    type,
    amount,
    unit: config.unit,
    timestamp: new Date().toISOString()
  };

  try {
    await room.collection('action').create(action);
    e.target.reset();
    document.getElementById('actionHelpText').style.display = 'none';
  } catch (error) {
    console.error('Error logging action:', error);
    alert('Error saving action. Please try again.');
  }
}

function formatTimeAgo(timestamp) {
  const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
    }
  }
  
  return 'Just now';
}

function updateActionList(actions) {
  const actionList = document.getElementById('actionList');
  if (!actionList) return;

  actionList.innerHTML = '';

  const userActions = actions
    .filter(action => action.username === room.party.client.username)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  if (userActions.length === 0) {
    actionList.innerHTML = `
      <div class="empty-state">
        <p>No actions logged yet. Start tracking your impact!</p>
      </div>
    `;
    return;
  }

  userActions.forEach(action => {
    const config = ACTION_CONFIGS[action.type];
    const item = document.createElement('div');
    item.className = 'action-item';
    item.innerHTML = `
      <div class="action-type">${config.label}</div>
      <div class="action-details">
        ${action.amount} ${action.unit}
      </div>
      <div class="action-time" title="${new Date(action.timestamp).toLocaleString()}">
        ${formatTimeAgo(action.timestamp)}
      </div>
    `;
    actionList.appendChild(item);
  });
}