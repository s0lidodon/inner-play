export function Scene({ variant='forest', className='' }: { variant?:string; className?:string }) {
 const coast=variant==='sea'||variant==='garden';
 return <img className={`scene scene-${variant} ${className}`} src={`./images/${coast?'pixel-coast':'pixel-night'}.webp`} alt={coast?'月光下的海岸、花园与灯塔，原创像素意境插画':'星夜下的湖泊与小屋，原创像素意境插画'} loading="lazy" decoding="async" width={coast?1536:1672} height={coast?1024:941}/>;
}
