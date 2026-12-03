/**
 * create.js — Personal Thank You Message Creator for ATI Staff with real-time
 * validation, live academic letter preview, localStorage persistence, and Card Studio export.
 */

import {
  getCustomMessages,
  saveCustomMessage,
  deleteCustomMessage,
  clearCustomMessages,
  saveCardDraft,
} from './storage.js';
import { copyTextToClipboard, escapeHtml, showToast } from './ui.js';

const ACADEMIC_TEMPLATES = {
  'Thank You to Lecturers':
    'I would like to express my heartfelt gratitude for your dedication, guidance, encouragement, and continuous support throughout my HND IT academic journey at ATI. Your contribution has made a meaningful difference in my education and personal development.',
  'Appreciation to Academic Staff':
    'I sincerely appreciate your commitment to academic excellence, structured guidance, and continuous support during my HND IT studies at ATI. Your professionalism has inspired my growth every step of the way.',
  'Gratitude to Non-Academic Staff':
    'Thank you for your warm hospitality, everyday diligence, and quiet care in keeping the ATI campus welcoming and orderly throughout my academic journey.',
  'Thank You to Administrative Staff':
    'Thank you for your patient assistance, timely coordination of academic records and examinations, and helpful administrative support throughout my HND IT studies at ATI.',
  'Appreciation to Technical and Support Staff':
    'I am sincerely grateful for your dedicated technical support in maintaining our computer laboratories, networks, and equipment so that every HND IT practical session ran smoothly.',
  'Special Appreciation to All ATI Staff':
    'I would like to express my heartfelt gratitude to every member of the ATI community for creating a supportive, encouraging environment that helped shape my HND IT education and future aspirations.',
};

function getElements() {
  return {
    form: document.getElementById('createMessageForm'),
    studentInput: document.getElementById('studentName'),
    staffInput: document.getElementById('staffName'),
    categorySelect: document.getElementById('staffCategory'),
    messageTextarea: document.getElementById('customMessage'),
    studentError: document.getElementById('studentNameError'),
    staffError: document.getElementById('staffNameError'),
    categoryError: document.getElementById('staffCategoryError'),
    messageError: document.getElementById('customMessageError'),
    charCounter: document.getElementById('charCounter'),
    previewCategory: document.getElementById('previewCategoryLabel'),
    previewStaff: document.getElementById('previewStaffName'),
    previewBody: document.getElementById('previewMessageBody'),
    previewStudent: document.getElementById('previewStudentName'),
    copyBtn: document.getElementById('copyComposedBtn'),
    resetBtn: document.getElementById('resetComposerBtn'),
    sendToCardBtn: document.getElementById('sendToCardBtn'),
    useTemplateBtn: document.getElementById('useTemplateBtn'),
    savedGrid: document.getElementById('savedMessagesGrid'),
    savedEmpty: document.getElementById('savedMessagesEmpty'),
    clearCustomNotesBtn: document.getElementById('clearCustomNotesBtn'),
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

function validateField(fieldName, els) {
  const student = els.studentInput.value.trim();
  const staff = els.staffInput.value.trim();
  const category = els.categorySelect.value.trim();
  const message = els.messageTextarea.value.trim();

  if (fieldName === 'student' || fieldName === 'all') {
    if (student.length < 2) {
      setFieldError(
        els.studentInput,
        els.studentError,
        'Please enter your name (at least 2 characters).'
      );
      if (fieldName === 'student') return false;
    } else {
      setFieldError(els.studentInput, els.studentError, '');
    }
  }

  if (fieldName === 'staff' || fieldName === 'all') {
    if (staff.length < 2) {
      setFieldError(
        els.staffInput,
        els.staffError,
        'Please enter the staff member’s name or role (at least 2 characters).'
      );
      if (fieldName === 'staff') return false;
    } else {
      setFieldError(els.staffInput, els.staffError, '');
    }
  }

  if (fieldName === 'category' || fieldName === 'all') {
    if (!category) {
      setFieldError(
        els.categorySelect,
        els.categoryError,
        'Please select an ATI staff category.'
      );
      if (fieldName === 'category') return false;
    } else {
      setFieldError(els.categorySelect, els.categoryError, '');
    }
  }

  if (fieldName === 'message' || fieldName === 'all') {
    if (message.length < 15) {
      setFieldError(
        els.messageTextarea,
        els.messageError,
        'Please write at least 15 characters of appreciation.'
      );
      if (fieldName === 'message') return false;
    } else {
      setFieldError(els.messageTextarea, els.messageError, '');
    }
  }

  return student.length >= 2 && staff.length >= 2 && Boolean(category) && message.length >= 15;
}

function updateLivePreview(els) {
  const student = els.studentInput.value.trim() || '[Student Name]';
  const staff = els.staffInput.value.trim() || "[Staff Member's Name]";
  const category = els.categorySelect.value.trim() || 'Unselected';
  const rawMessage = els.messageTextarea.value;
  const trimmedMessage = rawMessage.trim();

  els.previewCategory.textContent = `Category · ${category}`;
  els.previewStaff.textContent = `Dear ${staff},`;
  els.previewBody.textContent =
    trimmedMessage || ACADEMIC_TEMPLATES['Thank You to Lecturers'];
  els.previewStudent.innerHTML = `With sincere appreciation,<br />${escapeHtml(student)}`;
  els.charCounter.textContent = `${rawMessage.length} / 500 characters`;
}

function buildComposedText(els) {
  const student = els.studentInput.value.trim();
  const staff = els.staffInput.value.trim();
  const message = els.messageTextarea.value.trim();
  return `Dear ${staff},\n\n${message}\n\nThank you for everything you have done.\n\nWith sincere appreciation,\n${student}`;
}

function createRecordFromForm(els) {
  return {
    id: `tribute-${Date.now()}`,
    student: els.studentInput.value.trim(),
    staff: els.staffInput.value.trim(),
    category: els.categorySelect.value.trim(),
    message: els.messageTextarea.value.trim(),
    createdAt: new Date().toISOString(),
  };
}

function renderSavedNotes(els) {
  if (!els.savedGrid || !els.savedEmpty) return;

  const notes = getCustomMessages();
  els.savedGrid.innerHTML = '';

  if (notes.length === 0) {
    els.savedGrid.hidden = true;
    els.savedEmpty.hidden = false;
    if (els.clearCustomNotesBtn) els.clearCustomNotesBtn.hidden = true;
    return;
  }

  els.savedGrid.hidden = false;
  els.savedEmpty.hidden = true;
  if (els.clearCustomNotesBtn) els.clearCustomNotesBtn.hidden = false;

  notes.forEach((note) => {
    const card = document.createElement('article');
    card.className = 'message-card';
    const formattedDate = new Date(note.createdAt).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    card.innerHTML = `
      <div>
        <div class="message-card-header">
          <p class="meta-line">${escapeHtml(note.category)} &middot; ${escapeHtml(formattedDate)}</p>
        </div>
        <p class="meta-line" style="margin-top: 0.35rem; color: var(--light-gold);">To ${escapeHtml(note.staff)} from ${escapeHtml(note.student)}</p>
        <blockquote class="message-quote" style="margin-top: 0.75rem;">&ldquo;${escapeHtml(note.message)}&rdquo;</blockquote>
      </div>
      <div class="message-card-actions">
        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="icon-action-btn" data-note-action="copy">Copy</button>
          <button type="button" class="icon-action-btn" data-note-action="load">Edit</button>
          <button type="button" class="delete-entry-btn" data-note-action="delete">Delete</button>
        </div>
        <button type="button" class="text-link-btn" data-note-action="card">Card &rarr;</button>
      </div>
    `;

    card.querySelector('[data-note-action="copy"]').addEventListener('click', async () => {
      const text = `Dear ${note.staff},\n\n${note.message}\n\nThank you for everything you have done.\n\nWith sincere appreciation,\n${note.student}`;
      const ok = await copyTextToClipboard(text);
      showToast(ok ? 'Tribute message copied to clipboard.' : 'Clipboard access failed.', !ok);
    });

    card.querySelector('[data-note-action="load"]').addEventListener('click', () => {
      els.studentInput.value = note.student;
      els.staffInput.value = note.staff;
      els.categorySelect.value = note.category;
      els.messageTextarea.value = note.message;
      validateField('all', els);
      updateLivePreview(els);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Tribute loaded into composer.');
    });

    card.querySelector('[data-note-action="delete"]').addEventListener('click', () => {
      deleteCustomMessage(note.id);
      renderSavedNotes(els);
      showToast('Saved tribute removed.');
    });

    card.querySelector('[data-note-action="card"]').addEventListener('click', () => {
      saveCardDraft({
        occasion: note.category,
        headline: 'With Sincere Appreciation',
        recipient: `Dear ${note.staff},`,
        body: note.message,
        sender: `With sincere appreciation, ${note.student}`,
      });
      window.location.href = './cards.html';
    });

    els.savedGrid.appendChild(card);
  });
}

function initCreatePage() {
  const els = getElements();
  if (!els.form) return;

  els.studentInput.addEventListener('input', () => {
    if (els.studentInput.classList.contains('is-invalid')) validateField('student', els);
    updateLivePreview(els);
  });
  els.studentInput.addEventListener('blur', () => validateField('student', els));

  els.staffInput.addEventListener('input', () => {
    if (els.staffInput.classList.contains('is-invalid')) validateField('staff', els);
    updateLivePreview(els);
  });
  els.staffInput.addEventListener('blur', () => validateField('staff', els));

  els.categorySelect.addEventListener('change', () => {
    validateField('category', els);
    updateLivePreview(els);
  });

  els.messageTextarea.addEventListener('input', () => {
    if (els.messageTextarea.classList.contains('is-invalid')) validateField('message', els);
    updateLivePreview(els);
  });
  els.messageTextarea.addEventListener('blur', () => validateField('message', els));

  // Generate Thank You Message (validates, updates preview, saves locally)
  els.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateField('all', els)) {
      showToast('Please complete all highlighted fields before generating.', true);
      return;
    }

    const record = createRecordFromForm(els);
    saveCustomMessage(record);
    updateLivePreview(els);
    renderSavedNotes(els);
    showToast(`Thank you message generated and saved for ${record.staff}.`);
  });

  els.copyBtn.addEventListener('click', async () => {
    if (!validateField('all', els)) {
      showToast('Please complete all fields before copying your message.', true);
      return;
    }
    const ok = await copyTextToClipboard(buildComposedText(els));
    showToast(ok ? 'Formatted appreciation letter copied to clipboard.' : 'Unable to copy message.', !ok);
  });

  els.sendToCardBtn.addEventListener('click', () => {
    if (!validateField('all', els)) {
      showToast('Please complete all fields before opening the Digital Card Studio.', true);
      return;
    }
    const record = createRecordFromForm(els);
    saveCustomMessage(record);
    saveCardDraft({
      occasion: record.category,
      headline: 'With Sincere Appreciation',
      recipient: `Dear ${record.staff},`,
      body: record.message,
      sender: `With sincere appreciation, ${record.student}`,
    });
    window.location.href = './cards.html';
  });

  els.useTemplateBtn.addEventListener('click', () => {
    const selectedCategory = els.categorySelect.value || 'Thank You to Lecturers';
    if (!els.categorySelect.value) {
      els.categorySelect.value = selectedCategory;
    }
    els.messageTextarea.value = ACADEMIC_TEMPLATES[selectedCategory];
    validateField('category', els);
    validateField('message', els);
    updateLivePreview(els);
    showToast(`Respectful template inserted for ${selectedCategory}.`);
  });

  els.resetBtn.addEventListener('click', () => {
    els.form.reset();
    setFieldError(els.studentInput, els.studentError, '');
    setFieldError(els.staffInput, els.staffError, '');
    setFieldError(els.categorySelect, els.categoryError, '');
    setFieldError(els.messageTextarea, els.messageError, '');
    updateLivePreview(els);
    showToast('Composer form reset.');
  });

  if (els.clearCustomNotesBtn) {
    els.clearCustomNotesBtn.addEventListener('click', () => {
      clearCustomMessages();
      renderSavedNotes(els);
      showToast('All locally saved tributes cleared.');
    });
  }

  updateLivePreview(els);
  renderSavedNotes(els);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCreatePage);
} else {
  initCreatePage();
}
