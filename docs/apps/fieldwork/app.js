var Dr=Object.defineProperty;var xn=(t,e)=>()=>(t&&(e=t(t=0)),e);var Pr=(t,e)=>{for(var n in e)Dr(t,n,{get:e[n],enumerable:!0})};function Mr(t,e=$e){let n={...e};for(let r of Object.keys($e)){let o=t[r];typeof o=="number"&&Number.isFinite(o)&&(n[r]=Math.max(wr[r][0],Math.min(wr[r][1],o)))}return n}function Ro(t){return 440*2**((t-69)/12)}function Ae(t){t=(t-Math.floor(t))*4096;let e=t|0;return yt[e]+(t-e)*(yt[e+1]-yt[e])}function rn(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}async function kt(t,e={}){if(!t.audioWorklet)throw Error("AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.");if(!on.has(t)){let o=URL.createObjectURL(new Blob([kr],{type:"text/javascript"}));on.set(t,t.audioWorklet.addModule(o).catch(()=>t.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(kr))).finally(()=>URL.revokeObjectURL(o)))}await on.get(t);let n=new AudioWorkletNode(t,"clair-ep",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{voices:e.voices||32}}),r=o=>n.port.postMessage(o);return r(e),{node:n,set:r,midi:o=>r({midi:o}),schedule:(o,s=t.currentTime)=>r({events:o,at:s}),stop:()=>r({stop:!0}),dispose(){r({stop:!0,dispose:!0}),n.disconnect(),n.port.close()}}}var $e,qe,wr,Ce,yt,sn,wt,kr,on,an=xn(()=>{$e={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},qe={Clearwater:{...$e},"Velvet Current":{...$e,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...$e,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...$e,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...$e,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...$e,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},wr={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};Ce=t=>Math.max(0,Math.min(1,t)),yt=new Float32Array(4097);for(let t=0;t<=4096;t++)yt[t]=Math.sin(t*Math.PI/2048);sn=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},wt=class{rate;p={...$e};voices;channels=Array.from({length:16},(e,n)=>rn(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>Ro(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new sn),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,r=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=r,this.panic();for(let o=0;o<16;o++)this.channels[o]=rn(this.zone(o)===o?2:r)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let r=this.frequency(n.ch,n.n);r&&n.baseHz&&(n.target*=r/n.baseHz),r&&(n.baseHz=r)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,r,o,s=1){if(!this.frequency(e,n))return;let l;if(this.legato&&this.zone(e)!==e)for(let d of this.voices)d.live&&d.ch===e&&d.n!==n&&(d.down||!d.pedal&&this.frame-d.off<.032*this.rate&&d.gate>.3)&&(!l||d.start>l.start)&&(l=d);if(l){l.n=n,l.down=!0,l.off=-1,l.start=this.frame,l.pedal=!1,l.poly=-1,l.vel=r,l.glide=!0;return}let a=1/0;for(let d of this.voices){if(!d.live){l=d;break}let h=(d.down?4:d.pedal?2:0)+d.gate*(.1+d.e)*(.1+d.vel);h<a&&(a=h,l=d)}l&&(l.live&&(this.steal+=l.last),l.live=l.down=!0,l.pedal=l.glide=!1,l.ch=e,l.n=n,l.vel=r,l.poly=-1,l.start=this.frame,l.off=-1,l.a=l.m=l.h=l.b=l.attack=l.last=0,l.gate=l.e=l.t=l.hit=1,l.pan=o===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,o)),l.level=s,this.targets(l),l.hz=l.target)}targets(e){let n=this.channels[e.ch],r=this.zone(e.ch),o=this.channels[r],s=n!==o,i=this.frequency(e.ch,e.n);i&&(e.baseHz=i),i&&(e.target=Math.min(this.rate*.47,i*2**((n.bend*n.range+(s?o.bend*o.range:0))/12)));let l=n.y+(s?o.y:0),a=Ce((e.poly>=0?e.poly:n.z)+(s?o.z:0)),d=n.vol*n.exp*(s?o.vol*o.exp:1);e.attack||(e.y=l,e.z=a,e.v=d,e.gain=e.vel),e.toY=l,e.toZ=a,e.toV=d}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,r){let o=e[0],s=o&15,i=o>>4,l=e[1]&127,a=e[2]&127,d=this.channels[s];if(i===9&&a)return this.on(s,l,a/127,n,r);if(i===8||i===9){let h;for(let g of this.voices)g.live&&g.down&&g.ch===s&&g.n===l&&(!h||h.start>g.start)&&(h=g);h&&this.off(h,i===8?a/127:.5)}else if(i===14)d.bend=((a<<7)+l-8192)/8192;else if(i===13)d.z=l/127;else if(i===10)for(let h of this.voices)h.live&&h.down&&h.n===l&&h.ch===s&&(h.poly=a/127);else if(i===11){if(l===74&&(d.y=(a-64)/64),l===2&&(this.breath=a/127),l===7&&(d.vol=a/127),l===11&&(d.exp=a/127),l===101&&(d.msb=a),l===100&&(d.lsb=a),(l===98||l===99)&&(d.msb=127),d.msb===0&&d.lsb===0&&(l===6&&(d.range=a),l===38&&(d.range=Math.floor(d.range)+a/100)),l===6&&!d.msb&&d.lsb===6&&a<=15){let h=g=>a===0?g:Math.max(0,Math.min(g,14-a));s===0&&this.zones(a,h(this.upper)),s===15&&this.zones(h(this.lower),a)}if(l===121&&(this.channels[s]=rn(d.range),this.breath=-1),l===64&&(d.damper=a>=64),l===64||l===121||l===120||l===123)for(let h of this.voices)!h.live||s!==h.ch&&s!==this.zone(h.ch)||(l===120&&(h.live=h.down=h.pedal=!1),l===123&&h.down&&this.off(h,.5),h.pedal&&!this.channels[h.ch].damper&&!this.channels[this.zone(h.ch)].damper&&(h.pedal=!1))}}render(e,n,r=0,o=e.length){let s=this.rate,i=this.p,l=this.sm;e.fill(0,r,o),n.fill(0,r,o);let a=Math.max(0,this.breath),d=this.air,h=1-Math.exp(-3/(s*Math.max(5e-4,this.glideMs*.001)));for(let c of this.voices){if(!c.live)continue;let p=c.toY,x=c.toZ,w=c.toV;c.down&&(this.targets(c),p=c.toY,x=c.toZ,w=c.toV);let A=2**((c.n-60)/57)/s,v=Math.exp(-3*A/i.decay),S=Math.exp(-3*A/i.ring),C=Math.exp(-A/.033),z=Math.exp(-6*(.57+c.lift)/(s*i.release)),P=c.glide?h:l,N=d,I=this.breathActive;for(let F=r;F<o;F++){c.hz+=(c.target-c.hz)*P,c.y+=(p-c.y)*l,c.z+=(x-c.z)*l,c.v+=(w-c.v)*l,c.gain+=(c.vel-c.gain)*l,N+=(a-N)*l,I+=((this.breath<0?0:1)-I)*l;let B=c.hz/s,ne=c.z*i.press,Q=c.y*i.slide,j=N*i.breath,K=Ce(.78*ne+.76*j),_=1-i.velocity*(1-c.gain),Z=Ce(.47+.55*Q+.29*K),L=Ce((.46/B-1.3)/(i.ratio+1)),D=i.body*(.2+.66*Z+.7*_*(c.t+.48*c.hit)+.35*K)*Ce((.47/B-1)/5),k=Ae(c.a+.159155*D*Ae(c.m)),T=Ce(.21+.78*Z+.19*K)*i.bell,O=L*T*(.25+(1.02*_+1.03*_*_)*c.t+.59*_*c.hit+1.15*Math.max(0,Q)+.86*K),R=Ae(c.a+.159155*O*Ae(c.h)),de=Ce((.46/B-2)/5)*i.strike*c.hit*_*(.33*Ae(c.b)+.18*Ae(2*c.a)),me=k*.56+R*.44+(.05+.19*Z)*i.body*Ae(2*c.a)*Ce(.46/B-2),ge=Ce(i.sustain+.56*K+.14*Math.max(Q,0)),$=c.e+(1-c.e)*ge;c.attack+=(1-c.attack)*this.fast,!c.down&&!c.pedal?c.gate*=z:c.gate+=(1-c.gate)*l;let G=.168*i.trim*c.level*Math.sqrt(_)*(.33+.67*_)*c.attack*c.gate*c.v,re=(1+.54*ne)*(1+i.breath*(1.36*N-.86*I)),ae=(me*$+de)*G*re*Ce(.48/B-1);if(c.last=ae,e[F]+=ae*(1-c.pan),n[F]+=ae*(1+c.pan),c.a+=B,c.a-=Math.floor(c.a),c.m+=B*2,c.m-=Math.floor(c.m),c.h+=B*(i.ratio+i.stretch*.071)+.47*i.stretch/s,c.h-=Math.floor(c.h),c.b+=B*(3.003+3.78*i.stretch),c.b-=Math.floor(c.b),c.e*=v,c.t*=S,c.hit*=C,c.gate<1e-4){c.live=!1;break}}Math.abs(c.target-c.hz)<.01&&(c.glide=!1)}let g=this.dl,f=this.dr,m=g.length;for(let c=r;c<o;c++){this.air+=(a-this.air)*l,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*l;let p=e[c]+this.steal,x=n[c]+this.steal;this.steal*=.94;let w=this.w,A=this.phase,v=w+m-s*(.012+.0024*Ae(A)),S=w+m-s*(.015+.0027*Ae(A+.31)),C=v|0,z=S|0,P=g[C%m]*(1-v+C)+g[(C+1)%m]*(v-C),N=f[z%m]*(1-S+z)+f[(z+1)%m]*(S-z);this.wetL+=.31*(f[(w+m-this.tap1)%m]-this.wetL),this.wetR+=.31*(g[(w+m-this.tap2)%m]-this.wetR),g[w]=p+.56*this.wetL,f[w]=x+.51*this.wetR;let I=i.tremolo*Ae(A*11);p=(p+i.shimmer*.57*P+i.space*.77*this.wetL)*(1+.44*I)*this.volume,x=(x+i.shimmer*.57*N+i.space*.77*this.wetR)*(1-.44*I)*this.volume,e[c]=p/Math.sqrt(1+p*p),n[c]=x/Math.sqrt(1+x*x),this.w=(w+1)%m,this.phase+=.39/s,this.phase>=1&&this.phase--}this.frame+=o-r}},kr=`// SPDX-License-Identifier: CC0-1.0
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
`,on=new WeakMap});var Sr={};Pr(Sr,{bank:()=>qe,breathEvents:()=>dn,clairEvents:()=>cn,createClair:()=>kt,playClair:()=>Vo,renderClair:()=>Wo,sounds:()=>Go});function cn(t){let e=[],n=[],r=0;for(let o of[...t].sort((s,i)=>s.t-i.t)){let s=Math.max(0,o.t),i=Math.max(s+.005,o.end),l=n.findIndex(p=>p<=s+1e-8);l<0&&(l=n.length),n[l]=i;let a=1+l%15,d=e[Math.floor(l/15)]??=[],h=_e(o.n,0,127),g=o.n-h+(o.cents??0)/100,f=(p,...x)=>d.push({time:p,data:x}),m=p=>{f(p,224+a,..._o(g+ln(o.bend,p,0))),f(p,176+a,74,_e(ln(o.slide,p,.5)*127,0,127)),f(p,208+a,_e(ln(o.press,p,0)*127,0,127))};m(s),d.push({time:s,data:[144+a,h,_e(o.vel??96,1,127)],pan:o.pan,level:o.level??1});let c=new Set;for(let p of[o.bend,o.press,o.slide])for(let x of p||[])x.t>s&&x.t<i&&c.add(x.t);for(let p of[...c].sort((x,w)=>x-w))m(p);f(i,128+a,h,64),r=Math.max(r,i)}for(let o of e)o.sort((s,i)=>s.time-i.time);return{groups:e,duration:r}}function dn(t){return(t||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,_e(e.v,0,127)]}))}async function Vo(t,e,{patch:n=qe.Clearwater,when:r,breath:o,destination:s=t.destination,gain:i=1}={}){let{groups:l,duration:a}=cn(e),d=r??t.currentTime+.06,h=await Promise.all(l.map(()=>kt(t,{patch:n}))),g=t.createGain();g.gain.value=i,g.connect(s);let f=Math.max(d,t.currentTime+.005),m=dn(o);h.forEach((v,S)=>{v.node.connect(g),v.schedule([...l[S],...m].sort((C,z)=>C.time-z.time),f)});let c=!1,p=0,x,w=new Promise(v=>{x=v}),A=()=>{if(!c){c=!0,clearTimeout(p);for(let v of h)v.dispose();g.disconnect(),x()}};return p=setTimeout(A,(f-t.currentTime+a+(n.release??.4)+.4)*1e3),{stop:A,done:w,start:f}}async function Uo(t,e,n,r,o){let s=new wt(n,32);s.p=Mr(e,s.p);let i=r.length,l=t.map(g=>({...g,frame:Math.round(g.time*n)})).sort((g,f)=>g.frame-f.frame),a=new Float32Array(128),d=new Float32Array(128),h=0;for(let g=0,f=0;g<i;g+=128,f++){let m=Math.min(128,i-g),c=g+m;a.fill(0),d.fill(0);let p=0;for(;h<l.length&&l[h].frame<c;){let x=l[h++],w=Math.max(0,x.frame-g);w>p&&s.render(a,d,p,w),s.midi(x.data,x.pan,x.level),p=w}p<m&&s.render(a,d,p,m);for(let x=0;x<m;x++)r[g+x]+=a[x],o[g+x]+=d[x];f%1500===1499&&await Ho()}}async function Wo(t,{patch:e=qe.Clearwater,sampleRate:n=44100,channels:r=1,tail:o=1.5,length:s,breath:i,gain:l=1,also:a}={}){let{groups:d,duration:h}=cn(t),g=s??h+o,f=Math.max(1,Math.ceil(n*g)),m=new Float32Array(f),c=new Float32Array(f),p=dn(i);for(let S of d)await Uo([...S,...p],e,n,m,c);let x=new OfflineAudioContext(r,f,n),w=x.createBuffer(2,f,n);w.getChannelData(0).set(m),w.getChannelData(1).set(c);let A=x.createBufferSource();A.buffer=w;let v=x.createGain();return v.gain.value=l,A.connect(v),v.connect(x.destination),A.start(0),a&&await a(x,x.destination),x.startRendering()}var qo,_e,_o,ln,Ho,Go,Cr=xn(()=>{an();an();qo=48,_e=(t,e,n)=>Math.min(n,Math.max(e,Math.round(t))),_o=t=>{let e=_e(8192+8192*t/qo,0,16383);return[e&127,e>>7]},ln=(t,e,n)=>{if(!t||!t.length)return n;let r=t[0].v;for(let o of t){if(o.t>e+1e-9)break;r=o.v}return r};Ho=()=>new Promise(t=>setTimeout(t,0));Go=Object.keys(qe)});var ue=t=>69+12*Math.log2(t/440);function Et(t,e){let n=t.length;for(let r=1,o=0;r<n;r++){let s=n>>1;for(;o&s;s>>=1)o^=s;if(o^=s,r<o){let i=t[r];t[r]=t[o],t[o]=i,i=e[r],e[r]=e[o],e[o]=i}}for(let r=2;r<=n;r<<=1){let o=-2*Math.PI/r,s=Math.cos(o),i=Math.sin(o),l=r>>1;for(let a=0;a<n;a+=r){let d=1,h=0;for(let g=0;g<l;g++){let f=a+g,m=f+l,c=t[m]*d-e[m]*h,p=t[m]*h+e[m]*d;t[m]=t[f]-c,e[m]=e[f]-p,t[f]+=c,e[f]+=p;let x=d*s-h*i;h=d*i+h*s,d=x}}}}function yn(t,e){let n=t+e+1,r=1;for(;r<n+t;)r<<=1;let o=new Float64Array(r),s=new Float64Array(r),i=new Float64Array(r),l=new Float64Array(r),a=new Float64Array(n),d=new Float64Array(n+1),h=new Float64Array(e+1),g=new Float64Array(e+1);return{n,dn:g,d:h,run(f,m){for(let p=0;p<n;p++){let x=m+p;a[p]=x>=0&&x<f.length?f[x]:0}o.fill(0),s.fill(0),i.fill(0),l.fill(0);for(let p=0;p<t;p++)o[p]=a[p];for(let p=0;p<n;p++)i[p]=a[p];Et(o,s),Et(i,l);for(let p=0;p<r;p++){let x=o[p]*i[p]+s[p]*l[p],w=o[p]*l[p]-s[p]*i[p];o[p]=x,s[p]=-w}Et(o,s);for(let p=0;p<n;p++)d[p+1]=d[p]+a[p]*a[p];h[0]=0,g[0]=1;let c=0;for(let p=1;p<=e;p++)h[p]=Math.max(0,d[t]+(d[t+p]-d[p])-2*o[p]/r),c+=h[p],g[p]=c>0?h[p]*p/c:1;return Math.sqrt(d[t]/t)}}}function wn(t,e,n){let r=t-2*e+n;if(!(r>0))return{offset:0,value:e};let o=Math.max(-1,Math.min(1,.5*(t-n)/r));return{offset:o,value:e-.25*(t-n)*o}}var Ue=new Map;function Br(t,e){let n=`${t}:${e}`,r=Ue.get(n);return r||(r=yn(t,e),Ue.set(n,r),Ue.size>16&&Ue.delete(Ue.keys().next().value)),r}function Tt(t,e,n,r,{fMin:o=40,fMax:s=2e3,threshold:i=.15}={}){let l=n>>1,a=Math.min(l-1,Math.floor(r/o)),d=Math.max(2,Math.floor(r/s)),h=Br(l,a);h.run(t,e);let g=h.dn,f=-1;for(let c=d;c<=a;c++)if(g[c]<i){for(;c+1<=a&&g[c+1]<g[c];)c++;f=c;break}if(f<0){let c=d;for(let p=d;p<=a;p++)g[p]<g[c]&&(c=p);return{f0:0,clarity:Math.max(0,1-g[c])}}let m=f>1&&f<a?f+wn(g[f-1],g[f],g[f+1]).offset:f;return{f0:r/m,clarity:Math.max(0,1-g[f])}}var ce=t=>20*Math.log10(Math.max(t,1e-9));var kn=new Map;function jr(t){let e=kn.get(t);if(!e){e=new Float32Array(t);for(let n=0;n<t;n++)e[n]=.5-.5*Math.cos(2*Math.PI*n/t);kn.set(t,e)}return e}function Rr(t,e){let n=t.length;for(let r=1,o=0;r<n;r++){let s=n>>1;for(;o&s;s>>=1)o^=s;if(o^=s,r<o){let i=t[r];t[r]=t[o],t[o]=i,i=e[r],e[r]=e[o],e[o]=i}}for(let r=2;r<=n;r<<=1){let o=-2*Math.PI/r,s=Math.cos(o),i=Math.sin(o);for(let l=0;l<n;l+=r){let a=1,d=0;for(let h=0;h<r/2;h++){let g=l+h,f=g+r/2,m=t[f]*a-e[f]*d,c=t[f]*d+e[f]*a;t[f]=t[g]-m,e[f]=e[g]-c,t[g]+=m,e[g]+=c;let p=a*s-d*i;d=a*i+d*s,a=p}}}}function at(t,e,n){let r=jr(n),o=new Float64Array(n),s=new Float64Array(n),i=0;for(let a=0;a<n;a++){let d=e+a;o[a]=(d>=0&&d<t.length?t[d]:0)*r[a],i+=r[a]}Rr(o,s);let l=new Float32Array(n/2+1);for(let a=0;a<=n/2;a++)l[a]=2*Math.hypot(o[a],s[a])/i;return l}function oe(t){if(!t.length)return NaN;let e=[...t].sort((r,o)=>r-o),n=e.length>>1;return e.length&1?e[n]:(e[n-1]+e[n])/2}function Oe(t,e){let n=t.length;if(n<2)return{slope:0,intercept:n?e[0]:0,r2:0};let r=0,o=0,s=0,i=0,l=0;for(let m=0;m<n;m++)r+=t[m],o+=e[m],s+=t[m]*t[m],i+=t[m]*e[m],l+=e[m]*e[m];let a=n*s-r*r;if(a===0)return{slope:0,intercept:o/n,r2:0};let d=(n*i-r*o)/a,h=(o-d*r)/n,g=n*l-o*o,f=g>0?(n*i-r*o)**2/(a*g):0;return{slope:d,intercept:h,r2:f}}function We(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var se=40,te=[125,250,500,1e3,2e3,4e3,8e3,16e3],Mn=t=>{let e=1;for(;e<t;)e<<=1;return e};function Ot(t,e,{hopSeconds:n=.005,fMin:r=40,fMax:o=2200,inharmonicity:s=0}={}){let i=Math.max(16,Math.round(e*n)),l=Mn(e*.046),a=Mn(e*.085),d=[],h=0;for(let m=0;m<t.length;m++)h=Math.max(h,Math.abs(t[m]));for(let m=0;m<t.length;m+=i){let c=Math.round(e*.01),p=0,x=0;for(let v=Math.max(0,m-c);v<Math.min(t.length,m+c);v++)p+=t[v]*t[v],x++;let w=Math.sqrt(p/Math.max(1,x)),A=Tt(t,m-l/2,l,e,{fMin:r,fMax:o});d.push({t:m/e,db:ce(w),f0:A.f0,clarity:A.clarity,harm:null,harmHz:null,noise:null,centroid:0})}let g=Math.max(...d.map(m=>m.db)),f=Math.max(g-50,-80);for(let m of d)m.voiced=m.f0>0&&m.clarity>.7&&m.db>f;qr(d);for(let m=0;m<d.length;m++){let c=d[m],p=at(t,Math.round(c.t*e)-a/2,a);Object.assign(c,_r(p,e,a,c.voiced?c.f0:0,s))}return{sampleRate:e,hop:i,hopSeconds:i/e,frames:d,peakDb:ce(h),topDb:g,floorDb:f,seconds:t.length/e}}function qr(t){let e=t.map(n=>n.voiced?n.f0:0);for(let n=0;n<t.length;n++){if(!t[n].voiced)continue;let r=[];for(let i=n-2;i<=n+2;i++)i>=0&&i<t.length&&e[i]>0&&r.push(e[i]);let o=oe(r),s=e[n];Math.abs(Math.log2(s/o)-1)<.05?s/=2:Math.abs(Math.log2(s/o)+1)<.05&&(s*=2),t[n].f0=Math.abs(ue(s)-ue(o))>.5?o:s}}function _r(t,e,n,r,o=0){let s=e/n,i=e/2,l=new Float32Array(se).fill(-120),a=new Float32Array(se),d=new Uint8Array(t.length);if(r>0)for(let m=1;m<=se;m++){let c=m*r*Math.sqrt(1+o*m*m);if(c>Math.min(i*.95,18e3))break;let p=Math.min(.45*r,Math.max(2.5*s,.03*c)),x=Math.max(1,Math.floor((c-p)/s)),w=Math.min(t.length-2,Math.ceil((c+p)/s)),A=x;for(let N=x;N<=w;N++)t[N]>t[A]&&(A=N);let v=ce(t[A-1]),S=ce(t[A]),C=ce(t[A+1]),z=v-2*S+C,P=z!==0?Math.max(-.5,Math.min(.5,.5*(v-C)/z)):0;l[m-1]=S-.25*(v-C)*P,a[m-1]=(A+P)*s;for(let N=Math.max(0,A-3);N<=Math.min(t.length-1,A+3);N++)d[N]=1}let h=new Float32Array(te.length).fill(-120);te.forEach((m,c)=>{let p=Math.max(1,Math.floor(m/Math.SQRT2/s)),x=Math.min(t.length-1,Math.floor(m*Math.SQRT2/s));if(x<=p)return;let w=0,A=0;for(let S=p;S<=x;S++)d[S]||(w+=t[S]*t[S],A++);if(A===0)return;let v=x-p+1;h[c]=ce(Math.sqrt(w*v/A/3))});let g=0,f=0;for(let m=1;m<t.length;m++)g+=m*s*t[m],f+=t[m];return{harm:l,harmHz:a,noise:h,centroid:f>0?g/f:0}}function Nt(t,{minSeconds:e=.06,splitCents:n=60,reattackDb:r=6}={}){let{frames:o,hopSeconds:s}=t,i=Math.max(3,Math.round(e/s)),l=Math.max(t.topDb-40,-70),a=[],d=0;for(;d<o.length;){if(o[d].db<=l){d++;continue}let h=d;for(;h<o.length&&o[h].db>l-6;)h++;let g=d,f=!1,m=Math.round(.02/s);for(let p=d+i;p<h-i;p++){let x=Sn(o,Math.max(g,p-3*m),p),w=Sn(o,p,Math.min(h,p+3*m)),A=x!==null&&w!==null&&Math.abs(w-x)*100>n&&Vr(o,p,m,w),S=o[p].db-Math.min(...o.slice(Math.max(g,p-m),p).map(C=>C.db))>r&&p-g>i*2;(A||S)&&(a.push(Lt(o,g,p,f,s)),f=A&&!S,g=p,p+=i)}h-g>=i&&a.push(Lt(o,g,h,f,s));let c=a.findIndex(p=>p.start===d);if(c>=0&&c+1<a.length&&a[c].t1-a[c].t0<.12&&a[c+1].legatoIn){let p=Lt(o,d,a[c+1].end,!1,s);p.pitch=a[c+1].pitch,a.splice(c,2,p)}d=h}return a}function Sn(t,e,n){let r=[];for(let o=e;o<n;o++)t[o].voiced&&r.push(ue(t[o].f0));return r.length>=Math.max(2,(n-e)/3)?oe(r):null}function Vr(t,e,n,r){let o=0,s=0;for(let i=e;i<Math.min(t.length,e+2*n);i++)t[i].voiced&&(s++,Math.abs(ue(t[i].f0)-r)<.35&&o++);return s>0&&o/s>.7}function Lt(t,e,n,r,o){let s=[],i=-120;for(let a=e;a<n;a++)t[a].voiced&&s.push(ue(t[a].f0)),i=Math.max(i,t[a].db);let l=s.length>=(n-e)*.3?oe(s):null;return{start:e,end:n,t0:t[e].t,t1:t[n-1].t+o,pitch:l,legatoIn:r,peakDb:i}}var Hr="fieldwork-study",Ur=1,Wr={ppp:16,pp:33,p:49,mp:64,mf:80,f:96,ff:112,fff:127};function Gr(t={}){if(typeof t.velocity=="number")return t.velocity;let e=String(t.dynamic??"").toLowerCase();return Wr[e]??null}function lt(t,e,n={}){let r=Ot(t,e,n.analysis??{}),o=Nt(r),s=Kr(r,o);return s>5e-5&&(r=Ot(t,e,{...n.analysis??{},inharmonicity:s}),o=Nt(r)),r.inharmonicity=s,{analysis:r,notes:o,meta:n,samples:t,sampleRate:e}}function Kr(t,e){let n=[];for(let o of e){if(o.pitch===null)continue;let s=0,i=0;for(let l=o.start;l<o.end;l++){let a=t.frames[l];if(!a.voiced||!(a.harmHz[0]>0))continue;let d=a.harmHz[0],h=a.harm[0];for(let g=3;g<=se;g++){let f=a.harmHz[g-1];if(!(f>0)||a.harm[g-1]<h-50)continue;let m=(f/(g*d))**2-1,c=g*g;Math.abs(m)>.3||(s+=c*m,i+=c*c)}}i>0&&n.push(s/i)}let r=n.length?oe(n):0;return r>1e-5?Math.min(r,.01):0}function Ft(t,e=16){let n=[],r=[],o=Math.max(...t.slice(0,e));for(let s=1;s<=e;s++){let i=t[s-1];i<=o-70||(n.push(Math.log2(s)),r.push(i))}return n.length>=3?Oe(n,r).slope:NaN}var Yr=t=>{let e=0;for(let n of t)n>-110&&(e+=(10**(n/20))**2/2);return ce(Math.sqrt(e))};function Jr(t,e){let{frames:n,hopSeconds:r}=t,o=n.slice(e.start,e.end),s=o.map($=>$.db),i=Math.max(...s),l=Math.max(2,Math.round(.02/r)),a=0;for(;a<s.length-1&&!(s[a]>=i-3&&s[Math.min(s.length-1,a+l)]-s[a]<1.5);)a++;let d=a;for(let $=a;$<Math.min(s.length,a+Math.round(.1/r));$++)s[$]>s[d]&&(d=$);let h=s[d],g=0;for(;g<d&&s[g]<h-30;)g++;let f=g;for(;f<d&&s[f]<h-1;)f++;let m=Math.max(.002,(f-g)*r),c=d+1,p=s.length-1,x=oe(s.slice(Math.floor(s.length*.5),Math.floor(s.length*.8)));for(;p>c&&s[p]<x-6;)p--;let w=[];for(let $=c;$<=p;$++)w.push($);let A=Oe(w.map($=>$*r),w.map($=>s[$])),v=w.length*r>.15&&A.slope<-6&&A.r2>.6,S,C,z=null;if(v)z=Math.min(30,-60/A.slope),S=z/6.9,C=0;else{let $=w.length?oe(w.map(re=>s[re])):h;C=Math.min(1,10**(($-h)/20));let G=c;for(;G<p&&s[G]>$+1;)G++;S=Math.max(.005,(G-d)*r)}let P=s.slice(p),N=.12;if(P.length>3){let $=Oe(P.map((G,re)=>re*r),P);$.slope<-10&&(N=Math.min(4,Math.max(.01,-30/$.slope/2.3)))}let I=($,G)=>o.slice(Math.max(0,$),Math.max(Math.max(0,$)+1,G)).filter(re=>re.voiced),F=I(c+Math.round((p-c)*.2),c+Math.round((p-c)*.7)),B=I(g,Math.max(f+1,g+Math.round(.03/r))),ne=$=>{let G=new Float32Array(se).fill(-120);if(!$.length)return G;for(let re=0;re<se;re++)G[re]=oe($.map(ae=>ae.harm[re]));return G},Q=$=>te.map((G,re)=>$.length?oe($.map(ae=>ae.noise[re])):-120),j=ne(F.length?F:o.filter($=>$.voiced)),K=ne(B.length?B:F),_=Yr(j),Z=$=>Array.from($,G=>G>-110?G-_:-120),L=Q(F.length?F:o).map($=>$-_),D=Q(o.slice(g,Math.max(f+1,g+2))).map($=>$-_),k=null;if(v){k=[];for(let $=0;$<se;$++){let G=[],re=[];for(let ae of w){let Ie=o[ae].harm[$];o[ae].voiced&&Ie>-100&&(G.push(ae*r),re.push(Ie))}k.push(G.length>4?Math.min(0,Oe(G,re).slope):null)}}let T=e.pitch,O=o.map($=>$.voiced&&T!==null?(ue($.f0)-T)*100:null),R=Qr(O.slice(c,p),r),q=O.findIndex($=>$!==null),de=0,me=0;if(!e.legatoIn&&q>=0){de=oe(O.slice(q,q+3).filter(G=>G!==null));let $=q;for(;$<O.length&&(O[$]===null||Math.abs(O[$])>15);)$++;me=($-q)*r}let ge=[];for(let $ of o){if(!$.voiced)continue;let G=Ft(Array.from($.harm));Number.isFinite(G)&&ge.push([$.db,G])}return{pitch:T,t0:e.t0,seconds:e.t1-e.t0,legatoIn:e.legatoIn,peakDb:h,envelope:{attack:m,decay:S,sustain:C,release:N,t60:z},kind:v?"struck":"sustained",harm:Z(j),attackDelta:Z(K).map(($,G)=>$>-110&&j[G]>-110?$-(j[G]-_):0),noise:L,noiseAttack:D,harmDecay:k,vibrato:R,scoop:{cents:de||0,seconds:me},tiltPairs:ge}}function Qr(t,e){let n=t.map(f=>f===null?0:f),r=n.length;if(r*e<.4)return{rate:0,depth:0,delay:0};let o=Math.max(3,Math.round(.3/e)),s=new Float64Array(r);for(let f=0;f<r;f++){let m=0,c=0;for(let p=Math.max(0,f-(o>>1));p<Math.min(r,f+(o>>1)+1);p++)m+=n[p],c++;s[f]=n[f]-m/c}let i=0,l=0;for(let f=1;f<r;f++)s[f-1]<0!=s[f]<0&&i++,l+=s[f]*s[f];let a=i/2/(r*e),d=Math.sqrt(2*l/r);if(a<3||a>9||d<6)return{rate:0,depth:0,delay:0};let h=Math.max(2,Math.round(.2/e)),g=0;for(let f=h;f<r;f++){let m=0;for(let c=f-h;c<f;c++)m+=s[c]*s[c];if(Math.sqrt(2*m/h)>d/2){g=(f-h)*e;break}}return{rate:a,depth:d,delay:g}}function Zr(t,e,n){if(e.pitch===null||n.pitch===null)return null;let{frames:r,hopSeconds:o}=t,s=n.start,i=n.start;for(let l=n.start;l>e.start;l--){let a=r[l];if(a.voiced&&Math.abs(ue(a.f0)-e.pitch)<.2){s=l;break}}for(let l=n.start;l<n.end;l++){let a=r[l];if(a.voiced&&Math.abs(ue(a.f0)-n.pitch)<.2){i=l;break}}return Math.max(0,(i-s)*o)}var Dt=t=>t.length?t.reduce((e,n)=>e+n,0)/t.length:NaN,it=t=>t[0].map((e,n)=>Dt(t.map(r=>r[n]).filter(r=>r!==null&&r>-110))||-120);function Be(t,{name:e="Study"}={}){let n=[],r=[];for(let v of t){let S=typeof v.meta.note=="number"?v.meta.note:null,C=v.notes.filter(z=>z.pitch!==null&&z.t1-z.t0>=.1&&(S===null||Math.abs(z.pitch-S)<.8));for(let z=0;z<C.length;z++){let P=Jr(v.analysis,C[z]);if(P.velocity=Gr(v.meta),P.articulation=v.meta.articulation??null,P.weight=Xr(v.meta),n.push(P),C[z].legatoIn&&z>0){let N=Zr(v.analysis,C[z-1],C[z]);N!==null&&r.push(N)}}}if(!n.length)throw new Error("no pitched notes long enough to learn from (at least 0.1 s each)");let o=Math.max(...n.map(v=>v.peakDb));for(let v of n)v.velocity===null&&(v.velocity=Math.max(20,Math.min(127,112+(v.peakDb-o)*2)));let s=new Map;for(let v of n){let S=Math.round(v.pitch);s.has(S)||s.set(S,[]),s.get(S).push(v)}let i=[...s.entries()].sort((v,S)=>v[0]-S[0]).map(([v,S])=>{let C=S.filter(I=>!I.legatoIn&&I.seconds>=.25&&I.articulation!=="swell"&&I.articulation!=="staccato"),z=C.length?C:S,P=I=>oe(z.map(F=>F.envelope[I])),N=z.map(I=>I.harmDecay).filter(Boolean);return{note:v,pitch:oe(z.map(I=>I.pitch)),notes:C.length,velocity:oe(z.map(I=>I.velocity)),levelDb:oe(z.map(I=>I.peakDb)),kind:z.filter(I=>I.kind==="struck").length*2>z.length?"struck":"sustained",envelope:{attack:P("attack"),decay:P("decay"),sustain:P("sustain"),release:P("release")},harm:Ge(it(z.map(I=>I.harm)),1),attackDelta:Ge(it(z.map(I=>I.attackDelta.map(F=>F===0?null:F))).map(I=>I===-120?0:I),1),noise:Ge(it(z.map(I=>I.noise)),1),noiseAttack:Ge(it(z.map(I=>I.noiseAttack)),1),harmDecay:N.length?Ge(N[0].map((I,F)=>Dt(N.map(B=>B[F]).filter(B=>B!==null))||0),2):null}}),l=n.flatMap(v=>v.tiltPairs),a=Oe(l.map(v=>v[0]),l.map(v=>v[1])),d=n.map(v=>v.vibrato).filter(v=>v.rate>0),h=n.filter(v=>!v.legatoIn).map(v=>v.scoop),g=n.map(v=>v.velocity),f=n.map(v=>v.peakDb),m=Oe(g,f),c=Oe(g,n.map(v=>Math.log(v.envelope.attack))),p=oe(t.map(v=>v.analysis.inharmonicity??0)),x=n.filter(v=>!v.legatoIn&&v.seconds>=.4&&v.articulation!=="swell"),w=(x.length?x:n).filter(v=>v.kind==="struck").length/(x.length||n.length);return{format:Hr,formatVersion:Ur,name:e,kind:w>.5?"struck":"sustained",range:{low:i[0].note,high:i[i.length-1].note},heard:{notes:n.length,sources:t.length,seconds:ye(eo(t.map(v=>v.analysis.seconds)))},zones:i,brightness:{perDb:Number.isFinite(a.slope)&&l.length>20&&a.r2>.05?ye(a.slope*100)/100:0,fit:ye(a.r2*100)/100},inharmonicity:p,vibrato:d.length?{rate:ye(oe(d.map(v=>v.rate))),depth:ye(oe(d.map(v=>v.depth))),delay:ye(oe(d.map(v=>v.delay))*100)/100}:{rate:0,depth:0,delay:0},scoop:h.length?{cents:ye(oe(h.map(v=>v.cents))),seconds:ye(oe(h.map(v=>v.seconds))*1e3)/1e3}:{cents:0,seconds:0},glide:r.length?ye(oe(r)*1e3)/1e3:.06,dynamics:{dbPerVelocity:m.r2>.3&&m.slope>0?ye(m.slope*1e3)/1e3:.3,attackPerVelocity:c.r2>.3?Math.round(c.slope*1e4)/1e4:0},controls:{brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},learnedFrom:t.map(v=>({id:v.meta.id??null,title:v.meta.title??null,licence:v.meta.licence??null,route:v.meta.route??null})),credits:[...new Set(t.map(v=>[v.meta.sourceName,v.meta.credit].filter(Boolean).join(": ")).filter(Boolean))]}}function Xr(t={}){let e=(t.ratings??[]).filter(n=>n.on==="sound"||n.on==="overall");return e.length?Dt(e.map(n=>n.value))/3:1}var eo=t=>t.reduce((e,n)=>e+n,0),ye=t=>Math.round(t*10)/10,Ge=(t,e)=>t.map(n=>Math.round(n*10**e)/10**e);function ct(t,e){let n=t.zones;if(e<=n[0].pitch)return[[n[0],1]];if(e>=n[n.length-1].pitch)return[[n[n.length-1],1]];let r=0;for(;n[r+1].pitch<e;)r++;let o=(e-n[r].pitch)/(n[r+1].pitch-n[r].pitch);return[[n[r],1-o],[n[r+1],o]]}function je(t){let e=t.zones,n=(e.length-1)/2,r=0;for(let o=1;o<e.length;o++)(e[o].notes>e[r].notes||e[o].notes===e[r].notes&&Math.abs(o-n)<Math.abs(r-n))&&(r=o);return e[r]}function Cn(t,e=7){let n=We(e),r=[];for(let o=0;o+1<t.length;o++){let s=t[o],i=t[o+1],l=Math.sqrt(1/s),a=new Float64Array(s*i),d=new Float64Array(i);for(let h=0;h<a.length;h++)a[h]=(n()*2-1)*l*1.7;r.push({nIn:s,nOut:i,w:a,b:d})}return{sizes:[...t],layers:r}}function Pt(t,e,n=null){let r=Float64Array.from(e);return n&&n.push(r),t.layers.forEach((o,s)=>{let i=new Float64Array(o.nOut);for(let l=0;l<o.nOut;l++){let a=o.b[l],d=l*o.nIn;for(let h=0;h<o.nIn;h++)a+=o.w[d+h]*r[h];i[l]=s<t.layers.length-1?Math.tanh(a):a}r=i,n&&n.push(r)}),r}function An(t,e,{epochs:n=30,batch:r=64,rate:o=.003,seed:s=11,onEpoch:i=null}={}){let l=We(s),a=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),d=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),h=t.layers.map(w=>({w:new Float64Array(w.w.length),b:new Float64Array(w.b.length)})),g=e.map((w,A)=>A),f=[],m=0,c=.9,p=.999,x=1e-8;for(let w=0;w<n;w++){for(let S=g.length-1;S>0;S--){let C=Math.floor(l()*(S+1));[g[S],g[C]]=[g[C],g[S]]}let A=0,v=0;for(let S=0;S<g.length;S+=r){for(let I of h)I.w.fill(0),I.b.fill(0);let C=Math.min(g.length,S+r),z=0;for(let I=S;I<C;I++){let F=e[g[I]],B=[],ne=Pt(t,F.x,B),Q=F.weight??1,j=new Float64Array(ne.length);for(let K=0;K<ne.length;K++){if(F.mask&&!F.mask[K])continue;let _=ne[K]-F.y[K];j[K]=2*_*Q,A+=_*_*Q,v++}z++;for(let K=t.layers.length-1;K>=0;K--){let _=t.layers[K],Z=B[K],L=h[K],D=K>0?new Float64Array(_.nIn):null;for(let k=0;k<_.nOut;k++){let T=j[k];if(T===0)continue;L.b[k]+=T;let O=k*_.nIn;for(let R=0;R<_.nIn;R++)L.w[O+R]+=T*Z[R],D&&(D[R]+=T*_.w[O+R])}if(D){let k=B[K];for(let T=0;T<D.length;T++)D[T]*=1-k[T]*k[T];j=D}}}m++;let P=1-c**m,N=1-p**m;t.layers.forEach((I,F)=>{for(let B of["w","b"]){let ne=I[B],Q=a[F][B],j=d[F][B],K=h[F][B];for(let _=0;_<ne.length;_++){let Z=K[_]/z;Q[_]=c*Q[_]+(1-c)*Z,j[_]=p*j[_]+(1-p)*Z*Z,ne[_]-=o*(Q[_]/P)/(Math.sqrt(j[_]/N)+x)}}})}f.push(v?A/v:0),i?.(w,f[w])}return f}function zn(t){let e=n=>Number(n.toPrecision(5));return{sizes:t.sizes,layers:t.layers.map(n=>({w:Array.from(n.w,e),b:Array.from(n.b,e)}))}}function $n(t){return{sizes:t.sizes,layers:t.layers.map((e,n)=>({nIn:t.sizes[n],nOut:t.sizes[n+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}var In=t=>t.layers.reduce((e,n)=>e+n.w.length+n.b.length,0);function En({low:t=36,high:e=84,step:n=12,velocities:r=[40,80,120],held:o=1.2,gap:s=.6,legato:i=!0,swell:l=!0}={}){let a=[],d=[],h=.2;for(let m=t;m<=e;m+=n)for(let c of r)a.push({t:h,end:h+o,n:m,vel:c}),d.push({label:`note ${m} at velocity ${c}`,kind:"note",n:m,vel:c,t0:h,t1:h+o+s}),h+=o+s;let g=Math.round((t+e)/2/12)*12,f=h;for(let m=0;m<4;m++)a.push({t:h,end:h+.12,n:g+[0,4,7,12][m],vel:96}),h+=.3;if(d.push({label:"staccato",kind:"staccato",t0:f,t1:h+s}),h+=s,i){let m=h,c=[g,g+2,g+4,g+7,g+4,g];c.forEach((p,x)=>{a.push({t:h,end:h+.5+(x<c.length-1?.08:0),n:p,vel:90}),h+=.5}),d.push({label:"legato line",kind:"legato",t0:m,t1:h+s}),h+=.4+s}if(l){let m=[];for(let c=0;c<=20;c++)m.push({t:c*.15,v:.15+.85*Math.sin(Math.PI*c/20)});a.push({t:h,end:h+3,n:g,vel:90,press:m}),d.push({label:"swell",kind:"swell",n:g,t0:h,t1:h+3+s}),h+=3+s}return{notes:a,passages:d,seconds:h+1}}function Tn(t,e,n){return n.map(r=>({passage:r,samples:t.slice(Math.round(r.t0*e),Math.min(t.length,Math.round(r.t1*e)))}))}function Ln(t,e,n,r={}){let o=[];for(let{passage:s,samples:i}of Tn(t,e,n.passages)){if(i.length<e*.1)continue;let l={...r,articulation:s.kind};s.kind==="note"&&(l.note=s.n,l.velocity=s.vel),s.kind==="swell"&&(l.note=s.n),o.push(lt(i,e,l))}return{study:Be(o,{name:r.name??r.title??"Study"}),sources:o}}var Re=(t,e=1)=>Math.round(t*10**e)/10**e;function Bt(t,{item:e=null,hz:n=100}={}){let{analysis:r,notes:o,meta:s}=t,i=Math.max(1,Math.round(1/n/r.hopSeconds)),l=[];for(let a of o){if(a.pitch===null||a.t1-a.t0<.1||typeof s.note=="number"&&Math.abs(a.pitch-s.note)>.8)continue;let d=[],h=[],g=[],f=[];for(let m=a.start;m<a.end;m+=i){let c=r.frames[m];d.push(c.voiced?Re(ue(c.f0),2):null),h.push(Re(c.db)),g.push(Array.from(c.harm,p=>p>-110?Re(p-c.db):null)),f.push(Array.from(c.noise,p=>p>-110?Re(p-c.db):null))}l.push({format:"fieldwork-note-features",formatVersion:1,item:e?{id:e.id,title:e.title,licence:e.licence,route:e.route,weight:s.weight??1}:null,about:{instrument:s.instrument??null,synth:s.synth??null,patch:s.patch??null,articulation:s.articulation??null},control:{pitch:Re(a.pitch,2),velocity:s.velocity??null,legatoIn:a.legatoIn,seconds:Re(a.t1-a.t0,3)},frames:{hz:1/(i*r.hopSeconds),f0:d,level:h,harm:g,noise:f,harmonics:se,bands:te}})}return l}function On(t,{id:e=globalThis.crypto?.randomUUID?.()??`study-${Date.now()}`,savedAt:n=new Date().toISOString()}={}){let r=t.route==="open";return{envelope:"enkerli-library-item",envelopeVersion:1,id:e,kind:"patch",format:"fieldwork-study",formatVersion:t.formatVersion??1,title:t.name,creator:"fieldwork",app:"fieldwork",savedAt:n,provenance:{generator:{app:"fieldwork",version:"0.1"},sources:(t.learnedFrom??[]).map(o=>({name:o.title??o.id??"recording",licenseClaim:o.licence??"NOASSERTION",licenseStatus:r?"verified":"unverified",...o.id?{licenseEvidence:`Fieldwork catalogue entry ${o.id}`}:{}})),license:r?"CC0-1.0":"NOASSERTION"},facets:{sound:t.kind,low:t.range.low,high:t.range.high,notes:t.heard.notes,route:t.route??"private",...t.check?{check:t.check.score}:{},...r?{}:{localOnly:!0}},tags:["fieldwork","study",t.route??"private"],payload:t}}var to="fieldwork-shape-model",Nn=["pitch","velocity","time","loudness","slurred"],jt=se+te.length,ze=30;function Pn({pitch:t,velocity:e=90,t:n=.3,loudness:r=0,slurred:o=!1}){return[(t-60)/24,(e-64)/64,Math.log2(Math.max(0,n)+.01)/6,Math.max(-60,Math.min(6,r))/30,o?1:0]}function no(t,{every:e=3,limit:n=8e3}={}){let r=[];for(let o of t){let{level:s,harm:i,noise:l,hz:a}=o.frames,d=Math.max(...s),h=o.control.velocity??90,g=o.item?.weight??1;for(let f=0;f<s.length;f+=e){if(s[f]<d-45)continue;let m=new Float64Array(jt),c=new Uint8Array(jt),p=0;for(let x=0;x<se;x++){let w=i[f][x];w!==null&&w>-90&&(m[x]=w/ze,c[x]=1,p++)}for(let x=0;x<te.length;x++){let w=l[f][x];w!==null&&w>-90&&(m[se+x]=w/ze,c[se+x]=1)}p<2||r.push({x:Pn({pitch:o.control.pitch,velocity:h,t:f/a,loudness:s[f]-d,slurred:o.control.legatoIn}),y:m,mask:c,weight:g,key:Math.round(o.control.pitch)})}}if(r.length>n){let o=r.length/n;return Array.from({length:n},(s,i)=>r[Math.floor(i*o)])}return r}function Bn(t,{hidden:e=40,epochs:n=40,seed:r=7,about:o={}}={}){let s=no(t);if(s.length<50)throw new Error("too few frames to train a shape model (at least 50 needed)");let i=Cn([Nn.length,e,e,jt],r),l=An(i,s,{epochs:n,rate:.004,seed:r+4}),a=[...new Set(s.map(d=>d.key))].sort((d,h)=>d-h);return{format:to,formatVersion:1,inputs:Nn,outputs:{harmonics:se,bands:te.length,unitDb:ze},net:zn(i),trainedOn:{notes:t.length,frames:s.length,keys:a,parameters:In(i),...o},loss:{first:Ke(l[0]*ze*ze),last:Ke(l[l.length-1]*ze*ze),unit:"mean squared dB"}}}var Ke=t=>Math.round(t*10)/10,Fn=new WeakMap;function Ye(t,e){let n=Fn.get(t);n||(n=$n(t.net),Fn.set(t,n));let r=Pt(n,Pn(e)),o=new Float64Array(se),s=new Float64Array(te.length);for(let i=0;i<se;i++)o[i]=r[i]*ze;for(let i=0;i<te.length;i++)s[i]=r[se+i]*ze;return{harm:o,noise:s}}function jn(t,{epochs:e=30}={}){let n=t.flatMap(a=>Bt(a).map(d=>({...d,source:a}))),o=[...new Set(n.filter(a=>!a.control.legatoIn&&a.control.seconds>=.25).map(a=>Math.round(a.control.pitch)))].sort((a,d)=>a-d).slice(1,-1),s=[];for(let a of o){let d=n.filter(x=>Math.round(x.control.pitch)!==a),h=n.filter(x=>Math.round(x.control.pitch)===a&&!x.control.legatoIn&&x.control.seconds>=.25);if(!h.length)continue;let g=Bn(d,{epochs:e}),f=Be(t.map(x=>({...x,notes:x.notes.filter(w=>w.pitch===null||Math.round(w.pitch)!==a)})).filter(x=>x.notes.some(w=>w.pitch!==null)),{name:"held out"}),m=0,c=0,p=0;for(let x of h){let{level:w,harm:A,hz:v}=x.frames,S=Math.max(...w);for(let C=0;C<w.length;C+=2){if(w[C]<S-20)continue;let z=A[C],P=Ye(g,{pitch:x.control.pitch,velocity:x.control.velocity??90,t:C/v,loudness:w[C]-S,slurred:!1}).harm,N=Rt(f,x.control.pitch),I=Dn(z,P),F=Dn(z,N);I===null||F===null||(m+=I,c+=F,p++)}}p&&s.push({hidden:a,frames:p,model:Ke(m/p),study:Ke(c/p)})}let i=s.reduce((a,d)=>a+d.frames,0),l=a=>i?Ke(s.reduce((d,h)=>d+h[a]*h.frames,0)/i):null;return{rows:s,model:l("model"),study:l("study")}}function Rt(t,e){let n=new Float64Array(se);for(let[r,o]of ct(t,e))for(let s=0;s<se;s++)n[s]+=o*(r.harm[s]>-110?r.harm[s]:-120);return n}function Dn(t,e){let n=-1/0;for(let s of t)s!==null&&s>n&&(n=s);let r=[];for(let s=0;s<Math.min(t.length,24);s++)t[s]!==null&&t[s]>n-50&&r.push(s);if(r.length<3)return null;let o=r.reduce((s,i)=>s+(t[i]-Math.max(-120,e[i])),0)/r.length;return r.reduce((s,i)=>s+Math.abs(t[i]-Math.max(-120,e[i])-o),0)/r.length}function Rn(t,e,n={}){let r=e.flatMap(o=>Bt(o,{item:o.meta?.id?{id:o.meta.id,title:o.meta.title,licence:o.meta.licence,route:o.meta.route,weight:o.meta.weight??1}:null}));return t.shape=Bn(r,n),t}var Je=64,we=40,qn=t=>Math.exp(t*.11512925464970229),_n=t=>440*Math.pow(2,(t-69)/12),ht={brightness:{label:"Brightness",what:"tilts the harmonics: up to 6 dB per octave brighter or darker"},breath:{label:"Breath",what:"the noise under the harmonics, up to 18 dB more or less"},attack:{label:"Attack",what:"the attack time, up to four times longer or shorter"},release:{label:"Release",what:"the release time, up to four times longer or shorter"},vibrato:{label:"Vibrato",what:"none at \u22121, the learned vibrato at 0, twice as deep at 1"},stretch:{label:"Stretch",what:"stretches the harmonics apart, as a stiffer string does (bell-like at 1)"}},_t=class{constructor(e,n){this.g=Math.tan(Math.PI*Math.min(n,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let n=this.a1*(this.s1+this.g*(e-this.s2)),r=this.s2+this.g*n;return this.s1=2*n-this.s1,this.s2=2*r-this.s2,n*this.k*2}},dt=class{constructor(e,n){this.sr=e,this.active=!1,this.rand=We(n),this.re=new Float64Array(we),this.im=new Float64Array(we),this.amp=new Float64Array(we),this.target=new Float64Array(we),this.bands=te.map(r=>new _t(e,r)),this.bandAmp=new Float64Array(te.length),this.bandTarget=new Float64Array(te.length),this.harmDb=new Float64Array(we)}},Vt=class{constructor(e,{voices:n=8,study:r=null}={}){this.sr=e,this.voices=Array.from({length:n},(i,l)=>new dt(e,101+l)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let o=new dt(e,7),s=Math.round(e*.5);this.bandNorm=o.bands.map((i,l)=>{if(te[l]>e*.45)return 0;let a=0;for(let d=0;d<s;d++){let h=i.tick(o.rand()*2-1);d>2e3&&(a+=h*h)}return 1/Math.sqrt(a/(s-2e3))}),r&&this.load(r)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,n){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,n)))}midi(e){let n=e[0]&240,r=e[1]??0,o=e[2]??0;n===144&&o>0?this.noteOn(r,o):n===128||n===144&&o===0?this.noteOff(r):n===176?r===1?this.mod=o/127:r===2||r===11?this.expression=o/127:r===74?this.controls.brightness=(o-64)/63:r===68?this.legato=o>=64:(r===120||r===123)&&this.allOff(r===120):n===224&&(this.bend=((o<<7|r)-8192)/8192*2)}noteOn(e,n=100){if(!this.study)return;let r=this.study;if(this.legato&&this.held.length){let s=this.voices.find(i=>i.active&&!i.released&&i.note===this.held[this.held.length-1]);if(this.held.push(e),s){s.note=e,s.from=s.pitch,s.glideT=0,s.blip=0,s.slurred=!0;return}}else this.held.push(e);let o=this.voices.find(s=>!s.active)??this.voices.reduce((s,i)=>s.level<i.level?s:i);o.active=!0,o.released=!1,o.note=e,o.pitch=e,o.from=e,o.glideT=1e9,o.vel=n,o.t=0,o.relT=0,o.relLevel=1,o.level=0,o.blip=1e9,o.vibPhase=0,o.slurred=!1,o.env=0,o.scoop=r.scoop?.cents??0;for(let s=0;s<we;s++)o.re[s]=1,o.im[s]=0,o.amp[s]=0;o.bandAmp.fill(0);for(let s of o.bands)s.s1=0,s.s2=0}noteOff(e){let n=this.held.lastIndexOf(e);if(n>=0&&this.held.splice(n,1),this.legato&&this.held.length){let r=this.voices.find(o=>o.active&&!o.released&&o.note===e);if(r){r.note=this.held[this.held.length-1],r.from=r.pitch,r.glideT=0;return}}for(let r of this.voices)r.active&&!r.released&&r.note===e&&(r.released=!0,r.relT=0,r.relLevel=r.env??1)}allOff(e=!1){this.held=[];for(let n of this.voices)e?n.active=!1:n.active&&(n.released=!0,n.relT=0,n.relLevel=n.env??1)}render(e,n=0,r=e.length){for(let o=n;o<r;o+=Je){let s=Math.min(r,o+Je),i=s-o;for(let l of this.voices)l.active&&this.block(l,e,o,i)}}block(e,n,r,o){let s=this.study,i=this.controls,l=this.sr,a=o/l;if(e.glideT<1e8){e.glideT+=a;let k=Math.max(.005,s.glide||.06),T=1-Math.exp(-e.glideT/(k/3));e.pitch=e.from+(e.note-e.from)*T,T>.999&&(e.glideT=1e9)}else e.pitch=e.note;let d=Math.max(.005,s.scoop?.seconds||.03),h=e.scoop*Math.exp(-e.t/(d/3)),g=s.vibrato||{rate:0,depth:0,delay:0},f=(g.depth||(this.mod>0?20:0))*Math.max(0,1+i.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-g.delay)/.3));e.vibPhase+=2*Math.PI*(g.rate||5.5)*a;let m=h+f*Math.sin(e.vibPhase)+this.bend*100,c=_n(e.pitch+m/100),p=ct(s,e.pitch),x=p[0][0],w=p.reduce((k,[T,O])=>k+T.velocity*O,0),A=p.reduce((k,[T,O])=>k+T.levelDb*O,0),v=k=>p.reduce((T,[O,R])=>T+O.envelope[k]*R,0),S=e.vel-w,C=Math.max(.002,v("attack")*Math.exp((s.dynamics?.attackPerVelocity||0)*S)*Math.pow(4,i.attack)),z=Math.max(.01,v("release")*Math.pow(4,i.release)),P=x.kind==="struck",N;if(e.t<C){let k=e.t/C;N=1-(1-k)*(1-k)}else if(P)N=1;else{let k=v("sustain"),T=Math.max(.005,v("decay"));N=k+(1-k)*Math.exp(-(e.t-C)/T)}let I=!!(s.shape&&this.useShape);P&&!e.released&&(I||!x.harmDecay)&&(N*=Math.exp(-Math.max(0,e.t-C)/Math.max(.05,v("decay")))),e.env=N;let F=N;e.released&&(F=e.relLevel*Math.exp(-e.relT/z),e.relT+=a);let B=Math.max(.001,this.expression),ne=(s.dynamics?.dbPerVelocity??.3)*S+20*Math.log10(B),Q=(I?0:(s.brightness?.perDb||0)*ne)+i.brightness*6,j=I?Ye(s.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,F*B)),slurred:e.slurred}):null,K=Math.exp(-e.t/Math.max(.015,C)),_=Math.max(0,(s.inharmonicity||0)+i.stretch*(i.stretch>0?.002:0)+(i.stretch<0?i.stretch*(s.inharmonicity||0):0)),Z=A+ne+20*Math.log10(Math.max(1e-6,F))+20*Math.log10(this.gain),L=l*.47,D=0;for(let k=1;k<=we;k++){let T=k*c*Math.sqrt(1+_*k*k);if(T>=L)break;D=k;let O=0;if(j)O=k<=j.harm.length?j.harm[k-1]:j.harm[j.harm.length-1]-12*Math.log2(k/j.harm.length);else for(let[q,de]of p){let me=T/_n(q.pitch),ge=Math.min(1,Math.abs(e.pitch-q.pitch)/12),$=k+(me-k)*ge;O+=de*(qt(q.harm,$)+qt(q.attackDelta,$,!0)*K+(P&&q.harmDecay?qt(q.harmDecay,$,!0)*Math.max(0,e.t-C):0))}O+=Q*Math.log2(k),e.target[k-1]=O>-100?qn(O+Z):0;let R=2*Math.PI*T/l;e.c=e.c||new Float64Array(we),e.s=e.s||new Float64Array(we),e.c[k-1]=Math.cos(R),e.s[k-1]=Math.sin(R)}for(let k=0;k<te.length;k++){let T=0;if(j)T=j.noise[k];else for(let[O,R]of p)T+=R*(O.noise[k]+(O.noiseAttack[k]-O.noise[k])*K);e.blip<.15&&(T+=6*(1-e.blip/.15)),T+=i.breath*18,e.bandTarget[k]=T>-100&&this.bandNorm[k]?qn(T+Z)*this.bandNorm[k]:0}e.blip<1e8&&(e.blip+=a);for(let k=0;k<o;k++){let T=0,O=(k+1)/o;for(let q=0;q<D;q++){let de=e.re[q],me=e.im[q],ge=e.c[q],$=e.s[q];e.re[q]=de*ge-me*$,e.im[q]=de*$+me*ge,T+=(e.amp[q]+(e.target[q]-e.amp[q])*O)*e.im[q]}let R=e.rand()*2-1;for(let q=0;q<te.length;q++){let de=e.bandAmp[q]+(e.bandTarget[q]-e.bandAmp[q])*O;de>0&&(T+=de*e.bands[q].tick(R))}n[r+k]+=T}for(let k=0;k<we;k++){e.amp[k]=k<D?e.target[k]:0;let T=Math.hypot(e.re[k],e.im[k])||1;e.re[k]/=T,e.im[k]/=T}for(let k=0;k<te.length;k++)e.bandAmp[k]=e.bandTarget[k];e.t+=a,e.level=Z,(e.released&&(Z<-90||e.relT>z*12)||P&&e.t-a>C&&Z<-95)&&(e.active=!1)}};function qt(t,e,n=!1){if(!t)return 0;let r=t.length;if(n){let d=Math.max(1,Math.min(r,e)),h=Math.floor(d)-1,g=d-Math.floor(d);return(t[h]??0)+((t[Math.min(r-1,h+1)]??0)-(t[h]??0))*g}if(e<=1)return t[0]??-120;let o=r;for(;o>1&&!(t[o-1]>-110);)o--;if(e>=o)return(t[o-1]??-120)-12*Math.log2(e/o);let s=Math.floor(e)-1,i=e-Math.floor(e),l=t[s],a=t[s+1];return l>-110?a>-110?l+(a-l)*i:i<.5?l:-120:i>.5?a:-120}function Ht(t,e,{sampleRate:n=44100,controls:r={},legato:o=!1,tail:s=1.5,gain:i=1,expression:l,useShape:a=!0}={}){let d=new Vt(n,{study:t});d.useShape=a,d.legato=o,d.gain=i;for(let[c,p]of Object.entries(r))d.setControl(c,p);let h=[];for(let c of e){h.push({t:c.t,on:!0,n:c.n,vel:c.vel??100,legato:c.legato??o,press:!!c.press?.length}),h.push({t:c.end,on:!1,n:c.n});for(let p of c.press??[])h.push({t:c.t+p.t,expr:p.v});for(let p of c.bend??[])h.push({t:c.t+p.t,bend:p.v})}for(let c of l??[])h.push({t:c.t,expr:c.v});h.sort((c,p)=>c.t-p.t||(c.on===!1?-1:1));let g=Math.max(0,...e.map(c=>c.end))+s,f=new Float32Array(Math.ceil(g*n)),m=0;for(let c=0;c<f.length;c+=Je){let p=(c+Je)/n;for(;m<h.length&&h[m].t<p;){let x=h[m++];x.on===!0?(d.legato=x.legato,!x.press&&!l&&(d.expression=1),d.noteOn(x.n,x.vel)):x.on===!1?d.noteOff(x.n):x.expr!==void 0?d.expression=x.expr:x.bend!==void 0&&(d.bend=x.bend)}d.render(f,c,Math.min(f.length,c+Je))}return f}function Ut(t){let e=Math.round((t.range.low+t.range.high)/2),n=[],r=.1,o=t.kind==="struck";for(let i of[40,80,120])n.push({t:r,end:r+.7,n:e,vel:i,part:"attack"}),r+=.9;r+=.2;for(let[i,l]of[0,2,4,5,7,5,4,2,0].entries())n.push({t:r,end:r+.36,n:e+l,vel:90,legato:!o&&i>0,part:"legato"}),r+=.3;r+=.6;for(let i of[0,4,7,12,7,4,0])n.push({t:r,end:r+.09,n:e+i,vel:100,part:"staccato"}),r+=.18;r+=.5;let s=[];for(let i=0;i<=24;i++)s.push({t:i*.125,v:.12+.88*Math.sin(Math.PI*i/24)});return n.push({t:r,end:r+3,n:e,vel:90,press:s,part:"swell"}),r+=3.4,n.push({t:r,end:r+2.5,n:e+7,vel:100,part:"long"}),n}var xe=t=>Math.round(t*10)/10,ke=t=>t<1?`${Math.round(t*1e3)} ms`:`${xe(t)} s`,ro=t=>["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"][(Math.round(t)%12+12)%12]+(Math.floor(Math.round(t)/12)-1),Vn=je;function Wt(t){let e=Vn(t),n=[],r=e.harm,o=r.slice(0,10).filter((c,p)=>p%2===0&&p>0),s=r.slice(0,10).filter((c,p)=>p%2===1),i=pt(o)-pt(s),l=Ft(r),a=r.findIndex((c,p)=>p>0&&c<r[0]-40);n.push({about:"harmonics",heard:`Around ${ro(e.note)}, the harmonics fall by about ${xe(-l)} dB per octave${a>0?`, and by the ${a+1}th they are 40 dB under the fundamental`:""}${Math.abs(i)>4?`; the ${i>0?"odd":"even"} harmonics are ${xe(Math.abs(i))} dB stronger than the ${i>0?"even":"odd"} ones`:""}.`,lesson:Math.abs(i)>4&&i>0?"Strong odd harmonics sound hollow, as a clarinet's low register or a square wave does. Weak even ones are what gives it that colour.":l>-6?"A gentle fall means a bright, buzzy sound, near a sawtooth (\u22126 dB per octave).":l<-12?"A steep fall means a dark, round sound, nearer a sine than a sawtooth.":"A fall between a sawtooth's and a triangle's: present but not harsh.",tryIt:Math.abs(i)>4&&i>0?"On a subtractive synth: start from a square or pulse wave, then a low-pass filter to set how fast the harmonics fall.":"On a subtractive synth: a sawtooth into a low-pass filter; lower the cutoff until the fall matches."});let d=t.brightness?.perDb??0;Math.abs(d)>.01&&n.push({about:"brightness and loudness",heard:`For every 10 dB louder, the harmonics fall ${xe(Math.abs(d)*10)} dB per octave ${d>0?"less":"more"} steeply: the sound gets ${d>0?"brighter":"darker"} as it gets louder.`,lesson:d>0?"Acoustic instruments nearly all do this, which is why a loud note isn't just a quiet one turned up. Jean-Claude Risset found it was the key to a convincing trumpet (1960s).":"Darker when louder is unusual; it can come from a filter or a mute, or from the recording.",tryIt:"Send velocity, and breath or expression, to the filter cutoff as well as to the level."});let h=e.envelope;if(n.push({about:"envelope",heard:e.kind==="struck"?`Each note starts in ${ke(h.attack)} and then fades, falling to about a third every ${ke(h.decay)}; it doesn't hold a level.`:`Each note starts in ${ke(h.attack)}, settles to ${Math.round(h.sustain*100)}% of its peak in ${ke(h.decay)}, holds, and fades in ${ke(h.release*2.3)} once released.`,lesson:e.kind==="struck"?"A struck or plucked sound has its energy given once, at the start; nothing feeds it after.":"A blown or bowed sound is fed all the time it plays, so it can hold and swell.",tryIt:e.kind==="struck"?"Sustain at zero, decay long, release a little shorter than the decay.":`Attack ${ke(h.attack)}, decay ${ke(h.decay)}, sustain ${Math.round(h.sustain*100)}%, release ${ke(h.release*2.3)}.`}),e.harmDecay){let c=e.harmDecay[0],p=0;for(let w=9;w>=3;w--)if(e.harmDecay[w]<0&&e.harm[w]>-100){p=w;break}let x=p?e.harmDecay[p]:c;p&&n.push({about:"how the colour fades",heard:`The fundamental fades at ${xe(-c)} dB a second, the ${p+1}th harmonic at ${xe(-x)} dB a second.`,lesson:x<c?"High harmonics dying first is why a struck note gets rounder as it rings.":"Here the high harmonics last as long as the low ones, a glassy, bell-like trait.",tryIt:"An envelope on the filter cutoff that closes over the note's length."})}let g=pt(e.attackDelta.slice(4,16));Math.abs(g)>3&&n.push({about:"attack colour",heard:`During the attack, the upper harmonics are ${xe(Math.abs(g))} dB ${g>0?"stronger":"weaker"} than in the body of the note.`,lesson:g>0?"A bright attack that settles reads as a hit or a pluck: the ear finds the start by its brightness.":"Upper harmonics arriving late is how brass and bowed strings speak: the sound blooms.",tryIt:g>0?"A short, fast filter envelope on top of the amplitude envelope.":"A filter envelope with a slower attack than the amplitude's."});let f=Math.max(...e.noise),m=Math.max(...e.noiseAttack);return n.push({about:"noise",heard:`The noise between the harmonics sits ${xe(-f)} dB under them in the body${m>f+3?`, and rises to ${xe(-m)} dB under them at the attack`:""}.`,lesson:f>-25?"That much noise is breath or bow: part of the sound, not a flaw.":m>f+3?"Noise mostly at the start is the hammer, the pick or the tongue: a short chiff that the ear uses to hear the attack.":"Very little noise: a clean, synthetic or close-miked sound.",tryIt:"Mix in filtered noise; for a chiff, give the noise its own short envelope."}),t.vibrato?.rate>0&&n.push({about:"vibrato",heard:`Vibrato at ${xe(t.vibrato.rate)} Hz, ${Math.round(t.vibrato.depth)} cents deep${t.vibrato.delay>.05?`, setting in after ${ke(t.vibrato.delay)}`:""}.`,lesson:"Players usually let vibrato in after the note is established; a delayed, slightly irregular vibrato sounds played rather than applied.",tryIt:"An LFO on pitch at that rate, with a delay or a fade-in, on the mod wheel."}),Math.abs(t.scoop?.cents??0)>8&&n.push({about:"how notes start in pitch",heard:`Notes begin ${Math.round(Math.abs(t.scoop.cents))} cents ${t.scoop.cents<0?"flat":"sharp"} and settle in ${ke(t.scoop.seconds)}.`,lesson:"A small scoop at the start is part of a wind or voice attack; without it a sampled note can sound stiff.",tryIt:"A short pitch envelope at the start of each note."}),t.inharmonicity>1e-4&&n.push({about:"stretched harmonics",heard:`The harmonics are stretched apart (B = ${t.inharmonicity.toExponential(1)}): the 10th sits ${xe(1200*Math.log2(Math.sqrt(1+t.inharmonicity*100)))} cents above 10 times the fundamental.`,lesson:"A stiff string's harmonics run sharp; it is why pianos are tuned with stretched octaves, and part of what sounds like a piano.",tryIt:"FM with a ratio slightly off a whole number, or an additive synth's stretch control."}),n}var pt=t=>{let e=t.filter(n=>Number.isFinite(n)&&n>-110);return e.length?e.reduce((n,r)=>n+r,0)/e.length:0};function Gt(t){let e=Vn(t),n=e.harm,r=3,o=-1e9;for(let c=3;c<=18;c++)(n[c-1]??-120)>o&&(o=n[c-1],r=c);let s=n.map(c=>c>-110?10**(c/10):0),i=s.reduce((c,p)=>c+p,0)||1,a=s.slice(4).reduce((c,p)=>c+p,0)/i,d=(c,p,x)=>Math.max(p,Math.min(x,c)),h=e.kind==="struck"?e.envelope.decay*6.9:6,g=e.harmDecay,f=g&&g[r-1]<0?60/-g[r-1]:h/2,m=pt(e.attackDelta.slice(4,16));return{body:Me(d(1-a*1.4,.05,1)),bell:Me(d(a*2,0,1)),ratio:r,stretch:Me(d(t.inharmonicity/.002,0,1)),strike:Me(d(.3+m/20+(Math.max(...e.noiseAttack)+40)/80,0,1)),decay:Me(d(h*.43,.25,9)),ring:Me(d(f*.43,.06,3)),release:Me(d(e.envelope.release*3.4,.04,2)),shimmer:.2,space:.15,tremolo:Me(d(t.vibrato?.depth?t.vibrato.depth/60:.05,0,1)),sustain:Me(e.kind==="struck"?.02:d(e.envelope.sustain,0,1)),slide:.8,press:.7,breath:Me(d(.4+(Math.max(...e.noise)+40)/60,0,1)),velocity:.75,trim:1}}var Me=t=>Math.round(t*100)/100;function Hn(t,e,n){let r=[];for(let o=0;o+e<=t.length;o+=n)r.push(at(t,o,e));return r}function oo(t,e,n){let r=Math.min(t.length,e.length),o=0,s=0;for(let i of[512,2048,8192]){if(r<i)continue;let l=Hn(t.subarray(0,r),i,i/2),a=Hn(e.subarray(0,r),i,i/2);for(let d=0;d<Math.min(l.length,a.length);d++){let h=ce(Math.max(...l[d])),g=ce(Math.max(...a[d])),f=Math.max(h,g)-60;if(Math.max(h,g)<-70)continue;let m=0,c=Math.floor(Math.min(l[d].length,l[d].length*16e3/(n/2)));for(let p=1;p<c;p++)m+=Math.abs(Math.max(f,ce(l[d][p]))-Math.max(f,ce(a[d][p])));o+=m/c,s++}}return s?o/s:0}function so(t,e,n){let r=Math.round(n*.01),o=Math.min(t.length,e.length),s=0,i=0,l=(a,d)=>{let h=0;for(let g=d;g<d+r;g++)h+=a[g]*a[g];return ce(Math.sqrt(h/r))};for(let a=0;a+r<=o;a+=r){let d=l(t,a),h=l(e,a),g=Math.max(d,h)-50;Math.max(d,h)<-70||(s+=Math.abs(Math.max(g,d)-Math.max(g,h)),i++)}return i?s/i:0}function Un(t,e,n){let r=oo(t,e,n),o=so(t,e,n),s=Math.max(0,Math.min(100,100-3*r-2*o));return{score:Math.round(s),colour:Math.round(r*10)/10,envelope:Math.round(o*10)/10}}var ao="fieldwork-item";var io=new Set(["CC0-1.0","PDM-1.0","public-domain"]);function Gn(t){if(!t)return"NOASSERTION";let e=String(t).trim(),n=e.toLowerCase().replace(/[\s_]+/g," ");return/^cc0\b|cc zero|creative commons zero/.test(n)?"CC0-1.0":/public domain mark|^pdm\b/.test(n)?"PDM-1.0":/^(pd|public domain)\b|^pd-/.test(n)?"public-domain":e}var lo=["audio","midi","score","patch","take","probe","study"],Wn=["overall","sound","playing","fit","labels"],co=["instrument","family","note","piece","composer","description","patch","synth","articulation"];function ft(t){if(!lo.includes(t.kind))throw new Error(`unknown kind: ${t.kind}`);if(t.route!=="open"&&t.route!=="private")throw new Error("route must be open or private");return{format:ao,formatVersion:1,id:t.id??(t.sha256?`sha256:${t.sha256.slice(0,32)}`:ho()),kind:t.kind,title:t.title,route:t.route,path:t.path??null,sha256:t.sha256??null,bytes:t.bytes??null,mediaType:t.mediaType??null,licence:Gn(t.licence),source:{name:null,url:null,author:null,evidence:null,...t.source??{}},gathered:{at:t.gathered?.at??new Date().toISOString(),by:t.gathered?.by??"fieldwork"},about:{...t.about??{}},ratings:[...t.ratings??[]],tags:[...t.tags??[]],...t.consent?{consent:t.consent}:{},localOnly:t.route==="private"?!0:!!t.localOnly}}function ho(){let t=globalThis.crypto;return t?.randomUUID?t.randomUUID():`id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}function po(t){let e=[];return t.route!=="open"&&e.push("it was gathered on the private route"),t.localOnly&&e.push("it is marked local only"),io.has(Gn(t.licence))||e.push(`its licence (${t.licence||"none"}) is not public domain or CC0`),t.source?.name||e.push("it does not say where it came from"),!t.source?.url&&!t.source?.evidence&&e.push("nothing records why its licence is believed (a page or a note)"),co.some(n=>t.about?.[n]!==void 0&&t.about[n]!==null&&t.about[n]!=="")||e.push("it says too little about itself (no instrument, note, piece, patch or description)"),t.kind==="take"&&t.consent?.open!==!0&&e.push("it is a take, and its musicker hasn't opened it to the open model"),{ok:e.length===0,reasons:e}}function ut(t){let e=ft({...t,route:"open"}),n=po(e);return n.ok?{route:"open",reasons:[]}:{route:"private",reasons:n.reasons}}function Kn(t,e,n,r="you"){if(!Wn.includes(e))throw new Error(`a rating is on one of: ${Wn.join(", ")}`);let o=Math.max(1,Math.min(5,Math.round(n))),s=t.ratings.filter(i=>!(i.on===e&&i.by===r));return s.push({on:e,value:o,by:r,at:new Date().toISOString()}),{...t,ratings:s}}function Yn(t){let e=String(t).split(/[\\/]/).pop().replace(/\.[^.]+$/,""),n={},r=e.match(/(?:^|[^A-Za-z])([A-Ga-g])(#|s|b)?(-?\d)(?![0-9])/);if(r){let s={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[r[1].toLowerCase()],i=r[2]==="#"||r[2]==="s"?1:r[2]==="b"?-1:0;n.note=12*(Number(r[3])+1)+s+i}let o=e.match(/(?:^|[^a-z])(ppp|pp|p|mp|mf|f|ff|fff)(?:[^a-z]|$)/i);return o&&(n.dynamic=o[1].toLowerCase()),n}function Jn(t,e,{float:n=!1}={}){let r=Array.isArray(t)?t:[t],o=r.length,s=r[0].length,i=n?32:16,l=i/8,a=s*o*l,d=new Uint8Array(44+a),h=new DataView(d.buffer),g=(m,c)=>{for(let p=0;p<4;p++)d[m+p]=c.charCodeAt(p)};g(0,"RIFF"),h.setUint32(4,36+a,!0),g(8,"WAVE"),g(12,"fmt "),h.setUint32(16,16,!0),h.setUint16(20,n?3:1,!0),h.setUint16(22,o,!0),h.setUint32(24,e,!0),h.setUint32(28,e*o*l,!0),h.setUint16(32,o*l,!0),h.setUint16(34,i,!0),g(36,"data"),h.setUint32(40,a,!0);let f=44;for(let m=0;m<s;m++)for(let c=0;c<o;c++,f+=l){let p=r[c][m];n?h.setFloat32(f,p,!0):h.setInt16(f,Math.max(-32768,Math.min(32767,Math.round(p*32767))),!0)}return d}var Qn=`/**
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
`,Zn={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`,lab:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 420 208 L 420 420 L 236 744 C 216 780 240 816 280 816 L 744 816 C 784 816 808 780 788 744 L 604 420 L 604 208" fill="#fcfbf7" stroke="#2d2b27" stroke-width="30" stroke-linejoin="round"/>
  <line x1="372" y1="208" x2="652" y2="208" stroke="#2d2b27" stroke-width="30" stroke-linecap="round"/>
  <path d="M 300 640 C 360 580 400 580 452 640 C 504 700 544 700 596 640 C 648 580 688 580 724 630" fill="none" stroke="#d28330" stroke-width="34" stroke-linecap="round"/>
  <circle cx="480" cy="500" r="30" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="552" cy="440" r="22" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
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
</svg>`};var Jt="enkerli.prefs.v1",gt="enkerli.theme",Kt="enkerli:prefs",Xe=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),er=Object.freeze(Object.fromEntries(Object.entries(Xe).map(([t,e])=>[t,e[0]]))),Ze=()=>{try{return globalThis.localStorage??null}catch{return null}},Qe=null,bt=null;function Qt(){try{let t=Ze();if(!t)return Qe?{...Qe}:{};let e=t.getItem(Jt),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return Qe?{...Qe}:{}}}function tr(t){Qe={...t};try{Ze()?.setItem(Jt,JSON.stringify(t))}catch{}}function nr(){try{let t=Ze(),e=t?t.getItem(gt):bt;return e==="light"||e==="dark"?e:null}catch{return bt}}function fo(t){bt=t==="light"||t==="dark"?t:null;try{bt?Ze()?.setItem(gt,t):Ze()?.removeItem(gt)}catch{}}var Zt=(t,e)=>Xe[t]?.includes(e)??!1;function Se(){let t=Qt(),e={...er};for(let r of Object.keys(Xe))Zt(r,t[r])&&(e[r]=t[r]);let n=nr();return n&&(e.colorScheme=n),e}function vt(t={}){let e=Qt(),n={};for(let[o,s]of Object.entries(t))Zt(o,s)&&(e[o]=s,n[o]=s);"colorScheme"in n&&fo(n.colorScheme),tr(e);let r=Se();return Yt(r),or(n),r}function rr(){return vt({...er})}function uo(){let t=Qt();if(Zt("colorScheme",t.colorScheme))return!1;let e=nr();return e?(t.colorScheme=e,tr(t),!0):!1}var mo=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function et(t=Se()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:mo("(prefers-color-scheme: dark)")?"dark":"light"}function mt(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function Yt(t=Se(),e=globalThis.document?.documentElement){e&&(mt(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),mt(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),mt(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),mt(e,"data-es-motion",t.motion==="system"?null:t.motion))}function or(t){try{globalThis.dispatchEvent?.(new CustomEvent(Kt,{detail:{...t}}))}catch{}}var Xn=!1;function sr(){uo(),Yt(),!(Xn||typeof globalThis.addEventListener!="function")&&(Xn=!0,globalThis.addEventListener("storage",t=>{t.key!==Jt&&t.key!==gt&&t.key!==null||(Yt(),or(Se()))}))}function ar(t){let e=()=>t(Se());return globalThis.addEventListener?.(Kt,e),()=>globalThis.removeEventListener?.(Kt,e)}var go="mtilt:first-sounds:seen",ir="mtilt:first-sounds:nudge-closed",bo=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,lr=()=>{try{return globalThis.localStorage??null}catch{return null}};function vo(t,e=lr()){if(!t||!/^https?:$/.test(t.protocol)||!bo.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(go)||e?.getItem(ir))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function cr(t,{location:e=globalThis.location,store:n=lr()}={}){let r=vo(e,n);if(!r||!t||!globalThis.document)return null;let o=document.createElement("span");o.className="es-first-run",o.style.cssText="display:inline-flex;align-items:center;gap:2px";let s=document.createElement("a");s.className="es-btn es-small",s.href=r,s.textContent="New here? First sounds",s.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let i=document.createElement("button");return i.type="button",i.className="es-btn es-small",i.textContent="\xD7",i.setAttribute("aria-label","Hide the First sounds link"),i.addEventListener("click",()=>{try{n?.setItem(ir,new Date().toISOString().slice(0,10))}catch{}o.remove()}),o.append(s,i),t.appendChild(o),o}var xo={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},dr={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},yo=0,pr='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',wo='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function W(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function hr({label:t,kind:e,ports:n,selectedId:r,sysex:o,noneOption:s,onSelect:i}){let l=n.some(f=>f.id===r),a=n.length>0&&(s?l:!0),d=W("div","es-device-select");d.dataset.state=n.length?a?"connected":"available":"empty";let h=W("div","es-device-select-head");h.append(W("span","es-device-icon",pr),Object.assign(W("span","es-device-name"),{textContent:t}));let g=W("span","es-device-status");if(g.append(W("span","es-device-led")),g.append(document.createTextNode(n.length&&a?o?"Connected \xB7 SysEx":"Connected":"None")),h.append(g),d.append(h),n.length){let f=W("select","es-control");f.setAttribute("aria-label",t);let m=(c,p)=>Object.assign(document.createElement("option"),{textContent:c,value:p});s&&f.append(m(s,""));for(let c of n)f.append(m(c.name,c.id));f.value=l?r:"",f.addEventListener("change",()=>i?.(f.value||null)),d.append(f)}else d.append(W("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return d}function ko(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,o=W("div","pop-anchor es-display"),s=W("button","es-btn es-small es-display-toggle");s.id="display-toggle",s.type="button",s.setAttribute("aria-expanded","false"),s.setAttribute("aria-controls",r),s.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let i=W("div","es-popover es-prefs");i.id=r,i.hidden=!0,i.setAttribute("role","group"),i.setAttribute("aria-labelledby",`${r}-title`);let l=W("div","pop-head"),a=W("span","es-eyebrow es-prefs-title");a.id=`${r}-title`,a.textContent="Display and play",l.append(a),i.append(l);let d={};for(let[v,S]of Object.entries(Xe)){let C=xo[v],z=W("fieldset","es-prefs-field"),P=W("legend","es-prefs-legend");P.textContent=C.legend,z.append(P);let N=W("div","es-prefs-choices");d[v]={};for(let I of S){let F=W("label","es-prefs-choice"),B=W("input");B.type="radio",B.name=`es-pref-${v}-${t}`,B.value=I,B.addEventListener("change",()=>{B.checked&&(vt({[v]:I}),m(),v==="colorScheme"&&e?.(et()),v==="spacing"&&n?.(I))});let ne=W("span","es-prefs-choice-text");ne.textContent=C[I],F.append(B,ne),N.append(F),d[v][I]={input:B,text:ne}}if(z.append(N),dr[v]){let I=W("p","es-prefs-hint");I.id=`${r}-${v}-hint`,I.textContent=dr[v],z.setAttribute("aria-describedby",I.id),z.append(I)}i.append(z)}let h=W("div","es-prefs-foot"),g=W("p","es-prefs-note");g.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let f=W("button","es-btn es-small es-prefs-reset");f.type="button",f.textContent="Reset to System",f.addEventListener("click",()=>{let v=Se(),S=rr();m(),v.colorScheme!==S.colorScheme&&e?.(et()),v.spacing!==S.spacing&&n?.(S.spacing)}),h.append(g,f),i.append(h),o.append(s,i);function m(){let v=Se();for(let[C,z]of Object.entries(d))for(let[P,{input:N}]of Object.entries(z))N.checked=v[C]===P;let S=d.colorScheme.system.text;S.textContent=`System (${et({...v,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function c(){i.style.left="0",i.style.right="auto";let v=i.getBoundingClientRect?.(),S=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!v||!S||!v.width)return;let C=8,z=0;v.right>S-C&&(z=S-C-v.right),v.left+z<C&&(z=C-v.left),z&&(i.style.left=`${z}px`)}function p(){m(),i.hidden=!1,s.setAttribute("aria-expanded","true"),c()}function x({focus:v=!0}={}){i.hidden||(i.hidden=!0,s.setAttribute("aria-expanded","false"),v&&s.focus())}s.addEventListener("click",()=>i.hidden?p():x({focus:!1})),o.addEventListener("focusout",v=>{!i.hidden&&v.relatedTarget&&!o.contains(v.relatedTarget)&&x({focus:!1})});let w=ar(()=>m()),A=()=>{i.hidden||c()};return globalThis.addEventListener?.("resize",A),m(),{anchor:o,isOpen:()=>!i.hidden,open:p,close:x,sync:m,destroy(){w(),globalThis.removeEventListener?.("resize",A)}}}function fr(t,e={}){let n={...e},r=++yo,o=W("div","es-cluster");o.setAttribute("role","group"),o.setAttribute("aria-label","Global controls"),t.appendChild(o),cr(t);let s=null,i=()=>{s?.remove(),s=null},l=ko(r,{onColorScheme:f=>n.onThemeChange?.(f),onSpacing:f=>a(f)});o.append(l.anchor);function a(f,m=!1){let c=n.densityTarget;c&&(f==="compact"?c.classList.add("es-dense"):m||c.classList.remove("es-dense"))}a(Se().spacing,!0);let d=f=>{s&&!o.contains(f.target)&&i(),l.isOpen()&&!l.anchor.contains(f.target)&&l.close({focus:!1})},h=f=>{if(f.key==="Escape"&&(i(),l.isOpen())){let m=l.anchor.contains(globalThis.document?.activeElement);l.close({focus:m})}};document.addEventListener("mousedown",d,!0),document.addEventListener("keydown",h);function g(){i();for(let f of[...o.children])f!==l.anchor&&f.remove();if(n.midi){let f=n.midi,m=f.inputs??null,c=f.outputs??null,p=(m?.length??0)+(c?.length??0),x=f.native?"connected":f.unavailable?"unavailable":p>0?"connected":"none",w=W("div","pop-anchor"),A=W("button","es-btn es-small midi-chip");A.id="midi-chip",A.dataset.state=x,A.title="MIDI devices",A.setAttribute("aria-haspopup","dialog"),A.setAttribute("aria-expanded","false"),A.innerHTML=`<span class="midi-led"></span>${pr}${f.native?"MIDI \xB7 native":f.unavailable?"No Web MIDI":`MIDI \xB7 ${p}`}`,A.addEventListener("click",()=>{if(s){i(),A.setAttribute("aria-expanded","false");return}s=W("div","es-popover"),s.setAttribute("role","dialog"),s.setAttribute("aria-label","MIDI devices");let v=W("div","pop-head");v.append(W("span","es-eyebrow","MIDI Devices")),f.badge&&v.append(W("span","feat-badge standalone",f.badge)),s.append(v);let S=W("div","es-device-bar");if(f.native)S.append(W("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(f.unavailable){let z=W("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");z.style.borderColor="var(--es-danger)",S.append(z)}else m&&S.append(hr({label:"MIDI In",kind:"in",ports:m,selectedId:f.selectedInId,sysex:f.sysex,onSelect:f.onSelectIn})),c&&S.append(hr({label:"MIDI Out",kind:"out",ports:c,selectedId:f.selectedOutId,sysex:f.sysex,noneOption:f.noneOption,onSelect:f.onSelectOut}));s.append(S),w.append(s);let C=s.getBoundingClientRect?.();C&&C.left<8&&(s.style.right="auto",s.style.left="0"),A.setAttribute("aria-expanded","true")}),w.append(A),o.append(w)}if(n.library){let f=W("button","es-btn es-small");f.id="library-toggle",f.title="Your saved things",f.setAttribute("aria-haspopup","dialog"),f.innerHTML=`${wo}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,f.addEventListener("click",()=>n.library.onToggle?.()),o.append(f)}if(n.build){let f=W("span","es-btn es-small es-build-chip");f.id="build-chip",f.title="Build id",f.setAttribute("aria-label",`Build ${n.build}`),f.style.cursor="default",f.style.pointerEvents="none",f.style.opacity="0.75",f.textContent=n.build,o.append(f)}}return g(),{root:o,update(f={}){n={...n,...f},g()},destroy(){l.destroy(),document.removeEventListener("mousedown",d,!0),document.removeEventListener("keydown",h),o.remove()}}}function ur(){sr()}var Xt="mtilt:handoff:",xt="mtilt-handoff",Mo={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},So=3600*1e3,Fe=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function en(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function tn(t=globalThis){try{return t.localStorage??null}catch{return null}}function mr(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function Co(t){let e=atob(t),n=new Uint8Array(e.length);for(let r=0;r<e.length;r++)n[r]=e.charCodeAt(r);return n}function Ao(t=tn(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let r=t.key(n);if(!(!r||!r.startsWith(Xt)))try{e-(JSON.parse(t.getItem(r)).at??0)>So&&t.removeItem(r)}catch{t.removeItem(r)}}}function zo(t,e,{store:n=tn(),now:r=Date.now(),base:o=globalThis.location?.href}={}){let s=Fe[t];if(!s)return{ok:!1,reason:`There is no piece called ${t}.`};if(!s.reads.includes(e.kind))return{ok:!1,reason:`${s.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};Ao(n,r);let i=r.toString(36)+Math.random().toString(36).slice(2,7),l={v:1,id:i,to:t,at:r,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?l.b64=mr(e.bytes):l.text=e.text??"";try{n.setItem(Xt+i,JSON.stringify(l))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let a=o?new URL(`../${s.slug}/#handoff=${i}`,o).href:`../${s.slug}/#handoff=${i}`;return{ok:!0,id:i,url:a}}function nn(t,e,{saveFile:n,library:r=null,open:o=i=>globalThis.open?.(i,"_blank"),shell:s=en()}={}){let i=Fe[t];if(!i)return{ok:!1,text:`There is no piece called ${t}.`};if(s&&r)return To(t,e,r);if(s)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${i.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${i.name}.`};let l=zo(t,e);return l.ok?(!o(l.url)&&globalThis.location&&(globalThis.location.href=l.url),{ok:!0,id:l.id,url:l.url,text:`Opened a copy of ${e.name} in ${i.name} \xB7 the original stays here`}):{ok:!1,text:l.reason}}function gr(t,{store:e=tn(),loc:n=globalThis.location,history:r=globalThis.history}={}){let o=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!o||!e)return null;let s=Xt+o[1],i=null;try{i=JSON.parse(e.getItem(s))}catch{i=null}e.removeItem(s);try{r?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}return!i||i.to!==t?null:br(i)}function br(t){let e=t.b64!=null?Co(t.b64):new TextEncoder().encode(t.text??""),n={name:t.filename,type:t.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:t.from,fromName:Fe[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:n}}function $o(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function Io(t,e,{now:n=new Date,id:r=$o()}={}){let o={to:t,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?o.b64=mr(e.bytes):o.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:r,kind:Mo[e.kind]??"clip",format:xt,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:t,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${Fe[t]?.name??t}`],payload:o}}function Eo(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function To(t,e,n,r={}){let o=Fe[t];if(!o)return{ok:!1,text:`There is no piece called ${t}.`};if(!o.reads.includes(e.kind))return{ok:!1,text:`${o.name} can't read ${e.kind} yet.`};let s=Io(t,e,r),i=Eo(s),l;try{l=await n.save(i,JSON.stringify(s,null,1))}catch(a){l={ok:!1,error:a.message}}return l?.ok?{ok:!0,kept:!0,id:s.id,file:i,text:`Kept ${e.name} in the library for ${o.name} \xB7 ${o.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${l?.error??"no answer"}`}}async function Lo(t,e){return((await e.list({formats:[xt]}))?.items??[]).filter(r=>r.format===xt&&r.facets?.handoffTo===t&&!r.facets?.handoffTaken)}async function Oo(t,e){let n=await e.load(t.file);if(!n||n.error||!n.text)throw new Error(n?.error||"it is no longer in the library");let r=JSON.parse(n.text);if(r.format!==xt||!r.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[r.id],facets:{handoffTaken:!0}})}catch{}return br(r.payload)}async function vr(t,{library:e,frame:n,take:r}){if(!e||!n)return[];let o;try{o=await Lo(t,e)}catch{return[]}if(!o.length)return o;let s=o[0],i=o.length-1,l=Fe[s.facets?.handoffFrom]?.name??s.facets?.handoffFrom??"Another piece",a=Fe[t]?.name??t;return n.confirm(`${l} left ${s.title} for ${a} in the library${i?` \xB7 ${i} more waiting`:""}`,[{label:"Open it",run:async()=>{try{r(await Oo(s,e))}catch(d){n.say(`Couldn't open ${s.title}: ${d.message}`)}}},{label:"Not now",run:()=>{}}]),o}function xr(t){if(typeof t!="string")return"unknown";let e=t.trimStart();if(!e.startsWith("{"))return"unknown";try{let n=JSON.parse(e);return n?.format==="fieldwork-study"||n?.kind==="fieldwork-study"||n?.study&&n?.notes?"fieldwork-study":n?.format==="menagerie-preset"||n?.engine&&n?.params?"menagerie-preset":n?.format?String(n.format):"json"}catch{return"unknown"}}var Fo=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"}}),Do={play:"Play",study:"Study"},Po=`
.mtf { --mtf-accent: var(--es-accent); min-height: 100vh; display: flex; flex-direction: column; background: var(--es-bg); color: var(--es-fg);
  font-family: var(--es-font-sans, system-ui, sans-serif); }
.mtf[data-app="trace"] { --es-accent: #7d5c0f; --es-accent-fg: #fff; }
.mtf[data-app="fieldwork"] { --es-accent: #1d6a4d; --es-accent-fg: #fff; }
.mtf[data-app="practice"] { --es-accent: #6a3f8e; --es-accent-fg: #fff; }
.mtf[data-app="menagerie"] { --es-accent: #5a3cc4; --es-accent-fg: #fff; }
.mtf[data-app="lab"] { --es-accent: #9a5413; --es-accent-fg: #fff; }
.mtf[data-app="swoop"] { --es-accent: #a8432e; --es-accent-fg: #fff; }
:root[data-theme="dark"] .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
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
`;function H(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function Bo(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=Qn+`
`+Po,t.head.appendChild(e)}function yr(t={}){let e=globalThis.document,n={...Fo[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...jo(t,["name","kind","side"])},r=t.shell??en();Bo(e);try{ur()}catch{}let o=H("div","mtf es-app");o.dataset.app=t.app,o.dataset.side=n.side,o.dataset.context=r?"shell":"site";let s=H("header","mtf-head es-shellbar"),i=H("div","brand"),l=H("span","mtf-icon");l.setAttribute("aria-hidden","true"),l.innerHTML=Zn[n.icon]??"";let a=H("div"),d=H("h1","nm",n.name);d.style.margin="0",a.append(d,H("div","k",[n.kind,Do[n.side]].filter(Boolean).join(" \xB7 "))),i.append(l,a);let h=H("div","mtf-current");h.setAttribute("aria-label","Now open");let g=H("span","mtf-cur-label"),f=H("span","mtf-dot");f.hidden=!0,f.title="Changed since you chose it",f.setAttribute("role","img"),f.setAttribute("aria-label","changed");let m=H("span","mtf-cur-detail");h.append(g,f,m);let c=H("div","mtf-slot"),p=H("div","mtf-cont");p.hidden=!0;let x=H("button","es-btn","Continue with\u2026");x.type="button",x.setAttribute("aria-haspopup","true"),x.setAttribute("aria-expanded","false");let w=H("div","mtf-menu");w.hidden=!0,w.setAttribute("role","group"),w.setAttribute("aria-label","Continue with another piece");let A=`mtf-menu-${t.app}`;w.id=A,x.setAttribute("aria-controls",A),p.append(x,w);let v=H("div","mtf-cluster");s.append(i,h,c,p,v);let S=H("div","mtf-status");S.setAttribute("role","group"),S.setAttribute("aria-label","Where sound and time come from");let C=H("main","mtf-body");C.id="mtf-body";let z=H("footer","mtf-foot"),P=H("p","mtf-msg");P.setAttribute("role","status"),P.setAttribute("aria-live","polite"),P.dataset.idle=t.idle??"";let N=H("div","mtf-actions");if(z.append(P,N),o.append(s,S,C,z),t.content)C.append(t.content);else for(let L of[...e.body.childNodes])L.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(L.tagName)||C.append(L);e.body.prepend(o);for(let L of C.querySelectorAll("h1"))L.closest(".mtf-keep-h1")||(L.setAttribute("role","heading"),L.setAttribute("aria-level","2"));let I=null;try{I=fr(v,{midi:t.midi??null,library:t.library??null,densityTarget:o})}catch{}let F=[],B=L=>{w.hidden=!0,x.setAttribute("aria-expanded","false"),L&&x.focus()};x.addEventListener("click",()=>{if(!w.hidden)return B(!1);ne(),w.hidden=!1,x.setAttribute("aria-expanded","true"),w.querySelector("button:not(:disabled)")?.focus()}),w.addEventListener("keydown",L=>{let D=[...w.querySelectorAll("button:not(:disabled)")],k=D.indexOf(e.activeElement);L.key==="Escape"?(L.preventDefault(),B(!0)):L.key==="ArrowDown"?(L.preventDefault(),D[(k+1)%D.length]?.focus()):L.key==="ArrowUp"&&(L.preventDefault(),D[(k-1+D.length)%D.length]?.focus())}),e.addEventListener("mousedown",L=>{!w.hidden&&!p.contains(L.target)&&B(!1)},!0);function ne(){w.replaceChildren();for(let L of F){let D=typeof L.unavailable=="function"?L.unavailable():L.unavailable,k=H("button","es-btn");k.type="button";let T=r&&L.shellLabel?L.shellLabel:L.label;k.append(H("span",null,T));let O=D||(r?L.shellNote??L.note:L.note);O&&k.append(H("small",null,O)),k.disabled=!!D,k.addEventListener("click",async()=>{B(!0);try{let R=await L.run();R?.text&&Z.confirm(R.text)}catch(R){Z.say(R?.message||String(R))}}),w.append(k)}}let Q=-60,j=null,K=L=>L<=Q?"silent":`${L<-.5?"\u2212":""}${Math.abs(Math.round(L))} dB`;function _(){if(!j)return;let L=S.querySelector(".it[data-key=input]");L?L.after(j):S.prepend(j)}let Z={root:o,head:s,slot:c,body:C,status:S,foot:z,shell:r,cluster:I,setCurrent({label:L="",detail:D="",changed:k=!1}={}){g.textContent=L,m.textContent=D,f.hidden=!k},setStatus(L={}){S.replaceChildren();for(let[D,k]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let T=L[D];if(T==null||T==="")continue;let O=typeof T=="string"?{text:T}:T,R=H(O.open?"button":"span","it");if(O.open&&(R.type="button",R.addEventListener("click",O.open)),O.on!=null){let q=H("span","led"+(O.on?" on":""));q.setAttribute("aria-hidden","true"),R.append(q)}(k||O.word)&&R.append(H("b",null,O.word??k)),R.append(H("span",null,O.text)),R.dataset.key=D,S.append(R)}_()},setLevel(L){if(L==null){j?.remove(),j=null;return}if(!j){j=H("span","it mtf-level"),j.setAttribute("role","meter"),j.setAttribute("aria-label","Input level"),j.setAttribute("aria-valuemin",String(Q)),j.setAttribute("aria-valuemax","0");let q=H("span","bar");q.setAttribute("aria-hidden","true"),q.append(H("span","rms"),H("span","pk")),j.append(H("b",null,"Level"),q,H("span","v")),_()}let D=Number.isFinite(L.peak)?Math.min(0,L.peak):Q,k=Number.isFinite(L.rms)?Math.min(D,L.rms):D,T=q=>`${Math.max(0,q-Q)/-Q*100}%`;j.querySelector(".rms").style.width=T(k),j.querySelector(".pk").style.left=T(D);let O=D>-.1;j.classList.toggle("clip",O);let R=O?"0 dB, clip":K(D);j.querySelector(".v").textContent=R,j.setAttribute("aria-valuenow",String(Math.max(Q,Math.round(D)))),j.setAttribute("aria-valuetext",D<=Q?"silent":`peak ${R}`)},setContinue(L=[]){F=L,p.hidden=!L.length,w.hidden||ne()},say(L){N.replaceChildren(),P.textContent="",P.textContent=L??""},confirm(L,D=[]){Z.say(L);for(let k of D){let T=H("button","es-btn es-small",k.label);T.type="button",T.addEventListener("click",()=>{k.run(),k.once!==!1&&T.remove()}),N.append(T)}},arrival(L,D=[]){C.querySelector(".mtf-arrival")?.remove();let k=H("div","mtf-arrival");k.setAttribute("role","region"),k.setAttribute("aria-label","What arrived"),k.append(H("p",null,L));for(let O of D){let R=H("button","es-btn es-small",O.label);R.type="button",R.addEventListener("click",()=>{O.run?.(),O.close!==!1&&k.remove()}),k.append(R)}let T=H("button","es-btn es-small","Close");return T.type="button",T.addEventListener("click",()=>k.remove()),k.append(T),C.prepend(k),k}};return Z}function jo(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}var Ko=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],Yo=["C","C sharp","D","E flat","E","F","F sharp","G","A flat","A","B flat","B"],Ne=t=>Ko[(Math.round(t)%12+12)%12]+(Math.floor(Math.round(t)/12)-1);function Jo(t,{legato:e=!1}={}){let n=t.range.low,r=t.range.high,o=Math.max(n,Math.min(r-7,je(t).note)),s=e&&t.kind==="sustained",i=[],l=.05;for(let[a,d]of[0,2,4,5,7,4,2].entries()){let h=Math.min(r,o+d);i.push({t:l,end:l+(s?.38:.34),n:h,vel:70+d*4,...s?{legato:a>0}:{}}),l+=.36}return i.push({t:l,end:l+1.4,n:o,vel:96,...s?{legato:!0}:{}}),i}var Ar=4e3,Qo={legato:!0};function Zo(t){let e=[];for(let n of t){n.legato!==void 0&&e.push({t:n.t-.001,midi:[176,68,n.legato?127:0]}),n.press||e.push({t:n.t-.001,midi:[176,11,127]}),e.push({t:n.t,midi:[144,Math.round(n.n),n.vel??100]}),e.push({t:n.end,midi:[128,Math.round(n.n),0]});for(let r of n.press??[])e.push({t:n.t+r.t,midi:[176,11,Math.round(r.v*127)]})}return e.sort((n,r)=>n.t-r.t)}var hn=t=>t===0?"as heard":`${t>0?"+":"\u2212"}${Math.abs(t).toFixed(2)}`;function zr(t){let e=u=>document.getElementById(u),n=yr({app:"fieldwork",idle:"Choose a study, then Hear a phrase or play the keys."}),r=n.shell;n.slot.append(...e("studySlot").childNodes),e("studySlot").remove();let o=u=>n.say(u),s=u=>{e("status").textContent=u,o(u)},i=null,l=null,a=null,d=[],h=[],g=null,f=null,m=null,c=null,p=null,x=!1,w=null,A=[],v=(u,b,y)=>t.save(u,b,y);async function S(){return i?(i.state==="suspended"&&await i.resume(),i):(i=new AudioContext,l||(l=await t.makeVoice(i),z()),i)}async function C(){return l?(i?.state==="suspended"&&await i.resume(),l):(t.voiceNeedsContext===!1?(l=await t.makeVoice(null),z()):await S(),l)}function z(){if(l){a&&l.post({study:a});for(let[u,b]of Object.entries(De()))b&&l.post({control:[u,b]});e("legato").checked&&l.post({legato:!0}),e("useShape").checked||l.post({useShape:!1})}}let P=u=>l?.post({midi:u});async function N(u){await C(),l.post({stop:!0}),l.post({schedule:Zo(u)})}function I(){l?.post({stop:!0});try{w?.stop()}catch{}w=null}let F=()=>(a?.name??"study").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"study",B=()=>a?`${a.heard.notes} notes \xB7 ${Ne(a.range.low)}\u2013${Ne(a.range.high)}`:"";function ne(){if(!a){n.setCurrent({label:"No study open",detail:"",changed:!1});return}n.setCurrent({label:a.name,detail:B(),changed:x})}function Q(u=!0){x=u,ne()}function j(u=null){if(r){n.setStatus({input:"Host MIDI",output:"Host audio"});return}let b=u??{sample:"Sample study",file:"Study file",audio:`Audio file${d.length===1?"":"s"}`,probe:"Probe recording",handoff:"From another piece"}[p]??"Computer keys";n.setStatus({input:c&&!u?`${b} \xB7 MIDI in`:b,output:"This browser"})}function K(u,b,y){v(u,y,b)}n.setContinue([{label:"Play this study in Menagerie",note:"A copy opens there as a study sound; this study stays here",shellLabel:t.handoffs?"Keep this study for Menagerie":"Export this study for Menagerie\u2026",shellNote:t.handoffs?"Kept in the suite library; Menagerie offers it when it next opens":"Saves a study file to open in Menagerie",unavailable:()=>a?null:"Open or learn a study first",run:()=>nn("menagerie",{from:"fieldwork",kind:"fieldwork-study",name:a.name,detail:`${B()} \xB7 ${a.route==="open"?"open":"private"}`,filename:`${F()}.study.json`,mime:"application/json",text:JSON.stringify(nt())},{saveFile:K,library:t.handoffs??null})},{label:"Make sounds from this study in the Lab",note:"A copy opens there: match it on Menagerie's engines, breed from it",shellLabel:t.handoffs?"Keep this study for the Lab":"Export this study for the Lab\u2026",shellNote:t.handoffs?"Kept in the suite library; the Lab offers it when it next opens":"Saves a study file to open in the Lab",unavailable:()=>a?null:"Open or learn a study first",run:()=>nn("lab",{from:"fieldwork",kind:"fieldwork-study",name:a.name,detail:`${B()} \xB7 ${a.route==="open"?"open":"private"}`,filename:`${F()}.study.json`,mime:"application/json",text:JSON.stringify(nt())},{saveFile:K,library:t.handoffs??null})},{label:"Export the study",note:"A .study.json file, with its route",shellLabel:"Export the study\u2026",unavailable:()=>a?null:"Open or learn a study first",run:()=>gn()}]);function _(u,b,y){let M=A.find(E=>E.study===u);M||(M={id:`s${A.length+1}-${Date.now().toString(36)}`,study:u,label:b??u.name,kind:y},A.push(M)),Z(M.id)}function Z(u){let b=e("studyPick");b.replaceChildren(...A.map(y=>Object.assign(document.createElement("option"),{value:y.id,textContent:y.label}))),A.length||b.append(Object.assign(document.createElement("option"),{value:"",textContent:"None open"})),u&&(b.value=u)}e("studyPick").onchange=()=>{let u=A.find(b=>b.id===e("studyPick").value);!u||u.study===a||(a&&(a.controls=De()),$(u.study,{kind:u.kind??"file"}),o(`Opened ${u.study.name}: ${B()}.`))},e("openStudyBtn").onclick=()=>e("studyFile").click(),e("studyFile").addEventListener("change",async u=>{let b=u.target.files[0];b&&L(b,await b.text()),u.target.value=""});async function L(u,b){let y=xr(b);if(y==="fieldwork-study")try{let M=JSON.parse(b);return await G(M.envelope?M.payload:M)}catch(M){return o(`${u.name} didn't open: ${M.message}`),!1}return y==="menagerie-preset"?(n.confirm(`${u.name} is a Menagerie sound, not a study \xB7 nothing changed \xB7 the Lab breeds from sounds`),!1):(o(`${u.name} isn't a Fieldwork study (it reads as ${y==="unknown"?"something else":y}) \xB7 nothing changed.`),!1)}let D=e("drop");D.addEventListener("dragover",u=>{u.preventDefault(),D.classList.add("over")}),D.addEventListener("dragleave",()=>D.classList.remove("over")),D.addEventListener("drop",u=>{u.preventDefault(),D.classList.remove("over"),R([...u.dataTransfer.files])}),e("files").addEventListener("change",u=>R([...u.target.files]));function k(){let u=e("sourceUrl").value.trim()||null;return{licence:e("licence").value,source:{name:e("sourceName").value.trim()||null,url:u},instrument:e("instrument").value.trim()||null}}function T(){let u=k(),{route:b}=ut({kind:"audio",title:"a recording",licence:u.licence,source:u.source,about:{description:u.instrument??"a recording"}});O(e("declaredRoute"),b)}for(let u of["licence","sourceName","sourceUrl","instrument"])e(u).addEventListener("input",T),e(u).addEventListener("change",T);function O(u,b){u.textContent=b??"none",u.className=`route ${b??""}`.trim()}async function R(u){if(!u.length)return;let b=await S();s(`Listening to ${u.length} file${u.length===1?"":"s"}\u2026`),await new Promise(M=>setTimeout(M,20));let y=k();d=[],h=[],g=null,f=null;for(let M of u)try{let E=await M.arrayBuffer(),V=await b.decodeAudioData(E.slice(0)),Y=q(V),X={...Yn(M.name),...y.instrument?{instrument:y.instrument}:{},description:M.name},ee={kind:"audio",title:M.name,licence:y.licence,source:y.source,about:X,bytes:M.size,mediaType:M.type||null,gathered:{by:"fieldwork page"}},{route:ie,reasons:be}=ut(ee),pe=ft({...ee,route:ie,sha256:await de(E)});be.length&&(pe.about.privateBecause=be),h.push(pe),d.push(lt(Y,V.sampleRate,{id:pe.id,title:M.name,licence:pe.licence,route:ie,...X}))}catch(E){s(`Couldn't read ${M.name}: ${E.message}`)}p="audio",me(u[0].name.replace(/\.[^.]+$/,""))}function q(u){let b=u.length,y=new Float32Array(b);for(let M=0;M<u.numberOfChannels;M++){let E=u.getChannelData(M);for(let V=0;V<b;V++)y[V]+=E[V]/u.numberOfChannels}return y}async function de(u){let b=await crypto.subtle.digest("SHA-256",u);return[...new Uint8Array(b)].map(y=>y.toString(16).padStart(2,"0")).join("")}function me(u){let b;try{b=Be(d,{name:u})}catch(E){s(E.message);return}let y=h.length>0&&h.every(E=>E.route==="open");b.route=y?"open":"private",b.licence=y?"CC0-1.0":"NOASSERTION",b.localOnly=!y,b.clair=Gt(b),b.words=Wt(b),b.ratings=[],m=d.find(E=>!E.meta.articulation||E.meta.articulation==="note")??d[0];let M=ge(m);M.length&&(b.check=Un(m.samples,Ht(b,M,{sampleRate:m.sampleRate,tail:.5}),m.sampleRate)),$(b,{kind:p,keepSources:!0}),Q(!0),s(`Learned ${b.name} from ${b.heard.notes} note${b.heard.notes===1?"":"s"}. Teaching the shape model\u2026`),setTimeout(()=>{if(a===b)try{Rn(b,d),b.zones.length>=3&&(b.shape.fillIn=jn(d,{epochs:20})),l?.post({study:b}),tt(),s(`Learned ${b.name} from ${b.heard.notes} note${b.heard.notes===1?"":"s"}, with a shape model.`)}catch(E){s(`Learned ${b.name}; no shape model (${E.message}).`)}},50)}let ge=u=>u.notes.filter(b=>b.pitch!==null).map(b=>({t:b.t0,end:b.t1,n:b.pitch,vel:u.meta.velocity??100}));function $(u,{kind:b="file",keepSources:y=!1}={}){a=u,y||(d=[],h=[],g=null,m=null),a.ratings??=[],a.words??=Wt(a),a.clair??=Gt(a),p=b,$t(a.controls??{},{toVoice:!1}),l?.post({study:a});for(let[M,E]of Object.entries(De()))l?.post({control:[M,E]});_(a,b==="sample"?`${a.name} (sample)`:a.name,b),x=!1,tt()}async function G(u,{kind:b="file"}={}){return u?.format!=="fieldwork-study"?(o("That file isn't a Fieldwork study \xB7 nothing changed."),!1):($(u,{kind:b}),t.voiceNeedsContext===!1&&await C(),o(`Opened ${a.name}: ${B()}. Hear a phrase, or play the keys.`),!0)}async function re(){let u=await G(await t.sampleStudy(),{kind:"sample"});return u&&$t({...a.controls??{},...Qo},{toVoice:!0}),u}e("sample").onclick=()=>re();let ae=[],Ie=null;function Mt(){clearTimeout(Ie),Ie=null,e("startOver").textContent="Start over",e("startOver").classList.remove("armed")}e("startOver").onclick=()=>{if(!a){ae=[],o("Nothing to clear: bring a sound to start.");return}if(!Ie){e("startOver").textContent="Press again to start over",e("startOver").classList.add("armed"),Ie=setTimeout(()=>{Mt(),o("Start over cancelled: nothing was cleared.")},Ar),o(`Press Start over again within ${Ar/1e3} seconds to clear ${a.name}${x?" and its changes not kept":""}.`);return}Mt();let u=a.name,b=x,y=A.findIndex(M=>M.study===a);y>=0&&A.splice(y,1),l?.post({stop:!0}),a=null,d=[],h=[],g=null,m=null,ae=[],x=!1,Z(),tt(),n.confirm(`Cleared ${u}${b?", with changes not kept":""} \xB7 bring a sound, or open the sample study, to start again`,[{label:"Open the sample study",run:()=>re()}])},e("startOver").addEventListener("blur",()=>{Ie&&Mt()});function tt(){let u=!!a;for(let X of["hearPhrase","hearDemo","hearClair","saveStudy"])e(X).disabled=!u;if(e("saveEntries").disabled=!h.length,ne(),j(),!u){e("summary").textContent="No study open. Open the sample study, open a study file, or bring a sound.";for(let X of["hearSource","hearStudy","noSource"])e(X).hidden=!0;O(e("sourceRoute"),null),e("sourceLine").textContent="",e("check").textContent="",e("credits").textContent="",O(e("route"),null),e("routeWhy").textContent="",e("travels").textContent="",e("words").replaceChildren(),e("explore").hidden=!0,e("rateClose").hidden=!0,e("saveProbe").hidden=!0;for(let X of["rateClose","rateSound"])e(X).querySelectorAll("button").forEach(ee=>ee.remove());return}e("summary").textContent=`${a.name}: a ${a.kind} sound, learned from ${a.heard.notes} notes (${Ne(a.range.low)} to ${Ne(a.range.high)}).`;let b=!!m;e("hearSource").hidden=!b,e("hearStudy").hidden=!b,e("noSource").hidden=b,e("rateClose").hidden=!b;let y=a.learnedFrom??[],M=[...new Set(y.map(X=>X.title??X.id))];O(e("sourceRoute"),a.route==="open"?"open":"private"),e("sourceLine").textContent=b?`${d.length} recording${d.length===1?"":"s"} here`:M.length?`learned from ${M.slice(0,2).join(", ")}${M.length>2?` and ${M.length-2} more`:""}`:"",e("credits").textContent=a.credits?.length?`Credit: ${a.credits.join("; ")}`:"",e("check").textContent=a.check?`Listening check: ${a.check.score}/100`:"",e("check").title=a.check?`Colour off by ${a.check.colour} dB on average, level by ${a.check.envelope} dB.`:"";let E=e("words");E.replaceChildren();for(let X of a.words){let ee=document.createElement("p");ee.innerHTML='<b></b>: <span></span> <span></span><br><span class="try"></span>',ee.children[0].textContent=X.about,ee.children[1].textContent=X.heard,ee.children[2].textContent=X.lesson,ee.querySelector(".try").textContent=`Try it: ${X.tryIt}`,E.append(ee)}$r(),pn("rateClose","fit"),pn("rateSound","sound");let V=a.route==="open";O(e("route"),V?"open":"private");let Y=h.flatMap(X=>X.about?.privateBecause??[]);e("routeWhy").textContent=V?"Every source is public domain or CC0, with its source named: what was learned may be shared.":Y.length?`Because ${[...new Set(Y)].slice(0,2).join("; ")}.`:"It stays on this computer.",e("travels").textContent=`What travels: the study (${a.zones?.length??0} zones${a.shape?", its shape model":""}, its words and Clair patch)${h.length?`; catalogue entries for ${h.length} recording${h.length===1?"":"s"}`:""}. Recordings stay where they are.`,e("saveProbe").hidden=!g}function $r(){let u=e("explore");if(u.hidden=!a.shape,a.shape){let b=e("exNote");b.min=String(a.range.low-12),b.max=String(a.range.high+12),b.value=String(je(a).note);let y=a.shape.fillIn;e("fillIn").textContent=y?.rows.length?`Tested on notes it never heard: the shape model's colour was ${y.model} dB off on average, the study's blend ${y.study} dB off.`:""}St()}for(let u of["exNote","exVel","exTime"])e(u).addEventListener("input",()=>St());e("useShape").addEventListener("change",async u=>{await C(),l.post({useShape:u.target.checked})});function St(){let u=e("harmonics"),b=null;try{b=u.getContext?.("2d")??null}catch{b=null}if(!b||!a)return;let y=u.width,M=u.height;b.clearRect(0,0,y,M);let E=getComputedStyle(u),V=getComputedStyle(document.body).color,Y=E.getPropertyValue("--es-accent").trim()||V,X=E.getPropertyValue("--es-dim-breath").trim()||V,ee=je(a),ie=`harmonics at ${Ne(ee.note)} (dB)`;if(a.shape){let U=Number(e("exNote").value),fe=Number(e("exVel").value),Le=Number(e("exTime").value);e("exNoteName").textContent=Ne(U),e("exVelVal").textContent=String(fe),e("exTimeVal").textContent=`${Le.toFixed(2)} s`;let st=Ye(a.shape,{pitch:U,velocity:fe,t:Le,loudness:0}),It=Math.max(...st.harm),vn=Rt(a,U),Nr=Math.max(...vn);ee={harm:Array.from(st.harm,He=>He-It),attackDelta:Array.from(vn,(He,Fr)=>He-Nr-(st.harm[Fr]-It)),noise:Array.from(st.noise,He=>He-It),noiseAttack:new Array(te.length).fill(-120)},ie=`${Ne(U)}, velocity ${fe}, ${Le.toFixed(2)} s in: the shape model (filled), the study's blend (outline)`}u.setAttribute("aria-label",`Harmonics and noise of ${a.name}: ${ie}`);let be=6,pe=-66,le=U=>M-18-(Math.max(pe,Math.min(be,U))-pe)/(be-pe)*(M-30),Te=40,J=y*.72/Te;b.font="11px system-ui",b.fillStyle=V,b.fillText(ie,4,12);for(let U=0;U<Te;U++){let fe=ee.harm[U];fe>-110&&(b.fillStyle=Y,b.fillRect(4+U*J,le(fe),J-2,M-18-le(fe)));let Le=fe+(ee.attackDelta[U]??0);fe>-110&&(b.strokeStyle=V,b.strokeRect(4+U*J,le(Le),J-2,1)),((U+1)%5===0||U===0)&&(b.fillStyle=V,b.fillText(String(U+1),4+U*J,M-4))}let he=y*.76,ve=te.length,Pe=y*.23/ve;b.fillStyle=V,b.fillText("noise per octave",he,12);for(let U=0;U<ve;U++){let fe=ee.noise[U],Le=ee.noiseAttack[U];fe>-110&&(b.fillStyle=X,b.fillRect(he+U*Pe,le(fe),Pe-2,M-18-le(fe))),Le>-110&&(b.strokeStyle=V,b.strokeRect(he+U*Pe,le(Le),Pe-2,1)),b.fillStyle=V,b.fillText(te[U]>=1e3?`${te[U]/1e3}k`:String(te[U]),he+U*Pe,M-4)}}function pn(u,b){let y=e(u);y.querySelectorAll("button").forEach(E=>E.remove());let M=a.ratings.find(E=>E.on===b)?.value??0;for(let E=1;E<=5;E++){let V=document.createElement("button");V.className="es-btn es-small",V.textContent="\u2605".repeat(E),V.setAttribute("aria-label",`${E} of 5`),V.setAttribute("aria-pressed",String(E===M)),V.onclick=()=>{a.ratings=a.ratings.filter(Y=>Y.on!==b),a.ratings.push({on:b,value:E,by:"you",at:new Date().toISOString()}),h=h.map(Y=>Kn(Y,b==="fit"?"labels":"sound",E)),y.querySelectorAll("button").forEach((Y,X)=>Y.setAttribute("aria-pressed",String(X+1===E))),Q(!0)},y.append(V)}}async function fn(u,b){let y=await S(),M=y.createBuffer(1,u.length,b);M.copyToChannel(u,0);try{w?.stop()}catch{}let E=y.createBufferSource();E.buffer=M,E.connect(y.destination),E.start(),w=E}e("hearPhrase").onclick=async()=>{if(!a)return;let u=e("legato").checked&&a.kind==="sustained";await N(Jo(a,{legato:u})),o(`Playing a ${u?"slurred ":""}phrase on ${a.name}.`)};let un=async()=>{a&&(await N(Ut(a)),o(`Playing ${a.name}'s articulations: soft to loud, slurred, staccato, a swell, a long note.`))};e("hearDemo").onclick=un,e("noSourceDemo").onclick=un,e("stopAll").onclick=()=>{I(),o("Stopped.")},e("hearSource").onclick=()=>m&&fn(m.samples,m.sampleRate),e("hearStudy").onclick=()=>{if(!m)return;let u=ge(m);fn(Ht(a,u,{sampleRate:m.sampleRate,controls:De()}),m.sampleRate)},e("hearClair").onclick=async()=>{if(!a)return;let u=await S(),{playClair:b}=await Promise.resolve().then(()=>(Cr(),Sr)),y=Ut(a).map(({t:M,end:E,n:V,vel:Y})=>({t:M,end:E,n:V,vel:Y}));b(u,y,{patch:a.clair})};function Ir(){let u=e("keys");u.replaceChildren();for(let b=48;b<=72;b++){let y=document.createElement("button"),M=[1,3,6,8,10].includes(b%12);y.type="button",y.className=M?"black":"",y.dataset.n=String(b),y.setAttribute("aria-label",`${Yo[b%12]} ${Math.floor(b/12)-1}`),b%12===0&&(y.textContent=Ne(b));let E=async()=>{!a||y.classList.contains("down")||(y.classList.add("down"),await C(),P([144,b,100]))},V=()=>{y.classList.contains("down")&&(y.classList.remove("down"),P([128,b,0]))};y.onpointerdown=Y=>{try{y.setPointerCapture?.(Y?.pointerId)}catch{}return E()},y.onpointerup=V,y.onpointercancel=V,y.onkeydown=Y=>{(Y.key===" "||Y.key==="Enter")&&!Y.repeat&&(Y.preventDefault(),E())},y.onkeyup=Y=>{(Y.key===" "||Y.key==="Enter")&&V()},y.onblur=V,u.append(y)}}let Ct={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},Ve=0,At=new Set,Er=u=>u?.closest?.("input:not([type=range]):not([type=checkbox]), select, textarea");addEventListener("keydown",async u=>{if(!a||u.repeat||u.metaKey||u.ctrlKey||u.altKey||Er(u.target))return;let b=u.key.toLowerCase();if(b==="z"){Ve=Math.max(-36,Ve-12);return}if(b==="x"){Ve=Math.min(36,Ve+12);return}if(!(b in Ct))return;await C();let y=60+Ve+Ct[b];At.add(b+y),P([144,y,100])}),addEventListener("keyup",u=>{let b=u.key.toLowerCase();if(b in Ct)for(let y of[...At])y.startsWith(b)&&(At.delete(y),P([128,Number(y.slice(b.length)),0]))});let Tr=e("controls");for(let[u,b]of Object.entries(ht)){let y=document.createElement("label");y.innerHTML='<span></span><input type="range" min="-1" max="1" step="0.01" value="0"><small></small>',y.children[0].textContent=b.label,y.children[2].textContent=b.what;let M=y.querySelector("input");M.id=`ctl-${u}`,M.setAttribute("aria-valuetext",hn(0)),M.oninput=async()=>{let E=Number(M.value);M.setAttribute("aria-valuetext",hn(E)),a&&(a.controls=De(),Q(!0)),await C(),l.post({control:[u,E]})},M.ondblclick=()=>{M.value="0",M.oninput()},Tr.append(y)}let De=()=>Object.fromEntries(Object.keys(ht).map(u=>[u,Number(e(`ctl-${u}`)?.value??0)]));e("legato").onchange=async u=>{await C(),l.post({legato:u.target.checked})},e("midiAsk").onclick=async()=>{try{c=await navigator.requestMIDIAccess(),zt(e("midiOut"),[...c.outputs.values()].map(b=>[b.id,b.name])),zt(e("midiIn"),[["","All inputs"],...[...c.inputs.values()].map(b=>[b.id,b.name])]),Lr()}catch{s("This browser didn't give access to MIDI. Brave and other Chromium browsers do.")}try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(M=>M.stop());let y=(await navigator.mediaDevices.enumerateDevices()).filter(M=>M.kind==="audioinput");zt(e("audioIn"),y.map(M=>[M.deviceId,M.label||"Audio input"]))}catch{s("No access to an audio input, so a probe can't record.")}let u=!!(e("midiOut").options.length&&e("audioIn").options.length);e("probe").disabled=!u,e("inputCheck").disabled=!u,j()};function zt(u,b){u.replaceChildren(...b.map(([y,M])=>Object.assign(document.createElement("option"),{value:y,textContent:M}))),u.disabled=!b.length}function Lr(){for(let u of c.inputs.values())u.onmidimessage=async b=>{let y=e("midiIn").value;y&&u.id!==y||a&&(b.data[0]&240)!==240&&(await C(),P(Array.from(b.data)))}}async function mn(u,b,y){let M=await S(),E=c.outputs.get(e("midiOut").value),V=e("audioIn").selectedOptions[0]?.textContent??"audio input";j(`Microphone \xB7 ${V}`);let Y=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:e("audioIn").value},echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),X=M.createMediaStreamSource(Y),ee=new AudioWorkletNode(M,"fieldwork-recorder"),ie=[];ee.port.onmessage=J=>ie.push(J.data),X.connect(ee),ee.port.postMessage({on:!0});let be=performance.now()+400;for(let J of u){let he=be+J.t*1e3;E.send([144,J.n,J.vel],he);for(let ve of J.press??[])E.send([176,11,Math.round(ve.v*127)],he+ve.t*1e3);E.send([128,J.n,0],be+J.end*1e3),J.press&&E.send([176,11,127],be+J.end*1e3+50)}for(let J=Math.ceil(b);J>0;J--)e("status").textContent=`${y}: ${J} s left\u2026`,await new Promise(he=>setTimeout(he,1e3));ee.port.postMessage({on:!1}),Y.getTracks().forEach(J=>J.stop()),X.disconnect(),j();let pe=ie.reduce((J,he)=>J+he.length,0),le=new Float32Array(pe),Te=0;for(let J of ie)le.set(J,Te),Te+=J.length;return{raw:le,sr:M.sampleRate}}e("inputCheck").onclick=async()=>{let{raw:u}=await mn([{t:0,end:.8,n:60,vel:100}],1.6,"Checking the input"),b=0;for(let E of u)b=Math.max(b,Math.abs(E));let y=b>0?Math.max(-60,20*Math.log10(b)):-60;e("inputLevel").value=y;let M=b<.003?"Silent: check that the synth's sound reaches this input.":y>-1?`Peak ${y.toFixed(0)} dB: too hot, it may clip. Turn the synth or input down.`:y<-40?`Peak ${y.toFixed(0)} dB: very quiet. Turn the synth up if you can.`:`Peak ${y.toFixed(0)} dB: good. Ready to probe.`;e("inputLevelText").textContent=M,o(`Input check: ${M}`)},e("probe").onclick=async()=>{let[u,b,y]=e("probeRange").value.split(",").map(Number),M=En({low:u,high:b,step:y,velocities:[45,85,120]}),E=e("midiOut").selectedOptions[0].textContent;o(`Probing ${E}: about ${Math.ceil(M.seconds)} s.`);let{raw:V,sr:Y}=await mn(M.notes,M.seconds+.6,`Probing ${E}`),ee=Math.round(.4*Y),ie=0;for(let U of V)ie=Math.max(ie,Math.abs(U));if(ie<.003){s("The audio input stayed silent: check that the synth's sound reaches it.");return}for(let U=0;U<V.length;U++)if(Math.abs(V[U])>ie*.05){ee=U;break}let be=ee-Math.round(M.notes[0].t*Y),pe=V.subarray(Math.max(0,be));s("Listening to the probe\u2026"),await new Promise(U=>setTimeout(U,20));let le=k(),Te={kind:"probe",title:`${E}: probe`,licence:le.licence,source:{name:le.source.name??E,url:le.source.url},about:{synth:E,...le.instrument?{instrument:le.instrument}:{},plan:"probe plan (default)"},gathered:{by:"fieldwork page probe"}},{route:J,reasons:he}=ut(Te),ve=ft({...Te,route:J});he.length&&(ve.about.privateBecause=he),h=[ve],d=Ln(pe,Y,M,{id:ve.id,title:ve.title,licence:ve.licence,route:J,synth:E,name:E}).sources,g=Jn(pe,Y),f=M,p="probe",me(E)};let nt=()=>({...a,controls:De()});function gn(){if(!a)return null;let u=`${F()}.study.json`;v(u,JSON.stringify(nt(),null,1),"application/json"),Q(!1);let b=`Exported ${a.name} as ${u} \xB7 route ${a.route==="open"?"open (CC0)":"private (stays on this computer)"}`;return n.confirm(b),{text:b}}e("saveStudy").onclick=()=>gn(),e("saveEntries").onclick=()=>{v(`${F()}.catalogue.jsonl`,h.map(u=>JSON.stringify(u)).join(`
`)+`
`,"application/x-ndjson"),n.confirm(`Exported ${h.length} catalogue entr${h.length===1?"y":"ies"} \xB7 ${F()}.catalogue.jsonl`)},e("saveProbe").onclick=()=>{g&&(v(`${F()}.probe.wav`,g,"audio/wav"),setTimeout(()=>v(`${F()}.probe.plan.json`,JSON.stringify(f),"application/json"),400))};let Ee=[...document.querySelectorAll('#fieldwork [role="tab"]')];function rt(u,b=!1){for(let y of Ee){let M=y===u;y.setAttribute("aria-selected",String(M)),y.tabIndex=M?0:-1,e(y.getAttribute("aria-controls")).hidden=!M}b&&u.focus(),u.id==="tab-heard"&&St()}for(let u of Ee)u.onclick=()=>rt(u),u.onkeydown=b=>{let y=Ee.indexOf(u),M=b.key==="ArrowRight"?(y+1)%Ee.length:b.key==="ArrowLeft"?(y-1+Ee.length)%Ee.length:b.key==="Home"?0:b.key==="End"?Ee.length-1:-1;M>=0&&(b.preventDefault(),rt(Ee[M],!0))};e("probeBox").hidden=!t.canProbe,e("midiInRow").hidden=!t.canProbe,t.openFiles&&(e("files").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>t.openFiles(u=>{ae.push(u),R([...ae])})),t.keepInLibrary&&(e("keepLibrary").hidden=!1,e("keepLibrary").onclick=async()=>{if(a)try{let u=await t.keepInLibrary(On(nt()));Q(!1),n.confirm(`Kept ${a.name} in the suite library${u?` as ${u}`:""} \xB7 a study, route ${a.route==="open"?"open":"private"}`)}catch(u){o(`Couldn't keep it in the suite library: ${u.message}.`)}});function $t(u={},{toVoice:b=!0}={}){for(let y of Object.keys(ht)){let M=typeof u[y]=="number"?u[y]:0,E=e(`ctl-${y}`);E.value=String(M),E.setAttribute("aria-valuetext",hn(M)),b&&l?.post({control:[y,M]})}typeof u.legato=="boolean"&&(e("legato").checked=u.legato,b&&l?.post({legato:u.legato})),typeof u.useShape=="boolean"&&(e("useShape").checked=u.useShape,b&&l?.post({useShape:u.useShape}))}Ir(),T(),Z(),tt(),t.voiceNeedsContext===!1&&C();let ot=r?null:gr("fieldwork"),Or=(async()=>{ot&&await bn(ot),!a&&t.autoSample!==!1&&!(ot&&ot.kind==="fieldwork-study")&&await re()})();async function bn(u){let b=await u.file.text();if(u.kind==="fieldwork-study"){let y=!1;try{let M=JSON.parse(b);y=await G(M.envelope?M.payload:M,{kind:"handoff"})}catch{y=!1}n.arrival(y?`From ${u.fromName}: ${u.name} \xB7 a study${u.detail?` \xB7 ${u.detail}`:""}`:`From ${u.fromName}: ${u.name} didn't read as a study \xB7 nothing changed`);return}if(u.kind==="audio"){n.arrival(`From ${u.fromName}: ${u.name} \xB7 a recording`,[{label:"Learn a study from it",run:()=>{rt(e("tab-bring")),R([{name:u.filename,size:u.file.size,type:u.mime,arrayBuffer:()=>u.file.arrayBuffer()}])}}]);return}n.arrival(`From ${u.fromName}: ${u.name} (${u.kind}) \xB7 Fieldwork can't read that \xB7 nothing changed`)}return{openStudy:G,openSample:re,setSettings:$t,ready:Or,frame:n,openFile:L,checkArrivals:()=>vr("fieldwork",{library:t.handoffs??null,frame:n,take:u=>bn(u)}),showTab:u=>rt(e(`tab-${u}`)),study:()=>a,changed:()=>x}}var Xo=null,es=t=>Xo??=t.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));zr({async makeVoice(t){await es(t);let e=new AudioWorkletNode(t,"fieldwork-voice",{outputChannelCount:[2]});return e.connect(t.destination),{post:n=>e.port.postMessage(n)}},async sampleStudy(){return(await fetch(new URL("../../packages/fieldwork/examples/vsco-solo-violin.study.json",import.meta.url))).json()},save(t,e,n){let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([e],{type:n})),r.download=t,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)},canProbe:!0});
