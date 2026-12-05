import { questions } from '../data/questions';
import { emptyVector } from '../data/dimensions';
import { scoringConfig } from '../data/scoring-config';
import { dimensionIds, type Answers, type Profile, type Dimension, type Vector } from '../types';
export function isAnswered(q: typeof questions[number], answer: Answers[string] | undefined): boolean {
 if(q.type==='state') return typeof answer==='object'&&!Array.isArray(answer)&&answer!==null&&[answer.state,answer.need].every(v=>Number.isInteger(v)&&v>=0&&v<=4);
 if(q.type==='pace') return typeof answer==='number'&&Number.isInteger(answer)&&answer>=1&&answer<=10;
 if(q.type==='multi') return Array.isArray(answer)&&answer.length>0&&answer.length<=(q.maxSelections??2)&&new Set(answer).size===answer.length&&answer.every(id=>q.options.some(o=>o.id===id))&&(!q.exclusiveOption||!answer.includes(q.exclusiveOption)||answer.length===1);
 return typeof answer==='string'&&q.options.some(o=>o.id===answer);
}
export function score(answers: Answers): Profile {
 const earned=emptyVector(),possible=emptyVector(),evidence=emptyVector(),state=emptyVector(),explicit=emptyVector();
 let answered=0,stateAnswered=0;
 for(const q of questions){
  const a=answers[q.id]; if(!isAnswered(q,a))continue; answered++;
  if(q.layer==='trait'){
   const selected=q.options.filter(o=>Array.isArray(a)?a.includes(o.id):o.id===a);
   for(const d of dimensionIds){const max=Math.max(...q.options.map(o=>o.weights[d]??0)); if(max){earned[d]+=Math.max(...selected.map(o=>o.weights[d]??0)); possible[d]+=max;evidence[d]++;}}
  } else if(q.layer==='state'&&q.dimension&&typeof a==='object'&&!Array.isArray(a)){
   state[q.dimension]=a.state*25;explicit[q.dimension]=a.need*25;stateAnswered++;
  }
 }
 const trait=emptyVector(),need=emptyVector();
 const stateAdjustment: Vector={sanctuary:(state.sanctuary+state.creation+state.order)/3,autonomy:state.autonomy,order:(state.autonomy+state.order)/2,mastery:state.mastery,discovery:state.discovery,creation:(state.autonomy+state.meaning)/2,connection:(explicit.connection+100-state.connection)/2,meaning:state.meaning};
 for(const d of dimensionIds){
  trait[d]=possible[d]?Math.round(100*earned[d]/possible[d]):0;
  const hasState=questions.some(q=>q.dimension===d&&isAnswered(q,answers[q.id]));
  const weights=(evidence[d]?scoringConfig.trait:0)+(hasState?scoringConfig.explicit+scoringConfig.state:0);
  need[d]=weights?Math.round((trait[d]*scoringConfig.trait+(hasState?explicit[d]*scoringConfig.explicit+stateAdjustment[d]*scoringConfig.state:0))/weights):0;
 }
 const top=[...dimensionIds].sort((a,b)=>need[b]-need[a]);
 return {trait,state,explicit,need,evidence,answered,stateAnswered,top};
}
export const topDimensions = (vector: Vector): Dimension[] => [...dimensionIds].sort((a,b)=>vector[b]-vector[a]);
