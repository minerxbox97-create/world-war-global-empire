import test from 'node:test';
import assert from 'node:assert/strict';
test('country ownership policy: a player may own only one country',()=>{
 const claims=new Map();
 function claim(player,country){if([...claims.values()].includes(player))return false;if(claims.has(country))return false;claims.set(country,player);return true;}
 assert.equal(claim('p1','IRN'),true);
 assert.equal(claim('p2','IRN'),false);
 assert.equal(claim('p1','USA'),false);
 assert.equal(claim('p2','USA'),true);
});