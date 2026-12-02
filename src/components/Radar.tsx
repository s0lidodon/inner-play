import { dimensions } from '../data/dimensions';
import type { Profile, Vector } from '../types';
export function Radar({profile,mode}:{profile:Profile;mode:'need'|'trait'|'both'}){
 const point=(i:number,r:number)=>[200+Math.sin(i*Math.PI/4)*r,190-Math.cos(i*Math.PI/4)*r];
 const polygon=(v:Vector)=>dimensions.map((d,i)=>point(i,v[d.id]*1.25).join(',')).join(' ');
 return <svg viewBox="0 0 400 390" className="radar" role="img" aria-label="八维画像雷达图，旁侧对比图提供各维度的数值">
  {[25,50,75,100].map(v=><polygon key={v} points={dimensions.map((_,i)=>point(i,v*1.25).join(',')).join(' ')} fill="none" stroke="#d9dfd6"/>)}
  {dimensions.map((d,i)=>{const [x,y]=point(i,158),[x2,y2]=point(i,125);return <g key={d.id}><path d={`M200 190L${x2} ${y2}`} stroke="#e1e5de"/><text x={x} y={y+5} textAnchor="middle" fill="#53665a" fontSize="14">{d.short}</text></g>})}
  {(mode==='trait'||mode==='both')&&<polygon points={polygon(profile.trait)} fill="#a8bbc92b" stroke="#859aaf" strokeWidth="2" strokeDasharray="5 4"/>}
  {(mode==='need'||mode==='both')&&<polygon points={polygon(profile.need)} fill="#6e927742" stroke="#526b5c" strokeWidth="2.5"/>}
  <circle cx="200" cy="190" r="3" fill="#526b5c"/>
 </svg>;
}
