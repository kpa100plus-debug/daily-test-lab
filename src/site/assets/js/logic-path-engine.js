import {createDailyRandom} from './game-premium.js';
export const LOGIC_PATH_KEY='daily-test-lab.logic-path-records.v1';
export const LOGIC_PATH_LEVELS=Object.freeze({
 practice:{size:5},classic:{size:7},advanced:{size:7},daily:{size:7}
});
export const pathNeighbors=(index,size)=>[
 index>=size?index-size:-1,index%size<size-1?index+1:-1,
 index<size*(size-1)?index+size:-1,index%size>0?index-1:-1
].filter(n=>n>=0);
const pick=(length,random)=>Math.min(length-1,Math.max(0,Math.floor(random()*length)));
function distances(tiles,size,start){
 const dist=Array(tiles.length).fill(-1),ways=Array(tiles.length).fill(0),queue=[start];dist[start]=0;ways[start]=1;
 for(let i=0;i<queue.length;i++){
  const node=queue[i];
  for(const next of pathNeighbors(node,size)){
   if(!tiles[next])continue;
   if(dist[next]===-1){dist[next]=dist[node]+1;ways[next]=ways[node];queue.push(next);}
   else if(dist[next]===dist[node]+1)ways[next]+=ways[node];
  }
 }
 return {dist,ways};
}
// A depth-first spanning tree of coarse cells; every carved corridor has exactly
// one parent edge. Thus any start/goal pair has exactly one simple path.
export function createLogicPath(mode='classic',date='',random=Math.random){
 const size=(LOGIC_PATH_LEVELS[mode]||LOGIC_PATH_LEVELS.classic).size;
 const rng=mode==='daily'?createDailyRandom('logic-path',date):random;
 const tiles=Array(size*size).fill(false),visited=new Set([0]),stack=[0];tiles[0]=true;
 while(stack.length){
  const node=stack.at(-1),row=Math.floor(node/size),col=node%size;
  const options=[[row-2,col],[row,col+2],[row+2,col],[row,col-2]]
   .filter(([r,c])=>r>=0&&c>=0&&r<size&&c<size).map(([r,c])=>r*size+c).filter(n=>!visited.has(n));
  if(!options.length){stack.pop();continue;}
  const next=options[pick(options.length,rng)];tiles[(node+next)/2]=true;tiles[next]=true;visited.add(next);stack.push(next);
 }
 const start=0,{dist,ways}=distances(tiles,size,start);
 const goal=mode==='advanced'? [...visited].sort((a,b)=>dist[b]-dist[a]||b-a)[0]:size*size-1;
 if(dist[goal]<1||ways[goal]!==1)throw Error('Logic puzzle generation failed uniqueness');
 return {size,tiles,start,goal,optimal:dist[goal]};
}
export function createLogicPathState(board){
 return {position:board.start,moves:0,steps:[board.start],finished:false};
}
export function moveLogicPath(board,state,next){
 if(state.finished||!Number.isSafeInteger(next)||!board.tiles[next]||!pathNeighbors(state.position,board.size).includes(next))return state;
 return {position:next,moves:state.moves+1,steps:[...state.steps,next],finished:next===board.goal};
}
export function solveLogicPath(board){
 const queue=[[board.start]],seen=new Set([board.start]);
 for(let i=0;i<queue.length;i++){
  const path=queue[i],at=path.at(-1);if(at===board.goal)return path;
  for(const next of pathNeighbors(at,board.size))if(board.tiles[next]&&!seen.has(next)){seen.add(next);queue.push([...path,next]);}
 }
 return [];
}
export function scoreLogicPath(board,state,elapsed){
 if(!state.finished||state.position!==board.goal||state.moves<board.optimal||!Number.isFinite(elapsed)||elapsed<0)return null;
 return {moves:state.moves,optimal:board.optimal,elapsed:Math.round(elapsed),perfect:state.moves===board.optimal};
}
export function betterLogicPath(score,old){
 return Boolean(score&&(!old||score.moves-score.optimal<old.moves-old.optimal||(score.moves-score.optimal===old.moves-old.optimal&&score.elapsed<old.elapsed)));
}
export function logicPathRecordId(mode,date){return mode==='daily'?'daily:'+date:mode;}
export function readLogicPathRecords(){
 try{const data=JSON.parse(localStorage.getItem(LOGIC_PATH_KEY)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}catch{return {};}
}
export function updateLogicPathRecords(records,mode,date,score,now=new Date()){
 if(!score||!LOGIC_PATH_LEVELS[mode])return null;
 const key=logicPathRecordId(mode,date),previous=records[key]||{};
 // Boards vary; compare excess steps first rather than favoring a short maze.
 const prior=previous.best;
 const newBest=betterLogicPath(score,prior);
 const record={best:newBest?score:prior,last:score,attempts:(Number(previous.attempts)||0)+1,updatedAt:now.toISOString()};
 const updated={...records,[key]:record};
 Object.keys(updated).filter(k=>k.startsWith('daily:')).sort().reverse().slice(31).forEach(k=>delete updated[k]);
 return {record,records:updated,newBest};
}
export function saveLogicPathResult(mode,date,score){
 const result=updateLogicPathRecords(readLogicPathRecords(),mode,date,score);let stored=false;
 try{localStorage.setItem(LOGIC_PATH_KEY,JSON.stringify(result.records));stored=true;}catch{}
 try{const key='daily-test-lab.play-count.v1';localStorage.setItem(key,JSON.stringify((Number(JSON.parse(localStorage.getItem(key)||'0'))||0)+1));}catch{}
 return {...result,stored};
}
export function formatLogicPathScore(score,locale='ko'){
 if(!score||!Number.isFinite(score.moves)||!Number.isFinite(score.elapsed))return '—';
 return `${score.moves}/${score.optimal} · ${(score.elapsed/1000).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})}s`;
}
