/*
 * The walk: turns page scroll into a position in the 3D world.
 *
 * Any element can be a stop on the route by setting data attributes:
 *   data-z      where the camera stands (metres, negative is further in)
 *   data-z-end  for tall sections: where it stands when the section ends
 *   data-mood   0 dusk plaza, 1 daylight hall, 2 night
 *   data-yaw    slight turn of the head, so the scene sits beside the card
 *
 * Plain DOM, no Three.js, so the theme and the progress rail keep working when
 * WebGL is not available.
 */
export const HERO_Z = 'hero';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const lerp = (a, b, t) => a + (b - a) * t;

/* Straight interpolation between neighbouring stops. Frames are sorted by y. */
export function sampleFrames(frames, y, heroZ) {
  const resolve = (frame) => ({ ...frame, z: frame.z === HERO_Z ? heroZ : frame.z });
  if (frames.length === 0) return { z: heroZ, mood: 0, yaw: 0 };
  if (y <= frames[0].y) return resolve(frames[0]);

  for (let i = 1; i < frames.length; i += 1) {
    if (y <= frames[i].y) {
      const a = resolve(frames[i - 1]);
      const b = resolve(frames[i]);
      const t = clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1);
      return { z: lerp(a.z, b.z, t), mood: lerp(a.mood, b.mood, t), yaw: lerp(a.yaw, b.yaw, t) };
    }
  }
  return resolve(frames[frames.length - 1]);
}

export function measureFrames() {
  const viewport = window.innerHeight;
  const max = Math.max(1, document.documentElement.scrollHeight - viewport);
  const frames = [];

  document.querySelectorAll('[data-z]').forEach((element) => {
    const { z, zEnd, mood = '0', yaw = '0' } = element.dataset;
    const rect = element.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const base = { mood: Number(mood), yaw: Number(yaw) };
    const at = (y, value) =>
      frames.push({ ...base, y: clamp(y, 0, max), z: value === HERO_Z ? HERO_Z : Number(value) });

    if (zEnd !== undefined || rect.height > viewport * 1.25) {
      at(top, z);
      at(top + rect.height - viewport, zEnd ?? z);
    } else {
      at(top + rect.height / 2 - viewport / 2, z);
    }
  });

  return frames.sort((a, b) => a.y - b.y);
}
