var K=t=>69+12*Math.log2(t/440);var Jt=t=>20*Math.log10(Math.max(t,1e-12));function ut(t,e){let n=t.length;for(let s=1,r=0;s<n;s++){let l=n>>1;for(;r&l;l>>=1)r^=l;if(r^=l,s<r){let a=t[s];t[s]=t[r],t[r]=a,a=e[s],e[s]=e[r],e[r]=a}}for(let s=2;s<=n;s<<=1){let r=-2*Math.PI/s,l=Math.cos(r),a=Math.sin(r),i=s>>1;for(let b=0;b<n;b+=s){let c=1,p=0;for(let h=0;h<i;h++){let g=b+h,x=g+i,d=t[x]*c-e[x]*p,u=t[x]*p+e[x]*c;t[x]=t[g]-d,e[x]=e[g]-u,t[g]+=d,e[g]+=u;let f=c*l-p*a;p=c*a+p*l,c=f}}}}function Fn(t,e){let n=t+e+1,s=1;for(;s<n+t;)s<<=1;let r=new Float64Array(s),l=new Float64Array(s),a=new Float64Array(s),i=new Float64Array(s),b=new Float64Array(n),c=new Float64Array(n+1),p=new Float64Array(e+1),h=new Float64Array(e+1);return{n,dn:h,d:p,run(g,x){for(let u=0;u<n;u++){let f=x+u;b[u]=f>=0&&f<g.length?g[f]:0}r.fill(0),l.fill(0),a.fill(0),i.fill(0);for(let u=0;u<t;u++)r[u]=b[u];for(let u=0;u<n;u++)a[u]=b[u];ut(r,l),ut(a,i);for(let u=0;u<s;u++){let f=r[u]*a[u]+l[u]*i[u],M=r[u]*i[u]-l[u]*a[u];r[u]=f,l[u]=-M}ut(r,l);for(let u=0;u<n;u++)c[u+1]=c[u]+b[u]*b[u];p[0]=0,h[0]=1;let d=0;for(let u=1;u<=e;u++)p[u]=Math.max(0,c[t]+(c[t+u]-c[u])-2*r[u]/s),d+=p[u],h[u]=d>0?p[u]*u/d:1;return Math.sqrt(c[t]/t)}}}function Qt(t,e,n){let s=t-2*e+n;if(!(s>0))return{offset:0,value:e};let r=Math.max(-1,Math.min(1,.5*(t-n)/s));return{offset:r,value:e-.25*(t-n)*r}}function Ee(t){if(!t.length)return NaN;let e=Float64Array.from(t).sort(),n=e.length>>1;return e.length&1?e[n]:(e[n-1]+e[n])/2}function Zt(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function In(t,e,n,s,r,l=.99){let a=new Float64Array(2*r+1),i=0;for(let f=-r;f<=r;f++)a[f+r]=r+1-Math.abs(f),i+=a[f+r];for(let f=0;f<a.length;f++)a[f]=Math.log(a[f]/i);let b=Math.log(l),c=Math.log(1-l),p=1e-30,h=new Float64Array(2*s),g=new Float64Array(2*s),x=2*s<32768?new Int16Array(n*2*s):new Int32Array(n*2*s);for(let f=0;f<s;f++)h[f]=Math.log(t[f]+p),h[s+f]=Math.log(e[0]+p);for(let f=1;f<n;f++){let M=Math.log(e[f]+p),S=f*2*s,k=f*s;for(let v=0;v<s;v++){let w=-1/0,F=v,B=-1/0,L=v,G=Math.max(0,v-r),q=Math.min(s-1,v+r);for(let D=G;D<=q;D++){let P=a[D-v+r],T=h[D]+P,j=h[s+D]+P;T>w&&(w=T,F=D),j>B&&(B=j,L=D)}let O=w+b,A=B+c;O>=A?(g[v]=O,x[S+v]=F):(g[v]=A,x[S+v]=s+L),g[v]+=Math.log(t[k+v]+p);let $=B+b,N=w+c;$>=N?(g[s+v]=$,x[S+s+v]=s+L):(g[s+v]=N,x[S+s+v]=F),g[s+v]+=M}let z=h;h=g,g=z}let d=0;for(let f=1;f<2*s;f++)h[f]>h[d]&&(d=f);let u=new Int32Array(n);for(let f=n-1;f>=0;f--)u[f]=d<s?d:-1,f>0&&(d=x[f*2*s+d]);return u}var Xr=.5;function Ln(t,e,{fMin:n,fMax:s,hop:r,binCents:l,bins:a,frames:i,maxHz:b=5e3,maxHarmonics:c=20}){let p=1;for(;p<Math.min(8192,2.5/n*e);)p<<=1;let h=2*p,g=Float64Array.from({length:p},(w,F)=>.5-.5*Math.cos(2*Math.PI*F/p)),x=new Float64Array(h),d=new Float64Array(h),u=new Float32Array(h/2),f=new Float32Array(h/2),M=e/h,S=new Float32Array(i*a),k=Float64Array.from({length:a},(w,F)=>n*2**(F*l/1200)),z=Array.from(k,w=>{let F=[];for(let B=1;B<=c&&B*w<=Math.min(b,.45*e);B++){let L=Math.max(1,Math.floor(B*w*.988/M)),G=Math.min(h/2-1,Math.ceil(B*w*1.012/M));F.push(L,G,(w+27)/(B*w+320))}return Float64Array.from(F)}),v=Math.max(2,Math.round(120/M));for(let w=0;w<i;w++){x.fill(0),d.fill(0);let F=w*r-(p>>1),B=0;for(let A=0;A<p;A++){let $=F+A,N=$>=0&&$<t.length?t[$]:0;x[A]=N*g[A],B+=N*N}if(B<1e-12)continue;ut(x,d);for(let A=0;A<h/2;A++)u[A]=Math.hypot(x[A],d[A])**Xr;let L=0,G=new Float64Array(h/2+1);for(let A=0;A<h/2;A++)L+=u[A],G[A+1]=L;for(let A=0;A<h/2;A++){let $=Math.max(0,A-v),N=Math.min(h/2,A+v+1);f[A]=(G[N]-G[$])/(N-$)}for(let A=0;A<h/2;A++)u[A]=Math.max(0,u[A]-f[A]);let q=0,O=w*a;for(let A=0;A<a;A++){let $=z[A],N=0;for(let D=0;D<$.length;D+=3){let P=0;for(let T=$[D];T<=$[D+1];T++)u[T]>P&&(P=u[T]);N+=P*$[D+2]}S[O+A]=N,N>q&&(q=N)}if(q>0)for(let A=0;A<a;A++)S[O+A]/=q}return{grid:S,window:p}}function Pn(t,e){return t.map(n=>{if(!n.octave)return n;let s=[];for(let r=0;r<e.hz.length;r++)e.t[r]>=n.t0&&e.t[r]<=n.t1&&e.hz[r]>0&&s.push(69+12*Math.log2(e.hz[r]/440));return s.length?(s.sort((r,l)=>r-l),{t0:n.t0,t1:n.t1,midi:s[s.length>>1]+12*n.octave,widthCents:n.widthCents??250,from:"octave"}):{...n,sound:!0}})}function Nn(t,{obs:e,unvoicedObs:n,frames:s,bins:r,hop:l,sampleRate:a,fMin:i,binCents:b,level:c,gate:p}){let h=g=>Math.max(0,Math.min(s-1,Math.round(g*a/l)));for(let g of t){let x=h(g.t0),d=h(g.t1),u=g.midi??(g.hz?69+12*Math.log2(g.hz/440):null);for(let f=x;f<=d;f++){let M=f*r;if(g.silent){for(let S=0;S<r;S++)e[M+S]=0;n[f]=1;continue}if(u!==null){let S=1200*Math.log2(440*2**((u-69)/12)/i)/b,k=(g.widthCents??150)/b,z=0;for(let v=0;v<r;v++){let w=(v-S)/k;e[M+v]*=Math.abs(w)<=1?1:1e-6,z+=e[M+v]}if(z<1e-4)for(let v=Math.max(0,Math.floor(S-k));v<=Math.min(r-1,Math.ceil(S+k));v++)e[M+v]+=.5/(2*k+1)*Math.exp(-(((v-S)/k)**2));n[f]=1e-6;continue}if(g.sound){let S=0;for(let k=0;k<r;k++)S+=e[M+k];if(S<1e-4){for(let k=0;k<r;k++)e[M+k]=1/r;S=1}for(let k=0;k<r;k++)e[M+k]/=S;n[f]=1e-6}}}}var Re={any:{fMin:28,fMax:2100},voice:{fMin:60,fMax:1400},bass:{fMin:28,fMax:600},sax:{fMin:50,fMax:1300},lead:{fMin:40,fMax:2600}},Qe={hopMs:4,binCents:10,maxGlide:40,stayVoiced:.99,betaA:2,betaB:18,floorDb:-65,rangeDb:55,refine:!0,refinePeriods:3,refineHarmonics:6,minRunMs:20,minRunProb:.1,salience:.5,salienceSharpness:4,salienceVeto:4},Dn=["fMin","fMax","salience","salienceSharpness","salienceVeto","betaA","betaB","refineHarmonics","minRunProb","minRunMs","rangeDb","floorDb","maxGlide"],Jr=(t,e)=>Object.fromEntries(e.filter(n=>typeof t[n]=="number").map(n=>[n,t[n]]));function Qr(t,e){let n=new Float64Array(100),s=0;for(let r=0;r<100;r++){let l=(r+1)/100;n[r]=l**(t-1)*Math.max(0,1-l)**(e-1),s+=n[r]}for(let r=0;r<100;r++)n[r]/=s;return n}function Zr(t,e,n,s){let r=[];for(let i=Math.max(e,2);i<n;i++)if(t[i]<t[i-1]&&t[i]<=t[i+1]){let b=Qt(t[i-1],t[i],t[i+1]);r.push({tau:i+b.offset,value:b.value,p:0})}if(!r.length)return{list:[],voiced:0};let l=0;for(let i=1;i<r.length;i++)r[i].value<r[l].value&&(l=i);let a=0;for(let i=0;i<100;i++){let b=(i+1)/100,c=-1;for(let p=0;p<r.length;p++)if(r[p].value<b){c=p;break}c>=0?(r[c].p+=s[i],a+=s[i]):(r[l].p+=s[i]*.01,a+=s[i]*.01)}return{list:r.filter(i=>i.p>0),voiced:a}}function eo(t,e,n,s,r){let l=n-e,a=new Float64Array(l);for(let f=0;f<l;f++){let M=e+f;a[f]=M>=0&&M<t.length?t[M]:0}if(!(s<.45*r))return a;let i=Math.tan(Math.PI*s/r),b=Math.SQRT1_2,c=1/(1+i/b+i*i),p=i*i*c,h=2*p,g=p,x=2*(i*i-1)*c,d=(1-i/b+i*i)*c,u=(f,M,S)=>{let k=a[f],z=a[f],v=a[f],w=a[f];for(let F=f;F!==M;F+=S){let B=a[F],L=p*B+h*k+g*z-x*v-d*w;z=k,k=B,w=v,v=L,a[F]=L}};return u(0,l,1),u(l-1,-1,-1),a}function to(t,e,n,s,r=4,l=1/0,a=0){let i=Math.round(Math.min(l,Math.max(r*n,.005*s))),b=Math.max(3,Math.ceil(.08*n)),c=Math.round(n);if(c-b<2)return n;let p=e-(i>>1)-(c>>1),h=a?Math.round(3*n):0,g=p-h,x=p+i+c+b+1+h,d=a?eo(t,g,x,(a+.5)*(s/n),s):null,u=d?O=>d[O-g]:O=>O>=0&&O<t.length?t[O]:0,f=0;for(let O=0;O<i;O++){let A=u(p+O);f+=A*A}if(f<=0)return n;let M=O=>{let A=0,$=0;for(let N=0;N<i;N++){let D=u(p+N),P=u(p+N+O);A+=(D-P)*(D-P),$+=P*P}return A/(f+$)},S=Math.max(1,Math.round(n/120)),k=0,z=1/0;for(let O=-b;O<=b;O+=S){let A=M(c+O);A<z&&(z=A,k=O)}let v=Math.max(-b,k-S),w=Math.min(b,k+S),F=new Map;for(let O=v-1;O<=w+1;O++)F.set(O,O===k?z:M(c+O));for(let O=v;O<=w;O++)F.get(O)<F.get(k)&&(k=O);let B=F.get(k-1),L=F.get(k),G=F.get(k+1);if(k<=-b||k>=b||L>B||L>G)return n;let q=Qt(B,L,G);return c+k+q.offset}function je(t,e,n={}){if(n.hints?.some(A=>A.octave)){let A=je(t,e,{...n,hints:n.hints.filter($=>!$.octave)});return je(t,e,{...n,hints:Pn(n.hints,A)})}let s=n.profile??{},r={...Qe,...Re[n.preset??s.preset??"any"],...Jr(s,Dn),...n},l=Math.max(1,Math.round(r.hopMs/1e3*e)),a=Math.max(2,Math.floor(e/r.fMax)),i=Math.ceil(e/r.fMin),b=i,c=Fn(b,i),p=Qr(r.betaA,r.betaB),h=Math.max(1,Math.ceil(t.length/l)),g=c.n>>1,x=new Array(h),d=new Float64Array(h),u=new Float64Array(h);for(let A=0;A<h;A++){let $=A*l,N=$-g;u[A]=Jt(c.run(t,N));let{list:D,voiced:P}=Zr(c.dn,a,i,p);for(let T of D)T.hz=e/T.tau;x[A]=D,d[A]=P}let f=-1/0;for(let A=0;A<h;A++)f=Math.max(f,u[A]);let M=Math.max(r.floorDb,f-r.rangeDb),S=Math.floor(1200*Math.log2(r.fMax/r.fMin)/r.binCents)+1,k=A=>Math.round(1200*Math.log2(A/r.fMin)/r.binCents),z=new Float32Array(h*S),v=new Float32Array(h),w=r.salience>0?Ln(t,e,{fMin:r.fMin,fMax:r.fMax,hop:l,binCents:r.binCents,bins:S,frames:h}).grid:null;for(let A=0;A<h;A++){let $=0;if(u[A]>=M){for(let N of x[A]){let D=k(N.hz);D>=0&&D<S&&(z[A*S+D]+=N.p,$+=N.p)}if(w&&$>0){let N=A*S,D=r.salience,P=Math.min($,1),T=0;for(let _=0;_<S;_++)z[N+_]>0&&(z[N+_]*=.02+w[N+_]**r.salienceVeto,T+=z[N+_]);let j=0;for(let _=0;_<S;_++)j+=w[N+_]**r.salienceSharpness;let W=j>0?D*Math.min(T,P)+(P-Math.min(T,P)):0,Y=j>0?1-D:P/Math.max(T,1e-12);for(let _=0;_<S;_++)z[N+_]=Y*z[N+_]+(j>0?W*w[N+_]**r.salienceSharpness/j:0)}}$=Math.min($,1),v[A]=(1-$)/S}r.hints?.length&&Nn(r.hints,{obs:z,unvoicedObs:v,frames:h,bins:S,hop:l,sampleRate:e,fMin:r.fMin,binCents:r.binCents,level:u,gate:M});let F=Math.max(1,Math.round(r.maxGlide*(l/e)*1200/r.binCents)),B=In(z,v,h,S,F,r.stayVoiced),L=new Float32Array(h),G=new Float32Array(h);for(let A=0;A<h;A++){let $=B[A];if($<0)continue;let N=r.fMin*2**($*r.binCents/1200),D=null,P=1/0;for(let j of x[A]){let W=Math.abs(1200*Math.log2(j.hz/N));W<P&&(P=W,D=j)}let T=D&&P<=2*r.binCents?D.tau:e/N;r.refine&&(T=to(t,A*l,T,e,r.refinePeriods,2*b,r.refineHarmonics)),L[A]=e/T,G[A]=Math.min(1,d[A])}let q=Math.round(r.minRunMs/1e3*e/l);for(let A=0;A<h;)if(L[A]>0){let $=A;for(;$<h&&L[$]>0;)$++;let N=Array.from(G.subarray(A,$)).sort((D,P)=>D-P);if($-A<q||N[N.length>>1]<r.minRunProb)for(let D=A;D<$;D++)L[D]=0,G[D]=0;A=$}else A++;let O=new Float64Array(h);for(let A=0;A<h;A++)O[A]=A*l/e;return{sampleRate:e,hop:l,fMin:r.fMin,fMax:r.fMax,t:O,hz:L,prob:G,db:Float32Array.from(u)}}function Ze(t){let e=[],n=t.hz.length;for(let s=0;s<n;)if(t.hz[s]>0){let r=s;for(;r<n&&t.hz[r]>0;)r++;e.push({start:s,end:r,t0:t.t[s],t1:t.t[r-1]}),s=r}else s++;return e}function no(t,e){let n=new Float64Array(t.length),s=e/2;for(let r=0;r<t.length;r++){let l=Math.max(0,Math.round(r-s)),a=Math.min(t.length,Math.round(r+s)+1),i=0;for(let b=l;b<a;b++)i+=t[b];n[r]=t[r]-i/(a-l)}return n}function ro(t,e,n){let s=t.sampleRate/t.hop,r=Array.from(t.hz.subarray(e,n),f=>K(f)*100),l=Math.round(.16*s),a=new Float64Array(r.length);for(let f=0;f<r.length;f++)a[f]=r[f]-Ee(r.slice(Math.max(0,f-l),f+l+1));let i=0;for(let f of a)i+=f*f;if(i<=0)return null;let b=Math.floor(s/10),c=Math.ceil(s/3),p=0,h=0;for(let f=b;f<=c&&f<a.length/2;f++){let M=0;for(let S=0;S+f<a.length;S++)M+=a[S]*a[S+f];M/=i*(a.length-f)/a.length,M>h&&(h=M,p=f)}if(h<.35||!p)return null;let g=no(r,p),x=Math.ceil(p/2),d=0,u=0;for(let f=x;f<g.length-x;f++)d+=g[f]*g[f],u++;return{rate:s/p,depth:Math.sqrt(d/Math.max(1,u))*Math.SQRT2,regularity:h,t0:t.t[e],t1:t.t[n-1]}}function On(t){let e=t.sampleRate/t.hop,n=Math.round(.9*e),s=Math.round(.25*e),r=null;for(let l=0;l<t.hz.length;){if(!(t.hz[l]>0)){l++;continue}let a=l;for(;a<t.hz.length&&t.hz[a]>0;)a++;if(a-l>=.6*e)for(let i=l;i<a;i+=s){let b=Math.min(a,i+n);if(b-i<.6*e)break;let c=ro(t,i,b);if(c&&(!r||c.regularity>r.regularity)&&(r=c),b===a)break}l=a}return r}function jn(t){let e=[];for(let n of t.hz)n>0&&e.push(K(n));return e.length?(e.sort((n,s)=>n-s),{low:e[Math.floor(e.length*.02)],high:e[Math.floor(e.length*.98)],middle:e[e.length>>1]}):null}var Rn={scales:[[190,70],[55,150]],reattackDb:8,attackMs:25,edgeMs:160,edgeCents:60,minNoteMs:60,bendStepCents:.5,pressStep:1/127,levelRangeDb:40};function oo(t,e,n={}){let s={...Rn,...n},r=t.hop/t.sampleRate,l=d=>Math.max(1,Math.round(d/1e3/r)),a=[];for(let d=e.start;d<e.end;d++)a.push(K(t.hz[d]));let i=a.map((d,u)=>Ee(a.slice(Math.max(0,u-2),u+3))),b=l(s.minNoteMs),c=[];for(let[d,u]of s.scales){let f=l(d),M=new Float64Array(i.length);for(let S=f;S+f<=i.length;S++)M[S]=Ee(i.slice(S,S+f))-Ee(i.slice(S-f,S));for(let S=f;S+f<=i.length;S++){let k=Math.abs(M[S]);if(k*100<u||k<Math.abs(M[S-1])||k<Math.abs(M[S+1]??0))continue;let z=Ee(i.slice(S-f,S))+M[S]/2,v=M[S]>0,w=Math.max(1,S-(f>>1));for(;w<S+(f>>1)&&(v?i[w]<z:i[w]>z);)w++;c.push(w)}}let p=[0];for(let d of c.sort((u,f)=>u-f))d-p[p.length-1]>=b&&i.length-d>=b&&p.push(d);let h=Array.from(t.db.subarray(e.start,e.end)),g=l(60);for(let d=g;d<h.length-1;d++){let u=1/0,f=-1;for(let M=d-g;M<d;M++)h[M]<u&&(u=h[M],f=M);h[d]-u>=s.reattackDb&&d-f<=l(s.attackMs)&&h[d]>=h[d+1]-.5&&h[d-g]-u>=s.reattackDb*.5&&(p.every(M=>Math.abs(M-f)>=b)&&f>=b&&h.length-f>=b&&p.push(f),d+=b)}p.sort((d,u)=>d-u);let x=(d,u)=>u-d<l(s.edgeMs)&&Math.max(...i.slice(d,u))-Math.min(...i.slice(d,u))>s.edgeCents/100;return p.length>1&&x(p[p.length-1],i.length)&&p.pop(),p.length>1&&x(0,p[1])&&p.splice(1,1),p.map(d=>e.start+d)}function Be(t,e={}){let n={...Rn,...e},s=t.hop/t.sampleRate,r=-120;for(let b=0;b<t.hz.length;b++)t.hz[b]>0&&(r=Math.max(r,t.db[b]));let l=b=>Math.max(0,Math.min(1,1+(b-r)/n.levelRangeDb)),a=b=>Math.round(b*1e4)/1e4,i=[];for(let b of Ze(t)){let c=oo(t,b,n);for(let p=0;p<c.length;p++){let h=c[p],g=p+1<c.length?c[p+1]:b.end,x=[];for(let k=h;k<g;k++)x.push(K(t.hz[k]));let d=Math.max(0,Math.min(127,Math.round(Ee(x)))),u=-120;for(let k=h;k<Math.min(g,h+Math.round(.05/s)+1);k++)u=Math.max(u,t.db[k]);let f={t:a(t.t[h]),end:a(t.t[g-1]+s),n:d,vel:Math.max(1,Math.round(1+126*l(u))),bend:[],press:[]};n.voice!==void 0&&(f.voice=n.voice);let M=1/0,S=1/0;for(let k=h;k<g;k++){let z=x[k-h]-d,v=l(t.db[k]);(Math.abs(z-M)*100>=n.bendStepCents||k===g-1)&&(f.bend.push({t:a(t.t[k]),v:a(z)}),M=z),Math.abs(v-S)>=n.pressStep&&(f.press.push({t:a(t.t[k]),v:a(v)}),S=v)}i.push(f)}}return i}function Ct(t,e={}){return t.flatMap((n,s)=>Be(n,{...e,voice:s})).sort((n,s)=>n.t-s.t||n.voice-s.voice)}function Bn(t){let e=["t,hz,midi,prob,db"];for(let n=0;n<t.hz.length;n++){let s=t.hz[n];e.push(`${t.t[n].toFixed(4)},${s>0?s.toFixed(4):""},${s>0?K(s).toFixed(4):""},${t.prob[n].toFixed(3)},${t.db[n].toFixed(1)}`)}return e.join(`
`)+`
`}function gt(t,e={}){let n=(s,r)=>Array.from(s,l=>Number(l.toFixed(r)));return JSON.stringify({format:"trace-curve",version:1,...e,sampleRate:t.sampleRate,hopSeconds:t.hop/t.sampleRate,fMin:t.fMin,fMax:t.fMax,about:"hz is the traced fundamental at time t (0 where nothing sounds); it is never rounded to a scale.",t:n(t.t,4),hz:n(t.hz,4),prob:n(t.prob,3),db:n(t.db,1)})+`
`}function qn(t){let e=typeof t=="string"?JSON.parse(t):t;if(e.format!=="trace-curve")throw new Error("not a trace-curve file");let n=Math.round(e.hopSeconds*e.sampleRate);return{sampleRate:e.sampleRate,hop:n,fMin:e.fMin,fMax:e.fMax,t:Float64Array.from(e.t),hz:Float32Array.from(e.hz),prob:Float32Array.from(e.prob),db:Float32Array.from(e.db)}}var so=t=>{let e=[t&127];for(;t>>=7;)e.unshift(t&127|128);return e};function _n(t,{bendRange:e=12,channel:n=0}={}){return Hn(ao(t,{bendRange:e,channel:n}))}function mt(t,e={}){let{bendRange:n=48,members:s=15}=e,r=Array.isArray(t)?t.length&&t[0].hz?Ct(t,e):t:Be(t,e),l=g=>Math.max(0,Math.round(g*Wn)),a=[];a.push([0,[176,101,0]],[0,[176,100,6]],[0,[176,6,s]],[0,[176,101,127]],[0,[176,100,127]]);for(let g=1;g<=s;g++)a.push([0,[176|g,101,0]],[0,[176|g,100,0]],[0,[176|g,6,n]],[0,[176|g,38,0]],[0,[176|g,101,127]],[0,[176|g,100,127]]);let i=new Array(s+1).fill(-1),b=new Array(s+1).fill(-1),c=g=>{let x=Math.max(0,Math.min(16383,Math.round(8192+g/n*8192)));return[x&127,x>>7]},p=g=>Math.max(0,Math.min(127,Math.round(g*127))),h=0;for(let g of[...r].sort((x,d)=>x.t-d.t)){let x=l(g.t),d=Math.max(x+1,l(g.end)),u=-1;for(let v=1;v<=s;v++)i[v]<=x&&(u<0||b[v]<b[u])&&(u=v);if(u<0){u=1;for(let v=2;v<=s;v++)i[v]<i[u]&&(u=v)}i[u]=d,b[u]=++h;let f=g.bend?.length?g.bend:[{t:g.t,v:(g.cents??0)/100}],M=g.press??[];a.push([x,[224|u,...c(f[0].v)]]),a.push([x,[208|u,p(M.length?M[0].v:0)]]),a.push([x,[144|u,Math.max(0,Math.min(127,g.n)),Math.max(1,Math.min(127,Math.round(g.vel??96)))]]);let S=c(f[0].v).join(),k=M.length?p(M[0].v):0,z=[...f.slice(1).map(v=>({t:v.t,b:v.v})),...M.slice(1).map(v=>({t:v.t,p:v.v}))].sort((v,w)=>v.t-w.t);for(let v of z){let w=Math.min(d-1,Math.max(x,l(v.t)));if(v.b!==void 0){let F=c(v.b);F.join()!==S&&(a.push([w,[224|u,...F]]),S=F.join())}else{let F=p(v.p);F!==k&&(a.push([w,[208|u,F]]),k=F)}}a.push([d,[128|u,Math.max(0,Math.min(127,g.n)),64]])}return Hn(a)}var Wn=960;function ao(t,{bendRange:e=12,channel:n=0}={}){let s=[],r=n&15;s.push([0,[176|r,101,0]],[0,[176|r,100,0]],[0,[176|r,6,e]],[0,[176|r,38,0]],[0,[176|r,101,127]],[0,[176|r,100,127]]);let l=-120;for(let c of t.db)l=Math.max(l,c);let a=c=>Math.max(1,Math.min(127,Math.round(127*10**((c-l)/40)))),i=c=>Math.round(c*Wn),b=c=>Math.max(0,Math.min(16383,c));for(let c of Ze(t)){let p=-1,h=-1;for(let x=c.start;x<c.end;x++){let d=K(t.hz[x]);if(p<0||Math.abs(d-p)>e-.5){let f=Math.max(0,Math.min(127,Math.round(d))),M=b(Math.round(8192+(d-f)/e*8192));s.push([i(t.t[x]),[224|r,M&127,M>>7]]),p>=0&&s.push([i(t.t[x]),[128|r,p,0]]),s.push([i(t.t[x]),[144|r,f,a(t.db[x])]]),p=f,h=M;continue}let u=b(Math.round(8192+(d-p)/e*8192));u!==h&&(s.push([i(t.t[x]),[224|r,u&127,u>>7]]),h=u)}let g=i(t.t[c.end-1]+t.hop/t.sampleRate);s.push([g,[128|r,p,0]],[g,[224|r,0,64]])}return s}function Hn(t){let s=t.map((b,c)=>[b[0],b[1],c]).sort((b,c)=>b[0]-c[0]||b[2]-c[2]),r=[0,255,81,3,7,161,32],l=0;for(let[b,c]of s)r.push(...so(b-l),...c),l=b;r.push(0,255,47,0);let a=[77,84,104,100,0,0,0,6,0,0,0,1,1,224],i=r.length;return Uint8Array.from([...a,77,84,114,107,i>>>24,i>>16&255,i>>8&255,i&255,...r])}var io=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function Vn(t,{width:e=1200,pxPerSemitone:n=14,from:s=0,to:r=1/0,title:l="",truth:a=null}={}){let i=[];for(let v=0;v<t.hz.length;v++)t.t[v]>=s&&t.t[v]<=r&&i.push(v);let b=i.filter(v=>t.hz[v]>0).map(v=>K(t.hz[v]));if(!b.length)return`<svg xmlns="http://www.w3.org/2000/svg" width="${e}" height="60"><text x="10" y="30">nothing traced</text></svg>`;b.sort((v,w)=>v-w);let c=Math.floor(b[0])-1,p=Math.ceil(b[b.length-1])+1,h=t.t[i[0]],g=t.t[i[i.length-1]],x=44,d=l?28:8,u=(p-c)*n,f=u+d+22,M=v=>x+(v-h)/Math.max(1e-9,g-h)*(e-x-10),S=v=>d+(p-v)*n,k=[`<svg xmlns="http://www.w3.org/2000/svg" width="${e}" height="${f}" viewBox="0 0 ${e} ${f}" font-family="system-ui, sans-serif" font-size="11">`,'<rect width="100%" height="100%" fill="#fff"/>'];l&&k.push(`<text x="${x}" y="18" font-size="13" fill="#222">${l.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</text>`);for(let v=c;v<=p;v++){let w=(v%12+12)%12===0;k.push(`<line x1="${x}" x2="${e-10}" y1="${S(v)}" y2="${S(v)}" stroke="${w?"#bbb":"#eee"}" stroke-width="1"/>`),(w||n>=12)&&k.push(`<text x="4" y="${S(v)+4}" fill="${w?"#555":"#aaa"}">${io[(v%12+12)%12]}${Math.floor(v/12)-1}</text>`)}for(let v=Math.ceil(h);v<=g;v++)k.push(`<text x="${M(v)-4}" y="${f-6}" fill="#777">${v}s</text>`);if(a){let v="";for(let w of i){let F=a(t.t[w]);v+=F>0?`${v&&!v.endsWith(" ")?"L":"M"}${M(t.t[w]).toFixed(1)},${S(K(F)).toFixed(1)}`:" "}k.push(`<path d="${v.replace(/ +/g," ").trim()}" fill="none" stroke="#e08a2c" stroke-width="3" stroke-opacity="0.45"/>`)}let z="";for(let v of i){let w=t.hz[v];z+=w>0?`${z&&!z.endsWith(" ")?"L":"M"}${M(t.t[v]).toFixed(1)},${S(K(w)).toFixed(2)}`:" "}return k.push(`<path d="${z.replace(/ +/g," ").trim()}" fill="none" stroke="#1d3d6e" stroke-width="1.4"/>`,"</svg>"),k.join(`
`)}var Un=new TextEncoder,bt=t=>String(t).padStart(2,"0"),lo=t=>`${t.getFullYear()}-${bt(t.getMonth()+1)}-${bt(t.getDate())} ${bt(t.getHours())}-${bt(t.getMinutes())}-${bt(t.getSeconds())}`,co=t=>String(t??"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+/,"").slice(0,80).trim();function po(t){let e=2166136261;for(let n=0;n<t.length;n++)e^=t[n],e=Math.imul(e,16777619)>>>0;return e.toString(16).padStart(8,"0")}function Gn(t,{title:e="Trace",when:n=new Date,wav:s=null}={}){let r=t.voices??null,l=r?r[0]:t,a=r?Ct(r):Be(l),i=mt(a),b=co(e).replace(/\.(wav|aiff?|flac|m4a|mp3|caf|ogg)$/i,"")||"Trace",c=`${lo(n)} ${b}`,p=[{id:"notes",kind:"notes",name:r?`${b} (${r.length} voices)`:b,track:1,mpe:!0}],h=[{name:`${c}.mid`,data:i}];s&&(p.push({id:"recording",kind:"audio",name:"Recording",file:`${c}.wav`,role:"main",start:0}),h.push({name:`${c}.wav`,data:s}));let g=(r??[l]).map((u,f)=>({name:r?`${c}.voice${f+1}.trace.json`:`${c}.trace.json`,data:Un.encode(gt(u,{source:b,voice:r?f+1:void 0}))}));h.push(...g);let x={format:"mtilt-take",formatVersion:1,piece:"trace",title:b,when:n.toISOString(),keep:{reach:"everything"},files:{midi:`${c}.mid`,...s?{audio:`${c}.wav`}:{}},lanes:p,trace:{notes:a.length,voices:r?r.length:1,midi:"MPE, member channels 2-16, bend \xB148 semitones",curves:g.map(u=>u.name)}};h.push({name:`${c}.json`,data:Un.encode(JSON.stringify(x,null,2)+`
`)});let d={envelope:"enkerli-library-item",envelopeVersion:1,id:`trace-${po(i)}`,kind:"clip",format:"mtilt-take",formatVersion:1,title:b,creator:"user",app:"trace",savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:"trace"}},facets:{piece:"trace",lanes:s?"notes+audio":"notes",localOnly:!0},tags:["take","trace"],payload:{folder:c,take:x}};return{piece:"Trace",folder:c,files:h,itemText:JSON.stringify(d)}}function Kn(t="My source",e="any"){return{format:"trace-profile",version:1,name:t,preset:e,...Re[e],learned:[]}}function Yn(t,e,n){let s={...t},r=[],l=p=>{let h=[];for(let g=0;g<e.hz.length;g++)e.t[g]>=p.t0&&e.t[g]<=p.t1&&e.hz[g]>0&&h.push(K(e.hz[g]));return h.sort((g,x)=>g-x),h},a=s.fMin??Re[s.preset??"any"].fMin,i=s.fMax??Re[s.preset??"any"].fMax,b=K(a),c=K(i);for(let p of n){let h=l(p),g=h.length?h[h.length>>1]:null,x=p.midi??(p.hz?K(p.hz):p.octave&&g!==null?g+12*p.octave:null);if(p.silent&&h.length)s.minRunProb=Math.min(.4,+((s.minRunProb??Qe.minRunProb)*1.5).toFixed(3)),r.push(`Something was traced where nothing should be (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): voicing is now a little stricter (minRunProb ${s.minRunProb}).`);else if(p.sound&&!h.length)s.minRunProb=Math.max(.02,+((s.minRunProb??Qe.minRunProb)/1.5).toFixed(3)),s.rangeDb=Math.min(75,(s.rangeDb??Qe.rangeDb)+5),r.push(`A sound was missed (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): quieter sounds now count (rangeDb ${s.rangeDb}, minRunProb ${s.minRunProb}).`);else if(x!==null&&g!==null){let d=x-g;Math.abs(d)>=10?(d<0&&g>x+6&&(c=Math.min(c,Math.max(x+7,g-3))),d>0&&g<x-6&&(b=Math.max(b,Math.min(x-7,g+3))),r.push(`An octave fixed (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s, traced ${Math.round(g)} meant ${Math.round(x)}): the range is now ${Math.round(b)} to ${Math.round(c)} (MIDI).`)):Math.abs(d)>=1&&(s.salience=Math.min(.85,+((s.salience??Qe.salience)+.1).toFixed(2)),r.push(`Another voice was taken for the line (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): the spectrum's evidence counts for more (salience ${s.salience}).`))}}return s.fMin=+(440*2**((b-69)/12)).toFixed(2),s.fMax=+(440*2**((c-69)/12)).toFixed(2),r.length&&(s.learned=[...s.learned??[],...r.map(p=>({when:new Date().toISOString(),what:p}))]),{profile:s,lessons:r}}function Xn(t,e,{float:n=!1}={}){let s=Array.isArray(t)?t:[t],r=s.length,l=s[0].length,a=n?32:16,i=a/8,b=l*r*i,c=new Uint8Array(44+b),p=new DataView(c.buffer),h=(x,d)=>{for(let u=0;u<4;u++)c[x+u]=d.charCodeAt(u)};h(0,"RIFF"),p.setUint32(4,36+b,!0),h(8,"WAVE"),h(12,"fmt "),p.setUint32(16,16,!0),p.setUint16(20,n?3:1,!0),p.setUint16(22,r,!0),p.setUint32(24,e,!0),p.setUint32(28,e*r*i,!0),p.setUint16(32,r*i,!0),p.setUint16(34,a,!0),h(36,"data"),p.setUint32(40,b,!0);let g=44;for(let x=0;x<l;x++)for(let d=0;d<r;d++,g+=i){let u=s[d][x];n?p.setFloat32(g,u,!0):p.setInt16(g,Math.max(-32768,Math.min(32767,Math.round(u*32767))),!0)}return c}var Me={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},et={Clearwater:{...Me},"Velvet Current":{...Me,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...Me,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...Me,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...Me,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...Me,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Jn={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function Qn(t,e=Me){let n={...e};for(let s of Object.keys(Me)){let r=t[s];typeof r=="number"&&Number.isFinite(r)&&(n[s]=Math.max(Jn[s][0],Math.min(Jn[s][1],r)))}return n}function fo(t){return 440*2**((t-69)/12)}var me=t=>Math.max(0,Math.min(1,t)),$t=new Float32Array(4097);for(let t=0;t<=4096;t++)$t[t]=Math.sin(t*Math.PI/2048);function be(t){t=(t-Math.floor(t))*4096;let e=t|0;return $t[e]+(t-e)*($t[e+1]-$t[e])}function en(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var tn=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},Tt=class{rate;p={...Me};voices;channels=Array.from({length:16},(e,n)=>en(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>fo(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new tn),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,s=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=s,this.panic();for(let r=0;r<16;r++)this.channels[r]=en(this.zone(r)===r?2:s)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let s=this.frequency(n.ch,n.n);s&&n.baseHz&&(n.target*=s/n.baseHz),s&&(n.baseHz=s)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,s,r,l=1){if(!this.frequency(e,n))return;let i;if(this.legato&&this.zone(e)!==e)for(let c of this.voices)c.live&&c.ch===e&&c.n!==n&&(c.down||!c.pedal&&this.frame-c.off<.032*this.rate&&c.gate>.3)&&(!i||c.start>i.start)&&(i=c);if(i){i.n=n,i.down=!0,i.off=-1,i.start=this.frame,i.pedal=!1,i.poly=-1,i.vel=s,i.glide=!0;return}let b=1/0;for(let c of this.voices){if(!c.live){i=c;break}let p=(c.down?4:c.pedal?2:0)+c.gate*(.1+c.e)*(.1+c.vel);p<b&&(b=p,i=c)}i&&(i.live&&(this.steal+=i.last),i.live=i.down=!0,i.pedal=i.glide=!1,i.ch=e,i.n=n,i.vel=s,i.poly=-1,i.start=this.frame,i.off=-1,i.a=i.m=i.h=i.b=i.attack=i.last=0,i.gate=i.e=i.t=i.hit=1,i.pan=r===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,r)),i.level=l,this.targets(i),i.hz=i.target)}targets(e){let n=this.channels[e.ch],s=this.zone(e.ch),r=this.channels[s],l=n!==r,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(l?r.bend*r.range:0))/12)));let i=n.y+(l?r.y:0),b=me((e.poly>=0?e.poly:n.z)+(l?r.z:0)),c=n.vol*n.exp*(l?r.vol*r.exp:1);e.attack||(e.y=i,e.z=b,e.v=c,e.gain=e.vel),e.toY=i,e.toZ=b,e.toV=c}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,s){let r=e[0],l=r&15,a=r>>4,i=e[1]&127,b=e[2]&127,c=this.channels[l];if(a===9&&b)return this.on(l,i,b/127,n,s);if(a===8||a===9){let p;for(let h of this.voices)h.live&&h.down&&h.ch===l&&h.n===i&&(!p||p.start>h.start)&&(p=h);p&&this.off(p,a===8?b/127:.5)}else if(a===14)c.bend=((b<<7)+i-8192)/8192;else if(a===13)c.z=i/127;else if(a===10)for(let p of this.voices)p.live&&p.down&&p.n===i&&p.ch===l&&(p.poly=b/127);else if(a===11){if(i===74&&(c.y=(b-64)/64),i===2&&(this.breath=b/127),i===7&&(c.vol=b/127),i===11&&(c.exp=b/127),i===101&&(c.msb=b),i===100&&(c.lsb=b),(i===98||i===99)&&(c.msb=127),c.msb===0&&c.lsb===0&&(i===6&&(c.range=b),i===38&&(c.range=Math.floor(c.range)+b/100)),i===6&&!c.msb&&c.lsb===6&&b<=15){let p=h=>b===0?h:Math.max(0,Math.min(h,14-b));l===0&&this.zones(b,p(this.upper)),l===15&&this.zones(p(this.lower),b)}if(i===121&&(this.channels[l]=en(c.range),this.breath=-1),i===64&&(c.damper=b>=64),i===64||i===121||i===120||i===123)for(let p of this.voices)!p.live||l!==p.ch&&l!==this.zone(p.ch)||(i===120&&(p.live=p.down=p.pedal=!1),i===123&&p.down&&this.off(p,.5),p.pedal&&!this.channels[p.ch].damper&&!this.channels[this.zone(p.ch)].damper&&(p.pedal=!1))}}render(e,n,s=0,r=e.length){let l=this.rate,a=this.p,i=this.sm;e.fill(0,s,r),n.fill(0,s,r);let b=Math.max(0,this.breath),c=this.air,p=1-Math.exp(-3/(l*Math.max(5e-4,this.glideMs*.001)));for(let d of this.voices){if(!d.live)continue;let u=d.toY,f=d.toZ,M=d.toV;d.down&&(this.targets(d),u=d.toY,f=d.toZ,M=d.toV);let S=2**((d.n-60)/57)/l,k=Math.exp(-3*S/a.decay),z=Math.exp(-3*S/a.ring),v=Math.exp(-S/.033),w=Math.exp(-6*(.57+d.lift)/(l*a.release)),F=d.glide?p:i,B=c,L=this.breathActive;for(let G=s;G<r;G++){d.hz+=(d.target-d.hz)*F,d.y+=(u-d.y)*i,d.z+=(f-d.z)*i,d.v+=(M-d.v)*i,d.gain+=(d.vel-d.gain)*i,B+=(b-B)*i,L+=((this.breath<0?0:1)-L)*i;let q=d.hz/l,O=d.z*a.press,A=d.y*a.slide,$=B*a.breath,N=me(.78*O+.76*$),D=1-a.velocity*(1-d.gain),P=me(.47+.55*A+.29*N),T=me((.46/q-1.3)/(a.ratio+1)),j=a.body*(.2+.66*P+.7*D*(d.t+.48*d.hit)+.35*N)*me((.47/q-1)/5),W=be(d.a+.159155*j*be(d.m)),Y=me(.21+.78*P+.19*N)*a.bell,_=T*Y*(.25+(1.02*D+1.03*D*D)*d.t+.59*D*d.hit+1.15*Math.max(0,A)+.86*N),J=be(d.a+.159155*_*be(d.h)),Ve=me((.46/q-2)/5)*a.strike*d.hit*D*(.33*be(d.b)+.18*be(2*d.a)),st=W*.56+J*.44+(.05+.19*P)*a.body*be(2*d.a)*me(.46/q-2),Ue=me(a.sustain+.56*N+.14*Math.max(A,0)),Ge=d.e+(1-d.e)*Ue;d.attack+=(1-d.attack)*this.fast,!d.down&&!d.pedal?d.gate*=w:d.gate+=(1-d.gate)*i;let Mt=.168*a.trim*d.level*Math.sqrt(D)*(.33+.67*D)*d.attack*d.gate*d.v,Se=(1+.54*O)*(1+a.breath*(1.36*B-.86*L)),at=(st*Ge+Ve)*Mt*Se*me(.48/q-1);if(d.last=at,e[G]+=at*(1-d.pan),n[G]+=at*(1+d.pan),d.a+=q,d.a-=Math.floor(d.a),d.m+=q*2,d.m-=Math.floor(d.m),d.h+=q*(a.ratio+a.stretch*.071)+.47*a.stretch/l,d.h-=Math.floor(d.h),d.b+=q*(3.003+3.78*a.stretch),d.b-=Math.floor(d.b),d.e*=k,d.t*=z,d.hit*=v,d.gate<1e-4){d.live=!1;break}}Math.abs(d.target-d.hz)<.01&&(d.glide=!1)}let h=this.dl,g=this.dr,x=h.length;for(let d=s;d<r;d++){this.air+=(b-this.air)*i,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*i;let u=e[d]+this.steal,f=n[d]+this.steal;this.steal*=.94;let M=this.w,S=this.phase,k=M+x-l*(.012+.0024*be(S)),z=M+x-l*(.015+.0027*be(S+.31)),v=k|0,w=z|0,F=h[v%x]*(1-k+v)+h[(v+1)%x]*(k-v),B=g[w%x]*(1-z+w)+g[(w+1)%x]*(z-w);this.wetL+=.31*(g[(M+x-this.tap1)%x]-this.wetL),this.wetR+=.31*(h[(M+x-this.tap2)%x]-this.wetR),h[M]=u+.56*this.wetL,g[M]=f+.51*this.wetR;let L=a.tremolo*be(S*11);u=(u+a.shimmer*.57*F+a.space*.77*this.wetL)*(1+.44*L)*this.volume,f=(f+a.shimmer*.57*B+a.space*.77*this.wetR)*(1-.44*L)*this.volume,e[d]=u/Math.sqrt(1+u*u),n[d]=f/Math.sqrt(1+f*f),this.w=(M+1)%x,this.phase+=.39/l,this.phase>=1&&this.phase--}this.frame+=r-s}};var uo=48,tt=(t,e,n)=>Math.min(n,Math.max(e,Math.round(t))),go=t=>{let e=tt(8192+8192*t/uo,0,16383);return[e&127,e>>7]},nn=(t,e,n)=>{if(!t||!t.length)return n;let s=t[0].v;for(let r of t){if(r.t>e+1e-9)break;s=r.v}return s};function mo(t){let e=[],n=[],s=0;for(let r of[...t].sort((l,a)=>l.t-a.t)){let l=Math.max(0,r.t),a=Math.max(l+.005,r.end),i=n.findIndex(u=>u<=l+1e-8);i<0&&(i=n.length),n[i]=a;let b=1+i%15,c=e[Math.floor(i/15)]??=[],p=tt(r.n,0,127),h=r.n-p+(r.cents??0)/100,g=(u,...f)=>c.push({time:u,data:f}),x=u=>{g(u,224+b,...go(h+nn(r.bend,u,0))),g(u,176+b,74,tt(nn(r.slide,u,.5)*127,0,127)),g(u,208+b,tt(nn(r.press,u,0)*127,0,127))};x(l),c.push({time:l,data:[144+b,p,tt(r.vel??96,1,127)],pan:r.pan,level:r.level??1});let d=new Set;for(let u of[r.bend,r.press,r.slide])for(let f of u||[])f.t>l&&f.t<a&&d.add(f.t);for(let u of[...d].sort((f,M)=>f-M))x(u);g(a,128+b,p,64),s=Math.max(s,a)}for(let r of e)r.sort((l,a)=>l.time-a.time);return{groups:e,duration:s}}function bo(t){return(t||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,tt(e.v,0,127)]}))}var xo=()=>new Promise(t=>setTimeout(t,0));async function vo(t,e,n,s,r){let l=new Tt(n,32);l.p=Qn(e,l.p);let a=s.length,i=t.map(h=>({...h,frame:Math.round(h.time*n)})).sort((h,g)=>h.frame-g.frame),b=new Float32Array(128),c=new Float32Array(128),p=0;for(let h=0,g=0;h<a;h+=128,g++){let x=Math.min(128,a-h),d=h+x;b.fill(0),c.fill(0);let u=0;for(;p<i.length&&i[p].frame<d;){let f=i[p++],M=Math.max(0,f.frame-h);M>u&&l.render(b,c,u,M),l.midi(f.data,f.pan,f.level),u=M}u<x&&l.render(b,c,u,x);for(let f=0;f<x;f++)s[h+f]+=b[f],r[h+f]+=c[f];g%1500===1499&&await xo()}}async function Zn(t,{patch:e=et.Clearwater,sampleRate:n=44100,channels:s=1,tail:r=1.5,length:l,breath:a,gain:i=1,also:b}={}){let{groups:c,duration:p}=mo(t),h=l??p+r,g=Math.max(1,Math.ceil(n*h)),x=new Float32Array(g),d=new Float32Array(g),u=bo(a);for(let z of c)await vo([...z,...u],e,n,x,d);let f=new OfflineAudioContext(s,g,n),M=f.createBuffer(2,g,n);M.getChannelData(0).set(x),M.getChannelData(1).set(d);let S=f.createBufferSource();S.buffer=M;let k=f.createGain();return k.gain.value=i,S.connect(k),k.connect(f.destination),S.start(0),b&&await b(f,f.destination),f.startRendering()}var Cs=Object.keys(et);var qe=2*Math.PI;function nt(t,{drift:e=6,seed:n=1,attack:s=.03,release:r=.06}={}){let l=Zt(n),a=Array.from({length:4},(x,d)=>({f:.15+l()*.9*(d+1)/2,ph:l()*qe,a:e*(.6/(d+1))})),i=0,b=[];for(let x of t)i+=x.rest??0,b.push({...x,t0:i,t1:i+x.dur}),i+=x.dur;let c=i+.3,p=x=>{let d=b.findIndex(z=>x>=z.t0&&x<z.t1);if(d<0)return null;let u=b[d],f=x-u.t0,M=b[d-1],S=u.midi*100,k=u.legato&&M&&Math.abs(M.t1-u.t0)<1e-9;if(k&&u.glide&&f<u.glide){let z=.5-.5*Math.cos(Math.PI*(f/u.glide));S=M.midi*100+(S-M.midi*100)*z}if(!k&&u.scoop&&(S+=u.scoop*Math.exp(-f/(u.scoopTime??.06))),u.attackBend&&(S+=u.attackBend*Math.exp(-f/.05)),u.vib){let{rate:z,depth:v,delay:w=.2}=u.vib,F=Math.min(1,Math.max(0,(f-w)/.3));S+=v*F*Math.sin(qe*z*f)}if(u.fall){let z=u.t1-x;z<.25&&(S-=u.fall*(1-z/.25)**2)}for(let z of a)S+=z.a*Math.sin(qe*z.f*x+z.ph);return S},h=x=>{let d=b.findIndex(w=>x>=w.t0&&x<w.t1+r);if(d<0)return 0;for(let w=d+1;w<b.length&&b[w].t0<=x;w++)d=w;let u=b[d],f=x-u.t0,M=b[d-1],k=u.legato&&M&&Math.abs(M.t1-u.t0)<1e-9?1:Math.min(1,f/s),z=x>u.t1?Math.max(0,1-(x-u.t1)/r):1,v=u.decay?Math.exp(-f/u.decay):1;return k*z*v*(u.gain??1)},g=x=>{for(let d=b.length-1;d>=0;d--)if(x>=b[d].t1&&x<b[d].t1+r)return p(b[d].t1-1e-6);return null};return{total:c,segs:b,cents:x=>p(x)??g(x),amp:h}}var Et=(t,e,n)=>1/Math.sqrt(1+((t*t-e*e)/(t*n))**2),rn={a:[[730,90],[1090,110],[2440,160]],i:[[290,60],[2250,100],[3e3,170]],o:[[570,80],[840,90],[2410,160]],u:[[320,70],[870,90],[2250,150]]},rt={voice:t=>(e,n,s)=>{let r=t(s),l=0;for(let[a,i]of r)l+=Et(e*n,a,i*1.6);return(l+.08)*e**-1.1},bass:({pluck:t=.13,weakFundamental:e=1}={})=>n=>(n===1?e:1)*Math.abs(Math.sin(Math.PI*n*t))/n,sax:()=>(t,e)=>{let n=t*e;return t**-.45*(.35+Et(n,520,260)+.8*Et(n,1550,700)+.3*Et(n,2900,900))},saw:()=>t=>1/t,square:()=>t=>t%2?1/t:0};function er(t,e,{sampleRate:n=48e3,B:s=0,detune:r=[0],breath:l=-1/0,harmonicDecay:a=0,seed:i=7}={}){let b=Zt(i),c=Math.ceil(t.total*n),p=new Float32Array(c),h=.45*n,g=r.map(z=>({d:2**(z/1200),ph:new Float64Array(80).map(()=>b()*qe)})),x=32,d=new Float64Array(80),u=0,f=0;for(let z=0;z<c;z+=x){let v=z/n,w=t.cents(v),F=w==null?0:440*2**((w-6900)/1200);if(F>0)for(let L=1;L<80;L++)d[L]=e(L,F,v);let B=t.amp(v);B>0&&f===0&&(u=v),f=B;for(let L=z;L<Math.min(c,z+x);L++){let G=L/n,q=t.amp(G),O=t.cents(G);if(O==null||q===0)continue;let A=440*2**((O-6900)/1200),$=0;for(let N of g){let D=A*N.d;for(let P=1;P<80;P++){let T=P*D*Math.sqrt(1+s*P*P);if(T>h)break;N.ph[P]+=qe*T/n,N.ph[P]>qe&&(N.ph[P]-=qe);let j=d[P];a&&(j*=Math.exp(-(G-u)*P/a)),$+=j*Math.sin(N.ph[P])}}p[L]=$/g.length*q}}let M=0;for(let z=0;z<c;z++)M=Math.max(M,Math.abs(p[z]));let S=M>0?.5/M:1;for(let z=0;z<c;z++)p[z]*=S;if(l>-1/0){let z=.5*10**(l/20),v=0;for(let w=0;w<c;w++){let F=b()*2-1;v+=.3*(F-v),p[w]+=z*(F-v)*Math.sqrt(t.amp(w/n))}}return{x:p,sampleRate:n,truth:z=>{if(t.amp(z)<.003)return 0;let v=t.cents(z);return v==null?0:440*2**((v-6900)/1200)}}}function tr(){let t=[{midi:57,dur:.7,scoop:-90,scoopTime:.07,vib:{rate:5.4,depth:35,delay:.25}},{midi:60,dur:.55,legato:!0,glide:.12,vib:{rate:5.6,depth:30,delay:.2}},{midi:64,dur:.9,legato:!0,glide:.16,vib:{rate:5.8,depth:55,delay:.3}},{midi:62,dur:.45,rest:.18,scoop:-60},{midi:67,dur:1.2,legato:!0,glide:.2,vib:{rate:5.2,depth:45,delay:.35},fall:150},{midi:52,dur:.8,rest:.25,scoop:-120,scoopTime:.1,vib:{rate:5,depth:25,delay:.3}}],e=[{midi:28,dur:.6,attackBend:14,decay:1.4},{midi:33,dur:.45,rest:.05,attackBend:12,decay:1.4},{midi:36,dur:.5,legato:!0,glide:.15,decay:1.6},{midi:38,dur:.4,rest:.05,attackBend:10,decay:1.2},{midi:43,dur:.7,rest:.05,attackBend:10,decay:1.2,vib:{rate:4.5,depth:18,delay:.3}},{midi:28,dur:.8,rest:.1,attackBend:16,decay:1.5}],n=[{midi:55,dur:.5,scoop:-130,scoopTime:.06},{midi:58,dur:.35,legato:!0,glide:.05},{midi:62,dur:.8,legato:!0,glide:.07,vib:{rate:5,depth:22,delay:.3}},{midi:65,dur:.3,rest:.12,scoop:-80},{midi:63,dur:.3,legato:!0,glide:.04},{midi:60,dur:1,legato:!0,glide:.06,vib:{rate:5.3,depth:28,delay:.25},fall:400},{midi:47,dur:.7,rest:.2,scoop:-100,vib:{rate:4.8,depth:20,delay:.3}}],s=[{midi:69,dur:.4},{midi:76,dur:.5,legato:!0,glide:.09},{midi:81,dur:.8,legato:!0,glide:.09,vib:{rate:6.5,depth:50,delay:.15}},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:84,dur:.6,legato:!0,glide:.12,vib:{rate:7,depth:70,delay:.1}},{midi:93,dur:.5,legato:!0,glide:.25},{midi:57,dur:.6,rest:.2}],r=l=>l<2.2?rn.a:l<3.6?rn.i:rn.o;return[{id:"voice",label:"Solo voice (formants a, i, o)",preset:"voice",ph:nt(t,{drift:6,seed:11}),timbre:rt.voice(r),opts:{breath:-32}},{id:"bass",label:"Electric bass (plucked, stretched)",preset:"bass",ph:nt(e,{drift:2,seed:12,attack:.004,release:.05}),timbre:rt.bass(),opts:{B:15e-5,harmonicDecay:6}},{id:"bass-weak",label:"Electric bass, weak fundamental",preset:"bass",ph:nt(e,{drift:2,seed:12,attack:.004,release:.05}),timbre:rt.bass({weakFundamental:.12}),opts:{B:15e-5,harmonicDecay:6}},{id:"sax",label:"Saxophone (bright reed, breath)",preset:"sax",ph:nt(n,{drift:5,seed:13}),timbre:rt.sax(),opts:{breath:-26}},{id:"lead-saw",label:"Synth lead (7-voice detuned saw)",preset:"lead",ph:nt(s,{drift:0,seed:14,attack:.005}),timbre:rt.saw(),opts:{detune:[-18,-11,-5,0,5,11,18]}},{id:"lead-square",label:"Synth lead (square)",preset:"lead",ph:nt(s,{drift:0,seed:15,attack:.005}),timbre:rt.square(),opts:{}}]}var nr=`/**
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
`,rr={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var an="enkerli.prefs.v1",It="enkerli.theme",on="enkerli:prefs",yt=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),sr=Object.freeze(Object.fromEntries(Object.entries(yt).map(([t,e])=>[t,e[0]]))),vt=()=>{try{return globalThis.localStorage??null}catch{return null}},xt=null,Lt=null;function ln(){try{let t=vt();if(!t)return xt?{...xt}:{};let e=t.getItem(an),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return xt?{...xt}:{}}}function ar(t){xt={...t};try{vt()?.setItem(an,JSON.stringify(t))}catch{}}function ir(){try{let t=vt(),e=t?t.getItem(It):Lt;return e==="light"||e==="dark"?e:null}catch{return Lt}}function yo(t){Lt=t==="light"||t==="dark"?t:null;try{Lt?vt()?.setItem(It,t):vt()?.removeItem(It)}catch{}}var cn=(t,e)=>yt[t]?.includes(e)??!1;function xe(){let t=ln(),e={...sr};for(let s of Object.keys(yt))cn(s,t[s])&&(e[s]=t[s]);let n=ir();return n&&(e.colorScheme=n),e}function Pt(t={}){let e=ln(),n={};for(let[r,l]of Object.entries(t))cn(r,l)&&(e[r]=l,n[r]=l);"colorScheme"in n&&yo(n.colorScheme),ar(e);let s=xe();return sn(s),cr(n),s}function lr(){return Pt({...sr})}function wo(){let t=ln();if(cn("colorScheme",t.colorScheme))return!1;let e=ir();return e?(t.colorScheme=e,ar(t),!0):!1}var ko=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function wt(t=xe()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:ko("(prefers-color-scheme: dark)")?"dark":"light"}function Ft(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function sn(t=xe(),e=globalThis.document?.documentElement){e&&(Ft(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),Ft(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),Ft(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),Ft(e,"data-es-motion",t.motion==="system"?null:t.motion))}function cr(t){try{globalThis.dispatchEvent?.(new CustomEvent(on,{detail:{...t}}))}catch{}}var or=!1;function dr(){wo(),sn(),!(or||typeof globalThis.addEventListener!="function")&&(or=!0,globalThis.addEventListener("storage",t=>{t.key!==an&&t.key!==It&&t.key!==null||(sn(),cr(xe()))}))}function pr(t){let e=()=>t(xe());return globalThis.addEventListener?.(on,e),()=>globalThis.removeEventListener?.(on,e)}var Mo="mtilt:first-sounds:seen",fr="mtilt:first-sounds:nudge-closed",So=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,hr=()=>{try{return globalThis.localStorage??null}catch{return null}};function Ao(t,e=hr()){if(!t||!/^https?:$/.test(t.protocol)||!So.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(Mo)||e?.getItem(fr))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function ur(t,{location:e=globalThis.location,store:n=hr()}={}){let s=Ao(e,n);if(!s||!t||!globalThis.document)return null;let r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";let l=document.createElement("a");l.className="es-btn es-small",l.href=s,l.textContent="New here? First sounds",l.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(fr,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(l,a),t.appendChild(r),r}var zo={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},gr={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Co=0,br='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',$o='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function V(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.innerHTML=n),s}function mr({label:t,kind:e,ports:n,selectedId:s,sysex:r,noneOption:l,onSelect:a}){let i=n.some(g=>g.id===s),b=n.length>0&&(l?i:!0),c=V("div","es-device-select");c.dataset.state=n.length?b?"connected":"available":"empty";let p=V("div","es-device-select-head");p.append(V("span","es-device-icon",br),Object.assign(V("span","es-device-name"),{textContent:t}));let h=V("span","es-device-status");if(h.append(V("span","es-device-led")),h.append(document.createTextNode(n.length&&b?r?"Connected \xB7 SysEx":"Connected":"None")),p.append(h),c.append(p),n.length){let g=V("select","es-control");g.setAttribute("aria-label",t);let x=(d,u)=>Object.assign(document.createElement("option"),{textContent:d,value:u});l&&g.append(x(l,""));for(let d of n)g.append(x(d.name,d.id));g.value=i?s:"",g.addEventListener("change",()=>a?.(g.value||null)),c.append(g)}else c.append(V("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return c}function To(t,{onColorScheme:e,onSpacing:n}={}){let s=`es-display-panel-${t}`,r=V("div","pop-anchor es-display"),l=V("button","es-btn es-small es-display-toggle");l.id="display-toggle",l.type="button",l.setAttribute("aria-expanded","false"),l.setAttribute("aria-controls",s),l.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=V("div","es-popover es-prefs");a.id=s,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${s}-title`);let i=V("div","pop-head"),b=V("span","es-eyebrow es-prefs-title");b.id=`${s}-title`,b.textContent="Display and play",i.append(b),a.append(i);let c={};for(let[k,z]of Object.entries(yt)){let v=zo[k],w=V("fieldset","es-prefs-field"),F=V("legend","es-prefs-legend");F.textContent=v.legend,w.append(F);let B=V("div","es-prefs-choices");c[k]={};for(let L of z){let G=V("label","es-prefs-choice"),q=V("input");q.type="radio",q.name=`es-pref-${k}-${t}`,q.value=L,q.addEventListener("change",()=>{q.checked&&(Pt({[k]:L}),x(),k==="colorScheme"&&e?.(wt()),k==="spacing"&&n?.(L))});let O=V("span","es-prefs-choice-text");O.textContent=v[L],G.append(q,O),B.append(G),c[k][L]={input:q,text:O}}if(w.append(B),gr[k]){let L=V("p","es-prefs-hint");L.id=`${s}-${k}-hint`,L.textContent=gr[k],w.setAttribute("aria-describedby",L.id),w.append(L)}a.append(w)}let p=V("div","es-prefs-foot"),h=V("p","es-prefs-note");h.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let g=V("button","es-btn es-small es-prefs-reset");g.type="button",g.textContent="Reset to System",g.addEventListener("click",()=>{let k=xe(),z=lr();x(),k.colorScheme!==z.colorScheme&&e?.(wt()),k.spacing!==z.spacing&&n?.(z.spacing)}),p.append(h,g),a.append(p),r.append(l,a);function x(){let k=xe();for(let[v,w]of Object.entries(c))for(let[F,{input:B}]of Object.entries(w))B.checked=k[v]===F;let z=c.colorScheme.system.text;z.textContent=`System (${wt({...k,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function d(){a.style.left="0",a.style.right="auto";let k=a.getBoundingClientRect?.(),z=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!k||!z||!k.width)return;let v=8,w=0;k.right>z-v&&(w=z-v-k.right),k.left+w<v&&(w=v-k.left),w&&(a.style.left=`${w}px`)}function u(){x(),a.hidden=!1,l.setAttribute("aria-expanded","true"),d()}function f({focus:k=!0}={}){a.hidden||(a.hidden=!0,l.setAttribute("aria-expanded","false"),k&&l.focus())}l.addEventListener("click",()=>a.hidden?u():f({focus:!1})),r.addEventListener("focusout",k=>{!a.hidden&&k.relatedTarget&&!r.contains(k.relatedTarget)&&f({focus:!1})});let M=pr(()=>x()),S=()=>{a.hidden||d()};return globalThis.addEventListener?.("resize",S),x(),{anchor:r,isOpen:()=>!a.hidden,open:u,close:f,sync:x,destroy(){M(),globalThis.removeEventListener?.("resize",S)}}}function xr(t,e={}){let n={...e},s=++Co,r=V("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),t.appendChild(r),ur(t);let l=null,a=()=>{l?.remove(),l=null},i=To(s,{onColorScheme:g=>n.onThemeChange?.(g),onSpacing:g=>b(g)});r.append(i.anchor);function b(g,x=!1){let d=n.densityTarget;d&&(g==="compact"?d.classList.add("es-dense"):x||d.classList.remove("es-dense"))}b(xe().spacing,!0);let c=g=>{l&&!r.contains(g.target)&&a(),i.isOpen()&&!i.anchor.contains(g.target)&&i.close({focus:!1})},p=g=>{if(g.key==="Escape"&&(a(),i.isOpen())){let x=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:x})}};document.addEventListener("mousedown",c,!0),document.addEventListener("keydown",p);function h(){a();for(let g of[...r.children])g!==i.anchor&&g.remove();if(n.midi){let g=n.midi,x=g.inputs??null,d=g.outputs??null,u=(x?.length??0)+(d?.length??0),f=g.native?"connected":g.unavailable?"unavailable":u>0?"connected":"none",M=V("div","pop-anchor"),S=V("button","es-btn es-small midi-chip");S.id="midi-chip",S.dataset.state=f,S.title="MIDI devices",S.setAttribute("aria-haspopup","dialog"),S.setAttribute("aria-expanded","false"),S.innerHTML=`<span class="midi-led"></span>${br}${g.native?"MIDI \xB7 native":g.unavailable?"No Web MIDI":`MIDI \xB7 ${u}`}`,S.addEventListener("click",()=>{if(l){a(),S.setAttribute("aria-expanded","false");return}l=V("div","es-popover"),l.setAttribute("role","dialog"),l.setAttribute("aria-label","MIDI devices");let k=V("div","pop-head");k.append(V("span","es-eyebrow","MIDI Devices")),g.badge&&k.append(V("span","feat-badge standalone",g.badge)),l.append(k);let z=V("div","es-device-bar");if(g.native)z.append(V("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(g.unavailable){let w=V("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");w.style.borderColor="var(--es-danger)",z.append(w)}else x&&z.append(mr({label:"MIDI In",kind:"in",ports:x,selectedId:g.selectedInId,sysex:g.sysex,onSelect:g.onSelectIn})),d&&z.append(mr({label:"MIDI Out",kind:"out",ports:d,selectedId:g.selectedOutId,sysex:g.sysex,noneOption:g.noneOption,onSelect:g.onSelectOut}));l.append(z),M.append(l);let v=l.getBoundingClientRect?.();v&&v.left<8&&(l.style.right="auto",l.style.left="0"),S.setAttribute("aria-expanded","true")}),M.append(S),r.append(M)}if(n.library){let g=V("button","es-btn es-small");g.id="library-toggle",g.title="Your saved things",g.setAttribute("aria-haspopup","dialog"),g.innerHTML=`${$o}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,g.addEventListener("click",()=>n.library.onToggle?.()),r.append(g)}if(n.build){let g=V("span","es-btn es-small es-build-chip");g.id="build-chip",g.title="Build id",g.setAttribute("aria-label",`Build ${n.build}`),g.style.cursor="default",g.style.pointerEvents="none",g.style.opacity="0.75",g.textContent=n.build,r.append(g)}}return h(),{root:r,update(g={}){n={...n,...g},h()},destroy(){i.destroy(),document.removeEventListener("mousedown",c,!0),document.removeEventListener("keydown",p),r.remove()}}}function vr(){dr()}var dn="mtilt:handoff:",Eo="mtilt-handoff",Fo={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},Io=3600*1e3,kt=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function pn(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function fn(t=globalThis){try{return t.localStorage??null}catch{return null}}function yr(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function Lo(t){let e=atob(t),n=new Uint8Array(e.length);for(let s=0;s<e.length;s++)n[s]=e.charCodeAt(s);return n}function Po(t=fn(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let s=t.key(n);if(!(!s||!s.startsWith(dn)))try{e-(JSON.parse(t.getItem(s)).at??0)>Io&&t.removeItem(s)}catch{t.removeItem(s)}}}function No(t,e,{store:n=fn(),now:s=Date.now(),base:r=globalThis.location?.href}={}){let l=kt[t];if(!l)return{ok:!1,reason:`There is no piece called ${t}.`};if(!l.reads.includes(e.kind))return{ok:!1,reason:`${l.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};Po(n,s);let a=s.toString(36)+Math.random().toString(36).slice(2,7),i={v:1,id:a,to:t,at:s,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?i.b64=yr(e.bytes):i.text=e.text??"";try{n.setItem(dn+a,JSON.stringify(i))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let b=r?new URL(`../${l.slug}/#handoff=${a}`,r).href:`../${l.slug}/#handoff=${a}`;return{ok:!0,id:a,url:b}}function wr(t,e,{saveFile:n,library:s=null,open:r=a=>globalThis.open?.(a,"_blank"),shell:l=pn()}={}){let a=kt[t];if(!a)return{ok:!1,text:`There is no piece called ${t}.`};if(l&&s)return Bo(t,e,s);if(l)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${a.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${a.name}.`};let i=No(t,e);return i.ok?(!r(i.url)&&globalThis.location&&(globalThis.location.href=i.url),{ok:!0,id:i.id,url:i.url,text:`Opened a copy of ${e.name} in ${a.name} \xB7 the original stays here`}):{ok:!1,text:i.reason}}function kr(t,{store:e=fn(),loc:n=globalThis.location,history:s=globalThis.history}={}){let r=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!r||!e)return null;let l=dn+r[1],a=null;try{a=JSON.parse(e.getItem(l))}catch{a=null}e.removeItem(l);try{s?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}return!a||a.to!==t?null:Do(a)}function Do(t){let e=t.b64!=null?Lo(t.b64):new TextEncoder().encode(t.text??""),n={name:t.filename,type:t.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:t.from,fromName:kt[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:n}}function Oo(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function jo(t,e,{now:n=new Date,id:s=Oo()}={}){let r={to:t,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?r.b64=yr(e.bytes):r.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:s,kind:Fo[e.kind]??"clip",format:Eo,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:t,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${kt[t]?.name??t}`],payload:r}}function Ro(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function Bo(t,e,n,s={}){let r=kt[t];if(!r)return{ok:!1,text:`There is no piece called ${t}.`};if(!r.reads.includes(e.kind))return{ok:!1,text:`${r.name} can't read ${e.kind} yet.`};let l=jo(t,e,s),a=Ro(l),i;try{i=await n.save(a,JSON.stringify(l,null,1))}catch(b){i={ok:!1,error:b.message}}return i?.ok?{ok:!0,kept:!0,id:l.id,file:a,text:`Kept ${e.name} in the library for ${r.name} \xB7 ${r.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${i?.error??"no answer"}`}}var qo=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"}}),_o={play:"Play",study:"Study"},Wo=`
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
`;function H(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.textContent=n),s}function Ho(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=nr+`
`+Wo,t.head.appendChild(e)}function Mr(t={}){let e=globalThis.document,n={...qo[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...Vo(t,["name","kind","side"])},s=t.shell??pn();Ho(e);try{vr()}catch{}let r=H("div","mtf es-app");r.dataset.app=t.app,r.dataset.side=n.side,r.dataset.context=s?"shell":"site";let l=H("header","mtf-head es-shellbar"),a=H("div","brand"),i=H("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=rr[n.icon]??"";let b=H("div"),c=H("h1","nm",n.name);c.style.margin="0",b.append(c,H("div","k",[n.kind,_o[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,b);let p=H("div","mtf-current");p.setAttribute("aria-label","Now open");let h=H("span","mtf-cur-label"),g=H("span","mtf-dot");g.hidden=!0,g.title="Changed since you chose it",g.setAttribute("role","img"),g.setAttribute("aria-label","changed");let x=H("span","mtf-cur-detail");p.append(h,g,x);let d=H("div","mtf-slot"),u=H("div","mtf-cont");u.hidden=!0;let f=H("button","es-btn","Continue with\u2026");f.type="button",f.setAttribute("aria-haspopup","true"),f.setAttribute("aria-expanded","false");let M=H("div","mtf-menu");M.hidden=!0,M.setAttribute("role","group"),M.setAttribute("aria-label","Continue with another piece");let S=`mtf-menu-${t.app}`;M.id=S,f.setAttribute("aria-controls",S),u.append(f,M);let k=H("div","mtf-cluster");l.append(a,p,d,u,k);let z=H("div","mtf-status");z.setAttribute("role","group"),z.setAttribute("aria-label","Where sound and time come from");let v=H("main","mtf-body");v.id="mtf-body";let w=H("footer","mtf-foot"),F=H("p","mtf-msg");F.setAttribute("role","status"),F.setAttribute("aria-live","polite"),F.dataset.idle=t.idle??"";let B=H("div","mtf-actions");if(w.append(F,B),r.append(l,z,v,w),t.content)v.append(t.content);else for(let T of[...e.body.childNodes])T.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(T.tagName)||v.append(T);e.body.prepend(r);for(let T of v.querySelectorAll("h1"))T.closest(".mtf-keep-h1")||(T.setAttribute("role","heading"),T.setAttribute("aria-level","2"));let L=null;try{L=xr(k,{midi:t.midi??null,library:t.library??null,densityTarget:r})}catch{}let G=[],q=T=>{M.hidden=!0,f.setAttribute("aria-expanded","false"),T&&f.focus()};f.addEventListener("click",()=>{if(!M.hidden)return q(!1);O(),M.hidden=!1,f.setAttribute("aria-expanded","true"),M.querySelector("button:not(:disabled)")?.focus()}),M.addEventListener("keydown",T=>{let j=[...M.querySelectorAll("button:not(:disabled)")],W=j.indexOf(e.activeElement);T.key==="Escape"?(T.preventDefault(),q(!0)):T.key==="ArrowDown"?(T.preventDefault(),j[(W+1)%j.length]?.focus()):T.key==="ArrowUp"&&(T.preventDefault(),j[(W-1+j.length)%j.length]?.focus())}),e.addEventListener("mousedown",T=>{!M.hidden&&!u.contains(T.target)&&q(!1)},!0);function O(){M.replaceChildren();for(let T of G){let j=typeof T.unavailable=="function"?T.unavailable():T.unavailable,W=H("button","es-btn");W.type="button";let Y=s&&T.shellLabel?T.shellLabel:T.label;W.append(H("span",null,Y));let _=j||(s?T.shellNote??T.note:T.note);_&&W.append(H("small",null,_)),W.disabled=!!j,W.addEventListener("click",async()=>{q(!0);try{let J=await T.run();J?.text&&P.confirm(J.text)}catch(J){P.say(J?.message||String(J))}}),M.append(W)}}let A=-60,$=null,N=T=>T<=A?"silent":`${T<-.5?"\u2212":""}${Math.abs(Math.round(T))} dB`;function D(){if(!$)return;let T=z.querySelector(".it[data-key=input]");T?T.after($):z.prepend($)}let P={root:r,head:l,slot:d,body:v,status:z,foot:w,shell:s,cluster:L,setCurrent({label:T="",detail:j="",changed:W=!1}={}){h.textContent=T,x.textContent=j,g.hidden=!W},setStatus(T={}){z.replaceChildren();for(let[j,W]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let Y=T[j];if(Y==null||Y==="")continue;let _=typeof Y=="string"?{text:Y}:Y,J=H(_.open?"button":"span","it");if(_.open&&(J.type="button",J.addEventListener("click",_.open)),_.on!=null){let ue=H("span","led"+(_.on?" on":""));ue.setAttribute("aria-hidden","true"),J.append(ue)}(W||_.word)&&J.append(H("b",null,_.word??W)),J.append(H("span",null,_.text)),J.dataset.key=j,z.append(J)}D()},setLevel(T){if(T==null){$?.remove(),$=null;return}if(!$){$=H("span","it mtf-level"),$.setAttribute("role","meter"),$.setAttribute("aria-label","Input level"),$.setAttribute("aria-valuemin",String(A)),$.setAttribute("aria-valuemax","0");let ue=H("span","bar");ue.setAttribute("aria-hidden","true"),ue.append(H("span","rms"),H("span","pk")),$.append(H("b",null,"Level"),ue,H("span","v")),D()}let j=Number.isFinite(T.peak)?Math.min(0,T.peak):A,W=Number.isFinite(T.rms)?Math.min(j,T.rms):j,Y=ue=>`${Math.max(0,ue-A)/-A*100}%`;$.querySelector(".rms").style.width=Y(W),$.querySelector(".pk").style.left=Y(j);let _=j>-.1;$.classList.toggle("clip",_);let J=_?"0 dB, clip":N(j);$.querySelector(".v").textContent=J,$.setAttribute("aria-valuenow",String(Math.max(A,Math.round(j)))),$.setAttribute("aria-valuetext",j<=A?"silent":`peak ${J}`)},setContinue(T=[]){G=T,u.hidden=!T.length,M.hidden||O()},say(T){B.replaceChildren(),F.textContent="",F.textContent=T??""},confirm(T,j=[]){P.say(T);for(let W of j){let Y=H("button","es-btn es-small",W.label);Y.type="button",Y.addEventListener("click",()=>{W.run(),W.once!==!1&&Y.remove()}),B.append(Y)}},arrival(T,j=[]){v.querySelector(".mtf-arrival")?.remove();let W=H("div","mtf-arrival");W.setAttribute("role","region"),W.setAttribute("aria-label","What arrived"),W.append(H("p",null,T));for(let _ of j){let J=H("button","es-btn es-small",_.label);J.type="button",J.addEventListener("click",()=>{_.run?.(),_.close!==!1&&W.remove()}),W.append(J)}let Y=H("button","es-btn es-small","Close");return Y.type="button",Y.addEventListener("click",()=>W.remove()),W.append(Y),v.prepend(W),W}};return P}function Vo(t,e){let n={};for(let s of e)t[s]!=null&&(n[s]=t[s]);return n}var hn=.02,Ar=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],oe=t=>{let e=Math.round(t),n=Math.round((t-e)*100);return`${Ar[(e%12+12)%12]}${Math.floor(e/12)-1}${n?n>0?` +${n}\xA2`:` \u2212${-n}\xA2`:""}`},zr=t=>440*2**((t-69)/12),Uo={c:0,d:2,e:4,f:5,g:7,a:9,b:11};function Nt(t){let e=String(t??"").trim().replace(/−/g,"-").replace(/,/g,".");if(!e)return null;let n=null,s=/^(\d+(?:\.\d+)?)\s*(?:hz)?$/i.exec(e);if(s)n=Number(s[1]);else{let r=/^([a-g])\s*([#♯b♭]?)\s*(-?\d)\s*(?:([+-])\s*(\d+(?:\.\d+)?)\s*(?:¢|c|cents?)?)?$/i.exec(e);if(!r)return null;let l=r[2]==="#"||r[2]==="\u266F"?1:r[2]==="b"||r[2]==="\u266D"?-1:0,a=r[4]?(r[4]==="-"?-1:1)*Number(r[5]):0,i=12*(Number(r[3])+1)+Uo[r[1].toLowerCase()]+l+a/100;n=zr(i)}return n>=20&&n<=5e3?{hz:n,midi:K(n)}:null}function Cr(t,e,n=1/0){return!Number.isFinite(t)||!Number.isFinite(e)?{ok:!1,message:"Type a start and an end, in seconds."}:(t<0&&(t=0),e>n&&(e=n),t>=e?{ok:!1,message:"The start must come before the end."}:e-t<hn-1e-9?{ok:!1,message:`A passage needs at least 20 ms (0.02 s): anything shorter is taken as a stray tap, and holds too few cycles to hear a pitch in. This one lasts ${Math.round((e-t)*1e3)} ms.`}:{ok:!0,t0:t,t1:e})}function Dt(t){if(!t)return[];let e=t.hop/t.sampleRate;return Ze(t).map((n,s)=>{let r=[];for(let b=n.start;b<n.end;b++)r.push(K(t.hz[b]));r.sort((b,c)=>b-c);let l=r[Math.floor(r.length*.02)],a=r[Math.min(r.length-1,Math.floor(r.length*.98))],i=n.t1+e;return{n:s+1,t0:n.t0,t1:i,dur:i-n.t0,low:l,high:a}})}function un(t){let e=Math.round(t.low)===Math.round(t.high)?`around ${oe(Math.round(t.low))}`:`from ${oe(Math.round(t.low))} to ${oe(Math.round(t.high))}`;return`Phrase ${t.n}, ${t.t0.toFixed(2)} to ${t.t1.toFixed(2)} s, ${t.dur.toFixed(2)} s, ${e}`}var _e=(t,e)=>Math.max(0,Math.min(t.t.length-1,Math.round(e*t.sampleRate/t.hop))),Ot=t=>(Math.round(t)%12+12)%12,Go=t=>Ar[Ot(t)];function $r(t,{minShare:e=.03}={}){let n=new Array(12).fill(0),s=0;for(let a of t?.hz??[])a>0&&(n[Ot(K(a))]++,s++);if(!s)return[];let r=n.indexOf(Math.max(...n)),l=[];for(let a=0;a<12;a++){let i=(r+a)%12;n[i]/s>=e&&l.push(i)}return l}var Ko={c:0,d:2,e:4,f:5,g:7,a:9,b:11};function Tr(t){let e=String(t??"").trim().split(/[\s,;]+/).filter(Boolean);if(!e.length)return null;let n=[];for(let s of e){let r=/^([a-g])([#♯b♭]?)$/i.exec(s);if(!r)return null;let l=Ot(Ko[r[1].toLowerCase()]+(r[2]==="#"||r[2]==="\u266F"?1:r[2]?-1:0));n.includes(l)||n.push(l)}return n}var ot=t=>t.map(Go).join(" ");function Er(t,e){if(!e?.length)return null;let n=null;for(let s=Math.floor(t)-6;s<=Math.ceil(t)+6;s++)e.includes(Ot(s))&&(n==null||Math.abs(t-s)<Math.abs(t-n))&&(n=s);return n}var Sr=t=>t===0?"exactly":t>0?`+${t} cents`:`\u2212${-t} cents`;function gn(t,e,n={kind:"grid"},s=null){let r=_e(t,e),l=t.hz[r],a=`${e.toFixed(3)} s`;if(!(l>0))return`${a} \xB7 silent`;let i=K(l),b="";if(n.kind==="grid"){let h=Math.round(i);b=` \xB7 ${oe(h)} ${Sr(Math.round((i-h)*100))}`}else if(n.kind==="set"&&n.pcs?.length){let h=Er(i,n.pcs);b=` \xB7 ${oe(h)} ${Sr(Math.round((i-h)*100))}, nearest in the set`}else n.kind==="drone"&&Number.isFinite(n.midi)&&(b=` \xB7 ${(Math.round((i-n.midi)*100)%1200+1200)%1200} cents above the drone's ${oe(Math.round(n.midi)).replace(/-?\d+$/,"")}`);let c=s?s(t.t[r]):0,p=c>0?` (true pitch ${c.toFixed(2)} Hz, ${oe(K(c))})`:"";return`${a} \xB7 ${l.toFixed(2)} Hz${b}${p}`}function Fr(t,e,n){let s=_e(t,e),r=Math.max(s+1,Math.min(t.t.length,_e(t,n)+1)),l=t.t[s];return{...t,t:Float64Array.from(t.t.subarray(s,r),a=>a-l),hz:t.hz.slice(s,r),prob:t.prob.slice(s,r),db:t.db.slice(s,r),offset:l}}function Ir(t,e=10){let n=0,s=0;for(let r of t.hz)if(r>0){n++;let l=K(r);Math.abs(l-Math.round(l))*100<e&&s++}return n?s/n:null}function Lr(t,e,n=10){if(!e?.length)return null;let s=0,r=0;for(let l of t.hz)if(l>0){s++;let a=K(l);Math.abs(a-Er(a,e))*100<n&&r++}return s?r/s:null}function jt(t,e=!1){let n=Math.max(.001,(Number(t)||0)/100),s=10**Math.floor(Math.log10(n)),r=n/s,l=(r<1.5?1:r<3.5?2:r<7.5?5:10)*s;return Number((Math.max(.001,l)*(e?10:1)).toPrecision(6))}var mn=t=>t<1?`${Math.round(t*1e3)} ms`:`${+t.toFixed(2)} s`,We=(t,e)=>`${t.toFixed(2)}\u2013${e.toFixed(2)} s (${(e-t).toFixed(2)} s)`;function Fe(t){let e=t.silent?"nothing sounds":t.sound?"something sounds":t.octave?`an octave ${t.octave<0?"lower":"higher"}`:t.midi!=null?`at ${oe(t.midi)} (${zr(t.midi).toFixed(1)} Hz)`:"changed";return`${t.t0.toFixed(2)}\u2013${t.t1.toFixed(2)} s: ${e}`}var He=.3,Pr=["sound","trace","both"];function Nr(t){let e=o=>document.getElementById(o),n=t.frame??Mr({app:"trace",idle:"Open a recording or pick a test line to begin."}),s=!!n.shell;n.slot.append(e("source"));let r=null,l="",a=null,i=null,b=null,c={t0:0,t1:1},p=0,h=null,g=null,x=[],d=[],u=null,f=null,M=!1,S="both",k="whole",z=!1,v="after";try{let o=globalThis.localStorage?.getItem("trace.hear");Pr.includes(o)&&(S=o)}catch{}let w={kind:"set",midi:null,pcs:[],auto:!0},F=null,B=[],L={start:0,from:0,len:0,loop:!1,offset:0,on:!1},G=null,q="none",O=0,A=!1,$=null;try{$=JSON.parse(globalThis.localStorage?.getItem("trace.profile")??"null")}catch{$=null}let N=o=>{e("cursorSay").textContent="",e("cursorSay").textContent=o},D=o=>{e("status").textContent=o,e("emptyStatus").textContent=e("result").hidden?o:""},P=()=>r?r.x.length/r.sampleRate:a?a.t[a.t.length-1]+a.hop/a.sampleRate:1,T=()=>{let o=Number(e("fmin").value)||void 0,m=Number(e("fmax").value)||void 0,C={preset:e("preset").value,fMin:o,fMax:m};return e("useProfile").checked&&$&&(C.profile=$,delete C.fMin,delete C.fMax),C};function j(){if(s){let o=A?{text:"The track \xB7 recording",on:!0}:q==="file"?{text:`Audio file \xB7 ${r?.name??""}`}:q==="track"||O>0?{text:`The track \xB7 ${(r&&q==="track"?P():O).toFixed(1)} s recorded`}:q==="demo"?{text:`Test line \xB7 ${l}`}:{text:"The track \xB7 press Record the track"};n.setStatus({input:o,output:"Passes audio through",clock:"Host"})}else n.setStatus({input:q==="file"?`Audio file \xB7 ${r?.name??""}`:q==="demo"?`Test line \xB7 ${l}`:q==="kept"?`Kept curve \xB7 ${l}`:"No recording yet",output:"This browser"})}function W(){if(!a){n.setCurrent({label:"",detail:""});return}let o=Dt(a).length;n.setCurrent({label:l,detail:`${P().toFixed(1)} s \xB7 ${o} phrase${o===1?"":"s"}${x.length?` \xB7 ${x.length} correction${x.length===1?"":"s"}`:""}`,changed:x.length>0})}let Y=o=>{let m=Re[o];e("fmin").value=m.fMin,e("fmax").value=m.fMax};Y("any");function _(){let o=e("preset"),m=o.options[o.selectedIndex]?.textContent.replace(/ \(.*\)$/,"")??"",C=e("useProfile").checked&&$;e("settingsSum").textContent=C?`${m}, learned settings \u201C${$.name}\u201D`:`${m}, ${e("fmin").value} to ${e("fmax").value} Hz`,e("profileName").textContent=C?$.name:"the defaults",e("profileName2").textContent=$?.name??"none yet"}e("preset").onchange=()=>{Y(e("preset").value),_(),r&&Ge()},e("fmin").onchange=e("fmax").onchange=_;let J=tr();for(let o of J){let m=document.createElement("option");m.value=o.id,m.textContent=o.label,e("demo").append(m)}e("demo").onchange=()=>{let o=J.find(C=>C.id===e("demo").value);if(!o)return;let m=er(o.ph,o.timbre,o.opts);e("preset").value=o.preset,Y(o.preset),Ue({x:m.x,sampleRate:m.sampleRate,name:`${o.id}.wav`},m.truth,`${o.label.replace(/ \(.*\)$/,"")} test line`,"demo")};async function ue(o){F??=new AudioContext;let m=await F.decodeAudioData(await o.arrayBuffer()),C=new Float32Array(m.length);for(let E=0;E<m.numberOfChannels;E++){let y=m.getChannelData(E);for(let R=0;R<C.length;R++)C[R]+=y[R]/m.numberOfChannels}return{x:C,sampleRate:m.sampleRate,name:o.name||"recording"}}async function Ve(o){D(`Opening ${o.name}\u2026`);try{let m=await ue(o);e("demo").value="",Ue(m,null,m.name.replace(/\.[^.]+$/,""),"file")}catch(m){D(`Couldn't open ${o.name}: ${m.message}`)}}e("files").onchange=()=>{e("files").files[0]&&Ve(e("files").files[0])},t.openFiles&&(e("filesLabel").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>t.openFiles(Ve));let st=n.body;st.addEventListener("dragover",o=>{o.preventDefault(),(e("result").hidden?e("empty"):e("view")).classList.add("over")}),st.addEventListener("dragleave",()=>{e("empty").classList.remove("over"),e("view").classList.remove("over")}),st.addEventListener("drop",o=>{o.preventDefault(),e("empty").classList.remove("over"),e("view").classList.remove("over"),o.dataTransfer?.files?.[0]&&Ve(o.dataTransfer.files[0])}),t.capture&&(e("captureBox").hidden=!1,e("captureNote").hidden=!1,e("capture").onclick=async()=>{if(A=!A,e("capture").setAttribute("aria-pressed",String(A)),e("capture").textContent=A?"Stop and trace":"Record the track",j(),A){t.capture.start(),n.say("Recording the track\u2026 play it in the host, then press Stop and trace.");return}let o=await t.capture.stop();if(!o||!o.channels?.length||!o.channels[0].length){n.say("Nothing reached the plug-in while it recorded."),j();return}let m=o.channels[0].length,C=new Float32Array(m);for(let E of o.channels)for(let y=0;y<m;y++)C[y]+=E[y]/o.channels.length;O=m/o.sampleRate,Ue({x:C,sampleRate:o.sampleRate,name:"track.wav"},null,"The track","track")});function Ue(o,m,C,E){De(),r=o,i=m,l=C??o.name,q=E??"file",x=[],d=[],b=null,h=null,g=null,f=null,u=null,p=0,w={...w,auto:!0},e("selStart").value="",e("selEnd").value="",e("selMsg").textContent="",e("compareRow").hidden=!0,e("previewNote").textContent="",Ae("fixKind","fix",""),e("pitchRow").hidden=!0,Le("whole"),e("retrace").disabled=!1,j(),Ge({fresh:!0})}e("retrace").onclick=()=>{b=null,Ge()};function Ge({fresh:o=!1}={}){if(!r)return;let m=r.x.length/r.sampleRate;M=!0,ae(),D(`Tracing ${l} (${m.toFixed(1)} s)\u2026`),setTimeout(()=>{let C=performance.now(),E=T();(!x.length||!b)&&(b=je(r.x,r.sampleRate,E)),a=x.length?je(r.x,r.sampleRate,{...E,hints:x}):b,M=!1,o&&(c={t0:0,t1:Math.max(.5,m)}),Mt(),D(`Traced ${l}: ${m.toFixed(1)} s in ${((performance.now()-C)/1e3).toFixed(1)} s.`),Se()},30)}function Mt(){e("empty").hidden=!0,e("result").hidden=!1,e("legend").textContent=i?"Solid thin line: the trace. Wide dashed line: the test line's true pitch. Shaded with edges: the passage; hatched: corrections applied; the vertical line with a notch is the cursor.":"Solid line: the trace. Shaded with edges: the passage; hatched: corrections applied; the vertical line with a notch is the cursor.",it(),Bt(),Ye(),W(),j(),_(),ae(),Te(),Q(),we()}function Se(){a&&t.remember?.({name:r?.name??l??"kept take",preset:e("preset").value,hear:S,curve:gt(a,{source:r?.name}),profile:$})}function at(o,m="kept take"){De(),a=qn(o),i=null,r=null,b=null,x=[],d=[],h=null,f=null,p=0,w={...w,auto:!0},l=m,q="kept",c={t0:0,t1:Math.max(.5,P())},Le("whole"),Mt(),D(`Showing ${m}, kept with the project. Bring the recording again to hear it or correct it.`)}function it(){Dr();let o=jn(a),m=On(a),C=Dt(a),E=[];if(!o)E.push("<p>Nothing pitched was found. Open <b>Settings</b> below to choose another <b>What is it?</b> or widen the range.</p>"),e("found").textContent="Nothing pitched found.";else{let y=`from ${oe(Math.round(o.low))} to ${oe(Math.round(o.high))}`;if(e("found").textContent=`${C.length} phrase${C.length===1?"":"s"} \xB7 ${y}.`,E.push(`<p><b>${C.length} phrase${C.length===1?"":"s"}</b>, ${y}, centred on ${oe(o.middle)}.</p>`),m?E.push(`<p><b>Vibrato</b>, clearest from ${m.t0.toFixed(1)} to ${m.t1.toFixed(1)} s: ${m.rate.toFixed(1)} times a second, about \xB1${m.depth.toFixed(0)} cents.</p>`):E.push("<p>No steady vibrato anywhere.</p>"),w.kind==="set"&&w.pcs.length){let R=Lr(a,w.pcs);E.push(`<p>Against the set's pitch classes, <b>${ot(w.pcs)}</b>${w.auto?" (the ones this line dwells on)":""}: <b>${Math.round(R*100)}%</b> of the time it sits within 10 cents of one of them, in equal temperament; the rest is movement between them, or another tuning. A reference, not a score.</p>`)}else if(w.kind==="grid"){let R=Ir(a);E.push(`<p>Against the semitone grid: <b>${Math.round(R*100)}%</b> of the time it sits within 10 cents of an equal-tempered note; the rest is movement between notes, or another tuning. A reference, not a score.</p>`)}else w.kind==="drone"&&E.push(`<p>Read against a drone on ${Number.isFinite(w.midi)?oe(Math.round(w.midi)):"(type a note)"}: the dashed lines mark the drone in each octave, and the cursor reads cents above it.</p>`)}e("words").innerHTML=E.join("")}function Dr(){w.auto&&a&&(w.pcs=$r(a)),(w.auto||document.activeElement!==e("pcSet"))&&(e("pcSet").value=ot(w.pcs))}let Rt=()=>{a&&(it(),Q(),we())};e("reference").onchange=()=>{let o=e("reference").value;e("droneBox").hidden=o!=="drone",e("setBox").hidden=o!=="set",w={...w,kind:o,midi:Nt(e("drone").value)?.midi??null},Rt()},e("pcSet").onchange=()=>{let o=Tr(e("pcSet").value);if(!o){e("pcSet").value=ot(w.pcs),n.say("Type the set as note names, apart or with commas: D E F\u266F A B, or c eb g.");return}w={...w,pcs:o,auto:!1},Rt(),n.say(`The reference is now the set ${ot(o)}.`)},e("pcSet").addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),e("pcSet").onchange())}),e("setFromLine").onclick=()=>{w={...w,auto:!0},Rt(),n.say(a?`The reference is the set this line dwells on: ${ot(w.pcs)}.`:"The set will come from the line once one is traced.")},e("drone").onchange=()=>{w.midi=Nt(e("drone").value)?.midi??null,a&&(it(),Q(),we())};let ve=[],ye=-1;function Bt(){ve=Dt(a);let o=e("phrases");o.replaceChildren();for(let m of ve){let C=document.createElement("div");C.setAttribute("role","option"),C.id=`ph-${m.n}`,C.setAttribute("aria-label",un(m)),C.setAttribute("aria-selected","false");let E=oe(Math.round(m.low)),y=oe(Math.round(m.high));for(let[R,Z]of[["n",String(m.n)],["",`${m.t0.toFixed(2)} s`],["",`${m.t1.toFixed(2)} s`],["",`${m.dur.toFixed(2)} s`],["sp",E===y?`around ${E}`:`${E} to ${y}`]]){let le=document.createElement("span");R&&(le.className=R),le.textContent=Z,C.append(le)}C.addEventListener("click",()=>Ie(m.n-1)),C.addEventListener("dblclick",()=>{Ie(m.n-1),bn()}),o.append(C)}if(!ve.length){let m=document.createElement("p");m.className="note",m.textContent="No phrases: nothing pitched was found.",o.append(m)}ye=-1,o.removeAttribute("aria-activedescendant"),qt()}function qt(){for(let o of ve){let m=e(`ph-${o.n}`);if(!m)continue;let C=!!h&&Math.abs(h.t0-o.t0)<1e-6&&Math.abs(h.t1-o.t1)<1e-6;m.setAttribute("aria-selected",String(C)),m.classList.toggle("cur",o.n-1===ye)}}function Ie(o){if(!ve.length)return;ye=Math.max(0,Math.min(ve.length-1,o));let m=ve[ye];e("phrases").setAttribute("aria-activedescendant",`ph-${m.n}`),e(`ph-${m.n}`)?.scrollIntoView?.({block:"nearest"}),p=m.t0,St(m.t0,m.t1,{quiet:!0}),N(un(m))}function bn(){let o=ve[ye];o&&ct({which:S,from:o.t0,to:o.t1,loop:z})}e("phrases").addEventListener("keydown",o=>{if(o.key==="ArrowDown")Ie(ye+1);else if(o.key==="ArrowUp")Ie(ye<0?0:ye-1);else if(o.key==="Home")Ie(0);else if(o.key==="End")Ie(ve.length-1);else if(o.key==="Enter"||o.key===" ")ye<0&&Ie(0),bn();else return;o.preventDefault()}),e("reviewPhrases").onclick=()=>{e("phraseSection").scrollIntoView?.({block:"start"}),e("phrases").focus()};function St(o,m,{quiet:C=!1}={}){let E=Cr(o,m,P());if(!E.ok)return e("selMsg").textContent=E.message,!1;if(e("selMsg").textContent="",f&&$e({quiet:!0}),h={t0:E.t0,t1:E.t1},g=null,e("selStart").value=h.t0.toFixed(3),e("selEnd").value=h.t1.toFixed(3),Le("selection"),h.t0<c.t0||h.t1>c.t1){let y=Math.min(P(),Math.max(c.t1-c.t0,(h.t1-h.t0)*1.2)),R=Math.max(0,Math.min(P()-y,(h.t0+h.t1)/2-y/2));c={t0:R,t1:R+y}}return qt(),Ye(),ae(),Te(),Q(),C||N(`Passage ${We(h.t0,h.t1)}`),!0}function Or(){f&&$e({quiet:!0}),h=null,g=null,e("selStart").value="",e("selEnd").value="",e("selMsg").textContent="",Le("whole"),qt(),Ye(),ae(),Te(),Q(),N("No passage: playback and export use the whole line.")}let At=()=>{let o=e("selStart").value,m=e("selEnd").value;if(o===""||m===""){e("selMsg").textContent="";return}St(Number(o),Number(m))};e("selStart").onchange=At,e("selEnd").onchange=At;for(let o of["selStart","selEnd"])e(o).addEventListener("keydown",m=>{m.key==="Enter"&&(m.preventDefault(),At())});e("startFromCursor").onclick=()=>zt("start"),e("endFromCursor").onclick=()=>zt("end");function zt(o){if(a){if(o==="start"){if(e("selStart").value=p.toFixed(3),e("selEnd").value===""||Number(e("selEnd").value)<=p){e("selEnd").value="",g=p,e("selMsg").textContent="",N(`Start at ${p.toFixed(3)} s. Now set the end.`),Q();return}}else if(e("selEnd").value=p.toFixed(3),e("selStart").value===""){e("selMsg").textContent="Set the start too.";return}At()}}e("selClear").onclick=Or;let _t=o=>e("markMode").setAttribute("aria-pressed",String(o));e("markMode").onclick=()=>_t(e("markMode").getAttribute("aria-pressed")!=="true");function Ae(o,m,C){for(let E of e(o).querySelectorAll("[role=radio]"))E.setAttribute("aria-checked",String(E.dataset[m]===C));xn(o)}function xn(o){let m=[...e(o).querySelectorAll("[role=radio]")],C=m.find(E=>E.getAttribute("aria-checked")==="true")??m[0];for(let E of m)E.tabIndex=E===C?0:-1}function Le(o){k=o==="selection"&&h?"selection":"whole",Ae("span","span",k),yn()}let vn=()=>k==="selection"&&h?[h.t0,h.t1]:[0,P()];function yn(){let[o,m]=vn();e("rangeText").textContent=a||r?`${k==="selection"?"Selection":"Whole line"} \xB7 ${We(o,m)}`:"",e("outScope").textContent=k==="selection"?`(the selection, ${We(o,m)})`:"(the whole line)"}function Wt(o,{keep:m=!0}={}){if(Pr.includes(o)&&(S=o,Ae("what","what",S),!!m)){try{globalThis.localStorage?.setItem("trace.hear",o)}catch{}Se()}}Ae("what","what",S);for(let o of e("what").querySelectorAll("[role=radio]"))o.onclick=()=>Wt(o.dataset.what);for(let o of e("span").querySelectorAll("[role=radio]"))o.onclick=()=>{if(o.dataset.span==="selection"&&!h){n.say("Choose a passage first: a phrase, a start and end, or two taps on the curve.");return}Le(o.dataset.span),Te()};for(let o of["what","span","compare","fixKind"])e(o).addEventListener("keydown",m=>{let C=[...e(o).querySelectorAll("[role=radio]:not(:disabled)")],E=C.indexOf(document.activeElement);if(E<0)return;let y=m.key==="ArrowRight"||m.key==="ArrowDown"?1:m.key==="ArrowLeft"||m.key==="ArrowUp"?-1:0;if(!y)return;m.preventDefault();let R=C[(E+y+C.length)%C.length];R.focus(),R.click()}),xn(o);e("loop").onclick=()=>{z=!z,e("loop").setAttribute("aria-pressed",String(z))},e("play").onclick=()=>{let[o,m]=vn();ct({which:S,from:o,to:m,loop:z})},e("stop").onclick=()=>{De(),n.say("Stopped.")},e("hearBoth").onclick=()=>{Wt("both"),Le("whole"),Te(),ct({which:"both",from:0,to:P(),loop:!1})};let ee=e("curve"),jr=()=>getComputedStyle(n.root).getPropertyValue("--es-accent").trim()||getComputedStyle(document.body).color,Ht=null;function Q(o=null){if(!a)return;Rr();let m=window.devicePixelRatio||1,C=ee.clientWidth,E=ee.clientHeight;if(!C||!E)return;let y=ee.getContext?.("2d");if(!y)return;ee.width=Math.round(C*m),ee.height=Math.round(E*m),y.setTransform(m,0,0,m,0,0),y.clearRect(0,0,C,E);let R=getComputedStyle(document.body).color,Z=jr(),le=[];for(let I=0;I<a.t.length;I++)a.t[I]>=c.t0&&a.t[I]<=c.t1&&le.push(I);let fe=le.filter(I=>a.hz[I]>0).map(I=>K(a.hz[I])).sort((I,se)=>I-se),ie=57,te=69;if(fe.length&&(ie=Math.floor(fe[Math.floor(fe.length*.01)])-1,te=Math.ceil(fe[Math.floor(fe.length*.99)])+1),te-ie<6){let I=(te+ie)/2;ie=Math.floor(I-3),te=Math.ceil(I+3)}let de=56,X=8,ne=22,U=I=>de+(I-c.t0)/(c.t1-c.t0)*(C-de-8),re=I=>X+(te-I)/(te-ie)*(E-X-ne);Ht={left:de,right:8};let Oe=I=>y.setLineDash?.(I);y.font="12px system-ui, sans-serif",y.textBaseline="middle";let Kr=(E-X-ne)/(te-ie),$n=1/0;for(let I=ie;I<=te;I++){let se=(I%12+12)%12===0;if(Oe([]),w.kind==="set"&&w.pcs.length){let ke=(I%12+12)%12;if(!w.pcs.includes(ke))continue;let he=ke===w.pcs[0];y.strokeStyle=R,y.globalAlpha=he?.32:.16,y.lineWidth=1,y.beginPath(),y.moveTo(de,re(I)),y.lineTo(C-8,re(I)),y.stroke(),$n-re(I)>=13&&(y.globalAlpha=he?.9:.65,y.fillStyle=R,y.fillText(oe(I),4,re(I)),$n=re(I))}else w.kind==="grid"?(y.strokeStyle=R,y.globalAlpha=se?.28:.1,y.lineWidth=1,y.beginPath(),y.moveTo(de,re(I)),y.lineTo(C-8,re(I)),y.stroke(),(se||Kr>=13)&&(y.globalAlpha=se?.85:.55,y.fillStyle=R,y.fillText(oe(I),4,re(I)))):se&&(y.strokeStyle=R,y.globalAlpha=.14,y.lineWidth=1,y.beginPath(),y.moveTo(de,re(I)),y.lineTo(C-8,re(I)),y.stroke(),y.globalAlpha=.8,y.fillStyle=R,y.fillText(`${Math.round(440*2**((I-69)/12))} Hz`,4,re(I)))}if(w.kind==="drone"&&Number.isFinite(w.midi)){y.strokeStyle=R,y.lineWidth=1.2,Oe([6,4]);for(let I=w.midi-12*Math.ceil((w.midi-ie)/12);I<=te;I+=12)I<ie||(y.globalAlpha=.6,y.beginPath(),y.moveTo(de,re(I)),y.lineTo(C-8,re(I)),y.stroke(),y.globalAlpha=.9,y.fillStyle=R,y.fillText(`drone ${oe(Math.round(I))}`,de+4,re(I)-8));Oe([])}y.globalAlpha=.4,y.strokeStyle=Z,y.lineWidth=1;for(let I of x){let se=U(I.t0),ke=U(I.t1),he=E-X-ne;y.save(),y.beginPath(),y.rect(se,X,ke-se,he),y.clip();for(let ge=se-he;ge<ke;ge+=7)y.beginPath(),y.moveTo(ge,E-ne),y.lineTo(ge+he,X),y.stroke();y.restore()}if(h){y.globalAlpha=.16,y.fillStyle=Z,y.fillRect(U(h.t0),X,U(h.t1)-U(h.t0),E-X-ne),y.globalAlpha=1,y.strokeStyle=Z,y.lineWidth=2;for(let I of[h.t0,h.t1])y.beginPath(),y.moveTo(U(I),X),y.lineTo(U(I),E-ne),y.stroke()}g!=null&&(y.globalAlpha=1,y.strokeStyle=Z,y.lineWidth=2,Oe([4,3]),y.beginPath(),y.moveTo(U(g),X),y.lineTo(U(g),E-ne),y.stroke(),Oe([])),y.globalAlpha=.75,y.fillStyle=R,y.textBaseline="alphabetic";let Yr=c.t1-c.t0,Kt=[.05,.1,.25,.5,1,2,5,10,30,60].find(I=>Yr/I<=12)??120;for(let I=Math.ceil(c.t0/Kt)*Kt;I<=c.t1;I+=Kt)y.fillText(`${+I.toFixed(2)} s`,U(I)-10,E-6);y.globalAlpha=1;let Tn=(I,se,ke,he,ge)=>{y.strokeStyle=ke,y.lineWidth=he,y.lineJoin=y.lineCap="round",Oe(ge),y.beginPath();let Xe=!1,Je=null;for(let ht of le){let En=se(ht);if(En>0){let Yt=U(I.t[ht]),Xt=re(K(En));Je||(Je=[Yt,Xt]),Xe?y.lineTo(Yt,Xt):y.moveTo(Yt,Xt),Xe=!0}else Xe=!1}return y.stroke(),Oe([]),Je};if(i){y.globalAlpha=.6;let I=Tn(a,se=>i(a.t[se]),Z,6,[10,6]);y.globalAlpha=1,I&&(y.fillStyle=R,y.textBaseline="bottom",y.fillText("true pitch",Math.min(C-70,I[0]+4),I[1]-6))}if(Tn(a,I=>a.hz[I],R,1.6,[]),f){let I=f.curve,se=_e(a,Math.max(c.t0,f.hint.t0-He)),ke=_e(a,Math.min(c.t1,f.hint.t1+He));y.strokeStyle=Z,y.lineWidth=3,y.beginPath();let he=!1;for(let ge=se;ge<=ke;ge++){let Xe=I.hz[ge];if(Xe>0){let Je=U(I.t[ge]),ht=re(K(Xe));he?y.lineTo(Je,ht):y.moveTo(Je,ht),he=!0}else he=!1}y.stroke()}if(y.strokeStyle=R,y.lineWidth=1.5,y.beginPath(),y.moveTo(U(p),X),y.lineTo(U(p),E-ne),y.stroke(),y.fillStyle=R,y.beginPath(),y.moveTo(U(p)-5,X),y.lineTo(U(p)+5,X),y.lineTo(U(p),X+7),y.fill(),L.on&&F){let I=kn();y.strokeStyle=Z,y.lineWidth=2,y.beginPath(),y.moveTo(U(I),X),y.lineTo(U(I),E-ne),y.stroke()}o!=null&&(y.strokeStyle=R,y.globalAlpha=.4,y.lineWidth=1,y.beginPath(),y.moveTo(U(o),X),y.lineTo(U(o),E-ne),y.stroke(),y.globalAlpha=1)}function we(o=p){a&&(e("readout").textContent=`${o===p?"Cursor":"Pointer"} \xB7 ${gn(a,o,w,i)}`,ee.setAttribute("aria-valuemax",P().toFixed(3)),ee.setAttribute("aria-valuenow",p.toFixed(3)),ee.setAttribute("aria-valuetext",`${p.toFixed(2)} s`))}let ze=o=>{let m=ee.getBoundingClientRect(),C=Ht?.left??56,E=Ht?.right??8;return Math.max(0,Math.min(P(),c.t0+(o-m.left-C)/Math.max(1,m.width-C-E)*(c.t1-c.t0)))},Pe=(o,m)=>{m=Math.min(P(),Math.max(.05,m)),o=Math.max(0,Math.min(P()-m,o)),c={t0:o,t1:o+m},Q()},Ke=(o,m=(c.t0+c.t1)/2)=>{let C=Math.min(P(),Math.max(.05,(c.t1-c.t0)*o));Pe(m-(m-c.t0)*(C/(c.t1-c.t0)),C)},lt=o=>Pe(c.t0+o,c.t1-c.t0);e("zoomIn").onclick=()=>Ke(.5,p>=c.t0&&p<=c.t1?p:void 0),e("zoomOut").onclick=()=>Ke(2),e("panLeft").onclick=()=>lt(-(c.t1-c.t0)/4),e("panRight").onclick=()=>lt((c.t1-c.t0)/4),e("zoomAll").onclick=()=>Pe(0,P()),e("zoomSel").onclick=()=>{if(h){let o=Math.max(He,(h.t1-h.t0)*.25);Pe(h.t0-o,h.t1-h.t0+2*o)}},ee.onwheel=o=>{o.preventDefault(),Math.abs(o.deltaX)>Math.abs(o.deltaY)?lt(o.deltaX/ee.clientWidth*(c.t1-c.t0)):Ke(o.deltaY>0?1.2:1/1.2,ze(o.clientX))};function Rr(){let o=c.t1-c.t0;e("stepNow").textContent=`${mn(jt(o))} (Shift: ${mn(jt(o,!0))})`}function Vt(o){p=Math.max(0,Math.min(P(),Math.round(o*1e3)/1e3));let m=c.t1-c.t0;p<c.t0?Pe(p-m*.1,m):p>c.t1?Pe(p-m*.9,m):Q(),we()}let wn=()=>{a&&N(gn(a,p,w,i))};e("readCursor").onclick=wn;let ce=new Map,pe=null,Ne=null,Ce=null;ee.onpointerdown=o=>{try{ee.setPointerCapture?.(o.pointerId)}catch{}if(o.shiftKey||e("markMode").getAttribute("aria-pressed")==="true"){Ce=ze(o.clientX);return}if(ce.set(o.pointerId,o.clientX),pe={x:o.clientX,t0:c.t0,moved:!1},ce.size===2){let[m,C]=[...ce.values()];Ne={d:Math.abs(m-C),span:c.t1-c.t0,at:ze((m+C)/2)},pe=null}},ee.onpointermove=o=>{if(Ce!==null){let m=ze(o.clientX);g=null,h={t0:Math.min(Ce,m),t1:Math.max(Ce,m)},Q(m);return}if(ce.has(o.pointerId)&&ce.set(o.pointerId,o.clientX),Ne&&ce.size===2){let[m,C]=[...ce.values()],E=Math.max(10,Math.abs(m-C));Ke(Ne.span*Ne.d/E/(c.t1-c.t0),Ne.at);return}if(pe&&ce.size===1&&(Math.abs(o.clientX-pe.x)>5&&(pe.moved=!0),pe.moved)){let m=ee.getBoundingClientRect();Pe(pe.t0+(pe.x-o.clientX)/Math.max(1,m.width-64)*(c.t1-c.t0),c.t1-c.t0)}o.pointerType!=="touch"&&a&&(Q(ze(o.clientX)),we(ze(o.clientX)))},ee.onpointerup=o=>{if(Ce!==null){let C=Ce,E=ze(o.clientX);if(Ce=null,Math.abs(E-C)<hn){h=null,Le("whole"),e("selMsg").textContent="That mark was shorter than 20 ms, so it was taken as a stray tap. Drag further, or type a start and end.",Q(),ae();return}St(Math.min(C,E),Math.max(C,E));return}let m=!!pe&&!pe.moved&&ce.size===1;ce.delete(o.pointerId),ce.size<2&&(Ne=null),pe=null,m&&Br(ze(o.clientX))},ee.onpointercancel=o=>{ce.delete(o.pointerId),pe=null,Ne=null,Ce=null},ee.onpointerleave=()=>{!ce.size&&a&&(Q(),we())};function Br(o){if(!a)return;if(p=Math.round(o*1e3)/1e3,we(),g==null){g=p,e("selMsg").textContent="",N(`Start at ${p.toFixed(3)} s. Tap again for the end.`),Q();return}let m=g;g=null,St(Math.min(m,p),Math.max(m,p))||Q()}ee.onkeydown=o=>{if(!a)return;let m=c.t1-c.t0;if(o.key==="ArrowRight"||o.key==="ArrowLeft")Vt(p+(o.key==="ArrowRight"?1:-1)*jt(m,o.shiftKey));else if(o.key==="Home")Vt(0);else if(o.key==="End")Vt(P());else if(o.key==="PageDown")lt(m/2);else if(o.key==="PageUp")lt(-m/2);else if(o.key==="+"||o.key==="=")Ke(.5,p);else if(o.key==="-"||o.key==="_")Ke(2,p);else if(o.key==="Enter")wn();else if(o.key==="[")zt("start");else if(o.key==="]")zt("end");else return;o.preventDefault()},addEventListener("resize",()=>Q());let qr=()=>typeof globalThis.AudioContext=="function";function De(){for(let o of B)try{o.stop()}catch{}B=[],L.on=!1,Q()}function kn(){let o=Math.max(0,F.currentTime-L.start+L.offset);return L.from+(L.loop?o%L.len:Math.min(o,L.len))}function _r(o,m,C){let E=F.sampleRate,y=Math.max(1,Math.round((C-m)*E)),R=new Float32Array(y),Z=0,le=0,fe=-120;for(let te of o.db)fe=Math.max(fe,te);for(let te=0;te<y;te++){let de=m+te/E,X=Math.min(o.hz.length-1,Math.floor(de*o.sampleRate/o.hop)),ne=o.hz[X],U=ne>0?.25*10**((o.db[X]-fe)/40):0;le+=(U-le)*.002,ne>0&&(Z+=2*Math.PI*ne/E),R[te]=le*(Math.sin(Z)+.3*Math.sin(2*Z)+.12*Math.sin(3*Z))}let ie=F.createBuffer(1,y,E);return ie.copyToChannel(R,0),ie}async function Wr(o,m,C,E){let y=Be(o).filter(R=>R.end>m&&R.t<C).map(R=>({...R,t:Math.max(0,R.t-m),end:Math.min(C,R.end)-m,bend:R.bend.map(Z=>({t:Z.t-m,v:Z.v})),press:R.press.map(Z=>({t:Z.t-m,v:Z.v}))}));return Zn(y,{patch:et[E],sampleRate:F.sampleRate,length:C-m})}async function ct({which:o,from:m,to:C,loop:E=!1,offset:y=0,line:R=a}){if(G={which:o,from:m,to:C,loop:E},!a)return;if(!r&&o!=="trace"&&(o="trace"),!qr()){n.say("There is no audio output here.");return}F??=new AudioContext,F.resume?.(),De();let Z=e("voice").value,le=null;if((o==="trace"||o==="both")&&Z!=="tone")try{le=await Wr(R,m,C,Z)}catch(X){n.say(`Clair couldn't play here (${X.message}); playing a plain tone.`)}let fe=F.currentTime+.05,ie=C-m,te=(X,ne)=>{let U=F.createBufferSource();U.buffer=X,U.loop=E;let re=F.createGain();re.gain.value=ne,U.connect(re).connect(F.destination),U.start(fe,Math.min(y,Math.max(0,X.duration-.01))),B.push(U),U.onended=()=>{B[0]===U&&(L.on=!1,Q())}};if((o==="sound"||o==="both")&&r){let X=Math.floor(m*r.sampleRate),ne=Math.min(r.x.length,Math.ceil(C*r.sampleRate)),U=F.createBuffer(1,Math.max(1,ne-X),r.sampleRate);U.copyToChannel(r.x.subarray(X,ne),0),te(U,o==="both"?.6:1)}(o==="trace"||o==="both")&&te(le??_r(R,m,C),o==="both"?.8:1),L={start:fe,from:m,len:ie,loop:E,offset:y,on:!0};let de=()=>{if(L.on){if(!E&&F.currentTime-L.start+y>ie){L.on=!1,Q();return}Q(),requestAnimationFrame(de)}};requestAnimationFrame(de)}for(let o of e("fixKind").querySelectorAll("[role=radio]"))o.onclick=()=>{u=o.dataset.fix,Ae("fixKind","fix",u),e("pitchRow").hidden=u!=="pitch",u==="pitch"&&!e("fixPitch").value&&a&&Mn(),f&&$e({quiet:!0}),ae()};function Mn(){let o=a.hz[_e(a,p)];o>0&&(e("fixPitch").value=oe(K(o)).replace("\xA2",""))}e("pitchFromCursor").onclick=()=>{a&&(Mn(),f&&$e({quiet:!0}),ae())},e("fixPitch").oninput=()=>{f&&$e({quiet:!0}),ae()};function Ut(){if(!h||!u)return null;let o={t0:h.t0,t1:h.t1};if(u==="down")o.octave=-1;else if(u==="up")o.octave=1;else if(u==="silent")o.silent=!0;else if(u==="sound")o.sound=!0;else if(u==="pitch"){let m=Nt(e("fixPitch").value);if(!m)return null;o.midi=Number(m.midi.toFixed(2))}return o}let Hr=(o,m)=>!!o&&!!m&&JSON.stringify(o)===JSON.stringify(m);function Sn(o,m){M=!0,ae(),setTimeout(()=>{let C=null;try{C=je(r.x,r.sampleRate,{...T(),hints:[...x,o]})}finally{M=!1}m(C),ae()},20)}function Vr(){let o=Ut();!o||!r||(e("previewNote").textContent=`Working out ${Fe(o)}\u2026`,Sn(o,m=>{f={hint:o,curve:m},e("compareRow").hidden=!1,v="after",Ae("compare","cmp","after"),e("previewNote").textContent=`Previewing ${Fe(o)}. Apply to this line keeps it; Cancel or Escape drops it.`,N(`Previewing ${Fe(o)}. Compare the recording, before and after; then Apply or Cancel.`),ae(),Q(),An(!1)}))}function An(o){if(!f)return;let m=Math.max(0,f.hint.t0-He),C=Math.min(P(),f.hint.t1+He),E=o&&L.on&&F?kn()-m:0;ct({which:v==="sound"?"sound":"trace",from:m,to:C,loop:!0,offset:Math.max(0,E),line:v==="before"?a:f.curve})}for(let o of e("compare").querySelectorAll("[role=radio]"))o.onclick=()=>{v=o.dataset.cmp,Ae("compare","cmp",v),An(!0)};function $e({quiet:o=!1}={}){f&&(f=null,De(),e("compareRow").hidden=!0,e("previewNote").textContent="",o||n.say("Cancelled the preview: the line is as it was."),ae(),Q())}function Ur(){let o=Ut();if(!o||!r)return;let m=C=>{d.push({hints:x.slice(),curve:a,label:Fe(o)}),x.push(o),a=C,f=null,De(),e("compareRow").hidden=!0,e("previewNote").textContent="",u=null,Ae("fixKind","fix",""),e("pitchRow").hidden=!0,e("pinMark").checked||_t(!1),it(),Bt(),Ye(),W(),ae(),Te(),Q(),we();let E=()=>{h&&ct({which:S,from:Math.max(0,h.t0-He),to:Math.min(P(),h.t1+He),loop:z})};ee.isConnected&&document.activeElement?.closest?.("#editSection")&&ee.focus({preventScroll:!0}),n.confirm(`Applied to this line: ${Fe(o)}`,[{label:"Undo",run:Gt},{label:"Hear the passage",once:!1,run:E}]),Se()};f&&Hr(f.hint,o)?m(f.curve):(n.say(`Applying ${Fe(o)}\u2026`),Sn(o,m))}function Gt(){let o=d.pop();o&&(f&&$e({quiet:!0}),x=o.hints,a=o.curve,e("pinMark").checked||_t(!1),it(),Bt(),Ye(),W(),ae(),Te(),Q(),we(),document.activeElement===e("fixUndo")&&ee.focus({preventScroll:!0}),n.say(`Undid: ${o.label}`),Se())}e("preview").onclick=Vr,e("apply").onclick=Ur,e("cancel").onclick=()=>$e(),e("fixUndo").onclick=Gt,document.addEventListener("keydown",o=>{let m=/^(INPUT|TEXTAREA|SELECT)$/.test(o.target?.tagName??"")&&o.target.type!=="checkbox";if(o.key==="Escape"){f?($e(),o.preventDefault()):g!=null?(g=null,N("Start cleared."),Q(),o.preventDefault()):L.on&&(De(),o.preventDefault());return}(o.ctrlKey||o.metaKey)&&!o.shiftKey&&(o.key==="z"||o.key==="Z")&&!m&&d.length&&(o.preventDefault(),Gt())});function Ye(){e("fixList").replaceChildren(...x.map(o=>{let m=document.createElement("li");return m.textContent=Fe(o),m})),e("fixHint").textContent=!r&&a?"Bring the recording again to correct this line.":h?`Passage ${We(h.t0,h.t1)}. Say what it is there, then Preview or Apply.`:"Choose a phrase, type a start and end, tap the curve twice, or drag to mark (Shift-drag, or Drag to mark)."}function ae(){let o=!!(Ut()&&r&&!M);e("preview").disabled=!o,e("apply").disabled=!o,e("cancel").disabled=!f,e("fixUndo").disabled=!d.length||M,e("fixLearn").disabled=!x.length||!r,e("zoomSel").disabled=!h;for(let m of e("fixKind").querySelectorAll("[role=radio]"))m.disabled=!r;e("span").querySelector('[data-span="selection"]').setAttribute("aria-disabled",String(!h));for(let m of e("what").querySelectorAll("[role=radio]"))m.disabled=!!a&&!r&&m.dataset.what!=="trace";yn()}e("fixLearn").onclick=()=>{let o=$??Kn(l||"My source",e("preset").value),{profile:m,lessons:C}=Yn(o,b??a,x);$=m;try{globalThis.localStorage?.setItem("trace.profile",JSON.stringify($))}catch{}t.keepProfile?.($),Se(),e("useProfile").checked=!0,_(),e("fixLessons").innerHTML=C.length?C.map(E=>`<li>${E.replace(/</g,"&lt;")}</li>`).join(""):"<li>These corrections didn't teach it anything new: the trace already agreed with them.</li>",n.confirm(`Learned settings \u201C${$.name}\u201D from ${x.length} correction${x.length===1?"":"s"} \xB7 kept ${s?"with the project":"in this browser"} \xB7 later lines are traced with them`,[{label:"Forget them",run:zn}])};function zn(){$=null;try{globalThis.localStorage?.removeItem("trace.profile")}catch{}t.keepProfile?.(null),Se(),e("useProfile").checked=!1,e("fixLessons").innerHTML="",_(),n.say("Forgot the learned settings: later lines are traced with the defaults.")}e("profileSave").onclick=()=>{$?ft(`${($.name||"trace").replace(/[^\w .-]+/g,"_")}.trace-profile.json`,JSON.stringify($,null,2)+`
`,"application/json","Trace settings (JSON)"):n.say("No learned settings yet: correct a line, then Learn settings for future lines.")},e("profileForget").onclick=zn,e("useProfile").checked=!!$,e("useProfile").onchange=()=>{b=null,_(),Ge()},_();let dt=()=>(r?.name??l??"take").replace(/\.[^.]+$/,"");function pt(){return k==="selection"&&h?{curve:Fr(a,h.t0,h.t1),suffix:`-${h.t0.toFixed(2)}-${h.t1.toFixed(2)}s`,words:We(h.t0,h.t1)}:{curve:a,suffix:"",words:`whole line, ${P().toFixed(1)} s`}}function ft(o,m,C,E){t.save(o,m,C),n.confirm(s?`${o} \xB7 ${E} \xB7 choose where to keep it in the save dialog`:`Saved ${o} \xB7 ${E} \xB7 in your downloads`)}e("saveCsv").onclick=()=>{let o=pt();ft(`${dt()}${o.suffix}.trace.csv`,Bn(o.curve),"text/csv",`CSV, sampled values (${o.words})`)},e("saveJson").onclick=()=>{let o=pt();ft(`${dt()}${o.suffix}.trace.json`,gt(o.curve,{source:r?.name,preset:e("preset").value,...o.curve.offset?{from:Number(o.curve.offset.toFixed(4))}:{}}),"application/json",`JSON, sampled values (${o.words})`)},e("saveMidi").onclick=()=>{let o=pt(),m=e("bend").value==="mpe";ft(`${dt()}${o.suffix}.trace.mid`,m?mt(o.curve):_n(o.curve,{bendRange:Number(e("bend").value)}),"audio/midi",`${m?"MPE MIDI":`MIDI, bend \xB1${e("bend").value}`} with bends (${o.words})`)},e("saveSvg").onclick=()=>{let o=pt();ft(`${dt()}${o.suffix}.trace.svg`,Vn(o.curve,{title:l}),"image/svg+xml",`SVG drawing (${o.words})`)},t.keepTake&&(e("keepTake").hidden=!1,e("keepTake").onclick=async()=>{let o=r?Xn(r.x,r.sampleRate):null,m=Gn(a,{title:r?.name??l??"Trace",wav:o});n.say("Keeping the whole line as a take\u2026");try{let C=await t.keepTake(m);n.confirm(C.ok?`Kept ${l} as a take \xB7 Takes/Trace/${m.folder} \xB7 MPE MIDI, the recording and the curve \xB7 the Take Player can play it into your host`:C.already?"That line is already kept as a take.":`Couldn't keep it as a take: ${C.error}`)}catch(C){n.say(`Couldn't keep it as a take: ${C.message}`)}});let Gr=(o,m,C)=>t.save(o,C,m);function Cn(o){let m=pt();return wr(o,{from:"trace",kind:"midi",name:l,detail:m.words,filename:`${dt()}${m.suffix}.mid`,mime:"audio/midi",bytes:mt(m.curve)},{saveFile:Gr,shell:s,library:t.handoffs??null})}function Te(){let o=()=>a?null:"Trace a line first",m=k==="selection"&&h?`MPE MIDI \xB7 the selection, ${We(h.t0,h.t1)}`:"MPE MIDI \xB7 the whole line";n.setContinue([{label:"Play this line in Menagerie",note:m,shellLabel:t.handoffs?"Keep for Menagerie":"Export MIDI for Menagerie\u2026",shellNote:t.handoffs?`${m} \xB7 kept in the suite library; Menagerie offers it when it next opens`:`${m} \xB7 open the file in Menagerie`,unavailable:o,run:()=>Cn("menagerie")},{label:"Practise these bars in Practice",note:m,shellLabel:t.handoffs?"Keep for Practice":"Export MIDI for Practice\u2026",shellNote:t.handoffs?`${m} \xB7 kept in the suite library; Practice offers it when it next opens`:`${m} \xB7 open the file in Practice`,unavailable:o,run:()=>Cn("practice")}])}Te();try{let o=kr("trace");o&&(n.arrival(`From ${o.fromName}: ${o.name}${o.detail?` \xB7 ${o.detail}`:""}`),o.kind==="audio"?Ve(o.file):n.say(`Trace reads recordings; this is ${o.kind}, so nothing changed.`))}catch{}return j(),Ye(),ae(),{frame:n,showCurve:at,setProfile(o){$=o,e("useProfile").checked=!!o,_()},setHear(o){Wt(o,{keep:!1})},get hear(){return S},openAudio:o=>Ue(o,null,"The track","track"),setInputLevel(o){n.setLevel(o)},setTrackSeconds(o){O=o||0,j()},get curve(){return a},get selection(){return h?{...h}:null},get cursor(){return p},get view(){return{...c}},get proposal(){return f},get hints(){return x.slice()},get busy(){return M},get lastPlay(){return G}}}Nr({save(t,e,n){let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([e],{type:n})),s.download=t,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),1e3)}});
