/* Flow Wave portal — implementation from the supplied GetLayers scene brief.
   It is instantiated only while /experience is visible, leaving Alvero's home canvas untouched. */
const portal = document.getElementById('experience-portal');
const canvas = document.getElementById('scene');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
let instance = null;
let entryWasDirect = location.pathname.startsWith('/experience');
let flowModulesPromise;

function loadFlowModules() {
  if (!flowModulesPromise) {
    flowModulesPromise = Promise.all([
      import('https://unpkg.com/three@0.143.0/build/three.module.js'),
      import('https://unpkg.com/three@0.143.0/examples/jsm/postprocessing/EffectComposer.js'),
      import('https://unpkg.com/three@0.143.0/examples/jsm/postprocessing/RenderPass.js'),
      import('https://unpkg.com/three@0.143.0/examples/jsm/postprocessing/UnrealBloomPass.js')
    ]).catch((error) => {
      flowModulesPromise = null;
      throw error;
    });
  }
  return flowModulesPromise;
}

async function createFlowWave() {
  const [THREE, { EffectComposer }, { RenderPass }, { UnrealBloomPass }] = await loadFlowModules();

  const bgColor='#02160c', flameColor='#0aff7f', flameColor2='#aef0c0', atmoColor='#7affbf';
  const opacity=.26, pointSize=5.5, brightness=.45, waveHeight=3, flow=1, scale=.275, scrollRise=1;
  const camStartY=7, camStartZ=16, camEndY=.8, camEndZ=-2, lookStartZ=2, lookEndZ=-16, parallax=1.2;
  const pointerRadius=7, pointerStrength=.9;
  const hexToVec3 = (hex) => new THREE.Color(hex);
  const renderer = new THREE.WebGL1Renderer({ canvas, antialias:false, alpha:false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene(); scene.background=new THREE.Color(0x000000); scene.fog=new THREE.Fog(0x000000,0,15);
  const camera=new THREE.PerspectiveCamera(45,1,.1,400); camera.position.set(0,camStartY,camStartZ); scene.add(camera);
  const group=new THREE.Group(); scene.add(group);

  const snoise = `
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;} vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);} vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.,.5,1.,2.); vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx); vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy),i2=max(g.xyz,l.zxy); vec3 x1=x0-i1+C.xxx,x2=x0-i2+2.*C.xxx,x3=x0-1.+3.*C.xxx; i=mod289(i); vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.)); float n_=1./7.; vec3 ns=n_*D.wyz-D.xzx; vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z),y_=floor(j-7.*x_); vec4 x=x_*ns.x+ns.yyyy,y=y_*ns.x+ns.yyyy,h=1.-abs(x)-abs(y); vec4 b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw); vec4 s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww; vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w); vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w; vec4 m=max(.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m*=m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3))); }`;
  const uniforms={uTime:{value:0},uStream:{value:0},uAppear:{value:0},uColLow:{value:hexToVec3('#02160c')},uColHigh:{value:hexToVec3('#34e89a')},uOpacity:{value:opacity},uSize:{value:pointSize},uBrightness:{value:brightness},uWaveHeight:{value:waveHeight},uFlow:{value:flow},uScale:{value:scale},uCursor:{value:new THREE.Vector3()},uRepelRadius:{value:pointerRadius},uRepelStrength:{value:pointerStrength},uActivity:{value:0}};
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms,vertexShader:`uniform float uTime,uStream,uSize,uWaveHeight,uFlow,uScale,uRepelRadius,uRepelStrength,uActivity;uniform vec3 uColLow,uColHigh,uCursor;varying float vFade;varying vec3 vColor;${snoise} void main(){vec3 wp=vec3(position.x*13.,0.,position.z*25.);wp.x+=position.y*6.;float zc=wp.z+uStream;float wn=snoise(vec3(wp.x*.08,zc*.08,uTime*.15*uFlow))*2.;wn+=snoise(vec3(wp.x*.16,zc*.16,uTime*.3*uFlow))*.8;wp.y+=wn*uWaveHeight;vec3 fp=wp*uScale;vec4 mp=modelMatrix*vec4(fp,1.);vec3 toP=mp.xyz-uCursor;float fall=smoothstep(uRepelRadius,0.,length(toP));mp.xyz+=normalize(toP+vec3(.0001))*fall*uRepelStrength*uActivity;vec4 mv=viewMatrix*mp;float cm=smoothstep(-3.,3.,position.y+position.x*.5);vColor=mix(uColLow,uColHigh,clamp(cm,0.,1.));vFade=1.;gl_PointSize=max(uSize*(10./-mv.z),1.5);gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform float uOpacity,uBrightness,uAppear;varying float vFade;varying vec3 vColor;void main(){vec2 xy=gl_PointCoord-.5;float ll=length(xy);if(ll>.5)discard;float a=smoothstep(.5,.1,ll);gl_FragColor=vec4(vColor*uBrightness,vFade*a*uOpacity*uAppear);}`});
  const wave=new THREE.Points(new THREE.SphereGeometry(4.2,160,420),material); wave.frustumCulled=false; group.add(wave);

  const atmoGeometry=new THREE.BufferGeometry(), n=300, pos=new Float32Array(n*3), sizes=new Float32Array(n);
  for(let i=0;i<n;i++){pos[i*3]=2*Math.random()-1;pos[i*3+1]=2*Math.random()-1;pos[i*3+2]=2*Math.random()-1;sizes[i]=24*(.4+Math.random());}
  atmoGeometry.setAttribute('position',new THREE.BufferAttribute(pos,3)); atmoGeometry.setAttribute('size',new THREE.BufferAttribute(sizes,1));
  const atmoMat=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,uniforms:{uTime:{value:0},uColor:{value:hexToVec3(atmoColor)},uRes:{value:new THREE.Vector2()}},vertexShader:`attribute float size;uniform float uTime;uniform vec2 uRes;varying float vA;void main(){vec3 v=position*4.;v.x+=sin(uTime+v.y)*.9;v.y+=cos(uTime*.7+v.x)*.7;vec4 mv=modelViewMatrix*vec4(v,1.);vA=1.-smoothstep(5.,6.5,length(v));gl_PointSize=max(size*uRes.y/900./-mv.z,1.);gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform vec3 uColor;varying float vA;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;float a=smoothstep(.5,0.,l);gl_FragColor=vec4(uColor*a,a*vA*.6);}`});
  const motes=new THREE.Points(atmoGeometry,atmoMat); motes.frustumCulled=false; scene.add(motes);
  const composer=new EffectComposer(renderer); composer.addPass(new RenderPass(scene,camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(),.4,.55,0));
  let width=0,height=0,scrollTarget=0,scrollSmooth=0,scrollCurrent=0,stream=0,last=performance.now()/1000,raf=0;
  const target={x:0,y:0},mouse={x:0,y:0},pointer={world:new THREE.Vector3(),activity:0,active:false,lastMove:performance.now()}; const ndc=new THREE.Vector3(),dir=new THREE.Vector3(),tgt=new THREE.Vector3();
  function resize(){width=portal.clientWidth;height=portal.clientHeight;renderer.setSize(width,height,false);composer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();atmoMat.uniforms.uRes.value.set(width*devicePixelRatio,height*devicePixelRatio);}
  function pointerWorld(){tgt.set(0,0,0);if(pointer.active){ndc.set(mouse.x,mouse.y,.5).unproject(camera);dir.copy(ndc).sub(camera.position).normalize();if(Math.abs(dir.z)>1e-4){const d=-camera.position.z/dir.z;if(d>0&&Number.isFinite(d))tgt.copy(camera.position).addScaledVector(dir,d);}}pointer.world.lerp(tgt,.12);const idle=(performance.now()-pointer.lastMove)/1000;pointer.activity+=(((pointer.active&&idle<3)?1:0)-pointer.activity)*.06;}
  function frame(){raf=requestAnimationFrame(frame);scrollSmooth=lerp(scrollSmooth,scrollTarget,.10);scrollCurrent=lerp(scrollCurrent,scrollSmooth,.06);mouse.x=lerp(mouse.x,target.x,.06);mouse.y=lerp(mouse.y,target.y,.06);const now=performance.now()/1000,dt=Math.min(.05,now-last);last=now;stream+=dt*(flow*2)*4;uniforms.uTime.value=now;uniforms.uStream.value=stream;uniforms.uWaveHeight.value=waveHeight*(1+scrollCurrent*scrollRise);const ea=Math.min(scrollCurrent/.35,1),e=ea*ea*(3-2*ea);camera.position.set(mouse.x*parallax,lerp(camStartY,camEndY,e)+mouse.y*parallax*.3,lerp(camStartZ,camEndZ,e));camera.lookAt(mouse.x*parallax*.5,lerp(0,.6,e),lerp(lookStartZ,lookEndZ,e));pointerWorld();uniforms.uCursor.value.copy(pointer.world);uniforms.uActivity.value=pointer.activity;uniforms.uAppear.value=clamp((now-start-.2)/1.4,0,1);atmoMat.uniforms.uTime.value=now*8;motes.position.copy(camera.position);composer.render();}
  const start=performance.now()/1000;
  const onMove=(e)=>{const r=portal.getBoundingClientRect();target.x=((e.clientX-r.left)/r.width)*2-1;target.y=-(((e.clientY-r.top)/r.height)*2-1);pointer.active=true;pointer.lastMove=performance.now();}; const onOut=()=>pointer.active=false;
  const onWheel=(e)=>{scrollTarget=clamp(scrollTarget+e.deltaY/(height*6),0,1);};
  addEventListener('resize',resize); portal.addEventListener('pointermove',onMove,{passive:true}); portal.addEventListener('pointerleave',onOut,{passive:true}); portal.addEventListener('wheel',onWheel,{passive:true}); resize(); frame();
  return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);portal.removeEventListener('pointermove',onMove);portal.removeEventListener('pointerleave',onOut);portal.removeEventListener('wheel',onWheel);wave.geometry.dispose();material.dispose();atmoGeometry.dispose();atmoMat.dispose();composer.dispose();renderer.dispose();};
}

async function openExperience(push=true){
  if(push && location.pathname!=='/experience'){entryWasDirect=false;history.pushState({experience:true},'', '/experience');}
  portal.hidden=false; portal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; requestAnimationFrame(()=>portal.classList.add('is-ready'));
  if(!instance) instance=await createFlowWave();
}
function closeExperience(useHistory=true){
  if(portal.hidden) return;
  if(useHistory && !entryWasDirect && location.pathname==='/experience'){history.back();return;}
  // A direct /experience visit has no in-app history entry to pop. Replace its URL
  // before hiding the layer so the visible address and the restored homepage agree.
  if(location.pathname==='/experience') history.replaceState({},'', '/');
  portal.classList.remove('is-ready'); portal.hidden=true;portal.setAttribute('aria-hidden','true');document.body.style.overflow='';if(instance){instance();instance=null;}if(location.pathname==='/experience') history.replaceState({},'', '/');
}
document.querySelectorAll('[data-open-experience]').forEach((el)=>{
  const warm=()=>{loadFlowModules().catch(()=>{});};
  el.addEventListener('pointerenter',warm,{passive:true});
  el.addEventListener('focus',warm);
  el.addEventListener('click',(e)=>{e.preventDefault();openExperience(true);});
});
document.querySelectorAll('[data-close-experience]').forEach((el)=>el.addEventListener('click',(e)=>{e.preventDefault();closeExperience(true);}));
document.querySelectorAll('[data-portal-section]').forEach((el)=>el.addEventListener('click',(e)=>{e.preventDefault();const id=el.dataset.portalSection;closeExperience(false);setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),0);}));
addEventListener('popstate',()=>location.pathname==='/experience'?openExperience(false):closeExperience(false));
if(location.pathname==='/experience') openExperience(false);
