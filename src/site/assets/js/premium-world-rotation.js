// Independent cosmetic rotation. Never consumes game/level random streams,
// scores or challenge state. A complete shuffled bag visits every scene.
export function createSceneRotation({id,count=5,random=Math.random,storage}={}){
 if(typeof id!=='string'||!/^game-\d{3}$/.test(id)||!Number.isInteger(count)||count<2)throw new Error('Invalid scene rotation');
 const key='dtl-world-rotation-v1:'+id;let last=-1,bag=[],begun=true;
 try{const saved=JSON.parse(storage?.getItem(key)||'null');if(saved&&Number.isInteger(saved.last)&&saved.last>=0&&saved.last<count)last=saved.last;if(saved&&typeof saved.begun==='boolean')begun=saved.begun;if(saved&&Array.isArray(saved.bag)&&saved.bag.every(n=>Number.isInteger(n)&&n>=0&&n<count&&n!==last)&&new Set(saved.bag).size===saved.bag.length)bag=saved.bag.slice();}catch{}
 function refill(){bag=Array.from({length:count},(_,i)=>i);for(let i=count-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag[0]===last)[bag[0],bag[1]]=[bag[1],bag[0]];}
 function persist(){try{storage?.setItem(key,JSON.stringify({last,bag,begun}));}catch{}}
 const next=()=>{if(!bag.length)refill();if(bag[0]===last){if(bag.length>1)[bag[0],bag[1]]=[bag[1],bag[0]];else refill();}last=bag.shift();begun=false;persist();return last;};
 return {next,reserve(){return last>=0&&!begun?last:next();},begin(){if(last>=0){begun=true;persist();}},peek(){if(!bag.length)refill();persist();return bag[0];},get current(){return last}};
}
export function sceneUrl(id,index){if(!/^game-\d{3}$/.test(id)||!Number.isInteger(index)||index<0||index>9)throw new Error('Invalid scene asset');return '/assets/img/premium-worlds/'+id+'-bg'+(index?'-'+index:'')+'.webp';}
export function preloadScene(id,index){if(typeof Image==='undefined')return;const image=new Image();image.decoding='async';image.src=sceneUrl(id,index);}
export function safeWorldStorage(){try{return globalThis.localStorage}catch{return undefined}}
