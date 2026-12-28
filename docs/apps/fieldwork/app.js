var wo=Object.defineProperty;var wr=(n,e)=>()=>(n&&(e=n(n=0)),e);var ko=(n,e)=>{for(var t in e)wo(n,t,{get:e[t],enumerable:!0})};function eo(n,e=Be){let t={...e};for(let r of Object.keys(Be)){let s=n[r];typeof s=="number"&&Number.isFinite(s)&&(t[r]=Math.max(Zs[r][0],Math.min(Zs[r][1],s)))}return t}function Za(n){return 440*2**((n-69)/12)}function Oe(n){n=(n-Math.floor(n))*4096;let e=n|0;return Qt[e]+(n-e)*(Qt[e+1]-Qt[e])}function Xn(n=48){return{bend:0,range:n,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}async function tn(n,e={}){if(!n.audioWorklet)throw Error("AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.");if(!Jn.has(n)){let s=URL.createObjectURL(new Blob([Qs],{type:"text/javascript"}));Jn.set(n,n.audioWorklet.addModule(s).catch(()=>n.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(Qs))).finally(()=>URL.revokeObjectURL(s)))}await Jn.get(n);let t=new AudioWorkletNode(n,"clair-ep",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{voices:e.voices||32}}),r=s=>t.port.postMessage(s);return r(e),{node:t,set:r,midi:s=>r({midi:s}),schedule:(s,o=n.currentTime)=>r({events:s,at:o}),stop:()=>r({stop:!0}),dispose(){r({stop:!0,dispose:!0}),t.disconnect(),t.port.close()}}}var Be,st,Zs,Ie,Qt,Zn,en,Qs,Jn,Qn=wr(()=>{Be={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},st={Clearwater:{...Be},"Velvet Current":{...Be,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...Be,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...Be,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...Be,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...Be,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Zs={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};Ie=n=>Math.max(0,Math.min(1,n)),Qt=new Float32Array(4097);for(let n=0;n<=4096;n++)Qt[n]=Math.sin(n*Math.PI/2048);Zn=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},en=class{rate;p={...Be};voices;channels=Array.from({length:16},(e,t)=>Xn(t?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,t)=>Za(t));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,t=32){this.rate=e,this.voices=Array.from({length:t},()=>new Zn),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,t,r=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e+t>(e&&t?14:15))){this.lower=e,this.upper=t,this.memberRange=r,this.panic();for(let s=0;s<16;s++)this.channels[s]=Xn(this.zone(s)===s?2:r)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(t=>!Number.isFinite(t)||t<0||t>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let t of this.voices)if(t.live&&t.pedal){let r=this.frequency(t.ch,t.n);r&&t.baseHz&&(t.target*=r/t.baseHz),r&&(t.baseHz=r)}}frequency(e,t){return this.tuning[t+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,t,r,s,o=1){if(!this.frequency(e,t))return;let d;if(this.legato&&this.zone(e)!==e)for(let c of this.voices)c.live&&c.ch===e&&c.n!==t&&(c.down||!c.pedal&&this.frame-c.off<.032*this.rate&&c.gate>.3)&&(!d||c.start>d.start)&&(d=c);if(d){d.n=t,d.down=!0,d.off=-1,d.start=this.frame,d.pedal=!1,d.poly=-1,d.vel=r,d.glide=!0;return}let a=1/0;for(let c of this.voices){if(!c.live){d=c;break}let p=(c.down?4:c.pedal?2:0)+c.gate*(.1+c.e)*(.1+c.vel);p<a&&(a=p,d=c)}d&&(d.live&&(this.steal+=d.last),d.live=d.down=!0,d.pedal=d.glide=!1,d.ch=e,d.n=t,d.vel=r,d.poly=-1,d.start=this.frame,d.off=-1,d.a=d.m=d.h=d.b=d.attack=d.last=0,d.gate=d.e=d.t=d.hit=1,d.pan=s===void 0?Math.max(-.36,Math.min(.36,(t-60)*.009)):Math.max(-1,Math.min(1,s)),d.level=o,this.targets(d),d.hz=d.target)}targets(e){let t=this.channels[e.ch],r=this.zone(e.ch),s=this.channels[r],o=t!==s,i=this.frequency(e.ch,e.n);i&&(e.baseHz=i),i&&(e.target=Math.min(this.rate*.47,i*2**((t.bend*t.range+(o?s.bend*s.range:0))/12)));let d=t.y+(o?s.y:0),a=Ie((e.poly>=0?e.poly:t.z)+(o?s.z:0)),c=t.vol*t.exp*(o?s.vol*s.exp:1);e.attack||(e.y=d,e.z=a,e.v=c,e.gain=e.vel),e.toY=d,e.toZ=a,e.toV=c}off(e,t){this.targets(e),e.down=!1,e.lift=t,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,t,r){let s=e[0],o=s&15,i=s>>4,d=e[1]&127,a=e[2]&127,c=this.channels[o];if(i===9&&a)return this.on(o,d,a/127,t,r);if(i===8||i===9){let p;for(let m of this.voices)m.live&&m.down&&m.ch===o&&m.n===d&&(!p||p.start>m.start)&&(p=m);p&&this.off(p,i===8?a/127:.5)}else if(i===14)c.bend=((a<<7)+d-8192)/8192;else if(i===13)c.z=d/127;else if(i===10)for(let p of this.voices)p.live&&p.down&&p.n===d&&p.ch===o&&(p.poly=a/127);else if(i===11){if(d===74&&(c.y=(a-64)/64),d===2&&(this.breath=a/127),d===7&&(c.vol=a/127),d===11&&(c.exp=a/127),d===101&&(c.msb=a),d===100&&(c.lsb=a),(d===98||d===99)&&(c.msb=127),c.msb===0&&c.lsb===0&&(d===6&&(c.range=a),d===38&&(c.range=Math.floor(c.range)+a/100)),d===6&&!c.msb&&c.lsb===6&&a<=15){let p=m=>a===0?m:Math.max(0,Math.min(m,14-a));o===0&&this.zones(a,p(this.upper)),o===15&&this.zones(p(this.lower),a)}if(d===121&&(this.channels[o]=Xn(c.range),this.breath=-1),d===64&&(c.damper=a>=64),d===64||d===121||d===120||d===123)for(let p of this.voices)!p.live||o!==p.ch&&o!==this.zone(p.ch)||(d===120&&(p.live=p.down=p.pedal=!1),d===123&&p.down&&this.off(p,.5),p.pedal&&!this.channels[p.ch].damper&&!this.channels[this.zone(p.ch)].damper&&(p.pedal=!1))}}render(e,t,r=0,s=e.length){let o=this.rate,i=this.p,d=this.sm;e.fill(0,r,s),t.fill(0,r,s);let a=Math.max(0,this.breath),c=this.air,p=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let l of this.voices){if(!l.live)continue;let h=l.toY,y=l.toZ,L=l.toV;l.down&&(this.targets(l),h=l.toY,y=l.toZ,L=l.toV);let N=2**((l.n-60)/57)/o,w=Math.exp(-3*N/i.decay),C=Math.exp(-3*N/i.ring),z=Math.exp(-N/.033),T=Math.exp(-6*(.57+l.lift)/(o*i.release)),R=l.glide?p:d,H=c,D=this.breathActive;for(let B=r;B<s;B++){l.hz+=(l.target-l.hz)*R,l.y+=(h-l.y)*d,l.z+=(y-l.z)*d,l.v+=(L-l.v)*d,l.gain+=(l.vel-l.gain)*d,H+=(a-H)*d,D+=((this.breath<0?0:1)-D)*d;let j=l.hz/o,J=l.z*i.press,ne=l.y*i.slide,_=H*i.breath,Q=Ie(.78*J+.76*_),W=1-i.velocity*(1-l.gain),v=Ie(.47+.55*ne+.29*Q),k=Ie((.46/j-1.3)/(i.ratio+1)),A=i.body*(.2+.66*v+.7*W*(l.t+.48*l.hit)+.35*Q)*Ie((.47/j-1)/5),M=Oe(l.a+.159155*A*Oe(l.m)),b=Ie(.21+.78*v+.19*Q)*i.bell,S=k*b*(.25+(1.02*W+1.03*W*W)*l.t+.59*W*l.hit+1.15*Math.max(0,ne)+.86*Q),I=Oe(l.a+.159155*S*Oe(l.h)),U=Ie((.46/j-2)/5)*i.strike*l.hit*W*(.33*Oe(l.b)+.18*Oe(2*l.a)),ie=M*.56+I*.44+(.05+.19*v)*i.body*Oe(2*l.a)*Ie(.46/j-2),oe=Ie(i.sustain+.56*Q+.14*Math.max(ne,0)),O=l.e+(1-l.e)*oe;l.attack+=(1-l.attack)*this.fast,!l.down&&!l.pedal?l.gate*=T:l.gate+=(1-l.gate)*d;let q=.168*i.trim*l.level*Math.sqrt(W)*(.33+.67*W)*l.attack*l.gate*l.v,G=(1+.54*J)*(1+i.breath*(1.36*H-.86*D)),V=(ie*O+U)*q*G*Ie(.48/j-1);if(l.last=V,e[B]+=V*(1-l.pan),t[B]+=V*(1+l.pan),l.a+=j,l.a-=Math.floor(l.a),l.m+=j*2,l.m-=Math.floor(l.m),l.h+=j*(i.ratio+i.stretch*.071)+.47*i.stretch/o,l.h-=Math.floor(l.h),l.b+=j*(3.003+3.78*i.stretch),l.b-=Math.floor(l.b),l.e*=w,l.t*=C,l.hit*=z,l.gate<1e-4){l.live=!1;break}}Math.abs(l.target-l.hz)<.01&&(l.glide=!1)}let m=this.dl,u=this.dr,g=m.length;for(let l=r;l<s;l++){this.air+=(a-this.air)*d,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*d;let h=e[l]+this.steal,y=t[l]+this.steal;this.steal*=.94;let L=this.w,N=this.phase,w=L+g-o*(.012+.0024*Oe(N)),C=L+g-o*(.015+.0027*Oe(N+.31)),z=w|0,T=C|0,R=m[z%g]*(1-w+z)+m[(z+1)%g]*(w-z),H=u[T%g]*(1-C+T)+u[(T+1)%g]*(C-T);this.wetL+=.31*(u[(L+g-this.tap1)%g]-this.wetL),this.wetR+=.31*(m[(L+g-this.tap2)%g]-this.wetR),m[L]=h+.56*this.wetL,u[L]=y+.51*this.wetR;let D=i.tremolo*Oe(N*11);h=(h+i.shimmer*.57*R+i.space*.77*this.wetL)*(1+.44*D)*this.volume,y=(y+i.shimmer*.57*H+i.space*.77*this.wetR)*(1-.44*D)*this.volume,e[l]=h/Math.sqrt(1+h*h),t[l]=y/Math.sqrt(1+y*y),this.w=(L+1)%g,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=s-r}},Qs=`// SPDX-License-Identifier: CC0-1.0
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
`,Jn=new WeakMap});var to={};ko(to,{bank:()=>st,breathEvents:()=>nr,clairEvents:()=>tr,createClair:()=>tn,playClair:()=>ti,renderClair:()=>si,sounds:()=>oi});function tr(n){let e=[],t=[],r=0;for(let s of[...n].sort((o,i)=>o.t-i.t)){let o=Math.max(0,s.t),i=Math.max(o+.005,s.end),d=t.findIndex(h=>h<=o+1e-8);d<0&&(d=t.length),t[d]=i;let a=1+d%15,c=e[Math.floor(d/15)]??=[],p=ot(s.n,0,127),m=s.n-p+(s.cents??0)/100,u=(h,...y)=>c.push({time:h,data:y}),g=h=>{u(h,224+a,...ei(m+er(s.bend,h,0))),u(h,176+a,74,ot(er(s.slide,h,.5)*127,0,127)),u(h,208+a,ot(er(s.press,h,0)*127,0,127))};g(o),c.push({time:o,data:[144+a,p,ot(s.vel??96,1,127)],pan:s.pan,level:s.level??1});let l=new Set;for(let h of[s.bend,s.press,s.slide])for(let y of h||[])y.t>o&&y.t<i&&l.add(y.t);for(let h of[...l].sort((y,L)=>y-L))g(h);u(i,128+a,p,64),r=Math.max(r,i)}for(let s of e)s.sort((o,i)=>o.time-i.time);return{groups:e,duration:r}}function nr(n){return(n||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,ot(e.v,0,127)]}))}async function ti(n,e,{patch:t=st.Clearwater,when:r,breath:s,destination:o=n.destination,gain:i=1}={}){let{groups:d,duration:a}=tr(e),c=r??n.currentTime+.06,p=await Promise.all(d.map(()=>tn(n,{patch:t}))),m=n.createGain();m.gain.value=i,m.connect(o);let u=Math.max(c,n.currentTime+.005),g=nr(s);p.forEach((w,C)=>{w.node.connect(m),w.schedule([...d[C],...g].sort((z,T)=>z.time-T.time),u)});let l=!1,h=0,y,L=new Promise(w=>{y=w}),N=()=>{if(!l){l=!0,clearTimeout(h);for(let w of p)w.dispose();m.disconnect(),y()}};return h=setTimeout(N,(u-n.currentTime+a+(t.release??.4)+.4)*1e3),{stop:N,done:L,start:u}}async function ri(n,e,t,r,s){let o=new en(t,32);o.p=eo(e,o.p);let i=r.length,d=n.map(m=>({...m,frame:Math.round(m.time*t)})).sort((m,u)=>m.frame-u.frame),a=new Float32Array(128),c=new Float32Array(128),p=0;for(let m=0,u=0;m<i;m+=128,u++){let g=Math.min(128,i-m),l=m+g;a.fill(0),c.fill(0);let h=0;for(;p<d.length&&d[p].frame<l;){let y=d[p++],L=Math.max(0,y.frame-m);L>h&&o.render(a,c,h,L),o.midi(y.data,y.pan,y.level),h=L}h<g&&o.render(a,c,h,g);for(let y=0;y<g;y++)r[m+y]+=a[y],s[m+y]+=c[y];u%1500===1499&&await ni()}}async function si(n,{patch:e=st.Clearwater,sampleRate:t=44100,channels:r=1,tail:s=1.5,length:o,breath:i,gain:d=1,also:a}={}){let{groups:c,duration:p}=tr(n),m=o??p+s,u=Math.max(1,Math.ceil(t*m)),g=new Float32Array(u),l=new Float32Array(u),h=nr(i);for(let C of c)await ri([...C,...h],e,t,g,l);let y=new OfflineAudioContext(r,u,t),L=y.createBuffer(2,u,t);L.getChannelData(0).set(g),L.getChannelData(1).set(l);let N=y.createBufferSource();N.buffer=L;let w=y.createGain();return w.gain.value=d,N.connect(w),w.connect(y.destination),N.start(0),a&&await a(y,y.destination),y.startRendering()}var Qa,ot,ei,er,ni,oi,no=wr(()=>{Qn();Qn();Qa=48,ot=(n,e,t)=>Math.min(t,Math.max(e,Math.round(n))),ei=n=>{let e=ot(8192+8192*n/Qa,0,16383);return[e&127,e>>7]},er=(n,e,t)=>{if(!n||!n.length)return t;let r=n[0].v;for(let s of n){if(s.t>e+1e-9)break;r=s.v}return r};ni=()=>new Promise(n=>setTimeout(n,0));oi=Object.keys(st)});var ye=n=>69+12*Math.log2(n/440);function un(n,e){let t=n.length;for(let r=1,s=0;r<t;r++){let o=t>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let i=n[r];n[r]=n[s],n[s]=i,i=e[r],e[r]=e[s],e[s]=i}}for(let r=2;r<=t;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),i=Math.sin(s),d=r>>1;for(let a=0;a<t;a+=r){let c=1,p=0;for(let m=0;m<d;m++){let u=a+m,g=u+d,l=n[g]*c-e[g]*p,h=n[g]*p+e[g]*c;n[g]=n[u]-l,e[g]=e[u]-h,n[u]+=l,e[u]+=h;let y=c*o-p*i;p=c*i+p*o,c=y}}}}function kr(n,e){let t=n+e+1,r=1;for(;r<t+n;)r<<=1;let s=new Float64Array(r),o=new Float64Array(r),i=new Float64Array(r),d=new Float64Array(r),a=new Float64Array(t),c=new Float64Array(t+1),p=new Float64Array(e+1),m=new Float64Array(e+1);return{n:t,dn:m,d:p,run(u,g){for(let h=0;h<t;h++){let y=g+h;a[h]=y>=0&&y<u.length?u[y]:0}s.fill(0),o.fill(0),i.fill(0),d.fill(0);for(let h=0;h<n;h++)s[h]=a[h];for(let h=0;h<t;h++)i[h]=a[h];un(s,o),un(i,d);for(let h=0;h<r;h++){let y=s[h]*i[h]+o[h]*d[h],L=s[h]*d[h]-o[h]*i[h];s[h]=y,o[h]=-L}un(s,o);for(let h=0;h<t;h++)c[h+1]=c[h]+a[h]*a[h];p[0]=0,m[0]=1;let l=0;for(let h=1;h<=e;h++)p[h]=Math.max(0,c[n]+(c[n+h]-c[h])-2*s[h]/r),l+=p[h],m[h]=l>0?p[h]*h/l:1;return Math.sqrt(c[n]/n)}}}function Mr(n,e,t){let r=n-2*e+t;if(!(r>0))return{offset:0,value:e};let s=Math.max(-1,Math.min(1,.5*(n-t)/r));return{offset:s,value:e-.25*(n-t)*s}}var dt=new Map;function Mo(n,e){let t=`${n}:${e}`,r=dt.get(t);return r||(r=kr(n,e),dt.set(t,r),dt.size>16&&dt.delete(dt.keys().next().value)),r}function fn(n,e,t,r,{fMin:s=40,fMax:o=2e3,threshold:i=.15}={}){let d=t>>1,a=Math.min(d-1,Math.floor(r/s)),c=Math.max(2,Math.floor(r/o)),p=Mo(d,a);p.run(n,e);let m=p.dn,u=-1;for(let l=c;l<=a;l++)if(m[l]<i){for(;l+1<=a&&m[l+1]<m[l];)l++;u=l;break}if(u<0){let l=c;for(let h=c;h<=a;h++)m[h]<m[l]&&(l=h);return{f0:0,clarity:Math.max(0,1-m[l])}}let g=u>1&&u<a?u+Mr(m[u-1],m[u],m[u+1]).offset:u;return{f0:r/g,clarity:Math.max(0,1-m[u])}}var ge=n=>20*Math.log10(Math.max(n,1e-9));var Sr=new Map;function So(n){let e=Sr.get(n);if(!e){e=new Float32Array(n);for(let t=0;t<n;t++)e[t]=.5-.5*Math.cos(2*Math.PI*t/n);Sr.set(n,e)}return e}function Ao(n,e){let t=n.length;for(let r=1,s=0;r<t;r++){let o=t>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let i=n[r];n[r]=n[s],n[s]=i,i=e[r],e[r]=e[s],e[s]=i}}for(let r=2;r<=t;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),i=Math.sin(s);for(let d=0;d<t;d+=r){let a=1,c=0;for(let p=0;p<r/2;p++){let m=d+p,u=m+r/2,g=n[u]*a-e[u]*c,l=n[u]*c+e[u]*a;n[u]=n[m]-g,e[u]=e[m]-l,n[m]+=g,e[m]+=l;let h=a*o-c*i;c=a*i+c*o,a=h}}}}function Tt(n,e,t){let r=So(t),s=new Float64Array(t),o=new Float64Array(t),i=0;for(let a=0;a<t;a++){let c=e+a;s[a]=(c>=0&&c<n.length?n[c]:0)*r[a],i+=r[a]}Ao(s,o);let d=new Float32Array(t/2+1);for(let a=0;a<=t/2;a++)d[a]=2*Math.hypot(s[a],o[a])/i;return d}function ce(n){if(!n.length)return NaN;let e=[...n].sort((r,s)=>r-s),t=e.length>>1;return e.length&1?e[t]:(e[t-1]+e[t])/2}function _e(n,e){let t=n.length;if(t<2)return{slope:0,intercept:t?e[0]:0,r2:0};let r=0,s=0,o=0,i=0,d=0;for(let g=0;g<t;g++)r+=n[g],s+=e[g],o+=n[g]*n[g],i+=n[g]*e[g],d+=e[g]*e[g];let a=t*o-r*r;if(a===0)return{slope:0,intercept:s/t,r2:0};let c=(t*i-r*s)/a,p=(s-c*r)/t,m=t*d-s*s,u=m>0?(t*i-r*s)**2/(a*m):0;return{slope:c,intercept:p,r2:u}}function pt(n=1){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var pe=40,le=[125,250,500,1e3,2e3,4e3,8e3,16e3],Ar=n=>{let e=1;for(;e<n;)e<<=1;return e};function bn(n,e,{hopSeconds:t=.005,fMin:r=40,fMax:s=2200,inharmonicity:o=0}={}){let i=Math.max(16,Math.round(e*t)),d=Ar(e*.046),a=Ar(e*.085),c=[],p=0;for(let g=0;g<n.length;g++)p=Math.max(p,Math.abs(n[g]));for(let g=0;g<n.length;g+=i){let l=Math.round(e*.01),h=0,y=0;for(let w=Math.max(0,g-l);w<Math.min(n.length,g+l);w++)h+=n[w]*n[w],y++;let L=Math.sqrt(h/Math.max(1,y)),N=fn(n,g-d/2,d,e,{fMin:r,fMax:s});c.push({t:g/e,db:ge(L),f0:N.f0,clarity:N.clarity,harm:null,harmHz:null,noise:null,centroid:0})}let m=Math.max(...c.map(g=>g.db)),u=Math.max(m-50,-80);for(let g of c)g.voiced=g.f0>0&&g.clarity>.7&&g.db>u;Lo(c);for(let g=0;g<c.length;g++){let l=c[g],h=Tt(n,Math.round(l.t*e)-a/2,a);Object.assign(l,Co(h,e,a,l.voiced?l.f0:0,o))}return{sampleRate:e,hop:i,hopSeconds:i/e,frames:c,peakDb:ge(p),topDb:m,floorDb:u,seconds:n.length/e}}function Lo(n){let e=n.map(t=>t.voiced?t.f0:0);for(let t=0;t<n.length;t++){if(!n[t].voiced)continue;let r=[];for(let i=t-2;i<=t+2;i++)i>=0&&i<n.length&&e[i]>0&&r.push(e[i]);let s=ce(r),o=e[t];Math.abs(Math.log2(o/s)-1)<.05?o/=2:Math.abs(Math.log2(o/s)+1)<.05&&(o*=2),n[t].f0=Math.abs(ye(o)-ye(s))>.5?s:o}}function Co(n,e,t,r,s=0){let o=e/t,i=e/2,d=new Float32Array(pe).fill(-120),a=new Float32Array(pe),c=new Uint8Array(n.length);if(r>0)for(let g=1;g<=pe;g++){let l=g*r*Math.sqrt(1+s*g*g);if(l>Math.min(i*.95,18e3))break;let h=Math.min(.45*r,Math.max(2.5*o,.03*l)),y=Math.max(1,Math.floor((l-h)/o)),L=Math.min(n.length-2,Math.ceil((l+h)/o)),N=y;for(let H=y;H<=L;H++)n[H]>n[N]&&(N=H);let w=ge(n[N-1]),C=ge(n[N]),z=ge(n[N+1]),T=w-2*C+z,R=T!==0?Math.max(-.5,Math.min(.5,.5*(w-z)/T)):0;d[g-1]=C-.25*(w-z)*R,a[g-1]=(N+R)*o;for(let H=Math.max(0,N-3);H<=Math.min(n.length-1,N+3);H++)c[H]=1}let p=new Float32Array(le.length).fill(-120);le.forEach((g,l)=>{let h=Math.max(1,Math.floor(g/Math.SQRT2/o)),y=Math.min(n.length-1,Math.floor(g*Math.SQRT2/o));if(y<=h)return;let L=0,N=0;for(let C=h;C<=y;C++)c[C]||(L+=n[C]*n[C],N++);if(N===0)return;let w=y-h+1;p[l]=ge(Math.sqrt(L*w/N/3))});let m=0,u=0;for(let g=1;g<n.length;g++)m+=g*o*n[g],u+=n[g];return{harm:d,harmHz:a,noise:p,centroid:u>0?m/u:0}}function gn(n,{minSeconds:e=.06,splitCents:t=60,reattackDb:r=6}={}){let{frames:s,hopSeconds:o}=n,i=Math.max(3,Math.round(e/o)),d=Math.max(n.topDb-40,-70),a=[],c=0;for(;c<s.length;){if(s[c].db<=d){c++;continue}let p=c;for(;p<s.length&&s[p].db>d-6;)p++;let m=c,u=!1,g=Math.round(.02/o);for(let h=c+i;h<p-i;h++){let y=Lr(s,Math.max(m,h-3*g),h),L=Lr(s,h,Math.min(p,h+3*g)),N=y!==null&&L!==null&&Math.abs(L-y)*100>t&&Eo(s,h,g,L),C=s[h].db-Math.min(...s.slice(Math.max(m,h-g),h).map(z=>z.db))>r&&h-m>i*2;(N||C)&&(a.push(mn(s,m,h,u,o)),u=N&&!C,m=h,h+=i)}p-m>=i&&a.push(mn(s,m,p,u,o));let l=a.findIndex(h=>h.start===c);if(l>=0&&l+1<a.length&&a[l].t1-a[l].t0<.12&&a[l+1].legatoIn){let h=mn(s,c,a[l+1].end,!1,o);h.pitch=a[l+1].pitch,a.splice(l,2,h)}c=p}return a}function Lr(n,e,t){let r=[];for(let s=e;s<t;s++)n[s].voiced&&r.push(ye(n[s].f0));return r.length>=Math.max(2,(t-e)/3)?ce(r):null}function Eo(n,e,t,r){let s=0,o=0;for(let i=e;i<Math.min(n.length,e+2*t);i++)n[i].voiced&&(o++,Math.abs(ye(n[i].f0)-r)<.35&&s++);return o>0&&s/o>.7}function mn(n,e,t,r,s){let o=[],i=-120;for(let a=e;a<t;a++)n[a].voiced&&o.push(ye(n[a].f0)),i=Math.max(i,n[a].db);let d=o.length>=(t-e)*.3?ce(o):null;return{start:e,end:t,t0:n[e].t,t1:n[t-1].t+s,pitch:d,legatoIn:r,peakDb:i}}var $o="fieldwork-study",zo=1,To={ppp:16,pp:33,p:49,mp:64,mf:80,f:96,ff:112,fff:127};function No(n={}){if(typeof n.velocity=="number")return n.velocity;let e=String(n.dynamic??"").toLowerCase();return To[e]??null}function It(n,e,t={}){let r=bn(n,e,t.analysis??{}),s=gn(r),o=Io(r,s);return o>5e-5&&(r=bn(n,e,{...t.analysis??{},inharmonicity:o}),s=gn(r)),r.inharmonicity=o,{analysis:r,notes:s,meta:t,samples:n,sampleRate:e}}function Io(n,e){let t=[];for(let s of e){if(s.pitch===null)continue;let o=0,i=0;for(let d=s.start;d<s.end;d++){let a=n.frames[d];if(!a.voiced||!(a.harmHz[0]>0))continue;let c=a.harmHz[0],p=a.harm[0];for(let m=3;m<=pe;m++){let u=a.harmHz[m-1];if(!(u>0)||a.harm[m-1]<p-50)continue;let g=(u/(m*c))**2-1,l=m*m;Math.abs(g)>.3||(o+=l*g,i+=l*l)}}i>0&&t.push(o/i)}let r=t.length?ce(t):0;return r>1e-5?Math.min(r,.01):0}function vn(n,e=16){let t=[],r=[],s=Math.max(...n.slice(0,e));for(let o=1;o<=e;o++){let i=n[o-1];i<=s-70||(t.push(Math.log2(o)),r.push(i))}return t.length>=3?_e(t,r).slope:NaN}var Oo=n=>{let e=0;for(let t of n)t>-110&&(e+=(10**(t/20))**2/2);return ge(Math.sqrt(e))};function Po(n,e){let{frames:t,hopSeconds:r}=n,s=t.slice(e.start,e.end),o=s.map(O=>O.db),i=Math.max(...o),d=Math.max(2,Math.round(.02/r)),a=0;for(;a<o.length-1&&!(o[a]>=i-3&&o[Math.min(o.length-1,a+d)]-o[a]<1.5);)a++;let c=a;for(let O=a;O<Math.min(o.length,a+Math.round(.1/r));O++)o[O]>o[c]&&(c=O);let p=o[c],m=0;for(;m<c&&o[m]<p-30;)m++;let u=m;for(;u<c&&o[u]<p-1;)u++;let g=Math.max(.002,(u-m)*r),l=c+1,h=o.length-1,y=ce(o.slice(Math.floor(o.length*.5),Math.floor(o.length*.8)));for(;h>l&&o[h]<y-6;)h--;let L=[];for(let O=l;O<=h;O++)L.push(O);let N=_e(L.map(O=>O*r),L.map(O=>o[O])),w=L.length*r>.15&&N.slope<-6&&N.r2>.6,C,z,T=null;if(w)T=Math.min(30,-60/N.slope),C=T/6.9,z=0;else{let O=L.length?ce(L.map(G=>o[G])):p;z=Math.min(1,10**((O-p)/20));let q=l;for(;q<h&&o[q]>O+1;)q++;C=Math.max(.005,(q-c)*r)}let R=o.slice(h),H=.12;if(R.length>3){let O=_e(R.map((q,G)=>G*r),R);O.slope<-10&&(H=Math.min(4,Math.max(.01,-30/O.slope/2.3)))}let D=(O,q)=>s.slice(Math.max(0,O),Math.max(Math.max(0,O)+1,q)).filter(G=>G.voiced),B=D(l+Math.round((h-l)*.2),l+Math.round((h-l)*.7)),j=D(m,Math.max(u+1,m+Math.round(.03/r))),J=O=>{let q=new Float32Array(pe).fill(-120);if(!O.length)return q;for(let G=0;G<pe;G++)q[G]=ce(O.map(V=>V.harm[G]));return q},ne=O=>le.map((q,G)=>O.length?ce(O.map(V=>V.noise[G])):-120),_=J(B.length?B:s.filter(O=>O.voiced)),Q=J(j.length?j:B),W=Oo(_),v=O=>Array.from(O,q=>q>-110?q-W:-120),k=ne(B.length?B:s).map(O=>O-W),A=ne(s.slice(m,Math.max(u+1,m+2))).map(O=>O-W),M=null;if(w){M=[];for(let O=0;O<pe;O++){let q=[],G=[];for(let V of L){let de=s[V].harm[O];s[V].voiced&&de>-100&&(q.push(V*r),G.push(de))}M.push(q.length>4?Math.min(0,_e(q,G).slope):null)}}let b=e.pitch,S=s.map(O=>O.voiced&&b!==null?(ye(O.f0)-b)*100:null),I=Fo(S.slice(l,h),r),P=S.findIndex(O=>O!==null),U=0,ie=0;if(!e.legatoIn&&P>=0){U=ce(S.slice(P,P+3).filter(q=>q!==null));let O=P;for(;O<S.length&&(S[O]===null||Math.abs(S[O])>15);)O++;ie=(O-P)*r}let oe=[];for(let O of s){if(!O.voiced)continue;let q=vn(Array.from(O.harm));Number.isFinite(q)&&oe.push([O.db,q])}return{pitch:b,t0:e.t0,seconds:e.t1-e.t0,legatoIn:e.legatoIn,peakDb:p,envelope:{attack:g,decay:C,sustain:z,release:H,t60:T},kind:w?"struck":"sustained",harm:v(_),attackDelta:v(Q).map((O,q)=>O>-110&&_[q]>-110?O-(_[q]-W):0),noise:k,noiseAttack:A,harmDecay:M,vibrato:I,scoop:{cents:U||0,seconds:ie},tiltPairs:oe}}function Fo(n,e){let t=n.map(u=>u===null?0:u),r=t.length;if(r*e<.4)return{rate:0,depth:0,delay:0};let s=Math.max(3,Math.round(.3/e)),o=new Float64Array(r);for(let u=0;u<r;u++){let g=0,l=0;for(let h=Math.max(0,u-(s>>1));h<Math.min(r,u+(s>>1)+1);h++)g+=t[h],l++;o[u]=t[u]-g/l}let i=0,d=0;for(let u=1;u<r;u++)o[u-1]<0!=o[u]<0&&i++,d+=o[u]*o[u];let a=i/2/(r*e),c=Math.sqrt(2*d/r);if(a<3||a>9||c<6)return{rate:0,depth:0,delay:0};let p=Math.max(2,Math.round(.2/e)),m=0;for(let u=p;u<r;u++){let g=0;for(let l=u-p;l<u;l++)g+=o[l]*o[l];if(Math.sqrt(2*g/p)>c/2){m=(u-p)*e;break}}return{rate:a,depth:c,delay:m}}function Do(n,e,t){if(e.pitch===null||t.pitch===null)return null;let{frames:r,hopSeconds:s}=n,o=t.start,i=t.start;for(let d=t.start;d>e.start;d--){let a=r[d];if(a.voiced&&Math.abs(ye(a.f0)-e.pitch)<.2){o=d;break}}for(let d=t.start;d<t.end;d++){let a=r[d];if(a.voiced&&Math.abs(ye(a.f0)-t.pitch)<.2){i=d;break}}return Math.max(0,(i-o)*s)}var xn=n=>n.length?n.reduce((e,t)=>e+t,0)/n.length:NaN,Nt=n=>n[0].map((e,t)=>xn(n.map(r=>r[t]).filter(r=>r!==null&&r>-110))||-120);function Je(n,{name:e="Study"}={}){let t=[],r=[];for(let w of n){let C=typeof w.meta.note=="number"?w.meta.note:null,z=w.notes.filter(T=>T.pitch!==null&&T.t1-T.t0>=.1&&(C===null||Math.abs(T.pitch-C)<.8));for(let T=0;T<z.length;T++){let R=Po(w.analysis,z[T]);if(R.velocity=No(w.meta),R.articulation=w.meta.articulation??null,R.weight=jo(w.meta),t.push(R),z[T].legatoIn&&T>0){let H=Do(w.analysis,z[T-1],z[T]);H!==null&&r.push(H)}}}if(!t.length)throw new Error("no pitched notes long enough to learn from (at least 0.1 s each)");let s=Math.max(...t.map(w=>w.peakDb));for(let w of t)w.velocity===null&&(w.velocity=Math.max(20,Math.min(127,112+(w.peakDb-s)*2)));let o=new Map;for(let w of t){let C=Math.round(w.pitch);o.has(C)||o.set(C,[]),o.get(C).push(w)}let i=[...o.entries()].sort((w,C)=>w[0]-C[0]).map(([w,C])=>{let z=C.filter(D=>!D.legatoIn&&D.seconds>=.25&&D.articulation!=="swell"&&D.articulation!=="staccato"),T=z.length?z:C,R=D=>ce(T.map(B=>B.envelope[D])),H=T.map(D=>D.harmDecay).filter(Boolean);return{note:w,pitch:ce(T.map(D=>D.pitch)),notes:z.length,velocity:ce(T.map(D=>D.velocity)),levelDb:ce(T.map(D=>D.peakDb)),kind:T.filter(D=>D.kind==="struck").length*2>T.length?"struck":"sustained",envelope:{attack:R("attack"),decay:R("decay"),sustain:R("sustain"),release:R("release")},harm:ht(Nt(T.map(D=>D.harm)),1),attackDelta:ht(Nt(T.map(D=>D.attackDelta.map(B=>B===0?null:B))).map(D=>D===-120?0:D),1),noise:ht(Nt(T.map(D=>D.noise)),1),noiseAttack:ht(Nt(T.map(D=>D.noiseAttack)),1),harmDecay:H.length?ht(H[0].map((D,B)=>xn(H.map(j=>j[B]).filter(j=>j!==null))||0),2):null}}),d=t.flatMap(w=>w.tiltPairs),a=_e(d.map(w=>w[0]),d.map(w=>w[1])),c=t.map(w=>w.vibrato).filter(w=>w.rate>0),p=t.filter(w=>!w.legatoIn).map(w=>w.scoop),m=t.map(w=>w.velocity),u=t.map(w=>w.peakDb),g=_e(m,u),l=_e(m,t.map(w=>Math.log(w.envelope.attack))),h=ce(n.map(w=>w.analysis.inharmonicity??0)),y=t.filter(w=>!w.legatoIn&&w.seconds>=.4&&w.articulation!=="swell"),L=(y.length?y:t).filter(w=>w.kind==="struck").length/(y.length||t.length);return{format:$o,formatVersion:zo,name:e,kind:L>.5?"struck":"sustained",range:{low:i[0].note,high:i[i.length-1].note},heard:{notes:t.length,sources:n.length,seconds:Ce(Ro(n.map(w=>w.analysis.seconds)))},zones:i,brightness:{perDb:Number.isFinite(a.slope)&&d.length>20&&a.r2>.05?Ce(a.slope*100)/100:0,fit:Ce(a.r2*100)/100},inharmonicity:h,vibrato:c.length?{rate:Ce(ce(c.map(w=>w.rate))),depth:Ce(ce(c.map(w=>w.depth))),delay:Ce(ce(c.map(w=>w.delay))*100)/100}:{rate:0,depth:0,delay:0},scoop:p.length?{cents:Ce(ce(p.map(w=>w.cents))),seconds:Ce(ce(p.map(w=>w.seconds))*1e3)/1e3}:{cents:0,seconds:0},glide:r.length?Ce(ce(r)*1e3)/1e3:.06,dynamics:{dbPerVelocity:g.r2>.3&&g.slope>0?Ce(g.slope*1e3)/1e3:.3,attackPerVelocity:l.r2>.3?Math.round(l.slope*1e4)/1e4:0},controls:{brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},learnedFrom:n.map(w=>({id:w.meta.id??null,title:w.meta.title??null,licence:w.meta.licence??null,route:w.meta.route??null})),credits:[...new Set(n.map(w=>[w.meta.sourceName,w.meta.credit].filter(Boolean).join(": ")).filter(Boolean))]}}function jo(n={}){let e=(n.ratings??[]).filter(t=>t.on==="sound"||t.on==="overall");return e.length?xn(e.map(t=>t.value))/3:1}var Ro=n=>n.reduce((e,t)=>e+t,0),Ce=n=>Math.round(n*10)/10,ht=(n,e)=>n.map(t=>Math.round(t*10**e)/10**e);function Ot(n,e){let t=n.zones;if(e<=t[0].pitch)return[[t[0],1]];if(e>=t[t.length-1].pitch)return[[t[t.length-1],1]];let r=0;for(;t[r+1].pitch<e;)r++;let s=(e-t[r].pitch)/(t[r+1].pitch-t[r].pitch);return[[t[r],1-s],[t[r+1],s]]}function Ke(n){let e=n.zones,t=(e.length-1)/2,r=0;for(let s=1;s<e.length;s++)(e[s].notes>e[r].notes||e[s].notes===e[r].notes&&Math.abs(s-t)<Math.abs(r-t))&&(r=s);return e[r]}function Cr(n,e=7){let t=pt(e),r=[];for(let s=0;s+1<n.length;s++){let o=n[s],i=n[s+1],d=Math.sqrt(1/o),a=new Float64Array(o*i),c=new Float64Array(i);for(let p=0;p<a.length;p++)a[p]=(t()*2-1)*d*1.7;r.push({nIn:o,nOut:i,w:a,b:c})}return{sizes:[...n],layers:r}}function yn(n,e,t=null){let r=Float64Array.from(e);return t&&t.push(r),n.layers.forEach((s,o)=>{let i=new Float64Array(s.nOut);for(let d=0;d<s.nOut;d++){let a=s.b[d],c=d*s.nIn;for(let p=0;p<s.nIn;p++)a+=s.w[c+p]*r[p];i[d]=o<n.layers.length-1?Math.tanh(a):a}r=i,t&&t.push(r)}),r}function Er(n,e,{epochs:t=30,batch:r=64,rate:s=.003,seed:o=11,onEpoch:i=null}={}){let d=pt(o),a=n.layers.map(L=>({w:new Float64Array(L.w.length),b:new Float64Array(L.b.length)})),c=n.layers.map(L=>({w:new Float64Array(L.w.length),b:new Float64Array(L.b.length)})),p=n.layers.map(L=>({w:new Float64Array(L.w.length),b:new Float64Array(L.b.length)})),m=e.map((L,N)=>N),u=[],g=0,l=.9,h=.999,y=1e-8;for(let L=0;L<t;L++){for(let C=m.length-1;C>0;C--){let z=Math.floor(d()*(C+1));[m[C],m[z]]=[m[z],m[C]]}let N=0,w=0;for(let C=0;C<m.length;C+=r){for(let D of p)D.w.fill(0),D.b.fill(0);let z=Math.min(m.length,C+r),T=0;for(let D=C;D<z;D++){let B=e[m[D]],j=[],J=yn(n,B.x,j),ne=B.weight??1,_=new Float64Array(J.length);for(let Q=0;Q<J.length;Q++){if(B.mask&&!B.mask[Q])continue;let W=J[Q]-B.y[Q];_[Q]=2*W*ne,N+=W*W*ne,w++}T++;for(let Q=n.layers.length-1;Q>=0;Q--){let W=n.layers[Q],v=j[Q],k=p[Q],A=Q>0?new Float64Array(W.nIn):null;for(let M=0;M<W.nOut;M++){let b=_[M];if(b===0)continue;k.b[M]+=b;let S=M*W.nIn;for(let I=0;I<W.nIn;I++)k.w[S+I]+=b*v[I],A&&(A[I]+=b*W.w[S+I])}if(A){let M=j[Q];for(let b=0;b<A.length;b++)A[b]*=1-M[b]*M[b];_=A}}}g++;let R=1-l**g,H=1-h**g;n.layers.forEach((D,B)=>{for(let j of["w","b"]){let J=D[j],ne=a[B][j],_=c[B][j],Q=p[B][j];for(let W=0;W<J.length;W++){let v=Q[W]/T;ne[W]=l*ne[W]+(1-l)*v,_[W]=h*_[W]+(1-h)*v*v,J[W]-=s*(ne[W]/R)/(Math.sqrt(_[W]/H)+y)}}})}u.push(w?N/w:0),i?.(L,u[L])}return u}function $r(n){let e=t=>Number(t.toPrecision(5));return{sizes:n.sizes,layers:n.layers.map(t=>({w:Array.from(t.w,e),b:Array.from(t.b,e)}))}}function zr(n){return{sizes:n.sizes,layers:n.layers.map((e,t)=>({nIn:n.sizes[t],nOut:n.sizes[t+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}var Tr=n=>n.layers.reduce((e,t)=>e+t.w.length+t.b.length,0);function Nr({low:n=36,high:e=84,step:t=12,velocities:r=[40,80,120],held:s=1.2,gap:o=.6,legato:i=!0,swell:d=!0}={}){let a=[],c=[],p=.2;for(let g=n;g<=e;g+=t)for(let l of r)a.push({t:p,end:p+s,n:g,vel:l}),c.push({label:`note ${g} at velocity ${l}`,kind:"note",n:g,vel:l,t0:p,t1:p+s+o}),p+=s+o;let m=Math.round((n+e)/2/12)*12,u=p;for(let g=0;g<4;g++)a.push({t:p,end:p+.12,n:m+[0,4,7,12][g],vel:96}),p+=.3;if(c.push({label:"staccato",kind:"staccato",t0:u,t1:p+o}),p+=o,i){let g=p,l=[m,m+2,m+4,m+7,m+4,m];l.forEach((h,y)=>{a.push({t:p,end:p+.5+(y<l.length-1?.08:0),n:h,vel:90}),p+=.5}),c.push({label:"legato line",kind:"legato",t0:g,t1:p+o}),p+=.4+o}if(d){let g=[];for(let l=0;l<=20;l++)g.push({t:l*.15,v:.15+.85*Math.sin(Math.PI*l/20)});a.push({t:p,end:p+3,n:m,vel:90,press:g}),c.push({label:"swell",kind:"swell",n:m,t0:p,t1:p+3+o}),p+=3+o}return{notes:a,passages:c,seconds:p+1}}function Ir(n,e,t){return t.map(r=>({passage:r,samples:n.slice(Math.round(r.t0*e),Math.min(n.length,Math.round(r.t1*e)))}))}function Or(n,e,t,r={}){let s=[];for(let{passage:o,samples:i}of Ir(n,e,t.passages)){if(i.length<e*.1)continue;let d={...r,articulation:o.kind};o.kind==="note"&&(d.note=o.n,d.velocity=o.vel),o.kind==="swell"&&(d.note=o.n),s.push(It(i,e,d))}return{study:Je(s,{name:r.name??r.title??"Study"}),sources:s}}var Ze=(n,e=1)=>Math.round(n*10**e)/10**e;function wn(n,{item:e=null,hz:t=100}={}){let{analysis:r,notes:s,meta:o}=n,i=Math.max(1,Math.round(1/t/r.hopSeconds)),d=[];for(let a of s){if(a.pitch===null||a.t1-a.t0<.1||typeof o.note=="number"&&Math.abs(a.pitch-o.note)>.8)continue;let c=[],p=[],m=[],u=[];for(let g=a.start;g<a.end;g+=i){let l=r.frames[g];c.push(l.voiced?Ze(ye(l.f0),2):null),p.push(Ze(l.db)),m.push(Array.from(l.harm,h=>h>-110?Ze(h-l.db):null)),u.push(Array.from(l.noise,h=>h>-110?Ze(h-l.db):null))}d.push({format:"fieldwork-note-features",formatVersion:1,item:e?{id:e.id,title:e.title,licence:e.licence,route:e.route,weight:o.weight??1}:null,about:{instrument:o.instrument??null,synth:o.synth??null,patch:o.patch??null,articulation:o.articulation??null},control:{pitch:Ze(a.pitch,2),velocity:o.velocity??null,legatoIn:a.legatoIn,seconds:Ze(a.t1-a.t0,3)},frames:{hz:1/(i*r.hopSeconds),f0:c,level:p,harm:m,noise:u,harmonics:pe,bands:le}})}return d}function Pr(n,{id:e=globalThis.crypto?.randomUUID?.()??`study-${Date.now()}`,savedAt:t=new Date().toISOString()}={}){let r=n.route==="open";return{envelope:"enkerli-library-item",envelopeVersion:1,id:e,kind:"patch",format:"fieldwork-study",formatVersion:n.formatVersion??1,title:n.name,creator:"fieldwork",app:"fieldwork",savedAt:t,provenance:{generator:{app:"fieldwork",version:"0.1"},sources:(n.learnedFrom??[]).map(s=>({name:s.title??s.id??"recording",licenseClaim:s.licence??"NOASSERTION",licenseStatus:r?"verified":"unverified",...s.id?{licenseEvidence:`Fieldwork catalogue entry ${s.id}`}:{}})),license:r?"CC0-1.0":"NOASSERTION"},facets:{sound:n.kind,low:n.range.low,high:n.range.high,notes:n.heard.notes,route:n.route??"private",...n.check?{check:n.check.score}:{},...r?{}:{localOnly:!0}},tags:["fieldwork","study",n.route??"private"],payload:n}}var Bo="fieldwork-shape-model",Fr=["pitch","velocity","time","loudness","slurred"],kn=pe+le.length,De=30;function Rr({pitch:n,velocity:e=90,t=.3,loudness:r=0,slurred:s=!1}){return[(n-60)/24,(e-64)/64,Math.log2(Math.max(0,t)+.01)/6,Math.max(-60,Math.min(6,r))/30,s?1:0]}function qo(n,{every:e=3,limit:t=8e3}={}){let r=[];for(let s of n){let{level:o,harm:i,noise:d,hz:a}=s.frames,c=Math.max(...o),p=s.control.velocity??90,m=s.item?.weight??1;for(let u=0;u<o.length;u+=e){if(o[u]<c-45)continue;let g=new Float64Array(kn),l=new Uint8Array(kn),h=0;for(let y=0;y<pe;y++){let L=i[u][y];L!==null&&L>-90&&(g[y]=L/De,l[y]=1,h++)}for(let y=0;y<le.length;y++){let L=d[u][y];L!==null&&L>-90&&(g[pe+y]=L/De,l[pe+y]=1)}h<2||r.push({x:Rr({pitch:s.control.pitch,velocity:p,t:u/a,loudness:o[u]-c,slurred:s.control.legatoIn}),y:g,mask:l,weight:m,key:Math.round(s.control.pitch)})}}if(r.length>t){let s=r.length/t;return Array.from({length:t},(o,i)=>r[Math.floor(i*s)])}return r}function Br(n,{hidden:e=40,epochs:t=40,seed:r=7,about:s={}}={}){let o=qo(n);if(o.length<50)throw new Error("too few frames to train a shape model (at least 50 needed)");let i=Cr([Fr.length,e,e,kn],r),d=Er(i,o,{epochs:t,rate:.004,seed:r+4}),a=[...new Set(o.map(c=>c.key))].sort((c,p)=>c-p);return{format:Bo,formatVersion:1,inputs:Fr,outputs:{harmonics:pe,bands:le.length,unitDb:De},net:$r(i),trainedOn:{notes:n.length,frames:o.length,keys:a,parameters:Tr(i),...s},loss:{first:ut(d[0]*De*De),last:ut(d[d.length-1]*De*De),unit:"mean squared dB"}}}var ut=n=>Math.round(n*10)/10,Dr=new WeakMap;function ft(n,e){let t=Dr.get(n);t||(t=zr(n.net),Dr.set(n,t));let r=yn(t,Rr(e)),s=new Float64Array(pe),o=new Float64Array(le.length);for(let i=0;i<pe;i++)s[i]=r[i]*De;for(let i=0;i<le.length;i++)o[i]=r[pe+i]*De;return{harm:s,noise:o}}function qr(n,{epochs:e=30}={}){let t=n.flatMap(a=>wn(a).map(c=>({...c,source:a}))),s=[...new Set(t.filter(a=>!a.control.legatoIn&&a.control.seconds>=.25).map(a=>Math.round(a.control.pitch)))].sort((a,c)=>a-c).slice(1,-1),o=[];for(let a of s){let c=t.filter(y=>Math.round(y.control.pitch)!==a),p=t.filter(y=>Math.round(y.control.pitch)===a&&!y.control.legatoIn&&y.control.seconds>=.25);if(!p.length)continue;let m=Br(c,{epochs:e}),u=Je(n.map(y=>({...y,notes:y.notes.filter(L=>L.pitch===null||Math.round(L.pitch)!==a)})).filter(y=>y.notes.some(L=>L.pitch!==null)),{name:"held out"}),g=0,l=0,h=0;for(let y of p){let{level:L,harm:N,hz:w}=y.frames,C=Math.max(...L);for(let z=0;z<L.length;z+=2){if(L[z]<C-20)continue;let T=N[z],R=ft(m,{pitch:y.control.pitch,velocity:y.control.velocity??90,t:z/w,loudness:L[z]-C,slurred:!1}).harm,H=Mn(u,y.control.pitch),D=jr(T,R),B=jr(T,H);D===null||B===null||(g+=D,l+=B,h++)}}h&&o.push({hidden:a,frames:h,model:ut(g/h),study:ut(l/h)})}let i=o.reduce((a,c)=>a+c.frames,0),d=a=>i?ut(o.reduce((c,p)=>c+p[a]*p.frames,0)/i):null;return{rows:o,model:d("model"),study:d("study")}}function Mn(n,e){let t=new Float64Array(pe);for(let[r,s]of Ot(n,e))for(let o=0;o<pe;o++)t[o]+=s*(r.harm[o]>-110?r.harm[o]:-120);return t}function jr(n,e){let t=-1/0;for(let o of n)o!==null&&o>t&&(t=o);let r=[];for(let o=0;o<Math.min(n.length,24);o++)n[o]!==null&&n[o]>t-50&&r.push(o);if(r.length<3)return null;let s=r.reduce((o,i)=>o+(n[i]-Math.max(-120,e[i])),0)/r.length;return r.reduce((o,i)=>o+Math.abs(n[i]-Math.max(-120,e[i])-s),0)/r.length}function _r(n,e,t={}){let r=e.flatMap(s=>wn(s,{item:s.meta?.id?{id:s.meta.id,title:s.meta.title,licence:s.meta.licence,route:s.meta.route,weight:s.meta.weight??1}:null}));return n.shape=Br(r,t),n}var mt=64,Ee=40,Hr=n=>Math.exp(n*.11512925464970229),Ur=n=>440*Math.pow(2,(n-69)/12),Ft={brightness:{label:"Brightness",what:"tilts the harmonics: up to 6 dB per octave brighter or darker"},breath:{label:"Breath",what:"the noise under the harmonics, up to 18 dB more or less"},attack:{label:"Attack",what:"the attack time, up to four times longer or shorter"},release:{label:"Release",what:"the release time, up to four times longer or shorter"},vibrato:{label:"Vibrato",what:"none at \u22121, the learned vibrato at 0, twice as deep at 1"},stretch:{label:"Stretch",what:"stretches the harmonics apart, as a stiffer string does (bell-like at 1)"}},An=class{constructor(e,t){this.g=Math.tan(Math.PI*Math.min(t,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let t=this.a1*(this.s1+this.g*(e-this.s2)),r=this.s2+this.g*t;return this.s1=2*t-this.s1,this.s2=2*r-this.s2,t*this.k*2}},Pt=class{constructor(e,t){this.sr=e,this.active=!1,this.rand=pt(t),this.re=new Float64Array(Ee),this.im=new Float64Array(Ee),this.amp=new Float64Array(Ee),this.target=new Float64Array(Ee),this.bands=le.map(r=>new An(e,r)),this.bandAmp=new Float64Array(le.length),this.bandTarget=new Float64Array(le.length),this.harmDb=new Float64Array(Ee)}},Ln=class{constructor(e,{voices:t=8,study:r=null}={}){this.sr=e,this.voices=Array.from({length:t},(i,d)=>new Pt(e,101+d)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let s=new Pt(e,7),o=Math.round(e*.5);this.bandNorm=s.bands.map((i,d)=>{if(le[d]>e*.45)return 0;let a=0;for(let c=0;c<o;c++){let p=i.tick(s.rand()*2-1);c>2e3&&(a+=p*p)}return 1/Math.sqrt(a/(o-2e3))}),r&&this.load(r)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,t){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,t)))}midi(e){let t=e[0]&240,r=e[1]??0,s=e[2]??0;t===144&&s>0?this.noteOn(r,s):t===128||t===144&&s===0?this.noteOff(r):t===176?r===1?this.mod=s/127:r===2||r===11?this.expression=s/127:r===74?this.controls.brightness=(s-64)/63:r===68?this.legato=s>=64:(r===120||r===123)&&this.allOff(r===120):t===224&&(this.bend=((s<<7|r)-8192)/8192*2)}noteOn(e,t=100){if(!this.study)return;let r=this.study;if(this.legato&&this.held.length){let o=this.voices.find(i=>i.active&&!i.released&&i.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let s=this.voices.find(o=>!o.active)??this.voices.reduce((o,i)=>o.level<i.level?o:i);s.active=!0,s.released=!1,s.note=e,s.pitch=e,s.from=e,s.glideT=1e9,s.vel=t,s.t=0,s.relT=0,s.relLevel=1,s.level=0,s.blip=1e9,s.vibPhase=0,s.slurred=!1,s.env=0,s.scoop=r.scoop?.cents??0;for(let o=0;o<Ee;o++)s.re[o]=1,s.im[o]=0,s.amp[o]=0;s.bandAmp.fill(0);for(let o of s.bands)o.s1=0,o.s2=0}noteOff(e){let t=this.held.lastIndexOf(e);if(t>=0&&this.held.splice(t,1),this.legato&&this.held.length){let r=this.voices.find(s=>s.active&&!s.released&&s.note===e);if(r){r.note=this.held[this.held.length-1],r.from=r.pitch,r.glideT=0;return}}for(let r of this.voices)r.active&&!r.released&&r.note===e&&(r.released=!0,r.relT=0,r.relLevel=r.env??1)}allOff(e=!1){this.held=[];for(let t of this.voices)e?t.active=!1:t.active&&(t.released=!0,t.relT=0,t.relLevel=t.env??1)}render(e,t=0,r=e.length){for(let s=t;s<r;s+=mt){let o=Math.min(r,s+mt),i=o-s;for(let d of this.voices)d.active&&this.block(d,e,s,i)}}block(e,t,r,s){let o=this.study,i=this.controls,d=this.sr,a=s/d;if(e.glideT<1e8){e.glideT+=a;let M=Math.max(.005,o.glide||.06),b=1-Math.exp(-e.glideT/(M/3));e.pitch=e.from+(e.note-e.from)*b,b>.999&&(e.glideT=1e9)}else e.pitch=e.note;let c=Math.max(.005,o.scoop?.seconds||.03),p=e.scoop*Math.exp(-e.t/(c/3)),m=o.vibrato||{rate:0,depth:0,delay:0},u=(m.depth||(this.mod>0?20:0))*Math.max(0,1+i.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-m.delay)/.3));e.vibPhase+=2*Math.PI*(m.rate||5.5)*a;let g=p+u*Math.sin(e.vibPhase)+this.bend*100,l=Ur(e.pitch+g/100),h=Ot(o,e.pitch),y=h[0][0],L=h.reduce((M,[b,S])=>M+b.velocity*S,0),N=h.reduce((M,[b,S])=>M+b.levelDb*S,0),w=M=>h.reduce((b,[S,I])=>b+S.envelope[M]*I,0),C=e.vel-L,z=Math.max(.002,w("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*C)*Math.pow(4,i.attack)),T=Math.max(.01,w("release")*Math.pow(4,i.release)),R=y.kind==="struck",H;if(e.t<z){let M=e.t/z;H=1-(1-M)*(1-M)}else if(R)H=1;else{let M=w("sustain"),b=Math.max(.005,w("decay"));H=M+(1-M)*Math.exp(-(e.t-z)/b)}let D=!!(o.shape&&this.useShape);R&&!e.released&&(D||!y.harmDecay)&&(H*=Math.exp(-Math.max(0,e.t-z)/Math.max(.05,w("decay")))),e.env=H;let B=H;e.released&&(B=e.relLevel*Math.exp(-e.relT/T),e.relT+=a);let j=Math.max(.001,this.expression),J=(o.dynamics?.dbPerVelocity??.3)*C+20*Math.log10(j),ne=(D?0:(o.brightness?.perDb||0)*J)+i.brightness*6,_=D?ft(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,B*j)),slurred:e.slurred}):null,Q=Math.exp(-e.t/Math.max(.015,z)),W=Math.max(0,(o.inharmonicity||0)+i.stretch*(i.stretch>0?.002:0)+(i.stretch<0?i.stretch*(o.inharmonicity||0):0)),v=N+J+20*Math.log10(Math.max(1e-6,B))+20*Math.log10(this.gain),k=d*.47,A=0;for(let M=1;M<=Ee;M++){let b=M*l*Math.sqrt(1+W*M*M);if(b>=k)break;A=M;let S=0;if(_)S=M<=_.harm.length?_.harm[M-1]:_.harm[_.harm.length-1]-12*Math.log2(M/_.harm.length);else for(let[P,U]of h){let ie=b/Ur(P.pitch),oe=Math.min(1,Math.abs(e.pitch-P.pitch)/12),O=M+(ie-M)*oe;S+=U*(Sn(P.harm,O)+Sn(P.attackDelta,O,!0)*Q+(R&&P.harmDecay?Sn(P.harmDecay,O,!0)*Math.max(0,e.t-z):0))}S+=ne*Math.log2(M),e.target[M-1]=S>-100?Hr(S+v):0;let I=2*Math.PI*b/d;e.c=e.c||new Float64Array(Ee),e.s=e.s||new Float64Array(Ee),e.c[M-1]=Math.cos(I),e.s[M-1]=Math.sin(I)}for(let M=0;M<le.length;M++){let b=0;if(_)b=_.noise[M];else for(let[S,I]of h)b+=I*(S.noise[M]+(S.noiseAttack[M]-S.noise[M])*Q);e.blip<.15&&(b+=6*(1-e.blip/.15)),b+=i.breath*18,e.bandTarget[M]=b>-100&&this.bandNorm[M]?Hr(b+v)*this.bandNorm[M]:0}e.blip<1e8&&(e.blip+=a);for(let M=0;M<s;M++){let b=0,S=(M+1)/s;for(let P=0;P<A;P++){let U=e.re[P],ie=e.im[P],oe=e.c[P],O=e.s[P];e.re[P]=U*oe-ie*O,e.im[P]=U*O+ie*oe,b+=(e.amp[P]+(e.target[P]-e.amp[P])*S)*e.im[P]}let I=e.rand()*2-1;for(let P=0;P<le.length;P++){let U=e.bandAmp[P]+(e.bandTarget[P]-e.bandAmp[P])*S;U>0&&(b+=U*e.bands[P].tick(I))}t[r+M]+=b}for(let M=0;M<Ee;M++){e.amp[M]=M<A?e.target[M]:0;let b=Math.hypot(e.re[M],e.im[M])||1;e.re[M]/=b,e.im[M]/=b}for(let M=0;M<le.length;M++)e.bandAmp[M]=e.bandTarget[M];e.t+=a,e.level=v,(e.released&&(v<-90||e.relT>T*12)||R&&e.t-a>z&&v<-95)&&(e.active=!1)}};function Sn(n,e,t=!1){if(!n)return 0;let r=n.length;if(t){let c=Math.max(1,Math.min(r,e)),p=Math.floor(c)-1,m=c-Math.floor(c);return(n[p]??0)+((n[Math.min(r-1,p+1)]??0)-(n[p]??0))*m}if(e<=1)return n[0]??-120;let s=r;for(;s>1&&!(n[s-1]>-110);)s--;if(e>=s)return(n[s-1]??-120)-12*Math.log2(e/s);let o=Math.floor(e)-1,i=e-Math.floor(e),d=n[o],a=n[o+1];return d>-110?a>-110?d+(a-d)*i:i<.5?d:-120:i>.5?a:-120}function Cn(n,e,{sampleRate:t=44100,controls:r={},legato:s=!1,tail:o=1.5,gain:i=1,expression:d,useShape:a=!0}={}){let c=new Ln(t,{study:n});c.useShape=a,c.legato=s,c.gain=i;for(let[l,h]of Object.entries(r))c.setControl(l,h);let p=[];for(let l of e){p.push({t:l.t,on:!0,n:l.n,vel:l.vel??100,legato:l.legato??s,press:!!l.press?.length}),p.push({t:l.end,on:!1,n:l.n});for(let h of l.press??[])p.push({t:l.t+h.t,expr:h.v});for(let h of l.bend??[])p.push({t:l.t+h.t,bend:h.v})}for(let l of d??[])p.push({t:l.t,expr:l.v});p.sort((l,h)=>l.t-h.t||(l.on===!1?-1:1));let m=Math.max(0,...e.map(l=>l.end))+o,u=new Float32Array(Math.ceil(m*t)),g=0;for(let l=0;l<u.length;l+=mt){let h=(l+mt)/t;for(;g<p.length&&p[g].t<h;){let y=p[g++];y.on===!0?(c.legato=y.legato,!y.press&&!d&&(c.expression=1),c.noteOn(y.n,y.vel)):y.on===!1?c.noteOff(y.n):y.expr!==void 0?c.expression=y.expr:y.bend!==void 0&&(c.bend=y.bend)}c.render(u,l,Math.min(u.length,l+mt))}return u}function En(n){let e=Math.round((n.range.low+n.range.high)/2),t=[],r=.1,s=n.kind==="struck";for(let i of[40,80,120])t.push({t:r,end:r+.7,n:e,vel:i,part:"attack"}),r+=.9;r+=.2;for(let[i,d]of[0,2,4,5,7,5,4,2,0].entries())t.push({t:r,end:r+.36,n:e+d,vel:90,legato:!s&&i>0,part:"legato"}),r+=.3;r+=.6;for(let i of[0,4,7,12,7,4,0])t.push({t:r,end:r+.09,n:e+i,vel:100,part:"staccato"}),r+=.18;r+=.5;let o=[];for(let i=0;i<=24;i++)o.push({t:i*.125,v:.12+.88*Math.sin(Math.PI*i/24)});return t.push({t:r,end:r+3,n:e,vel:90,press:o,part:"swell"}),r+=3.4,t.push({t:r,end:r+2.5,n:e+7,vel:100,part:"long"}),t}var Ae=n=>Math.round(n*10)/10,$e=n=>n<1?`${Math.round(n*1e3)} ms`:`${Ae(n)} s`,_o=n=>["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"][(Math.round(n)%12+12)%12]+(Math.floor(Math.round(n)/12)-1),Wr=Ke;function $n(n){let e=Wr(n),t=[],r=e.harm,s=r.slice(0,10).filter((l,h)=>h%2===0&&h>0),o=r.slice(0,10).filter((l,h)=>h%2===1),i=Dt(s)-Dt(o),d=vn(r),a=r.findIndex((l,h)=>h>0&&l<r[0]-40);t.push({about:"harmonics",heard:`Around ${_o(e.note)}, the harmonics fall by about ${Ae(-d)} dB per octave${a>0?`, and by the ${a+1}th they are 40 dB under the fundamental`:""}${Math.abs(i)>4?`; the ${i>0?"odd":"even"} harmonics are ${Ae(Math.abs(i))} dB stronger than the ${i>0?"even":"odd"} ones`:""}.`,lesson:Math.abs(i)>4&&i>0?"Strong odd harmonics sound hollow, as a clarinet's low register or a square wave does. Weak even ones are what gives it that colour.":d>-6?"A gentle fall means a bright, buzzy sound, near a sawtooth (\u22126 dB per octave).":d<-12?"A steep fall means a dark, round sound, nearer a sine than a sawtooth.":"A fall between a sawtooth's and a triangle's: present but not harsh.",tryIt:Math.abs(i)>4&&i>0?"On a subtractive synth: start from a square or pulse wave, then a low-pass filter to set how fast the harmonics fall.":"On a subtractive synth: a sawtooth into a low-pass filter; lower the cutoff until the fall matches."});let c=n.brightness?.perDb??0;Math.abs(c)>.01&&t.push({about:"brightness and loudness",heard:`For every 10 dB louder, the harmonics fall ${Ae(Math.abs(c)*10)} dB per octave ${c>0?"less":"more"} steeply: the sound gets ${c>0?"brighter":"darker"} as it gets louder.`,lesson:c>0?"Acoustic instruments nearly all do this, which is why a loud note isn't just a quiet one turned up. Jean-Claude Risset found it was the key to a convincing trumpet (1960s).":"Darker when louder is unusual; it can come from a filter or a mute, or from the recording.",tryIt:"Send velocity, and breath or expression, to the filter cutoff as well as to the level."});let p=e.envelope;if(t.push({about:"envelope",heard:e.kind==="struck"?`Each note starts in ${$e(p.attack)} and then fades, falling to about a third every ${$e(p.decay)}; it doesn't hold a level.`:`Each note starts in ${$e(p.attack)}, settles to ${Math.round(p.sustain*100)}% of its peak in ${$e(p.decay)}, holds, and fades in ${$e(p.release*2.3)} once released.`,lesson:e.kind==="struck"?"A struck or plucked sound has its energy given once, at the start; nothing feeds it after.":"A blown or bowed sound is fed all the time it plays, so it can hold and swell.",tryIt:e.kind==="struck"?"Sustain at zero, decay long, release a little shorter than the decay.":`Attack ${$e(p.attack)}, decay ${$e(p.decay)}, sustain ${Math.round(p.sustain*100)}%, release ${$e(p.release*2.3)}.`}),e.harmDecay){let l=e.harmDecay[0],h=0;for(let L=9;L>=3;L--)if(e.harmDecay[L]<0&&e.harm[L]>-100){h=L;break}let y=h?e.harmDecay[h]:l;h&&t.push({about:"how the colour fades",heard:`The fundamental fades at ${Ae(-l)} dB a second, the ${h+1}th harmonic at ${Ae(-y)} dB a second.`,lesson:y<l?"High harmonics dying first is why a struck note gets rounder as it rings.":"Here the high harmonics last as long as the low ones, a glassy, bell-like trait.",tryIt:"An envelope on the filter cutoff that closes over the note's length."})}let m=Dt(e.attackDelta.slice(4,16));Math.abs(m)>3&&t.push({about:"attack colour",heard:`During the attack, the upper harmonics are ${Ae(Math.abs(m))} dB ${m>0?"stronger":"weaker"} than in the body of the note.`,lesson:m>0?"A bright attack that settles reads as a hit or a pluck: the ear finds the start by its brightness.":"Upper harmonics arriving late is how brass and bowed strings speak: the sound blooms.",tryIt:m>0?"A short, fast filter envelope on top of the amplitude envelope.":"A filter envelope with a slower attack than the amplitude's."});let u=Math.max(...e.noise),g=Math.max(...e.noiseAttack);return t.push({about:"noise",heard:`The noise between the harmonics sits ${Ae(-u)} dB under them in the body${g>u+3?`, and rises to ${Ae(-g)} dB under them at the attack`:""}.`,lesson:u>-25?"That much noise is breath or bow: part of the sound, not a flaw.":g>u+3?"Noise mostly at the start is the hammer, the pick or the tongue: a short chiff that the ear uses to hear the attack.":"Very little noise: a clean, synthetic or close-miked sound.",tryIt:"Mix in filtered noise; for a chiff, give the noise its own short envelope."}),n.vibrato?.rate>0&&t.push({about:"vibrato",heard:`Vibrato at ${Ae(n.vibrato.rate)} Hz, ${Math.round(n.vibrato.depth)} cents deep${n.vibrato.delay>.05?`, setting in after ${$e(n.vibrato.delay)}`:""}.`,lesson:"Players usually let vibrato in after the note is established; a delayed, slightly irregular vibrato sounds played rather than applied.",tryIt:"An LFO on pitch at that rate, with a delay or a fade-in, on the mod wheel."}),Math.abs(n.scoop?.cents??0)>8&&t.push({about:"how notes start in pitch",heard:`Notes begin ${Math.round(Math.abs(n.scoop.cents))} cents ${n.scoop.cents<0?"flat":"sharp"} and settle in ${$e(n.scoop.seconds)}.`,lesson:"A small scoop at the start is part of a wind or voice attack; without it a sampled note can sound stiff.",tryIt:"A short pitch envelope at the start of each note."}),n.inharmonicity>1e-4&&t.push({about:"stretched harmonics",heard:`The harmonics are stretched apart (B = ${n.inharmonicity.toExponential(1)}): the 10th sits ${Ae(1200*Math.log2(Math.sqrt(1+n.inharmonicity*100)))} cents above 10 times the fundamental.`,lesson:"A stiff string's harmonics run sharp; it is why pianos are tuned with stretched octaves, and part of what sounds like a piano.",tryIt:"FM with a ratio slightly off a whole number, or an additive synth's stretch control."}),t}var Dt=n=>{let e=n.filter(t=>Number.isFinite(t)&&t>-110);return e.length?e.reduce((t,r)=>t+r,0)/e.length:0};function zn(n){let e=Wr(n),t=e.harm,r=3,s=-1e9;for(let l=3;l<=18;l++)(t[l-1]??-120)>s&&(s=t[l-1],r=l);let o=t.map(l=>l>-110?10**(l/10):0),i=o.reduce((l,h)=>l+h,0)||1,a=o.slice(4).reduce((l,h)=>l+h,0)/i,c=(l,h,y)=>Math.max(h,Math.min(y,l)),p=e.kind==="struck"?e.envelope.decay*6.9:6,m=e.harmDecay,u=m&&m[r-1]<0?60/-m[r-1]:p/2,g=Dt(e.attackDelta.slice(4,16));return{body:ze(c(1-a*1.4,.05,1)),bell:ze(c(a*2,0,1)),ratio:r,stretch:ze(c(n.inharmonicity/.002,0,1)),strike:ze(c(.3+g/20+(Math.max(...e.noiseAttack)+40)/80,0,1)),decay:ze(c(p*.43,.25,9)),ring:ze(c(u*.43,.06,3)),release:ze(c(e.envelope.release*3.4,.04,2)),shimmer:.2,space:.15,tremolo:ze(c(n.vibrato?.depth?n.vibrato.depth/60:.05,0,1)),sustain:ze(e.kind==="struck"?.02:c(e.envelope.sustain,0,1)),slide:.8,press:.7,breath:ze(c(.4+(Math.max(...e.noise)+40)/60,0,1)),velocity:.75,trim:1}}var ze=n=>Math.round(n*100)/100;function Vr(n,e,t){let r=[];for(let s=0;s+e<=n.length;s+=t)r.push(Tt(n,s,e));return r}function Ho(n,e,t){let r=Math.min(n.length,e.length),s=0,o=0;for(let i of[512,2048,8192]){if(r<i)continue;let d=Vr(n.subarray(0,r),i,i/2),a=Vr(e.subarray(0,r),i,i/2);for(let c=0;c<Math.min(d.length,a.length);c++){let p=ge(Math.max(...d[c])),m=ge(Math.max(...a[c])),u=Math.max(p,m)-60;if(Math.max(p,m)<-70)continue;let g=0,l=Math.floor(Math.min(d[c].length,d[c].length*16e3/(t/2)));for(let h=1;h<l;h++)g+=Math.abs(Math.max(u,ge(d[c][h]))-Math.max(u,ge(a[c][h])));s+=g/l,o++}}return o?s/o:0}function Uo(n,e,t){let r=Math.round(t*.01),s=Math.min(n.length,e.length),o=0,i=0,d=(a,c)=>{let p=0;for(let m=c;m<c+r;m++)p+=a[m]*a[m];return ge(Math.sqrt(p/r))};for(let a=0;a+r<=s;a+=r){let c=d(n,a),p=d(e,a),m=Math.max(c,p)-50;Math.max(c,p)<-70||(o+=Math.abs(Math.max(m,c)-Math.max(m,p)),i++)}return i?o/i:0}function Kr(n,e,t){let r=Ho(n,e,t),s=Uo(n,e,t),o=Math.max(0,Math.min(100,100-3*r-2*s));return{score:Math.round(o),colour:Math.round(r*10)/10,envelope:Math.round(s*10)/10}}var Wo="fieldwork-item";var Vo=new Set(["CC0-1.0","PDM-1.0","public-domain"]);function Yr(n){if(!n)return"NOASSERTION";let e=String(n).trim(),t=e.toLowerCase().replace(/[\s_]+/g," ");return/^cc0\b|cc zero|creative commons zero/.test(t)?"CC0-1.0":/public domain mark|^pdm\b/.test(t)?"PDM-1.0":/^(pd|public domain)\b|^pd-/.test(t)?"public-domain":e}var Ko=["audio","midi","score","patch","take","probe","study"],Gr=["overall","sound","playing","fit","labels"],Go=["instrument","family","note","piece","composer","description","patch","synth","articulation"];function jt(n){if(!Ko.includes(n.kind))throw new Error(`unknown kind: ${n.kind}`);if(n.route!=="open"&&n.route!=="private")throw new Error("route must be open or private");return{format:Wo,formatVersion:1,id:n.id??(n.sha256?`sha256:${n.sha256.slice(0,32)}`:Yo()),kind:n.kind,title:n.title,route:n.route,path:n.path??null,sha256:n.sha256??null,bytes:n.bytes??null,mediaType:n.mediaType??null,licence:Yr(n.licence),source:{name:null,url:null,author:null,evidence:null,...n.source??{}},gathered:{at:n.gathered?.at??new Date().toISOString(),by:n.gathered?.by??"fieldwork"},about:{...n.about??{}},ratings:[...n.ratings??[]],tags:[...n.tags??[]],...n.consent?{consent:n.consent}:{},localOnly:n.route==="private"?!0:!!n.localOnly}}function Yo(){let n=globalThis.crypto;return n?.randomUUID?n.randomUUID():`id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}function Xo(n){let e=[];return n.route!=="open"&&e.push("it was gathered on the private route"),n.localOnly&&e.push("it is marked local only"),Vo.has(Yr(n.licence))||e.push(`its licence (${n.licence||"none"}) is not public domain or CC0`),n.source?.name||e.push("it does not say where it came from"),!n.source?.url&&!n.source?.evidence&&e.push("nothing records why its licence is believed (a page or a note)"),Go.some(t=>n.about?.[t]!==void 0&&n.about[t]!==null&&n.about[t]!=="")||e.push("it says too little about itself (no instrument, note, piece, patch or description)"),n.kind==="take"&&n.consent?.open!==!0&&e.push("it is a take, and its musicker hasn't opened it to the open model"),{ok:e.length===0,reasons:e}}function Rt(n){let e=jt({...n,route:"open"}),t=Xo(e);return t.ok?{route:"open",reasons:[]}:{route:"private",reasons:t.reasons}}function Xr(n,e,t,r="you"){if(!Gr.includes(e))throw new Error(`a rating is on one of: ${Gr.join(", ")}`);let s=Math.max(1,Math.min(5,Math.round(t))),o=n.ratings.filter(i=>!(i.on===e&&i.by===r));return o.push({on:e,value:s,by:r,at:new Date().toISOString()}),{...n,ratings:o}}function Jr(n){let e=String(n).split(/[\\/]/).pop().replace(/\.[^.]+$/,""),t={},r=e.match(/(?:^|[^A-Za-z])([A-Ga-g])(#|s|b)?(-?\d)(?![0-9])/);if(r){let o={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[r[1].toLowerCase()],i=r[2]==="#"||r[2]==="s"?1:r[2]==="b"?-1:0;t.note=12*(Number(r[3])+1)+o+i}let s=e.match(/(?:^|[^a-z])(ppp|pp|p|mp|mf|f|ff|fff)(?:[^a-z]|$)/i);return s&&(t.dynamic=s[1].toLowerCase()),t}function Zr(n,e,{float:t=!1}={}){let r=Array.isArray(n)?n:[n],s=r.length,o=r[0].length,i=t?32:16,d=i/8,a=o*s*d,c=new Uint8Array(44+a),p=new DataView(c.buffer),m=(g,l)=>{for(let h=0;h<4;h++)c[g+h]=l.charCodeAt(h)};m(0,"RIFF"),p.setUint32(4,36+a,!0),m(8,"WAVE"),m(12,"fmt "),p.setUint32(16,16,!0),p.setUint16(20,t?3:1,!0),p.setUint16(22,s,!0),p.setUint32(24,e,!0),p.setUint32(28,e*s*d,!0),p.setUint16(32,s*d,!0),p.setUint16(34,i,!0),m(36,"data"),p.setUint32(40,a,!0);let u=44;for(let g=0;g<o;g++)for(let l=0;l<s;l++,u+=d){let h=r[l][g];t?p.setFloat32(u,h,!0):p.setInt16(u,Math.max(-32768,Math.min(32767,Math.round(h*32767))),!0)}return c}var Qr=`/**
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
/* A link that looks like a button: its words in the middle, no underline, and unavailable when it has nowhere to go. */
a.es-btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
a.es-btn[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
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
@media (pointer: coarse) { .es-section > summary { min-height: 44px; box-sizing: border-box; } }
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
/* On the narrowest phones the Library chip is its icon and count, so the three stay on one row; its name is still read. */
@media (max-width: 360px) { .es-cluster .lib-word { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }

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
  color: var(--es-bg); font-size: 11px;
}
.facet-row[aria-pressed="true"] .box { background: var(--es-fg); border-color: var(--es-fg); }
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
.fd.primary { background: var(--es-fg); color: var(--es-bg); border-color: var(--es-fg); }
.fd.primary:hover { background: var(--es-fg-2); }
.fd[hidden] { display: none; }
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
.chips-clear { border: 0; background: transparent; color: var(--es-fg); text-decoration: underline; font-size: var(--es-text-sm);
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
.lib-row.sel { background: var(--es-bg-raised); border-color: var(--es-accent); box-shadow: inset 4px 0 0 var(--es-accent); }
.row-open { display: block; width: 100%; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.row-open[aria-current="true"] { font-weight: 600; }
.row-open:focus-visible { outline: var(--es-focus-ring); outline-offset: 3px; border-radius: 4px; }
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
.empty .em-title { font-weight: 700; font-size: 1.125rem; color: var(--es-fg-2); }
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
.toasts { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 90; width: max-content; max-width: calc(100vw - 24px); /* not the half screen a centred box would shrink to */
  display: flex; flex-direction: column; gap: 8px; align-items: center; font-family: var(--es-font-sans); } /* on <body>, whose own font may be the browser's */
:root:has(.mtf-foot) .toasts { bottom: 64px; } /* above the frame's foot, which goes on speaking */
.toast button { font-family: inherit; }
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
.toast .x { border: 0; background: transparent; color: color-mix(in oklab, var(--es-bg) 80%, transparent);
  cursor: pointer; font-size: 15px; width: 24px; height: 24px; border-radius: 5px; }
.toast .x:hover { color: var(--es-bg); }
@media (pointer: coarse) { .toast .undo { min-height: 44px; } .toast .x { width: 44px; height: 44px; } }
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
@media (pointer: coarse) {
  .facet-row, .facet-group > summary, .row-open, .menu button, .fd, .sort-sel, .search-input, .chips-clear, .sg-item { min-height: 44px; }
  .row-open { display: flex; align-items: center; }
  .lib .kebab, .lib.compact .kebab, .fav-btn, .fchip button, .search-wrap .clr { width: 44px; height: 44px; opacity: 1; }
  .lib .lib-row { padding-block: 4px; }
}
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
/* One row (oneRow): slides sideways where its choices don't fit, and fades at the end that has more. */
.es-seg.es-one-row { position: relative; flex-wrap: nowrap; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; }
.es-seg.es-one-row::-webkit-scrollbar { display: none; }
.es-one-row > .es-seg-item { flex: none; }
.es-one-row .es-seg-face { white-space: nowrap; }
.es-one-row .es-seg-item input:focus-visible + .es-seg-face { outline-offset: -2px; }
.es-one-row[data-more="right"] { -webkit-mask-image: linear-gradient(to left, transparent, #000 28px); mask-image: linear-gradient(to left, transparent, #000 28px); }
.es-one-row[data-more="left"] { -webkit-mask-image: linear-gradient(to right, transparent, #000 28px); mask-image: linear-gradient(to right, transparent, #000 28px); }
.es-one-row[data-more="both"] { -webkit-mask-image: linear-gradient(to right, transparent, #000 28px calc(100% - 28px), transparent); mask-image: linear-gradient(to right, transparent, #000 28px calc(100% - 28px), transparent); }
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
.es-meter-target { position: absolute; top: 0; bottom: 0; width: 3px; transform: translateX(-50%); background: var(--es-fg); box-shadow: 0 0 0 1px var(--es-bg-raised); }
.es-meter-value, .es-meter-cc { font-family: var(--es-font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
.es-meter-value { color: var(--es-fg); }
.es-meter .es-meter-cc { min-width: 5ch; text-align: left; color: var(--es-fg-muted); } /* its place is kept without a CC, so the bars line up */
@media (prefers-reduced-motion: reduce) { .es-meter-fill { transition: none; } } /* it steps */

/* \u2500\u2500 Ribbons (components/ribbons.js), from Swoop's playing surface on paper and ink. They share the width, 44 px each
   at the least, and never scroll. Swoop's own curves and colours come from its page, through .es-ribbon-look. */
.es-ribbons { font-family: var(--es-font-sans); color: var(--es-fg); }
.es-ribbons-board {
  display: grid; grid-template: auto minmax(0, 1fr) / repeat(var(--es-ribbons-n, 1), minmax(44px, 1fr)); gap: 0 clamp(4px, 1.2vw, 8px); height: var(--es-ribbons-h, 340px);
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-ribbon { position: relative; display: flex; flex-direction: column; box-sizing: border-box; border: 1.5px solid var(--es-fg-2); border-radius: var(--es-radius-md); background: var(--es-bg); }
.es-ribbons-board .es-ribbon { min-width: 44px; display: grid; grid-row: span 2; grid-template: subgrid / minmax(0, 1fr); } /* heads as tall as the tallest, so the notes stay level */
.es-ribbon.es-aside { border-style: dashed; }
.es-ribbon:has(.es-ribbon-finger) { z-index: 1; } /* what it reads may be wider than the ribbon */
.es-ribbon-head {
  display: flex; flex-wrap: wrap; align-items: baseline; align-content: center; justify-content: space-between; gap: 0 8px; box-sizing: border-box; width: 100%; min-height: 44px; margin: 0; padding: 4px min(12px, 5%); container-type: inline-size;
  border: 0; border-bottom: 1px solid var(--es-border); border-radius: calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px) 0 0; background: var(--es-bg-raised); color: inherit; font-family: inherit; text-align: left;
}
button.es-ribbon-head { cursor: pointer; }
button.es-ribbon-head:hover { background: var(--es-bg-sunken); }
button.es-ribbon-head:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-ribbon-name, .es-ribbon-set { min-width: 0; max-width: 100%; overflow-wrap: anywhere; line-height: 1.2; } /* a name wraps, and is never cut */
.es-ribbon-name { font-size: 14px; font-weight: 700; }
.es-ribbon-set { font-size: 12px; color: var(--es-fg-muted); }
.es-ribbon-surface { container-type: inline-size; position: relative; flex: 1; min-height: 0; border-radius: 0 0 calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px); touch-action: none; cursor: ns-resize; }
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
.es-ribbon-finger.es-quiet { opacity: .42; }
.es-ribbon-read { position: absolute; z-index: 3; left: 50%; transform: translate(-50%, calc(-100% - 20px)); padding: 2px 7px; border-radius: 8px; background: var(--es-fg); color: var(--es-bg-raised); font: 600 12px/1.4 var(--es-font-mono); white-space: nowrap; pointer-events: none; }
@container (max-width: 90px) {
  .es-ribbon-name, .es-ribbon-set { width: 100%; text-align: center; }
  .es-ribbon-name { font-size: 12px; }
  .es-ribbon-set { font-size: 11px; }
  .es-ribbon-pill { padding: 0 5px; }
  .es-steps .es-ribbon-pill small { display: none; } /* a step's sign says it already */
}
/* one slider a ribbon, under the board: lined up with the ribbons where they are wide enough, wrapped where not */
.es-ribbons-stability { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 8px clamp(4px, 1.2vw, 8px); margin-top: 12px; }
.es-ribbons-stability > * { padding-inline: 8px; }
.es-ribbons-stability .es-slider-top { flex-wrap: wrap; row-gap: 2px; } /* a narrow one puts its value under its name, instead of breaking "stability" */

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
.es-chord-detail { display: block; margin-top: 3px; font-size: 13px; font-weight: 400; color: var(--es-fg-2); }
.es-chord-detail[hidden] { display: none; }
.es-chord[aria-pressed="true"] .es-chord-detail { color: inherit; }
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
`,es={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var On="enkerli.prefs.v1",qt="enkerli.theme",Tn="enkerli:prefs",vt=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),ns=Object.freeze(Object.fromEntries(Object.entries(vt).map(([n,e])=>[n,e[0]]))),gt=()=>{try{return globalThis.localStorage??null}catch{return null}},bt=null,_t=null;function Pn(){try{let n=gt();if(!n)return bt?{...bt}:{};let e=n.getItem(On),t=e?JSON.parse(e):{};return t&&typeof t=="object"&&!Array.isArray(t)?t:{}}catch{return bt?{...bt}:{}}}function rs(n){bt={...n};try{gt()?.setItem(On,JSON.stringify(n))}catch{}}function ss(){try{let n=gt(),e=n?n.getItem(qt):_t;return e==="light"||e==="dark"?e:null}catch{return _t}}function Jo(n){_t=n==="light"||n==="dark"?n:null;try{_t?gt()?.setItem(qt,n):gt()?.removeItem(qt)}catch{}}var Nn=(()=>{try{let n=new URLSearchParams(globalThis.location?.search??"").get("theme");return n==="light"||n==="dark"?n:null}catch{return null}})(),Fn=(n,e)=>vt[n]?.includes(e)??!1;function Te(){let n=Pn(),e={...ns};for(let r of Object.keys(vt))Fn(r,n[r])&&(e[r]=n[r]);let t=ss();return t&&(e.colorScheme=t),Nn&&(e.colorScheme=Nn),e}function Ht(n={}){let e=Pn(),t={};for(let[s,o]of Object.entries(n))Fn(s,o)&&(e[s]=o,t[s]=o);"colorScheme"in t&&(Nn=null,Jo(t.colorScheme)),rs(e);let r=Te();return In(r),as(t),r}function os(){return Ht({...ns})}function Zo(){let n=Pn();if(Fn("colorScheme",n.colorScheme))return!1;let e=ss();return e?(n.colorScheme=e,rs(n),!0):!1}var Qo=n=>{try{return!!globalThis.matchMedia?.(n).matches}catch{return!1}};function xt(n=Te()){return n.colorScheme==="light"||n.colorScheme==="dark"?n.colorScheme:Qo("(prefers-color-scheme: dark)")?"dark":"light"}function Bt(n,e,t){t==null?n.removeAttribute(e):n.setAttribute(e,t)}function In(n=Te(),e=globalThis.document?.documentElement){e&&(Bt(e,"data-theme",n.colorScheme==="light"||n.colorScheme==="dark"?n.colorScheme:null),Bt(e,"data-es-text-size",n.textSize==="system"?null:n.textSize),Bt(e,"data-es-spacing",n.spacing==="comfortable"?null:n.spacing),Bt(e,"data-es-motion",n.motion==="system"?null:n.motion))}function as(n){try{globalThis.dispatchEvent?.(new CustomEvent(Tn,{detail:{...n}}))}catch{}}var ts=!1;function is(){Zo(),In(),!(ts||typeof globalThis.addEventListener!="function")&&(ts=!0,globalThis.addEventListener("storage",n=>{n.key!==On&&n.key!==qt&&n.key!==null||(In(),as(Te()))}))}function ls(n){let e=()=>n(Te());return globalThis.addEventListener?.(Tn,e),()=>globalThis.removeEventListener?.(Tn,e)}var ea="mtilt:first-sounds:seen",cs="mtilt:first-sounds:nudge-closed",ta=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,ds=()=>{try{return globalThis.localStorage??null}catch{return null}};function na(n,e=ds()){if(!n||!/^https?:$/.test(n.protocol)||!ta.test(n.hostname))return null;let t=n.pathname.indexOf("/apps/");if(t<0||n.pathname.slice(t).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(ea)||e?.getItem(cs))return null}catch{}return n.pathname.slice(0,t)+"/apps/first-sounds/"}function ps(n,{location:e=globalThis.location,store:t=ds()}={}){let r=na(e,t);if(!r||!n||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let i=document.createElement("button");return i.type="button",i.className="es-btn es-small",i.textContent="\xD7",i.setAttribute("aria-label","Hide the First sounds link"),i.addEventListener("click",()=>{try{t?.setItem(cs,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,i),n.appendChild(s),s}var ra={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},hs={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},sa=0,fs='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',oa='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function te(n,e,t){let r=document.createElement(n);return e&&(r.className=e),t!=null&&(r.innerHTML=t),r}function us({label:n,kind:e,ports:t,selectedId:r,sysex:s,noneOption:o,onSelect:i}){let d=t.some(u=>u.id===r),a=t.length>0&&(o?d:!0),c=te("div","es-device-select");c.dataset.state=t.length?a?"connected":"available":"empty";let p=te("div","es-device-select-head");p.append(te("span","es-device-icon",fs),Object.assign(te("span","es-device-name"),{textContent:n}));let m=te("span","es-device-status");if(m.append(te("span","es-device-led")),m.append(document.createTextNode(t.length&&a?s?"Connected \xB7 SysEx":"Connected":"None")),p.append(m),c.append(p),t.length){let u=te("select","es-control");u.setAttribute("aria-label",n);let g=(l,h)=>Object.assign(document.createElement("option"),{textContent:l,value:h});o&&u.append(g(o,""));for(let l of t)u.append(g(l.name,l.id));u.value=d?r:"",u.addEventListener("change",()=>i?.(u.value||null)),c.append(u)}else c.append(te("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return c}function aa(n,{onColorScheme:e,onSpacing:t}={}){let r=`es-display-panel-${n}`,s=te("div","pop-anchor es-display"),o=te("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let i=te("div","es-popover es-prefs");i.id=r,i.hidden=!0,i.setAttribute("role","group"),i.setAttribute("aria-labelledby",`${r}-title`);let d=te("div","pop-head"),a=te("span","es-eyebrow es-prefs-title");a.id=`${r}-title`,a.textContent="Display and play",d.append(a),i.append(d);let c={};for(let[w,C]of Object.entries(vt)){let z=ra[w],T=te("fieldset","es-prefs-field"),R=te("legend","es-prefs-legend");R.textContent=z.legend,T.append(R);let H=te("div","es-prefs-choices");c[w]={};for(let D of C){let B=te("label","es-prefs-choice"),j=te("input");j.type="radio",j.name=`es-pref-${w}-${n}`,j.value=D,j.addEventListener("change",()=>{j.checked&&(Ht({[w]:D}),g(),w==="colorScheme"&&e?.(xt()),w==="spacing"&&t?.(D))});let J=te("span","es-prefs-choice-text");J.textContent=z[D],B.append(j,J),H.append(B),c[w][D]={input:j,text:J}}if(T.append(H),hs[w]){let D=te("p","es-prefs-hint");D.id=`${r}-${w}-hint`,D.textContent=hs[w],T.setAttribute("aria-describedby",D.id),T.append(D)}i.append(T)}let p=te("div","es-prefs-foot"),m=te("p","es-prefs-note");m.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let u=te("button","es-btn es-small es-prefs-reset");u.type="button",u.textContent="Reset to System",u.addEventListener("click",()=>{let w=Te(),C=os();g(),w.colorScheme!==C.colorScheme&&e?.(xt()),w.spacing!==C.spacing&&t?.(C.spacing)}),p.append(m,u),i.append(p),s.append(o,i);function g(){let w=Te();for(let[z,T]of Object.entries(c))for(let[R,{input:H}]of Object.entries(T))H.checked=w[z]===R;let C=c.colorScheme.system.text;C.textContent=`System (${xt({...w,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function l(){i.style.left="0",i.style.right="auto";let w=i.getBoundingClientRect?.(),C=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!w||!C||!w.width)return;let z=8,T=0;w.right>C-z&&(T=C-z-w.right),w.left+T<z&&(T=z-w.left),T&&(i.style.left=`${T}px`)}function h(){g(),i.hidden=!1,o.setAttribute("aria-expanded","true"),l()}function y({focus:w=!0}={}){i.hidden||(i.hidden=!0,o.setAttribute("aria-expanded","false"),w&&o.focus())}o.addEventListener("click",()=>i.hidden?h():y({focus:!1})),s.addEventListener("focusout",w=>{!i.hidden&&w.relatedTarget&&!s.contains(w.relatedTarget)&&y({focus:!1})});let L=ls(()=>g()),N=()=>{i.hidden||l()};return globalThis.addEventListener?.("resize",N),g(),{anchor:s,isOpen:()=>!i.hidden,open:h,close:y,sync:g,destroy(){L(),globalThis.removeEventListener?.("resize",N)}}}function ms(n,e={}){let t={...e},r=++sa,s=te("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),n.appendChild(s),ps(n);let o=null,i=()=>{o?.remove(),o=null},d=aa(r,{onColorScheme:u=>t.onThemeChange?.(u),onSpacing:u=>a(u)});s.append(d.anchor);function a(u,g=!1){let l=t.densityTarget;l&&(u==="compact"?l.classList.add("es-dense"):g||l.classList.remove("es-dense"))}a(Te().spacing,!0);let c=u=>{o&&!s.contains(u.target)&&i(),d.isOpen()&&!d.anchor.contains(u.target)&&d.close({focus:!1})},p=u=>{if(u.key==="Escape"&&(i(),d.isOpen())){let g=d.anchor.contains(globalThis.document?.activeElement);d.close({focus:g})}};document.addEventListener("mousedown",c,!0),document.addEventListener("keydown",p);function m(){i();for(let u of[...s.children])u!==d.anchor&&u.remove();if(t.midi){let u=t.midi,g=u.inputs??null,l=u.outputs??null,h=(g?.length??0)+(l?.length??0),y=u.native?"connected":u.unavailable?"unavailable":h>0?"connected":"none",L=te("div","pop-anchor"),N=te("button","es-btn es-small midi-chip");N.id="midi-chip",N.dataset.state=y,N.title="MIDI devices",N.setAttribute("aria-haspopup","dialog"),N.setAttribute("aria-expanded","false"),N.innerHTML=`<span class="midi-led"></span>${fs}${u.native?"MIDI \xB7 native":u.unavailable?"No Web MIDI":`MIDI \xB7 ${h}`}`,N.addEventListener("click",()=>{if(o){i(),N.setAttribute("aria-expanded","false");return}o=te("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let w=te("div","pop-head");w.append(te("span","es-eyebrow","MIDI Devices")),u.badge&&w.append(te("span","feat-badge standalone",u.badge)),o.append(w);let C=te("div","es-device-bar");if(u.native)C.append(te("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(u.unavailable){let T=te("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");T.style.borderColor="var(--es-danger)",C.append(T)}else g&&C.append(us({label:"MIDI In",kind:"in",ports:g,selectedId:u.selectedInId,sysex:u.sysex,onSelect:u.onSelectIn})),l&&C.append(us({label:"MIDI Out",kind:"out",ports:l,selectedId:u.selectedOutId,sysex:u.sysex,noneOption:u.noneOption,onSelect:u.onSelectOut}));o.append(C),L.append(o);let z=o.getBoundingClientRect?.();z&&z.left<8&&(o.style.right="auto",o.style.left="0"),N.setAttribute("aria-expanded","true")}),L.append(N),s.append(L)}if(t.library){let u=te("button","es-btn es-small");u.id="library-toggle",u.title="Your saved things",u.setAttribute("aria-haspopup","dialog"),u.innerHTML=`${oa}<span class="lib-word">Library</span>${t.library.count!=null?`<span class="lib-count-badge">${t.library.count}</span>`:""}`,u.addEventListener("click",()=>t.library.onToggle?.()),s.append(u)}if(t.build){let u=te("span","es-btn es-small es-build-chip");u.id="build-chip",u.title="Build id",u.setAttribute("aria-label",`Build ${t.build}`),u.style.cursor="default",u.style.pointerEvents="none",u.style.opacity="0.75",u.textContent=t.build,s.append(u)}}return m(),{root:s,update(u={}){t={...t,...u},m()},destroy(){d.destroy(),document.removeEventListener("mousedown",c,!0),document.removeEventListener("keydown",p),s.remove()}}}function bs(){is()}var Dn="mtilt:handoff:",Ut="mtilt-handoff",ia={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},la=3600*1e3,Ge=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function jn(n=globalThis){return!!(n.__ENKERLI__&&typeof n.__ENKERLI__=="object"&&Object.keys(n.__ENKERLI__).length)||!!n.__ENKERLI_SHELL__}function Rn(n=globalThis){try{return n.localStorage??null}catch{return null}}function gs(n){let e="";for(let t=0;t<n.length;t+=32768)e+=String.fromCharCode.apply(null,n.subarray(t,t+32768));return btoa(e)}function ca(n){let e=atob(n),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}function da(n=Rn(),e=Date.now()){if(n)for(let t=n.length-1;t>=0;t--){let r=n.key(t);if(!(!r||!r.startsWith(Dn)))try{e-(JSON.parse(n.getItem(r)).at??0)>la&&n.removeItem(r)}catch{n.removeItem(r)}}}function pa(n,e,{store:t=Rn(),now:r=Date.now(),base:s=globalThis.location?.href}={}){let o=Ge[n];if(!o)return{ok:!1,reason:`There is no piece called ${n}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!t)return{ok:!1,reason:"This browser keeps nothing between pages here."};da(t,r);let i=r.toString(36)+Math.random().toString(36).slice(2,7),d={v:1,id:i,to:n,at:r,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?d.b64=gs(e.bytes):d.text=e.text??"";try{t.setItem(Dn+i,JSON.stringify(d))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let a=s?new URL(`../${o.slug}/#handoff=${i}`,s).href:`../${o.slug}/#handoff=${i}`;return{ok:!0,id:i,url:a}}function Bn(n,e,{saveFile:t,library:r=null,open:s=i=>globalThis.open?.(i,"_blank"),shell:o=jn()}={}){let i=Ge[n];if(!i)return{ok:!1,text:`There is no piece called ${n}.`};if(o&&r)return ma(n,e,r);if(o)return t?(t(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${i.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${i.name}.`};let d=pa(n,e);return d.ok?(!s(d.url)&&globalThis.location&&(globalThis.location.href=d.url),{ok:!0,id:d.id,url:d.url,text:`Opened a copy of ${e.name} in ${i.name} \xB7 the original stays here`}):{ok:!1,text:d.reason}}function vs(n,{store:e=Rn(),loc:t=globalThis.location,history:r=globalThis.history}={}){let s=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(t?.hash??"");if(!s||!e)return null;let o=Dn+s[1],i=null;try{i=JSON.parse(e.getItem(o))}catch{i=null}e.removeItem(o);try{r?.replaceState?.(null,"",(t.pathname??"")+(t.search??""))}catch{}return!i||i.to!==n?null:xs(i)}function xs(n){let e=n.b64!=null?ca(n.b64):new TextEncoder().encode(n.text??""),t={name:n.filename,type:n.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:n.from,fromName:Ge[n.from]?.name??n.from,kind:n.kind,name:n.name,detail:n.detail??"",filename:n.filename,mime:n.mime,file:t}}function ha(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let n=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${n()}${n()}-${n()}-4${n().slice(1)}-${n()}-${n()}${n()}${n()}`}function ua(n,e,{now:t=new Date,id:r=ha()}={}){let s={to:n,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?s.b64=gs(e.bytes):s.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:r,kind:ia[e.kind]??"clip",format:Ut,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:t.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:n,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${Ge[n]?.name??n}`],payload:s}}function fa(n){return`${String(n.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(n.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function ma(n,e,t,r={}){let s=Ge[n];if(!s)return{ok:!1,text:`There is no piece called ${n}.`};if(!s.reads.includes(e.kind))return{ok:!1,text:`${s.name} can't read ${e.kind} yet.`};let o=ua(n,e,r),i=fa(o),d;try{d=await t.save(i,JSON.stringify(o,null,1))}catch(a){d={ok:!1,error:a.message}}return d?.ok?{ok:!0,kept:!0,id:o.id,file:i,text:`Kept ${e.name} in the library for ${s.name} \xB7 ${s.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${d?.error??"no answer"}`}}async function ba(n,e){return((await e.list({formats:[Ut]}))?.items??[]).filter(r=>r.format===Ut&&r.facets?.handoffTo===n&&!r.facets?.handoffTaken)}async function ga(n,e){let t=await e.load(n.file);if(!t||t.error||!t.text)throw new Error(t?.error||"it is no longer in the library");let r=JSON.parse(t.text);if(r.format!==Ut||!r.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[r.id],facets:{handoffTaken:!0}})}catch{}return xs(r.payload)}async function ys(n,{library:e,frame:t,take:r}){if(!e||!t)return[];let s;try{s=await ba(n,e)}catch{return[]}if(!s.length)return s;let o=s[0],i=s.length-1,d=Ge[o.facets?.handoffFrom]?.name??o.facets?.handoffFrom??"Another piece",a=Ge[n]?.name??n;return t.confirm(`${d} left ${o.title} for ${a} in the library${i?` \xB7 ${i} more waiting`:""}`,[{label:"Open it",run:async()=>{try{r(await ga(o,e))}catch(c){t.say(`Couldn't open ${o.title}: ${c.message}`)}}},{label:"Not now",run:()=>{}}]),s}function ws(n){if(typeof n!="string")return"unknown";let e=n.trimStart();if(!e.startsWith("{"))return"unknown";try{let t=JSON.parse(e);return t?.format==="fieldwork-study"||t?.kind==="fieldwork-study"||t?.study&&t?.notes?"fieldwork-study":t?.format==="menagerie-preset"||t?.engine&&t?.params?"menagerie-preset":t?.format?String(t.format):"json"}catch{return"unknown"}}var xa=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),ya={play:"Play",study:"Study"},wa=`
body:has(> .mtf) { margin: 0; } /* the frame reaches the window's edges, with no browser margin around it */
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
`;function Z(n,e,t){let r=document.createElement(n);return e&&(r.className=e),t!=null&&(r.textContent=t),r}function ka(n){if(n.getElementById("mtf-styles"))return;let e=n.createElement("style");e.id="mtf-styles",e.textContent=Qr+`
`+wa,n.head.appendChild(e)}function ks(n={}){let e=globalThis.document,t={...xa[n.app]??{name:n.app,kind:"",side:"play",icon:n.app},...Ma(n,["name","kind","side"])},r=n.shell??jn();ka(e);try{bs()}catch{}let s=Z("div","mtf es-app");s.dataset.app=n.app,s.dataset.side=t.side,s.dataset.context=r?"shell":"site";let o=Z("header","mtf-head es-shellbar"),i=Z("div","brand"),d=Z("span","mtf-icon");d.setAttribute("aria-hidden","true"),d.innerHTML=es[t.icon]??"";let a=Z("div"),c=Z("h1","nm",t.name);c.style.margin="0",a.append(c,Z("div","k",[t.kind,ya[t.side]].filter(Boolean).join(" \xB7 "))),i.append(d,a);let p=Z("div","mtf-current");p.setAttribute("aria-label","Now open");let m=Z("span","mtf-cur-label"),u=Z("span","mtf-dot");u.hidden=!0,u.title="Changed since you chose it",u.setAttribute("role","img"),u.setAttribute("aria-label","changed");let g=Z("span","mtf-cur-detail");p.append(m,u,g);let l=Z("div","mtf-slot"),h=Z("div","mtf-cont");h.hidden=!0;let y=Z("button","es-btn","Continue with\u2026");y.type="button",y.setAttribute("aria-haspopup","true"),y.setAttribute("aria-expanded","false");let L=Z("div","mtf-menu");L.hidden=!0,L.setAttribute("role","group"),L.setAttribute("aria-label","Continue with another piece");let N=`mtf-menu-${n.app}`;L.id=N,y.setAttribute("aria-controls",N),h.append(y,L);let w=Z("div","mtf-cluster");o.append(i,p,l,h,w);let C=Z("div","mtf-status");C.setAttribute("role","group"),C.setAttribute("aria-label","Where sound and time come from");let z=Z("main","mtf-body");z.id="mtf-body";let T=Z("footer","mtf-foot"),R=Z("p","mtf-msg");R.setAttribute("role","status"),R.setAttribute("aria-live","polite"),R.dataset.idle=n.idle??"";let H=Z("div","mtf-actions");if(T.append(R,H),s.append(o,C,z,T),n.content)z.append(n.content);else for(let k of[...e.body.childNodes])k.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(k.tagName)||z.append(k);e.body.prepend(s);for(let k of z.querySelectorAll("h1"))k.closest(".mtf-keep-h1")||(k.setAttribute("role","heading"),k.setAttribute("aria-level","2"));let D=null;try{D=ms(w,{midi:n.midi??null,library:n.library??null,densityTarget:s})}catch{}let B=[],j=k=>{L.hidden=!0,y.setAttribute("aria-expanded","false"),k&&y.focus()};y.addEventListener("click",()=>{if(!L.hidden)return j(!1);J(),L.hidden=!1,y.setAttribute("aria-expanded","true"),L.querySelector("button:not(:disabled)")?.focus()}),L.addEventListener("keydown",k=>{let A=[...L.querySelectorAll("button:not(:disabled)")],M=A.indexOf(e.activeElement);k.key==="Escape"?(k.preventDefault(),j(!0)):k.key==="ArrowDown"?(k.preventDefault(),A[(M+1)%A.length]?.focus()):k.key==="ArrowUp"&&(k.preventDefault(),A[(M-1+A.length)%A.length]?.focus())}),e.addEventListener("mousedown",k=>{!L.hidden&&!h.contains(k.target)&&j(!1)},!0);function J(){L.replaceChildren();for(let k of B){let A=typeof k.unavailable=="function"?k.unavailable():k.unavailable,M=Z("button","es-btn");M.type="button";let b=r&&k.shellLabel?k.shellLabel:k.label;M.append(Z("span",null,b));let S=A||(r?k.shellNote??k.note:k.note);S&&M.append(Z("small",null,S)),M.disabled=!!A,M.addEventListener("click",async()=>{j(!0);try{let I=await k.run();I?.text&&v.confirm(I.text)}catch(I){v.say(I?.message||String(I))}}),L.append(M)}}let ne=-60,_=null,Q=k=>k<=ne?"silent":`${k<-.5?"\u2212":""}${Math.abs(Math.round(k))} dB`;function W(){if(!_)return;let k=C.querySelector(".it[data-key=input]");k?k.after(_):C.prepend(_)}let v={root:s,head:o,slot:l,body:z,status:C,foot:T,shell:r,cluster:D,setCurrent({label:k="",detail:A="",changed:M=!1}={}){m.textContent=k,g.textContent=A,u.hidden=!M},setStatus(k={}){C.replaceChildren();for(let[A,M]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let b=k[A];if(b==null||b==="")continue;let S=typeof b=="string"?{text:b}:b,I=Z(S.open?"button":"span","it");if(S.open&&(I.type="button",I.addEventListener("click",S.open)),S.on!=null){let P=Z("span","led"+(S.on?" on":""));P.setAttribute("aria-hidden","true"),I.append(P)}(M||S.word)&&I.append(Z("b",null,S.word??M)),I.append(Z("span",null,S.text)),I.dataset.key=A,C.append(I)}W()},setLevel(k){if(k==null){_?.remove(),_=null;return}if(!_){_=Z("span","it mtf-level"),_.setAttribute("role","meter"),_.setAttribute("aria-label","Input level"),_.setAttribute("aria-valuemin",String(ne)),_.setAttribute("aria-valuemax","0");let P=Z("span","bar");P.setAttribute("aria-hidden","true"),P.append(Z("span","rms"),Z("span","pk")),_.append(Z("b",null,"Level"),P,Z("span","v")),W()}let A=Number.isFinite(k.peak)?Math.min(0,k.peak):ne,M=Number.isFinite(k.rms)?Math.min(A,k.rms):A,b=P=>`${Math.max(0,P-ne)/-ne*100}%`;_.querySelector(".rms").style.width=b(M),_.querySelector(".pk").style.left=b(A);let S=A>-.1;_.classList.toggle("clip",S);let I=S?"0 dB, clip":Q(A);_.querySelector(".v").textContent=I,_.setAttribute("aria-valuenow",String(Math.max(ne,Math.round(A)))),_.setAttribute("aria-valuetext",A<=ne?"silent":`peak ${I}`)},setContinue(k=[]){B=k,h.hidden=!k.length,L.hidden||J()},say(k){H.replaceChildren(),R.textContent="",R.textContent=k??""},confirm(k,A=[]){v.say(k);for(let M of A){let b=Z("button","es-btn es-small",M.label);b.type="button",b.addEventListener("click",()=>{M.run(),M.once!==!1&&b.remove()}),H.append(b)}},arrival(k,A=[]){z.querySelector(".mtf-arrival")?.remove();let M=Z("div","mtf-arrival");M.setAttribute("role","region"),M.setAttribute("aria-label","What arrived"),M.append(Z("p",null,k));for(let S of A){let I=Z("button","es-btn es-small",S.label);I.type="button",I.addEventListener("click",()=>{S.run?.(),S.close!==!1&&M.remove()}),M.append(I)}let b=Z("button","es-btn es-small","Close");return b.type="button",b.addEventListener("click",()=>M.remove()),M.append(b),z.prepend(M),M}};return v}function Ma(n,e){let t={};for(let r of e)n[r]!=null&&(t[r]=n[r]);return t}var qn=Object.freeze(["reverse","pingpong","forward"]),je=Object.freeze({min:.25,max:20,step:.05}),yt=Object.freeze({min:1,max:32,step:1});var Ms=(n,e,t)=>Math.min(t,Math.max(e,n));function Wt({external:n=!1,playing:e=!1}={}){return{external:n,clockRunning:n?!1:e,userPaused:!1,started:0}}function Ls(n,e){switch(e.type){case"toggle":if(!n.external){let t=!n.clockRunning;return{...n,clockRunning:t,started:t?n.started+1:n.started}}return n.clockRunning?{...n,userPaused:!n.userPaused}:n.userPaused?{...n,userPaused:!1}:n;case"clock":return!n.external||e.running===n.clockRunning?n:e.running?{...n,clockRunning:!0,userPaused:!1,started:n.started+1}:{...n,clockRunning:!1};case"external":return e.external===n.external?n:{external:e.external,clockRunning:!1,userPaused:!1,started:n.started};default:return n}}function Qe(n){return n.clockRunning&&!(n.external&&n.userPaused)}function Vt(n){return Qe(n)?"playing":n.external&&!n.clockRunning&&!n.userPaused?"ready":"paused"}var Cs=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),Es=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),Ss=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),As=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function $s(n,e,t){let r=As[n]??As.forward;if(n!==e)return r.other;let s=Vt(t);return s==="paused"&&t.external&&!t.clockRunning?r.pausedStopped:r[s]}function zs(n){let e=Vt(n);return e==="paused"&&n.external&&n.clockRunning?Ss.pausedHeld:Ss[e]}function wt(n){if(n.mode==="sync"){let t=Ms(Math.round(n.beats??4),yt.min,yt.max);return t===1?"1 beat":`${t} beats`}let e=Ms(n.seconds??2,je.min,je.max);return`${Number(e.toFixed(e<1?2:1))} s`}function Ts(n,e=4){if(typeof n!="number"||!(n>=0))return"";let t=Math.max(1,Math.round(e)),r=Math.floor(n+1e-9);return`Bar ${Math.floor(r/t)+1}, beat ${r%t+1}`}var Ns="http://www.w3.org/2000/svg",Sa={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function Is(n){let{w:e,d:t}=Sa[n],r=document.createElementNS(Ns,"svg");r.setAttribute("width",String(e)),r.setAttribute("height","16"),r.setAttribute("viewBox",`0 0 ${e} 16`),r.setAttribute("aria-hidden","true"),r.setAttribute("focusable","false");let s=document.createElementNS(Ns,"path");return s.setAttribute("d",t),s.setAttribute("fill","currentColor"),r.appendChild(s),r}var et=[Math.log(je.min),Math.log(je.max)],Aa=n=>Math.round((Math.log(n)-et[0])/(et[1]-et[0])*1e3),La=n=>{let e=Math.exp(et[0]+n/1e3*(et[1]-et[0]));return Math.round(e/je.step)*je.step};function Ca(n){let e=Math.round(n?.bpm??0);switch(n?.source){case"host":return e?`Host, ${e} BPM`:"Host";case"midi":return e?`MIDI clock, ${e} BPM`:"MIDI clock";default:return"Own clock"}}function Os(n,e={}){let t={directions:[...qn],direction:"forward",state:Wt(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,words:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...e};n.replaceChildren();let r=document.createElement("div");r.className="es-transport",r.setAttribute("role","group"),r.setAttribute("aria-label",t.label);let s=document.createElement("div");s.className="es-transport-seg";let o=new Map;for(let C of qn){if(!t.directions.includes(C))continue;let z=document.createElement("button");z.type="button",z.className="es-transport-btn",z.dataset.dir=C;let T=document.createElement("span");T.className="es-transport-dot",T.setAttribute("aria-hidden","true"),z.append(Is(C),T),z.addEventListener("click",()=>{C===t.direction?t.onToggle?.():t.onDirection?.(C)}),o.set(C,z),s.appendChild(z)}s.addEventListener("keydown",C=>{let z={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(C.key in z)||o.size<2)return;let T=[...o.values()],R=T.indexOf(document.activeElement);R<0||(C.preventDefault(),T[(R+z[C.key]+T.length)%T.length].focus())});let i=document.createElement("span");i.className="es-transport-word",i.setAttribute("aria-hidden","true");let d=document.createElement("span");d.className="es-transport-pos es-num";let a=document.createElement("span");a.className="es-transport-clock";let c=document.createElement("span");c.className="es-badge";let p=document.createElement("label");p.className="es-transport-tempo";let m=document.createElement("span");m.textContent="Tempo";let u=document.createElement("input");u.type="number",u.className="es-control es-num",u.min="20",u.max="400",u.step="1",u.setAttribute("aria-label","Tempo, beats per minute");let g=document.createElement("span");g.textContent="BPM",g.setAttribute("aria-hidden","true"),p.append(m,u,g),u.addEventListener("change",()=>{let C=Math.min(400,Math.max(20,Number(u.value)||120));u.value=String(C),t.onTempo?.(C)}),a.append(c,p);let l=document.createElement("span");l.className="es-transport-loop";let h=document.createElement("button");h.type="button",h.className="es-btn es-small",h.addEventListener("click",()=>{!t.loop||!t.freeAllowed||t.onLoop?.({...t.loop,mode:t.loop.mode==="sync"?"free":"sync"})});let y=document.createElement("input");y.type="range",y.className="es-transport-length",y.setAttribute("aria-label","Loop length");let L=document.createElement("output");L.className="es-num",L.setAttribute("aria-hidden","true"),y.addEventListener("input",()=>{if(!t.loop)return;let C=Number(y.value),z=t.loop.mode==="sync"?{...t.loop,beats:C}:{...t.loop,seconds:La(C)};L.textContent=wt(z),y.setAttribute("aria-valuetext",wt(z)),t.onLoop?.(z)}),l.append(h,y,L);let N=document.createElement("p");N.className="es-sr-only",N.setAttribute("aria-live","polite"),r.append(s,i,d,a,l,N),n.appendChild(r);function w(){let C=Vt(t.state),z=o.size===1,T=z&&t.words?.[C]||Es[C];r.dataset.status=C,r.setAttribute("aria-label",t.label),s.hidden=o.size===0;for(let[B,j]of o){let J=B===t.direction||z;j.classList.toggle("es-active",J),j.setAttribute("aria-pressed",String(J&&C==="playing")),j.tabIndex=J?0:-1,j.title=t.unavailable||(z?T:Cs[B]),t.unavailable?j.setAttribute("aria-disabled","true"):j.removeAttribute("aria-disabled"),z?(j.replaceChild(Is(C==="playing"?"pause":"forward"),j.firstChild),j.setAttribute("aria-label",C==="playing"?t.words?.pause??"Pause":t.words?.play??"Play")):j.setAttribute("aria-label",$s(B,t.direction,t.state))}i.textContent=T;let R=Ts(t.position,t.beatsPerBar);d.hidden=!R,d.textContent!==R&&(d.textContent=R);let H=z&&t.words?.[C]?`${T}.`:zs(t.state);N.textContent!==H&&(N.textContent=H),a.hidden=t.clock===null;let D=!t.clock||t.clock.source==="own";if(c.textContent=Ca(t.clock),p.hidden=!D,D&&document.activeElement!==u&&(u.value=String(Math.round(t.clock?.bpm??120))),l.hidden=!t.loop,t.loop){let B=t.loop.mode==="sync"||!t.freeAllowed;h.hidden=!t.freeAllowed,h.textContent=B?"Sync":"Free",h.setAttribute("aria-label",B?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let j=B?{...t.loop,mode:"sync"}:t.loop;B?(y.min=String(yt.min),y.max=String(yt.max),y.step="1",y.value=String(Math.round(j.beats??4))):(y.min="0",y.max="1000",y.step="1",y.value=String(Aa(Math.min(je.max,Math.max(je.min,j.seconds??2))))),L.textContent=wt(j),y.setAttribute("aria-valuetext",wt(j))}}return w(),{update(C){Object.assign(t,C),w()},destroy(){r.remove()},root:r}}function Ps(n,{root:e=document,onRestart:t}={}){let r=s=>{if(s.code!=="Space"&&s.key!==" "||s.defaultPrevented||s.repeat||s.altKey||s.ctrlKey||s.metaKey)return;let o=s.target;o instanceof Element&&(o.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||o.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(s.preventDefault(),s.shiftKey&&t?t():n())};return e.addEventListener("keydown",r),()=>e.removeEventListener("keydown",r)}function Kt(n){let e=Math.abs(n),t=n<0?"\u2212":"";return e>=1e3?`${t}${(e/1e3).toFixed(e>=1e4?1:2)}k`:e>=100?t+Math.round(e):e>=10?t+e.toFixed(1):t+e.toFixed(2)}var _n=n=>String(Number(n.toPrecision(7))).replace("-","\u2212");function Fs(n){let e=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(n).trim().replace(",","."));if(!e)return null;let t=Number(e[2]);return/^k/i.test(e[3]??"")&&(t*=1e3),(e[1]==="-"||e[1]==="\u2212")&&(t=-t),{value:t,percent:e[3]==="%"}}function Ds(n,{shown:e,editable:t,commit:r,leave:s,onUnreadable:o}){let i=null,d=()=>{i=t(),n.value=i};function a(){if(i===null||n.value===i)return!0;let c=n.value,p=r(c);return p||o?.(c),d(),p}return n.addEventListener("focus",()=>{d(),n.select?.()}),n.addEventListener("change",a),n.addEventListener("blur",()=>{a(),i=null,n.value=e()}),n.addEventListener("keydown",c=>{c.key==="Enter"?(c.preventDefault(),a()?s?.():n.select?.()):c.key==="Escape"&&i!==null&&(c.preventDefault(),c.stopPropagation(),d(),s?.())}),{paint(){i===null?n.value=e():n.value===i&&d()}}}function js(n,e){let t=null,r=()=>{clearTimeout(t),t=null};n.addEventListener("pointerdown",s=>{if(s.button>0||n.disabled)return;let o=document.activeElement;o&&o!==n&&n.parentElement?.contains(o)&&o.blur(),r(),e();let i=()=>{if(n.disabled||!n.isConnected)return r();e(),t=setTimeout(i,70)};t=setTimeout(i,420)});for(let s of["pointerup","pointercancel","pointerleave","blur"])n.addEventListener(s,r);return n.addEventListener("click",s=>{s.detail===0&&e()}),n.addEventListener("contextmenu",s=>{s.preventDefault(),s.stopPropagation()}),r}var Ea=0;function Gt(n,e={}){let t={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...e},r=b=>Math.max(t.min,Math.min(t.max,b));t.value=r(t.value),t.default===void 0&&(t.default=t.value);let s=`es-slider-${++Ea}`,o=document.createElement("div");o.className="es-slider",o.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${s}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${s}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${s}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,n.replaceChildren(o);let i=b=>o.querySelector(b),d=i(".es-slider-label"),a=i(".es-slider-val"),c=i(".es-slider-track"),p=i(".es-slider-fill"),m=i(".es-slider-thumb"),u=i(".es-slider-ends"),g=[...o.querySelectorAll(".es-stepper")],l=()=>t.curve==="exp"&&t.min>0,h=b=>Number(b.toPrecision(12)),y=b=>{let S=l()?Math.log(b/t.min)/Math.log(t.max/t.min):(b-t.min)/(t.max-t.min||1);return Math.max(0,Math.min(1,S))},L=b=>{let S=t.curve==="int"?t.step||1:t.step;return r(h(S?t.min+Math.round((b-t.min)/S)*S:b))},N=b=>(b=Math.max(0,Math.min(1,b)),L(l()?t.min*(t.max/t.min)**b:t.min+b*(t.max-t.min))),w=()=>t.min<0&&t.max>0?y(0):.5,C=b=>t.format?t.format(b):t.curve==="int"?_n(b):Kt(b);function z(b){return!t.ends?.[0]||!t.ends?.[1]?"":b<.4?`, toward ${t.ends[0]}`:b>.6?`, toward ${t.ends[1]}`:", in the middle"}let T=()=>Math.max(Math.abs(t.min),Math.abs(t.max))<=2,R=()=>T()&&/%$/.test(C(t.value)),H=Ds(a,{shown:()=>C(t.value),editable:()=>t.parse||R()?C(t.value):_n(t.value),commit(b){if(t.disabled)return!0;let S=t.parse?null:Fs(b),I=t.parse?t.parse(b):S&&(R()||S.percent&&T()?S.value/100:S.value);return I==null||!Number.isFinite(I)?!1:(j(t.curve==="int"?L(I):r(I)),!0)},leave:()=>c.focus({preventScroll:!0}),onUnreadable:b=>t.onUnreadable?.(b)});function D(){let b=[t.min,t.max,t.default,t.value,N(.25),N(.5),N(.75)].map(S=>C(S).length);a.style.width=`calc(${Math.max(...b)+.5}ch + 12px)`}function B(){let b=y(t.value);o.hidden=!!t.hidden,o.classList.toggle("es-disabled",!!t.disabled),o.classList.toggle("es-bipolar",!!t.bipolar),o.classList.toggle("es-compact",!!t.compact),o.style.setProperty("--es-slider-hue",t.hue),o.style.setProperty("--es-slider-centre",`${w()*100}%`),d.textContent!==t.label&&(d.textContent=t.label);let S=t.bipolar?Math.min(b,w()):0;p.style.left=`${S*100}%`,p.style.width=`${(t.bipolar?Math.abs(b-w()):b)*100}%`,m.style.left=`${b*100}%`,c.setAttribute("aria-valuemin",String(t.min)),c.setAttribute("aria-valuemax",String(t.max)),c.setAttribute("aria-valuenow",String(t.value)),c.setAttribute("aria-valuetext",C(t.value)+z(b)),t.disabled?c.setAttribute("aria-disabled","true"):c.removeAttribute("aria-disabled"),a.readOnly=!!t.disabled,g[0].disabled=!!t.disabled||t.value<=t.min,g[1].disabled=!!t.disabled||t.value>=t.max,u.hidden=!(t.ends?.[0]||t.ends?.[1]),u.children[0].textContent=t.ends?.[0]??"",u.children[1].textContent=t.ends?.[1]??"",H.paint()}function j(b){t.disabled||b===t.value||(t.value=b,B(),t.onChange?.(t.value))}function J(b,S=!1){t.curve==="int"?j(r(h(t.value+b*(S?1:t.step||1)))):t.step?j(r(h(t.value+b*t.step*(S?.1:1)))):j(N(y(t.value)+b*(S?.25:1)/100))}function ne(){t.disabled||(t.onReset?t.onReset(t.default):j(r(t.default)))}let _=null,Q=b=>{_&&!_.contains(b.target)&&W(!1)};function W(b=!0){if(!_)return;let S=_;_=null,document.removeEventListener("pointerdown",Q,!0),S.remove(),b&&c.focus({preventScroll:!0})}function v(){if(t.disabled)return;W(!1),_=document.createElement("div"),_.className="es-slider-menu",_.setAttribute("role","menu"),_.setAttribute("aria-label",t.label);let b=(I,P)=>{let U=document.createElement("button");return U.type="button",U.tabIndex=-1,U.setAttribute("role","menuitem"),U.textContent=I,U.addEventListener("click",()=>{W(!1),P()}),_.append(U),U},S=b(`Reset to default (${C(t.default)})`,()=>{ne(),c.focus({preventScroll:!0})});b("Type a value",()=>a.focus()),_.addEventListener("keydown",I=>{let P=[..._.children],U=P.indexOf(document.activeElement);if(I.key==="Escape")W();else if(I.key==="Tab"){W();return}else if(I.key==="ArrowDown")P[(U+1)%P.length].focus();else if(I.key==="ArrowUp")P[(U-1+P.length)%P.length].focus();else if(I.key==="Home")P[0].focus();else if(I.key==="End")P.at(-1).focus();else return;I.preventDefault(),I.stopPropagation()}),document.addEventListener("pointerdown",Q,!0),o.append(_),S.focus({preventScroll:!0})}o.addEventListener("contextmenu",b=>{b.target===a&&document.activeElement===a||(b.preventDefault(),_||v())});let k=null;c.addEventListener("pointerdown",b=>{if(b.button>0||t.disabled)return;b.preventDefault(),k?.(),c.focus({preventScroll:!0});try{c.setPointerCapture(b.pointerId)}catch{}c.classList.add("es-dragging");let S=Math.max(40,c.getBoundingClientRect().width),I=y(t.value),P=b.clientX,U=b.clientY,ie=!1,oe=!1,O=setTimeout(()=>{ie||(G(),v())},650),q=V=>{if(V.pointerId!==b.pointerId)return;let de=Math.abs(V.clientX-b.clientX),he=Math.abs(V.clientY-b.clientY);if((de>3||he>3)&&(ie=!0),!ie)return;he>26&&he>de&&(oe=!0);let Pe=oe||V.shiftKey||V.altKey;c.classList.toggle("es-fine",Pe);let xe=V.clientX-P+(oe?U-V.clientY:0);P=V.clientX,U=V.clientY,I=Math.max(0,Math.min(1,I+xe*(Pe?.1:1)/S)),xe&&j(N(I))},G=V=>{V&&V.pointerId!==b.pointerId||(clearTimeout(O),c.classList.remove("es-dragging","es-fine"),c.removeEventListener("pointermove",q),c.removeEventListener("pointerup",G),c.removeEventListener("pointercancel",G),k=null)};k=G,c.addEventListener("pointermove",q),c.addEventListener("pointerup",G),c.addEventListener("pointercancel",G)});let A=0;o.addEventListener("wheel",b=>{let S=document.activeElement;if(!(t.disabled||S!==c&&S!==a||!b.deltaY)){if(b.preventDefault(),Math.abs(b.deltaY)>=50||b.deltaMode){A=0,J(b.deltaY<0?1:-1);return}A+=b.deltaY,Math.abs(A)>=24&&(J(A<0?1:-1),A=0)}},{passive:!1}),c.addEventListener("keydown",b=>{if(b.ctrlKey||b.metaKey)return;let S=b.key;if(S==="ArrowRight"||S==="ArrowUp")J(1,b.shiftKey);else if(S==="ArrowLeft"||S==="ArrowDown")J(-1,b.shiftKey);else if(S==="PageUp")J(10);else if(S==="PageDown")J(-10);else if(S==="Home")j(t.min);else if(S==="End")j(t.max);else if(S==="Backspace"||S==="Delete")ne();else if(S==="ContextMenu"||S==="F10"&&b.shiftKey)v();else return;b.preventDefault()});let M=g.map(b=>js(b,()=>J(Number(b.dataset.d))));return D(),B(),{el:o,get value(){return t.value},update(b){Object.assign(t,b),t.value=r(t.value),["min","max","step","curve","format","default"].some(S=>S in b)&&D(),B()},destroy(){k?.(),M.forEach(b=>b()),W(!1),o.remove()}}}var Ne=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],He=n=>(Math.round(n)%12+12)%12,Rs=n=>Math.floor(Math.round(n)/12)-1;function Hn(n){let e=Math.round((n-Math.round(n))*100),t=`${Ne[He(n)]}${Rs(n)}`;return Math.abs(e)<3?t:`${t} ${e>0?"+":"\u2212"}${Math.abs(e)}\xA2`}var kt=n=>n.replaceAll("\u266F"," sharp ").replaceAll("\u266D"," flat ").replace(/ +/g," ").trim(),Bs=n=>`${kt(Ne[He(n)])} ${Rs(n)}`;function Yt(n){return n.name?`${Ne[n.tonic]} ${n.name.toLowerCase()}`:[...n.pcs].map(e=>Ne[e]).join(", ")}function qs(n,e,t){let r=new Set(n.pcs),s=[];for(let o=Math.ceil(e);o<=Math.floor(t);o++)r.has(He(o))&&s.push(o);return s}var _s="http://www.w3.org/2000/svg",Un=18,$a=28,za=12,Ta=24,Hs=.6,Na={pcs:[0,1,2,3,4,5,6,7,8,9,10,11],tonic:null},Re=(n,e,t)=>Math.max(e,Math.min(t,n)),ue=(n,e,t="")=>{let r=document.createElement(n);return r.className=e,r.textContent=t,r},tt=(n,e)=>n.reduce((t,r,s)=>Math.abs(r-e)<Math.abs(n[t]-e)?s:t,0),Wn=n=>n.stability===null?1:Re((n.stability??60)/100,0,1),Ia=0;function Us(n,e={}){let t={ribbons:[],bend:1,glide:90,label:"Ribbons",showStability:!0,thread:!0,backdrop:null,feel:null,hidden:!1,onNote:null,onStability:null,onHead:null,...e},r=`ribbons${++Ia}`,s=ue("div","es-ribbons"),o=ue("div","es-ribbons-board"),i=ue("div","es-ribbons-stability"),d=ue("p","es-sr-only");o.setAttribute("role","group"),d.id=`${r}-help`,s.append(o,d,i),n.replaceChildren(s);let a=new Map,c=[],p=[0,0];function m(){for(let v of[...a.keys()])j(v);for(let v of c)v.slider?.destroy();s.hidden=!!t.hidden,o.setAttribute("aria-label",t.label),o.style.setProperty("--es-ribbons-n",String(Math.max(1,t.ribbons.length))),u(),g(),o.replaceChildren(),i.replaceChildren(),i.hidden=!t.showStability,c=t.ribbons.map((v,k)=>{let A=ue("div","es-ribbon"),M=ue(t.onHead?"button":"div","es-ribbon-head"),b=ue("div","es-ribbon-surface");t.onHead&&(M.type="button",M.setAttribute("aria-haspopup","dialog"),M.addEventListener("click",()=>t.onHead?.(k))),b.tabIndex=0,b.setAttribute("role","slider"),b.setAttribute("aria-orientation","vertical"),b.setAttribute("aria-describedby",d.id),A.append(M,b),o.append(A);let S={k,r:v,el:A,head:M,surface:b,targets:[],vt:[],v0:0,centre:null,marks:[],cursor:null,slider:null,byKeys:!1};return t.showStability&&(S.slider=Gt(i.appendChild(ue("div","")),{label:`${v.name} stability`,min:0,max:100,step:1,value:v.stability??60,compact:!0,format:I=>`${Math.round(I)}%`,onChange:I=>{S.r={...S.r,stability:I},t.ribbons=t.ribbons.map((P,U)=>U===k?S.r:P),y(S),t.onStability?.(k,I);for(let[P,U]of a)U.k===k&&B(P,U)}})),ne(S),l(S),S}),p=h()}function u(){o.style.gridTemplateColumns=t.ribbons.some(v=>v.aside)?t.ribbons.map(v=>`minmax(44px, ${v.aside?".72fr":"1fr"})`).join(" "):""}function g(){d.textContent=`Up and down arrows choose a note. Hold Space or Enter to play it; while it plays, up and down glide to the next note and left and right ${t.bend?"bend":"brighten"}. Escape lets go.`}function l(v,k=null){let{r:A}=v,M=A.set??Na;v.targets=A.targets?[...A.targets]:qs(M,A.low,A.high),v.targets.length||(v.targets=[Math.round((A.low+A.high)/2)]),v.cursor=k===null?Math.floor(v.targets.length/2):tt(v.targets,k);let b=A.words??(A.set?Yt(A.set):A.targets?"":"every pitch"),S=A.tag??(A.set?A.set.name??Ne[A.set.tonic]:"");v.head.replaceChildren(ue("span","es-ribbon-name",A.name),ue("span","es-ribbon-set",S)),t.onHead&&v.head.setAttribute("aria-label",[A.name,b].filter(Boolean).join(": ")),v.surface.setAttribute("aria-label",[`${A.name} ribbon`,b].filter(Boolean).join(", ")),v.el.classList.toggle("es-aside",!!A.aside),v.el.classList.toggle("es-steps",!!A.targets),v.el.classList.toggle("es-ribbon-look",!!A.look);for(let[I,P]of Object.entries(A.look??{}))v.el.style.setProperty(`--es-ribbon-${I}`,P);v.slider&&(v.slider.update({label:`${A.name} stability`,value:A.stability??60}),v.slider.el.parentElement.hidden=A.stability===null),y(v)}let h=()=>[c[0]?.surface.clientWidth||0,c[0]?.surface.clientHeight||0];function y(v){let k=v.targets,A=v.surface.clientHeight||300;if(v.v0=0,v.vt=k,k.length>1&&A/k.length<za){let q=k[k.length-1],G=v.centre??k[v.cursor],V=Re(G-Un/2,k[0],Math.max(k[0],q-Un)),de=V+Un;v.v0=k.findIndex(he=>he>=V-1e-6),v.vt=k.filter(he=>he>=V-1e-6&&he<=de+1e-6)}for(let q of v.surface.querySelectorAll(".es-ribbon-back, .es-ribbon-tick, .es-ribbon-pill, .es-ribbon-more"))q.remove();let M=v.vt.length,b=A/M,S=!!v.r.targets,I=new Set(S?[]:v.r.guides??[]),P=S?null:v.r.set?.tonic??null;if(t.backdrop||t.thread){let q=document.createElementNS(_s,"svg");q.setAttribute("class",`es-ribbon-back${t.backdrop?"":" es-ribbon-thread"}`),q.setAttribute("aria-hidden","true"),v.surface.prepend(q),(t.backdrop??L)(v,q)}let U=q=>(M-q-.5)*b,ie=new Set,oe=q=>He(v.vt[q])===P?0:I.has(He(v.vt[q]))?1:2;for(let q of v.vt.map((G,V)=>V).sort((G,V)=>oe(G)-oe(V)||G-V))(b>=$a||oe(q)<2)&&[...ie].every(G=>Math.abs(U(q)-U(G))>=Ta)&&ie.add(q);v.marks=v.vt.map((q,G)=>{let V=ue("span",`es-ribbon-tick${He(q)===P?" es-tonic":""}`);if(V.style.top=`${(1-(G+.5)/M)*100}%`,V.style.height=`${Math.max(3,Wn(v.r)*b)}px`,V.setAttribute("aria-hidden","true"),v.surface.append(V),!ie.has(G))return{tick:V,pill:null};let de=ue("span","es-ribbon-pill");de.style.top=V.style.top,de.setAttribute("aria-hidden","true");let[he,Pe]=N(v,q);return de.append(ue("b","",he),ue("small","",Pe)),v.surface.append(de),{tick:V,pill:de}});let O=(q,G,V,de)=>{if(!q)return;let he=ue("span",`es-ribbon-more ${G}`,`${V} ${q}${v.surface.clientWidth<80?"":` ${de}`}`);he.setAttribute("aria-hidden","true"),v.surface.append(he)};O(k.length-v.v0-M,"es-up","\u25B2","higher"),O(v.v0,"es-down","\u25BC","lower"),w(v),C(v)}function L(v,k){k.setAttribute("viewBox","0 0 100 400"),k.setAttribute("preserveAspectRatio","none");let A=v.vt.length,M=400/A,b=Wn(v.r),S=b*M/2,I=(1-b)*34,P=O=>400-(O+.5)*M,U=O=>Number(O.toFixed(2)),ie=`M50 400L50 ${U(P(0)+S)}`;for(let O=0;O<A;O++){ie+=`L50 ${U(P(O)-S)}`;let q=P(O)-S,G=P(O+1)+S;if(O===A-1||I===0)continue;let V=U(50+I*((v.v0+O)%2?-1:1));ie+=`C${V} ${U(q-(q-G)*.3)} ${V} ${U(G+(q-G)*.3)} 50 ${U(G)}`}let oe=document.createElementNS(_s,"path");oe.setAttribute("d",`${ie}L50 0`),oe.setAttribute("vector-effect","non-scaling-stroke"),k.append(oe)}function N(v,k){if(v.r.names)return v.r.names(k);let A=Ne[He(k)];return[A,Hn(k).slice(A.length)]}function w(v){let k=v.targets.length,A=v.cursor,{surface:M}=v,b=(S,I)=>{M.getAttribute(S)!==I&&M.setAttribute(S,I)};b("aria-valuemin","1"),b("aria-valuemax",String(k)),b("aria-valuenow",String(A+1)),b("aria-valuetext",`${v.r.names?v.r.names(v.targets[A]).filter(Boolean).map(kt).join(", "):Bs(v.targets[A])}, note ${A+1} of ${k}${a.has(`k${v.k}`)?", playing":""}`),M.classList.toggle("es-by-keys",v.byKeys),v.marks.forEach((S,I)=>{for(let P of[S.tick,S.pill])P?.classList.toggle("es-chosen",v.byKeys&&I===A-v.v0)})}function C(v){let k=new Set;for(let A of a.values()){if(A.k!==v.k)continue;let M=v.r.targets?A.base:A.pitch,b=tt(v.vt,M);Math.abs(v.vt[b]-M)<.05&&k.add(b)}v.marks.forEach((A,M)=>{for(let b of[A.tick,A.pill])b?.classList.toggle("es-held",k.has(M))})}function z(v,k){v.vt.length===v.targets.length||[...a.values()].some(A=>A.k===v.k&&A.pointer)||k>v.vt[0]+3&&k<v.vt[v.vt.length-1]-3||(v.centre=k,y(v))}function T(v,k){let A=v.vt,M=A.length;if(M===1)return A[0];let b=Re(k,0,M-1),S=Math.min(M-2,Math.floor(b)),I=b-S,P=Wn(v.r)/2;return I<=P?A[S]:I>=1-P?A[S+1]:A[S]+(A[S+1]-A[S])*(I-P)/(1-2*P)}function R(v){let k=c[v.k],A=k.surface.getBoundingClientRect(),M=A.width||1,b=A.height||1,S=k.vt.length,I=Re(v.pointer?(1-(v.y-A.top)/b)*S-.5+v.landed:k.cursor-k.v0,0,S-1),P=v.pointer?v.x-v.x0:0,U=v.pointer?Re(P/Math.max(40,M/2),-1,1):v.side,ie=v.pointer?T(k,I):k.targets[k.cursor],oe=t.feel?.({place:I,side:U,dx:P,width:M,across:v.pointer?(v.x-A.left)/M:.5,keys:!v.pointer,pen:!!v.pen,pressure:v.force},k)??{base:ie,pitch:ie+U*t.bend,timbre:Math.min(1,.45+.55*Math.abs(U)),press:v.force};v.base=oe.base,v.pitch=oe.pitch===null?null:oe.pitch+v.lag,v.timbre=oe.timbre,v.press=oe.press;let O=v.pointer?(v.y-A.top)/b:1-(tt(k.vt,v.base)+.5)/S,q=v.pointer?(v.x-A.left)/M:.5+U*.35;v.dot.style.top=`${Re(O,0,1)*100}%`,v.dot.style.left=`${Re(q,0,1)*100}%`,v.read.style.top=v.dot.style.top,v.read.textContent=v.pitch===null?"no note":Hn(v.pitch),C(k)}function H(v,k,A){A.sent={pitch:A.pitch,timbre:A.timbre,press:A.press},t.onNote?.({type:v,id:`${r}-${k}`,ribbon:A.k,...A.sent,press:v==="off"?0:A.press})}function D(v,k,A){let M={k:k.k,side:0,lag:0,landed:0,force:Hs,...A,dot:ue("span","es-ribbon-finger"),read:ue("span","es-ribbon-read")};for(let b of[M.dot,M.read])b.setAttribute("aria-hidden","true"),k.surface.append(b);a.set(v,M),R(M),w(k),H("on",v,M)}function B(v,k){R(k),!(k.pitch===null==(k.sent.pitch===null)&&Math.abs(k.pitch-k.sent.pitch)<.002&&Math.abs(k.timbre-k.sent.timbre)<.01&&Math.abs(k.press-k.sent.press)<.01)&&H("move",v,k)}function j(v){let k=a.get(v),A=k&&c[k.k];k&&(a.delete(v),k.dot.remove(),k.read.remove(),H("off",v,k),k.pointer&&(A.cursor=tt(A.targets,k.base),z(A,k.base)),C(A),w(A),a.size||Q())}function J(v,k,A){if(k.lag=0,R(k),A===null||k.pitch===null){B(v,k);return}let M=A-k.pitch,b=performance.now(),S=k.run={};if(!M)return;if(!(t.glide>0)){H("move",v,k);return}k.lag=M,R(k);let I=P=>{if(a.get(v)!==k||k.run!==S)return;let U=Re((P-b)/t.glide,0,1);k.lag=M*(1-U)**2,R(k),H("move",v,k),U<1&&requestAnimationFrame(I)};requestAnimationFrame(I)}function ne(v){let{surface:k,k:A}=v,M=`k${A}`;k.addEventListener("pointerdown",b=>{if(!(b.button>0)){b.preventDefault(),v.byKeys=!1,k.focus({preventScroll:!0}),v.byKeys=!1,w(v);try{k.setPointerCapture?.(b.pointerId)}catch{}j(b.pointerId),D(b.pointerId,v,{pointer:!0,x:b.clientX,y:b.clientY,x0:b.clientX,pen:b.pointerType==="pen",force:_(b)})}}),k.addEventListener("pointermove",b=>{let S=a.get(b.pointerId);S&&(Object.assign(S,{x:b.clientX,y:b.clientY,force:_(b)}),B(b.pointerId,S))});for(let b of["pointerup","pointercancel","lostpointercapture"])k.addEventListener(b,S=>j(S.pointerId));k.addEventListener("focus",()=>{v.byKeys=!0,w(v)}),k.addEventListener("blur",()=>{j(M),v.byKeys=!1,w(v)}),k.addEventListener("keydown",b=>{if(b.altKey||b.ctrlKey||b.metaKey)return;let S=a.get(M),I=v.targets.length-1,P={ArrowUp:v.cursor+1,ArrowDown:v.cursor-1,Home:0,End:I}[b.key];if(P!==void 0){let U=S?.pitch;v.cursor=Re(P,0,I),z(v,v.targets[v.cursor]),S&&J(M,S,U)}else if(b.key===" "||b.key==="Enter")!b.repeat&&!S&&(z(v,v.targets[v.cursor]),D(M,v,{pointer:!1}));else if((b.key==="ArrowLeft"||b.key==="ArrowRight")&&S)S.side=b.key==="ArrowRight"?1:-1,B(M,S);else if(b.key==="Escape"&&S)j(M);else return;b.preventDefault(),v.byKeys=!0,w(v)}),k.addEventListener("keyup",b=>{let S=a.get(M);S&&(b.key===" "||b.key==="Enter"?j(M):(b.key==="ArrowLeft"||b.key==="ArrowRight")&&(S.side=0,B(M,S)))})}let _=v=>v.pointerType==="pen"&&v.pressure>0?v.pressure:Hs;function Q(){let v=h();a.size||v.every((k,A)=>Math.abs(k-p[A])<2)||(p=v,c.forEach(y))}let W=typeof ResizeObserver=="function"?new ResizeObserver(Q):null;return W?.observe(o),m(),{el:s,get state(){return{...t}},update(v){if(Object.assign(t,v),!(c.length===t.ribbons.length&&Object.keys(v).every(M=>["ribbons","bend","glide","feel","onNote","onStability"].includes(M)))){m();return}if(g(),!v.ribbons)return;u();let A=new Map([...a].map(([M,b])=>[M,b.pitch]));c.forEach((M,b)=>{let S=!M.r.targets==!t.ribbons[b].targets?M.targets[M.cursor]:null;M.r=t.ribbons[b],l(M,S)});for(let[M,b]of a){let{vt:S,surface:I}=c[b.k];if(b.pointer&&!c[b.k].r.targets){let P=I.getBoundingClientRect();b.landed=tt(S,b.base)-((1-(b.y-P.top)/(P.height||1))*S.length-.5)}J(M,b,A.get(M))}},release(){for(let v of[...a.keys()])j(v)},refresh(v){for(let[k,A]of[...a])(v===void 0||A.k===v)&&B(k,A)},quiet(v){let k=new Set(v);for(let[A,M]of a)M.dot.classList.toggle("es-quiet",k.has(`${r}-${A}`))},ghost(v,k=400){let A=c.find(({r:S})=>v>=S.low-.5&&v<=S.high+.5);if(!A)return;let M=A.marks[tt(A.vt,v)],b=[M.tick,M.pill].filter(Boolean);for(let S of b)S.classList.add("es-ghost");setTimeout(()=>{for(let S of b)S.classList.remove("es-ghost")},k)},destroy(){W?.disconnect();for(let v of[...a.keys()])j(v);for(let v of c)v.slider?.destroy();s.remove()}}}var Oa=(n,e)=>{let t=Math.abs(n).toFixed(e);return Number(t)===0?t:(n>0?"+":"\u2212")+t},Pa={breath:{label:"Breath",token:"breath",cc:2},expression:{label:"Expression",token:"expr",cc:11},pressure:{label:"Pressure",token:"pressure"},slide:{label:"Slide",token:"slide",cc:74},bend:{label:"Bend",token:"bend",min:-2,max:2,centre:0,format:n=>`${Oa(n,1)} st`,words:n=>{let e=Math.abs(n).toFixed(1);return e==="0.0"?"none":`${e.replace(".0","")} ${e==="1.0"?"semitone":"semitones"} ${n>0?"up":"down"}`}},velocity:{label:"Velocity",token:"vel"}},Fa={min:0,max:127,centre:null,target:null,cc:null,value:null,format:null,words:null,whenSent:!1,hidden:!1};function Vn(n,e={}){let t=Pa[e.dimension],r={label:"",...Fa,...t,...e},s=w=>{let C=document.createElement("span");return C.className=w,C},o=document.createElement("div");o.className="es-meter",o.setAttribute("role","meter"),t&&(o.style.setProperty("--es-meter-dot",`var(--es-dim-${t.token})`),o.style.setProperty("--es-meter-ink",`var(--es-ink-${t.token})`));let i=s("es-meter-name"),d=s("es-meter-label"),a=s("es-meter-bar"),c=s("es-meter-fill"),p=s("es-meter-centre"),m=s("es-meter-target"),u=s("es-meter-value"),g=s("es-meter-cc");i.append(s("es-meter-dot"),d),a.append(c,p,m),o.append(i,a,u,g),n.replaceChildren(o);let l=()=>typeof r.value=="number"&&Number.isFinite(r.value),h=w=>r.format?r.format(w):r.max-r.min>=10?String(Math.round(w)).replace("-","\u2212"):Kt(w),y=w=>r.max===r.min?0:(Math.min(r.max,Math.max(r.min,w))-r.min)/(r.max-r.min)*100;function L(){o.hidden=!!r.hidden||!!r.whenSent&&!l();let w=l()?r.value:null,C=w===null?"\u2013":h(w);u.textContent!==C&&(u.textContent=C);let z=r.target===null?"":`, asked for ${r.words?r.words(r.target):h(r.target)}`,T=(w===null?"nothing sent yet":r.words?r.words(w):C)+z;o.getAttribute("aria-valuetext")!==T&&o.setAttribute("aria-valuetext",T);let R=r.centre===null?0:y(r.centre),H=w===null?R:y(w);o.setAttribute("aria-valuenow",String(w===null?r.centre??r.min:Math.min(r.max,Math.max(r.min,w)))),c.style.left=`${Math.min(R,H)}%`,c.style.width=`${Math.abs(H-R)}%`}function N(){d.textContent=r.label,o.setAttribute("aria-label",r.label),o.setAttribute("aria-valuemin",String(r.min)),o.setAttribute("aria-valuemax",String(r.max)),g.textContent=r.cc===null?"":`CC ${r.cc}`,r.cc===null?o.removeAttribute("aria-description"):o.setAttribute("aria-description",`CC ${r.cc}`),p.hidden=r.centre===null,p.style.left=`${r.centre===null?0:y(r.centre)}%`,m.hidden=r.target===null,m.style.left=`${r.target===null?0:y(r.target)}%`,u.style.minWidth=`${Math.max(7,h(r.min).length,h(r.max).length)}ch`,L()}return N(),{el:o,get value(){return l()?r.value:null},get text(){return`${r.label}, ${o.getAttribute("aria-valuetext")}`},update(w){Object.assign(r,w),Object.keys(w).every(C=>C==="value")?L():N()},destroy(){o.remove()}}}function Ws(n,e,t,{wrap:r=!0,cols:s=0,axis:o="both"}={}){if(t<=0)return null;let i=g=>r?(g%t+t)%t:Math.max(0,Math.min(t-1,g)),d=n==="ArrowRight",a=n==="ArrowLeft",c=n==="ArrowDown",p=n==="ArrowUp";if(n==="Home")return 0;if(n==="End")return t-1;if(s>0)return d?i(e+1):a?i(e-1):c?e+s<t?e+s:r?e%s:e:p?e-s>=0?e-s:r?Da(e%s,s,t):e:null;let m=o!=="vertical",u=o!=="horizontal";return m&&d||u&&c?i(e+1):m&&a||u&&p?i(e-1):null}function Da(n,e,t){let r=n;for(;r+e<t;)r+=e;return r}var ja=0;function Vs(n,e={}){let t={label:"",tabs:[],selected:null,bar:!1,hidden:!1,onChange:null,...e},r=`es-tabs-${++ja}`,s=document.createElement("div");s.setAttribute("role","tablist"),n.replaceChildren(s);let o=[],i=()=>t.tabs.filter(p=>!p.disabled);function d(){i().some(p=>p.id===t.selected)||(t.selected=i()[0]?.id??null),o=t.tabs.map(p=>{let m=document.createElement("button");return m.type="button",m.className="es-tab",m.id=`${r}-${p.id}`,m.textContent=p.label,m.disabled=!!p.disabled,m.setAttribute("role","tab"),m.addEventListener("click",()=>c(p.id)),p.panel&&(p.panel.id||=`${m.id}-panel`,p.panel.setAttribute("role","tabpanel"),p.panel.setAttribute("aria-labelledby",m.id),m.setAttribute("aria-controls",p.panel.id)),m}),s.replaceChildren(...o)}function a(){s.className=`es-tabs es-tabs-wrap${t.bar?" es-tabs-bar":""}`,s.hidden=!!t.hidden,s.setAttribute("aria-label",t.label),t.tabs.forEach((p,m)=>{let u=p.id===t.selected;o[m].setAttribute("aria-selected",String(u)),o[m].tabIndex=u?0:-1,p.panel&&(p.panel.hidden=!u)})}function c(p){p!==t.selected&&(t.selected=p,a(),t.onChange?.(p))}return s.addEventListener("keydown",p=>{let m=o.filter(l=>!l.disabled),u=m.indexOf(document.activeElement),g=u<0?null:Ws(p.key,u,m.length,{axis:"horizontal"});g!==null&&(p.preventDefault(),c(t.tabs[o.indexOf(m[g])].id),m[g].focus())}),d(),a(),{el:s,get selected(){return t.selected},update(p){let m=s.contains(document.activeElement);Object.assign(t,p),(p.tabs||"selected"in p)&&d(),a(),m&&o.find(u=>u.tabIndex===0)?.focus()},destroy(){s.remove()}}}var Xt=Math.PI*2;function Ra(n){let e=new Set;for(let t=0;t<12;t++)n>>t&1&&e.add(t);return e}function St(n){let e=0;for(let t of n)e|=1<<t;return e}var Ba=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function nt(n,e,t,r){return[n+t*Math.sin(r),e-t*Math.cos(r)]}function qa(n,e,t,r,s,o){let[i,d]=nt(n,e,r,s),[a,c]=nt(n,e,r,o),[p,m]=nt(n,e,t,o),[u,g]=nt(n,e,t,s);return`M ${i} ${d} A ${r} ${r} 0 0 1 ${a} ${c} L ${p} ${m} A ${t} ${t} 0 0 0 ${u} ${g} Z`}var Mt="http://www.w3.org/2000/svg";function _a(n,e){let t=n.ownerDocument?.activeElement;return t&&t!==n&&n.contains(t)?t.dataset?.[e]:void 0}function Ks(n,e={}){let t={pcs:new Set,root:null,labels:"note",names:null,colorByPc:!1,size:240,onToggle:null,...s(e)},r=document.createElementNS(Mt,"svg");r.setAttribute("viewBox","0 0 240 240"),r.setAttribute("role","group"),r.setAttribute("aria-label","Pitch-class ring"),n.replaceChildren(r);function s(a){let c={...a};return c.pcs!==void 0&&(c.pcs=typeof c.pcs=="number"?Ra(c.pcs):new Set(c.pcs)),c}function o(){let a=_a(r,"pc");r.style.width=`${t.size}px`,r.style.height=`${t.size}px`;let c=120,p=120,m=112,u=74,g=[];for(let l=0;l<12;l++){let h=(l-.5)*(Xt/12)+.012,y=(l+.5)*(Xt/12)-.012,L=t.pcs.has(l),N=document.createElementNS(Mt,"path");N.setAttribute("d",qa(c,p,u,m,h,y)),N.setAttribute("fill",L?t.colorByPc?`var(--es-pc-${l})`:"var(--es-accent)":"var(--es-bg-sunken)"),N.setAttribute("stroke",L?"var(--es-border-strong)":"var(--es-border)"),N.setAttribute("stroke-width","1"),N.dataset.pc=String(l),t.onToggle&&(N.setAttribute("role","button"),N.setAttribute("tabindex","0"),N.setAttribute("aria-pressed",String(L)),N.style.cursor="pointer",N.addEventListener("click",()=>t.onToggle(l,!L)),N.addEventListener("keydown",C=>{(C.key==="Enter"||C.key===" ")&&(C.preventDefault(),t.onToggle(l,!L))}));let w=document.createElementNS(Mt,"title");if(w.textContent=i(l),N.appendChild(w),g.push(N),t.labels!=="none"){let[C,z]=nt(c,p,(m+u)/2,l*Xt/12),T=document.createElementNS(Mt,"text");T.setAttribute("x",C),T.setAttribute("y",z),T.setAttribute("text-anchor","middle"),T.setAttribute("dominant-baseline","central"),T.setAttribute("font-size","15"),T.setAttribute("font-family","var(--es-font-sans)"),T.setAttribute("fill",L?d(l):"var(--es-fg-muted)"),T.setAttribute("pointer-events","none"),T.textContent=i(l),g.push(T)}if(t.root===l){let[C,z]=nt(c,p,u-12,l*Xt/12),T=document.createElementNS(Mt,"circle");T.setAttribute("cx",C),T.setAttribute("cy",z),T.setAttribute("r","5"),T.setAttribute("fill","var(--es-fg)"),T.setAttribute("role","img"),T.setAttribute("aria-label",`root ${i(l)}`),g.push(T)}}r.replaceChildren(...g),a!==void 0&&r.querySelector(`[data-pc="${a}"]`)?.focus()}function i(a){return t.names?.has(a)?t.names.get(a):t.labels==="pc"?String(a):Ba[a]}function d(a){return t.colorByPc?"var(--es-bg)":"var(--es-accent-fg)"}return o(),{update(a){Object.assign(t,s(a)),o()},get pcs(){return new Set(t.pcs)},get mask(){return St(t.pcs)},destroy(){r.remove()}}}var Zt=[{id:"major-pentatonic",name:"Major pentatonic",steps:[0,2,4,7,9]},{id:"minor-pentatonic",name:"Minor pentatonic",steps:[0,3,5,7,10]},{id:"blues",name:"Blues",steps:[0,3,5,6,7,10]},{id:"major",name:"Major",steps:[0,2,4,5,7,9,11]},{id:"dorian",name:"Dorian",steps:[0,2,3,5,7,9,10]},{id:"mixolydian",name:"Mixolydian",steps:[0,2,4,5,7,9,10]},{id:"natural-minor",name:"Natural minor",steps:[0,2,3,5,7,8,10]},{id:"harmonic-minor",name:"Harmonic minor",steps:[0,2,3,5,7,8,11]},{id:"whole-tone",name:"Whole tone",steps:[0,2,4,6,8,10]},{id:"chromatic",name:"Chromatic",steps:[0,1,2,3,4,5,6,7,8,9,10,11]}];function Jt(n,e=0){let t=Zt.find(r=>r.id===n);return{pcs:t.steps.map(r=>(r+e)%12).sort((r,s)=>r-s),tonic:e,name:t.name}}function Ha(n,e){let t=St(n),r=Zt.find(s=>St(s.steps.map(o=>(o+e)%12))===t);return{pcs:[...n].sort((s,o)=>s-o),tonic:e,name:r?.name}}var Ua=n=>Zt.find(e=>e.name===n.name)?.id??"",Wa=0;function Gs(n,e={}){let t={label:"Set",title:"The set you play in",hint:"Touch the ring to put a note in or take it out.",disabled:!1,hidden:!1,onChange:null,set:Jt("major-pentatonic",0),...e},r=`es-set-${++Wa}`,s=document.createElement("div");s.className="es-set",s.innerHTML=`
    <button type="button" class="es-set-btn" aria-haspopup="dialog"><span class="es-set-name"></span><span class="es-set-num"></span></button>
    <dialog class="es-dialog es-set-dialog" aria-labelledby="${r}">
      <h2 id="${r}"></h2>
      <p class="es-note es-set-hint"></p>
      <div class="es-set-body">
        <div class="es-set-ring"></div>
        <div>
          <label class="es-field">Named set <select class="es-control es-set-named">${Zt.map(l=>`<option value="${l.id}">${l.name}</option>`).join("")}<option value="">Your own</option></select></label>
          <label class="es-field">Tonic <select class="es-control es-set-tonic">${Ne.map((l,h)=>`<option value="${h}">${l}</option>`).join("")}</select></label>
          <p class="es-note es-set-words" role="status"></p>
        </div>
      </div>
      <div class="es-row"><button type="button" class="es-btn es-primary es-big es-set-done">Done</button></div>
    </dialog>`,n.replaceChildren(s);let o=l=>s.querySelector(l),i=o(".es-set-btn"),d=o("dialog"),a=o(".es-set-named"),c=o(".es-set-tonic"),p=Ks(o(".es-set-ring"),{size:220,onToggle:(l,h)=>{let y=new Set(t.set.pcs);h?y.add(l):y.delete(l),y.size&&u(Ha(y,t.set.tonic))}});a.addEventListener("change",()=>a.value?u(Jt(a.value,t.set.tonic)):g()),c.addEventListener("change",()=>{let l=Number(c.value),h=l-t.set.tonic;u({...t.set,tonic:l,pcs:[...t.set.pcs].map(y=>(y+h+12)%12).sort((y,L)=>y-L)})}),i.addEventListener("click",m),o(".es-set-done").addEventListener("click",()=>d.close());function m(){!d.open&&!t.disabled&&(d.showModal?d.showModal():d.setAttribute("open",""))}function u(l){t.set=l,g(),t.onChange?.(l)}function g(){let l=St(t.set.pcs),h=Yt(t.set),y=[...t.set.pcs].map(L=>Ne[L]).join(", ");s.hidden=!!t.hidden,i.disabled=!!t.disabled,o(".es-set-name").textContent=h,o(".es-set-num").textContent=`PCS ${l}`,i.setAttribute("aria-label",`${t.label}: ${kt(h)}, set number ${l}. Change`),o("h2").textContent=t.title,o(".es-set-hint").textContent=t.hint,a.value=Ua(t.set),c.value=String(t.set.tonic),o(".es-set-words").textContent=`${y} \xB7 set number ${l}`,p.update({pcs:t.set.pcs,root:t.set.tonic})}return g(),{el:s,get set(){return t.set},update(l){Object.assign(t,l),g()},open:m,destroy(){p.destroy(),s.remove()}}}function Ys(n,e={}){let t={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...e},r=document.createElement("button");r.type="button",r.className="es-toggle";let s=document.createElement("span"),o=document.createElement("span");o.className="es-toggle-state",r.append(s,o),n.replaceChildren(r);function i(){r.hidden=!!t.hidden,r.disabled=!!t.disabled,r.setAttribute("aria-pressed",String(!!t.pressed)),r.setAttribute("aria-label",`${t.label}, ${t.words[t.pressed?1:0]}`),s.textContent=t.label,o.textContent=t.words[t.pressed?1:0],o.style.minWidth=`${Math.max(...t.words.map(d=>d.length))}ch`}return r.addEventListener("click",()=>{t.pressed=!t.pressed,i(),t.onChange?.(t.pressed)}),i(),{el:r,get pressed(){return!!t.pressed},update(d){Object.assign(t,d),i()},destroy(){r.remove()}}}var Va=0;function Xs(n,e={}){let t={label:"",showLabel:!1,oneRow:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...e},r=`es-seg-${++Va}`,s=document.createElement("div");s.className="es-seg-field";let o=document.createElement("span");o.id=r;let i=document.createElement("div");i.className="es-seg",i.setAttribute("role","radiogroup"),i.setAttribute("aria-labelledby",r),s.append(o,i),i.addEventListener("scroll",()=>p(),{passive:!0});let d=typeof ResizeObserver=="function"?new ResizeObserver(()=>m()):null;d?.observe(i),n.replaceChildren(s);let a=()=>t.options.map(l=>typeof l=="object"?l:{value:l,label:String(l)}),c=[];function p(){if(!t.oneRow)return;let l=i.scrollLeft>1,h=i.scrollLeft+i.clientWidth<i.scrollWidth-1;i.dataset.more=l&&h?"both":l?"left":h?"right":""}function m(){if(!t.oneRow)return;let l=c.find(h=>h.checked)?.parentElement;if(l&&i.scrollWidth>i.clientWidth){let h=l.offsetLeft-28,y=l.offsetLeft+l.offsetWidth+28;h<i.scrollLeft?i.scrollLeft=h:y>i.scrollLeft+i.clientWidth&&(i.scrollLeft=y-i.clientWidth)}p()}function u(){c=a().map((l,h)=>{let y=document.createElement("label");y.className="es-seg-item";let L=document.createElement("input");L.type="radio",L.name=r,L.value=String(h);let N=document.createElement("span");return N.className="es-seg-face",N.textContent=l.label??String(l.value),l.title&&(y.title=l.title),L.addEventListener("change",()=>{!L.checked||l.value===t.value||(t.value=l.value,m(),t.onChange?.(t.value))}),y.append(L,N),L}),i.replaceChildren(...c.map(l=>l.parentElement))}function g(){s.hidden=!!t.hidden,o.textContent=t.label,o.className=t.showLabel?"es-seg-label":"es-sr-only",t.disabled?i.setAttribute("aria-disabled","true"):i.removeAttribute("aria-disabled"),i.classList.toggle("es-one-row",!!t.oneRow),a().forEach((l,h)=>{c[h].checked=l.value===t.value,c[h].disabled=!!(t.disabled||l.disabled)}),m()}return u(),g(),{el:s,get value(){return t.value},update(l){let h=c.indexOf(document.activeElement);Object.assign(t,l),l.options&&u(),g(),l.options&&h>=0&&(c.find(y=>y.checked)??c[0])?.focus()},destroy(){d?.disconnect(),s.remove()}}}var Ka=300,rt=(n,e)=>n.dispatchEvent(new Event(e,{bubbles:!0}));function Ga(n,e){let t=n.getAttribute("aria-label");if(t)return t;if(!e)return n.title||n.id;let r=e.cloneNode(!0);for(let s of r.querySelectorAll("input, select, output, svg"))s.remove();return r.textContent.replace(/\s+/g," ").trim().replace(/\s*:$/,"")}function Kn(n,e){let t=n.closest("label"),r=t&&t.querySelectorAll("input, select, textarea, button").length===1,s=!t&&n.id?[...n.getRootNode().querySelectorAll("label")].find(c=>c.htmlFor===n.id)??null:null,o=e.label??Ga(n,t??s),i=document.createElement("div"),d=document.createElement("div");i.className=`es-form-field${e.className?` ${e.className}`:""}`;let a=r?t:n;if(r&&(t.id&&(i.id=t.id),t.className&&(i.className+=` ${t.className}`)),i.hidden=!!(r&&t.hidden),r)for(let c of t.attributes)(c.name.startsWith("data-")||c.name==="style")&&i.setAttribute(c.name,c.value);return a.replaceWith(i),n.classList.add("es-native"),n.tabIndex=-1,i.append(d,n),s&&s.remove(),{box:i,slot:d,label:o}}function Ya(n,e,t){let r=Object.getPrototypeOf(n),s=null;for(;r&&!(s=Object.getOwnPropertyDescriptor(r,e));)r=Object.getPrototypeOf(r);return s?.set?(Object.defineProperty(n,e,{configurable:!0,get(){return s.get.call(this)},set(o){s.set.call(this,o),t()}}),()=>{delete n[e]}):()=>{}}function Gn(n,e,t,{sync:r,props:s,focus:o}){let i=s.map(a=>Ya(n,a,r)),d=new MutationObserver(r);d.observe(n,{attributes:!0,childList:!0,subtree:!0,attributeFilter:["min","max","step","disabled","hidden","title","aria-label","selected"]});for(let a of["input","change"])n.addEventListener(a,r);return n.focus=a=>o()?.focus(a),r(),{el:e,field:n,control:t,sync:r,destroy(){d.disconnect();for(let a of i)a();for(let a of["input","change"])n.removeEventListener(a,r);delete n.focus,t.destroy()}}}var Ue=(n,e)=>n===null||n===""||!Number.isFinite(Number(n))?e:Number(n);function Yn(n,e={}){let{className:t,...r}=e,{box:s,slot:o,label:i}=Kn(n,e),d=Ue(n.value,0),c=n.step==="any"?null:Ue(n.getAttribute("step"),1),p=c!==null&&Number.isInteger(c)&&Number.isInteger(Ue(n.min,0));n.type==="range"&&(n.step="any");let m=!1,u=null,g=Gt(o,{step:c,curve:p?"int":"lin",default:d,value:d,min:Ue(n.min,0),max:Ue(n.max,100),...r,label:i,onChange:h=>{m=!0,n.value=String(h),rt(n,"input"),m=!1,clearTimeout(u),u=setTimeout(()=>{m=!0,rt(n,"change"),m=!1,l()},Ka),r.onChange?.(h)}});function l(){if(m)return;let h={min:Ue(n.min,r.min??0),max:Ue(n.max,r.max??100),value:Ue(n.value,g.value),disabled:n.disabled,hidden:n.hidden};g.update(h),n.title&&(g.el.title=n.title)}return Gn(n,s,g,{sync:l,props:["value"],focus:()=>g.el.querySelector("[role=slider]")})}function Xa(n,e={}){let{className:t,...r}=e,{box:s,slot:o,label:i}=Kn(n,e),d=Ys(o,{...r,label:i,pressed:n.checked,onChange:c=>{n.checked=c,rt(n,"input"),rt(n,"change"),r.onChange?.(c)}});return Gn(n,s,d,{sync:()=>{d.update({pressed:n.checked,disabled:n.disabled,hidden:n.hidden}),(n.title||n.dataset.title)&&(d.el.title=n.title);let c=n.getAttribute("aria-describedby");c&&d.el.setAttribute("aria-describedby",c)},props:["checked"],focus:()=>d.el})}function Ja(n,e={}){let{className:t,...r}=e,{box:s,slot:o,label:i}=Kn(n,e),d=()=>[...n.options].map(m=>({value:m.value,label:r.words?.[m.value]??m.textContent,title:m.title,disabled:m.disabled})),a="",c=Xs(o,{showLabel:!0,...r,label:i,options:d(),value:n.value,onChange:m=>{n.value=m,rt(n,"input"),rt(n,"change"),r.onChange?.(m)}});return Gn(n,s,c,{sync:()=>{let m=d(),u=JSON.stringify(m),g={value:n.value,disabled:n.disabled,hidden:n.hidden};c.update(u===a?g:{...g,options:m}),a=u,n.title&&(c.el.title=n.title)},props:["value","selectedIndex"],focus:()=>c.el.querySelector("input:checked")??c.el.querySelector("input")})}function Js(n,e={}){let t={};for(let r of[...n.querySelectorAll("input, select")]){let s=e[r.id];if(s===!1||r.classList.contains("es-native")||r.closest(".es-slider, .es-seg, .es-toggle, .es-range"))continue;let o=typeof s=="object"?s:{},i=null;r.tagName==="SELECT"?s==="strip"||o.strip?i=Ja(r,o):r.classList.add("es-control"):r.type==="range"||r.type==="number"?i=Yn(r,o):r.type==="checkbox"?i=Xa(r,o):["text","search","url"].includes(r.type)&&r.classList.add("es-control"),i&&r.id&&(t[r.id]=i)}return t}var ai=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],ve=n=>ai[(Math.round(n)%12+12)%12]+(Math.floor(Math.round(n)/12)-1);function ii(n,{legato:e=!1}={}){let t=n.range.low,r=n.range.high,s=Math.max(t,Math.min(r-7,Ke(n).note)),o=e&&n.kind==="sustained",i=[],d=.05;for(let[a,c]of[0,2,4,5,7,4,2].entries()){let p=Math.min(r,s+c);i.push({t:d,end:d+(o?.38:.34),n:p,vel:70+c*4,...o?{legato:a>0}:{}}),d+=.36}return i.push({t:d,end:d+1.4,n:s,vel:96,...o?{legato:!0}:{}}),i}function ro(n,e){if(e==="forward"||!n.length)return n;let t=Math.max(...n.map(o=>o.end)),r=[...n].sort((o,i)=>o.t-i.t),s=r.map((o,i)=>({...o,t:t-o.end,end:t-o.t,...o.legato!==void 0?{legato:!!r[i+1]?.legato}:{},...o.press?{press:o.press.map(d=>({t:o.end-o.t-d.t,v:d.v})).reverse()}:{}})).reverse();return e==="reverse"?s:[...n,...s.map(o=>({...o,t:o.t+t,end:o.end+t}))]}var li=(n,e)=>{if(e==="forward")return n;let t=Float32Array.from(n).reverse();if(e==="reverse")return t;let r=new Float32Array(2*n.length);return r.set(n),r.set(t,n.length),r},so=4e3,ci={legato:!0};function di(n){let e=[];for(let t of n){t.legato!==void 0&&e.push({t:t.t-.001,midi:[176,68,t.legato?127:0]}),t.press||e.push({t:t.t-.001,midi:[176,11,127]}),e.push({t:t.t,midi:[144,Math.round(t.n),t.vel??100]}),e.push({t:t.end,midi:[128,Math.round(t.n),0]});for(let r of t.press??[])e.push({t:t.t+r.t,midi:[176,11,Math.round(r.v*127)]})}return e.sort((t,r)=>t.t-r.t)}var pi=n=>n===0?"as heard":`${n>0?"+":"\u2212"}${Math.abs(n).toFixed(2)}`;function oo(n){let e=f=>document.getElementById(f),t=ks({app:"fieldwork",idle:"Choose a study, then press play or touch a ribbon."}),r=t.shell;e("studySlot").className="fw-slot",e("studySlot").removeAttribute("id"),t.slot.append(document.querySelector(".fw-slot")),Js(e("fieldwork"),{hear:"strip",probeRange:"strip",labBudget:"strip",labNote:!1,exNote:{format:f=>ve(f)},exVel:{format:f=>String(Math.round(f))},exTime:{format:f=>`${f.toFixed(2)} s`}});let s=f=>t.say(f),o=f=>{e("status").textContent=f,s(f)},i=null,d=null,a=null,c=[],p=[],m=null,u=null,g=null,l=null,h=null,y=!1,L=null,N=[],w=(f,x,E)=>n.save(f,x,E);async function C(){return i?(i.state==="suspended"&&await i.resume(),i):(i=new AudioContext,d||(d=await n.makeVoice(i),T()),i)}async function z(){return d?(i?.state==="suspended"&&await i.resume(),d):(n.voiceNeedsContext===!1?(d=await n.makeVoice(null),T()):await C(),d)}function T(){if(d){a&&d.post({study:a});for(let[f,x]of Object.entries(Ye()))x&&d.post({control:[f,x]});e("legato").checked&&d.post({legato:!0}),e("useShape").checked||d.post({useShape:!1})}}let R=f=>d?.post({midi:f});async function H(f){await z(),d.post({stop:!0}),d.post({schedule:di(f)})}function D(){d?.post({stop:!0});try{L?.stop()}catch{}L=null,clearTimeout(ir),sn(!1)}let B=()=>(a?.name??"study").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"study",j=()=>a?`${a.heard.notes} notes \xB7 ${ve(a.range.low)}\u2013${ve(a.range.high)}`:"";function J(){if(!a){t.setCurrent({label:"No study open",detail:"",changed:!1});return}t.setCurrent({label:a.name,detail:j(),changed:y})}function ne(f=!0){y=f,J()}function _(f=null){if(r){t.setStatus({input:"Host MIDI",output:"Host audio"});return}let x=f??{sample:"Sample study",file:"Study file",audio:`Audio file${c.length===1?"":"s"}`,probe:"Probe recording",handoff:"From another piece"}[h]??"Computer keys";t.setStatus({input:l&&!f?`${x} \xB7 MIDI in`:x,output:"This browser"})}function Q(f,x,E){w(f,E,x)}t.setContinue([{label:"Play this study in Menagerie",note:"A copy opens there as a study sound; this study stays here",shellLabel:n.handoffs?"Keep this study for Menagerie":"Export this study for Menagerie\u2026",shellNote:n.handoffs?"Kept in the suite library; Menagerie offers it when it next opens":"Saves a study file to open in Menagerie",unavailable:()=>a?null:"Open or learn a study first",run:()=>Bn("menagerie",{from:"fieldwork",kind:"fieldwork-study",name:a.name,detail:`${j()} \xB7 ${a.route==="open"?"open":"private"}`,filename:`${B()}.study.json`,mime:"application/json",text:JSON.stringify(Et())},{saveFile:Q,library:n.handoffs??null})},{label:"Make sounds from this study in the Lab",note:"A copy opens there: match it on Menagerie's engines, breed from it",shellLabel:n.handoffs?"Keep this study for the Lab":"Export this study for the Lab\u2026",shellNote:n.handoffs?"Kept in the suite library; the Lab offers it when it next opens":"Saves a study file to open in the Lab",unavailable:()=>a?null:"Open or learn a study first",run:()=>Bn("lab",{from:"fieldwork",kind:"fieldwork-study",name:a.name,detail:`${j()} \xB7 ${a.route==="open"?"open":"private"}`,filename:`${B()}.study.json`,mime:"application/json",text:JSON.stringify(Et())},{saveFile:Q,library:n.handoffs??null})},{label:"Export the study",note:"A .study.json file, with its route",shellLabel:"Export the study\u2026",unavailable:()=>a?null:"Open or learn a study first",run:()=>br()}]);function W(f,x,E){let $=N.find(F=>F.study===f);$||($={id:`s${N.length+1}-${Date.now().toString(36)}`,study:f,label:x??f.name,kind:E},N.push($)),v($.id)}function v(f){let x=e("studyPick");x.replaceChildren(...N.map(E=>Object.assign(document.createElement("option"),{value:E.id,textContent:E.label}))),N.length||x.append(Object.assign(document.createElement("option"),{value:"",textContent:"None open"})),f&&(x.value=f),e("studyList").replaceChildren(...N.map(E=>{let $=document.createElement("li"),F=document.createElement("button"),K=document.createElement("span");return F.type="button",F.className="es-list-row",F.dataset.id=E.id,F.setAttribute("aria-current",String(E.id===x.value)),K.textContent=E.label,F.append(K),F.onclick=()=>{e("studyPick").value=E.id,e("studyPick").onchange()},$.append(F),$}))}e("studyPick").onchange=()=>{let f=N.find(x=>x.id===e("studyPick").value);!f||f.study===a||(a&&(a.controls=Ye()),D(),O(f.study,{kind:f.kind??"file"}),s(`Opened ${f.study.name}: ${j()}.`))},e("newStudy").onclick=()=>dn("bring",!0),e("openStudyBtn").onclick=()=>e("studyFile").click(),e("studyFile").addEventListener("change",async f=>{let x=f.target.files[0];x&&k(x,await x.text()),f.target.value=""});async function k(f,x){let E=ws(x);if(E==="fieldwork-study")try{let $=JSON.parse(x);return await q($.envelope?$.payload:$)}catch($){return s(`${f.name} didn't open: ${$.message}`),!1}return E==="menagerie-preset"?(t.confirm(`${f.name} is a Menagerie sound, not a study \xB7 nothing changed \xB7 the Lab breeds from sounds`),!1):(s(`${f.name} isn't a Fieldwork study (it reads as ${E==="unknown"?"something else":E}) \xB7 nothing changed.`),!1)}let A=e("drop");A.addEventListener("dragover",f=>{f.preventDefault(),A.classList.add("over")}),A.addEventListener("dragleave",()=>A.classList.remove("over")),A.addEventListener("drop",f=>{f.preventDefault(),A.classList.remove("over"),I([...f.dataTransfer.files])}),e("files").addEventListener("change",f=>I([...f.target.files]));function M(){let f=e("sourceUrl").value.trim()||null;return{licence:e("licence").value,source:{name:e("sourceName").value.trim()||null,url:f},instrument:e("instrument").value.trim()||null}}function b(){let f=M(),{route:x}=Rt({kind:"audio",title:"a recording",licence:f.licence,source:f.source,about:{description:f.instrument??"a recording"}});S(e("declaredRoute"),x)}for(let f of["licence","sourceName","sourceUrl","instrument"])e(f).addEventListener("input",b),e(f).addEventListener("change",b);function S(f,x){f.textContent=x??"none",f.className=`route ${x??""}`.trim()}async function I(f){if(!f.length)return;let x=await C();o(`Listening to ${f.length} file${f.length===1?"":"s"}\u2026`),await new Promise($=>setTimeout($,20));let E=M();c=[],p=[],m=null,u=null;for(let $ of f)try{let F=await $.arrayBuffer(),K=await x.decodeAudioData(F.slice(0)),ee=P(K),Y={...Jr($.name),...E.instrument?{instrument:E.instrument}:{},description:$.name},X={kind:"audio",title:$.name,licence:E.licence,source:E.source,about:Y,bytes:$.size,mediaType:$.type||null,gathered:{by:"fieldwork page"}},{route:ae,reasons:me}=Rt(X),fe=jt({...X,route:ae,sha256:await U(F)});me.length&&(fe.about.privateBecause=me),p.push(fe),c.push(It(ee,K.sampleRate,{id:fe.id,title:$.name,licence:fe.licence,route:ae,...Y}))}catch(F){o(`Couldn't read ${$.name}: ${F.message}`)}h="audio",ie(f[0].name.replace(/\.[^.]+$/,""))}function P(f){let x=f.length,E=new Float32Array(x);for(let $=0;$<f.numberOfChannels;$++){let F=f.getChannelData($);for(let K=0;K<x;K++)E[K]+=F[K]/f.numberOfChannels}return E}async function U(f){let x=await crypto.subtle.digest("SHA-256",f);return[...new Uint8Array(x)].map(E=>E.toString(16).padStart(2,"0")).join("")}function ie(f){let x;try{x=Je(c,{name:f})}catch(F){o(F.message);return}let E=p.length>0&&p.every(F=>F.route==="open");x.route=E?"open":"private",x.licence=E?"CC0-1.0":"NOASSERTION",x.localOnly=!E,x.clair=zn(x),x.words=$n(x),x.ratings=[],g=c.find(F=>!F.meta.articulation||F.meta.articulation==="note")??c[0];let $=oe(g);$.length&&(x.check=Kr(g.samples,Cn(x,$,{sampleRate:g.sampleRate,tail:.5}),g.sampleRate)),O(x,{kind:h,keepSources:!0}),ne(!0),o(`Learned ${x.name} from ${x.heard.notes} note${x.heard.notes===1?"":"s"}. Teaching the shape model\u2026`),setTimeout(()=>{if(a===x)try{_r(x,c),x.zones.length>=3&&(x.shape.fillIn=qr(c,{epochs:20})),d?.post({study:x}),Pe(),o(`Learned ${x.name} from ${x.heard.notes} note${x.heard.notes===1?"":"s"}, with a shape model.`)}catch(F){o(`Learned ${x.name}; no shape model (${F.message}).`)}},50)}let oe=f=>f.notes.filter(x=>x.pitch!==null).map(x=>({t:x.t0,end:x.t1,n:x.pitch,vel:f.meta.velocity??100}));function O(f,{kind:x="file",keepSources:E=!1}={}){a=f,E||(c=[],p=[],m=null,g=null),a.ratings??=[],a.words??=$n(a),a.clair??=zn(a),h=x,xe=Math.max(0,a.zones.indexOf(Ke(a))),pn(a.controls??{},{toVoice:!1}),d?.post({study:a});for(let[$,F]of Object.entries(Ye()))d?.post({control:[$,F]});W(a,x==="sample"?`${a.name} (sample)`:a.name,x),y=!1,Pe()}async function q(f,{kind:x="file"}={}){return f?.format!=="fieldwork-study"?(s("That file isn't a Fieldwork study \xB7 nothing changed."),!1):(O(f,{kind:x}),n.voiceNeedsContext===!1&&await z(),s(`Opened ${a.name}: ${j()}. Press play, or touch a ribbon.`),!0)}async function G(){let f=await q(await n.sampleStudy(),{kind:"sample"});return f&&pn({...a.controls??{},...ci},{toVoice:!0}),f}e("sample").onclick=()=>G();let V=[],de=null;function he(){clearTimeout(de),de=null,e("startOver").textContent="Start over",e("startOver").classList.remove("armed")}e("startOver").onclick=()=>{if(!a){V=[],s("Nothing to clear: bring a sound to start.");return}if(!de){e("startOver").textContent="Press again to start over",e("startOver").classList.add("armed"),de=setTimeout(()=>{he(),s("Start over cancelled: nothing was cleared.")},so),s(`Press Start over again within ${so/1e3} seconds to clear ${a.name}${y?" and its changes not kept":""}.`);return}he();let f=a.name,x=y,E=N.findIndex($=>$.study===a);E>=0&&N.splice(E,1),d?.post({stop:!0}),a=null,c=[],p=[],m=null,g=null,V=[],y=!1,v(),Pe(),t.confirm(`Cleared ${f}${x?", with changes not kept":""} \xB7 bring a sound, or open the sample study, to start again`,[{label:"Open the sample study",run:()=>G()}])},e("startOver").addEventListener("blur",()=>{de&&he()});function Pe(){let f=!!a;if(e("saveStudy").disabled=!f,rn.update({unavailable:f?null:"Open a study first"}),e("heardAt").hidden=!f,ur.update({hidden:!f}),e("saveEntries").disabled=!p.length,J(),_(),!f){e("studyName").textContent="No study open",e("summary").textContent="Open the sample study, open a study file, or bring a sound.",e("noSource").hidden=!0,e("sourceRouteWords").textContent="",ar(!1),S(e("sourceRoute"),null),e("sourceLine").textContent="",e("check").textContent="",e("credits").textContent="",S(e("route"),null),e("routeWhy").textContent="",e("travels").textContent="",e("words").replaceChildren(),e("explore").hidden=!0,e("rateClose").hidden=!0,e("saveProbe").hidden=!0;for(let Y of["rateClose","rateSound"])e(Y).querySelectorAll("button").forEach(X=>X.remove());return}e("studyName").textContent=a.name,e("summary").textContent=`Study \xB7 a ${a.kind} sound, learned from ${a.heard.notes} notes (${ve(a.range.low)} to ${ve(a.range.high)})`,ao(),fr();let x=!!g;ar(x),e("noSource").hidden=x,e("rateClose").hidden=!x;let E=a.learnedFrom??[],$=[...new Set(E.map(Y=>Y.title??Y.id))];S(e("sourceRoute"),a.route==="open"?"open":"private"),e("sourceRouteWords").textContent=a.route==="open"?"May be shared.":"Stays on this computer.",e("sourceLine").textContent=x?`${c.length} recording${c.length===1?"":"s"} here`:$.length?`Learned from ${$.slice(0,2).join(", ")}${$.length>2?` and ${$.length-2} more`:""}`:"",e("credits").textContent=a.credits?.length?a.credits.join("; "):"",e("check").textContent=a.check?`${a.check.score}/100`:"",e("check").title=a.check?`Colour off by ${a.check.colour} dB on average, level by ${a.check.envelope} dB.`:"";let F=e("words");F.replaceChildren();for(let Y of a.words){let X=document.createElement("p");X.innerHTML='<b></b>: <span></span> <span></span><br><span class="try"></span>',X.children[0].textContent=Y.about,X.children[1].textContent=Y.heard,X.children[2].textContent=Y.lesson,X.querySelector(".try").textContent=`Try it: ${Y.tryIt}`,F.append(X)}io(),sr("rateClose","fit"),sr("rateSound","sound");let K=a.route==="open";S(e("route"),K?"open":"private");let ee=p.flatMap(Y=>Y.about?.privateBecause??[]);e("routeWhy").textContent=K?"Every source is public domain or CC0, with its source named: what was learned may be shared.":ee.length?`Because ${[...new Set(ee)].slice(0,2).join("; ")}.`:"It stays on this computer.",e("travels").textContent=`What travels: the study (${a.zones?.length??0} zones${a.shape?", its shape model":""}, its words and Clair patch)${p.length?`; catalogue entries for ${p.length} recording${p.length===1?"":"s"}`:""}. Recordings stay where they are.`,e("saveProbe").hidden=!m}let xe=0;function ao(){let f=a.zones,x=a.range.low-2,E=a.range.high+2,$=f.map(Y=>Y.levelDb??0),F=Math.min(...$),K=Math.max(...$);e("heardNotes").textContent=`${f.length} note${f.length===1?"":"s"}, ${ve(a.range.low)} to ${ve(a.range.high)}`,e("heardLow").textContent=ve(x),e("heardHigh").textContent=ve(E),e("heardLine").replaceChildren(...f.map(Y=>{let X=document.createElement("i");return X.style.left=`${((Y.pitch??Y.note)-x)/(E-x)*100}%`,X}));let ee=f.map((Y,X)=>X).sort((Y,X)=>f[Y].note-f[X].note);e("heardMap").replaceChildren(...ee.map(Y=>{let X=f[Y],ae=document.createElement("button"),me=document.createElement("span"),fe=document.createElement("i");return ae.type="button",ae.className="fw-note",ae.dataset.i=String(Y),me.textContent=ve(X.note),fe.style.setProperty("--lv",`${Math.round(15+((X.levelDb??0)-F)/Math.max(1,K-F)*85)}%`),ae.setAttribute("aria-label",`${ve(X.note)}${X.levelDb===void 0?"":`, heard at ${Math.round(X.levelDb)} dB`}`),ae.append(me,fe),ae.onclick=()=>rr(Y,!0),ae})),rr(xe,!1)}function rr(f,x){xe=Math.max(0,Math.min(a.zones.length-1,f)),[...e("heardLine").children].forEach((E,$)=>E.classList.toggle("on",$===xe));for(let E of e("heardMap").children){let $=Number(E.dataset.i)===xe;E.setAttribute("aria-pressed",String($)),E.tabIndex=$?0:-1}a.shape&&(e("exNote").value=String(a.zones[xe].note)),x&&(At(),D(),H([{t:.02,end:.9,n:a.zones[xe].note,vel:Math.round(a.zones[xe].velocity??90)}]))}e("heardMap").onkeydown=f=>{let x=[...e("heardMap").children],E=x.indexOf(document.activeElement),$={ArrowRight:E+1,ArrowDown:E+1,ArrowLeft:E-1,ArrowUp:E-1,Home:0,End:x.length-1}[f.key];if(E<0||$===void 0)return;f.preventDefault();let F=x[Math.max(0,Math.min(x.length-1,$))];F.focus(),F.click()};function io(){let f=e("explore");if(f.hidden=!a.shape,a.shape){let x=e("exNote");x.min=String(a.range.low-12),x.max=String(a.range.high+12),x.value=String(a.zones[xe].note);let E=a.shape.fillIn;e("fillIn").textContent=E?.rows.length?`Tested on notes it never heard: the shape model's colour was ${E.model} dB off on average, the study's blend ${E.study} dB off.`:""}At()}for(let f of["exNote","exVel","exTime"])e(f).addEventListener("input",()=>At());e("useShape").addEventListener("change",async f=>{await z(),d.post({useShape:f.target.checked})});function At(){let f=e("harmonics"),x=null;try{x=f.getContext?.("2d")??null}catch{x=null}if(!a)return;let E=a.zones[xe]??Ke(a),$=`Harmonics at ${ve(E.note)}, in dB.`;if(a.shape){let se=Number(e("exNote").value),Me=Number(e("exVel").value),Ve=Number(e("exTime").value),zt=ft(a.shape,{pitch:se,velocity:Me,t:Ve,loudness:0}),hn=Math.max(...zt.harm),yr=Mn(a,se),xo=Math.max(...yr);E={harm:Array.from(zt.harm,ct=>ct-hn),attackDelta:Array.from(yr,(ct,yo)=>ct-xo-(zt.harm[yo]-hn)),noise:Array.from(zt.noise,ct=>ct-hn),noiseAttack:new Array(le.length).fill(-120)},$=`${ve(se)}, velocity ${Math.round(Me)}, ${Ve.toFixed(2)} s in: the shape model (filled), the study's blend (outline).`}f.setAttribute("aria-label",`Harmonics and noise of ${a.name}: ${$}`),e("portrait").textContent=$;let F=f.clientWidth,K=f.clientHeight,ee=globalThis.devicePixelRatio||1;if(!x||!F||!K)return;f.width=Math.round(F*ee),f.height=Math.round(K*ee),x.setTransform(ee,0,0,ee,0,0),x.clearRect(0,0,F,K);let Y=getComputedStyle(f),X=se=>Y.getPropertyValue(se).trim(),ae=X("--es-fg-muted")||Y.color,me=X("--es-ink-expr")||ae,fe=X("--es-ink-breath")||ae,Se=6,Fe=-66,re=se=>K-20-(Math.max(Fe,Math.min(Se,se))-Fe)/(Se-Fe)*(K-40),we=40,be=F*.72/we;x.font=`500 11px ${X("--es-font-mono")||"monospace"}`,x.fillStyle=ae,x.fillText("harmonics",6,14);for(let se=0;se<we;se++){let Me=E.harm[se];Me>-110&&(x.fillStyle=me,x.fillRect(6+se*be,re(Me),be-2,K-20-re(Me)));let Ve=Me+(E.attackDelta[se]??0);Me>-110&&(x.strokeStyle=ae,x.strokeRect(6+se*be,re(Ve),be-2,1)),((se+1)%(be<12?10:5)===0||se===0)&&(x.fillStyle=ae,x.fillText(String(se+1),6+se*be,K-6))}let lt=F*.76,ke=le.length,Xe=F*.23/ke,xr=Math.ceil(34/Xe);x.fillStyle=ae,x.fillText("noise",lt,14);for(let se=0;se<ke;se++){let Me=E.noise[se],Ve=E.noiseAttack[se];Me>-110&&(x.fillStyle=fe,x.fillRect(lt+se*Xe,re(Me),Xe-2,K-20-re(Me))),Ve>-110&&(x.strokeStyle=ae,x.strokeRect(lt+se*Xe,re(Ve),Xe-2,1)),se%xr===0&&se+xr<=ke+1&&(x.fillStyle=ae,x.fillText(le[se]>=1e3?`${le[se]/1e3}k`:String(le[se]),lt+se*Xe,K-6))}}globalThis.addEventListener?.("resize",()=>At());function sr(f,x){let E=e(f);E.querySelectorAll("button").forEach(F=>F.remove());let $=a.ratings.find(F=>F.on===x)?.value??0;for(let F=1;F<=5;F++){let K=document.createElement("button");K.className="es-btn es-small",K.textContent="\u2605".repeat(F),K.setAttribute("aria-label",`${F} of 5`),K.setAttribute("aria-pressed",String(F===$)),K.onclick=()=>{a.ratings=a.ratings.filter(ee=>ee.on!==x),a.ratings.push({on:x,value:F,by:"you",at:new Date().toISOString()}),p=p.map(ee=>Xr(ee,x==="fit"?"labels":"sound",F)),E.querySelectorAll("button").forEach((ee,Y)=>ee.setAttribute("aria-pressed",String(Y+1===F))),ne(!0)},E.append(K)}}async function lo(f,x){let E=await C(),$=E.createBuffer(1,f.length,x);$.copyToChannel(f,0);try{L?.stop()}catch{}let F=E.createBufferSource();F.buffer=$,F.connect(E.destination),F.start(),L=F}let or={phrase:"A phrase",demo:"Its articulations",clair:"As Clair",source:"The source",study:"The study on its notes"};function ar(f){let x=e("hear").value,E=Object.keys(or).filter($=>f||!["source","study"].includes($));e("hear").replaceChildren(...E.map($=>Object.assign(document.createElement("option"),{value:$,textContent:or[$]}))),e("hear").value=E.includes(x)?x:"phrase",nn()}let co={phrase:"A short phrase around the note it heard most.",demo:"Soft to loud, slurred, staccato, a swell, a long note.",clair:"The same articulations on Clair, with the patch this study suggests.",source:"The recording it was learned from.",study:"The study playing the source's own notes, to compare."};function nn(){e("hearWords").textContent=a?co[e("hear").value]:""}e("hear").onchange=()=>{nn(),Qe(qe)&&Lt()};let We="forward",qe=Wt(),ir=null,at=0,rn=Os(e("transport"),{direction:We,state:qe,loop:null,clock:null,label:"Hear the study",onDirection:f=>{We=f,rn.update({direction:We}),Qe(qe)&&Lt()},onToggle:()=>lr()});function sn(f){Qe(qe)!==f&&(qe=Ls(qe,{type:"toggle"}),rn.update({state:qe}))}function lr(){if(Qe(qe)){at++,D(),s("Paused.");return}if(!a){s("Open a study first.");return}Lt()}Ps(()=>lr());async function Lt(){let f=e("hear").value,x=++at,E={forward:"",reverse:", turned around",pingpong:", there and back"}[We];D(),sn(!0);let $=0,F="";if(f==="phrase"||f==="demo"){let K=e("legato").checked&&a.kind==="sustained",ee=ro(f==="phrase"?ii(a,{legato:K}):En(a),We);$=Math.max(...ee.map(Y=>Y.end))+.4,await H(ee),F=f==="phrase"?`Playing a ${K?"slurred ":""}phrase on ${a.name}${E}.`:`Playing ${a.name}'s articulations: soft to loud, slurred, staccato, a swell, a long note${E}.`}else if(f==="clair"){let K=await C(),{playClair:ee}=await Promise.resolve().then(()=>(no(),to));if(x!==at)return;let Y=ro(En(a),We).map(({t:X,end:ae,n:me,vel:fe})=>({t:X,end:ae,n:me,vel:fe}));$=Math.max(...Y.map(X=>X.end))+.4,L=await ee(K,Y,{patch:a.clair}),F=`Playing ${a.name}'s articulations on Clair${E}.`}else if(g){let K=f==="source"?g.samples:Cn(a,oe(g),{sampleRate:g.sampleRate,controls:Ye()}),ee=li(K,We);$=ee.length/g.sampleRate,await lo(ee,g.sampleRate),F=f==="source"?`Playing the source${E}.`:`Playing the study on the source's notes${E}.`}x===at&&(ir=setTimeout(()=>{x===at&&(L=null,sn(!1))},$*1e3),s(F))}e("noSourceDemo").onclick=()=>{a&&(e("hear").value="demo",nn(),Lt())};let cr=Object.fromEntries([["breath",{dimension:"breath"}],["expression",{dimension:"expression"}],["vibrato",{label:"Vibrato",cc:1}],["slide",{dimension:"slide"}],["bend",{dimension:"bend"}]].map(([f,x])=>{let E=document.createElement("div");return e("meters").append(E),[f,Vn(E,{...x,whenSent:!0})]})),dr={1:"vibrato",2:"breath",11:"expression",74:"slide"};function pr([f,x,E]){if((f&240)===176&&dr[x])cr[dr[x]].update({value:E});else if((f&240)===224){let $=((E<<7|x)-8192)/8192*2;cr.bend.update({value:Math.abs($)<.005?null:$})}}let Ct=f=>{let x=Math.max(0,Math.min(16383,Math.round(8192+f/2*8192))),E=[224,x&127,x>>7];R(E),pr(E)},Le=new Map;async function po(f){if(a)if(f.type==="on"){let x=Math.round(f.pitch);if(Le.set(f.id,x),await z(),Le.get(f.id)!==x)return;Le.size===1&&Ct(f.pitch-x),R([144,x,100])}else if(f.type==="move"){let x=Le.get(f.id);if(x===void 0||!d)return;let E=f.pitch-x;if(Le.size===1&&Math.abs(E)<=2){Ct(E);return}let $=Math.round(f.pitch);if($===x)return;Le.set(f.id,$),R([176,68,127]),Le.size===1&&Ct(f.pitch-$),R([144,$,100]),R([128,x,0]),R([176,68,e("legato").checked?127:0])}else{let x=Le.get(f.id);if(x===void 0)return;Le.delete(f.id),R([128,x,0]),Le.size||Ct(0)}}let on=Jt("chromatic",0),fi=Gs(e("playSet"),{label:"The ribbons hold",set:on,title:"The notes the ribbons hold",hint:"A ribbon glides between them, and rests on each.",onChange:f=>{f.pcs.length&&(on=f,fr())}}),hr=[80,40],ur=Us(e("surface"),{ribbons:[],bend:0,label:"Play the study",onNote:po,onStability:(f,x)=>{hr[f]=x}});function fr(){let{low:f,high:x}=a.range,E=Math.max(f+Math.min(12,(x-f)/2),Math.min(x-Math.min(12,(x-f)/2),Ke(a).note))|0,$=(F,K,ee,Y)=>({name:K,tag:`${ve(ee)} to ${ve(Y)}`,set:on,low:ee,high:Math.max(ee+5,Y),stability:hr[F]});ur.update({label:`Play ${a.name}`,ribbons:[$(0,"Lower",Math.round(Math.max(f,E-12)),E),$(1,"Upper",E,Math.round(Math.min(Math.max(x,E+5),E+12)))]})}let an={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},it=0,ln=new Set,ho=f=>f?.closest?.("input:not([type=range]):not([type=checkbox]):not([type=radio]), select, textarea");addEventListener("keydown",async f=>{if(!a||f.repeat||f.metaKey||f.ctrlKey||f.altKey||ho(f.target))return;let x=f.key.toLowerCase();if(x==="z"){it=Math.max(-36,it-12);return}if(x==="x"){it=Math.min(36,it+12);return}if(!(x in an))return;await z();let E=60+it+an[x];ln.add(x+E),R([144,E,100])}),addEventListener("keyup",f=>{let x=f.key.toLowerCase();if(x in an)for(let E of[...ln])E.startsWith(x)&&(ln.delete(E),R([128,Number(E.slice(x.length)),0]))});let uo={brightness:["darker","brighter"],breath:["less noise","more noise"],attack:["shorter","longer"],release:["shorter","longer"],vibrato:["none","twice as deep"],stretch:["less","bell-like"]},fo={brightness:"slide",breath:"breath",attack:"pressure",release:"pressure",vibrato:"bend",stretch:"expr"};for(let[f,x]of Object.entries(Ft)){let E=Object.assign(document.createElement("input"),{type:"range",min:"-1",max:"1",step:"0.01",value:"0",id:`ctl-${f}`,title:x.what});e("controls").append(E),E.oninput=async()=>{let $=Number(E.value);a&&(a.controls=Ye(),ne(!0)),await z(),d.post({control:[f,$]})},Yn(E,{label:x.label,default:0,bipolar:!0,format:pi,hue:`var(--es-ink-${fo[f]})`,ends:uo[f],parse:$=>{let F=$.trim().toLowerCase();if(F==="as heard")return 0;let K=Number(F.replace("\u2212","-").replace(",","."));return F===""||!Number.isFinite(K)?null:K}})}let Ye=()=>Object.fromEntries(Object.keys(Ft).map(f=>[f,Number(e(`ctl-${f}`)?.value??0)]));e("legato").onchange=async f=>{await z(),d.post({legato:f.target.checked})},e("midiAsk").onclick=async()=>{try{l=await navigator.requestMIDIAccess(),cn(e("midiOut"),[...l.outputs.values()].map(x=>[x.id,x.name])),cn(e("midiIn"),[["","All inputs"],...[...l.inputs.values()].map(x=>[x.id,x.name])]),mo()}catch{o("This browser didn't give access to MIDI. Brave and other Chromium browsers do.")}try{(await navigator.mediaDevices.getUserMedia({audio:!0})).getTracks().forEach($=>$.stop());let E=(await navigator.mediaDevices.enumerateDevices()).filter($=>$.kind==="audioinput");cn(e("audioIn"),E.map($=>[$.deviceId,$.label||"Audio input"]))}catch{o("No access to an audio input, so a probe can't record.")}let f=!!(e("midiOut").options.length&&e("audioIn").options.length);e("probe").disabled=!f,e("inputCheck").disabled=!f,_()};function cn(f,x){f.replaceChildren(...x.map(([E,$])=>Object.assign(document.createElement("option"),{value:E,textContent:$}))),f.disabled=!x.length}function mo(){for(let f of l.inputs.values())f.onmidimessage=async x=>{let E=e("midiIn").value;E&&f.id!==E||a&&(x.data[0]&240)!==240&&(pr(x.data),await z(),R(Array.from(x.data)))}}async function mr(f,x,E){let $=await C(),F=l.outputs.get(e("midiOut").value),K=e("audioIn").selectedOptions[0]?.textContent??"audio input";_(`Microphone \xB7 ${K}`);let ee=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:e("audioIn").value},echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),Y=$.createMediaStreamSource(ee),X=new AudioWorkletNode($,"fieldwork-recorder"),ae=[];X.port.onmessage=re=>ae.push(re.data),Y.connect(X),X.port.postMessage({on:!0});let me=performance.now()+400;for(let re of f){let we=me+re.t*1e3;F.send([144,re.n,re.vel],we);for(let be of re.press??[])F.send([176,11,Math.round(be.v*127)],we+be.t*1e3);F.send([128,re.n,0],me+re.end*1e3),re.press&&F.send([176,11,127],me+re.end*1e3+50)}for(let re=Math.ceil(x);re>0;re--)e("status").textContent=`${E}: ${re} s left\u2026`,await new Promise(we=>setTimeout(we,1e3));X.port.postMessage({on:!1}),ee.getTracks().forEach(re=>re.stop()),Y.disconnect(),_();let fe=ae.reduce((re,we)=>re+we.length,0),Se=new Float32Array(fe),Fe=0;for(let re of ae)Se.set(re,Fe),Fe+=re.length;return{raw:Se,sr:$.sampleRate}}let bo=Vn(e("inputLevel"),{label:"Check note",min:-60,max:0,cc:null,value:null,format:f=>`${f.toFixed(0)} dB`});e("inputCheck").onclick=async()=>{let{raw:f}=await mr([{t:0,end:.8,n:60,vel:100}],1.6,"Checking the input"),x=0;for(let F of f)x=Math.max(x,Math.abs(F));let E=x>0?Math.max(-60,20*Math.log10(x)):-60;bo.update({value:E});let $=x<.003?"Silent: check that the synth's sound reaches this input.":E>-1?`Peak ${E.toFixed(0)} dB: too hot, it may clip. Turn the synth or input down.`:E<-40?`Peak ${E.toFixed(0)} dB: very quiet. Turn the synth up if you can.`:`Peak ${E.toFixed(0)} dB: good. Ready to probe.`;e("inputLevelText").textContent=$,s(`Input check: ${$}`)},e("probe").onclick=async()=>{let[f,x,E]=e("probeRange").value.split(",").map(Number),$=Nr({low:f,high:x,step:E,velocities:[45,85,120]}),F=e("midiOut").selectedOptions[0].textContent;s(`Probing ${F}: about ${Math.ceil($.seconds)} s.`);let{raw:K,sr:ee}=await mr($.notes,$.seconds+.6,`Probing ${F}`),X=Math.round(.4*ee),ae=0;for(let ke of K)ae=Math.max(ae,Math.abs(ke));if(ae<.003){o("The audio input stayed silent: check that the synth's sound reaches it.");return}for(let ke=0;ke<K.length;ke++)if(Math.abs(K[ke])>ae*.05){X=ke;break}let me=X-Math.round($.notes[0].t*ee),fe=K.subarray(Math.max(0,me));o("Listening to the probe\u2026"),await new Promise(ke=>setTimeout(ke,20));let Se=M(),Fe={kind:"probe",title:`${F}: probe`,licence:Se.licence,source:{name:Se.source.name??F,url:Se.source.url},about:{synth:F,...Se.instrument?{instrument:Se.instrument}:{},plan:"probe plan (default)"},gathered:{by:"fieldwork page probe"}},{route:re,reasons:we}=Rt(Fe),be=jt({...Fe,route:re});we.length&&(be.about.privateBecause=we),p=[be],c=Or(fe,ee,$,{id:be.id,title:be.title,licence:be.licence,route:re,synth:F,name:F}).sources,m=Zr(fe,ee),u=$,h="probe",ie(F)};let Et=()=>({...a,controls:Ye()});function br(){if(!a)return null;let f=`${B()}.study.json`;w(f,JSON.stringify(Et(),null,1),"application/json"),ne(!1);let x=`Exported ${a.name} as ${f} \xB7 route ${a.route==="open"?"open (CC0)":"private (stays on this computer)"}`;return t.confirm(x),{text:x}}e("saveStudy").onclick=()=>br(),e("saveEntries").onclick=()=>{w(`${B()}.catalogue.jsonl`,p.map(f=>JSON.stringify(f)).join(`
`)+`
`,"application/x-ndjson"),t.confirm(`Exported ${p.length} catalogue entr${p.length===1?"y":"ies"} \xB7 ${B()}.catalogue.jsonl`)},e("saveProbe").onclick=()=>{m&&(w(`${B()}.probe.wav`,m,"audio/wav"),setTimeout(()=>w(`${B()}.probe.plan.json`,JSON.stringify(u),"application/json"),400))};let go=[["heard","What it heard"],["bring","Bring a sound"],["keep","Keep"]],gr=Vs(e("tabs"),{label:"Work on the study",selected:"heard",tabs:go.map(([f,x])=>({id:f,label:x,panel:e(`panel-${f}`)}))});function dn(f,x=!1){gr.update({selected:f}),x&&(gr.el.querySelector("[aria-selected=true]")?.focus(),e("tabs").scrollIntoView?.({block:"start"}))}e("probeBox").hidden=!n.canProbe,e("midiInRow").hidden=!n.canProbe,n.openFiles&&(e("filesLabel").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>n.openFiles(f=>{V.push(f),I([...V])})),n.keepInLibrary&&(e("keepLibrary").hidden=!1,e("keepLibrary").onclick=async()=>{if(a)try{let f=await n.keepInLibrary(Pr(Et()));ne(!1),t.confirm(`Kept ${a.name} in the suite library${f?` as ${f}`:""} \xB7 a study, route ${a.route==="open"?"open":"private"}`)}catch(f){s(`Couldn't keep it in the suite library: ${f.message}.`)}});function pn(f={},{toVoice:x=!0}={}){for(let E of Object.keys(Ft)){let $=typeof f[E]=="number"?f[E]:0,F=e(`ctl-${E}`);F.value=String($),x&&d?.post({control:[E,$]})}typeof f.legato=="boolean"&&(e("legato").checked=f.legato,x&&d?.post({legato:f.legato})),typeof f.useShape=="boolean"&&(e("useShape").checked=f.useShape,x&&d?.post({useShape:f.useShape}))}b(),v(),Pe(),n.voiceNeedsContext===!1&&z();let $t=r?null:vs("fieldwork"),vo=(async()=>{$t&&await vr($t),!a&&n.autoSample!==!1&&!($t&&$t.kind==="fieldwork-study")&&await G()})();async function vr(f){let x=await f.file.text();if(f.kind==="fieldwork-study"){let E=!1;try{let $=JSON.parse(x);E=await q($.envelope?$.payload:$,{kind:"handoff"})}catch{E=!1}t.arrival(E?`From ${f.fromName}: ${f.name} \xB7 a study${f.detail?` \xB7 ${f.detail}`:""}`:`From ${f.fromName}: ${f.name} didn't read as a study \xB7 nothing changed`);return}if(f.kind==="audio"){t.arrival(`From ${f.fromName}: ${f.name} \xB7 a recording`,[{label:"Learn a study from it",run:()=>{dn("bring"),I([{name:f.filename,size:f.file.size,type:f.mime,arrayBuffer:()=>f.file.arrayBuffer()}])}}]);return}t.arrival(`From ${f.fromName}: ${f.name} (${f.kind}) \xB7 Fieldwork can't read that \xB7 nothing changed`)}return{openStudy:q,openSample:G,setSettings:pn,ready:vo,frame:t,openFile:k,checkArrivals:()=>ys("fieldwork",{library:n.handoffs??null,frame:t,take:f=>vr(f)}),showTab:f=>dn(f),study:()=>a,changed:()=>y}}var hi=null,ui=n=>hi??=n.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));oo({async makeVoice(n){await ui(n);let e=new AudioWorkletNode(n,"fieldwork-voice",{outputChannelCount:[2]});return e.connect(n.destination),{post:t=>e.port.postMessage(t)}},async sampleStudy(){return(await fetch(new URL("../../packages/fieldwork/examples/vsco-solo-violin.study.json",import.meta.url))).json()},save(n,e,t){let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([e],{type:t})),r.download=n,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)},canProbe:!0});
