import { dimensions } from '../data/dimensions';
import type { Profile, Vector } from '../types';
export function Radar({profile}:{profile:Profile}){
 const point=(i:number,r:number)=>[200+Math.sin(i*Math.PI/4)*r,190-Math.cos(i*Math.PI/4)*r];
 const polygon=(v:Vector)=>dimensions.map((d,i)=>point(i,v[d.id]*1.25).join(',')).join(' ');
 return <svg viewBox="0 0 400 390" className="radar" role="img" aria-label="八维画像雷达图，旁侧对比图提供各维度的数值">
  {[25,50,75,100].map(v=><polygon key={v} points={dimensions.map((_,i)=>point(i,v*1.25).join(',')).join(' ')} fill="none" stroke="var(--line)"/>)}
  {dimensions.map((d,i)=>{const [x,y]=point(i,158),[x2,y2]=point(i,125);return <g key={d.id}><path d={`M200 190L${x2} ${y2}`} stroke="var(--line)"/><text x={x} y={y+5} textAnchor="middle" fill="var(--muted)" fontSize="14">{d.short}</text></g>})}
  <polygon points={polygon(profile.trait)} fill="none" stroke="var(--trait)" strokeWidth="2.5" strokeDasharray="6 5"/>
  <polygon points={polygon(profile.need)} fill="#b4aff035" stroke="var(--need)" strokeWidth="2.5"/>
 </svg>;
}
