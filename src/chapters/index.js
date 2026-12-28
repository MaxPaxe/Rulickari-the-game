import { SAVE_KEY } from '../data/index.js';
import { state } from '../engine/state.js';
import { clearScheduledTimers } from '../engine/timers.js';
import { closeModal, updateContinueLink } from '../ui/menu.js';
import { runProlog } from './prolog.js';
import { runChapter1 } from './chapter1.js';
import { runChapter2 } from './chapter2.js';
import { runChapter3 } from './chapter3.js';
import { runChapter4 } from './chapter4.js';
import { runChapter5 } from './chapter5.js';
import { runChapter6 } from './chapter6.js';
import { runChapter7 } from './chapter7.js';
import { runChapter8 } from './chapter8.js';
import { runEpilog, openCredits, finishCreditsToPostCredit } from './epilog.js';

export function startChapter(num) {
  clearScheduledTimers();
  state.currentChapter = num;
  try { localStorage.setItem(SAVE_KEY, String(num)); } catch (e) {}
  document.getElementById('mainMenu').classList.add('hidden');
  closeModal('chaptersModal');
  closeModal('pauseModal');
  updateContinueLink();

  if (num === 0) runProlog(startChapter);
  else if (num === 1) runChapter1(startChapter);
  else if (num === 2) runChapter2(startChapter);
  else if (num === 3) runChapter3(startChapter);
  else if (num === 4) runChapter4(startChapter);
  else if (num === 5) runChapter5(startChapter);
  else if (num === 6) runChapter6(startChapter);
  else if (num === 7) runChapter7(startChapter);
  else if (num === 8) runChapter8(startChapter);
  else if (num === 9) runEpilog();
}

export {
  runProlog, runChapter1, runChapter2, runChapter3, runChapter4,
  runChapter5, runChapter6, runChapter7, runChapter8,
  runEpilog, openCredits, finishCreditsToPostCredit
};
