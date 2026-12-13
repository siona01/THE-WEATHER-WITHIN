'use client';
import {useEffect,useRef,useState} from 'react';
import gsap from 'gsap';
type Props={labels:string[];images:string[];onActiveChange:(i:number)=>void;onHoverStart?:()=>void;onHoverEnd?:()=>void};
export function AccordionGallery({labels,images,onActiveChange,onHoverStart,onHoverEnd}:Props){const root=useRef<HTMLDivElement>(null);const [active,setActive]=useState(0);
 useEffect(()=>{const nodes=root.current?.children;if(!nodes)return;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const context=gsap.context(()=>{const timeline=gsap.timeline();Array.from(nodes).forEach((node,i)=>timeline.to(node,{flexGrow:i===active?3.5:1,duration:reduce?0:.85,ease:'power2.inOut'},0))},root);return()=>context.revert()},[active]);
 function activate(i:number){setActive(i);onActiveChange(i)}
 return <div ref={root} className="archive-gallery" aria-label="Memory archive">{labels.map((label,i)=><button key={label} className={active===i?'archive-image active':'archive-image'} onPointerEnter={()=>{activate(i);onHoverStart?.()}} onPointerLeave={onHoverEnd} onFocus={()=>activate(i)} onClick={()=>activate(i)} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:-1)+labels.length)%labels.length;activate(n);(root.current?.children[n] as HTMLButtonElement)?.focus()}}} onPointerMove={e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=e.currentTarget.getBoundingClientRect();const img=e.currentTarget.querySelector('img');if(img)gsap.to(img,{x:((e.clientX-r.left)/r.width-.5)*5,duration:.8,overwrite:true})}}><img src={images[i%images.length]} alt={label.toLowerCase()+' — archive image'} loading="lazy"/><span>{label}</span></button>)}</div>
}
