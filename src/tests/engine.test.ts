import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, questionContext } from '../data/questions';
import { dimensions, sections } from '../data/dimensions';
import { games } from '../data/games';
import { score, isAnswered } from '../lib/scoring';
import { rank, recommend } from '../lib/matching';
import { readStorage, saveStorage, clearStorage, fresh, STORAGE_KEY } from '../lib/storage';
import { dimensionIds, type Answers, type Dimension } from '../types';

function persona(primary:Dimension,needs:Dimension[],states:Partial<Record<Dimension,number>>={}):Answers{
 const answers:Answers={};
 for(const [index,q] of questions.entries()){
  if(q.layer==='trait'){const id=q.options.find(o=>(o.weights[primary]??0)>0)?.id??q.options[Math.floor(index/2)%q.options.length].id;answers[q.id]=q.type==='multi'?[id]:id;}
  if(q.layer==='state')answers[q.id]={state:states[q.dimension!]??0,need:needs.includes(q.dimension!)?4:1};
 }
 return answers;
}
test('28 unique questions, five story stages and eight state questions',()=>{
 assert.equal(questions.length,28);assert.equal(new Set(questions.map(q=>q.id)).size,28);
 assert.deepEqual(sections.map((_,s)=>questions.filter(q=>q.section===s).length),[4,4,4,4,4,8]);
 assert.ok(questions.slice(0,20).every(q=>q.skippable));
 for(const d of dimensionIds)assert.equal(questions.filter(q=>q.dimension===d).length,1);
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
 for(const key of ['trait','need','evidence'] as const)assert.deepEqual(imagery[key],base[key]);
 const states:Answers=Object.fromEntries(questions.filter(q=>q.layer==='state').map(q=>[q.id,{state:0,need:4}]));
 assert.ok(Object.values(score(states).need).every(n=>n>=0&&n<=100));
 assert.ok(Object.values(score(states).evidence).every(n=>n===0));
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
 assert.equal(isAnswered(questions[22],{state:-1,need:3}),false);assert.equal(isAnswered(questions[0],'invalid'),false);
});
test('deterministic scores, independent trait/state, changes produce real differences',()=>{
 const a=persona('mastery',['mastery']),b={...a,q28:{state:4,need:0},q23:{state:4,need:4},q25:{state:4,need:2}};
 assert.deepEqual(score(a),score(a));assert.deepEqual(score(a).trait,score(b).trait);assert.notDeepEqual(score(a).need,score(b).need);assert.notDeepEqual(recommend(score(a)).now.map(m=>m.game.id),recommend(score(b)).now.map(m=>m.game.id));
 for(const v of [score(a).trait,score(a).need,score(b).need])for(const n of Object.values(v))assert.ok(n>=0&&n<=100);
});
test('removed chapter answers cannot affect scoring or recommendations',()=>{
 const a=persona('sanctuary',['sanctuary']);
 const legacy={...a,q31:'0',q32:'0',q33:'0',q34:'1',q35:['手机'],q36:'0'};
 assert.equal(sections.length,6);assert.ok(questions.every(q=>q.section<6));
 assert.deepEqual(score(a),score(legacy));assert.deepEqual(recommend(score(a)),recommend(score(legacy)));
 assert.equal(rank(score(legacy)).length,200);
});
test('recommendations are unique, explain actual dimension intersections, sort reproducibly',()=>{
 const a=persona('creation',['creation','autonomy']);const p=score(a),r=recommend(p),all=[...r.now,...r.longTerm,...r.explore];
 assert.equal(all.length,8);assert.equal(new Set(all.map(m=>m.game.id)).size,all.length);assert.deepEqual(r,recommend(p));
 for(const m of all)for(const d of m.reasons){assert.ok(p.need[d]>0);assert.ok(m.game.dimensions[d]>=3)}
});
const cases:[string,Dimension,Dimension[],Partial<Record<Dimension,number>>][]=[
 ['高压力低精力','sanctuary',['sanctuary','autonomy'],{sanctuary:4,creation:4,order:4}],
 ['生活重复需探索','discovery',['discovery','autonomy'],{discovery:4}],
 ['喜欢挑战需胜任','mastery',['mastery'],{mastery:4}],
 ['喜欢创造表达','creation',['creation','autonomy'],{autonomy:2}],
 ['需要陪伴共鸣','connection',['connection','meaning'],{meaning:3}],
 ['复杂经营秩序','order',['order','mastery'],{}],
 ['长期高难度近期疲惫','mastery',['sanctuary','autonomy'],{creation:4,sanctuary:4,order:4}],
];
test('seven personas show distinct recommendations and fatigue changes high-challenge suitability',()=>{
 const snapshots=cases.map(([name,d,needs,state])=>{const a=persona(d,needs,state),p=score(a),r=recommend(p);assert.equal(r.now.length,3);return {name,p,a,r}});
 const signature=new Set(snapshots.map(x=>x.r.now.map(m=>m.game.id).join(',')));assert.ok(signature.size>=6);
 assert.ok(snapshots[0].r.now.every(m=>m.game.experience.complexity<=2));
 assert.ok(snapshots[2].r.now.some(m=>m.game.dimensions.mastery===5));
 assert.ok(snapshots[3].r.now.some(m=>m.game.dimensions.creation===5));
 assert.ok(snapshots[4].r.now.some(m=>m.game.dimensions.connection>=4));
 assert.ok(snapshots[5].r.now.some(m=>m.game.dimensions.order===5));
 const last=snapshots[6];const pool=rank(last.p);const longTop=[...pool].sort((a,b)=>b.longTerm-a.longTerm).slice(0,3);
 const average=(items:typeof pool)=>items.reduce((s,m)=>s+m.game.experience.challenge+m.game.experience.complexity,0)/items.length;
 assert.ok(average(last.r.now)<average(longTop),'current recommendations must require less effort than long-term favorites');
 for(const x of snapshots)console.log(`${x.name}：${x.r.now.map(m=>m.game.name).join('、')}；长期：${x.r.longTerm.map(m=>m.game.name).join('、')}`);
});
test('storage persists, restores, rejects malformed/versioned data, clears only own key',()=>{
 const memory=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>memory.set(key,value),removeItem:(key:string)=>memory.delete(key)},configurable:true});
 const data={...fresh(),answers:persona('creation',['creation']),index:25,completed:true};assert.equal(saveStorage(data),true);assert.deepEqual(readStorage(),data);
 const legacy={...data,version:'1.0.0',index:35,completed:false,answers:{...data.answers,q31:'0',q35:['手机']},feedback:[{id:'kept',gameId:'1055540',date:'2026-12-01',before:[3,3,3,3],after:[4,4,4,4],expected:'是',tired:'否',ended:'是'}]};
 memory.set(STORAGE_KEY,JSON.stringify(legacy));const restored=readStorage();assert.equal(restored.index,0);assert.equal(restored.completed,false);assert.deepEqual(restored.answers,{});assert.deepEqual(restored.feedback,legacy.feedback);assert.equal(score(restored.answers).answered,0);
 const partial={...legacy,answers:{q001:'0',q35:['手机']}};memory.set(STORAGE_KEY,JSON.stringify(partial));assert.equal(readStorage().completed,false);assert.equal(readStorage().index,0);
 memory.set(STORAGE_KEY,'broken');assert.deepEqual(readStorage(),fresh());memory.set(STORAGE_KEY,JSON.stringify({...data,version:'old'}));assert.deepEqual(readStorage(),fresh());
 memory.set('other-site-data','keep');saveStorage(data);assert.equal(clearStorage(),true);assert.equal(memory.get('other-site-data'),'keep');assert.deepEqual(readStorage(),fresh());
 Object.defineProperty(globalThis,'localStorage',{get:()=>{throw new Error('blocked')},configurable:true});assert.equal(saveStorage(data),false);assert.equal(clearStorage(),false);assert.deepEqual(readStorage(),fresh());
});
