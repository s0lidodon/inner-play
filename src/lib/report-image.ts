import { dimensions, dimension } from '../data/dimensions';
import { MODEL_VERSION, SCORE_BOUNDARY, SCORE_MAX } from '../data/scoring-config';
import { report } from './report';
import { gameCoverUrl } from './game-cover';
import type { Match, Profile } from '../types';

const ink='#f3ecdf', muted='#b5bfd6', cyan='#9bd9e4', lavender='#beb0f4', gold='#f5d58a';
const serif='"Songti SC", "SimSun", serif', sans='"Microsoft YaHei", "PingFang SC", sans-serif';

function loadImage(src: string, label: string): Promise<HTMLImageElement> {
 return new Promise((resolve,reject)=>{
  const img=new Image();
  const timer=setTimeout(()=>{img.src='';reject(new Error(`${label}加载超时，请检查网络后重试。`));},20000);
  img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';
  img.onload=()=>{clearTimeout(timer);resolve(img)};
  img.onerror=()=>{clearTimeout(timer);reject(new Error(`${label}暂时无法加载，请稍后重试。`))};
  img.src=src;
 });
}

// Render directly at export resolution: independent of viewport, scroll and chart animations.
export async function createReportImage(profile: Profile, matches: Match[]): Promise<Blob> {
 const overflow=[...Object.values(profile.trait),...Object.values(profile.need)].some(v=>v>SCORE_BOUNDARY),max=overflow?SCORE_MAX:SCORE_BOUNDARY;
 const [hero,covers]=await Promise.all([
  loadImage('./images/pixel-night.webp','报告背景'),
  Promise.all(matches.map(m=>loadImage(gameCoverUrl(m.game.id),`${m.game.name}的官方封面`).catch(()=>null))),
 ]);
 await document.fonts.ready;
 const canvas=document.createElement('canvas');canvas.width=1080;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('当前浏览器无法生成图片，请换一个浏览器重试。');
 const font=(size:number,heading=false)=>{ctx.font=`${size}px ${heading?serif:sans}`};
 const lines=(value:string,width:number)=>{
  const result:string[]=[];let line='';
  for(const char of value){if(char==='\n'){result.push(line);line='';continue}if(line&&ctx.measureText(line+char).width>width){result.push(line);line=char}else line+=char}
  if(line)result.push(line);return result;
 };
 const r=report(profile);
 font(25);const summaryLines=lines(r.text,490);
 const summaryHeight=Math.max(420,summaryLines.length*39+150);
 const chartY=420+summaryHeight+55, gamesY=chartY+760;
 const rows=matches.map(m=>{
  font(36,true);const title=lines(m.game.name,460);
  font(26);const description=lines(`${m.reasons.length?`回应你对${m.reasons.map(d=>dimension(d).short).join('、')}的需要。`:''}${m.game.advice}`,460);
  font(21);const risk=lines(`留意：${m.game.risk}`,460);
  return {title,description,risk,height:Math.max(250,title.length*48+description.length*40+risk.length*31+65)};
 });
 const adjustments=matches[0]?.adjustments??[],matchingNotes=adjustments.length?'排序参考：'+adjustments.join('；')+'。':'';
 font(23);const notesHeight=matchingNotes?lines(matchingNotes,972).length*34+30:0;
 canvas.height=gamesY+140+notesHeight+rows.reduce((sum,row)=>sum+row.height+30,0)+280;
 ctx.fillStyle='#0e1930';ctx.fillRect(0,0,1080,canvas.height);
 ctx.textBaseline='top';
 const text=(value:string,x:number,y:number,size=26,color=ink,heading=false)=>{font(size,heading);ctx.fillStyle=color;ctx.fillText(value,x,y)};
 const paragraph=(value:string,x:number,y:number,width:number,size=26,color=muted,lineHeight=40,heading=false)=>{
  font(size,heading);const wrapped=lines(value,width);wrapped.forEach((line,i)=>text(line,x,y+i*lineHeight,size,color,heading));return wrapped.length*lineHeight;
 };
 const rule=(y:number)=>{ctx.strokeStyle='#35455e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(54,y);ctx.lineTo(1026,y);ctx.stroke()};
 const bar=(x:number,y:number,width:number,height:number,color:string)=>{if(width<=0)return;ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,width,height,Math.min(height/2,width/2));ctx.fill()};
 // Existing pixel scene, with open sky behind the heading and the full shore at the bottom.
 const heroCropHeight=hero.width*405/1080;
 ctx.drawImage(hero,0,(hero.height-heroCropHeight)/2,hero.width,heroCropHeight,0,0,1080,405);
 text('心 灵 游 境',54,40,30,ink,true);text('I N N E R  P L A Y',54,84,16,lavender);
 text('我的内心星图',54,140,64,ink,true);
 text(`此刻的我：${(profile.needTop.length?profile.needTop:profile.top).slice(0,3).map(d=>dimension(d).short).join(' · ')||'等待发现'}`,54,232,27);
 const cx=270,cy=625,radius=140;
 const point=(i:number,value:number)=>{const a=i*Math.PI/4-Math.PI/2;return [cx+Math.cos(a)*radius*value/SCORE_BOUNDARY,cy+Math.sin(a)*radius*value/SCORE_BOUNDARY] as const};
 const polygon=(values:number[],stroke?:string,fill?:string)=>{
  ctx.beginPath();values.forEach((v,i)=>{const [x,y]=point(i,v);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
 };
 ctx.lineWidth=1;[25,50,75,SCORE_BOUNDARY].forEach(v=>polygon(dimensions.map(()=>v),overflow&&v===SCORE_BOUNDARY?'#9b885d':'#354962'));
 dimensions.forEach((d,i)=>{const [x,y]=point(i,SCORE_BOUNDARY);ctx.strokeStyle='#354962';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();const [tx,ty]=point(i,197/radius*SCORE_BOUNDARY);ctx.textAlign='center';text(d.short,tx,ty-13,24,Math.max(profile.trait[d.id],profile.need[d.id])>SCORE_BOUNDARY?gold:ink);});ctx.textAlign='left';
 const needPoints=dimensions.map(d=>profile.need[d.id]),traitPoints=dimensions.map(d=>profile.trait[d.id]);
 ctx.save();ctx.lineJoin='round';
 polygon(needPoints,undefined,'rgba(190,176,244,.16)');polygon(traitPoints,undefined,'rgba(155,217,228,.11)');
 ctx.lineWidth=5.5;polygon(needPoints,lavender);ctx.lineWidth=3;polygon(traitPoints,cyan);
 for(const layer of ['need','trait'] as const)dimensions.forEach((d,i)=>{const evidence=layer==='trait'?profile.evidence:profile.needEvidence;if(!evidence[d.id])return;const value=profile[layer][d.id],[x,y]=point(i,value),color=layer==='trait'?cyan:lavender;if(value>SCORE_BOUNDARY){ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();}ctx.fillStyle=layer==='need'?'#0e1930':color;ctx.strokeStyle=color;ctx.lineWidth=layer==='need'?2:1;ctx.beginPath();ctx.arc(x,y,layer==='need'?5:3.2,0,Math.PI*2);ctx.fill();ctx.stroke();});
 ctx.restore();
 bar(60,845,32,6,cyan);text('平时喜欢的体验',104,833,20,muted);
 bar(290,845,32,6,lavender);text('最近想要的体验',334,833,20,muted);
 let sy=432;sy+=paragraph(r.title,536,sy,490,39,ink,54,true)+24;
 paragraph(r.text,536,sy,490,25,muted,39);
 rule(chartY-35);text('喜欢什么，想要什么',54,chartY,42,ink,true);
 bar(568,chartY+19,30,8,cyan);text('平时喜欢的体验',610,chartY+9,21,muted);
 bar(810,chartY+19,30,8,lavender);text('最近想要的体验',852,chartY+9,21,muted);
 const bx=290,bw=650,top=chartY+138;
 if(overflow){ctx.fillStyle='#e8c57808';ctx.fillRect(bx+bw*SCORE_BOUNDARY/max,top-12,bw*(max-SCORE_BOUNDARY)/max,8*65+2)}
 (overflow?[0,25,50,75,SCORE_BOUNDARY,SCORE_MAX]:[0,25,50,75,SCORE_BOUNDARY]).forEach(v=>{const x=bx+bw*v/max;ctx.textAlign='center';text(String(v),x,chartY+88,21,muted);ctx.setLineDash(overflow&&v===SCORE_BOUNDARY?[]:[3,8]);ctx.strokeStyle=overflow&&v===SCORE_BOUNDARY?'#9b885d':'#27364e';ctx.beginPath();ctx.moveTo(x,top-12);ctx.lineTo(x,top+8*65-10);ctx.stroke();ctx.setLineDash([])});ctx.textAlign='left';
 dimensions.forEach((d,i)=>{
  const y=top+i*65;ctx.fillStyle=d.color;ctx.beginPath();ctx.arc(67,y+13,6,0,Math.PI*2);ctx.fill();text(d.short,88,y,25);
  ([['trait',cyan,'evidence'],['need',lavender,'needEvidence']] as const).forEach(([key,color,evidence],j)=>{const yy=y+j*24,value=profile[key][d.id],outside=value>SCORE_BOUNDARY;bar(bx,yy,bw,9,'#1d2c44');bar(bx,yy,bw*value/max,9,outside?gold:color);ctx.textAlign='right';text(profile[evidence][d.id]?String(value):'—',1026,yy-6,20,outside?gold:ink);ctx.textAlign='left'});
 });
 text('100 为参考外圈，最高 120；分数不是能力或人口百分位。',54,top+540,21,muted);
 rule(gamesY-35);text('今晚，给自己一场温柔的冒险',54,gamesY,43,ink,true);
 text('结合你平时喜欢的、最近想要的，以及现在的精力',54,gamesY+66,23,lavender);
 let y=gamesY+140;
 if(matchingNotes)y+=paragraph(matchingNotes,54,y,972,23,muted,34)+30;
 matches.forEach((m,i)=>{
  const cover=covers[i],row=rows[i],w=470,h=470*215/460;
  if(cover){
   const scale=Math.min(w/cover.width,h/cover.height);
   ctx.drawImage(cover,54+(w-cover.width*scale)/2,y+(h-cover.height*scale)/2,cover.width*scale,cover.height*scale);
  }else{
   ctx.fillStyle='#1d2c44';ctx.fillRect(54,y,w,h);
   ctx.textAlign='center';text('封面暂时无法加载',54+w/2,y+h/2-13,26,muted);ctx.textAlign='left';
  }
  let ty=y;row.title.forEach(line=>{text(line,566,ty,36,ink,true);ty+=48});ty+=15;
  row.description.forEach(line=>{text(line,566,ty,26,muted);ty+=40});ty+=15;
  row.risk.forEach(line=>{text(line,566,ty,21,muted);ty+=31});
  y+=row.height;rule(y);y+=30;
 });
 ctx.textAlign='center';text('也来发现适合你的游戏',540,y+24,38,ink,true);
 text('s0lidodon.github.io/inner-play/',540,y+90,25,cyan);
 text('喜欢的体验会变化，这只是一次探索的起点。',540,y+146,22,muted);
 text(`仅用于自我探索，非临床测验或医学建议 · 模型 ${MODEL_VERSION}`,540,y+186,19,muted);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('图片生成失败，请重试。')),'image/png'));
}
