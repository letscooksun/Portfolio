/* Light and colour for each mood: 0 dusk plaza, 1 daylight hall, 2 night. */
import { Color } from 'three';

const c = (hex) => new Color(hex);

const MOODS = [
  {
    fog: c('#a3b0c4'), skyTop: c('#2b3752'), cloud: c('#aeb8cc'), floor: c('#6d7689'), mirror: c('#c3cbdb'),
    frame: c('#aaa9b2'), fin: c('#141634'), sun: c('#dfe5f5'), ground: c('#59627a'),
    sunPower: 1.5, skyPower: 1.5, glow: 0.35, stripes: 0, stars: 0, paper: 0.9, density: 0.0052,
  },
  {
    fog: c('#e6e5e6'), skyTop: c('#b4bfd4'), cloud: c('#ffffff'), floor: c('#d3d2d2'), mirror: c('#ffffff'),
    frame: c('#cfcdcb'), fin: c('#191a3d'), sun: c('#fff9f0'), ground: c('#b9b6bd'),
    sunPower: 1.9, skyPower: 1.7, glow: 0.12, stripes: 1, stars: 0, paper: 1, density: 0.011,
  },
  {
    fog: c('#0b0a1c'), skyTop: c('#05040f'), cloud: c('#141230'), floor: c('#1b1b2b'), mirror: c('#b9b6d8'),
    frame: c('#5c5a68'), fin: c('#0a0922'), sun: c('#8d86c9'), ground: c('#1a1830'),
    sunPower: 0.35, skyPower: 0.55, glow: 1, stripes: 0, stars: 1, paper: 0.62, density: 0.011,
  },
];

/* Reused every frame so the render loop allocates nothing. */
const light = Object.fromEntries(
  Object.entries(MOODS[0]).map(([key, value]) => [key, value.isColor ? value.clone() : value]),
);

export function mixMood(mood) {
  const index = Math.min(1, Math.max(0, Math.floor(mood)));
  const from = MOODS[index];
  const to = MOODS[index + 1];
  const t = Math.min(1, Math.max(0, mood - index));

  for (const key of Object.keys(light)) {
    if (light[key].isColor) light[key].lerpColors(from[key], to[key], t);
    else light[key] = from[key] + (to[key] - from[key]) * t;
  }
  return light;
}
