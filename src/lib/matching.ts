import { games } from '../data/games';
import { emptyVector } from '../data/dimensions';
import { TRAIT_WEIGHT, NEED_WEIGHT } from '../data/scoring-config';
import { topDimensions } from './scoring';
import { dimensionIds, type Match, type Profile, type Recommendations, type Vector } from '../types';
function affinity(profile: Vector, game: Vector): number {
 const total=dimensionIds.reduce((s,d)=>s+profile[d],0);
 if(!total)return 0;
 // Weighted coverage less off-target breadth, so uniformly high tags do not win by default.
 const coverage=dimensionIds.reduce((s,d)=>s+profile[d]*game[d]/5,0)/total*100;
 const max=Math.max(...Object.values(profile),1);
 const breadth=dimensionIds.reduce((s,d)=>s+(1-profile[d]/max)*game[d],0)/8;
 return coverage-breadth*3;
}
export function matchingVector(profile: Profile): Vector {
 const vector=emptyVector(),hasTrait=profile.top.length>0,hasNeed=profile.needTop.length>0;
 for(const d of dimensionIds)vector[d]=hasTrait&&hasNeed?profile.trait[d]*TRAIT_WEIGHT+profile.need[d]*NEED_WEIGHT:hasNeed?profile.need[d]:profile.trait[d];
 return vector;
}
export function rank(profile: Profile): Match[] {
 const vector=matchingVector(profile),p=profile.preferences;
 return games.map(game=>{
  const e=game.experience,adjustments:string[]=[];
  let penalty=0;
  if(p.energy!==undefined){penalty+=(5-p.energy)/5*(e.cognitive*1.2+e.challenge+e.timePressure+(5-e.pause)*.5);if(p.energy<2.5)adjustments.push('精力较少，优先较低操作与认知负荷');}
  if(p.mentalLoad!==undefined){penalty+=p.mentalLoad/5*(e.cognitive+e.timePressure+e.daily+e.emotion*.5);if(p.mentalLoad>2.5)adjustments.push('思绪仍在忙碌，减少任务与时间压力');}
  if(p.failureTolerance!==undefined){penalty+=(5-p.failureTolerance)/5*e.failure*2;if(p.failureTolerance<2.5)adjustments.push('重试意愿较低，优先失败惩罚较低的体验');}
  if(p.intensity!==undefined){penalty+=Math.abs(p.intensity-e.pace)*3;adjustments.push('参考你希望的紧张程度');}
  for(const key of ['complexity','challenge','competition'] as const)if(p[key]!==undefined)penalty+=Math.abs(p[key]-e[key])*2;
  if(p.timePressure!==undefined)penalty+=Math.max(0,e.timePressure-p.timePressure)*2;
  if(p.pause!==undefined)penalty+=Math.max(0,p.pause-e.pause)*2;
  if(p.social!==undefined){
   const requiresCompany=game.mode==='coop'||game.mode==='online';
   if(p.social<=2){penalty+=(requiresCompany?12:0)+(2-p.social)*e.social;adjustments.push('当前倾向独处或轻陪伴，减少强制组队');}
   else if(p.social>=4){penalty+=game.mode==='solo'?8:0;adjustments.push('当前想与人互动，优先支持共同游玩');}
  }
  const current=affinity(vector,game.dimensions)-penalty;
  const reasons=[...dimensionIds].sort((a,b)=>vector[b]*game.dimensions[b]-vector[a]*game.dimensions[a]).filter(d=>game.dimensions[d]>=3&&vector[d]>0).slice(0,2);
  return {game,current:Math.round(Math.max(0,current)*10)/10,reasons,adjustments};
 }).sort((a,b)=>b.current-a.current||a.game.id.localeCompare(b.game.id));
}
export function recommend(profile: Profile): Recommendations {
 if(!profile.top.length&&!profile.needTop.length)return {now:[],more:[],explore:[],eligible:0};
 const pool=rank(profile),used=new Set<string>(),top=topDimensions(matchingVector(profile));
 function take(candidates:Match[],count:number){
  const selected:Match[]=[];
  for(let i=0;i<count;i++){
   const available=candidates.filter(m=>!used.has(m.game.id));
   available.sort((a,b)=>(b.current-selected.filter(x=>x.game.category===b.game.category).length*10)-(a.current-selected.filter(x=>x.game.category===a.game.category).length*10)||a.game.id.localeCompare(b.game.id));
   if(!available.length)break;selected.push(available[0]);used.add(available[0].game.id);
  }return selected;
 }
 const now=take(pool,3);
 const more=take(pool,3);
 const explore=take(pool.filter(m=>m.game.dimensions[top[0]]<4||m.game.dimensions[top[1]]>=4),2);
 return {now,more,explore,eligible:pool.length};
}
