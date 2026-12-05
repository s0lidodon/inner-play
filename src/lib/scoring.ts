import { questions, questionOptions } from '../data/questions';
import { emptyVector } from '../data/dimensions';
import { dimensionIds, type Answer, type Answers, type Profile, type Dimension, type Vector, type PlayPreferences } from '../types';
export function isCustomAnswer(answer: Answer | undefined): answer is {text:string} {
 return typeof answer==='object'&&answer!==null&&!Array.isArray(answer)&&typeof answer.text==='string';
}
export function isAnswered(q: typeof questions[number], answer: Answers[string] | undefined): boolean {
 if(isCustomAnswer(answer))return answer.text.trim().length>0&&answer.text.length<=500;
 if(q.type==='multi') return Array.isArray(answer)&&answer.length>0&&answer.length<=(q.maxSelections??2)&&new Set(answer).size===answer.length&&answer.every(id=>q.options.some(o=>o.id===id))&&(!q.exclusiveOption||!answer.includes(q.exclusiveOption)||answer.length===1);
 return typeof answer==='string'&&q.options.some(o=>o.id===answer);
}
export function score(answers: Answers): Profile {
 const layers={trait:{earned:emptyVector(),possible:emptyVector(),evidence:emptyVector()},need:{earned:emptyVector(),possible:emptyVector(),evidence:emptyVector()}};
 const preferenceValues:{journey:Partial<Record<keyof PlayPreferences,number[]>>;recent:Partial<Record<keyof PlayPreferences,number[]>>}={journey:{},recent:{}};
 let answered=0;
 for(const q of questions){
  const a=answers[q.id]; if(!isAnswered(q,a))continue; answered++;
  if(isCustomAnswer(a))continue;
  const options=questionOptions(q,answers),selected=options.filter(o=>Array.isArray(a)?a.includes(o.id):o.id===a);
  for(const o of selected)for(const [key,value] of Object.entries(o.preferences??{})){
   const field=key as keyof PlayPreferences;
   (preferenceValues[q.section][field]??=[]).push(value);
  }
  if(q.scoring==='weighted-choice'&&(q.layer==='trait'||q.layer==='need')&&(selected.some(o=>Object.values(o.weights).some(v=>v>0))||q.id==='journey29')){
   const layer=layers[q.layer];
   for(const d of dimensionIds){const max=Math.max(...options.map(o=>o.weights[d]??0));if(max){layer.earned[d]+=Math.max(...selected.map(o=>o.weights[d]??0));layer.possible[d]+=max;layer.evidence[d]++;}}
  }
 }
 const trait=emptyVector(),need=emptyVector(),preferences:PlayPreferences={};
 for(const [key,values] of Object.entries({...preferenceValues.journey,...preferenceValues.recent}))preferences[key as keyof PlayPreferences]=values.reduce((sum,v)=>sum+v,0)/values.length;
 for(const d of dimensionIds){
  trait[d]=layers.trait.possible[d]?Math.round(100*layers.trait.earned[d]/layers.trait.possible[d]):0;
  need[d]=layers.need.possible[d]?Math.round(100*layers.need.earned[d]/layers.need.possible[d]):0;
 }
 return {trait,need,evidence:layers.trait.evidence,needEvidence:layers.need.evidence,preferences,answered,top:topDimensions(trait).filter(d=>trait[d]>0),needTop:topDimensions(need).filter(d=>need[d]>0)};
}
export const topDimensions = (vector: Vector): Dimension[] => [...dimensionIds].sort((a,b)=>vector[b]-vector[a]);
