import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Scene Setup ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x081018);
scene.fog = new THREE.FogExp2(0x081018, 0.018);

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);
camera.position.set(16, 12, 19);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 3.2, 0);
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 6;
controls.maxDistance = 42;

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0x4a6b82, 0.9);
scene.add(ambientLight);

const overheadLight = new THREE.DirectionalLight(0xdbeeff, 1.5);
overheadLight.position.set(10, 24, 12);
overheadLight.castShadow = true;
overheadLight.shadow.mapSize.set(2048, 2048);
overheadLight.shadow.camera.near = 2;
overheadLight.shadow.camera.far = 60;
const d = 20;
overheadLight.shadow.camera.left = -d;
overheadLight.shadow.camera.right = d;
overheadLight.shadow.camera.top = d;
overheadLight.shadow.camera.bottom = -d;
scene.add(overheadLight);

// Warm industrial work lights over the monochord deck
const warmLight1 = new THREE.PointLight(0xffaa44, 18, 22);
warmLight1.position.set(-6, 8.5, 4);
scene.add(warmLight1);

const warmLight2 = new THREE.PointLight(0xffaa44, 18, 22);
warmLight2.position.set(6, 8.5, 4);
scene.add(warmLight2);

// Cool cyan water bounce light from the turbine pit
const waterBounce = new THREE.PointLight(0x38d6f5, 16, 26);
waterBounce.position.set(0, 1.5, -2);
scene.add(waterBounce);

// --- Materials ---
const concreteMat = new THREE.MeshStandardMaterial({
  color: 0x2a333d,
  roughness: 0.88,
  metalness: 0.1,
});
const darkSteelMat = new THREE.MeshStandardMaterial({
  color: 0x1e2832,
  roughness: 0.45,
  metalness: 0.78,
});
const brushedSteelMat = new THREE.MeshStandardMaterial({
  color: 0x8ea2b5,
  roughness: 0.28,
  metalness: 0.88,
});
const brassMat = new THREE.MeshStandardMaterial({
  color: 0xd4a243,
  roughness: 0.25,
  metalness: 0.85,
});
const copperMat = new THREE.MeshStandardMaterial({
  color: 0xc96b3b,
  roughness: 0.3,
  metalness: 0.82,
});
const safetyYellowMat = new THREE.MeshStandardMaterial({
  color: 0xe6a119,
  roughness: 0.5,
  metalness: 0.3,
});

// --- Hydroelectric Turbine Pit Structure ---
const pitGroup = new THREE.Group();
scene.add(pitGroup);

// Pit floor
const pitFloor = new THREE.Mesh(new THREE.BoxGeometry(32, 1, 24), concreteMat);
pitFloor.position.set(0, -2.5, 0);
pitFloor.receiveShadow = true;
pitGroup.add(pitFloor);

// Pit walls (back, left, right)
const backWall = new THREE.Mesh(new THREE.BoxGeometry(32, 14, 1.5), concreteMat);
backWall.position.set(0, 4, -11.5);
backWall.receiveShadow = true;
pitGroup.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 14, 24), concreteMat);
leftWall.position.set(-15.5, 4, 0);
leftWall.receiveShadow = true;
pitGroup.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 14, 24), concreteMat);
rightWall.position.set(15.5, 4, 0);
rightWall.receiveShadow = true;
pitGroup.add(rightWall);

// Penstock intake tunnels in back wall
[-5.5, 5.5].forEach((xPos) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.35, 12, 32),
    darkSteelMat
  );
  ring.position.set(xPos, 1.2, -10.6);
  pitGroup.add(ring);
});

// --- Flowing Water Surface ---
const waterGeo = new THREE.PlaneGeometry(30, 22, 64, 48);
waterGeo.rotateX(-Math.PI / 2);
const waterMat = new THREE.MeshStandardMaterial({
  color: 0x0f5e78,
  emissive: 0x072936,
  roughness: 0.15,
  metalness: 0.65,
  transparent: true,
  opacity: 0.86,
});
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.position.set(0, 0, 0);
waterMesh.receiveShadow = true;
scene.add(waterMesh);

const waterBasePos = waterGeo.attributes.position.array.slice();

// Flowing water particles (streamlines & spray)
const particleCount = 700;
const particleGeo = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
const particleSpeeds = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 26;
  particlePositions[i * 3 + 1] = 0.05 + Math.random() * 0.45;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  particleSpeeds[i] = 3.5 + Math.random() * 4.5;
}
particleGeo.setAttribute(
  'position',
  new THREE.BufferAttribute(particlePositions, 3)
);
const particleMat = new THREE.PointsMaterial({
  color: 0x9be8ff,
  size: 0.14,
  transparent: true,
  opacity: 0.72,
});
const waterParticles = new THREE.Points(particleGeo, particleMat);
scene.add(waterParticles);

// --- Large Rotating Hydroelectric Turbines ---
const turbines = [];
function createTurbine(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Runner hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 0.8, 2.2, 24),
    brushedSteelMat
  );
  hub.position.y = 0.4;
  hub.castShadow = true;
  group.add(hub);

  // Curved turbine blades (10 blades)
  const bladeCount = 10;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.3, 0.14),
      brushedSteelMat
    );
    blade.position.set(Math.cos(angle) * 1.9, 0.3, Math.sin(angle) * 1.9);
    blade.rotation.y = -angle + 0.45;
    blade.rotation.x = 0.35;
    blade.castShadow = true;
    group.add(blade);
  }

  // Outer shroud ring
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(3.15, 0.18, 12, 36),
    darkSteelMat
  );
  shroud.rotation.x = Math.PI / 2;
  shroud.position.y = 0.3;
  group.add(shroud);

  // Vertical drive shaft
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 6.2, 16),
    brushedSteelMat
  );
  shaft.position.y = 3.5;
  shaft.castShadow = true;
  group.add(shaft);

  // Upper generator housing
  const genHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.7, 1.4, 24),
    darkSteelMat
  );
  genHousing.position.y = 6.2;
  genHousing.castShadow = true;
  group.add(genHousing);

  const genCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.6, 0.4, 24),
    brassMat
  );
  genCap.position.y = 7.1;
  group.add(genCap);

  scene.add(group);
  turbines.push(group);
}

createTurbine(-5.5, -3.5);
createTurbine(5.5, -3.5);

// --- Mechanical Platforms & Catwalks ---
const platformGroup = new THREE.Group();
scene.add(platformGroup);

// Main monochord deck across the front of the pit
const mainDeck = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.45, 7.5),
  darkSteelMat
);
mainDeck.position.set(0, 3.2, 5.2);
mainDeck.receiveShadow = true;
mainDeck.castShadow = true;
platformGroup.add(mainDeck);

// Support pillars under the deck
[-10, -3.5, 3.5, 10].forEach((x) => {
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.3, 6.0, 12),
    darkSteelMat
  );
  pillar.position.set(x, 0.2, 5.2);
  platformGroup.add(pillar);
});

// Mid-pit mechanical platform for Assembly II
const midPlatform = new THREE.Mesh(
  new THREE.BoxGeometry(19, 0.35, 2.2),
  darkSteelMat
);
midPlatform.position.set(0, 4.25, 0.5);
midPlatform.castShadow = true;
midPlatform.receiveShadow = true;
platformGroup.add(midPlatform);

// Rear catwalk connecting the two turbine generator housings
const rearCatwalk = new THREE.Mesh(
  new THREE.BoxGeometry(19, 0.3, 2.4),
  darkSteelMat
);
rearCatwalk.position.set(0, 5.4, -3.5);
rearCatwalk.castShadow = true;
platformGroup.add(rearCatwalk);

// Safety railings on main deck
function addRailing(x1, z1, x2, z2, y) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, len, 8),
    safetyYellowMat
  );
  rail.position.set((x1 + x2) / 2, y + 0.9, (z1 + z2) / 2);
  rail.rotation.z = Math.PI / 2;
  rail.rotation.y = -Math.atan2(dz, dx);
  platformGroup.add(rail);
}
addRailing(-11.8, 1.6, 11.8, 1.6, 3.4);
addRailing(-11.8, 8.8, 11.8, 8.8, 3.4);

// --- Flywheel-Coil Monochord Assemblies & Vibrating Strings ---
const stringConfigs = [
  { name: 'Assembly I (Deck)', baseFreq: 110.0, z: 6.2, yBase: 3.55, ratio: 0.32 },
  { name: 'Assembly II (Front)', baseFreq: 130.81, z: 3.6, yBase: 3.55, ratio: 0.5 },
  { name: 'Assembly III (Mid)', baseFreq: 146.83, z: 0.5, yBase: 4.55, ratio: 0.6667 },
  { name: 'Assembly IV (Rear)', baseFreq: 196.0, z: -3.5, yBase: 5.65, ratio: 0.75 },
  { name: 'Assembly V (Upper)', baseFreq: 220.0, z: -6.2, yBase: 6.45, ratio: 0.8 },
];

const STRING_LENGTH = 16.0; // from x = -8 to x = +8
const STRING_Y = 4.35;
const SEGMENTS = 64;

const monochords = [];

stringConfigs.forEach((cfg, idx) => {
  const group = new THREE.Group();
  scene.add(group);

  const stringY = cfg.yBase + 0.8;

  // Graduated rail bed
  const railBed = new THREE.Mesh(
    new THREE.BoxGeometry(STRING_LENGTH + 1.2, 0.22, 0.7),
    darkSteelMat
  );
  railBed.position.set(0, cfg.yBase, cfg.z);
  railBed.receiveShadow = true;
  group.add(railBed);

  // Position indicator tick marks along the rail bed
  [0.25, 0.5, 0.6667, 0.75, 0.8].forEach((mark) => {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.04, 0.76),
      mark === 0.5 ? safetyYellowMat : brushedSteelMat
    );
    tick.position.set(-STRING_LENGTH / 2 + mark * STRING_LENGTH, cfg.yBase + 0.13, cfg.z);
    group.add(tick);
  });

  // Left & Right anchor posts
  const anchorMeshes = [];
  [-STRING_LENGTH / 2, STRING_LENGTH / 2].forEach((xEnd) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 1.1, 14),
      brassMat.clone()
    );
    post.position.set(xEnd, cfg.yBase + 0.45, cfg.z);
    post.castShadow = true;
    post.userData = { partType: 'anchor', stringIndex: idx };
    group.add(post);
    anchorMeshes.push(post);
  });

  // Flywheel-Coil Assembly on the left end
  const flywheelGroup = new THREE.Group();
  flywheelGroup.position.set(-STRING_LENGTH / 2 - 0.85, stringY, cfg.z);
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.18, 28),
    brassMat.clone()
  );
  wheel.rotation.x = Math.PI / 2;
  wheel.userData = { partType: 'flywheel', stringIndex: idx };
  flywheelGroup.add(wheel);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.07, 10, 28),
    brushedSteelMat.clone()
  );
  rim.userData = { partType: 'flywheel', stringIndex: idx };
  flywheelGroup.add(rim);
  group.add(flywheelGroup);

  // Electromagnetic pickup coil
  const coil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.55, 18),
    copperMat.clone()
  );
  coil.position.set(-STRING_LENGTH / 2 + 1.1, 3.9, cfg.z);
  coil.userData = { partType: 'coil', stringIndex: idx };
  group.add(coil);

  // Movable Bridge
  const bridgeGroup = new THREE.Group();
  const bridgeBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.9, 0.85),
    brassMat.clone()
  );
  bridgeBlock.position.y = 4.0;
  bridgeBlock.castShadow = true;
  bridgeBlock.userData = { partType: 'bridge', stringIndex: idx };
  bridgeGroup.add(bridgeBlock);

  const bridgeCrest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.88, 10),
    brushedSteelMat.clone()
  );
  bridgeCrest.rotation.x = Math.PI / 2;
  bridgeCrest.position.y = STRING_Y;
  bridgeCrest.userData = { partType: 'bridge', stringIndex: idx };
  bridgeGroup.add(bridgeCrest);

  bridgeGroup.position.z = cfg.z;
  bridgeGroup.position.x = -STRING_LENGTH / 2 + cfg.ratio * STRING_LENGTH;
  group.add(bridgeGroup);

  // Vibrating String Geometry
  const lineGeo = new THREE.BufferGeometry();
  const positions = new Float32Array((SEGMENTS + 1) * 3);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: idx === 0 ? 0x4fd1e8 : 0xdbeeff,
    linewidth: 2,
  });
  const stringLine = new THREE.Line(lineGeo, lineMat);
  stringLine.userData = { partType: 'string', stringIndex: idx };
  group.add(stringLine);

  monochords.push({
    cfg,
    flywheelGroup,
    bridgeGroup,
    stringLine,
    lineGeo,
    amplitude: 0.14,
    parts: {
      flywheel: [wheel, rim],
      coil: [coil],
      bridge: [bridgeBlock, bridgeCrest],
      anchor: anchorMeshes,
      string: [stringLine],
    },
  });
});

// --- Web Audio API Harmonic Synthesizer ---
let audioCtx = null;
let audioEnabled = false;

function playPluck(freqLeft, freqRight) {
  if (!audioEnabled) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [freqLeft, freqRight].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.6);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.65);
  });
}

// --- UI & Interaction State ---
let activeIndex = 0;
const bridgeSlider = document.getElementById('bridge-slider');
const ratioReadout = document.getElementById('ratio-readout');
const freqLeftEl = document.getElementById('freq-left');
const freqRightEl = document.getElementById('freq-right');
const turbineRpmEl = document.getElementById('turbine-rpm');
const coilOutputEl = document.getElementById('coil-output');
const pluckBtn = document.getElementById('pluck-btn');
const audioToggle = document.getElementById('audio-toggle');

function formatRatio(r) {
  const presets = [
    { val: 0.5, label: '1 : 2' },
    { val: 0.6667, label: '2 : 3' },
    { val: 0.75, label: '3 : 4' },
    { val: 0.8, label: '4 : 5' },
  ];
  for (const p of presets) {
    if (Math.abs(r - p.val) < 0.008) {
      return `${p.label} (${r.toFixed(3)})`;
    }
  }
  return `${r.toFixed(3)} : ${(1 - r).toFixed(3)}`;
}

function updateUI() {
  const m = monochords[activeIndex];
  const r = m.cfg.ratio;
  bridgeSlider.value = r;
  ratioReadout.textContent = formatRatio(r);

  const fLeft = m.cfg.baseFreq / r;
  const fRight = m.cfg.baseFreq / (1 - r);
  const leftPct = (r * 100).toFixed(1);
  const rightPct = ((1 - r) * 100).toFixed(1);
  freqLeftEl.textContent = `${leftPct}% • ${fLeft.toFixed(1)} Hz`;
  freqRightEl.textContent = `${rightPct}% • ${fRight.toFixed(1)} Hz`;

  const tutorialNote = document.getElementById('tutorial-note');
  if (tutorialNote) {
    if (Math.abs(r - 0.5) < 0.015) {
      tutorialNote.innerHTML =
        'Both segments are <strong>equal length (50% / 50%)</strong>, so they vibrate at the exact same speed and pitch.';
    } else if (r < 0.5) {
      tutorialNote.innerHTML =
        `The <strong>left segment (${leftPct}%)</strong> is shorter and vibrates <strong>faster</strong> (${fLeft.toFixed(0)} Hz), while the <strong>right segment (${rightPct}%)</strong> is longer and slower (${fRight.toFixed(0)} Hz).`;
    } else {
      tutorialNote.innerHTML =
        `The <strong>right segment (${rightPct}%)</strong> is shorter and vibrates <strong>faster</strong> (${fRight.toFixed(0)} Hz), while the <strong>left segment (${leftPct}%)</strong> is longer and slower (${fLeft.toFixed(0)} Hz).`;
    }
  }

  monochords.forEach((item, idx) => {
    item.stringLine.material.color.setHex(
      idx === activeIndex ? 0x4fd1e8 : 0x9bb3c7
    );
  });
}

document.querySelectorAll('.str-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeIndex = Number(btn.dataset.index);
    updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);

function setBridgeRatio(r) {
  if (spikedAssemblies.has(activeIndex)) {
    challengeStatus.textContent = 'Stabilize this assembly first!';
    return;
  }
  const obsR = (obstacleMesh.position.x + STRING_LENGTH / 2) / STRING_LENGTH;
  if (Math.abs(r - obsR) < 0.035) {
    challengeStatus.textContent = 'Obstacle blocking bridge!';
    return;
  }
  const clamped = Math.min(0.9, Math.max(0.1, r));
  const m = monochords[activeIndex];
  m.cfg.ratio = clamped;
  m.bridgeGroup.position.x = -STRING_LENGTH / 2 + clamped * STRING_LENGTH;
  document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
  updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
}

bridgeSlider.addEventListener('input', (e) => {
  setBridgeRatio(parseFloat(e.target.value));
});

document.getElementById('bridge-left-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio - 0.025);
});

document.getElementById('bridge-right-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio + 0.025);
});

document.getElementById('bridge-center-btn').addEventListener('click', () => {
  setBridgeRatio(0.5);
  monochords[activeIndex].amplitude = 0.24;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const step = e.shiftKey ? 0.005 : 0.02;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    setBridgeRatio(monochords[activeIndex].cfg.ratio + dir * step);
  }
});

// --- Phase 2: Component Raycasting & Inspector ---
const inspectorTitle = document.getElementById('inspector-title');
const inspectorDesc = document.getElementById('inspector-desc');

const partInfo = {
  flywheel: {
    title: 'Turbine-Driven Flywheel',
    desc: 'Stores rotational inertia from the hydroelectric turbines. Its steady angular momentum regulates string tension and drives the electromagnetic excitation cycle that keeps the string in motion.',
  },
  coil: {
    title: 'Electromagnetic Pickup Coil',
    desc: 'Coupled to the flywheel rotation, the copper coil induces an alternating magnetic field beneath the steel string, converting mechanical energy into sustained standing-wave vibration.',
  },
  string: {
    title: 'Vibrating Monochord String',
    desc: 'Tensioned between the anchor posts and driven by the flywheel-coil assembly. Its oscillation splits at the movable bridge into two distinct harmonic frequencies.',
  },
  bridge: {
    title: 'Movable Fret Bridge',
    desc: 'Slides along the graduated rail to divide the string into exact mathematical ratios (e.g., 1:2, 2:3, 3:4), changing the vibrating lengths and pitch of both segments.',
  },
  anchor: {
    title: 'Tensioning Anchor Post',
    desc: 'Locks the string ends at fixed nodes and transfers the flywheel’s mechanical tensioning force into the resonant steel wire.',
  },
};

let selectedPart = null;

function highlightComponent(partType, stringIdx = activeIndex) {
  selectedPart = partType;

  // Reset all emissive highlights
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((meshList) => {
      meshList.forEach((mesh) => {
        if (mesh.material && mesh.material.emissive) {
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
        }
      });
    });
  });

  // Apply highlight to selected part on the target string
  const target = monochords[stringIdx];
  if (target && target.parts[partType]) {
    target.parts[partType].forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0xf5a623);
        mesh.material.emissiveIntensity = 0.75;
      }
    });
  }

  // Update inspector UI
  const info = partInfo[partType];
  if (info) {
    inspectorTitle.textContent = info.title;
    inspectorDesc.textContent = info.desc;
  }

  document.querySelectorAll('.comp-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.part === partType);
  });
}

document.querySelectorAll('.comp-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    highlightComponent(pill.dataset.part, activeIndex);
  });
});

const raycaster = new THREE.Raycaster();
raycaster.params.Line.threshold = 0.25;
const pointer = new THREE.Vector2();

function getInteractiveMeshes() {
  const list = [];
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((arr) => list.push(...arr));
  });
  return list;
}

let isDraggingBridge = false;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -STRING_Y);
const dragIntersect = new THREE.Vector3();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0 && hits[0].object.userData.partType === 'bridge') {
    const { stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    isDraggingBridge = true;
    controls.enabled = false;
    renderer.domElement.style.cursor = 'ew-resize';
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingBridge) {
    isDraggingBridge = false;
    controls.enabled = true;
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (isDraggingBridge) {
    if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
      const r = (dragIntersect.x + STRING_LENGTH / 2) / STRING_LENGTH;
      setBridgeRatio(r);
    }
    return;
  }

  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0) {
    const { partType, stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    if (partType) {
      highlightComponent(partType, activeIndex);
    }
  }
});
  });
});

bridgeSlider.addEventListener('input', (e) => {
  const r = parseFloat(e.target.value);
  const m = monochords[activeIndex];
  m.cfg.ratio = r;
  m.bridgeGroup.position.x = -STRING_LENGTH / 2 + r * STRING_LENGTH;
  document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
  updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);

function setBridgeRatio(r) {
  if (spikedAssemblies.has(activeIndex)) {
    challengeStatus.textContent = 'Stabilize this assembly first!';
    return;
  }
  const obsR = (obstacleMesh.position.x + STRING_LENGTH / 2) / STRING_LENGTH;
  if (Math.abs(r - obsR) < 0.035) {
    challengeStatus.textContent = 'Obstacle blocking bridge!';
    return;
  }
  const clamped = Math.min(0.9, Math.max(0.1, r));
  const m = monochords[activeIndex];
  m.cfg.ratio = clamped;
  m.bridgeGroup.position.x = -STRING_LENGTH / 2 + clamped * STRING_LENGTH;
  document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
  updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
}

bridgeSlider.addEventListener('input', (e) => {
  setBridgeRatio(parseFloat(e.target.value));
});

document.getElementById('bridge-left-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio - 0.025);
});

document.getElementById('bridge-right-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio + 0.025);
});

document.getElementById('bridge-center-btn').addEventListener('click', () => {
  setBridgeRatio(0.5);
  monochords[activeIndex].amplitude = 0.24;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const step = e.shiftKey ? 0.005 : 0.02;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    setBridgeRatio(monochords[activeIndex].cfg.ratio + dir * step);
  }
});

// --- Phase 2: Component Raycasting & Inspector ---
const inspectorTitle = document.getElementById('inspector-title');
const inspectorDesc = document.getElementById('inspector-desc');

const partInfo = {
  flywheel: {
    title: 'Turbine-Driven Flywheel',
    desc: 'Stores rotational inertia from the hydroelectric turbines. Its steady angular momentum regulates string tension and drives the electromagnetic excitation cycle that keeps the string in motion.',
  },
  coil: {
    title: 'Electromagnetic Pickup Coil',
    desc: 'Coupled to the flywheel rotation, the copper coil induces an alternating magnetic field beneath the steel string, converting mechanical energy into sustained standing-wave vibration.',
  },
  string: {
    title: 'Vibrating Monochord String',
    desc: 'Tensioned between the anchor posts and driven by the flywheel-coil assembly. Its oscillation splits at the movable bridge into two distinct harmonic frequencies.',
  },
  bridge: {
    title: 'Movable Fret Bridge',
    desc: 'Slides along the graduated rail to divide the string into exact mathematical ratios (e.g., 1:2, 2:3, 3:4), changing the vibrating lengths and pitch of both segments.',
  },
  anchor: {
    title: 'Tensioning Anchor Post',
    desc: 'Locks the string ends at fixed nodes and transfers the flywheel’s mechanical tensioning force into the resonant steel wire.',
  },
};

let selectedPart = null;

function highlightComponent(partType, stringIdx = activeIndex) {
  selectedPart = partType;

  // Reset all emissive highlights
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((meshList) => {
      meshList.forEach((mesh) => {
        if (mesh.material && mesh.material.emissive) {
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
        }
      });
    });
  });

  // Apply highlight to selected part on the target string
  const target = monochords[stringIdx];
  if (target && target.parts[partType]) {
    target.parts[partType].forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0xf5a623);
        mesh.material.emissiveIntensity = 0.75;
      }
    });
  }

  // Update inspector UI
  const info = partInfo[partType];
  if (info) {
    inspectorTitle.textContent = info.title;
    inspectorDesc.textContent = info.desc;
  }

  document.querySelectorAll('.comp-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.part === partType);
  });
}

document.querySelectorAll('.comp-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    highlightComponent(pill.dataset.part, activeIndex);
  });
});

const raycaster = new THREE.Raycaster();
raycaster.params.Line.threshold = 0.25;
const pointer = new THREE.Vector2();

function getInteractiveMeshes() {
  const list = [];
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((arr) => list.push(...arr));
  });
  return list;
}

let isDraggingBridge = false;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -STRING_Y);
const dragIntersect = new THREE.Vector3();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0 && hits[0].object.userData.partType === 'bridge') {
    const { stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    isDraggingBridge = true;
    controls.enabled = false;
    renderer.domElement.style.cursor = 'ew-resize';
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingBridge) {
    isDraggingBridge = false;
    controls.enabled = true;
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (isDraggingBridge) {
    if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
      const r = (dragIntersect.x + STRING_LENGTH / 2) / STRING_LENGTH;
      setBridgeRatio(r);
    }
    return;
  }

  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0) {
    const { partType, stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    if (partType) {
      highlightComponent(partType, activeIndex);
    }
  }
});
});

document.querySelectorAll('.ratio-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const r = parseFloat(btn.dataset.ratio);
    const m = monochords[activeIndex];
    m.cfg.ratio = r;
    m.bridgeGroup.position.x = -STRING_LENGTH / 2 + r * STRING_LENGTH;
    m.amplitude = 0.28;
    updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);

function setBridgeRatio(r) {
  if (spikedAssemblies.has(activeIndex)) {
    challengeStatus.textContent = 'Stabilize this assembly first!';
    return;
  }
  const obsR = (obstacleMesh.position.x + STRING_LENGTH / 2) / STRING_LENGTH;
  if (Math.abs(r - obsR) < 0.035) {
    challengeStatus.textContent = 'Obstacle blocking bridge!';
    return;
  }
  const clamped = Math.min(0.9, Math.max(0.1, r));
  const m = monochords[activeIndex];
  m.cfg.ratio = clamped;
  m.bridgeGroup.position.x = -STRING_LENGTH / 2 + clamped * STRING_LENGTH;
  document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
  updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
}

bridgeSlider.addEventListener('input', (e) => {
  setBridgeRatio(parseFloat(e.target.value));
});

document.getElementById('bridge-left-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio - 0.025);
});

document.getElementById('bridge-right-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio + 0.025);
});

document.getElementById('bridge-center-btn').addEventListener('click', () => {
  setBridgeRatio(0.5);
  monochords[activeIndex].amplitude = 0.24;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const step = e.shiftKey ? 0.005 : 0.02;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    setBridgeRatio(monochords[activeIndex].cfg.ratio + dir * step);
  }
});

// --- Phase 2: Component Raycasting & Inspector ---
const inspectorTitle = document.getElementById('inspector-title');
const inspectorDesc = document.getElementById('inspector-desc');

const partInfo = {
  flywheel: {
    title: 'Turbine-Driven Flywheel',
    desc: 'Stores rotational inertia from the hydroelectric turbines. Its steady angular momentum regulates string tension and drives the electromagnetic excitation cycle that keeps the string in motion.',
  },
  coil: {
    title: 'Electromagnetic Pickup Coil',
    desc: 'Coupled to the flywheel rotation, the copper coil induces an alternating magnetic field beneath the steel string, converting mechanical energy into sustained standing-wave vibration.',
  },
  string: {
    title: 'Vibrating Monochord String',
    desc: 'Tensioned between the anchor posts and driven by the flywheel-coil assembly. Its oscillation splits at the movable bridge into two distinct harmonic frequencies.',
  },
  bridge: {
    title: 'Movable Fret Bridge',
    desc: 'Slides along the graduated rail to divide the string into exact mathematical ratios (e.g., 1:2, 2:3, 3:4), changing the vibrating lengths and pitch of both segments.',
  },
  anchor: {
    title: 'Tensioning Anchor Post',
    desc: 'Locks the string ends at fixed nodes and transfers the flywheel’s mechanical tensioning force into the resonant steel wire.',
  },
};

let selectedPart = null;

function highlightComponent(partType, stringIdx = activeIndex) {
  selectedPart = partType;

  // Reset all emissive highlights
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((meshList) => {
      meshList.forEach((mesh) => {
        if (mesh.material && mesh.material.emissive) {
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
        }
      });
    });
  });

  // Apply highlight to selected part on the target string
  const target = monochords[stringIdx];
  if (target && target.parts[partType]) {
    target.parts[partType].forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0xf5a623);
        mesh.material.emissiveIntensity = 0.75;
      }
    });
  }

  // Update inspector UI
  const info = partInfo[partType];
  if (info) {
    inspectorTitle.textContent = info.title;
    inspectorDesc.textContent = info.desc;
  }

  document.querySelectorAll('.comp-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.part === partType);
  });
}

document.querySelectorAll('.comp-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    highlightComponent(pill.dataset.part, activeIndex);
  });
});

const raycaster = new THREE.Raycaster();
raycaster.params.Line.threshold = 0.25;
const pointer = new THREE.Vector2();

function getInteractiveMeshes() {
  const list = [];
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((arr) => list.push(...arr));
  });
  return list;
}

let isDraggingBridge = false;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -STRING_Y);
const dragIntersect = new THREE.Vector3();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0 && hits[0].object.userData.partType === 'bridge') {
    const { stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    isDraggingBridge = true;
    controls.enabled = false;
    renderer.domElement.style.cursor = 'ew-resize';
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingBridge) {
    isDraggingBridge = false;
    controls.enabled = true;
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (isDraggingBridge) {
    if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
      const r = (dragIntersect.x + STRING_LENGTH / 2) / STRING_LENGTH;
      setBridgeRatio(r);
    }
    return;
  }

  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0) {
    const { partType, stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    if (partType) {
      highlightComponent(partType, activeIndex);
    }
  }
});
    playPluck(m.cfg.baseFreq / r, m.cfg.baseFreq / (1 - r));
  });
});

pluckBtn.addEventListener('click', () => {
  const m = monochords[activeIndex];
  m.amplitude = 0.32;
  playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
});

audioToggle.addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  audioToggle.textContent = audioEnabled ? 'Audio: On' : 'Audio: Off';
  audioToggle.classList.toggle('on', audioEnabled);
  if (audioEnabled) {
    const m = monochords[activeIndex];
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
  }
});

// Camera presets
const camPresets = {
  overview: { pos: [16, 12, 19], target: [0, 3.2, 0] },
  monochord: { pos: [0, 7.5, 13.5], target: [0, 4.1, 5.2] },
  turbine: { pos: [0, 8.5, 5.5], target: [0, 1.5, -3.5] },
};

document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = camPresets[btn.dataset.cam];
    camera.position.set(...p.pos);
    controls.target.set(...p.target);
  });
});

updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);

function setBridgeRatio(r) {
  if (spikedAssemblies.has(activeIndex)) {
    challengeStatus.textContent = 'Stabilize this assembly first!';
    return;
  }
  const obsR = (obstacleMesh.position.x + STRING_LENGTH / 2) / STRING_LENGTH;
  if (Math.abs(r - obsR) < 0.035) {
    challengeStatus.textContent = 'Obstacle blocking bridge!';
    return;
  }
  const clamped = Math.min(0.9, Math.max(0.1, r));
  const m = monochords[activeIndex];
  m.cfg.ratio = clamped;
  m.bridgeGroup.position.x = -STRING_LENGTH / 2 + clamped * STRING_LENGTH;
  document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('active'));
  updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
}

bridgeSlider.addEventListener('input', (e) => {
  setBridgeRatio(parseFloat(e.target.value));
});

document.getElementById('bridge-left-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio - 0.025);
});

document.getElementById('bridge-right-btn').addEventListener('click', () => {
  setBridgeRatio(monochords[activeIndex].cfg.ratio + 0.025);
});

document.getElementById('bridge-center-btn').addEventListener('click', () => {
  setBridgeRatio(0.5);
  monochords[activeIndex].amplitude = 0.24;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const step = e.shiftKey ? 0.005 : 0.02;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    setBridgeRatio(monochords[activeIndex].cfg.ratio + dir * step);
  }
});

// --- Phase 2: Component Raycasting & Inspector ---
const inspectorTitle = document.getElementById('inspector-title');
const inspectorDesc = document.getElementById('inspector-desc');

const partInfo = {
  flywheel: {
    title: 'Turbine-Driven Flywheel',
    desc: 'Stores rotational inertia from the hydroelectric turbines. Its steady angular momentum regulates string tension and drives the electromagnetic excitation cycle that keeps the string in motion.',
  },
  coil: {
    title: 'Electromagnetic Pickup Coil',
    desc: 'Coupled to the flywheel rotation, the copper coil induces an alternating magnetic field beneath the steel string, converting mechanical energy into sustained standing-wave vibration.',
  },
  string: {
    title: 'Vibrating Monochord String',
    desc: 'Tensioned between the anchor posts and driven by the flywheel-coil assembly. Its oscillation splits at the movable bridge into two distinct harmonic frequencies.',
  },
  bridge: {
    title: 'Movable Fret Bridge',
    desc: 'Slides along the graduated rail to divide the string into exact mathematical ratios (e.g., 1:2, 2:3, 3:4), changing the vibrating lengths and pitch of both segments.',
  },
  anchor: {
    title: 'Tensioning Anchor Post',
    desc: 'Locks the string ends at fixed nodes and transfers the flywheel’s mechanical tensioning force into the resonant steel wire.',
  },
};

let selectedPart = null;

function highlightComponent(partType, stringIdx = activeIndex) {
  selectedPart = partType;

  // Reset all emissive highlights
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((meshList) => {
      meshList.forEach((mesh) => {
        if (mesh.material && mesh.material.emissive) {
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
        }
      });
    });
  });

  // Apply highlight to selected part on the target string
  const target = monochords[stringIdx];
  if (target && target.parts[partType]) {
    target.parts[partType].forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0xf5a623);
        mesh.material.emissiveIntensity = 0.75;
      }
    });
  }

  // Update inspector UI
  const info = partInfo[partType];
  if (info) {
    inspectorTitle.textContent = info.title;
    inspectorDesc.textContent = info.desc;
  }

  document.querySelectorAll('.comp-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.part === partType);
  });
}

document.querySelectorAll('.comp-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    highlightComponent(pill.dataset.part, activeIndex);
  });
});

const raycaster = new THREE.Raycaster();
raycaster.params.Line.threshold = 0.25;
const pointer = new THREE.Vector2();

function getInteractiveMeshes() {
  const list = [];
  monochords.forEach((m) => {
    Object.values(m.parts).forEach((arr) => list.push(...arr));
  });
  return list;
}

let isDraggingBridge = false;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -STRING_Y);
const dragIntersect = new THREE.Vector3();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0 && hits[0].object.userData.partType === 'bridge') {
    const { stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    isDraggingBridge = true;
    controls.enabled = false;
    renderer.domElement.style.cursor = 'ew-resize';
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingBridge) {
    isDraggingBridge = false;
    controls.enabled = true;
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (isDraggingBridge) {
    if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
      const r = (dragIntersect.x + STRING_LENGTH / 2) / STRING_LENGTH;
      setBridgeRatio(r);
    }
    return;
  }

  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveMeshes(), false);
  if (hits.length > 0) {
    const { partType, stringIndex } = hits[0].object.userData;
    if (typeof stringIndex === 'number' && stringIndex !== activeIndex) {
      activeIndex = stringIndex;
      document.querySelectorAll('.str-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
      });
      updateUI();

// --- Phase 6: Level 1 Final Test & Accuracy Scoring ---
const challenges = [
  {
    label: 'PUZZLE 1 / 4',
    target: 0.5,
    title: 'Target: 1 : 2 (Octave)',
    desc: 'Position the movable bridge at 0.500 (50.0%) to divide the string into two equal halves.',
  },
  {
    label: 'PUZZLE 2 / 4',
    target: 0.6667,
    title: 'Target: 2 : 3 (Perfect Fifth)',
    desc: 'Position the movable bridge at 0.667 (66.7%) to create a 2:3 harmonic fifth.',
  },
  {
    label: 'PUZZLE 3 / 4',
    target: 0.75,
    title: 'Target: 3 : 4 (Perfect Fourth)',
    desc: 'Position the movable bridge at 0.750 (75.0%) to divide the string into a 3:4 fourth.',
  },
  {
    label: 'PUZZLE 4 / 5',
    target: 0.625,
    title: 'Target: 5 : 8 (Minor Sixth)',
    desc: 'Use Shift + Arrow Keys or fine slider control to hit 0.625 (62.5%).',
  },
  {
    label: 'PUZZLE 5 / 5',
    target: 0.8333,
    title: 'Target: 5 : 6 (Minor Third)',
    desc: 'Align the bridge to 0.833 (83.3%) within ±0.8% tolerance.',
  },
];

let challengeIdx = 0;
let totalScore = 0;
let puzzleSolved = false;
const challengeBox = document.getElementById('challenge-box');
const challengeLabelEl = document.getElementById('challenge-label');
const challengeScoreEl = document.getElementById('challenge-score');
const challengeStatus = document.getElementById('challenge-status');
const challengeTargetEl = document.getElementById('challenge-target');
const challengeDescEl = document.getElementById('challenge-desc');
const checkRatioBtn = document.getElementById('check-ratio-btn');
const nextChallengeBtn = document.getElementById('next-challenge-btn');

function loadChallenge(idx) {
  const c = challenges[idx];
  puzzleSolved = false;
  challengeBox.classList.remove('solved');
  challengeStatus.textContent = 'Aligning...';
  challengeLabelEl.textContent = c.label;
  challengeScoreEl.textContent = `Score: ${totalScore}`;
  challengeTargetEl.textContent = c.title;
  challengeDescEl.textContent = c.desc;
  checkRatioBtn.disabled = false;
  nextChallengeBtn.textContent =
    idx === challenges.length - 1 ? 'Finish Level 1' : 'Next Puzzle';
  nextChallengeBtn.disabled = true;
}

checkRatioBtn.addEventListener('click', () => {
  if (puzzleSolved) return;
  if (activeIndex !== challengeIdx) {
    challengeStatus.textContent = `Select Assembly ${challengeIdx + 1} first!`;
    return;
  }
  const c = challenges[challengeIdx];
  const m = monochords[activeIndex];
  const diff = Math.abs(m.cfg.ratio - c.target);

  if (diff <= 0.008) {
    puzzleSolved = true;
    const accuracyPts = Math.max(50, Math.min(100, Math.round(100 - diff * 2500)));
    const fogNow = (Math.sin(clock.getElapsedTime() * 0.25 - Math.PI / 2) + 1) * 0.5;
    const visibilityBonus = fogNow < 0.5 ? 50 : 0;
    const earned = accuracyPts + visibilityBonus;
    totalScore += earned;
    challengeBox.classList.add('solved');
    challengeStatus.textContent =
      visibilityBonus > 0 ? `+${earned} pts (Fog Bonus!)` : `+${earned} pts`;
    challengeScoreEl.textContent = `Score: ${totalScore}`;
    m.amplitude = 0.34;
    playPluck(m.cfg.baseFreq / m.cfg.ratio, m.cfg.baseFreq / (1 - m.cfg.ratio));
    checkRatioBtn.disabled = true;
    nextChallengeBtn.disabled = false;

    // Highlight completed assembly in HUD and 3D
    const activeBtn = document.querySelector(`.str-btn[data-index="${activeIndex}"]`);
    if (activeBtn) activeBtn.classList.add('completed');
    if (targetIndicators[activeIndex]) {
      targetIndicators[activeIndex].material.color.setHex(0x2ecc71);
      targetIndicators[activeIndex].material.emissive.setHex(0x2ecc71);
    }
  } else {
    challengeStatus.textContent = `Off by ${(diff * 100).toFixed(1)}%`;
  }
});

let victoryActive = false;
const victoryOverlay = document.getElementById('victory-overlay');
const victoryScoreEl = document.getElementById('victory-score');
const victoryReplayBtn = document.getElementById('victory-replay-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

function playVictoryFanfare() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  [220, 277.18, 329.63, 440].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.85);
  });
}

function triggerVictorySequence() {
  victoryActive = true;
  spikedAssemblies.clear();
  if (stabilizeBtn) {
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'System Resonating';
  }
  targetIndicators.forEach((ind) => {
    ind.material.color.setHex(0xf5a623);
    ind.material.emissive.setHex(0xf5a623);
    ind.material.opacity = 1.0;
    ind.material.emissiveIntensity = 1.2;
  });
  monochords.forEach((m) => {
    m.amplitude = 0.24;
  });
  playVictoryFanfare();
  if (victoryScoreEl) {
    victoryScoreEl.textContent = `Final Score: ${totalScore}`;
  }
  if (victoryOverlay) {
    victoryOverlay.classList.remove('hidden');
  }
}

if (victoryReplayBtn) {
  victoryReplayBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    challengeIdx = 0;
    totalScore = 0;
    document.querySelectorAll('.str-btn').forEach((b) => b.classList.remove('completed'));
    loadChallenge(0);
  });
}

if (victoryMenuBtn) {
  victoryMenuBtn.addEventListener('click', () => {
    victoryActive = false;
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    camera.position.set(16, 12, 19);
    controls.target.set(0, 3.2, 0);
  });
}

nextChallengeBtn.addEventListener('click', () => {
  if (challengeIdx < challenges.length - 1) {
    challengeIdx += 1;
    loadChallenge(challengeIdx);
  } else {
    triggerVictorySequence();
  }
});

loadChallenge(0);
    }
    if (partType) {
      highlightComponent(partType, activeIndex);
    }
  }
});

// --- Phase 27: Simultaneous Multi-Assembly Backspin Spikes ---
let spikedAssemblies = new Set();
let nextSpikeTime = 5.0;
const stabilizeBtn = document.getElementById('stabilize-btn');

function triggerStabilize() {
  if (spikedAssemblies.size === 0) return;
  if (!spikedAssemblies.has(activeIndex)) {
    const first = [...spikedAssemblies][0] + 1;
    challengeStatus.textContent = `Select Assembly ${first} to stabilize!`;
    return;
  }
  spikedAssemblies.delete(activeIndex);
  if (spikedAssemblies.size === 0) {
    nextSpikeTime = clock.getElapsedTime() + 9 + Math.random() * 5;
    stabilizeBtn.disabled = true;
    stabilizeBtn.textContent = 'All Assemblies Stable';
  } else {
    const list = [...spikedAssemblies].map((i) => i + 1).join(', ');
    stabilizeBtn.textContent = `Stabilize Assembly ${list} (Space)`;
  }
}

if (stabilizeBtn) {
  stabilizeBtn.addEventListener('click', triggerStabilize);
}

window.addEventListener('keydown', (e) => {
  if (['1', '2', '3', '4', '5'].includes(e.key)) {
    activeIndex = Number(e.key) - 1;
    document.querySelectorAll('.str-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.index) === activeIndex);
    });
    updateUI();
  }
  if (e.code === 'Space' && spikedAssemblies.size > 0) {
    e.preventDefault();
    triggerStabilize();
  }
});

// --- Phase 10: Drifting Fog & Fading Target Indicators ---
const targetTargets = [0.5, 0.6667, 0.75, 0.625, 0.8];
const targetIndicators = [];

monochords.forEach((m, idx) => {
  const targetRatio = targetTargets[idx];
  const indMat = new THREE.MeshStandardMaterial({
    color: 0x4fd1e8,
    emissive: 0x4fd1e8,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.9,
  });
  const indicator = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.45, 12),
    indMat
  );
  indicator.rotation.x = Math.PI;
  indicator.position.set(
    -STRING_LENGTH / 2 + targetRatio * STRING_LENGTH,
    STRING_Y + 0.55,
    m.cfg.z
  );
  scene.add(indicator);
  targetIndicators.push(indicator);
});

// --- Phase 21: Moving Bridge Obstacle ---
const obstacleMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.45, 0.55, 0.95),
  safetyYellowMat
);
obstacleMesh.position.set(0, stringConfigs[0].yBase + 0.35, stringConfigs[0].z);
scene.add(obstacleMesh);

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  // Rotate hydroelectric turbines
  turbines.forEach((turb, idx) => {
    turb.rotation.y += dt * (idx === 0 ? 1.85 : -1.85);
  });

  // Animate flowing water surface
  const posAttr = waterGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const bx = waterBasePos[i * 3];
    const bz = waterBasePos[i * 3 + 2];
    const wave =
      Math.sin(bx * 0.45 + t * 2.4) * 0.14 +
      Math.cos(bz * 0.55 - t * 3.1) * 0.12;
    posAttr.array[i * 3 + 1] = wave;
  }
  posAttr.needsUpdate = true;

  // Animate flowing water particles
  const pArr = particleGeo.attributes.position.array;
  for (let i = 0; i < particleCount; i++) {
    pArr[i * 3 + 2] += particleSpeeds[i] * dt;
    if (pArr[i * 3 + 2] > 10) {
      pArr[i * 3 + 2] = -10;
      pArr[i * 3] = (Math.random() - 0.5) * 26;
    }
  }
  particleGeo.attributes.position.needsUpdate = true;

  // Animate flywheels & vibrating strings (Phase 19: faster rotation)
  const brakeFactor = spikeActive ? 1.35 : 1.0;
  monochords.forEach((m, idx) => {
    m.flywheelGroup.rotation.z -= dt * (6.5 + idx * 1.4) * brakeFactor;
    m.amplitude = THREE.MathUtils.lerp(m.amplitude, 0.11, dt * 1.8);

    const arr = m.lineGeo.attributes.position.array;
    const bridgeX = -STRING_LENGTH / 2 + m.cfg.ratio * STRING_LENGTH;

    for (let i = 0; i <= SEGMENTS; i++) {
      const u = i / SEGMENTS;
      const x = -STRING_LENGTH / 2 + u * STRING_LENGTH;
      let yOffset = 0;

      const leftSpeed = 14 / Math.max(m.cfg.ratio, 0.15);
      const rightSpeed = 14 / Math.max(1 - m.cfg.ratio, 0.15);

      if (x <= bridgeX) {
        const segU = (x + STRING_LENGTH / 2) / (bridgeX + STRING_LENGTH / 2);
        yOffset =
          Math.sin(segU * Math.PI) *
          Math.sin(t * leftSpeed) *
          m.amplitude;
      } else {
        const segU = (x - bridgeX) / (STRING_LENGTH / 2 - bridgeX);
        yOffset =
          Math.sin(segU * Math.PI) *
          Math.sin(t * rightSpeed) *
          m.amplitude *
          0.9;
      }

      arr[i * 3] = x;
      arr[i * 3 + 1] = m.cfg.yBase + 0.8 + yOffset;
      arr[i * 3 + 2] = m.cfg.z;
    }
    m.lineGeo.attributes.position.needsUpdate = true;
  });

  // Phase 27: Trigger simultaneous backspin torque spikes on 2 assemblies
  if (spikedAssemblies.size === 0 && t >= nextSpikeTime) {
    const a = Math.floor(Math.random() * monochords.length);
    const b = (a + 1 + Math.floor(Math.random() * (monochords.length - 1))) % monochords.length;
    spikedAssemblies.add(a);
    spikedAssemblies.add(b);
    if (stabilizeBtn) {
      stabilizeBtn.disabled = false;
      stabilizeBtn.textContent = `Stabilize Assemblies ${a + 1}, ${b + 1} (Space)`;
    }
  }

  // Subtle live telemetry jitter & Phase 7/8/27 backspin torque meter
  const spikeActive = spikedAssemblies.size > 0;
  const torqueBox = document.getElementById('torque-box');
  const torqueValEl = document.getElementById('torque-val');
  const torqueBarFill = document.getElementById('torque-bar-fill');
  const torquePct = spikeActive
    ? Math.round(90 + Math.sin(t * 14) * 7)
    : Math.round(45 + Math.sin(t * 0.9) * 20);

  if (torqueBarFill && torqueValEl && torqueBox) {
    torqueBarFill.style.width = `${torquePct}%`;
    const isHigh = torquePct > 75;
    torqueBox.classList.toggle('high-torque', isHigh);
    torqueValEl.textContent = spikeActive
      ? `${torquePct}% (SPIKE: #${[...spikedAssemblies].map((i) => i + 1).join(', #')})`
      : `${torquePct}% (Nominal)`;

    monochords.forEach((m, idx) => {
      if (spikedAssemblies.has(idx)) {
        m.flywheelGroup.position.y = m.cfg.yBase + 0.8 + Math.sin(t * 40) * 0.06;
        m.amplitude = 0.28;
      } else {
        m.flywheelGroup.position.y = m.cfg.yBase + 0.8;
      }
    });
  }

  if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
    const rpm = 141 + Math.sin(t * 0.8) * 2.4;
    turbineRpmEl.textContent = `${rpm.toFixed(0)} RPM`;
    const mv = 96 + Math.cos(t * 1.3) * 3.5;
    coilOutputEl.textContent = `${mv.toFixed(1)} mV`;
  }

  // Phase 28 / 30: Ultimate dense drifting fog (clears during Victory)
  const fogCycle = victoryActive ? 0 : (Math.sin(t * 0.45 - Math.PI / 2) + 1) * 0.5;
  scene.fog.density = victoryActive ? 0.008 : 0.02 + fogCycle * 0.062;
  const indicatorVis = Math.max(0.0, 1.0 - fogCycle * 1.15);
  targetIndicators.forEach((ind, idx) => {
    ind.material.opacity = indicatorVis;
    ind.material.emissiveIntensity = indicatorVis * 0.9;
    ind.position.y = STRING_Y + 0.55 + Math.sin(t * 2.5 + idx) * 0.05;
  });

  // Phase 21: Move mechanical rail obstacle on active assembly
  const obsRatio = 0.5 + Math.sin(t * 0.85) * 0.32;
  obstacleMesh.position.set(
    -STRING_LENGTH / 2 + obsRatio * STRING_LENGTH,
    monochords[activeIndex].cfg.yBase + 0.35,
    monochords[activeIndex].cfg.z
  );

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
