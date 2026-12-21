import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/*
 * AI Philosopher Studio — replaceable avatar module.
 * Put a licensed, rigged philosopher .glb at /assets/philosopher.glb.
 * If absent, this module displays a clearly labelled procedural 3D bust.
 * The fallback is not presented as a photorealistic human.
 */
const canvas = document.getElementById("philosopherCanvas");
const status = document.getElementById("avatarStatus");
const substatus = document.getElementById("avatarSubstatus");
if (canvas) {
  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.FogExp2(0x211b15, 0.035);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 1.45, 6.2);
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.HemisphereLight(0xe8d6b4, 0x21170f, 2.0));
  const key = new THREE.DirectionalLight(0xffd9a0, 3.0); key.position.set(-3,4,5); scene.add(key);
  const rim = new THREE.PointLight(0x9aacc8, 22, 12); rim.position.set(3,2, -2); scene.add(rim);
  const fill = new THREE.PointLight(0xc18a4c, 12, 10); fill.position.set(-3,-1,3); scene.add(fill);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.5,64), new THREE.MeshStandardMaterial({color:0x211b15, roughness:.85}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-1.72; scene.add(floor);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(.95,1.12,.28,48), new THREE.MeshStandardMaterial({color:0x4a3927,metalness:.45,roughness:.55}));
  pedestal.position.y=-1.58; scene.add(pedestal);

  const group = new THREE.Group(); scene.add(group);
  const skin = new THREE.MeshStandardMaterial({color:0xb58d68,roughness:.78});
  const skinLight = new THREE.MeshStandardMaterial({color:0xc19a72,roughness:.74});
  const robe = new THREE.MeshStandardMaterial({color:0x282b2d,roughness:.9});
  const robeTrim = new THREE.MeshStandardMaterial({color:0x927344,metalness:.35,roughness:.65});
  const hair = new THREE.MeshStandardMaterial({color:0x30251e,roughness:1});
  const beardMat = new THREE.MeshStandardMaterial({color:0x49372a,roughness:1});
  const eyeMat = new THREE.MeshStandardMaterial({color:0x171310,roughness:.4});
  const make=(geo,mat,x,y,z,sx=1,sy=1,sz=1,parent=group)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;};

  // A deliberately stylized procedural fallback bust; replace with a rigged GLB for realism.
  make(new THREE.SphereGeometry(1,40,32),robe,0,-1.03,0,1.05,.82,.62);
  make(new THREE.CylinderGeometry(.19,.23,.42,24),skin,0,-.32,0);
  const headGroup = new THREE.Group(); headGroup.position.set(0,.57,0); group.add(headGroup);
  make(new THREE.SphereGeometry(1,48,40),skinLight,0,0,0,.57,.77,.49,headGroup);
  make(new THREE.SphereGeometry(1,32,20),hair,0,.48,-.035,.59,.30,.50,headGroup);
  // Side hair and brows
  make(new THREE.SphereGeometry(1,24,16),hair,-.49,.18,0,.13,.34,.43,headGroup);
  make(new THREE.SphereGeometry(1,24,16),hair,.49,.18,0,.13,.34,.43,headGroup);
  make(new THREE.SphereGeometry(1,24,16),beardMat,0,-.50,.10,.43,.34,.40,headGroup);
  // Simple visible mouth for approximate speaking animation in the fallback avatar.
  const mouth=make(new THREE.SphereGeometry(1,20,12),new THREE.MeshStandardMaterial({color:0x42251f,roughness:.8}),0,-.265,.475,.105,.018,.025,headGroup);
  // Nose, eyes, brows
  make(new THREE.ConeGeometry(.09,.28,16),skin,0,-.02,.48,1,1,1,headGroup).rotation.x=Math.PI/2;
  for(const x of [-.22,.22]){
    make(new THREE.SphereGeometry(.045,16,12),eyeMat,x,.10,.432,1.35,.65,.5,headGroup);
    const brow=make(new THREE.SphereGeometry(.12,.16,12),hair,x,.22,.42,1.4,.28,.45,headGroup);
    brow.rotation.z=x<0?.12:-.12;
  }
  // Robe collar and antique trim
  const collarL=make(new THREE.BoxGeometry(.12,.65,.12),robeTrim,-.22,-.48,.48,1,1,1); collarL.rotation.z=-.38;
  const collarR=make(new THREE.BoxGeometry(.12,.65,.12),robeTrim,.22,-.48,.48,1,1,1); collarR.rotation.z=.38;
  // Soft halo rings in the library ambience
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.28,.012,8,100),new THREE.MeshBasicMaterial({color:0xb28b50,transparent:true,opacity:.35}));
  halo.position.set(0,.25,-.72); group.add(halo); halo.rotation.y=.16;

  let mixer=null, modelLoaded=false, modelRoot=null, idleClip=null;
  let speakingNow=false, speakingLevel=0;
  const morphTargets=[];
  window.addEventListener("aps:speaking",e=>{speakingNow=!!e.detail?.active;if(!speakingNow)speakingLevel=0;});
  window.addEventListener("aps:viseme",e=>{speakingLevel=THREE.MathUtils.clamp(Number(e.detail?.level)||0,0,1);speakingNow=speakingLevel>.025;});

  function mapMorphTargets(root){
    morphTargets.length=0;
    root.traverse(obj=>{
      if(obj.isMesh && obj.morphTargetDictionary && obj.morphTargetInfluences){
        const dict=obj.morphTargetDictionary;
        for(const name of Object.keys(dict)){
          const n=name.toLowerCase().replace(/[^a-z]/g,"");
          if(/jawopen|mouthopen|visemeaa|visemeah|visemeoh|visemeou|mouthfunnel|mouthwide/.test(n))
            morphTargets.push({mesh:obj,index:dict[name],name:n});
        }
      }
    });
  }
  async function loadModelFromFile(file){
    if(!file || !/\.glb$/i.test(file.name)) throw new Error("Please choose a .glb model file.");
    if(file.size>80*1024*1024) throw new Error("GLB file is larger than 80 MB. Use an optimized model.");
    const loader=new GLTFLoader();
    const gltf=await loader.parseAsync(await file.arrayBuffer(),"");
    if(modelRoot) scene.remove(modelRoot);
    modelRoot=gltf.scene;
      const box=new THREE.Box3().setFromObject(modelRoot), size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
      const scale=2.75/Math.max(size.y,.001); modelRoot.scale.setScalar(scale);
      modelRoot.position.set(-center.x*scale,-center.y*scale-.25,-center.z*scale);
      scene.add(modelRoot); group.visible=false; modelLoaded=true;
      mapMorphTargets(modelRoot);
      if(gltf.animations?.length){mixer=new THREE.AnimationMixer(modelRoot);idleClip=mixer.clipAction(gltf.animations[0]);idleClip.play();}
      status.textContent="CUSTOM 3D MODEL LOADED";
      substatus.textContent=morphTargets.length?"RIGGED MODEL · MOUTH SHAPES DETECTED":"MODEL LOADED · NO COMPATIBLE LIP-SYNC SHAPES";
    status.dataset.model="custom";
    return gltf;
  }
  window.APSAvatar={
    setModelFile:async file=>{status.textContent="LOADING CUSTOM MODEL…";try{return await loadModelFromFile(file);}catch(error){status.textContent="MODEL LOAD FAILED";substatus.textContent=error.message;throw error;}},
    hasCustomModel:()=>modelLoaded,
    getCanvas:()=>canvas
  };
  // Optional project-bundled GLB, if the owner adds a licensed asset.
  fetch("/assets/philosopher.glb",{method:"HEAD"}).then(r=>{if(r.ok)return new GLTFLoader().loadAsync("/assets/philosopher.glb");throw new Error("No bundled GLB");}).then(gltf=>{
    if(modelRoot)scene.remove(modelRoot);modelRoot=gltf.scene;
    const box=new THREE.Box3().setFromObject(modelRoot),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    const scale=2.75/Math.max(size.y,.001);modelRoot.scale.setScalar(scale);modelRoot.position.set(-center.x*scale,-center.y*scale-.25,-center.z*scale);
    scene.add(modelRoot);group.visible=false;modelLoaded=true;mapMorphTargets(modelRoot);
    if(gltf.animations?.length){mixer=new THREE.AnimationMixer(modelRoot);idleClip=mixer.clipAction(gltf.animations[0]);idleClip.play();}
    status.textContent="CUSTOM 3D MODEL LOADED";substatus.textContent=morphTargets.length?"RIGGED MODEL · MOUTH SHAPES DETECTED":"MODEL LOADED · NO COMPATIBLE LIP-SYNC SHAPES";
  }).catch(()=>{status.textContent="PROCEDURAL 3D PREVIEW";substatus.textContent="STYLIZED FALLBACK · ADD YOUR OWN LICENSED GLB";});

  let targetX=0, targetY=0, dragging=false, lastX=0, lastY=0;
  canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointerup",()=>dragging=false);
  canvas.addEventListener("pointercancel",()=>dragging=false);
  canvas.addEventListener("pointermove",e=>{if(!dragging)return;targetY+=(e.clientX-lastX)*.008;targetX+=(e.clientY-lastY)*.004;targetX=THREE.MathUtils.clamp(targetX,-.22,.22);lastX=e.clientX;lastY=e.clientY;});
  let frame=0;
  function resize(){const w=canvas.clientWidth||500,h=canvas.clientHeight||300;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  function animate(){
    requestAnimationFrame(animate);frame+=.012;
    if(!modelLoaded){
      group.rotation.y+=(targetY-group.rotation.y)*.045;
      group.rotation.x+=(targetX-group.rotation.x)*.045;
      group.position.y=Math.sin(frame)*.025;
      headGroup.rotation.y=Math.sin(frame*.48)*.035;
      headGroup.rotation.x=Math.sin(frame*.7)*.012;
    } else if(mixer){mixer.update(.012);}
    if(!modelLoaded){
      const open=speakingNow?Math.max(speakingLevel,0.18+Math.abs(Math.sin(frame*2.9))*.42):0;
      mouth.scale.y=.018+open*.075;
      mouth.position.y=-.265-open*.012;
      headGroup.rotation.x+=speakingNow?Math.sin(frame*1.4)*.0009:0;
    } else if(morphTargets.length){
      morphTargets.forEach(t=>{
        const isWide=/wide|aa|ah/.test(t.name),isRound=/oh|ou|funnel/.test(t.name);
        const target=speakingNow?Math.max(.015,speakingLevel*(isWide?.9:isRound?.48:.72)):0;
        t.mesh.morphTargetInfluences[t.index]+=(target-t.mesh.morphTargetInfluences[t.index])*.34;
      });
    }
    halo.rotation.z+=.0015;
    renderer.render(scene,camera);
  }
  animate();
}
