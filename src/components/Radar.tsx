import { dimensions } from '../data/dimensions';
import type { Profile, Vector } from '../types';
import type { ReportDisplay } from '../lib/report-display';
export function Radar({profile,display=profile}:{profile:Profile;display?:ReportDisplay}){
 const breakthrough=display.breakthrough,radius=breakthrough?115:125;
 const point=(i:number,r:number)=>[200+Math.sin(i*Math.PI/4)*r,190-Math.cos(i*Math.PI/4)*r];
 const polygon=(v:Vector)=>dimensions.map((d,i)=>point(i,v[d.id]*radius/100).join(',')).join(' ');
 return <svg viewBox="0 0 400 390" className="radar" role="img" aria-label={`八维画像雷达图，最外圈为 100，旁侧对比图提供各维度的数值${breakthrough?'。金色标记为星光彩蛋展示加成，不代表原始分数':''}`}>
  {[25,50,75,100].map(v=><polygon key={v} points={dimensions.map((_,i)=>point(i,v*radius/100).join(',')).join(' ')} fill="none" stroke={breakthrough&&v===100?'#e8c57880':'var(--line)'}/>)}
  {dimensions.map((d,i)=>{const [x,y]=point(i,158),[x2,y2]=point(i,radius);return <g key={d.id}><path d={`M200 190L${x2} ${y2}`} stroke="var(--line)"/><text x={x} y={y+5} textAnchor="middle" fill={breakthrough?.dimension===d.id?'#e8c578':'var(--muted)'} fontSize="14">{d.short}</text></g>})}
  <polygon points={polygon(display.trait)} fill="none" stroke="var(--trait)" strokeWidth="2.5" strokeDasharray="6 5"/>
  <polygon points={polygon(display.need)} fill="#b4aff035" stroke="var(--need)" strokeWidth="2.5"/>
  {breakthrough&&(()=>{const i=dimensions.findIndex(d=>d.id===breakthrough.dimension),[x,y]=point(i,breakthrough.value*radius/100),[bx,by]=point(i,radius);return <g className="radar-breakthrough"><path d={`M${bx} ${by}L${x} ${y}`} stroke="#e8c578" strokeWidth="4"/><circle cx={x} cy={y} r="9" fill="#e8c57830"/><circle cx={x} cy={y} r="4" fill="#e8c578"/></g>})()}
 </svg>;
}
