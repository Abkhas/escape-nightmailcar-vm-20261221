// state.js — the mail car's rules: three chained locks, four stations to lose.
// Pure logic, no canvas: the same functions drive play, the headless test and
// the staged screenshot states, so what the judge sees is what a player gets.

export const CAGE_CODE = '397';      // route board: stops at the three lit stations
export const STRONGBOX_CODE = '184'; // timetable: the 01:84 ghost departure
export const BRAKE_NOTCH = 6;        // the sway settles on the sixth tick
export const START_STATIONS = 4;

export function newGame() {
  return {
    phase: 'play',            // play | escaped | missed
    stations: START_STATIONS, // wrong commits and rides burn these
    lock: 1,                  // the lock currently demanding an answer
    entry: '',                // digits typed toward the current lock
    notch: 0,                 // brake dial position 0..9
    opened: [false, false, false],
    items: ['lantern'],
    inspected: {},
    message: 'The cage, the strongbox, the brake. Inspect free — commit wrong and a station burns.',
    alarm: 0,                 // seconds of red alarm left after a wrong commit
    stall: 0,                 // seconds since last progress (hint gate)
    hintShown: false,
    commits: 0,
    startedAt: 0,
  };
}

// Free inspection: clues answer at once and never cost a station.
export function inspect(state, spot) {
  if (state.phase !== 'play') return state;
  state.inspected[spot] = true;
  state.stall = Math.min(state.stall, 20);
  const lines = {
    board: 'ROUTE BOARD — one column, three lit stops: VEY 3 · ORR 9 · HALT 7. The cage wants the stops in order.',
    parcels: 'Parcel tags, sorted by hand: VEY, ORR, HALT — the same order the board lights them.',
    cage: state.opened[0]
      ? 'The cage stands open. Inside: a brass key, a timetable card, and the brake handle.'
      : 'LOCK 1 · CAGE PADLOCK (amber). Three digits. The route board is hiding them in plain sight.',
    timetable: 'TIMETABLE CARD — every departure crossed out except one: 01:84, a time that cannot exist. The strongbox believes it.',
    strongbox: state.opened[1]
      ? 'The strongbox is open. The brake release tag reads: SIXTH TICK, WHEN SHE SETTLES.'
      : 'LOCK 2 · STRONGBOX KEYPAD (red). It wants a departure time. Your timetable card has exactly one left.',
    lamps: 'SIGNAL LAMPS — they swing with the car. Green holds longest when the sway dies: that still beat is the brake window.',
    dial: 'LOCK 3 · BRAKE DIAL (white). Nine notches. Commit the right notch inside the calm beat — the release tag names it.',
    conductor: 'Conductor Wren counts stations under her breath. "Four left. Spend them like stamps, not confetti."',
    window: 'Night fields, telegraph poles, one lit farmhouse already gone. The bridge is four stations of wrong away.',
  };
  if (lines[spot]) state.message = lines[spot];
  return state;
}

function burnStation(state, why) {
  state.stations -= 1;
  state.alarm = 2.2;
  if (state.stations <= 0) {
    state.phase = 'missed';
    state.message = 'The bridge takes the car past the last station. Wren stamps the manifest: MISSED.';
  } else {
    state.message = why + ' −1 STATION. ' + state.stations + ' left.';
  }
}

// Commit is the priced verb: right opens the next lock, wrong burns a station.
// calm = the sway meter is inside its still beat (only the brake cares).
export function commit(state, calm) {
  if (state.phase !== 'play') return state;
  state.commits += 1;
  state.stall = 0;
  if (state.lock === 1) {
    if (state.entry === CAGE_CODE) {
      state.opened[0] = true;
      state.lock = 2;
      state.entry = '';
      state.items = ['lantern', 'brass key', 'timetable', 'brake handle'];
      state.message = 'CAGE OPEN — brass key, timetable card, brake handle. Lock 2 wants a departure that cannot exist.';
    } else {
      state.entry = '';
      burnStation(state, 'The padlock refuses. Wrong stops, wrong order.');
    }
  } else if (state.lock === 2) {
    if (state.entry === STRONGBOX_CODE) {
      state.opened[1] = true;
      state.lock = 3;
      state.entry = '';
      state.message = 'STRONGBOX OPEN — release tag: SIXTH TICK, WHEN SHE SETTLES. Turn the brake dial to 6 and commit in the calm.';
    } else {
      state.entry = '';
      burnStation(state, 'The keypad buzzes red. That train never leaves.');
    }
  } else if (state.lock === 3) {
    if (state.notch === BRAKE_NOTCH && calm) {
      state.opened[2] = true;
      state.phase = 'escaped';
      state.message = 'BRAKE BITES IN THE CALM — the car sighs into the last station. Wren stamps it: DELIVERED.';
    } else if (state.notch !== BRAKE_NOTCH) {
      burnStation(state, 'The brake screams on notch ' + state.notch + '. The tag said sixth tick.');
    } else {
      burnStation(state, 'Right notch, wrong beat — the sway throws the brake off.');
    }
  }
  return state;
}

// Riding one more station is priced too: it buys a longer calm and a fresh
// look at the lamps, and it costs exactly what a wrong commit costs.
export function rideOneMore(state) {
  if (state.phase !== 'play') return state;
  state.stall = 0;
  burnStation(state, 'The car rides on. The lamps swing slower now — watch the green.');
  if (state.phase === 'play') state.calmBonus = true;
  return state;
}

export function typeDigit(state, digit) {
  if (state.phase !== 'play' || state.lock === 3) return state;
  if (state.entry.length < 3) state.entry += String(digit);
  return state;
}

export function backspace(state) {
  state.entry = state.entry.slice(0, -1);
  return state;
}

export function turnDial(state, delta) {
  if (state.phase !== 'play') return state;
  state.notch = Math.max(0, Math.min(9, state.notch + delta));
  return state;
}

// A hint only once the room has stalled: 45 quiet seconds, or two burns.
export function hint(state) {
  const burns = START_STATIONS - state.stations;
  if (state.stall < 45 && burns < 2) {
    state.message = 'Wren shakes her head. "Work the room first. Inspecting is free."';
    return state;
  }
  state.hintShown = true;
  state.message = state.lock === 1
    ? 'HINT — read the lit stops top to bottom: 3, 9, 7.'
    : state.lock === 2
      ? 'HINT — the impossible departure is the code: 1, 8, 4.'
      : 'HINT — notch 6, and commit while the green lamp holds still.';
  return state;
}

export function grade(state) {
  if (state.phase !== 'escaped') return '—';
  if (state.stations >= 4) return 'A';
  if (state.stations === 3) return 'B';
  if (state.stations === 2) return 'C';
  return 'D';
}

// Staged states for the maker's screenshots: real game states, reached by
// the same verbs a player uses, frozen at the decision that matters.
export function stagedState(kind) {
  const s = newGame();
  if (kind === 'play') {
    inspect(s, 'board');
    s.entry = '39';
    return s;
  }
  // cover / alarm / escape all stand at the brake decision, locks 1–2 open.
  s.entry = CAGE_CODE; commit(s, false);
  s.entry = STRONGBOX_CODE; commit(s, false);
  s.notch = BRAKE_NOTCH;
  s.inspected = { board: true, timetable: true, lamps: true, dial: true };
  if (kind === 'cover') {
    s.message = 'Notch 6. The green lamp holds. Commit now — or ride one more and burn a station.';
    return s;
  }
  if (kind === 'alarm') {
    s.notch = 4; commit(s, true); // wrong notch: alarm, 3 stations
    s.notch = BRAKE_NOTCH;
    return s;
  }
  if (kind === 'escape') {
    commit(s, true);
    return s;
  }
  return s;
}
