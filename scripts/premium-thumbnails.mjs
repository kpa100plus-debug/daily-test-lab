// Build deterministic preview artwork from the same engine/art functions used by games.
// Optional development dependency: @napi-rs/canvas; no runtime or deployment dependency.
import {createRequire} from 'node:module'; const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
import {writeFile} from 'node:fs/promises';
import {createGame,IDs,start,tick,movePaddle,jump,aim,fire,place,flip} from '../src/site/assets/js/premium-six-engine.js';
import {drawScene,cardArt,tileColors} from '../src/site/assets/js/premium-six-art.js';
const root='src/site/assets/img/arcade-premium/';
const rr=(c,x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
for(const [id,type]of Object.entries(IDs)){
 const s=createGame(type,1,20261230),c=createCanvas(480,320),g=c.getContext('2d');start(s);
 if(type==='bounce'||type==='brick'){for(let i=0;i<(type==='brick'?115:45);i++){movePaddle(s,s.ball.x);tick(s,1/60)}drawScene(g,s);}
 else if(type==='runner'){for(let i=0;i<145;i++){if(i===130)jump(s);tick(s,1/60)}drawScene(g,s);}
 else if(type==='aim'){aim(s,48,85);fire(s);for(let i=0;i<26;i++)tick(s,1/60);drawScene(g,s);}
 else if(type==='blocks'){
  const gr=g.createLinearGradient(0,0,480,320);gr.addColorStop(0,'#264d4b');gr.addColorStop(1,'#152f35');g.fillStyle=gr;g.fillRect(0,0,480,320);
  for(const [x,y]of [[0,6],[2,6],[4,6],[5,2],[5,0],[1,1]]){for(let j=0;j<3;j++){if(place(s,x,y,j))break}}
  rr(g,120,10,240,240,10,'#547473');
  for(let i=0;i<64;i++){const x=124+i%8*29,y=14+Math.floor(i/8)*29,v=s.board[i];rr(g,x,y,26,26,4,v>=0?tileColors[v]:'#254247');if(v>=0)rr(g,x+3,y+2,20,3,2,'#fff3');}
  s.pieces.forEach((p,i)=>{const x=104+i*94;rr(g,x,264,85,46,8,'#375956');for(const[dx,dy]of p.cells)rr(g,x+23+dx*12,271+dy*12,10,10,2,tileColors[p.color]);});
 }else if(type==='memory'){
  const bg=g.createRadialGradient(240,20,8,240,160,260);bg.addColorStop(0,'#3e3157');bg.addColorStop(1,'#181529');g.fillStyle=bg;g.fillRect(0,0,480,320);
  const i=0,j=s.deck.findIndex((v,k)=>k!==i&&v===s.deck[i]);flip(s,i);flip(s,j);flip(s,1);
  for(let k=0;k<s.deck.length;k++){const x=61+k%4*91,y=20+Math.floor(k/4)*96,match=s.matched.includes(k),open=s.opened.includes(k);rr(g,x,y,80,82,9,match?'#b2edc6':open?'#e8d9fc':'#3c326a');if(match||open){const im=await loadImage(Buffer.from(cardArt(s.deck[k]).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')));g.drawImage(im,x+14,y+15,52,52);}else{g.strokeStyle='#9b83c1';g.lineWidth=2;g.strokeRect(x+6,y+6,68,70);g.strokeStyle='#c5b1ea77';g.beginPath();g.ellipse(x+40,y+41,18,29,.6,0,Math.PI*2);g.stroke();g.fillStyle='#d0b0fa';g.beginPath();for(let n=0;n<8;n++){let a=n*Math.PI/4,r=n%2?6:19;const px=x+40+Math.cos(a)*r,py=y+41+Math.sin(a)*r;n?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.fill()}}
 }
 await writeFile(root+id+'.webp',c.toBuffer('image/webp',85));
}
