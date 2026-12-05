import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, questionOptions } from '../data/questions';
import { dimensionIds, type Answers, type Dimension } from '../types';
import { score } from '../lib/scoring';
import { recommend } from '../lib/matching';
import { getReportDisplay } from '../lib/report-display';

function randomAnswers(seed:number,primary?:Dimension):Answers {
 let state=seed;
 const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
 const answers:Answers={};
 for(const q of questions){
  const options=questionOptions(q,answers),favored=primary?options.filter(o=>(o.weights[primary]??0)>0):[];
  const pool=favored.length&&random()<0.65?favored:options;
  const chosen=pool[Math.floor(random()*pool.length)].id;
  if(q.type==='multi'){
   const second=options[Math.floor(random()*options.length)].id;
   answers[q.id]=chosen===q.exclusiveOption||second===q.exclusiveOption||chosen===second?[chosen]:[chosen,second];
  }else answers[q.id]=chosen;
 }
 return answers;
}

let rareAnswers:Answers={};
for(let seed=1;seed<=10000;seed++){
 const answers=randomAnswers(seed,'sanctuary');
 if(getReportDisplay(score(answers),answers).breakthrough){rareAnswers=answers;break}
}

test('a rare display boosts exactly one supported direction without changing scores, evidence or matching',()=>{
 const profile=score(rareAnswers),before=structuredClone(profile),matches=recommend(profile);
 const display=getReportDisplay(profile,rareAnswers),bonus=display.breakthrough;
 assert.ok(bonus);assert.ok(bonus.original>=60);assert.ok(bonus.value>=108&&bonus.value<=118);
 assert.ok((bonus.layer==='trait'?profile.evidence:profile.needEvidence)[bonus.dimension]>=4);
 const changes=(['trait','need'] as const).flatMap(layer=>dimensionIds.filter(id=>display[layer][id]!==profile[layer][id]));
 assert.deepEqual(changes,[bonus.dimension]);
 assert.equal(display[bonus.layer][bonus.dimension],bonus.value);
 assert.equal(profile[bonus.layer][bonus.dimension],bonus.original);
 assert.deepEqual(profile,before);assert.deepEqual(recommend(profile),matches);
 assert.ok(Object.values(profile.trait).concat(Object.values(profile.need)).every(v=>v>=0&&v<=100));
});

test('the same answer set has a stable display regardless of object order, multi-choice order or unrelated data',()=>{
 const reordered:Answers=Object.fromEntries(Object.entries(rareAnswers).reverse().map(([key,value])=>[key,Array.isArray(value)?[...value].reverse():value]));
 const expected=getReportDisplay(score(rareAnswers),rareAnswers);
 assert.ok(expected.breakthrough);
 assert.deepEqual(getReportDisplay(score(reordered),reordered),expected);
 const extras={...reordered,oldQuestion:'0',unknown:{text:'private'}};
 assert.deepEqual(getReportDisplay(score(extras),extras),expected);
 assert.deepEqual(getReportDisplay(score(JSON.parse(JSON.stringify(rareAnswers))),JSON.parse(JSON.stringify(rareAnswers))),expected);
 const incomplete={...rareAnswers,journey01:{text:'custom'}};
 const invalid={...rareAnswers,journey01:'invalid'};
 assert.deepEqual(getReportDisplay(score(incomplete),incomplete),getReportDisplay(score(invalid),invalid));
});

test('skipped, sparse and custom-only answers do not gain a breakthrough',()=>{
 for(const answers of [{},{journey34:['0','1']},Object.fromEntries(questions.map(q=>[q.id,{text:'my words'}])),Object.fromEntries(Object.entries(rareAnswers).slice(0,23))] as Answers[]){
  const profile=score(answers),display=getReportDisplay(profile,answers);
  assert.equal(display.breakthrough,undefined);assert.deepEqual(display,{trait:profile.trait,need:profile.need});
 }
});

test('breakthrough frequency stays below 5% in 20,000 varied simulated questionnaires',t=>{
 for(const biased of [false,true]){
  let count=0;
  for(let seed=1;seed<=10000;seed++){
   const answers=randomAnswers(seed,biased?dimensionIds[seed%8]:undefined),profile=score(answers),display=getReportDisplay(profile,answers);
   if(display.breakthrough)count++;
   const outside=Object.values(display.trait).concat(Object.values(display.need)).filter(v=>v>100);
   assert.equal(outside.length,display.breakthrough?1:0);
   assert.ok(outside.every(v=>v>=108&&v<=118));
  }
  assert.ok(count>0&&count<500,`unexpected breakthrough count: ${count}`);
  t.diagnostic(`${biased?'Preference-biased':'Uniform'} choices: ${count}/10000 (${(count/100).toFixed(2)}%)`);
 }
});
