const room = new WebsimSocket();

export function setupActions() {
  const form = document.getElementById('actionForm');
  form.addEventListener('submit', handleActionSubmit);
  
  // Subscribe to action updates
  room.collection('action').subscribe(updateActionList);
}

async function handleActionSubmit(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const action = {
    type: formData.get('actionType'),
    amount: parseFloat(formData.get('amount')),
    unit: formData.get('unit'),
    timestamp: new Date().toISOString()
  };

  try {
    await room.collection('action').create(action);
    e.target.reset();
  } catch (error) {
    console.error('Error logging action:', error);
  }
}

function updateActionList(actions) {
  const actionList = document.getElementById('actionList');
  actionList.innerHTML = '';

  const userActions = actions
    .filter(action => action.username === room.party.client.username)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  userActions.forEach(action => {
    const item = document.createElement('div');
    item.className = 'action-item';
    item.innerHTML = `
      <div class="action-type">${action.type}</div>
      <div class="action-details">
        ${action.amount} ${action.unit}
      </div>
      <div class="action-time">
        ${new Date(action.timestamp).toLocaleDateString()}
      </div>
    `;
    actionList.appendChild(item);
  });
}