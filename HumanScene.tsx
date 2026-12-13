'use client';
import {useEffect,useRef,type RefObject} from 'react';
import * as THREE from 'three';
import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js';
import {ParticleSystem} from './ParticleSystem';
import {CrystalSnowflake} from './CrystalSnowflake';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
type Props={stage:number;mode?:number;params?:number[];activity?:number;reduced:boolean;anchor:RefObject<HTMLButtonElement|null>;nodes:RefObject<(HTMLButtonElement|null)[]>;onReady:()=>void;onFallback:()=>void};
type Ellipsoid=[number,number,number,number,number,number];
type Bone=[number,number,number,number,number,number,number,number?];
/** Smooth implicit sculpture, built once. No facial, age or gender markers. */
function sculpture(material:THREE.MeshPhysicalMaterial){
 const res=104,extent=1.85;const mc=new MarchingCubes(res,material,false,false,40000);mc.isolation=0;
 const ellipsoids:Ellipsoid[]=[
 [0,1.27,.02,.143,.203,.16],[0,1.01,-.015,.092,.16,.093],
 [0,.73,-.025,.276,.23,.145],[0,.43,-.038,.214,.31,.13],[0,.05,-.025,.217,.21,.14],
 [-.135,-1.00,-.012,.066,.23,.07],[.145,-1.00,-.032,.066,.23,.07],
 [-.12,-1.47,.09,.071,.071,.172],[.13,-1.47,.065,.071,.071,.17]
 ];
 const bones:Bone[]=[
 [-.118,-.06,-.012,-.14,-.74,.012,.11,.055],[-.14,-.74,.012,-.12,-1.42,.005,.050],
 [.118,-.06,-.012,.15,-.74,-.014,.11,.055],[.15,-.74,-.014,.13,-1.42,-.015,.050],
 [-.235,.77,-.015,-.405,.27,.095,.072],[-.405,.27,.095,-.22,.29,.52,.058],[-.22,.29,.52,-.17,.34,.655,.041],
 [.235,.77,-.015,.405,.27,.095,.072],[.405,.27,.095,.22,.29,.52,.058],[.22,.29,.52,.17,.34,.655,.041]
 ];
 const smooth=(a:number,b:number)=>{const h=Math.max(.065-Math.abs(a-b),0)/.065;return Math.min(a,b)-h*h*.065*.25};
 for(let z=0;z<res;z++)for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const px=(x/res*2-1)*extent,py=(y/res*2-1)*extent,pz=(z/res*2-1)*extent;let d=10;
  for(const [cx,cy,cz,rx,ry,rz] of ellipsoids){const ax=px-cx,ay=py-cy,az=pz-cz;const k0=Math.sqrt((ax/rx)**2+(ay/ry)**2+(az/rz)**2),k1=Math.sqrt((ax/(rx*rx))**2+(ay/(ry*ry))**2+(az/(rz*rz))**2);d=smooth(d,k1>0?k0*(k0-1)/k1:-Math.min(rx,ry,rz))}
  for(const [ax,ay,az,bx,by,bz,r,endRadius] of bones){const vx=bx-ax,vy=by-ay,vz=bz-az;const t=THREE.MathUtils.clamp(((px-ax)*vx+(py-ay)*vy+(pz-az)*vz)/(vx*vx+vy*vy+vz*vz),0,1);const dd=Math.hypot(px-ax-t*vx,py-ay-t*vy,pz-az-t*vz)-THREE.MathUtils.lerp(r,endRadius??r,t);d=smooth(d,dd)}
  mc.field[z*res*res+y*res+x]=-d;
 }
 mc.update();const count=mc.geometry.drawRange.count;const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute((mc.geometry.attributes.position.array as Float32Array).slice(0,count*3),3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute((mc.geometry.attributes.normal.array as Float32Array).slice(0,count*3),3));geometry.scale(extent,extent,extent);const position=geometry.getAttribute('position');const uv=new Float32Array(position.count*2);for(let i=0;i<position.count;i++){uv[i*2]=position.getX(i)*.5+.5;uv[i*2+1]=position.getY(i)*.25+.5}geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));mc.geometry.dispose();return new THREE.Mesh(geometry,material);
}
export default function HumanScene({stage,mode=-1,params=[.5,.5,.5,.5,.5,.5],activity=0,reduced,anchor,nodes,onReady,onFallback}:Props){
 const host=useRef<HTMLDivElement>(null),state=useRef({stage,reduced,mode,params,activity}),callbacks=useRef({onReady,onFallback});state.current={stage,reduced,mode,params,activity};callbacks.current={onReady,onFallback};
 useEffect(()=>{
  const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch{callbacks.current.onFallback();return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setClearColor(0xf4f6f6,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;root.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const room=new RoomEnvironment();const pmrem=new THREE.PMREMGenerator(renderer);const environment=pmrem.fromScene(room,.035);scene.environment=environment.texture;scene.environmentIntensity=.32;room.dispose();pmrem.dispose();const camera=new THREE.PerspectiveCamera(34,1,.1,40);camera.position.set(0,.05,6.6);const group=new THREE.Group();scene.add(group);
  const ambient=new THREE.HemisphereLight(0xf8fdff,0x65717d,.8);scene.add(ambient);const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(-3,5,5);scene.add(key);const rim=new THREE.DirectionalLight(0xdce8ed,1.7);rim.position.set(4,2,-3);scene.add(rim);const soft=new THREE.DirectionalLight(0xffffff,.5);soft.position.set(-4,0,-1);scene.add(soft);
  const material=new THREE.MeshPhysicalMaterial({color:0xc8cdd0,roughness:.48,metalness:.04,clearcoat:.16,clearcoatRoughness:.45,transparent:true,opacity:0,transmission:0,thickness:.5,ior:1.4,depthWrite:true});
  const stoneCanvas=document.createElement('canvas');stoneCanvas.width=128;stoneCanvas.height=128;const stoneContext=stoneCanvas.getContext('2d')!;const pixels=stoneContext.createImageData(128,128);let seed=59;for(let i=0;i<pixels.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const value=110+(seed%36);pixels.data[i]=value;pixels.data[i+1]=value;pixels.data[i+2]=value;pixels.data[i+3]=255}stoneContext.putImageData(pixels,0,0);const stoneTexture=new THREE.CanvasTexture(stoneCanvas);stoneTexture.wrapS=stoneTexture.wrapT=THREE.RepeatWrapping;stoneTexture.repeat.set(7,7);material.bumpMap=stoneTexture;material.bumpScale=.0015;
  const human=sculpture(material);group.add(human);
  // The palms and articulated fingers are separate, high-resolution sculptural surfaces.
  const hands=new THREE.Group();group.add(hands);
  const handGeometries:THREE.BufferGeometry[]=[];
  for(const side of [-1,1]){
   const palmGeo=new THREE.SphereGeometry(1,32,24);handGeometries.push(palmGeo);const hand=new THREE.Mesh(palmGeo,material);hand.position.set(side*.145,.362,.715);hand.scale.set(.085,.035,.115);hand.rotation.z=side*-.24;hands.add(hand);
   for(let i=0;i<4;i++){
    const x=side*(.086+i*.038),length=[.13,.155,.147,.113][i];
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,.365,.765),new THREE.Vector3(x+side*.006,.382,.815),new THREE.Vector3(x+side*.008,.41,.765+length),new THREE.Vector3(x+side*.005,.432,.77+length)]);
    const geo=new THREE.TubeGeometry(curve,18,.0125-i*.00065,8,false);handGeometries.push(geo);hands.add(new THREE.Mesh(geo,material));
   }
   const thumb=new THREE.CatmullRomCurve3([new THREE.Vector3(side*.105,.372,.69),new THREE.Vector3(side*.062,.394,.726),new THREE.Vector3(side*.045,.425,.79)]);const geo=new THREE.TubeGeometry(thumb,20,.019,10,false);handGeometries.push(geo);hands.add(new THREE.Mesh(geo,material));
  }
  let crystal=new CrystalSnowflake();let parameterKey="";crystal.object.position.set(0,.68,.86);crystal.object.scale.setScalar(.64);crystal.object.rotation.set(-.13,.12,.045);group.add(crystal.object);const particles=new ParticleSystem(human.geometry,matchMedia('(max-width:700px)').matches?750:1500);group.add(particles.object);
  const reflectionMaterial=material.clone();reflectionMaterial.opacity=.18;reflectionMaterial.depthWrite=false;const reflection=new THREE.Mesh(human.geometry,reflectionMaterial);reflection.scale.set(-.92,.97,.75);reflection.position.set(-1.05,0,-.2);reflection.visible=false;group.add(reflection);
  const network=new THREE.Group();scene.add(network);const figures:THREE.Mesh[]=[];const stars:THREE.Mesh[]=[];const lineGeometries:THREE.BufferGeometry[]=[];const networkMaterial=material.clone();networkMaterial.opacity=.8;const starMaterial=new THREE.MeshStandardMaterial({color:0x8fb9c9,roughness:.4});const starGeometry=new THREE.SphereGeometry(.026,12,8);const lineMaterial=new THREE.LineBasicMaterial({color:0xb3c7d0,transparent:true,opacity:.55});
  for(let i=0;i<19;i++){const ring=i===0?0:i<7?1:2;const a=(i-1)*Math.PI/3+(ring===2?.17:0),rad=ring*.57;const x=Math.sin(a)*rad,y=Math.cos(a)*rad*.83;const figure=new THREE.Mesh(human.geometry,networkMaterial);figure.scale.setScalar(.17);figure.position.set(x,y,0);network.add(figure);figures.push(figure);const star=new THREE.Mesh(starGeometry,starMaterial);star.position.set(x,y+.08,.1);network.add(star);stars.push(star);if(i>0){const parent=i<7?0:1+(i-7)%6;const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(figures[parent].position.x,figures[parent].position.y+.08,0),new THREE.Vector3(x,y+.08,0)]);lineGeometries.push(geo);const line=new THREE.Line(geo,lineMaterial);line.userData.index=i;network.add(line)}}
  const glow=new THREE.PointLight(0xa8d8e8,0,1.2,2);glow.position.set(0,.7,.95);group.add(glow);
  // A soft contact shadow grounds the figure without a platform or pedestal.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d')!;const gradient=ctx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'rgba(80,95,105,.2)');gradient.addColorStop(1,'rgba(80,95,105,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);const shadowTexture=new THREE.CanvasTexture(shadowCanvas);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.4),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:0,depthWrite:false}));shadow.position.set(.65,-1.67,-.15);scene.add(shadow);
  const raycaster=new THREE.Raycaster(),touchPositions=new Float32Array(90*3).fill(1000),touchGeometry=new THREE.BufferGeometry();touchGeometry.setAttribute('position',new THREE.BufferAttribute(touchPositions,3));const touchMaterial=new THREE.PointsMaterial({color:0x85c6df,size:.025,transparent:true,opacity:.6,depthWrite:false});const touchTrail=new THREE.Points(touchGeometry,touchMaterial);touchTrail.frustumCulled=false;group.add(touchTrail);let touchIndex=0,touchTime=0;
  const pointer={x:0,y:0},palm=new THREE.Vector3(0,.68,.86),projected=new THREE.Vector3();let width=1,height=1,frame=0,start=0,growStart=0,last=performance.now(),visible=true;
  function resize(){width=root!.clientWidth;height=root!.clientHeight;renderer.setSize(width,height);camera.aspect=width/height;camera.position.z=width<700?9.6:6.5;camera.updateProjectionMatrix();group.position.x=width<700?0:Math.min(1.05,camera.aspect*.58);group.position.y=width<700?-.35:-.05;shadow.position.x=group.position.x}
  const observer=new ResizeObserver(resize);observer.observe(root);resize();
  const move=(e:PointerEvent)=>{const rect=root.getBoundingClientRect();pointer.x=(e.clientX-rect.left)/width*2-1;pointer.y=(e.clientY-rect.top)/height*2-1};window.addEventListener('pointermove',move,{passive:true});const vis=()=>{visible=!document.hidden;last=performance.now()};document.addEventListener('visibilitychange',vis);
  const contextLost=(e:Event)=>{e.preventDefault();callbacks.current.onFallback()};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  function tick(now:number){frame=requestAnimationFrame(tick);if(!visible)return;const delta=Math.min((now-last)/1000,.05);last=now;const {stage:s,reduced:r,mode:m,params:par,activity:act}=state.current;const time=now/1000;if(s<2){start=0;growStart=0;group.visible=false;shadow.visible=false}else{if(!start)start=time;group.visible=true;shadow.visible=true;const age=time-start;const assemble=r?1:Math.min(age/3.8,1);material.opacity=r?.94:THREE.MathUtils.smoothstep(age,1.9,4.7)*.94;particles.update(time,m===5?Math.max(.03,1-act):assemble,m===1?act*.8:s===3?.25:0,r);(shadow.material as THREE.MeshBasicMaterial).opacity=material.opacity;
  const damping=r?1:1-Math.exp(-delta*2.2);const attention=s===3||s===4?.3:1;group.rotation.y=THREE.MathUtils.lerp(group.rotation.y,r?-.15:-.15+pointer.x*.2*attention,damping);group.rotation.x=THREE.MathUtils.lerp(group.rotation.x,r?0:pointer.y*.055*attention,damping);human.position.y=0;particles.object.position.y=0;glow.intensity=THREE.MathUtils.lerp(glow.intensity,s>=3?.24:0,damping);
  }
  const key=par.map(v=>Math.round(v*5)).join(',');if(key!==parameterKey){parameterKey=key;const old=crystal;crystal=new CrystalSnowflake(par);crystal.object.position.copy(old.object.position);crystal.object.rotation.copy(old.object.rotation);crystal.object.scale.copy(old.object.scale);group.remove(old.object);old.dispose();group.add(crystal.object)}
  reflection.visible=m===0;reflectionMaterial.opacity=.12+act*.16;reflection.position.x=-.7-act*.25;reflection.rotation.y=act*.25;
  if(m===3||m===4||m===7||m===8){group.visible=false;shadow.visible=false;network.visible=m===3||m===4;network.position.set(group.position.x,.05,0);network.rotation.y=r?0:pointer.x*.08;figures.forEach((f,i)=>{const shown=i<1+Math.floor(act*18);f.visible=shown&&m===3;stars[i].visible=shown;});network.children.forEach(o=>{if(o instanceof THREE.Line)o.visible=o.userData.index<1+Math.floor(act*18)})}else network.visible=false;
  if(m===5){material.opacity*=Math.max(0,1-act*1.7);hands.visible=act<.65;particles.object.scale.setScalar(1+act*1.4);crystal.object.visible=act>.88;human.scale.setScalar(1-act*.55)}else{hands.visible=true;particles.object.scale.setScalar(1);human.scale.setScalar(1)}
  if(m===6){material.opacity*=.08;hands.visible=false;particles.object.visible=false;crystal.object.scale.setScalar(1.55);crystal.object.position.set(0,.15,.95)}else{particles.object.visible=true;crystal.object.scale.setScalar(m===2?.62+act*.1:.64);crystal.object.position.set(0,.68,.86)}
  crystal.object.rotation.z=m===2?act*.2:.045;
  crystal.object.visible=s>=2&&(m!==5||act>.88);

  if(s>=4&&!growStart)growStart=time;
  crystal.update(growStart?time-growStart:0,s>=4,r);
  group.updateMatrixWorld(true);touchTrail.visible=m===1;
  if(m===1&&!r){if(time-touchTime>.065){touchTime=time;raycaster.setFromCamera(new THREE.Vector2(pointer.x,-pointer.y),camera);const hits=raycaster.intersectObject(human);if(hits.length){const p=group.worldToLocal(hits[0].point.clone());for(let i=0;i<3;i++){const k=(touchIndex++%90)*3;touchPositions[k]=p.x+Math.sin(i*7+time)*.025;touchPositions[k+1]=p.y+Math.cos(i*5+time)*.025;touchPositions[k+2]=p.z+.01}}}for(let i=0;i<90;i++){touchPositions[i*3+1]+=.0005;touchPositions[i*3+2]+=.0001}touchGeometry.attributes.position.needsUpdate=true}

  for(let i=0;i<6;i++){const node=nodes.current[i];if(node){projected.copy(crystal.tips[i]);crystal.object.localToWorld(projected);projected.project(camera);node.style.left=(projected.x*.5+.5)*width+'px';node.style.top=(-projected.y*.5+.5)*height+'px'}}
  if(anchor.current){projected.copy(palm);group.localToWorld(projected);projected.project(camera);let x=(projected.x*.5+.5)*width,y=(-projected.y*.5+.5)*height;
  if(s<2){x=width*.62;y=height*.46}else if(s===2){const blend=r?1:THREE.MathUtils.smoothstep(time-start,0,4);x=THREE.MathUtils.lerp(width*.62,x,blend);y=THREE.MathUtils.lerp(height*.46,y,blend)}
  anchor.current.style.left=x+'px';anchor.current.style.top=y+'px';}
  renderer.render(scene,camera);
  }
  frame=requestAnimationFrame(tick);callbacks.current.onReady();return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',vis);renderer.domElement.removeEventListener('webglcontextlost',contextLost);touchGeometry.dispose();touchMaterial.dispose();reflectionMaterial.dispose();networkMaterial.dispose();starMaterial.dispose();starGeometry.dispose();lineMaterial.dispose();lineGeometries.forEach(g=>g.dispose());human.geometry.dispose();material.dispose();handGeometries.forEach(g=>g.dispose());crystal.dispose();environment.dispose();stoneTexture.dispose();particles.dispose();shadow.geometry.dispose();(shadow.material as THREE.Material).dispose();shadowTexture.dispose();renderer.dispose();renderer.domElement.remove()};
 },[anchor,nodes]);
 return <div ref={host} className="human-canvas" aria-hidden="true"/>;
}
