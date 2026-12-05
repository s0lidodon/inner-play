import { dimensionIds, type Question, type Dimension, type Answers } from '../types';
const seeds: [string, string[]][] = [
 [
  "你想象中的房子有几层？",
  [
   "一层",
   "两层",
   "三层或更多",
   "还没想好"
  ]
 ],
 [
  "推开门，客厅里有一扇窗。窗外是什么？",
  [
   "花园",
   "湖面",
   "小镇街道",
   "山林",
   "其他"
  ]
 ],
 [
  "窗边放着一件家具。你希望它是什么？",
  [
   "宽大的沙发",
   "一张长桌",
   "摇椅",
   "空书架",
   "其他"
  ]
 ],
 [
  "行李还在门口，离天黑有三个小时。你先做什么？",
  [
   "把房子里外走一遍",
   "把行李收好，安顿下来",
   "出门看看附近有什么",
   "在窗边坐一会儿",
   "找点东西吃，其他再说"
  ]
 ],
 [
  "醒来时，你希望外面是什么天气？",
  [
   "晴朗",
   "阴天",
   "小雨",
   "有风的天气",
   "都可以"
  ]
 ],
 [
  "屋里有一间暂时空着的小房间。你希望里面是什么样？",
  [
   "摆满书和收藏",
   "有工具和工作台",
   "有游戏、音响或投影",
   "只有舒服的座椅和灯",
   "留空，暂时不决定"
  ]
 ],
 [
  "你在储物柜找到一台能用的旧收音机。你会？",
  [
   "打开听听有什么节目",
   "研究怎么调到更多频道",
   "放在窗边，当作背景声",
   "收起来，暂时用不上"
  ]
 ],
 [
  "下午过去了，你发现自己很享受刚才做的事。更可能是什么原因？",
  [
   "发现了原本不知道的东西",
   "做出了一点看得见的成果",
   "完全忘了时间和其他事情",
   "终于弄明白一个问题",
   "只是舒服，不需要理由"
  ]
 ],
 [
  "告示板上有几张活动海报，哪两张会让你停下来？（最多选两项）",
  [
   "旧物修复工坊",
   "山间定向寻路",
   "桌游比赛",
   "露天电影",
   "社区晚餐",
   "自由逛集市",
   "都不太想参加"
  ]
 ],
 [
  "一位店主告诉你，镇外还有一条地图上没标出的散步路线，来回约一小时。你会？",
  [
   "现在就去看看",
   "问清路线，改天再去",
   "找个人一起去",
   "还是按原来的安排走",
   "看当天心情"
  ]
 ],
 [
  "回家路上，你经过一家小店，可以免费挑一件纪念品。你拿什么？",
  [
   "一本当地人的故事集",
   "一套小型拼装模型",
   "一张详细的周边地图",
   "一幅喜欢的画",
   "一副可以反复玩的牌",
   "什么也不拿"
  ]
 ],
 [
  "第二天，有人邀请你参加一个你本来就感兴趣的活动。你更希望怎么参加？",
  [
   "自己去，按自己的节奏",
   "和一个熟悉的人一起",
   "加入一群人，各自做事",
   "和大家一起完成一个目标",
   "都可以"
  ]
 ],
 [
  "你挑了一件自己感兴趣、可以做上几天的事。你希望它是什么？",
  [
   "学会一种新技能",
   "完成一件自己的作品",
   "找出一套更有效的方法",
   "探访几个没去过的地方",
   "读完或看完一段长故事",
   "不想给自己安排项目"
  ]
 ],
 [
  "假设你正在做一件喜欢的事，试了几次都没成功。没有期限，也没有损失。你会？",
  [
   "再试几次，想亲自突破",
   "换个方法，找出问题在哪",
   "看看别人是怎么做的",
   "先放下，有兴致再回来",
   "换一件更好玩的事"
  ]
 ],
 [
  "如果这件事有两种玩法，你更喜欢哪种？",
  [
   "规则清楚，目标明确",
   "目标明确，方法自己定",
   "没有固定目标，随时改变方向",
   "先有人带我，熟悉后自己来"
  ]
 ],
 [
  "镇上的俱乐部有一项你已经熟悉的活动。你会选哪种体验？",
  [
   "轻松玩，不计成绩",
   "和水平相近的人比一场",
   "尝试更难的版本",
   "和别人配合完成任务",
   "自己研究怎样做得更好",
   "不参加"
  ]
 ],
 [
  "你希望那间原本空着的小房间，现在是什么样？",
  [
   "多了自己做的东西",
   "多了收集来的物品",
   "变得整齐而好用",
   "成了常和别人相聚的地方",
   "还是空着，随时可以改变",
   "和第三天想象的一样"
  ]
 ],
 [
  "如果能把这个月的一段经历再过一次，你会选？",
  [
   "第一次发现新地方",
   "专心做事直到忘记时间",
   "终于解决一个难题",
   "和某个人度过的时光",
   "什么都不用做的下午",
   "被一个故事或景色打动的瞬间"
  ]
 ],
 [
  "你希望下一次回来，生活的节奏是什么样？",
  [
   "1 很慢、很安静 — 5 有起有落 — 10 紧凑、充满刺激（任选1至10）"
  ]
 ],
 [
  "离开时，你最希望自己带走哪两种感受？（最多选两项）",
  [
   "心里安静下来",
   "有了新的发现",
   "做成了想做的事",
   "可以按自己的方式生活",
   "和别人有了真实的联系",
   "留下一段值得回味的经历",
   "只是玩得很开心"
  ]
 ]
];

// Provisional editorial mappings, not validated psychometric weights.
const mappings: Partial<Record<number, (Dimension | null)[]>> = {
 4:['discovery','order','discovery','sanctuary','sanctuary'],
 7:['discovery','mastery','sanctuary',null],
 8:['discovery','creation',null,'mastery','sanctuary'],
 9:['creation','discovery','mastery','meaning','connection','autonomy',null],
 10:['discovery','order','connection',null,null],
 12:['autonomy','connection',null,'connection',null],
 13:['mastery','creation','order','discovery','meaning',null],
 14:['mastery','mastery',null,'autonomy','discovery'],
 15:['order','autonomy','autonomy',null],
 16:['sanctuary','mastery','mastery','connection','mastery',null],
 17:['creation','discovery','order','connection','autonomy',null],
 18:['discovery',null,'mastery','connection','sanctuary','meaning'],
 20:['sanctuary','discovery','mastery','autonomy','connection','meaning',null],
};
const traits: Question[] = seeds.map(([text,options],i)=>{
 const n=i+1,imagery=[1,2,3,5,6].includes(n),multi=n===9||n===20;
 return {id:'house'+String(n).padStart(2,'0'),section:Math.floor(i/4),text,type:n===19?'pace':multi?'multi':'choice',layer:imagery?'imagery':n===11?'interest':n===19?'pace':'trait',image:'forest',skippable:true,scoring:imagery||n===11||n===19?'none':'weighted-choice',...(multi?{maxSelections:2}:{}),...(n===9?{exclusiveOption:'6'}:{}),options:n===19?[]:options.map((text,j)=>({id:String(j),text,weights:mappings[n]?.[j]?{[mappings[n]![j]!]:1}:{}}))};
});
const stateSeeds = [
 ['过去两周，你感到紧绷、很难松下来的频率是？','此刻，你有多需要安静、没有催促的体验？'],
 ['过去两周，你感到时间被安排、很难自己决定的频率是？','此刻，你有多需要自己决定方向和节奏？'],
 ['过去两周，你需要同时处理太多信息、决定和任务的频率是？','此刻，你有多需要清晰、可控的反馈？'],
 ['过去两周，你感到缺少进展或成就的频率是？','此刻，你有多需要通过适度挑战感受进步？'],
 ['过去两周，你感到生活重复、缺少新鲜感的频率是？','此刻，你有多需要探索未知、发现新事物？'],
 ['过去两周，你感到精力不足、活动后容易疲惫的频率是？','此刻，你有多需要创造、装饰或表达想法？'],
 ['过去两周，社交和回应他人让你疲惫的频率是？','此刻，你有多需要陪伴、理解或温柔的联结？'],
 ['过去两周，你感到生活平淡、难被触动的频率是？','此刻，你有多需要故事、审美或情感共鸣？'],
];

const states: Question[] = stateSeeds.map(([text,needPrompt],i)=>({id:'q'+(i+23),section:5,text,needPrompt,dimension:dimensionIds[i],type:'state',layer:'state',image:'sea',skippable:false,scoring:'independent-scales',options:[]}));
export const questions: Question[] = [...traits,...states];
export function questionContext(q: Question, answers: Answers): string {
 const selected=(id:string)=>questions.find(x=>x.id===id)?.options.find(o=>o.id===answers[id])?.text;
 const view=selected('house02'),furniture=selected('house03'),room=selected('house06');
 const activities=Array.isArray(answers.house09)?questions[8].options.filter(o=>o.id!=='6'&&(answers.house09 as string[]).includes(o.id)).map(o=>o.text):[];
 if(q.id==='house01')return '请按平时的自己和第一直觉作答。不必寻找正确答案；除注明多选或程度选择外，每题选一项。若没有合适选项，可以跳过。你继承了一座乡间旧宅。这个夏天，你有一个月的空闲，生活开支也已安排妥当。带着行李，你沿小路来到房子前。';
 if(q.id==='house05')return '房子已经熟悉了一些。'+(view&&view!=='其他'?'窗外是'+view+'。':'窗外仍是你第一天想象的景色。')+(furniture&&furniture!=='其他'?'窗边放着'+furniture+'。':'窗边保留着你想象的布置。')+'今天没有任何安排。';
 if(q.id==='house09')return '周末，你沿着小路来到镇上。广场有一块活动告示板，旁边的店铺也都开着。';
 if(q.id==='house12'||q.id==='house16')return activities.length?'你曾在告示板前留意过：'+activities.join('、')+'。这次可以想象其中一项活动。':'';
 if(q.id==='house13')return '日子渐渐有了自己的节奏。镇上的活动还在继续，家里也有一些可以随时开始的小事。';
 if(q.id==='house15')return '假设有一件你感兴趣的事，不论你是否安排了项目。';
 if(q.id==='house17')return '一个月过去了。你收拾行李，最后一次经过客厅的窗边。房子会保留原样，你随时可以回来。'+(room?'还记得那间小房间吗？你当时希望它：'+room+'。':'');
 return '';
}
