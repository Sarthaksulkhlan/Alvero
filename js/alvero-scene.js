import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { computeNormalizedScroll, computeCameraPose } from './alvero-logic.js';

function detectSoftwareWebGL() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createSparkTexture() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.28, 'rgba(255, 240, 224, 0.85)');
  gradient.addColorStop(0.6, 'rgba(244, 178, 130, 0.3)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initAlveroScene({ canvas, onScrollUpdate }) {
  const isSoftwareGl = detectSoftwareWebGL();
  const sizes = { width: window.innerWidth, height: window.innerHeight };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040406');
  scene.fog = new THREE.FogExp2('#040406', 0.01);

  const camera = new THREE.PerspectiveCamera(50, sizes.width / sizes.height, 0.1, 100);
  camera.position.set(0, 0.25, 3.6);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.62;

  // Studio environment reflection for metallic bronze/champagne/rose-gold surfaces
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  pmremGenerator.dispose();

  // Warm/cool studio lighting rig preserving original cinematic mood
  const hemiLight = new THREE.HemisphereLight('#ffd8b8', '#0d1526', 0.45);
  scene.add(hemiLight);

  const keyLight = new THREE.SpotLight('#fff1e0', 18.0);
  keyLight.position.set(4, 6, 3.5);
  keyLight.angle = Math.PI / 4;
  keyLight.penumbra = 0.9;
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 15;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#d8ebff', 9.5);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  const roseFill = new THREE.DirectionalLight('#f2859a', 1.6);
  roseFill.position.set(-2.2, -3.5, 2.5);
  scene.add(roseFill);

  // --- Background wave shader (preserved molten bronze -> deep sapphire palette with rose-gold harmonics) ---
  const shaderUniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(sizes.width, sizes.height) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 }
  };

  const bgMaterial = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uScroll;

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
        float aspect = uResolution.x / uResolution.y;
        float time = uTime * 0.08;
        float scroll = uScroll;

        float angle1 = 0.6;
        float angle2 = -0.7;
        float angle3 = 1.2;

        float freq1 = 2.4;
        float freq2 = 3.2;
        float freq3 = 4.0;

        vec2 warpedUv = uv;
        float scrollDeform = scroll * 5.0;

        warpedUv.x += sin(uv.y * 2.5 + time * 0.2 + scrollDeform) * 0.35;
        warpedUv.y += cos(uv.x * 2.5 - time * 0.15 - scrollDeform * 0.8) * 0.35;

        warpedUv.x += sin(uv.y * 1.2 - time * 0.1 - scrollDeform * 1.5) * 0.25;
        warpedUv.y += cos(uv.x * 1.2 + time * 0.18 + scrollDeform * 1.2) * 0.25;

        vec2 scrollDrift = vec2(scroll * 0.04, -scroll * 0.02);
        vec2 mouseShift = vec2(uMouse.x * aspect * 0.05, uMouse.y * 0.05);
        warpedUv += scrollDrift + mouseShift;

        vec2 dir1 = vec2(cos(angle1), sin(angle1));
        vec2 dir2 = vec2(cos(angle2), sin(angle2));
        vec2 dir3 = vec2(cos(angle3), sin(angle3));

        float w1 = sin(dot(warpedUv, dir1) * freq1 + time * 1.0);
        float w2 = cos(dot(warpedUv, dir2) * freq2 - time * 1.4 + w1 * 0.4);
        float w3 = sin(dot(warpedUv, dir3) * freq3 + time * 1.8 + w2 * 0.5);

        float waveField = w1 * 0.50 + w2 * 0.35 + w3 * 0.15;

        float wideSheen = pow(max(0.0, 1.0 - abs(waveField - 0.1)), 2.5);
        float crispSpecular = pow(max(0.0, 1.0 - abs(waveField - 0.15)), 8.0);
        float crest = wideSheen * 0.5 + crispSpecular * 0.9;

        // Scroll = 0.0: Rich Molten Bronze & Champagne
        vec3 c0_shadow = vec3(0.0012, 0.0007, 0.0005);
        vec3 c0_wave1  = vec3(0.095, 0.044, 0.018);
        vec3 c0_wave2  = vec3(0.052, 0.022, 0.009);
        vec3 c0_crest  = vec3(0.48, 0.32, 0.19);

        // Mid-Scroll: Subtle Rose-Coral & Warm Obsidian
        vec3 cm_shadow = vec3(0.0015, 0.0006, 0.0011);
        vec3 cm_wave1  = vec3(0.075, 0.025, 0.042);
        vec3 cm_wave2  = vec3(0.038, 0.014, 0.024);
        vec3 cm_crest  = vec3(0.44, 0.24, 0.28);

        // Scroll = 1.0: Deep Sapphire Steel
        vec3 c1_shadow = vec3(0.0004, 0.0006, 0.0012);
        vec3 c1_wave1  = vec3(0.016, 0.036, 0.068);
        vec3 c1_wave2  = vec3(0.009, 0.021, 0.046);
        vec3 c1_crest  = vec3(0.20, 0.36, 0.56);

        float t1 = smoothstep(0.0, 0.52, scroll);
        float t2 = smoothstep(0.48, 1.0, scroll);

        vec3 colShadow = mix(mix(c0_shadow, cm_shadow, t1), c1_shadow, t2);
        vec3 colWave1  = mix(mix(c0_wave1, cm_wave1, t1), c1_wave1, t2);
        vec3 colWave2  = mix(mix(c0_wave2, cm_wave2, t1), c1_wave2, t2);
        vec3 colCrest  = mix(mix(c0_crest, cm_crest, t1), c1_crest, t2);

        vec3 color = colShadow;
        color = mix(color, colWave2, smoothstep(-0.6, 0.2, waveField));
        color = mix(color, colWave1, smoothstep(0.0, 0.8, waveField));
        color += colCrest * crest * 1.35;

        float vignette = 1.0 - dot(uv, uv) * 0.13;
        color *= vignette;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    uniforms: shaderUniforms,
    depthWrite: false,
    depthTest: false
  });

  const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), bgMaterial);
  bgMesh.position.set(0, 0, -8.5);
  bgMesh.renderOrder = -10;
  camera.add(bgMesh);

  // --- Atmospheric sparks (450 particles) ---
  const sparkCount = 450;
  const sparkData = [];
  const sparkGeom = new THREE.BufferGeometry();
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkColors = new Float32Array(sparkCount * 3);

  for (let i = 0; i < sparkCount; i++) {
    sparkPositions[i * 3] = (Math.random() - 0.5) * 6.8;
    sparkPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2 - 0.4;
    sparkPositions[i * 3 + 2] = (Math.random() - 0.5) * 6.8;

    const r = Math.random();
    if (r < 0.48) {
      // Warm molten gold / orange spark
      sparkColors[i * 3] = 1.0;
      sparkColors[i * 3 + 1] = 0.46 + Math.random() * 0.18;
      sparkColors[i * 3 + 2] = 0.12 + Math.random() * 0.1;
    } else if (r < 0.72) {
      // Subtle rose-coral spark
      sparkColors[i * 3] = 0.94;
      sparkColors[i * 3 + 1] = 0.34 + Math.random() * 0.12;
      sparkColors[i * 3 + 2] = 0.52 + Math.random() * 0.14;
    } else {
      // Cosmic icy light-blue
      sparkColors[i * 3] = 0.58 + Math.random() * 0.15;
      sparkColors[i * 3 + 1] = 0.82 + Math.random() * 0.12;
      sparkColors[i * 3 + 2] = 1.0;
    }

    sparkData.push({
      speedX: (Math.random() - 0.5) * 0.36,
      speedY: 0.14 + Math.random() * 0.28,
      speedZ: (Math.random() - 0.5) * 0.36,
      swaySpeed: 0.5 + Math.random() * 1.4,
      swayRadius: 0.05 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2
    });
  }

  sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  sparkGeom.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));

  const sparkMaterial = new THREE.PointsMaterial({
    size: 0.025,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    map: createSparkTexture()
  });

  const sparkParticles = new THREE.Points(sparkGeom, sparkMaterial);
  scene.add(sparkParticles);

  // --- Sculpted Metallic ALVERO Brand Monogram (Composite Group) ---
  const modelPivot = new THREE.Group();
  modelPivot.position.set(0, -0.22, 0);
  scene.add(modelPivot);

  const champagneGold = new THREE.MeshStandardMaterial({
    color: '#ecc08a',
    roughness: 0.24,
    metalness: 0.94
  });
  const warmBronze = new THREE.MeshStandardMaterial({
    color: '#b4672b',
    roughness: 0.38,
    metalness: 0.92
  });
  const roseCoral = new THREE.MeshStandardMaterial({
    color: '#d95879',
    roughness: 0.26,
    metalness: 0.90
  });
  const obsidianSteel = new THREE.MeshStandardMaterial({
    color: '#171921',
    roughness: 0.42,
    metalness: 0.85
  });

  const sculpture = new THREE.Group();

  // Primary A-Monogram Left & Right tapered legs using extruded beveled geometry
  const createLegGeometry = (topWidth, bottomWidth, height, depth) => {
    const shape = new THREE.Shape();
    shape.moveTo(-bottomWidth / 2, -height / 2);
    shape.lineTo(bottomWidth / 2, -height / 2);
    shape.lineTo(topWidth / 2, height / 2);
    shape.lineTo(-topWidth / 2, height / 2);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3
    });
  };

  const legGeo = createLegGeometry(0.11, 0.21, 2.35, 0.14);
  legGeo.center();

  const legLeft = new THREE.Mesh(legGeo, champagneGold);
  legLeft.position.set(-0.46, 0.04, 0.03);
  legLeft.rotation.z = -0.37;
  sculpture.add(legLeft);

  const legRight = new THREE.Mesh(legGeo, warmBronze);
  legRight.position.set(0.46, 0.04, -0.03);
  legRight.rotation.z = 0.37;
  sculpture.add(legRight);

  // Apex prism crown joining the A peak
  const apexCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), champagneGold);
  apexCrown.position.set(0, 1.06, 0);
  apexCrown.scale.set(0.8, 1.15, 0.75);
  sculpture.add(apexCrown);

  // Signature ALVERO flowing S-wave crossbar sweeping through the A
  const swooshCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.76, -0.62, 0.18),
    new THREE.Vector3(-0.28, -0.22, 0.26),
    new THREE.Vector3(0.24, -0.18, 0.24),
    new THREE.Vector3(0.76, 0.14, 0.14),
    new THREE.Vector3(1.06, 0.38, -0.04)
  ]);
  const swooshGeo = new THREE.TubeGeometry(swooshCurve, 64, 0.068, 16, false);
  const swooshMesh = new THREE.Mesh(swooshGeo, roseCoral);
  sculpture.add(swooshMesh);

  // Sculptural interlocked core knot inside the A arch
  const innerCore = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.56, 0.105, 140, 22, 2, 3),
    warmBronze
  );
  innerCore.position.set(0, -0.08, -0.04);
  innerCore.rotation.set(0.32, -0.5, 0.18);
  sculpture.add(innerCore);

  // Twin precision orbital rings
  const orbitInner = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.038, 14, 96), champagneGold);
  orbitInner.rotation.set(1.12, 0.28, -0.42);
  sculpture.add(orbitInner);

  const orbitOuter = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.026, 12, 96), obsidianSteel);
  orbitOuter.rotation.set(0.36, -0.8, 0.72);
  sculpture.add(orbitOuter);

  // 12 precision orbital markers (InstancedMesh for crisp single-draw-call performance)
  const markerGeo = new THREE.SphereGeometry(0.046, 14, 14);
  const markerMesh = new THREE.InstancedMesh(markerGeo, champagneGold, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    dummy.position.set(
      Math.cos(angle) * 1.48,
      Math.sin(angle) * 1.48,
      Math.sin(angle * 2) * 0.18
    );
    const scale = i % 2 === 0 ? 1.0 : 0.72;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    markerMesh.setMatrixAt(i, dummy.matrix);
  }
  markerMesh.computeBoundingSphere();
  sculpture.add(markerMesh);

  sculpture.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = !isSoftwareGl;
      child.receiveShadow = !isSoftwareGl;
    }
  });
  modelPivot.add(sculpture);

  // --- Interaction & Loop State ---
  let currentScroll = 0;
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let frameId = 0;
  let disposed = false;

  const clock = new THREE.Clock();
  const _targetPos = new THREE.Vector3();
  const _targetLookAt = new THREE.Vector3();
  const _currentLookAt = new THREE.Vector3(0, -0.14, 0);

  function handleResize() {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    shaderUniforms.uResolution.value.set(sizes.width, sizes.height);
  }

  function handleMouseMove(e) {
    targetMouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    targetMouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('mousemove', handleMouseMove, { passive: true });

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const deltaTime = Math.min(clock.getDelta(), 0.14);
    const elapsedTime = clock.getElapsedTime();
    const isMobile = window.innerWidth <= 900;

    const scrollTop =
      window.scrollY !== undefined
        ? window.scrollY
        : window.pageYOffset !== undefined
        ? window.pageYOffset
        : document.documentElement.scrollTop;
    const targetScroll = computeNormalizedScroll(
      scrollTop,
      document.documentElement.scrollHeight,
      window.innerHeight
    );

    const scrollAlpha = 1 - Math.exp(-(isMobile ? 6.5 : 4.2) * deltaTime);
    currentScroll += (targetScroll - currentScroll) * scrollAlpha;
    if (Math.abs(targetScroll - currentScroll) < 0.0005) {
      currentScroll = targetScroll;
    }

    const pointerAlpha = 1 - Math.exp(-5.0 * deltaTime);
    mouseX += (targetMouseX - mouseX) * pointerAlpha;
    mouseY += (targetMouseY - mouseY) * pointerAlpha;

    // Preserve the established interactive scroll orbit and reveal timing.
    modelPivot.rotation.y = mouseX * 0.28 + currentScroll * 0.45;
    modelPivot.rotation.x = mouseY * 0.16;
    sculpture.rotation.y = Math.sin(elapsedTime * 0.32) * 0.08;
    const logoScaleProgress = Math.max(0, Math.min(1, (currentScroll - 0.08) / 0.2));
    const easedLogoScale = logoScaleProgress * logoScaleProgress * (3 - 2 * logoScaleProgress);
    sculpture.scale.setScalar(1 - 0.78 * easedLogoScale);
    innerCore.rotation.z = elapsedTime * 0.14 + currentScroll * 2.2;
    orbitInner.rotation.z = -0.42 + elapsedTime * 0.08;
    // Sparks physics with scroll velocity turbulence
    const positions = sparkParticles.geometry.attributes.position.array;
    const scrollVelocity = Math.abs(targetScroll - currentScroll);
    const speedMultiplier = 1.0 + scrollVelocity * 8.0;
    const turbulence = scrollVelocity * 0.75;

    for (let i = 0; i < sparkCount; i++) {
      const idx = i * 3;
      const data = sparkData[i];
      positions[idx] += data.speedX * deltaTime * speedMultiplier;
      positions[idx + 1] += data.speedY * deltaTime * speedMultiplier;
      positions[idx + 2] += data.speedZ * deltaTime * speedMultiplier;

      const currentSway = data.swayRadius * (1.0 + turbulence * 3.5);
      positions[idx] += Math.sin(elapsedTime * data.swaySpeed + data.phase) * currentSway * deltaTime;
      positions[idx + 2] += Math.cos(elapsedTime * data.swaySpeed + data.phase) * currentSway * deltaTime;

      if (
        positions[idx + 1] > 3.0 ||
        Math.abs(positions[idx]) > 3.5 ||
        Math.abs(positions[idx + 2]) > 3.5
      ) {
        positions[idx + 1] = -2.5;
        positions[idx] = (Math.random() - 0.5) * 3.2;
        positions[idx + 2] = (Math.random() - 0.5) * 3.2;
      }
    }
    sparkParticles.geometry.attributes.position.needsUpdate = true;

    // 360-degree camera orbit + responsive mobile framing
    const pose = computeCameraPose(currentScroll, isMobile);
    _targetPos.set(pose.position.x, pose.position.y, pose.position.z);
    _targetLookAt.set(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);

    const cameraAlpha = 1 - Math.exp(-(isMobile ? 6.5 : 4.5) * deltaTime);
    camera.position.lerp(_targetPos, cameraAlpha);
    _currentLookAt.lerp(_targetLookAt, cameraAlpha);
    camera.lookAt(_currentLookAt);

    shaderUniforms.uTime.value = elapsedTime;
    shaderUniforms.uMouse.value.set(mouseX, -mouseY);
    shaderUniforms.uScroll.value = currentScroll;

    if (typeof onScrollUpdate === 'function') {
      onScrollUpdate(currentScroll, targetScroll);
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  // Initial synchronous frame so first paint is never empty
  renderer.render(scene, camera);
  if (isSoftwareGl) {
    afterDraw(tick);
  } else {
    frameId = window.requestAnimationFrame(tick);
  }

  return {
    destroy() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      renderer.dispose();
    }
  };
}
