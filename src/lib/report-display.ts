import { questions } from '../data/questions';
import { dimensionIds, type Answers, type Dimension, type Profile, type Vector } from '../types';
import { isAnswered, isCustomAnswer } from './scoring';

export interface Breakthrough { layer:'trait'|'need'; dimension:Dimension; original:number; value:number }
export interface ReportDisplay { trait:Vector; need:Vector; breakthrough?:Breakthrough }

// A fixed answer fingerprint keeps the cosmetic reward stable across refreshes and devices.
function hash(value:string):number {
 let h=2166136261;
 for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);
 h=Math.imul(h^(h>>>16),0x85ebca6b);
 h=Math.imul(h^(h>>>13),0xc2b2ae35);
 return (h^(h>>>16))>>>0;
}

export function getReportDisplay(profile:Profile,answers:Answers):ReportDisplay {
 const display:ReportDisplay={trait:{...profile.trait},need:{...profile.need}};
 const selections=questions.flatMap(q=>{
  const answer=answers[q.id];
  return isAnswered(q,answer)&&!isCustomAnswer(answer)?[[q.id,Array.isArray(answer)?[...answer].sort():answer]]:[];
 });
 if(selections.length<24)return display;
 const fingerprint=JSON.stringify(selections);
 // 3% of hash buckets, then an evidence gate. This is not a population percentile or quota.
 if(hash('star-v1:'+fingerprint)%10000>=300)return display;
 let strongest:Breakthrough|undefined;
 for(const layer of ['need','trait'] as const)for(const dimension of dimensionIds){
  const original=profile[layer][dimension],evidence=layer==='trait'?profile.evidence:profile.needEvidence;
  if(evidence[dimension]>=4&&original>=60&&(!strongest||original>strongest.original))strongest={layer,dimension,original,value:108+hash('height-v1:'+fingerprint)%11};
 }
 if(strongest){display.breakthrough=strongest;display[strongest.layer][strongest.dimension]=strongest.value}
 return display;
}
