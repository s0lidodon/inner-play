import { useState } from 'react';
import type { Game } from '../types';
import { gameCoverUrl } from '../lib/game-cover';


export function GameCover({game}:{game:Game}) {
 const [failed,setFailed]=useState(false);
 const src=gameCoverUrl(game.id);
 return failed?<span className="cover-unavailable"><strong>{game.name}</strong><span>封面暂时无法加载 · 查看游戏详情</span></span>:<img className="official-game-image" src={src} alt={`${game.name}官方封面`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>;
}
