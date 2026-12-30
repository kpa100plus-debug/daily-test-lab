// Render previews of real deterministic game states using live SVG scene art.
// The word-game thumbnail is a manually verified Korean Chrome board capture;
// retain it rather than replacing readable Korean glyphs on a fontless host.
import {createRequire} from 'node:module';import {writeFile} from 'node:fs/promises';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
import {IDS,createGame,start,tick,turnPipe,toggleBridge,mazeMove,wordLetter} from '../src/site/assets/js/premium-next-engine.js';
import {previewSvg} from '../src/site/assets/js/premium-next-art.js';
for(const [id,type]of Object.entries(IDS)){
 if(type==='words')continue;
 const s=createGame(type,1,20261230,'en');start(s);
 if(type==='pipes'){for(const i of [s.entry,s.entry+1,s.entry+2]){if(s.solution[i])for(let t=0;t<3&&s.pipes[i]!==s.solution[i];t++)turnPipe(s,i)}}
 if(type==='islands'){toggleBridge(s,0);toggleBridge(s,Math.min(3,s.edges.length-1))}
 if(type==='maze'){for(let i=0;i<3;i++)for(let dir=0;dir<4;dir++)if(mazeMove(s,dir))break;}
 if(type==='rhythm')for(let i=0;i<68;i++)tick(s,1/60);
 if(type==='words')wordLetter(s,0);
 const c=createCanvas(480,320),g=c.getContext('2d'),im=await loadImage(Buffer.from(previewSvg(s)));g.drawImage(im,0,0,480,320);
 await writeFile('src/site/assets/img/arcade-premium/'+id+'.webp',c.toBuffer('image/webp',85));
}
