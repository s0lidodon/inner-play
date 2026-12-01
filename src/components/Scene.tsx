import { useId } from 'react';
export function Scene({ variant='forest', className='' }: { variant?:string; className?:string }) {
 const uid=useId().replace(/:/g,'');const night=variant==='night',sea=variant==='sea',garden=variant==='garden';
 const p=night?['#a7b3c1','#dbbac0','#7d91a2','#526d83','#344d61','#203d49']:sea?['#d9e3df','#f4e6c6','#9ab8b9','#789da5','#557e8b','#3c6571']:garden?['#dce0c8','#f3d7a8','#bbc1a0','#91a38c','#668875','#3b6656']:['#dbe0d3','#f2dbb6','#b2c3b7','#849f92','#527b6b','#315f50'];
 return <svg className={`scene ${className}`} viewBox="0 0 1000 800" role="img" aria-label={night?'星光下的山峦与湖泊':sea?'暖阳下的海岸与远山':garden?'被绿意环绕的静谧庭院':'森林、湖泊与远方的小屋，原创风景插画'} preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id={`${uid}s`} x2="0" y2="1"><stop stopColor={p[0]}/><stop offset="1" stopColor={p[1]}/></linearGradient><linearGradient id={`${uid}w`} x2="0" y2="1"><stop stopColor={p[2]}/><stop offset="1" stopColor={p[4]}/></linearGradient><filter id={`${uid}b`}><feGaussianBlur stdDeviation="22"/></filter></defs>
  <path fill={`url(#${uid}s)`} d="M0 0H1000V800H0z"/>
  <circle cx="640" cy="206" r="101" fill={night?'#f5e7d2':'#fff3d7'} opacity=".45" filter={`url(#${uid}b)`}/><circle cx="640" cy="206" r="62" fill="#fff1cf" opacity=".88"/>
  {night&&[80,145,230,360,490,780,850,910].map((x,i)=><circle key={x} cx={x} cy={80+(i*43)%170} r={i%2?2:3} fill="#fff5dc" opacity=".75"/>)}
  <path d="M0 397L135 250 217 332 386 170 530 348 665 287 804 377 920 264 1000 325V800H0Z" fill={p[2]}/>
  <path d="m235 351 151-181 107 133-104-69-61 79Z" fill="#f2eee0" opacity=".38"/>
  <path d="M0 440Q158 310 302 417T571 410Q767 329 1000 438V800H0Z" fill={p[3]}/>
  <path d="M0 506Q169 392 358 482T701 462Q847 417 1000 474V800H0Z" fill={p[4]} opacity=".8"/>
  <path d="M0 570Q280 474 500 512T1000 533V800H0Z" fill={`url(#${uid}w)`}/>
  <path d="M349 562q200-21 389 1M401 594q129-9 239 0M344 632q171-14 319 0M444 680h88" fill="none" stroke="#e4dfc6" strokeWidth="2" opacity=".35"/>
  <path d="M0 531Q136 455 271 533L423 591Q228 598 119 657L0 731Z" fill={p[4]}/>
  <path d="M1000 500Q866 467 784 552L689 592Q843 589 1000 689Z" fill={p[5]}/>
  {!sea&&<g transform="translate(208 476)"><path d="M0 0h68v52H0z" fill="#c8bc94"/><path d="m-13 3 46-38 49 38Z" fill="#435c4c"/><path d="M25 22h16v30H25z" fill="#6f7b60"/><path d="M49 15h11v13H49zM7 15h11v13H7z" fill="#f9e1a5"/><path d="M57-23v-18h9v27" fill="#435c4c"/></g>}
  <g fill={p[5]}>{[[-10,425,1.5],[64,436,1.1],[117,478,.8],[920,418,1.3],[987,376,1.65],[852,483,.7]].map(([x,y,s],i)=><g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-5-180h10V90H-5z"/><path d="M0-218-62-89h38l-55 93h155L26-89h36Z"/></g>)}</g>
  <path d="M0 728Q152 638 304 723T631 751Q830 667 1000 715V800H0Z" fill={p[5]}/>
  <g stroke="#a4b49a" strokeWidth="2" fill="none" opacity=".5"><path d="m78 800 13-80m-8 43-17-23m22 10 18-29m726 79-15-61m7 32 19-24m-21 14-21-17"/></g>
  <g fill="#f5deaf" opacity=".8"><circle cx="157" cy="656" r="2"/><circle cx="730" cy="610" r="2"/><circle cx="324" cy="696" r="2"/></g>
  <path d="m466 288 9-4 9 4m35-27 7-3 7 3" fill="none" stroke={p[4]} strokeWidth="2"/>
 </svg>;
}
