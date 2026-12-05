import { dimension } from '../data/dimensions';
import type { Profile } from '../types';
const titles = {sanctuary:'静谧世界的重建者',autonomy:'无边旷野的漫游者',order:'秩序花园的守护者',mastery:'群山之间的攀登者',discovery:'未知世界的发现者',creation:'内在宇宙的创造者',connection:'温暖灯火的寻觅者',meaning:'灵魂故事的收藏家'};
export function report(p: Profile){
 const [a,b]=p.top;
 if(!a)return {title:'等待发现的体验偏好',text:'这次回答尚不足以区分体验偏好。你可以返回补充行动题，或直接逛逛游戏图鉴。意象题不计分，未作答不代表低偏好。'};
 let title=titles[a];
 if([a,b].includes('autonomy')&&[a,b].includes('creation'))title='自由世界的建筑师';
 if([a,b].includes('discovery')&&[a,b].includes('meaning'))title='星海深处的思考者';
 if([a,b].includes('order')&&[a,b].includes('connection'))title='四季流转的生活家';
 if([a,b].includes('sanctuary')&&[a,b].includes('discovery'))title='远方微光的追寻者';
 return {title,text:'在《旧宅的一个月》中，你的行动选择相对偏向'+p.top.slice(0,3).map(d=>'「'+dimension(d).short+'」').join('、')+'。这只是本次回答中的体验偏好，不代表稳定人格或近期心理状态。行动题映射为未经验证的暂定规则，意象题不计分。下面的游戏是可以尝试的起点，是否真正适合，仍由游玩后的感受来决定。'};
}
