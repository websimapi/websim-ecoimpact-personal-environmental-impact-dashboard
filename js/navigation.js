export function setupNavigation() {
  const nav = document.querySelector('nav');
  const views = document.querySelectorAll('.view');
  
  nav.addEventListener('click', (e) => {
    if (e.target.matches('button')) {
      const viewName = e.target.dataset.view;
      
      // Update active button
      nav.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('active', btn === e.target);
      });
      
      // Show selected view
      views.forEach(view => {
        view.classList.toggle('active', view.id === viewName);
      });
    }
  });
}