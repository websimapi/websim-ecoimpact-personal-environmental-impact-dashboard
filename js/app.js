import { setupNavigation } from './navigation.js';
import { setupCharts } from './charts.js';
import { setupActions } from './actions.js';
import { setupCommunity } from './community.js';

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupCharts();
  setupActions();
  setupCommunity();
});