/* Runs in <head> before first paint: applies the saved theme (dark by default)
   and decides whether to show the one-per-session boot sequence. */
(function () {
  var d = document.documentElement, t = null, booted = true, rm = false;
  try { t = localStorage.getItem('vsj-theme'); } catch (e) {}
  d.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  try { booted = sessionStorage.getItem('vsj-booted') === '1'; } catch (e) {}
  try { rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var me = document.currentScript;
  if (!booted && !rm && me && me.hasAttribute('data-boot')) d.classList.add('booting');
})();
