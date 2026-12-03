/**
 * cards.js — Digital Appreciation Card Studio for ATI Staff with live preview,
 * preset headings, 4 stationery templates, foil finishes, and HTML5 Canvas PNG export.
 */

import { CARD_DESIGNS } from './data.js';
import { getCardDraft, saveCardDraft, clearCardDraft } from './storage.js';
import { copyTextToClipboard, showToast } from './ui.js';

const DEFAULT_CARD_STATE = {
  design: 'royal-filigree',
  foil: 'metallic',
  occasion: 'HND IT Student Tribute',
  headline: 'Thank You, Dear Lecturer',
  recipient: 'Dear ATI Staff Member,',
  body: 'Thank you for sharing your knowledge, offering patient guidance, and encouraging every step of my HND IT journey at ATI. Your dedication has made a lasting difference.',
  sender: 'With sincere appreciation, HND IT Student',
};

const cardState = { ...DEFAULT_CARD_STATE };

function getElements() {
  return {
    designButtons: document.querySelectorAll('.design-option'),
    foilSelect: document.getElementById('cardFoilStyle'),
    headingPresetSelect: document.getElementById('cardHeadingPreset'),
    occasionInput: document.getElementById('cardOccasion'),
    headlineInput: document.getElementById('cardHeadline'),
    recipientInput: document.getElementById('cardRecipient'),
    bodyInput: document.getElementById('cardBody'),
    senderInput: document.getElementById('cardSender'),
    cardEl: document.getElementById('digitalCardPreview'),
    activeDesignLabel: document.getElementById('activeDesignLabel'),
    previewOccasion: document.getElementById('previewCardOccasion'),
    previewHeadline: document.getElementById('previewCardHeadline'),
    previewRecipient: document.getElementById('previewCardRecipient'),
    previewBody: document.getElementById('previewCardBody'),
    previewSender: document.getElementById('previewCardSender'),
    downloadBtn: document.getElementById('downloadCardBtn'),
    copyTextBtn: document.getElementById('copyCardTextBtn'),
    resetBtn: document.getElementById('resetCardBtn'),
    canvas: document.getElementById('cardExportCanvas'),
  };
}

function syncCardPreview(els) {
  if (!els.cardEl) return;

  Object.keys(CARD_DESIGNS).forEach((key) => {
    els.cardEl.classList.remove(`theme-${key}`);
  });
  els.cardEl.classList.add(`theme-${cardState.design}`);

  els.cardEl.classList.remove('foil-metallic', 'foil-champagne', 'foil-ivory');
  els.cardEl.classList.add(`foil-${cardState.foil}`);

  const designMeta = CARD_DESIGNS[cardState.design] || CARD_DESIGNS['royal-filigree'];
  if (els.activeDesignLabel) {
    els.activeDesignLabel.textContent = `Design · ${designMeta.label}`;
  }

  els.previewOccasion.textContent = cardState.occasion || 'ATI Staff Tribute';
  els.previewHeadline.textContent = cardState.headline || 'With Sincere Appreciation';
  els.previewRecipient.textContent = cardState.recipient || 'Dear ATI Staff Member,';
  els.previewBody.textContent =
    cardState.body || 'Thank you for your dedication, patience, and support.';
  els.previewSender.textContent = cardState.sender || 'With sincere appreciation, HND IT Student';

  els.designButtons.forEach((btn) => {
    const selected = btn.getAttribute('data-design') === cardState.design;
    btn.classList.toggle('is-selected', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
}

function populateInputsFromState(els) {
  els.foilSelect.value = cardState.foil;
  els.occasionInput.value = cardState.occasion;
  els.headlineInput.value = cardState.headline;
  els.recipientInput.value = cardState.recipient;
  els.bodyInput.value = cardState.body;
  els.senderInput.value = cardState.sender;

  if (els.headingPresetSelect) {
    const hasMatch = Array.from(els.headingPresetSelect.options).some(
      (opt) => opt.value === cardState.headline
    );
    if (hasMatch) {
      els.headingPresetSelect.value = cardState.headline;
    }
  }
}

function loadOptionalImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let currentLine = '';

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
}

async function exportCardToPng(els) {
  const canvas = els.canvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    showToast('Canvas rendering is unavailable in this browser.', true);
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  const designMeta = CARD_DESIGNS[cardState.design] || CARD_DESIGNS['royal-filigree'];

  const foilColors = {
    metallic: { primary: '#D4AF37', highlight: '#F5D77A' },
    champagne: { primary: '#E5C35C', highlight: '#FAECC0' },
    ivory: { primary: '#E5E7EB', highlight: '#FFFFFF' },
  };
  const foil = foilColors[cardState.foil] || foilColors.metallic;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, designMeta.bgStart);
  grad.addColorStop(1, designMeta.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const bgImg = await loadOptionalImage(designMeta.imageSrc);
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    const scale = Math.max(width / bgImg.width, height / bgImg.height);
    const drawW = bgImg.width * scale;
    const drawH = bgImg.height * scale;
    ctx.drawImage(bgImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
    ctx.restore();

    const scrim = ctx.createRadialGradient(
      width / 2,
      height / 2,
      120,
      width / 2,
      height / 2,
      width * 0.65
    );
    scrim.addColorStop(0, 'rgba(6, 18, 37, 0.56)');
    scrim.addColorStop(1, 'rgba(5, 5, 5, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.strokeStyle = foil.primary;
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  ctx.strokeStyle = foil.highlight;
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, width - 132, height - 132);

  const cornerLen = 36;
  const inset = 84;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(inset, inset + cornerLen);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + cornerLen, inset);
  ctx.moveTo(width - inset - cornerLen, inset);
  ctx.lineTo(width - inset, inset);
  ctx.lineTo(width - inset, inset + cornerLen);
  ctx.moveTo(inset, height - inset - cornerLen);
  ctx.lineTo(inset, height - inset);
  ctx.lineTo(inset + cornerLen, height - inset);
  ctx.moveTo(width - inset - cornerLen, height - inset);
  ctx.lineTo(width - inset, height - inset);
  ctx.lineTo(width - inset, height - inset - cornerLen);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = foil.highlight;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((cardState.occasion || 'HND IT STUDENT TRIBUTE').toUpperCase(), width / 2, 235);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(cardState.headline || 'Thank You, Dear Lecturer', width / 2, 332);

  ctx.strokeStyle = foil.primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 190, 392);
  ctx.lineTo(width / 2 - 28, 392);
  ctx.moveTo(width / 2 + 28, 392);
  ctx.lineTo(width / 2 + 190, 392);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width / 2, 378);
  ctx.lineTo(width / 2 + 14, 392);
  ctx.lineTo(width / 2, 406);
  ctx.lineTo(width / 2 - 14, 392);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = foil.highlight;
  ctx.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(cardState.recipient || 'Dear ATI Staff Member,', width / 2, 488);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 32px "Plus Jakarta Sans", sans-serif';
  const lines = wrapCanvasText(ctx, cardState.body || '', 1040);
  const startY = 568;
  const lineHeight = 50;
  lines.slice(0, 6).forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  ctx.fillStyle = '#B8BCC5';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cardState.sender || 'With sincere appreciation, HND IT Student', width / 2, 945);

  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `ati-staff-tribute-${cardState.design}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('High-resolution PNG appreciation card downloaded.');
  } catch (error) {
    console.error('Card export error:', error);
    showToast('Unable to export PNG card in this browser context.', true);
  }
}

function initTiltEffect(cardEl) {
  if (!cardEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  cardEl.addEventListener('mousemove', (event) => {
    const rect = cardEl.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cardEl.style.transform = `rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
  });

  cardEl.addEventListener('mouseleave', () => {
    cardEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

function initCardsPage() {
  const els = getElements();
  if (!els.cardEl) return;

  const savedDraft = getCardDraft();
  if (savedDraft) {
    Object.assign(cardState, savedDraft);
  }

  populateInputsFromState(els);
  syncCardPreview(els);
  initTiltEffect(els.cardEl);

  const persistDraft = () => {
    saveCardDraft(cardState);
  };

  els.designButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      cardState.design = btn.getAttribute('data-design') || 'royal-filigree';
      syncCardPreview(els);
      persistDraft();
    });
  });

  els.foilSelect.addEventListener('change', (e) => {
    cardState.foil = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  if (els.headingPresetSelect) {
    els.headingPresetSelect.addEventListener('change', (e) => {
      cardState.headline = e.target.value;
      els.headlineInput.value = cardState.headline;
      syncCardPreview(els);
      persistDraft();
    });
  }

  els.occasionInput.addEventListener('input', (e) => {
    cardState.occasion = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  els.headlineInput.addEventListener('input', (e) => {
    cardState.headline = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  els.recipientInput.addEventListener('input', (e) => {
    cardState.recipient = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  els.bodyInput.addEventListener('input', (e) => {
    cardState.body = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  els.senderInput.addEventListener('input', (e) => {
    cardState.sender = e.target.value;
    syncCardPreview(els);
    persistDraft();
  });

  els.downloadBtn.addEventListener('click', () => {
    exportCardToPng(els);
  });

  els.copyTextBtn.addEventListener('click', async () => {
    const compiled = `${cardState.headline}\n\n${cardState.recipient}\n${cardState.body}\n\n${cardState.sender}`;
    const ok = await copyTextToClipboard(compiled);
    showToast(ok ? 'Card text copied to clipboard.' : 'Unable to copy card text.', !ok);
  });

  els.resetBtn.addEventListener('click', () => {
    Object.assign(cardState, DEFAULT_CARD_STATE);
    clearCardDraft();
    populateInputsFromState(els);
    syncCardPreview(els);
    showToast('Card studio reset to default ATI tribute.');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCardsPage);
} else {
  initCardsPage();
}
