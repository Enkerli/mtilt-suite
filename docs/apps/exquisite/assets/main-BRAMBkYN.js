(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))n(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const i of a.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&n(i)}).observe(document,{childList:!0,subtree:!0});function e(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(r){if(r.ep)return;r.ep=!0;const a=e(r);fetch(r.href,a)}})();const St="enkerli.prefs.v1",at="enkerli.theme",vt="enkerli:prefs",ot=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Wt=Object.freeze(Object.fromEntries(Object.entries(ot).map(([s,t])=>[s,t[0]]))),Qe=()=>{try{return globalThis.localStorage??null}catch{return null}};let We=null,it=null;function Ct(){try{const s=Qe();if(!s)return We?{...We}:{};const t=s.getItem(St),e=t?JSON.parse(t):{};return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return We?{...We}:{}}}function Kt(s){var t;We={...s};try{(t=Qe())==null||t.setItem(St,JSON.stringify(s))}catch{}}function Yt(){try{const s=Qe(),t=s?s.getItem(at):it;return t==="light"||t==="dark"?t:null}catch{return it}}function Cn(s){var t,e;it=s==="light"||s==="dark"?s:null;try{it?(t=Qe())==null||t.setItem(at,s):(e=Qe())==null||e.removeItem(at)}catch{}}const Mt=(s,t)=>{var e;return((e=ot[s])==null?void 0:e.includes(t))??!1};function Ie(){const s=Ct(),t={...Wt};for(const n of Object.keys(ot))Mt(n,s[n])&&(t[n]=s[n]);const e=Yt();return e&&(t.colorScheme=e),t}function Qt(s={}){const t=Ct(),e={};for(const[r,a]of Object.entries(s))Mt(r,a)&&(t[r]=a,e[r]=a);"colorScheme"in e&&Cn(e.colorScheme),Kt(t);const n=Ie();return xt(n),Xt(e),n}function Mn(){return Qt({...Wt})}function En(){const s=Ct();if(Mt("colorScheme",s.colorScheme))return!1;const t=Yt();return t?(s.colorScheme=t,Kt(s),!0):!1}const Ln=s=>{var t;try{return!!((t=globalThis.matchMedia)!=null&&t.call(globalThis,s).matches)}catch{return!1}};function ut(s=Ie()){return s.colorScheme==="light"||s.colorScheme==="dark"?s.colorScheme:Ln("(prefers-color-scheme: dark)")?"dark":"light"}function Je(s,t,e){e==null?s.removeAttribute(t):s.setAttribute(t,e)}function xt(s=Ie(),t=(e=>(e=globalThis.document)==null?void 0:e.documentElement)()){t&&(Je(t,"data-theme",s.colorScheme==="light"||s.colorScheme==="dark"?s.colorScheme:null),Je(t,"data-es-text-size",s.textSize==="system"?null:s.textSize),Je(t,"data-es-spacing",s.spacing==="comfortable"?null:s.spacing),Je(t,"data-es-motion",s.motion==="system"?null:s.motion))}function Xt(s){var t;try{(t=globalThis.dispatchEvent)==null||t.call(globalThis,new CustomEvent(vt,{detail:{...s}}))}catch{}}let Pt=!1;function In(){En(),xt(),!(Pt||typeof globalThis.addEventListener!="function")&&(Pt=!0,globalThis.addEventListener("storage",s=>{s.key!==St&&s.key!==at&&s.key!==null||(xt(),Xt(Ie()))}))}function An(s){var e;const t=()=>s(Ie());return(e=globalThis.addEventListener)==null||e.call(globalThis,vt,t),()=>{var n;return(n=globalThis.removeEventListener)==null?void 0:n.call(globalThis,vt,t)}}function Jt(){In()}const Rn="enkerli-suite",Dn=1,$n=["ratio","percent","count","semitone","cents","pc","pc-mask","rhythm-mask","bpm","ms","hz","db","bool","enum"];function On(){var t,e;return((e=(t=globalThis.crypto)==null?void 0:t.randomUUID)==null?void 0:e.call(t))??`msg${Date.now().toString(36)}-${Math.floor(Math.random()*1e9).toString(36)}`}function Pn(){return new Date().toISOString().replace(/\.\d{3}Z$/,"Z")}function jn(s,t,e,n={}){return{protocol:Rn,v:Dn,id:n.id??On(),from:s,to:n.to??"*",sentAt:n.sentAt??Pn(),type:t,body:e}}new Set($n);let Tn=null;function zn(s){return typeof BroadcastChannel>"u"?null:Tn??(Tn=new BroadcastChannel(s))}function Fn(s,t){const e=[...s].reduce((n,r)=>n|1<<(r%12+12)%12,0);return jn("exquisite-fingerings","scale",{mask:e,...t?{name:t}:{}},{to:"*"})}function Hn(s,t,e="enkerli-workspace"){const n=zn(e);return n?(n.postMessage(Fn(s,t)),!0):!1}const Me={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',import:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 21h14"/></svg>',open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>',rename:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2 2 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',dup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m2 0-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 7"/></svg>'},oe=(s,t,e)=>{const n=document.createElement(s);return t&&(n.className=t),e!=null&&(n.innerHTML=e),n},F=s=>String(s).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function jt(s,t){if(!t)return F(s);const e=s.toLowerCase().indexOf(t.toLowerCase());return e<0?F(s):F(s.slice(0,e))+"<mark>"+F(s.slice(e,e+t.length))+"</mark>"+F(s.slice(e+t.length))}function Ve(s){return typeof s=="object"&&s!==null?{value:s.value,label:s.label??s.value,dot:s.dot}:{value:s,label:s}}const _n=[{value:"recent",label:"Recent"},{value:"name",label:"Name A–Z"},{value:"rating",label:"Rating"}];function qn(s,t={}){const e={...t},n={name:"name",favorite:"favorite",rating:"rating",date:"modified",...e.keys||{}},r=e.facetMin??12,a=e.ratingMax??5,i=e.facets||[],o=e.title||"Library",l=e.formatDate||Bn,p=e.sorts||_n;let f=(e.items||[]).slice();const d={q:"",acIdx:-1,acOpen:!1,sel:new Set,minRating:0,favOnly:!1,sort:p[0]?p[0].value:"recent",selectedId:null,menuOpen:null,renaming:null},h=e.favorites!==!1,v=c=>c[n.name]??"",N=c=>!!c[n.favorite],E=c=>Number(c[n.rating]||0),R=c=>c[n.date],j=c=>{if(c==null)return 0;const g=typeof c=="number"?c:Date.parse(c);return Number.isFinite(g)?g:0},D=(c,g)=>{const b=c.accessor?c.accessor(g):g[c.key];return b==null?[]:Array.isArray(b)?b:[b]},te=(c,g)=>d.sel.has(c+":"+g),M=i.find(c=>c.kind==="bool"),G=i.find(c=>c.kind==="min"),H=i.filter(c=>c.kind==="multi");function U(c){if(c.values)return c.values.map(Ve);const g=new Map;for(const w of f)for(const k of D(c,w))g.set(k,(g.get(k)||0)+1);const b=[...g.keys()].sort((w,k)=>g.get(k)-g.get(w));return(c.limit?b.slice(0,c.limit):b).map(Ve)}function se(c,g){if(d.q&&![v(c),...H.flatMap(w=>D(w,c).map(k=>{const L=(w.values||[]).map(Ve).find(ne=>ne.value===k);return L?L.label:k}))].join(" ").toLowerCase().includes(d.q.toLowerCase())||M&&g!=="favorite"&&d.favOnly&&!N(c)||G&&g!=="rating"&&d.minRating&&E(c)<d.minRating)return!1;for(const b of H){if(g===b.key)continue;const w=[...d.sel].filter(L=>L.startsWith(b.key+":")).map(L=>L.slice(b.key.length+1));if(!w.length)continue;const k=D(b,c);if(b.multi){if(!w.every(L=>k.includes(L)))return!1}else if(!w.some(L=>k.includes(L)))return!1}return!0}function re(c,g){return f.filter(b=>se(b,c.key)&&D(c,b).includes(g)).length}const Y=()=>f.filter(c=>se(c,"favorite")&&N(c)).length,ae=c=>f.filter(g=>se(g,"rating")&&E(g)>=c).length;function ee(){const c=f.filter(w=>se(w)),g={recent:(w,k)=>j(R(k))-j(R(w)),name:(w,k)=>v(w).localeCompare(v(k)),rating:(w,k)=>E(k)-E(w)||v(w).localeCompare(v(k))}[d.sort]||((w,k)=>v(w).localeCompare(v(k))),b=!["recent","name","rating"].includes(d.sort);return[...c].sort(b?(w,k)=>String(D(H.find(L=>L.key===d.sort)||{},w)[0]||"").localeCompare(String(D(H.find(L=>L.key===d.sort)||{},k)[0]||""))||v(w).localeCompare(v(k)):g)}const ie=!!e.compact;s.classList.add("lib"),s.classList.toggle("no-fav",!h),s.classList.toggle("compact",ie),s.innerHTML="";const O=oe("aside","lib-facets");O.setAttribute("aria-label","Filters");const be=oe("div","lib-main"),le=oe("div","lib-toolbar"),de=oe("div","chips-row"),S=oe("div","suggest"),A=oe("div","lib-list");let P=O,m=O,y=null;if(ie){const c=oe("details","lib-filters");y=oe("summary",null,"Filters"),P=oe("div","lib-filters-body"),c.append(y,P),m=c,be.append(c,le,de,S,A),s.append(be)}else be.append(le,de,S,A),s.append(O,be);const u=oe("span","lib-title",F(o)),x=oe("span","lib-count"),C=oe("div","search-wrap"),_=oe("span","ico",Me.search),T=oe("input","search-input");T.type="search",T.setAttribute("aria-label","Search"),T.placeholder="Search…";const $=oe("button","clr");$.type="button",$.title="Clear",$.textContent="×",$.hidden=!0;const Q=oe("div","ac-menu");Q.hidden=!0,C.append(_,T,$,Q);const X=oe("select","sort-sel");X.setAttribute("aria-label","Sort"),X.innerHTML=p.map(c=>`<option value="${F(c.value)}">${F(c.label)}</option>`).join("");const V=oe("div","front-doors"),ue=oe("button","fd primary",Me.plus+" New");ue.type="button";const he=oe("button","fd",Me.import+" Import");he.type="button",V.append(ue,he),le.append(u,x,C,X),ue.hidden=!e.onNew,he.hidden=!e.onImport,e.frontDoors!==!1&&(e.onNew||e.onImport)&&le.append(V);const ke=H.length>0||!!M||!!G,De=()=>qe(P,Xe);function Xe(){const c=ke&&f.length>=r;if(s.classList.toggle("no-facets",!c),m.hidden=!c,!c){P.innerHTML="";return}const g=[];if(g.push('<p class="facet-search-hint">Facets narrow the library. Counts reflect the other active filters.</p>'),M){const b=M.label?M.label:"★ Favorites";g.push(je(M.label||"Quick",!0,J({active:d.favOnly,label:b,count:Y(),data:"fav:on"})))}for(const b of H){const w=U(b).map(k=>{const L=re(b,k.value);return J({active:te(b.key,k.value),disabled:L===0&&!te(b.key,k.value),label:k.label,count:L,dot:b.dot?k.dot||k.value:null,data:`f:${b.key}:${k.value}`})}).join("");g.push(je(b.label,b.defaultOpen!==!1,w))}if(G){const w=Array.from({length:a},(k,L)=>a-L).map(k=>J({active:d.minRating===k,label:k===a?"★".repeat(k):"★".repeat(k)+" & up",count:ae(k),data:`rating:${k}`})).join("");g.push(je(G.label||"Rating",!0,w))}if(P.innerHTML=g.join(""),y){const b=ye().length;y.textContent=b?`Filters · ${b}`:"Filters"}}const je=(c,g,b)=>`<details class="facet-group"${g?" open":""}><summary>${F(c)}</summary><div>${b}</div></details>`,J=({active:c,disabled:g,label:b,count:w,dot:k,data:L})=>`<button class="facet-row" type="button" aria-pressed="${!!c}"${g?" disabled":""} data-facet="${F(L)}"><span class="box">${c?"✓":""}</span><span class="lbl">${k?`<span class="es-dot ${F(k)}"></span>`:""}<span class="nm">${F(b)}</span></span><span class="cnt">${w}</span></button>`;function ye(){const c=[];M&&d.favOnly&&c.push({k:(M.label||"Favorites").replace(/^[★⚑]\s*/,""),v:"on",clear:"fav"}),G&&d.minRating&&c.push({k:"Rating",v:"≥ "+d.minRating+"★",clear:"rating"});for(const g of d.sel){const b=g.indexOf(":"),w=g.slice(0,b),k=g.slice(b+1),L=H.find(ge=>ge.key===w),ne=L&&(L.values||[]).map(Ve).find(ge=>ge.value===k);c.push({k:w[0].toUpperCase()+w.slice(1),v:ne?ne.label:k,clear:"sel:"+g})}return c}function Te(){const c=ye();de.innerHTML=c.length?c.map(g=>`<span class="fchip"><span class="k">${F(g.k)}</span>${F(g.v)}<button type="button" title="Remove" data-clear="${F(g.clear)}">×</button></span>`).join("")+'<button class="chips-clear" type="button" data-clear="all">Clear all</button>':""}const ce=()=>qe(A,Se);function Se(){const c=ee();x.textContent=c.length+(c.length!==f.length?" / "+f.length:"");const g=f.length>=r,b=ye().length>0||d.q;if(!g&&!b&&f.length){S.hidden=!1;const w=H.find(k=>k.dot);S.innerHTML=`<div class="sg-head">${F(e.suggestLabel||"Start from")}</div><div class="sg-items">`+f.slice(0,3).map(k=>{const L=w?D(w,k)[0]:null;return`<button class="sg-item" type="button" data-open="${F(k.id)}">${L?`<span class="es-dot ${F(L)}"></span>`:""}${F(v(k))}</button>`}).join("")+"</div>"}else S.hidden=!0;if(!c.length){const w=e.emptyHint||(e.frontDoors===!1?"Keep something to start your library.":"Make one with New, or bring some in with Import.");A.innerHTML=`<div class="empty"><div class="em-title">${b?"Nothing matches":"Your library is empty"}</div><p>${b?"No items match the current search and filters.":F(w)}</p>`+(b?'<button class="fd" type="button" data-clear="all" style="margin:8px auto 0">Clear filters</button>':"")+"</div>";return}A.innerHTML=c.map(w=>Ce(w)).join("")}function qe(c,g){var L;const b=c.contains(document.activeElement)?document.activeElement:null,w=b&&["data-row","data-fav","data-menu","data-facet"].find(ne=>b.hasAttribute(ne)),k=w&&b.getAttribute(w);g(),w&&((L=c.querySelector(`[${w}="${dt(k)}"]`))==null||L.focus({preventScroll:!0}))}function Ce(c){const g=H.find(fe=>fe.badge),b=H.find(fe=>fe.pip||fe.dot),w=H.find(fe=>fe.tag),k=E(c),L=g?D(g,c)[0]:null,ne=b?D(b,c):[],ge=w?D(w,c):[],pt=d.renaming===c.id;return`<div class="lib-row${d.selectedId===c.id?" sel":""}" data-id="${F(c.id)}">`+(h?`<button class="fav-btn" type="button" aria-pressed="${N(c)}" title="Favorite" aria-label="Favorite: ${F(v(c)||c.id)}" data-fav="${F(c.id)}">${N(c)?"★":"☆"}</button>`:"")+'<div class="row-main"><div class="row-name">'+(pt?`<input class="rename-input" value="${F(v(c))}" data-rename="${F(c.id)}">`:`<button class="row-open" type="button" data-row="${F(c.id)}"${d.selectedId===c.id?' aria-current="true"':""}>${jt(v(c),d.q)}</button>`)+'</div><div class="row-meta">'+(L?`<span class="cat-badge">${F(L)}</span>`:"")+(ne.length?`<span class="dims">${ne.map(fe=>`<span class="dim-pip"><span class="es-dot ${F(fe)}"></span>${F($e(b,fe))}</span>`).join("")}</span>`:"")+(ge.length?`<span class="row-tags">${ge.map(fe=>`<span class="row-tag">${F(fe)}</span>`).join("")}</span>`:"")+(e.rowMeta?`<span class="row-submeta">${F(e.rowMeta(c)||"")}</span>`:"")+'</div></div><div class="row-right">'+(k>0?`<span class="row-stars" role="img" aria-label="${k} of ${a} stars" title="${k}/${a}">${Array.from({length:a},(fe,Sn)=>Sn+1).map(fe=>`<span class="${fe<=k?"":"off"}" aria-hidden="true">★</span>`).join("")}</span>`:"")+(c[n.source]?`<span class="src-tag">${F(c[n.source])}</span>`:"")+(R(c)!=null?`<span class="row-date">${F(l(R(c)))}</span>`:"")+(W(c).length?`<div class="row-actions"><button class="kebab" type="button" aria-haspopup="menu" aria-expanded="${d.menuOpen===c.id}" aria-label="Actions for ${F(v(c)||c.id)}" title="Actions" data-menu="${F(c.id)}">⋯</button>`+(d.menuOpen===c.id?Be(c):"")+"</div>":"")+"</div></div>"}const $e=(c,g)=>{const b=c&&(c.values||[]).map(Ve).find(w=>w.value===g);return b?b.label:g},W=c=>e.rowActionsFor?e.rowActionsFor(c)||[]:e.rowActions||["open","rename","duplicate","send","delete"];function Be(c){const g=W(c),b=[];return g.includes("open")&&b.push(`<button role="menuitem" type="button" data-act="open">${Me.open} Open</button>`),g.includes("rename")&&b.push(`<button role="menuitem" type="button" data-act="rename">${Me.rename} Rename</button>`),g.includes("duplicate")&&b.push(`<button role="menuitem" type="button" data-act="duplicate">${Me.dup} Duplicate</button>`),g.includes("send")&&b.push(`<button role="menuitem" type="button" data-act="send">${Me.send} ${F(e.sendLabel||"Send to…")}</button>`),g.includes("delete")&&b.push(`<div class="sep"></div><button role="menuitem" type="button" class="danger" data-act="delete">${Me.trash} Delete</button>`),`<div class="menu" role="menu">${b.join("")}</div>`}function ve(){De(),Te(),ce()}function K(){const c=d.q.trim();if(!c)return[];const g=c.toLowerCase(),b=[];for(const w of H)for(const k of U(w)){if(b.length>=8)break;k.label.toLowerCase().includes(g)&&b.push({kind:w.label,key:w.key,val:k.value,label:k.label,dot:w.dot?k.dot||k.value:null,count:re(w,k.value)})}for(const w of f){if(b.length>=10)break;v(w).toLowerCase().includes(g)&&b.push({kind:"Item",key:"name",val:v(w),label:v(w),id:w.id})}return b.slice(0,10)}function Ge(){const c=d.acOpen?K():[];if(!c.length){Q.hidden=!0,Q.innerHTML="";return}Q.hidden=!1,Q.innerHTML=c.map((g,b)=>`<div class="ac-item${b===d.acIdx?" active":""}" data-ac="${b}">`+(g.dot?`<span class="es-dot ${F(g.dot)}"></span>`:"")+`<span>${jt(g.label,d.q)}</span><span class="ac-sec" style="padding:0;margin-left:6px">${F(g.kind)}</span>`+(g.count!=null?`<span class="cnt">${g.count}</span>`:"")+"</div>").join(""),Q._items=c}function Dt(c){c&&(c.key==="name"?(d.q="",T.value="",d.selectedId=c.id):d.sel.add(c.key+":"+c.val),d.q=c.key==="name"?"":d.q,T.value=c.key==="name"?"":T.value,d.acOpen=!1,d.acIdx=-1,c.key!=="name"&&(d.q="",T.value=""),$.hidden=!T.value,Ge(),ve())}const Ue=c=>{f=c.slice(),e.items=f,ve()},$t=(c,g)=>Ue(f.map(b=>b.id===c?g(b):b));function kn(c,g){if(c==="open")d.selectedId=g.id,e.onOpen&&e.onOpen(g);else if(c==="rename"){d.renaming=g.id,ce();const b=A.querySelector(`[data-rename="${dt(g.id)}"]`);b&&(b.focus(),b.select());return}else if(c==="duplicate"){const b={...g,id:"dup-"+Date.now(),[n.name]:v(g)+" copy",[n.favorite]:!1,[n.date]:Date.now()};("source"in g||n.source in g)&&(b[n.source||"source"]="User"),Ue([b,...f]),d.selectedId=b.id,e.onDuplicate&&e.onDuplicate(b,g),ce()}else if(c==="send")e.onSend&&e.onSend(g);else if(c==="delete"){const b=f.findIndex(k=>k.id===g.id);Ue(f.filter(k=>k.id!==g.id)),e.onDelete&&e.onDelete(g);const w=()=>Ue((()=>{const k=f.slice();return k.splice(Math.min(b,k.length),0,g),k})());e.toast&&e.toast({text:`Deleted ${v(g)}`,undo:w})}}const dt=c=>String(c).replace(/["\\]/g,"\\$&");m.addEventListener("click",c=>{const g=c.target.closest("[data-facet]");if(!g)return;const b=g.getAttribute("data-facet");if(b==="fav:on")d.favOnly=!d.favOnly;else if(b.startsWith("rating:")){const w=+b.slice(7);d.minRating=d.minRating===w?0:w}else if(b.startsWith("f:")){const w=b.slice(2),k=w.indexOf(":"),L=w.slice(0,k)+":"+w.slice(k+1);d.sel.has(L)?d.sel.delete(L):d.sel.add(L)}ve()}),de.addEventListener("click",c=>{const g=c.target.closest("[data-clear]");if(!g)return;const b=g.getAttribute("data-clear");b==="all"?(d.sel.clear(),d.minRating=0,d.favOnly=!1,d.q="",T.value="",$.hidden=!0):b==="fav"?d.favOnly=!1:b==="rating"?d.minRating=0:b.startsWith("sel:")&&d.sel.delete(b.slice(4)),ve()}),S.addEventListener("click",c=>{const g=c.target.closest("[data-open]");if(!g)return;const b=f.find(w=>String(w.id)===g.getAttribute("data-open"));b&&(d.selectedId=b.id,e.onOpen&&e.onOpen(b))}),A.addEventListener("click",c=>{const g=c.target.closest("[data-fav]");if(g){c.stopPropagation(),$t(g.getAttribute("data-fav"),ne=>({...ne,[n.favorite]:!N(ne)}));const L=f.find(ne=>String(ne.id)===g.getAttribute("data-fav"));e.onFavorite&&L&&e.onFavorite(L);return}const b=c.target.closest("[data-menu]");if(b){c.stopPropagation();const L=b.getAttribute("data-menu");d.menuOpen=d.menuOpen===L?null:L,ce();return}const w=c.target.closest("[data-act]");if(w){c.stopPropagation();const L=w.closest(".lib-row"),ne=f.find(ge=>String(ge.id)===L.getAttribute("data-id"));d.menuOpen=null,kn(w.getAttribute("data-act"),ne);return}const k=c.target.closest(".lib-row");if(k){d.selectedId=k.getAttribute("data-id");const L=f.find(ne=>String(ne.id)===d.selectedId);e.onSelect&&e.onSelect(L),e.openOnRowClick&&L&&e.onOpen&&e.onOpen(L),ce()}}),A.addEventListener("keydown",c=>{const g=c.target.closest("[data-rename]");g&&(c.key==="Enter"&&ct(g.getAttribute("data-rename"),g.value),c.key==="Escape"&&ct(g.getAttribute("data-rename"),null))}),A.addEventListener("blur",c=>{const g=c.target.closest&&c.target.closest("[data-rename]");g&&ct(g.getAttribute("data-rename"),g.value)},!0);function ct(c,g){if(d.renaming=null,g!=null&&g.trim()){$t(c,w=>({...w,[n.name]:g.trim()}));const b=f.find(w=>String(w.id)===c);e.onRename&&b&&e.onRename(b,g.trim())}else ce()}const Ot=c=>{d.menuOpen&&!c.target.closest(".row-actions")&&(d.menuOpen=null,ce())};document.addEventListener("mousedown",Ot),T.addEventListener("input",()=>{d.q=T.value,d.acOpen=!0,d.acIdx=-1,$.hidden=!T.value,Ge(),ve()}),T.addEventListener("focus",()=>{d.q&&(d.acOpen=!0,Ge())}),T.addEventListener("blur",()=>setTimeout(()=>{d.acOpen=!1,Q.hidden=!0},120)),T.addEventListener("keydown",c=>{const g=Q._items||[];!d.acOpen||!g.length||(c.key==="ArrowDown"&&(c.preventDefault(),d.acIdx=Math.min(d.acIdx+1,g.length-1),Ge()),c.key==="ArrowUp"&&(c.preventDefault(),d.acIdx=Math.max(d.acIdx-1,0),Ge()),c.key==="Enter"&&d.acIdx>=0&&(c.preventDefault(),Dt(g[d.acIdx])))}),Q.addEventListener("mousedown",c=>{const g=c.target.closest("[data-ac]");g&&(c.preventDefault(),Dt((Q._items||[])[+g.getAttribute("data-ac")]))}),$.addEventListener("mousedown",c=>{c.preventDefault(),d.q="",T.value="",d.acOpen=!1,$.hidden=!0,Q.hidden=!0,ve()}),X.addEventListener("change",()=>{d.sort=X.value,ce()}),ue.addEventListener("click",()=>e.onNew&&e.onNew()),he.addEventListener("click",()=>e.onImport&&e.onImport()),ve();function Nn(c){const g=ee();if(!g.length)return;const b=g.findIndex(pt=>String(pt.id)===String(d.selectedId)),w=b<0?c>0?0:g.length-1:(b+c+g.length)%g.length,k=g[w];d.selectedId=k.id,e.onSelect&&e.onSelect(k),e.openOnRowClick&&e.onOpen&&e.onOpen(k),ce();const L=A.querySelector(`.lib-row[data-id="${dt(k.id)}"]`);if(!L)return;const ne=A.getBoundingClientRect(),ge=L.getBoundingClientRect();ge.top<ne.top?A.scrollTop-=ne.top-ge.top:ge.bottom>ne.bottom&&(A.scrollTop+=ge.bottom-ne.bottom)}return{setItems:Ue,getItems:()=>f.slice(),update:c=>{c&&c.items&&(f=c.items.slice()),ve()},getSelectedId:()=>d.selectedId,setSelectedId:c=>{d.selectedId=c,ce()},moveSelection:Nn,destroy(){document.removeEventListener("mousedown",Ot),s.innerHTML="",s.classList.remove("lib","no-facets")}}}function Bn(s){const t=Date.now(),e=typeof s=="number"?s:Date.parse(s);if(!Number.isFinite(e))return"";const n=Math.round((t-e)/864e5);return n<=0?"today":n===1?"yesterday":n<30?`${n}d ago`:n<365?`${Math.round(n/30)}mo ago`:`${Math.round(n/365)}y ago`}function Gn(s){const t=Math.abs(s),e=s<0?"−":"";return t>=1e3?`${e}${(t/1e3).toFixed(t>=1e4?1:2)}k`:t>=100?e+Math.round(t):t>=10?e+t.toFixed(1):e+t.toFixed(2)}const Tt=s=>String(Number(s.toPrecision(7))).replace("-","−");function Un(s){const t=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(s).trim().replace(",","."));if(!t)return null;let e=Number(t[2]);return/^k/i.test(t[3]??"")&&(e*=1e3),(t[1]==="-"||t[1]==="−")&&(e=-e),{value:e,percent:t[3]==="%"}}function Vn(s,{shown:t,editable:e,commit:n,leave:r,onUnreadable:a}){let i=null;const o=()=>{i=e(),s.value=i};function l(){if(i===null||s.value===i)return!0;const p=s.value,f=n(p);return f||a==null||a(p),o(),f}return s.addEventListener("focus",()=>{var p;o(),(p=s.select)==null||p.call(s)}),s.addEventListener("change",l),s.addEventListener("blur",()=>{l(),i=null,s.value=t()}),s.addEventListener("keydown",p=>{var f;p.key==="Enter"?(p.preventDefault(),l()?r==null||r():(f=s.select)==null||f.call(s)):p.key==="Escape"&&i!==null&&(p.preventDefault(),p.stopPropagation(),o(),r==null||r())}),{paint(){i===null?s.value=t():s.value===i&&o()}}}function Wn(s,t){let e=null;const n=()=>{clearTimeout(e),e=null};s.addEventListener("pointerdown",r=>{var o;if(r.button>0||s.disabled)return;const a=document.activeElement;a&&a!==s&&((o=s.parentElement)!=null&&o.contains(a))&&a.blur(),n(),t();const i=()=>{if(s.disabled||!s.isConnected)return n();t(),e=setTimeout(i,70)};e=setTimeout(i,420)});for(const r of["pointerup","pointercancel","pointerleave","blur"])s.addEventListener(r,n);return s.addEventListener("click",r=>{r.detail===0&&t()}),s.addEventListener("contextmenu",r=>{r.preventDefault(),r.stopPropagation()}),n}let Kn=0;function Zt(s,t={}){const e={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...t},n=m=>Math.max(e.min,Math.min(e.max,m));e.value=n(e.value),e.default===void 0&&(e.default=e.value);const r=`es-slider-${++Kn}`,a=document.createElement("div");a.className="es-slider",a.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${r}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">−</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${r}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${r}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,s.replaceChildren(a);const i=m=>a.querySelector(m),o=i(".es-slider-label"),l=i(".es-slider-val"),p=i(".es-slider-track"),f=i(".es-slider-fill"),d=i(".es-slider-thumb"),h=i(".es-slider-ends"),v=[...a.querySelectorAll(".es-stepper")],N=()=>e.curve==="exp"&&e.min>0,E=m=>Number(m.toPrecision(12)),R=m=>{const y=N()?Math.log(m/e.min)/Math.log(e.max/e.min):(m-e.min)/(e.max-e.min||1);return Math.max(0,Math.min(1,y))},j=m=>{const y=e.curve==="int"?e.step||1:e.step;return n(E(y?e.min+Math.round((m-e.min)/y)*y:m))},D=m=>(m=Math.max(0,Math.min(1,m)),j(N()?e.min*(e.max/e.min)**m:e.min+m*(e.max-e.min))),te=()=>e.min<0&&e.max>0?R(0):.5,M=m=>e.format?e.format(m):e.curve==="int"?Tt(m):Gn(m);function G(m){var y,u;return!((y=e.ends)!=null&&y[0])||!((u=e.ends)!=null&&u[1])?"":m<.4?`, toward ${e.ends[0]}`:m>.6?`, toward ${e.ends[1]}`:", in the middle"}const H=()=>Math.max(Math.abs(e.min),Math.abs(e.max))<=2,U=()=>H()&&/%$/.test(M(e.value)),se=Vn(l,{shown:()=>M(e.value),editable:()=>e.parse||U()?M(e.value):Tt(e.value),commit(m){if(e.disabled)return!0;const y=e.parse?null:Un(m),u=e.parse?e.parse(m):y&&(U()||y.percent&&H()?y.value/100:y.value);return u==null||!Number.isFinite(u)?!1:(ae(e.curve==="int"?j(u):n(u)),!0)},leave:()=>p.focus({preventScroll:!0}),onUnreadable:m=>{var y;return(y=e.onUnreadable)==null?void 0:y.call(e,m)}});function re(){const m=[e.min,e.max,e.default,e.value,D(.25),D(.5),D(.75)].map(y=>M(y).length);l.style.width=`calc(${Math.max(...m)+.5}ch + 12px)`}function Y(){var u,x,C,_;const m=R(e.value);a.hidden=!!e.hidden,a.classList.toggle("es-disabled",!!e.disabled),a.classList.toggle("es-bipolar",!!e.bipolar),a.classList.toggle("es-compact",!!e.compact),a.style.setProperty("--es-slider-hue",e.hue),a.style.setProperty("--es-slider-centre",`${te()*100}%`),o.textContent!==e.label&&(o.textContent=e.label);const y=e.bipolar?Math.min(m,te()):0;f.style.left=`${y*100}%`,f.style.width=`${(e.bipolar?Math.abs(m-te()):m)*100}%`,d.style.left=`${m*100}%`,p.setAttribute("aria-valuemin",String(e.min)),p.setAttribute("aria-valuemax",String(e.max)),p.setAttribute("aria-valuenow",String(e.value)),p.setAttribute("aria-valuetext",M(e.value)+G(m)),e.disabled?p.setAttribute("aria-disabled","true"):p.removeAttribute("aria-disabled"),l.readOnly=!!e.disabled,v[0].disabled=!!e.disabled||e.value<=e.min,v[1].disabled=!!e.disabled||e.value>=e.max,h.hidden=!((u=e.ends)!=null&&u[0]||(x=e.ends)!=null&&x[1]),h.children[0].textContent=((C=e.ends)==null?void 0:C[0])??"",h.children[1].textContent=((_=e.ends)==null?void 0:_[1])??"",se.paint()}function ae(m){var y;e.disabled||m===e.value||(e.value=m,Y(),(y=e.onChange)==null||y.call(e,e.value))}function ee(m,y=!1){e.curve==="int"?ae(n(E(e.value+m*(y?1:e.step||1)))):e.step?ae(n(E(e.value+m*e.step*(y?.1:1)))):ae(D(R(e.value)+m*(y?.25:1)/100))}function ie(){e.disabled||(e.onReset?e.onReset(e.default):ae(n(e.default)))}let O=null;const be=m=>{O&&!O.contains(m.target)&&le(!1)};function le(m=!0){if(!O)return;const y=O;O=null,document.removeEventListener("pointerdown",be,!0),y.remove(),m&&p.focus({preventScroll:!0})}function de(){if(e.disabled)return;le(!1),O=document.createElement("div"),O.className="es-slider-menu",O.setAttribute("role","menu"),O.setAttribute("aria-label",e.label);const m=(u,x)=>{const C=document.createElement("button");return C.type="button",C.tabIndex=-1,C.setAttribute("role","menuitem"),C.textContent=u,C.addEventListener("click",()=>{le(!1),x()}),O.append(C),C},y=m(`Reset to default (${M(e.default)})`,()=>{ie(),p.focus({preventScroll:!0})});m("Type a value",()=>l.focus()),O.addEventListener("keydown",u=>{const x=[...O.children],C=x.indexOf(document.activeElement);if(u.key==="Escape")le();else if(u.key==="Tab"){le();return}else if(u.key==="ArrowDown")x[(C+1)%x.length].focus();else if(u.key==="ArrowUp")x[(C-1+x.length)%x.length].focus();else if(u.key==="Home")x[0].focus();else if(u.key==="End")x.at(-1).focus();else return;u.preventDefault(),u.stopPropagation()}),document.addEventListener("pointerdown",be,!0),a.append(O),y.focus({preventScroll:!0})}a.addEventListener("contextmenu",m=>{m.target===l&&document.activeElement===l||(m.preventDefault(),O||de())});let S=null;p.addEventListener("pointerdown",m=>{if(m.button>0||e.disabled)return;m.preventDefault(),S==null||S(),p.focus({preventScroll:!0});try{p.setPointerCapture(m.pointerId)}catch{}p.classList.add("es-dragging");const y=Math.max(40,p.getBoundingClientRect().width);let u=R(e.value),x=m.clientX,C=m.clientY,_=!1,T=!1;const $=setTimeout(()=>{_||(X(),de())},650),Q=V=>{if(V.pointerId!==m.pointerId)return;const ue=Math.abs(V.clientX-m.clientX),he=Math.abs(V.clientY-m.clientY);if((ue>3||he>3)&&(_=!0),!_)return;he>26&&he>ue&&(T=!0);const ke=T||V.shiftKey||V.altKey;p.classList.toggle("es-fine",ke);const De=V.clientX-x+(T?C-V.clientY:0);x=V.clientX,C=V.clientY,u=Math.max(0,Math.min(1,u+De*(ke?.1:1)/y)),De&&ae(D(u))},X=V=>{V&&V.pointerId!==m.pointerId||(clearTimeout($),p.classList.remove("es-dragging","es-fine"),p.removeEventListener("pointermove",Q),p.removeEventListener("pointerup",X),p.removeEventListener("pointercancel",X),S=null)};S=X,p.addEventListener("pointermove",Q),p.addEventListener("pointerup",X),p.addEventListener("pointercancel",X)});let A=0;a.addEventListener("wheel",m=>{const y=document.activeElement;if(!(e.disabled||y!==p&&y!==l||!m.deltaY)){if(m.preventDefault(),Math.abs(m.deltaY)>=50||m.deltaMode){A=0,ee(m.deltaY<0?1:-1);return}A+=m.deltaY,Math.abs(A)>=24&&(ee(A<0?1:-1),A=0)}},{passive:!1}),p.addEventListener("keydown",m=>{if(m.ctrlKey||m.metaKey)return;const y=m.key;if(y==="ArrowRight"||y==="ArrowUp")ee(1,m.shiftKey);else if(y==="ArrowLeft"||y==="ArrowDown")ee(-1,m.shiftKey);else if(y==="PageUp")ee(10);else if(y==="PageDown")ee(-10);else if(y==="Home")ae(e.min);else if(y==="End")ae(e.max);else if(y==="Backspace"||y==="Delete")ie();else if(y==="ContextMenu"||y==="F10"&&m.shiftKey)de();else return;m.preventDefault()});const P=v.map(m=>Wn(m,()=>ee(Number(m.dataset.d))));return re(),Y(),{el:a,get value(){return e.value},update(m){Object.assign(e,m),e.value=n(e.value),["min","max","step","curve","format","default"].some(y=>y in m)&&re(),Y()},destroy(){S==null||S(),P.forEach(m=>m()),le(!1),a.remove()}}}function Yn(s){if(!s||typeof s!="object")return!1;const t=s;if(t.isContentEditable)return!0;const e=t.tagName;return e==="INPUT"||e==="TEXTAREA"||e==="SELECT"}function Qn(s){return!!(s.metaKey||s.ctrlKey||s.altKey)}const Xn="enkerli.prefs.v1";function Jn(){var s;try{const t=(s=globalThis.localStorage)==null?void 0:s.getItem(Xn),e=t?JSON.parse(t):{};return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return{}}}function Zn(){return Jn().singleKeyShortcuts!==!1}function es(s){return Zn()&&!Qn(s)&&!Yn(s.target)}let Ne=null;function ts(){return Ne&&document.body.contains(Ne)||(Ne=document.createElement("div"),Ne.className="toasts",Ne.setAttribute("role","status"),Ne.setAttribute("aria-live","polite"),document.body.appendChild(Ne)),Ne}function ns(s,t){t!=null&&(t instanceof Node?s.appendChild(t):s.textContent=String(t))}function Ze(s,t){const e=typeof s=="object"&&s!==null&&!(s instanceof Node)?s:{text:s},{text:n,undo:r,undoLabel:a="Undo",duration:i=6e3}=e,o=ts(),l=document.createElement("div");l.className="toast";const p=document.createElement("span");p.className="ttext",ns(p,n),l.appendChild(p);let f=null;const d=()=>{f&&(clearTimeout(f),f=null),l.remove()};if(typeof r=="function"){const v=document.createElement("button");v.className="undo",v.textContent=a,v.addEventListener("click",()=>{r(),d()}),l.appendChild(v)}const h=document.createElement("button");return h.className="x",h.setAttribute("aria-label","Dismiss"),h.textContent="×",h.addEventListener("click",d),l.appendChild(h),o.appendChild(l),i>0&&(f=setTimeout(d,i)),{dismiss:d}}const et=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],ze="http://www.w3.org/2000/svg",Fe={chord:{fill:"var(--es-accent)",stroke:"var(--es-accent)",width:1.5,text:"var(--es-accent-fg)",glyph:""},scale:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,text:"var(--es-fg-2)",glyph:""},tension:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,dash:"2 2",text:"var(--es-fg-2)",glyph:"•"},avoid:{fill:"var(--es-bg-sunken)",stroke:"var(--es-danger)",width:1.5,dash:"3 2",text:"var(--es-fg-muted)",glyph:"⊘"},off:{fill:"var(--es-bg)",stroke:"var(--es-border)",width:1,text:"var(--es-fg-muted)",glyph:""}};function en({turned:s=!1,...t}){const e=ss(t);if(!s)return e;const n=Math.max(...e.map(r=>r.y));return e.map(r=>({...r,x:n-r.y,y:r.x}))}function ss({layout:s,rows:t,cols:e,baseMidi:n,rowStep:r,colStep:a,diagonals:i=[3,4],scale:o=null}){const l=[],p=rs(n,o);if(s==="exquis"){const[f,d]=i;for(let h=0;h<t;h++){const v=t-1-h,N=v%2;for(let E=0;E<e-N;E++){const R=E+N*.5,j=p(Math.round(v*(f+d)/2+R*(d-f)));l.push({row:h,col:E,x:R,y:h*.866,midi:j,pc:(j%12+12)%12})}}return l}for(let f=0;f<t;f++){const d=s==="hex"?e-f%2:e;for(let h=0;h<d;h++){const v=s==="hex"?h+f%2*.5:h,N=s==="hex"?f*.866:f,E=p((t-1-f)*r+h*a);l.push({row:f,col:h,x:v,y:N,midi:E,pc:(E%12+12)%12})}}return l}function rs(s,t){const e=t?[...new Set([...t].map(i=>(i%12+12)%12))].sort((i,o)=>i-o):null;if(!e||!e.length)return i=>s+i;const n=e.length,r=Math.floor(s/12);let a=e.findIndex(i=>r*12+i>=s);return a=a<0?n:a,i=>{const o=a+i,l=Math.floor(o/n);return(r+l)*12+e[(o%n+n)%n]}}function as({layout:s,rowStep:t=5,colStep:e=1,diagonals:n=[3,4]}){return s==="exquis"?Math.max(n[1],n[0]+1)/Math.max(1,n[1]-n[0]):Math.ceil(t/Math.max(1,e))+(s==="hex"?1:0)}const Ke={"chromatic-square":{name:"Chromatic square",hint:"rows a fourth apart",layout:"square",rowStep:5,colStep:1},exquis:{name:"Exquis",hint:"a semitone across, thirds up",layout:"exquis",diagonals:[3,4]},"scale-square":{name:"Scale square",hint:"the set’s notes in order, rows three notes apart",layout:"square",rowStep:3,colStep:1,inSet:!0},"scale-hex":{name:"Scale hex",hint:"the set’s notes in order, thirds of the set up",layout:"exquis",diagonals:[2,3],inSet:!0}},is=55,yt=44,os=12,Et=.1,tn=s=>s==="square"?.92:.95;function nn(s,t,e=Et){const n=tn(s.layout),r=Math.min(os,Math.round(t/(t<600?64:76)),Math.floor(n*t/is-2*e)),a=Math.max(as(s),r),i=t/(a+2*e);return{cols:a,unit:i,px:n*i}}function ls(s,t,e=Et){const n=Object.keys(Ke),r=Math.max(0,n.indexOf(s)),a=[...n.slice(r),...n.slice(0,r)].map(i=>({id:i,...nn(Ke[i],t,e)}));return a.find(i=>i.px>=yt)??a.reduce((i,o)=>o.px>i.px?o:i)}function ds(s,t,e,n){const r=[];for(let a=0;a<6;a++){const i=Math.PI/3*a+(n?0:Math.PI/6);r.push(`${s+e*Math.cos(i)},${t+e*Math.sin(i)}`)}return r.join(" ")}let cs=0;function ps(s,t={}){const e=`pads${++cs}`,n={layout:"hex",rows:7,cols:6,baseMidi:48,rowStep:5,colStep:2,highlight:new Set,highlight2:new Set,labels:"note",names:null,cellSize:44,onTap:null,colorByPc:!1,roles:null,now:new Set,pads:null,fit:!1,turned:!1,set:null,scale:null,onNote:null,onLayout:null,label:null,...t.pads?{rows:5}:{},...t};n.highlight=new Set(n.highlight),n.highlight2=new Set(n.highlight2),n.now=new Set(n.now);const r=document.createElementNS(ze,"svg");r.setAttribute("role","group"),s.replaceChildren(r);const a=new Map;let i=[],o=[],l=-1,p=0,f=0,d=0,h=null,v=!0,N=!1;const E=()=>!!(n.onTap||n.onNote),R=()=>!!(n.pads||n.fit),j=document.createElementNS(ze,"path");j.setAttribute("class","es-pg-ring"),j.setAttribute("aria-hidden","true");function D(){var _;if(!R())return{...n};f=s.clientWidth||360;const u=n.margin??Et,x=n.pads?ls(n.pads,f,u):{id:null,...nn(n,f,u)},C=x.id?Ke[x.id]:{};return d=x.px,h={wanted:n.pads,shown:x.id,cols:x.cols,px:x.px},{...n,...C,scale:C.inSet?((_=n.set)==null?void 0:_.pcs)??null:x.id?null:n.scale,cols:x.cols,cellSize:x.unit,margin:u}}function te(){const u=Ke[h.shown],x=Ke[n.pads];return`${h.shown===n.pads||!x?"":`${x.name} needs more room than there is here, so the pads show ${u.name} instead. `}${u.name}: ${u.hint}.`}function M(){var he,ke,De,Xe,je;const u=(he=r.ownerDocument)==null?void 0:he.activeElement,x=!!u&&u!==r&&r.contains(u),C=i[l],_=D();i=en(_),o=[];const T=n.set?new Set(n.set.pcs):null;r.setAttribute("aria-label",n.label??(n.set?`Pads, ${n.set.name??[...T].map(J=>et[J]).join(", ")} on ${et[n.set.tonic]} marked`:"Pitch grid")),r.classList.toggle("es-pg-plays",!!n.onNote);const $=_.cellSize,Q=Math.max(...i.map(J=>J.x))+1,X=Math.max(...i.map(J=>J.y))+1,V=_.margin??.6;r.setAttribute("viewBox",`-${$*V} -${$*V} ${Q*$+$*2*V} ${X*$+$*2*V}`),r.style.width=R()?"100%":`${Q*$}px`,r.style.height=R()?"auto":"",r.style.display=R()?"block":"";const ue=[];for(const J of i){const ye=J.x*$+$/2,Te=J.y*$+$/2,ce=n.highlight.has(J.pc),Se=n.highlight2.has(J.pc),qe=_.layout!=="square",Ce=!!T&&!T.has(J.pc),$e=Ce?Math.min(1,Math.max(.8,yt/(tn(_.layout)*$))):1,W=qe?document.createElementNS(ze,"polygon"):document.createElementNS(ze,"rect");qe?W.setAttribute("points",ds(ye,Te,$*.55*$e,_.turned)):(W.setAttribute("x",ye-$*.46*$e),W.setAttribute("y",Te-$*.46*$e),W.setAttribute("width",$*.92*$e),W.setAttribute("height",$*.92*$e),W.setAttribute("rx",$*.18));const Be=((ke=n.roles)==null?void 0:ke.get(J.pc))??null;if(T){const K=J.pc===n.set.tonic;W.setAttribute("fill",Ce?"var(--es-bg)":K?"var(--es-accent)":"var(--es-bg-raised)"),W.setAttribute("stroke",Ce?"var(--es-border-strong)":K?"var(--es-accent)":"var(--es-fg-2)"),W.setAttribute("stroke-width",Ce?"1":"2"),Ce&&W.setAttribute("stroke-dasharray","4 3")}else if(n.roles){const K=Fe[Be]??Fe.off;W.setAttribute("fill",K.fill),W.setAttribute("stroke",K.stroke),W.setAttribute("stroke-width",String(K.width)),K.dash&&W.setAttribute("stroke-dasharray",K.dash)}else n.colorByPc?(W.setAttribute("fill",`var(--es-pc-pad-${J.pc})`),W.setAttribute("stroke",ce||Se?"var(--es-fg)":"var(--es-border-strong)"),W.setAttribute("stroke-width",ce||Se?"3":"1")):(W.setAttribute("fill",ce?"var(--es-dim-breath)":Se?"var(--es-dim-pressure)":"var(--es-bg-raised)"),W.setAttribute("stroke",ce||Se?"var(--es-border-strong)":"var(--es-border)"),W.setAttribute("stroke-width","1"));if(n.now.has(J.pc)&&W.classList.add("es-pg-now"),W.dataset.midi=String(J.midi),W.dataset.cell=`${J.row},${J.col}`,E()&&(W.setAttribute("role","button"),W.setAttribute("tabindex","-1"),W.setAttribute("aria-label",A(J)),n.onTap&&W.setAttribute("aria-pressed",String(ce||Se)),W.style.cursor="pointer"),o.push(W),ue.push(W),n.labels!=="none"&&!Ce){const K=document.createElementNS(ze,"text");K.setAttribute("x",ye),K.setAttribute("y",Te),K.setAttribute("text-anchor","middle"),K.setAttribute("dominant-baseline","central"),K.setAttribute("font-size",String($*.32)),K.setAttribute("font-family","var(--es-font-sans)"),K.setAttribute("fill",T?J.pc===n.set.tonic?"var(--es-accent-fg)":"var(--es-fg)":n.roles?(Fe[Be]??Fe.off).text:n.colorByPc?`var(--es-pc-pad-ink-${J.pc})`:ce||Se?"var(--es-accent-fg)":"var(--es-fg-2)"),K.setAttribute("pointer-events","none"),K.textContent=P(J),ue.push(K)}const ve=n.roles&&!T?(Fe[Be]??Fe.off).glyph:"";if(ve){const K=document.createElementNS(ze,"text");K.setAttribute("x",ye+$*.28),K.setAttribute("y",Te-$*.24),K.setAttribute("text-anchor","middle"),K.setAttribute("dominant-baseline","central"),K.setAttribute("font-size",String($*.26)),K.setAttribute("fill",ve==="⊘"?"var(--es-danger)":"var(--es-fg-muted)"),K.setAttribute("pointer-events","none"),K.textContent=ve,ue.push(K)}}if(r.replaceChildren(...ue,j),E()){const J=C?i.findIndex(ye=>ye.row===C.row&&ye.col===C.col):-1;l=J>=0?J:G(),(De=o[l])==null||De.setAttribute("tabindex","0"),x&&((Xe=o[l])==null||Xe.focus())}U(),se(),h&&n.pads&&((je=n.onLayout)==null||je.call(n,{...h,words:te()}))}function G(){return n.set?Math.max(0,i.reduce((u,x,C)=>x.pc===n.set.tonic&&(u<0||x.midi<i[u].midi)?C:u,-1)):0}const H=u=>o.indexOf(u);function U(){const u=new Set([...a.values()].map(x=>`${x.row},${x.col}`));for(const x of o)x.classList.toggle("es-pg-held",u.has(x.dataset.cell))}function se(){var Q;const u=v&&o.includes(document.activeElement)?document.activeElement:null;if(!u){j.removeAttribute("d");return}const x=((Q=u.getAttribute("points"))==null?void 0:Q.split(" ").map(X=>X.split(",").map(Number)))??(()=>{const[X,V,ue,he]=["x","y","width","height"].map(ke=>Number(u.getAttribute(ke)));return[[X,V],[X+ue,V],[X+ue,V+he],[X,V+he]]})(),C=x.reduce((X,V)=>X+V[0],0)/x.length,_=x.reduce((X,V)=>X+V[1],0)/x.length,T=Math.max(...x.map(([X,V])=>Math.hypot(X-C,V-_))),$=(T+5)/T;j.setAttribute("d",`M${x.map(([X,V])=>`${C+(X-C)*$} ${_+(V-_)*$}`).join("L")}Z`)}function re(u,x,C){var _;Y(u),a.set(u,x),U(),(_=n.onNote)==null||_.call(n,{type:"on",id:`${e}-${u}`,pitch:x.midi,press:C,timbre:.5})}function Y(u){var C;const x=a.get(u);x&&(a.delete(u),U(),(C=n.onNote)==null||C.call(n,{type:"off",id:`${e}-${u}`,pitch:x.midi,press:0,timbre:.5}),a.size||m())}function ae(u){var x;u<0||u===l||!o[u]||((x=o[l])==null||x.setAttribute("tabindex","-1"),l=u,o[u].setAttribute("tabindex","0"),o[u].focus())}const ee=u=>n.turned?u.y:u.x;function ie(u,x){let C=-1;return i.forEach((_,T)=>{if(_.row!==u.row+x)return;const $=Math.abs(ee(_)-p),Q=C<0?1/0:Math.abs(ee(i[C])-p);$<Q+1e-9&&(C=T)}),C}const O=u=>i.reduce((x,C,_)=>u*C.midi>u*i[x].midi?_:x,0);r.addEventListener("keydown",u=>{var $;const x=H(u.target);if(x<0||!E()||u.altKey||u.ctrlKey||u.metaKey)return;v=!0;const C=i[x],_=n.turned?{ArrowLeft:"ArrowDown",ArrowRight:"ArrowUp",ArrowUp:"ArrowLeft",ArrowDown:"ArrowRight"}[u.key]??u.key:u.key,T={ArrowLeft:()=>{var Q;return((Q=i[x-1])==null?void 0:Q.row)===C.row?x-1:x},ArrowRight:()=>{var Q;return((Q=i[x+1])==null?void 0:Q.row)===C.row?x+1:x},ArrowUp:()=>ie(C,-1),ArrowDown:()=>ie(C,1),Home:()=>O(-1),End:()=>O(1)}[_];T?(u.preventDefault(),N=_==="ArrowUp"||_==="ArrowDown",ae(T()),N=!1,se()):(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),n.onNote&&!u.repeat&&!a.has("key")&&re("key",C,.6),($=n.onTap)==null||$.call(n,C))}),r.addEventListener("keyup",u=>{(u.key==="Enter"||u.key===" ")&&Y("key")});const be=u=>{var C;const x=H(u.target);x<0||(x!==l&&((C=o[l])==null||C.setAttribute("tabindex","-1"),l=x,o[x].setAttribute("tabindex","0")),N||(p=ee(i[x])),se())},le=()=>{Y("key"),v=!0,j.removeAttribute("d")};s.addEventListener("focusin",be),s.addEventListener("focusout",le);let de=-1/0,S=null;r.addEventListener("pointerdown",u=>{var C;v=!1;const x=H(u.target);if(!(x<0||u.button>0||!n.onNote)){de=performance.now(),S=i[x];try{(C=r.setPointerCapture)==null||C.call(r,u.pointerId)}catch{}re(`p${u.pointerId}`,i[x],u.pointerType==="pen"&&u.pressure>0?u.pressure:.6)}});for(const u of["pointerup","pointercancel","lostpointercapture"])r.addEventListener(u,x=>{de=performance.now(),Y(`p${x.pointerId}`)});r.addEventListener("click",u=>{var C;const x=i[H(u.target)]??S;S=null,x&&((C=n.onTap)==null||C.call(n,x),n.onNote&&performance.now()-de>500&&(re("press",x,.6),setTimeout(()=>Y("press"),400)))});function A(u){var T,$;const x=Math.floor(u.midi/12)-1,C=((T=n.names)==null?void 0:T.get(u.pc))??et[u.pc];if(n.set)return`${C}${x}, ${u.pc===n.set.tonic?"the tonic":new Set(n.set.pcs).has(u.pc)?"in the set":"outside the set"}`;const _=($=n.roles)==null?void 0:$.get(u.pc);return _?`${C}${x}, ${_} tone`:`${C}${x}`}function P(u){var x;return n.labels==="midi"?String(u.midi):(x=n.names)!=null&&x.has(u.pc)?n.names.get(u.pc):n.labels==="pc"?String(u.pc):et[u.pc]}function m(){if(!R()||a.size)return;const u=s.clientWidth;u&&(Math.abs(u-f)>20||u<f&&d*u/f<yt)&&M()}const y=typeof ResizeObserver=="function"?new ResizeObserver(m):null;return y==null||y.observe(s),M(),{el:r,get layout(){return h&&{...h}},update(u){Object.assign(n,u),u.highlight!==void 0&&(n.highlight=new Set(u.highlight)),u.highlight2!==void 0&&(n.highlight2=new Set(u.highlight2)),u.now!==void 0&&(n.now=new Set(u.now)),M()},destroy(){y==null||y.disconnect();for(const u of[...a.keys()])Y(u);s.removeEventListener("focusin",be),s.removeEventListener("focusout",le),r.remove()}}}const Ae=11;function Lt(s){return s%2===0?6:5}const sn=(()=>{const s=[0];for(let t=1;t<Ae;t++){const e=s[t-1];s.push(e+(t%2===1?4:3))}return s})(),wt=(()=>{const s=[0];for(let t=1;t<Ae;t++){const e=Lt(t-1);s.push(s[t-1]+e)}return s})();let rn="intervals";function us(){return rn==="chromatic"?wt:sn}function ht(s){if(s!=="intervals"&&s!=="chromatic")throw new Error(`Invalid grid mode: ${s}. Must be 'intervals' or 'chromatic'.`);rn=s}const kt=new Proxy({},{get(s,t){const e=us();if(typeof t=="symbol")return e[t];if(t==="length")return e.length;const n=parseInt(t);return isNaN(n)?e[t]:e[n]}});function Pe(s,t){return kt[s]+t}function hs(s){for(let t=0;t<Ae;t++)if(s>=kt[t]){const e=s-kt[t];if(e>=0&&e<Lt(t))return{row:t,col:e}}throw new Error(`Invalid pad index: ${s}`)}const an={portrait:{w:38,h:33}};function zt(s,t,e=48){const n=an.portrait,r=t*n.w+(s%2?n.w/2:0)+e,a=(Ae-1-s)*n.h+e;return{x:r,y:a}}function on(s,t,e,n){const{x:r,y:a}=zt(s,t),{x:i,y:o}=zt(e,n);return Math.sqrt((i-r)**2+(o-a)**2)/an.portrait.w}const It=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];function ln(s,t=null){const e=(s%12+12)%12;return`${(t==null?void 0:t.get(e))??It[e]}${Math.floor(s/12)-1}`}function fs(s){const t=String(s).trim().replace("♯","#").replace("♭","b").replace("−","-");if(/^\d+$/.test(t))return Number(t);const e=t.match(/^([a-g])(#|b)?(-?\d)$/i);if(!e)return null;const n={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[e[1].toLowerCase()];return(Number(e[3])+1)*12+n+(e[2]==="#"?1:e[2]?-1:0)}const Ye="http://www.w3.org/2000/svg",pe=50,Ft={layout:"exquis",rows:Ae,cols:6,cellSize:pe},gs={diagonals:[5,6],labels:"midi",baseMidi:0,names:null},ms={layout:"square",rows:5,cols:5,rowStep:5,colStep:1,cellSize:pe,turned:!1};function bs(s,{onPad:t}){s.classList.add("ef-pads");const e=document.createElement("div"),n=document.createElementNS(Ye,"svg");n.setAttribute("class","ef-fingers"),n.setAttribute("aria-hidden","true"),s.replaceChildren(e,n);let r=!0;const a=ps(e,{...Ft,colorByPc:!0,label:"Exquis pads",onTap:i=>t({row:r?Ae-1-i.row:i.row,col:i.col,midi:i.midi,pc:i.pc,hex:r})});return{draw({layout:i,turned:o,labels:l,baseMidi:p,highlight:f,names:d,pattern:h,inOrder:v=!1}){r=i!=="square";const N=new Set(f),E={...r?{...Ft,turned:o,diagonals:[3,4]}:ms,baseMidi:p,labels:l,names:l==="note"?d:null,...v&&gs};a.update({...E,highlight:N,label:r?"Exquis pads":"Pads, rows a fourth apart"}),n.setAttribute("viewBox",a.el.getAttribute("viewBox")),n.replaceChildren();const R=[],j=vs(h,r,p);for(const D of en(E)){const te=j(D);!v&&N.has(D.pc)&&n.append(xs(D,r,E.turned)),te&&R.push(ys(D.x*pe+pe*.8,D.y*pe+pe*.2,te)),a.el.querySelector(`[data-cell="${D.row},${D.col}"]`).setAttribute("aria-label",[v?`Pad ${D.midi}`:ln(D.midi,d),!v&&N.has(D.pc)&&"lit",te&&`${te.hand} hand, finger ${te.finger}`].filter(Boolean).join(", "))}n.append(...R)},destroy(){a.destroy(),s.replaceChildren()}}}function vs(s,t,e){if(!s)return()=>null;if(t)return r=>s.getFingering(Ae-1-r.row,r.col);const n=new Map;for(const[r,a]of s.fingerings){const[i,o]=r.split(",").map(Number),l=((e+Pe(i,o))%12+12)%12;n.has(l)||n.set(l,a)}return r=>n.get(r.pc)??null}function xs({x:s,y:t},e,n){const r=(s+.5)*pe,a=(t+.5)*pe,i=document.createElementNS(Ye,e?"polygon":"rect");i.setAttribute("class","ef-lit");const o=e?{points:Array.from({length:6},(l,p)=>Math.PI/3*p+(n?0:Math.PI/6)).map(l=>`${r+pe*.51*Math.cos(l)},${a+pe*.51*Math.sin(l)}`).join(" ")}:{x:r-pe*.44,y:a-pe*.44,width:pe*.88,height:pe*.88,rx:pe*.17};for(const[l,p]of Object.entries(o))i.setAttribute(l,p);return i}function ys(s,t,{hand:e,finger:n}){const r=document.createElementNS(Ye,"g");r.setAttribute("class",`ef-finger ${e}`);const a=document.createElementNS(Ye,"circle"),i=document.createElementNS(Ye,"text");for(const[o,l]of Object.entries({cx:s,cy:t,r:pe*.2}))a.setAttribute(o,l);for(const[o,l]of Object.entries({x:s,y:t,"text-anchor":"middle","dominant-baseline":"central","font-size":pe*.28}))i.setAttribute(o,l);return i.textContent=String(n),r.append(a,i),r}const ws=`/**
 * @enkerli/ui — shared component classes over the tokens.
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

/* ── MTILT wordmark (interim lockup; docs/DESIGN_AGENT_ANSWERS.md §5) ──
   The suite's name, decided but not yet given a real identity pass —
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
  /* Interactive boundary: must identify the control (WCAG 1.4.11 ≥3:1).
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
/* House rule (DESIGN.md): touch targets ≥44px on coarse pointers — "small"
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

/* A file picker that looks like the button it is: <label class="es-btn es-file">Open a take…<input type="file"></label>.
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

/* ── The parts a page is laid out with ───────────────────────────────── */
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

/* ── The set a piece plays in (components/set-pill.js) ───────────────── */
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

/* ── Collapsible section shell (the PitchFold grammar, suite-wide) ────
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
  content: "▸";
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

/* ── Form controls: custom select (no OS chrome) ─────────────────────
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

/* ── Transport with arming affordance (plugin chrome) ────────────────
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

/* ── Slider with steppers (components/slider.js), from Vane's patch slider ──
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

/* ── Range slider (dual-thumb output range; see components/range-slider.js)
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
/* steppers: true — the label above, a value field and − + for each end, the span in words */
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

/* ── Knob ("a slider that looks like a knob"; see components/knob.js,
   docs/DESIGN_AGENT_ANSWERS.md §3) — circular body, VERTICAL-drag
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

/* ── Leadsheet editor (components/leadsheet-editor.js) ────────────────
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
/* A cell is a tap/press target, never selectable text — press-and-hold must
   not trigger native text selection or the iOS callout menu. */
.es-ls-chord, .es-ls-caret, .es-ls-repeat, .es-ls-grip, .es-ls-ghost-cell {
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
}
/* The whole cell lifts (press-and-hold on touch; grip on desktop) — show grab. */
.es-ls.editing .es-ls-chord { cursor: grab; touch-action: pan-y; }
.es-ls.editing .es-ls-chord:active { cursor: grabbing; }
.es-ls-chord.moving { cursor: grabbing; }
.es-ls-chord:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-ls-name { font-size: 1.125rem; font-weight: 600; line-height: 1.1; white-space: nowrap; overflow: hidden; }
.es-ls-sub { display: flex; align-items: center; gap: var(--es-space-1); min-height: 1em; }
.es-ls-real { font-size: var(--es-text-sm); color: var(--es-fg-muted); font-family: var(--es-font-mono); }
/* Consonance: small inline dot, dark (dissonant) → bright (consonant) */
.es-ls-consonance { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 0 1px rgba(0, 0, 0, .12); }

/* Rating: a tap in rate mode reinforces/weakens the move into a chord; the
   effect shows as a tint, not buttons. */
.es-ls-chord.rated-up { box-shadow: inset 0 -2px 0 hsl(140, 55%, 45%); }
.es-ls-chord.rated-down { box-shadow: inset 0 -2px 0 hsl(8, 60%, 52%); }
.es-ls-chord.selected { background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-accent); }
.es-ls-chord.moving { opacity: .45; }

/* Insertion / move caret — the thin slot between chords *is* the insert point */
.es-ls-caret {
  flex: 0 0 auto; align-self: stretch; width: 16px; min-height: 44px;
  margin: 0 -3px; padding: 0; display: grid; place-items: center;
  border: 1px dashed transparent; border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-border-strong); cursor: pointer;
  font-size: var(--es-text-md); line-height: 1;
}
/* On touch the caret's hit box widens (the negative margins keep its FLOW
   width at 10px, so bars don't reflow) — the promised coarse-pointer hit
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

/* Grip — pick a chord up to move (carets become drop targets) */
.es-ls-grip {
  position: absolute; top: 2px; right: 4px; line-height: 1;
  font-size: 11px; letter-spacing: -1px; color: var(--es-fg-muted); cursor: grab;
}
.es-ls-grip:hover { color: var(--es-accent); }

.es-ls-movebar { display: flex; align-items: center; gap: var(--es-space-2); font-size: var(--es-text-sm); color: var(--es-accent); }

/* Chord inspector — everything the cell defers, one chord at a time */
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

/* Pad-grid sounding pad (Q5) — a pulsing accent ring during playback. */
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

/* Motion overlay (Q4) — texture-first markers in the gap before a chord.
   ↝ arrow = a fifth (cadence), underline = a step. Greyscale-legible; colour
   (slide / expr, ≥3:1 on paper and warm-dark) only reinforces. */
.es-ls-motion { position: absolute; pointer-events: none; }
.es-ls-motion.fifth {
  left: -10px; top: 50%; transform: translateY(-50%);
  font-size: 13px; font-weight: 600; line-height: 1; color: var(--es-dim-slide);
}
.es-ls-motion.step {
  left: 3px; right: 3px; bottom: 1px; height: 0;
  border-bottom: 2px solid var(--es-dim-expr);
}

/* The write cursor (Q1) — a blinking caret marking where the next played /
   inserted chord lands. Tap any caret to re-aim it. */
.es-ls-caret.cursor {
  border-color: var(--es-accent); color: var(--es-accent);
  background: color-mix(in oklch, var(--es-accent) 16%, transparent);
  animation: es-ls-cursor-blink 1.1s steps(2, start) infinite;
}
@keyframes es-ls-cursor-blink { 50% { opacity: 0.4; } }
@media (prefers-reduced-motion: reduce) { .es-ls-caret.cursor { animation: none; } }

/* The inline ghost cell — the held live-MIDI chord at the cursor (compact:
   chord + ✓ add + ▸ options + ✕). Options expand in .es-ls-ghost-opts below. */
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

/* Ghost chip — live MIDI writes into the document at the write cursor.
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

/* MIDI status line — routing + what's latched; the building happens at the
   ghost chip, not here. */
.es-statusline {
  display: flex; align-items: center; gap: var(--es-space-2); flex-wrap: wrap;
  padding: var(--es-space-2) var(--es-space-3);
  border: 1px solid var(--es-border); border-radius: var(--es-radius-md);
  background: var(--es-bg-raised);
}

/* Multi-section editor (Q2) — section headers + a quiet key-change divider. */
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
/* Implied modulation (design B, subtle) — a quiet per-chord key tag + a faint
   tint under the span; no divider, no line split, can start mid-bar. */
.es-ls-chord.in-keyarea { box-shadow: inset 0 -2px 0 color-mix(in oklch, var(--es-accent) 35%, transparent); }
.es-ls-keymark {
  position: absolute; top: -7px; left: 4px;
  font-family: var(--es-font-mono); font-size: 11px; font-weight: 600; line-height: 1;
  padding: 1px 4px; border-radius: 999px;
  background: var(--es-accent); color: var(--es-accent-fg); letter-spacing: 0.02em;
}

/* The key-change seam — one quiet pill, never re-stated on every chord. */
.es-ls-kchange { display: flex; align-items: center; gap: var(--es-space-2); margin: var(--es-space-2) 0; }
.es-ls-kchange-ln { height: 1px; flex: 1; background: var(--es-border-strong); }
.es-ls-kchange-pill {
  font-family: var(--es-font-mono); font-size: var(--es-text-sm); font-weight: 600;
  padding: 3px 10px; border-radius: 999px; white-space: nowrap;
  border: 1px dashed var(--es-border-strong); color: var(--es-fg-2); background: var(--es-bg-raised);
}

/* ── Runtime provenance & gating ─────────────────────────────────────
   The suite ships one UI into three deployments: a standalone webapp, a
   desktop plugin, and an iPad AUv3. Some controls only make sense in one
   context. Three orthogonal gates mark them, and runtime code toggles
   [hidden] on the gate:

     [data-feat="web"]         web-only FEATURES   (pattern DB, Web Audio)
     [data-feat="host"]        plugin-only panels  (host sync, automation)
     [data-chrome="standalone"] webapp-only CHROME (this block)

   "Standalone chrome" is the surface for controls a plugin host normally
   owns — MIDI/audio device routing, the app's own transport — that a
   webapp with no host must supply itself. It is the complement of
   [data-feat="host"]: where there is no host, this appears. Instance #1
   is the MIDI device selectors below; pin .es-device-bar inside an
   .es-section at the top of the control rail. */
[data-chrome][hidden],
[data-feat][hidden] { display: none !important; }

/* Provenance badge: rides a section summary to label where a control
   comes from. Colour pairs with the word — never identifies alone. */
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
   dim colours sit ~3:1 on their own tints — under AA for 9px text. Same hue
   family, deepened until ≥4.5:1 on the tint. Dark theme reverts to the raw
   hues (they clear 4.5:1 on the dark mixes). */
.feat-badge.web { background: var(--es-dim-breath-tint); color: #2b619f; }
.feat-badge.host { background: var(--es-dim-pressure-tint); color: #8a561d; }
.feat-badge.standalone { background: var(--es-dim-slide-tint); color: #71407f; }
[data-theme="dark"] .feat-badge.web { background: color-mix(in oklab, var(--es-dim-breath) 24%, transparent); color: #8db9ea; }
[data-theme="dark"] .feat-badge.host { background: color-mix(in oklab, var(--es-dim-pressure) 26%, transparent); color: #e9a95e; }
[data-theme="dark"] .feat-badge.standalone { background: color-mix(in oklab, var(--es-dim-slide) 26%, transparent); color: #cf9ce2; }

/* ── Standalone chrome: device selectors ─────────────────────────────
   .es-device-bar  — a stack of device endpoints (the surface)
   .es-device-select — one labelled endpoint: head (icon · name · status)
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

/* connection status — LED + word, right-aligned, never colour alone */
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

/* empty state — replaces the <select> when no devices are present */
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

/* ── The shared frame (consistency pass, 2026-07) ────────────────────
   One frame for all ten apps: a chrome bar with named slots — brand
   (left) · optional transport (center, host-owned in plugins) · the
   global-controls cluster (right). The cluster order is fixed
   everywhere: Display and play · MIDI · Library. Stable identities:
   #display-toggle #midi-chip #library-toggle. The
   Library slot opens the LibraryBrowser below (Design pass · Q2) — the
   two design efforts converged on that one surface; this block is only
   the surrounding chrome (bar, cluster, popover), not a competing
   saved-item pattern.
   Spec: the "Shared Frame — Consistency Pass" design document. */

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

/* THE global-controls cluster — same order, every app:
   Display and play · MIDI · Library. Wraps (never clips) when the host rail
   is too narrow for all four in one row — every control stays reachable;
   see .mc-sidebar-header / .topbar for the sidebar-header wrap partner. */
.es-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: none; }
.es-cluster .es-btn { display: inline-flex; align-items: center; gap: 7px;
  font-size: var(--es-text-sm); font-weight: 500; white-space: nowrap; cursor: pointer; }
.es-cluster .glyph { font-size: 13px; line-height: 1; }

/* archetype D — chrome-less canvas gets a floating cluster */
.es-float-bar {
  position: absolute; top: 12px; right: 12px; z-index: 5;
  display: flex; align-items: center; gap: 8px;
  padding: 6px 8px; border-radius: var(--es-radius-md);
  background: color-mix(in oklab, var(--es-bg-raised) 88%, transparent);
  border: 1px solid var(--es-border); box-shadow: var(--es-shadow);
  backdrop-filter: blur(8px);
}

/* MIDI status chip (cluster slot 2) — LED always rides with the word */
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

/* Display and play panel (cluster slot 1) — a disclosure that opens in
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

/* ── LibraryBrowser (Design pass · Q2) — the one library-browser pattern.
   Config-driven; scales by count (facet rail hides below the threshold).
   createLibraryBrowser(el, { items, facets, … }) in components/library-browser.js */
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
.facet-group > summary::before { content: "▸"; font-size: 11px; transition: transform var(--es-motion-fast); color: var(--es-fg-muted); }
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

/* ── Toast — the ONE destructive-action idiom (Design pass · Q4).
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

/* LibraryBrowser · compact — narrow rails (Serpe/MIDIcurator sidebars):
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
.lib-filters > summary::before { content: "▸"; font-size: 11px; transition: transform var(--es-motion-fast); }
.lib-filters[open] > summary::before { transform: rotate(90deg); }
.lib-filters > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.lib-filters-body { padding: 2px 10px 10px; }
.lib-filters-body .facet-search-hint { display: none; }

/* ── Tabs — the ONE tab idiom (components/tabs.js) ────────────────────────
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

/* ── Segmented strip (components/segmented.js), Vane's .seg: real radio buttons on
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
@media (pointer: coarse) { .es-seg .es-seg-face { box-sizing: border-box; min-width: 44px; } } /* a short word like ± 1 is still a finger wide */
.es-seg-item:hover .es-seg-face { color: var(--es-fg); }
.es-seg-item input:checked + .es-seg-face { background: var(--es-bg-raised); color: var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .08), inset 0 0 0 1px var(--es-border-strong); }
.es-seg-item input:focus-visible + .es-seg-face { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-seg-item input:disabled + .es-seg-face { color: var(--es-fg-faint); }
.es-seg-item input:disabled:checked + .es-seg-face { box-shadow: inset 0 0 0 1px var(--es-border); }
.es-seg-item:has(input:disabled) { cursor: default; }

/* ── Title pill (components/title-pill.js), Vane's preset pill: ‹ name ● › ── */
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

/* ── Pill toggle (components/toggle.js): ink when on, its state a word in its name ── */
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

/* ── Meter (components/meter.js), from Vane's. It shows and never takes a touch, so it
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

/* ── Ribbons (components/ribbons.js), from Swoop's playing surface on paper and ink. They share the width, 44 px each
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

/* ── .es-sr-only — visually hidden, still in the accessibility tree ──────────
   For the page's structural heading when the visible design has no room for
   one (WCAG 1.3.1 / axe \`page-has-heading-one\`). NOT \`display:none\` and NOT
   \`visibility:hidden\` — both remove the element from the a11y tree, which is
   the opposite of the point. The clip+1px technique keeps it announced.
   Paired with a landmark (\`<header class="es-sr-only"><h1>…\`) so the heading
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

/* ── Chord pads (components/chord-pads.js), from Swoop's chart: a well of pads of one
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

/* ── Transport — the suite's one playback control (components/transport.js) ──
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

/* ── PresetBrowser (2026-12-24, LIBRARY_SPEC §13) — the one way to choose a sound.
   Finding as the library browser does, choosing by playing as Vane does.
   createPresetBrowser(el, { presets, … }) in components/preset-browser.js.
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
`,ks={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <rect x="232" y="200" width="560" height="624" rx="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <line x1="312" y1="640" x2="712" y2="640" stroke="#ddd6ca" stroke-width="14"/>
  <line x1="312" y1="720" x2="600" y2="720" stroke="#ddd6ca" stroke-width="14"/>
  <text x="512" y="500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="300" fill="#2d2b27">C<tspan fill="#7a4cff">∆</tspan></text>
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
  <!-- A spiral stroke, as drawn on Twirl's sheet: one glyph per voice (pluck ●, bell ○, drum ■, blip ▲), and the playhead -->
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
</svg>`},Ns="mtilt:first-sounds:seen",dn="mtilt:first-sounds:nudge-closed",Ss=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,cn=()=>{try{return globalThis.localStorage??null}catch{return null}};function Cs(s,t=cn()){if(!s||!/^https?:$/.test(s.protocol)||!Ss.test(s.hostname))return null;const e=s.pathname.indexOf("/apps/");if(e<0||s.pathname.slice(e).startsWith("/apps/first-sounds/"))return null;try{if(t!=null&&t.getItem(Ns)||t!=null&&t.getItem(dn))return null}catch{}return s.pathname.slice(0,e)+"/apps/first-sounds/"}function Ms(s,{location:t=globalThis.location,store:e=cn()}={}){const n=Cs(t,e);if(!n||!s||!globalThis.document)return null;const r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";const a=document.createElement("a");a.className="es-btn es-small",a.href=n,a.textContent="New here? First sounds",a.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";const i=document.createElement("button");return i.type="button",i.className="es-btn es-small",i.textContent="×",i.setAttribute("aria-label","Hide the First sounds link"),i.addEventListener("click",()=>{try{e==null||e.setItem(dn,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(a,i),s.appendChild(r),r}const Es={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},Ht={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."};let Ls=0;const pn='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',Is='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function B(s,t,e){const n=document.createElement(s);return t&&(n.className=t),e!=null&&(n.innerHTML=e),n}function _t({label:s,kind:t,ports:e,selectedId:n,sysex:r,noneOption:a,onSelect:i}){const o=e.some(h=>h.id===n),l=e.length>0&&(a?o:!0),p=B("div","es-device-select");p.dataset.state=e.length?l?"connected":"available":"empty";const f=B("div","es-device-select-head");f.append(B("span","es-device-icon",pn),Object.assign(B("span","es-device-name"),{textContent:s}));const d=B("span","es-device-status");if(d.append(B("span","es-device-led")),d.append(document.createTextNode(e.length&&l?r?"Connected · SysEx":"Connected":"None")),f.append(d),p.append(f),e.length){const h=B("select","es-control");h.setAttribute("aria-label",s);const v=(N,E)=>Object.assign(document.createElement("option"),{textContent:N,value:E});a&&h.append(v(a,""));for(const N of e)h.append(v(N.name,N.id));h.value=o?n:"",h.addEventListener("change",()=>i==null?void 0:i(h.value||null)),p.append(h)}else p.append(B("div","es-device-empty",`No ${t==="in"?"input":"output"} — connect a device`));return p}function As(s,{onColorScheme:t,onSpacing:e}={}){var te;const n=`es-display-panel-${s}`,r=B("div","pop-anchor es-display"),a=B("button","es-btn es-small es-display-toggle");a.id="display-toggle",a.type="button",a.setAttribute("aria-expanded","false"),a.setAttribute("aria-controls",n),a.innerHTML='<span class="glyph" aria-hidden="true">◐</span>Display and play';const i=B("div","es-popover es-prefs");i.id=n,i.hidden=!0,i.setAttribute("role","group"),i.setAttribute("aria-labelledby",`${n}-title`);const o=B("div","pop-head"),l=B("span","es-eyebrow es-prefs-title");l.id=`${n}-title`,l.textContent="Display and play",o.append(l),i.append(o);const p={};for(const[M,G]of Object.entries(ot)){const H=Es[M],U=B("fieldset","es-prefs-field"),se=B("legend","es-prefs-legend");se.textContent=H.legend,U.append(se);const re=B("div","es-prefs-choices");p[M]={};for(const Y of G){const ae=B("label","es-prefs-choice"),ee=B("input");ee.type="radio",ee.name=`es-pref-${M}-${s}`,ee.value=Y,ee.addEventListener("change",()=>{ee.checked&&(Qt({[M]:Y}),v(),M==="colorScheme"&&(t==null||t(ut())),M==="spacing"&&(e==null||e(Y)))});const ie=B("span","es-prefs-choice-text");ie.textContent=H[Y],ae.append(ee,ie),re.append(ae),p[M][Y]={input:ee,text:ie}}if(U.append(re),Ht[M]){const Y=B("p","es-prefs-hint");Y.id=`${n}-${M}-hint`,Y.textContent=Ht[M],U.setAttribute("aria-describedby",Y.id),U.append(Y)}i.append(U)}const f=B("div","es-prefs-foot"),d=B("p","es-prefs-note");d.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";const h=B("button","es-btn es-small es-prefs-reset");h.type="button",h.textContent="Reset to System",h.addEventListener("click",()=>{const M=Ie(),G=Mn();v(),M.colorScheme!==G.colorScheme&&(t==null||t(ut())),M.spacing!==G.spacing&&(e==null||e(G.spacing))}),f.append(d,h),i.append(f),r.append(a,i);function v(){const M=Ie();for(const[H,U]of Object.entries(p))for(const[se,{input:re}]of Object.entries(U))re.checked=M[H]===se;const G=p.colorScheme.system.text;G.textContent=`System (${ut({...M,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function N(){var se,re,Y;i.style.left="0",i.style.right="auto";const M=(se=i.getBoundingClientRect)==null?void 0:se.call(i),G=globalThis.innerWidth||((Y=(re=globalThis.document)==null?void 0:re.documentElement)==null?void 0:Y.clientWidth)||0;if(!M||!G||!M.width)return;const H=8;let U=0;M.right>G-H&&(U=G-H-M.right),M.left+U<H&&(U=H-M.left),U&&(i.style.left=`${U}px`)}function E(){v(),i.hidden=!1,a.setAttribute("aria-expanded","true"),N()}function R({focus:M=!0}={}){i.hidden||(i.hidden=!0,a.setAttribute("aria-expanded","false"),M&&a.focus())}a.addEventListener("click",()=>i.hidden?E():R({focus:!1})),r.addEventListener("focusout",M=>{!i.hidden&&M.relatedTarget&&!r.contains(M.relatedTarget)&&R({focus:!1})});const j=An(()=>v()),D=()=>{i.hidden||N()};return(te=globalThis.addEventListener)==null||te.call(globalThis,"resize",D),v(),{anchor:r,isOpen:()=>!i.hidden,open:E,close:R,sync:v,destroy(){var M;j(),(M=globalThis.removeEventListener)==null||M.call(globalThis,"resize",D)}}}function Rs(s,t={}){let e={...t};const n=++Ls,r=B("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),s.appendChild(r),Ms(s);let a=null;const i=()=>{a==null||a.remove(),a=null},o=As(n,{onColorScheme:h=>{var v;return(v=e.onThemeChange)==null?void 0:v.call(e,h)},onSpacing:h=>l(h)});r.append(o.anchor);function l(h,v=!1){const N=e.densityTarget;N&&(h==="compact"?N.classList.add("es-dense"):v||N.classList.remove("es-dense"))}l(Ie().spacing,!0);const p=h=>{a&&!r.contains(h.target)&&i(),o.isOpen()&&!o.anchor.contains(h.target)&&o.close({focus:!1})},f=h=>{var v;if(h.key==="Escape"&&(i(),o.isOpen())){const N=o.anchor.contains((v=globalThis.document)==null?void 0:v.activeElement);o.close({focus:N})}};document.addEventListener("mousedown",p,!0),document.addEventListener("keydown",f);function d(){i();for(const h of[...r.children])h!==o.anchor&&h.remove();if(e.midi){const h=e.midi,v=h.inputs??null,N=h.outputs??null,E=((v==null?void 0:v.length)??0)+((N==null?void 0:N.length)??0),R=h.native?"connected":h.unavailable?"unavailable":E>0?"connected":"none",j=B("div","pop-anchor"),D=B("button","es-btn es-small midi-chip");D.id="midi-chip",D.dataset.state=R,D.title="MIDI devices",D.setAttribute("aria-haspopup","dialog"),D.setAttribute("aria-expanded","false"),D.innerHTML=`<span class="midi-led"></span>${pn}${h.native?"MIDI · native":h.unavailable?"No Web MIDI":`MIDI · ${E}`}`,D.addEventListener("click",()=>{var H;if(a){i(),D.setAttribute("aria-expanded","false");return}a=B("div","es-popover"),a.setAttribute("role","dialog"),a.setAttribute("aria-label","MIDI devices");const te=B("div","pop-head");te.append(B("span","es-eyebrow","MIDI Devices")),h.badge&&te.append(B("span","feat-badge standalone",h.badge)),a.append(te);const M=B("div","es-device-bar");if(h.native)M.append(B("div","es-device-empty","MIDI is handled by the app itself — choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(h.unavailable){const U=B("div","es-device-empty","MIDI unavailable — use Chrome, Edge or Brave");U.style.borderColor="var(--es-danger)",M.append(U)}else v&&M.append(_t({label:"MIDI In",kind:"in",ports:v,selectedId:h.selectedInId,sysex:h.sysex,onSelect:h.onSelectIn})),N&&M.append(_t({label:"MIDI Out",kind:"out",ports:N,selectedId:h.selectedOutId,sysex:h.sysex,noneOption:h.noneOption,onSelect:h.onSelectOut}));a.append(M),j.append(a);const G=(H=a.getBoundingClientRect)==null?void 0:H.call(a);G&&G.left<8&&(a.style.right="auto",a.style.left="0"),D.setAttribute("aria-expanded","true")}),j.append(D),r.append(j)}if(e.library){const h=B("button","es-btn es-small");h.id="library-toggle",h.title="Your saved things",h.setAttribute("aria-haspopup","dialog"),h.innerHTML=`${Is}Library${e.library.count!=null?`<span class="lib-count-badge">${e.library.count}</span>`:""}`,h.addEventListener("click",()=>{var v,N;return(N=(v=e.library).onToggle)==null?void 0:N.call(v)}),r.append(h)}if(e.build){const h=B("span","es-btn es-small es-build-chip");h.id="build-chip",h.title="Build id",h.setAttribute("aria-label",`Build ${e.build}`),h.style.cursor="default",h.style.pointerEvents="none",h.style.opacity="0.75",h.textContent=e.build,r.append(h)}}return d(),{root:r,update(h={}){e={...e,...h},d()},destroy(){o.destroy(),document.removeEventListener("mousedown",p,!0),document.removeEventListener("keydown",f),r.remove()}}}function Ds(s=globalThis){return!!(s.__ENKERLI__&&typeof s.__ENKERLI__=="object"&&Object.keys(s.__ENKERLI__).length)||!!s.__ENKERLI_SHELL__}const $s=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),Os={play:"Play",study:"Study"},Ps=`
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
`;function z(s,t,e){const n=document.createElement(s);return t&&(n.className=t),e!=null&&(n.textContent=e),n}function js(s){if(s.getElementById("mtf-styles"))return;const t=s.createElement("style");t.id="mtf-styles",t.textContent=ws+`
`+Ps,s.head.appendChild(t)}function Ts(s={}){const t=globalThis.document,e={...$s[s.app]??{name:s.app,kind:"",side:"play",icon:s.app},...zs(s,["name","kind","side"])},n=s.shell??Ds();js(t);try{Jt()}catch{}const r=z("div","mtf es-app");r.dataset.app=s.app,r.dataset.side=e.side,r.dataset.context=n?"shell":"site";const a=z("header","mtf-head es-shellbar"),i=z("div","brand"),o=z("span","mtf-icon");o.setAttribute("aria-hidden","true"),o.innerHTML=ks[e.icon]??"";const l=z("div"),p=z("h1","nm",e.name);p.style.margin="0",l.append(p,z("div","k",[e.kind,Os[e.side]].filter(Boolean).join(" · "))),i.append(o,l);const f=z("div","mtf-current");f.setAttribute("aria-label","Now open");const d=z("span","mtf-cur-label"),h=z("span","mtf-dot");h.hidden=!0,h.title="Changed since you chose it",h.setAttribute("role","img"),h.setAttribute("aria-label","changed");const v=z("span","mtf-cur-detail");f.append(d,h,v);const N=z("div","mtf-slot"),E=z("div","mtf-cont");E.hidden=!0;const R=z("button","es-btn","Continue with…");R.type="button",R.setAttribute("aria-haspopup","true"),R.setAttribute("aria-expanded","false");const j=z("div","mtf-menu");j.hidden=!0,j.setAttribute("role","group"),j.setAttribute("aria-label","Continue with another piece");const D=`mtf-menu-${s.app}`;j.id=D,R.setAttribute("aria-controls",D),E.append(R,j);const te=z("div","mtf-cluster");a.append(i,f,N,E,te);const M=z("div","mtf-status");M.setAttribute("role","group"),M.setAttribute("aria-label","Where sound and time come from");const G=z("main","mtf-body");G.id="mtf-body";const H=z("footer","mtf-foot"),U=z("p","mtf-msg");U.setAttribute("role","status"),U.setAttribute("aria-live","polite"),U.dataset.idle=s.idle??"";const se=z("div","mtf-actions");if(H.append(U,se),r.append(a,M,G,H),s.content)G.append(s.content);else for(const S of[...t.body.childNodes])S.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(S.tagName)||G.append(S);t.body.prepend(r);for(const S of G.querySelectorAll("h1"))S.closest(".mtf-keep-h1")||(S.setAttribute("role","heading"),S.setAttribute("aria-level","2"));let re=null;try{re=Rs(te,{midi:s.midi??null,library:s.library??null,densityTarget:r})}catch{}let Y=[];const ae=S=>{j.hidden=!0,R.setAttribute("aria-expanded","false"),S&&R.focus()};R.addEventListener("click",()=>{var S;if(!j.hidden)return ae(!1);ee(),j.hidden=!1,R.setAttribute("aria-expanded","true"),(S=j.querySelector("button:not(:disabled)"))==null||S.focus()}),j.addEventListener("keydown",S=>{var m,y;const A=[...j.querySelectorAll("button:not(:disabled)")],P=A.indexOf(t.activeElement);S.key==="Escape"?(S.preventDefault(),ae(!0)):S.key==="ArrowDown"?(S.preventDefault(),(m=A[(P+1)%A.length])==null||m.focus()):S.key==="ArrowUp"&&(S.preventDefault(),(y=A[(P-1+A.length)%A.length])==null||y.focus())}),t.addEventListener("mousedown",S=>{!j.hidden&&!E.contains(S.target)&&ae(!1)},!0);function ee(){j.replaceChildren();for(const S of Y){const A=typeof S.unavailable=="function"?S.unavailable():S.unavailable,P=z("button","es-btn");P.type="button";const m=n&&S.shellLabel?S.shellLabel:S.label;P.append(z("span",null,m));const y=A||(n?S.shellNote??S.note:S.note);y&&P.append(z("small",null,y)),P.disabled=!!A,P.addEventListener("click",async()=>{ae(!0);try{const u=await S.run();u!=null&&u.text&&de.confirm(u.text)}catch(u){de.say((u==null?void 0:u.message)||String(u))}}),j.append(P)}}const ie=-60;let O=null;const be=S=>S<=ie?"silent":`${S<-.5?"−":""}${Math.abs(Math.round(S))} dB`;function le(){if(!O)return;const S=M.querySelector(".it[data-key=input]");S?S.after(O):M.prepend(O)}const de={root:r,head:a,slot:N,body:G,status:M,foot:H,shell:n,cluster:re,setCurrent({label:S="",detail:A="",changed:P=!1}={}){d.textContent=S,v.textContent=A,h.hidden=!P},setStatus(S={}){M.replaceChildren();for(const[A,P]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){const m=S[A];if(m==null||m==="")continue;const y=typeof m=="string"?{text:m}:m,u=z(y.open?"button":"span","it");if(y.open&&(u.type="button",u.addEventListener("click",y.open)),y.on!=null){const x=z("span","led"+(y.on?" on":""));x.setAttribute("aria-hidden","true"),u.append(x)}(P||y.word)&&u.append(z("b",null,y.word??P)),u.append(z("span",null,y.text)),u.dataset.key=A,M.append(u)}le()},setLevel(S){if(S==null){O==null||O.remove(),O=null;return}if(!O){O=z("span","it mtf-level"),O.setAttribute("role","meter"),O.setAttribute("aria-label","Input level"),O.setAttribute("aria-valuemin",String(ie)),O.setAttribute("aria-valuemax","0");const x=z("span","bar");x.setAttribute("aria-hidden","true"),x.append(z("span","rms"),z("span","pk")),O.append(z("b",null,"Level"),x,z("span","v")),le()}const A=Number.isFinite(S.peak)?Math.min(0,S.peak):ie,P=Number.isFinite(S.rms)?Math.min(A,S.rms):A,m=x=>`${Math.max(0,x-ie)/-ie*100}%`;O.querySelector(".rms").style.width=m(P),O.querySelector(".pk").style.left=m(A);const y=A>-.1;O.classList.toggle("clip",y);const u=y?"0 dB, clip":be(A);O.querySelector(".v").textContent=u,O.setAttribute("aria-valuenow",String(Math.max(ie,Math.round(A)))),O.setAttribute("aria-valuetext",A<=ie?"silent":`peak ${u}`)},setContinue(S=[]){Y=S,E.hidden=!S.length,j.hidden||ee()},say(S){se.replaceChildren(),U.textContent="",U.textContent=S??""},confirm(S,A=[]){de.say(S);for(const P of A){const m=z("button","es-btn es-small",P.label);m.type="button",m.addEventListener("click",()=>{P.run(),P.once!==!1&&m.remove()}),se.append(m)}},arrival(S,A=[]){var y;(y=G.querySelector(".mtf-arrival"))==null||y.remove();const P=z("div","mtf-arrival");P.setAttribute("role","region"),P.setAttribute("aria-label","What arrived"),P.append(z("p",null,S));for(const u of A){const x=z("button","es-btn es-small",u.label);x.type="button",x.addEventListener("click",()=>{var C;(C=u.run)==null||C.call(u),u.close!==!1&&P.remove()}),P.append(x)}const m=z("button","es-btn es-small","Close");return m.type="button",m.addEventListener("click",()=>P.remove()),P.append(m),G.prepend(P),P}};return de}function zs(s,t){const e={};for(const n of t)s[n]!=null&&(e[n]=s[n]);return e}function Fs(s,t={}){const e={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...t},n=document.createElement("button");n.type="button",n.className="es-toggle";const r=document.createElement("span"),a=document.createElement("span");a.className="es-toggle-state",n.append(r,a),s.replaceChildren(n);function i(){n.hidden=!!e.hidden,n.disabled=!!e.disabled,n.setAttribute("aria-pressed",String(!!e.pressed)),n.setAttribute("aria-label",`${e.label}, ${e.words[e.pressed?1:0]}`),r.textContent=e.label,a.textContent=e.words[e.pressed?1:0],a.style.minWidth=`${Math.max(...e.words.map(o=>o.length))}ch`}return n.addEventListener("click",()=>{var o;e.pressed=!e.pressed,i(),(o=e.onChange)==null||o.call(e,e.pressed)}),i(),{el:n,get pressed(){return!!e.pressed},update(o){Object.assign(e,o),i()},destroy(){n.remove()}}}let Hs=0;function _s(s,t={}){const e={label:"",showLabel:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...t},n=`es-seg-${++Hs}`,r=document.createElement("div");r.className="es-seg-field";const a=document.createElement("span");a.id=n;const i=document.createElement("div");i.className="es-seg",i.setAttribute("role","radiogroup"),i.setAttribute("aria-labelledby",n),r.append(a,i),s.replaceChildren(r);const o=()=>e.options.map(d=>typeof d=="object"?d:{value:d,label:String(d)});let l=[];function p(){l=o().map((d,h)=>{const v=document.createElement("label");v.className="es-seg-item";const N=document.createElement("input");N.type="radio",N.name=n,N.value=String(h);const E=document.createElement("span");return E.className="es-seg-face",E.textContent=d.label??String(d.value),d.title&&(v.title=d.title),N.addEventListener("change",()=>{var R;!N.checked||d.value===e.value||(e.value=d.value,(R=e.onChange)==null||R.call(e,e.value))}),v.append(N,E),N}),i.replaceChildren(...l.map(d=>d.parentElement))}function f(){r.hidden=!!e.hidden,a.textContent=e.label,a.className=e.showLabel?"es-seg-label":"es-sr-only",e.disabled?i.setAttribute("aria-disabled","true"):i.removeAttribute("aria-disabled"),o().forEach((d,h)=>{l[h].checked=d.value===e.value,l[h].disabled=!!(e.disabled||d.disabled)})}return p(),f(),{el:r,get value(){return e.value},update(d){var v;const h=l.indexOf(document.activeElement);Object.assign(e,d),d.options&&p(),f(),d.options&&h>=0&&((v=l.find(N=>N.checked)??l[0])==null||v.focus())},destroy(){r.remove()}}}const qs=300,_e=(s,t)=>s.dispatchEvent(new Event(t,{bubbles:!0}));function Bs(s,t){const e=s.getAttribute("aria-label");if(e)return e;if(!t)return s.title||s.id;const n=t.cloneNode(!0);for(const r of n.querySelectorAll("input, select, output, svg"))r.remove();return n.textContent.replace(/\s+/g," ").trim().replace(/\s*:$/,"")}function At(s,t){const e=s.closest("label"),n=e&&e.querySelectorAll("input, select, textarea, button").length===1,r=!e&&s.id?[...s.getRootNode().querySelectorAll("label")].find(p=>p.htmlFor===s.id)??null:null,a=t.label??Bs(s,e??r),i=document.createElement("div"),o=document.createElement("div");i.className=`es-form-field${t.className?` ${t.className}`:""}`;const l=n?e:s;if(n&&(e.id&&(i.id=e.id),e.className&&(i.className+=` ${e.className}`)),i.hidden=!!(n&&e.hidden),n)for(const p of e.attributes)(p.name.startsWith("data-")||p.name==="style")&&i.setAttribute(p.name,p.value);return l.replaceWith(i),s.classList.add("es-native"),s.tabIndex=-1,i.append(o,s),r&&r.remove(),{box:i,slot:o,label:a}}function Gs(s,t,e){let n=Object.getPrototypeOf(s),r=null;for(;n&&!(r=Object.getOwnPropertyDescriptor(n,t));)n=Object.getPrototypeOf(n);return r!=null&&r.set?(Object.defineProperty(s,t,{configurable:!0,get(){return r.get.call(this)},set(a){r.set.call(this,a),e()}}),()=>{delete s[t]}):()=>{}}function Rt(s,t,e,{sync:n,props:r,focus:a}){const i=r.map(l=>Gs(s,l,n)),o=new MutationObserver(n);o.observe(s,{attributes:!0,childList:!0,subtree:!0,attributeFilter:["min","max","step","disabled","hidden","title","aria-label","selected"]});for(const l of["input","change"])s.addEventListener(l,n);return s.focus=l=>{var p;return(p=a())==null?void 0:p.focus(l)},n(),{el:t,field:s,control:e,sync:n,destroy(){o.disconnect();for(const l of i)l();for(const l of["input","change"])s.removeEventListener(l,n);delete s.focus,e.destroy()}}}const Ee=(s,t)=>s===null||s===""||!Number.isFinite(Number(s))?t:Number(s);function Us(s,t={}){const{className:e,...n}=t,{box:r,slot:a,label:i}=At(s,t),o=Ee(s.value,0),p=s.step==="any"?null:Ee(s.getAttribute("step"),1),f=p!==null&&Number.isInteger(p)&&Number.isInteger(Ee(s.min,0));s.type==="range"&&(s.step="any");let d=!1,h=null;const v=Zt(a,{step:p,curve:f?"int":"lin",default:o,value:o,min:Ee(s.min,0),max:Ee(s.max,100),...n,label:i,onChange:E=>{var R;d=!0,s.value=String(E),_e(s,"input"),d=!1,clearTimeout(h),h=setTimeout(()=>{d=!0,_e(s,"change"),d=!1,N()},qs),(R=n.onChange)==null||R.call(n,E)}});function N(){if(d)return;const E={min:Ee(s.min,n.min??0),max:Ee(s.max,n.max??100),value:Ee(s.value,v.value),disabled:s.disabled,hidden:s.hidden};v.update(E),s.title&&(v.el.title=s.title)}return Rt(s,r,v,{sync:N,props:["value"],focus:()=>v.el.querySelector("[role=slider]")})}function Vs(s,t={}){const{className:e,...n}=t,{box:r,slot:a,label:i}=At(s,t),o=Fs(a,{...n,label:i,pressed:s.checked,onChange:p=>{var f;s.checked=p,_e(s,"input"),_e(s,"change"),(f=n.onChange)==null||f.call(n,p)}});return Rt(s,r,o,{sync:()=>{o.update({pressed:s.checked,disabled:s.disabled,hidden:s.hidden}),(s.title||s.dataset.title)&&(o.el.title=s.title);const p=s.getAttribute("aria-describedby");p&&o.el.setAttribute("aria-describedby",p)},props:["checked"],focus:()=>o.el})}function Ws(s,t={}){const{className:e,...n}=t,{box:r,slot:a,label:i}=At(s,t),o=()=>[...s.options].map(d=>{var h;return{value:d.value,label:((h=n.words)==null?void 0:h[d.value])??d.textContent,title:d.title,disabled:d.disabled}});let l="";const p=_s(a,{showLabel:!0,...n,label:i,options:o(),value:s.value,onChange:d=>{var h;s.value=d,_e(s,"input"),_e(s,"change"),(h=n.onChange)==null||h.call(n,d)}});return Rt(s,r,p,{sync:()=>{const d=o(),h=JSON.stringify(d),v={value:s.value,disabled:s.disabled,hidden:s.hidden};p.update(h===l?v:{...v,options:d}),l=h,s.title&&(p.el.title=s.title)},props:["value","selectedIndex"],focus:()=>p.el.querySelector("input:checked")??p.el.querySelector("input")})}function Ks(s,t={}){const e={};for(const n of[...s.querySelectorAll("input, select")]){const r=t[n.id];if(r===!1||n.classList.contains("es-native")||n.closest(".es-slider, .es-seg, .es-toggle, .es-range"))continue;const a=typeof r=="object"?r:{};let i=null;n.tagName==="SELECT"?r==="strip"||a.strip?i=Ws(n,a):n.classList.add("es-control"):n.type==="range"||n.type==="number"?i=Us(n,a):n.type==="checkbox"?i=Vs(n,a):["text","search","url"].includes(n.type)&&n.classList.add("es-control"),i&&n.id&&(e[n.id]=i)}return e}const qt={ends:["awkward","easy"],format:s=>`${Math.round(s)} of 5`},Ys=["this one","1 each way","2 each way"];function Qs(s){const t=parseFloat(s.replace(",","."));return Number.isFinite(t)?/ms/.test(s)||t>=100?t:t*1e3:null}const Xs={fingeringHand:"strip",finger:"strip",fingeringType:"strip",handSize:"strip",captureHand:"strip",printHand:"strip",suggestionHand:"strip",layout:"strip",orientation:"strip",labelMode:"strip",captureComfort:qt,comfortRating:qt,baseMidi:{format:s=>ln(Math.round(s)),parse:fs},midiHoldDuration:{format:s=>`${(s/1e3).toFixed(1)} s`,parse:Qs},midiOctaveRange:{format:s=>Ys[Math.round(s)]}};function Js(){return Ks(document.body,Xs),Ts({app:"exquisite-fingerings",idle:"Pick a scale or a set to light its pads. Turn on Assign fingers to say which finger plays which."})}const Zs={enabled:!1,app:!0,midi:!0,grid:!0,handprint:!0,shouldLog(s){return this.enabled&&this[s]}};function me(s,...t){Zs.shouldLog(s)&&console.log(...t)}function Bt(...s){console.error(...s)}function er(...s){console.warn(...s)}const ft=[240,0,33,126,127],gt=[247],mt={DEV_MODE:0,SET_LED_RGB:4},tr={PADS:1},He={NONE:0,PULSE_BLACK:63},Le={ROOT:{r:127,g:0,b:127},THIRD:{r:0,g:127,b:127},FIFTH:{r:127,g:127,b:0},SEVENTH:{r:127,g:64,b:0},NINTH:{r:0,g:127,b:64},ELEVENTH:{r:64,g:0,b:127},THIRTEENTH:{r:127,g:0,b:64},DEFAULT:{r:64,g:64,b:64}};class nr{constructor(t){this.output=t,this.isActive=!1,this.activeZones=0,this.padStates=new Array(61).fill(!1),this.eventHandlers={padPress:null,padRelease:null,encoder:null,button:null}}async enter(t=tr.PADS){if(!this.output)throw new Error("No MIDI output available");const e=[...ft,mt.DEV_MODE,t,...gt];this.output.send(e),this.isActive=!0,this.activeZones=t,console.log("[DevMode] Entered dev mode, zones:",t.toString(16))}async exit(){if(!this.output)return;const t=[...ft,mt.DEV_MODE,0,...gt];this.output.send(t),this.isActive=!1,this.activeZones=0,this.padStates.fill(!1),console.log("[DevMode] Exited dev mode")}setPadColor(t,e,n,r,a=He.NONE){if(!this.output)return;const i=[...ft,mt.SET_LED_RGB,t,e&127,n&127,r&127,a&127,...gt];this.output.send(i)}setPadColors(t){if(!this.output||t.length===0)return;const e=[...t].sort((n,r)=>n.id-r.id);for(const n of e)this.setPadColor(n.id,n.r,n.g,n.b,n.fx||He.NONE)}clearAllPads(){const t=[];for(let e=0;e<=60;e++)t.push({id:e,r:0,g:0,b:0,fx:He.NONE});this.setPadColors(t)}highlightChord(t,e,n=0,r=0){const a=[],i=this.calculateIntervals(t,e);for(let o=0;o<=60;o++){let l=0,p=0,f=!1;for(let N=0;N<Ae;N++)if(o>=wt[N]){const E=o-wt[N];if(E>=0&&E<Lt(N)){l=N,p=E,f=!0;break}}if(!f)continue;const d=sn[l]+p,v=(n+d+r)%12;if(t.includes(v)){const N=i.get(v),E=this.getColorForInterval(N,v===e);a.push({id:o,r:E.r,g:E.g,b:E.b,fx:v===e?He.PULSE_BLACK:He.NONE})}else a.push({id:o,r:0,g:0,b:0,fx:He.NONE})}this.setPadColors(a)}calculateIntervals(t,e){const n=new Map;for(const r of t){const a=(r-e+12)%12;let i;switch(a){case 0:i="root";break;case 2:i="ninth";break;case 3:case 4:i="third";break;case 5:i="eleventh";break;case 7:i="fifth";break;case 9:i="thirteenth";break;case 10:case 11:i="seventh";break;default:i="default"}n.set(r,i)}return n}getColorForInterval(t,e){if(e)return Le.ROOT;switch(t){case"third":return Le.THIRD;case"fifth":return Le.FIFTH;case"seventh":return Le.SEVENTH;case"ninth":return Le.NINTH;case"eleventh":return Le.ELEVENTH;case"thirteenth":return Le.THIRTEENTH;default:return Le.DEFAULT}}handleMidiMessage(t){if(t.length<3)return;const[e,n,r]=t,a=e&15,i=e&240;if(console.log("[DevMode] handleMidiMessage:",{status:e.toString(16),channel:a,command:i.toString(16),note:n,velocity:r}),a!==15){console.log("[DevMode] Ignoring - not channel 16");return}i===144&&r>0&&(console.log("[DevMode] Pad press detected - note:",n,"velocity:",r),this.padStates[n]=!0,this.eventHandlers.padPress?(console.log("[DevMode] Calling padPress handler"),this.eventHandlers.padPress(n,r)):console.log("[DevMode] No padPress handler registered!")),(i===128||i===144&&r===0)&&(console.log("[DevMode] Pad release detected - note:",n),this.padStates[n]=!1,this.eventHandlers.padRelease&&this.eventHandlers.padRelease(n)),i===176&&(this.eventHandlers.encoder&&n>=110&&n<=113?this.eventHandlers.encoder(n-110,r):this.eventHandlers.button&&this.eventHandlers.button(n,r))}on(t,e){this.eventHandlers.hasOwnProperty(t)&&(this.eventHandlers[t]=e)}getPadStates(){return[...this.padStates]}isPadPressed(t){return this.padStates[t]||!1}}function un(s){return(s%12+12)%12}const hn=["C","D","E","F","G","A","B"],fn=[0,2,4,5,7,9,11];function sr(s){return un(fn[s.letterIndex]+s.alteration)}function gn(s){const t=/^([A-Ga-g])(.*)$/.exec(s.trim());if(!t)return;const e=hn.indexOf(t[1].toUpperCase());if(e<0)return;let n=0;for(const r of t[2])if(r==="#"||r==="♯")n+=1;else if(r==="b"||r==="♭")n-=1;else if(r==="x"||r==="𝄪")n+=2;else if(r==="𝄫")n-=2;else return;return{letterIndex:e,alteration:n}}function mn(s){const t=hn[s.letterIndex];let e=s.alteration,n="";for(;e>=2;)n+="𝄪",e-=2;for(;e<=-2;)n+="𝄫",e+=2;return e===1&&(n="♯"+n),e===-1&&(n="♭"+n),t+n}function bn(s,t,e){const n=((s.letterIndex+t)%7+7)%7,r=un(sr(s)+e),a=fn[n];let i=r-a;return i>6&&(i-=12),i<-6&&(i+=12),{letterIndex:n,alteration:i}}function rr(s){if(/^R$/i.test(s.trim()))return 1;const t=/(\d+)/.exec(s);if(!t)return;const e=parseInt(t[1],10);return e>=1?e:void 0}function ar(s,t,e){const n=gn(s);if(!n)return;const r=[];for(let a=0;a<e.length;a++){const i=rr(t[a]??""),o=i!==void 0?(i-1)%7:0;r.push(mn(bn(n,o,e[a])))}return r}function ir(s,t){if(t.length!==7||t[0]!==0)return;const e=gn(s);if(e)return t.map((n,r)=>mn(bn(e,r,n)))}const vn=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","♭7","♭3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","♭7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","♭7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","♭7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","♭7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","♭3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"°",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","♭3","♭5"],aliases:["dim","°"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","♯5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"∆",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","∆","∆7"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","♭3","5","♭7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"°7",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","♭3","♭5","𝄫7"],aliases:["dim7","°7"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"ø",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","♭3","♭5","♭7"],aliases:["m7b5","ø","ø7"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m∆",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","♭3","5","7"],aliases:["minMaj7","mM7","m∆"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+∆",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","♯5","7"],aliases:["augMaj7","+M7","+∆"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","♭3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"∆9",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","∆9"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","♭3","5","♭7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","♭3","5","♭7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"∆11",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","∆11"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","♭3","5","♭7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"∆13",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","∆13"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","♭3","5","♭7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","♭7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","♭7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","♭7","♯11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","♯11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","♯11","5","13","♭7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","♯11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","♭7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","♭7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","♭5","♭7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","♯5","♭7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","♭7","♭9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","♭7","♯9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","♭7","♯11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","♭7","♭13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","♭7","9","♭13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","♯11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","♯11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"∆add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","∆add13","∆13no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"∆b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","♭13","7"],aliases:["maj7b13","M7b13","∆b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"∆#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","♯11"],aliases:["maj#4","∆#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"∆#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","♯11","5","13","7"],aliases:["maj7#11add13","∆#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"∆9add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","∆13","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","♭7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"∆9#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","♯11"],aliases:["maj9#11","∆9#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"∆#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","♯9","♯11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"∆13#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","♯11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"∆b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","♭9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","♭5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","♭9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","♭5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"∆b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","♭5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"∆9b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","♭5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","♭3","5","♭6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","♭3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","♭3","5","♭7","♭9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","♭3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","♭3","5","♭7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","♭3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","♭3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m∆b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","♭3","5","7","♭6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m∆9b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","♭3","5","7","9","♭6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","♭3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","♭3","♯5","♭7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","♭3","♯5","♭7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","♭3","♯5","♭7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","♭3","5","♭6","♭9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"ø9",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","♭3","♭5","♭7","9"],aliases:["m9b5","ø9"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"°7M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","♭3","♭5","𝄫7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"°M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","♭3","♭5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","♭7","♭9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","♭7","♯11","♭13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","♭7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","♭7","♯9","♯11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","♭7","♯9","♯11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","♭7","♯9","♯11","♭13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","♭7","♯9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","♭7","♯9","♭13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","♭7","9","♯11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","♭7","9","♯11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","♭7","9","♯11","♭13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","♭7","♭9","♯11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","♭7","♭9","♯11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","♭7","♭9","♯11","♭13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","♭7","♭9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","♭7","♭9","♭13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","♭3","3","5","♭7","♭9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","♯5","♭7","♯9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","♯5","♭7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","♯5","♭7","9","♯11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","♯5","♭7","♭9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","♯5","♭7","♭9","♯11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","♭5","♭7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","♭5","♭7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","♭7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","♭7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","♭7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","♭7","♭9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","♭7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","♭7","♭9","♭13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","♯5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","♯5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","♭6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","♯5","♭7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","♭3","♯5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","♯5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","♯5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","♯5","♯9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(♭9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","♭3","5","♭9"],aliases:["mb9","madd♭9","m(♭9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(∆7,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","♭7","∆7","9"],aliases:["7Maj7add9","7(maj7,9)","7(∆7,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(♭9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","♭7","♭9","11"],aliases:["7b9add11","7(♭9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"°add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","♭3","♭5","9"],aliases:["dimadd9","dim(9)","°add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"°7(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","♭3","♭5","𝄫7","9"],aliases:["dim7add9","dim7(9)","°7(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","♭3","5","♭7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(♯11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","♯11","5"],aliases:["add#11","(♯11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(♭7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","♭7"],aliases:["7no3","5(7)","5(♭7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,♭13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","♭3","5","♭13"],aliases:["mAdd9b13","m(9,♭13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(♭13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","♭3","5","♭13","♭7"],aliases:["m7b13","-7(♭13)","m7♭13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(♭13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","♭13","♭7"],aliases:["7sus4b13","7(♭13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,♭13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","♭3","11","5","♭13","6"],aliases:["m6_9_11_b13","-6(9,11,♭13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,♭9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","♭9","5","♭7"],aliases:["7b9no3","5(7,♭9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(♭9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","♭9","5"],aliases:["5b9","5(♭9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"∆add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","∆7"],aliases:["M7add11","∆add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","♭7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(♯9,♯11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","♯9","3","♯11","5"],aliases:["maj#9#11","(♯9,♯11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(♯11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","♭3","♯11","5","6"],aliases:["m6#11","-6(♯11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+∆(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","♯5","13","∆7"],aliases:["augMaj7add13","+∆(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"∆13sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","∆7"],aliases:["maj13sus4","∆13sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"∆(♭9,♭13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","♭9","3","5","♭13","∆7"],aliases:["maj7b9b13","∆(♭9,♭13)","Maj7♭9♭13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"∆b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","♭5","13","∆7"],aliases:["maj7b5add13","∆b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","♭7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,♭13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","♭3","5","♭13","♭7"],aliases:["m9b13","m7(9,♭13)","-7(9,♭13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,♭9,♭13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","♭9","5","♭13","♭7"],aliases:["7b9b13no3","5(7,♭9,♭13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"°(♭9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","♭9","♭3","♭5"],aliases:["dimb9","dim♭9","°(♭9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","♭7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(♭13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","♭13"],aliases:["5b13","5(♭13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,♭13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","♭13","♭7"],aliases:["5_7_b13","5(7,♭13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5∆",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","∆7"],aliases:["5Maj7","5∆","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,♯11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","♯11","5","♭7"],aliases:["5_7_#11","5(7,♯11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5∆(♯11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","♯11","5","∆7"],aliases:["5Maj7#11","5∆(♯11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(♯11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","♯11","♯5"],aliases:["aug#11","+(♯11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(♭13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","♭13"],aliases:["sus2b13","(♭13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,♯11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","♭3","♯11","5"],aliases:["mAdd9#11","m(9,♯11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(♭9,♭13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","♭9","5","♭13"],aliases:["5b9b13","5(♭9,♭13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,♭9,♯5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","♭9","♯5","♭7"],aliases:["7b9#5no3","5(7,♭9,♯5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(♯9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","♯9","3","5","6"],aliases:["6#9","6(♯9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7♭5♭9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","♭5","♭7","♭9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7♭5♯9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","♭5","♭7","♯9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"∆♭5♯9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","♭5","7","♯9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"ø11",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","♭3","♭5","♭7","9","11"],aliases:["m11b5","ø11","m11(b5)"]}],Gt=new Map;for(const s of vn)Gt.has(s.decimal)||Gt.set(s.decimal,s);let bt=null;function or(){return bt||(bt=new Map(vn.map(s=>[s.key,s]))),bt}function lr(s){return or().get(s)}class dr{constructor(){this.midiAccess=null,this.selectedOutput=null,this.isSupported=typeof navigator<"u"&&"requestMIDIAccess"in navigator,this.activeNotes=new Map,this.holdDuration=1e3,this.octaveRange=0,this.isHolding=!1,this.devMode=null}async init(){if(!this.isSupported)throw new Error("WebMIDI not supported in this browser");try{return me("midi","[MIDI] Requesting MIDI access with SysEx permission..."),this.midiAccess=await navigator.requestMIDIAccess({sysex:!0}),me("midi","[MIDI] ✓ MIDI access granted with SysEx support"),this.midiAccess.onstatechange=()=>{this._onDeviceStateChange()},!0}catch(t){throw Bt("[MIDI] ✗ MIDI initialization failed:",t),new Error(`MIDI initialization failed: ${t.message}`)}}getOutputDevices(){return this.midiAccess?Array.from(this.midiAccess.outputs.values()).map(t=>({id:t.id,name:t.name})):[]}selectOutputDevice(t){if(!this.midiAccess)return!1;const e=this.midiAccess.outputs.get(t);return e?(this.selectedOutput=e,this.devMode&&(this.devMode.output=e),!0):!1}getDevMode(){return this.devMode||(this.devMode=new nr(this.selectedOutput)),this.devMode}setHoldDuration(t){this.holdDuration=Math.max(100,Math.min(t,3e4))}setOctaveRange(t){this.octaveRange=Math.max(0,Math.min(t,2))}noteOn(t,e=100){if(!(!this.selectedOutput||t<0||t>127))try{this.selectedOutput.send([144,t,e])}catch(n){console.error("MIDI send error:",n)}}noteOff(t){if(!(!this.selectedOutput||t<0||t>127))try{this.selectedOutput.send([128,t,0])}catch(e){console.error("MIDI send error:",e)}}playNote(t,e=100,n=null){const r=n!==null?n:this.holdDuration;this._getOctaveNotes(t).forEach(i=>{this.noteOn(i,e),this.isHolding?this.activeNotes.set(i,{velocity:e,time:Date.now()}):setTimeout(()=>{this.noteOff(i)},r)})}playChord(t,e=100,n=null,r=0){t.forEach((a,i)=>{setTimeout(()=>{this.playNote(a,e,n)},i*r)})}enableHold(){this.isHolding=!0,this.activeNotes.clear()}disableHold(){this.isHolding=!1,this.releaseAllNotes()}releaseAllNotes(){for(const[t]of this.activeNotes)this.noteOff(t);this.activeNotes.clear()}allNotesOff(){if(this.selectedOutput){try{for(let t=0;t<16;t++)this.selectedOutput.send([176+t,123,0])}catch(t){console.error("MIDI send error:",t)}this.activeNotes.clear()}}_getOctaveNotes(t){const e=[t];for(let n=1;n<=this.octaveRange;n++){const r=t+12*n,a=t-12*n;r<=127&&e.push(r),a>=0&&e.push(a)}return e}_onDeviceStateChange(){this.selectedOutput&&(this.midiAccess.outputs.get(this.selectedOutput.id)||(this.selectedOutput=null))}setNoteHandler(t,e=!1){if(this.noteHandler=t,this.devModeActive=e,this.midiAccess){const n=this.midiAccess.inputs.values();for(const r of n)t?r.onmidimessage=a=>this._handleMidiInput(a):r.onmidimessage=null}}_handleMidiInput(t){const[e,n,r]=t.data,a=e&240,i=e&15;if(this.devModeActive&&(me("midi","[MIDI IN] Status:",e.toString(16).padStart(2,"0").toUpperCase(),"Channel:",i,"Note/Data1:",n,"Velocity/Data2:",r,"Type:",a.toString(16).padStart(2,"0").toUpperCase()),this.devMode&&this.devMode.handleMidiMessage(t.data)),this.devModeActive&&i===15){if(me("midi","[DEV MODE] Channel 16 message detected! Pad ID:",n,"Velocity:",r),a===144||a===128){const o=a===128?0:r,l=n;me("midi","[DEV MODE] Triggering handler with pad ID:",l,"velocity:",o),this.noteHandler&&this.noteHandler(l,o)}return}if(a===144||a===128){const o=a===128?0:r;me("midi","[NORMAL MODE] Note event - Note:",n,"Velocity:",o),this.noteHandler&&this.noteHandler(n,o)}}sendSysEx(t){if(!this.selectedOutput){er("[SYSEX] ⚠️ No MIDI output device selected - cannot send SysEx");return}const e=t.map(n=>n.toString(16).padStart(2,"0").toUpperCase()).join(" ");me("midi",`[SYSEX] Sending to ${this.selectedOutput.name}:`,e);try{this.selectedOutput.send(t),me("midi","[SYSEX] ✓ Sent successfully")}catch(n){Bt("[SYSEX] ✗ Send error:",n)}}enterExquisDeveloperMode(){me("midi","[DEV MODE] 🔧 Entering Exquis Developer Mode...");const t=[240,0,33,126,127,0,1,247];this.sendSysEx(t),me("midi","[DEV MODE] ✓ Developer Mode command sent (pads should now send pad IDs on channel 16)")}exitExquisDeveloperMode(){me("midi","[DEV MODE] 🔧 Exiting Exquis Developer Mode...");const t=[240,0,33,126,127,0,0,247];this.sendSysEx(t),me("midi","[DEV MODE] ✓ Exit command sent (pads should return to normal mode)")}getStatus(){var e;const t={isSupported:this.isSupported,isInitialized:this.midiAccess!==null,hasDevice:this.selectedOutput!==null,deviceName:((e=this.selectedOutput)==null?void 0:e.name)||null,isHolding:this.isHolding,activeNoteCount:this.activeNotes.size,holdDuration:this.holdDuration,octaveRange:this.octaveRange};return t.isEnabled=t.isInitialized,t}_oldGetStatus(){var t;return{isSupported:this.isSupported,isInitialized:this.midiAccess!==null,hasDevice:this.selectedOutput!==null,deviceName:((t=this.selectedOutput)==null?void 0:t.name)||null,isHolding:this.isHolding,activeNoteCount:this.activeNotes.size,holdDuration:this.holdDuration,octaveRange:this.octaveRange}}}const q=new dr;class we{constructor(t="Untitled"){this.name=t,this.fingerings=new Map,this.metadata={key:null,setType:null,baseMidi:48,createdAt:Date.now(),modifiedAt:Date.now()}}setFingering(t,e,n,r){const a=`${t},${e}`;this.fingerings.set(a,{hand:n,finger:r}),this.metadata.modifiedAt=Date.now()}getFingering(t,e){const n=`${t},${e}`;return this.fingerings.get(n)||null}removeFingering(t,e){const n=`${t},${e}`;this.fingerings.delete(n),this.metadata.modifiedAt=Date.now()}clearAll(){this.fingerings.clear(),this.metadata.modifiedAt=Date.now()}getPadsForHand(t){const e=[];for(const[n,r]of this.fingerings)if(r.hand===t){const[a,i]=n.split(",").map(Number);e.push({row:a,col:i,finger:r.finger})}return e}getPadsForFinger(t,e=null){const n=[];for(const[r,a]of this.fingerings)if(a.finger===t&&(!e||a.hand===e)){const[i,o]=r.split(",").map(Number);n.push({row:i,col:o,hand:a.hand})}return n}toJSON(){return{name:this.name,fingerings:Array.from(this.fingerings.entries()),metadata:this.metadata}}static fromJSON(t){const e=new we(t.name);return e.fingerings=new Map(t.fingerings),e.metadata=t.metadata,e}}class cr{constructor(){this.fingerWeights={1:.8,2:1,3:.9,4:.6,5:.4},this.handSizes={small:{maxStretch:2.5,comfortableStretch:1.5},medium:{maxStretch:3,comfortableStretch:2},large:{maxStretch:3.5,comfortableStretch:2.5}},this.currentHandSize="medium"}setHandSize(t){t==="custom"?this.currentHandSize="custom":this.handSizes[t]&&(this.currentHandSize=t)}setCustomHandprint(t){const e=Object.values(t),n=Math.max(...e),r=e.reduce((a,i)=>a+i,0)/e.length;this.handSizes.custom={maxStretch:n*1.1,comfortableStretch:r,measurements:t},this.currentHandSize="custom"}analyzePattern(t){let e=100;const n=[];return["left","right"].forEach(r=>{const a=t.getPadsForHand(r);if(a.length===0)return;const i=this._analyzeSpan(a,r,n);e-=i;const o=this._analyzeFingerStrength(a,n);e+=o;const l=this._analyzeFingerCrossings(a,r,n);e-=l}),{score:Math.max(0,Math.min(100,e)),issues:n,recommendation:this._getRecommendation(e)}}suggestFingerings(t,e,n=48){if(t.length===0)return[];const r=new Map;t.forEach(o=>{const l=Pe(o.row,o.col),p=n+l,f=p%12;if(!r.has(f))r.set(f,{...o,pc:f,midiNote:p});else{const d=r.get(f);(o.row<d.row||o.row===d.row&&o.col<d.col)&&r.set(f,{...o,pc:f,midiNote:p})}});const a=Array.from(r.values());let i=a;return a.length>5&&(i=[...a].sort((o,l)=>{const p=o.row*2+o.col,f=l.row*2+l.col;return p-f}).slice(0,5)),this._assignFingersAnatomically(i,e)}_assignFingersAnatomically(t,e){if(t.length===0)return[];const r=[...t].sort((p,f)=>p.row!==f.row?p.row-f.row:e==="right"?p.col-f.col:f.col-p.col)[0],a=[];a.push({row:r.row,col:r.col,hand:e,finger:1,score:1});const i=t.filter(p=>!(p.row===r.row&&p.col===r.col));if(i.length===0)return a;const o=i.map(p=>{const f=p.row-r.row,d=p.col-r.col,h=Math.sqrt(f*f+d*d),v=e==="right"?f+d:f-d;return{pad:p,distance:h,directionScore:v,score:v*2-h*.5}}).sort((p,f)=>f.score-p.score),l=[2,3,4,5];return o.slice(0,4).forEach((p,f)=>{a.push({row:p.pad.row,col:p.pad.col,hand:e,finger:l[f],score:.8})}),a}_analyzeSpan(t,e,n){const r=this.handSizes[this.currentHandSize];let a=0;const i=[...t].sort((o,l)=>o.finger-l.finger);for(let o=0;o<i.length-1;o++){const l=i[o],p=i[o+1];if(l.finger===p.finger)continue;const f=on(l.row,l.col,p.row,p.col);f>r.maxStretch?(a+=20,n.push({type:"excessive_stretch",hand:e,fingers:[l.finger,p.finger],distance:f})):f>r.comfortableStretch&&(a+=5,n.push({type:"uncomfortable_stretch",hand:e,fingers:[l.finger,p.finger],distance:f}))}return a}_analyzeFingerStrength(t,e){let n=0;return t.forEach(r=>{const a=this.fingerWeights[r.finger];a>=.9?n+=2:a<=.5&&(n-=1)}),n}_analyzeFingerCrossings(t,e,n){let r=0;const a=new Set,i=[...t].sort((o,l)=>o.finger-l.finger);for(let o=0;o<i.length-1;o++){const l=i[o],p=i[o+1],f=`${l.finger}-${p.finger}`;a.has(f)||l.row>p.row&&(r+=5,a.add(f),n.push({type:"finger_crossing",hand:e,fingers:[l.finger,p.finger]}))}return r}_getRecommendation(t){return t>=90?"Excellent ergonomics!":t>=75?"Good fingering, comfortable to play":t>=60?"Acceptable, but could be improved":t>=40?"Uncomfortable, consider revising":"Poor ergonomics, recommend different fingering"}_suggestMultiHandFingering(t){const e=Math.floor(t.length/2),n=t.slice(0,e),r=t.slice(e);return[...this.suggestFingerings(n,"left"),...this.suggestFingerings(r,"right")]}}const tt=new cr,xn={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11},yn={maj:{name:"Major scale",intervals:[0,2,4,5,7,9,11],type:"scale"},natmin:{name:"Natural minor",intervals:[0,2,3,5,7,8,10],type:"scale"},harmin:{name:"Harmonic minor",intervals:[0,2,3,5,7,8,11],type:"scale"},melmin:{name:"Melodic minor",intervals:[0,2,3,5,7,9,11],type:"scale"},dorian:{name:"Dorian",intervals:[0,2,3,5,7,9,10],type:"scale"},phrygian:{name:"Phrygian",intervals:[0,1,3,5,7,8,10],type:"scale"},lydian:{name:"Lydian",intervals:[0,2,4,6,7,9,11],type:"scale"},mixolydian:{name:"Mixolydian",intervals:[0,2,4,5,7,9,10],type:"scale"},locrian:{name:"Locrian",intervals:[0,1,3,5,6,8,10],type:"scale"},majpent:{name:"Major pentatonic",intervals:[0,2,4,7,9],type:"scale"},minpent:{name:"Minor pentatonic",intervals:[0,3,5,7,10],type:"scale"},majtriad:{name:"Major triad",intervals:[0,4,7],type:"chord"},mintriad:{name:"Minor triad",intervals:[0,3,7],type:"chord"},augtriad:{name:"Augmented triad",intervals:[0,4,8],type:"chord"},dimtriad:{name:"Diminished triad",intervals:[0,3,6],type:"chord"},maj7:{name:"Major 7th",intervals:[0,4,7,11],type:"chord"},min7:{name:"Minor 7th",intervals:[0,3,7,10],type:"chord"},dom7:{name:"Dominant 7th",intervals:[0,4,7,10],type:"chord"},dim7:{name:"Diminished 7th",intervals:[0,3,6,9],type:"chord"},hdim7:{name:"Half-diminished 7th",intervals:[0,3,6,10],type:"chord"},maj9:{name:"Major 9th",intervals:[0,4,7,11,14],type:"chord"},min9:{name:"Minor 9th",intervals:[0,3,7,10,14],type:"chord"},dom9:{name:"Dominant 9th",intervals:[0,4,7,10,14],type:"chord"},chromatic:{name:"Chromatic",intervals:[0,1,2,3,4,5,6,7,8,9,10,11],type:"scale"},wholeTone:{name:"Whole tone",intervals:[0,2,4,6,8,10],type:"scale"}},pr={majpent:["R","2","3","5","6"],minpent:["R","b3","4","5","b7"],majtriad:["R","3","5"],mintriad:["R","b3","5"],augtriad:["R","3","#5"],dimtriad:["R","b3","b5"],maj7:["R","3","5","7"],min7:["R","b3","5","b7"],dom7:["R","3","5","b7"],dim7:["R","b3","b5","bb7"],hdim7:["R","b3","b5","b7"],maj9:["R","3","5","7","9"],min9:["R","b3","5","b7","9"],dom9:["R","3","5","b7","9"]};function ur(s,t){const e=yn[t];if(!e)return null;const n=xn[s];if(n===void 0)return null;let r=null;if(e.type==="scale"&&e.intervals.length===7)r=ir(s,e.intervals);else{const i=pr[t];i&&(r=ar(s,i,e.intervals))}if(!r)return null;const a=new Map;return e.intervals.forEach((i,o)=>{a.set((n+i)%12,r[o])}),a}function hr(s,t){const e=xn[s];if(e===void 0)throw new Error(`Invalid key: ${s}`);const n=yn[t];if(!n)throw new Error(`Invalid set type: ${t}`);const r=new Set;for(const a of n.intervals)r.add((e+a)%12);return r}function fr(s){const t=new Set;return!s||!s.trim()||s.split(",").forEach(e=>{const n=Number(e.trim());Number.isNaN(n)||t.add((n%12+12)%12)}),t}function Nt(s){return(s%12+12)%12}const Re={PATTERNS:"exquisPatterns",SETTINGS:"exquisSettings",RECENT_PATTERNS:"exquisRecentPatterns"};function nt(s,t){const e=lt();e[s]={...t,savedAt:Date.now()},localStorage.setItem(Re.PATTERNS,JSON.stringify(e)),vr(s)}function Ut(s){return lt()[s]||null}function gr(s){const t=lt();return t[s]?(delete t[s],localStorage.setItem(Re.PATTERNS,JSON.stringify(t)),xr(s),!0):!1}function lt(){try{const s=localStorage.getItem(Re.PATTERNS);return s?JSON.parse(s):{}}catch(s){return console.error("Error loading patterns:",s),{}}}function mr(){return Object.keys(lt()).sort()}function xe(s){localStorage.setItem(Re.SETTINGS,JSON.stringify(s))}function br(){try{const s=localStorage.getItem(Re.SETTINGS);return s?JSON.parse(s):Vt()}catch(s){return console.error("Error loading settings:",s),Vt()}}function Vt(){return{orientation:"portrait",labelMode:"pc",baseMidi:48,midiHoldDuration:1e3,midiOctaveRange:0,handSize:"medium",theme:"light"}}function vr(s){let t=wn();t=t.filter(e=>e!==s),t.unshift(s),t=t.slice(0,10),localStorage.setItem(Re.RECENT_PATTERNS,JSON.stringify(t))}function xr(s){let t=wn();t=t.filter(e=>e!==s),localStorage.setItem(Re.RECENT_PATTERNS,JSON.stringify(t))}function wn(){try{const s=localStorage.getItem(Re.RECENT_PATTERNS);return s?JSON.parse(s):[]}catch{return[]}}function yr(s,t,e){const n=[];function r(a,i){const o=i.length;if(o>=t&&o<=e&&n.push([...i]),o!==e)for(let l=a;l<s.length;l++)i.push(s[l]),r(l+1,i),i.pop()}return r(0,[]),n}function wr(s,t,e=48,n=null){const r=new Set(s),a=[],i=n?t.filter(o=>o.hand===n):t;for(const o of i){const l=yr(o.positions,3,5);for(const p of l){const f=o.baseMidi||e,d=p.map(v=>{const N=Pe(v.row,v.col),E=f+N;return Nt(E)}),h=new Set(d);if([...r].every(v=>h.has(v))&&h.size>=r.size){const v={handprintId:o.id,hand:o.hand,comfortRating:o.comfortRating||50,baseMidi:f,midiDevice:o.midiDevice,capturedAt:o.capturedAt,positions:p.map(N=>{const E=Pe(N.row,N.col),R=f+E;return{row:N.row,col:N.col,padIndex:E,midiNote:R,finger:N.finger,pitchClass:Nt(R)}}),score:0,geometricScore:0,ergonomicScore:0};a.push(v)}}}return a}function kr(s){const t=s.map(e=>e.finger).sort((e,n)=>e-n);for(let e=1;e<t.length;e++)if(t[e]!==t[e-1]+1)return!1;return!0}function Nr(s){let t=0;for(let e=0;e<s.length;e++)for(let n=e+1;n<s.length;n++){const r=s[n].col-s[e].col,a=s[n].row-s[e].row,i=Math.sqrt(r*r+a*a);t=Math.max(t,i)}return t}function Sr(s){const t=Cr(s),e=Mr(s),n=Er(s),r=t*.4+e*.3+n*.3;return{...s,score:Math.round(r),comfortScore:Math.round(t),geometricScore:Math.round(e),ergonomicScore:Math.round(n)}}function Cr(s){return s.comfortRating||50}function Mr(s){const t=Nr(s.positions);let e;t<=3?e=100:t<=5?e=100-(t-3)*15:t<=7?e=70-(t-5)*15:e=Math.max(0,40-(t-7)*10);const n=s.positions.map(l=>l.row),r=Math.min(...n),i=Math.max(...n)-r,o=i<=2?100:Math.max(0,100-(i-2)*20);return(e+o)/2}function Er(s){let t=50;kr(s.positions)&&(t+=30);const e=s.positions.length;e===3||e===4?t+=20:e===5&&(t+=10);const n=s.positions.map(r=>r.finger).sort((r,a)=>r-a);return n.includes(1)&&n.includes(5)&&!n.includes(2)&&!n.includes(3)&&!n.includes(4)&&(t-=30),n.length===2&&n[0]===1&&n[1]===5&&(t-=20),Math.max(0,Math.min(100,t))}function Lr(s){return s.map(t=>Sr(t)).sort((t,e)=>e.score-t.score)}function Ir(s,t=null){const e=t?s.filter(o=>o.hand===t):s;if(e.length===0)return null;const n={hand:t,fingerDistances:{},spanDistances:[],fingerAssignments:{},chordShapes:[],avgComfort:0};let r=0;for(const o of e){if(r+=o.comfortRating||50,o.measurements)for(const[d,h]of Object.entries(o.measurements))n.fingerDistances[d]||(n.fingerDistances[d]=[]),n.fingerDistances[d].push(h);const l=o.positions;let p=0;for(let d=0;d<l.length;d++)for(let h=d+1;h<l.length;h++){const v=l[h].col-l[d].col,N=l[h].row-l[d].row,E=Math.sqrt(v*v+N*N);p=Math.max(p,E)}n.spanDistances.push(p);for(const d of l){const h=`r${d.row}c${d.col}`;n.fingerAssignments[h]||(n.fingerAssignments[h]={});const v=d.finger;n.fingerAssignments[h][v]=(n.fingerAssignments[h][v]||0)+1}const f=Ar(o);f&&n.chordShapes.push(f)}n.avgComfort=r/e.length;for(const[o,l]of Object.entries(n.fingerDistances)){const p=l.reduce((d,h)=>d+h,0)/l.length,f=l.reduce((d,h)=>d+Math.pow(h-p,2),0)/l.length;n.fingerDistances[o]={avg:p,stdDev:Math.sqrt(f),samples:l.length}}const a=n.spanDistances.reduce((o,l)=>o+l,0)/n.spanDistances.length,i=n.spanDistances.reduce((o,l)=>o+Math.pow(l-a,2),0)/n.spanDistances.length;return n.avgSpan=a,n.spanStdDev=Math.sqrt(i),n}function Ar(s){const t=s.positions;if(t.length<3)return null;const e=[...t].sort((a,i)=>a.finger-i.finger),n=e[0],r=e.map(a=>({finger:a.finger,rowOffset:a.row-n.row,colOffset:a.col-n.col,distance:Math.sqrt(Math.pow(a.row-n.row,2)+Math.pow(a.col-n.col,2))}));return{numFingers:t.length,fingers:e.map(a=>a.finger),geometry:r,comfort:s.comfortRating||50}}function Rr(s,t,e){const n=`r${s}c${t}`,r=e.fingerAssignments[n];if(!r)return null;let a=null,i=0;for(const[o,l]of Object.entries(r))l>i&&(i=l,a=parseInt(o));return a}function Dr(s,t){if(!t||t.chordShapes.length===0)return 50;let e=0;for(const n of t.chordShapes){let r=0;s.positions.length===n.numFingers&&(r+=20);const a=$r(s.positions),i=Math.abs(a-t.avgSpan),o=Math.max(0,30-i*10);r+=o,r+=n.comfort/2,e=Math.max(e,r)}return Math.min(100,e)}function $r(s){let t=0;for(let e=0;e<s.length;e++)for(let n=e+1;n<s.length;n++){const r=s[n].col-s[e].col,a=s[n].row-s[e].row,i=Math.sqrt(r*r+a*a);t=Math.max(t,i)}return t}function Or(s,t=48,e=5){const n=new Map;for(const o of s)n.set(o,[]);for(let o=0;o<=e;o++)for(let l=0;l<(o%2===0?6:5);l++){const p=Pe(o,l),f=t+p,d=Nt(f);n.has(d)&&n.get(d).push({row:o,col:l,padIndex:p,midiNote:f,pc:d})}const r=[],a=Array.from(n.keys());function i(o,l){if(o===a.length){r.push([...l]);return}const p=a[o],d=n.get(p).slice(0,3);for(const h of d)l.push(h),i(o+1,l),l.pop()}return i(0,[]),r}function Pr(s,t,e=null){if(s.length===0)return[];s.length>5&&(s=s.slice(0,5));const n=[...s].sort((i,o)=>i.row!==o.row?i.row-o.row:t==="right"?i.col-o.col:o.col-i.col),r=new Set,a=[];for(let i=0;i<n.length;i++){const o=n[i];let l=null;if(e){const p=Rr(o.row,o.col,e);p&&!r.has(p)&&(l=p)}if(!l){for(let p=1;p<=5;p++)if(!r.has(p)){l=p;break}}l&&(r.add(l),a.push({...o,finger:l,hand:t}))}return a}function jr(s,t){let e=50;if(t){const a=Dr(s,t);e=(e+a)/2}const n=Tr(s.positions);n<1.5?e+=10:n<=3?e+=5:n>4&&(e-=20);const r=s.positions.reduce((a,i)=>a+i.row,0)/s.positions.length;return e+=Math.max(0,10-r*2),Math.min(100,Math.max(0,e))}function Tr(s){let t=0;for(let e=0;e<s.length;e++)for(let n=e+1;n<s.length;n++){const r=on(s[e].row,s[e].col,s[n].row,s[n].col);t=Math.max(t,r)}return t}function zr(s,t,e=48,n="right",r=5){const a=Ir(t,n),i=Or(s,e);if(i.length===0)return[];const o=i.map(l=>{const p=Pr(l,n,a),f={hand:n,baseMidi:e,positions:p,targetPitchClasses:s,score:0};return f.score=jr(f,a),f});return o.sort((l,p)=>p.score-l.score),o.slice(0,r)}const Fr={major:"maj",minor:"min",dim:"dim",aug:"aug",sus2:"sus2",sus4:"sus4",maj7:"maj7",min7:"min7",dom7:"7",dim7:"dim7",hdim7:"m7b5",minmaj7:"minMaj7",aug7:"aug7",maj9:"maj9",min9:"min9",dom9:"9",6:"6",min6:"m6"},Hr=Object.fromEntries(Object.entries(Fr).map(([s,t])=>{const e=lr(t);if(!e)throw new Error(`exquisite-fingerings: no @enkerli/theory quality "${t}" for "${s}"`);return[s,e.pcs]})),_r={major:"Major",minor:"Minor",dim:"Diminished",aug:"Augmented",sus2:"Sus2",sus4:"Sus4",maj7:"Major 7th",min7:"Minor 7th",dom7:"Dominant 7th",dim7:"Diminished 7th",hdim7:"Half-dim 7th",minmaj7:"Minor-Major 7th",aug7:"Augmented 7th",maj9:"Major 9th",min9:"Minor 9th",dom9:"Dominant 9th",6:"6th",min6:"Minor 6th"},qr=["C","C#/Db","D","D#/Eb","E","F","F#/Gb","G","G#/Ab","A","A#/Bb","B"];function Br(s,t){const e=Hr[t];if(!e)throw new Error(`Unknown chord quality: ${t}`);return e.map(n=>(s+n)%12)}function st(s,t){const e=qr[s],n=_r[t]||t;return`${e} ${n}`}const I=s=>document.getElementById(s);function Z(s,t="",e=""){const n=document.createElement(s);return t&&(n.className=t),e!==""&&(n.textContent=e),n}function Oe(s,t,e="es-btn es-small"){const n=Z("button",e,s);return n.type="button",n.addEventListener("click",t),n}const rt=s=>[...new Set(s)].sort((t,e)=>t-e).map(t=>It[t]).join(" ");class Gr{constructor(){Jt(),ht("intervals"),this.settings=br(),this.currentPattern=new we,this.currentFinger=1,this.currentHand="right",this.fingeringMode=!1,this.litInstead=null,this.handprintMode=!1,this.handprintCaptureState=null,this.handprintCaptures=[],this.handprintCaptureHand="right",this.handprintSessionBaseMidi=null,this.handprintSessionID=null,this.handprintSessionCount=0,this.savedHandprints=this.settings.handprints||[],this.currentSuggestions=[],this.currentSuggestionIndex=0,this.currentSuggestionRating=3,this.chordCaptureActive=!1,this.chordCaptureHand="right",this.chordCaptureSequence=[],this.chordCapturePitchClasses=[],this.chordCaptureRoot=0,this.chordCaptureQuality="dom7",this.savedChordFingerings=this.settings.chordFingerings||[],this.settings.layout||(this.settings.layout="hex"),this.pads=bs(I("pads"),{onPad:t=>this.pressPad(t)}),this.initUI(),this.loadStoredSettings(),this.updatePatternMetadata(),this.updateHandprintList(),this.updateChordFingeringList(),this.render()}say(t){var e;(e=this.frame)==null||e.say(t)}initUI(){this.frame=Js(),this.initLibrary();const t=document.querySelector(".mtf-head");t&&typeof ResizeObserver=="function"&&new ResizeObserver(()=>document.documentElement.style.setProperty("--ef-head",`${t.offsetHeight}px`)).observe(t);const e=(n,r,a)=>I(n).addEventListener(r,a);for(const n of["layout","orientation","labelMode"])e(n,"change",r=>{this.settings[n]=r.target.value,this.updateOrientationVisibility(),this.render(),xe(this.settings)});e("baseMidi","input",n=>{this.settings.baseMidi=Math.round(Number(n.target.value)),this.render(),this.updateMIDIHoldIfActive(),xe(this.settings)});for(const n of["key","set"])e(n,"change",()=>{I("customRow").hidden=I("set").value!=="custom",this.litInstead=null,this.updatePatternMetadata(),this.render(),this.updateMIDIHoldIfActive(),I("autoSuggestChords").checked&&this.generateChordSuggestion()});e("customPC","input",()=>{this.litInstead=null,this.render(),this.updateMIDIHoldIfActive()}),e("fingeringMode","change",n=>{this.fingeringMode=n.target.checked,I("fingeringModeInfo").hidden=!this.fingeringMode,I("finger").disabled=!this.fingeringMode,this.render()}),e("fingeringHand","change",n=>{this.currentHand=n.target.value}),e("finger","change",n=>{this.currentFinger=Number(n.target.value)}),document.addEventListener("keydown",n=>{this.fingeringMode&&/^[1-5]$/.test(n.key)&&es(n)&&(this.currentFinger=Number(n.key),I("finger").value=n.key)}),e("clearFingerings","click",()=>this.clearFingerings()),e("suggestFingerings","click",()=>this.suggestFingerings()),e("analyzeErgo","click",()=>this.analyzeErgonomics()),e("handSize","change",n=>{tt.setHandSize(n.target.value),this.settings.handSize=n.target.value,xe(this.settings)}),e("fingeringType","change",n=>{this.settings.fingeringType=n.target.value,xe(this.settings)}),e("savePattern","click",()=>this.saveCurrentPattern()),e("exportPattern","click",()=>this.exportPattern()),e("importPatternBtn","click",()=>I("importPattern").click()),e("importPattern","change",n=>this.importPattern(n)),e("midiHoldDuration","input",n=>{const r=Math.round(Number(n.target.value));q.setHoldDuration(r),this.settings.midiHoldDuration=r,xe(this.settings)}),e("midiOctaveRange","input",n=>{const r=Math.round(Number(n.target.value));q.setOctaveRange(r),this.settings.midiOctaveRange=r,xe(this.settings)}),e("midiHoldToggle","change",n=>{n.target.checked?(q.enableHold(),this.sendHighlightedNotes()):q.disableHold()}),e("midiSendHighlighted","click",()=>this.sendHighlightedNotes()),e("captureHand","change",n=>{this.chordCaptureHand=n.target.value}),e("startChordCapture","click",()=>this.startChordCapture()),e("stopChordCapture","click",()=>this.stopChordCapture()),e("saveCapturedFingering","click",()=>this.saveChordFingering()),e("discardCapturedFingering","click",()=>this.discardChordFingering()),e("exportChordFingerings","click",()=>this.exportChordFingerings()),e("printHand","change",n=>{this.handprintCaptureHand=n.target.value}),e("startHandprintCapture","click",()=>this.startHandprintCapture()),e("exportHandprints","click",()=>this.exportHandprints()),e("generateSuggestion","click",()=>this.generateChordSuggestion()),e("saveSuggestion","click",()=>this.saveSuggestionAsPattern()),e("nextSuggestion","click",()=>this.showNextSuggestion()),e("comfortRating","input",n=>{this.currentSuggestionRating=Math.round(Number(n.target.value))}),It.forEach((n,r)=>{const a=Oe(n,()=>a.setAttribute("aria-pressed",String(a.getAttribute("aria-pressed")!=="true")));a.dataset.pc=r,a.setAttribute("aria-pressed","false"),I("chordNotes").append(a)}),e("clearChordNotes","click",()=>{for(const n of I("chordNotes").children)n.setAttribute("aria-pressed","false");I("suggestionsList").replaceChildren(),I("chordSuggestionsStatus").textContent=""}),e("findChordFingerings","click",()=>this.findChordFingeringSuggestions())}pressPad({row:t,col:e,midi:n,hex:r}){this.handprintMode?this.handleHandprintClick(t,e):this.fingeringMode&&r?this.handleFingeringClick(t,e):(this.fingeringMode&&this.say("Fingers are given to Exquis’s own pads: choose Exquis under Pads, Layout."),q.playNote(n))}loadStoredSettings(){const t=this.settings;I("layout").value=t.layout,I("orientation").value=t.orientation,["pc","note","midi"].includes(t.labelMode)||(t.labelMode="pc"),I("labelMode").value=t.labelMode,I("baseMidi").value=t.baseMidi,I("midiHoldDuration").value=t.midiHoldDuration,q.setHoldDuration(t.midiHoldDuration),I("midiOctaveRange").value=t.midiOctaveRange,q.setOctaveRange(t.midiOctaveRange),I("handSize").value=t.handSize,tt.setHandSize(t.handSize),t.fingeringType&&(I("fingeringType").value=t.fingeringType),this.updateOrientationVisibility(),this.updatePatternList()}updateOrientationVisibility(){I("orientation").hidden=this.settings.layout==="square"}render(){var r;const t=this.handprintMode,e=this.litInstead??this.getHighlightedPCs();let n=this.currentPattern;if(t){n=new we("handprint");for(const a of this.handprintCaptures)n.setFingering(a.row,a.col,this.handprintCaptureHand,a.finger)}else{const a=[...e].reduce((i,o)=>i|1<<o%12,0);a&&a!==this._lastScaleMask&&(this._lastScaleMask=a,Hn(e,`${e.size}-note fingering`))}this.pads.draw({layout:t?"hex":this.settings.layout,turned:this.settings.orientation==="landscape",labels:this.settings.labelMode,baseMidi:this.settings.baseMidi,highlight:t?[]:e,names:t?null:this.getSpelledNames(),pattern:n,inOrder:t}),I("pads").classList.toggle("ef-assigning",this.fingeringMode||t),(r=this.frame)==null||r.setCurrent(this.litInstead?{label:rt(e),detail:"a suggested fingering"}:{label:I("set").value==="custom"?rt(e)||"No notes":`${I("key").value} ${I("set").selectedOptions[0].textContent}`.replace(/ [A-Z]/g,a=>a.toLowerCase())})}getSpelledNames(){try{const t=document.getElementById("key").value,e=document.getElementById("set").value;return e==="custom"?null:ur(t,e)}catch{return null}}getHighlightedPCs(){const t=document.getElementById("set").value;if(t==="custom"){const e=document.getElementById("customPC").value;return fr(e)}else{const e=document.getElementById("key").value;return hr(e,t)}}handleFingeringClick(t,e){const n=this.currentPattern.getFingering(t,e);n&&n.hand===this.currentHand&&n.finger===this.currentFinger?this.currentPattern.removeFingering(t,e):this.currentPattern.setFingering(t,e,this.currentHand,this.currentFinger),this.render()}clearFingerings(){const t=this.currentPattern;if(!t.fingerings.size){this.say("No fingers to clear.");return}this.currentPattern=new we,this.updatePatternMetadata(),this.render(),Ze({text:"Fingers cleared",undo:()=>{this.currentPattern=t,this.render()}})}suggestFingerings(){const t=this.getHighlightedPCs();if(t.size===0){this.say("Nothing is lit yet: pick a scale or a set first.");return}const e=[];for(let i=0;i<11;i++)for(let o=0;o<(i%2===0?6:5);o++){const l=Pe(i,o),f=(this.settings.baseMidi+l)%12;t.has(f)&&e.push({row:i,col:o})}if(e.length===0){this.say("None of these notes are on the pads.");return}const n=document.getElementById("fingeringHand").value,r=tt.suggestFingerings(e,n,this.settings.baseMidi);this.currentPattern.getPadsForHand(n).forEach(i=>{this.currentPattern.removeFingering(i.row,i.col)}),r.forEach(i=>{this.currentPattern.setFingering(i.row,i.col,i.hand,i.finger)}),this.render(),this.say(`Fingers suggested for ${r.length} pads, ${n} hand.`)}initLibrary(){try{const t=JSON.parse(localStorage.getItem("fingeringPatterns")||"null");if(t&&typeof t=="object"){for(const[e,n]of Object.entries(t))nt(e,n);localStorage.removeItem("fingeringPatterns")}}catch{}this.library=qn(I("library"),{items:this.libraryItems(),title:"Library",compact:!0,favorites:!1,frontDoors:!1,openOnRowClick:!0,keys:{name:"name",date:"savedAt"},sorts:[{value:"recent",label:"Recent"},{value:"name",label:"Name A–Z"}],facets:[{key:"kind",label:"Kind",kind:"multi",badge:!0,accessor:t=>t.kind==="patch"?"Handprint":t.id.startsWith("cf:")?"Chord fingering":"Pattern"}],rowActionsFor:t=>t.id.startsWith("pat:")?["open","delete"]:["delete"],emptyHint:"Save a fingering, or capture a handprint or a chord fingering.",onOpen:t=>{t.id.startsWith("pat:")&&this.loadPatternByName(t.id.slice(4))},onDelete:t=>this.deleteLibraryItem(t)}),(async()=>{var t,e;if(q.isSupported)try{const n=await((e=(t=navigator.permissions)==null?void 0:t.query)==null?void 0:e.call(t,{name:"midi",sysex:!0}));(n==null?void 0:n.state)==="granted"&&await this.initMIDI()}catch{}})()}clusterMidiState(){var t;return q.isSupported?{outputs:q.getOutputDevices(),selectedOutId:((t=q.selectedOutput)==null?void 0:t.id)??null,sysex:!0,onSelectOut:async e=>{if(!q.midiAccess)try{await this.initMIDI()}catch{return}e&&q.selectOutputDevice(e),this.refreshSharedFrame()}}:{unavailable:!0}}refreshSharedFrame(){var t,e,n;(e=(t=this.frame)==null?void 0:t.cluster)==null||e.update({midi:this.clusterMidiState(),library:{count:this.libraryItems().length,onToggle:()=>this.toggleLibrary()}}),(n=this.library)==null||n.setItems(this.libraryItems())}libraryItems(){const t=[];for(const e of mr())t.push({id:`pat:${e}`,name:e,kind:"document",meta:"fingering pattern",source:"you"});for(const e of this.savedHandprints)t.push({id:`hp:${e.capturedAt}`,name:`${e.hand} handprint`,kind:"patch",meta:`comfort ${e.comfortRating??"?"} · MIDI ${e.baseMidi}`,source:"captured"});for(const e of this.savedChordFingerings)t.push({id:`cf:${e.id}`,name:`${st(e.chordRoot,e.chordQuality)} (${e.hand})`,kind:"document",meta:`${e.positions.length} fingers · comfort ${e.comfortRating}/5`,source:"captured"});return t}toggleLibrary(){var e,n;const t=I("library");t.hidden=!t.hidden,!t.hidden&&((e=this.library)==null||e.setItems(this.libraryItems()),(n=t.scrollIntoView)==null||n.call(t,{block:"nearest"}))}deleteLibraryItem(t){if(t.id.startsWith("pat:")){const e=t.id.slice(4),n=Ut(e);gr(e),Ze({text:`Deleted "${e}"`,undo:()=>{n&&(nt(e,n),this.refreshSharedFrame())}}),this.updatePatternList();return}if(t.id.startsWith("hp:")){const e=Number(t.id.slice(3)),n=this.savedHandprints.find(r=>r.capturedAt===e);this.savedHandprints=this.savedHandprints.filter(r=>r.capturedAt!==e),this.settings.handprints=this.savedHandprints,xe(this.settings),this.updateHandprintList(),n&&Ze({text:`Deleted "${n.hand} handprint"`,undo:()=>{this.savedHandprints=[...this.savedHandprints,n],this.settings.handprints=this.savedHandprints,xe(this.settings),this.updateHandprintList()}});return}if(t.id.startsWith("cf:")){const e=t.id.slice(3),n=this.savedChordFingerings.find(r=>r.id===e);this.savedChordFingerings=this.savedChordFingerings.filter(r=>r.id!==e),this.settings.chordFingerings=this.savedChordFingerings,xe(this.settings),this.updateChordFingeringList(),n&&Ze({text:`Deleted "${t.name}"`,undo:()=>{this.savedChordFingerings=[...this.savedChordFingerings,n],this.settings.chordFingerings=this.savedChordFingerings,xe(this.settings),this.updateChordFingeringList()}})}this.refreshSharedFrame()}saveCurrentPattern(){var r;if(!this.currentPattern.fingerings.size){this.say("No fingers to save yet: turn on Assign fingers and press some pads.");return}const t=((r=document.getElementById("patternName"))==null?void 0:r.value.trim())||`Pattern ${new Date().toISOString().slice(5,16).replace("T"," ")}`,e={...this.currentPattern.toJSON(),key:document.getElementById("key").value,set:document.getElementById("set").value,baseMidi:this.settings.baseMidi};nt(t,e),this.updatePatternList();const n=document.getElementById("patternName");n&&(n.value=""),this.say(`Saved “${t}” to the library.`)}loadPatternByName(t){const e=Ut(t);if(!e){this.say(`“${t}” isn’t in the library any more.`);return}this.currentPattern=we.fromJSON(e),document.getElementById("key").value=e.key,document.getElementById("set").value=e.set,this.settings.baseMidi=e.baseMidi,document.getElementById("baseMidi").value=e.baseMidi,I("customRow").hidden=e.set!=="custom",this.litInstead=null,this.render(),this.say(`Opened “${t}”.`)}exportPattern(){if(this.currentPattern.fingerings.size===0){this.say("No fingers to export yet: turn on Assign fingers and press some pads.");return}this.updatePatternMetadata();const t=document.getElementById("patternName");t.value.trim()&&(this.currentPattern.name=t.value.trim());let e;if(this.currentPattern.name==="Untitled"||!this.currentPattern.name.trim()){const o=this.currentPattern.metadata.key||"C",l=this.currentPattern.metadata.setType||"major",p=this.currentHand||"right",f=new Date().toISOString().slice(11,19).replace(/:/g,"");e=`${o}_${l}_${p}_${f}`}else e=this.currentPattern.name;const n=JSON.stringify(this.currentPattern.toJSON(),null,2),r=new Blob([n],{type:"application/json"}),a=URL.createObjectURL(r),i=document.createElement("a");i.href=a,i.download=`${e.replace(/[^a-z0-9]/gi,"_").toLowerCase()}.json`,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(a),this.say(`Exported to ${i.download}.`)}importPattern(t){const e=t.target.files[0];if(!e)return;const n=new FileReader;n.onload=r=>{try{const a=JSON.parse(r.target.result),i=we.fromJSON(a);this.currentPattern=i,document.getElementById("patternName").value=i.name,this.render(),this.say(`Opened “${i.name}”, ${i.fingerings.size} fingers.`),t.target.value=""}catch(a){this.say(`That file couldn’t be read as a fingering (${a.message}).`),console.error("Import error:",a)}},n.readAsText(e)}updatePatternList(){this.refreshSharedFrame()}async initMIDI(){try{await q.init(),this.updateMIDIDeviceList(),this.updateMIDIStatus()}catch(t){this.updateMIDIStatus(t.message)}}updateMIDIDeviceList(){this.refreshSharedFrame()}updateMIDIStatus(){this.refreshSharedFrame()}sendHighlightedNotes(){const t=this.getHighlightedPCs(),e=[];for(let n=0;n<39;n++){const r=this.settings.baseMidi+n,a=r%12;t.has(a)&&e.push(r)}q.selectedOutput||this.say("Choose a MIDI output at the top of the page to hear these."),q.playChord(e,100,null,20)}updatePatternMetadata(){const t=document.getElementById("key").value,e=document.getElementById("set").value;this.currentPattern.metadata.key=t,this.currentPattern.metadata.setType=e,this.currentPattern.metadata.modifiedAt=Date.now()}updateMIDIHoldIfActive(){const t=document.getElementById("midiHoldToggle");t&&t.checked&&q.getStatus().isHolding&&(q.releaseAllNotes(),this.sendHighlightedNotes())}analyzeErgonomics(){const t=tt.analyzePattern(this.currentPattern),e=I("ergoResult"),n=Z("div","ef-score");if(n.append(Z("strong","",String(t.score)),Z("span","",t.recommendation)),e.replaceChildren(n),t.issues.length){const r=Z("ul");r.append(...t.issues.map(a=>Z("li","",this.formatIssue(a)))),e.append(r)}this.say(`Comfort score ${t.score}. ${t.issues.length?`${t.issues.length} thing${t.issues.length===1?"":"s"} to look at.`:"Nothing awkward found."}`)}formatIssue(t){switch(t.type){case"excessive_stretch":return`A stretch too far between fingers ${t.fingers.join(" and ")} (${t.hand} hand)`;case"uncomfortable_stretch":return`An uncomfortable stretch between fingers ${t.fingers.join(" and ")} (${t.hand} hand)`;case"finger_crossing":return`Fingers that may cross: ${t.fingers.join(" and ")} (${t.hand} hand)`;default:return JSON.stringify(t)}}async startHandprintCapture(){if(this.handprintMode){this.stopHandprintSession();return}if(I("startHandprintCapture").textContent="Stop capture",!q.getStatus().isInitialized)try{await q.init(),this.updateMIDIDeviceList(),this.updateMIDIStatus();const t=q.getOutputDevices();if(t.length>0){const n=t.find(r=>r.name.toLowerCase().includes("exquis"))||t[0];q.selectOutputDevice(n.id),this.updateMIDIStatus()}}catch(t){this.say(`No MIDI here (${t.message}): press the pads on the page instead.`)}this.handprintMode=!0,this.handprintCaptureState="waiting_basenote",this.handprintCaptures=[],this.handprintSessionBaseMidi=this.settings.baseMidi,this.handprintSessionPadOffset=null,this.handprintSessionID=`session_${Date.now()}`,this.handprintSessionCount=0,this.lastHandprintNoteTime=0,ht("chromatic"),q.enterExquisDeveloperMode(),this.render(),this.tellHandprint("Press the pad at the bottom left","on Exquis or here, so the pads can be counted from it."),q.setNoteHandler((t,e)=>{if(this.handprintMode&&e>0){const n=Date.now();n-this.lastHandprintNoteTime>100&&(this.lastHandprintNoteTime=n,this.handleHandprintPadID(t))}},!0)}stopHandprintSession(){const t=this.handprintSessionCount;q.exitExquisDeveloperMode(),this.handprintMode=!1,this.handprintCaptureState=null,this.handprintCaptures=[],this.handprintSessionBaseMidi=null,this.handprintSessionID=null,this.handprintSessionCount=0,q.setNoteHandler(null),ht("intervals"),I("handprintCaptureStatus").replaceChildren(),this.say(t?`${t} handprint${t>1?"s":""} captured.`:"Capture stopped, nothing kept."),I("startHandprintCapture").textContent="Capture handprints",this.render()}tellHandprint(t,e="",...n){const r=Z("div","es-well ef-found");r.append(Z("strong","",t)),e&&r.append(Z("span","",e)),r.append(...n),I("handprintCaptureStatus").replaceChildren(r),this.say(e?`${t}: ${e}`.replace(/: on/,", on"):t)}tellFingers(){const t=this.handprintCaptures.length;this.tellHandprint(`${this.handprintCaptureHand==="left"?"Left":"Right"} hand, ${t} of 5 fingers`,t<5?`press a pad with finger ${t+1}.`:"")}handleHandprintPadID(t){if(this.handprintCaptureState==="waiting_basenote"){this.handprintSessionPadOffset=t,this.handprintCaptureState="capturing_fingers",me("handprint",`[HANDPRINT] Developer Mode calibrated: pad 0,0 has ID ${t}`),this.tellFingers(),this.render();return}if(this.handprintCaptureState!=="capturing_fingers"||this.handprintCaptures.length>=5)return;const e=t-this.handprintSessionPadOffset;if(this.handprintCaptures.some(n=>n.padIndex===e)){console.log("Ignoring duplicate pad:",e);return}try{const{row:n,col:r}=hs(e),a=this.handprintSessionBaseMidi+e;this.handprintCaptures.push({row:n,col:r,padIndex:e,midiNote:a,finger:this.handprintCaptures.length+1,timestamp:Date.now()}),this.tellFingers(),this.render(),this.handprintCaptures.length===5&&this.finishHandprintCapture()}catch(n){console.error("Invalid pad index:",e,"from pad ID:",t,n)}}handleHandprintClick(t,e){const n=Pe(t,e);if(this.handprintCaptureState==="waiting_basenote"){this.handprintSessionPadOffset=0,this.handprintCaptureState="capturing_fingers",this.tellFingers();return}if(this.handprintCaptureState!=="capturing_fingers"||this.handprintCaptures.length>=5)return;if(this.handprintCaptures.some(a=>a.padIndex===n)){console.log("Ignoring duplicate pad click:",n);return}const r=this.handprintSessionBaseMidi+n;this.handprintCaptures.push({row:t,col:e,padIndex:n,midiNote:r,finger:this.handprintCaptures.length+1,timestamp:Date.now()}),this.tellFingers(),this.render(),this.handprintCaptures.length===5&&this.finishHandprintCapture()}finishHandprintCapture(){this.handprintCaptureState="rating";let t=100;const e=Z("div"),n=Z("div","es-row");n.append(Oe("Save the handprint",()=>this.saveHandprint(t),"es-btn es-small es-primary"),Oe("Discard",()=>this.discardHandprint())),this.tellHandprint("Five fingers down","how comfortable was it?",e,n),Zt(e,{label:"Comfort",min:0,max:100,step:5,value:t,curve:"int",ends:["awkward","easy"],format:r=>`${Math.round(r)}%`,onChange:r=>{t=Math.round(r)}}),this.render()}saveHandprint(t){const e={};for(let o=0;o<5;o++)for(let l=o+1;l<5;l++){const p=this.handprintCaptures[o],f=this.handprintCaptures[l],d=Math.sqrt(Math.pow(f.row-p.row,2)+Math.pow(f.col-p.col,2)),h=`${o+1}-${l+1}`;e[h]=d}const r=q.getStatus().deviceName||"Unknown",i={id:`${this.handprintCaptureHand}_${Date.now()}`,sessionID:this.handprintSessionID,hand:this.handprintCaptureHand,orientation:this.settings.orientation,baseMidi:this.handprintSessionBaseMidi,midiDevice:r,comfortRating:t,positions:this.handprintCaptures,measurements:e,capturedAt:Date.now()};this.savedHandprints.push(i),this.settings.handprints=this.savedHandprints,xe(this.settings),this.handprintSessionCount++,this.updateHandprintList(),this.handprintCaptures=[],this.handprintCaptureState="capturing_fingers",this.tellHandprint(`Handprint ${this.handprintSessionCount} saved`,"press five more pads for another, or stop the capture."),this.render()}discardHandprint(){this.handprintCaptures=[],this.handprintCaptureState="capturing_fingers",this.tellHandprint("Discarded","press five pads again, from finger 1."),this.render()}updateHandprintList(){I("exportHandprints").hidden=!this.savedHandprints.length,this.refreshSharedFrame()}download(t,e){const n=URL.createObjectURL(new Blob([JSON.stringify(e,null,2)],{type:"application/json"})),r=Z("a");r.href=n,r.download=`${t}_${new Date().toISOString().slice(0,19).replace(/:/g,"")}.json`,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n),this.say(`Exported to ${r.download}.`)}exportHandprints(){this.download("handprints",{exportedAt:new Date().toISOString(),handprints:this.savedHandprints})}exportChordFingerings(){this.download("chord_fingerings",{exportedAt:new Date().toISOString(),chordFingerings:this.savedChordFingerings})}findChordFingeringSuggestions(){const t=[...I("chordNotes").querySelectorAll('[aria-pressed="true"]')].map(r=>Number(r.dataset.pc)),e=r=>{I("chordSuggestionsStatus").textContent=r,this.say(r),I("suggestionsList").replaceChildren()};if(t.length<3||t.length>5){e("Choose three to five notes.");return}if(!this.savedHandprints.length){e("Capture some handprints first.");return}const n=wr(t,this.savedHandprints,this.settings.baseMidi);if(!n.length){e("None of your handprints play this chord. More of them would help.");return}this.displayChordSuggestions(Lr(n))}displayChordSuggestions(t){const e=`${t.length} fingering${t.length>1?"s":""} found. Press one to see it on the pads.`;I("chordSuggestionsStatus").textContent=e,this.say(e);const n=t.slice(0,5).map(r=>{const a=Oe("",()=>{for(const o of n)o.removeAttribute("aria-current");a.setAttribute("aria-current","true"),this.showSuggestionOnGrid(r)},"es-list-row"),i=[...r.positions].sort((o,l)=>o.finger-l.finger).map(o=>o.finger).join(" ");return a.append(Z("span","es-num",rt(r.positions.map(o=>o.pitchClass))),Z("span","es-note",`${r.hand} hand, fingers ${i}`),Z("span","es-num",`${r.score}`)),a.title=`Score ${r.score}: comfort ${r.comfortScore}, geometry ${r.geometricScore}, ergonomics ${r.ergonomicScore}`,a});I("suggestionsList").replaceChildren(...n)}showSuggestionOnGrid(t){const e=new we("chord_suggestion");t.positions.forEach(n=>{e.setFingering(n.row,n.col,t.hand,n.finger)}),this.currentPattern=e,this.litInstead=new Set(t.positions.map(n=>n.pitchClass)),this.render()}generateChordSuggestion(){const t=this.getHighlightedPCs();if(t.size===0){this.say("Nothing is lit yet: pick a scale or a set first.");return}const e=Array.from(t);if(this.savedHandprints.length===0){this.say("Capture some handprints first: suggestions come from them.");return}const n=document.getElementById("suggestionHand").value,r=zr(e,this.savedHandprints,this.settings.baseMidi,n,10);if(r.length===0){this.say("No fingering found for these notes. Try another lowest pad, or capture more handprints.");return}this.currentSuggestions=r,this.currentSuggestionIndex=0,this.displayCurrentSuggestion()}displayCurrentSuggestion(){if(this.currentSuggestions.length===0)return;const t=this.currentSuggestions[this.currentSuggestionIndex],e=new we("synthesized_suggestion");t.positions.forEach(a=>{e.setFingering(a.row,a.col,t.hand,a.finger)}),this.currentPattern=e,this.litInstead=new Set(t.targetPitchClasses),this.render();const n=`Suggestion ${this.currentSuggestionIndex+1} of ${this.currentSuggestions.length}, score ${Math.round(t.score)}`,r=Z("ol");for(const a of[...t.positions].sort((i,o)=>i.finger-o.finger)){const i=Z("li"),o=Oe("Change",()=>this.showFingerSelector(a.row,a.col,a.finger));o.setAttribute("aria-label",`Change finger ${a.finger}, row ${a.row+1}, pad ${a.col+1}`),i.append(Z("span","",`Finger ${a.finger}: row ${a.row+1}, pad ${a.col+1}`),o),r.append(i)}I("suggestionDisplay").replaceChildren(Z("strong","es-num",rt(t.targetPitchClasses)),Z("span","es-note",`${n}, ${t.hand} hand`),r),I("currentSuggestion").hidden=!1,this.say(`${n}.`)}showNextSuggestion(){this.currentSuggestions.length!==0&&(this.currentSuggestionIndex=(this.currentSuggestionIndex+1)%this.currentSuggestions.length,this.displayCurrentSuggestion())}saveSuggestionAsPattern(){if(this.currentSuggestions.length===0)return;const t=this.currentSuggestions[this.currentSuggestionIndex],e=document.getElementById("key").value,n=document.getElementById("set").value,r=document.querySelector(`#set option[value="${n}"]`).textContent,a=`${e} ${r}`,i=new we(a);t.positions.forEach(l=>{i.setFingering(l.row,l.col,t.hand,l.finger)}),i.metadata={key:e,setType:n,baseMidi:this.settings.baseMidi,createdAt:Date.now(),modifiedAt:Date.now(),comfortRating:this.currentSuggestionRating,synthesized:!0,hand:t.hand};const o={...i.toJSON(),...i.metadata};nt(a,o),this.updatePatternList(),this.say(`Saved “${a}” to the library, comfort ${this.currentSuggestionRating} of 5.`)}showFingerSelector(t,e,n){const r=this.currentSuggestions[this.currentSuggestionIndex],a=new Set(r.positions.map(l=>l.finger));a.delete(n);const i=Z("dialog","es-dialog");i.append(Z("h2","",`Row ${t+1}, pad ${e+1}: which finger?`));const o=Z("div","es-row");for(let l=1;l<=5;l++){const p=Oe(String(l),()=>{i.close(),this.changeSuggestionFinger(t,e,l)},"es-btn es-big");p.setAttribute("aria-pressed",String(l===n)),p.disabled=a.has(l),p.disabled&&(p.title="On another pad already"),o.append(p)}i.append(o,Oe("Cancel",()=>i.close())),i.addEventListener("close",()=>i.remove()),i.addEventListener("click",l=>{l.target===i&&i.close()}),document.body.append(i),i.showModal()}changeSuggestionFinger(t,e,n){if(this.currentSuggestions.length===0)return;const r=this.currentSuggestions[this.currentSuggestionIndex],a=r.positions.findIndex(o=>o.row===t&&o.col===e);if(a===-1)return;if(r.positions.some((o,l)=>l!==a&&o.finger===n)){this.say(`Finger ${n} is on another pad already.`);return}r.positions[a].finger=n,this.displayCurrentSuggestion()}async startChordCapture(){const t=parseInt(document.getElementById("chordRoot").value),e=document.getElementById("chordQuality").value,n=Br(t,e),r=st(t,e);if(this.chordCaptureRoot=t,this.chordCaptureQuality=e,this.chordCapturePitchClasses=n,this.chordCaptureSequence=[],!q.getStatus().isInitialized)try{await q.init(),this.updateMIDIDeviceList(),this.updateMIDIStatus();const i=q.getOutputDevices();if(i.length>0){const l=i.find(p=>p.name.toLowerCase().includes("exquis"))||i[0];q.selectOutputDevice(l.id),this.updateMIDIStatus(),console.log("[ChordCapture] Auto-selected MIDI device:",l.name)}}catch(i){this.say(`A capture needs Exquis over MIDI, and MIDI didn’t open: ${i.message}.`);return}if(!q.selectedOutput){this.say("Choose Exquis as the MIDI output, at the top of the page, first.");return}const a=q.getDevMode();console.log("[ChordCapture] Dev mode instance:",a),this.chordCaptureActive=!0;try{await a.enter(1),console.log("[ChordCapture] Entered dev mode"),a.highlightChord(n,t,0,0),console.log("[ChordCapture] Highlighted chord:",r,"PCs:",n),a.on("padPress",(i,o)=>{console.log("[ChordCapture] Pad press event:",i,o),this.handleChordCapturePadPress(i,o)}),q.setNoteHandler(()=>{},!0),console.log("[ChordCapture] Enabled MIDI input handler for dev mode"),this.tellCapture(`Capturing ${r}.`),I("chordCaptureActive").hidden=!1,this.updateCaptureProgress()}catch(i){this.chordCaptureActive=!1,this.say(`Exquis didn’t answer: ${i.message}.`),console.error("Dev mode error:",i)}}handleChordCapturePadPress(t,e){if(console.log("[ChordCapture] handleChordCapturePadPress called:",{padId:t,velocity:e,active:this.chordCaptureActive}),!this.chordCaptureActive){console.log("[ChordCapture] Ignoring pad press - capture not active");return}const n=this.chordCaptureSequence.length+1;if(n>5){console.log("[ChordCapture] Ignoring pad press - already have 5 fingers");return}this.chordCaptureSequence.push({padId:t,finger:n,timestamp:Date.now(),velocity:e}),console.log("[ChordCapture] Recorded pad press - finger",n,"at pad",t),this.updateCaptureProgress(),this.chordCaptureSequence.length>=5&&(console.log("[ChordCapture] Captured all 5 fingers, stopping..."),setTimeout(()=>{this.stopChordCapture()},300))}tellCapture(t){I("chordCaptureStatus").textContent=t,this.say(t)}updateCaptureProgress(){const t=document.getElementById("captureProgress"),e=this.chordCaptureSequence.length,n=this.chordCaptureSequence.map(r=>`finger ${r.finger} on pad ${r.padId}`).join(", ");t.textContent=e?`${e} of 5 fingers: ${n}`:"Press the first pad, with finger 1."}async stopChordCapture(){if(!this.chordCaptureActive)return;await q.getDevMode().exit(),q.setNoteHandler(null,!1),this.chordCaptureActive=!1,this.chordCaptureSequence.length>=3?this.showChordCaptureRating():(this.tellCapture("Capture stopped. A fingering needs three fingers or more."),I("chordCaptureActive").hidden=!0,this.chordCaptureSequence=[])}showChordCaptureRating(){I("chordCaptureActive").hidden=!0;const t=Z("ul");t.append(...this.chordCaptureSequence.map(n=>{const r=this.chordCapturePitchClasses.includes(n.padId%12);return Z("li","",`Finger ${n.finger}: pad ${n.padId}${r?"":", outside the chord, skipped"}`)}));const e=st(this.chordCaptureRoot,this.chordCaptureQuality);I("capturedFingeringDisplay").replaceChildren(Z("strong","",`${e}, ${this.chordCaptureHand} hand`),t),I("chordCaptureRate").hidden=!1,this.tellCapture("Captured. How comfortable was it?")}saveChordFingering(){const t=parseInt(document.getElementById("captureComfort").value),e=this.chordCaptureSequence.map(a=>({padId:a.padId,finger:a.finger,timestamp:a.timestamp})),n={id:`chord_${Date.now()}`,chordRoot:this.chordCaptureRoot,chordQuality:this.chordCaptureQuality,pitchClasses:this.chordCapturePitchClasses,hand:this.chordCaptureHand,positions:e,comfortRating:t,capturedAt:Date.now()};this.savedChordFingerings.push(n),this.settings.chordFingerings=this.savedChordFingerings,xe(this.settings);const r=st(this.chordCaptureRoot,this.chordCaptureQuality);this.tellCapture(`Saved ${r} to the library, comfort ${t} of 5.`),I("chordCaptureRate").hidden=!0,this.chordCaptureSequence=[],this.updateChordFingeringList()}discardChordFingering(){I("chordCaptureRate").hidden=!0,I("chordCaptureStatus").textContent="",this.chordCaptureSequence=[]}updateChordFingeringList(){I("exportChordFingerings").hidden=!this.savedChordFingerings.length,this.refreshSharedFrame()}}document.addEventListener("DOMContentLoaded",()=>{window.app=new Gr});
