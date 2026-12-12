/* Geometry: the < > arches, the name letters, and the guide robot. */
import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  ShapePath,
  SphereGeometry,
  Vector2,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import letters from './letters.json';

export const ARCH = { height: 11, reach: 9.4, mouth: 4.4, thickness: 1.25, depth: 1.1 };

/* Centre line of the "<" arm: top end, rounded elbow, bottom end. */
function chevronLine() {
  const { height, reach, mouth, thickness } = ARCH;
  const top = new Vector2(-mouth, height - thickness / 2);
  const elbow = new Vector2(-reach - 1.6, height / 2);
  const bottom = new Vector2(-mouth, thickness / 2);
  const start = top.clone().lerp(elbow, 0.62);
  const end = bottom.clone().lerp(elbow, 0.62);

  const points = [top, top.clone().lerp(start, 0.5)];
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const u = 1 - t;
    points.push(
      new Vector2(
        u * u * start.x + 2 * u * t * elbow.x + t * t * end.x,
        u * u * start.y + 2 * u * t * elbow.y + t * t * end.y,
      ),
    );
  }
  points.push(end.clone().lerp(bottom, 0.5), bottom);
  return points;
}

const LINE = chevronLine();

function offsetLine(distance) {
  return LINE.map((point, i) => {
    const before = LINE[Math.max(0, i - 1)];
    const after = LINE[Math.min(LINE.length - 1, i + 1)];
    const tangent = after.clone().sub(before).normalize();
    return new Vector2(point.x - tangent.y * distance, point.y + tangent.x * distance);
  });
}

export function archGeometry() {
  const half = ARCH.thickness / 2;
  const outline = [...offsetLine(half), ...offsetLine(-half).reverse()];
  const geometry = new ExtrudeGeometry(new Shape(outline), {
    depth: ARCH.depth,
    bevelEnabled: true,
    bevelSize: 0.1,
    bevelThickness: 0.1,
    bevelSegments: 2,
    curveSegments: 1,
  });
  return geometry.translate(0, 0, -ARCH.depth);
}

/* Flat band along the arm, used for the light strip and for its halo. */
export function ribbonGeometry(width, z) {
  const left = offsetLine(width / 2);
  const right = offsetLine(-width / 2);
  const position = [];
  const uv = [];
  const index = [];
  LINE.forEach((_, i) => {
    const t = i / (LINE.length - 1);
    position.push(left[i].x, left[i].y, z, right[i].x, right[i].y, z);
    uv.push(t, 0, t, 1);
    if (i > 0) {
      const a = (i - 1) * 2;
      index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

/* Extrudes a word from the outlines in letters.json. Returns its geometries and width. */
export function wordGeometries(word, size, depth) {
  let x = 0;
  const parts = [...word].map((char) => {
    const glyph = letters[char];
    const path = new ShapePath();
    glyph.d.forEach(([type, ...n]) => {
      if (type === 'M') path.moveTo(...n);
      if (type === 'L') path.lineTo(...n);
      if (type === 'Q') path.quadraticCurveTo(...n);
      if (type === 'C') path.bezierCurveTo(...n);
    });
    const geometry = new ExtrudeGeometry(path.toShapes(), {
      depth: depth / size,
      bevelEnabled: false,
      curveSegments: 8,
    });
    geometry.translate(x, 0, -depth / size);
    geometry.scale(size, size, size);
    x += glyph.w;
    return geometry;
  });
  return { parts, width: x * size };
}

/* A small violet robot that leads the way. */
export function createGuide() {
  const guide = new Group();
  const shell = new MeshStandardMaterial({
    color: '#7c4dff', roughness: 0.45, emissive: '#3b1d9e', emissiveIntensity: 0.35,
  });
  const pale = new MeshStandardMaterial({
    color: '#ece8ff', roughness: 0.5, emissive: '#6b6490', emissiveIntensity: 0.35,
  });
  const dark = new MeshStandardMaterial({ color: '#100c26', roughness: 0.25 });
  const amber = new MeshBasicMaterial({ color: '#ffc46b' });

  const add = (parent, geometry, material, x, y, z) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  const body = new Group();
  guide.add(body);
  add(body, new RoundedBoxGeometry(0.78, 0.72, 0.6, 4, 0.2), shell, 0, 0.78, 0);
  add(body, new RoundedBoxGeometry(0.44, 0.34, 0.1, 3, 0.05), pale, 0, 0.78, 0.29);

  const head = new Group();
  head.position.y = 1.2;
  body.add(head);
  add(head, new RoundedBoxGeometry(1.12, 0.84, 0.82, 5, 0.26), shell, 0, 0.44, 0);
  add(head, new RoundedBoxGeometry(0.9, 0.54, 0.12, 4, 0.06), dark, 0, 0.44, 0.39);
  const eyes = [-0.2, 0.2].map((x) => add(head, new CapsuleGeometry(0.065, 0.1, 4, 12), amber, x, 0.46, 0.45));
  add(head, new CylinderGeometry(0.025, 0.025, 0.3, 8), pale, 0, 1, 0);
  add(head, new SphereGeometry(0.085, 16, 12), amber, 0, 1.18, 0);

  const limb = new CapsuleGeometry(0.1, 0.24, 4, 12);
  const arms = [-1, 1].map((side) => {
    const pivot = new Group();
    pivot.position.set(side * 0.5, 0.98, 0);
    add(pivot, limb, pale, 0, -0.16, 0);
    body.add(pivot);
    return pivot;
  });
  const legs = [-1, 1].map((side) => {
    const pivot = new Group();
    pivot.position.set(side * 0.2, 0.46, 0);
    add(pivot, limb, pale, 0, -0.18, 0);
    add(pivot, new BoxGeometry(0.22, 0.1, 0.32), shell, 0, -0.38, 0.05);
    guide.add(pivot);
    return pivot;
  });

  return { guide, body, head, eyes, arms, legs };
}
