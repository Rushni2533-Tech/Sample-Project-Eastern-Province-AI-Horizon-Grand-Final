/**
 * ui.js — Shared UI utilities: mobile drawer, theme customizer, toast notifications,
 * safe HTML escaping, clipboard copy, and reusable message card builder.
 */

import {
  getFavorites,
  toggleFavoriteId,
  saveCardDraft,
  getThemeMode,
  setThemeMode,
} from './storage.js';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message, isError = false) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item${isError ? ' is-error' : ''}`;
  toast.textContent = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    window.setTimeout(() => toast.remove(), 200);
  }, 3200);
}

export async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback handles restricted clipboard permissions
  }

  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    helper.remove();
    return ok;
  } catch {
    return false;
  }
}

export function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function applyTheme(theme) {
  const validThemes = ['royal', 'obsidian', 'champagne'];
  const resolved = validThemes.includes(theme) ? theme : 'royal';

  if (resolved === 'royal') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', resolved);
  }

  document.querySelectorAll('[data-theme-option]').forEach((btn) => {
    const active = btn.getAttribute('data-theme-option') === resolved;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function initThemeSwitcher() {
  const savedTheme = getThemeMode();
  applyTheme(savedTheme);

  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('data-theme-option') || 'royal';
      applyTheme(selected);
      setThemeMode(selected);
      showToast(`Atmosphere updated to ${button.textContent.trim()}.`);
    });
  });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (!toggleBtn || !drawer) return;

  const setOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isCurrentlyOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
}

function initFooterUtilities() {
  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

export function createMessageCardElement(messageItem, { onFavoriteChange } = {}) {
  const favorites = getFavorites();
  const isFav = favorites.includes(messageItem.id);
  const words = countWords(messageItem.text);

  const card = document.createElement('article');
  card.className = 'message-card';
  card.dataset.messageId = messageItem.id;

  card.innerHTML = `
    <div>
      <div class="message-card-header">
        <p class="meta-line">${escapeHtml(messageItem.category)} &middot; <span class="tabular-nums">${words} words</span></p>
      </div>
      <blockquote class="message-quote">&ldquo;${escapeHtml(messageItem.text)}&rdquo;</blockquote>
      <p class="message-context">Focus: ${escapeHtml(messageItem.occasion)}</p>
    </div>

    <div class="message-card-actions">
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <button type="button" class="icon-action-btn" data-action="copy">
          Copy
        </button>
        <button
          type="button"
          class="icon-action-btn ${isFav ? 'is-favorited' : ''}"
          data-action="favorite"
          aria-pressed="${String(isFav)}"
        >
          ${isFav ? 'Saved' : 'Save'}
        </button>
      </div>
      <button type="button" class="text-link-btn" data-action="use-card">
        Use in Card &rarr;
      </button>
    </div>
  `;

  const copyBtn = card.querySelector('[data-action="copy"]');
  const favBtn = card.querySelector('[data-action="favorite"]');
  const useCardBtn = card.querySelector('[data-action="use-card"]');

  copyBtn.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(messageItem.text);
    if (ok) {
      copyBtn.textContent = 'Copied';
      showToast('Appreciation message copied to clipboard.');
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1500);
    } else {
      showToast('Unable to access clipboard automatically.', true);
    }
  });

  favBtn.addEventListener('click', () => {
    const result = toggleFavoriteId(messageItem.id);
    favBtn.classList.toggle('is-favorited', result.isFavorited);
    favBtn.setAttribute('aria-pressed', String(result.isFavorited));
    favBtn.textContent = result.isFavorited ? 'Saved' : 'Save';
    showToast(
      result.isFavorited ? 'Added to your favourite tributes.' : 'Removed from favourites.'
    );
    if (typeof onFavoriteChange === 'function') {
      onFavoriteChange(result.favorites);
    }
  });

  useCardBtn.addEventListener('click', () => {
    saveCardDraft({
      occasion: messageItem.category,
      headline: 'With Sincere Appreciation',
      recipient: 'Dear ATI Staff Member,',
      body: messageItem.text,
      sender: 'With sincere appreciation, HND IT Student',
    });
    window.location.href = './cards.html';
  });

  return card;
}

export function initSharedUI() {
  initThemeSwitcher();
  initMobileMenu();
  initFooterUtilities();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSharedUI);
} else {
  initSharedUI();
}
