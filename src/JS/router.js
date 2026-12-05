import { renderDashboard } from './pages/dashboard';
import { renderSubpage } from './pages/subpages';

export class Router {
  constructor(container) {
    this.container = container;
    this.currentPage = 'dashboard';
  }

  navigate(pageKey, state) {
    this.currentPage = pageKey;

    document.querySelectorAll('.menu-link').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.page === pageKey);
    });

    if (pageKey === 'dashboard') {
      renderDashboard(this.container, state);
    } else {
      renderSubpage(this.container, pageKey, state);
    }
  }
}