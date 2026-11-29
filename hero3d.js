window.initHero3D = function (stage, o) {
  const THREE = window.THREE;
  const canvas = stage.querySelector('canvas');
  const reduce = o.reduce;
  const css = getComputedStyle(document.documentElement);
  const col = (n, d) => new THREE.Color(css.getPropertyValue(n).trim() || d);

  const BLUE = col('--accent', '#2f54eb');         // Pontos fő kék (#2f54eb)
  const BG = col('--bg', '#f5f7fa');
  const DARKEST_BLUE = new THREE.Color('#070f2c'); // Legelső, legsötétebb éjkék oszlop
  const DEEP_EMISSIVE = new THREE.Color('#0c1b4d');
  const LOSS_RED = col('--bad', '#d92d20');        // Veszteség-kalkulátor elfolyó bevétel színe
  const LOSS_EMISSIVE = new THREE.Color('#7f1d1d');

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
  const easeOutQuint = x => 1 - Math.pow(1 - x, 5);
  const easeInOutQuint = x => (x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.0072);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 240);

  // Tiszta, kiegyensúlyozott stúdió világítás, hogy a kék árnyalatok és a #2f54eb fő kék hűen jelenjenek meg
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const hemi = new THREE.HemisphereLight(0xffffff, 0xc7d2fe, 0.95);
  hemi.position.set(0, 24, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(-7, 18, 15);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
  rimLight.position.set(11, 8, 12);
  scene.add(rimLight);

  // =========================================================================
  // 1. A 7 ÉPÍTÉSZETI MONOLIT-OSZLOP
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
    g.addColorStop(0, 'rgba(11, 16, 32, 0.22)');
    g.addColorStop(0.55, 'rgba(47, 84, 235, 0.08)');
    g.addColorStop(1, 'rgba(11, 16, 32, 0)');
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
    new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.75 })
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

  // Egységméretű (1 x 1 x 1) lekerekített élű oszlop, talpa y=0-n
  const slabGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1, 1, 0.14), {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 14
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
    // Az utolsó oszlop (i === N - 1) pontosan a main kék (#2f54eb),
    // előtte pedig balról jobbra egyre sötétebb kék árnyalatok (#070f2c -> #2747c7).
    const shadeT = Math.pow(u, 1.15);
    const stepBlue = DARKEST_BLUE.clone().lerp(BLUE, shadeT);

    const mat = new THREE.MeshPhysicalMaterial({
      color: stepBlue.clone(),
      emissive: DEEP_EMISSIVE.clone(),
      emissiveIntensity: i === N - 1 ? 0.16 : 0.05,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.94
    });

    const mesh = new THREE.Mesh(slabGeo, mat);
    root.add(mesh);

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.75, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(X0 + i * DX, 0.005, 0.04);
    heroFloorGroup.add(sh);
    shadows.push(sh);

    slabs.push({
      mesh,
      mat,
      stepBlue,
      tgt: heroTargets[i]
    });
  }

  // =========================================================================
  // 2. HERO NÖVEKEDÉSI ÍV & FŐ KÉK GRÁDIENS FÜGGÖNY
  // =========================================================================
const CURVE_SAMPLES = 96;
const curveZ = 0.24;
const LINE_WIDTH = 0.042; // Itt tudod állítani a nyíl szárának vastagságát

// 5 mp-es ciklus beállításai
const ARROW_CYCLE = 5.0; // Teljes ciklusidő (mp)
const ARROW_DRAW = 1.2;  // Kirajzolás ideje (mp)
const ARROW_FADE = 0.45; // Elhalványulás ideje a ciklus végén (mp)
const arrowClock = new THREE.Clock();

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

// Vastagított kék (#2f54eb) növekedési trendvonal (szalag mesh)
const horizonLineGeo = new THREE.BufferGeometry();
const horizonLinePos = new Float32Array(CURVE_SAMPLES * 2 * 3);
horizonLineGeo.setIndex(curtainIdx);
horizonLineGeo.setAttribute('position', new THREE.BufferAttribute(horizonLinePos, 3).setUsage(THREE.DynamicDrawUsage));

const horizonLineMat = new THREE.MeshBasicMaterial({
  color: BLUE,
  transparent: true,
  opacity: 0.92,
  side: THREE.DoubleSide,
  depthWrite: false
});
const horizonLine = new THREE.Mesh(horizonLineGeo, horizonLineMat);
horizonLine.frustumCulled = false;
heroFloorGroup.add(horizonLine);

// Arányosan nagyobb nyílhegy a vastagabb szárhoz
const arrowShape = new THREE.Shape();
arrowShape.moveTo(0.21, 0);
arrowShape.lineTo(-0.12, 0.115);
arrowShape.lineTo(-0.05, 0);
arrowShape.lineTo(-0.12, -0.115);
arrowShape.closePath();

const arrowHeadGeo = new THREE.ShapeGeometry(arrowShape);
const arrowHeadMat = new THREE.MeshBasicMaterial({
  color: BLUE,
  transparent: true,
  opacity: 0.92,
  side: THREE.DoubleSide,
  depthWrite: false
});
const arrowHead = new THREE.Mesh(arrowHeadGeo, arrowHeadMat);
arrowHead.frustumCulled = false;
heroFloorGroup.add(arrowHead);

let headlineRevealed = false;

function updateHeroAccents(prog, heroFade) {
  heroFloorGroup.visible = heroFade > 0.01;
  if (!heroFloorGroup.visible) return;

  const cycleTime = arrowClock.getElapsedTime() % ARROW_CYCLE;

  // 1. Kirajzolás (0 -> 1.2 mp)
  const rawT = clamp(cycleTime / ARROW_DRAW, 0, 1);
  const loopProg = 1 - Math.pow(1 - rawT, 3);
  const activeProg = prog * loopProg;

  // Egyszeri, késleltetett megjelenítés a nyíl beérkezése után (+350 ms)
  if (!headlineRevealed && activeProg >= 0.98) {
    headlineRevealed = true;
    setTimeout(() => {
      const taglineEl = document.getElementById('hero-tagline');
      if (taglineEl) {
        taglineEl.classList.add('is-visible');
      }
    }, 350);
  }

  // 2. Lágy elhalványulás a ciklus utolsó 0.45 másodpercében
  const fadeStart = ARROW_CYCLE - ARROW_FADE;
  const fadeT = cycleTime > fadeStart
    ? clamp((ARROW_CYCLE - cycleTime) / ARROW_FADE, 0, 1)
    : 1;
  const resetFade = fadeT * fadeT * (3 - 2 * fadeT);

  const ctrlPts = slabs.map((s, i) => new THREE.Vector3(X0 + i * DX, s.mesh.scale.y + 0.34, curveZ));
  const fullCurve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.45);
  const clampedProg = clamp(activeProg, 0.001, 1);
  const halfWidth = LINE_WIDTH * 0.5;

  for (let k = 0; k < CURVE_SAMPLES; k++) {
    const s = (k / (CURVE_SAMPLES - 1)) * clampedProg;
    const pt = fullCurve.getPoint(s);
    const tan = fullCurve.getTangent(s);

    // Merőleges irányvektor az XY síkban a vonalvastagsághoz
    const len = Math.hypot(-tan.y, tan.x) || 1;
    const ox = (-tan.y / len) * halfWidth;
    const oy = (tan.x / len) * halfWidth;

    const vi = k * 2;

    // Vastagított vonal felső és alsó éle
    horizonLinePos[vi * 3] = pt.x + ox;
    horizonLinePos[vi * 3 + 1] = pt.y + oy;
    horizonLinePos[vi * 3 + 2] = pt.z;

    horizonLinePos[(vi + 1) * 3] = pt.x - ox;
    horizonLinePos[(vi + 1) * 3 + 1] = pt.y - oy;
    horizonLinePos[(vi + 1) * 3 + 2] = pt.z;

    // Alatta lévő gradiens függöny
    curtainPos[vi * 3] = pt.x;
    curtainPos[vi * 3 + 1] = pt.y;
    curtainPos[vi * 3 + 2] = pt.z - 0.02;

    curtainPos[(vi + 1) * 3] = pt.x;
    curtainPos[(vi + 1) * 3 + 1] = 0.02;
    curtainPos[(vi + 1) * 3 + 2] = pt.z - 0.02;

    curtainCol[vi * 4] = BLUE.r;
    curtainCol[vi * 4 + 1] = BLUE.g;
    curtainCol[vi * 4 + 2] = BLUE.b;
    curtainCol[vi * 4 + 3] = 0.14 * heroFade * resetFade * (activeProg > 0.02 ? 1 : 0);

    curtainCol[(vi + 1) * 4] = BLUE.r;
    curtainCol[(vi + 1) * 4 + 1] = BLUE.g;
    curtainCol[(vi + 1) * 4 + 2] = BLUE.b;
    curtainCol[(vi + 1) * 4 + 3] = 0.0;
  }
  horizonLineGeo.attributes.position.needsUpdate = true;
  curtainGeo.attributes.position.needsUpdate = true;
  curtainGeo.attributes.color.needsUpdate = true;

  // Nyílhegy pozicionálása és elforgatása a görbe aktuális végpontján
  const tipPt = fullCurve.getPoint(clampedProg);
  const tangent = fullCurve.getTangent(clampedProg);
  arrowHead.position.copy(tipPt);
  arrowHead.rotation.z = Math.atan2(tangent.y, tangent.x);

  const isVisible = activeProg > 0.02 && resetFade > 0.005;
  horizonLine.visible = isVisible;
  arrowHead.visible = isVisible;

  horizonLineMat.opacity = 0.92 * heroFade * resetFade;
  arrowHeadMat.opacity = 0.92 * heroFade * resetFade;
  baseLine.material.opacity = 0.75 * heroFade;
  shadows.forEach(sh => { sh.material.opacity = 0.75 * heroFade; });
}

  // =========================================================================
  // 3. TÉMÁHOZ KAPCSOLÓDÓ 7 ÁLLAPOT (Minden szekcióhoz saját üzleti logika)
  // =========================================================================
  let smoothCalcMissed = 3;
  let smoothCalcAvg = 80000;
  let smoothCalcConv = 40;
  let smoothStepsProg = 0;
  let smoothInd = [-1, -1, -1, -1].map(() => 0);
  let smoothPkg = [0, 0, 0];
  let smoothFormProg = 0;

  function getStagePose(stageIdx, i, introH, t) {
    const u = i / (N - 1);

    // 0. HERO: Növekedési lépcső ("A vállalkozásod most" -> "A vállalkozásod potenciálja")
    // Az utolsó oszlop pontos fő kék (#2f54eb), előtte egyre sötétebb kék.
    if (stageIdx === 0) {
      return {
        x: X0 + i * DX,
        y: 0.0,
        z: 0.0,
        sx: 1.18,
        sy: introH,
        sz: 0.36,
        rx: 0.0,
        ry: 0.0,
        rz: 0.0,
        colorMode: 'stepBlue',
        accentBoost: i === N - 1 ? 1.0 : 0.0,
        lossWeight: 0.0
      };
    }

    // 1. ELŐNYÖK & STATISZTIKÁK: 7 napos / 0–24 órás foglalási óramű
    // Hétfőtől vasárnapig 7 egyenletes idősáv, amelyeken nyugodt, folyamatos 0–24 pásztázó
    // foglalási hullám halad végig (vizualizálva, hogy munka közben is telik a naptár).
    if (stageIdx === 1) {
      const scanPos = reduce ? 3.0 : ((t * 1.35) % (N + 1.5)) - 0.75;
      const distToScan = Math.abs(i - scanPos);
      const activePulse = Math.max(0, 1 - distToScan / 1.65);
      return {
        x: -6.3 + i * 2.1,
        y: -12.6,
        z: -1.4 + activePulse * 0.45,
        sx: 0.92,
        sy: 2.35 + activePulse * 1.35,
        sz: 0.34,
        rx: 0.0,
        ry: 0.0,
        rz: 0.0,
        colorMode: 'stepBlue',
        accentBoost: activePulse * 0.95,
        lossWeight: 0.0
      };
    }

    // 2. VESZTESÉG-KALKULÁTOR: Élő bevételi mérleg (Elfolyó hívások vs. Megtérülés)
    // A csúszkák valós idejű értékei határozzák meg az oszlopok magasságát és a piros (elvesztett)
    // vs. fő kék (megmentett / megtérülés feletti) arányt.
    if (stageIdx === 2) {
      const missedNorm = clamp((smoothCalcMissed - 1) / 29, 0, 1);
      const avgNorm = clamp((smoothCalcAvg - 15000) / 485000, 0, 1);
      const convNorm = clamp((smoothCalcConv - 10) / 70, 0, 1);
      const revenueIntensity = clamp(missedNorm * 0.45 + avgNorm * 0.35 + convNorm * 0.2, 0.08, 1);

      // Az első oszlopok a fel nem vett hívások miatti veszteséget (pirosas árnyalat),
      // a felsőbb oszlopok a rendszerrel megmentett tiszta bevételt (#2f54eb) mutatják.
      const savedRatio = clamp(0.28 + avgNorm * 0.55 + convNorm * 0.17, 0.25, 0.86);
      const thresholdIdx = (1 - savedRatio) * (N - 1);
      const isSaved = i >= thresholdIdx;

      const barH = 1.15 + (0.35 + 0.65 * u) * (1.2 + revenueIntensity * 3.1);
      return {
        x: -6.3 + i * 2.1,
        y: -21.8,
        z: -1.4 + (isSaved ? 0.25 : -0.15),
        sx: 1.05,
        sy: barH,
        sz: 0.38,
        rx: 0.0,
        ry: 0.0,
        rz: 0.0,
        colorMode: isSaved ? 'mainBlue' : 'lossRed',
        accentBoost: isSaved ? (0.45 + 0.55 * u) : 0.0,
        lossWeight: isSaved ? 0.0 : clamp((thresholdIdx - i + 0.7) / 2.2, 0.35, 0.92)
      };
    }

    // 3. HOGYAN MŰKÖDIK: 3-lépcsős automatizált ügyfélszerző folyamat
    // A 7 oszlop 3 egyre magasodó lépcsőfokba rendeződik (1: Bekérés, 2: Kivitelezés, 3: 0–24 Foglalás),
    // szinkronban a görgetésre felúszó 3 buborékkal, balról jobbra haladó adat-impulzussal.
    if (stageIdx === 3) {
      const stepGroup = i < 2 ? 0 : (i < 4 ? 1 : 2);
      const groupHeights = [1.85, 3.05, 4.35];
      const groupX = [-4.9, 0.0, 4.9];
      const localOffset = stepGroup === 0 ? (i - 0.5) * 1.15 : (stepGroup === 1 ? (i - 2.5) * 1.15 : (i - 5.0) * 1.12);

      // Balról jobbra haladó folyamat-impulzus (1 -> 2 -> 3. lépés)
      const flowPos = reduce ? 2 : ((t * 1.1) % 3.6);
      const flowHit = Math.max(0, 1 - Math.abs(stepGroup - flowPos) / 0.85);
      const stepLift = clamp((smoothStepsProg - stepGroup * 0.22) / 0.45, 0, 1);

      return {
        x: groupX[stepGroup] + localOffset,
        y: -30.6 - (1 - stepLift) * 0.65,
        z: -1.5 + stepGroup * 0.28 + flowHit * 0.25,
        sx: 0.92,
        sy: groupHeights[stepGroup] * (0.65 + 0.35 * stepLift) + flowHit * 0.22,
        sz: 0.36,
        rx: 0.0,
        ry: 0.0,
        rz: 0.0,
        colorMode: 'stepBlue',
        accentBoost: clamp(stepGroup * 0.35 + flowHit * 0.65, 0, 1),
        lossWeight: 0.0
      };
    }

    // 4. KINEK IDEÁLIS: 4 iparági pillér (2x2-es rácsot keretező szektor-oszlopok)
    // Ha a felhasználó rámutat valamelyik iparági kártyára (0..3), az ahhoz tartozó
    // oszlopcsoport megemelkedik és fő kékben világít.
    if (stageIdx === 4) {
      // Kétoldalt szimmetrikus építészeti pillérek, 4 szektorra osztva:
      // Szektor 0 (Épületgépészet): i=0,1 | Szektor 1 (Autóipar): i=5,6
      // Szektor 2 (Egészségügy): i=2   | Szektor 3 (Személyes szolgáltatások): i=3,4
      const sectorMap = [0, 0, 2, 3, 3, 1, 1];
      const secId = sectorMap[i];
      const indGlow = smoothInd[secId] || 0;

      const xPositions = [-7.2, -5.95, -4.7, 0.0, 4.7, 5.95, 7.2];
      const baseHeights = [3.4, 2.8, 2.3, 2.1, 2.3, 2.8, 3.4];

      return {
        x: xPositions[i],
        y: -39.2 + indGlow * 0.35,
        z: -1.7 + indGlow * 0.55,
        sx: 0.86,
        sy: baseHeights[i] + indGlow * 1.15,
        sz: 0.36,
        rx: 0.0,
        ry: i < 3 ? 0.14 : (i > 3 ? -0.14 : 0.0),
        rz: 0.0,
        colorMode: 'stepBlue',
        accentBoost: clamp(0.18 + indGlow * 0.82, 0, 1),
        lossWeight: 0.0
      };
    }

    // 5. CSOMAGOK ÉS ÁRAK: Háromszintű csomag-pódium
    // Bal: Alap (i=0,1) | Közép: 0–24 Ügyfélszerző – Ajánlott (i=2,3,4) | Jobb: Prémium (i=5,6)
    if (stageIdx === 5) {
      const pkgIdx = i <= 1 ? 0 : (i <= 4 ? 1 : 2);
      const hoverBoost = smoothPkg[pkgIdx] || 0;

      if (pkgIdx === 0) {
        const sub = i - 0.5;
        return {
          x: -5.4 + sub * 1.1,
          y: -47.6 + hoverBoost * 0.25,
          z: -1.5 + hoverBoost * 0.35,
          sx: 0.94,
          sy: 2.35 + i * 0.25 + hoverBoost * 0.55,
          sz: 0.42,
          rx: 0.0,
          ry: 0.12,
          rz: 0.0,
          colorMode: 'stepBlue',
          accentBoost: clamp(0.2 + hoverBoost * 0.8, 0, 1),
          lossWeight: 0.0
        };
      }
      if (pkgIdx === 1) {
        const sub = i - 3.0;
        const isCenter = i === 3;
        return {
          x: sub * 1.22,
          y: -47.6 + hoverBoost * 0.32,
          z: -1.05 + hoverBoost * 0.45,
          sx: isCenter ? 1.08 : 0.96,
          sy: (isCenter ? 4.35 : 3.65) + hoverBoost * 0.55,
          sz: isCenter ? 0.5 : 0.42,
          rx: 0.0,
          ry: -sub * 0.1,
          rz: 0.0,
          colorMode: 'mainBlue',
          accentBoost: 1.0,
          lossWeight: 0.0
        };
      }
      const sub = i - 5.5;
      return {
        x: 5.4 + sub * 1.1,
        y: -47.6 + hoverBoost * 0.25,
        z: -1.5 + hoverBoost * 0.35,
        sx: 0.94,
        sy: 3.15 - (i - 5) * 0.25 + hoverBoost * 0.55,
        sz: 0.42,
        rx: 0.0,
        ry: -0.12,
        rz: 0.0,
        colorMode: 'stepBlue',
        accentBoost: clamp(0.45 + hoverBoost * 0.55, 0, 1),
        lossWeight: 0.0
      };
    }

    // 6. GYIK & KONZULTÁCIÓ: Összezáró konverziós kapu
    // Az űrlap mezőinek kitöltése közben kívülről befelé haladva fő kék (#2f54eb) színbe zár.
    const distFromCenter = Math.abs(i - 3) / 3; // 1.0 szélen -> 0.0 középen
    const gateLock = clamp((smoothFormProg - (1 - distFromCenter) * 0.65) / 0.35, 0, 1);
    const side = i < 3 ? -1 : (i > 3 ? 1 : 0);
    const wingIdx = side === 0 ? 0 : (side < 0 ? 3 - i : i - 3);

    return {
      x: side * (4.8 + wingIdx * 1.05),
      y: -56.4 + gateLock * 0.22,
      z: -1.6 + (3 - wingIdx) * 0.22,
      sx: side === 0 ? 1.0 : 0.85,
      sy: (side === 0 ? 1.55 : 2.8 + wingIdx * 0.45) + gateLock * 0.4,
      sz: 0.38,
      rx: 0.0,
      ry: -side * 0.16,
      rz: 0.0,
      colorMode: 'stepBlue',
      accentBoost: clamp(0.25 + gateLock * 0.75, 0, 1),
      lossWeight: 0.0
    };
  }

  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  const _targetColor = new THREE.Color();
  const _targetEmissive = new THREE.Color();

  function updateChoreography(t, scrollU, dt) {
    // Külső interaktív állapotok simítása (kalkulátor, lépések, iparágak, csomagok, űrlap)
    const st = window.__hero3dState || {};
    const c = st.calc || { missed: 3, avg: 80000, conv: 40 };
    const kLerp = Math.min(1, dt * 6.5 || 1);

    smoothCalcMissed = lerp(smoothCalcMissed, c.missed || 3, kLerp);
    smoothCalcAvg = lerp(smoothCalcAvg, c.avg || 80000, kLerp);
    smoothCalcConv = lerp(smoothCalcConv, c.conv || 40, kLerp);
    smoothStepsProg = lerp(smoothStepsProg, st.stepsProgress || 0, kLerp);
    smoothFormProg = lerp(smoothFormProg, st.formProgress || 0, kLerp);

    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const target = st.activeIndustry === sIdx ? 1 : 0;
      smoothInd[sIdx] = lerp(smoothInd[sIdx], target, kLerp);
    }
    for (let pIdx = 0; pIdx < 3; pIdx++) {
      const target = st.activePkgCol === (pIdx + 1) ? 1 : 0;
      smoothPkg[pIdx] = lerp(smoothPkg[pIdx], target, kLerp);
    }

    // Görgetési átmenet-zónák a 7 szekcióhoz igazítva:
    // 0: Hero (0.00 -> 0.14)
    // 1: Előnyök & Statisztikák (0.14 -> 0.30)
    // 2: Veszteség-kalkulátor (0.30 -> 0.47)
    // 3: Hogyan működik (0.47 -> 0.62)
    // 4: Kinek ideális (0.62 -> 0.77)
    // 5: Csomagok és árak (0.77 -> 0.90)
    // 6: GYIK & Konzultáció (0.90 -> 1.00)
    const knots = [0.0, 0.14, 0.30, 0.47, 0.62, 0.77, 0.90];
    let sA = 0, sB = 1, segStart = 0.0, segEnd = 0.14;
    for (let k = 0; k < knots.length - 1; k++) {
      if (scrollU <= knots[k + 1] || k === knots.length - 2) {
        sA = k;
        sB = k + 1;
        segStart = knots[k];
        segEnd = knots[k + 1];
        break;
      }
    }

    const segSpan = Math.max(0.001, segEnd - segStart);
    const rawSegT = clamp((scrollU - segStart) / segSpan, 0, 1);

    for (let i = 0; i < N; i++) {
      const s = slabs[i];

      // Hero nyitó dominó-hullám (selymes easeOutQuint)
      const g = clamp((t - 0.18 - i * 0.09) / 0.95);
      let introH = s.tgt * (g <= 0 ? 0 : easeOutQuint(g));
      if (g >= 1 && !reduce) {
        introH *= 1 + 0.012 * Math.sin(t * 1.3 + i * 0.75);
      }
      introH = Math.max(introH, 0.03);

      // Késleltetett (staggered) átmenet oszloponként
      const staggerSpan = 0.24;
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

      // Színinterpoláció: alapértelmezetten az egyre sötétebb kék -> fő kék (#2f54eb) skála,
      // a kalkulátornál pedig az elfolyó hívásoknál finom piros veszteség-jelzés.
      const accentBoost = lerp(pA.accentBoost, pB.accentBoost, blend);
      const lossWeight = lerp(pA.lossWeight, pB.lossWeight, blend);

      _targetColor.copy(s.stepBlue).lerp(BLUE, accentBoost);
      if (lossWeight > 0.001) {
        _targetColor.lerp(LOSS_RED, lossWeight);
      }
      s.mat.color.copy(_targetColor);

      _targetEmissive.copy(DEEP_EMISSIVE).lerp(BLUE, accentBoost * 0.45);
      if (lossWeight > 0.001) {
        _targetEmissive.lerp(LOSS_EMISSIVE, lossWeight * 0.7);
      }
      s.mat.emissive.copy(_targetEmissive);
      s.mat.emissiveIntensity = 0.05 + accentBoost * 0.12 + lossWeight * 0.08;
      s.mat.opacity = lerp(0.92, 0.98, Math.max(accentBoost, lossWeight));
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
    const scrollWorldY = -smoothScroll * 60.5;

    camera.position.set(
      mx * 0.95 + Math.sin(t * 0.12) * 0.2,
      4.3 + (1 - intro) * 1.35 - my * 0.42 + scrollWorldY,
      dist * (1 + (1 - intro) * 0.14)
    );
    camera.lookAt(mx * 0.28, baseLookY + scrollWorldY, -1.0 * smoothScroll);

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
    updateChoreography(t, smoothScroll, reduce ? 1 : dt);

    const prog = clamp((t - 0.3) / 1.4);
    updateHeroAccents(prog, heroFade);

    updateTags(t, heroFade);
    renderer.render(scene, camera);
  })(performance.now());
};