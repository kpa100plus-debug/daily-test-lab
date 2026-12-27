/**
 * Daily Test Lab — original, compact editorial vector illustrations.
 * No external assets, text in illustration, network calls, or answer-score inputs.
 * Characters and their props are drawn with original geometric paths.
 */
const palettes = [
  ['#EFEAFF','#D7C8FE','#7555C5','#FDF9FF','#30274B'],
  ['#FFF0E3','#FFD6A3','#B85A42','#FFFFF9','#3D2D3D'],
  ['#E2F6EF','#BDEBDD','#278F7B','#F9FFFC','#243E40'],
  ['#E7F0FF','#B8D7FC','#3976AD','#FCFDFF','#283C55'],
  ['#FCE9EF','#F6BDD2','#B65483','#FFFDFD','#492D43'],
  ['#FFF4CD','#FFE194','#A87437','#FFFDF4','#433426'],
  ['#E8F1E9','#C5E1C1','#4E8868','#FAFFFB','#344638'],
  ['#F0E8FA','#D7BDEB','#865AA9','#FEFAFF','#463153']
];
const clean = (v) => typeof v === 'string' ? v : '';
const key = (v) => typeof v === 'string' ? v : clean(v?.slug || v?.id || v?.type || v?.key);
function hash(s) {
  let a = 2166136261;
  for(const c of String(s)){a ^= c.codePointAt(0); a = Math.imul(a,16777619);}
  return a >>> 0;
}
const mod = (n,m) => ((Number.isFinite(n)?Math.floor(n):0)%m+m)%m;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normal(v){return key(v).replace(/^test-/,'');}
function line(x1,y1,x2,y2,stroke,width=2.3){return `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;}
function circle(x,y,r,fill,s='',w=2){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;}
function rect(x,y,w,h,r,fill,s='',sw=2){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${s?` stroke="${s}" stroke-width="${sw}"`:''}/>`;}
function path(d,f,s='',w=2){return `<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;}
function group(mark,x=0,y=0,scale=1,angle=0){return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle})">${mark}</g>`;}
function sparkle(x,y,r,f){return path(`M${x} ${y-r}Q${x+1} ${y-1} ${x+r} ${y}Q${x+1} ${y+1} ${x} ${y+r}Q${x-1} ${y+1} ${x-r} ${y}Q${x-1} ${y-1} ${x} ${y-r}Z`,f);}
function heart(x,y,f,s){return group(path('M0 5C-12 -4 -8 -14 0 -9C8 -14 12 -4 0 5Z',f,s),x,y);}
function shape(type,p){
 const [,soft,a,paper,ink]=p;
 switch(type){
 case 'coffee': return path('M-24 -12H17V9Q17 29 -3 29H-7Q-24 28 -24 9Z',paper,ink)+path('M17 -10H24Q40 -10 37 3Q35 13 18 13','none',ink,3)+path('M-17 -16Q-24 -24 -15 -33M-2 -16Q-9 -24 0 -33','none',a,3)+path('M-31 31H28','none',ink,3);
 case 'dessert': return path('M-30 18L-23 -4L10 -23L29 0V28H-30Z',paper,ink)+path('M-29 8H29V18H-29Z',soft,ink)+path('M-23 -4L10 -23L29 0H-22Z',a,ink)+circle(11,-24,6,'#ED7A79',ink)+path('M7 -29Q11 -40 17 -34','none',ink);
 case 'ramyeon': return path('M-36 3H36Q34 35 0 35Q-34 35 -36 3Z',soft,ink)+path('M-30 3C-22 -13 -14 13 -6 0S8 -8 13 0S24 11 31 0','none','#C38C43',4)+path('M-10 -8L28 -36M-3 -5L36 -31','none',ink,3)+path('M-26 15Q0 27 26 15','none',paper,4);
 case 'chicken': return path('M-11 9Q-30 9 -30 -11C-30 -28 -12 -31 2 -22C14 -14 12 0 7 6L21 21Q30 13 35 24Q37 35 27 35L15 26L-2 13Z','#F2B66F',ink)+path('M-23 -7Q-17 -23 -8 -20','none',paper,5)+circle(-10,-6,3,a)+circle(-3,-13,3,a);
 case 'sun': return circle(0,0,20,'#F5BF51',ink)+[0,45,90,135,180,225,270,315].map(r=>group(line(0,-28,0,-37,ink,2.8),0,0,1,r)).join('')+path('M-8 4Q0 11 8 4','none',ink,2.5);
 case 'snow': return [0,60,120].map(r=>group(path('M0 -33V33M-11 -21L0 -11L11 -21M-11 21L0 11L11 21','none',a,4),0,0,1,r)).join('')+circle(0,0,5,paper,ink);
 case 'clock': return circle(0,0,31,paper,ink)+circle(0,0,25,soft)+path('M0 -20V0L13 10','none',ink,4)+circle(0,0,3,a)+line(-10,-36,10,-36,ink,3);
 case 'message': return path('M-32 -22Q-34 -31 -22 -31H22Q32 -31 32 -17V6Q32 19 20 19H0L-14 31V19H-22Q-32 19 -32 7Z',paper,ink)+[-15,0,15].map(x=>circle(x,-5,4,a)).join('');
 case 'phone': return rect(-21,-34,42,68,8,paper,ink)+rect(-15,-23,30,43,4,soft)+circle(0,27,3,ink)+path('M-8 -12Q-11 0 3 6Q12 9 14 0L7 -3L3 0L-4 -7L-4 -10Z',a,ink,1.3);
 case 'friends': return [-22,0,22].map((x,i)=>circle(x,-14+(i%2)*7,10,i===1?a:paper,ink)+path(`M${x-14} 24V12Q${x-14} 0 ${x} 0Q${x+14} 0 ${x+14} 12V24Z`,i===1?soft:paper,ink)).join('');
 case 'map': return path('M-34 -23L-11 -32L12 -20L34 -29V25L12 33L-11 21L-34 29Z',paper,ink)+path('M-11 -32V21M12 -20V33','none',ink,1.4)+path('M-25 10L-14 -4L-3 6L9 -1L21 -16','none',a,3.5)+circle(21,-16,4,a);
 case 'suitcase':return rect(-32,-20,64,53,9,soft,ink)+rect(-13,-34,26,17,4,paper,ink)+rect(-17,-20,7,53,2,a)+rect(11,-20,7,53,2,a)+circle(-19,35,4,ink)+circle(19,35,4,ink)+rect(-5,-4,16,12,2,paper,ink,1);
 case 'moon':return path('M13 -32Q-20 -35 -28 -6Q-37 28 -5 31Q17 31 29 11Q-3 10 -7 -11Q-7 -23 13 -32Z',soft,ink)+sparkle(19,-17,7,a)+sparkle(27,-2,5,a);
 case 'calendar':return rect(-32,-30,64,63,6,paper,ink)+rect(-32,-30,64,18,5,a,ink)+line(-17,-34,-17,-24,ink,3)+line(17,-34,17,-24,ink,3)+[-18,0,18].map(x=>[-2,11,24].map(y=>rect(x-5,y-5,11,9,2,y===11?a:soft)).join('')).join('');
 case 'coins':return [-15,0,15].map((x,i)=>rect(x-13,-9+i*5,30,24,5,i===1?paper:'#EED18B',ink)).join('')+circle(3,-17,16,'#F9D36D',ink)+circle(3,-17,10,'none',a,2)+path('M0 -24V-10M6 -24V-10','none',a,2);
 case 'trophy':return path('M-20 -30H20V-6Q20 12 0 12Q-20 12 -20 -6Z','#F6D16C',ink)+path('M20 -25H33Q33 -7 20 -4M-20 -25H-33Q-33 -7 -20 -4','none',ink,3)+path('M0 12V25M-19 29H19','none',ink,5)+sparkle(0,-12,8,paper);
 case 'mask':return path('M-35 -22Q0 -4 35 -22V-4Q35 18 18 21L0 12L-18 21Q-35 18 -35 -4Z',soft,ink)+path('M-22 -9Q-12 -16 -4 -8Q-10 1 -22 -3ZM4 -8Q12 -16 22 -9V-3Q10 1 4 -8Z',paper,ink,1.4);
 case 'light':return path('M-16 8C-42 -28 0 -48 20 -26Q34 -7 15 8L11 21H-11Z','#FBE297',ink)+path('M-11 29H11M-6 35H6M-4 7L-13 -8M4 7L13 -8','none',ink,3)+sparkle(28,-27,7,a);
 case 'cloud':return path('M-32 10Q-38 -7 -20 -13Q-19 -33 0 -29Q18 -29 21 -13Q41 -10 33 10Q29 22 12 22H-15Q-29 22 -32 10Z',paper,ink)+sparkle(29,-26,6,a);
 case 'hourglass':return path('M-23 -28H23Q22 -4 4 0Q22 13 23 28H-23Q-22 13 -4 0Q-22 -4 -23 -28Z',paper,ink)+path('M-16 -18H16L0 -4ZM-17 22L0 9L17 22Z',a)+line(-28,-31,28,-31,ink,4)+line(-28,31,28,31,ink,4);
 case 'crystal':return path('M-29 -1L-15 -29H15L29 -1L0 34Z',soft,ink)+path('M-15 -29L0 -1L15 -29M-29 -1H29M0 -1V34','none',ink,1.8)+sparkle(31,-26,8,a);
 case 'book':return path('M-34 -24Q-14 -30 0 -16Q14 -30 34 -24V24Q14 18 0 31Q-14 18 -34 24Z',paper,ink)+line(0,-16,0,31,ink,2)+[-10,0,10].map(y=>path(`M-25 ${y}Q-16 ${y-4} -7 ${y+1}M7 ${y+1}Q16 ${y-4} 25 ${y}`,'none',a,2)).join('');
 case 'plane':return path('M-33 2L-7 -2L-2 -32L7 -32L13 -2L33 7L33 13L10 9L6 26L-2 26L-7 9L-33 8Z',paper,ink)+circle(0,-11,3,a);
 case 'meal':return circle(0,0,32,paper,ink)+circle(0,0,24,soft,ink,1)+circle(0,-5,13,'#E6C979',ink,1)+path('M-8 4Q-20 11 -12 19M12 4Q20 11 12 19','none','#528966',4)+line(-40,-24,-40,27,ink,3)+line(40,-24,40,27,ink,3);
 case 'wave': return path('M-38 12Q-25 -18 -6 0Q15 20 38 -5V30H-38Z',soft,ink)+path('M-35 18Q-21 7 -7 18T21 18T39 18M-36 26Q-22 14 -7 26T21 26','none',paper,3)+circle(18,-17,12,'#F5C16C',ink);
 case 'city': return rect(-34,-9,21,37,3,soft,ink)+rect(-9,-30,22,58,3,paper,ink)+rect(17,-18,18,46,3,a,ink)+[-24,0,26].map((x,i)=>[0,10,20].map(y=>rect(x-3,y-3,6,6,1,i===2?paper:a)).join('')).join('')+line(-39,31,39,31,ink,3);
 case 'party':return path('M-33 24L-16 -28L20 10Z',soft,ink)+path('M-27 5L-4 16M-22 -8L7 8M-18 -19L13 -2','none',a,3)+sparkle(19,-26,9,a)+circle(34,-7,4,'#E8AB6B')+path('M4 -25Q22 -44 30 -33','none',ink,2.3);
 case 'home':return path('M-31 -1V30H31V-1L0 -30Z',paper,ink)+path('M-39 -1L0 -37L39 -1','none',a,6)+rect(-9,9,18,21,3,a,ink)+rect(-23,1,11,11,2,soft,ink)+rect(12,1,11,11,2,soft,ink);
 case 'desk':return rect(-33,-26,66,43,5,paper,ink)+rect(-26,-19,52,29,2,soft)+rect(-7,17,14,12,1,a,ink)+line(-24,30,24,30,ink,4)+path('M-14 -4L-4 3L15 -10','none',a,3);
 case 'bread':return path('M-30 -7Q-39 -29 -16 -30H16Q39 -29 30 -7L22 25H-22Z','#EAB778',ink)+path('M-22 -7Q-29 -21 -13 -21H13Q29 -21 21 -7L14 17H-14Z','#FFF4D2')+path('M-8 -11L-2 0M3 -11L9 0','none','#D99C6C',2.2);
 case 'pepper':return path('M-30 -19Q-8 -27 15 -10Q34 6 33 26Q3 22 -6 9Q-16 -1 -26 -4Z','#E96767',ink)+path('M-28 -18Q-37 -19 -34 -31','none','#50876F',5)+path('M-19 -14Q2 -12 10 0','none','#FFF2D7',3);
 case 'music':return path('M-11 19V-25L24 -34V9','none',ink,4)+path('M-10 -22L22 -30V-12L-10 -5Z',a,ink)+circle(-20,20,12,soft,ink)+circle(15,11,12,soft,ink);
 case 'shelf':return rect(-33,-30,66,60,4,paper,ink)+line(-32,0,32,0,ink,3)+[-23,-10,3,16].map((x,i)=>rect(x,-24,10,22,1,i%2?soft:a,ink,1)).join('')+rect(-24,7,23,18,2,soft,ink)+rect(7,7,17,18,2,a,ink);
 case 'messy':return group(rect(-20,-14,42,28,3,soft,ink),-13,-9,1,-20)+group(rect(-20,-15,40,30,3,paper,ink),10,13,1,13)+path('M-23 33Q-7 13 6 27T30 16','none',a,3)+circle(20,-20,9,a,ink);
 case 'gift':return rect(-28,-10,56,39,5,soft,ink)+rect(-32,-19,64,13,3,paper,ink)+rect(-5,-19,10,48,1,a,ink)+path('M0 -19C-32 -47 -41 -9 0 -19C32 -47 41 -9 0 -19Z',a,ink);
 case 'heart':return group(heart(0,0,a,ink),0,6,3.4)+sparkle(30,-28,7,a);
 case 'train':return rect(-27,-32,54,59,9,paper,ink)+rect(-20,-24,40,24,4,soft,ink)+line(0,-24,0,0,ink,2)+circle(-16,13,5,a,ink)+circle(16,13,5,a,ink)+path('M-12 27L-23 36M12 27L23 36','none',ink,4);
 case 'shield':return path('M0 -34L30 -23L26 6Q22 26 0 36Q-22 26 -26 6L-30 -23Z',soft,ink)+path('M-13 0L-3 12L15 -11','none',a,5);
 case 'rocket':return path('M0 -36Q26 -10 16 15L6 27H-6L-16 15Q-26 -10 0 -36Z',paper,ink)+circle(0,-7,9,soft,ink)+path('M-16 10L-28 25L-7 25M16 10L28 25L7 25','none',a,4)+path('M-5 29L0 41L5 29Z','#F2AA63',ink,1.3);
 case 'chopsticks':return shape('ramyeon',p)+path('M-23 -7Q-12 -20 6 -8','none',a,5);
 case 'box':return path('M-32 -15L0 -31L32 -15V23L0 38L-32 23Z',soft,ink)+path('M-32 -15L0 0L32 -15M0 0V38','none',ink,2)+path('M-20 -21L13 -5','none',paper,4);
 case 'ice':return path('M-24 -31H24L16 31H-16Z',paper,ink)+path('M-19 -5H19L15 27H-15Z','#C58F65')+rect(-14,-20,12,12,3,soft,ink)+rect(2,-12,11,11,3,soft,ink)+path('M8 -31L17 -42H27','none',a,3);
 case 'shower':return path('M-27 26V-23Q-27 -37 -10 -37Q6 -37 6 -22','none',ink,4)+path('M-9 -20Q6 -31 22 -20L25 -11H-12Z',paper,ink)+[-6,6,18].map(x=>path(`M${x} -5L${x-3} 4M${x} 11L${x-3} 20`,'none',a,3)).join('');
 case 'movie':return rect(-35,-19,70,46,6,soft,ink)+path('M-35 -20L-31 -34L36 -17L32 -4Z',ink)+path('M-26 -29L-18 -13M-9 -25L-1 -9M8 -20L16 -5','none',paper,3)+path('M-8 -4L15 7L-8 18Z',paper,ink);
 case 'seat':return rect(-31,-32,62,60,7,paper,ink)+rect(-25,-26,22,47,4,soft,ink)+rect(3,-26,22,47,4,a,ink)+line(-34,29,34,29,ink,4);
 case 'palm':return circle(19,-17,13,'#F5C66C',ink)+path('M-9 29Q0 11 -8 -18','none',ink,4)+path('M-8 -18Q-37 -37 -32 -9Q-20 -20 -8 -18Q-3 -48 13 -34Q10 -21 -8 -18Q31 -32 30 -3Q13 -18 -8 -18Z','#70A68C',ink)+path('M-38 31H38','none',a,4);
 case 'compass':return circle(0,0,32,paper,ink)+circle(0,0,25,soft)+path('M12 -18L5 7L-16 20L-8 -5Z',a,ink)+circle(0,0,3,paper,ink)+[-22,22].map(y=>line(-3,y,3,y,ink,2)).join('');
 case 'team':return shape('friends',p)+sparkle(0,-31,6,a);
 case 'target':return circle(0,0,33,paper,ink)+circle(0,0,23,soft,ink)+circle(0,0,12,a,ink)+path('M0 0L26 -26L36 -26L36 -36','none',ink,3.5);
 case 'wing':return path('M-2 25Q-22 28 -34 5Q-40 -11 -31 -25Q-18 -15 -12 -6Q-16 -33 -3 -36Q12 -11 7 1Q31 -19 36 -7Q30 14 8 25Z',paper,ink)+path('M-27 -8L-6 13M-8 -24L0 12M25 -4L10 16','none',a,2.6);
 case 'eye':return path('M-38 0Q0 -38 38 0Q0 38 -38 0Z',paper,ink)+circle(0,0,17,soft,ink)+circle(0,0,8,ink)+circle(4,-4,3,paper);
 case 'bed':return rect(-35,-2,70,25,5,soft,ink)+rect(-34,-22,8,50,3,a,ink)+rect(-27,-10,20,11,4,paper,ink)+path('M-6 -4H31V11H-6Z',paper,ink)+line(-30,23,-30,32,ink,3)+line(30,23,30,32,ink,3);
 case 'brain':return path('M0 -25Q-18 -38 -25 -20Q-38 -16 -30 0Q-38 18 -19 20Q-13 33 0 22Q13 33 19 20Q38 18 30 0Q38 -16 25 -20Q18 -38 0 -25Z',soft,ink)+path('M0 -25V22M-15 -19Q-2 -10 -16 0M15 -19Q2 -10 16 0M-23 8Q-12 3 -9 14M23 8Q12 3 9 14','none',a,2.6);
 case 'plant':return path('M-19 5H19L14 31H-14Z',soft,ink)+path('M0 5V-25M0 -4Q-28 -5 -29 -25Q-9 -29 0 -4M0 -11Q24 -32 30 -19Q26 -4 0 -11','none',ink,2.8)+path('M-29 -25Q-9 -29 0 -4Q-28 -5 -29 -25ZM30 -19Q26 -4 0 -11Q24 -32 30 -19Z',a,ink,1.8);
 case 'headphones':return path('M-30 5V-3Q-30 -32 0 -32Q30 -32 30 -3V5','none',ink,5)+rect(-35,0,15,27,5,soft,ink)+rect(20,0,15,27,5,a,ink)+path('M20 28Q13 37 4 33','none',ink,2);
 case 'puzzle':return path('M-28 -28H-5C-15 -44 8 -44 2 -28H28V-5C44 -14 44 10 28 4V28H5C15 44 -8 44 -2 28H-28V5C-44 14 -44 -10 -28 -4Z',soft,ink);
 case 'list':return rect(-27,-33,54,66,6,paper,ink)+rect(-11,-36,22,8,3,a,ink)+[-16,0,16].map(y=>path(`M-17 ${y}L-12 ${y+5}L-5 ${y-4}M3 ${y+1}H17`,'none',a,2.5)).join('');
 case 'bolt':return path('M4 -36L-26 6H-3L-10 36L27 -7H5Z','#F6CD67',ink);
 case 'tiles':return [-22,2].map(x=>[-22,2].map((y,i)=>rect(x,y,20,20,4,(x+y===-44)?a:soft,ink,2)+circle(x+10,y+10,3,i?paper:a)).join('')).join('');
 case 'number':return [-29,0,29].map((x,i)=>rect(x-12,-19+(i%2)*13,24,34,5,i===1?soft:paper,ink)+Array.from({length:i+1},(_,j)=>circle(x-6+j*6,-2+(i%2)*13,2.6,a)).join('')).join('');
 case 'observe':return group(shape('eye',p),-5,-8,.77)+circle(13,5,19,'none',ink,4)+line(28,20,39,33,ink,6);
 default:return circle(0,0,28,soft,ink)+sparkle(0,0,16,a);
 }
}

// Individual non-human characters, rather than interchangeable emoji:
const species=['puff','fox','sprout','robot','bunny','owl','star','manta'];
function character(speciesName,p,pose='rest',mood='smile'){
 const [,soft,a,paper,ink]=p;
 // Friendly small silhouette, with unique ears/antennae/limbs per species.
 let body='',detail='';
 switch(speciesName){
 case 'puff':
 body=path('M-32 22Q-43 3 -29 -11Q-29 -35 -10 -35Q2 -45 17 -34Q37 -30 36 -8Q48 8 34 23Q23 34 0 31Q-23 35 -32 22Z',paper,ink,2.6);
 detail=circle(-12,-31,5,soft)+circle(12,-33,5,soft);break;
 case 'fox':
 body=path('M-34 -6L-38 -35L-12 -20Q0 -25 12 -20L38 -35L34 -6Q46 23 19 31Q0 37 -19 31Q-46 23 -34 -6Z','#E9A36E',ink,2.6);
 detail=path('M-32 -27L-30 -10L-17 -18ZM32 -27L30 -10L17 -18Z',paper,ink,1.2)+path('M-34 8Q-17 1 0 14Q17 1 34 8Q29 33 0 32Q-29 33 -34 8Z',paper)+path('M35 28Q61 10 50 -3Q77 -7 65 16Q50 39 35 28Z','#E9A36E',ink,2.4)+path('M50 -3Q77 -7 65 16L57 18Z',paper);break;
 case 'sprout':
 body=path('M-30 19Q-38 -8 -16 -24Q0 -36 16 -24Q38 -8 30 19Q20 36 0 33Q-20 36 -30 19Z',soft,ink,2.6);
 detail=path('M0 -28V-41M0 -33Q-26 -34 -25 -49Q-7 -53 0 -33ZM0 -36Q15 -57 29 -44Q25 -32 0 -36Z','#70B899',ink,2.2);break;
 case 'robot':
 body=rect(-33,-28,66,60,13,soft,ink,2.6);
 detail=rect(-24,-18,48,36,9,paper,ink,1.8)+line(0,-28,0,-43,ink,3)+circle(0,-45,5,a,ink)+rect(-39,-11,6,23,3,a,ink)+rect(33,-11,6,23,3,a,ink);break;
 case 'bunny':
 body=path('M-28 -13Q-38 -54 -25 -58Q-11 -60 -8 -24L8 -24Q11 -60 25 -58Q38 -54 28 -13Q38 3 32 21Q24 35 0 33Q-24 35 -32 21Q-38 3 -28 -13Z',paper,ink,2.6);
 detail=path('M-24 -49Q-20 -55 -15 -25L-22 -22ZM24 -49Q20 -55 15 -25L22 -22Z','#F4BDCE');break;
 case 'owl':
 body=path('M-36 -22L-20 -12Q0 -25 20 -12L36 -22L38 6Q41 33 0 35Q-41 33 -38 6Z',a,ink,2.6);
 detail=circle(-13,-1,15,paper,ink,1.2)+circle(13,-1,15,paper,ink,1.2)+path('M-6 10H6L0 16Z','#F1C170',ink,1.2)+path('M-18 23Q0 12 18 23Q11 32 0 33Q-11 32 -18 23Z',soft);break;
 case 'star':
 body=path('M0 -40Q4 -41 7 -32L16 -15L35 -12Q45 -11 38 -3L24 11L28 32Q30 41 21 37L0 27L-21 37Q-30 41 -28 32L-24 11L-38 -3Q-45 -11 -35 -12L-16 -15L-7 -32Q-4 -41 0 -40Z','#F5D77A',ink,2.6);
 detail=path('M-6 -29L-15 -12L-29 -7','none',paper,3.6);break;
 default:
 body=path('M-38 -4Q-25 -16 -15 -25Q0 -41 15 -25Q25 -16 38 -4Q44 19 19 23L0 34L-19 23Q-44 19 -38 -4Z','#96C6DE',ink,2.6);
 detail=path('M-38 -1Q-22 -5 -18 12M38 -1Q22 -5 18 12','none',paper,3)+path('M0 34Q19 43 22 24','none',ink,2.4);
 }
 let arms=pose==='lift'?path('M-26 10Q-44 0 -47 -14M26 10Q44 0 47 -14','none',ink,4):pose==='reach'?path('M-26 11Q-35 23 -43 17M26 11Q45 0 48 -9','none',ink,4):pose==='think'?path('M-27 12Q-35 22 -41 14M29 11Q42 11 33 -4','none',ink,4):path('M-28 10Q-41 19 -43 15M28 10Q41 19 43 15','none',ink,4);
 let legs=pose==='run'?path('M-13 28L-26 42M11 28L26 37','none',ink,5):pose==='sit'?path('M-12 29L-22 32M12 29L23 32','none',ink,5):path('M-12 29V36M12 29V36','none',ink,5);
 let eyes=mood==='calm'?path('M-17 -2Q-12 3 -7 -2M7 -2Q12 3 17 -2','none',ink,2.8):mood==='joy'?path('M-17 0Q-12 -6 -7 0M7 0Q12 -6 17 0','none',ink,2.8):circle(-12,-2,3,ink)+circle(12,-2,3,ink)+circle(-11,-3,0.9,paper)+circle(13,-3,0.9,paper);
 let mouth=mood==='thought'?circle(0,10,3,'none',ink,1.8):path('M-5 8Q0 14 5 8','none',ink,2.1);
 return legs+arms+body+detail+eyes+circle(-21,7,4,'#EEA7AA')+circle(21,7,4,'#EEA7AA')+(speciesName==='owl'?'':mouth);
}
const poses=['rest','reach','think','lift','run','sit'];
const moods=['smile','thought','calm','joy'];
const testTopics={
 'hidden-energy': ['bolt','plant','wave','compass'],
 'friend-view': ['sun','heart','friends','eye'],
 'work-mode': ['map','rocket','team','list'],
 'decision-style': ['bolt','desk','puzzle','compass'],
 'weekend-persona': ['home','party','plant','suitcase'],
 'stress-reset': ['bed','message','wing','palm'],
 'communication-style': ['headphones','message','heart','light'],
 'travel-persona': ['map','palm','meal','compass'],
 'money-habit': ['coins','list','gift','light'],
 'challenge-style': ['rocket','map','team','trophy'],
 'focus-environment': ['book','coffee','desk','plant'],
 'learning-style': ['map','puzzle','message','compass'],
 'feedback-style': ['hourglass','eye','list','message'],
 'reply-style': ['bolt','book','heart','shield'],
 'organization-style': ['shelf','box','list','plant'],
 'morning-rhythm': ['sun','coffee','list','rocket']
};
// Result props keyed by specific result identity, no mapping from choice art or scores.
const resultIds={
 'hidden-energy':['spark','grove','wave','compass'], 'friend-view':['sunshine','anchor','spark','observer'],
 'work-mode':['planner','starter','connector','finisher'], 'decision-style':['instinct','analyst','harmony','explorer'],
 'weekend-persona':['nest','festival','builder','roamer'], 'stress-reset':['quiet','talk','motion','novelty'],
 'communication-style':['listener','direct','warm','idea'], 'travel-persona':['planner','relaxer','foodie','explorer'],
 'money-habit':['saver','manager','enjoyer','learner'], 'challenge-style':['sprinter','strategist','teammate','climber'],
 'focus-environment':['quiet','rhythm','sprint','switch'], 'learning-style':['map','practice','dialog','wander'],
 'feedback-style':['pause','logic','action','dialog'], 'reply-style':['quick','thoughtful','warm','boundary'],
 'organization-style':['zones','visible','sprint','flow'], 'morning-rhythm':['gentle','ritual','checklist','sprint']
};
const balanceTopics={
 'coffee-vs-dessert':['coffee','dessert'],'ramyeon-vs-chicken':['ramyeon','chicken'],'summer-vs-winter':['sun','snow'],
 'early-vs-late':['clock','hourglass'],'message-vs-call':['message','phone'],'many-friends-vs-best-friends':['friends','heart'],
 'travel-plan-vs-spontaneous':['map','suitcase'],'morning-vs-night':['sun','moon'],
 'four-hard-days-vs-five-easy-days':['calendar','plant'],'one-billion-now-vs-three-billion-later':['coins','hourglass'],
 'famous-vs-rich-anonymous':['trophy','mask'],'truth-vs-happy-illusion':['light','cloud'],'past-vs-future':['hourglass','rocket'],
 'mind-reading-vs-future-sight':['brain','crystal'],'all-languages-vs-one-talent':['book','trophy'],
 'free-travel-vs-free-food':['plane','meal'],'no-phone-vs-no-coffee':['phone','coffee'],
 'ocean-vs-city':['wave','city'],'big-birthday-vs-quiet-birthday':['party','home'],'remote-vs-office':['home','city'],
 'rice-breakfast-vs-bread-breakfast':['meal','bread'],'spicy-vs-sweet':['pepper','dessert'],
 'music-all-day-vs-silence-all-day':['music','cloud'],'perfectly-tidy-vs-comfortably-messy':['shelf','messy'],
 'surprise-gift-vs-wanted-gift':['gift','list'],'meet-often-vs-talk-deeply':['calendar','message'],
 'high-pay-long-commute-vs-lower-pay-short-commute':['train','home'],'stable-job-vs-dream-job':['shield','rocket'],
 'teleport-vs-stop-time':['rocket','clock'],'relive-happy-day-vs-skip-hard-day':['heart','calendar'],
 'jjajang-vs-jjamppong':['chopsticks','ramyeon'],'tteokbokki-vs-fried-snacks':['pepper','chicken'],
 'home-cooked-vs-delivery-food':['meal','box'],'hot-coffee-vs-iced-coffee':['coffee','ice'],
 'morning-shower-vs-night-shower':['shower','moon'],'original-book-vs-movie':['book','movie'],
 'window-seat-vs-aisle-seat':['plane','seat'],'one-long-vacation-vs-many-short-vacations':['palm','calendar'],
 'remember-dates-vs-contact-often':['calendar','phone'],'honest-advice-vs-comfort-first':['light','heart'],
 'similar-partner-vs-opposite-partner':['heart','puzzle'],'group-gathering-vs-one-on-one':['friends','message'],
 'fixed-salary-vs-performance-pay':['coins','target'],'more-money-vs-more-free-time':['coins','clock'],
 'team-leader-vs-top-expert':['team','trophy'],'one-big-reward-vs-many-small-rewards':['trophy','gift'],
 'flying-vs-invisibility':['wing','mask'],'four-hour-sleep-vs-eat-without-weight-gain':['bed','meal'],
 'perfect-memory-vs-erase-bad-memory':['brain','cloud'],'ordinary-200-years-vs-healthy-80-years':['hourglass','heart']
};
const gameTopics={'reaction-speed':'bolt','memory':'tiles','number-order':'number','observation':'observe','logic-path':'puzzle','logic':'puzzle','word-chain':'book','pattern-match':'tiles'};
const testOrder=Object.keys(testTopics);
function stage(kind,motif,seed,alt='',opts={}){
 const idx=mod(seed,palettes.length),p=palettes[idx], [bg,soft,a,paper,ink]=p;
 const spec=opts.spec||species[mod(seed>>>4,species.length)];
 const pose=opts.pose||poses[mod(seed>>>8,poses.length)];
 const mood=opts.mood||moods[mod(seed>>>12,moods.length)];
 const outline=kind==='result' ? path('M15 76Q15 18 120 8Q225 18 225 76V151H15Z',soft) : path('M0 111Q68 87 132 111T240 108V160H0Z',soft);
 const pattern=mod(seed>>>16,4);
 const background=pattern===0?circle(39,37,22,paper)+circle(203,121,18,paper):pattern===1?path('M0 69Q75 -18 116 23T240 32V0H0Z',paper):pattern===2?path('M8 16Q14 79 69 90','none',paper,8)+path('M189 4Q230 31 236 82','none',paper,7):rect(17,21,54,80,26,paper)+rect(181,62,40,74,19,paper);
 const decor= background + outline + sparkle(26,18,5,a)+circle(214,28,4,a)+sparkle(226,52,6,paper)+circle(45,132,3,a);
 let content='';
 if(kind==='choice'){
  // Deliberately topic-based but score-independent; alternate composition and scene.
  const swapped=opts.swapped;
  const m=group(shape(motif,p),swapped?80:163,77,.73);
  const c=group(character(spec,p,pose,mood),swapped?153:73,91,.83);
  content=`<ellipse cx="${swapped?80:163}" cy="126" rx="35" ry="5" fill="${ink}" opacity=".08"/>`+m+c;
 }else if(kind==='balance'){
  content=group(shape(motif,p),121,78,1.18)+group(character(spec,p,'reach','smile'),opts.swapped?191:52,111,.54)+sparkle(155,36,9,paper);
 }else if(kind==='result'){
  content=`<ellipse cx="112" cy="133" rx="46" ry="6" fill="${ink}" opacity=".10"/>`+group(character(spec,p,pose,mood),112,76,1.12)+group(shape(motif,p),181,112,.55)+sparkle(171,34,9,a)+circle(66,46,5,paper,ink,1);
 }else if(kind==='game'){
  content=group(shape(motif,p),154,75,1.03)+group(character(spec,p,'lift','joy'),70,91,.82)+`<ellipse cx="70" cy="130" rx="36" ry="5" fill="${ink}" opacity=".09"/>`;
 }else {
  content=group(character(spec,p,pose,mood),86,82,1.04)+group(shape(motif,p),166,67,.88)+group(shape(opts.second||'spark',p),180,120,.32)+sparkle(124,23,6,paper)+`<ellipse cx="86" cy="130" rx="39" ry="5" fill="${ink}" opacity=".09"/>`;
 }
 const access=alt?`role="img" aria-label="${esc(alt)}"`:'aria-hidden="true"';
 return `<svg class="dtl-art dtl-art--${kind}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160" preserveAspectRatio="xMidYMid meet" focusable="false" ${access}><rect width="240" height="160" rx="18" fill="${bg}"/>${decor}${content}</svg>`;
}
export function testCharacterArt(test, {variant=0,alt=''}={}){
 const k=normal(test),index=testOrder.indexOf(k),h=hash(k+'|test|'+mod(variant,32)),topics=testTopics[k]||['light','book','star','heart'],v=mod(variant,topics.length);
 return stage('test',topics[v],h,alt,{spec:species[mod(index+v,species.length)],second:topics[(v+1)%topics.length],pose:poses[mod(index+v,poses.length)]});
}
export function choiceCharacterArt(test,question,option,index=0,{alt=''}={}){
 // The display index, logical question ID and topic are the only inputs.
 // In particular never read option.scores or result IDs from answer data.
 const k=normal(test),q=key(question),i=mod(index,4),h=hash(k+'|choice|'+q),topics=testTopics[k]||['light','book','star','heart'];
 const order=mod(h,4);
 return stage('choice',topics[(i+order)%topics.length],(h+i*1117)>>>0,alt,{spec:species[mod((h>>>4)+i,species.length)],pose:poses[mod((h>>>8)+i,poses.length)],mood:'smile',swapped:i%2===1});
}
export function resultCharacterArt(test,result,{alt=''}={}){
 const k=normal(test),r=key(result),index=testOrder.indexOf(k),known=(resultIds[k]||[]).indexOf(r),i=known<0?mod(hash(r),4):known,h=hash(k+'|result|'+r),topics=testTopics[k]||['light','book','star','heart'];
 return stage('result',topics[i],h,alt,{spec:species[mod(index+2*i,species.length)],pose:poses[mod(index+i,poses.length)],mood:moods[mod(i+index,4)]});
}
export function balanceCharacterArt(game,option,index=0,{alt=''}={}){
 const k=normal(game),i=key(option)==='b'?1:key(option)==='a'?0:mod(index,2),h=hash(k+'|balance|'+i),topics=balanceTopics[k]||['puzzle','star'];
 return stage('balance',topics[i],h,alt,{spec:species[mod((h>>>5)+i,species.length)],swapped:i===1});
}
export function gameCharacterArt(game,{alt=''}={}){
 const k=normal(game),h=hash(k+'|game');
 return stage('game',gameTopics[k]||'puzzle',h,alt,{spec:species[mod(h>>>4,species.length)]});
}
export function brandCharacterArt({variant=0,alt=''}={}){
 const v=mod(variant,species.length),motifs=['light','rocket','puzzle','book','plant','trophy','heart','compass'];
 return stage('brand',motifs[v],hash('daily-test-lab|'+v),alt,{spec:species[v],pose:'lift',mood:'joy',second:motifs[(v+2)%motifs.length]});
}
export const characterArtCoverage=Object.freeze({testTopics:Object.freeze(Object.keys(testTopics)),balanceTopics:Object.freeze(Object.keys(balanceTopics)),gameTopics:Object.freeze(Object.keys(gameTopics)),species:Object.freeze([...species])});
