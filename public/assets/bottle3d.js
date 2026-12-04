// Hero 3D bottle. Built in code (dark glass, separate cap, the real wrap-around label)
// so that scrolling can turn it, unscrew the cap and pour the oil.
// Runs only when the head script set html.has-3d (WebGL2 and no reduced motion);
// otherwise the static photo in .hero__stage stays.
const root = document.documentElement;
const hero = document.querySelector('.hero');
const sticky = hero && hero.querySelector('.hero__sticky');
const photo = hero && hero.querySelector('.hero__bottle');

if (root.classList.contains('has-3d') && sticky && photo) {
  start().catch(() => root.classList.remove('has-3d'));
}

async function start() {
  if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
  const THREE = await import('three');

  const DEG = Math.PI / 180;
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  // ── renderer, scene, camera ───────────────────────────
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.querySelector('.hero__stage').before(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // product-photo studio: black room with a few tall softboxes -> crisp highlights on dark glass
  const studio = new THREE.Scene();
  const box = (w, h, x, y, z, color, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  box(1.4, 9, -5, 0.5, 3, 0xffffff, 5);
  box(0.8, 9, 5, 0.5, 2.5, 0xfff4e0, 3.5);
  box(7, 2, 0, 6, 1, 0xffffff, 1.4);
  box(10, 4, 0, -1, -7, 0xc4a84a, 0.5);
  scene.environment = pmrem.fromScene(studio, 0.02).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(4, 6, 6);
  const rim = new THREE.DirectionalLight(0xc4a84a, 4);
  rim.position.set(-6, 2, -3);
  const rim2 = new THREE.DirectionalLight(0xdcc47a, 2.5);
  rim2.position.set(6, -1, -2);
  scene.add(key, rim, rim2);

  // ── bottle (units: 2.22 tall, origin at its centre) ───
  const H0 = 2.22, MID = H0 / 2;
  const v2 = (r, y) => new THREE.Vector2(r, y - MID);
  const glassPts = [v2(0, 0), v2(0.25, 0), v2(0.284, 0.012), v2(0.292, 0.05), v2(0.292, 1.5)];
  for (let i = 1; i <= 16; i++) { // shoulder: quadratic curve into the neck
    const t = i / 16, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    glassPts.push(v2(a * 0.292 + b * 0.29 + c * 0.121, a * 1.5 + b * 1.78 + c * 1.84));
  }
  glassPts.push(v2(0.118, 2.0), v2(0.132, 2.03), v2(0.134, 2.07), v2(0.122, 2.088), v2(0.09, 2.088), v2(0.086, 1.98));

  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(glassPts, 96),
    new THREE.MeshPhysicalMaterial({
      color: 0x070904, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
      sheen: 0.6, sheenColor: new THREE.Color(0x3d4d10), sheenRoughness: 0.25,
      envMapIntensity: 1.6, side: THREE.DoubleSide,
    }),
  );

  const tex = new THREE.TextureLoader();
  const [labelMap, labelOrm] = await Promise.all([tex.loadAsync('/img/label.webp'), tex.loadAsync('/img/label-orm.webp')]);
  labelMap.colorSpace = THREE.SRGBColorSpace;
  labelMap.anisotropy = labelOrm.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // the Odyssey verses sit at ~15% of the label width: QUOTE turns them to face the camera
  const ARC = 4.75, LR = 0.2948, LH = LR * ARC / (2048 / 1363);
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(LR, LR, LH, 160, 1, true, -ARC / 2, ARC),
    new THREE.MeshPhysicalMaterial({ map: labelMap, roughnessMap: labelOrm, metalnessMap: labelOrm, roughness: 1, metalness: 1, envMapIntensity: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.4 }),
  );
  label.position.y = 0.856 - MID;
  const QUOTE = ARC / 2 - 0.13 * ARC;

  const capGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.122, 0), new THREE.Vector2(0.146, 0), new THREE.Vector2(0.146, 0.035), new THREE.Vector2(0.142, 0.04),
    new THREE.Vector2(0.142, 0.205), new THREE.Vector2(0.13, 0.22), new THREE.Vector2(0, 0.22),
  ], 72);
  const capMat = new THREE.MeshPhysicalMaterial({ color: 0x090909, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, transparent: true });
  const cap = new THREE.Mesh(capGeo, capMat);
  const capPivot = new THREE.Group();
  capPivot.position.y = 2.0 - MID;
  capPivot.add(cap);

  const bottle = new THREE.Group();
  bottle.rotation.order = 'ZYX'; // spin on its own axis first, then tilt in the screen plane
  bottle.add(glass, label, capPivot);
  scene.add(bottle);

  // ── oil stream: a tube rebuilt every frame along a ballistic path ──
  const RINGS = 96, SIDES = 16;
  const pos = new Float32Array(RINGS * SIDES * 3), nor = new Float32Array(RINGS * SIDES * 3), idx = [];
  for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) {
    const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES, c = a + SIDES, d = b + SIDES;
    idx.push(a, c, b, b, c, d);
  }
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  streamGeo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  streamGeo.setIndex(idx);
  // new-harvest EVO is green with gold glints; emissive keeps it luminous against the dark page
  const stream = new THREE.Mesh(streamGeo, new THREE.MeshStandardMaterial({
    color: 0x9aa82a, emissive: 0x5e6e0c, emissiveIntensity: 1, roughness: 0.1, envMapIntensity: 1.2,
  }));
  stream.frustumCulled = false;
  stream.visible = false;
  scene.add(stream);

  const mouth = new THREE.Vector3(), axis = new THREE.Vector3(), c = new THREE.Vector3(), tg = new THREE.Vector3();
  const n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), tmp = new THREE.Vector3();

  // front: how far the first oil has fallen (0..1); tail: how far the last oil has fallen once the pour stops
  function updateStream(front, tail, t, k, bottomY) {
    // while pouring the stream follows the mouth; once it stops, the last thread keeps the path it had
    if (tail === 0) {
      bottle.updateMatrixWorld();
      mouth.set(0, 2.06 - MID, 0).applyMatrix4(bottle.matrixWorld);
      axis.set(0, 1, 0).transformDirection(bottle.matrixWorld);
    }
    const u0 = 1.15 * k, G = 7 * k, r0 = 0.068 * k;
    // time until the oil leaves the bottom of the view
    let tMax = 0.05;
    while (mouth.y + axis.y * u0 * tMax - 0.5 * G * tMax * tMax > bottomY - 0.4 && tMax < 4) tMax += 0.02;
    const tEnd = front * tMax, tStart = tail * tMax;
    stream.visible = tEnd - tStart > 0.02;
    if (!stream.visible) return;
    for (let i = 0; i < RINGS; i++) {
      const f = i / (RINGS - 1), tau = tStart + (tEnd - tStart) * f * f; // denser rings near the top
      c.copy(mouth).addScaledVector(axis, u0 * tau + 0.01 * k);
      c.y -= 0.5 * G * tau * tau;
      tg.copy(axis).multiplyScalar(u0);
      tg.y -= G * tau;
      const speed = tg.length();
      tg.normalize();
      n1.crossVectors(tg, Z).normalize();
      n2.crossVectors(tg, n1);
      let r = r0 * Math.max(0.32, Math.sqrt(u0 / speed)) * (1 + 0.1 * Math.sin(38 * tau - 13 * t));
      if (front < 1) r *= Math.min(1, (1 - f) * 7 + 0.15); // rounded falling tip
      if (tail > 0) r *= Math.min(1, f * 6 + 0.1);         // thinning last thread
      c.addScaledVector(n1, 0.018 * k * Math.sin(21 * tau - 6 * t) * f);
      for (let j = 0; j < SIDES; j++) {
        const a = (j / SIDES) * Math.PI * 2, o = (i * SIDES + j) * 3;
        tmp.copy(n1).multiplyScalar(Math.cos(a)).addScaledVector(n2, Math.sin(a));
        nor[o] = tmp.x; nor[o + 1] = tmp.y; nor[o + 2] = tmp.z;
        pos[o] = c.x + tmp.x * r; pos[o + 1] = c.y + tmp.y * r; pos[o + 2] = c.z + tmp.z * r;
      }
    }
    streamGeo.attributes.position.needsUpdate = true;
    streamGeo.attributes.normal.needsUpdate = true;
  }

  // ── layout: key poses in pixels of the pinned area, converted to world units ──
  const head = hero.querySelector('.hero__head');
  const foot = hero.querySelector('.hero__foot');
  const rings = hero.querySelector('.hero__rings');
  const caps = [...hero.querySelectorAll('.hero__cap')];
  const header = document.querySelector('.header');
  let W = 1, Hpx = 1, poses;

  function layout() {
    root.style.setProperty('--hh', header.offsetHeight + 'px');
    W = sticky.clientWidth; Hpx = sticky.clientHeight;
    renderer.setSize(W, Hpx, false);
    camera.aspect = W / Hpx;
    camera.updateProjectionMatrix();
    const s = sticky.getBoundingClientRect(), r = photo.getBoundingClientRect();
    const mobile = W < 900;
    // keep the whole (rotated) bottle inside the pinned area, shrinking it if needed
    const fit = (q, m = 24) => {
      const sn = Math.abs(Math.sin(q.rz)), cs = Math.abs(Math.cos(q.rz));
      const ext = h => [sn * h / 2 + cs * 0.14 * h, cs * h / 2 + sn * 0.14 * h];
      let [ex, ey] = ext(q.h);
      const kx = (W / 2 - m) / ex, ky = (Hpx / 2 - m) / ey;
      if (kx < 1 || ky < 1) { q.h *= Math.min(kx, ky); [ex, ey] = ext(q.h); }
      q.x = Math.min(W - m - ex, Math.max(m + ex, q.x));
      q.y = Math.min(Hpx - m - ey, Math.max(m + ey, q.y));
      return q;
    };
    const pour = fit(mobile ? { x: W * 0.58, y: Hpx * 0.2, h: Hpx * 0.42, rz: 117 * DEG } : { x: W * 0.66, y: Hpx * 0.3, h: Hpx * 0.62, rz: 117 * DEG });
    poses = {
      start: { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, h: photo.offsetHeight, rz: 6 * DEG },
      center: fit(mobile ? { x: W * 0.5, y: Hpx * 0.34, h: Hpx * 0.46, rz: 0 } : { x: W * 0.64, y: Hpx * 0.5, h: Hpx * 0.8, rz: 0 }),
      pour,
      rest: fit(mobile ? { x: W * 0.5, y: Hpx * 0.32, h: Hpx * 0.4, rz: 0 } : { x: W * 0.66, y: Hpx * 0.5, h: Hpx * 0.74, rz: 0 }), // stands back up, uncapped
    };
  }
  layout();
  addEventListener('resize', layout);

  const worldPerPx = () => (2 * Math.tan(camera.fov * DEG / 2) * camera.position.z) / Hpx;

  // ── scroll progress through the pinned hero (smoothed) ──
  const progress = () => {
    const total = hero.offsetHeight - sticky.offsetHeight;
    return total > 0 ? clamp01((header.offsetHeight - hero.getBoundingClientRect().top) / total) : 0;
  };
  let p = progress(), last = performance.now(), idle = 0;

  const fade = (el, o) => {
    el.style.opacity = o;
    el.style.visibility = o < 0.02 ? 'hidden' : 'visible';
  };
  const CAP_WINDOWS = [[0.12, 0.38], [0.43, 0.6], [0.72, 2]];

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    p += (progress() - p) * Math.min(1, dt * 4); // gentle: phone flicks must not whip the bottle round
    const t = now / 1000;

    // text layers
    const out = seg(p, 0.02, 0.14);
    head.style.opacity = 1 - 0.94 * out;
    rings.style.opacity = 0.16 * (1 - out);
    fade(foot, 1 - out);
    caps.forEach((el, i) => {
      const [a, b] = CAP_WINDOWS[i];
      fade(el, Math.min(seg(p, a, a + 0.04), 1 - seg(p, b - 0.04, b)));
    });

    // bottle pose
    const toCenter = ease(seg(p, 0, 0.16)), toPour = ease(seg(p, 0.6, 0.74)), toRest = ease(seg(p, 0.9, 1));
    const { start: S, center: C, pour: P, rest: R } = poses;
    const px = lerp(lerp(lerp(S.x, C.x, toCenter), P.x, toPour), R.x, toRest);
    const py = lerp(lerp(lerp(S.y, C.y, toCenter), P.y, toPour), R.y, toRest);
    const ph = lerp(lerp(lerp(S.h, C.h, toCenter), P.h, toPour), R.h, toRest);
    const wpp = worldPerPx(), k = (ph * wpp) / H0;
    bottle.scale.setScalar(k);
    bottle.position.set((px - W / 2) * wpp, -(py - Hpx / 2) * wpp, 0);
    if (p < 0.01) idle += dt;
    const pouring = seg(p, 0.7, 0.8), stopping = seg(p, 0.9, 0.99);
    bottle.rotation.z = lerp(lerp(lerp(S.rz, C.rz, toCenter), P.rz, toPour), R.rz, toRest) + 0.012 * Math.sin(t * 9) * pouring * (1 - toRest);
    bottle.rotation.y = 0.32 * Math.sin(idle * 0.7) * (1 - seg(p, 0, 0.06)) + QUOTE * ease(seg(p, 0.05, 0.24)) - QUOTE * ease(seg(p, 0.28, 0.42)) - 0.45 * toPour;

    // cap: unscrew, then lift away
    const unscrew = ease(seg(p, 0.44, 0.53)), away = ease(seg(p, 0.52, 0.6));
    capPivot.rotation.set(0, -unscrew * Math.PI * 3, away * 0.9);
    capPivot.position.set(away * 0.7, 2.0 - MID + unscrew * 0.07 + away * 1.1, 0);
    capMat.opacity = 1 - away;
    cap.visible = away < 0.99;

    // oil
    if (pouring > 0) updateStream(pouring, stopping, t, k, -Hpx * wpp / 2);
    else stream.visible = false;

    renderer.render(scene, camera);
  }

  // render only while the hero is on screen
  let running = false;
  const run = on => {
    if (on === running) return;
    running = on;
    last = performance.now();
    renderer.setAnimationLoop(on ? frame : null);
  };
  new IntersectionObserver(([en]) => run(en.isIntersecting)).observe(hero);
  frame(performance.now());
  canvas.classList.add('is-ready');
}
