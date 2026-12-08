function bootNightfall(THREE) {
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('view');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b0a);
scene.fog = new THREE.FogExp2(0x080b0a, 0.052);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.08, 70);
camera.position.set(0, 1.62, 4.1);

const clock = new THREE.Clock();

const mat = (color, roughness = 0.8, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const materials = {
  wall: mat(0x353934),
  dirty: mat(0x242925),
  floor: mat(0x292d29),
  metal: mat(0x444a45, 0.48, 0.78),
  darkMetal: mat(0x1a201e, 0.45, 0.8),
  wood: mat(0x493a2b),
  paper: mat(0x9b9278),
  screen: mat(0x07100e, 0.3, 0.15),
  rust: mat(0x55362b),
  toy: mat(0x514638),
  eye: mat(0xd0b879, 0.2),
  black: mat(0x090b0a, 0.4)
};

function box(parent, x, y, z, w, h, d, material, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function cylinder(parent, x, y, z, r1, r2, h, material, segments = 12) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(r1, r2, h, segments),
    material
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function sphere(parent, x, y, z, r, material, sx = 12, sy = 8) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, sx, sy),
    material
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

const ambient = new THREE.HemisphereLight(0x667064, 0x141713, 15);
scene.add(ambient);

const ceilingLight = new THREE.PointLight(0xb5a77a, 1, 10, 2);
ceilingLight.position.set(0, 2.7, 0);
scene.add(ceilingLight);

const leftLamp = new THREE.SpotLight(0xffe1a0, 0, 8, 0.5, 0.6, 1);
leftLamp.position.set(-2.7, 1.7, 1.5);
leftLamp.target.position.set(-2.8, 0.7, -2);
scene.add(leftLamp, leftLamp.target);

const rightLamp = new THREE.SpotLight(0xffe1a0, 0, 8, 0.5, 0.6, 1);
rightLamp.position.set(2.7, 1.7, 1.5);
rightLamp.target.position.set(2.8, 0.7, -2);
scene.add(rightLamp, rightLamp.target);

const room = new THREE.Group();
scene.add(room);

const doors = { left: null, right: null };

box(room, 0, -0.12, 0, 8, 0.24, 8, materials.floor);
box(room, 0, 1.7, -4, 8, 3.4, 0.2, materials.wall);
box(room, -4, 1.7, 0, 0.2, 3.4, 8, materials.wall);
box(room, 4, 1.7, 0, 0.2, 3.4, 8, materials.wall);
box(room, 0, 3.4, 0, 8, 0.2, 8, materials.dirty);

for (let i = 0; i < 12; i++) {
  let x = -3.6 + (i % 6) * 1.42;
  let z = -3.5 + Math.floor(i / 6) * 0.2;
  box(room, x, 1.5, z, 0.03, 2.8, 0.025, materials.rust, false);
}

for (let i = 0; i < 18; i++) {
  let x = -3.7 + (i % 6) * 1.45;
  let z = -3.6 + Math.floor(i / 6) * 1.1;
  box(room, x, 0.012, z, 0.7, 0.02, 0.025, mat(0x191e1b), false);
}

for (let s of [-1, 1]) {
  let x = s * 2.7;

  box(room, x, 1.15, -1.8, 1.55, 2.3, 0.2, materials.darkMetal);
  box(room, x, 2.34, -1.8, 1.7, 0.12, 0.28, materials.metal);
  box(room, x, 0.02, -1.8, 1.7, 0.12, 0.3, materials.metal);

  for (let i = 0; i < 5; i++) {
    box(room, x - s * 0.68 + i * s * 0.34, 1.15, -1.66,
      0.035, 2.12, 0.05, materials.metal);
  }

  box(room, x, 1.1, -1.62, 1.5, 1.9, 0.035, materials.black, false);

  const door = box(room, x, 1.15, -1.46, 1.47, 2.2, 0.15, materials.metal);
  door.position.y = 2.65;
  door.userData = { side: s };

  doors[s === -1 ? 'left' : 'right'] = door;

  for (let y = 0.25; y < 2.2; y += 0.3) {
    box(room, x - s * 0.65, y, -1.35, 0.06, 0.07, 0.03, materials.rust, false);
  }

  box(room, x - s * 0.95, 1.15, -0.5, 0.25, 2.25, 0.18, materials.darkMetal);
}

function makeMonitor(x, y, z, w, h) {
  box(room, x, y, z, w, h, 0.12, materials.darkMetal);
  box(room, x, y, z + 0.075, w - 0.12, h - 0.12, 0.025, materials.screen, false);

  const glow = new THREE.PointLight(0x254b3a, 0.08, 2);
  glow.position.set(x, y, z + 0.4);
  room.add(glow);

  return glow;
}

makeMonitor(-0.85, 1.8, -2.2, 0.9, 0.6);
makeMonitor(0.2, 1.85, -2.2, 0.7, 0.48);
makeMonitor(1.05, 1.7, -2.2, 0.65, 0.42);

box(room, 0, 0.75, -1.8, 3.5, 0.18, 1.15, materials.wood);
box(room, 0, 0.64, -1.85, 3.2, 0.12, 0.85, materials.darkMetal);

for (let x of [-1.45, 1.45]) {
  box(room, x, 0.33, -1.6, 0.12, 0.65, 0.15, materials.wood);
}

for (let i = 0; i < 5; i++) {
  let p = box(room, -1.15 + i * 0.42, 0.85, -1.4,
    0.26, 0.025, 0.33, materials.paper);
  p.rotation.y = (i - 2) * 0.06;
}

cylinder(room, 1.45, 1.14, -1.52, 0.08, 0.08, 0.35, materials.metal);

for (let i = 0; i < 5; i++) {
  let blade = box(room, 1.45, 1.2, -1.52, 0.04, 0.25, 0.035, materials.metal);
  blade.rotation.z = i * Math.PI * 2 / 5;
}

cylinder(room, 1.45, 0.95, -1.52, 0.13, 0.13, 0.08, materials.darkMetal);

const fan = new THREE.Group();
fan.position.set(1.45, 1.2, -1.52);
room.add(fan);

for (let i = 0; i < 3; i++) {
  let b = box(fan, 0, 0.14, 0, 0.06, 0.25, 0.025, materials.metal);
  b.rotation.z = i * Math.PI * 2 / 3;
}

box(room, -1.7, 2.25, -2.1, 0.35, 0.07, 0.25, materials.wood);
sphere(room, -1.7, 2.33, -2.1, 0.09, mat(0xc0a66e, 0.3), 10, 6);

for (let i = 0; i < 7; i++) {
  box(room, -3.7 + i * 1.2, 3.28, -0.5, 0.45, 0.025, 0.5, materials.darkMetal, false);
}

const hallLights = { left: leftLamp, right: rightLamp };

function createToy(parent, type, scale = 1) {
  const g = new THREE.Group();
  parent.add(g);
  g.scale.setScalar(scale);

  const palettes = [
    { fur: 0x5a4435, patch: 0x30251f, cloth: 0x292522, metal: 0x66645a },
    { fur: 0xb9aaa0, patch: 0x554c48, cloth: 0x4b2928, metal: 0x77736a },
    { fur: 0x682f2a, patch: 0x271c1b, cloth: 0x211d20, metal: 0x777064 },
    { fur: 0x39483f, patch: 0x1c2924, cloth: 0x2b302b, metal: 0x6c7167 }
  ][type];

  const fur = mat(palettes.fur, 0.96);
  const patch = mat(palettes.patch, 0.94);
  const cloth = mat(palettes.cloth, 0.9);
  const metal = mat(palettes.metal, 0.38, 0.82);
  const dark = mat(0x090b0a, 0.4);
  const ivory = mat(0xd7c9a7, 0.65);

  const eyeGlow = new THREE.MeshStandardMaterial({
    color: 0xd9b96c,
    emissive: 0x8a541b,
    emissiveIntensity: 1.4,
    roughness: 0.25
  });

  const joint = mat(0x262a27, 0.42, 0.9);

  // Туловище и шея
  sphere(g, 0, 1.02, 0, 0.39, fur, 18, 14);
  sphere(g, 0, 0.98, 0.285, 0.24, cloth, 16, 12);
  cylinder(g, 0, 1.34, 0, 0.16, 0.19, 0.16, joint, 12);
  sphere(g, 0, 1.58, 0, 0.32, fur, 20, 16);

  // Морда
  sphere(g, 0, 1.43, 0.275, 0.18, patch, 14, 10);
  sphere(g, 0, 1.49, 0.42, 0.055, dark, 10, 8);
  sphere(g, 0, 1.31, 0.31, 0.14, cloth, 12, 8);

  for (const x of [-0.135, 0.135]) {
    sphere(g, x, 1.62, 0.27, 0.065, dark, 12, 8);
    sphere(g, x, 1.625, 0.322, 0.027, eyeGlow, 10, 8);
    sphere(g, x, 1.635, 0.344, 0.012, ivory, 8, 6);
  }

  if (type === 0) {
    for (const x of [-0.22, 0.22]) {
      sphere(g, x, 1.86, 0, 0.145, fur, 14, 10);
      sphere(g, x, 1.86, 0.105, 0.085, patch, 12, 8);
    }

    box(g, 0, 1.93, 0.02, 0.3, 0.09, 0.22, cloth);
    box(g, 0, 2.04, 0.02, 0.22, 0.08, 0.18, patch);
    cylinder(g, 0, 1.34, 0.03, 0.16, 0.16, 0.1, cloth, 12);

  } else if (type === 1) {
    for (const x of [-0.19, 0.19]) {
      sphere(g, x, 1.94, 0, 0.12, fur);
      sphere(g, x, 1.94, 0.07, 0.06, patch);
    }

    for (let k = 0; k < 3; k++) {
      const crack = box(g, -0.18 + k * 0.055, 1.48, 0.39,
        0.012, 0.12, 0.012, patch, false);
      crack.rotation.z = (k - 1) * 0.55;
    }

    sphere(g, 0, 1.18, 0.3, 0.12, ivory, 12, 8);

  } else if (type === 2) {
    cylinder(g, -0.19, 1.98, 0, 0.11, 0.16, 0.35, cloth, 10);
    cylinder(g, 0.19, 1.98, 0, 0.11, 0.16, 0.35, cloth, 10);
    sphere(g, 0, 1.95, 0, 0.12, cloth);
    box(g, 0, 1.15, 0.32, 0.27, 0.06, 0.05, ivory);

    for (let k = 0; k < 4; k++) {
      box(g, -0.12 + k * 0.08, 1.12, 0.35,
        0.025, 0.1, 0.02, dark, false);
    }

  } else {
    box(g, -0.19, 1.94, 0, 0.13, 0.42, 0.12, fur).rotation.z = -0.18;
    box(g, 0.2, 1.86, 0, 0.12, 0.25, 0.11, fur).rotation.z = 0.45;
    box(g, 0, 1.17, 0.32, 0.23, 0.07, 0.06, dark);
  }

  // Руки и металлические суставы
  for (const x of [-0.43, 0.43]) {
    const upper = box(g, x, 1.02, 0, 0.19, 0.46, 0.2, fur);
    upper.rotation.z = x * 0.3;

    sphere(g, x * 1.18, 0.78, 0.015, 0.09, joint, 10, 8);
    box(g, x * 1.18, 0.59, 0.02, 0.18, 0.34, 0.19, fur);
    sphere(g, x * 1.18, 0.39, 0.09, 0.14, patch, 12, 8);

    for (let j = 0; j < 3; j++) {
      sphere(g, x * 1.18 - 0.07 + j * 0.07, 0.34, 0.19, 0.035, ivory, 8, 6);
    }
  }

  // Ноги
  for (const x of [-0.2, 0.2]) {
    box(g, x, 0.52, 0, 0.2, 0.43, 0.22, fur);
    cylinder(g, x, 0.27, 0, 0.07, 0.07, 0.12, metal, 10);
    box(g, x, 0.12, 0.12, 0.28, 0.18, 0.4, patch);
  }

  // Швы, заплатки, заклёпки
  for (let i = 0; i < 7; i++) {
    const x = -0.24 + (i % 4) * 0.16;
    const y = 0.78 + Math.floor(i / 4) * 0.16;
    box(g, x, y, 0.24, 0.025, 0.075, 0.018, patch, false);
  }

  for (const x of [-0.29, 0.29]) {
    sphere(g, x, 1.05, 0.18, 0.035, metal, 8, 6);
  }

  if (type === 0) {
    box(g, -0.12, 1.02, 0.32, 0.1, 0.12, 0.025, patch);
    box(g, 0.12, 0.92, 0.32, 0.1, 0.1, 0.025, patch);
  }

  if (type === 3) {
    box(g, 0.22, 1.03, 0.27, 0.11, 0.2, 0.035, dark);
    cylinder(g, 0.23, 0.99, 0.3, 0.035, 0.035, 0.08, metal, 8);
  }

  g.userData.type = type;
  return g;
}

// 6 камер видеонаблюдения
const camNames = [
  'ABANDONED TOY STORE',
  'TOY EMPORIUM',
  'FOOD COURT',
  'PLAY ZONE',
  'OLD CINEMA',
  'TOY STORAGE'
];

const feedCanvas = $('feed');
const feedRenderer = new THREE.WebGLRenderer({
  canvas: feedCanvas,
  antialias: false,
  alpha: false
});

feedRenderer.setPixelRatio(1);
feedRenderer.outputColorSpace = THREE.SRGBColorSpace;
feedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
feedRenderer.toneMappingExposure = 0.72;

// Изображения камер лежат в той же папке, что index.html и script.js.
const cameraImages = [
  './toy-store.png',
  './camera2.png',
  './camera3.png',
  './camera4.png',
  './camera5.png',
  './camera6.png'
];

const feedScenes = [];
const textureLoader = new THREE.TextureLoader();

for (let i = 0; i < cameraImages.length; i++) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x090c0a);

  const fcamera = new THREE.PerspectiveCamera(66, 1, 0.1, 50);
  fcamera.position.set(0, 2.4, 4.25);
  fcamera.lookAt(0, 2.4, -2.35);

  const texture = textureLoader.load(
    cameraImages[i],
    () => console.log(`CAM ${i + 1}: изображение загружено`),
    undefined,
    error => console.error(`Ошибка загрузки CAM ${i + 1}:`, error)
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const background = new THREE.Mesh(
    new THREE.PlaneGeometry(15.3, 8.6),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide
    })
  );

  background.position.set(0, 2.4, -2.35);
  s.add(background);

  feedScenes.push({ scene: s, camera: fcamera, toy: null });
}

const enemyDefs = [
  { name: 'Marlow', type: 0, route: [0, 1, 5], side: 'left', pace: 10.5, active: 0.2 },
  { name: 'Miss Porcelain', type: 1, route: [3, 2, 4, 5], side: 'right', pace: 13.5, active: 0.35 },
  { name: 'Jester-9', type: 2, route: [4, 3, 5], side: 'right', pace: 16, active: 0.12 },
  { name: 'Patch', type: 3, route: [1, 0, 5], side: 'left', pace: 12.5, active: 0.25 }
];

const enemies = [];

enemyDefs.forEach((d, i) => {
  const home = feedScenes[d.route[0]];
  const toy = createToy(home.scene, d.type, 0.82);

  toy.position.set((i % 2 ? 1 : -1) * 1.2, 0, -2.4);
  toy.rotation.y = Math.PI;
  home.toy = toy;

  enemies.push({
    ...d,
    index: 0,
    cam: d.route[0],
    timer: 5 + i * 7,
    atDoor: false,
    attack: 0,
    retreat: 0,
    model: toy
  });
});

// Кнопки камер
const camButtons = $('camButtons');

camNames.forEach((name, i) => {
  const b = document.createElement('button');
  b.className = 'cam-btn' + (i === 0 ? ' active' : '');
  b.innerHTML = `CAM ${String(i + 1).padStart(2, '0')}<small>${name}</small>`;
  b.addEventListener('click', () => selectCam(i));
  camButtons.appendChild(b);
});

let selectedCam = 0;
let tabletOpen = false;
let started = false;
let ended = false;
let won = false;
let night = 1;
let elapsed = 0;
let power = 100;
let usage = 1;

let leftClosed = false;
let rightClosed = false;
let leftOn = false;
let rightOn = false;

let gameDuration = 420;
let lookTarget = 0;
let lookCurrent = 0;
let staticUntil = 0;
let blackout = false;

let audioCtx = null;
let humOsc = null;
let humGain = null;
let scareTimer = null;

function sound(freq = 180, duration = 0.08, type = 'square', gain = 0.025) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === 'suspended') audioCtx.resume();

    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();

    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;

    g.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + duration
    );

    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + duration);

  } catch (e) {}
}

function stopHum() {
  try {
    if (humOsc) { humOsc.stop(); humOsc.disconnect(); }
    if (humGain) humGain.disconnect();
  } catch (e) {}

  humOsc = null;
  humGain = null;
}

function startHum() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (humOsc) return;

    humOsc = audioCtx.createOscillator();
    humGain = audioCtx.createGain();

    humOsc.type = 'sawtooth';
    humOsc.frequency.value = 48;
    humGain.gain.value = 0.009;

    humOsc.connect(humGain);
    humGain.connect(audioCtx.destination);
    humOsc.start();

  } catch (e) {}
}

function say(text) {
  $('notice').textContent = text;
  $('notice').style.opacity = '1';
}

function selectCam(i) {
  if (!started || ended || blackout || !tabletOpen) return;

  selectedCam = i;
  staticUntil = performance.now() + 280;

  sound(700, 0.04, 'square', 0.015);
  sound(280, 0.09, 'sawtooth', 0.009);

  $('camTitle').textContent =
    `CAM ${String(i + 1).padStart(2, '0')} — ${camNames[i]}`;

  $('feedName').textContent = `CAM ${String(i + 1).padStart(2, '0')}`;

  [...camButtons.children].forEach((b, j) => {
    b.classList.toggle('active', i === j);
  });
}

function toggleTablet(force) {
  if (!started || ended || blackout) return;

  tabletOpen = force === undefined ? !tabletOpen : force;

  $('tablet').classList.toggle('hidden', !tabletOpen);
  $('tabletButton').style.display = tabletOpen ? 'none' : 'block';

  $('doorControls').style.opacity = tabletOpen ? '.18' : '1';
  $('doorControls').style.pointerEvents = tabletOpen ? 'none' : 'auto';

  sound(tabletOpen ? 420 : 260, 0.1, 'sawtooth', 0.018);

  if (tabletOpen) selectCam(selectedCam);
}

function setDoor(side, value) {
  if (!started || ended || blackout) return;

  if (side === 'left') leftClosed = value;
  else rightClosed = value;

  const d = doors[side];
  d.userData.closed = value;

  sound(value ? 95 : 140, 0.25, 'sawtooth', 0.045);

  $(side + 'Door').classList.toggle('active', value);
  $(side + 'Door').querySelector('span').textContent =
    value ? 'CLOSED' : 'OPEN';
}

function setLight(side, value) {
  if (!started || ended || blackout) return;

  if (side === 'left') leftOn = value;
  else rightOn = value;

  hallLights[side].intensity = value ? 5.5 : 0;

  $(side + 'Light').classList.toggle('active', value);
  $(side + 'Light').querySelector('span').textContent =
    value ? 'ON' : 'OFF';

  sound(value ? 900 : 550, 0.06, 'square', 0.02);

  if (value) {
    const e = enemies.find(e => e.atDoor && e.side === side);

    say(e
      ? `MOVEMENT DETECTED — ${side.toUpperCase()} HALL`
      : `${side.toUpperCase()} HALL — CLEAR`
    );
  }
}

$('leftDoor').onclick = () => setDoor('left', !leftClosed);
$('rightDoor').onclick = () => setDoor('right', !rightClosed);
$('leftLight').onclick = () => setLight('left', !leftOn);
$('rightLight').onclick = () => setLight('right', !rightOn);

$('tabletButton').onclick = () => toggleTablet();
$('closeTablet').onclick = () => toggleTablet(false);

$('start').onclick = () => {
  if (!started) startGame();
  else resetGame();
};

$('restart').onclick = () => resetGame();

function startGame() {
  if (scareTimer) clearTimeout(scareTimer);
  $('jumpscare').classList.add('hidden');
  stopHum();

  started = true;
  ended = false;
  won = false;
  elapsed = 0;
  power = 100;
  blackout = false;
  night = 1;
  tabletOpen = false;
  selectedCam = 0;
  lookTarget = lookCurrent = 0;
  usage = 1;
  $('tabletButton').style.opacity = '1';
  updateUI();

  resetEnemies();

  $('overlay').classList.add('hidden');
  $('endScreen').classList.add('hidden');
  $('jumpscare').classList.add('hidden');
  $('tablet').classList.add('hidden');

  $('tabletButton').style.display = 'block';
  $('doorControls').style.opacity = '1';
  $('doorControls').style.pointerEvents = 'auto';

  setDoor('left', false);
  setDoor('right', false);
  setLight('left', false);
  setLight('right', false);

  startHum();
  say('SHIFT STARTED — KEEP YOUR EYES OPEN');
}

function resetEnemies() {
  enemies.forEach((e, i) => {
    e.index = 0;
    e.cam = e.route[0];
    e.timer = 5 + i * 7;
    e.atDoor = false;
    e.attack = 0;
    e.retreat = 0;
    e.model.visible = false;

    if (e.model.parent) e.model.parent.remove(e.model);

    feedScenes.forEach(s => {
      if (s.toy === e.model) s.toy = null;
    });

    feedScenes[e.cam].scene.add(e.model);
    feedScenes[e.cam].toy = e.model;
    e.model.visible = true;

    if (e.cam === 0 || e.cam === 1) {
      e.model.position.set(i % 2 ? 1.25 : -1.25, 0, -1.35);
      e.model.scale.setScalar(1.18);
      e.model.rotation.y = 0;
    } else {
      e.model.position.set((i % 2 ? 1 : -1) * 1.2, 0, -2.4);
      e.model.rotation.y = Math.PI;
    }
  });
}

function endGame(victory, message) {
  if (ended) return;

  ended = true;
  stopHum();
  won = victory;
  tabletOpen = false;

  $('tablet').classList.add('hidden');
  $('tabletButton').style.display = 'none';
  $('doorControls').style.pointerEvents = 'none';

  $('endScreen').classList.remove('hidden');

  $('endTitle').textContent = victory ? '6 AM' : 'SHIFT FAILED';
  $('endEyebrow').textContent = victory ? 'SHIFT COMPLETE' : 'SECURITY BREACH';
  $('endMessage').textContent = message;
  $('restart').textContent = victory ? 'WORK ANOTHER NIGHT' : 'TRY AGAIN';

  sound(victory ? 740 : 55, victory ? 0.6 : 1,
    victory ? 'sine' : 'sawtooth', 0.07);

  if (!victory) {
    $('endScreen').classList.add('hidden');
    $('jumpscare').classList.remove('hidden');

    if (scareTimer) clearTimeout(scareTimer);
    scareTimer = setTimeout(() => {
      $('jumpscare').classList.add('hidden');
      $('endScreen').classList.remove('hidden');
      scareTimer = null;
    }, 1600);
  }
}

function resetGame() {
  if (scareTimer) clearTimeout(scareTimer);
  scareTimer = null;
  stopHum();

  started = false;
  ended = false;
  blackout = false;
  tabletOpen = false;

  $('endScreen').classList.add('hidden');
  $('overlay').classList.remove('hidden');
  $('jumpscare').classList.add('hidden');
  $('start').textContent = 'BEGIN NIGHT SHIFT';
}

function advanceEnemy(e, dt) {
  if (e.atDoor) {
    e.attack += dt;

    if (e.attack > 3.5) {
      const closed = e.side === 'left' ? leftClosed : rightClosed;

      if (closed) {
        e.atDoor = false;
        e.attack = 0;
        e.retreat = 0;
        e.index = Math.max(0, e.index - 1);
        e.cam = e.route[e.index];

        placeEnemy(e);

        say(`${e.name.toUpperCase()} RETREATED — ${e.side.toUpperCase()} HALL`);
        sound(80, 0.3, 'triangle', 0.025);

      } else {
        endGame(false, `${e.name} found an open way into the office.`);
      }
    }

    return;
  }

  const difficulty = 1 + elapsed / gameDuration * 1.7;
  e.timer -= dt * difficulty;

  if (e.timer <= 0) {
    e.timer = e.pace * (0.75 + Math.random() * 0.65);

    const chance = Math.min(0.85, e.active + elapsed / gameDuration * 0.35);

    if (Math.random() < chance) {
      if (e.index < e.route.length - 1) {
        e.index++;
        e.cam = e.route[e.index];

        placeEnemy(e);

        if (e.index >= e.route.length - 1) {
          e.atDoor = true;
          e.attack = 0;

          say(`HEAVY FOOTSTEPS — ${e.side.toUpperCase()} HALL`);
          sound(65, 0.35, 'triangle', 0.05);

        } else if (Math.random() < 0.6) {
          sound(110, 0.13, 'triangle', 0.012);
        }
      }
    }
  }
}

function placeEnemy(e) {
  if (e.model.parent) e.model.parent.remove(e.model);

  feedScenes.forEach(s => {
    if (s.toy === e.model) s.toy = null;
  });

  const s = feedScenes[e.cam];
  s.scene.add(e.model);
  s.toy = e.model;
  e.model.visible = true;

  if (e.cam === 0 || e.cam === 1) {
    const positions = [-1.55, 1.55, -0.45, 0.55];
    e.model.position.set(positions[e.type] ?? 0, 0, -1.35);
    e.model.scale.setScalar(1.18);
    e.model.rotation.y = 0;

  } else if (e.cam === 5) {
    e.model.position.set(e.side === 'left' ? -0.42 : 0.42, 0, -1.25);
    e.model.scale.setScalar(0.98);
    s.camera.position.set(0, 1.62, 3.8);
    s.camera.lookAt(0, 1.05, -1.15);
    e.model.rotation.y = Math.PI;

  } else {
    e.model.position.set(
      e.index % 2 ? 1.1 : -1.1,
      0,
      -2.25 - Math.random() * 0.2
    );

    e.model.scale.setScalar(0.82);
    e.model.rotation.y = Math.PI + (Math.random() - 0.5) * 0.22;
  }
}

function updatePower(dt) {
  usage =
    1 +
    (leftClosed ? 1 : 0) +
    (rightClosed ? 1 : 0) +
    (leftOn ? 1 : 0) +
    (rightOn ? 1 : 0) +
    (tabletOpen ? 1 : 0);

  power = Math.max(0, power - dt * (0.07 + usage * 0.06));

  if (power <= 0 && !blackout) {
    power = 0;
    blackout = true;

    setDoorPowerOff();
    tabletOpen = false;
    $('tablet').classList.add('hidden');
    $('tabletButton').style.display = 'block';
    $('doorControls').style.opacity = '1';
    $('doorControls').style.pointerEvents = 'auto';

    say('POWER FAILURE');
    sound(45, 1, 'sawtooth', 0.08);
  }
}

function setDoorPowerOff() {
  leftClosed = rightClosed = leftOn = rightOn = false;

  doors.left.userData.closed = false;
  doors.right.userData.closed = false;

  hallLights.left.intensity = hallLights.right.intensity = 0;

  $('leftDoor').classList.remove('active');
  $('rightDoor').classList.remove('active');
  $('leftLight').classList.remove('active');
  $('rightLight').classList.remove('active');

  $('leftDoor').querySelector('span').textContent = 'OPEN';
  $('rightDoor').querySelector('span').textContent = 'OPEN';
  $('leftLight').querySelector('span').textContent = 'OFF';
  $('rightLight').querySelector('span').textContent = 'OFF';

  $('tabletButton').style.opacity = '.2';
}

function updateUI() {
  const hour = Math.min(6, Math.floor(elapsed / gameDuration * 6));

  $('time').textContent = hour === 0 ? '12 AM' : `${hour} AM`;
  $('night').textContent = night;
  $('power').textContent = Math.ceil(power) + '%';

  $('meter').style.width = power + '%';
  $('meter').style.background = power < 20 ? '#9d4035' : '#b6c49b';

  $('usage').textContent = '▮'.repeat(Math.min(5, usage));
  $('feedStatus').textContent = blackout ? 'OFFLINE' : 'ONLINE';

  $('signal').textContent = blackout
    ? 'SIGNAL: LOST'
    : `SIGNAL: ${Math.random() < 0.03 ? 'NOISY' : 'WEAK'}`;

  if (power < 18) {
    $('notice').style.color = '#c87565';
  } else {
    $('notice').style.color = '#9a9a8b';
  }
}

function updateDoorMeshes(dt) {
  for (const side of ['left', 'right']) {
    const d = doors[side];
    const closed = side === 'left' ? leftClosed : rightClosed;
    const target = closed ? 1.15 : 2.65;

    d.position.y += (target - d.position.y) * Math.min(1, dt * 3.8);
  }
}

function updateCamera(dt) {
  lookCurrent += (lookTarget - lookCurrent) * Math.min(1, dt * 3.4);

  camera.rotation.order = 'YXZ';
  camera.rotation.y = lookCurrent;
  camera.rotation.x = 0;

  camera.position.x = Math.sin(lookCurrent) * 0.22;
  camera.position.y = 1.62 + Math.sin(performance.now() * 0.0008) * 0.012;
  camera.position.z = 4.1 - Math.abs(lookCurrent) * 0.12;

  fan.rotation.y += dt * 1.8;
}

function updateFeed(dt) {
  const width = Math.max(320, Math.floor(feedCanvas.clientWidth || 640));
  const height = Math.max(200, Math.floor(feedCanvas.clientHeight || 360));

  if (feedCanvas.width !== width || feedCanvas.height !== height) {
    feedRenderer.setSize(width, height, false);

    feedScenes.forEach(feed => {
      feed.camera.aspect = width / height;
      feed.camera.updateProjectionMatrix();
    });
  }

  const s = feedScenes[selectedCam];
  feedRenderer.render(s.scene, s.camera);

  const active = enemies.find(e => e.cam === selectedCam);

  $('camWarning').textContent = blackout
    ? 'NO SIGNAL'
    : active
      ? ''
      : (Math.random() < 0.002 ? 'SIGNAL LOST' : '');

  $('camStatic').style.opacity =
    performance.now() < staticUntil
      ? '.7'
      : String(0.12 + Math.random() * 0.09);
}

function loop() {
  requestAnimationFrame(loop);

  const dt = Math.min(clock.getDelta(), 0.05);

  updateDoorMeshes(dt);
  updateCamera(dt);

  if (started && !ended) {
    if (!blackout) {
      elapsed += dt;
      updatePower(dt);

      for (const e of enemies) {
        if (ended) break;
        advanceEnemy(e, dt);
      }

    } else if (Math.random() < dt * 0.16) {
      endGame(
        false,
        'The building went dark. Something was already in the room.'
      );
    }

    if (elapsed >= gameDuration && !ended) {
      endGame(
        true,
        'The shutters rise. The mall is quiet again — for now.'
      );
    }

    updateUI();
  }

  if (tabletOpen) updateFeed(dt);
  renderer.render(scene, camera);
}

loop();

// Управление мышью
canvas.addEventListener('mousemove', e => {
  if (!started || ended || tabletOpen) return;

  const x = (e.clientX / innerWidth - 0.5) * 2;
  lookTarget = Math.max(-0.78, Math.min(0.78, x * 0.82));
});

// Управление сенсорным экраном
let touchX = null;

canvas.addEventListener('touchstart', e => {
  touchX = e.touches[0].clientX;
}, { passive: true });

canvas.addEventListener('touchmove', e => {
  if (!started || ended || touchX === null || tabletOpen) return;

  lookTarget = Math.max(
    -0.78,
    Math.min(
      0.78,
      lookTarget + (e.touches[0].clientX - touchX) * 0.004
    )
  );

  touchX = e.touches[0].clientX;
}, { passive: true });

canvas.addEventListener('touchend', () => { touchX = null; });

// Клавиатура
document.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    toggleTablet();
  }

  if (e.code === 'Escape') toggleTablet(false);
  if (!started || ended || tabletOpen) return;
  if (e.code === 'ArrowLeft') lookTarget = -0.7;
  if (e.code === 'ArrowRight') lookTarget = 0.7;
});

// Изменение размеров окна
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

}

// Code Panel supplies the local Three.js import map.
(async function loadThreeJS() {
  const start = document.getElementById('start');
  try {
    const THREE = await import('three');
    bootNightfall(THREE);
    start.disabled = false;
    start.textContent = 'BEGIN NIGHT SHIFT';
  } catch (error) {
    console.error('Не удалось запустить игру:', error);
    start.textContent = 'ИГРА НЕДОСТУПНА';
    document.querySelector('.instructions').textContent =
      'Не удалось запустить 3D-графику. Откройте проект в Code Panel в браузере с поддержкой WebGL2.';
  }
})();
