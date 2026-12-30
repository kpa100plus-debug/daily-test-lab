// Original vectors: shared production game art and previews.
import {trainPosition,totalWeight}from './premium-third-engine.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svg=(g,v='0 0 480 320')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+v+'" aria-hidden="true">'+g+'</svg>';
const rect=(x,y,w,h,c,r=0,stroke='none',sw=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const circle=(x,y,r,c,stroke='none',sw=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const line=(x,y,x2,y2,c,w=2)=>'<path d="M '+x+' '+y+' L '+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
const poly=(p,c)=>'<polygon points="'+p+'" fill="'+c+'"/>';
const text=(x,y,t,c,n=16,attr='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="system-ui,sans-serif" font-size="'+n+'" '+attr+'>'+esc(t)+'</text>';
const ell=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const stars=Array.from({length:38},(_,i)=>[(i*89+23)%480,(i*i*11+19)%320,1+i%3*.45]);
export const colors=['#344353','#f3cf8e','#e6a4ba','#77b8d0','#a7d7af'];
export const personColors=['#f0b788','#b9c6ea','#e5a5b0','#91d5c8','#dbc393','#bdabde'];
const tilePalette={0:'#283c44',2:'#b9d7ba',4:'#d8e1ae',8:'#f3cf8e',16:'#f3b488',32:'#e99a8e',64:'#d9a1ce',128:'#a4bbf2',256:'#82d8dc',512:'#e6db9d',1024:'#e4a4ca',2048:'#f0de89'};
export const tileColor=v=>tilePalette[v]||'#f0de89';
const glyphs={
 rocket:'<path d="M30 4Q45 20 40 43H20Q15 20 30 4Z" fill="currentColor"/><path d="M20 30 8 45 20 43M40 30 52 45 40 43" fill="currentColor"/><circle cx="30" cy="25" r="6" fill="#243347"/><path d="M25 44 30 58 35 44" fill="#efb17c"/>',
 fish:'<path d="M3 30 18 19Q40 4 54 30 40 56 18 41Z" fill="currentColor"/><path d="M13 30 1 13V47Z" fill="currentColor"/><circle cx="43" cy="26" r="3" fill="#233747"/>',
 bicycle:'<circle cx="14" cy="42" r="12" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="47" cy="42" r="12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M14 42 25 20 40 42H14L37 18 47 42M25 20h-8M37 18h13" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
 umbrella:'<path d="M3 28Q5 3 30 3 55 5 57 28Q51 21 43 28 36 21 30 28 23 21 16 28 10 21 3 28Z" fill="currentColor"/><path d="M30 28V48Q30 60 42 52" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
 guitar:'<path d="M10 18Q25 7 30 26L44 13 51 5 56 10 47 19 33 33Q51 49 31 56 5 65 5 41Q4 29 10 18Z" fill="currentColor"/><circle cx="23" cy="39" r="6" fill="#283544"/>',
 kettle:'<path d="M15 19Q9 43 26 53 47 55 47 19Z" fill="currentColor"/><path d="M47 23Q66 15 55 41H46M15 22 2 15 6 35 13 39" fill="none" stroke="currentColor" stroke-width="5"/><path d="M19 18H42M28 11h6" stroke="currentColor" stroke-width="6"/>',
 cactus:'<path d="M26 5Q34 0 38 8V35H44V19Q44 12 50 12 56 12 56 19V37Q56 44 39 44V54H24V34Q6 34 6 27V15Q6 7 13 7 20 7 20 15V25H26Z" fill="currentColor"/><path d="M18 46H44L40 59H23Z" fill="#b38069"/>',
 bird:'<path d="M3 31 20 35Q11 10 28 13 39 15 44 29L56 25 49 34Q51 46 34 50L14 54 18 45Z" fill="currentColor"/><circle cx="39" cy="28" r="2.6" fill="#2e344b"/>',
 anchor:'<circle cx="30" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="6"/><path d="M30 20V52M15 28h30M5 38Q9 57 30 57 51 57 55 38M5 38l-2 12M55 38l2 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
 camera:'<rect x="4" y="19" width="52" height="33" rx="5" fill="currentColor"/><path d="M16 19 20 9H39L44 19Z" fill="currentColor"/><circle cx="30" cy="35" r="11" fill="#26384a"/><circle cx="30" cy="35" r="6" fill="#86a8ba"/>',
 pine:'<path d="M30 2 12 21H20L6 37H17L1 52H59L43 37H54L40 21H48Z" fill="currentColor"/><path d="M26 47h8v13h-8z" fill="#9c795d"/>',
 trophy:'<path d="M12 5H48V25Q45 39 33 40V50H47V57H13V50H27V40Q15 39 12 25Z" fill="currentColor"/><path d="M12 11H4V21Q4 32 16 32M48 11H56V21Q56 32 44 32" fill="none" stroke="currentColor" stroke-width="5"/>'
};
const glyphColors={rocket:'#e9a6b6',fish:'#8bd6d9',bicycle:'#eec783',umbrella:'#bfa8e8',guitar:'#f3c398',kettle:'#a0d6c9',cactus:'#a6d4a2',bird:'#f2a4a3',anchor:'#b5c5eb',camera:'#e9c395',pine:'#94c4aa',trophy:'#f3d994'};
export const glyphName={rocket:['로켓','Rocket'],fish:['물고기','Fish'],bicycle:['자전거','Bicycle'],umbrella:['우산','Umbrella'],guitar:['기타','Guitar'],kettle:['주전자','Kettle'],cactus:['선인장','Cactus'],bird:['새','Bird'],anchor:['닻','Anchor'],camera:['카메라','Camera'],pine:['소나무','Pine'],trophy:['트로피','Trophy']};
export function glyph(id,silhouette=false){const g=glyphs[id];return svg('<g color="'+(silhouette?'#0d1b27':glyphColors[id])+'">'+(silhouette?g.replace(/fill="#[0-9a-f]{6}"/gi,'fill="currentColor"'):g)+'</g>','0 0 60 60')}
export function cometMap(s){let g='<defs><linearGradient id="space" x2="0" y2="1"><stop stop-color="#253658"/><stop offset="1" stop-color="#0d1b31"/></linearGradient><radialGradient id="neb"><stop stop-color="#9365a9" stop-opacity=".42"/><stop offset="1" stop-color="#9365a9" stop-opacity="0"/></radialGradient></defs>'+rect(0,0,480,320,'url(#space)',10)+circle(377,65,92,'url(#neb)')+circle(390,62,38,'#6d80a5')+circle(407,54,32,'#54648d')+ell(390,94,58,8,'#687ca4');
 for(const[x,y,r]of stars){const yy=(y+(s.reduceMotion?0:s.time*18))%320;g+=circle(x,yy,r,'#b4c1d2')}
 for(const c of s.comets){g+=poly((c.x-c.r*.7)+','+(c.y-4)+' '+(c.x+10)+','+(c.y-56)+' '+(c.x+c.r*.76)+','+(c.y-1),'#a98088')+circle(c.x,c.y,c.r,'#a5686b','#ecc3a3',1.5)+circle(c.x-c.r*.2,c.y-c.r*.15,c.r*.38,'#805c70')+circle(c.x+c.r*.4,c.y+c.r*.1,c.r*.2,'#d49c84')}
 const p=s.ship;let opacity=s.invincible>0&&Math.floor(s.invincible*12)%2===0?.45:1;g+='<g opacity="'+opacity+'" transform="translate('+p.x+' '+p.y+')">'+poly('0,-18 -17,13 -5,9 0,17 5,9 17,13','#8fe3e0')+poly('0,-17 -6,8 6,8','#d5f0e9')+circle(0,-4,4.5,'#305b82')+poly('-5,11 0,27 5,11','#ffcc83')+'</g>';
 return svg(g)}
export function scaleMap(s){const sum=totalWeight(s),tilt=Math.max(-.24,Math.min(.24,(sum-s.target)*.035)),theta=tilt*180/Math.PI;
 let g=rect(0,0,480,320,'#3e5358',10)+rect(30,30,420,260,'#536e6d',14,'#869384',3);
 for(let i=0;i<6;i++)g+=line(44,61+i*38,436,61+i*38,'#698282',1);
 g+=rect(215,119,50,137,'#a68762',7,'#d5b37b',2)+rect(181,252,118,13,'#bd9e6e',6);
 g+='<g transform="rotate('+theta+' 240 120)">'+rect(88,111,304,17,'#d5b47f',5,'#98795c',2)+circle(240,120,12,'#e6cf95')+line(121,121,96,195,'#f0d19b',3)+line(121,121,146,195,'#f0d19b',3)+line(359,121,334,195,'#f0d19b',3)+line(359,121,384,195,'#f0d19b',3)+ell(121,195,49,11,'#d5b47f')+ell(359,195,49,11,'#d5b47f')+rect(100,151,42,40,'#a3a8ad',5,'#d3dad2',2)+text(121,177,s.target,'#172b36',22,'text-anchor="middle" font-weight="700"');
 s.selected.forEach((v,i)=>{const x=337+(i%2)*23,y=151-Math.floor(i/2)*23;g+=rect(x,y,21,21,'#f2d28f',3,'#a78d63',1)+text(x+10.5,y+15,v,'#3a3a3c',12,'text-anchor="middle" font-weight="700"')});g+='</g>';
 return svg(g)}
export function surfMap(s){let g='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8f849d"/><stop offset="1" stop-color="#f0ba9d"/></linearGradient></defs>'+rect(0,0,480,320,'url(#sky)',10)+circle(373,67,43,'#f7d19c')+poly('0,160 67,113 125,157 200,118 260,159 340,103 417,164 480,125 480,214 0,214','#647b84');
 for(let i=0;i<4;i++){let y=172+i*36,phase=(s.reduceMotion?0:s.time*1.6)+i;let path='M 0 '+y;for(let x=0;x<=480;x+=12)path+=' L '+x+' '+(y+Math.sin(x*.024+phase)*13);path+=' L 480 320 L 0 320 Z';g+='<path d="'+path+'" fill="'+['#4d7e8e','#488c9d','#397d90','#2b637e'][i]+'"/>'}
 for(let i=0;i<6;i++){const x=(i*83+27)%480,y=238+(i%2)*20;g+=line(x,y,x+23,y+2,'#9cc2c8',2)}const y=188+Math.sin(s.time*2)*5;g+='<g transform="translate(240 '+y+') rotate('+(s.angle*180/Math.PI)+')">'+ell(0,0,67,8,'#e8b97c')+rect(-61,-8,122,10,'#f1d28a',7)+line(-50,-3,50,-3,'#c17e6b',2)+line(-8,-8,-19,-39,'#314358',7)+line(0,-8,14,-37,'#314358',7)+poly('-17,-38 18,-37 13,-66 -8,-72','#e18d7a')+line(-5,-62,-37,-49,'#d3a68b',6)+line(11,-62,38,-77,'#d3a68b',6)+circle(0,-82,14,'#e3bc96')+pathHat()+'</g>';
 g+=line(179,288,301,288,'#dbe7ce',4)+circle(240+Math.max(-53,Math.min(53,s.angle*55)),288,6,'#f7d59d')+circle(240,288,3,'#264e63');return svg(g)}
function pathHat(){return '<path d="M-14-83Q-14-103 2-100 15-100 16-83Z" fill="#54657b"/><path d="M-18-83H20" stroke="#54657b" stroke-width="5"/>'}
const trainColors=['#f3ad9e','#9cd5d5'];
export function trainMap(s){let g=rect(0,0,480,320,'#355763',10)+rect(18,16,444,288,'#57736a',15,'#909982',3);
 for(let i=0;i<8;i++){const x=36+i*55;g+=rect(x,32,35,25,'#6d8971',3)+line(x+4,25,x+4,51,'#3c655b',3)+circle(x+25,61,8,'#91a379')}
 const rails=[[[0,160],[224,160]],[[224,160],[414,83]],[[224,160],[414,237]]];
 for(const [i,[a,b]]of rails.entries()){let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.floor(Math.hypot(dx,dy)/13);for(let j=0;j<=n;j++){let t=j/n,x=a[0]+dx*t,y=a[1]+dy*t,len=Math.hypot(dx,dy);g+=line(x-dy/len*11,y+dx/len*11,x+dy/len*11,y-dx/len*11,'#394e4e',5)}g+=line(a[0],a[1]-4,b[0],b[1]-4,'#c1c4ae',2)+line(a[0],a[1]+4,b[0],b[1]+4,'#c1c4ae',2);if(i===s.switch+1)g+=line(a[0],a[1],b[0],b[1],trainColors[s.switch],3)}
 for(let i=0;i<2;i++){const y=i?216:62;g+=rect(412,y,48,44,trainColors[i],8,'#e9e1c6',2)+text(436,y+28,i?'B':'A','#23394a',22,'font-weight="700" text-anchor="middle"')}
 g+=circle(224,160,12,'#273b4e','#e7d2a5',2)+circle(224,160,5,trainColors[s.switch]);
 for(const t of s.trains){const p=trainPosition(t);let deg=t.x<=224?0:t.route===0?-22:22;g+='<g transform="translate('+p.x+' '+p.y+') rotate('+deg+')">'+rect(-26,-13,52,26,trainColors[t.color],7,'#253e49',2)+rect(-18,-8,13,16,'#456b7d',4)+rect(0,-8,16,16,'#648191',4)+circle(-13,14,4,'#2b3e4c')+circle(15,14,4,'#2b3e4c')+'</g>'}
 return svg(g)}
export function personGlyph(id){const i=id.charCodeAt(0)-65,color=personColors[i],hair=['#6f4d47','#4a5268','#6e525f','#3d635e','#7c5949','#534a6d'][i];let g=rect(8,37,44,22,color,11)+circle(30,25,15,'#e8c8a4')+poly('15,23 17,10 30,5 44,11 45,24 39,18 28,13 20,19',hair)+circle(24,26,1.7,'#374653')+circle(36,26,1.7,'#374653')+line(27,33,33,33,'#a5746f',1.4);if(i===1||i===4)g+=circle(24,26,5,'none','#5a6886',1.6)+circle(36,26,5,'none','#5a6886',1.6)+line(29,26,31,26,'#5a6886',1.4);if(i===2)g+=circle(43,14,5,'#eac580');if(i===3)g+=rect(14,9,30,8,'#4f7772',3)+rect(33,15,17,3,'#4f7772',2);if(i===5)g+=poly('16,17 20,6 42,7 46,17','#8795c3');g+=circle(30,46,9,'#254454')+text(30,50,id,'#f9f2d9',11,'text-anchor="middle" font-weight="800"');return svg(g,'0 0 60 60')}
export function previewSvg(s){
 if(s.type==='comets')return cometMap(s);if(s.type==='surf')return surfMap(s);if(s.type==='trains')return trainMap(s);if(s.type==='scale')return scaleMap(s);
 let g=rect(0,0,480,320,'#334651',9);
 if(s.type==='fusion'){g+=rect(98,18,284,284,'#43585d',11,'#82978c',3);for(let i=0;i<16;i++){let x=106+i%4*68,y=26+Math.floor(i/4)*68,v=s.board[i];g+=rect(x,y,62,62,tileColor(v),7);if(v)g+=text(x+31,y+39,v,'#273841',24,'text-anchor="middle" font-weight="800"')}}
 else if(s.type==='shadow'){g+=rect(108,14,264,155,'#d4c6a9',15)+circle(240,91,61,'#eadcc0');g+='<svg x="196" y="47" width="88" height="88" viewBox="0 0 60 60">'+glyph(s.answer,true).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>';s.choices.forEach((id,i)=>{let x=60+i*(360/s.choices.length);g+=rect(x,200,72,90,'#526879',8)+'<svg x="'+(x+10)+'" y="214" width="52" height="52" viewBox="0 0 60 60">'+glyph(id).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>'})}
 else if(s.type==='seats'){g+=rect(38,45,404,232,'#4f5f61',16,'#a3a887',2);s.people.forEach((id,i)=>{let x=50+i*(380/s.people.length);g+=rect(x,65,62,74,'#a2a9a4',8)+text(x+31,82,i+1,'#3f4b4e',13,'text-anchor="middle"')+(s.seats[i]?'<svg x="'+(x+10)+'" y="86" width="42" height="42" viewBox="0 0 60 60">'+personGlyph(s.seats[i]).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>':text(x+31,116,'·','#70818a',24,'text-anchor="middle"'))+'<svg x="'+(x+7)+'" y="184" width="48" height="48" viewBox="0 0 60 60">'+personGlyph(id).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>'})}
 else {const n=s.n,k=260/n,x0=110,y0=20;g+=rect(x0-6,y0-6,272,272,'#6b8291',9);for(let r=0;r<n;r++)for(let c=0;c<n;c++){const color=c<s.half?s.pattern[r*s.half+c]:c===s.half?0:s.board[r*s.half+c-s.half-1];g+=rect(x0+c*k+1,y0+r*k+1,k-2,k-2,c===s.half?'#9da8b1':colors[color],2);if(c!==s.half&&color)g+=text(x0+c*k+k/2,y0+r*k+k*.68,['','●','▲','■','◆'][color],'#2b3c49',Math.max(10,k*.43),'text-anchor="middle" font-weight="800"')}}
 return svg(g)
}
