import { dimensionIds, type Vector } from '../types';
export const dimensions = [
  { id:'sanctuary', name:'安宁与安全', short:'安宁', color:'#7d9e8a', description:'给自己一个不用表现、可以安心停留的空间。', experience:'舒缓节奏、低失败惩罚与可随时暂停的体验', conflict:'倒计时、追赶排名与高失败惩罚' },
  { id:'autonomy', name:'自由与自主', short:'自由', color:'#93aeb7', description:'重新拿回选择方向和安排节奏的权利。', experience:'自由漫游、非线性目标和自主选择', conflict:'强制任务、每日签到与限时奖励' },
  { id:'order', name:'秩序与掌控', short:'秩序', color:'#bba57d', description:'让一点点混乱变得清晰，让行动得到可预期的回应。', experience:'整理、规划、建造和清晰可见的反馈', conflict:'过多并行任务与复杂管理可能增加负担' },
  { id:'mastery', name:'胜任与成长', short:'成长', color:'#b8917d', description:'在适合自己的挑战里，感受到能力正在生长。', experience:'适度挑战、技能练习和清晰的成长反馈', conflict:'难度骤增、反复失败与惩罚过重' },
  { id:'discovery', name:'好奇与探索', short:'探索', color:'#809baf', description:'为熟悉的日常开一扇窗，重新感受未知的吸引力。', experience:'世界探索、隐藏秘密与新奇机制', conflict:'迷路、信息过载或时间循环压力' },
  { id:'creation', name:'创造与表达', short:'创造', color:'#a49bbb', description:'让心里的想象有形状，留下属于自己的痕迹。', experience:'装饰、自由建造、个性设计与创作', conflict:'资源限制、效率比较与完美主义' },
  { id:'connection', name:'联结与归属', short:'联结', color:'#bf9a9a', description:'被陪伴、被回应，也有机会温柔地照料别人。', experience:'角色关系、照料或低压力合作；单机也能提供联结', conflict:'强制组队、社交义务与沟通压力' },
  { id:'meaning', name:'意义与共鸣', short:'共鸣', color:'#9396ae', description:'在故事和审美里，被触动，也获得理解自己的新角度。', experience:'叙事、音乐、艺术表达与值得回味的故事', conflict:'沉重主题和较强的情绪投入' },
] as const;
export const emptyVector = (): Vector => Object.fromEntries(dimensionIds.map(id=>[id,0])) as Vector;
export const dimension = (id: string) => dimensions.find(d=>d.id===id)!;
export const sections = [
  {title:'初到旧宅', subtitle:'带着行李，来到属于你的一个月。', scene:'forest'},
  {title:'没有安排的一天', subtitle:'在熟悉一点的房子里，按自己的心意生活。', scene:'forest'},
  {title:'周末的小镇', subtitle:'沿着小路，看看镇上的生活。', scene:'garden'},
  {title:'自己的节奏', subtitle:'想象那些愿意投入的小事。', scene:'garden'},
  {title:'离开与回望', subtitle:'一个月过去了，什么值得带走？', scene:'forest'},
  {title:'最近的你', subtitle:'看看过去一至两周，也听听此刻真正的需要。', scene:'sea'},
];
