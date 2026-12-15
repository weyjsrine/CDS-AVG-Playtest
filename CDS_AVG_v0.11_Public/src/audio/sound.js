// [frequency, duration, offset] in Hz and seconds.
const notes={
  advance:[[470,.055,0],[320,.055,.012]],
  choice:[[440,.105,0],[660,.13,.065]],
  menu:[[530,.075,0],[400,.085,.03]]
}
let ctx
export function playSound(kind,prefs){
  if(!prefs?.sound || !prefs.volume || !window.AudioContext)return
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    for(const [hz,len,offset] of notes[kind]){
      const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+offset
      osc.frequency.value=hz
      amp.gain.setValueAtTime(0,t)
      amp.gain.linearRampToValueAtTime(.00085*prefs.volume,t+.006)
      amp.gain.exponentialRampToValueAtTime(.0001,t+len)
      osc.connect(amp).connect(ctx.destination)
      osc.start(t);osc.stop(t+len+.01)
    }
  }catch{/* Reading remains available if the device has no audio output. */}
}
