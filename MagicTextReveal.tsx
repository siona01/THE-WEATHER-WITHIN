'use client';
import {useEffect,useRef} from 'react';

/** Adapted from the supplied MagicTextReveal: sample glyphs, drift, then gather.
 * Coordinates stay in CSS pixels; DPR affects raster resolution only. */
export function MagicTextReveal({active,reduced}:{active:boolean;reduced:boolean}) {
 const canvas=useRef<HTMLCanvasElement>(null);
 const state=useRef({active,reduced});state.current={active,reduced};
 useEffect(()=>{
  const el=canvas.current;if(!el)return;const ctx=el.getContext('2d');if(!ctx)return;
  let w=1,h=1,frame=0,last=0,blend=1;
  let particles:{x:number;y:number;seed:number}[]=[];
  function resize(){
   const rect=el!.getBoundingClientRect();w=Math.floor(rect.width);h=Math.floor(rect.height);
   const dpr=Math.min(devicePixelRatio,1.5);el!.width=w*dpr;el!.height=h*dpr;ctx!.setTransform(dpr,0,0,dpr,0,0);
   const sample=document.createElement('canvas');sample.width=w;sample.height=h;const c=sample.getContext('2d')!;
   const size=Math.min(w*.185,h*.39);c.font=`400 ${size}px Arial`;c.textAlign='center';c.textBaseline='middle';
   c.fillText('WHO AM I?',w/2,h/2);const pixels=c.getImageData(0,0,w,h).data;particles=[];
   const step=w<600?2:3;for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(pixels[(y*Math.floor(w)+x)*4+3]>80)particles.push({x,y,seed:Math.random()*100});
  }
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  function draw(now:number){frame=requestAnimationFrame(draw);const dt=Math.min((now-last)/1000,.04);last=now;if(document.hidden)return;
   blend+=((state.current.active||state.current.reduced?1:0)-blend)*(1-Math.exp(-dt*3));ctx!.clearRect(0,0,w,h);
   ctx!.fillStyle='#303b40';const time=state.current.reduced?0:now*.00025;
   for(const p of particles){const spread=(1-blend)*Math.min(w*.045,55);ctx!.globalAlpha=.24+blend*.7;
    ctx!.fillRect(p.x+Math.sin(p.seed+time)*spread,p.y+Math.cos(p.seed*2+time)*spread,1.7+blend*.8,1.7+blend*.8);
   }
  }
  frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);observer.disconnect()};
 },[]);
 return <h1 className="magic-title"><span className="live-announcement">Who am I?</span><canvas ref={canvas} aria-hidden="true"/></h1>;
}
