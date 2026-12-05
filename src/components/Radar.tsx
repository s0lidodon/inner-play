import { dimensions } from '../data/dimensions';
import type { Profile, Vector } from '../types';
import { SCORE_BOUNDARY } from '../data/scoring-config';
export function Radar({profile}:{profile:Profile}){
 const radius=115,overflow=[...Object.values(profile.trait),...Object.values(profile.need)].some(v=>v>SCORE_BOUNDARY);
 const point=(i:number,r:number)=>[200+Math.sin(i*Math.PI/4)*r,190-Math.cos(i*Math.PI/4)*r];
 const polygon=(v:Vector)=>dimensions.map((d,i)=>point(i,v[d.id]*radius/SCORE_BOUNDARY).join(',')).join(' ');
 return <svg viewBox="0 0 400 390" className="radar" role="img" aria-label={`八维画像雷达图，青色实线为平时喜欢的体验，紫色实线为最近想要的体验。最外圈为 100，旁侧对比图提供各维度的数值${overflow?'。金色外环标记超出参考外圈的实际顶点':''}`}>
  {[25,50,75,SCORE_BOUNDARY].map(v=><polygon key={v} points={dimensions.map((_,i)=>point(i,v*radius/SCORE_BOUNDARY).join(',')).join(' ')} fill="none" stroke={overflow&&v===SCORE_BOUNDARY?'#e8c57880':'var(--line)'}/>)}
  {dimensions.map((d,i)=>{const [x,y]=point(i,158),[x2,y2]=point(i,radius);return <g key={d.id}><path d={`M200 190L${x2} ${y2}`} stroke="var(--line)"/><text x={x} y={y+5} textAnchor="middle" fill={Math.max(profile.trait[d.id],profile.need[d.id])>SCORE_BOUNDARY?'#e8c578':'var(--muted)'} fontSize="14">{d.short}</text></g>})}
  <polygon className="radar-area need" points={polygon(profile.need)} fill="#b4aff029"/>
  <polygon className="radar-area trait" points={polygon(profile.trait)} fill="#8ec9d51c"/>
  <polygon className="radar-outline need" points={polygon(profile.need)} fill="none" stroke="var(--need)" strokeWidth="4.5" strokeLinejoin="round"/>
  <polygon className="radar-outline trait" points={polygon(profile.trait)} fill="none" stroke="var(--trait)" strokeWidth="2.25" strokeLinejoin="round"/>
  {(['need','trait'] as const).flatMap(layer=>dimensions.map((d,i)=>{const evidence=layer==='trait'?profile.evidence:profile.needEvidence;if(!evidence[d.id])return null;const value=profile[layer][d.id],[x,y]=point(i,value*radius/SCORE_BOUNDARY),color=`var(--${layer})`;return <g className={`radar-vertex ${layer}`} key={layer+d.id}><title>{d.short} · {layer==='trait'?'平时喜欢的体验':'最近想要的体验'} {value}</title>{value>SCORE_BOUNDARY&&<circle className="radar-overflow" cx={x} cy={y} r="7" fill="none" stroke="#e8c578" strokeWidth="1.5"/>}<circle cx={x} cy={y} r={layer==='need'?3.8:2.5} fill={layer==='need'?'#15213a':color} stroke={color} strokeWidth={layer==='need'?1.5:1}/></g>}))}
 </svg>;
}
