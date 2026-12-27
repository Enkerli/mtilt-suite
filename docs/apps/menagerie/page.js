var Rt=(t,e)=>()=>(t&&(e=t(t=0)),e);var rs=Rt(()=>{});var os=Rt(()=>{rs()});function is(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var st=Rt(()=>{rs();os()});var Ke,xe,yt=Rt(()=>{st();os();Ke=40,xe=[125,250,500,1e3,2e3,4e3,8e3,16e3]});var ge=2*Math.PI,G=t=>440*2**((t-69)/12);var U=(t,e,n)=>t<e?e:t>n?n:t;var ue=class{constructor(e=1){this.s=e>>>0||2654435769}nextU32(){let e=this.s;return e^=e<<13,e^=e>>>17,e^=e<<5,this.s=e>>>0,this.s}next(){return this.nextU32()/4294967296}noise(){return this.next()*2-1}gauss(){let e=Math.max(1e-12,this.next()),n=this.next();return Math.sqrt(-2*Math.log(e))*Math.cos(ge*n)}},jt=class{constructor(e){this.sr=e,this.v=0,this.stage=0,this.set(.005,.3,.7,.3)}set(e,n,r,s){this.a=Math.max(1e-4,e),this.d=Math.max(.001,n),this.s=U(r,0,1),this.r=Math.max(.001,s),this.aInc=1/(this.a*this.sr),this.dK=Math.exp(-4.6/(this.d*this.sr)),this.rK=Math.exp(-4.6/(this.r*this.sr))}gate(e,n=!0){e?(n||this.stage===0||this.stage===4)&&(this.stage=1):this.stage&&(this.stage=4)}next(){switch(this.stage){case 1:this.v+=this.aInc,this.v>=1&&(this.v=1,this.stage=2);break;case 2:this.v=this.s+(this.v-this.s)*this.dK,this.v-this.s<1e-4&&(this.v=this.s,this.stage=3);break;case 3:this.v=this.s;break;case 4:this.v*=this.rK,this.v<1e-5&&(this.v=0,this.stage=0);break;default:this.v=0}return this.v}get idle(){return this.stage===0}},me=class{constructor(e){this.sr=e,this.v=0,this.k=1}set(e){this.k=Math.exp(-6.9/(Math.max(.001,e)*this.sr))}strike(e=1){this.v=e}next(){let e=this.v;return this.v*=this.k,e}},ee=class{constructor(e){this.sr=e,this.ic1=0,this.ic2=0,this.set(1e3,.2)}set(e,n){let r=U(e,10,this.sr*.45),s=Math.tan(Math.PI*r/this.sr),o=2-2*U(n,0,.985);this.g=s,this.k=o,this.a1=1/(1+s*(s+o)),this.a2=s*this.a1,this.a3=s*this.a2}run(e){let n=e-this.ic2,r=this.a1*this.ic1+this.a2*n,s=this.ic2+this.a2*this.ic1+this.a3*n;return this.ic1=2*r-this.ic1,this.ic2=2*s-this.ic2,this.bp=r,this.hp=e-this.k*r-s,s}reset(){this.ic1=this.ic2=0}},Ne=class{constructor(){this.y=0,this.c=1}setHz(e,n){this.c=1-Math.exp(-ge*U(e,1,n*.49)/n)}run(e){return this.y+=this.c*(e-this.y),this.y}};function On(t,e){return t<e?(t/=e,t+t-t*t-1):t>1-e?(t=(t-1)/e,t*t+t+t+1):0}var je=class{constructor(){this.ph=0,this.tri=0}next(e,n=0,r=.5){let s=this.ph,o=2*s-1-On(s,e),a=s+1-r;a>=1&&(a-=1);let i=(s<r?1:-1)+On(s,e)-On(a,e);return this.ph+=e,this.ph>=1&&(this.ph-=1),o+(i-o)*n}},Ve=class{constructor(e){this.buf=new Float32Array(e+4),this.w=0}write(e){this.buf[this.w]=e,this.w=(this.w+1)%this.buf.length}read(e){let n=this.buf.length,r=this.w-e;for(;r<0;)r+=n;let s=Math.floor(r),o=r-s,a=this.buf[s%n],i=this.buf[(s+1)%n];return a+(i-a)*o}clear(){this.buf.fill(0)}},vt=class{constructor(){this.x1=0,this.y1=0,this.a=0}setDelay(e){this.a=(1-e)/(1+e)}run(e){let n=this.a*e+this.x1-this.a*this.y1;return this.x1=e,this.y1=n,n}},Fn=2048,_s=11;function da(t,e=null,n=""){let r=[],s=Fn;for(let o=0;o<_s;o++){let a=Math.max(1,Math.floor(s/2/2**o)),i=new Float64Array(s),c=new Float64Array(s);for(let l=0;l<Math.min(t.length,a,s/2-1);l++){let u=t[l];if(!u)continue;let x=e?e[l]:0,d=l+1;i[d]=u/2*Math.sin(x),c[d]=-(u/2)*Math.cos(x),i[s-d]=i[d],c[s-d]=-c[d]}for(let l=0;l<s;l++)c[l]=-c[l];Ws(i,c);let h=new Float32Array(s+1),p=0;for(let l=0;l<s;l++)h[l]=i[l],p=Math.max(p,Math.abs(i[l]));if(p>0)for(let l=0;l<s;l++)h[l]/=p;h[s]=h[0],r.push(h)}return{name:n,amps:t.slice(),levels:r}}function Ws(t,e){let n=t.length;for(let r=1,s=0;r<n;r++){let o=n>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let a=t[r];t[r]=t[s],t[s]=a,a=e[r],e[r]=e[s],e[s]=a}}for(let r=2;r<=n;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),a=Math.sin(s);for(let i=0;i<n;i+=r){let c=1,h=0;for(let p=0;p<r/2;p++){let l=i+p,u=l+r/2,x=t[u]*c-e[u]*h,d=t[u]*h+e[u]*c;t[u]=t[l]-x,e[u]=e[l]-d,t[l]+=x,e[l]+=d;let k=c*o-h*a;h=c*a+h*o,c=k}}}}function Us(t){let e=.5/Math.max(t,1e-9),n=0;for(;n<_s-1&&Fn/2/2**n>e;)n++;return n}function Nn(t,e,n){let r=t.levels[e],s=n*Fn,o=Math.floor(s),a=s-o;return r[o]+(r[o+1]-r[o])*a}function Vs(){let e=[],n=(r,s)=>e.push({name:r,amps:Array.from({length:256},(o,a)=>s(a+1))});return n("sine",r=>r===1?1:0),n("soft",r=>r<=4?1/r**2:0),n("triangle",r=>r%2?1/r**2:0),n("flute",r=>r===1?1:r===2?.35:r===3?.18:r<=8?.04/r:0),n("organ",r=>({1:1,2:.7,3:.5,4:.4,6:.25,8:.3,16:.12})[r]??0),n("hollow",r=>r%2?1/r:.08/r),n("clarinet",r=>(r%2?1/r**.9:.02)*Math.exp(-r/20)),n("vowel ah",r=>Math.exp(-(((r*110-700)/260)**2))+.6*Math.exp(-(((r*110-1150)/300)**2))+.2/r),n("vowel ee",r=>Math.exp(-(((r*110-300)/120)**2))+.5*Math.exp(-(((r*110-2300)/400)**2))+.1/r),n("saw",r=>1/r),n("square",r=>r%2?1/r:0),n("pulse 25",r=>Math.abs(Math.sin(Math.PI*r/4))/r),n("nasal",r=>1/r*(1+2*Math.exp(-(((r-7)/2.5)**2)))),n("reed",r=>1/r**.7*(r%3===0?.4:1)),n("glass",r=>r===1?1:r%5===0?.5/Math.sqrt(r):r%7===0?.35/Math.sqrt(r):0),n("buzz",r=>1/r**.5),e}var Pn=null;function Gs(){return Pn||(Pn=Vs().map(t=>da(t.amps,null,t.name))),Pn}var Ee=Vs().map(t=>t.name);function Ks(t){let e=U(t,0,1)*(Math.PI/2);return[Math.cos(e),Math.sin(e)]}function m(t,e,n,r,s,o={}){return{id:t,label:e,min:n,max:r,def:s,curve:o.curve??"lin",ends:o.ends??null,group:o.group??"sound",choices:o.choices??null,morph:o.morph??(o.curve==="int"?"switch":"glide")}}var te=[m("attack","Attack",.001,2,.005,{curve:"exp",ends:["sudden","slow"],group:"shape"}),m("decay","Decay",.02,8,.6,{curve:"exp",ends:["short","long"],group:"shape"}),m("sustain","Sustain",0,1,.7,{ends:["fades away","holds"],group:"shape"}),m("release","Release",.01,4,.25,{curve:"exp",ends:["stops","lingers"],group:"shape"}),m("velocity","Velocity",0,1,.6,{ends:["even","touchy"],group:"shape"})];function Be(t,e){return t.curve==="exp"?U(Math.log(e/t.min)/Math.log(t.max/t.min),0,1):U((e-t.min)/(t.max-t.min),0,1)}function Bn(t,e){if(e=U(e,0,1),t.curve==="exp")return t.min*(t.max/t.min)**e;let n=t.min+e*(t.max-t.min);return t.curve==="int"?Math.round(n):n}function pe(t,e={}){let n={};for(let r of t.params){let s=e[r.id];(typeof s!="number"||!Number.isFinite(s))&&(s=r.def),s=U(s,r.min,r.max),n[r.id]=r.curve==="int"?Math.round(s):s}return n}var Ht=(t,e)=>t.params.map(n=>Be(n,e[n.id]??n.def));function Dn(t,e){let n={};return t.params.forEach((r,s)=>{n[r.id]=Bn(r,e[s])}),n}var K=class{constructor(e){this.sr=e,this.env=new jt(e),this.note=60,this.vel=.8,this.gain=1,this.press=0,this.mod=0,this.bend=0,this.p=null,this.on=!1}setParams(e){this.p=e,e.attack!==void 0&&this.env.set(e.attack,e.decay,e.sustain,e.release)}velGain(e){let n=this.p.velocity??.6;return 1-n+n*e**1.5}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.env.gate(!0,!0),this.strike?.())}noteOff(){this.on=!1,this.env.gate(!1)}setExpr(e,n){e==="press"?this.press=n:e==="mod"?this.mod=n:e==="bend"&&(this.bend=n)}get pitch(){return this.note+this.bend}get active(){return!this.env.idle}},qt=class{constructor(e,n,{voices:r=8,legato:s=!1}={}){this.engine=e,this.sr=n,this.legato=s,this.voices=Array.from({length:r},()=>({v:new e.Voice(n),note:-1,ch:0,age:0})),this.params=pe(e),this.clock=0,this.held=[];for(let o of this.voices)o.v.setParams(this.params);this.chan=Array.from({length:16},()=>({range:2,bend:0,press:0,rpn:[127,127]})),this.members=0}setParams(e){this.params=pe(this.engine,e);for(let n of this.voices)n.v.setParams(this.params)}setAssets(e){this.assets=e;for(let n of this.voices)n.v.setAssets?.(e)}isMember(e){return this.members>0&&e>=1&&e<=this.members}exprFor(e){let n=this.chan[0];return this.isMember(e)?{bend:n.bend+this.chan[e].bend,press:this.chan[e].press}:null}noteOn(e,n=.8,r=0){this.held=this.held.filter(a=>!(a.note===e&&a.ch===r)),this.held.push({note:e,vel:n,ch:r});let s=this.exprFor(r);if(this.legato){let a=this.voices[0],i=a.v.on;s&&(a.v.setExpr("bend",s.bend),a.v.setExpr("press",s.press)),a.v.noteOn(e,n,i),a.note=e,a.ch=r;return}let o=this.voices.find(a=>!a.v.active)??this.voices.reduce((a,i)=>a.age<i.age?a:i);s&&(o.v.setExpr("bend",s.bend),o.v.setExpr("press",s.press)),o.v.noteOn(e,n,!1),o.note=e,o.ch=r,o.age=++this.clock}noteOff(e,n=0){let r=this.members>0;if(this.held=this.held.filter(s=>!(s.note===e&&(!r||s.ch===n))),this.legato){let s=this.voices[0];if(s.note!==e)return;let o=this.held.at(-1);o?(s.v.noteOn(o.note,o.vel,!0),s.note=o.note,s.ch=o.ch):s.v.noteOff();return}for(let s of this.voices)s.note===e&&s.v.on&&(!r||s.ch===n)&&s.v.noteOff()}setExpr(e,n){for(let r of this.voices)r.v.setExpr(e,n)}allOff(){this.held=[];for(let e of this.voices)e.v.on&&e.v.noteOff()}sendExpr(e,n){if(this.members>0&&n===0){if(e!=="bend"){for(let r of this.voices)this.isMember(r.ch)||r.v.setExpr(e,this.chan[0][e]);return}for(let r of this.voices)r.v.setExpr("bend",this.chan[0].bend+(this.isMember(r.ch)?this.chan[r.ch].bend:0))}else if(this.isMember(n))for(let r of this.voices)r.ch===n&&r.v.setExpr(e,e==="bend"?this.chan[0].bend+this.chan[n].bend:this.chan[n].press);else this.setExpr(e,this.chan[n][e])}dataEntry(e,n,r){let s=this.chan[e],[o,a]=s.rpn;if(o===0){if(a===0)s.range=n+(r??0)/100;else if(a===6&&e===0){this.members=Math.min(15,n);for(let i=1;i<16;i++)this.chan[i].range=this.isMember(i)?48:2}}}midi([e,n=0,r=0]){let s=e&240,o=e&15,a=this.chan[o];s===144&&r>0?this.noteOn(n,r/127,o):s===128||s===144&&r===0?this.noteOff(n,o):s===176&&n===1?this.setExpr("mod",r/127):s===176&&(n===2||n===11)?(a.press=r/127,this.sendExpr("press",o)):s===208?(a.press=n/127,this.sendExpr("press",o)):s===224?(a.bend=((r<<7|n)-8192)/8192*a.range,this.sendExpr("bend",o)):s===176&&n===101?a.rpn[0]=r:s===176&&n===100?a.rpn[1]=r:s===176&&n===6?(a.msb=r,this.dataEntry(o,r,0)):s===176&&n===38?this.dataEntry(o,a.msb??0,r):s===176&&(n===123||n===120)&&this.allOff()}render(e,n=0,r=e.length){for(let s of this.voices)(s.v.active||s.v.on)&&s.v.render(e,n,r)}};function _t(t,e,n,{sampleRate:r=44100,tail:s=1,voices:o=8,legato:a=!1,press:i=null,mod:c=null,gain:h=.5,assets:p=null}={}){let l=new qt(t,r,{voices:o,legato:a});p&&l.setAssets(p),l.setParams(e);let u=Math.max(0,...n.map(v=>v.t+v.dur))+s,x=Math.ceil(u*r),d=new Float32Array(x),k=[];for(let v of n)k.push({f:Math.round(v.t*r),on:!0,x:v}),k.push({f:Math.round((v.t+v.dur)*r),on:!1,x:v});for(let[v,T]of[["press",i],["mod",c]])for(let y of T??[])k.push({f:Math.round(y.t*r),expr:v,v:y.v});k.sort((v,T)=>v.f-T.f||(v.on===!1?-1:1));let A=0;for(let v=0;v<x;v+=64){let T=Math.min(x,v+64),y=v;for(;A<k.length&&k[A].f<T;){let S=k[A++],I=Math.max(y,S.f);I>y&&(l.render(d,y,I),y=I),S.expr?l.setExpr(S.expr,S.v):S.on?l.noteOn(S.x.n,S.x.vel??.8):l.noteOff(S.x.n)}y<T&&l.render(d,y,T)}for(let v=0;v<x;v++)d[v]*=h;return d}function Ys(t,e,{note:n=60,velocity:r=.8,seconds:s=1.2,tail:o=.6,sampleRate:a=22050,assets:i=null}={}){return _t(t,e,[{t:0,dur:s,n,vel:r}],{sampleRate:a,tail:o,voices:1,assets:i})}var ha=[m("shape","Wave",0,1,.2,{ends:["saw","pulse"]}),m("width","Pulse width",.05,.5,.5,{ends:["thin","square"]}),m("detune","Second oscillator",-24,24,.1,{ends:["below","above"],group:"colour"}),m("osc2","Second level",0,1,.4,{ends:["off","equal"]}),m("sub","Sub octave",0,1,.2,{ends:["off","heavy"]}),m("noise","Noise",0,1,.02,{ends:["clean","breathy"]}),m("cutoff","Cutoff",40,16e3,1800,{curve:"exp",ends:["dark","open"],group:"filter"}),m("resonance","Resonance",0,.95,.25,{ends:["smooth","ringing"],group:"filter"}),m("envAmount","Filter sweep",-4,6,2,{ends:["closes","opens"],group:"filter"}),m("fdecay","Sweep time",.01,4,.35,{curve:"exp",ends:["snap","slow"],group:"filter"}),m("keytrack","Key follow",0,1,.5,{ends:["fixed","follows"],group:"filter"}),m("drive","Drive",0,1,.1,{ends:["clean","saturated"]}),...te],Rn=class extends K{constructor(e){super(e),this.o1=new je,this.o2=new je,this.so=new je,this.f=new ee(e),this.fe=new me(e),this.rng=new ue(7)}setParams(e){super.setParams(e),this.fe.set(e.fdecay*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=a/o,c=a*2**(s.detune/12)/o,h=a/2/o,p=s.cutoff*(a/261.6)**s.keytrack,l=this.gain,u=1+s.drive*6,x=1/(1+s.osc2+s.sub);for(let d=n;d<r;d++){if((d&15)===0){let v=s.envAmount*this.fe.v*(.4+.6*this.vel)+this.press*1.5+this.mod;this.f.set(p*2**v,s.resonance)}this.fe.next();let k=(this.o1.next(i,s.shape,s.width)+s.osc2*this.o2.next(c,s.shape,s.width)+s.sub*this.so.next(h,1,.5))*x;k+=s.noise*this.rng.noise();let A=this.f.run(k);s.drive>0&&(A=Math.tanh(A*u)/Math.tanh(u)),e[d]+=A*this.env.next()*l*.7}}},Js={id:"subtractive",name:"Subtractive",family:"subtractive",summary:"Bright oscillators carved by a resonant filter with its own sweep.",lesson:"Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",params:ha,Voice:Rn,presets:{"Round bass":{shape:0,detune:-12,osc2:.5,sub:.6,cutoff:260,resonance:.3,envAmount:2.5,fdecay:.18,attack:.002,decay:.4,sustain:.6,release:.08},"Soft brass":{shape:0,detune:.08,osc2:.7,cutoff:500,resonance:.1,envAmount:2.2,fdecay:.5,attack:.06,sustain:.85,release:.25},"Hollow lead":{shape:1,width:.32,detune:12,osc2:.25,cutoff:2400,resonance:.45,envAmount:.8,fdecay:.3,attack:.01,sustain:.9,release:.2}}};var qn=[{name:"stack",carriers:[0],mods:[[1],[2],[3],[]]},{name:"two into one",carriers:[0],mods:[[1],[2,3],[],[]]},{name:"branch",carriers:[0],mods:[[1,2],[],[3],[]]},{name:"three into one",carriers:[0],mods:[[1,2,3],[],[],[]]},{name:"two pairs",carriers:[0,2],mods:[[1],[],[3],[]]},{name:"one into three",carriers:[0,1,2],mods:[[3],[3],[3],[]]},{name:"pair and two",carriers:[0,1,2],mods:[[3],[],[],[]]},{name:"organ",carriers:[0,1,2,3],mods:[[],[],[],[]]}],pa=[m("algorithm","Algorithm",0,7,0,{curve:"int",choices:qn.map(t=>t.name)}),m("r1","Op 1 ratio",.5,4,1,{curve:"exp",group:"ratios"}),m("r2","Op 2 ratio",.5,16,1,{curve:"exp",group:"ratios"}),m("r3","Op 3 ratio",.5,16,2,{curve:"exp",group:"ratios"}),m("r4","Op 4 ratio",.5,16,3,{curve:"exp",group:"ratios"}),m("l2","Op 2 depth",0,1,.45,{ends:["pure","biting"],group:"depths"}),m("l3","Op 3 depth",0,1,.2,{group:"depths"}),m("l4","Op 4 depth",0,1,.1,{group:"depths"}),m("d2","Op 2 fall",.02,8,1,{curve:"exp",ends:["quick","lasting"],group:"falls"}),m("d3","Op 3 fall",.02,8,.5,{curve:"exp",group:"falls"}),m("d4","Op 4 fall",.02,8,.3,{curve:"exp",group:"falls"}),m("modSustain","Brightness that stays",0,1,.3,{ends:["settles","stays bright"],group:"falls"}),m("feedback","Op 4 feedback",0,1,0,{ends:["sine","saw-like"]}),m("velIndex","Velocity to brightness",0,1,.6,{ends:["even","harder is brighter"]}),...te],jn=t=>8*t*t,Hn=class extends K{constructor(e){super(e),this.ph=new Float64Array(4),this.y=new Float64Array(4),this.fb=[0,0],this.me=[new me(e),new me(e),new me(e)]}setParams(e){super.setParams(e),this.me[0].set(e.d2),this.me[1].set(e.d3),this.me[2].set(e.d4),this.alg=qn[e.algorithm]??qn[0]}strike(){for(let e of this.me)e.strike(1);this.ph.fill(0)}render(e,n,r){let s=this.p,o=G(this.pitch),a=this.sr,i=this.alg,c=[s.r1,s.r2,s.r3,s.r4].map((v,T)=>o*(T===0?v:v*s.r1)/a),h=1-s.velIndex+s.velIndex*this.vel*1.4,p=1+this.press*.8+this.mod*.5,l=[0,jn(s.l2),jn(s.l3),jn(s.l4)],u=[3,2,1,0],x=s.modSustain,d=i.carriers,k=1/d.length,A=[0,1,2,3].map(v=>d.includes(v));for(let v=n;v<r;v++){let T=[1,0,0,0];for(let S=1;S<4;S++)T[S]=A[S]?Math.min(1,l[S]*.5+.2):l[S]*(x+(1-x)*this.me[S-1].next())*h*p;for(let S of u){let I=0;for(let _ of i.mods[S])I+=this.y[_];S===3&&(I+=s.feedback*1.6*(this.fb[0]+this.fb[1])*.5);let z=Math.sin(ge*this.ph[S]+I);S===3&&(this.fb[1]=this.fb[0],this.fb[0]=z),this.y[S]=z*(A[S]?1:T[S]),this.ph[S]+=c[S],this.ph[S]>=1&&(this.ph[S]-=1)}let y=0;for(let S of d)y+=this.y[S]*(S===0?1:T[S]);e[v]+=y*k*this.env.next()*this.gain*.6}}},Qs={id:"fm",name:"FM",family:"frequency modulation",summary:"Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",lesson:"Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",params:pa,Voice:Hn,presets:{"Struck tine":{algorithm:4,r1:1,r2:1,r3:7,r4:14,l2:.35,l4:.3,d2:1.5,d4:.25,modSustain:.05,attack:.001,decay:3,sustain:0,release:.3},Bell:{algorithm:0,r1:1,r2:3.5,r3:1.41,r4:1,l2:.55,l3:.3,l4:0,d2:4,d3:2,modSustain:0,attack:.001,decay:6,sustain:0,release:1.5},"FM bass":{algorithm:0,r1:.5,r2:1,r3:1,l2:.5,l3:.25,d2:.25,d3:.15,modSustain:.2,feedback:.3,attack:.001,decay:.6,sustain:.5,release:.08},"Reedy pad":{algorithm:2,r1:1,r2:2,r3:1,r4:3,l2:.3,l3:.25,l4:.2,d2:2,d3:3,d4:2,modSustain:.7,attack:.3,decay:1,sustain:.9,release:.8}}};var Se=48,fa=[m("tilt","Slope",-18,0,-6,{ends:["dark","bright"]}),m("oddEven","Odd against even",-1,1,0,{ends:["even only","odd only"]}),m("formant","Resonance at",150,6e3,1200,{curve:"exp",ends:["low","high"],group:"colour"}),m("formantGain","Resonance",0,30,6,{ends:["none","strong"],group:"colour"}),m("formantWidth","Resonance width",.15,3,.8,{curve:"exp",ends:["narrow","wide"],group:"colour"}),m("stretch","Stretch",0,1,0,{ends:["harmonic","stretched like a piano"],group:"colour"}),m("upperFade","Upper partials fade",0,1,.2,{ends:["together","upper first"],group:"shape"}),m("partials","Partials",1,Se,32,{ends:["few","many"]}),m("shimmer","Shimmer",0,1,.05,{ends:["still","alive"]}),...te];function ua(t,e){let n=new Float64Array(Se);for(let o=1;o<=Se;o++){let a=10**(t.tilt*Math.log2(o)/20),i=o%2===1;o>1&&(a*=i?Math.min(1,1+t.oddEven):Math.min(1,1-t.oddEven));let c=Math.log2(o*e/t.formant)/t.formantWidth;a*=10**(t.formantGain*Math.exp(-c*c)/20);let h=t.partials-o+1;a*=h>=1?1:Math.max(0,h),n[o-1]=a}let r=0;for(let o of n)r+=o*o;let s=1/Math.sqrt(r||1);for(let o=0;o<Se;o++)n[o]*=s;return n}var _n=class extends K{constructor(e){super(e),this.ph=new Float64Array(Se),this.fade=new Float64Array(Se),this.rng=new ue(11),this.drift=new Float64Array(Se)}strike(){this.fade.fill(1);for(let e=0;e<Se;e++)this.ph[e]=this.rng.next()}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=ua(s,a),c=.0012*s.stretch*s.stretch,h=1+this.press*.5+this.mod*.3,p=new Float64Array(Se),l=new Float64Array(Se),u=0;for(let d=1;d<=Se;d++){let k=d*a*Math.sqrt(1+c*d*d);if(k>o*.45||i[d-1]<1e-5)break;u=d,p[d-1]=k/o;let A=Math.max(.03,s.decay/(1+s.upperFade*6*Math.log2(d)));l[d-1]=d===1||s.upperFade===0?1:Math.exp(-6.9/(A*o)),i[d-1]*=h**Math.log2(d)}for(let d=0;d<u;d++)this.drift[d]+=(this.rng.noise()*.5-this.drift[d])*.05;let x=this.gain*.5;for(let d=n;d<r;d++){let k=0;for(let A=0;A<u;A++)k+=Math.sin(ge*this.ph[A])*i[A]*this.fade[A],this.fade[A]*=l[A],this.ph[A]+=p[A]*(1+s.shimmer*.0015*this.drift[A]),this.ph[A]>=1&&(this.ph[A]-=1);e[d]+=k*this.env.next()*x}}},Xs={id:"additive",name:"Additive",family:"additive",summary:"Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",lesson:"Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",params:fa,Voice:_n,presets:{"Hollow wood":{tilt:-9,oddEven:.85,formant:900,formantGain:4,upperFade:.4,attack:.02,decay:1.5,sustain:.8},"Glass bowl":{tilt:-4,stretch:.8,upperFade:.6,partials:12,attack:.003,decay:5,sustain:0,release:1.5},"Choir ah":{tilt:-10,formant:750,formantGain:18,formantWidth:.5,shimmer:.5,attack:.25,sustain:.9,release:.6}}};var xt=Ee.length-1,qe=class{constructor(e=Gs()){this.tables=e,this.ph=0}next(e,n){let r=this.tables,s=Us(e),o=U(Math.floor(n),0,r.length-1),a=n-o,i=Nn(r[o],s,this.ph);return a>1e-4&&o+1<r.length&&(i+=(Nn(r[o+1],s,this.ph)-i)*a),this.ph+=e,this.ph>=1&&(this.ph-=1),i}},ma=[m("position","Wave",0,xt,4,{ends:[Ee[0],Ee[xt]]}),m("sweep","Wave sweep",-xt,xt,3,{ends:["sweeps down","sweeps up"],group:"motion"}),m("sweepTime","Sweep time",.02,6,.6,{curve:"exp",ends:["quick","slow"],group:"motion"}),m("velPos","Velocity to wave",-6,6,1.5,{group:"motion"}),m("lfoRate","Wobble rate",.05,12,.8,{curve:"exp",group:"motion"}),m("lfoDepth","Wobble depth",0,4,0,{ends:["still","wide"],group:"motion"}),m("unison","Second voice detune",0,40,6,{ends:["one voice","wide chorus"]}),m("cutoff","Cutoff",80,18e3,9e3,{curve:"exp",ends:["dark","open"],group:"filter"}),m("resonance","Resonance",0,.9,.1,{group:"filter"}),...te],Wn=class extends K{constructor(e){super(e),this.a=new qe,this.b=new qe,this.b.ph=.37,this.sw=new me(e),this.f=new ee(e),this.lfo=0}setParams(e){super.setParams(e),this.sw.set(e.sweepTime*3)}strike(){this.sw.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=a/o,c=2**(s.unison/1200),h=s.unison>.5?.5:0,p=s.position+s.velPos*(this.vel-.6)+this.press*3+this.mod*2;this.f.set(s.cutoff*(1+this.press),s.resonance);let l=s.lfoRate/o;for(let u=n;u<r;u++){this.lfo+=l,this.lfo>=1&&(this.lfo-=1);let x=U(p+s.sweep*(1-this.sw.next())+s.lfoDepth*Math.sin(2*Math.PI*this.lfo),0,xt),d=this.a.next(i,x);h&&(d=(d+this.b.next(i*c,x))*.6),e[u]+=this.f.run(d)*this.env.next()*this.gain*.5}}},Zs={id:"wavetable",name:"Wavetable",family:"wavetable",summary:"A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",lesson:"A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",params:ma,Voice:Wn,presets:{"Opening vowel":{position:6,sweep:2,sweepTime:.8,velPos:1,attack:.02,sustain:.8},"Glass sweep":{position:10,sweep:4,sweepTime:2.5,lfoDepth:.4,lfoRate:.3,unison:9,attack:.15,sustain:.9,release:1.2}}};var Wt=Ee.length,ga=[m("start","First wave",0,Wt-1,9,{curve:"int",choices:Ee}),m("stride","Step between waves",-7,7,3,{curve:"int"}),m("steps","Steps",2,8,4,{curve:"int"}),m("rate","Steps a second",.3,40,4,{curve:"exp",ends:["slow","a buzz"],group:"motion"}),m("glide","Glide between steps",0,1,.5,{ends:["hard cuts","smooth"],group:"motion"}),m("loop","Loop",0,2,1,{curve:"int",choices:["once","around","back and forth"],group:"motion"}),m("velRate","Velocity to rate",0,1,.3,{group:"motion"}),m("cutoff","Cutoff",80,18e3,7e3,{curve:"exp",group:"filter"}),m("resonance","Resonance",0,.9,.15,{group:"filter"}),...te];function ba(t){let e=[];for(let n=0;n<t.steps;n++)e.push(((t.start+n*t.stride)%Wt+Wt)%Wt);return e}function er(t,e){let n=t.steps;if(t.loop===0)return Math.min(e,n-1);if(t.loop===1)return e%n;let r=2*(n-1)||1,s=e%r;return s<n-1?s:r-s}var Un=class extends K{constructor(e){super(e),this.r=new qe,this.f=new ee(e),this.t=0}setParams(e){super.setParams(e),this.seq=ba(e)}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch)/o,i=this.seq,c=s.rate*(1+s.velRate*(this.vel-.5)*2)*(1+this.mod)/o;this.f.set(s.cutoff*(1+this.press*2),s.resonance);let h=1/Math.max(.02,s.glide);for(let p=n;p<r;p++){this.t+=c;let l=Math.floor(this.t),u=this.t-l,x=i[er(s,l)],d=i[er(s,l+1)],k=s.loop===0&&l>=s.steps-1?0:Math.min(1,Math.max(0,(u-(1-1/h))*h)),A=this.r.ph,v=this.r.next(a,x),T=v;if(k>0&&d!==x){let y=this.r.ph;this.r.ph=A;let S=this.r.next(a,d);this.r.ph=y,T=v+(S-v)*k}e[p]+=this.f.run(T)*this.env.next()*this.gain*.5}}},tr={id:"wavesequence",name:"Wavesequence",family:"wavesequence",summary:"Steps through a list of waves as the note holds, gliding or cutting between them.",lesson:"Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",params:ga,Voice:Un,presets:{"Shifting organ":{start:4,stride:1,steps:4,rate:.8,glide:.9,attack:.05,sustain:.9,release:.5},"Glass rhythm":{start:14,stride:-5,steps:6,rate:8,glide:.1,loop:1,attack:.002,decay:1.5,sustain:.4}}};var va=Ee.length,Ut=(t,e,n)=>m(t,e,0,va-1,n,{curve:"int",choices:Ee,group:"corners"}),xa=[Ut("a","Corner A",0),Ut("b","Corner B",9),Ut("c","Corner C",7),Ut("d","Corner D",14),m("x","Left to right",0,1,.3,{ends:["A and C","B and D"],group:"place"}),m("y","Top to bottom",0,1,.3,{ends:["A and B","C and D"],group:"place"}),m("pathX","Path across",-1,1,.4,{group:"motion"}),m("pathY","Path down",-1,1,.2,{group:"motion"}),m("pathTime","Path time",.05,8,1.2,{curve:"exp",group:"motion"}),m("orbitRate","Orbit rate",.03,6,.3,{curve:"exp",group:"motion"}),m("orbit","Orbit size",0,.5,.05,{group:"motion"}),m("cutoff","Cutoff",80,18e3,8e3,{curve:"exp",group:"filter"}),m("resonance","Resonance",0,.9,.1,{group:"filter"}),...te],Vn=class extends K{constructor(e){super(e),this.r=[0,1,2,3].map(n=>{let r=new qe;return r.ph=n*.25,r}),this.path=new me(e),this.f=new ee(e),this.lfo=0}setParams(e){super.setParams(e),this.path.set(e.pathTime*3)}strike(){this.path.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch)/o,i=[s.a,s.b,s.c,s.d];this.f.set(s.cutoff,s.resonance);let c=s.orbitRate/o;for(let h=n;h<r;h++){let p=1-this.path.next();this.lfo+=c,this.lfo>=1&&(this.lfo-=1);let l=U(s.x+s.pathX*p+s.orbit*Math.cos(2*Math.PI*this.lfo)+this.mod*.5,0,1),u=U(s.y+s.pathY*p+s.orbit*Math.sin(2*Math.PI*this.lfo)+this.press*.5,0,1),x=[(1-l)*(1-u),l*(1-u),(1-l)*u,l*u],d=0;for(let k=0;k<4;k++)d+=this.r[k].next(a,i[k])*x[k];e[h]+=this.f.run(d)*this.env.next()*this.gain*.55}}},nr={id:"vector",name:"Vector",family:"vector",summary:"Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",lesson:"Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",params:xa,Voice:Vn,presets:{"Journey pad":{a:3,b:7,c:12,d:14,x:.1,y:.1,pathX:.7,pathY:.6,pathTime:3,orbit:.1,attack:.4,sustain:.9,release:1.5},"Breathing reed":{a:6,b:13,c:3,d:15,x:.2,y:.5,pathX:.3,pathY:-.3,pathTime:.4,orbit:.03,orbitRate:5,attack:.05,sustain:.85}}};var Vt=["saw","square","pulse","resonant saw","resonant triangle"],ya=[m("wave","Wave",0,Vt.length-1,0,{curve:"int",choices:Vt}),m("dcw","Bend",0,1,.4,{ends:["cosine","fully bent"]}),m("dcwEnv","Bend on strike",0,1,.5,{group:"motion"}),m("dcwTime","Bend settle",.01,6,.5,{curve:"exp",group:"motion"}),m("line2","Second line",0,1,0,{ends:["off","equal"]}),m("detune","Second line detune",0,30,8,{ends:["unison","wide"]}),m("line2Wave","Second line wave",0,Vt.length-1,1,{curve:"int",choices:Vt}),...te];function sr(t,e,n){let r=.5-.49*n,s=o=>o<r?o*.5/r:.5+(o-r)*.5/(1-r);switch(t){case 0:return-Math.cos(ge*s(e));case 1:{let o=e*2%1,a=s(o);return Math.cos(Math.PI*a)*(e<.5?1:-1)}case 2:{let o=1-.95*n;return e<o?-Math.cos(ge*e/o):-1}case 3:return(1-e)*Math.cos(ge*e*(1+n*14))*1.2;default:return(e<.5?2*e:2-2*e)*Math.cos(ge*e*(1+n*14))*1.2}}var Gn=class extends K{constructor(e){super(e),this.ph=0,this.ph2=.3,this.de=new me(e)}setParams(e){super.setParams(e),this.de.set(e.dcwTime*3)}strike(){this.de.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=a/o,c=i*2**(s.detune/1200),h=Math.min(1,1800/a);for(let p=n;p<r;p++){let l=Math.min(1,(s.dcw+s.dcwEnv*this.de.next()*this.vel+this.press*.4+this.mod*.3)*h),u=sr(s.wave,this.ph,l);s.line2>0&&(u=(u+s.line2*sr(s.line2Wave,this.ph2,l))/(1+s.line2)),this.ph+=i,this.ph>=1&&(this.ph-=1),this.ph2+=c,this.ph2>=1&&(this.ph2-=1),e[p]+=u*this.env.next()*this.gain*.5}}},rr={id:"phasedist",name:"Phase distortion",family:"phase distortion",summary:"A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",lesson:"Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",params:ya,Voice:Gn,presets:{"CZ-ish brass":{wave:0,dcw:.2,dcwEnv:.7,dcwTime:.4,line2:.6,detune:9,attack:.04,sustain:.8},"Resonant pluck":{wave:3,dcw:.1,dcwEnv:.9,dcwTime:.25,attack:.001,decay:.8,sustain:.1,release:.15}}};var wa=[m("fold","Fold",0,1,.35,{ends:["sine","folded many times"]}),m("symmetry","Symmetry",-1,1,0,{ends:["lopsided low","lopsided high"]}),m("foldEnv","Fold on strike",0,1,.4,{ends:["steady","bursts open"],group:"motion"}),m("foldTime","Fold settle",.01,4,.3,{curve:"exp",group:"motion"}),m("modRatio","Modulator ratio",.25,8,2,{curve:"exp",group:"source"}),m("modIndex","Modulator depth",0,1,.1,{group:"source"}),m("triangle","Triangle core",0,1,0,{ends:["sine","triangle"],group:"source"}),m("gate","Low-pass gate",0,1,.7,{ends:["loudness only","loudness and brightness"],group:"gate"}),m("gateRes","Gate resonance",0,.9,.2,{group:"gate"}),...te],or=(t,e,n)=>Math.sin(Math.PI/2*(t*e+n)),Kn=class extends K{constructor(e){super(e),this.ph=0,this.mph=0,this.fe=new me(e),this.lpg=new ee(e)}setParams(e){super.setParams(e),this.fe.set(e.foldTime*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=a/o,c=i*s.modRatio,h=Math.min(1,2500/a);for(let p=n;p<r;p++){let l=this.env.next(),u=this.fe.next()*this.vel,x=1+(s.fold+s.foldEnv*u+this.press*.5+this.mod*.3)*9*h,d=Math.sin(ge*this.mph)*s.modIndex*4,k=Math.sin(ge*this.ph+d),A=2/Math.PI*Math.asin(k),v=k+(A-k)*s.triangle,T=or(v,x,s.symmetry*.5)-or(0,x,s.symmetry*.5)*.5;(p&15)===0&&this.lpg.set(Math.min(o*.45,80+18e3*(1-s.gate+s.gate*l)**2),s.gateRes),T=this.lpg.run(T),this.ph+=i,this.ph>=1&&(this.ph-=1),this.mph+=c,this.mph>=1&&(this.mph-=1),e[p]+=T*l*this.gain*.5}}},ar={id:"wavefold",name:"Wavefolding",family:"waveshaping",summary:"A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",lesson:"Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",params:wa,Voice:Kn,presets:{"Bongo ping":{fold:.15,foldEnv:.8,foldTime:.08,gate:1,gateRes:.4,attack:.001,decay:.35,sustain:0,release:.2},"Rubber lead":{fold:.45,symmetry:.3,foldEnv:.3,modRatio:1,modIndex:.15,gate:.4,attack:.01,sustain:.85}}};var ir=[{name:"a",f:[730,1090,2440]},{name:"e",f:[530,1840,2480]},{name:"i",f:[270,2290,3010]},{name:"o",f:[570,840,2410]},{name:"u",f:[300,870,2240]}],ka=[1,.5,.25],Ma=[m("vowel","Vowel",0,4,0,{ends:["a","u"]}),m("vowelEnv","Vowel move on strike",-2,2,0,{group:"motion"}),m("vowelTime","Vowel move time",.02,3,.3,{curve:"exp",group:"motion"}),m("shift","Mouth size",.6,1.8,1,{curve:"exp",ends:["large","small"]}),m("width","Resonance",.3,.97,.8,{ends:["broad","sharp"]}),m("buzz","Buzz",0,1,.6,{ends:["soft","pressed"]}),m("breathy","Breath",0,1,.1,{ends:["clear","whispered"]}),m("vibrato","Vibrato",0,1,.25,{group:"expression"}),m("vibRate","Vibrato rate",3,8,5.5,{group:"expression"}),...te];function Sa(t){t=U(t,0,4);let e=Math.min(3,Math.floor(t)),n=t-e;return ir[e].f.map((r,s)=>r+(ir[e+1].f[s]-r)*n)}var Yn=class extends K{constructor(e){super(e),this.o=new je,this.bp=[new ee(e),new ee(e),new ee(e)],this.rng=new ue(13),this.vib=0,this.t=0}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=s.vibRate/o;for(let i=n;i<r;i++){if((i&31)===0){let u=s.vowelEnv*Math.exp(-this.t/s.vowelTime),x=Sa(s.vowel+s.vowelEnv-u+this.mod*2);for(let d=0;d<3;d++)this.bp[d].set(x[d]*s.shift,s.width)}this.t+=1/o,this.vib+=a,this.vib>=1&&(this.vib-=1);let c=1+Math.sin(2*Math.PI*this.vib)*s.vibrato*.008*Math.min(1,this.t*2),h=G(this.pitch)*c/o,p=this.o.next(h,s.buzz,.1+.3*(1-s.buzz))*(1-s.breathy)+this.rng.noise()*s.breathy*1.5,l=0;for(let u=0;u<3;u++)this.bp[u].run(p),l+=this.bp[u].bp*ka[u];e[i]+=l*this.env.next()*this.gain*(.6+this.press*.4)}}},lr={id:"formant",name:"Formant",family:"source and filter",summary:"A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",lesson:"Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",params:Ma,Voice:Yn,presets:{"Choir oo":{vowel:4,shift:1.1,width:.85,buzz:.3,breathy:.2,vibrato:.35,attack:.25,sustain:.9,release:.6},"Talking bass":{vowel:1,vowelEnv:-1,vowelTime:.15,shift:.8,buzz:.9,attack:.005,decay:.5,sustain:.6,release:.1}}};var Aa=[m("bright","Brightness",0,1,.6,{ends:["nylon","steel"]}),m("t60","Ring",.1,20,3,{curve:"exp",ends:["muted","rings on"]}),m("pick","Pick position",.02,.5,.15,{ends:["by the bridge","mid string"]}),m("hardness","Pluck",0,1,.7,{ends:["finger","hard pick"]}),m("stretch","Stiffness",0,1,.1,{ends:["slack","stiff like a piano wire"]}),m("body","Body",0,1,.3,{ends:["bare string","boxy body"]}),m("bodyHz","Body size",80,800,200,{curve:"exp",ends:["large","small"]}),m("release","Damping on release",.01,2,.15,{curve:"exp",ends:["stops","rings"],group:"shape"}),m("velocity","Velocity",0,1,.7,{ends:["even","touchy"],group:"shape"})],Jn=class extends K{constructor(e){super(e),this.d=new Ve(Math.ceil(e/20)+8),this.lp=new Ne,this.ap=[new vt,new vt],this.ex=new Ne,this.rng=new ue(3),this.b1=new ee(e),this.b2=new ee(e),this.level=0,this.burst=null,this.k=0,this.y1=0}setParams(e){this.p=e,this.b1.set(e.bodyHz,.7),this.b2.set(e.bodyHz*4.3,.6)}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,!r&&(this.gain=this.velGain(n),this.level=1,this.strike())}noteOff(){this.on=!1}get active(){return this.level>1e-4||this.on}strike(){let e=this.p,n=this.sr,r=Math.max(2,Math.round(n/G(this.pitch)));this.ex.setHz(400+(e.hardness*(.5+this.vel*.5))**2*12e3,n);let s=new Float32Array(r),o=new Float32Array(r),a=Math.max(1,Math.round(e.pick*r));for(let c=0;c<r;c++)s[c]=this.ex.run(this.rng.noise());for(let c=0;c<r;c++)o[c]=s[c]-(c>=a?s[c-a]:0);let i=0;for(let c of o)i+=c;i/=r;for(let c=0;c<r;c++)o[c]-=i;this.burst=o,this.k=0}render(e,n,r){let s=this.p,o=this.sr,a=G(this.pitch),i=2*Math.PI*a/o,c=U(.05+s.bright*.94+this.press*.05,.02,.999),h=1-c,p=Math.atan2(h*Math.sin(i),1-h*Math.cos(i))/i,l=-.6*s.stretch,u=(1-l)/(1+l);for(let v of this.ap)v.a=l;let x=U(o/a-p-(s.stretch>0?2*u:0),2,this.d.buf.length-4),d=10**(-3/(s.t60*a)),k=10**(-3/(s.release*a)),A=this.on?d:Math.min(d,k);for(let v=n;v<r;v++){let T=0;this.burst&&this.k<this.burst.length&&(T=this.burst[this.k++]);let y=this.d.read(x);y=c*y+h*this.y1,this.y1=y,s.stretch>0&&(y=this.ap[1].run(this.ap[0].run(y))),y*=A,this.d.write(y+T),this.b1.run(y),this.b2.run(y);let S=y+s.body*(this.b1.bp*1.2+this.b2.bp*.6);this.level=this.level*.999+Math.abs(y)*.001,e[v]+=S*this.gain*.8}}},cr={id:"karplus",name:"Karplus-Strong",family:"physical model",summary:"A plucked string: noise round a loop one period long, duller each time round.",lesson:"Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",params:Aa,Voice:Jn,presets:{Nylon:{bright:.35,t60:2.5,pick:.2,hardness:.4,body:.5,bodyHz:110},Steel:{bright:.75,t60:5,pick:.1,hardness:.85,body:.25,bodyHz:180},"Koto-ish":{bright:.6,t60:3,pick:.06,hardness:.9,stretch:.3,body:.15},"Muted bass":{bright:.2,t60:.6,pick:.25,hardness:.3,body:.6,bodyHz:90,release:.05}}};var Gt=[{name:"string",modes:Array.from({length:24},(t,e)=>e+1)},{name:"bar",modes:[1,2.756,5.404,8.933,13.344,18.64,24.81,31.87,39.81]},{name:"marimba bar",modes:[1,3.99,9.2,10.2,15,21.4,27.2]},{name:"bell",modes:[.5,1,1.19,1.5,2,2.51,2.66,3.01,4,4.24,5.42,6]},{name:"plate",modes:[1,2.5,4,5,6.5,8.5,9,10,12.5,13,16,17]},{name:"drum skin",modes:[1,1.594,2.136,2.296,2.653,2.918,3.156,3.501,3.6,4.06,4.15,4.6]},{name:"glass bowl",modes:[1,2.32,4.25,6.63,9.38,12.5]},{name:"pipe",modes:Array.from({length:12},(t,e)=>2*e+1)}],Ta=[m("material","Material",0,Gt.length-1,1,{curve:"int",choices:Gt.map(t=>t.name)}),m("spread","Mode spread",.6,1.4,1,{ends:["squeezed","spread"]}),m("bright","Brightness",-12,6,-3,{ends:["dark","bright"]}),m("t60","Ring",.05,15,2,{curve:"exp",ends:["dead","rings on"]}),m("damping","Upper modes fade",0,1,.5,{ends:["together","upper first"]}),m("position","Strike position",.02,.5,.2,{ends:["edge","centre"]}),m("hardness","Mallet",0,1,.6,{ends:["soft felt","hard"]}),m("noise","Strike noise",0,1,.1,{ends:["clean","scraped"]}),m("bow","Held rubbing",0,1,0,{ends:["struck","bowed"]}),m("release","Damping on release",.01,3,.3,{curve:"exp",group:"shape"}),m("velocity","Velocity",0,1,.7,{group:"shape"})],Qn=class extends K{constructor(e){super(e),this.n=0,this.c1=new Float64Array(24),this.c2=new Float64Array(24),this.amp=new Float64Array(24),this.y1=new Float64Array(24),this.y2=new Float64Array(24),this.rng=new ue(5),this.mallet=0,this.malletLen=1,this.noiseLp=new Ne,this.level=0}setParams(e){this.p=e}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.mallet=0,this.level=1)}noteOff(){this.on=!1}get active(){return this.on||this.level>1e-4}setup(){let e=this.p,n=this.sr,r=G(this.pitch),s=Gt[e.material]??Gt[1],o=this.on?1/0:e.release,a=0;for(let c=0;c<s.modes.length&&a<24;c++){let h=1+(s.modes[c]-1)*e.spread,p=r*h;if(p>n*.45||p<20)continue;let l=Math.min(o,e.t60/(1+e.damping*4*Math.log2(Math.max(1,h)))),u=10**(-3/(Math.max(.005,l)*n)),x=2*Math.PI*p/n;this.c1[a]=2*u*Math.cos(x),this.c2[a]=-u*u;let d=Math.abs(Math.sin(Math.PI*(c+1)*e.position));this.amp[a]=10**(e.bright*Math.log2(Math.max(1,h))/20)*(.25+.75*d)*Math.sin(x)*(1-u*u)*40,a++}this.n=a;let i=e.hardness*(.6+.4*this.vel);this.malletLen=Math.max(2,Math.round(n*(.004-.0037*i))),this.noiseLp.setHz(500+i*8e3,n)}render(e,n,r){this.setup();let s=this.p,o=this.n,a=(s.bow+this.press*.6)*(this.on?1:0);for(let i=n;i<r;i++){let c=0;this.mallet<this.malletLen&&(c=.5-.5*Math.cos(2*Math.PI*this.mallet/this.malletLen),this.mallet++,c+=s.noise*this.rng.noise()*c),a>0&&(c+=a*.02*this.noiseLp.run(this.rng.noise()));let h=0;for(let p=0;p<o;p++){let l=this.c1[p]*this.y1[p]+this.c2[p]*this.y2[p]+c*this.amp[p];this.y2[p]=this.y1[p],this.y1[p]=l,h+=l}this.level=this.level*.999+Math.abs(h)*.001,e[i]+=h*this.gain*1.6}}},dr={id:"modal",name:"Modal",family:"physical model",summary:"An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",lesson:"A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",params:Ta,Voice:Qn,presets:{Marimba:{material:2,bright:-6,t60:1.2,damping:.7,position:.22,hardness:.45},"Church bell":{material:3,bright:-2,t60:9,damping:.4,position:.1,hardness:.9,noise:.05},Tom:{material:5,bright:-8,t60:.6,damping:.6,position:.3,hardness:.5,noise:.4},"Bowed glass":{material:6,bright:-2,t60:6,damping:.2,hardness:.1,bow:.6}}};var Ea=[m("mouth","Mouth",0,1,0,{curve:"int",choices:["reed (clarinet)","air jet (flute)"]}),m("breath","Breath",.2,1,.65,{ends:["soft","forced"]}),m("velBreath","Velocity to breath",0,1,.4,{ends:["even","harder blows harder"]}),m("noise","Air noise",0,1,.15,{ends:["pure","airy"]}),m("stiffness","Reed or jet stiffness",0,1,.5,{ends:["loose","stiff"]}),m("aperture","Reed opening or jet length",0,1,.5,{ends:["closed","open"]}),m("loss","Bore brightness",0,1,.5,{ends:["dark wood","bright metal"]}),m("vibrato","Vibrato",0,1,.1,{group:"expression"}),m("vibRate","Vibrato rate",3,8,5.2,{group:"expression"}),...te],Xn=class extends K{constructor(e){super(e),this.bore=new Ve(Math.ceil(e/20)+8),this.jet=new Ve(Math.ceil(e/20)+8),this.lp=new Ne,this.dc=0,this.dcx=0,this.rng=new ue(9),this.vib=0,this.out1=0,this.hp=0}strike(){this.bore.clear(),this.jet.clear(),this.lp.y=0}render(e,n,r){let s=this.p,o=this.sr,a=s.mouth>=1;this.lp.setHz(1500+s.loss**2*9e3,o);let i=2*Math.PI*G(this.pitch)/o,c=1-this.lp.c,h=Math.atan2(c*Math.sin(i),1-c*Math.cos(i))/i,p=U(s.breath*(1-s.velBreath+s.velBreath*(.5+this.vel))+this.press*.3,0,1.4),l=s.vibRate/o;for(let u=n;u<r;u++){this.vib+=l,this.vib>=1&&(this.vib-=1);let x=Math.sin(2*Math.PI*this.vib)*(s.vibrato*.006+this.mod*.01),d=G(this.pitch)*(1+x),k=this.env.next(),v=p*k*(1+s.noise*.25*this.rng.noise()),T;if(a){let S=U(o/(d*2/3)-h+1.2,4,this.bore.buf.length-4),I=-this.lp.run(this.bore.read(S)),z=I-this.dcx+.995*this.dc;this.dcx=I,this.dc=z,I=z;let _=v-.5*I;this.jet.write(_),_=this.jet.read(U(S*(.2+s.aperture*.3),2,this.jet.buf.length-4));let V=1+s.stiffness,R=_*V;R=U(R*(R*R-1),-1,1),this.bore.write(R+.5*I),T=this.bore.read(S)}else{let S=U(o/d/2-h,2,this.bore.buf.length-4),z=-.95*this.lp.run(this.bore.read(S))-v*.7,_=-.2-s.stiffness*.4,V=.55+s.aperture*.3,R=U(V+_*z,-1,1);this.bore.write(v*.7+z*R),T=this.bore.read(S)}let y=T-this.out1*.6;this.out1=T,e[u]+=y*this.gain*(a?.6:2.4)}}},hr={id:"waveguide",name:"Waveguide wind",family:"physical model",summary:"A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",lesson:"A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",params:Ea,Voice:Xn,presets:{Clarinet:{mouth:0,breath:.6,stiffness:.5,aperture:.5,loss:.4,noise:.08,attack:.03,sustain:.95,release:.06},Flute:{mouth:1,breath:.75,noise:.35,stiffness:.3,aperture:.45,loss:.55,vibrato:.3,attack:.06,sustain:.95,release:.08}}};var Kt=null;function $a(){if(Kt)return Kt;let t=44100,e=t*2,n=new Float32Array(e),r=G(60);for(let o=1;o<=24;o++){let a=(o%2?1:.5)/o,i=2.5/o**.6,c=1+4e-4*o*o;for(let h=0;h<e;h++)n[h]+=a*Math.sin(ge*r*o*c*h/t)*Math.exp(-6.9*h/(i*t))}let s=0;for(let o of n)s=Math.max(s,Math.abs(o));for(let o=0;o<e;o++)n[o]/=s;return Kt={data:n,sampleRate:t,root:60,lo:0,hi:127,velLo:0,velHi:127,name:"made here"},Kt}function pr(t,e,n){let r=t?.length?t:[$a()],s=Math.round(n*127),o=r.filter(i=>e>=(i.lo??0)&&e<=(i.hi??127)&&s>=(i.velLo??0)&&s<=(i.velHi??127));return(o.length?o:r).reduce((i,c)=>Math.abs(c.root-e)<Math.abs(i.root-e)?c:i)}var fr=(t,e)=>{let n=Math.floor(e),r=e-n;return n+1<t.length?t[n]+(t[n+1]-t[n])*r:n<t.length?t[n]:0},Ia=[m("start","Start later",0,.5,0,{ends:["from the attack","skip the attack"]}),m("tune","Tune",-100,100,0,{ends:["flat","sharp"]}),m("loop","Loop",0,1,0,{curve:"int",choices:["play through","loop the middle"]}),m("loopAt","Loop start",.05,.95,.4,{group:"loop"}),m("loopLen","Loop length",.01,.5,.15,{curve:"exp",group:"loop"}),m("cutoff","Cutoff",80,2e4,2e4,{curve:"exp",ends:["dark","as recorded"],group:"filter"}),m("velCutoff","Velocity to brightness",0,1,.3,{group:"filter"}),m("resonance","Resonance",0,.9,0,{group:"filter"}),...te],Zn=class extends K{constructor(e){super(e),this.f=new ee(e),this.samples=[],this.zone=null,this.pos=0}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=pr(this.samples,this.note,this.vel),this.pos=this.p.start*this.zone.data.length}render(e,n,r){let s=this.p,o=this.zone??(this.strike(),this.zone),a=o.data,i=o.sampleRate/this.sr*2**((this.pitch-o.root)/12+s.tune/1200),c=Math.floor(o.loopStart??s.loopAt*a.length),h=Math.min(a.length-2,Math.floor(o.loopEnd??c+s.loopLen*a.length));this.f.set(s.cutoff*(1-s.velCutoff+s.velCutoff*this.vel)*(1+this.press),s.resonance);for(let p=n;p<r;p++){s.loop&&this.pos>=h&&h>c+8&&(this.pos-=h-c);let l=fr(a,this.pos);this.pos+=i,e[p]+=(s.cutoff>=19999?l:this.f.run(l))*this.env.next()*this.gain*.6}}},ur={id:"pcm",name:"PCM",family:"sample playback",needsSamples:!0,summary:"A recording played back at the note's pitch, looped or not, through a filter and an envelope.",lesson:"A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",params:Ia,Voice:Zn,presets:{"As recorded":{},"Looped and soft":{start:.1,loop:1,loopAt:.3,loopLen:.2,cutoff:3e3,attack:.2,sustain:.9,release:.8}}},Ca=[m("position","Where in the sound",0,1,.3,{ends:["the attack","the end"]}),m("scan","Travel",-1,1,.05,{ends:["backward","forward"],group:"motion"}),m("spread","Scatter",0,.5,.05,{ends:["one place","everywhere"],group:"motion"}),m("size","Grain size",.005,.4,.08,{curve:"exp",ends:["clicks","smears"]}),m("density","Grains a second",2,200,40,{curve:"exp",ends:["sparse","dense"]}),m("pitchJitter","Pitch scatter",0,100,5,{ends:["in tune","a cloud"]}),m("window","Grain edge",0,1,.2,{ends:["soft","hard"]}),m("cutoff","Cutoff",80,2e4,12e3,{curve:"exp",group:"filter"}),...te],es=class extends K{constructor(e){super(e),this.samples=[],this.grains=[],this.acc=0,this.rng=new ue(17),this.f=new ee(e),this.t=0,this.zone=null}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=pr(this.samples,this.note,this.vel),this.t=0,this.grains=[],this.acc=1}render(e,n,r){let s=this.p,o=this.sr,a=this.zone??(this.strike(),this.zone),i=a.data,c=a.sampleRate/o*2**((this.pitch-a.root)/12),h=Math.max(8,Math.round(s.size*o)),p=s.density*(1+this.press)/o;this.f.set(s.cutoff,.1);for(let l=n;l<r;l++){if(this.t+=1/o,this.acc+=p,this.acc>=1&&this.grains.length<64){this.acc-=1;let d=s.position+s.scan*this.t*.1+s.spread*this.rng.noise()+this.mod*.3;d=(d%1+1)%1;let k=s.pitchJitter*this.rng.noise();this.grains.push({pos:d*(i.length-h*2*c),inc:c*2**(k/1200),age:0,len:h})}let u=0;for(let d=this.grains.length-1;d>=0;d--){let k=this.grains[d],A=k.age/k.len,v=s.window*.45+.05,T=A<v?.5-.5*Math.cos(Math.PI*A/v):A>1-v?.5-.5*Math.cos(Math.PI*(1-A)/v):1;u+=fr(i,k.pos)*T,k.pos+=k.inc,k.age++,k.age>=k.len&&this.grains.splice(d,1)}let x=1/Math.sqrt(Math.max(1,s.density*s.size));e[l]+=this.f.run(u*x)*this.env.next()*this.gain*1.8}}},mr={id:"granular",name:"Granular",family:"granular",needsSamples:!0,summary:"Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",lesson:"Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",params:Ca,Voice:es,presets:{"Frozen moment":{position:.25,scan:0,spread:.01,size:.12,density:60,attack:.3,sustain:.9,release:1},Cloud:{position:.5,scan:.3,spread:.3,size:.04,density:120,pitchJitter:40,attack:.5,sustain:.9,release:2}}};var Ge={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},ss={Clearwater:{...Ge},"Velvet Current":{...Ge,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...Ge,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...Ge,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...Ge,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...Ge,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},gr={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function za(t){return 440*2**((t-69)/12)}var $e=t=>Math.max(0,Math.min(1,t)),Yt=new Float32Array(4097);for(let t=0;t<=4096;t++)Yt[t]=Math.sin(t*Math.PI/2048);function Ie(t){t=(t-Math.floor(t))*4096;let e=t|0;return Yt[e]+(t-e)*(Yt[e+1]-Yt[e])}function ts(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var ns=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},Jt=class{rate;p={...Ge};voices;channels=Array.from({length:16},(e,n)=>ts(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>za(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new ns),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,r=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=r,this.panic();for(let s=0;s<16;s++)this.channels[s]=ts(this.zone(s)===s?2:r)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let r=this.frequency(n.ch,n.n);r&&n.baseHz&&(n.target*=r/n.baseHz),r&&(n.baseHz=r)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,r,s,o=1){if(!this.frequency(e,n))return;let i;if(this.legato&&this.zone(e)!==e)for(let h of this.voices)h.live&&h.ch===e&&h.n!==n&&(h.down||!h.pedal&&this.frame-h.off<.032*this.rate&&h.gate>.3)&&(!i||h.start>i.start)&&(i=h);if(i){i.n=n,i.down=!0,i.off=-1,i.start=this.frame,i.pedal=!1,i.poly=-1,i.vel=r,i.glide=!0;return}let c=1/0;for(let h of this.voices){if(!h.live){i=h;break}let p=(h.down?4:h.pedal?2:0)+h.gate*(.1+h.e)*(.1+h.vel);p<c&&(c=p,i=h)}i&&(i.live&&(this.steal+=i.last),i.live=i.down=!0,i.pedal=i.glide=!1,i.ch=e,i.n=n,i.vel=r,i.poly=-1,i.start=this.frame,i.off=-1,i.a=i.m=i.h=i.b=i.attack=i.last=0,i.gate=i.e=i.t=i.hit=1,i.pan=s===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,s)),i.level=o,this.targets(i),i.hz=i.target)}targets(e){let n=this.channels[e.ch],r=this.zone(e.ch),s=this.channels[r],o=n!==s,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(o?s.bend*s.range:0))/12)));let i=n.y+(o?s.y:0),c=$e((e.poly>=0?e.poly:n.z)+(o?s.z:0)),h=n.vol*n.exp*(o?s.vol*s.exp:1);e.attack||(e.y=i,e.z=c,e.v=h,e.gain=e.vel),e.toY=i,e.toZ=c,e.toV=h}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,r){let s=e[0],o=s&15,a=s>>4,i=e[1]&127,c=e[2]&127,h=this.channels[o];if(a===9&&c)return this.on(o,i,c/127,n,r);if(a===8||a===9){let p;for(let l of this.voices)l.live&&l.down&&l.ch===o&&l.n===i&&(!p||p.start>l.start)&&(p=l);p&&this.off(p,a===8?c/127:.5)}else if(a===14)h.bend=((c<<7)+i-8192)/8192;else if(a===13)h.z=i/127;else if(a===10)for(let p of this.voices)p.live&&p.down&&p.n===i&&p.ch===o&&(p.poly=c/127);else if(a===11){if(i===74&&(h.y=(c-64)/64),i===2&&(this.breath=c/127),i===7&&(h.vol=c/127),i===11&&(h.exp=c/127),i===101&&(h.msb=c),i===100&&(h.lsb=c),(i===98||i===99)&&(h.msb=127),h.msb===0&&h.lsb===0&&(i===6&&(h.range=c),i===38&&(h.range=Math.floor(h.range)+c/100)),i===6&&!h.msb&&h.lsb===6&&c<=15){let p=l=>c===0?l:Math.max(0,Math.min(l,14-c));o===0&&this.zones(c,p(this.upper)),o===15&&this.zones(p(this.lower),c)}if(i===121&&(this.channels[o]=ts(h.range),this.breath=-1),i===64&&(h.damper=c>=64),i===64||i===121||i===120||i===123)for(let p of this.voices)!p.live||o!==p.ch&&o!==this.zone(p.ch)||(i===120&&(p.live=p.down=p.pedal=!1),i===123&&p.down&&this.off(p,.5),p.pedal&&!this.channels[p.ch].damper&&!this.channels[this.zone(p.ch)].damper&&(p.pedal=!1))}}render(e,n,r=0,s=e.length){let o=this.rate,a=this.p,i=this.sm;e.fill(0,r,s),n.fill(0,r,s);let c=Math.max(0,this.breath),h=this.air,p=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let d of this.voices){if(!d.live)continue;let k=d.toY,A=d.toZ,v=d.toV;d.down&&(this.targets(d),k=d.toY,A=d.toZ,v=d.toV);let T=2**((d.n-60)/57)/o,y=Math.exp(-3*T/a.decay),S=Math.exp(-3*T/a.ring),I=Math.exp(-T/.033),z=Math.exp(-6*(.57+d.lift)/(o*a.release)),_=d.glide?p:i,V=h,R=this.breathActive;for(let de=r;de<s;de++){d.hz+=(d.target-d.hz)*_,d.y+=(k-d.y)*i,d.z+=(A-d.z)*i,d.v+=(v-d.v)*i,d.gain+=(d.vel-d.gain)*i,V+=(c-V)*i,R+=((this.breath<0?0:1)-R)*i;let B=d.hz/o,ne=d.z*a.press,we=d.y*a.slide,C=V*a.breath,H=$e(.78*ne+.76*C),O=1-a.velocity*(1-d.gain),W=$e(.47+.55*we+.29*H),X=$e((.46/B-1.3)/(a.ratio+1)),Z=a.body*(.2+.66*W+.7*O*(d.t+.48*d.hit)+.35*H)*$e((.47/B-1)/5),E=Ie(d.a+.159155*Z*Ie(d.m)),N=$e(.21+.78*W+.19*H)*a.bell,J=X*N*(.25+(1.02*O+1.03*O*O)*d.t+.59*O*d.hit+1.15*Math.max(0,we)+.86*H),oe=Ie(d.a+.159155*J*Ie(d.h)),fe=$e((.46/B-2)/5)*a.strike*d.hit*O*(.33*Ie(d.b)+.18*Ie(2*d.a)),Re=E*.56+oe*.44+(.05+.19*W)*a.body*Ie(2*d.a)*$e(.46/B-2),ke=$e(a.sustain+.56*H+.14*Math.max(we,0)),Me=d.e+(1-d.e)*ke;d.attack+=(1-d.attack)*this.fast,!d.down&&!d.pedal?d.gate*=z:d.gate+=(1-d.gate)*i;let tt=.168*a.trim*d.level*Math.sqrt(O)*(.33+.67*O)*d.attack*d.gate*d.v,Ln=(1+.54*ne)*(1+a.breath*(1.36*V-.86*R)),nt=(Re*Me+fe)*tt*Ln*$e(.48/B-1);if(d.last=nt,e[de]+=nt*(1-d.pan),n[de]+=nt*(1+d.pan),d.a+=B,d.a-=Math.floor(d.a),d.m+=B*2,d.m-=Math.floor(d.m),d.h+=B*(a.ratio+a.stretch*.071)+.47*a.stretch/o,d.h-=Math.floor(d.h),d.b+=B*(3.003+3.78*a.stretch),d.b-=Math.floor(d.b),d.e*=y,d.t*=S,d.hit*=I,d.gate<1e-4){d.live=!1;break}}Math.abs(d.target-d.hz)<.01&&(d.glide=!1)}let l=this.dl,u=this.dr,x=l.length;for(let d=r;d<s;d++){this.air+=(c-this.air)*i,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*i;let k=e[d]+this.steal,A=n[d]+this.steal;this.steal*=.94;let v=this.w,T=this.phase,y=v+x-o*(.012+.0024*Ie(T)),S=v+x-o*(.015+.0027*Ie(T+.31)),I=y|0,z=S|0,_=l[I%x]*(1-y+I)+l[(I+1)%x]*(y-I),V=u[z%x]*(1-S+z)+u[(z+1)%x]*(S-z);this.wetL+=.31*(u[(v+x-this.tap1)%x]-this.wetL),this.wetR+=.31*(l[(v+x-this.tap2)%x]-this.wetR),l[v]=k+.56*this.wetL,u[v]=A+.51*this.wetR;let R=a.tremolo*Ie(T*11);k=(k+a.shimmer*.57*_+a.space*.77*this.wetL)*(1+.44*R)*this.volume,A=(A+a.shimmer*.57*V+a.space*.77*this.wetR)*(1-.44*R)*this.volume,e[d]=k/Math.sqrt(1+k*k),n[d]=A/Math.sqrt(1+A*A),this.w=(v+1)%x,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=s-r}};yt();st();yt();st();function ls(t,e){let n=t.zones;if(e<=n[0].pitch)return[[n[0],1]];if(e>=n[n.length-1].pitch)return[[n[n.length-1],1]];let r=0;for(;n[r+1].pitch<e;)r++;let s=(e-n[r].pitch)/(n[r+1].pitch-n[r].pitch);return[[n[r],1-s],[n[r+1],s]]}yt();st();function br(t,e,n=null){let r=Float64Array.from(e);return n&&n.push(r),t.layers.forEach((s,o)=>{let a=new Float64Array(s.nOut);for(let i=0;i<s.nOut;i++){let c=s.b[i],h=i*s.nIn;for(let p=0;p<s.nIn;p++)c+=s.w[h+p]*r[p];a[i]=o<t.layers.length-1?Math.tanh(c):c}r=a,n&&n.push(r)}),r}function vr(t){return{sizes:t.sizes,layers:t.layers.map((e,n)=>({nIn:t.sizes[n],nOut:t.sizes[n+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}yt();st();var Pc=Ke+xe.length,xr=30;function Na({pitch:t,velocity:e=90,t:n=.3,loudness:r=0,slurred:s=!1}){return[(t-60)/24,(e-64)/64,Math.log2(Math.max(0,n)+.01)/6,Math.max(-60,Math.min(6,r))/30,s?1:0]}var yr=new WeakMap;function wr(t,e){let n=yr.get(t);n||(n=vr(t.net),yr.set(t,n));let r=br(n,Na(e)),s=new Float64Array(Ke),o=new Float64Array(xe.length);for(let a=0;a<Ke;a++)s[a]=r[a]*xr;for(let a=0;a<xe.length;a++)o[a]=r[Ke+a]*xr;return{harm:s,noise:o}}var kr=64,Ce=40,Mr=t=>Math.exp(t*.11512925464970229),Sr=t=>440*Math.pow(2,(t-69)/12);var ds=class{constructor(e,n){this.g=Math.tan(Math.PI*Math.min(n,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let n=this.a1*(this.s1+this.g*(e-this.s2)),r=this.s2+this.g*n;return this.s1=2*n-this.s1,this.s2=2*r-this.s2,n*this.k*2}},Qt=class{constructor(e,n){this.sr=e,this.active=!1,this.rand=is(n),this.re=new Float64Array(Ce),this.im=new Float64Array(Ce),this.amp=new Float64Array(Ce),this.target=new Float64Array(Ce),this.bands=xe.map(r=>new ds(e,r)),this.bandAmp=new Float64Array(xe.length),this.bandTarget=new Float64Array(xe.length),this.harmDb=new Float64Array(Ce)}},Xt=class{constructor(e,{voices:n=8,study:r=null}={}){this.sr=e,this.voices=Array.from({length:n},(a,i)=>new Qt(e,101+i)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let s=new Qt(e,7),o=Math.round(e*.5);this.bandNorm=s.bands.map((a,i)=>{if(xe[i]>e*.45)return 0;let c=0;for(let h=0;h<o;h++){let p=a.tick(s.rand()*2-1);h>2e3&&(c+=p*p)}return 1/Math.sqrt(c/(o-2e3))}),r&&this.load(r)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,n){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,n)))}midi(e){let n=e[0]&240,r=e[1]??0,s=e[2]??0;n===144&&s>0?this.noteOn(r,s):n===128||n===144&&s===0?this.noteOff(r):n===176?r===1?this.mod=s/127:r===2||r===11?this.expression=s/127:r===74?this.controls.brightness=(s-64)/63:r===68?this.legato=s>=64:(r===120||r===123)&&this.allOff(r===120):n===224&&(this.bend=((s<<7|r)-8192)/8192*2)}noteOn(e,n=100){if(!this.study)return;let r=this.study;if(this.legato&&this.held.length){let o=this.voices.find(a=>a.active&&!a.released&&a.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let s=this.voices.find(o=>!o.active)??this.voices.reduce((o,a)=>o.level<a.level?o:a);s.active=!0,s.released=!1,s.note=e,s.pitch=e,s.from=e,s.glideT=1e9,s.vel=n,s.t=0,s.relT=0,s.relLevel=1,s.level=0,s.blip=1e9,s.vibPhase=0,s.slurred=!1,s.env=0,s.scoop=r.scoop?.cents??0;for(let o=0;o<Ce;o++)s.re[o]=1,s.im[o]=0,s.amp[o]=0;s.bandAmp.fill(0);for(let o of s.bands)o.s1=0,o.s2=0}noteOff(e){let n=this.held.lastIndexOf(e);if(n>=0&&this.held.splice(n,1),this.legato&&this.held.length){let r=this.voices.find(s=>s.active&&!s.released&&s.note===e);if(r){r.note=this.held[this.held.length-1],r.from=r.pitch,r.glideT=0;return}}for(let r of this.voices)r.active&&!r.released&&r.note===e&&(r.released=!0,r.relT=0,r.relLevel=r.env??1)}allOff(e=!1){this.held=[];for(let n of this.voices)e?n.active=!1:n.active&&(n.released=!0,n.relT=0,n.relLevel=n.env??1)}render(e,n=0,r=e.length){for(let s=n;s<r;s+=kr){let o=Math.min(r,s+kr),a=o-s;for(let i of this.voices)i.active&&this.block(i,e,s,a)}}block(e,n,r,s){let o=this.study,a=this.controls,i=this.sr,c=s/i;if(e.glideT<1e8){e.glideT+=c;let E=Math.max(.005,o.glide||.06),N=1-Math.exp(-e.glideT/(E/3));e.pitch=e.from+(e.note-e.from)*N,N>.999&&(e.glideT=1e9)}else e.pitch=e.note;let h=Math.max(.005,o.scoop?.seconds||.03),p=e.scoop*Math.exp(-e.t/(h/3)),l=o.vibrato||{rate:0,depth:0,delay:0},u=(l.depth||(this.mod>0?20:0))*Math.max(0,1+a.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-l.delay)/.3));e.vibPhase+=2*Math.PI*(l.rate||5.5)*c;let x=p+u*Math.sin(e.vibPhase)+this.bend*100,d=Sr(e.pitch+x/100),k=ls(o,e.pitch),A=k[0][0],v=k.reduce((E,[N,J])=>E+N.velocity*J,0),T=k.reduce((E,[N,J])=>E+N.levelDb*J,0),y=E=>k.reduce((N,[J,oe])=>N+J.envelope[E]*oe,0),S=e.vel-v,I=Math.max(.002,y("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*S)*Math.pow(4,a.attack)),z=Math.max(.01,y("release")*Math.pow(4,a.release)),_=A.kind==="struck",V;if(e.t<I){let E=e.t/I;V=1-(1-E)*(1-E)}else if(_)V=1;else{let E=y("sustain"),N=Math.max(.005,y("decay"));V=E+(1-E)*Math.exp(-(e.t-I)/N)}let R=!!(o.shape&&this.useShape);_&&!e.released&&(R||!A.harmDecay)&&(V*=Math.exp(-Math.max(0,e.t-I)/Math.max(.05,y("decay")))),e.env=V;let de=V;e.released&&(de=e.relLevel*Math.exp(-e.relT/z),e.relT+=c);let B=Math.max(.001,this.expression),ne=(o.dynamics?.dbPerVelocity??.3)*S+20*Math.log10(B),we=(R?0:(o.brightness?.perDb||0)*ne)+a.brightness*6,C=R?wr(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,de*B)),slurred:e.slurred}):null,H=Math.exp(-e.t/Math.max(.015,I)),O=Math.max(0,(o.inharmonicity||0)+a.stretch*(a.stretch>0?.002:0)+(a.stretch<0?a.stretch*(o.inharmonicity||0):0)),W=T+ne+20*Math.log10(Math.max(1e-6,de))+20*Math.log10(this.gain),X=i*.47,Z=0;for(let E=1;E<=Ce;E++){let N=E*d*Math.sqrt(1+O*E*E);if(N>=X)break;Z=E;let J=0;if(C)J=E<=C.harm.length?C.harm[E-1]:C.harm[C.harm.length-1]-12*Math.log2(E/C.harm.length);else for(let[P,fe]of k){let Re=N/Sr(P.pitch),ke=Math.min(1,Math.abs(e.pitch-P.pitch)/12),Me=E+(Re-E)*ke;J+=fe*(cs(P.harm,Me)+cs(P.attackDelta,Me,!0)*H+(_&&P.harmDecay?cs(P.harmDecay,Me,!0)*Math.max(0,e.t-I):0))}J+=we*Math.log2(E),e.target[E-1]=J>-100?Mr(J+W):0;let oe=2*Math.PI*N/i;e.c=e.c||new Float64Array(Ce),e.s=e.s||new Float64Array(Ce),e.c[E-1]=Math.cos(oe),e.s[E-1]=Math.sin(oe)}for(let E=0;E<xe.length;E++){let N=0;if(C)N=C.noise[E];else for(let[J,oe]of k)N+=oe*(J.noise[E]+(J.noiseAttack[E]-J.noise[E])*H);e.blip<.15&&(N+=6*(1-e.blip/.15)),N+=a.breath*18,e.bandTarget[E]=N>-100&&this.bandNorm[E]?Mr(N+W)*this.bandNorm[E]:0}e.blip<1e8&&(e.blip+=c);for(let E=0;E<s;E++){let N=0,J=(E+1)/s;for(let P=0;P<Z;P++){let fe=e.re[P],Re=e.im[P],ke=e.c[P],Me=e.s[P];e.re[P]=fe*ke-Re*Me,e.im[P]=fe*Me+Re*ke,N+=(e.amp[P]+(e.target[P]-e.amp[P])*J)*e.im[P]}let oe=e.rand()*2-1;for(let P=0;P<xe.length;P++){let fe=e.bandAmp[P]+(e.bandTarget[P]-e.bandAmp[P])*J;fe>0&&(N+=fe*e.bands[P].tick(oe))}n[r+E]+=N}for(let E=0;E<Ce;E++){e.amp[E]=E<Z?e.target[E]:0;let N=Math.hypot(e.re[E],e.im[E])||1;e.re[E]/=N,e.im[E]/=N}for(let E=0;E<xe.length;E++)e.bandAmp[E]=e.bandTarget[E];e.t+=c,e.level=W,(e.released&&(W<-90||e.relT>z*12)||_&&e.t-c>I&&W<-95)&&(e.active=!1)}};function cs(t,e,n=!1){if(!t)return 0;let r=t.length;if(n){let h=Math.max(1,Math.min(r,e)),p=Math.floor(h)-1,l=h-Math.floor(h);return(t[p]??0)+((t[Math.min(r-1,p+1)]??0)-(t[p]??0))*l}if(e<=1)return t[0]??-120;let s=r;for(;s>1&&!(t[s-1]>-110);)s--;if(e>=s)return(t[s-1]??-120)-12*Math.log2(e/s);let o=Math.floor(e)-1,a=e-Math.floor(e),i=t[o],c=t[o+1];return i>-110?c>-110?i+(c-i)*a:a<.5?i:-120:a>.5?c:-120}var Ba={body:["Body","thin","full"],bell:["Bell","mellow","glassy"],ratio:["Tine ratio","low tine","high tine"],stretch:["Stretch","true","stretched"],strike:["Strike","soft","hammered"],decay:["Decay","short","long"],ring:["Tine ring","short","long"],release:["Release","stops","lingers"],shimmer:["Shimmer","dry","chorused"],space:["Space","close","roomy"],tremolo:["Tremolo","still","rocking"],sustain:["Sustain","decays","holds"],slide:["Slide response","",""],press:["Press response","",""],breath:["Breath response","",""],velocity:["Velocity","even","touchy"],trim:["Level","quiet","loud"]},Da=new Set(["decay","ring","release"]),Ra=Object.entries(gr).map(([t,[e,n]])=>{let[r,s,o]=Ba[t]??[t,"",""];return m(t,r,e,n,ss.Clearwater[t],{curve:Da.has(t)?"exp":"lin",ends:s?[s,o]:null,group:["slide","press","breath","velocity"].includes(t)?"response":"sound"})}),hs=class{constructor(e){this.sr=e,this.c=new Jt(e,3),this.l=new Float32Array(128),this.r=new Float32Array(128),this.n=-1,this.on=!1;for(let[n,r]of[[101,0],[100,0],[6,48],[38,0],[101,127],[100,127]])this.c.midi([176,n,r])}setParams(e){this.p=e,this.c.p={...e}}noteOn(e,n,r=!1){this.n>=0&&!r&&this.c.midi([128,this.n,64]),this.c.legato=r,this.n=Math.round(e),this.on=!0,this.c.midi([144,this.n,Math.max(1,Math.round(n*127))])}noteOff(){this.n>=0&&this.c.midi([128,this.n,64]),this.on=!1}setExpr(e,n){if(e==="press")this.c.midi([208,Math.round(n*127),0]);else if(e==="mod")this.c.midi([176,74,Math.round(64+n*63)]);else if(e==="bend"){let r=Math.max(0,Math.min(16383,Math.round(8192+n/48*8192)));this.c.midi([224,r&127,r>>7&127])}}get active(){return this.on||this.c.voices.some(e=>e.live)}render(e,n,r){for(let s=n;s<r;s+=128){let o=Math.min(128,r-s);this.c.render(this.l,this.r,0,o);for(let a=0;a<o;a++)e[s+a]+=(this.l[a]+this.r[a])*1.2}}},Ar={id:"clair",name:"Clair",family:"frequency modulation",summary:"The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",lesson:"An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",params:Ra,Voice:hs,presets:Object.fromEntries(Object.entries(ss).map(([t,e])=>[t,{...e}]))},rt=(t,e,n)=>m(t,e,-1,1,0,{ends:n}),ja=[rt("brightness","Brightness",["darker","brighter"]),rt("breath","Breath",["less noise","more noise"]),rt("attack","Attack",["shorter","longer"]),rt("release","Release",["shorter","longer"]),rt("vibrato","Vibrato",["none","twice as deep"]),rt("stretch","Stretch",["as heard","bell-like"])],ps=class{constructor(e){this.sr=e,this.s=new Xt(e,{voices:1}),this.n=-1,this.on=!1}setAssets(e){e?.study&&this.s.load(e.study)}setParams(e){this.p=e;for(let n of Object.keys(this.s.controls))this.s.setControl(n,e[n]??0)}noteOn(e,n,r=!1){this.s.study&&(this.n>=0&&!r&&this.s.midi([128,this.n,0]),this.s.legato=r,this.n=Math.round(e),this.on=!0,this.s.midi([144,this.n,Math.max(1,Math.round(n*127))]))}noteOff(){this.n>=0&&this.s.study&&this.s.midi([128,this.n,0]),this.on=!1}setExpr(e,n){e==="press"?this.s.midi([176,2,Math.round((.7+.3*n)*127)]):e==="mod"&&this.s.midi([176,1,Math.round(n*127)])}get active(){return this.on||this.s.voices.some(e=>e.active)}render(e,n,r){this.s.study&&this.s.render(e,n,r)}},Tr={id:"study",name:"Fieldwork study",family:"additive (learned)",needsStudy:!0,summary:"A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",lesson:"A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",params:ja,Voice:ps,presets:{"As learned":{}}};var wt=[Js,Qs,Xs,Zs,tr,nr,rr,ar,lr,cr,dr,hr,ur,mr,Ar,Tr],Er=Object.fromEntries(wt.map(t=>[t.id,t]));function Q(t){let e=Er[t];if(!e)throw new Error(`No engine called "${t}". Engines: ${wt.map(n=>n.id).join(", ")}`);return e}var qa=wt.filter(t=>!t.needsSamples&&!t.needsStudy);var Ha=["poly","mono","legato"],_a=["cc2","cc11","pressure","off"],Wa=Object.freeze({voices:10,mode:"poly",glide:0,glideAlways:!1,pressTone:1,timbreTone:1,modWheel:1,breathLevel:.8,breathTone:.7}),Ua=Object.freeze({mpe:!0,bend:2,memberBend:48,breath:"cc2"}),Va=Object.freeze({subtractive:{voices:12},fm:{voices:12},additive:{voices:6},wavetable:{voices:10},wavesequence:{voices:8},vector:{voices:8},phasedist:{voices:12},wavefold:{voices:10},formant:{voices:8},karplus:{voices:12,breathLevel:.3},modal:{voices:10,breathLevel:.3},waveguide:{voices:4,breathLevel:1,breathTone:1},pcm:{voices:12},granular:{voices:6},clair:{voices:10},study:{voices:8}}),$r=Object.freeze({"subtractive/Round bass":{mode:"legato",glide:.04,breathLevel:.6},"subtractive/Hollow lead":{mode:"legato",glide:.08,breathLevel:1,breathTone:.9},"subtractive/Soft brass":{breathLevel:1,breathTone:.9},"fm/FM bass":{mode:"legato",glide:.03,breathLevel:.6},"fm/Bell":{voices:16,breathLevel:.2},"fm/Struck tine":{voices:16,breathLevel:.2},"additive/Choir ah":{breathLevel:1},"vector/Breathing reed":{mode:"legato",glide:.03,breathLevel:1,breathTone:.9},"phasedist/CZ-ish brass":{breathLevel:1,breathTone:.9},"phasedist/Resonant pluck":{voices:14,breathLevel:.3},"wavefold/Rubber lead":{mode:"legato",glide:.06,breathLevel:1},"wavefold/Bongo ping":{voices:14,breathLevel:.2},"formant/Choir oo":{breathLevel:1},"formant/Talking bass":{mode:"legato",glide:.04,breathLevel:.8},"karplus/Muted bass":{mode:"mono",voices:1},"modal/Bowed glass":{voices:6,breathLevel:1,breathTone:1},"modal/Church bell":{voices:8,breathLevel:.1},"waveguide/Clarinet":{mode:"legato",glide:.02},"waveguide/Flute":{mode:"legato",glide:.025}}),kt=(t,e,n)=>t<e?e:t>n?n:t,Mt=(t,e)=>typeof t=="number"&&Number.isFinite(t)?t:e;function Ye(t={},e=Wa){let n={...e};if(!t||typeof t!="object")return n;n.voices=Math.round(kt(Mt(t.voices,n.voices),1,16)),n.mode=Ha.includes(t.mode)?t.mode:n.mode,n.glide=kt(Mt(t.glide,n.glide),0,2),n.glideAlways=typeof t.glideAlways=="boolean"?t.glideAlways:n.glideAlways;for(let r of["pressTone","timbreTone","modWheel","breathLevel","breathTone"])n[r]=kt(Mt(t[r],n[r]),0,1);return n}function Zt(t={},e=Ua){let n={...e};return!t||typeof t!="object"||(n.mpe=typeof t.mpe=="boolean"?t.mpe:n.mpe,n.bend=kt(Mt(t.bend,n.bend),0,96),n.memberBend=kt(Mt(t.memberBend,n.memberBend),0,96),n.breath=_a.includes(t.breath)?t.breath:n.breath),n}function St(t){let e=t?.engine??"",n=String(t?.name??""),r=n.includes(": ")?n.slice(n.indexOf(": ")+2):n,s=Ye(Va[e]??{}),o=$r[`${e}/${r}`]??$r[`${e}/${n}`];return o&&(s=Ye(o,s)),t?.play&&(s=Ye(t.play,s)),s}var en="menagerie-preset",Cr=1,Ga=new Set(["CC0-1.0","PDM-1.0","public-domain"]),Ka=()=>globalThis.crypto?.randomUUID?.()??`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;function be(t){let e=Q(t.engine),n=(t.sources??[]).map(s=>({...s,route:s.route??(Ga.has(s.licence)&&s.evidence?"open":"private")})),r=n.length>0?n.every(s=>s.route==="open"):t.route==="open";return{format:en,v:Cr,id:t.id??Ka(),name:t.name??`${e.name} preset`,engine:e.id,params:pe(e,t.params),route:r?"open":"private",licence:r?"CC0-1.0":"NOASSERTION",localOnly:!r,sources:n,lineage:t.lineage??{op:"made",parents:[]},level:t.level??Ya(e,pe(e,t.params),t.assets),fit:t.fit??null,assets:t.assets??null,rating:t.rating??{},...t.play?{play:Ye(t.play)}:{},createdAt:t.createdAt??new Date().toISOString()}}function Ya(t,e,n=null){if(t.needsStudy&&!n?.study)return 0;let r=22050,s=_t(t,e,[{t:0,dur:.5,n:60,vel:.8}],{sampleRate:r,tail:0,voices:1,assets:n,gain:1}),o=0;for(let i=0;i<s.length;i++)o+=s[i]*s[i];let a=Math.sqrt(o/Math.max(1,s.length));return a>1e-6?Math.max(-24,Math.min(48,-20-20*Math.log10(a))):0}var fs=t=>10**((t.level??0)/20);function tn(t){let e=[],n=new Set;for(let s of t)for(let o of s.sources??[]){let a=`${o.name}|${o.url??""}`;n.has(a)||(n.add(a),e.push(o))}let r=t.every(s=>s.route==="open")?"open":"private";return e.length?{sources:r==="private"?e.map(s=>({...s,route:s.route})):e,route:r}:{sources:e,route:r}}function zr(t,{savedAt:e=new Date().toISOString(),tags:n=[],facets:r={}}={}){let s=t.route==="open",o=t.play?.voices;return{envelope:"enkerli-library-item",envelopeVersion:1,id:t.id,kind:"preset",format:en,formatVersion:Cr,title:t.name,creator:"menagerie",app:"menagerie",savedAt:e,provenance:{generator:{app:"menagerie",version:"0.1"},sources:t.sources.map(a=>({name:a.name,licenseClaim:a.licence??"NOASSERTION",licenseStatus:a.route==="open"?"verified":"unverified",...a.evidence?{licenseEvidence:a.evidence}:{}})),license:s?"CC0-1.0":"NOASSERTION"},facets:{piece:"menagerie",presetId:t.id,engine:t.engine,made:Ja(t.lineage?.op),route:t.route,...o?{voices:o>1?"poly":"mono"}:{},...t.fit?{fit:Math.round(t.fit.distance*10)/10}:{},...s?{}:{localOnly:!0},...r},tags:[...new Set(["menagerie",t.engine,t.route,...n])],payload:t}}function Ja(t){return!t||t==="made"?"saved":t}function At(t){return!t||typeof t!="object"?null:t.envelope==="enkerli-library-item"?t.format===en&&(t.kind==="preset"||t.kind==="patch")&&Ir(t.payload)?t.payload:null:Ir(t)?t:null}var Ir=t=>t&&t.format===en&&typeof t.engine=="string"&&t.params;function Qa(t,e=4){let n=Q(t.engine),r=pe(n,t.params),s=[];for(let o of n.params){if(o.choices){s.push({id:o.id,strength:.3,text:`${o.label.toLowerCase()}: ${o.choices[r[o.id]]??r[o.id]}`});continue}if(!o.ends||!o.ends[0])continue;let a=Be(o,r[o.id]),i=Math.abs(a-.5);i<.2||s.push({id:o.id,strength:i,text:`${o.label.toLowerCase()}: ${a<.5?o.ends[0]:o.ends[1]}${i>.4?", far":""}`})}return s.sort((o,a)=>a.strength-o.strength).slice(0,e).map(o=>o.text)}var Lr={colour:"colour",movement:"how the colour moves",level:"loudness over time",noise:"noise",stretch:"stretch"};function Xa(t){if(!t)return"";let e=Object.entries(t.parts??{}).filter(([r])=>Lr[r]).sort((r,s)=>s[1]-r[1])[0];return`${t.distance<4?"very close":t.distance<8?"close":t.distance<14?"in the family":"far"} (${t.distance.toFixed(1)})${e?`; furthest on ${Lr[e[0]]} (${e[1].toFixed(1)})`:""}`}function nn(t){let e=Q(t.engine);return{engine:`${e.name}: ${e.summary}`,standouts:Qa(t),fit:Xa(t.fit),lesson:e.lesson,route:t.route==="open"?"open: CC0, may teach the open model":"private: stays on your devices",lineage:t.lineage?.op??"made"}}var Za=24;var ei=Array.from({length:Za},(t,e)=>1/Math.sqrt(e+1)),g1=ei.reduce((t,e)=>t+e,0);function Or(t,e,n,r){let s=Ht(t,pe(t,e)),o=Ht(t,pe(t,n)),a=t.params.map((i,c)=>i.morph==="switch"?r<.5?s[c]:o[c]:s[c]+(o[c]-s[c])*r);return Dn(t,a)}function Pr(t,e){e=Math.max(0,Math.min(1,e));let n=(r,s,o)=>10**(((r.level??0)+((s.level??0)-(r.level??0))*o)/20);if(t.kind==="glide")return[{engine:t.a.engine,params:Or(Q(t.a.engine),t.a.params,t.b.params,e),gain:n(t.a,t.b,e),assets:t.a.assets}];if(e<.5){let[r,s]=Ks(e*2);return[{engine:t.a.engine,params:t.a.params,gain:r*fs(t.a),assets:t.a.assets},{engine:t.b.engine,params:t.bridge.params,gain:s*fs(t.bridge),assets:t.b.assets}]}return[{engine:t.b.engine,params:Or(Q(t.b.engine),t.bridge.params,t.b.params,(e-.5)*2),gain:n(t.bridge,t.b,(e-.5)*2),assets:t.b.assets}]}var ot=Object.freeze([{id:"edo12",name:"Twelve equal steps",degrees:null},{id:"just",name:"Just intonation (5-limit, on C)",degrees:[0,111.73,203.91,315.64,386.31,498.04,590.22,701.96,813.69,884.36,996.09,1088.27],period:1200},{id:"pyth",name:"Pythagorean (on C)",degrees:[0,113.69,203.91,294.13,407.82,498.04,611.73,701.96,815.64,905.87,996.09,1109.78],period:1200},{id:"meanqc",name:"Quarter-comma meantone",degrees:[0,76.05,193.16,310.26,386.31,503.42,579.47,696.58,772.63,889.74,1006.84,1082.89],period:1200},{id:"werck3",name:"Werckmeister III",degrees:[0,90.22,192.18,294.13,390.22,498.04,588.27,696.09,792.18,888.27,996.09,1092.18],period:1200},{id:"edo19",name:"Nineteen equal steps",degrees:Array.from({length:19},(t,e)=>e*1200/19),period:1200},{id:"edo24",name:"Twenty-four equal steps (quarter tones)",degrees:Array.from({length:24},(t,e)=>e*50),period:1200},{id:"edo31",name:"Thirty-one equal steps",degrees:Array.from({length:31},(t,e)=>e*1200/31),period:1200},{id:"bp",name:"Bohlen-Pierce (thirteen steps of a tritave)",degrees:Array.from({length:13},(t,e)=>e*1901.955/13),period:1901.955}]);function Fr({degrees:t,period:e},n=60){if(!t)return Array.from({length:128},(o,a)=>a);let r=t.length,s=[];for(let o=0;o<128;o++){let a=o-n,i=Math.floor(a/r),c=(a%r+r)%r;s.push(n+(i*e+t[c])/100)}return s}function Nr(t){let e=ot.find(n=>n.id===t)??ot[0];return{name:e.name,pitches:e.degrees?Fr(e):null}}function ti(t){let e=String(t).split(/\r?\n/).filter(a=>!a.startsWith("!"));if(e.length<2)throw new Error("Not a Scala file: it needs a description line and a count.");let n=e[0].trim()||"Scala tuning",r=parseInt(e[1].trim(),10);if(!(r>0&&r<=1024))throw new Error("Not a Scala file: the second line should be how many notes it has.");let s=[];for(let a of e.slice(2)){if(s.length===r)break;let i=a.trim().split(/\s+/)[0];if(!i)continue;let c;if(i.includes("."))c=Number(i);else{let[h,p="1"]=i.split("/");c=1200*Math.log2(Number(h)/Number(p))}if(!Number.isFinite(c))throw new Error(`Not a pitch Scala reads: "${i}".`);s.push(c)}if(s.length!==r)throw new Error(`The file says ${r} notes but has ${s.length}.`);let o=s[r-1];if(!(o>0))throw new Error("The last pitch (the period) should be above the first.");return{name:n,degrees:[0,...s.slice(0,-1)],period:o}}function Br(t,e=60){let n=ti(t);return{name:n.name,pitches:Fr(n,e)}}var Dr=["Keys","Bass","Lead","Pad","Brass","Wind","Voice","Pluck","Bell","Mallet","Organ","Texture"],us={"subtractive/Round bass":"Bass","subtractive/Soft brass":"Brass","subtractive/Hollow lead":"Lead","fm/Struck tine":"Keys","fm/Bell":"Bell","fm/FM bass":"Bass","fm/Reedy pad":"Pad","additive/Hollow wood":"Mallet","additive/Glass bowl":"Bell","additive/Choir ah":"Voice","wavetable/Opening vowel":"Pad","wavetable/Glass sweep":"Pad","wavesequence/Shifting organ":"Organ","wavesequence/Glass rhythm":"Texture","vector/Journey pad":"Pad","vector/Breathing reed":"Wind","phasedist/CZ-ish brass":"Brass","phasedist/Resonant pluck":"Pluck","wavefold/Bongo ping":"Mallet","wavefold/Rubber lead":"Lead","formant/Choir oo":"Voice","formant/Talking bass":"Bass","karplus/Nylon":"Pluck","karplus/Steel":"Pluck","karplus/Koto-ish":"Pluck","karplus/Muted bass":"Bass","modal/Marimba":"Mallet","modal/Church bell":"Bell","modal/Tom":"Mallet","modal/Bowed glass":"Pad","waveguide/Clarinet":"Wind","waveguide/Flute":"Wind","clair/Clearwater":"Keys","clair/Velvet Current":"Keys","clair/Ice Lantern":"Keys","clair/Pocket Wire":"Keys","clair/Air Choir":"Keys","clair/Orbit Glass":"Keys"},ni={subtractive:["cutoff","resonance","envAmount","release"],fm:["l2","d2","feedback","release"],additive:["tilt","oddEven","formant","shimmer"],wavetable:["position","sweep","unison","cutoff"],wavesequence:["rate","glide","cutoff","release"],vector:["x","y","cutoff","release"],phasedist:["dcw","detune","line2","release"],wavefold:["fold","symmetry","foldEnv","gate"],formant:["vowel","buzz","breathy","vibrato"],karplus:["bright","t60","pick","body"],modal:["bright","t60","hardness","bow"],waveguide:["breath","noise","stiffness","loss"],pcm:["start","cutoff","attack","release"],granular:["position","size","density","pitchJitter"],clair:["bell","strike","decay","shimmer"],study:["brightness","breath","attack","release"]};function Rr(t){let e=Q(t);return(ni[e.id]??[]).map(n=>e.params.find(r=>r.id===n)).filter(n=>n&&!n.choices)}var ms=(t,e)=>`builtin:${t}/${e}`,si=t=>(t?.breathLevel??0)>=.75;function jr(){let t=[];for(let e of wt)if(!(e.needsSamples||e.needsStudy))for(let n of Object.keys(e.presets)){let r=`${e.name}: ${n}`,s=St({engine:e.id,name:r});t.push({id:ms(e.id,n),name:r,engine:e.id,engineName:e.name,preset:n,kind:us[`${e.id}/${n}`]??"Texture",play:s,breath:si(s),made:"built in",route:"open"})}return t}var Tt={engine:"clair",preset:"Clearwater"},sn=["Yours","Clair","Fieldwork studies",...Dr];function qr(t){return t.engine==="study"?"Fieldwork studies":t.kept?"Yours":t.engine==="clair"?"Clair":Dr.includes(t.kind)?t.kind:"Texture"}function rn(t,{id:e}={}){let n=t?.envelope==="enkerli-library-item"?t.payload:t;if(!n||n.format!=="fieldwork-study")throw new Error("it isn't a Fieldwork study");if(!Array.isArray(n.zones)||!n.zones.length)throw new Error("the study has no notes to play from");let r=new Set,s=[];for(let a of n.learnedFrom??[]){let i=a.title??a.id??"recording",c=`${a.id??""}|${i}`;r.has(c)||(r.add(c),s.push({name:i,licence:a.licence??n.licence??"NOASSERTION",route:a.route??(n.route==="open"?"open":"private"),...a.id?{evidence:`Fieldwork catalogue entry ${a.id}`}:{}}))}let o=n.controls??{};return be({engine:"study",name:n.name??"Fieldwork study",...e?{id:e}:{},params:Object.fromEntries(Object.entries(o).filter(([,a])=>Number.isFinite(a))),sources:s,route:n.route==="open"?"open":"private",assets:{study:n},lineage:{op:"studied",parents:[]}})}function _r(t){let e=t instanceof Uint8Array?t:new Uint8Array(t),n=(l,u)=>String.fromCharCode(...e.subarray(l,l+u)),r=l=>(e[l]<<24|e[l+1]<<16|e[l+2]<<8|e[l+3])>>>0,s=l=>e[l]<<8|e[l+1];if(n(0,4)!=="MThd")throw new Error("not a MIDI file");let o=s(10),a=s(12);if(a&32768)throw new Error("SMPTE time isn't read yet");let i=8+r(4),c=[],h=[{tick:0,us:5e5}];for(let l=0;l<o&&i+8<=e.length&&n(i,4)==="MTrk";l++){let u=i+8+r(i+4),x=i+8,d=0,k=0,A=()=>{let v=0,T;do T=e[x++],v=v<<7|T&127;while(T&128&&x<u);return v};for(;x<u;){d+=A();let v=e[x];if(v===255){let S=e[x+1];x+=2;let I=A();S===81&&I===3&&h.push({tick:d,us:e[x]<<16|e[x+1]<<8|e[x+2]}),x+=I;continue}if(v===240||v===247){x++;let S=A();x+=S;continue}v&128?(k=v,x++):v=k;let T=v&240,y=T===192||T===208?1:2;c.push({tick:d,k:l,i:c.length,midi:[v,...e.subarray(x,x+y)]}),x+=y}i=u}h.sort((l,u)=>l.tick-u.tick);let p=l=>{let u=0,x=0,d=5e5;for(let k of h){if(k.tick>l)break;u+=(k.tick-x)*d/a/1e6,x=k.tick,d=k.us}return u+(l-x)*d/a/1e6};return c.sort((l,u)=>l.tick-u.tick||l.k-u.k||l.i-u.i),c.map(l=>({t:p(l.tick),midi:l.midi}))}var Hr=([t,e])=>{let n=t&240;return n===224||n===208?`${t}`:n===160?`${t}:${e}`:n===176&&![0,32,64,66,67,98,99,100,101,6,38,120,121,123].includes(e)?`${t}:${e}`:null};function Wr(t,e=8){let n=e/1e3,r=new Array(t.length).fill(1/0),s=new Map;for(let o=t.length-1;o>=0;o--){let a=Hr(t[o].midi);a!==null&&(r[o]=s.has(a)?s.get(a):1/0,s.set(a,t[o].t))}return t.filter((o,a)=>Hr(o.midi)===null||r[a]-o.t>=n)}var ri=t=>t.length?t[t.length-1].t:0,on=class{constructor(e){this.events=e,this.length=ri(e)}due(e,n){let r=this.events,s=0,o=r.length;for(;s<o;){let i=s+o>>1;r[i].t<e?s=i+1:o=i}let a=[];for(let i=s;i<r.length&&r[i].t<n;i++)a.push(r[i]);return a}restore(e){let n=new Map,r=new Map;for(let s of this.events){if(s.t>=e)break;let[o,a,i]=s.midi,c=o&240,h=o&15;c===144&&i>0?r.set(`${h}:${a}`,s.midi):c===128||c===144?r.delete(`${h}:${a}`):c===224||c===208?n.set(`${o}`,s.midi):c===176?n.set(`${o}:${a}`,s.midi):c===160&&n.set(`${o}:${a}`,s.midi)}return[...n.values(),...r.values()]}release(e){return this.restore(e).filter(n=>(n[0]&240)===144).map(n=>[128|n[0]&15,n[1],0])}};var Ur=`/**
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
`,an={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var vs="enkerli.prefs.v1",cn="enkerli.theme",gs="enkerli:prefs",It=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Gr=Object.freeze(Object.fromEntries(Object.entries(It).map(([t,e])=>[t,e[0]]))),$t=()=>{try{return globalThis.localStorage??null}catch{return null}},Et=null,dn=null;function xs(){try{let t=$t();if(!t)return Et?{...Et}:{};let e=t.getItem(vs),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return Et?{...Et}:{}}}function Kr(t){Et={...t};try{$t()?.setItem(vs,JSON.stringify(t))}catch{}}function Yr(){try{let t=$t(),e=t?t.getItem(cn):dn;return e==="light"||e==="dark"?e:null}catch{return dn}}function oi(t){dn=t==="light"||t==="dark"?t:null;try{dn?$t()?.setItem(cn,t):$t()?.removeItem(cn)}catch{}}var ys=(t,e)=>It[t]?.includes(e)??!1;function ze(){let t=xs(),e={...Gr};for(let r of Object.keys(It))ys(r,t[r])&&(e[r]=t[r]);let n=Yr();return n&&(e.colorScheme=n),e}function hn(t={}){let e=xs(),n={};for(let[s,o]of Object.entries(t))ys(s,o)&&(e[s]=o,n[s]=o);"colorScheme"in n&&oi(n.colorScheme),Kr(e);let r=ze();return bs(r),Qr(n),r}function Jr(){return hn({...Gr})}function ai(){let t=xs();if(ys("colorScheme",t.colorScheme))return!1;let e=Yr();return e?(t.colorScheme=e,Kr(t),!0):!1}var ii=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function Ct(t=ze()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:ii("(prefers-color-scheme: dark)")?"dark":"light"}function ln(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function bs(t=ze(),e=globalThis.document?.documentElement){e&&(ln(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),ln(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),ln(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),ln(e,"data-es-motion",t.motion==="system"?null:t.motion))}function Qr(t){try{globalThis.dispatchEvent?.(new CustomEvent(gs,{detail:{...t}}))}catch{}}var Vr=!1;function Xr(){ai(),bs(),!(Vr||typeof globalThis.addEventListener!="function")&&(Vr=!0,globalThis.addEventListener("storage",t=>{t.key!==vs&&t.key!==cn&&t.key!==null||(bs(),Qr(ze()))}))}function Zr(t){let e=()=>t(ze());return globalThis.addEventListener?.(gs,e),()=>globalThis.removeEventListener?.(gs,e)}var li="mtilt:first-sounds:seen",eo="mtilt:first-sounds:nudge-closed",ci=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,to=()=>{try{return globalThis.localStorage??null}catch{return null}};function di(t,e=to()){if(!t||!/^https?:$/.test(t.protocol)||!ci.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(li)||e?.getItem(eo))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function no(t,{location:e=globalThis.location,store:n=to()}={}){let r=di(e,n);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(eo,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,a),t.appendChild(s),s}var hi={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},so={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},pi=0,oo='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',fi='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function j(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function ro({label:t,kind:e,ports:n,selectedId:r,sysex:s,noneOption:o,onSelect:a}){let i=n.some(u=>u.id===r),c=n.length>0&&(o?i:!0),h=j("div","es-device-select");h.dataset.state=n.length?c?"connected":"available":"empty";let p=j("div","es-device-select-head");p.append(j("span","es-device-icon",oo),Object.assign(j("span","es-device-name"),{textContent:t}));let l=j("span","es-device-status");if(l.append(j("span","es-device-led")),l.append(document.createTextNode(n.length&&c?s?"Connected \xB7 SysEx":"Connected":"None")),p.append(l),h.append(p),n.length){let u=j("select","es-control");u.setAttribute("aria-label",t);let x=(d,k)=>Object.assign(document.createElement("option"),{textContent:d,value:k});o&&u.append(x(o,""));for(let d of n)u.append(x(d.name,d.id));u.value=i?r:"",u.addEventListener("change",()=>a?.(u.value||null)),h.append(u)}else h.append(j("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return h}function ui(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,s=j("div","pop-anchor es-display"),o=j("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=j("div","es-popover es-prefs");a.id=r,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${r}-title`);let i=j("div","pop-head"),c=j("span","es-eyebrow es-prefs-title");c.id=`${r}-title`,c.textContent="Display and play",i.append(c),a.append(i);let h={};for(let[y,S]of Object.entries(It)){let I=hi[y],z=j("fieldset","es-prefs-field"),_=j("legend","es-prefs-legend");_.textContent=I.legend,z.append(_);let V=j("div","es-prefs-choices");h[y]={};for(let R of S){let de=j("label","es-prefs-choice"),B=j("input");B.type="radio",B.name=`es-pref-${y}-${t}`,B.value=R,B.addEventListener("change",()=>{B.checked&&(hn({[y]:R}),x(),y==="colorScheme"&&e?.(Ct()),y==="spacing"&&n?.(R))});let ne=j("span","es-prefs-choice-text");ne.textContent=I[R],de.append(B,ne),V.append(de),h[y][R]={input:B,text:ne}}if(z.append(V),so[y]){let R=j("p","es-prefs-hint");R.id=`${r}-${y}-hint`,R.textContent=so[y],z.setAttribute("aria-describedby",R.id),z.append(R)}a.append(z)}let p=j("div","es-prefs-foot"),l=j("p","es-prefs-note");l.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let u=j("button","es-btn es-small es-prefs-reset");u.type="button",u.textContent="Reset to System",u.addEventListener("click",()=>{let y=ze(),S=Jr();x(),y.colorScheme!==S.colorScheme&&e?.(Ct()),y.spacing!==S.spacing&&n?.(S.spacing)}),p.append(l,u),a.append(p),s.append(o,a);function x(){let y=ze();for(let[I,z]of Object.entries(h))for(let[_,{input:V}]of Object.entries(z))V.checked=y[I]===_;let S=h.colorScheme.system.text;S.textContent=`System (${Ct({...y,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function d(){a.style.left="0",a.style.right="auto";let y=a.getBoundingClientRect?.(),S=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!y||!S||!y.width)return;let I=8,z=0;y.right>S-I&&(z=S-I-y.right),y.left+z<I&&(z=I-y.left),z&&(a.style.left=`${z}px`)}function k(){x(),a.hidden=!1,o.setAttribute("aria-expanded","true"),d()}function A({focus:y=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),y&&o.focus())}o.addEventListener("click",()=>a.hidden?k():A({focus:!1})),s.addEventListener("focusout",y=>{!a.hidden&&y.relatedTarget&&!s.contains(y.relatedTarget)&&A({focus:!1})});let v=Zr(()=>x()),T=()=>{a.hidden||d()};return globalThis.addEventListener?.("resize",T),x(),{anchor:s,isOpen:()=>!a.hidden,open:k,close:A,sync:x,destroy(){v(),globalThis.removeEventListener?.("resize",T)}}}function ao(t,e={}){let n={...e},r=++pi,s=j("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),no(t);let o=null,a=()=>{o?.remove(),o=null},i=ui(r,{onColorScheme:u=>n.onThemeChange?.(u),onSpacing:u=>c(u)});s.append(i.anchor);function c(u,x=!1){let d=n.densityTarget;d&&(u==="compact"?d.classList.add("es-dense"):x||d.classList.remove("es-dense"))}c(ze().spacing,!0);let h=u=>{o&&!s.contains(u.target)&&a(),i.isOpen()&&!i.anchor.contains(u.target)&&i.close({focus:!1})},p=u=>{if(u.key==="Escape"&&(a(),i.isOpen())){let x=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:x})}};document.addEventListener("mousedown",h,!0),document.addEventListener("keydown",p);function l(){a();for(let u of[...s.children])u!==i.anchor&&u.remove();if(n.midi){let u=n.midi,x=u.inputs??null,d=u.outputs??null,k=(x?.length??0)+(d?.length??0),A=u.native?"connected":u.unavailable?"unavailable":k>0?"connected":"none",v=j("div","pop-anchor"),T=j("button","es-btn es-small midi-chip");T.id="midi-chip",T.dataset.state=A,T.title="MIDI devices",T.setAttribute("aria-haspopup","dialog"),T.setAttribute("aria-expanded","false"),T.innerHTML=`<span class="midi-led"></span>${oo}${u.native?"MIDI \xB7 native":u.unavailable?"No Web MIDI":`MIDI \xB7 ${k}`}`,T.addEventListener("click",()=>{if(o){a(),T.setAttribute("aria-expanded","false");return}o=j("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let y=j("div","pop-head");y.append(j("span","es-eyebrow","MIDI Devices")),u.badge&&y.append(j("span","feat-badge standalone",u.badge)),o.append(y);let S=j("div","es-device-bar");if(u.native)S.append(j("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(u.unavailable){let z=j("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");z.style.borderColor="var(--es-danger)",S.append(z)}else x&&S.append(ro({label:"MIDI In",kind:"in",ports:x,selectedId:u.selectedInId,sysex:u.sysex,onSelect:u.onSelectIn})),d&&S.append(ro({label:"MIDI Out",kind:"out",ports:d,selectedId:u.selectedOutId,sysex:u.sysex,noneOption:u.noneOption,onSelect:u.onSelectOut}));o.append(S),v.append(o);let I=o.getBoundingClientRect?.();I&&I.left<8&&(o.style.right="auto",o.style.left="0"),T.setAttribute("aria-expanded","true")}),v.append(T),s.append(v)}if(n.library){let u=j("button","es-btn es-small");u.id="library-toggle",u.title="Your saved things",u.setAttribute("aria-haspopup","dialog"),u.innerHTML=`${fi}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,u.addEventListener("click",()=>n.library.onToggle?.()),s.append(u)}if(n.build){let u=j("span","es-btn es-small es-build-chip");u.id="build-chip",u.title="Build id",u.setAttribute("aria-label",`Build ${n.build}`),u.style.cursor="default",u.style.pointerEvents="none",u.style.opacity="0.75",u.textContent=n.build,s.append(u)}}return l(),{root:s,update(u={}){n={...n,...u},l()},destroy(){i.destroy(),document.removeEventListener("mousedown",h,!0),document.removeEventListener("keydown",p),s.remove()}}}function io(){Xr()}var ws="mtilt:handoff:";var zt=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]}});function ks(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function Ms(t=globalThis){try{return t.localStorage??null}catch{return null}}function mi(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function gi(t){let e=atob(t),n=new Uint8Array(e.length);for(let r=0;r<e.length;r++)n[r]=e.charCodeAt(r);return n}function bi(t=Ms(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let r=t.key(n);if(!(!r||!r.startsWith(ws)))try{e-(JSON.parse(t.getItem(r)).at??0)>36e5&&t.removeItem(r)}catch{t.removeItem(r)}}}function vi(t,e,{store:n=Ms(),now:r=Date.now(),base:s=globalThis.location?.href}={}){let o=zt[t];if(!o)return{ok:!1,reason:`There is no piece called ${t}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};bi(n,r);let a=r.toString(36)+Math.random().toString(36).slice(2,7),i={v:1,id:a,to:t,at:r,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?i.b64=mi(e.bytes):i.text=e.text??"";try{n.setItem(ws+a,JSON.stringify(i))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let c=s?new URL(`../${o.slug}/#handoff=${a}`,s).href:`../${o.slug}/#handoff=${a}`;return{ok:!0,id:a,url:c}}function Ss(t,e,{saveFile:n,open:r=o=>globalThis.open?.(o,"_blank"),shell:s=ks()}={}){let o=zt[t];if(!o)return{ok:!1,text:`There is no piece called ${t}.`};if(s)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Saved ${e.name} as ${e.filename} \xB7 open it in ${o.name}`}):{ok:!1,text:`Save it as a file, then open the file in ${o.name}.`};let a=vi(t,e);return a.ok?(!r(a.url)&&globalThis.location&&(globalThis.location.href=a.url),{ok:!0,id:a.id,url:a.url,text:`Opened a copy of ${e.name} in ${o.name} \xB7 the original stays here`}):{ok:!1,text:a.reason}}function lo(t,{store:e=Ms(),loc:n=globalThis.location,history:r=globalThis.history}={}){let s=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!s||!e)return null;let o=ws+s[1],a=null;try{a=JSON.parse(e.getItem(o))}catch{a=null}e.removeItem(o);try{r?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}if(!a||a.to!==t)return null;let i=a.b64!=null?gi(a.b64):new TextEncoder().encode(a.text??""),c={name:a.filename,type:a.mime,size:i.length,text:async()=>new TextDecoder().decode(i),arrayBuffer:async()=>i.buffer.slice(i.byteOffset,i.byteOffset+i.byteLength)};return{from:a.from,fromName:zt[a.from]?.name??a.from,kind:a.kind,name:a.name,detail:a.detail,filename:a.filename,mime:a.mime,file:c}}function co(t){if(typeof t!="string")return"unknown";let e=t.trimStart();if(!e.startsWith("{"))return"unknown";try{let n=JSON.parse(e);return n?.format==="fieldwork-study"||n?.kind==="fieldwork-study"||n?.study&&n?.notes?"fieldwork-study":n?.format==="menagerie-preset"||n?.engine&&n?.params?"menagerie-preset":n?.format?String(n.format):"json"}catch{return"unknown"}}var xi=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"}}),yi={play:"Play",study:"Study"},wi=`
.mtf { --mtf-accent: var(--es-accent); min-height: 100vh; display: flex; flex-direction: column; background: var(--es-bg); color: var(--es-fg);
  font-family: var(--es-font-sans, system-ui, sans-serif); }
.mtf[data-app="trace"] { --es-accent: #7d5c0f; --es-accent-fg: #fff; }
.mtf[data-app="fieldwork"] { --es-accent: #1d6a4d; --es-accent-fg: #fff; }
.mtf[data-app="practice"] { --es-accent: #6a3f8e; --es-accent-fg: #fff; }
.mtf[data-app="menagerie"] { --es-accent: #5a3cc4; --es-accent-fg: #fff; }
.mtf[data-app="lab"] { --es-accent: #9a5413; --es-accent-fg: #fff; }
:root[data-theme="dark"] .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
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
`;function q(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function ki(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=Ur+`
`+wi,t.head.appendChild(e)}function ho(t={}){let e=globalThis.document,n={...xi[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...Mi(t,["name","kind","side"])},r=t.shell??ks();ki(e);try{io()}catch{}let s=q("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let o=q("header","mtf-head es-shellbar"),a=q("div","brand"),i=q("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=an[n.icon]??"";let c=q("div"),h=q("h1","nm",n.name);h.style.margin="0",c.append(h,q("div","k",[n.kind,yi[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,c);let p=q("div","mtf-current");p.setAttribute("aria-label","Now open");let l=q("span","mtf-cur-label"),u=q("span","mtf-dot");u.hidden=!0,u.title="Changed since you chose it",u.setAttribute("role","img"),u.setAttribute("aria-label","changed");let x=q("span","mtf-cur-detail");p.append(l,u,x);let d=q("div","mtf-slot"),k=q("div","mtf-cont");k.hidden=!0;let A=q("button","es-btn","Continue with\u2026");A.type="button",A.setAttribute("aria-haspopup","true"),A.setAttribute("aria-expanded","false");let v=q("div","mtf-menu");v.hidden=!0,v.setAttribute("role","group"),v.setAttribute("aria-label","Continue with another piece");let T=`mtf-menu-${t.app}`;v.id=T,A.setAttribute("aria-controls",T),k.append(A,v);let y=q("div","mtf-cluster");o.append(a,p,d,k,y);let S=q("div","mtf-status");S.setAttribute("role","group"),S.setAttribute("aria-label","Where sound and time come from");let I=q("main","mtf-body");I.id="mtf-body";let z=q("footer","mtf-foot"),_=q("p","mtf-msg");_.setAttribute("role","status"),_.setAttribute("aria-live","polite"),_.dataset.idle=t.idle??"";let V=q("div","mtf-actions");if(z.append(_,V),s.append(o,S,I,z),t.content)I.append(t.content);else for(let C of[...e.body.childNodes])C.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(C.tagName)||I.append(C);e.body.prepend(s);for(let C of I.querySelectorAll("h1"))C.closest(".mtf-keep-h1")||(C.setAttribute("role","heading"),C.setAttribute("aria-level","2"));let R=null;try{R=ao(y,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let de=[],B=C=>{v.hidden=!0,A.setAttribute("aria-expanded","false"),C&&A.focus()};A.addEventListener("click",()=>{if(!v.hidden)return B(!1);ne(),v.hidden=!1,A.setAttribute("aria-expanded","true"),v.querySelector("button:not(:disabled)")?.focus()}),v.addEventListener("keydown",C=>{let H=[...v.querySelectorAll("button:not(:disabled)")],O=H.indexOf(e.activeElement);C.key==="Escape"?(C.preventDefault(),B(!0)):C.key==="ArrowDown"?(C.preventDefault(),H[(O+1)%H.length]?.focus()):C.key==="ArrowUp"&&(C.preventDefault(),H[(O-1+H.length)%H.length]?.focus())}),e.addEventListener("mousedown",C=>{!v.hidden&&!k.contains(C.target)&&B(!1)},!0);function ne(){v.replaceChildren();for(let C of de){let H=typeof C.unavailable=="function"?C.unavailable():C.unavailable,O=q("button","es-btn");O.type="button";let W=r&&C.shellLabel?C.shellLabel:C.label;O.append(q("span",null,W));let X=H||(r?C.shellNote??C.note:C.note);X&&O.append(q("small",null,X)),O.disabled=!!H,O.addEventListener("click",async()=>{B(!0);try{let Z=await C.run();Z?.text&&we.confirm(Z.text)}catch(Z){we.say(Z?.message||String(Z))}}),v.append(O)}}let we={root:s,head:o,slot:d,body:I,status:S,foot:z,shell:r,cluster:R,setCurrent({label:C="",detail:H="",changed:O=!1}={}){l.textContent=C,x.textContent=H,u.hidden=!O},setStatus(C={}){S.replaceChildren();for(let[H,O]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let W=C[H];if(W==null||W==="")continue;let X=typeof W=="string"?{text:W}:W,Z=q(X.open?"button":"span","it");if(X.open&&(Z.type="button",Z.addEventListener("click",X.open)),X.on!=null){let E=q("span","led"+(X.on?" on":""));E.setAttribute("aria-hidden","true"),Z.append(E)}(O||X.word)&&Z.append(q("b",null,X.word??O)),Z.append(q("span",null,X.text)),S.append(Z)}},setContinue(C=[]){de=C,k.hidden=!C.length,v.hidden||ne()},say(C){V.replaceChildren(),_.textContent="",_.textContent=C??""},confirm(C,H=[]){we.say(C);for(let O of H){let W=q("button","es-btn es-small",O.label);W.type="button",W.addEventListener("click",()=>{O.run(),O.once!==!1&&W.remove()}),V.append(W)}},arrival(C,H=[]){I.querySelector(".mtf-arrival")?.remove();let O=q("div","mtf-arrival");O.setAttribute("role","region"),O.setAttribute("aria-label","What arrived"),O.append(q("p",null,C));for(let X of H){let Z=q("button","es-btn es-small",X.label);Z.type="button",Z.addEventListener("click",()=>{X.run?.(),X.close!==!1&&O.remove()}),O.append(Z)}let W=q("button","es-btn es-small","Close");return W.type="button",W.addEventListener("click",()=>O.remove()),O.append(W),I.prepend(O),O}};return we}function Mi(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}function re(t){return String(t??"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/♭/g,"b").replace(/♯/g,"#").trim()}function Je(t,e){if(e==="tags")return t.tags??[];let n=t.facets?.[e];return n==null||n===""?[]:Array.isArray(n)?n.map(String):[String(n)]}function Si(t,e,n){let r=[t.title];for(let s of t.tags??[]){r.push(s);let o=n?n(s):null;o&&r.push(o.label??"",o.fr??"",...o.near??[])}for(let s of e)s.key!=="tags"&&r.push(...Je(t,s.key).map(o=>Lt(s,o)));return r.filter(Boolean).map(re).join(" ")}function Lt(t,e){return t?.labels?.[e]??String(e)}function po(t,e,n,r,s){if(e.setMembers&&!Ai(t,e.setMembers)||e.favOnly&&s!=="favourite"&&!t.favourite||e.minRating&&s!=="rating"&&(t.rating??0)<e.minRating)return!1;for(let a of n){if(a.key===s)continue;let i=e.sel?.[a.key];if(!i||!i.size)continue;let c=Je(t,a.key).map(re),h=[...i].map(re);if(a.key==="tags"?!h.every(p=>c.includes(p)):!h.some(p=>c.includes(p)))return!1}let o=re(e.q);if(o){let a=Si(t,n,r);if(!o.split(/\s+/).every(i=>a.includes(i)))return!1}return!0}var Ai=(t,e)=>e.includes(t.presetId??t.id)||e.includes(t.id);function fo(t,e,n,r){let s=t.filter(a=>po(a,e,n,r));if(e.setMembers){let a=i=>{let c=e.setMembers.indexOf(i.presetId??i.id);return c>=0?c:e.setMembers.indexOf(i.id)};return s.sort((i,c)=>a(i)-a(c))}let o={name:(a,i)=>a.title.localeCompare(i.title),recent:(a,i)=>String(i.savedAt??"").localeCompare(String(a.savedAt??""))||a.title.localeCompare(i.title),rating:(a,i)=>(i.rating??0)-(a.rating??0)||a.title.localeCompare(i.title)}[e.sort??"name"]??((a,i)=>a.title.localeCompare(i.title));return s.sort(o)}function As(t,e,n,r,s){let o=t.filter(p=>po(p,e,s,r,n.key)),a=new Map;for(let p of o)for(let l of Je(p,n.key))a.set(l,(a.get(l)??0)+1);let i=new Set(t.flatMap(p=>Je(p,n.key))),c=(n.values??[]).filter(p=>i.has(p)),h=[...i].filter(p=>!c.includes(p)).sort((p,l)=>(a.get(l)??0)-(a.get(p)??0)||p.localeCompare(l));return[...c,...h].map(p=>({value:p,label:Lt(n,p),count:a.get(p)??0}))}function uo(t,e,n,r,s=8){let o=re(e.q);if(!o)return[];let a=[],i=new Set;for(let c of n)for(let{value:h,label:p,count:l}of As(t,{...e,q:""},c,r,n)){let u=re(p).includes(o)||re(h).includes(o),x=c.key==="tags"&&r?r(h):null,d=x&&[x.label,x.fr].some(A=>A&&re(A).includes(o)),k=c.key+":"+re(h);(u||d)&&l>0&&!i.has(k)&&!e.sel?.[c.key]?.has(h)&&(i.add(k),a.push({facet:c.key,facetLabel:c.label,value:h,label:p,count:l,starts:re(p).startsWith(o),term:x}))}return a.sort((c,h)=>Number(h.starts)-Number(c.starts)||h.count-c.count||c.label.localeCompare(h.label)),a.slice(0,s)}function mo(t,e,n){if(!t.length)return null;let r=t.findIndex(o=>o.id===e||o.presetId===e),s=t.length;return r<0?n>=0?t[0]:t[s-1]:t[((r+n)%s+s)%s]}var Ts=t=>!!re(t.q)||!!t.favOnly||!!t.minRating||Object.values(t.sel??{}).some(e=>e&&e.size);function Es(t,{key:e,order:n=[],labels:r={},other:s="Other"}={}){let o=new Map;for(let i of t){let c=Je(i,e)[0]??s;o.has(c)||o.set(c,[]),o.get(c).push(i)}let a=i=>{let c=n.indexOf(i);return c<0?n.length:c};return[...o.keys()].sort((i,c)=>a(i)-a(c)||String(i).localeCompare(String(c))).map(i=>({value:i,label:r[i]??String(i),presets:o.get(i)}))}var Ti=[{key:"piece",label:"Piece"},{key:"playedBy",label:"Played by",values:["breath","touch","keys","voice","audio"]},{key:"voices",label:"Voices",values:["mono","poly"]},{key:"engine",label:"Engine"},{key:"role",label:"Role",values:["bass","lead","pad","keys","texture","percussion","effect"]},{key:"controller",label:"Controller"},{key:"tuning",label:"Tuning"},{key:"route",label:"Route",values:["open","private"]},{key:"made",label:"Made by"},{key:"tags",label:"Words"}],Ei=[{value:"name",label:"Name"},{value:"recent",label:"Newest"},{value:"rating",label:"Rating"}],Ot=5,$i=0,F=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function Ii(t,e){let n=re(e).split(/\s+/).filter(Boolean);if(!n.length)return F(t);let r=re(t),s=[];for(let i of n){let c=r.indexOf(i);c>=0&&s.push([c,c+i.length])}if(!s.length||r.length!==t.length)return F(t);s.sort((i,c)=>i[0]-c[0]);let o="",a=0;for(let[i,c]of s)i<a||(o+=F(t.slice(a,i))+"<mark>"+F(t.slice(i,c))+"</mark>",a=c);return o+F(t.slice(a))}function go(t,e={}){let n={...e},r="pb"+ ++$i,s=(n.facets??Ti).slice(),o=n.describeTerm??null,a=n.loadOnMove!==!1,i=n.factKeys??["engine","playedBy","voices","tuning","controller"],c=(n.presets??[]).slice(),h=(n.sets??[]).slice(),p=(n.recent??[]).slice(),l={q:"",sel:{},favOnly:!1,minRating:0,sort:n.sort??"name",setId:n.setId??null,setMembers:null,current:n.current??null,edited:!!n.edited,previous:null,active:n.current??null,acIdx:-1,acOpen:!1,comparing:!1,newSet:!1},u=f=>c.find(b=>b.id===f||b.presetId===f)??null,x=()=>h.find(f=>f.id===l.setId)??null,d=()=>{let f=x();l.setMembers=f?f.members.slice():null,f||(l.setId=null)};d();let k=n.groupBy??null,A=()=>k&&!l.setId,v=()=>{let f=fo(c,l,s,o);return A()?Es(f,k).flatMap(b=>b.presets):f};t.classList.add("pb"),t.innerHTML=`
    <div class="pb-bar">
      <span class="pb-title" id="${r}-title">${F(n.title??"Presets")}</span>
      <span class="pb-count" aria-live="polite"></span>
      <div class="pb-search">
        <input type="search" class="pb-q" role="combobox" aria-autocomplete="list" aria-expanded="false"
          aria-controls="${r}-ac" aria-label="Find a preset" placeholder="Find a preset\u2026" autocomplete="off" spellcheck="false">
        <ul class="pb-ac" id="${r}-ac" role="listbox" aria-label="Suggestions" hidden></ul>
      </div>
      <label class="pb-sort-l"><span class="pb-vh">Sort by</span><select class="pb-sort">${Ei.map(f=>`<option value="${f.value}">${f.label}</option>`).join("")}</select></label>
    </div>
    <div class="pb-sets" role="group" aria-label="Sets"></div>
    <details class="pb-filters"><summary>Filters</summary><div class="pb-rail"></div></details>
    <div class="pb-chips"></div>
    <div class="pb-quick"></div>
    <ul class="pb-list" id="${r}-list" role="listbox" tabindex="0" aria-labelledby="${r}-title"></ul>
    <section class="pb-now" aria-label="Now playing"></section>`;let T=f=>t.querySelector(f),y=T(".pb-q"),S=T(".pb-ac"),I=T(".pb-sort"),z=T(".pb-sets"),_=T(".pb-filters"),V=T(".pb-rail"),R=T(".pb-chips"),de=T(".pb-quick"),B=T(".pb-list"),ne=T(".pb-now"),we=T(".pb-count");I.value=l.sort,n.compact&&t.classList.add("pb-compact");function C(){let f=(b,M,$)=>`<button type="button" class="pb-set" aria-pressed="${l.setId===b}" data-set="${F(b??"")}">${F(M)}${$!=null?` <span class="pb-n">${$}</span>`:""}</button>`;z.innerHTML=f(null,"All presets",c.length)+h.map(b=>f(b.id,b.title,b.members.length)).join("")+(n.onNewSet?l.newSet?'<form class="pb-newset"><label><span class="pb-vh">Name of the new set</span><input class="pb-newset-name" placeholder="Name the set" required></label><button type="submit" class="pb-btn">Make the set</button><button type="button" class="pb-btn quiet" data-cancel-set>Cancel</button></form>':'<button type="button" class="pb-set pb-add" data-newset>+ New set</button>':"")}function H(){let f=[],b=c.filter($=>$.favourite).length;if(b&&f.push(`<div class="pb-group"><span class="pb-glabel">Close at hand</span><div class="pb-vals"><button type="button" class="pb-val" aria-pressed="${l.favOnly}" data-fav>\u2605 Favourites <span class="pb-n">${b}</span></button></div></div>`),c.some($=>$.rating)){let $=[Ot,4,3,2,1];f.push(`<div class="pb-group"><span class="pb-glabel">Rating</span><div class="pb-vals">${$.map(L=>`<button type="button" class="pb-val" aria-pressed="${l.minRating===L}" data-rating="${L}" aria-label="${L===Ot?"5 stars":L+" stars and up"}">${"\u2605".repeat(L)}${L===Ot?"":"+"}</button>`).join("")}</div></div>`)}for(let $ of s){let L=As(c,l,$,o,s);L.length<($.key==="tags"?1:2)&&!l.sel[$.key]?.size||f.push(`<div class="pb-group"><span class="pb-glabel">${F($.label)}</span><div class="pb-vals">${L.map(ae=>{let D=!!l.sel[$.key]?.has(ae.value),he=$.key==="tags"&&o?o(ae.value):null;return`<button type="button" class="pb-val" aria-pressed="${D}" ${!D&&!ae.count?"disabled":""} data-f="${F($.key)}" data-v="${F(ae.value)}"${he?.gloss?` title="${F(he.gloss)}"`:""}>${F(ae.label)} <span class="pb-n">${ae.count}</span></button>`}).join("")}</div></div>`)}V.innerHTML=f.join("")||'<p class="pb-hint">Nothing to filter by yet: presets say more about themselves once they are saved in the library.</p>';let M=O().length;_.querySelector("summary").textContent=M?`Filters \xB7 ${M}`:"Filters"}function O(){let f=[];l.favOnly&&f.push({k:"Close at hand",v:"Favourites",clear:"fav"}),l.minRating&&f.push({k:"Rating",v:l.minRating===Ot?"5 stars":`${l.minRating} stars and up`,clear:"rating"});for(let b of s)for(let M of l.sel[b.key]??[])f.push({k:b.label,v:Lt(b,M),clear:`f:${b.key}:${M}`});return f}function W(){let f=O();R.innerHTML=f.length?f.map(b=>`<span class="pb-chip"><span class="pb-k">${F(b.k)}</span> ${F(b.v)}<button type="button" aria-label="Remove the filter ${F(b.k)}: ${F(b.v)}" data-clear="${F(b.clear)}">\xD7</button></span>`).join("")+'<button type="button" class="pb-btn quiet" data-clear="all">Clear all</button>':""}function X(){if(Ts(l)||l.setId){de.innerHTML="";return}let f=c.filter($=>$.favourite),b=p.map(u).filter($=>$&&!$.favourite),M=($,L)=>L.length?`<div class="pb-qrow"><span class="pb-glabel">${$}</span>${L.slice(0,6).map(ae=>`<button type="button" class="pb-qp" data-choose="${F(ae.id)}" aria-current="${ae.id===l.current}">${ae.favourite?'<span aria-hidden="true">\u2605 </span>':""}${F(ae.title)}</button>`).join("")}</div>`:"";de.innerHTML=M("Favourites",f)+M("Recent",b)}let Z=f=>i.flatMap(b=>Je(f,b).map(M=>Lt(s.find($=>$.key===b),M)));function E(f){let b=[f.title,...Z(f)];return f.rating&&b.push(`${f.rating} of 5 stars`),f.favourite&&b.push("favourite"),f.id===l.current&&b.push(l.edited?"playing now, edited":"playing now"),b.join(", ")}function N(){let f=v();if(we.textContent=f.length===c.length?`${c.length}`:`${f.length} of ${c.length}`,!f.length){B.innerHTML=`<li class="pb-empty" role="presentation">${c.length?l.setId&&!Ts(l)?"This set is empty. Choose presets in All presets and add them.":"No preset matches. Try fewer words or filters.":F(n.emptyHint??"No presets yet. Save one and it shows here.")}</li>`,B.removeAttribute("aria-activedescendant");return}f.some(M=>M.id===l.active)||(l.active=(f.find(M=>M.id===l.current)??f[0]).id);let b=M=>{let $=M.id===l.current,L=Z(M).join(" \xB7 "),ae=M.rating?`<span class="pb-stars" aria-hidden="true">${"\u2605".repeat(M.rating)}<span class="off">${"\u2605".repeat(Ot-M.rating)}</span></span>`:"";return`<li role="option" id="${r}-o-${F(M.id)}" data-id="${F(M.id)}" aria-selected="${M.id===l.active}" aria-label="${F(E(M))}" class="pb-row${$?" cur":""}${M.id===l.active?" active":""}"><span class="pb-name">${M.favourite?'<span class="pb-fav" aria-hidden="true">\u2605</span>':""}${Ii(M.title,l.q)}${$&&l.edited?' <span class="pb-edited" aria-hidden="true">edited</span>':""}</span><span class="pb-facts" aria-hidden="true">${F(L)}${$?(L?" \xB7 ":"")+"playing now":""}${M.versions>1?` \xB7 ${M.versions} versions`:""}</span>`+(M.tags?.length?`<span class="pb-tags" aria-hidden="true">${M.tags.map(D=>`<span class="pb-tag">${F(D)}</span>`).join("")}</span>`:"")+ae+"</li>"};B.innerHTML=A()?Es(f,k).map((M,$)=>`<li role="group" class="pb-grp" aria-labelledby="${r}-g-${$}"><div class="pb-ghead" id="${r}-g-${$}">${F(M.label)} <span class="pb-n">${M.presets.length}</span></div><ul role="none" class="pb-sub">${M.presets.map(b).join("")}</ul></li>`).join(""):f.map(b).join(""),B.setAttribute("aria-activedescendant",`${r}-o-${l.active}`)}function J(){let f=l.current?u(l.current):null;if(!f){ne.innerHTML='<p class="pb-hint">Choose a preset to hear it.</p>';return}let b=x(),M=b&&(b.members.includes(f.presetId??f.id)||b.members.includes(f.id)),$=b&&M?b.members.indexOf(f.presetId??f.id):-1,L=o?(f.tags??[]).map(D=>({t:D,term:o(D)})).filter(D=>D.term):[],ae=[...new Set([...c.flatMap(D=>D.tags??[]),...n.suggestWords??[]])];ne.innerHTML=`<div class="pb-now-head"><span class="pb-now-name">${F(f.title)}</span>${l.edited?'<span class="pb-edited">edited, not saved</span>':""}`+(n.onFavourite?`<button type="button" class="pb-btn pb-star${f.favourite?" on":""}" aria-pressed="${f.favourite}" data-fav-toggle>${f.favourite?"\u2605 Favourite":"\u2606 Favourite"}</button>`:"")+`</div><p class="pb-now-facts">${F([...Z(f),f.piece&&!i.includes("piece")?`from ${f.piece}`:""].filter(Boolean).join(" \xB7 "))}</p>`+(n.onRate?`<div class="pb-rate" role="group" aria-label="Rating">${[1,2,3,4,5].map(D=>`<button type="button" class="pb-r${D<=(f.rating??0)?" on":""}" aria-pressed="${D===f.rating}" aria-label="${D} star${D>1?"s":""}" data-rate="${D}">\u2605</button>`).join("")}`+(f.rating?'<button type="button" class="pb-btn quiet" data-rate="0">No rating</button>':"")+"</div>":"")+`<div class="pb-words"><span class="pb-glabel">Words</span>${(f.tags??[]).map(D=>`<span class="pb-tag">${F(D)}${n.onTags?`<button type="button" aria-label="Take away the word ${F(D)}" data-untag="${F(D)}">\xD7</button>`:""}</span>`).join("")||'<span class="pb-hint">none yet</span>'}`+(n.onTags?`<form class="pb-tagform"><label><span class="pb-vh">Add a word for this preset</span><input class="pb-tagin" list="${r}-words" placeholder="Add a word" maxlength="40"></label><datalist id="${r}-words">${ae.map(D=>`<option value="${F(D)}">`).join("")}</datalist></form>`:"")+"</div>"+(L.length?`<dl class="pb-terms">${L.map(({t:D,term:he})=>`<div><dt>${F(he.label??D)}${he.fr?` <span lang="fr-CA">(${F(he.fr)})</span>`:""}</dt><dd>${F(he.gloss??"")}${he.url?` <a href="${F(he.url)}" target="_blank" rel="noopener">More about it</a>`:""}</dd></div>`).join("")}</dl>`:"")+(b&&n.onSetMembers?`<div class="pb-inset"><span class="pb-glabel">${F(b.title)}</span>${M?`<span>${$+1} of ${b.members.length}</span><button type="button" class="pb-btn quiet" data-move="-1" aria-label="Earlier in the set">\u2191</button><button type="button" class="pb-btn quiet" data-move="1" aria-label="Later in the set">\u2193</button><button type="button" class="pb-btn" data-inset>Take out of the set</button>`:'<button type="button" class="pb-btn" data-inset>Add to the set</button>'}</div>`:"")+(l.previous?`<p class="pb-hint">Hold <kbd>B</kbd>, or press and hold <button type="button" class="pb-btn quiet" data-compare>Compare</button>, to hear ${F(u(l.previous)?.title??"the one before")}.</p>`:"")}function oe(){let f=l.acOpen?uo(c,l,s,o):[];if(S._items=f,y.setAttribute("aria-expanded",String(f.length>0)),!f.length){S.hidden=!0,S.innerHTML="",y.removeAttribute("aria-activedescendant");return}S.hidden=!1,S.innerHTML=f.map((b,M)=>`<li role="option" id="${r}-ac-${M}" aria-selected="${M===l.acIdx}" data-ac="${M}" class="${M===l.acIdx?"active":""}"><span>${F(b.label)}</span><span class="pb-k">${F(b.facetLabel)}${b.term&&re(b.term.label??"")!==re(b.value)?" \xB7 "+F(b.term.label):""}</span><span class="pb-n">${b.count}</span></li>`).join(""),l.acIdx>=0?y.setAttribute("aria-activedescendant",`${r}-ac-${l.acIdx}`):y.removeAttribute("aria-activedescendant")}function P(){C(),H(),W(),X(),N(),J()}function fe(f,b){if(!f)return;f.id!==l.current&&(l.previous=l.current,l.current=f.id,l.edited=!1,p=[f.id,...p.filter($=>$!==f.id)].slice(0,8),n.onRecent&&n.onRecent(p.slice())),l.active=f.id,n.onChoose&&n.onChoose(f,{how:b}),X(),N(),J();let M=B.querySelector(`[data-id="${Re(f.id)}"]`);M&&M.scrollIntoView&&M.scrollIntoView({block:"nearest"})}let Re=f=>String(f).replace(/["\\]/g,"\\$&");function ke(f,{to:b}={}){let M=v();if(!M.length)return;let $;if(b==="first")$=M[0];else if(b==="last")$=M[M.length-1];else{let L=M.findIndex(ae=>ae.id===l.active);$=M[Math.max(0,Math.min(M.length-1,L<0?0:L+f))]}a?fe($,"move"):(l.active=$.id,N())}function Me(){if(l.comparing||!l.previous)return;let f=u(l.previous);f&&(l.comparing=!0,t.classList.add("pb-comparing"),n.onChoose&&n.onChoose(f,{how:"compare"}))}function tt(){if(!l.comparing)return;l.comparing=!1,t.classList.remove("pb-comparing");let f=u(l.current);f&&n.onChoose&&n.onChoose(f,{how:"compare-end"})}function Ln(f,b){let M=l.sel[f]??(l.sel[f]=new Set);M.has(b)?M.delete(b):M.add(b),P()}y.addEventListener("input",()=>{l.q=y.value,l.acOpen=!0,l.acIdx=-1,oe(),H(),W(),X(),N()}),y.addEventListener("focus",()=>{l.q&&(l.acOpen=!0,oe())}),y.addEventListener("blur",()=>setTimeout(()=>{l.acOpen=!1,oe()},150)),y.addEventListener("keydown",f=>{let b=S._items??[];if(f.key==="ArrowDown")f.preventDefault(),l.acOpen&&b.length&&l.acIdx<b.length-1?(l.acIdx++,oe()):(l.acOpen=!1,oe(),B.focus());else if(f.key==="ArrowUp"&&l.acOpen&&b.length)f.preventDefault(),l.acIdx=Math.max(-1,l.acIdx-1),oe();else if(f.key==="Enter"){f.preventDefault();let M=b[l.acIdx];if(M)nt(M);else{let $=v()[0];$&&(fe($,"enter"),B.focus())}}else f.key==="Escape"&&(l.acOpen&&b.length?(l.acOpen=!1,oe()):y.value&&(y.value="",l.q="",P()))});function nt(f){(l.sel[f.facet]??(l.sel[f.facet]=new Set)).add(f.value),y.value="",l.q="",l.acOpen=!1,l.acIdx=-1,oe(),P(),y.focus()}return S.addEventListener("mousedown",f=>{let b=f.target.closest("[data-ac]");b&&(f.preventDefault(),nt((S._items??[])[+b.getAttribute("data-ac")]))}),I.addEventListener("change",()=>{l.sort=I.value,N()}),z.addEventListener("click",f=>{if(f.target.closest("[data-newset]")){l.newSet=!0,C();let $=z.querySelector(".pb-newset-name");$&&$.focus();return}if(f.target.closest("[data-cancel-set]")){l.newSet=!1,C();return}let b=f.target.closest("[data-set]");if(!b)return;let M=b.getAttribute("data-set")||null;l.setId=M,d(),n.onSetChoose&&n.onSetChoose(M),P()}),z.addEventListener("submit",f=>{f.preventDefault();let b=z.querySelector(".pb-newset-name")?.value.trim();l.newSet=!1,b&&n.onNewSet&&n.onNewSet(b,l.current?[u(l.current)?.presetId??l.current]:[]),C()}),V.addEventListener("click",f=>{let b=f.target.closest("button");if(!(!b||b.disabled)){if(b.hasAttribute("data-fav")){l.favOnly=!l.favOnly,P();return}if(b.hasAttribute("data-rating")){let M=+b.getAttribute("data-rating");l.minRating=l.minRating===M?0:M,P();return}b.hasAttribute("data-f")&&Ln(b.getAttribute("data-f"),b.getAttribute("data-v"))}}),R.addEventListener("click",f=>{let b=f.target.closest("[data-clear]");if(!b)return;let M=b.getAttribute("data-clear");if(M==="all")l.sel={},l.favOnly=!1,l.minRating=0,l.q="",y.value="";else if(M==="fav")l.favOnly=!1;else if(M==="rating")l.minRating=0;else if(M.startsWith("f:")){let $=M.slice(2),L=$.indexOf(":");l.sel[$.slice(0,L)]?.delete($.slice(L+1))}P(),y.focus()}),de.addEventListener("click",f=>{let b=f.target.closest("[data-choose]");b&&fe(u(b.getAttribute("data-choose")),"quick")}),B.addEventListener("click",f=>{let b=f.target.closest("[role=option]");b&&fe(u(b.getAttribute("data-id")),"click")}),B.addEventListener("dblclick",f=>{let b=f.target.closest("[role=option]");if(b){let M=u(b.getAttribute("data-id"));fe(M,"enter"),n.onDone&&n.onDone(M)}}),B.addEventListener("keydown",f=>{if(f.key==="ArrowDown")f.preventDefault(),ke(1);else if(f.key==="ArrowUp")f.preventDefault(),ke(-1);else if(f.key==="Home")f.preventDefault(),ke(0,{to:"first"});else if(f.key==="End")f.preventDefault(),ke(0,{to:"last"});else if(f.key==="Enter"||f.key===" "&&!a){f.preventDefault();let b=u(l.active);b&&(fe(b,"enter"),n.onDone&&n.onDone(b))}else(f.key==="b"||f.key==="B")&&!f.metaKey&&!f.ctrlKey&&!f.altKey?(f.preventDefault(),f.repeat||Me()):f.key.length===1&&/\S/.test(f.key)&&!f.metaKey&&!f.ctrlKey&&!f.altKey&&(f.preventDefault(),y.focus(),y.value+=f.key,l.q=y.value,l.acOpen=!0,oe(),H(),W(),X(),N())}),B.addEventListener("keyup",f=>{(f.key==="b"||f.key==="B")&&tt()}),B.addEventListener("blur",tt),ne.addEventListener("click",f=>{let b=u(l.current);if(!b)return;if(f.target.closest("[data-fav-toggle]")){b.favourite=!b.favourite,n.onFavourite&&n.onFavourite(b,b.favourite),P();return}let M=f.target.closest("[data-rate]");if(M){let D=+M.getAttribute("data-rate");b.rating=D===b.rating?0:D,n.onRate&&n.onRate(b,b.rating),H(),N(),J();return}let $=f.target.closest("[data-untag]");if($){let D=$.getAttribute("data-untag");b.tags=(b.tags??[]).filter(he=>re(he)!==re(D)),n.onTags&&n.onTags(b,{add:[],remove:[D]}),P();return}let L=x();if(L&&f.target.closest("[data-inset]")){let D=b.presetId??b.id,he=L.members.includes(D)||L.members.includes(b.id);L.members=he?L.members.filter(Ue=>Ue!==D&&Ue!==b.id):[...L.members,D],d(),n.onSetMembers&&n.onSetMembers(L,L.members.slice()),P();return}let ae=f.target.closest("[data-move]");if(L&&ae){let D=b.presetId??b.id,he=L.members.indexOf(D),Ue=he+Number(ae.getAttribute("data-move"));if(he<0||Ue<0||Ue>=L.members.length)return;[L.members[he],L.members[Ue]]=[L.members[Ue],L.members[he]],d(),n.onSetMembers&&n.onSetMembers(L,L.members.slice()),N(),J();return}}),ne.addEventListener("pointerdown",f=>{f.target.closest("[data-compare]")&&Me()}),ne.addEventListener("pointerup",tt),ne.addEventListener("pointerleave",tt),ne.addEventListener("submit",f=>{f.preventDefault();let b=u(l.current),$=ne.querySelector(".pb-tagin")?.value.trim().replace(/^#/,"").slice(0,40);!b||!$||((b.tags??[]).some(L=>re(L)===re($))||(b.tags=[...b.tags??[],$],n.onTags&&n.onTags(b,{add:[$],remove:[]})),P(),ne.querySelector(".pb-tagin")?.focus())}),P(),{setPresets(f){c=(f??[]).slice(),P()},getPresets:()=>c.slice(),setCurrent(f,{edited:b=!1}={}){let M=u(f);M&&M.id!==l.current?(l.previous=l.current,l.current=M.id,l.active=M.id):M||(l.current=f),l.edited=!!b,X(),N(),J()},setEdited(f){l.edited=!!f,N(),J()},setSets(f,b=l.setId){h=(f??[]).map(M=>({...M,members:(M.members??[]).slice()})),l.setId=b,d(),P()},setRecent(f){p=(f??[]).slice(),X()},step(f=1){let b=mo(v(),l.current,f);return b&&fe(b,"step"),b},position(){let f=v();return{index:f.findIndex(b=>b.id===l.current),count:f.length,set:x()?.title??null}},focus(){B.focus()},focusSearch(){y.focus()},getState:()=>({q:l.q,sel:Object.fromEntries(Object.entries(l.sel).map(([f,b])=>[f,[...b]])),favOnly:l.favOnly,minRating:l.minRating,sort:l.sort,setId:l.setId,current:l.current,edited:l.edited}),destroy(){t.innerHTML="",t.classList.remove("pb","pb-compact","pb-comparing")}}}var Ci={"fieldwork-study":"a Fieldwork study","menagerie-preset":"a Menagerie sound","consort-arrangement":"a Consort arrangement","vane-preset":"a Vane preset","enkerli-take":"a take",json:"a JSON file Menagerie doesn't know",unknown:"not a sound file (no JSON in it)"},zi=t=>Ci[t]??`a "${t}" file`;function $s(t){let e=co(t);if(e==="menagerie-preset"){let n=null;try{n=At(JSON.parse(t))}catch{n=null}if(!n)return{ok:!1,kind:e,what:"a Menagerie sound",why:"its settings are missing or damaged"};try{return{ok:!0,kind:e,preset:be(n),name:n.name??"sound"}}catch(r){return{ok:!1,kind:e,what:"a Menagerie sound",why:r.message}}}if(e==="fieldwork-study")try{let n=rn(JSON.parse(t));return{ok:!0,kind:e,preset:n,name:n.name}}catch(n){return{ok:!1,kind:e,what:"a Fieldwork study",why:n.message}}return{ok:!1,kind:e,what:zi(e)}}function bo(t,e,n){let r=e.why?`, but ${e.why}`:"";return`${t} is ${e.what}${r}. The sound is still ${n}. Menagerie opens its own sound files (.preset.json) and Fieldwork studies.`}var vo=[{id:"dio-smoothie-2026-11-29",title:"Dio Smoothie",about:"A breath line, three phrases (Nov 29)",rows:[[300,225,0,64],[300,177,74,64],[300,209,0],[300,145,67,97],[345,176,2,127],[518,226,0,64],[518,178,74,64],[518,210,0],[518,146,69,53],[522,129,67,1],[525,176,2,46],[550,176,2,46],[573,176,2,39],[613,176,2,33],[666,176,2,17],[706,176,2,7],[735,130,69,1],[736,176,2,0],[892,225,0,64],[892,177,74,64],[892,209,0],[892,145,65,53],[1040,129,65,1],[1044,176,2,0],[1219,225,0,64],[1219,177,74,64],[1219,209,0],[1219,145,62,30],[1264,176,2,30],[1282,176,2,26],[1298,176,2,23],[1316,176,2,21],[1370,226,0,64],[1370,178,74,64],[1370,210,0],[1370,146,66,5],[1373,130,66,1],[1374,129,62,1],[1377,176,2,0],[1542,225,0,64],[1542,177,74,64],[1542,209,0],[1542,145,67,90],[1558,176,2,85],[1688,176,2,16],[1721,129,67,1],[1726,176,2,0],[1888,225,0,64],[1888,177,74,64],[1888,209,0],[1888,145,72,97],[1921,176,2,90],[1937,176,2,90],[2020,176,2,53],[2070,226,0,64],[2070,178,74,64],[2070,210,0],[2070,146,74,71],[2074,129,72,1],[2142,176,2,119],[2298,176,2,23],[2320,176,2,19],[2360,176,2,10],[2395,176,2,7],[2465,130,74,1],[2474,176,2,0],[2900,176,2,127],[2902,225,0,64],[2902,177,74,64],[2902,209,0],[2902,145,62,127],[3084,226,0,64],[3084,178,74,64],[3084,210,0],[3084,146,65,92],[3091,129,62,1],[3123,176,2,65],[3160,176,2,71],[3178,176,2,65],[3276,176,2,10],[3298,130,65,1],[3301,176,2,0],[3424,225,0,64],[3424,177,74,64],[3424,209,0],[3424,145,67,103],[3468,176,2,119],[3585,129,67,1],[3588,176,2,0],[3758,225,0,64],[3758,177,74,64],[3758,209,0],[3758,145,65,97],[3799,176,2,85],[3895,176,2,46],[3897,226,0,64],[3897,178,74,64],[3897,210,0],[3897,146,62,46],[3902,129,65,1],[3923,176,2,39],[3985,176,2,46],[4013,176,2,53],[4046,176,2,46],[4101,176,2,30],[4138,130,62,1],[4143,176,2,0],[4257,225,0,64],[4257,177,74,64],[4257,209,0],[4257,145,50,90],[4268,176,2,90],[4308,176,2,108],[4451,176,2,26],[4469,176,2,23],[4532,176,2,26],[4549,176,2,30],[4652,176,2,23],[4680,176,2,21],[4779,176,2,10],[4819,176,2,8],[4834,176,2,7],[4995,129,50,1],[5002,176,2,0],[5422,176,2,127],[5422,225,0,64],[5422,177,74,64],[5422,209,0],[5422,145,69,127],[5603,226,0,64],[5603,178,74,64],[5603,210,0],[5603,146,72,115],[5608,129,69,1],[5624,176,2,97],[5661,176,2,85],[5798,130,72,1],[5818,176,2,0],[5920,225,0,64],[5920,177,74,64],[5920,209,0],[5920,145,67,85],[5970,176,2,119],[6030,176,2,103],[6083,176,2,108],[6101,226,0,64],[6101,178,74,64],[6101,210,0],[6101,146,70,108],[6106,129,67,1],[6115,176,2,113],[6258,176,2,19],[6286,130,70,1],[6291,176,2,0],[6401,176,2,78],[6401,225,0,64],[6401,177,74,64],[6401,209,0],[6401,145,62,78],[6468,176,2,108],[6508,176,2,103],[6521,176,27,23],[6527,176,2,97],[6547,226,0,64],[6547,178,74,64],[6547,210,0],[6547,146,65,97],[6552,129,62,1],[6571,176,2,90],[6642,176,2,85],[6693,176,2,78],[6798,130,65,1],[6823,176,2,0],[6910,225,0,64],[6910,177,74,64],[6910,209,0],[6910,145,60,71],[6918,176,2,65],[6989,176,2,85],[7001,176,27,13],[7069,176,2,78],[7101,176,2,85],[7124,226,0,64],[7124,178,74,64],[7124,210,0],[7124,146,62,85],[7130,129,60,1],[7145,176,2,90],[7189,176,2,85],[7304,176,2,23],[7334,176,2,17],[7359,176,2,14],[7384,176,2,10],[7430,176,2,8],[7469,176,2,7],[7506,225,0,64],[7506,177,74,64],[7506,209,0],[7506,145,50,7],[7511,130,62,1],[7526,129,50,1],[7529,176,2,0],[7636,225,0,64],[7636,177,74,64],[7636,209,0],[7636,145,38,97],[7652,176,2,90],[7672,176,2,97],[7775,226,0,64],[7775,178,74,64],[7775,210,0],[7775,146,50,56],[7782,129,38,1],[7795,176,2,46],[7848,176,2,53],[7890,176,2,46],[7946,225,0,64],[7946,177,74,64],[7946,209,0],[7946,145,38,46],[7951,130,50,1],[8010,176,2,53],[8041,176,2,65],[8095,176,2,71],[8176,176,2,65],[8214,176,2,65],[8256,176,2,53],[8309,176,2,46],[8343,176,2,39],[8371,176,2,33],[8392,176,2,30],[8417,176,2,26],[8434,176,2,23],[8473,176,2,17],[8491,176,2,16],[8548,176,2,12],[8568,176,2,10],[8627,176,2,8],[8694,176,2,3],[8787,129,38,1],[8795,176,2,0],[9524,176,27,4],[9674,176,27,0]]},{id:"exquelsh-2026-11-29",title:"Exquelsh, first take",about:"Low MPE notes with pressure and slides (Nov 29)",rows:[[300,225,0,64],[300,177,74,63],[300,145,43,33],[399,177,74,64],[481,209,66],[504,209,67],[527,209,68],[632,209,63],[736,209,52],[762,226,0,64],[762,178,74,63],[762,146,48,9],[829,209,60],[864,178,74,64],[876,209,61],[898,209,62],[922,209,63],[968,209,64],[992,210,53],[1049,209,65],[1049,210,57],[1073,210,58],[1096,209,64],[1154,210,61],[1235,210,68],[1305,210,70],[1363,210,71],[1386,210,72],[1456,210,73],[1526,210,71],[1533,227,0,64],[1533,179,74,63],[1533,147,49,11],[1537,209,63],[1549,210,70],[1560,209,62],[1584,210,72],[1595,178,74,70],[1607,210,73],[1630,209,65],[1630,179,74,64],[1642,210,75],[1653,178,74,71],[1665,211,38],[1677,210,77],[1711,210,78],[1711,211,41],[1734,209,62],[1734,178,74,74],[1746,210,79],[1746,211,42],[1769,209,64],[1781,178,74,76],[1781,211,44],[1816,209,63],[1816,178,74,77],[1816,211,43],[1839,178,74,78],[1851,209,61],[1851,210,78],[1863,211,42],[1874,209,62],[1874,210,79],[1885,178,74,77],[1897,209,61],[1897,211,41],[1920,210,78],[1955,209,61],[1967,178,74,78],[1979,210,76],[1990,209,59],[2002,178,74,79],[2013,211,40],[2025,178,74,78],[2048,211,39],[2071,210,75],[2071,211,38],[2094,211,37],[2118,210,74],[2118,211,38],[2129,209,58],[2164,210,75],[2164,211,39],[2199,209,57],[2222,209,56],[2245,178,74,79],[2269,209,55],[2280,178,74,81],[2292,211,36],[2304,209,56],[2327,178,74,84],[2327,210,75],[2327,211,38],[2339,209,55],[2350,210,74],[2361,209,56],[2361,211,37],[2373,210,73],[2385,178,74,88],[2396,210,74],[2454,178,74,96],[2454,210,70],[2489,209,48],[2489,178,74,95],[2513,210,72],[2524,178,74,91],[2547,178,74,92],[2547,211,52],[2570,210,73],[2582,178,74,91],[2605,209,37],[2605,210,74],[2605,211,51],[2640,177,74,65],[2640,209,39],[2652,211,52],[2675,210,73],[2686,211,54],[2698,209,32],[2721,225,72,63],[2721,209,33],[2721,178,74,91],[2745,211,56],[2780,177,74,83],[2780,209,29],[2803,210,72],[2826,178,74,90],[2838,211,50],[2861,178,74,88],[2872,177,74,64],[2884,178,74,87],[2884,210,71],[2907,225,0,64],[2907,178,74,86],[2919,210,71],[2942,210,70],[2954,211,28],[2965,210,69],[2989,209,63],[3035,209,64],[3035,211,26],[3058,227,0,64],[3070,178,74,64],[3070,211,27],[3081,209,67],[3081,179,74,12],[3093,210,55],[3105,179,74,11],[3128,210,54],[3140,211,31],[3151,209,68],[3163,179,74,10],[3174,210,53],[3186,211,30],[3197,210,52],[3197,179,74,10],[3209,211,29],[3232,210,50],[3232,211,28],[3244,209,67],[3244,226,0,64],[3244,227,0,64],[3256,179,74,10],[3256,211,27],[3290,177,74,62],[3302,211,26],[3314,177,74,61],[3314,179,74,13],[3337,177,74,60],[3441,177,74,49],[3453,210,14],[3465,177,74,50],[3488,225,0,64],[3499,211,0],[3522,177,74,47],[3534,179,74,47],[3544,131,49,1],[3546,210,2],[3555,130,48,17],[3569,225,0,64],[3592,177,74,60],[3592,209,2],[3595,129,43,12],[3611,225,0,64],[3611,177,74,63],[3611,209,0],[3611,145,43,1],[3708,177,74,64],[3712,129,43,1],[4459,225,0,64],[4459,177,74,63],[4459,145,54,6],[4478,226,0,64],[4478,178,74,63],[4478,146,41,11],[4506,227,0,64],[4506,179,74,63],[4506,211,0],[4506,147,46,1],[4514,228,0,64],[4514,180,74,63],[4514,148,36,27],[4556,177,74,64],[4559,181,74,63],[4559,149,42,1],[4579,178,74,64],[4602,179,74,64],[4614,180,74,64],[4626,210,51],[4649,209,70],[4660,181,74,64],[4672,209,71],[4683,210,57],[4695,209,72],[4695,213,9],[4718,210,58],[4718,213,10],[4742,209,74],[4742,210,57],[4742,211,46],[4765,209,75],[4765,211,47],[4765,212,62],[4788,209,74],[4788,211,48],[4811,210,58],[4823,209,75],[4823,211,50],[4823,212,66],[4834,210,59],[4846,211,51],[4846,213,19],[4881,212,64],[4881,213,21],[4893,209,76],[4893,210,61],[4904,211,50],[4904,213,22],[4939,212,61],[4951,210,60],[4951,211,49],[4951,213,23],[4974,209,77],[4974,212,62],[4985,213,24],[4997,210,58],[5009,209,76],[5009,211,48],[5009,212,60],[5009,213,23],[5032,213,24],[5043,211,47],[5043,212,61],[5055,213,23],[5067,209,75],[5067,211,46],[5078,210,56],[5078,212,62],[5078,213,24],[5102,210,57],[5102,213,25],[5136,213,24],[5148,209,74],[5148,211,45],[5148,212,61],[5194,209,73],[5206,212,58],[5218,209,74],[5229,211,44],[5241,209,75],[5241,210,56],[5253,178,74,66],[5253,213,23],[5264,210,55],[5264,211,42],[5299,210,54],[5310,178,74,71],[5310,212,57],[5322,210,55],[5322,211,41],[5345,209,74],[5345,212,58],[5357,213,27],[5369,210,53],[5380,211,40],[5392,210,52],[5403,209,72],[5415,211,38],[5415,212,56],[5415,213,29],[5438,209,73],[5438,178,74,81],[5450,210,50],[5461,212,57],[5461,213,30],[5473,210,49],[5484,209,72],[5496,212,57],[5508,211,37],[5519,212,56],[5531,209,71],[5531,213,31],[5554,210,41],[5554,213,32],[5566,178,74,105],[5578,210,42],[5601,209,68],[5601,178,74,106],[5601,213,29],[5613,211,36],[5613,212,56],[5624,210,44],[5624,213,28],[5635,211,37],[5647,209,67],[5647,210,43],[5647,212,54],[5670,178,74,112],[5682,212,53],[5682,213,26],[5694,209,65],[5694,178,74,113],[5705,228,36,64],[5705,213,27],[5740,212,54],[5763,178,74,115],[5763,210,42],[5763,181,74,60],[5763,213,24],[5775,228,44,64],[5775,212,55],[5786,209,64],[5786,210,41],[5798,178,74,115],[5798,181,74,63],[5798,213,26],[5810,211,36],[5833,178,74,115],[5845,209,63],[5845,210,40],[5856,213,21],[5868,212,56],[5891,209,63],[5903,211,37],[5903,181,74,59],[5914,209,62],[5938,211,36],[5938,213,25],[5949,210,55],[5972,211,36],[5972,181,74,64],[5995,228,0,64],[5995,213,32],[6019,211,34],[6042,209,55],[6054,213,28],[6065,211,35],[6077,209,54],[6077,178,74,21],[6077,212,64],[6089,210,25],[6111,178,74,22],[6123,209,53],[6123,211,34],[6123,212,63],[6146,211,33],[6146,212,62],[6146,213,22],[6158,178,74,21],[6158,210,20],[6193,225,96,63],[6205,211,31],[6205,212,58],[6228,209,55],[6228,213,21],[6263,209,58],[6263,211,32],[6263,212,50],[6274,225,0,64],[6286,211,31],[6286,212,49],[6297,229,0,64],[6297,213,28],[6320,211,32],[6332,209,64],[6332,212,49],[6344,210,12],[6344,211,31],[6344,213,30],[6355,209,65],[6355,226,0,64],[6402,178,74,107],[6402,212,45],[6414,209,66],[6436,209,67],[6448,211,32],[6448,212,41],[6483,213,20],[6495,209,65],[6506,212,45],[6506,213,19],[6530,209,66],[6530,181,74,57],[6541,213,21],[6576,211,33],[6588,209,65],[6588,181,74,64],[6599,228,0,64],[6611,209,66],[6611,210,6],[6611,211,34],[6622,212,56],[6634,209,67],[6646,210,10],[6646,211,33],[6646,180,74,73],[6646,213,8],[6657,212,55],[6669,213,9],[6680,209,66],[6692,212,53],[6692,181,74,59],[6704,180,74,78],[6715,212,52],[6715,213,12],[6739,181,74,64],[6750,211,34],[6762,178,74,64],[6762,212,48],[6773,211,33],[6796,212,49],[6796,213,19],[6808,209,65],[6808,210,30],[6808,211,32],[6831,226,0,64],[6831,178,74,61],[6831,180,74,64],[6831,213,22],[6855,228,0,64],[6866,229,0,64],[6878,178,74,52],[6913,213,12],[6923,133,42,51],[6924,227,123,63],[6924,211,6],[6932,131,46,47],[6936,180,74,64],[6936,212,0],[6941,132,36,28],[6947,178,74,62],[6947,210,1],[6948,130,41,17],[6959,225,82,63],[6959,209,17],[6966,129,54,59],[8123,225,0,64],[8123,177,74,63],[8123,209,0],[8123,145,56,1],[8149,226,0,64],[8149,178,74,63],[8149,210,0],[8149,146,42,1],[8170,227,0,64],[8170,179,74,63],[8170,147,41,19],[8178,130,42,1],[8178,226,0,64],[8178,178,74,63],[8178,146,42,1],[8189,228,0,64],[8189,180,74,63],[8189,148,39,26],[8202,210,4],[8224,177,74,64],[8236,210,4],[8248,178,74,64],[8271,179,74,64],[8294,180,74,64],[8329,209,25],[8364,212,57],[8376,209,26],[8399,177,74,64],[8399,210,22],[8399,212,58],[8410,209,28],[8410,211,59],[8445,209,29],[8445,211,60],[8468,211,61],[8468,212,57],[8480,209,31],[8492,212,58],[8527,210,19],[8538,212,57],[8561,209,30],[8561,211,62],[8573,210,24],[8596,209,30],[8596,211,61],[8619,209,29],[8619,210,24],[8631,211,59],[8643,209,30],[8643,212,54],[8666,209,29],[8666,210,25],[8666,211,58],[8678,212,55],[8689,209,30],[8701,210,24],[8735,210,25],[8759,212,56],[8793,210,22],[8828,211,57],[8863,210,23],[8874,209,31],[8886,210,24],[8886,211,56],[8898,212,56],[8921,209,30],[8933,211,55],[8944,210,24],[8956,211,56],[8979,211,55],[8979,212,55],[9003,210,23],[9049,212,56],[9084,212,57],[9095,210,24],[9165,210,24],[9165,212,58],[9177,178,74,63],[9188,210,23],[9246,210,22],[9258,178,74,62],[9281,211,56],[9293,178,74,63],[9304,211,57],[9304,212,59],[9374,211,58],[9432,210,23],[9444,212,60],[9502,209,31],[9502,178,74,64],[9514,210,24],[9525,209,32],[9525,212,61],[9629,209,33],[9641,210,25],[9688,210,23],[9699,178,74,63],[9722,210,23],[9734,178,74,64],[9745,210,24],[9769,209,36],[9792,178,74,63],[9792,210,23],[9827,209,35],[9827,178,74,64],[9873,178,74,63],[9885,209,35],[9885,210,22],[9885,212,62],[9908,209,36],[9908,212,61],[9920,210,27],[9966,178,74,64],[9978,209,37],[9978,210,26],[10001,209,38],[10001,210,27],[10024,210,26],[10059,209,37],[10070,210,23],[10082,211,58],[10094,209,37],[10094,210,24],[10140,178,74,63],[10140,210,22],[10164,211,57],[10233,178,74,63],[10233,210,24],[10245,211,56],[10268,209,36],[10268,178,74,61],[10280,210,20],[10315,178,74,64],[10326,210,21],[10349,212,60],[10384,210,19],[10396,178,74,64],[10407,209,35],[10407,211,55],[10431,210,22],[10477,209,34],[10546,209,32],[10546,210,22],[10558,211,52],[10570,209,31],[10570,210,21],[10616,178,74,61],[10628,210,15],[10640,209,32],[10663,178,74,64],[10663,211,51],[10674,209,32],[10674,210,18],[10697,210,17],[10721,209,33],[10721,210,18],[10721,227,9,64],[10756,209,32],[10767,178,74,62],[10802,229,0,64],[10802,181,74,63],[10802,213,0],[10802,149,54,1],[10802,210,13],[10814,178,74,63],[10848,210,14],[10848,227,9,64],[10860,209,26],[10860,212,61],[10872,210,15],[10883,209,27],[10906,178,74,64],[10906,181,74,64],[10918,209,29],[10930,210,22],[10953,209,30],[10953,227,0,64],[10953,211,53],[10953,212,62],[10976,209,31],[10976,210,20],[10988,212,61],[10999,211,51],[11011,227,5,64],[11022,210,23],[11046,211,50],[11057,209,32],[11057,210,25],[11057,213,43],[11116,210,30],[11173,209,31],[11197,210,32],[11208,227,0,64],[11208,211,49],[11232,209,30],[11232,213,60],[11255,211,48],[11266,209,31],[11278,211,49],[11290,210,33],[11301,213,64],[11313,209,31],[11371,210,31],[11371,211,48],[11394,210,30],[11394,213,72],[11429,211,47],[11429,213,74],[11452,209,32],[11476,210,21],[11487,213,75],[11498,209,31],[11510,213,74],[11533,213,75],[11557,210,27],[11557,211,47],[11580,213,73],[11592,211,46],[11615,210,29],[11627,209,30],[11649,209,31],[11649,210,30],[11649,213,71],[11719,209,31],[11719,210,21],[11742,211,47],[11789,210,31],[11812,213,71],[11823,209,30],[11835,212,62],[11835,213,72],[11847,209,31],[11870,211,50],[11882,209,30],[11882,210,32],[11917,213,73],[11940,210,21],[11963,209,31],[12033,211,49],[12068,211,48],[12079,210,22],[12091,226,120,63],[12102,211,48],[12102,213,72],[12114,212,63],[12137,211,50],[12149,212,62],[12160,213,71],[12183,210,30],[12195,213,70],[12207,226,123,63],[12207,210,31],[12218,177,74,62],[12218,209,27],[12230,210,30],[12242,177,74,63],[12242,211,47],[12242,213,69],[12265,226,123,63],[12265,210,29],[12277,177,74,64],[12277,209,28],[12277,211,46],[12288,212,61],[12288,213,68],[12311,209,27],[12311,211,44],[12323,178,74,61],[12381,226,115,63],[12381,178,74,61],[12381,210,12],[12391,130,42,48],[12404,209,5],[12404,181,74,70],[12414,129,56,41],[12416,229,127,63],[12416,213,23],[12426,133,54,76],[12474,212,38],[12544,228,0,64],[12555,227,0,64],[12567,211,0],[12590,131,41,1],[12602,180,74,64],[12648,212,3],[12652,132,39,10]]},{id:"exquelsh-2026-12-05",title:"Exquelsh, second take",about:"Four long MPE notes with wide bends (Dec 5)",rows:[[300,177,74,63],[300,209,0],[300,145,43,1],[328,209,1],[351,177,74,64],[440,226,0,64],[440,178,74,63],[440,210,0],[440,146,36,1],[491,226,0,64],[491,178,74,64],[560,209,25],[572,226,0,64],[583,209,24],[618,209,25],[618,210,1],[642,210,2],[653,226,0,64],[665,209,26],[677,210,3],[699,225,0,64],[699,209,27],[711,210,4],[723,225,0,64],[734,209,28],[746,225,0,64],[746,226,0,64],[769,225,0,64],[781,209,29],[792,225,0,64],[804,209,28],[816,225,0,64],[827,226,0,64],[839,225,0,64],[862,225,0,64],[873,209,28],[873,210,5],[885,225,0,64],[897,209,29],[908,225,0,64],[908,226,0,64],[920,209,28],[943,225,0,64],[967,225,0,64],[967,209,29],[990,225,0,64],[1002,226,0,64],[1013,225,0,64],[1013,209,28],[1036,225,0,64],[1048,210,4],[1059,225,0,64],[1083,225,0,64],[1083,226,0,64],[1090,227,0,64],[1090,179,74,63],[1090,211,0],[1090,147,53,1],[1106,225,0,64],[1106,211,1],[1129,225,0,64],[1129,227,0,64],[1129,211,2],[1141,179,74,64],[1164,225,0,64],[1164,226,0,64],[1164,210,3],[1164,211,4],[1187,225,0,64],[1187,211,5],[1210,225,0,64],[1210,227,0,64],[1234,225,0,64],[1245,226,0,64],[1245,210,4],[1253,180,74,63],[1253,212,0],[1253,148,60,1],[1257,225,0,64],[1280,225,0,64],[1280,227,0,64],[1292,210,5],[1303,225,0,64],[1303,180,74,64],[1327,225,0,64],[1327,209,29],[1338,226,0,64],[1338,210,6],[1349,225,0,64],[1349,227,0,64],[1384,225,0,64],[1384,210,5],[1396,212,1],[1408,225,0,64],[1408,211,35],[1419,209,28],[1419,226,0,64],[1419,210,4],[1431,225,0,64],[1431,227,0,64],[1431,211,36],[1454,225,0,64],[1454,211,37],[1478,225,0,64],[1489,209,27],[1489,211,39],[1501,225,0,64],[1501,226,0,64],[1501,227,0,64],[1513,211,40],[1524,225,0,64],[1535,211,41],[1547,225,0,64],[1547,212,2],[1570,225,0,64],[1570,227,0,64],[1582,210,5],[1582,212,4],[1594,225,0,64],[1594,226,0,64],[1594,211,42],[1605,212,5],[1617,209,28],[1628,225,0,64],[1628,212,6],[1652,225,0,64],[1652,227,0,64],[1652,212,7],[1675,225,0,64],[1675,226,0,64],[1675,211,43],[1698,225,0,64],[1698,211,44],[1709,212,6],[1721,225,0,64],[1721,209,29],[1721,210,4],[1721,227,0,64],[1721,211,45],[1744,225,127,63],[1744,211,46],[1756,226,0,64],[1768,225,127,63],[1768,210,3],[1768,211,47],[1768,180,74,65],[1779,212,5],[1791,225,127,63],[1791,227,0,64],[1803,211,49],[1814,225,127,63],[1826,211,50],[1838,226,0,64],[1838,212,1],[1849,225,127,63],[1849,211,51],[1860,212,0],[1872,225,127,63],[1872,227,0,64],[1884,212,1],[1895,225,127,63],[1919,225,127,63],[1930,226,0,64],[1930,211,52],[1930,212,2],[1942,225,127,63],[1942,227,0,64],[1965,225,127,63],[1965,210,4],[1977,212,3],[1988,225,127,63],[2011,225,127,63],[2011,226,0,64],[2011,227,0,64],[2023,209,28],[2023,211,53],[2035,225,127,63],[2035,212,2],[2046,211,54],[2069,225,127,63],[2081,211,55],[2093,225,127,63],[2093,226,0,64],[2093,227,0,64],[2093,212,1],[2104,211,56],[2116,225,127,63],[2139,225,127,63],[2139,211,56],[2151,212,0],[2163,225,127,63],[2163,209,27],[2163,210,3],[2163,227,0,64],[2185,225,127,63],[2185,226,0,64],[2197,211,55],[2209,225,127,63],[2220,212,1],[2232,225,127,63],[2244,227,0,64],[2255,225,127,63],[2255,177,74,65],[2255,180,74,72],[2267,226,0,64],[2267,211,54],[2279,225,127,63],[2279,180,74,73],[2302,209,28],[2302,212,2],[2314,225,127,63],[2314,227,0,64],[2325,209,27],[2336,225,127,63],[2336,211,53],[2348,209,26],[2348,226,0,64],[2348,180,74,80],[2360,225,127,63],[2360,212,3],[2371,209,25],[2383,225,127,63],[2383,227,0,64],[2406,225,127,63],[2406,212,4],[2418,209,24],[2430,225,127,63],[2441,226,0,64],[2453,225,127,63],[2453,211,54],[2453,212,5],[2464,227,0,64],[2464,180,74,92],[2476,225,127,63],[2488,212,6],[2499,225,127,63],[2499,180,74,93],[2511,209,23],[2522,226,0,64],[2534,225,127,63],[2534,227,0,64],[2534,180,74,94],[2534,212,7],[2545,211,53],[2557,225,127,63],[2569,211,52],[2580,225,127,63],[2604,225,127,63],[2604,209,22],[2604,226,0,64],[2604,227,0,64],[2604,211,51],[2627,225,127,63],[2627,210,2],[2650,225,127,63],[2661,180,74,93],[2673,225,127,63],[2673,212,6],[2685,209,24],[2685,226,0,64],[2685,227,0,64],[2696,225,127,63],[2708,209,23],[2720,225,127,63],[2755,225,127,63],[2755,227,0,64],[2766,209,22],[2766,180,74,94],[2778,225,127,63],[2778,226,0,64],[2801,225,126,63],[2824,225,126,63],[2824,227,0,64],[2824,180,74,91],[2847,225,126,63],[2859,226,0,64],[2859,211,52],[2871,225,126,63],[2894,225,126,63],[2905,227,0,64],[2917,225,126,63],[2940,225,126,63],[2940,226,0,64],[2940,180,74,91],[2975,225,126,63],[2975,227,0,64],[2975,211,52],[2975,212,7],[2998,225,126,63],[3010,180,74,90],[3021,225,126,63],[3033,209,23],[3033,226,0,64],[3045,225,126,63],[3045,227,0,64],[3068,225,126,63],[3091,225,126,63],[3103,180,74,84],[3115,225,126,63],[3115,226,0,64],[3126,227,0,64],[3126,180,74,83],[3138,225,126,63],[3138,212,8],[3149,211,53],[3161,225,126,63],[3161,180,74,81],[3172,209,22],[3184,225,126,63],[3196,226,0,64],[3196,227,0,64],[3196,212,9],[3207,211,54],[3219,225,126,63],[3231,210,1],[3242,225,126,63],[3254,212,8],[3265,225,126,63],[3265,227,0,64],[3265,211,55],[3277,209,21],[3277,226,0,64],[3289,225,126,63],[3289,211,56],[3300,212,7],[3312,225,126,63],[3312,211,57],[3335,225,126,63],[3335,211,58],[3347,227,0,64],[3358,225,126,63],[3358,211,59],[3370,226,0,64],[3381,225,126,63],[3381,212,11],[3393,209,20],[3405,225,126,63],[3405,180,74,75],[3416,227,0,64],[3416,212,12],[3428,211,60],[3428,180,74,74],[3440,225,126,63],[3451,226,0,64],[3463,225,126,63],[3474,212,13],[3486,225,126,63],[3486,227,0,64],[3486,180,74,80],[3497,209,21],[3497,211,61],[3532,209,20],[3532,226,0,64],[3532,210,0],[3556,179,74,63],[3567,227,0,64],[3591,180,74,81],[3614,209,20],[3614,180,74,80],[3626,226,0,64],[3637,227,0,64],[3707,226,0,64],[3707,227,0,64],[3730,210,1],[3730,211,60],[3741,180,74,81],[3741,212,14],[3765,210,0],[3776,211,59],[3776,212,15],[3788,226,0,64],[3788,178,74,65],[3788,227,0,64],[3799,180,74,81],[3811,210,0],[3811,212,16],[3822,180,74,80],[3846,212,17],[3857,209,21],[3857,227,0,64],[3869,211,60],[3881,226,0,64],[3892,212,14],[3904,211,61],[3927,227,0,64],[3939,210,1],[3951,212,18],[3962,226,0,64],[3985,209,22],[4008,227,0,64],[4020,209,21],[4043,226,0,64],[4043,211,60],[4043,212,15],[4067,180,74,108],[4067,212,14],[4078,210,0],[4078,227,0,64],[4090,180,74,107],[4090,212,13],[4101,210,1],[4113,209,20],[4124,226,0,64],[4124,180,74,106],[4148,225,0,64],[4148,210,0],[4159,227,0,64],[4159,180,74,105],[4159,212,12],[4194,210,0],[4194,180,74,105],[4206,212,13],[4217,226,0,64],[4217,180,74,106],[4229,227,0,64],[4241,210,1],[4241,211,59],[4241,180,74,107],[4241,212,14],[4264,210,0],[4264,180,74,108],[4276,212,15],[4287,210,1],[4287,180,74,107],[4298,226,0,64],[4298,227,0,64],[4322,180,74,107],[4357,180,74,108],[4368,210,0],[4380,226,0,64],[4380,227,0,64],[4380,212,14],[4392,180,74,109],[4438,209,19],[4438,211,60],[4449,210,0],[4449,227,0,64],[4473,226,127,63],[4473,210,1],[4484,180,74,108],[4508,210,0],[4519,227,0,64],[4554,226,127,63],[4554,212,16],[4566,180,74,97],[4601,227,127,63],[4612,212,16],[4624,211,61],[4635,226,127,63],[4635,212,15],[4670,227,127,63],[4670,212,14],[4682,180,74,92],[4717,226,127,63],[4728,212,13],[4740,227,127,63],[4752,210,1],[4786,212,12],[4798,211,60],[4798,180,74,81],[4809,226,127,63],[4821,227,127,63],[4833,211,59],[4879,180,74,78],[4891,226,127,63],[4891,227,127,63],[4937,180,74,74],[4960,227,127,63],[4972,226,127,63],[4972,180,74,75],[5007,211,60],[5007,180,74,75],[5007,212,11],[5042,227,127,63],[5042,180,74,74],[5053,209,18],[5065,226,127,63],[5065,212,10],[5077,180,74,73],[5111,227,127,63],[5111,212,9],[5123,180,74,68],[5146,226,127,63],[5146,211,60],[5146,180,74,67],[5158,212,8],[5169,180,74,66],[5181,227,127,63],[5193,180,74,65],[5204,212,9],[5228,226,127,63],[5228,180,74,67],[5239,209,17],[5239,210,0],[5239,212,8],[5251,180,74,66],[5263,227,127,63],[5274,211,61],[5274,180,74,65],[5285,212,7],[5297,180,74,64],[5309,226,127,63],[5309,211,62],[5320,209,16],[5332,227,127,63],[5332,211,63],[5332,212,6],[5344,180,74,65],[5367,209,15],[5367,211,64],[5378,212,5],[5390,209,14],[5390,211,65],[5402,226,127,63],[5402,227,127,63],[5413,209,13],[5413,180,74,66],[5425,211,66],[5425,212,4],[5436,209,12],[5460,211,68],[5471,212,3],[5483,226,127,63],[5483,227,127,63],[5483,180,74,67],[5494,209,13],[5494,211,70],[5529,210,1],[5529,211,72],[5541,180,74,68],[5553,210,0],[5553,227,127,63],[5553,212,4],[5564,226,127,63],[5564,211,74],[5588,209,14],[5610,211,77],[5610,180,74,69],[5622,210,1],[5622,227,127,63],[5622,212,2],[5645,209,15],[5657,226,127,63],[5657,212,0],[5680,209,16],[5680,180,74,70],[5704,210,2],[5704,227,127,63],[5704,212,1],[5715,209,17],[5727,211,86],[5727,180,74,67],[5738,226,127,63],[5750,210,3],[5750,211,87],[5761,209,18],[5773,227,127,63],[5773,212,2],[5785,210,4],[5820,209,19],[5820,226,127,63],[5820,210,5],[5820,180,74,66],[5820,212,1],[5843,212,0],[5854,210,6],[5889,210,7],[5889,212,3],[5901,209,20],[5913,212,4],[5935,179,74,64],[5935,180,74,79],[5947,212,3],[5959,180,74,78],[5970,179,74,64],[5970,211,60],[5982,177,74,66],[5982,209,21],[6005,212,2],[6040,180,74,73],[6075,180,74,72],[6098,210,8],[6121,210,9],[6133,209,22],[6133,211,75],[6145,180,74,73],[6180,180,74,74],[6191,211,76],[6203,210,10],[6203,180,74,73],[6238,180,74,74],[6249,211,77],[6249,212,3],[6272,180,74,75],[6295,180,74,74],[6307,209,23],[6307,211,78],[6330,210,11],[6365,209,22],[6365,211,79],[6365,180,74,75],[6400,210,10],[6423,180,74,76],[6435,226,58,63],[6446,212,2],[6458,210,11],[6458,180,74,74],[6481,212,1],[6505,209,23],[6505,210,12],[6528,212,0],[6540,180,74,66],[6563,211,78],[6586,211,79],[6609,210,11],[6621,209,22],[6655,180,74,68],[6714,211,78],[6748,180,74,67],[6760,211,79],[6783,209,21],[6853,210,12],[6865,212,1],[6888,212,2],[6899,209,21],[6922,212,3],[6946,180,74,76],[6957,178,74,64],[6969,180,74,75],[6969,212,2],[6981,210,13],[6992,178,74,65],[7016,180,74,74],[7027,178,74,66],[7039,210,14],[7050,209,22],[7050,212,1],[7062,211,79],[7073,210,13],[7097,211,78],[7108,210,11],[7108,180,74,64],[7120,178,74,70],[7120,212,2],[7131,210,10],[7131,211,78],[7166,212,3],[7178,211,79],[7190,178,74,64],[7201,210,17],[7213,209,21],[7213,212,4],[7224,210,18],[7236,180,74,65],[7259,210,20],[7259,211,76],[7282,210,21],[7306,210,22],[7306,211,73],[7329,210,21],[7341,211,71],[7352,228,0,64],[7364,211,70],[7364,212,5],[7376,228,0,64],[7387,210,20],[7387,211,71],[7398,180,74,69],[7398,212,6],[7410,211,70],[7410,228,0,64],[7422,180,74,70],[7422,212,7],[7445,209,22],[7445,210,19],[7445,228,0,64],[7457,212,8],[7468,211,66],[7480,228,0,64],[7491,211,65],[7491,212,7],[7503,209,23],[7526,228,0,64],[7526,180,74,64],[7538,212,6],[7549,211,64],[7561,209,26],[7561,228,0,64],[7561,180,74,65],[7572,212,5],[7584,209,27],[7596,228,0,64],[7607,210,10],[7619,180,74,69],[7619,212,6],[7631,228,0,64],[7666,209,28],[7666,211,65],[7666,228,0,64],[7666,212,7],[7701,228,0,64],[7701,180,74,68],[7701,212,8],[7723,211,66],[7735,228,0,64],[7747,177,74,76],[7747,212,9],[7770,177,74,77],[7770,209,19],[7782,211,67],[7782,228,0,64],[7793,209,20],[7793,180,74,69],[7805,177,74,79],[7817,210,28],[7817,228,0,64],[7828,209,21],[7851,209,22],[7851,210,29],[7851,228,0,64],[7874,177,74,85],[7874,210,30],[7886,228,0,64],[7898,210,31],[7909,209,25],[7909,212,11],[7921,177,74,77],[7921,228,0,64],[7933,210,32],[7933,212,12],[7944,209,27],[7944,226,91,64],[7956,210,33],[7956,228,0,64],[7956,180,74,76],[7956,212,13],[7979,177,74,71],[7979,210,34],[7979,211,67],[7991,228,0,64],[8002,211,68],[8002,212,12],[8014,177,74,72],[8014,210,35],[8026,209,21],[8026,228,0,64],[8026,212,11],[8037,210,34],[8060,209,22],[8072,228,0,64],[8072,180,74,73],[8095,180,74,72],[8107,209,23],[8107,228,0,64],[8130,177,74,67],[8130,212,10],[8142,228,0,64],[8153,177,74,68],[8153,209,24],[8153,210,33],[8153,180,74,73],[8177,177,74,69],[8177,228,0,64],[8188,180,74,71],[8199,177,74,70],[8199,209,25],[8211,228,0,64],[8234,209,27],[8234,180,74,72],[8246,228,0,64],[8258,210,32],[8269,177,74,68],[8269,180,74,72],[8281,209,26],[8281,228,0,64],[8281,212,9],[8293,177,74,69],[8304,180,74,71],[8304,212,8],[8316,209,25],[8327,228,0,64],[8327,212,9],[8339,180,74,70],[8351,210,31],[8351,212,8],[8362,211,69],[8362,228,0,64],[8374,210,30],[8374,180,74,70],[8385,177,74,69],[8385,209,26],[8397,210,29],[8397,228,0,64],[8408,177,74,70],[8408,209,27],[8432,177,74,71],[8432,209,28],[8432,210,28],[8432,228,0,64],[8443,180,74,71],[8467,228,0,64],[8490,210,27],[8502,228,0,64],[8513,180,74,70],[8536,228,0,64],[8559,210,26],[8583,228,0,64],[8594,177,74,73],[8594,209,29],[8594,180,74,71],[8606,212,7],[8618,228,0,64],[8641,209,30],[8653,210,27],[8653,228,0,64],[8676,209,31],[8687,227,0,64],[8687,228,0,64],[8699,177,74,72],[8710,180,74,72],[8722,209,32],[8722,210,28],[8722,228,0,64],[8734,177,74,71],[8757,228,0,64],[8768,177,74,72],[8780,210,29],[8792,228,0,64],[8792,180,74,71],[8815,210,28],[8827,228,0,64],[8850,180,74,70],[8873,228,0,64],[8908,228,0,64],[8919,209,33],[8919,212,8],[8931,177,74,73],[8931,210,29],[8943,228,0,64],[8978,228,0,64],[8989,180,74,71],[9013,209,32],[9013,228,0,64],[9013,180,74,70],[9013,212,7],[9024,177,74,72],[9047,210,30],[9047,228,0,64],[9047,180,74,71],[9070,180,74,70],[9082,225,94,65],[9082,228,127,63],[9094,210,30],[9129,228,127,63],[9140,209,31],[9163,178,74,65],[9163,228,127,63],[9175,177,74,73],[9175,211,70],[9198,228,127,63],[9221,180,74,71],[9233,228,127,63],[9244,211,71],[9244,212,8],[9268,228,127,63],[9279,177,74,73],[9279,209,30],[9279,180,74,72],[9303,228,127,63],[9303,180,74,71],[9326,180,74,70],[9338,211,71],[9338,228,127,63],[9349,177,74,72],[9349,180,74,71],[9384,228,127,63],[9395,209,31],[9395,179,74,65],[9395,180,74,70],[9407,210,31],[9419,209,30],[9419,228,127,63],[9430,211,72],[9442,177,74,73],[9454,228,127,63],[9454,212,7],[9465,177,74,72],[9477,209,31],[9489,228,127,63],[9489,180,74,71],[9511,177,74,71],[9523,209,32],[9523,211,73],[9523,228,127,63],[9546,210,31],[9558,228,127,63],[9558,180,74,70],[9570,177,74,72],[9570,209,33],[9593,177,74,70],[9593,210,32],[9593,228,127,63],[9593,180,74,69],[9616,209,34],[9616,210,33],[9616,211,74],[9628,177,74,69],[9628,228,127,63],[9628,180,74,68],[9639,211,75],[9663,209,35],[9663,210,34],[9663,211,76],[9674,177,74,68],[9674,180,74,70],[9685,211,77],[9685,212,8],[9709,210,35],[9709,211,78],[9732,177,74,69],[9732,211,79],[9755,177,74,68],[9755,211,80],[9767,210,36],[9779,177,74,67],[9779,209,37],[9779,212,7],[9790,211,81],[9802,209,38],[9802,180,74,71],[9814,210,37],[9814,212,6],[9825,209,37],[9825,211,80],[9836,177,74,68],[9848,180,74,65],[9848,212,5],[9860,210,38],[9895,211,81],[9906,177,74,67],[9906,209,39],[9918,210,39],[9930,209,40],[9930,211,82],[9941,177,74,66],[9941,210,40],[9941,180,74,81],[9953,209,41],[9964,211,83],[9976,177,74,65],[9976,209,42],[9976,210,42],[9976,212,4],[9999,209,43],[9999,210,43],[9999,211,84],[10011,212,2],[10022,210,44],[10034,209,42],[10034,211,85],[10046,212,3],[10057,177,74,66],[10080,210,45],[10092,211,84],[10104,212,4],[10115,211,85],[10150,210,46],[10150,180,74,82],[10150,212,5],[10161,177,74,65],[10173,180,74,83],[10185,211,86],[10196,212,4],[10220,210,47],[10220,180,74,81],[10243,210,48],[10255,177,74,64],[10266,210,49],[10266,211,87],[10278,212,5],[10290,210,50],[10313,210,51],[10313,180,74,82],[10347,210,53],[10359,209,43],[10359,180,74,81],[10371,210,54],[10394,226,6,64],[10406,209,42],[10406,212,4],[10440,210,55],[10452,209,43],[10475,177,74,65],[10487,226,0,64],[10521,210,56],[10521,180,74,81],[10533,226,0,64],[10568,226,0,64],[10568,180,74,80],[10568,212,3],[10591,210,57],[10591,211,88],[10603,226,0,64],[10603,180,74,79],[10638,226,0,64],[10649,211,89],[10649,180,74,77],[10672,226,0,64],[10672,210,58],[10684,180,74,78],[10707,180,74,76],[10707,212,4],[10719,226,0,64],[10719,211,90],[10731,209,44],[10742,210,59],[10742,180,74,77],[10754,226,0,64],[10766,180,74,78],[10777,212,3],[10789,226,0,64],[10800,180,74,79],[10812,212,4],[10823,177,74,66],[10823,226,0,64],[10823,210,60],[10847,212,5],[10858,210,62],[10870,209,55],[10870,226,0,64],[10870,211,89],[10870,212,6],[10893,210,64],[10893,211,90],[10905,209,57],[10905,226,0,64],[10905,212,7],[10916,210,65],[10916,211,91],[10928,212,8],[10940,226,0,64],[10940,211,90],[10963,211,89],[10963,212,9],[10974,226,0,64],[10974,210,62],[10974,228,0,64],[10986,211,88],[11009,210,60],[11009,180,74,84],[11021,226,0,64],[11021,212,13],[11032,209,71],[11044,180,74,84],[11044,212,14],[11056,225,0,64],[11056,226,0,64],[11067,211,78],[11067,212,13],[11079,180,74,82],[11091,226,0,64],[11102,178,74,68],[11102,212,12],[11126,226,0,64],[11137,178,74,66],[11137,210,43],[11148,209,61],[11148,212,11],[11160,178,74,65],[11160,211,74],[11172,177,74,67],[11172,226,0,64],[11172,210,41],[11183,178,74,66],[11183,180,74,78],[11207,226,0,64],[11207,212,12],[11218,211,79],[11218,180,74,80],[11230,178,74,65],[11241,226,0,64],[11253,180,74,80],[11253,212,13],[11276,226,127,63],[11276,210,39],[11288,178,74,64],[11288,211,74],[11288,212,9],[11323,226,127,63],[11334,178,74,65],[11334,212,8],[11346,211,70],[11357,226,127,63],[11357,212,7],[11369,210,32],[11381,177,74,73],[11392,209,30],[11392,226,127,63],[11392,211,67],[11392,212,6],[11404,178,74,66],[11427,226,127,63],[11427,180,74,85],[11439,212,5],[11473,226,127,63],[11473,212,4],[11497,210,8],[11508,177,74,64],[11508,226,127,63],[11520,210,7],[11520,212,3],[11532,180,74,75],[11543,210,6],[11543,211,49],[11555,209,7],[11555,180,74,74],[11555,212,2],[11567,210,5],[11578,211,50],[11590,209,5],[11590,210,4],[11602,211,51],[11602,212,1],[11613,178,74,71],[11624,210,5],[11636,209,6],[11636,180,74,68],[11648,211,50],[11648,212,2],[11659,178,74,66],[11659,180,74,69],[11671,210,5],[11683,211,51],[11683,180,74,70],[11694,209,7],[11694,178,74,69],[11706,180,74,71],[11717,211,52],[11717,212,3],[11729,210,1],[11752,226,0,64],[11752,178,74,64],[11752,210,0],[11752,180,74,74],[11764,211,52],[11764,212,2],[11776,209,6],[11787,180,74,69],[11787,212,1],[11798,211,51],[11810,180,74,70],[11810,212,2],[11833,210,1],[11833,212,3],[11857,209,7],[11857,210,2],[11857,180,74,75],[11857,212,2],[11880,210,3],[11880,211,52],[11880,212,3],[11892,209,8],[11903,210,4],[11927,210,5],[11927,212,2],[11938,211,52],[11949,210,6],[11949,180,74,74],[11973,209,7],[11973,210,7],[11984,180,74,72],[11996,211,51],[12112,212,3],[12147,210,8],[12159,209,8],[12159,180,74,74],[12193,178,74,63],[12205,180,74,73],[12217,177,74,63],[12240,210,9],[12274,209,7],[12298,180,74,72],[12298,212,2],[12333,210,10],[12333,212,1],[12344,209,6],[12344,211,50],[12379,212,0],[12391,210,9],[12391,211,49],[12414,209,5],[12414,180,74,64],[12426,210,8],[12437,211,48],[12472,210,7],[12484,211,47],[12507,225,90,64],[12519,210,6],[12530,209,6],[12530,211,44],[12542,210,5],[12565,211,42],[12577,210,3],[12600,211,40],[12623,210,0],[12629,130,36,15],[12634,209,5],[12634,211,39],[12704,209,4],[12716,179,74,66],[12716,180,74,63],[12739,179,74,65],[12751,209,3],[12797,225,0,64],[12797,209,0],[12820,179,74,64],[12844,211,13],[12879,211,12],[12913,211,11],[12928,129,43,1],[12948,179,74,63],[13022,132,60,1],[13041,211,0],[13059,131,53,3]]}];var g=t=>document.getElementById(t),Y=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Pt=null,ct=null,at=null,le=null,_e=null,w=null,De=null,Pe=[],dt=[],ve=null,it=0,Oe=Zt(Bt("menagerie.rig")),ye={id:"edo12",name:ot[0].name,pitches:null},ht=!0;function Bt(t,e={}){try{return JSON.parse(localStorage.getItem(t)??"null")??e}catch{return e}}function mn(t,e){try{localStorage.setItem(t,JSON.stringify(e))}catch{}}var Xe=t=>le?.say(t),Te=(t,e=[])=>le?.confirm(t,e),ut=()=>!!le?.shell,Is="menagerie.kept",zo={async connect(t){Pt=new AudioContext,await Pt.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));let e=new AudioWorkletNode(Pt,"menagerie-voice",{outputChannelCount:[2]});e.connect(Pt.destination);let n=null;try{n=Pt.createAnalyser(),n.fftSize=1024,e.connect(n)}catch{n=null}return e.port.onmessage=r=>t(r.data),{post:r=>e.port.postMessage(r),analyser:n}},worker:()=>new Worker(new URL("./work.js",import.meta.url),{type:"module"}),saveText(t,e){let n=document.createElement("a");n.href=URL.createObjectURL(new Blob([e],{type:"application/json"})),n.download=t,n.click()},pickFile:null,midi:!0,library:{async list(){return Bt(Is,[]).map(t=>({id:t.id,title:t.title,facets:t.facets,format:t.format,item:t}))},async load(t){return t.item},async save(t){let e=Bt(Is,[]);return e.unshift(t),mn(Is,e.slice(0,200)),{ok:!0}}},last:{get:()=>Bt("menagerie.last",null),set:t=>mn("menagerie.last",qs(t))}},ce=zo,xo=null;function Fe(){return xo??=(async()=>{ct=await ce.connect(t=>{t.t!==void 0&&(g("morphT").value=t.t,zn()),t.params&&(et(be({engine:w.engine,params:t.params,name:`${Li(w.name)} (wandered)`,...tn([w]),assets:w.assets,play:w.play,lineage:{op:"drifted",parents:[w.id]}})),Te(`Took where it wandered: ${w.name} \xB7 a sound, not saved yet`,[{label:"Save sound",run:Tn},{label:"Undo",run:bt}]))}),g("start").textContent="Sound on",g("start").disabled=!0,ie({rig:Oe}),ie({tuning:{name:ye.pitches?ye.name:"",pitches:ye.pitches,followMts:ht}}),We(),ce.midi&&Ki(),ft(),qi()})(),xo}var ie=t=>ct?.post(t);function We(t={}){ie({preset:w,drift:g("drift").checked?Lo():null,...t})}var Lo=()=>({width:Number(g("driftWidth").value),rate:Number(g("driftRate").value)}),Ze=t=>ie({midi:t}),Li=t=>String(t).replace(/ \((wandered|edited)\)$/,""),Fs=t=>{try{return Q(t).name}catch{return"unknown engine"}},Oi=jr(),gn=[];function mt(){return[...gn.map(e=>({id:`kept:${e.id}`,name:e.title,kind:e.facets?.kind||"",engine:e.format==="fieldwork-study"?"study":e.facets?.engine??"",made:e.facets?.made??"kept",route:e.facets?.route??"private",entry:e})),...Oi]}var yn=t=>qr({engine:t.engine,kind:t.kind,kept:!!t.entry});function pn(){let t=new Map;for(let r of mt()){let s=yn(r);t.has(s)||t.set(s,[]),t.get(s).push(r)}let e=r=>`<option value="${Y(r.id)}">${Y(r.name)}</option>`,n=sn.filter(r=>t.has(r)).map(r=>`<optgroup label="${Y(r)}">${t.get(r).map(e).join("")}</optgroup>`).join("");g("sound").innerHTML=n,g("morphTarget").innerHTML='<option value="">Choose a sound</option>'+n,Oo(),_e?.setPresets(Fo()),Bs(!0)}function Oo(){let t=g("sound"),e=w?.soundId;if(t.querySelector("option[data-current]")?.remove(),e&&[...t.options].some(r=>r.value===e)){t.value=e;return}let n=document.createElement("option");n.dataset.current="1",n.value="",n.textContent=w?w.name:"",t.prepend(n),t.value=""}async function Ns(t){let e=mt().find(r=>r.id===t);if(!e)return null;if(e.entry){let r=await ce.library.load(e.entry),s=At(r);return s?{...be(s),soundId:e.id}:r?.format==="fieldwork-study"?{...rn(r,{id:e.entry.id}),soundId:e.id}:null}let n=Q(e.engine);return{...be({engine:n.id,params:n.presets[e.preset],name:e.name,id:e.id}),soundId:e.id}}async function wn(t){let e=null;try{e=await Ns(t)}catch(n){Xe(`That sound didn't open: ${n.message}. The sound is still ${w.name}.`);return}e&&(et(e),Fe())}function Po(t){if(_e){_e.step(t);return}let e=mt(),n=e.findIndex(s=>s.id===w?.soundId),r=n<0?t>0?0:e.length-1:(n+t+e.length)%e.length;wn(e[r].id)}var Pi=[{key:"family",label:"Family",values:sn},{key:"engine",label:"Engine"},{key:"route",label:"Route",values:["open","private"],labels:{open:"open (CC0)",private:"private"}},{key:"made",label:"Made"}];function Fo(){return mt().map(t=>({id:t.id,title:t.entry?t.name:t.preset??t.name,tags:[],facets:{family:yn(t),engine:Fs(t.engine),route:t.route,made:t.made}}))}var Ft=null,yo=null;function Fi(){_e=go(g("browser"),{title:"Sounds",presets:Fo(),facets:Pi,factKeys:["engine"],groupBy:{key:"family",order:sn},current:w?.soundId??null,recent:Bt("menagerie.recent",[]),onRecent:t=>mn("menagerie.recent",t),emptyHint:"No sounds here yet.",onChoose:(t,{how:e})=>{if(e==="compare"){Ft={current:w,chosen:De},Ns(t.id).then(n=>{n&&Ft&&(w={...n,play:St(n)},We())});return}if(e==="compare-end"){Ft&&({current:w,chosen:De}=Ft,Ft=null,kn(),se?In():We());return}t.id!==w?.soundId&&wn(t.id)}})}function Bs(t=!1){if(!_e||!w)return;let e=De!==w;t||_e.getState().current!==(w.soundId??null)?_e.setCurrent(w.soundId??null,{edited:e}):e!==yo&&_e.setEdited(e),yo=e}function et(t,{record:e=!0}={}){gt(!1),e&&w&&(Pe.push(w),dt=[],Pe.length>100&&Pe.shift()),w={...t,play:St(t)},De=w,la(),kn(),se?In():We(),ce.last?.set(w)}function kn(){Mn(),_i(),qo(),Wi(w.play),Oo(),Sn(),Bs(),ve||(g("nameA").textContent=w.name)}function Ni(t){return t.soundId?.startsWith("builtin:")?us[t.soundId.slice(8)]??"":t.kind??""}function No(){if(w.engine==="study")return"Fieldwork studies";let t=w.soundId&&mt().find(e=>e.id===w.soundId);return t?yn(t):"Not in your library yet"}var Bi=t=>t.route==="open"?"open route (CC0)":"private route (stays with you)";function Mn(){let t=Q(w.engine),e=nn(w);g("soundName").textContent=w.name,g("soundFamily").textContent=No();let n=w.lineage?.op&&w.lineage.op!=="made"?w.lineage.op:null;g("soundMeta").textContent=[t.name,n,w.play.mode!=="poly"?w.play.mode:null,e.fit?`match: ${e.fit}`:null,Bi(w)].filter(Boolean).join(" \xB7 "),Ds(),Ri(),Bo()}function Ds(){let t=!!De&&De!==w;g("unsaved").hidden=!t,le?.setCurrent({label:w.name,detail:`${No()} \xB7 ${Fs(w.engine)}`,changed:t}),Bs()}var Ae={start:Math.PI*.75,sweep:Math.PI*1.5,r:18,c:22};function Cs(t){let e=r=>[Ae.c+Ae.r*Math.cos(r),Ae.c+Ae.r*Math.sin(r)].map(s=>s.toFixed(2)).join(" "),n=Ae.start+Ae.sweep*Math.min(1,Math.max(0,t));return t<=.001?`M ${e(Ae.start)}`:`M ${e(Ae.start)} A ${Ae.r} ${Ae.r} 0 ${Ae.sweep*t>Math.PI?1:0} 1 ${e(n)}`}var Di=t=>`<svg viewBox="0 0 44 44"><path class="well" d="${Cs(1)}"/><path class="arc" d="${Cs(t)}"/></svg>`;function Ri(){let t=Q(w.engine),e=pe(t,w.params);g("macros").innerHTML=Rr(t.id).map(n=>{let r=Be(n,e[n.id]),s=An(e[n.id]);return`<div class="mg-knob">
      <div class="mg-dial" data-dial="${Y(n.id)}" aria-hidden="true">${Di(r)}<span class="val">${Y(s)}</span></div>
      <label for="mk-${Y(n.id)}">${Y(n.label)}</label>
      <input type="range" id="mk-${Y(n.id)}" data-id="${Y(n.id)}" min="0" max="1" step="0.001" value="${r}" aria-valuetext="${Y(s)}">
      ${n.ends?`<span class="ends" aria-hidden="true"><span>${Y(n.ends[0])}</span><span>${Y(n.ends[1])}</span></span>`:""}</div>`}).join("")}function ji(t,e,n){let r=g("macros").querySelector(`[data-dial="${t}"]`);if(!r)return;r.querySelector(".arc")?.setAttribute("d",Cs(e));let s=r.querySelector(".val");s&&(s.textContent=An(n))}g("macros").addEventListener("pointerdown",t=>{let e=t.target.closest?.("[data-dial]");if(!e)return;let n=e.parentElement.querySelector("input[type=range]");t.preventDefault();try{e.setPointerCapture(t.pointerId)}catch{}n.focus({preventScroll:!0});let r=t.clientY,s=Number(n.value),o=i=>{let c=Math.min(1,Math.max(0,s+(r-i.clientY)/200*(i.shiftKey?.25:1)));n.value=String(c),n.dispatchEvent(new Event("input",{bubbles:!0}))},a=()=>{e.removeEventListener("pointermove",o),e.removeEventListener("pointerup",a),e.removeEventListener("pointercancel",a),n.dispatchEvent(new Event("change",{bubbles:!0}))};e.addEventListener("pointermove",o),e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a)});g("macros").addEventListener("dblclick",t=>{let e=t.target.closest?.("[data-dial]");if(!e)return;let n=Q(w.engine).params.find(s=>s.id===e.dataset.dial),r=e.parentElement.querySelector("input[type=range]");!n||!r||(r.value=String(Be(n,n.def)),r.dispatchEvent(new Event("input",{bubbles:!0})),r.dispatchEvent(new Event("change",{bubbles:!0})))});var wo=null,ko=null;function Bo(){clearTimeout(wo),wo=setTimeout(Ro,150)}function Do(){let t=g("scope"),e=t?.getContext?.("2d");return e?{cv:t,cx:e,ink:getComputedStyle(t).color||"currentColor"}:null}function Ro(){if(ct?.analyser&&fn)return;let t=Do();if(g("scopeWords").textContent="Shape of a note",!t)return;let e;try{e=Ys(Q(w.engine),pe(Q(w.engine),w.params),{note:60,seconds:.5,tail:.4,sampleRate:8e3,assets:w.assets})}catch{return}let{cv:n,cx:r,ink:s}=t,o=n.width,a=n.height,i=Math.max(1,Math.floor(e.length/o)),c=1e-6;for(let p=0;p<e.length;p++)c=Math.max(c,Math.abs(e[p]));r.clearRect(0,0,o,a),r.fillStyle=s,r.strokeStyle=s,r.globalAlpha=.45,r.beginPath(),r.moveTo(0,a/2);let h=[];for(let p=0;p<o;p++){let l=0;for(let u=p*i;u<Math.min(e.length,(p+1)*i);u++)l=Math.max(l,Math.abs(e[u]));h.push(l/c)}h.forEach((p,l)=>r.lineTo(l,a/2-p*(a/2-3)));for(let p=o-1;p>=0;p--)r.lineTo(p,a/2+h[p]*(a/2-3));r.closePath(),r.fill(),r.globalAlpha=1}var fn=!1,Mo=0,Nt=new Float32Array(1024);function qi(){if(!ct?.analyser||ko)return;let t=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;ko=setInterval(()=>{if(document.hidden)return;ct.analyser.getFloatTimeDomainData(Nt);let n=0;for(let h=0;h<Nt.length;h++)n=Math.max(n,Math.abs(Nt[h]));if(n<.001){fn&&++Mo>20&&(fn=!1,Ro());return}fn=!0,Mo=0,g("scopeWords").textContent=`Output \xB7 ${Math.round(20*Math.log10(n))} dB peak`;let r=Do();if(!r)return;let{cv:s,cx:o,ink:a}=r,i=s.width,c=s.height;o.clearRect(0,0,i,c),o.strokeStyle=a,o.lineWidth=2,o.beginPath();for(let h=0;h<i;h++){let p=c/2-Nt[Math.floor(h/i*Nt.length)]*(c/2-2)/Math.max(n,.25);h?o.lineTo(h,p):o.moveTo(h,p)}o.stroke()},t?250:60)}var lt=null;function Hi(t,e,n){let r=Q(w.engine),s=r.params.find(a=>a.id===t);if(!s)return;let o=n?Number(e):Bn(s,Number(e));lt??=w,w={...w,params:{...w.params,[t]:o},lineage:{op:"edited",parents:[De?.id??w.id]}},ie({params:pe(r,w.params)});for(let a of document.querySelectorAll(`[data-id="${t}"]`))a.tagName==="SELECT"?a.value=String(o):(a!==document.activeElement&&(a.value=String(Be(s,o))),a.setAttribute("aria-valuetext",An(o)));n||ji(t,Be(s,o),o),Ds(),Sn()}function gt(t=!0){lt&&(Pe.push(lt),dt=[],Pe.length>100&&Pe.shift(),lt=null,t&&(Sn(),qo(),ce.last?.set(w),Bo()))}function bt(){gt(),Pe.length&&(dt.push(w),w=Pe.pop(),kn(),se?In():We())}function jo(){dt.length&&(Pe.push(w),w=dt.pop(),kn(),se?In():We())}function Sn(){g("undo").disabled=!Pe.length&&!lt,g("redo").disabled=!dt.length}function So(t){let e=t.target.dataset?.id;e&&(Hi(e,t.target.value,t.target.tagName==="SELECT"),t.type==="change"&&gt())}for(let t of["macros","settings"])g(t).addEventListener("input",So),g(t).addEventListener("change",So);function qo(){let t=nn(w);g("about").innerHTML=`${Y(t.engine)} ${t.standouts.length?`Stands out: ${Y(t.standouts.join("; "))}.`:""}<br><i>${Y(t.lesson)}</i>`}function _i(){let t=Q(w.engine),e=pe(t,w.params),n=g("settings"),r=[...new Set(t.params.map(s=>s.group))];n.innerHTML="";for(let s of r){let o=document.createElement("h3");o.textContent=s,n.append(o);let a=document.createElement("div");a.className="controls",n.append(a);for(let i of t.params.filter(c=>c.group===s)){let c=document.createElement("label");i.choices?(c.innerHTML=`${Y(i.label)}<select data-id="${Y(i.id)}">${i.choices.map((h,p)=>`<option value="${p+i.min}">${Y(h)}</option>`).join("")}</select>`,c.querySelector("select").value=String(e[i.id])):c.innerHTML=`${Y(i.label)} <input type="range" data-id="${Y(i.id)}" min="0" max="1" step="0.001" value="${Be(i,e[i.id])}" aria-valuetext="${Y(An(e[i.id]))}">${i.ends?`<small>${Y(i.ends[0])} \xB7 ${Y(i.ends[1])}</small>`:""}`,a.append(c)}}}var An=t=>Math.abs(t)>=100?t.toFixed(0):Math.abs(t)>=1?t.toFixed(2):t.toFixed(3),Ho=["pressTone","timbreTone","modWheel","breathLevel","breathTone"],_o=t=>`p${t[0].toUpperCase()}${t.slice(1)}`;function Wi(t){g("pMode").value=t.mode,g("pVoices").value=t.voices,g("pGlide").value=t.glide,g("pGlideAlways").checked=t.glideAlways;for(let e of Ho)g(_o(e)).value=t[e];Wo(t)}function Wo(t){g("pVoicesOut").textContent=t.mode==="poly"?`${t.voices} at once`:"one at a time",g("pGlideOut").textContent=t.glide>0?`${Math.round(t.glide*1e3)} ms`:"none",g("pVoices").disabled=t.mode!=="poly",g("pVoices").setAttribute("aria-valuetext",g("pVoicesOut").textContent),g("pGlide").setAttribute("aria-valuetext",g("pGlideOut").textContent)}function Ui(){let t={mode:g("pMode").value,voices:Number(g("pVoices").value),glide:Number(g("pGlide").value),glideAlways:g("pGlideAlways").checked};for(let e of Ho)t[e]=Number(g(_o(e)).value);return Ye(t)}var Uo=t=>{lt??=w,w={...w,play:Ui()},Wo(w.play),ie({play:w.play}),Ds(),Sn(),t?.type==="change"&&(gt(),Mn())};g("playControls").addEventListener("input",Uo);g("playControls").addEventListener("change",Uo);function zs(){g("rMpe").checked=Oe.mpe,g("rBend").value=Oe.bend,g("rMemberBend").value=Oe.memberBend,g("rBreath").value=Oe.breath,g("rMemberBend").disabled=!Oe.mpe}for(let t of["rMpe","rBend","rMemberBend","rBreath"])g(t).onchange=()=>{Oe=Zt({mpe:g("rMpe").checked,bend:Number(g("rBend").value),memberBend:Number(g("rMemberBend").value),breath:g("rBreath").value}),zs(),mn("menagerie.rig",Oe),ie({rig:Oe})};function bn(){g("tuning").innerHTML=ot.map(t=>`<option value="${t.id}">${Y(t.name)}</option>`).join("")+(ye.id==="scala"?`<option value="scala">${Y(ye.name)}</option>`:""),g("tuning").value=ye.id}function Rs(){ie({tuning:{name:ye.pitches?ye.name:"",pitches:ye.pitches,followMts:ht}}),un()}var Vo=null;function un(){let t=Vo;g("mtsRow").hidden=!t?.mtsAvailable,g("tuningStatus").textContent=t?.mts&&ht?`Playing the MTS-ESP master's tuning${t.mtsName?`: ${t.mtsName}`:""}. Untick to play the one chosen here.`:`Playing ${ye.pitches?ye.name:"twelve equal steps"}.${t?.mtsAvailable?" No MTS-ESP master is running.":""}`}g("tuning").onchange=()=>{g("tuning").value!=="scala"&&(ye={id:g("tuning").value,...Nr(g("tuning").value)},bn(),Rs())};var Go=async t=>{try{ye={id:"scala",...Br(await t.text())},bn(),Rs()}catch(e){g("tuningStatus").textContent=`That file didn't read as a Scala tuning: ${e.message}`}};g("scala").onchange=()=>{let t=g("scala").files[0];t&&Go(t)};g("scala").onclick=t=>{ce.pickFile&&(t.preventDefault(),ce.pickFile("*.scl",Go))};g("followMts").onchange=()=>{ht=g("followMts").checked,Rs()};var vn={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},Vi=["C","C sharp","D","E flat","E","F","F sharp","G","A flat","A","B flat","B"],Ao=t=>[1,3,6,8,10].includes(t%12),Gi=()=>!!globalThis.matchMedia?.("(max-width: 600px)")?.matches;function To(){let t=g("keys"),e=Gi()?60:48,n=72,r=[];for(let s=e;s<=n;s++)Ao(s)||r.push(s);t.innerHTML="";for(let s=e;s<=n;s++){let o=document.createElement("button"),a=Ao(s);if(o.type="button",o.className=a?"black":"",o.dataset.n=s,o.tabIndex=s===60?0:-1,a){let h=r.filter(p=>p<s).length;o.style.left=`${h/r.length*100}%`,o.style.width=`${(62/r.length).toFixed(2)}%`}else s%12===0&&(o.textContent=`C${s/12-1}`);o.setAttribute("aria-label",`${Vi[s%12]} ${Math.floor(s/12)-1}`);let i=()=>{Fe(),Ze([144,s,100]),o.classList.add("down")},c=()=>{Ze([128,s,0]),o.classList.remove("down")};o.onpointerdown=i,o.onpointerup=c,o.onpointerleave=h=>{h.buttons&&c()},o.onkeydown=h=>{if((h.key===" "||h.key==="Enter")&&!h.repeat){h.preventDefault(),i();return}let p=[...t.querySelectorAll("button")],l=p.indexOf(o),u=h.key==="ArrowRight"?l+1:h.key==="ArrowLeft"?l-1:-9;p[u]&&(h.preventDefault(),o.tabIndex=-1,p[u].tabIndex=0,p[u].focus())},o.onkeyup=h=>{(h.key===" "||h.key==="Enter")&&c()},t.append(o)}}var Eo=t=>t&&(t.tagName==="INPUT"&&t.type!=="range"&&t.type!=="checkbox"||t.tagName==="SELECT"||t.tagName==="TEXTAREA");window.addEventListener("keydown",t=>{if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="z"&&!Eo(document.activeElement)){t.preventDefault(),t.shiftKey?jo():bt();return}if(t.defaultPrevented||t.repeat||t.metaKey||t.ctrlKey||t.altKey||Eo(document.activeElement))return;let e=t.key.toLowerCase();if(e==="z"){it=Math.max(-3,it-1);return}if(e==="x"){it=Math.min(3,it+1);return}e in vn&&(Fe(),Ze([144,60+it*12+vn[e],100]))});window.addEventListener("keyup",t=>{let e=t.key.toLowerCase();e in vn&&!t.metaKey&&!t.ctrlKey&&Ze([128,60+it*12+vn[e],0])});var pt=null,Le="all",Ls=!1;async function Ki(){if(!navigator.requestMIDIAccess){g("midiStatus").textContent="This browser has no MIDI (Brave or another Chromium browser has it).",ft();return}try{pt=await navigator.requestMIDIAccess(),pt.onstatechange=Os,Os()}catch{g("midiStatus").textContent="MIDI wasn't allowed; the keys here still play.",ft()}}var js=()=>pt?[...pt.inputs.values()]:[];function Os(){let t=js();Le!=="all"&&!t.some(e=>e.id===Le)&&(Le="all");for(let e of t)e.onmidimessage=Le==="all"||e.id===Le?n=>{Ls||(Ls=!0,ft()),Ze(Array.from(n.data))}:null;g("midiStatus").textContent=t.length?`MIDI from: ${(Le==="all"?t:t.filter(e=>e.id===Le)).map(e=>e.name).join(", ")}.`:"No MIDI input found yet.",ft(),le?.cluster?.update({midi:Ko()})}function Ko(){return globalThis.navigator?.requestMIDIAccess?pt?{inputs:[{id:"all",name:"Every MIDI input"},...js().map(t=>({id:t.id,name:t.name}))],outputs:null,selectedInId:Le,onSelectIn:t=>{Le=t||"all",Os()}}:{inputs:[],outputs:null,badge:"With Start sound"}:{unavailable:!0}}function ft(){if(!le)return;if(le.shell){le.setStatus({input:"Host MIDI",output:"Host audio"});return}let t="Computer keys";if(!globalThis.navigator?.requestMIDIAccess)t+=" \xB7 no Web MIDI in this browser";else if(!pt)t+=" \xB7 Web MIDI with Start sound";else{let e=js(),n=e.find(r=>r.id===Le);t+=n?` \xB7 Web MIDI ${n.name}`:e.length?e.length===1?` \xB7 Web MIDI ${e[0].name}`:` \xB7 Web MIDI, every input (${e.length})`:" \xB7 Web MIDI, no input yet"}le.setStatus({input:{text:t,on:Ls},output:{text:"This browser's audio",on:!!ct}})}g("start").onclick=Fe;g("panic").onclick=()=>{Hs(),ie({stop:!0})};g("sound").onchange=()=>{g("sound").value&&wn(g("sound").value)};g("prev").onclick=()=>Po(-1);g("next").onclick=()=>Po(1);g("undo").onclick=bt;g("redo").onclick=jo;var Yi=[0,4,7,12,7,4,0].map((t,e)=>[{t:e*.3,midi:[144,60+t,80+e*5]},{t:e*.3+.26,midi:[128,60+t,0]}]).flat().concat([{t:2.2,midi:[144,48,90]},{t:2.2,midi:[144,64,80]},{t:2.2,midi:[144,67,80]},{t:3.8,midi:[128,48,0]},{t:3.8,midi:[128,64,0]},{t:3.8,midi:[128,67,0]}]);g("phrase").onclick=async()=>{await Fe(),ie({schedule:Yi})};for(let t of["drift","driftWidth","driftRate"])g(t).onchange=()=>ie({drift:g("drift").checked?Lo():null});g("keepDrift").onclick=()=>ie({report:!0});var He=[...document.querySelectorAll('.mg [role="tab"]')];function $o(t,e=!1){for(let n of He){let r=n===t;n.setAttribute("aria-selected",String(r)),n.tabIndex=r?0:-1,g(n.getAttribute("aria-controls")).hidden=!r}e&&t.focus()}for(let t of He)t.onclick=()=>$o(t),t.onkeydown=e=>{let n=He.indexOf(t),r=e.key==="ArrowRight"?(n+1)%He.length:e.key==="ArrowLeft"?(n-1+He.length)%He.length:e.key==="Home"?0:e.key==="End"?He.length-1:-1;r>=0&&(e.preventDefault(),$o(He[r],!0))};var qs=t=>t?.assets?.samples?{...t,assets:{...t.assets,samples:t.assets.samples.map(({data:e,...n})=>n)}}:t;function Ji(t,{facets:e={},tags:n=[]}={}){let r=!t.id||String(t.id).startsWith("builtin:")||t.soundId===`kept:${t.id}`,s=qs(be({...t,id:r?void 0:t.id})),o=Ni(t);return zr({...s,name:t.name},{facets:{...o?{kind:o}:{},...e},tags:n})}async function Qi(t,e){let n=Ji(t,e),r=await ce.library.save(n);if(!r?.ok)throw new Error(r?.error||"the library didn't take it");return gn=await Ps(),n}var Xi=()=>ut()?"in your library (the suite library folder)":"in your library (this browser)";async function Tn(){if(gt(),w===De&&w.soundId?.startsWith("kept:")){Te(`${w.name} is already in your library, unchanged.`);return}try{let t=await Qi(w);w={...w,id:t.id,soundId:`kept:${t.id}`},De=w,pn(),Mn(),Te(`Saved ${t.title} \xB7 a sound \xB7 ${Xi()}`,[{label:"Make new sounds from it in the Lab",run:ea}])}catch(t){Te(`Not saved: ${t.message}. The sound still plays as it is.`)}}g("keep").onclick=Tn;async function Ps(){try{return await ce.library.list()}catch{return[]}}var Yo=t=>`${String(t).replace(/[^\w -]+/g,"").trim()||"sound"}.preset.json`,Jo=()=>(gt(),JSON.stringify(qs(be({...w,params:w.params,sources:w.sources,lineage:w.lineage})),null,2));function Qo(){let t=Yo(w.name);return ce.saveText(t,Jo()),{text:`Exported ${t} \xB7 a sound file \xB7 ${ut()?"where the save dialog put it":"in your downloads"}`}}g("save").onclick=()=>Te(Qo().text);async function En(t){let e;try{e=await t.text()}catch(s){return Xe(`${t.name} couldn't be read: ${s.message}. The sound is still ${w.name}.`),!1}let n=$s(e),r=w;return n.ok?(et(n.preset),Fe(),Te(`Opened ${n.name} \xB7 ${n.kind==="fieldwork-study"?"a Fieldwork study, playing as a study sound":"a sound"} \xB7 from ${t.name}`,[{label:`Undo: back to ${r.name}`,run:bt}]),!0):(Te(bo(t.name,n,w.name),n.kind==="fieldwork-study"&&!ut()?[{label:"Open it in Fieldwork",run:()=>ta(e,t.name)}]:[]),!1)}g("open").onchange=()=>{let t=g("open").files[0];t&&En(t),g("open").value=""};g("open").onclick=t=>{ce.pickFile&&(t.preventDefault(),ce.pickFile("*.json",En))};var Xo=(t,e,n)=>ce.saveText(t,typeof n=="string"?n:new TextDecoder().decode(n));function Zo(){let t=JSON.parse(Jo());return Ss("lab",{from:"menagerie",kind:"menagerie-preset",name:t.name,detail:`${Fs(t.engine)} \xB7 ${t.route==="open"?"open":"private"}`,filename:Yo(t.name),mime:"application/json",text:JSON.stringify(t,null,2)},{saveFile:Xo,shell:ut()})}function ea(){let t=Zo();return Te(t.text),t}g("toLab").onclick=ea;function ta(t,e){let n=Ss("fieldwork",{from:"menagerie",kind:"fieldwork-study",name:e.replace(/\.json$/i,""),filename:e,mime:"application/json",text:t},{saveFile:Xo,shell:ut()});Te(n.text)}function Zi(){let t=new URL(`../${zt.lab.slug}/`,globalThis.location?.href??"http://localhost/").href;globalThis.open?.(t,"_blank")}var Dt=vo.map(t=>({id:t.id,title:t.title,about:t.about,events:t.rows.map(([e,...n])=>({t:e/1e3,midi:n}))})),se=null,xn=null,na=0,sa=0;function ra(){g("take").innerHTML=Dt.map(t=>`<option value="${Y(t.id)}">${Y(t.title)}: ${Y(t.about)}</option>`).join("")}var Io=.15,oa=()=>performance.now()/1e3;function aa(){return se?na+(oa()-sa):0}function Co(){let t=aa(),e=se.due(se.sent,t+Io);e.length&&ie({schedule:e.map(n=>({t:Math.max(0,n.t-t),midi:n.midi}))}),se.sent=t+Io,g("takeStatus").textContent=`${t.toFixed(1)} of ${se.length.toFixed(1)} s`,t>se.length+.3&&Hs(!0)}async function $n(t=0){await Fe(),se&&(clearInterval(xn),ie({stop:!0}));let e=Dt.find(n=>n.id===g("take").value)??Dt[0];se=new on(e.events),se.title=e.title,se.sent=t,na=t,sa=oa(),xn=setInterval(Co,50),Co(),g("takePlay").textContent="Stop the take"}function Hs(t=!1){se&&(clearInterval(xn),xn=null,ie({stop:!0}),g("takeStatus").textContent="",t&&Xe(`${se.title} played to the end, through ${w.name}.`),se=null,g("takePlay").textContent="Play the take")}function In(){if(!se)return;let t=aa();ie({stop:!0}),We(),ie({schedule:se.restore(t).map(e=>({t:0,midi:e}))}),se.sent=t}g("takePlay").onclick=()=>se?Hs():$n();g("take").onchange=()=>{se&&$n()};async function Cn(t,{play:e=!0,title:n}={}){try{let r=Wr(_r(new Uint8Array(await t.arrayBuffer())),8);if(!r.some(o=>(o.midi[0]&240)===144))throw new Error("it has no notes");let s=`file:${t.name}:${Dt.length}`;return Dt.unshift({id:s,title:n??t.name.replace(/\.midi?$/i,""),about:e?"your file":"arrived",events:r}),ra(),g("take").value=s,e&&$n(),null}catch(r){return g("takeStatus").textContent=`That file didn't play as a take: ${r.message}.`,r.message}}g("takeFile").onchange=()=>{let t=g("takeFile").files[0];t&&Cn(t)};g("takeFile").onclick=t=>{ce.pickFile&&(t.preventDefault(),ce.pickFile("*.mid;*.midi",Cn))};function zn(){let t=Math.round(g("morphT").value*100);g("morphOut").textContent=`${t}%`,g("morphT").setAttribute("aria-valuetext",ve?`${t}% from ${ve.a.name} toward ${ve.b.name}`:`${t}%`)}function ia(t,e){ve=t,g("nameA").textContent=t.a.name,g("nameB").textContent=t.b.name,g("morphT").value=e,zn();for(let n of["morphT","holdChord","morphToPlay","stopMorph"])g(n).disabled=!1;t.b.soundId&&[...g("morphTarget").options].some(n=>n.value===t.b.soundId)&&(g("morphTarget").value=t.b.soundId)}function la(){if(ve=null,Qe){Qe=!1;for(let t of[55,60,64])Ze([128,t,0]);g("holdChord").textContent="Hold a chord",g("holdChord").setAttribute("aria-pressed","false")}for(let t of["morphT","holdChord","morphToPlay","stopMorph"])g(t).disabled=!0;g("morphT").value=0,zn(),g("nameB").textContent="Choose one",g("morphTarget").value="",w&&(g("nameA").textContent=w.name)}async function el(t){let e=await Ns(t);if(!e){g("morphStatus").textContent="Choose the sound to morph to.";return}await Fe();let n={...w,params:pe(Q(w.engine),w.params)},r={...e,params:pe(Q(e.engine),e.params)},s=o=>{ia(o,Number(g("morphT").value)),ie({plan:ve,t:Number(g("morphT").value)})};if(n.engine===r.engine){s({kind:"glide",a:n,b:r}),g("morphStatus").textContent=`A glide on ${Q(n.engine).name}. The slider, the mod wheel and the host's Morph setting move it.`,Xe(`Morph ready: ${n.name} to ${r.name}`);return}g("morphStatus").textContent=`Teaching ${Q(r.engine).name} to sound like ${n.name}\u2026`,tl(o=>{if(o.step&&(g("morphStatus").textContent=`Teaching ${Q(r.engine).name} to sound like ${n.name}: ${o.step.evals} tries, closest ${o.step.best.toFixed(1)}`),o.bridge)return s({kind:"bridge",a:n,bridge:o.bridge,b:r}),g("morphStatus").textContent=`Ready: ${nn(o.bridge).fit}. The first half crossfades into its look-alike on ${Q(r.engine).name}; the second half glides to ${r.name}.`,Xe(`Morph ready: ${n.name} to ${r.name}, across engines`),!0;if(o.error)return g("morphStatus").textContent=o.error,Xe(`The morph didn't build: ${o.error}`),!0}).postMessage({bridge:{from:n,to:r.engine,budget:40}})}g("morphTarget").onchange=()=>{g("morphTarget").value&&el(g("morphTarget").value)};g("morphT").oninput=()=>{zn(),ie({t:Number(g("morphT").value)})};var Qe=!1;g("holdChord").onclick=()=>{Qe=!Qe;for(let t of[55,60,64])Ze(Qe?[144,t,90]:[128,t,0]);g("holdChord").textContent=Qe?"Let go of the chord":"Hold a chord",g("holdChord").setAttribute("aria-pressed",String(Qe))};g("morphToPlay").onclick=()=>{let t=Pr(ve,Number(g("morphT").value)),e=t.reduce((n,r)=>r.gain>n.gain?r:n);et(be({engine:e.engine,params:e.params,name:`${ve.a.name} \u2192 ${ve.b.name} ${Math.round(g("morphT").value*100)}%`,...tn([ve.a,ve.b]),lineage:{op:"morphed",parents:[ve.a.id,ve.b.id],amount:Number(g("morphT").value)}})),Te(`Now playing ${w.name} \xB7 a sound, not saved yet`,[{label:"Save sound",run:Tn},{label:"Undo",run:bt}])};g("stopMorph").onclick=()=>{la(),We(),g("morphStatus").textContent="",Xe("Morph stopped: the sound is as it was before the morph.")};function tl(t){return at?.terminate(),at=ce.worker(),at.onmessage=e=>{t(e.data)&&(at.terminate(),at=null)},at}addEventListener("dragover",t=>{[...t.dataTransfer?.items??[]].some(e=>e.kind==="file")&&(t.preventDefault(),document.body.classList.add("dragging"))});addEventListener("dragleave",t=>{t.relatedTarget||document.body.classList.remove("dragging")});addEventListener("drop",t=>{let e=t.dataTransfer?.files?.[0];document.body.classList.remove("dragging"),e&&(t.preventDefault(),/\.json$/i.test(e.name)?En(e):/\.midi?$/i.test(e.name)?Cn(e):Te(`${e.name} looks like a recording. Recordings become sounds in the Lab; open it there. The sound here is still ${w.name}.`,ut()?[]:[{label:"Open the Lab",run:Zi}]))});async function nl(t){let e=`From ${t.fromName}: ${t.name}${t.detail?` \xB7 ${t.detail}`:""}`;if(t.kind==="midi"){let o=await Cn(t.file,{play:!1,title:t.name});o?le.arrival(`${e} \xB7 a MIDI file Menagerie couldn't play: ${o}. The sound is still ${w.name}.`):le.arrival(`${e} \xB7 a MIDI take, ready to play through ${w.name}. Change the sound and play it again to compare.`,[{label:"Play the take",run:()=>$n(),close:!1}]);return}let n="";try{n=await t.file.text()}catch{n=""}let r=$s(n),s=w;if(r.ok){et(r.preset),le.arrival(`${e} \xB7 ${r.kind==="fieldwork-study"?"a Fieldwork study, playing as a study sound":"a sound"}. ${s.name} is one Undo away.`,[{label:`Undo: back to ${s.name}`,run:bt},{label:"Save sound",run:Tn}]);return}le.arrival(`${e} \xB7 ${r.what}${r.why?`, but ${r.why}`:""}. The sound is still ${w.name}.`,r.kind==="fieldwork-study"?[{label:"Open it in Fieldwork",run:()=>ta(n,t.filename??`${t.name}.json`)}]:[])}function ca(t={}){if(ce={...zo,...t},le=ho({app:"menagerie",midi:ce.midi?Ko():null,idle:"Play the keys, or \u25B6 Play a phrase, to hear the sound."}),le.slot.append(g("chooser")),!le.shell){let a=document.querySelector('link[rel="icon"]')??Object.assign(document.createElement("link"),{rel:"icon"});a.type="image/svg+xml",a.href=`data:image/svg+xml,${encodeURIComponent(an.menagerie??"")}`,document.head.append(a)}le.setContinue([{label:"Make new sounds in the Lab",note:"Opens a copy of this sound there to breed from or morph; it stays here too",shellLabel:"Save for the Lab\u2026",shellNote:"Saves this sound as a file to open in the Lab",run:Zo},{label:"Export sound file",note:"A .preset.json file for elsewhere",shellLabel:"Export sound file\u2026",run:Qo},{label:"Save this sound for Vane",unavailable:"Not yet: Vane plays Menagerie's engines and their own presets, not saved sounds"}]),To(),ra(),bn(),zs(),un(),globalThis.matchMedia?.("(max-width: 600px)")?.addEventListener?.("change",To);let e=At(ce.last?.get?.()),n=Q(Tt.engine),r=ms(n.id,Tt.preset),s=null;try{s=e?be(e):null}catch{s=null}et(s??{...be({engine:n.id,params:n.presets[Tt.preset],name:`${n.name}: ${Tt.preset}`,id:r}),soundId:r},{record:!1}),Fi(),pn(),ft(),Ps().then(a=>{gn=a,pn(),Mn()});let o=le.shell?null:lo("menagerie");return o&&nl(o),{load:a=>et(be(a),{record:!1}),rig(a){Oe=Zt(a),zs()},tuning(a){if(a){if(ht=a.followMts!==!1,g("followMts").checked=ht,a.pitches){let i=ot.find(c=>c.name===a.name);ye={id:i?i.id:"scala",name:a.name||"Tuning",pitches:a.pitches}}bn(),un()}},tuningState(a){Vo=a,un()},drift(a){g("drift").checked=!!a,a&&(g("driftWidth").value=a.width,g("driftRate").value=a.rate)},async morph(a,i=0){ia(a,i),await Fe(),ie({plan:ve,t:i})},start:Fe,sounds:()=>mt().map(({entry:a,...i})=>({...i,kept:!!a,family:yn({...i,entry:a})})),choose:wn,async refreshLibrary(){gn=await Ps(),pn()},current:()=>w,openSoundFile:En,frame:le}}ca();
