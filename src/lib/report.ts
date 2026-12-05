import { dimension } from '../data/dimensions';
import { topDimensions } from './scoring';
import type { Profile } from '../types';
const titles = {sanctuary:'静谧世界的重建者',autonomy:'无边旷野的漫游者',order:'秩序花园的守护者',mastery:'群山之间的攀登者',discovery:'未知世界的发现者',creation:'内在宇宙的创造者',connection:'温暖灯火的寻觅者',meaning:'灵魂故事的收藏家'};
export function report(p: Profile){
 const [a,b,c]=p.top,trait=topDimensions(p.trait)[0];
 let title=titles[a];
 if([a,b].includes('autonomy')&&[a,b].includes('creation'))title='自由世界的建筑师';
 if([a,b].includes('discovery')&&[a,b].includes('meaning'))title='星海深处的思考者';
 if([a,b].includes('order')&&[a,b].includes('connection'))title='四季流转的生活家';
 if([a,b].includes('sanctuary')&&[a,b].includes('discovery'))title='远方微光的追寻者';
 const state=p.state.creation>=75?'你提到最近容易疲惫，因此这一次会更重视操作负担和可以停下来的空间。':p.state.discovery>=75?'你提到最近的生活有些重复，因此我们为新鲜感和未知留出了更多位置。':p.state.order>=75?'你提到近期需要处理较多信息，因此清晰、适量的反馈会比更多任务更值得尝试。':'状态与需要会随生活变化，这份报告只描绘你这一次回答的轮廓。';
 const preference=Object.values(p.trait).some(v=>v>0)?`在这次回答里，你的行动选择相对偏向「${dimension(trait).short}」。`:'这次行动选择尚不足以区分体验偏好，暂不判断长期倾向。';
 return {title,text:`${preference}结合你直接表达的需要，当下更突出的方向是「${dimension(a).short}」与「${dimension(b).short}」。${state}你也可以为「${dimension(c).short}」留一个小小的入口。行动题映射为未经验证的暂定规则，意象题不计分。下面的游戏是可以尝试的起点，是否真正适合，仍由游玩后的感受来决定。`,state};
}
