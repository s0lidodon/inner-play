import { useState } from 'react';
import type { Game } from '../types';

// Official store/website artwork; catalog IDs remain stable for saved feedback.
const covers: Record<string, string> = {
 '1562590': 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1372320/header.jpg',
 'zelda-botw': 'https://assets.nintendo.com/image/upload/store/software/switch/70010000000025/7137262b5a64d921e193653f8aa0b722925abc5680380ca0e18a5cfd91697f58',
 'zelda-totk': 'https://assets.nintendo.com/image/upload/store/software/switch/70010000063714/fb30eab428df3fc993b41c76e20f72e4d76d49734d17d31996b5ab61c414b117',
 'minecraft': 'https://www.minecraft.net/content/dam/minecraftnet/games/minecraft/key-art/About-Minecraft_Featured-Image-0_570x321.jpg',
};

export function GameCover({game}:{game:Game}) {
 const [failed,setFailed]=useState(false);
 const src=covers[game.id]??`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${game.id}/header.jpg`;
 return failed?<span className="cover-unavailable"><strong>{game.name}</strong><span>封面暂时无法加载 · 查看游戏详情</span></span>:<img className="official-game-image" src={src} alt={`${game.name}官方封面`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>;
}
