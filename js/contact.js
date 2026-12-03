/**
 * contact.js — Contact & Feedback form validation and localStorage submission history.
 */

import {
  getFeedbackHistory,
  addFeedbackEntry,
  deleteFeedbackEntry,
  clearFeedbackHistory,
} from './storage.js';
import { escapeHtml, showToast } from './ui.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getElements() {
  return {
    form: document.getElementById('contactForm'),
    nameInput: document.getElementById('contactName'),
    emailInput: document.getElementById('contactEmail'),
    subjectInput: document.getElementById('contactSubject'),
    messageInput: document.getElementById('contactMessage'),
    nameError: document.getElementById('contactNameError'),
    emailError: document.getElementById('contactEmailError'),
    subjectError: document.getElementById('contactSubjectError'),
    messageError: document.getElementById('contactMessageError'),
    successBanner: document.getElementById('contactSuccessBanner'),
    resetBtn: document.getElementById('resetContactBtn'),
    historyList: document.getElementById('feedbackHistoryList'),
    emptyState: document.getElementById('feedbackEmptyState'),
    feedbackCount: document.getElementById('feedbackCount'),
    clearAllBtn: document.getElementById('clearFeedbackBtn'),
  };
}

function setFieldError(inputEl, errorEl, errorMessage) {
  if (!inputEl || !errorEl) return;
  if (errorMessage) {
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = errorMessage;
    errorEl.hidden = false;
  } else {
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function validateContactField(target, els) {
  const name = els.nameInput.value.trim();
  const email = els.emailInput.value.trim();
  const subject = els.subjectInput.value.trim();
  const message = els.messageInput.value.trim();

  if (target === 'name' || target === 'all') {
    if (name.length < 2) {
      setFieldError(els.nameInput, els.nameError, 'Please enter your full name (minimum 2 characters).');
      if (target === 'name') return false;
    } else {
      setFieldError(els.nameInput, els.nameError, '');
    }
  }

  if (target === 'email' || target === 'all') {
    if (!EMAIL_PATTERN.test(email)) {
      setFieldError(els.emailInput, els.emailError, 'Please enter a valid email address.');
      if (target === 'email') return false;
    } else {
      setFieldError(els.emailInput, els.emailError, '');
    }
  }

  if (target === 'subject' || target === 'all') {
    if (subject.length < 3) {
      setFieldError(els.subjectInput, els.subjectError, 'Please enter a subject (minimum 3 characters).');
      if (target === 'subject') return false;
    } else {
      setFieldError(els.subjectInput, els.subjectError, '');
    }
  }

  if (target === 'message' || target === 'all') {
    if (message.length < 15) {
      setFieldError(
        els.messageInput,
        els.messageError,
        'Please write at least 15 characters in your message.'
      );
      if (target === 'message') return false;
    } else {
      setFieldError(els.messageInput, els.messageError, '');
    }
  }

  return (
    name.length >= 2 &&
    EMAIL_PATTERN.test(email) &&
    subject.length >= 3 &&
    message.length >= 15
  );
}

function renderFeedbackHistory(els) {
  if (!els.historyList) return;
  const entries = getFeedbackHistory();

  if (els.feedbackCount) {
    const noun = entries.length === 1 ? 'entry' : 'entries';
    els.feedbackCount.textContent = `${entries.length} stored ${noun}`;
  }

  els.historyList.innerHTML = '';

  if (entries.length === 0) {
    els.historyList.hidden = true;
    if (els.emptyState) els.emptyState.hidden = false;
    if (els.clearAllBtn) els.clearAllBtn.hidden = true;
    return;
  }

  els.historyList.hidden = false;
  if (els.emptyState) els.emptyState.hidden = true;
  if (els.clearAllBtn) els.clearAllBtn.hidden = false;

  entries.forEach((entry) => {
    const item = document.createElement('article');
    item.className = 'feedback-entry';

    const dateLabel = new Date(entry.submittedAt).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    item.innerHTML = `
      <div class="feedback-entry-top">
        <div>
          <h3 class="feedback-subject">${escapeHtml(entry.subject)}</h3>
          <p class="meta-line">${escapeHtml(entry.name)} &middot; ${escapeHtml(entry.email)} &middot; ${escapeHtml(dateLabel)}</p>
        </div>
        <button type="button" class="delete-entry-btn" aria-label="Delete feedback entry">Delete</button>
      </div>
      <p class="feedback-body">${escapeHtml(entry.message)}</p>
    `;

    item.querySelector('.delete-entry-btn').addEventListener('click', () => {
      deleteFeedbackEntry(entry.id);
      renderFeedbackHistory(els);
      showToast('Feedback entry deleted from local history.');
    });

    els.historyList.appendChild(item);
  });
}

function clearAllErrors(els) {
  setFieldError(els.nameInput, els.nameError, '');
  setFieldError(els.emailInput, els.emailError, '');
  setFieldError(els.subjectInput, els.subjectError, '');
  setFieldError(els.messageInput, els.messageError, '');
}

function initContactPage() {
  const els = getElements();
  if (!els.form) return;

  const wireLiveValidation = (inputEl, key) => {
    inputEl.addEventListener('input', () => {
      if (inputEl.classList.contains('is-invalid')) {
        validateContactField(key, els);
      }
      if (els.successBanner) els.successBanner.hidden = true;
    });
    inputEl.addEventListener('blur', () => validateContactField(key, els));
  };

  wireLiveValidation(els.nameInput, 'name');
  wireLiveValidation(els.emailInput, 'email');
  wireLiveValidation(els.subjectInput, 'subject');
  wireLiveValidation(els.messageInput, 'message');

  els.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateContactField('all', els)) {
      showToast('Please resolve the highlighted validation errors.', true);
      return;
    }

    const entry = {
      id: `fb-${Date.now()}`,
      name: els.nameInput.value.trim(),
      email: els.emailInput.value.trim(),
      subject: els.subjectInput.value.trim(),
      message: els.messageInput.value.trim(),
      submittedAt: new Date().toISOString(),
    };

    addFeedbackEntry(entry);
    renderFeedbackHistory(els);
    els.form.reset();
    clearAllErrors(els);

    if (els.successBanner) els.successBanner.hidden = false;
    showToast('Feedback saved locally in browser storage.');
  });

  if (els.resetBtn) {
    els.resetBtn.addEventListener('click', () => {
      els.form.reset();
      clearAllErrors(els);
      if (els.successBanner) els.successBanner.hidden = true;
      showToast('Contact form cleared.');
    });
  }

  if (els.clearAllBtn) {
    els.clearAllBtn.addEventListener('click', () => {
      clearFeedbackHistory();
      renderFeedbackHistory(els);
      showToast('All local feedback entries cleared.');
    });
  }

  renderFeedbackHistory(els);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactPage);
} else {
  initContactPage();
}
