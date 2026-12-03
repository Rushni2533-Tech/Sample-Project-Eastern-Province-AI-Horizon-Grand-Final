/**
 * home.js — Home page dynamic featured gratitude cards renderer.
 */

import { THANK_YOU_MESSAGES } from './data.js';
import { createMessageCardElement } from './ui.js';

function renderFeaturedMessages() {
  const container = document.getElementById('featuredMessagesGrid');
  if (!container) return;

  const featured = THANK_YOU_MESSAGES.filter((item) => item.featured).slice(0, 3);
  container.innerHTML = '';

  featured.forEach((item) => {
    container.appendChild(createMessageCardElement(item));
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderFeaturedMessages);
} else {
  renderFeaturedMessages();
}
