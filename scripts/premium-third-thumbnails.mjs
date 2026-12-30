// Deterministic game-state previews directly from the production scene art.
import {createRequire}from 'node:module';import{writeFile}from 'node:fs/promises';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
import{IDS,createGame,start,tick,shipTarget,slide,projectSlide,toggleWeight,selectPerson,placePerson,selectPixel,paintPixel,mirrorTarget,switchTrain,setLean}from '../src/site/assets/js/premium-third-engine.js';
import{previewSvg}from '../src/site/assets/js/premium-third-art.js';
for(const[id,type]of Object.entries(IDS)){let s=createGame(type,1,20261230,'en');start(s);
 if(type==='comets'){shipTarget(s,300,248);for(let i=0;i<110;i++)tick(s,1/60)}
 else if(type==='fusion'){for(let i=0;i<8&&s.status==='playing';i++){const d=[0,1,2,3].find(d=>projectSlide(s.board,d).changed);slide(s,d)}}
 else if(type==='scale'){toggleWeight(s,s.answer[0])}
 else if(type==='seats'){selectPerson(s,s.target[0]);placePerson(s,0);selectPerson(s,s.target[1]);placePerson(s,1)}
 else if(type==='surf'){for(let i=0;i<130;i++){setLean(s,Math.max(-1,Math.min(1,-2.2*s.angle-1.2*s.velocity)));tick(s,1/60)}}
 else if(type==='trains'){for(let i=0;i<165;i++){const t=s.trains.filter(t=>t.route===null).sort((a,b)=>b.x-a.x)[0];if(t)switchTrain(s,t.color);tick(s,1/60)}}
 else if(type==='mirror'){for(let i=0;i<8;i++){selectPixel(s,mirrorTarget(s,i));paintPixel(s,i)}}
 const canvas=createCanvas(480,320),im=await loadImage(Buffer.from(previewSvg(s)));canvas.getContext('2d').drawImage(im,0,0,480,320);await writeFile('src/site/assets/img/arcade-premium/'+id+'.webp',canvas.toBuffer('image/webp',88));}
