// Original official store/website artwork. Keep catalog IDs stable for saved feedback.
const covers: Record<string, string> = {
 '1562590': 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1372320/header.jpg',
 'zelda-botw': 'https://assets.nintendo.com/image/upload/store/software/switch/70010000000025/7137262b5a64d921e193653f8aa0b722925abc5680380ca0e18a5cfd91697f58',
 'zelda-totk': 'https://assets.nintendo.com/image/upload/store/software/switch/70010000063714/fb30eab428df3fc993b41c76e20f72e4d76d49734d17d31996b5ab61c414b117',
 'minecraft': './images/minecraft-cover.jpg',
};
export const gameCoverUrl = (id: string) => covers[id] ?? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`;
