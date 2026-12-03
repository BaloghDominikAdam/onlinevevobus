window.initHero3D = function (stage, o) {
  const THREE = window.THREE;
  const canvas = stage.querySelector('canvas');
  const reduce = o.reduce;
  const css = getComputedStyle(document.documentElement);
  const col = (n, d) => new THREE.Color(css.getPropertyValue(n).trim() || d);

  const BLUE = col('--accent', '#2f54eb');         // Pontos fő kék (#2f54eb)
  const BG = col('--bg', '#f5f7fa');
  const DARKEST_BLUE = new THREE.Color('#070f2c'); // Legelső, legsötétebb éjkék oszlop
  const DEEP_EMISSIVE = new THREE.Color('#091338');

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
  const easeOutQuint = x => 1 - Math.pow(1 - x, 5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  // Minimális köd, hogy mobil távolságból se halványodjanak el az oszlopok
  scene.fog = new THREE.FogExp2(BG, 0.0022);

  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 260);

  // =========================================================================
  // KONTRASZTOS 3D STÚDIÓ VILÁGÍTÁS (FEHÉR ÉLEK NÉLKÜL)
  // =========================================================================
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.42));

  const hemi = new THREE.HemisphereLight(0xeef2ff, 0x1e3a8a, 0.45);
  hemi.position.set(0, 28, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
  keyLight.position.set(-14, 26, 12);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x3b82f6, 0.85);
  rimLight.position.set(16, 8, -6);
  scene.add(rimLight);

  // =========================================================================
  // 1. A 7 TÉRBELI ÉPÍTÉSZETI MONOLIT-OSZLOP
  // =========================================================================
  const root = new THREE.Group();
  scene.add(root);

  const heroFloorGroup = new THREE.Group();
  root.add(heroFloorGroup);

  const gridHelper = new THREE.GridHelper(26, 26, 0xcbd5e1, 0xe2e8f0);
  gridHelper.position.set(0, -0.005, -0.5);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.36;
  heroFloorGroup.add(gridHelper);

  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    g.addColorStop(0, 'rgba(7, 15, 44, 0.42)');
    g.addColorStop(0.55, 'rgba(30, 58, 138, 0.14)');
    g.addColorStop(1, 'rgba(11, 16, 32, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  const N = 7;
  const DX = 2.45;
  const X0 = -((N - 1) * DX) / 2;
  const SLAB_SX = 1.18;
  const SLAB_SZ = 1.42;

  const baseWidth = (N - 1) * DX + 3.4;
  const baseLine = new THREE.Mesh(
    new THREE.BoxGeometry(baseWidth, 0.03, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.85 })
  );
  baseLine.position.set(0, 0.015, 0.78);
  heroFloorGroup.add(baseLine);

  function createRoundedRectShape(w, d, r) {
    const s = new THREE.Shape();
    const hw = w / 2, hd = d / 2;
    s.moveTo(-hw + r, -hd);
    s.lineTo(hw - r, -hd);
    s.quadraticCurveTo(hw, -hd, hw, -hd + r);
    s.lineTo(hw, hd - r);
    s.quadraticCurveTo(hw, hd, hw - r, hd);
    s.lineTo(-hw + r, hd);
    s.quadraticCurveTo(-hw, hd, -hw, hd - r);
    s.lineTo(-hw, -hd + r);
    s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    return s;
  }

  const slabGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1, 1, 0.12), {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 20
  });
  slabGeo.rotateX(-Math.PI / 2);

  const heroTargets = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    return 0.85 + 4.55 * Math.pow(u, 1.52);
  });

  const slabs = [];
  const shadows = [];

  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const isLast = i === N - 1;
    const shadeT = Math.pow(u, 1.15);
    const stepBlue = DARKEST_BLUE.clone().lerp(BLUE, shadeT);

    const mat = new THREE.MeshStandardMaterial({
      color: stepBlue.clone(),
      emissive: isLast ? BLUE.clone() : DEEP_EMISSIVE.clone(),
      emissiveIntensity: isLast ? 0.12 : 0.04,
      roughness: 0.62,
      metalness: 0.08,
      transparent: false,
      depthWrite: true,
      opacity: 1
    });

    const mesh = new THREE.Mesh(slabGeo, mat);
    mesh.position.set(X0 + i * DX, 0, 0);
    mesh.scale.set(SLAB_SX, 0.03, SLAB_SZ);
    root.add(mesh);

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 2.7),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.9, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(X0 + i * DX + 0.14, 0.004, 0.12);
    heroFloorGroup.add(sh);
    shadows.push(sh);

    slabs.push({
      mesh,
      mat,
      isLast,
      stepBlue,
      tgt: heroTargets[i]
    });
  }

  // =========================================================================
  // 2. MODERN 3D NÖVEKEDÉSI NYÍL & FÉNYUDVAR (5 mp-es ciklus + resetFade)
  // =========================================================================
  const CURVE_SAMPLES = 96;
  const curveZ = 0.84;
  const BEAM_HALF_H = 0.046;
  const BEAM_HALF_Z = 0.046;

  const ARROW_CYCLE = 5.0;
  const ARROW_DRAW = 1.2;
  const ARROW_FADE = 0.45;
  const arrowClock = new THREE.Clock();

  const ribbonIdx = [];
  for (let k = 0; k < CURVE_SAMPLES - 1; k++) {
    const a = k * 2, b = a + 1, c = a + 2, d = a + 3;
    ribbonIdx.push(a, b, c, b, d, c);
  }

  const glowLineGeo = new THREE.BufferGeometry();
  const glowLinePos = new Float32Array(CURVE_SAMPLES * 2 * 3);
  glowLineGeo.setIndex(ribbonIdx);
  glowLineGeo.setAttribute('position', new THREE.BufferAttribute(glowLinePos, 3).setUsage(THREE.DynamicDrawUsage));

  const glowLineMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glowLine = new THREE.Mesh(glowLineGeo, glowLineMat);
  glowLine.frustumCulled = false;
  heroFloorGroup.add(glowLine);

  const beamGeo = new THREE.BufferGeometry();
  const beamPos = new Float32Array(4 * CURVE_SAMPLES * 2 * 3);
  const beamNorm = new Float32Array(4 * CURVE_SAMPLES * 2 * 3);
  const beamIdx = [];
  for (let f = 0; f < 4; f++) {
    const base = f * CURVE_SAMPLES * 2;
    for (let k = 0; k < CURVE_SAMPLES - 1; k++) {
      const a = base + k * 2, b = a + 1, c = a + 2, d = a + 3;
      beamIdx.push(a, b, c, b, d, c);
    }
  }
  beamGeo.setIndex(beamIdx);
  beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPos, 3).setUsage(THREE.DynamicDrawUsage));
  beamGeo.setAttribute('normal', new THREE.BufferAttribute(beamNorm, 3).setUsage(THREE.DynamicDrawUsage));

  const arrow3DMat = new THREE.MeshStandardMaterial({
    color: BLUE,
    emissive: BLUE,
    emissiveIntensity: 0.36,
    roughness: 0.26,
    metalness: 0.1,
    transparent: true,
    opacity: 0.98
  });

  const horizonLine = new THREE.Mesh(beamGeo, arrow3DMat);
  horizonLine.frustumCulled = false;
  heroFloorGroup.add(horizonLine);

  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0.36, 0);
  arrowShape.lineTo(-0.14, 0.19);
  arrowShape.lineTo(-0.04, 0);
  arrowShape.lineTo(-0.14, -0.19);
  arrowShape.closePath();

  const arrowHeadGeo = new THREE.ExtrudeGeometry(arrowShape, {
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 3
  });
  arrowHeadGeo.translate(0, 0, -0.05);

  const arrowHead = new THREE.Mesh(arrowHeadGeo, arrow3DMat);
  arrowHead.frustumCulled = false;
  heroFloorGroup.add(arrowHead);

  const tipLight = new THREE.PointLight(0x3b82f6, 1.4, 5.5);
  heroFloorGroup.add(tipLight);

  let headlineRevealed = false;

  function setBeamVert(face, k, side, px, py, pz, nx, ny, nz) {
    const idx = ((face * CURVE_SAMPLES + k) * 2 + side) * 3;
    beamPos[idx] = px;
    beamPos[idx + 1] = py;
    beamPos[idx + 2] = pz;
    beamNorm[idx] = nx;
    beamNorm[idx + 1] = ny;
    beamNorm[idx + 2] = nz;
  }

  function updateHeroAccents(prog, heroFade) {
    const cycleTime = arrowClock.getElapsedTime() % ARROW_CYCLE;

    const rawT = clamp(cycleTime / ARROW_DRAW, 0, 1);
    const loopProg = 1 - Math.pow(1 - rawT, 3);
    const activeProg = prog * loopProg;

    if (!headlineRevealed && activeProg >= 0.98) {
      headlineRevealed = true;
      setTimeout(() => {
        const taglineEl = document.getElementById('hero-tagline');
        if (taglineEl) {
          taglineEl.classList.add('is-visible');
        }
      }, 350);
    }

    const fadeStart = ARROW_CYCLE - ARROW_FADE;
    const fadeT = cycleTime > fadeStart
      ? clamp((ARROW_CYCLE - cycleTime) / ARROW_FADE, 0, 1)
      : 1;
    const resetFade = fadeT * fadeT * (3 - 2 * fadeT);

    const ctrlPts = slabs.map((s, i) => new THREE.Vector3(X0 + i * DX, s.mesh.scale.y + 0.58, curveZ));
    const fullCurve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.45);
    const clampedProg = clamp(activeProg, 0.001, 1);
    const glowHalf = BEAM_HALF_H * 2.7;

    for (let k = 0; k < CURVE_SAMPLES; k++) {
      const s = (k / (CURVE_SAMPLES - 1)) * clampedProg;
      const pt = fullCurve.getPoint(s);
      const tan = fullCurve.getTangent(s);

      const len = Math.hypot(-tan.y, tan.x) || 1;
      const nx = -tan.y / len;
      const ny = tan.x / len;

      const ox = nx * BEAM_HALF_H;
      const oy = ny * BEAM_HALF_H;

      setBeamVert(0, k, 0, pt.x + ox, pt.y + oy, pt.z - BEAM_HALF_Z, nx, ny, 0);
      setBeamVert(0, k, 1, pt.x + ox, pt.y + oy, pt.z + BEAM_HALF_Z, nx, ny, 0);

      setBeamVert(1, k, 0, pt.x - ox, pt.y - oy, pt.z + BEAM_HALF_Z, -nx, -ny, 0);
      setBeamVert(1, k, 1, pt.x - ox, pt.y - oy, pt.z - BEAM_HALF_Z, -nx, -ny, 0);

      setBeamVert(2, k, 0, pt.x + ox, pt.y + oy, pt.z + BEAM_HALF_Z, 0, 0, 1);
      setBeamVert(2, k, 1, pt.x - ox, pt.y - oy, pt.z + BEAM_HALF_Z, 0, 0, 1);

      setBeamVert(3, k, 0, pt.x - ox, pt.y - oy, pt.z - BEAM_HALF_Z, 0, 0, -1);
      setBeamVert(3, k, 1, pt.x + ox, pt.y + oy, pt.z - BEAM_HALF_Z, 0, 0, -1);

      const vi = k * 2;

      glowLinePos[vi * 3] = pt.x + nx * glowHalf;
      glowLinePos[vi * 3 + 1] = pt.y + ny * glowHalf;
      glowLinePos[vi * 3 + 2] = pt.z - 0.06;

      glowLinePos[(vi + 1) * 3] = pt.x - nx * glowHalf;
      glowLinePos[(vi + 1) * 3 + 1] = pt.y - ny * glowHalf;
      glowLinePos[(vi + 1) * 3 + 2] = pt.z - 0.06;
    }
    beamGeo.attributes.position.needsUpdate = true;
    beamGeo.attributes.normal.needsUpdate = true;
    glowLineGeo.attributes.position.needsUpdate = true;

    const tipPt = fullCurve.getPoint(clampedProg);
    const tangent = fullCurve.getTangent(clampedProg);
    arrowHead.position.copy(tipPt);
    arrowHead.rotation.z = Math.atan2(tangent.y, tangent.x);

    tipLight.position.set(tipPt.x, tipPt.y + 0.15, tipPt.z - 0.2);

    const isVisible = activeProg > 0.02 && resetFade > 0.005 && heroFade > 0.005;
    horizonLine.visible = isVisible;
    arrowHead.visible = isVisible;
    glowLine.visible = isVisible;

    arrow3DMat.opacity = 0.98 * heroFade * resetFade;
    glowLineMat.opacity = 0.28 * heroFade * resetFade;
    tipLight.intensity = isVisible ? 1.4 * heroFade * resetFade : 0;
  }

  // =========================================================================
  // 3. HERO MONOLITOK ANIMÁCIÓJA ÉS SMOOTH ELHALVÁNYULÁS GÖRGETÉSKOR
  // =========================================================================
  function updateHeroPillars(t, heroFade) {
    root.visible = heroFade > 0.005;

    gridHelper.material.opacity = 0.36 * heroFade;
    baseLine.material.opacity = 0.85 * heroFade;
    shadows.forEach(sh => { sh.material.opacity = 0.9 * heroFade; });

    const isFading = heroFade < 0.995;

    for (let i = 0; i < N; i++) {
      const s = slabs[i];
      const g = clamp((t - 0.18 - i * 0.09) / 0.95);
      let h = s.tgt * (g <= 0 ? 0 : easeOutQuint(g));
      if (g >= 1 && !reduce) {
        h *= 1 + 0.012 * Math.sin(t * 1.3 + i * 0.75);
      }
      s.mesh.scale.set(SLAB_SX, Math.max(0.03, h), SLAB_SZ);

      s.mat.transparent = isFading;
      s.mat.depthWrite = !isFading;
      s.mat.opacity = heroFade;
    }
  }

  let mx = 0, my = 0, tx = 0, ty = 0;
  let dist = 26, baseLookY = 3.55;

  if (!reduce) {
    addEventListener('pointermove', e => {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  function placeCamera(t, dt) {
    mx += (tx - mx) * Math.min(1, dt * 3.0);
    my += (ty - my) * Math.min(1, dt * 3.0);

    const intro = easeOutCubic(clamp(t / 2.2));
    const narrowScale = clamp(camera.aspect, 0.55, 1);

    root.rotation.y = -0.32 + mx * 0.13;
    root.rotation.x = 0.06 - my * 0.05;

    camera.position.set(
      (3.4 + mx * 1.25 + Math.sin(t * 0.15) * 0.25) * narrowScale,
      8.6 + (1 - intro) * 1.8 - my * 0.55,
      dist * (1 + (1 - intro) * 0.14)
    );
    camera.lookAt((0.2 + mx * 0.25) * narrowScale, baseLookY, 0);
  }

  const tags = (o.tags || []).map((el, k) => ({ el, k, v: new THREE.Vector3() }));
  function updateTags(t, heroFade) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    root.updateMatrixWorld();
    camera.updateMatrixWorld();

    tags.forEach(tg => {
      const idx = tg.k ? N - 1 : 0;
      const s = slabs[idx];
      const yOffset = tg.k ? 1.05 : 0.92;

      tg.v.set(0, 1 + yOffset / Math.max(0.03, s.mesh.scale.y), 0);
      s.mesh.localToWorld(tg.v);
      tg.v.project(camera);

      const x = (tg.v.x * 0.5 + 0.5) * w;
      const y = (-tg.v.y * 0.5 + 0.5) * h;
      const half = tg.el.offsetWidth / 2;
      const cx = clamp(x, half + 12, w - half - 12);

      tg.el.style.transform = `translate(${(cx - half).toFixed(1)}px, ${(y - tg.el.offsetHeight - 6).toFixed(1)}px)`;
      tg.el.style.setProperty('--ax', (x - cx).toFixed(1) + 'px');

      const visibleTime = t > (tg.k ? 1.45 : 0.65);
      tg.el.classList.toggle('on', visibleTime && heroFade > 0.45);
    });
  }

  function isStageInView() {
    const rect = stage.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight;
  }

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;

    // A 7 oszlop teljes fél-szélessége (~9.2 egység margóval) minden képernyőarányon belefér
    const halfSpan = 9.2;
    const tanHalfFovY = Math.tan(13.5 * Math.PI / 180);
    dist = clamp(halfSpan / (tanHalfFovY * camera.aspect), 24, 115);

    baseLookY = camera.aspect < 1 ? 3.55 + (1 - camera.aspect) * 1.6 : 3.55;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  let t = reduce ? 10 : 0;
  let last = performance.now();

  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (document.hidden || !isStageInView()) return;

    if (!reduce) t += dt;

    const heroH = Math.max(1, stage.offsetHeight);
    const scrollProg = clamp((scrollY - heroH * 0.22) / (heroH * 0.55), 0, 1);
    const rawFade = 1 - scrollProg;
    const heroFade = rawFade * rawFade * (3 - 2 * rawFade);

    placeCamera(t, reduce ? 0 : dt);
    updateHeroPillars(t, heroFade);

    const prog = clamp((t - 0.3) / 1.4);
    updateHeroAccents(prog, heroFade);

    updateTags(t, heroFade);
    renderer.render(scene, camera);
    stage.classList.add('ready');
  })(performance.now());
};