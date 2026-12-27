var ui=Object.defineProperty;var Er=(n,e)=>()=>(n&&(e=n(n=0)),e);var fi=(n,e)=>{for(var t in e)ui(n,t,{get:e[t],enumerable:!0})};function $a(n,e=tt){let t={...e};for(let s of Object.keys(tt)){let r=n[s];typeof r=="number"&&Number.isFinite(r)&&(t[s]=Math.max(Fn[s][0],Math.min(Fn[s][1],r)))}return t}function dc(n){return 440*2**((n-69)/12)}function Ke(n){n=(n-Math.floor(n))*4096;let e=n|0;return On[e]+(n-e)*(On[e+1]-On[e])}function Xs(n=48){return{bend:0,range:n,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}async function Dn(n,e={}){if(!n.audioWorklet)throw Error("AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.");if(!Zs.has(n)){let r=URL.createObjectURL(new Blob([La],{type:"text/javascript"}));Zs.set(n,n.audioWorklet.addModule(r).catch(()=>n.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(La))).finally(()=>URL.revokeObjectURL(r)))}await Zs.get(n);let t=new AudioWorkletNode(n,"clair-ep",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{voices:e.voices||32}}),s=r=>t.port.postMessage(r);return s(e),{node:t,set:s,midi:r=>s({midi:r}),schedule:(r,o=n.currentTime)=>s({events:r,at:o}),stop:()=>s({stop:!0}),dispose(){s({stop:!0,dispose:!0}),t.disconnect(),t.port.close()}}}var tt,nt,Fn,Ge,On,Qs,Mt,La,Zs,Rn=Er(()=>{tt={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},nt={Clearwater:{...tt},"Velvet Current":{...tt,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...tt,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...tt,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...tt,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...tt,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Fn={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};Ge=n=>Math.max(0,Math.min(1,n)),On=new Float32Array(4097);for(let n=0;n<=4096;n++)On[n]=Math.sin(n*Math.PI/2048);Qs=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},Mt=class{rate;p={...tt};voices;channels=Array.from({length:16},(e,t)=>Xs(t?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,t)=>dc(t));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,t=32){this.rate=e,this.voices=Array.from({length:t},()=>new Qs),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,t,s=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e+t>(e&&t?14:15))){this.lower=e,this.upper=t,this.memberRange=s,this.panic();for(let r=0;r<16;r++)this.channels[r]=Xs(this.zone(r)===r?2:s)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(t=>!Number.isFinite(t)||t<0||t>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let t of this.voices)if(t.live&&t.pedal){let s=this.frequency(t.ch,t.n);s&&t.baseHz&&(t.target*=s/t.baseHz),s&&(t.baseHz=s)}}frequency(e,t){return this.tuning[t+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,t,s,r,o=1){if(!this.frequency(e,t))return;let l;if(this.legato&&this.zone(e)!==e)for(let d of this.voices)d.live&&d.ch===e&&d.n!==t&&(d.down||!d.pedal&&this.frame-d.off<.032*this.rate&&d.gate>.3)&&(!l||d.start>l.start)&&(l=d);if(l){l.n=t,l.down=!0,l.off=-1,l.start=this.frame,l.pedal=!1,l.poly=-1,l.vel=s,l.glide=!0;return}let i=1/0;for(let d of this.voices){if(!d.live){l=d;break}let h=(d.down?4:d.pedal?2:0)+d.gate*(.1+d.e)*(.1+d.vel);h<i&&(i=h,l=d)}l&&(l.live&&(this.steal+=l.last),l.live=l.down=!0,l.pedal=l.glide=!1,l.ch=e,l.n=t,l.vel=s,l.poly=-1,l.start=this.frame,l.off=-1,l.a=l.m=l.h=l.b=l.attack=l.last=0,l.gate=l.e=l.t=l.hit=1,l.pan=r===void 0?Math.max(-.36,Math.min(.36,(t-60)*.009)):Math.max(-1,Math.min(1,r)),l.level=o,this.targets(l),l.hz=l.target)}targets(e){let t=this.channels[e.ch],s=this.zone(e.ch),r=this.channels[s],o=t!==r,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((t.bend*t.range+(o?r.bend*r.range:0))/12)));let l=t.y+(o?r.y:0),i=Ge((e.poly>=0?e.poly:t.z)+(o?r.z:0)),d=t.vol*t.exp*(o?r.vol*r.exp:1);e.attack||(e.y=l,e.z=i,e.v=d,e.gain=e.vel),e.toY=l,e.toZ=i,e.toV=d}off(e,t){this.targets(e),e.down=!1,e.lift=t,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,t,s){let r=e[0],o=r&15,a=r>>4,l=e[1]&127,i=e[2]&127,d=this.channels[o];if(a===9&&i)return this.on(o,l,i/127,t,s);if(a===8||a===9){let h;for(let u of this.voices)u.live&&u.down&&u.ch===o&&u.n===l&&(!h||h.start>u.start)&&(h=u);h&&this.off(h,a===8?i/127:.5)}else if(a===14)d.bend=((i<<7)+l-8192)/8192;else if(a===13)d.z=l/127;else if(a===10)for(let h of this.voices)h.live&&h.down&&h.n===l&&h.ch===o&&(h.poly=i/127);else if(a===11){if(l===74&&(d.y=(i-64)/64),l===2&&(this.breath=i/127),l===7&&(d.vol=i/127),l===11&&(d.exp=i/127),l===101&&(d.msb=i),l===100&&(d.lsb=i),(l===98||l===99)&&(d.msb=127),d.msb===0&&d.lsb===0&&(l===6&&(d.range=i),l===38&&(d.range=Math.floor(d.range)+i/100)),l===6&&!d.msb&&d.lsb===6&&i<=15){let h=u=>i===0?u:Math.max(0,Math.min(u,14-i));o===0&&this.zones(i,h(this.upper)),o===15&&this.zones(h(this.lower),i)}if(l===121&&(this.channels[o]=Xs(d.range),this.breath=-1),l===64&&(d.damper=i>=64),l===64||l===121||l===120||l===123)for(let h of this.voices)!h.live||o!==h.ch&&o!==this.zone(h.ch)||(l===120&&(h.live=h.down=h.pedal=!1),l===123&&h.down&&this.off(h,.5),h.pedal&&!this.channels[h.ch].damper&&!this.channels[this.zone(h.ch)].damper&&(h.pedal=!1))}}render(e,t,s=0,r=e.length){let o=this.rate,a=this.p,l=this.sm;e.fill(0,s,r),t.fill(0,s,r);let i=Math.max(0,this.breath),d=this.air,h=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let c of this.voices){if(!c.live)continue;let g=c.toY,y=c.toZ,M=c.toV;c.down&&(this.targets(c),g=c.toY,y=c.toZ,M=c.toV);let C=2**((c.n-60)/57)/o,k=Math.exp(-3*C/a.decay),A=Math.exp(-3*C/a.ring),N=Math.exp(-C/.033),S=Math.exp(-6*(.57+c.lift)/(o*a.release)),B=c.glide?h:l,_=d,F=this.breathActive;for(let q=s;q<r;q++){c.hz+=(c.target-c.hz)*B,c.y+=(g-c.y)*l,c.z+=(y-c.z)*l,c.v+=(M-c.v)*l,c.gain+=(c.vel-c.gain)*l,_+=(i-_)*l,F+=((this.breath<0?0:1)-F)*l;let V=c.hz/o,te=c.z*a.press,J=c.y*a.slide,U=_*a.breath,Z=Ge(.78*te+.76*U),x=1-a.velocity*(1-c.gain),T=Ge(.47+.55*J+.29*Z),L=Ge((.46/V-1.3)/(a.ratio+1)),I=a.body*(.2+.66*T+.7*x*(c.t+.48*c.hit)+.35*Z)*Ge((.47/V-1)/5),b=Ke(c.a+.159155*I*Ke(c.m)),f=Ge(.21+.78*T+.19*Z)*a.bell,E=L*f*(.25+(1.02*x+1.03*x*x)*c.t+.59*x*c.hit+1.15*Math.max(0,J)+.86*Z),P=Ke(c.a+.159155*E*Ke(c.h)),W=Ge((.46/V-2)/5)*a.strike*c.hit*x*(.33*Ke(c.b)+.18*Ke(2*c.a)),K=b*.56+P*.44+(.05+.19*T)*a.body*Ke(2*c.a)*Ge(.46/V-2),G=Ge(a.sustain+.56*Z+.14*Math.max(J,0)),D=c.e+(1-c.e)*G;c.attack+=(1-c.attack)*this.fast,!c.down&&!c.pedal?c.gate*=S:c.gate+=(1-c.gate)*l;let H=.168*a.trim*c.level*Math.sqrt(x)*(.33+.67*x)*c.attack*c.gate*c.v,Y=(1+.54*te)*(1+a.breath*(1.36*_-.86*F)),se=(K*D+W)*H*Y*Ge(.48/V-1);if(c.last=se,e[q]+=se*(1-c.pan),t[q]+=se*(1+c.pan),c.a+=V,c.a-=Math.floor(c.a),c.m+=V*2,c.m-=Math.floor(c.m),c.h+=V*(a.ratio+a.stretch*.071)+.47*a.stretch/o,c.h-=Math.floor(c.h),c.b+=V*(3.003+3.78*a.stretch),c.b-=Math.floor(c.b),c.e*=k,c.t*=A,c.hit*=N,c.gate<1e-4){c.live=!1;break}}Math.abs(c.target-c.hz)<.01&&(c.glide=!1)}let u=this.dl,p=this.dr,m=u.length;for(let c=s;c<r;c++){this.air+=(i-this.air)*l,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*l;let g=e[c]+this.steal,y=t[c]+this.steal;this.steal*=.94;let M=this.w,C=this.phase,k=M+m-o*(.012+.0024*Ke(C)),A=M+m-o*(.015+.0027*Ke(C+.31)),N=k|0,S=A|0,B=u[N%m]*(1-k+N)+u[(N+1)%m]*(k-N),_=p[S%m]*(1-A+S)+p[(S+1)%m]*(A-S);this.wetL+=.31*(p[(M+m-this.tap1)%m]-this.wetL),this.wetR+=.31*(u[(M+m-this.tap2)%m]-this.wetR),u[M]=g+.56*this.wetL,p[M]=y+.51*this.wetR;let F=a.tremolo*Ke(C*11);g=(g+a.shimmer*.57*B+a.space*.77*this.wetL)*(1+.44*F)*this.volume,y=(y+a.shimmer*.57*_+a.space*.77*this.wetR)*(1-.44*F)*this.volume,e[c]=g/Math.sqrt(1+g*g),t[c]=y/Math.sqrt(1+y*y),this.w=(M+1)%m,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=r-s}},La=`// SPDX-License-Identifier: CC0-1.0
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
`,Zs=new WeakMap});var Ua={};fi(Ua,{bank:()=>nt,breathEvents:()=>lr,clairEvents:()=>ir,createClair:()=>Dn,playClair:()=>Nc,renderClair:()=>Oc,sounds:()=>Fc});function ir(n){let e=[],t=[],s=0;for(let r of[...n].sort((o,a)=>o.t-a.t)){let o=Math.max(0,r.t),a=Math.max(o+.005,r.end),l=t.findIndex(g=>g<=o+1e-8);l<0&&(l=t.length),t[l]=a;let i=1+l%15,d=e[Math.floor(l/15)]??=[],h=Ct(r.n,0,127),u=r.n-h+(r.cents??0)/100,p=(g,...y)=>d.push({time:g,data:y}),m=g=>{p(g,224+i,...Tc(u+ar(r.bend,g,0))),p(g,176+i,74,Ct(ar(r.slide,g,.5)*127,0,127)),p(g,208+i,Ct(ar(r.press,g,0)*127,0,127))};m(o),d.push({time:o,data:[144+i,h,Ct(r.vel??96,1,127)],pan:r.pan,level:r.level??1});let c=new Set;for(let g of[r.bend,r.press,r.slide])for(let y of g||[])y.t>o&&y.t<a&&c.add(y.t);for(let g of[...c].sort((y,M)=>y-M))m(g);p(a,128+i,h,64),s=Math.max(s,a)}for(let r of e)r.sort((o,a)=>o.time-a.time);return{groups:e,duration:s}}function lr(n){return(n||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,Ct(e.v,0,127)]}))}async function Nc(n,e,{patch:t=nt.Clearwater,when:s,breath:r,destination:o=n.destination,gain:a=1}={}){let{groups:l,duration:i}=ir(e),d=s??n.currentTime+.06,h=await Promise.all(l.map(()=>Dn(n,{patch:t}))),u=n.createGain();u.gain.value=a,u.connect(o);let p=Math.max(d,n.currentTime+.005),m=lr(r);h.forEach((k,A)=>{k.node.connect(u),k.schedule([...l[A],...m].sort((N,S)=>N.time-S.time),p)});let c=!1,g=0,y,M=new Promise(k=>{y=k}),C=()=>{if(!c){c=!0,clearTimeout(g);for(let k of h)k.dispose();u.disconnect(),y()}};return g=setTimeout(C,(p-n.currentTime+i+(t.release??.4)+.4)*1e3),{stop:C,done:M,start:p}}async function Ic(n,e,t,s,r){let o=new Mt(t,32);o.p=$a(e,o.p);let a=s.length,l=n.map(u=>({...u,frame:Math.round(u.time*t)})).sort((u,p)=>u.frame-p.frame),i=new Float32Array(128),d=new Float32Array(128),h=0;for(let u=0,p=0;u<a;u+=128,p++){let m=Math.min(128,a-u),c=u+m;i.fill(0),d.fill(0);let g=0;for(;h<l.length&&l[h].frame<c;){let y=l[h++],M=Math.max(0,y.frame-u);M>g&&o.render(i,d,g,M),o.midi(y.data,y.pan,y.level),g=M}g<m&&o.render(i,d,g,m);for(let y=0;y<m;y++)s[u+y]+=i[y],r[u+y]+=d[y];p%1500===1499&&await Pc()}}async function Oc(n,{patch:e=nt.Clearwater,sampleRate:t=44100,channels:s=1,tail:r=1.5,length:o,breath:a,gain:l=1,also:i}={}){let{groups:d,duration:h}=ir(n),u=o??h+r,p=Math.max(1,Math.ceil(t*u)),m=new Float32Array(p),c=new Float32Array(p),g=lr(a);for(let A of d)await Ic([...A,...g],e,t,m,c);let y=new OfflineAudioContext(s,p,t),M=y.createBuffer(2,p,t);M.getChannelData(0).set(m),M.getChannelData(1).set(c);let C=y.createBufferSource();C.buffer=M;let k=y.createGain();return k.gain.value=l,C.connect(k),k.connect(y.destination),C.start(0),i&&await i(y,y.destination),y.startRendering()}var zc,Ct,Tc,ar,Pc,Fc,Ga=Er(()=>{Rn();Rn();zc=48,Ct=(n,e,t)=>Math.min(t,Math.max(e,Math.round(n))),Tc=n=>{let e=Ct(8192+8192*n/zc,0,16383);return[e&127,e>>7]},ar=(n,e,t)=>{if(!n||!n.length)return t;let s=n[0].v;for(let r of n){if(r.t>e+1e-9)break;s=r.v}return s};Pc=()=>new Promise(n=>setTimeout(n,0));Fc=Object.keys(nt)});var Le=n=>20*Math.log10(Math.max(n,1e-9));var Ie=n=>69+12*Math.log2(n/440),Lr=new Map;function mi(n){let e=Lr.get(n);if(!e){e=new Float32Array(n);for(let t=0;t<n;t++)e[t]=.5-.5*Math.cos(2*Math.PI*t/n);Lr.set(n,e)}return e}function rn(n,e){let t=n.length;for(let s=1,r=0;s<t;s++){let o=t>>1;for(;r&o;o>>=1)r^=o;if(r^=o,s<r){let a=n[s];n[s]=n[r],n[r]=a,a=e[s],e[s]=e[r],e[r]=a}}for(let s=2;s<=t;s<<=1){let r=-2*Math.PI/s,o=Math.cos(r),a=Math.sin(r);for(let l=0;l<t;l+=s){let i=1,d=0;for(let h=0;h<s/2;h++){let u=l+h,p=u+s/2,m=n[p]*i-e[p]*d,c=n[p]*d+e[p]*i;n[p]=n[u]-m,e[p]=e[u]-c,n[u]+=m,e[u]+=c;let g=i*o-d*a;d=i*a+d*o,i=g}}}}function on(n,e,t){let s=mi(t),r=new Float64Array(t),o=new Float64Array(t),a=0;for(let i=0;i<t;i++){let d=e+i;r[i]=(d>=0&&d<n.length?n[d]:0)*s[i],a+=s[i]}rn(r,o);let l=new Float32Array(t/2+1);for(let i=0;i<=t/2;i++)l[i]=2*Math.hypot(r[i],o[i])/a;return l}function $r(n,e,t,s,{fMin:r=40,fMax:o=2e3,threshold:a=.15}={}){let l=t>>1,i=Math.min(l-1,Math.floor(s/r)),d=Math.max(2,Math.floor(s/o)),h=1;for(;h<t*2;)h<<=1;let u=new Float64Array(h),p=new Float64Array(h),m=new Float64Array(h),c=new Float64Array(h),g=new Float64Array(t);for(let S=0;S<t;S++){let B=e+S;g[S]=B>=0&&B<n.length?n[B]:0}for(let S=0;S<l;S++)u[S]=g[S];for(let S=0;S<t;S++)m[S]=g[S];rn(u,p),rn(m,c);for(let S=0;S<h;S++){let B=u[S]*m[S]+p[S]*c[S],_=u[S]*c[S]-p[S]*m[S];u[S]=B,p[S]=-_}rn(u,p);let y=new Float64Array(t+1);for(let S=0;S<t;S++)y[S+1]=y[S]+g[S]*g[S];let M=new Float64Array(i+1);for(let S=1;S<=i;S++){let B=u[S]/h;M[S]=Math.max(0,y[l]+(y[l+S]-y[S])-2*B)}let C=new Float64Array(i+1);C[0]=1;let k=0;for(let S=1;S<=i;S++)k+=M[S],C[S]=k>0?M[S]*S/k:1;let A=-1;for(let S=d;S<=i;S++)if(C[S]<a){for(;S+1<=i&&C[S+1]<C[S];)S++;A=S;break}if(A<0){let S=d;for(let B=d;B<=i;B++)C[B]<C[S]&&(S=B);return{f0:0,clarity:Math.max(0,1-C[S])}}let N=A;if(A>1&&A<i){let S=C[A-1],B=C[A],_=C[A+1],F=S-2*B+_;F!==0&&(N=A+.5*(S-_)/F)}return{f0:s/N,clarity:Math.max(0,1-C[A])}}function ge(n){if(!n.length)return NaN;let e=[...n].sort((s,r)=>s-r),t=e.length>>1;return e.length&1?e[t]:(e[t-1]+e[t])/2}function rt(n,e){let t=n.length;if(t<2)return{slope:0,intercept:t?e[0]:0,r2:0};let s=0,r=0,o=0,a=0,l=0;for(let m=0;m<t;m++)s+=n[m],r+=e[m],o+=n[m]*n[m],a+=n[m]*e[m],l+=e[m]*e[m];let i=t*o-s*s;if(i===0)return{slope:0,intercept:r/t,r2:0};let d=(t*a-s*r)/i,h=(r-d*s)/t,u=t*l-r*r,p=u>0?(t*a-s*r)**2/(i*u):0;return{slope:d,intercept:h,r2:p}}function Nt(n=1){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var xe=40,ue=[125,250,500,1e3,2e3,4e3,8e3,16e3],zr=n=>{let e=1;for(;e<n;)e<<=1;return e};function Jn(n,e,{hopSeconds:t=.005,fMin:s=40,fMax:r=2200,inharmonicity:o=0}={}){let a=Math.max(16,Math.round(e*t)),l=zr(e*.046),i=zr(e*.085),d=[],h=0;for(let m=0;m<n.length;m++)h=Math.max(h,Math.abs(n[m]));for(let m=0;m<n.length;m+=a){let c=Math.round(e*.01),g=0,y=0;for(let k=Math.max(0,m-c);k<Math.min(n.length,m+c);k++)g+=n[k]*n[k],y++;let M=Math.sqrt(g/Math.max(1,y)),C=$r(n,m-l/2,l,e,{fMin:s,fMax:r});d.push({t:m/e,db:Le(M),f0:C.f0,clarity:C.clarity,harm:null,harmHz:null,noise:null,centroid:0})}let u=Math.max(...d.map(m=>m.db)),p=Math.max(u-50,-80);for(let m of d)m.voiced=m.f0>0&&m.clarity>.7&&m.db>p;gi(d);for(let m=0;m<d.length;m++){let c=d[m],g=on(n,Math.round(c.t*e)-i/2,i);Object.assign(c,bi(g,e,i,c.voiced?c.f0:0,o))}return{sampleRate:e,hop:a,hopSeconds:a/e,frames:d,peakDb:Le(h),topDb:u,floorDb:p,seconds:n.length/e}}function gi(n){let e=n.map(t=>t.voiced?t.f0:0);for(let t=0;t<n.length;t++){if(!n[t].voiced)continue;let s=[];for(let a=t-2;a<=t+2;a++)a>=0&&a<n.length&&e[a]>0&&s.push(e[a]);let r=ge(s),o=e[t];Math.abs(Math.log2(o/r)-1)<.05?o/=2:Math.abs(Math.log2(o/r)+1)<.05&&(o*=2),n[t].f0=Math.abs(Ie(o)-Ie(r))>.5?r:o}}function bi(n,e,t,s,r=0){let o=e/t,a=e/2,l=new Float32Array(xe).fill(-120),i=new Float32Array(xe),d=new Uint8Array(n.length);if(s>0)for(let m=1;m<=xe;m++){let c=m*s*Math.sqrt(1+r*m*m);if(c>Math.min(a*.95,18e3))break;let g=Math.min(.45*s,Math.max(2.5*o,.03*c)),y=Math.max(1,Math.floor((c-g)/o)),M=Math.min(n.length-2,Math.ceil((c+g)/o)),C=y;for(let _=y;_<=M;_++)n[_]>n[C]&&(C=_);let k=Le(n[C-1]),A=Le(n[C]),N=Le(n[C+1]),S=k-2*A+N,B=S!==0?Math.max(-.5,Math.min(.5,.5*(k-N)/S)):0;l[m-1]=A-.25*(k-N)*B,i[m-1]=(C+B)*o;for(let _=Math.max(0,C-3);_<=Math.min(n.length-1,C+3);_++)d[_]=1}let h=new Float32Array(ue.length).fill(-120);ue.forEach((m,c)=>{let g=Math.max(1,Math.floor(m/Math.SQRT2/o)),y=Math.min(n.length-1,Math.floor(m*Math.SQRT2/o));if(y<=g)return;let M=0,C=0;for(let A=g;A<=y;A++)d[A]||(M+=n[A]*n[A],C++);if(C===0)return;let k=y-g+1;h[c]=Le(Math.sqrt(M*k/C/3))});let u=0,p=0;for(let m=1;m<n.length;m++)u+=m*o*n[m],p+=n[m];return{harm:l,harmHz:i,noise:h,centroid:p>0?u/p:0}}function Xn(n,{minSeconds:e=.06,splitCents:t=60,reattackDb:s=6}={}){let{frames:r,hopSeconds:o}=n,a=Math.max(3,Math.round(e/o)),l=Math.max(n.topDb-40,-70),i=[],d=0;for(;d<r.length;){if(r[d].db<=l){d++;continue}let h=d;for(;h<r.length&&r[h].db>l-6;)h++;let u=d,p=!1,m=Math.round(.02/o);for(let g=d+a;g<h-a;g++){let y=Tr(r,Math.max(u,g-3*m),g),M=Tr(r,g,Math.min(h,g+3*m)),C=y!==null&&M!==null&&Math.abs(M-y)*100>t&&vi(r,g,m,M),A=r[g].db-Math.min(...r.slice(Math.max(u,g-m),g).map(N=>N.db))>s&&g-u>a*2;(C||A)&&(i.push(Yn(r,u,g,p,o)),p=C&&!A,u=g,g+=a)}h-u>=a&&i.push(Yn(r,u,h,p,o));let c=i.findIndex(g=>g.start===d);if(c>=0&&c+1<i.length&&i[c].t1-i[c].t0<.12&&i[c+1].legatoIn){let g=Yn(r,d,i[c+1].end,!1,o);g.pitch=i[c+1].pitch,i.splice(c,2,g)}d=h}return i}function Tr(n,e,t){let s=[];for(let r=e;r<t;r++)n[r].voiced&&s.push(Ie(n[r].f0));return s.length>=Math.max(2,(t-e)/3)?ge(s):null}function vi(n,e,t,s){let r=0,o=0;for(let a=e;a<Math.min(n.length,e+2*t);a++)n[a].voiced&&(o++,Math.abs(Ie(n[a].f0)-s)<.35&&r++);return o>0&&r/o>.7}function Yn(n,e,t,s,r){let o=[],a=-120;for(let i=e;i<t;i++)n[i].voiced&&o.push(Ie(n[i].f0)),a=Math.max(a,n[i].db);let l=o.length>=(t-e)*.3?ge(o):null;return{start:e,end:t,t0:n[e].t,t1:n[t-1].t+r,pitch:l,legatoIn:s,peakDb:a}}var xi="fieldwork-study",yi=1,wi={ppp:16,pp:33,p:49,mp:64,mf:80,f:96,ff:112,fff:127};function ki(n={}){if(typeof n.velocity=="number")return n.velocity;let e=String(n.dynamic??"").toLowerCase();return wi[e]??null}function ln(n,e,t={}){let s=Jn(n,e,t.analysis??{}),r=Xn(s),o=Mi(s,r);return o>5e-5&&(s=Jn(n,e,{...t.analysis??{},inharmonicity:o}),r=Xn(s)),s.inharmonicity=o,{analysis:s,notes:r,meta:t,samples:n,sampleRate:e}}function Mi(n,e){let t=[];for(let r of e){if(r.pitch===null)continue;let o=0,a=0;for(let l=r.start;l<r.end;l++){let i=n.frames[l];if(!i.voiced||!(i.harmHz[0]>0))continue;let d=i.harmHz[0],h=i.harm[0];for(let u=3;u<=xe;u++){let p=i.harmHz[u-1];if(!(p>0)||i.harm[u-1]<h-50)continue;let m=(p/(u*d))**2-1,c=u*u;Math.abs(m)>.3||(o+=c*m,a+=c*c)}}a>0&&t.push(o/a)}let s=t.length?ge(t):0;return s>1e-5?Math.min(s,.01):0}function Zn(n,e=16){let t=[],s=[],r=Math.max(...n.slice(0,e));for(let o=1;o<=e;o++){let a=n[o-1];a<=r-70||(t.push(Math.log2(o)),s.push(a))}return t.length>=3?rt(t,s).slope:NaN}var Si=n=>{let e=0;for(let t of n)t>-110&&(e+=(10**(t/20))**2/2);return Le(Math.sqrt(e))};function Ai(n,e){let{frames:t,hopSeconds:s}=n,r=t.slice(e.start,e.end),o=r.map(D=>D.db),a=Math.max(...o),l=Math.max(2,Math.round(.02/s)),i=0;for(;i<o.length-1&&!(o[i]>=a-3&&o[Math.min(o.length-1,i+l)]-o[i]<1.5);)i++;let d=i;for(let D=i;D<Math.min(o.length,i+Math.round(.1/s));D++)o[D]>o[d]&&(d=D);let h=o[d],u=0;for(;u<d&&o[u]<h-30;)u++;let p=u;for(;p<d&&o[p]<h-1;)p++;let m=Math.max(.002,(p-u)*s),c=d+1,g=o.length-1,y=ge(o.slice(Math.floor(o.length*.5),Math.floor(o.length*.8)));for(;g>c&&o[g]<y-6;)g--;let M=[];for(let D=c;D<=g;D++)M.push(D);let C=rt(M.map(D=>D*s),M.map(D=>o[D])),k=M.length*s>.15&&C.slope<-6&&C.r2>.6,A,N,S=null;if(k)S=Math.min(30,-60/C.slope),A=S/6.9,N=0;else{let D=M.length?ge(M.map(Y=>o[Y])):h;N=Math.min(1,10**((D-h)/20));let H=c;for(;H<g&&o[H]>D+1;)H++;A=Math.max(.005,(H-d)*s)}let B=o.slice(g),_=.12;if(B.length>3){let D=rt(B.map((H,Y)=>Y*s),B);D.slope<-10&&(_=Math.min(4,Math.max(.01,-30/D.slope/2.3)))}let F=(D,H)=>r.slice(Math.max(0,D),Math.max(Math.max(0,D)+1,H)).filter(Y=>Y.voiced),q=F(c+Math.round((g-c)*.2),c+Math.round((g-c)*.7)),V=F(u,Math.max(p+1,u+Math.round(.03/s))),te=D=>{let H=new Float32Array(xe).fill(-120);if(!D.length)return H;for(let Y=0;Y<xe;Y++)H[Y]=ge(D.map(se=>se.harm[Y]));return H},J=D=>ue.map((H,Y)=>D.length?ge(D.map(se=>se.noise[Y])):-120),U=te(q.length?q:r.filter(D=>D.voiced)),Z=te(V.length?V:q),x=Si(U),T=D=>Array.from(D,H=>H>-110?H-x:-120),L=J(q.length?q:r).map(D=>D-x),I=J(r.slice(u,Math.max(p+1,u+2))).map(D=>D-x),b=null;if(k){b=[];for(let D=0;D<xe;D++){let H=[],Y=[];for(let se of M){let he=r[se].harm[D];r[se].voiced&&he>-100&&(H.push(se*s),Y.push(he))}b.push(H.length>4?Math.min(0,rt(H,Y).slope):null)}}let f=e.pitch,E=r.map(D=>D.voiced&&f!==null?(Ie(D.f0)-f)*100:null),P=Ci(E.slice(c,g),s),R=E.findIndex(D=>D!==null),W=0,K=0;if(!e.legatoIn&&R>=0){W=ge(E.slice(R,R+3).filter(H=>H!==null));let D=R;for(;D<E.length&&(E[D]===null||Math.abs(E[D])>15);)D++;K=(D-R)*s}let G=[];for(let D of r){if(!D.voiced)continue;let H=Zn(Array.from(D.harm));Number.isFinite(H)&&G.push([D.db,H])}return{pitch:f,t0:e.t0,seconds:e.t1-e.t0,legatoIn:e.legatoIn,peakDb:h,envelope:{attack:m,decay:A,sustain:N,release:_,t60:S},kind:k?"struck":"sustained",harm:T(U),attackDelta:T(Z).map((D,H)=>D>-110&&U[H]>-110?D-(U[H]-x):0),noise:L,noiseAttack:I,harmDecay:b,vibrato:P,scoop:{cents:W||0,seconds:K},tiltPairs:G}}function Ci(n,e){let t=n.map(p=>p===null?0:p),s=t.length;if(s*e<.4)return{rate:0,depth:0,delay:0};let r=Math.max(3,Math.round(.3/e)),o=new Float64Array(s);for(let p=0;p<s;p++){let m=0,c=0;for(let g=Math.max(0,p-(r>>1));g<Math.min(s,p+(r>>1)+1);g++)m+=t[g],c++;o[p]=t[p]-m/c}let a=0,l=0;for(let p=1;p<s;p++)o[p-1]<0!=o[p]<0&&a++,l+=o[p]*o[p];let i=a/2/(s*e),d=Math.sqrt(2*l/s);if(i<3||i>9||d<6)return{rate:0,depth:0,delay:0};let h=Math.max(2,Math.round(.2/e)),u=0;for(let p=h;p<s;p++){let m=0;for(let c=p-h;c<p;c++)m+=o[c]*o[c];if(Math.sqrt(2*m/h)>d/2){u=(p-h)*e;break}}return{rate:i,depth:d,delay:u}}function Ei(n,e,t){if(e.pitch===null||t.pitch===null)return null;let{frames:s,hopSeconds:r}=n,o=t.start,a=t.start;for(let l=t.start;l>e.start;l--){let i=s[l];if(i.voiced&&Math.abs(Ie(i.f0)-e.pitch)<.2){o=l;break}}for(let l=t.start;l<t.end;l++){let i=s[l];if(i.voiced&&Math.abs(Ie(i.f0)-t.pitch)<.2){a=l;break}}return Math.max(0,(a-o)*r)}var Qn=n=>n.length?n.reduce((e,t)=>e+t,0)/n.length:NaN,an=n=>n[0].map((e,t)=>Qn(n.map(s=>s[t]).filter(s=>s!==null&&s>-110))||-120);function mt(n,{name:e="Study"}={}){let t=[],s=[];for(let k of n){let A=typeof k.meta.note=="number"?k.meta.note:null,N=k.notes.filter(S=>S.pitch!==null&&S.t1-S.t0>=.1&&(A===null||Math.abs(S.pitch-A)<.8));for(let S=0;S<N.length;S++){let B=Ai(k.analysis,N[S]);if(B.velocity=ki(k.meta),B.articulation=k.meta.articulation??null,B.weight=Li(k.meta),t.push(B),N[S].legatoIn&&S>0){let _=Ei(k.analysis,N[S-1],N[S]);_!==null&&s.push(_)}}}if(!t.length)throw new Error("no pitched notes long enough to learn from (at least 0.1 s each)");let r=Math.max(...t.map(k=>k.peakDb));for(let k of t)k.velocity===null&&(k.velocity=Math.max(20,Math.min(127,112+(k.peakDb-r)*2)));let o=new Map;for(let k of t){let A=Math.round(k.pitch);o.has(A)||o.set(A,[]),o.get(A).push(k)}let a=[...o.entries()].sort((k,A)=>k[0]-A[0]).map(([k,A])=>{let N=A.filter(F=>!F.legatoIn&&F.seconds>=.25&&F.articulation!=="swell"&&F.articulation!=="staccato"),S=N.length?N:A,B=F=>ge(S.map(q=>q.envelope[F])),_=S.map(F=>F.harmDecay).filter(Boolean);return{note:k,pitch:ge(S.map(F=>F.pitch)),notes:N.length,velocity:ge(S.map(F=>F.velocity)),levelDb:ge(S.map(F=>F.peakDb)),kind:S.filter(F=>F.kind==="struck").length*2>S.length?"struck":"sustained",envelope:{attack:B("attack"),decay:B("decay"),sustain:B("sustain"),release:B("release")},harm:Pt(an(S.map(F=>F.harm)),1),attackDelta:Pt(an(S.map(F=>F.attackDelta.map(q=>q===0?null:q))).map(F=>F===-120?0:F),1),noise:Pt(an(S.map(F=>F.noise)),1),noiseAttack:Pt(an(S.map(F=>F.noiseAttack)),1),harmDecay:_.length?Pt(_[0].map((F,q)=>Qn(_.map(V=>V[q]).filter(V=>V!==null))||0),2):null}}),l=t.flatMap(k=>k.tiltPairs),i=rt(l.map(k=>k[0]),l.map(k=>k[1])),d=t.map(k=>k.vibrato).filter(k=>k.rate>0),h=t.filter(k=>!k.legatoIn).map(k=>k.scoop),u=t.map(k=>k.velocity),p=t.map(k=>k.peakDb),m=rt(u,p),c=rt(u,t.map(k=>Math.log(k.envelope.attack))),g=ge(n.map(k=>k.analysis.inharmonicity??0)),y=t.filter(k=>!k.legatoIn&&k.seconds>=.4&&k.articulation!=="swell"),M=(y.length?y:t).filter(k=>k.kind==="struck").length/(y.length||t.length);return{format:xi,formatVersion:yi,name:e,kind:M>.5?"struck":"sustained",range:{low:a[0].note,high:a[a.length-1].note},heard:{notes:t.length,sources:n.length,seconds:je($i(n.map(k=>k.analysis.seconds)))},zones:a,brightness:{perDb:Number.isFinite(i.slope)&&l.length>20&&i.r2>.05?je(i.slope*100)/100:0,fit:je(i.r2*100)/100},inharmonicity:g,vibrato:d.length?{rate:je(ge(d.map(k=>k.rate))),depth:je(ge(d.map(k=>k.depth))),delay:je(ge(d.map(k=>k.delay))*100)/100}:{rate:0,depth:0,delay:0},scoop:h.length?{cents:je(ge(h.map(k=>k.cents))),seconds:je(ge(h.map(k=>k.seconds))*1e3)/1e3}:{cents:0,seconds:0},glide:s.length?je(ge(s)*1e3)/1e3:.06,dynamics:{dbPerVelocity:m.r2>.3&&m.slope>0?je(m.slope*1e3)/1e3:.3,attackPerVelocity:c.r2>.3?Math.round(c.slope*1e4)/1e4:0},controls:{brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},learnedFrom:n.map(k=>({id:k.meta.id??null,title:k.meta.title??null,licence:k.meta.licence??null,route:k.meta.route??null})),credits:[...new Set(n.map(k=>[k.meta.sourceName,k.meta.credit].filter(Boolean).join(": ")).filter(Boolean))]}}function Li(n={}){let e=(n.ratings??[]).filter(t=>t.on==="sound"||t.on==="overall");return e.length?Qn(e.map(t=>t.value))/3:1}var $i=n=>n.reduce((e,t)=>e+t,0),je=n=>Math.round(n*10)/10,Pt=(n,e)=>n.map(t=>Math.round(t*10**e)/10**e);function cn(n,e){let t=n.zones;if(e<=t[0].pitch)return[[t[0],1]];if(e>=t[t.length-1].pitch)return[[t[t.length-1],1]];let s=0;for(;t[s+1].pitch<e;)s++;let r=(e-t[s].pitch)/(t[s+1].pitch-t[s].pitch);return[[t[s],1-r],[t[s+1],r]]}function ht(n){let e=n.zones,t=(e.length-1)/2,s=0;for(let r=1;r<e.length;r++)(e[r].notes>e[s].notes||e[r].notes===e[s].notes&&Math.abs(r-t)<Math.abs(s-t))&&(s=r);return e[s]}function Nr(n,e=7){let t=Nt(e),s=[];for(let r=0;r+1<n.length;r++){let o=n[r],a=n[r+1],l=Math.sqrt(1/o),i=new Float64Array(o*a),d=new Float64Array(a);for(let h=0;h<i.length;h++)i[h]=(t()*2-1)*l*1.7;s.push({nIn:o,nOut:a,w:i,b:d})}return{sizes:[...n],layers:s}}function es(n,e,t=null){let s=Float64Array.from(e);return t&&t.push(s),n.layers.forEach((r,o)=>{let a=new Float64Array(r.nOut);for(let l=0;l<r.nOut;l++){let i=r.b[l],d=l*r.nIn;for(let h=0;h<r.nIn;h++)i+=r.w[d+h]*s[h];a[l]=o<n.layers.length-1?Math.tanh(i):i}s=a,t&&t.push(s)}),s}function Pr(n,e,{epochs:t=30,batch:s=64,rate:r=.003,seed:o=11,onEpoch:a=null}={}){let l=Nt(o),i=n.layers.map(M=>({w:new Float64Array(M.w.length),b:new Float64Array(M.b.length)})),d=n.layers.map(M=>({w:new Float64Array(M.w.length),b:new Float64Array(M.b.length)})),h=n.layers.map(M=>({w:new Float64Array(M.w.length),b:new Float64Array(M.b.length)})),u=e.map((M,C)=>C),p=[],m=0,c=.9,g=.999,y=1e-8;for(let M=0;M<t;M++){for(let A=u.length-1;A>0;A--){let N=Math.floor(l()*(A+1));[u[A],u[N]]=[u[N],u[A]]}let C=0,k=0;for(let A=0;A<u.length;A+=s){for(let F of h)F.w.fill(0),F.b.fill(0);let N=Math.min(u.length,A+s),S=0;for(let F=A;F<N;F++){let q=e[u[F]],V=[],te=es(n,q.x,V),J=q.weight??1,U=new Float64Array(te.length);for(let Z=0;Z<te.length;Z++){if(q.mask&&!q.mask[Z])continue;let x=te[Z]-q.y[Z];U[Z]=2*x*J,C+=x*x*J,k++}S++;for(let Z=n.layers.length-1;Z>=0;Z--){let x=n.layers[Z],T=V[Z],L=h[Z],I=Z>0?new Float64Array(x.nIn):null;for(let b=0;b<x.nOut;b++){let f=U[b];if(f===0)continue;L.b[b]+=f;let E=b*x.nIn;for(let P=0;P<x.nIn;P++)L.w[E+P]+=f*T[P],I&&(I[P]+=f*x.w[E+P])}if(I){let b=V[Z];for(let f=0;f<I.length;f++)I[f]*=1-b[f]*b[f];U=I}}}m++;let B=1-c**m,_=1-g**m;n.layers.forEach((F,q)=>{for(let V of["w","b"]){let te=F[V],J=i[q][V],U=d[q][V],Z=h[q][V];for(let x=0;x<te.length;x++){let T=Z[x]/S;J[x]=c*J[x]+(1-c)*T,U[x]=g*U[x]+(1-g)*T*T,te[x]-=r*(J[x]/B)/(Math.sqrt(U[x]/_)+y)}}})}p.push(k?C/k:0),a?.(M,p[M])}return p}function Ir(n){let e=t=>Number(t.toPrecision(5));return{sizes:n.sizes,layers:n.layers.map(t=>({w:Array.from(t.w,e),b:Array.from(t.b,e)}))}}function Or(n){return{sizes:n.sizes,layers:n.layers.map((e,t)=>({nIn:n.sizes[t],nOut:n.sizes[t+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}var Fr=n=>n.layers.reduce((e,t)=>e+t.w.length+t.b.length,0);function Dr({low:n=36,high:e=84,step:t=12,velocities:s=[40,80,120],held:r=1.2,gap:o=.6,legato:a=!0,swell:l=!0}={}){let i=[],d=[],h=.2;for(let m=n;m<=e;m+=t)for(let c of s)i.push({t:h,end:h+r,n:m,vel:c}),d.push({label:`note ${m} at velocity ${c}`,kind:"note",n:m,vel:c,t0:h,t1:h+r+o}),h+=r+o;let u=Math.round((n+e)/2/12)*12,p=h;for(let m=0;m<4;m++)i.push({t:h,end:h+.12,n:u+[0,4,7,12][m],vel:96}),h+=.3;if(d.push({label:"staccato",kind:"staccato",t0:p,t1:h+o}),h+=o,a){let m=h,c=[u,u+2,u+4,u+7,u+4,u];c.forEach((g,y)=>{i.push({t:h,end:h+.5+(y<c.length-1?.08:0),n:g,vel:90}),h+=.5}),d.push({label:"legato line",kind:"legato",t0:m,t1:h+o}),h+=.4+o}if(l){let m=[];for(let c=0;c<=20;c++)m.push({t:c*.15,v:.15+.85*Math.sin(Math.PI*c/20)});i.push({t:h,end:h+3,n:u,vel:90,press:m}),d.push({label:"swell",kind:"swell",n:u,t0:h,t1:h+3+o}),h+=3+o}return{notes:i,passages:d,seconds:h+1}}function Rr(n,e,t){return t.map(s=>({passage:s,samples:n.slice(Math.round(s.t0*e),Math.min(n.length,Math.round(s.t1*e)))}))}function Br(n,e,t,s={}){let r=[];for(let{passage:o,samples:a}of Rr(n,e,t.passages)){if(a.length<e*.1)continue;let l={...s,articulation:o.kind};o.kind==="note"&&(l.note=o.n,l.velocity=o.vel),o.kind==="swell"&&(l.note=o.n),r.push(ln(a,e,l))}return{study:mt(r,{name:s.name??s.title??"Study"}),sources:r}}var gt=(n,e=1)=>Math.round(n*10**e)/10**e;function ts(n,{item:e=null,hz:t=100}={}){let{analysis:s,notes:r,meta:o}=n,a=Math.max(1,Math.round(1/t/s.hopSeconds)),l=[];for(let i of r){if(i.pitch===null||i.t1-i.t0<.1||typeof o.note=="number"&&Math.abs(i.pitch-o.note)>.8)continue;let d=[],h=[],u=[],p=[];for(let m=i.start;m<i.end;m+=a){let c=s.frames[m];d.push(c.voiced?gt(Ie(c.f0),2):null),h.push(gt(c.db)),u.push(Array.from(c.harm,g=>g>-110?gt(g-c.db):null)),p.push(Array.from(c.noise,g=>g>-110?gt(g-c.db):null))}l.push({format:"fieldwork-note-features",formatVersion:1,item:e?{id:e.id,title:e.title,licence:e.licence,route:e.route,weight:o.weight??1}:null,about:{instrument:o.instrument??null,synth:o.synth??null,patch:o.patch??null,articulation:o.articulation??null},control:{pitch:gt(i.pitch,2),velocity:o.velocity??null,legatoIn:i.legatoIn,seconds:gt(i.t1-i.t0,3)},frames:{hz:1/(a*s.hopSeconds),f0:d,level:h,harm:u,noise:p,harmonics:xe,bands:ue}})}return l}function jr(n,{id:e=globalThis.crypto?.randomUUID?.()??`study-${Date.now()}`,savedAt:t=new Date().toISOString()}={}){let s=n.route==="open";return{envelope:"enkerli-library-item",envelopeVersion:1,id:e,kind:"patch",format:"fieldwork-study",formatVersion:n.formatVersion??1,title:n.name,creator:"fieldwork",app:"fieldwork",savedAt:t,provenance:{generator:{app:"fieldwork",version:"0.1"},sources:(n.learnedFrom??[]).map(r=>({name:r.title??r.id??"recording",licenseClaim:r.licence??"NOASSERTION",licenseStatus:s?"verified":"unverified",...r.id?{licenseEvidence:`Fieldwork catalogue entry ${r.id}`}:{}})),license:s?"CC0-1.0":"NOASSERTION"},facets:{sound:n.kind,low:n.range.low,high:n.range.high,notes:n.heard.notes,route:n.route??"private",...n.check?{check:n.check.score}:{},...s?{}:{localOnly:!0}},tags:["fieldwork","study",n.route??"private"],payload:n}}var zi="fieldwork-shape-model",qr=["pitch","velocity","time","loudness","slurred"],ns=xe+ue.length,Xe=30;function Vr({pitch:n,velocity:e=90,t=.3,loudness:s=0,slurred:r=!1}){return[(n-60)/24,(e-64)/64,Math.log2(Math.max(0,t)+.01)/6,Math.max(-60,Math.min(6,s))/30,r?1:0]}function Ti(n,{every:e=3,limit:t=8e3}={}){let s=[];for(let r of n){let{level:o,harm:a,noise:l,hz:i}=r.frames,d=Math.max(...o),h=r.control.velocity??90,u=r.item?.weight??1;for(let p=0;p<o.length;p+=e){if(o[p]<d-45)continue;let m=new Float64Array(ns),c=new Uint8Array(ns),g=0;for(let y=0;y<xe;y++){let M=a[p][y];M!==null&&M>-90&&(m[y]=M/Xe,c[y]=1,g++)}for(let y=0;y<ue.length;y++){let M=l[p][y];M!==null&&M>-90&&(m[xe+y]=M/Xe,c[xe+y]=1)}g<2||s.push({x:Vr({pitch:r.control.pitch,velocity:h,t:p/i,loudness:o[p]-d,slurred:r.control.legatoIn}),y:m,mask:c,weight:u,key:Math.round(r.control.pitch)})}}if(s.length>t){let r=s.length/t;return Array.from({length:t},(o,a)=>s[Math.floor(a*r)])}return s}function Wr(n,{hidden:e=40,epochs:t=40,seed:s=7,about:r={}}={}){let o=Ti(n);if(o.length<50)throw new Error("too few frames to train a shape model (at least 50 needed)");let a=Nr([qr.length,e,e,ns],s),l=Pr(a,o,{epochs:t,rate:.004,seed:s+4}),i=[...new Set(o.map(d=>d.key))].sort((d,h)=>d-h);return{format:zi,formatVersion:1,inputs:qr,outputs:{harmonics:xe,bands:ue.length,unitDb:Xe},net:Ir(a),trainedOn:{notes:n.length,frames:o.length,keys:i,parameters:Fr(a),...r},loss:{first:It(l[0]*Xe*Xe),last:It(l[l.length-1]*Xe*Xe),unit:"mean squared dB"}}}var It=n=>Math.round(n*10)/10,Hr=new WeakMap;function Ot(n,e){let t=Hr.get(n);t||(t=Or(n.net),Hr.set(n,t));let s=es(t,Vr(e)),r=new Float64Array(xe),o=new Float64Array(ue.length);for(let a=0;a<xe;a++)r[a]=s[a]*Xe;for(let a=0;a<ue.length;a++)o[a]=s[xe+a]*Xe;return{harm:r,noise:o}}function Ur(n,{epochs:e=30}={}){let t=n.flatMap(i=>ts(i).map(d=>({...d,source:i}))),r=[...new Set(t.filter(i=>!i.control.legatoIn&&i.control.seconds>=.25).map(i=>Math.round(i.control.pitch)))].sort((i,d)=>i-d).slice(1,-1),o=[];for(let i of r){let d=t.filter(y=>Math.round(y.control.pitch)!==i),h=t.filter(y=>Math.round(y.control.pitch)===i&&!y.control.legatoIn&&y.control.seconds>=.25);if(!h.length)continue;let u=Wr(d,{epochs:e}),p=mt(n.map(y=>({...y,notes:y.notes.filter(M=>M.pitch===null||Math.round(M.pitch)!==i)})).filter(y=>y.notes.some(M=>M.pitch!==null)),{name:"held out"}),m=0,c=0,g=0;for(let y of h){let{level:M,harm:C,hz:k}=y.frames,A=Math.max(...M);for(let N=0;N<M.length;N+=2){if(M[N]<A-20)continue;let S=C[N],B=Ot(u,{pitch:y.control.pitch,velocity:y.control.velocity??90,t:N/k,loudness:M[N]-A,slurred:!1}).harm,_=ss(p,y.control.pitch),F=_r(S,B),q=_r(S,_);F===null||q===null||(m+=F,c+=q,g++)}}g&&o.push({hidden:i,frames:g,model:It(m/g),study:It(c/g)})}let a=o.reduce((i,d)=>i+d.frames,0),l=i=>a?It(o.reduce((d,h)=>d+h[i]*h.frames,0)/a):null;return{rows:o,model:l("model"),study:l("study")}}function ss(n,e){let t=new Float64Array(xe);for(let[s,r]of cn(n,e))for(let o=0;o<xe;o++)t[o]+=r*(s.harm[o]>-110?s.harm[o]:-120);return t}function _r(n,e){let t=-1/0;for(let o of n)o!==null&&o>t&&(t=o);let s=[];for(let o=0;o<Math.min(n.length,24);o++)n[o]!==null&&n[o]>t-50&&s.push(o);if(s.length<3)return null;let r=s.reduce((o,a)=>o+(n[a]-Math.max(-120,e[a])),0)/s.length;return s.reduce((o,a)=>o+Math.abs(n[a]-Math.max(-120,e[a])-r),0)/s.length}function Gr(n,e,t={}){let s=e.flatMap(r=>ts(r,{item:r.meta?.id?{id:r.meta.id,title:r.meta.title,licence:r.meta.licence,route:r.meta.route,weight:r.meta.weight??1}:null}));return n.shape=Wr(s,t),n}var Ft=64,qe=40,Kr=n=>Math.exp(n*.11512925464970229),Yr=n=>440*Math.pow(2,(n-69)/12),hn={brightness:{label:"Brightness",what:"tilts the harmonics: up to 6 dB per octave brighter or darker"},breath:{label:"Breath",what:"the noise under the harmonics, up to 18 dB more or less"},attack:{label:"Attack",what:"the attack time, up to four times longer or shorter"},release:{label:"Release",what:"the release time, up to four times longer or shorter"},vibrato:{label:"Vibrato",what:"none at \u22121, the learned vibrato at 0, twice as deep at 1"},stretch:{label:"Stretch",what:"stretches the harmonics apart, as a stiffer string does (bell-like at 1)"}},os=class{constructor(e,t){this.g=Math.tan(Math.PI*Math.min(t,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let t=this.a1*(this.s1+this.g*(e-this.s2)),s=this.s2+this.g*t;return this.s1=2*t-this.s1,this.s2=2*s-this.s2,t*this.k*2}},dn=class{constructor(e,t){this.sr=e,this.active=!1,this.rand=Nt(t),this.re=new Float64Array(qe),this.im=new Float64Array(qe),this.amp=new Float64Array(qe),this.target=new Float64Array(qe),this.bands=ue.map(s=>new os(e,s)),this.bandAmp=new Float64Array(ue.length),this.bandTarget=new Float64Array(ue.length),this.harmDb=new Float64Array(qe)}},Dt=class{constructor(e,{voices:t=8,study:s=null}={}){this.sr=e,this.voices=Array.from({length:t},(a,l)=>new dn(e,101+l)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let r=new dn(e,7),o=Math.round(e*.5);this.bandNorm=r.bands.map((a,l)=>{if(ue[l]>e*.45)return 0;let i=0;for(let d=0;d<o;d++){let h=a.tick(r.rand()*2-1);d>2e3&&(i+=h*h)}return 1/Math.sqrt(i/(o-2e3))}),s&&this.load(s)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,t){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,t)))}midi(e){let t=e[0]&240,s=e[1]??0,r=e[2]??0;t===144&&r>0?this.noteOn(s,r):t===128||t===144&&r===0?this.noteOff(s):t===176?s===1?this.mod=r/127:s===2||s===11?this.expression=r/127:s===74?this.controls.brightness=(r-64)/63:s===68?this.legato=r>=64:(s===120||s===123)&&this.allOff(s===120):t===224&&(this.bend=((r<<7|s)-8192)/8192*2)}noteOn(e,t=100){if(!this.study)return;let s=this.study;if(this.legato&&this.held.length){let o=this.voices.find(a=>a.active&&!a.released&&a.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let r=this.voices.find(o=>!o.active)??this.voices.reduce((o,a)=>o.level<a.level?o:a);r.active=!0,r.released=!1,r.note=e,r.pitch=e,r.from=e,r.glideT=1e9,r.vel=t,r.t=0,r.relT=0,r.relLevel=1,r.level=0,r.blip=1e9,r.vibPhase=0,r.slurred=!1,r.env=0,r.scoop=s.scoop?.cents??0;for(let o=0;o<qe;o++)r.re[o]=1,r.im[o]=0,r.amp[o]=0;r.bandAmp.fill(0);for(let o of r.bands)o.s1=0,o.s2=0}noteOff(e){let t=this.held.lastIndexOf(e);if(t>=0&&this.held.splice(t,1),this.legato&&this.held.length){let s=this.voices.find(r=>r.active&&!r.released&&r.note===e);if(s){s.note=this.held[this.held.length-1],s.from=s.pitch,s.glideT=0;return}}for(let s of this.voices)s.active&&!s.released&&s.note===e&&(s.released=!0,s.relT=0,s.relLevel=s.env??1)}allOff(e=!1){this.held=[];for(let t of this.voices)e?t.active=!1:t.active&&(t.released=!0,t.relT=0,t.relLevel=t.env??1)}render(e,t=0,s=e.length){for(let r=t;r<s;r+=Ft){let o=Math.min(s,r+Ft),a=o-r;for(let l of this.voices)l.active&&this.block(l,e,r,a)}}block(e,t,s,r){let o=this.study,a=this.controls,l=this.sr,i=r/l;if(e.glideT<1e8){e.glideT+=i;let b=Math.max(.005,o.glide||.06),f=1-Math.exp(-e.glideT/(b/3));e.pitch=e.from+(e.note-e.from)*f,f>.999&&(e.glideT=1e9)}else e.pitch=e.note;let d=Math.max(.005,o.scoop?.seconds||.03),h=e.scoop*Math.exp(-e.t/(d/3)),u=o.vibrato||{rate:0,depth:0,delay:0},p=(u.depth||(this.mod>0?20:0))*Math.max(0,1+a.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-u.delay)/.3));e.vibPhase+=2*Math.PI*(u.rate||5.5)*i;let m=h+p*Math.sin(e.vibPhase)+this.bend*100,c=Yr(e.pitch+m/100),g=cn(o,e.pitch),y=g[0][0],M=g.reduce((b,[f,E])=>b+f.velocity*E,0),C=g.reduce((b,[f,E])=>b+f.levelDb*E,0),k=b=>g.reduce((f,[E,P])=>f+E.envelope[b]*P,0),A=e.vel-M,N=Math.max(.002,k("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*A)*Math.pow(4,a.attack)),S=Math.max(.01,k("release")*Math.pow(4,a.release)),B=y.kind==="struck",_;if(e.t<N){let b=e.t/N;_=1-(1-b)*(1-b)}else if(B)_=1;else{let b=k("sustain"),f=Math.max(.005,k("decay"));_=b+(1-b)*Math.exp(-(e.t-N)/f)}let F=!!(o.shape&&this.useShape);B&&!e.released&&(F||!y.harmDecay)&&(_*=Math.exp(-Math.max(0,e.t-N)/Math.max(.05,k("decay")))),e.env=_;let q=_;e.released&&(q=e.relLevel*Math.exp(-e.relT/S),e.relT+=i);let V=Math.max(.001,this.expression),te=(o.dynamics?.dbPerVelocity??.3)*A+20*Math.log10(V),J=(F?0:(o.brightness?.perDb||0)*te)+a.brightness*6,U=F?Ot(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,q*V)),slurred:e.slurred}):null,Z=Math.exp(-e.t/Math.max(.015,N)),x=Math.max(0,(o.inharmonicity||0)+a.stretch*(a.stretch>0?.002:0)+(a.stretch<0?a.stretch*(o.inharmonicity||0):0)),T=C+te+20*Math.log10(Math.max(1e-6,q))+20*Math.log10(this.gain),L=l*.47,I=0;for(let b=1;b<=qe;b++){let f=b*c*Math.sqrt(1+x*b*b);if(f>=L)break;I=b;let E=0;if(U)E=b<=U.harm.length?U.harm[b-1]:U.harm[U.harm.length-1]-12*Math.log2(b/U.harm.length);else for(let[R,W]of g){let K=f/Yr(R.pitch),G=Math.min(1,Math.abs(e.pitch-R.pitch)/12),D=b+(K-b)*G;E+=W*(rs(R.harm,D)+rs(R.attackDelta,D,!0)*Z+(B&&R.harmDecay?rs(R.harmDecay,D,!0)*Math.max(0,e.t-N):0))}E+=J*Math.log2(b),e.target[b-1]=E>-100?Kr(E+T):0;let P=2*Math.PI*f/l;e.c=e.c||new Float64Array(qe),e.s=e.s||new Float64Array(qe),e.c[b-1]=Math.cos(P),e.s[b-1]=Math.sin(P)}for(let b=0;b<ue.length;b++){let f=0;if(U)f=U.noise[b];else for(let[E,P]of g)f+=P*(E.noise[b]+(E.noiseAttack[b]-E.noise[b])*Z);e.blip<.15&&(f+=6*(1-e.blip/.15)),f+=a.breath*18,e.bandTarget[b]=f>-100&&this.bandNorm[b]?Kr(f+T)*this.bandNorm[b]:0}e.blip<1e8&&(e.blip+=i);for(let b=0;b<r;b++){let f=0,E=(b+1)/r;for(let R=0;R<I;R++){let W=e.re[R],K=e.im[R],G=e.c[R],D=e.s[R];e.re[R]=W*G-K*D,e.im[R]=W*D+K*G,f+=(e.amp[R]+(e.target[R]-e.amp[R])*E)*e.im[R]}let P=e.rand()*2-1;for(let R=0;R<ue.length;R++){let W=e.bandAmp[R]+(e.bandTarget[R]-e.bandAmp[R])*E;W>0&&(f+=W*e.bands[R].tick(P))}t[s+b]+=f}for(let b=0;b<qe;b++){e.amp[b]=b<I?e.target[b]:0;let f=Math.hypot(e.re[b],e.im[b])||1;e.re[b]/=f,e.im[b]/=f}for(let b=0;b<ue.length;b++)e.bandAmp[b]=e.bandTarget[b];e.t+=i,e.level=T,(e.released&&(T<-90||e.relT>S*12)||B&&e.t-i>N&&T<-95)&&(e.active=!1)}};function rs(n,e,t=!1){if(!n)return 0;let s=n.length;if(t){let d=Math.max(1,Math.min(s,e)),h=Math.floor(d)-1,u=d-Math.floor(d);return(n[h]??0)+((n[Math.min(s-1,h+1)]??0)-(n[h]??0))*u}if(e<=1)return n[0]??-120;let r=s;for(;r>1&&!(n[r-1]>-110);)r--;if(e>=r)return(n[r-1]??-120)-12*Math.log2(e/r);let o=Math.floor(e)-1,a=e-Math.floor(e),l=n[o],i=n[o+1];return l>-110?i>-110?l+(i-l)*a:a<.5?l:-120:a>.5?i:-120}function as(n,e,{sampleRate:t=44100,controls:s={},legato:r=!1,tail:o=1.5,gain:a=1,expression:l,useShape:i=!0}={}){let d=new Dt(t,{study:n});d.useShape=i,d.legato=r,d.gain=a;for(let[c,g]of Object.entries(s))d.setControl(c,g);let h=[];for(let c of e){h.push({t:c.t,on:!0,n:c.n,vel:c.vel??100,legato:c.legato??r,press:!!c.press?.length}),h.push({t:c.end,on:!1,n:c.n});for(let g of c.press??[])h.push({t:c.t+g.t,expr:g.v});for(let g of c.bend??[])h.push({t:c.t+g.t,bend:g.v})}for(let c of l??[])h.push({t:c.t,expr:c.v});h.sort((c,g)=>c.t-g.t||(c.on===!1?-1:1));let u=Math.max(0,...e.map(c=>c.end))+o,p=new Float32Array(Math.ceil(u*t)),m=0;for(let c=0;c<p.length;c+=Ft){let g=(c+Ft)/t;for(;m<h.length&&h[m].t<g;){let y=h[m++];y.on===!0?(d.legato=y.legato,!y.press&&!l&&(d.expression=1),d.noteOn(y.n,y.vel)):y.on===!1?d.noteOff(y.n):y.expr!==void 0?d.expression=y.expr:y.bend!==void 0&&(d.bend=y.bend)}d.render(p,c,Math.min(p.length,c+Ft))}return p}function is(n){let e=Math.round((n.range.low+n.range.high)/2),t=[],s=.1,r=n.kind==="struck";for(let a of[40,80,120])t.push({t:s,end:s+.7,n:e,vel:a,part:"attack"}),s+=.9;s+=.2;for(let[a,l]of[0,2,4,5,7,5,4,2,0].entries())t.push({t:s,end:s+.36,n:e+l,vel:90,legato:!r&&a>0,part:"legato"}),s+=.3;s+=.6;for(let a of[0,4,7,12,7,4,0])t.push({t:s,end:s+.09,n:e+a,vel:100,part:"staccato"}),s+=.18;s+=.5;let o=[];for(let a=0;a<=24;a++)o.push({t:a*.125,v:.12+.88*Math.sin(Math.PI*a/24)});return t.push({t:s,end:s+3,n:e,vel:90,press:o,part:"swell"}),s+=3.4,t.push({t:s,end:s+2.5,n:e+7,vel:100,part:"long"}),t}var Fe=n=>Math.round(n*10)/10,He=n=>n<1?`${Math.round(n*1e3)} ms`:`${Fe(n)} s`,Ni=n=>["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"][(Math.round(n)%12+12)%12]+(Math.floor(Math.round(n)/12)-1),Jr=ht;function ls(n){let e=Jr(n),t=[],s=e.harm,r=s.slice(0,10).filter((c,g)=>g%2===0&&g>0),o=s.slice(0,10).filter((c,g)=>g%2===1),a=pn(r)-pn(o),l=Zn(s),i=s.findIndex((c,g)=>g>0&&c<s[0]-40);t.push({about:"harmonics",heard:`Around ${Ni(e.note)}, the harmonics fall by about ${Fe(-l)} dB per octave${i>0?`, and by the ${i+1}th they are 40 dB under the fundamental`:""}${Math.abs(a)>4?`; the ${a>0?"odd":"even"} harmonics are ${Fe(Math.abs(a))} dB stronger than the ${a>0?"even":"odd"} ones`:""}.`,lesson:Math.abs(a)>4&&a>0?"Strong odd harmonics sound hollow, as a clarinet's low register or a square wave does. Weak even ones are what gives it that colour.":l>-6?"A gentle fall means a bright, buzzy sound, near a sawtooth (\u22126 dB per octave).":l<-12?"A steep fall means a dark, round sound, nearer a sine than a sawtooth.":"A fall between a sawtooth's and a triangle's: present but not harsh.",tryIt:Math.abs(a)>4&&a>0?"On a subtractive synth: start from a square or pulse wave, then a low-pass filter to set how fast the harmonics fall.":"On a subtractive synth: a sawtooth into a low-pass filter; lower the cutoff until the fall matches."});let d=n.brightness?.perDb??0;Math.abs(d)>.01&&t.push({about:"brightness and loudness",heard:`For every 10 dB louder, the harmonics fall ${Fe(Math.abs(d)*10)} dB per octave ${d>0?"less":"more"} steeply: the sound gets ${d>0?"brighter":"darker"} as it gets louder.`,lesson:d>0?"Acoustic instruments nearly all do this, which is why a loud note isn't just a quiet one turned up. Jean-Claude Risset found it was the key to a convincing trumpet (1960s).":"Darker when louder is unusual; it can come from a filter or a mute, or from the recording.",tryIt:"Send velocity, and breath or expression, to the filter cutoff as well as to the level."});let h=e.envelope;if(t.push({about:"envelope",heard:e.kind==="struck"?`Each note starts in ${He(h.attack)} and then fades, falling to about a third every ${He(h.decay)}; it doesn't hold a level.`:`Each note starts in ${He(h.attack)}, settles to ${Math.round(h.sustain*100)}% of its peak in ${He(h.decay)}, holds, and fades in ${He(h.release*2.3)} once released.`,lesson:e.kind==="struck"?"A struck or plucked sound has its energy given once, at the start; nothing feeds it after.":"A blown or bowed sound is fed all the time it plays, so it can hold and swell.",tryIt:e.kind==="struck"?"Sustain at zero, decay long, release a little shorter than the decay.":`Attack ${He(h.attack)}, decay ${He(h.decay)}, sustain ${Math.round(h.sustain*100)}%, release ${He(h.release*2.3)}.`}),e.harmDecay){let c=e.harmDecay[0],g=0;for(let M=9;M>=3;M--)if(e.harmDecay[M]<0&&e.harm[M]>-100){g=M;break}let y=g?e.harmDecay[g]:c;g&&t.push({about:"how the colour fades",heard:`The fundamental fades at ${Fe(-c)} dB a second, the ${g+1}th harmonic at ${Fe(-y)} dB a second.`,lesson:y<c?"High harmonics dying first is why a struck note gets rounder as it rings.":"Here the high harmonics last as long as the low ones, a glassy, bell-like trait.",tryIt:"An envelope on the filter cutoff that closes over the note's length."})}let u=pn(e.attackDelta.slice(4,16));Math.abs(u)>3&&t.push({about:"attack colour",heard:`During the attack, the upper harmonics are ${Fe(Math.abs(u))} dB ${u>0?"stronger":"weaker"} than in the body of the note.`,lesson:u>0?"A bright attack that settles reads as a hit or a pluck: the ear finds the start by its brightness.":"Upper harmonics arriving late is how brass and bowed strings speak: the sound blooms.",tryIt:u>0?"A short, fast filter envelope on top of the amplitude envelope.":"A filter envelope with a slower attack than the amplitude's."});let p=Math.max(...e.noise),m=Math.max(...e.noiseAttack);return t.push({about:"noise",heard:`The noise between the harmonics sits ${Fe(-p)} dB under them in the body${m>p+3?`, and rises to ${Fe(-m)} dB under them at the attack`:""}.`,lesson:p>-25?"That much noise is breath or bow: part of the sound, not a flaw.":m>p+3?"Noise mostly at the start is the hammer, the pick or the tongue: a short chiff that the ear uses to hear the attack.":"Very little noise: a clean, synthetic or close-miked sound.",tryIt:"Mix in filtered noise; for a chiff, give the noise its own short envelope."}),n.vibrato?.rate>0&&t.push({about:"vibrato",heard:`Vibrato at ${Fe(n.vibrato.rate)} Hz, ${Math.round(n.vibrato.depth)} cents deep${n.vibrato.delay>.05?`, setting in after ${He(n.vibrato.delay)}`:""}.`,lesson:"Players usually let vibrato in after the note is established; a delayed, slightly irregular vibrato sounds played rather than applied.",tryIt:"An LFO on pitch at that rate, with a delay or a fade-in, on the mod wheel."}),Math.abs(n.scoop?.cents??0)>8&&t.push({about:"how notes start in pitch",heard:`Notes begin ${Math.round(Math.abs(n.scoop.cents))} cents ${n.scoop.cents<0?"flat":"sharp"} and settle in ${He(n.scoop.seconds)}.`,lesson:"A small scoop at the start is part of a wind or voice attack; without it a sampled note can sound stiff.",tryIt:"A short pitch envelope at the start of each note."}),n.inharmonicity>1e-4&&t.push({about:"stretched harmonics",heard:`The harmonics are stretched apart (B = ${n.inharmonicity.toExponential(1)}): the 10th sits ${Fe(1200*Math.log2(Math.sqrt(1+n.inharmonicity*100)))} cents above 10 times the fundamental.`,lesson:"A stiff string's harmonics run sharp; it is why pianos are tuned with stretched octaves, and part of what sounds like a piano.",tryIt:"FM with a ratio slightly off a whole number, or an additive synth's stretch control."}),t}var pn=n=>{let e=n.filter(t=>Number.isFinite(t)&&t>-110);return e.length?e.reduce((t,s)=>t+s,0)/e.length:0};function cs(n){let e=Jr(n),t=e.harm,s=3,r=-1e9;for(let c=3;c<=18;c++)(t[c-1]??-120)>r&&(r=t[c-1],s=c);let o=t.map(c=>c>-110?10**(c/10):0),a=o.reduce((c,g)=>c+g,0)||1,i=o.slice(4).reduce((c,g)=>c+g,0)/a,d=(c,g,y)=>Math.max(g,Math.min(y,c)),h=e.kind==="struck"?e.envelope.decay*6.9:6,u=e.harmDecay,p=u&&u[s-1]<0?60/-u[s-1]:h/2,m=pn(e.attackDelta.slice(4,16));return{body:_e(d(1-i*1.4,.05,1)),bell:_e(d(i*2,0,1)),ratio:s,stretch:_e(d(n.inharmonicity/.002,0,1)),strike:_e(d(.3+m/20+(Math.max(...e.noiseAttack)+40)/80,0,1)),decay:_e(d(h*.43,.25,9)),ring:_e(d(p*.43,.06,3)),release:_e(d(e.envelope.release*3.4,.04,2)),shimmer:.2,space:.15,tremolo:_e(d(n.vibrato?.depth?n.vibrato.depth/60:.05,0,1)),sustain:_e(e.kind==="struck"?.02:d(e.envelope.sustain,0,1)),slide:.8,press:.7,breath:_e(d(.4+(Math.max(...e.noise)+40)/60,0,1)),velocity:.75,trim:1}}var _e=n=>Math.round(n*100)/100;function Xr(n,e,t){let s=[];for(let r=0;r+e<=n.length;r+=t)s.push(on(n,r,e));return s}function Pi(n,e,t){let s=Math.min(n.length,e.length),r=0,o=0;for(let a of[512,2048,8192]){if(s<a)continue;let l=Xr(n.subarray(0,s),a,a/2),i=Xr(e.subarray(0,s),a,a/2);for(let d=0;d<Math.min(l.length,i.length);d++){let h=Le(Math.max(...l[d])),u=Le(Math.max(...i[d])),p=Math.max(h,u)-60;if(Math.max(h,u)<-70)continue;let m=0,c=Math.floor(Math.min(l[d].length,l[d].length*16e3/(t/2)));for(let g=1;g<c;g++)m+=Math.abs(Math.max(p,Le(l[d][g]))-Math.max(p,Le(i[d][g])));r+=m/c,o++}}return o?r/o:0}function Ii(n,e,t){let s=Math.round(t*.01),r=Math.min(n.length,e.length),o=0,a=0,l=(i,d)=>{let h=0;for(let u=d;u<d+s;u++)h+=i[u]*i[u];return Le(Math.sqrt(h/s))};for(let i=0;i+s<=r;i+=s){let d=l(n,i),h=l(e,i),u=Math.max(d,h)-50;Math.max(d,h)<-70||(o+=Math.abs(Math.max(u,d)-Math.max(u,h)),a++)}return a?o/a:0}function Zr(n,e,t){let s=Pi(n,e,t),r=Ii(n,e,t),o=Math.max(0,Math.min(100,100-3*s-2*r));return{score:Math.round(o),colour:Math.round(s*10)/10,envelope:Math.round(r*10)/10}}var Oi="fieldwork-item";var Fi=new Set(["CC0-1.0","PDM-1.0","public-domain"]);function eo(n){if(!n)return"NOASSERTION";let e=String(n).trim(),t=e.toLowerCase().replace(/[\s_]+/g," ");return/^cc0\b|cc zero|creative commons zero/.test(t)?"CC0-1.0":/public domain mark|^pdm\b/.test(t)?"PDM-1.0":/^(pd|public domain)\b|^pd-/.test(t)?"public-domain":e}var Di=["audio","midi","score","patch","take","probe","study"],Qr=["overall","sound","playing","fit","labels"],Ri=["instrument","family","note","piece","composer","description","patch","synth","articulation"];function un(n){if(!Di.includes(n.kind))throw new Error(`unknown kind: ${n.kind}`);if(n.route!=="open"&&n.route!=="private")throw new Error("route must be open or private");return{format:Oi,formatVersion:1,id:n.id??(n.sha256?`sha256:${n.sha256.slice(0,32)}`:Bi()),kind:n.kind,title:n.title,route:n.route,path:n.path??null,sha256:n.sha256??null,bytes:n.bytes??null,mediaType:n.mediaType??null,licence:eo(n.licence),source:{name:null,url:null,author:null,evidence:null,...n.source??{}},gathered:{at:n.gathered?.at??new Date().toISOString(),by:n.gathered?.by??"fieldwork"},about:{...n.about??{}},ratings:[...n.ratings??[]],tags:[...n.tags??[]],...n.consent?{consent:n.consent}:{},localOnly:n.route==="private"?!0:!!n.localOnly}}function Bi(){let n=globalThis.crypto;return n?.randomUUID?n.randomUUID():`id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}function ji(n){let e=[];return n.route!=="open"&&e.push("it was gathered on the private route"),n.localOnly&&e.push("it is marked local only"),Fi.has(eo(n.licence))||e.push(`its licence (${n.licence||"none"}) is not public domain or CC0`),n.source?.name||e.push("it does not say where it came from"),!n.source?.url&&!n.source?.evidence&&e.push("nothing records why its licence is believed (a page or a note)"),Ri.some(t=>n.about?.[t]!==void 0&&n.about[t]!==null&&n.about[t]!=="")||e.push("it says too little about itself (no instrument, note, piece, patch or description)"),n.kind==="take"&&n.consent?.open!==!0&&e.push("it is a take, and its musicker hasn't opened it to the open model"),{ok:e.length===0,reasons:e}}function fn(n){let e=un({...n,route:"open"}),t=ji(e);return t.ok?{route:"open",reasons:[]}:{route:"private",reasons:t.reasons}}function to(n,e,t,s="you"){if(!Qr.includes(e))throw new Error(`a rating is on one of: ${Qr.join(", ")}`);let r=Math.max(1,Math.min(5,Math.round(t))),o=n.ratings.filter(a=>!(a.on===e&&a.by===s));return o.push({on:e,value:r,by:s,at:new Date().toISOString()}),{...n,ratings:o}}function no(n){let e=String(n).split(/[\\/]/).pop().replace(/\.[^.]+$/,""),t={},s=e.match(/(?:^|[^A-Za-z])([A-Ga-g])(#|s|b)?(-?\d)(?![0-9])/);if(s){let o={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[s[1].toLowerCase()],a=s[2]==="#"||s[2]==="s"?1:s[2]==="b"?-1:0;t.note=12*(Number(s[3])+1)+o+a}let r=e.match(/(?:^|[^a-z])(ppp|pp|p|mp|mf|f|ff|fff)(?:[^a-z]|$)/i);return r&&(t.dynamic=r[1].toLowerCase()),t}function so(n,e,{float:t=!1}={}){let s=Array.isArray(n)?n:[n],r=s.length,o=s[0].length,a=t?32:16,l=a/8,i=o*r*l,d=new Uint8Array(44+i),h=new DataView(d.buffer),u=(m,c)=>{for(let g=0;g<4;g++)d[m+g]=c.charCodeAt(g)};u(0,"RIFF"),h.setUint32(4,36+i,!0),u(8,"WAVE"),u(12,"fmt "),h.setUint32(16,16,!0),h.setUint16(20,t?3:1,!0),h.setUint16(22,r,!0),h.setUint32(24,e,!0),h.setUint32(28,e*r*l,!0),h.setUint16(32,r*l,!0),h.setUint16(34,a,!0),u(36,"data"),h.setUint32(40,i,!0);let p=44;for(let m=0;m<o;m++)for(let c=0;c<r;c++,p+=l){let g=s[c][m];t?h.setFloat32(p,g,!0):h.setInt16(p,Math.max(-32768,Math.min(32767,Math.round(g*32767))),!0)}return d}var ro=`/**
 * @enkerli/ui \u2014 shared component classes over the tokens.
 * The primitives every suite app keeps reinventing inline; using these
 * IS the design-language alignment.
 */

/* Hidden means hidden: a component's own display (a flex row, a grid) never brings
   back something a page hid. Under the suite's roots, and on the shared controls
   wherever they stand. */
:is(.es-app, .mtf, .es-slider, .es-range, .es-seg, .es-tabs, .es-title, .es-toggle, .es-meter, .es-ribbons, .es-piano-roll-bar, .es-chords, .es-set, .es-card) [hidden],
:is(.es-slider, .es-range, .es-seg, .es-tabs, .es-title, .es-toggle, .es-meter, .es-ribbons, .es-piano-roll-bar, .es-chords, .es-set, .es-card)[hidden] { display: none !important; }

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
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 999px;
  transition: background var(--es-motion-fast), color var(--es-motion-fast);
}
.es-btn:hover { background: var(--es-bg-sunken); }
/* Ink, not the piece's accent: the accent is kept for what is a piece's own (packages/ui/DESIGN.md). */
.es-btn.es-primary {
  background: var(--es-fg);
  color: var(--es-bg);
  border-color: var(--es-fg);
}
.es-btn.es-big { min-height: 44px; padding: 0 var(--es-space-4); }
.es-btn.es-quiet { border-color: transparent; background: transparent; }
.es-btn.es-quiet:hover { background: var(--es-bg-sunken); }
/* State that shows (DESIGN.md: visibility of state): a pressed toggle or a checked radio button looks
   pressed in every app, and a disabled control looks unavailable. Apps may restyle either, never drop it. */
.es-btn[aria-pressed="true"],
.es-btn[aria-checked="true"] {
  background: var(--es-fg);
  color: var(--es-bg);
  border-color: var(--es-fg);
}
.es-btn:is(.es-primary, [aria-pressed="true"], [aria-checked="true"]):hover { background: var(--es-fg-2); }
.es-btn:disabled,
.es-control:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.es-btn:disabled:hover { background: var(--es-bg-raised); }
.es-btn[aria-pressed="true"]:disabled:hover,
.es-btn.es-primary:disabled:hover { background: var(--es-fg); }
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
  .es-btn.es-small, .es-btn.es-file { min-height: 44px; min-width: 44px; }
  input[type="checkbox"], input[type="radio"] { width: 24px; height: 24px; }
  input[type="range"] { min-height: 44px; }
  .es-link { min-height: 24px; } /* inline text-buttons clear the WCAG floor */
}

/* A page's own field, kept for its value while a suite control stands in its place (components/form-fields.js) */
.es-native { display: none !important; }
.es-form-field { min-width: 0; }
.es-form-field[hidden] { display: none !important; }

/* A file picker that looks like the button it is: <label class="es-btn es-file">Open a take\u2026<input type="file"></label>.
   The input covers the button unseen, so a drop, the keyboard and a screen reader still reach the real thing. */
.es-file { position: relative; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; }
.es-file input[type="file"] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 0; cursor: pointer; }
.es-file input[type="file"]::file-selector-button { width: 100%; height: 100%; cursor: pointer; }
.es-file:has(:focus-visible) { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

.es-control:focus-visible,
.es-btn:focus-visible {
  outline: var(--es-focus-ring);
  outline-offset: var(--es-focus-offset);
}

/* Vane's eyebrow label: small caps over a section */
.es-eyebrow {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--es-fg-muted);
  font-weight: 600;
}

/* \u2500\u2500 The parts a page is laid out with \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.es-card { background: var(--es-bg-raised); border: 1px solid var(--es-border); border-radius: var(--es-radius-lg); padding: 14px 16px; min-width: 0; }
.es-card > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin: 0 0 10px; }
.es-card :is(h2, h3) { margin: 0; font-size: 1rem; font-weight: 700; }
.es-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
.es-note { margin: 0; font-size: var(--es-text-sm); line-height: 1.45; color: var(--es-fg-muted); }
/* a label and the menu, file or field it names */
.es-field { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 0.875rem; min-width: 0; max-width: 100%; }
.es-field > :is(select, input) { max-width: 100%; min-width: 0; font-size: 0.875rem; }
select.es-control, input.es-control { font-size: 0.875rem; }
/* what shows live, and a sentence while it is empty */
.es-well { background: var(--es-bg-sunken); border: 1px solid var(--es-border); border-radius: var(--es-radius-md); color: var(--es-fg-2); min-width: 0; }
.es-empty { display: grid; place-items: center; margin: 0; padding: 12px; text-align: center; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border: 1px solid var(--es-border); border-radius: 999px; background: var(--es-bg-raised); font-size: var(--es-text-sm); color: var(--es-fg-2); }
/* a row of a list: the current one has the piece's accent, as an edge and a bar as well as a colour */
.es-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.es-list-row { box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 48px; padding: 6px 12px; border: 1px solid var(--es-border);
  border-radius: var(--es-radius-sm); background: var(--es-bg-raised); color: var(--es-fg); font: inherit; font-size: 0.875rem; text-align: left; }
button.es-list-row { cursor: pointer; }
button.es-list-row:hover { background: var(--es-bg-sunken); }
.es-list-row:is([aria-current="true"], [aria-selected="true"]) { border-color: var(--es-accent); box-shadow: inset 4px 0 0 var(--es-accent); font-weight: 600; }
.es-list-row:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
.es-dialog { box-sizing: border-box; width: min(34rem, calc(100vw - 24px)); max-height: calc(100vh - 24px); overflow: auto; padding: 18px; border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-lg); background: var(--es-bg-raised); color: var(--es-fg); font-family: var(--es-font-sans); font-size: 0.875rem; }
.es-dialog::backdrop { background: rgb(0 0 0 / 0.4); }
.es-dialog h2 { margin: 0 0 6px; font-size: 1.125rem; }

/* \u2500\u2500 The set a piece plays in (components/set-pill.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.es-set { display: inline-flex; max-width: 100%; }
.es-set-btn { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-height: var(--es-ctl-h); padding: 5px 14px; border: 1px solid var(--es-border-strong);
  border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg); font: 600 0.875rem/1.4 var(--es-font-sans); text-align: left; cursor: pointer; }
.es-set-btn:hover { background: var(--es-bg-sunken); }
.es-set-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-set-btn:disabled { color: var(--es-fg-faint); border-color: var(--es-border); cursor: default; }
.es-set-num { font: 500 0.75rem var(--es-font-mono); color: var(--es-fg-muted); }
.es-set-body { display: flex; flex-wrap: wrap; gap: 14px 18px; margin: 12px 0; }
.es-set-body > :last-child { display: grid; gap: 10px; align-content: start; flex: 1 1 11rem; }
.es-set-ring svg { max-width: 100%; }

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

/* \u2500\u2500 Slider with steppers (components/slider.js), from Vane's patch slider \u2500\u2500
   The stepper and the value field are shared with the range slider below. */
.es-slider { --es-track-h: 8px; --es-thumb: 16px; position: relative; min-width: 0; font-family: var(--es-font-sans); color: var(--es-fg); user-select: none; -webkit-user-select: none; }
.es-slider-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
.es-slider-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--es-fg-2); min-width: 0; overflow-wrap: break-word; }
.es-slider-valwrap { display: inline-flex; align-items: center; gap: 2px; flex: none; }
/* 22 px to the eye at every size, as on Vane (Alex, 27 December): a soft edge and a muted glyph that turns to ink */
.es-stepper {
  position: relative; display: inline-grid; place-items: center; flex: none; box-sizing: border-box; width: 22px; height: 22px; margin: 0; padding: 0;
  border: 1px solid var(--es-border); border-radius: 6px; background: var(--es-bg-raised); color: var(--es-fg-muted);
  font: 400 13px/1 var(--es-font-sans); cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-stepper:hover { color: var(--es-fg); border-color: var(--es-fg-faint); }
.es-stepper:active { background: var(--es-bg-sunken); }
.es-stepper:disabled, .es-stepper[aria-disabled="true"] { color: var(--es-fg-faint); border-color: var(--es-border); background: var(--es-bg-raised); cursor: default; }
.es-stepper:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-slider-val {
  box-sizing: border-box; height: 22px; min-height: 0; max-width: none; margin: 0; padding: 0 6px;
  border: 0; border-bottom: 1px dashed var(--es-fg-faint); border-radius: 6px; background: transparent; color: var(--es-fg);
  font: 400 13px/21px var(--es-font-mono); font-variant-numeric: tabular-nums; text-align: right; user-select: text; -webkit-user-select: text;
}
.es-slider-valwrap .es-slider-val { min-width: 54px; } /* two classes: the frame's body resets min-width on everything */
.es-slider-val:hover, .es-slider-val:focus { background: var(--es-bg-sunken); }
.es-slider-val:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-slider-track {
  position: relative; height: var(--es-track-h); margin: 10px calc(var(--es-thumb) / 2) 8px; border-radius: 999px;
  background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-border-strong); cursor: ew-resize; touch-action: none;
}
.es-slider-track::before { content: ""; position: absolute; inset: -7px calc(var(--es-thumb) / -2); } /* the hit area */
.es-slider-fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: var(--es-slider-hue, var(--es-fg-2)); pointer-events: none; }
.es-slider-thumb {
  position: absolute; top: 50%; box-sizing: border-box; width: var(--es-thumb); height: var(--es-thumb); border-radius: 50%; transform: translate(-50%, -50%);
  background: var(--es-bg-raised); border: 2px solid var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .25); pointer-events: none;
}
.es-slider-track.es-fine .es-slider-thumb { border-style: double; border-width: 4px; }
.es-slider.es-bipolar .es-slider-fill { border-radius: 0; }
.es-slider.es-bipolar .es-slider-track::after { content: ""; position: absolute; left: var(--es-slider-centre, 50%); top: -4px; bottom: -4px; width: 2px; transform: translateX(-50%); background: var(--es-fg-muted); border-radius: 1px; pointer-events: none; }
.es-slider .es-slider-track:focus-visible { outline: var(--es-focus-ring); outline-offset: 7px; }
.es-slider-ends { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--es-fg-muted); }
.es-slider.es-compact .es-slider-ends { display: none; }
.es-slider.es-compact .es-slider-top { margin-bottom: 2px; }
.es-slider.es-disabled .es-slider-label, .es-slider.es-disabled .es-slider-val { color: var(--es-fg-faint); }
.es-disabled .es-slider-val { border-bottom-color: transparent; color: var(--es-fg-faint); background: transparent; cursor: default; }
.es-slider.es-disabled .es-slider-track { cursor: default; box-shadow: inset 0 0 0 1px var(--es-border); }
.es-slider.es-disabled .es-slider-fill { background: var(--es-border); }
.es-slider.es-disabled .es-slider-thumb { border-color: var(--es-border); box-shadow: none; }
.es-slider-menu {
  position: absolute; z-index: 30; right: 0; top: 100%; margin-top: 4px; display: grid; min-width: min(12rem, 100%); max-width: 100%; padding: 4px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md); box-shadow: var(--es-shadow);
}
.es-slider-menu button { text-align: left; min-height: var(--es-ctl-h); padding: 4px 12px; border: 0; border-radius: var(--es-radius-sm); background: transparent; color: var(--es-fg); font: 500 14px var(--es-font-sans); cursor: pointer; }
.es-slider-menu button:hover, .es-slider-menu button:focus-visible { background: var(--es-bg-sunken); }
.es-slider-menu button:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
@media (pointer: coarse) {
  .es-slider { --es-track-h: 14px; --es-thumb: 24px; }
  .es-slider-track { margin-top: 23px; margin-bottom: 14px; } /* any closer and the track's reach covers the steppers' */
  .es-slider-track::before { inset: -15px calc(var(--es-thumb) / -2); }
  /* 44 px to the finger, still 22 px to the eye: the buttons reach outwards and up and down, and the value between
     them keeps its own place to touch */
  .es-stepper::after { content: ""; position: absolute; top: -12px; bottom: -12px; left: -22px; right: -2px; } /* counted from inside the 1 px edge */
  .es-stepper:last-child::after { left: -2px; right: -22px; }
  .es-slider-valwrap { padding: 11px 20px 11px 0; margin: -4px -8px -8px 0; }
  .es-slider-val { height: 44px; margin: -11px 0; line-height: 43px; font-size: 16px; } /* 16 px: iOS doesn't zoom the page on focus */
}

/* \u2500\u2500 Range slider (dual-thumb output range; see components/range-slider.js)
   44px touch targets, elastic edge, draggable band. Visual only. */
.es-range { user-select: none; -webkit-user-select: none; }
.es-range-track {
  position: relative; height: 8px; border-radius: 6px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border-strong); /* a track is a control: 3:1 */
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
  font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted);
}
@media (pointer: coarse) {
  .es-range-track { height: 12px; margin: 34px 24px; }
  .es-range-thumb::after { width: 32px; height: 32px; }
}
/* steppers: true \u2014 the label above, a value field and \u2212 + for each end, the span in words */
.es-range-stepped .es-range-track { margin-top: 24px; margin-bottom: 24px; }
.es-range-ends { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; margin-top: 10px; }
.es-range-end { display: inline-flex; align-items: center; gap: 8px; }
.es-range-name { font-size: 12px; color: var(--es-fg-muted); }
.es-range-readout { margin: 8px 0 0; font-size: 14px; color: var(--es-fg-2); font-variant-numeric: tabular-nums; }
@media (pointer: coarse) {
  .es-range .es-slider-valwrap { padding-left: 20px; margin-right: 0; }
  .es-range-ends { row-gap: 14px; }
}
.es-range.es-disabled .es-range-band { background: var(--es-border); cursor: default; }
.es-range.es-disabled .es-range-thumb { cursor: default; }
.es-range.es-disabled .es-range-thumb::after { border-color: var(--es-border); box-shadow: none; }
.es-range.es-disabled .es-range-readout, .es-range.es-disabled .es-range-name, .es-range.es-disabled .es-slider-label { color: var(--es-fg-faint); }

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
.es-knob-label { font-size: 11px; color: var(--es-fg-muted); text-align: center; white-space: nowrap; }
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
/* Pads that play (createPitchGrid with onNote): they never scroll or zoom the page, a held pad turns to ink, and the
   keyboard's ring is drawn over every pad, 2 px clear of its own. */
.es-pg-plays { overflow: visible; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.es-pg-ring { fill: none; stroke: var(--es-accent); stroke-width: 3; stroke-linejoin: round; pointer-events: none; }
svg:has(> .es-pg-ring) > :focus { outline: none; }
svg > .es-pg-held { fill: var(--es-fg); stroke: var(--es-fg); }
svg > .es-pg-held + text { fill: var(--es-bg-raised); }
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
  font-family: var(--es-font-mono); font-size: 11px; font-weight: 600; line-height: 1;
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
  font-size: 11px;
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
  font-size: 11px;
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
.lib-count-badge { font-family: var(--es-font-mono); font-size: 11px; padding: 0 5px;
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
  font-size: 11px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600;
  color: var(--es-fg-muted); padding: 8px 4px 6px;
}
.facet-group > summary::-webkit-details-marker { display: none; }
.facet-group > summary::before { content: "\u25B8"; font-size: 11px; transition: transform var(--es-motion-fast); color: var(--es-fg-muted); }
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
.ac-sec { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--es-fg-muted);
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
.src-tag { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 600;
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
.suggest .sg-head { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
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
  list-style: none; cursor: pointer; padding: 8px 12px; font-size: 11px;
  letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted);
  display: flex; align-items: center; gap: 6px;
}
.lib-filters > summary::-webkit-details-marker { display: none; }
.lib-filters > summary::before { content: "\u25B8"; font-size: 11px; transition: transform var(--es-motion-fast); }
.lib-filters[open] > summary::before { transform: rotate(90deg); }
.lib-filters > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.lib-filters-body { padding: 2px 10px 10px; }
.lib-filters-body .facet-search-hint { display: none; }

/* \u2500\u2500 Tabs \u2014 the ONE tab idiom (components/tabs.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Pill tabs from Vane: a sunken well, the chosen tab raised. The classes also work
   on a page's own tablist (PitchFold). .es-tabs-bar: a bar along the bottom of a
   phone's window. */
.es-tabs {
  display: inline-flex; gap: 4px; box-sizing: border-box; max-width: 100%; padding: 4px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border); border-radius: 22px;
}
.es-tabs-wrap { flex-wrap: wrap; } /* createTabs asks for it; in PitchFold's one-line header it would stack the tabs in a column */
.es-tab {
  flex: 0 1 auto; min-height: var(--es-ctl-h); margin: 0; padding: 0 16px; border: 0; border-radius: 999px; background: transparent;
  color: var(--es-fg-2); font: 600 14px/1.2 var(--es-font-sans); cursor: pointer; transition: background var(--es-motion-fast);
}
.es-tab:hover { color: var(--es-fg); }
.es-tab[aria-selected="true"] { background: var(--es-bg-raised); color: var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .1), inset 0 0 0 1px var(--es-border-strong); }
.es-tab:disabled { color: var(--es-fg-faint); cursor: default; }
.es-tab:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@media (max-width: 860px) {
  :root { --es-tabs-bar-h: calc(61px + env(safe-area-inset-bottom, 0px)); }
  .es-tabs-bar {
    position: fixed; z-index: 18; left: 0; right: 0; bottom: 0; flex-wrap: nowrap; height: var(--es-tabs-bar-h);
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px)); border-width: 1px 0 0; border-radius: 0; background: var(--es-bg-raised);
  }
  .es-tabs-bar .es-tab { flex: 1 1 0; min-width: 0; min-height: 44px; padding: 0 6px; }
  .es-tabs-bar .es-tab[aria-selected="true"] { background: var(--es-bg-sunken); }
  /* the page ends above the bar and scrolls focused controls clear of it (WCAG 2.2, 2.4.11) */
  :root:has(.es-tabs-bar:not([hidden])) { scroll-padding-bottom: calc(var(--es-tabs-bar-h) + 12px); }
  :root:has(.mtf-foot):has(.es-tabs-bar:not([hidden])) { scroll-padding-bottom: calc(var(--es-tabs-bar-h) + 68px); }
  :root:has(.es-tabs-bar:not([hidden])) body { padding-bottom: var(--es-tabs-bar-h); }
  .mtf:has(.es-tabs-bar:not([hidden])) .mtf-foot { bottom: var(--es-tabs-bar-h); }
}

/* \u2500\u2500 Segmented strip (components/segmented.js), Vane's .seg: real radio buttons on
   a sunken well, the chosen one raised. */
.es-seg-field { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-width: 0; max-width: 100%; }
.es-seg-label { font-size: 13px; font-weight: 600; color: var(--es-fg-2); }
.es-seg {
  display: inline-flex; flex-wrap: wrap; gap: 3px; box-sizing: border-box; min-width: 0; max-width: 100%; padding: 3px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border-soft); border-radius: var(--es-radius-md);
}
.es-seg-item { position: relative; display: inline-flex; cursor: pointer; }
.es-seg-item input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.es-seg-face {
  display: inline-flex; align-items: center; justify-content: center; min-height: var(--es-ctl-h); padding: 0 12px; border-radius: 10px;
  font: 600 13px/1.2 var(--es-font-sans); color: var(--es-fg-2);
}
@media (pointer: coarse) { .es-seg .es-seg-face { box-sizing: border-box; min-width: 44px; } } /* a short word like \xB1 1 is still a finger wide */
.es-seg-item:hover .es-seg-face { color: var(--es-fg); }
.es-seg-item input:checked + .es-seg-face { background: var(--es-bg-raised); color: var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .08), inset 0 0 0 1px var(--es-border-strong); }
.es-seg-item input:focus-visible + .es-seg-face { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-seg-item input:disabled + .es-seg-face { color: var(--es-fg-faint); }
.es-seg-item input:disabled:checked + .es-seg-face { box-shadow: inset 0 0 0 1px var(--es-border); }
.es-seg-item:has(input:disabled) { cursor: default; }

/* \u2500\u2500 Title pill (components/title-pill.js), Vane's preset pill: \u2039 name \u25CF \u203A \u2500\u2500 */
.es-title {
  display: inline-flex; align-items: center; gap: 2px; box-sizing: border-box; min-width: 0; max-width: 100%; padding: 3px 4px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: 26px; color: var(--es-fg);
}
.es-title-arrow {
  display: inline-grid; place-items: center; flex: none; width: var(--es-ctl-h); height: var(--es-ctl-h); margin: 0; padding: 0;
  border: 0; border-radius: 50%; background: transparent; color: var(--es-fg-2); font: 400 20px/1 var(--es-font-sans); cursor: pointer;
}
.es-title-arrow:hover:not(:disabled), .es-title-open:hover:not(:disabled) { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-title-arrow:disabled { color: var(--es-fg-faint); cursor: default; }
.es-title-name { display: flex; align-items: center; justify-content: center; gap: 7px; padding: 0 8px; font: 700 16px/1.25 var(--es-font-sans); letter-spacing: -.01em; text-align: center; }
.es-title .es-title-name { min-width: 8rem; }
.es-title-text { min-width: 0; overflow-wrap: anywhere; }
.es-title-open { display: inline-flex; align-items: center; gap: 7px; min-width: 0; min-height: var(--es-ctl-h); margin: 0; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; }
.es-title-open:disabled { color: var(--es-fg-faint); cursor: default; }
.es-title.es-disabled .es-title-name { color: var(--es-fg-faint); }
.es-title-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--es-accent); }
.es-title-arrow:focus-visible, .es-title-open:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 Pill toggle (components/toggle.js): ink when on, its state a word in its name \u2500\u2500 */
.es-toggle {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: var(--es-ctl-h); max-width: 100%; margin: 0; padding: 4px 14px;
  border: 1px solid var(--es-border-strong); border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg-2);
  font: 600 14px/1.2 var(--es-font-sans); text-align: left; cursor: pointer; transition: background var(--es-motion-fast), color var(--es-motion-fast);
}
.es-toggle:hover:not(:disabled) { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-toggle-state { font: 500 12px/1.2 var(--es-font-mono); }
.es-toggle[aria-pressed="true"] { background: var(--es-fg); border-color: var(--es-fg); color: var(--es-bg-raised); }
.es-toggle[aria-pressed="true"]:hover:not(:disabled) { background: var(--es-fg-2); color: var(--es-bg-raised); }
.es-toggle:disabled { background: transparent; border-color: var(--es-border); color: var(--es-fg-faint); cursor: default; }
.es-toggle[aria-pressed="true"]:disabled { background: var(--es-bg-sunken); }
.es-toggle:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 Meter (components/meter.js), from Vane's. It shows and never takes a touch, so it
   has no thumb and no control's edge. The dot keeps the dimension's own colour; the bar
   is a thin stroke on a sunken track, so it takes the darker ink (3:1, checked by
   tools/contrast-audit.mjs). .es-meters: a group, two abreast where there is room. */
.es-meters { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 8px 24px; }
.es-meter { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto auto; gap: 8px; align-items: center; min-width: 0; font: 400 12px/1.4 var(--es-font-sans); color: var(--es-fg-2); }
.es-meter-name { display: flex; align-items: center; gap: 7px; min-width: 0; font-weight: 600; color: var(--es-fg); }
.es-meter-label { min-width: 0; overflow-wrap: anywhere; }
.es-meter-dot { flex: none; width: 9px; height: 9px; border-radius: 50%; background: var(--es-meter-dot, var(--es-fg-muted)); }
.es-meter-bar { position: relative; height: 8px; border-radius: 999px; background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-border); overflow: hidden; }
.es-meter-fill { position: absolute; top: 0; bottom: 0; background: var(--es-meter-ink, var(--es-fg-muted)); transition: left .04s linear, width .04s linear; }
.es-meter-centre { position: absolute; top: 0; bottom: 0; width: 2px; transform: translateX(-50%); background: var(--es-fg-muted); }
.es-meter-value, .es-meter-cc { font-family: var(--es-font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
.es-meter-value { color: var(--es-fg); }
.es-meter .es-meter-cc { min-width: 5ch; text-align: left; color: var(--es-fg-muted); } /* its place is kept without a CC, so the bars line up */
@media (prefers-reduced-motion: reduce) { .es-meter-fill { transition: none; } } /* it steps */

/* \u2500\u2500 Ribbons (components/ribbons.js), from Swoop's playing surface on paper and ink. They share the width, 44 px each
   at the least, and never scroll. Swoop's own curves and colours come from its page, through .es-ribbon-look. */
.es-ribbons { font-family: var(--es-font-sans); color: var(--es-fg); }
.es-ribbons-board {
  display: grid; grid-template-columns: repeat(var(--es-ribbons-n, 1), minmax(44px, 1fr)); gap: clamp(4px, 1.2vw, 8px); height: var(--es-ribbons-h, 340px);
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-ribbon { container-type: inline-size; position: relative; display: flex; flex-direction: column; box-sizing: border-box; border: 1.5px solid var(--es-fg-2); border-radius: var(--es-radius-md); background: var(--es-bg); }
.es-ribbons-board .es-ribbon { min-width: 44px; }
.es-ribbon:has(.es-ribbon-finger) { z-index: 1; } /* what it reads may be wider than the ribbon */
.es-ribbon-head {
  display: flex; flex-wrap: wrap; align-items: baseline; align-content: center; justify-content: space-between; gap: 0 8px; box-sizing: border-box; width: 100%; min-height: 44px; margin: 0; padding: 4px 12px;
  border: 0; border-bottom: 1px solid var(--es-border); border-radius: calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px) 0 0; background: var(--es-bg-raised); color: inherit; font-family: inherit; text-align: left;
}
button.es-ribbon-head { cursor: pointer; }
button.es-ribbon-head:hover { background: var(--es-bg-sunken); }
button.es-ribbon-head:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-ribbon-name, .es-ribbon-set { min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.es-ribbon-name { font-size: 14px; font-weight: 700; }
.es-ribbon-set { font-size: 12px; color: var(--es-fg-muted); }
.es-ribbon-surface { position: relative; flex: 1; min-height: 0; border-radius: 0 0 calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px); touch-action: none; cursor: ns-resize; }
.es-ribbon-surface:focus { outline: none; }
.es-ribbons .es-ribbon-surface.es-by-keys:focus { outline: var(--es-focus-ring); outline-offset: -4px; } /* inside, so a neighbour never covers it */
.es-ribbon-back { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.es-ribbon-thread path { fill: none; stroke: var(--es-fg-muted); stroke-width: 2; }
.es-ribbon-tick { position: absolute; left: 0; right: 0; transform: translateY(-50%); background: color-mix(in srgb, var(--es-fg) 7%, transparent); pointer-events: none; }
.es-ribbon-tick::after { content: ""; position: absolute; left: 14%; right: 14%; top: 50%; height: 1.5px; transform: translateY(-50%); background: var(--es-fg-muted); }
.es-ribbon-tick.es-tonic::after { left: 6%; right: 6%; height: 2.5px; background: var(--es-fg); }
.es-ribbon-pill {
  position: absolute; z-index: 1; left: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; gap: 2px; box-sizing: border-box; height: 22px; padding: 0 8px;
  border: 1px solid var(--es-fg-2); border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg); font-size: 13px; line-height: 1; white-space: nowrap; pointer-events: none;
}
.es-ribbon-pill b { font-weight: 650; }
.es-ribbon-pill small { font: 500 11px var(--es-font-mono); color: var(--es-fg-muted); }
.es-ribbon-pill.es-chosen { outline: 2px solid var(--es-accent); outline-offset: 1px; }
.es-ribbon-tick.es-chosen::after { height: 3px; background: var(--es-accent); }
.es-ribbon-tick:is(.es-held, .es-ghost)::after { height: 3px; background: var(--es-accent); }
.es-ribbon-pill:is(.es-held, .es-ghost) { border-color: var(--es-accent); background: var(--es-accent); color: var(--es-accent-fg); }
.es-ribbon-pill:is(.es-held, .es-ghost) small { color: inherit; }
.es-ribbon-more { position: absolute; z-index: 1; left: 50%; transform: translateX(-50%); padding: 1px 6px; border-radius: 999px; background: var(--es-bg); font-size: 11px; font-weight: 600; white-space: nowrap; color: var(--es-fg-muted); pointer-events: none; }
.es-ribbon-more.es-up { top: 3px; }
.es-ribbon-more.es-down { bottom: 3px; }
.es-ribbon-finger { position: absolute; z-index: 2; box-sizing: border-box; width: 26px; height: 26px; border: 3px solid var(--es-bg-raised); border-radius: 50%; transform: translate(-50%, -50%); background: var(--es-accent); box-shadow: 0 0 0 1.5px var(--es-accent); pointer-events: none; }
.es-ribbon-read { position: absolute; z-index: 3; left: 50%; transform: translate(-50%, calc(-100% - 20px)); padding: 2px 7px; border-radius: 8px; background: var(--es-fg); color: var(--es-bg-raised); font: 600 12px/1.4 var(--es-font-mono); white-space: nowrap; pointer-events: none; }
@container (max-width: 90px) {
  .es-ribbon-head { padding: 4px; justify-content: center; }
  .es-ribbon-name { font-size: 12px; }
  .es-ribbon-set { font-size: 11px; }
  .es-ribbon-pill { padding: 0 5px; }
}
/* one slider a ribbon, under the board: lined up with the ribbons where they are wide enough, wrapped where not */
.es-ribbons-stability { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 8px clamp(4px, 1.2vw, 8px); margin-top: 12px; }
.es-ribbons-stability > * { padding-inline: 8px; }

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
.es-piano-roll-notes > summary:focus-visible, .es-piano-roll-list:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-piano-roll-list { margin: 0; padding-left: 1.5em; max-height: 12em; overflow: auto; }
/* What each note does: the switch and the key. The marks are the canvas's own
   (drawPart): solid, solid with a flag, hatched and outlined, an empty outline. */
.es-piano-roll-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 8px; }
.es-piano-roll-key { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; font: 400 12px/1.4 var(--es-font-sans); color: var(--es-fg-2); }
.es-piano-roll-key > li { display: inline-flex; align-items: center; gap: 6px; }
.es-piano-roll-mark { flex: none; box-sizing: border-box; width: 24px; height: 10px; background: var(--es-fg-2); }
.es-piano-roll-mark[data-role="root"] { background: linear-gradient(to right, var(--es-accent) 4px, transparent 4px 5.5px, var(--es-fg) 5.5px); }
.es-piano-roll-mark[data-role="nct"] { border: 1.5px solid var(--es-accent); background: repeating-linear-gradient(135deg, var(--es-accent) 0 1px, transparent 1px 3px); }
.es-piano-roll-mark[data-role="none"] { border: 1.5px solid var(--es-fg-2); background: none; }

/* \u2500\u2500 Chord pads (components/chord-pads.js), from Swoop's chart: a well of pads of one
   size, each as wide as the longest chord needs; the chosen one is ink. The grid's
   own font is the chord's, so its ch measures the chord; the rest is the key and the edges. */
.es-chords {
  display: grid; grid-auto-rows: 1fr; gap: 6px; padding: 6px; border: 1px solid var(--es-border-soft); border-radius: var(--es-radius-md); background: var(--es-bg-sunken);
  font: 700 22px/1.1 var(--es-font-mono); grid-template-columns: repeat(auto-fit, minmax(min(100%, calc((var(--es-chords-ch, 5) + .5) * 1ch + var(--es-chords-rest, 79px))), 1fr));
}
.es-chords-plain { --es-chords-rest: 31px; } /* no digits, no room kept for them */
.es-chords > .es-chord {
  display: flex; align-items: center; gap: 12px; box-sizing: border-box; min-width: 44px; min-height: 64px; margin: 0; padding: 6px 16px 6px 12px;
  border: 1.5px solid var(--es-border-strong); border-radius: var(--es-radius-md); background: var(--es-bg-raised); color: var(--es-fg);
  font: inherit; letter-spacing: -.01em; text-align: left; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-chord:hover:not(:disabled) { background: var(--es-bg); }
.es-chord-key { flex: none; display: grid; place-items: center; box-sizing: border-box; width: 36px; height: 36px; border: 1.5px solid var(--es-border-strong); border-radius: 50%; font-size: 18px; line-height: 1; color: var(--es-fg-2); }
.es-chord-name { min-width: 0; overflow-wrap: anywhere; }
.es-chords > .es-chord[aria-pressed="true"] { background: var(--es-fg); border-color: var(--es-fg); color: var(--es-bg-raised); }
.es-chord[aria-pressed="true"] .es-chord-key { border-color: currentColor; color: inherit; }
.es-chord:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); position: relative; z-index: 1; } /* over its neighbours */
.es-chords > .es-chord:disabled { background: transparent; border-color: var(--es-border); color: var(--es-fg-faint); cursor: default; }
.es-chord:disabled .es-chord-key { border-color: var(--es-border); color: inherit; }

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
.pb-glabel { font-size: 11px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted); margin-right: 4px; }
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
@media (pointer: coarse) { .pb summary { min-height: 44px; display: flex; align-items: center; } }
.pb-ghead { position: sticky; top: -4px; z-index: 1; padding: 6px 10px 4px; background: var(--es-bg); font-size: 11px; letter-spacing: 0.13em;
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
`,oo={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`,mtilt:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- MTILT: a ball resting on a tilted line, in the suite's ink and rust. Drawn for 16 px first. -->
  <rect x="1" y="1" width="62" height="62" rx="14" fill="#f5f2eb"/>
  <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#ddd6ca" stroke-width="1.5"/>
  <path d="M12 47L52 27" stroke="#2d2b27" stroke-width="7" stroke-linecap="round" fill="none"/>
  <circle cx="25" cy="29.5" r="9" fill="#c2683a"/>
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
</svg>`,takeplayer:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <!-- The Take Player: lanes side by side from one start line, and a play button (after the plugin's icon.png) -->
  <line x1="164" y1="245" x2="164" y2="735" stroke="#9c4423" stroke-width="30" stroke-linecap="round"/>
  <rect x="170" y="300" width="560" height="80" rx="40" fill="#3f76bd"/>
  <rect x="170" y="450" width="700" height="80" rx="40" fill="#d4873b"/>
  <rect x="170" y="600" width="450" height="80" rx="40" fill="#7a7066"/>
  <circle cx="720" cy="720" r="160" fill="#9c4423"/>
  <path d="M 680 630 L 820 720 L 680 810 Z" fill="#fbf6ee"/>
</svg>`,trace:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 176 668 L 336 668 L 336 572 L 512 572 L 512 428 L 688 428 L 688 380 L 848 380" fill="none" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 176 700 C 260 700 280 640 336 620 C 392 600 440 600 480 560 C 520 520 540 440 600 420 C 640 406 652 446 680 446 C 708 446 716 362 744 362 C 772 362 780 420 808 420 C 830 420 838 392 848 390" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="848" cy="390" r="40" fill="#c39529" stroke="#2d2b27" stroke-width="16"/>
</svg>`,twirl:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <!-- A spiral stroke, as drawn on Twirl's sheet: one glyph per voice (pluck \u25CF, bell \u25CB, drum \u25A0, blip \u25B2), and the playhead -->
  <path d="M 572.0 512.0 L 573.8 518.4 L 574.9 525.2 L 575.3 532.2 L 574.8 539.5 L 573.5 546.9 L 571.3 554.3 L 568.3 561.6 L 564.3 568.7 L 559.5 575.5 L 553.8 581.9 L 547.2 587.8 L 539.9 593.0 L 531.9 597.6 L 523.3 601.3 L 514.1 604.1 L 504.4 606.0 L 494.4 606.8 L 484.1 606.5 L 473.7 605.1 L 463.3 602.6 L 453.0 598.8 L 443.0 593.9 L 433.3 587.9 L 424.3 580.7 L 415.8 572.4 L 408.2 563.1 L 401.5 552.9 L 395.8 541.8 L 391.2 530.0 L 387.8 517.6 L 385.8 504.6 L 385.1 491.3 L 385.8 477.8 L 388.0 464.2 L 391.7 450.7 L 396.9 437.5 L 403.5 424.7 L 411.5 412.4 L 421.0 401.0 L 431.7 390.4 L 443.7 380.9 L 456.8 372.5 L 470.9 365.5 L 485.8 360.0 L 501.5 355.9 L 517.7 353.5 L 534.3 352.8 L 551.1 353.9 L 567.9 356.8 L 584.5 361.4 L 600.8 367.9 L 616.5 376.1 L 631.4 386.0 L 645.4 397.6 L 658.2 410.7 L 669.7 425.3 L 679.8 441.2 L 688.3 458.2 L 695.0 476.2 L 699.8 495.1 L 702.7 514.6 L 703.5 534.5 L 702.3 554.5 L 698.9 574.6 L 693.4 594.4 L 685.8 613.8 L 676.2 632.4 L 664.5 650.1 L 650.9 666.7 L 635.4 681.9 L 618.3 695.6 L 599.7 707.5 L 579.8 717.5 L 558.7 725.5 L 536.7 731.3 L 514.0 734.8 L 490.8 736.0 L 467.4 734.7 L 444.1 731.0 L 421.0 724.8 L 398.6 716.2 L 376.9 705.2 L 356.3 691.8 L 337.0 676.3 L 319.3 658.7 L 303.4 639.2 L 289.5 617.9 L 277.7 595.2 L 268.3 571.1 L 261.4 545.9 L 257.1 520.0 L 255.5 493.6 L 256.7 466.8 L 260.6 440.2 L 267.4 413.9 L 276.9 388.2 L 289.1 363.4 L 304.0 339.9 L 321.3 317.8 L 341.0 297.6 L 362.8 279.3 L 386.6 263.2 L 412.2 249.6 L 439.2 238.7 L 467.4 230.5 L 496.5 225.3 L 526.3 223.1 L 556.3 224.0 L 586.3 228.0 L 615.9 235.1 L 644.8 245.4 L 672.7 258.7 L 699.3 274.9 L 724.2 294.0 L 747.2 315.6 L 768.0 339.7 L 786.3 366.0 L 801.8 394.2 L 814.5 424.1 L 824.0 455.4 L 830.4 487.7 L 833.3 520.7 L 832.8 554.0 L 828.9 587.3 L 821.5 620.3 L 810.6 652.5 L 796.4 683.6 L 778.9 713.3 L 758.3 741.2 L 734.8 767.0 L 708.5 790.3 L 679.9 811.0 L 649.0 828.6 L 616.3 843.1 L 582.1 854.2 L 546.6 861.7 L 510.4 865.6 L 473.8 865.7 L 437.1 861.9 L 400.8 854.4" fill="none" stroke="#2d2b27" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"></path>
  <circle cx="386" cy="505" r="34" fill="#3f7cc0"/><circle cx="702" cy="555" r="30" fill="none" stroke="#23887a" stroke-width="18"/><rect x="248" y="565" width="60" height="60" fill="#c27424"/><path d="M 699 239 L 735 305 L 663 305 Z" fill="#9a4fb6"/><circle cx="401" cy="854" r="44" fill="#2f66a5" opacity="0.2"/><circle cx="401" cy="854" r="22" fill="#2f66a5"/>
</svg>`,vane:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <path d="M 180 512 C 260 340 340 340 420 512 S 580 684 660 512 S 820 340 900 512" fill="none" stroke="#2d2b27" stroke-width="32" stroke-linecap="round"></path>
  <path d="M 180 392 C 260 250 340 250 420 392 S 580 534 660 392 S 820 250 900 392" fill="none" stroke="#3b79be" stroke-width="22" stroke-linecap="round" opacity="0.8"></path>
  <path d="M 180 640 C 260 540 340 540 420 640 S 580 740 660 640 S 820 540 900 640" fill="none" stroke="#c2683a" stroke-width="22" stroke-linecap="round" opacity="0.8"></path>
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
</svg>`};var ps="enkerli.prefs.v1",gn="enkerli.theme",ds="enkerli:prefs",jt=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),io=Object.freeze(Object.fromEntries(Object.entries(jt).map(([n,e])=>[n,e[0]]))),Bt=()=>{try{return globalThis.localStorage??null}catch{return null}},Rt=null,bn=null;function us(){try{let n=Bt();if(!n)return Rt?{...Rt}:{};let e=n.getItem(ps),t=e?JSON.parse(e):{};return t&&typeof t=="object"&&!Array.isArray(t)?t:{}}catch{return Rt?{...Rt}:{}}}function lo(n){Rt={...n};try{Bt()?.setItem(ps,JSON.stringify(n))}catch{}}function co(){try{let n=Bt(),e=n?n.getItem(gn):bn;return e==="light"||e==="dark"?e:null}catch{return bn}}function qi(n){bn=n==="light"||n==="dark"?n:null;try{bn?Bt()?.setItem(gn,n):Bt()?.removeItem(gn)}catch{}}var fs=(n,e)=>jt[n]?.includes(e)??!1;function Ve(){let n=us(),e={...io};for(let s of Object.keys(jt))fs(s,n[s])&&(e[s]=n[s]);let t=co();return t&&(e.colorScheme=t),e}function vn(n={}){let e=us(),t={};for(let[r,o]of Object.entries(n))fs(r,o)&&(e[r]=o,t[r]=o);"colorScheme"in t&&qi(t.colorScheme),lo(e);let s=Ve();return hs(s),po(t),s}function ho(){return vn({...io})}function Hi(){let n=us();if(fs("colorScheme",n.colorScheme))return!1;let e=co();return e?(n.colorScheme=e,lo(n),!0):!1}var _i=n=>{try{return!!globalThis.matchMedia?.(n).matches}catch{return!1}};function qt(n=Ve()){return n.colorScheme==="light"||n.colorScheme==="dark"?n.colorScheme:_i("(prefers-color-scheme: dark)")?"dark":"light"}function mn(n,e,t){t==null?n.removeAttribute(e):n.setAttribute(e,t)}function hs(n=Ve(),e=globalThis.document?.documentElement){e&&(mn(e,"data-theme",n.colorScheme==="light"||n.colorScheme==="dark"?n.colorScheme:null),mn(e,"data-es-text-size",n.textSize==="system"?null:n.textSize),mn(e,"data-es-spacing",n.spacing==="comfortable"?null:n.spacing),mn(e,"data-es-motion",n.motion==="system"?null:n.motion))}function po(n){try{globalThis.dispatchEvent?.(new CustomEvent(ds,{detail:{...n}}))}catch{}}var ao=!1;function uo(){Hi(),hs(),!(ao||typeof globalThis.addEventListener!="function")&&(ao=!0,globalThis.addEventListener("storage",n=>{n.key!==ps&&n.key!==gn&&n.key!==null||(hs(),po(Ve()))}))}function fo(n){let e=()=>n(Ve());return globalThis.addEventListener?.(ds,e),()=>globalThis.removeEventListener?.(ds,e)}var Vi="mtilt:first-sounds:seen",mo="mtilt:first-sounds:nudge-closed",Wi=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,go=()=>{try{return globalThis.localStorage??null}catch{return null}};function Ui(n,e=go()){if(!n||!/^https?:$/.test(n.protocol)||!Wi.test(n.hostname))return null;let t=n.pathname.indexOf("/apps/");if(t<0||n.pathname.slice(t).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(Vi)||e?.getItem(mo))return null}catch{}return n.pathname.slice(0,t)+"/apps/first-sounds/"}function bo(n,{location:e=globalThis.location,store:t=go()}={}){let s=Ui(e,t);if(!s||!n||!globalThis.document)return null;let r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=s,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{t?.setItem(mo,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(o,a),n.appendChild(r),r}var Gi={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},vo={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Ki=0,yo='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',Yi='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function oe(n,e,t){let s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.innerHTML=t),s}function xo({label:n,kind:e,ports:t,selectedId:s,sysex:r,noneOption:o,onSelect:a}){let l=t.some(p=>p.id===s),i=t.length>0&&(o?l:!0),d=oe("div","es-device-select");d.dataset.state=t.length?i?"connected":"available":"empty";let h=oe("div","es-device-select-head");h.append(oe("span","es-device-icon",yo),Object.assign(oe("span","es-device-name"),{textContent:n}));let u=oe("span","es-device-status");if(u.append(oe("span","es-device-led")),u.append(document.createTextNode(t.length&&i?r?"Connected \xB7 SysEx":"Connected":"None")),h.append(u),d.append(h),t.length){let p=oe("select","es-control");p.setAttribute("aria-label",n);let m=(c,g)=>Object.assign(document.createElement("option"),{textContent:c,value:g});o&&p.append(m(o,""));for(let c of t)p.append(m(c.name,c.id));p.value=l?s:"",p.addEventListener("change",()=>a?.(p.value||null)),d.append(p)}else d.append(oe("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return d}function Ji(n,{onColorScheme:e,onSpacing:t}={}){let s=`es-display-panel-${n}`,r=oe("div","pop-anchor es-display"),o=oe("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",s),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=oe("div","es-popover es-prefs");a.id=s,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${s}-title`);let l=oe("div","pop-head"),i=oe("span","es-eyebrow es-prefs-title");i.id=`${s}-title`,i.textContent="Display and play",l.append(i),a.append(l);let d={};for(let[k,A]of Object.entries(jt)){let N=Gi[k],S=oe("fieldset","es-prefs-field"),B=oe("legend","es-prefs-legend");B.textContent=N.legend,S.append(B);let _=oe("div","es-prefs-choices");d[k]={};for(let F of A){let q=oe("label","es-prefs-choice"),V=oe("input");V.type="radio",V.name=`es-pref-${k}-${n}`,V.value=F,V.addEventListener("change",()=>{V.checked&&(vn({[k]:F}),m(),k==="colorScheme"&&e?.(qt()),k==="spacing"&&t?.(F))});let te=oe("span","es-prefs-choice-text");te.textContent=N[F],q.append(V,te),_.append(q),d[k][F]={input:V,text:te}}if(S.append(_),vo[k]){let F=oe("p","es-prefs-hint");F.id=`${s}-${k}-hint`,F.textContent=vo[k],S.setAttribute("aria-describedby",F.id),S.append(F)}a.append(S)}let h=oe("div","es-prefs-foot"),u=oe("p","es-prefs-note");u.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let p=oe("button","es-btn es-small es-prefs-reset");p.type="button",p.textContent="Reset to System",p.addEventListener("click",()=>{let k=Ve(),A=ho();m(),k.colorScheme!==A.colorScheme&&e?.(qt()),k.spacing!==A.spacing&&t?.(A.spacing)}),h.append(u,p),a.append(h),r.append(o,a);function m(){let k=Ve();for(let[N,S]of Object.entries(d))for(let[B,{input:_}]of Object.entries(S))_.checked=k[N]===B;let A=d.colorScheme.system.text;A.textContent=`System (${qt({...k,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function c(){a.style.left="0",a.style.right="auto";let k=a.getBoundingClientRect?.(),A=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!k||!A||!k.width)return;let N=8,S=0;k.right>A-N&&(S=A-N-k.right),k.left+S<N&&(S=N-k.left),S&&(a.style.left=`${S}px`)}function g(){m(),a.hidden=!1,o.setAttribute("aria-expanded","true"),c()}function y({focus:k=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),k&&o.focus())}o.addEventListener("click",()=>a.hidden?g():y({focus:!1})),r.addEventListener("focusout",k=>{!a.hidden&&k.relatedTarget&&!r.contains(k.relatedTarget)&&y({focus:!1})});let M=fo(()=>m()),C=()=>{a.hidden||c()};return globalThis.addEventListener?.("resize",C),m(),{anchor:r,isOpen:()=>!a.hidden,open:g,close:y,sync:m,destroy(){M(),globalThis.removeEventListener?.("resize",C)}}}function wo(n,e={}){let t={...e},s=++Ki,r=oe("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),n.appendChild(r),bo(n);let o=null,a=()=>{o?.remove(),o=null},l=Ji(s,{onColorScheme:p=>t.onThemeChange?.(p),onSpacing:p=>i(p)});r.append(l.anchor);function i(p,m=!1){let c=t.densityTarget;c&&(p==="compact"?c.classList.add("es-dense"):m||c.classList.remove("es-dense"))}i(Ve().spacing,!0);let d=p=>{o&&!r.contains(p.target)&&a(),l.isOpen()&&!l.anchor.contains(p.target)&&l.close({focus:!1})},h=p=>{if(p.key==="Escape"&&(a(),l.isOpen())){let m=l.anchor.contains(globalThis.document?.activeElement);l.close({focus:m})}};document.addEventListener("mousedown",d,!0),document.addEventListener("keydown",h);function u(){a();for(let p of[...r.children])p!==l.anchor&&p.remove();if(t.midi){let p=t.midi,m=p.inputs??null,c=p.outputs??null,g=(m?.length??0)+(c?.length??0),y=p.native?"connected":p.unavailable?"unavailable":g>0?"connected":"none",M=oe("div","pop-anchor"),C=oe("button","es-btn es-small midi-chip");C.id="midi-chip",C.dataset.state=y,C.title="MIDI devices",C.setAttribute("aria-haspopup","dialog"),C.setAttribute("aria-expanded","false"),C.innerHTML=`<span class="midi-led"></span>${yo}${p.native?"MIDI \xB7 native":p.unavailable?"No Web MIDI":`MIDI \xB7 ${g}`}`,C.addEventListener("click",()=>{if(o){a(),C.setAttribute("aria-expanded","false");return}o=oe("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let k=oe("div","pop-head");k.append(oe("span","es-eyebrow","MIDI Devices")),p.badge&&k.append(oe("span","feat-badge standalone",p.badge)),o.append(k);let A=oe("div","es-device-bar");if(p.native)A.append(oe("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(p.unavailable){let S=oe("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");S.style.borderColor="var(--es-danger)",A.append(S)}else m&&A.append(xo({label:"MIDI In",kind:"in",ports:m,selectedId:p.selectedInId,sysex:p.sysex,onSelect:p.onSelectIn})),c&&A.append(xo({label:"MIDI Out",kind:"out",ports:c,selectedId:p.selectedOutId,sysex:p.sysex,noneOption:p.noneOption,onSelect:p.onSelectOut}));o.append(A),M.append(o);let N=o.getBoundingClientRect?.();N&&N.left<8&&(o.style.right="auto",o.style.left="0"),C.setAttribute("aria-expanded","true")}),M.append(C),r.append(M)}if(t.library){let p=oe("button","es-btn es-small");p.id="library-toggle",p.title="Your saved things",p.setAttribute("aria-haspopup","dialog"),p.innerHTML=`${Yi}Library${t.library.count!=null?`<span class="lib-count-badge">${t.library.count}</span>`:""}`,p.addEventListener("click",()=>t.library.onToggle?.()),r.append(p)}if(t.build){let p=oe("span","es-btn es-small es-build-chip");p.id="build-chip",p.title="Build id",p.setAttribute("aria-label",`Build ${t.build}`),p.style.cursor="default",p.style.pointerEvents="none",p.style.opacity="0.75",p.textContent=t.build,r.append(p)}}return u(),{root:r,update(p={}){t={...t,...p},u()},destroy(){l.destroy(),document.removeEventListener("mousedown",d,!0),document.removeEventListener("keydown",h),r.remove()}}}function ko(){uo()}var ms="mtilt:handoff:",xn="mtilt-handoff",Xi={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},Zi=3600*1e3,pt=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function gs(n=globalThis){return!!(n.__ENKERLI__&&typeof n.__ENKERLI__=="object"&&Object.keys(n.__ENKERLI__).length)||!!n.__ENKERLI_SHELL__}function bs(n=globalThis){try{return n.localStorage??null}catch{return null}}function Mo(n){let e="";for(let t=0;t<n.length;t+=32768)e+=String.fromCharCode.apply(null,n.subarray(t,t+32768));return btoa(e)}function Qi(n){let e=atob(n),t=new Uint8Array(e.length);for(let s=0;s<e.length;s++)t[s]=e.charCodeAt(s);return t}function el(n=bs(),e=Date.now()){if(n)for(let t=n.length-1;t>=0;t--){let s=n.key(t);if(!(!s||!s.startsWith(ms)))try{e-(JSON.parse(n.getItem(s)).at??0)>Zi&&n.removeItem(s)}catch{n.removeItem(s)}}}function tl(n,e,{store:t=bs(),now:s=Date.now(),base:r=globalThis.location?.href}={}){let o=pt[n];if(!o)return{ok:!1,reason:`There is no piece called ${n}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!t)return{ok:!1,reason:"This browser keeps nothing between pages here."};el(t,s);let a=s.toString(36)+Math.random().toString(36).slice(2,7),l={v:1,id:a,to:n,at:s,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?l.b64=Mo(e.bytes):l.text=e.text??"";try{t.setItem(ms+a,JSON.stringify(l))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let i=r?new URL(`../${o.slug}/#handoff=${a}`,r).href:`../${o.slug}/#handoff=${a}`;return{ok:!0,id:a,url:i}}function yn(n,e,{saveFile:t,library:s=null,open:r=a=>globalThis.open?.(a,"_blank"),shell:o=gs()}={}){let a=pt[n];if(!a)return{ok:!1,text:`There is no piece called ${n}.`};if(o&&s)return ol(n,e,s);if(o)return t?(t(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${a.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${a.name}.`};let l=tl(n,e);return l.ok?(!r(l.url)&&globalThis.location&&(globalThis.location.href=l.url),{ok:!0,id:l.id,url:l.url,text:`Opened a copy of ${e.name} in ${a.name} \xB7 the original stays here`}):{ok:!1,text:l.reason}}function So(n,{store:e=bs(),loc:t=globalThis.location,history:s=globalThis.history}={}){let r=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(t?.hash??"");if(!r||!e)return null;let o=ms+r[1],a=null;try{a=JSON.parse(e.getItem(o))}catch{a=null}e.removeItem(o);try{s?.replaceState?.(null,"",(t.pathname??"")+(t.search??""))}catch{}return!a||a.to!==n?null:Ao(a)}function Ao(n){let e=n.b64!=null?Qi(n.b64):new TextEncoder().encode(n.text??""),t={name:n.filename,type:n.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:n.from,fromName:pt[n.from]?.name??n.from,kind:n.kind,name:n.name,detail:n.detail??"",filename:n.filename,mime:n.mime,file:t}}function nl(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let n=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${n()}${n()}-${n()}-4${n().slice(1)}-${n()}-${n()}${n()}${n()}`}function sl(n,e,{now:t=new Date,id:s=nl()}={}){let r={to:n,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?r.b64=Mo(e.bytes):r.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:s,kind:Xi[e.kind]??"clip",format:xn,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:t.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:n,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${pt[n]?.name??n}`],payload:r}}function rl(n){return`${String(n.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(n.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function ol(n,e,t,s={}){let r=pt[n];if(!r)return{ok:!1,text:`There is no piece called ${n}.`};if(!r.reads.includes(e.kind))return{ok:!1,text:`${r.name} can't read ${e.kind} yet.`};let o=sl(n,e,s),a=rl(o),l;try{l=await t.save(a,JSON.stringify(o,null,1))}catch(i){l={ok:!1,error:i.message}}return l?.ok?{ok:!0,kept:!0,id:o.id,file:a,text:`Kept ${e.name} in the library for ${r.name} \xB7 ${r.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${l?.error??"no answer"}`}}async function al(n,e){return((await e.list({formats:[xn]}))?.items??[]).filter(s=>s.format===xn&&s.facets?.handoffTo===n&&!s.facets?.handoffTaken)}async function il(n,e){let t=await e.load(n.file);if(!t||t.error||!t.text)throw new Error(t?.error||"it is no longer in the library");let s=JSON.parse(t.text);if(s.format!==xn||!s.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[s.id],facets:{handoffTaken:!0}})}catch{}return Ao(s.payload)}async function Co(n,{library:e,frame:t,take:s}){if(!e||!t)return[];let r;try{r=await al(n,e)}catch{return[]}if(!r.length)return r;let o=r[0],a=r.length-1,l=pt[o.facets?.handoffFrom]?.name??o.facets?.handoffFrom??"Another piece",i=pt[n]?.name??n;return t.confirm(`${l} left ${o.title} for ${i} in the library${a?` \xB7 ${a} more waiting`:""}`,[{label:"Open it",run:async()=>{try{s(await il(o,e))}catch(d){t.say(`Couldn't open ${o.title}: ${d.message}`)}}},{label:"Not now",run:()=>{}}]),r}function Ht(n){if(typeof n!="string")return"unknown";let e=n.trimStart();if(!e.startsWith("{"))return"unknown";try{let t=JSON.parse(e);return t?.format==="fieldwork-study"||t?.kind==="fieldwork-study"||t?.study&&t?.notes?"fieldwork-study":t?.format==="menagerie-preset"||t?.engine&&t?.params?"menagerie-preset":t?.format?String(t.format):"json"}catch{return"unknown"}}var ll=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),cl={play:"Play",study:"Study"},dl=`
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
:where(.mtf-body *) { min-width: 0; }
.mtf-arrival { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; margin: 0 0 12px; padding: 8px 12px;
  border: 1px solid var(--es-accent); border-left-width: 6px; border-radius: var(--es-radius-md, 8px); background: var(--es-bg-raised); }
.mtf-arrival p { margin: 0; flex: 1 1 16rem; }
.mtf-foot { position: sticky; bottom: 0; z-index: 15; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; min-height: 44px;
  padding: 6px 14px; border-top: 1px solid var(--es-border); background: var(--es-bg-raised); }
/* what Tab reaches scrolls clear of the head and the foot, which stay put over the page */
:root:has(.mtf-foot) { scroll-padding: 84px 0 64px; }
@media (max-width: 560px) { :root:has(.mtf-foot) { scroll-padding-top: 190px; } }
.mtf-msg { margin: 0; flex: 1 1 16rem; font-size: var(--es-text-sm, .875rem); }
.mtf-msg:empty::before { content: attr(data-idle); color: var(--es-fg-muted); }
.mtf-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.mtf .es-btn { min-height: max(var(--es-ctl-h, 32px), 32px); }
@media (pointer: coarse) { .mtf .es-btn { min-height: 44px; min-width: 44px; } }
.mtf .mtf-transport .es-btn, .mtf button.mtf-big { min-height: 44px; min-width: 44px; }
.mtf :focus-visible { outline: 3px solid var(--es-accent); outline-offset: 2px; }
.mtf .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 560px) {
  .mtf-head .brand .k { display: none; }
  .mtf-current { order: 5; flex-basis: 100%; }
  .mtf-status { gap: 2px 12px; }
}
@media (prefers-reduced-motion: reduce) { .mtf * { transition: none !important; animation: none !important; } }
`;function ne(n,e,t){let s=document.createElement(n);return e&&(s.className=e),t!=null&&(s.textContent=t),s}function hl(n){if(n.getElementById("mtf-styles"))return;let e=n.createElement("style");e.id="mtf-styles",e.textContent=ro+`
`+dl,n.head.appendChild(e)}function Lo(n={}){let e=globalThis.document,t={...ll[n.app]??{name:n.app,kind:"",side:"play",icon:n.app},...pl(n,["name","kind","side"])},s=n.shell??gs();hl(e);try{ko()}catch{}let r=ne("div","mtf es-app");r.dataset.app=n.app,r.dataset.side=t.side,r.dataset.context=s?"shell":"site";let o=ne("header","mtf-head es-shellbar"),a=ne("div","brand"),l=ne("span","mtf-icon");l.setAttribute("aria-hidden","true"),l.innerHTML=oo[t.icon]??"";let i=ne("div"),d=ne("h1","nm",t.name);d.style.margin="0",i.append(d,ne("div","k",[t.kind,cl[t.side]].filter(Boolean).join(" \xB7 "))),a.append(l,i);let h=ne("div","mtf-current");h.setAttribute("aria-label","Now open");let u=ne("span","mtf-cur-label"),p=ne("span","mtf-dot");p.hidden=!0,p.title="Changed since you chose it",p.setAttribute("role","img"),p.setAttribute("aria-label","changed");let m=ne("span","mtf-cur-detail");h.append(u,p,m);let c=ne("div","mtf-slot"),g=ne("div","mtf-cont");g.hidden=!0;let y=ne("button","es-btn","Continue with\u2026");y.type="button",y.setAttribute("aria-haspopup","true"),y.setAttribute("aria-expanded","false");let M=ne("div","mtf-menu");M.hidden=!0,M.setAttribute("role","group"),M.setAttribute("aria-label","Continue with another piece");let C=`mtf-menu-${n.app}`;M.id=C,y.setAttribute("aria-controls",C),g.append(y,M);let k=ne("div","mtf-cluster");o.append(a,h,c,g,k);let A=ne("div","mtf-status");A.setAttribute("role","group"),A.setAttribute("aria-label","Where sound and time come from");let N=ne("main","mtf-body");N.id="mtf-body";let S=ne("footer","mtf-foot"),B=ne("p","mtf-msg");B.setAttribute("role","status"),B.setAttribute("aria-live","polite"),B.dataset.idle=n.idle??"";let _=ne("div","mtf-actions");if(S.append(B,_),r.append(o,A,N,S),n.content)N.append(n.content);else for(let L of[...e.body.childNodes])L.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(L.tagName)||N.append(L);e.body.prepend(r);for(let L of N.querySelectorAll("h1"))L.closest(".mtf-keep-h1")||(L.setAttribute("role","heading"),L.setAttribute("aria-level","2"));let F=null;try{F=wo(k,{midi:n.midi??null,library:n.library??null,densityTarget:r})}catch{}let q=[],V=L=>{M.hidden=!0,y.setAttribute("aria-expanded","false"),L&&y.focus()};y.addEventListener("click",()=>{if(!M.hidden)return V(!1);te(),M.hidden=!1,y.setAttribute("aria-expanded","true"),M.querySelector("button:not(:disabled)")?.focus()}),M.addEventListener("keydown",L=>{let I=[...M.querySelectorAll("button:not(:disabled)")],b=I.indexOf(e.activeElement);L.key==="Escape"?(L.preventDefault(),V(!0)):L.key==="ArrowDown"?(L.preventDefault(),I[(b+1)%I.length]?.focus()):L.key==="ArrowUp"&&(L.preventDefault(),I[(b-1+I.length)%I.length]?.focus())}),e.addEventListener("mousedown",L=>{!M.hidden&&!g.contains(L.target)&&V(!1)},!0);function te(){M.replaceChildren();for(let L of q){let I=typeof L.unavailable=="function"?L.unavailable():L.unavailable,b=ne("button","es-btn");b.type="button";let f=s&&L.shellLabel?L.shellLabel:L.label;b.append(ne("span",null,f));let E=I||(s?L.shellNote??L.note:L.note);E&&b.append(ne("small",null,E)),b.disabled=!!I,b.addEventListener("click",async()=>{V(!0);try{let P=await L.run();P?.text&&T.confirm(P.text)}catch(P){T.say(P?.message||String(P))}}),M.append(b)}}let J=-60,U=null,Z=L=>L<=J?"silent":`${L<-.5?"\u2212":""}${Math.abs(Math.round(L))} dB`;function x(){if(!U)return;let L=A.querySelector(".it[data-key=input]");L?L.after(U):A.prepend(U)}let T={root:r,head:o,slot:c,body:N,status:A,foot:S,shell:s,cluster:F,setCurrent({label:L="",detail:I="",changed:b=!1}={}){u.textContent=L,m.textContent=I,p.hidden=!b},setStatus(L={}){A.replaceChildren();for(let[I,b]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let f=L[I];if(f==null||f==="")continue;let E=typeof f=="string"?{text:f}:f,P=ne(E.open?"button":"span","it");if(E.open&&(P.type="button",P.addEventListener("click",E.open)),E.on!=null){let R=ne("span","led"+(E.on?" on":""));R.setAttribute("aria-hidden","true"),P.append(R)}(b||E.word)&&P.append(ne("b",null,E.word??b)),P.append(ne("span",null,E.text)),P.dataset.key=I,A.append(P)}x()},setLevel(L){if(L==null){U?.remove(),U=null;return}if(!U){U=ne("span","it mtf-level"),U.setAttribute("role","meter"),U.setAttribute("aria-label","Input level"),U.setAttribute("aria-valuemin",String(J)),U.setAttribute("aria-valuemax","0");let R=ne("span","bar");R.setAttribute("aria-hidden","true"),R.append(ne("span","rms"),ne("span","pk")),U.append(ne("b",null,"Level"),R,ne("span","v")),x()}let I=Number.isFinite(L.peak)?Math.min(0,L.peak):J,b=Number.isFinite(L.rms)?Math.min(I,L.rms):I,f=R=>`${Math.max(0,R-J)/-J*100}%`;U.querySelector(".rms").style.width=f(b),U.querySelector(".pk").style.left=f(I);let E=I>-.1;U.classList.toggle("clip",E);let P=E?"0 dB, clip":Z(I);U.querySelector(".v").textContent=P,U.setAttribute("aria-valuenow",String(Math.max(J,Math.round(I)))),U.setAttribute("aria-valuetext",I<=J?"silent":`peak ${P}`)},setContinue(L=[]){q=L,g.hidden=!L.length,M.hidden||te()},say(L){_.replaceChildren(),B.textContent="",B.textContent=L??""},confirm(L,I=[]){T.say(L);for(let b of I){let f=ne("button","es-btn es-small",b.label);f.type="button",f.addEventListener("click",()=>{b.run(),b.once!==!1&&f.remove()}),_.append(f)}},arrival(L,I=[]){N.querySelector(".mtf-arrival")?.remove();let b=ne("div","mtf-arrival");b.setAttribute("role","region"),b.setAttribute("aria-label","What arrived"),b.append(ne("p",null,L));for(let E of I){let P=ne("button","es-btn es-small",E.label);P.type="button",P.addEventListener("click",()=>{E.run?.(),E.close!==!1&&b.remove()}),b.append(P)}let f=ne("button","es-btn es-small","Close");return f.type="button",f.addEventListener("click",()=>b.remove()),b.append(f),N.prepend(b),b}};return T}function pl(n,e){let t={};for(let s of e)n[s]!=null&&(t[s]=n[s]);return t}var vs=Object.freeze(["reverse","pingpong","forward"]),Ze=Object.freeze({min:.25,max:20,step:.05}),_t=Object.freeze({min:1,max:32,step:1});var $o=(n,e,t)=>Math.min(t,Math.max(e,n));function wn({external:n=!1,playing:e=!1}={}){return{external:n,clockRunning:n?!1:e,userPaused:!1,started:0}}function No(n,e){switch(e.type){case"toggle":if(!n.external){let t=!n.clockRunning;return{...n,clockRunning:t,started:t?n.started+1:n.started}}return n.clockRunning?{...n,userPaused:!n.userPaused}:n.userPaused?{...n,userPaused:!1}:n;case"clock":return!n.external||e.running===n.clockRunning?n:e.running?{...n,clockRunning:!0,userPaused:!1,started:n.started+1}:{...n,clockRunning:!1};case"external":return e.external===n.external?n:{external:e.external,clockRunning:!1,userPaused:!1,started:n.started};default:return n}}function bt(n){return n.clockRunning&&!(n.external&&n.userPaused)}function kn(n){return bt(n)?"playing":n.external&&!n.clockRunning&&!n.userPaused?"ready":"paused"}var Po=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),xs=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),zo=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),To=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function Io(n,e,t){let s=To[n]??To.forward;if(n!==e)return s.other;let r=kn(t);return r==="paused"&&t.external&&!t.clockRunning?s.pausedStopped:s[r]}function Oo(n){let e=kn(n);return e==="paused"&&n.external&&n.clockRunning?zo.pausedHeld:zo[e]}function Vt(n){if(n.mode==="sync"){let t=$o(Math.round(n.beats??4),_t.min,_t.max);return t===1?"1 beat":`${t} beats`}let e=$o(n.seconds??2,Ze.min,Ze.max);return`${Number(e.toFixed(e<1?2:1))} s`}function Fo(n,e=4){if(typeof n!="number"||!(n>=0))return"";let t=Math.max(1,Math.round(e)),s=Math.floor(n+1e-9);return`Bar ${Math.floor(s/t)+1}, beat ${s%t+1}`}var Do="http://www.w3.org/2000/svg",ul={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function Ro(n){let{w:e,d:t}=ul[n],s=document.createElementNS(Do,"svg");s.setAttribute("width",String(e)),s.setAttribute("height","16"),s.setAttribute("viewBox",`0 0 ${e} 16`),s.setAttribute("aria-hidden","true"),s.setAttribute("focusable","false");let r=document.createElementNS(Do,"path");return r.setAttribute("d",t),r.setAttribute("fill","currentColor"),s.appendChild(r),s}var vt=[Math.log(Ze.min),Math.log(Ze.max)],fl=n=>Math.round((Math.log(n)-vt[0])/(vt[1]-vt[0])*1e3),ml=n=>{let e=Math.exp(vt[0]+n/1e3*(vt[1]-vt[0]));return Math.round(e/Ze.step)*Ze.step};function gl(n){let e=Math.round(n?.bpm??0);switch(n?.source){case"host":return e?`Host, ${e} BPM`:"Host";case"midi":return e?`MIDI clock, ${e} BPM`:"MIDI clock";default:return"Own clock"}}function Bo(n,e={}){let t={directions:[...vs],direction:"forward",state:wn(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...e};n.replaceChildren();let s=document.createElement("div");s.className="es-transport",s.setAttribute("role","group"),s.setAttribute("aria-label",t.label);let r=document.createElement("div");r.className="es-transport-seg";let o=new Map;for(let A of vs){if(!t.directions.includes(A))continue;let N=document.createElement("button");N.type="button",N.className="es-transport-btn",N.dataset.dir=A;let S=document.createElement("span");S.className="es-transport-dot",S.setAttribute("aria-hidden","true"),N.append(Ro(A),S),N.addEventListener("click",()=>{A===t.direction?t.onToggle?.():t.onDirection?.(A)}),o.set(A,N),r.appendChild(N)}r.addEventListener("keydown",A=>{let N={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(A.key in N)||o.size<2)return;let S=[...o.values()],B=S.indexOf(document.activeElement);B<0||(A.preventDefault(),S[(B+N[A.key]+S.length)%S.length].focus())});let a=document.createElement("span");a.className="es-transport-word",a.setAttribute("aria-hidden","true");let l=document.createElement("span");l.className="es-transport-pos es-num";let i=document.createElement("span");i.className="es-transport-clock";let d=document.createElement("span");d.className="es-badge";let h=document.createElement("label");h.className="es-transport-tempo";let u=document.createElement("span");u.textContent="Tempo";let p=document.createElement("input");p.type="number",p.className="es-control es-num",p.min="20",p.max="400",p.step="1",p.setAttribute("aria-label","Tempo, beats per minute");let m=document.createElement("span");m.textContent="BPM",m.setAttribute("aria-hidden","true"),h.append(u,p,m),p.addEventListener("change",()=>{let A=Math.min(400,Math.max(20,Number(p.value)||120));p.value=String(A),t.onTempo?.(A)}),i.append(d,h);let c=document.createElement("span");c.className="es-transport-loop";let g=document.createElement("button");g.type="button",g.className="es-btn es-small",g.addEventListener("click",()=>{!t.loop||!t.freeAllowed||t.onLoop?.({...t.loop,mode:t.loop.mode==="sync"?"free":"sync"})});let y=document.createElement("input");y.type="range",y.className="es-transport-length",y.setAttribute("aria-label","Loop length");let M=document.createElement("output");M.className="es-num",M.setAttribute("aria-hidden","true"),y.addEventListener("input",()=>{if(!t.loop)return;let A=Number(y.value),N=t.loop.mode==="sync"?{...t.loop,beats:A}:{...t.loop,seconds:ml(A)};M.textContent=Vt(N),y.setAttribute("aria-valuetext",Vt(N)),t.onLoop?.(N)}),c.append(g,y,M);let C=document.createElement("p");C.className="es-sr-only",C.setAttribute("aria-live","polite"),s.append(r,a,l,i,c,C),n.appendChild(s);function k(){let A=kn(t.state),N=o.size===1;s.dataset.status=A,r.hidden=o.size===0;for(let[F,q]of o){let V=F===t.direction||N;q.classList.toggle("es-active",V),q.setAttribute("aria-pressed",String(V&&A==="playing")),q.tabIndex=V?0:-1,q.title=t.unavailable||(N?xs[A]:Po[F]),t.unavailable?q.setAttribute("aria-disabled","true"):q.removeAttribute("aria-disabled"),N?(q.replaceChild(Ro(A==="playing"?"pause":"forward"),q.firstChild),q.setAttribute("aria-label",A==="playing"?"Pause":"Play")):q.setAttribute("aria-label",Io(F,t.direction,t.state))}a.textContent=xs[A];let S=Fo(t.position,t.beatsPerBar);l.hidden=!S,l.textContent!==S&&(l.textContent=S);let B=Oo(t.state);C.textContent!==B&&(C.textContent=B),i.hidden=t.clock===null;let _=!t.clock||t.clock.source==="own";if(d.textContent=gl(t.clock),h.hidden=!_,_&&document.activeElement!==p&&(p.value=String(Math.round(t.clock?.bpm??120))),c.hidden=!t.loop,t.loop){let F=t.loop.mode==="sync"||!t.freeAllowed;g.hidden=!t.freeAllowed,g.textContent=F?"Sync":"Free",g.setAttribute("aria-label",F?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let q=F?{...t.loop,mode:"sync"}:t.loop;F?(y.min=String(_t.min),y.max=String(_t.max),y.step="1",y.value=String(Math.round(q.beats??4))):(y.min="0",y.max="1000",y.step="1",y.value=String(fl(Math.min(Ze.max,Math.max(Ze.min,q.seconds??2))))),M.textContent=Vt(q),y.setAttribute("aria-valuetext",Vt(q))}}return k(),{update(A){Object.assign(t,A),k()},destroy(){s.remove()},root:s}}function jo(n,{root:e=document,onRestart:t}={}){let s=r=>{if(r.code!=="Space"&&r.key!==" "||r.defaultPrevented||r.repeat||r.altKey||r.ctrlKey||r.metaKey)return;let o=r.target;o instanceof Element&&(o.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||o.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(r.preventDefault(),r.shiftKey&&t?t():n())};return e.addEventListener("keydown",s),()=>e.removeEventListener("keydown",s)}function Mn(n){let e=Math.abs(n),t=n<0?"\u2212":"";return e>=1e3?`${t}${(e/1e3).toFixed(e>=1e4?1:2)}k`:e>=100?t+Math.round(e):e>=10?t+e.toFixed(1):t+e.toFixed(2)}var ys=n=>String(Number(n.toPrecision(7))).replace("-","\u2212");function qo(n){let e=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(n).trim().replace(",","."));if(!e)return null;let t=Number(e[2]);return/^k/i.test(e[3]??"")&&(t*=1e3),(e[1]==="-"||e[1]==="\u2212")&&(t=-t),{value:t,percent:e[3]==="%"}}function Ho(n,{shown:e,editable:t,commit:s,leave:r,onUnreadable:o}){let a=null,l=()=>{a=t(),n.value=a};function i(){if(a===null||n.value===a)return!0;let d=n.value,h=s(d);return h||o?.(d),l(),h}return n.addEventListener("focus",()=>{l(),n.select?.()}),n.addEventListener("change",i),n.addEventListener("blur",()=>{i(),a=null,n.value=e()}),n.addEventListener("keydown",d=>{d.key==="Enter"?(d.preventDefault(),i()?r?.():n.select?.()):d.key==="Escape"&&a!==null&&(d.preventDefault(),d.stopPropagation(),l(),r?.())}),{paint(){a===null?n.value=e():n.value===a&&l()}}}function _o(n,e){let t=null,s=()=>{clearTimeout(t),t=null};n.addEventListener("pointerdown",r=>{if(r.button>0||n.disabled)return;let o=document.activeElement;o&&o!==n&&n.parentElement?.contains(o)&&o.blur(),s(),e();let a=()=>{if(n.disabled||!n.isConnected)return s();e(),t=setTimeout(a,70)};t=setTimeout(a,420)});for(let r of["pointerup","pointercancel","pointerleave","blur"])n.addEventListener(r,s);return n.addEventListener("click",r=>{r.detail===0&&e()}),n.addEventListener("contextmenu",r=>{r.preventDefault(),r.stopPropagation()}),s}var bl=0;function Sn(n,e={}){let t={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onUnreadable:null,...e},s=b=>Math.max(t.min,Math.min(t.max,b));t.value=s(t.value),t.default===void 0&&(t.default=t.value);let r=`es-slider-${++bl}`,o=document.createElement("div");o.className="es-slider",o.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${r}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${r}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${r}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,n.replaceChildren(o);let a=b=>o.querySelector(b),l=a(".es-slider-label"),i=a(".es-slider-val"),d=a(".es-slider-track"),h=a(".es-slider-fill"),u=a(".es-slider-thumb"),p=a(".es-slider-ends"),m=[...o.querySelectorAll(".es-stepper")],c=()=>t.curve==="exp"&&t.min>0,g=b=>Number(b.toPrecision(12)),y=b=>{let f=c()?Math.log(b/t.min)/Math.log(t.max/t.min):(b-t.min)/(t.max-t.min||1);return Math.max(0,Math.min(1,f))},M=b=>{let f=t.curve==="int"?t.step||1:t.step;return s(g(f?t.min+Math.round((b-t.min)/f)*f:b))},C=b=>(b=Math.max(0,Math.min(1,b)),M(c()?t.min*(t.max/t.min)**b:t.min+b*(t.max-t.min))),k=()=>t.min<0&&t.max>0?y(0):.5,A=b=>t.format?t.format(b):t.curve==="int"?ys(b):Mn(b);function N(b){return!t.ends?.[0]||!t.ends?.[1]?"":b<.4?`, toward ${t.ends[0]}`:b>.6?`, toward ${t.ends[1]}`:", in the middle"}let S=()=>Math.max(Math.abs(t.min),Math.abs(t.max))<=2,B=()=>S()&&/%$/.test(A(t.value)),_=Ho(i,{shown:()=>A(t.value),editable:()=>t.parse||B()?A(t.value):ys(t.value),commit(b){if(t.disabled)return!0;let f=t.parse?null:qo(b),E=t.parse?t.parse(b):f&&(B()||f.percent&&S()?f.value/100:f.value);return E==null||!Number.isFinite(E)?!1:(V(t.curve==="int"?M(E):s(E)),!0)},leave:()=>d.focus({preventScroll:!0}),onUnreadable:b=>t.onUnreadable?.(b)});function F(){let b=[t.min,t.max,t.default,t.value,C(.25),C(.5),C(.75)].map(f=>A(f).length);i.style.width=`calc(${Math.max(...b)+.5}ch + 12px)`}function q(){let b=y(t.value);o.hidden=!!t.hidden,o.classList.toggle("es-disabled",!!t.disabled),o.classList.toggle("es-bipolar",!!t.bipolar),o.classList.toggle("es-compact",!!t.compact),o.style.setProperty("--es-slider-hue",t.hue),o.style.setProperty("--es-slider-centre",`${k()*100}%`),l.textContent!==t.label&&(l.textContent=t.label);let f=t.bipolar?Math.min(b,k()):0;h.style.left=`${f*100}%`,h.style.width=`${(t.bipolar?Math.abs(b-k()):b)*100}%`,u.style.left=`${b*100}%`,d.setAttribute("aria-valuemin",String(t.min)),d.setAttribute("aria-valuemax",String(t.max)),d.setAttribute("aria-valuenow",String(t.value)),d.setAttribute("aria-valuetext",A(t.value)+N(b)),t.disabled?d.setAttribute("aria-disabled","true"):d.removeAttribute("aria-disabled"),i.readOnly=!!t.disabled,m[0].disabled=!!t.disabled||t.value<=t.min,m[1].disabled=!!t.disabled||t.value>=t.max,p.hidden=!(t.ends?.[0]||t.ends?.[1]),p.children[0].textContent=t.ends?.[0]??"",p.children[1].textContent=t.ends?.[1]??"",_.paint()}function V(b){t.disabled||b===t.value||(t.value=b,q(),t.onChange?.(t.value))}function te(b,f=!1){t.curve==="int"?V(s(g(t.value+b*(f?1:t.step||1)))):t.step?V(s(g(t.value+b*t.step*(f?.1:1)))):V(C(y(t.value)+b*(f?.25:1)/100))}let J=null,U=b=>{J&&!J.contains(b.target)&&Z(!1)};function Z(b=!0){if(!J)return;let f=J;J=null,document.removeEventListener("pointerdown",U,!0),f.remove(),b&&d.focus({preventScroll:!0})}function x(){if(t.disabled)return;Z(!1),J=document.createElement("div"),J.className="es-slider-menu",J.setAttribute("role","menu"),J.setAttribute("aria-label",t.label);let b=(E,P)=>{let R=document.createElement("button");return R.type="button",R.tabIndex=-1,R.setAttribute("role","menuitem"),R.textContent=E,R.addEventListener("click",()=>{Z(!1),P()}),J.append(R),R},f=b(`Reset to default (${A(t.default)})`,()=>{V(s(t.default)),d.focus({preventScroll:!0})});b("Type a value",()=>i.focus()),J.addEventListener("keydown",E=>{let P=[...J.children],R=P.indexOf(document.activeElement);if(E.key==="Escape")Z();else if(E.key==="Tab"){Z();return}else if(E.key==="ArrowDown")P[(R+1)%P.length].focus();else if(E.key==="ArrowUp")P[(R-1+P.length)%P.length].focus();else if(E.key==="Home")P[0].focus();else if(E.key==="End")P.at(-1).focus();else return;E.preventDefault(),E.stopPropagation()}),document.addEventListener("pointerdown",U,!0),o.append(J),f.focus({preventScroll:!0})}o.addEventListener("contextmenu",b=>{b.target===i&&document.activeElement===i||(b.preventDefault(),J||x())});let T=null;d.addEventListener("pointerdown",b=>{if(b.button>0||t.disabled)return;b.preventDefault(),T?.(),d.focus({preventScroll:!0});try{d.setPointerCapture(b.pointerId)}catch{}d.classList.add("es-dragging");let f=Math.max(40,d.getBoundingClientRect().width),E=y(t.value),P=b.clientX,R=b.clientY,W=!1,K=!1,G=setTimeout(()=>{W||(H(),x())},650),D=Y=>{if(Y.pointerId!==b.pointerId)return;let se=Math.abs(Y.clientX-b.clientX),he=Math.abs(Y.clientY-b.clientY);if((se>3||he>3)&&(W=!0),!W)return;he>26&&he>se&&(K=!0);let me=K||Y.shiftKey||Y.altKey;d.classList.toggle("es-fine",me);let ye=Y.clientX-P+(K?R-Y.clientY:0);P=Y.clientX,R=Y.clientY,E=Math.max(0,Math.min(1,E+ye*(me?.1:1)/f)),ye&&V(C(E))},H=Y=>{Y&&Y.pointerId!==b.pointerId||(clearTimeout(G),d.classList.remove("es-dragging","es-fine"),d.removeEventListener("pointermove",D),d.removeEventListener("pointerup",H),d.removeEventListener("pointercancel",H),T=null)};T=H,d.addEventListener("pointermove",D),d.addEventListener("pointerup",H),d.addEventListener("pointercancel",H)});let L=0;o.addEventListener("wheel",b=>{let f=document.activeElement;if(!(t.disabled||f!==d&&f!==i||!b.deltaY)){if(b.preventDefault(),Math.abs(b.deltaY)>=50||b.deltaMode){L=0,te(b.deltaY<0?1:-1);return}L+=b.deltaY,Math.abs(L)>=24&&(te(L<0?1:-1),L=0)}},{passive:!1}),d.addEventListener("keydown",b=>{if(b.ctrlKey||b.metaKey)return;let f=b.key;if(f==="ArrowRight"||f==="ArrowUp")te(1,b.shiftKey);else if(f==="ArrowLeft"||f==="ArrowDown")te(-1,b.shiftKey);else if(f==="PageUp")te(10);else if(f==="PageDown")te(-10);else if(f==="Home")V(t.min);else if(f==="End")V(t.max);else if(f==="Backspace"||f==="Delete")V(s(t.default));else if(f==="ContextMenu"||f==="F10"&&b.shiftKey)x();else return;b.preventDefault()});let I=m.map(b=>_o(b,()=>te(Number(b.dataset.d))));return F(),q(),{el:o,get value(){return t.value},update(b){Object.assign(t,b),t.value=s(t.value),["min","max","step","curve","format","default"].some(f=>f in b)&&F(),q()},destroy(){T?.(),I.forEach(b=>b()),Z(!1),o.remove()}}}var We=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],ot=n=>(Math.round(n)%12+12)%12,Vo=n=>Math.floor(Math.round(n)/12)-1;function ws(n){let e=Math.round((n-Math.round(n))*100),t=`${We[ot(n)]}${Vo(n)}`;return Math.abs(e)<3?t:`${t} ${e>0?"+":"\u2212"}${Math.abs(e)}\xA2`}var Wt=n=>n.replaceAll("\u266F"," sharp ").replaceAll("\u266D"," flat ").replace(/ +/g," ").trim(),Wo=n=>`${Wt(We[ot(n)])} ${Vo(n)}`;function An(n){return n.name?`${We[n.tonic]} ${n.name.toLowerCase()}`:[...n.pcs].map(e=>We[e]).join(", ")}function Uo(n,e,t){let s=new Set(n.pcs),r=[];for(let o=Math.ceil(e);o<=Math.floor(t);o++)s.has(ot(o))&&r.push(o);return r}var Go="http://www.w3.org/2000/svg",ks=18,vl=28,xl=12,yl=24,Ko=.6,wl={pcs:[0,1,2,3,4,5,6,7,8,9,10,11],tonic:null},Qe=(n,e,t)=>Math.max(e,Math.min(t,n)),ke=(n,e,t="")=>{let s=document.createElement(n);return s.className=e,s.textContent=t,s},xt=(n,e)=>n.reduce((t,s,r)=>Math.abs(s-e)<Math.abs(n[t]-e)?r:t,0),Ms=n=>Qe((n.stability??60)/100,0,1),kl=0;function Yo(n,e={}){let t={ribbons:[],bend:1,glide:90,label:"Ribbons",showStability:!0,thread:!0,backdrop:null,feel:null,hidden:!1,onNote:null,onStability:null,onHead:null,...e},s=`ribbons${++kl}`,r=ke("div","es-ribbons"),o=ke("div","es-ribbons-board"),a=ke("div","es-ribbons-stability"),l=ke("p","es-sr-only");o.setAttribute("role","group"),l.id=`${s}-help`,r.append(o,l,a),n.replaceChildren(r);let i=new Map,d=[],h=[0,0];function u(){for(let x of[...i.keys()])q(x);for(let x of d)x.slider?.destroy();r.hidden=!!t.hidden,o.setAttribute("aria-label",t.label),o.style.setProperty("--es-ribbons-n",String(Math.max(1,t.ribbons.length))),p(),o.replaceChildren(),a.replaceChildren(),a.hidden=!t.showStability,d=t.ribbons.map((x,T)=>{let L=ke("div","es-ribbon"),I=ke(t.onHead?"button":"div","es-ribbon-head"),b=ke("div","es-ribbon-surface");t.onHead&&(I.type="button",I.setAttribute("aria-haspopup","dialog"),I.addEventListener("click",()=>t.onHead?.(T))),b.tabIndex=0,b.setAttribute("role","slider"),b.setAttribute("aria-orientation","vertical"),b.setAttribute("aria-describedby",l.id),L.append(I,b),o.append(L);let f={k:T,r:x,el:L,head:I,surface:b,targets:[],vt:[],v0:0,centre:null,marks:[],cursor:null,slider:null,byKeys:!1};return t.showStability&&(f.slider=Sn(a.appendChild(ke("div","")),{label:`${x.name} stability`,min:0,max:100,step:1,value:x.stability??60,compact:!0,format:E=>`${Math.round(E)}%`,onChange:E=>{f.r={...f.r,stability:E},t.ribbons=t.ribbons.map((P,R)=>R===T?f.r:P),g(f),t.onStability?.(T,E);for(let[P,R]of i)R.k===T&&F(P,R)}})),te(f),m(f),f}),h=c()}function p(){l.textContent=`Up and down arrows choose a note. Hold Space or Enter to play it; while it plays, up and down glide to the next note and left and right ${t.bend?"bend":"brighten"}. Escape lets go.`}function m(x,T=null){let{r:L}=x,I=L.set??wl;x.targets=Uo(I,L.low,L.high),x.targets.length||(x.targets=[Math.round((L.low+L.high)/2)]),x.cursor=T===null?Math.floor(x.targets.length/2):xt(x.targets,T);let b=L.words??(L.set?An(L.set):"every pitch"),f=L.tag??(L.set?L.set.name??We[L.set.tonic]:"");x.head.replaceChildren(ke("span","es-ribbon-name",L.name),ke("span","es-ribbon-set",f)),t.onHead&&x.head.setAttribute("aria-label",`${L.name}: ${b}`),x.surface.setAttribute("aria-label",`${L.name} ribbon, ${b}`),x.el.classList.toggle("es-ribbon-look",!!L.look);for(let[E,P]of Object.entries(L.look??{}))x.el.style.setProperty(`--es-ribbon-${E}`,P);x.slider?.update({label:`${L.name} stability`,value:L.stability??60}),g(x)}let c=()=>[d[0]?.surface.clientWidth||0,d[0]?.surface.clientHeight||0];function g(x){let T=x.targets,L=x.surface.clientHeight||300;if(x.v0=0,x.vt=T,T.length>1&&L/T.length<xl){let G=T[T.length-1],D=x.centre??T[x.cursor],H=Qe(D-ks/2,T[0],Math.max(T[0],G-ks)),Y=H+ks;x.v0=T.findIndex(se=>se>=H-1e-6),x.vt=T.filter(se=>se>=H-1e-6&&se<=Y+1e-6)}for(let G of x.surface.querySelectorAll(".es-ribbon-back, .es-ribbon-tick, .es-ribbon-pill, .es-ribbon-more"))G.remove();let I=x.vt.length,b=L/I,f=new Set(x.r.guides??[]),E=x.r.set?.tonic??null;if(t.backdrop||t.thread){let G=document.createElementNS(Go,"svg");G.setAttribute("class",`es-ribbon-back${t.backdrop?"":" es-ribbon-thread"}`),G.setAttribute("aria-hidden","true"),x.surface.prepend(G),(t.backdrop??y)(x,G)}let P=G=>(I-G-.5)*b,R=new Set,W=G=>ot(x.vt[G])===E?0:f.has(ot(x.vt[G]))?1:2;for(let G of x.vt.map((D,H)=>H).sort((D,H)=>W(D)-W(H)||D-H))(b>=vl||W(G)<2)&&[...R].every(D=>Math.abs(P(G)-P(D))>=yl)&&R.add(G);x.marks=x.vt.map((G,D)=>{let H=ke("span",`es-ribbon-tick${ot(G)===E?" es-tonic":""}`);if(H.style.top=`${(1-(D+.5)/I)*100}%`,H.style.height=`${Math.max(3,Ms(x.r)*b)}px`,H.setAttribute("aria-hidden","true"),x.surface.append(H),!R.has(D))return{tick:H,pill:null};let Y=ke("span","es-ribbon-pill");Y.style.top=H.style.top,Y.setAttribute("aria-hidden","true");let[se,he]=M(x,G);return Y.append(ke("b","",se),ke("small","",he)),x.surface.append(Y),{tick:H,pill:Y}});let K=(G,D,H,Y)=>{if(!G)return;let se=ke("span",`es-ribbon-more ${D}`,`${H} ${G}${x.surface.clientWidth<80?"":` ${Y}`}`);se.setAttribute("aria-hidden","true"),x.surface.append(se)};K(T.length-x.v0-I,"es-up","\u25B2","higher"),K(x.v0,"es-down","\u25BC","lower"),C(x),k(x)}function y(x,T){T.setAttribute("viewBox","0 0 100 400"),T.setAttribute("preserveAspectRatio","none");let L=x.vt.length,I=400/L,b=Ms(x.r),f=b*I/2,E=(1-b)*34,P=G=>400-(G+.5)*I,R=G=>Number(G.toFixed(2)),W=`M50 400L50 ${R(P(0)+f)}`;for(let G=0;G<L;G++){W+=`L50 ${R(P(G)-f)}`;let D=P(G)-f,H=P(G+1)+f;if(G===L-1||E===0)continue;let Y=R(50+E*((x.v0+G)%2?-1:1));W+=`C${Y} ${R(D-(D-H)*.3)} ${Y} ${R(H+(D-H)*.3)} 50 ${R(H)}`}let K=document.createElementNS(Go,"path");K.setAttribute("d",`${W}L50 0`),K.setAttribute("vector-effect","non-scaling-stroke"),T.append(K)}function M(x,T){if(x.r.names)return x.r.names(T);let L=We[ot(T)];return[L,ws(T).slice(L.length)]}function C(x){let T=x.targets.length,L=x.cursor,{surface:I}=x,b=(f,E)=>{I.getAttribute(f)!==E&&I.setAttribute(f,E)};b("aria-valuemin","1"),b("aria-valuemax",String(T)),b("aria-valuenow",String(L+1)),b("aria-valuetext",`${x.r.names?x.r.names(x.targets[L]).filter(Boolean).map(Wt).join(", "):Wo(x.targets[L])}, note ${L+1} of ${T}${i.has(`k${x.k}`)?", playing":""}`),I.classList.toggle("es-by-keys",x.byKeys),x.marks.forEach((f,E)=>{for(let P of[f.tick,f.pill])P?.classList.toggle("es-chosen",x.byKeys&&E===L-x.v0)})}function k(x){let T=new Set;for(let L of i.values()){if(L.k!==x.k)continue;let I=xt(x.vt,L.pitch);Math.abs(x.vt[I]-L.pitch)<.05&&T.add(I)}x.marks.forEach((L,I)=>{for(let b of[L.tick,L.pill])b?.classList.toggle("es-held",T.has(I))})}function A(x,T){x.vt.length===x.targets.length||[...i.values()].some(L=>L.k===x.k&&L.pointer)||T>x.vt[0]+3&&T<x.vt[x.vt.length-1]-3||(x.centre=T,g(x))}function N(x,T){let L=x.vt,I=L.length;if(I===1)return L[0];let b=Qe(T,0,I-1),f=Math.min(I-2,Math.floor(b)),E=b-f,P=Ms(x.r)/2;return E<=P?L[f]:E>=1-P?L[f+1]:L[f]+(L[f+1]-L[f])*(E-P)/(1-2*P)}function S(x){let T=d[x.k],L=T.surface.getBoundingClientRect(),I=L.width||1,b=L.height||1,f=T.vt.length,E=Qe(x.pointer?(1-(x.y-L.top)/b)*f-.5+x.landed:T.cursor-T.v0,0,f-1),P=x.pointer?x.x-x.x0:0,R=x.pointer?Qe(P/Math.max(40,I/2),-1,1):x.side,W=x.pointer?N(T,E):T.targets[T.cursor],K=t.feel?.({place:E,side:R,dx:P,width:I,across:x.pointer?(x.x-L.left)/I:.5,keys:!x.pointer,pen:!!x.pen,pressure:x.force},T)??{base:W,pitch:W+R*t.bend,timbre:Math.min(1,.45+.55*Math.abs(R)),press:x.force};x.base=K.base,x.pitch=K.pitch+x.lag,x.timbre=K.timbre,x.press=K.press;let G=x.pointer?(x.y-L.top)/b:1-(xt(T.vt,x.base)+.5)/f,D=x.pointer?(x.x-L.left)/I:.5+R*.35;x.dot.style.top=`${Qe(G,0,1)*100}%`,x.dot.style.left=`${Qe(D,0,1)*100}%`,x.read.style.top=x.dot.style.top,x.read.textContent=ws(x.pitch),k(T)}function B(x,T,L){L.sent={pitch:L.pitch,timbre:L.timbre,press:L.press},t.onNote?.({type:x,id:`${s}-${T}`,ribbon:L.k,...L.sent,press:x==="off"?0:L.press})}function _(x,T,L){let I={k:T.k,side:0,lag:0,landed:0,force:Ko,...L,dot:ke("span","es-ribbon-finger"),read:ke("span","es-ribbon-read")};for(let b of[I.dot,I.read])b.setAttribute("aria-hidden","true"),T.surface.append(b);i.set(x,I),S(I),C(T),B("on",x,I)}function F(x,T){S(T),!(Math.abs(T.pitch-T.sent.pitch)<.002&&Math.abs(T.timbre-T.sent.timbre)<.01&&Math.abs(T.press-T.sent.press)<.01)&&B("move",x,T)}function q(x){let T=i.get(x),L=T&&d[T.k];T&&(i.delete(x),T.dot.remove(),T.read.remove(),B("off",x,T),T.pointer&&(L.cursor=xt(L.targets,T.base),A(L,T.base)),k(L),C(L),i.size||U())}function V(x,T,L){T.lag=0,S(T);let I=L-T.pitch,b=performance.now(),f=T.run={};if(!I)return;if(!(t.glide>0)){B("move",x,T);return}T.lag=I,S(T);let E=P=>{if(i.get(x)!==T||T.run!==f)return;let R=Qe((P-b)/t.glide,0,1);T.lag=I*(1-R)**2,S(T),B("move",x,T),R<1&&requestAnimationFrame(E)};requestAnimationFrame(E)}function te(x){let{surface:T,k:L}=x,I=`k${L}`;T.addEventListener("pointerdown",b=>{if(!(b.button>0)){b.preventDefault(),x.byKeys=!1,T.focus({preventScroll:!0}),x.byKeys=!1,C(x);try{T.setPointerCapture?.(b.pointerId)}catch{}q(b.pointerId),_(b.pointerId,x,{pointer:!0,x:b.clientX,y:b.clientY,x0:b.clientX,pen:b.pointerType==="pen",force:J(b)})}}),T.addEventListener("pointermove",b=>{let f=i.get(b.pointerId);f&&(Object.assign(f,{x:b.clientX,y:b.clientY,force:J(b)}),F(b.pointerId,f))});for(let b of["pointerup","pointercancel","lostpointercapture"])T.addEventListener(b,f=>q(f.pointerId));T.addEventListener("focus",()=>{x.byKeys=!0,C(x)}),T.addEventListener("blur",()=>{q(I),x.byKeys=!1,C(x)}),T.addEventListener("keydown",b=>{if(b.altKey||b.ctrlKey||b.metaKey)return;let f=i.get(I),E=x.targets.length-1,P={ArrowUp:x.cursor+1,ArrowDown:x.cursor-1,Home:0,End:E}[b.key];if(P!==void 0){let R=f?.pitch;x.cursor=Qe(P,0,E),A(x,x.targets[x.cursor]),f&&V(I,f,R)}else if(b.key===" "||b.key==="Enter")!b.repeat&&!f&&(A(x,x.targets[x.cursor]),_(I,x,{pointer:!1}));else if((b.key==="ArrowLeft"||b.key==="ArrowRight")&&f)f.side=b.key==="ArrowRight"?1:-1,F(I,f);else if(b.key==="Escape"&&f)q(I);else return;b.preventDefault(),x.byKeys=!0,C(x)}),T.addEventListener("keyup",b=>{let f=i.get(I);f&&(b.key===" "||b.key==="Enter"?q(I):(b.key==="ArrowLeft"||b.key==="ArrowRight")&&(f.side=0,F(I,f)))})}let J=x=>x.pointerType==="pen"&&x.pressure>0?x.pressure:Ko;function U(){let x=c();i.size||x.every((T,L)=>Math.abs(T-h[L])<2)||(h=x,d.forEach(g))}let Z=typeof ResizeObserver=="function"?new ResizeObserver(U):null;return Z?.observe(o),u(),{el:r,get state(){return{...t}},update(x){if(Object.assign(t,x),!(d.length===t.ribbons.length&&Object.keys(x).every(I=>["ribbons","bend","glide","feel","onNote","onStability"].includes(I)))){u();return}if(p(),!x.ribbons)return;let L=new Map([...i].map(([I,b])=>[I,b.pitch]));d.forEach((I,b)=>{let f=I.targets[I.cursor];I.r=t.ribbons[b],m(I,f)});for(let[I,b]of i){let{vt:f,surface:E}=d[b.k];if(b.pointer){let P=E.getBoundingClientRect();b.landed=xt(f,b.base)-((1-(b.y-P.top)/(P.height||1))*f.length-.5)}V(I,b,L.get(I))}},release(){for(let x of[...i.keys()])q(x)},ghost(x,T=400){let L=d.find(({r:f})=>x>=f.low-.5&&x<=f.high+.5);if(!L)return;let I=L.marks[xt(L.vt,x)],b=[I.tick,I.pill].filter(Boolean);for(let f of b)f.classList.add("es-ghost");setTimeout(()=>{for(let f of b)f.classList.remove("es-ghost")},T)},destroy(){Z?.disconnect();for(let x of[...i.keys()])q(x);for(let x of d)x.slider?.destroy();r.remove()}}}var Ml=(n,e)=>{let t=Math.abs(n).toFixed(e);return Number(t)===0?t:(n>0?"+":"\u2212")+t},Sl={breath:{label:"Breath",token:"breath",cc:2},expression:{label:"Expression",token:"expr",cc:11},pressure:{label:"Pressure",token:"pressure"},slide:{label:"Slide",token:"slide",cc:74},bend:{label:"Bend",token:"bend",min:-2,max:2,centre:0,format:n=>`${Ml(n,1)} st`,words:n=>{let e=Math.abs(n).toFixed(1);return e==="0.0"?"none":`${e.replace(".0","")} ${e==="1.0"?"semitone":"semitones"} ${n>0?"up":"down"}`}},velocity:{label:"Velocity",token:"vel"}},Al={min:0,max:127,centre:null,cc:null,value:null,format:null,words:null,whenSent:!1,hidden:!1};function Ss(n,e={}){let t=Sl[e.dimension],s={label:"",...Al,...t,...e},r=C=>{let k=document.createElement("span");return k.className=C,k},o=document.createElement("div");o.className="es-meter",o.setAttribute("role","meter"),t&&(o.style.setProperty("--es-meter-dot",`var(--es-dim-${t.token})`),o.style.setProperty("--es-meter-ink",`var(--es-ink-${t.token})`));let a=r("es-meter-name"),l=r("es-meter-label"),i=r("es-meter-bar"),d=r("es-meter-fill"),h=r("es-meter-centre"),u=r("es-meter-value"),p=r("es-meter-cc");a.append(r("es-meter-dot"),l),i.append(d,h),o.append(a,i,u,p),n.replaceChildren(o);let m=()=>typeof s.value=="number"&&Number.isFinite(s.value),c=C=>s.format?s.format(C):s.max-s.min>=10?String(Math.round(C)).replace("-","\u2212"):Mn(C),g=C=>s.max===s.min?0:(Math.min(s.max,Math.max(s.min,C))-s.min)/(s.max-s.min)*100;function y(){o.hidden=!!s.hidden||!!s.whenSent&&!m();let C=m()?s.value:null,k=C===null?"\u2013":c(C);u.textContent!==k&&(u.textContent=k);let A=C===null?"nothing sent yet":s.words?s.words(C):k;o.getAttribute("aria-valuetext")!==A&&o.setAttribute("aria-valuetext",A);let N=s.centre===null?0:g(s.centre),S=C===null?N:g(C);o.setAttribute("aria-valuenow",String(C===null?s.centre??s.min:Math.min(s.max,Math.max(s.min,C)))),d.style.left=`${Math.min(N,S)}%`,d.style.width=`${Math.abs(S-N)}%`}function M(){l.textContent=s.label,o.setAttribute("aria-label",s.label),o.setAttribute("aria-valuemin",String(s.min)),o.setAttribute("aria-valuemax",String(s.max)),p.textContent=s.cc===null?"":`CC ${s.cc}`,s.cc===null?o.removeAttribute("aria-description"):o.setAttribute("aria-description",`CC ${s.cc}`),h.hidden=s.centre===null,h.style.left=`${s.centre===null?0:g(s.centre)}%`,u.style.minWidth=`${Math.max(7,c(s.min).length,c(s.max).length)}ch`,y()}return M(),{el:o,get value(){return m()?s.value:null},get text(){return`${s.label}, ${o.getAttribute("aria-valuetext")}`},update(C){Object.assign(s,C),Object.keys(C).every(k=>k==="value")?y():M()},destroy(){o.remove()}}}function Jo(n,e,t,{wrap:s=!0,cols:r=0,axis:o="both"}={}){if(t<=0)return null;let a=m=>s?(m%t+t)%t:Math.max(0,Math.min(t-1,m)),l=n==="ArrowRight",i=n==="ArrowLeft",d=n==="ArrowDown",h=n==="ArrowUp";if(n==="Home")return 0;if(n==="End")return t-1;if(r>0)return l?a(e+1):i?a(e-1):d?e+r<t?e+r:s?e%r:e:h?e-r>=0?e-r:s?Cl(e%r,r,t):e:null;let u=o!=="vertical",p=o!=="horizontal";return u&&l||p&&d?a(e+1):u&&i||p&&h?a(e-1):null}function Cl(n,e,t){let s=n;for(;s+e<t;)s+=e;return s}var El=0;function Xo(n,e={}){let t={label:"",tabs:[],selected:null,bar:!1,hidden:!1,onChange:null,...e},s=`es-tabs-${++El}`,r=document.createElement("div");r.setAttribute("role","tablist"),n.replaceChildren(r);let o=[],a=()=>t.tabs.filter(h=>!h.disabled);function l(){a().some(h=>h.id===t.selected)||(t.selected=a()[0]?.id??null),o=t.tabs.map(h=>{let u=document.createElement("button");return u.type="button",u.className="es-tab",u.id=`${s}-${h.id}`,u.textContent=h.label,u.disabled=!!h.disabled,u.setAttribute("role","tab"),u.addEventListener("click",()=>d(h.id)),h.panel&&(h.panel.id||=`${u.id}-panel`,h.panel.setAttribute("role","tabpanel"),h.panel.setAttribute("aria-labelledby",u.id),u.setAttribute("aria-controls",h.panel.id)),u}),r.replaceChildren(...o)}function i(){r.className=`es-tabs es-tabs-wrap${t.bar?" es-tabs-bar":""}`,r.hidden=!!t.hidden,r.setAttribute("aria-label",t.label),t.tabs.forEach((h,u)=>{let p=h.id===t.selected;o[u].setAttribute("aria-selected",String(p)),o[u].tabIndex=p?0:-1,h.panel&&(h.panel.hidden=!p)})}function d(h){h!==t.selected&&(t.selected=h,i(),t.onChange?.(h))}return r.addEventListener("keydown",h=>{let u=o.filter(c=>!c.disabled),p=u.indexOf(document.activeElement),m=p<0?null:Jo(h.key,p,u.length,{axis:"horizontal"});m!==null&&(h.preventDefault(),d(t.tabs[o.indexOf(u[m])].id),u[m].focus())}),l(),i(),{el:r,get selected(){return t.selected},update(h){let u=r.contains(document.activeElement);Object.assign(t,h),(h.tabs||"selected"in h)&&l(),i(),u&&o.find(p=>p.tabIndex===0)?.focus()},destroy(){r.remove()}}}var Cn=Math.PI*2;function Ll(n){let e=new Set;for(let t=0;t<12;t++)n>>t&1&&e.add(t);return e}function Gt(n){let e=0;for(let t of n)e|=1<<t;return e}var $l=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function yt(n,e,t,s){return[n+t*Math.sin(s),e-t*Math.cos(s)]}function zl(n,e,t,s,r,o){let[a,l]=yt(n,e,s,r),[i,d]=yt(n,e,s,o),[h,u]=yt(n,e,t,o),[p,m]=yt(n,e,t,r);return`M ${a} ${l} A ${s} ${s} 0 0 1 ${i} ${d} L ${h} ${u} A ${t} ${t} 0 0 0 ${p} ${m} Z`}var Ut="http://www.w3.org/2000/svg";function Tl(n,e){let t=n.ownerDocument?.activeElement;return t&&t!==n&&n.contains(t)?t.dataset?.[e]:void 0}function Zo(n,e={}){let t={pcs:new Set,root:null,labels:"note",names:null,colorByPc:!1,size:240,onToggle:null,...r(e)},s=document.createElementNS(Ut,"svg");s.setAttribute("viewBox","0 0 240 240"),s.setAttribute("role","group"),s.setAttribute("aria-label","Pitch-class ring"),n.replaceChildren(s);function r(i){let d={...i};return d.pcs!==void 0&&(d.pcs=typeof d.pcs=="number"?Ll(d.pcs):new Set(d.pcs)),d}function o(){let i=Tl(s,"pc");s.style.width=`${t.size}px`,s.style.height=`${t.size}px`;let d=120,h=120,u=112,p=74,m=[];for(let c=0;c<12;c++){let g=(c-.5)*(Cn/12)+.012,y=(c+.5)*(Cn/12)-.012,M=t.pcs.has(c),C=document.createElementNS(Ut,"path");C.setAttribute("d",zl(d,h,p,u,g,y)),C.setAttribute("fill",M?t.colorByPc?`var(--es-pc-${c})`:"var(--es-accent)":"var(--es-bg-sunken)"),C.setAttribute("stroke",M?"var(--es-border-strong)":"var(--es-border)"),C.setAttribute("stroke-width","1"),C.dataset.pc=String(c),t.onToggle&&(C.setAttribute("role","button"),C.setAttribute("tabindex","0"),C.setAttribute("aria-pressed",String(M)),C.style.cursor="pointer",C.addEventListener("click",()=>t.onToggle(c,!M)),C.addEventListener("keydown",A=>{(A.key==="Enter"||A.key===" ")&&(A.preventDefault(),t.onToggle(c,!M))}));let k=document.createElementNS(Ut,"title");if(k.textContent=a(c),C.appendChild(k),m.push(C),t.labels!=="none"){let[A,N]=yt(d,h,(u+p)/2,c*Cn/12),S=document.createElementNS(Ut,"text");S.setAttribute("x",A),S.setAttribute("y",N),S.setAttribute("text-anchor","middle"),S.setAttribute("dominant-baseline","central"),S.setAttribute("font-size","15"),S.setAttribute("font-family","var(--es-font-sans)"),S.setAttribute("fill",M?l(c):"var(--es-fg-muted)"),S.setAttribute("pointer-events","none"),S.textContent=a(c),m.push(S)}if(t.root===c){let[A,N]=yt(d,h,p-12,c*Cn/12),S=document.createElementNS(Ut,"circle");S.setAttribute("cx",A),S.setAttribute("cy",N),S.setAttribute("r","5"),S.setAttribute("fill","var(--es-fg)"),S.setAttribute("role","img"),S.setAttribute("aria-label",`root ${a(c)}`),m.push(S)}}s.replaceChildren(...m),i!==void 0&&s.querySelector(`[data-pc="${i}"]`)?.focus()}function a(i){return t.names?.has(i)?t.names.get(i):t.labels==="pc"?String(i):$l[i]}function l(i){return t.colorByPc?"var(--es-bg)":"var(--es-accent-fg)"}return o(),{update(i){Object.assign(t,r(i)),o()},get pcs(){return new Set(t.pcs)},get mask(){return Gt(t.pcs)},destroy(){s.remove()}}}var Ln=[{id:"major-pentatonic",name:"Major pentatonic",steps:[0,2,4,7,9]},{id:"minor-pentatonic",name:"Minor pentatonic",steps:[0,3,5,7,10]},{id:"blues",name:"Blues",steps:[0,3,5,6,7,10]},{id:"major",name:"Major",steps:[0,2,4,5,7,9,11]},{id:"dorian",name:"Dorian",steps:[0,2,3,5,7,9,10]},{id:"mixolydian",name:"Mixolydian",steps:[0,2,4,5,7,9,10]},{id:"natural-minor",name:"Natural minor",steps:[0,2,3,5,7,8,10]},{id:"harmonic-minor",name:"Harmonic minor",steps:[0,2,3,5,7,8,11]},{id:"whole-tone",name:"Whole tone",steps:[0,2,4,6,8,10]},{id:"chromatic",name:"Chromatic",steps:[0,1,2,3,4,5,6,7,8,9,10,11]}];function En(n,e=0){let t=Ln.find(s=>s.id===n);return{pcs:t.steps.map(s=>(s+e)%12).sort((s,r)=>s-r),tonic:e,name:t.name}}function Nl(n,e){let t=Gt(n),s=Ln.find(r=>Gt(r.steps.map(o=>(o+e)%12))===t);return{pcs:[...n].sort((r,o)=>r-o),tonic:e,name:s?.name}}var Pl=n=>Ln.find(e=>e.name===n.name)?.id??"",Il=0;function Qo(n,e={}){let t={label:"Set",title:"The set you play in",hint:"Touch the ring to put a note in or take it out.",disabled:!1,hidden:!1,onChange:null,set:En("major-pentatonic",0),...e},s=`es-set-${++Il}`,r=document.createElement("div");r.className="es-set",r.innerHTML=`
    <button type="button" class="es-set-btn" aria-haspopup="dialog"><span class="es-set-name"></span><span class="es-set-num"></span></button>
    <dialog class="es-dialog es-set-dialog" aria-labelledby="${s}">
      <h2 id="${s}"></h2>
      <p class="es-note es-set-hint"></p>
      <div class="es-set-body">
        <div class="es-set-ring"></div>
        <div>
          <label class="es-field">Named set <select class="es-control es-set-named">${Ln.map(c=>`<option value="${c.id}">${c.name}</option>`).join("")}<option value="">Your own</option></select></label>
          <label class="es-field">Tonic <select class="es-control es-set-tonic">${We.map((c,g)=>`<option value="${g}">${c}</option>`).join("")}</select></label>
          <p class="es-note es-set-words" role="status"></p>
        </div>
      </div>
      <div class="es-row"><button type="button" class="es-btn es-primary es-big es-set-done">Done</button></div>
    </dialog>`,n.replaceChildren(r);let o=c=>r.querySelector(c),a=o(".es-set-btn"),l=o("dialog"),i=o(".es-set-named"),d=o(".es-set-tonic"),h=Zo(o(".es-set-ring"),{size:220,onToggle:(c,g)=>{let y=new Set(t.set.pcs);g?y.add(c):y.delete(c),y.size&&p(Nl(y,t.set.tonic))}});i.addEventListener("change",()=>i.value?p(En(i.value,t.set.tonic)):m()),d.addEventListener("change",()=>{let c=Number(d.value),g=c-t.set.tonic;p({...t.set,tonic:c,pcs:[...t.set.pcs].map(y=>(y+g+12)%12).sort((y,M)=>y-M)})}),a.addEventListener("click",u),o(".es-set-done").addEventListener("click",()=>l.close());function u(){!l.open&&!t.disabled&&(l.showModal?l.showModal():l.setAttribute("open",""))}function p(c){t.set=c,m(),t.onChange?.(c)}function m(){let c=Gt(t.set.pcs),g=An(t.set),y=[...t.set.pcs].map(M=>We[M]).join(", ");r.hidden=!!t.hidden,a.disabled=!!t.disabled,o(".es-set-name").textContent=g,o(".es-set-num").textContent=`PCS ${c}`,a.setAttribute("aria-label",`${t.label}: ${Wt(g)}, set number ${c}. Change`),o("h2").textContent=t.title,o(".es-set-hint").textContent=t.hint,i.value=Pl(t.set),d.value=String(t.set.tonic),o(".es-set-words").textContent=`${y} \xB7 set number ${c}`,h.update({pcs:t.set.pcs,root:t.set.tonic})}return m(),{el:r,get set(){return t.set},update(c){Object.assign(t,c),m()},open:u,destroy(){h.destroy(),r.remove()}}}function ea(n,e={}){let t={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...e},s=document.createElement("button");s.type="button",s.className="es-toggle";let r=document.createElement("span"),o=document.createElement("span");o.className="es-toggle-state",s.append(r,o),n.replaceChildren(s);function a(){s.hidden=!!t.hidden,s.disabled=!!t.disabled,s.setAttribute("aria-pressed",String(!!t.pressed)),s.setAttribute("aria-label",`${t.label}, ${t.words[t.pressed?1:0]}`),r.textContent=t.label,o.textContent=t.words[t.pressed?1:0],o.style.minWidth=`${Math.max(...t.words.map(l=>l.length))}ch`}return s.addEventListener("click",()=>{t.pressed=!t.pressed,a(),t.onChange?.(t.pressed)}),a(),{el:s,get pressed(){return!!t.pressed},update(l){Object.assign(t,l),a()},destroy(){s.remove()}}}var Ol=0;function ta(n,e={}){let t={label:"",showLabel:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...e},s=`es-seg-${++Ol}`,r=document.createElement("div");r.className="es-seg-field";let o=document.createElement("span");o.id=s;let a=document.createElement("div");a.className="es-seg",a.setAttribute("role","radiogroup"),a.setAttribute("aria-labelledby",s),r.append(o,a),n.replaceChildren(r);let l=()=>t.options.map(u=>typeof u=="object"?u:{value:u,label:String(u)}),i=[];function d(){i=l().map((u,p)=>{let m=document.createElement("label");m.className="es-seg-item";let c=document.createElement("input");c.type="radio",c.name=s,c.value=String(p);let g=document.createElement("span");return g.className="es-seg-face",g.textContent=u.label??String(u.value),u.title&&(m.title=u.title),c.addEventListener("change",()=>{!c.checked||u.value===t.value||(t.value=u.value,t.onChange?.(t.value))}),m.append(c,g),c}),a.replaceChildren(...i.map(u=>u.parentElement))}function h(){r.hidden=!!t.hidden,o.textContent=t.label,o.className=t.showLabel?"es-seg-label":"es-sr-only",t.disabled?a.setAttribute("aria-disabled","true"):a.removeAttribute("aria-disabled"),l().forEach((u,p)=>{i[p].checked=u.value===t.value,i[p].disabled=!!(t.disabled||u.disabled)})}return d(),h(),{el:r,get value(){return t.value},update(u){let p=i.indexOf(document.activeElement);Object.assign(t,u),u.options&&d(),h(),u.options&&p>=0&&(i.find(m=>m.checked)??i[0])?.focus()},destroy(){r.remove()}}}var Fl=300,wt=(n,e)=>n.dispatchEvent(new Event(e,{bubbles:!0}));function Dl(n,e){let t=n.getAttribute("aria-label");if(t)return t;if(!e)return n.title||n.id;let s=e.cloneNode(!0);for(let r of s.querySelectorAll("input, select, output, svg"))r.remove();return s.textContent.replace(/\s+/g," ").trim().replace(/\s*:$/,"")}function As(n,e){let t=n.closest("label"),s=t&&t.querySelectorAll("input, select, textarea, button").length===1,r=!t&&n.id?[...n.getRootNode().querySelectorAll("label")].find(d=>d.htmlFor===n.id)??null:null,o=e.label??Dl(n,t??r),a=document.createElement("div"),l=document.createElement("div");a.className=`es-form-field${e.className?` ${e.className}`:""}`;let i=s?t:n;if(s&&(t.id&&(a.id=t.id),t.className&&(a.className+=` ${t.className}`)),a.hidden=!!(s&&t.hidden),s)for(let d of t.attributes)(d.name.startsWith("data-")||d.name==="style")&&a.setAttribute(d.name,d.value);return i.replaceWith(a),n.classList.add("es-native"),n.tabIndex=-1,a.append(l,n),r&&r.remove(),{box:a,slot:l,label:o}}function Rl(n,e,t){let s=Object.getPrototypeOf(n),r=null;for(;s&&!(r=Object.getOwnPropertyDescriptor(s,e));)s=Object.getPrototypeOf(s);return r?.set?(Object.defineProperty(n,e,{configurable:!0,get(){return r.get.call(this)},set(o){r.set.call(this,o),t()}}),()=>{delete n[e]}):()=>{}}function Cs(n,e,t,{sync:s,props:r,focus:o}){let a=r.map(i=>Rl(n,i,s)),l=new MutationObserver(s);l.observe(n,{attributes:!0,childList:!0,subtree:!0,attributeFilter:["min","max","step","disabled","hidden","title","aria-label","selected"]});for(let i of["input","change"])n.addEventListener(i,s);return n.focus=i=>o()?.focus(i),s(),{el:e,field:n,control:t,sync:s,destroy(){l.disconnect();for(let i of a)i();for(let i of["input","change"])n.removeEventListener(i,s);delete n.focus,t.destroy()}}}var at=(n,e)=>n===null||n===""||!Number.isFinite(Number(n))?e:Number(n);function Es(n,e={}){let{className:t,...s}=e,{box:r,slot:o,label:a}=As(n,e),l=at(n.value,0),d=n.step==="any"?null:at(n.getAttribute("step"),1),h=d!==null&&Number.isInteger(d)&&Number.isInteger(at(n.min,0));n.type==="range"&&(n.step="any");let u=!1,p=null,m=Sn(o,{step:d,curve:h?"int":"lin",default:l,value:l,min:at(n.min,0),max:at(n.max,100),...s,label:a,onChange:g=>{u=!0,n.value=String(g),wt(n,"input"),u=!1,clearTimeout(p),p=setTimeout(()=>{u=!0,wt(n,"change"),u=!1,c()},Fl),s.onChange?.(g)}});function c(){if(u)return;let g={min:at(n.min,s.min??0),max:at(n.max,s.max??100),value:at(n.value,m.value),disabled:n.disabled,hidden:n.hidden};m.update(g),n.title&&(m.el.title=n.title)}return Cs(n,r,m,{sync:c,props:["value"],focus:()=>m.el.querySelector("[role=slider]")})}function Bl(n,e={}){let{className:t,...s}=e,{box:r,slot:o,label:a}=As(n,e),l=ea(o,{...s,label:a,pressed:n.checked,onChange:d=>{n.checked=d,wt(n,"input"),wt(n,"change"),s.onChange?.(d)}});return Cs(n,r,l,{sync:()=>{l.update({pressed:n.checked,disabled:n.disabled,hidden:n.hidden}),(n.title||n.dataset.title)&&(l.el.title=n.title);let d=n.getAttribute("aria-describedby");d&&l.el.setAttribute("aria-describedby",d)},props:["checked"],focus:()=>l.el})}function jl(n,e={}){let{className:t,...s}=e,{box:r,slot:o,label:a}=As(n,e),l=()=>[...n.options].map(u=>({value:u.value,label:s.words?.[u.value]??u.textContent,title:u.title,disabled:u.disabled})),i="",d=ta(o,{showLabel:!0,...s,label:a,options:l(),value:n.value,onChange:u=>{n.value=u,wt(n,"input"),wt(n,"change"),s.onChange?.(u)}});return Cs(n,r,d,{sync:()=>{let u=l(),p=JSON.stringify(u),m={value:n.value,disabled:n.disabled,hidden:n.hidden};d.update(p===i?m:{...m,options:u}),i=p,n.title&&(d.el.title=n.title)},props:["value","selectedIndex"],focus:()=>d.el.querySelector("input:checked")??d.el.querySelector("input")})}function na(n,e={}){let t={};for(let s of[...n.querySelectorAll("input, select")]){let r=e[s.id];if(r===!1||s.classList.contains("es-native")||s.closest(".es-slider, .es-seg, .es-toggle, .es-range"))continue;let o=typeof r=="object"?r:{},a=null;s.tagName==="SELECT"?r==="strip"||o.strip?a=jl(s,o):s.classList.add("es-control"):s.type==="range"||s.type==="number"?a=Es(s,o):s.type==="checkbox"?a=Bl(s,o):["text","search","url"].includes(s.type)&&s.classList.add("es-control"),a&&s.id&&(t[s.id]=a)}return t}var Ae=2*Math.PI,pe=n=>440*2**((n-69)/12);var ce=(n,e,t)=>n<e?e:n>t?t:n;var be=class{constructor(e=1){this.s=e>>>0||2654435769}nextU32(){let e=this.s;return e^=e<<13,e^=e>>>17,e^=e<<5,this.s=e>>>0,this.s}next(){return this.nextU32()/4294967296}noise(){return this.next()*2-1}gauss(){let e=Math.max(1e-12,this.next()),t=this.next();return Math.sqrt(-2*Math.log(e))*Math.cos(Ae*t)}},$n=class{constructor(e){this.sr=e,this.v=0,this.stage=0,this.set(.005,.3,.7,.3)}set(e,t,s,r){this.a=Math.max(1e-4,e),this.d=Math.max(.001,t),this.s=ce(s,0,1),this.r=Math.max(.001,r),this.aInc=1/(this.a*this.sr),this.dK=Math.exp(-4.6/(this.d*this.sr)),this.rK=Math.exp(-4.6/(this.r*this.sr))}gate(e,t=!0){e?(t||this.stage===0||this.stage===4)&&(this.stage=1):this.stage&&(this.stage=4)}next(){switch(this.stage){case 1:this.v+=this.aInc,this.v>=1&&(this.v=1,this.stage=2);break;case 2:this.v=this.s+(this.v-this.s)*this.dK,this.v-this.s<1e-4&&(this.v=this.s,this.stage=3);break;case 3:this.v=this.s;break;case 4:this.v*=this.rK,this.v<1e-5&&(this.v=0,this.stage=0);break;default:this.v=0}return this.v}get idle(){return this.stage===0}},Se=class{constructor(e){this.sr=e,this.v=0,this.k=1}set(e){this.k=Math.exp(-6.9/(Math.max(.001,e)*this.sr))}strike(e=1){this.v=e}next(){let e=this.v;return this.v*=this.k,e}},ve=class{constructor(e){this.sr=e,this.ic1=0,this.ic2=0,this.set(1e3,.2)}set(e,t){let s=ce(e,10,this.sr*.45),r=Math.tan(Math.PI*s/this.sr),o=2-2*ce(t,0,.985);this.g=r,this.k=o,this.a1=1/(1+r*(r+o)),this.a2=r*this.a1,this.a3=r*this.a2}run(e){let t=e-this.ic2,s=this.a1*this.ic1+this.a2*t,r=this.ic2+this.a2*this.ic1+this.a3*t;return this.ic1=2*s-this.ic1,this.ic2=2*r-this.ic2,this.bp=s,this.hp=e-this.k*s-r,r}reset(){this.ic1=this.ic2=0}},et=class{constructor(){this.y=0,this.c=1}setHz(e,t){this.c=1-Math.exp(-Ae*ce(e,1,t*.49)/t)}run(e){return this.y+=this.c*(e-this.y),this.y}};function Ls(n,e){return n<e?(n/=e,n+n-n*n-1):n>1-e?(n=(n-1)/e,n*n+n+n+1):0}var it=class{constructor(){this.ph=0,this.tri=0}next(e,t=0,s=.5){let r=this.ph,o=2*r-1-Ls(r,e),a=r+1-s;a>=1&&(a-=1);let l=(r<s?1:-1)+Ls(r,e)-Ls(a,e);return this.ph+=e,this.ph>=1&&(this.ph-=1),o+(l-o)*t}},ut=class{constructor(e){this.buf=new Float32Array(e+4),this.w=0}write(e){this.buf[this.w]=e,this.w=(this.w+1)%this.buf.length}read(e){let t=this.buf.length,s=this.w-e;for(;s<0;)s+=t;let r=Math.floor(s),o=s-r,a=this.buf[r%t],l=this.buf[(r+1)%t];return a+(l-a)*o}clear(){this.buf.fill(0)}},Kt=class{constructor(){this.x1=0,this.y1=0,this.a=0}setDelay(e){this.a=(1-e)/(1+e)}run(e){let t=this.a*e+this.x1-this.a*this.y1;return this.x1=e,this.y1=t,t}},zs=2048,sa=11;function ql(n,e=null,t=""){let s=[],r=zs;for(let o=0;o<sa;o++){let a=Math.max(1,Math.floor(r/2/2**o)),l=new Float64Array(r),i=new Float64Array(r);for(let u=0;u<Math.min(n.length,a,r/2-1);u++){let p=n[u];if(!p)continue;let m=e?e[u]:0,c=u+1;l[c]=p/2*Math.sin(m),i[c]=-(p/2)*Math.cos(m),l[r-c]=l[c],i[r-c]=-i[c]}for(let u=0;u<r;u++)i[u]=-i[u];Hl(l,i);let d=new Float32Array(r+1),h=0;for(let u=0;u<r;u++)d[u]=l[u],h=Math.max(h,Math.abs(l[u]));if(h>0)for(let u=0;u<r;u++)d[u]/=h;d[r]=d[0],s.push(d)}return{name:t,amps:n.slice(),levels:s}}function Hl(n,e){let t=n.length;for(let s=1,r=0;s<t;s++){let o=t>>1;for(;r&o;o>>=1)r^=o;if(r^=o,s<r){let a=n[s];n[s]=n[r],n[r]=a,a=e[s],e[s]=e[r],e[r]=a}}for(let s=2;s<=t;s<<=1){let r=-2*Math.PI/s,o=Math.cos(r),a=Math.sin(r);for(let l=0;l<t;l+=s){let i=1,d=0;for(let h=0;h<s/2;h++){let u=l+h,p=u+s/2,m=n[p]*i-e[p]*d,c=n[p]*d+e[p]*i;n[p]=n[u]-m,e[p]=e[u]-c,n[u]+=m,e[u]+=c;let g=i*o-d*a;d=i*a+d*o,i=g}}}}function ra(n){let e=.5/Math.max(n,1e-9),t=0;for(;t<sa-1&&zs/2/2**t>e;)t++;return t}function Ts(n,e,t){let s=n.levels[e],r=t*zs,o=Math.floor(r),a=r-o;return s[o]+(s[o+1]-s[o])*a}function oa(){let e=[],t=(s,r)=>e.push({name:s,amps:Array.from({length:256},(o,a)=>r(a+1))});return t("sine",s=>s===1?1:0),t("soft",s=>s<=4?1/s**2:0),t("triangle",s=>s%2?1/s**2:0),t("flute",s=>s===1?1:s===2?.35:s===3?.18:s<=8?.04/s:0),t("organ",s=>({1:1,2:.7,3:.5,4:.4,6:.25,8:.3,16:.12})[s]??0),t("hollow",s=>s%2?1/s:.08/s),t("clarinet",s=>(s%2?1/s**.9:.02)*Math.exp(-s/20)),t("vowel ah",s=>Math.exp(-(((s*110-700)/260)**2))+.6*Math.exp(-(((s*110-1150)/300)**2))+.2/s),t("vowel ee",s=>Math.exp(-(((s*110-300)/120)**2))+.5*Math.exp(-(((s*110-2300)/400)**2))+.1/s),t("saw",s=>1/s),t("square",s=>s%2?1/s:0),t("pulse 25",s=>Math.abs(Math.sin(Math.PI*s/4))/s),t("nasal",s=>1/s*(1+2*Math.exp(-(((s-7)/2.5)**2)))),t("reed",s=>1/s**.7*(s%3===0?.4:1)),t("glass",s=>s===1?1:s%5===0?.5/Math.sqrt(s):s%7===0?.35/Math.sqrt(s):0),t("buzz",s=>1/s**.5),e}var $s=null;function aa(){return $s||($s=oa().map(n=>ql(n.amps,null,n.name))),$s}var Ue=oa().map(n=>n.name);function $(n,e,t,s,r,o={}){return{id:n,label:e,min:t,max:s,def:r,curve:o.curve??"lin",ends:o.ends??null,group:o.group??"sound",choices:o.choices??null,morph:o.morph??(o.curve==="int"?"switch":"glide")}}var fe=[$("attack","Attack",.001,2,.005,{curve:"exp",ends:["sudden","slow"],group:"shape"}),$("decay","Decay",.02,8,.6,{curve:"exp",ends:["short","long"],group:"shape"}),$("sustain","Sustain",0,1,.7,{ends:["fades away","holds"],group:"shape"}),$("release","Release",.01,4,.25,{curve:"exp",ends:["stops","lingers"],group:"shape"}),$("velocity","Velocity",0,1,.6,{ends:["even","touchy"],group:"shape"})];function Ps(n,e){return n.curve==="exp"?ce(Math.log(e/n.min)/Math.log(n.max/n.min),0,1):ce((e-n.min)/(n.max-n.min),0,1)}function _l(n,e){if(e=ce(e,0,1),n.curve==="exp")return n.min*(n.max/n.min)**e;let t=n.min+e*(n.max-n.min);return n.curve==="int"?Math.round(t):t}function $e(n,e={}){let t={};for(let s of n.params){let r=e[s.id];(typeof r!="number"||!Number.isFinite(r))&&(r=s.def),r=ce(r,s.min,s.max),t[s.id]=s.curve==="int"?Math.round(r):r}return t}var kt=(n,e)=>n.params.map(t=>Ps(t,e[t.id]??t.def));function Is(n,e){let t={};return n.params.forEach((s,r)=>{t[s.id]=_l(s,e[r])}),t}var de=class{constructor(e){this.sr=e,this.env=new $n(e),this.note=60,this.vel=.8,this.gain=1,this.press=0,this.mod=0,this.bend=0,this.p=null,this.on=!1}setParams(e){this.p=e,e.attack!==void 0&&this.env.set(e.attack,e.decay,e.sustain,e.release)}velGain(e){let t=this.p.velocity??.6;return 1-t+t*e**1.5}noteOn(e,t,s=!1){this.note=e,this.vel=t,this.on=!0,s||(this.gain=this.velGain(t),this.env.gate(!0,!0),this.strike?.())}noteOff(){this.on=!1,this.env.gate(!1)}setExpr(e,t){e==="press"?this.press=t:e==="mod"?this.mod=t:e==="bend"&&(this.bend=t)}get pitch(){return this.note+this.bend}get active(){return!this.env.idle}},Ns=class{constructor(e,t,{voices:s=8,legato:r=!1}={}){this.engine=e,this.sr=t,this.legato=r,this.voices=Array.from({length:s},()=>({v:new e.Voice(t),note:-1,ch:0,age:0})),this.params=$e(e),this.clock=0,this.held=[];for(let o of this.voices)o.v.setParams(this.params);this.chan=Array.from({length:16},()=>({range:2,bend:0,press:0,rpn:[127,127]})),this.members=0}setParams(e){this.params=$e(this.engine,e);for(let t of this.voices)t.v.setParams(this.params)}setAssets(e){this.assets=e;for(let t of this.voices)t.v.setAssets?.(e)}isMember(e){return this.members>0&&e>=1&&e<=this.members}exprFor(e){let t=this.chan[0];return this.isMember(e)?{bend:t.bend+this.chan[e].bend,press:this.chan[e].press}:null}noteOn(e,t=.8,s=0){this.held=this.held.filter(a=>!(a.note===e&&a.ch===s)),this.held.push({note:e,vel:t,ch:s});let r=this.exprFor(s);if(this.legato){let a=this.voices[0],l=a.v.on;r&&(a.v.setExpr("bend",r.bend),a.v.setExpr("press",r.press)),a.v.noteOn(e,t,l),a.note=e,a.ch=s;return}let o=this.voices.find(a=>!a.v.active)??this.voices.reduce((a,l)=>a.age<l.age?a:l);r&&(o.v.setExpr("bend",r.bend),o.v.setExpr("press",r.press)),o.v.noteOn(e,t,!1),o.note=e,o.ch=s,o.age=++this.clock}noteOff(e,t=0){let s=this.members>0;if(this.held=this.held.filter(r=>!(r.note===e&&(!s||r.ch===t))),this.legato){let r=this.voices[0];if(r.note!==e)return;let o=this.held.at(-1);o?(r.v.noteOn(o.note,o.vel,!0),r.note=o.note,r.ch=o.ch):r.v.noteOff();return}for(let r of this.voices)r.note===e&&r.v.on&&(!s||r.ch===t)&&r.v.noteOff()}setExpr(e,t){for(let s of this.voices)s.v.setExpr(e,t)}allOff(){this.held=[];for(let e of this.voices)e.v.on&&e.v.noteOff()}sendExpr(e,t){if(this.members>0&&t===0){if(e!=="bend"){for(let s of this.voices)this.isMember(s.ch)||s.v.setExpr(e,this.chan[0][e]);return}for(let s of this.voices)s.v.setExpr("bend",this.chan[0].bend+(this.isMember(s.ch)?this.chan[s.ch].bend:0))}else if(this.isMember(t))for(let s of this.voices)s.ch===t&&s.v.setExpr(e,e==="bend"?this.chan[0].bend+this.chan[t].bend:this.chan[t].press);else this.setExpr(e,this.chan[t][e])}dataEntry(e,t,s){let r=this.chan[e],[o,a]=r.rpn;if(o===0){if(a===0)r.range=t+(s??0)/100;else if(a===6&&e===0){this.members=Math.min(15,t);for(let l=1;l<16;l++)this.chan[l].range=this.isMember(l)?48:2}}}midi([e,t=0,s=0]){let r=e&240,o=e&15,a=this.chan[o];r===144&&s>0?this.noteOn(t,s/127,o):r===128||r===144&&s===0?this.noteOff(t,o):r===176&&t===1?this.setExpr("mod",s/127):r===176&&(t===2||t===11)?(a.press=s/127,this.sendExpr("press",o)):r===208?(a.press=t/127,this.sendExpr("press",o)):r===224?(a.bend=((s<<7|t)-8192)/8192*a.range,this.sendExpr("bend",o)):r===176&&t===101?a.rpn[0]=s:r===176&&t===100?a.rpn[1]=s:r===176&&t===6?(a.msb=s,this.dataEntry(o,s,0)):r===176&&t===38?this.dataEntry(o,a.msb??0,s):r===176&&(t===123||t===120)&&this.allOff()}render(e,t=0,s=e.length){for(let r of this.voices)(r.v.active||r.v.on)&&r.v.render(e,t,s)}};function ia(n,e,t,{sampleRate:s=44100,tail:r=1,voices:o=8,legato:a=!1,press:l=null,mod:i=null,gain:d=.5,assets:h=null}={}){let u=new Ns(n,s,{voices:o,legato:a});h&&u.setAssets(h),u.setParams(e);let p=Math.max(0,...t.map(M=>M.t+M.dur))+r,m=Math.ceil(p*s),c=new Float32Array(m),g=[];for(let M of t)g.push({f:Math.round(M.t*s),on:!0,x:M}),g.push({f:Math.round((M.t+M.dur)*s),on:!1,x:M});for(let[M,C]of[["press",l],["mod",i]])for(let k of C??[])g.push({f:Math.round(k.t*s),expr:M,v:k.v});g.sort((M,C)=>M.f-C.f||(M.on===!1?-1:1));let y=0;for(let M=0;M<m;M+=64){let C=Math.min(m,M+64),k=M;for(;y<g.length&&g[y].f<C;){let A=g[y++],N=Math.max(k,A.f);N>k&&(u.render(c,k,N),k=N),A.expr?u.setExpr(A.expr,A.v):A.on?u.noteOn(A.x.n,A.x.vel??.8):u.noteOff(A.x.n)}k<C&&u.render(c,k,C)}for(let M=0;M<m;M++)c[M]*=d;return c}var Vl=[$("shape","Wave",0,1,.2,{ends:["saw","pulse"]}),$("width","Pulse width",.05,.5,.5,{ends:["thin","square"]}),$("detune","Second oscillator",-24,24,.1,{ends:["below","above"],group:"colour"}),$("osc2","Second level",0,1,.4,{ends:["off","equal"]}),$("sub","Sub octave",0,1,.2,{ends:["off","heavy"]}),$("noise","Noise",0,1,.02,{ends:["clean","breathy"]}),$("cutoff","Cutoff",40,16e3,1800,{curve:"exp",ends:["dark","open"],group:"filter"}),$("resonance","Resonance",0,.95,.25,{ends:["smooth","ringing"],group:"filter"}),$("envAmount","Filter sweep",-4,6,2,{ends:["closes","opens"],group:"filter"}),$("fdecay","Sweep time",.01,4,.35,{curve:"exp",ends:["snap","slow"],group:"filter"}),$("keytrack","Key follow",0,1,.5,{ends:["fixed","follows"],group:"filter"}),$("drive","Drive",0,1,.1,{ends:["clean","saturated"]}),...fe],Os=class extends de{constructor(e){super(e),this.o1=new it,this.o2=new it,this.so=new it,this.f=new ve(e),this.fe=new Se(e),this.rng=new be(7)}setParams(e){super.setParams(e),this.fe.set(e.fdecay*3)}strike(){this.fe.strike(1)}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=a/o,i=a*2**(r.detune/12)/o,d=a/2/o,h=r.cutoff*(a/261.6)**r.keytrack,u=this.gain,p=1+r.drive*6,m=1/(1+r.osc2+r.sub);for(let c=t;c<s;c++){if((c&15)===0){let M=r.envAmount*this.fe.v*(.4+.6*this.vel)+this.press*1.5+this.mod;this.f.set(h*2**M,r.resonance)}this.fe.next();let g=(this.o1.next(l,r.shape,r.width)+r.osc2*this.o2.next(i,r.shape,r.width)+r.sub*this.so.next(d,1,.5))*m;g+=r.noise*this.rng.noise();let y=this.f.run(g);r.drive>0&&(y=Math.tanh(y*p)/Math.tanh(p)),e[c]+=y*this.env.next()*u*.7}}},la={id:"subtractive",name:"Subtractive",family:"subtractive",summary:"Bright oscillators carved by a resonant filter with its own sweep.",lesson:"Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",params:Vl,Voice:Os,presets:{"Round bass":{shape:0,detune:-12,osc2:.5,sub:.6,cutoff:260,resonance:.3,envAmount:2.5,fdecay:.18,attack:.002,decay:.4,sustain:.6,release:.08},"Soft brass":{shape:0,detune:.08,osc2:.7,cutoff:500,resonance:.1,envAmount:2.2,fdecay:.5,attack:.06,sustain:.85,release:.25},"Hollow lead":{shape:1,width:.32,detune:12,osc2:.25,cutoff:2400,resonance:.45,envAmount:.8,fdecay:.3,attack:.01,sustain:.9,release:.2}}};var Ds=[{name:"stack",carriers:[0],mods:[[1],[2],[3],[]]},{name:"two into one",carriers:[0],mods:[[1],[2,3],[],[]]},{name:"branch",carriers:[0],mods:[[1,2],[],[3],[]]},{name:"three into one",carriers:[0],mods:[[1,2,3],[],[],[]]},{name:"two pairs",carriers:[0,2],mods:[[1],[],[3],[]]},{name:"one into three",carriers:[0,1,2],mods:[[3],[3],[3],[]]},{name:"pair and two",carriers:[0,1,2],mods:[[3],[],[],[]]},{name:"organ",carriers:[0,1,2,3],mods:[[],[],[],[]]}],Wl=[$("algorithm","Algorithm",0,7,0,{curve:"int",choices:Ds.map(n=>n.name)}),$("r1","Op 1 ratio",.5,4,1,{curve:"exp",group:"ratios"}),$("r2","Op 2 ratio",.5,16,1,{curve:"exp",group:"ratios"}),$("r3","Op 3 ratio",.5,16,2,{curve:"exp",group:"ratios"}),$("r4","Op 4 ratio",.5,16,3,{curve:"exp",group:"ratios"}),$("l2","Op 2 depth",0,1,.45,{ends:["pure","biting"],group:"depths"}),$("l3","Op 3 depth",0,1,.2,{group:"depths"}),$("l4","Op 4 depth",0,1,.1,{group:"depths"}),$("d2","Op 2 fall",.02,8,1,{curve:"exp",ends:["quick","lasting"],group:"falls"}),$("d3","Op 3 fall",.02,8,.5,{curve:"exp",group:"falls"}),$("d4","Op 4 fall",.02,8,.3,{curve:"exp",group:"falls"}),$("modSustain","Brightness that stays",0,1,.3,{ends:["settles","stays bright"],group:"falls"}),$("feedback","Op 4 feedback",0,1,0,{ends:["sine","saw-like"]}),$("velIndex","Velocity to brightness",0,1,.6,{ends:["even","harder is brighter"]}),...fe],Fs=n=>8*n*n,Rs=class extends de{constructor(e){super(e),this.ph=new Float64Array(4),this.y=new Float64Array(4),this.fb=[0,0],this.me=[new Se(e),new Se(e),new Se(e)]}setParams(e){super.setParams(e),this.me[0].set(e.d2),this.me[1].set(e.d3),this.me[2].set(e.d4),this.alg=Ds[e.algorithm]??Ds[0]}strike(){for(let e of this.me)e.strike(1);this.ph.fill(0)}render(e,t,s){let r=this.p,o=pe(this.pitch),a=this.sr,l=this.alg,i=[r.r1,r.r2,r.r3,r.r4].map((M,C)=>o*(C===0?M:M*r.r1)/a),d=1-r.velIndex+r.velIndex*this.vel*1.4,h=1+this.press*.8+this.mod*.5,u=[0,Fs(r.l2),Fs(r.l3),Fs(r.l4)],p=[3,2,1,0],m=r.modSustain,c=l.carriers,g=1/c.length,y=[0,1,2,3].map(M=>c.includes(M));for(let M=t;M<s;M++){let C=[1,0,0,0];for(let A=1;A<4;A++)C[A]=y[A]?Math.min(1,u[A]*.5+.2):u[A]*(m+(1-m)*this.me[A-1].next())*d*h;for(let A of p){let N=0;for(let B of l.mods[A])N+=this.y[B];A===3&&(N+=r.feedback*1.6*(this.fb[0]+this.fb[1])*.5);let S=Math.sin(Ae*this.ph[A]+N);A===3&&(this.fb[1]=this.fb[0],this.fb[0]=S),this.y[A]=S*(y[A]?1:C[A]),this.ph[A]+=i[A],this.ph[A]>=1&&(this.ph[A]-=1)}let k=0;for(let A of c)k+=this.y[A]*(A===0?1:C[A]);e[M]+=k*g*this.env.next()*this.gain*.6}}},ca={id:"fm",name:"FM",family:"frequency modulation",summary:"Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",lesson:"Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",params:Wl,Voice:Rs,presets:{"Struck tine":{algorithm:4,r1:1,r2:1,r3:7,r4:14,l2:.35,l4:.3,d2:1.5,d4:.25,modSustain:.05,attack:.001,decay:3,sustain:0,release:.3},Bell:{algorithm:0,r1:1,r2:3.5,r3:1.41,r4:1,l2:.55,l3:.3,l4:0,d2:4,d3:2,modSustain:0,attack:.001,decay:6,sustain:0,release:1.5},"FM bass":{algorithm:0,r1:.5,r2:1,r3:1,l2:.5,l3:.25,d2:.25,d3:.15,modSustain:.2,feedback:.3,attack:.001,decay:.6,sustain:.5,release:.08},"Reedy pad":{algorithm:2,r1:1,r2:2,r3:1,r4:3,l2:.3,l3:.25,l4:.2,d2:2,d3:3,d4:2,modSustain:.7,attack:.3,decay:1,sustain:.9,release:.8}}};var De=48,Ul=[$("tilt","Slope",-18,0,-6,{ends:["dark","bright"]}),$("oddEven","Odd against even",-1,1,0,{ends:["even only","odd only"]}),$("formant","Resonance at",150,6e3,1200,{curve:"exp",ends:["low","high"],group:"colour"}),$("formantGain","Resonance",0,30,6,{ends:["none","strong"],group:"colour"}),$("formantWidth","Resonance width",.15,3,.8,{curve:"exp",ends:["narrow","wide"],group:"colour"}),$("stretch","Stretch",0,1,0,{ends:["harmonic","stretched like a piano"],group:"colour"}),$("upperFade","Upper partials fade",0,1,.2,{ends:["together","upper first"],group:"shape"}),$("partials","Partials",1,De,32,{ends:["few","many"]}),$("shimmer","Shimmer",0,1,.05,{ends:["still","alive"]}),...fe];function Gl(n,e){let t=new Float64Array(De);for(let o=1;o<=De;o++){let a=10**(n.tilt*Math.log2(o)/20),l=o%2===1;o>1&&(a*=l?Math.min(1,1+n.oddEven):Math.min(1,1-n.oddEven));let i=Math.log2(o*e/n.formant)/n.formantWidth;a*=10**(n.formantGain*Math.exp(-i*i)/20);let d=n.partials-o+1;a*=d>=1?1:Math.max(0,d),t[o-1]=a}let s=0;for(let o of t)s+=o*o;let r=1/Math.sqrt(s||1);for(let o=0;o<De;o++)t[o]*=r;return t}var Bs=class extends de{constructor(e){super(e),this.ph=new Float64Array(De),this.fade=new Float64Array(De),this.rng=new be(11),this.drift=new Float64Array(De)}strike(){this.fade.fill(1);for(let e=0;e<De;e++)this.ph[e]=this.rng.next()}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=Gl(r,a),i=.0012*r.stretch*r.stretch,d=1+this.press*.5+this.mod*.3,h=new Float64Array(De),u=new Float64Array(De),p=0;for(let c=1;c<=De;c++){let g=c*a*Math.sqrt(1+i*c*c);if(g>o*.45||l[c-1]<1e-5)break;p=c,h[c-1]=g/o;let y=Math.max(.03,r.decay/(1+r.upperFade*6*Math.log2(c)));u[c-1]=c===1||r.upperFade===0?1:Math.exp(-6.9/(y*o)),l[c-1]*=d**Math.log2(c)}for(let c=0;c<p;c++)this.drift[c]+=(this.rng.noise()*.5-this.drift[c])*.05;let m=this.gain*.5;for(let c=t;c<s;c++){let g=0;for(let y=0;y<p;y++)g+=Math.sin(Ae*this.ph[y])*l[y]*this.fade[y],this.fade[y]*=u[y],this.ph[y]+=h[y]*(1+r.shimmer*.0015*this.drift[y]),this.ph[y]>=1&&(this.ph[y]-=1);e[c]+=g*this.env.next()*m}}},da={id:"additive",name:"Additive",family:"additive",summary:"Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",lesson:"Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",params:Ul,Voice:Bs,presets:{"Hollow wood":{tilt:-9,oddEven:.85,formant:900,formantGain:4,upperFade:.4,attack:.02,decay:1.5,sustain:.8},"Glass bowl":{tilt:-4,stretch:.8,upperFade:.6,partials:12,attack:.003,decay:5,sustain:0,release:1.5},"Choir ah":{tilt:-10,formant:750,formantGain:18,formantWidth:.5,shimmer:.5,attack:.25,sustain:.9,release:.6}}};var Yt=Ue.length-1,lt=class{constructor(e=aa()){this.tables=e,this.ph=0}next(e,t){let s=this.tables,r=ra(e),o=ce(Math.floor(t),0,s.length-1),a=t-o,l=Ts(s[o],r,this.ph);return a>1e-4&&o+1<s.length&&(l+=(Ts(s[o+1],r,this.ph)-l)*a),this.ph+=e,this.ph>=1&&(this.ph-=1),l}},Kl=[$("position","Wave",0,Yt,4,{ends:[Ue[0],Ue[Yt]]}),$("sweep","Wave sweep",-Yt,Yt,3,{ends:["sweeps down","sweeps up"],group:"motion"}),$("sweepTime","Sweep time",.02,6,.6,{curve:"exp",ends:["quick","slow"],group:"motion"}),$("velPos","Velocity to wave",-6,6,1.5,{group:"motion"}),$("lfoRate","Wobble rate",.05,12,.8,{curve:"exp",group:"motion"}),$("lfoDepth","Wobble depth",0,4,0,{ends:["still","wide"],group:"motion"}),$("unison","Second voice detune",0,40,6,{ends:["one voice","wide chorus"]}),$("cutoff","Cutoff",80,18e3,9e3,{curve:"exp",ends:["dark","open"],group:"filter"}),$("resonance","Resonance",0,.9,.1,{group:"filter"}),...fe],js=class extends de{constructor(e){super(e),this.a=new lt,this.b=new lt,this.b.ph=.37,this.sw=new Se(e),this.f=new ve(e),this.lfo=0}setParams(e){super.setParams(e),this.sw.set(e.sweepTime*3)}strike(){this.sw.strike(1)}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=a/o,i=2**(r.unison/1200),d=r.unison>.5?.5:0,h=r.position+r.velPos*(this.vel-.6)+this.press*3+this.mod*2;this.f.set(r.cutoff*(1+this.press),r.resonance);let u=r.lfoRate/o;for(let p=t;p<s;p++){this.lfo+=u,this.lfo>=1&&(this.lfo-=1);let m=ce(h+r.sweep*(1-this.sw.next())+r.lfoDepth*Math.sin(2*Math.PI*this.lfo),0,Yt),c=this.a.next(l,m);d&&(c=(c+this.b.next(l*i,m))*.6),e[p]+=this.f.run(c)*this.env.next()*this.gain*.5}}},ha={id:"wavetable",name:"Wavetable",family:"wavetable",summary:"A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",lesson:"A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",params:Kl,Voice:js,presets:{"Opening vowel":{position:6,sweep:2,sweepTime:.8,velPos:1,attack:.02,sustain:.8},"Glass sweep":{position:10,sweep:4,sweepTime:2.5,lfoDepth:.4,lfoRate:.3,unison:9,attack:.15,sustain:.9,release:1.2}}};var zn=Ue.length,Yl=[$("start","First wave",0,zn-1,9,{curve:"int",choices:Ue}),$("stride","Step between waves",-7,7,3,{curve:"int"}),$("steps","Steps",2,8,4,{curve:"int"}),$("rate","Steps a second",.3,40,4,{curve:"exp",ends:["slow","a buzz"],group:"motion"}),$("glide","Glide between steps",0,1,.5,{ends:["hard cuts","smooth"],group:"motion"}),$("loop","Loop",0,2,1,{curve:"int",choices:["once","around","back and forth"],group:"motion"}),$("velRate","Velocity to rate",0,1,.3,{group:"motion"}),$("cutoff","Cutoff",80,18e3,7e3,{curve:"exp",group:"filter"}),$("resonance","Resonance",0,.9,.15,{group:"filter"}),...fe];function Jl(n){let e=[];for(let t=0;t<n.steps;t++)e.push(((n.start+t*n.stride)%zn+zn)%zn);return e}function pa(n,e){let t=n.steps;if(n.loop===0)return Math.min(e,t-1);if(n.loop===1)return e%t;let s=2*(t-1)||1,r=e%s;return r<t-1?r:s-r}var qs=class extends de{constructor(e){super(e),this.r=new lt,this.f=new ve(e),this.t=0}setParams(e){super.setParams(e),this.seq=Jl(e)}strike(){this.t=0}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch)/o,l=this.seq,i=r.rate*(1+r.velRate*(this.vel-.5)*2)*(1+this.mod)/o;this.f.set(r.cutoff*(1+this.press*2),r.resonance);let d=1/Math.max(.02,r.glide);for(let h=t;h<s;h++){this.t+=i;let u=Math.floor(this.t),p=this.t-u,m=l[pa(r,u)],c=l[pa(r,u+1)],g=r.loop===0&&u>=r.steps-1?0:Math.min(1,Math.max(0,(p-(1-1/d))*d)),y=this.r.ph,M=this.r.next(a,m),C=M;if(g>0&&c!==m){let k=this.r.ph;this.r.ph=y;let A=this.r.next(a,c);this.r.ph=k,C=M+(A-M)*g}e[h]+=this.f.run(C)*this.env.next()*this.gain*.5}}},ua={id:"wavesequence",name:"Wavesequence",family:"wavesequence",summary:"Steps through a list of waves as the note holds, gliding or cutting between them.",lesson:"Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",params:Yl,Voice:qs,presets:{"Shifting organ":{start:4,stride:1,steps:4,rate:.8,glide:.9,attack:.05,sustain:.9,release:.5},"Glass rhythm":{start:14,stride:-5,steps:6,rate:8,glide:.1,loop:1,attack:.002,decay:1.5,sustain:.4}}};var Xl=Ue.length,Tn=(n,e,t)=>$(n,e,0,Xl-1,t,{curve:"int",choices:Ue,group:"corners"}),Zl=[Tn("a","Corner A",0),Tn("b","Corner B",9),Tn("c","Corner C",7),Tn("d","Corner D",14),$("x","Left to right",0,1,.3,{ends:["A and C","B and D"],group:"place"}),$("y","Top to bottom",0,1,.3,{ends:["A and B","C and D"],group:"place"}),$("pathX","Path across",-1,1,.4,{group:"motion"}),$("pathY","Path down",-1,1,.2,{group:"motion"}),$("pathTime","Path time",.05,8,1.2,{curve:"exp",group:"motion"}),$("orbitRate","Orbit rate",.03,6,.3,{curve:"exp",group:"motion"}),$("orbit","Orbit size",0,.5,.05,{group:"motion"}),$("cutoff","Cutoff",80,18e3,8e3,{curve:"exp",group:"filter"}),$("resonance","Resonance",0,.9,.1,{group:"filter"}),...fe],Hs=class extends de{constructor(e){super(e),this.r=[0,1,2,3].map(t=>{let s=new lt;return s.ph=t*.25,s}),this.path=new Se(e),this.f=new ve(e),this.lfo=0}setParams(e){super.setParams(e),this.path.set(e.pathTime*3)}strike(){this.path.strike(1)}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch)/o,l=[r.a,r.b,r.c,r.d];this.f.set(r.cutoff,r.resonance);let i=r.orbitRate/o;for(let d=t;d<s;d++){let h=1-this.path.next();this.lfo+=i,this.lfo>=1&&(this.lfo-=1);let u=ce(r.x+r.pathX*h+r.orbit*Math.cos(2*Math.PI*this.lfo)+this.mod*.5,0,1),p=ce(r.y+r.pathY*h+r.orbit*Math.sin(2*Math.PI*this.lfo)+this.press*.5,0,1),m=[(1-u)*(1-p),u*(1-p),(1-u)*p,u*p],c=0;for(let g=0;g<4;g++)c+=this.r[g].next(a,l[g])*m[g];e[d]+=this.f.run(c)*this.env.next()*this.gain*.55}}},fa={id:"vector",name:"Vector",family:"vector",summary:"Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",lesson:"Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",params:Zl,Voice:Hs,presets:{"Journey pad":{a:3,b:7,c:12,d:14,x:.1,y:.1,pathX:.7,pathY:.6,pathTime:3,orbit:.1,attack:.4,sustain:.9,release:1.5},"Breathing reed":{a:6,b:13,c:3,d:15,x:.2,y:.5,pathX:.3,pathY:-.3,pathTime:.4,orbit:.03,orbitRate:5,attack:.05,sustain:.85}}};var Nn=["saw","square","pulse","resonant saw","resonant triangle"],Ql=[$("wave","Wave",0,Nn.length-1,0,{curve:"int",choices:Nn}),$("dcw","Bend",0,1,.4,{ends:["cosine","fully bent"]}),$("dcwEnv","Bend on strike",0,1,.5,{group:"motion"}),$("dcwTime","Bend settle",.01,6,.5,{curve:"exp",group:"motion"}),$("line2","Second line",0,1,0,{ends:["off","equal"]}),$("detune","Second line detune",0,30,8,{ends:["unison","wide"]}),$("line2Wave","Second line wave",0,Nn.length-1,1,{curve:"int",choices:Nn}),...fe];function ma(n,e,t){let s=.5-.49*t,r=o=>o<s?o*.5/s:.5+(o-s)*.5/(1-s);switch(n){case 0:return-Math.cos(Ae*r(e));case 1:{let o=e*2%1,a=r(o);return Math.cos(Math.PI*a)*(e<.5?1:-1)}case 2:{let o=1-.95*t;return e<o?-Math.cos(Ae*e/o):-1}case 3:return(1-e)*Math.cos(Ae*e*(1+t*14))*1.2;default:return(e<.5?2*e:2-2*e)*Math.cos(Ae*e*(1+t*14))*1.2}}var _s=class extends de{constructor(e){super(e),this.ph=0,this.ph2=.3,this.de=new Se(e)}setParams(e){super.setParams(e),this.de.set(e.dcwTime*3)}strike(){this.de.strike(1)}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=a/o,i=l*2**(r.detune/1200),d=Math.min(1,1800/a);for(let h=t;h<s;h++){let u=Math.min(1,(r.dcw+r.dcwEnv*this.de.next()*this.vel+this.press*.4+this.mod*.3)*d),p=ma(r.wave,this.ph,u);r.line2>0&&(p=(p+r.line2*ma(r.line2Wave,this.ph2,u))/(1+r.line2)),this.ph+=l,this.ph>=1&&(this.ph-=1),this.ph2+=i,this.ph2>=1&&(this.ph2-=1),e[h]+=p*this.env.next()*this.gain*.5}}},ga={id:"phasedist",name:"Phase distortion",family:"phase distortion",summary:"A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",lesson:"Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",params:Ql,Voice:_s,presets:{"CZ-ish brass":{wave:0,dcw:.2,dcwEnv:.7,dcwTime:.4,line2:.6,detune:9,attack:.04,sustain:.8},"Resonant pluck":{wave:3,dcw:.1,dcwEnv:.9,dcwTime:.25,attack:.001,decay:.8,sustain:.1,release:.15}}};var ec=[$("fold","Fold",0,1,.35,{ends:["sine","folded many times"]}),$("symmetry","Symmetry",-1,1,0,{ends:["lopsided low","lopsided high"]}),$("foldEnv","Fold on strike",0,1,.4,{ends:["steady","bursts open"],group:"motion"}),$("foldTime","Fold settle",.01,4,.3,{curve:"exp",group:"motion"}),$("modRatio","Modulator ratio",.25,8,2,{curve:"exp",group:"source"}),$("modIndex","Modulator depth",0,1,.1,{group:"source"}),$("triangle","Triangle core",0,1,0,{ends:["sine","triangle"],group:"source"}),$("gate","Low-pass gate",0,1,.7,{ends:["loudness only","loudness and brightness"],group:"gate"}),$("gateRes","Gate resonance",0,.9,.2,{group:"gate"}),...fe],ba=(n,e,t)=>Math.sin(Math.PI/2*(n*e+t)),Vs=class extends de{constructor(e){super(e),this.ph=0,this.mph=0,this.fe=new Se(e),this.lpg=new ve(e)}setParams(e){super.setParams(e),this.fe.set(e.foldTime*3)}strike(){this.fe.strike(1)}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=a/o,i=l*r.modRatio,d=Math.min(1,2500/a);for(let h=t;h<s;h++){let u=this.env.next(),p=this.fe.next()*this.vel,m=1+(r.fold+r.foldEnv*p+this.press*.5+this.mod*.3)*9*d,c=Math.sin(Ae*this.mph)*r.modIndex*4,g=Math.sin(Ae*this.ph+c),y=2/Math.PI*Math.asin(g),M=g+(y-g)*r.triangle,C=ba(M,m,r.symmetry*.5)-ba(0,m,r.symmetry*.5)*.5;(h&15)===0&&this.lpg.set(Math.min(o*.45,80+18e3*(1-r.gate+r.gate*u)**2),r.gateRes),C=this.lpg.run(C),this.ph+=l,this.ph>=1&&(this.ph-=1),this.mph+=i,this.mph>=1&&(this.mph-=1),e[h]+=C*u*this.gain*.5}}},va={id:"wavefold",name:"Wavefolding",family:"waveshaping",summary:"A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",lesson:"Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",params:ec,Voice:Vs,presets:{"Bongo ping":{fold:.15,foldEnv:.8,foldTime:.08,gate:1,gateRes:.4,attack:.001,decay:.35,sustain:0,release:.2},"Rubber lead":{fold:.45,symmetry:.3,foldEnv:.3,modRatio:1,modIndex:.15,gate:.4,attack:.01,sustain:.85}}};var xa=[{name:"a",f:[730,1090,2440]},{name:"e",f:[530,1840,2480]},{name:"i",f:[270,2290,3010]},{name:"o",f:[570,840,2410]},{name:"u",f:[300,870,2240]}],tc=[1,.5,.25],nc=[$("vowel","Vowel",0,4,0,{ends:["a","u"]}),$("vowelEnv","Vowel move on strike",-2,2,0,{group:"motion"}),$("vowelTime","Vowel move time",.02,3,.3,{curve:"exp",group:"motion"}),$("shift","Mouth size",.6,1.8,1,{curve:"exp",ends:["large","small"]}),$("width","Resonance",.3,.97,.8,{ends:["broad","sharp"]}),$("buzz","Buzz",0,1,.6,{ends:["soft","pressed"]}),$("breathy","Breath",0,1,.1,{ends:["clear","whispered"]}),$("vibrato","Vibrato",0,1,.25,{group:"expression"}),$("vibRate","Vibrato rate",3,8,5.5,{group:"expression"}),...fe];function sc(n){n=ce(n,0,4);let e=Math.min(3,Math.floor(n)),t=n-e;return xa[e].f.map((s,r)=>s+(xa[e+1].f[r]-s)*t)}var Ws=class extends de{constructor(e){super(e),this.o=new it,this.bp=[new ve(e),new ve(e),new ve(e)],this.rng=new be(13),this.vib=0,this.t=0}strike(){this.t=0}render(e,t,s){let r=this.p,o=this.sr,a=r.vibRate/o;for(let l=t;l<s;l++){if((l&31)===0){let p=r.vowelEnv*Math.exp(-this.t/r.vowelTime),m=sc(r.vowel+r.vowelEnv-p+this.mod*2);for(let c=0;c<3;c++)this.bp[c].set(m[c]*r.shift,r.width)}this.t+=1/o,this.vib+=a,this.vib>=1&&(this.vib-=1);let i=1+Math.sin(2*Math.PI*this.vib)*r.vibrato*.008*Math.min(1,this.t*2),d=pe(this.pitch)*i/o,h=this.o.next(d,r.buzz,.1+.3*(1-r.buzz))*(1-r.breathy)+this.rng.noise()*r.breathy*1.5,u=0;for(let p=0;p<3;p++)this.bp[p].run(h),u+=this.bp[p].bp*tc[p];e[l]+=u*this.env.next()*this.gain*(.6+this.press*.4)}}},ya={id:"formant",name:"Formant",family:"source and filter",summary:"A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",lesson:"Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",params:nc,Voice:Ws,presets:{"Choir oo":{vowel:4,shift:1.1,width:.85,buzz:.3,breathy:.2,vibrato:.35,attack:.25,sustain:.9,release:.6},"Talking bass":{vowel:1,vowelEnv:-1,vowelTime:.15,shift:.8,buzz:.9,attack:.005,decay:.5,sustain:.6,release:.1}}};var rc=[$("bright","Brightness",0,1,.6,{ends:["nylon","steel"]}),$("t60","Ring",.1,20,3,{curve:"exp",ends:["muted","rings on"]}),$("pick","Pick position",.02,.5,.15,{ends:["by the bridge","mid string"]}),$("hardness","Pluck",0,1,.7,{ends:["finger","hard pick"]}),$("stretch","Stiffness",0,1,.1,{ends:["slack","stiff like a piano wire"]}),$("body","Body",0,1,.3,{ends:["bare string","boxy body"]}),$("bodyHz","Body size",80,800,200,{curve:"exp",ends:["large","small"]}),$("release","Damping on release",.01,2,.15,{curve:"exp",ends:["stops","rings"],group:"shape"}),$("velocity","Velocity",0,1,.7,{ends:["even","touchy"],group:"shape"})],Us=class extends de{constructor(e){super(e),this.d=new ut(Math.ceil(e/20)+8),this.lp=new et,this.ap=[new Kt,new Kt],this.ex=new et,this.rng=new be(3),this.b1=new ve(e),this.b2=new ve(e),this.level=0,this.burst=null,this.k=0,this.y1=0}setParams(e){this.p=e,this.b1.set(e.bodyHz,.7),this.b2.set(e.bodyHz*4.3,.6)}noteOn(e,t,s=!1){this.note=e,this.vel=t,this.on=!0,!s&&(this.gain=this.velGain(t),this.level=1,this.strike())}noteOff(){this.on=!1}get active(){return this.level>1e-4||this.on}strike(){let e=this.p,t=this.sr,s=Math.max(2,Math.round(t/pe(this.pitch)));this.ex.setHz(400+(e.hardness*(.5+this.vel*.5))**2*12e3,t);let r=new Float32Array(s),o=new Float32Array(s),a=Math.max(1,Math.round(e.pick*s));for(let i=0;i<s;i++)r[i]=this.ex.run(this.rng.noise());for(let i=0;i<s;i++)o[i]=r[i]-(i>=a?r[i-a]:0);let l=0;for(let i of o)l+=i;l/=s;for(let i=0;i<s;i++)o[i]-=l;this.burst=o,this.k=0}render(e,t,s){let r=this.p,o=this.sr,a=pe(this.pitch),l=2*Math.PI*a/o,i=ce(.05+r.bright*.94+this.press*.05,.02,.999),d=1-i,h=Math.atan2(d*Math.sin(l),1-d*Math.cos(l))/l,u=-.6*r.stretch,p=(1-u)/(1+u);for(let M of this.ap)M.a=u;let m=ce(o/a-h-(r.stretch>0?2*p:0),2,this.d.buf.length-4),c=10**(-3/(r.t60*a)),g=10**(-3/(r.release*a)),y=this.on?c:Math.min(c,g);for(let M=t;M<s;M++){let C=0;this.burst&&this.k<this.burst.length&&(C=this.burst[this.k++]);let k=this.d.read(m);k=i*k+d*this.y1,this.y1=k,r.stretch>0&&(k=this.ap[1].run(this.ap[0].run(k))),k*=y,this.d.write(k+C),this.b1.run(k),this.b2.run(k);let A=k+r.body*(this.b1.bp*1.2+this.b2.bp*.6);this.level=this.level*.999+Math.abs(k)*.001,e[M]+=A*this.gain*.8}}},wa={id:"karplus",name:"Karplus-Strong",family:"physical model",summary:"A plucked string: noise round a loop one period long, duller each time round.",lesson:"Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",params:rc,Voice:Us,presets:{Nylon:{bright:.35,t60:2.5,pick:.2,hardness:.4,body:.5,bodyHz:110},Steel:{bright:.75,t60:5,pick:.1,hardness:.85,body:.25,bodyHz:180},"Koto-ish":{bright:.6,t60:3,pick:.06,hardness:.9,stretch:.3,body:.15},"Muted bass":{bright:.2,t60:.6,pick:.25,hardness:.3,body:.6,bodyHz:90,release:.05}}};var Pn=[{name:"string",modes:Array.from({length:24},(n,e)=>e+1)},{name:"bar",modes:[1,2.756,5.404,8.933,13.344,18.64,24.81,31.87,39.81]},{name:"marimba bar",modes:[1,3.99,9.2,10.2,15,21.4,27.2]},{name:"bell",modes:[.5,1,1.19,1.5,2,2.51,2.66,3.01,4,4.24,5.42,6]},{name:"plate",modes:[1,2.5,4,5,6.5,8.5,9,10,12.5,13,16,17]},{name:"drum skin",modes:[1,1.594,2.136,2.296,2.653,2.918,3.156,3.501,3.6,4.06,4.15,4.6]},{name:"glass bowl",modes:[1,2.32,4.25,6.63,9.38,12.5]},{name:"pipe",modes:Array.from({length:12},(n,e)=>2*e+1)}],oc=[$("material","Material",0,Pn.length-1,1,{curve:"int",choices:Pn.map(n=>n.name)}),$("spread","Mode spread",.6,1.4,1,{ends:["squeezed","spread"]}),$("bright","Brightness",-12,6,-3,{ends:["dark","bright"]}),$("t60","Ring",.05,15,2,{curve:"exp",ends:["dead","rings on"]}),$("damping","Upper modes fade",0,1,.5,{ends:["together","upper first"]}),$("position","Strike position",.02,.5,.2,{ends:["edge","centre"]}),$("hardness","Mallet",0,1,.6,{ends:["soft felt","hard"]}),$("noise","Strike noise",0,1,.1,{ends:["clean","scraped"]}),$("bow","Held rubbing",0,1,0,{ends:["struck","bowed"]}),$("release","Damping on release",.01,3,.3,{curve:"exp",group:"shape"}),$("velocity","Velocity",0,1,.7,{group:"shape"})],Gs=class extends de{constructor(e){super(e),this.n=0,this.c1=new Float64Array(24),this.c2=new Float64Array(24),this.amp=new Float64Array(24),this.y1=new Float64Array(24),this.y2=new Float64Array(24),this.rng=new be(5),this.mallet=0,this.malletLen=1,this.noiseLp=new et,this.level=0}setParams(e){this.p=e}noteOn(e,t,s=!1){this.note=e,this.vel=t,this.on=!0,s||(this.gain=this.velGain(t),this.mallet=0,this.level=1)}noteOff(){this.on=!1}get active(){return this.on||this.level>1e-4}setup(){let e=this.p,t=this.sr,s=pe(this.pitch),r=Pn[e.material]??Pn[1],o=this.on?1/0:e.release,a=0;for(let i=0;i<r.modes.length&&a<24;i++){let d=1+(r.modes[i]-1)*e.spread,h=s*d;if(h>t*.45||h<20)continue;let u=Math.min(o,e.t60/(1+e.damping*4*Math.log2(Math.max(1,d)))),p=10**(-3/(Math.max(.005,u)*t)),m=2*Math.PI*h/t;this.c1[a]=2*p*Math.cos(m),this.c2[a]=-p*p;let c=Math.abs(Math.sin(Math.PI*(i+1)*e.position));this.amp[a]=10**(e.bright*Math.log2(Math.max(1,d))/20)*(.25+.75*c)*Math.sin(m)*(1-p*p)*40,a++}this.n=a;let l=e.hardness*(.6+.4*this.vel);this.malletLen=Math.max(2,Math.round(t*(.004-.0037*l))),this.noiseLp.setHz(500+l*8e3,t)}render(e,t,s){this.setup();let r=this.p,o=this.n,a=(r.bow+this.press*.6)*(this.on?1:0);for(let l=t;l<s;l++){let i=0;this.mallet<this.malletLen&&(i=.5-.5*Math.cos(2*Math.PI*this.mallet/this.malletLen),this.mallet++,i+=r.noise*this.rng.noise()*i),a>0&&(i+=a*.02*this.noiseLp.run(this.rng.noise()));let d=0;for(let h=0;h<o;h++){let u=this.c1[h]*this.y1[h]+this.c2[h]*this.y2[h]+i*this.amp[h];this.y2[h]=this.y1[h],this.y1[h]=u,d+=u}this.level=this.level*.999+Math.abs(d)*.001,e[l]+=d*this.gain*1.6}}},ka={id:"modal",name:"Modal",family:"physical model",summary:"An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",lesson:"A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",params:oc,Voice:Gs,presets:{Marimba:{material:2,bright:-6,t60:1.2,damping:.7,position:.22,hardness:.45},"Church bell":{material:3,bright:-2,t60:9,damping:.4,position:.1,hardness:.9,noise:.05},Tom:{material:5,bright:-8,t60:.6,damping:.6,position:.3,hardness:.5,noise:.4},"Bowed glass":{material:6,bright:-2,t60:6,damping:.2,hardness:.1,bow:.6}}};var ac=[$("mouth","Mouth",0,1,0,{curve:"int",choices:["reed (clarinet)","air jet (flute)"]}),$("breath","Breath",.2,1,.65,{ends:["soft","forced"]}),$("velBreath","Velocity to breath",0,1,.4,{ends:["even","harder blows harder"]}),$("noise","Air noise",0,1,.15,{ends:["pure","airy"]}),$("stiffness","Reed or jet stiffness",0,1,.5,{ends:["loose","stiff"]}),$("aperture","Reed opening or jet length",0,1,.5,{ends:["closed","open"]}),$("loss","Bore brightness",0,1,.5,{ends:["dark wood","bright metal"]}),$("vibrato","Vibrato",0,1,.1,{group:"expression"}),$("vibRate","Vibrato rate",3,8,5.2,{group:"expression"}),...fe],Ks=class extends de{constructor(e){super(e),this.bore=new ut(Math.ceil(e/20)+8),this.jet=new ut(Math.ceil(e/20)+8),this.lp=new et,this.dc=0,this.dcx=0,this.rng=new be(9),this.vib=0,this.out1=0,this.hp=0}strike(){this.bore.clear(),this.jet.clear(),this.lp.y=0}render(e,t,s){let r=this.p,o=this.sr,a=r.mouth>=1;this.lp.setHz(1500+r.loss**2*9e3,o);let l=2*Math.PI*pe(this.pitch)/o,i=1-this.lp.c,d=Math.atan2(i*Math.sin(l),1-i*Math.cos(l))/l,h=ce(r.breath*(1-r.velBreath+r.velBreath*(.5+this.vel))+this.press*.3,0,1.4),u=r.vibRate/o;for(let p=t;p<s;p++){this.vib+=u,this.vib>=1&&(this.vib-=1);let m=Math.sin(2*Math.PI*this.vib)*(r.vibrato*.006+this.mod*.01),c=pe(this.pitch)*(1+m),g=this.env.next(),M=h*g*(1+r.noise*.25*this.rng.noise()),C;if(a){let A=ce(o/(c*2/3)-d+1.2,4,this.bore.buf.length-4),N=-this.lp.run(this.bore.read(A)),S=N-this.dcx+.995*this.dc;this.dcx=N,this.dc=S,N=S;let B=M-.5*N;this.jet.write(B),B=this.jet.read(ce(A*(.2+r.aperture*.3),2,this.jet.buf.length-4));let _=1+r.stiffness,F=B*_;F=ce(F*(F*F-1),-1,1),this.bore.write(F+.5*N),C=this.bore.read(A)}else{let A=ce(o/c/2-d,2,this.bore.buf.length-4),S=-.95*this.lp.run(this.bore.read(A))-M*.7,B=-.2-r.stiffness*.4,_=.55+r.aperture*.3,F=ce(_+B*S,-1,1);this.bore.write(M*.7+S*F),C=this.bore.read(A)}let k=C-this.out1*.6;this.out1=C,e[p]+=k*this.gain*(a?.6:2.4)}}},Ma={id:"waveguide",name:"Waveguide wind",family:"physical model",summary:"A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",lesson:"A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",params:ac,Voice:Ks,presets:{Clarinet:{mouth:0,breath:.6,stiffness:.5,aperture:.5,loss:.4,noise:.08,attack:.03,sustain:.95,release:.06},Flute:{mouth:1,breath:.75,noise:.35,stiffness:.3,aperture:.45,loss:.55,vibrato:.3,attack:.06,sustain:.95,release:.08}}};var In=null;function ic(){if(In)return In;let n=44100,e=n*2,t=new Float32Array(e),s=pe(60);for(let o=1;o<=24;o++){let a=(o%2?1:.5)/o,l=2.5/o**.6,i=1+4e-4*o*o;for(let d=0;d<e;d++)t[d]+=a*Math.sin(Ae*s*o*i*d/n)*Math.exp(-6.9*d/(l*n))}let r=0;for(let o of t)r=Math.max(r,Math.abs(o));for(let o=0;o<e;o++)t[o]/=r;return In={data:t,sampleRate:n,root:60,lo:0,hi:127,velLo:0,velHi:127,name:"made here"},In}function Sa(n,e,t){let s=n?.length?n:[ic()],r=Math.round(t*127),o=s.filter(l=>e>=(l.lo??0)&&e<=(l.hi??127)&&r>=(l.velLo??0)&&r<=(l.velHi??127));return(o.length?o:s).reduce((l,i)=>Math.abs(i.root-e)<Math.abs(l.root-e)?i:l)}var Aa=(n,e)=>{let t=Math.floor(e),s=e-t;return t+1<n.length?n[t]+(n[t+1]-n[t])*s:t<n.length?n[t]:0},lc=[$("start","Start later",0,.5,0,{ends:["from the attack","skip the attack"]}),$("tune","Tune",-100,100,0,{ends:["flat","sharp"]}),$("loop","Loop",0,1,0,{curve:"int",choices:["play through","loop the middle"]}),$("loopAt","Loop start",.05,.95,.4,{group:"loop"}),$("loopLen","Loop length",.01,.5,.15,{curve:"exp",group:"loop"}),$("cutoff","Cutoff",80,2e4,2e4,{curve:"exp",ends:["dark","as recorded"],group:"filter"}),$("velCutoff","Velocity to brightness",0,1,.3,{group:"filter"}),$("resonance","Resonance",0,.9,0,{group:"filter"}),...fe],Ys=class extends de{constructor(e){super(e),this.f=new ve(e),this.samples=[],this.zone=null,this.pos=0}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=Sa(this.samples,this.note,this.vel),this.pos=this.p.start*this.zone.data.length}render(e,t,s){let r=this.p,o=this.zone??(this.strike(),this.zone),a=o.data,l=o.sampleRate/this.sr*2**((this.pitch-o.root)/12+r.tune/1200),i=Math.floor(o.loopStart??r.loopAt*a.length),d=Math.min(a.length-2,Math.floor(o.loopEnd??i+r.loopLen*a.length));this.f.set(r.cutoff*(1-r.velCutoff+r.velCutoff*this.vel)*(1+this.press),r.resonance);for(let h=t;h<s;h++){r.loop&&this.pos>=d&&d>i+8&&(this.pos-=d-i);let u=Aa(a,this.pos);this.pos+=l,e[h]+=(r.cutoff>=19999?u:this.f.run(u))*this.env.next()*this.gain*.6}}},Ca={id:"pcm",name:"PCM",family:"sample playback",needsSamples:!0,summary:"A recording played back at the note's pitch, looped or not, through a filter and an envelope.",lesson:"A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",params:lc,Voice:Ys,presets:{"As recorded":{},"Looped and soft":{start:.1,loop:1,loopAt:.3,loopLen:.2,cutoff:3e3,attack:.2,sustain:.9,release:.8}}},cc=[$("position","Where in the sound",0,1,.3,{ends:["the attack","the end"]}),$("scan","Travel",-1,1,.05,{ends:["backward","forward"],group:"motion"}),$("spread","Scatter",0,.5,.05,{ends:["one place","everywhere"],group:"motion"}),$("size","Grain size",.005,.4,.08,{curve:"exp",ends:["clicks","smears"]}),$("density","Grains a second",2,200,40,{curve:"exp",ends:["sparse","dense"]}),$("pitchJitter","Pitch scatter",0,100,5,{ends:["in tune","a cloud"]}),$("window","Grain edge",0,1,.2,{ends:["soft","hard"]}),$("cutoff","Cutoff",80,2e4,12e3,{curve:"exp",group:"filter"}),...fe],Js=class extends de{constructor(e){super(e),this.samples=[],this.grains=[],this.acc=0,this.rng=new be(17),this.f=new ve(e),this.t=0,this.zone=null}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=Sa(this.samples,this.note,this.vel),this.t=0,this.grains=[],this.acc=1}render(e,t,s){let r=this.p,o=this.sr,a=this.zone??(this.strike(),this.zone),l=a.data,i=a.sampleRate/o*2**((this.pitch-a.root)/12),d=Math.max(8,Math.round(r.size*o)),h=r.density*(1+this.press)/o;this.f.set(r.cutoff,.1);for(let u=t;u<s;u++){if(this.t+=1/o,this.acc+=h,this.acc>=1&&this.grains.length<64){this.acc-=1;let c=r.position+r.scan*this.t*.1+r.spread*this.rng.noise()+this.mod*.3;c=(c%1+1)%1;let g=r.pitchJitter*this.rng.noise();this.grains.push({pos:c*(l.length-d*2*i),inc:i*2**(g/1200),age:0,len:d})}let p=0;for(let c=this.grains.length-1;c>=0;c--){let g=this.grains[c],y=g.age/g.len,M=r.window*.45+.05,C=y<M?.5-.5*Math.cos(Math.PI*y/M):y>1-M?.5-.5*Math.cos(Math.PI*(1-y)/M):1;p+=Aa(l,g.pos)*C,g.pos+=g.inc,g.age++,g.age>=g.len&&this.grains.splice(c,1)}let m=1/Math.sqrt(Math.max(1,r.density*r.size));e[u]+=this.f.run(p*m)*this.env.next()*this.gain*1.8}}},Ea={id:"granular",name:"Granular",family:"granular",needsSamples:!0,summary:"Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",lesson:"Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",params:cc,Voice:Js,presets:{"Frozen moment":{position:.25,scan:0,spread:.01,size:.12,density:60,attack:.3,sustain:.9,release:1},Cloud:{position:.5,scan:.3,spread:.3,size:.04,density:120,pitchJitter:40,attack:.5,sustain:.9,release:2}}};Rn();var hc={body:["Body","thin","full"],bell:["Bell","mellow","glassy"],ratio:["Tine ratio","low tine","high tine"],stretch:["Stretch","true","stretched"],strike:["Strike","soft","hammered"],decay:["Decay","short","long"],ring:["Tine ring","short","long"],release:["Release","stops","lingers"],shimmer:["Shimmer","dry","chorused"],space:["Space","close","roomy"],tremolo:["Tremolo","still","rocking"],sustain:["Sustain","decays","holds"],slide:["Slide response","",""],press:["Press response","",""],breath:["Breath response","",""],velocity:["Velocity","even","touchy"],trim:["Level","quiet","loud"]},pc=new Set(["decay","ring","release"]),uc=Object.entries(Fn).map(([n,[e,t]])=>{let[s,r,o]=hc[n]??[n,"",""];return $(n,s,e,t,nt.Clearwater[n],{curve:pc.has(n)?"exp":"lin",ends:r?[r,o]:null,group:["slide","press","breath","velocity"].includes(n)?"response":"sound"})}),er=class{constructor(e){this.sr=e,this.c=new Mt(e,3),this.l=new Float32Array(128),this.r=new Float32Array(128),this.n=-1,this.on=!1;for(let[t,s]of[[101,0],[100,0],[6,48],[38,0],[101,127],[100,127]])this.c.midi([176,t,s])}setParams(e){this.p=e,this.c.p={...e}}noteOn(e,t,s=!1){this.n>=0&&!s&&this.c.midi([128,this.n,64]),this.c.legato=s,this.n=Math.round(e),this.on=!0,this.c.midi([144,this.n,Math.max(1,Math.round(t*127))])}noteOff(){this.n>=0&&this.c.midi([128,this.n,64]),this.on=!1}setExpr(e,t){if(e==="press")this.c.midi([208,Math.round(t*127),0]);else if(e==="mod")this.c.midi([176,74,Math.round(64+t*63)]);else if(e==="bend"){let s=Math.max(0,Math.min(16383,Math.round(8192+t/48*8192)));this.c.midi([224,s&127,s>>7&127])}}get active(){return this.on||this.c.voices.some(e=>e.live)}render(e,t,s){for(let r=t;r<s;r+=128){let o=Math.min(128,s-r);this.c.render(this.l,this.r,0,o);for(let a=0;a<o;a++)e[r+a]+=(this.l[a]+this.r[a])*1.2}}},za={id:"clair",name:"Clair",family:"frequency modulation",summary:"The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",lesson:"An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",params:uc,Voice:er,presets:Object.fromEntries(Object.entries(nt).map(([n,e])=>[n,{...e}]))},St=(n,e,t)=>$(n,e,-1,1,0,{ends:t}),fc=[St("brightness","Brightness",["darker","brighter"]),St("breath","Breath",["less noise","more noise"]),St("attack","Attack",["shorter","longer"]),St("release","Release",["shorter","longer"]),St("vibrato","Vibrato",["none","twice as deep"]),St("stretch","Stretch",["as heard","bell-like"])],tr=class{constructor(e){this.sr=e,this.s=new Dt(e,{voices:1}),this.n=-1,this.on=!1}setAssets(e){e?.study&&this.s.load(e.study)}setParams(e){this.p=e;for(let t of Object.keys(this.s.controls))this.s.setControl(t,e[t]??0)}noteOn(e,t,s=!1){this.s.study&&(this.n>=0&&!s&&this.s.midi([128,this.n,0]),this.s.legato=s,this.n=Math.round(e),this.on=!0,this.s.midi([144,this.n,Math.max(1,Math.round(t*127))]))}noteOff(){this.n>=0&&this.s.study&&this.s.midi([128,this.n,0]),this.on=!1}setExpr(e,t){e==="press"?this.s.midi([176,2,Math.round((.7+.3*t)*127)]):e==="mod"&&this.s.midi([176,1,Math.round(t*127)])}get active(){return this.on||this.s.voices.some(e=>e.active)}render(e,t,s){this.s.study&&this.s.render(e,t,s)}},Ta={id:"study",name:"Fieldwork study",family:"additive (learned)",needsStudy:!0,summary:"A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",lesson:"A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",params:fc,Voice:tr,presets:{"As learned":{}}};var nr=[la,ca,da,ha,ua,fa,ga,va,ya,wa,ka,Ma,Ca,Ea,za,Ta],mc=Object.fromEntries(nr.map(n=>[n.id,n]));function we(n){let e=mc[n];if(!e)throw new Error(`No engine called "${n}". Engines: ${nr.map(t=>t.id).join(", ")}`);return e}var bp=nr.filter(n=>!n.needsSamples&&!n.needsStudy);var gc=["poly","mono","legato"];var bc=Object.freeze({voices:10,mode:"poly",glide:0,glideAlways:!1,pressTone:1,timbreTone:1,modWheel:1,breathLevel:.8,breathTone:.7}),xp=Object.freeze({mpe:!0,bend:2,memberBend:48,breath:"cc2"}),yp=Object.freeze({subtractive:{voices:12},fm:{voices:12},additive:{voices:6},wavetable:{voices:10},wavesequence:{voices:8},vector:{voices:8},phasedist:{voices:12},wavefold:{voices:10},formant:{voices:8},karplus:{voices:12,breathLevel:.3},modal:{voices:10,breathLevel:.3},waveguide:{voices:4,breathLevel:1,breathTone:1},pcm:{voices:12},granular:{voices:6},clair:{voices:10},study:{voices:8}}),wp=Object.freeze({"subtractive/Round bass":{mode:"legato",glide:.04,breathLevel:.6},"subtractive/Hollow lead":{mode:"legato",glide:.08,breathLevel:1,breathTone:.9},"subtractive/Soft brass":{breathLevel:1,breathTone:.9},"fm/FM bass":{mode:"legato",glide:.03,breathLevel:.6},"fm/Bell":{voices:16,breathLevel:.2},"fm/Struck tine":{voices:16,breathLevel:.2},"additive/Choir ah":{breathLevel:1},"vector/Breathing reed":{mode:"legato",glide:.03,breathLevel:1,breathTone:.9},"phasedist/CZ-ish brass":{breathLevel:1,breathTone:.9},"phasedist/Resonant pluck":{voices:14,breathLevel:.3},"wavefold/Rubber lead":{mode:"legato",glide:.06,breathLevel:1},"wavefold/Bongo ping":{voices:14,breathLevel:.2},"formant/Choir oo":{breathLevel:1},"formant/Talking bass":{mode:"legato",glide:.04,breathLevel:.8},"karplus/Muted bass":{mode:"mono",voices:1},"modal/Bowed glass":{voices:6,breathLevel:1,breathTone:1},"modal/Church bell":{voices:8,breathLevel:.1},"waveguide/Clarinet":{mode:"legato",glide:.02},"waveguide/Flute":{mode:"legato",glide:.025}}),sr=(n,e,t)=>n<e?e:n>t?t:n,rr=(n,e)=>typeof n=="number"&&Number.isFinite(n)?n:e;function Na(n={},e=bc){let t={...e};if(!n||typeof n!="object")return t;t.voices=Math.round(sr(rr(n.voices,t.voices),1,16)),t.mode=gc.includes(n.mode)?n.mode:t.mode,t.glide=sr(rr(n.glide,t.glide),0,2),t.glideAlways=typeof n.glideAlways=="boolean"?n.glideAlways:t.glideAlways;for(let s of["pressTone","timbreTone","modWheel","breathLevel","breathTone"])t[s]=sr(rr(n[s],t[s]),0,1);return t}var Bn="menagerie-preset",Ia=1,vc=new Set(["CC0-1.0","PDM-1.0","public-domain"]),xc=()=>globalThis.crypto?.randomUUID?.()??`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;function At(n){let e=we(n.engine),t=(n.sources??[]).map(r=>({...r,route:r.route??(vc.has(r.licence)&&r.evidence?"open":"private")})),s=t.length>0?t.every(r=>r.route==="open"):n.route==="open";return{format:Bn,v:Ia,id:n.id??xc(),name:n.name??`${e.name} preset`,engine:e.id,params:$e(e,n.params),route:s?"open":"private",licence:s?"CC0-1.0":"NOASSERTION",localOnly:!s,sources:t,lineage:n.lineage??{op:"made",parents:[]},level:n.level??yc(e,$e(e,n.params),n.assets),fit:n.fit??null,assets:n.assets??null,rating:n.rating??{},...n.play?{play:Na(n.play)}:{},createdAt:n.createdAt??new Date().toISOString()}}function yc(n,e,t=null){if(n.needsStudy&&!t?.study)return 0;let s=22050,r=ia(n,e,[{t:0,dur:.5,n:60,vel:.8}],{sampleRate:s,tail:0,voices:1,assets:t,gain:1}),o=0;for(let l=0;l<r.length;l++)o+=r[l]*r[l];let a=Math.sqrt(o/Math.max(1,r.length));return a>1e-6?Math.max(-24,Math.min(48,-20-20*Math.log10(a))):0}function or(n){let e=[],t=new Set;for(let r of n)for(let o of r.sources??[]){let a=`${o.name}|${o.url??""}`;t.has(a)||(t.add(a),e.push(o))}let s=n.every(r=>r.route==="open")?"open":"private";return e.length?{sources:s==="private"?e.map(r=>({...r,route:r.route})):e,route:s}:{sources:e,route:s}}function Oa(n,{savedAt:e=new Date().toISOString(),tags:t=[],facets:s={}}={}){let r=n.route==="open",o=n.play?.voices;return{envelope:"enkerli-library-item",envelopeVersion:1,id:n.id,kind:"preset",format:Bn,formatVersion:Ia,title:n.name,creator:"menagerie",app:"menagerie",savedAt:e,provenance:{generator:{app:"menagerie",version:"0.1"},sources:n.sources.map(a=>({name:a.name,licenseClaim:a.licence??"NOASSERTION",licenseStatus:a.route==="open"?"verified":"unverified",...a.evidence?{licenseEvidence:a.evidence}:{}})),license:r?"CC0-1.0":"NOASSERTION"},facets:{piece:"menagerie",presetId:n.id,engine:n.engine,made:wc(n.lineage?.op),route:n.route,...o?{voices:o>1?"poly":"mono"}:{},...n.fit?{fit:Math.round(n.fit.distance*10)/10}:{},...r?{}:{localOnly:!0},...s},tags:[...new Set(["menagerie",n.engine,n.route,...t])],payload:n}}function wc(n){return!n||n==="made"?"saved":n}function Fa(n){return!n||typeof n!="object"?null:n.envelope==="enkerli-library-item"?n.format===Bn&&(n.kind==="preset"||n.kind==="patch")&&Pa(n.payload)?n.payload:null:Pa(n)?n:null}var Pa=n=>n&&n.format===Bn&&typeof n.engine=="string"&&n.params;function kc(n,e=4){let t=we(n.engine),s=$e(t,n.params),r=[];for(let o of t.params){if(o.choices){r.push({id:o.id,strength:.3,text:`${o.label.toLowerCase()}: ${o.choices[s[o.id]]??s[o.id]}`});continue}if(!o.ends||!o.ends[0])continue;let a=Ps(o,s[o.id]),l=Math.abs(a-.5);l<.2||r.push({id:o.id,strength:l,text:`${o.label.toLowerCase()}: ${a<.5?o.ends[0]:o.ends[1]}${l>.4?", far":""}`})}return r.sort((o,a)=>a.strength-o.strength).slice(0,e).map(o=>o.text)}var Da={colour:"colour",movement:"how the colour moves",level:"loudness over time",noise:"noise",stretch:"stretch"};function Mc(n){if(!n)return"";let e=Object.entries(n.parts??{}).filter(([s])=>Da[s]).sort((s,r)=>r[1]-s[1])[0];return`${n.distance<4?"very close":n.distance<8?"close":n.distance<14?"in the family":"far"} (${n.distance.toFixed(1)})${e?`; furthest on ${Da[e[0]]} (${e[1].toFixed(1)})`:""}`}function Ra(n){let e=we(n.engine);return{engine:`${e.name}: ${e.summary}`,standouts:kc(n),fit:Mc(n.fit),lesson:e.lesson,route:n.route==="open"?"open: CC0, may teach the open model":"private: stays on your devices",lineage:n.lineage?.op??"made"}}var Sc=n=>n==null?1:(Math.max(1,Math.min(5,n))/3)**1.5;function Jt(n,{amount:e=.1,share:t=.5,rng:s=new be(Date.now()&65535),lock:r=[]}={}){let o=we(n.engine),a=kt(o,$e(o,n.params)),l=o.params.map((i,d)=>r.includes(i.id)||s.next()>t?a[d]:i.curve==="int"?s.next()<e*.6?s.next():a[d]:ce(a[d]+e*s.gauss(),0,1));return At({engine:o.id,params:Is(o,l),name:`${n.name.replace(/ \(varied\)$/,"")} (varied)`,...or([n]),assets:n.assets,lineage:{op:"mutated",parents:[n.id],amount:e}})}function Ba(n,e,{rng:t=new be(1),blendShare:s=.3,amount:r=.05}={}){let o=we(n.engine);if(e.engine!==o.id)throw new Error("crossover needs two presets of one engine; bridge one first");let a=kt(o,$e(o,n.params)),l=kt(o,$e(o,e.params)),i=[...new Set(o.params.map(p=>p.group))],d=Object.fromEntries(i.map(p=>[p,t.next()<.5?"a":"b"])),h=o.params.map((p,m)=>{if(p.curve!=="int"&&t.next()<s){let c=t.next();return a[m]+(l[m]-a[m])*c}return d[p.group]==="a"?a[m]:l[m]}),u=At({engine:o.id,params:Is(o,h),name:`${n.name} \xD7 ${e.name}`,...or([n,e]),assets:n.assets??e.assets,lineage:{op:"bred",parents:[n.id,e.id]}});return r>0?{...Jt(u,{amount:r,share:.3,rng:t}),name:u.name,lineage:u.lineage}:u}function ja(n,{size:e=8,keep:t=2,amount:s=.08,seed:r=7,bridge:o=null}={}){let a=new be(r),l=n.map(p=>({...p,w:Sc(p.stars)})).sort((p,m)=>m.w-p.w),i=l.reduce((p,m)=>p+m.w,0),d=()=>{let p=a.next()*i;for(let m of l)if(p-=m.w,p<=0)return m;return l[0]},h=l.slice(0,t).map(p=>p.preset),u=0;for(;h.length<e&&u++<e*10;){let p=d(),m=d(),c;if(p===m||a.next()<.25)c=Jt(p.preset,{amount:s*1.5,rng:a});else if(p.preset.engine===m.preset.engine)c=Ba(p.preset,m.preset,{rng:a,amount:s});else if(o){let[g,y]=p.w>=m.w?[p.preset,m.preset]:[m.preset,p.preset];c=Ba(g,o(y,g.engine),{rng:a,amount:s}),c.lineage={op:"bred",parents:[g.id,y.id],note:`${y.name} heard on ${we(g.engine).name} first`}}else c=Jt(p.preset,{amount:s,rng:a});h.some(g=>g.engine===c.engine&&Ac(g,c)<.02)||h.push(c)}return h}function Ac(n,e){if(n.engine!==e.engine)return 1/0;let t=we(n.engine),s=kt(t,$e(t,n.params)),r=kt(t,$e(t,e.params));return s.reduce((o,a,l)=>o+Math.abs(a-r[l]),0)/s.length}var qa=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Ha=n=>String(n).replace(/ \((varied|wandered|edited)\)$/,""),_a=n=>String(n).replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"sound",Cc=()=>globalThis.crypto?.randomUUID?.()??`fam-${Date.now().toString(36)}`,Ec=[0,4,7,12,7,4,0].flatMap((n,e)=>[{t:e*.3,midi:[144,60+n,80+e*5]},{t:e*.3+.26,midi:[128,60+n,0]}]).concat([48,64,67].flatMap(n=>[{t:2.2,midi:[144,n,85]},{t:3.8,midi:[128,n,0]}]));function Va(n){let e=new Map;for(let t of n.learnedFrom??[]){let s=t.id??t.title;if(e.has(s))continue;let r=t.route==="open"&&n.route==="open";e.set(s,{name:t.title??t.id??"recording",licence:t.licence??"NOASSERTION",route:r?"open":"private",...r?{evidence:`Fieldwork catalogue entry ${t.id??t.title}`}:{}})}return[...e.values()]}function Lc(n,e={}){return At({engine:"study",params:e,name:n.name,sources:Va(n),route:n.route==="open"?"open":"private",assets:{study:n},lineage:{op:"made",parents:[],note:"a Fieldwork study"}})}function $c(n,{size:e=6,seed:t=Date.now()&65535}={}){let s=new be(t),r={...n,params:$e(we(n.engine),n.params)};return[{preset:r},...Array.from({length:e-1},(o,a)=>({preset:Jt(r,{amount:.06+a*.03,rng:s})}))]}function Wa(n){let{$:e,frame:t,shell:s,env:r,say:o}=n,a=null,l=null,i=null,d=null,h=[],u=null,p=0,m=[],c=typeof r.makeVoice=="function";e("labHearing").textContent=c?"Hear it plays a sound here in this browser, on Menagerie's engines.":`${s?"Here in the plugin or the app":"Here"}, the lab's sounds can't be heard: Fieldwork's own voice plays studies only. Continue with Menagerie to play them; a sound bred from the study can be applied to it and heard with the transport or the ribbons.`;async function g(f){if(!c)return;let E=await n.audio();l??=await r.makeVoice(E),l.post({stop:!0}),l.post({preset:f}),l.post({schedule:Ec}),o(`Playing ${f.name} on ${we(f.engine).name}.`)}function y(){l?.post({stop:!0})}function M(f){let E=yn("menagerie",{from:"fieldwork",kind:"menagerie-preset",name:f.name,detail:`${we(f.engine).name} \xB7 ${f.route==="open"?"open":"private"}`,filename:`${_a(f.name)}.preset.json`,mime:"application/json",text:JSON.stringify(f)},{saveFile:(P,R,W)=>n.save(P,W,R)});return E.ok?t.confirm(E.text):o(E.text),E}function C(f){let E=`${_a(f.name)}.preset.json`;n.save(E,JSON.stringify(f,null,1),"application/json"),t.confirm(`${s?"Saved":"Exported"} ${f.name} as ${E} \xB7 a Menagerie sound \xB7 route ${f.route==="open"?"open (CC0)":"private"}`)}async function k(f,E={}){if(!r.keepPreset)throw new Error("there is no library here");let P=E.name?{...f,name:E.name}:f,R=Oa(P,{facets:{madeIn:"fieldwork",...E.facets??{}},tags:["fieldwork-lab",...E.tags??[]]}),W=await r.keepPreset(R);if(!W?.ok)throw new Error(W?.error||"the library didn't take it");return{item:R,where:W.where??"your library"}}function A(f,{stars:E=null,onStar:P=null,index:R=null}={}){let W=document.createElement("div");W.className="es-card fw-made",W.setAttribute("role","listitem");let K=Ra(f),G=we(f.engine),D=f.lineage?.op??"made";W.innerHTML=`<h4></h4><p class="es-note"></p><p class="es-note standouts"></p><p><span class="route ${qa(f.route)}">${qa(f.route)}</span></p>
      <div class="es-row"></div>${P?'<div class="es-row stars" role="group"></div>':""}`,W.querySelector("h4").textContent=f.name,W.querySelector(".es-note").textContent=[G.name,D,K.fit?`match: ${K.fit}`:null].filter(Boolean).join(" \xB7 "),W.querySelector(".standouts").textContent=K.standouts.slice(0,2).join("; ");let H=W.querySelector(".es-row"),Y=(se,he,me={})=>{let ye=document.createElement("button");return ye.type="button",ye.className=`es-btn es-small${me.primary?" es-primary":""}`,ye.textContent=se,me.aria&&ye.setAttribute("aria-label",me.aria),me.disabled&&(ye.disabled=!0,ye.title=me.disabled),ye.onclick=()=>he(ye),H.append(ye),ye};if(Y("Hear it",()=>g(f),{primary:!0,aria:`Hear ${f.name}`,disabled:c?null:"Can't be heard here: continue with Menagerie"}),f.engine==="study"&&n.getStudy()&&Y("Apply to the study",()=>n.applyControls(f.params,f.name),{aria:`Apply ${f.name}'s settings to the open study`}),Y(R===0&&h.length?"New family from it":"Breed from it",()=>{te(f,"this lab"),U()},{aria:`Breed a family from ${f.name}`}),Y("Continue with Menagerie",()=>M(f),{aria:`Continue with Menagerie: ${f.name}`}),Y(s?"Save as a file\u2026":"Save as a file",()=>C(f),{aria:`Save ${f.name} as a file`}),r.keepPreset&&Y("Save in your library",async se=>{try{let{item:he,where:me}=await k(f);se.textContent="Saved",se.disabled=!0,t.confirm(`Saved ${he.title} in ${me} \xB7 a Menagerie sound \xB7 route ${f.route}`,[{label:"Continue with Menagerie",run:()=>M(f)}])}catch(he){o(`Not saved: ${he.message}.`)}},{aria:`Save ${f.name} in your library`}),P){let se=W.querySelector(".stars");se.setAttribute("aria-label",`Stars for ${f.name}`);for(let he=1;he<=5;he++){let me=document.createElement("button");me.type="button",me.className="es-btn es-small",me.textContent=`${he}\u2605`,me.setAttribute("aria-label",`${he} star${he>1?"s":""}`),me.setAttribute("aria-pressed",String(E===he)),me.onclick=()=>P(he),se.append(me)}}return W}function N(f){return a?.terminate(),a=r.worker(),e("labCancel").hidden=!1,a.onmessage=E=>{f(E.data)&&S()},a.onerror=E=>{e("labMatchStatus").textContent=`The matcher stopped: ${E.message??"an error"}.`,S()},a}function S(){a?.terminate(),a=null,e("labCancel").hidden=!0,e("labProgress").hidden=!0}e("labCancel").onclick=()=>{S(),e("labMatchStatus").textContent="Stopped matching.",o("Stopped matching.")};function B(f){let E=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();return[{name:e("labSrcName").value.trim()||f,licence:E?"CC0-1.0":"NOASSERTION",evidence:E?e("labSrcEvidence").value.trim():void 0,route:E?"open":"private"}]}function _(){let f=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();e("labRoute").textContent=f?"open":"private",e("labRoute").className=`route ${f?"open":"private"}`}for(let f of["labIsOpen","labSrcEvidence","labSrcName"])e(f).addEventListener("input",_),e(f).addEventListener("change",_);function F(f,E){let P=Number(e("labBudget").value),R=14;e("labProgress").hidden=!1,e("labProgress").value=0,e("labMatches").replaceChildren();let W=0;o(`Making sounds from ${E}: every engine is tried, then the closest four settle.`),N(K=>(K.note!=null?e("labMatchStatus").textContent=`Heard as MIDI note ${K.note.toFixed(1)}. Trying every engine\u2026`:K.note===null&&(e("labMatchStatus").textContent=`Playing ${E} at three notes and two loudnesses. Trying every engine\u2026`),K.step&&(W++,e("labProgress").value=Math.min(1,W/(R*30+4*P))),K.error?(e("labMatchStatus").textContent=K.error,o(K.error),!0):K.matched?(q(K.matched,K.glimpsed??[],E),!0):!1)).postMessage(f)}function q(f,E,P){m=f,e("labMatches").replaceChildren(...f.map(D=>A(D)));let W=f.length,K=`${W} sound${W===1?"":"s"}`,G=`${K} from ${P}, closest first.${E.length?` Only glimpsed: ${E.map(D=>`${we(D.engine).name} ${D.distance.toFixed(1)}`).join(", ")}.`:""}`;e("labMatchStatus").textContent=G,t.confirm(`Made ${K} from ${P} \xB7 in the Sound lab \xB7 route ${f[0]?.route??"private"}`,f[0]?[{label:"Hear the closest",run:()=>g(f[0])}]:[])}e("labAudio").onchange=()=>{i=null,e("labAudioName").textContent=e("labAudio").files?.[0]?.name??"None chosen"},e("labAudio").onclick=f=>{r.pickFile&&(f.preventDefault(),r.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf",E=>{i=E,e("labMatchStatus").textContent=`Chosen: ${E.name}`}))},r.pickFile&&(e("labAudioLabel").hidden=!0,e("labAudioName").hidden=!0,e("labChoose").hidden=!1,e("labChoose").onclick=()=>e("labAudio").onclick(new Event("click")));async function V(f){if(!f){e("labMatchStatus").textContent="Choose a recording first.",o("Choose a recording first.");return}let E,P;try{let W=new OfflineAudioContext(1,1,44100),K=await W.decodeAudioData(await f.arrayBuffer());E=new Float32Array(K.length),P=K.sampleRate;for(let G=0;G<K.numberOfChannels;G++){let D=K.getChannelData(G);for(let H=0;H<D.length;H++)E[H]+=D[H]/K.numberOfChannels}}catch(W){e("labMatchStatus").textContent=`${f.name} didn't read as audio: ${W.message}`,o(`${f.name} didn't read as audio.`);return}e("labIsOpen").checked&&!e("labSrcEvidence").value.trim()&&(e("labMatchStatus").textContent="Saying why you believe it's open is what makes it open; without that it stays private.");let R=f.name.replace(/\.[^.]+$/,"");F({match:{samples:E,sampleRate:P,note:e("labNote").value===""?null:Number(e("labNote").value),label:R,sources:B(f.name),budget:Number(e("labBudget").value)}},R)}e("labMatch").onclick=()=>V(i??e("labAudio").files?.[0]),e("labMatchStudy").onclick=()=>{let f=n.getStudy();f&&F({matchStudy:{study:f,controls:n.getControls(),label:f.name,sources:Va(f),budget:Number(e("labBudget").value)}},f.name)};function te(f,E){d=f,e("labParent").textContent=`Parent: ${f.name} \xB7 ${we(f.engine).name} \xB7 route ${f.route}${E?` \xB7 from ${E}`:""}`,e("labFromParent").hidden=!1,e("labFromParent").textContent=`Start a family from ${f.name}`}function J(){e("labNextGen").disabled=h.length<2,e("labKeepFamily").disabled=h.length===0,e("labFamily").replaceChildren(...h.map((f,E)=>A(f.preset,{stars:f.stars??null,index:E,onStar:P=>Z(E,P)})))}function U(f=d,{seed:E}={}){return f?(f!==d&&te(f),u=Cc(),p=0,h=$c(f,{seed:E}),J(),e("labFamilyStatus").textContent=`A family from ${f.name}: rate them, then ask for the next generation.`,o(`Started a family of ${h.length} from ${f.name}.`),h):(o("Choose a sound to breed from first."),[])}function Z(f,E){if(!h[f])return;h[f].stars=Math.max(1,Math.min(5,E)),e("labFamily").children[f]?.querySelector(".stars")?.querySelectorAll("button").forEach((R,W)=>R.setAttribute("aria-pressed",String(W+1===h[f].stars)))}function x({seed:f=Date.now()&65535}={}){if(h.length<2)return h;let E=ja(h,{size:6,keep:2,seed:f});return p++,h=E.map(P=>({preset:P})),J(),e("labFamilyStatus").textContent=`Generation ${p}: the two you liked most stayed; the rest are their children.`,o(`Generation ${p}: ${h.length} sounds.`),h}async function T(){let f=`${Ha(h[0]?.preset.name??"Family")} family`,E=0;try{for(let P of h)await k(P.preset,{name:`${Ha(P.preset.name)}${P.stars?` ${"\u2605".repeat(P.stars)}`:""}`,facets:{family:u,familyName:f,generation:p,...P.stars?{rating:P.stars}:{}},tags:["family"]}),E++;t.confirm(`Saved all ${E} in your library, together as "${f}" \xB7 Menagerie sounds, generation ${p}`)}catch(P){o(`Saved ${E} of ${h.length}: ${P.message}.`)}return E}e("labFromStudy").onclick=()=>{let f=n.getStudy();f&&(te(Lc(f,n.getControls()),"this study"),U())},e("labFromParent").onclick=()=>U(),e("labNextGen").onclick=()=>x(),e("labKeepFamily").onclick=()=>T(),e("labKeepFamily").hidden=!r.keepPreset;async function L(f){let E=await f.text(),P=Ht(E);if(P==="menagerie-preset"){I(JSON.parse(E),{from:f.name});return}o(`${f.name} isn't a Menagerie sound (it reads as ${P==="fieldwork-study"?"a Fieldwork study: open it with Open\u2026 in the head":P}) \xB7 nothing changed.`)}e("labOpen").onchange=()=>{let f=e("labOpen").files[0];f&&L(f),e("labOpen").value=""},e("labOpen").onclick=f=>{r.pickFile&&(f.preventDefault(),r.pickFile("*.json",L))};function I(f,{from:E="Menagerie",arrival:P=!1}={}){let R=Fa(f);if(!R)return o(`${E}: that isn't a Menagerie sound \xB7 nothing changed.`),null;let W=At(R);te(W,E),n.showLab();let K=`From ${E}: ${W.name} \xB7 a sound on ${we(W.engine).name} \xB7 route ${W.route}`;return P?t.arrival(K,[{label:"Breed from it",run:()=>U(W)}]):t.confirm(K,[{label:"Breed from it",run:()=>U(W)}]),W}function b(f){e("labFromStudy").disabled=!f,e("labMatchStudy").disabled=!f,e("labFromStudy").textContent=f?`Start a family from ${f.name}`:"Start a family from this study",e("labMatchStudy").textContent=f?`Match ${f.name} on the engines`:"Match this study on the engines"}return _(),{receive:I,startFamily:U,rate:Z,nextGeneration:x,keepFamily:T,studyChanged:b,stop:y,hear:g,continueWithMenagerie:M,saveAsFile:C,family:()=>h,parent:()=>d,results:()=>m,generation:()=>p,showMatches:q}}var Dc=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],ze=n=>Dc[(Math.round(n)%12+12)%12]+(Math.floor(Math.round(n)/12)-1);function Rc(n,{legato:e=!1}={}){let t=n.range.low,s=n.range.high,r=Math.max(t,Math.min(s-7,ht(n).note)),o=e&&n.kind==="sustained",a=[],l=.05;for(let[i,d]of[0,2,4,5,7,4,2].entries()){let h=Math.min(s,r+d);a.push({t:l,end:l+(o?.38:.34),n:h,vel:70+d*4,...o?{legato:i>0}:{}}),l+=.36}return a.push({t:l,end:l+1.4,n:r,vel:96,...o?{legato:!0}:{}}),a}function Ka(n,e){if(e==="forward"||!n.length)return n;let t=Math.max(...n.map(o=>o.end)),s=[...n].sort((o,a)=>o.t-a.t),r=s.map((o,a)=>({...o,t:t-o.end,end:t-o.t,...o.legato!==void 0?{legato:!!s[a+1]?.legato}:{},...o.press?{press:o.press.map(l=>({t:o.end-o.t-l.t,v:l.v})).reverse()}:{}})).reverse();return e==="reverse"?r:[...n,...r.map(o=>({...o,t:o.t+t,end:o.end+t}))]}var Bc=(n,e)=>{if(e==="forward")return n;let t=Float32Array.from(n).reverse();if(e==="reverse")return t;let s=new Float32Array(2*n.length);return s.set(n),s.set(t,n.length),s},Ya=4e3,jc={legato:!0};function qc(n){let e=[];for(let t of n){t.legato!==void 0&&e.push({t:t.t-.001,midi:[176,68,t.legato?127:0]}),t.press||e.push({t:t.t-.001,midi:[176,11,127]}),e.push({t:t.t,midi:[144,Math.round(t.n),t.vel??100]}),e.push({t:t.end,midi:[128,Math.round(t.n),0]});for(let s of t.press??[])e.push({t:t.t+s.t,midi:[176,11,Math.round(s.v*127)]})}return e.sort((t,s)=>t.t-s.t)}var Hc=n=>n===0?"as heard":`${n>0?"+":"\u2212"}${Math.abs(n).toFixed(2)}`;function Ja(n){let e=v=>document.getElementById(v),t=Lo({app:"fieldwork",idle:"Choose a study, then press play or touch a ribbon."}),s=t.shell;e("studySlot").className="fw-slot",e("studySlot").removeAttribute("id"),t.slot.append(document.querySelector(".fw-slot")),na(e("fieldwork"),{hear:"strip",probeRange:"strip",labBudget:"strip",labNote:!1,exNote:{format:v=>ze(v)},exVel:{format:v=>String(Math.round(v))},exTime:{format:v=>`${v.toFixed(2)} s`}});let r=v=>t.say(v),o=v=>{e("status").textContent=v,r(v)},a=null,l=null,i=null,d=[],h=[],u=null,p=null,m=null,c=null,g=null,y=!1,M=null,C=[],k=(v,w,z)=>n.save(v,w,z);async function A(){return a?(a.state==="suspended"&&await a.resume(),a):(a=new AudioContext,l||(l=await n.makeVoice(a),S()),a)}async function N(){return l?(a?.state==="suspended"&&await a.resume(),l):(n.voiceNeedsContext===!1?(l=await n.makeVoice(null),S()):await A(),l)}function S(){if(l){i&&l.post({study:i});for(let[v,w]of Object.entries(Ye()))w&&l.post({control:[v,w]});e("legato").checked&&l.post({legato:!0}),e("useShape").checked||l.post({useShape:!1})}}let B=v=>l?.post({midi:v});async function _(v){await N(),l.post({stop:!0}),l.post({schedule:qc(v)})}function F(){l?.post({stop:!0});try{M?.stop()}catch{}M=null,clearTimeout(ur),Hn(!1),$t.stop()}let q=()=>(i?.name??"study").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"study",V=()=>i?`${i.heard.notes} notes \xB7 ${ze(i.range.low)}\u2013${ze(i.range.high)}`:"";function te(){if(!i){t.setCurrent({label:"No study open",detail:"",changed:!1});return}t.setCurrent({label:i.name,detail:V(),changed:y})}function J(v=!0){y=v,te()}function U(v=null){if(s){t.setStatus({input:"Host MIDI",output:"Host audio"});return}let w=v??{sample:"Sample study",file:"Study file",audio:`Audio file${d.length===1?"":"s"}`,probe:"Probe recording",handoff:"From another piece"}[g]??"Computer keys";t.setStatus({input:c&&!v?`${w} \xB7 MIDI in`:w,output:"This browser"})}function Z(v,w,z){k(v,z,w)}t.setContinue([{label:"Play this study in Menagerie",note:"A copy opens there as a study sound; this study stays here",shellLabel:n.handoffs?"Keep this study for Menagerie":"Export this study for Menagerie\u2026",shellNote:n.handoffs?"Kept in the suite library; Menagerie offers it when it next opens":"Saves a study file to open in Menagerie",unavailable:()=>i?null:"Open or learn a study first",run:()=>yn("menagerie",{from:"fieldwork",kind:"fieldwork-study",name:i.name,detail:`${V()} \xB7 ${i.route==="open"?"open":"private"}`,filename:`${q()}.study.json`,mime:"application/json",text:JSON.stringify(Gn())},{saveFile:Z,library:n.handoffs??null})},{label:"Export the study",note:"A .study.json file, with its route",shellLabel:"Export the study\u2026",unavailable:()=>i?null:"Open or learn a study first",run:()=>kr()}]);function x(v,w,z){let O=C.find(j=>j.study===v);O||(O={id:`s${C.length+1}-${Date.now().toString(36)}`,study:v,label:w??v.name,kind:z},C.push(O)),T(O.id)}function T(v){let w=e("studyPick");w.replaceChildren(...C.map(z=>Object.assign(document.createElement("option"),{value:z.id,textContent:z.label}))),C.length||w.append(Object.assign(document.createElement("option"),{value:"",textContent:"None open"})),v&&(w.value=v),e("studyList").replaceChildren(...C.map(z=>{let O=document.createElement("li"),j=document.createElement("button"),X=document.createElement("span");return j.type="button",j.className="es-list-row",j.dataset.id=z.id,j.setAttribute("aria-current",String(z.id===w.value)),X.textContent=z.label,j.append(X),j.onclick=()=>{e("studyPick").value=z.id,e("studyPick").onchange()},O.append(j),O}))}e("studyPick").onchange=()=>{let v=C.find(w=>w.id===e("studyPick").value);!v||v.study===i||(i&&(i.controls=Ye()),F(),D(v.study,{kind:v.kind??"file"}),r(`Opened ${v.study.name}: ${V()}.`))},e("newStudy").onclick=()=>en("bring",!0),e("openStudyBtn").onclick=()=>e("studyFile").click(),e("studyFile").addEventListener("change",async v=>{let w=v.target.files[0];w&&L(w,await w.text()),v.target.value=""});async function L(v,w){let z=Ht(w);if(z==="fieldwork-study")try{let O=JSON.parse(w);return await H(O.envelope?O.payload:O)}catch(O){return r(`${v.name} didn't open: ${O.message}`),!1}return z==="menagerie-preset"?(t.confirm(`${v.name} is a Menagerie sound, not a study \xB7 nothing changed`,[{label:"Breed from it in the Sound lab",run:()=>{$t.receive(JSON.parse(w),{from:v.name})}}]),!1):(r(`${v.name} isn't a Fieldwork study (it reads as ${z==="unknown"?"something else":z}) \xB7 nothing changed.`),!1)}let I=e("drop");I.addEventListener("dragover",v=>{v.preventDefault(),I.classList.add("over")}),I.addEventListener("dragleave",()=>I.classList.remove("over")),I.addEventListener("drop",v=>{v.preventDefault(),I.classList.remove("over"),P([...v.dataTransfer.files])}),e("files").addEventListener("change",v=>P([...v.target.files]));function b(){let v=e("sourceUrl").value.trim()||null;return{licence:e("licence").value,source:{name:e("sourceName").value.trim()||null,url:v},instrument:e("instrument").value.trim()||null}}function f(){let v=b(),{route:w}=fn({kind:"audio",title:"a recording",licence:v.licence,source:v.source,about:{description:v.instrument??"a recording"}});E(e("declaredRoute"),w)}for(let v of["licence","sourceName","sourceUrl","instrument"])e(v).addEventListener("input",f),e(v).addEventListener("change",f);function E(v,w){v.textContent=w??"none",v.className=`route ${w??""}`.trim()}async function P(v){if(!v.length)return;let w=await A();o(`Listening to ${v.length} file${v.length===1?"":"s"}\u2026`),await new Promise(O=>setTimeout(O,20));let z=b();d=[],h=[],u=null,p=null;for(let O of v)try{let j=await O.arrayBuffer(),X=await w.decodeAudioData(j.slice(0)),re=R(X),Q={...no(O.name),...z.instrument?{instrument:z.instrument}:{},description:O.name},ee={kind:"audio",title:O.name,licence:z.licence,source:z.source,about:Q,bytes:O.size,mediaType:O.type||null,gathered:{by:"fieldwork page"}},{route:le,reasons:Ce}=fn(ee),Me=un({...ee,route:le,sha256:await W(j)});Ce.length&&(Me.about.privateBecause=Ce),h.push(Me),d.push(ln(re,X.sampleRate,{id:Me.id,title:O.name,licence:Me.licence,route:le,...Q}))}catch(j){o(`Couldn't read ${O.name}: ${j.message}`)}g="audio",K(v[0].name.replace(/\.[^.]+$/,""))}function R(v){let w=v.length,z=new Float32Array(w);for(let O=0;O<v.numberOfChannels;O++){let j=v.getChannelData(O);for(let X=0;X<w;X++)z[X]+=j[X]/v.numberOfChannels}return z}async function W(v){let w=await crypto.subtle.digest("SHA-256",v);return[...new Uint8Array(w)].map(z=>z.toString(16).padStart(2,"0")).join("")}function K(v){let w;try{w=mt(d,{name:v})}catch(j){o(j.message);return}let z=h.length>0&&h.every(j=>j.route==="open");w.route=z?"open":"private",w.licence=z?"CC0-1.0":"NOASSERTION",w.localOnly=!z,w.clair=cs(w),w.words=ls(w),w.ratings=[],m=d.find(j=>!j.meta.articulation||j.meta.articulation==="note")??d[0];let O=G(m);O.length&&(w.check=Zr(m.samples,as(w,O,{sampleRate:m.sampleRate,tail:.5}),m.sampleRate)),D(w,{kind:g,keepSources:!0}),J(!0),o(`Learned ${w.name} from ${w.heard.notes} note${w.heard.notes===1?"":"s"}. Teaching the shape model\u2026`),setTimeout(()=>{if(i===w)try{Gr(w,d),w.zones.length>=3&&(w.shape.fillIn=Ur(d,{epochs:20})),l?.post({study:w}),ye(),o(`Learned ${w.name} from ${w.heard.notes} note${w.heard.notes===1?"":"s"}, with a shape model.`)}catch(j){o(`Learned ${w.name}; no shape model (${j.message}).`)}},50)}let G=v=>v.notes.filter(w=>w.pitch!==null).map(w=>({t:w.t0,end:w.t1,n:w.pitch,vel:v.meta.velocity??100}));function D(v,{kind:w="file",keepSources:z=!1}={}){i=v,z||(d=[],h=[],u=null,m=null),i.ratings??=[],i.words??=ls(i),i.clair??=cs(i),g=w,Re=Math.max(0,i.zones.indexOf(ht(i))),tn(i.controls??{},{toVoice:!1}),l?.post({study:i});for(let[O,j]of Object.entries(Ye()))l?.post({control:[O,j]});x(i,w==="sample"?`${i.name} (sample)`:i.name,w),y=!1,ye()}async function H(v,{kind:w="file"}={}){return v?.format!=="fieldwork-study"?(r("That file isn't a Fieldwork study \xB7 nothing changed."),!1):(D(v,{kind:w}),n.voiceNeedsContext===!1&&await N(),r(`Opened ${i.name}: ${V()}. Press play, or touch a ribbon.`),!0)}async function Y(){let v=await H(await n.sampleStudy(),{kind:"sample"});return v&&tn({...i.controls??{},...jc},{toVoice:!0}),v}e("sample").onclick=()=>Y();let se=[],he=null;function me(){clearTimeout(he),he=null,e("startOver").textContent="Start over",e("startOver").classList.remove("armed")}e("startOver").onclick=()=>{if(!i){se=[],r("Nothing to clear: bring a sound to start.");return}if(!he){e("startOver").textContent="Press again to start over",e("startOver").classList.add("armed"),he=setTimeout(()=>{me(),r("Start over cancelled: nothing was cleared.")},Ya),r(`Press Start over again within ${Ya/1e3} seconds to clear ${i.name}${y?" and its changes not kept":""}.`);return}me();let v=i.name,w=y,z=C.findIndex(O=>O.study===i);z>=0&&C.splice(z,1),l?.post({stop:!0}),i=null,d=[],h=[],u=null,m=null,se=[],y=!1,T(),ye(),t.confirm(`Cleared ${v}${w?", with changes not kept":""} \xB7 bring a sound, or open the sample study, to start again`,[{label:"Open the sample study",run:()=>Y()}])},e("startOver").addEventListener("blur",()=>{he&&me()});function ye(){let v=!!i;if(e("saveStudy").disabled=!v,qn.update({unavailable:v?null:"Open a study first"}),e("heardAt").hidden=!v,xr.update({hidden:!v}),e("saveEntries").disabled=!h.length,te(),U(),$t.studyChanged(i),!v){e("studyName").textContent="No study open",e("summary").textContent="Open the sample study, open a study file, or bring a sound.",e("noSource").hidden=!0,e("sourceRouteWords").textContent="",pr(!1),E(e("sourceRoute"),null),e("sourceLine").textContent="",e("check").textContent="",e("credits").textContent="",E(e("route"),null),e("routeWhy").textContent="",e("travels").textContent="",e("words").replaceChildren(),e("explore").hidden=!0,e("rateClose").hidden=!0,e("saveProbe").hidden=!0;for(let Q of["rateClose","rateSound"])e(Q).querySelectorAll("button").forEach(ee=>ee.remove());return}e("studyName").textContent=i.name,e("summary").textContent=`Study \xB7 a ${i.kind} sound, learned from ${i.heard.notes} notes (${ze(i.range.low)} to ${ze(i.range.high)})`,Qa(),yr();let w=!!m;pr(w),e("noSource").hidden=w,e("rateClose").hidden=!w;let z=i.learnedFrom??[],O=[...new Set(z.map(Q=>Q.title??Q.id))];E(e("sourceRoute"),i.route==="open"?"open":"private"),e("sourceRouteWords").textContent=i.route==="open"?"May be shared.":"Stays on this computer.",e("sourceLine").textContent=w?`${d.length} recording${d.length===1?"":"s"} here`:O.length?`Learned from ${O.slice(0,2).join(", ")}${O.length>2?` and ${O.length-2} more`:""}`:"",e("credits").textContent=i.credits?.length?i.credits.join("; "):"",e("check").textContent=i.check?`${i.check.score}/100`:"",e("check").title=i.check?`Colour off by ${i.check.colour} dB on average, level by ${i.check.envelope} dB.`:"";let j=e("words");j.replaceChildren();for(let Q of i.words){let ee=document.createElement("p");ee.innerHTML='<b></b>: <span></span> <span></span><br><span class="try"></span>',ee.children[0].textContent=Q.about,ee.children[1].textContent=Q.heard,ee.children[2].textContent=Q.lesson,ee.querySelector(".try").textContent=`Try it: ${Q.tryIt}`,j.append(ee)}ei(),dr("rateClose","fit"),dr("rateSound","sound");let X=i.route==="open";E(e("route"),X?"open":"private");let re=h.flatMap(Q=>Q.about?.privateBecause??[]);e("routeWhy").textContent=X?"Every source is public domain or CC0, with its source named: what was learned may be shared.":re.length?`Because ${[...new Set(re)].slice(0,2).join("; ")}.`:"It stays on this computer.",e("travels").textContent=`What travels: the study (${i.zones?.length??0} zones${i.shape?", its shape model":""}, its words and Clair patch)${h.length?`; catalogue entries for ${h.length} recording${h.length===1?"":"s"}`:""}. Recordings stay where they are.`,e("saveProbe").hidden=!u}let Re=0;function Qa(){let v=i.zones,w=i.range.low-2,z=i.range.high+2,O=v.map(Q=>Q.levelDb??0),j=Math.min(...O),X=Math.max(...O);e("heardNotes").textContent=`${v.length} note${v.length===1?"":"s"}, ${ze(i.range.low)} to ${ze(i.range.high)}`,e("heardLow").textContent=ze(w),e("heardHigh").textContent=ze(z),e("heardLine").replaceChildren(...v.map(Q=>{let ee=document.createElement("i");return ee.style.left=`${((Q.pitch??Q.note)-w)/(z-w)*100}%`,ee}));let re=v.map((Q,ee)=>ee).sort((Q,ee)=>v[Q].note-v[ee].note);e("heardMap").replaceChildren(...re.map(Q=>{let ee=v[Q],le=document.createElement("button"),Ce=document.createElement("span"),Me=document.createElement("i");return le.type="button",le.className="fw-note",le.dataset.i=String(Q),Ce.textContent=ze(ee.note),Me.style.setProperty("--lv",`${Math.round(15+((ee.levelDb??0)-j)/Math.max(1,X-j)*85)}%`),le.setAttribute("aria-label",`${ze(ee.note)}${ee.levelDb===void 0?"":`, heard at ${Math.round(ee.levelDb)} dB`}`),le.append(Ce,Me),le.onclick=()=>cr(Q,!0),le})),cr(Re,!1)}function cr(v,w){Re=Math.max(0,Math.min(i.zones.length-1,v)),[...e("heardLine").children].forEach((z,O)=>z.classList.toggle("on",O===Re));for(let z of e("heardMap").children){let O=Number(z.dataset.i)===Re;z.setAttribute("aria-pressed",String(O)),z.tabIndex=O?0:-1}i.shape&&(e("exNote").value=String(i.zones[Re].note)),w&&(Xt(),F(),_([{t:.02,end:.9,n:i.zones[Re].note,vel:Math.round(i.zones[Re].velocity??90)}]))}e("heardMap").onkeydown=v=>{let w=[...e("heardMap").children],z=w.indexOf(document.activeElement),O={ArrowRight:z+1,ArrowDown:z+1,ArrowLeft:z-1,ArrowUp:z-1,Home:0,End:w.length-1}[v.key];if(z<0||O===void 0)return;v.preventDefault();let j=w[Math.max(0,Math.min(w.length-1,O))];j.focus(),j.click()};function ei(){let v=e("explore");if(v.hidden=!i.shape,i.shape){let w=e("exNote");w.min=String(i.range.low-12),w.max=String(i.range.high+12),w.value=String(i.zones[Re].note);let z=i.shape.fillIn;e("fillIn").textContent=z?.rows.length?`Tested on notes it never heard: the shape model's colour was ${z.model} dB off on average, the study's blend ${z.study} dB off.`:""}Xt()}for(let v of["exNote","exVel","exTime"])e(v).addEventListener("input",()=>Xt());e("useShape").addEventListener("change",async v=>{await N(),l.post({useShape:v.target.checked})});function Xt(){let v=e("harmonics"),w=null;try{w=v.getContext?.("2d")??null}catch{w=null}if(!i)return;let z=i.zones[Re]??ht(i),O=`Harmonics at ${ze(z.note)}, in dB.`;if(i.shape){let ie=Number(e("exNote").value),Pe=Number(e("exVel").value),dt=Number(e("exTime").value),sn=Ot(i.shape,{pitch:ie,velocity:Pe,t:dt,loudness:0}),Kn=Math.max(...sn.harm),Cr=ss(i,ie),hi=Math.max(...Cr);z={harm:Array.from(sn.harm,Tt=>Tt-Kn),attackDelta:Array.from(Cr,(Tt,pi)=>Tt-hi-(sn.harm[pi]-Kn)),noise:Array.from(sn.noise,Tt=>Tt-Kn),noiseAttack:new Array(ue.length).fill(-120)},O=`${ze(ie)}, velocity ${Math.round(Pe)}, ${dt.toFixed(2)} s in: the shape model (filled), the study's blend (outline).`}v.setAttribute("aria-label",`Harmonics and noise of ${i.name}: ${O}`),e("portrait").textContent=O;let j=v.clientWidth,X=v.clientHeight,re=globalThis.devicePixelRatio||1;if(!w||!j||!X)return;v.width=Math.round(j*re),v.height=Math.round(X*re),w.setTransform(re,0,0,re,0,0),w.clearRect(0,0,j,X);let Q=getComputedStyle(v),ee=ie=>Q.getPropertyValue(ie).trim(),le=ee("--es-fg-muted")||Q.color,Ce=ee("--es-ink-expr")||le,Me=ee("--es-ink-breath")||le,Oe=6,Je=-66,ae=ie=>X-20-(Math.max(Je,Math.min(Oe,ie))-Je)/(Oe-Je)*(X-40),Te=40,Ee=j*.72/Te;w.font=`500 11px ${ee("--es-font-mono")||"monospace"}`,w.fillStyle=le,w.fillText("harmonics",6,14);for(let ie=0;ie<Te;ie++){let Pe=z.harm[ie];Pe>-110&&(w.fillStyle=Ce,w.fillRect(6+ie*Ee,ae(Pe),Ee-2,X-20-ae(Pe)));let dt=Pe+(z.attackDelta[ie]??0);Pe>-110&&(w.strokeStyle=le,w.strokeRect(6+ie*Ee,ae(dt),Ee-2,1)),((ie+1)%(Ee<12?10:5)===0||ie===0)&&(w.fillStyle=le,w.fillText(String(ie+1),6+ie*Ee,X-6))}let zt=j*.76,Ne=ue.length,ft=j*.23/Ne,Ar=Math.ceil(34/ft);w.fillStyle=le,w.fillText("noise",zt,14);for(let ie=0;ie<Ne;ie++){let Pe=z.noise[ie],dt=z.noiseAttack[ie];Pe>-110&&(w.fillStyle=Me,w.fillRect(zt+ie*ft,ae(Pe),ft-2,X-20-ae(Pe))),dt>-110&&(w.strokeStyle=le,w.strokeRect(zt+ie*ft,ae(dt),ft-2,1)),ie%Ar===0&&ie+Ar<=Ne+1&&(w.fillStyle=le,w.fillText(ue[ie]>=1e3?`${ue[ie]/1e3}k`:String(ue[ie]),zt+ie*ft,X-6))}}globalThis.addEventListener?.("resize",()=>Xt());function dr(v,w){let z=e(v);z.querySelectorAll("button").forEach(j=>j.remove());let O=i.ratings.find(j=>j.on===w)?.value??0;for(let j=1;j<=5;j++){let X=document.createElement("button");X.className="es-btn es-small",X.textContent="\u2605".repeat(j),X.setAttribute("aria-label",`${j} of 5`),X.setAttribute("aria-pressed",String(j===O)),X.onclick=()=>{i.ratings=i.ratings.filter(re=>re.on!==w),i.ratings.push({on:w,value:j,by:"you",at:new Date().toISOString()}),h=h.map(re=>to(re,w==="fit"?"labels":"sound",j)),z.querySelectorAll("button").forEach((re,Q)=>re.setAttribute("aria-pressed",String(Q+1===j))),J(!0)},z.append(X)}}async function ti(v,w){let z=await A(),O=z.createBuffer(1,v.length,w);O.copyToChannel(v,0);try{M?.stop()}catch{}let j=z.createBufferSource();j.buffer=O,j.connect(z.destination),j.start(),M=j}let hr={phrase:"A phrase",demo:"Its articulations",clair:"As Clair",source:"The source",study:"The study on its notes"};function pr(v){let w=e("hear").value,z=Object.keys(hr).filter(O=>v||!["source","study"].includes(O));e("hear").replaceChildren(...z.map(O=>Object.assign(document.createElement("option"),{value:O,textContent:hr[O]}))),e("hear").value=z.includes(w)?w:"phrase",jn()}let ni={phrase:"A short phrase around the note it heard most.",demo:"Soft to loud, slurred, staccato, a swell, a long note.",clair:"The same articulations on Clair, with the patch this study suggests.",source:"The recording it was learned from.",study:"The study playing the source's own notes, to compare."};function jn(){e("hearWords").textContent=i?ni[e("hear").value]:""}e("hear").onchange=()=>{jn(),bt(st)&&Zt()};let ct="forward",st=wn(),ur=null,Et=0,qn=Bo(e("transport"),{direction:ct,state:st,loop:null,clock:null,label:"Hear the study",onDirection:v=>{ct=v,qn.update({direction:ct}),bt(st)&&Zt()},onToggle:()=>fr()});function Hn(v){bt(st)!==v&&(st=No(st,{type:"toggle"}),qn.update({state:st}))}function fr(){if(bt(st)){Et++,F(),r("Paused.");return}if(!i){r("Open a study first.");return}Zt()}jo(()=>fr());async function Zt(){let v=e("hear").value,w=++Et,z={forward:"",reverse:", turned around",pingpong:", there and back"}[ct];F(),Hn(!0);let O=0,j="";if(v==="phrase"||v==="demo"){let X=e("legato").checked&&i.kind==="sustained",re=Ka(v==="phrase"?Rc(i,{legato:X}):is(i),ct);O=Math.max(...re.map(Q=>Q.end))+.4,await _(re),j=v==="phrase"?`Playing a ${X?"slurred ":""}phrase on ${i.name}${z}.`:`Playing ${i.name}'s articulations: soft to loud, slurred, staccato, a swell, a long note${z}.`}else if(v==="clair"){let X=await A(),{playClair:re}=await Promise.resolve().then(()=>(Ga(),Ua));if(w!==Et)return;let Q=Ka(is(i),ct).map(({t:ee,end:le,n:Ce,vel:Me})=>({t:ee,end:le,n:Ce,vel:Me}));O=Math.max(...Q.map(ee=>ee.end))+.4,M=await re(X,Q,{patch:i.clair}),j=`Playing ${i.name}'s articulations on Clair${z}.`}else if(m){let X=v==="source"?m.samples:as(i,G(m),{sampleRate:m.sampleRate,controls:Ye()}),re=Bc(X,ct);O=re.length/m.sampleRate,await ti(re,m.sampleRate),j=v==="source"?`Playing the source${z}.`:`Playing the study on the source's notes${z}.`}w===Et&&(ur=setTimeout(()=>{w===Et&&(M=null,Hn(!1))},O*1e3),r(j))}e("noSourceDemo").onclick=()=>{i&&(e("hear").value="demo",jn(),Zt())};let mr=Object.fromEntries([["breath",{dimension:"breath"}],["expression",{dimension:"expression"}],["vibrato",{label:"Vibrato",cc:1}],["slide",{dimension:"slide"}],["bend",{dimension:"bend"}]].map(([v,w])=>{let z=document.createElement("div");return e("meters").append(z),[v,Ss(z,{...w,whenSent:!0})]})),gr={1:"vibrato",2:"breath",11:"expression",74:"slide"};function br([v,w,z]){if((v&240)===176&&gr[w])mr[gr[w]].update({value:z});else if((v&240)===224){let O=((z<<7|w)-8192)/8192*2;mr.bend.update({value:Math.abs(O)<.005?null:O})}}let Qt=v=>{let w=Math.max(0,Math.min(16383,Math.round(8192+v/2*8192))),z=[224,w&127,w>>7];B(z),br(z)},Be=new Map;async function si(v){if(i)if(v.type==="on"){let w=Math.round(v.pitch);if(Be.set(v.id,w),await N(),Be.get(v.id)!==w)return;Be.size===1&&Qt(v.pitch-w),B([144,w,100])}else if(v.type==="move"){let w=Be.get(v.id);if(w===void 0||!l)return;let z=v.pitch-w;if(Be.size===1&&Math.abs(z)<=2){Qt(z);return}let O=Math.round(v.pitch);if(O===w)return;Be.set(v.id,O),B([176,68,127]),Be.size===1&&Qt(v.pitch-O),B([144,O,100]),B([128,w,0]),B([176,68,e("legato").checked?127:0])}else{let w=Be.get(v.id);if(w===void 0)return;Be.delete(v.id),B([128,w,0]),Be.size||Qt(0)}}let _n=En("chromatic",0),Wc=Qo(e("playSet"),{label:"The ribbons hold",set:_n,title:"The notes the ribbons hold",hint:"A ribbon glides between them, and rests on each.",onChange:v=>{v.pcs.length&&(_n=v,yr())}}),vr=[80,40],xr=Yo(e("surface"),{ribbons:[],bend:0,label:"Play the study",onNote:si,onStability:(v,w)=>{vr[v]=w}});function yr(){let{low:v,high:w}=i.range,z=Math.max(v+Math.min(12,(w-v)/2),Math.min(w-Math.min(12,(w-v)/2),ht(i).note))|0,O=(j,X,re,Q)=>({name:X,tag:`${ze(re)} to ${ze(Q)}`,set:_n,low:re,high:Math.max(re+5,Q),stability:vr[j]});xr.update({label:`Play ${i.name}`,ribbons:[O(0,"Lower",Math.round(Math.max(v,z-12)),z),O(1,"Upper",z,Math.round(Math.min(Math.max(w,z+5),z+12)))]})}let Vn={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},Lt=0,Wn=new Set,ri=v=>v?.closest?.("input:not([type=range]):not([type=checkbox]):not([type=radio]), select, textarea");addEventListener("keydown",async v=>{if(!i||v.repeat||v.metaKey||v.ctrlKey||v.altKey||ri(v.target))return;let w=v.key.toLowerCase();if(w==="z"){Lt=Math.max(-36,Lt-12);return}if(w==="x"){Lt=Math.min(36,Lt+12);return}if(!(w in Vn))return;await N();let z=60+Lt+Vn[w];Wn.add(w+z),B([144,z,100])}),addEventListener("keyup",v=>{let w=v.key.toLowerCase();if(w in Vn)for(let z of[...Wn])z.startsWith(w)&&(Wn.delete(z),B([128,Number(z.slice(w.length)),0]))});let oi={brightness:["darker","brighter"],breath:["less noise","more noise"],attack:["shorter","longer"],release:["shorter","longer"],vibrato:["none","twice as deep"],stretch:["less","bell-like"]},ai={brightness:"slide",breath:"breath",attack:"pressure",release:"pressure",vibrato:"bend",stretch:"expr"};for(let[v,w]of Object.entries(hn)){let z=Object.assign(document.createElement("input"),{type:"range",min:"-1",max:"1",step:"0.01",value:"0",id:`ctl-${v}`,title:w.what});e("controls").append(z),z.oninput=async()=>{let O=Number(z.value);i&&(i.controls=Ye(),J(!0)),await N(),l.post({control:[v,O]})},Es(z,{label:w.label,default:0,bipolar:!0,format:Hc,hue:`var(--es-ink-${ai[v]})`,ends:oi[v],parse:O=>{let j=O.trim().toLowerCase();if(j==="as heard")return 0;let X=Number(j.replace("\u2212","-").replace(",","."));return j===""||!Number.isFinite(X)?null:X}})}let Ye=()=>Object.fromEntries(Object.keys(hn).map(v=>[v,Number(e(`ctl-${v}`)?.value??0)]));e("legato").onchange=async v=>{await N(),l.post({legato:v.target.checked})},e("midiAsk").onclick=async()=>{try{c=await navigator.requestMIDIAccess(),Un(e("midiOut"),[...c.outputs.values()].map(w=>[w.id,w.name])),Un(e("midiIn"),[["","All inputs"],...[...c.inputs.values()].map(w=>[w.id,w.name])]),ii()}catch{o("This browser didn't give access to MIDI. Brave and other Chromium browsers do.")}try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach(O=>O.stop());let z=(await navigator.mediaDevices.enumerateDevices()).filter(O=>O.kind==="audioinput");Un(e("audioIn"),z.map(O=>[O.deviceId,O.label||"Audio input"]))}catch{o("No access to an audio input, so a probe can't record.")}let v=!!(e("midiOut").options.length&&e("audioIn").options.length);e("probe").disabled=!v,e("inputCheck").disabled=!v,U()};function Un(v,w){v.replaceChildren(...w.map(([z,O])=>Object.assign(document.createElement("option"),{value:z,textContent:O}))),v.disabled=!w.length}function ii(){for(let v of c.inputs.values())v.onmidimessage=async w=>{let z=e("midiIn").value;z&&v.id!==z||i&&(w.data[0]&240)!==240&&(br(w.data),await N(),B(Array.from(w.data)))}}async function wr(v,w,z){let O=await A(),j=c.outputs.get(e("midiOut").value),X=e("audioIn").selectedOptions[0]?.textContent??"audio input";U(`Microphone \xB7 ${X}`);let re=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:e("audioIn").value},echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),Q=O.createMediaStreamSource(re),ee=new AudioWorkletNode(O,"fieldwork-recorder"),le=[];ee.port.onmessage=ae=>le.push(ae.data),Q.connect(ee),ee.port.postMessage({on:!0});let Ce=performance.now()+400;for(let ae of v){let Te=Ce+ae.t*1e3;j.send([144,ae.n,ae.vel],Te);for(let Ee of ae.press??[])j.send([176,11,Math.round(Ee.v*127)],Te+Ee.t*1e3);j.send([128,ae.n,0],Ce+ae.end*1e3),ae.press&&j.send([176,11,127],Ce+ae.end*1e3+50)}for(let ae=Math.ceil(w);ae>0;ae--)e("status").textContent=`${z}: ${ae} s left\u2026`,await new Promise(Te=>setTimeout(Te,1e3));ee.port.postMessage({on:!1}),re.getTracks().forEach(ae=>ae.stop()),Q.disconnect(),U();let Me=le.reduce((ae,Te)=>ae+Te.length,0),Oe=new Float32Array(Me),Je=0;for(let ae of le)Oe.set(ae,Je),Je+=ae.length;return{raw:Oe,sr:O.sampleRate}}let li=Ss(e("inputLevel"),{label:"Check note",min:-60,max:0,cc:null,value:null,format:v=>`${v.toFixed(0)} dB`});e("inputCheck").onclick=async()=>{let{raw:v}=await wr([{t:0,end:.8,n:60,vel:100}],1.6,"Checking the input"),w=0;for(let j of v)w=Math.max(w,Math.abs(j));let z=w>0?Math.max(-60,20*Math.log10(w)):-60;li.update({value:z});let O=w<.003?"Silent: check that the synth's sound reaches this input.":z>-1?`Peak ${z.toFixed(0)} dB: too hot, it may clip. Turn the synth or input down.`:z<-40?`Peak ${z.toFixed(0)} dB: very quiet. Turn the synth up if you can.`:`Peak ${z.toFixed(0)} dB: good. Ready to probe.`;e("inputLevelText").textContent=O,r(`Input check: ${O}`)},e("probe").onclick=async()=>{let[v,w,z]=e("probeRange").value.split(",").map(Number),O=Dr({low:v,high:w,step:z,velocities:[45,85,120]}),j=e("midiOut").selectedOptions[0].textContent;r(`Probing ${j}: about ${Math.ceil(O.seconds)} s.`);let{raw:X,sr:re}=await wr(O.notes,O.seconds+.6,`Probing ${j}`),ee=Math.round(.4*re),le=0;for(let Ne of X)le=Math.max(le,Math.abs(Ne));if(le<.003){o("The audio input stayed silent: check that the synth's sound reaches it.");return}for(let Ne=0;Ne<X.length;Ne++)if(Math.abs(X[Ne])>le*.05){ee=Ne;break}let Ce=ee-Math.round(O.notes[0].t*re),Me=X.subarray(Math.max(0,Ce));o("Listening to the probe\u2026"),await new Promise(Ne=>setTimeout(Ne,20));let Oe=b(),Je={kind:"probe",title:`${j}: probe`,licence:Oe.licence,source:{name:Oe.source.name??j,url:Oe.source.url},about:{synth:j,...Oe.instrument?{instrument:Oe.instrument}:{},plan:"probe plan (default)"},gathered:{by:"fieldwork page probe"}},{route:ae,reasons:Te}=fn(Je),Ee=un({...Je,route:ae});Te.length&&(Ee.about.privateBecause=Te),h=[Ee],d=Br(Me,re,O,{id:Ee.id,title:Ee.title,licence:Ee.licence,route:ae,synth:j,name:j}).sources,u=so(Me,re),p=O,g="probe",K(j)};let Gn=()=>({...i,controls:Ye()});function kr(){if(!i)return null;let v=`${q()}.study.json`;k(v,JSON.stringify(Gn(),null,1),"application/json"),J(!1);let w=`Exported ${i.name} as ${v} \xB7 route ${i.route==="open"?"open (CC0)":"private (stays on this computer)"}`;return t.confirm(w),{text:w}}e("saveStudy").onclick=()=>kr(),e("saveEntries").onclick=()=>{k(`${q()}.catalogue.jsonl`,h.map(v=>JSON.stringify(v)).join(`
`)+`
`,"application/x-ndjson"),t.confirm(`Exported ${h.length} catalogue entr${h.length===1?"y":"ies"} \xB7 ${q()}.catalogue.jsonl`)},e("saveProbe").onclick=()=>{u&&(k(`${q()}.probe.wav`,u,"audio/wav"),setTimeout(()=>k(`${q()}.probe.plan.json`,JSON.stringify(p),"application/json"),400))};let ci=[["heard","What it heard"],["bring","Bring a sound"],["lab","Sound lab"],["keep","Keep"]],Mr=Xo(e("tabs"),{label:"Work on the study",selected:"heard",tabs:ci.map(([v,w])=>({id:v,label:w,panel:e(`panel-${v}`)}))});function en(v,w=!1){Mr.update({selected:v}),w&&(Mr.el.querySelector("[aria-selected=true]")?.focus(),e("tabs").scrollIntoView?.({block:"start"}))}let $t=Wa({$:e,frame:t,shell:s,env:n.lab??{},audio:A,say:r,save:k,getStudy:()=>i,getControls:Ye,showLab:()=>en("lab"),applyControls(v,w){if(!i)return;let z=Ye(),O=j=>{tn(j,{toVoice:!0}),i.controls=Ye(),J(!0)};O(v),t.confirm(`Applied ${w}'s settings to ${i.name} \xB7 the ribbons and the phrase use them now`,[{label:"Undo",run:()=>{O(z),r(`Put back ${i.name}'s settings.`)}}])}});e("probeBox").hidden=!n.canProbe,e("midiInRow").hidden=!n.canProbe,n.openFiles&&(e("filesLabel").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>n.openFiles(v=>{se.push(v),P([...se])})),n.keepInLibrary&&(e("keepLibrary").hidden=!1,e("keepLibrary").onclick=async()=>{if(i)try{let v=await n.keepInLibrary(jr(Gn()));J(!1),t.confirm(`Kept ${i.name} in the suite library${v?` as ${v}`:""} \xB7 a study, route ${i.route==="open"?"open":"private"}`)}catch(v){r(`Couldn't keep it in the suite library: ${v.message}.`)}});function tn(v={},{toVoice:w=!0}={}){for(let z of Object.keys(hn)){let O=typeof v[z]=="number"?v[z]:0,j=e(`ctl-${z}`);j.value=String(O),w&&l?.post({control:[z,O]})}typeof v.legato=="boolean"&&(e("legato").checked=v.legato,w&&l?.post({legato:v.legato})),typeof v.useShape=="boolean"&&(e("useShape").checked=v.useShape,w&&l?.post({useShape:v.useShape}))}f(),T(),ye(),n.voiceNeedsContext===!1&&N();let nn=s?null:So("fieldwork"),di=(async()=>{nn&&await Sr(nn),!i&&n.autoSample!==!1&&!(nn&&nn.kind==="fieldwork-study")&&await Y()})();async function Sr(v){let w=await v.file.text();if(v.kind==="fieldwork-study"){let z=!1;try{let O=JSON.parse(w);z=await H(O.envelope?O.payload:O,{kind:"handoff"})}catch{z=!1}t.arrival(z?`From ${v.fromName}: ${v.name} \xB7 a study${v.detail?` \xB7 ${v.detail}`:""}`:`From ${v.fromName}: ${v.name} didn't read as a study \xB7 nothing changed`);return}if(v.kind==="menagerie-preset"){let z=null;try{z=JSON.parse(w)}catch{z=null}if(!z||Ht(w)!=="menagerie-preset"){t.arrival(`From ${v.fromName}: ${v.name} didn't read as a sound \xB7 nothing changed`);return}$t.receive(z,{from:v.fromName,arrival:!0});return}if(v.kind==="audio"){t.arrival(`From ${v.fromName}: ${v.name} \xB7 a recording`,[{label:"Learn a study from it",run:()=>{en("bring"),P([{name:v.filename,size:v.file.size,type:v.mime,arrayBuffer:()=>v.file.arrayBuffer()}])}}]);return}t.arrival(`From ${v.fromName}: ${v.name} (${v.kind}) \xB7 Fieldwork can't read that \xB7 nothing changed`)}return{openStudy:H,openSample:Y,setSettings:tn,ready:di,frame:t,lab:$t,openFile:L,checkArrivals:()=>Co("fieldwork",{library:n.handoffs??null,frame:t,take:v=>Sr(v)}),showTab:v=>en(v),study:()=>i,changed:()=>y}}var Xa="menagerie.kept";function _c(n){try{let e=JSON.parse(localStorage.getItem(Xa)??"[]");return e.unshift(n),localStorage.setItem(Xa,JSON.stringify(e.slice(0,200))),{ok:!0,where:"this browser's library (Menagerie's Yours)"}}catch(e){return{ok:!1,error:/quota/i.test(String(e))?"this browser's storage is full":e.message}}}var Vc=null,Za=n=>Vc??=n.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));Ja({async makeVoice(n){await Za(n);let e=new AudioWorkletNode(n,"fieldwork-voice",{outputChannelCount:[2]});return e.connect(n.destination),{post:t=>e.port.postMessage(t)}},async sampleStudy(){return(await fetch(new URL("../../packages/fieldwork/examples/vsco-solo-violin.study.json",import.meta.url))).json()},save(n,e,t){let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([e],{type:t})),s.download=n,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),1e3)},canProbe:!0,lab:{worker:()=>new Worker(new URL("./work.js",import.meta.url),{type:"module"}),async makeVoice(n){await Za(n);let e=new AudioWorkletNode(n,"fieldwork-lab-voice",{outputChannelCount:[2]});return e.connect(n.destination),{post:t=>e.port.postMessage(t)}},keepPreset:async n=>_c(n)}});
