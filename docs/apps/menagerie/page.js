var Kt=(t,e)=>()=>(t&&(e=t(t=0)),e);var ps=Kt(()=>{});var fs=Kt(()=>{ps()});function ms(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var ct=Kt(()=>{ps();fs()});var Xe,ye,At=Kt(()=>{ct();fs();Xe=40,ye=[125,250,500,1e3,2e3,4e3,8e3,16e3]});var me=2*Math.PI,Y=t=>440*2**((t-69)/12);var G=(t,e,n)=>t<e?e:t>n?n:t;var pe=class{constructor(e=1){this.s=e>>>0||2654435769}nextU32(){let e=this.s;return e^=e<<13,e^=e>>>17,e^=e<<5,this.s=e>>>0,this.s}next(){return this.nextU32()/4294967296}noise(){return this.next()*2-1}gauss(){let e=Math.max(1e-12,this.next()),n=this.next();return Math.sqrt(-2*Math.log(e))*Math.cos(me*n)}},Yt=class{constructor(e){this.sr=e,this.v=0,this.stage=0,this.set(.005,.3,.7,.3)}set(e,n,s,r){this.a=Math.max(1e-4,e),this.d=Math.max(.001,n),this.s=G(s,0,1),this.r=Math.max(.001,r),this.aInc=1/(this.a*this.sr),this.dK=Math.exp(-4.6/(this.d*this.sr)),this.rK=Math.exp(-4.6/(this.r*this.sr))}gate(e,n=!0){e?(n||this.stage===0||this.stage===4)&&(this.stage=1):this.stage&&(this.stage=4)}next(){switch(this.stage){case 1:this.v+=this.aInc,this.v>=1&&(this.v=1,this.stage=2);break;case 2:this.v=this.s+(this.v-this.s)*this.dK,this.v-this.s<1e-4&&(this.v=this.s,this.stage=3);break;case 3:this.v=this.s;break;case 4:this.v*=this.rK,this.v<1e-5&&(this.v=0,this.stage=0);break;default:this.v=0}return this.v}get idle(){return this.stage===0}},ue=class{constructor(e){this.sr=e,this.v=0,this.k=1}set(e){this.k=Math.exp(-6.9/(Math.max(.001,e)*this.sr))}strike(e=1){this.v=e}next(){let e=this.v;return this.v*=this.k,e}},Z=class{constructor(e){this.sr=e,this.ic1=0,this.ic2=0,this.set(1e3,.2)}set(e,n){let s=G(e,10,this.sr*.45),r=Math.tan(Math.PI*s/this.sr),o=2-2*G(n,0,.985);this.g=r,this.k=o,this.a1=1/(1+r*(r+o)),this.a2=r*this.a1,this.a3=r*this.a2}run(e){let n=e-this.ic2,s=this.a1*this.ic1+this.a2*n,r=this.ic2+this.a2*this.ic1+this.a3*n;return this.ic1=2*s-this.ic1,this.ic2=2*r-this.ic2,this.bp=s,this.hp=e-this.k*s-r,r}reset(){this.ic1=this.ic2=0}},De=class{constructor(){this.y=0,this.c=1}setHz(e,n){this.c=1-Math.exp(-me*G(e,1,n*.49)/n)}run(e){return this.y+=this.c*(e-this.y),this.y}};function Hn(t,e){return t<e?(t/=e,t+t-t*t-1):t>1-e?(t=(t-1)/e,t*t+t+t+1):0}var He=class{constructor(){this.ph=0,this.tri=0}next(e,n=0,s=.5){let r=this.ph,o=2*r-1-Hn(r,e),a=r+1-s;a>=1&&(a-=1);let i=(r<s?1:-1)+Hn(r,e)-Hn(a,e);return this.ph+=e,this.ph>=1&&(this.ph-=1),o+(i-o)*n}},Je=class{constructor(e){this.buf=new Float32Array(e+4),this.w=0}write(e){this.buf[this.w]=e,this.w=(this.w+1)%this.buf.length}read(e){let n=this.buf.length,s=this.w-e;for(;s<0;)s+=n;let r=Math.floor(s),o=s-r,a=this.buf[r%n],i=this.buf[(r+1)%n];return a+(i-a)*o}clear(){this.buf.fill(0)}},Mt=class{constructor(){this.x1=0,this.y1=0,this.a=0}setDelay(e){this.a=(1-e)/(1+e)}run(e){let n=this.a*e+this.x1-this.a*this.y1;return this.x1=e,this.y1=n,n}},Wn=2048,Zs=11;function Ia(t,e=null,n=""){let s=[],r=Wn;for(let o=0;o<Zs;o++){let a=Math.max(1,Math.floor(r/2/2**o)),i=new Float64Array(r),c=new Float64Array(r);for(let l=0;l<Math.min(t.length,a,r/2-1);l++){let u=t[l];if(!u)continue;let y=e?e[l]:0,d=l+1;i[d]=u/2*Math.sin(y),c[d]=-(u/2)*Math.cos(y),i[r-d]=i[d],c[r-d]=-c[d]}for(let l=0;l<r;l++)c[l]=-c[l];er(i,c);let h=new Float32Array(r+1),p=0;for(let l=0;l<r;l++)h[l]=i[l],p=Math.max(p,Math.abs(i[l]));if(p>0)for(let l=0;l<r;l++)h[l]/=p;h[r]=h[0],s.push(h)}return{name:n,amps:t.slice(),levels:s}}function er(t,e){let n=t.length;for(let s=1,r=0;s<n;s++){let o=n>>1;for(;r&o;o>>=1)r^=o;if(r^=o,s<r){let a=t[s];t[s]=t[r],t[r]=a,a=e[s],e[s]=e[r],e[r]=a}}for(let s=2;s<=n;s<<=1){let r=-2*Math.PI/s,o=Math.cos(r),a=Math.sin(r);for(let i=0;i<n;i+=s){let c=1,h=0;for(let p=0;p<s/2;p++){let l=i+p,u=l+s/2,y=t[u]*c-e[u]*h,d=t[u]*h+e[u]*c;t[u]=t[l]-y,e[u]=e[l]-d,t[l]+=y,e[l]+=d;let k=c*o-h*a;h=c*a+h*o,c=k}}}}function tr(t){let e=.5/Math.max(t,1e-9),n=0;for(;n<Zs-1&&Wn/2/2**n>e;)n++;return n}function Un(t,e,n){let s=t.levels[e],r=n*Wn,o=Math.floor(r),a=r-o;return s[o]+(s[o+1]-s[o])*a}function nr(){let e=[],n=(s,r)=>e.push({name:s,amps:Array.from({length:256},(o,a)=>r(a+1))});return n("sine",s=>s===1?1:0),n("soft",s=>s<=4?1/s**2:0),n("triangle",s=>s%2?1/s**2:0),n("flute",s=>s===1?1:s===2?.35:s===3?.18:s<=8?.04/s:0),n("organ",s=>({1:1,2:.7,3:.5,4:.4,6:.25,8:.3,16:.12})[s]??0),n("hollow",s=>s%2?1/s:.08/s),n("clarinet",s=>(s%2?1/s**.9:.02)*Math.exp(-s/20)),n("vowel ah",s=>Math.exp(-(((s*110-700)/260)**2))+.6*Math.exp(-(((s*110-1150)/300)**2))+.2/s),n("vowel ee",s=>Math.exp(-(((s*110-300)/120)**2))+.5*Math.exp(-(((s*110-2300)/400)**2))+.1/s),n("saw",s=>1/s),n("square",s=>s%2?1/s:0),n("pulse 25",s=>Math.abs(Math.sin(Math.PI*s/4))/s),n("nasal",s=>1/s*(1+2*Math.exp(-(((s-7)/2.5)**2)))),n("reed",s=>1/s**.7*(s%3===0?.4:1)),n("glass",s=>s===1?1:s%5===0?.5/Math.sqrt(s):s%7===0?.35/Math.sqrt(s):0),n("buzz",s=>1/s**.5),e}var _n=null;function sr(){return _n||(_n=nr().map(t=>Ia(t.amps,null,t.name))),_n}var Ee=nr().map(t=>t.name);function rr(t){let e=G(t,0,1)*(Math.PI/2);return[Math.cos(e),Math.sin(e)]}function g(t,e,n,s,r,o={}){return{id:t,label:e,min:n,max:s,def:r,curve:o.curve??"lin",ends:o.ends??null,group:o.group??"sound",choices:o.choices??null,morph:o.morph??(o.curve==="int"?"switch":"glide")}}var ee=[g("attack","Attack",.001,2,.005,{curve:"exp",ends:["sudden","slow"],group:"shape"}),g("decay","Decay",.02,8,.6,{curve:"exp",ends:["short","long"],group:"shape"}),g("sustain","Sustain",0,1,.7,{ends:["fades away","holds"],group:"shape"}),g("release","Release",.01,4,.25,{curve:"exp",ends:["stops","lingers"],group:"shape"}),g("velocity","Velocity",0,1,.6,{ends:["even","touchy"],group:"shape"})];function Se(t,e){return t.curve==="exp"?G(Math.log(e/t.min)/Math.log(t.max/t.min),0,1):G((e-t.min)/(t.max-t.min),0,1)}function Qt(t,e){if(e=G(e,0,1),t.curve==="exp")return t.min*(t.max/t.min)**e;let n=t.min+e*(t.max-t.min);return t.curve==="int"?Math.round(n):n}function de(t,e={}){let n={};for(let s of t.params){let r=e[s.id];(typeof r!="number"||!Number.isFinite(r))&&(r=s.def),r=G(r,s.min,s.max),n[s.id]=s.curve==="int"?Math.round(r):r}return n}var Xt=(t,e)=>t.params.map(n=>Se(n,e[n.id]??n.def));function Vn(t,e){let n={};return t.params.forEach((s,r)=>{n[s.id]=Qt(s,e[r])}),n}var J=class{constructor(e){this.sr=e,this.env=new Yt(e),this.note=60,this.vel=.8,this.gain=1,this.press=0,this.mod=0,this.bend=0,this.p=null,this.on=!1}setParams(e){this.p=e,e.attack!==void 0&&this.env.set(e.attack,e.decay,e.sustain,e.release)}velGain(e){let n=this.p.velocity??.6;return 1-n+n*e**1.5}noteOn(e,n,s=!1){this.note=e,this.vel=n,this.on=!0,s||(this.gain=this.velGain(n),this.env.gate(!0,!0),this.strike?.())}noteOff(){this.on=!1,this.env.gate(!1)}setExpr(e,n){e==="press"?this.press=n:e==="mod"?this.mod=n:e==="bend"&&(this.bend=n)}get pitch(){return this.note+this.bend}get active(){return!this.env.idle}},Jt=class{constructor(e,n,{voices:s=8,legato:r=!1}={}){this.engine=e,this.sr=n,this.legato=r,this.voices=Array.from({length:s},()=>({v:new e.Voice(n),note:-1,ch:0,age:0})),this.params=de(e),this.clock=0,this.held=[];for(let o of this.voices)o.v.setParams(this.params);this.chan=Array.from({length:16},()=>({range:2,bend:0,press:0,rpn:[127,127]})),this.members=0}setParams(e){this.params=de(this.engine,e);for(let n of this.voices)n.v.setParams(this.params)}setAssets(e){this.assets=e;for(let n of this.voices)n.v.setAssets?.(e)}isMember(e){return this.members>0&&e>=1&&e<=this.members}exprFor(e){let n=this.chan[0];return this.isMember(e)?{bend:n.bend+this.chan[e].bend,press:this.chan[e].press}:null}noteOn(e,n=.8,s=0){this.held=this.held.filter(a=>!(a.note===e&&a.ch===s)),this.held.push({note:e,vel:n,ch:s});let r=this.exprFor(s);if(this.legato){let a=this.voices[0],i=a.v.on;r&&(a.v.setExpr("bend",r.bend),a.v.setExpr("press",r.press)),a.v.noteOn(e,n,i),a.note=e,a.ch=s;return}let o=this.voices.find(a=>!a.v.active)??this.voices.reduce((a,i)=>a.age<i.age?a:i);r&&(o.v.setExpr("bend",r.bend),o.v.setExpr("press",r.press)),o.v.noteOn(e,n,!1),o.note=e,o.ch=s,o.age=++this.clock}noteOff(e,n=0){let s=this.members>0;if(this.held=this.held.filter(r=>!(r.note===e&&(!s||r.ch===n))),this.legato){let r=this.voices[0];if(r.note!==e)return;let o=this.held.at(-1);o?(r.v.noteOn(o.note,o.vel,!0),r.note=o.note,r.ch=o.ch):r.v.noteOff();return}for(let r of this.voices)r.note===e&&r.v.on&&(!s||r.ch===n)&&r.v.noteOff()}setExpr(e,n){for(let s of this.voices)s.v.setExpr(e,n)}allOff(){this.held=[];for(let e of this.voices)e.v.on&&e.v.noteOff()}sendExpr(e,n){if(this.members>0&&n===0){if(e!=="bend"){for(let s of this.voices)this.isMember(s.ch)||s.v.setExpr(e,this.chan[0][e]);return}for(let s of this.voices)s.v.setExpr("bend",this.chan[0].bend+(this.isMember(s.ch)?this.chan[s.ch].bend:0))}else if(this.isMember(n))for(let s of this.voices)s.ch===n&&s.v.setExpr(e,e==="bend"?this.chan[0].bend+this.chan[n].bend:this.chan[n].press);else this.setExpr(e,this.chan[n][e])}dataEntry(e,n,s){let r=this.chan[e],[o,a]=r.rpn;if(o===0){if(a===0)r.range=n+(s??0)/100;else if(a===6&&e===0){this.members=Math.min(15,n);for(let i=1;i<16;i++)this.chan[i].range=this.isMember(i)?48:2}}}midi([e,n=0,s=0]){let r=e&240,o=e&15,a=this.chan[o];r===144&&s>0?this.noteOn(n,s/127,o):r===128||r===144&&s===0?this.noteOff(n,o):r===176&&n===1?this.setExpr("mod",s/127):r===176&&(n===2||n===11)?(a.press=s/127,this.sendExpr("press",o)):r===208?(a.press=n/127,this.sendExpr("press",o)):r===224?(a.bend=((s<<7|n)-8192)/8192*a.range,this.sendExpr("bend",o)):r===176&&n===101?a.rpn[0]=s:r===176&&n===100?a.rpn[1]=s:r===176&&n===6?(a.msb=s,this.dataEntry(o,s,0)):r===176&&n===38?this.dataEntry(o,a.msb??0,s):r===176&&(n===123||n===120)&&this.allOff()}render(e,n=0,s=e.length){for(let r of this.voices)(r.v.active||r.v.on)&&r.v.render(e,n,s)}};function Zt(t,e,n,{sampleRate:s=44100,tail:r=1,voices:o=8,legato:a=!1,press:i=null,mod:c=null,gain:h=.5,assets:p=null}={}){let l=new Jt(t,s,{voices:o,legato:a});p&&l.setAssets(p),l.setParams(e);let u=Math.max(0,...n.map(x=>x.t+x.dur))+r,y=Math.ceil(u*s),d=new Float32Array(y),k=[];for(let x of n)k.push({f:Math.round(x.t*s),on:!0,x}),k.push({f:Math.round((x.t+x.dur)*s),on:!1,x});for(let[x,$]of[["press",i],["mod",c]])for(let w of $??[])k.push({f:Math.round(w.t*s),expr:x,v:w.v});k.sort((x,$)=>x.f-$.f||(x.on===!1?-1:1));let T=0;for(let x=0;x<y;x+=64){let $=Math.min(y,x+64),w=x;for(;T<k.length&&k[T].f<$;){let S=k[T++],z=Math.max(w,S.f);z>w&&(l.render(d,w,z),w=z),S.expr?l.setExpr(S.expr,S.v):S.on?l.noteOn(S.x.n,S.x.vel??.8):l.noteOff(S.x.n)}w<$&&l.render(d,w,$)}for(let x=0;x<y;x++)d[x]*=h;return d}function or(t,e,{note:n=60,velocity:s=.8,seconds:r=1.2,tail:o=.6,sampleRate:a=22050,assets:i=null}={}){return Zt(t,e,[{t:0,dur:r,n,vel:s}],{sampleRate:a,tail:o,voices:1,assets:i})}var Ca=[g("shape","Wave",0,1,.2,{ends:["saw","pulse"]}),g("width","Pulse width",.05,.5,.5,{ends:["thin","square"]}),g("detune","Second oscillator",-24,24,.1,{ends:["below","above"],group:"colour"}),g("osc2","Second level",0,1,.4,{ends:["off","equal"]}),g("sub","Sub octave",0,1,.2,{ends:["off","heavy"]}),g("noise","Noise",0,1,.02,{ends:["clean","breathy"]}),g("cutoff","Cutoff",40,16e3,1800,{curve:"exp",ends:["dark","open"],group:"filter"}),g("resonance","Resonance",0,.95,.25,{ends:["smooth","ringing"],group:"filter"}),g("envAmount","Filter sweep",-4,6,2,{ends:["closes","opens"],group:"filter"}),g("fdecay","Sweep time",.01,4,.35,{curve:"exp",ends:["snap","slow"],group:"filter"}),g("keytrack","Key follow",0,1,.5,{ends:["fixed","follows"],group:"filter"}),g("drive","Drive",0,1,.1,{ends:["clean","saturated"]}),...ee],Gn=class extends J{constructor(e){super(e),this.o1=new He,this.o2=new He,this.so=new He,this.f=new Z(e),this.fe=new ue(e),this.rng=new pe(7)}setParams(e){super.setParams(e),this.fe.set(e.fdecay*3)}strike(){this.fe.strike(1)}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=a/o,c=a*2**(r.detune/12)/o,h=a/2/o,p=r.cutoff*(a/261.6)**r.keytrack,l=this.gain,u=1+r.drive*6,y=1/(1+r.osc2+r.sub);for(let d=n;d<s;d++){if((d&15)===0){let x=r.envAmount*this.fe.v*(.4+.6*this.vel)+this.press*1.5+this.mod;this.f.set(p*2**x,r.resonance)}this.fe.next();let k=(this.o1.next(i,r.shape,r.width)+r.osc2*this.o2.next(c,r.shape,r.width)+r.sub*this.so.next(h,1,.5))*y;k+=r.noise*this.rng.noise();let T=this.f.run(k);r.drive>0&&(T=Math.tanh(T*u)/Math.tanh(u)),e[d]+=T*this.env.next()*l*.7}}},ar={id:"subtractive",name:"Subtractive",family:"subtractive",summary:"Bright oscillators carved by a resonant filter with its own sweep.",lesson:"Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",params:Ca,Voice:Gn,presets:{"Round bass":{shape:0,detune:-12,osc2:.5,sub:.6,cutoff:260,resonance:.3,envAmount:2.5,fdecay:.18,attack:.002,decay:.4,sustain:.6,release:.08},"Soft brass":{shape:0,detune:.08,osc2:.7,cutoff:500,resonance:.1,envAmount:2.2,fdecay:.5,attack:.06,sustain:.85,release:.25},"Hollow lead":{shape:1,width:.32,detune:12,osc2:.25,cutoff:2400,resonance:.45,envAmount:.8,fdecay:.3,attack:.01,sustain:.9,release:.2}}};var Yn=[{name:"stack",carriers:[0],mods:[[1],[2],[3],[]]},{name:"two into one",carriers:[0],mods:[[1],[2,3],[],[]]},{name:"branch",carriers:[0],mods:[[1,2],[],[3],[]]},{name:"three into one",carriers:[0],mods:[[1,2,3],[],[],[]]},{name:"two pairs",carriers:[0,2],mods:[[1],[],[3],[]]},{name:"one into three",carriers:[0,1,2],mods:[[3],[3],[3],[]]},{name:"pair and two",carriers:[0,1,2],mods:[[3],[],[],[]]},{name:"organ",carriers:[0,1,2,3],mods:[[],[],[],[]]}],za=[g("algorithm","Algorithm",0,7,0,{curve:"int",choices:Yn.map(t=>t.name)}),g("r1","Op 1 ratio",.5,4,1,{curve:"exp",group:"ratios"}),g("r2","Op 2 ratio",.5,16,1,{curve:"exp",group:"ratios"}),g("r3","Op 3 ratio",.5,16,2,{curve:"exp",group:"ratios"}),g("r4","Op 4 ratio",.5,16,3,{curve:"exp",group:"ratios"}),g("l2","Op 2 depth",0,1,.45,{ends:["pure","biting"],group:"depths"}),g("l3","Op 3 depth",0,1,.2,{group:"depths"}),g("l4","Op 4 depth",0,1,.1,{group:"depths"}),g("d2","Op 2 fall",.02,8,1,{curve:"exp",ends:["quick","lasting"],group:"falls"}),g("d3","Op 3 fall",.02,8,.5,{curve:"exp",group:"falls"}),g("d4","Op 4 fall",.02,8,.3,{curve:"exp",group:"falls"}),g("modSustain","Brightness that stays",0,1,.3,{ends:["settles","stays bright"],group:"falls"}),g("feedback","Op 4 feedback",0,1,0,{ends:["sine","saw-like"]}),g("velIndex","Velocity to brightness",0,1,.6,{ends:["even","harder is brighter"]}),...ee],Kn=t=>8*t*t,Jn=class extends J{constructor(e){super(e),this.ph=new Float64Array(4),this.y=new Float64Array(4),this.fb=[0,0],this.me=[new ue(e),new ue(e),new ue(e)]}setParams(e){super.setParams(e),this.me[0].set(e.d2),this.me[1].set(e.d3),this.me[2].set(e.d4),this.alg=Yn[e.algorithm]??Yn[0]}strike(){for(let e of this.me)e.strike(1);this.ph.fill(0)}render(e,n,s){let r=this.p,o=Y(this.pitch),a=this.sr,i=this.alg,c=[r.r1,r.r2,r.r3,r.r4].map((x,$)=>o*($===0?x:x*r.r1)/a),h=1-r.velIndex+r.velIndex*this.vel*1.4,p=1+this.press*.8+this.mod*.5,l=[0,Kn(r.l2),Kn(r.l3),Kn(r.l4)],u=[3,2,1,0],y=r.modSustain,d=i.carriers,k=1/d.length,T=[0,1,2,3].map(x=>d.includes(x));for(let x=n;x<s;x++){let $=[1,0,0,0];for(let S=1;S<4;S++)$[S]=T[S]?Math.min(1,l[S]*.5+.2):l[S]*(y+(1-y)*this.me[S-1].next())*h*p;for(let S of u){let z=0;for(let V of i.mods[S])z+=this.y[V];S===3&&(z+=r.feedback*1.6*(this.fb[0]+this.fb[1])*.5);let P=Math.sin(me*this.ph[S]+z);S===3&&(this.fb[1]=this.fb[0],this.fb[0]=P),this.y[S]=P*(T[S]?1:$[S]),this.ph[S]+=c[S],this.ph[S]>=1&&(this.ph[S]-=1)}let w=0;for(let S of d)w+=this.y[S]*(S===0?1:$[S]);e[x]+=w*k*this.env.next()*this.gain*.6}}},ir={id:"fm",name:"FM",family:"frequency modulation",summary:"Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",lesson:"Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",params:za,Voice:Jn,presets:{"Struck tine":{algorithm:4,r1:1,r2:1,r3:7,r4:14,l2:.35,l4:.3,d2:1.5,d4:.25,modSustain:.05,attack:.001,decay:3,sustain:0,release:.3},Bell:{algorithm:0,r1:1,r2:3.5,r3:1.41,r4:1,l2:.55,l3:.3,l4:0,d2:4,d3:2,modSustain:0,attack:.001,decay:6,sustain:0,release:1.5},"FM bass":{algorithm:0,r1:.5,r2:1,r3:1,l2:.5,l3:.25,d2:.25,d3:.15,modSustain:.2,feedback:.3,attack:.001,decay:.6,sustain:.5,release:.08},"Reedy pad":{algorithm:2,r1:1,r2:2,r3:1,r4:3,l2:.3,l3:.25,l4:.2,d2:2,d3:3,d4:2,modSustain:.7,attack:.3,decay:1,sustain:.9,release:.8}}};var Ae=48,La=[g("tilt","Slope",-18,0,-6,{ends:["dark","bright"]}),g("oddEven","Odd against even",-1,1,0,{ends:["even only","odd only"]}),g("formant","Resonance at",150,6e3,1200,{curve:"exp",ends:["low","high"],group:"colour"}),g("formantGain","Resonance",0,30,6,{ends:["none","strong"],group:"colour"}),g("formantWidth","Resonance width",.15,3,.8,{curve:"exp",ends:["narrow","wide"],group:"colour"}),g("stretch","Stretch",0,1,0,{ends:["harmonic","stretched like a piano"],group:"colour"}),g("upperFade","Upper partials fade",0,1,.2,{ends:["together","upper first"],group:"shape"}),g("partials","Partials",1,Ae,32,{ends:["few","many"]}),g("shimmer","Shimmer",0,1,.05,{ends:["still","alive"]}),...ee];function Oa(t,e){let n=new Float64Array(Ae);for(let o=1;o<=Ae;o++){let a=10**(t.tilt*Math.log2(o)/20),i=o%2===1;o>1&&(a*=i?Math.min(1,1+t.oddEven):Math.min(1,1-t.oddEven));let c=Math.log2(o*e/t.formant)/t.formantWidth;a*=10**(t.formantGain*Math.exp(-c*c)/20);let h=t.partials-o+1;a*=h>=1?1:Math.max(0,h),n[o-1]=a}let s=0;for(let o of n)s+=o*o;let r=1/Math.sqrt(s||1);for(let o=0;o<Ae;o++)n[o]*=r;return n}var Qn=class extends J{constructor(e){super(e),this.ph=new Float64Array(Ae),this.fade=new Float64Array(Ae),this.rng=new pe(11),this.drift=new Float64Array(Ae)}strike(){this.fade.fill(1);for(let e=0;e<Ae;e++)this.ph[e]=this.rng.next()}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=Oa(r,a),c=.0012*r.stretch*r.stretch,h=1+this.press*.5+this.mod*.3,p=new Float64Array(Ae),l=new Float64Array(Ae),u=0;for(let d=1;d<=Ae;d++){let k=d*a*Math.sqrt(1+c*d*d);if(k>o*.45||i[d-1]<1e-5)break;u=d,p[d-1]=k/o;let T=Math.max(.03,r.decay/(1+r.upperFade*6*Math.log2(d)));l[d-1]=d===1||r.upperFade===0?1:Math.exp(-6.9/(T*o)),i[d-1]*=h**Math.log2(d)}for(let d=0;d<u;d++)this.drift[d]+=(this.rng.noise()*.5-this.drift[d])*.05;let y=this.gain*.5;for(let d=n;d<s;d++){let k=0;for(let T=0;T<u;T++)k+=Math.sin(me*this.ph[T])*i[T]*this.fade[T],this.fade[T]*=l[T],this.ph[T]+=p[T]*(1+r.shimmer*.0015*this.drift[T]),this.ph[T]>=1&&(this.ph[T]-=1);e[d]+=k*this.env.next()*y}}},lr={id:"additive",name:"Additive",family:"additive",summary:"Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",lesson:"Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",params:La,Voice:Qn,presets:{"Hollow wood":{tilt:-9,oddEven:.85,formant:900,formantGain:4,upperFade:.4,attack:.02,decay:1.5,sustain:.8},"Glass bowl":{tilt:-4,stretch:.8,upperFade:.6,partials:12,attack:.003,decay:5,sustain:0,release:1.5},"Choir ah":{tilt:-10,formant:750,formantGain:18,formantWidth:.5,shimmer:.5,attack:.25,sustain:.9,release:.6}}};var St=Ee.length-1,_e=class{constructor(e=sr()){this.tables=e,this.ph=0}next(e,n){let s=this.tables,r=tr(e),o=G(Math.floor(n),0,s.length-1),a=n-o,i=Un(s[o],r,this.ph);return a>1e-4&&o+1<s.length&&(i+=(Un(s[o+1],r,this.ph)-i)*a),this.ph+=e,this.ph>=1&&(this.ph-=1),i}},Pa=[g("position","Wave",0,St,4,{ends:[Ee[0],Ee[St]]}),g("sweep","Wave sweep",-St,St,3,{ends:["sweeps down","sweeps up"],group:"motion"}),g("sweepTime","Sweep time",.02,6,.6,{curve:"exp",ends:["quick","slow"],group:"motion"}),g("velPos","Velocity to wave",-6,6,1.5,{group:"motion"}),g("lfoRate","Wobble rate",.05,12,.8,{curve:"exp",group:"motion"}),g("lfoDepth","Wobble depth",0,4,0,{ends:["still","wide"],group:"motion"}),g("unison","Second voice detune",0,40,6,{ends:["one voice","wide chorus"]}),g("cutoff","Cutoff",80,18e3,9e3,{curve:"exp",ends:["dark","open"],group:"filter"}),g("resonance","Resonance",0,.9,.1,{group:"filter"}),...ee],Xn=class extends J{constructor(e){super(e),this.a=new _e,this.b=new _e,this.b.ph=.37,this.sw=new ue(e),this.f=new Z(e),this.lfo=0}setParams(e){super.setParams(e),this.sw.set(e.sweepTime*3)}strike(){this.sw.strike(1)}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=a/o,c=2**(r.unison/1200),h=r.unison>.5?.5:0,p=r.position+r.velPos*(this.vel-.6)+this.press*3+this.mod*2;this.f.set(r.cutoff*(1+this.press),r.resonance);let l=r.lfoRate/o;for(let u=n;u<s;u++){this.lfo+=l,this.lfo>=1&&(this.lfo-=1);let y=G(p+r.sweep*(1-this.sw.next())+r.lfoDepth*Math.sin(2*Math.PI*this.lfo),0,St),d=this.a.next(i,y);h&&(d=(d+this.b.next(i*c,y))*.6),e[u]+=this.f.run(d)*this.env.next()*this.gain*.5}}},cr={id:"wavetable",name:"Wavetable",family:"wavetable",summary:"A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",lesson:"A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",params:Pa,Voice:Xn,presets:{"Opening vowel":{position:6,sweep:2,sweepTime:.8,velPos:1,attack:.02,sustain:.8},"Glass sweep":{position:10,sweep:4,sweepTime:2.5,lfoDepth:.4,lfoRate:.3,unison:9,attack:.15,sustain:.9,release:1.2}}};var en=Ee.length,Fa=[g("start","First wave",0,en-1,9,{curve:"int",choices:Ee}),g("stride","Step between waves",-7,7,3,{curve:"int"}),g("steps","Steps",2,8,4,{curve:"int"}),g("rate","Steps a second",.3,40,4,{curve:"exp",ends:["slow","a buzz"],group:"motion"}),g("glide","Glide between steps",0,1,.5,{ends:["hard cuts","smooth"],group:"motion"}),g("loop","Loop",0,2,1,{curve:"int",choices:["once","around","back and forth"],group:"motion"}),g("velRate","Velocity to rate",0,1,.3,{group:"motion"}),g("cutoff","Cutoff",80,18e3,7e3,{curve:"exp",group:"filter"}),g("resonance","Resonance",0,.9,.15,{group:"filter"}),...ee];function Na(t){let e=[];for(let n=0;n<t.steps;n++)e.push(((t.start+n*t.stride)%en+en)%en);return e}function dr(t,e){let n=t.steps;if(t.loop===0)return Math.min(e,n-1);if(t.loop===1)return e%n;let s=2*(n-1)||1,r=e%s;return r<n-1?r:s-r}var Zn=class extends J{constructor(e){super(e),this.r=new _e,this.f=new Z(e),this.t=0}setParams(e){super.setParams(e),this.seq=Na(e)}strike(){this.t=0}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch)/o,i=this.seq,c=r.rate*(1+r.velRate*(this.vel-.5)*2)*(1+this.mod)/o;this.f.set(r.cutoff*(1+this.press*2),r.resonance);let h=1/Math.max(.02,r.glide);for(let p=n;p<s;p++){this.t+=c;let l=Math.floor(this.t),u=this.t-l,y=i[dr(r,l)],d=i[dr(r,l+1)],k=r.loop===0&&l>=r.steps-1?0:Math.min(1,Math.max(0,(u-(1-1/h))*h)),T=this.r.ph,x=this.r.next(a,y),$=x;if(k>0&&d!==y){let w=this.r.ph;this.r.ph=T;let S=this.r.next(a,d);this.r.ph=w,$=x+(S-x)*k}e[p]+=this.f.run($)*this.env.next()*this.gain*.5}}},hr={id:"wavesequence",name:"Wavesequence",family:"wavesequence",summary:"Steps through a list of waves as the note holds, gliding or cutting between them.",lesson:"Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",params:Fa,Voice:Zn,presets:{"Shifting organ":{start:4,stride:1,steps:4,rate:.8,glide:.9,attack:.05,sustain:.9,release:.5},"Glass rhythm":{start:14,stride:-5,steps:6,rate:8,glide:.1,loop:1,attack:.002,decay:1.5,sustain:.4}}};var Ba=Ee.length,tn=(t,e,n)=>g(t,e,0,Ba-1,n,{curve:"int",choices:Ee,group:"corners"}),Da=[tn("a","Corner A",0),tn("b","Corner B",9),tn("c","Corner C",7),tn("d","Corner D",14),g("x","Left to right",0,1,.3,{ends:["A and C","B and D"],group:"place"}),g("y","Top to bottom",0,1,.3,{ends:["A and B","C and D"],group:"place"}),g("pathX","Path across",-1,1,.4,{group:"motion"}),g("pathY","Path down",-1,1,.2,{group:"motion"}),g("pathTime","Path time",.05,8,1.2,{curve:"exp",group:"motion"}),g("orbitRate","Orbit rate",.03,6,.3,{curve:"exp",group:"motion"}),g("orbit","Orbit size",0,.5,.05,{group:"motion"}),g("cutoff","Cutoff",80,18e3,8e3,{curve:"exp",group:"filter"}),g("resonance","Resonance",0,.9,.1,{group:"filter"}),...ee],es=class extends J{constructor(e){super(e),this.r=[0,1,2,3].map(n=>{let s=new _e;return s.ph=n*.25,s}),this.path=new ue(e),this.f=new Z(e),this.lfo=0}setParams(e){super.setParams(e),this.path.set(e.pathTime*3)}strike(){this.path.strike(1)}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch)/o,i=[r.a,r.b,r.c,r.d];this.f.set(r.cutoff,r.resonance);let c=r.orbitRate/o;for(let h=n;h<s;h++){let p=1-this.path.next();this.lfo+=c,this.lfo>=1&&(this.lfo-=1);let l=G(r.x+r.pathX*p+r.orbit*Math.cos(2*Math.PI*this.lfo)+this.mod*.5,0,1),u=G(r.y+r.pathY*p+r.orbit*Math.sin(2*Math.PI*this.lfo)+this.press*.5,0,1),y=[(1-l)*(1-u),l*(1-u),(1-l)*u,l*u],d=0;for(let k=0;k<4;k++)d+=this.r[k].next(a,i[k])*y[k];e[h]+=this.f.run(d)*this.env.next()*this.gain*.55}}},pr={id:"vector",name:"Vector",family:"vector",summary:"Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",lesson:"Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",params:Da,Voice:es,presets:{"Journey pad":{a:3,b:7,c:12,d:14,x:.1,y:.1,pathX:.7,pathY:.6,pathTime:3,orbit:.1,attack:.4,sustain:.9,release:1.5},"Breathing reed":{a:6,b:13,c:3,d:15,x:.2,y:.5,pathX:.3,pathY:-.3,pathTime:.4,orbit:.03,orbitRate:5,attack:.05,sustain:.85}}};var nn=["saw","square","pulse","resonant saw","resonant triangle"],Ra=[g("wave","Wave",0,nn.length-1,0,{curve:"int",choices:nn}),g("dcw","Bend",0,1,.4,{ends:["cosine","fully bent"]}),g("dcwEnv","Bend on strike",0,1,.5,{group:"motion"}),g("dcwTime","Bend settle",.01,6,.5,{curve:"exp",group:"motion"}),g("line2","Second line",0,1,0,{ends:["off","equal"]}),g("detune","Second line detune",0,30,8,{ends:["unison","wide"]}),g("line2Wave","Second line wave",0,nn.length-1,1,{curve:"int",choices:nn}),...ee];function fr(t,e,n){let s=.5-.49*n,r=o=>o<s?o*.5/s:.5+(o-s)*.5/(1-s);switch(t){case 0:return-Math.cos(me*r(e));case 1:{let o=e*2%1,a=r(o);return Math.cos(Math.PI*a)*(e<.5?1:-1)}case 2:{let o=1-.95*n;return e<o?-Math.cos(me*e/o):-1}case 3:return(1-e)*Math.cos(me*e*(1+n*14))*1.2;default:return(e<.5?2*e:2-2*e)*Math.cos(me*e*(1+n*14))*1.2}}var ts=class extends J{constructor(e){super(e),this.ph=0,this.ph2=.3,this.de=new ue(e)}setParams(e){super.setParams(e),this.de.set(e.dcwTime*3)}strike(){this.de.strike(1)}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=a/o,c=i*2**(r.detune/1200),h=Math.min(1,1800/a);for(let p=n;p<s;p++){let l=Math.min(1,(r.dcw+r.dcwEnv*this.de.next()*this.vel+this.press*.4+this.mod*.3)*h),u=fr(r.wave,this.ph,l);r.line2>0&&(u=(u+r.line2*fr(r.line2Wave,this.ph2,l))/(1+r.line2)),this.ph+=i,this.ph>=1&&(this.ph-=1),this.ph2+=c,this.ph2>=1&&(this.ph2-=1),e[p]+=u*this.env.next()*this.gain*.5}}},ur={id:"phasedist",name:"Phase distortion",family:"phase distortion",summary:"A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",lesson:"Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",params:Ra,Voice:ts,presets:{"CZ-ish brass":{wave:0,dcw:.2,dcwEnv:.7,dcwTime:.4,line2:.6,detune:9,attack:.04,sustain:.8},"Resonant pluck":{wave:3,dcw:.1,dcwEnv:.9,dcwTime:.25,attack:.001,decay:.8,sustain:.1,release:.15}}};var ja=[g("fold","Fold",0,1,.35,{ends:["sine","folded many times"]}),g("symmetry","Symmetry",-1,1,0,{ends:["lopsided low","lopsided high"]}),g("foldEnv","Fold on strike",0,1,.4,{ends:["steady","bursts open"],group:"motion"}),g("foldTime","Fold settle",.01,4,.3,{curve:"exp",group:"motion"}),g("modRatio","Modulator ratio",.25,8,2,{curve:"exp",group:"source"}),g("modIndex","Modulator depth",0,1,.1,{group:"source"}),g("triangle","Triangle core",0,1,0,{ends:["sine","triangle"],group:"source"}),g("gate","Low-pass gate",0,1,.7,{ends:["loudness only","loudness and brightness"],group:"gate"}),g("gateRes","Gate resonance",0,.9,.2,{group:"gate"}),...ee],mr=(t,e,n)=>Math.sin(Math.PI/2*(t*e+n)),ns=class extends J{constructor(e){super(e),this.ph=0,this.mph=0,this.fe=new ue(e),this.lpg=new Z(e)}setParams(e){super.setParams(e),this.fe.set(e.foldTime*3)}strike(){this.fe.strike(1)}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=a/o,c=i*r.modRatio,h=Math.min(1,2500/a);for(let p=n;p<s;p++){let l=this.env.next(),u=this.fe.next()*this.vel,y=1+(r.fold+r.foldEnv*u+this.press*.5+this.mod*.3)*9*h,d=Math.sin(me*this.mph)*r.modIndex*4,k=Math.sin(me*this.ph+d),T=2/Math.PI*Math.asin(k),x=k+(T-k)*r.triangle,$=mr(x,y,r.symmetry*.5)-mr(0,y,r.symmetry*.5)*.5;(p&15)===0&&this.lpg.set(Math.min(o*.45,80+18e3*(1-r.gate+r.gate*l)**2),r.gateRes),$=this.lpg.run($),this.ph+=i,this.ph>=1&&(this.ph-=1),this.mph+=c,this.mph>=1&&(this.mph-=1),e[p]+=$*l*this.gain*.5}}},gr={id:"wavefold",name:"Wavefolding",family:"waveshaping",summary:"A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",lesson:"Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",params:ja,Voice:ns,presets:{"Bongo ping":{fold:.15,foldEnv:.8,foldTime:.08,gate:1,gateRes:.4,attack:.001,decay:.35,sustain:0,release:.2},"Rubber lead":{fold:.45,symmetry:.3,foldEnv:.3,modRatio:1,modIndex:.15,gate:.4,attack:.01,sustain:.85}}};var br=[{name:"a",f:[730,1090,2440]},{name:"e",f:[530,1840,2480]},{name:"i",f:[270,2290,3010]},{name:"o",f:[570,840,2410]},{name:"u",f:[300,870,2240]}],qa=[1,.5,.25],Ha=[g("vowel","Vowel",0,4,0,{ends:["a","u"]}),g("vowelEnv","Vowel move on strike",-2,2,0,{group:"motion"}),g("vowelTime","Vowel move time",.02,3,.3,{curve:"exp",group:"motion"}),g("shift","Mouth size",.6,1.8,1,{curve:"exp",ends:["large","small"]}),g("width","Resonance",.3,.97,.8,{ends:["broad","sharp"]}),g("buzz","Buzz",0,1,.6,{ends:["soft","pressed"]}),g("breathy","Breath",0,1,.1,{ends:["clear","whispered"]}),g("vibrato","Vibrato",0,1,.25,{group:"expression"}),g("vibRate","Vibrato rate",3,8,5.5,{group:"expression"}),...ee];function _a(t){t=G(t,0,4);let e=Math.min(3,Math.floor(t)),n=t-e;return br[e].f.map((s,r)=>s+(br[e+1].f[r]-s)*n)}var ss=class extends J{constructor(e){super(e),this.o=new He,this.bp=[new Z(e),new Z(e),new Z(e)],this.rng=new pe(13),this.vib=0,this.t=0}strike(){this.t=0}render(e,n,s){let r=this.p,o=this.sr,a=r.vibRate/o;for(let i=n;i<s;i++){if((i&31)===0){let u=r.vowelEnv*Math.exp(-this.t/r.vowelTime),y=_a(r.vowel+r.vowelEnv-u+this.mod*2);for(let d=0;d<3;d++)this.bp[d].set(y[d]*r.shift,r.width)}this.t+=1/o,this.vib+=a,this.vib>=1&&(this.vib-=1);let c=1+Math.sin(2*Math.PI*this.vib)*r.vibrato*.008*Math.min(1,this.t*2),h=Y(this.pitch)*c/o,p=this.o.next(h,r.buzz,.1+.3*(1-r.buzz))*(1-r.breathy)+this.rng.noise()*r.breathy*1.5,l=0;for(let u=0;u<3;u++)this.bp[u].run(p),l+=this.bp[u].bp*qa[u];e[i]+=l*this.env.next()*this.gain*(.6+this.press*.4)}}},vr={id:"formant",name:"Formant",family:"source and filter",summary:"A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",lesson:"Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",params:Ha,Voice:ss,presets:{"Choir oo":{vowel:4,shift:1.1,width:.85,buzz:.3,breathy:.2,vibrato:.35,attack:.25,sustain:.9,release:.6},"Talking bass":{vowel:1,vowelEnv:-1,vowelTime:.15,shift:.8,buzz:.9,attack:.005,decay:.5,sustain:.6,release:.1}}};var Wa=[g("bright","Brightness",0,1,.6,{ends:["nylon","steel"]}),g("t60","Ring",.1,20,3,{curve:"exp",ends:["muted","rings on"]}),g("pick","Pick position",.02,.5,.15,{ends:["by the bridge","mid string"]}),g("hardness","Pluck",0,1,.7,{ends:["finger","hard pick"]}),g("stretch","Stiffness",0,1,.1,{ends:["slack","stiff like a piano wire"]}),g("body","Body",0,1,.3,{ends:["bare string","boxy body"]}),g("bodyHz","Body size",80,800,200,{curve:"exp",ends:["large","small"]}),g("release","Damping on release",.01,2,.15,{curve:"exp",ends:["stops","rings"],group:"shape"}),g("velocity","Velocity",0,1,.7,{ends:["even","touchy"],group:"shape"})],rs=class extends J{constructor(e){super(e),this.d=new Je(Math.ceil(e/20)+8),this.lp=new De,this.ap=[new Mt,new Mt],this.ex=new De,this.rng=new pe(3),this.b1=new Z(e),this.b2=new Z(e),this.level=0,this.burst=null,this.k=0,this.y1=0}setParams(e){this.p=e,this.b1.set(e.bodyHz,.7),this.b2.set(e.bodyHz*4.3,.6)}noteOn(e,n,s=!1){this.note=e,this.vel=n,this.on=!0,!s&&(this.gain=this.velGain(n),this.level=1,this.strike())}noteOff(){this.on=!1}get active(){return this.level>1e-4||this.on}strike(){let e=this.p,n=this.sr,s=Math.max(2,Math.round(n/Y(this.pitch)));this.ex.setHz(400+(e.hardness*(.5+this.vel*.5))**2*12e3,n);let r=new Float32Array(s),o=new Float32Array(s),a=Math.max(1,Math.round(e.pick*s));for(let c=0;c<s;c++)r[c]=this.ex.run(this.rng.noise());for(let c=0;c<s;c++)o[c]=r[c]-(c>=a?r[c-a]:0);let i=0;for(let c of o)i+=c;i/=s;for(let c=0;c<s;c++)o[c]-=i;this.burst=o,this.k=0}render(e,n,s){let r=this.p,o=this.sr,a=Y(this.pitch),i=2*Math.PI*a/o,c=G(.05+r.bright*.94+this.press*.05,.02,.999),h=1-c,p=Math.atan2(h*Math.sin(i),1-h*Math.cos(i))/i,l=-.6*r.stretch,u=(1-l)/(1+l);for(let x of this.ap)x.a=l;let y=G(o/a-p-(r.stretch>0?2*u:0),2,this.d.buf.length-4),d=10**(-3/(r.t60*a)),k=10**(-3/(r.release*a)),T=this.on?d:Math.min(d,k);for(let x=n;x<s;x++){let $=0;this.burst&&this.k<this.burst.length&&($=this.burst[this.k++]);let w=this.d.read(y);w=c*w+h*this.y1,this.y1=w,r.stretch>0&&(w=this.ap[1].run(this.ap[0].run(w))),w*=T,this.d.write(w+$),this.b1.run(w),this.b2.run(w);let S=w+r.body*(this.b1.bp*1.2+this.b2.bp*.6);this.level=this.level*.999+Math.abs(w)*.001,e[x]+=S*this.gain*.8}}},xr={id:"karplus",name:"Karplus-Strong",family:"physical model",summary:"A plucked string: noise round a loop one period long, duller each time round.",lesson:"Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",params:Wa,Voice:rs,presets:{Nylon:{bright:.35,t60:2.5,pick:.2,hardness:.4,body:.5,bodyHz:110},Steel:{bright:.75,t60:5,pick:.1,hardness:.85,body:.25,bodyHz:180},"Koto-ish":{bright:.6,t60:3,pick:.06,hardness:.9,stretch:.3,body:.15},"Muted bass":{bright:.2,t60:.6,pick:.25,hardness:.3,body:.6,bodyHz:90,release:.05}}};var sn=[{name:"string",modes:Array.from({length:24},(t,e)=>e+1)},{name:"bar",modes:[1,2.756,5.404,8.933,13.344,18.64,24.81,31.87,39.81]},{name:"marimba bar",modes:[1,3.99,9.2,10.2,15,21.4,27.2]},{name:"bell",modes:[.5,1,1.19,1.5,2,2.51,2.66,3.01,4,4.24,5.42,6]},{name:"plate",modes:[1,2.5,4,5,6.5,8.5,9,10,12.5,13,16,17]},{name:"drum skin",modes:[1,1.594,2.136,2.296,2.653,2.918,3.156,3.501,3.6,4.06,4.15,4.6]},{name:"glass bowl",modes:[1,2.32,4.25,6.63,9.38,12.5]},{name:"pipe",modes:Array.from({length:12},(t,e)=>2*e+1)}],Ua=[g("material","Material",0,sn.length-1,1,{curve:"int",choices:sn.map(t=>t.name)}),g("spread","Mode spread",.6,1.4,1,{ends:["squeezed","spread"]}),g("bright","Brightness",-12,6,-3,{ends:["dark","bright"]}),g("t60","Ring",.05,15,2,{curve:"exp",ends:["dead","rings on"]}),g("damping","Upper modes fade",0,1,.5,{ends:["together","upper first"]}),g("position","Strike position",.02,.5,.2,{ends:["edge","centre"]}),g("hardness","Mallet",0,1,.6,{ends:["soft felt","hard"]}),g("noise","Strike noise",0,1,.1,{ends:["clean","scraped"]}),g("bow","Held rubbing",0,1,0,{ends:["struck","bowed"]}),g("release","Damping on release",.01,3,.3,{curve:"exp",group:"shape"}),g("velocity","Velocity",0,1,.7,{group:"shape"})],os=class extends J{constructor(e){super(e),this.n=0,this.c1=new Float64Array(24),this.c2=new Float64Array(24),this.amp=new Float64Array(24),this.y1=new Float64Array(24),this.y2=new Float64Array(24),this.rng=new pe(5),this.mallet=0,this.malletLen=1,this.noiseLp=new De,this.level=0}setParams(e){this.p=e}noteOn(e,n,s=!1){this.note=e,this.vel=n,this.on=!0,s||(this.gain=this.velGain(n),this.mallet=0,this.level=1)}noteOff(){this.on=!1}get active(){return this.on||this.level>1e-4}setup(){let e=this.p,n=this.sr,s=Y(this.pitch),r=sn[e.material]??sn[1],o=this.on?1/0:e.release,a=0;for(let c=0;c<r.modes.length&&a<24;c++){let h=1+(r.modes[c]-1)*e.spread,p=s*h;if(p>n*.45||p<20)continue;let l=Math.min(o,e.t60/(1+e.damping*4*Math.log2(Math.max(1,h)))),u=10**(-3/(Math.max(.005,l)*n)),y=2*Math.PI*p/n;this.c1[a]=2*u*Math.cos(y),this.c2[a]=-u*u;let d=Math.abs(Math.sin(Math.PI*(c+1)*e.position));this.amp[a]=10**(e.bright*Math.log2(Math.max(1,h))/20)*(.25+.75*d)*Math.sin(y)*(1-u*u)*40,a++}this.n=a;let i=e.hardness*(.6+.4*this.vel);this.malletLen=Math.max(2,Math.round(n*(.004-.0037*i))),this.noiseLp.setHz(500+i*8e3,n)}render(e,n,s){this.setup();let r=this.p,o=this.n,a=(r.bow+this.press*.6)*(this.on?1:0);for(let i=n;i<s;i++){let c=0;this.mallet<this.malletLen&&(c=.5-.5*Math.cos(2*Math.PI*this.mallet/this.malletLen),this.mallet++,c+=r.noise*this.rng.noise()*c),a>0&&(c+=a*.02*this.noiseLp.run(this.rng.noise()));let h=0;for(let p=0;p<o;p++){let l=this.c1[p]*this.y1[p]+this.c2[p]*this.y2[p]+c*this.amp[p];this.y2[p]=this.y1[p],this.y1[p]=l,h+=l}this.level=this.level*.999+Math.abs(h)*.001,e[i]+=h*this.gain*1.6}}},yr={id:"modal",name:"Modal",family:"physical model",summary:"An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",lesson:"A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",params:Ua,Voice:os,presets:{Marimba:{material:2,bright:-6,t60:1.2,damping:.7,position:.22,hardness:.45},"Church bell":{material:3,bright:-2,t60:9,damping:.4,position:.1,hardness:.9,noise:.05},Tom:{material:5,bright:-8,t60:.6,damping:.6,position:.3,hardness:.5,noise:.4},"Bowed glass":{material:6,bright:-2,t60:6,damping:.2,hardness:.1,bow:.6}}};var Va=[g("mouth","Mouth",0,1,0,{curve:"int",choices:["reed (clarinet)","air jet (flute)"]}),g("breath","Breath",.2,1,.65,{ends:["soft","forced"]}),g("velBreath","Velocity to breath",0,1,.4,{ends:["even","harder blows harder"]}),g("noise","Air noise",0,1,.15,{ends:["pure","airy"]}),g("stiffness","Reed or jet stiffness",0,1,.5,{ends:["loose","stiff"]}),g("aperture","Reed opening or jet length",0,1,.5,{ends:["closed","open"]}),g("loss","Bore brightness",0,1,.5,{ends:["dark wood","bright metal"]}),g("vibrato","Vibrato",0,1,.1,{group:"expression"}),g("vibRate","Vibrato rate",3,8,5.2,{group:"expression"}),...ee],as=class extends J{constructor(e){super(e),this.bore=new Je(Math.ceil(e/20)+8),this.jet=new Je(Math.ceil(e/20)+8),this.lp=new De,this.dc=0,this.dcx=0,this.rng=new pe(9),this.vib=0,this.out1=0,this.hp=0}strike(){this.bore.clear(),this.jet.clear(),this.lp.y=0}render(e,n,s){let r=this.p,o=this.sr,a=r.mouth>=1;this.lp.setHz(1500+r.loss**2*9e3,o);let i=2*Math.PI*Y(this.pitch)/o,c=1-this.lp.c,h=Math.atan2(c*Math.sin(i),1-c*Math.cos(i))/i,p=G(r.breath*(1-r.velBreath+r.velBreath*(.5+this.vel))+this.press*.3,0,1.4),l=r.vibRate/o;for(let u=n;u<s;u++){this.vib+=l,this.vib>=1&&(this.vib-=1);let y=Math.sin(2*Math.PI*this.vib)*(r.vibrato*.006+this.mod*.01),d=Y(this.pitch)*(1+y),k=this.env.next(),x=p*k*(1+r.noise*.25*this.rng.noise()),$;if(a){let S=G(o/(d*2/3)-h+1.2,4,this.bore.buf.length-4),z=-this.lp.run(this.bore.read(S)),P=z-this.dcx+.995*this.dc;this.dcx=z,this.dc=P,z=P;let V=x-.5*z;this.jet.write(V),V=this.jet.read(G(S*(.2+r.aperture*.3),2,this.jet.buf.length-4));let K=1+r.stiffness,H=V*K;H=G(H*(H*H-1),-1,1),this.bore.write(H+.5*z),$=this.bore.read(S)}else{let S=G(o/d/2-h,2,this.bore.buf.length-4),P=-.95*this.lp.run(this.bore.read(S))-x*.7,V=-.2-r.stiffness*.4,K=.55+r.aperture*.3,H=G(K+V*P,-1,1);this.bore.write(x*.7+P*H),$=this.bore.read(S)}let w=$-this.out1*.6;this.out1=$,e[u]+=w*this.gain*(a?.6:2.4)}}},wr={id:"waveguide",name:"Waveguide wind",family:"physical model",summary:"A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",lesson:"A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",params:Va,Voice:as,presets:{Clarinet:{mouth:0,breath:.6,stiffness:.5,aperture:.5,loss:.4,noise:.08,attack:.03,sustain:.95,release:.06},Flute:{mouth:1,breath:.75,noise:.35,stiffness:.3,aperture:.45,loss:.55,vibrato:.3,attack:.06,sustain:.95,release:.08}}};var rn=null;function Ga(){if(rn)return rn;let t=44100,e=t*2,n=new Float32Array(e),s=Y(60);for(let o=1;o<=24;o++){let a=(o%2?1:.5)/o,i=2.5/o**.6,c=1+4e-4*o*o;for(let h=0;h<e;h++)n[h]+=a*Math.sin(me*s*o*c*h/t)*Math.exp(-6.9*h/(i*t))}let r=0;for(let o of n)r=Math.max(r,Math.abs(o));for(let o=0;o<e;o++)n[o]/=r;return rn={data:n,sampleRate:t,root:60,lo:0,hi:127,velLo:0,velHi:127,name:"made here"},rn}function kr(t,e,n){let s=t?.length?t:[Ga()],r=Math.round(n*127),o=s.filter(i=>e>=(i.lo??0)&&e<=(i.hi??127)&&r>=(i.velLo??0)&&r<=(i.velHi??127));return(o.length?o:s).reduce((i,c)=>Math.abs(c.root-e)<Math.abs(i.root-e)?c:i)}var Mr=(t,e)=>{let n=Math.floor(e),s=e-n;return n+1<t.length?t[n]+(t[n+1]-t[n])*s:n<t.length?t[n]:0},Ka=[g("start","Start later",0,.5,0,{ends:["from the attack","skip the attack"]}),g("tune","Tune",-100,100,0,{ends:["flat","sharp"]}),g("loop","Loop",0,1,0,{curve:"int",choices:["play through","loop the middle"]}),g("loopAt","Loop start",.05,.95,.4,{group:"loop"}),g("loopLen","Loop length",.01,.5,.15,{curve:"exp",group:"loop"}),g("cutoff","Cutoff",80,2e4,2e4,{curve:"exp",ends:["dark","as recorded"],group:"filter"}),g("velCutoff","Velocity to brightness",0,1,.3,{group:"filter"}),g("resonance","Resonance",0,.9,0,{group:"filter"}),...ee],is=class extends J{constructor(e){super(e),this.f=new Z(e),this.samples=[],this.zone=null,this.pos=0}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=kr(this.samples,this.note,this.vel),this.pos=this.p.start*this.zone.data.length}render(e,n,s){let r=this.p,o=this.zone??(this.strike(),this.zone),a=o.data,i=o.sampleRate/this.sr*2**((this.pitch-o.root)/12+r.tune/1200),c=Math.floor(o.loopStart??r.loopAt*a.length),h=Math.min(a.length-2,Math.floor(o.loopEnd??c+r.loopLen*a.length));this.f.set(r.cutoff*(1-r.velCutoff+r.velCutoff*this.vel)*(1+this.press),r.resonance);for(let p=n;p<s;p++){r.loop&&this.pos>=h&&h>c+8&&(this.pos-=h-c);let l=Mr(a,this.pos);this.pos+=i,e[p]+=(r.cutoff>=19999?l:this.f.run(l))*this.env.next()*this.gain*.6}}},Sr={id:"pcm",name:"PCM",family:"sample playback",needsSamples:!0,summary:"A recording played back at the note's pitch, looped or not, through a filter and an envelope.",lesson:"A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",params:Ka,Voice:is,presets:{"As recorded":{},"Looped and soft":{start:.1,loop:1,loopAt:.3,loopLen:.2,cutoff:3e3,attack:.2,sustain:.9,release:.8}}},Ya=[g("position","Where in the sound",0,1,.3,{ends:["the attack","the end"]}),g("scan","Travel",-1,1,.05,{ends:["backward","forward"],group:"motion"}),g("spread","Scatter",0,.5,.05,{ends:["one place","everywhere"],group:"motion"}),g("size","Grain size",.005,.4,.08,{curve:"exp",ends:["clicks","smears"]}),g("density","Grains a second",2,200,40,{curve:"exp",ends:["sparse","dense"]}),g("pitchJitter","Pitch scatter",0,100,5,{ends:["in tune","a cloud"]}),g("window","Grain edge",0,1,.2,{ends:["soft","hard"]}),g("cutoff","Cutoff",80,2e4,12e3,{curve:"exp",group:"filter"}),...ee],ls=class extends J{constructor(e){super(e),this.samples=[],this.grains=[],this.acc=0,this.rng=new pe(17),this.f=new Z(e),this.t=0,this.zone=null}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=kr(this.samples,this.note,this.vel),this.t=0,this.grains=[],this.acc=1}render(e,n,s){let r=this.p,o=this.sr,a=this.zone??(this.strike(),this.zone),i=a.data,c=a.sampleRate/o*2**((this.pitch-a.root)/12),h=Math.max(8,Math.round(r.size*o)),p=r.density*(1+this.press)/o;this.f.set(r.cutoff,.1);for(let l=n;l<s;l++){if(this.t+=1/o,this.acc+=p,this.acc>=1&&this.grains.length<64){this.acc-=1;let d=r.position+r.scan*this.t*.1+r.spread*this.rng.noise()+this.mod*.3;d=(d%1+1)%1;let k=r.pitchJitter*this.rng.noise();this.grains.push({pos:d*(i.length-h*2*c),inc:c*2**(k/1200),age:0,len:h})}let u=0;for(let d=this.grains.length-1;d>=0;d--){let k=this.grains[d],T=k.age/k.len,x=r.window*.45+.05,$=T<x?.5-.5*Math.cos(Math.PI*T/x):T>1-x?.5-.5*Math.cos(Math.PI*(1-T)/x):1;u+=Mr(i,k.pos)*$,k.pos+=k.inc,k.age++,k.age>=k.len&&this.grains.splice(d,1)}let y=1/Math.sqrt(Math.max(1,r.density*r.size));e[l]+=this.f.run(u*y)*this.env.next()*this.gain*1.8}}},Ar={id:"granular",name:"Granular",family:"granular",needsSamples:!0,summary:"Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",lesson:"Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",params:Ya,Voice:ls,presets:{"Frozen moment":{position:.25,scan:0,spread:.01,size:.12,density:60,attack:.3,sustain:.9,release:1},Cloud:{position:.5,scan:.3,spread:.3,size:.04,density:120,pitchJitter:40,attack:.5,sustain:.9,release:2}}};var Qe={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},hs={Clearwater:{...Qe},"Velvet Current":{...Qe,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...Qe,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...Qe,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...Qe,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...Qe,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Tr={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function Ja(t){return 440*2**((t-69)/12)}var Ie=t=>Math.max(0,Math.min(1,t)),on=new Float32Array(4097);for(let t=0;t<=4096;t++)on[t]=Math.sin(t*Math.PI/2048);function Ce(t){t=(t-Math.floor(t))*4096;let e=t|0;return on[e]+(t-e)*(on[e+1]-on[e])}function cs(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var ds=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},an=class{rate;p={...Qe};voices;channels=Array.from({length:16},(e,n)=>cs(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>Ja(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new ds),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,s=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=s,this.panic();for(let r=0;r<16;r++)this.channels[r]=cs(this.zone(r)===r?2:s)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let s=this.frequency(n.ch,n.n);s&&n.baseHz&&(n.target*=s/n.baseHz),s&&(n.baseHz=s)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,s,r,o=1){if(!this.frequency(e,n))return;let i;if(this.legato&&this.zone(e)!==e)for(let h of this.voices)h.live&&h.ch===e&&h.n!==n&&(h.down||!h.pedal&&this.frame-h.off<.032*this.rate&&h.gate>.3)&&(!i||h.start>i.start)&&(i=h);if(i){i.n=n,i.down=!0,i.off=-1,i.start=this.frame,i.pedal=!1,i.poly=-1,i.vel=s,i.glide=!0;return}let c=1/0;for(let h of this.voices){if(!h.live){i=h;break}let p=(h.down?4:h.pedal?2:0)+h.gate*(.1+h.e)*(.1+h.vel);p<c&&(c=p,i=h)}i&&(i.live&&(this.steal+=i.last),i.live=i.down=!0,i.pedal=i.glide=!1,i.ch=e,i.n=n,i.vel=s,i.poly=-1,i.start=this.frame,i.off=-1,i.a=i.m=i.h=i.b=i.attack=i.last=0,i.gate=i.e=i.t=i.hit=1,i.pan=r===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,r)),i.level=o,this.targets(i),i.hz=i.target)}targets(e){let n=this.channels[e.ch],s=this.zone(e.ch),r=this.channels[s],o=n!==r,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(o?r.bend*r.range:0))/12)));let i=n.y+(o?r.y:0),c=Ie((e.poly>=0?e.poly:n.z)+(o?r.z:0)),h=n.vol*n.exp*(o?r.vol*r.exp:1);e.attack||(e.y=i,e.z=c,e.v=h,e.gain=e.vel),e.toY=i,e.toZ=c,e.toV=h}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,s){let r=e[0],o=r&15,a=r>>4,i=e[1]&127,c=e[2]&127,h=this.channels[o];if(a===9&&c)return this.on(o,i,c/127,n,s);if(a===8||a===9){let p;for(let l of this.voices)l.live&&l.down&&l.ch===o&&l.n===i&&(!p||p.start>l.start)&&(p=l);p&&this.off(p,a===8?c/127:.5)}else if(a===14)h.bend=((c<<7)+i-8192)/8192;else if(a===13)h.z=i/127;else if(a===10)for(let p of this.voices)p.live&&p.down&&p.n===i&&p.ch===o&&(p.poly=c/127);else if(a===11){if(i===74&&(h.y=(c-64)/64),i===2&&(this.breath=c/127),i===7&&(h.vol=c/127),i===11&&(h.exp=c/127),i===101&&(h.msb=c),i===100&&(h.lsb=c),(i===98||i===99)&&(h.msb=127),h.msb===0&&h.lsb===0&&(i===6&&(h.range=c),i===38&&(h.range=Math.floor(h.range)+c/100)),i===6&&!h.msb&&h.lsb===6&&c<=15){let p=l=>c===0?l:Math.max(0,Math.min(l,14-c));o===0&&this.zones(c,p(this.upper)),o===15&&this.zones(p(this.lower),c)}if(i===121&&(this.channels[o]=cs(h.range),this.breath=-1),i===64&&(h.damper=c>=64),i===64||i===121||i===120||i===123)for(let p of this.voices)!p.live||o!==p.ch&&o!==this.zone(p.ch)||(i===120&&(p.live=p.down=p.pedal=!1),i===123&&p.down&&this.off(p,.5),p.pedal&&!this.channels[p.ch].damper&&!this.channels[this.zone(p.ch)].damper&&(p.pedal=!1))}}render(e,n,s=0,r=e.length){let o=this.rate,a=this.p,i=this.sm;e.fill(0,s,r),n.fill(0,s,r);let c=Math.max(0,this.breath),h=this.air,p=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let d of this.voices){if(!d.live)continue;let k=d.toY,T=d.toZ,x=d.toV;d.down&&(this.targets(d),k=d.toY,T=d.toZ,x=d.toV);let $=2**((d.n-60)/57)/o,w=Math.exp(-3*$/a.decay),S=Math.exp(-3*$/a.ring),z=Math.exp(-$/.033),P=Math.exp(-6*(.57+d.lift)/(o*a.release)),V=d.glide?p:i,K=h,H=this.breathActive;for(let ie=s;ie<r;ie++){d.hz+=(d.target-d.hz)*V,d.y+=(k-d.y)*i,d.z+=(T-d.z)*i,d.v+=(x-d.v)*i,d.gain+=(d.vel-d.gain)*i,K+=(c-K)*i,H+=((this.breath<0?0:1)-H)*i;let D=d.hz/o,te=d.z*a.press,be=d.y*a.slide,W=K*a.breath,ve=Ie(.78*te+.76*W),fe=1-a.velocity*(1-d.gain),le=Ie(.47+.55*be+.29*ve),E=Ie((.46/D-1.3)/(a.ratio+1)),q=a.body*(.2+.66*le+.7*fe*(d.t+.48*d.hit)+.35*ve)*Ie((.47/D-1)/5),M=Ce(d.a+.159155*q*Ce(d.m)),I=Ie(.21+.78*le+.19*ve)*a.bell,O=E*I*(.25+(1.02*fe+1.03*fe*fe)*d.t+.59*fe*d.hit+1.15*Math.max(0,be)+.86*ve),B=Ce(d.a+.159155*O*Ce(d.h)),he=Ie((.46/D-2)/5)*a.strike*d.hit*fe*(.33*Ce(d.b)+.18*Ce(2*d.a)),qe=M*.56+B*.44+(.05+.19*le)*a.body*Ce(2*d.a)*Ie(.46/D-2),ke=Ie(a.sustain+.56*ve+.14*Math.max(be,0)),Me=d.e+(1-d.e)*ke;d.attack+=(1-d.attack)*this.fast,!d.down&&!d.pedal?d.gate*=P:d.gate+=(1-d.gate)*i;let it=.168*a.trim*d.level*Math.sqrt(fe)*(.33+.67*fe)*d.attack*d.gate*d.v,qn=(1+.54*te)*(1+a.breath*(1.36*K-.86*H)),lt=(qe*Me+he)*it*qn*Ie(.48/D-1);if(d.last=lt,e[ie]+=lt*(1-d.pan),n[ie]+=lt*(1+d.pan),d.a+=D,d.a-=Math.floor(d.a),d.m+=D*2,d.m-=Math.floor(d.m),d.h+=D*(a.ratio+a.stretch*.071)+.47*a.stretch/o,d.h-=Math.floor(d.h),d.b+=D*(3.003+3.78*a.stretch),d.b-=Math.floor(d.b),d.e*=w,d.t*=S,d.hit*=z,d.gate<1e-4){d.live=!1;break}}Math.abs(d.target-d.hz)<.01&&(d.glide=!1)}let l=this.dl,u=this.dr,y=l.length;for(let d=s;d<r;d++){this.air+=(c-this.air)*i,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*i;let k=e[d]+this.steal,T=n[d]+this.steal;this.steal*=.94;let x=this.w,$=this.phase,w=x+y-o*(.012+.0024*Ce($)),S=x+y-o*(.015+.0027*Ce($+.31)),z=w|0,P=S|0,V=l[z%y]*(1-w+z)+l[(z+1)%y]*(w-z),K=u[P%y]*(1-S+P)+u[(P+1)%y]*(S-P);this.wetL+=.31*(u[(x+y-this.tap1)%y]-this.wetL),this.wetR+=.31*(l[(x+y-this.tap2)%y]-this.wetR),l[x]=k+.56*this.wetL,u[x]=T+.51*this.wetR;let H=a.tremolo*Ce($*11);k=(k+a.shimmer*.57*V+a.space*.77*this.wetL)*(1+.44*H)*this.volume,T=(T+a.shimmer*.57*K+a.space*.77*this.wetR)*(1-.44*H)*this.volume,e[d]=k/Math.sqrt(1+k*k),n[d]=T/Math.sqrt(1+T*T),this.w=(x+1)%y,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=r-s}};At();ct();At();ct();function gs(t,e){let n=t.zones;if(e<=n[0].pitch)return[[n[0],1]];if(e>=n[n.length-1].pitch)return[[n[n.length-1],1]];let s=0;for(;n[s+1].pitch<e;)s++;let r=(e-n[s].pitch)/(n[s+1].pitch-n[s].pitch);return[[n[s],1-r],[n[s+1],r]]}At();ct();function $r(t,e,n=null){let s=Float64Array.from(e);return n&&n.push(s),t.layers.forEach((r,o)=>{let a=new Float64Array(r.nOut);for(let i=0;i<r.nOut;i++){let c=r.b[i],h=i*r.nIn;for(let p=0;p<r.nIn;p++)c+=r.w[h+p]*s[p];a[i]=o<t.layers.length-1?Math.tanh(c):c}s=a,n&&n.push(s)}),s}function Er(t){return{sizes:t.sizes,layers:t.layers.map((e,n)=>({nIn:t.sizes[n],nOut:t.sizes[n+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}At();ct();var o1=Xe+ye.length,Ir=30;function ti({pitch:t,velocity:e=90,t:n=.3,loudness:s=0,slurred:r=!1}){return[(t-60)/24,(e-64)/64,Math.log2(Math.max(0,n)+.01)/6,Math.max(-60,Math.min(6,s))/30,r?1:0]}var Cr=new WeakMap;function zr(t,e){let n=Cr.get(t);n||(n=Er(t.net),Cr.set(t,n));let s=$r(n,ti(e)),r=new Float64Array(Xe),o=new Float64Array(ye.length);for(let a=0;a<Xe;a++)r[a]=s[a]*Ir;for(let a=0;a<ye.length;a++)o[a]=s[Xe+a]*Ir;return{harm:r,noise:o}}var Lr=64,ze=40,Or=t=>Math.exp(t*.11512925464970229),Pr=t=>440*Math.pow(2,(t-69)/12);var vs=class{constructor(e,n){this.g=Math.tan(Math.PI*Math.min(n,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let n=this.a1*(this.s1+this.g*(e-this.s2)),s=this.s2+this.g*n;return this.s1=2*n-this.s1,this.s2=2*s-this.s2,n*this.k*2}},ln=class{constructor(e,n){this.sr=e,this.active=!1,this.rand=ms(n),this.re=new Float64Array(ze),this.im=new Float64Array(ze),this.amp=new Float64Array(ze),this.target=new Float64Array(ze),this.bands=ye.map(s=>new vs(e,s)),this.bandAmp=new Float64Array(ye.length),this.bandTarget=new Float64Array(ye.length),this.harmDb=new Float64Array(ze)}},cn=class{constructor(e,{voices:n=8,study:s=null}={}){this.sr=e,this.voices=Array.from({length:n},(a,i)=>new ln(e,101+i)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let r=new ln(e,7),o=Math.round(e*.5);this.bandNorm=r.bands.map((a,i)=>{if(ye[i]>e*.45)return 0;let c=0;for(let h=0;h<o;h++){let p=a.tick(r.rand()*2-1);h>2e3&&(c+=p*p)}return 1/Math.sqrt(c/(o-2e3))}),s&&this.load(s)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,n){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,n)))}midi(e){let n=e[0]&240,s=e[1]??0,r=e[2]??0;n===144&&r>0?this.noteOn(s,r):n===128||n===144&&r===0?this.noteOff(s):n===176?s===1?this.mod=r/127:s===2||s===11?this.expression=r/127:s===74?this.controls.brightness=(r-64)/63:s===68?this.legato=r>=64:(s===120||s===123)&&this.allOff(s===120):n===224&&(this.bend=((r<<7|s)-8192)/8192*2)}noteOn(e,n=100){if(!this.study)return;let s=this.study;if(this.legato&&this.held.length){let o=this.voices.find(a=>a.active&&!a.released&&a.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let r=this.voices.find(o=>!o.active)??this.voices.reduce((o,a)=>o.level<a.level?o:a);r.active=!0,r.released=!1,r.note=e,r.pitch=e,r.from=e,r.glideT=1e9,r.vel=n,r.t=0,r.relT=0,r.relLevel=1,r.level=0,r.blip=1e9,r.vibPhase=0,r.slurred=!1,r.env=0,r.scoop=s.scoop?.cents??0;for(let o=0;o<ze;o++)r.re[o]=1,r.im[o]=0,r.amp[o]=0;r.bandAmp.fill(0);for(let o of r.bands)o.s1=0,o.s2=0}noteOff(e){let n=this.held.lastIndexOf(e);if(n>=0&&this.held.splice(n,1),this.legato&&this.held.length){let s=this.voices.find(r=>r.active&&!r.released&&r.note===e);if(s){s.note=this.held[this.held.length-1],s.from=s.pitch,s.glideT=0;return}}for(let s of this.voices)s.active&&!s.released&&s.note===e&&(s.released=!0,s.relT=0,s.relLevel=s.env??1)}allOff(e=!1){this.held=[];for(let n of this.voices)e?n.active=!1:n.active&&(n.released=!0,n.relT=0,n.relLevel=n.env??1)}render(e,n=0,s=e.length){for(let r=n;r<s;r+=Lr){let o=Math.min(s,r+Lr),a=o-r;for(let i of this.voices)i.active&&this.block(i,e,r,a)}}block(e,n,s,r){let o=this.study,a=this.controls,i=this.sr,c=r/i;if(e.glideT<1e8){e.glideT+=c;let M=Math.max(.005,o.glide||.06),I=1-Math.exp(-e.glideT/(M/3));e.pitch=e.from+(e.note-e.from)*I,I>.999&&(e.glideT=1e9)}else e.pitch=e.note;let h=Math.max(.005,o.scoop?.seconds||.03),p=e.scoop*Math.exp(-e.t/(h/3)),l=o.vibrato||{rate:0,depth:0,delay:0},u=(l.depth||(this.mod>0?20:0))*Math.max(0,1+a.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-l.delay)/.3));e.vibPhase+=2*Math.PI*(l.rate||5.5)*c;let y=p+u*Math.sin(e.vibPhase)+this.bend*100,d=Pr(e.pitch+y/100),k=gs(o,e.pitch),T=k[0][0],x=k.reduce((M,[I,O])=>M+I.velocity*O,0),$=k.reduce((M,[I,O])=>M+I.levelDb*O,0),w=M=>k.reduce((I,[O,B])=>I+O.envelope[M]*B,0),S=e.vel-x,z=Math.max(.002,w("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*S)*Math.pow(4,a.attack)),P=Math.max(.01,w("release")*Math.pow(4,a.release)),V=T.kind==="struck",K;if(e.t<z){let M=e.t/z;K=1-(1-M)*(1-M)}else if(V)K=1;else{let M=w("sustain"),I=Math.max(.005,w("decay"));K=M+(1-M)*Math.exp(-(e.t-z)/I)}let H=!!(o.shape&&this.useShape);V&&!e.released&&(H||!T.harmDecay)&&(K*=Math.exp(-Math.max(0,e.t-z)/Math.max(.05,w("decay")))),e.env=K;let ie=K;e.released&&(ie=e.relLevel*Math.exp(-e.relT/P),e.relT+=c);let D=Math.max(.001,this.expression),te=(o.dynamics?.dbPerVelocity??.3)*S+20*Math.log10(D),be=(H?0:(o.brightness?.perDb||0)*te)+a.brightness*6,W=H?zr(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,ie*D)),slurred:e.slurred}):null,ve=Math.exp(-e.t/Math.max(.015,z)),fe=Math.max(0,(o.inharmonicity||0)+a.stretch*(a.stretch>0?.002:0)+(a.stretch<0?a.stretch*(o.inharmonicity||0):0)),le=$+te+20*Math.log10(Math.max(1e-6,ie))+20*Math.log10(this.gain),E=i*.47,q=0;for(let M=1;M<=ze;M++){let I=M*d*Math.sqrt(1+fe*M*M);if(I>=E)break;q=M;let O=0;if(W)O=M<=W.harm.length?W.harm[M-1]:W.harm[W.harm.length-1]-12*Math.log2(M/W.harm.length);else for(let[L,he]of k){let qe=I/Pr(L.pitch),ke=Math.min(1,Math.abs(e.pitch-L.pitch)/12),Me=M+(qe-M)*ke;O+=he*(bs(L.harm,Me)+bs(L.attackDelta,Me,!0)*ve+(V&&L.harmDecay?bs(L.harmDecay,Me,!0)*Math.max(0,e.t-z):0))}O+=be*Math.log2(M),e.target[M-1]=O>-100?Or(O+le):0;let B=2*Math.PI*I/i;e.c=e.c||new Float64Array(ze),e.s=e.s||new Float64Array(ze),e.c[M-1]=Math.cos(B),e.s[M-1]=Math.sin(B)}for(let M=0;M<ye.length;M++){let I=0;if(W)I=W.noise[M];else for(let[O,B]of k)I+=B*(O.noise[M]+(O.noiseAttack[M]-O.noise[M])*ve);e.blip<.15&&(I+=6*(1-e.blip/.15)),I+=a.breath*18,e.bandTarget[M]=I>-100&&this.bandNorm[M]?Or(I+le)*this.bandNorm[M]:0}e.blip<1e8&&(e.blip+=c);for(let M=0;M<r;M++){let I=0,O=(M+1)/r;for(let L=0;L<q;L++){let he=e.re[L],qe=e.im[L],ke=e.c[L],Me=e.s[L];e.re[L]=he*ke-qe*Me,e.im[L]=he*Me+qe*ke,I+=(e.amp[L]+(e.target[L]-e.amp[L])*O)*e.im[L]}let B=e.rand()*2-1;for(let L=0;L<ye.length;L++){let he=e.bandAmp[L]+(e.bandTarget[L]-e.bandAmp[L])*O;he>0&&(I+=he*e.bands[L].tick(B))}n[s+M]+=I}for(let M=0;M<ze;M++){e.amp[M]=M<q?e.target[M]:0;let I=Math.hypot(e.re[M],e.im[M])||1;e.re[M]/=I,e.im[M]/=I}for(let M=0;M<ye.length;M++)e.bandAmp[M]=e.bandTarget[M];e.t+=c,e.level=le,(e.released&&(le<-90||e.relT>P*12)||V&&e.t-c>z&&le<-95)&&(e.active=!1)}};function bs(t,e,n=!1){if(!t)return 0;let s=t.length;if(n){let h=Math.max(1,Math.min(s,e)),p=Math.floor(h)-1,l=h-Math.floor(h);return(t[p]??0)+((t[Math.min(s-1,p+1)]??0)-(t[p]??0))*l}if(e<=1)return t[0]??-120;let r=s;for(;r>1&&!(t[r-1]>-110);)r--;if(e>=r)return(t[r-1]??-120)-12*Math.log2(e/r);let o=Math.floor(e)-1,a=e-Math.floor(e),i=t[o],c=t[o+1];return i>-110?c>-110?i+(c-i)*a:a<.5?i:-120:a>.5?c:-120}var ni={body:["Body","thin","full"],bell:["Bell","mellow","glassy"],ratio:["Tine ratio","low tine","high tine"],stretch:["Stretch","true","stretched"],strike:["Strike","soft","hammered"],decay:["Decay","short","long"],ring:["Tine ring","short","long"],release:["Release","stops","lingers"],shimmer:["Shimmer","dry","chorused"],space:["Space","close","roomy"],tremolo:["Tremolo","still","rocking"],sustain:["Sustain","decays","holds"],slide:["Slide response","",""],press:["Press response","",""],breath:["Breath response","",""],velocity:["Velocity","even","touchy"],trim:["Level","quiet","loud"]},si=new Set(["decay","ring","release"]),ri=Object.entries(Tr).map(([t,[e,n]])=>{let[s,r,o]=ni[t]??[t,"",""];return g(t,s,e,n,hs.Clearwater[t],{curve:si.has(t)?"exp":"lin",ends:r?[r,o]:null,group:["slide","press","breath","velocity"].includes(t)?"response":"sound"})}),xs=class{constructor(e){this.sr=e,this.c=new an(e,3),this.l=new Float32Array(128),this.r=new Float32Array(128),this.n=-1,this.on=!1;for(let[n,s]of[[101,0],[100,0],[6,48],[38,0],[101,127],[100,127]])this.c.midi([176,n,s])}setParams(e){this.p=e,this.c.p={...e}}noteOn(e,n,s=!1){this.n>=0&&!s&&this.c.midi([128,this.n,64]),this.c.legato=s,this.n=Math.round(e),this.on=!0,this.c.midi([144,this.n,Math.max(1,Math.round(n*127))])}noteOff(){this.n>=0&&this.c.midi([128,this.n,64]),this.on=!1}setExpr(e,n){if(e==="press")this.c.midi([208,Math.round(n*127),0]);else if(e==="mod")this.c.midi([176,74,Math.round(64+n*63)]);else if(e==="bend"){let s=Math.max(0,Math.min(16383,Math.round(8192+n/48*8192)));this.c.midi([224,s&127,s>>7&127])}}get active(){return this.on||this.c.voices.some(e=>e.live)}render(e,n,s){for(let r=n;r<s;r+=128){let o=Math.min(128,s-r);this.c.render(this.l,this.r,0,o);for(let a=0;a<o;a++)e[r+a]+=(this.l[a]+this.r[a])*1.2}}},Fr={id:"clair",name:"Clair",family:"frequency modulation",summary:"The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",lesson:"An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",params:ri,Voice:xs,presets:Object.fromEntries(Object.entries(hs).map(([t,e])=>[t,{...e}]))},dt=(t,e,n)=>g(t,e,-1,1,0,{ends:n}),oi=[dt("brightness","Brightness",["darker","brighter"]),dt("breath","Breath",["less noise","more noise"]),dt("attack","Attack",["shorter","longer"]),dt("release","Release",["shorter","longer"]),dt("vibrato","Vibrato",["none","twice as deep"]),dt("stretch","Stretch",["as heard","bell-like"])],ys=class{constructor(e){this.sr=e,this.s=new cn(e,{voices:1}),this.n=-1,this.on=!1}setAssets(e){e?.study&&this.s.load(e.study)}setParams(e){this.p=e;for(let n of Object.keys(this.s.controls))this.s.setControl(n,e[n]??0)}noteOn(e,n,s=!1){this.s.study&&(this.n>=0&&!s&&this.s.midi([128,this.n,0]),this.s.legato=s,this.n=Math.round(e),this.on=!0,this.s.midi([144,this.n,Math.max(1,Math.round(n*127))]))}noteOff(){this.n>=0&&this.s.study&&this.s.midi([128,this.n,0]),this.on=!1}setExpr(e,n){e==="press"?this.s.midi([176,2,Math.round((.7+.3*n)*127)]):e==="mod"&&this.s.midi([176,1,Math.round(n*127)])}get active(){return this.on||this.s.voices.some(e=>e.active)}render(e,n,s){this.s.study&&this.s.render(e,n,s)}},Nr={id:"study",name:"Fieldwork study",family:"additive (learned)",needsStudy:!0,summary:"A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",lesson:"A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",params:oi,Voice:ys,presets:{"As learned":{}}};var Ze=[ar,ir,lr,cr,hr,pr,ur,gr,vr,xr,yr,wr,Sr,Ar,Fr,Nr],Br=Object.fromEntries(Ze.map(t=>[t.id,t]));function Q(t){let e=Br[t];if(!e)throw new Error(`No engine called "${t}". Engines: ${Ze.map(n=>n.id).join(", ")}`);return e}var ai=Ze.filter(t=>!t.needsSamples&&!t.needsStudy);var ii=["poly","mono","legato"],li=["cc2","cc11","pressure","off"],ci=Object.freeze({voices:10,mode:"poly",glide:0,glideAlways:!1,pressTone:1,timbreTone:1,modWheel:1,breathLevel:.8,breathTone:.7}),di=Object.freeze({mpe:!0,bend:2,memberBend:48,breath:"cc2"}),hi=Object.freeze({subtractive:{voices:12},fm:{voices:12},additive:{voices:6},wavetable:{voices:10},wavesequence:{voices:8},vector:{voices:8},phasedist:{voices:12},wavefold:{voices:10},formant:{voices:8},karplus:{voices:12,breathLevel:.3},modal:{voices:10,breathLevel:.3},waveguide:{voices:4,breathLevel:1,breathTone:1},pcm:{voices:12},granular:{voices:6},clair:{voices:10},study:{voices:8}}),Dr=Object.freeze({"subtractive/Round bass":{mode:"legato",glide:.04,breathLevel:.6},"subtractive/Hollow lead":{mode:"legato",glide:.08,breathLevel:1,breathTone:.9},"subtractive/Soft brass":{breathLevel:1,breathTone:.9},"fm/FM bass":{mode:"legato",glide:.03,breathLevel:.6},"fm/Bell":{voices:16,breathLevel:.2},"fm/Struck tine":{voices:16,breathLevel:.2},"additive/Choir ah":{breathLevel:1},"vector/Breathing reed":{mode:"legato",glide:.03,breathLevel:1,breathTone:.9},"phasedist/CZ-ish brass":{breathLevel:1,breathTone:.9},"phasedist/Resonant pluck":{voices:14,breathLevel:.3},"wavefold/Rubber lead":{mode:"legato",glide:.06,breathLevel:1},"wavefold/Bongo ping":{voices:14,breathLevel:.2},"formant/Choir oo":{breathLevel:1},"formant/Talking bass":{mode:"legato",glide:.04,breathLevel:.8},"karplus/Muted bass":{mode:"mono",voices:1},"modal/Bowed glass":{voices:6,breathLevel:1,breathTone:1},"modal/Church bell":{voices:8,breathLevel:.1},"waveguide/Clarinet":{mode:"legato",glide:.02},"waveguide/Flute":{mode:"legato",glide:.025}}),Tt=(t,e,n)=>t<e?e:t>n?n:t,$t=(t,e)=>typeof t=="number"&&Number.isFinite(t)?t:e;function et(t={},e=ci){let n={...e};if(!t||typeof t!="object")return n;n.voices=Math.round(Tt($t(t.voices,n.voices),1,16)),n.mode=ii.includes(t.mode)?t.mode:n.mode,n.glide=Tt($t(t.glide,n.glide),0,2),n.glideAlways=typeof t.glideAlways=="boolean"?t.glideAlways:n.glideAlways;for(let s of["pressTone","timbreTone","modWheel","breathLevel","breathTone"])n[s]=Tt($t(t[s],n[s]),0,1);return n}function dn(t={},e=di){let n={...e};return!t||typeof t!="object"||(n.mpe=typeof t.mpe=="boolean"?t.mpe:n.mpe,n.bend=Tt($t(t.bend,n.bend),0,96),n.memberBend=Tt($t(t.memberBend,n.memberBend),0,96),n.breath=li.includes(t.breath)?t.breath:n.breath),n}function Et(t){let e=t?.engine??"",n=String(t?.name??""),s=n.includes(": ")?n.slice(n.indexOf(": ")+2):n,r=et(hi[e]??{}),o=Dr[`${e}/${s}`]??Dr[`${e}/${n}`];return o&&(r=et(o,r)),t?.play&&(r=et(t.play,r)),r}var hn="menagerie-preset",jr=1,pi=new Set(["CC0-1.0","PDM-1.0","public-domain"]),fi=()=>globalThis.crypto?.randomUUID?.()??`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;function xe(t){let e=Q(t.engine),n=(t.sources??[]).map(r=>({...r,route:r.route??(pi.has(r.licence)&&r.evidence?"open":"private")})),s=n.length>0?n.every(r=>r.route==="open"):t.route==="open";return{format:hn,v:jr,id:t.id??fi(),name:t.name??`${e.name} preset`,engine:e.id,params:de(e,t.params),route:s?"open":"private",licence:s?"CC0-1.0":"NOASSERTION",localOnly:!s,sources:n,lineage:t.lineage??{op:"made",parents:[]},level:t.level??ui(e,de(e,t.params),t.assets),fit:t.fit??null,assets:t.assets??null,rating:t.rating??{},...t.play?{play:et(t.play)}:{},createdAt:t.createdAt??new Date().toISOString()}}function ui(t,e,n=null){if(t.needsStudy&&!n?.study)return 0;let s=22050,r=Zt(t,e,[{t:0,dur:.5,n:60,vel:.8}],{sampleRate:s,tail:0,voices:1,assets:n,gain:1}),o=0;for(let i=0;i<r.length;i++)o+=r[i]*r[i];let a=Math.sqrt(o/Math.max(1,r.length));return a>1e-6?Math.max(-24,Math.min(48,-20-20*Math.log10(a))):0}var ws=t=>10**((t.level??0)/20);function pn(t){let e=[],n=new Set;for(let r of t)for(let o of r.sources??[]){let a=`${o.name}|${o.url??""}`;n.has(a)||(n.add(a),e.push(o))}let s=t.every(r=>r.route==="open")?"open":"private";return e.length?{sources:s==="private"?e.map(r=>({...r,route:r.route})):e,route:s}:{sources:e,route:s}}function qr(t,{savedAt:e=new Date().toISOString(),tags:n=[],facets:s={}}={}){let r=t.route==="open",o=t.play?.voices;return{envelope:"enkerli-library-item",envelopeVersion:1,id:t.id,kind:"preset",format:hn,formatVersion:jr,title:t.name,creator:"menagerie",app:"menagerie",savedAt:e,provenance:{generator:{app:"menagerie",version:"0.1"},sources:t.sources.map(a=>({name:a.name,licenseClaim:a.licence??"NOASSERTION",licenseStatus:a.route==="open"?"verified":"unverified",...a.evidence?{licenseEvidence:a.evidence}:{}})),license:r?"CC0-1.0":"NOASSERTION"},facets:{piece:"menagerie",presetId:t.id,engine:t.engine,made:mi(t.lineage?.op),route:t.route,...o?{voices:o>1?"poly":"mono"}:{},...t.fit?{fit:Math.round(t.fit.distance*10)/10}:{},...r?{}:{localOnly:!0},...s},tags:[...new Set(["menagerie",t.engine,t.route,...n])],payload:t}}function mi(t){return!t||t==="made"?"saved":t}function It(t){return!t||typeof t!="object"?null:t.envelope==="enkerli-library-item"?t.format===hn&&(t.kind==="preset"||t.kind==="patch")&&Rr(t.payload)?t.payload:null:Rr(t)?t:null}var Rr=t=>t&&t.format===hn&&typeof t.engine=="string"&&t.params;function gi(t,e=4){let n=Q(t.engine),s=de(n,t.params),r=[];for(let o of n.params){if(o.choices){r.push({id:o.id,strength:.3,text:`${o.label.toLowerCase()}: ${o.choices[s[o.id]]??s[o.id]}`});continue}if(!o.ends||!o.ends[0])continue;let a=Se(o,s[o.id]),i=Math.abs(a-.5);i<.2||r.push({id:o.id,strength:i,text:`${o.label.toLowerCase()}: ${a<.5?o.ends[0]:o.ends[1]}${i>.4?", far":""}`})}return r.sort((o,a)=>a.strength-o.strength).slice(0,e).map(o=>o.text)}var Hr={colour:"colour",movement:"how the colour moves",level:"loudness over time",noise:"noise",stretch:"stretch"};function bi(t){if(!t)return"";let e=Object.entries(t.parts??{}).filter(([s])=>Hr[s]).sort((s,r)=>r[1]-s[1])[0];return`${t.distance<4?"very close":t.distance<8?"close":t.distance<14?"in the family":"far"} (${t.distance.toFixed(1)})${e?`; furthest on ${Hr[e[0]]} (${e[1].toFixed(1)})`:""}`}function fn(t){let e=Q(t.engine);return{engine:`${e.name}: ${e.summary}`,standouts:gi(t),fit:bi(t.fit),lesson:e.lesson,route:t.route==="open"?"open: CC0, may teach the open model":"private: stays on your devices",lineage:t.lineage?.op??"made"}}var vi=24;var xi=Array.from({length:vi},(t,e)=>1/Math.sqrt(e+1)),q1=xi.reduce((t,e)=>t+e,0);function _r(t,e,n,s){let r=Xt(t,de(t,e)),o=Xt(t,de(t,n)),a=t.params.map((i,c)=>i.morph==="switch"?s<.5?r[c]:o[c]:r[c]+(o[c]-r[c])*s);return Vn(t,a)}function Wr(t,e){e=Math.max(0,Math.min(1,e));let n=(s,r,o)=>10**(((s.level??0)+((r.level??0)-(s.level??0))*o)/20);if(t.kind==="glide")return[{engine:t.a.engine,params:_r(Q(t.a.engine),t.a.params,t.b.params,e),gain:n(t.a,t.b,e),assets:t.a.assets}];if(e<.5){let[s,r]=rr(e*2);return[{engine:t.a.engine,params:t.a.params,gain:s*ws(t.a),assets:t.a.assets},{engine:t.b.engine,params:t.bridge.params,gain:r*ws(t.bridge),assets:t.b.assets}]}return[{engine:t.b.engine,params:_r(Q(t.b.engine),t.bridge.params,t.b.params,(e-.5)*2),gain:n(t.bridge,t.b,(e-.5)*2),assets:t.b.assets}]}var ht=Object.freeze([{id:"edo12",name:"Twelve equal steps",degrees:null},{id:"just",name:"Just intonation (5-limit, on C)",degrees:[0,111.73,203.91,315.64,386.31,498.04,590.22,701.96,813.69,884.36,996.09,1088.27],period:1200},{id:"pyth",name:"Pythagorean (on C)",degrees:[0,113.69,203.91,294.13,407.82,498.04,611.73,701.96,815.64,905.87,996.09,1109.78],period:1200},{id:"meanqc",name:"Quarter-comma meantone",degrees:[0,76.05,193.16,310.26,386.31,503.42,579.47,696.58,772.63,889.74,1006.84,1082.89],period:1200},{id:"werck3",name:"Werckmeister III",degrees:[0,90.22,192.18,294.13,390.22,498.04,588.27,696.09,792.18,888.27,996.09,1092.18],period:1200},{id:"edo19",name:"Nineteen equal steps",degrees:Array.from({length:19},(t,e)=>e*1200/19),period:1200},{id:"edo24",name:"Twenty-four equal steps (quarter tones)",degrees:Array.from({length:24},(t,e)=>e*50),period:1200},{id:"edo31",name:"Thirty-one equal steps",degrees:Array.from({length:31},(t,e)=>e*1200/31),period:1200},{id:"bp",name:"Bohlen-Pierce (thirteen steps of a tritave)",degrees:Array.from({length:13},(t,e)=>e*1901.955/13),period:1901.955}]);function Ur({degrees:t,period:e},n=60){if(!t)return Array.from({length:128},(o,a)=>a);let s=t.length,r=[];for(let o=0;o<128;o++){let a=o-n,i=Math.floor(a/s),c=(a%s+s)%s;r.push(n+(i*e+t[c])/100)}return r}function Vr(t){let e=ht.find(n=>n.id===t)??ht[0];return{name:e.name,pitches:e.degrees?Ur(e):null}}function yi(t){let e=String(t).split(/\r?\n/).filter(a=>!a.startsWith("!"));if(e.length<2)throw new Error("Not a Scala file: it needs a description line and a count.");let n=e[0].trim()||"Scala tuning",s=parseInt(e[1].trim(),10);if(!(s>0&&s<=1024))throw new Error("Not a Scala file: the second line should be how many notes it has.");let r=[];for(let a of e.slice(2)){if(r.length===s)break;let i=a.trim().split(/\s+/)[0];if(!i)continue;let c;if(i.includes("."))c=Number(i);else{let[h,p="1"]=i.split("/");c=1200*Math.log2(Number(h)/Number(p))}if(!Number.isFinite(c))throw new Error(`Not a pitch Scala reads: "${i}".`);r.push(c)}if(r.length!==s)throw new Error(`The file says ${s} notes but has ${r.length}.`);let o=r[s-1];if(!(o>0))throw new Error("The last pitch (the period) should be above the first.");return{name:n,degrees:[0,...r.slice(0,-1)],period:o}}function Gr(t,e=60){let n=yi(t);return{name:n.name,pitches:Ur(n,e)}}var ks=["Keys","Bass","Lead","Pad","Brass","Wind","Voice","Pluck","Bell","Mallet","Organ","Texture"],Ms={"subtractive/Round bass":"Bass","subtractive/Soft brass":"Brass","subtractive/Hollow lead":"Lead","fm/Struck tine":"Keys","fm/Bell":"Bell","fm/FM bass":"Bass","fm/Reedy pad":"Pad","additive/Hollow wood":"Mallet","additive/Glass bowl":"Bell","additive/Choir ah":"Voice","wavetable/Opening vowel":"Pad","wavetable/Glass sweep":"Pad","wavesequence/Shifting organ":"Organ","wavesequence/Glass rhythm":"Texture","vector/Journey pad":"Pad","vector/Breathing reed":"Wind","phasedist/CZ-ish brass":"Brass","phasedist/Resonant pluck":"Pluck","wavefold/Bongo ping":"Mallet","wavefold/Rubber lead":"Lead","formant/Choir oo":"Voice","formant/Talking bass":"Bass","karplus/Nylon":"Pluck","karplus/Steel":"Pluck","karplus/Koto-ish":"Pluck","karplus/Muted bass":"Bass","modal/Marimba":"Mallet","modal/Church bell":"Bell","modal/Tom":"Mallet","modal/Bowed glass":"Pad","waveguide/Clarinet":"Wind","waveguide/Flute":"Wind","clair/Clearwater":"Keys","clair/Velvet Current":"Keys","clair/Ice Lantern":"Keys","clair/Pocket Wire":"Keys","clair/Air Choir":"Keys","clair/Orbit Glass":"Keys"},wi={subtractive:["cutoff","resonance","envAmount","release"],fm:["l2","d2","feedback","release"],additive:["tilt","oddEven","formant","shimmer"],wavetable:["position","sweep","unison","cutoff"],wavesequence:["rate","glide","cutoff","release"],vector:["x","y","cutoff","release"],phasedist:["dcw","detune","line2","release"],wavefold:["fold","symmetry","foldEnv","gate"],formant:["vowel","buzz","breathy","vibrato"],karplus:["bright","t60","pick","body"],modal:["bright","t60","hardness","bow"],waveguide:["breath","noise","stiffness","loss"],pcm:["start","cutoff","attack","release"],granular:["position","size","density","pitchJitter"],clair:["bell","strike","decay","shimmer"],study:["brightness","breath","attack","release"]};function Ss(t){let e=Q(t);return(wi[e.id]??[]).map(n=>e.params.find(s=>s.id===n)).filter(n=>n&&!n.choices)}var As=(t,e)=>`builtin:${t}/${e}`,ki=t=>(t?.breathLevel??0)>=.75;function Yr(){let t=[];for(let e of Ze)if(!(e.needsSamples||e.needsStudy))for(let n of Object.keys(e.presets)){let s=`${e.name}: ${n}`,r=Et({engine:e.id,name:s}),o=Ms[`${e.id}/${n}`]??"Texture";t.push({id:As(e.id,n),name:s,engine:e.id,engineName:e.name,preset:n,kind:o,function:Lt({kind:o}),play:r,breath:ki(r),made:"built in",route:"open"})}return t}var Ct={engine:"clair",preset:"Clearwater"},zt=["Bass","Lead","Keys","Pad","Pluck","Percussion","Texture"],Kr={Keys:"Keys",Organ:"Keys",Bass:"Bass",Lead:"Lead",Brass:"Lead",Wind:"Lead",Pad:"Pad",Voice:"Pad",Pluck:"Pluck",Bell:"Percussion",Mallet:"Percussion",Texture:"Texture"},Jr="Experiments from Fieldwork";function Mi(t){let e=t?.learnedFrom??[];return e.length&&e.every(n=>/^Clair,/.test(n.title??""))?"Keys":t?.kind==="struck"?"Pluck":"Lead"}function Lt(t){return zt.includes(t?.function)?t.function:Kr[t?.kind]?Kr[t.kind]:t?.study?Mi(t.study):"Texture"}function un(t,{id:e}={}){let n=t?.envelope==="enkerli-library-item"?t.payload:t;if(!n||n.format!=="fieldwork-study")throw new Error("it isn't a Fieldwork study");if(!Array.isArray(n.zones)||!n.zones.length)throw new Error("the study has no notes to play from");let s=new Set,r=[];for(let a of n.learnedFrom??[]){let i=a.title??a.id??"recording",c=`${a.id??""}|${i}`;s.has(c)||(s.add(c),r.push({name:i,licence:a.licence??n.licence??"NOASSERTION",route:a.route??(n.route==="open"?"open":"private"),...a.id?{evidence:`Fieldwork catalogue entry ${a.id}`}:{}}))}let o=n.controls??{};return xe({engine:"study",name:n.name??"Fieldwork study",...e?{id:e}:{},params:Object.fromEntries(Object.entries(o).filter(([,a])=>Number.isFinite(a))),sources:r,route:n.route==="open"?"open":"private",assets:{study:n},lineage:{op:"studied",parents:[]}})}function Xr(t){let e=t instanceof Uint8Array?t:new Uint8Array(t),n=(l,u)=>String.fromCharCode(...e.subarray(l,l+u)),s=l=>(e[l]<<24|e[l+1]<<16|e[l+2]<<8|e[l+3])>>>0,r=l=>e[l]<<8|e[l+1];if(n(0,4)!=="MThd")throw new Error("not a MIDI file");let o=r(10),a=r(12);if(a&32768)throw new Error("SMPTE time isn't read yet");let i=8+s(4),c=[],h=[{tick:0,us:5e5}];for(let l=0;l<o&&i+8<=e.length&&n(i,4)==="MTrk";l++){let u=i+8+s(i+4),y=i+8,d=0,k=0,T=()=>{let x=0,$;do $=e[y++],x=x<<7|$&127;while($&128&&y<u);return x};for(;y<u;){d+=T();let x=e[y];if(x===255){let S=e[y+1];y+=2;let z=T();S===81&&z===3&&h.push({tick:d,us:e[y]<<16|e[y+1]<<8|e[y+2]}),y+=z;continue}if(x===240||x===247){y++;let S=T();y+=S;continue}x&128?(k=x,y++):x=k;let $=x&240,w=$===192||$===208?1:2;c.push({tick:d,k:l,i:c.length,midi:[x,...e.subarray(y,y+w)]}),y+=w}i=u}h.sort((l,u)=>l.tick-u.tick);let p=l=>{let u=0,y=0,d=5e5;for(let k of h){if(k.tick>l)break;u+=(k.tick-y)*d/a/1e6,y=k.tick,d=k.us}return u+(l-y)*d/a/1e6};return c.sort((l,u)=>l.tick-u.tick||l.k-u.k||l.i-u.i),c.map(l=>({t:p(l.tick),midi:l.midi}))}var Qr=([t,e])=>{let n=t&240;return n===224||n===208?`${t}`:n===160?`${t}:${e}`:n===176&&![0,32,64,66,67,98,99,100,101,6,38,120,121,123].includes(e)?`${t}:${e}`:null};function Zr(t,e=8){let n=e/1e3,s=new Array(t.length).fill(1/0),r=new Map;for(let o=t.length-1;o>=0;o--){let a=Qr(t[o].midi);a!==null&&(s[o]=r.has(a)?r.get(a):1/0,r.set(a,t[o].t))}return t.filter((o,a)=>Qr(o.midi)===null||s[a]-o.t>=n)}var Si=t=>t.length?t[t.length-1].t:0,mn=class{constructor(e){this.events=e,this.length=Si(e)}due(e,n){let s=this.events,r=0,o=s.length;for(;r<o;){let i=r+o>>1;s[i].t<e?r=i+1:o=i}let a=[];for(let i=r;i<s.length&&s[i].t<n;i++)a.push(s[i]);return a}restore(e){let n=new Map,s=new Map;for(let r of this.events){if(r.t>=e)break;let[o,a,i]=r.midi,c=o&240,h=o&15;c===144&&i>0?s.set(`${h}:${a}`,r.midi):c===128||c===144?s.delete(`${h}:${a}`):c===224||c===208?n.set(`${o}`,r.midi):c===176?n.set(`${o}:${a}`,r.midi):c===160&&n.set(`${o}:${a}`,r.midi)}return[...n.values(),...s.values()]}release(e){return this.restore(e).filter(n=>(n[0]&240)===144).map(n=>[128|n[0]&15,n[1],0])}};var eo=`/**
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
`,gn={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var Es="enkerli.prefs.v1",vn="enkerli.theme",Ts="enkerli:prefs",Ft=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),no=Object.freeze(Object.fromEntries(Object.entries(Ft).map(([t,e])=>[t,e[0]]))),Pt=()=>{try{return globalThis.localStorage??null}catch{return null}},Ot=null,xn=null;function Is(){try{let t=Pt();if(!t)return Ot?{...Ot}:{};let e=t.getItem(Es),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return Ot?{...Ot}:{}}}function so(t){Ot={...t};try{Pt()?.setItem(Es,JSON.stringify(t))}catch{}}function ro(){try{let t=Pt(),e=t?t.getItem(vn):xn;return e==="light"||e==="dark"?e:null}catch{return xn}}function Ai(t){xn=t==="light"||t==="dark"?t:null;try{xn?Pt()?.setItem(vn,t):Pt()?.removeItem(vn)}catch{}}var Cs=(t,e)=>Ft[t]?.includes(e)??!1;function Le(){let t=Is(),e={...no};for(let s of Object.keys(Ft))Cs(s,t[s])&&(e[s]=t[s]);let n=ro();return n&&(e.colorScheme=n),e}function yn(t={}){let e=Is(),n={};for(let[r,o]of Object.entries(t))Cs(r,o)&&(e[r]=o,n[r]=o);"colorScheme"in n&&Ai(n.colorScheme),so(e);let s=Le();return $s(s),ao(n),s}function oo(){return yn({...no})}function Ti(){let t=Is();if(Cs("colorScheme",t.colorScheme))return!1;let e=ro();return e?(t.colorScheme=e,so(t),!0):!1}var $i=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function Nt(t=Le()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:$i("(prefers-color-scheme: dark)")?"dark":"light"}function bn(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function $s(t=Le(),e=globalThis.document?.documentElement){e&&(bn(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),bn(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),bn(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),bn(e,"data-es-motion",t.motion==="system"?null:t.motion))}function ao(t){try{globalThis.dispatchEvent?.(new CustomEvent(Ts,{detail:{...t}}))}catch{}}var to=!1;function io(){Ti(),$s(),!(to||typeof globalThis.addEventListener!="function")&&(to=!0,globalThis.addEventListener("storage",t=>{t.key!==Es&&t.key!==vn&&t.key!==null||($s(),ao(Le()))}))}function lo(t){let e=()=>t(Le());return globalThis.addEventListener?.(Ts,e),()=>globalThis.removeEventListener?.(Ts,e)}var Ei="mtilt:first-sounds:seen",co="mtilt:first-sounds:nudge-closed",Ii=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,ho=()=>{try{return globalThis.localStorage??null}catch{return null}};function Ci(t,e=ho()){if(!t||!/^https?:$/.test(t.protocol)||!Ii.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(Ei)||e?.getItem(co))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function po(t,{location:e=globalThis.location,store:n=ho()}={}){let s=Ci(e,n);if(!s||!t||!globalThis.document)return null;let r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=s,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(co,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(o,a),t.appendChild(r),r}var zi={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},fo={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Li=0,mo='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',Oi='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function _(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.innerHTML=n),s}function uo({label:t,kind:e,ports:n,selectedId:s,sysex:r,noneOption:o,onSelect:a}){let i=n.some(u=>u.id===s),c=n.length>0&&(o?i:!0),h=_("div","es-device-select");h.dataset.state=n.length?c?"connected":"available":"empty";let p=_("div","es-device-select-head");p.append(_("span","es-device-icon",mo),Object.assign(_("span","es-device-name"),{textContent:t}));let l=_("span","es-device-status");if(l.append(_("span","es-device-led")),l.append(document.createTextNode(n.length&&c?r?"Connected \xB7 SysEx":"Connected":"None")),p.append(l),h.append(p),n.length){let u=_("select","es-control");u.setAttribute("aria-label",t);let y=(d,k)=>Object.assign(document.createElement("option"),{textContent:d,value:k});o&&u.append(y(o,""));for(let d of n)u.append(y(d.name,d.id));u.value=i?s:"",u.addEventListener("change",()=>a?.(u.value||null)),h.append(u)}else h.append(_("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return h}function Pi(t,{onColorScheme:e,onSpacing:n}={}){let s=`es-display-panel-${t}`,r=_("div","pop-anchor es-display"),o=_("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",s),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=_("div","es-popover es-prefs");a.id=s,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${s}-title`);let i=_("div","pop-head"),c=_("span","es-eyebrow es-prefs-title");c.id=`${s}-title`,c.textContent="Display and play",i.append(c),a.append(i);let h={};for(let[w,S]of Object.entries(Ft)){let z=zi[w],P=_("fieldset","es-prefs-field"),V=_("legend","es-prefs-legend");V.textContent=z.legend,P.append(V);let K=_("div","es-prefs-choices");h[w]={};for(let H of S){let ie=_("label","es-prefs-choice"),D=_("input");D.type="radio",D.name=`es-pref-${w}-${t}`,D.value=H,D.addEventListener("change",()=>{D.checked&&(yn({[w]:H}),y(),w==="colorScheme"&&e?.(Nt()),w==="spacing"&&n?.(H))});let te=_("span","es-prefs-choice-text");te.textContent=z[H],ie.append(D,te),K.append(ie),h[w][H]={input:D,text:te}}if(P.append(K),fo[w]){let H=_("p","es-prefs-hint");H.id=`${s}-${w}-hint`,H.textContent=fo[w],P.setAttribute("aria-describedby",H.id),P.append(H)}a.append(P)}let p=_("div","es-prefs-foot"),l=_("p","es-prefs-note");l.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let u=_("button","es-btn es-small es-prefs-reset");u.type="button",u.textContent="Reset to System",u.addEventListener("click",()=>{let w=Le(),S=oo();y(),w.colorScheme!==S.colorScheme&&e?.(Nt()),w.spacing!==S.spacing&&n?.(S.spacing)}),p.append(l,u),a.append(p),r.append(o,a);function y(){let w=Le();for(let[z,P]of Object.entries(h))for(let[V,{input:K}]of Object.entries(P))K.checked=w[z]===V;let S=h.colorScheme.system.text;S.textContent=`System (${Nt({...w,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function d(){a.style.left="0",a.style.right="auto";let w=a.getBoundingClientRect?.(),S=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!w||!S||!w.width)return;let z=8,P=0;w.right>S-z&&(P=S-z-w.right),w.left+P<z&&(P=z-w.left),P&&(a.style.left=`${P}px`)}function k(){y(),a.hidden=!1,o.setAttribute("aria-expanded","true"),d()}function T({focus:w=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),w&&o.focus())}o.addEventListener("click",()=>a.hidden?k():T({focus:!1})),r.addEventListener("focusout",w=>{!a.hidden&&w.relatedTarget&&!r.contains(w.relatedTarget)&&T({focus:!1})});let x=lo(()=>y()),$=()=>{a.hidden||d()};return globalThis.addEventListener?.("resize",$),y(),{anchor:r,isOpen:()=>!a.hidden,open:k,close:T,sync:y,destroy(){x(),globalThis.removeEventListener?.("resize",$)}}}function go(t,e={}){let n={...e},s=++Li,r=_("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),t.appendChild(r),po(t);let o=null,a=()=>{o?.remove(),o=null},i=Pi(s,{onColorScheme:u=>n.onThemeChange?.(u),onSpacing:u=>c(u)});r.append(i.anchor);function c(u,y=!1){let d=n.densityTarget;d&&(u==="compact"?d.classList.add("es-dense"):y||d.classList.remove("es-dense"))}c(Le().spacing,!0);let h=u=>{o&&!r.contains(u.target)&&a(),i.isOpen()&&!i.anchor.contains(u.target)&&i.close({focus:!1})},p=u=>{if(u.key==="Escape"&&(a(),i.isOpen())){let y=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:y})}};document.addEventListener("mousedown",h,!0),document.addEventListener("keydown",p);function l(){a();for(let u of[...r.children])u!==i.anchor&&u.remove();if(n.midi){let u=n.midi,y=u.inputs??null,d=u.outputs??null,k=(y?.length??0)+(d?.length??0),T=u.native?"connected":u.unavailable?"unavailable":k>0?"connected":"none",x=_("div","pop-anchor"),$=_("button","es-btn es-small midi-chip");$.id="midi-chip",$.dataset.state=T,$.title="MIDI devices",$.setAttribute("aria-haspopup","dialog"),$.setAttribute("aria-expanded","false"),$.innerHTML=`<span class="midi-led"></span>${mo}${u.native?"MIDI \xB7 native":u.unavailable?"No Web MIDI":`MIDI \xB7 ${k}`}`,$.addEventListener("click",()=>{if(o){a(),$.setAttribute("aria-expanded","false");return}o=_("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let w=_("div","pop-head");w.append(_("span","es-eyebrow","MIDI Devices")),u.badge&&w.append(_("span","feat-badge standalone",u.badge)),o.append(w);let S=_("div","es-device-bar");if(u.native)S.append(_("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(u.unavailable){let P=_("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");P.style.borderColor="var(--es-danger)",S.append(P)}else y&&S.append(uo({label:"MIDI In",kind:"in",ports:y,selectedId:u.selectedInId,sysex:u.sysex,onSelect:u.onSelectIn})),d&&S.append(uo({label:"MIDI Out",kind:"out",ports:d,selectedId:u.selectedOutId,sysex:u.sysex,noneOption:u.noneOption,onSelect:u.onSelectOut}));o.append(S),x.append(o);let z=o.getBoundingClientRect?.();z&&z.left<8&&(o.style.right="auto",o.style.left="0"),$.setAttribute("aria-expanded","true")}),x.append($),r.append(x)}if(n.library){let u=_("button","es-btn es-small");u.id="library-toggle",u.title="Your saved things",u.setAttribute("aria-haspopup","dialog"),u.innerHTML=`${Oi}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,u.addEventListener("click",()=>n.library.onToggle?.()),r.append(u)}if(n.build){let u=_("span","es-btn es-small es-build-chip");u.id="build-chip",u.title="Build id",u.setAttribute("aria-label",`Build ${n.build}`),u.style.cursor="default",u.style.pointerEvents="none",u.style.opacity="0.75",u.textContent=n.build,r.append(u)}}return l(),{root:r,update(u={}){n={...n,...u},l()},destroy(){i.destroy(),document.removeEventListener("mousedown",h,!0),document.removeEventListener("keydown",p),r.remove()}}}function bo(){io()}var zs="mtilt:handoff:",wn="mtilt-handoff",Fi={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},Ni=3600*1e3,Re=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function Ls(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function Os(t=globalThis){try{return t.localStorage??null}catch{return null}}function vo(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function Bi(t){let e=atob(t),n=new Uint8Array(e.length);for(let s=0;s<e.length;s++)n[s]=e.charCodeAt(s);return n}function Di(t=Os(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let s=t.key(n);if(!(!s||!s.startsWith(zs)))try{e-(JSON.parse(t.getItem(s)).at??0)>Ni&&t.removeItem(s)}catch{t.removeItem(s)}}}function Ri(t,e,{store:n=Os(),now:s=Date.now(),base:r=globalThis.location?.href}={}){let o=Re[t];if(!o)return{ok:!1,reason:`There is no piece called ${t}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};Di(n,s);let a=s.toString(36)+Math.random().toString(36).slice(2,7),i={v:1,id:a,to:t,at:s,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?i.b64=vo(e.bytes):i.text=e.text??"";try{n.setItem(zs+a,JSON.stringify(i))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let c=r?new URL(`../${o.slug}/#handoff=${a}`,r).href:`../${o.slug}/#handoff=${a}`;return{ok:!0,id:a,url:c}}function Ps(t,e,{saveFile:n,library:s=null,open:r=a=>globalThis.open?.(a,"_blank"),shell:o=Ls()}={}){let a=Re[t];if(!a)return{ok:!1,text:`There is no piece called ${t}.`};if(o&&s)return _i(t,e,s);if(o)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${a.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${a.name}.`};let i=Ri(t,e);return i.ok?(!r(i.url)&&globalThis.location&&(globalThis.location.href=i.url),{ok:!0,id:i.id,url:i.url,text:`Opened a copy of ${e.name} in ${a.name} \xB7 the original stays here`}):{ok:!1,text:i.reason}}function xo(t,{store:e=Os(),loc:n=globalThis.location,history:s=globalThis.history}={}){let r=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!r||!e)return null;let o=zs+r[1],a=null;try{a=JSON.parse(e.getItem(o))}catch{a=null}e.removeItem(o);try{s?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}return!a||a.to!==t?null:yo(a)}function yo(t){let e=t.b64!=null?Bi(t.b64):new TextEncoder().encode(t.text??""),n={name:t.filename,type:t.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:t.from,fromName:Re[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:n}}function ji(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function qi(t,e,{now:n=new Date,id:s=ji()}={}){let r={to:t,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?r.b64=vo(e.bytes):r.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:s,kind:Fi[e.kind]??"clip",format:wn,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:t,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${Re[t]?.name??t}`],payload:r}}function Hi(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function _i(t,e,n,s={}){let r=Re[t];if(!r)return{ok:!1,text:`There is no piece called ${t}.`};if(!r.reads.includes(e.kind))return{ok:!1,text:`${r.name} can't read ${e.kind} yet.`};let o=qi(t,e,s),a=Hi(o),i;try{i=await n.save(a,JSON.stringify(o,null,1))}catch(c){i={ok:!1,error:c.message}}return i?.ok?{ok:!0,kept:!0,id:o.id,file:a,text:`Kept ${e.name} in the library for ${r.name} \xB7 ${r.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${i?.error??"no answer"}`}}async function Wi(t,e){return((await e.list({formats:[wn]}))?.items??[]).filter(s=>s.format===wn&&s.facets?.handoffTo===t&&!s.facets?.handoffTaken)}async function Ui(t,e){let n=await e.load(t.file);if(!n||n.error||!n.text)throw new Error(n?.error||"it is no longer in the library");let s=JSON.parse(n.text);if(s.format!==wn||!s.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[s.id],facets:{handoffTaken:!0}})}catch{}return yo(s.payload)}async function wo(t,{library:e,frame:n,take:s}){if(!e||!n)return[];let r;try{r=await Wi(t,e)}catch{return[]}if(!r.length)return r;let o=r[0],a=r.length-1,i=Re[o.facets?.handoffFrom]?.name??o.facets?.handoffFrom??"Another piece",c=Re[t]?.name??t;return n.confirm(`${i} left ${o.title} for ${c} in the library${a?` \xB7 ${a} more waiting`:""}`,[{label:"Open it",run:async()=>{try{s(await Ui(o,e))}catch(h){n.say(`Couldn't open ${o.title}: ${h.message}`)}}},{label:"Not now",run:()=>{}}]),r}function ko(t){if(typeof t!="string")return"unknown";let e=t.trimStart();if(!e.startsWith("{"))return"unknown";try{let n=JSON.parse(e);return n?.format==="fieldwork-study"||n?.kind==="fieldwork-study"||n?.study&&n?.notes?"fieldwork-study":n?.format==="menagerie-preset"||n?.engine&&n?.params?"menagerie-preset":n?.format?String(n.format):"json"}catch{return"unknown"}}var Vi=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"}}),Gi={play:"Play",study:"Study"},Ki=`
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
`;function R(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.textContent=n),s}function Yi(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=eo+`
`+Ki,t.head.appendChild(e)}function Mo(t={}){let e=globalThis.document,n={...Vi[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...Ji(t,["name","kind","side"])},s=t.shell??Ls();Yi(e);try{bo()}catch{}let r=R("div","mtf es-app");r.dataset.app=t.app,r.dataset.side=n.side,r.dataset.context=s?"shell":"site";let o=R("header","mtf-head es-shellbar"),a=R("div","brand"),i=R("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=gn[n.icon]??"";let c=R("div"),h=R("h1","nm",n.name);h.style.margin="0",c.append(h,R("div","k",[n.kind,Gi[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,c);let p=R("div","mtf-current");p.setAttribute("aria-label","Now open");let l=R("span","mtf-cur-label"),u=R("span","mtf-dot");u.hidden=!0,u.title="Changed since you chose it",u.setAttribute("role","img"),u.setAttribute("aria-label","changed");let y=R("span","mtf-cur-detail");p.append(l,u,y);let d=R("div","mtf-slot"),k=R("div","mtf-cont");k.hidden=!0;let T=R("button","es-btn","Continue with\u2026");T.type="button",T.setAttribute("aria-haspopup","true"),T.setAttribute("aria-expanded","false");let x=R("div","mtf-menu");x.hidden=!0,x.setAttribute("role","group"),x.setAttribute("aria-label","Continue with another piece");let $=`mtf-menu-${t.app}`;x.id=$,T.setAttribute("aria-controls",$),k.append(T,x);let w=R("div","mtf-cluster");o.append(a,p,d,k,w);let S=R("div","mtf-status");S.setAttribute("role","group"),S.setAttribute("aria-label","Where sound and time come from");let z=R("main","mtf-body");z.id="mtf-body";let P=R("footer","mtf-foot"),V=R("p","mtf-msg");V.setAttribute("role","status"),V.setAttribute("aria-live","polite"),V.dataset.idle=t.idle??"";let K=R("div","mtf-actions");if(P.append(V,K),r.append(o,S,z,P),t.content)z.append(t.content);else for(let E of[...e.body.childNodes])E.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(E.tagName)||z.append(E);e.body.prepend(r);for(let E of z.querySelectorAll("h1"))E.closest(".mtf-keep-h1")||(E.setAttribute("role","heading"),E.setAttribute("aria-level","2"));let H=null;try{H=go(w,{midi:t.midi??null,library:t.library??null,densityTarget:r})}catch{}let ie=[],D=E=>{x.hidden=!0,T.setAttribute("aria-expanded","false"),E&&T.focus()};T.addEventListener("click",()=>{if(!x.hidden)return D(!1);te(),x.hidden=!1,T.setAttribute("aria-expanded","true"),x.querySelector("button:not(:disabled)")?.focus()}),x.addEventListener("keydown",E=>{let q=[...x.querySelectorAll("button:not(:disabled)")],M=q.indexOf(e.activeElement);E.key==="Escape"?(E.preventDefault(),D(!0)):E.key==="ArrowDown"?(E.preventDefault(),q[(M+1)%q.length]?.focus()):E.key==="ArrowUp"&&(E.preventDefault(),q[(M-1+q.length)%q.length]?.focus())}),e.addEventListener("mousedown",E=>{!x.hidden&&!k.contains(E.target)&&D(!1)},!0);function te(){x.replaceChildren();for(let E of ie){let q=typeof E.unavailable=="function"?E.unavailable():E.unavailable,M=R("button","es-btn");M.type="button";let I=s&&E.shellLabel?E.shellLabel:E.label;M.append(R("span",null,I));let O=q||(s?E.shellNote??E.note:E.note);O&&M.append(R("small",null,O)),M.disabled=!!q,M.addEventListener("click",async()=>{D(!0);try{let B=await E.run();B?.text&&le.confirm(B.text)}catch(B){le.say(B?.message||String(B))}}),x.append(M)}}let be=-60,W=null,ve=E=>E<=be?"silent":`${E<-.5?"\u2212":""}${Math.abs(Math.round(E))} dB`;function fe(){if(!W)return;let E=S.querySelector(".it[data-key=input]");E?E.after(W):S.prepend(W)}let le={root:r,head:o,slot:d,body:z,status:S,foot:P,shell:s,cluster:H,setCurrent({label:E="",detail:q="",changed:M=!1}={}){l.textContent=E,y.textContent=q,u.hidden=!M},setStatus(E={}){S.replaceChildren();for(let[q,M]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let I=E[q];if(I==null||I==="")continue;let O=typeof I=="string"?{text:I}:I,B=R(O.open?"button":"span","it");if(O.open&&(B.type="button",B.addEventListener("click",O.open)),O.on!=null){let L=R("span","led"+(O.on?" on":""));L.setAttribute("aria-hidden","true"),B.append(L)}(M||O.word)&&B.append(R("b",null,O.word??M)),B.append(R("span",null,O.text)),B.dataset.key=q,S.append(B)}fe()},setLevel(E){if(E==null){W?.remove(),W=null;return}if(!W){W=R("span","it mtf-level"),W.setAttribute("role","meter"),W.setAttribute("aria-label","Input level"),W.setAttribute("aria-valuemin",String(be)),W.setAttribute("aria-valuemax","0");let L=R("span","bar");L.setAttribute("aria-hidden","true"),L.append(R("span","rms"),R("span","pk")),W.append(R("b",null,"Level"),L,R("span","v")),fe()}let q=Number.isFinite(E.peak)?Math.min(0,E.peak):be,M=Number.isFinite(E.rms)?Math.min(q,E.rms):q,I=L=>`${Math.max(0,L-be)/-be*100}%`;W.querySelector(".rms").style.width=I(M),W.querySelector(".pk").style.left=I(q);let O=q>-.1;W.classList.toggle("clip",O);let B=O?"0 dB, clip":ve(q);W.querySelector(".v").textContent=B,W.setAttribute("aria-valuenow",String(Math.max(be,Math.round(q)))),W.setAttribute("aria-valuetext",q<=be?"silent":`peak ${B}`)},setContinue(E=[]){ie=E,k.hidden=!E.length,x.hidden||te()},say(E){K.replaceChildren(),V.textContent="",V.textContent=E??""},confirm(E,q=[]){le.say(E);for(let M of q){let I=R("button","es-btn es-small",M.label);I.type="button",I.addEventListener("click",()=>{M.run(),M.once!==!1&&I.remove()}),K.append(I)}},arrival(E,q=[]){z.querySelector(".mtf-arrival")?.remove();let M=R("div","mtf-arrival");M.setAttribute("role","region"),M.setAttribute("aria-label","What arrived"),M.append(R("p",null,E));for(let O of q){let B=R("button","es-btn es-small",O.label);B.type="button",B.addEventListener("click",()=>{O.run?.(),O.close!==!1&&M.remove()}),M.append(B)}let I=R("button","es-btn es-small","Close");return I.type="button",I.addEventListener("click",()=>M.remove()),M.append(I),z.prepend(M),M}};return le}function Ji(t,e){let n={};for(let s of e)t[s]!=null&&(n[s]=t[s]);return n}function re(t){return String(t??"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/♭/g,"b").replace(/♯/g,"#").trim()}function tt(t,e){if(e==="tags")return t.tags??[];let n=t.facets?.[e];return n==null||n===""?[]:Array.isArray(n)?n.map(String):[String(n)]}function Qi(t,e,n){let s=[t.title];for(let r of t.tags??[]){s.push(r);let o=n?n(r):null;o&&s.push(o.label??"",o.fr??"",...o.near??[])}for(let r of e)r.key!=="tags"&&s.push(...tt(t,r.key).map(o=>Bt(r,o)));return s.filter(Boolean).map(re).join(" ")}function Bt(t,e){return t?.labels?.[e]??String(e)}function So(t,e,n,s,r){if(e.setMembers&&!Xi(t,e.setMembers)||e.favOnly&&r!=="favourite"&&!t.favourite||e.minRating&&r!=="rating"&&(t.rating??0)<e.minRating)return!1;for(let a of n){if(a.key===r)continue;let i=e.sel?.[a.key];if(!i||!i.size)continue;let c=tt(t,a.key).map(re),h=[...i].map(re);if(a.key==="tags"?!h.every(p=>c.includes(p)):!h.some(p=>c.includes(p)))return!1}let o=re(e.q);if(o){let a=Qi(t,n,s);if(!o.split(/\s+/).every(i=>a.includes(i)))return!1}return!0}var Xi=(t,e)=>e.includes(t.presetId??t.id)||e.includes(t.id);function Ao(t,e,n,s){let r=t.filter(a=>So(a,e,n,s));if(e.setMembers){let a=i=>{let c=e.setMembers.indexOf(i.presetId??i.id);return c>=0?c:e.setMembers.indexOf(i.id)};return r.sort((i,c)=>a(i)-a(c))}let o={name:(a,i)=>a.title.localeCompare(i.title),recent:(a,i)=>String(i.savedAt??"").localeCompare(String(a.savedAt??""))||a.title.localeCompare(i.title),rating:(a,i)=>(i.rating??0)-(a.rating??0)||a.title.localeCompare(i.title)}[e.sort??"name"]??((a,i)=>a.title.localeCompare(i.title));return r.sort(o)}function Fs(t,e,n,s,r){let o=t.filter(p=>So(p,e,r,s,n.key)),a=new Map;for(let p of o)for(let l of tt(p,n.key))a.set(l,(a.get(l)??0)+1);let i=new Set(t.flatMap(p=>tt(p,n.key))),c=(n.values??[]).filter(p=>i.has(p)),h=[...i].filter(p=>!c.includes(p)).sort((p,l)=>(a.get(l)??0)-(a.get(p)??0)||p.localeCompare(l));return[...c,...h].map(p=>({value:p,label:Bt(n,p),count:a.get(p)??0}))}function To(t,e,n,s,r=8){let o=re(e.q);if(!o)return[];let a=[],i=new Set;for(let c of n)for(let{value:h,label:p,count:l}of Fs(t,{...e,q:""},c,s,n)){let u=re(p).includes(o)||re(h).includes(o),y=c.key==="tags"&&s?s(h):null,d=y&&[y.label,y.fr].some(T=>T&&re(T).includes(o)),k=c.key+":"+re(h);(u||d)&&l>0&&!i.has(k)&&!e.sel?.[c.key]?.has(h)&&(i.add(k),a.push({facet:c.key,facetLabel:c.label,value:h,label:p,count:l,starts:re(p).startsWith(o),term:y}))}return a.sort((c,h)=>Number(h.starts)-Number(c.starts)||h.count-c.count||c.label.localeCompare(h.label)),a.slice(0,r)}function $o(t,e,n){if(!t.length)return null;let s=t.findIndex(o=>o.id===e||o.presetId===e),r=t.length;return s<0?n>=0?t[0]:t[r-1]:t[((s+n)%r+r)%r]}var Ns=t=>!!re(t.q)||!!t.favOnly||!!t.minRating||Object.values(t.sel??{}).some(e=>e&&e.size);function Bs(t,{key:e,order:n=[],labels:s={},other:r="Other"}={}){let o=new Map;for(let i of t){let c=tt(i,e)[0]??r;o.has(c)||o.set(c,[]),o.get(c).push(i)}let a=i=>{let c=n.indexOf(i);return c<0?n.length:c};return[...o.keys()].sort((i,c)=>a(i)-a(c)||String(i).localeCompare(String(c))).map(i=>({value:i,label:s[i]??String(i),presets:o.get(i)}))}var Zi=[{key:"piece",label:"Piece"},{key:"playedBy",label:"Played by",values:["breath","touch","keys","voice","audio"]},{key:"voices",label:"Voices",values:["mono","poly"]},{key:"engine",label:"Engine"},{key:"role",label:"Role",values:["bass","lead","pad","keys","texture","percussion","effect"]},{key:"controller",label:"Controller"},{key:"tuning",label:"Tuning"},{key:"route",label:"Route",values:["open","private"]},{key:"made",label:"Made by"},{key:"tags",label:"Words"}],el=[{value:"name",label:"Name"},{value:"recent",label:"Newest"},{value:"rating",label:"Rating"}],Dt=5,tl=0,N=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function nl(t,e){let n=re(e).split(/\s+/).filter(Boolean);if(!n.length)return N(t);let s=re(t),r=[];for(let i of n){let c=s.indexOf(i);c>=0&&r.push([c,c+i.length])}if(!r.length||s.length!==t.length)return N(t);r.sort((i,c)=>i[0]-c[0]);let o="",a=0;for(let[i,c]of r)i<a||(o+=N(t.slice(a,i))+"<mark>"+N(t.slice(i,c))+"</mark>",a=c);return o+N(t.slice(a))}function Eo(t,e={}){let n={...e},s="pb"+ ++tl,r=(n.facets??Zi).slice(),o=n.describeTerm??null,a=n.loadOnMove!==!1,i=n.factKeys??["engine","playedBy","voices","tuning","controller"],c=(n.presets??[]).slice(),h=(n.sets??[]).slice(),p=(n.recent??[]).slice(),l={q:"",sel:{},favOnly:!1,minRating:0,sort:n.sort??"name",setId:n.setId??null,setMembers:null,current:n.current??null,edited:!!n.edited,previous:null,active:n.current??null,acIdx:-1,acOpen:!1,comparing:!1,newSet:!1},u=f=>c.find(b=>b.id===f||b.presetId===f)??null,y=()=>h.find(f=>f.id===l.setId)??null,d=()=>{let f=y();l.setMembers=f?f.members.slice():null,f||(l.setId=null)};d();let k=n.groupBy??null,T=()=>k&&!l.setId,x=()=>{let f=Ao(c,l,r,o);return T()?Bs(f,k).flatMap(b=>b.presets):f};t.classList.add("pb"),t.innerHTML=`
    <div class="pb-bar">
      <span class="pb-title" id="${s}-title">${N(n.title??"Presets")}</span>
      <span class="pb-count" aria-live="polite"></span>
      <div class="pb-search">
        <input type="search" class="pb-q" role="combobox" aria-autocomplete="list" aria-expanded="false"
          aria-controls="${s}-ac" aria-label="Find a preset" placeholder="Find a preset\u2026" autocomplete="off" spellcheck="false">
        <ul class="pb-ac" id="${s}-ac" role="listbox" aria-label="Suggestions" hidden></ul>
      </div>
      <label class="pb-sort-l"><span class="pb-vh">Sort by</span><select class="pb-sort">${el.map(f=>`<option value="${f.value}">${f.label}</option>`).join("")}</select></label>
    </div>
    <div class="pb-sets" role="group" aria-label="Sets"></div>
    <details class="pb-filters"><summary>Filters</summary><div class="pb-rail"></div></details>
    <div class="pb-chips"></div>
    <div class="pb-quick"></div>
    <ul class="pb-list" id="${s}-list" role="listbox" tabindex="0" aria-labelledby="${s}-title"></ul>
    <section class="pb-now" aria-label="Now playing"></section>`;let $=f=>t.querySelector(f),w=$(".pb-q"),S=$(".pb-ac"),z=$(".pb-sort"),P=$(".pb-sets"),V=$(".pb-filters"),K=$(".pb-rail"),H=$(".pb-chips"),ie=$(".pb-quick"),D=$(".pb-list"),te=$(".pb-now"),be=$(".pb-count");z.value=l.sort,n.compact&&t.classList.add("pb-compact");function W(){let f=(b,A,C)=>`<button type="button" class="pb-set" aria-pressed="${l.setId===b}" data-set="${N(b??"")}">${N(A)}${C!=null?` <span class="pb-n">${C}</span>`:""}</button>`;P.innerHTML=f(null,"All presets",c.length)+h.map(b=>f(b.id,b.title,b.members.length)).join("")+(n.onNewSet?l.newSet?'<form class="pb-newset"><label><span class="pb-vh">Name of the new set</span><input class="pb-newset-name" placeholder="Name the set" required></label><button type="submit" class="pb-btn">Make the set</button><button type="button" class="pb-btn quiet" data-cancel-set>Cancel</button></form>':'<button type="button" class="pb-set pb-add" data-newset>+ New set</button>':"")}function ve(){let f=[],b=c.filter(C=>C.favourite).length;if(b&&f.push(`<div class="pb-group"><span class="pb-glabel">Close at hand</span><div class="pb-vals"><button type="button" class="pb-val" aria-pressed="${l.favOnly}" data-fav>\u2605 Favourites <span class="pb-n">${b}</span></button></div></div>`),c.some(C=>C.rating)){let C=[Dt,4,3,2,1];f.push(`<div class="pb-group"><span class="pb-glabel">Rating</span><div class="pb-vals">${C.map(F=>`<button type="button" class="pb-val" aria-pressed="${l.minRating===F}" data-rating="${F}" aria-label="${F===Dt?"5 stars":F+" stars and up"}">${"\u2605".repeat(F)}${F===Dt?"":"+"}</button>`).join("")}</div></div>`)}for(let C of r){let F=Fs(c,l,C,o,r);F.length<(C.key==="tags"?1:2)&&!l.sel[C.key]?.size||f.push(`<div class="pb-group"><span class="pb-glabel">${N(C.label)}</span><div class="pb-vals">${F.map(ae=>{let j=!!l.sel[C.key]?.has(ae.value),ce=C.key==="tags"&&o?o(ae.value):null;return`<button type="button" class="pb-val" aria-pressed="${j}" ${!j&&!ae.count?"disabled":""} data-f="${N(C.key)}" data-v="${N(ae.value)}"${ce?.gloss?` title="${N(ce.gloss)}"`:""}>${N(ae.label)} <span class="pb-n">${ae.count}</span></button>`}).join("")}</div></div>`)}K.innerHTML=f.join("")||'<p class="pb-hint">Nothing to filter by yet: presets say more about themselves once they are saved in the library.</p>';let A=fe().length;V.querySelector("summary").textContent=A?`Filters \xB7 ${A}`:"Filters"}function fe(){let f=[];l.favOnly&&f.push({k:"Close at hand",v:"Favourites",clear:"fav"}),l.minRating&&f.push({k:"Rating",v:l.minRating===Dt?"5 stars":`${l.minRating} stars and up`,clear:"rating"});for(let b of r)for(let A of l.sel[b.key]??[])f.push({k:b.label,v:Bt(b,A),clear:`f:${b.key}:${A}`});return f}function le(){let f=fe();H.innerHTML=f.length?f.map(b=>`<span class="pb-chip"><span class="pb-k">${N(b.k)}</span> ${N(b.v)}<button type="button" aria-label="Remove the filter ${N(b.k)}: ${N(b.v)}" data-clear="${N(b.clear)}">\xD7</button></span>`).join("")+'<button type="button" class="pb-btn quiet" data-clear="all">Clear all</button>':""}function E(){if(Ns(l)||l.setId){ie.innerHTML="";return}let f=c.filter(C=>C.favourite),b=p.map(u).filter(C=>C&&!C.favourite),A=(C,F)=>F.length?`<div class="pb-qrow"><span class="pb-glabel">${C}</span>${F.slice(0,6).map(ae=>`<button type="button" class="pb-qp" data-choose="${N(ae.id)}" aria-current="${ae.id===l.current}">${ae.favourite?'<span aria-hidden="true">\u2605 </span>':""}${N(ae.title)}</button>`).join("")}</div>`:"";ie.innerHTML=A("Favourites",f)+A("Recent",b)}let q=f=>i.flatMap(b=>tt(f,b).map(A=>Bt(r.find(C=>C.key===b),A)));function M(f){let b=[f.title,...q(f)];return f.rating&&b.push(`${f.rating} of 5 stars`),f.favourite&&b.push("favourite"),f.id===l.current&&b.push(l.edited?"playing now, edited":"playing now"),b.join(", ")}function I(){let f=x();if(be.textContent=f.length===c.length?`${c.length}`:`${f.length} of ${c.length}`,!f.length){D.innerHTML=`<li class="pb-empty" role="presentation">${c.length?l.setId&&!Ns(l)?"This set is empty. Choose presets in All presets and add them.":"No preset matches. Try fewer words or filters.":N(n.emptyHint??"No presets yet. Save one and it shows here.")}</li>`,D.removeAttribute("aria-activedescendant");return}f.some(A=>A.id===l.active)||(l.active=(f.find(A=>A.id===l.current)??f[0]).id);let b=A=>{let C=A.id===l.current,F=q(A).join(" \xB7 "),ae=A.rating?`<span class="pb-stars" aria-hidden="true">${"\u2605".repeat(A.rating)}<span class="off">${"\u2605".repeat(Dt-A.rating)}</span></span>`:"";return`<li role="option" id="${s}-o-${N(A.id)}" data-id="${N(A.id)}" aria-selected="${A.id===l.active}" aria-label="${N(M(A))}" class="pb-row${C?" cur":""}${A.id===l.active?" active":""}"><span class="pb-name">${A.favourite?'<span class="pb-fav" aria-hidden="true">\u2605</span>':""}${nl(A.title,l.q)}${C&&l.edited?' <span class="pb-edited" aria-hidden="true">edited</span>':""}</span><span class="pb-facts" aria-hidden="true">${N(F)}${C?(F?" \xB7 ":"")+"playing now":""}${A.versions>1?` \xB7 ${A.versions} versions`:""}</span>`+(A.tags?.length?`<span class="pb-tags" aria-hidden="true">${A.tags.map(j=>`<span class="pb-tag">${N(j)}</span>`).join("")}</span>`:"")+ae+"</li>"};D.innerHTML=T()?Bs(f,k).map((A,C)=>`<li role="group" class="pb-grp" aria-labelledby="${s}-g-${C}"><div class="pb-ghead" id="${s}-g-${C}">${N(A.label)} <span class="pb-n">${A.presets.length}</span></div><ul role="none" class="pb-sub">${A.presets.map(b).join("")}</ul></li>`).join(""):f.map(b).join(""),D.setAttribute("aria-activedescendant",`${s}-o-${l.active}`)}function O(){let f=l.current?u(l.current):null;if(!f){te.innerHTML='<p class="pb-hint">Choose a preset to hear it.</p>';return}let b=y(),A=b&&(b.members.includes(f.presetId??f.id)||b.members.includes(f.id)),C=b&&A?b.members.indexOf(f.presetId??f.id):-1,F=o?(f.tags??[]).map(j=>({t:j,term:o(j)})).filter(j=>j.term):[],ae=[...new Set([...c.flatMap(j=>j.tags??[]),...n.suggestWords??[]])];te.innerHTML=`<div class="pb-now-head"><span class="pb-now-name">${N(f.title)}</span>${l.edited?'<span class="pb-edited">edited, not saved</span>':""}`+(n.onFavourite?`<button type="button" class="pb-btn pb-star${f.favourite?" on":""}" aria-pressed="${f.favourite}" data-fav-toggle>${f.favourite?"\u2605 Favourite":"\u2606 Favourite"}</button>`:"")+`</div><p class="pb-now-facts">${N([...q(f),f.piece&&!i.includes("piece")?`from ${f.piece}`:""].filter(Boolean).join(" \xB7 "))}</p>`+(n.onRate?`<div class="pb-rate" role="group" aria-label="Rating">${[1,2,3,4,5].map(j=>`<button type="button" class="pb-r${j<=(f.rating??0)?" on":""}" aria-pressed="${j===f.rating}" aria-label="${j} star${j>1?"s":""}" data-rate="${j}">\u2605</button>`).join("")}`+(f.rating?'<button type="button" class="pb-btn quiet" data-rate="0">No rating</button>':"")+"</div>":"")+`<div class="pb-words"><span class="pb-glabel">Words</span>${(f.tags??[]).map(j=>`<span class="pb-tag">${N(j)}${n.onTags?`<button type="button" aria-label="Take away the word ${N(j)}" data-untag="${N(j)}">\xD7</button>`:""}</span>`).join("")||'<span class="pb-hint">none yet</span>'}`+(n.onTags?`<form class="pb-tagform"><label><span class="pb-vh">Add a word for this preset</span><input class="pb-tagin" list="${s}-words" placeholder="Add a word" maxlength="40"></label><datalist id="${s}-words">${ae.map(j=>`<option value="${N(j)}">`).join("")}</datalist></form>`:"")+"</div>"+(F.length?`<dl class="pb-terms">${F.map(({t:j,term:ce})=>`<div><dt>${N(ce.label??j)}${ce.fr?` <span lang="fr-CA">(${N(ce.fr)})</span>`:""}</dt><dd>${N(ce.gloss??"")}${ce.url?` <a href="${N(ce.url)}" target="_blank" rel="noopener">More about it</a>`:""}</dd></div>`).join("")}</dl>`:"")+(b&&n.onSetMembers?`<div class="pb-inset"><span class="pb-glabel">${N(b.title)}</span>${A?`<span>${C+1} of ${b.members.length}</span><button type="button" class="pb-btn quiet" data-move="-1" aria-label="Earlier in the set">\u2191</button><button type="button" class="pb-btn quiet" data-move="1" aria-label="Later in the set">\u2193</button><button type="button" class="pb-btn" data-inset>Take out of the set</button>`:'<button type="button" class="pb-btn" data-inset>Add to the set</button>'}</div>`:"")+(l.previous?`<p class="pb-hint">Hold <kbd>B</kbd>, or press and hold <button type="button" class="pb-btn quiet" data-compare>Compare</button>, to hear ${N(u(l.previous)?.title??"the one before")}.</p>`:"")}function B(){let f=l.acOpen?To(c,l,r,o):[];if(S._items=f,w.setAttribute("aria-expanded",String(f.length>0)),!f.length){S.hidden=!0,S.innerHTML="",w.removeAttribute("aria-activedescendant");return}S.hidden=!1,S.innerHTML=f.map((b,A)=>`<li role="option" id="${s}-ac-${A}" aria-selected="${A===l.acIdx}" data-ac="${A}" class="${A===l.acIdx?"active":""}"><span>${N(b.label)}</span><span class="pb-k">${N(b.facetLabel)}${b.term&&re(b.term.label??"")!==re(b.value)?" \xB7 "+N(b.term.label):""}</span><span class="pb-n">${b.count}</span></li>`).join(""),l.acIdx>=0?w.setAttribute("aria-activedescendant",`${s}-ac-${l.acIdx}`):w.removeAttribute("aria-activedescendant")}function L(){W(),ve(),le(),E(),I(),O()}function he(f,b){if(!f)return;f.id!==l.current&&(l.previous=l.current,l.current=f.id,l.edited=!1,p=[f.id,...p.filter(C=>C!==f.id)].slice(0,8),n.onRecent&&n.onRecent(p.slice())),l.active=f.id,n.onChoose&&n.onChoose(f,{how:b}),E(),I(),O();let A=D.querySelector(`[data-id="${qe(f.id)}"]`);A&&A.scrollIntoView&&A.scrollIntoView({block:"nearest"})}let qe=f=>String(f).replace(/["\\]/g,"\\$&");function ke(f,{to:b}={}){let A=x();if(!A.length)return;let C;if(b==="first")C=A[0];else if(b==="last")C=A[A.length-1];else{let F=A.findIndex(ae=>ae.id===l.active);C=A[Math.max(0,Math.min(A.length-1,F<0?0:F+f))]}a?he(C,"move"):(l.active=C.id,I())}function Me(){if(l.comparing||!l.previous)return;let f=u(l.previous);f&&(l.comparing=!0,t.classList.add("pb-comparing"),n.onChoose&&n.onChoose(f,{how:"compare"}))}function it(){if(!l.comparing)return;l.comparing=!1,t.classList.remove("pb-comparing");let f=u(l.current);f&&n.onChoose&&n.onChoose(f,{how:"compare-end"})}function qn(f,b){let A=l.sel[f]??(l.sel[f]=new Set);A.has(b)?A.delete(b):A.add(b),L()}w.addEventListener("input",()=>{l.q=w.value,l.acOpen=!0,l.acIdx=-1,B(),ve(),le(),E(),I()}),w.addEventListener("focus",()=>{l.q&&(l.acOpen=!0,B())}),w.addEventListener("blur",()=>setTimeout(()=>{l.acOpen=!1,B()},150)),w.addEventListener("keydown",f=>{let b=S._items??[];if(f.key==="ArrowDown")f.preventDefault(),l.acOpen&&b.length&&l.acIdx<b.length-1?(l.acIdx++,B()):(l.acOpen=!1,B(),D.focus());else if(f.key==="ArrowUp"&&l.acOpen&&b.length)f.preventDefault(),l.acIdx=Math.max(-1,l.acIdx-1),B();else if(f.key==="Enter"){f.preventDefault();let A=b[l.acIdx];if(A)lt(A);else{let C=x()[0];C&&(he(C,"enter"),D.focus())}}else f.key==="Escape"&&(l.acOpen&&b.length?(l.acOpen=!1,B()):w.value&&(w.value="",l.q="",L()))});function lt(f){(l.sel[f.facet]??(l.sel[f.facet]=new Set)).add(f.value),w.value="",l.q="",l.acOpen=!1,l.acIdx=-1,B(),L(),w.focus()}return S.addEventListener("mousedown",f=>{let b=f.target.closest("[data-ac]");b&&(f.preventDefault(),lt((S._items??[])[+b.getAttribute("data-ac")]))}),z.addEventListener("change",()=>{l.sort=z.value,I()}),P.addEventListener("click",f=>{if(f.target.closest("[data-newset]")){l.newSet=!0,W();let C=P.querySelector(".pb-newset-name");C&&C.focus();return}if(f.target.closest("[data-cancel-set]")){l.newSet=!1,W();return}let b=f.target.closest("[data-set]");if(!b)return;let A=b.getAttribute("data-set")||null;l.setId=A,d(),n.onSetChoose&&n.onSetChoose(A),L()}),P.addEventListener("submit",f=>{f.preventDefault();let b=P.querySelector(".pb-newset-name")?.value.trim();l.newSet=!1,b&&n.onNewSet&&n.onNewSet(b,l.current?[u(l.current)?.presetId??l.current]:[]),W()}),K.addEventListener("click",f=>{let b=f.target.closest("button");if(!(!b||b.disabled)){if(b.hasAttribute("data-fav")){l.favOnly=!l.favOnly,L();return}if(b.hasAttribute("data-rating")){let A=+b.getAttribute("data-rating");l.minRating=l.minRating===A?0:A,L();return}b.hasAttribute("data-f")&&qn(b.getAttribute("data-f"),b.getAttribute("data-v"))}}),H.addEventListener("click",f=>{let b=f.target.closest("[data-clear]");if(!b)return;let A=b.getAttribute("data-clear");if(A==="all")l.sel={},l.favOnly=!1,l.minRating=0,l.q="",w.value="";else if(A==="fav")l.favOnly=!1;else if(A==="rating")l.minRating=0;else if(A.startsWith("f:")){let C=A.slice(2),F=C.indexOf(":");l.sel[C.slice(0,F)]?.delete(C.slice(F+1))}L(),w.focus()}),ie.addEventListener("click",f=>{let b=f.target.closest("[data-choose]");b&&he(u(b.getAttribute("data-choose")),"quick")}),D.addEventListener("click",f=>{let b=f.target.closest("[role=option]");b&&he(u(b.getAttribute("data-id")),"click")}),D.addEventListener("dblclick",f=>{let b=f.target.closest("[role=option]");if(b){let A=u(b.getAttribute("data-id"));he(A,"enter"),n.onDone&&n.onDone(A)}}),D.addEventListener("keydown",f=>{if(f.key==="ArrowDown")f.preventDefault(),ke(1);else if(f.key==="ArrowUp")f.preventDefault(),ke(-1);else if(f.key==="Home")f.preventDefault(),ke(0,{to:"first"});else if(f.key==="End")f.preventDefault(),ke(0,{to:"last"});else if(f.key==="Enter"||f.key===" "&&!a){f.preventDefault();let b=u(l.active);b&&(he(b,"enter"),n.onDone&&n.onDone(b))}else(f.key==="b"||f.key==="B")&&!f.metaKey&&!f.ctrlKey&&!f.altKey?(f.preventDefault(),f.repeat||Me()):f.key.length===1&&/\S/.test(f.key)&&!f.metaKey&&!f.ctrlKey&&!f.altKey&&(f.preventDefault(),w.focus(),w.value+=f.key,l.q=w.value,l.acOpen=!0,B(),ve(),le(),E(),I())}),D.addEventListener("keyup",f=>{(f.key==="b"||f.key==="B")&&it()}),D.addEventListener("blur",it),te.addEventListener("click",f=>{let b=u(l.current);if(!b)return;if(f.target.closest("[data-fav-toggle]")){b.favourite=!b.favourite,n.onFavourite&&n.onFavourite(b,b.favourite),L();return}let A=f.target.closest("[data-rate]");if(A){let j=+A.getAttribute("data-rate");b.rating=j===b.rating?0:j,n.onRate&&n.onRate(b,b.rating),ve(),I(),O();return}let C=f.target.closest("[data-untag]");if(C){let j=C.getAttribute("data-untag");b.tags=(b.tags??[]).filter(ce=>re(ce)!==re(j)),n.onTags&&n.onTags(b,{add:[],remove:[j]}),L();return}let F=y();if(F&&f.target.closest("[data-inset]")){let j=b.presetId??b.id,ce=F.members.includes(j)||F.members.includes(b.id);F.members=ce?F.members.filter(Ye=>Ye!==j&&Ye!==b.id):[...F.members,j],d(),n.onSetMembers&&n.onSetMembers(F,F.members.slice()),L();return}let ae=f.target.closest("[data-move]");if(F&&ae){let j=b.presetId??b.id,ce=F.members.indexOf(j),Ye=ce+Number(ae.getAttribute("data-move"));if(ce<0||Ye<0||Ye>=F.members.length)return;[F.members[ce],F.members[Ye]]=[F.members[Ye],F.members[ce]],d(),n.onSetMembers&&n.onSetMembers(F,F.members.slice()),I(),O();return}}),te.addEventListener("pointerdown",f=>{f.target.closest("[data-compare]")&&Me()}),te.addEventListener("pointerup",it),te.addEventListener("pointerleave",it),te.addEventListener("submit",f=>{f.preventDefault();let b=u(l.current),C=te.querySelector(".pb-tagin")?.value.trim().replace(/^#/,"").slice(0,40);!b||!C||((b.tags??[]).some(F=>re(F)===re(C))||(b.tags=[...b.tags??[],C],n.onTags&&n.onTags(b,{add:[C],remove:[]})),L(),te.querySelector(".pb-tagin")?.focus())}),L(),{setPresets(f){c=(f??[]).slice(),L()},getPresets:()=>c.slice(),setCurrent(f,{edited:b=!1}={}){let A=u(f);A&&A.id!==l.current?(l.previous=l.current,l.current=A.id,l.active=A.id):A||(l.current=f),l.edited=!!b,E(),I(),O()},setEdited(f){l.edited=!!f,I(),O()},setSets(f,b=l.setId){h=(f??[]).map(A=>({...A,members:(A.members??[]).slice()})),l.setId=b,d(),L()},setRecent(f){p=(f??[]).slice(),E()},step(f=1){let b=$o(x(),l.current,f);return b&&he(b,"step"),b},position(){let f=x();return{index:f.findIndex(b=>b.id===l.current),count:f.length,set:y()?.title??null}},focus(){D.focus()},focusSearch(){w.focus()},getState:()=>({q:l.q,sel:Object.fromEntries(Object.entries(l.sel).map(([f,b])=>[f,[...b]])),favOnly:l.favOnly,minRating:l.minRating,sort:l.sort,setId:l.setId,current:l.current,edited:l.edited}),destroy(){t.innerHTML="",t.classList.remove("pb","pb-compact","pb-comparing")}}}var sl={"fieldwork-study":"a Fieldwork study","menagerie-preset":"a Menagerie sound","consort-arrangement":"a Consort arrangement","vane-preset":"a Vane preset","enkerli-take":"a take",json:"a JSON file Menagerie doesn't know",unknown:"not a sound file (no JSON in it)"},rl=t=>sl[t]??`a "${t}" file`;function Ds(t){let e=ko(t);if(e==="menagerie-preset"){let n=null;try{n=It(JSON.parse(t))}catch{n=null}if(!n)return{ok:!1,kind:e,what:"a Menagerie sound",why:"its settings are missing or damaged"};try{return{ok:!0,kind:e,preset:xe(n),name:n.name??"sound"}}catch(s){return{ok:!1,kind:e,what:"a Menagerie sound",why:s.message}}}if(e==="fieldwork-study")try{let n=un(JSON.parse(t));return{ok:!0,kind:e,preset:n,name:n.name}}catch(n){return{ok:!1,kind:e,what:"a Fieldwork study",why:n.message}}return{ok:!1,kind:e,what:rl(e)}}function Io(t,e,n){let s=e.why?`, but ${e.why}`:"";return`${t} is ${e.what}${s}. The sound is still ${n}. Menagerie opens its own sound files (.preset.json) and Fieldwork studies.`}var Co=[{id:"dio-smoothie-2026-11-29",title:"Dio Smoothie",about:"A breath line, three phrases (Nov 29)",rows:[[300,225,0,64],[300,177,74,64],[300,209,0],[300,145,67,97],[345,176,2,127],[518,226,0,64],[518,178,74,64],[518,210,0],[518,146,69,53],[522,129,67,1],[525,176,2,46],[550,176,2,46],[573,176,2,39],[613,176,2,33],[666,176,2,17],[706,176,2,7],[735,130,69,1],[736,176,2,0],[892,225,0,64],[892,177,74,64],[892,209,0],[892,145,65,53],[1040,129,65,1],[1044,176,2,0],[1219,225,0,64],[1219,177,74,64],[1219,209,0],[1219,145,62,30],[1264,176,2,30],[1282,176,2,26],[1298,176,2,23],[1316,176,2,21],[1370,226,0,64],[1370,178,74,64],[1370,210,0],[1370,146,66,5],[1373,130,66,1],[1374,129,62,1],[1377,176,2,0],[1542,225,0,64],[1542,177,74,64],[1542,209,0],[1542,145,67,90],[1558,176,2,85],[1688,176,2,16],[1721,129,67,1],[1726,176,2,0],[1888,225,0,64],[1888,177,74,64],[1888,209,0],[1888,145,72,97],[1921,176,2,90],[1937,176,2,90],[2020,176,2,53],[2070,226,0,64],[2070,178,74,64],[2070,210,0],[2070,146,74,71],[2074,129,72,1],[2142,176,2,119],[2298,176,2,23],[2320,176,2,19],[2360,176,2,10],[2395,176,2,7],[2465,130,74,1],[2474,176,2,0],[2900,176,2,127],[2902,225,0,64],[2902,177,74,64],[2902,209,0],[2902,145,62,127],[3084,226,0,64],[3084,178,74,64],[3084,210,0],[3084,146,65,92],[3091,129,62,1],[3123,176,2,65],[3160,176,2,71],[3178,176,2,65],[3276,176,2,10],[3298,130,65,1],[3301,176,2,0],[3424,225,0,64],[3424,177,74,64],[3424,209,0],[3424,145,67,103],[3468,176,2,119],[3585,129,67,1],[3588,176,2,0],[3758,225,0,64],[3758,177,74,64],[3758,209,0],[3758,145,65,97],[3799,176,2,85],[3895,176,2,46],[3897,226,0,64],[3897,178,74,64],[3897,210,0],[3897,146,62,46],[3902,129,65,1],[3923,176,2,39],[3985,176,2,46],[4013,176,2,53],[4046,176,2,46],[4101,176,2,30],[4138,130,62,1],[4143,176,2,0],[4257,225,0,64],[4257,177,74,64],[4257,209,0],[4257,145,50,90],[4268,176,2,90],[4308,176,2,108],[4451,176,2,26],[4469,176,2,23],[4532,176,2,26],[4549,176,2,30],[4652,176,2,23],[4680,176,2,21],[4779,176,2,10],[4819,176,2,8],[4834,176,2,7],[4995,129,50,1],[5002,176,2,0],[5422,176,2,127],[5422,225,0,64],[5422,177,74,64],[5422,209,0],[5422,145,69,127],[5603,226,0,64],[5603,178,74,64],[5603,210,0],[5603,146,72,115],[5608,129,69,1],[5624,176,2,97],[5661,176,2,85],[5798,130,72,1],[5818,176,2,0],[5920,225,0,64],[5920,177,74,64],[5920,209,0],[5920,145,67,85],[5970,176,2,119],[6030,176,2,103],[6083,176,2,108],[6101,226,0,64],[6101,178,74,64],[6101,210,0],[6101,146,70,108],[6106,129,67,1],[6115,176,2,113],[6258,176,2,19],[6286,130,70,1],[6291,176,2,0],[6401,176,2,78],[6401,225,0,64],[6401,177,74,64],[6401,209,0],[6401,145,62,78],[6468,176,2,108],[6508,176,2,103],[6521,176,27,23],[6527,176,2,97],[6547,226,0,64],[6547,178,74,64],[6547,210,0],[6547,146,65,97],[6552,129,62,1],[6571,176,2,90],[6642,176,2,85],[6693,176,2,78],[6798,130,65,1],[6823,176,2,0],[6910,225,0,64],[6910,177,74,64],[6910,209,0],[6910,145,60,71],[6918,176,2,65],[6989,176,2,85],[7001,176,27,13],[7069,176,2,78],[7101,176,2,85],[7124,226,0,64],[7124,178,74,64],[7124,210,0],[7124,146,62,85],[7130,129,60,1],[7145,176,2,90],[7189,176,2,85],[7304,176,2,23],[7334,176,2,17],[7359,176,2,14],[7384,176,2,10],[7430,176,2,8],[7469,176,2,7],[7506,225,0,64],[7506,177,74,64],[7506,209,0],[7506,145,50,7],[7511,130,62,1],[7526,129,50,1],[7529,176,2,0],[7636,225,0,64],[7636,177,74,64],[7636,209,0],[7636,145,38,97],[7652,176,2,90],[7672,176,2,97],[7775,226,0,64],[7775,178,74,64],[7775,210,0],[7775,146,50,56],[7782,129,38,1],[7795,176,2,46],[7848,176,2,53],[7890,176,2,46],[7946,225,0,64],[7946,177,74,64],[7946,209,0],[7946,145,38,46],[7951,130,50,1],[8010,176,2,53],[8041,176,2,65],[8095,176,2,71],[8176,176,2,65],[8214,176,2,65],[8256,176,2,53],[8309,176,2,46],[8343,176,2,39],[8371,176,2,33],[8392,176,2,30],[8417,176,2,26],[8434,176,2,23],[8473,176,2,17],[8491,176,2,16],[8548,176,2,12],[8568,176,2,10],[8627,176,2,8],[8694,176,2,3],[8787,129,38,1],[8795,176,2,0],[9524,176,27,4],[9674,176,27,0]]},{id:"exquelsh-2026-11-29",title:"Exquelsh, first take",about:"Low MPE notes with pressure and slides (Nov 29)",rows:[[300,225,0,64],[300,177,74,63],[300,145,43,33],[399,177,74,64],[481,209,66],[504,209,67],[527,209,68],[632,209,63],[736,209,52],[762,226,0,64],[762,178,74,63],[762,146,48,9],[829,209,60],[864,178,74,64],[876,209,61],[898,209,62],[922,209,63],[968,209,64],[992,210,53],[1049,209,65],[1049,210,57],[1073,210,58],[1096,209,64],[1154,210,61],[1235,210,68],[1305,210,70],[1363,210,71],[1386,210,72],[1456,210,73],[1526,210,71],[1533,227,0,64],[1533,179,74,63],[1533,147,49,11],[1537,209,63],[1549,210,70],[1560,209,62],[1584,210,72],[1595,178,74,70],[1607,210,73],[1630,209,65],[1630,179,74,64],[1642,210,75],[1653,178,74,71],[1665,211,38],[1677,210,77],[1711,210,78],[1711,211,41],[1734,209,62],[1734,178,74,74],[1746,210,79],[1746,211,42],[1769,209,64],[1781,178,74,76],[1781,211,44],[1816,209,63],[1816,178,74,77],[1816,211,43],[1839,178,74,78],[1851,209,61],[1851,210,78],[1863,211,42],[1874,209,62],[1874,210,79],[1885,178,74,77],[1897,209,61],[1897,211,41],[1920,210,78],[1955,209,61],[1967,178,74,78],[1979,210,76],[1990,209,59],[2002,178,74,79],[2013,211,40],[2025,178,74,78],[2048,211,39],[2071,210,75],[2071,211,38],[2094,211,37],[2118,210,74],[2118,211,38],[2129,209,58],[2164,210,75],[2164,211,39],[2199,209,57],[2222,209,56],[2245,178,74,79],[2269,209,55],[2280,178,74,81],[2292,211,36],[2304,209,56],[2327,178,74,84],[2327,210,75],[2327,211,38],[2339,209,55],[2350,210,74],[2361,209,56],[2361,211,37],[2373,210,73],[2385,178,74,88],[2396,210,74],[2454,178,74,96],[2454,210,70],[2489,209,48],[2489,178,74,95],[2513,210,72],[2524,178,74,91],[2547,178,74,92],[2547,211,52],[2570,210,73],[2582,178,74,91],[2605,209,37],[2605,210,74],[2605,211,51],[2640,177,74,65],[2640,209,39],[2652,211,52],[2675,210,73],[2686,211,54],[2698,209,32],[2721,225,72,63],[2721,209,33],[2721,178,74,91],[2745,211,56],[2780,177,74,83],[2780,209,29],[2803,210,72],[2826,178,74,90],[2838,211,50],[2861,178,74,88],[2872,177,74,64],[2884,178,74,87],[2884,210,71],[2907,225,0,64],[2907,178,74,86],[2919,210,71],[2942,210,70],[2954,211,28],[2965,210,69],[2989,209,63],[3035,209,64],[3035,211,26],[3058,227,0,64],[3070,178,74,64],[3070,211,27],[3081,209,67],[3081,179,74,12],[3093,210,55],[3105,179,74,11],[3128,210,54],[3140,211,31],[3151,209,68],[3163,179,74,10],[3174,210,53],[3186,211,30],[3197,210,52],[3197,179,74,10],[3209,211,29],[3232,210,50],[3232,211,28],[3244,209,67],[3244,226,0,64],[3244,227,0,64],[3256,179,74,10],[3256,211,27],[3290,177,74,62],[3302,211,26],[3314,177,74,61],[3314,179,74,13],[3337,177,74,60],[3441,177,74,49],[3453,210,14],[3465,177,74,50],[3488,225,0,64],[3499,211,0],[3522,177,74,47],[3534,179,74,47],[3544,131,49,1],[3546,210,2],[3555,130,48,17],[3569,225,0,64],[3592,177,74,60],[3592,209,2],[3595,129,43,12],[3611,225,0,64],[3611,177,74,63],[3611,209,0],[3611,145,43,1],[3708,177,74,64],[3712,129,43,1],[4459,225,0,64],[4459,177,74,63],[4459,145,54,6],[4478,226,0,64],[4478,178,74,63],[4478,146,41,11],[4506,227,0,64],[4506,179,74,63],[4506,211,0],[4506,147,46,1],[4514,228,0,64],[4514,180,74,63],[4514,148,36,27],[4556,177,74,64],[4559,181,74,63],[4559,149,42,1],[4579,178,74,64],[4602,179,74,64],[4614,180,74,64],[4626,210,51],[4649,209,70],[4660,181,74,64],[4672,209,71],[4683,210,57],[4695,209,72],[4695,213,9],[4718,210,58],[4718,213,10],[4742,209,74],[4742,210,57],[4742,211,46],[4765,209,75],[4765,211,47],[4765,212,62],[4788,209,74],[4788,211,48],[4811,210,58],[4823,209,75],[4823,211,50],[4823,212,66],[4834,210,59],[4846,211,51],[4846,213,19],[4881,212,64],[4881,213,21],[4893,209,76],[4893,210,61],[4904,211,50],[4904,213,22],[4939,212,61],[4951,210,60],[4951,211,49],[4951,213,23],[4974,209,77],[4974,212,62],[4985,213,24],[4997,210,58],[5009,209,76],[5009,211,48],[5009,212,60],[5009,213,23],[5032,213,24],[5043,211,47],[5043,212,61],[5055,213,23],[5067,209,75],[5067,211,46],[5078,210,56],[5078,212,62],[5078,213,24],[5102,210,57],[5102,213,25],[5136,213,24],[5148,209,74],[5148,211,45],[5148,212,61],[5194,209,73],[5206,212,58],[5218,209,74],[5229,211,44],[5241,209,75],[5241,210,56],[5253,178,74,66],[5253,213,23],[5264,210,55],[5264,211,42],[5299,210,54],[5310,178,74,71],[5310,212,57],[5322,210,55],[5322,211,41],[5345,209,74],[5345,212,58],[5357,213,27],[5369,210,53],[5380,211,40],[5392,210,52],[5403,209,72],[5415,211,38],[5415,212,56],[5415,213,29],[5438,209,73],[5438,178,74,81],[5450,210,50],[5461,212,57],[5461,213,30],[5473,210,49],[5484,209,72],[5496,212,57],[5508,211,37],[5519,212,56],[5531,209,71],[5531,213,31],[5554,210,41],[5554,213,32],[5566,178,74,105],[5578,210,42],[5601,209,68],[5601,178,74,106],[5601,213,29],[5613,211,36],[5613,212,56],[5624,210,44],[5624,213,28],[5635,211,37],[5647,209,67],[5647,210,43],[5647,212,54],[5670,178,74,112],[5682,212,53],[5682,213,26],[5694,209,65],[5694,178,74,113],[5705,228,36,64],[5705,213,27],[5740,212,54],[5763,178,74,115],[5763,210,42],[5763,181,74,60],[5763,213,24],[5775,228,44,64],[5775,212,55],[5786,209,64],[5786,210,41],[5798,178,74,115],[5798,181,74,63],[5798,213,26],[5810,211,36],[5833,178,74,115],[5845,209,63],[5845,210,40],[5856,213,21],[5868,212,56],[5891,209,63],[5903,211,37],[5903,181,74,59],[5914,209,62],[5938,211,36],[5938,213,25],[5949,210,55],[5972,211,36],[5972,181,74,64],[5995,228,0,64],[5995,213,32],[6019,211,34],[6042,209,55],[6054,213,28],[6065,211,35],[6077,209,54],[6077,178,74,21],[6077,212,64],[6089,210,25],[6111,178,74,22],[6123,209,53],[6123,211,34],[6123,212,63],[6146,211,33],[6146,212,62],[6146,213,22],[6158,178,74,21],[6158,210,20],[6193,225,96,63],[6205,211,31],[6205,212,58],[6228,209,55],[6228,213,21],[6263,209,58],[6263,211,32],[6263,212,50],[6274,225,0,64],[6286,211,31],[6286,212,49],[6297,229,0,64],[6297,213,28],[6320,211,32],[6332,209,64],[6332,212,49],[6344,210,12],[6344,211,31],[6344,213,30],[6355,209,65],[6355,226,0,64],[6402,178,74,107],[6402,212,45],[6414,209,66],[6436,209,67],[6448,211,32],[6448,212,41],[6483,213,20],[6495,209,65],[6506,212,45],[6506,213,19],[6530,209,66],[6530,181,74,57],[6541,213,21],[6576,211,33],[6588,209,65],[6588,181,74,64],[6599,228,0,64],[6611,209,66],[6611,210,6],[6611,211,34],[6622,212,56],[6634,209,67],[6646,210,10],[6646,211,33],[6646,180,74,73],[6646,213,8],[6657,212,55],[6669,213,9],[6680,209,66],[6692,212,53],[6692,181,74,59],[6704,180,74,78],[6715,212,52],[6715,213,12],[6739,181,74,64],[6750,211,34],[6762,178,74,64],[6762,212,48],[6773,211,33],[6796,212,49],[6796,213,19],[6808,209,65],[6808,210,30],[6808,211,32],[6831,226,0,64],[6831,178,74,61],[6831,180,74,64],[6831,213,22],[6855,228,0,64],[6866,229,0,64],[6878,178,74,52],[6913,213,12],[6923,133,42,51],[6924,227,123,63],[6924,211,6],[6932,131,46,47],[6936,180,74,64],[6936,212,0],[6941,132,36,28],[6947,178,74,62],[6947,210,1],[6948,130,41,17],[6959,225,82,63],[6959,209,17],[6966,129,54,59],[8123,225,0,64],[8123,177,74,63],[8123,209,0],[8123,145,56,1],[8149,226,0,64],[8149,178,74,63],[8149,210,0],[8149,146,42,1],[8170,227,0,64],[8170,179,74,63],[8170,147,41,19],[8178,130,42,1],[8178,226,0,64],[8178,178,74,63],[8178,146,42,1],[8189,228,0,64],[8189,180,74,63],[8189,148,39,26],[8202,210,4],[8224,177,74,64],[8236,210,4],[8248,178,74,64],[8271,179,74,64],[8294,180,74,64],[8329,209,25],[8364,212,57],[8376,209,26],[8399,177,74,64],[8399,210,22],[8399,212,58],[8410,209,28],[8410,211,59],[8445,209,29],[8445,211,60],[8468,211,61],[8468,212,57],[8480,209,31],[8492,212,58],[8527,210,19],[8538,212,57],[8561,209,30],[8561,211,62],[8573,210,24],[8596,209,30],[8596,211,61],[8619,209,29],[8619,210,24],[8631,211,59],[8643,209,30],[8643,212,54],[8666,209,29],[8666,210,25],[8666,211,58],[8678,212,55],[8689,209,30],[8701,210,24],[8735,210,25],[8759,212,56],[8793,210,22],[8828,211,57],[8863,210,23],[8874,209,31],[8886,210,24],[8886,211,56],[8898,212,56],[8921,209,30],[8933,211,55],[8944,210,24],[8956,211,56],[8979,211,55],[8979,212,55],[9003,210,23],[9049,212,56],[9084,212,57],[9095,210,24],[9165,210,24],[9165,212,58],[9177,178,74,63],[9188,210,23],[9246,210,22],[9258,178,74,62],[9281,211,56],[9293,178,74,63],[9304,211,57],[9304,212,59],[9374,211,58],[9432,210,23],[9444,212,60],[9502,209,31],[9502,178,74,64],[9514,210,24],[9525,209,32],[9525,212,61],[9629,209,33],[9641,210,25],[9688,210,23],[9699,178,74,63],[9722,210,23],[9734,178,74,64],[9745,210,24],[9769,209,36],[9792,178,74,63],[9792,210,23],[9827,209,35],[9827,178,74,64],[9873,178,74,63],[9885,209,35],[9885,210,22],[9885,212,62],[9908,209,36],[9908,212,61],[9920,210,27],[9966,178,74,64],[9978,209,37],[9978,210,26],[10001,209,38],[10001,210,27],[10024,210,26],[10059,209,37],[10070,210,23],[10082,211,58],[10094,209,37],[10094,210,24],[10140,178,74,63],[10140,210,22],[10164,211,57],[10233,178,74,63],[10233,210,24],[10245,211,56],[10268,209,36],[10268,178,74,61],[10280,210,20],[10315,178,74,64],[10326,210,21],[10349,212,60],[10384,210,19],[10396,178,74,64],[10407,209,35],[10407,211,55],[10431,210,22],[10477,209,34],[10546,209,32],[10546,210,22],[10558,211,52],[10570,209,31],[10570,210,21],[10616,178,74,61],[10628,210,15],[10640,209,32],[10663,178,74,64],[10663,211,51],[10674,209,32],[10674,210,18],[10697,210,17],[10721,209,33],[10721,210,18],[10721,227,9,64],[10756,209,32],[10767,178,74,62],[10802,229,0,64],[10802,181,74,63],[10802,213,0],[10802,149,54,1],[10802,210,13],[10814,178,74,63],[10848,210,14],[10848,227,9,64],[10860,209,26],[10860,212,61],[10872,210,15],[10883,209,27],[10906,178,74,64],[10906,181,74,64],[10918,209,29],[10930,210,22],[10953,209,30],[10953,227,0,64],[10953,211,53],[10953,212,62],[10976,209,31],[10976,210,20],[10988,212,61],[10999,211,51],[11011,227,5,64],[11022,210,23],[11046,211,50],[11057,209,32],[11057,210,25],[11057,213,43],[11116,210,30],[11173,209,31],[11197,210,32],[11208,227,0,64],[11208,211,49],[11232,209,30],[11232,213,60],[11255,211,48],[11266,209,31],[11278,211,49],[11290,210,33],[11301,213,64],[11313,209,31],[11371,210,31],[11371,211,48],[11394,210,30],[11394,213,72],[11429,211,47],[11429,213,74],[11452,209,32],[11476,210,21],[11487,213,75],[11498,209,31],[11510,213,74],[11533,213,75],[11557,210,27],[11557,211,47],[11580,213,73],[11592,211,46],[11615,210,29],[11627,209,30],[11649,209,31],[11649,210,30],[11649,213,71],[11719,209,31],[11719,210,21],[11742,211,47],[11789,210,31],[11812,213,71],[11823,209,30],[11835,212,62],[11835,213,72],[11847,209,31],[11870,211,50],[11882,209,30],[11882,210,32],[11917,213,73],[11940,210,21],[11963,209,31],[12033,211,49],[12068,211,48],[12079,210,22],[12091,226,120,63],[12102,211,48],[12102,213,72],[12114,212,63],[12137,211,50],[12149,212,62],[12160,213,71],[12183,210,30],[12195,213,70],[12207,226,123,63],[12207,210,31],[12218,177,74,62],[12218,209,27],[12230,210,30],[12242,177,74,63],[12242,211,47],[12242,213,69],[12265,226,123,63],[12265,210,29],[12277,177,74,64],[12277,209,28],[12277,211,46],[12288,212,61],[12288,213,68],[12311,209,27],[12311,211,44],[12323,178,74,61],[12381,226,115,63],[12381,178,74,61],[12381,210,12],[12391,130,42,48],[12404,209,5],[12404,181,74,70],[12414,129,56,41],[12416,229,127,63],[12416,213,23],[12426,133,54,76],[12474,212,38],[12544,228,0,64],[12555,227,0,64],[12567,211,0],[12590,131,41,1],[12602,180,74,64],[12648,212,3],[12652,132,39,10]]},{id:"exquelsh-2026-12-05",title:"Exquelsh, second take",about:"Four long MPE notes with wide bends (Dec 5)",rows:[[300,177,74,63],[300,209,0],[300,145,43,1],[328,209,1],[351,177,74,64],[440,226,0,64],[440,178,74,63],[440,210,0],[440,146,36,1],[491,226,0,64],[491,178,74,64],[560,209,25],[572,226,0,64],[583,209,24],[618,209,25],[618,210,1],[642,210,2],[653,226,0,64],[665,209,26],[677,210,3],[699,225,0,64],[699,209,27],[711,210,4],[723,225,0,64],[734,209,28],[746,225,0,64],[746,226,0,64],[769,225,0,64],[781,209,29],[792,225,0,64],[804,209,28],[816,225,0,64],[827,226,0,64],[839,225,0,64],[862,225,0,64],[873,209,28],[873,210,5],[885,225,0,64],[897,209,29],[908,225,0,64],[908,226,0,64],[920,209,28],[943,225,0,64],[967,225,0,64],[967,209,29],[990,225,0,64],[1002,226,0,64],[1013,225,0,64],[1013,209,28],[1036,225,0,64],[1048,210,4],[1059,225,0,64],[1083,225,0,64],[1083,226,0,64],[1090,227,0,64],[1090,179,74,63],[1090,211,0],[1090,147,53,1],[1106,225,0,64],[1106,211,1],[1129,225,0,64],[1129,227,0,64],[1129,211,2],[1141,179,74,64],[1164,225,0,64],[1164,226,0,64],[1164,210,3],[1164,211,4],[1187,225,0,64],[1187,211,5],[1210,225,0,64],[1210,227,0,64],[1234,225,0,64],[1245,226,0,64],[1245,210,4],[1253,180,74,63],[1253,212,0],[1253,148,60,1],[1257,225,0,64],[1280,225,0,64],[1280,227,0,64],[1292,210,5],[1303,225,0,64],[1303,180,74,64],[1327,225,0,64],[1327,209,29],[1338,226,0,64],[1338,210,6],[1349,225,0,64],[1349,227,0,64],[1384,225,0,64],[1384,210,5],[1396,212,1],[1408,225,0,64],[1408,211,35],[1419,209,28],[1419,226,0,64],[1419,210,4],[1431,225,0,64],[1431,227,0,64],[1431,211,36],[1454,225,0,64],[1454,211,37],[1478,225,0,64],[1489,209,27],[1489,211,39],[1501,225,0,64],[1501,226,0,64],[1501,227,0,64],[1513,211,40],[1524,225,0,64],[1535,211,41],[1547,225,0,64],[1547,212,2],[1570,225,0,64],[1570,227,0,64],[1582,210,5],[1582,212,4],[1594,225,0,64],[1594,226,0,64],[1594,211,42],[1605,212,5],[1617,209,28],[1628,225,0,64],[1628,212,6],[1652,225,0,64],[1652,227,0,64],[1652,212,7],[1675,225,0,64],[1675,226,0,64],[1675,211,43],[1698,225,0,64],[1698,211,44],[1709,212,6],[1721,225,0,64],[1721,209,29],[1721,210,4],[1721,227,0,64],[1721,211,45],[1744,225,127,63],[1744,211,46],[1756,226,0,64],[1768,225,127,63],[1768,210,3],[1768,211,47],[1768,180,74,65],[1779,212,5],[1791,225,127,63],[1791,227,0,64],[1803,211,49],[1814,225,127,63],[1826,211,50],[1838,226,0,64],[1838,212,1],[1849,225,127,63],[1849,211,51],[1860,212,0],[1872,225,127,63],[1872,227,0,64],[1884,212,1],[1895,225,127,63],[1919,225,127,63],[1930,226,0,64],[1930,211,52],[1930,212,2],[1942,225,127,63],[1942,227,0,64],[1965,225,127,63],[1965,210,4],[1977,212,3],[1988,225,127,63],[2011,225,127,63],[2011,226,0,64],[2011,227,0,64],[2023,209,28],[2023,211,53],[2035,225,127,63],[2035,212,2],[2046,211,54],[2069,225,127,63],[2081,211,55],[2093,225,127,63],[2093,226,0,64],[2093,227,0,64],[2093,212,1],[2104,211,56],[2116,225,127,63],[2139,225,127,63],[2139,211,56],[2151,212,0],[2163,225,127,63],[2163,209,27],[2163,210,3],[2163,227,0,64],[2185,225,127,63],[2185,226,0,64],[2197,211,55],[2209,225,127,63],[2220,212,1],[2232,225,127,63],[2244,227,0,64],[2255,225,127,63],[2255,177,74,65],[2255,180,74,72],[2267,226,0,64],[2267,211,54],[2279,225,127,63],[2279,180,74,73],[2302,209,28],[2302,212,2],[2314,225,127,63],[2314,227,0,64],[2325,209,27],[2336,225,127,63],[2336,211,53],[2348,209,26],[2348,226,0,64],[2348,180,74,80],[2360,225,127,63],[2360,212,3],[2371,209,25],[2383,225,127,63],[2383,227,0,64],[2406,225,127,63],[2406,212,4],[2418,209,24],[2430,225,127,63],[2441,226,0,64],[2453,225,127,63],[2453,211,54],[2453,212,5],[2464,227,0,64],[2464,180,74,92],[2476,225,127,63],[2488,212,6],[2499,225,127,63],[2499,180,74,93],[2511,209,23],[2522,226,0,64],[2534,225,127,63],[2534,227,0,64],[2534,180,74,94],[2534,212,7],[2545,211,53],[2557,225,127,63],[2569,211,52],[2580,225,127,63],[2604,225,127,63],[2604,209,22],[2604,226,0,64],[2604,227,0,64],[2604,211,51],[2627,225,127,63],[2627,210,2],[2650,225,127,63],[2661,180,74,93],[2673,225,127,63],[2673,212,6],[2685,209,24],[2685,226,0,64],[2685,227,0,64],[2696,225,127,63],[2708,209,23],[2720,225,127,63],[2755,225,127,63],[2755,227,0,64],[2766,209,22],[2766,180,74,94],[2778,225,127,63],[2778,226,0,64],[2801,225,126,63],[2824,225,126,63],[2824,227,0,64],[2824,180,74,91],[2847,225,126,63],[2859,226,0,64],[2859,211,52],[2871,225,126,63],[2894,225,126,63],[2905,227,0,64],[2917,225,126,63],[2940,225,126,63],[2940,226,0,64],[2940,180,74,91],[2975,225,126,63],[2975,227,0,64],[2975,211,52],[2975,212,7],[2998,225,126,63],[3010,180,74,90],[3021,225,126,63],[3033,209,23],[3033,226,0,64],[3045,225,126,63],[3045,227,0,64],[3068,225,126,63],[3091,225,126,63],[3103,180,74,84],[3115,225,126,63],[3115,226,0,64],[3126,227,0,64],[3126,180,74,83],[3138,225,126,63],[3138,212,8],[3149,211,53],[3161,225,126,63],[3161,180,74,81],[3172,209,22],[3184,225,126,63],[3196,226,0,64],[3196,227,0,64],[3196,212,9],[3207,211,54],[3219,225,126,63],[3231,210,1],[3242,225,126,63],[3254,212,8],[3265,225,126,63],[3265,227,0,64],[3265,211,55],[3277,209,21],[3277,226,0,64],[3289,225,126,63],[3289,211,56],[3300,212,7],[3312,225,126,63],[3312,211,57],[3335,225,126,63],[3335,211,58],[3347,227,0,64],[3358,225,126,63],[3358,211,59],[3370,226,0,64],[3381,225,126,63],[3381,212,11],[3393,209,20],[3405,225,126,63],[3405,180,74,75],[3416,227,0,64],[3416,212,12],[3428,211,60],[3428,180,74,74],[3440,225,126,63],[3451,226,0,64],[3463,225,126,63],[3474,212,13],[3486,225,126,63],[3486,227,0,64],[3486,180,74,80],[3497,209,21],[3497,211,61],[3532,209,20],[3532,226,0,64],[3532,210,0],[3556,179,74,63],[3567,227,0,64],[3591,180,74,81],[3614,209,20],[3614,180,74,80],[3626,226,0,64],[3637,227,0,64],[3707,226,0,64],[3707,227,0,64],[3730,210,1],[3730,211,60],[3741,180,74,81],[3741,212,14],[3765,210,0],[3776,211,59],[3776,212,15],[3788,226,0,64],[3788,178,74,65],[3788,227,0,64],[3799,180,74,81],[3811,210,0],[3811,212,16],[3822,180,74,80],[3846,212,17],[3857,209,21],[3857,227,0,64],[3869,211,60],[3881,226,0,64],[3892,212,14],[3904,211,61],[3927,227,0,64],[3939,210,1],[3951,212,18],[3962,226,0,64],[3985,209,22],[4008,227,0,64],[4020,209,21],[4043,226,0,64],[4043,211,60],[4043,212,15],[4067,180,74,108],[4067,212,14],[4078,210,0],[4078,227,0,64],[4090,180,74,107],[4090,212,13],[4101,210,1],[4113,209,20],[4124,226,0,64],[4124,180,74,106],[4148,225,0,64],[4148,210,0],[4159,227,0,64],[4159,180,74,105],[4159,212,12],[4194,210,0],[4194,180,74,105],[4206,212,13],[4217,226,0,64],[4217,180,74,106],[4229,227,0,64],[4241,210,1],[4241,211,59],[4241,180,74,107],[4241,212,14],[4264,210,0],[4264,180,74,108],[4276,212,15],[4287,210,1],[4287,180,74,107],[4298,226,0,64],[4298,227,0,64],[4322,180,74,107],[4357,180,74,108],[4368,210,0],[4380,226,0,64],[4380,227,0,64],[4380,212,14],[4392,180,74,109],[4438,209,19],[4438,211,60],[4449,210,0],[4449,227,0,64],[4473,226,127,63],[4473,210,1],[4484,180,74,108],[4508,210,0],[4519,227,0,64],[4554,226,127,63],[4554,212,16],[4566,180,74,97],[4601,227,127,63],[4612,212,16],[4624,211,61],[4635,226,127,63],[4635,212,15],[4670,227,127,63],[4670,212,14],[4682,180,74,92],[4717,226,127,63],[4728,212,13],[4740,227,127,63],[4752,210,1],[4786,212,12],[4798,211,60],[4798,180,74,81],[4809,226,127,63],[4821,227,127,63],[4833,211,59],[4879,180,74,78],[4891,226,127,63],[4891,227,127,63],[4937,180,74,74],[4960,227,127,63],[4972,226,127,63],[4972,180,74,75],[5007,211,60],[5007,180,74,75],[5007,212,11],[5042,227,127,63],[5042,180,74,74],[5053,209,18],[5065,226,127,63],[5065,212,10],[5077,180,74,73],[5111,227,127,63],[5111,212,9],[5123,180,74,68],[5146,226,127,63],[5146,211,60],[5146,180,74,67],[5158,212,8],[5169,180,74,66],[5181,227,127,63],[5193,180,74,65],[5204,212,9],[5228,226,127,63],[5228,180,74,67],[5239,209,17],[5239,210,0],[5239,212,8],[5251,180,74,66],[5263,227,127,63],[5274,211,61],[5274,180,74,65],[5285,212,7],[5297,180,74,64],[5309,226,127,63],[5309,211,62],[5320,209,16],[5332,227,127,63],[5332,211,63],[5332,212,6],[5344,180,74,65],[5367,209,15],[5367,211,64],[5378,212,5],[5390,209,14],[5390,211,65],[5402,226,127,63],[5402,227,127,63],[5413,209,13],[5413,180,74,66],[5425,211,66],[5425,212,4],[5436,209,12],[5460,211,68],[5471,212,3],[5483,226,127,63],[5483,227,127,63],[5483,180,74,67],[5494,209,13],[5494,211,70],[5529,210,1],[5529,211,72],[5541,180,74,68],[5553,210,0],[5553,227,127,63],[5553,212,4],[5564,226,127,63],[5564,211,74],[5588,209,14],[5610,211,77],[5610,180,74,69],[5622,210,1],[5622,227,127,63],[5622,212,2],[5645,209,15],[5657,226,127,63],[5657,212,0],[5680,209,16],[5680,180,74,70],[5704,210,2],[5704,227,127,63],[5704,212,1],[5715,209,17],[5727,211,86],[5727,180,74,67],[5738,226,127,63],[5750,210,3],[5750,211,87],[5761,209,18],[5773,227,127,63],[5773,212,2],[5785,210,4],[5820,209,19],[5820,226,127,63],[5820,210,5],[5820,180,74,66],[5820,212,1],[5843,212,0],[5854,210,6],[5889,210,7],[5889,212,3],[5901,209,20],[5913,212,4],[5935,179,74,64],[5935,180,74,79],[5947,212,3],[5959,180,74,78],[5970,179,74,64],[5970,211,60],[5982,177,74,66],[5982,209,21],[6005,212,2],[6040,180,74,73],[6075,180,74,72],[6098,210,8],[6121,210,9],[6133,209,22],[6133,211,75],[6145,180,74,73],[6180,180,74,74],[6191,211,76],[6203,210,10],[6203,180,74,73],[6238,180,74,74],[6249,211,77],[6249,212,3],[6272,180,74,75],[6295,180,74,74],[6307,209,23],[6307,211,78],[6330,210,11],[6365,209,22],[6365,211,79],[6365,180,74,75],[6400,210,10],[6423,180,74,76],[6435,226,58,63],[6446,212,2],[6458,210,11],[6458,180,74,74],[6481,212,1],[6505,209,23],[6505,210,12],[6528,212,0],[6540,180,74,66],[6563,211,78],[6586,211,79],[6609,210,11],[6621,209,22],[6655,180,74,68],[6714,211,78],[6748,180,74,67],[6760,211,79],[6783,209,21],[6853,210,12],[6865,212,1],[6888,212,2],[6899,209,21],[6922,212,3],[6946,180,74,76],[6957,178,74,64],[6969,180,74,75],[6969,212,2],[6981,210,13],[6992,178,74,65],[7016,180,74,74],[7027,178,74,66],[7039,210,14],[7050,209,22],[7050,212,1],[7062,211,79],[7073,210,13],[7097,211,78],[7108,210,11],[7108,180,74,64],[7120,178,74,70],[7120,212,2],[7131,210,10],[7131,211,78],[7166,212,3],[7178,211,79],[7190,178,74,64],[7201,210,17],[7213,209,21],[7213,212,4],[7224,210,18],[7236,180,74,65],[7259,210,20],[7259,211,76],[7282,210,21],[7306,210,22],[7306,211,73],[7329,210,21],[7341,211,71],[7352,228,0,64],[7364,211,70],[7364,212,5],[7376,228,0,64],[7387,210,20],[7387,211,71],[7398,180,74,69],[7398,212,6],[7410,211,70],[7410,228,0,64],[7422,180,74,70],[7422,212,7],[7445,209,22],[7445,210,19],[7445,228,0,64],[7457,212,8],[7468,211,66],[7480,228,0,64],[7491,211,65],[7491,212,7],[7503,209,23],[7526,228,0,64],[7526,180,74,64],[7538,212,6],[7549,211,64],[7561,209,26],[7561,228,0,64],[7561,180,74,65],[7572,212,5],[7584,209,27],[7596,228,0,64],[7607,210,10],[7619,180,74,69],[7619,212,6],[7631,228,0,64],[7666,209,28],[7666,211,65],[7666,228,0,64],[7666,212,7],[7701,228,0,64],[7701,180,74,68],[7701,212,8],[7723,211,66],[7735,228,0,64],[7747,177,74,76],[7747,212,9],[7770,177,74,77],[7770,209,19],[7782,211,67],[7782,228,0,64],[7793,209,20],[7793,180,74,69],[7805,177,74,79],[7817,210,28],[7817,228,0,64],[7828,209,21],[7851,209,22],[7851,210,29],[7851,228,0,64],[7874,177,74,85],[7874,210,30],[7886,228,0,64],[7898,210,31],[7909,209,25],[7909,212,11],[7921,177,74,77],[7921,228,0,64],[7933,210,32],[7933,212,12],[7944,209,27],[7944,226,91,64],[7956,210,33],[7956,228,0,64],[7956,180,74,76],[7956,212,13],[7979,177,74,71],[7979,210,34],[7979,211,67],[7991,228,0,64],[8002,211,68],[8002,212,12],[8014,177,74,72],[8014,210,35],[8026,209,21],[8026,228,0,64],[8026,212,11],[8037,210,34],[8060,209,22],[8072,228,0,64],[8072,180,74,73],[8095,180,74,72],[8107,209,23],[8107,228,0,64],[8130,177,74,67],[8130,212,10],[8142,228,0,64],[8153,177,74,68],[8153,209,24],[8153,210,33],[8153,180,74,73],[8177,177,74,69],[8177,228,0,64],[8188,180,74,71],[8199,177,74,70],[8199,209,25],[8211,228,0,64],[8234,209,27],[8234,180,74,72],[8246,228,0,64],[8258,210,32],[8269,177,74,68],[8269,180,74,72],[8281,209,26],[8281,228,0,64],[8281,212,9],[8293,177,74,69],[8304,180,74,71],[8304,212,8],[8316,209,25],[8327,228,0,64],[8327,212,9],[8339,180,74,70],[8351,210,31],[8351,212,8],[8362,211,69],[8362,228,0,64],[8374,210,30],[8374,180,74,70],[8385,177,74,69],[8385,209,26],[8397,210,29],[8397,228,0,64],[8408,177,74,70],[8408,209,27],[8432,177,74,71],[8432,209,28],[8432,210,28],[8432,228,0,64],[8443,180,74,71],[8467,228,0,64],[8490,210,27],[8502,228,0,64],[8513,180,74,70],[8536,228,0,64],[8559,210,26],[8583,228,0,64],[8594,177,74,73],[8594,209,29],[8594,180,74,71],[8606,212,7],[8618,228,0,64],[8641,209,30],[8653,210,27],[8653,228,0,64],[8676,209,31],[8687,227,0,64],[8687,228,0,64],[8699,177,74,72],[8710,180,74,72],[8722,209,32],[8722,210,28],[8722,228,0,64],[8734,177,74,71],[8757,228,0,64],[8768,177,74,72],[8780,210,29],[8792,228,0,64],[8792,180,74,71],[8815,210,28],[8827,228,0,64],[8850,180,74,70],[8873,228,0,64],[8908,228,0,64],[8919,209,33],[8919,212,8],[8931,177,74,73],[8931,210,29],[8943,228,0,64],[8978,228,0,64],[8989,180,74,71],[9013,209,32],[9013,228,0,64],[9013,180,74,70],[9013,212,7],[9024,177,74,72],[9047,210,30],[9047,228,0,64],[9047,180,74,71],[9070,180,74,70],[9082,225,94,65],[9082,228,127,63],[9094,210,30],[9129,228,127,63],[9140,209,31],[9163,178,74,65],[9163,228,127,63],[9175,177,74,73],[9175,211,70],[9198,228,127,63],[9221,180,74,71],[9233,228,127,63],[9244,211,71],[9244,212,8],[9268,228,127,63],[9279,177,74,73],[9279,209,30],[9279,180,74,72],[9303,228,127,63],[9303,180,74,71],[9326,180,74,70],[9338,211,71],[9338,228,127,63],[9349,177,74,72],[9349,180,74,71],[9384,228,127,63],[9395,209,31],[9395,179,74,65],[9395,180,74,70],[9407,210,31],[9419,209,30],[9419,228,127,63],[9430,211,72],[9442,177,74,73],[9454,228,127,63],[9454,212,7],[9465,177,74,72],[9477,209,31],[9489,228,127,63],[9489,180,74,71],[9511,177,74,71],[9523,209,32],[9523,211,73],[9523,228,127,63],[9546,210,31],[9558,228,127,63],[9558,180,74,70],[9570,177,74,72],[9570,209,33],[9593,177,74,70],[9593,210,32],[9593,228,127,63],[9593,180,74,69],[9616,209,34],[9616,210,33],[9616,211,74],[9628,177,74,69],[9628,228,127,63],[9628,180,74,68],[9639,211,75],[9663,209,35],[9663,210,34],[9663,211,76],[9674,177,74,68],[9674,180,74,70],[9685,211,77],[9685,212,8],[9709,210,35],[9709,211,78],[9732,177,74,69],[9732,211,79],[9755,177,74,68],[9755,211,80],[9767,210,36],[9779,177,74,67],[9779,209,37],[9779,212,7],[9790,211,81],[9802,209,38],[9802,180,74,71],[9814,210,37],[9814,212,6],[9825,209,37],[9825,211,80],[9836,177,74,68],[9848,180,74,65],[9848,212,5],[9860,210,38],[9895,211,81],[9906,177,74,67],[9906,209,39],[9918,210,39],[9930,209,40],[9930,211,82],[9941,177,74,66],[9941,210,40],[9941,180,74,81],[9953,209,41],[9964,211,83],[9976,177,74,65],[9976,209,42],[9976,210,42],[9976,212,4],[9999,209,43],[9999,210,43],[9999,211,84],[10011,212,2],[10022,210,44],[10034,209,42],[10034,211,85],[10046,212,3],[10057,177,74,66],[10080,210,45],[10092,211,84],[10104,212,4],[10115,211,85],[10150,210,46],[10150,180,74,82],[10150,212,5],[10161,177,74,65],[10173,180,74,83],[10185,211,86],[10196,212,4],[10220,210,47],[10220,180,74,81],[10243,210,48],[10255,177,74,64],[10266,210,49],[10266,211,87],[10278,212,5],[10290,210,50],[10313,210,51],[10313,180,74,82],[10347,210,53],[10359,209,43],[10359,180,74,81],[10371,210,54],[10394,226,6,64],[10406,209,42],[10406,212,4],[10440,210,55],[10452,209,43],[10475,177,74,65],[10487,226,0,64],[10521,210,56],[10521,180,74,81],[10533,226,0,64],[10568,226,0,64],[10568,180,74,80],[10568,212,3],[10591,210,57],[10591,211,88],[10603,226,0,64],[10603,180,74,79],[10638,226,0,64],[10649,211,89],[10649,180,74,77],[10672,226,0,64],[10672,210,58],[10684,180,74,78],[10707,180,74,76],[10707,212,4],[10719,226,0,64],[10719,211,90],[10731,209,44],[10742,210,59],[10742,180,74,77],[10754,226,0,64],[10766,180,74,78],[10777,212,3],[10789,226,0,64],[10800,180,74,79],[10812,212,4],[10823,177,74,66],[10823,226,0,64],[10823,210,60],[10847,212,5],[10858,210,62],[10870,209,55],[10870,226,0,64],[10870,211,89],[10870,212,6],[10893,210,64],[10893,211,90],[10905,209,57],[10905,226,0,64],[10905,212,7],[10916,210,65],[10916,211,91],[10928,212,8],[10940,226,0,64],[10940,211,90],[10963,211,89],[10963,212,9],[10974,226,0,64],[10974,210,62],[10974,228,0,64],[10986,211,88],[11009,210,60],[11009,180,74,84],[11021,226,0,64],[11021,212,13],[11032,209,71],[11044,180,74,84],[11044,212,14],[11056,225,0,64],[11056,226,0,64],[11067,211,78],[11067,212,13],[11079,180,74,82],[11091,226,0,64],[11102,178,74,68],[11102,212,12],[11126,226,0,64],[11137,178,74,66],[11137,210,43],[11148,209,61],[11148,212,11],[11160,178,74,65],[11160,211,74],[11172,177,74,67],[11172,226,0,64],[11172,210,41],[11183,178,74,66],[11183,180,74,78],[11207,226,0,64],[11207,212,12],[11218,211,79],[11218,180,74,80],[11230,178,74,65],[11241,226,0,64],[11253,180,74,80],[11253,212,13],[11276,226,127,63],[11276,210,39],[11288,178,74,64],[11288,211,74],[11288,212,9],[11323,226,127,63],[11334,178,74,65],[11334,212,8],[11346,211,70],[11357,226,127,63],[11357,212,7],[11369,210,32],[11381,177,74,73],[11392,209,30],[11392,226,127,63],[11392,211,67],[11392,212,6],[11404,178,74,66],[11427,226,127,63],[11427,180,74,85],[11439,212,5],[11473,226,127,63],[11473,212,4],[11497,210,8],[11508,177,74,64],[11508,226,127,63],[11520,210,7],[11520,212,3],[11532,180,74,75],[11543,210,6],[11543,211,49],[11555,209,7],[11555,180,74,74],[11555,212,2],[11567,210,5],[11578,211,50],[11590,209,5],[11590,210,4],[11602,211,51],[11602,212,1],[11613,178,74,71],[11624,210,5],[11636,209,6],[11636,180,74,68],[11648,211,50],[11648,212,2],[11659,178,74,66],[11659,180,74,69],[11671,210,5],[11683,211,51],[11683,180,74,70],[11694,209,7],[11694,178,74,69],[11706,180,74,71],[11717,211,52],[11717,212,3],[11729,210,1],[11752,226,0,64],[11752,178,74,64],[11752,210,0],[11752,180,74,74],[11764,211,52],[11764,212,2],[11776,209,6],[11787,180,74,69],[11787,212,1],[11798,211,51],[11810,180,74,70],[11810,212,2],[11833,210,1],[11833,212,3],[11857,209,7],[11857,210,2],[11857,180,74,75],[11857,212,2],[11880,210,3],[11880,211,52],[11880,212,3],[11892,209,8],[11903,210,4],[11927,210,5],[11927,212,2],[11938,211,52],[11949,210,6],[11949,180,74,74],[11973,209,7],[11973,210,7],[11984,180,74,72],[11996,211,51],[12112,212,3],[12147,210,8],[12159,209,8],[12159,180,74,74],[12193,178,74,63],[12205,180,74,73],[12217,177,74,63],[12240,210,9],[12274,209,7],[12298,180,74,72],[12298,212,2],[12333,210,10],[12333,212,1],[12344,209,6],[12344,211,50],[12379,212,0],[12391,210,9],[12391,211,49],[12414,209,5],[12414,180,74,64],[12426,210,8],[12437,211,48],[12472,210,7],[12484,211,47],[12507,225,90,64],[12519,210,6],[12530,209,6],[12530,211,44],[12542,210,5],[12565,211,42],[12577,210,3],[12600,211,40],[12623,210,0],[12629,130,36,15],[12634,209,5],[12634,211,39],[12704,209,4],[12716,179,74,66],[12716,180,74,63],[12739,179,74,65],[12751,209,3],[12797,225,0,64],[12797,209,0],[12820,179,74,64],[12844,211,13],[12879,211,12],[12913,211,11],[12928,129,43,1],[12948,179,74,63],[13022,132,60,1],[13041,211,0],[13059,131,53,3]]}];var m=t=>document.getElementById(t),U=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Rt=null,mt=null,pt=null,oe=null,Ue=null,v=null,Ne=null,Fe=[],gt=[],ge=null,ft=0,Pe=dn(je("menagerie.rig")),we={id:"edo12",name:ht[0].name,pitches:null},bt=!0;function je(t,e={}){try{return JSON.parse(localStorage.getItem(t)??"null")??e}catch{return e}}function st(t,e){try{localStorage.setItem(t,JSON.stringify(e))}catch{}}var Ve=t=>oe?.say(t),$e=(t,e=[])=>oe?.confirm(t,e),at=()=>!!oe?.shell,Rs="menagerie.kept",_o={async connect(t){Rt=new AudioContext,await Rt.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));let e=new AudioWorkletNode(Rt,"menagerie-voice",{outputChannelCount:[2]});e.connect(Rt.destination);let n=null;try{n=Rt.createAnalyser(),n.fftSize=1024,e.connect(n)}catch{n=null}return e.port.onmessage=s=>t(s.data),{post:s=>e.port.postMessage(s),analyser:n}},worker:()=>new Worker(new URL("./work.js",import.meta.url),{type:"module"}),saveText(t,e){let n=document.createElement("a");n.href=URL.createObjectURL(new Blob([e],{type:"application/json"})),n.download=t,n.click()},pickFile:null,midi:!0,library:{async list(){return je(Rs,[]).map(t=>({id:t.id,title:t.title,facets:t.facets,format:t.format,item:t}))},async load(t){return t.item},async save(t){let e=je(Rs,[]);return e.unshift(t),st(Rs,e.slice(0,200)),{ok:!0}}},last:{get:()=>je("menagerie.last",null),set:t=>st("menagerie.last",Qs(t))}},X=_o,zo=null;function Be(){return zo??=(async()=>{mt=await X.connect(t=>{t.t!==void 0&&(m("morphT").value=t.t,jn()),t.macro&&pl(t.macro.index,t.macro.u),t.hostDrift!==void 0&&Uo(t.hostDrift),t.level!==void 0&&Tn(t.level),t.params&&(ot(xe({engine:v.engine,params:t.params,name:`${ol(v.name)} (wandered)`,...pn([v]),assets:v.assets,play:v.play,lineage:{op:"drifted",parents:[v.id]}})),$e(`Took where it wandered: ${v.name} \xB7 a sound, not kept yet`,[{label:"Keep sound",run:Gt},{label:"Undo",run:kt}]))}),m("start").textContent="Sound on",m("start").disabled=!0,se({rig:Pe}),se({level:An()}),se({tuning:{name:we.pitches?we.name:"",pitches:we.pitches,followMts:bt}}),Ge(),X.midi&&yl(),yt(),fl()})(),zo}var se=t=>mt?.post(t);function Ge(t={}){se({preset:v,drift:m("drift").checked?Wo():null,...t})}var Wo=()=>({width:Number(m("driftWidth").value),rate:Number(m("driftRate").value)});function Uo(t){m("drift").checked=!!t,t&&(m("driftWidth").value=t.width,m("driftRate").value=t.rate)}var An=()=>Number(m("level").value);function Tn(t){m("level").value=String(t);let e=t<=-60?"silent":`${t>0?"+":""}${Number(t).toFixed(1)} dB`;m("levelOut").textContent=e,m("level").setAttribute("aria-valuetext",e)}var rt=t=>se({midi:t}),ol=t=>String(t).replace(/ \((wandered|edited)\)$/,""),Vs=t=>{try{return Q(t).name}catch{return"unknown engine"}},al=Yr(),_t=[];function Ke(){let t=new Set(_t.map(n=>n.facets?.adoptedFrom).filter(Boolean));return[..._t.map(n=>{let s=n.format==="fieldwork-study";return{id:`kept:${n.id}`,name:n.title,kind:n.facets?.kind||"",function:n.facets?.function||"",engine:s?"study":n.facets?.engine??"",made:n.facets?.made??"kept",route:n.facets?.route??"private",entry:n,yours:!s,experiment:s,adopted:s&&t.has(n.id)}}),...al]}var Gs=()=>Ke().filter(t=>!t.experiment),il=()=>Ke().filter(t=>t.experiment&&!t.adopted),Wt=t=>t.experiment?Jr:Lt(t);function kn(){let t=new Map;for(let s of Gs()){let r=Wt(s);t.has(r)||t.set(r,[]),t.get(r).push(s)}let e=s=>`<option value="${U(s.id)}">${U(s.name)}${s.yours?" (yours)":""}</option>`,n=zt.filter(s=>t.has(s)).map(s=>`<optgroup label="${U(s)}">${t.get(s).map(e).join("")}</optgroup>`).join("");m("sound").innerHTML=n,m("morphTarget").innerHTML='<option value="">Choose a sound</option>'+n,Vo(),Ue?.setPresets(Ko()),Qo(),zn(!0)}function Vo(){let t=m("sound"),e=v?.soundId;if(t.querySelector("option[data-current]")?.remove(),e&&[...t.options].some(s=>s.value===e)){t.value=e;return}let n=document.createElement("option");n.dataset.current="1",n.value="",n.textContent=v?v.name:"",t.prepend(n),t.value=""}async function Ks(t){let e=Ke().find(s=>s.id===t);if(!e)return null;if(e.entry){let s=await X.library.load(e.entry),r=It(s);return r?{...xe(r),soundId:e.id}:s?.format==="fieldwork-study"?{...un(s,{id:e.entry.id}),soundId:e.id}:null}let n=Q(e.engine);return{...xe({engine:n.id,params:n.presets[e.preset],name:e.name,id:e.id}),soundId:e.id}}async function vt(t){let e=null;t?.startsWith("kept:")&&Ke().find(s=>s.id===t)?.experiment&&Xo(!0);try{e=await Ks(t)}catch(n){Ve(`That sound didn't open: ${n.message}. The sound is still ${v.name}.`);return}e&&(ot(e),Be())}function Go(t){if(Ue){Ue.step(t);return}let e=Gs(),n=e.findIndex(r=>r.id===v?.soundId),s=n<0?t>0?0:e.length-1:(n+t+e.length)%e.length;vt(e[s].id)}var $n={function:{label:"What it's for",key:"function",order:zt},kind:{label:"Kind",key:"kind",order:ks},engine:{label:"Engine",key:"engine",order:Ze.map(t=>t.name)}},Ht=$n[je("menagerie.groupBy","function")]?je("menagerie.groupBy","function"):"function",ll=[{key:"function",label:"What it's for",values:zt},{key:"yours",label:"Yours",values:["yours"],labels:{yours:"yours"}},{key:"kind",label:"Kind",values:ks},{key:"engine",label:"Engine"},{key:"route",label:"Route",values:["open","private"],labels:{open:"open (CC0)",private:"private"}},{key:"made",label:"Made"}];function Ko(){return Gs().map(t=>({id:t.id,title:t.entry?t.name:t.preset??t.name,tags:t.kind?[t.kind.toLowerCase()]:[],facets:{function:Wt(t),...t.kind?{kind:t.kind}:{},...t.yours?{yours:"yours"}:{},engine:Vs(t.engine),route:t.route,made:t.made}}))}var jt=null,js=null;function Yo(){let t=$n[Ht];Ue=Eo(m("browser"),{title:"Sounds",presets:Ko(),facets:ll,factKeys:["yours","engine"],groupBy:{key:t.key,order:t.order},current:v?.soundId??null,recent:je("menagerie.recent",[]),onRecent:e=>st("menagerie.recent",e),emptyHint:"No sounds here yet.",onChoose:(e,{how:n})=>{if(n==="compare"){jt={current:v,chosen:Ne},Ks(e.id).then(s=>{s&&jt&&(v={...s,play:Et(s)},Ge())});return}if(n==="compare-end"){jt&&({current:v,chosen:Ne}=jt,jt=null,Ln(),ne?Dn():Ge());return}e.id!==v?.soundId&&vt(e.id)}}),m("groupBy").value=Ht,js=null,zn(!0)}m("groupBy").onchange=()=>{$n[m("groupBy").value]&&(Ht=m("groupBy").value,st("menagerie.groupBy",Ht),Yo(),Ve(`Sounds grouped by ${$n[Ht].label.toLowerCase()}.`))};function Jo(t,{remember:e=!0}={}){m("soundsBody").hidden=!t,m("soundsToggle").setAttribute("aria-expanded",String(t)),m("soundsToggle").textContent=t?"Hide the sounds":"Show the sounds",document.querySelector(".mg-rack")?.classList.toggle("sounds-hidden",!t),e&&st("menagerie.soundsOpen",t)}m("soundsToggle").onclick=()=>Jo(m("soundsBody").hidden);function Qo(){let t=il();m("experimentsBox").hidden=!t.length,m("experimentsN").textContent=`(${t.length})`,m("experimentsList").innerHTML=t.map(e=>`<li>
    <button type="button" data-play="${U(e.id)}"${e.id===v?.soundId?' aria-current="true"':""}>${U(e.name)}</button>
    <button type="button" data-adopt="${U(e.id)}" aria-label="Keep ${U(e.name)} in your sounds">Keep in your sounds</button></li>`).join("")}function Xo(t){m("experiments").hidden=!t,m("experimentsToggle").setAttribute("aria-expanded",String(t))}m("experimentsToggle").onclick=()=>Xo(m("experiments").hidden);m("experimentsList").addEventListener("click",async t=>{let e=t.target.closest?.("[data-play]"),n=t.target.closest?.("[data-adopt]");if(e&&(await vt(e.dataset.play),Qo()),n){let s=n.dataset.adopt;v?.soundId!==s&&await vt(s),v?.soundId===s&&await Gt()}});function zn(t=!1){if(!Ue||!v)return;let e=Ne!==v;t||Ue.getState().current!==(v.soundId??null)?Ue.setCurrent(v.soundId??null,{edited:e}):e!==js&&Ue.setEdited(e),js=e}function ot(t,{record:e=!0}={}){wt(!1),e&&v&&(Fe.push(v),gt=[],Fe.length>100&&Fe.shift()),v={...t,play:Et(t)},Ne=v,$a(),Ln(),ne?Dn():Ge(),X.last?.set(v)}function Ln(){On(),ml(),aa(),gl(v.play),Vo(),Fn(),zn(),ge||(m("nameA").textContent=v.name)}function Zo(t){return t.soundId?.startsWith("builtin:")?Ms[t.soundId.slice(8)]??"":t.kind??""}function ea(){let t=v.soundId&&Ke().find(e=>e.id===v.soundId);return t?.experiment||!t&&v.engine==="study"?"Experiment from Fieldwork":t?t.yours?`${Wt(t)} \xB7 yours`:Wt(t):`${Lt({kind:Zo(v)})} \xB7 not kept yet`}var cl=t=>t.route==="open"?"open route (CC0)":"private route (stays with you)";function On(){let t=Q(v.engine),e=fn(v);m("soundName").textContent=v.name,m("soundFamily").textContent=ea();let n=v.lineage?.op&&v.lineage.op!=="made"?v.lineage.op:null;m("soundMeta").textContent=[t.name,n,v.play.mode!=="poly"?v.play.mode:null,e.fit?`match: ${e.fit}`:null,cl(v)].filter(Boolean).join(" \xB7 "),Pn(),hl(),na()}function Pn(){let t=!!Ne&&Ne!==v;m("unsaved").hidden=!t,oe?.setCurrent({label:v.name,detail:`${ea()} \xB7 ${Vs(v.engine)}`,changed:t}),zn()}var Te={start:Math.PI*.75,sweep:Math.PI*1.5,r:18,c:22};function qs(t){let e=s=>[Te.c+Te.r*Math.cos(s),Te.c+Te.r*Math.sin(s)].map(r=>r.toFixed(2)).join(" "),n=Te.start+Te.sweep*Math.min(1,Math.max(0,t));return t<=.001?`M ${e(Te.start)}`:`M ${e(Te.start)} A ${Te.r} ${Te.r} 0 ${Te.sweep*t>Math.PI?1:0} 1 ${e(n)}`}var dl=t=>`<svg viewBox="0 0 44 44"><path class="well" d="${qs(1)}"/><path class="arc" d="${qs(t)}"/></svg>`;function hl(){let t=Q(v.engine),e=de(t,v.params);m("macros").innerHTML=Ss(t.id).map((n,s)=>{let r=Se(n,e[n.id]),o=Vt(e[n.id]);return`<div class="mg-knob">
      <span class="mg-macro-n" aria-hidden="true">Macro ${s+1}</span>
      <div class="mg-dial" data-dial="${U(n.id)}" aria-hidden="true">${dl(r)}<span class="val">${U(o)}</span></div>
      <label for="mk-${U(n.id)}">${U(n.label)}<span class="sr-only">, macro ${s+1}</span></label>
      <input type="range" id="mk-${U(n.id)}" data-id="${U(n.id)}" min="0" max="1" step="0.001" value="${r}" aria-valuetext="${U(o)}">
      ${n.ends?`<span class="ends" aria-hidden="true"><span>${U(n.ends[0])}</span><span>${U(n.ends[1])}</span></span>`:""}</div>`}).join("")}function ta(t,e,n){let s=m("macros").querySelector(`[data-dial="${t}"]`);if(!s)return;s.querySelector(".arc")?.setAttribute("d",qs(e));let r=s.querySelector(".val");r&&(r.textContent=Vt(n))}function pl(t,e){let n=Ss(v.engine)[t];if(!n||ge)return;let s=Qt(n,e);v={...v,params:{...v.params,[n.id]:s},lineage:{op:"edited",parents:[Ne?.id??v.id]}};for(let r of document.querySelectorAll(`[data-id="${n.id}"]`))r.tagName!=="SELECT"&&(r.value=String(Se(n,s)),r.setAttribute("aria-valuetext",Vt(s)));ta(n.id,Se(n,s),s),Pn()}m("macros").addEventListener("pointerdown",t=>{let e=t.target.closest?.("[data-dial]");if(!e)return;let n=e.parentElement.querySelector("input[type=range]");t.preventDefault();try{e.setPointerCapture(t.pointerId)}catch{}n.focus({preventScroll:!0});let s=t.clientY,r=Number(n.value),o=i=>{let c=Math.min(1,Math.max(0,r+(s-i.clientY)/200*(i.shiftKey?.25:1)));n.value=String(c),n.dispatchEvent(new Event("input",{bubbles:!0}))},a=()=>{e.removeEventListener("pointermove",o),e.removeEventListener("pointerup",a),e.removeEventListener("pointercancel",a),n.dispatchEvent(new Event("change",{bubbles:!0}))};e.addEventListener("pointermove",o),e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a)});m("macros").addEventListener("dblclick",t=>{let e=t.target.closest?.("[data-dial]");if(!e)return;let n=Q(v.engine).params.find(r=>r.id===e.dataset.dial),s=e.parentElement.querySelector("input[type=range]");!n||!s||(s.value=String(Se(n,n.def)),s.dispatchEvent(new Event("input",{bubbles:!0})),s.dispatchEvent(new Event("change",{bubbles:!0})))});var Lo=null,Oo=null;function na(){clearTimeout(Lo),Lo=setTimeout(ra,150)}function sa(){let t=m("scope"),e=t?.getContext?.("2d");return e?{cv:t,cx:e,ink:getComputedStyle(t).color||"currentColor"}:null}function ra(){if(mt?.analyser&&Mn)return;let t=sa();if(m("scopeWords").textContent="Shape of a note",!t)return;let e;try{e=or(Q(v.engine),de(Q(v.engine),v.params),{note:60,seconds:.5,tail:.4,sampleRate:8e3,assets:v.assets})}catch{return}let{cv:n,cx:s,ink:r}=t,o=n.width,a=n.height,i=Math.max(1,Math.floor(e.length/o)),c=1e-6;for(let p=0;p<e.length;p++)c=Math.max(c,Math.abs(e[p]));s.clearRect(0,0,o,a),s.fillStyle=r,s.strokeStyle=r,s.globalAlpha=.45,s.beginPath(),s.moveTo(0,a/2);let h=[];for(let p=0;p<o;p++){let l=0;for(let u=p*i;u<Math.min(e.length,(p+1)*i);u++)l=Math.max(l,Math.abs(e[u]));h.push(l/c)}h.forEach((p,l)=>s.lineTo(l,a/2-p*(a/2-3)));for(let p=o-1;p>=0;p--)s.lineTo(p,a/2+h[p]*(a/2-3));s.closePath(),s.fill(),s.globalAlpha=1}var Mn=!1,Po=0,qt=new Float32Array(1024);function fl(){if(!mt?.analyser||Oo)return;let t=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;Oo=setInterval(()=>{if(document.hidden)return;mt.analyser.getFloatTimeDomainData(qt);let n=0;for(let h=0;h<qt.length;h++)n=Math.max(n,Math.abs(qt[h]));if(n<.001){Mn&&++Po>20&&(Mn=!1,ra());return}Mn=!0,Po=0,m("scopeWords").textContent=`Output \xB7 ${Math.round(20*Math.log10(n))} dB peak`;let s=sa();if(!s)return;let{cv:r,cx:o,ink:a}=s,i=r.width,c=r.height;o.clearRect(0,0,i,c),o.strokeStyle=a,o.lineWidth=2,o.beginPath();for(let h=0;h<i;h++){let p=c/2-qt[Math.floor(h/i*qt.length)]*(c/2-2)/Math.max(n,.25);h?o.lineTo(h,p):o.moveTo(h,p)}o.stroke()},t?250:60)}var ut=null;function ul(t,e,n){let s=Q(v.engine),r=s.params.find(a=>a.id===t);if(!r)return;let o=n?Number(e):Qt(r,Number(e));ut??=v,v={...v,params:{...v.params,[t]:o},lineage:{op:"edited",parents:[Ne?.id??v.id]}},se({params:de(s,v.params)});for(let a of document.querySelectorAll(`[data-id="${t}"]`))a.tagName==="SELECT"?a.value=String(o):(a!==document.activeElement&&(a.value=String(Se(r,o))),a.setAttribute("aria-valuetext",Vt(o)));n||ta(t,Se(r,o),o),Pn(),Fn()}function wt(t=!0){ut&&(Fe.push(ut),gt=[],Fe.length>100&&Fe.shift(),ut=null,t&&(Fn(),aa(),X.last?.set(v),na()))}function kt(){wt(),Fe.length&&(gt.push(v),v=Fe.pop(),Ln(),ne?Dn():Ge())}function oa(){gt.length&&(Fe.push(v),v=gt.pop(),Ln(),ne?Dn():Ge())}function Fn(){m("undo").disabled=!Fe.length&&!ut,m("redo").disabled=!gt.length}function Fo(t){let e=t.target.dataset?.id;e&&(ul(e,t.target.value,t.target.tagName==="SELECT"),t.type==="change"&&wt())}for(let t of["macros","settings"])m(t).addEventListener("input",Fo),m(t).addEventListener("change",Fo);function aa(){let t=fn(v);m("about").innerHTML=`${U(t.engine)} ${t.standouts.length?`Stands out: ${U(t.standouts.join("; "))}.`:""}<br><i>${U(t.lesson)}</i>`}function ml(){let t=Q(v.engine),e=de(t,v.params),n=m("settings"),s=[...new Set(t.params.map(r=>r.group))];n.innerHTML="";for(let r of s){let o=document.createElement("h3");o.textContent=r,n.append(o);let a=document.createElement("div");a.className="controls",n.append(a);for(let i of t.params.filter(c=>c.group===r)){let c=document.createElement("label");i.choices?(c.innerHTML=`${U(i.label)}<select data-id="${U(i.id)}">${i.choices.map((h,p)=>`<option value="${p+i.min}">${U(h)}</option>`).join("")}</select>`,c.querySelector("select").value=String(e[i.id])):c.innerHTML=`${U(i.label)} <input type="range" data-id="${U(i.id)}" min="0" max="1" step="0.001" value="${Se(i,e[i.id])}" aria-valuetext="${U(Vt(e[i.id]))}">${i.ends?`<small>${U(i.ends[0])} \xB7 ${U(i.ends[1])}</small>`:""}`,a.append(c)}}}var Vt=t=>Math.abs(t)>=100?t.toFixed(0):Math.abs(t)>=1?t.toFixed(2):t.toFixed(3),ia=["pressTone","timbreTone","modWheel","breathLevel","breathTone"],la=t=>`p${t[0].toUpperCase()}${t.slice(1)}`;function gl(t){m("pMode").value=t.mode,m("pVoices").value=t.voices,m("pGlide").value=t.glide,m("pGlideAlways").checked=t.glideAlways;for(let e of ia)m(la(e)).value=t[e];ca(t)}function ca(t){m("pVoicesOut").textContent=t.mode==="poly"?`${t.voices} at once`:"one at a time",m("pGlideOut").textContent=t.glide>0?`${Math.round(t.glide*1e3)} ms`:"none",m("pVoices").disabled=t.mode!=="poly",m("pVoices").setAttribute("aria-valuetext",m("pVoicesOut").textContent),m("pGlide").setAttribute("aria-valuetext",m("pGlideOut").textContent)}function bl(){let t={mode:m("pMode").value,voices:Number(m("pVoices").value),glide:Number(m("pGlide").value),glideAlways:m("pGlideAlways").checked};for(let e of ia)t[e]=Number(m(la(e)).value);return et(t)}var da=t=>{ut??=v,v={...v,play:bl()},ca(v.play),se({play:v.play}),Pn(),Fn(),t?.type==="change"&&(wt(),On())};m("playControls").addEventListener("input",da);m("playControls").addEventListener("change",da);function Hs(){m("rMpe").checked=Pe.mpe,m("rBend").value=Pe.bend,m("rMemberBend").value=Pe.memberBend,m("rBreath").value=Pe.breath,m("rMemberBend").disabled=!Pe.mpe}for(let t of["rMpe","rBend","rMemberBend","rBreath"])m(t).onchange=()=>{Pe=dn({mpe:m("rMpe").checked,bend:Number(m("rBend").value),memberBend:Number(m("rMemberBend").value),breath:m("rBreath").value}),Hs(),st("menagerie.rig",Pe),se({rig:Pe})};function En(){m("tuning").innerHTML=ht.map(t=>`<option value="${t.id}">${U(t.name)}</option>`).join("")+(we.id==="scala"?`<option value="scala">${U(we.name)}</option>`:""),m("tuning").value=we.id}function Ys(){se({tuning:{name:we.pitches?we.name:"",pitches:we.pitches,followMts:bt}}),Sn()}var ha=null;function Sn(){let t=ha;m("mtsRow").hidden=!t?.mtsAvailable,m("tuningStatus").textContent=t?.mts&&bt?`Playing the MTS-ESP master's tuning${t.mtsName?`: ${t.mtsName}`:""}. Untick to play the one chosen here.`:`Playing ${we.pitches?we.name:"twelve equal steps"}.${t?.mtsAvailable?" No MTS-ESP master is running.":""}`}m("tuning").onchange=()=>{m("tuning").value!=="scala"&&(we={id:m("tuning").value,...Vr(m("tuning").value)},En(),Ys())};var pa=async t=>{try{we={id:"scala",...Gr(await t.text())},En(),Ys()}catch(e){m("tuningStatus").textContent=`That file didn't read as a Scala tuning: ${e.message}`}};m("scala").onchange=()=>{let t=m("scala").files[0];t&&pa(t)};m("scala").onclick=t=>{X.pickFile&&(t.preventDefault(),X.pickFile("*.scl",pa))};m("followMts").onchange=()=>{bt=m("followMts").checked,Ys()};var In={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},vl=["C","C sharp","D","E flat","E","F","F sharp","G","A flat","A","B flat","B"],No=t=>[1,3,6,8,10].includes(t%12),xl=()=>!!globalThis.matchMedia?.("(max-width: 600px)")?.matches;function Bo(){let t=m("keys"),e=xl()?60:48,n=72,s=[];for(let r=e;r<=n;r++)No(r)||s.push(r);t.innerHTML="";for(let r=e;r<=n;r++){let o=document.createElement("button"),a=No(r);if(o.type="button",o.className=a?"black":"",o.dataset.n=r,o.tabIndex=r===60?0:-1,a){let h=s.filter(p=>p<r).length;o.style.left=`${h/s.length*100}%`,o.style.width=`${(62/s.length).toFixed(2)}%`}else r%12===0&&(o.textContent=`C${r/12-1}`);o.setAttribute("aria-label",`${vl[r%12]} ${Math.floor(r/12)-1}`);let i=()=>{Be(),rt([144,r,100]),o.classList.add("down")},c=()=>{rt([128,r,0]),o.classList.remove("down")};o.onpointerdown=i,o.onpointerup=c,o.onpointerleave=h=>{h.buttons&&c()},o.onkeydown=h=>{if((h.key===" "||h.key==="Enter")&&!h.repeat){h.preventDefault(),i();return}let p=[...t.querySelectorAll("button")],l=p.indexOf(o),u=h.key==="ArrowRight"?l+1:h.key==="ArrowLeft"?l-1:-9;p[u]&&(h.preventDefault(),o.tabIndex=-1,p[u].tabIndex=0,p[u].focus())},o.onkeyup=h=>{(h.key===" "||h.key==="Enter")&&c()},t.append(o)}}var Do=t=>t&&(t.tagName==="INPUT"&&t.type!=="range"&&t.type!=="checkbox"||t.tagName==="SELECT"||t.tagName==="TEXTAREA");window.addEventListener("keydown",t=>{if((t.metaKey||t.ctrlKey)&&t.key.toLowerCase()==="z"&&!Do(document.activeElement)){t.preventDefault(),t.shiftKey?oa():kt();return}if(t.defaultPrevented||t.repeat||t.metaKey||t.ctrlKey||t.altKey||Do(document.activeElement))return;let e=t.key.toLowerCase();if(e==="z"){ft=Math.max(-3,ft-1);return}if(e==="x"){ft=Math.min(3,ft+1);return}e in In&&(Be(),rt([144,60+ft*12+In[e],100]))});window.addEventListener("keyup",t=>{let e=t.key.toLowerCase();e in In&&!t.metaKey&&!t.ctrlKey&&rt([128,60+ft*12+In[e],0])});var xt=null,Oe="all",_s=!1;async function yl(){if(!navigator.requestMIDIAccess){m("midiStatus").textContent="This browser has no MIDI (Brave or another Chromium browser has it).",yt();return}try{xt=await navigator.requestMIDIAccess(),xt.onstatechange=Ws,Ws()}catch{m("midiStatus").textContent="MIDI wasn't allowed; the keys here still play.",yt()}}var Js=()=>xt?[...xt.inputs.values()]:[];function Ws(){let t=Js();Oe!=="all"&&!t.some(e=>e.id===Oe)&&(Oe="all");for(let e of t)e.onmidimessage=Oe==="all"||e.id===Oe?n=>{_s||(_s=!0,yt()),rt(Array.from(n.data))}:null;m("midiStatus").textContent=t.length?`MIDI from: ${(Oe==="all"?t:t.filter(e=>e.id===Oe)).map(e=>e.name).join(", ")}.`:"No MIDI input found yet.",yt(),oe?.cluster?.update({midi:fa()})}function fa(){return globalThis.navigator?.requestMIDIAccess?xt?{inputs:[{id:"all",name:"Every MIDI input"},...Js().map(t=>({id:t.id,name:t.name}))],outputs:null,selectedInId:Oe,onSelectIn:t=>{Oe=t||"all",Ws()}}:{inputs:[],outputs:null,badge:"With Start sound"}:{unavailable:!0}}function yt(){if(!oe)return;if(oe.shell){oe.setStatus({input:"Host MIDI",output:"Host audio"});return}let t="Computer keys";if(!globalThis.navigator?.requestMIDIAccess)t+=" \xB7 no Web MIDI in this browser";else if(!xt)t+=" \xB7 Web MIDI with Start sound";else{let e=Js(),n=e.find(s=>s.id===Oe);t+=n?` \xB7 Web MIDI ${n.name}`:e.length?e.length===1?` \xB7 Web MIDI ${e[0].name}`:` \xB7 Web MIDI, every input (${e.length})`:" \xB7 Web MIDI, no input yet"}oe.setStatus({input:{text:t,on:_s},output:{text:"This browser's audio",on:!!mt}})}m("start").onclick=Be;m("panic").onclick=()=>{Xs(),se({stop:!0})};m("sound").onchange=()=>{m("sound").value&&vt(m("sound").value)};m("prev").onclick=()=>Go(-1);m("next").onclick=()=>Go(1);m("undo").onclick=kt;m("redo").onclick=oa;var wl=[0,4,7,12,7,4,0].map((t,e)=>[{t:e*.3,midi:[144,60+t,80+e*5]},{t:e*.3+.26,midi:[128,60+t,0]}]).flat().concat([{t:2.2,midi:[144,48,90]},{t:2.2,midi:[144,64,80]},{t:2.2,midi:[144,67,80]},{t:3.8,midi:[128,48,0]},{t:3.8,midi:[128,64,0]},{t:3.8,midi:[128,67,0]}]);m("phrase").onclick=async()=>{await Be(),se({schedule:wl})};for(let t of["drift","driftWidth","driftRate"])m(t).onchange=()=>se({drift:m("drift").checked?Wo():null});m("level").oninput=()=>{Tn(An()),se({level:An()})};m("level").onchange=()=>{at()||st("menagerie.level",An())};m("keepDrift").onclick=()=>se({report:!0});var We=[...document.querySelectorAll('.mg [role="tab"]')];function Ro(t,e=!1){for(let n of We){let s=n===t;n.setAttribute("aria-selected",String(s)),n.tabIndex=s?0:-1,m(n.getAttribute("aria-controls")).hidden=!s}e&&t.focus()}for(let t of We)t.onclick=()=>Ro(t),t.onkeydown=e=>{let n=We.indexOf(t),s=e.key==="ArrowRight"?(n+1)%We.length:e.key==="ArrowLeft"?(n-1+We.length)%We.length:e.key==="Home"?0:e.key==="End"?We.length-1:-1;s>=0&&(e.preventDefault(),Ro(We[s],!0))};var Qs=t=>t?.assets?.samples?{...t,assets:{...t.assets,samples:t.assets.samples.map(({data:e,...n})=>n)}}:t;function kl(t,{facets:e={},tags:n=[]}={}){let s=!t.id||String(t.id).startsWith("builtin:")||t.soundId===`kept:${t.id}`,r=Qs(xe({...t,id:s?void 0:t.id})),o=Zo(t),a=Lt({kind:o,study:t.assets?.study}),i=t.soundId?.startsWith("kept:")&&Ke().find(c=>c.id===t.soundId&&c.experiment);return qr({...r,name:t.name},{facets:{...o?{kind:o}:{},function:a,...i?{adoptedFrom:i.entry.id}:{},...e},tags:n})}async function Ml(t,e){let n=kl(t,e),s=await X.library.save(n);if(!s?.ok)throw new Error(s?.error||"the library didn't take it");return _t=await Us(),n}var Sl=()=>at()?"among your sounds (the suite library folder)":"among your sounds (this browser)";async function Gt(){wt();let t=Ke().some(e=>e.id===v.soundId&&e.experiment);if(v===Ne&&v.soundId?.startsWith("kept:")&&!t){$e(`${v.name} is already among your sounds, unchanged.`);return}try{let e=await Ml(v);v={...v,id:e.id,soundId:`kept:${e.id}`},Ne=v,kn(),On(),$e(`Kept ${e.title} \xB7 a sound \xB7 ${Sl()}`,[{label:"Make new sounds from it in the Lab",run:xa}])}catch(e){$e(`Not kept: ${e.message}. The sound still plays as it is.`)}}m("keep").onclick=Gt;async function Us(){try{return await X.library.list()}catch{return[]}}var ua=t=>`${String(t).replace(/[^\w -]+/g,"").trim()||"sound"}.preset.json`,ma=()=>(wt(),JSON.stringify(Qs(xe({...v,params:v.params,sources:v.sources,lineage:v.lineage})),null,2));function ga(){let t=ua(v.name);return X.saveText(t,ma()),{text:`Exported ${t} \xB7 a sound file \xB7 ${at()?"where the save dialog put it":"in your downloads"}`}}m("save").onclick=()=>$e(ga().text);async function Nn(t){let e;try{e=await t.text()}catch(r){return Ve(`${t.name} couldn't be read: ${r.message}. The sound is still ${v.name}.`),!1}let n=Ds(e),s=v;return n.ok?(ot(n.preset),Be(),$e(`Opened ${n.name} \xB7 ${n.kind==="fieldwork-study"?"a Fieldwork study, playing as a study sound":"a sound"} \xB7 from ${t.name}`,[{label:`Undo: back to ${s.name}`,run:kt}]),!0):($e(Io(t.name,n,v.name),n.kind==="fieldwork-study"&&!at()?[{label:"Open it in Fieldwork",run:()=>ya(e,t.name)}]:[]),!1)}m("open").onchange=()=>{let t=m("open").files[0];t&&Nn(t),m("open").value=""};m("open").onclick=t=>{X.pickFile&&(t.preventDefault(),X.pickFile("*.json",Nn))};var ba=(t,e,n)=>X.saveText(t,typeof n=="string"?n:new TextDecoder().decode(n));function va(){let t=JSON.parse(ma());return Ps("lab",{from:"menagerie",kind:"menagerie-preset",name:t.name,detail:`${Vs(t.engine)} \xB7 ${t.route==="open"?"open":"private"}`,filename:ua(t.name),mime:"application/json",text:JSON.stringify(t,null,2)},{saveFile:ba,shell:at(),library:X.handoffs??null})}async function xa(){let t=await va();return $e(t.text),t}m("toLab").onclick=xa;async function ya(t,e){let n=await Ps("fieldwork",{from:"menagerie",kind:"fieldwork-study",name:e.replace(/\.json$/i,""),filename:e,mime:"application/json",text:t},{saveFile:ba,shell:at(),library:X.handoffs??null});$e(n.text)}function Al(){let t=new URL(`../${Re.lab.slug}/`,globalThis.location?.href??"http://localhost/").href;globalThis.open?.(t,"_blank")}var Ut=Co.map(t=>({id:t.id,title:t.title,about:t.about,events:t.rows.map(([e,...n])=>({t:e/1e3,midi:n}))})),ne=null,Cn=null,wa=0,ka=0;function Ma(){m("take").innerHTML=Ut.map(t=>`<option value="${U(t.id)}">${U(t.title)}: ${U(t.about)}</option>`).join("")}var jo=.15,Sa=()=>performance.now()/1e3;function Aa(){return ne?wa+(Sa()-ka):0}function qo(){let t=Aa(),e=ne.due(ne.sent,t+jo);e.length&&se({schedule:e.map(n=>({t:Math.max(0,n.t-t),midi:n.midi}))}),ne.sent=t+jo,m("takeStatus").textContent=`${t.toFixed(1)} of ${ne.length.toFixed(1)} s`,t>ne.length+.3&&Xs(!0)}async function Bn(t=0){await Be(),ne&&(clearInterval(Cn),se({stop:!0}));let e=Ut.find(n=>n.id===m("take").value)??Ut[0];ne=new mn(e.events),ne.title=e.title,ne.sent=t,wa=t,ka=Sa(),Cn=setInterval(qo,50),qo(),m("takePlay").textContent="Stop the take"}function Xs(t=!1){ne&&(clearInterval(Cn),Cn=null,se({stop:!0}),m("takeStatus").textContent="",t&&Ve(`${ne.title} played to the end, through ${v.name}.`),ne=null,m("takePlay").textContent="Play the take")}function Dn(){if(!ne)return;let t=Aa();se({stop:!0}),Ge(),se({schedule:ne.restore(t).map(e=>({t:0,midi:e}))}),ne.sent=t}m("takePlay").onclick=()=>ne?Xs():Bn();m("take").onchange=()=>{ne&&Bn()};async function Rn(t,{play:e=!0,title:n}={}){try{let s=Zr(Xr(new Uint8Array(await t.arrayBuffer())),8);if(!s.some(o=>(o.midi[0]&240)===144))throw new Error("it has no notes");let r=`file:${t.name}:${Ut.length}`;return Ut.unshift({id:r,title:n??t.name.replace(/\.midi?$/i,""),about:e?"your file":"arrived",events:s}),Ma(),m("take").value=r,e&&Bn(),null}catch(s){return m("takeStatus").textContent=`That file didn't play as a take: ${s.message}.`,s.message}}m("takeFile").onchange=()=>{let t=m("takeFile").files[0];t&&Rn(t)};m("takeFile").onclick=t=>{X.pickFile&&(t.preventDefault(),X.pickFile("*.mid;*.midi",Rn))};function jn(){let t=Math.round(m("morphT").value*100);m("morphOut").textContent=`${t}%`,m("morphT").setAttribute("aria-valuetext",ge?`${t}% from ${ge.a.name} toward ${ge.b.name}`:`${t}%`)}function Ta(t,e){ge=t,m("nameA").textContent=t.a.name,m("nameB").textContent=t.b.name,m("morphT").value=e,jn();for(let n of["morphT","holdChord","morphToPlay","stopMorph"])m(n).disabled=!1;t.b.soundId&&[...m("morphTarget").options].some(n=>n.value===t.b.soundId)&&(m("morphTarget").value=t.b.soundId)}function $a(){if(ge=null,nt){nt=!1;for(let t of[55,60,64])rt([128,t,0]);m("holdChord").textContent="Hold a chord",m("holdChord").setAttribute("aria-pressed","false")}for(let t of["morphT","holdChord","morphToPlay","stopMorph"])m(t).disabled=!0;m("morphT").value=0,jn(),m("nameB").textContent="Choose one",m("morphTarget").value="",v&&(m("nameA").textContent=v.name)}async function Tl(t){let e=await Ks(t);if(!e){m("morphStatus").textContent="Choose the sound to morph to.";return}await Be();let n={...v,params:de(Q(v.engine),v.params)},s={...e,params:de(Q(e.engine),e.params)},r=o=>{Ta(o,Number(m("morphT").value)),se({plan:ge,t:Number(m("morphT").value)})};if(n.engine===s.engine){r({kind:"glide",a:n,b:s}),m("morphStatus").textContent=`A glide on ${Q(n.engine).name}. The slider, the mod wheel and the host's Morph setting move it.`,Ve(`Morph ready: ${n.name} to ${s.name}`);return}m("morphStatus").textContent=`Teaching ${Q(s.engine).name} to sound like ${n.name}\u2026`,$l(o=>{if(o.step&&(m("morphStatus").textContent=`Teaching ${Q(s.engine).name} to sound like ${n.name}: ${o.step.evals} tries, closest ${o.step.best.toFixed(1)}`),o.bridge)return r({kind:"bridge",a:n,bridge:o.bridge,b:s}),m("morphStatus").textContent=`Ready: ${fn(o.bridge).fit}. The first half crossfades into its look-alike on ${Q(s.engine).name}; the second half glides to ${s.name}.`,Ve(`Morph ready: ${n.name} to ${s.name}, across engines`),!0;if(o.error)return m("morphStatus").textContent=o.error,Ve(`The morph didn't build: ${o.error}`),!0}).postMessage({bridge:{from:n,to:s.engine,budget:40}})}m("morphTarget").onchange=()=>{m("morphTarget").value&&Tl(m("morphTarget").value)};m("morphT").oninput=()=>{jn(),se({t:Number(m("morphT").value)})};var nt=!1;m("holdChord").onclick=()=>{nt=!nt;for(let t of[55,60,64])rt(nt?[144,t,90]:[128,t,0]);m("holdChord").textContent=nt?"Let go of the chord":"Hold a chord",m("holdChord").setAttribute("aria-pressed",String(nt))};m("morphToPlay").onclick=()=>{let t=Wr(ge,Number(m("morphT").value)),e=t.reduce((n,s)=>s.gain>n.gain?s:n);ot(xe({engine:e.engine,params:e.params,name:`${ge.a.name} \u2192 ${ge.b.name} ${Math.round(m("morphT").value*100)}%`,...pn([ge.a,ge.b]),lineage:{op:"morphed",parents:[ge.a.id,ge.b.id],amount:Number(m("morphT").value)}})),$e(`Now playing ${v.name} \xB7 a sound, not kept yet`,[{label:"Keep sound",run:Gt},{label:"Undo",run:kt}])};m("stopMorph").onclick=()=>{$a(),Ge(),m("morphStatus").textContent="",Ve("Morph stopped: the sound is as it was before the morph.")};function $l(t){return pt?.terminate(),pt=X.worker(),pt.onmessage=e=>{t(e.data)&&(pt.terminate(),pt=null)},pt}addEventListener("dragover",t=>{[...t.dataTransfer?.items??[]].some(e=>e.kind==="file")&&(t.preventDefault(),document.body.classList.add("dragging"))});addEventListener("dragleave",t=>{t.relatedTarget||document.body.classList.remove("dragging")});addEventListener("drop",t=>{let e=t.dataTransfer?.files?.[0];document.body.classList.remove("dragging"),e&&(t.preventDefault(),/\.json$/i.test(e.name)?Nn(e):/\.midi?$/i.test(e.name)?Rn(e):$e(`${e.name} looks like a recording. Recordings become sounds in the Lab; open it there. The sound here is still ${v.name}.`,at()?[]:[{label:"Open the Lab",run:Al}]))});async function Ho(t){let e=`From ${t.fromName}: ${t.name}${t.detail?` \xB7 ${t.detail}`:""}`;if(t.kind==="midi"){let o=await Rn(t.file,{play:!1,title:t.name});o?oe.arrival(`${e} \xB7 a MIDI file Menagerie couldn't play: ${o}. The sound is still ${v.name}.`):oe.arrival(`${e} \xB7 a MIDI take, ready to play through ${v.name}. Change the sound and play it again to compare.`,[{label:"Play the take",run:()=>Bn(),close:!1}]);return}let n="";try{n=await t.file.text()}catch{n=""}let s=Ds(n),r=v;if(s.ok){ot(s.preset),oe.arrival(`${e} \xB7 ${s.kind==="fieldwork-study"?"a Fieldwork study, playing as a study sound":"a sound"}. ${r.name} is one Undo away.`,[{label:`Undo: back to ${r.name}`,run:kt},{label:"Keep sound",run:Gt}]);return}oe.arrival(`${e} \xB7 ${s.what}${s.why?`, but ${s.why}`:""}. The sound is still ${v.name}.`,s.kind==="fieldwork-study"?[{label:"Open it in Fieldwork",run:()=>ya(n,t.filename??`${t.name}.json`)}]:[])}function Ea(t={}){if(X={..._o,...t},oe=Mo({app:"menagerie",midi:X.midi?fa():null,idle:"Play the keys, or \u25B6 Play a phrase, to hear the sound."}),oe.slot.append(m("chooser")),!oe.shell){let a=document.querySelector('link[rel="icon"]')??Object.assign(document.createElement("link"),{rel:"icon"});a.type="image/svg+xml",a.href=`data:image/svg+xml,${encodeURIComponent(gn.menagerie??"")}`,document.head.append(a)}oe.setContinue([{label:"Make new sounds in the Lab",note:"Opens a copy of this sound there to breed from or morph; it stays here too",shellLabel:X.handoffs?"Keep for the Lab":"Export for the Lab\u2026",shellNote:X.handoffs?"Kept in the suite library; the Lab offers it when it next opens":"Saves this sound as a file to open in the Lab",run:va},{label:"Export sound file",note:"A .preset.json file for elsewhere",shellLabel:"Export sound file\u2026",run:ga},{label:"Play this sound in Vane",unavailable:"Not yet: Vane plays Menagerie's engines and their own presets, not kept sounds"}]),Bo(),Ma(),En(),Hs(),Sn(),Tn(oe.shell?0:Number(je("menagerie.level",0))||0),globalThis.matchMedia?.("(max-width: 600px)")?.addEventListener?.("change",Bo);let e=It(X.last?.get?.()),n=Q(Ct.engine),s=As(n.id,Ct.preset),r=null;try{r=e?xe(e):null}catch{r=null}ot(r??{...xe({engine:n.id,params:n.presets[Ct.preset],name:`${n.name}: ${Ct.preset}`,id:s}),soundId:s},{record:!1}),Yo(),Jo(je("menagerie.soundsOpen",!0)!==!1,{remember:!1}),kn(),yt(),Us().then(a=>{_t=a,kn(),On()});let o=oe.shell?null:xo("menagerie");return o&&Ho(o),{load:a=>ot(xe(a),{record:!1}),checkArrivals:()=>wo("menagerie",{library:X.handoffs??null,frame:oe,take:Ho}),rig(a){Pe=dn(a),Hs()},tuning(a){if(a){if(bt=a.followMts!==!1,m("followMts").checked=bt,a.pitches){let i=ht.find(c=>c.name===a.name);we={id:i?i.id:"scala",name:a.name||"Tuning",pitches:a.pitches}}En(),Sn()}},tuningState(a){ha=a,Sn()},drift:Uo,level:Tn,async morph(a,i=0){Ta(a,i),await Be(),se({plan:ge,t:i})},start:Be,sounds:()=>Ke().map(({entry:a,...i})=>({...i,kept:!!a,function:Wt(i)})),choose:vt,async refreshLibrary(){_t=await Us(),kn()},current:()=>v,openSoundFile:Nn,frame:oe}}Ea();
