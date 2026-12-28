import { state } from '../engine/state.js';
import { playSfx } from '../engine/audio.js';

export function openPokerModal() {
  document.getElementById('pokerModal').classList.add('open');
  pokerAction('deal');
}

export function pokerAction(act) {
  const board = document.getElementById('pokerBoard');
  const hand = document.getElementById('pokerHand');
  const st = document.getElementById('pokerStatus');
  if (act === 'deal') {
    state.pkRound++; state.pkPot = 400; playSfx('card');
    if (state.pkRound === 1) {
      document.getElementById('pkBoardLabel').textContent = 'STŮL (RIVER: 10♦ • HONZOVA BARVA)';
      board.innerHTML = ['A♦', 'Q♦', 'Q♣', '8♠', '10♦'].map((c, i) => `<div class="p-card ${c.includes('♦') ? 'red' : ''}" style="animation-delay:${i * 0.07}s">${c}</div>`).join('');
      hand.innerHTML = ['A♠', 'A♣'].map((c, i) => `<div class="p-card" style="animation-delay:${i * 0.08}s">${c}</div>`).join('');
      st.textContent = 'Jura dává ALL-IN! Dorovnáš s párem es?';
    } else {
      const suits = ['♠', '♥', '♦', '♣'], ranks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7'];
      const rc = () => ranks[Math.floor(Math.random() * ranks.length)] + suits[Math.floor(Math.random() * suits.length)];
      document.getElementById('pkBoardLabel').textContent = `KOLO ${state.pkRound} • GARÁŽ`;
      board.innerHTML = [rc(), rc(), rc(), rc(), rc()].map((c, i) => `<div class="p-card ${(c.includes('♦') || c.includes('♥')) ? 'red' : ''}" style="animation-delay:${i * 0.07}s">${c}</div>`).join('');
      hand.innerHTML = [rc(), rc()].map((c, i) => `<div class="p-card ${(c.includes('♦') || c.includes('♥')) ? 'red' : ''}" style="animation-delay:${i * 0.08}s">${c}</div>`).join('');
      st.textContent = 'Kartičky jsou rozdané. Co uděláš?';
    }
  } else if (act === 'call') {
    state.pkChips = Math.max(0, state.pkChips - 200); state.pkPot += 400; playSfx('chip');
    st.textContent = state.pkRound === 1 ? 'Honza odhaluje barvu — bere bank!' : 'Dorovnal jsi 200 Kč. Štěstí se usmálo!';
    if (state.pkRound > 1 && Math.random() > 0.45) state.pkChips += state.pkPot;
  } else if (act === 'raise') {
    state.pkChips = Math.max(0, state.pkChips - 500); state.pkPot += 1000; playSfx('chip');
    st.textContent = 'Zvedl jsi o 500 Kč! Jura nervózně cuká rukou.';
  } else if (act === 'allin') {
    playSfx('chip');
    if (state.pkRound === 1) {
      st.textContent = 'ALL-IN! Dealer hlásí: „Desítka kárová!“ Honza vyhrává na barvu.';
    } else if (Math.random() > 0.42) {
      state.pkChips += state.pkPot + 800; st.textContent = 'ALL-IN VYHRÁN! Bereš celý bank!';
    } else {
      state.pkChips = Math.max(500, state.pkChips - 800); st.textContent = 'Smůla! Honza měl zase barvu.';
    }
  } else if (act === 'fold') {
    st.textContent = 'Složil jsi karty. Radši jít na Radegast.';
  }
  document.getElementById('pkPlayerChips').textContent = `MAX: ${state.pkChips} Kč`;
  document.getElementById('pkPot').textContent = `BANK: ${state.pkPot} Kč`;
}
