export function setupCharts() {
  const ctx = document.getElementById('impactChart').getContext('2d');
  
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Transport', 'Energy', 'Food', 'Shopping', 'Waste'],
      datasets: [{
        label: 'Daily Impact (kg CO2)',
        data: [2.5, 1.8, 3.2, 1.5, 0.8],
        backgroundColor: [
          'rgba(76, 175, 80, 0.2)',
          'rgba(76, 175, 80, 0.3)',
          'rgba(76, 175, 80, 0.4)',
          'rgba(76, 175, 80, 0.5)',
          'rgba(76, 175, 80, 0.6)'
        ],
        borderColor: [
          'rgba(76, 175, 80, 1)',
          'rgba(76, 175, 80, 1)',
          'rgba(76, 175, 80, 1)',
          'rgba(76, 175, 80, 1)',
          'rgba(76, 175, 80, 1)'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}