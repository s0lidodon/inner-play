import { useEffect, useRef, useState } from 'react';
import { Download } from './Icons';
import { createReportImage } from '../lib/report-image';
import type { Match, Profile } from '../types';
import type { ReportDisplay } from '../lib/report-display';

export function SaveReport({profile,matches,display,onNotice}:{profile:Profile;matches:Match[];display?:ReportDisplay;onNotice:(message:string)=>void}) {
 const [busy,setBusy]=useState(false),[url,setUrl]=useState('');
 const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false);
 useEffect(()=>{if(url)dialog.current?.showModal();return()=>{if(url)URL.revokeObjectURL(url)}},[url]);
 const filename='心灵游境-我的内心星图.png';
 const save=async()=>{
  if(lock.current)return;lock.current=true;setBusy(true);
  try {
   const blob=await createReportImage(profile,matches,display),next=URL.createObjectURL(blob);
   setUrl(next);
   const link=document.createElement('a');link.href=next;link.download=filename;document.body.append(link);link.click();link.remove();
   onNotice('报告长图已生成。若未自动下载，可在预览中保存图片。');
  } catch(error){onNotice(error instanceof Error?error.message:'图片生成失败，请重试。')}
  finally{lock.current=false;setBusy(false)}
 };
 return <><button className="report-save-button" onClick={save} disabled={busy} aria-busy={busy}><Download size={16}/>{busy?'正在生成长图…':'保存报告'}</button>
 <dialog className="report-image-dialog" ref={dialog} onClose={()=>setUrl('')} aria-labelledby="report-image-title">
  <div className="report-image-toolbar"><div><h2 id="report-image-title">你的报告长图</h2><p>可下载 PNG，或长按图片保存。图片包含报告解读与分值，分享前请确认。</p></div><button className="secondary" onClick={()=>dialog.current?.close()}>关闭</button></div>
  {url&&<><a className="primary" href={url} download={filename}>下载图片</a><img className="report-export-preview" src={url} alt="我的内心星图：报告解读、八维分值与当前推荐游戏"/></>}
 </dialog></>;
}
