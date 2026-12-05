import { useId, useState } from 'react';
import { dimensions } from '../data/dimensions';
import type { Profile } from '../types';
import type { ReportDisplay } from '../lib/report-display';
import './DimensionComparison.css';

export function DimensionComparison({profile,display=profile}:{profile:Profile;display?:ReportDisplay}){
 const tooltipId=useId();
 const [active,setActive]=useState<string|null>(null);
 const max=display.breakthrough?120:100,ticks=display.breakthrough?[0,25,50,75,100,120]:[0,25,50,75,100];
 return <div className="dimension-comparison" aria-label="平时喜欢的体验与最近想要的体验，八个方向对比">
  <div className="comparison-axis" aria-hidden="true"><span>滋养维度</span><div>{ticks.map(t=><span key={t} style={{left:`${t/max*100}%`}}>{t}</span>)}</div><span>分值</span></div>
  <div className="comparison-rows">
   <div className="comparison-guides" aria-hidden="true">{display.breakthrough&&<div className="comparison-bonus-zone"/>}{ticks.map(t=><i key={t} className={display.breakthrough&&t===100?'comparison-boundary':undefined} style={{left:`${t/max*100}%`}}/>)}</div>
   {dimensions.map(d=>{
    const trait=profile.evidence[d.id]?display.trait[d.id]:null;
    const need=profile.needEvidence[d.id]?display.need[d.id]:null;
    const bonus=display.breakthrough?.dimension===d.id?display.breakthrough:undefined;
    const bonusText=bonus?`展示加成 ${bonus.value}，原始分数 ${bonus.original}`:'';
    const description=`${d.short}，平时喜欢的体验 ${trait??"暂无数据"}，最近想要的体验 ${need??"暂无数据"}${bonus?'，'+bonusText:''}`;
    return <div className="comparison-row" key={d.id} tabIndex={0} aria-label={description} aria-describedby={active===d.id?tooltipId:undefined} onMouseEnter={()=>setActive(d.id)} onMouseLeave={()=>setActive(null)} onFocus={()=>setActive(d.id)} onBlur={()=>setActive(null)} onKeyDown={e=>{if(e.key==='Escape')setActive(null)}}>
     <span className="comparison-name"><i style={{background:d.color}}/>{d.short}</span>
     {([['trait',trait,'平时喜欢的体验'],['need',need,'最近想要的体验']] as const).map(([kind,value,label])=><div className={`comparison-series ${kind}${bonus?.layer===kind?' has-breakthrough':''}`} key={kind}>
      <div className="comparison-track" role={value===null?undefined:'meter'} aria-label={`${d.short} · ${label}`} aria-valuemin={value===null?undefined:0} aria-valuemax={value===null?undefined:max} aria-valuenow={value??undefined} aria-valuetext={bonus?.layer===kind?bonusText:undefined}>
       <span className="comparison-fill" style={{width:`${(value??0)/max*100}%`}}/>
      </div><span className="comparison-value">{value??'—'}</span>
     </div>)}
     {active===d.id&&<div className="comparison-tooltip" id={tooltipId} role="tooltip"><strong>{d.short}</strong><span>平时喜欢的体验 {trait??'—'}</span><span>最近想要的体验 {need??'—'}</span>{bonus&&<span>{bonusText} · 不影响推荐</span>}</div>}
    </div>;
   })}
  </div>
 </div>;
}
