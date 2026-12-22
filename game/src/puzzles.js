// puzzles.js — the lock chain, items, clues and tiered hints.
//
// The chain (each lock feeds the next):
//   1. Keypad drawer  — code 725, hidden in plain sight: the stopped clock
//      reads 7:25 and the painting shows seven stars. Inside: screwdriver
//      + a note about the fern.
//   2. Wind-up mechanism — batteries hide in the fern pot; the screwdriver
//      opens the clock's back panel to reveal a missing gear slot and the
//      crank. Flashlight (cabinet, silver key under the rug) + batteries
//      reveals the safe code scratched inside the dark cabinet: 1962,
//      the year on Ezra's plaque. Safe holds the golden key.
//   3. Golden keyhole — turn the door's three symbol dials to ☾ ★ ⚙
//      (moon, star, gear — from the note), then use the golden key.

export const ITEMS = {
  screwdriver: { icon: '🪛', name: 'Screwdriver', desc: 'A flat-head screwdriver with a worn wooden handle.' },
  note:        { icon: '📜', name: 'Torn note',   desc: '“Feed the fern, mind the dark, and remember: moon, star, gear.”' },
  batteries:   { icon: '🔋', name: 'Batteries',   desc: 'Two chunky batteries, still warm from the fern pot soil.' },
  silverKey:   { icon: '🗝', name: 'Silver key',  desc: 'A small silver key, cold from under the rug.' },
  flashlight:  { icon: '🔦', name: 'Flashlight',  desc: 'A brass flashlight. It needs batteries to work.' },
  litFlashlight:{ icon: '💡', name: 'Lit flashlight', desc: 'The beam cuts a clean circle through the dark.' },
  crank:       { icon: '🕹', name: 'Crank handle', desc: 'A heavy crank that fits the clock mechanism.' },
  gear:        { icon: '⚙', name: 'Brass gear',  desc: 'A polished brass gear with twelve teeth.' },
  goldenKey:   { icon: '🔑', name: 'Golden key',  desc: 'Heavy, warm, and unmistakably the way out.' },
};

export const COMBINATIONS = {
  'batteries+flashlight': { gives: 'litFlashlight', text: 'Click. The flashlight blazes to life!' },
  'flashlight+batteries': { gives: 'litFlashlight', text: 'Click. The flashlight blazes to life!' },
  'crank+gear': { gives: null, text: 'They belong together — but on the clock, not in your hands.' },
  'gear+crank': { gives: null, text: 'They belong together — but on the clock, not in your hands.' },
};

export const CODES = { drawer: '725', safe: '1962' };
export const DIAL_ANSWER = ['☾', '★', '⚙'];
export const DIAL_SYMBOLS = ['☾', '★', '⚙', '♞', '✿', '♜'];

export function freshState() {
  return {
    started: false, finished: false, startAt: 0, elapsed: 0, moves: 0, hintsUsed: 0,
    inventory: [], selected: null, notes: [],
    drawerOpen: false, clockBackOpen: false, gearPlaced: false, clockWound: false,
    cabinetOpen: false, safeOpen: false, rugLifted: false, fernSearched: false,
    dials: ['♞', '✿', '♜'], dialsSet: false, doorUnlocked: false,
    get doorReady() { return this.drawerOpen && this.clockWound && this.dialsSet; },
  };
}

// Which puzzle blocks progress right now — drives the tiered hints.
export function currentStage(s) {
  if (!s.drawerOpen) return 'drawer';
  if (!s.safeOpen && !s.inventory.includes('batteries') && !s.inventory.includes('litFlashlight')) return 'fern';
  if (!s.clockBackOpen) return 'clockback';
  if (!s.safeOpen && !s.cabinetOpen) return 'cabinet';
  if (!s.safeOpen && !s.inventory.includes('litFlashlight')) return 'combine';
  if (!s.safeOpen) return 'safe';
  if (!s.clockWound) return 'wind';
  if (!s.dialsSet) return 'dials';
  return 'door';
}

export const HINTS = {
  drawer: [
    'The drawer wants three digits. Something in this room is frozen at a very specific moment…',
    'Look at the grandfather clock, and count the stars in the painting. Seven… something.',
    'The clock stopped at 7:25 and the painting has seven stars. The drawer code is 725.',
  ],
  fern: [
    'The torn note mentions feeding the fern. Gardeners hide things in soil…',
    'Search the fern pot — Ezra kept more than roots in there.',
    'Click the fern and dig in the pot: you will find two batteries.',
  ],
  clockback: [
    'A screwdriver is only useful where there are screws. What has a back panel?',
    'Examine the grandfather clock up close — its back panel is screwed shut.',
    'Select the screwdriver, then click the clock and choose “Unscrew the back panel”.',
  ],
  cabinet: [
    'The cabinet is locked with a small silver key. Keys like to hide under things…',
    'Lift the rug in the middle of the floor.',
    'Click the rug: the silver key is underneath. Use it on the cabinet.',
  ],
  combine: [
    'You have a flashlight and batteries. In this game, items can combine.',
    'Select one item, then click the other item in your inventory.',
    'Select the batteries, then click the flashlight to make a lit flashlight.',
  ],
  safe: [
    'The safe wants four digits. Ezra scratched the code somewhere dark — you have a light now.',
    'Shine the lit flashlight inside the open cabinet. And remember the plaque by the shelf.',
    'The cabinet scratching reads “the year I began”. The plaque says est. 1962 — safe code 1962.',
  ],
  wind: [
    'The clock mechanism is missing two pieces: something round and something to turn it with.',
    'The gear was behind the clock panel; the crank was in the cabinet. Fit both, then wind.',
    'With the gear placed, select the crank, click the clock and choose “Wind the mechanism”.',
  ],
  dials: [
    'Three symbol dials guard the golden keyhole. The torn note names their order.',
    '“Moon, star, gear.” Click each dial to cycle its symbol.',
    'Set the dials to ☾ ★ ⚙ from left to right, then press “Try the dials”.',
  ],
  door: [
    'Everything is ready. The golden key belongs in the golden keyhole.',
    'Select the golden key and click the brass door.',
    'Select the golden key, click the door, and walk out.',
  ],
};

export const CLUES = {
  clock: 'The grandfather clock stopped at 7:25. Its pendulum hangs still.',
  painting: 'Painting: seven stars over still water. The title underlines “seven”.',
  note: 'Torn note: “Feed the fern, mind the dark, and remember: moon, star, gear.”',
  plaque: 'Wall plaque: “Ezra Vane, clockmaker · est. 1962”.',
  cabinetScratch: 'Scratched inside the cabinet: “the year I began”.',
  clockBack: 'Behind the clock panel: an empty gear slot and a crank socket.',
};
