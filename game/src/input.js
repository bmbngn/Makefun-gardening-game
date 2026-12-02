// SUNPATCH — input: mouse, touch and keyboard, all feeding the same actions.
// Clicks land on plots, toolbar buttons and panels; the game maps a point to a target.
import { CROP_ORDER } from './config.js';

export function makeInput() {
  return {
    mouse: { x: 0, y: 0, down: false, inside: false },
    keys: new Set(),
  };
}

// Keys the game listens to. Returns an action name or null.
export function keyAction(code) {
  switch (code) {
    case 'Digit1': return { type: 'tool', tool: 'plant' };
    case 'Digit2': return { type: 'tool', tool: 'water' };
    case 'Digit3': return { type: 'tool', tool: 'shovel' };
    case 'KeyQ': return { type: 'seed', seed: 'radish' };
    case 'KeyW': return { type: 'seed', seed: 'carrot' };
    case 'KeyE': return { type: 'seed', seed: 'sunflower' };
    case 'KeyR': return { type: 'seed', seed: 'pumpkin' };
    case 'KeyF': return { type: 'refill' };
    case 'KeyC': return { type: 'compostMode' };
    case 'Enter': case 'Space': return { type: 'confirm' };
    case 'KeyP': return { type: 'pause' };
    case 'KeyM': return { type: 'mute' };
    default: return null;
  }
}

export function seedKeyIndex(seed) {
  return CROP_ORDER.indexOf(seed);
}
