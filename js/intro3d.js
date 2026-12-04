import * as THREE from "three";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/**
 * Convert 512x512 SVG coordinates (center 256, 256, Y down)
 * into centered 3D space coordinates (Y up, scale ~ 1/110).
 */
const SVG_SCALE = 1 / 110;
const to3D = (x, y) => [(x - 256) * SVG_SCALE, (256 - y) * SVG_SCALE];

/**
 * Create a soft circular sprite texture for restrained atmospheric particles.
 */
function createParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(241, 243, 247, 0.95)");
  grad.addColorStop(0.35, "rgba(0, 217, 245, 0.35)");
  grad.addColorStop(1, "rgba(8, 9, 13, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Apply the exact horizontal Cyan -> Electric Blue -> Purple gradient
 * across the extruded EH monogram vertices.
 */
function applyBrandVertexGradient(geometry) {
  const pos = geometry.attributes.position;
  geometry.computeBoundingBox();
  const minX = geometry.boundingBox.min.x;
  const maxX = geometry.boundingBox.max.x;
  const span = Math.max(0.001, maxX - minX);

  const cCyan = new THREE.Color(0x00d9f5);
  const cBlue = new THREE.Color(0x287bff);
  const cPurple = new THREE.Color(0x873bff);
  const temp = new THREE.Color();

  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = clamp01((pos.getX(i) - minX) / span);
    if (t < 0.5) {
      temp.copy(cCyan).lerp(cBlue, t * 2);
    } else {
      temp.copy(cBlue).lerp(cPurple, (t - 0.5) * 2);
    }
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/**
 * Build the exact unified EH monogram geometry matching the original logo.
 */
function createExactMonogramGeometry() {
  const pts = [
    [166, 174],
    [276, 174],
    [250, 200],
    [174, 200],
    [174, 232],
    [258, 232],
    [232, 258],
    [174, 258],
    [174, 292],
    [246, 292],
    [246, 258],
    [272, 232],
    [340, 232],
    [340, 192],
    [370, 162],
    [370, 318],
    [340, 318],
    [340, 260],
    [274, 260],
    [274, 314],
    [246, 342],
    [246, 318],
    [166, 318],
    [142, 294],
    [142, 198]
  ];

  const shape = new THREE.Shape();
  const [sx, sy] = to3D(pts[0][0], pts[0][1]);
  shape.moveTo(sx, sy);
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = to3D(pts[i][0], pts[i][1]);
    shape.lineTo(px, py);
  }
  shape.closePath();

  const extrudeSettings = {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.translate(0, 0, -extrudeSettings.depth / 2);
  applyBrandVertexGradient(geo);
  return geo;
}

/**
 * Create a tapered luminous crescent arc for the circular ring.
 */
function createCrescentArc(radius, startAngle, endAngle, colorStart, colorEnd) {
  const segments = 96;
  const positions = [];
  const colors = [];
  const c1 = new THREE.Color(colorStart);
  const c2 = new THREE.Color(colorEnd);
  const temp = new THREE.Color();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = startAngle + (endAngle - startAngle) * t;
    // Taper thickness to 0 at both tips, thickest in the middle-left/right
    const taper = Math.sin(Math.PI * t);
    const halfWidth = 0.004 + taper * 0.019;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    positions.push((radius - halfWidth) * cos, (radius - halfWidth) * sin, 0);
    positions.push((radius + halfWidth) * cos, (radius + halfWidth) * sin, 0);

    temp.copy(c1).lerp(c2, t);
    colors.push(temp.r, temp.g, temp.b);
    colors.push(temp.r, temp.g, temp.b);
  }

  const indices = [];
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Start the 9.5-second 5-phase 3D EventHorizon intro sequence.
 */
export function startIntro3D(canvas, { onShowBrand, onShowSlogan, onComplete, onError } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (err) {
    if (onError) onError(err);
    return { dispose: () => {} };
  }

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090d);
  scene.fog = new THREE.FogExp2(0x08090d, 0.07);

  const camera = new THREE.PerspectiveCamera(
    36,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    60
  );

  const updateCameraFraming = () => {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.8 ? 9.6 : aspect < 1.2 ? 7.8 : 6.4;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  updateCameraFraming();

  // Subtle neutral studio lighting + restrained cyan/purple rim accents
  const ambientLight = new THREE.AmbientLight(0x141824, 0.3);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf1f3f7, 0);
  keyLight.position.set(0.5, 2.2, 4.5);
  scene.add(keyLight);

  const cyanLight = new THREE.PointLight(0x00d9f5, 0, 12, 1.8);
  cyanLight.position.set(-2.6, 1.2, 2.6);
  scene.add(cyanLight);

  const purpleLight = new THREE.PointLight(0x873bff, 0, 12, 1.8);
  purpleLight.position.set(2.6, -1.2, 2.4);
  scene.add(purpleLight);

  // Restrained floating particles
  const particleCount = isMobile ? 55 : 110;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    particlePositions[i3] = (Math.random() - 0.5) * 14;
    particlePositions[i3 + 1] = (Math.random() - 0.5) * 8;
    particlePositions[i3 + 2] = (Math.random() - 0.5) * 7 - 2;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));

  const particleTexture = createParticleTexture();
  const particleMat = new THREE.PointsMaterial({
    size: isMobile ? 0.065 : 0.055,
    color: 0xa1a6b3,
    map: particleTexture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Root logo group
  const logoGroup = new THREE.Group();
  logoGroup.position.y = 0.28;
  scene.add(logoGroup);

  // 1. Circular luminous arcs (top cyan->blue->purple, bottom purple->blue->cyan)
  const ringRadius = 148 * SVG_SCALE;
  const topArcGeo = createCrescentArc(
    ringRadius,
    Math.PI * 0.14,
    Math.PI * 0.96,
    0x873bff,
    0x00d9f5
  );
  const topArcMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  });
  const topArc = new THREE.Mesh(topArcGeo, topArcMat);

  const bottomArcGeo = createCrescentArc(
    ringRadius,
    -Math.PI * 0.86,
    -Math.PI * 0.04,
    0x00d9f5,
    0x873bff
  );
  const bottomArcMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  });
  const bottomArc = new THREE.Mesh(bottomArcGeo, bottomArcMat);

  logoGroup.add(topArc, bottomArc);

  // 2. Horizontal circuit lines (9 staggered traces on each side, matching the original)
  const circuitGroup = new THREE.Group();
  logoGroup.add(circuitGroup);

  // [ySvg, startXOffsetFromCenter, lengthSvg]
  const circuitRows = [
    [206, 152, 40],
    [218, 154, 54],
    [230, 155, 74],
    [242, 155, 92],
    [254, 156, 108],
    [266, 155, 94],
    [278, 155, 76],
    [290, 154, 62],
    [302, 152, 46]
  ];

  const lineBaseGeo = new THREE.BoxGeometry(1, 0.011, 0.011);
  const nodeGeo = new THREE.SphereGeometry(0.022, 12, 12);
  const circuitItems = [];

  circuitRows.forEach(([ySvg, startOffset, lenSvg]) => {
    const y = (256 - ySvg) * SVG_SCALE;
    const startDist = startOffset * SVG_SCALE;
    const len = lenSvg * SVG_SCALE;

    [-1, 1].forEach((side) => {
      const color = side === -1 ? 0x00d9f5 : 0x873bff;
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0
      });
      const line = new THREE.Mesh(lineBaseGeo, mat);
      line.position.set(side * startDist, y, -0.01);
      line.scale.x = 0.001;

      const node = new THREE.Mesh(nodeGeo, mat);
      node.position.set(side * (startDist + len), y, -0.01);
      node.scale.setScalar(0.001);

      circuitGroup.add(line, node);
      circuitItems.push({ line, node, mat, side, startDist, len });
    });
  });

  // 3. Exact extruded EH monogram
  const monogramGeo = createExactMonogramGeometry();
  const monogramMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    emissive: 0x0b1a36,
    emissiveIntensity: 0.45,
    metalness: 0.35,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0
  });
  const monogramMesh = new THREE.Mesh(monogramGeo, monogramMat);
  logoGroup.add(monogramMesh);

  // Subtle pointer parallax
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const handlePointerMove = (e) => {
    pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  };
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("resize", updateCameraFraming, { passive: true });

  // 9.5-second 5-phase timeline
  const startTime = performance.now();
  let brandShown = false;
  let sloganShown = false;
  let completed = false;
  let rafId = 0;

  const animate = (now) => {
    const elapsed = (now - startTime) / 1000;

    // Phase 1 (0 - 2.0s): Atmospheric opening
    const p1 = easeOutCubic(elapsed / 2.0);
    ambientLight.intensity = 0.25 + p1 * 0.65;
    particleMat.opacity = p1 * 0.42;
    cyanLight.intensity = p1 * 2.2;
    purpleLight.intensity = p1 * 2.0;

    // Phase 2 (2.0 - 4.0s): Ring formation & horizontal circuit lines
    const pRing = easeInOutCubic((elapsed - 1.8) / 1.8);
    topArcMat.opacity = pRing * 0.95;
    bottomArcMat.opacity = pRing * 0.95;
    topArc.rotation.z = (1 - pRing) * -0.55;
    bottomArc.rotation.z = (1 - pRing) * -0.55;

    const pCircuits = easeOutCubic((elapsed - 2.4) / 1.5);
    circuitItems.forEach(({ line, node, mat, side, startDist, len }) => {
      mat.opacity = pCircuits * 0.88;
      const curLen = Math.max(0.001, len * pCircuits);
      line.scale.x = curLen;
      line.position.x = side * (startDist + curLen / 2);
      node.scale.setScalar(pCircuits > 0.65 ? easeOutCubic((pCircuits - 0.65) / 0.35) : 0.001);
    });

    // Phase 3 (4.0 - 6.0s): Monogram emergence with 3D depth
    const pMonogram = easeOutCubic((elapsed - 3.9) / 1.9);
    monogramMat.opacity = pMonogram;
    monogramMesh.position.z = (1 - pMonogram) * -0.8;
    monogramMesh.scale.setScalar(0.92 + pMonogram * 0.08);
    keyLight.intensity = pMonogram * 2.1;

    // Phase 4 (6.0 - 8.0s): Cinematic presentation — slow, subtle camera & light drift
    pointer.x += (pointer.targetX - pointer.x) * 0.04;
    pointer.y += (pointer.targetY - pointer.y) * 0.04;

    const stabilize = 1 - easeInOutCubic((elapsed - 7.8) / 1.0);
    const driftY = Math.sin(elapsed * 0.48) * 0.09 * stabilize;
    const driftX = Math.cos(elapsed * 0.36) * 0.04 * stabilize;
    logoGroup.rotation.y = driftY + pointer.x * 0.1 * stabilize;
    logoGroup.rotation.x = driftX - pointer.y * 0.06 * stabilize;

    cyanLight.position.x = -2.6 + Math.sin(elapsed * 0.65) * 0.9;
    purpleLight.position.x = 2.6 - Math.sin(elapsed * 0.65) * 0.9;
    particles.rotation.y = elapsed * 0.015;

    // Phase 5 (8.0 - 9.5s): Brand reveal & smooth transition
    if (!brandShown && elapsed >= 8.0) {
      brandShown = true;
      if (onShowBrand) onShowBrand();
    }
    if (!sloganShown && elapsed >= 8.55) {
      sloganShown = true;
      if (onShowSlogan) onShowSlogan();
    }
    if (!completed && elapsed >= 9.65) {
      completed = true;
      if (onComplete) onComplete();
      return;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  };

  rafId = requestAnimationFrame(animate);

  const dispose = () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("resize", updateCameraFraming);

    particleGeo.dispose();
    particleMat.dispose();
    if (particleTexture) particleTexture.dispose();

    topArcGeo.dispose();
    topArcMat.dispose();
    bottomArcGeo.dispose();
    bottomArcMat.dispose();

    lineBaseGeo.dispose();
    nodeGeo.dispose();
    circuitItems.forEach(({ mat }) => mat.dispose());

    monogramGeo.dispose();
    monogramMat.dispose();
    renderer.dispose();
  };

  return { dispose };
}
