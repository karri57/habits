import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "./vendor/three/CSS3DRenderer.js";
import { RoundedBoxGeometry } from "./vendor/three/RoundedBoxGeometry.js";

/* =========================================================================
   LAPTOP_CONFIG — every laptop dimension lives here. Both the WebGL bezel
   geometry and the CSS3D screen placement are derived from these same
   numbers, so they can never drift out of sync with each other.
   ========================================================================= */

const LAPTOP_CONFIG = {
  baseW: 0.3,
  baseD: 0.21,
  baseH: 0.014,
  lidW: 0.3,
  lidH: 0.21,
  lidT: 0.012,
  bezelSide: 0.018,
  bezelTop: 0.018,
  bezelBottom: 0.027,
  hingeOpenDeg: 106,
  screenPxW: 1280,
  screenPxH: 800,
};

// Inner screen-opening size, derived — this is intentionally a clean 16:10
// so it matches the #desktop div's 1280x800 virtual resolution exactly.
LAPTOP_CONFIG.screenW = LAPTOP_CONFIG.lidW - LAPTOP_CONFIG.bezelSide * 2;
LAPTOP_CONFIG.screenH = LAPTOP_CONFIG.lidH - LAPTOP_CONFIG.bezelTop - LAPTOP_CONFIG.bezelBottom;

/* =========================================================================
   RENDERER / SCENE / CAMERA SETUP
   ========================================================================= */

const sceneWrap = document.getElementById("sceneWrap");
const canvas = document.getElementById("webglCanvas");
const css3dContainer = document.getElementById("css3dContainer");
const desktopEl = document.getElementById("desktop");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(37, 1, 0.05, 20);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

const cssRenderer = new CSS3DRenderer({ element: css3dContainer });

// Reassigned once the laptop/screen geometry exists (see bottom of file) —
// on a narrow/portrait viewport, vertical FOV staying fixed means the
// *horizontal* FOV shrinks a lot, so the fixed desktop-framing camera
// position would clip the laptop; this pulls the camera back to compensate.
let applyCameraFraming = () => {};

function resize() {
  const w = sceneWrap.clientWidth;
  const h = sceneWrap.clientHeight;
  camera.aspect = w / h;
  applyCameraFraming();
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  cssRenderer.setSize(w, h);
}
new ResizeObserver(resize).observe(sceneWrap);
resize();

/* =========================================================================
   ROOM + DESK
   ========================================================================= */

const room = new THREE.Group();
scene.add(room);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.92, metalness: 0 });
const floorMat = new THREE.MeshStandardMaterial({ color: 0xe4dfd4, roughness: 0.95, metalness: 0 });

const ROOM_SIZE = 4;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
room.add(floor);

const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE * 0.6), wallMat);
backWall.position.set(0, ROOM_SIZE * 0.3, -ROOM_SIZE / 2);
room.add(backWall);

const sideWallL = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE * 0.6), wallMat);
sideWallL.rotation.y = Math.PI / 2;
sideWallL.position.set(-ROOM_SIZE / 2, ROOM_SIZE * 0.3, 0);
room.add(sideWallL);

const sideWallR = sideWallL.clone();
sideWallR.rotation.y = -Math.PI / 2;
sideWallR.position.set(ROOM_SIZE / 2, ROOM_SIZE * 0.3, 0);
room.add(sideWallR);

// DESK_TOP_Y is the world Y of the desk's *top surface* — the laptop group
// is placed exactly here, so every desk/leg mesh below must be positioned
// relative to its own half-thickness rather than reusing this value as a
// mesh center (a mesh center == surface Y would sink half its thickness
// below the surface, burying anything placed "on" it).
const DESK_TOP_Y = 0.72;
const DESK_THICKNESS = 0.04;
const deskMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.75, metalness: 0.05 });
const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, DESK_THICKNESS, 0.7), deskMat);
deskTop.position.set(0, DESK_TOP_Y - DESK_THICKNESS / 2, 0);
deskTop.castShadow = true;
deskTop.receiveShadow = true;
room.add(deskTop);

const legMat = new THREE.MeshStandardMaterial({ color: 0xb9b2a0, roughness: 0.6, metalness: 0.3 });
const legH = DESK_TOP_Y - DESK_THICKNESS;
const legGeo = new THREE.BoxGeometry(0.04, legH, 0.04);
[
  [-0.6, -0.31],
  [0.6, -0.31],
  [-0.6, 0.31],
  [0.6, 0.31],
].forEach(([x, z]) => {
  const leg = new THREE.Mesh(legGeo, legMat);
  leg.position.set(x, legH / 2, z);
  leg.receiveShadow = true;
  room.add(leg);
});

/* =========================================================================
   LIGHTING — soft studio setup, no harsh single hard shadow
   ========================================================================= */

const hemi = new THREE.HemisphereLight(0xfff6ea, 0xd8d2c4, 1.1);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff4e6, 2.0);
key.position.set(-0.9, 1.8, 1.1);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.1;
key.shadow.camera.far = 5;
key.shadow.camera.left = -1;
key.shadow.camera.right = 1;
key.shadow.camera.top = 1;
key.shadow.camera.bottom = -1;
key.shadow.radius = 8;
key.shadow.blurSamples = 16;
scene.add(key);

const rim = new THREE.DirectionalLight(0xdfe8ff, 0.5);
rim.position.set(0.6, 1.2, -1.6);
scene.add(rim);

const fill = new THREE.PointLight(0xffffff, 0.4, 4, 2);
fill.position.set(0.9, 1.1, 0.6);
scene.add(fill);

/* =========================================================================
   LAPTOP — procedural, generic silver clamshell. No Apple logo or other
   trademarked assets.
   ========================================================================= */

const laptop = new THREE.Group();
laptop.position.set(0, DESK_TOP_Y, -0.05);
room.add(laptop);

const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, roughness: 0.35, metalness: 0.6 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.5, metalness: 0.2 });

// ---- Base ----
const baseGeo = new RoundedBoxGeometry(
  LAPTOP_CONFIG.baseW,
  LAPTOP_CONFIG.baseH,
  LAPTOP_CONFIG.baseD,
  3,
  0.008
);
const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
baseMesh.position.set(0, LAPTOP_CONFIG.baseH / 2, 0);
baseMesh.castShadow = true;
baseMesh.receiveShadow = true;
laptop.add(baseMesh);

// ---- Keyboard deck texture (canvas-drawn, no external assets) ----
function buildDeckTexture() {
  const w = 1024, h = 716;
  const cvs = document.createElement("canvas");
  cvs.width = w;
  cvs.height = h;
  const ctx = cvs.getContext("2d");
  ctx.fillStyle = "#cfd2d6";
  ctx.fillRect(0, 0, w, h);

  // keyboard well
  const kbX = w * 0.09, kbY = h * 0.1, kbW = w * 0.82, kbH = h * 0.46;
  ctx.fillStyle = "#b9bcc0";
  roundRect(ctx, kbX, kbY, kbW, kbH, 14);
  ctx.fill();

  const cols = 14, rows = 5;
  const padX = kbW * 0.02, padY = kbH * 0.04;
  const cellW = (kbW - padX * 2) / cols;
  const cellH = (kbH - padY * 2) / rows;
  ctx.fillStyle = "#3a3b3d";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = kbX + padX + c * cellW + cellW * 0.08;
      const y = kbY + padY + r * cellH + cellH * 0.08;
      roundRect(ctx, x, y, cellW * 0.84, cellH * 0.8, 3);
      ctx.fill();
    }
  }

  // trackpad
  ctx.fillStyle = "#c3c6ca";
  const tpW = w * 0.34, tpH = h * 0.3;
  roundRect(ctx, (w - tpW) / 2, h * 0.62, tpW, tpH, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 2;
  roundRect(ctx, (w - tpW) / 2, h * 0.62, tpW, tpH, 10);
  ctx.stroke();

  return new THREE.CanvasTexture(cvs);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const deckMat = new THREE.MeshStandardMaterial({
  map: buildDeckTexture(),
  roughness: 0.55,
  metalness: 0.2,
});
const deckPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(LAPTOP_CONFIG.baseW * 0.96, LAPTOP_CONFIG.baseD * 0.94),
  deckMat
);
deckPlane.rotation.x = -Math.PI / 2;
deckPlane.position.set(0, LAPTOP_CONFIG.baseH + 0.0006, 0.01);
laptop.add(deckPlane);

// ---- Lid (hinged group) ----
const hinge = new THREE.Group();
hinge.position.set(0, LAPTOP_CONFIG.baseH, -LAPTOP_CONFIG.baseD / 2);
laptop.add(hinge);
// Open angle measured from the base plane; >90 tilts the top of the screen
// back away from the desk's front edge (toward the wall), matching a
// naturally-opened laptop viewed from a seated position in front of it.
hinge.rotation.x = -THREE.MathUtils.degToRad(LAPTOP_CONFIG.hingeOpenDeg - 90);

// The lid is built as ONE frame mesh with a genuine rectangular hole (via
// ExtrudeGeometry on a Shape with a hole path) rather than a solid slab
// plus bezel strips on top: a solid slab's front face would still be an
// opaque quad spanning the whole lid, painting over the screen area and
// hiding the CSS3D content behind it. A real hole means the renderer
// leaves that region unpainted, so the transparent WebGL canvas lets the
// CSS3D screen (composited beneath it) show through exactly there.
const { lidW, lidH, lidT, bezelSide, bezelTop, bezelBottom, screenW, screenH } = LAPTOP_CONFIG;
const screenCenterY = bezelBottom + screenH / 2;

function roundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

const lidShape = roundedRectShape(lidW, lidH, 0.01);
const holePath = new THREE.Path();
{
  const hw = screenW / 2, hcy = screenCenterY - lidH / 2; // hole center, relative to shape origin (lid center)
  holePath.moveTo(-hw, hcy - screenH / 2);
  holePath.lineTo(hw, hcy - screenH / 2);
  holePath.lineTo(hw, hcy + screenH / 2);
  holePath.lineTo(-hw, hcy + screenH / 2);
  holePath.closePath();
}
lidShape.holes.push(holePath);

const lidGeo = new THREE.ExtrudeGeometry(lidShape, { depth: lidT, bevelEnabled: false, curveSegments: 8 });
lidGeo.translate(0, 0, -lidT / 2); // center the extrusion on local Z=0
const lidMesh = new THREE.Mesh(lidGeo, bodyMat);
lidMesh.position.set(0, lidH / 2, 0);
lidMesh.castShadow = true;
hinge.add(lidMesh);

const bezelZ = lidT / 2;

/* =========================================================================
   CSS3D SCREEN — the real interactive desktop, positioned to exactly match
   the bezel opening above, derived from the same LAPTOP_CONFIG numbers.
   ========================================================================= */

const cssObject = new CSS3DObject(desktopEl);
cssObject.scale.set(screenW / LAPTOP_CONFIG.screenPxW, screenH / LAPTOP_CONFIG.screenPxH, 1);
// Position at the screen-opening center, just in front of the bezel plane
// (local +Z, facing the same direction as the bezel strips above).
cssObject.position.set(0, screenCenterY, bezelZ + 0.001);
hinge.add(cssObject);

/* =========================================================================
   CAMERA — fixed, "sitting a couple feet back" framing
   ========================================================================= */

// Approximate world position of the screen center (hinge + local offset),
// used to aim the camera without hardcoding a second set of numbers.
const screenCenterWorld = new THREE.Vector3(0, screenCenterY, bezelZ);
hinge.localToWorld(screenCenterWorld);

const lookTarget = screenCenterWorld.clone().add(new THREE.Vector3(0, -0.01, 0));
const WIDE_CAMERA = { x: 0.02, y: DESK_TOP_Y + 0.12, z: 0.46 };
const NARROW_CAMERA = { x: 0.02, y: DESK_TOP_Y + 0.2, z: 0.95 };

applyCameraFraming = () => {
  // Below ~0.9 aspect (portrait-ish phones) the fixed vertical FOV leaves
  // very little horizontal field of view, so pull back to keep the whole
  // laptop in frame instead of cropping it.
  const narrow = camera.aspect < 0.9;
  const c = narrow ? NARROW_CAMERA : WIDE_CAMERA;
  camera.position.set(c.x, c.y, c.z);
  camera.lookAt(lookTarget);
};
applyCameraFraming();

/* =========================================================================
   RENDER LOOP
   ========================================================================= */

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
  cssRenderer.render(scene, camera);
}
animate();
