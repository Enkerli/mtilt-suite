var U=t=>69+12*Math.log2(t/440);var Wt=t=>20*Math.log10(Math.max(t,1e-12));function pt(t,e){let n=t.length;for(let s=1,r=0;s<n;s++){let l=n>>1;for(;r&l;l>>=1)r^=l;if(r^=l,s<r){let a=t[s];t[s]=t[r],t[r]=a,a=e[s],e[s]=e[r],e[r]=a}}for(let s=2;s<=n;s<<=1){let r=-2*Math.PI/s,l=Math.cos(r),a=Math.sin(r),i=s>>1;for(let m=0;m<n;m+=s){let c=1,p=0;for(let g=0;g<i;g++){let f=m+g,x=f+i,d=t[x]*c-e[x]*p,u=t[x]*p+e[x]*c;t[x]=t[f]-d,e[x]=e[f]-u,t[f]+=d,e[f]+=u;let h=c*l-p*a;p=c*a+p*l,c=h}}}}function zn(t,e){let n=t+e+1,s=1;for(;s<n+t;)s<<=1;let r=new Float64Array(s),l=new Float64Array(s),a=new Float64Array(s),i=new Float64Array(s),m=new Float64Array(n),c=new Float64Array(n+1),p=new Float64Array(e+1),g=new Float64Array(e+1);return{n,dn:g,d:p,run(f,x){for(let u=0;u<n;u++){let h=x+u;m[u]=h>=0&&h<f.length?f[h]:0}r.fill(0),l.fill(0),a.fill(0),i.fill(0);for(let u=0;u<t;u++)r[u]=m[u];for(let u=0;u<n;u++)a[u]=m[u];pt(r,l),pt(a,i);for(let u=0;u<s;u++){let h=r[u]*a[u]+l[u]*i[u],k=r[u]*i[u]-l[u]*a[u];r[u]=h,l[u]=-k}pt(r,l);for(let u=0;u<n;u++)c[u+1]=c[u]+m[u]*m[u];p[0]=0,g[0]=1;let d=0;for(let u=1;u<=e;u++)p[u]=Math.max(0,c[t]+(c[t+u]-c[u])-2*r[u]/s),d+=p[u],g[u]=d>0?p[u]*u/d:1;return Math.sqrt(c[t]/t)}}}function Vt(t,e,n){let s=t-2*e+n;if(!(s>0))return{offset:0,value:e};let r=Math.max(-1,Math.min(1,.5*(t-n)/s));return{offset:r,value:e-.25*(t-n)*r}}function Se(t){if(!t.length)return NaN;let e=Float64Array.from(t).sort(),n=e.length>>1;return e.length&1?e[n]:(e[n-1]+e[n])/2}function Ut(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function Sn(t,e,n,s,r,l=.99){let a=new Float64Array(2*r+1),i=0;for(let h=-r;h<=r;h++)a[h+r]=r+1-Math.abs(h),i+=a[h+r];for(let h=0;h<a.length;h++)a[h]=Math.log(a[h]/i);let m=Math.log(l),c=Math.log(1-l),p=1e-30,g=new Float64Array(2*s),f=new Float64Array(2*s),x=2*s<32768?new Int16Array(n*2*s):new Int32Array(n*2*s);for(let h=0;h<s;h++)g[h]=Math.log(t[h]+p),g[s+h]=Math.log(e[0]+p);for(let h=1;h<n;h++){let k=Math.log(e[h]+p),M=h*2*s,w=h*s;for(let v=0;v<s;v++){let A=-1/0,I=v,j=-1/0,P=v,W=Math.max(0,v-r),O=Math.min(s-1,v+r);for(let T=W;T<=O;T++){let L=a[T-v+r],R=g[T]+L,q=g[s+T]+L;R>A&&(A=R,I=T),q>j&&(j=q,P=T)}let D=A+m,z=j+c;D>=z?(f[v]=D,x[M+v]=I):(f[v]=z,x[M+v]=s+P),f[v]+=Math.log(t[w+v]+p);let C=j+m,F=A+c;C>=F?(f[s+v]=C,x[M+s+v]=s+P):(f[s+v]=F,x[M+s+v]=I),f[s+v]+=k}let S=g;g=f,f=S}let d=0;for(let h=1;h<2*s;h++)g[h]>g[d]&&(d=h);let u=new Int32Array(n);for(let h=n-1;h>=0;h--)u[h]=d<s?d:-1,h>0&&(d=x[h*2*s+d]);return u}var Lr=.5;function An(t,e,{fMin:n,fMax:s,hop:r,binCents:l,bins:a,frames:i,maxHz:m=5e3,maxHarmonics:c=20}){let p=1;for(;p<Math.min(8192,2.5/n*e);)p<<=1;let g=2*p,f=Float64Array.from({length:p},(A,I)=>.5-.5*Math.cos(2*Math.PI*I/p)),x=new Float64Array(g),d=new Float64Array(g),u=new Float32Array(g/2),h=new Float32Array(g/2),k=e/g,M=new Float32Array(i*a),w=Float64Array.from({length:a},(A,I)=>n*2**(I*l/1200)),S=Array.from(w,A=>{let I=[];for(let j=1;j<=c&&j*A<=Math.min(m,.45*e);j++){let P=Math.max(1,Math.floor(j*A*.988/k)),W=Math.min(g/2-1,Math.ceil(j*A*1.012/k));I.push(P,W,(A+27)/(j*A+320))}return Float64Array.from(I)}),v=Math.max(2,Math.round(120/k));for(let A=0;A<i;A++){x.fill(0),d.fill(0);let I=A*r-(p>>1),j=0;for(let z=0;z<p;z++){let C=I+z,F=C>=0&&C<t.length?t[C]:0;x[z]=F*f[z],j+=F*F}if(j<1e-12)continue;pt(x,d);for(let z=0;z<g/2;z++)u[z]=Math.hypot(x[z],d[z])**Lr;let P=0,W=new Float64Array(g/2+1);for(let z=0;z<g/2;z++)P+=u[z],W[z+1]=P;for(let z=0;z<g/2;z++){let C=Math.max(0,z-v),F=Math.min(g/2,z+v+1);h[z]=(W[F]-W[C])/(F-C)}for(let z=0;z<g/2;z++)u[z]=Math.max(0,u[z]-h[z]);let O=0,D=A*a;for(let z=0;z<a;z++){let C=S[z],F=0;for(let T=0;T<C.length;T+=3){let L=0;for(let R=C[T];R<=C[T+1];R++)u[R]>L&&(L=u[R]);F+=L*C[T+2]}M[D+z]=F,F>O&&(O=F)}if(O>0)for(let z=0;z<a;z++)M[D+z]/=O}return{grid:M,window:p}}function Cn(t,e){return t.map(n=>{if(!n.octave)return n;let s=[];for(let r=0;r<e.hz.length;r++)e.t[r]>=n.t0&&e.t[r]<=n.t1&&e.hz[r]>0&&s.push(69+12*Math.log2(e.hz[r]/440));return s.length?(s.sort((r,l)=>r-l),{t0:n.t0,t1:n.t1,midi:s[s.length>>1]+12*n.octave,widthCents:n.widthCents??250,from:"octave"}):{...n,sound:!0}})}function $n(t,{obs:e,unvoicedObs:n,frames:s,bins:r,hop:l,sampleRate:a,fMin:i,binCents:m,level:c,gate:p}){let g=f=>Math.max(0,Math.min(s-1,Math.round(f*a/l)));for(let f of t){let x=g(f.t0),d=g(f.t1),u=f.midi??(f.hz?69+12*Math.log2(f.hz/440):null);for(let h=x;h<=d;h++){let k=h*r;if(f.silent){for(let M=0;M<r;M++)e[k+M]=0;n[h]=1;continue}if(u!==null){let M=1200*Math.log2(440*2**((u-69)/12)/i)/m,w=(f.widthCents??150)/m,S=0;for(let v=0;v<r;v++){let A=(v-M)/w;e[k+v]*=Math.abs(A)<=1?1:1e-6,S+=e[k+v]}if(S<1e-4)for(let v=Math.max(0,Math.floor(M-w));v<=Math.min(r-1,Math.ceil(M+w));v++)e[k+v]+=.5/(2*w+1)*Math.exp(-(((v-M)/w)**2));n[h]=1e-6;continue}if(f.sound){let M=0;for(let w=0;w<r;w++)M+=e[k+w];if(M<1e-4){for(let w=0;w<r;w++)e[k+w]=1/r;M=1}for(let w=0;w<r;w++)e[k+w]/=M;n[h]=1e-6}}}}var De={any:{fMin:28,fMax:2100},voice:{fMin:60,fMax:1400},bass:{fMin:28,fMax:600},sax:{fMin:50,fMax:1300},lead:{fMin:40,fMax:2600}},Xe={hopMs:4,binCents:10,maxGlide:40,stayVoiced:.99,betaA:2,betaB:18,floorDb:-65,rangeDb:55,refine:!0,refinePeriods:3,refineHarmonics:6,minRunMs:20,minRunProb:.1,salience:.5,salienceSharpness:4,salienceVeto:4},Tn=["fMin","fMax","salience","salienceSharpness","salienceVeto","betaA","betaB","refineHarmonics","minRunProb","minRunMs","rangeDb","floorDb","maxGlide"],Pr=(t,e)=>Object.fromEntries(e.filter(n=>typeof t[n]=="number").map(n=>[n,t[n]]));function Nr(t,e){let n=new Float64Array(100),s=0;for(let r=0;r<100;r++){let l=(r+1)/100;n[r]=l**(t-1)*Math.max(0,1-l)**(e-1),s+=n[r]}for(let r=0;r<100;r++)n[r]/=s;return n}function Dr(t,e,n,s){let r=[];for(let i=Math.max(e,2);i<n;i++)if(t[i]<t[i-1]&&t[i]<=t[i+1]){let m=Vt(t[i-1],t[i],t[i+1]);r.push({tau:i+m.offset,value:m.value,p:0})}if(!r.length)return{list:[],voiced:0};let l=0;for(let i=1;i<r.length;i++)r[i].value<r[l].value&&(l=i);let a=0;for(let i=0;i<100;i++){let m=(i+1)/100,c=-1;for(let p=0;p<r.length;p++)if(r[p].value<m){c=p;break}c>=0?(r[c].p+=s[i],a+=s[i]):(r[l].p+=s[i]*.01,a+=s[i]*.01)}return{list:r.filter(i=>i.p>0),voiced:a}}function jr(t,e,n,s,r){let l=n-e,a=new Float64Array(l);for(let h=0;h<l;h++){let k=e+h;a[h]=k>=0&&k<t.length?t[k]:0}if(!(s<.45*r))return a;let i=Math.tan(Math.PI*s/r),m=Math.SQRT1_2,c=1/(1+i/m+i*i),p=i*i*c,g=2*p,f=p,x=2*(i*i-1)*c,d=(1-i/m+i*i)*c,u=(h,k,M)=>{let w=a[h],S=a[h],v=a[h],A=a[h];for(let I=h;I!==k;I+=M){let j=a[I],P=p*j+g*w+f*S-x*v-d*A;S=w,w=j,A=v,v=P,a[I]=P}};return u(0,l,1),u(l-1,-1,-1),a}function Or(t,e,n,s,r=4,l=1/0,a=0){let i=Math.round(Math.min(l,Math.max(r*n,.005*s))),m=Math.max(3,Math.ceil(.08*n)),c=Math.round(n);if(c-m<2)return n;let p=e-(i>>1)-(c>>1),g=a?Math.round(3*n):0,f=p-g,x=p+i+c+m+1+g,d=a?jr(t,f,x,(a+.5)*(s/n),s):null,u=d?D=>d[D-f]:D=>D>=0&&D<t.length?t[D]:0,h=0;for(let D=0;D<i;D++){let z=u(p+D);h+=z*z}if(h<=0)return n;let k=D=>{let z=0,C=0;for(let F=0;F<i;F++){let T=u(p+F),L=u(p+F+D);z+=(T-L)*(T-L),C+=L*L}return z/(h+C)},M=Math.max(1,Math.round(n/120)),w=0,S=1/0;for(let D=-m;D<=m;D+=M){let z=k(c+D);z<S&&(S=z,w=D)}let v=Math.max(-m,w-M),A=Math.min(m,w+M),I=new Map;for(let D=v-1;D<=A+1;D++)I.set(D,D===w?S:k(c+D));for(let D=v;D<=A;D++)I.get(D)<I.get(w)&&(w=D);let j=I.get(w-1),P=I.get(w),W=I.get(w+1);if(w<=-m||w>=m||P>j||P>W)return n;let O=Vt(j,P,W);return c+w+O.offset}function Ne(t,e,n={}){if(n.hints?.some(z=>z.octave)){let z=Ne(t,e,{...n,hints:n.hints.filter(C=>!C.octave)});return Ne(t,e,{...n,hints:Cn(n.hints,z)})}let s=n.profile??{},r={...Xe,...De[n.preset??s.preset??"any"],...Pr(s,Tn),...n},l=Math.max(1,Math.round(r.hopMs/1e3*e)),a=Math.max(2,Math.floor(e/r.fMax)),i=Math.ceil(e/r.fMin),m=i,c=zn(m,i),p=Nr(r.betaA,r.betaB),g=Math.max(1,Math.ceil(t.length/l)),f=c.n>>1,x=new Array(g),d=new Float64Array(g),u=new Float64Array(g);for(let z=0;z<g;z++){let C=z*l,F=C-f;u[z]=Wt(c.run(t,F));let{list:T,voiced:L}=Dr(c.dn,a,i,p);for(let R of T)R.hz=e/R.tau;x[z]=T,d[z]=L}let h=-1/0;for(let z=0;z<g;z++)h=Math.max(h,u[z]);let k=Math.max(r.floorDb,h-r.rangeDb),M=Math.floor(1200*Math.log2(r.fMax/r.fMin)/r.binCents)+1,w=z=>Math.round(1200*Math.log2(z/r.fMin)/r.binCents),S=new Float32Array(g*M),v=new Float32Array(g),A=r.salience>0?An(t,e,{fMin:r.fMin,fMax:r.fMax,hop:l,binCents:r.binCents,bins:M,frames:g}).grid:null;for(let z=0;z<g;z++){let C=0;if(u[z]>=k){for(let F of x[z]){let T=w(F.hz);T>=0&&T<M&&(S[z*M+T]+=F.p,C+=F.p)}if(A&&C>0){let F=z*M,T=r.salience,L=Math.min(C,1),R=0;for(let G=0;G<M;G++)S[F+G]>0&&(S[F+G]*=.02+A[F+G]**r.salienceVeto,R+=S[F+G]);let q=0;for(let G=0;G<M;G++)q+=A[F+G]**r.salienceSharpness;let ae=q>0?T*Math.min(R,L)+(L-Math.min(R,L)):0,Ce=q>0?1-T:L/Math.max(R,1e-12);for(let G=0;G<M;G++)S[F+G]=Ce*S[F+G]+(q>0?ae*A[F+G]**r.salienceSharpness/q:0)}}C=Math.min(C,1),v[z]=(1-C)/M}r.hints?.length&&$n(r.hints,{obs:S,unvoicedObs:v,frames:g,bins:M,hop:l,sampleRate:e,fMin:r.fMin,binCents:r.binCents,level:u,gate:k});let I=Math.max(1,Math.round(r.maxGlide*(l/e)*1200/r.binCents)),j=Sn(S,v,g,M,I,r.stayVoiced),P=new Float32Array(g),W=new Float32Array(g);for(let z=0;z<g;z++){let C=j[z];if(C<0)continue;let F=r.fMin*2**(C*r.binCents/1200),T=null,L=1/0;for(let q of x[z]){let ae=Math.abs(1200*Math.log2(q.hz/F));ae<L&&(L=ae,T=q)}let R=T&&L<=2*r.binCents?T.tau:e/F;r.refine&&(R=Or(t,z*l,R,e,r.refinePeriods,2*m,r.refineHarmonics)),P[z]=e/R,W[z]=Math.min(1,d[z])}let O=Math.round(r.minRunMs/1e3*e/l);for(let z=0;z<g;)if(P[z]>0){let C=z;for(;C<g&&P[C]>0;)C++;let F=Array.from(W.subarray(z,C)).sort((T,L)=>T-L);if(C-z<O||F[F.length>>1]<r.minRunProb)for(let T=z;T<C;T++)P[T]=0,W[T]=0;z=C}else z++;let D=new Float64Array(g);for(let z=0;z<g;z++)D[z]=z*l/e;return{sampleRate:e,hop:l,fMin:r.fMin,fMax:r.fMax,t:D,hz:P,prob:W,db:Float32Array.from(u)}}function Je(t){let e=[],n=t.hz.length;for(let s=0;s<n;)if(t.hz[s]>0){let r=s;for(;r<n&&t.hz[r]>0;)r++;e.push({start:s,end:r,t0:t.t[s],t1:t.t[r-1]}),s=r}else s++;return e}function Rr(t,e){let n=new Float64Array(t.length),s=e/2;for(let r=0;r<t.length;r++){let l=Math.max(0,Math.round(r-s)),a=Math.min(t.length,Math.round(r+s)+1),i=0;for(let m=l;m<a;m++)i+=t[m];n[r]=t[r]-i/(a-l)}return n}function Br(t,e,n){let s=t.sampleRate/t.hop,r=Array.from(t.hz.subarray(e,n),h=>U(h)*100),l=Math.round(.16*s),a=new Float64Array(r.length);for(let h=0;h<r.length;h++)a[h]=r[h]-Se(r.slice(Math.max(0,h-l),h+l+1));let i=0;for(let h of a)i+=h*h;if(i<=0)return null;let m=Math.floor(s/10),c=Math.ceil(s/3),p=0,g=0;for(let h=m;h<=c&&h<a.length/2;h++){let k=0;for(let M=0;M+h<a.length;M++)k+=a[M]*a[M+h];k/=i*(a.length-h)/a.length,k>g&&(g=k,p=h)}if(g<.35||!p)return null;let f=Rr(r,p),x=Math.ceil(p/2),d=0,u=0;for(let h=x;h<f.length-x;h++)d+=f[h]*f[h],u++;return{rate:s/p,depth:Math.sqrt(d/Math.max(1,u))*Math.SQRT2,regularity:g,t0:t.t[e],t1:t.t[n-1]}}function En(t){let e=t.sampleRate/t.hop,n=Math.round(.9*e),s=Math.round(.25*e),r=null;for(let l=0;l<t.hz.length;){if(!(t.hz[l]>0)){l++;continue}let a=l;for(;a<t.hz.length&&t.hz[a]>0;)a++;if(a-l>=.6*e)for(let i=l;i<a;i+=s){let m=Math.min(a,i+n);if(m-i<.6*e)break;let c=Br(t,i,m);if(c&&(!r||c.regularity>r.regularity)&&(r=c),m===a)break}l=a}return r}function Fn(t){let e=[];for(let n of t.hz)n>0&&e.push(U(n));return e.length?(e.sort((n,s)=>n-s),{low:e[Math.floor(e.length*.02)],high:e[Math.floor(e.length*.98)],middle:e[e.length>>1]}):null}var In={scales:[[190,70],[55,150]],reattackDb:8,attackMs:25,edgeMs:160,edgeCents:60,minNoteMs:60,bendStepCents:.5,pressStep:1/127,levelRangeDb:40};function qr(t,e,n={}){let s={...In,...n},r=t.hop/t.sampleRate,l=d=>Math.max(1,Math.round(d/1e3/r)),a=[];for(let d=e.start;d<e.end;d++)a.push(U(t.hz[d]));let i=a.map((d,u)=>Se(a.slice(Math.max(0,u-2),u+3))),m=l(s.minNoteMs),c=[];for(let[d,u]of s.scales){let h=l(d),k=new Float64Array(i.length);for(let M=h;M+h<=i.length;M++)k[M]=Se(i.slice(M,M+h))-Se(i.slice(M-h,M));for(let M=h;M+h<=i.length;M++){let w=Math.abs(k[M]);if(w*100<u||w<Math.abs(k[M-1])||w<Math.abs(k[M+1]??0))continue;let S=Se(i.slice(M-h,M))+k[M]/2,v=k[M]>0,A=Math.max(1,M-(h>>1));for(;A<M+(h>>1)&&(v?i[A]<S:i[A]>S);)A++;c.push(A)}}let p=[0];for(let d of c.sort((u,h)=>u-h))d-p[p.length-1]>=m&&i.length-d>=m&&p.push(d);let g=Array.from(t.db.subarray(e.start,e.end)),f=l(60);for(let d=f;d<g.length-1;d++){let u=1/0,h=-1;for(let k=d-f;k<d;k++)g[k]<u&&(u=g[k],h=k);g[d]-u>=s.reattackDb&&d-h<=l(s.attackMs)&&g[d]>=g[d+1]-.5&&g[d-f]-u>=s.reattackDb*.5&&(p.every(k=>Math.abs(k-h)>=m)&&h>=m&&g.length-h>=m&&p.push(h),d+=m)}p.sort((d,u)=>d-u);let x=(d,u)=>u-d<l(s.edgeMs)&&Math.max(...i.slice(d,u))-Math.min(...i.slice(d,u))>s.edgeCents/100;return p.length>1&&x(p[p.length-1],i.length)&&p.pop(),p.length>1&&x(0,p[1])&&p.splice(1,1),p.map(d=>e.start+d)}function je(t,e={}){let n={...In,...e},s=t.hop/t.sampleRate,r=-120;for(let m=0;m<t.hz.length;m++)t.hz[m]>0&&(r=Math.max(r,t.db[m]));let l=m=>Math.max(0,Math.min(1,1+(m-r)/n.levelRangeDb)),a=m=>Math.round(m*1e4)/1e4,i=[];for(let m of Je(t)){let c=qr(t,m,n);for(let p=0;p<c.length;p++){let g=c[p],f=p+1<c.length?c[p+1]:m.end,x=[];for(let w=g;w<f;w++)x.push(U(t.hz[w]));let d=Math.max(0,Math.min(127,Math.round(Se(x)))),u=-120;for(let w=g;w<Math.min(f,g+Math.round(.05/s)+1);w++)u=Math.max(u,t.db[w]);let h={t:a(t.t[g]),end:a(t.t[f-1]+s),n:d,vel:Math.max(1,Math.round(1+126*l(u))),bend:[],press:[]};n.voice!==void 0&&(h.voice=n.voice);let k=1/0,M=1/0;for(let w=g;w<f;w++){let S=x[w-g]-d,v=l(t.db[w]);(Math.abs(S-k)*100>=n.bendStepCents||w===f-1)&&(h.bend.push({t:a(t.t[w]),v:a(S)}),k=S),Math.abs(v-M)>=n.pressStep&&(h.press.push({t:a(t.t[w]),v:a(v)}),M=v)}i.push(h)}}return i}function zt(t,e={}){return t.flatMap((n,s)=>je(n,{...e,voice:s})).sort((n,s)=>n.t-s.t||n.voice-s.voice)}function Ln(t){let e=["t,hz,midi,prob,db"];for(let n=0;n<t.hz.length;n++){let s=t.hz[n];e.push(`${t.t[n].toFixed(4)},${s>0?s.toFixed(4):""},${s>0?U(s).toFixed(4):""},${t.prob[n].toFixed(3)},${t.db[n].toFixed(1)}`)}return e.join(`
`)+`
`}function ht(t,e={}){let n=(s,r)=>Array.from(s,l=>Number(l.toFixed(r)));return JSON.stringify({format:"trace-curve",version:1,...e,sampleRate:t.sampleRate,hopSeconds:t.hop/t.sampleRate,fMin:t.fMin,fMax:t.fMax,about:"hz is the traced fundamental at time t (0 where nothing sounds); it is never rounded to a scale.",t:n(t.t,4),hz:n(t.hz,4),prob:n(t.prob,3),db:n(t.db,1)})+`
`}function Pn(t){let e=typeof t=="string"?JSON.parse(t):t;if(e.format!=="trace-curve")throw new Error("not a trace-curve file");let n=Math.round(e.hopSeconds*e.sampleRate);return{sampleRate:e.sampleRate,hop:n,fMin:e.fMin,fMax:e.fMax,t:Float64Array.from(e.t),hz:Float32Array.from(e.hz),prob:Float32Array.from(e.prob),db:Float32Array.from(e.db)}}var _r=t=>{let e=[t&127];for(;t>>=7;)e.unshift(t&127|128);return e};function Nn(t,{bendRange:e=12,channel:n=0}={}){return jn(Hr(t,{bendRange:e,channel:n}))}function ft(t,e={}){let{bendRange:n=48,members:s=15}=e,r=Array.isArray(t)?t.length&&t[0].hz?zt(t,e):t:je(t,e),l=f=>Math.max(0,Math.round(f*Dn)),a=[];a.push([0,[176,101,0]],[0,[176,100,6]],[0,[176,6,s]],[0,[176,101,127]],[0,[176,100,127]]);for(let f=1;f<=s;f++)a.push([0,[176|f,101,0]],[0,[176|f,100,0]],[0,[176|f,6,n]],[0,[176|f,38,0]],[0,[176|f,101,127]],[0,[176|f,100,127]]);let i=new Array(s+1).fill(-1),m=new Array(s+1).fill(-1),c=f=>{let x=Math.max(0,Math.min(16383,Math.round(8192+f/n*8192)));return[x&127,x>>7]},p=f=>Math.max(0,Math.min(127,Math.round(f*127))),g=0;for(let f of[...r].sort((x,d)=>x.t-d.t)){let x=l(f.t),d=Math.max(x+1,l(f.end)),u=-1;for(let v=1;v<=s;v++)i[v]<=x&&(u<0||m[v]<m[u])&&(u=v);if(u<0){u=1;for(let v=2;v<=s;v++)i[v]<i[u]&&(u=v)}i[u]=d,m[u]=++g;let h=f.bend?.length?f.bend:[{t:f.t,v:(f.cents??0)/100}],k=f.press??[];a.push([x,[224|u,...c(h[0].v)]]),a.push([x,[208|u,p(k.length?k[0].v:0)]]),a.push([x,[144|u,Math.max(0,Math.min(127,f.n)),Math.max(1,Math.min(127,Math.round(f.vel??96)))]]);let M=c(h[0].v).join(),w=k.length?p(k[0].v):0,S=[...h.slice(1).map(v=>({t:v.t,b:v.v})),...k.slice(1).map(v=>({t:v.t,p:v.v}))].sort((v,A)=>v.t-A.t);for(let v of S){let A=Math.min(d-1,Math.max(x,l(v.t)));if(v.b!==void 0){let I=c(v.b);I.join()!==M&&(a.push([A,[224|u,...I]]),M=I.join())}else{let I=p(v.p);I!==w&&(a.push([A,[208|u,I]]),w=I)}}a.push([d,[128|u,Math.max(0,Math.min(127,f.n)),64]])}return jn(a)}var Dn=960;function Hr(t,{bendRange:e=12,channel:n=0}={}){let s=[],r=n&15;s.push([0,[176|r,101,0]],[0,[176|r,100,0]],[0,[176|r,6,e]],[0,[176|r,38,0]],[0,[176|r,101,127]],[0,[176|r,100,127]]);let l=-120;for(let c of t.db)l=Math.max(l,c);let a=c=>Math.max(1,Math.min(127,Math.round(127*10**((c-l)/40)))),i=c=>Math.round(c*Dn),m=c=>Math.max(0,Math.min(16383,c));for(let c of Je(t)){let p=-1,g=-1;for(let x=c.start;x<c.end;x++){let d=U(t.hz[x]);if(p<0||Math.abs(d-p)>e-.5){let h=Math.max(0,Math.min(127,Math.round(d))),k=m(Math.round(8192+(d-h)/e*8192));s.push([i(t.t[x]),[224|r,k&127,k>>7]]),p>=0&&s.push([i(t.t[x]),[128|r,p,0]]),s.push([i(t.t[x]),[144|r,h,a(t.db[x])]]),p=h,g=k;continue}let u=m(Math.round(8192+(d-p)/e*8192));u!==g&&(s.push([i(t.t[x]),[224|r,u&127,u>>7]]),g=u)}let f=i(t.t[c.end-1]+t.hop/t.sampleRate);s.push([f,[128|r,p,0]],[f,[224|r,0,64]])}return s}function jn(t){let s=t.map((m,c)=>[m[0],m[1],c]).sort((m,c)=>m[0]-c[0]||m[2]-c[2]),r=[0,255,81,3,7,161,32],l=0;for(let[m,c]of s)r.push(..._r(m-l),...c),l=m;r.push(0,255,47,0);let a=[77,84,104,100,0,0,0,6,0,0,0,1,1,224],i=r.length;return Uint8Array.from([...a,77,84,114,107,i>>>24,i>>16&255,i>>8&255,i&255,...r])}var Wr=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function On(t,{width:e=1200,pxPerSemitone:n=14,from:s=0,to:r=1/0,title:l="",truth:a=null}={}){let i=[];for(let v=0;v<t.hz.length;v++)t.t[v]>=s&&t.t[v]<=r&&i.push(v);let m=i.filter(v=>t.hz[v]>0).map(v=>U(t.hz[v]));if(!m.length)return`<svg xmlns="http://www.w3.org/2000/svg" width="${e}" height="60"><text x="10" y="30">nothing traced</text></svg>`;m.sort((v,A)=>v-A);let c=Math.floor(m[0])-1,p=Math.ceil(m[m.length-1])+1,g=t.t[i[0]],f=t.t[i[i.length-1]],x=44,d=l?28:8,u=(p-c)*n,h=u+d+22,k=v=>x+(v-g)/Math.max(1e-9,f-g)*(e-x-10),M=v=>d+(p-v)*n,w=[`<svg xmlns="http://www.w3.org/2000/svg" width="${e}" height="${h}" viewBox="0 0 ${e} ${h}" font-family="system-ui, sans-serif" font-size="11">`,'<rect width="100%" height="100%" fill="#fff"/>'];l&&w.push(`<text x="${x}" y="18" font-size="13" fill="#222">${l.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</text>`);for(let v=c;v<=p;v++){let A=(v%12+12)%12===0;w.push(`<line x1="${x}" x2="${e-10}" y1="${M(v)}" y2="${M(v)}" stroke="${A?"#bbb":"#eee"}" stroke-width="1"/>`),(A||n>=12)&&w.push(`<text x="4" y="${M(v)+4}" fill="${A?"#555":"#aaa"}">${Wr[(v%12+12)%12]}${Math.floor(v/12)-1}</text>`)}for(let v=Math.ceil(g);v<=f;v++)w.push(`<text x="${k(v)-4}" y="${h-6}" fill="#777">${v}s</text>`);if(a){let v="";for(let A of i){let I=a(t.t[A]);v+=I>0?`${v&&!v.endsWith(" ")?"L":"M"}${k(t.t[A]).toFixed(1)},${M(U(I)).toFixed(1)}`:" "}w.push(`<path d="${v.replace(/ +/g," ").trim()}" fill="none" stroke="#e08a2c" stroke-width="3" stroke-opacity="0.45"/>`)}let S="";for(let v of i){let A=t.hz[v];S+=A>0?`${S&&!S.endsWith(" ")?"L":"M"}${k(t.t[v]).toFixed(1)},${M(U(A)).toFixed(2)}`:" "}return w.push(`<path d="${S.replace(/ +/g," ").trim()}" fill="none" stroke="#1d3d6e" stroke-width="1.4"/>`,"</svg>"),w.join(`
`)}var Rn=new TextEncoder,ut=t=>String(t).padStart(2,"0"),Vr=t=>`${t.getFullYear()}-${ut(t.getMonth()+1)}-${ut(t.getDate())} ${ut(t.getHours())}-${ut(t.getMinutes())}-${ut(t.getSeconds())}`,Ur=t=>String(t??"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+/,"").slice(0,80).trim();function Gr(t){let e=2166136261;for(let n=0;n<t.length;n++)e^=t[n],e=Math.imul(e,16777619)>>>0;return e.toString(16).padStart(8,"0")}function Bn(t,{title:e="Trace",when:n=new Date,wav:s=null}={}){let r=t.voices??null,l=r?r[0]:t,a=r?zt(r):je(l),i=ft(a),m=Ur(e).replace(/\.(wav|aiff?|flac|m4a|mp3|caf|ogg)$/i,"")||"Trace",c=`${Vr(n)} ${m}`,p=[{id:"notes",kind:"notes",name:r?`${m} (${r.length} voices)`:m,track:1,mpe:!0}],g=[{name:`${c}.mid`,data:i}];s&&(p.push({id:"recording",kind:"audio",name:"Recording",file:`${c}.wav`,role:"main",start:0}),g.push({name:`${c}.wav`,data:s}));let f=(r??[l]).map((u,h)=>({name:r?`${c}.voice${h+1}.trace.json`:`${c}.trace.json`,data:Rn.encode(ht(u,{source:m,voice:r?h+1:void 0}))}));g.push(...f);let x={format:"mtilt-take",formatVersion:1,piece:"trace",title:m,when:n.toISOString(),keep:{reach:"everything"},files:{midi:`${c}.mid`,...s?{audio:`${c}.wav`}:{}},lanes:p,trace:{notes:a.length,voices:r?r.length:1,midi:"MPE, member channels 2-16, bend \xB148 semitones",curves:f.map(u=>u.name)}};g.push({name:`${c}.json`,data:Rn.encode(JSON.stringify(x,null,2)+`
`)});let d={envelope:"enkerli-library-item",envelopeVersion:1,id:`trace-${Gr(i)}`,kind:"clip",format:"mtilt-take",formatVersion:1,title:m,creator:"user",app:"trace",savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:"trace"}},facets:{piece:"trace",lanes:s?"notes+audio":"notes",localOnly:!0},tags:["take","trace"],payload:{folder:c,take:x}};return{piece:"Trace",folder:c,files:g,itemText:JSON.stringify(d)}}function qn(t="My source",e="any"){return{format:"trace-profile",version:1,name:t,preset:e,...De[e],learned:[]}}function _n(t,e,n){let s={...t},r=[],l=p=>{let g=[];for(let f=0;f<e.hz.length;f++)e.t[f]>=p.t0&&e.t[f]<=p.t1&&e.hz[f]>0&&g.push(U(e.hz[f]));return g.sort((f,x)=>f-x),g},a=s.fMin??De[s.preset??"any"].fMin,i=s.fMax??De[s.preset??"any"].fMax,m=U(a),c=U(i);for(let p of n){let g=l(p),f=g.length?g[g.length>>1]:null,x=p.midi??(p.hz?U(p.hz):p.octave&&f!==null?f+12*p.octave:null);if(p.silent&&g.length)s.minRunProb=Math.min(.4,+((s.minRunProb??Xe.minRunProb)*1.5).toFixed(3)),r.push(`Something was traced where nothing should be (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): voicing is now a little stricter (minRunProb ${s.minRunProb}).`);else if(p.sound&&!g.length)s.minRunProb=Math.max(.02,+((s.minRunProb??Xe.minRunProb)/1.5).toFixed(3)),s.rangeDb=Math.min(75,(s.rangeDb??Xe.rangeDb)+5),r.push(`A sound was missed (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): quieter sounds now count (rangeDb ${s.rangeDb}, minRunProb ${s.minRunProb}).`);else if(x!==null&&f!==null){let d=x-f;Math.abs(d)>=10?(d<0&&f>x+6&&(c=Math.min(c,Math.max(x+7,f-3))),d>0&&f<x-6&&(m=Math.max(m,Math.min(x-7,f+3))),r.push(`An octave fixed (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s, traced ${Math.round(f)} meant ${Math.round(x)}): the range is now ${Math.round(m)} to ${Math.round(c)} (MIDI).`)):Math.abs(d)>=1&&(s.salience=Math.min(.85,+((s.salience??Xe.salience)+.1).toFixed(2)),r.push(`Another voice was taken for the line (${p.t0.toFixed(2)}\u2013${p.t1.toFixed(2)} s): the spectrum's evidence counts for more (salience ${s.salience}).`))}}return s.fMin=+(440*2**((m-69)/12)).toFixed(2),s.fMax=+(440*2**((c-69)/12)).toFixed(2),r.length&&(s.learned=[...s.learned??[],...r.map(p=>({when:new Date().toISOString(),what:p}))]),{profile:s,lessons:r}}function Hn(t,e,{float:n=!1}={}){let s=Array.isArray(t)?t:[t],r=s.length,l=s[0].length,a=n?32:16,i=a/8,m=l*r*i,c=new Uint8Array(44+m),p=new DataView(c.buffer),g=(x,d)=>{for(let u=0;u<4;u++)c[x+u]=d.charCodeAt(u)};g(0,"RIFF"),p.setUint32(4,36+m,!0),g(8,"WAVE"),g(12,"fmt "),p.setUint32(16,16,!0),p.setUint16(20,n?3:1,!0),p.setUint16(22,r,!0),p.setUint32(24,e,!0),p.setUint32(28,e*r*i,!0),p.setUint16(32,r*i,!0),p.setUint16(34,a,!0),g(36,"data"),p.setUint32(40,m,!0);let f=44;for(let x=0;x<l;x++)for(let d=0;d<r;d++,f+=i){let u=s[d][x];n?p.setFloat32(f,u,!0):p.setInt16(f,Math.max(-32768,Math.min(32767,Math.round(u*32767))),!0)}return c}var ve={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},Qe={Clearwater:{...ve},"Velvet Current":{...ve,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...ve,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...ve,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...ve,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...ve,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},Wn={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function Vn(t,e=ve){let n={...e};for(let s of Object.keys(ve)){let r=t[s];typeof r=="number"&&Number.isFinite(r)&&(n[s]=Math.max(Wn[s][0],Math.min(Wn[s][1],r)))}return n}function Kr(t){return 440*2**((t-69)/12)}var he=t=>Math.max(0,Math.min(1,t)),St=new Float32Array(4097);for(let t=0;t<=4096;t++)St[t]=Math.sin(t*Math.PI/2048);function fe(t){t=(t-Math.floor(t))*4096;let e=t|0;return St[e]+(t-e)*(St[e+1]-St[e])}function Gt(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var Kt=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},At=class{rate;p={...ve};voices;channels=Array.from({length:16},(e,n)=>Gt(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>Kr(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new Kt),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,s=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=s,this.panic();for(let r=0;r<16;r++)this.channels[r]=Gt(this.zone(r)===r?2:s)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let s=this.frequency(n.ch,n.n);s&&n.baseHz&&(n.target*=s/n.baseHz),s&&(n.baseHz=s)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,s,r,l=1){if(!this.frequency(e,n))return;let i;if(this.legato&&this.zone(e)!==e)for(let c of this.voices)c.live&&c.ch===e&&c.n!==n&&(c.down||!c.pedal&&this.frame-c.off<.032*this.rate&&c.gate>.3)&&(!i||c.start>i.start)&&(i=c);if(i){i.n=n,i.down=!0,i.off=-1,i.start=this.frame,i.pedal=!1,i.poly=-1,i.vel=s,i.glide=!0;return}let m=1/0;for(let c of this.voices){if(!c.live){i=c;break}let p=(c.down?4:c.pedal?2:0)+c.gate*(.1+c.e)*(.1+c.vel);p<m&&(m=p,i=c)}i&&(i.live&&(this.steal+=i.last),i.live=i.down=!0,i.pedal=i.glide=!1,i.ch=e,i.n=n,i.vel=s,i.poly=-1,i.start=this.frame,i.off=-1,i.a=i.m=i.h=i.b=i.attack=i.last=0,i.gate=i.e=i.t=i.hit=1,i.pan=r===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,r)),i.level=l,this.targets(i),i.hz=i.target)}targets(e){let n=this.channels[e.ch],s=this.zone(e.ch),r=this.channels[s],l=n!==r,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(l?r.bend*r.range:0))/12)));let i=n.y+(l?r.y:0),m=he((e.poly>=0?e.poly:n.z)+(l?r.z:0)),c=n.vol*n.exp*(l?r.vol*r.exp:1);e.attack||(e.y=i,e.z=m,e.v=c,e.gain=e.vel),e.toY=i,e.toZ=m,e.toV=c}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,s){let r=e[0],l=r&15,a=r>>4,i=e[1]&127,m=e[2]&127,c=this.channels[l];if(a===9&&m)return this.on(l,i,m/127,n,s);if(a===8||a===9){let p;for(let g of this.voices)g.live&&g.down&&g.ch===l&&g.n===i&&(!p||p.start>g.start)&&(p=g);p&&this.off(p,a===8?m/127:.5)}else if(a===14)c.bend=((m<<7)+i-8192)/8192;else if(a===13)c.z=i/127;else if(a===10)for(let p of this.voices)p.live&&p.down&&p.n===i&&p.ch===l&&(p.poly=m/127);else if(a===11){if(i===74&&(c.y=(m-64)/64),i===2&&(this.breath=m/127),i===7&&(c.vol=m/127),i===11&&(c.exp=m/127),i===101&&(c.msb=m),i===100&&(c.lsb=m),(i===98||i===99)&&(c.msb=127),c.msb===0&&c.lsb===0&&(i===6&&(c.range=m),i===38&&(c.range=Math.floor(c.range)+m/100)),i===6&&!c.msb&&c.lsb===6&&m<=15){let p=g=>m===0?g:Math.max(0,Math.min(g,14-m));l===0&&this.zones(m,p(this.upper)),l===15&&this.zones(p(this.lower),m)}if(i===121&&(this.channels[l]=Gt(c.range),this.breath=-1),i===64&&(c.damper=m>=64),i===64||i===121||i===120||i===123)for(let p of this.voices)!p.live||l!==p.ch&&l!==this.zone(p.ch)||(i===120&&(p.live=p.down=p.pedal=!1),i===123&&p.down&&this.off(p,.5),p.pedal&&!this.channels[p.ch].damper&&!this.channels[this.zone(p.ch)].damper&&(p.pedal=!1))}}render(e,n,s=0,r=e.length){let l=this.rate,a=this.p,i=this.sm;e.fill(0,s,r),n.fill(0,s,r);let m=Math.max(0,this.breath),c=this.air,p=1-Math.exp(-3/(l*Math.max(5e-4,this.glideMs*.001)));for(let d of this.voices){if(!d.live)continue;let u=d.toY,h=d.toZ,k=d.toV;d.down&&(this.targets(d),u=d.toY,h=d.toZ,k=d.toV);let M=2**((d.n-60)/57)/l,w=Math.exp(-3*M/a.decay),S=Math.exp(-3*M/a.ring),v=Math.exp(-M/.033),A=Math.exp(-6*(.57+d.lift)/(l*a.release)),I=d.glide?p:i,j=c,P=this.breathActive;for(let W=s;W<r;W++){d.hz+=(d.target-d.hz)*I,d.y+=(u-d.y)*i,d.z+=(h-d.z)*i,d.v+=(k-d.v)*i,d.gain+=(d.vel-d.gain)*i,j+=(m-j)*i,P+=((this.breath<0?0:1)-P)*i;let O=d.hz/l,D=d.z*a.press,z=d.y*a.slide,C=j*a.breath,F=he(.78*D+.76*C),T=1-a.velocity*(1-d.gain),L=he(.47+.55*z+.29*F),R=he((.46/O-1.3)/(a.ratio+1)),q=a.body*(.2+.66*L+.7*T*(d.t+.48*d.hit)+.35*F)*he((.47/O-1)/5),ae=fe(d.a+.159155*q*fe(d.m)),Ce=he(.21+.78*L+.19*F)*a.bell,G=R*Ce*(.25+(1.02*T+1.03*T*T)*d.t+.59*T*d.hit+1.15*Math.max(0,z)+.86*F),vt=fe(d.a+.159155*G*fe(d.h)),_e=he((.46/O-2)/5)*a.strike*d.hit*T*(.33*fe(d.b)+.18*fe(2*d.a)),nt=ae*.56+vt*.44+(.05+.19*L)*a.body*fe(2*d.a)*he(.46/O-2),He=he(a.sustain+.56*F+.14*Math.max(z,0)),We=d.e+(1-d.e)*He;d.attack+=(1-d.attack)*this.fast,!d.down&&!d.pedal?d.gate*=A:d.gate+=(1-d.gate)*i;let yt=.168*a.trim*d.level*Math.sqrt(T)*(.33+.67*T)*d.attack*d.gate*d.v,$e=(1+.54*D)*(1+a.breath*(1.36*j-.86*P)),rt=(nt*We+_e)*yt*$e*he(.48/O-1);if(d.last=rt,e[W]+=rt*(1-d.pan),n[W]+=rt*(1+d.pan),d.a+=O,d.a-=Math.floor(d.a),d.m+=O*2,d.m-=Math.floor(d.m),d.h+=O*(a.ratio+a.stretch*.071)+.47*a.stretch/l,d.h-=Math.floor(d.h),d.b+=O*(3.003+3.78*a.stretch),d.b-=Math.floor(d.b),d.e*=w,d.t*=S,d.hit*=v,d.gate<1e-4){d.live=!1;break}}Math.abs(d.target-d.hz)<.01&&(d.glide=!1)}let g=this.dl,f=this.dr,x=g.length;for(let d=s;d<r;d++){this.air+=(m-this.air)*i,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*i;let u=e[d]+this.steal,h=n[d]+this.steal;this.steal*=.94;let k=this.w,M=this.phase,w=k+x-l*(.012+.0024*fe(M)),S=k+x-l*(.015+.0027*fe(M+.31)),v=w|0,A=S|0,I=g[v%x]*(1-w+v)+g[(v+1)%x]*(w-v),j=f[A%x]*(1-S+A)+f[(A+1)%x]*(S-A);this.wetL+=.31*(f[(k+x-this.tap1)%x]-this.wetL),this.wetR+=.31*(g[(k+x-this.tap2)%x]-this.wetR),g[k]=u+.56*this.wetL,f[k]=h+.51*this.wetR;let P=a.tremolo*fe(M*11);u=(u+a.shimmer*.57*I+a.space*.77*this.wetL)*(1+.44*P)*this.volume,h=(h+a.shimmer*.57*j+a.space*.77*this.wetR)*(1-.44*P)*this.volume,e[d]=u/Math.sqrt(1+u*u),n[d]=h/Math.sqrt(1+h*h),this.w=(k+1)%x,this.phase+=.39/l,this.phase>=1&&this.phase--}this.frame+=r-s}};var Xr=48,Ze=(t,e,n)=>Math.min(n,Math.max(e,Math.round(t))),Jr=t=>{let e=Ze(8192+8192*t/Xr,0,16383);return[e&127,e>>7]},Yt=(t,e,n)=>{if(!t||!t.length)return n;let s=t[0].v;for(let r of t){if(r.t>e+1e-9)break;s=r.v}return s};function Qr(t){let e=[],n=[],s=0;for(let r of[...t].sort((l,a)=>l.t-a.t)){let l=Math.max(0,r.t),a=Math.max(l+.005,r.end),i=n.findIndex(u=>u<=l+1e-8);i<0&&(i=n.length),n[i]=a;let m=1+i%15,c=e[Math.floor(i/15)]??=[],p=Ze(r.n,0,127),g=r.n-p+(r.cents??0)/100,f=(u,...h)=>c.push({time:u,data:h}),x=u=>{f(u,224+m,...Jr(g+Yt(r.bend,u,0))),f(u,176+m,74,Ze(Yt(r.slide,u,.5)*127,0,127)),f(u,208+m,Ze(Yt(r.press,u,0)*127,0,127))};x(l),c.push({time:l,data:[144+m,p,Ze(r.vel??96,1,127)],pan:r.pan,level:r.level??1});let d=new Set;for(let u of[r.bend,r.press,r.slide])for(let h of u||[])h.t>l&&h.t<a&&d.add(h.t);for(let u of[...d].sort((h,k)=>h-k))x(u);f(a,128+m,p,64),s=Math.max(s,a)}for(let r of e)r.sort((l,a)=>l.time-a.time);return{groups:e,duration:s}}function Zr(t){return(t||[]).map(e=>({time:Math.max(0,e.t),data:[176,2,Ze(e.v,0,127)]}))}var eo=()=>new Promise(t=>setTimeout(t,0));async function to(t,e,n,s,r){let l=new At(n,32);l.p=Vn(e,l.p);let a=s.length,i=t.map(g=>({...g,frame:Math.round(g.time*n)})).sort((g,f)=>g.frame-f.frame),m=new Float32Array(128),c=new Float32Array(128),p=0;for(let g=0,f=0;g<a;g+=128,f++){let x=Math.min(128,a-g),d=g+x;m.fill(0),c.fill(0);let u=0;for(;p<i.length&&i[p].frame<d;){let h=i[p++],k=Math.max(0,h.frame-g);k>u&&l.render(m,c,u,k),l.midi(h.data,h.pan,h.level),u=k}u<x&&l.render(m,c,u,x);for(let h=0;h<x;h++)s[g+h]+=m[h],r[g+h]+=c[h];f%1500===1499&&await eo()}}async function Un(t,{patch:e=Qe.Clearwater,sampleRate:n=44100,channels:s=1,tail:r=1.5,length:l,breath:a,gain:i=1,also:m}={}){let{groups:c,duration:p}=Qr(t),g=l??p+r,f=Math.max(1,Math.ceil(n*g)),x=new Float32Array(f),d=new Float32Array(f),u=Zr(a);for(let S of c)await to([...S,...u],e,n,x,d);let h=new OfflineAudioContext(s,f,n),k=h.createBuffer(2,f,n);k.getChannelData(0).set(x),k.getChannelData(1).set(d);let M=h.createBufferSource();M.buffer=k;let w=h.createGain();return w.gain.value=i,M.connect(w),w.connect(h.destination),M.start(0),m&&await m(h,h.destination),h.startRendering()}var os=Object.keys(Qe);var Oe=2*Math.PI;function et(t,{drift:e=6,seed:n=1,attack:s=.03,release:r=.06}={}){let l=Ut(n),a=Array.from({length:4},(x,d)=>({f:.15+l()*.9*(d+1)/2,ph:l()*Oe,a:e*(.6/(d+1))})),i=0,m=[];for(let x of t)i+=x.rest??0,m.push({...x,t0:i,t1:i+x.dur}),i+=x.dur;let c=i+.3,p=x=>{let d=m.findIndex(S=>x>=S.t0&&x<S.t1);if(d<0)return null;let u=m[d],h=x-u.t0,k=m[d-1],M=u.midi*100,w=u.legato&&k&&Math.abs(k.t1-u.t0)<1e-9;if(w&&u.glide&&h<u.glide){let S=.5-.5*Math.cos(Math.PI*(h/u.glide));M=k.midi*100+(M-k.midi*100)*S}if(!w&&u.scoop&&(M+=u.scoop*Math.exp(-h/(u.scoopTime??.06))),u.attackBend&&(M+=u.attackBend*Math.exp(-h/.05)),u.vib){let{rate:S,depth:v,delay:A=.2}=u.vib,I=Math.min(1,Math.max(0,(h-A)/.3));M+=v*I*Math.sin(Oe*S*h)}if(u.fall){let S=u.t1-x;S<.25&&(M-=u.fall*(1-S/.25)**2)}for(let S of a)M+=S.a*Math.sin(Oe*S.f*x+S.ph);return M},g=x=>{let d=m.findIndex(A=>x>=A.t0&&x<A.t1+r);if(d<0)return 0;for(let A=d+1;A<m.length&&m[A].t0<=x;A++)d=A;let u=m[d],h=x-u.t0,k=m[d-1],w=u.legato&&k&&Math.abs(k.t1-u.t0)<1e-9?1:Math.min(1,h/s),S=x>u.t1?Math.max(0,1-(x-u.t1)/r):1,v=u.decay?Math.exp(-h/u.decay):1;return w*S*v*(u.gain??1)},f=x=>{for(let d=m.length-1;d>=0;d--)if(x>=m[d].t1&&x<m[d].t1+r)return p(m[d].t1-1e-6);return null};return{total:c,segs:m,cents:x=>p(x)??f(x),amp:g}}var Ct=(t,e,n)=>1/Math.sqrt(1+((t*t-e*e)/(t*n))**2),Xt={a:[[730,90],[1090,110],[2440,160]],i:[[290,60],[2250,100],[3e3,170]],o:[[570,80],[840,90],[2410,160]],u:[[320,70],[870,90],[2250,150]]},tt={voice:t=>(e,n,s)=>{let r=t(s),l=0;for(let[a,i]of r)l+=Ct(e*n,a,i*1.6);return(l+.08)*e**-1.1},bass:({pluck:t=.13,weakFundamental:e=1}={})=>n=>(n===1?e:1)*Math.abs(Math.sin(Math.PI*n*t))/n,sax:()=>(t,e)=>{let n=t*e;return t**-.45*(.35+Ct(n,520,260)+.8*Ct(n,1550,700)+.3*Ct(n,2900,900))},saw:()=>t=>1/t,square:()=>t=>t%2?1/t:0};function Gn(t,e,{sampleRate:n=48e3,B:s=0,detune:r=[0],breath:l=-1/0,harmonicDecay:a=0,seed:i=7}={}){let m=Ut(i),c=Math.ceil(t.total*n),p=new Float32Array(c),g=.45*n,f=r.map(S=>({d:2**(S/1200),ph:new Float64Array(80).map(()=>m()*Oe)})),x=32,d=new Float64Array(80),u=0,h=0;for(let S=0;S<c;S+=x){let v=S/n,A=t.cents(v),I=A==null?0:440*2**((A-6900)/1200);if(I>0)for(let P=1;P<80;P++)d[P]=e(P,I,v);let j=t.amp(v);j>0&&h===0&&(u=v),h=j;for(let P=S;P<Math.min(c,S+x);P++){let W=P/n,O=t.amp(W),D=t.cents(W);if(D==null||O===0)continue;let z=440*2**((D-6900)/1200),C=0;for(let F of f){let T=z*F.d;for(let L=1;L<80;L++){let R=L*T*Math.sqrt(1+s*L*L);if(R>g)break;F.ph[L]+=Oe*R/n,F.ph[L]>Oe&&(F.ph[L]-=Oe);let q=d[L];a&&(q*=Math.exp(-(W-u)*L/a)),C+=q*Math.sin(F.ph[L])}}p[P]=C/f.length*O}}let k=0;for(let S=0;S<c;S++)k=Math.max(k,Math.abs(p[S]));let M=k>0?.5/k:1;for(let S=0;S<c;S++)p[S]*=M;if(l>-1/0){let S=.5*10**(l/20),v=0;for(let A=0;A<c;A++){let I=m()*2-1;v+=.3*(I-v),p[A]+=S*(I-v)*Math.sqrt(t.amp(A/n))}}return{x:p,sampleRate:n,truth:S=>{if(t.amp(S)<.003)return 0;let v=t.cents(S);return v==null?0:440*2**((v-6900)/1200)}}}function Kn(){let t=[{midi:57,dur:.7,scoop:-90,scoopTime:.07,vib:{rate:5.4,depth:35,delay:.25}},{midi:60,dur:.55,legato:!0,glide:.12,vib:{rate:5.6,depth:30,delay:.2}},{midi:64,dur:.9,legato:!0,glide:.16,vib:{rate:5.8,depth:55,delay:.3}},{midi:62,dur:.45,rest:.18,scoop:-60},{midi:67,dur:1.2,legato:!0,glide:.2,vib:{rate:5.2,depth:45,delay:.35},fall:150},{midi:52,dur:.8,rest:.25,scoop:-120,scoopTime:.1,vib:{rate:5,depth:25,delay:.3}}],e=[{midi:28,dur:.6,attackBend:14,decay:1.4},{midi:33,dur:.45,rest:.05,attackBend:12,decay:1.4},{midi:36,dur:.5,legato:!0,glide:.15,decay:1.6},{midi:38,dur:.4,rest:.05,attackBend:10,decay:1.2},{midi:43,dur:.7,rest:.05,attackBend:10,decay:1.2,vib:{rate:4.5,depth:18,delay:.3}},{midi:28,dur:.8,rest:.1,attackBend:16,decay:1.5}],n=[{midi:55,dur:.5,scoop:-130,scoopTime:.06},{midi:58,dur:.35,legato:!0,glide:.05},{midi:62,dur:.8,legato:!0,glide:.07,vib:{rate:5,depth:22,delay:.3}},{midi:65,dur:.3,rest:.12,scoop:-80},{midi:63,dur:.3,legato:!0,glide:.04},{midi:60,dur:1,legato:!0,glide:.06,vib:{rate:5.3,depth:28,delay:.25},fall:400},{midi:47,dur:.7,rest:.2,scoop:-100,vib:{rate:4.8,depth:20,delay:.3}}],s=[{midi:69,dur:.4},{midi:76,dur:.5,legato:!0,glide:.09},{midi:81,dur:.8,legato:!0,glide:.09,vib:{rate:6.5,depth:50,delay:.15}},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:79,dur:.12,legato:!0,glide:.01},{midi:81,dur:.12,legato:!0,glide:.01},{midi:84,dur:.6,legato:!0,glide:.12,vib:{rate:7,depth:70,delay:.1}},{midi:93,dur:.5,legato:!0,glide:.25},{midi:57,dur:.6,rest:.2}],r=l=>l<2.2?Xt.a:l<3.6?Xt.i:Xt.o;return[{id:"voice",label:"Solo voice (formants a, i, o)",preset:"voice",ph:et(t,{drift:6,seed:11}),timbre:tt.voice(r),opts:{breath:-32}},{id:"bass",label:"Electric bass (plucked, stretched)",preset:"bass",ph:et(e,{drift:2,seed:12,attack:.004,release:.05}),timbre:tt.bass(),opts:{B:15e-5,harmonicDecay:6}},{id:"bass-weak",label:"Electric bass, weak fundamental",preset:"bass",ph:et(e,{drift:2,seed:12,attack:.004,release:.05}),timbre:tt.bass({weakFundamental:.12}),opts:{B:15e-5,harmonicDecay:6}},{id:"sax",label:"Saxophone (bright reed, breath)",preset:"sax",ph:et(n,{drift:5,seed:13}),timbre:tt.sax(),opts:{breath:-26}},{id:"lead-saw",label:"Synth lead (7-voice detuned saw)",preset:"lead",ph:et(s,{drift:0,seed:14,attack:.005}),timbre:tt.saw(),opts:{detune:[-18,-11,-5,0,5,11,18]}},{id:"lead-square",label:"Synth lead (square)",preset:"lead",ph:et(s,{drift:0,seed:15,attack:.005}),timbre:tt.square(),opts:{}}]}var Yn=`/**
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
`,Xn={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var Zt="enkerli.prefs.v1",Tt="enkerli.theme",Jt="enkerli:prefs",bt=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Qn=Object.freeze(Object.fromEntries(Object.entries(bt).map(([t,e])=>[t,e[0]]))),mt=()=>{try{return globalThis.localStorage??null}catch{return null}},gt=null,Et=null;function en(){try{let t=mt();if(!t)return gt?{...gt}:{};let e=t.getItem(Zt),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return gt?{...gt}:{}}}function Zn(t){gt={...t};try{mt()?.setItem(Zt,JSON.stringify(t))}catch{}}function er(){try{let t=mt(),e=t?t.getItem(Tt):Et;return e==="light"||e==="dark"?e:null}catch{return Et}}function no(t){Et=t==="light"||t==="dark"?t:null;try{Et?mt()?.setItem(Tt,t):mt()?.removeItem(Tt)}catch{}}var tn=(t,e)=>bt[t]?.includes(e)??!1;function ue(){let t=en(),e={...Qn};for(let s of Object.keys(bt))tn(s,t[s])&&(e[s]=t[s]);let n=er();return n&&(e.colorScheme=n),e}function Ft(t={}){let e=en(),n={};for(let[r,l]of Object.entries(t))tn(r,l)&&(e[r]=l,n[r]=l);"colorScheme"in n&&no(n.colorScheme),Zn(e);let s=ue();return Qt(s),nr(n),s}function tr(){return Ft({...Qn})}function ro(){let t=en();if(tn("colorScheme",t.colorScheme))return!1;let e=er();return e?(t.colorScheme=e,Zn(t),!0):!1}var oo=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function xt(t=ue()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:oo("(prefers-color-scheme: dark)")?"dark":"light"}function $t(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function Qt(t=ue(),e=globalThis.document?.documentElement){e&&($t(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),$t(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),$t(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),$t(e,"data-es-motion",t.motion==="system"?null:t.motion))}function nr(t){try{globalThis.dispatchEvent?.(new CustomEvent(Jt,{detail:{...t}}))}catch{}}var Jn=!1;function rr(){ro(),Qt(),!(Jn||typeof globalThis.addEventListener!="function")&&(Jn=!0,globalThis.addEventListener("storage",t=>{t.key!==Zt&&t.key!==Tt&&t.key!==null||(Qt(),nr(ue()))}))}function or(t){let e=()=>t(ue());return globalThis.addEventListener?.(Jt,e),()=>globalThis.removeEventListener?.(Jt,e)}var so="mtilt:first-sounds:seen",sr="mtilt:first-sounds:nudge-closed",ao=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,ar=()=>{try{return globalThis.localStorage??null}catch{return null}};function io(t,e=ar()){if(!t||!/^https?:$/.test(t.protocol)||!ao.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(so)||e?.getItem(sr))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function ir(t,{location:e=globalThis.location,store:n=ar()}={}){let s=io(e,n);if(!s||!t||!globalThis.document)return null;let r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";let l=document.createElement("a");l.className="es-btn es-small",l.href=s,l.textContent="New here? First sounds",l.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(sr,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(l,a),t.appendChild(r),r}var lo={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},lr={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},co=0,dr='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',po='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function _(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.innerHTML=n),s}function cr({label:t,kind:e,ports:n,selectedId:s,sysex:r,noneOption:l,onSelect:a}){let i=n.some(f=>f.id===s),m=n.length>0&&(l?i:!0),c=_("div","es-device-select");c.dataset.state=n.length?m?"connected":"available":"empty";let p=_("div","es-device-select-head");p.append(_("span","es-device-icon",dr),Object.assign(_("span","es-device-name"),{textContent:t}));let g=_("span","es-device-status");if(g.append(_("span","es-device-led")),g.append(document.createTextNode(n.length&&m?r?"Connected \xB7 SysEx":"Connected":"None")),p.append(g),c.append(p),n.length){let f=_("select","es-control");f.setAttribute("aria-label",t);let x=(d,u)=>Object.assign(document.createElement("option"),{textContent:d,value:u});l&&f.append(x(l,""));for(let d of n)f.append(x(d.name,d.id));f.value=i?s:"",f.addEventListener("change",()=>a?.(f.value||null)),c.append(f)}else c.append(_("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return c}function ho(t,{onColorScheme:e,onSpacing:n}={}){let s=`es-display-panel-${t}`,r=_("div","pop-anchor es-display"),l=_("button","es-btn es-small es-display-toggle");l.id="display-toggle",l.type="button",l.setAttribute("aria-expanded","false"),l.setAttribute("aria-controls",s),l.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=_("div","es-popover es-prefs");a.id=s,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${s}-title`);let i=_("div","pop-head"),m=_("span","es-eyebrow es-prefs-title");m.id=`${s}-title`,m.textContent="Display and play",i.append(m),a.append(i);let c={};for(let[w,S]of Object.entries(bt)){let v=lo[w],A=_("fieldset","es-prefs-field"),I=_("legend","es-prefs-legend");I.textContent=v.legend,A.append(I);let j=_("div","es-prefs-choices");c[w]={};for(let P of S){let W=_("label","es-prefs-choice"),O=_("input");O.type="radio",O.name=`es-pref-${w}-${t}`,O.value=P,O.addEventListener("change",()=>{O.checked&&(Ft({[w]:P}),x(),w==="colorScheme"&&e?.(xt()),w==="spacing"&&n?.(P))});let D=_("span","es-prefs-choice-text");D.textContent=v[P],W.append(O,D),j.append(W),c[w][P]={input:O,text:D}}if(A.append(j),lr[w]){let P=_("p","es-prefs-hint");P.id=`${s}-${w}-hint`,P.textContent=lr[w],A.setAttribute("aria-describedby",P.id),A.append(P)}a.append(A)}let p=_("div","es-prefs-foot"),g=_("p","es-prefs-note");g.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let f=_("button","es-btn es-small es-prefs-reset");f.type="button",f.textContent="Reset to System",f.addEventListener("click",()=>{let w=ue(),S=tr();x(),w.colorScheme!==S.colorScheme&&e?.(xt()),w.spacing!==S.spacing&&n?.(S.spacing)}),p.append(g,f),a.append(p),r.append(l,a);function x(){let w=ue();for(let[v,A]of Object.entries(c))for(let[I,{input:j}]of Object.entries(A))j.checked=w[v]===I;let S=c.colorScheme.system.text;S.textContent=`System (${xt({...w,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function d(){a.style.left="0",a.style.right="auto";let w=a.getBoundingClientRect?.(),S=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!w||!S||!w.width)return;let v=8,A=0;w.right>S-v&&(A=S-v-w.right),w.left+A<v&&(A=v-w.left),A&&(a.style.left=`${A}px`)}function u(){x(),a.hidden=!1,l.setAttribute("aria-expanded","true"),d()}function h({focus:w=!0}={}){a.hidden||(a.hidden=!0,l.setAttribute("aria-expanded","false"),w&&l.focus())}l.addEventListener("click",()=>a.hidden?u():h({focus:!1})),r.addEventListener("focusout",w=>{!a.hidden&&w.relatedTarget&&!r.contains(w.relatedTarget)&&h({focus:!1})});let k=or(()=>x()),M=()=>{a.hidden||d()};return globalThis.addEventListener?.("resize",M),x(),{anchor:r,isOpen:()=>!a.hidden,open:u,close:h,sync:x,destroy(){k(),globalThis.removeEventListener?.("resize",M)}}}function pr(t,e={}){let n={...e},s=++co,r=_("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),t.appendChild(r),ir(t);let l=null,a=()=>{l?.remove(),l=null},i=ho(s,{onColorScheme:f=>n.onThemeChange?.(f),onSpacing:f=>m(f)});r.append(i.anchor);function m(f,x=!1){let d=n.densityTarget;d&&(f==="compact"?d.classList.add("es-dense"):x||d.classList.remove("es-dense"))}m(ue().spacing,!0);let c=f=>{l&&!r.contains(f.target)&&a(),i.isOpen()&&!i.anchor.contains(f.target)&&i.close({focus:!1})},p=f=>{if(f.key==="Escape"&&(a(),i.isOpen())){let x=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:x})}};document.addEventListener("mousedown",c,!0),document.addEventListener("keydown",p);function g(){a();for(let f of[...r.children])f!==i.anchor&&f.remove();if(n.midi){let f=n.midi,x=f.inputs??null,d=f.outputs??null,u=(x?.length??0)+(d?.length??0),h=f.native?"connected":f.unavailable?"unavailable":u>0?"connected":"none",k=_("div","pop-anchor"),M=_("button","es-btn es-small midi-chip");M.id="midi-chip",M.dataset.state=h,M.title="MIDI devices",M.setAttribute("aria-haspopup","dialog"),M.setAttribute("aria-expanded","false"),M.innerHTML=`<span class="midi-led"></span>${dr}${f.native?"MIDI \xB7 native":f.unavailable?"No Web MIDI":`MIDI \xB7 ${u}`}`,M.addEventListener("click",()=>{if(l){a(),M.setAttribute("aria-expanded","false");return}l=_("div","es-popover"),l.setAttribute("role","dialog"),l.setAttribute("aria-label","MIDI devices");let w=_("div","pop-head");w.append(_("span","es-eyebrow","MIDI Devices")),f.badge&&w.append(_("span","feat-badge standalone",f.badge)),l.append(w);let S=_("div","es-device-bar");if(f.native)S.append(_("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(f.unavailable){let A=_("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");A.style.borderColor="var(--es-danger)",S.append(A)}else x&&S.append(cr({label:"MIDI In",kind:"in",ports:x,selectedId:f.selectedInId,sysex:f.sysex,onSelect:f.onSelectIn})),d&&S.append(cr({label:"MIDI Out",kind:"out",ports:d,selectedId:f.selectedOutId,sysex:f.sysex,noneOption:f.noneOption,onSelect:f.onSelectOut}));l.append(S),k.append(l);let v=l.getBoundingClientRect?.();v&&v.left<8&&(l.style.right="auto",l.style.left="0"),M.setAttribute("aria-expanded","true")}),k.append(M),r.append(k)}if(n.library){let f=_("button","es-btn es-small");f.id="library-toggle",f.title="Your saved things",f.setAttribute("aria-haspopup","dialog"),f.innerHTML=`${po}Library${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,f.addEventListener("click",()=>n.library.onToggle?.()),r.append(f)}if(n.build){let f=_("span","es-btn es-small es-build-chip");f.id="build-chip",f.title="Build id",f.setAttribute("aria-label",`Build ${n.build}`),f.style.cursor="default",f.style.pointerEvents="none",f.style.opacity="0.75",f.textContent=n.build,r.append(f)}}return g(),{root:r,update(f={}){n={...n,...f},g()},destroy(){i.destroy(),document.removeEventListener("mousedown",c,!0),document.removeEventListener("keydown",p),r.remove()}}}function hr(){rr()}var nn="mtilt:handoff:";var rn=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]}});function on(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function sn(t=globalThis){try{return t.localStorage??null}catch{return null}}function fo(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function uo(t){let e=atob(t),n=new Uint8Array(e.length);for(let s=0;s<e.length;s++)n[s]=e.charCodeAt(s);return n}function go(t=sn(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let s=t.key(n);if(!(!s||!s.startsWith(nn)))try{e-(JSON.parse(t.getItem(s)).at??0)>36e5&&t.removeItem(s)}catch{t.removeItem(s)}}}function mo(t,e,{store:n=sn(),now:s=Date.now(),base:r=globalThis.location?.href}={}){let l=rn[t];if(!l)return{ok:!1,reason:`There is no piece called ${t}.`};if(!l.reads.includes(e.kind))return{ok:!1,reason:`${l.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};go(n,s);let a=s.toString(36)+Math.random().toString(36).slice(2,7),i={v:1,id:a,to:t,at:s,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?i.b64=fo(e.bytes):i.text=e.text??"";try{n.setItem(nn+a,JSON.stringify(i))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let m=r?new URL(`../${l.slug}/#handoff=${a}`,r).href:`../${l.slug}/#handoff=${a}`;return{ok:!0,id:a,url:m}}function fr(t,e,{saveFile:n,open:s=l=>globalThis.open?.(l,"_blank"),shell:r=on()}={}){let l=rn[t];if(!l)return{ok:!1,text:`There is no piece called ${t}.`};if(r)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Saved ${e.name} as ${e.filename} \xB7 open it in ${l.name}`}):{ok:!1,text:`Save it as a file, then open the file in ${l.name}.`};let a=mo(t,e);return a.ok?(!s(a.url)&&globalThis.location&&(globalThis.location.href=a.url),{ok:!0,id:a.id,url:a.url,text:`Opened a copy of ${e.name} in ${l.name} \xB7 the original stays here`}):{ok:!1,text:a.reason}}function ur(t,{store:e=sn(),loc:n=globalThis.location,history:s=globalThis.history}={}){let r=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!r||!e)return null;let l=nn+r[1],a=null;try{a=JSON.parse(e.getItem(l))}catch{a=null}e.removeItem(l);try{s?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}if(!a||a.to!==t)return null;let i=a.b64!=null?uo(a.b64):new TextEncoder().encode(a.text??""),m={name:a.filename,type:a.mime,size:i.length,text:async()=>new TextDecoder().decode(i),arrayBuffer:async()=>i.buffer.slice(i.byteOffset,i.byteOffset+i.byteLength)};return{from:a.from,fromName:rn[a.from]?.name??a.from,kind:a.kind,name:a.name,detail:a.detail,filename:a.filename,mime:a.mime,file:m}}var bo=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"}}),xo={play:"Play",study:"Study"},vo=`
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
`;function V(t,e,n){let s=document.createElement(t);return e&&(s.className=e),n!=null&&(s.textContent=n),s}function yo(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=Yn+`
`+vo,t.head.appendChild(e)}function gr(t={}){let e=globalThis.document,n={...bo[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...wo(t,["name","kind","side"])},s=t.shell??on();yo(e);try{hr()}catch{}let r=V("div","mtf es-app");r.dataset.app=t.app,r.dataset.side=n.side,r.dataset.context=s?"shell":"site";let l=V("header","mtf-head es-shellbar"),a=V("div","brand"),i=V("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=Xn[n.icon]??"";let m=V("div"),c=V("h1","nm",n.name);c.style.margin="0",m.append(c,V("div","k",[n.kind,xo[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,m);let p=V("div","mtf-current");p.setAttribute("aria-label","Now open");let g=V("span","mtf-cur-label"),f=V("span","mtf-dot");f.hidden=!0,f.title="Changed since you chose it",f.setAttribute("role","img"),f.setAttribute("aria-label","changed");let x=V("span","mtf-cur-detail");p.append(g,f,x);let d=V("div","mtf-slot"),u=V("div","mtf-cont");u.hidden=!0;let h=V("button","es-btn","Continue with\u2026");h.type="button",h.setAttribute("aria-haspopup","true"),h.setAttribute("aria-expanded","false");let k=V("div","mtf-menu");k.hidden=!0,k.setAttribute("role","group"),k.setAttribute("aria-label","Continue with another piece");let M=`mtf-menu-${t.app}`;k.id=M,h.setAttribute("aria-controls",M),u.append(h,k);let w=V("div","mtf-cluster");l.append(a,p,d,u,w);let S=V("div","mtf-status");S.setAttribute("role","group"),S.setAttribute("aria-label","Where sound and time come from");let v=V("main","mtf-body");v.id="mtf-body";let A=V("footer","mtf-foot"),I=V("p","mtf-msg");I.setAttribute("role","status"),I.setAttribute("aria-live","polite"),I.dataset.idle=t.idle??"";let j=V("div","mtf-actions");if(A.append(I,j),r.append(l,S,v,A),t.content)v.append(t.content);else for(let C of[...e.body.childNodes])C.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(C.tagName)||v.append(C);e.body.prepend(r);for(let C of v.querySelectorAll("h1"))C.closest(".mtf-keep-h1")||(C.setAttribute("role","heading"),C.setAttribute("aria-level","2"));let P=null;try{P=pr(w,{midi:t.midi??null,library:t.library??null,densityTarget:r})}catch{}let W=[],O=C=>{k.hidden=!0,h.setAttribute("aria-expanded","false"),C&&h.focus()};h.addEventListener("click",()=>{if(!k.hidden)return O(!1);D(),k.hidden=!1,h.setAttribute("aria-expanded","true"),k.querySelector("button:not(:disabled)")?.focus()}),k.addEventListener("keydown",C=>{let F=[...k.querySelectorAll("button:not(:disabled)")],T=F.indexOf(e.activeElement);C.key==="Escape"?(C.preventDefault(),O(!0)):C.key==="ArrowDown"?(C.preventDefault(),F[(T+1)%F.length]?.focus()):C.key==="ArrowUp"&&(C.preventDefault(),F[(T-1+F.length)%F.length]?.focus())}),e.addEventListener("mousedown",C=>{!k.hidden&&!u.contains(C.target)&&O(!1)},!0);function D(){k.replaceChildren();for(let C of W){let F=typeof C.unavailable=="function"?C.unavailable():C.unavailable,T=V("button","es-btn");T.type="button";let L=s&&C.shellLabel?C.shellLabel:C.label;T.append(V("span",null,L));let R=F||(s?C.shellNote??C.note:C.note);R&&T.append(V("small",null,R)),T.disabled=!!F,T.addEventListener("click",async()=>{O(!0);try{let q=await C.run();q?.text&&z.confirm(q.text)}catch(q){z.say(q?.message||String(q))}}),k.append(T)}}let z={root:r,head:l,slot:d,body:v,status:S,foot:A,shell:s,cluster:P,setCurrent({label:C="",detail:F="",changed:T=!1}={}){g.textContent=C,x.textContent=F,f.hidden=!T},setStatus(C={}){S.replaceChildren();for(let[F,T]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let L=C[F];if(L==null||L==="")continue;let R=typeof L=="string"?{text:L}:L,q=V(R.open?"button":"span","it");if(R.open&&(q.type="button",q.addEventListener("click",R.open)),R.on!=null){let ae=V("span","led"+(R.on?" on":""));ae.setAttribute("aria-hidden","true"),q.append(ae)}(T||R.word)&&q.append(V("b",null,R.word??T)),q.append(V("span",null,R.text)),S.append(q)}},setContinue(C=[]){W=C,u.hidden=!C.length,k.hidden||D()},say(C){j.replaceChildren(),I.textContent="",I.textContent=C??""},confirm(C,F=[]){z.say(C);for(let T of F){let L=V("button","es-btn es-small",T.label);L.type="button",L.addEventListener("click",()=>{T.run(),T.once!==!1&&L.remove()}),j.append(L)}},arrival(C,F=[]){v.querySelector(".mtf-arrival")?.remove();let T=V("div","mtf-arrival");T.setAttribute("role","region"),T.setAttribute("aria-label","What arrived"),T.append(V("p",null,C));for(let R of F){let q=V("button","es-btn es-small",R.label);q.type="button",q.addEventListener("click",()=>{R.run?.(),R.close!==!1&&T.remove()}),T.append(q)}let L=V("button","es-btn es-small","Close");return L.type="button",L.addEventListener("click",()=>T.remove()),T.append(L),v.prepend(T),T}};return z}function wo(t,e){let n={};for(let s of e)t[s]!=null&&(n[s]=t[s]);return n}var an=.02,ko=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],ee=t=>{let e=Math.round(t),n=Math.round((t-e)*100);return`${ko[(e%12+12)%12]}${Math.floor(e/12)-1}${n?n>0?` +${n}\xA2`:` \u2212${-n}\xA2`:""}`},mr=t=>440*2**((t-69)/12),Mo={c:0,d:2,e:4,f:5,g:7,a:9,b:11};function It(t){let e=String(t??"").trim().replace(/−/g,"-").replace(/,/g,".");if(!e)return null;let n=null,s=/^(\d+(?:\.\d+)?)\s*(?:hz)?$/i.exec(e);if(s)n=Number(s[1]);else{let r=/^([a-g])\s*([#♯b♭]?)\s*(-?\d)\s*(?:([+-])\s*(\d+(?:\.\d+)?)\s*(?:¢|c|cents?)?)?$/i.exec(e);if(!r)return null;let l=r[2]==="#"||r[2]==="\u266F"?1:r[2]==="b"||r[2]==="\u266D"?-1:0,a=r[4]?(r[4]==="-"?-1:1)*Number(r[5]):0,i=12*(Number(r[3])+1)+Mo[r[1].toLowerCase()]+l+a/100;n=mr(i)}return n>=20&&n<=5e3?{hz:n,midi:U(n)}:null}function br(t,e,n=1/0){return!Number.isFinite(t)||!Number.isFinite(e)?{ok:!1,message:"Type a start and an end, in seconds."}:(t<0&&(t=0),e>n&&(e=n),t>=e?{ok:!1,message:"The start must come before the end."}:e-t<an-1e-9?{ok:!1,message:`A passage needs at least 20 ms (0.02 s): anything shorter is taken as a stray tap, and holds too few cycles to hear a pitch in. This one lasts ${Math.round((e-t)*1e3)} ms.`}:{ok:!0,t0:t,t1:e})}function Lt(t){if(!t)return[];let e=t.hop/t.sampleRate;return Je(t).map((n,s)=>{let r=[];for(let m=n.start;m<n.end;m++)r.push(U(t.hz[m]));r.sort((m,c)=>m-c);let l=r[Math.floor(r.length*.02)],a=r[Math.min(r.length-1,Math.floor(r.length*.98))],i=n.t1+e;return{n:s+1,t0:n.t0,t1:i,dur:i-n.t0,low:l,high:a}})}function ln(t){let e=Math.round(t.low)===Math.round(t.high)?`around ${ee(Math.round(t.low))}`:`from ${ee(Math.round(t.low))} to ${ee(Math.round(t.high))}`;return`Phrase ${t.n}, ${t.t0.toFixed(2)} to ${t.t1.toFixed(2)} s, ${t.dur.toFixed(2)} s, ${e}`}var Re=(t,e)=>Math.max(0,Math.min(t.t.length-1,Math.round(e*t.sampleRate/t.hop)));function cn(t,e,n={kind:"grid"},s=null){let r=Re(t,e),l=t.hz[r],a=`${e.toFixed(3)} s`;if(!(l>0))return`${a} \xB7 silent`;let i=U(l),m="";if(n.kind==="grid"){let g=Math.round(i),f=Math.round((i-g)*100);m=` \xB7 ${ee(g)} ${f===0?"exactly":f>0?`+${f} cents`:`\u2212${-f} cents`}`}else n.kind==="drone"&&Number.isFinite(n.midi)&&(m=` \xB7 ${(Math.round((i-n.midi)*100)%1200+1200)%1200} cents above the drone's ${ee(Math.round(n.midi)).replace(/-?\d+$/,"")}`);let c=s?s(t.t[r]):0,p=c>0?` (true pitch ${c.toFixed(2)} Hz, ${ee(U(c))})`:"";return`${a} \xB7 ${l.toFixed(2)} Hz${m}${p}`}function xr(t,e,n){let s=Re(t,e),r=Math.max(s+1,Math.min(t.t.length,Re(t,n)+1)),l=t.t[s];return{...t,t:Float64Array.from(t.t.subarray(s,r),a=>a-l),hz:t.hz.slice(s,r),prob:t.prob.slice(s,r),db:t.db.slice(s,r),offset:l}}function vr(t,e=10){let n=0,s=0;for(let r of t.hz)if(r>0){n++;let l=U(r);Math.abs(l-Math.round(l))*100<e&&s++}return n?s/n:null}var Be=(t,e)=>`${t.toFixed(2)}\u2013${e.toFixed(2)} s (${(e-t).toFixed(2)} s)`;function Ae(t){let e=t.silent?"nothing sounds":t.sound?"something sounds":t.octave?`an octave ${t.octave<0?"lower":"higher"}`:t.midi!=null?`at ${ee(t.midi)} (${mr(t.midi).toFixed(1)} Hz)`:"changed";return`${t.t0.toFixed(2)}\u2013${t.t1.toFixed(2)} s: ${e}`}var qe=.3,zo=.01,So=.1;function yr(t){let e=o=>document.getElementById(o),n=t.frame??gr({app:"trace",idle:"Open a recording or pick a test line to begin."}),s=!!n.shell;n.slot.append(e("source"));let r=null,l="",a=null,i=null,m=null,c={t0:0,t1:1},p=0,g=null,f=null,x=[],d=[],u=null,h=null,k=!1,M="both",w="whole",S=!1,v="after",A={kind:"grid",midi:null},I=null,j=[],P={start:0,from:0,len:0,loop:!1,offset:0,on:!1},W=null,O="none",D=0,z=!1,C=null;try{C=JSON.parse(globalThis.localStorage?.getItem("trace.profile")??"null")}catch{C=null}let F=o=>{e("cursorSay").textContent="",e("cursorSay").textContent=o},T=o=>{e("status").textContent=o,e("emptyStatus").textContent=e("result").hidden?o:""},L=()=>r?r.x.length/r.sampleRate:a?a.t[a.t.length-1]+a.hop/a.sampleRate:1,R=()=>{let o=Number(e("fmin").value)||void 0,b=Number(e("fmax").value)||void 0,$={preset:e("preset").value,fMin:o,fMax:b};return e("useProfile").checked&&C&&($.profile=C,delete $.fMin,delete $.fMax),$};function q(){if(s){let o=z?{text:"The track \xB7 recording",on:!0}:O==="file"?{text:`Audio file \xB7 ${r?.name??""}`}:O==="track"||D>0?{text:`The track \xB7 ${(r&&O==="track"?L():D).toFixed(1)} s recorded`}:O==="demo"?{text:`Test line \xB7 ${l}`}:{text:"The track \xB7 press Record the track"};n.setStatus({input:o,output:"Passes audio through",clock:"Host"})}else n.setStatus({input:O==="file"?`Audio file \xB7 ${r?.name??""}`:O==="demo"?`Test line \xB7 ${l}`:O==="kept"?`Kept curve \xB7 ${l}`:"No recording yet",output:"This browser"})}function ae(){if(!a){n.setCurrent({label:"",detail:""});return}let o=Lt(a).length;n.setCurrent({label:l,detail:`${L().toFixed(1)} s \xB7 ${o} phrase${o===1?"":"s"}${x.length?` \xB7 ${x.length} correction${x.length===1?"":"s"}`:""}`,changed:x.length>0})}let Ce=o=>{let b=De[o];e("fmin").value=b.fMin,e("fmax").value=b.fMax};Ce("any");function G(){let o=e("preset"),b=o.options[o.selectedIndex]?.textContent.replace(/ \(.*\)$/,"")??"",$=e("useProfile").checked&&C;e("settingsSum").textContent=$?`${b}, learned settings \u201C${C.name}\u201D`:`${b}, ${e("fmin").value} to ${e("fmax").value} Hz`,e("profileName").textContent=$?C.name:"the defaults",e("profileName2").textContent=C?.name??"none yet"}e("preset").onchange=()=>{Ce(e("preset").value),G(),r&&We()},e("fmin").onchange=e("fmax").onchange=G;let vt=Kn();for(let o of vt){let b=document.createElement("option");b.value=o.id,b.textContent=o.label,e("demo").append(b)}e("demo").onchange=()=>{let o=vt.find($=>$.id===e("demo").value);if(!o)return;let b=Gn(o.ph,o.timbre,o.opts);e("preset").value=o.preset,Ce(o.preset),He({x:b.x,sampleRate:b.sampleRate,name:`${o.id}.wav`},b.truth,`${o.label.replace(/ \(.*\)$/,"")} test line`,"demo")};async function dn(o){I??=new AudioContext;let b=await I.decodeAudioData(await o.arrayBuffer()),$=new Float32Array(b.length);for(let E=0;E<b.numberOfChannels;E++){let y=b.getChannelData(E);for(let B=0;B<$.length;B++)$[B]+=y[B]/b.numberOfChannels}return{x:$,sampleRate:b.sampleRate,name:o.name||"recording"}}async function _e(o){T(`Opening ${o.name}\u2026`);try{let b=await dn(o);e("demo").value="",He(b,null,b.name.replace(/\.[^.]+$/,""),"file")}catch(b){T(`Couldn't open ${o.name}: ${b.message}`)}}e("files").onchange=()=>{e("files").files[0]&&_e(e("files").files[0])},t.openFiles&&(e("filesLabel").hidden=!0,e("chooseSound").hidden=!1,e("chooseSound").onclick=()=>t.openFiles(_e));let nt=n.body;nt.addEventListener("dragover",o=>{o.preventDefault(),(e("result").hidden?e("empty"):e("view")).classList.add("over")}),nt.addEventListener("dragleave",()=>{e("empty").classList.remove("over"),e("view").classList.remove("over")}),nt.addEventListener("drop",o=>{o.preventDefault(),e("empty").classList.remove("over"),e("view").classList.remove("over"),o.dataTransfer?.files?.[0]&&_e(o.dataTransfer.files[0])}),t.capture&&(e("captureBox").hidden=!1,e("captureNote").hidden=!1,e("capture").onclick=async()=>{if(z=!z,e("capture").setAttribute("aria-pressed",String(z)),e("capture").textContent=z?"Stop and trace":"Record the track",q(),z){t.capture.start(),n.say("Recording the track\u2026 play it in the host, then press Stop and trace.");return}let o=await t.capture.stop();if(!o||!o.channels?.length||!o.channels[0].length){n.say("Nothing reached the plug-in while it recorded."),q();return}let b=o.channels[0].length,$=new Float32Array(b);for(let E of o.channels)for(let y=0;y<b;y++)$[y]+=E[y]/o.channels.length;D=b/o.sampleRate,He({x:$,sampleRate:o.sampleRate,name:"track.wav"},null,"The track","track")});function He(o,b,$,E){Le(),r=o,i=b,l=$??o.name,O=E??"file",x=[],d=[],m=null,g=null,f=null,h=null,u=null,p=0,e("selStart").value="",e("selEnd").value="",e("selMsg").textContent="",e("compareRow").hidden=!0,e("previewNote").textContent="",ye("fixKind","fix",""),e("pitchRow").hidden=!0,Ee("whole"),e("retrace").disabled=!1,q(),We({fresh:!0})}e("retrace").onclick=()=>{m=null,We()};function We({fresh:o=!1}={}){if(!r)return;let b=r.x.length/r.sampleRate;k=!0,ne(),T(`Tracing ${l} (${b.toFixed(1)} s)\u2026`),setTimeout(()=>{let $=performance.now(),E=R();(!x.length||!m)&&(m=Ne(r.x,r.sampleRate,E)),a=x.length?Ne(r.x,r.sampleRate,{...E,hints:x}):m,k=!1,o&&(c={t0:0,t1:Math.max(.5,b)}),yt(),T(`Traced ${l}: ${b.toFixed(1)} s in ${((performance.now()-$)/1e3).toFixed(1)} s.`),$e()},30)}function yt(){e("empty").hidden=!0,e("result").hidden=!1,e("legend").textContent=i?"Solid thin line: the trace. Wide dashed line: the test line's true pitch. Shaded with edges: the passage; hatched: corrections applied; the vertical line with a notch is the cursor.":"Solid line: the trace. Shaded with edges: the passage; hatched: corrections applied; the vertical line with a notch is the cursor.",ot(),Pt(),Ue(),ae(),q(),G(),ne(),ze(),Y(),be()}function $e(){a&&t.remember?.({name:r?.name??l??"kept take",preset:e("preset").value,curve:ht(a,{source:r?.name}),profile:C})}function rt(o,b="kept take"){Le(),a=Pn(o),i=null,r=null,m=null,x=[],d=[],g=null,h=null,p=0,l=b,O="kept",c={t0:0,t1:Math.max(.5,L())},Ee("whole"),yt(),T(`Showing ${b}, kept with the project. Bring the recording again to hear it or correct it.`)}function ot(){let o=Fn(a),b=En(a),$=Lt(a),E=[];if(!o)E.push("<p>Nothing pitched was found. Open <b>Settings</b> below to choose another <b>What is it?</b> or widen the range.</p>"),e("found").textContent="Nothing pitched found.";else{let y=`from ${ee(Math.round(o.low))} to ${ee(Math.round(o.high))}`;if(e("found").textContent=`${$.length} phrase${$.length===1?"":"s"} \xB7 ${y}.`,E.push(`<p><b>${$.length} phrase${$.length===1?"":"s"}</b>, ${y}, centred on ${ee(o.middle)}.</p>`),b?E.push(`<p><b>Vibrato</b>, clearest from ${b.t0.toFixed(1)} to ${b.t1.toFixed(1)} s: ${b.rate.toFixed(1)} times a second, about \xB1${b.depth.toFixed(0)} cents.</p>`):E.push("<p>No steady vibrato anywhere.</p>"),A.kind==="grid"){let B=vr(a);E.push(`<p>Against the semitone grid: <b>${Math.round(B*100)}%</b> of the time it sits within 10 cents of an equal-tempered note; the rest is movement between notes, or another tuning. A reference, not a score.</p>`)}else A.kind==="drone"&&E.push(`<p>Read against a drone on ${Number.isFinite(A.midi)?ee(Math.round(A.midi)):"(type a note)"}: the dashed lines mark the drone in each octave, and the cursor reads cents above it.</p>`)}e("words").innerHTML=E.join("")}e("reference").onchange=()=>{let o=e("reference").value;e("droneBox").hidden=o!=="drone",A={kind:o,midi:It(e("drone").value)?.midi??null},a&&(ot(),Y(),be())},e("drone").onchange=()=>{A.midi=It(e("drone").value)?.midi??null,a&&(ot(),Y(),be())};let ge=[],me=-1;function Pt(){ge=Lt(a);let o=e("phrases");o.replaceChildren();for(let b of ge){let $=document.createElement("div");$.setAttribute("role","option"),$.id=`ph-${b.n}`,$.setAttribute("aria-label",ln(b)),$.setAttribute("aria-selected","false");let E=ee(Math.round(b.low)),y=ee(Math.round(b.high));for(let[B,X]of[["n",String(b.n)],["",`${b.t0.toFixed(2)} s`],["",`${b.t1.toFixed(2)} s`],["",`${b.dur.toFixed(2)} s`],["sp",E===y?`around ${E}`:`${E} to ${y}`]]){let oe=document.createElement("span");B&&(oe.className=B),oe.textContent=X,$.append(oe)}$.addEventListener("click",()=>Te(b.n-1)),$.addEventListener("dblclick",()=>{Te(b.n-1),pn()}),o.append($)}if(!ge.length){let b=document.createElement("p");b.className="note",b.textContent="No phrases: nothing pitched was found.",o.append(b)}me=-1,o.removeAttribute("aria-activedescendant"),Nt()}function Nt(){for(let o of ge){let b=e(`ph-${o.n}`);if(!b)continue;let $=!!g&&Math.abs(g.t0-o.t0)<1e-6&&Math.abs(g.t1-o.t1)<1e-6;b.setAttribute("aria-selected",String($)),b.classList.toggle("cur",o.n-1===me)}}function Te(o){if(!ge.length)return;me=Math.max(0,Math.min(ge.length-1,o));let b=ge[me];e("phrases").setAttribute("aria-activedescendant",`ph-${b.n}`),e(`ph-${b.n}`)?.scrollIntoView?.({block:"nearest"}),p=b.t0,wt(b.t0,b.t1,{quiet:!0}),F(ln(b))}function pn(){let o=ge[me];o&&at({which:M,from:o.t0,to:o.t1,loop:S})}e("phrases").addEventListener("keydown",o=>{if(o.key==="ArrowDown")Te(me+1);else if(o.key==="ArrowUp")Te(me<0?0:me-1);else if(o.key==="Home")Te(0);else if(o.key==="End")Te(ge.length-1);else if(o.key==="Enter"||o.key===" ")me<0&&Te(0),pn();else return;o.preventDefault()}),e("reviewPhrases").onclick=()=>{e("phraseSection").scrollIntoView?.({block:"start"}),e("phrases").focus()};function wt(o,b,{quiet:$=!1}={}){let E=br(o,b,L());if(!E.ok)return e("selMsg").textContent=E.message,!1;if(e("selMsg").textContent="",h&&Me({quiet:!0}),g={t0:E.t0,t1:E.t1},f=null,e("selStart").value=g.t0.toFixed(3),e("selEnd").value=g.t1.toFixed(3),Ee("selection"),g.t0<c.t0||g.t1>c.t1){let y=Math.min(L(),Math.max(c.t1-c.t0,(g.t1-g.t0)*1.2)),B=Math.max(0,Math.min(L()-y,(g.t0+g.t1)/2-y/2));c={t0:B,t1:B+y}}return Nt(),Ue(),ne(),ze(),Y(),$||F(`Passage ${Be(g.t0,g.t1)}`),!0}function wr(){h&&Me({quiet:!0}),g=null,f=null,e("selStart").value="",e("selEnd").value="",e("selMsg").textContent="",Ee("whole"),Nt(),Ue(),ne(),ze(),Y(),F("No passage: playback and export use the whole line.")}let kt=()=>{let o=e("selStart").value,b=e("selEnd").value;if(o===""||b===""){e("selMsg").textContent="";return}wt(Number(o),Number(b))};e("selStart").onchange=kt,e("selEnd").onchange=kt;for(let o of["selStart","selEnd"])e(o).addEventListener("keydown",b=>{b.key==="Enter"&&(b.preventDefault(),kt())});e("startFromCursor").onclick=()=>Mt("start"),e("endFromCursor").onclick=()=>Mt("end");function Mt(o){if(a){if(o==="start"){if(e("selStart").value=p.toFixed(3),e("selEnd").value===""||Number(e("selEnd").value)<=p){e("selEnd").value="",f=p,e("selMsg").textContent="",F(`Start at ${p.toFixed(3)} s. Now set the end.`),Y();return}}else if(e("selEnd").value=p.toFixed(3),e("selStart").value===""){e("selMsg").textContent="Set the start too.";return}kt()}}e("selClear").onclick=wr;let Dt=o=>e("markMode").setAttribute("aria-pressed",String(o));e("markMode").onclick=()=>Dt(e("markMode").getAttribute("aria-pressed")!=="true");function ye(o,b,$){for(let E of e(o).querySelectorAll("[role=radio]"))E.setAttribute("aria-checked",String(E.dataset[b]===$));hn(o)}function hn(o){let b=[...e(o).querySelectorAll("[role=radio]")],$=b.find(E=>E.getAttribute("aria-checked")==="true")??b[0];for(let E of b)E.tabIndex=E===$?0:-1}function Ee(o){w=o==="selection"&&g?"selection":"whole",ye("span","span",w),un()}let fn=()=>w==="selection"&&g?[g.t0,g.t1]:[0,L()];function un(){let[o,b]=fn();e("rangeText").textContent=a||r?`${w==="selection"?"Selection":"Whole line"} \xB7 ${Be(o,b)}`:"",e("outScope").textContent=w==="selection"?`(the selection, ${Be(o,b)})`:"(the whole line)"}for(let o of e("what").querySelectorAll("[role=radio]"))o.onclick=()=>{M=o.dataset.what,ye("what","what",M)};for(let o of e("span").querySelectorAll("[role=radio]"))o.onclick=()=>{if(o.dataset.span==="selection"&&!g){n.say("Choose a passage first: a phrase, a start and end, or two taps on the curve.");return}Ee(o.dataset.span),ze()};for(let o of["what","span","compare","fixKind"])e(o).addEventListener("keydown",b=>{let $=[...e(o).querySelectorAll("[role=radio]:not(:disabled)")],E=$.indexOf(document.activeElement);if(E<0)return;let y=b.key==="ArrowRight"||b.key==="ArrowDown"?1:b.key==="ArrowLeft"||b.key==="ArrowUp"?-1:0;if(!y)return;b.preventDefault();let B=$[(E+y+$.length)%$.length];B.focus(),B.click()}),hn(o);e("loop").onclick=()=>{S=!S,e("loop").setAttribute("aria-pressed",String(S))},e("play").onclick=()=>{let[o,b]=fn();at({which:M,from:o,to:b,loop:S})},e("stop").onclick=()=>{Le(),n.say("Stopped.")},e("hearBoth").onclick=()=>{M="both",ye("what","what","both"),Ee("whole"),ze(),at({which:"both",from:0,to:L(),loop:!1})};let J=e("curve"),kr=()=>getComputedStyle(n.root).getPropertyValue("--es-accent").trim()||getComputedStyle(document.body).color,jt=null;function Y(o=null){if(!a)return;let b=window.devicePixelRatio||1,$=J.clientWidth,E=J.clientHeight;if(!$||!E)return;let y=J.getContext?.("2d");if(!y)return;J.width=Math.round($*b),J.height=Math.round(E*b),y.setTransform(b,0,0,b,0,0),y.clearRect(0,0,$,E);let B=getComputedStyle(document.body).color,X=kr(),oe=[];for(let N=0;N<a.t.length;N++)a.t[N]>=c.t0&&a.t[N]<=c.t1&&oe.push(N);let ce=oe.filter(N=>a.hz[N]>0).map(N=>U(a.hz[N])).sort((N,te)=>N-te),re=57,Q=69;if(ce.length&&(re=Math.floor(ce[Math.floor(ce.length*.01)])-1,Q=Math.ceil(ce[Math.floor(ce.length*.99)])+1),Q-re<6){let N=(Q+re)/2;re=Math.floor(N-3),Q=Math.ceil(N+3)}let de=56,K=8,Z=22,H=N=>de+(N-c.t0)/(c.t1-c.t0)*($-de-8),se=N=>K+(Q-N)/(Q-re)*(E-K-Z);jt={left:de,right:8};let Pe=N=>y.setLineDash?.(N);y.font="12px system-ui, sans-serif",y.textBaseline="middle";let Fr=(E-K-Z)/(Q-re);for(let N=re;N<=Q;N++){let te=(N%12+12)%12===0;Pe([]),A.kind==="grid"?(y.strokeStyle=B,y.globalAlpha=te?.28:.1,y.lineWidth=1,y.beginPath(),y.moveTo(de,se(N)),y.lineTo($-8,se(N)),y.stroke(),(te||Fr>=13)&&(y.globalAlpha=te?.85:.55,y.fillStyle=B,y.fillText(ee(N),4,se(N)))):te&&(y.strokeStyle=B,y.globalAlpha=.14,y.lineWidth=1,y.beginPath(),y.moveTo(de,se(N)),y.lineTo($-8,se(N)),y.stroke(),y.globalAlpha=.8,y.fillStyle=B,y.fillText(`${Math.round(440*2**((N-69)/12))} Hz`,4,se(N)))}if(A.kind==="drone"&&Number.isFinite(A.midi)){y.strokeStyle=B,y.lineWidth=1.2,Pe([6,4]);for(let N=A.midi-12*Math.ceil((A.midi-re)/12);N<=Q;N+=12)N<re||(y.globalAlpha=.6,y.beginPath(),y.moveTo(de,se(N)),y.lineTo($-8,se(N)),y.stroke(),y.globalAlpha=.9,y.fillStyle=B,y.fillText(`drone ${ee(Math.round(N))}`,de+4,se(N)-8));Pe([])}y.globalAlpha=.4,y.strokeStyle=X,y.lineWidth=1;for(let N of x){let te=H(N.t0),Ge=H(N.t1),xe=E-K-Z;y.save(),y.beginPath(),y.rect(te,K,Ge-te,xe),y.clip();for(let pe=te-xe;pe<Ge;pe+=7)y.beginPath(),y.moveTo(pe,E-Z),y.lineTo(pe+xe,K),y.stroke();y.restore()}if(g){y.globalAlpha=.16,y.fillStyle=X,y.fillRect(H(g.t0),K,H(g.t1)-H(g.t0),E-K-Z),y.globalAlpha=1,y.strokeStyle=X,y.lineWidth=2;for(let N of[g.t0,g.t1])y.beginPath(),y.moveTo(H(N),K),y.lineTo(H(N),E-Z),y.stroke()}f!=null&&(y.globalAlpha=1,y.strokeStyle=X,y.lineWidth=2,Pe([4,3]),y.beginPath(),y.moveTo(H(f),K),y.lineTo(H(f),E-Z),y.stroke(),Pe([])),y.globalAlpha=.75,y.fillStyle=B,y.textBaseline="alphabetic";let Ir=c.t1-c.t0,qt=[.05,.1,.25,.5,1,2,5,10,30,60].find(N=>Ir/N<=12)??120;for(let N=Math.ceil(c.t0/qt)*qt;N<=c.t1;N+=qt)y.fillText(`${+N.toFixed(2)} s`,H(N)-10,E-6);y.globalAlpha=1;let kn=(N,te,Ge,xe,pe)=>{y.strokeStyle=Ge,y.lineWidth=xe,y.lineJoin=y.lineCap="round",Pe(pe),y.beginPath();let Ke=!1,Ye=null;for(let dt of oe){let Mn=te(dt);if(Mn>0){let _t=H(N.t[dt]),Ht=se(U(Mn));Ye||(Ye=[_t,Ht]),Ke?y.lineTo(_t,Ht):y.moveTo(_t,Ht),Ke=!0}else Ke=!1}return y.stroke(),Pe([]),Ye};if(i){y.globalAlpha=.6;let N=kn(a,te=>i(a.t[te]),X,6,[10,6]);y.globalAlpha=1,N&&(y.fillStyle=B,y.textBaseline="bottom",y.fillText("true pitch",Math.min($-70,N[0]+4),N[1]-6))}if(kn(a,N=>a.hz[N],B,1.6,[]),h){let N=h.curve,te=Re(a,Math.max(c.t0,h.hint.t0-qe)),Ge=Re(a,Math.min(c.t1,h.hint.t1+qe));y.strokeStyle=X,y.lineWidth=3,y.beginPath();let xe=!1;for(let pe=te;pe<=Ge;pe++){let Ke=N.hz[pe];if(Ke>0){let Ye=H(N.t[pe]),dt=se(U(Ke));xe?y.lineTo(Ye,dt):y.moveTo(Ye,dt),xe=!0}else xe=!1}y.stroke()}if(y.strokeStyle=B,y.lineWidth=1.5,y.beginPath(),y.moveTo(H(p),K),y.lineTo(H(p),E-Z),y.stroke(),y.fillStyle=B,y.beginPath(),y.moveTo(H(p)-5,K),y.lineTo(H(p)+5,K),y.lineTo(H(p),K+7),y.fill(),P.on&&I){let N=mn();y.strokeStyle=X,y.lineWidth=2,y.beginPath(),y.moveTo(H(N),K),y.lineTo(H(N),E-Z),y.stroke()}o!=null&&(y.strokeStyle=B,y.globalAlpha=.4,y.lineWidth=1,y.beginPath(),y.moveTo(H(o),K),y.lineTo(H(o),E-Z),y.stroke(),y.globalAlpha=1)}function be(o=p){a&&(e("readout").textContent=`${o===p?"Cursor":"Pointer"} \xB7 ${cn(a,o,A,i)}`,J.setAttribute("aria-valuemax",L().toFixed(3)),J.setAttribute("aria-valuenow",p.toFixed(3)),J.setAttribute("aria-valuetext",`${p.toFixed(2)} s`))}let we=o=>{let b=J.getBoundingClientRect(),$=jt?.left??56,E=jt?.right??8;return Math.max(0,Math.min(L(),c.t0+(o-b.left-$)/Math.max(1,b.width-$-E)*(c.t1-c.t0)))},Fe=(o,b)=>{b=Math.min(L(),Math.max(.05,b)),o=Math.max(0,Math.min(L()-b,o)),c={t0:o,t1:o+b},Y()},Ve=(o,b=(c.t0+c.t1)/2)=>{let $=Math.min(L(),Math.max(.05,(c.t1-c.t0)*o));Fe(b-(b-c.t0)*($/(c.t1-c.t0)),$)},st=o=>Fe(c.t0+o,c.t1-c.t0);e("zoomIn").onclick=()=>Ve(.5,p>=c.t0&&p<=c.t1?p:void 0),e("zoomOut").onclick=()=>Ve(2),e("panLeft").onclick=()=>st(-(c.t1-c.t0)/4),e("panRight").onclick=()=>st((c.t1-c.t0)/4),e("zoomAll").onclick=()=>Fe(0,L()),e("zoomSel").onclick=()=>{if(g){let o=Math.max(qe,(g.t1-g.t0)*.25);Fe(g.t0-o,g.t1-g.t0+2*o)}},J.onwheel=o=>{o.preventDefault(),Math.abs(o.deltaX)>Math.abs(o.deltaY)?st(o.deltaX/J.clientWidth*(c.t1-c.t0)):Ve(o.deltaY>0?1.2:1/1.2,we(o.clientX))};function Ot(o){p=Math.max(0,Math.min(L(),Math.round(o*1e3)/1e3));let b=c.t1-c.t0;p<c.t0?Fe(p-b*.1,b):p>c.t1?Fe(p-b*.9,b):Y(),be()}let gn=()=>{a&&F(cn(a,p,A,i))};e("readCursor").onclick=gn;let ie=new Map,le=null,Ie=null,ke=null;J.onpointerdown=o=>{try{J.setPointerCapture?.(o.pointerId)}catch{}if(o.shiftKey||e("markMode").getAttribute("aria-pressed")==="true"){ke=we(o.clientX);return}if(ie.set(o.pointerId,o.clientX),le={x:o.clientX,t0:c.t0,moved:!1},ie.size===2){let[b,$]=[...ie.values()];Ie={d:Math.abs(b-$),span:c.t1-c.t0,at:we((b+$)/2)},le=null}},J.onpointermove=o=>{if(ke!==null){let b=we(o.clientX);f=null,g={t0:Math.min(ke,b),t1:Math.max(ke,b)},Y(b);return}if(ie.has(o.pointerId)&&ie.set(o.pointerId,o.clientX),Ie&&ie.size===2){let[b,$]=[...ie.values()],E=Math.max(10,Math.abs(b-$));Ve(Ie.span*Ie.d/E/(c.t1-c.t0),Ie.at);return}if(le&&ie.size===1&&(Math.abs(o.clientX-le.x)>5&&(le.moved=!0),le.moved)){let b=J.getBoundingClientRect();Fe(le.t0+(le.x-o.clientX)/Math.max(1,b.width-64)*(c.t1-c.t0),c.t1-c.t0)}o.pointerType!=="touch"&&a&&(Y(we(o.clientX)),be(we(o.clientX)))},J.onpointerup=o=>{if(ke!==null){let $=ke,E=we(o.clientX);if(ke=null,Math.abs(E-$)<an){g=null,Ee("whole"),e("selMsg").textContent="That mark was shorter than 20 ms, so it was taken as a stray tap. Drag further, or type a start and end.",Y(),ne();return}wt(Math.min($,E),Math.max($,E));return}let b=!!le&&!le.moved&&ie.size===1;ie.delete(o.pointerId),ie.size<2&&(Ie=null),le=null,b&&Mr(we(o.clientX))},J.onpointercancel=o=>{ie.delete(o.pointerId),le=null,Ie=null,ke=null},J.onpointerleave=()=>{!ie.size&&a&&(Y(),be())};function Mr(o){if(!a)return;if(p=Math.round(o*1e3)/1e3,be(),f==null){f=p,e("selMsg").textContent="",F(`Start at ${p.toFixed(3)} s. Tap again for the end.`),Y();return}let b=f;f=null,wt(Math.min(b,p),Math.max(b,p))||Y()}J.onkeydown=o=>{if(!a)return;let b=c.t1-c.t0;if(o.key==="ArrowRight"||o.key==="ArrowLeft")Ot(p+(o.key==="ArrowRight"?1:-1)*(o.shiftKey?So:zo));else if(o.key==="Home")Ot(0);else if(o.key==="End")Ot(L());else if(o.key==="PageDown")st(b/2);else if(o.key==="PageUp")st(-b/2);else if(o.key==="+"||o.key==="=")Ve(.5,p);else if(o.key==="-"||o.key==="_")Ve(2,p);else if(o.key==="Enter")gn();else if(o.key==="[")Mt("start");else if(o.key==="]")Mt("end");else return;o.preventDefault()},addEventListener("resize",()=>Y());let zr=()=>typeof globalThis.AudioContext=="function";function Le(){for(let o of j)try{o.stop()}catch{}j=[],P.on=!1,Y()}function mn(){let o=Math.max(0,I.currentTime-P.start+P.offset);return P.from+(P.loop?o%P.len:Math.min(o,P.len))}function Sr(o,b,$){let E=I.sampleRate,y=Math.max(1,Math.round(($-b)*E)),B=new Float32Array(y),X=0,oe=0,ce=-120;for(let Q of o.db)ce=Math.max(ce,Q);for(let Q=0;Q<y;Q++){let de=b+Q/E,K=Math.min(o.hz.length-1,Math.floor(de*o.sampleRate/o.hop)),Z=o.hz[K],H=Z>0?.25*10**((o.db[K]-ce)/40):0;oe+=(H-oe)*.002,Z>0&&(X+=2*Math.PI*Z/E),B[Q]=oe*(Math.sin(X)+.3*Math.sin(2*X)+.12*Math.sin(3*X))}let re=I.createBuffer(1,y,E);return re.copyToChannel(B,0),re}async function Ar(o,b,$,E){let y=je(o).filter(B=>B.end>b&&B.t<$).map(B=>({...B,t:Math.max(0,B.t-b),end:Math.min($,B.end)-b,bend:B.bend.map(X=>({t:X.t-b,v:X.v})),press:B.press.map(X=>({t:X.t-b,v:X.v}))}));return Un(y,{patch:Qe[E],sampleRate:I.sampleRate,length:$-b})}async function at({which:o,from:b,to:$,loop:E=!1,offset:y=0,line:B=a}){if(W={which:o,from:b,to:$,loop:E},!a)return;if(!r&&o!=="trace"&&(o="trace"),!zr()){n.say("There is no audio output here.");return}I??=new AudioContext,I.resume?.(),Le();let X=e("voice").value,oe=null;if((o==="trace"||o==="both")&&X!=="tone")try{oe=await Ar(B,b,$,X)}catch(K){n.say(`Clair couldn't play here (${K.message}); playing a plain tone.`)}let ce=I.currentTime+.05,re=$-b,Q=(K,Z)=>{let H=I.createBufferSource();H.buffer=K,H.loop=E;let se=I.createGain();se.gain.value=Z,H.connect(se).connect(I.destination),H.start(ce,Math.min(y,Math.max(0,K.duration-.01))),j.push(H),H.onended=()=>{j[0]===H&&(P.on=!1,Y())}};if((o==="sound"||o==="both")&&r){let K=Math.floor(b*r.sampleRate),Z=Math.min(r.x.length,Math.ceil($*r.sampleRate)),H=I.createBuffer(1,Math.max(1,Z-K),r.sampleRate);H.copyToChannel(r.x.subarray(K,Z),0),Q(H,o==="both"?.6:1)}(o==="trace"||o==="both")&&Q(oe??Sr(B,b,$),o==="both"?.8:1),P={start:ce,from:b,len:re,loop:E,offset:y,on:!0};let de=()=>{if(P.on){if(!E&&I.currentTime-P.start+y>re){P.on=!1,Y();return}Y(),requestAnimationFrame(de)}};requestAnimationFrame(de)}for(let o of e("fixKind").querySelectorAll("[role=radio]"))o.onclick=()=>{u=o.dataset.fix,ye("fixKind","fix",u),e("pitchRow").hidden=u!=="pitch",u==="pitch"&&!e("fixPitch").value&&a&&bn(),h&&Me({quiet:!0}),ne()};function bn(){let o=a.hz[Re(a,p)];o>0&&(e("fixPitch").value=ee(U(o)).replace("\xA2",""))}e("pitchFromCursor").onclick=()=>{a&&(bn(),h&&Me({quiet:!0}),ne())},e("fixPitch").oninput=()=>{h&&Me({quiet:!0}),ne()};function Rt(){if(!g||!u)return null;let o={t0:g.t0,t1:g.t1};if(u==="down")o.octave=-1;else if(u==="up")o.octave=1;else if(u==="silent")o.silent=!0;else if(u==="sound")o.sound=!0;else if(u==="pitch"){let b=It(e("fixPitch").value);if(!b)return null;o.midi=Number(b.midi.toFixed(2))}return o}let Cr=(o,b)=>!!o&&!!b&&JSON.stringify(o)===JSON.stringify(b);function xn(o,b){k=!0,ne(),setTimeout(()=>{let $=null;try{$=Ne(r.x,r.sampleRate,{...R(),hints:[...x,o]})}finally{k=!1}b($),ne()},20)}function $r(){let o=Rt();!o||!r||(e("previewNote").textContent=`Working out ${Ae(o)}\u2026`,xn(o,b=>{h={hint:o,curve:b},e("compareRow").hidden=!1,v="after",ye("compare","cmp","after"),e("previewNote").textContent=`Previewing ${Ae(o)}. Apply to this line keeps it; Cancel or Escape drops it.`,F(`Previewing ${Ae(o)}. Compare the recording, before and after; then Apply or Cancel.`),ne(),Y(),vn(!1)}))}function vn(o){if(!h)return;let b=Math.max(0,h.hint.t0-qe),$=Math.min(L(),h.hint.t1+qe),E=o&&P.on&&I?mn()-b:0;at({which:v==="sound"?"sound":"trace",from:b,to:$,loop:!0,offset:Math.max(0,E),line:v==="before"?a:h.curve})}for(let o of e("compare").querySelectorAll("[role=radio]"))o.onclick=()=>{v=o.dataset.cmp,ye("compare","cmp",v),vn(!0)};function Me({quiet:o=!1}={}){h&&(h=null,Le(),e("compareRow").hidden=!0,e("previewNote").textContent="",o||n.say("Cancelled the preview: the line is as it was."),ne(),Y())}function Tr(){let o=Rt();if(!o||!r)return;let b=$=>{d.push({hints:x.slice(),curve:a,label:Ae(o)}),x.push(o),a=$,h=null,Le(),e("compareRow").hidden=!0,e("previewNote").textContent="",u=null,ye("fixKind","fix",""),e("pitchRow").hidden=!0,e("pinMark").checked||Dt(!1),ot(),Pt(),Ue(),ae(),ne(),ze(),Y(),be();let E=()=>{g&&at({which:M,from:Math.max(0,g.t0-qe),to:Math.min(L(),g.t1+qe),loop:S})};J.isConnected&&document.activeElement?.closest?.("#editSection")&&J.focus({preventScroll:!0}),n.confirm(`Applied to this line: ${Ae(o)}`,[{label:"Undo",run:Bt},{label:"Hear the passage",once:!1,run:E}]),$e()};h&&Cr(h.hint,o)?b(h.curve):(n.say(`Applying ${Ae(o)}\u2026`),xn(o,b))}function Bt(){let o=d.pop();o&&(h&&Me({quiet:!0}),x=o.hints,a=o.curve,e("pinMark").checked||Dt(!1),ot(),Pt(),Ue(),ae(),ne(),ze(),Y(),be(),document.activeElement===e("fixUndo")&&J.focus({preventScroll:!0}),n.say(`Undid: ${o.label}`),$e())}e("preview").onclick=$r,e("apply").onclick=Tr,e("cancel").onclick=()=>Me(),e("fixUndo").onclick=Bt,document.addEventListener("keydown",o=>{let b=/^(INPUT|TEXTAREA|SELECT)$/.test(o.target?.tagName??"")&&o.target.type!=="checkbox";if(o.key==="Escape"){h?(Me(),o.preventDefault()):f!=null?(f=null,F("Start cleared."),Y(),o.preventDefault()):P.on&&(Le(),o.preventDefault());return}(o.ctrlKey||o.metaKey)&&!o.shiftKey&&(o.key==="z"||o.key==="Z")&&!b&&d.length&&(o.preventDefault(),Bt())});function Ue(){e("fixList").replaceChildren(...x.map(o=>{let b=document.createElement("li");return b.textContent=Ae(o),b})),e("fixHint").textContent=!r&&a?"Bring the recording again to correct this line.":g?`Passage ${Be(g.t0,g.t1)}. Say what it is there, then Preview or Apply.`:"Choose a phrase, type a start and end, tap the curve twice, or drag to mark (Shift-drag, or Drag to mark)."}function ne(){let o=!!(Rt()&&r&&!k);e("preview").disabled=!o,e("apply").disabled=!o,e("cancel").disabled=!h,e("fixUndo").disabled=!d.length||k,e("fixLearn").disabled=!x.length||!r,e("zoomSel").disabled=!g;for(let b of e("fixKind").querySelectorAll("[role=radio]"))b.disabled=!r;e("span").querySelector('[data-span="selection"]').setAttribute("aria-disabled",String(!g));for(let b of e("what").querySelectorAll("[role=radio]"))b.disabled=!!a&&!r&&b.dataset.what!=="trace";un()}e("fixLearn").onclick=()=>{let o=C??qn(l||"My source",e("preset").value),{profile:b,lessons:$}=_n(o,m??a,x);C=b;try{globalThis.localStorage?.setItem("trace.profile",JSON.stringify(C))}catch{}t.keepProfile?.(C),$e(),e("useProfile").checked=!0,G(),e("fixLessons").innerHTML=$.length?$.map(E=>`<li>${E.replace(/</g,"&lt;")}</li>`).join(""):"<li>These corrections didn't teach it anything new: the trace already agreed with them.</li>",n.confirm(`Learned settings \u201C${C.name}\u201D from ${x.length} correction${x.length===1?"":"s"} \xB7 kept ${s?"with the project":"in this browser"} \xB7 later lines are traced with them`,[{label:"Forget them",run:yn}])};function yn(){C=null;try{globalThis.localStorage?.removeItem("trace.profile")}catch{}t.keepProfile?.(null),$e(),e("useProfile").checked=!1,e("fixLessons").innerHTML="",G(),n.say("Forgot the learned settings: later lines are traced with the defaults.")}e("profileSave").onclick=()=>{C?ct(`${(C.name||"trace").replace(/[^\w .-]+/g,"_")}.trace-profile.json`,JSON.stringify(C,null,2)+`
`,"application/json","Trace settings (JSON)"):n.say("No learned settings yet: correct a line, then Learn settings for future lines.")},e("profileForget").onclick=yn,e("useProfile").checked=!!C,e("useProfile").onchange=()=>{m=null,G(),We()},G();let it=()=>(r?.name??l??"take").replace(/\.[^.]+$/,"");function lt(){return w==="selection"&&g?{curve:xr(a,g.t0,g.t1),suffix:`-${g.t0.toFixed(2)}-${g.t1.toFixed(2)}s`,words:Be(g.t0,g.t1)}:{curve:a,suffix:"",words:`whole line, ${L().toFixed(1)} s`}}function ct(o,b,$,E){t.save(o,b,$),n.confirm(s?`${o} \xB7 ${E} \xB7 choose where to keep it in the save dialog`:`Saved ${o} \xB7 ${E} \xB7 in your downloads`)}e("saveCsv").onclick=()=>{let o=lt();ct(`${it()}${o.suffix}.trace.csv`,Ln(o.curve),"text/csv",`CSV, sampled values (${o.words})`)},e("saveJson").onclick=()=>{let o=lt();ct(`${it()}${o.suffix}.trace.json`,ht(o.curve,{source:r?.name,preset:e("preset").value,...o.curve.offset?{from:Number(o.curve.offset.toFixed(4))}:{}}),"application/json",`JSON, sampled values (${o.words})`)},e("saveMidi").onclick=()=>{let o=lt(),b=e("bend").value==="mpe";ct(`${it()}${o.suffix}.trace.mid`,b?ft(o.curve):Nn(o.curve,{bendRange:Number(e("bend").value)}),"audio/midi",`${b?"MPE MIDI":`MIDI, bend \xB1${e("bend").value}`} with bends (${o.words})`)},e("saveSvg").onclick=()=>{let o=lt();ct(`${it()}${o.suffix}.trace.svg`,On(o.curve,{title:l}),"image/svg+xml",`SVG drawing (${o.words})`)},t.keepTake&&(e("keepTake").hidden=!1,e("keepTake").onclick=async()=>{let o=r?Hn(r.x,r.sampleRate):null,b=Bn(a,{title:r?.name??l??"Trace",wav:o});n.say("Keeping the whole line as a take\u2026");try{let $=await t.keepTake(b);n.confirm($.ok?`Kept ${l} as a take \xB7 Takes/Trace/${b.folder} \xB7 MPE MIDI, the recording and the curve \xB7 the Take Player can play it into your host`:$.already?"That line is already kept as a take.":`Couldn't keep it as a take: ${$.error}`)}catch($){n.say(`Couldn't keep it as a take: ${$.message}`)}});let Er=(o,b,$)=>t.save(o,$,b);function wn(o){let b=lt();return fr(o,{from:"trace",kind:"midi",name:l,detail:b.words,filename:`${it()}${b.suffix}.mid`,mime:"audio/midi",bytes:ft(b.curve)},{saveFile:Er,shell:s})}function ze(){let o=()=>a?null:"Trace a line first",b=w==="selection"&&g?`MPE MIDI \xB7 the selection, ${Be(g.t0,g.t1)}`:"MPE MIDI \xB7 the whole line";n.setContinue([{label:"Play this line in Menagerie",note:b,shellLabel:"Save MIDI for Menagerie\u2026",shellNote:`${b} \xB7 open the file in Menagerie`,unavailable:o,run:()=>wn("menagerie")},{label:"Practise these bars in Practice",note:b,shellLabel:"Save MIDI for Practice\u2026",shellNote:`${b} \xB7 open the file in Practice`,unavailable:o,run:()=>wn("practice")}])}ze();try{let o=ur("trace");o&&(n.arrival(`From ${o.fromName}: ${o.name}${o.detail?` \xB7 ${o.detail}`:""}`),o.kind==="audio"?_e(o.file):n.say(`Trace reads recordings; this is ${o.kind}, so nothing changed.`))}catch{}return q(),Ue(),ne(),{frame:n,showCurve:rt,setProfile(o){C=o,e("useProfile").checked=!!o,G()},openAudio:o=>He(o,null,"The track","track"),setTrackSeconds(o){D=o||0,q()},get curve(){return a},get selection(){return g?{...g}:null},get cursor(){return p},get view(){return{...c}},get proposal(){return h},get hints(){return x.slice()},get busy(){return k},get lastPlay(){return W}}}yr({save(t,e,n){let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([e],{type:n})),s.download=t,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),1e3)}});
