// Home page: 3D flag of Nepal.
// First the flag is painted on a flat canvas, then it is put on a grid of points in 3D (Three.js) and moved like cloth.

const holder = $("flagHolder");
const canvas = $("flagCanvas");

// paint the flag
// Sizes are measured with the width as 1, so the flag is 4/3 tall.
const FLAG_H = 4 / 3;
const NAVY = "#0b2a5b", CRIMSON = "#d4142c", BLUE = "#0a3a99", WHITE = "#ffffff";

function paintFlag() {
  const w = 1024, h = Math.round(w * FLAG_H);
  const art = document.createElement("canvas");
  art.width = w; art.height = h;
  const ctx = art.getContext("2d");
  const px = function (x) { return x * w; };
  const py = function (y) { return (FLAG_H - y) * w; };

  // the outline: two triangles, one above the other
  ctx.beginPath();
  ctx.moveTo(px(0), py(0));
  ctx.lineTo(px(1), py(0));
  ctx.lineTo(px(0.34), py(0.66));
  ctx.lineTo(px(0.66), py(0.66));
  ctx.lineTo(px(0), py(FLAG_H));
  ctx.closePath();

  // crimson cloth with a blue border (a thick blue line, clipped to the inside)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CRIMSON;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = w * 0.1;
  ctx.lineJoin = "miter";
  ctx.miterLimit = 10;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = WHITE;
  moon(ctx, px(0.175), py(0.94), w * 0.112);
  sun(ctx, px(0.245), py(0.31), w * 0.075);
  return art;
}

// a crescent cup with 8 rays inside it
function moon(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CRIMSON;
  ctx.beginPath(); ctx.arc(x, y - r * 0.45, r * 0.88, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = WHITE;
  rays(ctx, x, y - r * 0.45, r * 0.42, r * 0.8, 8, -Math.PI * 0.88, -Math.PI * 0.12);
}

// a circle with 12 rays
function sun(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  rays(ctx, x, y, r * 0.9, r * 1.75, 12, 0, Math.PI * 2 * 11 / 12);
}

// triangles that point away from (x, y)
function rays(ctx, x, y, inner, outer, count, from, to) {
  for (let i = 0; i < count; i++) {
    const a = from + (to - from) * i / (count - 1);
    const half = 0.17;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a - half) * inner, y + Math.sin(a - half) * inner);
    ctx.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
    ctx.lineTo(x + Math.cos(a + half) * inner, y + Math.sin(a + half) * inner);
    ctx.fill();
  }
}

// show it in 3D
function startFlag(art) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (error) {
    // no WebGL on this computer: show the flat flag instead
    canvas.replaceWith(art);
    art.className = "flag-flat";
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "The flag of Nepal");
    return;
  }
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

  scene.add(new THREE.HemisphereLight(0xdbe8ff, 0x8a7a60, 0.4));
  const sunlight = new THREE.DirectionalLight(0xfff1dc, 0.85);
  sunlight.position.set(2.5, 2.5, 3);
  scene.add(sunlight);

  // the pole, a golden ball on top and a stone base
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9962b, roughness: 0.35, metalness: 0.5 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.9 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 2.5, 20), gold);
  pole.position.set(-0.02, 1.25, 0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), gold);
  ball.position.set(-0.02, 2.53, 0);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.12, 24), stone);
  base.position.set(-0.02, 0.06, 0);
  scene.add(pole, ball, base);

  // the cloth: a flat grid of points, hung from the top of the pole
  const texture = new THREE.CanvasTexture(art);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const grid = new THREE.PlaneGeometry(1, FLAG_H, 50, 66);
  grid.translate(0.5, -FLAG_H / 2, 0);
  const cloth = new THREE.Mesh(
    grid,
    new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide, roughness: 0.8, alphaTest: 0.5, alphaToCoverage: true })
  );
  cloth.position.y = 2.42;
  cloth.scale.set(1.2, 1.2, 1.2);
  scene.add(cloth);

  const points = cloth.geometry.attributes.position;
  const rest = points.array.slice();

  let wind = 1;
  let windGoal = 1;
  let gust = 0;
  let lookX = 0.5;

  // move every point a little, then tell Three.js the cloth changed
  function wave(time) {
    const strength = wind + gust;
    for (let i = 0; i < points.count; i++) {
      const x = rest[i * 3];
      const y = rest[i * 3 + 1];
      const phase = x * 6 - time * 2.6 * (0.7 + strength * 0.3) + y * 1.3;
      const wave = Math.sin(phase) + 0.3 * Math.sin(phase * 2.1 + y * 2 - time * 1.4);
      const z = 0.11 * strength * Math.pow(x, 1.1) * wave;
      points.setXYZ(i, rest[i * 3] - Math.abs(z) * 0.25 * x, y - 0.03 * strength * x * x, z);
    }
    points.needsUpdate = true;
    cloth.geometry.computeVertexNormals();
  }

  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    const time = now / 1000;
    wind += (windGoal - wind) * 0.05;
    gust *= 0.96;
    wave(time);
    camera.position.set(1.2 + lookX * 1.2, 1.5, 5.0);
    camera.lookAt(0.45, 1.25, 0);
    renderer.render(scene, camera);
    if (!still && visible) requestAnimationFrame(frame);
  }

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  new ResizeObserver(function () { resize(); if (still) frame(2000); }).observe(holder);
  // stop drawing when the flag is off screen
  new IntersectionObserver(function (entries) {
    const wasVisible = visible;
    visible = entries[0].isIntersecting;
    if (visible && !wasVisible && !still) requestAnimationFrame(frame);
  }).observe(holder);

  // the mouse changes the wind and the view, a click makes a gust
  holder.onpointermove = function (event) {
    const box = holder.getBoundingClientRect();
    lookX = (event.clientX - box.left) / box.width;
    windGoal = 1 + lookX * 1.2;
  };
  holder.onpointerleave = function () { windGoal = 1; lookX = 0.5; };
  holder.onclick = function () { gust = 1.6; };

  resize();
  requestAnimationFrame(frame);
}

startFlag(paintFlag());
