import { questions } from '../data/questions';
import { emptyVector } from '../data/dimensions';
import { dimensionIds, type Answers, type Profile, type Dimension, type Vector } from '../types';
export function isAnswered(q: typeof questions[number], answer: Answers[string] | undefined): boolean {
 if(q.type==='pace') return typeof answer==='number'&&Number.isInteger(answer)&&answer>=1&&answer<=10;
 if(q.type==='multi') return Array.isArray(answer)&&answer.length>0&&answer.length<=(q.maxSelections??2)&&new Set(answer).size===answer.length&&answer.every(id=>q.options.some(o=>o.id===id))&&(!q.exclusiveOption||!answer.includes(q.exclusiveOption)||answer.length===1);
 return typeof answer==='string'&&q.options.some(o=>o.id===answer);
}
export function score(answers: Answers): Profile {
 const earned=emptyVector(),possible=emptyVector(),evidence=emptyVector();
 let answered=0;
 for(const q of questions){
  const a=answers[q.id]; if(!isAnswered(q,a))continue; answered++;
  if(q.layer==='trait'){
   const selected=q.options.filter(o=>Array.isArray(a)?a.includes(o.id):o.id===a);
   for(const d of dimensionIds){const max=Math.max(...q.options.map(o=>o.weights[d]??0)); if(max){earned[d]+=Math.max(...selected.map(o=>o.weights[d]??0)); possible[d]+=max;evidence[d]++;}}
  }
 }
 const trait=emptyVector();
 for(const d of dimensionIds)trait[d]=possible[d]?Math.round(100*earned[d]/possible[d]):0;
 const top=topDimensions(trait).filter(d=>trait[d]>0);
 return {trait,evidence,answered,top};
}
export const topDimensions = (vector: Vector): Dimension[] => [...dimensionIds].sort((a,b)=>vector[b]-vector[a]);
