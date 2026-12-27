// Optional short UI sound effects, disabled by default. No audio files or music.
const key='daily-test-lab.sound-effects.v1';
export function soundEnabled(){try{return localStorage.getItem(key)==='on';}catch{return false;}}
export function setSoundEnabled(enabled){try{localStorage.setItem(key,enabled?'on':'off');}catch{}}
export function playEffect(kind='tap'){
 if(!soundEnabled())return;
 try{
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
  const ctx=new C();const osc=ctx.createOscillator();const g=ctx.createGain();const t=ctx.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(kind==='success'?620:kind==='retry'?180:330,t);
  osc.frequency.exponentialRampToValueAtTime(kind==='success'?510:kind==='retry'?130:260,t+.10);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.035,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.12);
  osc.connect(g);g.connect(ctx.destination);osc.start(t);osc.stop(t+.13);osc.onended=()=>ctx.close().catch(()=>{});
 }catch{}
}
