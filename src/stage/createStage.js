/*
 * The 3D world behind the page: a plaza with the first name as building-sized letters,
 * a hall of < > arches with skills, projects and journey, and a night terrace.
 * Loaded on demand by Stage.jsx. Positions are in metres; the walk goes towards -z.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { mixMood } from './palette';
import { floorWord, journeyPoster, loadPrintFonts, projectScreen, skillLabel } from './prints';
import { floorShader, haloShader, skyShader } from './shaders';
import { ARCH, archGeometry, createGuide, ribbonGeometry, wordGeometries } from './shapes';
import { measureFrames, sampleFrames } from './walk';

const HALL = { start: 0, end: -198, step: 8 };
const FINAL_GATE_Z = -224;
const EYE = 2.7;
const LETTER_HEIGHT = 10.8;

const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* Page position of an element's top edge, ignoring entrance animations. */
function pageTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

/* Repeatable pseudo-random numbers, so the world looks the same on every visit. */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export async function createStage({ container, projects, journey, skillGroups, reducedMotion }) {
  await loadPrintFonts();
  const screens = await Promise.all(projects.map(projectScreen));

  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  container.append(renderer.domElement);

  const scene = new Scene();
  scene.fog = new FogExp2('#a3b0c4', 0.005);
  const camera = new PerspectiveCamera(42, 1, 0.1, 900);
  const random = seeded(42);

  /* ---------- Sky and light ---------- */
  const sky = new Mesh(
    new SphereGeometry(700, 32, 20),
    new ShaderMaterial({ ...skyShader, side: BackSide, depthWrite: false }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  const hemisphere = new HemisphereLight('#ffffff', '#888888', 1);
  const sun = new DirectionalLight('#ffffff', 1);
  sun.position.set(-14, 22, 26);
  scene.add(hemisphere, sun);

  /* ---------- Floor ---------- */
  const floor = new Reflector(new PlaneGeometry(900, 900), {
    shader: floorShader,
    textureWidth: 512,
    textureHeight: 512,
    clipBias: 0.003,
    multisample: 0,
  });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -60);
  scene.add(floor);
  const floorUniforms = floor.material.uniforms;

  /* ---------- Materials that follow the mood ---------- */
  const frameMaterial = new MeshStandardMaterial({ roughness: 0.75 });
  const finMaterial = new MeshStandardMaterial({ roughness: 0.6 });
  const stripMaterial = new MeshBasicMaterial({ color: '#ffc078', side: DoubleSide });
  const haloMaterial = new ShaderMaterial({
    ...haloShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
  const inkMaterials = [];

  /* ---------- First name, with the gate in the middle ---------- */
  const letterMaterial = new MeshStandardMaterial({ color: '#12123a', roughness: 0.55 });
  const left = wordGeometries('SHUV', LETTER_HEIGHT, 4);
  const right = wordGeometries('AYAN', LETTER_HEIGHT, 4);
  const inner = ARCH.reach + 1.2;
  [
    [left, -inner - left.width],
    [right, inner],
  ].forEach(([word, x]) => {
    word.parts.forEach((geometry) => {
      const mesh = new Mesh(geometry, letterMaterial);
      mesh.position.x = x;
      scene.add(mesh);
    });
  });
  const halfName = inner + Math.max(left.width, right.width);

  /* ---------- Arches: hall, plus the last gate on the terrace ---------- */
  const archZ = [];
  for (let z = HALL.start; z >= HALL.end; z -= HALL.step) archZ.push(z);
  archZ.push(FINAL_GATE_Z);
  const place = new Matrix4();
  const stretch = new Vector3();
  const instanced = (geometry, material) => {
    const mesh = new InstancedMesh(geometry, material, archZ.length * 2);
    archZ.forEach((z, i) => {
      /* The last gate is wider, to frame the contact text. */
      stretch.set(z === FINAL_GATE_Z ? 1.28 : 1, z === FINAL_GATE_Z ? 1.12 : 1, 1);
      mesh.setMatrixAt(i * 2, place.makeTranslation(0, 0, z).scale(stretch));
      mesh.setMatrixAt(i * 2 + 1, place.makeRotationY(Math.PI).setPosition(0, 0, z - ARCH.depth).scale(stretch));
    });
    mesh.frustumCulled = false;
    scene.add(mesh);
  };
  instanced(archGeometry(), frameMaterial);
  /* The right arm is the left one turned around, so the light needs a copy on both faces. */
  [0.17, -ARCH.depth - 0.17].forEach((z) => instanced(ribbonGeometry(0.2, z), stripMaterial));
  /* The halo sits behind the strip: added on top it would burn out to yellow. */
  [0.13, -ARCH.depth - 0.13].forEach((z) => instanced(ribbonGeometry(2.1, z), haloMaterial));

  /* ---------- Hall shell: wall fins and ceiling ---------- */
  const finCount = Math.floor((HALL.start - 4 - HALL.end) / 1.15);
  const fins = new InstancedMesh(new BoxGeometry(0.35, 12.4, 0.78), finMaterial, finCount * 2);
  for (let i = 0; i < finCount; i += 1) {
    const z = HALL.start - 4 - i * 1.15;
    const x = ARCH.reach + 0.6 + random() * 0.5;
    fins.setMatrixAt(i * 2, place.makeTranslation(-x, 6.2, z));
    fins.setMatrixAt(i * 2 + 1, place.makeTranslation(x, 6.2, z));
  }
  fins.frustumCulled = false;
  scene.add(fins);

  const ceilingMaterial = new MeshStandardMaterial({ roughness: 0.9 });
  const hallLength = HALL.start - 3 - HALL.end;
  const hallMiddle = (HALL.start - 3 + HALL.end) / 2;
  [-1, 1].forEach((side) => {
    const slab = new Mesh(new BoxGeometry(9, 0.4, hallLength), ceilingMaterial);
    slab.position.set(side * 6.1, 12.1, hallMiddle);
    scene.add(slab);
  });
  const skylightMaterial = new MeshBasicMaterial({ color: '#ffe3bd', transparent: true, opacity: 0 });
  const skylight = new Mesh(new BoxGeometry(0.14, 0.06, hallLength), skylightMaterial);
  skylight.position.set(0, 12.1, hallMiddle);
  scene.add(skylight);

  /* ---------- Curtain in the first gate; slides open as you arrive ---------- */
  const curtain = [];
  const slat = new BoxGeometry(0.36, 9.6, 0.3);
  for (let i = 0; i < 46; i += 1) {
    const mesh = new Mesh(slat, finMaterial);
    const x = -9 + i * 0.4;
    mesh.scale.y = 1 - Math.max(0, Math.abs(x) - 4) / 7;
    mesh.position.set(x, 5.5, -1.7 - random() * 0.3);
    mesh.userData.x = x;
    scene.add(mesh);
    curtain.push(mesh);
  }

  /* ---------- Plaza: skyline in the haze, small lamps up to the gate ---------- */
  const blockMaterial = new MeshStandardMaterial({ roughness: 1 });
  const blocks = new InstancedMesh(new BoxGeometry(1, 1, 1), blockMaterial, 22);
  for (let i = 0; i < 22; i += 1) {
    const side = i % 2 ? 1 : -1;
    const height = 14 + random() * 20;
    place.makeScale(16 + random() * 24, height, 20);
    place.setPosition(side * (34 + random() * 130), height / 2, -110 - random() * 90);
    blocks.setMatrixAt(i, place);
  }
  blocks.frustumCulled = false;
  scene.add(blocks);

  const post = new BoxGeometry(0.16, 1.5, 0.16);
  const lamp = new BoxGeometry(0.18, 0.18, 0.18);
  for (let i = 0; i < 5; i += 1) {
    [-1, 1].forEach((side) => {
      const x = side * (3.6 + i * 1.1);
      const z = 5 + i * 6;
      const stand = new Mesh(post, frameMaterial);
      stand.position.set(x, 0.75, z);
      const bulb = new Mesh(lamp, stripMaterial);
      bulb.position.set(x, 1.56, z);
      scene.add(stand, bulb);
    });
  }

  /* ---------- Words on the floor ---------- */
  [
    ['ABOUT', -22],
    ['SKILLS', -56],
    ['PROJECTS', -96],
    ['JOURNEY', -150],
    ['CONTACT', -211],
  ].forEach(([word, z]) => {
    const material = new MeshBasicMaterial({
      map: floorWord(word), transparent: true, opacity: 0.6, depthWrite: false,
    });
    inkMaterials.push(material);
    const mesh = new Mesh(new PlaneGeometry(word === 'CONTACT' ? 22 : 13, 5), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.02, z);
    scene.add(mesh);
  });

  /* ---------- Things on display ---------- */
  const paperMaterials = [];
  const boardBack = new MeshStandardMaterial({ color: '#15132a', roughness: 0.6 });

  function display({ texture, width, height, lift, x, z, turn }) {
    const group = new Group();
    const face = new MeshBasicMaterial({ map: texture });
    const back = new Mesh(new BoxGeometry(width + 0.12, height + 0.12, 0.16), boardBack);
    back.position.y = lift + height / 2;
    const front = new Mesh(new PlaneGeometry(width, height), face);
    front.position.set(0, lift + height / 2, 0.1);
    const edge = new Mesh(new BoxGeometry(width + 0.12, 0.07, 0.2), stripMaterial);
    edge.position.y = lift - 0.08;
    group.add(back, front, edge);
    if (lift > 0.4) {
      [-1, 1].forEach((side) => {
        const leg = new Mesh(new BoxGeometry(0.14, lift, 0.14), boardBack);
        leg.position.set(side * width * 0.36, lift / 2, 0);
        group.add(leg);
      });
    }
    group.position.set(x, 0, z);
    group.rotation.y = turn;
    scene.add(group);
    return face;
  }

  projects.forEach((project, i) => {
    const side = i % 2 ? -1 : 1;
    display({
      texture: screens[i], width: 7.2, height: 4.5, lift: 1.5, x: side * 4.1, z: -100 - i * 16, turn: side * -0.42,
    });
  });

  journey.forEach((step, i) => {
    const side = [-1, 1, 1, -1, -1][i] ?? 1;
    paperMaterials.push(
      display({
        texture: journeyPoster(step, i),
        width: 2.9,
        height: 5.15,
        lift: 0.2,
        x: side * 3.7,
        z: [-148, -159, -164, -175, -180][i] ?? -148,
        turn: side * -0.4,
      }),
    );
  });

  /* ---------- Skills floating along the walls ---------- */
  const nodes = [];
  const floaters = [];
  skillGroups.forEach((group, g) => {
    group.items.forEach(({ name }, i) => {
      const side = (i + g) % 2 ? 1 : -1;
      const { texture, ratio } = skillLabel(name);
      const material = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
      paperMaterials.push(material);
      const sprite = new Sprite(material);
      const spread = group.items.length > 1 ? i / (group.items.length - 1) : 0;
      sprite.scale.set(0.72 * ratio, 0.72, 1);
      sprite.position.set(side * (2.3 + random() * 1.5), 2.6 + ((i * 2.7 + g) % 5.4), -56 - g * 14 - spread * 13);
      scene.add(sprite);
      floaters.push({ sprite, y: sprite.position.y, phase: random() * 6 });
      nodes.push(sprite.position.clone());
    });
  });
  const linePoints = [];
  nodes.forEach((node, i) => {
    nodes
      .slice(i + 1)
      .filter((other) => other.distanceTo(node) < 8.5)
      .forEach((other) => linePoints.push(node.x, node.y, node.z, other.x, other.y, other.z));
  });
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute('position', new Float32BufferAttribute(linePoints, 3));
  scene.add(
    new LineSegments(lineGeometry, new LineBasicMaterial({ color: '#7c6bb5', transparent: true, opacity: 0.4 })),
  );

  /* ---------- Stars over the terrace and dust in the hall ---------- */
  function dots(count, color, size, position) {
    const points = [];
    for (let i = 0; i < count; i += 1) points.push(...position());
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    const material = new PointsMaterial({
      color, size, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false,
    });
    const mesh = new Points(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return material;
  }
  const far = () => [(random() - 0.5) * 220, 3 + random() * 80, -250 - random() * 60];
  const starMaterials = [
    dots(500, '#a78bff', 0.42, far),
    dots(260, '#ffc46b', 0.42, far),
    dots(320, '#ffc46b', 0.05, () => [(random() - 0.5) * 16, random() * 11, -84 - random() * 105]),
  ];

  /* ---------- Guide robot ---------- */
  const robot = createGuide();
  scene.add(robot.guide);

  /* ---------- Camera and loop ---------- */
  let frames = [];
  let fitZ = 70;
  let heroZ = 70;
  let heroDensity = 0.005;
  let heroPitch = 0.14;
  let halfTan = 0.38;
  let portrait = false;
  let compact = false;
  const state = { z: 70, yaw: 0, mood: 0, pace: 0, ready: false };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const tint = new Color();

  function draw(dt) {
    const target = sampleFrames(frames, window.scrollY, heroZ);
    const instant = reducedMotion || !state.ready;
    state.z = instant ? target.z : damp(state.z, target.z, 5, dt);
    state.yaw = instant ? target.yaw : damp(state.yaw, target.yaw, 3, dt);
    state.mood = instant ? target.mood : damp(state.mood, target.mood, 4, dt);
    pointer.sx = damp(pointer.sx, pointer.x, 3, dt);
    pointer.sy = damp(pointer.sy, pointer.y, 3, dt);

    const time = reducedMotion ? 0 : performance.now() / 1000;
    const outside = smooth(8, 30, state.z);
    const terrace = smooth(-190, -205, state.z);

    /* Narrow screens: step sideways and back so the item on display fits. */
    const aside = portrait ? smooth(1, 2, state.mood) * (1 - smooth(-166, -172, state.z)) : 0;
    camera.position.set(
      pointer.sx * 0.35 + aside * state.yaw * 50,
      EYE + pointer.sy * -0.15 + outside * 0.4,
      state.z + aside * 3.5,
    );
    const pitch =
      outside * heroPitch + terrace * (portrait ? 0.42 : 0.12) + (1 - outside) * (portrait ? -0.18 : 0.02);
    camera.rotation.set(pitch + pointer.sy * -0.01, state.yaw * (portrait ? 0 : 1) - pointer.sx * 0.02, 0, 'YXZ');

    /* Light */
    const light = mixMood(state.mood);
    scene.fog.color.copy(light.fog);
    scene.fog.density = light.density + (heroDensity - light.density) * outside;
    sky.position.copy(camera.position).setY(0);
    const skyUniforms = sky.material.uniforms;
    skyUniforms.uHorizon.value.copy(light.fog);
    skyUniforms.uTop.value.copy(light.skyTop);
    skyUniforms.uCloud.value.copy(light.cloud);
    skyUniforms.uTime.value = time;
    floorUniforms.uFloor.value.copy(light.floor);
    floorUniforms.uMirror.value.copy(light.mirror);
    floorUniforms.uFog.value.copy(light.fog);
    floorUniforms.uDensity.value = scene.fog.density;
    floorUniforms.uStripes.value = light.stripes;
    hemisphere.intensity = light.skyPower;
    hemisphere.groundColor.copy(light.ground);
    sun.color.copy(light.sun);
    sun.intensity = light.sunPower;
    frameMaterial.color.copy(light.frame);
    ceilingMaterial.color.copy(light.frame).multiplyScalar(0.55);
    blockMaterial.color.copy(light.fog).multiplyScalar(0.86);
    finMaterial.color.copy(light.fin);
    haloMaterial.uniforms.uPower.value = light.glow * 0.85;
    skylightMaterial.opacity = light.stars;
    paperMaterials.forEach((material) => material.color.setScalar(light.paper));
    tint.copy(light.floor).lerp(light.fin, 0.8);
    inkMaterials.forEach((material) => material.color.copy(tint));
    starMaterials.forEach((material) => {
      material.opacity = light.stars * 0.9;
    });

    /* Curtain */
    const open = smooth(34, 12, state.z);
    curtain.forEach((mesh) => {
      const { x } = mesh.userData;
      mesh.position.x = x + (x < 0 ? -1 : 1) * open * (9.2 - Math.abs(x)) * 0.96;
      mesh.visible = open < 0.98;
    });

    floaters.forEach(({ sprite, y, phase }) => {
      sprite.position.y = y + Math.sin(time * 0.8 + phase) * 0.12;
      sprite.material.opacity = smooth(11, 17, state.z - sprite.position.z);
    });

    /* Robot: walks ahead, and turns to face you when you stop. */
    const { guide, body, head, eyes, arms, legs } = robot;
    const indoors = portrait ? 15 : 17;
    const ahead = indoors + (heroZ * 0.5 - indoors) * outside;
    const guideZ = Math.max(state.z - ahead, FINAL_GATE_Z + 6);
    const speed = dt > 0 ? (guideZ - guide.position.z) / dt : 0;
    state.pace = damp(state.pace, Math.min(1, Math.abs(speed) / 4), 6, dt);
    guide.position.set(terrace * Math.min(9.5, 12 * halfTan * camera.aspect), 0, guideZ);
    /* On short screens it would stand behind the contact buttons. */
    guide.visible = !(compact && terrace > 0.3);
    const facing = state.pace > 0.15 && speed < 0 ? Math.PI : 0;
    guide.rotation.y = damp(guide.rotation.y, facing, 5, dt);
    const stride = Math.sin(guideZ * 2.6) * 0.7 * state.pace;
    legs[0].rotation.x = stride;
    legs[1].rotation.x = -stride;
    arms[0].rotation.x = -stride;
    arms[1].rotation.x = stride;
    arms[1].rotation.z = terrace * (2.4 + Math.sin(time * 5) * 0.3);
    body.position.y = Math.abs(Math.cos(guideZ * 2.6)) * 0.07 * state.pace + Math.sin(time * 2) * 0.015;
    head.rotation.set(pointer.sy * 0.2, pointer.sx * 0.45, 0);
    const blink = time % 4.2 > 4.05 ? 0.15 : 1;
    eyes.forEach((eye) => eye.scale.set(1, blink, 1));

    renderer.render(scene, camera);
    state.ready = true;
  }

  /*
   * Tilts the camera on the plaza so the name stands in the free space between the
   * hero buttons and the row at the bottom, whatever the screen size.
   */
  function aimAtName() {
    const actions = document.querySelector('.hero__actions');
    const foot = document.querySelector('.hero__foot');
    if (!actions || !foot) return;
    const nameHeight = (LETTER_HEIGHT * width) / (2.12 * halfName);
    const top = pageTop(actions) + actions.offsetHeight + 14;
    const bottom = Math.min(pageTop(foot), window.innerHeight) - 14;
    const centred = (top + bottom + nameHeight) / 2;
    const base = Math.max(top + nameHeight, portrait ? centred : height * 0.735);
    const ndc = 1 - (2 * base) / height;
    const below = Math.atan(ndc * halfTan);
    /* Away from the middle of the view things are drawn larger, so step back to compensate. */
    heroZ = fitZ / Math.cos(below);
    heroDensity = 0.4 / heroZ;
    heroPitch = -Math.atan((EYE + 0.4) / heroZ) - below;
  }

  let width = 0;
  let height = 0;
  function resize() {
    const nextWidth = container.clientWidth;
    const nextHeight = container.clientHeight;
    if (nextWidth !== width || nextHeight !== height) {
      width = nextWidth;
      height = nextHeight;
      renderer.setSize(width, height, false);
      const scale = 0.5 * pixelRatio;
      floor.getRenderTarget().setSize(Math.round(width * scale), Math.round(height * scale));
      const aspect = width / height;
      portrait = aspect < 0.9;
      compact = height < 620;
      camera.aspect = aspect;
      camera.fov = portrait ? 60 : 42;
      camera.updateProjectionMatrix();
      /* Stand far enough back for the whole name to fit. */
      halfTan = Math.tan((camera.fov * Math.PI) / 360);
      fitZ = (halfName * 1.06) / (halfTan * aspect);
    }
    frames = measureFrames();
    aimAtName();
    draw(0);
  }

  /* Slow device: lower the resolution step by step instead of dropping frames. */
  let slow = 0;
  let frame = 0;
  let last = performance.now();
  function loop(now) {
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    last = now;
    if (elapsed < 200) slow = Math.max(0, slow + (elapsed > 30 ? 1 : -1));
    if (slow > 60 && pixelRatio > 0.8) {
      slow = 0;
      pixelRatio = Math.max(0.8, pixelRatio * 0.75);
      renderer.setPixelRatio(pixelRatio);
      width = 0;
      resize();
    }
    draw(Math.min(0.05, Math.max(0, elapsed / 1000)));
  }

  const onPointer = (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const onScroll = () => draw(0);

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  observer.observe(document.body);
  if (reducedMotion) {
    window.addEventListener('scroll', onScroll, { passive: true });
  } else {
    window.addEventListener('pointermove', onPointer, { passive: true });
    frame = requestAnimationFrame(loop);
  }

  return function dispose() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointer);
    scene.traverse((object) => {
      object.geometry?.dispose();
      if (object.material) {
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    floor.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
