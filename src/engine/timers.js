import { state } from './state.js';

export function schedule(ms, fn, tok = state.sceneToken) {
  const id = setTimeout(() => {
    const idx = state.scheduledTimers.indexOf(id);
    if (idx !== -1) state.scheduledTimers.splice(idx, 1);
    if (tok !== state.sceneToken) return;
    fn();
  }, ms);
  state.scheduledTimers.push(id);
  return id;
}

export function clearScheduledTimers() {
  for (const id of state.scheduledTimers) clearTimeout(id);
  state.scheduledTimers = [];
}
