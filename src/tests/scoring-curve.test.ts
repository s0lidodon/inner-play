import test from 'node:test';
import assert from 'node:assert/strict';
import { nourishmentScore, score } from '../lib/scoring';
import { matchingVector, recommend } from '../lib/matching';
import { SCORE_BOUNDARY, SCORE_MAX } from '../data/scoring-config';
import { questions, questionOptions } from '../data/questions';
import { dimensionIds, type Answers } from '../types';
import { sampledAnswers, focusedAnswers } from './scoring-samples';

test('the score curve is monotone, preserves zero and reserves overflow for substantial consistent evidence',()=>{
 assert.equal(nourishmentScore(0,0),0);
 for(let possible=1;possible<=40;possible++){
  let previous=0;
  for(let step=0;step<=possible*3;step++){
   const value=nourishmentScore(step/3,possible);
   assert.ok(value>=previous&&value<=SCORE_MAX);previous=value;
   if(step===0)assert.equal(value,0);
   if(possible<8)assert.ok(value<=SCORE_BOUNDARY);
  }
 }
 assert.equal(nourishmentScore(1,1),76);
 assert.equal(nourishmentScore(7,7),99);
 assert.equal(nourishmentScore(8,8),102);
 assert.equal(nourishmentScore(12,12),109);
 assert.ok(nourishmentScore(3,10)>30&&nourishmentScore(6,10)>60);
});

test('consistent answers naturally cross the boundary and the same values feed matching',()=>{
 const answers=focusedAnswers('mastery'),p=score(answers),vector=matchingVector(p);
 assert.equal(p.trait.mastery,109);assert.equal(p.top[0],'mastery');
 assert.equal(vector.mastery,p.trait.mastery*0.45+p.need.mastery*0.55);
 const changed=score({...answers,journey06:'1'});
 assert.ok(changed.trait.mastery<p.trait.mastery);
 assert.ok(changed.trait.mastery<=SCORE_BOUNDARY);
 assert.deepEqual(changed.need,p.need);
 assert.deepEqual(recommend(p),recommend(score(answers)));
});

test('answer order and unscored scenery cannot change scores or select lucky reports',()=>{
 const answers=sampledAnswers(324,.65),reordered:Answers=Object.fromEntries(Object.entries(answers).reverse().map(([key,value])=>[key,Array.isArray(value)?[...value].reverse():value]));
 assert.deepEqual(score(reordered),score(answers));
 const changed=score({...answers,journey01:'5',journey04:'3',journey07:{text:'custom'},legacyQuestion:'1'}),p=score(answers);
 for(const key of ['trait','need','evidence','needEvidence'] as const)assert.deepEqual(changed[key],p[key]);
});

test('40,000 held-out questionnaires stay below 5% overflow in each cohort and have fuller ordinary profiles',t=>{
 for(const [name,bias,skip] of [['uniform',0,0],['moderate preference',.35,0],['strong preference',.65,0],['partial answers',.35,.35]] as const){
  let outside=0,total=0,oldTotal=0,axes=0;
  for(let seed=10001;seed<=20000;seed++){
   const answers=sampledAnswers(seed,bias,skip),p=score(answers);
   if([...Object.values(p.trait),...Object.values(p.need)].some(v=>v>SCORE_BOUNDARY))outside++;
   // Reconstruct the previous percentage scale for the fullness comparison only.
   const earned={trait:Object.fromEntries(dimensionIds.map(d=>[d,0])),need:Object.fromEntries(dimensionIds.map(d=>[d,0]))};
   for(const q of questions){
    if(q.layer!=='trait'&&q.layer!=='need')continue;
    const answer=answers[q.id],selected=questionOptions(q,answers).filter(o=>Array.isArray(answer)?answer.includes(o.id):answer===o.id);
    for(const d of dimensionIds)earned[q.layer][d]+=Math.max(0,...selected.map(o=>o.weights[d]??0));
   }
   for(const layer of ['trait','need'] as const)for(const d of dimensionIds){
    const evidence=(layer==='trait'?p.evidence:p.needEvidence)[d],value=p[layer][d];
    assert.ok(value>=0&&value<=SCORE_MAX);
    if(!evidence){assert.equal(value,0);continue}
    total+=value;oldTotal+=Math.round(100*earned[layer][d]/evidence);axes++;
    if(!earned[layer][d])assert.equal(value,0);
   }
  }
  assert.ok(outside<500,`${name}: ${outside}/10000 reports overflow`);
  if(name==='strong preference')assert.ok(outside>0,'naturally concentrated answers must be able to cross the boundary');
  assert.ok(total/axes>oldTotal/axes*1.4,`${name}: profiles should be fuller without lifting zero-support axes`);
  t.diagnostic(`${name}: overflow ${(outside/100).toFixed(2)}%; mean dimension ${(oldTotal/axes).toFixed(2)} -> ${(total/axes).toFixed(2)}`);
 }
});
