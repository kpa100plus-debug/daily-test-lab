import {W,H} from './premium-six-engine.js';
import {sceneUrl} from './premium-world-rotation.js?v=1';
const colors=['#76d8a7','#f3b76d','#78b9fb','#ef93b0','#b8a4f1'];
export const tileColors=colors;
const rr=(c,x,y,w,h,r=7)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function line(c,x,y,xx,yy,stroke,width=1){c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()}
function polygon(c,points,col){c.fillStyle=col;c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);c.closePath();c.fill();}
function softGlow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function tree(c,x,y,size,col){c.fillStyle=col;c.fillRect(x-2.5*size,y-9*size,5*size,18*size);for(let i=0;i<3;i++){let yy=y-9*size-i*10*size;polygon(c,[[x,yy-19*size],[x-(15-i*2)*size,yy+9*size],[x+(15-i*2)*size,yy+9*size]],col)}}
function spark(c,x,y,r,col){line(c,x-r,y,x+r,y,col,1.2);line(c,x,y-r,x,y+r,col,1.2);ellipse(c,x,y,r*.26,r*.26,col)}
function backdrop(c,top,bottom){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H);}
const stars=Array.from({length:40},(_,i)=>({x:(i*83+11)%480,y:(i*i*13+17)%229,r:(i%4===0?1.9:.8)}));
function starlight(c,time,color='#d3e9f5'){for(let i=0;i<stars.length;i++){const p=stars[i];c.globalAlpha=.45+.35*Math.sin(time*1.3+i);ellipse(c,p.x,p.y,p.r,p.r,color)}c.globalAlpha=1;}
function gem(c,x,y,r,color){polygon(c,[[x,y-r],[x+r*.8,y-r*.18],[x+r*.55,y+r*.65],[x,y+r],[x-r*.55,y+r*.65],[x-r*.8,y-r*.18]],color);polygon(c,[[x,y-r],[x+r*.8,y-r*.18],[x,y+r*.1],[x-r*.8,y-r*.18]],'#fff8');polygon(c,[[x,y+r*.1],[x,y+r],[x+r*.55,y+r*.65]],'#0003');}
function ball(c,b,color){c.save();c.shadowColor=color;c.shadowBlur=16;ellipse(c,b.x,b.y,b.r,b.r,color);c.shadowBlur=0;ellipse(c,b.x-2,b.y-3,b.r*.4,b.r*.35,'#fff9');c.restore();}
function paddle(c,p,col){c.fillStyle='#0005';rr(c,p.x+3,p.y+4,p.w,p.h,7);c.fill();c.fillStyle=col;rr(c,p.x,p.y,p.w,p.h,7);c.fill();c.fillStyle='#fff6';rr(c,p.x+7,p.y+2,p.w-14,3,2);c.fill()}
function bounce(c,s){backdrop(c,['#123d5c','#15354e','#18334f'][s.stage-1],'#0d2235');softGlow(c,360,65,112,'#b8ffe233');ellipse(c,372,72,56,56,'#a6e8cb23');ellipse(c,372,72,40,40,'#b4f1d066');ellipse(c,374,73,34,34,'#d4ffe159');for(let i=0;i<7;i++)ellipse(c,349+i*6,62+(i*13)%28,3+i%3,4+i%3,'#669a9a30');starlight(c,s.reduceMotion?0:s.time,'#a8f6e3');
 // A layered mountain shore, reflection and rippling water add depth without obscuring the ball.
 polygon(c,[[0,164],[47,130],[91,158],[134,121],[181,159],[226,137],[268,165],[320,141],[365,161],[419,123],[480,159],[480,190],[0,190]],'#244859aa');
 polygon(c,[[0,187],[66,163],[120,178],[175,154],[240,181],[300,168],[365,185],[426,160],[480,180],[480,214],[0,214]],'#153e50');
 for(let i=0;i<10;i++){const x=350+(i*37)%69-35,y=191+i*6;line(c,x,y,x+11+(i%4)*5,y,'#99d7bb30',1);}
 for(let i=0;i<4;i++){const y=170+i*37;c.strokeStyle=['#1e6671aa','#33938b80','#2b7a8255','#49ab9d55'][i];c.lineWidth=2;c.beginPath();for(let x=0;x<=W;x+=8){const yy=y+Math.sin(x*.027+i+(s.reduceMotion?0:s.time)*.55)*7;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke();}
 for(let i=0;i<10;i++){const x=18+i*49,y=243-(i%3)*16;ellipse(c,x,y,5+i%4,5+i%4,'#8de1dc33');ellipse(c,x-1,y-1,2,2,'#e4fff155');}for(let i=0;i<13;i++){const x=i*40;line(c,x,320,x+Math.sin(i)*11,302-i%3*9,'#315d5c',2);if(i%3===0)ellipse(c,x+5,304-i%3*7,8,3,'#4e897680');}
 const t=s.targetOrb;c.save();c.shadowBlur=20;c.shadowColor='#ffda73';gem(c,t.x,t.y,t.r,'#f5cc63');c.restore();ball(c,s.ball,'#b4ffe3');paddle(c,s.paddle,'#72d9cb');ellipse(c,s.paddle.x+15,s.paddle.y+6,3,3,'#def8d3');ellipse(c,s.paddle.x+s.paddle.w-15,s.paddle.y+6,3,3,'#def8d3');line(c,s.paddle.x+23,s.paddle.y+10,s.paddle.x+s.paddle.w-23,s.paddle.y+10,'#248b86',1);for(let i=0;i<s.lives;i++)ellipse(c,20+i*14,302,4.5,4.5,'#8deac9');
}
function runner(c,s){backdrop(c,['#563b60','#343454','#66516a'][s.stage-1],['#d88163','#bc7c76','#e6ae7b'][s.stage-1]);softGlow(c,364,91,103,'#ffd78a44');ellipse(c,364,91,48,48,'#ffd58d');for(let i=0;i<5;i++){let y=78+i*10;line(c,322-i*2,y,405+i*2,y,'#f3c68766',1)}for(let i=0;i<8;i++){const x=(i*73+29)%W,y=35+(i*17)%59;ellipse(c,x,y,24+i%4*5,3+i%3,'#f8d0ac25')}for(let i=0;i<3;i++){const offset=(s.dist*(.15+i*.14))%190,y=159+i*35;for(let j=-1;j<4;j++){const x=j*190-offset;polygon(c,[[x,y+48],[x+62,y-34],[x+132,y+12],[x+190,y+48]],['#956070','#634c68','#3d4d5c'][i])}}
 for(let i=-1;i<10;i++){let x=i*59-(s.dist*.48)%59;tree(c,x,240,1.2+(i%3)*.1,'#415661bb');}for(let i=-1;i<9;i++){let x=i*76-(s.dist*.81)%76;tree(c,x,265,1.35+(i%2)*.35,'#294548');}c.fillStyle='#293d44';c.fillRect(0,s.ground,W,H-s.ground);line(c,0,s.ground,W,s.ground,'#ffd18a',3);for(let i=0;i<12;i++){let x=((i*46-s.dist*.85)%520+520)%520-20;line(c,x,286,x+14,286,'#49666b',3);}
 for(const o of s.obstacles){c.fillStyle='#694a4b';rr(c,o.x,o.y,o.w,o.h,4);c.fill();ellipse(c,o.x+o.w/2,o.y+5,o.w/2,7,'#e0be93');ellipse(c,o.x+o.w/2,o.y+5,o.w*.28,4,'#9f765f');line(c,o.x+5,o.y+8,o.x+5,o.y+o.h-3,'#ad7755',2);line(c,o.x+o.w-5,o.y+12,o.x+o.w-4,o.y+o.h-4,'#483a3e',2);polygon(c,[[o.x,o.y+7],[o.x+7,o.y+2],[o.x+13,o.y+11]],'#80a780')}
 for(const coin of s.coins){if(!coin.collected){ellipse(c,coin.x,coin.y,coin.r,coin.r,'#ffcb5a');ellipse(c,coin.x-2,coin.y-2,coin.r*.65,coin.r*.65,'#fff3bb');}}
 const p=s.player;const tailX=p.x-10,tailY=p.y+27;polygon(c,[[p.x+9,p.y+24],[tailX-8,tailY-9],[tailX-13,tailY+4],[tailX+9,tailY+15],[p.x+15,p.y+30]],'#d38654');polygon(c,[[tailX-8,tailY-9],[tailX-13,tailY+4],[tailX-3,tailY+6],[tailX+1,tailY-3]],'#f6dfaa');const leg=(p.grounded?Math.sin(s.time*15)*4:0);ellipse(c,p.x+15,s.ground+1,18,4,'#0005');ellipse(c,p.x+8,p.y+28,6,13,'#d99057');ellipse(c,p.x+21,p.y+29,6,13,'#d99057');ellipse(c,p.x+14,p.y+24,15,13,'#dd8b4c');polygon(c,[[p.x+3,p.y+12],[p.x+2,p.y-3],[p.x+12,p.y+4]],'#e9ac73');polygon(c,[[p.x+20,p.y+5],[p.x+29,p.y-4],[p.x+29,p.y+17]],'#e9ac73');ellipse(c,p.x+16,p.y+13,16,12,'#e8ab6f');ellipse(c,p.x+23,p.y+18,9,6,'#fff1bc');ellipse(c,p.x+25,p.y+11,1.8,2.2,'#18252b');ellipse(c,p.x+30,p.y+17,3,2,'#27353a');line(c,p.x+5,p.y+35,p.x+1+leg,p.y+40,'#3d302a',4);line(c,p.x+23,p.y+35,p.x+27-leg,p.y+40,'#3d302a',4);
}
function brick(c,s){backdrop(c,'#231739','#0e152d');softGlow(c,240,138,165,'#9a79f322');starlight(c,s.reduceMotion?0:s.time,'#c6a9ff');for(let i=0;i<9;i++){const x=i*62-23,peak=202+(i*23)%53;polygon(c,[[x-24,H],[x-13,peak+19],[x+4,peak],[x+21,peak+32],[x+33,H]],'#47345b99');polygon(c,[[x+4,peak],[x+10,peak+49],[x+21,peak+32]],'#8765aa55');line(c,x+4,peak,x+10,peak+49,'#ae8cc955',1)}for(let i=0;i<5;i++){const x=i*114-8;polygon(c,[[x,0],[x+53,0],[x+28,28],[x+17,8]],'#45305866');}const tones=['#f3a0c7','#c0a0ff','#75cce8','#a9ebbe','#ffcd7a','#f7a87a'];for(const r of s.bricks){if(!r.alive)continue;c.fillStyle=tones[r.tone%tones.length];rr(c,r.x,r.y,r.w,r.h,5);c.fill();polygon(c,[[r.x+4,r.y+2],[r.x+r.w-5,r.y+2],[r.x+r.w-12,r.y+7],[r.x+10,r.y+7]],'#fff5');if(r.hp>1){c.strokeStyle='#fff8';c.lineWidth=1.5;rr(c,r.x+3,r.y+3,r.w-6,r.h-6,4);c.stroke();}}
 ball(c,s.ball,'#f4efff');paddle(c,s.paddle,'#c7a8ff');gem(c,s.paddle.x+11,s.paddle.y+6,5,'#f4d6ff');gem(c,s.paddle.x+s.paddle.w-11,s.paddle.y+6,5,'#f4d6ff');line(c,s.paddle.x+20,s.paddle.y+9,s.paddle.x+s.paddle.w-20,s.paddle.y+9,'#735699',2);for(let i=0;i<s.lives;i++)gem(c,18+i*17,302,5,'#e9bbfa');
}
function aim(c,s){backdrop(c,['#171d47','#20244f','#172e49'][s.stage-1],'#29395a');softGlow(c,375,56,100,'#f0d5a230');starlight(c,s.reduceMotion?0:s.time,'#f3e3bb');ellipse(c,375,56,40,40,'#f0d5a22c');ellipse(c,375,56,28,28,'#f7dcb6');ellipse(c,384,49,26,26,'#1c244d');for(let i=0;i<5;i++){const x=i*115-45;polygon(c,[[x,264],[x+50,199+(i%3)*14],[x+106,264]],i%2?'#334665':'#2a3e5c')}for(let i=0;i<6;i++){const x=i*86-17;polygon(c,[[x,264],[x+22,238-(i%3)*9],[x+56,264]],'#182a45');}c.fillStyle='#111e35';c.fillRect(0,264,W,56);line(c,0,264,W,264,'#647b9c',2);for(let i=0;i<7;i++){let x=15+i*75;line(c,x,275,x+30,275,'#2d405d',2)}// Observatory silhouette away from projectile.
 c.fillStyle='#243654';c.fillRect(410,239,47,24);ellipse(c,433,239,24,16,'#354969');line(c,433,228,433,218,'#8c9ab0',2);line(c,427,220,439,220,'#8c9ab0',2);c.fillStyle='#d9bf7d';c.fillRect(427,249,5,9);
 const t=s.target;c.save();c.shadowColor='#ffdc88';c.shadowBlur=15;gem(c,t.x,t.y,t.r,'#ffd57f');c.restore();c.strokeStyle='#fff0a480';c.lineWidth=1;c.beginPath();c.arc(t.x,t.y,t.r+11+2*Math.sin((s.reduceMotion?0:s.time)*3),0,Math.PI*2);c.stroke();
 const a=s.angle*Math.PI/180;c.save();c.translate(48,264);c.rotate(-a);c.fillStyle='#e6c384';rr(c,-5,-7,42,14,4);c.fill();c.fillStyle='#f1dda8';rr(c,21,-9,19,18,3);c.fill();c.restore();ellipse(c,48,265,18,10,'#5e637d');ellipse(c,48,259,12,12,'#d7c08f');ellipse(c,48,259,5,5,'#324362');
 if(s.ball){for(let i=0;i<s.trail.length;i++){let p=s.trail[i];ellipse(c,p.x,p.y,2,2,'#ffe4a4a0')}ball(c,s.ball,'#fff2c1')}else{const v=s.power*4.4;for(let t=.12;t<.8;t+=.1){const x=48+Math.cos(a)*v*t+s.wind*t*t/2,y=264-Math.sin(a)*v*t+122.5*t*t;ellipse(c,x,y,2,2,'#fff0ad75')}}
 for(let i=0;i<s.shots;i++)gem(c,19+i*15,300,5.5,'#efdba1');
}
const worldIds={bounce:'062',runner:'006',brick:'063',aim:'061'};
const worldImages=new Map();
function worldAsset(type,kind,index=0){if(typeof Image==='undefined')return null;const id=worldIds[type];if(!id)return null;const key=id+kind+(kind==='bg'?index:'');if(!worldImages.has(key)){const img=new Image();img.src=kind==='bg'?sceneUrl('game-'+id,index):'/assets/img/premium-worlds/game-'+id+'-'+kind+'.webp';worldImages.set(key,img);}const image=worldImages.get(key);return image.complete&&image.naturalWidth>0?image:null}
function cover(c,image,x,y,w,h,focus=.5){const z=Math.max(w/image.naturalWidth,h/image.naturalHeight),sw=w/z,sh=h/z,sx=(image.naturalWidth-sw)*focus,sy=(image.naturalHeight-sh)*.5;c.drawImage(image,sx,sy,sw,sh,x,y,w,h)}
function contain(c,image,x,y,w,h){const z=Math.min(w/image.naturalWidth,h/image.naturalHeight),dw=image.naturalWidth*z,dh=image.naturalHeight*z;c.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function photoScene(c,s){
 const bg=worldAsset(s.type,'bg',s.worldIndex||0),sprite=worldAsset(s.type,'sprite');if(!bg||!sprite)return false;
 c.save();const focus=s.type==='runner'&&!s.reduceMotion?.5+.16*Math.sin(s.dist/670):s.type==='aim'?.32:.5;cover(c,bg,0,0,W,H,focus);c.fillStyle=s.type==='runner'?'#0a112326':'#06102435';c.fillRect(0,0,W,H);
 if(s.type==='bounce'){
  const t=s.targetOrb;c.save();c.shadowBlur=17;c.shadowColor='#ffdf78';gem(c,t.x,t.y,t.r,'#ffda65');c.restore();
  const b=s.ball;softGlow(c,b.x,b.y,b.r*3,'#a4ffde76');contain(c,sprite,b.x-b.r,b.y-b.r,b.r*2,b.r*2);
  paddle(c,s.paddle,'#b1fff0');for(let i=0;i<s.lives;i++)ellipse(c,20+i*14,302,4.5,4.5,'#c5ffe1');
 }else if(s.type==='runner'){
  c.fillStyle='#331e1c4f';c.fillRect(0,s.ground,W,H-s.ground);line(c,0,s.ground,W,s.ground,'#ffe1a7',2);
  for(const o of s.obstacles){c.fillStyle='#5f3925';rr(c,o.x,o.y,o.w,o.h,4);c.fill();ellipse(c,o.x+o.w/2,o.y+4,o.w/2,5,'#ddba86');ellipse(c,o.x+o.w/2,o.y+4,o.w*.28,3,'#916744');line(c,o.x+5,o.y+9,o.x+5,o.y+o.h-3,'#ba8d56',2)}
  for(const coin of s.coins)if(!coin.collected){ellipse(c,coin.x,coin.y,coin.r,coin.r,'#ffcb5a');ellipse(c,coin.x-2,coin.y-2,coin.r*.65,coin.r*.65,'#fff3bb')}
  const p=s.player;ellipse(c,p.x+p.w/2,s.ground,19,4,'#0007');const bob=p.grounded&&!s.reduceMotion?Math.sin(s.time*16)*1.5:0;contain(c,sprite,p.x-12,p.y-7+bob,p.w+24,p.h+7);
 }else if(s.type==='brick'){
  const tones=['#f3a0c7','#c0a0ff','#75cce8','#a9ebbe','#ffcd7a','#f7a87a'];
  for(const r of s.bricks){if(!r.alive)continue;c.fillStyle=tones[r.tone%tones.length];rr(c,r.x,r.y,r.w,r.h,4);c.fill();c.save();rr(c,r.x,r.y,r.w,r.h,4);c.clip();c.filter='hue-rotate('+r.tone*46+'deg)';cover(c,sprite,r.x,r.y,r.w,r.h);c.restore();c.strokeStyle=r.hp>1?'#fff':'#fff8';c.lineWidth=r.hp>1?2:1;rr(c,r.x,r.y,r.w,r.h,4);c.stroke()}
  ball(c,s.ball,'#fff');paddle(c,s.paddle,'#e4c9ff');for(let i=0;i<s.lives;i++)gem(c,18+i*17,302,5,'#f4d9ff');
 }else if(s.type==='aim'){
  c.fillStyle='#101b34af';c.fillRect(0,264,W,56);line(c,0,264,W,264,'#819dc5',2);
  const t=s.target;c.save();c.shadowColor='#ffdc88';c.shadowBlur=16;gem(c,t.x,t.y,t.r,'#ffd57f');c.restore();c.strokeStyle='#fff0a4cc';c.beginPath();c.arc(t.x,t.y,t.r+10,0,Math.PI*2);c.stroke();
  const a=s.angle*Math.PI/180;c.save();c.translate(48,264);c.rotate(Math.PI/4-a);contain(c,sprite,-27,-50,62,67);c.restore();
  if(s.ball){for(const p of s.trail)ellipse(c,p.x,p.y,2,2,'#ffe4a4c0');ball(c,s.ball,'#fff2c1')}else{const v=s.power*4.4;for(let t=.12;t<.8;t+=.1){const x=48+Math.cos(a)*v*t+s.wind*t*t/2,y=264-Math.sin(a)*v*t+122.5*t*t;ellipse(c,x,y,2,2,'#fff0adbe')}}
  for(let i=0;i<s.shots;i++)gem(c,19+i*15,300,5.5,'#efdba1');
 }
 c.restore();return true;
}

export function drawScene(c,s){const artReady=photoScene(c,s);if(c.canvas?.dataset){c.canvas.dataset.worldArt=artReady?'ready':'fallback';c.canvas.dataset.worldIndex=String(s.worldIndex||0);}if(!artReady){if(s.type==='bounce')bounce(c,s);else if(s.type==='runner')runner(c,s);else if(s.type==='brick')brick(c,s);else if(s.type==='aim')aim(c,s);}if(s.reduceMotion)return;for(const e of s.effects){if(e.kind!=='hit')continue;c.strokeStyle='rgba(255,247,185,'+Math.max(0,e.life*1.7)+')';c.lineWidth=2;for(let k=0;k<8;k++){const a=k*Math.PI/4,r=10+(1-e.life)*17;line(c,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,e.x+Math.cos(a)*(r+8),e.y+Math.sin(a)*(r+8),c.strokeStyle,2);}}}
export function cardArt(i,rich=false){if(rich)return '<svg viewBox="0 0 60 60" aria-hidden="true"><image href="/assets/img/premium-worlds/memory-'+(i%8)+'.webp" x="1" y="1" width="58" height="58" preserveAspectRatio="xMidYMid meet"/></svg>';const col=['#eaa248','#8b70d7','#59b9b1','#da7fa8','#719fe4','#dfb54e','#8aba66','#dc7963'][i%8];const paths=[
'<circle cx="30" cy="30" r="16" fill="none" stroke="currentColor" stroke-width="5"/><path d="M30 5v10M30 45v10M5 30h10M45 30h10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
'<path d="M44 44A22 22 0 0 1 22 6a22 22 0 1 0 22 38Z" fill="currentColor"/>',
'<path d="M30 4 36 22 55 23 40 35 44 54 30 43 14 54 18 35 4 23 23 22Z" fill="currentColor"/>',
'<path d="M10 29Q30 1 50 29 40 54 30 53 20 54 10 29Z" fill="currentColor"/><path d="M30 13v36M14 28h32" stroke="#fff8" stroke-width="3"/>',
'<path d="M30 3 48 25 30 56 12 25Z" fill="currentColor"/><path d="M12 25h36M30 3v53" stroke="#fff8" stroke-width="3"/>',
'<circle cx="30" cy="30" r="19" fill="currentColor"/><path d="M7 39C14 7 51 5 56 23S29 52 4 43" fill="none" stroke="#fff8" stroke-width="4"/>',
'<path d="M30 50C3 37 3 7 25 15c7 2 7 2 7 2C53 3 61 31 30 50Z" fill="currentColor"/>',
'<path d="M30 57C11 40 13 16 30 3c17 13 19 37 0 54Z" fill="currentColor"/><path d="M30 15v37" stroke="#fff8" stroke-width="4"/>'];return '<svg viewBox="0 0 60 60" aria-hidden="true" style="color:'+col+'">'+paths[i%8]+'</svg>';}
