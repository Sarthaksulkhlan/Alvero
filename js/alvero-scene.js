import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// A pair of sculpted, twisting ribbons. The geometry is original, generated locally.
function ribbonGeometry(radius, width, tilt) {
  const positions = [], normals = [], indices = [];
  const segments = 180;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments * Math.PI * 2;
    const center = new THREE.Vector3(Math.cos(u) * radius, Math.sin(u) * radius * 1.14, Math.sin(u * 2) * .23);
    const radial = new THREE.Vector3(Math.cos(u), Math.sin(u), 0);
    const front = new THREE.Vector3(0, 0, 1);
    const twist = u + tilt;
    const axis = radial.multiplyScalar(Math.cos(twist)).addScaledVector(front, Math.sin(twist));
    for (let j = 0; j <= 8; j++) {
      const offset = (j / 8 - .5) * width;
      const p = center.clone().addScaledVector(axis, offset);
      // Gently rolled edges catch the light without a heavy postprocessing pass.
      p.z += Math.cos((j / 8 - .5) * Math.PI) * .035;
      positions.push(p.x, p.y, p.z);
      normals.push(0,0,1);
      if (i < segments && j < 8) {
        const a = i * 9 + j, b = a + 9;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function initAlveroScene({ canvas }) {
  const host = canvas.parentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:'low-power' });
  } catch {
    host.dataset.renderer = 'fallback';
    return { destroy() {} };
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 30);
  camera.position.set(0, .1, 6.5);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0,0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const champagne = new THREE.MeshPhysicalMaterial({color:'#b79670',metalness:.93,roughness:.24,clearcoat:.32,side:THREE.DoubleSide});
  const graphite = new THREE.MeshPhysicalMaterial({color:'#424c43',metalness:.86,roughness:.27,clearcoat:.35,side:THREE.DoubleSide});
  const sculpture = new THREE.Group();
  const ribbonA = new THREE.Mesh(ribbonGeometry(1.02,.52,.35),champagne);
  ribbonA.rotation.set(.24,-.45,-.44);
  const ribbonB = new THREE.Mesh(ribbonGeometry(.93,.36,-.5),graphite);
  ribbonB.rotation.set(.9,.55,.48);
  ribbonB.position.set(-.15,-.02,.12);
  sculpture.add(ribbonA,ribbonB);
  sculpture.rotation.z = -.12;
  scene.add(sculpture);
  const hemi = new THREE.HemisphereLight('#fff3da','#434b42',2.1);
  const key = new THREE.DirectionalLight('#fff4e5',3.8);
  key.position.set(3,4,5);
  const rim = new THREE.DirectionalLight('#f3cfb2',2);
  rim.position.set(-4,1,-2);
  scene.add(hemi,key,rim);

  // A soft contact shadow beneath the sculptural form.
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 64;
  const ctx = shadowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32,32,1,32,32,32);
  gradient.addColorStop(0,'rgba(20,20,15,.28)');gradient.addColorStop(1,'rgba(20,20,15,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadowMaterial = new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false});
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3,.65),shadowMaterial);
  shadow.position.set(0,-1.6,-.3);
  scene.add(shadow);

  let frame = 0, disposed = false, visible = true, last = 0, elapsed = 0;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => motion.matches || document.documentElement.dataset.motion === 'paused';
  const events = new AbortController();
  const listen = (el,type,fn) => el.addEventListener(type,fn,{signal:events.signal});
  function render() { renderer.render(scene,camera); }
  function resize() {
    if (disposed) return;
    const {width,height} = host.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.6));
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.position.z = width/height > 1.2 ? 7.1 : 6.3;
    camera.updateProjectionMatrix();
    render();
  }
  function theme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    champagne.color.set(dark ? '#c6a379' : '#b3926d');
    graphite.color.set(dark ? '#697467' : '#3a453a');
    renderer.toneMappingExposure = dark ? 1.2 : 1.05;
    render();
  }
  function tick(now) {
    frame = 0;
    if (disposed || paused() || !visible || document.hidden) return;
    if (now-last >= 1000/30) {
      elapsed += Math.min((now-last)/1000,.05);last=now;
      x += (targetX-x)*.07;y += (targetY-y)*.07;
      sculpture.rotation.y = -.1 + x*.2 + Math.sin(elapsed*.23)*.11;
      sculpture.rotation.x = y*.12 + Math.sin(elapsed*.18)*.035;
      ribbonB.rotation.z = .48+Math.sin(elapsed*.2)*.055;
      render();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);frame=0;last=performance.now();
    if (paused()) { x=y=targetX=targetY=0;sculpture.rotation.set(0,-.1,-.12);render(); }
    else if (visible && !document.hidden && !disposed) frame=requestAnimationFrame(tick);
  }
  listen(host,'pointermove',e=>{
    if (paused() || e.pointerType==='touch') return;
    const rect=host.getBoundingClientRect();targetX=(e.clientX-rect.left)/rect.width*2-1;targetY=(e.clientY-rect.top)/rect.height*2-1;
  });
  listen(host,'pointerleave',()=>{targetX=targetY=0;});
  listen(document,'visibilitychange',sync);
  listen(window,'alvero:motion',sync);
  listen(window,'alvero:theme',theme);
  listen(motion,'change',sync);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();host.dataset.renderer='fallback';cancelAnimationFrame(frame);});
  listen(canvas,'webglcontextrestored',()=>{host.dataset.renderer='ready';resize();theme();sync();});
  const resizeObserver = new ResizeObserver(resize);resizeObserver.observe(host);
  const observer = new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:0});observer.observe(host);
  theme();resize();host.dataset.renderer='ready';sync();
  return { destroy() {
    disposed=true;cancelAnimationFrame(frame);events.abort();resizeObserver.disconnect();observer.disconnect();
    scene.traverse(object=>{if(object.isMesh)object.geometry.dispose();});
    champagne.dispose();graphite.dispose();shadowMaterial.dispose();shadowTexture.dispose();environment.dispose();renderer.dispose();
    host.dataset.renderer='fallback';
  }};
}
