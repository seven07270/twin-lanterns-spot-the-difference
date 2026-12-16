// The three scenes in play order: name, flavour, clock, painter, differences.
// Difficulty rises with the scene — more differences, subtler ones, less time
// per find — so a full run is a gentle ramp rather than three equal hunts.

import { LANTERN_DIFFERENCES, paintLanternRow } from './scene-lantern.js';
import { HARBOR_DIFFERENCES, paintHarborLights } from './scene-harbor.js';
import { OBSERVATORY_DIFFERENCES, paintSnowboundObservatory } from './scene-observatory.js';

export const LEVELS = [
  {
    id: 'lantern-row',
    number: 1,
    name: 'Lantern Row',
    subtitle: 'A night-market street, eight things astray',
    seconds: 150,
    paint: paintLanternRow,
    differences: LANTERN_DIFFERENCES,
  },
  {
    id: 'harbor-lights',
    number: 2,
    name: 'Harbor Lights',
    subtitle: 'Dusk on the quay, nine things astray',
    seconds: 165,
    paint: paintHarborLights,
    differences: HARBOR_DIFFERENCES,
  },
  {
    id: 'snowbound-observatory',
    number: 3,
    name: 'Snowbound Observatory',
    subtitle: 'Aurora and fresh snow, ten things astray',
    seconds: 180,
    paint: paintSnowboundObservatory,
    differences: OBSERVATORY_DIFFERENCES,
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
