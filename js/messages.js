/**
 * messages.js — Dynamic message library filtering, search, favourites, and DOM rendering.
 */

import { THANK_YOU_MESSAGES } from './data.js';
import { getFavorites } from './storage.js';
import { createMessageCardElement } from './ui.js';

const state = {
  category: 'All',
  searchQuery: '',
  favoritesOnly: false,
};

function getElements() {
  return {
    grid: document.getElementById('messagesGrid'),
    emptyState: document.getElementById('messagesEmptyState'),
    searchInput: document.getElementById('messageSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    favoritesToggleBtn: document.getElementById('favoritesToggleBtn'),
    favoritesCount: document.getElementById('favoritesCount'),
    resultsSummary: document.getElementById('resultsSummary'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  };
}

function updateFavoritesBadge(els) {
  const favorites = getFavorites();
  if (els.favoritesCount) {
    els.favoritesCount.textContent = String(favorites.length);
  }
}

function getFilteredMessages() {
  const favorites = getFavorites();
  const query = state.searchQuery.trim().toLowerCase();

  return THANK_YOU_MESSAGES.filter((item) => {
    const matchesCategory = state.category === 'All' || item.category === state.category;
    const matchesFavorite = !state.favoritesOnly || favorites.includes(item.id);
    const matchesSearch =
      !query ||
      item.text.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.occasion.toLowerCase().includes(query);

    return matchesCategory && matchesFavorite && matchesSearch;
  });
}

function renderMessages() {
  const els = getElements();
  if (!els.grid) return;

  updateFavoritesBadge(els);
  const filtered = getFilteredMessages();

  els.grid.innerHTML = '';

  if (filtered.length === 0) {
    els.grid.hidden = true;
    if (els.emptyState) els.emptyState.hidden = false;
  } else {
    els.grid.hidden = false;
    if (els.emptyState) els.emptyState.hidden = true;

    filtered.forEach((item) => {
      const cardEl = createMessageCardElement(item, {
        onFavoriteChange: () => {
          updateFavoritesBadge(els);
          if (state.favoritesOnly) {
            renderMessages();
          }
        },
      });
      els.grid.appendChild(cardEl);
    });
  }

  if (els.resultsSummary) {
    const scopeText = state.favoritesOnly ? 'saved favourite' : 'curated';
    const noun = filtered.length === 1 ? 'message' : 'messages';
    els.resultsSummary.textContent = `Showing ${filtered.length} ${scopeText} ${noun}`;
  }
}

function initMessagesPage() {
  const els = getElements();
  if (!els.grid) return;

  els.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.category = tab.getAttribute('data-category') || 'All';
      els.filterTabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });
      renderMessages();
    });
  });

  if (els.searchInput) {
    els.searchInput.addEventListener('input', (event) => {
      state.searchQuery = event.target.value;
      if (els.clearSearchBtn) {
        els.clearSearchBtn.hidden = state.searchQuery.length === 0;
      }
      renderMessages();
    });
  }

  if (els.clearSearchBtn && els.searchInput) {
    els.clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      els.searchInput.value = '';
      els.clearSearchBtn.hidden = true;
      els.searchInput.focus();
      renderMessages();
    });
  }

  if (els.favoritesToggleBtn) {
    els.favoritesToggleBtn.addEventListener('click', () => {
      state.favoritesOnly = !state.favoritesOnly;
      els.favoritesToggleBtn.setAttribute('aria-pressed', String(state.favoritesOnly));
      renderMessages();
    });
  }

  if (els.resetFiltersBtn) {
    els.resetFiltersBtn.addEventListener('click', () => {
      state.category = 'All';
      state.searchQuery = '';
      state.favoritesOnly = false;

      if (els.searchInput) els.searchInput.value = '';
      if (els.clearSearchBtn) els.clearSearchBtn.hidden = true;
      if (els.favoritesToggleBtn) {
        els.favoritesToggleBtn.setAttribute('aria-pressed', 'false');
      }

      els.filterTabs.forEach((tab) => {
        const isAll = tab.getAttribute('data-category') === 'All';
        tab.classList.toggle('is-active', isAll);
        tab.setAttribute('aria-selected', String(isAll));
      });

      renderMessages();
    });
  }

  renderMessages();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMessagesPage);
} else {
  initMessagesPage();
}
