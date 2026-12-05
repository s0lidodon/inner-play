import test from 'node:test';
import assert from 'node:assert/strict';
import { createReportImage } from '../lib/report-image';
import { gameCoverUrl } from '../lib/game-cover';
import { score } from '../lib/scoring';
import { recommend } from '../lib/matching';
import { focusedAnswers } from './scoring-samples';

for(const failure of ['none','one','all','timeout','overflow'] as const){
 test(`report export succeeds with cover failure: ${failure}`,async t=>{
  const profile=score(failure==='overflow'?focusedAnswers('mastery'):{journey13:'0',journey34:['0','5'],journey25:'0',journey07:{text:'这是私密的自填内容'}}),matches=recommend(profile).now;
  const drawn:string[]=[],texts:string[]=[];
  const failed=new Set((failure==='all'?matches:failure==='none'||failure==='overflow'?[]:matches.slice(0,1)).map(m=>gameCoverUrl(m.game.id)));
  class FakeImage {
   width=460;height=215;onload:(()=>void)|null=null;onerror:(()=>void)|null=null;
   set src(value:string){
    if(!value)return;
    this.url=value;
    if(failed.has(value)&&failure==='timeout')return;
    queueMicrotask(()=>failed.has(value)?this.onerror?.():this.onload?.());
   }
   url='';
  }
  const context=new Proxy({
   measureText:(value:string)=>({width:value.length*20}),
   fillText:(value:string)=>texts.push(value),
   drawImage:(image:FakeImage)=>drawn.push(image.url),
  },{get:(target,key)=>Reflect.get(target,key)??(()=>{})});
  const output=new Blob(['png'],{type:'image/png'});
  const canvas={getContext:()=>context,toBlob:(callback:(blob:Blob)=>void)=>callback(output)};
  const originals=['Image','document'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)] as const);
  t.after(()=>{for(const [key,descriptor] of originals){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else Reflect.deleteProperty(globalThis,key)}});
  Object.defineProperty(globalThis,'Image',{configurable:true,value:FakeImage});
  Object.defineProperty(globalThis,'document',{configurable:true,value:{fonts:{ready:Promise.resolve()},createElement:()=>canvas}});
  if(failure==='timeout')t.mock.timers.enable({apis:['setTimeout']});
  const pending=createReportImage(profile,matches);
  if(failure==='timeout'){
   await Promise.resolve();
   t.mock.timers.tick(20000);
  }
  assert.equal(await pending,output);
  assert.ok(texts.includes('喜欢什么，想要什么'));
  assert.ok(texts.includes('平时喜欢的体验')&&texts.includes('最近想要的体验'));
  assert.ok(!texts.some(value=>/彩蛋|加成|原始分数|展示值/.test(value)));
  assert.ok(texts.includes('100 为参考外圈，最高 120；分数不是能力或人口百分位。'));
  if(failure==='overflow')assert.ok(texts.includes(String(profile.trait.mastery))&&texts.includes('120'));
  assert.ok(!texts.some(t=>/私密的自填内容/.test(t)));
  assert.deepEqual(drawn,['./images/pixel-night.webp',...matches.map(m=>gameCoverUrl(m.game.id)).filter(url=>!failed.has(url))]);
  assert.equal(texts.filter(value=>value==='封面暂时无法加载').length,failed.size);
  for(const match of matches)assert.ok(texts.includes(match.game.name));
 });
}
