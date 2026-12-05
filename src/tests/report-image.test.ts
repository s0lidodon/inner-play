import test from 'node:test';
import assert from 'node:assert/strict';
import { createReportImage } from '../lib/report-image';
import { gameCoverUrl } from '../lib/game-cover';
import { score } from '../lib/scoring';
import { recommend } from '../lib/matching';
import type { ReportDisplay } from '../lib/report-display';

for(const failure of ['none','one','all','timeout','breakthrough'] as const){
 test(`report export succeeds with cover failure: ${failure}`,async t=>{
  const profile=score({journey13:'0',journey34:['0','5'],journey25:'0',journey07:{text:'这是私密的自填内容'}}),matches=recommend(profile).now;
  const display:ReportDisplay={trait:{...profile.trait},need:{...profile.need}};
  if(failure==='breakthrough'){display.breakthrough={layer:'need',dimension:'sanctuary',original:profile.need.sanctuary,value:118};display.need.sanctuary=118;}
  const drawn:string[]=[],texts:string[]=[];
  const failed=new Set((failure==='all'?matches:failure==='none'||failure==='breakthrough'?[]:matches.slice(0,1)).map(m=>gameCoverUrl(m.game.id)));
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
  const pending=createReportImage(profile,matches,display);
  if(failure==='timeout'){
   await Promise.resolve();
   t.mock.timers.tick(20000);
  }
  assert.equal(await pending,output);
  assert.ok(texts.includes('喜欢什么，想要什么'));
  assert.ok(texts.includes('平时喜欢的体验')&&texts.includes('最近想要的体验'));
  if(failure==='breakthrough'){
   assert.ok(texts.includes('星光彩蛋 · 安宁突破边界'));
   assert.ok(texts.includes(`最近想要的体验：展示值 118 · 原始分数 ${profile.need.sanctuary}`));
   assert.ok(texts.includes('仅为趣味展示加成，不影响游戏推荐；雷达图最外圈为 100。'));
   assert.ok(texts.includes('118')&&texts.includes('120'));
  }else assert.ok(!texts.some(value=>value.includes('星光彩蛋')));
  assert.ok(!texts.some(t=>/私密的自填内容/.test(t)));
  assert.deepEqual(drawn,['./images/pixel-night.webp',...matches.map(m=>gameCoverUrl(m.game.id)).filter(url=>!failed.has(url))]);
  assert.equal(texts.filter(value=>value==='封面暂时无法加载').length,failed.size);
  for(const match of matches)assert.ok(texts.includes(match.game.name));
 });
}
