import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, questionContext, questionOptions } from '../data/questions';
import { dimensions } from '../data/dimensions';
import { games } from '../data/games';
import { MODEL_VERSION, SCORE_MAX } from '../data/scoring-config';
import { score, isAnswered } from '../lib/scoring';
import { rank, recommend, matchingVector } from '../lib/matching';
import { report } from '../lib/report';
import { readStorage, saveStorage, clearStorage, fresh, STORAGE_KEY } from '../lib/storage';
import { dimensionIds, type Answer, type Answers, type Dimension } from '../types';

function persona(primary:Dimension):Answers{
 const answers:Answers={journey02:'0'};
 for(const [index,q] of questions.entries())if(q.layer==='trait'){
  answers[q.id]=q.options.find(o=>(o.weights[primary]??0)>0)?.id??q.options[Math.floor(index/2)%q.options.length].id;
 }
 return answers;
}

test('v3 has 36 unique questions, 22 journey questions, 14 recent questions and 193 options',()=>{
 assert.equal(MODEL_VERSION,'3.2.0');
 assert.deepEqual(questions.map(q=>q.id),Array.from({length:36},(_,i)=>'journey'+String(i+1).padStart(2,'0')));
 assert.equal(questions.filter(q=>q.section==='journey').length,22);
 assert.equal(questions.filter(q=>q.section==='recent').length,14);
 assert.equal(questions.reduce((n,q)=>n+q.options.length,0),193);
 assert.deepEqual(questions.filter(q=>q.type==='multi').map(q=>q.id),['journey33','journey34','journey36']);
 for(const q of questions){assert.ok(q.skippable);assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);for(const o of q.options)assert.ok(isAnswered(q,q.type==='multi'?[o.id]:o.id));}
});

test('multi-select validation limits two choices, rejects duplicates and keeps opt-out exclusive',()=>{
 const escape=questions[32],needs=questions[33];
 for(const value of [[],['0','1','2'],['0','0'],['6','0'],['invalid'],'0'])assert.equal(isAnswered(escape,value),false);
 for(const value of [['0'],['0','1'],['6']])assert.equal(isAnswered(escape,value),true);
 assert.equal(isAnswered(needs,['0','6']),true);
 assert.equal(score({journey33:['0','4']}).need.sanctuary,76);
 assert.equal(score({journey33:['0','4']}).needEvidence.sanctuary,1);
 assert.deepEqual(score({journey33:['0','1','2']}),score({}));
});

test('custom answers validate, count as answered and never generate scores or preferences',()=>{
 for(const q of [questions[0],questions[24],questions[33]]){
  assert.ok(isAnswered(q,{text:'自己的想法'}));
  for(const value of [{text:''},{text:'  '},{text:'x'.repeat(501)},null,5,{text:5}])assert.equal(isAnswered(q,value as Answer),false);
 }
 const p=score({journey06:{text:'很想挑战'},journey25:{text:'精力很足'},journey34:{text:'想要安宁'}});
 assert.equal(p.answered,3);assert.deepEqual(p.trait,score({}).trait);assert.deepEqual(p.need,score({}).need);assert.deepEqual(p.preferences,{});
 assert.deepEqual(recommend(p),{now:[],more:[],explore:[],eligible:0});
});

test('scenery and recent music or travel tastes do not infer psychological scores',()=>{
 const answers:Answers=Object.fromEntries([1,2,4,5,7,9,20,23,24].map(n=>['journey'+String(n).padStart(2,'0'),'0']));
 const p=score(answers),empty=score({});assert.equal(p.answered,9);
 for(const key of ['trait','need','evidence','needEvidence','preferences'] as const)assert.deepEqual(p[key],empty[key]);
 assert.deepEqual(p.top,[]);assert.deepEqual(p.needTop,[]);assert.equal(recommend(p).eligible,0);
});

test('story recalls current choices and handles solo or unanswered companion without inventing company',()=>{
 assert.match(questionContext(questions[2],{journey02:'4'}),/独自.*旅人/);
 assert.match(questionContext(questions[5],{journey01:'2'}),/凭空创造物品/);
 assert.match(questionContext(questions[6],{journey05:'2'}),/未知的世界/);
 assert.match(questionContext(questions[19],{journey08:'4',journey11:'0'}),/空房.*地下迷宫/);
 assert.equal(questionContext(questions[19],{}),'');
 assert.equal(questionContext(questions[15],{}),'');
 assert.match(questionContext(questions[22],{}),/最近两周/);
 assert.equal(questionOptions(questions[15],{journey02:'4'})[2].text,'独自听湖声');
 const solo=score({journey02:'4',journey16:'2',journey22:'3'}),together=score({journey02:'0',journey16:'2',journey22:'3'}),unknown=score({journey16:'2',journey22:'3'});
 assert.equal(solo.trait.connection,0);assert.equal(solo.trait.sanctuary,76);assert.equal(solo.trait.autonomy,64);
 assert.equal(together.trait.connection,85);assert.equal(together.trait.autonomy,0);assert.deepEqual(unknown.top,[]);
});

test('trait and recent needs are independent, including missing evidence and graded autonomy',()=>{
 const base=score(persona('mastery')),recent=score({...persona('mastery'),journey34:['0','6'],journey25:'0'});
 assert.deepEqual(recent.trait,base.trait);assert.deepEqual(recent.evidence,base.evidence);
 assert.equal(base.needEvidence.sanctuary,0);assert.equal(recent.need.sanctuary,76);assert.equal(recent.need.connection,76);
 const one=score({journey06:'4'});assert.equal(one.trait.sanctuary,76);assert.equal(one.evidence.sanctuary,1);assert.equal(one.evidence.meaning,0);
 assert.deepEqual(['0','1','2','3'].map(id=>score({journey29:id}).need.autonomy),[0,49,64,76]);
 assert.equal(score({journey29:'0'}).needEvidence.autonomy,1);
});

test('neutral and opt-out choices do not turn into low preference evidence',()=>{
 const p=score({journey17:'5',journey18:'4',journey28:'1',journey33:['6'],journey36:['1','6']});
 assert.equal(p.answered,5);assert.deepEqual(p.evidence,score({}).evidence);assert.deepEqual(p.needEvidence,score({}).needEvidence);
 assert.equal(recommend(p).eligible,0);
});

test('recent play preferences override journey preferences and unanswered state stays absent',()=>{
 assert.deepEqual(score({}).preferences,{});
 assert.equal(score({journey14:'3'}).preferences.social,5);
 assert.equal(score({journey14:'3',journey31:'0'}).preferences.social,0);
 const p=score({journey25:'0',journey26:'4',journey32:'4',journey35:'0'});
 assert.deepEqual(p.preferences,{energy:0,mentalLoad:5,intensity:0});
 assert.equal(recommend(p).eligible,0);
});

test('200 unique games retain complete attributes and local cover identities',()=>{
 assert.equal(games.length,200);assert.equal(new Set(games.map(g=>g.id)).size,200);
 for(const g of games){assert.ok(g.name&&g.english&&g.risk&&g.advice&&g.source&&g.updated);assert.ok(g.url.startsWith('https://'));assert.ok(g.platforms.length);assert.equal(Object.keys(g.dimensions).length,8);for(const [key,value] of Object.entries(g.experience)){if(key==='online')assert.equal(typeof value,'boolean');else assert.ok(Number.isFinite(value)&&Number(value)>=0&&(key==='minutes'||Number(value)<=5))}assert.equal(Object.keys(g.experience).length,18);for(const d of dimensions)assert.ok(g.dimensions[d.id]>=0&&g.dimensions[d.id]<=5)}
});

test('eight preference patterns remain distinct and recommendation reasons use actual intersections',()=>{
 const signatures=new Set<string>();
 for(const d of dimensionIds){
  const p=score(persona(d)),r=recommend(p),all=[...r.now,...r.more,...r.explore],vector=matchingVector(p);
  signatures.add(r.now.map(m=>m.game.id).join(','));
  assert.equal(all.length,8);assert.equal(new Set(all.map(m=>m.game.id)).size,8);assert.deepEqual(r,recommend(p));
  for(const m of all)for(const reason of m.reasons){assert.ok(vector[reason]>0);assert.ok(m.game.dimensions[reason]>=3);}
  for(const value of [...Object.values(p.trait),...Object.values(p.need)])assert.ok(value>=0&&value<=SCORE_MAX);
 }
 assert.ok(signatures.size>=6);
});

test('new needs change recommendations without changing journey preference and support needs-only answers',()=>{
 const a=score({...persona('mastery'),journey34:['0']}),b=score({...persona('mastery'),journey34:['5']});
 assert.deepEqual(a.trait,b.trait);assert.notDeepEqual(recommend(a).now.map(m=>m.game.id),recommend(b).now.map(m=>m.game.id));
 const needsOnly=score({journey34:['6']});assert.deepEqual(needsOnly.top,[]);assert.equal(recommend(needsOnly).now.length,3);
 assert.deepEqual(matchingVector(needsOnly),needsOnly.need);assert.deepEqual(matchingVector(score(persona('creation'))),score(persona('creation')).trait);
 assert.match(report(needsOnly).text,/还不太清楚你平时喜欢什么/);
});

test('low energy and retry tolerance favor lower loads across all recommendation groups',()=>{
 const base=persona('mastery'),rest=score({...base,journey25:'0',journey26:'4',journey32:'0',journey35:'0'}),active=score({...base,journey25:'4',journey26:'0',journey32:'3',journey35:'4'});
 assert.deepEqual(rest.trait,active.trait);
 const low=recommend(rest),high=recommend(active);
 const load=(items:typeof low.now)=>items.reduce((sum,m)=>sum+m.game.experience.challenge+m.game.experience.cognitive+m.game.experience.timePressure,0)/items.length;
 assert.ok(load(low.now)<load(high.now));
 const lowRank=rank(rest),highRank=rank(active);
 assert.ok(lowRank.find(m=>m.game.id==='814380')!.current<highRank.find(m=>m.game.id==='814380')!.current);
 for(const match of [...low.now,...low.more,...low.explore])assert.ok(match.adjustments.some(s=>s.includes('精力较少')));
});

test('social preference changes mandatory co-op ranking without penalizing optional solo modes equally',()=>{
 const base={journey34:['6']} as Answers,solo=rank(score({...base,journey31:'0'})),coop=rank(score({...base,journey31:'4'}));
 const value=(matches:typeof solo,id:string)=>matches.find(m=>m.game.id===id)!.current;
 assert.ok(value(solo,'1426210')<value(coop,'1426210'));
 assert.ok(value(coop,'1426210')-value(solo,'1426210')>value(coop,'972660')-value(solo,'972660'));
});

test('old bank IDs and malformed answers cannot affect v3 scores',()=>{
 const a=persona('creation'),legacy={...a,house04:'0',house13:'1',house19:5,q25:'0',q35:['手机']} as unknown as Answers;
 assert.deepEqual(score(a),score(legacy));assert.deepEqual(recommend(score(a)),recommend(score(legacy)));
 for(const invalid of [null,4,NaN,{},['0'],'invalid'])assert.deepEqual(score({journey25:invalid as Answer}),score({}));
});

test('storage resumes v3, resets all earlier question banks, keeps feedback and clears only own key',t=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage')});
 const memory=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>memory.set(key,value),removeItem:(key:string)=>memory.delete(key)},configurable:true});
 const feedback=[{id:'kept',gameId:'1055540',date:'2026-12-05',before:[3,3,3,3],after:[4,4,4,4],expected:'是',tired:'否',ended:'是'}];
 const data={...fresh(),answers:{...persona('creation'),journey23:{text:'自己的音乐'},journey34:['0','5']},index:35,completed:true,feedback};
 assert.ok(saveStorage(data));assert.deepEqual(readStorage(),data);
 for(const version of ['3.0.0','3.1.0']){memory.set(STORAGE_KEY,JSON.stringify({...data,version}));assert.deepEqual(readStorage(),data);}
 for(const version of ['1.0.0','1.1.0','2.0.0','2.1.0']){
  memory.set(STORAGE_KEY,JSON.stringify({...data,version}));assert.deepEqual(readStorage(),{...fresh(),feedback});
 }
 memory.set(STORAGE_KEY,JSON.stringify({...data,answers:{journey34:['0','1','2'],journey35:4,journey22:{text:'ok'}},index:99}));
 assert.deepEqual(readStorage().answers,{journey22:{text:'ok'}});assert.equal(readStorage().index,35);
 for(const value of ['broken',JSON.stringify({...data,version:'old'}),JSON.stringify({...data,answers:[]})]){memory.set(STORAGE_KEY,value);assert.deepEqual(readStorage(),fresh());}
 memory.set('other-site-data','keep');saveStorage(data);assert.ok(clearStorage());assert.equal(memory.get('other-site-data'),'keep');assert.deepEqual(readStorage(),fresh());
 Object.defineProperty(globalThis,'localStorage',{get:()=>{throw new Error('blocked')},configurable:true});assert.equal(saveStorage(data),false);assert.equal(clearStorage(),false);assert.deepEqual(readStorage(),fresh());
});
