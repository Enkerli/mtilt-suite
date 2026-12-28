(function(){const u=document.createElement("link").relList;if(u&&u.supports&&u.supports("modulepreload"))return;for(const v of document.querySelectorAll('link[rel="modulepreload"]'))c(v);new MutationObserver(v=>{for(const N of v)if(N.type==="childList")for(const y of N.addedNodes)y.tagName==="LINK"&&y.rel==="modulepreload"&&c(y)}).observe(document,{childList:!0,subtree:!0});function o(v){const N={};return v.integrity&&(N.integrity=v.integrity),v.referrerPolicy&&(N.referrerPolicy=v.referrerPolicy),v.crossOrigin==="use-credentials"?N.credentials="include":v.crossOrigin==="anonymous"?N.credentials="omit":N.credentials="same-origin",N}function c(v){if(v.ep)return;v.ep=!0;const N=o(v);fetch(v.href,N)}})();function Eu(l){return l&&l.__esModule&&Object.prototype.hasOwnProperty.call(l,"default")?l.default:l}var Za={exports:{}},Br={},Ya={exports:{}},le={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var nu;function Hp(){if(nu)return le;nu=1;var l=Symbol.for("react.element"),u=Symbol.for("react.portal"),o=Symbol.for("react.fragment"),c=Symbol.for("react.strict_mode"),v=Symbol.for("react.profiler"),N=Symbol.for("react.provider"),y=Symbol.for("react.context"),R=Symbol.for("react.forward_ref"),z=Symbol.for("react.suspense"),O=Symbol.for("react.memo"),_=Symbol.for("react.lazy"),$=Symbol.iterator;function w(h){return h===null||typeof h!="object"?null:(h=$&&h[$]||h["@@iterator"],typeof h=="function"?h:null)}var U={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},P=Object.assign,A={};function D(h,S,g){this.props=h,this.context=S,this.refs=A,this.updater=g||U}D.prototype.isReactComponent={},D.prototype.setState=function(h,S){if(typeof h!="object"&&typeof h!="function"&&h!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,h,S,"setState")},D.prototype.forceUpdate=function(h){this.updater.enqueueForceUpdate(this,h,"forceUpdate")};function B(){}B.prototype=D.prototype;function V(h,S,g){this.props=h,this.context=S,this.refs=A,this.updater=g||U}var ue=V.prototype=new B;ue.constructor=V,P(ue,D.prototype),ue.isPureReactComponent=!0;var H=Array.isArray,ie=Object.prototype.hasOwnProperty,re={current:null},se={key:!0,ref:!0,__self:!0,__source:!0};function ye(h,S,g){var E,F={},G=null,te=null;if(S!=null)for(E in S.ref!==void 0&&(te=S.ref),S.key!==void 0&&(G=""+S.key),S)ie.call(S,E)&&!se.hasOwnProperty(E)&&(F[E]=S[E]);var Q=arguments.length-2;if(Q===1)F.children=g;else if(1<Q){for(var ae=Array(Q),xe=0;xe<Q;xe++)ae[xe]=arguments[xe+2];F.children=ae}if(h&&h.defaultProps)for(E in Q=h.defaultProps,Q)F[E]===void 0&&(F[E]=Q[E]);return{$$typeof:l,type:h,key:G,ref:te,props:F,_owner:re.current}}function Se(h,S){return{$$typeof:l,type:h.type,key:S,ref:h.ref,props:h.props,_owner:h._owner}}function ce(h){return typeof h=="object"&&h!==null&&h.$$typeof===l}function Oe(h){var S={"=":"=0",":":"=2"};return"$"+h.replace(/[=:]/g,function(g){return S[g]})}var we=/\/+/g;function be(h,S){return typeof h=="object"&&h!==null&&h.key!=null?Oe(""+h.key):S.toString(36)}function de(h,S,g,E,F){var G=typeof h;(G==="undefined"||G==="boolean")&&(h=null);var te=!1;if(h===null)te=!0;else switch(G){case"string":case"number":te=!0;break;case"object":switch(h.$$typeof){case l:case u:te=!0}}if(te)return te=h,F=F(te),h=E===""?"."+be(te,0):E,H(F)?(g="",h!=null&&(g=h.replace(we,"$&/")+"/"),de(F,S,g,"",function(xe){return xe})):F!=null&&(ce(F)&&(F=Se(F,g+(!F.key||te&&te.key===F.key?"":(""+F.key).replace(we,"$&/")+"/")+h)),S.push(F)),1;if(te=0,E=E===""?".":E+":",H(h))for(var Q=0;Q<h.length;Q++){G=h[Q];var ae=E+be(G,Q);te+=de(G,S,g,ae,F)}else if(ae=w(h),typeof ae=="function")for(h=ae.call(h),Q=0;!(G=h.next()).done;)G=G.value,ae=E+be(G,Q++),te+=de(G,S,g,ae,F);else if(G==="object")throw S=String(h),Error("Objects are not valid as a React child (found: "+(S==="[object Object]"?"object with keys {"+Object.keys(h).join(", ")+"}":S)+"). If you meant to render a collection of children, use an array instead.");return te}function Be(h,S,g){if(h==null)return h;var E=[],F=0;return de(h,E,"","",function(G){return S.call(g,G,F++)}),E}function Te(h){if(h._status===-1){var S=h._result;S=S(),S.then(function(g){(h._status===0||h._status===-1)&&(h._status=1,h._result=g)},function(g){(h._status===0||h._status===-1)&&(h._status=2,h._result=g)}),h._status===-1&&(h._status=0,h._result=S)}if(h._status===1)return h._result.default;throw h._result}var fe={current:null},p={transition:null},L={ReactCurrentDispatcher:fe,ReactCurrentBatchConfig:p,ReactCurrentOwner:re};function C(){throw Error("act(...) is not supported in production builds of React.")}return le.Children={map:Be,forEach:function(h,S,g){Be(h,function(){S.apply(this,arguments)},g)},count:function(h){var S=0;return Be(h,function(){S++}),S},toArray:function(h){return Be(h,function(S){return S})||[]},only:function(h){if(!ce(h))throw Error("React.Children.only expected to receive a single React element child.");return h}},le.Component=D,le.Fragment=o,le.Profiler=v,le.PureComponent=V,le.StrictMode=c,le.Suspense=z,le.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=L,le.act=C,le.cloneElement=function(h,S,g){if(h==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+h+".");var E=P({},h.props),F=h.key,G=h.ref,te=h._owner;if(S!=null){if(S.ref!==void 0&&(G=S.ref,te=re.current),S.key!==void 0&&(F=""+S.key),h.type&&h.type.defaultProps)var Q=h.type.defaultProps;for(ae in S)ie.call(S,ae)&&!se.hasOwnProperty(ae)&&(E[ae]=S[ae]===void 0&&Q!==void 0?Q[ae]:S[ae])}var ae=arguments.length-2;if(ae===1)E.children=g;else if(1<ae){Q=Array(ae);for(var xe=0;xe<ae;xe++)Q[xe]=arguments[xe+2];E.children=Q}return{$$typeof:l,type:h.type,key:F,ref:G,props:E,_owner:te}},le.createContext=function(h){return h={$$typeof:y,_currentValue:h,_currentValue2:h,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},h.Provider={$$typeof:N,_context:h},h.Consumer=h},le.createElement=ye,le.createFactory=function(h){var S=ye.bind(null,h);return S.type=h,S},le.createRef=function(){return{current:null}},le.forwardRef=function(h){return{$$typeof:R,render:h}},le.isValidElement=ce,le.lazy=function(h){return{$$typeof:_,_payload:{_status:-1,_result:h},_init:Te}},le.memo=function(h,S){return{$$typeof:O,type:h,compare:S===void 0?null:S}},le.startTransition=function(h){var S=p.transition;p.transition={};try{h()}finally{p.transition=S}},le.unstable_act=C,le.useCallback=function(h,S){return fe.current.useCallback(h,S)},le.useContext=function(h){return fe.current.useContext(h)},le.useDebugValue=function(){},le.useDeferredValue=function(h){return fe.current.useDeferredValue(h)},le.useEffect=function(h,S){return fe.current.useEffect(h,S)},le.useId=function(){return fe.current.useId()},le.useImperativeHandle=function(h,S,g){return fe.current.useImperativeHandle(h,S,g)},le.useInsertionEffect=function(h,S){return fe.current.useInsertionEffect(h,S)},le.useLayoutEffect=function(h,S){return fe.current.useLayoutEffect(h,S)},le.useMemo=function(h,S){return fe.current.useMemo(h,S)},le.useReducer=function(h,S,g){return fe.current.useReducer(h,S,g)},le.useRef=function(h){return fe.current.useRef(h)},le.useState=function(h){return fe.current.useState(h)},le.useSyncExternalStore=function(h,S,g){return fe.current.useSyncExternalStore(h,S,g)},le.useTransition=function(){return fe.current.useTransition()},le.version="18.3.1",le}var ru;function uo(){return ru||(ru=1,Ya.exports=Hp()),Ya.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var su;function Wp(){if(su)return Br;su=1;var l=uo(),u=Symbol.for("react.element"),o=Symbol.for("react.fragment"),c=Object.prototype.hasOwnProperty,v=l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,N={key:!0,ref:!0,__self:!0,__source:!0};function y(R,z,O){var _,$={},w=null,U=null;O!==void 0&&(w=""+O),z.key!==void 0&&(w=""+z.key),z.ref!==void 0&&(U=z.ref);for(_ in z)c.call(z,_)&&!N.hasOwnProperty(_)&&($[_]=z[_]);if(R&&R.defaultProps)for(_ in z=R.defaultProps,z)$[_]===void 0&&($[_]=z[_]);return{$$typeof:u,type:R,key:w,ref:U,props:$,_owner:v.current}}return Br.Fragment=o,Br.jsx=y,Br.jsxs=y,Br}var iu;function Qp(){return iu||(iu=1,Za.exports=Wp()),Za.exports}var K=Qp(),Re=uo();const co=Eu(Re);var Js={},Xa={exports:{}},st={},Ja={exports:{}},eo={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var au;function qp(){return au||(au=1,(function(l){function u(p,L){var C=p.length;p.push(L);e:for(;0<C;){var h=C-1>>>1,S=p[h];if(0<v(S,L))p[h]=L,p[C]=S,C=h;else break e}}function o(p){return p.length===0?null:p[0]}function c(p){if(p.length===0)return null;var L=p[0],C=p.pop();if(C!==L){p[0]=C;e:for(var h=0,S=p.length,g=S>>>1;h<g;){var E=2*(h+1)-1,F=p[E],G=E+1,te=p[G];if(0>v(F,C))G<S&&0>v(te,F)?(p[h]=te,p[G]=C,h=G):(p[h]=F,p[E]=C,h=E);else if(G<S&&0>v(te,C))p[h]=te,p[G]=C,h=G;else break e}}return L}function v(p,L){var C=p.sortIndex-L.sortIndex;return C!==0?C:p.id-L.id}if(typeof performance=="object"&&typeof performance.now=="function"){var N=performance;l.unstable_now=function(){return N.now()}}else{var y=Date,R=y.now();l.unstable_now=function(){return y.now()-R}}var z=[],O=[],_=1,$=null,w=3,U=!1,P=!1,A=!1,D=typeof setTimeout=="function"?setTimeout:null,B=typeof clearTimeout=="function"?clearTimeout:null,V=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function ue(p){for(var L=o(O);L!==null;){if(L.callback===null)c(O);else if(L.startTime<=p)c(O),L.sortIndex=L.expirationTime,u(z,L);else break;L=o(O)}}function H(p){if(A=!1,ue(p),!P)if(o(z)!==null)P=!0,Te(ie);else{var L=o(O);L!==null&&fe(H,L.startTime-p)}}function ie(p,L){P=!1,A&&(A=!1,B(ye),ye=-1),U=!0;var C=w;try{for(ue(L),$=o(z);$!==null&&(!($.expirationTime>L)||p&&!Oe());){var h=$.callback;if(typeof h=="function"){$.callback=null,w=$.priorityLevel;var S=h($.expirationTime<=L);L=l.unstable_now(),typeof S=="function"?$.callback=S:$===o(z)&&c(z),ue(L)}else c(z);$=o(z)}if($!==null)var g=!0;else{var E=o(O);E!==null&&fe(H,E.startTime-L),g=!1}return g}finally{$=null,w=C,U=!1}}var re=!1,se=null,ye=-1,Se=5,ce=-1;function Oe(){return!(l.unstable_now()-ce<Se)}function we(){if(se!==null){var p=l.unstable_now();ce=p;var L=!0;try{L=se(!0,p)}finally{L?be():(re=!1,se=null)}}else re=!1}var be;if(typeof V=="function")be=function(){V(we)};else if(typeof MessageChannel<"u"){var de=new MessageChannel,Be=de.port2;de.port1.onmessage=we,be=function(){Be.postMessage(null)}}else be=function(){D(we,0)};function Te(p){se=p,re||(re=!0,be())}function fe(p,L){ye=D(function(){p(l.unstable_now())},L)}l.unstable_IdlePriority=5,l.unstable_ImmediatePriority=1,l.unstable_LowPriority=4,l.unstable_NormalPriority=3,l.unstable_Profiling=null,l.unstable_UserBlockingPriority=2,l.unstable_cancelCallback=function(p){p.callback=null},l.unstable_continueExecution=function(){P||U||(P=!0,Te(ie))},l.unstable_forceFrameRate=function(p){0>p||125<p?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Se=0<p?Math.floor(1e3/p):5},l.unstable_getCurrentPriorityLevel=function(){return w},l.unstable_getFirstCallbackNode=function(){return o(z)},l.unstable_next=function(p){switch(w){case 1:case 2:case 3:var L=3;break;default:L=w}var C=w;w=L;try{return p()}finally{w=C}},l.unstable_pauseExecution=function(){},l.unstable_requestPaint=function(){},l.unstable_runWithPriority=function(p,L){switch(p){case 1:case 2:case 3:case 4:case 5:break;default:p=3}var C=w;w=p;try{return L()}finally{w=C}},l.unstable_scheduleCallback=function(p,L,C){var h=l.unstable_now();switch(typeof C=="object"&&C!==null?(C=C.delay,C=typeof C=="number"&&0<C?h+C:h):C=h,p){case 1:var S=-1;break;case 2:S=250;break;case 5:S=1073741823;break;case 4:S=1e4;break;default:S=5e3}return S=C+S,p={id:_++,callback:L,priorityLevel:p,startTime:C,expirationTime:S,sortIndex:-1},C>h?(p.sortIndex=C,u(O,p),o(z)===null&&p===o(O)&&(A?(B(ye),ye=-1):A=!0,fe(H,C-h))):(p.sortIndex=S,u(z,p),P||U||(P=!0,Te(ie))),p},l.unstable_shouldYield=Oe,l.unstable_wrapCallback=function(p){var L=w;return function(){var C=w;w=L;try{return p.apply(this,arguments)}finally{w=C}}}})(eo)),eo}var ou;function Gp(){return ou||(ou=1,Ja.exports=qp()),Ja.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var lu;function Kp(){if(lu)return st;lu=1;var l=uo(),u=Gp();function o(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var c=new Set,v={};function N(e,t){y(e,t),y(e+"Capture",t)}function y(e,t){for(v[e]=t,e=0;e<t.length;e++)c.add(t[e])}var R=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),z=Object.prototype.hasOwnProperty,O=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,_={},$={};function w(e){return z.call($,e)?!0:z.call(_,e)?!1:O.test(e)?$[e]=!0:(_[e]=!0,!1)}function U(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function P(e,t,n,r){if(t===null||typeof t>"u"||U(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function A(e,t,n,r,s,i,a){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=s,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=i,this.removeEmptyString=a}var D={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){D[e]=new A(e,0,!1,e,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];D[t]=new A(t,1,!1,e[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(e){D[e]=new A(e,2,!1,e.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){D[e]=new A(e,2,!1,e,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){D[e]=new A(e,3,!1,e.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(e){D[e]=new A(e,3,!0,e,null,!1,!1)}),["capture","download"].forEach(function(e){D[e]=new A(e,4,!1,e,null,!1,!1)}),["cols","rows","size","span"].forEach(function(e){D[e]=new A(e,6,!1,e,null,!1,!1)}),["rowSpan","start"].forEach(function(e){D[e]=new A(e,5,!1,e.toLowerCase(),null,!1,!1)});var B=/[\-:]([a-z])/g;function V(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(B,V);D[t]=new A(t,1,!1,e,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(B,V);D[t]=new A(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(B,V);D[t]=new A(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(e){D[e]=new A(e,1,!1,e.toLowerCase(),null,!1,!1)}),D.xlinkHref=new A("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(e){D[e]=new A(e,1,!1,e.toLowerCase(),null,!0,!0)});function ue(e,t,n,r){var s=D.hasOwnProperty(t)?D[t]:null;(s!==null?s.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(P(t,n,s,r)&&(n=null),r||s===null?w(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):s.mustUseProperty?e[s.propertyName]=n===null?s.type===3?!1:"":n:(t=s.attributeName,r=s.attributeNamespace,n===null?e.removeAttribute(t):(s=s.type,n=s===3||s===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var H=l.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,ie=Symbol.for("react.element"),re=Symbol.for("react.portal"),se=Symbol.for("react.fragment"),ye=Symbol.for("react.strict_mode"),Se=Symbol.for("react.profiler"),ce=Symbol.for("react.provider"),Oe=Symbol.for("react.context"),we=Symbol.for("react.forward_ref"),be=Symbol.for("react.suspense"),de=Symbol.for("react.suspense_list"),Be=Symbol.for("react.memo"),Te=Symbol.for("react.lazy"),fe=Symbol.for("react.offscreen"),p=Symbol.iterator;function L(e){return e===null||typeof e!="object"?null:(e=p&&e[p]||e["@@iterator"],typeof e=="function"?e:null)}var C=Object.assign,h;function S(e){if(h===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);h=t&&t[1]||""}return`
`+h+e}var g=!1;function E(e,t){if(!e||g)return"";g=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(k){var r=k}Reflect.construct(e,[],t)}else{try{t.call()}catch(k){r=k}e.call(t.prototype)}else{try{throw Error()}catch(k){r=k}e()}}catch(k){if(k&&r&&typeof k.stack=="string"){for(var s=k.stack.split(`
`),i=r.stack.split(`
`),a=s.length-1,d=i.length-1;1<=a&&0<=d&&s[a]!==i[d];)d--;for(;1<=a&&0<=d;a--,d--)if(s[a]!==i[d]){if(a!==1||d!==1)do if(a--,d--,0>d||s[a]!==i[d]){var f=`
`+s[a].replace(" at new "," at ");return e.displayName&&f.includes("<anonymous>")&&(f=f.replace("<anonymous>",e.displayName)),f}while(1<=a&&0<=d);break}}}finally{g=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?S(e):""}function F(e){switch(e.tag){case 5:return S(e.type);case 16:return S("Lazy");case 13:return S("Suspense");case 19:return S("SuspenseList");case 0:case 2:case 15:return e=E(e.type,!1),e;case 11:return e=E(e.type.render,!1),e;case 1:return e=E(e.type,!0),e;default:return""}}function G(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case se:return"Fragment";case re:return"Portal";case Se:return"Profiler";case ye:return"StrictMode";case be:return"Suspense";case de:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Oe:return(e.displayName||"Context")+".Consumer";case ce:return(e._context.displayName||"Context")+".Provider";case we:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Be:return t=e.displayName||null,t!==null?t:G(e.type)||"Memo";case Te:t=e._payload,e=e._init;try{return G(e(t))}catch{}}return null}function te(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return G(t);case 8:return t===ye?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function Q(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ae(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function xe(e){var t=ae(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var s=n.get,i=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return s.call(this)},set:function(a){r=""+a,i.call(this,a)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(a){r=""+a},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function je(e){e._valueTracker||(e._valueTracker=xe(e))}function St(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=ae(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function Et(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function Ut(e,t){var n=t.checked;return C({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function er(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=Q(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function tr(e,t){t=t.checked,t!=null&&ue(e,"checked",t,!1)}function Cn(e,t){tr(e,t);var n=Q(t.value),r=t.type;if(n!=null)r==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+n):e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?gt(e,t.type,n):t.hasOwnProperty("defaultValue")&&gt(e,t.type,Q(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Ne(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function gt(e,t,n){(t!=="number"||Et(e.ownerDocument)!==e)&&(n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n))}var Lt=Array.isArray;function it(e,t,n,r){if(e=e.options,t){t={};for(var s=0;s<n.length;s++)t["$"+n[s]]=!0;for(n=0;n<e.length;n++)s=t.hasOwnProperty("$"+e[n].value),e[n].selected!==s&&(e[n].selected=s),s&&r&&(e[n].defaultSelected=!0)}else{for(n=""+Q(n),t=null,s=0;s<e.length;s++){if(e[s].value===n){e[s].selected=!0,r&&(e[s].defaultSelected=!0);return}t!==null||e[s].disabled||(t=e[s])}t!==null&&(t.selected=!0)}}function Ct(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(o(91));return C({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function nr(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(o(92));if(Lt(n)){if(1<n.length)throw Error(o(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:Q(n)}}function Tt(e,t){var n=Q(t.value),r=Q(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function Vt(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function he(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function fn(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?he(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var Ht,ge=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,s){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,s)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(Ht=Ht||document.createElement("div"),Ht.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=Ht.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function rr(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var sr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Gu=["Webkit","ms","Moz","O"];Object.keys(sr).forEach(function(e){Gu.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),sr[t]=sr[e]})});function vo(e,t,n){return t==null||typeof t=="boolean"||t===""?"":n||typeof t!="number"||t===0||sr.hasOwnProperty(e)&&sr[e]?(""+t).trim():t+"px"}function yo(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,s=vo(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,s):e[n]=s}}var Ku=C({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function li(e,t){if(t){if(Ku[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(o(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(o(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(o(61))}if(t.style!=null&&typeof t.style!="object")throw Error(o(62))}}function di(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var ui=null;function ci(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var pi=null,Rn=null,zn=null;function bo(e){if(e=Lr(e)){if(typeof pi!="function")throw Error(o(280));var t=e.stateNode;t&&(t=hs(t),pi(e.stateNode,e.type,t))}}function xo(e){Rn?zn?zn.push(e):zn=[e]:Rn=e}function wo(){if(Rn){var e=Rn,t=zn;if(zn=Rn=null,bo(e),t)for(e=0;e<t.length;e++)bo(t[e])}}function ko(e,t){return e(t)}function No(){}var fi=!1;function So(e,t,n){if(fi)return e(t,n);fi=!0;try{return ko(e,t,n)}finally{fi=!1,(Rn!==null||zn!==null)&&(No(),wo())}}function ir(e,t){var n=e.stateNode;if(n===null)return null;var r=hs(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(o(231,t,typeof n));return n}var hi=!1;if(R)try{var ar={};Object.defineProperty(ar,"passive",{get:function(){hi=!0}}),window.addEventListener("test",ar,ar),window.removeEventListener("test",ar,ar)}catch{hi=!1}function Zu(e,t,n,r,s,i,a,d,f){var k=Array.prototype.slice.call(arguments,3);try{t.apply(n,k)}catch(M){this.onError(M)}}var or=!1,Qr=null,qr=!1,mi=null,Yu={onError:function(e){or=!0,Qr=e}};function Xu(e,t,n,r,s,i,a,d,f){or=!1,Qr=null,Zu.apply(Yu,arguments)}function Ju(e,t,n,r,s,i,a,d,f){if(Xu.apply(this,arguments),or){if(or){var k=Qr;or=!1,Qr=null}else throw Error(o(198));qr||(qr=!0,mi=k)}}function hn(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function Eo(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function Lo(e){if(hn(e)!==e)throw Error(o(188))}function ec(e){var t=e.alternate;if(!t){if(t=hn(e),t===null)throw Error(o(188));return t!==e?null:e}for(var n=e,r=t;;){var s=n.return;if(s===null)break;var i=s.alternate;if(i===null){if(r=s.return,r!==null){n=r;continue}break}if(s.child===i.child){for(i=s.child;i;){if(i===n)return Lo(s),e;if(i===r)return Lo(s),t;i=i.sibling}throw Error(o(188))}if(n.return!==r.return)n=s,r=i;else{for(var a=!1,d=s.child;d;){if(d===n){a=!0,n=s,r=i;break}if(d===r){a=!0,r=s,n=i;break}d=d.sibling}if(!a){for(d=i.child;d;){if(d===n){a=!0,n=i,r=s;break}if(d===r){a=!0,r=i,n=s;break}d=d.sibling}if(!a)throw Error(o(189))}}if(n.alternate!==r)throw Error(o(190))}if(n.tag!==3)throw Error(o(188));return n.stateNode.current===n?e:t}function Co(e){return e=ec(e),e!==null?Ro(e):null}function Ro(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=Ro(e);if(t!==null)return t;e=e.sibling}return null}var zo=u.unstable_scheduleCallback,jo=u.unstable_cancelCallback,tc=u.unstable_shouldYield,nc=u.unstable_requestPaint,Ae=u.unstable_now,rc=u.unstable_getCurrentPriorityLevel,gi=u.unstable_ImmediatePriority,Mo=u.unstable_UserBlockingPriority,Gr=u.unstable_NormalPriority,sc=u.unstable_LowPriority,_o=u.unstable_IdlePriority,Kr=null,Rt=null;function ic(e){if(Rt&&typeof Rt.onCommitFiberRoot=="function")try{Rt.onCommitFiberRoot(Kr,e,void 0,(e.current.flags&128)===128)}catch{}}var vt=Math.clz32?Math.clz32:lc,ac=Math.log,oc=Math.LN2;function lc(e){return e>>>=0,e===0?32:31-(ac(e)/oc|0)|0}var Zr=64,Yr=4194304;function lr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Xr(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,s=e.suspendedLanes,i=e.pingedLanes,a=n&268435455;if(a!==0){var d=a&~s;d!==0?r=lr(d):(i&=a,i!==0&&(r=lr(i)))}else a=n&~s,a!==0?r=lr(a):i!==0&&(r=lr(i));if(r===0)return 0;if(t!==0&&t!==r&&(t&s)===0&&(s=r&-r,i=t&-t,s>=i||s===16&&(i&4194240)!==0))return t;if((r&4)!==0&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-vt(t),s=1<<n,r|=e[n],t&=~s;return r}function dc(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function uc(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,s=e.expirationTimes,i=e.pendingLanes;0<i;){var a=31-vt(i),d=1<<a,f=s[a];f===-1?((d&n)===0||(d&r)!==0)&&(s[a]=dc(d,t)):f<=t&&(e.expiredLanes|=d),i&=~d}}function vi(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function To(){var e=Zr;return Zr<<=1,(Zr&4194240)===0&&(Zr=64),e}function yi(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function dr(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-vt(t),e[t]=n}function cc(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var s=31-vt(n),i=1<<s;t[s]=0,r[s]=-1,e[s]=-1,n&=~i}}function bi(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-vt(n),s=1<<r;s&t|e[r]&t&&(e[r]|=t),n&=~s}}var ke=0;function Po(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var Ao,xi,Io,Oo,Do,wi=!1,Jr=[],Wt=null,Qt=null,qt=null,ur=new Map,cr=new Map,Gt=[],pc="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function $o(e,t){switch(e){case"focusin":case"focusout":Wt=null;break;case"dragenter":case"dragleave":Qt=null;break;case"mouseover":case"mouseout":qt=null;break;case"pointerover":case"pointerout":ur.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":cr.delete(t.pointerId)}}function pr(e,t,n,r,s,i){return e===null||e.nativeEvent!==i?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:i,targetContainers:[s]},t!==null&&(t=Lr(t),t!==null&&xi(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,s!==null&&t.indexOf(s)===-1&&t.push(s),e)}function fc(e,t,n,r,s){switch(t){case"focusin":return Wt=pr(Wt,e,t,n,r,s),!0;case"dragenter":return Qt=pr(Qt,e,t,n,r,s),!0;case"mouseover":return qt=pr(qt,e,t,n,r,s),!0;case"pointerover":var i=s.pointerId;return ur.set(i,pr(ur.get(i)||null,e,t,n,r,s)),!0;case"gotpointercapture":return i=s.pointerId,cr.set(i,pr(cr.get(i)||null,e,t,n,r,s)),!0}return!1}function Fo(e){var t=mn(e.target);if(t!==null){var n=hn(t);if(n!==null){if(t=n.tag,t===13){if(t=Eo(n),t!==null){e.blockedOn=t,Do(e.priority,function(){Io(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function es(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=Ni(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);ui=r,n.target.dispatchEvent(r),ui=null}else return t=Lr(n),t!==null&&xi(t),e.blockedOn=n,!1;t.shift()}return!0}function Bo(e,t,n){es(e)&&n.delete(t)}function hc(){wi=!1,Wt!==null&&es(Wt)&&(Wt=null),Qt!==null&&es(Qt)&&(Qt=null),qt!==null&&es(qt)&&(qt=null),ur.forEach(Bo),cr.forEach(Bo)}function fr(e,t){e.blockedOn===t&&(e.blockedOn=null,wi||(wi=!0,u.unstable_scheduleCallback(u.unstable_NormalPriority,hc)))}function hr(e){function t(s){return fr(s,e)}if(0<Jr.length){fr(Jr[0],e);for(var n=1;n<Jr.length;n++){var r=Jr[n];r.blockedOn===e&&(r.blockedOn=null)}}for(Wt!==null&&fr(Wt,e),Qt!==null&&fr(Qt,e),qt!==null&&fr(qt,e),ur.forEach(t),cr.forEach(t),n=0;n<Gt.length;n++)r=Gt[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<Gt.length&&(n=Gt[0],n.blockedOn===null);)Fo(n),n.blockedOn===null&&Gt.shift()}var jn=H.ReactCurrentBatchConfig,ts=!0;function mc(e,t,n,r){var s=ke,i=jn.transition;jn.transition=null;try{ke=1,ki(e,t,n,r)}finally{ke=s,jn.transition=i}}function gc(e,t,n,r){var s=ke,i=jn.transition;jn.transition=null;try{ke=4,ki(e,t,n,r)}finally{ke=s,jn.transition=i}}function ki(e,t,n,r){if(ts){var s=Ni(e,t,n,r);if(s===null)Fi(e,t,r,ns,n),$o(e,r);else if(fc(s,e,t,n,r))r.stopPropagation();else if($o(e,r),t&4&&-1<pc.indexOf(e)){for(;s!==null;){var i=Lr(s);if(i!==null&&Ao(i),i=Ni(e,t,n,r),i===null&&Fi(e,t,r,ns,n),i===s)break;s=i}s!==null&&r.stopPropagation()}else Fi(e,t,r,null,n)}}var ns=null;function Ni(e,t,n,r){if(ns=null,e=ci(r),e=mn(e),e!==null)if(t=hn(e),t===null)e=null;else if(n=t.tag,n===13){if(e=Eo(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return ns=e,null}function Uo(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(rc()){case gi:return 1;case Mo:return 4;case Gr:case sc:return 16;case _o:return 536870912;default:return 16}default:return 16}}var Kt=null,Si=null,rs=null;function Vo(){if(rs)return rs;var e,t=Si,n=t.length,r,s="value"in Kt?Kt.value:Kt.textContent,i=s.length;for(e=0;e<n&&t[e]===s[e];e++);var a=n-e;for(r=1;r<=a&&t[n-r]===s[i-r];r++);return rs=s.slice(e,1<r?1-r:void 0)}function ss(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function is(){return!0}function Ho(){return!1}function at(e){function t(n,r,s,i,a){this._reactName=n,this._targetInst=s,this.type=r,this.nativeEvent=i,this.target=a,this.currentTarget=null;for(var d in e)e.hasOwnProperty(d)&&(n=e[d],this[d]=n?n(i):i[d]);return this.isDefaultPrevented=(i.defaultPrevented!=null?i.defaultPrevented:i.returnValue===!1)?is:Ho,this.isPropagationStopped=Ho,this}return C(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=is)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=is)},persist:function(){},isPersistent:is}),t}var Mn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Ei=at(Mn),mr=C({},Mn,{view:0,detail:0}),vc=at(mr),Li,Ci,gr,as=C({},mr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:zi,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==gr&&(gr&&e.type==="mousemove"?(Li=e.screenX-gr.screenX,Ci=e.screenY-gr.screenY):Ci=Li=0,gr=e),Li)},movementY:function(e){return"movementY"in e?e.movementY:Ci}}),Wo=at(as),yc=C({},as,{dataTransfer:0}),bc=at(yc),xc=C({},mr,{relatedTarget:0}),Ri=at(xc),wc=C({},Mn,{animationName:0,elapsedTime:0,pseudoElement:0}),kc=at(wc),Nc=C({},Mn,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Sc=at(Nc),Ec=C({},Mn,{data:0}),Qo=at(Ec),Lc={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Cc={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Rc={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function zc(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Rc[e])?!!t[e]:!1}function zi(){return zc}var jc=C({},mr,{key:function(e){if(e.key){var t=Lc[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=ss(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Cc[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:zi,charCode:function(e){return e.type==="keypress"?ss(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?ss(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Mc=at(jc),_c=C({},as,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),qo=at(_c),Tc=C({},mr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:zi}),Pc=at(Tc),Ac=C({},Mn,{propertyName:0,elapsedTime:0,pseudoElement:0}),Ic=at(Ac),Oc=C({},as,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),Dc=at(Oc),$c=[9,13,27,32],ji=R&&"CompositionEvent"in window,vr=null;R&&"documentMode"in document&&(vr=document.documentMode);var Fc=R&&"TextEvent"in window&&!vr,Go=R&&(!ji||vr&&8<vr&&11>=vr),Ko=" ",Zo=!1;function Yo(e,t){switch(e){case"keyup":return $c.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Xo(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var _n=!1;function Bc(e,t){switch(e){case"compositionend":return Xo(t);case"keypress":return t.which!==32?null:(Zo=!0,Ko);case"textInput":return e=t.data,e===Ko&&Zo?null:e;default:return null}}function Uc(e,t){if(_n)return e==="compositionend"||!ji&&Yo(e,t)?(e=Vo(),rs=Si=Kt=null,_n=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Go&&t.locale!=="ko"?null:t.data;default:return null}}var Vc={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Jo(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!Vc[e.type]:t==="textarea"}function el(e,t,n,r){xo(r),t=cs(t,"onChange"),0<t.length&&(n=new Ei("onChange","change",null,n,r),e.push({event:n,listeners:t}))}var yr=null,br=null;function Hc(e){yl(e,0)}function os(e){var t=On(e);if(St(t))return e}function Wc(e,t){if(e==="change")return t}var tl=!1;if(R){var Mi;if(R){var _i="oninput"in document;if(!_i){var nl=document.createElement("div");nl.setAttribute("oninput","return;"),_i=typeof nl.oninput=="function"}Mi=_i}else Mi=!1;tl=Mi&&(!document.documentMode||9<document.documentMode)}function rl(){yr&&(yr.detachEvent("onpropertychange",sl),br=yr=null)}function sl(e){if(e.propertyName==="value"&&os(br)){var t=[];el(t,br,e,ci(e)),So(Hc,t)}}function Qc(e,t,n){e==="focusin"?(rl(),yr=t,br=n,yr.attachEvent("onpropertychange",sl)):e==="focusout"&&rl()}function qc(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return os(br)}function Gc(e,t){if(e==="click")return os(t)}function Kc(e,t){if(e==="input"||e==="change")return os(t)}function Zc(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var yt=typeof Object.is=="function"?Object.is:Zc;function xr(e,t){if(yt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var s=n[r];if(!z.call(t,s)||!yt(e[s],t[s]))return!1}return!0}function il(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function al(e,t){var n=il(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=il(n)}}function ol(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?ol(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function ll(){for(var e=window,t=Et();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=Et(e.document)}return t}function Ti(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function Yc(e){var t=ll(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&ol(n.ownerDocument.documentElement,n)){if(r!==null&&Ti(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var s=n.textContent.length,i=Math.min(r.start,s);r=r.end===void 0?i:Math.min(r.end,s),!e.extend&&i>r&&(s=r,r=i,i=s),s=al(n,i);var a=al(n,r);s&&a&&(e.rangeCount!==1||e.anchorNode!==s.node||e.anchorOffset!==s.offset||e.focusNode!==a.node||e.focusOffset!==a.offset)&&(t=t.createRange(),t.setStart(s.node,s.offset),e.removeAllRanges(),i>r?(e.addRange(t),e.extend(a.node,a.offset)):(t.setEnd(a.node,a.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var Xc=R&&"documentMode"in document&&11>=document.documentMode,Tn=null,Pi=null,wr=null,Ai=!1;function dl(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ai||Tn==null||Tn!==Et(r)||(r=Tn,"selectionStart"in r&&Ti(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),wr&&xr(wr,r)||(wr=r,r=cs(Pi,"onSelect"),0<r.length&&(t=new Ei("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=Tn)))}function ls(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Pn={animationend:ls("Animation","AnimationEnd"),animationiteration:ls("Animation","AnimationIteration"),animationstart:ls("Animation","AnimationStart"),transitionend:ls("Transition","TransitionEnd")},Ii={},ul={};R&&(ul=document.createElement("div").style,"AnimationEvent"in window||(delete Pn.animationend.animation,delete Pn.animationiteration.animation,delete Pn.animationstart.animation),"TransitionEvent"in window||delete Pn.transitionend.transition);function ds(e){if(Ii[e])return Ii[e];if(!Pn[e])return e;var t=Pn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in ul)return Ii[e]=t[n];return e}var cl=ds("animationend"),pl=ds("animationiteration"),fl=ds("animationstart"),hl=ds("transitionend"),ml=new Map,gl="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Zt(e,t){ml.set(e,t),N(t,[e])}for(var Oi=0;Oi<gl.length;Oi++){var Di=gl[Oi],Jc=Di.toLowerCase(),ep=Di[0].toUpperCase()+Di.slice(1);Zt(Jc,"on"+ep)}Zt(cl,"onAnimationEnd"),Zt(pl,"onAnimationIteration"),Zt(fl,"onAnimationStart"),Zt("dblclick","onDoubleClick"),Zt("focusin","onFocus"),Zt("focusout","onBlur"),Zt(hl,"onTransitionEnd"),y("onMouseEnter",["mouseout","mouseover"]),y("onMouseLeave",["mouseout","mouseover"]),y("onPointerEnter",["pointerout","pointerover"]),y("onPointerLeave",["pointerout","pointerover"]),N("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),N("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),N("onBeforeInput",["compositionend","keypress","textInput","paste"]),N("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),N("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),N("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var kr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),tp=new Set("cancel close invalid load scroll toggle".split(" ").concat(kr));function vl(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,Ju(r,t,void 0,e),e.currentTarget=null}function yl(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],s=r.event;r=r.listeners;e:{var i=void 0;if(t)for(var a=r.length-1;0<=a;a--){var d=r[a],f=d.instance,k=d.currentTarget;if(d=d.listener,f!==i&&s.isPropagationStopped())break e;vl(s,d,k),i=f}else for(a=0;a<r.length;a++){if(d=r[a],f=d.instance,k=d.currentTarget,d=d.listener,f!==i&&s.isPropagationStopped())break e;vl(s,d,k),i=f}}}if(qr)throw e=mi,qr=!1,mi=null,e}function Le(e,t){var n=t[Qi];n===void 0&&(n=t[Qi]=new Set);var r=e+"__bubble";n.has(r)||(bl(t,e,2,!1),n.add(r))}function $i(e,t,n){var r=0;t&&(r|=4),bl(n,e,r,t)}var us="_reactListening"+Math.random().toString(36).slice(2);function Nr(e){if(!e[us]){e[us]=!0,c.forEach(function(n){n!=="selectionchange"&&(tp.has(n)||$i(n,!1,e),$i(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[us]||(t[us]=!0,$i("selectionchange",!1,t))}}function bl(e,t,n,r){switch(Uo(t)){case 1:var s=mc;break;case 4:s=gc;break;default:s=ki}n=s.bind(null,t,n,e),s=void 0,!hi||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(s=!0),r?s!==void 0?e.addEventListener(t,n,{capture:!0,passive:s}):e.addEventListener(t,n,!0):s!==void 0?e.addEventListener(t,n,{passive:s}):e.addEventListener(t,n,!1)}function Fi(e,t,n,r,s){var i=r;if((t&1)===0&&(t&2)===0&&r!==null)e:for(;;){if(r===null)return;var a=r.tag;if(a===3||a===4){var d=r.stateNode.containerInfo;if(d===s||d.nodeType===8&&d.parentNode===s)break;if(a===4)for(a=r.return;a!==null;){var f=a.tag;if((f===3||f===4)&&(f=a.stateNode.containerInfo,f===s||f.nodeType===8&&f.parentNode===s))return;a=a.return}for(;d!==null;){if(a=mn(d),a===null)return;if(f=a.tag,f===5||f===6){r=i=a;continue e}d=d.parentNode}}r=r.return}So(function(){var k=i,M=ci(n),T=[];e:{var j=ml.get(e);if(j!==void 0){var W=Ei,Z=e;switch(e){case"keypress":if(ss(n)===0)break e;case"keydown":case"keyup":W=Mc;break;case"focusin":Z="focus",W=Ri;break;case"focusout":Z="blur",W=Ri;break;case"beforeblur":case"afterblur":W=Ri;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":W=Wo;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":W=bc;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":W=Pc;break;case cl:case pl:case fl:W=kc;break;case hl:W=Ic;break;case"scroll":W=vc;break;case"wheel":W=Dc;break;case"copy":case"cut":case"paste":W=Sc;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":W=qo}var Y=(t&4)!==0,Ie=!Y&&e==="scroll",b=Y?j!==null?j+"Capture":null:j;Y=[];for(var m=k,x;m!==null;){x=m;var I=x.stateNode;if(x.tag===5&&I!==null&&(x=I,b!==null&&(I=ir(m,b),I!=null&&Y.push(Sr(m,I,x)))),Ie)break;m=m.return}0<Y.length&&(j=new W(j,Z,null,n,M),T.push({event:j,listeners:Y}))}}if((t&7)===0){e:{if(j=e==="mouseover"||e==="pointerover",W=e==="mouseout"||e==="pointerout",j&&n!==ui&&(Z=n.relatedTarget||n.fromElement)&&(mn(Z)||Z[Pt]))break e;if((W||j)&&(j=M.window===M?M:(j=M.ownerDocument)?j.defaultView||j.parentWindow:window,W?(Z=n.relatedTarget||n.toElement,W=k,Z=Z?mn(Z):null,Z!==null&&(Ie=hn(Z),Z!==Ie||Z.tag!==5&&Z.tag!==6)&&(Z=null)):(W=null,Z=k),W!==Z)){if(Y=Wo,I="onMouseLeave",b="onMouseEnter",m="mouse",(e==="pointerout"||e==="pointerover")&&(Y=qo,I="onPointerLeave",b="onPointerEnter",m="pointer"),Ie=W==null?j:On(W),x=Z==null?j:On(Z),j=new Y(I,m+"leave",W,n,M),j.target=Ie,j.relatedTarget=x,I=null,mn(M)===k&&(Y=new Y(b,m+"enter",Z,n,M),Y.target=x,Y.relatedTarget=Ie,I=Y),Ie=I,W&&Z)t:{for(Y=W,b=Z,m=0,x=Y;x;x=An(x))m++;for(x=0,I=b;I;I=An(I))x++;for(;0<m-x;)Y=An(Y),m--;for(;0<x-m;)b=An(b),x--;for(;m--;){if(Y===b||b!==null&&Y===b.alternate)break t;Y=An(Y),b=An(b)}Y=null}else Y=null;W!==null&&xl(T,j,W,Y,!1),Z!==null&&Ie!==null&&xl(T,Ie,Z,Y,!0)}}e:{if(j=k?On(k):window,W=j.nodeName&&j.nodeName.toLowerCase(),W==="select"||W==="input"&&j.type==="file")var X=Wc;else if(Jo(j))if(tl)X=Kc;else{X=qc;var J=Qc}else(W=j.nodeName)&&W.toLowerCase()==="input"&&(j.type==="checkbox"||j.type==="radio")&&(X=Gc);if(X&&(X=X(e,k))){el(T,X,n,M);break e}J&&J(e,j,k),e==="focusout"&&(J=j._wrapperState)&&J.controlled&&j.type==="number"&&gt(j,"number",j.value)}switch(J=k?On(k):window,e){case"focusin":(Jo(J)||J.contentEditable==="true")&&(Tn=J,Pi=k,wr=null);break;case"focusout":wr=Pi=Tn=null;break;case"mousedown":Ai=!0;break;case"contextmenu":case"mouseup":case"dragend":Ai=!1,dl(T,n,M);break;case"selectionchange":if(Xc)break;case"keydown":case"keyup":dl(T,n,M)}var ee;if(ji)e:{switch(e){case"compositionstart":var ne="onCompositionStart";break e;case"compositionend":ne="onCompositionEnd";break e;case"compositionupdate":ne="onCompositionUpdate";break e}ne=void 0}else _n?Yo(e,n)&&(ne="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(ne="onCompositionStart");ne&&(Go&&n.locale!=="ko"&&(_n||ne!=="onCompositionStart"?ne==="onCompositionEnd"&&_n&&(ee=Vo()):(Kt=M,Si="value"in Kt?Kt.value:Kt.textContent,_n=!0)),J=cs(k,ne),0<J.length&&(ne=new Qo(ne,e,null,n,M),T.push({event:ne,listeners:J}),ee?ne.data=ee:(ee=Xo(n),ee!==null&&(ne.data=ee)))),(ee=Fc?Bc(e,n):Uc(e,n))&&(k=cs(k,"onBeforeInput"),0<k.length&&(M=new Qo("onBeforeInput","beforeinput",null,n,M),T.push({event:M,listeners:k}),M.data=ee))}yl(T,t)})}function Sr(e,t,n){return{instance:e,listener:t,currentTarget:n}}function cs(e,t){for(var n=t+"Capture",r=[];e!==null;){var s=e,i=s.stateNode;s.tag===5&&i!==null&&(s=i,i=ir(e,n),i!=null&&r.unshift(Sr(e,i,s)),i=ir(e,t),i!=null&&r.push(Sr(e,i,s))),e=e.return}return r}function An(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function xl(e,t,n,r,s){for(var i=t._reactName,a=[];n!==null&&n!==r;){var d=n,f=d.alternate,k=d.stateNode;if(f!==null&&f===r)break;d.tag===5&&k!==null&&(d=k,s?(f=ir(n,i),f!=null&&a.unshift(Sr(n,f,d))):s||(f=ir(n,i),f!=null&&a.push(Sr(n,f,d)))),n=n.return}a.length!==0&&e.push({event:t,listeners:a})}var np=/\r\n?/g,rp=/\u0000|\uFFFD/g;function wl(e){return(typeof e=="string"?e:""+e).replace(np,`
`).replace(rp,"")}function ps(e,t,n){if(t=wl(t),wl(e)!==t&&n)throw Error(o(425))}function fs(){}var Bi=null,Ui=null;function Vi(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Hi=typeof setTimeout=="function"?setTimeout:void 0,sp=typeof clearTimeout=="function"?clearTimeout:void 0,kl=typeof Promise=="function"?Promise:void 0,ip=typeof queueMicrotask=="function"?queueMicrotask:typeof kl<"u"?function(e){return kl.resolve(null).then(e).catch(ap)}:Hi;function ap(e){setTimeout(function(){throw e})}function Wi(e,t){var n=t,r=0;do{var s=n.nextSibling;if(e.removeChild(n),s&&s.nodeType===8)if(n=s.data,n==="/$"){if(r===0){e.removeChild(s),hr(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=s}while(n);hr(t)}function Yt(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Nl(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}var In=Math.random().toString(36).slice(2),zt="__reactFiber$"+In,Er="__reactProps$"+In,Pt="__reactContainer$"+In,Qi="__reactEvents$"+In,op="__reactListeners$"+In,lp="__reactHandles$"+In;function mn(e){var t=e[zt];if(t)return t;for(var n=e.parentNode;n;){if(t=n[Pt]||n[zt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Nl(e);e!==null;){if(n=e[zt])return n;e=Nl(e)}return t}e=n,n=e.parentNode}return null}function Lr(e){return e=e[zt]||e[Pt],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function On(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(o(33))}function hs(e){return e[Er]||null}var qi=[],Dn=-1;function Xt(e){return{current:e}}function Ce(e){0>Dn||(e.current=qi[Dn],qi[Dn]=null,Dn--)}function Ee(e,t){Dn++,qi[Dn]=e.current,e.current=t}var Jt={},qe=Xt(Jt),Je=Xt(!1),gn=Jt;function $n(e,t){var n=e.type.contextTypes;if(!n)return Jt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var s={},i;for(i in n)s[i]=t[i];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=s),s}function et(e){return e=e.childContextTypes,e!=null}function ms(){Ce(Je),Ce(qe)}function Sl(e,t,n){if(qe.current!==Jt)throw Error(o(168));Ee(qe,t),Ee(Je,n)}function El(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var s in r)if(!(s in t))throw Error(o(108,te(e)||"Unknown",s));return C({},n,r)}function gs(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Jt,gn=qe.current,Ee(qe,e),Ee(Je,Je.current),!0}function Ll(e,t,n){var r=e.stateNode;if(!r)throw Error(o(169));n?(e=El(e,t,gn),r.__reactInternalMemoizedMergedChildContext=e,Ce(Je),Ce(qe),Ee(qe,e)):Ce(Je),Ee(Je,n)}var At=null,vs=!1,Gi=!1;function Cl(e){At===null?At=[e]:At.push(e)}function dp(e){vs=!0,Cl(e)}function en(){if(!Gi&&At!==null){Gi=!0;var e=0,t=ke;try{var n=At;for(ke=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}At=null,vs=!1}catch(s){throw At!==null&&(At=At.slice(e+1)),zo(gi,en),s}finally{ke=t,Gi=!1}}return null}var Fn=[],Bn=0,ys=null,bs=0,ut=[],ct=0,vn=null,It=1,Ot="";function yn(e,t){Fn[Bn++]=bs,Fn[Bn++]=ys,ys=e,bs=t}function Rl(e,t,n){ut[ct++]=It,ut[ct++]=Ot,ut[ct++]=vn,vn=e;var r=It;e=Ot;var s=32-vt(r)-1;r&=~(1<<s),n+=1;var i=32-vt(t)+s;if(30<i){var a=s-s%5;i=(r&(1<<a)-1).toString(32),r>>=a,s-=a,It=1<<32-vt(t)+s|n<<s|r,Ot=i+e}else It=1<<i|n<<s|r,Ot=e}function Ki(e){e.return!==null&&(yn(e,1),Rl(e,1,0))}function Zi(e){for(;e===ys;)ys=Fn[--Bn],Fn[Bn]=null,bs=Fn[--Bn],Fn[Bn]=null;for(;e===vn;)vn=ut[--ct],ut[ct]=null,Ot=ut[--ct],ut[ct]=null,It=ut[--ct],ut[ct]=null}var ot=null,lt=null,ze=!1,bt=null;function zl(e,t){var n=mt(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function jl(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,ot=e,lt=Yt(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,ot=e,lt=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=vn!==null?{id:It,overflow:Ot}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=mt(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,ot=e,lt=null,!0):!1;default:return!1}}function Yi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Xi(e){if(ze){var t=lt;if(t){var n=t;if(!jl(e,t)){if(Yi(e))throw Error(o(418));t=Yt(n.nextSibling);var r=ot;t&&jl(e,t)?zl(r,n):(e.flags=e.flags&-4097|2,ze=!1,ot=e)}}else{if(Yi(e))throw Error(o(418));e.flags=e.flags&-4097|2,ze=!1,ot=e}}}function Ml(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;ot=e}function xs(e){if(e!==ot)return!1;if(!ze)return Ml(e),ze=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Vi(e.type,e.memoizedProps)),t&&(t=lt)){if(Yi(e))throw _l(),Error(o(418));for(;t;)zl(e,t),t=Yt(t.nextSibling)}if(Ml(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(o(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){lt=Yt(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}lt=null}}else lt=ot?Yt(e.stateNode.nextSibling):null;return!0}function _l(){for(var e=lt;e;)e=Yt(e.nextSibling)}function Un(){lt=ot=null,ze=!1}function Ji(e){bt===null?bt=[e]:bt.push(e)}var up=H.ReactCurrentBatchConfig;function Cr(e,t,n){if(e=n.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(o(309));var r=n.stateNode}if(!r)throw Error(o(147,e));var s=r,i=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===i?t.ref:(t=function(a){var d=s.refs;a===null?delete d[i]:d[i]=a},t._stringRef=i,t)}if(typeof e!="string")throw Error(o(284));if(!n._owner)throw Error(o(290,e))}return e}function ws(e,t){throw e=Object.prototype.toString.call(t),Error(o(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function Tl(e){var t=e._init;return t(e._payload)}function Pl(e){function t(b,m){if(e){var x=b.deletions;x===null?(b.deletions=[m],b.flags|=16):x.push(m)}}function n(b,m){if(!e)return null;for(;m!==null;)t(b,m),m=m.sibling;return null}function r(b,m){for(b=new Map;m!==null;)m.key!==null?b.set(m.key,m):b.set(m.index,m),m=m.sibling;return b}function s(b,m){return b=dn(b,m),b.index=0,b.sibling=null,b}function i(b,m,x){return b.index=x,e?(x=b.alternate,x!==null?(x=x.index,x<m?(b.flags|=2,m):x):(b.flags|=2,m)):(b.flags|=1048576,m)}function a(b){return e&&b.alternate===null&&(b.flags|=2),b}function d(b,m,x,I){return m===null||m.tag!==6?(m=Ha(x,b.mode,I),m.return=b,m):(m=s(m,x),m.return=b,m)}function f(b,m,x,I){var X=x.type;return X===se?M(b,m,x.props.children,I,x.key):m!==null&&(m.elementType===X||typeof X=="object"&&X!==null&&X.$$typeof===Te&&Tl(X)===m.type)?(I=s(m,x.props),I.ref=Cr(b,m,x),I.return=b,I):(I=Ws(x.type,x.key,x.props,null,b.mode,I),I.ref=Cr(b,m,x),I.return=b,I)}function k(b,m,x,I){return m===null||m.tag!==4||m.stateNode.containerInfo!==x.containerInfo||m.stateNode.implementation!==x.implementation?(m=Wa(x,b.mode,I),m.return=b,m):(m=s(m,x.children||[]),m.return=b,m)}function M(b,m,x,I,X){return m===null||m.tag!==7?(m=Ln(x,b.mode,I,X),m.return=b,m):(m=s(m,x),m.return=b,m)}function T(b,m,x){if(typeof m=="string"&&m!==""||typeof m=="number")return m=Ha(""+m,b.mode,x),m.return=b,m;if(typeof m=="object"&&m!==null){switch(m.$$typeof){case ie:return x=Ws(m.type,m.key,m.props,null,b.mode,x),x.ref=Cr(b,null,m),x.return=b,x;case re:return m=Wa(m,b.mode,x),m.return=b,m;case Te:var I=m._init;return T(b,I(m._payload),x)}if(Lt(m)||L(m))return m=Ln(m,b.mode,x,null),m.return=b,m;ws(b,m)}return null}function j(b,m,x,I){var X=m!==null?m.key:null;if(typeof x=="string"&&x!==""||typeof x=="number")return X!==null?null:d(b,m,""+x,I);if(typeof x=="object"&&x!==null){switch(x.$$typeof){case ie:return x.key===X?f(b,m,x,I):null;case re:return x.key===X?k(b,m,x,I):null;case Te:return X=x._init,j(b,m,X(x._payload),I)}if(Lt(x)||L(x))return X!==null?null:M(b,m,x,I,null);ws(b,x)}return null}function W(b,m,x,I,X){if(typeof I=="string"&&I!==""||typeof I=="number")return b=b.get(x)||null,d(m,b,""+I,X);if(typeof I=="object"&&I!==null){switch(I.$$typeof){case ie:return b=b.get(I.key===null?x:I.key)||null,f(m,b,I,X);case re:return b=b.get(I.key===null?x:I.key)||null,k(m,b,I,X);case Te:var J=I._init;return W(b,m,x,J(I._payload),X)}if(Lt(I)||L(I))return b=b.get(x)||null,M(m,b,I,X,null);ws(m,I)}return null}function Z(b,m,x,I){for(var X=null,J=null,ee=m,ne=m=0,He=null;ee!==null&&ne<x.length;ne++){ee.index>ne?(He=ee,ee=null):He=ee.sibling;var ve=j(b,ee,x[ne],I);if(ve===null){ee===null&&(ee=He);break}e&&ee&&ve.alternate===null&&t(b,ee),m=i(ve,m,ne),J===null?X=ve:J.sibling=ve,J=ve,ee=He}if(ne===x.length)return n(b,ee),ze&&yn(b,ne),X;if(ee===null){for(;ne<x.length;ne++)ee=T(b,x[ne],I),ee!==null&&(m=i(ee,m,ne),J===null?X=ee:J.sibling=ee,J=ee);return ze&&yn(b,ne),X}for(ee=r(b,ee);ne<x.length;ne++)He=W(ee,b,ne,x[ne],I),He!==null&&(e&&He.alternate!==null&&ee.delete(He.key===null?ne:He.key),m=i(He,m,ne),J===null?X=He:J.sibling=He,J=He);return e&&ee.forEach(function(un){return t(b,un)}),ze&&yn(b,ne),X}function Y(b,m,x,I){var X=L(x);if(typeof X!="function")throw Error(o(150));if(x=X.call(x),x==null)throw Error(o(151));for(var J=X=null,ee=m,ne=m=0,He=null,ve=x.next();ee!==null&&!ve.done;ne++,ve=x.next()){ee.index>ne?(He=ee,ee=null):He=ee.sibling;var un=j(b,ee,ve.value,I);if(un===null){ee===null&&(ee=He);break}e&&ee&&un.alternate===null&&t(b,ee),m=i(un,m,ne),J===null?X=un:J.sibling=un,J=un,ee=He}if(ve.done)return n(b,ee),ze&&yn(b,ne),X;if(ee===null){for(;!ve.done;ne++,ve=x.next())ve=T(b,ve.value,I),ve!==null&&(m=i(ve,m,ne),J===null?X=ve:J.sibling=ve,J=ve);return ze&&yn(b,ne),X}for(ee=r(b,ee);!ve.done;ne++,ve=x.next())ve=W(ee,b,ne,ve.value,I),ve!==null&&(e&&ve.alternate!==null&&ee.delete(ve.key===null?ne:ve.key),m=i(ve,m,ne),J===null?X=ve:J.sibling=ve,J=ve);return e&&ee.forEach(function(Vp){return t(b,Vp)}),ze&&yn(b,ne),X}function Ie(b,m,x,I){if(typeof x=="object"&&x!==null&&x.type===se&&x.key===null&&(x=x.props.children),typeof x=="object"&&x!==null){switch(x.$$typeof){case ie:e:{for(var X=x.key,J=m;J!==null;){if(J.key===X){if(X=x.type,X===se){if(J.tag===7){n(b,J.sibling),m=s(J,x.props.children),m.return=b,b=m;break e}}else if(J.elementType===X||typeof X=="object"&&X!==null&&X.$$typeof===Te&&Tl(X)===J.type){n(b,J.sibling),m=s(J,x.props),m.ref=Cr(b,J,x),m.return=b,b=m;break e}n(b,J);break}else t(b,J);J=J.sibling}x.type===se?(m=Ln(x.props.children,b.mode,I,x.key),m.return=b,b=m):(I=Ws(x.type,x.key,x.props,null,b.mode,I),I.ref=Cr(b,m,x),I.return=b,b=I)}return a(b);case re:e:{for(J=x.key;m!==null;){if(m.key===J)if(m.tag===4&&m.stateNode.containerInfo===x.containerInfo&&m.stateNode.implementation===x.implementation){n(b,m.sibling),m=s(m,x.children||[]),m.return=b,b=m;break e}else{n(b,m);break}else t(b,m);m=m.sibling}m=Wa(x,b.mode,I),m.return=b,b=m}return a(b);case Te:return J=x._init,Ie(b,m,J(x._payload),I)}if(Lt(x))return Z(b,m,x,I);if(L(x))return Y(b,m,x,I);ws(b,x)}return typeof x=="string"&&x!==""||typeof x=="number"?(x=""+x,m!==null&&m.tag===6?(n(b,m.sibling),m=s(m,x),m.return=b,b=m):(n(b,m),m=Ha(x,b.mode,I),m.return=b,b=m),a(b)):n(b,m)}return Ie}var Vn=Pl(!0),Al=Pl(!1),ks=Xt(null),Ns=null,Hn=null,ea=null;function ta(){ea=Hn=Ns=null}function na(e){var t=ks.current;Ce(ks),e._currentValue=t}function ra(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function Wn(e,t){Ns=e,ea=Hn=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(tt=!0),e.firstContext=null)}function pt(e){var t=e._currentValue;if(ea!==e)if(e={context:e,memoizedValue:t,next:null},Hn===null){if(Ns===null)throw Error(o(308));Hn=e,Ns.dependencies={lanes:0,firstContext:e}}else Hn=Hn.next=e;return t}var bn=null;function sa(e){bn===null?bn=[e]:bn.push(e)}function Il(e,t,n,r){var s=t.interleaved;return s===null?(n.next=n,sa(t)):(n.next=s.next,s.next=n),t.interleaved=n,Dt(e,r)}function Dt(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var tn=!1;function ia(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Ol(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function $t(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function nn(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(me&2)!==0){var s=r.pending;return s===null?t.next=t:(t.next=s.next,s.next=t),r.pending=t,Dt(e,n)}return s=r.interleaved,s===null?(t.next=t,sa(r)):(t.next=s.next,s.next=t),r.interleaved=t,Dt(e,n)}function Ss(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,bi(e,n)}}function Dl(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var s=null,i=null;if(n=n.firstBaseUpdate,n!==null){do{var a={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};i===null?s=i=a:i=i.next=a,n=n.next}while(n!==null);i===null?s=i=t:i=i.next=t}else s=i=t;n={baseState:r.baseState,firstBaseUpdate:s,lastBaseUpdate:i,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function Es(e,t,n,r){var s=e.updateQueue;tn=!1;var i=s.firstBaseUpdate,a=s.lastBaseUpdate,d=s.shared.pending;if(d!==null){s.shared.pending=null;var f=d,k=f.next;f.next=null,a===null?i=k:a.next=k,a=f;var M=e.alternate;M!==null&&(M=M.updateQueue,d=M.lastBaseUpdate,d!==a&&(d===null?M.firstBaseUpdate=k:d.next=k,M.lastBaseUpdate=f))}if(i!==null){var T=s.baseState;a=0,M=k=f=null,d=i;do{var j=d.lane,W=d.eventTime;if((r&j)===j){M!==null&&(M=M.next={eventTime:W,lane:0,tag:d.tag,payload:d.payload,callback:d.callback,next:null});e:{var Z=e,Y=d;switch(j=t,W=n,Y.tag){case 1:if(Z=Y.payload,typeof Z=="function"){T=Z.call(W,T,j);break e}T=Z;break e;case 3:Z.flags=Z.flags&-65537|128;case 0:if(Z=Y.payload,j=typeof Z=="function"?Z.call(W,T,j):Z,j==null)break e;T=C({},T,j);break e;case 2:tn=!0}}d.callback!==null&&d.lane!==0&&(e.flags|=64,j=s.effects,j===null?s.effects=[d]:j.push(d))}else W={eventTime:W,lane:j,tag:d.tag,payload:d.payload,callback:d.callback,next:null},M===null?(k=M=W,f=T):M=M.next=W,a|=j;if(d=d.next,d===null){if(d=s.shared.pending,d===null)break;j=d,d=j.next,j.next=null,s.lastBaseUpdate=j,s.shared.pending=null}}while(!0);if(M===null&&(f=T),s.baseState=f,s.firstBaseUpdate=k,s.lastBaseUpdate=M,t=s.shared.interleaved,t!==null){s=t;do a|=s.lane,s=s.next;while(s!==t)}else i===null&&(s.shared.lanes=0);kn|=a,e.lanes=a,e.memoizedState=T}}function $l(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],s=r.callback;if(s!==null){if(r.callback=null,r=n,typeof s!="function")throw Error(o(191,s));s.call(r)}}}var Rr={},jt=Xt(Rr),zr=Xt(Rr),jr=Xt(Rr);function xn(e){if(e===Rr)throw Error(o(174));return e}function aa(e,t){switch(Ee(jr,t),Ee(zr,e),Ee(jt,Rr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:fn(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=fn(t,e)}Ce(jt),Ee(jt,t)}function Qn(){Ce(jt),Ce(zr),Ce(jr)}function Fl(e){xn(jr.current);var t=xn(jt.current),n=fn(t,e.type);t!==n&&(Ee(zr,e),Ee(jt,n))}function oa(e){zr.current===e&&(Ce(jt),Ce(zr))}var Me=Xt(0);function Ls(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var la=[];function da(){for(var e=0;e<la.length;e++)la[e]._workInProgressVersionPrimary=null;la.length=0}var Cs=H.ReactCurrentDispatcher,ua=H.ReactCurrentBatchConfig,wn=0,_e=null,$e=null,Ue=null,Rs=!1,Mr=!1,_r=0,cp=0;function Ge(){throw Error(o(321))}function ca(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!yt(e[n],t[n]))return!1;return!0}function pa(e,t,n,r,s,i){if(wn=i,_e=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Cs.current=e===null||e.memoizedState===null?mp:gp,e=n(r,s),Mr){i=0;do{if(Mr=!1,_r=0,25<=i)throw Error(o(301));i+=1,Ue=$e=null,t.updateQueue=null,Cs.current=vp,e=n(r,s)}while(Mr)}if(Cs.current=Ms,t=$e!==null&&$e.next!==null,wn=0,Ue=$e=_e=null,Rs=!1,t)throw Error(o(300));return e}function fa(){var e=_r!==0;return _r=0,e}function Mt(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Ue===null?_e.memoizedState=Ue=e:Ue=Ue.next=e,Ue}function ft(){if($e===null){var e=_e.alternate;e=e!==null?e.memoizedState:null}else e=$e.next;var t=Ue===null?_e.memoizedState:Ue.next;if(t!==null)Ue=t,$e=e;else{if(e===null)throw Error(o(310));$e=e,e={memoizedState:$e.memoizedState,baseState:$e.baseState,baseQueue:$e.baseQueue,queue:$e.queue,next:null},Ue===null?_e.memoizedState=Ue=e:Ue=Ue.next=e}return Ue}function Tr(e,t){return typeof t=="function"?t(e):t}function ha(e){var t=ft(),n=t.queue;if(n===null)throw Error(o(311));n.lastRenderedReducer=e;var r=$e,s=r.baseQueue,i=n.pending;if(i!==null){if(s!==null){var a=s.next;s.next=i.next,i.next=a}r.baseQueue=s=i,n.pending=null}if(s!==null){i=s.next,r=r.baseState;var d=a=null,f=null,k=i;do{var M=k.lane;if((wn&M)===M)f!==null&&(f=f.next={lane:0,action:k.action,hasEagerState:k.hasEagerState,eagerState:k.eagerState,next:null}),r=k.hasEagerState?k.eagerState:e(r,k.action);else{var T={lane:M,action:k.action,hasEagerState:k.hasEagerState,eagerState:k.eagerState,next:null};f===null?(d=f=T,a=r):f=f.next=T,_e.lanes|=M,kn|=M}k=k.next}while(k!==null&&k!==i);f===null?a=r:f.next=d,yt(r,t.memoizedState)||(tt=!0),t.memoizedState=r,t.baseState=a,t.baseQueue=f,n.lastRenderedState=r}if(e=n.interleaved,e!==null){s=e;do i=s.lane,_e.lanes|=i,kn|=i,s=s.next;while(s!==e)}else s===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function ma(e){var t=ft(),n=t.queue;if(n===null)throw Error(o(311));n.lastRenderedReducer=e;var r=n.dispatch,s=n.pending,i=t.memoizedState;if(s!==null){n.pending=null;var a=s=s.next;do i=e(i,a.action),a=a.next;while(a!==s);yt(i,t.memoizedState)||(tt=!0),t.memoizedState=i,t.baseQueue===null&&(t.baseState=i),n.lastRenderedState=i}return[i,r]}function Bl(){}function Ul(e,t){var n=_e,r=ft(),s=t(),i=!yt(r.memoizedState,s);if(i&&(r.memoizedState=s,tt=!0),r=r.queue,ga(Wl.bind(null,n,r,e),[e]),r.getSnapshot!==t||i||Ue!==null&&Ue.memoizedState.tag&1){if(n.flags|=2048,Pr(9,Hl.bind(null,n,r,s,t),void 0,null),Ve===null)throw Error(o(349));(wn&30)!==0||Vl(n,t,s)}return s}function Vl(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=_e.updateQueue,t===null?(t={lastEffect:null,stores:null},_e.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Hl(e,t,n,r){t.value=n,t.getSnapshot=r,Ql(t)&&ql(e)}function Wl(e,t,n){return n(function(){Ql(t)&&ql(e)})}function Ql(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!yt(e,n)}catch{return!0}}function ql(e){var t=Dt(e,1);t!==null&&Nt(t,e,1,-1)}function Gl(e){var t=Mt();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Tr,lastRenderedState:e},t.queue=e,e=e.dispatch=hp.bind(null,_e,e),[t.memoizedState,e]}function Pr(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=_e.updateQueue,t===null?(t={lastEffect:null,stores:null},_e.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function Kl(){return ft().memoizedState}function zs(e,t,n,r){var s=Mt();_e.flags|=e,s.memoizedState=Pr(1|t,n,void 0,r===void 0?null:r)}function js(e,t,n,r){var s=ft();r=r===void 0?null:r;var i=void 0;if($e!==null){var a=$e.memoizedState;if(i=a.destroy,r!==null&&ca(r,a.deps)){s.memoizedState=Pr(t,n,i,r);return}}_e.flags|=e,s.memoizedState=Pr(1|t,n,i,r)}function Zl(e,t){return zs(8390656,8,e,t)}function ga(e,t){return js(2048,8,e,t)}function Yl(e,t){return js(4,2,e,t)}function Xl(e,t){return js(4,4,e,t)}function Jl(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function ed(e,t,n){return n=n!=null?n.concat([e]):null,js(4,4,Jl.bind(null,t,e),n)}function va(){}function td(e,t){var n=ft();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ca(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function nd(e,t){var n=ft();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&ca(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function rd(e,t,n){return(wn&21)===0?(e.baseState&&(e.baseState=!1,tt=!0),e.memoizedState=n):(yt(n,t)||(n=To(),_e.lanes|=n,kn|=n,e.baseState=!0),t)}function pp(e,t){var n=ke;ke=n!==0&&4>n?n:4,e(!0);var r=ua.transition;ua.transition={};try{e(!1),t()}finally{ke=n,ua.transition=r}}function sd(){return ft().memoizedState}function fp(e,t,n){var r=on(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},id(e))ad(t,n);else if(n=Il(e,t,n,r),n!==null){var s=Xe();Nt(n,e,r,s),od(n,t,r)}}function hp(e,t,n){var r=on(e),s={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(id(e))ad(t,s);else{var i=e.alternate;if(e.lanes===0&&(i===null||i.lanes===0)&&(i=t.lastRenderedReducer,i!==null))try{var a=t.lastRenderedState,d=i(a,n);if(s.hasEagerState=!0,s.eagerState=d,yt(d,a)){var f=t.interleaved;f===null?(s.next=s,sa(t)):(s.next=f.next,f.next=s),t.interleaved=s;return}}catch{}finally{}n=Il(e,t,s,r),n!==null&&(s=Xe(),Nt(n,e,r,s),od(n,t,r))}}function id(e){var t=e.alternate;return e===_e||t!==null&&t===_e}function ad(e,t){Mr=Rs=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function od(e,t,n){if((n&4194240)!==0){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,bi(e,n)}}var Ms={readContext:pt,useCallback:Ge,useContext:Ge,useEffect:Ge,useImperativeHandle:Ge,useInsertionEffect:Ge,useLayoutEffect:Ge,useMemo:Ge,useReducer:Ge,useRef:Ge,useState:Ge,useDebugValue:Ge,useDeferredValue:Ge,useTransition:Ge,useMutableSource:Ge,useSyncExternalStore:Ge,useId:Ge,unstable_isNewReconciler:!1},mp={readContext:pt,useCallback:function(e,t){return Mt().memoizedState=[e,t===void 0?null:t],e},useContext:pt,useEffect:Zl,useImperativeHandle:function(e,t,n){return n=n!=null?n.concat([e]):null,zs(4194308,4,Jl.bind(null,t,e),n)},useLayoutEffect:function(e,t){return zs(4194308,4,e,t)},useInsertionEffect:function(e,t){return zs(4,2,e,t)},useMemo:function(e,t){var n=Mt();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=Mt();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=fp.bind(null,_e,e),[r.memoizedState,e]},useRef:function(e){var t=Mt();return e={current:e},t.memoizedState=e},useState:Gl,useDebugValue:va,useDeferredValue:function(e){return Mt().memoizedState=e},useTransition:function(){var e=Gl(!1),t=e[0];return e=pp.bind(null,e[1]),Mt().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=_e,s=Mt();if(ze){if(n===void 0)throw Error(o(407));n=n()}else{if(n=t(),Ve===null)throw Error(o(349));(wn&30)!==0||Vl(r,t,n)}s.memoizedState=n;var i={value:n,getSnapshot:t};return s.queue=i,Zl(Wl.bind(null,r,i,e),[e]),r.flags|=2048,Pr(9,Hl.bind(null,r,i,n,t),void 0,null),n},useId:function(){var e=Mt(),t=Ve.identifierPrefix;if(ze){var n=Ot,r=It;n=(r&~(1<<32-vt(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=_r++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=cp++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},gp={readContext:pt,useCallback:td,useContext:pt,useEffect:ga,useImperativeHandle:ed,useInsertionEffect:Yl,useLayoutEffect:Xl,useMemo:nd,useReducer:ha,useRef:Kl,useState:function(){return ha(Tr)},useDebugValue:va,useDeferredValue:function(e){var t=ft();return rd(t,$e.memoizedState,e)},useTransition:function(){var e=ha(Tr)[0],t=ft().memoizedState;return[e,t]},useMutableSource:Bl,useSyncExternalStore:Ul,useId:sd,unstable_isNewReconciler:!1},vp={readContext:pt,useCallback:td,useContext:pt,useEffect:ga,useImperativeHandle:ed,useInsertionEffect:Yl,useLayoutEffect:Xl,useMemo:nd,useReducer:ma,useRef:Kl,useState:function(){return ma(Tr)},useDebugValue:va,useDeferredValue:function(e){var t=ft();return $e===null?t.memoizedState=e:rd(t,$e.memoizedState,e)},useTransition:function(){var e=ma(Tr)[0],t=ft().memoizedState;return[e,t]},useMutableSource:Bl,useSyncExternalStore:Ul,useId:sd,unstable_isNewReconciler:!1};function xt(e,t){if(e&&e.defaultProps){t=C({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function ya(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:C({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var _s={isMounted:function(e){return(e=e._reactInternals)?hn(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=Xe(),s=on(e),i=$t(r,s);i.payload=t,n!=null&&(i.callback=n),t=nn(e,i,s),t!==null&&(Nt(t,e,s,r),Ss(t,e,s))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=Xe(),s=on(e),i=$t(r,s);i.tag=1,i.payload=t,n!=null&&(i.callback=n),t=nn(e,i,s),t!==null&&(Nt(t,e,s,r),Ss(t,e,s))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=Xe(),r=on(e),s=$t(n,r);s.tag=2,t!=null&&(s.callback=t),t=nn(e,s,r),t!==null&&(Nt(t,e,r,n),Ss(t,e,r))}};function ld(e,t,n,r,s,i,a){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,i,a):t.prototype&&t.prototype.isPureReactComponent?!xr(n,r)||!xr(s,i):!0}function dd(e,t,n){var r=!1,s=Jt,i=t.contextType;return typeof i=="object"&&i!==null?i=pt(i):(s=et(t)?gn:qe.current,r=t.contextTypes,i=(r=r!=null)?$n(e,s):Jt),t=new t(n,i),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=_s,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=s,e.__reactInternalMemoizedMaskedChildContext=i),t}function ud(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&_s.enqueueReplaceState(t,t.state,null)}function ba(e,t,n,r){var s=e.stateNode;s.props=n,s.state=e.memoizedState,s.refs={},ia(e);var i=t.contextType;typeof i=="object"&&i!==null?s.context=pt(i):(i=et(t)?gn:qe.current,s.context=$n(e,i)),s.state=e.memoizedState,i=t.getDerivedStateFromProps,typeof i=="function"&&(ya(e,t,i,n),s.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof s.getSnapshotBeforeUpdate=="function"||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(t=s.state,typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount(),t!==s.state&&_s.enqueueReplaceState(s,s.state,null),Es(e,n,s,r),s.state=e.memoizedState),typeof s.componentDidMount=="function"&&(e.flags|=4194308)}function qn(e,t){try{var n="",r=t;do n+=F(r),r=r.return;while(r);var s=n}catch(i){s=`
Error generating stack: `+i.message+`
`+i.stack}return{value:e,source:t,stack:s,digest:null}}function xa(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function wa(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}var yp=typeof WeakMap=="function"?WeakMap:Map;function cd(e,t,n){n=$t(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){$s||($s=!0,Ia=r),wa(e,t)},n}function pd(e,t,n){n=$t(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var s=t.value;n.payload=function(){return r(s)},n.callback=function(){wa(e,t)}}var i=e.stateNode;return i!==null&&typeof i.componentDidCatch=="function"&&(n.callback=function(){wa(e,t),typeof r!="function"&&(sn===null?sn=new Set([this]):sn.add(this));var a=t.stack;this.componentDidCatch(t.value,{componentStack:a!==null?a:""})}),n}function fd(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new yp;var s=new Set;r.set(t,s)}else s=r.get(t),s===void 0&&(s=new Set,r.set(t,s));s.has(n)||(s.add(n),e=_p.bind(null,e,t,n),t.then(e,e))}function hd(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function md(e,t,n,r,s){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=$t(-1,1),t.tag=2,nn(n,t,1))),n.lanes|=1),e):(e.flags|=65536,e.lanes=s,e)}var bp=H.ReactCurrentOwner,tt=!1;function Ye(e,t,n,r){t.child=e===null?Al(t,null,n,r):Vn(t,e.child,n,r)}function gd(e,t,n,r,s){n=n.render;var i=t.ref;return Wn(t,s),r=pa(e,t,n,r,i,s),n=fa(),e!==null&&!tt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,Ft(e,t,s)):(ze&&n&&Ki(t),t.flags|=1,Ye(e,t,r,s),t.child)}function vd(e,t,n,r,s){if(e===null){var i=n.type;return typeof i=="function"&&!Va(i)&&i.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=i,yd(e,t,i,r,s)):(e=Ws(n.type,null,r,t,t.mode,s),e.ref=t.ref,e.return=t,t.child=e)}if(i=e.child,(e.lanes&s)===0){var a=i.memoizedProps;if(n=n.compare,n=n!==null?n:xr,n(a,r)&&e.ref===t.ref)return Ft(e,t,s)}return t.flags|=1,e=dn(i,r),e.ref=t.ref,e.return=t,t.child=e}function yd(e,t,n,r,s){if(e!==null){var i=e.memoizedProps;if(xr(i,r)&&e.ref===t.ref)if(tt=!1,t.pendingProps=r=i,(e.lanes&s)!==0)(e.flags&131072)!==0&&(tt=!0);else return t.lanes=e.lanes,Ft(e,t,s)}return ka(e,t,n,r,s)}function bd(e,t,n){var r=t.pendingProps,s=r.children,i=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},Ee(Kn,dt),dt|=n;else{if((n&1073741824)===0)return e=i!==null?i.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,Ee(Kn,dt),dt|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=i!==null?i.baseLanes:n,Ee(Kn,dt),dt|=r}else i!==null?(r=i.baseLanes|n,t.memoizedState=null):r=n,Ee(Kn,dt),dt|=r;return Ye(e,t,s,n),t.child}function xd(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function ka(e,t,n,r,s){var i=et(n)?gn:qe.current;return i=$n(t,i),Wn(t,s),n=pa(e,t,n,r,i,s),r=fa(),e!==null&&!tt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,Ft(e,t,s)):(ze&&r&&Ki(t),t.flags|=1,Ye(e,t,n,s),t.child)}function wd(e,t,n,r,s){if(et(n)){var i=!0;gs(t)}else i=!1;if(Wn(t,s),t.stateNode===null)Ps(e,t),dd(t,n,r),ba(t,n,r,s),r=!0;else if(e===null){var a=t.stateNode,d=t.memoizedProps;a.props=d;var f=a.context,k=n.contextType;typeof k=="object"&&k!==null?k=pt(k):(k=et(n)?gn:qe.current,k=$n(t,k));var M=n.getDerivedStateFromProps,T=typeof M=="function"||typeof a.getSnapshotBeforeUpdate=="function";T||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(d!==r||f!==k)&&ud(t,a,r,k),tn=!1;var j=t.memoizedState;a.state=j,Es(t,r,a,s),f=t.memoizedState,d!==r||j!==f||Je.current||tn?(typeof M=="function"&&(ya(t,n,M,r),f=t.memoizedState),(d=tn||ld(t,n,d,r,j,f,k))?(T||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount=="function"&&(t.flags|=4194308)):(typeof a.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=f),a.props=r,a.state=f,a.context=k,r=d):(typeof a.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,Ol(e,t),d=t.memoizedProps,k=t.type===t.elementType?d:xt(t.type,d),a.props=k,T=t.pendingProps,j=a.context,f=n.contextType,typeof f=="object"&&f!==null?f=pt(f):(f=et(n)?gn:qe.current,f=$n(t,f));var W=n.getDerivedStateFromProps;(M=typeof W=="function"||typeof a.getSnapshotBeforeUpdate=="function")||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(d!==T||j!==f)&&ud(t,a,r,f),tn=!1,j=t.memoizedState,a.state=j,Es(t,r,a,s);var Z=t.memoizedState;d!==T||j!==Z||Je.current||tn?(typeof W=="function"&&(ya(t,n,W,r),Z=t.memoizedState),(k=tn||ld(t,n,k,r,j,Z,f)||!1)?(M||typeof a.UNSAFE_componentWillUpdate!="function"&&typeof a.componentWillUpdate!="function"||(typeof a.componentWillUpdate=="function"&&a.componentWillUpdate(r,Z,f),typeof a.UNSAFE_componentWillUpdate=="function"&&a.UNSAFE_componentWillUpdate(r,Z,f)),typeof a.componentDidUpdate=="function"&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof a.componentDidUpdate!="function"||d===e.memoizedProps&&j===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||d===e.memoizedProps&&j===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=Z),a.props=r,a.state=Z,a.context=f,r=k):(typeof a.componentDidUpdate!="function"||d===e.memoizedProps&&j===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||d===e.memoizedProps&&j===e.memoizedState||(t.flags|=1024),r=!1)}return Na(e,t,n,r,i,s)}function Na(e,t,n,r,s,i){xd(e,t);var a=(t.flags&128)!==0;if(!r&&!a)return s&&Ll(t,n,!1),Ft(e,t,i);r=t.stateNode,bp.current=t;var d=a&&typeof n.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&a?(t.child=Vn(t,e.child,null,i),t.child=Vn(t,null,d,i)):Ye(e,t,d,i),t.memoizedState=r.state,s&&Ll(t,n,!0),t.child}function kd(e){var t=e.stateNode;t.pendingContext?Sl(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Sl(e,t.context,!1),aa(e,t.containerInfo)}function Nd(e,t,n,r,s){return Un(),Ji(s),t.flags|=256,Ye(e,t,n,r),t.child}var Sa={dehydrated:null,treeContext:null,retryLane:0};function Ea(e){return{baseLanes:e,cachePool:null,transitions:null}}function Sd(e,t,n){var r=t.pendingProps,s=Me.current,i=!1,a=(t.flags&128)!==0,d;if((d=a)||(d=e!==null&&e.memoizedState===null?!1:(s&2)!==0),d?(i=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(s|=1),Ee(Me,s&1),e===null)return Xi(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(a=r.children,e=r.fallback,i?(r=t.mode,i=t.child,a={mode:"hidden",children:a},(r&1)===0&&i!==null?(i.childLanes=0,i.pendingProps=a):i=Qs(a,r,0,null),e=Ln(e,r,n,null),i.return=t,e.return=t,i.sibling=e,t.child=i,t.child.memoizedState=Ea(n),t.memoizedState=Sa,e):La(t,a));if(s=e.memoizedState,s!==null&&(d=s.dehydrated,d!==null))return xp(e,t,a,r,d,s,n);if(i){i=r.fallback,a=t.mode,s=e.child,d=s.sibling;var f={mode:"hidden",children:r.children};return(a&1)===0&&t.child!==s?(r=t.child,r.childLanes=0,r.pendingProps=f,t.deletions=null):(r=dn(s,f),r.subtreeFlags=s.subtreeFlags&14680064),d!==null?i=dn(d,i):(i=Ln(i,a,n,null),i.flags|=2),i.return=t,r.return=t,r.sibling=i,t.child=r,r=i,i=t.child,a=e.child.memoizedState,a=a===null?Ea(n):{baseLanes:a.baseLanes|n,cachePool:null,transitions:a.transitions},i.memoizedState=a,i.childLanes=e.childLanes&~n,t.memoizedState=Sa,r}return i=e.child,e=i.sibling,r=dn(i,{mode:"visible",children:r.children}),(t.mode&1)===0&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function La(e,t){return t=Qs({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Ts(e,t,n,r){return r!==null&&Ji(r),Vn(t,e.child,null,n),e=La(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function xp(e,t,n,r,s,i,a){if(n)return t.flags&256?(t.flags&=-257,r=xa(Error(o(422))),Ts(e,t,a,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(i=r.fallback,s=t.mode,r=Qs({mode:"visible",children:r.children},s,0,null),i=Ln(i,s,a,null),i.flags|=2,r.return=t,i.return=t,r.sibling=i,t.child=r,(t.mode&1)!==0&&Vn(t,e.child,null,a),t.child.memoizedState=Ea(a),t.memoizedState=Sa,i);if((t.mode&1)===0)return Ts(e,t,a,null);if(s.data==="$!"){if(r=s.nextSibling&&s.nextSibling.dataset,r)var d=r.dgst;return r=d,i=Error(o(419)),r=xa(i,r,void 0),Ts(e,t,a,r)}if(d=(a&e.childLanes)!==0,tt||d){if(r=Ve,r!==null){switch(a&-a){case 4:s=2;break;case 16:s=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:s=32;break;case 536870912:s=268435456;break;default:s=0}s=(s&(r.suspendedLanes|a))!==0?0:s,s!==0&&s!==i.retryLane&&(i.retryLane=s,Dt(e,s),Nt(r,e,s,-1))}return Ua(),r=xa(Error(o(421))),Ts(e,t,a,r)}return s.data==="$?"?(t.flags|=128,t.child=e.child,t=Tp.bind(null,e),s._reactRetry=t,null):(e=i.treeContext,lt=Yt(s.nextSibling),ot=t,ze=!0,bt=null,e!==null&&(ut[ct++]=It,ut[ct++]=Ot,ut[ct++]=vn,It=e.id,Ot=e.overflow,vn=t),t=La(t,r.children),t.flags|=4096,t)}function Ed(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ra(e.return,t,n)}function Ca(e,t,n,r,s){var i=e.memoizedState;i===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:s}:(i.isBackwards=t,i.rendering=null,i.renderingStartTime=0,i.last=r,i.tail=n,i.tailMode=s)}function Ld(e,t,n){var r=t.pendingProps,s=r.revealOrder,i=r.tail;if(Ye(e,t,r.children,n),r=Me.current,(r&2)!==0)r=r&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Ed(e,n,t);else if(e.tag===19)Ed(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(Ee(Me,r),(t.mode&1)===0)t.memoizedState=null;else switch(s){case"forwards":for(n=t.child,s=null;n!==null;)e=n.alternate,e!==null&&Ls(e)===null&&(s=n),n=n.sibling;n=s,n===null?(s=t.child,t.child=null):(s=n.sibling,n.sibling=null),Ca(t,!1,s,n,i);break;case"backwards":for(n=null,s=t.child,t.child=null;s!==null;){if(e=s.alternate,e!==null&&Ls(e)===null){t.child=s;break}e=s.sibling,s.sibling=n,n=s,s=e}Ca(t,!0,n,null,i);break;case"together":Ca(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function Ps(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Ft(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),kn|=t.lanes,(n&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(o(153));if(t.child!==null){for(e=t.child,n=dn(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=dn(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function wp(e,t,n){switch(t.tag){case 3:kd(t),Un();break;case 5:Fl(t);break;case 1:et(t.type)&&gs(t);break;case 4:aa(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,s=t.memoizedProps.value;Ee(ks,r._currentValue),r._currentValue=s;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(Ee(Me,Me.current&1),t.flags|=128,null):(n&t.child.childLanes)!==0?Sd(e,t,n):(Ee(Me,Me.current&1),e=Ft(e,t,n),e!==null?e.sibling:null);Ee(Me,Me.current&1);break;case 19:if(r=(n&t.childLanes)!==0,(e.flags&128)!==0){if(r)return Ld(e,t,n);t.flags|=128}if(s=t.memoizedState,s!==null&&(s.rendering=null,s.tail=null,s.lastEffect=null),Ee(Me,Me.current),r)break;return null;case 22:case 23:return t.lanes=0,bd(e,t,n)}return Ft(e,t,n)}var Cd,Ra,Rd,zd;Cd=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}},Ra=function(){},Rd=function(e,t,n,r){var s=e.memoizedProps;if(s!==r){e=t.stateNode,xn(jt.current);var i=null;switch(n){case"input":s=Ut(e,s),r=Ut(e,r),i=[];break;case"select":s=C({},s,{value:void 0}),r=C({},r,{value:void 0}),i=[];break;case"textarea":s=Ct(e,s),r=Ct(e,r),i=[];break;default:typeof s.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=fs)}li(n,r);var a;n=null;for(k in s)if(!r.hasOwnProperty(k)&&s.hasOwnProperty(k)&&s[k]!=null)if(k==="style"){var d=s[k];for(a in d)d.hasOwnProperty(a)&&(n||(n={}),n[a]="")}else k!=="dangerouslySetInnerHTML"&&k!=="children"&&k!=="suppressContentEditableWarning"&&k!=="suppressHydrationWarning"&&k!=="autoFocus"&&(v.hasOwnProperty(k)?i||(i=[]):(i=i||[]).push(k,null));for(k in r){var f=r[k];if(d=s!=null?s[k]:void 0,r.hasOwnProperty(k)&&f!==d&&(f!=null||d!=null))if(k==="style")if(d){for(a in d)!d.hasOwnProperty(a)||f&&f.hasOwnProperty(a)||(n||(n={}),n[a]="");for(a in f)f.hasOwnProperty(a)&&d[a]!==f[a]&&(n||(n={}),n[a]=f[a])}else n||(i||(i=[]),i.push(k,n)),n=f;else k==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,d=d?d.__html:void 0,f!=null&&d!==f&&(i=i||[]).push(k,f)):k==="children"?typeof f!="string"&&typeof f!="number"||(i=i||[]).push(k,""+f):k!=="suppressContentEditableWarning"&&k!=="suppressHydrationWarning"&&(v.hasOwnProperty(k)?(f!=null&&k==="onScroll"&&Le("scroll",e),i||d===f||(i=[])):(i=i||[]).push(k,f))}n&&(i=i||[]).push("style",n);var k=i;(t.updateQueue=k)&&(t.flags|=4)}},zd=function(e,t,n,r){n!==r&&(t.flags|=4)};function Ar(e,t){if(!ze)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Ke(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags&14680064,r|=s.flags&14680064,s.return=e,s=s.sibling;else for(s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags,r|=s.flags,s.return=e,s=s.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function kp(e,t,n){var r=t.pendingProps;switch(Zi(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Ke(t),null;case 1:return et(t.type)&&ms(),Ke(t),null;case 3:return r=t.stateNode,Qn(),Ce(Je),Ce(qe),da(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(xs(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,bt!==null&&($a(bt),bt=null))),Ra(e,t),Ke(t),null;case 5:oa(t);var s=xn(jr.current);if(n=t.type,e!==null&&t.stateNode!=null)Rd(e,t,n,r,s),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(o(166));return Ke(t),null}if(e=xn(jt.current),xs(t)){r=t.stateNode,n=t.type;var i=t.memoizedProps;switch(r[zt]=t,r[Er]=i,e=(t.mode&1)!==0,n){case"dialog":Le("cancel",r),Le("close",r);break;case"iframe":case"object":case"embed":Le("load",r);break;case"video":case"audio":for(s=0;s<kr.length;s++)Le(kr[s],r);break;case"source":Le("error",r);break;case"img":case"image":case"link":Le("error",r),Le("load",r);break;case"details":Le("toggle",r);break;case"input":er(r,i),Le("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!i.multiple},Le("invalid",r);break;case"textarea":nr(r,i),Le("invalid",r)}li(n,i),s=null;for(var a in i)if(i.hasOwnProperty(a)){var d=i[a];a==="children"?typeof d=="string"?r.textContent!==d&&(i.suppressHydrationWarning!==!0&&ps(r.textContent,d,e),s=["children",d]):typeof d=="number"&&r.textContent!==""+d&&(i.suppressHydrationWarning!==!0&&ps(r.textContent,d,e),s=["children",""+d]):v.hasOwnProperty(a)&&d!=null&&a==="onScroll"&&Le("scroll",r)}switch(n){case"input":je(r),Ne(r,i,!0);break;case"textarea":je(r),Vt(r);break;case"select":case"option":break;default:typeof i.onClick=="function"&&(r.onclick=fs)}r=s,t.updateQueue=r,r!==null&&(t.flags|=4)}else{a=s.nodeType===9?s:s.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=he(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=a.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=a.createElement(n,{is:r.is}):(e=a.createElement(n),n==="select"&&(a=e,r.multiple?a.multiple=!0:r.size&&(a.size=r.size))):e=a.createElementNS(e,n),e[zt]=t,e[Er]=r,Cd(e,t,!1,!1),t.stateNode=e;e:{switch(a=di(n,r),n){case"dialog":Le("cancel",e),Le("close",e),s=r;break;case"iframe":case"object":case"embed":Le("load",e),s=r;break;case"video":case"audio":for(s=0;s<kr.length;s++)Le(kr[s],e);s=r;break;case"source":Le("error",e),s=r;break;case"img":case"image":case"link":Le("error",e),Le("load",e),s=r;break;case"details":Le("toggle",e),s=r;break;case"input":er(e,r),s=Ut(e,r),Le("invalid",e);break;case"option":s=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},s=C({},r,{value:void 0}),Le("invalid",e);break;case"textarea":nr(e,r),s=Ct(e,r),Le("invalid",e);break;default:s=r}li(n,s),d=s;for(i in d)if(d.hasOwnProperty(i)){var f=d[i];i==="style"?yo(e,f):i==="dangerouslySetInnerHTML"?(f=f?f.__html:void 0,f!=null&&ge(e,f)):i==="children"?typeof f=="string"?(n!=="textarea"||f!=="")&&rr(e,f):typeof f=="number"&&rr(e,""+f):i!=="suppressContentEditableWarning"&&i!=="suppressHydrationWarning"&&i!=="autoFocus"&&(v.hasOwnProperty(i)?f!=null&&i==="onScroll"&&Le("scroll",e):f!=null&&ue(e,i,f,a))}switch(n){case"input":je(e),Ne(e,r,!1);break;case"textarea":je(e),Vt(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Q(r.value));break;case"select":e.multiple=!!r.multiple,i=r.value,i!=null?it(e,!!r.multiple,i,!1):r.defaultValue!=null&&it(e,!!r.multiple,r.defaultValue,!0);break;default:typeof s.onClick=="function"&&(e.onclick=fs)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Ke(t),null;case 6:if(e&&t.stateNode!=null)zd(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(o(166));if(n=xn(jr.current),xn(jt.current),xs(t)){if(r=t.stateNode,n=t.memoizedProps,r[zt]=t,(i=r.nodeValue!==n)&&(e=ot,e!==null))switch(e.tag){case 3:ps(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&ps(r.nodeValue,n,(e.mode&1)!==0)}i&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[zt]=t,t.stateNode=r}return Ke(t),null;case 13:if(Ce(Me),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(ze&&lt!==null&&(t.mode&1)!==0&&(t.flags&128)===0)_l(),Un(),t.flags|=98560,i=!1;else if(i=xs(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(o(318));if(i=t.memoizedState,i=i!==null?i.dehydrated:null,!i)throw Error(o(317));i[zt]=t}else Un(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Ke(t),i=!1}else bt!==null&&($a(bt),bt=null),i=!0;if(!i)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=n,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(Me.current&1)!==0?Fe===0&&(Fe=3):Ua())),t.updateQueue!==null&&(t.flags|=4),Ke(t),null);case 4:return Qn(),Ra(e,t),e===null&&Nr(t.stateNode.containerInfo),Ke(t),null;case 10:return na(t.type._context),Ke(t),null;case 17:return et(t.type)&&ms(),Ke(t),null;case 19:if(Ce(Me),i=t.memoizedState,i===null)return Ke(t),null;if(r=(t.flags&128)!==0,a=i.rendering,a===null)if(r)Ar(i,!1);else{if(Fe!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(a=Ls(e),a!==null){for(t.flags|=128,Ar(i,!1),r=a.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n,n=t.child;n!==null;)i=n,e=r,i.flags&=14680066,a=i.alternate,a===null?(i.childLanes=0,i.lanes=e,i.child=null,i.subtreeFlags=0,i.memoizedProps=null,i.memoizedState=null,i.updateQueue=null,i.dependencies=null,i.stateNode=null):(i.childLanes=a.childLanes,i.lanes=a.lanes,i.child=a.child,i.subtreeFlags=0,i.deletions=null,i.memoizedProps=a.memoizedProps,i.memoizedState=a.memoizedState,i.updateQueue=a.updateQueue,i.type=a.type,e=a.dependencies,i.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return Ee(Me,Me.current&1|2),t.child}e=e.sibling}i.tail!==null&&Ae()>Zn&&(t.flags|=128,r=!0,Ar(i,!1),t.lanes=4194304)}else{if(!r)if(e=Ls(a),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),Ar(i,!0),i.tail===null&&i.tailMode==="hidden"&&!a.alternate&&!ze)return Ke(t),null}else 2*Ae()-i.renderingStartTime>Zn&&n!==1073741824&&(t.flags|=128,r=!0,Ar(i,!1),t.lanes=4194304);i.isBackwards?(a.sibling=t.child,t.child=a):(n=i.last,n!==null?n.sibling=a:t.child=a,i.last=a)}return i.tail!==null?(t=i.tail,i.rendering=t,i.tail=t.sibling,i.renderingStartTime=Ae(),t.sibling=null,n=Me.current,Ee(Me,r?n&1|2:n&1),t):(Ke(t),null);case 22:case 23:return Ba(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&(t.mode&1)!==0?(dt&1073741824)!==0&&(Ke(t),t.subtreeFlags&6&&(t.flags|=8192)):Ke(t),null;case 24:return null;case 25:return null}throw Error(o(156,t.tag))}function Np(e,t){switch(Zi(t),t.tag){case 1:return et(t.type)&&ms(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Qn(),Ce(Je),Ce(qe),da(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return oa(t),null;case 13:if(Ce(Me),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(o(340));Un()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return Ce(Me),null;case 4:return Qn(),null;case 10:return na(t.type._context),null;case 22:case 23:return Ba(),null;case 24:return null;default:return null}}var As=!1,Ze=!1,Sp=typeof WeakSet=="function"?WeakSet:Set,q=null;function Gn(e,t){var n=e.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){Pe(e,t,r)}else n.current=null}function za(e,t,n){try{n()}catch(r){Pe(e,t,r)}}var jd=!1;function Ep(e,t){if(Bi=ts,e=ll(),Ti(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var s=r.anchorOffset,i=r.focusNode;r=r.focusOffset;try{n.nodeType,i.nodeType}catch{n=null;break e}var a=0,d=-1,f=-1,k=0,M=0,T=e,j=null;t:for(;;){for(var W;T!==n||s!==0&&T.nodeType!==3||(d=a+s),T!==i||r!==0&&T.nodeType!==3||(f=a+r),T.nodeType===3&&(a+=T.nodeValue.length),(W=T.firstChild)!==null;)j=T,T=W;for(;;){if(T===e)break t;if(j===n&&++k===s&&(d=a),j===i&&++M===r&&(f=a),(W=T.nextSibling)!==null)break;T=j,j=T.parentNode}T=W}n=d===-1||f===-1?null:{start:d,end:f}}else n=null}n=n||{start:0,end:0}}else n=null;for(Ui={focusedElem:e,selectionRange:n},ts=!1,q=t;q!==null;)if(t=q,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,q=e;else for(;q!==null;){t=q;try{var Z=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(Z!==null){var Y=Z.memoizedProps,Ie=Z.memoizedState,b=t.stateNode,m=b.getSnapshotBeforeUpdate(t.elementType===t.type?Y:xt(t.type,Y),Ie);b.__reactInternalSnapshotBeforeUpdate=m}break;case 3:var x=t.stateNode.containerInfo;x.nodeType===1?x.textContent="":x.nodeType===9&&x.documentElement&&x.removeChild(x.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(o(163))}}catch(I){Pe(t,t.return,I)}if(e=t.sibling,e!==null){e.return=t.return,q=e;break}q=t.return}return Z=jd,jd=!1,Z}function Ir(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var s=r=r.next;do{if((s.tag&e)===e){var i=s.destroy;s.destroy=void 0,i!==void 0&&za(t,n,i)}s=s.next}while(s!==r)}}function Is(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function ja(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t=="function"?t(e):t.current=e}}function Md(e){var t=e.alternate;t!==null&&(e.alternate=null,Md(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[zt],delete t[Er],delete t[Qi],delete t[op],delete t[lp])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function _d(e){return e.tag===5||e.tag===3||e.tag===4}function Td(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||_d(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Ma(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=fs));else if(r!==4&&(e=e.child,e!==null))for(Ma(e,t,n),e=e.sibling;e!==null;)Ma(e,t,n),e=e.sibling}function _a(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(_a(e,t,n),e=e.sibling;e!==null;)_a(e,t,n),e=e.sibling}var We=null,wt=!1;function rn(e,t,n){for(n=n.child;n!==null;)Pd(e,t,n),n=n.sibling}function Pd(e,t,n){if(Rt&&typeof Rt.onCommitFiberUnmount=="function")try{Rt.onCommitFiberUnmount(Kr,n)}catch{}switch(n.tag){case 5:Ze||Gn(n,t);case 6:var r=We,s=wt;We=null,rn(e,t,n),We=r,wt=s,We!==null&&(wt?(e=We,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):We.removeChild(n.stateNode));break;case 18:We!==null&&(wt?(e=We,n=n.stateNode,e.nodeType===8?Wi(e.parentNode,n):e.nodeType===1&&Wi(e,n),hr(e)):Wi(We,n.stateNode));break;case 4:r=We,s=wt,We=n.stateNode.containerInfo,wt=!0,rn(e,t,n),We=r,wt=s;break;case 0:case 11:case 14:case 15:if(!Ze&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){s=r=r.next;do{var i=s,a=i.destroy;i=i.tag,a!==void 0&&((i&2)!==0||(i&4)!==0)&&za(n,t,a),s=s.next}while(s!==r)}rn(e,t,n);break;case 1:if(!Ze&&(Gn(n,t),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(d){Pe(n,t,d)}rn(e,t,n);break;case 21:rn(e,t,n);break;case 22:n.mode&1?(Ze=(r=Ze)||n.memoizedState!==null,rn(e,t,n),Ze=r):rn(e,t,n);break;default:rn(e,t,n)}}function Ad(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new Sp),t.forEach(function(r){var s=Pp.bind(null,e,r);n.has(r)||(n.add(r),r.then(s,s))})}}function kt(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var s=n[r];try{var i=e,a=t,d=a;e:for(;d!==null;){switch(d.tag){case 5:We=d.stateNode,wt=!1;break e;case 3:We=d.stateNode.containerInfo,wt=!0;break e;case 4:We=d.stateNode.containerInfo,wt=!0;break e}d=d.return}if(We===null)throw Error(o(160));Pd(i,a,s),We=null,wt=!1;var f=s.alternate;f!==null&&(f.return=null),s.return=null}catch(k){Pe(s,t,k)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Id(t,e),t=t.sibling}function Id(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(kt(t,e),_t(e),r&4){try{Ir(3,e,e.return),Is(3,e)}catch(Y){Pe(e,e.return,Y)}try{Ir(5,e,e.return)}catch(Y){Pe(e,e.return,Y)}}break;case 1:kt(t,e),_t(e),r&512&&n!==null&&Gn(n,n.return);break;case 5:if(kt(t,e),_t(e),r&512&&n!==null&&Gn(n,n.return),e.flags&32){var s=e.stateNode;try{rr(s,"")}catch(Y){Pe(e,e.return,Y)}}if(r&4&&(s=e.stateNode,s!=null)){var i=e.memoizedProps,a=n!==null?n.memoizedProps:i,d=e.type,f=e.updateQueue;if(e.updateQueue=null,f!==null)try{d==="input"&&i.type==="radio"&&i.name!=null&&tr(s,i),di(d,a);var k=di(d,i);for(a=0;a<f.length;a+=2){var M=f[a],T=f[a+1];M==="style"?yo(s,T):M==="dangerouslySetInnerHTML"?ge(s,T):M==="children"?rr(s,T):ue(s,M,T,k)}switch(d){case"input":Cn(s,i);break;case"textarea":Tt(s,i);break;case"select":var j=s._wrapperState.wasMultiple;s._wrapperState.wasMultiple=!!i.multiple;var W=i.value;W!=null?it(s,!!i.multiple,W,!1):j!==!!i.multiple&&(i.defaultValue!=null?it(s,!!i.multiple,i.defaultValue,!0):it(s,!!i.multiple,i.multiple?[]:"",!1))}s[Er]=i}catch(Y){Pe(e,e.return,Y)}}break;case 6:if(kt(t,e),_t(e),r&4){if(e.stateNode===null)throw Error(o(162));s=e.stateNode,i=e.memoizedProps;try{s.nodeValue=i}catch(Y){Pe(e,e.return,Y)}}break;case 3:if(kt(t,e),_t(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{hr(t.containerInfo)}catch(Y){Pe(e,e.return,Y)}break;case 4:kt(t,e),_t(e);break;case 13:kt(t,e),_t(e),s=e.child,s.flags&8192&&(i=s.memoizedState!==null,s.stateNode.isHidden=i,!i||s.alternate!==null&&s.alternate.memoizedState!==null||(Aa=Ae())),r&4&&Ad(e);break;case 22:if(M=n!==null&&n.memoizedState!==null,e.mode&1?(Ze=(k=Ze)||M,kt(t,e),Ze=k):kt(t,e),_t(e),r&8192){if(k=e.memoizedState!==null,(e.stateNode.isHidden=k)&&!M&&(e.mode&1)!==0)for(q=e,M=e.child;M!==null;){for(T=q=M;q!==null;){switch(j=q,W=j.child,j.tag){case 0:case 11:case 14:case 15:Ir(4,j,j.return);break;case 1:Gn(j,j.return);var Z=j.stateNode;if(typeof Z.componentWillUnmount=="function"){r=j,n=j.return;try{t=r,Z.props=t.memoizedProps,Z.state=t.memoizedState,Z.componentWillUnmount()}catch(Y){Pe(r,n,Y)}}break;case 5:Gn(j,j.return);break;case 22:if(j.memoizedState!==null){$d(T);continue}}W!==null?(W.return=j,q=W):$d(T)}M=M.sibling}e:for(M=null,T=e;;){if(T.tag===5){if(M===null){M=T;try{s=T.stateNode,k?(i=s.style,typeof i.setProperty=="function"?i.setProperty("display","none","important"):i.display="none"):(d=T.stateNode,f=T.memoizedProps.style,a=f!=null&&f.hasOwnProperty("display")?f.display:null,d.style.display=vo("display",a))}catch(Y){Pe(e,e.return,Y)}}}else if(T.tag===6){if(M===null)try{T.stateNode.nodeValue=k?"":T.memoizedProps}catch(Y){Pe(e,e.return,Y)}}else if((T.tag!==22&&T.tag!==23||T.memoizedState===null||T===e)&&T.child!==null){T.child.return=T,T=T.child;continue}if(T===e)break e;for(;T.sibling===null;){if(T.return===null||T.return===e)break e;M===T&&(M=null),T=T.return}M===T&&(M=null),T.sibling.return=T.return,T=T.sibling}}break;case 19:kt(t,e),_t(e),r&4&&Ad(e);break;case 21:break;default:kt(t,e),_t(e)}}function _t(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(_d(n)){var r=n;break e}n=n.return}throw Error(o(160))}switch(r.tag){case 5:var s=r.stateNode;r.flags&32&&(rr(s,""),r.flags&=-33);var i=Td(e);_a(e,i,s);break;case 3:case 4:var a=r.stateNode.containerInfo,d=Td(e);Ma(e,d,a);break;default:throw Error(o(161))}}catch(f){Pe(e,e.return,f)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Lp(e,t,n){q=e,Od(e)}function Od(e,t,n){for(var r=(e.mode&1)!==0;q!==null;){var s=q,i=s.child;if(s.tag===22&&r){var a=s.memoizedState!==null||As;if(!a){var d=s.alternate,f=d!==null&&d.memoizedState!==null||Ze;d=As;var k=Ze;if(As=a,(Ze=f)&&!k)for(q=s;q!==null;)a=q,f=a.child,a.tag===22&&a.memoizedState!==null?Fd(s):f!==null?(f.return=a,q=f):Fd(s);for(;i!==null;)q=i,Od(i),i=i.sibling;q=s,As=d,Ze=k}Dd(e)}else(s.subtreeFlags&8772)!==0&&i!==null?(i.return=s,q=i):Dd(e)}}function Dd(e){for(;q!==null;){var t=q;if((t.flags&8772)!==0){var n=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:Ze||Is(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!Ze)if(n===null)r.componentDidMount();else{var s=t.elementType===t.type?n.memoizedProps:xt(t.type,n.memoizedProps);r.componentDidUpdate(s,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var i=t.updateQueue;i!==null&&$l(t,i,r);break;case 3:var a=t.updateQueue;if(a!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}$l(t,a,n)}break;case 5:var d=t.stateNode;if(n===null&&t.flags&4){n=d;var f=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":f.autoFocus&&n.focus();break;case"img":f.src&&(n.src=f.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var k=t.alternate;if(k!==null){var M=k.memoizedState;if(M!==null){var T=M.dehydrated;T!==null&&hr(T)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(o(163))}Ze||t.flags&512&&ja(t)}catch(j){Pe(t,t.return,j)}}if(t===e){q=null;break}if(n=t.sibling,n!==null){n.return=t.return,q=n;break}q=t.return}}function $d(e){for(;q!==null;){var t=q;if(t===e){q=null;break}var n=t.sibling;if(n!==null){n.return=t.return,q=n;break}q=t.return}}function Fd(e){for(;q!==null;){var t=q;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{Is(4,t)}catch(f){Pe(t,n,f)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var s=t.return;try{r.componentDidMount()}catch(f){Pe(t,s,f)}}var i=t.return;try{ja(t)}catch(f){Pe(t,i,f)}break;case 5:var a=t.return;try{ja(t)}catch(f){Pe(t,a,f)}}}catch(f){Pe(t,t.return,f)}if(t===e){q=null;break}var d=t.sibling;if(d!==null){d.return=t.return,q=d;break}q=t.return}}var Cp=Math.ceil,Os=H.ReactCurrentDispatcher,Ta=H.ReactCurrentOwner,ht=H.ReactCurrentBatchConfig,me=0,Ve=null,De=null,Qe=0,dt=0,Kn=Xt(0),Fe=0,Or=null,kn=0,Ds=0,Pa=0,Dr=null,nt=null,Aa=0,Zn=1/0,Bt=null,$s=!1,Ia=null,sn=null,Fs=!1,an=null,Bs=0,$r=0,Oa=null,Us=-1,Vs=0;function Xe(){return(me&6)!==0?Ae():Us!==-1?Us:Us=Ae()}function on(e){return(e.mode&1)===0?1:(me&2)!==0&&Qe!==0?Qe&-Qe:up.transition!==null?(Vs===0&&(Vs=To()),Vs):(e=ke,e!==0||(e=window.event,e=e===void 0?16:Uo(e.type)),e)}function Nt(e,t,n,r){if(50<$r)throw $r=0,Oa=null,Error(o(185));dr(e,n,r),((me&2)===0||e!==Ve)&&(e===Ve&&((me&2)===0&&(Ds|=n),Fe===4&&ln(e,Qe)),rt(e,r),n===1&&me===0&&(t.mode&1)===0&&(Zn=Ae()+500,vs&&en()))}function rt(e,t){var n=e.callbackNode;uc(e,t);var r=Xr(e,e===Ve?Qe:0);if(r===0)n!==null&&jo(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&jo(n),t===1)e.tag===0?dp(Ud.bind(null,e)):Cl(Ud.bind(null,e)),ip(function(){(me&6)===0&&en()}),n=null;else{switch(Po(r)){case 1:n=gi;break;case 4:n=Mo;break;case 16:n=Gr;break;case 536870912:n=_o;break;default:n=Gr}n=Zd(n,Bd.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function Bd(e,t){if(Us=-1,Vs=0,(me&6)!==0)throw Error(o(327));var n=e.callbackNode;if(Yn()&&e.callbackNode!==n)return null;var r=Xr(e,e===Ve?Qe:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||t)t=Hs(e,r);else{t=r;var s=me;me|=2;var i=Hd();(Ve!==e||Qe!==t)&&(Bt=null,Zn=Ae()+500,Sn(e,t));do try{jp();break}catch(d){Vd(e,d)}while(!0);ta(),Os.current=i,me=s,De!==null?t=0:(Ve=null,Qe=0,t=Fe)}if(t!==0){if(t===2&&(s=vi(e),s!==0&&(r=s,t=Da(e,s))),t===1)throw n=Or,Sn(e,0),ln(e,r),rt(e,Ae()),n;if(t===6)ln(e,r);else{if(s=e.current.alternate,(r&30)===0&&!Rp(s)&&(t=Hs(e,r),t===2&&(i=vi(e),i!==0&&(r=i,t=Da(e,i))),t===1))throw n=Or,Sn(e,0),ln(e,r),rt(e,Ae()),n;switch(e.finishedWork=s,e.finishedLanes=r,t){case 0:case 1:throw Error(o(345));case 2:En(e,nt,Bt);break;case 3:if(ln(e,r),(r&130023424)===r&&(t=Aa+500-Ae(),10<t)){if(Xr(e,0)!==0)break;if(s=e.suspendedLanes,(s&r)!==r){Xe(),e.pingedLanes|=e.suspendedLanes&s;break}e.timeoutHandle=Hi(En.bind(null,e,nt,Bt),t);break}En(e,nt,Bt);break;case 4:if(ln(e,r),(r&4194240)===r)break;for(t=e.eventTimes,s=-1;0<r;){var a=31-vt(r);i=1<<a,a=t[a],a>s&&(s=a),r&=~i}if(r=s,r=Ae()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Cp(r/1960))-r,10<r){e.timeoutHandle=Hi(En.bind(null,e,nt,Bt),r);break}En(e,nt,Bt);break;case 5:En(e,nt,Bt);break;default:throw Error(o(329))}}}return rt(e,Ae()),e.callbackNode===n?Bd.bind(null,e):null}function Da(e,t){var n=Dr;return e.current.memoizedState.isDehydrated&&(Sn(e,t).flags|=256),e=Hs(e,t),e!==2&&(t=nt,nt=n,t!==null&&$a(t)),e}function $a(e){nt===null?nt=e:nt.push.apply(nt,e)}function Rp(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var s=n[r],i=s.getSnapshot;s=s.value;try{if(!yt(i(),s))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function ln(e,t){for(t&=~Pa,t&=~Ds,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-vt(t),r=1<<n;e[n]=-1,t&=~r}}function Ud(e){if((me&6)!==0)throw Error(o(327));Yn();var t=Xr(e,0);if((t&1)===0)return rt(e,Ae()),null;var n=Hs(e,t);if(e.tag!==0&&n===2){var r=vi(e);r!==0&&(t=r,n=Da(e,r))}if(n===1)throw n=Or,Sn(e,0),ln(e,t),rt(e,Ae()),n;if(n===6)throw Error(o(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,En(e,nt,Bt),rt(e,Ae()),null}function Fa(e,t){var n=me;me|=1;try{return e(t)}finally{me=n,me===0&&(Zn=Ae()+500,vs&&en())}}function Nn(e){an!==null&&an.tag===0&&(me&6)===0&&Yn();var t=me;me|=1;var n=ht.transition,r=ke;try{if(ht.transition=null,ke=1,e)return e()}finally{ke=r,ht.transition=n,me=t,(me&6)===0&&en()}}function Ba(){dt=Kn.current,Ce(Kn)}function Sn(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,sp(n)),De!==null)for(n=De.return;n!==null;){var r=n;switch(Zi(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&ms();break;case 3:Qn(),Ce(Je),Ce(qe),da();break;case 5:oa(r);break;case 4:Qn();break;case 13:Ce(Me);break;case 19:Ce(Me);break;case 10:na(r.type._context);break;case 22:case 23:Ba()}n=n.return}if(Ve=e,De=e=dn(e.current,null),Qe=dt=t,Fe=0,Or=null,Pa=Ds=kn=0,nt=Dr=null,bn!==null){for(t=0;t<bn.length;t++)if(n=bn[t],r=n.interleaved,r!==null){n.interleaved=null;var s=r.next,i=n.pending;if(i!==null){var a=i.next;i.next=s,r.next=a}n.pending=r}bn=null}return e}function Vd(e,t){do{var n=De;try{if(ta(),Cs.current=Ms,Rs){for(var r=_e.memoizedState;r!==null;){var s=r.queue;s!==null&&(s.pending=null),r=r.next}Rs=!1}if(wn=0,Ue=$e=_e=null,Mr=!1,_r=0,Ta.current=null,n===null||n.return===null){Fe=1,Or=t,De=null;break}e:{var i=e,a=n.return,d=n,f=t;if(t=Qe,d.flags|=32768,f!==null&&typeof f=="object"&&typeof f.then=="function"){var k=f,M=d,T=M.tag;if((M.mode&1)===0&&(T===0||T===11||T===15)){var j=M.alternate;j?(M.updateQueue=j.updateQueue,M.memoizedState=j.memoizedState,M.lanes=j.lanes):(M.updateQueue=null,M.memoizedState=null)}var W=hd(a);if(W!==null){W.flags&=-257,md(W,a,d,i,t),W.mode&1&&fd(i,k,t),t=W,f=k;var Z=t.updateQueue;if(Z===null){var Y=new Set;Y.add(f),t.updateQueue=Y}else Z.add(f);break e}else{if((t&1)===0){fd(i,k,t),Ua();break e}f=Error(o(426))}}else if(ze&&d.mode&1){var Ie=hd(a);if(Ie!==null){(Ie.flags&65536)===0&&(Ie.flags|=256),md(Ie,a,d,i,t),Ji(qn(f,d));break e}}i=f=qn(f,d),Fe!==4&&(Fe=2),Dr===null?Dr=[i]:Dr.push(i),i=a;do{switch(i.tag){case 3:i.flags|=65536,t&=-t,i.lanes|=t;var b=cd(i,f,t);Dl(i,b);break e;case 1:d=f;var m=i.type,x=i.stateNode;if((i.flags&128)===0&&(typeof m.getDerivedStateFromError=="function"||x!==null&&typeof x.componentDidCatch=="function"&&(sn===null||!sn.has(x)))){i.flags|=65536,t&=-t,i.lanes|=t;var I=pd(i,d,t);Dl(i,I);break e}}i=i.return}while(i!==null)}Qd(n)}catch(X){t=X,De===n&&n!==null&&(De=n=n.return);continue}break}while(!0)}function Hd(){var e=Os.current;return Os.current=Ms,e===null?Ms:e}function Ua(){(Fe===0||Fe===3||Fe===2)&&(Fe=4),Ve===null||(kn&268435455)===0&&(Ds&268435455)===0||ln(Ve,Qe)}function Hs(e,t){var n=me;me|=2;var r=Hd();(Ve!==e||Qe!==t)&&(Bt=null,Sn(e,t));do try{zp();break}catch(s){Vd(e,s)}while(!0);if(ta(),me=n,Os.current=r,De!==null)throw Error(o(261));return Ve=null,Qe=0,Fe}function zp(){for(;De!==null;)Wd(De)}function jp(){for(;De!==null&&!tc();)Wd(De)}function Wd(e){var t=Kd(e.alternate,e,dt);e.memoizedProps=e.pendingProps,t===null?Qd(e):De=t,Ta.current=null}function Qd(e){var t=e;do{var n=t.alternate;if(e=t.return,(t.flags&32768)===0){if(n=kp(n,t,dt),n!==null){De=n;return}}else{if(n=Np(n,t),n!==null){n.flags&=32767,De=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{Fe=6,De=null;return}}if(t=t.sibling,t!==null){De=t;return}De=t=e}while(t!==null);Fe===0&&(Fe=5)}function En(e,t,n){var r=ke,s=ht.transition;try{ht.transition=null,ke=1,Mp(e,t,n,r)}finally{ht.transition=s,ke=r}return null}function Mp(e,t,n,r){do Yn();while(an!==null);if((me&6)!==0)throw Error(o(327));n=e.finishedWork;var s=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(o(177));e.callbackNode=null,e.callbackPriority=0;var i=n.lanes|n.childLanes;if(cc(e,i),e===Ve&&(De=Ve=null,Qe=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||Fs||(Fs=!0,Zd(Gr,function(){return Yn(),null})),i=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||i){i=ht.transition,ht.transition=null;var a=ke;ke=1;var d=me;me|=4,Ta.current=null,Ep(e,n),Id(n,e),Yc(Ui),ts=!!Bi,Ui=Bi=null,e.current=n,Lp(n),nc(),me=d,ke=a,ht.transition=i}else e.current=n;if(Fs&&(Fs=!1,an=e,Bs=s),i=e.pendingLanes,i===0&&(sn=null),ic(n.stateNode),rt(e,Ae()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)s=t[n],r(s.value,{componentStack:s.stack,digest:s.digest});if($s)throw $s=!1,e=Ia,Ia=null,e;return(Bs&1)!==0&&e.tag!==0&&Yn(),i=e.pendingLanes,(i&1)!==0?e===Oa?$r++:($r=0,Oa=e):$r=0,en(),null}function Yn(){if(an!==null){var e=Po(Bs),t=ht.transition,n=ke;try{if(ht.transition=null,ke=16>e?16:e,an===null)var r=!1;else{if(e=an,an=null,Bs=0,(me&6)!==0)throw Error(o(331));var s=me;for(me|=4,q=e.current;q!==null;){var i=q,a=i.child;if((q.flags&16)!==0){var d=i.deletions;if(d!==null){for(var f=0;f<d.length;f++){var k=d[f];for(q=k;q!==null;){var M=q;switch(M.tag){case 0:case 11:case 15:Ir(8,M,i)}var T=M.child;if(T!==null)T.return=M,q=T;else for(;q!==null;){M=q;var j=M.sibling,W=M.return;if(Md(M),M===k){q=null;break}if(j!==null){j.return=W,q=j;break}q=W}}}var Z=i.alternate;if(Z!==null){var Y=Z.child;if(Y!==null){Z.child=null;do{var Ie=Y.sibling;Y.sibling=null,Y=Ie}while(Y!==null)}}q=i}}if((i.subtreeFlags&2064)!==0&&a!==null)a.return=i,q=a;else e:for(;q!==null;){if(i=q,(i.flags&2048)!==0)switch(i.tag){case 0:case 11:case 15:Ir(9,i,i.return)}var b=i.sibling;if(b!==null){b.return=i.return,q=b;break e}q=i.return}}var m=e.current;for(q=m;q!==null;){a=q;var x=a.child;if((a.subtreeFlags&2064)!==0&&x!==null)x.return=a,q=x;else e:for(a=m;q!==null;){if(d=q,(d.flags&2048)!==0)try{switch(d.tag){case 0:case 11:case 15:Is(9,d)}}catch(X){Pe(d,d.return,X)}if(d===a){q=null;break e}var I=d.sibling;if(I!==null){I.return=d.return,q=I;break e}q=d.return}}if(me=s,en(),Rt&&typeof Rt.onPostCommitFiberRoot=="function")try{Rt.onPostCommitFiberRoot(Kr,e)}catch{}r=!0}return r}finally{ke=n,ht.transition=t}}return!1}function qd(e,t,n){t=qn(n,t),t=cd(e,t,1),e=nn(e,t,1),t=Xe(),e!==null&&(dr(e,1,t),rt(e,t))}function Pe(e,t,n){if(e.tag===3)qd(e,e,n);else for(;t!==null;){if(t.tag===3){qd(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(sn===null||!sn.has(r))){e=qn(n,e),e=pd(t,e,1),t=nn(t,e,1),e=Xe(),t!==null&&(dr(t,1,e),rt(t,e));break}}t=t.return}}function _p(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=Xe(),e.pingedLanes|=e.suspendedLanes&n,Ve===e&&(Qe&n)===n&&(Fe===4||Fe===3&&(Qe&130023424)===Qe&&500>Ae()-Aa?Sn(e,0):Pa|=n),rt(e,t)}function Gd(e,t){t===0&&((e.mode&1)===0?t=1:(t=Yr,Yr<<=1,(Yr&130023424)===0&&(Yr=4194304)));var n=Xe();e=Dt(e,t),e!==null&&(dr(e,t,n),rt(e,n))}function Tp(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),Gd(e,n)}function Pp(e,t){var n=0;switch(e.tag){case 13:var r=e.stateNode,s=e.memoizedState;s!==null&&(n=s.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(o(314))}r!==null&&r.delete(t),Gd(e,n)}var Kd;Kd=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||Je.current)tt=!0;else{if((e.lanes&n)===0&&(t.flags&128)===0)return tt=!1,wp(e,t,n);tt=(e.flags&131072)!==0}else tt=!1,ze&&(t.flags&1048576)!==0&&Rl(t,bs,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;Ps(e,t),e=t.pendingProps;var s=$n(t,qe.current);Wn(t,n),s=pa(null,t,r,e,s,n);var i=fa();return t.flags|=1,typeof s=="object"&&s!==null&&typeof s.render=="function"&&s.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,et(r)?(i=!0,gs(t)):i=!1,t.memoizedState=s.state!==null&&s.state!==void 0?s.state:null,ia(t),s.updater=_s,t.stateNode=s,s._reactInternals=t,ba(t,r,e,n),t=Na(null,t,r,!0,i,n)):(t.tag=0,ze&&i&&Ki(t),Ye(null,t,s,n),t=t.child),t;case 16:r=t.elementType;e:{switch(Ps(e,t),e=t.pendingProps,s=r._init,r=s(r._payload),t.type=r,s=t.tag=Ip(r),e=xt(r,e),s){case 0:t=ka(null,t,r,e,n);break e;case 1:t=wd(null,t,r,e,n);break e;case 11:t=gd(null,t,r,e,n);break e;case 14:t=vd(null,t,r,xt(r.type,e),n);break e}throw Error(o(306,r,""))}return t;case 0:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:xt(r,s),ka(e,t,r,s,n);case 1:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:xt(r,s),wd(e,t,r,s,n);case 3:e:{if(kd(t),e===null)throw Error(o(387));r=t.pendingProps,i=t.memoizedState,s=i.element,Ol(e,t),Es(t,r,null,n);var a=t.memoizedState;if(r=a.element,i.isDehydrated)if(i={element:r,isDehydrated:!1,cache:a.cache,pendingSuspenseBoundaries:a.pendingSuspenseBoundaries,transitions:a.transitions},t.updateQueue.baseState=i,t.memoizedState=i,t.flags&256){s=qn(Error(o(423)),t),t=Nd(e,t,r,n,s);break e}else if(r!==s){s=qn(Error(o(424)),t),t=Nd(e,t,r,n,s);break e}else for(lt=Yt(t.stateNode.containerInfo.firstChild),ot=t,ze=!0,bt=null,n=Al(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(Un(),r===s){t=Ft(e,t,n);break e}Ye(e,t,r,n)}t=t.child}return t;case 5:return Fl(t),e===null&&Xi(t),r=t.type,s=t.pendingProps,i=e!==null?e.memoizedProps:null,a=s.children,Vi(r,s)?a=null:i!==null&&Vi(r,i)&&(t.flags|=32),xd(e,t),Ye(e,t,a,n),t.child;case 6:return e===null&&Xi(t),null;case 13:return Sd(e,t,n);case 4:return aa(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=Vn(t,null,r,n):Ye(e,t,r,n),t.child;case 11:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:xt(r,s),gd(e,t,r,s,n);case 7:return Ye(e,t,t.pendingProps,n),t.child;case 8:return Ye(e,t,t.pendingProps.children,n),t.child;case 12:return Ye(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,s=t.pendingProps,i=t.memoizedProps,a=s.value,Ee(ks,r._currentValue),r._currentValue=a,i!==null)if(yt(i.value,a)){if(i.children===s.children&&!Je.current){t=Ft(e,t,n);break e}}else for(i=t.child,i!==null&&(i.return=t);i!==null;){var d=i.dependencies;if(d!==null){a=i.child;for(var f=d.firstContext;f!==null;){if(f.context===r){if(i.tag===1){f=$t(-1,n&-n),f.tag=2;var k=i.updateQueue;if(k!==null){k=k.shared;var M=k.pending;M===null?f.next=f:(f.next=M.next,M.next=f),k.pending=f}}i.lanes|=n,f=i.alternate,f!==null&&(f.lanes|=n),ra(i.return,n,t),d.lanes|=n;break}f=f.next}}else if(i.tag===10)a=i.type===t.type?null:i.child;else if(i.tag===18){if(a=i.return,a===null)throw Error(o(341));a.lanes|=n,d=a.alternate,d!==null&&(d.lanes|=n),ra(a,n,t),a=i.sibling}else a=i.child;if(a!==null)a.return=i;else for(a=i;a!==null;){if(a===t){a=null;break}if(i=a.sibling,i!==null){i.return=a.return,a=i;break}a=a.return}i=a}Ye(e,t,s.children,n),t=t.child}return t;case 9:return s=t.type,r=t.pendingProps.children,Wn(t,n),s=pt(s),r=r(s),t.flags|=1,Ye(e,t,r,n),t.child;case 14:return r=t.type,s=xt(r,t.pendingProps),s=xt(r.type,s),vd(e,t,r,s,n);case 15:return yd(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:xt(r,s),Ps(e,t),t.tag=1,et(r)?(e=!0,gs(t)):e=!1,Wn(t,n),dd(t,r,s),ba(t,r,s,n),Na(null,t,r,!0,e,n);case 19:return Ld(e,t,n);case 22:return bd(e,t,n)}throw Error(o(156,t.tag))};function Zd(e,t){return zo(e,t)}function Ap(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function mt(e,t,n,r){return new Ap(e,t,n,r)}function Va(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Ip(e){if(typeof e=="function")return Va(e)?1:0;if(e!=null){if(e=e.$$typeof,e===we)return 11;if(e===Be)return 14}return 2}function dn(e,t){var n=e.alternate;return n===null?(n=mt(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function Ws(e,t,n,r,s,i){var a=2;if(r=e,typeof e=="function")Va(e)&&(a=1);else if(typeof e=="string")a=5;else e:switch(e){case se:return Ln(n.children,s,i,t);case ye:a=8,s|=8;break;case Se:return e=mt(12,n,t,s|2),e.elementType=Se,e.lanes=i,e;case be:return e=mt(13,n,t,s),e.elementType=be,e.lanes=i,e;case de:return e=mt(19,n,t,s),e.elementType=de,e.lanes=i,e;case fe:return Qs(n,s,i,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case ce:a=10;break e;case Oe:a=9;break e;case we:a=11;break e;case Be:a=14;break e;case Te:a=16,r=null;break e}throw Error(o(130,e==null?e:typeof e,""))}return t=mt(a,n,t,s),t.elementType=e,t.type=r,t.lanes=i,t}function Ln(e,t,n,r){return e=mt(7,e,r,t),e.lanes=n,e}function Qs(e,t,n,r){return e=mt(22,e,r,t),e.elementType=fe,e.lanes=n,e.stateNode={isHidden:!1},e}function Ha(e,t,n){return e=mt(6,e,null,t),e.lanes=n,e}function Wa(e,t,n){return t=mt(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function Op(e,t,n,r,s){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=yi(0),this.expirationTimes=yi(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=yi(0),this.identifierPrefix=r,this.onRecoverableError=s,this.mutableSourceEagerHydrationData=null}function Qa(e,t,n,r,s,i,a,d,f){return e=new Op(e,t,n,d,f),t===1?(t=1,i===!0&&(t|=8)):t=0,i=mt(3,null,null,t),e.current=i,i.stateNode=e,i.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},ia(i),e}function Dp(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:re,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function Yd(e){if(!e)return Jt;e=e._reactInternals;e:{if(hn(e)!==e||e.tag!==1)throw Error(o(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(et(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(o(171))}if(e.tag===1){var n=e.type;if(et(n))return El(e,n,t)}return t}function Xd(e,t,n,r,s,i,a,d,f){return e=Qa(n,r,!0,e,s,i,a,d,f),e.context=Yd(null),n=e.current,r=Xe(),s=on(n),i=$t(r,s),i.callback=t??null,nn(n,i,s),e.current.lanes=s,dr(e,s,r),rt(e,r),e}function qs(e,t,n,r){var s=t.current,i=Xe(),a=on(s);return n=Yd(n),t.context===null?t.context=n:t.pendingContext=n,t=$t(i,a),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=nn(s,t,a),e!==null&&(Nt(e,s,a,i),Ss(e,s,a)),a}function Gs(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Jd(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function qa(e,t){Jd(e,t),(e=e.alternate)&&Jd(e,t)}function $p(){return null}var eu=typeof reportError=="function"?reportError:function(e){console.error(e)};function Ga(e){this._internalRoot=e}Ks.prototype.render=Ga.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(o(409));qs(e,t,null,null)},Ks.prototype.unmount=Ga.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;Nn(function(){qs(null,e,null,null)}),t[Pt]=null}};function Ks(e){this._internalRoot=e}Ks.prototype.unstable_scheduleHydration=function(e){if(e){var t=Oo();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Gt.length&&t!==0&&t<Gt[n].priority;n++);Gt.splice(n,0,e),n===0&&Fo(e)}};function Ka(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Zs(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function tu(){}function Fp(e,t,n,r,s){if(s){if(typeof r=="function"){var i=r;r=function(){var k=Gs(a);i.call(k)}}var a=Xd(t,r,e,0,null,!1,!1,"",tu);return e._reactRootContainer=a,e[Pt]=a.current,Nr(e.nodeType===8?e.parentNode:e),Nn(),a}for(;s=e.lastChild;)e.removeChild(s);if(typeof r=="function"){var d=r;r=function(){var k=Gs(f);d.call(k)}}var f=Qa(e,0,!1,null,null,!1,!1,"",tu);return e._reactRootContainer=f,e[Pt]=f.current,Nr(e.nodeType===8?e.parentNode:e),Nn(function(){qs(t,f,n,r)}),f}function Ys(e,t,n,r,s){var i=n._reactRootContainer;if(i){var a=i;if(typeof s=="function"){var d=s;s=function(){var f=Gs(a);d.call(f)}}qs(t,a,e,s)}else a=Fp(n,t,e,s,r);return Gs(a)}Ao=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=lr(t.pendingLanes);n!==0&&(bi(t,n|1),rt(t,Ae()),(me&6)===0&&(Zn=Ae()+500,en()))}break;case 13:Nn(function(){var r=Dt(e,1);if(r!==null){var s=Xe();Nt(r,e,1,s)}}),qa(e,1)}},xi=function(e){if(e.tag===13){var t=Dt(e,134217728);if(t!==null){var n=Xe();Nt(t,e,134217728,n)}qa(e,134217728)}},Io=function(e){if(e.tag===13){var t=on(e),n=Dt(e,t);if(n!==null){var r=Xe();Nt(n,e,t,r)}qa(e,t)}},Oo=function(){return ke},Do=function(e,t){var n=ke;try{return ke=e,t()}finally{ke=n}},pi=function(e,t,n){switch(t){case"input":if(Cn(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var s=hs(r);if(!s)throw Error(o(90));St(r),Cn(r,s)}}}break;case"textarea":Tt(e,n);break;case"select":t=n.value,t!=null&&it(e,!!n.multiple,t,!1)}},ko=Fa,No=Nn;var Bp={usingClientEntryPoint:!1,Events:[Lr,On,hs,xo,wo,Fa]},Fr={findFiberByHostInstance:mn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Up={bundleType:Fr.bundleType,version:Fr.version,rendererPackageName:Fr.rendererPackageName,rendererConfig:Fr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:H.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Co(e),e===null?null:e.stateNode},findFiberByHostInstance:Fr.findFiberByHostInstance||$p,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Xs=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Xs.isDisabled&&Xs.supportsFiber)try{Kr=Xs.inject(Up),Rt=Xs}catch{}}return st.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Bp,st.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ka(t))throw Error(o(200));return Dp(e,t,null,n)},st.createRoot=function(e,t){if(!Ka(e))throw Error(o(299));var n=!1,r="",s=eu;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(s=t.onRecoverableError)),t=Qa(e,1,!1,null,null,n,!1,r,s),e[Pt]=t.current,Nr(e.nodeType===8?e.parentNode:e),new Ga(t)},st.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(o(188)):(e=Object.keys(e).join(","),Error(o(268,e)));return e=Co(t),e=e===null?null:e.stateNode,e},st.flushSync=function(e){return Nn(e)},st.hydrate=function(e,t,n){if(!Zs(t))throw Error(o(200));return Ys(null,e,t,!0,n)},st.hydrateRoot=function(e,t,n){if(!Ka(e))throw Error(o(405));var r=n!=null&&n.hydratedSources||null,s=!1,i="",a=eu;if(n!=null&&(n.unstable_strictMode===!0&&(s=!0),n.identifierPrefix!==void 0&&(i=n.identifierPrefix),n.onRecoverableError!==void 0&&(a=n.onRecoverableError)),t=Xd(t,null,e,1,n??null,s,!1,i,a),e[Pt]=t.current,Nr(e),r)for(e=0;e<r.length;e++)n=r[e],s=n._getVersion,s=s(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,s]:t.mutableSourceEagerHydrationData.push(n,s);return new Ks(t)},st.render=function(e,t,n){if(!Zs(t))throw Error(o(200));return Ys(null,e,t,!1,n)},st.unmountComponentAtNode=function(e){if(!Zs(e))throw Error(o(40));return e._reactRootContainer?(Nn(function(){Ys(null,null,e,!1,function(){e._reactRootContainer=null,e[Pt]=null})}),!0):!1},st.unstable_batchedUpdates=Fa,st.unstable_renderSubtreeIntoContainer=function(e,t,n,r){if(!Zs(n))throw Error(o(200));if(e==null||e._reactInternals===void 0)throw Error(o(38));return Ys(e,t,n,!1,r)},st.version="18.3.1-next-f1338f8080-20240426",st}var du;function Zp(){if(du)return Xa.exports;du=1;function l(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(l)}catch(u){console.error(u)}}return l(),Xa.exports=Kp(),Xa.exports}var uu;function Yp(){if(uu)return Js;uu=1;var l=Zp();return Js.createRoot=l.createRoot,Js.hydrateRoot=l.hydrateRoot,Js}var Xp=Yp();const Jp=Eu(Xp),po="enkerli.prefs.v1",si="enkerli.theme",ro="enkerli:prefs",ai=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Lu=Object.freeze(Object.fromEntries(Object.entries(ai).map(([l,u])=>[l,u[0]]))),Wr=()=>{try{return globalThis.localStorage??null}catch{return null}};let Ur=null,ii=null;function fo(){try{const l=Wr();if(!l)return Ur?{...Ur}:{};const u=l.getItem(po),o=u?JSON.parse(u):{};return o&&typeof o=="object"&&!Array.isArray(o)?o:{}}catch{return Ur?{...Ur}:{}}}function Cu(l){var u;Ur={...l};try{(u=Wr())==null||u.setItem(po,JSON.stringify(l))}catch{}}function Ru(){try{const l=Wr(),u=l?l.getItem(si):ii;return u==="light"||u==="dark"?u:null}catch{return ii}}function ef(l){var u,o;ii=l==="light"||l==="dark"?l:null;try{ii?(u=Wr())==null||u.setItem(si,l):(o=Wr())==null||o.removeItem(si)}catch{}}let so=(()=>{var l;try{const u=new URLSearchParams(((l=globalThis.location)==null?void 0:l.search)??"").get("theme");return u==="light"||u==="dark"?u:null}catch{return null}})();const ho=(l,u)=>{var o;return((o=ai[l])==null?void 0:o.includes(u))??!1};function pn(){const l=fo(),u={...Lu};for(const c of Object.keys(ai))ho(c,l[c])&&(u[c]=l[c]);const o=Ru();return o&&(u.colorScheme=o),so&&(u.colorScheme=so),u}function zu(l={}){const u=fo(),o={};for(const[v,N]of Object.entries(l))ho(v,N)&&(u[v]=N,o[v]=N);"colorScheme"in o&&(so=null,ef(o.colorScheme)),Cu(u);const c=pn();return io(c),ju(o),c}function tf(){return zu({...Lu})}function nf(){const l=fo();if(ho("colorScheme",l.colorScheme))return!1;const u=Ru();return u?(l.colorScheme=u,Cu(l),!0):!1}const rf=l=>{var u;try{return!!((u=globalThis.matchMedia)!=null&&u.call(globalThis,l).matches)}catch{return!1}};function to(l=pn()){return l.colorScheme==="light"||l.colorScheme==="dark"?l.colorScheme:rf("(prefers-color-scheme: dark)")?"dark":"light"}function ei(l,u,o){o==null?l.removeAttribute(u):l.setAttribute(u,o)}function io(l=pn(),u=(o=>(o=globalThis.document)==null?void 0:o.documentElement)()){u&&(ei(u,"data-theme",l.colorScheme==="light"||l.colorScheme==="dark"?l.colorScheme:null),ei(u,"data-es-text-size",l.textSize==="system"?null:l.textSize),ei(u,"data-es-spacing",l.spacing==="comfortable"?null:l.spacing),ei(u,"data-es-motion",l.motion==="system"?null:l.motion))}function ju(l){var u;try{(u=globalThis.dispatchEvent)==null||u.call(globalThis,new CustomEvent(ro,{detail:{...l}}))}catch{}}let cu=!1;function sf(){nf(),io(),!(cu||typeof globalThis.addEventListener!="function")&&(cu=!0,globalThis.addEventListener("storage",l=>{l.key!==po&&l.key!==si&&l.key!==null||(io(),ju(pn()))}))}function af(l){var o;const u=()=>l(pn());return(o=globalThis.addEventListener)==null||o.call(globalThis,ro,u),()=>{var c;return(c=globalThis.removeEventListener)==null?void 0:c.call(globalThis,ro,u)}}function Mu(){sf()}const ti=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],Xn="http://www.w3.org/2000/svg",Jn={chord:{fill:"var(--es-accent)",stroke:"var(--es-accent)",width:1.5,text:"var(--es-accent-fg)",glyph:""},scale:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,text:"var(--es-fg-2)",glyph:""},tension:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,dash:"2 2",text:"var(--es-fg-2)",glyph:"•"},avoid:{fill:"var(--es-bg-sunken)",stroke:"var(--es-danger)",width:1.5,dash:"3 2",text:"var(--es-fg-muted)",glyph:"⊘"},off:{fill:"var(--es-bg)",stroke:"var(--es-border)",width:1,text:"var(--es-fg-muted)",glyph:""}};function pu({turned:l=!1,...u}){const o=of(u);if(!l)return o;const c=Math.max(...o.map(v=>v.y));return o.map(v=>({...v,x:c-v.y,y:v.x}))}function of({layout:l,rows:u,cols:o,baseMidi:c,rowStep:v,colStep:N,diagonals:y=[3,4],scale:R=null}){const z=[],O=lf(c,R);if(l==="exquis"){const[_,$]=y;for(let w=0;w<u;w++){const U=u-1-w,P=U%2;for(let A=0;A<o-P;A++){const D=A+P*.5,B=O(Math.round(U*(_+$)/2+D*($-_)));z.push({row:w,col:A,x:D,y:w*.866,midi:B,pc:(B%12+12)%12})}}return z}for(let _=0;_<u;_++){const $=l==="hex"?o-_%2:o;for(let w=0;w<$;w++){const U=l==="hex"?w+_%2*.5:w,P=l==="hex"?_*.866:_,A=O((u-1-_)*v+w*N);z.push({row:_,col:w,x:U,y:P,midi:A,pc:(A%12+12)%12})}}return z}function lf(l,u){const o=u?[...new Set([...u].map(y=>(y%12+12)%12))].sort((y,R)=>y-R):null;if(!o||!o.length)return y=>l+y;const c=o.length,v=Math.floor(l/12);let N=o.findIndex(y=>v*12+y>=l);return N=N<0?c:N,y=>{const R=N+y,z=Math.floor(R/c);return(v+z)*12+o[(R%c+c)%c]}}function _u({layout:l,rowStep:u=5,colStep:o=1,diagonals:c=[3,4]}){return l==="exquis"?Math.max(c[1],c[0]+1)/Math.max(1,c[1]-c[0]):Math.ceil(u/Math.max(1,o))+(l==="hex"?1:0)}const Vr={"chromatic-square":{name:"Chromatic square",hint:"rows a fourth apart",layout:"square",rowStep:5,colStep:1},exquis:{name:"Exquis",hint:"a semitone across, thirds up",layout:"exquis",diagonals:[3,4]},"scale-square":{name:"Scale square",hint:"the set’s notes in order, rows three notes apart",layout:"square",rowStep:3,colStep:1,inSet:!0},"scale-hex":{name:"Scale hex",hint:"the set’s notes in order, thirds of the set up",layout:"exquis",diagonals:[2,3],inSet:!0}},fu=55,ao=44,df=18,mo=.1,Tu=600,Pu=l=>l==="square"?.92:.95;function Au(l,u,o=mo){const c=Pu(l.layout),v=c*u/fu-2*o,N=u>=Tu,y=Math.min(df,N?Math.ceil(v):Math.min(Math.round(u/64),Math.floor(v))),R=Math.max(_u(l),y),z=u/(R+2*o),O=N?Math.min(z,fu/c):z;return{cols:R,unit:O,px:c*O}}function uf(l,u,o=mo){const c=Object.keys(Vr),v=Math.max(0,c.indexOf(l)),N=[...c.slice(v),...c.slice(0,v)].map(y=>({id:y,...Au(Vr[y],u,o)}));return N.find(y=>y.px>=ao)??N.reduce((y,R)=>R.px>y.px?R:y)}function cf(l,u,o,c){const v=[];for(let N=0;N<6;N++){const y=Math.PI/3*N+(c?0:Math.PI/6);v.push(`${l+o*Math.cos(y)},${u+o*Math.sin(y)}`)}return v.join(" ")}let pf=0;function ff(l,u={}){const o=`pads${++pf}`,c={layout:"hex",rows:7,cols:6,baseMidi:48,rowStep:5,colStep:2,highlight:new Set,highlight2:new Set,labels:"note",names:null,cellSize:44,onTap:null,colorByPc:!1,roles:null,now:new Set,pads:null,fit:!1,turned:!1,set:null,scale:null,onNote:null,onLayout:null,label:null,...u.pads?{rows:5}:{},...u};c.highlight=new Set(c.highlight),c.highlight2=new Set(c.highlight2),c.now=new Set(c.now);const v=document.createElementNS(Xn,"svg");v.setAttribute("role","group"),l.replaceChildren(v);const N=new Map;let y=[],R=[],z=-1,O=0,_=0,$=0,w=null,U=!0,P=!1;const A=()=>!!(c.onTap||c.onNote),D=()=>!!(c.pads||c.fit),B=document.createElementNS(Xn,"path");B.setAttribute("class","es-pg-ring"),B.setAttribute("aria-hidden","true");function V(){var te;if(!D())return{...c};_=l.clientWidth||360;const g=c.margin??mo,E=c.pads?uf(c.pads,_,g):{id:null,...Au(c,_,g)},F=E.id?Vr[E.id]:{},G={...c,...F,scale:F.inSet?((te=c.set)==null?void 0:te.pcs)??null:E.id?null:c.scale,cols:E.cols,cellSize:E.unit,margin:g};for(;G.cols>_u(G)&&Math.max(...pu(G).map(Q=>Q.midi))>127;)G.cols--;return $=E.px,w={wanted:c.pads,shown:E.id,cols:G.cols,px:E.px},G}function ue(){const g=Vr[w.shown],E=Vr[c.pads];return`${w.shown===c.pads||!E?"":`${E.name} needs more room than there is here, so the pads show ${g.name} instead. `}${g.name}: ${g.hint}.`}function H(){var Et,Ut,er,tr,Cn;const g=(Et=v.ownerDocument)==null?void 0:Et.activeElement,E=!!g&&g!==v&&v.contains(g),F=y[z],G=V();y=pu(G),R=[];const te=c.set?new Set(c.set.pcs):null;v.setAttribute("aria-label",c.label??(c.set?`Pads, ${c.set.name??[...te].map(Ne=>ti[Ne]).join(", ")} on ${ti[c.set.tonic]} marked`:"Pitch grid")),v.classList.toggle("es-pg-plays",!!c.onNote);const Q=G.cellSize,ae=Math.max(...y.map(Ne=>Ne.x))+1,xe=Math.max(...y.map(Ne=>Ne.y))+1,je=G.margin??.6;v.setAttribute("viewBox",`-${Q*je} -${Q*je} ${ae*Q+Q*2*je} ${xe*Q+Q*2*je}`),v.style.width=D()?"100%":`${ae*Q}px`,v.style.maxWidth=D()&&_>=Tu?`${Math.ceil(ae*Q+Q*2*je)}px`:"",v.style.marginInline=D()?"auto":"",v.style.height=D()?"auto":"",v.style.display=D()?"block":"";const St=[];for(const Ne of y){const gt=Ne.x*Q+Q/2,Lt=Ne.y*Q+Q/2,it=c.highlight.has(Ne.pc),Ct=c.highlight2.has(Ne.pc),nr=G.layout!=="square",Tt=!!te&&!te.has(Ne.pc),Vt=Tt?Math.min(1,Math.max(.8,ao/(Pu(G.layout)*Q))):1,he=nr?document.createElementNS(Xn,"polygon"):document.createElementNS(Xn,"rect");nr?he.setAttribute("points",cf(gt,Lt,Q*.55*Vt,G.turned)):(he.setAttribute("x",gt-Q*.46*Vt),he.setAttribute("y",Lt-Q*.46*Vt),he.setAttribute("width",Q*.92*Vt),he.setAttribute("height",Q*.92*Vt),he.setAttribute("rx",Q*.18));const fn=((Ut=c.roles)==null?void 0:Ut.get(Ne.pc))??null;if(te){const ge=Ne.pc===c.set.tonic;he.setAttribute("fill",Tt?"var(--es-bg)":ge?"var(--es-accent)":"var(--es-bg-raised)"),he.setAttribute("stroke",Tt?"var(--es-border-strong)":ge?"var(--es-accent)":"var(--es-fg-2)"),he.setAttribute("stroke-width",Tt?"1":"2"),Tt&&he.setAttribute("stroke-dasharray","4 3")}else if(c.roles){const ge=Jn[fn]??Jn.off;he.setAttribute("fill",ge.fill),he.setAttribute("stroke",ge.stroke),he.setAttribute("stroke-width",String(ge.width)),ge.dash&&he.setAttribute("stroke-dasharray",ge.dash)}else c.colorByPc?(he.setAttribute("fill",`var(--es-pc-pad-${Ne.pc})`),he.setAttribute("stroke",it||Ct?"var(--es-fg)":"var(--es-border-strong)"),he.setAttribute("stroke-width",it||Ct?"3":"1")):(he.setAttribute("fill",it?"var(--es-dim-breath)":Ct?"var(--es-dim-pressure)":"var(--es-bg-raised)"),he.setAttribute("stroke",it||Ct?"var(--es-border-strong)":"var(--es-border)"),he.setAttribute("stroke-width","1"));if(c.now.has(Ne.pc)&&he.classList.add("es-pg-now"),he.dataset.midi=String(Ne.midi),he.dataset.cell=`${Ne.row},${Ne.col}`,A()&&(he.setAttribute("role","button"),he.setAttribute("tabindex","-1"),he.setAttribute("aria-label",L(Ne)),c.onTap&&he.setAttribute("aria-pressed",String(it||Ct)),he.style.cursor="pointer"),R.push(he),St.push(he),c.labels!=="none"&&!Tt){const ge=document.createElementNS(Xn,"text");ge.setAttribute("x",gt),ge.setAttribute("y",Lt),ge.setAttribute("text-anchor","middle"),ge.setAttribute("dominant-baseline","central"),ge.setAttribute("font-size",String(Q*.32)),ge.setAttribute("font-family","var(--es-font-sans)"),ge.setAttribute("fill",te?Ne.pc===c.set.tonic?"var(--es-accent-fg)":"var(--es-fg)":c.roles?(Jn[fn]??Jn.off).text:c.colorByPc?`var(--es-pc-pad-ink-${Ne.pc})`:it||Ct?"var(--es-accent-fg)":"var(--es-fg-2)"),ge.setAttribute("pointer-events","none"),ge.textContent=C(Ne),St.push(ge)}const Ht=c.roles&&!te?(Jn[fn]??Jn.off).glyph:"";if(Ht){const ge=document.createElementNS(Xn,"text");ge.setAttribute("x",gt+Q*.28),ge.setAttribute("y",Lt-Q*.24),ge.setAttribute("text-anchor","middle"),ge.setAttribute("dominant-baseline","central"),ge.setAttribute("font-size",String(Q*.26)),ge.setAttribute("fill",Ht==="⊘"?"var(--es-danger)":"var(--es-fg-muted)"),ge.setAttribute("pointer-events","none"),ge.textContent=Ht,St.push(ge)}}if(v.replaceChildren(...St,B),A()){const Ne=F?y.findIndex(gt=>gt.row===F.row&&gt.col===F.col):-1;z=Ne>=0?Ne:ie(),(er=R[z])==null||er.setAttribute("tabindex","0"),E&&((tr=R[z])==null||tr.focus())}se(),ye(),w&&c.pads&&((Cn=c.onLayout)==null||Cn.call(c,{...w,words:ue()}))}function ie(){return c.set?Math.max(0,y.reduce((g,E,F)=>E.pc===c.set.tonic&&(g<0||E.midi<y[g].midi)?F:g,-1)):0}const re=g=>R.indexOf(g);function se(){const g=new Set([...N.values()].map(E=>`${E.row},${E.col}`));for(const E of R)E.classList.toggle("es-pg-held",g.has(E.dataset.cell))}function ye(){var ae;const g=U&&R.includes(document.activeElement)?document.activeElement:null;if(!g){B.removeAttribute("d");return}const E=((ae=g.getAttribute("points"))==null?void 0:ae.split(" ").map(xe=>xe.split(",").map(Number)))??(()=>{const[xe,je,St,Et]=["x","y","width","height"].map(Ut=>Number(g.getAttribute(Ut)));return[[xe,je],[xe+St,je],[xe+St,je+Et],[xe,je+Et]]})(),F=E.reduce((xe,je)=>xe+je[0],0)/E.length,G=E.reduce((xe,je)=>xe+je[1],0)/E.length,te=Math.max(...E.map(([xe,je])=>Math.hypot(xe-F,je-G))),Q=(te+5)/te;B.setAttribute("d",`M${E.map(([xe,je])=>`${F+(xe-F)*Q} ${G+(je-G)*Q}`).join("L")}Z`)}function Se(g,E,F){var G;ce(g),N.set(g,E),se(),(G=c.onNote)==null||G.call(c,{type:"on",id:`${o}-${g}`,pitch:E.midi,press:F,timbre:.5})}function ce(g){var F;const E=N.get(g);E&&(N.delete(g),se(),(F=c.onNote)==null||F.call(c,{type:"off",id:`${o}-${g}`,pitch:E.midi,press:0,timbre:.5}),N.size||h())}function Oe(g){var E;g<0||g===z||!R[g]||((E=R[z])==null||E.setAttribute("tabindex","-1"),z=g,R[g].setAttribute("tabindex","0"),R[g].focus())}const we=g=>c.turned?g.y:g.x;function be(g,E){let F=-1;return y.forEach((G,te)=>{if(G.row!==g.row+E)return;const Q=Math.abs(we(G)-O),ae=F<0?1/0:Math.abs(we(y[F])-O);Q<ae+1e-9&&(F=te)}),F}const de=g=>y.reduce((E,F,G)=>g*F.midi>g*y[E].midi?G:E,0);v.addEventListener("keydown",g=>{var Q;const E=re(g.target);if(E<0||!A()||g.altKey||g.ctrlKey||g.metaKey)return;U=!0;const F=y[E],G=c.turned?{ArrowLeft:"ArrowDown",ArrowRight:"ArrowUp",ArrowUp:"ArrowLeft",ArrowDown:"ArrowRight"}[g.key]??g.key:g.key,te={ArrowLeft:()=>{var ae;return((ae=y[E-1])==null?void 0:ae.row)===F.row?E-1:E},ArrowRight:()=>{var ae;return((ae=y[E+1])==null?void 0:ae.row)===F.row?E+1:E},ArrowUp:()=>be(F,-1),ArrowDown:()=>be(F,1),Home:()=>de(-1),End:()=>de(1)}[G];te?(g.preventDefault(),P=G==="ArrowUp"||G==="ArrowDown",Oe(te()),P=!1,ye()):(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),c.onNote&&!g.repeat&&!N.has("key")&&Se("key",F,.6),(Q=c.onTap)==null||Q.call(c,F))}),v.addEventListener("keyup",g=>{(g.key==="Enter"||g.key===" ")&&ce("key")});const Be=g=>{var F;const E=re(g.target);E<0||(E!==z&&((F=R[z])==null||F.setAttribute("tabindex","-1"),z=E,R[E].setAttribute("tabindex","0")),P||(O=we(y[E])),ye())},Te=()=>{ce("key"),U=!0,B.removeAttribute("d")};l.addEventListener("focusin",Be),l.addEventListener("focusout",Te);let fe=-1/0,p=null;v.addEventListener("pointerdown",g=>{var F;U=!1;const E=re(g.target);if(!(E<0||g.button>0||!c.onNote)){fe=performance.now(),p=y[E];try{(F=v.setPointerCapture)==null||F.call(v,g.pointerId)}catch{}Se(`p${g.pointerId}`,y[E],g.pointerType==="pen"&&g.pressure>0?g.pressure:.6)}});for(const g of["pointerup","pointercancel","lostpointercapture"])v.addEventListener(g,E=>{fe=performance.now(),ce(`p${E.pointerId}`)});v.addEventListener("click",g=>{var F;const E=y[re(g.target)]??p;p=null,E&&((F=c.onTap)==null||F.call(c,E),c.onNote&&performance.now()-fe>500&&(Se("press",E,.6),setTimeout(()=>ce("press"),400)))});function L(g){var te,Q;const E=Math.floor(g.midi/12)-1,F=((te=c.names)==null?void 0:te.get(g.pc))??ti[g.pc];if(c.set)return`${F}${E}, ${g.pc===c.set.tonic?"the tonic":new Set(c.set.pcs).has(g.pc)?"in the set":"outside the set"}`;const G=(Q=c.roles)==null?void 0:Q.get(g.pc);return G?`${F}${E}, ${G} tone`:`${F}${E}`}function C(g){var E;return c.labels==="midi"?String(g.midi):(E=c.names)!=null&&E.has(g.pc)?c.names.get(g.pc):c.labels==="pc"?String(g.pc):ti[g.pc]}function h(){if(!D()||N.size)return;const g=l.clientWidth;g&&(Math.abs(g-_)>20||g<_&&$*g/_<ao)&&H()}const S=typeof ResizeObserver=="function"?new ResizeObserver(h):null;return S==null||S.observe(l),H(),{el:v,get layout(){return w&&{...w}},update(g){Object.assign(c,g),g.highlight!==void 0&&(c.highlight=new Set(g.highlight)),g.highlight2!==void 0&&(c.highlight2=new Set(g.highlight2)),g.now!==void 0&&(c.now=new Set(g.now)),H()},destroy(){S==null||S.disconnect();for(const g of[...N.keys()])ce(g);l.removeEventListener("focusin",Be),l.removeEventListener("focusout",Te),v.remove()}}}let hf=0;function mf(l,u={}){const o={label:"",showLabel:!1,oneRow:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...u},c=`es-seg-${++hf}`,v=document.createElement("div");v.className="es-seg-field";const N=document.createElement("span");N.id=c;const y=document.createElement("div");y.className="es-seg",y.setAttribute("role","radiogroup"),y.setAttribute("aria-labelledby",c),v.append(N,y),y.addEventListener("scroll",()=>_(),{passive:!0});const R=typeof ResizeObserver=="function"?new ResizeObserver(()=>$()):null;R==null||R.observe(y),l.replaceChildren(v);const z=()=>o.options.map(P=>typeof P=="object"?P:{value:P,label:String(P)});let O=[];function _(){if(!o.oneRow)return;const P=y.scrollLeft>1,A=y.scrollLeft+y.clientWidth<y.scrollWidth-1;y.dataset.more=P&&A?"both":P?"left":A?"right":""}function $(){var A;if(!o.oneRow)return;const P=(A=O.find(D=>D.checked))==null?void 0:A.parentElement;if(P&&y.scrollWidth>y.clientWidth){const D=P.offsetLeft-28,B=P.offsetLeft+P.offsetWidth+28;D<y.scrollLeft?y.scrollLeft=D:B>y.scrollLeft+y.clientWidth&&(y.scrollLeft=B-y.clientWidth)}_()}function w(){O=z().map((P,A)=>{const D=document.createElement("label");D.className="es-seg-item";const B=document.createElement("input");B.type="radio",B.name=c,B.value=String(A);const V=document.createElement("span");return V.className="es-seg-face",V.textContent=P.label??String(P.value),P.title&&(D.title=P.title),B.addEventListener("change",()=>{var ue;!B.checked||P.value===o.value||(o.value=P.value,$(),(ue=o.onChange)==null||ue.call(o,o.value))}),D.append(B,V),B}),y.replaceChildren(...O.map(P=>P.parentElement))}function U(){v.hidden=!!o.hidden,N.textContent=o.label,N.className=o.showLabel?"es-seg-label":"es-sr-only",o.disabled?y.setAttribute("aria-disabled","true"):y.removeAttribute("aria-disabled"),y.classList.toggle("es-one-row",!!o.oneRow),z().forEach((P,A)=>{O[A].checked=P.value===o.value,O[A].disabled=!!(o.disabled||P.disabled)}),$()}return w(),U(),{el:v,get value(){return o.value},update(P){var D;const A=O.indexOf(document.activeElement);Object.assign(o,P),P.options&&w(),U(),P.options&&A>=0&&((D=O.find(B=>B.checked)??O[0])==null||D.focus())},destroy(){R==null||R.disconnect(),v.remove()}}}const hu=(l,u)=>l===u||typeof l=="object"&&typeof u=="object"&&l!==null&&u!==null&&mu(l)===mu(u),mu=l=>{try{return JSON.stringify(l,(u,o)=>typeof o=="function"?String(o):o)}catch{return NaN}};function gf({createElement:l,useRef:u,useLayoutEffect:o}){return(c,v="div")=>function({hostProps:y,handle:R,...z}){const O=u(null),_=u(null),$=u(z),w=u({}),U=u({});$.current=z;const P=A=>{var B;const D={};for(const[V,ue]of Object.entries(A))typeof ue=="function"?((B=U.current)[V]??(B[V]=(...H)=>{var ie,re;return(re=(ie=$.current)[V])==null?void 0:re.call(ie,...H)}),D[V]=U.current[V]):ue!==void 0&&(D[V]=ue);return D};return o(()=>{const A=P($.current);return w.current=A,_.current=c(O.current,A),R&&(R.current=_.current),()=>{var D,B;(D=_.current)==null||D.destroy(),_.current=null,R&&(R.current=null),(B=O.current)==null||B.replaceChildren()}},[]),o(()=>{if(!_.current)return;const A=P(z),D={};for(const B of Object.keys(A))hu(A[B],w.current[B])||(D[B]=A[B]);"value"in A&&!("value"in D)&&"value"in _.current&&!hu(_.current.value,A.value)&&(D.value=A.value),w.current=A,Object.keys(D).length&&_.current.update(D)}),l(v,{...y,ref:O})}}const vf="enkerli-suite",yf=1,bf=["ratio","percent","count","semitone","cents","pc","pc-mask","rhythm-mask","bpm","ms","hz","db","bool","enum"];function xf(){var u,o;return((o=(u=globalThis.crypto)==null?void 0:u.randomUUID)==null?void 0:o.call(u))??`msg${Date.now().toString(36)}-${Math.floor(Math.random()*1e9).toString(36)}`}function wf(){return new Date().toISOString().replace(/\.\d{3}Z$/,"Z")}function kf(l,u,o,c={}){return{protocol:vf,v:yf,id:c.id??xf(),from:l,to:c.to??"*",sentAt:c.sentAt??wf(),type:u,body:o}}new Set(bf);let Nf=null;function Sf(l){return typeof BroadcastChannel>"u"?null:Nf??(Nf=new BroadcastChannel(l))}function Ef({pcs:l,symbol:u,root:o}){const c=[...l].reduce((v,N)=>v|1<<(N%12+12)%12,0);return kf("chord-dictionary","chord",{pcs:c,...u?{symbol:u}:{},...Number.isInteger(o)?{root:o}:{}},{to:"*"})}function Lf(l,u="enkerli-workspace"){const o=Sf(u);return o?(o.postMessage(Ef(l)),!0):!1}const Cf=`/**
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
/* On the narrowest phones the Library chip is its icon and count, so the three stay on one row; its name is still read. */
@media (max-width: 360px) { .es-cluster .lib-word { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }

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
`,Rf={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`},zf="mtilt:first-sounds:seen",Iu="mtilt:first-sounds:nudge-closed",jf=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,Ou=()=>{try{return globalThis.localStorage??null}catch{return null}};function Mf(l,u=Ou()){if(!l||!/^https?:$/.test(l.protocol)||!jf.test(l.hostname))return null;const o=l.pathname.indexOf("/apps/");if(o<0||l.pathname.slice(o).startsWith("/apps/first-sounds/"))return null;try{if(u!=null&&u.getItem(zf)||u!=null&&u.getItem(Iu))return null}catch{}return l.pathname.slice(0,o)+"/apps/first-sounds/"}function _f(l,{location:u=globalThis.location,store:o=Ou()}={}){const c=Mf(u,o);if(!c||!l||!globalThis.document)return null;const v=document.createElement("span");v.className="es-first-run",v.style.cssText="display:inline-flex;align-items:center;gap:2px";const N=document.createElement("a");N.className="es-btn es-small",N.href=c,N.textContent="New here? First sounds",N.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";const y=document.createElement("button");return y.type="button",y.className="es-btn es-small",y.textContent="×",y.setAttribute("aria-label","Hide the First sounds link"),y.addEventListener("click",()=>{try{o==null||o.setItem(Iu,new Date().toISOString().slice(0,10))}catch{}v.remove()}),v.append(N,y),l.appendChild(v),v}const Tf={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},gu={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."};let Pf=0;const Du='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',Af='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function pe(l,u,o){const c=document.createElement(l);return u&&(c.className=u),o!=null&&(c.innerHTML=o),c}function vu({label:l,kind:u,ports:o,selectedId:c,sysex:v,noneOption:N,onSelect:y}){const R=o.some(w=>w.id===c),z=o.length>0&&(N?R:!0),O=pe("div","es-device-select");O.dataset.state=o.length?z?"connected":"available":"empty";const _=pe("div","es-device-select-head");_.append(pe("span","es-device-icon",Du),Object.assign(pe("span","es-device-name"),{textContent:l}));const $=pe("span","es-device-status");if($.append(pe("span","es-device-led")),$.append(document.createTextNode(o.length&&z?v?"Connected · SysEx":"Connected":"None")),_.append($),O.append(_),o.length){const w=pe("select","es-control");w.setAttribute("aria-label",l);const U=(P,A)=>Object.assign(document.createElement("option"),{textContent:P,value:A});N&&w.append(U(N,""));for(const P of o)w.append(U(P.name,P.id));w.value=R?c:"",w.addEventListener("change",()=>y==null?void 0:y(w.value||null)),O.append(w)}else O.append(pe("div","es-device-empty",`No ${u==="in"?"input":"output"} — connect a device`));return O}function If(l,{onColorScheme:u,onSpacing:o}={}){var ue;const c=`es-display-panel-${l}`,v=pe("div","pop-anchor es-display"),N=pe("button","es-btn es-small es-display-toggle");N.id="display-toggle",N.type="button",N.setAttribute("aria-expanded","false"),N.setAttribute("aria-controls",c),N.innerHTML='<span class="glyph" aria-hidden="true">◐</span>Display and play';const y=pe("div","es-popover es-prefs");y.id=c,y.hidden=!0,y.setAttribute("role","group"),y.setAttribute("aria-labelledby",`${c}-title`);const R=pe("div","pop-head"),z=pe("span","es-eyebrow es-prefs-title");z.id=`${c}-title`,z.textContent="Display and play",R.append(z),y.append(R);const O={};for(const[H,ie]of Object.entries(ai)){const re=Tf[H],se=pe("fieldset","es-prefs-field"),ye=pe("legend","es-prefs-legend");ye.textContent=re.legend,se.append(ye);const Se=pe("div","es-prefs-choices");O[H]={};for(const ce of ie){const Oe=pe("label","es-prefs-choice"),we=pe("input");we.type="radio",we.name=`es-pref-${H}-${l}`,we.value=ce,we.addEventListener("change",()=>{we.checked&&(zu({[H]:ce}),U(),H==="colorScheme"&&(u==null||u(to())),H==="spacing"&&(o==null||o(ce)))});const be=pe("span","es-prefs-choice-text");be.textContent=re[ce],Oe.append(we,be),Se.append(Oe),O[H][ce]={input:we,text:be}}if(se.append(Se),gu[H]){const ce=pe("p","es-prefs-hint");ce.id=`${c}-${H}-hint`,ce.textContent=gu[H],se.setAttribute("aria-describedby",ce.id),se.append(ce)}y.append(se)}const _=pe("div","es-prefs-foot"),$=pe("p","es-prefs-note");$.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";const w=pe("button","es-btn es-small es-prefs-reset");w.type="button",w.textContent="Reset to System",w.addEventListener("click",()=>{const H=pn(),ie=tf();U(),H.colorScheme!==ie.colorScheme&&(u==null||u(to())),H.spacing!==ie.spacing&&(o==null||o(ie.spacing))}),_.append($,w),y.append(_),v.append(N,y);function U(){const H=pn();for(const[re,se]of Object.entries(O))for(const[ye,{input:Se}]of Object.entries(se))Se.checked=H[re]===ye;const ie=O.colorScheme.system.text;ie.textContent=`System (${to({...H,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function P(){var ye,Se,ce;y.style.left="0",y.style.right="auto";const H=(ye=y.getBoundingClientRect)==null?void 0:ye.call(y),ie=globalThis.innerWidth||((ce=(Se=globalThis.document)==null?void 0:Se.documentElement)==null?void 0:ce.clientWidth)||0;if(!H||!ie||!H.width)return;const re=8;let se=0;H.right>ie-re&&(se=ie-re-H.right),H.left+se<re&&(se=re-H.left),se&&(y.style.left=`${se}px`)}function A(){U(),y.hidden=!1,N.setAttribute("aria-expanded","true"),P()}function D({focus:H=!0}={}){y.hidden||(y.hidden=!0,N.setAttribute("aria-expanded","false"),H&&N.focus())}N.addEventListener("click",()=>y.hidden?A():D({focus:!1})),v.addEventListener("focusout",H=>{!y.hidden&&H.relatedTarget&&!v.contains(H.relatedTarget)&&D({focus:!1})});const B=af(()=>U()),V=()=>{y.hidden||P()};return(ue=globalThis.addEventListener)==null||ue.call(globalThis,"resize",V),U(),{anchor:v,isOpen:()=>!y.hidden,open:A,close:D,sync:U,destroy(){var H;B(),(H=globalThis.removeEventListener)==null||H.call(globalThis,"resize",V)}}}function Of(l,u={}){let o={...u};const c=++Pf,v=pe("div","es-cluster");v.setAttribute("role","group"),v.setAttribute("aria-label","Global controls"),l.appendChild(v),_f(l);let N=null;const y=()=>{N==null||N.remove(),N=null},R=If(c,{onColorScheme:w=>{var U;return(U=o.onThemeChange)==null?void 0:U.call(o,w)},onSpacing:w=>z(w)});v.append(R.anchor);function z(w,U=!1){const P=o.densityTarget;P&&(w==="compact"?P.classList.add("es-dense"):U||P.classList.remove("es-dense"))}z(pn().spacing,!0);const O=w=>{N&&!v.contains(w.target)&&y(),R.isOpen()&&!R.anchor.contains(w.target)&&R.close({focus:!1})},_=w=>{var U;if(w.key==="Escape"&&(y(),R.isOpen())){const P=R.anchor.contains((U=globalThis.document)==null?void 0:U.activeElement);R.close({focus:P})}};document.addEventListener("mousedown",O,!0),document.addEventListener("keydown",_);function $(){y();for(const w of[...v.children])w!==R.anchor&&w.remove();if(o.midi){const w=o.midi,U=w.inputs??null,P=w.outputs??null,A=((U==null?void 0:U.length)??0)+((P==null?void 0:P.length)??0),D=w.native?"connected":w.unavailable?"unavailable":A>0?"connected":"none",B=pe("div","pop-anchor"),V=pe("button","es-btn es-small midi-chip");V.id="midi-chip",V.dataset.state=D,V.title="MIDI devices",V.setAttribute("aria-haspopup","dialog"),V.setAttribute("aria-expanded","false"),V.innerHTML=`<span class="midi-led"></span>${Du}${w.native?"MIDI · native":w.unavailable?"No Web MIDI":`MIDI · ${A}`}`,V.addEventListener("click",()=>{var re;if(N){y(),V.setAttribute("aria-expanded","false");return}N=pe("div","es-popover"),N.setAttribute("role","dialog"),N.setAttribute("aria-label","MIDI devices");const ue=pe("div","pop-head");ue.append(pe("span","es-eyebrow","MIDI Devices")),w.badge&&ue.append(pe("span","feat-badge standalone",w.badge)),N.append(ue);const H=pe("div","es-device-bar");if(w.native)H.append(pe("div","es-device-empty","MIDI is handled by the app itself — choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(w.unavailable){const se=pe("div","es-device-empty","MIDI unavailable — use Chrome, Edge or Brave");se.style.borderColor="var(--es-danger)",H.append(se)}else U&&H.append(vu({label:"MIDI In",kind:"in",ports:U,selectedId:w.selectedInId,sysex:w.sysex,onSelect:w.onSelectIn})),P&&H.append(vu({label:"MIDI Out",kind:"out",ports:P,selectedId:w.selectedOutId,sysex:w.sysex,noneOption:w.noneOption,onSelect:w.onSelectOut}));N.append(H),B.append(N);const ie=(re=N.getBoundingClientRect)==null?void 0:re.call(N);ie&&ie.left<8&&(N.style.right="auto",N.style.left="0"),V.setAttribute("aria-expanded","true")}),B.append(V),v.append(B)}if(o.library){const w=pe("button","es-btn es-small");w.id="library-toggle",w.title="Your saved things",w.setAttribute("aria-haspopup","dialog"),w.innerHTML=`${Af}<span class="lib-word">Library</span>${o.library.count!=null?`<span class="lib-count-badge">${o.library.count}</span>`:""}`,w.addEventListener("click",()=>{var U,P;return(P=(U=o.library).onToggle)==null?void 0:P.call(U)}),v.append(w)}if(o.build){const w=pe("span","es-btn es-small es-build-chip");w.id="build-chip",w.title="Build id",w.setAttribute("aria-label",`Build ${o.build}`),w.style.cursor="default",w.style.pointerEvents="none",w.style.opacity="0.75",w.textContent=o.build,v.append(w)}}return $(),{root:v,update(w={}){o={...o,...w},$()},destroy(){R.destroy(),document.removeEventListener("mousedown",O,!0),document.removeEventListener("keydown",_),v.remove()}}}function Df(l=globalThis){return!!(l.__ENKERLI__&&typeof l.__ENKERLI__=="object"&&Object.keys(l.__ENKERLI__).length)||!!l.__ENKERLI_SHELL__}const $f=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),Ff={play:"Play",study:"Study"},Bf=`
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
`;function oe(l,u,o){const c=document.createElement(l);return u&&(c.className=u),o!=null&&(c.textContent=o),c}function Uf(l){if(l.getElementById("mtf-styles"))return;const u=l.createElement("style");u.id="mtf-styles",u.textContent=Cf+`
`+Bf,l.head.appendChild(u)}function Vf(l={}){const u=globalThis.document,o={...$f[l.app]??{name:l.app,kind:"",side:"play",icon:l.app},...Hf(l,["name","kind","side"])},c=l.shell??Df();Uf(u);try{Mu()}catch{}const v=oe("div","mtf es-app");v.dataset.app=l.app,v.dataset.side=o.side,v.dataset.context=c?"shell":"site";const N=oe("header","mtf-head es-shellbar"),y=oe("div","brand"),R=oe("span","mtf-icon");R.setAttribute("aria-hidden","true"),R.innerHTML=Rf[o.icon]??"";const z=oe("div"),O=oe("h1","nm",o.name);O.style.margin="0",z.append(O,oe("div","k",[o.kind,Ff[o.side]].filter(Boolean).join(" · "))),y.append(R,z);const _=oe("div","mtf-current");_.setAttribute("aria-label","Now open");const $=oe("span","mtf-cur-label"),w=oe("span","mtf-dot");w.hidden=!0,w.title="Changed since you chose it",w.setAttribute("role","img"),w.setAttribute("aria-label","changed");const U=oe("span","mtf-cur-detail");_.append($,w,U);const P=oe("div","mtf-slot"),A=oe("div","mtf-cont");A.hidden=!0;const D=oe("button","es-btn","Continue with…");D.type="button",D.setAttribute("aria-haspopup","true"),D.setAttribute("aria-expanded","false");const B=oe("div","mtf-menu");B.hidden=!0,B.setAttribute("role","group"),B.setAttribute("aria-label","Continue with another piece");const V=`mtf-menu-${l.app}`;B.id=V,D.setAttribute("aria-controls",V),A.append(D,B);const ue=oe("div","mtf-cluster");N.append(y,_,P,A,ue);const H=oe("div","mtf-status");H.setAttribute("role","group"),H.setAttribute("aria-label","Where sound and time come from");const ie=oe("main","mtf-body");ie.id="mtf-body";const re=oe("footer","mtf-foot"),se=oe("p","mtf-msg");se.setAttribute("role","status"),se.setAttribute("aria-live","polite"),se.dataset.idle=l.idle??"";const ye=oe("div","mtf-actions");if(re.append(se,ye),v.append(N,H,ie,re),l.content)ie.append(l.content);else for(const p of[...u.body.childNodes])p.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(p.tagName)||ie.append(p);u.body.prepend(v);for(const p of ie.querySelectorAll("h1"))p.closest(".mtf-keep-h1")||(p.setAttribute("role","heading"),p.setAttribute("aria-level","2"));let Se=null;try{Se=Of(ue,{midi:l.midi??null,library:l.library??null,densityTarget:v})}catch{}let ce=[];const Oe=p=>{B.hidden=!0,D.setAttribute("aria-expanded","false"),p&&D.focus()};D.addEventListener("click",()=>{var p;if(!B.hidden)return Oe(!1);we(),B.hidden=!1,D.setAttribute("aria-expanded","true"),(p=B.querySelector("button:not(:disabled)"))==null||p.focus()}),B.addEventListener("keydown",p=>{var h,S;const L=[...B.querySelectorAll("button:not(:disabled)")],C=L.indexOf(u.activeElement);p.key==="Escape"?(p.preventDefault(),Oe(!0)):p.key==="ArrowDown"?(p.preventDefault(),(h=L[(C+1)%L.length])==null||h.focus()):p.key==="ArrowUp"&&(p.preventDefault(),(S=L[(C-1+L.length)%L.length])==null||S.focus())}),u.addEventListener("mousedown",p=>{!B.hidden&&!A.contains(p.target)&&Oe(!1)},!0);function we(){B.replaceChildren();for(const p of ce){const L=typeof p.unavailable=="function"?p.unavailable():p.unavailable,C=oe("button","es-btn");C.type="button";const h=c&&p.shellLabel?p.shellLabel:p.label;C.append(oe("span",null,h));const S=L||(c?p.shellNote??p.note:p.note);S&&C.append(oe("small",null,S)),C.disabled=!!L,C.addEventListener("click",async()=>{Oe(!0);try{const g=await p.run();g!=null&&g.text&&fe.confirm(g.text)}catch(g){fe.say((g==null?void 0:g.message)||String(g))}}),B.append(C)}}const be=-60;let de=null;const Be=p=>p<=be?"silent":`${p<-.5?"−":""}${Math.abs(Math.round(p))} dB`;function Te(){if(!de)return;const p=H.querySelector(".it[data-key=input]");p?p.after(de):H.prepend(de)}const fe={root:v,head:N,slot:P,body:ie,status:H,foot:re,shell:c,cluster:Se,setCurrent({label:p="",detail:L="",changed:C=!1}={}){$.textContent=p,U.textContent=L,w.hidden=!C},setStatus(p={}){H.replaceChildren();for(const[L,C]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){const h=p[L];if(h==null||h==="")continue;const S=typeof h=="string"?{text:h}:h,g=oe(S.open?"button":"span","it");if(S.open&&(g.type="button",g.addEventListener("click",S.open)),S.on!=null){const E=oe("span","led"+(S.on?" on":""));E.setAttribute("aria-hidden","true"),g.append(E)}(C||S.word)&&g.append(oe("b",null,S.word??C)),g.append(oe("span",null,S.text)),g.dataset.key=L,H.append(g)}Te()},setLevel(p){if(p==null){de==null||de.remove(),de=null;return}if(!de){de=oe("span","it mtf-level"),de.setAttribute("role","meter"),de.setAttribute("aria-label","Input level"),de.setAttribute("aria-valuemin",String(be)),de.setAttribute("aria-valuemax","0");const E=oe("span","bar");E.setAttribute("aria-hidden","true"),E.append(oe("span","rms"),oe("span","pk")),de.append(oe("b",null,"Level"),E,oe("span","v")),Te()}const L=Number.isFinite(p.peak)?Math.min(0,p.peak):be,C=Number.isFinite(p.rms)?Math.min(L,p.rms):L,h=E=>`${Math.max(0,E-be)/-be*100}%`;de.querySelector(".rms").style.width=h(C),de.querySelector(".pk").style.left=h(L);const S=L>-.1;de.classList.toggle("clip",S);const g=S?"0 dB, clip":Be(L);de.querySelector(".v").textContent=g,de.setAttribute("aria-valuenow",String(Math.max(be,Math.round(L)))),de.setAttribute("aria-valuetext",L<=be?"silent":`peak ${g}`)},setContinue(p=[]){ce=p,A.hidden=!p.length,B.hidden||we()},say(p){ye.replaceChildren(),se.textContent="",se.textContent=p??""},confirm(p,L=[]){fe.say(p);for(const C of L){const h=oe("button","es-btn es-small",C.label);h.type="button",h.addEventListener("click",()=>{C.run(),C.once!==!1&&h.remove()}),ye.append(h)}},arrival(p,L=[]){var S;(S=ie.querySelector(".mtf-arrival"))==null||S.remove();const C=oe("div","mtf-arrival");C.setAttribute("role","region"),C.setAttribute("aria-label","What arrived"),C.append(oe("p",null,p));for(const g of L){const E=oe("button","es-btn es-small",g.label);E.type="button",E.addEventListener("click",()=>{var F;(F=g.run)==null||F.call(g),g.close!==!1&&C.remove()}),C.append(E)}const h=oe("button","es-btn es-small","Close");return h.type="button",h.addEventListener("click",()=>C.remove()),C.append(h),ie.prepend(C),C}};return fe}function Hf(l,u){const o={};for(const c of u)l[c]!=null&&(o[c]=l[c]);return o}let cn=null;function Wf(){return cn=Vf({app:"chord-dictionary",idle:"Look a chord up by its symbol, or pick one from the list."}),cn}const Qf=l=>cn==null?void 0:cn.say(l),qf=l=>cn==null?void 0:cn.setCurrent(l);function Gf(l,u,o,{wrap:c=!0,cols:v=0,axis:N="both"}={}){if(o<=0)return null;const y=U=>c?(U%o+o)%o:Math.max(0,Math.min(o-1,U)),R=l==="ArrowRight",z=l==="ArrowLeft",O=l==="ArrowDown",_=l==="ArrowUp";if(l==="Home")return 0;if(l==="End")return o-1;if(v>0)return R?y(u+1):z?y(u-1):O?u+v<o?u+v:c?u%v:u:_?u-v>=0?u-v:c?Kf(u%v,v,o):u:null;const $=N!=="vertical",w=N!=="horizontal";return $&&R||w&&O?y(u+1):$&&z||w&&_?y(u-1):null}function Kf(l,u,o){let c=l;for(;c+u<o;)c+=u;return c}const Zf={R:0,"♭2":1,2:2,"♯2":3,"♭3":3,3:4,4:5,"♯4":6,"♭5":6,5:7,"♯5":8,"♭6":8,6:9,"𝄫7":9,"♭7":10,7:11,"♭9":1,9:2,"♯9":3,11:5,"♯11":6,"♭13":8,13:9},Yf={R:0,2:.1,"♭2":.05,"♯2":.15,3:.2,"♭3":.15,4:.25,"♯4":.3,5:.35,"♭5":.3,"♯5":.4,6:.45,"♭6":.4,7:.55,"♭7":.5,"𝄫7":.45,9:.65,"♭9":.6,"♯9":.7,11:.8,"♯11":.85,13:.95,"♭13":.9},Xf={C:0,"C♯":1,"D♭":1,D:2,"D♯":3,"E♭":3,E:4,F:5,"F♯":6,"G♭":6,G:7,"G♯":8,"A♭":8,A:9,"A♯":10,"B♭":10,B:11,"C♭":11},yu=[["C"],["C♯","D♭"],["D"],["D♯","E♭"],["E"],["F"],["F♯","G♭"],["G"],["G♯","A♭"],["A"],["A♯","B♭"],["B"]],Hr=100,ni=150,ri=150,bu=12,xu=-90,Jf=-10;function wu(l,u=0){const o=(l*30-90)*(Math.PI/180);return{x:ni+(Hr+u)*Math.cos(o),y:ri+(Hr+u)*Math.sin(o)}}function e0({root:l,intervals:u,notes:o,showOnlyChordTones:c=!0}){const v=new Set(o),N=Xf[l]??0,y=u.map((z,O)=>{const _=((Zf[z]??0)+N)%12,$=Yf[z]??0,w=xu+(Jf-xu)*$;return{...wu(_,w),interval:z,pc:_}});let R=`<svg viewBox="0 0 300 300" role="img" aria-label="${l}: ${o.join(", ")}, on the chromatic circle">`;R+=yu.map((z,O)=>{const _=(O*30-90)*(Math.PI/180);return`<line x1="${ni}" y1="${ri}" x2="${ni+Hr*Math.cos(_)}" y2="${ri+Hr*Math.sin(_)}" stroke="var(--es-border)" stroke-width="1" stroke-dasharray="2,2"/>`}).join(""),R+=`<circle cx="${ni}" cy="${ri}" r="${Hr}" fill="none" stroke="var(--es-border-strong)" stroke-width="1"/>`,yu.forEach((z,O)=>{const _=[...z].sort(($,w)=>{const U=v.has($),P=v.has(w);return U===P?$.includes("♭")?-1:1:U?1:-1});_.forEach(($,w)=>{const U=v.has($);if(c&&!U)return;const P=_.length>1?w===0?-8:8:0,A=wu(O,20),D=A.x+P,B=A.y;R+=`<g><circle cx="${D}" cy="${B}" r="${bu}" fill="var(--es-pc-pad-${O})" stroke="${U?"var(--es-fg)":"none"}" stroke-width="${U?2.5:0}" opacity="${U?.95:.4}"/>`,R+=`<text x="${D}" y="${B}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--es-pc-pad-ink-${O})">${$}</text></g>`})});for(let z=0;z<y.length-1;z++){const O=y[z],_=y[z+1];R+=`<line x1="${O.x}" y1="${O.y}" x2="${_.x}" y2="${_.y}" stroke="var(--es-fg-muted)" stroke-width="2"/>`}return y.forEach(z=>{R+=`<g><circle cx="${z.x}" cy="${z.y}" r="${bu}" fill="var(--es-pc-pad-${z.pc})" stroke="var(--es-fg)" stroke-width="2"/>`,R+=`<text x="${z.x}" y="${z.y}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="bold" fill="var(--es-pc-pad-ink-${z.pc})">${z.interval}</text></g>`}),R+="</svg>",R}const t0={2:"01:1 02:2 03:3 04:4 05:5 06:6",3:"012:1 013:2 014:3 015:4 016:5 024:6 025:7 026:8 027:9 036:10 037:11 048:12",4:"0123:1 0124:2 0134:3 0125:4 0126:5 0127:6 0145:7 0156:8 0167:9 0235:10 0135:11 0236:12 0136:13 0237:14 0146:Z15 0157:16 0347:17 0147:18 0148:19 0158:20 0246:21 0247:22 0257:23 0248:24 0268:25 0358:26 0258:27 0369:28 0137:Z29",5:"01234:1 01235:2 01245:3 01236:4 01237:5 01256:6 01267:7 02346:8 01246:9 01346:10 02347:11 01356:Z12 01248:13 01257:14 01268:15 01347:16 01348:Z17 01457:Z18 01367:19 01568:20 01458:21 01478:22 02357:23 01357:24 02358:25 02458:26 01358:27 02368:28 01368:29 01468:30 01369:31 01469:32 02468:33 02469:34 02479:35 01247:Z36 03458:Z37 01258:Z38",6:"012345:1 012346:2 012356:Z3 012456:Z4 012367:5 012567:Z6 012678:7 023457:8 012357:9 013457:Z10 012457:Z11 012467:Z12 013467:Z13 013458:14 012458:15 014568:16 012478:Z17 012578:18 013478:Z19 014589:20 023468:21 012468:22 023568:Z23 013468:Z24 013568:Z25 013578:Z26 013469:27 013569:Z28 023679:Z29 013679:30 014579:31 024579:32 023579:33 013579:34 02468T:35 012347:Z36 012348:Z37 012378:Z38 023458:Z39 012358:Z40 012368:Z41 012369:Z42 012568:Z43 012569:Z44 023469:Z45 012469:Z46 012479:Z47 012579:Z48 013479:Z49 014679:Z50"},n0="0123456789TE",$u=new Map;for(const[l,u]of Object.entries(t0))for(const o of u.split(" ")){const[c,v]=o.split(":");$u.set(c,`${l}-${v}`)}const Fu=l=>(l%12+12)%12,Bu=l=>[...new Set(l.map(Fu))].sort((u,o)=>u-o);function Uu(l,u){for(let o=l.length-1;o>=0;o--)if(l[o]!==u[o])return l[o]<u[o];return!1}function ku(l){const u=Bu(l);let o=null;for(let c=0;c<u.length;c++){const v=u.slice(c).concat(u.slice(0,c)),N=v.map(y=>Fu(y-v[0]));(!o||Uu(N,o))&&(o=N)}return o??[]}function Nu(l){const u=ku(l),o=ku(l.map(N=>-N)),c=Uu(o,u)?o:u,v=u.join()===o.join();return{prime:c,letter:v?"":u.join()===c.join()?"A":"B"}}function r0(l){const u=Bu(l),o=u.length;if(o<2||o>10)return null;const c=o>6?Array.from({length:12},(y,R)=>R).filter(y=>!u.includes(y)):u,v=$u.get(Nu(c).prime.map(y=>n0[y]).join(""));if(!v)return null;const N=v.split("-")[1];return`${o}-${N}${Nu(u).letter}`}function Vu(l){return(l%12+12)%12}const Hu=["C","D","E","F","G","A","B"],Wu=[0,2,4,5,7,9,11];function Qu(l){return Vu(Wu[l.letterIndex]+l.alteration)}function qu(l){const u=/^([A-Ga-g])(.*)$/.exec(l.trim());if(!u)return;const o=Hu.indexOf(u[1].toUpperCase());if(o<0)return;let c=0;for(const v of u[2])if(v==="#"||v==="♯")c+=1;else if(v==="b"||v==="♭")c-=1;else if(v==="x"||v==="𝄪")c+=2;else if(v==="𝄫")c-=2;else return;return{letterIndex:o,alteration:c}}function s0(l){const u=Hu[l.letterIndex];let o=l.alteration,c="";for(;o>=2;)c+="𝄪",o-=2;for(;o<=-2;)c+="𝄫",o+=2;return o===1&&(c="♯"+c),o===-1&&(c="♭"+c),u+c}function i0(l,u,o){const c=((l.letterIndex+u)%7+7)%7,v=Vu(Qu(l)+o),N=Wu[c];let y=v-N;return y>6&&(y-=12),y<-6&&(y+=12),{letterIndex:c,alteration:y}}function a0(l){if(/^R$/i.test(l.trim()))return 1;const u=/(\d+)/.exec(l);if(!u)return;const o=parseInt(u[1],10);return o>=1?o:void 0}function oo(l,u,o){const c=qu(l);if(!c)return;const v=[];for(let N=0;N<o.length;N++){const y=a0(u[N]??""),R=y!==void 0?(y-1)%7:0;v.push(s0(i0(c,R,o[N])))}return v}const go=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","♭7","♭3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","♭7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","♭7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","♭7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","♭7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","♭3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"°",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","♭3","♭5"],aliases:["dim","°"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","♯5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"∆",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","∆","∆7"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","♭3","5","♭7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"°7",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","♭3","♭5","𝄫7"],aliases:["dim7","°7"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"ø",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","♭3","♭5","♭7"],aliases:["m7b5","ø","ø7"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m∆",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","♭3","5","7"],aliases:["minMaj7","mM7","m∆"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+∆",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","♯5","7"],aliases:["augMaj7","+M7","+∆"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","♭3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"∆9",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","∆9"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","♭3","5","♭7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","♭3","5","♭7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"∆11",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","∆11"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","♭3","5","♭7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"∆13",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","∆13"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","♭3","5","♭7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","♭7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","♭7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","♭7","♯11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","♯11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","♯11","5","13","♭7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","♯11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","♭7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","♭7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","♭5","♭7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","♯5","♭7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","♭7","♭9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","♭7","♯9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","♭7","♯11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","♭7","♭13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","♭7","9","♭13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","♯11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","♯11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"∆add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","∆add13","∆13no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"∆b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","♭13","7"],aliases:["maj7b13","M7b13","∆b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"∆#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","♯11"],aliases:["maj#4","∆#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"∆#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","♯11","5","13","7"],aliases:["maj7#11add13","∆#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"∆9add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","∆13","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","♭7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"∆9#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","♯11"],aliases:["maj9#11","∆9#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"∆#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","♯9","♯11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"∆13#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","♯11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"∆b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","♭9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","♭5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","♭9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","♭5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"∆b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","♭5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"∆9b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","♭5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","♭3","5","♭6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","♭3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","♭3","5","♭7","♭9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","♭3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","♭3","5","♭7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","♭3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","♭3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m∆b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","♭3","5","7","♭6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m∆9b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","♭3","5","7","9","♭6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","♭3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","♭3","♯5","♭7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","♭3","♯5","♭7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","♭3","♯5","♭7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","♭3","5","♭6","♭9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"ø9",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","♭3","♭5","♭7","9"],aliases:["m9b5","ø9"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"°7M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","♭3","♭5","𝄫7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"°M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","♭3","♭5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","♭7","♭9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","♭7","♯11","♭13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","♭7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","♭7","♯9","♯11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","♭7","♯9","♯11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","♭7","♯9","♯11","♭13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","♭7","♯9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","♭7","♯9","♭13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","♭7","9","♯11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","♭7","9","♯11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","♭7","9","♯11","♭13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","♭7","♭9","♯11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","♭7","♭9","♯11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","♭7","♭9","♯11","♭13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","♭7","♭9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","♭7","♭9","♭13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","♭3","3","5","♭7","♭9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","♯5","♭7","♯9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","♯5","♭7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","♯5","♭7","9","♯11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","♯5","♭7","♭9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","♯5","♭7","♭9","♯11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","♭5","♭7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","♭5","♭7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","♭7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","♭7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","♭7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","♭7","♭9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","♭7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","♭7","♭9","♭13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","♯5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","♯5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","♭6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","♯5","♭7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","♭3","♯5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","♯5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","♯5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","♯5","♯9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(♭9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","♭3","5","♭9"],aliases:["mb9","madd♭9","m(♭9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(∆7,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","♭7","∆7","9"],aliases:["7Maj7add9","7(maj7,9)","7(∆7,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(♭9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","♭7","♭9","11"],aliases:["7b9add11","7(♭9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"°add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","♭3","♭5","9"],aliases:["dimadd9","dim(9)","°add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"°7(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","♭3","♭5","𝄫7","9"],aliases:["dim7add9","dim7(9)","°7(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","♭3","5","♭7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(♯11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","♯11","5"],aliases:["add#11","(♯11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(♭7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","♭7"],aliases:["7no3","5(7)","5(♭7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,♭13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","♭3","5","♭13"],aliases:["mAdd9b13","m(9,♭13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(♭13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","♭3","5","♭13","♭7"],aliases:["m7b13","-7(♭13)","m7♭13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(♭13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","♭13","♭7"],aliases:["7sus4b13","7(♭13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,♭13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","♭3","11","5","♭13","6"],aliases:["m6_9_11_b13","-6(9,11,♭13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,♭9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","♭9","5","♭7"],aliases:["7b9no3","5(7,♭9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(♭9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","♭9","5"],aliases:["5b9","5(♭9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"∆add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","∆7"],aliases:["M7add11","∆add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","♭7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(♯9,♯11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","♯9","3","♯11","5"],aliases:["maj#9#11","(♯9,♯11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(♯11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","♭3","♯11","5","6"],aliases:["m6#11","-6(♯11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+∆(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","♯5","13","∆7"],aliases:["augMaj7add13","+∆(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"∆13sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","∆7"],aliases:["maj13sus4","∆13sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"∆(♭9,♭13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","♭9","3","5","♭13","∆7"],aliases:["maj7b9b13","∆(♭9,♭13)","Maj7♭9♭13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"∆b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","♭5","13","∆7"],aliases:["maj7b5add13","∆b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","♭7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,♭13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","♭3","5","♭13","♭7"],aliases:["m9b13","m7(9,♭13)","-7(9,♭13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,♭9,♭13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","♭9","5","♭13","♭7"],aliases:["7b9b13no3","5(7,♭9,♭13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"°(♭9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","♭9","♭3","♭5"],aliases:["dimb9","dim♭9","°(♭9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","♭7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(♭13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","♭13"],aliases:["5b13","5(♭13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,♭13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","♭13","♭7"],aliases:["5_7_b13","5(7,♭13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5∆",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","∆7"],aliases:["5Maj7","5∆","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,♯11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","♯11","5","♭7"],aliases:["5_7_#11","5(7,♯11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5∆(♯11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","♯11","5","∆7"],aliases:["5Maj7#11","5∆(♯11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(♯11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","♯11","♯5"],aliases:["aug#11","+(♯11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(♭13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","♭13"],aliases:["sus2b13","(♭13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,♯11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","♭3","♯11","5"],aliases:["mAdd9#11","m(9,♯11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(♭9,♭13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","♭9","5","♭13"],aliases:["5b9b13","5(♭9,♭13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,♭9,♯5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","♭9","♯5","♭7"],aliases:["7b9#5no3","5(7,♭9,♯5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(♯9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","♯9","3","5","6"],aliases:["6#9","6(♯9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7♭5♭9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","♭5","♭7","♭9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7♭5♯9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","♭5","♭7","♯9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"∆♭5♯9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","♭5","7","♯9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"ø11",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","♭3","♭5","♭7","9","11"],aliases:["m11b5","ø11","m11(b5)"]}],Su=new Map;for(const l of go)Su.has(l.decimal)||Su.set(l.decimal,l);function o0(){return go}function l0(){return go.length}const oi=["C","C♯","D♭","D","D♯","E♭","E","F","F♯","G♭","G","G♯","A♭","A","A♯","B♭","B"],lo=Object.fromEntries(oi.map(l=>[l,Qu(qu(l))])),d0=gf(co)(mf),no=({label:l,options:u,value:o,onChange:c})=>K.jsx(d0,{label:l,showLabel:!0,value:o,onChange:c,options:u.map(([v,N])=>({value:v,label:N}))});function u0(l){const u=new Blob([JSON.stringify(l,null,2)],{type:"application/json"}),o=URL.createObjectURL(u),c=document.createElement("a");c.href=o,c.download="chord_dictionary.json",c.click(),URL.revokeObjectURL(o),Qf(`Exported ${l.length} chord qualities as chord_dictionary.json, in your downloads`)}function c0(l,u){if(l.size!==u.size)return!1;for(const o of l)if(!u.has(o))return!1;return!0}function p0(l,u,o){const c=lo[l],v=new Set(u.pcs.map(R=>(R+c)%12)),N=[],y=[];for(const R of oi){const z=lo[R];for(const O of o){if(R===l&&O.key===u.key)continue;const _=new Set(O.pcs.map(U=>(U+z)%12));if(!c0(v,_))continue;const $=(z-c+12)%12,w={interval:$,root:R,quality:O,notes:oo(R,O.intervals,O.pcs)??[]};($===0?N:y).push(w)}}return y.sort((R,z)=>R.interval-z.interval),{alt:N,inv:y}}function f0({mode:l,root:u,rootPc:o,intervals:c,notes:v,pcs:N,names:y,posOffset:R,showOnlyChordTones:z}){const O=Re.useRef(null);return Re.useEffect(()=>{if(l==="circle")return;const _=O.current,$=new Map([...N].map(U=>[U,"chord"])),w=ff(_,{layout:l,rows:5,cols:5,baseMidi:48+o+R,rowStep:l==="hex"?4:5,colStep:1,roles:$,labels:"note",names:y,cellSize:34});return()=>w.destroy()},[l,o,N,y,R]),l==="circle"?K.jsx("div",{className:"cd-circle",dangerouslySetInnerHTML:{__html:e0({root:u,intervals:c,notes:v,showOnlyChordTones:z})}}):K.jsx("div",{ref:O})}function h0(l,u){const o=l.trim();if(!o)return null;const c=O=>O.replace(/♭/g,"b").replace(/♯/g,"#"),v=O=>{const _=u.find(w=>w.key===O||w.displayName===O||w.aliases.includes(O));if(_)return _;const $=c(O);return u.find(w=>c(w.key)===$||c(w.displayName)===$||w.aliases.some(U=>c(U)===$))},N=v(o);if(N)return{root:null,qualityKey:N.key,hadRoot:!1};const y=o.match(/^([A-Ga-g])([b#♭♯]?)(.+)$/);if(!y)return null;const R=y[1].toUpperCase()+y[2].replace("b","♭").replace("#","♯");if(!oi.includes(R))return null;const z=v(y[3].trim());return z?{root:R,qualityKey:z.key,hadRoot:!0}:null}function m0(){var fe;const[l,u]=Re.useState("C"),[o,c]=Re.useState(""),[v,N]=Re.useState("circle"),[y,R]=Re.useState(!1),[z,O]=Re.useState(!1),_=Re.useMemo(()=>o0(),[]),$=lo[l],w=Re.useMemo(()=>{var p;return(p=_.find(L=>L.fullName==="major triad")??_[0])==null?void 0:p.key},[_]),[U,P]=Re.useState(null),A=U??w;Re.useEffect(()=>{const p=_.find(L=>L.key===A);p&&Lf({pcs:p.pcs.map(L=>($+L)%12),root:$,symbol:`${l}${p.displayName??""}`})},[l,$,A,_]);function D(p){c(p);const L=h0(p,_);L&&(P(L.qualityKey),L.hadRoot&&u(L.root))}const B=Re.useMemo(()=>{const p=o.trim().toLowerCase();return _.filter(L=>!p||L.key.toLowerCase().includes(p)||L.fullName.toLowerCase().includes(p)||L.displayName.toLowerCase().includes(p)||L.aliases.some(C=>C.toLowerCase().includes(p))).map(L=>({quality:L,tones:oo(l,L.intervals,L.pcs)??[]}))},[_,l,o]),V=Re.useMemo(()=>_.find(p=>p.key===A)??_[0],[_,A]),ue=Re.useMemo(()=>V?oo(l,V.intervals,V.pcs)??[]:[],[V,l]),H=Re.useMemo(()=>new Set(((V==null?void 0:V.pcs)??[]).map(p=>(p+$)%12)),[V,$]),ie=Re.useMemo(()=>{const p=new Map;return((V==null?void 0:V.pcs)??[]).forEach((L,C)=>p.set((L+$)%12,ue[C]??"")),p},[V,$,ue]),re=Re.useMemo(()=>V?p0(l,V,_):{alt:[],inv:[]},[V,l,_]),se=V&&r0(V.pcs)||"—";Re.useEffect(()=>{V&&qf({label:`${l}${V.displayName}`,detail:V.fullName})},[l,V]);const ye=Re.useRef(null),Se=Re.useRef(null);Re.useEffect(()=>{var h;const p=ye.current,L=Se.current;if(!p||!L)return;const C=((h=L.querySelector("thead"))==null?void 0:h.offsetHeight)??0;p.offsetTop-C<L.scrollTop?L.scrollTop=p.offsetTop-C:p.offsetTop+p.offsetHeight>L.scrollTop+L.clientHeight&&(L.scrollTop=p.offsetTop+p.offsetHeight-L.clientHeight)},[A,B]);const ce=B.some(p=>p.quality.key===A)?A:(fe=B[0])==null?void 0:fe.quality.key,Oe=Re.useRef(null),we=Re.useRef(!1);Re.useEffect(()=>{var p;we.current&&(we.current=!1,(p=Oe.current)==null||p.focus({preventScroll:!0}))},[A]);const be=(p,L)=>{let C;if(p.key==="PageDown"?C=Math.min(B.length-1,L+10):p.key==="PageUp"?C=Math.max(0,L-10):C=Gf(p.key,L,B.length,{wrap:!1,axis:"vertical"}),C===null||C===L){C===L&&p.preventDefault();return}p.preventDefault(),we.current=!0,P(B[C].quality.key)},de=p=>{u(p.root),P(p.quality.key)},Be=(p,L)=>K.jsxs("button",{onClick:()=>de(p),className:"es-btn es-small es-num","aria-label":`${p.root}${p.quality.displayName}: ${p.notes.join(" ")}${L?`, its root ${p.interval} semitones up`:""}`,title:p.notes.join(" "),children:[p.root,p.quality.displayName,L?K.jsxs("small",{children:["+",p.interval]}):null]},`${p.root}-${p.quality.key}`),Te=V&&[["Notes",ue.join(" ")],["Intervals",V.intervals.join(" ")],["Pitch classes",[...H].sort((p,L)=>p-L).join(", ")],["Forte",se],["Binary",V.binary],["Decimal",V.decimal],["Hex",`0x${V.decimal.toString(16).toUpperCase()}`],...V.aliases.length?[["Aliases",V.aliases.join(", ")]]:[]];return K.jsxs("div",{className:"cd-app",children:[K.jsxs("section",{className:"es-card","aria-label":"Find a chord",children:[K.jsxs("div",{className:"es-row cd-find",children:[K.jsxs("label",{className:"es-field",children:["Root",K.jsx("select",{value:l,onChange:p=>u(p.target.value),className:"es-control es-num",children:oi.map(p=>K.jsx("option",{value:p,children:p},p))})]}),K.jsxs("label",{className:"es-field cd-search",children:["Chord or alias",K.jsx("input",{type:"search",className:"es-control",value:o,onChange:p=>D(p.target.value),placeholder:"B♭7, F♯m7, min7…","aria-describedby":"cd-count"})]}),K.jsx("button",{type:"button",onClick:()=>u0(_),className:"es-btn",children:"Export as JSON"})]}),K.jsxs("p",{className:"es-note",id:"cd-count",children:[K.jsx("span",{className:"es-num",children:B.length})," of ",K.jsx("span",{className:"es-num",children:l0()})," chord qualities. Type a chord to go to it, or pick a row below; the up and down arrows move through the rows."]})]}),V&&K.jsxs("section",{className:"es-card cd-chord","aria-labelledby":"cd-name",children:[K.jsxs("div",{className:"cd-facts",children:[K.jsxs("h2",{id:"cd-name",className:"es-num",children:[l,V.displayName]}),K.jsx("p",{className:"cd-full",children:V.fullName}),K.jsxs("dl",{children:[Te.map(([p,L])=>K.jsxs(co.Fragment,{children:[K.jsx("dt",{children:p}),K.jsx("dd",{className:"es-num",children:L})]},p)),re.alt.length>0&&K.jsxs(K.Fragment,{children:[K.jsx("dt",{children:"Other spellings"}),K.jsx("dd",{className:"cd-links",children:re.alt.map(p=>Be(p,!1))})]}),re.inv.length>0&&K.jsxs(K.Fragment,{children:[K.jsx("dt",{children:"Same notes as"}),K.jsx("dd",{className:"cd-links",children:re.inv.map(p=>Be(p,!0))})]})]})]}),K.jsxs("div",{className:"cd-view",children:[K.jsxs("div",{className:"es-row",children:[K.jsx(no,{label:"Drawn as",value:v,onChange:N,options:[["circle","Circle"],["square","Squares"],["hex","Hexagons"]]}),v==="circle"?K.jsx(no,{label:"Notes",value:z?"all":"chord",onChange:p=>O(p==="all"),options:[["chord","Chord tones"],["all","All twelve"]]}):K.jsx(no,{label:"Position",value:y?"2":"1",onChange:p=>R(p==="2"),options:[["1","First"],["2","Second"]]})]}),K.jsx(f0,{mode:v,root:l,rootPc:$,intervals:V.intervals,notes:ue,pcs:H,names:ie,posOffset:y?2:0,showOnlyChordTones:!z})]})]}),K.jsxs("section",{className:"es-card cd-list","aria-label":"Every chord quality",ref:Se,children:[B.length===0&&K.jsxs("p",{className:"es-empty",children:["No chord goes by “",o,"”. Try a symbol (m7), a name (minor), or part of either."]}),K.jsxs("table",{hidden:B.length===0,children:[K.jsx("thead",{children:K.jsxs("tr",{children:[K.jsx("th",{scope:"col",children:"Symbol"}),K.jsx("th",{scope:"col",children:"Full name"}),K.jsxs("th",{scope:"col",children:["Notes from ",l]}),K.jsx("th",{scope:"col",className:"cd-wide",children:"Intervals"}),K.jsx("th",{scope:"col",className:"cd-wide",children:"Pitch classes from the root"}),K.jsx("th",{scope:"col",className:"cd-wide",children:"Decimal"}),K.jsx("th",{scope:"col",className:"cd-wide",children:"Aliases"})]})}),K.jsx("tbody",{children:B.map(({quality:p,tones:L},C)=>{const h=p.key===A,S=p.key===ce;return K.jsxs("tr",{ref:h?ye:void 0,className:h?"cd-on":void 0,onClick:()=>P(p.key),children:[K.jsx("td",{children:K.jsxs("button",{type:"button",className:"cd-pick es-num",ref:S?Oe:void 0,tabIndex:S?0:-1,"aria-pressed":h,"aria-label":`${l}${p.displayName}, ${p.fullName}`,onClick:g=>{g.stopPropagation(),P(p.key)},onKeyDown:g=>be(g,C),children:[l,p.displayName]})}),K.jsx("td",{children:p.fullName}),K.jsx("td",{className:"es-num",children:L.join(" ")}),K.jsx("td",{className:"es-num cd-wide",children:p.intervals.join(" ")}),K.jsx("td",{className:"es-num cd-wide",children:p.pcs.join(",")}),K.jsx("td",{className:"es-num cd-wide",children:p.decimal}),K.jsx("td",{className:"cd-wide cd-quiet",children:p.aliases.join(", ")})]},p.key)})})]})]}),K.jsxs("p",{className:"es-note",children:["All of it comes from the suite's own chord dictionary, ",K.jsx("code",{className:"es-num",children:"@enkerli/theory"}),". Public domain (CC0)."]})]})}Mu();Wf();Jp.createRoot(document.getElementById("root")).render(K.jsx(co.StrictMode,{children:K.jsx(m0,{})}));
