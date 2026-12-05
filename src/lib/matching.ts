import { games } from '../data/games';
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
export function rank(profile: Profile): Match[] {
 return games.map(game=>{
  const current=affinity(profile.trait,game.dimensions);
  const reasons=[...dimensionIds].sort((a,b)=>profile.trait[b]*game.dimensions[b]-profile.trait[a]*game.dimensions[a]).filter(d=>game.dimensions[d]>=3&&profile.trait[d]>0).slice(0,2);
  return {game,current:Math.round(current*10)/10,reasons};
 }).sort((a,b)=>b.current-a.current||a.game.id.localeCompare(b.game.id));
}
export function recommend(profile: Profile): Recommendations {
 if(!profile.top.length)return {now:[],more:[],explore:[],eligible:0};
 const pool=rank(profile),used=new Set<string>();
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
 const explore=take(pool.filter(m=>m.game.dimensions[profile.top[0]]<4||m.game.dimensions[profile.top[1]]>=4),2);
 return {now,more,explore,eligible:pool.length};
}
