import * as THREE from 'three';
export type SceneContext={scene:THREE.Scene;camera:THREE.PerspectiveCamera;renderer:THREE.WebGLRenderer;mobile:boolean};
export type Frame={time:number;delta:number;pointer:THREE.Vector2;reduced:boolean;activity:number;model:number;aspect:number};
export type Study={update:(frame:Frame)=>void;dispose:()=>void};
export function disposeGroup(root:THREE.Object3D){const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();root.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points||o instanceof THREE.Line){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());root.removeFromParent()}
