'use strict';
(() => {
  const key = 'eaxes-theme';
  const valid = value => ['system', 'dark', 'light'].includes(value);
  let selected = 'system';
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) selected = saved;
  } catch (_) { /* The control still works if browser storage is unavailable. */ }
  document.documentElement.dataset.theme = selected;
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('theme-choice');
    control.value = selected;
    control.addEventListener('change', () => {
      if (!valid(control.value)) return;
      selected = control.value;
      document.documentElement.dataset.theme = selected;
      try { localStorage.setItem(key, selected); } catch (_) {}
    });
  });
})();
