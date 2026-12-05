import { dimensions } from '../data/dimensions';
import type { Profile, Vector } from '../types';
import { SCORE_BOUNDARY } from '../data/scoring-config';
export function Radar({profile}:{profile:Profile}){
 const radius=115,overflow=[...Object.values(profile.trait),...Object.values(profile.need)].some(v=>v>SCORE_BOUNDARY);
 const point=(i:number,r:number)=>[200+Math.sin(i*Math.PI/4)*r,190-Math.cos(i*Math.PI/4)*r];
 const polygon=(v:Vector)=>dimensions.map((d,i)=>point(i,v[d.id]*radius/SCORE_BOUNDARY).join(',')).join(' ');
 return <svg viewBox="0 0 400 390" className="radar" role="img" aria-label={`八维画像雷达图，最外圈为 100，旁侧对比图提供各维度的数值${overflow?'。金色标记表示回答高度一致，得分自然超出参考外圈':''}`}>
  {[25,50,75,SCORE_BOUNDARY].map(v=><polygon key={v} points={dimensions.map((_,i)=>point(i,v*radius/SCORE_BOUNDARY).join(',')).join(' ')} fill="none" stroke={overflow&&v===SCORE_BOUNDARY?'#e8c57880':'var(--line)'}/>)}
  {dimensions.map((d,i)=>{const [x,y]=point(i,158),[x2,y2]=point(i,radius);return <g key={d.id}><path d={`M200 190L${x2} ${y2}`} stroke="var(--line)"/><text x={x} y={y+5} textAnchor="middle" fill={Math.max(profile.trait[d.id],profile.need[d.id])>SCORE_BOUNDARY?'#e8c578':'var(--muted)'} fontSize="14">{d.short}</text></g>})}
  <polygon points={polygon(profile.trait)} fill="none" stroke="var(--trait)" strokeWidth="2.5" strokeDasharray="6 5"/>
  <polygon points={polygon(profile.need)} fill="#b4aff035" stroke="var(--need)" strokeWidth="2.5"/>
  {(['trait','need'] as const).flatMap(layer=>dimensions.map((d,i)=>{const value=profile[layer][d.id];if(value<=SCORE_BOUNDARY)return null;const [x,y]=point(i,value*radius/SCORE_BOUNDARY),[bx,by]=point(i,radius);return <g className="radar-overflow" key={layer+d.id}><path d={`M${bx} ${by}L${x} ${y}`} stroke="#e8c578" strokeWidth="4"/><circle cx={x} cy={y} r="9" fill="#e8c57830"/><circle cx={x} cy={y} r="4" fill="#e8c578"/></g>}))}
 </svg>;
}
