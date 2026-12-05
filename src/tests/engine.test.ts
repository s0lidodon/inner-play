import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, questionContext } from '../data/questions';
import { dimensions } from '../data/dimensions';
import { games } from '../data/games';
import { score, isAnswered } from '../lib/scoring';
import { rank, recommend } from '../lib/matching';
import { readStorage, saveStorage, clearStorage, fresh, STORAGE_KEY } from '../lib/storage';
import { dimensionIds, type Answers, type Dimension } from '../types';

function persona(primary:Dimension):Answers{
 const answers:Answers={};
 for(const [index,q] of questions.entries()){
  if(q.layer==='trait'){const id=q.options.find(o=>(o.weights[primary]??0)>0)?.id??q.options[Math.floor(index/2)%q.options.length].id;answers[q.id]=q.type==='multi'?[id]:id;}
 }
 return answers;
}
test('20 unique sequential questions without chapters or state scales',()=>{
 assert.equal(questions.length,20);
 assert.deepEqual(questions.map(q=>q.id),Array.from({length:20},(_,i)=>'house'+String(i+1).padStart(2,'0')));
 assert.ok(questions.every(q=>q.skippable&&!('section' in q)&&!('needPrompt' in q)));
});
test('multi-select limits, exclusive opt-out and pace boundaries',()=>{
 const activity=questions[8],feelings=questions[19],pace=questions[18];
 for(const value of [[],['0','1','2'],['0','0'],['6','0'],['invalid'],'0'])assert.equal(isAnswered(activity,value),false);
 for(const value of [['0'],['0','1'],['6']])assert.equal(isAnswered(activity,value),true);
 assert.equal(isAnswered(feelings,['0','6']),true);
 for(const value of [0,11,1.5,'5',NaN])assert.equal(isAnswered(pace,value),false);
 for(const value of [1,5,10])assert.equal(isAnswered(pace,value),true);
 const single=score({house09:['0']}),double=score({house09:['0','1']});
 assert.equal(double.trait.creation,single.trait.creation);
 assert.equal(double.trait.discovery,100);
});
test('imagery, interests and pace are recorded without changing dimension scores',()=>{
 const base=score({}),imagery=score({house01:'0',house02:'1',house03:'2',house05:'3',house06:'4',house11:'0',house19:10});
 assert.equal(imagery.answered,7);
 for(const key of ['trait','evidence'] as const)assert.deepEqual(imagery[key],base[key]);
});
test('story recalls current answers and does not invent participation',()=>{
 assert.match(questionContext(questions[4],{house02:'1',house03:'2'}),/湖面.*摇椅/);
 assert.match(questionContext(questions[4],{house02:'3',house03:'0'}),/山林.*宽大的沙发/);
 assert.match(questionContext(questions[16],{house06:'1'}),/有工具和工作台/);
 for(const index of [11,15]){
  assert.equal(questionContext(questions[index],{house09:['6']}),'');
  assert.equal(questionContext(questions[index],{}),'');
  assert.match(questionContext(questions[index],{house09:['0','3']}),/旧物修复工坊、露天电影/);
 }
 assert.match(questionContext(questions[14],{house13:'5'}),/假设/);
});
test('200 unique games, complete attributes, valid scores and sources',()=>{
 assert.equal(games.length,200);assert.equal(new Set(games.map(g=>g.id)).size,200);
 for(const g of games){assert.ok(g.name&&g.english&&g.risk&&g.advice&&g.source&&g.updated);assert.ok(g.url.startsWith('https://'));assert.ok(!/placeholder|占位/.test(g.name+g.english));assert.ok(g.platforms.length);assert.equal(Object.keys(g.dimensions).length,8);for(const [key,value] of Object.entries(g.experience)){if(key==='online')assert.equal(typeof value,'boolean');else assert.ok(Number.isFinite(value)&&Number(value)>=0&&(key==='minutes'||Number(value)<=5))}assert.equal(Object.keys(g.experience).length,18);for(const d of dimensions)assert.ok(g.dimensions[d.id]>=0&&g.dimensions[d.id]<=5)}
});
test('normalizes against available points and distinguishes missing from low score',()=>{
 const empty=score({}),one=score({house04:'3'});assert.equal(empty.evidence.sanctuary,0);assert.equal(one.evidence.sanctuary,1);assert.equal(one.trait.sanctuary,100);assert.equal(one.trait.autonomy,0);assert.equal(one.evidence.autonomy,0);
 assert.equal(isAnswered(questions[0],'invalid'),false);
});
test('preference scores are deterministic and different choices change recommendations',()=>{
 const a=persona('mastery'),b=persona('creation');
 assert.deepEqual(score(a),score(a));assert.notDeepEqual(score(a).trait,score(b).trait);
 assert.notDeepEqual(recommend(score(a)).now.map(m=>m.game.id),recommend(score(b)).now.map(m=>m.game.id));
 for(const answers of [a,b])for(const n of Object.values(score(answers).trait))assert.ok(n>=0&&n<=100);
});
test('removed chapter answers cannot affect scoring or recommendations',()=>{
 const a=persona('sanctuary');
 const legacy={...a,q31:'0',q32:'0',q33:'0',q34:'1',q35:['手机'],q36:'0',...JSON.parse('{"q23":{"state":4,"need":4},"q28":{"state":4,"need":0}}')};
 assert.deepEqual(score(a),score(legacy));assert.deepEqual(recommend(score(a)),recommend(score(legacy)));
 assert.equal(rank(score(legacy)).length,200);
});
test('recommendations are unique, explain actual dimension intersections, sort reproducibly',()=>{
 const a=persona('creation');const p=score(a),r=recommend(p),all=[...r.now,...r.more,...r.explore];
 assert.equal(all.length,8);assert.equal(new Set(all.map(m=>m.game.id)).size,all.length);assert.deepEqual(r,recommend(p));
 for(const m of all)for(const d of m.reasons){assert.ok(p.trait[d]>0);assert.ok(m.game.dimensions[d]>=3)}
});
test('eight preference patterns yield distinct recommendations',()=>{
 const signatures=new Set(dimensionIds.map(d=>recommend(score(persona(d))).now.map(m=>m.game.id).join(',')));
 assert.ok(signatures.size>=6);
});
test('empty and imagery-only answers do not invent personalized recommendations',()=>{
 for(const answers of [{},{house01:'0',house19:5}] as Answers[]){
  const p=score(answers);assert.deepEqual(p.top,[]);
  assert.deepEqual(recommend(p),{now:[],more:[],explore:[],eligible:0});
 }
});
test('storage persists, restores, rejects malformed/versioned data, clears only own key',()=>{
 const memory=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>memory.set(key,value),removeItem:(key:string)=>memory.delete(key)},configurable:true});
 const data={...fresh(),answers:persona('creation'),index:19,completed:true};assert.equal(saveStorage(data),true);assert.deepEqual(readStorage(),data);
 const previous={...data,version:'2.0.0',index:25,completed:false,answers:{...data.answers,q23:{state:4,need:4}}};
 memory.set(STORAGE_KEY,JSON.stringify(previous));assert.deepEqual(readStorage(),data);
 memory.set(STORAGE_KEY,JSON.stringify({...previous,index:8}));assert.equal(readStorage().index,8);assert.equal(readStorage().completed,false);
 const legacy={...data,version:'1.0.0',index:35,completed:false,answers:{...data.answers,q31:'0',q35:['手机']},feedback:[{id:'kept',gameId:'1055540',date:'2026-12-01',before:[3,3,3,3],after:[4,4,4,4],expected:'是',tired:'否',ended:'是'}]};
 memory.set(STORAGE_KEY,JSON.stringify(legacy));const restored=readStorage();assert.equal(restored.index,0);assert.equal(restored.completed,false);assert.deepEqual(restored.answers,{});assert.deepEqual(restored.feedback,legacy.feedback);assert.equal(score(restored.answers).answered,0);
 const partial={...legacy,answers:{q001:'0',q35:['手机']}};memory.set(STORAGE_KEY,JSON.stringify(partial));assert.equal(readStorage().completed,false);assert.equal(readStorage().index,0);
 memory.set(STORAGE_KEY,'broken');assert.deepEqual(readStorage(),fresh());memory.set(STORAGE_KEY,JSON.stringify({...data,version:'old'}));assert.deepEqual(readStorage(),fresh());
 memory.set('other-site-data','keep');saveStorage(data);assert.equal(clearStorage(),true);assert.equal(memory.get('other-site-data'),'keep');assert.deepEqual(readStorage(),fresh());
 Object.defineProperty(globalThis,'localStorage',{get:()=>{throw new Error('blocked')},configurable:true});assert.equal(saveStorage(data),false);assert.equal(clearStorage(),false);assert.deepEqual(readStorage(),fresh());
});
