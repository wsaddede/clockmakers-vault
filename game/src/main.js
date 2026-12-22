// main.js — game flow: hotspots, zoom panels, inventory, hints, timer, ending.
import { renderRoom } from './room.js';
import { ITEMS, COMBINATIONS, CODES, DIAL_ANSWER, DIAL_SYMBOLS, freshState, currentStage, HINTS, CLUES } from './puzzles.js';
import { sfx, setSound, soundOn } from './audio.js';

const $ = (id) => document.getElementById(id);
let s = freshState();
let hintTier = {};           // stage -> next tier to show
let timerId = null;
let toastId = null;
let escapeTimer = null;
let chimeTimer = null;
let keypadKey = null;   // physical-keyboard handler while a keypad zoom is open

const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

function toast(msg, kind = '') {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'show ' + kind;
  clearTimeout(toastId);
  toastId = setTimeout(() => { t.className = ''; }, 3600);
}

function note(key, silent = false) {
  const text = CLUES[key];
  if (text && !s.notes.includes(text)) {
    s.notes.push(text);
    if (!silent) toast('📓 Noted: ' + text, 'good');
  }
}

function give(item, silent = false) {
  if (!s.inventory.includes(item)) {
    s.inventory.push(item);
    sfx.pickup();
    if (!silent) toast(`🎒 Got: ${ITEMS[item].icon} ${ITEMS[item].name}`, 'good');
  }
  render();
}

function take(item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

function bump() { s.moves++; renderHud(); }

function renderHud() {
  const locks = [s.drawerOpen, s.clockWound, s.doorUnlocked]
    .map((o) => (o ? '🔓' : '🔒')).join('');
  $('locks').textContent = locks;
  $('moves').textContent = `${s.moves} moves`;
  $('timer').textContent = fmt(s.elapsed);
}

function renderInventory() {
  const bar = $('inventory');
  bar.innerHTML = '';
  const slots = Math.max(6, s.inventory.length);
  for (let i = 0; i < slots; i++) {
    const item = s.inventory[i];
    if (!item) {
      const d = document.createElement('div');
      d.className = 'slot';
      bar.appendChild(d);
      continue;
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'item' + (s.selected === item ? ' selected' : '');
    b.title = ITEMS[item].desc;
    b.innerHTML = `<span class="ico">${ITEMS[item].icon}</span><span class="nm">${ITEMS[item].name}</span>`;
    b.onclick = () => clickItem(item);
    bar.appendChild(b);
  }
  $('selected-label').textContent = s.selected
    ? `Using: ${ITEMS[s.selected].icon} ${ITEMS[s.selected].name} — click a target, or another item to combine.`
    : 'Click an object to examine it.';
}

function render() {
  $('room').innerHTML = renderRoom(s);
  document.querySelectorAll('.hotspot').forEach((el) => {
    el.addEventListener('click', () => clickHotspot(el.dataset.id));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clickHotspot(el.dataset.id); }
    });
  });
  renderHud();
  renderInventory();
}

function clickItem(item) {
  sfx.click();
  if (s.selected && s.selected !== item) {
    const combo = COMBINATIONS[`${s.selected}+${item}`];
    bump();
    if (combo) {
      toast(combo.text, combo.gives ? 'good' : '');
      if (combo.gives) {
        take(s.selected); take(item);
        give(combo.gives, true);
        s.selected = combo.gives;
      }
    } else {
      toast(`The ${ITEMS[s.selected].name} and the ${ITEMS[item].name} don't go together.`, 'bad');
      sfx.denied();
    }
    s.selected = combo && combo.gives ? combo.gives : null;
    render();
    return;
  }
  s.selected = s.selected === item ? null : item;
  if (s.selected) toast(`${ITEMS[item].icon} ${ITEMS[item].desc}`);
  render();
}

/* ---------------- zoom panels ---------------- */
function openZoom(title, bodyHtml, text, actions = []) {
  $('zoom-title').textContent = title;
  $('zoom-body').innerHTML = bodyHtml;
  $('zoom-text').textContent = text;
  const box = $('zoom-actions');
  box.innerHTML = '';
  for (const a of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = a.label;
    if (a.disabled) b.disabled = true;
    b.onclick = () => { bump(); a.fn(); };
    box.appendChild(b);
  }
  $('notebook').classList.add('hidden');
  $('zoom').classList.remove('hidden');
}
function closeZoom() { $('zoom').classList.add('hidden'); keypadKey = null; }

function keypadZoom({ title, intro, code, onOpen, digits }) {
  let entered = '';
  const draw = (err = false) => {
    openZoom(title, `
      <div>
        <div class="code-display${err ? ' err' : ''}">${entered.padEnd(digits, '•')}</div>
        <div class="keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '⏎'].map((k) =>
            `<button type="button" data-key="${k}">${k}</button>`).join('')}
        </div>
      </div>`, intro);
    const press = (k) => {
      sfx.click();
      if (k === '⌫') entered = entered.slice(0, -1);
      else if (k === '⏎') return submit();
      else if (entered.length < digits) entered += k;
      draw();
      if (entered.length === digits) submit();
    };
    keypadKey = (e) => {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); press('⌫'); }
      else if (e.key === 'Enter') { e.preventDefault(); press('⏎'); }
    };
    document.querySelectorAll('.keypad button').forEach((b) => {
      b.onclick = () => press(b.dataset.key);
    });
  };
  const submit = () => {
    bump();
    if (entered === code) { closeZoom(); onOpen(); }
    else {
      sfx.denied();
      entered = '';
      draw(true);
      $('zoom-text').textContent = 'A dull clunk. Wrong code — the lock resets.';
    }
  };
  draw();
}

function dialZoom() {
  const draw = () => {
    openZoom('The three symbol dials', `
      <div class="dials">
        ${s.dials.map((sym, i) => `
          <div class="dial">
            <button type="button" class="wheel" data-dial="${i}" title="Click to turn"
              aria-label="Dial ${['I', 'II', 'III'][i]}, currently ${{ '☾': 'moon', '★': 'star', '⚙': 'gear', '♞': 'knight', '✿': 'flower', '♜': 'rook' }[sym]}">${sym}</button>
            <small>dial ${['I', 'II', 'III'][i]}</small>
          </div>`).join('')}
      </div>`,
      s.dialsSet
        ? '☾ ★ ⚙ — the dials sit in their grooves with a satisfied click. The golden keyhole is live.'
        : 'Three brass dials ring the golden keyhole. Each click turns a dial to the next symbol. The torn note knew the order…',
      s.dialsSet ? [] : [{
        label: 'Try the dials',
        fn: () => {
          if (s.dials.join() === DIAL_ANSWER.join()) {
            s.dialsSet = true;
            sfx.unlock();
            const left = [!s.drawerOpen, !s.clockWound, !s.doorUnlocked].filter(Boolean).length;
            toast(`☾ ★ ⚙ — something deep in the door lets go. ${left} lock${left === 1 ? '' : 's'} to go!`, 'good');
            render(); draw();
          } else {
            sfx.denied();
            toast('The dials grind and refuse. Wrong order.', 'bad');
          }
        },
      }]);
    document.querySelectorAll('.wheel').forEach((w) => {
      w.onclick = () => {
        if (s.dialsSet) return;
        const i = Number(w.dataset.dial);
        const next = DIAL_SYMBOLS[(DIAL_SYMBOLS.indexOf(s.dials[i]) + 1) % DIAL_SYMBOLS.length];
        s.dials[i] = next;
        sfx.ratchet();
        bump();
        draw();
        document.querySelector(`.wheel[data-dial="${i}"]`)?.focus();
      };
    });
  };
  draw();
}

/* ---------------- hotspot logic ---------------- */
function clickHotspot(id) {
  if (!s.started || s.finished) return;
  bump();
  const sel = s.selected;
  const use = (item) => sel === item;

  switch (id) {
    case 'window':
      sfx.click();
      openZoom('The window', '<div class="big-emoji">🌙</div>',
        'Bars, moonlight, and a seven-storey drop. Ezra never left this way. The moon hangs over the rooftops like a held breath.');
      break;

    case 'painting':
      sfx.click(); note('painting');
      openZoom('“Seven stars over still water”',
        '<div class="clue-art">★ ★ ★ ★ ★ ★ ★<br><span class="hl">seven</span> stars, painted one by one<br>over a lake that never ripples</div>',
        'An amateur oil painting, signed “E.V.” Seven gold stars arc over black water. Someone underlined the word “seven” in the title — twice.');
      break;

    case 'shelf': {
      sfx.click(); note('plaque');
      const spines = [['#7a3b2e', 'HOROLOGY'], ['#2e5a6b', 'GEARS'], ['#6b5a2e', 'ESCAPES'],
        ['#4a2e5a', 'PENDULUMS'], ['#2e6b45', 'LOCKS'], ['#8a5a2b', 'TIME']];
      openZoom('The bookshelf', `
        <div class="bookrow">${spines.map(([c, t], i) =>
          `<div class="book" style="background:${c};height:${118 + (i % 3) * 16}px">${t}</div>`).join('')}
        </div>`,
        'Treatises on gears, pendulums and — tellingly — escapes. The plaque beside the shelf reads: “Ezra Vane, clockmaker · est. 1962”. A small globe spins freely; no key inside.');
      break;
    }

    case 'clock': {
      note('clock');
      if (use('screwdriver') && !s.clockBackOpen) {
        s.clockBackOpen = true;
        s.selected = null;
        sfx.ratchet(); note('clockBack', true);
        toast('The back panel swings open: an empty gear slot, a crank socket — and a brass gear resting inside!', 'good');
        give('gear', true);
        render();
        break;
      }
      const actions = [];
      if (!s.clockBackOpen) actions.push({
        label: s.inventory.includes('screwdriver') ? '🪛 Unscrew the back panel' : 'Back panel (screwed shut)',
        disabled: !s.inventory.includes('screwdriver'),
        fn: () => { s.selected = 'screwdriver'; closeZoom(); clickHotspot('clock'); },
      });
      if (s.clockBackOpen && !s.gearPlaced) actions.push({
        label: s.inventory.includes('gear') ? '⚙ Fit the brass gear' : 'Empty gear slot',
        disabled: !s.inventory.includes('gear'),
        fn: () => {
          take('gear'); s.gearPlaced = true; sfx.unlock();
          toast('The gear seats with a perfect, oily click.', 'good');
          closeZoom(); render();
        },
      });
      if (s.gearPlaced && !s.clockWound) actions.push({
        label: s.inventory.includes('crank') ? '🕹 Wind the mechanism' : 'Crank socket (no crank yet)',
        disabled: !s.inventory.includes('crank'),
        fn: () => {
          s.clockWound = true; sfx.ratchet(); chimeTimer = setTimeout(() => sfx.chime(), 700);
          toast('🔓 Lock two opens! The pendulum swings and the clock chimes the hour it missed.', 'good');
          closeZoom(); render();
        },
      });
      openZoom('The grandfather clock',
        `<div class="big-emoji">${s.clockWound ? '🕰' : '⏰'}</div>`,
        s.clockWound
          ? 'Tick. Tock. The pendulum swings like a metronome for the whole room. Lock two is open.'
          : `Stopped at 7:25, pendulum frozen mid-swing.${s.clockBackOpen
              ? ' The back panel hangs open, showing an empty gear slot and a crank socket.'
              : ' The back panel is held by four flat-head screws.'}`,
        actions);
      break;
    }

    case 'desk': {
      if (s.drawerOpen) {
        openZoom('The desk drawer', '<div class="big-emoji">🗄</div>',
          'Empty now, except for a smell of cedar and machine oil. The screwdriver and note were the whole treasure.');
        break;
      }
      keypadZoom({
        title: 'Keypad drawer — lock one',
        intro: 'A three-digit keypad guards the desk drawer. The clue is in plain sight, somewhere in this room…',
        code: CODES.drawer, digits: 3,
        onOpen: () => {
          s.drawerOpen = true;
          sfx.unlock();
          toast('🔓 Lock one opens! Inside: a screwdriver and a torn note.', 'good');
          give('screwdriver', true); give('note', true); note('note', true);
          render();
        },
      });
      break;
    }

    case 'plant': {
      if (!s.fernSearched) {
        s.fernSearched = true;
        toast('You dig through the soil… something chunky and metallic!', 'good');
        give('batteries', true);
      } else {
        openZoom('The fern', '<div class="big-emoji">🪴</div>',
          'Thriving, smug, and now thoroughly searched. The soil holds no more secrets.');
      }
      break;
    }

    case 'rug': {
      if (!s.rugLifted) {
        s.rugLifted = true;
        toast('Under the rug: a small silver key, exactly where a clockmaker would hide one.', 'good');
        give('silverKey', true);
        render();
      } else {
        openZoom('The rug', '<div class="big-emoji">🧶</div>',
          'A handsome rug with a key-shaped clean patch underneath. Nothing else hiding here.');
      }
      break;
    }

    case 'cabinet': {
      if (!s.cabinetOpen) {
        if (use('silverKey')) {
          s.cabinetOpen = true;
          take('silverKey');
          sfx.unlock();
          toast('The cabinet creaks open: a flashlight and a crank handle in the dark!', 'good');
          give('flashlight', true); give('crank', true);
          render();
        } else {
          sfx.denied();
          openZoom('The locked cabinet', '<div class="big-emoji">🚪</div>',
            'A sturdy cabinet with a small silver keyhole. Whatever is inside, it is not coming out without the key.');
        }
        break;
      }
      if (use('litFlashlight')) {
        note('cabinetScratch'); note('plaque');
        openZoom('Inside the cabinet, lit',
          '<div class="clue-art">scratched into the wood:<br><span class="hl">“the year I began”</span></div>',
          'Your beam finds words scratched deep into the cabinet back: “the year I began”. Began what? The plaque by the bookshelf might know.');
      } else {
        openZoom('Inside the cabinet', '<div class="big-emoji">🌑</div>',
          'Too dark to make out the back panel. Something is scratched there, but you need a light to read it.');
      }
      break;
    }

    case 'safe': {
      if (s.safeOpen) {
        openZoom('The wall safe', '<div class="big-emoji">🔓</div>',
          'Empty, door ajar. The golden key was the only thing Ezra trusted it with.');
        break;
      }
      keypadZoom({
        title: 'Wall safe — four digits',
        intro: 'A steel safe with a four-digit keypad. Ezra chose a number he could never forget.',
        code: CODES.safe, digits: 4,
        onOpen: () => {
          s.safeOpen = true;
          sfx.unlock();
          toast('The safe swings open. Inside, on green velvet: the golden key!', 'good');
          give('goldenKey', true);
          render();
        },
      });
      break;
    }

    case 'door': {
      if (use('goldenKey')) {
        if (!s.dialsSet) {
          sfx.denied();
          toast('The golden key turns a quarter inch — then the symbol dials bite. Set them first.', 'bad');
          dialZoom();
          break;
        }
        if (!s.clockWound) {
          sfx.denied();
          toast('The key turns, but the wind-up mechanism still bars the door. Lock two first.', 'bad');
          break;
        }
        s.doorUnlocked = true;
        s.finished = true;   // lock input during the escape beat
        take('goldenKey');
        sfx.unlock();
        render();
        escapeTimer = setTimeout(escape, 650);
        break;
      }
      openZoom('The brass door — three locks',
        `<div class="clue-art">
           ${s.drawerOpen ? '🔓' : '🔒'} keypad drawer &nbsp;·&nbsp;
           ${s.clockWound ? '🔓' : '🔒'} wind-up mechanism &nbsp;·&nbsp;
           ${s.doorUnlocked ? '🔓' : '🔒'} golden keyhole<br>
           dials: <span class="hl">${s.dials.join(' ')}</span>${s.dialsSet ? ' ✓ set' : ''}
         </div>`,
        'Ezra\'s masterpiece: a door that only opens for someone who reads the room. Three locks, three symbol dials, one golden keyhole.',
        [{ label: '◎ Turn the symbol dials', fn: dialZoom }]);
      break;
    }
  }
}

function escape() {
  s.finished = true;
  clearInterval(timerId);
  sfx.escape();
  const rank = s.elapsed < 240 && s.hintsUsed === 0 ? '🏆 Master clockmaker'
    : s.elapsed < 420 ? '🥇 Journeyman of locks'
    : s.elapsed < 720 ? '🥈 Apprentice escapist' : '🥉 Out, eventually — and out is out';
  $('ending-stats').innerHTML = `
    <span><b>${fmt(s.elapsed)}</b>time</span>
    <span><b>${s.moves}</b>moves</span>
    <span><b>${s.hintsUsed}</b>hints</span>
    <span><b>${rank.split(' ')[0]}</b>${rank.split(' ').slice(1).join(' ')}</span>`;
  $('ending').classList.remove('hidden');
  render();
}

/* ---------------- chrome: buttons, keys, timer ---------------- */
function startGame() {
  s = freshState();
  hintTier = {};
  s.started = true;
  s.startAt = Date.now();
  clearTimeout(escapeTimer); escapeTimer = null;
  clearTimeout(chimeTimer); chimeTimer = null;
  $('title-screen').classList.add('hidden');
  $('ending').classList.add('hidden');
  $('notebook').classList.add('hidden');
  closeZoom();
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!s.finished) {
      s.elapsed = Math.floor((Date.now() - s.startAt) / 1000);
      $('timer').textContent = fmt(s.elapsed);
    }
  }, 500);
  render();
  toast('The door clicks shut behind you. Three locks. Start with what is in plain sight…');
}

$('btn-start').onclick = () => { sfx.click(); startGame(); };
$('btn-again').onclick = () => { sfx.click(); startGame(); };
$('btn-restart').onclick = () => { if (s.started) { sfx.click(); startGame(); } };
$('zoom-close').onclick = closeZoom;
$('notebook-close').onclick = () => $('notebook').classList.add('hidden');
$('btn-sound').onclick = (e) => {
  setSound(!soundOn);
  e.currentTarget.textContent = soundOn ? '🔊' : '🔇';
  e.currentTarget.setAttribute('aria-pressed', String(soundOn));
};
$('btn-notebook').onclick = () => {
  sfx.click();
  $('notebook-list').innerHTML = s.notes.map((n) => `<li>${n}</li>`).join('');
  $('notebook-empty').style.display = s.notes.length ? 'none' : '';
  closeZoom();
  $('notebook').classList.remove('hidden');
};
$('btn-hint').onclick = () => {
  if (!s.started || s.finished) return;
  const stage = currentStage(s);
  const tier = Math.min(hintTier[stage] || 0, 2);
  hintTier[stage] = tier + 1;
  s.hintsUsed++;
  sfx.click();
  openZoom(`💡 Hint — tier ${tier + 1} of 3`,
    '<div class="big-emoji">💡</div>', HINTS[stage][tier]);
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeZoom(); $('notebook').classList.add('hidden'); return; }
  if (!s.started) return;
  const modalOpen = !$('zoom').classList.contains('hidden')
    || !$('notebook').classList.contains('hidden');
  if (modalOpen) {
    // A keypad zoom owns digits/Backspace/Enter; other modal keys must not
    // leak through to inventory shortcuts or hint/notebook toggles.
    if (keypadKey) keypadKey(e);
    return;
  }
  if (e.key === 'n' || e.key === 'N') $('btn-notebook').click();
  if (e.key === 'h' || e.key === 'H') $('btn-hint').click();
  const n = Number(e.key);
  if (n >= 1 && n <= s.inventory.length) clickItem(s.inventory[n - 1]);
});

// Screenshot staging: ?shot=room|keypad|dials|ending poses the game for the
// maker's screenshots (real renders of this code, driven through its own UI).
const shot = new URLSearchParams(location.search).get('shot');
render();
if (shot) {
  startGame();
  if (shot === 'keypad') {
    s.inventory = ['screwdriver', 'note', 'batteries'];
    s.notes = [CLUES.clock, CLUES.painting, CLUES.note];
    render();
    clickHotspot('desk');
  } else if (shot === 'dials') {
    s.drawerOpen = true; s.clockWound = true; s.cabinetOpen = true; s.safeOpen = true;
    s.inventory = ['litFlashlight', 'goldenKey'];
    s.dials = ['☾', '★', '♜'];
    render();
    dialZoom();
  } else if (shot === 'ending') {
    s.drawerOpen = true; s.clockWound = true; s.doorUnlocked = true;
    s.elapsed = 312; s.moves = 41; s.hintsUsed = 1;
    render();
    escape();
  }
}
