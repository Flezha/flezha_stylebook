/*
 * Theme hydration — must run BEFORE first paint to avoid a flash of the
 * wrong theme. Inline this file's contents in <head> (or load it with a
 * blocking classic <script>, never defer/module). Keep it dependency-free
 * and export-free so it can be inlined verbatim.
 *
 * Contract shared by every Flezha site: storage key 'flezha-theme', values
 * 'light' | 'dark'. A stored value is the visitor's own choice; without one
 * the theme follows the device's colour scheme, dark when it states none.
 */
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem('flezha-theme');
  } catch (e) {
    /* storage unavailable — follow the device */
  }
  var device = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.setAttribute(
    'data-theme',
    saved === 'light' || saved === 'dark' ? saved : device
  );
})();
