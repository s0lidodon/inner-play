import { MODEL_VERSION } from '../data/scoring-config';
import { questions } from '../data/questions';
import { isAnswered } from './scoring';
import type { Answers, Feedback } from '../types';
export const STORAGE_KEY='inner-play:v1';
export interface Saved { version:string; answers:Answers; index:number; completed:boolean; feedback:Feedback[] }
export const fresh = ():Saved=>({version:MODEL_VERSION,answers:{},index:0,completed:false,feedback:[]});
export function readStorage():Saved {
 try{const raw=localStorage.getItem(STORAGE_KEY);if(!raw)return fresh();const data=JSON.parse(raw);
 if(![MODEL_VERSION,'3.1.0','3.0.0','2.1.0','2.0.0','1.0.0','1.1.0'].includes(data.version)||typeof data.answers!=='object'||!data.answers||Array.isArray(data.answers))return fresh();
 if(![MODEL_VERSION,'3.1.0','3.0.0'].includes(data.version))return {...fresh(),feedback:Array.isArray(data.feedback)?data.feedback.filter((f:Feedback)=>typeof f?.gameId==='string'&&Array.isArray(f.before)&&Array.isArray(f.after)):[]};
 const answers:Answers={}; for(const q of questions)if(isAnswered(q,data.answers[q.id]))answers[q.id]=data.answers[q.id];
 return {version:MODEL_VERSION,answers,index:Number.isInteger(data.index)?Math.max(0,Math.min(questions.length-1,data.index)):0,completed:data.completed===true&&questions.filter(q=>!q.skippable).every(q=>isAnswered(q,answers[q.id])),feedback:Array.isArray(data.feedback)?data.feedback.filter((f:Feedback)=>typeof f?.gameId==='string'&&Array.isArray(f.before)&&Array.isArray(f.after)):[]};
 }catch{return fresh()}
}
export function saveStorage(data:Saved):boolean {try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));return true}catch{return false}}
export function clearStorage():boolean {try{localStorage.removeItem(STORAGE_KEY);return true}catch{return false}}
