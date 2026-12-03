/**
 * storage.js — Safe localStorage persistence module with JSON serialization
 * and defensive error handling for private browsing or quota limits.
 */

const STORAGE_KEYS = {
  FAVORITES: 'ati_tribute_favorites',
  CUSTOM_MESSAGES: 'ati_tribute_custom_messages',
  CARD_DRAFT: 'ati_tribute_card_draft',
  GALLERY_ENTRIES: 'ati_tribute_gallery_entries',
  FEEDBACK_HISTORY: 'ati_tribute_feedback_history',
  THEME_MODE: 'ati_tribute_theme_mode',
};

function readJson(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackValue;
  } catch (error) {
    console.warn(`Storage read error for "${key}":`, error);
    return fallbackValue;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Storage write error for "${key}":`, error);
    return false;
  }
}

export function getFavorites() {
  const list = readJson(STORAGE_KEYS.FAVORITES, []);
  return Array.isArray(list) ? list : [];
}

export function toggleFavoriteId(messageId) {
  const current = getFavorites();
  const exists = current.includes(messageId);
  const updated = exists
    ? current.filter((id) => id !== messageId)
    : [...current, messageId];
  writeJson(STORAGE_KEYS.FAVORITES, updated);
  return { favorites: updated, isFavorited: !exists };
}

export function getCustomMessages() {
  const list = readJson(STORAGE_KEYS.CUSTOM_MESSAGES, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomMessage(entry) {
  const current = getCustomMessages();
  const updated = [entry, ...current].slice(0, 20);
  writeJson(STORAGE_KEYS.CUSTOM_MESSAGES, updated);
  return updated;
}

export function deleteCustomMessage(id) {
  const updated = getCustomMessages().filter((item) => item.id !== id);
  writeJson(STORAGE_KEYS.CUSTOM_MESSAGES, updated);
  return updated;
}

export function clearCustomMessages() {
  writeJson(STORAGE_KEYS.CUSTOM_MESSAGES, []);
}

export function getCardDraft() {
  return readJson(STORAGE_KEYS.CARD_DRAFT, null);
}

export function saveCardDraft(draft) {
  return writeJson(STORAGE_KEYS.CARD_DRAFT, draft);
}

export function clearCardDraft() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.CARD_DRAFT);
  } catch (error) {
    console.warn('Unable to clear card draft:', error);
  }
}

export function getGalleryEntries() {
  const list = readJson(STORAGE_KEYS.GALLERY_ENTRIES, []);
  return Array.isArray(list) ? list : [];
}

export function addGalleryEntry(entry) {
  const current = getGalleryEntries();
  const updated = [entry, ...current].slice(0, 24);
  const ok = writeJson(STORAGE_KEYS.GALLERY_ENTRIES, updated);
  return { ok, entries: ok ? updated : current };
}

export function deleteGalleryEntry(id) {
  const updated = getGalleryEntries().filter((item) => item.id !== id);
  writeJson(STORAGE_KEYS.GALLERY_ENTRIES, updated);
  return updated;
}

export function clearGalleryEntries() {
  writeJson(STORAGE_KEYS.GALLERY_ENTRIES, []);
}

export function getFeedbackHistory() {
  const list = readJson(STORAGE_KEYS.FEEDBACK_HISTORY, []);
  return Array.isArray(list) ? list : [];
}

export function addFeedbackEntry(entry) {
  const current = getFeedbackHistory();
  const updated = [entry, ...current];
  writeJson(STORAGE_KEYS.FEEDBACK_HISTORY, updated);
  return updated;
}

export function deleteFeedbackEntry(id) {
  const updated = getFeedbackHistory().filter((item) => item.id !== id);
  writeJson(STORAGE_KEYS.FEEDBACK_HISTORY, updated);
  return updated;
}

export function clearFeedbackHistory() {
  writeJson(STORAGE_KEYS.FEEDBACK_HISTORY, []);
}

export function getThemeMode() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.THEME_MODE) || 'royal';
  } catch {
    return 'royal';
  }
}

export function setThemeMode(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME_MODE, theme);
  } catch (error) {
    console.warn('Unable to persist theme preference:', error);
  }
}
