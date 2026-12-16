// Boot and wiring: the menu (scene cards, difficulty), the play screen (HUD,
// the two paintings, overlays), the frame loop that runs the clock, and the
// ?shot= scenes used for screenshots. Rules live in game-state.js, painting
// in render.js and the scene files; this file only connects them to the page.

import { BEST_KEY, DIFFICULTIES } from './config.js';
import { LEVELS } from './levels.js';
import {
  accuracy, createGame, formatClock, guess, remainingCount, starsEarned, tick, useHint,
} from './game-state.js';
import { createRenderer, paintThumbnail } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { shotScene } from './shots.js';

const $ = (id) => document.getElementById(id);
const menuScreen = $('menuScreen');
const playScreen = $('playScreen');
const statusLine = $('status');
const toastLine = $('toast');

const renderer = createRenderer($('leftPanel'), $('rightPanel'));
const audio = createAudio();

let screen = 'menu'; // 'menu' | 'play' | 'paused' | 'end'
let selectedLevelIndex = 0;
let selectedDifficulty = 'classic';
let game = null;
let endTimer = null;
let lastClockSecond = null;
let shotMode = false;

const input = createInput({
  canvases: [$('leftPanel'), $('rightPanel')],
  onGuess: (x, y) => handleGuess(x, y),
});

// ---------- best scores ----------

function loadBests() {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

function saveBest(level, difficultyId, score, stars) {
  const bests = loadBests();
  const key = `${level.id}:${difficultyId}`;
  if (!bests[key] || score > bests[key].score) {
    bests[key] = { score, stars };
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(bests));
    } catch {
      // Storage can be off; the best then lasts this visit only.
    }
  }
}

// ---------- menu ----------

const cardBestLabels = [];

function buildSceneCards() {
  const wrap = $('sceneCards');
  wrap.textContent = '';
  cardBestLabels.length = 0;
  LEVELS.forEach((level, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'scene-card';
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-label', `Scene ${level.number}: ${level.name}, ${level.differences.length} differences`);
    const thumb = document.createElement('canvas');
    thumb.width = 560;
    thumb.height = 420;
    paintThumbnail(thumb, level);
    const body = document.createElement('div');
    body.className = 'scene-card-body';
    body.innerHTML = `
      <div class="scene-card-top"><h2></h2><span class="scene-number">Scene ${level.number}</span></div>
      <p class="scene-subtitle"></p>
      <div class="scene-meta"><span>${level.differences.length} differences · ${formatClock(level.seconds)}</span><span class="scene-best"></span></div>`;
    body.querySelector('h2').textContent = level.name;
    body.querySelector('.scene-subtitle').textContent = level.subtitle;
    cardBestLabels.push(body.querySelector('.scene-best'));
    card.append(thumb, body);
    card.addEventListener('click', () => {
      audio.unlock();
      audio.click();
      selectLevel(index);
    });
    card.addEventListener('dblclick', () => startGame(index));
    wrap.append(card);
  });
  refreshMenuSelection();
}

function refreshMenuSelection() {
  const bests = loadBests();
  [...$('sceneCards').children].forEach((card, index) => {
    const selected = index === selectedLevelIndex;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-checked', String(selected));
    const best = bests[`${LEVELS[index].id}:${selectedDifficulty}`];
    cardBestLabels[index].textContent = best
      ? `Best ${best.score.toLocaleString()} ${'★'.repeat(best.stars)}`
      : 'Not played yet';
  });
  [...$('difficultyPicker').children].forEach((button) => {
    const selected = button.dataset.difficulty === selectedDifficulty;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-checked', String(selected));
  });
  $('difficultyBlurb').textContent = DIFFICULTIES[selectedDifficulty].blurb;
}

function buildDifficultyPicker() {
  const picker = $('difficultyPicker');
  for (const difficulty of Object.values(DIFFICULTIES)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = difficulty.label;
    button.dataset.difficulty = difficulty.id;
    button.setAttribute('role', 'radio');
    button.addEventListener('click', () => {
      audio.unlock();
      audio.click();
      selectedDifficulty = difficulty.id;
      refreshMenuSelection();
    });
    picker.append(button);
  }
}

function selectLevel(index) {
  selectedLevelIndex = index;
  refreshMenuSelection();
}

function showMenu() {
  screen = 'menu';
  window.clearTimeout(endTimer);
  input.setActive(false);
  playScreen.hidden = true;
  menuScreen.hidden = false;
  refreshMenuSelection();
  announce('Twin Lanterns. Choose a scene and press Light the lanterns.');
}

// ---------- play ----------

function startGame(levelIndex = selectedLevelIndex) {
  selectedLevelIndex = levelIndex;
  const level = LEVELS[levelIndex];
  game = createGame(level, selectedDifficulty);
  renderer.setLevel(level);
  screen = 'play';
  lastClockSecond = null;
  window.clearTimeout(endTimer);
  menuScreen.hidden = true;
  playScreen.hidden = false;
  $('pauseOverlay').hidden = true;
  $('endOverlay').hidden = true;
  $('hudSceneName').textContent = level.name;
  $('hudSceneMeta').textContent = `Scene ${level.number} of ${LEVELS.length} · ${game.difficulty.label}`;
  buildProgressDots();
  input.setActive(true);
  toast('Click either picture where the two disagree.');
  updateHud();
  announce(`${level.name}. ${level.differences.length} differences to find in ${formatClock(game.timeLeft)}.`);
}

function buildProgressDots() {
  const wrap = $('progressDots');
  wrap.textContent = '';
  for (let i = 0; i < game.level.differences.length; i += 1) {
    wrap.append(document.createElement('i'));
  }
}

function updateHud() {
  if (!game) return;
  const remaining = remainingCount(game);
  $('remainingCount').textContent = String(remaining);
  [...$('progressDots').children].forEach((dot, index) => {
    dot.classList.toggle('found', index < game.found.size);
  });
  $('clockText').textContent = formatClock(game.timeLeft);
  const urgent = game.status === 'playing' && game.timeLeft <= 15;
  document.querySelector('.hud-clock').classList.toggle('urgent', urgent);
  const bar = $('timerBar');
  bar.style.width = `${Math.max(0, (game.timeLeft / game.totalSeconds) * 100)}%`;
  bar.classList.toggle('urgent', urgent);
  $('scoreText').textContent = game.score.toLocaleString();
  const combo = $('comboText');
  if (game.combo >= 2 && game.status === 'playing') {
    combo.textContent = `combo ×${game.combo}`;
    combo.classList.add('hot');
  } else {
    combo.textContent = 'score';
    combo.classList.remove('hot');
  }
  $('hintCount').textContent = String(game.hintsLeft);
  $('hintButton').disabled = game.hintsLeft <= 0 || game.status !== 'playing';
  $('pauseButton').disabled = game.status !== 'playing';
}

function toast(message, kind = '') {
  toastLine.textContent = message;
  toastLine.className = `toast ${kind}`.trim();
}

function announce(message) {
  statusLine.textContent = message;
}

function handleGuess(x, y) {
  if (screen !== 'play' || !game || game.status !== 'playing') return;
  audio.unlock();
  const outcome = guess(game, x, y);
  if (outcome.result === 'found') {
    audio.find(outcome.combo);
    renderer.addFloater(outcome.diff.x, outcome.diff.y, `+${outcome.points}`, performance.now() / 1000);
    const remaining = remainingCount(game);
    if (game.status === 'won') {
      toast(`Found — ${outcome.diff.label}. That was the last one!`, 'good');
      announce('All differences found.');
      finishGame();
    } else {
      toast(`Found — ${outcome.diff.label}. ${remaining} still hiding.`, 'good');
      announce(`Found. ${remaining} remaining.`);
    }
  } else if (outcome.result === 'already') {
    toast('Already marked — that one is found.');
  } else if (outcome.result === 'miss') {
    audio.miss();
    if (game.status === 'lost') {
      toast('Out of time — the dashed rings show what hid.', 'bad');
      announce('Out of time.');
      finishGame();
    } else if (outcome.penaltySeconds > 0) {
      toast(`Nothing there. −${outcome.penaltySeconds} seconds.`, 'bad');
      announce(`Miss. ${formatClock(game.timeLeft)} left.`);
    } else {
      toast('Nothing there — keep looking.', 'bad');
    }
  }
  updateHud();
}

function handleHint() {
  if (screen !== 'play' || !game) return;
  audio.unlock();
  const hint = useHint(game);
  if (hint) {
    audio.hint();
    toast('The teal ring is hiding something…', 'good');
    announce('Hint shown.');
  } else {
    toast(game.hintsLeft <= 0 ? 'No hints left.' : 'Nothing left to hint at.', 'bad');
  }
  updateHud();
}

function pauseGame() {
  if (screen !== 'play' || !game || game.status !== 'playing') return;
  screen = 'paused';
  input.setActive(false);
  $('pauseOverlay').hidden = false;
  announce('Paused.');
}

function resumeGame() {
  if (screen !== 'paused') return;
  screen = 'play';
  $('pauseOverlay').hidden = true;
  input.setActive(true);
  announce('Playing.');
}

/** The game just ended: let the final marker land, then show the result card. */
function finishGame() {
  screen = 'end';
  input.setActive(false);
  updateHud();
  if (game.status === 'won') {
    audio.win();
    saveBest(game.level, game.difficulty.id, game.score, starsEarned(game));
    endTimer = window.setTimeout(showEndOverlay, shotMode ? 0 : 950);
  } else {
    audio.lose();
    endTimer = window.setTimeout(showEndOverlay, shotMode ? 0 : 2400);
  }
}

function showEndOverlay() {
  const won = game.status === 'won';
  const stars = starsEarned(game);
  $('endKicker').textContent = won ? 'Scene complete' : 'The lanterns burned down';
  $('endStars').innerHTML = won
    ? '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`
    : '<span class="dim">★★★</span>';
  $('endTitle').textContent = won ? 'Every lie found.' : `${remainingCount(game)} still hiding.`;
  $('endCopy').textContent = won
    ? `${game.level.name} is honest again — all ${game.level.differences.length} differences marked, with a ${formatClock(game.timeLeft)} time bonus of ${game.timeBonus.toLocaleString()} points.`
    : `The dashed rings on the paintings show what slipped past. Another look, with fresh eyes?`;
  $('endScore').textContent = game.score.toLocaleString();
  $('endTime').textContent = formatClock(game.timeLeft);
  $('endAccuracy').textContent = `${Math.round(accuracy(game) * 100)}%`;
  $('endCombo').textContent = `×${Math.max(1, game.bestCombo)}`;
  const next = $('nextButton');
  if (!won) next.textContent = 'See what hid';
  else if (selectedLevelIndex < LEVELS.length - 1) next.textContent = 'Next scene →';
  else next.textContent = 'Back to menu';
  $('endOverlay').hidden = false;
  toast(won ? 'Scene complete — every difference found.' : 'Out of time — the dashed rings show what hid.', won ? 'good' : 'bad');
  announce(won ? `Scene complete. Score ${game.score}.` : `Out of time. Score ${game.score}.`);
}

// ---------- frame loop ----------

let lastFrame = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!game || playScreen.hidden) return;
  if (screen === 'play' && !shotMode) {
    const event = tick(game, dt);
    const second = Math.ceil(game.timeLeft);
    if (second !== lastClockSecond) {
      lastClockSecond = second;
      if (second <= 5 && second > 0 && game.status === 'playing') audio.tick();
      updateHud();
    }
    if (event === 'timeout') {
      toast('Out of time — the dashed rings show what hid.', 'bad');
      announce('Out of time.');
      finishGame();
    }
  }
  renderer.draw(game, {
    now: shotMode ? 2.5 : now / 1000,
    cursor: input.cursor,
    reveal: game.status === 'lost',
  });
}

// ---------- controls ----------

function toggleMute() {
  const muted = audio.toggleMute();
  const button = $('muteButton');
  button.classList.toggle('muted', muted);
  button.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  if (!muted) audio.click();
}

$('playButton').addEventListener('click', () => {
  audio.unlock();
  audio.click();
  startGame();
});
$('hintButton').addEventListener('click', handleHint);
$('pauseButton').addEventListener('click', pauseGame);
$('menuButton').addEventListener('click', showMenu);
$('resumeButton').addEventListener('click', resumeGame);
$('pauseMenuButton').addEventListener('click', showMenu);
$('replayButton').addEventListener('click', () => startGame(selectedLevelIndex));
$('endMenuButton').addEventListener('click', showMenu);
$('muteButton').addEventListener('click', toggleMute);
$('nextButton').addEventListener('click', () => {
  if (game && game.status === 'lost') {
    // Peek at the revealed answers; Menu and Replay stay within reach.
    $('endOverlay').hidden = true;
    toast('The dashed rings show what hid. Replay when ready.', 'bad');
  } else if (selectedLevelIndex < LEVELS.length - 1) {
    startGame(selectedLevelIndex + 1);
  } else {
    showMenu();
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    toggleMute();
    return;
  }
  if (screen === 'menu') {
    if (['1', '2', '3'].includes(key)) selectLevel(Number(key) - 1);
    else if (event.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') startGame();
  } else if (screen === 'play') {
    if (key === 'h') handleHint();
    else if (key === 'p' || event.key === 'Escape') pauseGame();
    else if (key === 'r') startGame(selectedLevelIndex);
  } else if (screen === 'paused') {
    if (key === 'p' || event.key === 'Escape' || event.key === 'Enter') resumeGame();
  } else if (screen === 'end') {
    if (key === 'r') startGame(selectedLevelIndex);
    else if (key === 'n' && game?.status === 'won' && selectedLevelIndex < LEVELS.length - 1) {
      startGame(selectedLevelIndex + 1);
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
});

// ---------- screenshot scenes ----------

function applyShot(name) {
  shotMode = true;
  const scene = shotScene(name);
  if (scene.screen === 'menu') {
    showMenu();
  } else {
    selectedDifficulty = scene.difficulty;
    startGame(scene.levelIndex);
    const finds = scene.finds === 'all'
      ? game.level.differences.map((diff) => diff.id)
      : scene.finds;
    finds.forEach((id, index) => {
      const diff = game.level.differences.find((entry) => entry.id === id);
      game.elapsed = index * 12; // spaced finds: no combo, an honest score
      if (index === finds.length - 1) game.timeLeft = scene.timeLeft;
      guess(game, diff.x, diff.y);
    });
    if (game.status === 'playing') game.timeLeft = scene.timeLeft;
    game.elapsed = finds.length * 12;
    input.placeCursor(scene.cursor.x, scene.cursor.y);
    const last = game.level.differences.find((entry) => entry.id === finds[finds.length - 1]);
    if (scene.screen === 'end') {
      screen = 'end';
      input.setActive(false);
      input.placeCursor(scene.cursor.x, scene.cursor.y);
      showEndOverlay();
    } else {
      toast(`Found — ${last.label}. ${remainingCount(game)} still hiding.`, 'good');
    }
    updateHud();
  }
  // Paint twice — once so markers are born, once settled — then signal ready.
  if (game && !playScreen.hidden) {
    renderer.draw(game, { now: 0, cursor: input.cursor, reveal: game.status === 'lost' });
    renderer.draw(game, { now: 2.5, cursor: input.cursor, reveal: game.status === 'lost' });
  }
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

// ---------- boot ----------

buildDifficultyPicker();
buildSceneCards();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
else showMenu();

requestAnimationFrame(frame);
