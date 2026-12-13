import * as THREE from 'three';
/** Faceted, beveled dendrites. Growth runs from the root of each crystal segment. */
export class CrystalSnowflake {
 readonly object=new THREE.Group();
 readonly tips=Array.from({length:6},(_,i)=>new THREE.Vector3(Math.sin(i*Math.PI/3)*.53,Math.cos(i*Math.PI/3)*.53,0));
 private branches:{mesh:THREE.Mesh;delay:number;duration:number}[]=[];
 private ice:THREE.MeshPhysicalMaterial;
 constructor(params:number[]=[.5,.5,.5,.5,.5,.5]){
  const [self,body,nature,society,tech,cosmos]=params;const radius=.47+cosmos*.12;this.tips.forEach((p,i)=>p.set(Math.sin(i*Math.PI/3)*radius,Math.cos(i*Math.PI/3)*radius,0));
  this.ice=new THREE.MeshPhysicalMaterial({color:0xb8d8e3,metalness:.02,roughness:.095,transmission:.72,thickness:.08,ior:1.31,clearcoat:1,clearcoatRoughness:.07,transparent:true,opacity:.94,envMapIntensity:1.7});
  // Each broad prism has a raised center ridge and beveled edges, catching real scene light.
  const segment=(root:THREE.Vector3,end:THREE.Vector3,width:number,delay:number,duration:number)=>{
   const length=root.distanceTo(end),shape=new THREE.Shape();
   shape.moveTo(0,0);shape.lineTo(-width*.72,length*.14);shape.lineTo(-width,length*.72);shape.lineTo(0,length);shape.lineTo(width,length*.72);shape.lineTo(width*.72,length*.14);shape.closePath();
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:.017,steps:1,bevelEnabled:true,bevelThickness:.009,bevelSize:.006,bevelSegments:1,curveSegments:1});geometry.translate(0,0,-.0085);
   const mesh=new THREE.Mesh(geometry,this.ice);mesh.position.copy(root);mesh.rotation.z=-Math.atan2(end.x-root.x,end.y-root.y);this.object.add(mesh);this.branches.push({mesh,delay,duration});
  };
  const rotate=(x:number,y:number,a:number)=>new THREE.Vector3(x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a),0);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;segment(rotate(0,0,a),rotate(0,radius,a),.014+body*.019,0,2.2);
   for(let j=0;j<3+Math.floor(nature*4);j++){
    const y=.08+j*(radius-.13)/(3+Math.floor(nature*4)),l=(radius-y)*(.24+self*.25);
    for(const side of [-1,1]){
     const endX=side*l*.83,endY=y+l*.58;segment(rotate(0,y,a),rotate(endX,endY,a),.012-j*.001,1+j*.44,1.65);
     if(j<1+Math.floor(society*4)){const bx=endX*.58,by=y+(endY-y)*.58;segment(rotate(bx,by,a),rotate(bx,by+.025+tech*.04-j*.002,a),.006,2.1+j*.43,1.5)}
    }
   }
  }
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.027,6),this.ice);core.rotation.x=Math.PI/2;this.object.add(core);
 }
 update(seconds:number,complete:boolean,reduced:boolean){for(const {mesh,delay,duration} of this.branches){const p=reduced?(complete?1:delay===0?.14:0):complete?THREE.MathUtils.smoothstep(seconds,delay,delay+duration):delay===0?.14:0;mesh.visible=p>.001;mesh.scale.set(1,Math.max(.001,p),1)}}
 dispose(){this.object.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});this.ice.dispose()}
}
