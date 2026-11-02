import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as outfit from '../assets/js/nmunjai/outfit.js';
import { wardrobe } from '../assets/js/nmunjai/catalog.js';

test('default and independent style/color choices match the approved brief', () => {
  const first = outfit.createDefaultOutfit();
  assert.deepEqual(first, {hair:{style:'bob',color:'black'},shirt:{style:'original-dress',color:'mint'},shoes:{style:'flats',color:'pink'},accessory:{style:'none',color:null}});
  const red = outfit.selectColor(first,'hair','red');
  assert.deepEqual(outfit.selectStyle(red,'hair','braids').hair,{style:'braids',color:'red'});
  assert.deepEqual(red.shirt,first.shirt);
  assert.equal(first.hair.color,'black');
  assert.deepEqual(outfit.selectStyle(first,'accessory','bow').accessory,{style:'bow',color:'pink'});
  assert.deepEqual(outfit.selectStyle(outfit.selectStyle(first,'accessory','bow'),'accessory','none').accessory,{style:'none',color:null});
});

test('invalid categories IDs and colors are safe and normalization repairs malformed input', () => {
  const first = outfit.createDefaultOutfit();
  for (const category of ['__proto__','constructor','invalid']) assert.deepEqual(outfit.selectStyle(first,category,'bob'),first);
  assert.deepEqual(outfit.selectColor(first,'shirt','black'),first);
  assert.deepEqual(outfit.selectStyle(first,'hair','missing'),first);
  assert.deepEqual(outfit.selectColor(first,'accessory','pink'),first);
  for (const value of [null,undefined,{},'bad']) assert.deepEqual(outfit.normalizeOutfit(value),first);
  assert.deepEqual(outfit.normalizeOutfit({...first,accessory:{style:'bow',color:'black'}}).accessory,{style:'bow',color:'pink'});
  const second=outfit.createDefaultOutfit(); second.hair.color='red'; assert.equal(first.hair.color,'black');
  const normalized=outfit.normalizeOutfit(first); normalized.shirt.color='purple'; assert.equal(first.shirt.color,'mint');
});

test('all 640 looks resolve to registered existing layers with supplied head and shoes', async () => {
  let count=0;
  for(const h of wardrobe.hair) for(const hv of h.variants) for(const s of wardrobe.shirt) for(const sv of s.variants) for(const shoe of wardrobe.shoes) for(const shoev of shoe.variants) for(const a of wardrobe.accessory) for(const av of a.variants.length?a.variants:[{color:null,layers:[]}]) {
    const value={hair:{style:h.id,color:hv.color},shirt:{style:s.id,color:sv.color},shoes:{style:shoe.id,color:shoev.color},accessory:{style:a.id,color:av.color}};
    const layers=outfit.getOutfitLayers(value);
    const order=['body','shoes',...(s.id==='daisy-outfit'?['bottoms']:[]),'shirt','head','hair-front',...(a.id==='none'?[]:['accessory'])];
    assert.deepEqual(layers.map(x=>x.slot),order);
    assert.deepEqual(layers.find(x=>x.slot==='hair-front'),hv.layers[0]); assert.deepEqual(layers.find(x=>x.slot==='shirt'),sv.layers.find(x=>x.slot==='shirt')); assert.deepEqual(layers[1],shoev.layers[0]);
    assert.equal(layers.filter(x=>x.slot==='body').length,1); count++;
  }
  assert.equal(count,640);
  assert.deepEqual(outfit.getOutfitLayers({}),outfit.getOutfitLayers(outfit.createDefaultOutfit()));
  assert.deepEqual(await readFile('nongmunjai.png'),await readFile('assets/images/nmunjai/draft-reference.png'));
});
