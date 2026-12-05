import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { games } from '../data/games';
import { gameCoverUrl } from '../lib/game-cover';

test('every catalog game has a bundled JPEG cover without an external URL',()=>{
 for(const game of games){
  const url=gameCoverUrl(game.id);
  assert.ok(url.startsWith('./images/covers/'),game.name);
  const image=readFileSync(new URL(`../../public/${url.slice(2)}`,import.meta.url));
  assert.ok(image.length>0,game.name);
  assert.equal(image.readUInt16BE(0),0xffd8,game.name);
  assert.equal(image.readUInt16BE(image.length-2),0xffd9,game.name);
 }
});
