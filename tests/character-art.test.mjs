import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {testCharacterArt,choiceCharacterArt,resultCharacterArt,balanceCharacterArt,gameCharacterArt,brandCharacterArt,characterArtCoverage} from '../src/site/assets/js/character-art.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const json=id=>JSON.parse(fs.readFileSync(path.join(root,'src/content',id+'.json'),'utf8')).items;
const tests=json('tests'),balances=json('balance-games'),games=json('mini-games');
const structures=markup=>markup.replace(/#[0-9a-f]{3,8}\b/gi,'#').replace(/aria-label="[^"]*"/g,'');
function validate(svg){
 assert.match(svg,/^<svg class="dtl-art dtl-art--[a-z]+" xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 240 160" width="240" height="160" preserveAspectRatio="xMidYMid meet" focusable="false"/);
 assert.match(svg,/<\/svg>$/);
 assert.doesNotMatch(svg,/<(?:script|image|use|iframe|foreignObject|style|text)\b|\b(?:href|src|on\w+)\s*=|url\s*\(/i);
 assert.ok(svg.length>900&&svg.length<6000,svg.length);
}
test('All existing 16 tests have explicit coverage and editorial art differs structurally',()=>{
 assert.equal(tests.length,16);
 const variants=tests.map(t=>testCharacterArt(t));
 for(const t of tests)assert.ok(characterArtCoverage.testTopics.includes(t.slug),t.slug);
 variants.forEach(validate);
 assert.equal(new Set(variants.map(structures)).size,16);
});
test('Every one of 64 result characters has different artwork and real structural differences per topic',()=>{
 const all=[];
 for(const t of tests){
   const art=t.results.map(r=>resultCharacterArt(t,r));
   art.forEach(validate);
   assert.equal(new Set(art.map(structures)).size,art.length,t.slug);
   all.push(...art);
 }
 assert.equal(all.length,64);
 assert.equal(new Set(all).size,64);
});
test('Every question has four visibly distinct option illustrations; scoring cannot influence art',()=>{
 let all=0;
 for(const t of tests)for(const q of t.questions){
  const variants=q.options.map((opt,i)=>choiceCharacterArt(t,q,opt,i));
  variants.forEach(validate);
  assert.equal(new Set(variants.map(structures)).size,variants.length,t.slug+' '+q.id);
  q.options.forEach((opt,i)=>assert.equal(choiceCharacterArt(t,q,{...opt,scores:{fake:999},text:'new arbitrary localized label'},i),variants[i]));
  all+=variants.length;
 }
 assert.ok(all>=16*6*4);
});
test('All 50 balances have paired subject-specific drawings, not duplicate or just recolored cards',()=>{
 assert.equal(balances.length,50);
 for(const item of balances){
  assert.ok(characterArtCoverage.balanceTopics.includes(item.slug));
  const art=item.options.map((opt,i)=>balanceCharacterArt(item,opt,i));
  art.forEach(validate);
  assert.notEqual(structures(art[0]),structures(art[1]),item.slug);
 }
});
test('Games and eight original mascot assets are safe independent vector compositions',()=>{
 const art=games.map(game=>gameCharacterArt(game));
 art.forEach(validate);
 assert.equal(new Set(art.map(structures)).size,games.length);
 assert.equal(characterArtCoverage.species.length,8);
 const brand=Array.from({length:8},(_,variant)=>brandCharacterArt({variant,alt:'Daily Test Lab original mascot illustration'}));
 brand.forEach(validate);
 assert.equal(new Set(brand.map(structures)).size,8);
 for(const [i,v] of brand.entries())assert.equal(fs.readFileSync(path.join(root,'src/site/assets/img/dtl-characters',`mascot-${i+1}.svg`),'utf8'),v);
});
test('Unknown data and requested accessible names remain safe with no HTML injection',()=>{
 const malicious='<img src=x onerror=alert(1)>';
 const svg=testCharacterArt({slug:malicious},{alt:'A & B "'+malicious});
 assert.ok(svg.includes('aria-label="A &amp; B &quot;&lt;img'));
 assert.doesNotMatch(svg,/<img\b/i);
 assert.match(choiceCharacterArt('unknown',{},null),/aria-hidden="true"/);
 validate(gameCharacterArt(null));
});
test('Standalone art uses mobile widths, aspect contain, no crop clipping and reduced motion',()=>{
 const css=fs.readFileSync(path.join(root,'src/site/assets/css/character-art.css'),'utf8');
 assert.match(css,/aspect-ratio:\s*3\/2/);
 assert.match(css,/object-fit:\s*contain/);
 assert.match(css,/max-width:\s*100%/);
 assert.match(css,/overflow:\s*visible/);
 assert.match(css,/@media\(max-width:480px\)[\s\S]*\.dtl-choice-art\{width:52px\}/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
