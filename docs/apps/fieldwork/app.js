var To=Object.defineProperty;var As=(t,e)=>()=>(t&&(e=t(t=0)),e);var Io=(t,e)=>{for(var n in e)To(t,n,{get:e[n],enumerable:!0})};function Qr(t,e=We){let n={...e};for(let r of Object.keys(We)){let s=t[r];typeof s=="number"&&Number.isFinite(s)&&(n[r]=Math.max(nn[r][0],Math.min(nn[r][1],s)))}return n}function Xa(t){return 440*2**((t-69)/12)}function He(t){t=(t-Math.floor(t))*4096;let e=t|0;return tn[e]+(t-e)*(tn[e+1]-tn[e])}function os(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}async function sn(t,e={}){if(!t.audioWorklet)throw Error("AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.");if(!as.has(t)){let s=URL.createObjectURL(new Blob([Zr],{type:"text/javascript"}));as.set(t,t.audioWorklet.addModule(s).catch(()=>t.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(Zr))).finally(()=>URL.revokeObjectURL(s)))}await as.get(t);let n=new AudioWorkletNode(t,"clair-ep",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{voices:e.voices||32}}),r=s=>n.port.postMessage(s);return r(e),{node:n,set:r,midi:s=>r({midi:s}),schedule:(s,o=t.currentTime)=>r({events:s,at:o}),stop:()=>r({stop:!0}),dispose(){r({stop:!0,dispose:!0}),n.disconnect(),n.port.close()}}}var We,Ge,nn,qe,tn,is,lt,Zr,as,rn=As(()=>{We={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},Ge={Clearwater:{...We},"Velvet Current":{...We,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...We,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...We,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...We,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...We,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},nn={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};qe=t=>Math.max(0,Math.min(1,t)),tn=new Float32Array(4097);for(let t=0;t<=4096;t++)tn[t]=Math.sin(t*Math.PI/2048);is=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},lt=class{rate;p={...We};voices;channels=Array.from({length:16},(e,n)=>os(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>Xa(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new is),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,r=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=r,this.panic();for(let s=0;s<16;s++)this.channels[s]=os(this.zone(s)===s?2:r)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let r=this.frequency(n.ch,n.n);r&&n.baseHz&&(n.target*=r/n.baseHz),r&&(n.baseHz=r)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,r,s,o=1){if(!this.frequency(e,n))return;let l;if(this.legato&&this.zone(e)!==e)for(let h of this.voices)h.live&&h.ch===e&&h.n!==n&&(h.down||!h.pedal&&this.frame-h.off<.032*this.rate&&h.gate>.3)&&(!l||h.start>l.start)&&(l=h);if(l){l.n=n,l.down=!0,l.off=-1,l.start=this.frame,l.pedal=!1,l.poly=-1,l.vel=r,l.glide=!0;return}let i=1/0;for(let h of this.voices){if(!h.live){l=h;break}let d=(h.down?4:h.pedal?2:0)+h.gate*(.1+h.e)*(.1+h.vel);d<i&&(i=d,l=h)}l&&(l.live&&(this.steal+=l.last),l.live=l.down=!0,l.pedal=l.glide=!1,l.ch=e,l.n=n,l.vel=r,l.poly=-1,l.start=this.frame,l.off=-1,l.a=l.m=l.h=l.b=l.attack=l.last=0,l.gate=l.e=l.t=l.hit=1,l.pan=s===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,s)),l.level=o,this.targets(l),l.hz=l.target)}targets(e){let n=this.channels[e.ch],r=this.zone(e.ch),s=this.channels[r],o=n!==s,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(o?s.bend*s.range:0))/12)));let l=n.y+(o?s.y:0),i=qe((e.poly>=0?e.poly:n.z)+(o?s.z:0)),h=n.vol*n.exp*(o?s.vol*s.exp:1);e.attack||(e.y=l,e.z=i,e.v=h,e.gain=e.vel),e.toY=l,e.toZ=i,e.toV=h}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,r){let s=e[0],o=s&15,a=s>>4,l=e[1]&127,i=e[2]&127,h=this.channels[o];if(a===9&&i)return this.on(o,l,i/127,n,r);if(a===8||a===9){let d;for(let f of this.voices)f.live&&f.down&&f.ch===o&&f.n===l&&(!d||d.start>f.start)&&(d=f);d&&this.off(d,a===8?i/127:.5)}else if(a===14)h.bend=((i<<7)+l-8192)/8192;else if(a===13)h.z=l/127;else if(a===10)for(let d of this.voices)d.live&&d.down&&d.n===l&&d.ch===o&&(d.poly=i/127);else if(a===11){if(l===74&&(h.y=(i-64)/64),l===2&&(this.breath=i/127),l===7&&(h.vol=i/127),l===11&&(h.exp=i/127),l===101&&(h.msb=i),l===100&&(h.lsb=i),(l===98||l===99)&&(h.msb=127),h.msb===0&&h.lsb===0&&(l===6&&(h.range=i),l===38&&(h.range=Math.floor(h.range)+i/100)),l===6&&!h.msb&&h.lsb===6&&i<=15){let d=f=>i===0?f:Math.max(0,Math.min(f,14-i));o===0&&this.zones(i,d(this.upper)),o===15&&this.zones(d(this.lower),i)}if(l===121&&(this.channels[o]=os(h.range),this.breath=-1),l===64&&(h.damper=i>=64),l===64||l===121||l===120||l===123)for(let d of this.voices)!d.live||o!==d.ch&&o!==this.zone(d.ch)||(l===120&&(d.live=d.down=d.pedal=!1),l===123&&d.down&&this.off(d,.5),d.pedal&&!this.channels[d.ch].damper&&!this.channels[this.zone(d.ch)].damper&&(d.pedal=!1))}}render(e,n,r=0,s=e.length){let o=this.rate,a=this.p,l=this.sm;e.fill(0,r,s),n.fill(0,r,s);let i=Math.max(0,this.breath),h=this.air,d=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let c of this.voices){if(!c.live)continue;let m=c.toY,x=c.toZ,w=c.toV;c.down&&(this.targets(c),m=c.toY,x=c.toZ,w=c.toV);let C=2**((c.n-60)/57)/o,b=Math.exp(-3*C/a.decay),S=Math.exp(-3*C/a.ring),T=Math.exp(-C/.033),M=Math.exp(-6*(.57+c.lift)/(o*a.release)),F=c.glide?d:l,B=h,I=this.breathActive;for(let q=r;q<s;q++){c.hz+=(c.target-c.hz)*F,c.y+=(m-c.y)*l,c.z+=(x-c.z)*l,c.v+=(w-c.v)*l,c.gain+=(c.vel-c.gain)*l,B+=(i-B)*l,I+=((this.breath<0?0:1)-I)*l;let V=c.hz/o,ee=c.z*a.press,Q=c.y*a.slide,R=B*a.breath,Z=qe(.78*ee+.76*R),_=1-a.velocity*(1-c.gain),te=qe(.47+.55*Q+.29*Z),N=qe((.46/V-1.3)/(a.ratio+1)),j=a.body*(.2+.66*te+.7*_*(c.t+.48*c.hit)+.35*Z)*qe((.47/V-1)/5),z=He(c.a+.159155*j*He(c.m)),v=qe(.21+.78*te+.19*Z)*a.bell,$=N*v*(.25+(1.02*_+1.03*_*_)*c.t+.59*_*c.hit+1.15*Math.max(0,Q)+.86*Z),L=He(c.a+.159155*$*He(c.h)),H=qe((.46/V-2)/5)*a.strike*c.hit*_*(.33*He(c.b)+.18*He(2*c.a)),G=z*.56+L*.44+(.05+.19*te)*a.body*He(2*c.a)*qe(.46/V-2),be=qe(a.sustain+.56*Z+.14*Math.max(Q,0)),O=c.e+(1-c.e)*be;c.attack+=(1-c.attack)*this.fast,!c.down&&!c.pedal?c.gate*=M:c.gate+=(1-c.gate)*l;let U=.168*a.trim*c.level*Math.sqrt(_)*(.33+.67*_)*c.attack*c.gate*c.v,re=(1+.54*ee)*(1+a.breath*(1.36*B-.86*I)),de=(G*O+H)*U*re*qe(.48/V-1);if(c.last=de,e[q]+=de*(1-c.pan),n[q]+=de*(1+c.pan),c.a+=V,c.a-=Math.floor(c.a),c.m+=V*2,c.m-=Math.floor(c.m),c.h+=V*(a.ratio+a.stretch*.071)+.47*a.stretch/o,c.h-=Math.floor(c.h),c.b+=V*(3.003+3.78*a.stretch),c.b-=Math.floor(c.b),c.e*=b,c.t*=S,c.hit*=T,c.gate<1e-4){c.live=!1;break}}Math.abs(c.target-c.hz)<.01&&(c.glide=!1)}let f=this.dl,p=this.dr,u=f.length;for(let c=r;c<s;c++){this.air+=(i-this.air)*l,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*l;let m=e[c]+this.steal,x=n[c]+this.steal;this.steal*=.94;let w=this.w,C=this.phase,b=w+u-o*(.012+.0024*He(C)),S=w+u-o*(.015+.0027*He(C+.31)),T=b|0,M=S|0,F=f[T%u]*(1-b+T)+f[(T+1)%u]*(b-T),B=p[M%u]*(1-S+M)+p[(M+1)%u]*(S-M);this.wetL+=.31*(p[(w+u-this.tap1)%u]-this.wetL),this.wetR+=.31*(f[(w+u-this.tap2)%u]-this.wetR),f[w]=m+.56*this.wetL,p[w]=x+.51*this.wetR;let I=a.tremolo*He(C*11);m=(m+a.shimmer*.57*F+a.space*.77*this.wetL)*(1+.44*I)*this.volume,x=(x+a.shimmer*.57*B+a.space*.77*this.wetR)*(1-.44*I)*this.volume,e[c]=m/Math.sqrt(1+m*m),n[c]=x/Math.sqrt(1+x*x),this.w=(w+1)%u,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=s-r}},Zr=`// SPDX-License-Identifier: CC0-1.0
// Clair EP | all channels here are zero-based. Time is measured in samples.
const base = {
  body: .49, bell: .61, ratio: 14, stretch: .18, strike: .52, decay: 3.1,
  ring: .55, release: .34, shimmer: .32, space: .19, tremolo: .08,
  sustain: .06, slide: .8, press: .7, breath: .5, velocity: .75, trim: 1
}
                               
const bank                       = {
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
const limits                                      = {
  body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],
  ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],
  sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]
}
function patch(src               , from=base) {
  const p={...from}
  for (const k of Object.keys(base)                   ) {
    const v=src[k]
    if(typeof v==='number' && Number.isFinite(v)) p[k]=Math.max(limits[k][0], Math.min(limits[k][1],v))
  }
  return p
}
function equal(n       ) { return 440*2**((n-69)/12) }
function just(root=60) {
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
class Clair {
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
      throw Error('Expected 128 or 16 \xD7 128 non-negative Hz values')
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
`,as=new WeakMap});var go={};Io(go,{bank:()=>Ge,breathEvents:()=>gs,clairEvents:()=>ms,createClair:()=>sn,playClair:()=>wi,renderClair:()=>Si,sounds:()=>Ai});function ms(t){let e=[],n=[],r=0;for(let s of[...t].sort((o,a)=>o.t-a.t)){let o=Math.max(0,s.t),a=Math.max(o+.005,s.end),l=n.findIndex(m=>m<=o+1e-8);l<0&&(l=n.length),n[l]=a;let i=1+l%15,h=e[Math.floor(l/15)]??=[],d=ht(s.n,0,127),f=s.n-d+(s.cents??0)/100,p=(m,...x)=>h.push({time:m,data:x}),u=m=>{p(m,224+i,...yi(f+us(s.bend,m,0))),p(m,176+i,74,ht(us(s.slide,m,.5)*127,0,127)),p(m,208+i,ht(us(s.press,m,0)*127,0,127))};u(o),h.push({time:o,data:[144+i,d,ht(s.vel??96,1,127)],pan:s.pan,level:s.level??1});let c=new Set;for(let m of[s.bend,s.press,s.slide])for(let x of m||[])x.t>o&&x.t<a&&c.add(x.t);for(let m of[...c].sort((x,w)=>x-w))u(m);p(a,128+i,d,64),r=Math.max(r,a)}for(let s of e)s.sort((o,a)=>o.time-a.time);return{groups:e,duration:r}}function gs(t){return(t||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,ht(e.v,0,127)]}))}async function wi(t,e,{patch:n=Ge.Clearwater,when:r,breath:s,destination:o=t.destination,gain:a=1}={}){let{groups:l,duration:i}=ms(e),h=r??t.currentTime+.06,d=await Promise.all(l.map(()=>sn(t,{patch:n}))),f=t.createGain();f.gain.value=a,f.connect(o);let p=Math.max(h,t.currentTime+.005),u=gs(s);d.forEach((b,S)=>{b.node.connect(f),b.schedule([...l[S],...u].sort((T,M)=>T.time-M.time),p)});let c=!1,m=0,x,w=new Promise(b=>{x=b}),C=()=>{if(!c){c=!0,clearTimeout(m);for(let b of d)b.dispose();f.disconnect(),x()}};return m=setTimeout(C,(p-t.currentTime+i+(n.release??.4)+.4)*1e3),{stop:C,done:w,start:p}}async function Mi(t,e,n,r,s){let o=new lt(n,32);o.p=Qr(e,o.p);let a=r.length,l=t.map(f=>({...f,frame:Math.round(f.time*n)})).sort((f,p)=>f.frame-p.frame),i=new Float32Array(128),h=new Float32Array(128),d=0;for(let f=0,p=0;f<a;f+=128,p++){let u=Math.min(128,a-f),c=f+u;i.fill(0),h.fill(0);let m=0;for(;d<l.length&&l[d].frame<c;){let x=l[d++],w=Math.max(0,x.frame-f);w>m&&o.render(i,h,m,w),o.midi(x.data,x.pan,x.level),m=w}m<u&&o.render(i,h,m,u);for(let x=0;x<u;x++)r[f+x]+=i[x],s[f+x]+=h[x];p%1500===1499&&await ki()}}async function Si(t,{patch:e=Ge.Clearwater,sampleRate:n=44100,channels:r=1,tail:s=1.5,length:o,breath:a,gain:l=1,also:i}={}){let{groups:h,duration:d}=ms(t),f=o??d+s,p=Math.max(1,Math.ceil(n*f)),u=new Float32Array(p),c=new Float32Array(p),m=gs(a);for(let S of h)await Mi([...S,...m],e,n,u,c);let x=new OfflineAudioContext(r,p,n),w=x.createBuffer(2,p,n);w.getChannelData(0).set(u),w.getChannelData(1).set(c);let C=x.createBufferSource();C.buffer=w;let b=x.createGain();return b.gain.value=l,C.connect(b),b.connect(x.destination),C.start(0),i&&await i(x,x.destination),x.startRendering()}var xi,ht,yi,us,ki,Ai,bo=As(()=>{rn();rn();xi=48,ht=(t,e,n)=>Math.min(n,Math.max(e,Math.round(t))),yi=t=>{let e=ht(8192+8192*t/xi,0,16383);return[e&127,e>>7]},us=(t,e,n)=>{if(!t||!t.length)return n;let r=t[0].v;for(let s of t){if(s.t>e+1e-9)break;r=s.v}return r};ki=()=>new Promise(t=>setTimeout(t,0));Ai=Object.keys(Ge)});var Ae=t=>20*Math.log10(Math.max(t,1e-9));var Te=t=>69+12*Math.log2(t/440),Cs=new Map;function Oo(t){let e=Cs.get(t);if(!e){e=new Float32Array(t);for(let n=0;n<t;n++)e[n]=.5-.5*Math.cos(2*Math.PI*n/t);Cs.set(t,e)}return e}function Lt(t,e){let n=t.length;for(let r=1,s=0;r<n;r++){let o=n>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let a=t[r];t[r]=t[s],t[s]=a,a=e[r],e[r]=e[s],e[s]=a}}for(let r=2;r<=n;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),a=Math.sin(s);for(let l=0;l<n;l+=r){let i=1,h=0;for(let d=0;d<r/2;d++){let f=l+d,p=f+r/2,u=t[p]*i-e[p]*h,c=t[p]*h+e[p]*i;t[p]=t[f]-u,e[p]=e[f]-c,t[f]+=u,e[f]+=c;let m=i*o-h*a;h=i*a+h*o,i=m}}}}function Ft(t,e,n){let r=Oo(n),s=new Float64Array(n),o=new Float64Array(n),a=0;for(let i=0;i<n;i++){let h=e+i;s[i]=(h>=0&&h<t.length?t[h]:0)*r[i],a+=r[i]}Lt(s,o);let l=new Float32Array(n/2+1);for(let i=0;i<=n/2;i++)l[i]=2*Math.hypot(s[i],o[i])/a;return l}function $s(t,e,n,r,{fMin:s=40,fMax:o=2e3,threshold:a=.15}={}){let l=n>>1,i=Math.min(l-1,Math.floor(r/s)),h=Math.max(2,Math.floor(r/o)),d=1;for(;d<n*2;)d<<=1;let f=new Float64Array(d),p=new Float64Array(d),u=new Float64Array(d),c=new Float64Array(d),m=new Float64Array(n);for(let M=0;M<n;M++){let F=e+M;m[M]=F>=0&&F<t.length?t[F]:0}for(let M=0;M<l;M++)f[M]=m[M];for(let M=0;M<n;M++)u[M]=m[M];Lt(f,p),Lt(u,c);for(let M=0;M<d;M++){let F=f[M]*u[M]+p[M]*c[M],B=f[M]*c[M]-p[M]*u[M];f[M]=F,p[M]=-B}Lt(f,p);let x=new Float64Array(n+1);for(let M=0;M<n;M++)x[M+1]=x[M]+m[M]*m[M];let w=new Float64Array(i+1);for(let M=1;M<=i;M++){let F=f[M]/d;w[M]=Math.max(0,x[l]+(x[l+M]-x[M])-2*F)}let C=new Float64Array(i+1);C[0]=1;let b=0;for(let M=1;M<=i;M++)b+=w[M],C[M]=b>0?w[M]*M/b:1;let S=-1;for(let M=h;M<=i;M++)if(C[M]<a){for(;M+1<=i&&C[M+1]<C[M];)M++;S=M;break}if(S<0){let M=h;for(let F=h;F<=i;F++)C[F]<C[M]&&(M=F);return{f0:0,clarity:Math.max(0,1-C[M])}}let T=S;if(S>1&&S<i){let M=C[S-1],F=C[S],B=C[S+1],I=M-2*F+B;I!==0&&(T=S+.5*(M-B)/I)}return{f0:r/T,clarity:Math.max(0,1-C[S])}}function fe(t){if(!t.length)return NaN;let e=[...t].sort((r,s)=>r-s),n=e.length>>1;return e.length&1?e[n]:(e[n-1]+e[n])/2}function Ze(t,e){let n=t.length;if(n<2)return{slope:0,intercept:n?e[0]:0,r2:0};let r=0,s=0,o=0,a=0,l=0;for(let u=0;u<n;u++)r+=t[u],s+=e[u],o+=t[u]*t[u],a+=t[u]*e[u],l+=e[u]*e[u];let i=n*o-r*r;if(i===0)return{slope:0,intercept:s/n,r2:0};let h=(n*a-r*s)/i,d=(s-h*r)/n,f=n*l-s*s,p=f>0?(n*a-r*s)**2/(i*f):0;return{slope:h,intercept:d,r2:p}}function gt(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var ge=40,ce=[125,250,500,1e3,2e3,4e3,8e3,16e3],zs=t=>{let e=1;for(;e<t;)e<<=1;return e};function un(t,e,{hopSeconds:n=.005,fMin:r=40,fMax:s=2200,inharmonicity:o=0}={}){let a=Math.max(16,Math.round(e*n)),l=zs(e*.046),i=zs(e*.085),h=[],d=0;for(let u=0;u<t.length;u++)d=Math.max(d,Math.abs(t[u]));for(let u=0;u<t.length;u+=a){let c=Math.round(e*.01),m=0,x=0;for(let b=Math.max(0,u-c);b<Math.min(t.length,u+c);b++)m+=t[b]*t[b],x++;let w=Math.sqrt(m/Math.max(1,x)),C=$s(t,u-l/2,l,e,{fMin:r,fMax:s});h.push({t:u/e,db:Ae(w),f0:C.f0,clarity:C.clarity,harm:null,harmHz:null,noise:null,centroid:0})}let f=Math.max(...h.map(u=>u.db)),p=Math.max(f-50,-80);for(let u of h)u.voiced=u.f0>0&&u.clarity>.7&&u.db>p;Lo(h);for(let u=0;u<h.length;u++){let c=h[u],m=Ft(t,Math.round(c.t*e)-i/2,i);Object.assign(c,Fo(m,e,i,c.voiced?c.f0:0,o))}return{sampleRate:e,hop:a,hopSeconds:a/e,frames:h,peakDb:Ae(d),topDb:f,floorDb:p,seconds:t.length/e}}function Lo(t){let e=t.map(n=>n.voiced?n.f0:0);for(let n=0;n<t.length;n++){if(!t[n].voiced)continue;let r=[];for(let a=n-2;a<=n+2;a++)a>=0&&a<t.length&&e[a]>0&&r.push(e[a]);let s=fe(r),o=e[n];Math.abs(Math.log2(o/s)-1)<.05?o/=2:Math.abs(Math.log2(o/s)+1)<.05&&(o*=2),t[n].f0=Math.abs(Te(o)-Te(s))>.5?s:o}}function Fo(t,e,n,r,s=0){let o=e/n,a=e/2,l=new Float32Array(ge).fill(-120),i=new Float32Array(ge),h=new Uint8Array(t.length);if(r>0)for(let u=1;u<=ge;u++){let c=u*r*Math.sqrt(1+s*u*u);if(c>Math.min(a*.95,18e3))break;let m=Math.min(.45*r,Math.max(2.5*o,.03*c)),x=Math.max(1,Math.floor((c-m)/o)),w=Math.min(t.length-2,Math.ceil((c+m)/o)),C=x;for(let B=x;B<=w;B++)t[B]>t[C]&&(C=B);let b=Ae(t[C-1]),S=Ae(t[C]),T=Ae(t[C+1]),M=b-2*S+T,F=M!==0?Math.max(-.5,Math.min(.5,.5*(b-T)/M)):0;l[u-1]=S-.25*(b-T)*F,i[u-1]=(C+F)*o;for(let B=Math.max(0,C-3);B<=Math.min(t.length-1,C+3);B++)h[B]=1}let d=new Float32Array(ce.length).fill(-120);ce.forEach((u,c)=>{let m=Math.max(1,Math.floor(u/Math.SQRT2/o)),x=Math.min(t.length-1,Math.floor(u*Math.SQRT2/o));if(x<=m)return;let w=0,C=0;for(let S=m;S<=x;S++)h[S]||(w+=t[S]*t[S],C++);if(C===0)return;let b=x-m+1;d[c]=Ae(Math.sqrt(w*b/C/3))});let f=0,p=0;for(let u=1;u<t.length;u++)f+=u*o*t[u],p+=t[u];return{harm:l,harmHz:i,noise:d,centroid:p>0?f/p:0}}function mn(t,{minSeconds:e=.06,splitCents:n=60,reattackDb:r=6}={}){let{frames:s,hopSeconds:o}=t,a=Math.max(3,Math.round(e/o)),l=Math.max(t.topDb-40,-70),i=[],h=0;for(;h<s.length;){if(s[h].db<=l){h++;continue}let d=h;for(;d<s.length&&s[d].db>l-6;)d++;let f=h,p=!1,u=Math.round(.02/o);for(let m=h+a;m<d-a;m++){let x=Es(s,Math.max(f,m-3*u),m),w=Es(s,m,Math.min(d,m+3*u)),C=x!==null&&w!==null&&Math.abs(w-x)*100>n&&Po(s,m,u,w),S=s[m].db-Math.min(...s.slice(Math.max(f,m-u),m).map(T=>T.db))>r&&m-f>a*2;(C||S)&&(i.push(fn(s,f,m,p,o)),p=C&&!S,f=m,m+=a)}d-f>=a&&i.push(fn(s,f,d,p,o));let c=i.findIndex(m=>m.start===h);if(c>=0&&c+1<i.length&&i[c].t1-i[c].t0<.12&&i[c+1].legatoIn){let m=fn(s,h,i[c+1].end,!1,o);m.pitch=i[c+1].pitch,i.splice(c,2,m)}h=d}return i}function Es(t,e,n){let r=[];for(let s=e;s<n;s++)t[s].voiced&&r.push(Te(t[s].f0));return r.length>=Math.max(2,(n-e)/3)?fe(r):null}function Po(t,e,n,r){let s=0,o=0;for(let a=e;a<Math.min(t.length,e+2*n);a++)t[a].voiced&&(o++,Math.abs(Te(t[a].f0)-r)<.35&&s++);return o>0&&s/o>.7}function fn(t,e,n,r,s){let o=[],a=-120;for(let i=e;i<n;i++)t[i].voiced&&o.push(Te(t[i].f0)),a=Math.max(a,t[i].db);let l=o.length>=(n-e)*.3?fe(o):null;return{start:e,end:n,t0:t[e].t,t1:t[n-1].t+s,pitch:l,legatoIn:r,peakDb:a}}var No="fieldwork-study",Do=1,Bo={ppp:16,pp:33,p:49,mp:64,mf:80,f:96,ff:112,fff:127};function Ro(t={}){if(typeof t.velocity=="number")return t.velocity;let e=String(t.dynamic??"").toLowerCase();return Bo[e]??null}function Nt(t,e,n={}){let r=un(t,e,n.analysis??{}),s=mn(r),o=jo(r,s);return o>5e-5&&(r=un(t,e,{...n.analysis??{},inharmonicity:o}),s=mn(r)),r.inharmonicity=o,{analysis:r,notes:s,meta:n,samples:t,sampleRate:e}}function jo(t,e){let n=[];for(let s of e){if(s.pitch===null)continue;let o=0,a=0;for(let l=s.start;l<s.end;l++){let i=t.frames[l];if(!i.voiced||!(i.harmHz[0]>0))continue;let h=i.harmHz[0],d=i.harm[0];for(let f=3;f<=ge;f++){let p=i.harmHz[f-1];if(!(p>0)||i.harm[f-1]<d-50)continue;let u=(p/(f*h))**2-1,c=f*f;Math.abs(u)>.3||(o+=c*u,a+=c*c)}}a>0&&n.push(o/a)}let r=n.length?fe(n):0;return r>1e-5?Math.min(r,.01):0}function gn(t,e=16){let n=[],r=[],s=Math.max(...t.slice(0,e));for(let o=1;o<=e;o++){let a=t[o-1];a<=s-70||(n.push(Math.log2(o)),r.push(a))}return n.length>=3?Ze(n,r).slope:NaN}var qo=t=>{let e=0;for(let n of t)n>-110&&(e+=(10**(n/20))**2/2);return Ae(Math.sqrt(e))};function Ho(t,e){let{frames:n,hopSeconds:r}=t,s=n.slice(e.start,e.end),o=s.map(O=>O.db),a=Math.max(...o),l=Math.max(2,Math.round(.02/r)),i=0;for(;i<o.length-1&&!(o[i]>=a-3&&o[Math.min(o.length-1,i+l)]-o[i]<1.5);)i++;let h=i;for(let O=i;O<Math.min(o.length,i+Math.round(.1/r));O++)o[O]>o[h]&&(h=O);let d=o[h],f=0;for(;f<h&&o[f]<d-30;)f++;let p=f;for(;p<h&&o[p]<d-1;)p++;let u=Math.max(.002,(p-f)*r),c=h+1,m=o.length-1,x=fe(o.slice(Math.floor(o.length*.5),Math.floor(o.length*.8)));for(;m>c&&o[m]<x-6;)m--;let w=[];for(let O=c;O<=m;O++)w.push(O);let C=Ze(w.map(O=>O*r),w.map(O=>o[O])),b=w.length*r>.15&&C.slope<-6&&C.r2>.6,S,T,M=null;if(b)M=Math.min(30,-60/C.slope),S=M/6.9,T=0;else{let O=w.length?fe(w.map(re=>o[re])):d;T=Math.min(1,10**((O-d)/20));let U=c;for(;U<m&&o[U]>O+1;)U++;S=Math.max(.005,(U-h)*r)}let F=o.slice(m),B=.12;if(F.length>3){let O=Ze(F.map((U,re)=>re*r),F);O.slope<-10&&(B=Math.min(4,Math.max(.01,-30/O.slope/2.3)))}let I=(O,U)=>s.slice(Math.max(0,O),Math.max(Math.max(0,O)+1,U)).filter(re=>re.voiced),q=I(c+Math.round((m-c)*.2),c+Math.round((m-c)*.7)),V=I(f,Math.max(p+1,f+Math.round(.03/r))),ee=O=>{let U=new Float32Array(ge).fill(-120);if(!O.length)return U;for(let re=0;re<ge;re++)U[re]=fe(O.map(de=>de.harm[re]));return U},Q=O=>ce.map((U,re)=>O.length?fe(O.map(de=>de.noise[re])):-120),R=ee(q.length?q:s.filter(O=>O.voiced)),Z=ee(V.length?V:q),_=qo(R),te=O=>Array.from(O,U=>U>-110?U-_:-120),N=Q(q.length?q:s).map(O=>O-_),j=Q(s.slice(f,Math.max(p+1,f+2))).map(O=>O-_),z=null;if(b){z=[];for(let O=0;O<ge;O++){let U=[],re=[];for(let de of w){let pe=s[de].harm[O];s[de].voiced&&pe>-100&&(U.push(de*r),re.push(pe))}z.push(U.length>4?Math.min(0,Ze(U,re).slope):null)}}let v=e.pitch,$=s.map(O=>O.voiced&&v!==null?(Te(O.f0)-v)*100:null),L=Vo($.slice(c,m),r),D=$.findIndex(O=>O!==null),H=0,G=0;if(!e.legatoIn&&D>=0){H=fe($.slice(D,D+3).filter(U=>U!==null));let O=D;for(;O<$.length&&($[O]===null||Math.abs($[O])>15);)O++;G=(O-D)*r}let be=[];for(let O of s){if(!O.voiced)continue;let U=gn(Array.from(O.harm));Number.isFinite(U)&&be.push([O.db,U])}return{pitch:v,t0:e.t0,seconds:e.t1-e.t0,legatoIn:e.legatoIn,peakDb:d,envelope:{attack:u,decay:S,sustain:T,release:B,t60:M},kind:b?"struck":"sustained",harm:te(R),attackDelta:te(Z).map((O,U)=>O>-110&&R[U]>-110?O-(R[U]-_):0),noise:N,noiseAttack:j,harmDecay:z,vibrato:L,scoop:{cents:H||0,seconds:G},tiltPairs:be}}function Vo(t,e){let n=t.map(p=>p===null?0:p),r=n.length;if(r*e<.4)return{rate:0,depth:0,delay:0};let s=Math.max(3,Math.round(.3/e)),o=new Float64Array(r);for(let p=0;p<r;p++){let u=0,c=0;for(let m=Math.max(0,p-(s>>1));m<Math.min(r,p+(s>>1)+1);m++)u+=n[m],c++;o[p]=n[p]-u/c}let a=0,l=0;for(let p=1;p<r;p++)o[p-1]<0!=o[p]<0&&a++,l+=o[p]*o[p];let i=a/2/(r*e),h=Math.sqrt(2*l/r);if(i<3||i>9||h<6)return{rate:0,depth:0,delay:0};let d=Math.max(2,Math.round(.2/e)),f=0;for(let p=d;p<r;p++){let u=0;for(let c=p-d;c<p;c++)u+=o[c]*o[c];if(Math.sqrt(2*u/d)>h/2){f=(p-d)*e;break}}return{rate:i,depth:h,delay:f}}function _o(t,e,n){if(e.pitch===null||n.pitch===null)return null;let{frames:r,hopSeconds:s}=t,o=n.start,a=n.start;for(let l=n.start;l>e.start;l--){let i=r[l];if(i.voiced&&Math.abs(Te(i.f0)-e.pitch)<.2){o=l;break}}for(let l=n.start;l<n.end;l++){let i=r[l];if(i.voiced&&Math.abs(Te(i.f0)-n.pitch)<.2){a=l;break}}return Math.max(0,(a-o)*s)}var bn=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:NaN,Pt=t=>t[0].map((e,n)=>bn(t.map(r=>r[n]).filter(r=>r!==null&&r>-110))||-120);function rt(t,{name:e="Study"}={}){let n=[],r=[];for(let b of t){let S=typeof b.meta.note=="number"?b.meta.note:null,T=b.notes.filter(M=>M.pitch!==null&&M.t1-M.t0>=.1&&(S===null||Math.abs(M.pitch-S)<.8));for(let M=0;M<T.length;M++){let F=Ho(b.analysis,T[M]);if(F.velocity=Ro(b.meta),F.articulation=b.meta.articulation??null,F.weight=Uo(b.meta),n.push(F),T[M].legatoIn&&M>0){let B=_o(b.analysis,T[M-1],T[M]);B!==null&&r.push(B)}}}if(!n.length)throw new Error("no pitched notes long enough to learn from (at least 0.1 s each)");let s=Math.max(...n.map(b=>b.peakDb));for(let b of n)b.velocity===null&&(b.velocity=Math.max(20,Math.min(127,112+(b.peakDb-s)*2)));let o=new Map;for(let b of n){let S=Math.round(b.pitch);o.has(S)||o.set(S,[]),o.get(S).push(b)}let a=[...o.entries()].sort((b,S)=>b[0]-S[0]).map(([b,S])=>{let T=S.filter(I=>!I.legatoIn&&I.seconds>=.25&&I.articulation!=="swell"&&I.articulation!=="staccato"),M=T.length?T:S,F=I=>fe(M.map(q=>q.envelope[I])),B=M.map(I=>I.harmDecay).filter(Boolean);return{note:b,pitch:fe(M.map(I=>I.pitch)),notes:T.length,velocity:fe(M.map(I=>I.velocity)),levelDb:fe(M.map(I=>I.peakDb)),kind:M.filter(I=>I.kind==="struck").length*2>M.length?"struck":"sustained",envelope:{attack:F("attack"),decay:F("decay"),sustain:F("sustain"),release:F("release")},harm:bt(Pt(M.map(I=>I.harm)),1),attackDelta:bt(Pt(M.map(I=>I.attackDelta.map(q=>q===0?null:q))).map(I=>I===-120?0:I),1),noise:bt(Pt(M.map(I=>I.noise)),1),noiseAttack:bt(Pt(M.map(I=>I.noiseAttack)),1),harmDecay:B.length?bt(B[0].map((I,q)=>bn(B.map(V=>V[q]).filter(V=>V!==null))||0),2):null}}),l=n.flatMap(b=>b.tiltPairs),i=Ze(l.map(b=>b[0]),l.map(b=>b[1])),h=n.map(b=>b.vibrato).filter(b=>b.rate>0),d=n.filter(b=>!b.legatoIn).map(b=>b.scoop),f=n.map(b=>b.velocity),p=n.map(b=>b.peakDb),u=Ze(f,p),c=Ze(f,n.map(b=>Math.log(b.envelope.attack))),m=fe(t.map(b=>b.analysis.inharmonicity??0)),x=n.filter(b=>!b.legatoIn&&b.seconds>=.4&&b.articulation!=="swell"),w=(x.length?x:n).filter(b=>b.kind==="struck").length/(x.length||n.length);return{format:No,formatVersion:Do,name:e,kind:w>.5?"struck":"sustained",range:{low:a[0].note,high:a[a.length-1].note},heard:{notes:n.length,sources:t.length,seconds:Pe(Wo(t.map(b=>b.analysis.seconds)))},zones:a,brightness:{perDb:Number.isFinite(i.slope)&&l.length>20&&i.r2>.05?Pe(i.slope*100)/100:0,fit:Pe(i.r2*100)/100},inharmonicity:m,vibrato:h.length?{rate:Pe(fe(h.map(b=>b.rate))),depth:Pe(fe(h.map(b=>b.depth))),delay:Pe(fe(h.map(b=>b.delay))*100)/100}:{rate:0,depth:0,delay:0},scoop:d.length?{cents:Pe(fe(d.map(b=>b.cents))),seconds:Pe(fe(d.map(b=>b.seconds))*1e3)/1e3}:{cents:0,seconds:0},glide:r.length?Pe(fe(r)*1e3)/1e3:.06,dynamics:{dbPerVelocity:u.r2>.3&&u.slope>0?Pe(u.slope*1e3)/1e3:.3,attackPerVelocity:c.r2>.3?Math.round(c.slope*1e4)/1e4:0},controls:{brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},learnedFrom:t.map(b=>({id:b.meta.id??null,title:b.meta.title??null,licence:b.meta.licence??null,route:b.meta.route??null})),credits:[...new Set(t.map(b=>[b.meta.sourceName,b.meta.credit].filter(Boolean).join(": ")).filter(Boolean))]}}function Uo(t={}){let e=(t.ratings??[]).filter(n=>n.on==="sound"||n.on==="overall");return e.length?bn(e.map(n=>n.value))/3:1}var Wo=t=>t.reduce((e,n)=>e+n,0),Pe=t=>Math.round(t*10)/10,bt=(t,e)=>t.map(n=>Math.round(n*10**e)/10**e);function Dt(t,e){let n=t.zones;if(e<=n[0].pitch)return[[n[0],1]];if(e>=n[n.length-1].pitch)return[[n[n.length-1],1]];let r=0;for(;n[r+1].pitch<e;)r++;let s=(e-n[r].pitch)/(n[r+1].pitch-n[r].pitch);return[[n[r],1-s],[n[r+1],s]]}function ot(t){let e=t.zones,n=(e.length-1)/2,r=0;for(let s=1;s<e.length;s++)(e[s].notes>e[r].notes||e[s].notes===e[r].notes&&Math.abs(s-n)<Math.abs(r-n))&&(r=s);return e[r]}function Ts(t,e=7){let n=gt(e),r=[];for(let s=0;s+1<t.length;s++){let o=t[s],a=t[s+1],l=Math.sqrt(1/o),i=new Float64Array(o*a),h=new Float64Array(a);for(let d=0;d<i.length;d++)i[d]=(n()*2-1)*l*1.7;r.push({nIn:o,nOut:a,w:i,b:h})}return{sizes:[...t],layers:r}}function vn(t,e,n=null){let r=Float64Array.from(e);return n&&n.push(r),t.layers.forEach((s,o)=>{let a=new Float64Array(s.nOut);for(let l=0;l<s.nOut;l++){let i=s.b[l],h=l*s.nIn;for(let d=0;d<s.nIn;d++)i+=s.w[h+d]*r[d];a[l]=o<t.layers.length-1?Math.tanh(i):i}r=a,n&&n.push(r)}),r}function Is(t,e,{epochs:n=30,batch:r=64,rate:s=.003,seed:o=11,onEpoch:a=null}={}){let l=gt(o),i=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),h=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),d=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),f=e.map((w,C)=>C),p=[],u=0,c=.9,m=.999,x=1e-8;for(let w=0;w<n;w++){for(let S=f.length-1;S>0;S--){let T=Math.floor(l()*(S+1));[f[S],f[T]]=[f[T],f[S]]}let C=0,b=0;for(let S=0;S<f.length;S+=r){for(let I of d)I.w.fill(0),I.b.fill(0);let T=Math.min(f.length,S+r),M=0;for(let I=S;I<T;I++){let q=e[f[I]],V=[],ee=vn(t,q.x,V),Q=q.weight??1,R=new Float64Array(ee.length);for(let Z=0;Z<ee.length;Z++){if(q.mask&&!q.mask[Z])continue;let _=ee[Z]-q.y[Z];R[Z]=2*_*Q,C+=_*_*Q,b++}M++;for(let Z=t.layers.length-1;Z>=0;Z--){let _=t.layers[Z],te=V[Z],N=d[Z],j=Z>0?new Float64Array(_.nIn):null;for(let z=0;z<_.nOut;z++){let v=R[z];if(v===0)continue;N.b[z]+=v;let $=z*_.nIn;for(let L=0;L<_.nIn;L++)N.w[$+L]+=v*te[L],j&&(j[L]+=v*_.w[$+L])}if(j){let z=V[Z];for(let v=0;v<j.length;v++)j[v]*=1-z[v]*z[v];R=j}}}u++;let F=1-c**u,B=1-m**u;t.layers.forEach((I,q)=>{for(let V of["w","b"]){let ee=I[V],Q=i[q][V],R=h[q][V],Z=d[q][V];for(let _=0;_<ee.length;_++){let te=Z[_]/M;Q[_]=c*Q[_]+(1-c)*te,R[_]=m*R[_]+(1-m)*te*te,ee[_]-=s*(Q[_]/F)/(Math.sqrt(R[_]/B)+x)}}})}p.push(b?C/b:0),a?.(w,p[w])}return p}function Os(t){let e=n=>Number(n.toPrecision(5));return{sizes:t.sizes,layers:t.layers.map(n=>({w:Array.from(n.w,e),b:Array.from(n.b,e)}))}}function Ls(t){return{sizes:t.sizes,layers:t.layers.map((e,n)=>({nIn:t.sizes[n],nOut:t.sizes[n+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}var Fs=t=>t.layers.reduce((e,n)=>e+n.w.length+n.b.length,0);function Ps({low:t=36,high:e=84,step:n=12,velocities:r=[40,80,120],held:s=1.2,gap:o=.6,legato:a=!0,swell:l=!0}={}){let i=[],h=[],d=.2;for(let u=t;u<=e;u+=n)for(let c of r)i.push({t:d,end:d+s,n:u,vel:c}),h.push({label:`note ${u} at velocity ${c}`,kind:"note",n:u,vel:c,t0:d,t1:d+s+o}),d+=s+o;let f=Math.round((t+e)/2/12)*12,p=d;for(let u=0;u<4;u++)i.push({t:d,end:d+.12,n:f+[0,4,7,12][u],vel:96}),d+=.3;if(h.push({label:"staccato",kind:"staccato",t0:p,t1:d+o}),d+=o,a){let u=d,c=[f,f+2,f+4,f+7,f+4,f];c.forEach((m,x)=>{i.push({t:d,end:d+.5+(x<c.length-1?.08:0),n:m,vel:90}),d+=.5}),h.push({label:"legato line",kind:"legato",t0:u,t1:d+o}),d+=.4+o}if(l){let u=[];for(let c=0;c<=20;c++)u.push({t:c*.15,v:.15+.85*Math.sin(Math.PI*c/20)});i.push({t:d,end:d+3,n:f,vel:90,press:u}),h.push({label:"swell",kind:"swell",n:f,t0:d,t1:d+3+o}),d+=3+o}return{notes:i,passages:h,seconds:d+1}}function Ns(t,e,n){return n.map(r=>({passage:r,samples:t.slice(Math.round(r.t0*e),Math.min(t.length,Math.round(r.t1*e)))}))}function Ds(t,e,n,r={}){let s=[];for(let{passage:o,samples:a}of Ns(t,e,n.passages)){if(a.length<e*.1)continue;let l={...r,articulation:o.kind};o.kind==="note"&&(l.note=o.n,l.velocity=o.vel),o.kind==="swell"&&(l.note=o.n),s.push(Nt(a,e,l))}return{study:rt(s,{name:r.name??r.title??"Study"}),sources:s}}var at=(t,e=1)=>Math.round(t*10**e)/10**e;function xn(t,{item:e=null,hz:n=100}={}){let{analysis:r,notes:s,meta:o}=t,a=Math.max(1,Math.round(1/n/r.hopSeconds)),l=[];for(let i of s){if(i.pitch===null||i.t1-i.t0<.1||typeof o.note=="number"&&Math.abs(i.pitch-o.note)>.8)continue;let h=[],d=[],f=[],p=[];for(let u=i.start;u<i.end;u+=a){let c=r.frames[u];h.push(c.voiced?at(Te(c.f0),2):null),d.push(at(c.db)),f.push(Array.from(c.harm,m=>m>-110?at(m-c.db):null)),p.push(Array.from(c.noise,m=>m>-110?at(m-c.db):null))}l.push({format:"fieldwork-note-features",formatVersion:1,item:e?{id:e.id,title:e.title,licence:e.licence,route:e.route,weight:o.weight??1}:null,about:{instrument:o.instrument??null,synth:o.synth??null,patch:o.patch??null,articulation:o.articulation??null},control:{pitch:at(i.pitch,2),velocity:o.velocity??null,legatoIn:i.legatoIn,seconds:at(i.t1-i.t0,3)},frames:{hz:1/(a*r.hopSeconds),f0:h,level:d,harm:f,noise:p,harmonics:ge,bands:ce}})}return l}function Bs(t,{id:e=globalThis.crypto?.randomUUID?.()??`study-${Date.now()}`,savedAt:n=new Date().toISOString()}={}){let r=t.route==="open";return{envelope:"enkerli-library-item",envelopeVersion:1,id:e,kind:"patch",format:"fieldwork-study",formatVersion:t.formatVersion??1,title:t.name,creator:"fieldwork",app:"fieldwork",savedAt:n,provenance:{generator:{app:"fieldwork",version:"0.1"},sources:(t.learnedFrom??[]).map(s=>({name:s.title??s.id??"recording",licenseClaim:s.licence??"NOASSERTION",licenseStatus:r?"verified":"unverified",...s.id?{licenseEvidence:`Fieldwork catalogue entry ${s.id}`}:{}})),license:r?"CC0-1.0":"NOASSERTION"},facets:{sound:t.kind,low:t.range.low,high:t.range.high,notes:t.heard.notes,route:t.route??"private",...t.check?{check:t.check.score}:{},...r?{}:{localOnly:!0}},tags:["fieldwork","study",t.route??"private"],payload:t}}var Go="fieldwork-shape-model",Rs=["pitch","velocity","time","loudness","slurred"],yn=ge+ce.length,_e=30;function Hs({pitch:t,velocity:e=90,t:n=.3,loudness:r=0,slurred:s=!1}){return[(t-60)/24,(e-64)/64,Math.log2(Math.max(0,n)+.01)/6,Math.max(-60,Math.min(6,r))/30,s?1:0]}function Ko(t,{every:e=3,limit:n=8e3}={}){let r=[];for(let s of t){let{level:o,harm:a,noise:l,hz:i}=s.frames,h=Math.max(...o),d=s.control.velocity??90,f=s.item?.weight??1;for(let p=0;p<o.length;p+=e){if(o[p]<h-45)continue;let u=new Float64Array(yn),c=new Uint8Array(yn),m=0;for(let x=0;x<ge;x++){let w=a[p][x];w!==null&&w>-90&&(u[x]=w/_e,c[x]=1,m++)}for(let x=0;x<ce.length;x++){let w=l[p][x];w!==null&&w>-90&&(u[ge+x]=w/_e,c[ge+x]=1)}m<2||r.push({x:Hs({pitch:s.control.pitch,velocity:d,t:p/i,loudness:o[p]-h,slurred:s.control.legatoIn}),y:u,mask:c,weight:f,key:Math.round(s.control.pitch)})}}if(r.length>n){let s=r.length/n;return Array.from({length:n},(o,a)=>r[Math.floor(a*s)])}return r}function Vs(t,{hidden:e=40,epochs:n=40,seed:r=7,about:s={}}={}){let o=Ko(t);if(o.length<50)throw new Error("too few frames to train a shape model (at least 50 needed)");let a=Ts([Rs.length,e,e,yn],r),l=Is(a,o,{epochs:n,rate:.004,seed:r+4}),i=[...new Set(o.map(h=>h.key))].sort((h,d)=>h-d);return{format:Go,formatVersion:1,inputs:Rs,outputs:{harmonics:ge,bands:ce.length,unitDb:_e},net:Os(a),trainedOn:{notes:t.length,frames:o.length,keys:i,parameters:Fs(a),...s},loss:{first:vt(l[0]*_e*_e),last:vt(l[l.length-1]*_e*_e),unit:"mean squared dB"}}}var vt=t=>Math.round(t*10)/10,js=new WeakMap;function xt(t,e){let n=js.get(t);n||(n=Ls(t.net),js.set(t,n));let r=vn(n,Hs(e)),s=new Float64Array(ge),o=new Float64Array(ce.length);for(let a=0;a<ge;a++)s[a]=r[a]*_e;for(let a=0;a<ce.length;a++)o[a]=r[ge+a]*_e;return{harm:s,noise:o}}function _s(t,{epochs:e=30}={}){let n=t.flatMap(i=>xn(i).map(h=>({...h,source:i}))),s=[...new Set(n.filter(i=>!i.control.legatoIn&&i.control.seconds>=.25).map(i=>Math.round(i.control.pitch)))].sort((i,h)=>i-h).slice(1,-1),o=[];for(let i of s){let h=n.filter(x=>Math.round(x.control.pitch)!==i),d=n.filter(x=>Math.round(x.control.pitch)===i&&!x.control.legatoIn&&x.control.seconds>=.25);if(!d.length)continue;let f=Vs(h,{epochs:e}),p=rt(t.map(x=>({...x,notes:x.notes.filter(w=>w.pitch===null||Math.round(w.pitch)!==i)})).filter(x=>x.notes.some(w=>w.pitch!==null)),{name:"held out"}),u=0,c=0,m=0;for(let x of d){let{level:w,harm:C,hz:b}=x.frames,S=Math.max(...w);for(let T=0;T<w.length;T+=2){if(w[T]<S-20)continue;let M=C[T],F=xt(f,{pitch:x.control.pitch,velocity:x.control.velocity??90,t:T/b,loudness:w[T]-S,slurred:!1}).harm,B=wn(p,x.control.pitch),I=qs(M,F),q=qs(M,B);I===null||q===null||(u+=I,c+=q,m++)}}m&&o.push({hidden:i,frames:m,model:vt(u/m),study:vt(c/m)})}let a=o.reduce((i,h)=>i+h.frames,0),l=i=>a?vt(o.reduce((h,d)=>h+d[i]*d.frames,0)/a):null;return{rows:o,model:l("model"),study:l("study")}}function wn(t,e){let n=new Float64Array(ge);for(let[r,s]of Dt(t,e))for(let o=0;o<ge;o++)n[o]+=s*(r.harm[o]>-110?r.harm[o]:-120);return n}function qs(t,e){let n=-1/0;for(let o of t)o!==null&&o>n&&(n=o);let r=[];for(let o=0;o<Math.min(t.length,24);o++)t[o]!==null&&t[o]>n-50&&r.push(o);if(r.length<3)return null;let s=r.reduce((o,a)=>o+(t[a]-Math.max(-120,e[a])),0)/r.length;return r.reduce((o,a)=>o+Math.abs(t[a]-Math.max(-120,e[a])-s),0)/r.length}function Us(t,e,n={}){let r=e.flatMap(s=>xn(s,{item:s.meta?.id?{id:s.meta.id,title:s.meta.title,licence:s.meta.licence,route:s.meta.route,weight:s.meta.weight??1}:null}));return t.shape=Vs(r,n),t}var yt=64,Ne=40,Ws=t=>Math.exp(t*.11512925464970229),Gs=t=>440*Math.pow(2,(t-69)/12),Rt={brightness:{label:"Brightness",what:"tilts the harmonics: up to 6 dB per octave brighter or darker"},breath:{label:"Breath",what:"the noise under the harmonics, up to 18 dB more or less"},attack:{label:"Attack",what:"the attack time, up to four times longer or shorter"},release:{label:"Release",what:"the release time, up to four times longer or shorter"},vibrato:{label:"Vibrato",what:"none at \u22121, the learned vibrato at 0, twice as deep at 1"},stretch:{label:"Stretch",what:"stretches the harmonics apart, as a stiffer string does (bell-like at 1)"}},Mn=class{constructor(e,n){this.g=Math.tan(Math.PI*Math.min(n,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let n=this.a1*(this.s1+this.g*(e-this.s2)),r=this.s2+this.g*n;return this.s1=2*n-this.s1,this.s2=2*r-this.s2,n*this.k*2}},Bt=class{constructor(e,n){this.sr=e,this.active=!1,this.rand=gt(n),this.re=new Float64Array(Ne),this.im=new Float64Array(Ne),this.amp=new Float64Array(Ne),this.target=new Float64Array(Ne),this.bands=ce.map(r=>new Mn(e,r)),this.bandAmp=new Float64Array(ce.length),this.bandTarget=new Float64Array(ce.length),this.harmDb=new Float64Array(Ne)}},wt=class{constructor(e,{voices:n=8,study:r=null}={}){this.sr=e,this.voices=Array.from({length:n},(a,l)=>new Bt(e,101+l)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let s=new Bt(e,7),o=Math.round(e*.5);this.bandNorm=s.bands.map((a,l)=>{if(ce[l]>e*.45)return 0;let i=0;for(let h=0;h<o;h++){let d=a.tick(s.rand()*2-1);h>2e3&&(i+=d*d)}return 1/Math.sqrt(i/(o-2e3))}),r&&this.load(r)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,n){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,n)))}midi(e){let n=e[0]&240,r=e[1]??0,s=e[2]??0;n===144&&s>0?this.noteOn(r,s):n===128||n===144&&s===0?this.noteOff(r):n===176?r===1?this.mod=s/127:r===2||r===11?this.expression=s/127:r===74?this.controls.brightness=(s-64)/63:r===68?this.legato=s>=64:(r===120||r===123)&&this.allOff(r===120):n===224&&(this.bend=((s<<7|r)-8192)/8192*2)}noteOn(e,n=100){if(!this.study)return;let r=this.study;if(this.legato&&this.held.length){let o=this.voices.find(a=>a.active&&!a.released&&a.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let s=this.voices.find(o=>!o.active)??this.voices.reduce((o,a)=>o.level<a.level?o:a);s.active=!0,s.released=!1,s.note=e,s.pitch=e,s.from=e,s.glideT=1e9,s.vel=n,s.t=0,s.relT=0,s.relLevel=1,s.level=0,s.blip=1e9,s.vibPhase=0,s.slurred=!1,s.env=0,s.scoop=r.scoop?.cents??0;for(let o=0;o<Ne;o++)s.re[o]=1,s.im[o]=0,s.amp[o]=0;s.bandAmp.fill(0);for(let o of s.bands)o.s1=0,o.s2=0}noteOff(e){let n=this.held.lastIndexOf(e);if(n>=0&&this.held.splice(n,1),this.legato&&this.held.length){let r=this.voices.find(s=>s.active&&!s.released&&s.note===e);if(r){r.note=this.held[this.held.length-1],r.from=r.pitch,r.glideT=0;return}}for(let r of this.voices)r.active&&!r.released&&r.note===e&&(r.released=!0,r.relT=0,r.relLevel=r.env??1)}allOff(e=!1){this.held=[];for(let n of this.voices)e?n.active=!1:n.active&&(n.released=!0,n.relT=0,n.relLevel=n.env??1)}render(e,n=0,r=e.length){for(let s=n;s<r;s+=yt){let o=Math.min(r,s+yt),a=o-s;for(let l of this.voices)l.active&&this.block(l,e,s,a)}}block(e,n,r,s){let o=this.study,a=this.controls,l=this.sr,i=s/l;if(e.glideT<1e8){e.glideT+=i;let z=Math.max(.005,o.glide||.06),v=1-Math.exp(-e.glideT/(z/3));e.pitch=e.from+(e.note-e.from)*v,v>.999&&(e.glideT=1e9)}else e.pitch=e.note;let h=Math.max(.005,o.scoop?.seconds||.03),d=e.scoop*Math.exp(-e.t/(h/3)),f=o.vibrato||{rate:0,depth:0,delay:0},p=(f.depth||(this.mod>0?20:0))*Math.max(0,1+a.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-f.delay)/.3));e.vibPhase+=2*Math.PI*(f.rate||5.5)*i;let u=d+p*Math.sin(e.vibPhase)+this.bend*100,c=Gs(e.pitch+u/100),m=Dt(o,e.pitch),x=m[0][0],w=m.reduce((z,[v,$])=>z+v.velocity*$,0),C=m.reduce((z,[v,$])=>z+v.levelDb*$,0),b=z=>m.reduce((v,[$,L])=>v+$.envelope[z]*L,0),S=e.vel-w,T=Math.max(.002,b("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*S)*Math.pow(4,a.attack)),M=Math.max(.01,b("release")*Math.pow(4,a.release)),F=x.kind==="struck",B;if(e.t<T){let z=e.t/T;B=1-(1-z)*(1-z)}else if(F)B=1;else{let z=b("sustain"),v=Math.max(.005,b("decay"));B=z+(1-z)*Math.exp(-(e.t-T)/v)}let I=!!(o.shape&&this.useShape);F&&!e.released&&(I||!x.harmDecay)&&(B*=Math.exp(-Math.max(0,e.t-T)/Math.max(.05,b("decay")))),e.env=B;let q=B;e.released&&(q=e.relLevel*Math.exp(-e.relT/M),e.relT+=i);let V=Math.max(.001,this.expression),ee=(o.dynamics?.dbPerVelocity??.3)*S+20*Math.log10(V),Q=(I?0:(o.brightness?.perDb||0)*ee)+a.brightness*6,R=I?xt(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,q*V)),slurred:e.slurred}):null,Z=Math.exp(-e.t/Math.max(.015,T)),_=Math.max(0,(o.inharmonicity||0)+a.stretch*(a.stretch>0?.002:0)+(a.stretch<0?a.stretch*(o.inharmonicity||0):0)),te=C+ee+20*Math.log10(Math.max(1e-6,q))+20*Math.log10(this.gain),N=l*.47,j=0;for(let z=1;z<=Ne;z++){let v=z*c*Math.sqrt(1+_*z*z);if(v>=N)break;j=z;let $=0;if(R)$=z<=R.harm.length?R.harm[z-1]:R.harm[R.harm.length-1]-12*Math.log2(z/R.harm.length);else for(let[D,H]of m){let G=v/Gs(D.pitch),be=Math.min(1,Math.abs(e.pitch-D.pitch)/12),O=z+(G-z)*be;$+=H*(kn(D.harm,O)+kn(D.attackDelta,O,!0)*Z+(F&&D.harmDecay?kn(D.harmDecay,O,!0)*Math.max(0,e.t-T):0))}$+=Q*Math.log2(z),e.target[z-1]=$>-100?Ws($+te):0;let L=2*Math.PI*v/l;e.c=e.c||new Float64Array(Ne),e.s=e.s||new Float64Array(Ne),e.c[z-1]=Math.cos(L),e.s[z-1]=Math.sin(L)}for(let z=0;z<ce.length;z++){let v=0;if(R)v=R.noise[z];else for(let[$,L]of m)v+=L*($.noise[z]+($.noiseAttack[z]-$.noise[z])*Z);e.blip<.15&&(v+=6*(1-e.blip/.15)),v+=a.breath*18,e.bandTarget[z]=v>-100&&this.bandNorm[z]?Ws(v+te)*this.bandNorm[z]:0}e.blip<1e8&&(e.blip+=i);for(let z=0;z<s;z++){let v=0,$=(z+1)/s;for(let D=0;D<j;D++){let H=e.re[D],G=e.im[D],be=e.c[D],O=e.s[D];e.re[D]=H*be-G*O,e.im[D]=H*O+G*be,v+=(e.amp[D]+(e.target[D]-e.amp[D])*$)*e.im[D]}let L=e.rand()*2-1;for(let D=0;D<ce.length;D++){let H=e.bandAmp[D]+(e.bandTarget[D]-e.bandAmp[D])*$;H>0&&(v+=H*e.bands[D].tick(L))}n[r+z]+=v}for(let z=0;z<Ne;z++){e.amp[z]=z<j?e.target[z]:0;let v=Math.hypot(e.re[z],e.im[z])||1;e.re[z]/=v,e.im[z]/=v}for(let z=0;z<ce.length;z++)e.bandAmp[z]=e.bandTarget[z];e.t+=i,e.level=te,(e.released&&(te<-90||e.relT>M*12)||F&&e.t-i>T&&te<-95)&&(e.active=!1)}};function kn(t,e,n=!1){if(!t)return 0;let r=t.length;if(n){let h=Math.max(1,Math.min(r,e)),d=Math.floor(h)-1,f=h-Math.floor(h);return(t[d]??0)+((t[Math.min(r-1,d+1)]??0)-(t[d]??0))*f}if(e<=1)return t[0]??-120;let s=r;for(;s>1&&!(t[s-1]>-110);)s--;if(e>=s)return(t[s-1]??-120)-12*Math.log2(e/s);let o=Math.floor(e)-1,a=e-Math.floor(e),l=t[o],i=t[o+1];return l>-110?i>-110?l+(i-l)*a:a<.5?l:-120:a>.5?i:-120}function Sn(t,e,{sampleRate:n=44100,controls:r={},legato:s=!1,tail:o=1.5,gain:a=1,expression:l,useShape:i=!0}={}){let h=new wt(n,{study:t});h.useShape=i,h.legato=s,h.gain=a;for(let[c,m]of Object.entries(r))h.setControl(c,m);let d=[];for(let c of e){d.push({t:c.t,on:!0,n:c.n,vel:c.vel??100,legato:c.legato??s,press:!!c.press?.length}),d.push({t:c.end,on:!1,n:c.n});for(let m of c.press??[])d.push({t:c.t+m.t,expr:m.v});for(let m of c.bend??[])d.push({t:c.t+m.t,bend:m.v})}for(let c of l??[])d.push({t:c.t,expr:c.v});d.sort((c,m)=>c.t-m.t||(c.on===!1?-1:1));let f=Math.max(0,...e.map(c=>c.end))+o,p=new Float32Array(Math.ceil(f*n)),u=0;for(let c=0;c<p.length;c+=yt){let m=(c+yt)/n;for(;u<d.length&&d[u].t<m;){let x=d[u++];x.on===!0?(h.legato=x.legato,!x.press&&!l&&(h.expression=1),h.noteOn(x.n,x.vel)):x.on===!1?h.noteOff(x.n):x.expr!==void 0?h.expression=x.expr:x.bend!==void 0&&(h.bend=x.bend)}h.render(p,c,Math.min(p.length,c+yt))}return p}function An(t){let e=Math.round((t.range.low+t.range.high)/2),n=[],r=.1,s=t.kind==="struck";for(let a of[40,80,120])n.push({t:r,end:r+.7,n:e,vel:a,part:"attack"}),r+=.9;r+=.2;for(let[a,l]of[0,2,4,5,7,5,4,2,0].entries())n.push({t:r,end:r+.36,n:e+l,vel:90,legato:!s&&a>0,part:"legato"}),r+=.3;r+=.6;for(let a of[0,4,7,12,7,4,0])n.push({t:r,end:r+.09,n:e+a,vel:100,part:"staccato"}),r+=.18;r+=.5;let o=[];for(let a=0;a<=24;a++)o.push({t:a*.125,v:.12+.88*Math.sin(Math.PI*a/24)});return n.push({t:r,end:r+3,n:e,vel:90,press:o,part:"swell"}),r+=3.4,n.push({t:r,end:r+2.5,n:e+7,vel:100,part:"long"}),n}var Le=t=>Math.round(t*10)/10,De=t=>t<1?`${Math.round(t*1e3)} ms`:`${Le(t)} s`,Yo=t=>["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"][(Math.round(t)%12+12)%12]+(Math.floor(Math.round(t)/12)-1),Ks=ot;function Cn(t){let e=Ks(t),n=[],r=e.harm,s=r.slice(0,10).filter((c,m)=>m%2===0&&m>0),o=r.slice(0,10).filter((c,m)=>m%2===1),a=jt(s)-jt(o),l=gn(r),i=r.findIndex((c,m)=>m>0&&c<r[0]-40);n.push({about:"harmonics",heard:`Around ${Yo(e.note)}, the harmonics fall by about ${Le(-l)} dB per octave${i>0?`, and by the ${i+1}th they are 40 dB under the fundamental`:""}${Math.abs(a)>4?`; the ${a>0?"odd":"even"} harmonics are ${Le(Math.abs(a))} dB stronger than the ${a>0?"even":"odd"} ones`:""}.`,lesson:Math.abs(a)>4&&a>0?"Strong odd harmonics sound hollow, as a clarinet's low register or a square wave does. Weak even ones are what gives it that colour.":l>-6?"A gentle fall means a bright, buzzy sound, near a sawtooth (\u22126 dB per octave).":l<-12?"A steep fall means a dark, round sound, nearer a sine than a sawtooth.":"A fall between a sawtooth's and a triangle's: present but not harsh.",tryIt:Math.abs(a)>4&&a>0?"On a subtractive synth: start from a square or pulse wave, then a low-pass filter to set how fast the harmonics fall.":"On a subtractive synth: a sawtooth into a low-pass filter; lower the cutoff until the fall matches."});let h=t.brightness?.perDb??0;Math.abs(h)>.01&&n.push({about:"brightness and loudness",heard:`For every 10 dB louder, the harmonics fall ${Le(Math.abs(h)*10)} dB per octave ${h>0?"less":"more"} steeply: the sound gets ${h>0?"brighter":"darker"} as it gets louder.`,lesson:h>0?"Acoustic instruments nearly all do this, which is why a loud note isn't just a quiet one turned up. Jean-Claude Risset found it was the key to a convincing trumpet (1960s).":"Darker when louder is unusual; it can come from a filter or a mute, or from the recording.",tryIt:"Send velocity, and breath or expression, to the filter cutoff as well as to the level."});let d=e.envelope;if(n.push({about:"envelope",heard:e.kind==="struck"?`Each note starts in ${De(d.attack)} and then fades, falling to about a third every ${De(d.decay)}; it doesn't hold a level.`:`Each note starts in ${De(d.attack)}, settles to ${Math.round(d.sustain*100)}% of its peak in ${De(d.decay)}, holds, and fades in ${De(d.release*2.3)} once released.`,lesson:e.kind==="struck"?"A struck or plucked sound has its energy given once, at the start; nothing feeds it after.":"A blown or bowed sound is fed all the time it plays, so it can hold and swell.",tryIt:e.kind==="struck"?"Sustain at zero, decay long, release a little shorter than the decay.":`Attack ${De(d.attack)}, decay ${De(d.decay)}, sustain ${Math.round(d.sustain*100)}%, release ${De(d.release*2.3)}.`}),e.harmDecay){let c=e.harmDecay[0],m=0;for(let w=9;w>=3;w--)if(e.harmDecay[w]<0&&e.harm[w]>-100){m=w;break}let x=m?e.harmDecay[m]:c;m&&n.push({about:"how the colour fades",heard:`The fundamental fades at ${Le(-c)} dB a second, the ${m+1}th harmonic at ${Le(-x)} dB a second.`,lesson:x<c?"High harmonics dying first is why a struck note gets rounder as it rings.":"Here the high harmonics last as long as the low ones, a glassy, bell-like trait.",tryIt:"An envelope on the filter cutoff that closes over the note's length."})}let f=jt(e.attackDelta.slice(4,16));Math.abs(f)>3&&n.push({about:"attack colour",heard:`During the attack, the upper harmonics are ${Le(Math.abs(f))} dB ${f>0?"stronger":"weaker"} than in the body of the note.`,lesson:f>0?"A bright attack that settles reads as a hit or a pluck: the ear finds the start by its brightness.":"Upper harmonics arriving late is how brass and bowed strings speak: the sound blooms.",tryIt:f>0?"A short, fast filter envelope on top of the amplitude envelope.":"A filter envelope with a slower attack than the amplitude's."});let p=Math.max(...e.noise),u=Math.max(...e.noiseAttack);return n.push({about:"noise",heard:`The noise between the harmonics sits ${Le(-p)} dB under them in the body${u>p+3?`, and rises to ${Le(-u)} dB under them at the attack`:""}.`,lesson:p>-25?"That much noise is breath or bow: part of the sound, not a flaw.":u>p+3?"Noise mostly at the start is the hammer, the pick or the tongue: a short chiff that the ear uses to hear the attack.":"Very little noise: a clean, synthetic or close-miked sound.",tryIt:"Mix in filtered noise; for a chiff, give the noise its own short envelope."}),t.vibrato?.rate>0&&n.push({about:"vibrato",heard:`Vibrato at ${Le(t.vibrato.rate)} Hz, ${Math.round(t.vibrato.depth)} cents deep${t.vibrato.delay>.05?`, setting in after ${De(t.vibrato.delay)}`:""}.`,lesson:"Players usually let vibrato in after the note is established; a delayed, slightly irregular vibrato sounds played rather than applied.",tryIt:"An LFO on pitch at that rate, with a delay or a fade-in, on the mod wheel."}),Math.abs(t.scoop?.cents??0)>8&&n.push({about:"how notes start in pitch",heard:`Notes begin ${Math.round(Math.abs(t.scoop.cents))} cents ${t.scoop.cents<0?"flat":"sharp"} and settle in ${De(t.scoop.seconds)}.`,lesson:"A small scoop at the start is part of a wind or voice attack; without it a sampled note can sound stiff.",tryIt:"A short pitch envelope at the start of each note."}),t.inharmonicity>1e-4&&n.push({about:"stretched harmonics",heard:`The harmonics are stretched apart (B = ${t.inharmonicity.toExponential(1)}): the 10th sits ${Le(1200*Math.log2(Math.sqrt(1+t.inharmonicity*100)))} cents above 10 times the fundamental.`,lesson:"A stiff string's harmonics run sharp; it is why pianos are tuned with stretched octaves, and part of what sounds like a piano.",tryIt:"FM with a ratio slightly off a whole number, or an additive synth's stretch control."}),n}var jt=t=>{let e=t.filter(n=>Number.isFinite(n)&&n>-110);return e.length?e.reduce((n,r)=>n+r,0)/e.length:0};function $n(t){let e=Ks(t),n=e.harm,r=3,s=-1e9;for(let c=3;c<=18;c++)(n[c-1]??-120)>s&&(s=n[c-1],r=c);let o=n.map(c=>c>-110?10**(c/10):0),a=o.reduce((c,m)=>c+m,0)||1,i=o.slice(4).reduce((c,m)=>c+m,0)/a,h=(c,m,x)=>Math.max(m,Math.min(x,c)),d=e.kind==="struck"?e.envelope.decay*6.9:6,f=e.harmDecay,p=f&&f[r-1]<0?60/-f[r-1]:d/2,u=jt(e.attackDelta.slice(4,16));return{body:Be(h(1-i*1.4,.05,1)),bell:Be(h(i*2,0,1)),ratio:r,stretch:Be(h(t.inharmonicity/.002,0,1)),strike:Be(h(.3+u/20+(Math.max(...e.noiseAttack)+40)/80,0,1)),decay:Be(h(d*.43,.25,9)),ring:Be(h(p*.43,.06,3)),release:Be(h(e.envelope.release*3.4,.04,2)),shimmer:.2,space:.15,tremolo:Be(h(t.vibrato?.depth?t.vibrato.depth/60:.05,0,1)),sustain:Be(e.kind==="struck"?.02:h(e.envelope.sustain,0,1)),slide:.8,press:.7,breath:Be(h(.4+(Math.max(...e.noise)+40)/60,0,1)),velocity:.75,trim:1}}var Be=t=>Math.round(t*100)/100;function Ys(t,e,n){let r=[];for(let s=0;s+e<=t.length;s+=n)r.push(Ft(t,s,e));return r}function Jo(t,e,n){let r=Math.min(t.length,e.length),s=0,o=0;for(let a of[512,2048,8192]){if(r<a)continue;let l=Ys(t.subarray(0,r),a,a/2),i=Ys(e.subarray(0,r),a,a/2);for(let h=0;h<Math.min(l.length,i.length);h++){let d=Ae(Math.max(...l[h])),f=Ae(Math.max(...i[h])),p=Math.max(d,f)-60;if(Math.max(d,f)<-70)continue;let u=0,c=Math.floor(Math.min(l[h].length,l[h].length*16e3/(n/2)));for(let m=1;m<c;m++)u+=Math.abs(Math.max(p,Ae(l[h][m]))-Math.max(p,Ae(i[h][m])));s+=u/c,o++}}return o?s/o:0}function Zo(t,e,n){let r=Math.round(n*.01),s=Math.min(t.length,e.length),o=0,a=0,l=(i,h)=>{let d=0;for(let f=h;f<h+r;f++)d+=i[f]*i[f];return Ae(Math.sqrt(d/r))};for(let i=0;i+r<=s;i+=r){let h=l(t,i),d=l(e,i),f=Math.max(h,d)-50;Math.max(h,d)<-70||(o+=Math.abs(Math.max(f,h)-Math.max(f,d)),a++)}return a?o/a:0}function Js(t,e,n){let r=Jo(t,e,n),s=Zo(t,e,n),o=Math.max(0,Math.min(100,100-3*r-2*s));return{score:Math.round(o),colour:Math.round(r*10)/10,envelope:Math.round(s*10)/10}}var Qo="fieldwork-item";var Xo=new Set(["CC0-1.0","PDM-1.0","public-domain"]);function Qs(t){if(!t)return"NOASSERTION";let e=String(t).trim(),n=e.toLowerCase().replace(/[\s_]+/g," ");return/^cc0\b|cc zero|creative commons zero/.test(n)?"CC0-1.0":/public domain mark|^pdm\b/.test(n)?"PDM-1.0":/^(pd|public domain)\b|^pd-/.test(n)?"public-domain":e}var ea=["audio","midi","score","patch","take","probe","study"],Zs=["overall","sound","playing","fit","labels"],ta=["instrument","family","note","piece","composer","description","patch","synth","articulation"];function qt(t){if(!ea.includes(t.kind))throw new Error(`unknown kind: ${t.kind}`);if(t.route!=="open"&&t.route!=="private")throw new Error("route must be open or private");return{format:Qo,formatVersion:1,id:t.id??(t.sha256?`sha256:${t.sha256.slice(0,32)}`:na()),kind:t.kind,title:t.title,route:t.route,path:t.path??null,sha256:t.sha256??null,bytes:t.bytes??null,mediaType:t.mediaType??null,licence:Qs(t.licence),source:{name:null,url:null,author:null,evidence:null,...t.source??{}},gathered:{at:t.gathered?.at??new Date().toISOString(),by:t.gathered?.by??"fieldwork"},about:{...t.about??{}},ratings:[...t.ratings??[]],tags:[...t.tags??[]],...t.consent?{consent:t.consent}:{},localOnly:t.route==="private"?!0:!!t.localOnly}}function na(){let t=globalThis.crypto;return t?.randomUUID?t.randomUUID():`id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}function sa(t){let e=[];return t.route!=="open"&&e.push("it was gathered on the private route"),t.localOnly&&e.push("it is marked local only"),Xo.has(Qs(t.licence))||e.push(`its licence (${t.licence||"none"}) is not public domain or CC0`),t.source?.name||e.push("it does not say where it came from"),!t.source?.url&&!t.source?.evidence&&e.push("nothing records why its licence is believed (a page or a note)"),ta.some(n=>t.about?.[n]!==void 0&&t.about[n]!==null&&t.about[n]!=="")||e.push("it says too little about itself (no instrument, note, piece, patch or description)"),t.kind==="take"&&t.consent?.open!==!0&&e.push("it is a take, and its musicker hasn't opened it to the open model"),{ok:e.length===0,reasons:e}}function Ht(t){let e=qt({...t,route:"open"}),n=sa(e);return n.ok?{route:"open",reasons:[]}:{route:"private",reasons:n.reasons}}function Xs(t,e,n,r="you"){if(!Zs.includes(e))throw new Error(`a rating is on one of: ${Zs.join(", ")}`);let s=Math.max(1,Math.min(5,Math.round(n))),o=t.ratings.filter(a=>!(a.on===e&&a.by===r));return o.push({on:e,value:s,by:r,at:new Date().toISOString()}),{...t,ratings:o}}function er(t){let e=String(t).split(/[\\/]/).pop().replace(/\.[^.]+$/,""),n={},r=e.match(/(?:^|[^A-Za-z])([A-Ga-g])(#|s|b)?(-?\d)(?![0-9])/);if(r){let o={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[r[1].toLowerCase()],a=r[2]==="#"||r[2]==="s"?1:r[2]==="b"?-1:0;n.note=12*(Number(r[3])+1)+o+a}let s=e.match(/(?:^|[^a-z])(ppp|pp|p|mp|mf|f|ff|fff)(?:[^a-z]|$)/i);return s&&(n.dynamic=s[1].toLowerCase()),n}function tr(t,e,{float:n=!1}={}){let r=Array.isArray(t)?t:[t],s=r.length,o=r[0].length,a=n?32:16,l=a/8,i=o*s*l,h=new Uint8Array(44+i),d=new DataView(h.buffer),f=(u,c)=>{for(let m=0;m<4;m++)h[u+m]=c.charCodeAt(m)};f(0,"RIFF"),d.setUint32(4,36+i,!0),f(8,"WAVE"),f(12,"fmt "),d.setUint32(16,16,!0),d.setUint16(20,n?3:1,!0),d.setUint16(22,s,!0),d.setUint32(24,e,!0),d.setUint32(28,e*s*l,!0),d.setUint16(32,s*l,!0),d.setUint16(34,a,!0),f(36,"data"),d.setUint32(40,i,!0);let p=44;for(let u=0;u<o;u++)for(let c=0;c<s;c++,p+=l){let m=r[c][u];n?d.setFloat32(p,m,!0):d.setInt16(p,Math.max(-32768,Math.min(32767,Math.round(m*32767))),!0)}return h}var nr=`/**
 * @enkerli/ui \u2014 shared component classes over the tokens.
 * The primitives every suite app keeps reinventing inline; using these
 * IS the design-language alignment.
 */

.es-app {
  min-height: 100vh;
  background: var(--es-bg);
  color: var(--es-fg);
  font-family: var(--es-font-sans);
  margin: 0;
}

/* \u2500\u2500 MTILT wordmark (interim lockup; docs/DESIGN_AGENT_ANSWERS.md \xA75) \u2500\u2500
   The suite's name, decided but not yet given a real identity pass \u2014
   deliberately monochrome, Inter Tight at weight 700, so every interim
   appearance (README badge, app header, ...) is consistent until the
   actual contexts (favicon, splash, light/dark) exist to design against.
   .mtilt-wordmark--tilt is the optional literal nod to the name; ship
   upright by default. */
.mtilt-wordmark {
  font-family: var(--es-font-sans);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--es-fg);
}
.mtilt-wordmark--tilt {
  display: inline-block;
  transform: skewX(-6deg);
}

.es-panel {
  background: var(--es-bg-raised);
  border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md);
  box-shadow: var(--es-shadow);
  padding: var(--es-space-4);
}

.es-control,
.es-btn {
  min-height: var(--es-ctl-h);
  font-family: var(--es-font-sans);
  font-size: var(--es-text-md);
  border-radius: var(--es-radius-sm);
  /* Interactive boundary: must identify the control (WCAG 1.4.11 \u22653:1).
     Panels keep the soft decorative border; controls get the strong one. */
  border: 1px solid var(--es-border-strong);
  background: var(--es-bg-raised);
  color: var(--es-fg);
  padding: 0 var(--es-space-3);
}

.es-btn {
  cursor: pointer;
  transition: background var(--es-motion-fast), color var(--es-motion-fast);
}
.es-btn:hover { background: var(--es-bg-sunken); }
.es-btn.es-primary {
  background: var(--es-accent);
  color: var(--es-accent-fg);
  border-color: var(--es-accent);
}
/* State that shows (DESIGN.md: visibility of state): a pressed toggle or a checked radio button looks
   pressed in every app, and a disabled control looks unavailable. Apps may restyle either, never drop it. */
.es-btn[aria-pressed="true"],
.es-btn[aria-checked="true"] {
  background: var(--es-accent);
  color: var(--es-accent-fg);
  border-color: var(--es-accent);
}
.es-btn:disabled,
.es-control:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.es-btn:disabled:hover { background: var(--es-bg-raised); }
.es-btn[aria-pressed="true"]:disabled:hover,
.es-btn.es-primary:disabled:hover { background: var(--es-accent); }
input[type="range"],
input[type="checkbox"],
input[type="radio"] { accent-color: var(--es-accent); }
.es-btn.es-small {
  min-height: 32px;
  min-width: 32px;
  font-size: var(--es-text-sm);
  padding: 0 var(--es-space-2);
}
/* House rule (DESIGN.md): touch targets \u226544px on coarse pointers \u2014 "small"
   is a visual density for fine pointers, not a licence for tiny touch
   targets. Native checks/radios/ranges get real target boxes too (they
   default 13-16px, under even the WCAG 2.5.8 24px floor). */
@media (pointer: coarse) {
  .es-btn.es-small { min-height: 44px; min-width: 44px; }
  input[type="checkbox"], input[type="radio"] { width: 24px; height: 24px; }
  input[type="range"] { min-height: 44px; }
  .es-link { min-height: 24px; } /* inline text-buttons clear the WCAG floor */
}

.es-control:focus-visible,
.es-btn:focus-visible {
  outline: var(--es-focus-ring);
  outline-offset: var(--es-focus-offset);
}

/* Vane's eyebrow label: small caps over a section */
.es-eyebrow {
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--es-fg-muted);
  font-weight: 600;
}

/* Tabular numbers for anything musical-numeric */
.es-num {
  font-family: var(--es-font-mono);
  font-variant-numeric: tabular-nums;
}

.es-badge {
  font-size: var(--es-text-xs);
  font-family: var(--es-font-mono);
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--es-border);
  color: var(--es-fg);
}
.es-badge.es-up {
  background: var(--es-accent);
  color: var(--es-accent-fg);
}

/* Proportion bar (corpus stats, meters) */
.es-bar {
  height: 10px;
  border-radius: 5px;
  background: var(--es-border-soft);
  overflow: hidden;
}
.es-bar > div {
  height: 100%;
  max-width: 100%;
  background: var(--es-accent);
  transition: width var(--es-motion-base);
}

/* Dimension dot (always next to a text label) */
.es-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  flex: none;
}
.es-dot.breath { background: var(--es-dim-breath); }
.es-dot.expr { background: var(--es-dim-expr); }
.es-dot.pressure { background: var(--es-dim-pressure); }
.es-dot.slide { background: var(--es-dim-slide); }
.es-dot.bend { background: var(--es-dim-bend); }
.es-dot.vel { background: var(--es-dim-vel); }

/* \u2500\u2500 Collapsible section shell (the PitchFold grammar, suite-wide) \u2500\u2500\u2500\u2500
   AUv3 windows are small and fixed: every plugin UI is a stack of
   collapsible sections, and a density toggle (.es-dense on a container)
   tightens the whole stack for stage use. Native <details> keeps it
   keyboard- and screen-reader-correct with zero JS. */
.es-section {
  background: var(--es-bg-raised);
  border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md);
  overflow: hidden;
}
.es-section + .es-section { margin-top: var(--es-gap); }
.es-section > summary {
  min-height: var(--es-section-header);
  display: flex;
  align-items: center;
  gap: var(--es-space-2);
  padding: var(--es-space-1) var(--es-space-3);
  cursor: pointer;
  list-style: none;
  font-size: var(--es-text-sm);
  font-weight: 600;
  color: var(--es-fg-2);
  user-select: none;
}
.es-section > summary::-webkit-details-marker { display: none; }
.es-section > summary::before {
  content: "\u25B8";
  color: var(--es-fg-muted);
  transition: transform var(--es-motion-fast);
}
.es-section[open] > summary::before { transform: rotate(90deg); }
.es-section > summary:focus-visible {
  outline: var(--es-focus-ring);
  outline-offset: calc(var(--es-focus-offset) * -1);
}
.es-section > .es-section-body {
  padding: var(--es-space-3);
  border-top: 1px solid var(--es-border-soft);
}

/* Density toggle: tighten the stack (stage-performer persona) */
.es-dense {
  --es-gap: 6px;
  --es-section-header: 22px;
  --es-text-md: 0.875rem;
}
.es-dense .es-section > .es-section-body,
:root[data-es-spacing="compact"] .es-section > .es-section-body { padding: var(--es-space-2); }

/* \u2500\u2500 Form controls: custom select (no OS chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The native <select> falls back to platform chrome that breaks the
   paper & ink language. Give it an ink chevron + theme-aware caret so
   it reads as part of the GUI. */
select.es-control {
  appearance: none; -webkit-appearance: none; -moz-appearance: none;
  padding-right: 36px; cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%234b463e' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 12px center; background-size: 14px;
  transition: background-color var(--es-motion-fast), border-color var(--es-motion-fast);
}
select.es-control:hover { background-color: var(--es-bg-sunken); border-color: var(--es-fg-muted); }
:root[data-theme="dark"] select.es-control,
[data-theme="dark"] select.es-control {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23cfc7b5' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}
select.es-control option { background: var(--es-bg-raised); color: var(--es-fg); }

/* \u2500\u2500 Transport with arming affordance (plugin chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   "Armed vs playing" must read without colour alone: the state word is
   always spelled out, and motion (a pulsing ring) doubles the cue.
   armed = danger red pulse, playing = accent pulse. Honors
   prefers-reduced-motion. */
.es-transport { display: flex; align-items: center; gap: var(--es-space-2); }
.es-tbtn {
  display: grid; place-items: center;
  min-width: var(--es-ctl-h); height: var(--es-ctl-h);
  padding: 0 var(--es-space-2);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); color: var(--es-fg); cursor: pointer;
  transition: background var(--es-motion-fast), border-color var(--es-motion-fast), color var(--es-motion-fast);
}
.es-tbtn:hover { background: var(--es-bg-sunken); }
.es-tbtn:focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
.es-tbtn svg { width: 15px; height: 15px; display: block; }
.es-tbtn.play.playing { background: var(--es-accent); border-color: var(--es-accent); color: var(--es-accent-fg); animation: es-pulse-play 1.2s ease-in-out infinite; }
.es-tbtn.arm.armed { background: var(--es-danger); border-color: var(--es-danger); color: #fff; animation: es-pulse-arm 1.05s ease-in-out infinite; }
.es-transport-state { font-size: var(--es-text-sm); color: var(--es-fg-2); }
@keyframes es-pulse-play { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--es-accent) 55%, transparent); } 50% { box-shadow: 0 0 0 5px transparent; } }
@keyframes es-pulse-arm  { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--es-danger) 60%, transparent); } 50% { box-shadow: 0 0 0 6px transparent; } }
@media (prefers-reduced-motion: reduce) {
  .es-tbtn.play.playing, .es-tbtn.arm.armed { animation: none; }
}

/* \u2500\u2500 Range slider (dual-thumb output range; see components/range-slider.js)
   44px touch targets, elastic edge, draggable band. Visual only. */
.es-range { user-select: none; -webkit-user-select: none; }
.es-range-track {
  position: relative; height: 8px; border-radius: 6px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border);
  margin: 30px 22px;
}
.es-range-band {
  position: absolute; top: -1px; bottom: -1px; border-radius: 6px;
  background: var(--es-accent); transition: filter var(--es-motion-fast);
  cursor: grab; touch-action: none;
}
.es-range-band.grab { cursor: grabbing; }
.es-range.dragging .es-range-band { filter: saturate(1.15) brightness(1.04); }
.es-range-thumb {
  position: absolute; top: 50%; width: var(--es-touch-target); height: var(--es-touch-target);
  margin: 0; padding: 0; border: none; background: transparent; cursor: grab; touch-action: none;
  display: grid; place-items: center;
  transform: translate(-50%, -50%) translateX(var(--ovr, 0px));
}
.es-range-thumb.releasing { transition: transform 500ms cubic-bezier(.2, 1.5, .35, 1); }
.es-range-thumb::after {
  content: ""; width: 26px; height: 26px; border-radius: 50%;
  background: var(--es-bg-raised); border: 2px solid var(--es-border-strong);
  box-shadow: var(--es-shadow);
  transition: transform 360ms cubic-bezier(.2, 1.4, .3, 1), border-color var(--es-motion-fast), background var(--es-motion-fast);
}
.es-range-thumb::before {
  content: ""; position: absolute; width: 2px; height: 10px; border-radius: 2px;
  background: var(--es-border-strong); opacity: .55;
  transition: background var(--es-motion-fast);
}
.es-range-thumb:hover::after, .es-range-thumb.grab::after { border-color: var(--es-accent); }
.es-range-thumb:hover::before, .es-range-thumb.grab::before { background: var(--es-accent); opacity: 1; }
.es-range-thumb.grab { cursor: grabbing; }
.es-range-thumb.grab::after { transform: scale(1.16); }
.es-range-thumb:focus-visible { outline: none; }
.es-range-thumb:focus-visible::after { outline: var(--es-focus-ring); outline-offset: 3px; }
.es-range-scale {
  display: flex; justify-content: space-between; margin: 0 22px;
  font-family: var(--es-font-mono); font-size: 10px; color: var(--es-fg-muted);
}
@media (pointer: coarse) {
  .es-range-track { height: 12px; margin: 34px 24px; }
  .es-range-thumb::after { width: 32px; height: 32px; }
}

/* \u2500\u2500 Knob ("a slider that looks like a knob"; see components/knob.js,
   docs/DESIGN_AGENT_ANSWERS.md \xA73) \u2014 circular body, VERTICAL-drag
   interaction identical to a range slider (never angular/circular drag),
   an indicator arc instead of a fill bar. Visual only. */
.es-knob { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; user-select: none; -webkit-user-select: none; }
.es-knob-body {
  position: relative; width: var(--es-touch-target); height: var(--es-touch-target);
  padding: 0; border: none; background: transparent; cursor: grab; touch-action: none;
  display: grid; place-items: center;
}
.es-knob-body.grab { cursor: grabbing; }
.es-knob-face { width: 100%; height: 100%; }
.es-knob-well { fill: var(--es-bg-sunken); stroke: var(--es-border-strong); stroke-width: 1.5; transition: stroke var(--es-motion-fast); }
.es-knob-arc { fill: none; stroke: var(--es-knob-hue, var(--es-accent)); stroke-width: 3; stroke-linecap: round; }
.es-knob-body:hover .es-knob-well, .es-knob-body.grab .es-knob-well { stroke: var(--es-knob-hue, var(--es-accent)); }
.es-knob-body:focus-visible { outline: none; }
.es-knob-body:focus-visible .es-knob-well { outline: var(--es-focus-ring); outline-offset: 2px; }
.es-knob-readout {
  width: 3.6em; text-align: center; font-family: var(--es-font-mono); font-size: 11px;
  background: transparent; border: none; color: var(--es-fg); padding: 0;
}
.es-knob-readout:focus { outline: var(--es-focus-ring); outline-offset: 1px; border-radius: 2px; }
.es-knob-label { font-size: 10px; color: var(--es-fg-muted); text-align: center; white-space: nowrap; }
@media (pointer: coarse) {
  .es-knob-body { width: max(var(--es-touch-target), 48px); height: max(var(--es-touch-target), 48px); }
}

/* \u2500\u2500 Leadsheet editor (components/leadsheet-editor.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Bars in a wrapping grid (left-rule = the barline), each holding 1..n
   editable chord chips. The shared editor for ProgGenie & MIDIcurator. */
.es-ls { display: flex; flex-direction: column; gap: var(--es-space-3); }
.es-ls-toolbar { display: flex; flex-wrap: wrap; gap: var(--es-gap); align-items: center; }
/* Spreadsheet-style: a fixed column grid wide enough for any chord name.
   A bar spans one column per chord, so cells stay legible and bars align
   vertically; a 2-chord bar lines up with two 1-chord bars. */
.es-ls-bars { display: grid; grid-template-columns: repeat(auto-fill, 116px); gap: var(--es-space-2); align-items: stretch; justify-content: start; }
.es-ls-bar {
  display: flex; align-items: stretch; gap: var(--es-space-2);
  padding: var(--es-space-2);
  background: var(--es-bg-raised); min-width: 0;
  border-left: 2px solid var(--es-border-strong); border-radius: 0; /* the barline = the bar boundary */
}
.es-ls-bar > .es-ls-chord { flex: 1 1 0; min-width: 0; }            /* chords share the bar's columns */
.es-ls-bar > .es-ls-chord + .es-ls-chord { border-left: 1px solid var(--es-border-soft); } /* faint within-bar divider (adjacent chords) */
.es-ls-repeat { align-items: center; justify-content: center; color: var(--es-fg-muted); font-size: var(--es-text-lg); }
.es-ls-add { grid-column: span 1; }                                /* "+" and "+ bar" each own one column */
.es-ls-add:not(.bar) { align-self: center; }
.es-ls-chord {
  position: relative;
  display: flex; flex-direction: column; justify-content: center; gap: 1px;
  min-height: 44px; min-width: 0;
  padding: var(--es-space-1) var(--es-space-2);
  border: none;                                /* the barline belongs to the bar, not the chord */
  border-radius: 0; background: transparent; color: var(--es-fg); cursor: pointer;
  font-family: var(--es-font-sans); text-align: left;
}
.es-ls-chord:hover { background: var(--es-bg-sunken); }
/* A cell is a tap/press target, never selectable text \u2014 press-and-hold must
   not trigger native text selection or the iOS callout menu. */
.es-ls-chord, .es-ls-caret, .es-ls-repeat, .es-ls-grip, .es-ls-ghost-cell {
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
}
/* The whole cell lifts (press-and-hold on touch; grip on desktop) \u2014 show grab. */
.es-ls.editing .es-ls-chord { cursor: grab; touch-action: pan-y; }
.es-ls.editing .es-ls-chord:active { cursor: grabbing; }
.es-ls-chord.moving { cursor: grabbing; }
.es-ls-chord:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-ls-name { font-size: 1.125rem; font-weight: 600; line-height: 1.1; white-space: nowrap; overflow: hidden; }
.es-ls-sub { display: flex; align-items: center; gap: var(--es-space-1); min-height: 1em; }
.es-ls-real { font-size: var(--es-text-sm); color: var(--es-fg-muted); font-family: var(--es-font-mono); }
/* Consonance: small inline dot, dark (dissonant) \u2192 bright (consonant) */
.es-ls-consonance { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 0 1px rgba(0, 0, 0, .12); }

/* Rating: a tap in rate mode reinforces/weakens the move into a chord; the
   effect shows as a tint, not buttons. */
.es-ls-chord.rated-up { box-shadow: inset 0 -2px 0 hsl(140, 55%, 45%); }
.es-ls-chord.rated-down { box-shadow: inset 0 -2px 0 hsl(8, 60%, 52%); }
.es-ls-chord.selected { background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-accent); }
.es-ls-chord.moving { opacity: .45; }

/* Insertion / move caret \u2014 the thin slot between chords *is* the insert point */
.es-ls-caret {
  flex: 0 0 auto; align-self: stretch; width: 16px; min-height: 44px;
  margin: 0 -3px; padding: 0; display: grid; place-items: center;
  border: 1px dashed transparent; border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-border-strong); cursor: pointer;
  font-size: var(--es-text-md); line-height: 1;
}
/* On touch the caret's hit box widens (the negative margins keep its FLOW
   width at 10px, so bars don't reflow) \u2014 the promised coarse-pointer hit
   zone; 32px box rather than the full 44 so taps near a chord's edge still
   land on the chord. */
@media (pointer: coarse) {
  .es-ls-caret { width: 32px; margin: 0 -11px; }
}
.es-ls-caret:hover, .es-ls-caret:focus-visible {
  border-color: var(--es-accent); color: var(--es-accent);
  background: color-mix(in oklch, var(--es-accent) 9%, transparent); outline: none;
}
.es-ls-caret.trail { grid-column: span 1; width: auto; min-width: 28px; margin: 0; }
.es-ls-caret.drop { border-color: var(--es-accent); color: var(--es-accent); background: color-mix(in oklch, var(--es-accent) 12%, transparent); }
.es-ls-bars.moving .es-ls-caret { border-style: dashed; }

/* Grip \u2014 pick a chord up to move (carets become drop targets) */
.es-ls-grip {
  position: absolute; top: 2px; right: 4px; line-height: 1;
  font-size: 11px; letter-spacing: -1px; color: var(--es-fg-muted); cursor: grab;
}
.es-ls-grip:hover { color: var(--es-accent); }

.es-ls-movebar { display: flex; align-items: center; gap: var(--es-space-2); font-size: var(--es-text-sm); color: var(--es-accent); }

/* Chord inspector \u2014 everything the cell defers, one chord at a time */
.es-ls-inspector {
  display: grid; gap: var(--es-space-2);
  padding: var(--es-space-3); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); background: var(--es-bg-raised);
}
.es-ls-insp-head { display: flex; align-items: center; justify-content: space-between; }
.es-ls-insp-title { font-size: var(--es-text-lg); font-weight: 600; }
.es-ls-insp-close { min-width: 0; padding: 2px 8px; }
.es-ls-insp-row { display: flex; align-items: center; gap: var(--es-space-2); flex-wrap: wrap; }
.es-ls-insp-label { width: 88px; flex: 0 0 auto; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-ls-insp-val { font-size: var(--es-text-sm); color: var(--es-fg-2); }
.es-ls-insp-val.mono { font-family: var(--es-font-mono); }
.es-ls-insp-stepper { display: flex; gap: 4px; }
.es-ls-insp-stepper .es-btn.on, .es-ls-insp-row .es-btn.on { border-color: var(--es-accent); background: var(--es-bg-sunken); }
.es-ls-insp-actions { display: flex; gap: var(--es-space-2); margin-top: var(--es-space-1); }
.es-ls-insp-del { margin-left: auto; color: var(--es-danger, #b3261e); border-color: var(--es-danger, #b3261e); }
.es-ls-input {
  min-height: var(--es-ctl-h); width: 6ch; padding: 2px var(--es-space-2);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg); color: var(--es-fg); font-family: var(--es-font-mono); font-size: var(--es-text-md);
}
.es-ls-add {
  min-width: 28px; min-height: var(--es-ctl-h); padding: 0 var(--es-space-2);
  border: 1px dashed var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-fg-muted); cursor: pointer; font-size: var(--es-text-md);
}
.es-ls-add:hover { color: var(--es-accent); border-color: var(--es-accent); }
.es-ls-add.bar { align-self: stretch; }

/* "+" picker: type a chord, or pick a voiceled next-chord suggestion */
.es-ls-suggest {
  position: relative; display: inline-flex; flex-direction: column; gap: var(--es-space-1);
  padding: var(--es-space-2); min-width: 13ch; z-index: 20;
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised, var(--es-bg)); box-shadow: var(--es-shadow-2, 0 4px 16px rgba(0,0,0,.18));
}
.es-ls-suggest .es-ls-input { width: 100%; }
.es-ls-suggest-list { display: flex; flex-direction: column; gap: 2px; max-height: 240px; overflow: auto; }
.es-ls-suggest-item {
  display: flex; align-items: center; justify-content: space-between; gap: var(--es-space-2);
  padding: 3px var(--es-space-2); border: 1px solid transparent; border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-fg); cursor: pointer; text-align: left; font-size: var(--es-text-sm);
}
.es-ls-suggest-item:hover { background: var(--es-bg-sunken); border-color: var(--es-border); }
.es-ls-suggest-item.played { border-color: var(--es-accent); }
.es-ls-suggest-sym { font-weight: 600; }

/* Chord-follow highlight on the leadsheet editor (playhead) */
.es-ls-chord.active { background: var(--es-accent); color: var(--es-accent-fg); }
.es-ls-chord.active .es-ls-real { color: var(--es-accent-fg); opacity: .8; }

/* Pad-grid sounding pad (Q5) \u2014 a pulsing accent ring during playback. */
.es-pg-now { stroke: var(--es-accent) !important; stroke-width: 3 !important; animation: es-pg-pulse 1.2s ease-out infinite; }
@keyframes es-pg-pulse { 0% { stroke-opacity: 1; } 100% { stroke-opacity: 0.25; } }
@media (prefers-reduced-motion: reduce) { .es-pg-now { animation: none; } }
/* The chord-scale grid in the inspector + its layout toggle and legend. */
.es-ls-insp-grid { display: flex; flex-direction: column; align-items: flex-start; gap: var(--es-space-2); width: 100%; }
.es-ls-grid-legend { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--es-text-xs); color: var(--es-fg-2); }
.es-ls-grid-legend span { display: inline-flex; align-items: center; gap: 4px; }

/* Motion overlay (Q4) \u2014 texture-first markers in the gap before a chord.
   \u219D arrow = a fifth (cadence), underline = a step. Greyscale-legible; colour
   (slide / expr, \u22653:1 on paper and warm-dark) only reinforces. */
.es-ls-motion { position: absolute; pointer-events: none; }
.es-ls-motion.fifth {
  left: -10px; top: 50%; transform: translateY(-50%);
  font-size: 13px; font-weight: 600; line-height: 1; color: var(--es-dim-slide);
}
.es-ls-motion.step {
  left: 3px; right: 3px; bottom: 1px; height: 0;
  border-bottom: 2px solid var(--es-dim-expr);
}

/* The write cursor (Q1) \u2014 a blinking caret marking where the next played /
   inserted chord lands. Tap any caret to re-aim it. */
.es-ls-caret.cursor {
  border-color: var(--es-accent); color: var(--es-accent);
  background: color-mix(in oklch, var(--es-accent) 16%, transparent);
  animation: es-ls-cursor-blink 1.1s steps(2, start) infinite;
}
@keyframes es-ls-cursor-blink { 50% { opacity: 0.4; } }
@media (prefers-reduced-motion: reduce) { .es-ls-caret.cursor { animation: none; } }

/* The inline ghost cell \u2014 the held live-MIDI chord at the cursor (compact:
   chord + \u2713 add + \u25B8 options + \u2715). Options expand in .es-ls-ghost-opts below. */
.es-ls-ghost-cell {
  display: inline-flex; align-items: center; gap: 4px; align-self: center;
  padding: 2px 5px; border: 1px dashed var(--es-accent); border-radius: var(--es-radius-sm);
  background: color-mix(in oklch, var(--es-accent) 8%, transparent);
}
.es-ls-ghost-label { font-family: var(--es-font-sans); font-weight: 600; color: var(--es-accent); white-space: nowrap; }
.es-ls-ghost-cell .es-btn { padding: 0 5px; min-height: 24px; }
.es-ls-ghost-opts { display: flex; flex-direction: column; gap: 4px; margin-top: var(--es-space-2); }
.es-ls-ghost-opts .es-btn { justify-content: flex-start; text-align: left; }
.es-ls-ghost-detail { color: var(--es-fg-muted); font-family: var(--es-font-mono); font-size: var(--es-text-xs); }

/* Ghost chip \u2014 live MIDI writes into the document at the write cursor.
   A pending, dashed cell sitting just below the sheet; Add commits it. */
.es-ls-ghost {
  margin-top: var(--es-space-3);
  padding: var(--es-space-2) var(--es-space-3);
  border: 1px dashed var(--es-accent);
  border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised);
}
.es-ls-ghost-chip {
  display: inline-flex; align-items: baseline;
  padding: var(--es-space-1) var(--es-space-2);
  border: 1px dashed var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-sunken); font-family: var(--es-font-sans);
}
.es-ls-ghost-chip strong { font-size: 1.125rem; }

/* MIDI status line \u2014 routing + what's latched; the building happens at the
   ghost chip, not here. */
.es-statusline {
  display: flex; align-items: center; gap: var(--es-space-2); flex-wrap: wrap;
  padding: var(--es-space-2) var(--es-space-3);
  border: 1px solid var(--es-border); border-radius: var(--es-radius-md);
  background: var(--es-bg-raised);
}

/* Multi-section editor (Q2) \u2014 section headers + a quiet key-change divider. */
.es-ls-section + .es-ls-section { margin-top: var(--es-space-2); }
.es-ls-secthead { display: flex; align-items: center; gap: var(--es-space-2); margin-bottom: var(--es-space-2); flex-wrap: wrap; }
.es-ls-sectbadge {
  font-family: var(--es-font-mono); font-weight: 700; font-size: var(--es-text-sm);
  width: 26px; height: 26px; border-radius: 7px; flex: none;
  display: grid; place-items: center;
  background: var(--es-fg); color: var(--es-bg-raised);
}
.es-ls-sectname { font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-ls-sectkey { width: auto; }
.es-ls-sectkey-label {
  font-family: var(--es-font-mono); font-size: var(--es-text-sm); color: var(--es-fg-2);
  padding: 2px 8px; border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
}
/* Implied modulation (design B, subtle) \u2014 a quiet per-chord key tag + a faint
   tint under the span; no divider, no line split, can start mid-bar. */
.es-ls-chord.in-keyarea { box-shadow: inset 0 -2px 0 color-mix(in oklch, var(--es-accent) 35%, transparent); }
.es-ls-keymark {
  position: absolute; top: -7px; left: 4px;
  font-family: var(--es-font-mono); font-size: 9px; font-weight: 600; line-height: 1;
  padding: 1px 4px; border-radius: 999px;
  background: var(--es-accent); color: var(--es-accent-fg); letter-spacing: 0.02em;
}

/* The key-change seam \u2014 one quiet pill, never re-stated on every chord. */
.es-ls-kchange { display: flex; align-items: center; gap: var(--es-space-2); margin: var(--es-space-2) 0; }
.es-ls-kchange-ln { height: 1px; flex: 1; background: var(--es-border-strong); }
.es-ls-kchange-pill {
  font-family: var(--es-font-mono); font-size: var(--es-text-sm); font-weight: 600;
  padding: 3px 10px; border-radius: 999px; white-space: nowrap;
  border: 1px dashed var(--es-border-strong); color: var(--es-fg-2); background: var(--es-bg-raised);
}

/* \u2500\u2500 Runtime provenance & gating \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The suite ships one UI into three deployments: a standalone webapp, a
   desktop plugin, and an iPad AUv3. Some controls only make sense in one
   context. Three orthogonal gates mark them, and runtime code toggles
   [hidden] on the gate:

     [data-feat="web"]         web-only FEATURES   (pattern DB, Web Audio)
     [data-feat="host"]        plugin-only panels  (host sync, automation)
     [data-chrome="standalone"] webapp-only CHROME (this block)

   "Standalone chrome" is the surface for controls a plugin host normally
   owns \u2014 MIDI/audio device routing, the app's own transport \u2014 that a
   webapp with no host must supply itself. It is the complement of
   [data-feat="host"]: where there is no host, this appears. Instance #1
   is the MIDI device selectors below; pin .es-device-bar inside an
   .es-section at the top of the control rail. */
[data-chrome][hidden],
[data-feat][hidden] { display: none !important; }

/* Provenance badge: rides a section summary to label where a control
   comes from. Colour pairs with the word \u2014 never identifies alone. */
.feat-badge {
  font-family: var(--es-font-mono);
  font-size: 9px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  margin-left: auto;
}
/* Badge TEXT is a darkened take on each dimension hue (a11y pass): the raw
   dim colours sit ~3:1 on their own tints \u2014 under AA for 9px text. Same hue
   family, deepened until \u22654.5:1 on the tint. Dark theme reverts to the raw
   hues (they clear 4.5:1 on the dark mixes). */
.feat-badge.web { background: var(--es-dim-breath-tint); color: #2b619f; }
.feat-badge.host { background: var(--es-dim-pressure-tint); color: #8a561d; }
.feat-badge.standalone { background: var(--es-dim-slide-tint); color: #71407f; }
[data-theme="dark"] .feat-badge.web { background: color-mix(in oklab, var(--es-dim-breath) 24%, transparent); color: #8db9ea; }
[data-theme="dark"] .feat-badge.host { background: color-mix(in oklab, var(--es-dim-pressure) 26%, transparent); color: #e9a95e; }
[data-theme="dark"] .feat-badge.standalone { background: color-mix(in oklab, var(--es-dim-slide) 26%, transparent); color: #cf9ce2; }

/* \u2500\u2500 Standalone chrome: device selectors \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   .es-device-bar  \u2014 a stack of device endpoints (the surface)
   .es-device-select \u2014 one labelled endpoint: head (icon \xB7 name \xB7 status)
                       over a <select>, with a connection state.
   States carried on [data-state]:  connected | empty
   The status LED always rides with a word (no colour-only signalling),
   and the empty state replaces the <select> with a clear message. */
.es-device-bar {
  display: flex;
  flex-direction: column;
  gap: var(--es-space-3);
}

.es-device-select {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.es-device-select-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--es-fg-muted);
}
.es-device-icon {
  width: 15px;
  height: 15px;
  flex: none;
  color: var(--es-fg-2);
  display: inline-flex;
}
.es-device-icon svg { width: 100%; height: 100%; display: block; }
.es-device-name { white-space: nowrap; }

/* connection status \u2014 LED + word, right-aligned, never colour alone */
.es-device-status {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--es-text-xs);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: none;
  color: var(--es-fg-muted);
}
.es-device-led {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  background: var(--es-border-strong);
}
.es-device-select[data-state="connected"] .es-device-status { color: var(--es-dim-expr); }
.es-device-select[data-state="connected"] .es-device-led { background: var(--es-dim-expr); }

.es-device-select select.es-control { width: 100%; }

/* empty state \u2014 replaces the <select> when no devices are present */
.es-device-empty {
  min-height: var(--es-ctl-h);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 var(--es-space-3);
  border: 1px dashed var(--es-border-strong);
  border-radius: var(--es-radius-sm);
  background: var(--es-bg-sunken);
  color: var(--es-fg-muted);
  font-size: var(--es-text-sm);
}
.es-device-select[data-state="empty"] select.es-control { display: none; }
.es-device-select:not([data-state="empty"]) .es-device-empty { display: none; }

/* \u2500\u2500 The shared frame (consistency pass, 2026-07) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   One frame for all ten apps: a chrome bar with named slots \u2014 brand
   (left) \xB7 optional transport (center, host-owned in plugins) \xB7 the
   global-controls cluster (right). The cluster order is fixed
   everywhere: Display and play \xB7 MIDI \xB7 Library. Stable identities:
   #display-toggle #midi-chip #library-toggle. The
   Library slot opens the LibraryBrowser below (Design pass \xB7 Q2) \u2014 the
   two design efforts converged on that one surface; this block is only
   the surrounding chrome (bar, cluster, popover), not a competing
   saved-item pattern.
   Spec: the "Shared Frame \u2014 Consistency Pass" design document. */

.es-shellbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; min-height: 52px;
  padding: 8px 14px; background: var(--es-bg-raised);
  border-bottom: 1px solid var(--es-border);
}
.es-shellbar .brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.es-shellbar .brand img { width: 26px; height: 26px; border-radius: 7px; }
.es-shellbar .brand .nm { font-weight: 600; letter-spacing: -0.01em; white-space: nowrap; }
.es-shellbar .brand .k { font-size: var(--es-text-xs); color: var(--es-fg-muted); white-space: nowrap; }
.es-shellbar .mid { flex: 1 1 auto; display: flex; justify-content: center; min-width: 0; }

/* THE global-controls cluster \u2014 same order, every app:
   Display and play \xB7 MIDI \xB7 Library. Wraps (never clips) when the host rail
   is too narrow for all four in one row \u2014 every control stays reachable;
   see .mc-sidebar-header / .topbar for the sidebar-header wrap partner. */
.es-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: none; }
.es-cluster .es-btn { display: inline-flex; align-items: center; gap: 7px;
  font-size: var(--es-text-sm); font-weight: 500; white-space: nowrap; cursor: pointer; }
.es-cluster .glyph { font-size: 13px; line-height: 1; }

/* archetype D \u2014 chrome-less canvas gets a floating cluster */
.es-float-bar {
  position: absolute; top: 12px; right: 12px; z-index: 5;
  display: flex; align-items: center; gap: 8px;
  padding: 6px 8px; border-radius: var(--es-radius-md);
  background: color-mix(in oklab, var(--es-bg-raised) 88%, transparent);
  border: 1px solid var(--es-border); box-shadow: var(--es-shadow);
  backdrop-filter: blur(8px);
}

/* MIDI status chip (cluster slot 2) \u2014 LED always rides with the word */
.midi-led { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--es-border-strong); }
.midi-chip[data-state="connected"] .midi-led { background: var(--es-dim-expr); }
.midi-chip[data-state="unavailable"] .midi-led { background: var(--es-danger); }
.midi-chip svg { flex: none; }

/* Library chip counter (cluster slot 4) */
.lib-count-badge { font-family: var(--es-font-mono); font-size: 10px; padding: 0 5px;
  border-radius: 999px; background: var(--es-border); color: var(--es-fg-2); }

/* popover (the MIDI panel's home off the chip) */
.pop-anchor { position: relative; }
.es-popover {
  position: absolute; top: calc(100% + 8px); right: 0; z-index: 50; width: 300px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: 0 14px 40px rgba(28,25,20,0.16);
  padding: var(--es-space-3);
}
[data-theme="dark"] .es-popover { box-shadow: 0 14px 40px rgba(0,0,0,0.5); }
.es-popover .pop-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.es-popover .pop-head .es-eyebrow { flex: 1; }

/* Display and play panel (cluster slot 1) \u2014 a disclosure that opens in
   place under its button. Native radios in fieldsets; every choice is a
   whole-label target, at least the control height, and focus always shows.
   Sized in rem so it grows with the Text size it sets. */
.es-popover.es-prefs {
  box-sizing: border-box; /* the width cap includes padding and border */
  width: min(22rem, calc(100vw - 16px));
  max-height: min(80vh, 40rem); overflow: auto;
  display: flex; flex-direction: column; gap: var(--es-space-3);
}
.es-popover.es-prefs[hidden] { display: none; }
.es-prefs .pop-head { margin-bottom: 0; }
.es-prefs-field { border: 0; margin: 0; padding: 0; min-width: 0; }
.es-prefs-legend {
  padding: 0; margin-bottom: var(--es-space-2);
  font-size: var(--es-text-sm); font-weight: 600; color: var(--es-fg);
}
.es-prefs-choices { display: flex; flex-wrap: wrap; gap: 6px; }
.es-prefs-choice {
  position: relative; display: inline-flex; align-items: center; gap: 6px;
  min-height: var(--es-ctl-h); padding: 0 var(--es-space-3);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg); color: var(--es-fg);
  font-size: var(--es-text-sm); cursor: pointer;
}
.es-prefs-choice:hover { background: var(--es-bg-sunken); }
/* The radio stays a real, focusable radio; its dot is drawn here so the
   chosen state reads by shape (a filled dot and a thicker border) as well
   as by colour. */
.es-prefs-choice input {
  appearance: none; -webkit-appearance: none; margin: 0; flex: none;
  width: 0.875rem; height: 0.875rem; border-radius: 50%;
  border: 2px solid var(--es-fg-muted); background: transparent;
}
.es-prefs-choice input:checked {
  border-color: var(--es-accent);
  background: radial-gradient(circle, var(--es-accent) 0 45%, transparent 50%);
}
.es-prefs-choice:has(input:checked) {
  border: 2px solid var(--es-accent); padding: 0 calc(var(--es-space-3) - 1px);
  background: var(--es-bg-raised); font-weight: 600;
}
.es-prefs-choice:has(input:focus-visible) { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@supports selector(:has(*)) { .es-prefs-choice input:focus-visible { outline: none; } }
.es-prefs-hint, .es-prefs-note {
  margin: var(--es-space-2) 0 0; font-size: var(--es-text-xs); line-height: 1.45; color: var(--es-fg-muted);
}
.es-prefs-foot {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--es-space-2);
  border-top: 1px solid var(--es-border-soft); padding-top: var(--es-space-3);
}
.es-prefs-foot .es-prefs-note { margin: 0; flex: 1 1 12rem; }
.es-display-toggle:focus-visible, .es-prefs-reset:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 LibraryBrowser (Design pass \xB7 Q2) \u2014 the one library-browser pattern.
   Config-driven; scales by count (facet rail hides below the threshold).
   createLibraryBrowser(el, { items, facets, \u2026 }) in components/library-browser.js */
.lib { flex: 1; min-height: 0; display: grid; grid-template-columns: 232px 1fr; }
.lib.no-facets { grid-template-columns: 1fr; }

.lib-facets { border-right: 1px solid var(--es-border); background: var(--es-bg-raised);
  overflow: auto; padding: 12px 12px 24px; }
.facet-search-hint { font-size: 11px; color: var(--es-fg-muted); margin: 0 2px 10px; line-height: 1.4; }
.facet-group { margin-bottom: 6px; }
.facet-group > summary {
  list-style: none; cursor: pointer; display: flex; align-items: center; gap: 6px;
  font-size: 10px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600;
  color: var(--es-fg-muted); padding: 8px 4px 6px;
}
.facet-group > summary::-webkit-details-marker { display: none; }
.facet-group > summary::before { content: "\u25B8"; font-size: 9px; transition: transform var(--es-motion-fast); color: var(--es-fg-muted); }
.facet-group[open] > summary::before { transform: rotate(90deg); }
.facet-group > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.facet-row {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 5px 8px; border: 0; background: transparent; cursor: pointer;
  border-radius: 7px; text-align: left; color: var(--es-fg-2); font-size: var(--es-text-sm);
}
.facet-row:hover { background: var(--es-bg-sunken); }
.facet-row .box {
  width: 15px; height: 15px; flex: none; border: 1.5px solid var(--es-border-strong);
  border-radius: 4px; display: inline-flex; align-items: center; justify-content: center;
  color: var(--es-accent-fg); font-size: 11px;
}
.facet-row[aria-pressed="true"] .box { background: var(--es-accent); border-color: var(--es-accent); }
.facet-row[aria-pressed="true"] { color: var(--es-fg); font-weight: 500; }
.facet-row .lbl { flex: 1; display: flex; align-items: center; gap: 7px; min-width: 0; }
.facet-row .lbl .nm { overflow-wrap: anywhere; line-height: 1.3; }   /* a facet's name in full, wrapped when long */
.facet-row .cnt { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); font-variant-numeric: tabular-nums; }
.facet-row:disabled { opacity: 0.4; cursor: default; }
.facet-row:disabled:hover { background: transparent; }
.facet-row:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; }

.lib-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.lib-toolbar { flex: none; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 12px 16px; border-bottom: 1px solid var(--es-border-soft); }
.lib-title { font-weight: 600; font-size: var(--es-text-lg); letter-spacing: -0.01em; }
.lib-count { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted);
  font-variant-numeric: tabular-nums; }

.search-wrap { position: relative; flex: 1 1 260px; min-width: 180px; }
.search-input {
  width: 100%; height: 34px; padding: 0 32px 0 32px; border-radius: var(--es-radius-sm);
  border: 1px solid var(--es-border-strong); background: var(--es-bg-sunken); color: var(--es-fg);
  font-family: inherit; font-size: var(--es-text-md);
}
.search-input:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.search-input::-webkit-search-cancel-button { display: none; }
.search-wrap .ico { position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px; color: var(--es-fg-muted); pointer-events: none; }
.search-wrap .ico svg { width: 100%; height: 100%; }
.search-wrap .clr { position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 22px; height: 22px; border: 0; background: transparent; color: var(--es-fg-muted);
  cursor: pointer; border-radius: 6px; font-size: 15px; }
.search-wrap .clr:hover { background: var(--es-border); color: var(--es-fg); }
.ac-menu {
  position: absolute; z-index: 40; top: calc(100% + 5px); left: 0; right: 0;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: var(--es-shadow); overflow: hidden; padding: 5px;
}
.ac-sec { font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--es-fg-muted);
  font-weight: 600; padding: 8px 10px 4px; }
.ac-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 8px;
  cursor: pointer; font-size: var(--es-text-sm); color: var(--es-fg-2); }
.ac-item .cnt { margin-left: auto; font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); }
.ac-item.active, .ac-item:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.ac-item mark { background: var(--es-dim-bend-tint); color: var(--es-fg); border-radius: 3px; padding: 0 1px; }
:root[data-theme="dark"] .ac-item mark { background: color-mix(in oklab, var(--es-dim-bend) 30%, transparent); }

.sort-sel { height: 34px; border-radius: var(--es-radius-sm); border: 1px solid var(--es-border-strong);
  background: var(--es-bg-raised); color: var(--es-fg); font-family: inherit; font-size: var(--es-text-sm);
  padding: 0 8px; cursor: pointer; }
.sort-sel:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }

.front-doors { display: inline-flex; gap: 7px; }
.fd {
  display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px;
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); color: var(--es-fg); font-size: var(--es-text-sm);
  font-weight: 600; cursor: pointer; white-space: nowrap;
}
.fd:hover { background: var(--es-bg-sunken); }
.fd.primary { background: var(--es-accent); color: var(--es-accent-fg); border-color: var(--es-accent); }
.fd.primary:hover { filter: brightness(0.96); background: var(--es-accent); }
.fd:focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
.fd svg { width: 15px; height: 15px; }

.chips-row { flex: none; display: flex; flex-wrap: wrap; gap: 7px; align-items: center;
  padding: 10px 16px; border-bottom: 1px solid var(--es-border-soft); }
.chips-row:empty { display: none; }
.fchip {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 6px 3px 10px;
  border-radius: 999px; background: var(--es-bg-sunken); border: 1px solid var(--es-border);
  font-size: var(--es-text-sm); color: var(--es-fg-2);
}
.fchip .k { color: var(--es-fg-muted); font-size: 11px; }
.fchip button { border: 0; background: transparent; color: var(--es-fg-muted); cursor: pointer;
  width: 18px; height: 18px; border-radius: 50%; font-size: 13px; line-height: 1; }
.fchip button:hover { background: var(--es-border); color: var(--es-fg); }
.chips-clear { border: 0; background: transparent; color: var(--es-accent); font-size: var(--es-text-sm);
  cursor: pointer; font-weight: 500; padding: 4px 6px; }
.chips-clear:hover { text-decoration: underline; }

.lib-list { flex: 1 1 auto; overflow: auto; padding: 6px 8px 20px; }
.lib-row {
  display: grid; grid-template-columns: 24px 1fr auto; align-items: center; gap: 12px;
  padding: 9px 10px; border-radius: var(--es-radius-sm); cursor: default;
  border: 1px solid transparent;
}
.lib.no-fav .lib-row { grid-template-columns: 1fr auto; }
.lib-row:hover { background: var(--es-bg-raised); border-color: var(--es-border-soft); }
.lib-row.sel { background: var(--es-bg-raised); border-color: var(--es-border); }
.fav-btn { width: 24px; height: 24px; border: 0; background: transparent; cursor: pointer;
  color: var(--es-border-strong); font-size: 16px; border-radius: 6px; line-height: 1; }
.fav-btn:hover { background: var(--es-bg-sunken); }
.fav-btn[aria-pressed="true"] { color: var(--es-dim-bend); }
.fav-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.row-main { min-width: 0; }
.row-name { font-size: var(--es-text-md); font-weight: 500; letter-spacing: -0.01em;
  line-height: 1.3; overflow-wrap: anywhere; }   /* names wrap rather than end in an ellipsis */
.row-name input { font: inherit; font-weight: 500; width: 100%; border: 1px solid var(--es-accent);
  border-radius: 6px; padding: 2px 6px; background: var(--es-bg); color: var(--es-fg); }
.row-meta { display: flex; align-items: center; gap: 10px; margin-top: 3px; flex-wrap: wrap; }
.cat-badge { font-size: var(--es-text-xs); font-weight: 600; padding: 1px 8px; border-radius: 999px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border); color: var(--es-fg-2); }
.dims { display: inline-flex; align-items: center; gap: 6px; }
.dim-pip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--es-fg-muted); }
.dim-pip .es-dot { width: 8px; height: 8px; }
.row-tags { display: inline-flex; gap: 5px; flex-wrap: wrap; }
.row-tag { font-size: 11px; color: var(--es-fg-muted); }
.row-tag::before { content: "#"; opacity: 0.5; }
.row-submeta { font-size: 11px; color: var(--es-fg-muted); font-family: var(--es-font-mono);
  font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-date { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); }
.row-stars { color: var(--es-dim-bend); font-size: 12px; letter-spacing: 1px; }
.row-stars .off { color: var(--es-border-strong); }
.row-right { display: flex; align-items: center; gap: 10px; }
.src-tag { font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 600;
  color: var(--es-fg-muted); }
.row-actions { position: relative; }
.kebab { width: 30px; height: 30px; border: 1px solid transparent; background: transparent;
  border-radius: 7px; cursor: pointer; color: var(--es-fg-muted); font-size: 17px; line-height: 1;
  opacity: 0; }
.lib-row:hover .kebab, .kebab[aria-expanded="true"] { opacity: 1; }
.kebab:hover { background: var(--es-bg-sunken); color: var(--es-fg); border-color: var(--es-border); }
.kebab:focus-visible { opacity: 1; outline: var(--es-focus-ring); outline-offset: 1px; }
.menu {
  position: absolute; right: 0; top: calc(100% + 4px); z-index: 30; min-width: 168px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: var(--es-shadow); padding: 5px;
}
.menu button { display: flex; align-items: center; gap: 10px; width: 100%; border: 0;
  background: transparent; color: var(--es-fg); font-size: var(--es-text-sm); padding: 8px 10px;
  border-radius: 7px; cursor: pointer; text-align: left; }
.menu button:hover { background: var(--es-bg-sunken); }
.menu button.danger { color: var(--es-danger); }
.menu button.danger:hover { background: color-mix(in oklab, var(--es-danger) 12%, var(--es-bg-raised)); }
.menu .sep { height: 1px; background: var(--es-border-soft); margin: 4px 2px; }
.menu button svg { width: 15px; height: 15px; flex: none; opacity: 0.75; }

.empty { padding: 40px 24px; text-align: center; color: var(--es-fg-muted); max-width: 520px; margin: 0 auto; }
.empty .em-title { font-family: var(--es-font-serif); font-style: italic; font-size: 1.5rem; color: var(--es-fg-2); }
.empty p { line-height: 1.5; text-wrap: pretty; }
.suggest {
  margin: 4px 16px 14px; padding: 12px 14px; border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md); background: var(--es-bg-raised);
}
.suggest[hidden] { display: none; }
.suggest .sg-head { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
  font-weight: 600; color: var(--es-fg-muted); margin-bottom: 8px; display: flex; align-items: center; gap: 7px; }
.suggest .sg-items { display: flex; gap: 8px; flex-wrap: wrap; }
.sg-item { display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; border-radius: 999px;
  border: 1px solid var(--es-border-strong); background: var(--es-bg); font-size: var(--es-text-sm);
  cursor: pointer; color: var(--es-fg-2); }
.sg-item:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.sg-item .es-dot { width: 8px; height: 8px; }

/* \u2500\u2500 Toast \u2014 the ONE destructive-action idiom (Design pass \xB7 Q4).
   toast(text, { undo }) in components/toast.js */
.toasts { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 90;
  display: flex; flex-direction: column; gap: 8px; align-items: center; }
.toast {
  display: flex; align-items: center; gap: 14px; padding: 10px 12px 10px 15px;
  background: var(--es-fg); color: var(--es-bg); border-radius: var(--es-radius-sm);
  box-shadow: 0 10px 30px rgba(28,25,20,0.22); font-size: var(--es-text-sm); max-width: 460px;
  animation: toast-in var(--es-motion-base);
}
@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.toast .undo { border: 1px solid color-mix(in oklab, var(--es-bg) 45%, transparent); background: transparent;
  color: var(--es-bg); font-weight: 600; font-size: var(--es-text-sm); padding: 5px 12px;
  border-radius: 7px; cursor: pointer; }
.toast .undo:hover { background: color-mix(in oklab, var(--es-bg) 18%, transparent); }
.toast .x { border: 0; background: transparent; color: color-mix(in oklab, var(--es-bg) 65%, transparent);
  cursor: pointer; font-size: 15px; width: 22px; height: 22px; border-radius: 5px; }
.toast .x:hover { color: var(--es-bg); }
.toast .ttext b { font-weight: 600; }

/* LibraryBrowser \xB7 compact \u2014 narrow rails (Serpe/MIDIcurator sidebars):
   single column; facets collapse into a bar above the list. */
.lib.compact { display: block; overflow: auto; flex: none; max-height: 480px; min-height: 0; }
.lib.compact .lib-main { height: auto; }
.lib.compact .lib-toolbar { padding: 8px 4px; gap: 7px; }
.lib.compact .lib-title { font-size: var(--es-text-md); }
.lib.compact .search-wrap { flex: 1 1 140px; min-width: 120px; }
.lib.compact .lib-list { overflow: visible; padding: 4px 0 8px; }
.lib.compact .lib-row { grid-template-columns: 1fr auto; gap: 8px; padding: 6px 8px; }
.lib.compact.no-fav .lib-row { grid-template-columns: 1fr auto; }
.lib.compact .kebab { opacity: 1; width: 26px; height: 26px; font-size: 15px; }
.lib.compact .chips-row { padding: 6px 2px; }
.lib-filters { border: 1px solid var(--es-border); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); margin-bottom: 8px; }
.lib-filters > summary {
  list-style: none; cursor: pointer; padding: 8px 12px; font-size: 10px;
  letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted);
  display: flex; align-items: center; gap: 6px;
}
.lib-filters > summary::-webkit-details-marker { display: none; }
.lib-filters > summary::before { content: "\u25B8"; font-size: 9px; transition: transform var(--es-motion-fast); }
.lib-filters[open] > summary::before { transform: rotate(90deg); }
.lib-filters > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.lib-filters-body { padding: 2px 10px 10px; }
.lib-filters-body .facet-search-hint { display: none; }

/* \u2500\u2500 Tabs \u2014 the ONE tab idiom (design audit 2026-07-19 \xB7 F10) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Ink-filled active tab, quiet outline otherwise; CSS-only (bring your own
   state). First adopter: PitchFold; Vane's segmented bar converges at its
   next UI touch. */
.es-tabs{display:inline-flex;gap:6px}
.es-tabs .es-tab{
  padding:4px 12px;font-size:11px;border-radius:5px;cursor:pointer;
  font-family:inherit;transition:background 100ms;
  border:1px solid var(--es-border);background:transparent;color:var(--es-fg);
}
.es-tabs .es-tab[aria-selected="true"]{
  background:var(--es-fg);color:var(--es-bg-raised);border-color:var(--es-fg);
}
.es-tabs .es-tab:focus-visible{outline:var(--es-focus-ring);outline-offset:2px}

/* \u2500\u2500 .es-sr-only \u2014 visually hidden, still in the accessibility tree \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   For the page's structural heading when the visible design has no room for
   one (WCAG 1.3.1 / axe \`page-has-heading-one\`). NOT \`display:none\` and NOT
   \`visibility:hidden\` \u2014 both remove the element from the a11y tree, which is
   the opposite of the point. The clip+1px technique keeps it announced.
   Paired with a landmark (\`<header class="es-sr-only"><h1>\u2026\`) so the heading
   itself doesn't then land outside any landmark (axe \`region\`). */
.es-sr-only{
  position:absolute;width:1px;height:1px;padding:0;margin:-1px;
  overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);
  white-space:nowrap;border:0;
}

/* Piano roll's notes as text (components/piano-roll.js): a quiet disclosure
   under the roll. The summary is a real control, so it keeps the suite's
   touch-target height. */
.es-piano-roll-notes { margin-top: 4px; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-piano-roll-notes > summary {
  cursor: pointer; min-height: var(--es-touch-target);
  display: flex; align-items: center; gap: 4px; width: max-content;
}
.es-piano-roll-list { margin: 0; padding-left: 1.5em; max-height: 12em; overflow: auto; }

/* \u2500\u2500 Transport \u2014 the suite's one playback control (components/transport.js) \u2500\u2500
   DrawnQurve's direction-and-play segments: ink-filled lit segment, a dot
   that is green while playing and muted otherwise. The state is never the
   dot alone: a visible word sits beside it and each segment's name says it.
   Segments keep the touch-target height on coarse pointers. */
.es-transport {
  display: inline-flex; flex-wrap: wrap; align-items: center;
  gap: var(--es-space-2); font-size: var(--es-text-sm); color: var(--es-fg);
}
.es-transport-seg {
  display: inline-flex; border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-sm); overflow: hidden; background: var(--es-bg-raised);
}
.es-transport-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-width: 36px; min-height: var(--es-ctl-h); padding: 0 10px;
  border: none; background: transparent; color: var(--es-fg-muted);
  cursor: pointer; font: inherit;
}
.es-transport-btn + .es-transport-btn { border-left: 1px solid var(--es-border-strong); }
.es-transport-btn:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-transport-btn.es-active { background: var(--es-fg); color: var(--es-bg-raised); }
.es-transport-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
.es-transport-dot {
  display: none; position: absolute; right: 2px; bottom: 2px;
  width: 9px; height: 9px; border-radius: 50%;
  border: 1.5px solid var(--es-bg-raised);
  background: var(--es-playing-off, oklch(78% 0.05 60));
}
.es-transport-btn.es-active .es-transport-dot { display: block; }
.es-transport[data-status="playing"] .es-transport-dot {
  background: var(--es-playing, oklch(78% 0.15 140));
}
.es-transport-word { min-width: 4.5em; color: var(--es-fg-muted); }
.es-transport[data-status="playing"] .es-transport-word { color: var(--es-fg); }
.es-transport-clock, .es-transport-loop, .es-transport-tempo {
  display: inline-flex; align-items: center; gap: var(--es-space-1);
}
.es-transport-tempo input { width: 4.5em; }
.es-transport-length { width: 9em; accent-color: var(--es-accent); }
.es-transport-loop output { min-width: 4.5em; }
.es-transport [hidden] { display: none; }
@media (pointer: coarse) {
  .es-transport-btn { min-width: var(--es-touch-target); min-height: var(--es-touch-target); }
}
.es-transport-pos { min-width: 8.5em; color: var(--es-fg-2); }

/* \u2500\u2500 PresetBrowser (2026-12-24, LIBRARY_SPEC \xA713) \u2014 the one way to choose a sound.
   Finding as the library browser does, choosing by playing as Vane does.
   createPresetBrowser(el, { presets, \u2026 }) in components/preset-browser.js.
   Only tokens here: a piece keeps its look by setting the --es-* it overrides. */
.pb { display: flex; flex-direction: column; gap: 8px; min-height: 0; color: var(--es-fg); font-size: var(--es-text-sm); }
.pb-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.pb-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pb-title { font-weight: 600; font-size: var(--es-text-md); }
.pb-count, .pb-n { font-family: var(--es-font-mono); font-variant-numeric: tabular-nums; color: var(--es-fg-muted); font-size: var(--es-text-xs); }
.pb-search { position: relative; flex: 1 1 12rem; min-width: 0; }
.pb-q, .pb-sort, .pb-tagin, .pb-newset-name {
  font: inherit; color: var(--es-fg); background: var(--es-bg-sunken); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-sm); min-height: var(--es-ctl-h); padding: 4px 10px; }
.pb-q { width: 100%; box-sizing: border-box; }
.pb-ac { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 4px; list-style: none;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm); box-shadow: var(--es-shadow); }
.pb-ac li { display: flex; gap: 8px; align-items: baseline; padding: 6px 8px; border-radius: 6px; cursor: pointer; }
.pb-ac li.active, .pb-ac li:hover { background: var(--es-bg-sunken); }
.pb-ac .pb-k { color: var(--es-fg-muted); font-size: var(--es-text-xs); flex: 1; }
.pb-btn, .pb-set, .pb-val, .pb-qp, .pb-r {
  font: inherit; color: var(--es-fg); background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: 999px; min-height: var(--es-ctl-h); padding: 2px 12px; cursor: pointer; }
.pb-btn.quiet { border-color: transparent; background: transparent; }
.pb-set[aria-pressed="true"], .pb-val[aria-pressed="true"] { background: var(--es-accent); color: var(--es-accent-fg); border-color: var(--es-accent); }
.pb-set[aria-pressed="true"] .pb-n, .pb-val[aria-pressed="true"] .pb-n { color: inherit; }
.pb-val:disabled { color: var(--es-fg-faint); cursor: default; }
.pb-sets, .pb-chips, .pb-qrow, .pb-vals, .pb-rate, .pb-inset, .pb-words, .pb-newset { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.pb-glabel { font-size: 10px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted); margin-right: 4px; }
.pb-filters > summary { cursor: pointer; font-weight: 600; padding: 4px 2px; }
.pb-rail { display: grid; gap: 10px; padding: 8px 2px; }
.pb-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px 2px 10px; border-radius: 999px; background: var(--es-bg-sunken); border: 1px solid var(--es-border); }
.pb-chip .pb-k { color: var(--es-fg-muted); }
.pb-chip button { font: inherit; border: 0; background: transparent; color: var(--es-fg); cursor: pointer; min-width: 24px; min-height: 24px; border-radius: 999px; }
.pb-qp[aria-current="true"] { border-color: var(--es-accent); }
.pb-list { list-style: none; margin: 0; padding: 4px; overflow: auto; flex: 1 1 auto; min-height: 8rem;
  border: 1px solid var(--es-border); border-radius: var(--es-radius-sm); background: var(--es-bg); }
.pb-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 8px 10px; border-radius: var(--es-radius-sm); border: 1px solid transparent; cursor: pointer; }
.pb-row:hover { background: var(--es-bg-raised); }
.pb-row.active { border-color: var(--es-border-strong); background: var(--es-bg-raised); }
.pb-list:focus-visible .pb-row.active { outline: var(--es-focus-ring); outline-offset: -2px; }
.pb-row.cur { border-color: var(--es-accent); }
.pb-grp { display: block; }
.pb-grp + .pb-grp { margin-top: 6px; }
.pb-ghead { position: sticky; top: -4px; z-index: 1; padding: 6px 10px 4px; background: var(--es-bg); font-size: 10px; letter-spacing: 0.13em;
  text-transform: uppercase; font-weight: 700; color: var(--es-fg-muted); border-bottom: 1px solid var(--es-border); }
.pb-sub { list-style: none; margin: 0; padding: 0; }
.pb-name { font-weight: 500; font-size: var(--es-text-md); overflow-wrap: anywhere; }
.pb-name mark { background: color-mix(in srgb, var(--es-dim-bend) 32%, transparent); color: inherit; border-radius: 3px; }
.pb-fav, .pb-stars, .pb-r.on, .pb-star.on { color: var(--es-dim-bend); }
.pb-fav { margin-right: 4px; }
.pb-stars { grid-row: 1; grid-column: 2; letter-spacing: 1px; font-size: 12px; }
.pb-stars .off { color: var(--es-border-strong); }
.pb-facts { grid-column: 1 / -1; color: var(--es-fg-muted); font-size: var(--es-text-xs); }
.pb-tags { grid-column: 1 / -1; display: flex; gap: 4px; flex-wrap: wrap; }
.pb-tag { display: inline-flex; align-items: center; gap: 2px; font-size: var(--es-text-xs); padding: 0 8px; border-radius: 999px; background: var(--es-bg-sunken); color: var(--es-fg-2); }
.pb-tag button { border: 0; background: transparent; color: inherit; cursor: pointer; min-width: 24px; min-height: 24px; }
.pb-edited { font-size: var(--es-text-xs); color: var(--es-danger); font-weight: 600; }
.pb-empty { padding: 16px; color: var(--es-fg-muted); }
.pb-now { border-top: 1px solid var(--es-border); padding-top: 8px; display: grid; gap: 6px; }
.pb-now-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pb-now-name { font-weight: 600; font-size: var(--es-text-md); }
.pb-now-facts, .pb-hint { margin: 0; color: var(--es-fg-muted); }
.pb-r { min-width: var(--es-ctl-h); padding: 0; color: var(--es-border-strong); }
.pb-terms { margin: 0; display: grid; gap: 4px; }
.pb-terms dt { font-weight: 600; display: inline; }
.pb-terms dd { display: inline; margin: 0 0 0 6px; color: var(--es-fg-2); }
.pb-comparing .pb-now-name::after { content: " (hearing the one before)"; color: var(--es-fg-muted); font-weight: 400; }
.pb :is(button, input, select, summary):focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.pb-list:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@media (pointer: coarse) { .pb-btn, .pb-set, .pb-val, .pb-qp, .pb-r, .pb-q { min-height: var(--es-touch-target); } }
`,sr={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <rect x="232" y="200" width="560" height="624" rx="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <line x1="312" y1="640" x2="712" y2="640" stroke="#ddd6ca" stroke-width="14"/>
  <line x1="312" y1="720" x2="600" y2="720" stroke="#ddd6ca" stroke-width="14"/>
  <text x="512" y="500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="300" fill="#2d2b27">C<tspan fill="#7a4cff">\u2206</tspan></text>
</svg>`,consort:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="200" y1="512" x2="420" y2="512" stroke="#2d2b27" stroke-width="34" stroke-linecap="round"/>
  <g fill="none" stroke-width="30" stroke-linecap="round">
    <path d="M 420 512 C 520 512 520 300 620 300 L 790 300" stroke="#c39529" stroke-width="38"/>
    <path d="M 420 512 C 520 512 520 442 620 442 L 790 442" stroke="#2d2b27"/>
    <path d="M 420 512 C 520 512 520 582 620 582 L 790 582" stroke="#2d2b27"/>
    <path d="M 420 512 C 520 512 520 724 620 724 L 790 724" stroke="#2d2b27"/>
  </g>
  <circle cx="420" cy="512" r="40" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
  <circle cx="800" cy="300" r="56" fill="#c39529" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="442" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="582" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="724" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,cushion:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <!-- Cushion: a cushion, and the room's reflections rising from it, fading as they come later (the MTILT Suite
       icon family: paper tile, ink outline, the suite's colours; render with the suite's render-icon.swift) -->
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="236" y1="372" x2="236" y2="186" stroke="#2f66a5" stroke-opacity="1.00" stroke-width="20" stroke-linecap="round"/>
  <line x1="282" y1="372" x2="282" y2="216" stroke="#2f66a5" stroke-opacity="0.96" stroke-width="20" stroke-linecap="round"/>
  <line x1="318" y1="372" x2="318" y2="222" stroke="#2f66a5" stroke-opacity="0.92" stroke-width="20" stroke-linecap="round"/>
  <line x1="352" y1="372" x2="352" y2="250" stroke="#2f66a5" stroke-opacity="0.88" stroke-width="20" stroke-linecap="round"/>
  <line x1="380" y1="372" x2="380" y2="269" stroke="#2f66a5" stroke-opacity="0.85" stroke-width="20" stroke-linecap="round"/>
  <line x1="410" y1="372" x2="410" y2="272" stroke="#2f66a5" stroke-opacity="0.81" stroke-width="20" stroke-linecap="round"/>
  <line x1="436" y1="372" x2="436" y2="271" stroke="#2f66a5" stroke-opacity="0.77" stroke-width="20" stroke-linecap="round"/>
  <line x1="462" y1="372" x2="462" y2="286" stroke="#2f66a5" stroke-opacity="0.73" stroke-width="20" stroke-linecap="round"/>
  <line x1="486" y1="372" x2="486" y2="297" stroke="#2f66a5" stroke-opacity="0.69" stroke-width="20" stroke-linecap="round"/>
  <line x1="510" y1="372" x2="510" y2="316" stroke="#2f66a5" stroke-opacity="0.65" stroke-width="20" stroke-linecap="round"/>
  <line x1="532" y1="372" x2="532" y2="318" stroke="#2f66a5" stroke-opacity="0.62" stroke-width="20" stroke-linecap="round"/>
  <line x1="556" y1="372" x2="556" y2="329" stroke="#2f66a5" stroke-opacity="0.58" stroke-width="20" stroke-linecap="round"/>
  <line x1="578" y1="372" x2="578" y2="335" stroke="#2f66a5" stroke-opacity="0.54" stroke-width="20" stroke-linecap="round"/>
  <line x1="600" y1="372" x2="600" y2="340" stroke="#2f66a5" stroke-opacity="0.50" stroke-width="20" stroke-linecap="round"/>
  <line x1="620" y1="372" x2="620" y2="343" stroke="#2f66a5" stroke-opacity="0.46" stroke-width="20" stroke-linecap="round"/>
  <line x1="642" y1="372" x2="642" y2="341" stroke="#2f66a5" stroke-opacity="0.42" stroke-width="20" stroke-linecap="round"/>
  <line x1="662" y1="372" x2="662" y2="346" stroke="#2f66a5" stroke-opacity="0.38" stroke-width="20" stroke-linecap="round"/>
  <line x1="684" y1="372" x2="684" y2="349" stroke="#2f66a5" stroke-opacity="0.35" stroke-width="20" stroke-linecap="round"/>
  <line x1="704" y1="372" x2="704" y2="352" stroke="#2f66a5" stroke-opacity="0.31" stroke-width="20" stroke-linecap="round"/>
  <line x1="724" y1="372" x2="724" y2="357" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="744" y1="372" x2="744" y2="359" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="764" y1="372" x2="764" y2="359" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="784" y1="372" x2="784" y2="361" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <path d="M 196 452 Q 512 520 828 452 Q 772 640 828 828 Q 512 760 196 828 Q 252 640 196 452 Z"
        fill="#d28330" stroke="#2d2b27" stroke-width="16" stroke-linejoin="round"/>
  <path d="M 512 640 L 300 530 M 512 640 L 724 530 M 512 640 L 300 750 M 512 640 L 724 750" stroke="#2d2b27" stroke-opacity="0.28" stroke-width="10" stroke-linecap="round"/>
  <circle cx="512" cy="640" r="26" fill="#fcfbf7" stroke="#2d2b27" stroke-width="12"/>
</svg>`,drawnqurve:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 216 736 C 340 736 330 420 470 420 C 610 420 570 620 700 560 C 762 531 790 452 800 372"
        fill="none" stroke="#2d2b27" stroke-width="34" stroke-linecap="round"/>
  <circle cx="216" cy="736" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="372" r="58" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
</svg>`,"exquisite-fingerings":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="16" stroke-linejoin="round">
    <polygon points="512,180 688,282 688,486 512,588 336,486 336,282" fill="#fcfbf7"/>
    <polygon points="336,486 512,588 512,792 336,894 160,792 160,588" fill="#fcfbf7" transform="translate(0,-102)"/>
    <polygon points="688,486 864,588 864,792 688,894 512,792 512,588" fill="#c39529" transform="translate(0,-102)"/>
  </g>
  <circle cx="688" cy="690" r="56" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
</svg>`,fieldwork:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g transform="translate(-6 11)">
  <polyline points="150,512 186,512 210,430 240,600 270,446 300,578 330,470 360,512 410,512" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 410 512 C 520 512 540 316 660 316 L 700 316" fill="none" stroke="#2d9d8a" stroke-width="32" stroke-linecap="round"/>
  <path d="M 410 512 C 520 512 540 708 660 708 L 680 708" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round"/>
  <circle cx="790" cy="316" r="92" fill="#fcfbf7" stroke="#2d9d8a" stroke-width="30"/>
  <rect x="700" y="624" width="176" height="168" rx="36" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <circle cx="788" cy="708" r="30" fill="#2d2b27" stroke="#2d2b27" stroke-width="14"/>
  </g>
</svg>`,flue:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <polyline points="176,560 222,560 248,420 276,636 304,444 332,612 360,470 388,580 420,512" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="420" y="372" width="152" height="280" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <path d="M 572 512 C 664 512 660 360 752 360 C 778 360 794 352 806 346" fill="none" stroke="#3b79be" stroke-width="38" stroke-linecap="round"/>
  <circle cx="818" cy="340" r="60" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
</svg>`,gloriarp:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="256" y1="352" x2="256" y2="672" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <path d="M 256 512 C 320 512 340 612 404 612 C 468 612 452 452 516 452 C 584 452 560 660 628 660 C 708 660 676 400 732 368 C 756 354 770 336 784 324"
        fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <circle cx="256" cy="352" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="256" cy="512" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="256" cy="672" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="404" cy="612" r="30" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="516" cy="452" r="38" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="628" cy="660" r="30" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="796" cy="316" r="60" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <g stroke="#2d2b27" stroke-width="22" stroke-linecap="round">
    <line x1="796" y1="192" x2="796" y2="226"/>
    <line x1="884" y1="228" x2="860" y2="252"/>
    <line x1="920" y1="316" x2="886" y2="316"/>
  </g>
</svg>`,menagerie:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="14">
    <rect x="232" y="232" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="528" y="232" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="232" y="528" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="528" y="528" width="264" height="264" rx="56" fill="#7a4cff"/>
  </g>
  <path d="M 272 364 C 302 284 332 284 364 364 C 396 444 426 444 456 364" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round"/>
  <path d="M 568 424 L 660 304 L 660 424 L 752 304" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 272 720 L 272 600 L 364 600 L 364 720 L 456 720 L 456 600" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 568 660 C 590 580 606 580 622 660 C 638 720 650 720 662 660 C 674 620 684 620 694 660 C 704 690 714 690 724 660 L 752 660" fill="none" stroke="#fcfbf7" stroke-width="20" stroke-linecap="round"/>
</svg>`,"midi-din5":`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
  <circle cx="12" cy="12" r="9.2"/>
  <circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/>
</svg>`,midicurator:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <rect x="232" y="312" width="384" height="96" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <rect x="312" y="464" width="480" height="96" rx="48" fill="#2d9d8a" stroke="#2d2b27" stroke-width="14"/>
  <rect x="232" y="616" width="288" height="96" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <path d="M 696 632 l 44 52 84 -104" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,pickpcs:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <circle cx="512.0" cy="244.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="279.9" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="378.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="780.0" cy="512.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="646.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="744.1" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512.0" cy="780.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="744.1" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="646.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="244.0" cy="512.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="378.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="279.9" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512" cy="512" r="96" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,pitchfold:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <circle cx="512.0" cy="244.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="279.9" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="378.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="780.0" cy="512.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="646.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="744.1" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512.0" cy="780.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="744.1" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="646.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="244.0" cy="512.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="378.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="279.9" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512" cy="512" r="30" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
  <path d="M 776 240 Q 668 276 600 348" fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <path d="M 596 296 L 600 348 L 652 350" fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="800" cy="222" r="34" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,practice:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 268 448 C 300 300 420 224 540 232 C 660 240 744 316 764 400" fill="none" stroke="#2d2b27" stroke-width="32" stroke-linecap="round"/>
  <polygon points="720,384 772,452 812,376" fill="#2d2b27"/>
  <path d="M 756 576 C 724 724 604 800 484 792 C 364 784 280 708 260 624" fill="none" stroke="#a35bbf" stroke-width="32" stroke-linecap="round"/>
  <polygon points="304,640 252,572 212,648" fill="#a35bbf"/>
  <circle cx="540" cy="232" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="484" cy="792" r="40" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
</svg>`,proggenie:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <polyline points="240,672 460,560 686,604 814,432" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="240" cy="672" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="240" cy="520" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="460" cy="560" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="460" cy="408" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="686" cy="604" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="686" cy="452" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="814" cy="432" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="814" cy="280" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,"style-gallery":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="14">
    <rect x="260" y="260" width="220" height="220" rx="48" fill="#3b79be"/>
    <rect x="544" y="260" width="220" height="220" rx="48" fill="#d28330"/>
    <rect x="260" y="544" width="220" height="220" rx="48" fill="#2d9d8a"/>
    <rect x="544" y="544" width="220" height="220" rx="48" fill="#fcfbf7"/>
  </g>
</svg>`,"swoop-dark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#202329"/>
  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#ffc0ab" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#dfff81" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#ada6ff" stroke-width="90" stroke-linecap="round"/>
</svg>`,swoop:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#c4513b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#55861b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#6a5cd3" stroke-width="90" stroke-linecap="round"/>
</svg>`,trace:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 176 668 L 336 668 L 336 572 L 512 572 L 512 428 L 688 428 L 688 380 L 848 380" fill="none" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 176 700 C 260 700 280 640 336 620 C 392 600 440 600 480 560 C 520 520 540 440 600 420 C 640 406 652 446 680 446 C 708 446 716 362 744 362 C 772 362 780 420 808 420 C 830 420 838 392 848 390" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="848" cy="390" r="40" fill="#c39529" stroke="#2d2b27" stroke-width="16"/>
</svg>`,workspace:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="16">
    <line x1="496" y1="332" x2="560" y2="332"/>
    <line x1="332" y1="432" x2="332" y2="496"/>
    <line x1="676" y1="552" x2="676" y2="616"/>
    <line x1="432" y1="704" x2="496" y2="704"/>
  </g>
  <g stroke="#2d2b27" stroke-width="16">
    <rect x="232" y="232" width="264" height="200" rx="40" fill="#fcfbf7"/>
    <rect x="560" y="232" width="232" height="320" rx="40" fill="#fcfbf7"/>
    <rect x="232" y="496" width="200" height="296" rx="40" fill="#3b79be"/>
    <rect x="496" y="616" width="296" height="176" rx="40" fill="#fcfbf7"/>
  </g>
</svg>`};var Tn="enkerli.prefs.v1",_t="enkerli.theme",zn="enkerli:prefs",St=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),or=Object.freeze(Object.fromEntries(Object.entries(St).map(([t,e])=>[t,e[0]]))),Mt=()=>{try{return globalThis.localStorage??null}catch{return null}},kt=null,Ut=null;function In(){try{let t=Mt();if(!t)return kt?{...kt}:{};let e=t.getItem(Tn),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return kt?{...kt}:{}}}function ar(t){kt={...t};try{Mt()?.setItem(Tn,JSON.stringify(t))}catch{}}function ir(){try{let t=Mt(),e=t?t.getItem(_t):Ut;return e==="light"||e==="dark"?e:null}catch{return Ut}}function ra(t){Ut=t==="light"||t==="dark"?t:null;try{Ut?Mt()?.setItem(_t,t):Mt()?.removeItem(_t)}catch{}}var On=(t,e)=>St[t]?.includes(e)??!1;function Re(){let t=In(),e={...or};for(let r of Object.keys(St))On(r,t[r])&&(e[r]=t[r]);let n=ir();return n&&(e.colorScheme=n),e}function Wt(t={}){let e=In(),n={};for(let[s,o]of Object.entries(t))On(s,o)&&(e[s]=o,n[s]=o);"colorScheme"in n&&ra(n.colorScheme),ar(e);let r=Re();return En(r),cr(n),r}function lr(){return Wt({...or})}function oa(){let t=In();if(On("colorScheme",t.colorScheme))return!1;let e=ir();return e?(t.colorScheme=e,ar(t),!0):!1}var aa=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function At(t=Re()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:aa("(prefers-color-scheme: dark)")?"dark":"light"}function Vt(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function En(t=Re(),e=globalThis.document?.documentElement){e&&(Vt(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),Vt(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),Vt(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),Vt(e,"data-es-motion",t.motion==="system"?null:t.motion))}function cr(t){try{globalThis.dispatchEvent?.(new CustomEvent(zn,{detail:{...t}}))}catch{}}var rr=!1;function dr(){oa(),En(),!(rr||typeof globalThis.addEventListener!="function")&&(rr=!0,globalThis.addEventListener("storage",t=>{t.key!==Tn&&t.key!==_t&&t.key!==null||(En(),cr(Re()))}))}function hr(t){let e=()=>t(Re());return globalThis.addEventListener?.(zn,e),()=>globalThis.removeEventListener?.(zn,e)}var ia="mtilt:first-sounds:seen",pr="mtilt:first-sounds:nudge-closed",la=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,fr=()=>{try{return globalThis.localStorage??null}catch{return null}};function ca(t,e=fr()){if(!t||!/^https?:$/.test(t.protocol)||!la.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(ia)||e?.getItem(pr))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function ur(t,{location:e=globalThis.location,store:n=fr()}={}){let r=ca(e,n);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(pr,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,a),t.appendChild(s),s}var da={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},mr={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},ha=0,br='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',pa='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function J(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function gr({label:t,kind:e,ports:n,selectedId:r,sysex:s,noneOption:o,onSelect:a}){let l=n.some(p=>p.id===r),i=n.length>0&&(o?l:!0),h=J("div","es-device-select");h.dataset.state=n.length?i?"connected":"available":"empty";let d=J("div","es-device-select-head");d.append(J("span","es-device-icon",br),Object.assign(J("span","es-device-name"),{textContent:t}));let f=J("span","es-device-status");if(f.append(J("span","es-device-led")),f.append(document.createTextNode(n.length&&i?s?"Connected \xB7 SysEx":"Connected":"None")),d.append(f),h.append(d),n.length){let p=J("select","es-control");p.setAttribute("aria-label",t);let u=(c,m)=>Object.assign(document.createElement("option"),{textContent:c,value:m});o&&p.append(u(o,""));for(let c of n)p.append(u(c.name,c.id));p.value=l?r:"",p.addEventListener("change",()=>a?.(p.value||null)),h.append(p)}else h.append(J("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return h}function fa(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,s=J("div","pop-anchor es-display"),o=J("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=J("div","es-popover es-prefs");a.id=r,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${r}-title`);let l=J("div","pop-head"),i=J("span","es-eyebrow es-prefs-title");i.id=`${r}-title`,i.textContent="Display and play",l.append(i),a.append(l);let h={};for(let[b,S]of Object.entries(St)){let T=da[b],M=J("fieldset","es-prefs-field"),F=J("legend","es-prefs-legend");F.textContent=T.legend,M.append(F);let B=J("div","es-prefs-choices");h[b]={};for(let I of S){let q=J("label","es-prefs-choice"),V=J("input");V.type="radio",V.name=`es-pref-${b}-${t}`,V.value=I,V.addEventListener("change",()=>{V.checked&&(Wt({[b]:I}),u(),b==="colorScheme"&&e?.(At()),b==="spacing"&&n?.(I))});let ee=J("span","es-prefs-choice-text");ee.textContent=T[I],q.append(V,ee),B.append(q),h[b][I]={input:V,text:ee}}if(M.append(B),mr[b]){let I=J("p","es-prefs-hint");I.id=`${r}-${b}-hint`,I.textContent=mr[b],M.setAttribute("aria-describedby",I.id),M.append(I)}a.append(M)}let d=J("div","es-prefs-foot"),f=J("p","es-prefs-note");f.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let p=J("button","es-btn es-small es-prefs-reset");p.type="button",p.textContent="Reset to System",p.addEventListener("click",()=>{let b=Re(),S=lr();u(),b.colorScheme!==S.colorScheme&&e?.(At()),b.spacing!==S.spacing&&n?.(S.spacing)}),d.append(f,p),a.append(d),s.append(o,a);function u(){let b=Re();for(let[T,M]of Object.entries(h))for(let[F,{input:B}]of Object.entries(M))B.checked=b[T]===F;let S=h.colorScheme.system.text;S.textContent=`System (${At({...b,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function c(){a.style.left="0",a.style.right="auto";let b=a.getBoundingClientRect?.(),S=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!b||!S||!b.width)return;let T=8,M=0;b.right>S-T&&(M=S-T-b.right),b.left+M<T&&(M=T-b.left),M&&(a.style.left=`${M}px`)}function m(){u(),a.hidden=!1,o.setAttribute("aria-expanded","true"),c()}function x({focus:b=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),b&&o.focus())}o.addEventListener("click",()=>a.hidden?m():x({focus:!1})),s.addEventListener("focusout",b=>{!a.hidden&&b.relatedTarget&&!s.contains(b.relatedTarget)&&x({focus:!1})});let w=hr(()=>u()),C=()=>{a.hidden||c()};return globalThis.addEventListener?.("resize",C),u(),{anchor:s,isOpen:()=>!a.hidden,open:m,close:x,sync:u,destroy(){w(),globalThis.removeEventListener?.("resize",C)}}}function vr(t,e={}){let n={...e},r=++ha,s=J("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),ur(t);let o=null,a=()=>{o?.remove(),o=null},l=fa(r,{onColorScheme:p=>n.onThemeChange?.(p),onSpacing:p=>i(p)});s.append(l.anchor);function i(p,u=!1){let c=n.densityTarget;c&&(p==="compact"?c.classList.add("es-dense"):u||c.classList.remove("es-dense"))}i(Re().spacing,!0);let h=p=>{o&&!s.contains(p.target)&&a(),l.isOpen()&&!l.anchor.contains(p.target)&&l.close({focus:!1})},d=p=>{if(p.key==="Escape"&&(a(),l.isOpen())){let u=l.anchor.contains(globalThis.document?.activeElement);l.close({focus:u})}};document.addEventListener("mousedown",h,!0),document.addEventListener("keydown",d);function f(){a();for(let p of[...s.children])p!==l.anchor&&p.remove();if(n.midi){let p=n.midi,u=p.inputs??null,c=p.outputs??null,m=(u?.length??0)+(c?.length??0),x=p.native?"connected":p.unavailable?"unavailable":m>0?"connected":"none",w=J("div","pop-anchor"),C=J("button","es-btn es-small midi-chip");C.id="midi-chip",C.dataset.state=x,C.title="MIDI devices",C.setAttribute("aria-haspopup","dialog"),C.setAttribute("aria-expanded","false"),C.innerHTML=`<span class="midi-led"></span>${br}${p.native?"MIDI \xB7 native":p.unavailable?"No Web MIDI":`MIDI \xB7 ${m}`}`,C.addEventListener("click",()=>{if(o){a(),C.setAttribute("aria-expanded","false");return}o=J("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let b=J("div","pop-head");b.append(J("span","es-eyebrow","MIDI Devices")),p.badge&&b.append(J("span","feat-badge standalone",p.badge)),o.append(b);let S=J("div","es-device-bar");if(p.native)S.append(J("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(p.unavailable){let M=J("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");M.style.borderColor="var(--es-danger)",S.append(M)}else u&&S.append(gr({label:"MIDI In",kind:"in",ports:u,selectedId:p.selectedInId,sysex:p.sysex,onSelect:p.onSelectIn})),c&&S.append(gr({label:"MIDI Out",kind:"out",ports:c,selectedId:p.selectedOutId,sysex:p.sysex,noneOption:p.noneOption,onSelect:p.onSelectOut}));o.append(S),w.append(o);let T=o.getBoundingClientRect?.();T&&T.left<8&&(o.style.right="auto",o.style.left="0"),C.setAttribute("aria-expanded","true")}),w.append(C),s.append(w)}if(n.library){let p=J("button","es-btn es-small");p.id="library-toggle",p.title="Your saved things",p.setAttribute("aria-haspopup","dialog"),p.innerHTML=`${pa}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,p.addEventListener("click",()=>n.library.onToggle?.()),s.append(p)}if(n.build){let p=J("span","es-btn es-small es-build-chip");p.id="build-chip",p.title="Build id",p.setAttribute("aria-label",`Build ${n.build}`),p.style.cursor="default",p.style.pointerEvents="none",p.style.opacity="0.75",p.textContent=n.build,s.append(p)}}return f(),{root:s,update(p={}){n={...n,...p},f()},destroy(){l.destroy(),document.removeEventListener("mousedown",h,!0),document.removeEventListener("keydown",d),s.remove()}}}function xr(){dr()}var Ln="mtilt:handoff:",Gt="mtilt-handoff",ua={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},ma=3600*1e3,tt=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function Fn(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function Pn(t=globalThis){try{return t.localStorage??null}catch{return null}}function yr(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function ga(t){let e=atob(t),n=new Uint8Array(e.length);for(let r=0;r<e.length;r++)n[r]=e.charCodeAt(r);return n}function ba(t=Pn(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let r=t.key(n);if(!(!r||!r.startsWith(Ln)))try{e-(JSON.parse(t.getItem(r)).at??0)>ma&&t.removeItem(r)}catch{t.removeItem(r)}}}function va(t,e,{store:n=Pn(),now:r=Date.now(),base:s=globalThis.location?.href}={}){let o=tt[t];if(!o)return{ok:!1,reason:`There is no piece called ${t}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};ba(n,r);let a=r.toString(36)+Math.random().toString(36).slice(2,7),l={v:1,id:a,to:t,at:r,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?l.b64=yr(e.bytes):l.text=e.text??"";try{n.setItem(Ln+a,JSON.stringify(l))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let i=s?new URL(`../${o.slug}/#handoff=${a}`,s).href:`../${o.slug}/#handoff=${a}`;return{ok:!0,id:a,url:i}}function Kt(t,e,{saveFile:n,library:r=null,open:s=a=>globalThis.open?.(a,"_blank"),shell:o=Fn()}={}){let a=tt[t];if(!a)return{ok:!1,text:`There is no piece called ${t}.`};if(o&&r)return ka(t,e,r);if(o)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${a.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${a.name}.`};let l=va(t,e);return l.ok?(!s(l.url)&&globalThis.location&&(globalThis.location.href=l.url),{ok:!0,id:l.id,url:l.url,text:`Opened a copy of ${e.name} in ${a.name} \xB7 the original stays here`}):{ok:!1,text:l.reason}}function wr(t,{store:e=Pn(),loc:n=globalThis.location,history:r=globalThis.history}={}){let s=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!s||!e)return null;let o=Ln+s[1],a=null;try{a=JSON.parse(e.getItem(o))}catch{a=null}e.removeItem(o);try{r?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}return!a||a.to!==t?null:kr(a)}function kr(t){let e=t.b64!=null?ga(t.b64):new TextEncoder().encode(t.text??""),n={name:t.filename,type:t.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:t.from,fromName:tt[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:n}}function xa(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function ya(t,e,{now:n=new Date,id:r=xa()}={}){let s={to:t,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?s.b64=yr(e.bytes):s.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:r,kind:ua[e.kind]??"clip",format:Gt,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:t,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${tt[t]?.name??t}`],payload:s}}function wa(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function ka(t,e,n,r={}){let s=tt[t];if(!s)return{ok:!1,text:`There is no piece called ${t}.`};if(!s.reads.includes(e.kind))return{ok:!1,text:`${s.name} can't read ${e.kind} yet.`};let o=ya(t,e,r),a=wa(o),l;try{l=await n.save(a,JSON.stringify(o,null,1))}catch(i){l={ok:!1,error:i.message}}return l?.ok?{ok:!0,kept:!0,id:o.id,file:a,text:`Kept ${e.name} in the library for ${s.name} \xB7 ${s.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${l?.error??"no answer"}`}}async function Ma(t,e){return((await e.list({formats:[Gt]}))?.items??[]).filter(r=>r.format===Gt&&r.facets?.handoffTo===t&&!r.facets?.handoffTaken)}async function Sa(t,e){let n=await e.load(t.file);if(!n||n.error||!n.text)throw new Error(n?.error||"it is no longer in the library");let r=JSON.parse(n.text);if(r.format!==Gt||!r.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[r.id],facets:{handoffTaken:!0}})}catch{}return kr(r.payload)}async function Mr(t,{library:e,frame:n,take:r}){if(!e||!n)return[];let s;try{s=await Ma(t,e)}catch{return[]}if(!s.length)return s;let o=s[0],a=s.length-1,l=tt[o.facets?.handoffFrom]?.name??o.facets?.handoffFrom??"Another piece",i=tt[t]?.name??t;return n.confirm(`${l} left ${o.title} for ${i} in the library${a?` \xB7 ${a} more waiting`:""}`,[{label:"Open it",run:async()=>{try{r(await Sa(o,e))}catch(h){n.say(`Couldn't open ${o.title}: ${h.message}`)}}},{label:"Not now",run:()=>{}}]),s}function Ct(t){if(typeof t!="string")return"unknown";let e=t.trimStart();if(!e.startsWith("{"))return"unknown";try{let n=JSON.parse(e);return n?.format==="fieldwork-study"||n?.kind==="fieldwork-study"||n?.study&&n?.notes?"fieldwork-study":n?.format==="menagerie-preset"||n?.engine&&n?.params?"menagerie-preset":n?.format?String(n.format):"json"}catch{return"unknown"}}var Aa=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"}}),Ca={play:"Play",study:"Study"},$a=`
.mtf { --mtf-accent: var(--es-accent); min-height: 100vh; display: flex; flex-direction: column; background: var(--es-bg); color: var(--es-fg);
  font-family: var(--es-font-sans, system-ui, sans-serif); }
.mtf[data-app="trace"] { --es-accent: #7d5c0f; --es-accent-fg: #fff; }
.mtf[data-app="fieldwork"] { --es-accent: #1d6a4d; --es-accent-fg: #fff; }
.mtf[data-app="practice"] { --es-accent: #6a3f8e; --es-accent-fg: #fff; }
.mtf[data-app="menagerie"] { --es-accent: #5a3cc4; --es-accent-fg: #fff; }
.mtf[data-app="swoop"] { --es-accent: #a8432e; --es-accent-fg: #fff; }
:root[data-theme="dark"] .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
}
.mtf-head { position: sticky; top: 0; z-index: 20; border-bottom: 1px solid var(--es-border); box-shadow: inset 0 3px 0 var(--es-accent); }
.mtf-icon { width: 32px; height: 32px; flex: none; display: block; }
.mtf-icon svg { width: 100%; height: 100%; display: block; }
.mtf-head .brand .nm { font-size: 1.15rem; font-weight: 700; }
.mtf-current { flex: 1 1 12rem; min-width: 0; display: flex; align-items: baseline; gap: .45rem; flex-wrap: wrap; }
.mtf-cur-label { font-weight: 600; overflow-wrap: anywhere; }
.mtf-cur-label:empty, .mtf-cur-detail:empty { display: none; }
.mtf-cur-detail { color: var(--es-fg-muted); font-size: var(--es-text-sm, .875rem); font-variant-numeric: tabular-nums; }
.mtf-dot { width: .55rem; height: .55rem; border-radius: 50%; background: var(--es-accent); align-self: center; }
.mtf-dot[hidden] { display: none; }
.mtf-slot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.mtf-slot:empty { display: none; }
.mtf-cont { position: relative; }
.mtf-cont[hidden] { display: none; }
.mtf-menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 40; min-width: min(20rem, calc(100vw - 16px)); max-width: calc(100vw - 16px);
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md, 8px); box-shadow: var(--es-shadow);
  padding: 6px; display: grid; gap: 2px; }
.mtf-menu[hidden] { display: none; }
.mtf-menu button { text-align: left; justify-content: flex-start; width: 100%; min-height: 44px; white-space: normal; display: grid; gap: 1px; }
.mtf-menu button small { color: var(--es-fg-muted); font-weight: 400; }
.mtf-menu button:disabled small { color: var(--es-fg-faint); }
.mtf-status { display: flex; flex-wrap: wrap; gap: 4px 18px; align-items: center; padding: 6px 14px; background: var(--es-bg-sunken);
  border-bottom: 1px solid var(--es-border); font: 500 var(--es-text-xs, .75rem)/1.4 var(--es-font-mono, ui-monospace, monospace); color: var(--es-fg-2); }
.mtf-status:empty { display: none; }
.mtf-status .it { display: inline-flex; gap: .4em; align-items: center; min-height: 24px; }
.mtf-status .it b { font-weight: 700; color: var(--es-fg-muted); text-transform: uppercase; letter-spacing: .08em; }
.mtf-status button.it { font: inherit; color: inherit; background: none; border: 0; border-bottom: 1px dotted var(--es-border-strong); padding: 0; cursor: pointer; }
.mtf-status .led { width: 8px; height: 8px; border-radius: 50%; background: var(--es-border-strong); }
.mtf-status .led.on { background: var(--es-dim-expr, #2a8a6e); }
.mtf-level .bar { position: relative; width: 72px; height: 8px; border: 1px solid var(--es-border-strong); border-radius: 2px; background: var(--es-bg); overflow: hidden; }
.mtf-level .rms { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: var(--es-accent); }
.mtf-level .pk { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; left: 0; background: var(--es-fg); }
.mtf-level .v { min-width: 7ch; font-variant-numeric: tabular-nums; }
.mtf-level.clip .v { color: var(--es-danger); font-weight: 700; }
.mtf-body { flex: 1; width: 100%; max-width: 72rem; margin: 0 auto; padding: 14px clamp(10px, 2vw, 22px) 18px; box-sizing: border-box; min-width: 0; }
.mtf-body * { min-width: 0; }
.mtf-arrival { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; margin: 0 0 12px; padding: 8px 12px;
  border: 1px solid var(--es-accent); border-left-width: 6px; border-radius: var(--es-radius-md, 8px); background: var(--es-bg-raised); }
.mtf-arrival p { margin: 0; flex: 1 1 16rem; }
.mtf-foot { position: sticky; bottom: 0; z-index: 15; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; min-height: 44px;
  padding: 6px 14px; border-top: 1px solid var(--es-border); background: var(--es-bg-raised); }
.mtf-msg { margin: 0; flex: 1 1 16rem; font-size: var(--es-text-sm, .875rem); }
.mtf-msg:empty::before { content: attr(data-idle); color: var(--es-fg-muted); }
.mtf-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.mtf .es-btn { min-height: max(var(--es-ctl-h, 32px), 32px); }
.mtf .mtf-transport .es-btn, .mtf button.mtf-big { min-height: 44px; min-width: 44px; }
.mtf :focus-visible { outline: 3px solid var(--es-accent); outline-offset: 2px; }
.mtf .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 560px) {
  .mtf-head .brand .k { display: none; }
  .mtf-current { order: 5; flex-basis: 100%; }
  .mtf-status { gap: 2px 12px; }
}
@media (prefers-reduced-motion: reduce) { .mtf * { transition: none !important; animation: none !important; } }
`;function K(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function za(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=nr+`
`+$a,t.head.appendChild(e)}function Ar(t={}){let e=globalThis.document,n={...Aa[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...Ea(t,["name","kind","side"])},r=t.shell??Fn();za(e);try{xr()}catch{}let s=K("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let o=K("header","mtf-head es-shellbar"),a=K("div","brand"),l=K("span","mtf-icon");l.setAttribute("aria-hidden","true"),l.innerHTML=sr[n.icon]??"";let i=K("div"),h=K("h1","nm",n.name);h.style.margin="0",i.append(h,K("div","k",[n.kind,Ca[n.side]].filter(Boolean).join(" \xB7 "))),a.append(l,i);let d=K("div","mtf-current");d.setAttribute("aria-label","Now open");let f=K("span","mtf-cur-label"),p=K("span","mtf-dot");p.hidden=!0,p.title="Changed since you chose it",p.setAttribute("role","img"),p.setAttribute("aria-label","changed");let u=K("span","mtf-cur-detail");d.append(f,p,u);let c=K("div","mtf-slot"),m=K("div","mtf-cont");m.hidden=!0;let x=K("button","es-btn","Continue with\u2026");x.type="button",x.setAttribute("aria-haspopup","true"),x.setAttribute("aria-expanded","false");let w=K("div","mtf-menu");w.hidden=!0,w.setAttribute("role","group"),w.setAttribute("aria-label","Continue with another piece");let C=`mtf-menu-${t.app}`;w.id=C,x.setAttribute("aria-controls",C),m.append(x,w);let b=K("div","mtf-cluster");o.append(a,d,c,m,b);let S=K("div","mtf-status");S.setAttribute("role","group"),S.setAttribute("aria-label","Where sound and time come from");let T=K("main","mtf-body");T.id="mtf-body";let M=K("footer","mtf-foot"),F=K("p","mtf-msg");F.setAttribute("role","status"),F.setAttribute("aria-live","polite"),F.dataset.idle=t.idle??"";let B=K("div","mtf-actions");if(M.append(F,B),s.append(o,S,T,M),t.content)T.append(t.content);else for(let N of[...e.body.childNodes])N.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(N.tagName)||T.append(N);e.body.prepend(s);for(let N of T.querySelectorAll("h1"))N.closest(".mtf-keep-h1")||(N.setAttribute("role","heading"),N.setAttribute("aria-level","2"));let I=null;try{I=vr(b,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let q=[],V=N=>{w.hidden=!0,x.setAttribute("aria-expanded","false"),N&&x.focus()};x.addEventListener("click",()=>{if(!w.hidden)return V(!1);ee(),w.hidden=!1,x.setAttribute("aria-expanded","true"),w.querySelector("button:not(:disabled)")?.focus()}),w.addEventListener("keydown",N=>{let j=[...w.querySelectorAll("button:not(:disabled)")],z=j.indexOf(e.activeElement);N.key==="Escape"?(N.preventDefault(),V(!0)):N.key==="ArrowDown"?(N.preventDefault(),j[(z+1)%j.length]?.focus()):N.key==="ArrowUp"&&(N.preventDefault(),j[(z-1+j.length)%j.length]?.focus())}),e.addEventListener("mousedown",N=>{!w.hidden&&!m.contains(N.target)&&V(!1)},!0);function ee(){w.replaceChildren();for(let N of q){let j=typeof N.unavailable=="function"?N.unavailable():N.unavailable,z=K("button","es-btn");z.type="button";let v=r&&N.shellLabel?N.shellLabel:N.label;z.append(K("span",null,v));let $=j||(r?N.shellNote??N.note:N.note);$&&z.append(K("small",null,$)),z.disabled=!!j,z.addEventListener("click",async()=>{V(!0);try{let L=await N.run();L?.text&&te.confirm(L.text)}catch(L){te.say(L?.message||String(L))}}),w.append(z)}}let Q=-60,R=null,Z=N=>N<=Q?"silent":`${N<-.5?"\u2212":""}${Math.abs(Math.round(N))} dB`;function _(){if(!R)return;let N=S.querySelector(".it[data-key=input]");N?N.after(R):S.prepend(R)}let te={root:s,head:o,slot:c,body:T,status:S,foot:M,shell:r,cluster:I,setCurrent({label:N="",detail:j="",changed:z=!1}={}){f.textContent=N,u.textContent=j,p.hidden=!z},setStatus(N={}){S.replaceChildren();for(let[j,z]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let v=N[j];if(v==null||v==="")continue;let $=typeof v=="string"?{text:v}:v,L=K($.open?"button":"span","it");if($.open&&(L.type="button",L.addEventListener("click",$.open)),$.on!=null){let D=K("span","led"+($.on?" on":""));D.setAttribute("aria-hidden","true"),L.append(D)}(z||$.word)&&L.append(K("b",null,$.word??z)),L.append(K("span",null,$.text)),L.dataset.key=j,S.append(L)}_()},setLevel(N){if(N==null){R?.remove(),R=null;return}if(!R){R=K("span","it mtf-level"),R.setAttribute("role","meter"),R.setAttribute("aria-label","Input level"),R.setAttribute("aria-valuemin",String(Q)),R.setAttribute("aria-valuemax","0");let D=K("span","bar");D.setAttribute("aria-hidden","true"),D.append(K("span","rms"),K("span","pk")),R.append(K("b",null,"Level"),D,K("span","v")),_()}let j=Number.isFinite(N.peak)?Math.min(0,N.peak):Q,z=Number.isFinite(N.rms)?Math.min(j,N.rms):j,v=D=>`${Math.max(0,D-Q)/-Q*100}%`;R.querySelector(".rms").style.width=v(z),R.querySelector(".pk").style.left=v(j);let $=j>-.1;R.classList.toggle("clip",$);let L=$?"0 dB, clip":Z(j);R.querySelector(".v").textContent=L,R.setAttribute("aria-valuenow",String(Math.max(Q,Math.round(j)))),R.setAttribute("aria-valuetext",j<=Q?"silent":`peak ${L}`)},setContinue(N=[]){q=N,m.hidden=!N.length,w.hidden||ee()},say(N){B.replaceChildren(),F.textContent="",F.textContent=N??""},confirm(N,j=[]){te.say(N);for(let z of j){let v=K("button","es-btn es-small",z.label);v.type="button",v.addEventListener("click",()=>{z.run(),z.once!==!1&&v.remove()}),B.append(v)}},arrival(N,j=[]){T.querySelector(".mtf-arrival")?.remove();let z=K("div","mtf-arrival");z.setAttribute("role","region"),z.setAttribute("aria-label","What arrived"),z.append(K("p",null,N));for(let $ of j){let L=K("button","es-btn es-small",$.label);L.type="button",L.addEventListener("click",()=>{$.run?.(),$.close!==!1&&z.remove()}),z.append(L)}let v=K("button","es-btn es-small","Close");return v.type="button",v.addEventListener("click",()=>z.remove()),z.append(v),T.prepend(z),z}};return te}function Ea(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}var we=2*Math.PI,ae=t=>440*2**((t-69)/12);var se=(t,e,n)=>t<e?e:t>n?n:t;var ue=class{constructor(e=1){this.s=e>>>0||2654435769}nextU32(){let e=this.s;return e^=e<<13,e^=e>>>17,e^=e<<5,this.s=e>>>0,this.s}next(){return this.nextU32()/4294967296}noise(){return this.next()*2-1}gauss(){let e=Math.max(1e-12,this.next()),n=this.next();return Math.sqrt(-2*Math.log(e))*Math.cos(we*n)}},Yt=class{constructor(e){this.sr=e,this.v=0,this.stage=0,this.set(.005,.3,.7,.3)}set(e,n,r,s){this.a=Math.max(1e-4,e),this.d=Math.max(.001,n),this.s=se(r,0,1),this.r=Math.max(.001,s),this.aInc=1/(this.a*this.sr),this.dK=Math.exp(-4.6/(this.d*this.sr)),this.rK=Math.exp(-4.6/(this.r*this.sr))}gate(e,n=!0){e?(n||this.stage===0||this.stage===4)&&(this.stage=1):this.stage&&(this.stage=4)}next(){switch(this.stage){case 1:this.v+=this.aInc,this.v>=1&&(this.v=1,this.stage=2);break;case 2:this.v=this.s+(this.v-this.s)*this.dK,this.v-this.s<1e-4&&(this.v=this.s,this.stage=3);break;case 3:this.v=this.s;break;case 4:this.v*=this.rK,this.v<1e-5&&(this.v=0,this.stage=0);break;default:this.v=0}return this.v}get idle(){return this.stage===0}},ye=class{constructor(e){this.sr=e,this.v=0,this.k=1}set(e){this.k=Math.exp(-6.9/(Math.max(.001,e)*this.sr))}strike(e=1){this.v=e}next(){let e=this.v;return this.v*=this.k,e}},me=class{constructor(e){this.sr=e,this.ic1=0,this.ic2=0,this.set(1e3,.2)}set(e,n){let r=se(e,10,this.sr*.45),s=Math.tan(Math.PI*r/this.sr),o=2-2*se(n,0,.985);this.g=s,this.k=o,this.a1=1/(1+s*(s+o)),this.a2=s*this.a1,this.a3=s*this.a2}run(e){let n=e-this.ic2,r=this.a1*this.ic1+this.a2*n,s=this.ic2+this.a2*this.ic1+this.a3*n;return this.ic1=2*r-this.ic1,this.ic2=2*s-this.ic2,this.bp=r,this.hp=e-this.k*r-s,s}reset(){this.ic1=this.ic2=0}},Ue=class{constructor(){this.y=0,this.c=1}setHz(e,n){this.c=1-Math.exp(-we*se(e,1,n*.49)/n)}run(e){return this.y+=this.c*(e-this.y),this.y}};function Nn(t,e){return t<e?(t/=e,t+t-t*t-1):t>1-e?(t=(t-1)/e,t*t+t+t+1):0}var Qe=class{constructor(){this.ph=0,this.tri=0}next(e,n=0,r=.5){let s=this.ph,o=2*s-1-Nn(s,e),a=s+1-r;a>=1&&(a-=1);let l=(s<r?1:-1)+Nn(s,e)-Nn(a,e);return this.ph+=e,this.ph>=1&&(this.ph-=1),o+(l-o)*n}},nt=class{constructor(e){this.buf=new Float32Array(e+4),this.w=0}write(e){this.buf[this.w]=e,this.w=(this.w+1)%this.buf.length}read(e){let n=this.buf.length,r=this.w-e;for(;r<0;)r+=n;let s=Math.floor(r),o=r-s,a=this.buf[s%n],l=this.buf[(s+1)%n];return a+(l-a)*o}clear(){this.buf.fill(0)}},$t=class{constructor(){this.x1=0,this.y1=0,this.a=0}setDelay(e){this.a=(1-e)/(1+e)}run(e){let n=this.a*e+this.x1-this.a*this.y1;return this.x1=e,this.y1=n,n}},Bn=2048,Cr=11;function Ta(t,e=null,n=""){let r=[],s=Bn;for(let o=0;o<Cr;o++){let a=Math.max(1,Math.floor(s/2/2**o)),l=new Float64Array(s),i=new Float64Array(s);for(let f=0;f<Math.min(t.length,a,s/2-1);f++){let p=t[f];if(!p)continue;let u=e?e[f]:0,c=f+1;l[c]=p/2*Math.sin(u),i[c]=-(p/2)*Math.cos(u),l[s-c]=l[c],i[s-c]=-i[c]}for(let f=0;f<s;f++)i[f]=-i[f];Ia(l,i);let h=new Float32Array(s+1),d=0;for(let f=0;f<s;f++)h[f]=l[f],d=Math.max(d,Math.abs(l[f]));if(d>0)for(let f=0;f<s;f++)h[f]/=d;h[s]=h[0],r.push(h)}return{name:n,amps:t.slice(),levels:r}}function Ia(t,e){let n=t.length;for(let r=1,s=0;r<n;r++){let o=n>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let a=t[r];t[r]=t[s],t[s]=a,a=e[r],e[r]=e[s],e[s]=a}}for(let r=2;r<=n;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),a=Math.sin(s);for(let l=0;l<n;l+=r){let i=1,h=0;for(let d=0;d<r/2;d++){let f=l+d,p=f+r/2,u=t[p]*i-e[p]*h,c=t[p]*h+e[p]*i;t[p]=t[f]-u,e[p]=e[f]-c,t[f]+=u,e[f]+=c;let m=i*o-h*a;h=i*a+h*o,i=m}}}}function $r(t){let e=.5/Math.max(t,1e-9),n=0;for(;n<Cr-1&&Bn/2/2**n>e;)n++;return n}function Rn(t,e,n){let r=t.levels[e],s=n*Bn,o=Math.floor(s),a=s-o;return r[o]+(r[o+1]-r[o])*a}function zr(){let e=[],n=(r,s)=>e.push({name:r,amps:Array.from({length:256},(o,a)=>s(a+1))});return n("sine",r=>r===1?1:0),n("soft",r=>r<=4?1/r**2:0),n("triangle",r=>r%2?1/r**2:0),n("flute",r=>r===1?1:r===2?.35:r===3?.18:r<=8?.04/r:0),n("organ",r=>({1:1,2:.7,3:.5,4:.4,6:.25,8:.3,16:.12})[r]??0),n("hollow",r=>r%2?1/r:.08/r),n("clarinet",r=>(r%2?1/r**.9:.02)*Math.exp(-r/20)),n("vowel ah",r=>Math.exp(-(((r*110-700)/260)**2))+.6*Math.exp(-(((r*110-1150)/300)**2))+.2/r),n("vowel ee",r=>Math.exp(-(((r*110-300)/120)**2))+.5*Math.exp(-(((r*110-2300)/400)**2))+.1/r),n("saw",r=>1/r),n("square",r=>r%2?1/r:0),n("pulse 25",r=>Math.abs(Math.sin(Math.PI*r/4))/r),n("nasal",r=>1/r*(1+2*Math.exp(-(((r-7)/2.5)**2)))),n("reed",r=>1/r**.7*(r%3===0?.4:1)),n("glass",r=>r===1?1:r%5===0?.5/Math.sqrt(r):r%7===0?.35/Math.sqrt(r):0),n("buzz",r=>1/r**.5),e}var Dn=null;function Er(){return Dn||(Dn=zr().map(t=>Ta(t.amps,null,t.name))),Dn}var je=zr().map(t=>t.name);function k(t,e,n,r,s,o={}){return{id:t,label:e,min:n,max:r,def:s,curve:o.curve??"lin",ends:o.ends??null,group:o.group??"sound",choices:o.choices??null,morph:o.morph??(o.curve==="int"?"switch":"glide")}}var he=[k("attack","Attack",.001,2,.005,{curve:"exp",ends:["sudden","slow"],group:"shape"}),k("decay","Decay",.02,8,.6,{curve:"exp",ends:["short","long"],group:"shape"}),k("sustain","Sustain",0,1,.7,{ends:["fades away","holds"],group:"shape"}),k("release","Release",.01,4,.25,{curve:"exp",ends:["stops","lingers"],group:"shape"}),k("velocity","Velocity",0,1,.6,{ends:["even","touchy"],group:"shape"})];function qn(t,e){return t.curve==="exp"?se(Math.log(e/t.min)/Math.log(t.max/t.min),0,1):se((e-t.min)/(t.max-t.min),0,1)}function Oa(t,e){if(e=se(e,0,1),t.curve==="exp")return t.min*(t.max/t.min)**e;let n=t.min+e*(t.max-t.min);return t.curve==="int"?Math.round(n):n}function Ce(t,e={}){let n={};for(let r of t.params){let s=e[r.id];(typeof s!="number"||!Number.isFinite(s))&&(s=r.def),s=se(s,r.min,r.max),n[r.id]=r.curve==="int"?Math.round(s):s}return n}var it=(t,e)=>t.params.map(n=>qn(n,e[n.id]??n.def));function Hn(t,e){let n={};return t.params.forEach((r,s)=>{n[r.id]=Oa(r,e[s])}),n}var oe=class{constructor(e){this.sr=e,this.env=new Yt(e),this.note=60,this.vel=.8,this.gain=1,this.press=0,this.mod=0,this.bend=0,this.p=null,this.on=!1}setParams(e){this.p=e,e.attack!==void 0&&this.env.set(e.attack,e.decay,e.sustain,e.release)}velGain(e){let n=this.p.velocity??.6;return 1-n+n*e**1.5}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.env.gate(!0,!0),this.strike?.())}noteOff(){this.on=!1,this.env.gate(!1)}setExpr(e,n){e==="press"?this.press=n:e==="mod"?this.mod=n:e==="bend"&&(this.bend=n)}get pitch(){return this.note+this.bend}get active(){return!this.env.idle}},jn=class{constructor(e,n,{voices:r=8,legato:s=!1}={}){this.engine=e,this.sr=n,this.legato=s,this.voices=Array.from({length:r},()=>({v:new e.Voice(n),note:-1,ch:0,age:0})),this.params=Ce(e),this.clock=0,this.held=[];for(let o of this.voices)o.v.setParams(this.params);this.chan=Array.from({length:16},()=>({range:2,bend:0,press:0,rpn:[127,127]})),this.members=0}setParams(e){this.params=Ce(this.engine,e);for(let n of this.voices)n.v.setParams(this.params)}setAssets(e){this.assets=e;for(let n of this.voices)n.v.setAssets?.(e)}isMember(e){return this.members>0&&e>=1&&e<=this.members}exprFor(e){let n=this.chan[0];return this.isMember(e)?{bend:n.bend+this.chan[e].bend,press:this.chan[e].press}:null}noteOn(e,n=.8,r=0){this.held=this.held.filter(a=>!(a.note===e&&a.ch===r)),this.held.push({note:e,vel:n,ch:r});let s=this.exprFor(r);if(this.legato){let a=this.voices[0],l=a.v.on;s&&(a.v.setExpr("bend",s.bend),a.v.setExpr("press",s.press)),a.v.noteOn(e,n,l),a.note=e,a.ch=r;return}let o=this.voices.find(a=>!a.v.active)??this.voices.reduce((a,l)=>a.age<l.age?a:l);s&&(o.v.setExpr("bend",s.bend),o.v.setExpr("press",s.press)),o.v.noteOn(e,n,!1),o.note=e,o.ch=r,o.age=++this.clock}noteOff(e,n=0){let r=this.members>0;if(this.held=this.held.filter(s=>!(s.note===e&&(!r||s.ch===n))),this.legato){let s=this.voices[0];if(s.note!==e)return;let o=this.held.at(-1);o?(s.v.noteOn(o.note,o.vel,!0),s.note=o.note,s.ch=o.ch):s.v.noteOff();return}for(let s of this.voices)s.note===e&&s.v.on&&(!r||s.ch===n)&&s.v.noteOff()}setExpr(e,n){for(let r of this.voices)r.v.setExpr(e,n)}allOff(){this.held=[];for(let e of this.voices)e.v.on&&e.v.noteOff()}sendExpr(e,n){if(this.members>0&&n===0){if(e!=="bend"){for(let r of this.voices)this.isMember(r.ch)||r.v.setExpr(e,this.chan[0][e]);return}for(let r of this.voices)r.v.setExpr("bend",this.chan[0].bend+(this.isMember(r.ch)?this.chan[r.ch].bend:0))}else if(this.isMember(n))for(let r of this.voices)r.ch===n&&r.v.setExpr(e,e==="bend"?this.chan[0].bend+this.chan[n].bend:this.chan[n].press);else this.setExpr(e,this.chan[n][e])}dataEntry(e,n,r){let s=this.chan[e],[o,a]=s.rpn;if(o===0){if(a===0)s.range=n+(r??0)/100;else if(a===6&&e===0){this.members=Math.min(15,n);for(let l=1;l<16;l++)this.chan[l].range=this.isMember(l)?48:2}}}midi([e,n=0,r=0]){let s=e&240,o=e&15,a=this.chan[o];s===144&&r>0?this.noteOn(n,r/127,o):s===128||s===144&&r===0?this.noteOff(n,o):s===176&&n===1?this.setExpr("mod",r/127):s===176&&(n===2||n===11)?(a.press=r/127,this.sendExpr("press",o)):s===208?(a.press=n/127,this.sendExpr("press",o)):s===224?(a.bend=((r<<7|n)-8192)/8192*a.range,this.sendExpr("bend",o)):s===176&&n===101?a.rpn[0]=r:s===176&&n===100?a.rpn[1]=r:s===176&&n===6?(a.msb=r,this.dataEntry(o,r,0)):s===176&&n===38?this.dataEntry(o,a.msb??0,r):s===176&&(n===123||n===120)&&this.allOff()}render(e,n=0,r=e.length){for(let s of this.voices)(s.v.active||s.v.on)&&s.v.render(e,n,r)}};function Tr(t,e,n,{sampleRate:r=44100,tail:s=1,voices:o=8,legato:a=!1,press:l=null,mod:i=null,gain:h=.5,assets:d=null}={}){let f=new jn(t,r,{voices:o,legato:a});d&&f.setAssets(d),f.setParams(e);let p=Math.max(0,...n.map(w=>w.t+w.dur))+s,u=Math.ceil(p*r),c=new Float32Array(u),m=[];for(let w of n)m.push({f:Math.round(w.t*r),on:!0,x:w}),m.push({f:Math.round((w.t+w.dur)*r),on:!1,x:w});for(let[w,C]of[["press",l],["mod",i]])for(let b of C??[])m.push({f:Math.round(b.t*r),expr:w,v:b.v});m.sort((w,C)=>w.f-C.f||(w.on===!1?-1:1));let x=0;for(let w=0;w<u;w+=64){let C=Math.min(u,w+64),b=w;for(;x<m.length&&m[x].f<C;){let S=m[x++],T=Math.max(b,S.f);T>b&&(f.render(c,b,T),b=T),S.expr?f.setExpr(S.expr,S.v):S.on?f.noteOn(S.x.n,S.x.vel??.8):f.noteOff(S.x.n)}b<C&&f.render(c,b,C)}for(let w=0;w<u;w++)c[w]*=h;return c}var La=[k("shape","Wave",0,1,.2,{ends:["saw","pulse"]}),k("width","Pulse width",.05,.5,.5,{ends:["thin","square"]}),k("detune","Second oscillator",-24,24,.1,{ends:["below","above"],group:"colour"}),k("osc2","Second level",0,1,.4,{ends:["off","equal"]}),k("sub","Sub octave",0,1,.2,{ends:["off","heavy"]}),k("noise","Noise",0,1,.02,{ends:["clean","breathy"]}),k("cutoff","Cutoff",40,16e3,1800,{curve:"exp",ends:["dark","open"],group:"filter"}),k("resonance","Resonance",0,.95,.25,{ends:["smooth","ringing"],group:"filter"}),k("envAmount","Filter sweep",-4,6,2,{ends:["closes","opens"],group:"filter"}),k("fdecay","Sweep time",.01,4,.35,{curve:"exp",ends:["snap","slow"],group:"filter"}),k("keytrack","Key follow",0,1,.5,{ends:["fixed","follows"],group:"filter"}),k("drive","Drive",0,1,.1,{ends:["clean","saturated"]}),...he],Vn=class extends oe{constructor(e){super(e),this.o1=new Qe,this.o2=new Qe,this.so=new Qe,this.f=new me(e),this.fe=new ye(e),this.rng=new ue(7)}setParams(e){super.setParams(e),this.fe.set(e.fdecay*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=a/o,i=a*2**(s.detune/12)/o,h=a/2/o,d=s.cutoff*(a/261.6)**s.keytrack,f=this.gain,p=1+s.drive*6,u=1/(1+s.osc2+s.sub);for(let c=n;c<r;c++){if((c&15)===0){let w=s.envAmount*this.fe.v*(.4+.6*this.vel)+this.press*1.5+this.mod;this.f.set(d*2**w,s.resonance)}this.fe.next();let m=(this.o1.next(l,s.shape,s.width)+s.osc2*this.o2.next(i,s.shape,s.width)+s.sub*this.so.next(h,1,.5))*u;m+=s.noise*this.rng.noise();let x=this.f.run(m);s.drive>0&&(x=Math.tanh(x*p)/Math.tanh(p)),e[c]+=x*this.env.next()*f*.7}}},Ir={id:"subtractive",name:"Subtractive",family:"subtractive",summary:"Bright oscillators carved by a resonant filter with its own sweep.",lesson:"Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",params:La,Voice:Vn,presets:{"Round bass":{shape:0,detune:-12,osc2:.5,sub:.6,cutoff:260,resonance:.3,envAmount:2.5,fdecay:.18,attack:.002,decay:.4,sustain:.6,release:.08},"Soft brass":{shape:0,detune:.08,osc2:.7,cutoff:500,resonance:.1,envAmount:2.2,fdecay:.5,attack:.06,sustain:.85,release:.25},"Hollow lead":{shape:1,width:.32,detune:12,osc2:.25,cutoff:2400,resonance:.45,envAmount:.8,fdecay:.3,attack:.01,sustain:.9,release:.2}}};var Un=[{name:"stack",carriers:[0],mods:[[1],[2],[3],[]]},{name:"two into one",carriers:[0],mods:[[1],[2,3],[],[]]},{name:"branch",carriers:[0],mods:[[1,2],[],[3],[]]},{name:"three into one",carriers:[0],mods:[[1,2,3],[],[],[]]},{name:"two pairs",carriers:[0,2],mods:[[1],[],[3],[]]},{name:"one into three",carriers:[0,1,2],mods:[[3],[3],[3],[]]},{name:"pair and two",carriers:[0,1,2],mods:[[3],[],[],[]]},{name:"organ",carriers:[0,1,2,3],mods:[[],[],[],[]]}],Fa=[k("algorithm","Algorithm",0,7,0,{curve:"int",choices:Un.map(t=>t.name)}),k("r1","Op 1 ratio",.5,4,1,{curve:"exp",group:"ratios"}),k("r2","Op 2 ratio",.5,16,1,{curve:"exp",group:"ratios"}),k("r3","Op 3 ratio",.5,16,2,{curve:"exp",group:"ratios"}),k("r4","Op 4 ratio",.5,16,3,{curve:"exp",group:"ratios"}),k("l2","Op 2 depth",0,1,.45,{ends:["pure","biting"],group:"depths"}),k("l3","Op 3 depth",0,1,.2,{group:"depths"}),k("l4","Op 4 depth",0,1,.1,{group:"depths"}),k("d2","Op 2 fall",.02,8,1,{curve:"exp",ends:["quick","lasting"],group:"falls"}),k("d3","Op 3 fall",.02,8,.5,{curve:"exp",group:"falls"}),k("d4","Op 4 fall",.02,8,.3,{curve:"exp",group:"falls"}),k("modSustain","Brightness that stays",0,1,.3,{ends:["settles","stays bright"],group:"falls"}),k("feedback","Op 4 feedback",0,1,0,{ends:["sine","saw-like"]}),k("velIndex","Velocity to brightness",0,1,.6,{ends:["even","harder is brighter"]}),...he],_n=t=>8*t*t,Wn=class extends oe{constructor(e){super(e),this.ph=new Float64Array(4),this.y=new Float64Array(4),this.fb=[0,0],this.me=[new ye(e),new ye(e),new ye(e)]}setParams(e){super.setParams(e),this.me[0].set(e.d2),this.me[1].set(e.d3),this.me[2].set(e.d4),this.alg=Un[e.algorithm]??Un[0]}strike(){for(let e of this.me)e.strike(1);this.ph.fill(0)}render(e,n,r){let s=this.p,o=ae(this.pitch),a=this.sr,l=this.alg,i=[s.r1,s.r2,s.r3,s.r4].map((w,C)=>o*(C===0?w:w*s.r1)/a),h=1-s.velIndex+s.velIndex*this.vel*1.4,d=1+this.press*.8+this.mod*.5,f=[0,_n(s.l2),_n(s.l3),_n(s.l4)],p=[3,2,1,0],u=s.modSustain,c=l.carriers,m=1/c.length,x=[0,1,2,3].map(w=>c.includes(w));for(let w=n;w<r;w++){let C=[1,0,0,0];for(let S=1;S<4;S++)C[S]=x[S]?Math.min(1,f[S]*.5+.2):f[S]*(u+(1-u)*this.me[S-1].next())*h*d;for(let S of p){let T=0;for(let F of l.mods[S])T+=this.y[F];S===3&&(T+=s.feedback*1.6*(this.fb[0]+this.fb[1])*.5);let M=Math.sin(we*this.ph[S]+T);S===3&&(this.fb[1]=this.fb[0],this.fb[0]=M),this.y[S]=M*(x[S]?1:C[S]),this.ph[S]+=i[S],this.ph[S]>=1&&(this.ph[S]-=1)}let b=0;for(let S of c)b+=this.y[S]*(S===0?1:C[S]);e[w]+=b*m*this.env.next()*this.gain*.6}}},Or={id:"fm",name:"FM",family:"frequency modulation",summary:"Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",lesson:"Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",params:Fa,Voice:Wn,presets:{"Struck tine":{algorithm:4,r1:1,r2:1,r3:7,r4:14,l2:.35,l4:.3,d2:1.5,d4:.25,modSustain:.05,attack:.001,decay:3,sustain:0,release:.3},Bell:{algorithm:0,r1:1,r2:3.5,r3:1.41,r4:1,l2:.55,l3:.3,l4:0,d2:4,d3:2,modSustain:0,attack:.001,decay:6,sustain:0,release:1.5},"FM bass":{algorithm:0,r1:.5,r2:1,r3:1,l2:.5,l3:.25,d2:.25,d3:.15,modSustain:.2,feedback:.3,attack:.001,decay:.6,sustain:.5,release:.08},"Reedy pad":{algorithm:2,r1:1,r2:2,r3:1,r4:3,l2:.3,l3:.25,l4:.2,d2:2,d3:3,d4:2,modSustain:.7,attack:.3,decay:1,sustain:.9,release:.8}}};var Fe=48,Pa=[k("tilt","Slope",-18,0,-6,{ends:["dark","bright"]}),k("oddEven","Odd against even",-1,1,0,{ends:["even only","odd only"]}),k("formant","Resonance at",150,6e3,1200,{curve:"exp",ends:["low","high"],group:"colour"}),k("formantGain","Resonance",0,30,6,{ends:["none","strong"],group:"colour"}),k("formantWidth","Resonance width",.15,3,.8,{curve:"exp",ends:["narrow","wide"],group:"colour"}),k("stretch","Stretch",0,1,0,{ends:["harmonic","stretched like a piano"],group:"colour"}),k("upperFade","Upper partials fade",0,1,.2,{ends:["together","upper first"],group:"shape"}),k("partials","Partials",1,Fe,32,{ends:["few","many"]}),k("shimmer","Shimmer",0,1,.05,{ends:["still","alive"]}),...he];function Na(t,e){let n=new Float64Array(Fe);for(let o=1;o<=Fe;o++){let a=10**(t.tilt*Math.log2(o)/20),l=o%2===1;o>1&&(a*=l?Math.min(1,1+t.oddEven):Math.min(1,1-t.oddEven));let i=Math.log2(o*e/t.formant)/t.formantWidth;a*=10**(t.formantGain*Math.exp(-i*i)/20);let h=t.partials-o+1;a*=h>=1?1:Math.max(0,h),n[o-1]=a}let r=0;for(let o of n)r+=o*o;let s=1/Math.sqrt(r||1);for(let o=0;o<Fe;o++)n[o]*=s;return n}var Gn=class extends oe{constructor(e){super(e),this.ph=new Float64Array(Fe),this.fade=new Float64Array(Fe),this.rng=new ue(11),this.drift=new Float64Array(Fe)}strike(){this.fade.fill(1);for(let e=0;e<Fe;e++)this.ph[e]=this.rng.next()}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=Na(s,a),i=.0012*s.stretch*s.stretch,h=1+this.press*.5+this.mod*.3,d=new Float64Array(Fe),f=new Float64Array(Fe),p=0;for(let c=1;c<=Fe;c++){let m=c*a*Math.sqrt(1+i*c*c);if(m>o*.45||l[c-1]<1e-5)break;p=c,d[c-1]=m/o;let x=Math.max(.03,s.decay/(1+s.upperFade*6*Math.log2(c)));f[c-1]=c===1||s.upperFade===0?1:Math.exp(-6.9/(x*o)),l[c-1]*=h**Math.log2(c)}for(let c=0;c<p;c++)this.drift[c]+=(this.rng.noise()*.5-this.drift[c])*.05;let u=this.gain*.5;for(let c=n;c<r;c++){let m=0;for(let x=0;x<p;x++)m+=Math.sin(we*this.ph[x])*l[x]*this.fade[x],this.fade[x]*=f[x],this.ph[x]+=d[x]*(1+s.shimmer*.0015*this.drift[x]),this.ph[x]>=1&&(this.ph[x]-=1);e[c]+=m*this.env.next()*u}}},Lr={id:"additive",name:"Additive",family:"additive",summary:"Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",lesson:"Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",params:Pa,Voice:Gn,presets:{"Hollow wood":{tilt:-9,oddEven:.85,formant:900,formantGain:4,upperFade:.4,attack:.02,decay:1.5,sustain:.8},"Glass bowl":{tilt:-4,stretch:.8,upperFade:.6,partials:12,attack:.003,decay:5,sustain:0,release:1.5},"Choir ah":{tilt:-10,formant:750,formantGain:18,formantWidth:.5,shimmer:.5,attack:.25,sustain:.9,release:.6}}};var zt=je.length-1,Xe=class{constructor(e=Er()){this.tables=e,this.ph=0}next(e,n){let r=this.tables,s=$r(e),o=se(Math.floor(n),0,r.length-1),a=n-o,l=Rn(r[o],s,this.ph);return a>1e-4&&o+1<r.length&&(l+=(Rn(r[o+1],s,this.ph)-l)*a),this.ph+=e,this.ph>=1&&(this.ph-=1),l}},Da=[k("position","Wave",0,zt,4,{ends:[je[0],je[zt]]}),k("sweep","Wave sweep",-zt,zt,3,{ends:["sweeps down","sweeps up"],group:"motion"}),k("sweepTime","Sweep time",.02,6,.6,{curve:"exp",ends:["quick","slow"],group:"motion"}),k("velPos","Velocity to wave",-6,6,1.5,{group:"motion"}),k("lfoRate","Wobble rate",.05,12,.8,{curve:"exp",group:"motion"}),k("lfoDepth","Wobble depth",0,4,0,{ends:["still","wide"],group:"motion"}),k("unison","Second voice detune",0,40,6,{ends:["one voice","wide chorus"]}),k("cutoff","Cutoff",80,18e3,9e3,{curve:"exp",ends:["dark","open"],group:"filter"}),k("resonance","Resonance",0,.9,.1,{group:"filter"}),...he],Kn=class extends oe{constructor(e){super(e),this.a=new Xe,this.b=new Xe,this.b.ph=.37,this.sw=new ye(e),this.f=new me(e),this.lfo=0}setParams(e){super.setParams(e),this.sw.set(e.sweepTime*3)}strike(){this.sw.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=a/o,i=2**(s.unison/1200),h=s.unison>.5?.5:0,d=s.position+s.velPos*(this.vel-.6)+this.press*3+this.mod*2;this.f.set(s.cutoff*(1+this.press),s.resonance);let f=s.lfoRate/o;for(let p=n;p<r;p++){this.lfo+=f,this.lfo>=1&&(this.lfo-=1);let u=se(d+s.sweep*(1-this.sw.next())+s.lfoDepth*Math.sin(2*Math.PI*this.lfo),0,zt),c=this.a.next(l,u);h&&(c=(c+this.b.next(l*i,u))*.6),e[p]+=this.f.run(c)*this.env.next()*this.gain*.5}}},Fr={id:"wavetable",name:"Wavetable",family:"wavetable",summary:"A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",lesson:"A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",params:Da,Voice:Kn,presets:{"Opening vowel":{position:6,sweep:2,sweepTime:.8,velPos:1,attack:.02,sustain:.8},"Glass sweep":{position:10,sweep:4,sweepTime:2.5,lfoDepth:.4,lfoRate:.3,unison:9,attack:.15,sustain:.9,release:1.2}}};var Jt=je.length,Ba=[k("start","First wave",0,Jt-1,9,{curve:"int",choices:je}),k("stride","Step between waves",-7,7,3,{curve:"int"}),k("steps","Steps",2,8,4,{curve:"int"}),k("rate","Steps a second",.3,40,4,{curve:"exp",ends:["slow","a buzz"],group:"motion"}),k("glide","Glide between steps",0,1,.5,{ends:["hard cuts","smooth"],group:"motion"}),k("loop","Loop",0,2,1,{curve:"int",choices:["once","around","back and forth"],group:"motion"}),k("velRate","Velocity to rate",0,1,.3,{group:"motion"}),k("cutoff","Cutoff",80,18e3,7e3,{curve:"exp",group:"filter"}),k("resonance","Resonance",0,.9,.15,{group:"filter"}),...he];function Ra(t){let e=[];for(let n=0;n<t.steps;n++)e.push(((t.start+n*t.stride)%Jt+Jt)%Jt);return e}function Pr(t,e){let n=t.steps;if(t.loop===0)return Math.min(e,n-1);if(t.loop===1)return e%n;let r=2*(n-1)||1,s=e%r;return s<n-1?s:r-s}var Yn=class extends oe{constructor(e){super(e),this.r=new Xe,this.f=new me(e),this.t=0}setParams(e){super.setParams(e),this.seq=Ra(e)}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch)/o,l=this.seq,i=s.rate*(1+s.velRate*(this.vel-.5)*2)*(1+this.mod)/o;this.f.set(s.cutoff*(1+this.press*2),s.resonance);let h=1/Math.max(.02,s.glide);for(let d=n;d<r;d++){this.t+=i;let f=Math.floor(this.t),p=this.t-f,u=l[Pr(s,f)],c=l[Pr(s,f+1)],m=s.loop===0&&f>=s.steps-1?0:Math.min(1,Math.max(0,(p-(1-1/h))*h)),x=this.r.ph,w=this.r.next(a,u),C=w;if(m>0&&c!==u){let b=this.r.ph;this.r.ph=x;let S=this.r.next(a,c);this.r.ph=b,C=w+(S-w)*m}e[d]+=this.f.run(C)*this.env.next()*this.gain*.5}}},Nr={id:"wavesequence",name:"Wavesequence",family:"wavesequence",summary:"Steps through a list of waves as the note holds, gliding or cutting between them.",lesson:"Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",params:Ba,Voice:Yn,presets:{"Shifting organ":{start:4,stride:1,steps:4,rate:.8,glide:.9,attack:.05,sustain:.9,release:.5},"Glass rhythm":{start:14,stride:-5,steps:6,rate:8,glide:.1,loop:1,attack:.002,decay:1.5,sustain:.4}}};var ja=je.length,Zt=(t,e,n)=>k(t,e,0,ja-1,n,{curve:"int",choices:je,group:"corners"}),qa=[Zt("a","Corner A",0),Zt("b","Corner B",9),Zt("c","Corner C",7),Zt("d","Corner D",14),k("x","Left to right",0,1,.3,{ends:["A and C","B and D"],group:"place"}),k("y","Top to bottom",0,1,.3,{ends:["A and B","C and D"],group:"place"}),k("pathX","Path across",-1,1,.4,{group:"motion"}),k("pathY","Path down",-1,1,.2,{group:"motion"}),k("pathTime","Path time",.05,8,1.2,{curve:"exp",group:"motion"}),k("orbitRate","Orbit rate",.03,6,.3,{curve:"exp",group:"motion"}),k("orbit","Orbit size",0,.5,.05,{group:"motion"}),k("cutoff","Cutoff",80,18e3,8e3,{curve:"exp",group:"filter"}),k("resonance","Resonance",0,.9,.1,{group:"filter"}),...he],Jn=class extends oe{constructor(e){super(e),this.r=[0,1,2,3].map(n=>{let r=new Xe;return r.ph=n*.25,r}),this.path=new ye(e),this.f=new me(e),this.lfo=0}setParams(e){super.setParams(e),this.path.set(e.pathTime*3)}strike(){this.path.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch)/o,l=[s.a,s.b,s.c,s.d];this.f.set(s.cutoff,s.resonance);let i=s.orbitRate/o;for(let h=n;h<r;h++){let d=1-this.path.next();this.lfo+=i,this.lfo>=1&&(this.lfo-=1);let f=se(s.x+s.pathX*d+s.orbit*Math.cos(2*Math.PI*this.lfo)+this.mod*.5,0,1),p=se(s.y+s.pathY*d+s.orbit*Math.sin(2*Math.PI*this.lfo)+this.press*.5,0,1),u=[(1-f)*(1-p),f*(1-p),(1-f)*p,f*p],c=0;for(let m=0;m<4;m++)c+=this.r[m].next(a,l[m])*u[m];e[h]+=this.f.run(c)*this.env.next()*this.gain*.55}}},Dr={id:"vector",name:"Vector",family:"vector",summary:"Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",lesson:"Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",params:qa,Voice:Jn,presets:{"Journey pad":{a:3,b:7,c:12,d:14,x:.1,y:.1,pathX:.7,pathY:.6,pathTime:3,orbit:.1,attack:.4,sustain:.9,release:1.5},"Breathing reed":{a:6,b:13,c:3,d:15,x:.2,y:.5,pathX:.3,pathY:-.3,pathTime:.4,orbit:.03,orbitRate:5,attack:.05,sustain:.85}}};var Qt=["saw","square","pulse","resonant saw","resonant triangle"],Ha=[k("wave","Wave",0,Qt.length-1,0,{curve:"int",choices:Qt}),k("dcw","Bend",0,1,.4,{ends:["cosine","fully bent"]}),k("dcwEnv","Bend on strike",0,1,.5,{group:"motion"}),k("dcwTime","Bend settle",.01,6,.5,{curve:"exp",group:"motion"}),k("line2","Second line",0,1,0,{ends:["off","equal"]}),k("detune","Second line detune",0,30,8,{ends:["unison","wide"]}),k("line2Wave","Second line wave",0,Qt.length-1,1,{curve:"int",choices:Qt}),...he];function Br(t,e,n){let r=.5-.49*n,s=o=>o<r?o*.5/r:.5+(o-r)*.5/(1-r);switch(t){case 0:return-Math.cos(we*s(e));case 1:{let o=e*2%1,a=s(o);return Math.cos(Math.PI*a)*(e<.5?1:-1)}case 2:{let o=1-.95*n;return e<o?-Math.cos(we*e/o):-1}case 3:return(1-e)*Math.cos(we*e*(1+n*14))*1.2;default:return(e<.5?2*e:2-2*e)*Math.cos(we*e*(1+n*14))*1.2}}var Zn=class extends oe{constructor(e){super(e),this.ph=0,this.ph2=.3,this.de=new ye(e)}setParams(e){super.setParams(e),this.de.set(e.dcwTime*3)}strike(){this.de.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=a/o,i=l*2**(s.detune/1200),h=Math.min(1,1800/a);for(let d=n;d<r;d++){let f=Math.min(1,(s.dcw+s.dcwEnv*this.de.next()*this.vel+this.press*.4+this.mod*.3)*h),p=Br(s.wave,this.ph,f);s.line2>0&&(p=(p+s.line2*Br(s.line2Wave,this.ph2,f))/(1+s.line2)),this.ph+=l,this.ph>=1&&(this.ph-=1),this.ph2+=i,this.ph2>=1&&(this.ph2-=1),e[d]+=p*this.env.next()*this.gain*.5}}},Rr={id:"phasedist",name:"Phase distortion",family:"phase distortion",summary:"A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",lesson:"Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",params:Ha,Voice:Zn,presets:{"CZ-ish brass":{wave:0,dcw:.2,dcwEnv:.7,dcwTime:.4,line2:.6,detune:9,attack:.04,sustain:.8},"Resonant pluck":{wave:3,dcw:.1,dcwEnv:.9,dcwTime:.25,attack:.001,decay:.8,sustain:.1,release:.15}}};var Va=[k("fold","Fold",0,1,.35,{ends:["sine","folded many times"]}),k("symmetry","Symmetry",-1,1,0,{ends:["lopsided low","lopsided high"]}),k("foldEnv","Fold on strike",0,1,.4,{ends:["steady","bursts open"],group:"motion"}),k("foldTime","Fold settle",.01,4,.3,{curve:"exp",group:"motion"}),k("modRatio","Modulator ratio",.25,8,2,{curve:"exp",group:"source"}),k("modIndex","Modulator depth",0,1,.1,{group:"source"}),k("triangle","Triangle core",0,1,0,{ends:["sine","triangle"],group:"source"}),k("gate","Low-pass gate",0,1,.7,{ends:["loudness only","loudness and brightness"],group:"gate"}),k("gateRes","Gate resonance",0,.9,.2,{group:"gate"}),...he],jr=(t,e,n)=>Math.sin(Math.PI/2*(t*e+n)),Qn=class extends oe{constructor(e){super(e),this.ph=0,this.mph=0,this.fe=new ye(e),this.lpg=new me(e)}setParams(e){super.setParams(e),this.fe.set(e.foldTime*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=a/o,i=l*s.modRatio,h=Math.min(1,2500/a);for(let d=n;d<r;d++){let f=this.env.next(),p=this.fe.next()*this.vel,u=1+(s.fold+s.foldEnv*p+this.press*.5+this.mod*.3)*9*h,c=Math.sin(we*this.mph)*s.modIndex*4,m=Math.sin(we*this.ph+c),x=2/Math.PI*Math.asin(m),w=m+(x-m)*s.triangle,C=jr(w,u,s.symmetry*.5)-jr(0,u,s.symmetry*.5)*.5;(d&15)===0&&this.lpg.set(Math.min(o*.45,80+18e3*(1-s.gate+s.gate*f)**2),s.gateRes),C=this.lpg.run(C),this.ph+=l,this.ph>=1&&(this.ph-=1),this.mph+=i,this.mph>=1&&(this.mph-=1),e[d]+=C*f*this.gain*.5}}},qr={id:"wavefold",name:"Wavefolding",family:"waveshaping",summary:"A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",lesson:"Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",params:Va,Voice:Qn,presets:{"Bongo ping":{fold:.15,foldEnv:.8,foldTime:.08,gate:1,gateRes:.4,attack:.001,decay:.35,sustain:0,release:.2},"Rubber lead":{fold:.45,symmetry:.3,foldEnv:.3,modRatio:1,modIndex:.15,gate:.4,attack:.01,sustain:.85}}};var Hr=[{name:"a",f:[730,1090,2440]},{name:"e",f:[530,1840,2480]},{name:"i",f:[270,2290,3010]},{name:"o",f:[570,840,2410]},{name:"u",f:[300,870,2240]}],_a=[1,.5,.25],Ua=[k("vowel","Vowel",0,4,0,{ends:["a","u"]}),k("vowelEnv","Vowel move on strike",-2,2,0,{group:"motion"}),k("vowelTime","Vowel move time",.02,3,.3,{curve:"exp",group:"motion"}),k("shift","Mouth size",.6,1.8,1,{curve:"exp",ends:["large","small"]}),k("width","Resonance",.3,.97,.8,{ends:["broad","sharp"]}),k("buzz","Buzz",0,1,.6,{ends:["soft","pressed"]}),k("breathy","Breath",0,1,.1,{ends:["clear","whispered"]}),k("vibrato","Vibrato",0,1,.25,{group:"expression"}),k("vibRate","Vibrato rate",3,8,5.5,{group:"expression"}),...he];function Wa(t){t=se(t,0,4);let e=Math.min(3,Math.floor(t)),n=t-e;return Hr[e].f.map((r,s)=>r+(Hr[e+1].f[s]-r)*n)}var Xn=class extends oe{constructor(e){super(e),this.o=new Qe,this.bp=[new me(e),new me(e),new me(e)],this.rng=new ue(13),this.vib=0,this.t=0}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=s.vibRate/o;for(let l=n;l<r;l++){if((l&31)===0){let p=s.vowelEnv*Math.exp(-this.t/s.vowelTime),u=Wa(s.vowel+s.vowelEnv-p+this.mod*2);for(let c=0;c<3;c++)this.bp[c].set(u[c]*s.shift,s.width)}this.t+=1/o,this.vib+=a,this.vib>=1&&(this.vib-=1);let i=1+Math.sin(2*Math.PI*this.vib)*s.vibrato*.008*Math.min(1,this.t*2),h=ae(this.pitch)*i/o,d=this.o.next(h,s.buzz,.1+.3*(1-s.buzz))*(1-s.breathy)+this.rng.noise()*s.breathy*1.5,f=0;for(let p=0;p<3;p++)this.bp[p].run(d),f+=this.bp[p].bp*_a[p];e[l]+=f*this.env.next()*this.gain*(.6+this.press*.4)}}},Vr={id:"formant",name:"Formant",family:"source and filter",summary:"A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",lesson:"Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",params:Ua,Voice:Xn,presets:{"Choir oo":{vowel:4,shift:1.1,width:.85,buzz:.3,breathy:.2,vibrato:.35,attack:.25,sustain:.9,release:.6},"Talking bass":{vowel:1,vowelEnv:-1,vowelTime:.15,shift:.8,buzz:.9,attack:.005,decay:.5,sustain:.6,release:.1}}};var Ga=[k("bright","Brightness",0,1,.6,{ends:["nylon","steel"]}),k("t60","Ring",.1,20,3,{curve:"exp",ends:["muted","rings on"]}),k("pick","Pick position",.02,.5,.15,{ends:["by the bridge","mid string"]}),k("hardness","Pluck",0,1,.7,{ends:["finger","hard pick"]}),k("stretch","Stiffness",0,1,.1,{ends:["slack","stiff like a piano wire"]}),k("body","Body",0,1,.3,{ends:["bare string","boxy body"]}),k("bodyHz","Body size",80,800,200,{curve:"exp",ends:["large","small"]}),k("release","Damping on release",.01,2,.15,{curve:"exp",ends:["stops","rings"],group:"shape"}),k("velocity","Velocity",0,1,.7,{ends:["even","touchy"],group:"shape"})],es=class extends oe{constructor(e){super(e),this.d=new nt(Math.ceil(e/20)+8),this.lp=new Ue,this.ap=[new $t,new $t],this.ex=new Ue,this.rng=new ue(3),this.b1=new me(e),this.b2=new me(e),this.level=0,this.burst=null,this.k=0,this.y1=0}setParams(e){this.p=e,this.b1.set(e.bodyHz,.7),this.b2.set(e.bodyHz*4.3,.6)}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,!r&&(this.gain=this.velGain(n),this.level=1,this.strike())}noteOff(){this.on=!1}get active(){return this.level>1e-4||this.on}strike(){let e=this.p,n=this.sr,r=Math.max(2,Math.round(n/ae(this.pitch)));this.ex.setHz(400+(e.hardness*(.5+this.vel*.5))**2*12e3,n);let s=new Float32Array(r),o=new Float32Array(r),a=Math.max(1,Math.round(e.pick*r));for(let i=0;i<r;i++)s[i]=this.ex.run(this.rng.noise());for(let i=0;i<r;i++)o[i]=s[i]-(i>=a?s[i-a]:0);let l=0;for(let i of o)l+=i;l/=r;for(let i=0;i<r;i++)o[i]-=l;this.burst=o,this.k=0}render(e,n,r){let s=this.p,o=this.sr,a=ae(this.pitch),l=2*Math.PI*a/o,i=se(.05+s.bright*.94+this.press*.05,.02,.999),h=1-i,d=Math.atan2(h*Math.sin(l),1-h*Math.cos(l))/l,f=-.6*s.stretch,p=(1-f)/(1+f);for(let w of this.ap)w.a=f;let u=se(o/a-d-(s.stretch>0?2*p:0),2,this.d.buf.length-4),c=10**(-3/(s.t60*a)),m=10**(-3/(s.release*a)),x=this.on?c:Math.min(c,m);for(let w=n;w<r;w++){let C=0;this.burst&&this.k<this.burst.length&&(C=this.burst[this.k++]);let b=this.d.read(u);b=i*b+h*this.y1,this.y1=b,s.stretch>0&&(b=this.ap[1].run(this.ap[0].run(b))),b*=x,this.d.write(b+C),this.b1.run(b),this.b2.run(b);let S=b+s.body*(this.b1.bp*1.2+this.b2.bp*.6);this.level=this.level*.999+Math.abs(b)*.001,e[w]+=S*this.gain*.8}}},_r={id:"karplus",name:"Karplus-Strong",family:"physical model",summary:"A plucked string: noise round a loop one period long, duller each time round.",lesson:"Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",params:Ga,Voice:es,presets:{Nylon:{bright:.35,t60:2.5,pick:.2,hardness:.4,body:.5,bodyHz:110},Steel:{bright:.75,t60:5,pick:.1,hardness:.85,body:.25,bodyHz:180},"Koto-ish":{bright:.6,t60:3,pick:.06,hardness:.9,stretch:.3,body:.15},"Muted bass":{bright:.2,t60:.6,pick:.25,hardness:.3,body:.6,bodyHz:90,release:.05}}};var Xt=[{name:"string",modes:Array.from({length:24},(t,e)=>e+1)},{name:"bar",modes:[1,2.756,5.404,8.933,13.344,18.64,24.81,31.87,39.81]},{name:"marimba bar",modes:[1,3.99,9.2,10.2,15,21.4,27.2]},{name:"bell",modes:[.5,1,1.19,1.5,2,2.51,2.66,3.01,4,4.24,5.42,6]},{name:"plate",modes:[1,2.5,4,5,6.5,8.5,9,10,12.5,13,16,17]},{name:"drum skin",modes:[1,1.594,2.136,2.296,2.653,2.918,3.156,3.501,3.6,4.06,4.15,4.6]},{name:"glass bowl",modes:[1,2.32,4.25,6.63,9.38,12.5]},{name:"pipe",modes:Array.from({length:12},(t,e)=>2*e+1)}],Ka=[k("material","Material",0,Xt.length-1,1,{curve:"int",choices:Xt.map(t=>t.name)}),k("spread","Mode spread",.6,1.4,1,{ends:["squeezed","spread"]}),k("bright","Brightness",-12,6,-3,{ends:["dark","bright"]}),k("t60","Ring",.05,15,2,{curve:"exp",ends:["dead","rings on"]}),k("damping","Upper modes fade",0,1,.5,{ends:["together","upper first"]}),k("position","Strike position",.02,.5,.2,{ends:["edge","centre"]}),k("hardness","Mallet",0,1,.6,{ends:["soft felt","hard"]}),k("noise","Strike noise",0,1,.1,{ends:["clean","scraped"]}),k("bow","Held rubbing",0,1,0,{ends:["struck","bowed"]}),k("release","Damping on release",.01,3,.3,{curve:"exp",group:"shape"}),k("velocity","Velocity",0,1,.7,{group:"shape"})],ts=class extends oe{constructor(e){super(e),this.n=0,this.c1=new Float64Array(24),this.c2=new Float64Array(24),this.amp=new Float64Array(24),this.y1=new Float64Array(24),this.y2=new Float64Array(24),this.rng=new ue(5),this.mallet=0,this.malletLen=1,this.noiseLp=new Ue,this.level=0}setParams(e){this.p=e}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.mallet=0,this.level=1)}noteOff(){this.on=!1}get active(){return this.on||this.level>1e-4}setup(){let e=this.p,n=this.sr,r=ae(this.pitch),s=Xt[e.material]??Xt[1],o=this.on?1/0:e.release,a=0;for(let i=0;i<s.modes.length&&a<24;i++){let h=1+(s.modes[i]-1)*e.spread,d=r*h;if(d>n*.45||d<20)continue;let f=Math.min(o,e.t60/(1+e.damping*4*Math.log2(Math.max(1,h)))),p=10**(-3/(Math.max(.005,f)*n)),u=2*Math.PI*d/n;this.c1[a]=2*p*Math.cos(u),this.c2[a]=-p*p;let c=Math.abs(Math.sin(Math.PI*(i+1)*e.position));this.amp[a]=10**(e.bright*Math.log2(Math.max(1,h))/20)*(.25+.75*c)*Math.sin(u)*(1-p*p)*40,a++}this.n=a;let l=e.hardness*(.6+.4*this.vel);this.malletLen=Math.max(2,Math.round(n*(.004-.0037*l))),this.noiseLp.setHz(500+l*8e3,n)}render(e,n,r){this.setup();let s=this.p,o=this.n,a=(s.bow+this.press*.6)*(this.on?1:0);for(let l=n;l<r;l++){let i=0;this.mallet<this.malletLen&&(i=.5-.5*Math.cos(2*Math.PI*this.mallet/this.malletLen),this.mallet++,i+=s.noise*this.rng.noise()*i),a>0&&(i+=a*.02*this.noiseLp.run(this.rng.noise()));let h=0;for(let d=0;d<o;d++){let f=this.c1[d]*this.y1[d]+this.c2[d]*this.y2[d]+i*this.amp[d];this.y2[d]=this.y1[d],this.y1[d]=f,h+=f}this.level=this.level*.999+Math.abs(h)*.001,e[l]+=h*this.gain*1.6}}},Ur={id:"modal",name:"Modal",family:"physical model",summary:"An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",lesson:"A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",params:Ka,Voice:ts,presets:{Marimba:{material:2,bright:-6,t60:1.2,damping:.7,position:.22,hardness:.45},"Church bell":{material:3,bright:-2,t60:9,damping:.4,position:.1,hardness:.9,noise:.05},Tom:{material:5,bright:-8,t60:.6,damping:.6,position:.3,hardness:.5,noise:.4},"Bowed glass":{material:6,bright:-2,t60:6,damping:.2,hardness:.1,bow:.6}}};var Ya=[k("mouth","Mouth",0,1,0,{curve:"int",choices:["reed (clarinet)","air jet (flute)"]}),k("breath","Breath",.2,1,.65,{ends:["soft","forced"]}),k("velBreath","Velocity to breath",0,1,.4,{ends:["even","harder blows harder"]}),k("noise","Air noise",0,1,.15,{ends:["pure","airy"]}),k("stiffness","Reed or jet stiffness",0,1,.5,{ends:["loose","stiff"]}),k("aperture","Reed opening or jet length",0,1,.5,{ends:["closed","open"]}),k("loss","Bore brightness",0,1,.5,{ends:["dark wood","bright metal"]}),k("vibrato","Vibrato",0,1,.1,{group:"expression"}),k("vibRate","Vibrato rate",3,8,5.2,{group:"expression"}),...he],ns=class extends oe{constructor(e){super(e),this.bore=new nt(Math.ceil(e/20)+8),this.jet=new nt(Math.ceil(e/20)+8),this.lp=new Ue,this.dc=0,this.dcx=0,this.rng=new ue(9),this.vib=0,this.out1=0,this.hp=0}strike(){this.bore.clear(),this.jet.clear(),this.lp.y=0}render(e,n,r){let s=this.p,o=this.sr,a=s.mouth>=1;this.lp.setHz(1500+s.loss**2*9e3,o);let l=2*Math.PI*ae(this.pitch)/o,i=1-this.lp.c,h=Math.atan2(i*Math.sin(l),1-i*Math.cos(l))/l,d=se(s.breath*(1-s.velBreath+s.velBreath*(.5+this.vel))+this.press*.3,0,1.4),f=s.vibRate/o;for(let p=n;p<r;p++){this.vib+=f,this.vib>=1&&(this.vib-=1);let u=Math.sin(2*Math.PI*this.vib)*(s.vibrato*.006+this.mod*.01),c=ae(this.pitch)*(1+u),m=this.env.next(),w=d*m*(1+s.noise*.25*this.rng.noise()),C;if(a){let S=se(o/(c*2/3)-h+1.2,4,this.bore.buf.length-4),T=-this.lp.run(this.bore.read(S)),M=T-this.dcx+.995*this.dc;this.dcx=T,this.dc=M,T=M;let F=w-.5*T;this.jet.write(F),F=this.jet.read(se(S*(.2+s.aperture*.3),2,this.jet.buf.length-4));let B=1+s.stiffness,I=F*B;I=se(I*(I*I-1),-1,1),this.bore.write(I+.5*T),C=this.bore.read(S)}else{let S=se(o/c/2-h,2,this.bore.buf.length-4),M=-.95*this.lp.run(this.bore.read(S))-w*.7,F=-.2-s.stiffness*.4,B=.55+s.aperture*.3,I=se(B+F*M,-1,1);this.bore.write(w*.7+M*I),C=this.bore.read(S)}let b=C-this.out1*.6;this.out1=C,e[p]+=b*this.gain*(a?.6:2.4)}}},Wr={id:"waveguide",name:"Waveguide wind",family:"physical model",summary:"A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",lesson:"A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",params:Ya,Voice:ns,presets:{Clarinet:{mouth:0,breath:.6,stiffness:.5,aperture:.5,loss:.4,noise:.08,attack:.03,sustain:.95,release:.06},Flute:{mouth:1,breath:.75,noise:.35,stiffness:.3,aperture:.45,loss:.55,vibrato:.3,attack:.06,sustain:.95,release:.08}}};var en=null;function Ja(){if(en)return en;let t=44100,e=t*2,n=new Float32Array(e),r=ae(60);for(let o=1;o<=24;o++){let a=(o%2?1:.5)/o,l=2.5/o**.6,i=1+4e-4*o*o;for(let h=0;h<e;h++)n[h]+=a*Math.sin(we*r*o*i*h/t)*Math.exp(-6.9*h/(l*t))}let s=0;for(let o of n)s=Math.max(s,Math.abs(o));for(let o=0;o<e;o++)n[o]/=s;return en={data:n,sampleRate:t,root:60,lo:0,hi:127,velLo:0,velHi:127,name:"made here"},en}function Gr(t,e,n){let r=t?.length?t:[Ja()],s=Math.round(n*127),o=r.filter(l=>e>=(l.lo??0)&&e<=(l.hi??127)&&s>=(l.velLo??0)&&s<=(l.velHi??127));return(o.length?o:r).reduce((l,i)=>Math.abs(i.root-e)<Math.abs(l.root-e)?i:l)}var Kr=(t,e)=>{let n=Math.floor(e),r=e-n;return n+1<t.length?t[n]+(t[n+1]-t[n])*r:n<t.length?t[n]:0},Za=[k("start","Start later",0,.5,0,{ends:["from the attack","skip the attack"]}),k("tune","Tune",-100,100,0,{ends:["flat","sharp"]}),k("loop","Loop",0,1,0,{curve:"int",choices:["play through","loop the middle"]}),k("loopAt","Loop start",.05,.95,.4,{group:"loop"}),k("loopLen","Loop length",.01,.5,.15,{curve:"exp",group:"loop"}),k("cutoff","Cutoff",80,2e4,2e4,{curve:"exp",ends:["dark","as recorded"],group:"filter"}),k("velCutoff","Velocity to brightness",0,1,.3,{group:"filter"}),k("resonance","Resonance",0,.9,0,{group:"filter"}),...he],ss=class extends oe{constructor(e){super(e),this.f=new me(e),this.samples=[],this.zone=null,this.pos=0}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=Gr(this.samples,this.note,this.vel),this.pos=this.p.start*this.zone.data.length}render(e,n,r){let s=this.p,o=this.zone??(this.strike(),this.zone),a=o.data,l=o.sampleRate/this.sr*2**((this.pitch-o.root)/12+s.tune/1200),i=Math.floor(o.loopStart??s.loopAt*a.length),h=Math.min(a.length-2,Math.floor(o.loopEnd??i+s.loopLen*a.length));this.f.set(s.cutoff*(1-s.velCutoff+s.velCutoff*this.vel)*(1+this.press),s.resonance);for(let d=n;d<r;d++){s.loop&&this.pos>=h&&h>i+8&&(this.pos-=h-i);let f=Kr(a,this.pos);this.pos+=l,e[d]+=(s.cutoff>=19999?f:this.f.run(f))*this.env.next()*this.gain*.6}}},Yr={id:"pcm",name:"PCM",family:"sample playback",needsSamples:!0,summary:"A recording played back at the note's pitch, looped or not, through a filter and an envelope.",lesson:"A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",params:Za,Voice:ss,presets:{"As recorded":{},"Looped and soft":{start:.1,loop:1,loopAt:.3,loopLen:.2,cutoff:3e3,attack:.2,sustain:.9,release:.8}}},Qa=[k("position","Where in the sound",0,1,.3,{ends:["the attack","the end"]}),k("scan","Travel",-1,1,.05,{ends:["backward","forward"],group:"motion"}),k("spread","Scatter",0,.5,.05,{ends:["one place","everywhere"],group:"motion"}),k("size","Grain size",.005,.4,.08,{curve:"exp",ends:["clicks","smears"]}),k("density","Grains a second",2,200,40,{curve:"exp",ends:["sparse","dense"]}),k("pitchJitter","Pitch scatter",0,100,5,{ends:["in tune","a cloud"]}),k("window","Grain edge",0,1,.2,{ends:["soft","hard"]}),k("cutoff","Cutoff",80,2e4,12e3,{curve:"exp",group:"filter"}),...he],rs=class extends oe{constructor(e){super(e),this.samples=[],this.grains=[],this.acc=0,this.rng=new ue(17),this.f=new me(e),this.t=0,this.zone=null}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=Gr(this.samples,this.note,this.vel),this.t=0,this.grains=[],this.acc=1}render(e,n,r){let s=this.p,o=this.sr,a=this.zone??(this.strike(),this.zone),l=a.data,i=a.sampleRate/o*2**((this.pitch-a.root)/12),h=Math.max(8,Math.round(s.size*o)),d=s.density*(1+this.press)/o;this.f.set(s.cutoff,.1);for(let f=n;f<r;f++){if(this.t+=1/o,this.acc+=d,this.acc>=1&&this.grains.length<64){this.acc-=1;let c=s.position+s.scan*this.t*.1+s.spread*this.rng.noise()+this.mod*.3;c=(c%1+1)%1;let m=s.pitchJitter*this.rng.noise();this.grains.push({pos:c*(l.length-h*2*i),inc:i*2**(m/1200),age:0,len:h})}let p=0;for(let c=this.grains.length-1;c>=0;c--){let m=this.grains[c],x=m.age/m.len,w=s.window*.45+.05,C=x<w?.5-.5*Math.cos(Math.PI*x/w):x>1-w?.5-.5*Math.cos(Math.PI*(1-x)/w):1;p+=Kr(l,m.pos)*C,m.pos+=m.inc,m.age++,m.age>=m.len&&this.grains.splice(c,1)}let u=1/Math.sqrt(Math.max(1,s.density*s.size));e[f]+=this.f.run(p*u)*this.env.next()*this.gain*1.8}}},Jr={id:"granular",name:"Granular",family:"granular",needsSamples:!0,summary:"Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",lesson:"Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",params:Qa,Voice:rs,presets:{"Frozen moment":{position:.25,scan:0,spread:.01,size:.12,density:60,attack:.3,sustain:.9,release:1},Cloud:{position:.5,scan:.3,spread:.3,size:.04,density:120,pitchJitter:40,attack:.5,sustain:.9,release:2}}};rn();var ei={body:["Body","thin","full"],bell:["Bell","mellow","glassy"],ratio:["Tine ratio","low tine","high tine"],stretch:["Stretch","true","stretched"],strike:["Strike","soft","hammered"],decay:["Decay","short","long"],ring:["Tine ring","short","long"],release:["Release","stops","lingers"],shimmer:["Shimmer","dry","chorused"],space:["Space","close","roomy"],tremolo:["Tremolo","still","rocking"],sustain:["Sustain","decays","holds"],slide:["Slide response","",""],press:["Press response","",""],breath:["Breath response","",""],velocity:["Velocity","even","touchy"],trim:["Level","quiet","loud"]},ti=new Set(["decay","ring","release"]),ni=Object.entries(nn).map(([t,[e,n]])=>{let[r,s,o]=ei[t]??[t,"",""];return k(t,r,e,n,Ge.Clearwater[t],{curve:ti.has(t)?"exp":"lin",ends:s?[s,o]:null,group:["slide","press","breath","velocity"].includes(t)?"response":"sound"})}),ls=class{constructor(e){this.sr=e,this.c=new lt(e,3),this.l=new Float32Array(128),this.r=new Float32Array(128),this.n=-1,this.on=!1;for(let[n,r]of[[101,0],[100,0],[6,48],[38,0],[101,127],[100,127]])this.c.midi([176,n,r])}setParams(e){this.p=e,this.c.p={...e}}noteOn(e,n,r=!1){this.n>=0&&!r&&this.c.midi([128,this.n,64]),this.c.legato=r,this.n=Math.round(e),this.on=!0,this.c.midi([144,this.n,Math.max(1,Math.round(n*127))])}noteOff(){this.n>=0&&this.c.midi([128,this.n,64]),this.on=!1}setExpr(e,n){if(e==="press")this.c.midi([208,Math.round(n*127),0]);else if(e==="mod")this.c.midi([176,74,Math.round(64+n*63)]);else if(e==="bend"){let r=Math.max(0,Math.min(16383,Math.round(8192+n/48*8192)));this.c.midi([224,r&127,r>>7&127])}}get active(){return this.on||this.c.voices.some(e=>e.live)}render(e,n,r){for(let s=n;s<r;s+=128){let o=Math.min(128,r-s);this.c.render(this.l,this.r,0,o);for(let a=0;a<o;a++)e[s+a]+=(this.l[a]+this.r[a])*1.2}}},Xr={id:"clair",name:"Clair",family:"frequency modulation",summary:"The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",lesson:"An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",params:ni,Voice:ls,presets:Object.fromEntries(Object.entries(Ge).map(([t,e])=>[t,{...e}]))},ct=(t,e,n)=>k(t,e,-1,1,0,{ends:n}),si=[ct("brightness","Brightness",["darker","brighter"]),ct("breath","Breath",["less noise","more noise"]),ct("attack","Attack",["shorter","longer"]),ct("release","Release",["shorter","longer"]),ct("vibrato","Vibrato",["none","twice as deep"]),ct("stretch","Stretch",["as heard","bell-like"])],cs=class{constructor(e){this.sr=e,this.s=new wt(e,{voices:1}),this.n=-1,this.on=!1}setAssets(e){e?.study&&this.s.load(e.study)}setParams(e){this.p=e;for(let n of Object.keys(this.s.controls))this.s.setControl(n,e[n]??0)}noteOn(e,n,r=!1){this.s.study&&(this.n>=0&&!r&&this.s.midi([128,this.n,0]),this.s.legato=r,this.n=Math.round(e),this.on=!0,this.s.midi([144,this.n,Math.max(1,Math.round(n*127))]))}noteOff(){this.n>=0&&this.s.study&&this.s.midi([128,this.n,0]),this.on=!1}setExpr(e,n){e==="press"?this.s.midi([176,2,Math.round((.7+.3*n)*127)]):e==="mod"&&this.s.midi([176,1,Math.round(n*127)])}get active(){return this.on||this.s.voices.some(e=>e.active)}render(e,n,r){this.s.study&&this.s.render(e,n,r)}},eo={id:"study",name:"Fieldwork study",family:"additive (learned)",needsStudy:!0,summary:"A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",lesson:"A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",params:si,Voice:cs,presets:{"As learned":{}}};var ds=[Ir,Or,Lr,Fr,Nr,Dr,Rr,qr,Vr,_r,Ur,Wr,Yr,Jr,Xr,eo],ri=Object.fromEntries(ds.map(t=>[t.id,t]));function xe(t){let e=ri[t];if(!e)throw new Error(`No engine called "${t}". Engines: ${ds.map(n=>n.id).join(", ")}`);return e}var Lc=ds.filter(t=>!t.needsSamples&&!t.needsStudy);var oi=["poly","mono","legato"];var ai=Object.freeze({voices:10,mode:"poly",glide:0,glideAlways:!1,pressTone:1,timbreTone:1,modWheel:1,breathLevel:.8,breathTone:.7}),Pc=Object.freeze({mpe:!0,bend:2,memberBend:48,breath:"cc2"}),Nc=Object.freeze({subtractive:{voices:12},fm:{voices:12},additive:{voices:6},wavetable:{voices:10},wavesequence:{voices:8},vector:{voices:8},phasedist:{voices:12},wavefold:{voices:10},formant:{voices:8},karplus:{voices:12,breathLevel:.3},modal:{voices:10,breathLevel:.3},waveguide:{voices:4,breathLevel:1,breathTone:1},pcm:{voices:12},granular:{voices:6},clair:{voices:10},study:{voices:8}}),Dc=Object.freeze({"subtractive/Round bass":{mode:"legato",glide:.04,breathLevel:.6},"subtractive/Hollow lead":{mode:"legato",glide:.08,breathLevel:1,breathTone:.9},"subtractive/Soft brass":{breathLevel:1,breathTone:.9},"fm/FM bass":{mode:"legato",glide:.03,breathLevel:.6},"fm/Bell":{voices:16,breathLevel:.2},"fm/Struck tine":{voices:16,breathLevel:.2},"additive/Choir ah":{breathLevel:1},"vector/Breathing reed":{mode:"legato",glide:.03,breathLevel:1,breathTone:.9},"phasedist/CZ-ish brass":{breathLevel:1,breathTone:.9},"phasedist/Resonant pluck":{voices:14,breathLevel:.3},"wavefold/Rubber lead":{mode:"legato",glide:.06,breathLevel:1},"wavefold/Bongo ping":{voices:14,breathLevel:.2},"formant/Choir oo":{breathLevel:1},"formant/Talking bass":{mode:"legato",glide:.04,breathLevel:.8},"karplus/Muted bass":{mode:"mono",voices:1},"modal/Bowed glass":{voices:6,breathLevel:1,breathTone:1},"modal/Church bell":{voices:8,breathLevel:.1},"waveguide/Clarinet":{mode:"legato",glide:.02},"waveguide/Flute":{mode:"legato",glide:.025}}),hs=(t,e,n)=>t<e?e:t>n?n:t,ps=(t,e)=>typeof t=="number"&&Number.isFinite(t)?t:e;function to(t={},e=ai){let n={...e};if(!t||typeof t!="object")return n;n.voices=Math.round(hs(ps(t.voices,n.voices),1,16)),n.mode=oi.includes(t.mode)?t.mode:n.mode,n.glide=hs(ps(t.glide,n.glide),0,2),n.glideAlways=typeof t.glideAlways=="boolean"?t.glideAlways:n.glideAlways;for(let r of["pressTone","timbreTone","modWheel","breathLevel","breathTone"])n[r]=hs(ps(t[r],n[r]),0,1);return n}var on="menagerie-preset",so=1,ii=new Set(["CC0-1.0","PDM-1.0","public-domain"]),li=()=>globalThis.crypto?.randomUUID?.()??`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;function dt(t){let e=xe(t.engine),n=(t.sources??[]).map(s=>({...s,route:s.route??(ii.has(s.licence)&&s.evidence?"open":"private")})),r=n.length>0?n.every(s=>s.route==="open"):t.route==="open";return{format:on,v:so,id:t.id??li(),name:t.name??`${e.name} preset`,engine:e.id,params:Ce(e,t.params),route:r?"open":"private",licence:r?"CC0-1.0":"NOASSERTION",localOnly:!r,sources:n,lineage:t.lineage??{op:"made",parents:[]},level:t.level??ci(e,Ce(e,t.params),t.assets),fit:t.fit??null,assets:t.assets??null,rating:t.rating??{},...t.play?{play:to(t.play)}:{},createdAt:t.createdAt??new Date().toISOString()}}function ci(t,e,n=null){if(t.needsStudy&&!n?.study)return 0;let r=22050,s=Tr(t,e,[{t:0,dur:.5,n:60,vel:.8}],{sampleRate:r,tail:0,voices:1,assets:n,gain:1}),o=0;for(let l=0;l<s.length;l++)o+=s[l]*s[l];let a=Math.sqrt(o/Math.max(1,s.length));return a>1e-6?Math.max(-24,Math.min(48,-20-20*Math.log10(a))):0}function fs(t){let e=[],n=new Set;for(let s of t)for(let o of s.sources??[]){let a=`${o.name}|${o.url??""}`;n.has(a)||(n.add(a),e.push(o))}let r=t.every(s=>s.route==="open")?"open":"private";return e.length?{sources:r==="private"?e.map(s=>({...s,route:s.route})):e,route:r}:{sources:e,route:r}}function ro(t,{savedAt:e=new Date().toISOString(),tags:n=[],facets:r={}}={}){let s=t.route==="open",o=t.play?.voices;return{envelope:"enkerli-library-item",envelopeVersion:1,id:t.id,kind:"preset",format:on,formatVersion:so,title:t.name,creator:"menagerie",app:"menagerie",savedAt:e,provenance:{generator:{app:"menagerie",version:"0.1"},sources:t.sources.map(a=>({name:a.name,licenseClaim:a.licence??"NOASSERTION",licenseStatus:a.route==="open"?"verified":"unverified",...a.evidence?{licenseEvidence:a.evidence}:{}})),license:s?"CC0-1.0":"NOASSERTION"},facets:{piece:"menagerie",presetId:t.id,engine:t.engine,made:di(t.lineage?.op),route:t.route,...o?{voices:o>1?"poly":"mono"}:{},...t.fit?{fit:Math.round(t.fit.distance*10)/10}:{},...s?{}:{localOnly:!0},...r},tags:[...new Set(["menagerie",t.engine,t.route,...n])],payload:t}}function di(t){return!t||t==="made"?"saved":t}function oo(t){return!t||typeof t!="object"?null:t.envelope==="enkerli-library-item"?t.format===on&&(t.kind==="preset"||t.kind==="patch")&&no(t.payload)?t.payload:null:no(t)?t:null}var no=t=>t&&t.format===on&&typeof t.engine=="string"&&t.params;function hi(t,e=4){let n=xe(t.engine),r=Ce(n,t.params),s=[];for(let o of n.params){if(o.choices){s.push({id:o.id,strength:.3,text:`${o.label.toLowerCase()}: ${o.choices[r[o.id]]??r[o.id]}`});continue}if(!o.ends||!o.ends[0])continue;let a=qn(o,r[o.id]),l=Math.abs(a-.5);l<.2||s.push({id:o.id,strength:l,text:`${o.label.toLowerCase()}: ${a<.5?o.ends[0]:o.ends[1]}${l>.4?", far":""}`})}return s.sort((o,a)=>a.strength-o.strength).slice(0,e).map(o=>o.text)}var ao={colour:"colour",movement:"how the colour moves",level:"loudness over time",noise:"noise",stretch:"stretch"};function pi(t){if(!t)return"";let e=Object.entries(t.parts??{}).filter(([r])=>ao[r]).sort((r,s)=>s[1]-r[1])[0];return`${t.distance<4?"very close":t.distance<8?"close":t.distance<14?"in the family":"far"} (${t.distance.toFixed(1)})${e?`; furthest on ${ao[e[0]]} (${e[1].toFixed(1)})`:""}`}function io(t){let e=xe(t.engine);return{engine:`${e.name}: ${e.summary}`,standouts:hi(t),fit:pi(t.fit),lesson:e.lesson,route:t.route==="open"?"open: CC0, may teach the open model":"private: stays on your devices",lineage:t.lineage?.op??"made"}}var fi=t=>t==null?1:(Math.max(1,Math.min(5,t))/3)**1.5;function Et(t,{amount:e=.1,share:n=.5,rng:r=new ue(Date.now()&65535),lock:s=[]}={}){let o=xe(t.engine),a=it(o,Ce(o,t.params)),l=o.params.map((i,h)=>s.includes(i.id)||r.next()>n?a[h]:i.curve==="int"?r.next()<e*.6?r.next():a[h]:se(a[h]+e*r.gauss(),0,1));return dt({engine:o.id,params:Hn(o,l),name:`${t.name.replace(/ \(varied\)$/,"")} (varied)`,...fs([t]),assets:t.assets,lineage:{op:"mutated",parents:[t.id],amount:e}})}function lo(t,e,{rng:n=new ue(1),blendShare:r=.3,amount:s=.05}={}){let o=xe(t.engine);if(e.engine!==o.id)throw new Error("crossover needs two presets of one engine; bridge one first");let a=it(o,Ce(o,t.params)),l=it(o,Ce(o,e.params)),i=[...new Set(o.params.map(p=>p.group))],h=Object.fromEntries(i.map(p=>[p,n.next()<.5?"a":"b"])),d=o.params.map((p,u)=>{if(p.curve!=="int"&&n.next()<r){let c=n.next();return a[u]+(l[u]-a[u])*c}return h[p.group]==="a"?a[u]:l[u]}),f=dt({engine:o.id,params:Hn(o,d),name:`${t.name} \xD7 ${e.name}`,...fs([t,e]),assets:t.assets??e.assets,lineage:{op:"bred",parents:[t.id,e.id]}});return s>0?{...Et(f,{amount:s,share:.3,rng:n}),name:f.name,lineage:f.lineage}:f}function co(t,{size:e=8,keep:n=2,amount:r=.08,seed:s=7,bridge:o=null}={}){let a=new ue(s),l=t.map(p=>({...p,w:fi(p.stars)})).sort((p,u)=>u.w-p.w),i=l.reduce((p,u)=>p+u.w,0),h=()=>{let p=a.next()*i;for(let u of l)if(p-=u.w,p<=0)return u;return l[0]},d=l.slice(0,n).map(p=>p.preset),f=0;for(;d.length<e&&f++<e*10;){let p=h(),u=h(),c;if(p===u||a.next()<.25)c=Et(p.preset,{amount:r*1.5,rng:a});else if(p.preset.engine===u.preset.engine)c=lo(p.preset,u.preset,{rng:a,amount:r});else if(o){let[m,x]=p.w>=u.w?[p.preset,u.preset]:[u.preset,p.preset];c=lo(m,o(x,m.engine),{rng:a,amount:r}),c.lineage={op:"bred",parents:[m.id,x.id],note:`${x.name} heard on ${xe(m.engine).name} first`}}else c=Et(p.preset,{amount:r,rng:a});d.some(m=>m.engine===c.engine&&ui(m,c)<.02)||d.push(c)}return d}function ui(t,e){if(t.engine!==e.engine)return 1/0;let n=xe(t.engine),r=it(n,Ce(n,t.params)),s=it(n,Ce(n,e.params));return r.reduce((o,a,l)=>o+Math.abs(a-s[l]),0)/r.length}var ho=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),po=t=>String(t).replace(/ \((varied|wandered|edited)\)$/,""),fo=t=>String(t).replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"sound",mi=()=>globalThis.crypto?.randomUUID?.()??`fam-${Date.now().toString(36)}`,gi=[0,4,7,12,7,4,0].flatMap((t,e)=>[{t:e*.3,midi:[144,60+t,80+e*5]},{t:e*.3+.26,midi:[128,60+t,0]}]).concat([48,64,67].flatMap(t=>[{t:2.2,midi:[144,t,85]},{t:3.8,midi:[128,t,0]}]));function uo(t){let e=new Map;for(let n of t.learnedFrom??[]){let r=n.id??n.title;if(e.has(r))continue;let s=n.route==="open"&&t.route==="open";e.set(r,{name:n.title??n.id??"recording",licence:n.licence??"NOASSERTION",route:s?"open":"private",...s?{evidence:`Fieldwork catalogue entry ${n.id??n.title}`}:{}})}return[...e.values()]}function bi(t,e={}){return dt({engine:"study",params:e,name:t.name,sources:uo(t),route:t.route==="open"?"open":"private",assets:{study:t},lineage:{op:"made",parents:[],note:"a Fieldwork study"}})}function vi(t,{size:e=6,seed:n=Date.now()&65535}={}){let r=new ue(n),s={...t,params:Ce(xe(t.engine),t.params)};return[{preset:s},...Array.from({length:e-1},(o,a)=>({preset:Et(s,{amount:.06+a*.03,rng:r})}))]}function mo(t){let{$:e,frame:n,shell:r,env:s,say:o}=t,a=null,l=null,i=null,h=null,d=[],f=null,p=0,u=[],c=typeof s.makeVoice=="function";e("labHearing").textContent=c?"Hear it plays a sound here in this browser, on Menagerie's engines.":`${r?"Here in the plugin or the app":"Here"}, the lab's sounds can't be heard: Fieldwork's own voice plays studies only. Continue with Menagerie to play them; a sound bred from the study can be applied to it and heard with Hear a phrase.`;async function m(v){if(!c)return;let $=await t.audio();l??=await s.makeVoice($),l.post({stop:!0}),l.post({preset:v}),l.post({schedule:gi}),o(`Playing ${v.name} on ${xe(v.engine).name}.`)}function x(){l?.post({stop:!0})}function w(v){let $=Kt("menagerie",{from:"fieldwork",kind:"menagerie-preset",name:v.name,detail:`${xe(v.engine).name} \xB7 ${v.route==="open"?"open":"private"}`,filename:`${fo(v.name)}.preset.json`,mime:"application/json",text:JSON.stringify(v)},{saveFile:(L,D,H)=>t.save(L,H,D)});return $.ok?n.confirm($.text):o($.text),$}function C(v){let $=`${fo(v.name)}.preset.json`;t.save($,JSON.stringify(v,null,1),"application/json"),n.confirm(`${r?"Saved":"Exported"} ${v.name} as ${$} \xB7 a Menagerie sound \xB7 route ${v.route==="open"?"open (CC0)":"private"}`)}async function b(v,$={}){if(!s.keepPreset)throw new Error("there is no library here");let L=$.name?{...v,name:$.name}:v,D=ro(L,{facets:{madeIn:"fieldwork",...$.facets??{}},tags:["fieldwork-lab",...$.tags??[]]}),H=await s.keepPreset(D);if(!H?.ok)throw new Error(H?.error||"the library didn't take it");return{item:D,where:H.where??"your library"}}function S(v,{stars:$=null,onStar:L=null,index:D=null}={}){let H=document.createElement("div");H.className="card",H.setAttribute("role","listitem");let G=io(v),be=xe(v.engine),O=v.lineage?.op??"made";H.innerHTML=`<h4></h4><p class="note"></p><p class="note standouts"></p><p><span class="route ${ho(v.route)}">${ho(v.route)}</span></p>
      <div class="row"></div>${L?'<div class="row stars" role="group"></div>':""}`,H.querySelector("h4").textContent=v.name,H.querySelector(".note").textContent=[be.name,O,G.fit?`match: ${G.fit}`:null].filter(Boolean).join(" \xB7 "),H.querySelector(".standouts").textContent=G.standouts.slice(0,2).join("; ");let U=H.querySelector(".row"),re=(de,pe,ve={})=>{let ke=document.createElement("button");return ke.type="button",ke.className=`es-btn es-small${ve.primary?" es-primary":""}`,ke.textContent=de,ve.aria&&ke.setAttribute("aria-label",ve.aria),ve.disabled&&(ke.disabled=!0,ke.title=ve.disabled),ke.onclick=()=>pe(ke),U.append(ke),ke};if(re("Hear it",()=>m(v),{primary:!0,aria:`Hear ${v.name}`,disabled:c?null:"Can't be heard here: continue with Menagerie"}),v.engine==="study"&&t.getStudy()&&re("Apply to the study",()=>t.applyControls(v.params,v.name),{aria:`Apply ${v.name}'s settings to the open study`}),re(D===0&&d.length?"New family from it":"Breed from it",()=>{ee(v,"this lab"),R()},{aria:`Breed a family from ${v.name}`}),re("Continue with Menagerie",()=>w(v),{aria:`Continue with Menagerie: ${v.name}`}),re(r?"Save as a file\u2026":"Save as a file",()=>C(v),{aria:`Save ${v.name} as a file`}),s.keepPreset&&re("Save in your library",async de=>{try{let{item:pe,where:ve}=await b(v);de.textContent="Saved",de.disabled=!0,n.confirm(`Saved ${pe.title} in ${ve} \xB7 a Menagerie sound \xB7 route ${v.route}`,[{label:"Continue with Menagerie",run:()=>w(v)}])}catch(pe){o(`Not saved: ${pe.message}.`)}},{aria:`Save ${v.name} in your library`}),L){let de=H.querySelector(".stars");de.setAttribute("aria-label",`Stars for ${v.name}`);for(let pe=1;pe<=5;pe++){let ve=document.createElement("button");ve.type="button",ve.className="es-btn es-small",ve.textContent=`${pe}\u2605`,ve.setAttribute("aria-label",`${pe} star${pe>1?"s":""}`),ve.setAttribute("aria-pressed",String($===pe)),ve.onclick=()=>L(pe),de.append(ve)}}return H}function T(v){return a?.terminate(),a=s.worker(),e("labCancel").hidden=!1,a.onmessage=$=>{v($.data)&&M()},a.onerror=$=>{e("labMatchStatus").textContent=`The matcher stopped: ${$.message??"an error"}.`,M()},a}function M(){a?.terminate(),a=null,e("labCancel").hidden=!0,e("labProgress").hidden=!0}e("labCancel").onclick=()=>{M(),e("labMatchStatus").textContent="Stopped matching.",o("Stopped matching.")};function F(v){let $=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();return[{name:e("labSrcName").value.trim()||v,licence:$?"CC0-1.0":"NOASSERTION",evidence:$?e("labSrcEvidence").value.trim():void 0,route:$?"open":"private"}]}function B(){let v=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();e("labRoute").textContent=v?"open":"private",e("labRoute").className=`route ${v?"open":"private"}`}for(let v of["labIsOpen","labSrcEvidence","labSrcName"])e(v).addEventListener("input",B),e(v).addEventListener("change",B);function I(v,$){let L=Number(e("labBudget").value),D=14;e("labProgress").hidden=!1,e("labProgress").value=0,e("labMatches").replaceChildren();let H=0;o(`Making sounds from ${$}: every engine is tried, then the closest four settle.`),T(G=>(G.note!=null?e("labMatchStatus").textContent=`Heard as MIDI note ${G.note.toFixed(1)}. Trying every engine\u2026`:G.note===null&&(e("labMatchStatus").textContent=`Playing ${$} at three notes and two loudnesses. Trying every engine\u2026`),G.step&&(H++,e("labProgress").value=Math.min(1,H/(D*30+4*L))),G.error?(e("labMatchStatus").textContent=G.error,o(G.error),!0):G.matched?(q(G.matched,G.glimpsed??[],$),!0):!1)).postMessage(v)}function q(v,$,L){u=v,e("labMatches").replaceChildren(...v.map(O=>S(O)));let H=v.length,G=`${H} sound${H===1?"":"s"}`,be=`${G} from ${L}, closest first.${$.length?` Only glimpsed: ${$.map(O=>`${xe(O.engine).name} ${O.distance.toFixed(1)}`).join(", ")}.`:""}`;e("labMatchStatus").textContent=be,n.confirm(`Made ${G} from ${L} \xB7 in the Sound lab \xB7 route ${v[0]?.route??"private"}`,v[0]?[{label:"Hear the closest",run:()=>m(v[0])}]:[])}e("labAudio").onchange=()=>{i=null},e("labAudio").onclick=v=>{s.pickFile&&(v.preventDefault(),s.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf",$=>{i=$,e("labMatchStatus").textContent=`Chosen: ${$.name}`}))},s.pickFile&&(e("labAudio").hidden=!0,e("labChoose").hidden=!1,e("labChoose").onclick=()=>e("labAudio").onclick(new Event("click")));async function V(v){if(!v){e("labMatchStatus").textContent="Choose a recording first.",o("Choose a recording first.");return}let $,L;try{let H=new OfflineAudioContext(1,1,44100),G=await H.decodeAudioData(await v.arrayBuffer());$=new Float32Array(G.length),L=G.sampleRate;for(let be=0;be<G.numberOfChannels;be++){let O=G.getChannelData(be);for(let U=0;U<O.length;U++)$[U]+=O[U]/G.numberOfChannels}}catch(H){e("labMatchStatus").textContent=`${v.name} didn't read as audio: ${H.message}`,o(`${v.name} didn't read as audio.`);return}e("labIsOpen").checked&&!e("labSrcEvidence").value.trim()&&(e("labMatchStatus").textContent="Saying why you believe it's open is what makes it open; without that it stays private.");let D=v.name.replace(/\.[^.]+$/,"");I({match:{samples:$,sampleRate:L,note:e("labNote").value===""?null:Number(e("labNote").value),label:D,sources:F(v.name),budget:Number(e("labBudget").value)}},D)}e("labMatch").onclick=()=>V(i??e("labAudio").files?.[0]),e("labMatchStudy").onclick=()=>{let v=t.getStudy();v&&I({matchStudy:{study:v,controls:t.getControls(),label:v.name,sources:uo(v),budget:Number(e("labBudget").value)}},v.name)};function ee(v,$){h=v,e("labParent").textContent=`Parent: ${v.name} \xB7 ${xe(v.engine).name} \xB7 route ${v.route}${$?` \xB7 from ${$}`:""}`,e("labFromParent").hidden=!1,e("labFromParent").textContent=`Start a family from ${v.name}`}function Q(){e("labNextGen").disabled=d.length<2,e("labKeepFamily").disabled=d.length===0,e("labFamily").replaceChildren(...d.map((v,$)=>S(v.preset,{stars:v.stars??null,index:$,onStar:L=>Z($,L)})))}function R(v=h,{seed:$}={}){return v?(v!==h&&ee(v),f=mi(),p=0,d=vi(v,{seed:$}),Q(),e("labFamilyStatus").textContent=`A family from ${v.name}: rate them, then ask for the next generation.`,o(`Started a family of ${d.length} from ${v.name}.`),d):(o("Choose a sound to breed from first."),[])}function Z(v,$){if(!d[v])return;d[v].stars=Math.max(1,Math.min(5,$)),e("labFamily").children[v]?.querySelector(".stars")?.querySelectorAll("button").forEach((D,H)=>D.setAttribute("aria-pressed",String(H+1===d[v].stars)))}function _({seed:v=Date.now()&65535}={}){if(d.length<2)return d;let $=co(d,{size:6,keep:2,seed:v});return p++,d=$.map(L=>({preset:L})),Q(),e("labFamilyStatus").textContent=`Generation ${p}: the two you liked most stayed; the rest are their children.`,o(`Generation ${p}: ${d.length} sounds.`),d}async function te(){let v=`${po(d[0]?.preset.name??"Family")} family`,$=0;try{for(let L of d)await b(L.preset,{name:`${po(L.preset.name)}${L.stars?` ${"\u2605".repeat(L.stars)}`:""}`,facets:{family:f,familyName:v,generation:p,...L.stars?{rating:L.stars}:{}},tags:["family"]}),$++;n.confirm(`Saved all ${$} in your library, together as "${v}" \xB7 Menagerie sounds, generation ${p}`)}catch(L){o(`Saved ${$} of ${d.length}: ${L.message}.`)}return $}e("labFromStudy").onclick=()=>{let v=t.getStudy();v&&(ee(bi(v,t.getControls()),"this study"),R())},e("labFromParent").onclick=()=>R(),e("labNextGen").onclick=()=>_(),e("labKeepFamily").onclick=()=>te(),e("labKeepFamily").hidden=!s.keepPreset;async function N(v){let $=await v.text(),L=Ct($);if(L==="menagerie-preset"){j(JSON.parse($),{from:v.name});return}o(`${v.name} isn't a Menagerie sound (it reads as ${L==="fieldwork-study"?"a Fieldwork study: open it with Open\u2026 in the head":L}) \xB7 nothing changed.`)}e("labOpen").onchange=()=>{let v=e("labOpen").files[0];v&&N(v),e("labOpen").value=""},e("labOpen").onclick=v=>{s.pickFile&&(v.preventDefault(),s.pickFile("*.json",N))};function j(v,{from:$="Menagerie",arrival:L=!1}={}){let D=oo(v);if(!D)return o(`${$}: that isn't a Menagerie sound \xB7 nothing changed.`),null;let H=dt(D);ee(H,$),t.showLab();let G=`From ${$}: ${H.name} \xB7 a sound on ${xe(H.engine).name} \xB7 route ${H.route}`;return L?n.arrival(G,[{label:"Breed from it",run:()=>R(H)}]):n.confirm(G,[{label:"Breed from it",run:()=>R(H)}]),H}function z(v){e("labFromStudy").disabled=!v,e("labMatchStudy").disabled=!v,e("labFromStudy").textContent=v?`Start a family from ${v.name}`:"Start a family from this study",e("labMatchStudy").textContent=v?`Match ${v.name} on the engines`:"Match this study on the engines"}return B(),{receive:j,startFamily:R,rate:Z,nextGeneration:_,keepFamily:te,studyChanged:z,stop:x,hear:m,continueWithMenagerie:w,saveAsFile:C,family:()=>d,parent:()=>h,results:()=>u,generation:()=>p,showMatches:q}}var Ci=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],$i=["C","C sharp","D","E flat","E","F","F sharp","G","A flat","A","B flat","B"],et=t=>Ci[(Math.round(t)%12+12)%12]+(Math.floor(Math.round(t)/12)-1);function zi(t,{legato:e=!1}={}){let n=t.range.low,r=t.range.high,s=Math.max(n,Math.min(r-7,ot(t).note)),o=e&&t.kind==="sustained",a=[],l=.05;for(let[i,h]of[0,2,4,5,7,4,2].entries()){let d=Math.min(r,s+h);a.push({t:l,end:l+(o?.38:.34),n:d,vel:70+h*4,...o?{legato:i>0}:{}}),l+=.36}return a.push({t:l,end:l+1.4,n:s,vel:96,...o?{legato:!0}:{}}),a}var vo=4e3,Ei={legato:!0};function Ti(t){let e=[];for(let n of t){n.legato!==void 0&&e.push({t:n.t-.001,midi:[176,68,n.legato?127:0]}),n.press||e.push({t:n.t-.001,midi:[176,11,127]}),e.push({t:n.t,midi:[144,Math.round(n.n),n.vel??100]}),e.push({t:n.end,midi:[128,Math.round(n.n),0]});for(let r of n.press??[])e.push({t:n.t+r.t,midi:[176,11,Math.round(r.v*127)]})}return e.sort((n,r)=>n.t-r.t)}var bs=t=>t===0?"as heard":`${t>0?"+":"\u2212"}${Math.abs(t).toFixed(2)}`;function xo(t){let e=g=>document.getElementById(g),n=Ar({app:"fieldwork",idle:"Choose a study, then Hear a phrase or play the keys."}),r=n.shell;n.slot.append(...e("studySlot").childNodes),e("studySlot").remove();let s=g=>n.say(g),o=g=>{e("status").textContent=g,s(g)},a=null,l=null,i=null,h=[],d=[],f=null,p=null,u=null,c=null,m=null,x=!1,w=null,C=[],b=(g,y,A)=>t.save(g,y,A);async function S(){return a?(a.state==="suspended"&&await a.resume(),a):(a=new AudioContext,l||(l=await t.makeVoice(a),M()),a)}async function T(){return l?(a?.state==="suspended"&&await a.resume(),l):(t.voiceNeedsContext===!1?(l=await t.makeVoice(null),M()):await S(),l)}function M(){if(l){i&&l.post({study:i});for(let[g,y]of Object.entries(Ve()))y&&l.post({control:[g,y]});e("legato").checked&&l.post({legato:!0}),e("useShape").checked||l.post({useShape:!1})}}let F=g=>l?.post({midi:g});async function B(g){await T(),l.post({stop:!0}),l.post({schedule:Ti(g)})}function I(){l?.post({stop:!0});try{w?.stop()}catch{}w=null,ut.stop()}let q=()=>(i?.name??"study").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"study",V=()=>i?`${i.heard.notes} notes \xB7 ${et(i.range.low)}\u2013${et(i.range.high)}`:"";function ee(){if(!i){n.setCurrent({label:"No study open",detail:"",changed:!1});return}n.setCurrent({label:i.name,detail:V(),changed:x})}function Q(g=!0){x=g,ee()}function R(g=null){if(r){n.setStatus({input:"Host MIDI",output:"Host audio"});return}let y=g??{sample:"Sample study",file:"Study file",audio:`Audio file${h.length===1?"":"s"}`,probe:"Probe recording",handoff:"From another piece"}[m]??"Computer keys";n.setStatus({input:c&&!g?`${y} \xB7 MIDI in`:y,output:"This browser"})}function Z(g,y,A){b(g,A,y)}n.setContinue([{label:"Play this study in Menagerie",note:"A copy opens there as a study sound; this study stays here",shellLabel:t.handoffs?"Keep this study for Menagerie":"Export this study for Menagerie\u2026",shellNote:t.handoffs?"Kept in the suite library; Menagerie offers it when it next opens":"Saves a study file to open in Menagerie",unavailable:()=>i?null:"Open or learn a study first",run:()=>Kt("menagerie",{from:"fieldwork",kind:"fieldwork-study",name:i.name,detail:`${V()} \xB7 ${i.route==="open"?"open":"private"}`,filename:`${q()}.study.json`,mime:"application/json",text:JSON.stringify(hn())},{saveFile:Z,library:t.handoffs??null})},{label:"Export the study",note:"A .study.json file, with its route",shellLabel:"Export the study\u2026",unavailable:()=>i?null:"Open or learn a study first",run:()=>ks()}]);function _(g,y,A){let E=C.find(P=>P.study===g);E||(E={id:`s${C.length+1}-${Date.now().toString(36)}`,study:g,label:y??g.name,kind:A},C.push(E)),te(E.id)}function te(g){let y=e("studyPick");y.replaceChildren(...C.map(A=>Object.assign(document.createElement("option"),{value:A.id,textContent:A.label}))),C.length||y.append(Object.assign(document.createElement("option"),{value:"",textContent:"None open"})),g&&(y.value=g)}e("studyPick").onchange=()=>{let g=C.find(y=>y.id===e("studyPick").value);!g||g.study===i||(i&&(i.controls=Ve()),O(g.study,{kind:g.kind??"file"}),s(`Opened ${g.study.name}: ${V()}.`))},e("openStudyBtn").onclick=()=>e("studyFile").click(),e("studyFile").addEventListener("change",async g=>{let y=g.target.files[0];y&&N(y,await y.text()),g.target.value=""});async function N(g,y){let A=Ct(y);if(A==="fieldwork-study")try{let E=JSON.parse(y);return await U(E.envelope?E.payload:E)}catch(E){return s(`${g.name} didn't open: ${E.message}`),!1}return A==="menagerie-preset"?(n.confirm(`${g.name} is a Menagerie sound, not a study \xB7 nothing changed`,[{label:"Breed from it in the Sound lab",run:()=>{ut.receive(JSON.parse(y),{from:g.name})}}]),!1):(s(`${g.name} isn't a Fieldwork study (it reads as ${A==="unknown"?"something else":A}) \xB7 nothing changed.`),!1)}let j=e("drop");j.addEventListener("dragover",g=>{g.preventDefault(),j.classList.add("over")}),j.addEventListener("dragleave",()=>j.classList.remove("over")),j.addEventListener("drop",g=>{g.preventDefault(),j.classList.remove("over"),L([...g.dataTransfer.files])}),e("files").addEventListener("change",g=>L([...g.target.files]));function z(){let g=e("sourceUrl").value.trim()||null;return{licence:e("licence").value,source:{name:e("sourceName").value.trim()||null,url:g},instrument:e("instrument").value.trim()||null}}function v(){let g=z(),{route:y}=Ht({kind:"audio",title:"a recording",licence:g.licence,source:g.source,about:{description:g.instrument??"a recording"}});$(e("declaredRoute"),y)}for(let g of["licence","sourceName","sourceUrl","instrument"])e(g).addEventListener("input",v),e(g).addEventListener("change",v);function $(g,y){g.textContent=y??"none",g.className=`route ${y??""}`.trim()}async function L(g){if(!g.length)return;let y=await S();o(`Listening to ${g.length} file${g.length===1?"":"s"}\u2026`),await new Promise(E=>setTimeout(E,20));let A=z();h=[],d=[],f=null,p=null;for(let E of g)try{let P=await E.arrayBuffer(),W=await y.decodeAudioData(P.slice(0)),X=D(W),ie={...er(E.name),...A.instrument?{instrument:A.instrument}:{},description:E.name},le={kind:"audio",title:E.name,licence:A.licence,source:A.source,about:ie,bytes:E.size,mediaType:E.type||null,gathered:{by:"fieldwork page"}},{route:Me,reasons:Ie}=Ht(le),ze=qt({...le,route:Me,sha256:await H(P)});Ie.length&&(ze.about.privateBecause=Ie),d.push(ze),h.push(Nt(X,W.sampleRate,{id:ze.id,title:E.name,licence:ze.licence,route:Me,...ie}))}catch(P){o(`Couldn't read ${E.name}: ${P.message}`)}m="audio",G(g[0].name.replace(/\.[^.]+$/,""))}function D(g){let y=g.length,A=new Float32Array(y);for(let E=0;E<g.numberOfChannels;E++){let P=g.getChannelData(E);for(let W=0;W<y;W++)A[W]+=P[W]/g.numberOfChannels}return A}async function H(g){let y=await crypto.subtle.digest("SHA-256",g);return[...new Uint8Array(y)].map(A=>A.toString(16).padStart(2,"0")).join("")}function G(g){let y;try{y=rt(h,{name:g})}catch(P){o(P.message);return}let A=d.length>0&&d.every(P=>P.route==="open");y.route=A?"open":"private",y.licence=A?"CC0-1.0":"NOASSERTION",y.localOnly=!A,y.clair=$n(y),y.words=Cn(y),y.ratings=[],u=h.find(P=>!P.meta.articulation||P.meta.articulation==="note")??h[0];let E=be(u);E.length&&(y.check=Js(u.samples,Sn(y,E,{sampleRate:u.sampleRate,tail:.5}),u.sampleRate)),O(y,{kind:m,keepSources:!0}),Q(!0),o(`Learned ${y.name} from ${y.heard.notes} note${y.heard.notes===1?"":"s"}. Teaching the shape model\u2026`),setTimeout(()=>{if(i===y)try{Us(y,h),y.zones.length>=3&&(y.shape.fillIn=_s(h,{epochs:20})),l?.post({study:y}),ke(),o(`Learned ${y.name} from ${y.heard.notes} note${y.heard.notes===1?"":"s"}, with a shape model.`)}catch(P){o(`Learned ${y.name}; no shape model (${P.message}).`)}},50)}let be=g=>g.notes.filter(y=>y.pitch!==null).map(y=>({t:y.t0,end:y.t1,n:y.pitch,vel:g.meta.velocity??100}));function O(g,{kind:y="file",keepSources:A=!1}={}){i=g,A||(h=[],d=[],f=null,u=null),i.ratings??=[],i.words??=Cn(i),i.clair??=$n(i),m=y,Tt(i.controls??{},{toVoice:!1}),l?.post({study:i});for(let[E,P]of Object.entries(Ve()))l?.post({control:[E,P]});_(i,y==="sample"?`${i.name} (sample)`:i.name,y),x=!1,ke()}async function U(g,{kind:y="file"}={}){return g?.format!=="fieldwork-study"?(s("That file isn't a Fieldwork study \xB7 nothing changed."),!1):(O(g,{kind:y}),t.voiceNeedsContext===!1&&await T(),s(`Opened ${i.name}: ${V()}. Hear a phrase, or play the keys.`),!0)}async function re(){let g=await U(await t.sampleStudy(),{kind:"sample"});return g&&Tt({...i.controls??{},...Ei},{toVoice:!0}),g}e("sample").onclick=()=>re();let de=[],pe=null;function ve(){clearTimeout(pe),pe=null,e("startOver").textContent="Start over",e("startOver").classList.remove("armed")}e("startOver").onclick=()=>{if(!i){de=[],s("Nothing to clear: bring a sound to start.");return}if(!pe){e("startOver").textContent="Press again to start over",e("startOver").classList.add("armed"),pe=setTimeout(()=>{ve(),s("Start over cancelled: nothing was cleared.")},vo),s(`Press Start over again within ${vo/1e3} seconds to clear ${i.name}${x?" and its changes not kept":""}.`);return}ve();let g=i.name,y=x,A=C.findIndex(E=>E.study===i);A>=0&&C.splice(A,1),l?.post({stop:!0}),i=null,h=[],d=[],f=null,u=null,de=[],x=!1,te(),ke(),n.confirm(`Cleared ${g}${y?", with changes not kept":""} \xB7 bring a sound, or open the sample study, to start again`,[{label:"Open the sample study",run:()=>re()}])},e("startOver").addEventListener("blur",()=>{pe&&ve()});function ke(){let g=!!i;for(let ie of["hearPhrase","hearDemo","hearClair","saveStudy"])e(ie).disabled=!g;if(e("saveEntries").disabled=!d.length,ee(),R(),ut.studyChanged(i),!g){e("summary").textContent="No study open. Open the sample study, open a study file, or bring a sound.";for(let ie of["hearSource","hearStudy","noSource"])e(ie).hidden=!0;$(e("sourceRoute"),null),e("sourceLine").textContent="",e("check").textContent="",e("credits").textContent="",$(e("route"),null),e("routeWhy").textContent="",e("travels").textContent="",e("words").replaceChildren(),e("explore").hidden=!0,e("rateClose").hidden=!0,e("saveProbe").hidden=!0;for(let ie of["rateClose","rateSound"])e(ie).querySelectorAll("button").forEach(le=>le.remove());return}e("summary").textContent=`${i.name}: a ${i.kind} sound, learned from ${i.heard.notes} notes (${et(i.range.low)} to ${et(i.range.high)}).`;let y=!!u;e("hearSource").hidden=!y,e("hearStudy").hidden=!y,e("noSource").hidden=y,e("rateClose").hidden=!y;let A=i.learnedFrom??[],E=[...new Set(A.map(ie=>ie.title??ie.id))];$(e("sourceRoute"),i.route==="open"?"open":"private"),e("sourceLine").textContent=y?`${h.length} recording${h.length===1?"":"s"} here`:E.length?`learned from ${E.slice(0,2).join(", ")}${E.length>2?` and ${E.length-2} more`:""}`:"",e("credits").textContent=i.credits?.length?`Credit: ${i.credits.join("; ")}`:"",e("check").textContent=i.check?`Listening check: ${i.check.score}/100`:"",e("check").title=i.check?`Colour off by ${i.check.colour} dB on average, level by ${i.check.envelope} dB.`:"";let P=e("words");P.replaceChildren();for(let ie of i.words){let le=document.createElement("p");le.innerHTML='<b></b>: <span></span> <span></span><br><span class="try"></span>',le.children[0].textContent=ie.about,le.children[1].textContent=ie.heard,le.children[2].textContent=ie.lesson,le.querySelector(".try").textContent=`Try it: ${ie.tryIt}`,P.append(le)}ko(),vs("rateClose","fit"),vs("rateSound","sound");let W=i.route==="open";$(e("route"),W?"open":"private");let X=d.flatMap(ie=>ie.about?.privateBecause??[]);e("routeWhy").textContent=W?"Every source is public domain or CC0, with its source named: what was learned may be shared.":X.length?`Because ${[...new Set(X)].slice(0,2).join("; ")}.`:"It stays on this computer.",e("travels").textContent=`What travels: the study (${i.zones?.length??0} zones${i.shape?", its shape model":""}, its words and Clair patch)${d.length?`; catalogue entries for ${d.length} recording${d.length===1?"":"s"}`:""}. Recordings stay where they are.`,e("saveProbe").hidden=!f}function ko(){let g=e("explore");if(g.hidden=!i.shape,i.shape){let y=e("exNote");y.min=String(i.range.low-12),y.max=String(i.range.high+12),y.value=String(ot(i).note);let A=i.shape.fillIn;e("fillIn").textContent=A?.rows.length?`Tested on notes it never heard: the shape model's colour was ${A.model} dB off on average, the study's blend ${A.study} dB off.`:""}an()}for(let g of["exNote","exVel","exTime"])e(g).addEventListener("input",()=>an());e("useShape").addEventListener("change",async g=>{await T(),l.post({useShape:g.target.checked})});function an(){let g=e("harmonics"),y=null;try{y=g.getContext?.("2d")??null}catch{y=null}if(!y||!i)return;let A=g.width,E=g.height;y.clearRect(0,0,A,E);let P=getComputedStyle(g),W=getComputedStyle(document.body).color,X=P.getPropertyValue("--es-accent").trim()||W,ie=P.getPropertyValue("--es-dim-breath").trim()||W,le=ot(i),Me=`harmonics at ${et(le.note)} (dB)`;if(i.shape){let Y=Number(e("exNote").value),Ee=Number(e("exVel").value),Je=Number(e("exTime").value);e("exNoteName").textContent=et(Y),e("exVelVal").textContent=String(Ee),e("exTimeVal").textContent=`${Je.toFixed(2)} s`;let Ot=xt(i.shape,{pitch:Y,velocity:Ee,t:Je,loudness:0}),pn=Math.max(...Ot.harm),Ss=wn(i,Y),zo=Math.max(...Ss);le={harm:Array.from(Ot.harm,mt=>mt-pn),attackDelta:Array.from(Ss,(mt,Eo)=>mt-zo-(Ot.harm[Eo]-pn)),noise:Array.from(Ot.noise,mt=>mt-pn),noiseAttack:new Array(ce.length).fill(-120)},Me=`${et(Y)}, velocity ${Ee}, ${Je.toFixed(2)} s in: the shape model (filled), the study's blend (outline)`}g.setAttribute("aria-label",`Harmonics and noise of ${i.name}: ${Me}`);let Ie=6,ze=-66,Se=Y=>E-18-(Math.max(ze,Math.min(Ie,Y))-ze)/(Ie-ze)*(E-30),Ye=40,ne=A*.72/Ye;y.font="11px system-ui",y.fillStyle=W,y.fillText(Me,4,12);for(let Y=0;Y<Ye;Y++){let Ee=le.harm[Y];Ee>-110&&(y.fillStyle=X,y.fillRect(4+Y*ne,Se(Ee),ne-2,E-18-Se(Ee)));let Je=Ee+(le.attackDelta[Y]??0);Ee>-110&&(y.strokeStyle=W,y.strokeRect(4+Y*ne,Se(Je),ne-2,1)),((Y+1)%5===0||Y===0)&&(y.fillStyle=W,y.fillText(String(Y+1),4+Y*ne,E-4))}let $e=A*.76,Oe=ce.length,st=A*.23/Oe;y.fillStyle=W,y.fillText("noise per octave",$e,12);for(let Y=0;Y<Oe;Y++){let Ee=le.noise[Y],Je=le.noiseAttack[Y];Ee>-110&&(y.fillStyle=ie,y.fillRect($e+Y*st,Se(Ee),st-2,E-18-Se(Ee))),Je>-110&&(y.strokeStyle=W,y.strokeRect($e+Y*st,Se(Je),st-2,1)),y.fillStyle=W,y.fillText(ce[Y]>=1e3?`${ce[Y]/1e3}k`:String(ce[Y]),$e+Y*st,E-4)}}function vs(g,y){let A=e(g);A.querySelectorAll("button").forEach(P=>P.remove());let E=i.ratings.find(P=>P.on===y)?.value??0;for(let P=1;P<=5;P++){let W=document.createElement("button");W.className="es-btn es-small",W.textContent="\u2605".repeat(P),W.setAttribute("aria-label",`${P} of 5`),W.setAttribute("aria-pressed",String(P===E)),W.onclick=()=>{i.ratings=i.ratings.filter(X=>X.on!==y),i.ratings.push({on:y,value:P,by:"you",at:new Date().toISOString()}),d=d.map(X=>Xs(X,y==="fit"?"labels":"sound",P)),A.querySelectorAll("button").forEach((X,ie)=>X.setAttribute("aria-pressed",String(ie+1===P))),Q(!0)},A.append(W)}}async function xs(g,y){let A=await S(),E=A.createBuffer(1,g.length,y);E.copyToChannel(g,0);try{w?.stop()}catch{}let P=A.createBufferSource();P.buffer=E,P.connect(A.destination),P.start(),w=P}e("hearPhrase").onclick=async()=>{if(!i)return;let g=e("legato").checked&&i.kind==="sustained";await B(zi(i,{legato:g})),s(`Playing a ${g?"slurred ":""}phrase on ${i.name}.`)};let ys=async()=>{i&&(await B(An(i)),s(`Playing ${i.name}'s articulations: soft to loud, slurred, staccato, a swell, a long note.`))};e("hearDemo").onclick=ys,e("noSourceDemo").onclick=ys,e("stopAll").onclick=()=>{I(),s("Stopped.")},e("hearSource").onclick=()=>u&&xs(u.samples,u.sampleRate),e("hearStudy").onclick=()=>{if(!u)return;let g=be(u);xs(Sn(i,g,{sampleRate:u.sampleRate,controls:Ve()}),u.sampleRate)},e("hearClair").onclick=async()=>{if(!i)return;let g=await S(),{playClair:y}=await Promise.resolve().then(()=>(bo(),go)),A=An(i).map(({t:E,end:P,n:W,vel:X})=>({t:E,end:P,n:W,vel:X}));y(g,A,{patch:i.clair})};function Mo(){let g=e("keys");g.replaceChildren();for(let y=48;y<=72;y++){let A=document.createElement("button"),E=[1,3,6,8,10].includes(y%12);A.type="button",A.className=E?"black":"",A.dataset.n=String(y),A.setAttribute("aria-label",`${$i[y%12]} ${Math.floor(y/12)-1}`),y%12===0&&(A.textContent=et(y));let P=async()=>{!i||A.classList.contains("down")||(A.classList.add("down"),await T(),F([144,y,100]))},W=()=>{A.classList.contains("down")&&(A.classList.remove("down"),F([128,y,0]))};A.onpointerdown=X=>{try{A.setPointerCapture?.(X?.pointerId)}catch{}return P()},A.onpointerup=W,A.onpointercancel=W,A.onkeydown=X=>{(X.key===" "||X.key==="Enter")&&!X.repeat&&(X.preventDefault(),P())},A.onkeyup=X=>{(X.key===" "||X.key==="Enter")&&W()},A.onblur=W,g.append(A)}}let ln={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},pt=0,cn=new Set,So=g=>g?.closest?.("input:not([type=range]):not([type=checkbox]), select, textarea");addEventListener("keydown",async g=>{if(!i||g.repeat||g.metaKey||g.ctrlKey||g.altKey||So(g.target))return;let y=g.key.toLowerCase();if(y==="z"){pt=Math.max(-36,pt-12);return}if(y==="x"){pt=Math.min(36,pt+12);return}if(!(y in ln))return;await T();let A=60+pt+ln[y];cn.add(y+A),F([144,A,100])}),addEventListener("keyup",g=>{let y=g.key.toLowerCase();if(y in ln)for(let A of[...cn])A.startsWith(y)&&(cn.delete(A),F([128,Number(A.slice(y.length)),0]))});let Ao=e("controls");for(let[g,y]of Object.entries(Rt)){let A=document.createElement("label");A.innerHTML='<span></span><input type="range" min="-1" max="1" step="0.01" value="0"><small></small>',A.children[0].textContent=y.label,A.children[2].textContent=y.what;let E=A.querySelector("input");E.id=`ctl-${g}`,E.setAttribute("aria-valuetext",bs(0)),E.oninput=async()=>{let P=Number(E.value);E.setAttribute("aria-valuetext",bs(P)),i&&(i.controls=Ve(),Q(!0)),await T(),l.post({control:[g,P]})},E.ondblclick=()=>{E.value="0",E.oninput()},Ao.append(A)}let Ve=()=>Object.fromEntries(Object.keys(Rt).map(g=>[g,Number(e(`ctl-${g}`)?.value??0)]));e("legato").onchange=async g=>{await T(),l.post({legato:g.target.checked})},e("midiAsk").onclick=async()=>{try{c=await navigator.requestMIDIAccess(),dn(e("midiOut"),[...c.outputs.values()].map(y=>[y.id,y.name])),dn(e("midiIn"),[["","All inputs"],...[...c.inputs.values()].map(y=>[y.id,y.name])]),Co()}catch{o("This browser didn't give access to MIDI. Brave and other Chromium browsers do.")}try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(E=>E.stop());let A=(await navigator.mediaDevices.enumerateDevices()).filter(E=>E.kind==="audioinput");dn(e("audioIn"),A.map(E=>[E.deviceId,E.label||"Audio input"]))}catch{o("No access to an audio input, so a probe can't record.")}let g=!!(e("midiOut").options.length&&e("audioIn").options.length);e("probe").disabled=!g,e("inputCheck").disabled=!g,R()};function dn(g,y){g.replaceChildren(...y.map(([A,E])=>Object.assign(document.createElement("option"),{value:A,textContent:E}))),g.disabled=!y.length}function Co(){for(let g of c.inputs.values())g.onmidimessage=async y=>{let A=e("midiIn").value;A&&g.id!==A||i&&(y.data[0]&240)!==240&&(await T(),F(Array.from(y.data)))}}async function ws(g,y,A){let E=await S(),P=c.outputs.get(e("midiOut").value),W=e("audioIn").selectedOptions[0]?.textContent??"audio input";R(`Microphone \xB7 ${W}`);let X=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:e("audioIn").value},echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),ie=E.createMediaStreamSource(X),le=new AudioWorkletNode(E,"fieldwork-recorder"),Me=[];le.port.onmessage=ne=>Me.push(ne.data),ie.connect(le),le.port.postMessage({on:!0});let Ie=performance.now()+400;for(let ne of g){let $e=Ie+ne.t*1e3;P.send([144,ne.n,ne.vel],$e);for(let Oe of ne.press??[])P.send([176,11,Math.round(Oe.v*127)],$e+Oe.t*1e3);P.send([128,ne.n,0],Ie+ne.end*1e3),ne.press&&P.send([176,11,127],Ie+ne.end*1e3+50)}for(let ne=Math.ceil(y);ne>0;ne--)e("status").textContent=`${A}: ${ne} s left\u2026`,await new Promise($e=>setTimeout($e,1e3));le.port.postMessage({on:!1}),X.getTracks().forEach(ne=>ne.stop()),ie.disconnect(),R();let ze=Me.reduce((ne,$e)=>ne+$e.length,0),Se=new Float32Array(ze),Ye=0;for(let ne of Me)Se.set(ne,Ye),Ye+=ne.length;return{raw:Se,sr:E.sampleRate}}e("inputCheck").onclick=async()=>{let{raw:g}=await ws([{t:0,end:.8,n:60,vel:100}],1.6,"Checking the input"),y=0;for(let P of g)y=Math.max(y,Math.abs(P));let A=y>0?Math.max(-60,20*Math.log10(y)):-60;e("inputLevel").value=A;let E=y<.003?"Silent: check that the synth's sound reaches this input.":A>-1?`Peak ${A.toFixed(0)} dB: too hot, it may clip. Turn the synth or input down.`:A<-40?`Peak ${A.toFixed(0)} dB: very quiet. Turn the synth up if you can.`:`Peak ${A.toFixed(0)} dB: good. Ready to probe.`;e("inputLevelText").textContent=E,s(`Input check: ${E}`)},e("probe").onclick=async()=>{let[g,y,A]=e("probeRange").value.split(",").map(Number),E=Ps({low:g,high:y,step:A,velocities:[45,85,120]}),P=e("midiOut").selectedOptions[0].textContent;s(`Probing ${P}: about ${Math.ceil(E.seconds)} s.`);let{raw:W,sr:X}=await ws(E.notes,E.seconds+.6,`Probing ${P}`),le=Math.round(.4*X),Me=0;for(let Y of W)Me=Math.max(Me,Math.abs(Y));if(Me<.003){o("The audio input stayed silent: check that the synth's sound reaches it.");return}for(let Y=0;Y<W.length;Y++)if(Math.abs(W[Y])>Me*.05){le=Y;break}let Ie=le-Math.round(E.notes[0].t*X),ze=W.subarray(Math.max(0,Ie));o("Listening to the probe\u2026"),await new Promise(Y=>setTimeout(Y,20));let Se=z(),Ye={kind:"probe",title:`${P}: probe`,licence:Se.licence,source:{name:Se.source.name??P,url:Se.source.url},about:{synth:P,...Se.instrument?{instrument:Se.instrument}:{},plan:"probe plan (default)"},gathered:{by:"fieldwork page probe"}},{route:ne,reasons:$e}=Ht(Ye),Oe=qt({...Ye,route:ne});$e.length&&(Oe.about.privateBecause=$e),d=[Oe],h=Ds(ze,X,E,{id:Oe.id,title:Oe.title,licence:Oe.licence,route:ne,synth:P,name:P}).sources,f=tr(ze,X),p=E,m="probe",G(P)};let hn=()=>({...i,controls:Ve()});function ks(){if(!i)return null;let g=`${q()}.study.json`;b(g,JSON.stringify(hn(),null,1),"application/json"),Q(!1);let y=`Exported ${i.name} as ${g} \xB7 route ${i.route==="open"?"open (CC0)":"private (stays on this computer)"}`;return n.confirm(y),{text:y}}e("saveStudy").onclick=()=>ks(),e("saveEntries").onclick=()=>{b(`${q()}.catalogue.jsonl`,d.map(g=>JSON.stringify(g)).join(`
`)+`
`,"application/x-ndjson"),n.confirm(`Exported ${d.length} catalogue entr${d.length===1?"y":"ies"} \xB7 ${q()}.catalogue.jsonl`)},e("saveProbe").onclick=()=>{f&&(b(`${q()}.probe.wav`,f,"audio/wav"),setTimeout(()=>b(`${q()}.probe.plan.json`,JSON.stringify(p),"application/json"),400))};let Ke=[...document.querySelectorAll('#fieldwork [role="tab"]')];function ft(g,y=!1){for(let A of Ke){let E=A===g;A.setAttribute("aria-selected",String(E)),A.tabIndex=E?0:-1,e(A.getAttribute("aria-controls")).hidden=!E}y&&g.focus(),g.id==="tab-heard"&&an()}for(let g of Ke)g.onclick=()=>ft(g),g.onkeydown=y=>{let A=Ke.indexOf(g),E=y.key==="ArrowRight"?(A+1)%Ke.length:y.key==="ArrowLeft"?(A-1+Ke.length)%Ke.length:y.key==="Home"?0:y.key==="End"?Ke.length-1:-1;E>=0&&(y.preventDefault(),ft(Ke[E],!0))};let ut=mo({$:e,frame:n,shell:r,env:t.lab??{},audio:S,say:s,save:b,getStudy:()=>i,getControls:Ve,showLab:()=>ft(e("tab-lab")),applyControls(g,y){if(!i)return;let A=Ve(),E=P=>{Tt(P,{toVoice:!0}),i.controls=Ve(),Q(!0)};E(g),n.confirm(`Applied ${y}'s settings to ${i.name} \xB7 Play and Hear a phrase use them now`,[{label:"Undo",run:()=>{E(A),s(`Put back ${i.name}'s settings.`)}}])}});e("probeBox").hidden=!t.canProbe,e("midiInRow").hidden=!t.canProbe,t.openFiles&&(e("files").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>t.openFiles(g=>{de.push(g),L([...de])})),t.keepInLibrary&&(e("keepLibrary").hidden=!1,e("keepLibrary").onclick=async()=>{if(i)try{let g=await t.keepInLibrary(Bs(hn()));Q(!1),n.confirm(`Kept ${i.name} in the suite library${g?` as ${g}`:""} \xB7 a study, route ${i.route==="open"?"open":"private"}`)}catch(g){s(`Couldn't keep it in the suite library: ${g.message}.`)}});function Tt(g={},{toVoice:y=!0}={}){for(let A of Object.keys(Rt)){let E=typeof g[A]=="number"?g[A]:0,P=e(`ctl-${A}`);P.value=String(E),P.setAttribute("aria-valuetext",bs(E)),y&&l?.post({control:[A,E]})}typeof g.legato=="boolean"&&(e("legato").checked=g.legato,y&&l?.post({legato:g.legato})),typeof g.useShape=="boolean"&&(e("useShape").checked=g.useShape,y&&l?.post({useShape:g.useShape}))}Mo(),v(),te(),ke(),t.voiceNeedsContext===!1&&T();let It=r?null:wr("fieldwork"),$o=(async()=>{It&&await Ms(It),!i&&t.autoSample!==!1&&!(It&&It.kind==="fieldwork-study")&&await re()})();async function Ms(g){let y=await g.file.text();if(g.kind==="fieldwork-study"){let A=!1;try{let E=JSON.parse(y);A=await U(E.envelope?E.payload:E,{kind:"handoff"})}catch{A=!1}n.arrival(A?`From ${g.fromName}: ${g.name} \xB7 a study${g.detail?` \xB7 ${g.detail}`:""}`:`From ${g.fromName}: ${g.name} didn't read as a study \xB7 nothing changed`);return}if(g.kind==="menagerie-preset"){let A=null;try{A=JSON.parse(y)}catch{A=null}if(!A||Ct(y)!=="menagerie-preset"){n.arrival(`From ${g.fromName}: ${g.name} didn't read as a sound \xB7 nothing changed`);return}ut.receive(A,{from:g.fromName,arrival:!0});return}if(g.kind==="audio"){n.arrival(`From ${g.fromName}: ${g.name} \xB7 a recording`,[{label:"Learn a study from it",run:()=>{ft(e("tab-bring")),L([{name:g.filename,size:g.file.size,type:g.mime,arrayBuffer:()=>g.file.arrayBuffer()}])}}]);return}n.arrival(`From ${g.fromName}: ${g.name} (${g.kind}) \xB7 Fieldwork can't read that \xB7 nothing changed`)}return{openStudy:U,openSample:re,setSettings:Tt,ready:$o,frame:n,lab:ut,openFile:N,checkArrivals:()=>Mr("fieldwork",{library:t.handoffs??null,frame:n,take:g=>Ms(g)}),showTab:g=>ft(e(`tab-${g}`)),study:()=>i,changed:()=>x}}var yo="menagerie.kept";function Ii(t){try{let e=JSON.parse(localStorage.getItem(yo)??"[]");return e.unshift(t),localStorage.setItem(yo,JSON.stringify(e.slice(0,200))),{ok:!0,where:"this browser's library (Menagerie's Yours)"}}catch(e){return{ok:!1,error:/quota/i.test(String(e))?"this browser's storage is full":e.message}}}var Oi=null,wo=t=>Oi??=t.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));xo({async makeVoice(t){await wo(t);let e=new AudioWorkletNode(t,"fieldwork-voice",{outputChannelCount:[2]});return e.connect(t.destination),{post:n=>e.port.postMessage(n)}},async sampleStudy(){return(await fetch(new URL("../../packages/fieldwork/examples/vsco-solo-violin.study.json",import.meta.url))).json()},save(t,e,n){let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([e],{type:n})),r.download=t,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)},canProbe:!0,lab:{worker:()=>new Worker(new URL("./work.js",import.meta.url),{type:"module"}),async makeVoice(t){await wo(t);let e=new AudioWorkletNode(t,"fieldwork-lab-voice",{outputChannelCount:[2]});return e.connect(t.destination),{post:n=>e.port.postMessage(n)}},keepPreset:async t=>Ii(t)}});
