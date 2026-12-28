var Y=t=>69+12*Math.log2(t/440);var Ln=t=>20*Math.log10(Math.max(t,1e-12));function St(t,n){let e=t.length;for(let r=1,s=0;r<e;r++){let o=e>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let l=t[r];t[r]=t[s],t[s]=l,l=n[r],n[r]=n[s],n[s]=l}}for(let r=2;r<=e;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),l=Math.sin(s),a=r>>1;for(let h=0;h<e;h+=r){let u=1,f=0;for(let m=0;m<a;m++){let c=h+m,g=c+a,d=t[g]*u-n[g]*f,b=t[g]*f+n[g]*u;t[g]=t[c]-d,n[g]=n[c]-b,t[c]+=d,n[c]+=b;let p=u*o-f*l;f=u*l+f*o,u=p}}}}function gr(t,n){let e=t+n+1,r=1;for(;r<e+t;)r<<=1;let s=new Float64Array(r),o=new Float64Array(r),l=new Float64Array(r),a=new Float64Array(r),h=new Float64Array(e),u=new Float64Array(e+1),f=new Float64Array(n+1),m=new Float64Array(n+1);return{n:e,dn:m,d:f,run(c,g){for(let b=0;b<e;b++){let p=g+b;h[b]=p>=0&&p<c.length?c[p]:0}s.fill(0),o.fill(0),l.fill(0),a.fill(0);for(let b=0;b<t;b++)s[b]=h[b];for(let b=0;b<e;b++)l[b]=h[b];St(s,o),St(l,a);for(let b=0;b<r;b++){let p=s[b]*l[b]+o[b]*a[b],y=s[b]*a[b]-o[b]*l[b];s[b]=p,o[b]=-y}St(s,o);for(let b=0;b<e;b++)u[b+1]=u[b]+h[b]*h[b];f[0]=0,m[0]=1;let d=0;for(let b=1;b<=n;b++)f[b]=Math.max(0,u[t]+(u[t+b]-u[b])-2*s[b]/r),d+=f[b],m[b]=d>0?f[b]*b/d:1;return Math.sqrt(u[t]/t)}}}function $n(t,n,e){let r=t-2*n+e;if(!(r>0))return{offset:0,value:n};let s=Math.max(-1,Math.min(1,.5*(t-e)/r));return{offset:s,value:n-.25*(t-e)*s}}function Fe(t){if(!t.length)return NaN;let n=Float64Array.from(t).sort(),e=n.length>>1;return n.length&1?n[e]:(n[e-1]+n[e])/2}function zn(t=1){let n=t>>>0;return()=>{n=n+1831565813>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function xr(t,n,e,r,s,o=.99){let l=new Float64Array(2*s+1),a=0;for(let p=-s;p<=s;p++)l[p+s]=s+1-Math.abs(p),a+=l[p+s];for(let p=0;p<l.length;p++)l[p]=Math.log(l[p]/a);let h=Math.log(o),u=Math.log(1-o),f=1e-30,m=new Float64Array(2*r),c=new Float64Array(2*r),g=2*r<32768?new Int16Array(e*2*r):new Int32Array(e*2*r);for(let p=0;p<r;p++)m[p]=Math.log(t[p]+f),m[r+p]=Math.log(n[0]+f);for(let p=1;p<e;p++){let y=Math.log(n[p]+f),w=p*2*r,N=p*r;for(let x=0;x<r;x++){let M=-1/0,z=x,D=-1/0,P=x,L=Math.max(0,x-s),T=Math.min(r-1,x+s);for(let _=L;_<=T;_++){let H=l[_-x+s],$=m[_]+H,q=m[r+_]+H;$>M&&(M=$,z=_),q>D&&(D=q,P=_)}let O=M+h,S=D+u;O>=S?(c[x]=O,g[w+x]=z):(c[x]=S,g[w+x]=r+P),c[x]+=Math.log(t[N+x]+f);let R=D+h,F=M+u;R>=F?(c[r+x]=R,g[w+r+x]=r+P):(c[r+x]=F,g[w+r+x]=z),c[r+x]+=y}let k=m;m=c,c=k}let d=0;for(let p=1;p<2*r;p++)m[p]>m[d]&&(d=p);let b=new Int32Array(e);for(let p=e-1;p>=0;p--)b[p]=d<r?d:-1,p>0&&(d=g[p*2*r+d]);return b}var da=.5;function vr(t,n,{fMin:e,fMax:r,hop:s,binCents:o,bins:l,frames:a,maxHz:h=5e3,maxHarmonics:u=20}){let f=1;for(;f<Math.min(8192,2.5/e*n);)f<<=1;let m=2*f,c=Float64Array.from({length:f},(M,z)=>.5-.5*Math.cos(2*Math.PI*z/f)),g=new Float64Array(m),d=new Float64Array(m),b=new Float32Array(m/2),p=new Float32Array(m/2),y=n/m,w=new Float32Array(a*l),N=Float64Array.from({length:l},(M,z)=>e*2**(z*o/1200)),k=Array.from(N,M=>{let z=[];for(let D=1;D<=u&&D*M<=Math.min(h,.45*n);D++){let P=Math.max(1,Math.floor(D*M*.988/y)),L=Math.min(m/2-1,Math.ceil(D*M*1.012/y));z.push(P,L,(M+27)/(D*M+320))}return Float64Array.from(z)}),x=Math.max(2,Math.round(120/y));for(let M=0;M<a;M++){g.fill(0),d.fill(0);let z=M*s-(f>>1),D=0;for(let S=0;S<f;S++){let R=z+S,F=R>=0&&R<t.length?t[R]:0;g[S]=F*c[S],D+=F*F}if(D<1e-12)continue;St(g,d);for(let S=0;S<m/2;S++)b[S]=Math.hypot(g[S],d[S])**da;let P=0,L=new Float64Array(m/2+1);for(let S=0;S<m/2;S++)P+=b[S],L[S+1]=P;for(let S=0;S<m/2;S++){let R=Math.max(0,S-x),F=Math.min(m/2,S+x+1);p[S]=(L[F]-L[R])/(F-R)}for(let S=0;S<m/2;S++)b[S]=Math.max(0,b[S]-p[S]);let T=0,O=M*l;for(let S=0;S<l;S++){let R=k[S],F=0;for(let _=0;_<R.length;_+=3){let H=0;for(let $=R[_];$<=R[_+1];$++)b[$]>H&&(H=b[$]);F+=H*R[_+2]}w[O+S]=F,F>T&&(T=F)}if(T>0)for(let S=0;S<l;S++)w[O+S]/=T}return{grid:w,window:f}}function yr(t,n){return t.map(e=>{if(!e.octave)return e;let r=[];for(let s=0;s<n.hz.length;s++)n.t[s]>=e.t0&&n.t[s]<=e.t1&&n.hz[s]>0&&r.push(69+12*Math.log2(n.hz[s]/440));return r.length?(r.sort((s,o)=>s-o),{t0:e.t0,t1:e.t1,midi:r[r.length>>1]+12*e.octave,widthCents:e.widthCents??250,from:"octave"}):{...e,sound:!0}})}function wr(t,{obs:n,unvoicedObs:e,frames:r,bins:s,hop:o,sampleRate:l,fMin:a,binCents:h,level:u,gate:f}){let m=c=>Math.max(0,Math.min(r-1,Math.round(c*l/o)));for(let c of t){let g=m(c.t0),d=m(c.t1),b=c.midi??(c.hz?69+12*Math.log2(c.hz/440):null);for(let p=g;p<=d;p++){let y=p*s;if(c.silent){for(let w=0;w<s;w++)n[y+w]=0;e[p]=1;continue}if(b!==null){let w=1200*Math.log2(440*2**((b-69)/12)/a)/h,N=(c.widthCents??150)/h,k=0;for(let x=0;x<s;x++){let M=(x-w)/N;n[y+x]*=Math.abs(M)<=1?1:1e-6,k+=n[y+x]}if(k<1e-4)for(let x=Math.max(0,Math.floor(w-N));x<=Math.min(s-1,Math.ceil(w+N));x++)n[y+x]+=.5/(2*N+1)*Math.exp(-(((x-w)/N)**2));e[p]=1e-6;continue}if(c.sound){let w=0;for(let N=0;N<s;N++)w+=n[y+N];if(w<1e-4){for(let N=0;N<s;N++)n[y+N]=1/s;w=1}for(let N=0;N<s;N++)n[y+N]/=w;e[p]=1e-6}}}}var Ke={any:{fMin:28,fMax:2100},voice:{fMin:60,fMax:1400},bass:{fMin:28,fMax:600},sax:{fMin:50,fMax:1300},lead:{fMin:40,fMax:2600}},it={hopMs:4,binCents:10,maxGlide:40,stayVoiced:.99,betaA:2,betaB:18,floorDb:-65,rangeDb:55,refine:!0,refinePeriods:3,refineHarmonics:6,minRunMs:20,minRunProb:.1,salience:.5,salienceSharpness:4,salienceVeto:4},kr=["fMin","fMax","salience","salienceSharpness","salienceVeto","betaA","betaB","refineHarmonics","minRunProb","minRunMs","rangeDb","floorDb","maxGlide"],pa=(t,n)=>Object.fromEntries(n.filter(e=>typeof t[e]=="number").map(e=>[e,t[e]]));function fa(t,n){let e=new Float64Array(100),r=0;for(let s=0;s<100;s++){let o=(s+1)/100;e[s]=o**(t-1)*Math.max(0,1-o)**(n-1),r+=e[s]}for(let s=0;s<100;s++)e[s]/=r;return e}function ua(t,n,e,r){let s=[];for(let a=Math.max(n,2);a<e;a++)if(t[a]<t[a-1]&&t[a]<=t[a+1]){let h=$n(t[a-1],t[a],t[a+1]);s.push({tau:a+h.offset,value:h.value,p:0})}if(!s.length)return{list:[],voiced:0};let o=0;for(let a=1;a<s.length;a++)s[a].value<s[o].value&&(o=a);let l=0;for(let a=0;a<100;a++){let h=(a+1)/100,u=-1;for(let f=0;f<s.length;f++)if(s[f].value<h){u=f;break}u>=0?(s[u].p+=r[a],l+=r[a]):(s[o].p+=r[a]*.01,l+=r[a]*.01)}return{list:s.filter(a=>a.p>0),voiced:l}}function ha(t,n,e,r,s){let o=e-n,l=new Float64Array(o);for(let p=0;p<o;p++){let y=n+p;l[p]=y>=0&&y<t.length?t[y]:0}if(!(r<.45*s))return l;let a=Math.tan(Math.PI*r/s),h=Math.SQRT1_2,u=1/(1+a/h+a*a),f=a*a*u,m=2*f,c=f,g=2*(a*a-1)*u,d=(1-a/h+a*a)*u,b=(p,y,w)=>{let N=l[p],k=l[p],x=l[p],M=l[p];for(let z=p;z!==y;z+=w){let D=l[z],P=f*D+m*N+c*k-g*x-d*M;k=N,N=D,M=x,x=P,l[z]=P}};return b(0,o,1),b(o-1,-1,-1),l}function ma(t,n,e,r,s=4,o=1/0,l=0){let a=Math.round(Math.min(o,Math.max(s*e,.005*r))),h=Math.max(3,Math.ceil(.08*e)),u=Math.round(e);if(u-h<2)return e;let f=n-(a>>1)-(u>>1),m=l?Math.round(3*e):0,c=f-m,g=f+a+u+h+1+m,d=l?ha(t,c,g,(l+.5)*(r/e),r):null,b=d?O=>d[O-c]:O=>O>=0&&O<t.length?t[O]:0,p=0;for(let O=0;O<a;O++){let S=b(f+O);p+=S*S}if(p<=0)return e;let y=O=>{let S=0,R=0;for(let F=0;F<a;F++){let _=b(f+F),H=b(f+F+O);S+=(_-H)*(_-H),R+=H*H}return S/(p+R)},w=Math.max(1,Math.round(e/120)),N=0,k=1/0;for(let O=-h;O<=h;O+=w){let S=y(u+O);S<k&&(k=S,N=O)}let x=Math.max(-h,N-w),M=Math.min(h,N+w),z=new Map;for(let O=x-1;O<=M+1;O++)z.set(O,O===N?k:y(u+O));for(let O=x;O<=M;O++)z.get(O)<z.get(N)&&(N=O);let D=z.get(N-1),P=z.get(N),L=z.get(N+1);if(N<=-h||N>=h||P>D||P>L)return e;let T=$n(D,P,L);return u+N+T.offset}function Ge(t,n,e={}){if(e.hints?.some(S=>S.octave)){let S=Ge(t,n,{...e,hints:e.hints.filter(R=>!R.octave)});return Ge(t,n,{...e,hints:yr(e.hints,S)})}let r=e.profile??{},s={...it,...Ke[e.preset??r.preset??"any"],...pa(r,kr),...e},o=Math.max(1,Math.round(s.hopMs/1e3*n)),l=Math.max(2,Math.floor(n/s.fMax)),a=Math.ceil(n/s.fMin),h=a,u=gr(h,a),f=fa(s.betaA,s.betaB),m=Math.max(1,Math.ceil(t.length/o)),c=u.n>>1,g=new Array(m),d=new Float64Array(m),b=new Float64Array(m);for(let S=0;S<m;S++){let R=S*o,F=R-c;b[S]=Ln(u.run(t,F));let{list:_,voiced:H}=ua(u.dn,l,a,f);for(let $ of _)$.hz=n/$.tau;g[S]=_,d[S]=H}let p=-1/0;for(let S=0;S<m;S++)p=Math.max(p,b[S]);let y=Math.max(s.floorDb,p-s.rangeDb),w=Math.floor(1200*Math.log2(s.fMax/s.fMin)/s.binCents)+1,N=S=>Math.round(1200*Math.log2(S/s.fMin)/s.binCents),k=new Float32Array(m*w),x=new Float32Array(m),M=s.salience>0?vr(t,n,{fMin:s.fMin,fMax:s.fMax,hop:o,binCents:s.binCents,bins:w,frames:m}).grid:null;for(let S=0;S<m;S++){let R=0;if(b[S]>=y){for(let F of g[S]){let _=N(F.hz);_>=0&&_<w&&(k[S*w+_]+=F.p,R+=F.p)}if(M&&R>0){let F=S*w,_=s.salience,H=Math.min(R,1),$=0;for(let j=0;j<w;j++)k[F+j]>0&&(k[F+j]*=.02+M[F+j]**s.salienceVeto,$+=k[F+j]);let q=0;for(let j=0;j<w;j++)q+=M[F+j]**s.salienceSharpness;let V=q>0?_*Math.min($,H)+(H-Math.min($,H)):0,C=q>0?1-_:H/Math.max($,1e-12);for(let j=0;j<w;j++)k[F+j]=C*k[F+j]+(q>0?V*M[F+j]**s.salienceSharpness/q:0)}}R=Math.min(R,1),x[S]=(1-R)/w}s.hints?.length&&wr(s.hints,{obs:k,unvoicedObs:x,frames:m,bins:w,hop:o,sampleRate:n,fMin:s.fMin,binCents:s.binCents,level:b,gate:y});let z=Math.max(1,Math.round(s.maxGlide*(o/n)*1200/s.binCents)),D=xr(k,x,m,w,z,s.stayVoiced),P=new Float32Array(m),L=new Float32Array(m);for(let S=0;S<m;S++){let R=D[S];if(R<0)continue;let F=s.fMin*2**(R*s.binCents/1200),_=null,H=1/0;for(let q of g[S]){let V=Math.abs(1200*Math.log2(q.hz/F));V<H&&(H=V,_=q)}let $=_&&H<=2*s.binCents?_.tau:n/F;s.refine&&($=ma(t,S*o,$,n,s.refinePeriods,2*h,s.refineHarmonics)),P[S]=n/$,L[S]=Math.min(1,d[S])}let T=Math.round(s.minRunMs/1e3*n/o);for(let S=0;S<m;)if(P[S]>0){let R=S;for(;R<m&&P[R]>0;)R++;let F=Array.from(L.subarray(S,R)).sort((_,H)=>_-H);if(R-S<T||F[F.length>>1]<s.minRunProb)for(let _=S;_<R;_++)P[_]=0,L[_]=0;S=R}else S++;let O=new Float64Array(m);for(let S=0;S<m;S++)O[S]=S*o/n;return{sampleRate:n,hop:o,fMin:s.fMin,fMax:s.fMax,t:O,hz:P,prob:L,db:Float32Array.from(b)}}function lt(t){let n=[],e=t.hz.length;for(let r=0;r<e;)if(t.hz[r]>0){let s=r;for(;s<e&&t.hz[s]>0;)s++;n.push({start:r,end:s,t0:t.t[r],t1:t.t[s-1]}),r=s}else r++;return n}function ba(t,n){let e=new Float64Array(t.length),r=n/2;for(let s=0;s<t.length;s++){let o=Math.max(0,Math.round(s-r)),l=Math.min(t.length,Math.round(s+r)+1),a=0;for(let h=o;h<l;h++)a+=t[h];e[s]=t[s]-a/(l-o)}return e}function ga(t,n,e){let r=t.sampleRate/t.hop,s=Array.from(t.hz.subarray(n,e),p=>Y(p)*100),o=Math.round(.16*r),l=new Float64Array(s.length);for(let p=0;p<s.length;p++)l[p]=s[p]-Fe(s.slice(Math.max(0,p-o),p+o+1));let a=0;for(let p of l)a+=p*p;if(a<=0)return null;let h=Math.floor(r/10),u=Math.ceil(r/3),f=0,m=0;for(let p=h;p<=u&&p<l.length/2;p++){let y=0;for(let w=0;w+p<l.length;w++)y+=l[w]*l[w+p];y/=a*(l.length-p)/l.length,y>m&&(m=y,f=p)}if(m<.35||!f)return null;let c=ba(s,f),g=Math.ceil(f/2),d=0,b=0;for(let p=g;p<c.length-g;p++)d+=c[p]*c[p],b++;return{rate:r/f,depth:Math.sqrt(d/Math.max(1,b))*Math.SQRT2,regularity:m,t0:t.t[n],t1:t.t[e-1]}}function Mr(t){let n=t.sampleRate/t.hop,e=Math.round(.9*n),r=Math.round(.25*n),s=null;for(let o=0;o<t.hz.length;){if(!(t.hz[o]>0)){o++;continue}let l=o;for(;l<t.hz.length&&t.hz[l]>0;)l++;if(l-o>=.6*n)for(let a=o;a<l;a+=r){let h=Math.min(l,a+e);if(h-a<.6*n)break;let u=ga(t,a,h);if(u&&(!s||u.regularity>s.regularity)&&(s=u),h===l)break}o=l}return s}function Nr(t){let n=[];for(let e of t.hz)e>0&&n.push(Y(e));return n.length?(n.sort((e,r)=>e-r),{low:n[Math.floor(n.length*.02)],high:n[Math.floor(n.length*.98)],middle:n[n.length>>1]}):null}var Sr={scales:[[190,70],[55,150]],reattackDb:8,attackMs:25,edgeMs:160,edgeCents:60,minNoteMs:60,bendStepCents:.5,pressStep:1/127,levelRangeDb:40};function xa(t,n,e={}){let r={...Sr,...e},s=t.hop/t.sampleRate,o=d=>Math.max(1,Math.round(d/1e3/s)),l=[];for(let d=n.start;d<n.end;d++)l.push(Y(t.hz[d]));let a=l.map((d,b)=>Fe(l.slice(Math.max(0,b-2),b+3))),h=o(r.minNoteMs),u=[];for(let[d,b]of r.scales){let p=o(d),y=new Float64Array(a.length);for(let w=p;w+p<=a.length;w++)y[w]=Fe(a.slice(w,w+p))-Fe(a.slice(w-p,w));for(let w=p;w+p<=a.length;w++){let N=Math.abs(y[w]);if(N*100<b||N<Math.abs(y[w-1])||N<Math.abs(y[w+1]??0))continue;let k=Fe(a.slice(w-p,w))+y[w]/2,x=y[w]>0,M=Math.max(1,w-(p>>1));for(;M<w+(p>>1)&&(x?a[M]<k:a[M]>k);)M++;u.push(M)}}let f=[0];for(let d of u.sort((b,p)=>b-p))d-f[f.length-1]>=h&&a.length-d>=h&&f.push(d);let m=Array.from(t.db.subarray(n.start,n.end)),c=o(60);for(let d=c;d<m.length-1;d++){let b=1/0,p=-1;for(let y=d-c;y<d;y++)m[y]<b&&(b=m[y],p=y);m[d]-b>=r.reattackDb&&d-p<=o(r.attackMs)&&m[d]>=m[d+1]-.5&&m[d-c]-b>=r.reattackDb*.5&&(f.every(y=>Math.abs(y-p)>=h)&&p>=h&&m.length-p>=h&&f.push(p),d+=h)}f.sort((d,b)=>d-b);let g=(d,b)=>b-d<o(r.edgeMs)&&Math.max(...a.slice(d,b))-Math.min(...a.slice(d,b))>r.edgeCents/100;return f.length>1&&g(f[f.length-1],a.length)&&f.pop(),f.length>1&&g(0,f[1])&&f.splice(1,1),f.map(d=>n.start+d)}function Ye(t,n={}){let e={...Sr,...n},r=t.hop/t.sampleRate,s=-120;for(let h=0;h<t.hz.length;h++)t.hz[h]>0&&(s=Math.max(s,t.db[h]));let o=h=>Math.max(0,Math.min(1,1+(h-s)/e.levelRangeDb)),l=h=>Math.round(h*1e4)/1e4,a=[];for(let h of lt(t)){let u=xa(t,h,e);for(let f=0;f<u.length;f++){let m=u[f],c=f+1<u.length?u[f+1]:h.end,g=[];for(let N=m;N<c;N++)g.push(Y(t.hz[N]));let d=Math.max(0,Math.min(127,Math.round(Fe(g)))),b=-120;for(let N=m;N<Math.min(c,m+Math.round(.05/r)+1);N++)b=Math.max(b,t.db[N]);let p={t:l(t.t[m]),end:l(t.t[c-1]+r),n:d,vel:Math.max(1,Math.round(1+126*o(b))),bend:[],press:[]};e.voice!==void 0&&(p.voice=e.voice);let y=1/0,w=1/0;for(let N=m;N<c;N++){let k=g[N-m]-d,x=o(t.db[N]);(Math.abs(k-y)*100>=e.bendStepCents||N===c-1)&&(p.bend.push({t:l(t.t[N]),v:l(k)}),y=k),Math.abs(x-w)>=e.pressStep&&(p.press.push({t:l(t.t[N]),v:l(x)}),w=x)}a.push(p)}}return a}function Gt(t,n={}){return t.flatMap((e,r)=>Ye(e,{...n,voice:r})).sort((e,r)=>e.t-r.t||e.voice-r.voice)}function Ar(t){let n=["t,hz,midi,prob,db"];for(let e=0;e<t.hz.length;e++){let r=t.hz[e];n.push(`${t.t[e].toFixed(4)},${r>0?r.toFixed(4):""},${r>0?Y(r).toFixed(4):""},${t.prob[e].toFixed(3)},${t.db[e].toFixed(1)}`)}return n.join(`
`)+`
`}function At(t,n={}){let e=(r,s)=>Array.from(r,o=>Number(o.toFixed(s)));return JSON.stringify({format:"trace-curve",version:1,...n,sampleRate:t.sampleRate,hopSeconds:t.hop/t.sampleRate,fMin:t.fMin,fMax:t.fMax,about:"hz is the traced fundamental at time t (0 where nothing sounds); it is never rounded to a scale.",t:e(t.t,4),hz:e(t.hz,4),prob:e(t.prob,3),db:e(t.db,1)})+`
`}function Cr(t){let n=typeof t=="string"?JSON.parse(t):t;if(n.format!=="trace-curve")throw new Error("not a trace-curve file");let e=Math.round(n.hopSeconds*n.sampleRate);return{sampleRate:n.sampleRate,hop:e,fMin:n.fMin,fMax:n.fMax,t:Float64Array.from(n.t),hz:Float32Array.from(n.hz),prob:Float32Array.from(n.prob),db:Float32Array.from(n.db)}}var va=t=>{let n=[t&127];for(;t>>=7;)n.unshift(t&127|128);return n};function Er(t,{bendRange:n=12,channel:e=0}={}){return $r(ya(t,{bendRange:n,channel:e}))}function Ct(t,n={}){let{bendRange:e=48,members:r=15}=n,s=Array.isArray(t)?t.length&&t[0].hz?Gt(t,n):t:Ye(t,n),o=c=>Math.max(0,Math.round(c*Lr)),l=[];l.push([0,[176,101,0]],[0,[176,100,6]],[0,[176,6,r]],[0,[176,101,127]],[0,[176,100,127]]);for(let c=1;c<=r;c++)l.push([0,[176|c,101,0]],[0,[176|c,100,0]],[0,[176|c,6,e]],[0,[176|c,38,0]],[0,[176|c,101,127]],[0,[176|c,100,127]]);let a=new Array(r+1).fill(-1),h=new Array(r+1).fill(-1),u=c=>{let g=Math.max(0,Math.min(16383,Math.round(8192+c/e*8192)));return[g&127,g>>7]},f=c=>Math.max(0,Math.min(127,Math.round(c*127))),m=0;for(let c of[...s].sort((g,d)=>g.t-d.t)){let g=o(c.t),d=Math.max(g+1,o(c.end)),b=-1;for(let x=1;x<=r;x++)a[x]<=g&&(b<0||h[x]<h[b])&&(b=x);if(b<0){b=1;for(let x=2;x<=r;x++)a[x]<a[b]&&(b=x)}a[b]=d,h[b]=++m;let p=c.bend?.length?c.bend:[{t:c.t,v:(c.cents??0)/100}],y=c.press??[];l.push([g,[224|b,...u(p[0].v)]]),l.push([g,[208|b,f(y.length?y[0].v:0)]]),l.push([g,[144|b,Math.max(0,Math.min(127,c.n)),Math.max(1,Math.min(127,Math.round(c.vel??96)))]]);let w=u(p[0].v).join(),N=y.length?f(y[0].v):0,k=[...p.slice(1).map(x=>({t:x.t,b:x.v})),...y.slice(1).map(x=>({t:x.t,p:x.v}))].sort((x,M)=>x.t-M.t);for(let x of k){let M=Math.min(d-1,Math.max(g,o(x.t)));if(x.b!==void 0){let z=u(x.b);z.join()!==w&&(l.push([M,[224|b,...z]]),w=z.join())}else{let z=f(x.p);z!==N&&(l.push([M,[208|b,z]]),N=z)}}l.push([d,[128|b,Math.max(0,Math.min(127,c.n)),64]])}return $r(l)}var Lr=960;function ya(t,{bendRange:n=12,channel:e=0}={}){let r=[],s=e&15;r.push([0,[176|s,101,0]],[0,[176|s,100,0]],[0,[176|s,6,n]],[0,[176|s,38,0]],[0,[176|s,101,127]],[0,[176|s,100,127]]);let o=-120;for(let u of t.db)o=Math.max(o,u);let l=u=>Math.max(1,Math.min(127,Math.round(127*10**((u-o)/40)))),a=u=>Math.round(u*Lr),h=u=>Math.max(0,Math.min(16383,u));for(let u of lt(t)){let f=-1,m=-1;for(let g=u.start;g<u.end;g++){let d=Y(t.hz[g]);if(f<0||Math.abs(d-f)>n-.5){let p=Math.max(0,Math.min(127,Math.round(d))),y=h(Math.round(8192+(d-p)/n*8192));r.push([a(t.t[g]),[224|s,y&127,y>>7]]),f>=0&&r.push([a(t.t[g]),[128|s,f,0]]),r.push([a(t.t[g]),[144|s,p,l(t.db[g])]]),f=p,m=y;continue}let b=h(Math.round(8192+(d-f)/n*8192));b!==m&&(r.push([a(t.t[g]),[224|s,b&127,b>>7]]),m=b)}let c=a(t.t[u.end-1]+t.hop/t.sampleRate);r.push([c,[128|s,f,0]],[c,[224|s,0,64]])}return r}function $r(t){let r=t.map((h,u)=>[h[0],h[1],u]).sort((h,u)=>h[0]-u[0]||h[2]-u[2]),s=[0,255,81,3,7,161,32],o=0;for(let[h,u]of r)s.push(...va(h-o),...u),o=h;s.push(0,255,47,0);let l=[77,84,104,100,0,0,0,6,0,0,0,1,1,224],a=s.length;return Uint8Array.from([...l,77,84,114,107,a>>>24,a>>16&255,a>>8&255,a&255,...s])}var wa=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function zr(t,{width:n=1200,pxPerSemitone:e=14,from:r=0,to:s=1/0,title:o="",truth:l=null}={}){let a=[];for(let x=0;x<t.hz.length;x++)t.t[x]>=r&&t.t[x]<=s&&a.push(x);let h=a.filter(x=>t.hz[x]>0).map(x=>Y(t.hz[x]));if(!h.length)return`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="60"><text x="10" y="30">nothing traced</text></svg>`;h.sort((x,M)=>x-M);let u=Math.floor(h[0])-1,f=Math.ceil(h[h.length-1])+1,m=t.t[a[0]],c=t.t[a[a.length-1]],g=44,d=o?28:8,b=(f-u)*e,p=b+d+22,y=x=>g+(x-m)/Math.max(1e-9,c-m)*(n-g-10),w=x=>d+(f-x)*e,N=[`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${p}" viewBox="0 0 ${n} ${p}" font-family="system-ui, sans-serif" font-size="11">`,'<rect width="100%" height="100%" fill="#fff"/>'];o&&N.push(`<text x="${g}" y="18" font-size="13" fill="#222">${o.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</text>`);for(let x=u;x<=f;x++){let M=(x%12+12)%12===0;N.push(`<line x1="${g}" x2="${n-10}" y1="${w(x)}" y2="${w(x)}" stroke="${M?"#bbb":"#eee"}" stroke-width="1"/>`),(M||e>=12)&&N.push(`<text x="4" y="${w(x)+4}" fill="${M?"#555":"#aaa"}">${wa[(x%12+12)%12]}${Math.floor(x/12)-1}</text>`)}for(let x=Math.ceil(m);x<=c;x++)N.push(`<text x="${y(x)-4}" y="${p-6}" fill="#777">${x}s</text>`);if(l){let x="";for(let M of a){let z=l(t.t[M]);x+=z>0?`${x&&!x.endsWith(" ")?"L":"M"}${y(t.t[M]).toFixed(1)},${w(Y(z)).toFixed(1)}`:" "}N.push(`<path d="${x.replace(/ +/g," ").trim()}" fill="none" stroke="#e08a2c" stroke-width="3" stroke-opacity="0.45"/>`)}let k="";for(let x of a){let M=t.hz[x];k+=M>0?`${k&&!k.endsWith(" ")?"L":"M"}${y(t.t[x]).toFixed(1)},${w(Y(M)).toFixed(2)}`:" "}return N.push(`<path d="${k.replace(/ +/g," ").trim()}" fill="none" stroke="#1d3d6e" stroke-width="1.4"/>`,"</svg>"),N.join(`
`)}var Tr=new TextEncoder,Et=t=>String(t).padStart(2,"0"),ka=t=>`${t.getFullYear()}-${Et(t.getMonth()+1)}-${Et(t.getDate())} ${Et(t.getHours())}-${Et(t.getMinutes())}-${Et(t.getSeconds())}`,Ma=t=>String(t??"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+/,"").slice(0,80).trim();function Na(t){let n=2166136261;for(let e=0;e<t.length;e++)n^=t[e],n=Math.imul(n,16777619)>>>0;return n.toString(16).padStart(8,"0")}function Rr(t,{title:n="Trace",when:e=new Date,wav:r=null}={}){let s=t.voices??null,o=s?s[0]:t,l=s?Gt(s):Ye(o),a=Ct(l),h=Ma(n).replace(/\.(wav|aiff?|flac|m4a|mp3|caf|ogg)$/i,"")||"Trace",u=`${ka(e)} ${h}`,f=[{id:"notes",kind:"notes",name:s?`${h} (${s.length} voices)`:h,track:1,mpe:!0}],m=[{name:`${u}.mid`,data:a}];r&&(f.push({id:"recording",kind:"audio",name:"Recording",file:`${u}.wav`,role:"main",start:0}),m.push({name:`${u}.wav`,data:r}));let c=(s??[o]).map((b,p)=>({name:s?`${u}.voice${p+1}.trace.json`:`${u}.trace.json`,data:Tr.encode(At(b,{source:h,voice:s?p+1:void 0}))}));m.push(...c);let g={format:"mtilt-take",formatVersion:1,piece:"trace",title:h,when:e.toISOString(),keep:{reach:"everything"},files:{midi:`${u}.mid`,...r?{audio:`${u}.wav`}:{}},lanes:f,trace:{notes:l.length,voices:s?s.length:1,midi:"MPE, member channels 2-16, bend \xB148 semitones",curves:c.map(b=>b.name)}};m.push({name:`${u}.json`,data:Tr.encode(JSON.stringify(g,null,2)+`
`)});let d={envelope:"enkerli-library-item",envelopeVersion:1,id:`trace-${Na(a)}`,kind:"clip",format:"mtilt-take",formatVersion:1,title:h,creator:"user",app:"trace",savedAt:e.toISOString(),provenance:{license:"NOASSERTION",generator:{app:"trace"}},facets:{piece:"trace",lanes:r?"notes+audio":"notes",localOnly:!0},tags:["take","trace"],payload:{folder:u,take:g}};return{piece:"Trace",folder:u,files:m,itemText:JSON.stringify(d)}}function Ir(t="My source",n="any"){return{format:"trace-profile",version:1,name:t,preset:n,...Ke[n],learned:[]}}function jr(t,n,e){let r={...t},s=[],o=f=>{let m=[];for(let c=0;c<n.hz.length;c++)n.t[c]>=f.t0&&n.t[c]<=f.t1&&n.hz[c]>0&&m.push(Y(n.hz[c]));return m.sort((c,g)=>c-g),m},l=r.fMin??Ke[r.preset??"any"].fMin,a=r.fMax??Ke[r.preset??"any"].fMax,h=Y(l),u=Y(a);for(let f of e){let m=o(f),c=m.length?m[m.length>>1]:null,g=f.midi??(f.hz?Y(f.hz):f.octave&&c!==null?c+12*f.octave:null);if(f.silent&&m.length)r.minRunProb=Math.min(.4,+((r.minRunProb??it.minRunProb)*1.5).toFixed(3)),s.push(`Something was traced where nothing should be (${f.t0.toFixed(2)}\u2013${f.t1.toFixed(2)} s): voicing is now a little stricter (minRunProb ${r.minRunProb}).`);else if(f.sound&&!m.length)r.minRunProb=Math.max(.02,+((r.minRunProb??it.minRunProb)/1.5).toFixed(3)),r.rangeDb=Math.min(75,(r.rangeDb??it.rangeDb)+5),s.push(`A sound was missed (${f.t0.toFixed(2)}\u2013${f.t1.toFixed(2)} s): quieter sounds now count (rangeDb ${r.rangeDb}, minRunProb ${r.minRunProb}).`);else if(g!==null&&c!==null){let d=g-c;Math.abs(d)>=10?(d<0&&c>g+6&&(u=Math.min(u,Math.max(g+7,c-3))),d>0&&c<g-6&&(h=Math.max(h,Math.min(g-7,c+3))),s.push(`An octave fixed (${f.t0.toFixed(2)}\u2013${f.t1.toFixed(2)} s, traced ${Math.round(c)} meant ${Math.round(g)}): the range is now ${Math.round(h)} to ${Math.round(u)} (MIDI).`)):Math.abs(d)>=1&&(r.salience=Math.min(.85,+((r.salience??it.salience)+.1).toFixed(2)),s.push(`Another voice was taken for the line (${f.t0.toFixed(2)}\u2013${f.t1.toFixed(2)} s): the spectrum's evidence counts for more (salience ${r.salience}).`))}}return r.fMin=+(440*2**((h-69)/12)).toFixed(2),r.fMax=+(440*2**((u-69)/12)).toFixed(2),s.length&&(r.learned=[...r.learned??[],...s.map(f=>({when:new Date().toISOString(),what:f}))]),{profile:r,lessons:s}}function Pr(t,n,{float:e=!1}={}){let r=Array.isArray(t)?t:[t],s=r.length,o=r[0].length,l=e?32:16,a=l/8,h=o*s*a,u=new Uint8Array(44+h),f=new DataView(u.buffer),m=(g,d)=>{for(let b=0;b<4;b++)u[g+b]=d.charCodeAt(b)};m(0,"RIFF"),f.setUint32(4,36+h,!0),m(8,"WAVE"),m(12,"fmt "),f.setUint32(16,16,!0),f.setUint16(20,e?3:1,!0),f.setUint16(22,s,!0),f.setUint32(24,n,!0),f.setUint32(28,n*s*a,!0),f.setUint16(32,s*a,!0),f.setUint16(34,l,!0),m(36,"data"),f.setUint32(40,h,!0);let c=44;for(let g=0;g<o;g++)for(let d=0;d<s;d++,c+=a){let b=r[d][g];e?f.setFloat32(c,b,!0):f.setInt16(c,Math.max(-32768,Math.min(32767,Math.round(b*32767))),!0)}return u}var ze={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},ct={Clearwater:{...ze},"Velvet Current":{...ze,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...ze,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...ze,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...ze,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...ze,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Fr={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function Dr(t,n=ze){let e={...n};for(let r of Object.keys(ze)){let s=t[r];typeof s=="number"&&Number.isFinite(s)&&(e[r]=Math.max(Fr[r][0],Math.min(Fr[r][1],s)))}return e}function Sa(t){return 440*2**((t-69)/12)}var Me=t=>Math.max(0,Math.min(1,t)),Kt=new Float32Array(4097);for(let t=0;t<=4096;t++)Kt[t]=Math.sin(t*Math.PI/2048);function Ne(t){t=(t-Math.floor(t))*4096;let n=t|0;return Kt[n]+(t-n)*(Kt[n+1]-Kt[n])}function Tn(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var Rn=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},Yt=class{rate;p={...ze};voices;channels=Array.from({length:16},(n,e)=>Tn(e?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(n,e)=>Sa(e));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(n=48e3,e=32){this.rate=n,this.voices=Array.from({length:e},()=>new Rn),this.dl=new Float32Array(Math.ceil(n*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(n*.003)),this.fast=1-Math.exp(-1/(n*48e-5)),this.tap1=Math.round(.0713*n),this.tap2=Math.round(.0937*n)}zone(n){return this.lower&&n<=this.lower?0:this.upper&&n>=15-this.upper?15:n}zones(n,e,r=this.memberRange){if(!(!Number.isInteger(n)||!Number.isInteger(e)||n<0||e<0||n+e>(n&&e?14:15))){this.lower=n,this.upper=e,this.memberRange=r,this.panic();for(let s=0;s<16;s++)this.channels[s]=Tn(this.zone(s)===s?2:r)}}tune(n){if(n.length!==128&&n.length!==2048||Array.from(n).some(e=>!Number.isFinite(e)||e<0||e>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(n);for(let e of this.voices)if(e.live&&e.pedal){let r=this.frequency(e.ch,e.n);r&&e.baseHz&&(e.target*=r/e.baseHz),r&&(e.baseHz=r)}}frequency(n,e){return this.tuning[e+(this.tuning.length===128?0:128*n)]}panic(){for(let n of this.voices)n.live=n.down=n.pedal=!1;for(let n of this.channels)n.damper=!1,n.bend=n.y=n.z=0,n.exp=n.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(n,e,r,s,o=1){if(!this.frequency(n,e))return;let a;if(this.legato&&this.zone(n)!==n)for(let u of this.voices)u.live&&u.ch===n&&u.n!==e&&(u.down||!u.pedal&&this.frame-u.off<.032*this.rate&&u.gate>.3)&&(!a||u.start>a.start)&&(a=u);if(a){a.n=e,a.down=!0,a.off=-1,a.start=this.frame,a.pedal=!1,a.poly=-1,a.vel=r,a.glide=!0;return}let h=1/0;for(let u of this.voices){if(!u.live){a=u;break}let f=(u.down?4:u.pedal?2:0)+u.gate*(.1+u.e)*(.1+u.vel);f<h&&(h=f,a=u)}a&&(a.live&&(this.steal+=a.last),a.live=a.down=!0,a.pedal=a.glide=!1,a.ch=n,a.n=e,a.vel=r,a.poly=-1,a.start=this.frame,a.off=-1,a.a=a.m=a.h=a.b=a.attack=a.last=0,a.gate=a.e=a.t=a.hit=1,a.pan=s===void 0?Math.max(-.36,Math.min(.36,(e-60)*.009)):Math.max(-1,Math.min(1,s)),a.level=o,this.targets(a),a.hz=a.target)}targets(n){let e=this.channels[n.ch],r=this.zone(n.ch),s=this.channels[r],o=e!==s,l=this.frequency(n.ch,n.n);l&&(n.baseHz=l),l&&(n.target=Math.min(this.rate*.47,l*2**((e.bend*e.range+(o?s.bend*s.range:0))/12)));let a=e.y+(o?s.y:0),h=Me((n.poly>=0?n.poly:e.z)+(o?s.z:0)),u=e.vol*e.exp*(o?s.vol*s.exp:1);n.attack||(n.y=a,n.z=h,n.v=u,n.gain=n.vel),n.toY=a,n.toZ=h,n.toV=u}off(n,e){this.targets(n),n.down=!1,n.lift=e,n.off=this.frame,n.pedal=this.channels[n.ch].damper||this.channels[this.zone(n.ch)].damper}midi(n,e,r){let s=n[0],o=s&15,l=s>>4,a=n[1]&127,h=n[2]&127,u=this.channels[o];if(l===9&&h)return this.on(o,a,h/127,e,r);if(l===8||l===9){let f;for(let m of this.voices)m.live&&m.down&&m.ch===o&&m.n===a&&(!f||f.start>m.start)&&(f=m);f&&this.off(f,l===8?h/127:.5)}else if(l===14)u.bend=((h<<7)+a-8192)/8192;else if(l===13)u.z=a/127;else if(l===10)for(let f of this.voices)f.live&&f.down&&f.n===a&&f.ch===o&&(f.poly=h/127);else if(l===11){if(a===74&&(u.y=(h-64)/64),a===2&&(this.breath=h/127),a===7&&(u.vol=h/127),a===11&&(u.exp=h/127),a===101&&(u.msb=h),a===100&&(u.lsb=h),(a===98||a===99)&&(u.msb=127),u.msb===0&&u.lsb===0&&(a===6&&(u.range=h),a===38&&(u.range=Math.floor(u.range)+h/100)),a===6&&!u.msb&&u.lsb===6&&h<=15){let f=m=>h===0?m:Math.max(0,Math.min(m,14-h));o===0&&this.zones(h,f(this.upper)),o===15&&this.zones(f(this.lower),h)}if(a===121&&(this.channels[o]=Tn(u.range),this.breath=-1),a===64&&(u.damper=h>=64),a===64||a===121||a===120||a===123)for(let f of this.voices)!f.live||o!==f.ch&&o!==this.zone(f.ch)||(a===120&&(f.live=f.down=f.pedal=!1),a===123&&f.down&&this.off(f,.5),f.pedal&&!this.channels[f.ch].damper&&!this.channels[this.zone(f.ch)].damper&&(f.pedal=!1))}}render(n,e,r=0,s=n.length){let o=this.rate,l=this.p,a=this.sm;n.fill(0,r,s),e.fill(0,r,s);let h=Math.max(0,this.breath),u=this.air,f=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let d of this.voices){if(!d.live)continue;let b=d.toY,p=d.toZ,y=d.toV;d.down&&(this.targets(d),b=d.toY,p=d.toZ,y=d.toV);let w=2**((d.n-60)/57)/o,N=Math.exp(-3*w/l.decay),k=Math.exp(-3*w/l.ring),x=Math.exp(-w/.033),M=Math.exp(-6*(.57+d.lift)/(o*l.release)),z=d.glide?f:a,D=u,P=this.breathActive;for(let L=r;L<s;L++){d.hz+=(d.target-d.hz)*z,d.y+=(b-d.y)*a,d.z+=(p-d.z)*a,d.v+=(y-d.v)*a,d.gain+=(d.vel-d.gain)*a,D+=(h-D)*a,P+=((this.breath<0?0:1)-P)*a;let T=d.hz/o,O=d.z*l.press,S=d.y*l.slide,R=D*l.breath,F=Me(.78*O+.76*R),_=1-l.velocity*(1-d.gain),H=Me(.47+.55*S+.29*F),$=Me((.46/T-1.3)/(l.ratio+1)),q=l.body*(.2+.66*H+.7*_*(d.t+.48*d.hit)+.35*F)*Me((.47/T-1)/5),V=Ne(d.a+.159155*q*Ne(d.m)),C=Me(.21+.78*H+.19*F)*l.bell,j=$*C*(.25+(1.02*_+1.03*_*_)*d.t+.59*_*d.hit+1.15*Math.max(0,S)+.86*F),W=Ne(d.a+.159155*j*Ne(d.h)),se=Me((.46/T-2)/5)*l.strike*d.hit*_*(.33*Ne(d.b)+.18*Ne(2*d.a)),ue=V*.56+W*.44+(.05+.19*H)*l.body*Ne(2*d.a)*Me(.46/T-2),Re=Me(l.sustain+.56*F+.14*Math.max(S,0)),bt=d.e+(1-d.e)*Re;d.attack+=(1-d.attack)*this.fast,!d.down&&!d.pedal?d.gate*=M:d.gate+=(1-d.gate)*a;let Ae=.168*l.trim*d.level*Math.sqrt(_)*(.33+.67*_)*d.attack*d.gate*d.v,ye=(1+.54*O)*(1+l.breath*(1.36*D-.86*P)),te=(ue*bt+se)*Ae*ye*Me(.48/T-1);if(d.last=te,n[L]+=te*(1-d.pan),e[L]+=te*(1+d.pan),d.a+=T,d.a-=Math.floor(d.a),d.m+=T*2,d.m-=Math.floor(d.m),d.h+=T*(l.ratio+l.stretch*.071)+.47*l.stretch/o,d.h-=Math.floor(d.h),d.b+=T*(3.003+3.78*l.stretch),d.b-=Math.floor(d.b),d.e*=N,d.t*=k,d.hit*=x,d.gate<1e-4){d.live=!1;break}}Math.abs(d.target-d.hz)<.01&&(d.glide=!1)}let m=this.dl,c=this.dr,g=m.length;for(let d=r;d<s;d++){this.air+=(h-this.air)*a,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*a;let b=n[d]+this.steal,p=e[d]+this.steal;this.steal*=.94;let y=this.w,w=this.phase,N=y+g-o*(.012+.0024*Ne(w)),k=y+g-o*(.015+.0027*Ne(w+.31)),x=N|0,M=k|0,z=m[x%g]*(1-N+x)+m[(x+1)%g]*(N-x),D=c[M%g]*(1-k+M)+c[(M+1)%g]*(k-M);this.wetL+=.31*(c[(y+g-this.tap1)%g]-this.wetL),this.wetR+=.31*(m[(y+g-this.tap2)%g]-this.wetR),m[y]=b+.56*this.wetL,c[y]=p+.51*this.wetR;let P=l.tremolo*Ne(w*11);b=(b+l.shimmer*.57*z+l.space*.77*this.wetL)*(1+.44*P)*this.volume,p=(p+l.shimmer*.57*D+l.space*.77*this.wetR)*(1-.44*P)*this.volume,n[d]=b/Math.sqrt(1+b*b),e[d]=p/Math.sqrt(1+p*p),this.w=(y+1)%g,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=s-r}};var Ca=48,dt=(t,n,e)=>Math.min(e,Math.max(n,Math.round(t))),Ea=t=>{let n=dt(8192+8192*t/Ca,0,16383);return[n&127,n>>7]},In=(t,n,e)=>{if(!t||!t.length)return e;let r=t[0].v;for(let s of t){if(s.t>n+1e-9)break;r=s.v}return r};function La(t){let n=[],e=[],r=0;for(let s of[...t].sort((o,l)=>o.t-l.t)){let o=Math.max(0,s.t),l=Math.max(o+.005,s.end),a=e.findIndex(b=>b<=o+1e-8);a<0&&(a=e.length),e[a]=l;let h=1+a%15,u=n[Math.floor(a/15)]??=[],f=dt(s.n,0,127),m=s.n-f+(s.cents??0)/100,c=(b,...p)=>u.push({time:b,data:p}),g=b=>{c(b,224+h,...Ea(m+In(s.bend,b,0))),c(b,176+h,74,dt(In(s.slide,b,.5)*127,0,127)),c(b,208+h,dt(In(s.press,b,0)*127,0,127))};g(o),u.push({time:o,data:[144+h,f,dt(s.vel??96,1,127)],pan:s.pan,level:s.level??1});let d=new Set;for(let b of[s.bend,s.press,s.slide])for(let p of b||[])p.t>o&&p.t<l&&d.add(p.t);for(let b of[...d].sort((p,y)=>p-y))g(b);c(l,128+h,f,64),r=Math.max(r,l)}for(let s of n)s.sort((o,l)=>o.time-l.time);return{groups:n,duration:r}}function $a(t){return(t||[]).map(n=>({time:Math.max(0,n.t),data:[176,2,dt(n.v,0,127)]}))}var za=()=>new Promise(t=>setTimeout(t,0));async function Ta(t,n,e,r,s){let o=new Yt(e,32);o.p=Dr(n,o.p);let l=r.length,a=t.map(m=>({...m,frame:Math.round(m.time*e)})).sort((m,c)=>m.frame-c.frame),h=new Float32Array(128),u=new Float32Array(128),f=0;for(let m=0,c=0;m<l;m+=128,c++){let g=Math.min(128,l-m),d=m+g;h.fill(0),u.fill(0);let b=0;for(;f<a.length&&a[f].frame<d;){let p=a[f++],y=Math.max(0,p.frame-m);y>b&&o.render(h,u,b,y),o.midi(p.data,p.pan,p.level),b=y}b<g&&o.render(h,u,b,g);for(let p=0;p<g;p++)r[m+p]+=h[p],s[m+p]+=u[p];c%1500===1499&&await za()}}async function Or(t,{patch:n=ct.Clearwater,sampleRate:e=44100,channels:r=1,tail:s=1.5,length:o,breath:l,gain:a=1,also:h}={}){let{groups:u,duration:f}=La(t),m=o??f+s,c=Math.max(1,Math.ceil(e*m)),g=new Float32Array(c),d=new Float32Array(c),b=$a(l);for(let k of u)await Ta([...k,...b],n,e,g,d);let p=new OfflineAudioContext(r,c,e),y=p.createBuffer(2,c,e);y.getChannelData(0).set(g),y.getChannelData(1).set(d);let w=p.createBufferSource();w.buffer=y;let N=p.createGain();return N.gain.value=a,w.connect(N),N.connect(p.destination),w.start(0),h&&await h(p,p.destination),p.startRendering()}var pi=Object.keys(ct);var Xe=2*Math.PI;function pt(t,{drift:n=6,seed:e=1,attack:r=.03,release:s=.06}={}){let o=zn(e),l=Array.from({length:4},(g,d)=>({f:.15+o()*.9*(d+1)/2,ph:o()*Xe,a:n*(.6/(d+1))})),a=0,h=[];for(let g of t)a+=g.rest??0,h.push({...g,t0:a,t1:a+g.dur}),a+=g.dur;let u=a+.3,f=g=>{let d=h.findIndex(k=>g>=k.t0&&g<k.t1);if(d<0)return null;let b=h[d],p=g-b.t0,y=h[d-1],w=b.midi*100,N=b.legato&&y&&Math.abs(y.t1-b.t0)<1e-9;if(N&&b.glide&&p<b.glide){let k=.5-.5*Math.cos(Math.PI*(p/b.glide));w=y.midi*100+(w-y.midi*100)*k}if(!N&&b.scoop&&(w+=b.scoop*Math.exp(-p/(b.scoopTime??.06))),b.attackBend&&(w+=b.attackBend*Math.exp(-p/.05)),b.vib){let{rate:k,depth:x,delay:M=.2}=b.vib,z=Math.min(1,Math.max(0,(p-M)/.3));w+=x*z*Math.sin(Xe*k*p)}if(b.fall){let k=b.t1-g;k<.25&&(w-=b.fall*(1-k/.25)**2)}for(let k of l)w+=k.a*Math.sin(Xe*k.f*g+k.ph);return w},m=g=>{let d=h.findIndex(M=>g>=M.t0&&g<M.t1+s);if(d<0)return 0;for(let M=d+1;M<h.length&&h[M].t0<=g;M++)d=M;let b=h[d],p=g-b.t0,y=h[d-1],N=b.legato&&y&&Math.abs(y.t1-b.t0)<1e-9?1:Math.min(1,p/r),k=g>b.t1?Math.max(0,1-(g-b.t1)/s):1,x=b.decay?Math.exp(-p/b.decay):1;return N*k*x*(b.gain??1)},c=g=>{for(let d=h.length-1;d>=0;d--)if(g>=h[d].t1&&g<h[d].t1+s)return f(h[d].t1-1e-6);return null};return{total:u,segs:h,cents:g=>f(g)??c(g),amp:m}}var Xt=(t,n,e)=>1/Math.sqrt(1+((t*t-n*n)/(t*e))**2),jn={a:[[730,90],[1090,110],[2440,160]],i:[[290,60],[2250,100],[3e3,170]],o:[[570,80],[840,90],[2410,160]],u:[[320,70],[870,90],[2250,150]]},ft={voice:t=>(n,e,r)=>{let s=t(r),o=0;for(let[l,a]of s)o+=Xt(n*e,l,a*1.6);return(o+.08)*n**-1.1},bass:({pluck:t=.13,weakFundamental:n=1}={})=>e=>(e===1?n:1)*Math.abs(Math.sin(Math.PI*e*t))/e,sax:()=>(t,n)=>{let e=t*n;return t**-.45*(.35+Xt(e,520,260)+.8*Xt(e,1550,700)+.3*Xt(e,2900,900))},saw:()=>t=>1/t,square:()=>t=>t%2?1/t:0};function Br(t,n,{sampleRate:e=48e3,B:r=0,detune:s=[0],breath:o=-1/0,harmonicDecay:l=0,seed:a=7}={}){let h=zn(a),u=Math.ceil(t.total*e),f=new Float32Array(u),m=.45*e,c=s.map(k=>({d:2**(k/1200),ph:new Float64Array(80).map(()=>h()*Xe)})),g=32,d=new Float64Array(80),b=0,p=0;for(let k=0;k<u;k+=g){let x=k/e,M=t.cents(x),z=M==null?0:440*2**((M-6900)/1200);if(z>0)for(let P=1;P<80;P++)d[P]=n(P,z,x);let D=t.amp(x);D>0&&p===0&&(b=x),p=D;for(let P=k;P<Math.min(u,k+g);P++){let L=P/e,T=t.amp(L),O=t.cents(L);if(O==null||T===0)continue;let S=440*2**((O-6900)/1200),R=0;for(let F of c){let _=S*F.d;for(let H=1;H<80;H++){let $=H*_*Math.sqrt(1+r*H*H);if($>m)break;F.ph[H]+=Xe*$/e,F.ph[H]>Xe&&(F.ph[H]-=Xe);let q=d[H];l&&(q*=Math.exp(-(L-b)*H/l)),R+=q*Math.sin(F.ph[H])}}f[P]=R/c.length*T}}let y=0;for(let k=0;k<u;k++)y=Math.max(y,Math.abs(f[k]));let w=y>0?.5/y:1;for(let k=0;k<u;k++)f[k]*=w;if(o>-1/0){let k=.5*10**(o/20),x=0;for(let M=0;M<u;M++){let z=h()*2-1;x+=.3*(z-x),f[M]+=k*(z-x)*Math.sqrt(t.amp(M/e))}}return{x:f,sampleRate:e,truth:k=>{if(t.amp(k)<.003)return 0;let x=t.cents(k);return x==null?0:440*2**((x-6900)/1200)}}}function _r(){let t=[{midi:57,dur:.7,scoop:-90,scoopTime:.07,vib:{rate:5.4,depth:35,delay:.25}},{midi:60,dur:.55,legato:!0,glide:.12,vib:{rate:5.6,depth:30,delay:.2}},{midi:64,dur:.9,legato:!0,glide:.16,vib:{rate:5.8,depth:55,delay:.3}},{midi:62,dur:.45,rest:.18,scoop:-60},{midi:67,dur:1.2,legato:!0,glide:.2,vib:{rate:5.2,depth:45,delay:.35},fall:150},{midi:52,dur:.8,rest:.25,scoop:-120,scoopTime:.1,vib:{rate:5,depth:25,delay:.3}}],n=[{midi:28,dur:.6,attackBend:14,decay:1.4},{midi:33,dur:.45,rest:.05,attackBend:12,decay:1.4},{midi:36,dur:.5,legato:!0,glide:.15,decay:1.6},{midi:38,dur:.4,rest:.05,attackBend:10,decay:1.2},{midi:43,dur:.7,rest:.05,attackBend:10,decay:1.2,vib:{rate:4.5,depth:18,delay:.3}},{midi:28,dur:.8,rest:.1,attackBend:16,decay:1.5}],e=[{midi:55,dur:.5,scoop:-130,scoopTime:.06},{midi:58,dur:.35,legato:!0,glide:.05},{midi:62,dur:.8,legato:!0,glide:.07,vib:{rate:5,depth:22,delay:.3}},{midi:65,dur:.3,rest:.12,scoop:-80},{midi:63,dur:.3,legato:!0,glide:.04},{midi:60,dur:1,legato:!0,glide:.06,vib:{rate:5.3,depth:28,delay:.25},fall:400},{midi:47,dur:.7,rest:.2,scoop:-100,vib:{rate:4.8,depth:20,delay:.3}}],r=[{midi:69,dur:.4},{midi:76,dur:.5,legato:!0,glide:.09},{midi:81,dur:.8,legato:!0,glide:.09,vib:{rate:6.5,depth:50,delay:.15}},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:84,dur:.6,legato:!0,glide:.12,vib:{rate:7,depth:70,delay:.1}},{midi:93,dur:.5,legato:!0,glide:.25},{midi:57,dur:.6,rest:.2}],s=o=>o<2.2?jn.a:o<3.6?jn.i:jn.o;return[{id:"voice",label:"Solo voice (formants a, i, o)",preset:"voice",ph:pt(t,{drift:6,seed:11}),timbre:ft.voice(s),opts:{breath:-32}},{id:"bass",label:"Electric bass (plucked, stretched)",preset:"bass",ph:pt(n,{drift:2,seed:12,attack:.004,release:.05}),timbre:ft.bass(),opts:{B:15e-5,harmonicDecay:6}},{id:"bass-weak",label:"Electric bass, weak fundamental",preset:"bass",ph:pt(n,{drift:2,seed:12,attack:.004,release:.05}),timbre:ft.bass({weakFundamental:.12}),opts:{B:15e-5,harmonicDecay:6}},{id:"sax",label:"Saxophone (bright reed, breath)",preset:"sax",ph:pt(e,{drift:5,seed:13}),timbre:ft.sax(),opts:{breath:-26}},{id:"lead-saw",label:"Synth lead (7-voice detuned saw)",preset:"lead",ph:pt(r,{drift:0,seed:14,attack:.005}),timbre:ft.saw(),opts:{detune:[-18,-11,-5,0,5,11,18]}},{id:"lead-square",label:"Synth lead (square)",preset:"lead",ph:pt(r,{drift:0,seed:15,attack:.005}),timbre:ft.square(),opts:{}}]}var qr=`/**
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
  display: grid; grid-template-columns: repeat(var(--es-ribbons-n, 1), minmax(44px, 1fr)); gap: clamp(4px, 1.2vw, 8px); height: var(--es-ribbons-h, 340px);
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-ribbon { container-type: inline-size; position: relative; display: flex; flex-direction: column; box-sizing: border-box; border: 1.5px solid var(--es-fg-2); border-radius: var(--es-radius-md); background: var(--es-bg); }
.es-ribbons-board .es-ribbon { min-width: 44px; }
.es-ribbon.es-aside { border-style: dashed; }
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
.es-ribbon-finger.es-quiet { opacity: .42; }
.es-ribbon-read { position: absolute; z-index: 3; left: 50%; transform: translate(-50%, calc(-100% - 20px)); padding: 2px 7px; border-radius: 8px; background: var(--es-fg); color: var(--es-bg-raised); font: 600 12px/1.4 var(--es-font-mono); white-space: nowrap; pointer-events: none; }
@container (max-width: 90px) {
  .es-ribbon-head { padding: 4px; justify-content: center; }
  .es-ribbon-name { font-size: 12px; }
  .es-ribbon-set { font-size: 11px; }
  .es-ribbon-pill { padding: 0 5px; }
  .es-steps .es-ribbon-pill small { display: none; } /* a step's sign says it already */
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
`,Hr={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var Dn="enkerli.prefs.v1",Jt="enkerli.theme",Pn="enkerli:prefs",zt=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Vr=Object.freeze(Object.fromEntries(Object.entries(zt).map(([t,n])=>[t,n[0]]))),$t=()=>{try{return globalThis.localStorage??null}catch{return null}},Lt=null,Zt=null;function On(){try{let t=$t();if(!t)return Lt?{...Lt}:{};let n=t.getItem(Dn),e=n?JSON.parse(n):{};return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return Lt?{...Lt}:{}}}function Ur(t){Lt={...t};try{$t()?.setItem(Dn,JSON.stringify(t))}catch{}}function Gr(){try{let t=$t(),n=t?t.getItem(Jt):Zt;return n==="light"||n==="dark"?n:null}catch{return Zt}}function Ra(t){Zt=t==="light"||t==="dark"?t:null;try{Zt?$t()?.setItem(Jt,t):$t()?.removeItem(Jt)}catch{}}var Bn=(t,n)=>zt[t]?.includes(n)??!1;function Se(){let t=On(),n={...Vr};for(let r of Object.keys(zt))Bn(r,t[r])&&(n[r]=t[r]);let e=Gr();return e&&(n.colorScheme=e),n}function en(t={}){let n=On(),e={};for(let[s,o]of Object.entries(t))Bn(s,o)&&(n[s]=o,e[s]=o);"colorScheme"in e&&Ra(e.colorScheme),Ur(n);let r=Se();return Fn(r),Yr(e),r}function Kr(){return en({...Vr})}function Ia(){let t=On();if(Bn("colorScheme",t.colorScheme))return!1;let n=Gr();return n?(t.colorScheme=n,Ur(t),!0):!1}var ja=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function Tt(t=Se()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:ja("(prefers-color-scheme: dark)")?"dark":"light"}function Qt(t,n,e){e==null?t.removeAttribute(n):t.setAttribute(n,e)}function Fn(t=Se(),n=globalThis.document?.documentElement){n&&(Qt(n,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),Qt(n,"data-es-text-size",t.textSize==="system"?null:t.textSize),Qt(n,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),Qt(n,"data-es-motion",t.motion==="system"?null:t.motion))}function Yr(t){try{globalThis.dispatchEvent?.(new CustomEvent(Pn,{detail:{...t}}))}catch{}}var Wr=!1;function Xr(){Ia(),Fn(),!(Wr||typeof globalThis.addEventListener!="function")&&(Wr=!0,globalThis.addEventListener("storage",t=>{t.key!==Dn&&t.key!==Jt&&t.key!==null||(Fn(),Yr(Se()))}))}function Qr(t){let n=()=>t(Se());return globalThis.addEventListener?.(Pn,n),()=>globalThis.removeEventListener?.(Pn,n)}var Pa="mtilt:first-sounds:seen",Jr="mtilt:first-sounds:nudge-closed",Fa=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,Zr=()=>{try{return globalThis.localStorage??null}catch{return null}};function Da(t,n=Zr()){if(!t||!/^https?:$/.test(t.protocol)||!Fa.test(t.hostname))return null;let e=t.pathname.indexOf("/apps/");if(e<0||t.pathname.slice(e).startsWith("/apps/first-sounds/"))return null;try{if(n?.getItem(Pa)||n?.getItem(Jr))return null}catch{}return t.pathname.slice(0,e)+"/apps/first-sounds/"}function es(t,{location:n=globalThis.location,store:e=Zr()}={}){let r=Da(n,e);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let l=document.createElement("button");return l.type="button",l.className="es-btn es-small",l.textContent="\xD7",l.setAttribute("aria-label","Hide the First sounds link"),l.addEventListener("click",()=>{try{e?.setItem(Jr,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,l),t.appendChild(s),s}var Oa={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},ts={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Ba=0,rs='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',_a='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function G(t,n,e){let r=document.createElement(t);return n&&(r.className=n),e!=null&&(r.innerHTML=e),r}function ns({label:t,kind:n,ports:e,selectedId:r,sysex:s,noneOption:o,onSelect:l}){let a=e.some(c=>c.id===r),h=e.length>0&&(o?a:!0),u=G("div","es-device-select");u.dataset.state=e.length?h?"connected":"available":"empty";let f=G("div","es-device-select-head");f.append(G("span","es-device-icon",rs),Object.assign(G("span","es-device-name"),{textContent:t}));let m=G("span","es-device-status");if(m.append(G("span","es-device-led")),m.append(document.createTextNode(e.length&&h?s?"Connected \xB7 SysEx":"Connected":"None")),f.append(m),u.append(f),e.length){let c=G("select","es-control");c.setAttribute("aria-label",t);let g=(d,b)=>Object.assign(document.createElement("option"),{textContent:d,value:b});o&&c.append(g(o,""));for(let d of e)c.append(g(d.name,d.id));c.value=a?r:"",c.addEventListener("change",()=>l?.(c.value||null)),u.append(c)}else u.append(G("div","es-device-empty",`No ${n==="in"?"input":"output"} \u2014 connect a device`));return u}function qa(t,{onColorScheme:n,onSpacing:e}={}){let r=`es-display-panel-${t}`,s=G("div","pop-anchor es-display"),o=G("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let l=G("div","es-popover es-prefs");l.id=r,l.hidden=!0,l.setAttribute("role","group"),l.setAttribute("aria-labelledby",`${r}-title`);let a=G("div","pop-head"),h=G("span","es-eyebrow es-prefs-title");h.id=`${r}-title`,h.textContent="Display and play",a.append(h),l.append(a);let u={};for(let[N,k]of Object.entries(zt)){let x=Oa[N],M=G("fieldset","es-prefs-field"),z=G("legend","es-prefs-legend");z.textContent=x.legend,M.append(z);let D=G("div","es-prefs-choices");u[N]={};for(let P of k){let L=G("label","es-prefs-choice"),T=G("input");T.type="radio",T.name=`es-pref-${N}-${t}`,T.value=P,T.addEventListener("change",()=>{T.checked&&(en({[N]:P}),g(),N==="colorScheme"&&n?.(Tt()),N==="spacing"&&e?.(P))});let O=G("span","es-prefs-choice-text");O.textContent=x[P],L.append(T,O),D.append(L),u[N][P]={input:T,text:O}}if(M.append(D),ts[N]){let P=G("p","es-prefs-hint");P.id=`${r}-${N}-hint`,P.textContent=ts[N],M.setAttribute("aria-describedby",P.id),M.append(P)}l.append(M)}let f=G("div","es-prefs-foot"),m=G("p","es-prefs-note");m.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let c=G("button","es-btn es-small es-prefs-reset");c.type="button",c.textContent="Reset to System",c.addEventListener("click",()=>{let N=Se(),k=Kr();g(),N.colorScheme!==k.colorScheme&&n?.(Tt()),N.spacing!==k.spacing&&e?.(k.spacing)}),f.append(m,c),l.append(f),s.append(o,l);function g(){let N=Se();for(let[x,M]of Object.entries(u))for(let[z,{input:D}]of Object.entries(M))D.checked=N[x]===z;let k=u.colorScheme.system.text;k.textContent=`System (${Tt({...N,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function d(){l.style.left="0",l.style.right="auto";let N=l.getBoundingClientRect?.(),k=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!N||!k||!N.width)return;let x=8,M=0;N.right>k-x&&(M=k-x-N.right),N.left+M<x&&(M=x-N.left),M&&(l.style.left=`${M}px`)}function b(){g(),l.hidden=!1,o.setAttribute("aria-expanded","true"),d()}function p({focus:N=!0}={}){l.hidden||(l.hidden=!0,o.setAttribute("aria-expanded","false"),N&&o.focus())}o.addEventListener("click",()=>l.hidden?b():p({focus:!1})),s.addEventListener("focusout",N=>{!l.hidden&&N.relatedTarget&&!s.contains(N.relatedTarget)&&p({focus:!1})});let y=Qr(()=>g()),w=()=>{l.hidden||d()};return globalThis.addEventListener?.("resize",w),g(),{anchor:s,isOpen:()=>!l.hidden,open:b,close:p,sync:g,destroy(){y(),globalThis.removeEventListener?.("resize",w)}}}function ss(t,n={}){let e={...n},r=++Ba,s=G("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),es(t);let o=null,l=()=>{o?.remove(),o=null},a=qa(r,{onColorScheme:c=>e.onThemeChange?.(c),onSpacing:c=>h(c)});s.append(a.anchor);function h(c,g=!1){let d=e.densityTarget;d&&(c==="compact"?d.classList.add("es-dense"):g||d.classList.remove("es-dense"))}h(Se().spacing,!0);let u=c=>{o&&!s.contains(c.target)&&l(),a.isOpen()&&!a.anchor.contains(c.target)&&a.close({focus:!1})},f=c=>{if(c.key==="Escape"&&(l(),a.isOpen())){let g=a.anchor.contains(globalThis.document?.activeElement);a.close({focus:g})}};document.addEventListener("mousedown",u,!0),document.addEventListener("keydown",f);function m(){l();for(let c of[...s.children])c!==a.anchor&&c.remove();if(e.midi){let c=e.midi,g=c.inputs??null,d=c.outputs??null,b=(g?.length??0)+(d?.length??0),p=c.native?"connected":c.unavailable?"unavailable":b>0?"connected":"none",y=G("div","pop-anchor"),w=G("button","es-btn es-small midi-chip");w.id="midi-chip",w.dataset.state=p,w.title="MIDI devices",w.setAttribute("aria-haspopup","dialog"),w.setAttribute("aria-expanded","false"),w.innerHTML=`<span class="midi-led"></span>${rs}${c.native?"MIDI \xB7 native":c.unavailable?"No Web MIDI":`MIDI \xB7 ${b}`}`,w.addEventListener("click",()=>{if(o){l(),w.setAttribute("aria-expanded","false");return}o=G("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let N=G("div","pop-head");N.append(G("span","es-eyebrow","MIDI Devices")),c.badge&&N.append(G("span","feat-badge standalone",c.badge)),o.append(N);let k=G("div","es-device-bar");if(c.native)k.append(G("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(c.unavailable){let M=G("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");M.style.borderColor="var(--es-danger)",k.append(M)}else g&&k.append(ns({label:"MIDI In",kind:"in",ports:g,selectedId:c.selectedInId,sysex:c.sysex,onSelect:c.onSelectIn})),d&&k.append(ns({label:"MIDI Out",kind:"out",ports:d,selectedId:c.selectedOutId,sysex:c.sysex,noneOption:c.noneOption,onSelect:c.onSelectOut}));o.append(k),y.append(o);let x=o.getBoundingClientRect?.();x&&x.left<8&&(o.style.right="auto",o.style.left="0"),w.setAttribute("aria-expanded","true")}),y.append(w),s.append(y)}if(e.library){let c=G("button","es-btn es-small");c.id="library-toggle",c.title="Your saved things",c.setAttribute("aria-haspopup","dialog"),c.innerHTML=`${_a}Library${e.library.count!=null?`<span class="lib-count-badge">${e.library.count}</span>`:""}`,c.addEventListener("click",()=>e.library.onToggle?.()),s.append(c)}if(e.build){let c=G("span","es-btn es-small es-build-chip");c.id="build-chip",c.title="Build id",c.setAttribute("aria-label",`Build ${e.build}`),c.style.cursor="default",c.style.pointerEvents="none",c.style.opacity="0.75",c.textContent=e.build,s.append(c)}}return m(),{root:s,update(c={}){e={...e,...c},m()},destroy(){a.destroy(),document.removeEventListener("mousedown",u,!0),document.removeEventListener("keydown",f),s.remove()}}}function as(){Xr()}var _n="mtilt:handoff:",Ha="mtilt-handoff",Wa={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},Va=3600*1e3,Rt=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function qn(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function Hn(t=globalThis){try{return t.localStorage??null}catch{return null}}function os(t){let n="";for(let e=0;e<t.length;e+=32768)n+=String.fromCharCode.apply(null,t.subarray(e,e+32768));return btoa(n)}function Ua(t){let n=atob(t),e=new Uint8Array(n.length);for(let r=0;r<n.length;r++)e[r]=n.charCodeAt(r);return e}function Ga(t=Hn(),n=Date.now()){if(t)for(let e=t.length-1;e>=0;e--){let r=t.key(e);if(!(!r||!r.startsWith(_n)))try{n-(JSON.parse(t.getItem(r)).at??0)>Va&&t.removeItem(r)}catch{t.removeItem(r)}}}function Ka(t,n,{store:e=Hn(),now:r=Date.now(),base:s=globalThis.location?.href}={}){let o=Rt[t];if(!o)return{ok:!1,reason:`There is no piece called ${t}.`};if(!o.reads.includes(n.kind))return{ok:!1,reason:`${o.name} can't read ${n.kind} yet.`};if(!e)return{ok:!1,reason:"This browser keeps nothing between pages here."};Ga(e,r);let l=r.toString(36)+Math.random().toString(36).slice(2,7),a={v:1,id:l,to:t,at:r,from:n.from,kind:n.kind,name:n.name,detail:n.detail??"",filename:n.filename,mime:n.mime??"application/octet-stream"};n.bytes?a.b64=os(n.bytes):a.text=n.text??"";try{e.setItem(_n+l,JSON.stringify(a))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let h=s?new URL(`../${o.slug}/#handoff=${l}`,s).href:`../${o.slug}/#handoff=${l}`;return{ok:!0,id:l,url:h}}function is(t,n,{saveFile:e,library:r=null,open:s=l=>globalThis.open?.(l,"_blank"),shell:o=qn()}={}){let l=Rt[t];if(!l)return{ok:!1,text:`There is no piece called ${t}.`};if(o&&r)return Za(t,n,r);if(o)return e?(e(n.filename,n.mime??"application/octet-stream",n.bytes??n.text??""),{ok:!0,saved:!0,text:`Exported ${n.name} as ${n.filename} \xB7 open it in ${l.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${l.name}.`};let a=Ka(t,n);return a.ok?(!s(a.url)&&globalThis.location&&(globalThis.location.href=a.url),{ok:!0,id:a.id,url:a.url,text:`Opened a copy of ${n.name} in ${l.name} \xB7 the original stays here`}):{ok:!1,text:a.reason}}function ls(t,{store:n=Hn(),loc:e=globalThis.location,history:r=globalThis.history}={}){let s=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(e?.hash??"");if(!s||!n)return null;let o=_n+s[1],l=null;try{l=JSON.parse(n.getItem(o))}catch{l=null}n.removeItem(o);try{r?.replaceState?.(null,"",(e.pathname??"")+(e.search??""))}catch{}return!l||l.to!==t?null:Ya(l)}function Ya(t){let n=t.b64!=null?Ua(t.b64):new TextEncoder().encode(t.text??""),e={name:t.filename,type:t.mime,size:n.length,text:async()=>new TextDecoder().decode(n),arrayBuffer:async()=>n.buffer.slice(n.byteOffset,n.byteOffset+n.byteLength)};return{from:t.from,fromName:Rt[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:e}}function Xa(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function Qa(t,n,{now:e=new Date,id:r=Xa()}={}){let s={to:t,from:n.from,kind:n.kind,name:n.name,detail:n.detail??"",filename:n.filename,mime:n.mime??"application/octet-stream"};return n.bytes?s.b64=os(n.bytes):s.text=n.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:r,kind:Wa[n.kind]??"clip",format:Ha,formatVersion:1,title:n.name||n.filename,creator:"user",app:n.from,savedAt:e.toISOString(),provenance:{license:"NOASSERTION",generator:{app:n.from}},facets:{handoffTo:t,handoffFrom:n.from,carries:n.kind,localOnly:!0},tags:["handoff",`for ${Rt[t]?.name??t}`],payload:s}}function Ja(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function Za(t,n,e,r={}){let s=Rt[t];if(!s)return{ok:!1,text:`There is no piece called ${t}.`};if(!s.reads.includes(n.kind))return{ok:!1,text:`${s.name} can't read ${n.kind} yet.`};let o=Qa(t,n,r),l=Ja(o),a;try{a=await e.save(l,JSON.stringify(o,null,1))}catch(h){a={ok:!1,error:h.message}}return a?.ok?{ok:!0,kept:!0,id:o.id,file:l,text:`Kept ${n.name} in the library for ${s.name} \xB7 ${s.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${n.name} in the library: ${a?.error??"no answer"}`}}var eo=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),to={play:"Play",study:"Study"},no=`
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
`;function U(t,n,e){let r=document.createElement(t);return n&&(r.className=n),e!=null&&(r.textContent=e),r}function ro(t){if(t.getElementById("mtf-styles"))return;let n=t.createElement("style");n.id="mtf-styles",n.textContent=qr+`
`+no,t.head.appendChild(n)}function cs(t={}){let n=globalThis.document,e={...eo[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...so(t,["name","kind","side"])},r=t.shell??qn();ro(n);try{as()}catch{}let s=U("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=e.side,s.dataset.context=r?"shell":"site";let o=U("header","mtf-head es-shellbar"),l=U("div","brand"),a=U("span","mtf-icon");a.setAttribute("aria-hidden","true"),a.innerHTML=Hr[e.icon]??"";let h=U("div"),u=U("h1","nm",e.name);u.style.margin="0",h.append(u,U("div","k",[e.kind,to[e.side]].filter(Boolean).join(" \xB7 "))),l.append(a,h);let f=U("div","mtf-current");f.setAttribute("aria-label","Now open");let m=U("span","mtf-cur-label"),c=U("span","mtf-dot");c.hidden=!0,c.title="Changed since you chose it",c.setAttribute("role","img"),c.setAttribute("aria-label","changed");let g=U("span","mtf-cur-detail");f.append(m,c,g);let d=U("div","mtf-slot"),b=U("div","mtf-cont");b.hidden=!0;let p=U("button","es-btn","Continue with\u2026");p.type="button",p.setAttribute("aria-haspopup","true"),p.setAttribute("aria-expanded","false");let y=U("div","mtf-menu");y.hidden=!0,y.setAttribute("role","group"),y.setAttribute("aria-label","Continue with another piece");let w=`mtf-menu-${t.app}`;y.id=w,p.setAttribute("aria-controls",w),b.append(p,y);let N=U("div","mtf-cluster");o.append(l,f,d,b,N);let k=U("div","mtf-status");k.setAttribute("role","group"),k.setAttribute("aria-label","Where sound and time come from");let x=U("main","mtf-body");x.id="mtf-body";let M=U("footer","mtf-foot"),z=U("p","mtf-msg");z.setAttribute("role","status"),z.setAttribute("aria-live","polite"),z.dataset.idle=t.idle??"";let D=U("div","mtf-actions");if(M.append(z,D),s.append(o,k,x,M),t.content)x.append(t.content);else for(let $ of[...n.body.childNodes])$.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test($.tagName)||x.append($);n.body.prepend(s);for(let $ of x.querySelectorAll("h1"))$.closest(".mtf-keep-h1")||($.setAttribute("role","heading"),$.setAttribute("aria-level","2"));let P=null;try{P=ss(N,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let L=[],T=$=>{y.hidden=!0,p.setAttribute("aria-expanded","false"),$&&p.focus()};p.addEventListener("click",()=>{if(!y.hidden)return T(!1);O(),y.hidden=!1,p.setAttribute("aria-expanded","true"),y.querySelector("button:not(:disabled)")?.focus()}),y.addEventListener("keydown",$=>{let q=[...y.querySelectorAll("button:not(:disabled)")],V=q.indexOf(n.activeElement);$.key==="Escape"?($.preventDefault(),T(!0)):$.key==="ArrowDown"?($.preventDefault(),q[(V+1)%q.length]?.focus()):$.key==="ArrowUp"&&($.preventDefault(),q[(V-1+q.length)%q.length]?.focus())}),n.addEventListener("mousedown",$=>{!y.hidden&&!b.contains($.target)&&T(!1)},!0);function O(){y.replaceChildren();for(let $ of L){let q=typeof $.unavailable=="function"?$.unavailable():$.unavailable,V=U("button","es-btn");V.type="button";let C=r&&$.shellLabel?$.shellLabel:$.label;V.append(U("span",null,C));let j=q||(r?$.shellNote??$.note:$.note);j&&V.append(U("small",null,j)),V.disabled=!!q,V.addEventListener("click",async()=>{T(!0);try{let W=await $.run();W?.text&&H.confirm(W.text)}catch(W){H.say(W?.message||String(W))}}),y.append(V)}}let S=-60,R=null,F=$=>$<=S?"silent":`${$<-.5?"\u2212":""}${Math.abs(Math.round($))} dB`;function _(){if(!R)return;let $=k.querySelector(".it[data-key=input]");$?$.after(R):k.prepend(R)}let H={root:s,head:o,slot:d,body:x,status:k,foot:M,shell:r,cluster:P,setCurrent({label:$="",detail:q="",changed:V=!1}={}){m.textContent=$,g.textContent=q,c.hidden=!V},setStatus($={}){k.replaceChildren();for(let[q,V]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let C=$[q];if(C==null||C==="")continue;let j=typeof C=="string"?{text:C}:C,W=U(j.open?"button":"span","it");if(j.open&&(W.type="button",W.addEventListener("click",j.open)),j.on!=null){let Q=U("span","led"+(j.on?" on":""));Q.setAttribute("aria-hidden","true"),W.append(Q)}(V||j.word)&&W.append(U("b",null,j.word??V)),W.append(U("span",null,j.text)),W.dataset.key=q,k.append(W)}_()},setLevel($){if($==null){R?.remove(),R=null;return}if(!R){R=U("span","it mtf-level"),R.setAttribute("role","meter"),R.setAttribute("aria-label","Input level"),R.setAttribute("aria-valuemin",String(S)),R.setAttribute("aria-valuemax","0");let Q=U("span","bar");Q.setAttribute("aria-hidden","true"),Q.append(U("span","rms"),U("span","pk")),R.append(U("b",null,"Level"),Q,U("span","v")),_()}let q=Number.isFinite($.peak)?Math.min(0,$.peak):S,V=Number.isFinite($.rms)?Math.min(q,$.rms):q,C=Q=>`${Math.max(0,Q-S)/-S*100}%`;R.querySelector(".rms").style.width=C(V),R.querySelector(".pk").style.left=C(q);let j=q>-.1;R.classList.toggle("clip",j);let W=j?"0 dB, clip":F(q);R.querySelector(".v").textContent=W,R.setAttribute("aria-valuenow",String(Math.max(S,Math.round(q)))),R.setAttribute("aria-valuetext",q<=S?"silent":`peak ${W}`)},setContinue($=[]){L=$,b.hidden=!$.length,y.hidden||O()},say($){D.replaceChildren(),z.textContent="",z.textContent=$??""},confirm($,q=[]){H.say($);for(let V of q){let C=U("button","es-btn es-small",V.label);C.type="button",C.addEventListener("click",()=>{V.run(),V.once!==!1&&C.remove()}),D.append(C)}},arrival($,q=[]){x.querySelector(".mtf-arrival")?.remove();let V=U("div","mtf-arrival");V.setAttribute("role","region"),V.setAttribute("aria-label","What arrived"),V.append(U("p",null,$));for(let j of q){let W=U("button","es-btn es-small",j.label);W.type="button",W.addEventListener("click",()=>{j.run?.(),j.close!==!1&&V.remove()}),V.append(W)}let C=U("button","es-btn es-small","Close");return C.type="button",C.addEventListener("click",()=>V.remove()),V.append(C),x.prepend(V),V}};return H}function so(t,n){let e={};for(let r of n)t[r]!=null&&(e[r]=t[r]);return e}var Wn=Object.freeze(["reverse","pingpong","forward"]),Te=Object.freeze({min:.25,max:20,step:.05}),It=Object.freeze({min:1,max:32,step:1});var ds=(t,n,e)=>Math.min(e,Math.max(n,t));function tn({external:t=!1,playing:n=!1}={}){return{external:t,clockRunning:t?!1:n,userPaused:!1,started:0}}function us(t,n){switch(n.type){case"toggle":if(!t.external){let e=!t.clockRunning;return{...t,clockRunning:e,started:e?t.started+1:t.started}}return t.clockRunning?{...t,userPaused:!t.userPaused}:t.userPaused?{...t,userPaused:!1}:t;case"clock":return!t.external||n.running===t.clockRunning?t:n.running?{...t,clockRunning:!0,userPaused:!1,started:t.started+1}:{...t,clockRunning:!1};case"external":return n.external===t.external?t:{external:n.external,clockRunning:!1,userPaused:!1,started:t.started};default:return t}}function Vn(t){return t.clockRunning&&!(t.external&&t.userPaused)}function nn(t){return Vn(t)?"playing":t.external&&!t.clockRunning&&!t.userPaused?"ready":"paused"}var hs=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),ms=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),ps=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),fs=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function bs(t,n,e){let r=fs[t]??fs.forward;if(t!==n)return r.other;let s=nn(e);return s==="paused"&&e.external&&!e.clockRunning?r.pausedStopped:r[s]}function gs(t){let n=nn(t);return n==="paused"&&t.external&&t.clockRunning?ps.pausedHeld:ps[n]}function jt(t){if(t.mode==="sync"){let e=ds(Math.round(t.beats??4),It.min,It.max);return e===1?"1 beat":`${e} beats`}let n=ds(t.seconds??2,Te.min,Te.max);return`${Number(n.toFixed(n<1?2:1))} s`}function xs(t,n=4){if(typeof t!="number"||!(t>=0))return"";let e=Math.max(1,Math.round(n)),r=Math.floor(t+1e-9);return`Bar ${Math.floor(r/e)+1}, beat ${r%e+1}`}var vs="http://www.w3.org/2000/svg",ao={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function ys(t){let{w:n,d:e}=ao[t],r=document.createElementNS(vs,"svg");r.setAttribute("width",String(n)),r.setAttribute("height","16"),r.setAttribute("viewBox",`0 0 ${n} 16`),r.setAttribute("aria-hidden","true"),r.setAttribute("focusable","false");let s=document.createElementNS(vs,"path");return s.setAttribute("d",e),s.setAttribute("fill","currentColor"),r.appendChild(s),r}var ut=[Math.log(Te.min),Math.log(Te.max)],oo=t=>Math.round((Math.log(t)-ut[0])/(ut[1]-ut[0])*1e3),io=t=>{let n=Math.exp(ut[0]+t/1e3*(ut[1]-ut[0]));return Math.round(n/Te.step)*Te.step};function lo(t){let n=Math.round(t?.bpm??0);switch(t?.source){case"host":return n?`Host, ${n} BPM`:"Host";case"midi":return n?`MIDI clock, ${n} BPM`:"MIDI clock";default:return"Own clock"}}function ws(t,n={}){let e={directions:[...Wn],direction:"forward",state:tn(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,words:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...n};t.replaceChildren();let r=document.createElement("div");r.className="es-transport",r.setAttribute("role","group"),r.setAttribute("aria-label",e.label);let s=document.createElement("div");s.className="es-transport-seg";let o=new Map;for(let k of Wn){if(!e.directions.includes(k))continue;let x=document.createElement("button");x.type="button",x.className="es-transport-btn",x.dataset.dir=k;let M=document.createElement("span");M.className="es-transport-dot",M.setAttribute("aria-hidden","true"),x.append(ys(k),M),x.addEventListener("click",()=>{k===e.direction?e.onToggle?.():e.onDirection?.(k)}),o.set(k,x),s.appendChild(x)}s.addEventListener("keydown",k=>{let x={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(k.key in x)||o.size<2)return;let M=[...o.values()],z=M.indexOf(document.activeElement);z<0||(k.preventDefault(),M[(z+x[k.key]+M.length)%M.length].focus())});let l=document.createElement("span");l.className="es-transport-word",l.setAttribute("aria-hidden","true");let a=document.createElement("span");a.className="es-transport-pos es-num";let h=document.createElement("span");h.className="es-transport-clock";let u=document.createElement("span");u.className="es-badge";let f=document.createElement("label");f.className="es-transport-tempo";let m=document.createElement("span");m.textContent="Tempo";let c=document.createElement("input");c.type="number",c.className="es-control es-num",c.min="20",c.max="400",c.step="1",c.setAttribute("aria-label","Tempo, beats per minute");let g=document.createElement("span");g.textContent="BPM",g.setAttribute("aria-hidden","true"),f.append(m,c,g),c.addEventListener("change",()=>{let k=Math.min(400,Math.max(20,Number(c.value)||120));c.value=String(k),e.onTempo?.(k)}),h.append(u,f);let d=document.createElement("span");d.className="es-transport-loop";let b=document.createElement("button");b.type="button",b.className="es-btn es-small",b.addEventListener("click",()=>{!e.loop||!e.freeAllowed||e.onLoop?.({...e.loop,mode:e.loop.mode==="sync"?"free":"sync"})});let p=document.createElement("input");p.type="range",p.className="es-transport-length",p.setAttribute("aria-label","Loop length");let y=document.createElement("output");y.className="es-num",y.setAttribute("aria-hidden","true"),p.addEventListener("input",()=>{if(!e.loop)return;let k=Number(p.value),x=e.loop.mode==="sync"?{...e.loop,beats:k}:{...e.loop,seconds:io(k)};y.textContent=jt(x),p.setAttribute("aria-valuetext",jt(x)),e.onLoop?.(x)}),d.append(b,p,y);let w=document.createElement("p");w.className="es-sr-only",w.setAttribute("aria-live","polite"),r.append(s,l,a,h,d,w),t.appendChild(r);function N(){let k=nn(e.state),x=o.size===1,M=x&&e.words?.[k]||ms[k];r.dataset.status=k,r.setAttribute("aria-label",e.label),s.hidden=o.size===0;for(let[L,T]of o){let O=L===e.direction||x;T.classList.toggle("es-active",O),T.setAttribute("aria-pressed",String(O&&k==="playing")),T.tabIndex=O?0:-1,T.title=e.unavailable||(x?M:hs[L]),e.unavailable?T.setAttribute("aria-disabled","true"):T.removeAttribute("aria-disabled"),x?(T.replaceChild(ys(k==="playing"?"pause":"forward"),T.firstChild),T.setAttribute("aria-label",k==="playing"?e.words?.pause??"Pause":e.words?.play??"Play")):T.setAttribute("aria-label",bs(L,e.direction,e.state))}l.textContent=M;let z=xs(e.position,e.beatsPerBar);a.hidden=!z,a.textContent!==z&&(a.textContent=z);let D=x&&e.words?.[k]?`${M}.`:gs(e.state);w.textContent!==D&&(w.textContent=D),h.hidden=e.clock===null;let P=!e.clock||e.clock.source==="own";if(u.textContent=lo(e.clock),f.hidden=!P,P&&document.activeElement!==c&&(c.value=String(Math.round(e.clock?.bpm??120))),d.hidden=!e.loop,e.loop){let L=e.loop.mode==="sync"||!e.freeAllowed;b.hidden=!e.freeAllowed,b.textContent=L?"Sync":"Free",b.setAttribute("aria-label",L?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let T=L?{...e.loop,mode:"sync"}:e.loop;L?(p.min=String(It.min),p.max=String(It.max),p.step="1",p.value=String(Math.round(T.beats??4))):(p.min="0",p.max="1000",p.step="1",p.value=String(oo(Math.min(Te.max,Math.max(Te.min,T.seconds??2))))),y.textContent=jt(T),p.setAttribute("aria-valuetext",jt(T))}}return N(),{update(k){Object.assign(e,k),N()},destroy(){r.remove()},root:r}}function ks(t,{root:n=document,onRestart:e}={}){let r=s=>{if(s.code!=="Space"&&s.key!==" "||s.defaultPrevented||s.repeat||s.altKey||s.ctrlKey||s.metaKey)return;let o=s.target;o instanceof Element&&(o.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||o.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(s.preventDefault(),s.shiftKey&&e?e():t())};return n.addEventListener("keydown",r),()=>n.removeEventListener("keydown",r)}var co=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","\u266D7","\u266D3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","\u266D7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","\u266D7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","\u266D7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","\u266D7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","\u266D3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"\xB0",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","\u266D3","\u266D5"],aliases:["dim","\xB0"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","\u266F5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"\u2206",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","\u2206","\u22067"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","\u266D3","5","\u266D7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"\xB07",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","\u266D3","\u266D5","\u{1D12B}7"],aliases:["dim7","\xB07"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"\xF8",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","\u266D3","\u266D5","\u266D7"],aliases:["m7b5","\xF8","\xF87"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m\u2206",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","\u266D3","5","7"],aliases:["minMaj7","mM7","m\u2206"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+\u2206",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","\u266F5","7"],aliases:["augMaj7","+M7","+\u2206"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","\u266D3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"\u22069",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","\u22069"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","\u266D3","5","\u266D7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","\u266D3","5","\u266D7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"\u220611",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","\u220611"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","\u266D3","5","\u266D7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"\u220613",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","\u220613"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","\u266D3","5","\u266D7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","\u266D7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","\u266D7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","\u266D7","\u266F11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","\u266F11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","\u266F11","5","13","\u266D7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","\u266F11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","\u266D7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","\u266D7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","\u266D5","\u266D7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","\u266F5","\u266D7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","\u266D7","\u266D9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","\u266D7","\u266F9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","\u266D7","\u266F11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","\u266D7","\u266D13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","\u266D7","9","\u266D13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","\u266F11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","\u266F11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"\u2206add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","\u2206add13","\u220613no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"\u2206b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","\u266D13","7"],aliases:["maj7b13","M7b13","\u2206b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"\u2206#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","\u266F11"],aliases:["maj#4","\u2206#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"\u2206#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","\u266F11","5","13","7"],aliases:["maj7#11add13","\u2206#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"\u22069add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","\u220613","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","\u266D7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"\u22069#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","\u266F11"],aliases:["maj9#11","\u22069#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"\u2206#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","\u266F9","\u266F11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"\u220613#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","\u266F11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"\u2206b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","\u266D9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","\u266D5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","\u266D9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","\u266D5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"\u2206b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","\u266D5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"\u22069b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","\u266D5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","\u266D3","5","\u266D6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","\u266D3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","\u266D3","5","\u266D7","\u266D9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","\u266D3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","\u266D3","5","\u266D7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","\u266D3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","\u266D3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m\u2206b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","\u266D3","5","7","\u266D6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m\u22069b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","\u266D3","5","7","9","\u266D6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","\u266D3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","\u266D3","\u266F5","\u266D7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","\u266D3","\u266F5","\u266D7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","\u266D3","\u266F5","\u266D7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","\u266D3","5","\u266D6","\u266D9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"\xF89",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","\u266D3","\u266D5","\u266D7","9"],aliases:["m9b5","\xF89"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"\xB07M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"\xB0M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","\u266D3","\u266D5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","\u266D7","\u266D9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","\u266D7","\u266F11","\u266D13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","\u266D7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","\u266D7","\u266F9","\u266F11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","\u266D13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","\u266D7","\u266F9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","\u266D7","\u266F9","\u266D13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","\u266D7","9","\u266F11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","\u266D7","9","\u266F11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","\u266D7","9","\u266F11","\u266D13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","\u266D7","\u266D9","\u266F11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","\u266D13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","\u266D7","\u266D9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","\u266D7","\u266D9","\u266D13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","\u266D3","3","5","\u266D7","\u266D9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","\u266F5","\u266D7","\u266F9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","\u266F5","\u266D7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","\u266F5","\u266D7","9","\u266F11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","\u266F5","\u266D7","\u266D9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","\u266F5","\u266D7","\u266D9","\u266F11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","\u266D5","\u266D7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","\u266D5","\u266D7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","\u266D7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","\u266D7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","\u266D7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","\u266D7","\u266D9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","\u266D7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","\u266D7","\u266D9","\u266D13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","\u266F5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","\u266F5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","\u266D6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","\u266F5","\u266D7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","\u266D3","\u266F5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","\u266F5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","\u266F5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","\u266F5","\u266F9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(\u266D9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","\u266D3","5","\u266D9"],aliases:["mb9","madd\u266D9","m(\u266D9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(\u22067,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","\u266D7","\u22067","9"],aliases:["7Maj7add9","7(maj7,9)","7(\u22067,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(\u266D9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","\u266D7","\u266D9","11"],aliases:["7b9add11","7(\u266D9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"\xB0add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","\u266D3","\u266D5","9"],aliases:["dimadd9","dim(9)","\xB0add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"\xB07(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","9"],aliases:["dim7add9","dim7(9)","\xB07(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","\u266D3","5","\u266D7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(\u266F11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","\u266F11","5"],aliases:["add#11","(\u266F11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(\u266D7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","\u266D7"],aliases:["7no3","5(7)","5(\u266D7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,\u266D13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","\u266D3","5","\u266D13"],aliases:["mAdd9b13","m(9,\u266D13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(\u266D13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","\u266D3","5","\u266D13","\u266D7"],aliases:["m7b13","-7(\u266D13)","m7\u266D13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(\u266D13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","\u266D13","\u266D7"],aliases:["7sus4b13","7(\u266D13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,\u266D13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","\u266D3","11","5","\u266D13","6"],aliases:["m6_9_11_b13","-6(9,11,\u266D13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,\u266D9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","\u266D9","5","\u266D7"],aliases:["7b9no3","5(7,\u266D9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(\u266D9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","\u266D9","5"],aliases:["5b9","5(\u266D9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"\u2206add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","\u22067"],aliases:["M7add11","\u2206add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","\u266D7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(\u266F9,\u266F11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","\u266F9","3","\u266F11","5"],aliases:["maj#9#11","(\u266F9,\u266F11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(\u266F11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","\u266D3","\u266F11","5","6"],aliases:["m6#11","-6(\u266F11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+\u2206(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","\u266F5","13","\u22067"],aliases:["augMaj7add13","+\u2206(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"\u220613sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","\u22067"],aliases:["maj13sus4","\u220613sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"\u2206(\u266D9,\u266D13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","\u266D9","3","5","\u266D13","\u22067"],aliases:["maj7b9b13","\u2206(\u266D9,\u266D13)","Maj7\u266D9\u266D13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"\u2206b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","\u266D5","13","\u22067"],aliases:["maj7b5add13","\u2206b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","\u266D7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,\u266D13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","\u266D3","5","\u266D13","\u266D7"],aliases:["m9b13","m7(9,\u266D13)","-7(9,\u266D13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,\u266D9,\u266D13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","\u266D9","5","\u266D13","\u266D7"],aliases:["7b9b13no3","5(7,\u266D9,\u266D13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"\xB0(\u266D9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","\u266D9","\u266D3","\u266D5"],aliases:["dimb9","dim\u266D9","\xB0(\u266D9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","\u266D7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(\u266D13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","\u266D13"],aliases:["5b13","5(\u266D13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,\u266D13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","\u266D13","\u266D7"],aliases:["5_7_b13","5(7,\u266D13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5\u2206",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","\u22067"],aliases:["5Maj7","5\u2206","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,\u266F11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","\u266F11","5","\u266D7"],aliases:["5_7_#11","5(7,\u266F11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5\u2206(\u266F11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","\u266F11","5","\u22067"],aliases:["5Maj7#11","5\u2206(\u266F11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(\u266F11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","\u266F11","\u266F5"],aliases:["aug#11","+(\u266F11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(\u266D13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","\u266D13"],aliases:["sus2b13","(\u266D13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,\u266F11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","\u266D3","\u266F11","5"],aliases:["mAdd9#11","m(9,\u266F11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(\u266D9,\u266D13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","\u266D9","5","\u266D13"],aliases:["5b9b13","5(\u266D9,\u266D13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,\u266D9,\u266F5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","\u266D9","\u266F5","\u266D7"],aliases:["7b9#5no3","5(7,\u266D9,\u266F5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(\u266F9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","\u266F9","3","5","6"],aliases:["6#9","6(\u266F9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7\u266D5\u266D9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","\u266D5","\u266D7","\u266D9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7\u266D5\u266F9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","\u266D5","\u266D7","\u266F9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"\u2206\u266D5\u266F9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","\u266D5","7","\u266F9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"\xF811",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","\u266D3","\u266D5","\u266D7","9","11"],aliases:["m11b5","\xF811","m11(b5)"]}],Ms=new Map;for(let t of co)Ms.has(t.decimal)||Ms.set(t.decimal,t);function Ss(t){let n=Math.abs(t),e=t<0?"\u2212":"";return n>=1e3?`${e}${(n/1e3).toFixed(n>=1e4?1:2)}k`:n>=100?e+Math.round(n):n>=10?e+n.toFixed(1):e+n.toFixed(2)}var Pt=t=>String(Number(t.toPrecision(7))).replace("-","\u2212");function rn(t){let n=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(t).trim().replace(",","."));if(!n)return null;let e=Number(n[2]);return/^k/i.test(n[3]??"")&&(e*=1e3),(n[1]==="-"||n[1]==="\u2212")&&(e=-e),{value:e,percent:n[3]==="%"}}function sn(t,{shown:n,editable:e,commit:r,leave:s,onUnreadable:o}){let l=null,a=()=>{l=e(),t.value=l};function h(){if(l===null||t.value===l)return!0;let u=t.value,f=r(u);return f||o?.(u),a(),f}return t.addEventListener("focus",()=>{a(),t.select?.()}),t.addEventListener("change",h),t.addEventListener("blur",()=>{h(),l=null,t.value=n()}),t.addEventListener("keydown",u=>{u.key==="Enter"?(u.preventDefault(),h()?s?.():t.select?.()):u.key==="Escape"&&l!==null&&(u.preventDefault(),u.stopPropagation(),a(),s?.())}),{paint(){l===null?t.value=n():t.value===l&&a()}}}function an(t,n){let e=null,r=()=>{clearTimeout(e),e=null};t.addEventListener("pointerdown",s=>{if(s.button>0||t.disabled)return;let o=document.activeElement;o&&o!==t&&t.parentElement?.contains(o)&&o.blur(),r(),n();let l=()=>{if(t.disabled||!t.isConnected)return r();n(),e=setTimeout(l,70)};e=setTimeout(l,420)});for(let s of["pointerup","pointercancel","pointerleave","blur"])t.addEventListener(s,r);return t.addEventListener("click",s=>{s.detail===0&&n()}),t.addEventListener("contextmenu",s=>{s.preventDefault(),s.stopPropagation()}),r}function As(t,n={}){let e={min:0,max:100,step:1,values:[25,75],format:p=>String(p),onChange:null,label:"",names:null,steppers:!1,parse:null,span:null,readout:null,disabled:!1,hidden:!1,onUnreadable:null,...n};e.values=[...e.values],e.defaults=[...e.defaults??e.values];let r=document.createElement("div");r.className="es-range";let s=document.createElement("div");s.className="es-range-track";let o=document.createElement("div");o.className="es-range-band";let l=[0,1].map(p=>{let y=document.createElement("button");return y.type="button",y.className="es-range-thumb",y.dataset.i=String(p),y.setAttribute("role","slider"),y});s.append(o,...l);let a=document.createElement("div");a.className="es-range-scale",a.append(document.createElement("span"),document.createElement("span")),r.append(s,a),t.replaceChildren(r);let h=p=>(p-e.min)/(e.max-e.min)*100,u=p=>Number((Math.round(p/e.step)*e.step).toPrecision(12)),f=p=>Math.min(e.max,Math.max(e.min,p));function m(p,y,w=!1){if(e.disabled)return;let N=p===1?e.values[0]:e.min,k=p===0?e.values[1]:e.max,x=Math.min(k,Math.max(N,w?y:u(f(y))));x!==e.values[p]&&(e.values[p]=x,d())}let c=e.steppers?b():null;function g(){let[p,y]=e.values;r.hidden=!!e.hidden,r.classList.toggle("es-disabled",!!e.disabled),a.children[0].textContent=e.format(e.min),a.children[1].textContent=e.format(e.max),l[0].style.left=h(p)+"%",l[1].style.left=h(y)+"%",o.style.left=h(p)+"%",o.style.width=h(y)-h(p)+"%",l.forEach((w,N)=>{w.setAttribute("aria-label",e.names?.[N]??(N===0?"Range low":"Range high")),w.setAttribute("aria-valuemin",String(e.min)),w.setAttribute("aria-valuemax",String(e.max)),e.disabled?w.setAttribute("aria-disabled","true"):w.removeAttribute("aria-disabled"),w.setAttribute("aria-valuenow",String(e.values[N])),w.setAttribute("aria-valuetext",e.format(e.values[N]))}),e.label&&(r.setAttribute("role","group"),r.setAttribute("aria-label",e.label)),c?.paint()}function d(){g(),e.onChange?.(e.values[0],e.values[1])}l.forEach((p,y)=>{p.addEventListener("pointerdown",w=>{if(e.disabled)return;w.preventDefault(),p.focus({preventScroll:!0});try{p.setPointerCapture(w.pointerId)}catch{}p.classList.remove("releasing"),p.classList.add("grab"),r.classList.add("dragging");let N=x=>{let M=s.getBoundingClientRect(),z=(x.clientX-M.left)/M.width,D=e.min+z*(e.max-e.min),P=y===1?e.values[0]:e.min,L=y===0?e.values[1]:e.max;e.values[y]=u(Math.min(L,Math.max(P,D)));let T=0;D<e.min?T=(D-e.min)/(e.max-e.min)*M.width*.32:D>e.max&&(T=(D-e.max)/(e.max-e.min)*M.width*.32),T=Math.max(-26,Math.min(26,T)),p.style.setProperty("--ovr",T+"px"),d()},k=()=>{try{p.releasePointerCapture?.(w.pointerId)}catch{}p.removeEventListener("pointermove",N),p.removeEventListener("pointerup",k),p.removeEventListener("pointercancel",k),p.classList.remove("grab"),r.classList.remove("dragging"),p.classList.add("releasing"),p.style.setProperty("--ovr","0px"),setTimeout(()=>p.classList.remove("releasing"),520)};p.addEventListener("pointermove",N),p.addEventListener("pointerup",k),p.addEventListener("pointercancel",k)}),p.addEventListener("keydown",w=>{let N=e.step*12,k=e.values[y];if(w.key==="ArrowRight"||w.key==="ArrowUp")k+=w.shiftKey?N:e.step;else if(w.key==="ArrowLeft"||w.key==="ArrowDown")k-=w.shiftKey?N:e.step;else if(w.key==="PageUp")k+=e.step*10;else if(w.key==="PageDown")k-=e.step*10;else if(w.key==="Backspace"||w.key==="Delete")k=e.defaults[y];else if(w.key==="Home")k=e.min;else if(w.key==="End")k=e.max;else return;w.preventDefault(),m(y,k)})}),o.addEventListener("pointerdown",p=>{if(e.disabled)return;p.preventDefault();try{o.setPointerCapture(p.pointerId)}catch{}o.classList.add("grab"),r.classList.add("dragging");let y=s.getBoundingClientRect(),w=p.clientX,[N,k]=e.values,x=z=>{let D=(z.clientX-w)/y.width*(e.max-e.min),P=f(u(N+D)),L=f(u(k+D));P=Math.min(P,L),L=Math.max(P,L),e.values[0]=P,e.values[1]=L,d()},M=()=>{try{o.releasePointerCapture?.(p.pointerId)}catch{}o.removeEventListener("pointermove",x),o.removeEventListener("pointerup",M),o.removeEventListener("pointercancel",M),o.classList.remove("grab"),r.classList.remove("dragging")};o.addEventListener("pointermove",x),o.addEventListener("pointerup",M),o.addEventListener("pointercancel",M)});function b(){r.classList.add("es-range-stepped");let p=(x,M,z="")=>{let D=document.createElement(x);return D.className=M,D.textContent=z,D},y=p("div","es-slider-label");y.setAttribute("aria-hidden","true");let w=p("div","es-range-ends"),N=p("p","es-range-readout"),k=[0,1].map(x=>{let M=p("div","es-range-end"),z=p("span","es-range-name"),D=p("span","es-slider-valwrap");z.setAttribute("aria-hidden","true");let P=p("input","es-slider-val");Object.assign(P,{type:"text",autocomplete:"off",spellcheck:!1});let[L,T]=[[-1,"\u2212"],[1,"+"]].map(([S,R])=>{let F=p("button","es-stepper",R);return F.type="button",an(F,()=>m(x,e.values[x]+S*Math.max(e.step,u((e.max-e.min)/100)))),F});D.append(L,P,T),M.append(z,D),w.append(M);let O=sn(P,{shown:()=>e.format(e.values[x]),editable:()=>e.parse?e.format(e.values[x]):Pt(e.values[x]),commit(S){let R=e.parse?e.parse(S):rn(S)?.value;return R==null||!Number.isFinite(R)?!1:(m(x,R,!Number.isInteger(e.step)),!0)},leave:()=>l[x].focus({preventScroll:!0}),onUnreadable:S=>e.onUnreadable?.(S)});return{name:z,input:P,less:L,more:T,field:O}});return r.prepend(y),r.append(w,N),{paint(){let[x,M]=e.values,z=e.names??["Low","High"],D=z[0]==="Start"&&z[1]==="End",P=Math.max(...[e.min,e.max,x,M].map(L=>e.format(L).length));y.textContent=e.label,y.hidden=!e.label,k.forEach((L,T)=>{L.name.textContent=z[T],L.input.setAttribute("aria-label",`${z[T]}, type a value`),L.input.style.width=`calc(${P+.5}ch + 12px)`,L.input.readOnly=!!e.disabled,L.less.setAttribute("aria-label",`${z[T]} ${D?"earlier":"lower"}`),L.more.setAttribute("aria-label",`${z[T]} ${D?"later":"higher"}`);let O=T===0?e.min:x,S=T===0?M:e.max;L.less.setAttribute("aria-disabled",String(!!e.disabled||e.values[T]<=O)),L.more.setAttribute("aria-disabled",String(!!e.disabled||e.values[T]>=S)),L.field.paint()}),N.hidden=e.readout===!1,N.textContent=e.readout===!1?"":e.readout?e.readout(x,M):`${e.format(x)} to ${e.format(M)}${e.span?`, ${e.span(M-x)}`:""}`}}}return g(),e.onChange?.(e.values[0],e.values[1]),{el:r,get values(){return[...e.values]},update(p){Object.assign(e,p),p.values&&(e.values=[...p.values]),g()},destroy(){r.remove()}}}var go=0;function on(t,n={}){let e={label:"",showLabel:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...n},r=`es-seg-${++go}`,s=document.createElement("div");s.className="es-seg-field";let o=document.createElement("span");o.id=r;let l=document.createElement("div");l.className="es-seg",l.setAttribute("role","radiogroup"),l.setAttribute("aria-labelledby",r),s.append(o,l),t.replaceChildren(s);let a=()=>e.options.map(m=>typeof m=="object"?m:{value:m,label:String(m)}),h=[];function u(){h=a().map((m,c)=>{let g=document.createElement("label");g.className="es-seg-item";let d=document.createElement("input");d.type="radio",d.name=r,d.value=String(c);let b=document.createElement("span");return b.className="es-seg-face",b.textContent=m.label??String(m.value),m.title&&(g.title=m.title),d.addEventListener("change",()=>{!d.checked||m.value===e.value||(e.value=m.value,e.onChange?.(e.value))}),g.append(d,b),d}),l.replaceChildren(...h.map(m=>m.parentElement))}function f(){s.hidden=!!e.hidden,o.textContent=e.label,o.className=e.showLabel?"es-seg-label":"es-sr-only",e.disabled?l.setAttribute("aria-disabled","true"):l.removeAttribute("aria-disabled"),a().forEach((m,c)=>{h[c].checked=m.value===e.value,h[c].disabled=!!(e.disabled||m.disabled)})}return u(),f(),{el:s,get value(){return e.value},update(m){let c=h.indexOf(document.activeElement);Object.assign(e,m),m.options&&u(),f(),m.options&&c>=0&&(h.find(g=>g.checked)??h[0])?.focus()},destroy(){s.remove()}}}var ln=Math.PI*2;function xo(t){let n=new Set;for(let e=0;e<12;e++)t>>e&1&&n.add(e);return n}function Dt(t){let n=0;for(let e of t)n|=1<<e;return n}var vo=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function ht(t,n,e,r){return[t+e*Math.sin(r),n-e*Math.cos(r)]}function yo(t,n,e,r,s,o){let[l,a]=ht(t,n,r,s),[h,u]=ht(t,n,r,o),[f,m]=ht(t,n,e,o),[c,g]=ht(t,n,e,s);return`M ${l} ${a} A ${r} ${r} 0 0 1 ${h} ${u} L ${f} ${m} A ${e} ${e} 0 0 0 ${c} ${g} Z`}var Ft="http://www.w3.org/2000/svg";function wo(t,n){let e=t.ownerDocument?.activeElement;return e&&e!==t&&t.contains(e)?e.dataset?.[n]:void 0}function Cs(t,n={}){let e={pcs:new Set,root:null,labels:"note",names:null,colorByPc:!1,size:240,onToggle:null,...s(n)},r=document.createElementNS(Ft,"svg");r.setAttribute("viewBox","0 0 240 240"),r.setAttribute("role","group"),r.setAttribute("aria-label","Pitch-class ring"),t.replaceChildren(r);function s(h){let u={...h};return u.pcs!==void 0&&(u.pcs=typeof u.pcs=="number"?xo(u.pcs):new Set(u.pcs)),u}function o(){let h=wo(r,"pc");r.style.width=`${e.size}px`,r.style.height=`${e.size}px`;let u=120,f=120,m=112,c=74,g=[];for(let d=0;d<12;d++){let b=(d-.5)*(ln/12)+.012,p=(d+.5)*(ln/12)-.012,y=e.pcs.has(d),w=document.createElementNS(Ft,"path");w.setAttribute("d",yo(u,f,c,m,b,p)),w.setAttribute("fill",y?e.colorByPc?`var(--es-pc-${d})`:"var(--es-accent)":"var(--es-bg-sunken)"),w.setAttribute("stroke",y?"var(--es-border-strong)":"var(--es-border)"),w.setAttribute("stroke-width","1"),w.dataset.pc=String(d),e.onToggle&&(w.setAttribute("role","button"),w.setAttribute("tabindex","0"),w.setAttribute("aria-pressed",String(y)),w.style.cursor="pointer",w.addEventListener("click",()=>e.onToggle(d,!y)),w.addEventListener("keydown",k=>{(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),e.onToggle(d,!y))}));let N=document.createElementNS(Ft,"title");if(N.textContent=l(d),w.appendChild(N),g.push(w),e.labels!=="none"){let[k,x]=ht(u,f,(m+c)/2,d*ln/12),M=document.createElementNS(Ft,"text");M.setAttribute("x",k),M.setAttribute("y",x),M.setAttribute("text-anchor","middle"),M.setAttribute("dominant-baseline","central"),M.setAttribute("font-size","15"),M.setAttribute("font-family","var(--es-font-sans)"),M.setAttribute("fill",y?a(d):"var(--es-fg-muted)"),M.setAttribute("pointer-events","none"),M.textContent=l(d),g.push(M)}if(e.root===d){let[k,x]=ht(u,f,c-12,d*ln/12),M=document.createElementNS(Ft,"circle");M.setAttribute("cx",k),M.setAttribute("cy",x),M.setAttribute("r","5"),M.setAttribute("fill","var(--es-fg)"),M.setAttribute("role","img"),M.setAttribute("aria-label",`root ${l(d)}`),g.push(M)}}r.replaceChildren(...g),h!==void 0&&r.querySelector(`[data-pc="${h}"]`)?.focus()}function l(h){return e.names?.has(h)?e.names.get(h):e.labels==="pc"?String(h):vo[h]}function a(h){return e.colorByPc?"var(--es-bg)":"var(--es-accent-fg)"}return o(),{update(h){Object.assign(e,s(h)),o()},get pcs(){return new Set(e.pcs)},get mask(){return Dt(e.pcs)},destroy(){r.remove()}}}var Ot=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];var Es=t=>t.replaceAll("\u266F"," sharp ").replaceAll("\u266D"," flat ").replace(/ +/g," ").trim();function Ls(t){return t.name?`${Ot[t.tonic]} ${t.name.toLowerCase()}`:[...t.pcs].map(n=>Ot[n]).join(", ")}var cn=[{id:"major-pentatonic",name:"Major pentatonic",steps:[0,2,4,7,9]},{id:"minor-pentatonic",name:"Minor pentatonic",steps:[0,3,5,7,10]},{id:"blues",name:"Blues",steps:[0,3,5,6,7,10]},{id:"major",name:"Major",steps:[0,2,4,5,7,9,11]},{id:"dorian",name:"Dorian",steps:[0,2,3,5,7,9,10]},{id:"mixolydian",name:"Mixolydian",steps:[0,2,4,5,7,9,10]},{id:"natural-minor",name:"Natural minor",steps:[0,2,3,5,7,8,10]},{id:"harmonic-minor",name:"Harmonic minor",steps:[0,2,3,5,7,8,11]},{id:"whole-tone",name:"Whole tone",steps:[0,2,4,6,8,10]},{id:"chromatic",name:"Chromatic",steps:[0,1,2,3,4,5,6,7,8,9,10,11]}];function $s(t,n=0){let e=cn.find(r=>r.id===t);return{pcs:e.steps.map(r=>(r+n)%12).sort((r,s)=>r-s),tonic:n,name:e.name}}function Un(t,n){let e=Dt(t),r=cn.find(s=>Dt(s.steps.map(o=>(o+n)%12))===e);return{pcs:[...t].sort((s,o)=>s-o),tonic:n,name:r?.name}}var ko=t=>cn.find(n=>n.name===t.name)?.id??"",Mo=0;function zs(t,n={}){let e={label:"Set",title:"The set you play in",hint:"Touch the ring to put a note in or take it out.",disabled:!1,hidden:!1,onChange:null,set:$s("major-pentatonic",0),...n},r=`es-set-${++Mo}`,s=document.createElement("div");s.className="es-set",s.innerHTML=`
    <button type="button" class="es-set-btn" aria-haspopup="dialog"><span class="es-set-name"></span><span class="es-set-num"></span></button>
    <dialog class="es-dialog es-set-dialog" aria-labelledby="${r}">
      <h2 id="${r}"></h2>
      <p class="es-note es-set-hint"></p>
      <div class="es-set-body">
        <div class="es-set-ring"></div>
        <div>
          <label class="es-field">Named set <select class="es-control es-set-named">${cn.map(d=>`<option value="${d.id}">${d.name}</option>`).join("")}<option value="">Your own</option></select></label>
          <label class="es-field">Tonic <select class="es-control es-set-tonic">${Ot.map((d,b)=>`<option value="${b}">${d}</option>`).join("")}</select></label>
          <p class="es-note es-set-words" role="status"></p>
        </div>
      </div>
      <div class="es-row"><button type="button" class="es-btn es-primary es-big es-set-done">Done</button></div>
    </dialog>`,t.replaceChildren(s);let o=d=>s.querySelector(d),l=o(".es-set-btn"),a=o("dialog"),h=o(".es-set-named"),u=o(".es-set-tonic"),f=Cs(o(".es-set-ring"),{size:220,onToggle:(d,b)=>{let p=new Set(e.set.pcs);b?p.add(d):p.delete(d),p.size&&c(Un(p,e.set.tonic))}});h.addEventListener("change",()=>h.value?c($s(h.value,e.set.tonic)):g()),u.addEventListener("change",()=>{let d=Number(u.value),b=d-e.set.tonic;c({...e.set,tonic:d,pcs:[...e.set.pcs].map(p=>(p+b+12)%12).sort((p,y)=>p-y)})}),l.addEventListener("click",m),o(".es-set-done").addEventListener("click",()=>a.close());function m(){!a.open&&!e.disabled&&(a.showModal?a.showModal():a.setAttribute("open",""))}function c(d){e.set=d,g(),e.onChange?.(d)}function g(){let d=Dt(e.set.pcs),b=Ls(e.set),p=[...e.set.pcs].map(y=>Ot[y]).join(", ");s.hidden=!!e.hidden,l.disabled=!!e.disabled,o(".es-set-name").textContent=b,o(".es-set-num").textContent=`PCS ${d}`,l.setAttribute("aria-label",`${e.label}: ${Es(b)}, set number ${d}. Change`),o("h2").textContent=e.title,o(".es-set-hint").textContent=e.hint,h.value=ko(e.set),u.value=String(e.set.tonic),o(".es-set-words").textContent=`${p} \xB7 set number ${d}`,f.update({pcs:e.set.pcs,root:e.set.tonic})}return g(),{el:s,get set(){return e.set},update(d){Object.assign(e,d),g()},open:m,destroy(){f.destroy(),s.remove()}}}var No=0;function Ts(t,n={}){let e={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...n},r=C=>Math.max(e.min,Math.min(e.max,C));e.value=r(e.value),e.default===void 0&&(e.default=e.value);let s=`es-slider-${++No}`,o=document.createElement("div");o.className="es-slider",o.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${s}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${s}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${s}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,t.replaceChildren(o);let l=C=>o.querySelector(C),a=l(".es-slider-label"),h=l(".es-slider-val"),u=l(".es-slider-track"),f=l(".es-slider-fill"),m=l(".es-slider-thumb"),c=l(".es-slider-ends"),g=[...o.querySelectorAll(".es-stepper")],d=()=>e.curve==="exp"&&e.min>0,b=C=>Number(C.toPrecision(12)),p=C=>{let j=d()?Math.log(C/e.min)/Math.log(e.max/e.min):(C-e.min)/(e.max-e.min||1);return Math.max(0,Math.min(1,j))},y=C=>{let j=e.curve==="int"?e.step||1:e.step;return r(b(j?e.min+Math.round((C-e.min)/j)*j:C))},w=C=>(C=Math.max(0,Math.min(1,C)),y(d()?e.min*(e.max/e.min)**C:e.min+C*(e.max-e.min))),N=()=>e.min<0&&e.max>0?p(0):.5,k=C=>e.format?e.format(C):e.curve==="int"?Pt(C):Ss(C);function x(C){return!e.ends?.[0]||!e.ends?.[1]?"":C<.4?`, toward ${e.ends[0]}`:C>.6?`, toward ${e.ends[1]}`:", in the middle"}let M=()=>Math.max(Math.abs(e.min),Math.abs(e.max))<=2,z=()=>M()&&/%$/.test(k(e.value)),D=sn(h,{shown:()=>k(e.value),editable:()=>e.parse||z()?k(e.value):Pt(e.value),commit(C){if(e.disabled)return!0;let j=e.parse?null:rn(C),W=e.parse?e.parse(C):j&&(z()||j.percent&&M()?j.value/100:j.value);return W==null||!Number.isFinite(W)?!1:(T(e.curve==="int"?y(W):r(W)),!0)},leave:()=>u.focus({preventScroll:!0}),onUnreadable:C=>e.onUnreadable?.(C)});function P(){let C=[e.min,e.max,e.default,e.value,w(.25),w(.5),w(.75)].map(j=>k(j).length);h.style.width=`calc(${Math.max(...C)+.5}ch + 12px)`}function L(){let C=p(e.value);o.hidden=!!e.hidden,o.classList.toggle("es-disabled",!!e.disabled),o.classList.toggle("es-bipolar",!!e.bipolar),o.classList.toggle("es-compact",!!e.compact),o.style.setProperty("--es-slider-hue",e.hue),o.style.setProperty("--es-slider-centre",`${N()*100}%`),a.textContent!==e.label&&(a.textContent=e.label);let j=e.bipolar?Math.min(C,N()):0;f.style.left=`${j*100}%`,f.style.width=`${(e.bipolar?Math.abs(C-N()):C)*100}%`,m.style.left=`${C*100}%`,u.setAttribute("aria-valuemin",String(e.min)),u.setAttribute("aria-valuemax",String(e.max)),u.setAttribute("aria-valuenow",String(e.value)),u.setAttribute("aria-valuetext",k(e.value)+x(C)),e.disabled?u.setAttribute("aria-disabled","true"):u.removeAttribute("aria-disabled"),h.readOnly=!!e.disabled,g[0].disabled=!!e.disabled||e.value<=e.min,g[1].disabled=!!e.disabled||e.value>=e.max,c.hidden=!(e.ends?.[0]||e.ends?.[1]),c.children[0].textContent=e.ends?.[0]??"",c.children[1].textContent=e.ends?.[1]??"",D.paint()}function T(C){e.disabled||C===e.value||(e.value=C,L(),e.onChange?.(e.value))}function O(C,j=!1){e.curve==="int"?T(r(b(e.value+C*(j?1:e.step||1)))):e.step?T(r(b(e.value+C*e.step*(j?.1:1)))):T(w(p(e.value)+C*(j?.25:1)/100))}function S(){e.disabled||(e.onReset?e.onReset(e.default):T(r(e.default)))}let R=null,F=C=>{R&&!R.contains(C.target)&&_(!1)};function _(C=!0){if(!R)return;let j=R;R=null,document.removeEventListener("pointerdown",F,!0),j.remove(),C&&u.focus({preventScroll:!0})}function H(){if(e.disabled)return;_(!1),R=document.createElement("div"),R.className="es-slider-menu",R.setAttribute("role","menu"),R.setAttribute("aria-label",e.label);let C=(W,Q)=>{let se=document.createElement("button");return se.type="button",se.tabIndex=-1,se.setAttribute("role","menuitem"),se.textContent=W,se.addEventListener("click",()=>{_(!1),Q()}),R.append(se),se},j=C(`Reset to default (${k(e.default)})`,()=>{S(),u.focus({preventScroll:!0})});C("Type a value",()=>h.focus()),R.addEventListener("keydown",W=>{let Q=[...R.children],se=Q.indexOf(document.activeElement);if(W.key==="Escape")_();else if(W.key==="Tab"){_();return}else if(W.key==="ArrowDown")Q[(se+1)%Q.length].focus();else if(W.key==="ArrowUp")Q[(se-1+Q.length)%Q.length].focus();else if(W.key==="Home")Q[0].focus();else if(W.key==="End")Q.at(-1).focus();else return;W.preventDefault(),W.stopPropagation()}),document.addEventListener("pointerdown",F,!0),o.append(R),j.focus({preventScroll:!0})}o.addEventListener("contextmenu",C=>{C.target===h&&document.activeElement===h||(C.preventDefault(),R||H())});let $=null;u.addEventListener("pointerdown",C=>{if(C.button>0||e.disabled)return;C.preventDefault(),$?.(),u.focus({preventScroll:!0});try{u.setPointerCapture(C.pointerId)}catch{}u.classList.add("es-dragging");let j=Math.max(40,u.getBoundingClientRect().width),W=p(e.value),Q=C.clientX,se=C.clientY,ue=!1,Re=!1,bt=setTimeout(()=>{ue||(ye(),H())},650),Ae=te=>{if(te.pointerId!==C.pointerId)return;let Be=Math.abs(te.clientX-C.clientX),tt=Math.abs(te.clientY-C.clientY);if((Be>3||tt>3)&&(ue=!0),!ue)return;tt>26&&tt>Be&&(Re=!0);let Ce=Re||te.shiftKey||te.altKey;u.classList.toggle("es-fine",Ce);let Bt=te.clientX-Q+(Re?se-te.clientY:0);Q=te.clientX,se=te.clientY,W=Math.max(0,Math.min(1,W+Bt*(Ce?.1:1)/j)),Bt&&T(w(W))},ye=te=>{te&&te.pointerId!==C.pointerId||(clearTimeout(bt),u.classList.remove("es-dragging","es-fine"),u.removeEventListener("pointermove",Ae),u.removeEventListener("pointerup",ye),u.removeEventListener("pointercancel",ye),$=null)};$=ye,u.addEventListener("pointermove",Ae),u.addEventListener("pointerup",ye),u.addEventListener("pointercancel",ye)});let q=0;o.addEventListener("wheel",C=>{let j=document.activeElement;if(!(e.disabled||j!==u&&j!==h||!C.deltaY)){if(C.preventDefault(),Math.abs(C.deltaY)>=50||C.deltaMode){q=0,O(C.deltaY<0?1:-1);return}q+=C.deltaY,Math.abs(q)>=24&&(O(q<0?1:-1),q=0)}},{passive:!1}),u.addEventListener("keydown",C=>{if(C.ctrlKey||C.metaKey)return;let j=C.key;if(j==="ArrowRight"||j==="ArrowUp")O(1,C.shiftKey);else if(j==="ArrowLeft"||j==="ArrowDown")O(-1,C.shiftKey);else if(j==="PageUp")O(10);else if(j==="PageDown")O(-10);else if(j==="Home")T(e.min);else if(j==="End")T(e.max);else if(j==="Backspace"||j==="Delete")S();else if(j==="ContextMenu"||j==="F10"&&C.shiftKey)H();else return;C.preventDefault()});let V=g.map(C=>an(C,()=>O(Number(C.dataset.d))));return P(),L(),{el:o,get value(){return e.value},update(C){Object.assign(e,C),e.value=r(e.value),["min","max","step","curve","format","default"].some(j=>j in C)&&P(),L()},destroy(){$?.(),V.forEach(C=>C()),_(!1),o.remove()}}}function Rs(t,n={}){let e={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...n},r=document.createElement("button");r.type="button",r.className="es-toggle";let s=document.createElement("span"),o=document.createElement("span");o.className="es-toggle-state",r.append(s,o),t.replaceChildren(r);function l(){r.hidden=!!e.hidden,r.disabled=!!e.disabled,r.setAttribute("aria-pressed",String(!!e.pressed)),r.setAttribute("aria-label",`${e.label}, ${e.words[e.pressed?1:0]}`),s.textContent=e.label,o.textContent=e.words[e.pressed?1:0],o.style.minWidth=`${Math.max(...e.words.map(a=>a.length))}ch`}return r.addEventListener("click",()=>{e.pressed=!e.pressed,l(),e.onChange?.(e.pressed)}),l(),{el:r,get pressed(){return!!e.pressed},update(a){Object.assign(e,a),l()},destroy(){r.remove()}}}var So=300,mt=(t,n)=>t.dispatchEvent(new Event(n,{bubbles:!0}));function Ao(t,n){let e=t.getAttribute("aria-label");if(e)return e;if(!n)return t.title||t.id;let r=n.cloneNode(!0);for(let s of r.querySelectorAll("input, select, output, svg"))s.remove();return r.textContent.replace(/\s+/g," ").trim().replace(/\s*:$/,"")}function Gn(t,n){let e=t.closest("label"),r=e&&e.querySelectorAll("input, select, textarea, button").length===1,s=!e&&t.id?[...t.getRootNode().querySelectorAll("label")].find(u=>u.htmlFor===t.id)??null:null,o=n.label??Ao(t,e??s),l=document.createElement("div"),a=document.createElement("div");l.className=`es-form-field${n.className?` ${n.className}`:""}`;let h=r?e:t;if(r&&(e.id&&(l.id=e.id),e.className&&(l.className+=` ${e.className}`)),l.hidden=!!(r&&e.hidden),r)for(let u of e.attributes)(u.name.startsWith("data-")||u.name==="style")&&l.setAttribute(u.name,u.value);return h.replaceWith(l),t.classList.add("es-native"),t.tabIndex=-1,l.append(a,t),s&&s.remove(),{box:l,slot:a,label:o}}function Co(t,n,e){let r=Object.getPrototypeOf(t),s=null;for(;r&&!(s=Object.getOwnPropertyDescriptor(r,n));)r=Object.getPrototypeOf(r);return s?.set?(Object.defineProperty(t,n,{configurable:!0,get(){return s.get.call(this)},set(o){s.set.call(this,o),e()}}),()=>{delete t[n]}):()=>{}}function Kn(t,n,e,{sync:r,props:s,focus:o}){let l=s.map(h=>Co(t,h,r)),a=new MutationObserver(r);a.observe(t,{attributes:!0,childList:!0,subtree:!0,attributeFilter:["min","max","step","disabled","hidden","title","aria-label","selected"]});for(let h of["input","change"])t.addEventListener(h,r);return t.focus=h=>o()?.focus(h),r(),{el:n,field:t,control:e,sync:r,destroy(){a.disconnect();for(let h of l)h();for(let h of["input","change"])t.removeEventListener(h,r);delete t.focus,e.destroy()}}}var De=(t,n)=>t===null||t===""||!Number.isFinite(Number(t))?n:Number(t);function Eo(t,n={}){let{className:e,...r}=n,{box:s,slot:o,label:l}=Gn(t,n),a=De(t.value,0),u=t.step==="any"?null:De(t.getAttribute("step"),1),f=u!==null&&Number.isInteger(u)&&Number.isInteger(De(t.min,0));t.type==="range"&&(t.step="any");let m=!1,c=null,g=Ts(o,{step:u,curve:f?"int":"lin",default:a,value:a,min:De(t.min,0),max:De(t.max,100),...r,label:l,onChange:b=>{m=!0,t.value=String(b),mt(t,"input"),m=!1,clearTimeout(c),c=setTimeout(()=>{m=!0,mt(t,"change"),m=!1,d()},So),r.onChange?.(b)}});function d(){if(m)return;let b={min:De(t.min,r.min??0),max:De(t.max,r.max??100),value:De(t.value,g.value),disabled:t.disabled,hidden:t.hidden};g.update(b),t.title&&(g.el.title=t.title)}return Kn(t,s,g,{sync:d,props:["value"],focus:()=>g.el.querySelector("[role=slider]")})}function Lo(t,n={}){let{className:e,...r}=n,{box:s,slot:o,label:l}=Gn(t,n),a=Rs(o,{...r,label:l,pressed:t.checked,onChange:u=>{t.checked=u,mt(t,"input"),mt(t,"change"),r.onChange?.(u)}});return Kn(t,s,a,{sync:()=>{a.update({pressed:t.checked,disabled:t.disabled,hidden:t.hidden}),(t.title||t.dataset.title)&&(a.el.title=t.title);let u=t.getAttribute("aria-describedby");u&&a.el.setAttribute("aria-describedby",u)},props:["checked"],focus:()=>a.el})}function $o(t,n={}){let{className:e,...r}=n,{box:s,slot:o,label:l}=Gn(t,n),a=()=>[...t.options].map(m=>({value:m.value,label:r.words?.[m.value]??m.textContent,title:m.title,disabled:m.disabled})),h="",u=on(o,{showLabel:!0,...r,label:l,options:a(),value:t.value,onChange:m=>{t.value=m,mt(t,"input"),mt(t,"change"),r.onChange?.(m)}});return Kn(t,s,u,{sync:()=>{let m=a(),c=JSON.stringify(m),g={value:t.value,disabled:t.disabled,hidden:t.hidden};u.update(c===h?g:{...g,options:m}),h=c,t.title&&(u.el.title=t.title)},props:["value","selectedIndex"],focus:()=>u.el.querySelector("input:checked")??u.el.querySelector("input")})}function Is(t,n={}){let e={};for(let r of[...t.querySelectorAll("input, select")]){let s=n[r.id];if(s===!1||r.classList.contains("es-native")||r.closest(".es-slider, .es-seg, .es-toggle, .es-range"))continue;let o=typeof s=="object"?s:{},l=null;r.tagName==="SELECT"?s==="strip"||o.strip?l=$o(r,o):r.classList.add("es-control"):r.type==="range"||r.type==="number"?l=Eo(r,o):r.type==="checkbox"?l=Lo(r,o):["text","search","url"].includes(r.type)&&r.classList.add("es-control"),l&&r.id&&(e[r.id]=l)}return e}var dn=.02,Ps=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],ie=t=>{let n=Math.round(t),e=Math.round((t-n)*100);return`${Ps[(n%12+12)%12]}${Math.floor(n/12)-1}${e?e>0?` +${e}\xA2`:` \u2212${-e}\xA2`:""}`},Fs=t=>440*2**((t-69)/12),zo={c:0,d:2,e:4,f:5,g:7,a:9,b:11};function pn(t){let n=String(t??"").trim().replace(/−/g,"-").replace(/,/g,".");if(!n)return null;let e=null,r=/^(\d+(?:\.\d+)?)\s*(?:hz)?$/i.exec(n);if(r)e=Number(r[1]);else{let s=/^([a-g])\s*([#♯b♭]?)\s*(-?\d)\s*(?:([+-])\s*(\d+(?:\.\d+)?)\s*(?:¢|c|cents?)?)?$/i.exec(n);if(!s)return null;let o=s[2]==="#"||s[2]==="\u266F"?1:s[2]==="b"||s[2]==="\u266D"?-1:0,l=s[4]?(s[4]==="-"?-1:1)*Number(s[5]):0,a=12*(Number(s[3])+1)+zo[s[1].toLowerCase()]+o+l/100;e=Fs(a)}return e>=20&&e<=5e3?{hz:e,midi:Y(e)}:null}function Ds(t,n,e=1/0){return!Number.isFinite(t)||!Number.isFinite(n)?{ok:!1,message:"Type a start and an end, in seconds."}:(t<0&&(t=0),n>e&&(n=e),t>=n?{ok:!1,message:"The start must come before the end."}:n-t<dn-1e-9?{ok:!1,message:`A passage needs at least 20 ms (0.02 s): anything shorter is taken as a stray tap, and holds too few cycles to hear a pitch in. This one lasts ${Math.round((n-t)*1e3)} ms.`}:{ok:!0,t0:t,t1:n})}function fn(t){if(!t)return[];let n=t.hop/t.sampleRate;return lt(t).map((e,r)=>{let s=[];for(let h=e.start;h<e.end;h++)s.push(Y(t.hz[h]));s.sort((h,u)=>h-u);let o=s[Math.floor(s.length*.02)],l=s[Math.min(s.length-1,Math.floor(s.length*.98))],a=e.t1+n;return{n:r+1,t0:e.t0,t1:a,dur:a-e.t0,low:o,high:l}})}function un(t){let n=Math.round(t.low)===Math.round(t.high)?`around ${ie(Math.round(t.low))}`:`from ${ie(Math.round(t.low))} to ${ie(Math.round(t.high))}`;return`Phrase ${t.n}, ${t.t0.toFixed(2)} to ${t.t1.toFixed(2)} s, ${t.dur.toFixed(2)} s, ${n}`}var Je=(t,n)=>Math.max(0,Math.min(t.t.length-1,Math.round(n*t.sampleRate/t.hop))),Yn=t=>(Math.round(t)%12+12)%12,To=t=>Ps[Yn(t)];function Os(t,{minShare:n=.03}={}){let e=new Array(12).fill(0),r=0;for(let l of t?.hz??[])l>0&&(e[Yn(Y(l))]++,r++);if(!r)return[];let s=e.indexOf(Math.max(...e)),o=[];for(let l=0;l<12;l++){let a=(s+l)%12;e[a]/r>=n&&o.push(a)}return o}var hn=t=>t.map(To).join(" ");function Bs(t,n){if(!n?.length)return null;let e=null;for(let r=Math.floor(t)-6;r<=Math.ceil(t)+6;r++)n.includes(Yn(r))&&(e==null||Math.abs(t-r)<Math.abs(t-e))&&(e=r);return e}var js=t=>t===0?"exactly":t>0?`+${t} cents`:`\u2212${-t} cents`;function Xn(t,n,e={kind:"grid"},r=null){let s=Je(t,n),o=t.hz[s],l=`${n.toFixed(3)} s`;if(!(o>0))return`${l} \xB7 silent`;let a=Y(o),h="";if(e.kind==="grid"){let m=Math.round(a);h=` \xB7 ${ie(m)} ${js(Math.round((a-m)*100))}`}else if(e.kind==="set"&&e.pcs?.length){let m=Bs(a,e.pcs);h=` \xB7 ${ie(m)} ${js(Math.round((a-m)*100))}, nearest in the set`}else e.kind==="drone"&&Number.isFinite(e.midi)&&(h=` \xB7 ${(Math.round((a-e.midi)*100)%1200+1200)%1200} cents above the drone's ${ie(Math.round(e.midi)).replace(/-?\d+$/,"")}`);let u=r?r(t.t[s]):0,f=u>0?` (true pitch ${u.toFixed(2)} Hz, ${ie(Y(u))})`:"";return`${l} \xB7 ${o.toFixed(2)} Hz${h}${f}`}function _s(t,n,e){let r=Je(t,n),s=Math.max(r+1,Math.min(t.t.length,Je(t,e)+1)),o=t.t[r];return{...t,t:Float64Array.from(t.t.subarray(r,s),l=>l-o),hz:t.hz.slice(r,s),prob:t.prob.slice(r,s),db:t.db.slice(r,s),offset:o}}function qs(t,n=10){let e=0,r=0;for(let s of t.hz)if(s>0){e++;let o=Y(s);Math.abs(o-Math.round(o))*100<n&&r++}return e?r/e:null}function Hs(t,n,e=10){if(!n?.length)return null;let r=0,s=0;for(let o of t.hz)if(o>0){r++;let l=Y(o);Math.abs(l-Bs(l,n))*100<e&&s++}return r?s/r:null}function mn(t,n=!1){let e=Math.max(.001,(Number(t)||0)/100),r=10**Math.floor(Math.log10(e)),s=e/r,o=(s<1.5?1:s<3.5?2:s<7.5?5:10)*r;return Number((Math.max(.001,o)*(n?10:1)).toPrecision(6))}var Qn=t=>t<1?`${Math.round(t*1e3)} ms`:`${+t.toFixed(2)} s`,Ze=(t,n)=>`${t.toFixed(2)}\u2013${n.toFixed(2)} s (${(n-t).toFixed(2)} s)`;function Oe(t){let n=t.silent?"nothing sounds":t.sound?"something sounds":t.octave?`an octave ${t.octave<0?"lower":"higher"}`:t.midi!=null?`at ${ie(t.midi)} (${Fs(t.midi).toFixed(1)} Hz)`:"changed";return`${t.t0.toFixed(2)}\u2013${t.t1.toFixed(2)} s: ${n}`}var et=.3,Ws=["sound","trace","both"];function Vs(t){let n=i=>document.getElementById(i),e=t.frame??cs({app:"trace",idle:"Open a recording or pick a test line to begin."}),r=!!e.shell;e.slot.append(n("source"));let s={format:i=>`${i} Hz`};Is(n("result"),{what:"strip",reference:"strip",compare:"strip",fmin:s,fmax:s});let o=null,l="",a=null,h=null,u=null,f={t0:0,t1:1},m=0,c=null,g=null,d=[],b=[],p=null,y=null,w=!1,N="forward",k=null,x=0,M="both",z="whole",D=!1,P="after";try{let i=globalThis.localStorage?.getItem("trace.hear");Ws.includes(i)&&(M=i)}catch{}let L={kind:"set",midi:null,pcs:[],auto:!0},T=null,O=[],S={start:0,from:0,len:0,loop:!1,offset:0,on:!1},R=null,F="none",_=0,H=!1,$=null;try{$=JSON.parse(globalThis.localStorage?.getItem("trace.profile")??"null")}catch{$=null}let q=i=>{n("cursorSay").textContent="",n("cursorSay").textContent=i},V=i=>{n("status").textContent=i,n("emptyStatus").textContent=n("result").hidden?i:""},C=()=>o?o.x.length/o.sampleRate:a?a.t[a.t.length-1]+a.hop/a.sampleRate:1,j=()=>{let i=Number(n("fmin").value)||void 0,v=Number(n("fmax").value)||void 0,E={preset:n("preset").value,fMin:i,fMax:v};return n("useProfile").checked&&$&&(E.profile=$,delete E.fMin,delete E.fMax),E};function W(){if(r){let i=H?{text:"The track \xB7 recording",on:!0}:F==="file"?{text:`Audio file \xB7 ${o?.name??""}`}:F==="track"||_>0?{text:`The track \xB7 ${(o&&F==="track"?C():_).toFixed(1)} s recorded`}:F==="demo"?{text:`Test line \xB7 ${l}`}:{text:"The track \xB7 press Record the track"};e.setStatus({input:i,output:"Passes audio through",clock:"Host"})}else e.setStatus({input:F==="file"?`Audio file \xB7 ${o?.name??""}`:F==="demo"?`Test line \xB7 ${l}`:F==="kept"?`Kept curve \xB7 ${l}`:"No recording yet",output:"This browser"})}function Q(){if(!a){e.setCurrent({label:"",detail:""});return}let i=fn(a).length;e.setCurrent({label:l,detail:`${C().toFixed(1)} s \xB7 ${i} phrase${i===1?"":"s"}${d.length?` \xB7 ${d.length} correction${d.length===1?"":"s"}`:""}`,changed:d.length>0})}let se=i=>{let v=Ke[i];n("fmin").value=v.fMin,n("fmax").value=v.fMax};se("any");function ue(){let i=n("preset"),v=i.options[i.selectedIndex]?.textContent.replace(/ \(.*\)$/,"")??"",E=n("useProfile").checked&&$;n("settingsSum").textContent=E?`${v}, learned settings \u201C${$.name}\u201D`:`${v}, ${n("fmin").value} to ${n("fmax").value} Hz`,n("profileName").textContent=E?$.name:"the defaults",n("profileName2").textContent=$?`\u201C${$.name}\u201D`:"none yet"}n("preset").onchange=()=>{se(n("preset").value),ue(),o&&Be()},n("fmin").onchange=n("fmax").onchange=ue;let Re=_r();for(let i of Re){let v=document.createElement("option");v.value=i.id,v.textContent=i.label,n("demo").append(v)}n("demo").onchange=()=>{let i=Re.find(E=>E.id===n("demo").value);if(!i)return;let v=Br(i.ph,i.timbre,i.opts);n("preset").value=i.preset,se(i.preset),te({x:v.x,sampleRate:v.sampleRate,name:`${i.id}.wav`},v.truth,`${i.label.replace(/ \(.*\)$/,"")} test line`,"demo")};async function bt(i){T??=new AudioContext;let v=await T.decodeAudioData(await i.arrayBuffer()),E=new Float32Array(v.length);for(let I=0;I<v.numberOfChannels;I++){let A=v.getChannelData(I);for(let K=0;K<E.length;K++)E[K]+=A[K]/v.numberOfChannels}return{x:E,sampleRate:v.sampleRate,name:i.name||"recording"}}async function Ae(i){V(`Opening ${i.name}\u2026`);try{let v=await bt(i);n("demo").value="",te(v,null,v.name.replace(/\.[^.]+$/,""),"file")}catch(v){V(`Couldn't open ${i.name}: ${v.message}`)}}n("files").onchange=()=>{n("files").files[0]&&Ae(n("files").files[0])},t.openFiles&&(n("filesLabel").hidden=!0,n("chooseSound").hidden=!1,n("chooseSound").onclick=()=>t.openFiles(Ae));let ye=e.body;ye.addEventListener("dragover",i=>{i.preventDefault(),(n("result").hidden?n("empty"):n("view")).classList.add("over")}),ye.addEventListener("dragleave",()=>{n("empty").classList.remove("over"),n("view").classList.remove("over")}),ye.addEventListener("drop",i=>{i.preventDefault(),n("empty").classList.remove("over"),n("view").classList.remove("over"),i.dataTransfer?.files?.[0]&&Ae(i.dataTransfer.files[0])}),t.capture&&(n("captureBox").hidden=!1,n("captureNote").hidden=!1,n("capture").onclick=async()=>{if(H=!H,n("capture").setAttribute("aria-pressed",String(H)),n("capture").textContent=H?"Stop and trace":"Record the track",W(),H){t.capture.start(),e.say("Recording the track\u2026 play it in the host, then press Stop and trace.");return}let i=await t.capture.stop();if(!i||!i.channels?.length||!i.channels[0].length){e.say("Nothing reached the plug-in while it recorded."),W();return}let v=i.channels[0].length,E=new Float32Array(v);for(let I of i.channels)for(let A=0;A<v;A++)E[A]+=I[A]/i.channels.length;_=v/i.sampleRate,te({x:E,sampleRate:i.sampleRate,name:"track.wav"},null,"The track","track")});function te(i,v,E,I){We(),o=i,h=v,l=E??i.name,F=I??"file",d=[],b=[],u=null,c=null,g=null,y=null,p=null,m=0,L={...L,auto:!0},n("selMsg").textContent="",n("compareRow").hidden=!0,n("previewNote").textContent="",kn.update({value:null}),n("pitchRow").hidden=!0,nt("whole"),n("retrace").disabled=!1,W(),Be({fresh:!0})}n("retrace").onclick=()=>{u=null,Be()};function Be({fresh:i=!1}={}){if(!o)return;let v=o.x.length/o.sampleRate;w=!0,le(),V(`Tracing ${l} (${v.toFixed(1)} s)\u2026`),setTimeout(()=>{let E=performance.now(),I=j();(!d.length||!u)&&(u=Ge(o.x,o.sampleRate,I)),a=d.length?Ge(o.x,o.sampleRate,{...I,hints:d}):u,w=!1,i&&(f={t0:0,t1:Math.max(.5,v)}),tt(),V(`Traced ${l}: ${v.toFixed(1)} s in ${((performance.now()-E)/1e3).toFixed(1)} s.`),Ce()},30)}function tt(){n("empty").hidden=!0,n("result").hidden=!1,n("legend").textContent=h?"The coloured line is the trace; the wide dashed one, the test line's true pitch. Shaded with edges: the passage; hatched: corrections applied; the upright line with a notch is the cursor.":"The coloured line is the trace. Shaded with edges: the passage; hatched: corrections applied; the upright line with a notch is the cursor.",gt(),gn(),st(),Q(),W(),ue(),le(),Ve(),J(),Ee()}function Ce(){a&&t.remember?.({name:o?.name??l??"kept take",preset:n("preset").value,hear:M,curve:At(a,{source:o?.name}),profile:$})}function Bt(i,v="kept take"){We(),a=Cr(i),h=null,o=null,u=null,d=[],b=[],c=null,y=null,m=0,L={...L,auto:!0},l=v,F="kept",f={t0:0,t1:Math.max(.5,C())},nt("whole"),tt(),V(`Showing ${v}, kept with the project. Bring the recording again to hear it or correct it.`)}function gt(){Us();let i=Nr(a),v=Mr(a),E=fn(a),I=[];if(!i)I.push("<p>Nothing pitched was found. Open <b>Tracking settings</b> to choose another <b>What is it?</b> or widen the range.</p>"),n("found").textContent="Nothing pitched found.";else{let A=`from ${ie(Math.round(i.low))} to ${ie(Math.round(i.high))}`;if(n("found").textContent=`${E.length} phrase${E.length===1?"":"s"} \xB7 ${A}.`,I.push(`<p><b>${E.length} phrase${E.length===1?"":"s"}</b>, ${A}, centred on ${ie(i.middle)}.</p>`),v?I.push(`<p><b>Vibrato</b>, clearest from ${v.t0.toFixed(1)} to ${v.t1.toFixed(1)} s: ${v.rate.toFixed(1)} times a second, about \xB1${v.depth.toFixed(0)} cents.</p>`):I.push("<p>No steady vibrato anywhere.</p>"),L.kind==="set"&&L.pcs.length){let K=Hs(a,L.pcs);I.push(`<p>Against the set's pitch classes, <b>${hn(L.pcs)}</b>${L.auto?" (the ones this line dwells on)":""}: <b>${Math.round(K*100)}%</b> of the time it sits within 10 cents of one of them, in equal temperament; the rest is movement between them, or another tuning. A reference, not a score.</p>`)}else if(L.kind==="grid"){let K=qs(a);I.push(`<p>Against the semitone grid: <b>${Math.round(K*100)}%</b> of the time it sits within 10 cents of an equal-tempered note; the rest is movement between notes, or another tuning. A reference, not a score.</p>`)}else L.kind==="drone"&&I.push(`<p>Read against a drone on ${Number.isFinite(L.midi)?ie(Math.round(L.midi)):"(type a note)"}: the dashed lines mark the drone in each octave, and the cursor reads cents above it.</p>`)}n("words").innerHTML=I.join("")}function Us(){L.auto&&a&&(L.pcs=Os(a)),L.pcs.length&&Gs.update({set:Un(L.pcs,L.pcs[0])})}let Gs=zs(n("setPill"),{label:"Read against",title:"The set the line is read against",hint:"Its notes are the lines behind the pitch. Nothing in the line moves.",onChange:i=>{i.pcs.length&&(L={...L,pcs:[i.tonic,...i.pcs.filter(v=>v!==i.tonic)].filter(v=>i.pcs.includes(v)),auto:!1},bn(),e.say(`The reference is now the set ${hn(L.pcs)}.`))}}),bn=()=>{a&&(gt(),J(),Ee())};n("reference").onchange=()=>{let i=n("reference").value;n("droneBox").hidden=i!=="drone",n("setBox").hidden=i!=="set",L={...L,kind:i,midi:pn(n("drone").value)?.midi??null},bn()},n("setFromLine").onclick=()=>{L={...L,auto:!0},bn(),e.say(a?`The reference is the set this line dwells on: ${hn(L.pcs)}.`:"The set will come from the line once one is traced.")},n("drone").onchange=()=>{L.midi=pn(n("drone").value)?.midi??null,a&&(gt(),J(),Ee())};let me=[],_e=-1;function gn(){me=fn(a);let i=n("phrases"),v=C();i.replaceChildren();for(let E of me){let I=document.createElement("button");I.type="button",I.id=`ph-${E.n}`,I.textContent=String(E.n),I.setAttribute("aria-label",un(E)),I.style.left=`min(${E.t0/v*100}%, 100% - var(--tr-pill, 28px))`,I.style.width=`max(var(--tr-pill, 28px), ${(E.t1-E.t0)/v*100}%)`,I.addEventListener("click",()=>{let A=_e===E.n-1&&Jn(E);er(E.n-1),A&&Ks()}),i.append(I)}if(me.length){let E=document.createElement("span");E.className="win",E.setAttribute("aria-hidden","true"),i.append(E)}else{let E=document.createElement("p");E.className="es-note",E.textContent="No phrases: nothing pitched was found.",i.append(E)}_e=-1,xn()}let Jn=i=>!!c&&Math.abs(c.t0-i.t0)<1e-6&&Math.abs(c.t1-i.t1)<1e-6;function xn(){let i=me.find(Jn),v=i?i.n-1:Math.max(0,_e);for(let E of me){let I=n(`ph-${E.n}`);I&&(I.setAttribute("aria-pressed",String(E===i)),I.tabIndex=E.n-1===v?0:-1)}n("phraseWords").textContent=i?un(i):me.length?`${me.length} traced`:"",Zn()}function Zn(){let i=n("phrases").querySelector(".win");i&&(i.style.left=`${f.t0/C()*100}%`,i.style.width=`${(f.t1-f.t0)/C()*100}%`)}function er(i){if(!me.length)return;_e=Math.max(0,Math.min(me.length-1,i));let v=me[_e];m=v.t0,xt(v.t0,v.t1,{quiet:!0}),q(un(v))}function Ks(){let i=me[_e];i&&Ut({which:M,from:i.t0,to:i.t1,loop:D})}n("phrases").addEventListener("keydown",i=>{let v=me.findIndex(I=>n(`ph-${I.n}`)===i.target);if(v<0)return;let E={ArrowRight:v+1,ArrowDown:v+1,ArrowLeft:v-1,ArrowUp:v-1,Home:0,End:me.length-1}[i.key];E!==void 0&&(i.preventDefault(),er(E),n(`ph-${_e+1}`).focus())});function xt(i,v,{quiet:E=!1}={}){let I=Ds(i,v,C());if(!I.ok)return n("selMsg").textContent=I.message,!1;if(n("selMsg").textContent="",y&&Pe({quiet:!0}),c={t0:I.t0,t1:I.t1},g=null,nt("selection"),c.t0<f.t0||c.t1>f.t1){let A=Math.min(C(),Math.max(f.t1-f.t0,(c.t1-c.t0)*1.2)),K=Math.max(0,Math.min(C()-A,(c.t0+c.t1)/2-A/2));f={t0:K,t1:K+A}}return xn(),st(),le(),Ve(),J(),E||q(`Passage ${Ze(c.t0,c.t1)}`),!0}function Ys(){y&&Pe({quiet:!0}),c=null,g=null,n("selMsg").textContent="",nt("whole"),xn(),st(),le(),Ve(),J(),q("No passage: playback and export use the whole line.")}let tr=()=>z==="selection"&&c?[c.t0,c.t1]:[0,C()],Xs=As(n("passage"),{label:"Passage",names:["Start","End"],steppers:!0,min:0,max:1,step:.01,values:[0,1],format:i=>`${i.toFixed(2)} s`,readout:(i,v)=>`${(v-i).toFixed(2)} s long`,parse:i=>{let v=Number(String(i).trim().replace(",",".").replace(/\s*s$/i,""));return String(i).trim()===""||!Number.isFinite(v)?null:v},onUnreadable:()=>e.say("Type the time in seconds: 0.58."),onChange:(i,v)=>{a&&(xt(i,v,{quiet:!0})||J())}});function _t(){let i=Math.max(dn,Number(C().toFixed(3))),[v,E]=c?[c.t0,c.t1]:[0,i];Xs.update({max:i,values:[v,E],disabled:!a}),n("passState").textContent=y?"Change waiting":c?`${(E-v).toFixed(2)} s marked`:g!=null?`From ${g.toFixed(2)} s\u2026`:"Nothing marked"}n("startFromCursor").onclick=()=>qt("start"),n("endFromCursor").onclick=()=>qt("end");function qt(i){if(!a)return;if(i==="start"&&(!c||c.t1<=m)){g=m,n("selMsg").textContent="",q(`Start at ${m.toFixed(3)} s. Now set the end.`),J(),_t();return}let v=i==="start"?m:g??c?.t0,E=i==="start"?c.t1:m;if(v==null){n("selMsg").textContent="Set the start too.";return}xt(v,E)}n("selClear").onclick=Ys;let nr=i=>{n("markMode").checked=i};function nt(i){z=i==="selection"&&c?"selection":"whole",n("only").checked=z==="selection",rr()}function rr(){let[i,v]=tr();n("rangeText").textContent=a||o?`${z==="selection"?"Passage":"Whole line"} \xB7 ${Ze(i,v)}`:"",n("outScope").textContent=z==="selection"?`The passage, ${Ze(i,v)}`:"The whole line"}function sr(i,{keep:v=!0}={}){if(Ws.includes(i)&&(M=i,n("what").value=M,!!v)){try{globalThis.localStorage?.setItem("trace.hear",i)}catch{}Ce()}}n("what").value=M,n("what").onchange=()=>sr(n("what").value),n("only").onchange=()=>{if(n("only").checked&&!c){e.say("Choose a passage first: a phrase, a start and end, or two taps on the line."),n("only").checked=!1;return}nt(n("only").checked?"selection":"whole"),Ve()},n("loop").onchange=()=>{D=n("loop").checked};let vt=tn(),ar=ws(n("transport"),{direction:N,state:vt,loop:null,clock:null,label:"Hear the line",onDirection:i=>{let v=S.on;N=i,k=null,ar.update({direction:N}),v&&or()},onToggle:()=>vn()});function Ht(){Vn(vt)!==S.on&&(vt=us(vt,{type:"toggle"}),ar.update({state:vt}))}function or(){let[i,v]=tr(),E=`${i} ${v} ${N}`;Ut({which:M,from:i,to:v,loop:D,offset:k?.key===E?k.at:0})}function vn({again:i=!1}={}){if(a){if(S.on&&!i){let v=Vt();k={key:`${S.from} ${S.from+S.len} ${N}`,at:v%Wt()},We(),e.say("Paused.");return}i&&(k=null),or()}}ks(()=>vn(),{onRestart:()=>vn({again:!0})});let Z=n("curve"),Qs=()=>getComputedStyle(e.root).getPropertyValue("--es-accent").trim()||getComputedStyle(document.body).color,yn=null;function J(i=null){if(!a)return;Js();let v=window.devicePixelRatio||1,E=Z.clientWidth,I=Z.clientHeight;if(!E||!I)return;let A=Z.getContext?.("2d");if(!A)return;Z.width=Math.round(E*v),Z.height=Math.round(I*v),A.setTransform(v,0,0,v,0,0),A.clearRect(0,0,E,I);let K=getComputedStyle(e.root),ee=B=>K.getPropertyValue(B).trim(),ae=ee("--es-fg")||getComputedStyle(document.body).color,ge=ee("--es-fg-muted")||ae,Ue=Qs(),xe=[];for(let B=0;B<a.t.length;B++)a.t[B]>=f.t0&&a.t[B]<=f.t1&&xe.push(B);let Le=xe.filter(B=>a.hz[B]>0).map(B=>Y(a.hz[B])).sort((B,re)=>B-re),he=57,ce=69;if(Le.length&&(he=Math.floor(Le[Math.floor(Le.length*.01)])-1,ce=Math.ceil(Le[Math.floor(Le.length*.99)])+1),ce-he<6){let B=(ce+he)/2;he=Math.floor(B-3),ce=Math.ceil(B+3)}let oe=56,ne=8,de=22,X=B=>oe+(B-f.t0)/(f.t1-f.t0)*(E-oe-8),$e=B=>ne+(ce-B)/(ce-he)*(I-ne-de);yn={left:oe,right:8};let ke=B=>A.setLineDash?.(B);A.font=`500 12px ${ee("--es-font-mono")||"monospace"}`,A.textBaseline="middle";let hr=[];for(let B=he;B<=ce;B++){let re=(B%12+12)%12,ve=Math.round($e(B))+.5,pe=L.kind==="set"?L.pcs.includes(re):L.kind==="grid"||re===0,fe=re===(L.kind==="set"?L.pcs[0]:0);!pe&&L.kind!=="set"||(ke(pe?[]:[2,4]),A.strokeStyle=ge,A.globalAlpha=fe?.75:pe?.45:.3,A.lineWidth=fe&&pe&&L.kind!=="drone"?2:1,A.beginPath(),A.moveTo(oe,ve),A.lineTo(E-8,ve),A.stroke(),hr.push({m:B,y:ve,rank:fe?0:pe?1:2}))}ke([]),A.globalAlpha=1,A.fillStyle=ge;let Sn=[];for(let B of hr.sort((re,ve)=>re.rank-ve.rank||re.m-ve.m))Sn.every(re=>Math.abs(re.y-B.y)>=20)&&Sn.push(B);for(let B of Sn)A.fillText(L.kind==="set"||L.kind==="grid"?ie(B.m):`${Math.round(midiToHz(B.m))} Hz`,4,B.y);if(L.kind==="drone"&&Number.isFinite(L.midi)){A.strokeStyle=ae,A.lineWidth=1.2,ke([6,4]);for(let B=L.midi-12*Math.ceil((L.midi-he)/12);B<=ce;B+=12)B<he||(A.globalAlpha=.6,A.beginPath(),A.moveTo(oe,$e(B)),A.lineTo(E-8,$e(B)),A.stroke(),A.globalAlpha=.9,A.fillStyle=ae,A.fillText(`drone ${ie(Math.round(B))}`,oe+4,$e(B)-8));ke([])}A.globalAlpha=.4,A.strokeStyle=ge,A.lineWidth=1;for(let B of d){let re=X(B.t0),ve=X(B.t1),pe=I-ne-de;A.save(),A.beginPath(),A.rect(re,ne,ve-re,pe),A.clip();for(let fe=re-pe;fe<ve;fe+=7)A.beginPath(),A.moveTo(fe,I-de),A.lineTo(fe+pe,ne),A.stroke();A.restore()}if(c){A.globalAlpha=.08,A.fillStyle=ae,A.fillRect(X(c.t0),ne,X(c.t1)-X(c.t0),I-ne-de),A.globalAlpha=1,A.strokeStyle=ge,A.lineWidth=2;for(let B of[c.t0,c.t1])A.beginPath(),A.moveTo(X(B),ne),A.lineTo(X(B),I-de),A.stroke()}g!=null&&(A.globalAlpha=1,A.strokeStyle=ae,A.lineWidth=2,ke([4,3]),A.beginPath(),A.moveTo(X(g),ne),A.lineTo(X(g),I-de),A.stroke(),ke([])),A.fillStyle=ge,A.textBaseline="alphabetic";let ca=f.t1-f.t0,An=[.05,.1,.25,.5,1,2,5,10,30,60].find(B=>ca/B<=Math.min(12,(E-oe)/62))??120;for(let B=Math.ceil(f.t0/An)*An;B<=f.t1;B+=An)A.fillText(`${+B.toFixed(2)} s`,X(B)-10,I-6);A.globalAlpha=1;let mr=(B,re,ve,pe,fe)=>{A.strokeStyle=ve,A.lineWidth=pe,A.lineJoin=A.lineCap="round",ke(fe),A.beginPath();let at=!1,ot=null;for(let Nt of xe){let br=re(Nt);if(br>0){let Cn=X(B.t[Nt]),En=$e(Y(br));ot||(ot=[Cn,En]),at?A.lineTo(Cn,En):A.moveTo(Cn,En),at=!0}else at=!1}return A.stroke(),ke([]),ot};if(h){A.globalAlpha=.45;let B=mr(a,re=>h(a.t[re]),ge,6,[10,6]);A.globalAlpha=1,B&&(A.fillStyle=ae,A.textBaseline="bottom",A.fillText("true pitch",Math.min(E-70,B[0]+4),B[1]-6))}if(mr(a,B=>a.hz[B],Ue,2.5,[]),y){let B=y.curve,re=Je(a,Math.max(f.t0,y.hint.t0-et)),ve=Je(a,Math.min(f.t1,y.hint.t1+et));A.strokeStyle=ae,A.lineWidth=3,ke([6,4]),A.beginPath();let pe=!1;for(let fe=re;fe<=ve;fe++){let at=B.hz[fe];if(at>0){let ot=X(B.t[fe]),Nt=$e(Y(at));pe?A.lineTo(ot,Nt):A.moveTo(ot,Nt),pe=!0}else pe=!1}A.stroke(),ke([])}if(A.strokeStyle=ae,A.lineWidth=1.5,A.beginPath(),A.moveTo(X(m),ne),A.lineTo(X(m),I-de),A.stroke(),A.fillStyle=ae,A.beginPath(),A.moveTo(X(m)-5,ne),A.lineTo(X(m)+5,ne),A.lineTo(X(m),ne+7),A.fill(),S.on&&T){let B=lr();A.strokeStyle=ee("--es-dim-bend")||ae,A.lineWidth=2,A.beginPath(),A.moveTo(X(B),ne),A.lineTo(X(B),I-de),A.stroke()}i!=null&&(A.strokeStyle=ae,A.globalAlpha=.4,A.lineWidth=1,A.beginPath(),A.moveTo(X(i),ne),A.lineTo(X(i),I-de),A.stroke(),A.globalAlpha=1)}function Ee(i=m){a&&(n("readout").textContent=`${i===m?"Cursor":"Pointer"} \xB7 ${Xn(a,i,L,h)}`,Z.setAttribute("aria-valuemax",C().toFixed(3)),Z.setAttribute("aria-valuenow",m.toFixed(3)),Z.setAttribute("aria-valuetext",`${m.toFixed(2)} s`))}let Ie=i=>{let v=Z.getBoundingClientRect(),E=yn?.left??56,I=yn?.right??8;return Math.max(0,Math.min(C(),f.t0+(i-v.left-E)/Math.max(1,v.width-E-I)*(f.t1-f.t0)))},qe=(i,v)=>{v=Math.min(C(),Math.max(.05,v)),i=Math.max(0,Math.min(C()-v,i)),f={t0:i,t1:i+v},J(),Zn()},rt=(i,v=(f.t0+f.t1)/2)=>{let E=Math.min(C(),Math.max(.05,(f.t1-f.t0)*i));qe(v-(v-f.t0)*(E/(f.t1-f.t0)),E)},yt=i=>qe(f.t0+i,f.t1-f.t0);n("zoomIn").onclick=()=>rt(.5,m>=f.t0&&m<=f.t1?m:void 0),n("zoomOut").onclick=()=>rt(2),n("panLeft").onclick=()=>yt(-(f.t1-f.t0)/4),n("panRight").onclick=()=>yt((f.t1-f.t0)/4),n("zoomAll").onclick=()=>qe(0,C()),n("zoomSel").onclick=()=>{if(c){let i=Math.max(et,(c.t1-c.t0)*.25);qe(c.t0-i,c.t1-c.t0+2*i)}},Z.onwheel=i=>{i.preventDefault(),Math.abs(i.deltaX)>Math.abs(i.deltaY)?yt(i.deltaX/Z.clientWidth*(f.t1-f.t0)):rt(i.deltaY>0?1.2:1/1.2,Ie(i.clientX))};function Js(){let i=f.t1-f.t0;n("stepNow").textContent=`${Qn(mn(i))} (Shift: ${Qn(mn(i,!0))})`}function wn(i){m=Math.max(0,Math.min(C(),Math.round(i*1e3)/1e3));let v=f.t1-f.t0;m<f.t0?qe(m-v*.1,v):m>f.t1?qe(m-v*.9,v):J(),Ee()}let ir=()=>{a&&q(Xn(a,m,L,h))};n("readCursor").onclick=ir;let be=new Map,we=null,He=null,je=null;Z.onpointerdown=i=>{try{Z.setPointerCapture?.(i.pointerId)}catch{}if(i.shiftKey||n("markMode").checked){je=Ie(i.clientX);return}if(be.set(i.pointerId,i.clientX),we={x:i.clientX,t0:f.t0,moved:!1},be.size===2){let[v,E]=[...be.values()];He={d:Math.abs(v-E),span:f.t1-f.t0,at:Ie((v+E)/2)},we=null}},Z.onpointermove=i=>{if(je!==null){let v=Ie(i.clientX);g=null,c={t0:Math.min(je,v),t1:Math.max(je,v)},J(v);return}if(be.has(i.pointerId)&&be.set(i.pointerId,i.clientX),He&&be.size===2){let[v,E]=[...be.values()],I=Math.max(10,Math.abs(v-E));rt(He.span*He.d/I/(f.t1-f.t0),He.at);return}if(we&&be.size===1&&(Math.abs(i.clientX-we.x)>5&&(we.moved=!0),we.moved)){let v=Z.getBoundingClientRect();qe(we.t0+(we.x-i.clientX)/Math.max(1,v.width-64)*(f.t1-f.t0),f.t1-f.t0)}i.pointerType!=="touch"&&a&&(J(Ie(i.clientX)),Ee(Ie(i.clientX)))},Z.onpointerup=i=>{if(je!==null){let E=je,I=Ie(i.clientX);if(je=null,Math.abs(I-E)<dn){c=null,nt("whole"),n("selMsg").textContent="That mark was shorter than 20 ms, so it was taken as a stray tap. Drag further, or type a start and end.",J(),le();return}xt(Math.min(E,I),Math.max(E,I));return}let v=!!we&&!we.moved&&be.size===1;be.delete(i.pointerId),be.size<2&&(He=null),we=null,v&&Zs(Ie(i.clientX))},Z.onpointercancel=i=>{be.delete(i.pointerId),we=null,He=null,je=null},Z.onpointerleave=()=>{!be.size&&a&&(J(),Ee())};function Zs(i){if(!a)return;if(m=Math.round(i*1e3)/1e3,Ee(),g==null){g=m,n("selMsg").textContent="",q(`Start at ${m.toFixed(3)} s. Tap again for the end.`),J(),_t();return}let v=g;g=null,xt(Math.min(v,m),Math.max(v,m))||J()}Z.onkeydown=i=>{if(!a)return;let v=f.t1-f.t0;if(i.key==="ArrowRight"||i.key==="ArrowLeft")wn(m+(i.key==="ArrowRight"?1:-1)*mn(v,i.shiftKey));else if(i.key==="Home")wn(0);else if(i.key==="End")wn(C());else if(i.key==="PageDown")yt(v/2);else if(i.key==="PageUp")yt(-v/2);else if(i.key==="+"||i.key==="=")rt(.5,m);else if(i.key==="-"||i.key==="_")rt(2,m);else if(i.key==="Enter")ir();else if(i.key==="[")qt("start");else if(i.key==="]")qt("end");else return;i.preventDefault()},addEventListener("resize",()=>J());let ea=()=>typeof globalThis.AudioContext=="function";function We(){x++;for(let i of O)try{i.stop()}catch{}O=[],S.on=!1,Ht(),J()}let Wt=()=>S.len*(S.dir==="pingpong"?2:1),Vt=()=>Math.max(0,T.currentTime-S.start+S.offset);function lr(){let i=S.loop?Vt()%Wt():Math.min(Vt(),Wt());return S.dir==="reverse"?S.from+S.len-i:S.from+(i>S.len?2*S.len-i:i)}function ta(i,v){if(v==="forward")return i;let E=i.length,I=T.createBuffer(i.numberOfChannels,v==="pingpong"?2*E:E,i.sampleRate);for(let A=0;A<i.numberOfChannels;A++){let K=i.getChannelData(A),ee=Float32Array.from(K).reverse();v==="pingpong"?(I.copyToChannel(K,A),I.copyToChannel(ee,A,E)):I.copyToChannel(ee,A)}return I}function na(i,v,E){let I=T.sampleRate,A=Math.max(1,Math.round((E-v)*I)),K=new Float32Array(A),ee=0,ae=0,ge=-120;for(let xe of i.db)ge=Math.max(ge,xe);for(let xe=0;xe<A;xe++){let Le=v+xe/I,he=Math.min(i.hz.length-1,Math.floor(Le*i.sampleRate/i.hop)),ce=i.hz[he],oe=ce>0?.25*10**((i.db[he]-ge)/40):0;ae+=(oe-ae)*.002,ce>0&&(ee+=2*Math.PI*ce/I),K[xe]=ae*(Math.sin(ee)+.3*Math.sin(2*ee)+.12*Math.sin(3*ee))}let Ue=T.createBuffer(1,A,I);return Ue.copyToChannel(K,0),Ue}async function ra(i,v,E,I){let A=Ye(i).filter(K=>K.end>v&&K.t<E).map(K=>({...K,t:Math.max(0,K.t-v),end:Math.min(E,K.end)-v,bend:K.bend.map(ee=>({t:ee.t-v,v:ee.v})),press:K.press.map(ee=>({t:ee.t-v,v:ee.v}))}));return Or(A,{patch:ct[I],sampleRate:T.sampleRate,length:E-v})}async function Ut({which:i,from:v,to:E,loop:I=!1,offset:A=0,line:K=a,dir:ee=N}){if(R={which:i,from:v,to:E,loop:I,dir:ee},!a)return;if(!o&&i!=="trace"&&(i="trace"),!ea()){e.say("There is no audio output here.");return}T??=new AudioContext,T.resume?.(),We();let ae=x,ge=n("voice").value,Ue=null;if((i==="trace"||i==="both")&&ge!=="tone")try{Ue=await ra(K,v,E,ge)}catch(oe){e.say(`Clair couldn't play here (${oe.message}); playing a plain tone.`)}if(ae!==x)return;let xe=T.currentTime+.05,Le=E-v,he=(oe,ne)=>{let de=ta(oe,ee),X=T.createBufferSource();X.buffer=de,X.loop=I;let $e=T.createGain();$e.gain.value=ne,X.connect($e).connect(T.destination),X.start(xe,Math.min(A,Math.max(0,de.duration-.01))),O.push(X),X.onended=()=>{O[0]===X&&(S.on=!1,k=null,Ht(),J())}};if((i==="sound"||i==="both")&&o){let oe=Math.floor(v*o.sampleRate),ne=Math.min(o.x.length,Math.ceil(E*o.sampleRate)),de=T.createBuffer(1,Math.max(1,ne-oe),o.sampleRate);de.copyToChannel(o.x.subarray(oe,ne),0),he(de,i==="both"?.6:1)}(i==="trace"||i==="both")&&he(Ue??na(K,v,E),i==="both"?.8:1),S={start:xe,from:v,len:Le,loop:I,offset:A,dir:ee,on:!0},Ht();let ce=()=>{if(S.on){if(!I&&Vt()>Wt()){S.on=!1,k=null,Ht(),J();return}J(),requestAnimationFrame(ce)}};requestAnimationFrame(ce)}let sa=[{value:"down",label:"An octave lower"},{value:"up",label:"An octave higher"},{value:"silent",label:"Nothing sounds"},{value:"sound",label:"Something sounds"},{value:"pitch",label:"This pitch\u2026"}],kn=on(n("fixKind"),{label:"What is it there?",showLabel:!0,options:sa,value:null,onChange:i=>{p=i,n("pitchRow").hidden=p!=="pitch",p==="pitch"&&!n("fixPitch").value&&a&&cr(),y&&Pe({quiet:!0}),le()}});function cr(){let i=a.hz[Je(a,m)];i>0&&(n("fixPitch").value=ie(Y(i)).replace("\xA2",""))}n("pitchFromCursor").onclick=()=>{a&&(cr(),y&&Pe({quiet:!0}),le())},n("fixPitch").oninput=()=>{y&&Pe({quiet:!0}),le()};function Mn(){if(!c||!p)return null;let i={t0:c.t0,t1:c.t1};if(p==="down")i.octave=-1;else if(p==="up")i.octave=1;else if(p==="silent")i.silent=!0;else if(p==="sound")i.sound=!0;else if(p==="pitch"){let v=pn(n("fixPitch").value);if(!v)return null;i.midi=Number(v.midi.toFixed(2))}return i}let aa=(i,v)=>!!i&&!!v&&JSON.stringify(i)===JSON.stringify(v);function dr(i,v){w=!0,le(),setTimeout(()=>{let E=null;try{E=Ge(o.x,o.sampleRate,{...j(),hints:[...d,i]})}finally{w=!1}v(E),le()},20)}function oa(){let i=Mn();!i||!o||(n("previewNote").textContent=`Working out ${Oe(i)}\u2026`,dr(i,v=>{y={hint:i,curve:v},n("compareRow").hidden=!1,P="after",n("compare").value="after",n("previewNote").textContent=`Previewing ${Oe(i)}. Apply to this line keeps it; Cancel or Escape drops it.`,q(`Previewing ${Oe(i)}. Compare the recording, before and after; then Apply or Cancel.`),le(),J(),pr(!1)}))}function pr(i){if(!y)return;let v=Math.max(0,y.hint.t0-et),E=Math.min(C(),y.hint.t1+et),I=i&&S.on&&T?lr()-v:0;Ut({which:P==="sound"?"sound":"trace",from:v,to:E,loop:!0,offset:Math.max(0,I),dir:"forward",line:P==="before"?a:y.curve})}n("compare").onchange=()=>{P=n("compare").value,pr(!0)};function Pe({quiet:i=!1}={}){y&&(y=null,We(),n("compareRow").hidden=!0,n("previewNote").textContent="",i||e.say("Cancelled the preview: the line is as it was."),le(),J())}function ia(){let i=Mn();if(!i||!o)return;let v=E=>{b.push({hints:d.slice(),curve:a,label:Oe(i)}),d.push(i),a=E,y=null,We(),n("compareRow").hidden=!0,n("previewNote").textContent="",p=null,kn.update({value:null}),n("pitchRow").hidden=!0,n("pinMark").checked||nr(!1),gt(),gn(),st(),Q(),le(),Ve(),J(),Ee();let I=()=>{c&&Ut({which:M,from:Math.max(0,c.t0-et),to:Math.min(C(),c.t1+et),loop:D})};Z.isConnected&&document.activeElement?.closest?.("#editSection")&&Z.focus({preventScroll:!0}),e.confirm(`Applied to this line: ${Oe(i)}`,[{label:"Undo",run:Nn},{label:"Hear the passage",once:!1,run:I}]),Ce()};y&&aa(y.hint,i)?v(y.curve):(e.say(`Applying ${Oe(i)}\u2026`),dr(i,v))}function Nn(){let i=b.pop();i&&(y&&Pe({quiet:!0}),d=i.hints,a=i.curve,n("pinMark").checked||nr(!1),gt(),gn(),st(),Q(),le(),Ve(),J(),Ee(),document.activeElement===n("fixUndo")&&Z.focus({preventScroll:!0}),e.say(`Undid: ${i.label}`),Ce())}n("preview").onclick=oa,n("apply").onclick=ia,n("cancel").onclick=()=>Pe(),n("fixUndo").onclick=Nn,document.addEventListener("keydown",i=>{let v=/^(INPUT|TEXTAREA|SELECT)$/.test(i.target?.tagName??"")&&i.target.type!=="checkbox";if(i.key==="Escape"){y?(Pe(),i.preventDefault()):g!=null?(g=null,q("Start cleared."),J(),_t(),i.preventDefault()):S.on&&(We(),i.preventDefault());return}(i.ctrlKey||i.metaKey)&&!i.shiftKey&&(i.key==="z"||i.key==="Z")&&!v&&b.length&&(i.preventDefault(),Nn())});function st(){n("fixList").replaceChildren(...d.map(i=>{let v=document.createElement("li");return v.textContent=Oe(i),v})),n("fixHint").textContent=!o&&a?"Bring the recording again to correct this line.":c?`Passage ${Ze(c.t0,c.t1)}. Say what it is there, then hear the change or apply it.`:"Choose a phrase, move the ends, tap the line twice, or drag to mark (Shift-drag, or Drag to mark)."}function le(){let i=!!(Mn()&&o&&!w);n("preview").disabled=!i,n("apply").disabled=!i,n("cancel").disabled=!y,n("fixUndo").disabled=!b.length||w,n("fixLearn").disabled=!d.length||!o,n("zoomSel").disabled=!c,n("selClear").disabled=!c,kn.update({disabled:!o});for(let v of n("what").options)v.disabled=!!a&&!o&&v.value!=="trace";_t(),rr()}n("fixLearn").onclick=()=>{let i=$??Ir(l||"My source",n("preset").value),{profile:v,lessons:E}=jr(i,u??a,d);$=v;try{globalThis.localStorage?.setItem("trace.profile",JSON.stringify($))}catch{}t.keepProfile?.($),Ce(),n("useProfile").checked=!0,ue(),n("fixLessons").innerHTML=E.length?E.map(I=>`<li>${I.replace(/</g,"&lt;")}</li>`).join(""):"<li>These corrections didn't teach it anything new: the trace already agreed with them.</li>",e.confirm(`Learned settings \u201C${$.name}\u201D from ${d.length} correction${d.length===1?"":"s"} \xB7 kept ${r?"with the project":"in this browser"} \xB7 later lines are traced with them`,[{label:"Forget them",run:fr}])};function fr(){$=null;try{globalThis.localStorage?.removeItem("trace.profile")}catch{}t.keepProfile?.(null),Ce(),n("useProfile").checked=!1,n("fixLessons").innerHTML="",ue(),e.say("Forgot the learned settings: later lines are traced with the defaults.")}n("profileSave").onclick=()=>{$?Mt(`${($.name||"trace").replace(/[^\w .-]+/g,"_")}.trace-profile.json`,JSON.stringify($,null,2)+`
`,"application/json","Trace settings (JSON)"):e.say("No learned settings yet: correct a line, then Learn settings for future lines.")},n("profileForget").onclick=fr,n("useProfile").checked=!!$,n("useProfile").onchange=()=>{u=null,ue(),Be()},ue();let wt=()=>(o?.name??l??"take").replace(/\.[^.]+$/,"");function kt(){return z==="selection"&&c?{curve:_s(a,c.t0,c.t1),suffix:`-${c.t0.toFixed(2)}-${c.t1.toFixed(2)}s`,words:Ze(c.t0,c.t1)}:{curve:a,suffix:"",words:`whole line, ${C().toFixed(1)} s`}}function Mt(i,v,E,I){t.save(i,v,E),e.confirm(r?`${i} \xB7 ${I} \xB7 choose where to keep it in the save dialog`:`Saved ${i} \xB7 ${I} \xB7 in your downloads`)}n("saveCsv").onclick=()=>{let i=kt();Mt(`${wt()}${i.suffix}.trace.csv`,Ar(i.curve),"text/csv",`CSV, sampled values (${i.words})`)},n("saveJson").onclick=()=>{let i=kt();Mt(`${wt()}${i.suffix}.trace.json`,At(i.curve,{source:o?.name,preset:n("preset").value,...i.curve.offset?{from:Number(i.curve.offset.toFixed(4))}:{}}),"application/json",`JSON, sampled values (${i.words})`)},n("saveMidi").onclick=()=>{let i=kt(),v=n("bend").value==="mpe";Mt(`${wt()}${i.suffix}.trace.mid`,v?Ct(i.curve):Er(i.curve,{bendRange:Number(n("bend").value)}),"audio/midi",`${v?"MPE MIDI":`MIDI, bend \xB1${n("bend").value}`} with bends (${i.words})`)},n("saveSvg").onclick=()=>{let i=kt();Mt(`${wt()}${i.suffix}.trace.svg`,zr(i.curve,{title:l}),"image/svg+xml",`SVG drawing (${i.words})`)},t.keepTake&&(n("keepTake").hidden=!1,n("keepTake").onclick=async()=>{let i=o?Pr(o.x,o.sampleRate):null,v=Rr(a,{title:o?.name??l??"Trace",wav:i});e.say("Keeping the whole line as a take\u2026");try{let E=await t.keepTake(v);e.confirm(E.ok?`Kept ${l} as a take \xB7 Takes/Trace/${v.folder} \xB7 MPE MIDI, the recording and the curve \xB7 the Take Player can play it into your host`:E.already?"That line is already kept as a take.":`Couldn't keep it as a take: ${E.error}`)}catch(E){e.say(`Couldn't keep it as a take: ${E.message}`)}});let la=(i,v,E)=>t.save(i,E,v);function ur(i){let v=kt();return is(i,{from:"trace",kind:"midi",name:l,detail:v.words,filename:`${wt()}${v.suffix}.mid`,mime:"audio/midi",bytes:Ct(v.curve)},{saveFile:la,shell:r,library:t.handoffs??null})}function Ve(){let i=()=>a?null:"Trace a line first",v=z==="selection"&&c?`MPE MIDI \xB7 the passage, ${Ze(c.t0,c.t1)}`:"MPE MIDI \xB7 the whole line";e.setContinue([{label:"Play this line in Menagerie",note:v,shellLabel:t.handoffs?"Keep for Menagerie":"Export MIDI for Menagerie\u2026",shellNote:t.handoffs?`${v} \xB7 kept in the suite library; Menagerie offers it when it next opens`:`${v} \xB7 open the file in Menagerie`,unavailable:i,run:()=>ur("menagerie")},{label:"Practise these bars in Practice",note:v,shellLabel:t.handoffs?"Keep for Practice":"Export MIDI for Practice\u2026",shellNote:t.handoffs?`${v} \xB7 kept in the suite library; Practice offers it when it next opens`:`${v} \xB7 open the file in Practice`,unavailable:i,run:()=>ur("practice")}])}Ve();try{let i=ls("trace");i&&(e.arrival(`From ${i.fromName}: ${i.name}${i.detail?` \xB7 ${i.detail}`:""}`),i.kind==="audio"?Ae(i.file):e.say(`Trace reads recordings; this is ${i.kind}, so nothing changed.`))}catch{}return W(),st(),le(),{frame:e,showCurve:Bt,setProfile(i){$=i,n("useProfile").checked=!!i,ue()},setHear(i){sr(i,{keep:!1})},get hear(){return M},openAudio:i=>te(i,null,"The track","track"),setInputLevel(i){e.setLevel(i)},setTrackSeconds(i){_=i||0,W()},get curve(){return a},get selection(){return c?{...c}:null},get cursor(){return m},get view(){return{...f}},get proposal(){return y},get hints(){return d.slice()},get busy(){return w},get lastPlay(){return R}}}Vs({save(t,n,e){let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([n],{type:e})),r.download=t,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)}});
