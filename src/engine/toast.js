import { schedule } from './timers.js';

export function showToast(msg) {
  const t = document.getElementById('toastMsg');
  t.textContent = msg;
  t.style.display = 'block';
  schedule(1900, () => { t.style.display = 'none'; });
}
