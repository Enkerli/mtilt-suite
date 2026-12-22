// SPDX-License-Identifier: CC0-1.0
class ClairProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super()
    this.synth=new Clair(sampleRate,options.processorOptions?.voices||32)
    this.goal=null;this.params=Object.keys(base);this.queue=[];this.pos=0;this.done=false
    this.port.onmessage=({data:m})=>{
      const s=this.synth
      if(m.dispose)this.done=true
      if(m.stop) {this.queue.length=this.pos=0;s.panic()}
      if(m.patch) {
        this.goal=patch(m.patch,this.goal||s.p)
        if(!s.voices.some(v=>v.live)){s.p=this.goal;this.goal=null}
      }
      if(m.tuning) s.tune(m.tuning)
      if(m.zones) s.zones(...m.zones)
      if(m.legato!=null) s.legato=m.legato
      if(m.glideMs!=null) s.glideMs=m.glideMs
      if(m.volume!=null) s.volume=m.volume
      if(m.breath!=null) s.breath=m.breath
      if(m.events) {
        if(this.pos){this.queue.splice(0,this.pos);this.pos=0}
        for(const ev of m.events) this.queue.push({pan:ev.pan,level:ev.level,frame:Math.round((m.at+ev.time)*sampleRate),data:ev.data})
        this.queue.sort((a,b)=>a.frame-b.frame)
      }
      if(m.midi) s.midi(m.midi)
    }
  }
  process(ins,outs) {
    if(this.done)return false
    const [l,r]=outs[0], end=currentFrame+l.length
    if(this.goal){
      const a=1-Math.exp(-l.length/(sampleRate*.006))
      let left=false
      for(const key of this.params) {
        const d=this.goal[key]-this.synth.p[key]
        if(Math.abs(d)>.00001){left=true;this.synth.p[key]+=d*a}
        else this.synth.p[key]=this.goal[key]
      }
      if(!left)this.goal=null
    }
    let pos=0
    while(this.pos<this.queue.length && this.queue[this.pos].frame<end) {
      const ev=this.queue[this.pos++], next=Math.max(0,ev.frame-currentFrame)
      if(next>pos) this.synth.render(l,r,pos,next)
      this.synth.midi(ev.data,ev.pan,ev.level);pos=next
    }
    if(pos<l.length) this.synth.render(l,r,pos)
    return true
  }
}
registerProcessor('clair-ep',ClairProcessor)
