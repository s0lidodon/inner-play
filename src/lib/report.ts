import { dimension } from '../data/dimensions';
import type { Profile } from '../types';
const titles = {sanctuary:'静谧世界的重建者',autonomy:'无边旷野的漫游者',order:'秩序花园的守护者',mastery:'群山之间的攀登者',discovery:'未知世界的发现者',creation:'内在宇宙的创造者',connection:'温暖灯火的寻觅者',meaning:'灵魂故事的收藏家'};
export function report(p: Profile){
 const [a,b]=p.top.length?p.top:p.needTop;
 if(!a)return {title:'等待发现的体验偏好',text:'这次回答尚不足以区分体验偏好与当下需求。你可以返回补充行动或需求题，或直接逛逛游戏图鉴。意象、自填内容与状态限制不单独生成推荐，未作答不代表低偏好。'};
 let title=titles[a];
 if([a,b].includes('autonomy')&&[a,b].includes('creation'))title='自由世界的建筑师';
 if([a,b].includes('discovery')&&[a,b].includes('meaning'))title='星海深处的思考者';
 if([a,b].includes('order')&&[a,b].includes('connection'))title='四季流转的生活家';
 if([a,b].includes('sanctuary')&&[a,b].includes('discovery'))title='远方微光的追寻者';
 const names=(ids:Profile['top'])=>ids.slice(0,3).map(d=>'「'+dimension(d).short+'」').join('、');
 return {title,text:'在《异世界之旅》中，'+(p.top.length?'你的体验选择相对偏向'+names(p.top)+'。':'体验偏好还没有足够线索。')+(p.needTop.length?'最近两周，你更希望找回'+names(p.needTop)+'。':'当下需求尚无明确线索，推荐先参考体验偏好。')+'推荐也参考已填写的精力、重试意愿与紧张程度。意象和自填内容不计分，映射为待试测的编辑假设，不代表稳定人格或心理诊断。'};
}
