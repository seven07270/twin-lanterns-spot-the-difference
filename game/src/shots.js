// Screenshot scenes behind ?shot=start|play|harbor|end. Each one is staged by
// playing the real rules — main.js starts the level and guesses the listed
// differences through guess() — so a screenshot is a frame a player could
// really reach: markers on the found, several still unfound, the counter
// showing how many remain.

export const SHOT_SCENES = {
  start: { screen: 'menu' },
  play: {
    screen: 'play',
    levelIndex: 0,
    difficulty: 'classic',
    finds: ['moon-phase', 'lantern-color', 'sign-icon'],
    timeLeft: 97,
    cursor: { x: 104, y: 284 },
  },
  harbor: {
    screen: 'play',
    levelIndex: 1,
    difficulty: 'classic',
    finds: ['lighthouse-beam', 'sail-stripe', 'buoy-color', 'gull-scarf'],
    timeLeft: 112,
    cursor: { x: 438, y: 78 },
  },
  end: {
    screen: 'end',
    levelIndex: 2,
    difficulty: 'classic',
    finds: 'all',
    timeLeft: 64,
    cursor: { x: 248, y: 196 },
  },
};

export function shotScene(name) {
  return SHOT_SCENES[name] ?? SHOT_SCENES.start;
}
