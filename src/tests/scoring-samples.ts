import { questions, questionOptions } from '../data/questions';
import { dimensionIds, type Answers, type Dimension } from '../types';

export function sampledAnswers(seed:number,bias:number,skip=0):Answers {
 let state=seed;
 const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
 const answers:Answers={},primary=dimensionIds[seed%8];
 for(const q of questions){
  if(skip&&random()<skip)continue;
  const options=questionOptions(q,answers),favored=options.filter(o=>(o.weights[primary]??0)>0);
  const pool=favored.length&&random()<bias?favored:options,chosen=pool[Math.floor(random()*pool.length)].id;
  if(q.type==='multi'){
   const second=options[Math.floor(random()*options.length)].id;
   answers[q.id]=chosen===q.exclusiveOption||second===q.exclusiveOption||chosen===second?[chosen]:[chosen,second];
  }else answers[q.id]=chosen;
 }
 return answers;
}

export function focusedAnswers(primary:Dimension):Answers {
 const answers:Answers={};
 for(const q of questions){
  const options=questionOptions(q,answers),chosen=options.find(o=>(o.weights[primary]??0)>0)??options[0];
  answers[q.id]=q.type==='multi'?[chosen.id]:chosen.id;
 }
 return answers;
}
