/**
 * gallery.js — ATI Staff Appreciation Gallery rendering 7 staff group tributes
 * and enabling students to add authentic staff entries & authorised photographs locally.
 */

import { STAFF_GALLERY_GROUPS } from './data.js';
import {
  getGalleryEntries,
  addGalleryEntry,
  deleteGalleryEntry,
  clearGalleryEntries,
  saveCardDraft,
} from './storage.js';
import { copyTextToClipboard, escapeHtml, showToast } from './ui.js';

const MAX_PHOTO_BYTES = 800 * 1024; // 800 KB keeps localStorage reliable

let pendingPhotoDataUrl = '';

function getElements() {
  return {
    groupsGrid: document.getElementById('staffGroupsGrid'),
    form: document.getElementById('staffEntryForm'),
    nameInput: document.getElementById('galleryStaffName'),
    roleSelect: document.getElementById('galleryStaffRole'),
    photoInput: document.getElementById('galleryStaffPhoto'),
    photoLabel: document.getElementById('galleryPhotoPreviewName'),
    messageTextarea: document.getElementById('galleryStaffMessage'),
    nameError: document.getElementById('galleryStaffNameError'),
    roleError: document.getElementById('galleryStaffRoleError'),
    messageError: document.getElementById('galleryStaffMessageError'),
    resetBtn: document.getElementById('resetGalleryFormBtn'),
    customList: document.getElementById('customGalleryList'),
    customEmpty: document.getElementById('customGalleryEmpty'),
    customCount: document.getElementById('customGalleryCount'),
    clearAllBtn: document.getElementById('clearGalleryEntriesBtn'),
  };
}

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  if (message) {
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function renderStaffGroups(container) {
  if (!container) return;
  container.innerHTML = '';

  STAFF_GALLERY_GROUPS.forEach((group) => {
    const card = document.createElement('article');
    card.className = `gallery-group-card${group.fullSpan ? ' is-full-span' : ''}`;

    card.innerHTML = `
      <div>
        <p class="pillar-index">${escapeHtml(group.index)}. ${escapeHtml(group.roleFocus)}</p>
        <h3 class="pillar-title">${escapeHtml(group.title)}</h3>
        <p class="pillar-text">${escapeHtml(group.message)}</p>
      </div>
      <div class="message-card-actions">
        <button type="button" class="icon-action-btn" data-group-action="copy">
          Copy Tribute
        </button>
        <button type="button" class="text-link-btn" data-group-action="card">
          Create Card for Group &rarr;
        </button>
      </div>
    `;

    card.querySelector('[data-group-action="copy"]').addEventListener('click', async () => {
      const ok = await copyTextToClipboard(`${group.title}\n\n${group.message}`);
      showToast(ok ? `${group.title} tribute copied.` : 'Unable to copy tribute.', !ok);
    });

    card.querySelector('[data-group-action="card"]').addEventListener('click', () => {
      saveCardDraft({
        occasion: group.title,
        headline: 'A Tribute to Our Dedicated ATI Staff',
        recipient: `Dear ${group.title},`,
        body: group.message,
        sender: 'With sincere appreciation, HND IT Student',
      });
      window.location.href = './cards.html';
    });

    container.appendChild(card);
  });
}

function validateGalleryField(target, els) {
  const name = els.nameInput.value.trim();
  const role = els.roleSelect.value.trim();
  const message = els.messageTextarea.value.trim();

  if (target === 'name' || target === 'all') {
    if (name.length < 2) {
      setFieldError(els.nameInput, els.nameError, 'Please enter an authentic staff name.');
      if (target === 'name') return false;
    } else {
      setFieldError(els.nameInput, els.nameError, '');
    }
  }

  if (target === 'role' || target === 'all') {
    if (!role) {
      setFieldError(els.roleSelect, els.roleError, 'Please select the staff group or department.');
      if (target === 'role') return false;
    } else {
      setFieldError(els.roleSelect, els.roleError, '');
    }
  }

  if (target === 'message' || target === 'all') {
    if (message.length < 12) {
      setFieldError(
        els.messageTextarea,
        els.messageError,
        'Please write a personal appreciation note (minimum 12 characters).'
      );
      if (target === 'message') return false;
    } else {
      setFieldError(els.messageTextarea, els.messageError, '');
    }
  }

  return name.length >= 2 && Boolean(role) && message.length >= 12;
}

function getInitials(name) {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'A';
}

function renderCustomEntries(els) {
  if (!els.customList) return;
  const entries = getGalleryEntries();

  if (els.customCount) {
    const noun = entries.length === 1 ? 'entry' : 'entries';
    els.customCount.textContent = `${entries.length} authentic ${noun}`;
  }

  els.customList.innerHTML = '';

  if (entries.length === 0) {
    els.customList.hidden = true;
    if (els.customEmpty) els.customEmpty.hidden = false;
    if (els.clearAllBtn) els.clearAllBtn.hidden = true;
    return;
  }

  els.customList.hidden = false;
  if (els.customEmpty) els.customEmpty.hidden = true;
  if (els.clearAllBtn) els.clearAllBtn.hidden = false;

  entries.forEach((entry) => {
    const card = document.createElement('article');
    card.className = 'staff-entry-card';

    const mediaMarkup = entry.photoDataUrl
      ? `<img src="${escapeHtml(entry.photoDataUrl)}" alt="Authorised photograph of ${escapeHtml(entry.name)}" class="staff-avatar" />`
      : `<div class="staff-monogram" aria-hidden="true">${escapeHtml(getInitials(entry.name))}</div>`;

    card.innerHTML = `
      ${mediaMarkup}
      <div class="staff-entry-content">
        <div class="feedback-entry-top">
          <div>
            <h4 class="feedback-subject">${escapeHtml(entry.name)}</h4>
            <p class="meta-line">${escapeHtml(entry.role)}</p>
          </div>
          <button type="button" class="delete-entry-btn" aria-label="Remove tribute entry">Remove</button>
        </div>
        <p class="feedback-body" style="margin-top: 0.5rem;">&ldquo;${escapeHtml(entry.message)}&rdquo;</p>
      </div>
    `;

    card.querySelector('.delete-entry-btn').addEventListener('click', () => {
      deleteGalleryEntry(entry.id);
      renderCustomEntries(els);
      showToast('Staff tribute entry removed.');
    });

    els.customList.appendChild(card);
  });
}

function initGalleryPage() {
  const els = getElements();
  renderStaffGroups(els.groupsGrid);
  renderCustomEntries(els);

  if (!els.form) return;

  els.nameInput.addEventListener('blur', () => validateGalleryField('name', els));
  els.roleSelect.addEventListener('change', () => validateGalleryField('role', els));
  els.messageTextarea.addEventListener('blur', () => validateGalleryField('message', els));

  if (els.photoInput) {
    els.photoInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        pendingPhotoDataUrl = '';
        if (els.photoLabel) {
          els.photoLabel.textContent = 'No photograph selected — a gold crest monogram will be shown.';
        }
        return;
      }

      if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file.', true);
        els.photoInput.value = '';
        pendingPhotoDataUrl = '';
        return;
      }

      if (file.size > MAX_PHOTO_BYTES) {
        showToast('Please choose an image smaller than 800 KB for local browser storage.', true);
        els.photoInput.value = '';
        pendingPhotoDataUrl = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        pendingPhotoDataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (els.photoLabel) {
          els.photoLabel.textContent = `Authorised photo ready: ${file.name}`;
        }
      };
      reader.readAsDataURL(file);
    });
  }

  els.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateGalleryField('all', els)) {
      showToast('Please complete all required tribute fields.', true);
      return;
    }

    const entry = {
      id: `staff-${Date.now()}`,
      name: els.nameInput.value.trim(),
      role: els.roleSelect.value.trim(),
      message: els.messageTextarea.value.trim(),
      photoDataUrl: pendingPhotoDataUrl,
      createdAt: new Date().toISOString(),
    };

    const result = addGalleryEntry(entry);
    if (!result.ok) {
      showToast('Browser storage limit reached. Try removing older photos first.', true);
      return;
    }

    pendingPhotoDataUrl = '';
    els.form.reset();
    if (els.photoLabel) {
      els.photoLabel.textContent = 'No photograph selected — a gold crest monogram will be shown.';
    }
    setFieldError(els.nameInput, els.nameError, '');
    setFieldError(els.roleSelect, els.roleError, '');
    setFieldError(els.messageTextarea, els.messageError, '');
    renderCustomEntries(els);
    showToast(`Added tribute for ${entry.name} to local gallery.`);
  });

  if (els.resetBtn) {
    els.resetBtn.addEventListener('click', () => {
      pendingPhotoDataUrl = '';
      els.form.reset();
      if (els.photoLabel) {
        els.photoLabel.textContent = 'No photograph selected — a gold crest monogram will be shown.';
      }
      setFieldError(els.nameInput, els.nameError, '');
      setFieldError(els.roleSelect, els.roleError, '');
      setFieldError(els.messageTextarea, els.messageError, '');
      showToast('Gallery tribute form reset.');
    });
  }

  if (els.clearAllBtn) {
    els.clearAllBtn.addEventListener('click', () => {
      clearGalleryEntries();
      renderCustomEntries(els);
      showToast('All student-added staff entries cleared.');
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGalleryPage);
} else {
  initGalleryPage();
}
