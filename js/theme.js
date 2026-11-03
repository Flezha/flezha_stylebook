/*
 * Theme toggle — ES module, dependency-free.
 * Pair with theme-hydrate.js (inlined in <head>) which sets the initial
 * data-theme attribute before paint.
 */

const STORAGE_KEY = 'flezha-theme';
const EVENT_NAME = 'flz-theme-change';
const DEVICE_LIGHT = '(prefers-color-scheme: light)';

let followingDevice = false;

export function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

function deviceTheme() {
  return window.matchMedia(DEVICE_LIGHT).matches ? 'light' : 'dark';
}

function storedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// Flip the DOM attribute BEFORE notifying listeners so anything that reads
// computed CSS variables on change sees the new theme's tokens, not the
// previous theme's stale values.
function switchTo(theme) {
  applyTheme(theme);
  document.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { theme } }));
}

export function toggleTheme() {
  const next = currentTheme() === 'light' ? 'dark' : 'light';
  // Only a choice that differs from the device is kept. Toggling back to the
  // device's scheme forgets it, so the theme follows the device again.
  try {
    if (next === deviceTheme()) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage unavailable — the toggle still works for this page view */
  }
  switchTo(next);
  return next;
}

/* Wire every <button data-flz-theme-toggle> in `root` to toggleTheme(), and
   follow the device's scheme as it changes while no choice is stored. */
export function bindThemeToggles(root = document) {
  for (const btn of root.querySelectorAll('[data-flz-theme-toggle]')) {
    btn.addEventListener('click', toggleTheme);
  }

  if (followingDevice) return;
  followingDevice = true;
  window.matchMedia(DEVICE_LIGHT).addEventListener('change', () => {
    const stored = storedTheme();
    if (stored !== 'light' && stored !== 'dark' && currentTheme() !== deviceTheme()) {
      switchTo(deviceTheme());
    }
  });
}
