/* Letisztult, építészeti és luxus ihletésű Three.js tér:
   - Nincsenek felesleges díszletek vagy összegabalyodó vonalak: 7 karcsú, lágyan lekerekített
     zafírüveg és szálcsiszolt pezsgőarany monolit-penge alakul át hullámszerű,
     késleltetett (staggered) mozgással görgetés közben:
     0. Hero: Növekedési horizont – selymes dominóhullámban emelkedő monolitok, finom arany élfénnyel.
     1. Előnyök & Statisztikák: Precíziós legyező-ív (svájci óraszerkezet ihletésű balansz-ív, nyugodt fényhullámmal).
     2. Veszteség-kalkulátor: Lebegő, vízszintes üveg–arany teraszok / lépcsőfokok felfelé ívelő pályán.
     3. Hogyan működik & Kinek ideális: Szimmetrikus építészeti oszlopkapu, felette pezsgőarany szemöldökgerendával.
     4. Csomagok & Konzultáció: Háromszintű luxus piedesztál a csomagok mögött, középen arany főoszloppal. */
window.initHero3D = function (stage, o) {
  const THREE = window.THREE;
  const canvas = stage.querySelector('canvas');
  const reduce = o.reduce;
  const css = getComputedStyle(document.documentElement);
  const col = (n, d) => new THREE.Color(css.getPropertyValue(n).trim() || d);

  const BLUE = col('--accent', '#2f54eb');
  const BG = col('--bg', '#f5f7fa');
  const ICE = new THREE.Color('#dfe8ff');
  const MID_BLUE = new THREE.Color('#6b8aff');
  const DEEP_BLUE = new THREE.Color('#1d3bc4');
  const CHAMPAGNE = new THREE.Color('#d4af37');
  const GOLD_EMISSIVE = new THREE.Color('#8a6d14');

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
  const easeOutQuint = x => 1 - Math.pow(1 - x, 5);
  const easeInOutQuint = x => (x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.0075);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 220);

  // Lágy, galériaszerű stúdió világítás
  scene.add(new THREE.AmbientLight(0xffffff, 1.45));
  const hemi = new THREE.HemisphereLight(0xffffff, 0xc7d2fe, 1.1);
  hemi.position.set(0, 24, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(-8, 18, 14);
  scene.add(keyLight);

  const warmFill = new THREE.DirectionalLight(0xfff2cc, 0.95);
  warmFill.position.set(10, 6, 12);
  scene.add(warmFill);

  // =========================================================================
  // 1. A 7 ÉPÍTÉSZETI MONOLIT-PENGE (Egységgeometria + finom élfény)
  // =========================================================================
  const root = new THREE.Group();
  scene.add(root);

  const heroFloorGroup = new THREE.Group();
  root.add(heroFloorGroup);

  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(15, 23, 42, 0.2)');
    g.addColorStop(0.55, 'rgba(47, 84, 235, 0.06)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  const N = 7;
  const DX = 2.45;
  const X0 = -((N - 1) * DX) / 2;

  const baseWidth = (N - 1) * DX + 2.8;
  const baseLine = new THREE.Mesh(
    new THREE.BoxGeometry(baseWidth, 0.026, 0.026),
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.7 })
  );
  baseLine.position.set(0, 0.01, 0);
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

  // Egységméretű (1 x 1 x 1) lekerekített élű monolit, alja y=0-n
  const slabGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1, 1, 0.14), {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 14
  });
  slabGeo.rotateX(-Math.PI / 2);

  const heroTargets = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    return 0.85 + 4.55 * Math.pow(u, 1.55);
  });

  const slabs = [];
  const shadows = [];

  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const baseBlue = new THREE.Color();
    if (u < 0.5) {
      baseBlue.copy(ICE).lerp(MID_BLUE, u * 2);
    } else {
      baseBlue.copy(MID_BLUE).lerp(BLUE, (u - 0.5) * 2);
    }

    const mat = new THREE.MeshPhysicalMaterial({
      color: baseBlue.clone(),
      emissive: DEEP_BLUE.clone(),
      emissiveIntensity: 0.06,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0.9
    });

    const mesh = new THREE.Mesh(slabGeo, mat);
    root.add(mesh);

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(X0 + i * DX, 0.005, 0.04);
    heroFloorGroup.add(sh);
    shadows.push(sh);

    slabs.push({
      mesh,
      mat,
      baseBlue,
      tgt: heroTargets[i]
    });
  }

  // =========================================================================
  // 2. HERO FINOM ARANY HORIZONT-ÍV & ÁTTETSZŐ GRÁDIENS FÜGGÖNY (Csak a Hero-ban)
  // =========================================================================
  const CURVE_SAMPLES = 96;
  const curveZ = 0.24;

  const curtainGeo = new THREE.BufferGeometry();
  const curtainPos = new Float32Array(CURVE_SAMPLES * 2 * 3);
  const curtainCol = new Float32Array(CURVE_SAMPLES * 2 * 4);
  const curtainIdx = [];
  for (let k = 0; k < CURVE_SAMPLES - 1; k++) {
    const a = k * 2, b = a + 1, c = a + 2, d = a + 3;
    curtainIdx.push(a, b, c, b, d, c);
  }
  curtainGeo.setIndex(curtainIdx);
  curtainGeo.setAttribute('position', new THREE.BufferAttribute(curtainPos, 3).setUsage(THREE.DynamicDrawUsage));
  curtainGeo.setAttribute('color', new THREE.BufferAttribute(curtainCol, 4).setUsage(THREE.DynamicDrawUsage));

  const curtainMesh = new THREE.Mesh(
    curtainGeo,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  curtainMesh.frustumCulled = false;
  heroFloorGroup.add(curtainMesh);

  // Pengevékony pezsgőarany fényvonal a Hero monolitok csúcsai felett
  const linePts = Array.from({ length: CURVE_SAMPLES }, () => new THREE.Vector3());
  const horizonLineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const horizonLineMat = new THREE.LineBasicMaterial({ color: CHAMPAGNE, transparent: true, opacity: 0.92 });
  const horizonLine = new THREE.Line(horizonLineGeo, horizonLineMat);
  horizonLine.frustumCulled = false;
  heroFloorGroup.add(horizonLine);

  function updateHeroAccents(prog, heroFade) {
    heroFloorGroup.visible = heroFade > 0.01;
    if (!heroFloorGroup.visible) return;

    const ctrlPts = slabs.map((s, i) => new THREE.Vector3(X0 + i * DX, s.mesh.scale.y + 0.34, curveZ));
    const fullCurve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.45);
    const clampedProg = clamp(prog, 0.001, 1);

    const posAttr = horizonLineGeo.attributes.position;
    for (let k = 0; k < CURVE_SAMPLES; k++) {
      const s = (k / (CURVE_SAMPLES - 1)) * clampedProg;
      const pt = fullCurve.getPoint(s);
      posAttr.setXYZ(k, pt.x, pt.y, pt.z);

      const vi = k * 2;
      curtainPos[vi * 3] = pt.x;
      curtainPos[vi * 3 + 1] = pt.y;
      curtainPos[vi * 3 + 2] = pt.z - 0.02;

      curtainPos[(vi + 1) * 3] = pt.x;
      curtainPos[(vi + 1) * 3 + 1] = 0.02;
      curtainPos[(vi + 1) * 3 + 2] = pt.z - 0.02;

      curtainCol[vi * 4] = BLUE.r;
      curtainCol[vi * 4 + 1] = BLUE.g;
      curtainCol[vi * 4 + 2] = BLUE.b;
      curtainCol[vi * 4 + 3] = 0.13 * heroFade * (prog > 0.02 ? 1 : 0);

      curtainCol[(vi + 1) * 4] = BLUE.r;
      curtainCol[(vi + 1) * 4 + 1] = BLUE.g;
      curtainCol[(vi + 1) * 4 + 2] = BLUE.b;
      curtainCol[(vi + 1) * 4 + 3] = 0.0;
    }
    posAttr.needsUpdate = true;
    curtainGeo.attributes.position.needsUpdate = true;
    curtainGeo.attributes.color.needsUpdate = true;

    horizonLine.visible = prog > 0.02;
    horizonLineMat.opacity = 0.92 * heroFade;
    baseLine.material.opacity = 0.7 * heroFade;
    shadows.forEach(sh => { sh.material.opacity = 0.72 * heroFade; });
  }

  // =========================================================================
  // 3. AZ 5 LETISZTULT ÁLLAPOT (Staggered / hullámszerű átmenetekkel)
  // =========================================================================
  function getStagePose(stageIdx, i, introH, t) {
    const u = i / (N - 1);

    if (stageIdx === 0) {
      // 0. Hero: Növekedési horizont
      return {
        x: X0 + i * DX,
        y: 0.0,
        z: 0.0,
        sx: 1.18,
        sy: introH,
        sz: 0.34,
        rx: 0.0,
        ry: 0.0,
        rz: 0.0,
        goldWeight: i === N - 1 ? 1.0 : 0.0,
        shimmer: 0.0
      };
    }

    if (stageIdx === 1) {
      // 1. Előnyök & Statisztikák: Precíziós legyező-ív + nyugodt fényhullám
      const ang = (u - 0.5) * 1.45;
      const R = 5.4;
      const cx = 2.2, cy = -9.2, cz = -1.5;
      const wave = reduce ? 0 : Math.sin(t * 1.6 - i * 0.75);
      return {
        x: cx + Math.sin(ang) * R,
        y: cy + Math.cos(ang) * R - 3.6 + wave * 0.08,
        z: cz - Math.abs(u - 0.5) * 1.2 + wave * 0.14,
        sx: 0.72,
        sy: 3.1 + (1.0 - Math.abs(u - 0.5) * 2.0) * 0.9,
        sz: 0.28,
        rx: 0.08,
        ry: -0.22,
        rz: -ang * 0.85,
        goldWeight: i === 3 ? 1.0 : 0.0,
        shimmer: Math.max(0, wave) * 0.28
      };
    }

    if (stageIdx === 2) {
      // 2. Veszteség-kalkulátor: Lebegő vízszintes üveg–arany teraszok
      const floatY = reduce ? 0 : Math.sin(t * 1.15 + i * 0.8) * 0.11;
      return {
        x: -6.2 + i * 2.05,
        y: -21.8 + i * 0.78 + floatY,
        z: -1.4 + Math.sin(u * Math.PI) * 1.1,
        sx: 2.35,
        sy: 0.28,
        sz: 1.15,
        rx: 0.14,
        ry: 0.24 - u * 0.36,
        rz: 0.0,
        goldWeight: i === N - 1 ? 1.0 : 0.0,
        shimmer: 0.0
      };
    }

    if (stageIdx === 3) {
      // 3. Hogyan működik & Kinek ideális: Szimmetrikus építészeti oszlopkapu + arany gerenda
      if (i < 3) {
        const idx = i;
        return {
          x: -7.4 + idx * 0.95,
          y: -34.2,
          z: -1.8 + idx * 0.45,
          sx: 0.68,
          sy: 3.6 + idx * 0.45,
          sz: 0.36,
          rx: 0.0,
          ry: 0.18,
          rz: 0.0,
          goldWeight: 0.0,
          shimmer: 0.0
        };
      }
      if (i === 3) {
        const hoverY = reduce ? 0 : Math.sin(t * 0.9) * 0.06;
        return {
          x: 0.0,
          y: -29.5 + hoverY,
          z: -1.0,
          sx: 9.6,
          sy: 0.26,
          sz: 0.42,
          rx: 0.0,
          ry: 0.0,
          rz: 0.0,
          goldWeight: 1.0,
          shimmer: 0.1
        };
      }
      const idx = 6 - i;
      return {
        x: 7.4 - idx * 0.95,
        y: -34.2,
        z: -1.8 + idx * 0.45,
        sx: 0.68,
        sy: 3.6 + idx * 0.45,
        sz: 0.36,
        rx: 0.0,
        ry: -0.18,
        rz: 0.0,
        goldWeight: 0.0,
        shimmer: 0.0
      };
    }

    // 4. Csomagok & Konzultáció: Háromszintű prémium piedesztál
    if (i <= 1) {
      const sub = i - 0.5;
      return {
        x: -5.4 + sub * 1.15,
        y: -46.2,
        z: -1.5 - Math.abs(sub) * 0.3,
        sx: 0.95,
        sy: 2.35 + i * 0.25,
        sz: 0.45,
        rx: 0.0,
        ry: 0.14,
        rz: 0.0,
        goldWeight: 0.0,
        shimmer: 0.0
      };
    }
    if (i <= 4) {
      const sub = i - 3.0;
      const isCenter = i === 3;
      const elevate = isCenter && !reduce ? Math.sin(t * 1.1) * 0.07 : 0;
      return {
        x: sub * 1.25,
        y: -46.2 + elevate,
        z: -1.1 - Math.abs(sub) * 0.35,
        sx: isCenter ? 1.08 : 0.96,
        sy: isCenter ? 4.15 : 3.45,
        sz: isCenter ? 0.52 : 0.44,
        rx: 0.0,
        ry: -sub * 0.12,
        rz: 0.0,
        goldWeight: isCenter ? 1.0 : 0.0,
        shimmer: isCenter ? 0.12 : 0.0
      };
    }
    const sub = i - 5.5;
    return {
      x: 5.4 + sub * 1.15,
      y: -46.2,
      z: -1.5 - Math.abs(sub) * 0.3,
      sx: 0.95,
      sy: 2.95 - (i - 5) * 0.25,
      sz: 0.45,
      rx: 0.0,
      ry: -0.14,
      rz: 0.0,
      goldWeight: 0.0,
      shimmer: 0.0
    };
  }

  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  const _tmpColor = new THREE.Color();
  const _tmpEmissive = new THREE.Color();

  function updateChoreography(t, scrollU) {
    // Görgetési átmenet-zónák:
    // 0.00..0.22 -> Stage 0 -> 1
    // 0.22..0.46 -> Stage 1 -> 2
    // 0.46..0.70 -> Stage 2 -> 3
    // 0.70..0.93 -> Stage 3 -> 4
    const knots = [0.0, 0.22, 0.46, 0.70, 0.93];
    let sA = 0, sB = 0, segStart = 0, segEnd = 0.22;
    if (scrollU <= knots[1]) {
      sA = 0; sB = 1; segStart = knots[0]; segEnd = knots[1];
    } else if (scrollU <= knots[2]) {
      sA = 1; sB = 2; segStart = knots[1]; segEnd = knots[2];
    } else if (scrollU <= knots[3]) {
      sA = 2; sB = 3; segStart = knots[2]; segEnd = knots[3];
    } else {
      sA = 3; sB = 4; segStart = knots[3]; segEnd = knots[4];
    }

    const segSpan = Math.max(0.001, segEnd - segStart);
    const rawSegT = clamp((scrollU - segStart) / segSpan, 0, 1);

    for (let i = 0; i < N; i++) {
      const s = slabs[i];

      // Hero nyitó dominó-hullám (selymes easeOutQuint)
      const g = clamp((t - 0.18 - i * 0.09) / 0.95);
      let introH = s.tgt * (g <= 0 ? 0 : easeOutQuint(g));
      if (g >= 1 && !reduce) {
        introH *= 1 + 0.015 * Math.sin(t * 1.35 + i * 0.75);
      }
      introH = Math.max(introH, 0.03);

      // Késleltetett (staggered) átmenet elemenként, hogy hullámszerűen ússzanak át
      const staggerSpan = 0.28;
      const itemDelay = (i / (N - 1)) * staggerSpan;
      const localT = clamp((rawSegT - itemDelay) / (1 - staggerSpan), 0, 1);
      const blend = easeInOutQuint(localT);

      const pA = getStagePose(sA, i, introH, t);
      const pB = getStagePose(sB, i, introH, t);

      s.mesh.position.set(
        lerp(pA.x, pB.x, blend),
        lerp(pA.y, pB.y, blend),
        lerp(pA.z, pB.z, blend)
      );
      s.mesh.scale.set(
        lerp(pA.sx, pB.sx, blend),
        Math.max(0.03, lerp(pA.sy, pB.sy, blend)),
        lerp(pA.sz, pB.sz, blend)
      );
      s.mesh.rotation.set(
        lerpAngle(pA.rx, pB.rx, blend),
        lerpAngle(pA.ry, pB.ry, blend),
        lerpAngle(pA.rz, pB.rz, blend)
      );

      // Anyag-átmenet: a fókusz-elem selymesen pezsgőarannyá válik az adott szakaszban
      const goldW = lerp(pA.goldWeight, pB.goldWeight, blend);
      const shimmer = lerp(pA.shimmer, pB.shimmer, blend);

      _tmpColor.copy(s.baseBlue).lerp(CHAMPAGNE, goldW);
      if (shimmer > 0.001) {
        _tmpColor.lerp(new THREE.Color(0xffffff), shimmer * 0.35);
      }
      s.mat.color.copy(_tmpColor);

      _tmpEmissive.copy(DEEP_BLUE).lerp(GOLD_EMISSIVE, goldW);
      s.mat.emissive.copy(_tmpEmissive);
      s.mat.emissiveIntensity = lerp(0.06, 0.2, goldW) + shimmer * 0.25;
      s.mat.metalness = lerp(0.05, 0.84, goldW);
      s.mat.roughness = lerp(0.3, 0.2, goldW);
      s.mat.clearcoat = lerp(0.45, 0.65, goldW);
      s.mat.opacity = lerp(0.9, 0.97, goldW);
    }
  }

  // =========================================================================
  // 4. SIMA, CSILLAPÍTOTT KAMERA ÉS GÖRGETÉS-SZINKRON
  // =========================================================================
  let mx = 0, my = 0, tx = 0, ty = 0;
  let dist = 24, baseLookY = 4.55;
  let smoothScroll = 0;

  if (!reduce) {
    addEventListener('pointermove', e => {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  function placeCamera(t, dt) {
    mx += (tx - mx) * Math.min(1, dt * 2.5);
    my += (ty - my) * Math.min(1, dt * 2.5);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const rawScrollRatio = clamp(scrollY / maxScroll, 0, 1);
    smoothScroll += (rawScrollRatio - smoothScroll) * Math.min(1, dt * 5.2);

    const heroFade = 1 - clamp(scrollY / (innerHeight * 0.48), 0, 1);
    const intro = easeOutCubic(clamp(t / 2.2));
    const scrollWorldY = -smoothScroll * 50.5;

    camera.position.set(
      mx * 1.05 + Math.sin(t * 0.12) * 0.24,
      4.3 + (1 - intro) * 1.35 - my * 0.45 + scrollWorldY,
      dist * (1 + (1 - intro) * 0.14)
    );
    camera.lookAt(mx * 0.3, baseLookY + scrollWorldY, -1.0 * smoothScroll);

    return { heroFade };
  }

  // Lebegő HTML címkék vetítése (csak a Hero-ban)
  const tags = (o.tags || []).map((el, k) => ({ el, k, v: new THREE.Vector3() }));
  function updateTags(t, heroFade) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    camera.updateMatrixWorld();

    tags.forEach(tg => {
      const idx = tg.k ? N - 1 : 0;
      const s = slabs[idx];
      const yOffset = tg.k ? 0.65 : 0.42;
      tg.v.set(s.mesh.position.x, s.mesh.position.y + s.mesh.scale.y + yOffset, s.mesh.position.z).project(camera);

      const x = (tg.v.x * 0.5 + 0.5) * w;
      const y = (-tg.v.y * 0.5 + 0.5) * h;
      const half = tg.el.offsetWidth / 2;
      const cx = clamp(x, half + 12, w - half - 12);

      tg.el.style.transform = `translate(${(cx - half).toFixed(1)}px, ${(y - tg.el.offsetHeight - 6).toFixed(1)}px)`;
      tg.el.style.setProperty('--ax', (x - cx).toFixed(1) + 'px');

      const visibleTime = t > (tg.k ? 1.45 : 0.65);
      tg.el.classList.toggle('on', visibleTime && heroFade > 0.55);
    });
  }

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    dist = clamp(10.6 / (Math.tan(15 * Math.PI / 180) * camera.aspect), 21, 95);
    baseLookY = camera.aspect < 1 ? 4.8 + (1 - camera.aspect) * 5.2 : 4.55;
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
    if (document.hidden) return;
    if (!reduce) t += dt;

    const { heroFade } = placeCamera(t, reduce ? 0 : dt);
    updateChoreography(t, smoothScroll);

    const prog = clamp((t - 0.3) / 1.4);
    updateHeroAccents(prog, heroFade);

    updateTags(t, heroFade);
    renderer.render(scene, camera);
  })(performance.now());
};