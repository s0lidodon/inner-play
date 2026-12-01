import { games } from '../data/games';
import { dimensionIds, type Answers, type Game, type Match, type Profile, type Recommendations, type Vector } from '../types';
function affinity(profile: Vector, game: Vector): number {
 const total=dimensionIds.reduce((s,d)=>s+profile[d],0);
 if(!total)return 0;
 // Weighted coverage less off-target breadth, so uniformly high tags do not win by default.
 const coverage=dimensionIds.reduce((s,d)=>s+profile[d]*game[d]/5,0)/total*100;
 const max=Math.max(...Object.values(profile),1);
 const breadth=dimensionIds.reduce((s,d)=>s+(1-profile[d]/max)*game[d],0)/8;
 return coverage-breadth*3;
}
export function eligible(game: Game, answers: Answers): boolean {
 const platforms=answers.q35;
 if(Array.isArray(platforms)&&platforms.length&&!platforms.some(p=>game.platforms.includes(p)))return false;
 if(answers.q34==='0'&&(game.mode==='coop'||game.mode==='online'))return false;
 if(answers.q34==='1'&&game.mode==='solo')return false;
 const difficulty=answers.q31==='0'?2:answers.q31==='1'?4:5;
 const complexity=answers.q36==='0'?2:answers.q36==='1'?3:5;
 const minutes=answers.q32==='0'?15:answers.q32==='1'?30:Infinity;
 if(game.experience.challenge>difficulty||game.experience.complexity>complexity||game.experience.minutes>minutes)return false;
 if(answers.q33==='0'&&(game.experience.failure>2||game.experience.competition>0))return false;
 if(answers.q33==='1'&&game.experience.competition>2)return false;
 return true;
}
export function rank(profile: Profile, answers: Answers): Match[] {
 return games.filter(g=>eligible(g,answers)).map(game=>{
  const e=game.experience,s=profile.state,conflicts:string[]=[];let penalty=0;
  const add=(amount:number,message:string)=>{penalty+=amount;if(amount>=3)conflicts.push(message)};
  // Continuous corrections; no state answer on its own determines the result.
  add(s.order/100*e.cognitive*3,'近期信息负荷较高，这款游戏需要一定规划与判断');
  add(s.creation/100*(e.complexity*2+e.challenge*2+(e.minutes>30?8:0)+(5-e.pause)*2),'近期精力不足，操作、时长或暂停限制可能增加消耗');
  add(s.connection/100*e.social*4,'近期社交消耗较高，合作或联网互动可能有负担');
  add(s.sanctuary/100*(e.failure*2+e.timePressure*2),'近期较紧绷，失败惩罚或时间压力可能不合适');
  const longTerm=affinity(profile.trait,game.dimensions);
  const stateFit=(s.discovery/100*game.dimensions.discovery+s.autonomy/100*game.dimensions.autonomy)*1.5;
  const current=affinity(profile.need,game.dimensions)*.8+longTerm*.2+stateFit-penalty;
  const reasons=[...dimensionIds].sort((a,b)=>profile.need[b]*game.dimensions[b]-profile.need[a]*game.dimensions[a]).filter(d=>game.dimensions[d]>=3&&profile.need[d]>0).slice(0,2);
  const traitReasons=[...dimensionIds].sort((a,b)=>profile.trait[b]*game.dimensions[b]-profile.trait[a]*game.dimensions[a]).filter(d=>game.dimensions[d]>=3&&profile.trait[d]>0).slice(0,2);
  return {game,current:Math.round(current*10)/10,longTerm:Math.round(longTerm*10)/10,penalty,reasons,traitReasons,conflicts};
 }).sort((a,b)=>b.current-a.current||a.game.id.localeCompare(b.game.id));
}
export function recommend(profile: Profile, answers: Answers): Recommendations {
 const pool=rank(profile,answers),used=new Set<string>();
 function take(candidates:Match[],count:number,field:'current'|'longTerm'){
  const selected:Match[]=[];
  for(let i=0;i<count;i++){
   const available=candidates.filter(m=>!used.has(m.game.id));
   available.sort((a,b)=>(b[field]-selected.filter(x=>x.game.category===b.game.category).length*10)-(a[field]-selected.filter(x=>x.game.category===a.game.category).length*10)||a.game.id.localeCompare(b.game.id));
   if(!available.length)break;selected.push(available[0]);used.add(available[0].game.id);
  }return selected;
 }
 const now=take(pool,3,'current');
 const longTerm=take(pool,3,'longTerm');
 const explore=take(pool.filter(m=>m.game.dimensions[profile.top[0]]<4||m.game.dimensions[profile.top[1]]>=4),2,'current');
 return {now,longTerm,explore,eligible:pool.length};
}
