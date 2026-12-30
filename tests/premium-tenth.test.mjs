import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/site/assets/js/premium-tenth-engine.js';
const tick=(s,n=12)=>{for(let i=0;i<n;i++)E.tick(s,.1)};
function valvePlan(parcels,capacity,i=0){
 if(i===parcels.length)return capacity.every(x=>x===0)?[]:null;
 for(let k=0;k<capacity.length;k++)if(capacity[k]>=parcels[i]){
  const c=capacity.slice();c[k]-=parcels[i];const t=valvePlan(parcels,c,i+1);if(t)return [k,...t];
 }return null;
}
function shelterPlan(queue,rooms,i=0){if(i===queue.length)return [];let a=queue[i];for(let k=0;k<rooms.length;k++){let r=rooms[k];if(r.kind!==a.kind||r.capacity-r.used<a.size)continue;let copy=rooms.map(x=>({...x}));copy[k].used+=a.size;let t=shelterPlan(queue,copy,i+1);if(t)return [k,...t]}return null}
function solveJug(s){
 let q=[{v:[0,0],actions:[]}],seen=new Set(['0,0']);while(q.length){let {v,actions}=q.shift();if(v.includes(s.target))return actions;for(const kind of ['fill','empty','pour'])for(let i=0;i<2;i++){let x=v.slice(),j=1-i;if(kind==='fill')x[i]=s.caps[i];else if(kind==='empty')x[i]=0;else{let n=Math.min(x[i],s.caps[j]-x[j]);x[i]-=n;x[j]+=n}if(!seen.has(x.join(','))){seen.add(x.join(','));q.push({v:x,actions:[...actions,[kind,i]]})}}}throw Error('jug no solution')
}
function win(s){
 E.start(s);
 switch(s.type){
 case 'valves':{let route=valvePlan(s.parcels,s.target);assert.ok(route);for(const i of route){assert.ok(E.chooseValve(s,i));assert.ok(E.releaseWater(s));tick(s)}assert.deepEqual(s.filled,s.target);break}
 case 'garden':for(let i=0;i<s.goal;i++)if(!s.fixed[i]){assert.ok(E.gardenSelect(s,i));assert.ok(E.gardenPlant(s,s.solution[i]))}break;
 case 'shelter':{const plan=shelterPlan(s.queue,s.rooms);assert.ok(plan);for(const i of plan)assert.ok(E.shelterAssign(s,i));break}
 case 'power':while(s.status==='playing'){let on;for(let m=1;m<1<<s.loads.length;m+=2)if(s.loads.reduce((v,x,i)=>v+((m>>i)&1?x.watts:0),0)===s.capacity){on=m;break}assert.ok(on);for(let i=0;i<s.loads.length;i++)if(!!(on&(1<<i))!==s.on[i])assert.ok(E.powerToggle(s,i));assert.ok(E.powerSubmit(s))}break;
 case 'delivery':for(let i=0;i<s.jobs.length;i++){assert.ok(E.deliveryChoose(s,i));tick(s)}break;
 case 'reservoir':for(const a of solveJug(s))assert.ok(E.reservoirMove(s,...a));assert.ok(s.volumes.includes(s.target));break;
 case 'keymaze':for(const i of s.path.slice(1))assert.ok(E.keyMove(s,i));break;
 case 'platform':while(s.status==='playing'){const p=s.platforms[s.level],pred=p.x+Math.sin((s.time+.8)*.8+s.level)*p.speed;assert.ok(E.aimPlatform(s,pred));assert.ok(E.jumpPlatform(s));tick(s,8)}break;
 case 'levers':for(const target of s.targets){for(let i=0;i<s.n;i++)if((s.mask^target)&(1<<i))assert.ok(E.leverToggle(s,i));assert.ok(E.leverSend(s));tick(s)}break;
 case 'trail':while(s.status==='playing'){let i=s.options.findIndex(x=>x.artifact===1);assert.ok(E.trailChoose(s,i));tick(s)}break;
 }
 assert.equal(s.status,'won');assert.ok(s.score>0);assert.equal(E.stats(s)[0],E.stats(s)[1]);
}
function lose(s){E.start(s);switch(s.type){
 case 'valves':for(let i=0;i<s.goal&&s.status==='playing';i++){E.chooseValve(s,0);E.releaseWater(s);tick(s)}break;
 case 'garden':{let i=s.board.findIndex((v,i)=>!s.fixed[i]&&E.gardenNeighbors(s.w,s.h,i).some(k=>s.board[k]>=0));E.gardenSelect(s,i);let v=E.gardenNeighbors(s.w,s.h,i).map(k=>s.board[k]).find(k=>k>=0);for(let n=0;n<3;n++)E.gardenPlant(s,v);break}
 case 'shelter':{let k=s.rooms.findIndex(r=>r.kind!==s.queue[0].kind);for(let n=0;n<3;n++)E.shelterAssign(s,k);break}
 case 'power':for(let n=0;n<3;n++)E.powerSubmit(s);break;
 case 'delivery':for(let i=s.jobs.length-1;i>=0&&s.status==='playing';i--){E.deliveryChoose(s,i);tick(s)}break;
 case 'reservoir':for(let i=0;i<s.limit+1&&s.status==='playing';i++)E.reservoirMove(s,i%2===0?'fill':'empty',0);break;
 case 'keymaze':for(let n=0;n<3;n++)E.keyMove(s,s.board.length-1);break;
 case 'platform':for(let n=0;n<3;n++){let x=E.platformX(s)<240?430:50;E.aimPlatform(s,x);E.jumpPlatform(s);tick(s,8)}break;
 case 'levers':for(let n=0;n<3;n++){let target=s.targets[s.done]^1;for(let i=0;i<s.n;i++)if((s.mask^target)&(1<<i))E.leverToggle(s,i);E.leverSend(s);tick(s)}break;
 case 'trail':while(s.status==='playing'){let i=s.options.findIndex(x=>x.artifact===2);E.trailChoose(s,i);tick(s)}break;
 }
 // No fake outcome: slow player actually times out through tick if a route happens to succeed halfway.
 if(s.status==='playing')for(let i=0;i<2000&&s.status==='playing';i++)E.tick(s,.1);
 assert.equal(s.status,'lost');
}
for(const [id,type]of Object.entries(E.IDS))for(let stage=1;stage<=3;stage++){
 test(id+' '+type+' stage '+stage+' wins with actual legal actions and independent loss',()=>{
  const seed=81200+stage*13;const s=E.createGame(type,stage,seed,'ko',0);win(s);let loseGame=E.createGame(type,stage,seed,'en');lose(loseGame);assert.equal(s.stage,stage);
  const old=s.score;E.tick(s,.1);assert.equal(s.score,old);
 });
}
test('same seed yields identical deterministic puzzle states and no shared mutable arrays',()=>{for(const type of Object.values(E.IDS)){const a=E.createGame(type,2,1234),b=E.createGame(type,2,1234);assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));assert.notEqual(a,b);assert.notEqual(a.events,b.events)}});
