import { useId, useState } from 'react';
import { dimensions } from '../data/dimensions';
import type { Profile } from '../types';
import './DimensionComparison.css';

const ticks = [0,25,50,75,100];

export function DimensionComparison({profile}:{profile:Profile}){
 const tooltipId=useId();
 const [active,setActive]=useState<string|null>(null);
 return <div className="dimension-comparison" aria-label="滋养维度：长期倾向与当下需求对比">
  <div className="comparison-legend"><span><i className="trait-key"/>长期倾向</span><span><i className="need-key"/>当下需求</span></div>
  <div className="comparison-axis" aria-hidden="true"><span>滋养维度</span><div>{ticks.map(t=><span key={t} style={{left:`${t}%`}}>{t}</span>)}</div><span>分值</span></div>
  <div className="comparison-rows">
   <div className="comparison-guides" aria-hidden="true">{ticks.map(t=><i key={t} style={{left:`${t}%`}}/>)}</div>
   {dimensions.map(d=>{
    const trait=profile.evidence[d.id]?profile.trait[d.id]:null,need=profile.need[d.id];
    const difference=trait===null?null:need-trait;
    const change=difference===null?'暂无对照':`${difference>0?'+':''}${difference}`;
    const description=`${d.name}，长期倾向 ${trait??'暂无数据'}，当下需求 ${need}，差值（当下减长期）${change}`;
    return <div className="comparison-row" key={d.id} tabIndex={0} aria-label={description} aria-describedby={active===d.id?tooltipId:undefined} onMouseEnter={()=>setActive(d.id)} onMouseLeave={()=>setActive(null)} onFocus={()=>setActive(d.id)} onBlur={()=>setActive(null)} onKeyDown={e=>{if(e.key==='Escape')setActive(null)}}>
     <span className="comparison-name"><i style={{background:d.color}}/>{d.name}</span>
     {([['trait',trait,'长期倾向'],['need',need,'当下需求']] as const).map(([kind,value,label])=><div className={`comparison-series ${kind}`} key={kind}>
      <div className="comparison-track" role={value===null?undefined:'meter'} aria-label={`${d.name} · ${label}`} aria-valuemin={value===null?undefined:0} aria-valuemax={value===null?undefined:100} aria-valuenow={value??undefined}>
       <span className="comparison-fill" style={{width:`${value??0}%`}}/>
      </div><span className="comparison-value">{value??'—'}</span>
     </div>)}
     {active===d.id&&<div className="comparison-tooltip" id={tooltipId} role="tooltip"><strong>{d.name}</strong><span>长期倾向 {trait??'—'} · 当下需求 {need}</span><span>差值（当下 − 长期） {change}</span></div>}
    </div>;
   })}
  </div>
 </div>;
}
