// SPDX-License-Identifier: CC0-1.0
// Clair EP | all channels here are zero-based. Time is measured in samples.
export const base = {
  body: .49, bell: .61, ratio: 14, stretch: .18, strike: .52, decay: 3.1,
  ring: .55, release: .34, shimmer: .32, space: .19, tremolo: .08,
  sustain: .06, slide: .8, press: .7, breath: .5, velocity: .75, trim: 1
}
                               
export const bank                       = {
  'Clearwater': {...base},
  'Velvet Current': {...base, body:.68, bell:.23, strike:.27, ratio:7, stretch:.08, ring:.26,
    decay:2.5, shimmer:.16, tremolo:.49, space:.13, sustain:.04, trim:1.02},
  'Ice Lantern': {...base, body:.16, bell:.84, strike:.57, ratio:10, stretch:.52, ring:1.56,
    decay:3.9, shimmer:.52, space:.32, sustain:.02, release:.69, trim:.95},
  'Pocket Wire': {...base, body:.93, bell:.5, strike:.92, ratio:5, stretch:.04, ring:.19,
    decay:1.08, release:.14, shimmer:.06, space:.04, sustain:0, velocity:.62, trim:1.32},
  'Air Choir': {...base, body:.24, bell:.39, strike:.14, ratio:4, stretch:.25, ring:1.15,
    decay:3.7, release:.62, shimmer:.6, space:.34, sustain:.39, breath:.94, press:.94, trim:.86},
  'Orbit Glass': {...base, body:.39, bell:.82, strike:.68, ratio:6, stretch:.91, ring:1.25,
    decay:2.25, release:.52, shimmer:.35, space:.24, tremolo:.28, sustain:.12, trim:.99}
}
export const limits                                      = {
  body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],
  ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],
  sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]
}
export function patch(src               , from=base) {
  const p={...from}
  for (const k of Object.keys(base)                   ) {
    const v=src[k]
    if(typeof v==='number' && Number.isFinite(v)) p[k]=Math.max(limits[k][0], Math.min(limits[k][1],v))
  }
  return p
}
export function equal(n       ) { return 440*2**((n-69)/12) }
export function just(root=60) {
  const ji=[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8]
  return Array.from({length:128},(_,n)=>equal(root)*ji[((n-root)%12+12)%12]*2**Math.floor((n-root)/12))
}
const unit=(x       )=>Math.max(0,Math.min(1,x))
const wave=new Float32Array(4097)
for(let i=0;i<=4096;i++) wave[i]=Math.sin(i*Math.PI/2048)
function sine(x       ) {
  x=(x-Math.floor(x))*4096
  const i=x|0
  return wave[i]+(x-i)*(wave[i+1]-wave[i])
}
function channel(range=48) {
  return {bend:0,range,y:0,z:0,damper:false,msb:127,lsb:127,vol:1,exp:1}
}
class Voice {
  ch=0; n=0; down=false; pedal=false; live=false; start=0; off=-1; lift=.5
  poly=-1; baseHz=440; hz=440; target=440; vel=0; gain=0; y=0; z=0; v=1
  a=0; m=0; h=0; b=0; e=1; t=1; hit=1; attack=0; gate=1; glide=false
  pan=0; level=1; last=0; toY=0; toZ=0; toV=1
}
export class Clair {
  rate       
  p      ={...base}
  voices        
  channels=Array.from({length:16},(_,i)=>channel(i?48:2))
  lower=15; upper=0; memberRange=48
  legato=false; glideMs=44; breath=-1; air=0; breathActive=0; volume=.78; frame=0
  tuning=Float64Array.from({length:128},(_,n)=>equal(n))
  // A small delay network is shared across voices. No lookahead on the dry path.
  dl             ; dr             ; w=0; wetL=0; wetR=0; phase=0
  steal=0; sm       ; fast       ; tap1       ; tap2       
  constructor(rate=48000, polyphony=32) {
    this.rate=rate
    this.voices=Array.from({length:polyphony},()=>new Voice())
    this.dl=new Float32Array(Math.ceil(rate*.12));this.dr=new Float32Array(this.dl.length)
    this.sm=1-Math.exp(-1/(rate*.003))
    this.fast=1-Math.exp(-1/(rate*.00048))
    this.tap1=Math.round(.0713*rate);this.tap2=Math.round(.0937*rate)
  }
  zone(ch       ) {
    if(this.lower && ch<=this.lower) return 0
    if(this.upper && ch>=15-this.upper) return 15
    return ch
  }
  zones(lo       ,hi       ,range=this.memberRange) {
    if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<0||hi<0||lo+hi>(lo&&hi?14:15)) return
    this.lower=lo; this.upper=hi; this.memberRange=range
    this.panic()
    for(let i=0;i<16;i++) this.channels[i]=channel(this.zone(i)===i?2:range)
  }
  tune(hz                  ) {
    if((hz.length!==128 && hz.length!==2048)||Array.from(hz).some(x=>!Number.isFinite(x)||x<0||x>1e6))
      throw Error('Expected 128 or 16 × 128 non-negative Hz values')
    this.tuning=Float64Array.from(hz)
    for (const v of this.voices) if(v.live&&v.pedal) {
      const ratio=this.frequency(v.ch,v.n)
      if(ratio && v.baseHz) v.target*=ratio/v.baseHz
      if(ratio) v.baseHz=ratio
    }
  }
  frequency(c       ,n       ) {return this.tuning[n+(this.tuning.length===128?0:128*c)]}
  panic() {
    for(const v of this.voices) v.live=v.down=v.pedal=false
    for(const c of this.channels) {c.damper=false;c.bend=c.y=c.z=0;c.exp=c.vol=1}
    this.breath=-1; this.air=this.breathActive=0
    this.dl.fill(0);this.dr.fill(0);this.wetL=this.wetR=this.steal=0
  }
  on(c       ,n       ,velocity       ,pan        ,level=1) {
    const hz=this.frequency(c,n)
    if(!hz) return
    let v                
    // Each MPE member can be a separate melodic line. Never merge a block chord on ch 1.
    if(this.legato && this.zone(c)!==c) {
      for(const u of this.voices) if(u.live && u.ch===c && u.n!==n &&
        (u.down || (!u.pedal && this.frame-u.off < .032*this.rate && u.gate>.3)) &&
        (!v || u.start>v.start)) v=u
    }
    if(v) {
      v.n=n; v.down=true; v.off=-1; v.start=this.frame; v.pedal=false; v.poly=-1
      v.vel=velocity;v.glide=true
      return
    }
    let score=Infinity
    for(const u of this.voices) {
      if(!u.live) {v=u;break}
      const weight=(u.down?4:u.pedal?2:0)+u.gate*(.1+u.e)*(.1+u.vel)
      if(weight<score) {score=weight;v=u}
    }
    if(!v) return
    if(v.live) this.steal+=v.last
    v.live=v.down=true;v.pedal=v.glide=false;v.ch=c;v.n=n;v.vel=velocity;v.poly=-1
    v.start=this.frame;v.off=-1;v.a=v.m=v.h=v.b=v.attack=v.last=0
    v.gate=v.e=v.t=v.hit=1; v.pan=pan===undefined?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,pan)); v.level=level
    this.targets(v)
    v.hz=v.target
  }
  targets(v      ) {
    const c=this.channels[v.ch], manager=this.zone(v.ch), g=this.channels[manager], member=c!==g
    const f=this.frequency(v.ch,v.n)
    if(f) v.baseHz=f
    if(f) v.target=Math.min(this.rate*.47, f*2**((c.bend*c.range+(member?g.bend*g.range:0))/12))
    const y=c.y+(member?g.y:0), z=unit((v.poly>=0?v.poly:c.z)+(member?g.z:0))
    const vol=c.vol*c.exp*(member?g.vol*g.exp:1)
    if(!v.attack) {v.y=y;v.z=z;v.v=vol;v.gain=v.vel}
    v.toY=y;v.toZ=z;v.toV=vol
  }
  off(v      ,lift       ) {
    this.targets(v)
    v.down=false; v.lift=lift; v.off=this.frame
    v.pedal=this.channels[v.ch].damper||this.channels[this.zone(v.ch)].damper
    // Freeze member expression on lift. A reused channel must not bend the tail.
  }
  midi(data                  ,pan        ,level        ) {
    const status=data[0], c=status&15, op=status>>4, a=data[1]&127, b=data[2]&127
    const s=this.channels[c]
    if(op===9 && b) return this.on(c,a,b/127,pan,level)
    if(op===8 || op===9) {
      let old                
      for(const v of this.voices) if(v.live&&v.down&&v.ch===c&&v.n===a&&(!old||old.start>v.start)) old=v
      if(old) this.off(old,op===8?b/127:.5)
    } else if(op===14) s.bend=((b<<7)+a-8192)/8192
    else if(op===13) s.z=a/127
    else if(op===10) {for(const v of this.voices) if(v.live&&v.down&&v.n===a&&v.ch===c) v.poly=b/127}
    else if(op===11) {
      if(a===74) s.y=(b-64)/64
      if(a===2) this.breath=b/127
      if(a===7) s.vol=b/127
      if(a===11) s.exp=b/127
      if(a===101) s.msb=b
      if(a===100) s.lsb=b
      if(a===98||a===99) s.msb=127
      if(s.msb===0 && s.lsb===0) {
        if(a===6) s.range=b
        if(a===38) s.range=Math.floor(s.range)+b/100
      }
      if(a===6 && !s.msb && s.lsb===6 && b<=15) {
        const other=(n       )=>b===0?n:Math.max(0,Math.min(n,14-b))
        if(c===0) this.zones(b,other(this.upper))
        if(c===15) this.zones(other(this.lower),b)
      }
      if(a===121) {this.channels[c]=channel(s.range);this.breath=-1}
      if(a===64) s.damper=b>=64
      if(a===64||a===121||a===120||a===123) for(const v of this.voices) {
        if(!v.live || (c!==v.ch && c!==this.zone(v.ch))) continue
        if(a===120) v.live=v.down=v.pedal=false
        if(a===123 && v.down) this.off(v,.5)
        if(v.pedal && !this.channels[v.ch].damper&&!this.channels[this.zone(v.ch)].damper) v.pedal=false
      }
    }
  }
  render(left             ,right             ,start=0,end=left.length) {
    const rate=this.rate,p=this.p,sm=this.sm
    left.fill(0,start,end); right.fill(0,start,end)
    const airTo=Math.max(0,this.breath), air0=this.air
    const glide=1-Math.exp(-3/(rate*Math.max(.0005,this.glideMs*.001)))
    for(const v of this.voices) {
      if(!v.live) continue
      let y=v.toY,z=v.toZ,vol=v.toV
      if(v.down) {this.targets(v); y=v.toY; z=v.toZ; vol=v.toV}
      const speed=2**((v.n-60)/57)/rate
      const d=Math.exp(-3*speed/p.decay), t=Math.exp(-3*speed/p.ring)
      const k=Math.exp(-speed/.033), rel=Math.exp(-6*(.57+v.lift)/(rate*p.release))
      const bend=v.glide?glide:sm
      let air=air0,active=this.breathActive
      for(let i=start;i<end;i++) {
        v.hz+=(v.target-v.hz)*bend
        v.y+=(y-v.y)*sm; v.z+=(z-v.z)*sm; v.v+=(vol-v.v)*sm; v.gain+=(v.vel-v.gain)*sm
        air+=(airTo-air)*sm;active+=((this.breath<0?0:1)-active)*sm
        const f=v.hz/rate, press=v.z*p.press, lift=v.y*p.slide, wind=air*p.breath
        const energy=unit(.78*press+.76*wind)
        const vel=1-p.velocity*(1-v.gain)
        const open=unit(.47+.55*lift+.29*energy)
        const key=unit((.46/f-1.3)/(p.ratio+1))
        const bodyIndex=p.body*(.20+.66*open+.7*vel*(v.t+.48*v.hit)+.35*energy)*unit((.47/f-1)/5)
        // Parallel phase-modulation pairs + a short struck, slightly stretched partial.
        const core=sine(v.a+.159155*bodyIndex*sine(v.m))
        const edge=unit(.21+.78*open+.19*energy)*p.bell
        const index=key*edge*(.25+(1.02*vel+1.03*vel*vel)*v.t+.59*vel*v.hit+1.15*Math.max(0,lift)+.86*energy)
        const tine=sine(v.a+.159155*index*sine(v.h))
        const bite=unit((.46/f-2)/5)*p.strike*v.hit*vel
        const strike=bite*(.33*sine(v.b)+.18*sine(2*v.a))
        const body=core*.56+tine*.44+(.05+.19*open)*p.body*sine(2*v.a)*unit(.46/f-2)
        const floor=unit(p.sustain+.56*energy+.14*Math.max(lift,0))
        const env=v.e+(1-v.e)*floor
        v.attack+=(1-v.attack)*this.fast
        if(!v.down&&!v.pedal) v.gate*=rel
        else v.gate+=(1-v.gate)*sm
        const amp=.168*p.trim*v.level*Math.sqrt(vel)*(.33+.67*vel)*v.attack*v.gate*v.v
        const control=(1+.54*press)*(1+p.breath*(1.36*air-.86*active))
        const sample=(body*env+strike)*amp*control*unit(.48/f-1)
        v.last=sample;left[i]+=sample*(1-v.pan);right[i]+=sample*(1+v.pan)
        v.a+=f;v.a-=Math.floor(v.a)
        v.m+=f*2;v.m-=Math.floor(v.m)
        v.h+=f*(p.ratio+p.stretch*.071)+.47*p.stretch/rate;v.h-=Math.floor(v.h)
        v.b+=f*(3.003+3.78*p.stretch);v.b-=Math.floor(v.b)
        v.e*=d; v.t*=t; v.hit*=k
        if(v.gate<.0001) {v.live=false;break}
      }
      if(Math.abs(v.target-v.hz)<.01) v.glide=false
    }
    const l=this.dl,r=this.dr,len=l.length
    for(let i=start;i<end;i++) {
      this.air+=(airTo-this.air)*sm;this.breathActive+=((this.breath<0?0:1)-this.breathActive)*sm
      let a=left[i]+this.steal,b=right[i]+this.steal
      this.steal*=.94
      const w=this.w,ph=this.phase
      const x=(w+len-rate*(.012+.0024*sine(ph))),y=(w+len-rate*(.015+.0027*sine(ph+.31)))
      const ix=x|0,iy=y|0
      const cl=l[ix%len]*(1-x+ix)+l[(ix+1)%len]*(x-ix)
      const cr=r[iy%len]*(1-y+iy)+r[(iy+1)%len]*(y-iy)
      this.wetL+=.31*(r[(w+len-this.tap1)%len]-this.wetL)
      this.wetR+=.31*(l[(w+len-this.tap2)%len]-this.wetR)
      l[w]=a+.56*this.wetL;r[w]=b+.51*this.wetR
      const t=p.tremolo*sine(ph*11)
      a=(a+p.shimmer*.57*cl+p.space*.77*this.wetL)*(1+.44*t)*this.volume
      b=(b+p.shimmer*.57*cr+p.space*.77*this.wetR)*(1-.44*t)*this.volume
      left[i]=a/Math.sqrt(1+a*a);right[i]=b/Math.sqrt(1+b*b)
      this.w=(w+1)%len;this.phase+=.39/rate;if(this.phase>=1)this.phase--
    }
    this.frame+=end-start
  }
}
// SPDX-License-Identifier: CC0-1.0
                                                
export function phrase(mode=0)         {
  const out        =[]
  const put=(time       ,...data         )=>out.push({time,data})
  function key(c       ,n       ,v       ,t       ,d       ) {
    put(t,144+c,n,v);put(t+d,128+c,n,45+v%50)
  }
  if(mode===0) {
    // Voicings in the middle register, leaving room for the bell to decay.
    const changes=[[38,53,60,64,69],[43,53,59,64,68],[36,52,59,62,67],[41,52,57,60,67]]
    changes.forEach((notes,i)=>{
      const t=i*2
      notes.forEach((n,j)=>key(1+j,n,[83,71,81,65,87][j]+(i===1?6:0),t+j*.011, j===0?1.53:1.27))
      key(6, [72,71,71,69][i],91,t+.786,.28)
      key(7, [76,74,74,72][i],106,t+1.17,.39)
      key(8, [69,68,67,64][i],69,t+1.59,.35)
      for(let j=0;j<=30;j++) put(t+.15+j*.03,181,74,64+Math.round(55*Math.sin(Math.PI*j/30)))
    })
  } else if(mode===1) {
    for(const [c,n] of [[1,48],[2,55],[3,64],[4,71]]) key(c,n,72,c*.035,7.34)
    for(let j=0;j<=360;j++) {
      const t=j*.02
      const bump=(center       ,width       )=>Math.exp(-(((t-center)/width)**2))
      put(t,180,74,Math.round(64+62*bump(1.4,.55)-60*bump(3.3,.55)+52*bump(5.8,.8)))
      put(t,211,Math.round(120*bump(3,.67)))
      const pb=Math.round(8192+8192/48*(1.0*bump(4.2,.55)+.07*Math.sin(t*34)*bump(5,.54)))
      put(t,228,pb&127,pb>>7)
      put(t,176,2,Math.round(59+64*bump(6.05,.7)-55*bump(5.13,.49)))
    }
    put(7.7,176,2,64)
  } else {
    const lines=[[48,50,53,52,48],[55,57,59,57,55],[64,65,67,65,64],[71,72,74,72,71]]
    lines.forEach((line,c)=>line.forEach((n,i)=>key(c+1,n,85-c*3,i*1.5+c*.016,1.55)))
    for(let j=0;j<=360;j++) {
      const t=j*.02
      for(let c=1;c<=4;c++) put(t,208+c,Math.round(54-50*Math.cos(3.8*t+c*.65)))
    }
  }
  return out.sort((a,b)=>a.time-b.time)
}
// SPDX-License-Identifier: CC0-1.0
// The build inlines the worklet so the package needs no loader or secondary URL.
const code="// SPDX-License-Identifier: CC0-1.0\n// Clair EP | all channels here are zero-based. Time is measured in samples.\nconst base = {\n  body: .49, bell: .61, ratio: 14, stretch: .18, strike: .52, decay: 3.1,\n  ring: .55, release: .34, shimmer: .32, space: .19, tremolo: .08,\n  sustain: .06, slide: .8, press: .7, breath: .5, velocity: .75, trim: 1\n}\n                               \nconst bank                       = {\n  'Clearwater': {...base},\n  'Velvet Current': {...base, body:.68, bell:.23, strike:.27, ratio:7, stretch:.08, ring:.26,\n    decay:2.5, shimmer:.16, tremolo:.49, space:.13, sustain:.04, trim:1.02},\n  'Ice Lantern': {...base, body:.16, bell:.84, strike:.57, ratio:10, stretch:.52, ring:1.56,\n    decay:3.9, shimmer:.52, space:.32, sustain:.02, release:.69, trim:.95},\n  'Pocket Wire': {...base, body:.93, bell:.5, strike:.92, ratio:5, stretch:.04, ring:.19,\n    decay:1.08, release:.14, shimmer:.06, space:.04, sustain:0, velocity:.62, trim:1.32},\n  'Air Choir': {...base, body:.24, bell:.39, strike:.14, ratio:4, stretch:.25, ring:1.15,\n    decay:3.7, release:.62, shimmer:.6, space:.34, sustain:.39, breath:.94, press:.94, trim:.86},\n  'Orbit Glass': {...base, body:.39, bell:.82, strike:.68, ratio:6, stretch:.91, ring:1.25,\n    decay:2.25, release:.52, shimmer:.35, space:.24, tremolo:.28, sustain:.12, trim:.99}\n}\nconst limits                                      = {\n  body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],\n  ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],\n  sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]\n}\nfunction patch(src               , from=base) {\n  const p={...from}\n  for (const k of Object.keys(base)                   ) {\n    const v=src[k]\n    if(typeof v==='number' && Number.isFinite(v)) p[k]=Math.max(limits[k][0], Math.min(limits[k][1],v))\n  }\n  return p\n}\nfunction equal(n       ) { return 440*2**((n-69)/12) }\nfunction just(root=60) {\n  const ji=[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8]\n  return Array.from({length:128},(_,n)=>equal(root)*ji[((n-root)%12+12)%12]*2**Math.floor((n-root)/12))\n}\nconst unit=(x       )=>Math.max(0,Math.min(1,x))\nconst wave=new Float32Array(4097)\nfor(let i=0;i<=4096;i++) wave[i]=Math.sin(i*Math.PI/2048)\nfunction sine(x       ) {\n  x=(x-Math.floor(x))*4096\n  const i=x|0\n  return wave[i]+(x-i)*(wave[i+1]-wave[i])\n}\nfunction channel(range=48) {\n  return {bend:0,range,y:0,z:0,damper:false,msb:127,lsb:127,vol:1,exp:1}\n}\nclass Voice {\n  ch=0; n=0; down=false; pedal=false; live=false; start=0; off=-1; lift=.5\n  poly=-1; baseHz=440; hz=440; target=440; vel=0; gain=0; y=0; z=0; v=1\n  a=0; m=0; h=0; b=0; e=1; t=1; hit=1; attack=0; gate=1; glide=false\n  pan=0; level=1; last=0; toY=0; toZ=0; toV=1\n}\nclass Clair {\n  rate       \n  p      ={...base}\n  voices        \n  channels=Array.from({length:16},(_,i)=>channel(i?48:2))\n  lower=15; upper=0; memberRange=48\n  legato=false; glideMs=44; breath=-1; air=0; breathActive=0; volume=.78; frame=0\n  tuning=Float64Array.from({length:128},(_,n)=>equal(n))\n  // A small delay network is shared across voices. No lookahead on the dry path.\n  dl             ; dr             ; w=0; wetL=0; wetR=0; phase=0\n  steal=0; sm       ; fast       ; tap1       ; tap2       \n  constructor(rate=48000, polyphony=32) {\n    this.rate=rate\n    this.voices=Array.from({length:polyphony},()=>new Voice())\n    this.dl=new Float32Array(Math.ceil(rate*.12));this.dr=new Float32Array(this.dl.length)\n    this.sm=1-Math.exp(-1/(rate*.003))\n    this.fast=1-Math.exp(-1/(rate*.00048))\n    this.tap1=Math.round(.0713*rate);this.tap2=Math.round(.0937*rate)\n  }\n  zone(ch       ) {\n    if(this.lower && ch<=this.lower) return 0\n    if(this.upper && ch>=15-this.upper) return 15\n    return ch\n  }\n  zones(lo       ,hi       ,range=this.memberRange) {\n    if(!Number.isInteger(lo)||!Number.isInteger(hi)||lo<0||hi<0||lo+hi>(lo&&hi?14:15)) return\n    this.lower=lo; this.upper=hi; this.memberRange=range\n    this.panic()\n    for(let i=0;i<16;i++) this.channels[i]=channel(this.zone(i)===i?2:range)\n  }\n  tune(hz                  ) {\n    if((hz.length!==128 && hz.length!==2048)||Array.from(hz).some(x=>!Number.isFinite(x)||x<0||x>1e6))\n      throw Error('Expected 128 or 16 × 128 non-negative Hz values')\n    this.tuning=Float64Array.from(hz)\n    for (const v of this.voices) if(v.live&&v.pedal) {\n      const ratio=this.frequency(v.ch,v.n)\n      if(ratio && v.baseHz) v.target*=ratio/v.baseHz\n      if(ratio) v.baseHz=ratio\n    }\n  }\n  frequency(c       ,n       ) {return this.tuning[n+(this.tuning.length===128?0:128*c)]}\n  panic() {\n    for(const v of this.voices) v.live=v.down=v.pedal=false\n    for(const c of this.channels) {c.damper=false;c.bend=c.y=c.z=0;c.exp=c.vol=1}\n    this.breath=-1; this.air=this.breathActive=0\n    this.dl.fill(0);this.dr.fill(0);this.wetL=this.wetR=this.steal=0\n  }\n  on(c       ,n       ,velocity       ,pan        ,level=1) {\n    const hz=this.frequency(c,n)\n    if(!hz) return\n    let v                \n    // Each MPE member can be a separate melodic line. Never merge a block chord on ch 1.\n    if(this.legato && this.zone(c)!==c) {\n      for(const u of this.voices) if(u.live && u.ch===c && u.n!==n &&\n        (u.down || (!u.pedal && this.frame-u.off < .032*this.rate && u.gate>.3)) &&\n        (!v || u.start>v.start)) v=u\n    }\n    if(v) {\n      v.n=n; v.down=true; v.off=-1; v.start=this.frame; v.pedal=false; v.poly=-1\n      v.vel=velocity;v.glide=true\n      return\n    }\n    let score=Infinity\n    for(const u of this.voices) {\n      if(!u.live) {v=u;break}\n      const weight=(u.down?4:u.pedal?2:0)+u.gate*(.1+u.e)*(.1+u.vel)\n      if(weight<score) {score=weight;v=u}\n    }\n    if(!v) return\n    if(v.live) this.steal+=v.last\n    v.live=v.down=true;v.pedal=v.glide=false;v.ch=c;v.n=n;v.vel=velocity;v.poly=-1\n    v.start=this.frame;v.off=-1;v.a=v.m=v.h=v.b=v.attack=v.last=0\n    v.gate=v.e=v.t=v.hit=1; v.pan=pan===undefined?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,pan)); v.level=level\n    this.targets(v)\n    v.hz=v.target\n  }\n  targets(v      ) {\n    const c=this.channels[v.ch], manager=this.zone(v.ch), g=this.channels[manager], member=c!==g\n    const f=this.frequency(v.ch,v.n)\n    if(f) v.baseHz=f\n    if(f) v.target=Math.min(this.rate*.47, f*2**((c.bend*c.range+(member?g.bend*g.range:0))/12))\n    const y=c.y+(member?g.y:0), z=unit((v.poly>=0?v.poly:c.z)+(member?g.z:0))\n    const vol=c.vol*c.exp*(member?g.vol*g.exp:1)\n    if(!v.attack) {v.y=y;v.z=z;v.v=vol;v.gain=v.vel}\n    v.toY=y;v.toZ=z;v.toV=vol\n  }\n  off(v      ,lift       ) {\n    this.targets(v)\n    v.down=false; v.lift=lift; v.off=this.frame\n    v.pedal=this.channels[v.ch].damper||this.channels[this.zone(v.ch)].damper\n    // Freeze member expression on lift. A reused channel must not bend the tail.\n  }\n  midi(data                  ,pan        ,level        ) {\n    const status=data[0], c=status&15, op=status>>4, a=data[1]&127, b=data[2]&127\n    const s=this.channels[c]\n    if(op===9 && b) return this.on(c,a,b/127,pan,level)\n    if(op===8 || op===9) {\n      let old                \n      for(const v of this.voices) if(v.live&&v.down&&v.ch===c&&v.n===a&&(!old||old.start>v.start)) old=v\n      if(old) this.off(old,op===8?b/127:.5)\n    } else if(op===14) s.bend=((b<<7)+a-8192)/8192\n    else if(op===13) s.z=a/127\n    else if(op===10) {for(const v of this.voices) if(v.live&&v.down&&v.n===a&&v.ch===c) v.poly=b/127}\n    else if(op===11) {\n      if(a===74) s.y=(b-64)/64\n      if(a===2) this.breath=b/127\n      if(a===7) s.vol=b/127\n      if(a===11) s.exp=b/127\n      if(a===101) s.msb=b\n      if(a===100) s.lsb=b\n      if(a===98||a===99) s.msb=127\n      if(s.msb===0 && s.lsb===0) {\n        if(a===6) s.range=b\n        if(a===38) s.range=Math.floor(s.range)+b/100\n      }\n      if(a===6 && !s.msb && s.lsb===6 && b<=15) {\n        const other=(n       )=>b===0?n:Math.max(0,Math.min(n,14-b))\n        if(c===0) this.zones(b,other(this.upper))\n        if(c===15) this.zones(other(this.lower),b)\n      }\n      if(a===121) {this.channels[c]=channel(s.range);this.breath=-1}\n      if(a===64) s.damper=b>=64\n      if(a===64||a===121||a===120||a===123) for(const v of this.voices) {\n        if(!v.live || (c!==v.ch && c!==this.zone(v.ch))) continue\n        if(a===120) v.live=v.down=v.pedal=false\n        if(a===123 && v.down) this.off(v,.5)\n        if(v.pedal && !this.channels[v.ch].damper&&!this.channels[this.zone(v.ch)].damper) v.pedal=false\n      }\n    }\n  }\n  render(left             ,right             ,start=0,end=left.length) {\n    const rate=this.rate,p=this.p,sm=this.sm\n    left.fill(0,start,end); right.fill(0,start,end)\n    const airTo=Math.max(0,this.breath), air0=this.air\n    const glide=1-Math.exp(-3/(rate*Math.max(.0005,this.glideMs*.001)))\n    for(const v of this.voices) {\n      if(!v.live) continue\n      let y=v.toY,z=v.toZ,vol=v.toV\n      if(v.down) {this.targets(v); y=v.toY; z=v.toZ; vol=v.toV}\n      const speed=2**((v.n-60)/57)/rate\n      const d=Math.exp(-3*speed/p.decay), t=Math.exp(-3*speed/p.ring)\n      const k=Math.exp(-speed/.033), rel=Math.exp(-6*(.57+v.lift)/(rate*p.release))\n      const bend=v.glide?glide:sm\n      let air=air0,active=this.breathActive\n      for(let i=start;i<end;i++) {\n        v.hz+=(v.target-v.hz)*bend\n        v.y+=(y-v.y)*sm; v.z+=(z-v.z)*sm; v.v+=(vol-v.v)*sm; v.gain+=(v.vel-v.gain)*sm\n        air+=(airTo-air)*sm;active+=((this.breath<0?0:1)-active)*sm\n        const f=v.hz/rate, press=v.z*p.press, lift=v.y*p.slide, wind=air*p.breath\n        const energy=unit(.78*press+.76*wind)\n        const vel=1-p.velocity*(1-v.gain)\n        const open=unit(.47+.55*lift+.29*energy)\n        const key=unit((.46/f-1.3)/(p.ratio+1))\n        const bodyIndex=p.body*(.20+.66*open+.7*vel*(v.t+.48*v.hit)+.35*energy)*unit((.47/f-1)/5)\n        // Parallel phase-modulation pairs + a short struck, slightly stretched partial.\n        const core=sine(v.a+.159155*bodyIndex*sine(v.m))\n        const edge=unit(.21+.78*open+.19*energy)*p.bell\n        const index=key*edge*(.25+(1.02*vel+1.03*vel*vel)*v.t+.59*vel*v.hit+1.15*Math.max(0,lift)+.86*energy)\n        const tine=sine(v.a+.159155*index*sine(v.h))\n        const bite=unit((.46/f-2)/5)*p.strike*v.hit*vel\n        const strike=bite*(.33*sine(v.b)+.18*sine(2*v.a))\n        const body=core*.56+tine*.44+(.05+.19*open)*p.body*sine(2*v.a)*unit(.46/f-2)\n        const floor=unit(p.sustain+.56*energy+.14*Math.max(lift,0))\n        const env=v.e+(1-v.e)*floor\n        v.attack+=(1-v.attack)*this.fast\n        if(!v.down&&!v.pedal) v.gate*=rel\n        else v.gate+=(1-v.gate)*sm\n        const amp=.168*p.trim*v.level*Math.sqrt(vel)*(.33+.67*vel)*v.attack*v.gate*v.v\n        const control=(1+.54*press)*(1+p.breath*(1.36*air-.86*active))\n        const sample=(body*env+strike)*amp*control*unit(.48/f-1)\n        v.last=sample;left[i]+=sample*(1-v.pan);right[i]+=sample*(1+v.pan)\n        v.a+=f;v.a-=Math.floor(v.a)\n        v.m+=f*2;v.m-=Math.floor(v.m)\n        v.h+=f*(p.ratio+p.stretch*.071)+.47*p.stretch/rate;v.h-=Math.floor(v.h)\n        v.b+=f*(3.003+3.78*p.stretch);v.b-=Math.floor(v.b)\n        v.e*=d; v.t*=t; v.hit*=k\n        if(v.gate<.0001) {v.live=false;break}\n      }\n      if(Math.abs(v.target-v.hz)<.01) v.glide=false\n    }\n    const l=this.dl,r=this.dr,len=l.length\n    for(let i=start;i<end;i++) {\n      this.air+=(airTo-this.air)*sm;this.breathActive+=((this.breath<0?0:1)-this.breathActive)*sm\n      let a=left[i]+this.steal,b=right[i]+this.steal\n      this.steal*=.94\n      const w=this.w,ph=this.phase\n      const x=(w+len-rate*(.012+.0024*sine(ph))),y=(w+len-rate*(.015+.0027*sine(ph+.31)))\n      const ix=x|0,iy=y|0\n      const cl=l[ix%len]*(1-x+ix)+l[(ix+1)%len]*(x-ix)\n      const cr=r[iy%len]*(1-y+iy)+r[(iy+1)%len]*(y-iy)\n      this.wetL+=.31*(r[(w+len-this.tap1)%len]-this.wetL)\n      this.wetR+=.31*(l[(w+len-this.tap2)%len]-this.wetR)\n      l[w]=a+.56*this.wetL;r[w]=b+.51*this.wetR\n      const t=p.tremolo*sine(ph*11)\n      a=(a+p.shimmer*.57*cl+p.space*.77*this.wetL)*(1+.44*t)*this.volume\n      b=(b+p.shimmer*.57*cr+p.space*.77*this.wetR)*(1-.44*t)*this.volume\n      left[i]=a/Math.sqrt(1+a*a);right[i]=b/Math.sqrt(1+b*b)\n      this.w=(w+1)%len;this.phase+=.39/rate;if(this.phase>=1)this.phase--\n    }\n    this.frame+=end-start\n  }\n}\n\n// SPDX-License-Identifier: CC0-1.0\nclass ClairProcessor extends AudioWorkletProcessor {\n  constructor(options) {\n    super()\n    this.synth=new Clair(sampleRate,options.processorOptions?.voices||32)\n    this.goal=null;this.params=Object.keys(base);this.queue=[];this.pos=0;this.done=false\n    this.port.onmessage=({data:m})=>{\n      const s=this.synth\n      if(m.dispose)this.done=true\n      if(m.stop) {this.queue.length=this.pos=0;s.panic()}\n      if(m.patch) {\n        this.goal=patch(m.patch,this.goal||s.p)\n        if(!s.voices.some(v=>v.live)){s.p=this.goal;this.goal=null}\n      }\n      if(m.tuning) s.tune(m.tuning)\n      if(m.zones) s.zones(...m.zones)\n      if(m.legato!=null) s.legato=m.legato\n      if(m.glideMs!=null) s.glideMs=m.glideMs\n      if(m.volume!=null) s.volume=m.volume\n      if(m.breath!=null) s.breath=m.breath\n      if(m.events) {\n        if(this.pos){this.queue.splice(0,this.pos);this.pos=0}\n        for(const ev of m.events) this.queue.push({pan:ev.pan,level:ev.level,frame:Math.round((m.at+ev.time)*sampleRate),data:ev.data})\n        this.queue.sort((a,b)=>a.frame-b.frame)\n      }\n      if(m.midi) s.midi(m.midi)\n    }\n  }\n  process(ins,outs) {\n    if(this.done)return false\n    const [l,r]=outs[0], end=currentFrame+l.length\n    if(this.goal){\n      const a=1-Math.exp(-l.length/(sampleRate*.006))\n      let left=false\n      for(const key of this.params) {\n        const d=this.goal[key]-this.synth.p[key]\n        if(Math.abs(d)>.00001){left=true;this.synth.p[key]+=d*a}\n        else this.synth.p[key]=this.goal[key]\n      }\n      if(!left)this.goal=null\n    }\n    let pos=0\n    while(this.pos<this.queue.length && this.queue[this.pos].frame<end) {\n      const ev=this.queue[this.pos++], next=Math.max(0,ev.frame-currentFrame)\n      if(next>pos) this.synth.render(l,r,pos,next)\n      this.synth.midi(ev.data,ev.pan,ev.level);pos=next\n    }\n    if(pos<l.length) this.synth.render(l,r,pos)\n    return true\n  }\n}\nregisterProcessor('clair-ep',ClairProcessor)\n"
const running=new WeakMap()
export async function createClair(context, options={}) {
  if(!context.audioWorklet) throw Error('AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.')
  if(!running.has(context)) {
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    running.set(context,context.audioWorklet.addModule(url).catch(()=>context.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(code))).finally(()=>URL.revokeObjectURL(url)))
  }
  await running.get(context)
  const node=new AudioWorkletNode(context,'clair-ep',{numberOfInputs:0, numberOfOutputs:1,outputChannelCount:[2],
    processorOptions:{voices:options.voices||32}})
  const set=m=>node.port.postMessage(m)
  set(options)
  return {node,set,midi:data=>set({midi:data}),schedule:(events,at=context.currentTime)=>set({events,at}),
    stop:()=>set({stop:true}),dispose(){set({stop:true,dispose:true});node.disconnect();node.port.close()}}
}
