var Xf=Object.defineProperty;var Zf=(o,l,i)=>l in o?Xf(o,l,{enumerable:!0,configurable:!0,writable:!0,value:i}):o[l]=i;var is=(o,l,i)=>Zf(o,typeof l!="symbol"?l+"":l,i);(function(){const l=document.createElement("link").relList;if(l&&l.supports&&l.supports("modulepreload"))return;for(const v of document.querySelectorAll('link[rel="modulepreload"]'))u(v);new MutationObserver(v=>{for(const m of v)if(m.type==="childList")for(const b of m.addedNodes)b.tagName==="LINK"&&b.rel==="modulepreload"&&u(b)}).observe(document,{childList:!0,subtree:!0});function i(v){const m={};return v.integrity&&(m.integrity=v.integrity),v.referrerPolicy&&(m.referrerPolicy=v.referrerPolicy),v.crossOrigin==="use-credentials"?m.credentials="include":v.crossOrigin==="anonymous"?m.credentials="omit":m.credentials="same-origin",m}function u(v){if(v.ep)return;v.ep=!0;const m=i(v);fetch(v.href,m)}})();function Fu(o){return o&&o.__esModule&&Object.prototype.hasOwnProperty.call(o,"default")?o.default:o}var ho={exports:{}},as={},go={exports:{}},Ne={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var pu;function Jf(){if(pu)return Ne;pu=1;var o=Symbol.for("react.element"),l=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),u=Symbol.for("react.strict_mode"),v=Symbol.for("react.profiler"),m=Symbol.for("react.provider"),b=Symbol.for("react.context"),M=Symbol.for("react.forward_ref"),P=Symbol.for("react.suspense"),$=Symbol.for("react.memo"),_=Symbol.for("react.lazy"),N=Symbol.iterator;function C(c){return c===null||typeof c!="object"?null:(c=N&&c[N]||c["@@iterator"],typeof c=="function"?c:null)}var H={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},J=Object.assign,W={};function q(c,y,A){this.props=c,this.context=y,this.refs=W,this.updater=A||H}q.prototype.isReactComponent={},q.prototype.setState=function(c,y){if(typeof c!="object"&&typeof c!="function"&&c!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,c,y,"setState")},q.prototype.forceUpdate=function(c){this.updater.enqueueForceUpdate(this,c,"forceUpdate")};function oe(){}oe.prototype=q.prototype;function re(c,y,A){this.props=c,this.context=y,this.refs=W,this.updater=A||H}var Le=re.prototype=new oe;Le.constructor=re,J(Le,q.prototype),Le.isPureReactComponent=!0;var U=Array.isArray,te=Object.prototype.hasOwnProperty,ae={current:null},pe={key:!0,ref:!0,__self:!0,__source:!0};function Re(c,y,A){var V,Y={},ge=null,ue=null;if(y!=null)for(V in y.ref!==void 0&&(ue=y.ref),y.key!==void 0&&(ge=""+y.key),y)te.call(y,V)&&!pe.hasOwnProperty(V)&&(Y[V]=y[V]);var ve=arguments.length-2;if(ve===1)Y.children=A;else if(1<ve){for(var be=Array(ve),$e=0;$e<ve;$e++)be[$e]=arguments[$e+2];Y.children=be}if(c&&c.defaultProps)for(V in ve=c.defaultProps,ve)Y[V]===void 0&&(Y[V]=ve[V]);return{$$typeof:o,type:c,key:ge,ref:ue,props:Y,_owner:ae.current}}function Ae(c,y){return{$$typeof:o,type:c.type,key:y,ref:c.ref,props:c.props,_owner:c._owner}}function we(c){return typeof c=="object"&&c!==null&&c.$$typeof===o}function Te(c){var y={"=":"=0",":":"=2"};return"$"+c.replace(/[=:]/g,function(A){return y[A]})}var fe=/\/+/g;function Ce(c,y){return typeof c=="object"&&c!==null&&c.key!=null?Te(""+c.key):y.toString(36)}function se(c,y,A,V,Y){var ge=typeof c;(ge==="undefined"||ge==="boolean")&&(c=null);var ue=!1;if(c===null)ue=!0;else switch(ge){case"string":case"number":ue=!0;break;case"object":switch(c.$$typeof){case o:case l:ue=!0}}if(ue)return ue=c,Y=Y(ue),c=V===""?"."+Ce(ue,0):V,U(Y)?(A="",c!=null&&(A=c.replace(fe,"$&/")+"/"),se(Y,y,A,"",function($e){return $e})):Y!=null&&(we(Y)&&(Y=Ae(Y,A+(!Y.key||ue&&ue.key===Y.key?"":(""+Y.key).replace(fe,"$&/")+"/")+c)),y.push(Y)),1;if(ue=0,V=V===""?".":V+":",U(c))for(var ve=0;ve<c.length;ve++){ge=c[ve];var be=V+Ce(ge,ve);ue+=se(ge,y,A,be,Y)}else if(be=C(c),typeof be=="function")for(c=be.call(c),ve=0;!(ge=c.next()).done;)ge=ge.value,be=V+Ce(ge,ve++),ue+=se(ge,y,A,be,Y);else if(ge==="object")throw y=String(c),Error("Objects are not valid as a React child (found: "+(y==="[object Object]"?"object with keys {"+Object.keys(c).join(", ")+"}":y)+"). If you meant to render a collection of children, use an array instead.");return ue}function Se(c,y,A){if(c==null)return c;var V=[],Y=0;return se(c,V,"","",function(ge){return y.call(A,ge,Y++)}),V}function me(c){if(c._status===-1){var y=c._result;y=y(),y.then(function(A){(c._status===0||c._status===-1)&&(c._status=1,c._result=A)},function(A){(c._status===0||c._status===-1)&&(c._status=2,c._result=A)}),c._status===-1&&(c._status=0,c._result=y)}if(c._status===1)return c._result.default;throw c._result}var xe={current:null},w={transition:null},I={ReactCurrentDispatcher:xe,ReactCurrentBatchConfig:w,ReactCurrentOwner:ae};function z(){throw Error("act(...) is not supported in production builds of React.")}return Ne.Children={map:Se,forEach:function(c,y,A){Se(c,function(){y.apply(this,arguments)},A)},count:function(c){var y=0;return Se(c,function(){y++}),y},toArray:function(c){return Se(c,function(y){return y})||[]},only:function(c){if(!we(c))throw Error("React.Children.only expected to receive a single React element child.");return c}},Ne.Component=q,Ne.Fragment=i,Ne.Profiler=v,Ne.PureComponent=re,Ne.StrictMode=u,Ne.Suspense=P,Ne.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=I,Ne.act=z,Ne.cloneElement=function(c,y,A){if(c==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+c+".");var V=J({},c.props),Y=c.key,ge=c.ref,ue=c._owner;if(y!=null){if(y.ref!==void 0&&(ge=y.ref,ue=ae.current),y.key!==void 0&&(Y=""+y.key),c.type&&c.type.defaultProps)var ve=c.type.defaultProps;for(be in y)te.call(y,be)&&!pe.hasOwnProperty(be)&&(V[be]=y[be]===void 0&&ve!==void 0?ve[be]:y[be])}var be=arguments.length-2;if(be===1)V.children=A;else if(1<be){ve=Array(be);for(var $e=0;$e<be;$e++)ve[$e]=arguments[$e+2];V.children=ve}return{$$typeof:o,type:c.type,key:Y,ref:ge,props:V,_owner:ue}},Ne.createContext=function(c){return c={$$typeof:b,_currentValue:c,_currentValue2:c,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},c.Provider={$$typeof:m,_context:c},c.Consumer=c},Ne.createElement=Re,Ne.createFactory=function(c){var y=Re.bind(null,c);return y.type=c,y},Ne.createRef=function(){return{current:null}},Ne.forwardRef=function(c){return{$$typeof:M,render:c}},Ne.isValidElement=we,Ne.lazy=function(c){return{$$typeof:_,_payload:{_status:-1,_result:c},_init:me}},Ne.memo=function(c,y){return{$$typeof:$,type:c,compare:y===void 0?null:y}},Ne.startTransition=function(c){var y=w.transition;w.transition={};try{c()}finally{w.transition=y}},Ne.unstable_act=z,Ne.useCallback=function(c,y){return xe.current.useCallback(c,y)},Ne.useContext=function(c){return xe.current.useContext(c)},Ne.useDebugValue=function(){},Ne.useDeferredValue=function(c){return xe.current.useDeferredValue(c)},Ne.useEffect=function(c,y){return xe.current.useEffect(c,y)},Ne.useId=function(){return xe.current.useId()},Ne.useImperativeHandle=function(c,y,A){return xe.current.useImperativeHandle(c,y,A)},Ne.useInsertionEffect=function(c,y){return xe.current.useInsertionEffect(c,y)},Ne.useLayoutEffect=function(c,y){return xe.current.useLayoutEffect(c,y)},Ne.useMemo=function(c,y){return xe.current.useMemo(c,y)},Ne.useReducer=function(c,y,A){return xe.current.useReducer(c,y,A)},Ne.useRef=function(c){return xe.current.useRef(c)},Ne.useState=function(c){return xe.current.useState(c)},Ne.useSyncExternalStore=function(c,y,A){return xe.current.useSyncExternalStore(c,y,A)},Ne.useTransition=function(){return xe.current.useTransition()},Ne.version="18.3.1",Ne}var mu;function jo(){return mu||(mu=1,go.exports=Jf()),go.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var hu;function ep(){if(hu)return as;hu=1;var o=jo(),l=Symbol.for("react.element"),i=Symbol.for("react.fragment"),u=Object.prototype.hasOwnProperty,v=o.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,m={key:!0,ref:!0,__self:!0,__source:!0};function b(M,P,$){var _,N={},C=null,H=null;$!==void 0&&(C=""+$),P.key!==void 0&&(C=""+P.key),P.ref!==void 0&&(H=P.ref);for(_ in P)u.call(P,_)&&!m.hasOwnProperty(_)&&(N[_]=P[_]);if(M&&M.defaultProps)for(_ in P=M.defaultProps,P)N[_]===void 0&&(N[_]=P[_]);return{$$typeof:l,type:M,key:C,ref:H,props:N,_owner:v.current}}return as.Fragment=i,as.jsx=b,as.jsxs=b,as}var gu;function tp(){return gu||(gu=1,ho.exports=ep()),ho.exports}var Z=tp(),Ie=jo();const Bu=Fu(Ie);var Ni={},vo={exports:{}},kt={},yo={exports:{}},bo={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var vu;function np(){return vu||(vu=1,(function(o){function l(w,I){var z=w.length;w.push(I);e:for(;0<z;){var c=z-1>>>1,y=w[c];if(0<v(y,I))w[c]=I,w[z]=y,z=c;else break e}}function i(w){return w.length===0?null:w[0]}function u(w){if(w.length===0)return null;var I=w[0],z=w.pop();if(z!==I){w[0]=z;e:for(var c=0,y=w.length,A=y>>>1;c<A;){var V=2*(c+1)-1,Y=w[V],ge=V+1,ue=w[ge];if(0>v(Y,z))ge<y&&0>v(ue,Y)?(w[c]=ue,w[ge]=z,c=ge):(w[c]=Y,w[V]=z,c=V);else if(ge<y&&0>v(ue,z))w[c]=ue,w[ge]=z,c=ge;else break e}}return I}function v(w,I){var z=w.sortIndex-I.sortIndex;return z!==0?z:w.id-I.id}if(typeof performance=="object"&&typeof performance.now=="function"){var m=performance;o.unstable_now=function(){return m.now()}}else{var b=Date,M=b.now();o.unstable_now=function(){return b.now()-M}}var P=[],$=[],_=1,N=null,C=3,H=!1,J=!1,W=!1,q=typeof setTimeout=="function"?setTimeout:null,oe=typeof clearTimeout=="function"?clearTimeout:null,re=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Le(w){for(var I=i($);I!==null;){if(I.callback===null)u($);else if(I.startTime<=w)u($),I.sortIndex=I.expirationTime,l(P,I);else break;I=i($)}}function U(w){if(W=!1,Le(w),!J)if(i(P)!==null)J=!0,me(te);else{var I=i($);I!==null&&xe(U,I.startTime-w)}}function te(w,I){J=!1,W&&(W=!1,oe(Re),Re=-1),H=!0;var z=C;try{for(Le(I),N=i(P);N!==null&&(!(N.expirationTime>I)||w&&!Te());){var c=N.callback;if(typeof c=="function"){N.callback=null,C=N.priorityLevel;var y=c(N.expirationTime<=I);I=o.unstable_now(),typeof y=="function"?N.callback=y:N===i(P)&&u(P),Le(I)}else u(P);N=i(P)}if(N!==null)var A=!0;else{var V=i($);V!==null&&xe(U,V.startTime-I),A=!1}return A}finally{N=null,C=z,H=!1}}var ae=!1,pe=null,Re=-1,Ae=5,we=-1;function Te(){return!(o.unstable_now()-we<Ae)}function fe(){if(pe!==null){var w=o.unstable_now();we=w;var I=!0;try{I=pe(!0,w)}finally{I?Ce():(ae=!1,pe=null)}}else ae=!1}var Ce;if(typeof re=="function")Ce=function(){re(fe)};else if(typeof MessageChannel<"u"){var se=new MessageChannel,Se=se.port2;se.port1.onmessage=fe,Ce=function(){Se.postMessage(null)}}else Ce=function(){q(fe,0)};function me(w){pe=w,ae||(ae=!0,Ce())}function xe(w,I){Re=q(function(){w(o.unstable_now())},I)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(w){w.callback=null},o.unstable_continueExecution=function(){J||H||(J=!0,me(te))},o.unstable_forceFrameRate=function(w){0>w||125<w?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Ae=0<w?Math.floor(1e3/w):5},o.unstable_getCurrentPriorityLevel=function(){return C},o.unstable_getFirstCallbackNode=function(){return i(P)},o.unstable_next=function(w){switch(C){case 1:case 2:case 3:var I=3;break;default:I=C}var z=C;C=I;try{return w()}finally{C=z}},o.unstable_pauseExecution=function(){},o.unstable_requestPaint=function(){},o.unstable_runWithPriority=function(w,I){switch(w){case 1:case 2:case 3:case 4:case 5:break;default:w=3}var z=C;C=w;try{return I()}finally{C=z}},o.unstable_scheduleCallback=function(w,I,z){var c=o.unstable_now();switch(typeof z=="object"&&z!==null?(z=z.delay,z=typeof z=="number"&&0<z?c+z:c):z=c,w){case 1:var y=-1;break;case 2:y=250;break;case 5:y=1073741823;break;case 4:y=1e4;break;default:y=5e3}return y=z+y,w={id:_++,callback:I,priorityLevel:w,startTime:z,expirationTime:y,sortIndex:-1},z>c?(w.sortIndex=z,l($,w),i(P)===null&&w===i($)&&(W?(oe(Re),Re=-1):W=!0,xe(U,z-c))):(w.sortIndex=y,l(P,w),J||H||(J=!0,me(te))),w},o.unstable_shouldYield=Te,o.unstable_wrapCallback=function(w){var I=C;return function(){var z=C;C=I;try{return w.apply(this,arguments)}finally{C=z}}}})(bo)),bo}var yu;function rp(){return yu||(yu=1,yo.exports=np()),yo.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var bu;function sp(){if(bu)return kt;bu=1;var o=jo(),l=rp();function i(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var u=new Set,v={};function m(e,t){b(e,t),b(e+"Capture",t)}function b(e,t){for(v[e]=t,e=0;e<t.length;e++)u.add(t[e])}var M=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),P=Object.prototype.hasOwnProperty,$=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,_={},N={};function C(e){return P.call(N,e)?!0:P.call(_,e)?!1:$.test(e)?N[e]=!0:(_[e]=!0,!1)}function H(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function J(e,t,n,r){if(t===null||typeof t>"u"||H(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function W(e,t,n,r,s,a,d){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=s,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=a,this.removeEmptyString=d}var q={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){q[e]=new W(e,0,!1,e,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];q[t]=new W(t,1,!1,e[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(e){q[e]=new W(e,2,!1,e.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){q[e]=new W(e,2,!1,e,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){q[e]=new W(e,3,!1,e.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(e){q[e]=new W(e,3,!0,e,null,!1,!1)}),["capture","download"].forEach(function(e){q[e]=new W(e,4,!1,e,null,!1,!1)}),["cols","rows","size","span"].forEach(function(e){q[e]=new W(e,6,!1,e,null,!1,!1)}),["rowSpan","start"].forEach(function(e){q[e]=new W(e,5,!1,e.toLowerCase(),null,!1,!1)});var oe=/[\-:]([a-z])/g;function re(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(oe,re);q[t]=new W(t,1,!1,e,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(oe,re);q[t]=new W(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(oe,re);q[t]=new W(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(e){q[e]=new W(e,1,!1,e.toLowerCase(),null,!1,!1)}),q.xlinkHref=new W("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(e){q[e]=new W(e,1,!1,e.toLowerCase(),null,!0,!0)});function Le(e,t,n,r){var s=q.hasOwnProperty(t)?q[t]:null;(s!==null?s.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(J(t,n,s,r)&&(n=null),r||s===null?C(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):s.mustUseProperty?e[s.propertyName]=n===null?s.type===3?!1:"":n:(t=s.attributeName,r=s.attributeNamespace,n===null?e.removeAttribute(t):(s=s.type,n=s===3||s===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var U=o.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,te=Symbol.for("react.element"),ae=Symbol.for("react.portal"),pe=Symbol.for("react.fragment"),Re=Symbol.for("react.strict_mode"),Ae=Symbol.for("react.profiler"),we=Symbol.for("react.provider"),Te=Symbol.for("react.context"),fe=Symbol.for("react.forward_ref"),Ce=Symbol.for("react.suspense"),se=Symbol.for("react.suspense_list"),Se=Symbol.for("react.memo"),me=Symbol.for("react.lazy"),xe=Symbol.for("react.offscreen"),w=Symbol.iterator;function I(e){return e===null||typeof e!="object"?null:(e=w&&e[w]||e["@@iterator"],typeof e=="function"?e:null)}var z=Object.assign,c;function y(e){if(c===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);c=t&&t[1]||""}return`
`+c+e}var A=!1;function V(e,t){if(!e||A)return"";A=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(S){var r=S}Reflect.construct(e,[],t)}else{try{t.call()}catch(S){r=S}e.call(t.prototype)}else{try{throw Error()}catch(S){r=S}e()}}catch(S){if(S&&r&&typeof S.stack=="string"){for(var s=S.stack.split(`
`),a=r.stack.split(`
`),d=s.length-1,f=a.length-1;1<=d&&0<=f&&s[d]!==a[f];)f--;for(;1<=d&&0<=f;d--,f--)if(s[d]!==a[f]){if(d!==1||f!==1)do if(d--,f--,0>f||s[d]!==a[f]){var p=`
`+s[d].replace(" at new "," at ");return e.displayName&&p.includes("<anonymous>")&&(p=p.replace("<anonymous>",e.displayName)),p}while(1<=d&&0<=f);break}}}finally{A=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?y(e):""}function Y(e){switch(e.tag){case 5:return y(e.type);case 16:return y("Lazy");case 13:return y("Suspense");case 19:return y("SuspenseList");case 0:case 2:case 15:return e=V(e.type,!1),e;case 11:return e=V(e.type.render,!1),e;case 1:return e=V(e.type,!0),e;default:return""}}function ge(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case pe:return"Fragment";case ae:return"Portal";case Ae:return"Profiler";case Re:return"StrictMode";case Ce:return"Suspense";case se:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Te:return(e.displayName||"Context")+".Consumer";case we:return(e._context.displayName||"Context")+".Provider";case fe:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Se:return t=e.displayName||null,t!==null?t:ge(e.type)||"Memo";case me:t=e._payload,e=e._init;try{return ge(e(t))}catch{}}return null}function ue(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ge(t);case 8:return t===Re?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function ve(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function be(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function $e(e){var t=be(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var s=n.get,a=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return s.call(this)},set:function(d){r=""+d,a.call(this,d)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(d){r=""+d},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Qe(e){e._valueTracker||(e._valueTracker=$e(e))}function L(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=be(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function Q(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function ce(e,t){var n=t.checked;return z({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function ye(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=ve(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function _e(e,t){t=t.checked,t!=null&&Le(e,"checked",t,!1)}function Oe(e,t){_e(e,t);var n=ve(t.value),r=t.type;if(n!=null)r==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+n):e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?wt(e,t.type,n):t.hasOwnProperty("defaultValue")&&wt(e,t.type,ve(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Ke(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function wt(e,t,n){(t!=="number"||Q(e.ownerDocument)!==e)&&(n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n))}var pt=Array.isArray;function Be(e,t,n,r){if(e=e.options,t){t={};for(var s=0;s<n.length;s++)t["$"+n[s]]=!0;for(n=0;n<e.length;n++)s=t.hasOwnProperty("$"+e[n].value),e[n].selected!==s&&(e[n].selected=s),s&&r&&(e[n].defaultSelected=!0)}else{for(n=""+ve(n),t=null,s=0;s<e.length;s++){if(e[s].value===n){e[s].selected=!0,r&&(e[s].defaultSelected=!0);return}t!==null||e[s].disabled||(t=e[s])}t!==null&&(t.selected=!0)}}function qt(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(i(91));return z({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function vr(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(i(92));if(pt(n)){if(1<n.length)throw Error(i(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:ve(n)}}function fs(e,t){var n=ve(t.value),r=ve(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function ps(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function yr(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function br(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?yr(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var St,ms=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,s){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,s)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(St=St||document.createElement("div"),St.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=St.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Pt(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var dn={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},_n=["Webkit","ms","Moz","O"];Object.keys(dn).forEach(function(e){_n.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),dn[t]=dn[e]})});function xr(e,t,n){return t==null||typeof t=="boolean"||t===""?"":n||typeof t!="number"||t===0||dn.hasOwnProperty(e)&&dn[e]?(""+t).trim():t+"px"}function hs(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,s=xr(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,s):e[n]=s}}var kr=z({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function jn(e,t){if(t){if(kr[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(i(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(i(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(i(61))}if(t.style!=null&&typeof t.style!="object")throw Error(i(62))}}function Wn(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var wr=null;function h(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var E=null,R=null,D=null;function B(e){if(e=qr(e)){if(typeof E!="function")throw Error(i(280));var t=e.stateNode;t&&(t=Ds(t),E(e.stateNode,e.type,t))}}function ie(e){R?D?D.push(e):D=[e]:R=e}function De(){if(R){var e=R,t=D;if(D=R=null,B(e),t)for(e=0;e<t.length;e++)B(t[e])}}function lt(e,t){return e(t)}function Qn(){}var nt=!1;function gs(e,t,n){if(nt)return e(t,n);nt=!0;try{return lt(e,t,n)}finally{nt=!1,(R!==null||D!==null)&&(Qn(),De())}}function Sr(e,t){var n=e.stateNode;if(n===null)return null;var r=Ds(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(i(231,t,typeof n));return n}var ji=!1;if(M)try{var Nr={};Object.defineProperty(Nr,"passive",{get:function(){ji=!0}}),window.addEventListener("test",Nr,Nr),window.removeEventListener("test",Nr,Nr)}catch{ji=!1}function nc(e,t,n,r,s,a,d,f,p){var S=Array.prototype.slice.call(arguments,3);try{t.apply(n,S)}catch(T){this.onError(T)}}var Er=!1,vs=null,ys=!1,Ii=null,rc={onError:function(e){Er=!0,vs=e}};function sc(e,t,n,r,s,a,d,f,p){Er=!1,vs=null,nc.apply(rc,arguments)}function ic(e,t,n,r,s,a,d,f,p){if(sc.apply(this,arguments),Er){if(Er){var S=vs;Er=!1,vs=null}else throw Error(i(198));ys||(ys=!0,Ii=S)}}function In(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function Ao(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function $o(e){if(In(e)!==e)throw Error(i(188))}function ac(e){var t=e.alternate;if(!t){if(t=In(e),t===null)throw Error(i(188));return t!==e?null:e}for(var n=e,r=t;;){var s=n.return;if(s===null)break;var a=s.alternate;if(a===null){if(r=s.return,r!==null){n=r;continue}break}if(s.child===a.child){for(a=s.child;a;){if(a===n)return $o(s),e;if(a===r)return $o(s),t;a=a.sibling}throw Error(i(188))}if(n.return!==r.return)n=s,r=a;else{for(var d=!1,f=s.child;f;){if(f===n){d=!0,n=s,r=a;break}if(f===r){d=!0,r=s,n=a;break}f=f.sibling}if(!d){for(f=a.child;f;){if(f===n){d=!0,n=a,r=s;break}if(f===r){d=!0,r=a,n=s;break}f=f.sibling}if(!d)throw Error(i(189))}}if(n.alternate!==r)throw Error(i(190))}if(n.tag!==3)throw Error(i(188));return n.stateNode.current===n?e:t}function Oo(e){return e=ac(e),e!==null?Do(e):null}function Do(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=Do(e);if(t!==null)return t;e=e.sibling}return null}var Fo=l.unstable_scheduleCallback,Bo=l.unstable_cancelCallback,oc=l.unstable_shouldYield,lc=l.unstable_requestPaint,Ge=l.unstable_now,dc=l.unstable_getCurrentPriorityLevel,Ti=l.unstable_ImmediatePriority,Uo=l.unstable_UserBlockingPriority,bs=l.unstable_NormalPriority,uc=l.unstable_LowPriority,Ho=l.unstable_IdlePriority,xs=null,Vt=null;function cc(e){if(Vt&&typeof Vt.onCommitFiberRoot=="function")try{Vt.onCommitFiberRoot(xs,e,void 0,(e.current.flags&128)===128)}catch{}}var At=Math.clz32?Math.clz32:mc,fc=Math.log,pc=Math.LN2;function mc(e){return e>>>=0,e===0?32:31-(fc(e)/pc|0)|0}var ks=64,ws=4194304;function Lr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Ss(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,s=e.suspendedLanes,a=e.pingedLanes,d=n&268435455;if(d!==0){var f=d&~s;f!==0?r=Lr(f):(a&=d,a!==0&&(r=Lr(a)))}else d=n&~s,d!==0?r=Lr(d):a!==0&&(r=Lr(a));if(r===0)return 0;if(t!==0&&t!==r&&(t&s)===0&&(s=r&-r,a=t&-t,s>=a||s===16&&(a&4194240)!==0))return t;if((r&4)!==0&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-At(t),s=1<<n,r|=e[n],t&=~s;return r}function hc(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function gc(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,s=e.expirationTimes,a=e.pendingLanes;0<a;){var d=31-At(a),f=1<<d,p=s[d];p===-1?((f&n)===0||(f&r)!==0)&&(s[d]=hc(f,t)):p<=t&&(e.expiredLanes|=f),a&=~f}}function Pi(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function qo(){var e=ks;return ks<<=1,(ks&4194240)===0&&(ks=64),e}function Ai(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Cr(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-At(t),e[t]=n}function vc(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var s=31-At(n),a=1<<s;t[s]=0,r[s]=-1,e[s]=-1,n&=~a}}function $i(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-At(n),s=1<<r;s&t|e[r]&t&&(e[r]|=t),n&=~s}}var Pe=0;function Vo(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var Wo,Oi,Qo,Ko,Yo,Di=!1,Ns=[],un=null,cn=null,fn=null,Mr=new Map,Rr=new Map,pn=[],yc="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Go(e,t){switch(e){case"focusin":case"focusout":un=null;break;case"dragenter":case"dragleave":cn=null;break;case"mouseover":case"mouseout":fn=null;break;case"pointerover":case"pointerout":Mr.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Rr.delete(t.pointerId)}}function zr(e,t,n,r,s,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[s]},t!==null&&(t=qr(t),t!==null&&Oi(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,s!==null&&t.indexOf(s)===-1&&t.push(s),e)}function bc(e,t,n,r,s){switch(t){case"focusin":return un=zr(un,e,t,n,r,s),!0;case"dragenter":return cn=zr(cn,e,t,n,r,s),!0;case"mouseover":return fn=zr(fn,e,t,n,r,s),!0;case"pointerover":var a=s.pointerId;return Mr.set(a,zr(Mr.get(a)||null,e,t,n,r,s)),!0;case"gotpointercapture":return a=s.pointerId,Rr.set(a,zr(Rr.get(a)||null,e,t,n,r,s)),!0}return!1}function Xo(e){var t=Tn(e.target);if(t!==null){var n=In(t);if(n!==null){if(t=n.tag,t===13){if(t=Ao(n),t!==null){e.blockedOn=t,Yo(e.priority,function(){Qo(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Es(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=Bi(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);wr=r,n.target.dispatchEvent(r),wr=null}else return t=qr(n),t!==null&&Oi(t),e.blockedOn=n,!1;t.shift()}return!0}function Zo(e,t,n){Es(e)&&n.delete(t)}function xc(){Di=!1,un!==null&&Es(un)&&(un=null),cn!==null&&Es(cn)&&(cn=null),fn!==null&&Es(fn)&&(fn=null),Mr.forEach(Zo),Rr.forEach(Zo)}function _r(e,t){e.blockedOn===t&&(e.blockedOn=null,Di||(Di=!0,l.unstable_scheduleCallback(l.unstable_NormalPriority,xc)))}function jr(e){function t(s){return _r(s,e)}if(0<Ns.length){_r(Ns[0],e);for(var n=1;n<Ns.length;n++){var r=Ns[n];r.blockedOn===e&&(r.blockedOn=null)}}for(un!==null&&_r(un,e),cn!==null&&_r(cn,e),fn!==null&&_r(fn,e),Mr.forEach(t),Rr.forEach(t),n=0;n<pn.length;n++)r=pn[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<pn.length&&(n=pn[0],n.blockedOn===null);)Xo(n),n.blockedOn===null&&pn.shift()}var Kn=U.ReactCurrentBatchConfig,Ls=!0;function kc(e,t,n,r){var s=Pe,a=Kn.transition;Kn.transition=null;try{Pe=1,Fi(e,t,n,r)}finally{Pe=s,Kn.transition=a}}function wc(e,t,n,r){var s=Pe,a=Kn.transition;Kn.transition=null;try{Pe=4,Fi(e,t,n,r)}finally{Pe=s,Kn.transition=a}}function Fi(e,t,n,r){if(Ls){var s=Bi(e,t,n,r);if(s===null)sa(e,t,r,Cs,n),Go(e,r);else if(bc(s,e,t,n,r))r.stopPropagation();else if(Go(e,r),t&4&&-1<yc.indexOf(e)){for(;s!==null;){var a=qr(s);if(a!==null&&Wo(a),a=Bi(e,t,n,r),a===null&&sa(e,t,r,Cs,n),a===s)break;s=a}s!==null&&r.stopPropagation()}else sa(e,t,r,null,n)}}var Cs=null;function Bi(e,t,n,r){if(Cs=null,e=h(r),e=Tn(e),e!==null)if(t=In(e),t===null)e=null;else if(n=t.tag,n===13){if(e=Ao(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return Cs=e,null}function Jo(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(dc()){case Ti:return 1;case Uo:return 4;case bs:case uc:return 16;case Ho:return 536870912;default:return 16}default:return 16}}var mn=null,Ui=null,Ms=null;function el(){if(Ms)return Ms;var e,t=Ui,n=t.length,r,s="value"in mn?mn.value:mn.textContent,a=s.length;for(e=0;e<n&&t[e]===s[e];e++);var d=n-e;for(r=1;r<=d&&t[n-r]===s[a-r];r++);return Ms=s.slice(e,1<r?1-r:void 0)}function Rs(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function zs(){return!0}function tl(){return!1}function Nt(e){function t(n,r,s,a,d){this._reactName=n,this._targetInst=s,this.type=r,this.nativeEvent=a,this.target=d,this.currentTarget=null;for(var f in e)e.hasOwnProperty(f)&&(n=e[f],this[f]=n?n(a):a[f]);return this.isDefaultPrevented=(a.defaultPrevented!=null?a.defaultPrevented:a.returnValue===!1)?zs:tl,this.isPropagationStopped=tl,this}return z(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=zs)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=zs)},persist:function(){},isPersistent:zs}),t}var Yn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Hi=Nt(Yn),Ir=z({},Yn,{view:0,detail:0}),Sc=Nt(Ir),qi,Vi,Tr,_s=z({},Ir,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Qi,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==Tr&&(Tr&&e.type==="mousemove"?(qi=e.screenX-Tr.screenX,Vi=e.screenY-Tr.screenY):Vi=qi=0,Tr=e),qi)},movementY:function(e){return"movementY"in e?e.movementY:Vi}}),nl=Nt(_s),Nc=z({},_s,{dataTransfer:0}),Ec=Nt(Nc),Lc=z({},Ir,{relatedTarget:0}),Wi=Nt(Lc),Cc=z({},Yn,{animationName:0,elapsedTime:0,pseudoElement:0}),Mc=Nt(Cc),Rc=z({},Yn,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),zc=Nt(Rc),_c=z({},Yn,{data:0}),rl=Nt(_c),jc={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Ic={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Tc={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Pc(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Tc[e])?!!t[e]:!1}function Qi(){return Pc}var Ac=z({},Ir,{key:function(e){if(e.key){var t=jc[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Rs(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Ic[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Qi,charCode:function(e){return e.type==="keypress"?Rs(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Rs(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),$c=Nt(Ac),Oc=z({},_s,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),sl=Nt(Oc),Dc=z({},Ir,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Qi}),Fc=Nt(Dc),Bc=z({},Yn,{propertyName:0,elapsedTime:0,pseudoElement:0}),Uc=Nt(Bc),Hc=z({},_s,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),qc=Nt(Hc),Vc=[9,13,27,32],Ki=M&&"CompositionEvent"in window,Pr=null;M&&"documentMode"in document&&(Pr=document.documentMode);var Wc=M&&"TextEvent"in window&&!Pr,il=M&&(!Ki||Pr&&8<Pr&&11>=Pr),al=" ",ol=!1;function ll(e,t){switch(e){case"keyup":return Vc.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function dl(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Gn=!1;function Qc(e,t){switch(e){case"compositionend":return dl(t);case"keypress":return t.which!==32?null:(ol=!0,al);case"textInput":return e=t.data,e===al&&ol?null:e;default:return null}}function Kc(e,t){if(Gn)return e==="compositionend"||!Ki&&ll(e,t)?(e=el(),Ms=Ui=mn=null,Gn=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return il&&t.locale!=="ko"?null:t.data;default:return null}}var Yc={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function ul(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!Yc[e.type]:t==="textarea"}function cl(e,t,n,r){ie(r),t=As(t,"onChange"),0<t.length&&(n=new Hi("onChange","change",null,n,r),e.push({event:n,listeners:t}))}var Ar=null,$r=null;function Gc(e){Rl(e,0)}function js(e){var t=tr(e);if(L(t))return e}function Xc(e,t){if(e==="change")return t}var fl=!1;if(M){var Yi;if(M){var Gi="oninput"in document;if(!Gi){var pl=document.createElement("div");pl.setAttribute("oninput","return;"),Gi=typeof pl.oninput=="function"}Yi=Gi}else Yi=!1;fl=Yi&&(!document.documentMode||9<document.documentMode)}function ml(){Ar&&(Ar.detachEvent("onpropertychange",hl),$r=Ar=null)}function hl(e){if(e.propertyName==="value"&&js($r)){var t=[];cl(t,$r,e,h(e)),gs(Gc,t)}}function Zc(e,t,n){e==="focusin"?(ml(),Ar=t,$r=n,Ar.attachEvent("onpropertychange",hl)):e==="focusout"&&ml()}function Jc(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return js($r)}function ef(e,t){if(e==="click")return js(t)}function tf(e,t){if(e==="input"||e==="change")return js(t)}function nf(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var $t=typeof Object.is=="function"?Object.is:nf;function Or(e,t){if($t(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var s=n[r];if(!P.call(t,s)||!$t(e[s],t[s]))return!1}return!0}function gl(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function vl(e,t){var n=gl(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=gl(n)}}function yl(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?yl(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function bl(){for(var e=window,t=Q();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=Q(e.document)}return t}function Xi(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function rf(e){var t=bl(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&yl(n.ownerDocument.documentElement,n)){if(r!==null&&Xi(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var s=n.textContent.length,a=Math.min(r.start,s);r=r.end===void 0?a:Math.min(r.end,s),!e.extend&&a>r&&(s=r,r=a,a=s),s=vl(n,a);var d=vl(n,r);s&&d&&(e.rangeCount!==1||e.anchorNode!==s.node||e.anchorOffset!==s.offset||e.focusNode!==d.node||e.focusOffset!==d.offset)&&(t=t.createRange(),t.setStart(s.node,s.offset),e.removeAllRanges(),a>r?(e.addRange(t),e.extend(d.node,d.offset)):(t.setEnd(d.node,d.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var sf=M&&"documentMode"in document&&11>=document.documentMode,Xn=null,Zi=null,Dr=null,Ji=!1;function xl(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ji||Xn==null||Xn!==Q(r)||(r=Xn,"selectionStart"in r&&Xi(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Dr&&Or(Dr,r)||(Dr=r,r=As(Zi,"onSelect"),0<r.length&&(t=new Hi("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=Xn)))}function Is(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Zn={animationend:Is("Animation","AnimationEnd"),animationiteration:Is("Animation","AnimationIteration"),animationstart:Is("Animation","AnimationStart"),transitionend:Is("Transition","TransitionEnd")},ea={},kl={};M&&(kl=document.createElement("div").style,"AnimationEvent"in window||(delete Zn.animationend.animation,delete Zn.animationiteration.animation,delete Zn.animationstart.animation),"TransitionEvent"in window||delete Zn.transitionend.transition);function Ts(e){if(ea[e])return ea[e];if(!Zn[e])return e;var t=Zn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in kl)return ea[e]=t[n];return e}var wl=Ts("animationend"),Sl=Ts("animationiteration"),Nl=Ts("animationstart"),El=Ts("transitionend"),Ll=new Map,Cl="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function hn(e,t){Ll.set(e,t),m(t,[e])}for(var ta=0;ta<Cl.length;ta++){var na=Cl[ta],af=na.toLowerCase(),of=na[0].toUpperCase()+na.slice(1);hn(af,"on"+of)}hn(wl,"onAnimationEnd"),hn(Sl,"onAnimationIteration"),hn(Nl,"onAnimationStart"),hn("dblclick","onDoubleClick"),hn("focusin","onFocus"),hn("focusout","onBlur"),hn(El,"onTransitionEnd"),b("onMouseEnter",["mouseout","mouseover"]),b("onMouseLeave",["mouseout","mouseover"]),b("onPointerEnter",["pointerout","pointerover"]),b("onPointerLeave",["pointerout","pointerover"]),m("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),m("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),m("onBeforeInput",["compositionend","keypress","textInput","paste"]),m("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),m("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),m("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Fr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),lf=new Set("cancel close invalid load scroll toggle".split(" ").concat(Fr));function Ml(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,ic(r,t,void 0,e),e.currentTarget=null}function Rl(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],s=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var d=r.length-1;0<=d;d--){var f=r[d],p=f.instance,S=f.currentTarget;if(f=f.listener,p!==a&&s.isPropagationStopped())break e;Ml(s,f,S),a=p}else for(d=0;d<r.length;d++){if(f=r[d],p=f.instance,S=f.currentTarget,f=f.listener,p!==a&&s.isPropagationStopped())break e;Ml(s,f,S),a=p}}}if(ys)throw e=Ii,ys=!1,Ii=null,e}function Ue(e,t){var n=t[ua];n===void 0&&(n=t[ua]=new Set);var r=e+"__bubble";n.has(r)||(zl(t,e,2,!1),n.add(r))}function ra(e,t,n){var r=0;t&&(r|=4),zl(n,e,r,t)}var Ps="_reactListening"+Math.random().toString(36).slice(2);function Br(e){if(!e[Ps]){e[Ps]=!0,u.forEach(function(n){n!=="selectionchange"&&(lf.has(n)||ra(n,!1,e),ra(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Ps]||(t[Ps]=!0,ra("selectionchange",!1,t))}}function zl(e,t,n,r){switch(Jo(t)){case 1:var s=kc;break;case 4:s=wc;break;default:s=Fi}n=s.bind(null,t,n,e),s=void 0,!ji||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(s=!0),r?s!==void 0?e.addEventListener(t,n,{capture:!0,passive:s}):e.addEventListener(t,n,!0):s!==void 0?e.addEventListener(t,n,{passive:s}):e.addEventListener(t,n,!1)}function sa(e,t,n,r,s){var a=r;if((t&1)===0&&(t&2)===0&&r!==null)e:for(;;){if(r===null)return;var d=r.tag;if(d===3||d===4){var f=r.stateNode.containerInfo;if(f===s||f.nodeType===8&&f.parentNode===s)break;if(d===4)for(d=r.return;d!==null;){var p=d.tag;if((p===3||p===4)&&(p=d.stateNode.containerInfo,p===s||p.nodeType===8&&p.parentNode===s))return;d=d.return}for(;f!==null;){if(d=Tn(f),d===null)return;if(p=d.tag,p===5||p===6){r=a=d;continue e}f=f.parentNode}}r=r.return}gs(function(){var S=a,T=h(n),O=[];e:{var j=Ll.get(e);if(j!==void 0){var K=Hi,X=e;switch(e){case"keypress":if(Rs(n)===0)break e;case"keydown":case"keyup":K=$c;break;case"focusin":X="focus",K=Wi;break;case"focusout":X="blur",K=Wi;break;case"beforeblur":case"afterblur":K=Wi;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":K=nl;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":K=Ec;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":K=Fc;break;case wl:case Sl:case Nl:K=Mc;break;case El:K=Uc;break;case"scroll":K=Sc;break;case"wheel":K=qc;break;case"copy":case"cut":case"paste":K=zc;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":K=sl}var ee=(t&4)!==0,Xe=!ee&&e==="scroll",x=ee?j!==null?j+"Capture":null:j;ee=[];for(var g=S,k;g!==null;){k=g;var F=k.stateNode;if(k.tag===5&&F!==null&&(k=F,x!==null&&(F=Sr(g,x),F!=null&&ee.push(Ur(g,F,k)))),Xe)break;g=g.return}0<ee.length&&(j=new K(j,X,null,n,T),O.push({event:j,listeners:ee}))}}if((t&7)===0){e:{if(j=e==="mouseover"||e==="pointerover",K=e==="mouseout"||e==="pointerout",j&&n!==wr&&(X=n.relatedTarget||n.fromElement)&&(Tn(X)||X[Zt]))break e;if((K||j)&&(j=T.window===T?T:(j=T.ownerDocument)?j.defaultView||j.parentWindow:window,K?(X=n.relatedTarget||n.toElement,K=S,X=X?Tn(X):null,X!==null&&(Xe=In(X),X!==Xe||X.tag!==5&&X.tag!==6)&&(X=null)):(K=null,X=S),K!==X)){if(ee=nl,F="onMouseLeave",x="onMouseEnter",g="mouse",(e==="pointerout"||e==="pointerover")&&(ee=sl,F="onPointerLeave",x="onPointerEnter",g="pointer"),Xe=K==null?j:tr(K),k=X==null?j:tr(X),j=new ee(F,g+"leave",K,n,T),j.target=Xe,j.relatedTarget=k,F=null,Tn(T)===S&&(ee=new ee(x,g+"enter",X,n,T),ee.target=k,ee.relatedTarget=Xe,F=ee),Xe=F,K&&X)t:{for(ee=K,x=X,g=0,k=ee;k;k=Jn(k))g++;for(k=0,F=x;F;F=Jn(F))k++;for(;0<g-k;)ee=Jn(ee),g--;for(;0<k-g;)x=Jn(x),k--;for(;g--;){if(ee===x||x!==null&&ee===x.alternate)break t;ee=Jn(ee),x=Jn(x)}ee=null}else ee=null;K!==null&&_l(O,j,K,ee,!1),X!==null&&Xe!==null&&_l(O,Xe,X,ee,!0)}}e:{if(j=S?tr(S):window,K=j.nodeName&&j.nodeName.toLowerCase(),K==="select"||K==="input"&&j.type==="file")var ne=Xc;else if(ul(j))if(fl)ne=tf;else{ne=Jc;var le=Zc}else(K=j.nodeName)&&K.toLowerCase()==="input"&&(j.type==="checkbox"||j.type==="radio")&&(ne=ef);if(ne&&(ne=ne(e,S))){cl(O,ne,n,T);break e}le&&le(e,j,S),e==="focusout"&&(le=j._wrapperState)&&le.controlled&&j.type==="number"&&wt(j,"number",j.value)}switch(le=S?tr(S):window,e){case"focusin":(ul(le)||le.contentEditable==="true")&&(Xn=le,Zi=S,Dr=null);break;case"focusout":Dr=Zi=Xn=null;break;case"mousedown":Ji=!0;break;case"contextmenu":case"mouseup":case"dragend":Ji=!1,xl(O,n,T);break;case"selectionchange":if(sf)break;case"keydown":case"keyup":xl(O,n,T)}var de;if(Ki)e:{switch(e){case"compositionstart":var he="onCompositionStart";break e;case"compositionend":he="onCompositionEnd";break e;case"compositionupdate":he="onCompositionUpdate";break e}he=void 0}else Gn?ll(e,n)&&(he="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(he="onCompositionStart");he&&(il&&n.locale!=="ko"&&(Gn||he!=="onCompositionStart"?he==="onCompositionEnd"&&Gn&&(de=el()):(mn=T,Ui="value"in mn?mn.value:mn.textContent,Gn=!0)),le=As(S,he),0<le.length&&(he=new rl(he,e,null,n,T),O.push({event:he,listeners:le}),de?he.data=de:(de=dl(n),de!==null&&(he.data=de)))),(de=Wc?Qc(e,n):Kc(e,n))&&(S=As(S,"onBeforeInput"),0<S.length&&(T=new rl("onBeforeInput","beforeinput",null,n,T),O.push({event:T,listeners:S}),T.data=de))}Rl(O,t)})}function Ur(e,t,n){return{instance:e,listener:t,currentTarget:n}}function As(e,t){for(var n=t+"Capture",r=[];e!==null;){var s=e,a=s.stateNode;s.tag===5&&a!==null&&(s=a,a=Sr(e,n),a!=null&&r.unshift(Ur(e,a,s)),a=Sr(e,t),a!=null&&r.push(Ur(e,a,s))),e=e.return}return r}function Jn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function _l(e,t,n,r,s){for(var a=t._reactName,d=[];n!==null&&n!==r;){var f=n,p=f.alternate,S=f.stateNode;if(p!==null&&p===r)break;f.tag===5&&S!==null&&(f=S,s?(p=Sr(n,a),p!=null&&d.unshift(Ur(n,p,f))):s||(p=Sr(n,a),p!=null&&d.push(Ur(n,p,f)))),n=n.return}d.length!==0&&e.push({event:t,listeners:d})}var df=/\r\n?/g,uf=/\u0000|\uFFFD/g;function jl(e){return(typeof e=="string"?e:""+e).replace(df,`
`).replace(uf,"")}function $s(e,t,n){if(t=jl(t),jl(e)!==t&&n)throw Error(i(425))}function Os(){}var ia=null,aa=null;function oa(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var la=typeof setTimeout=="function"?setTimeout:void 0,cf=typeof clearTimeout=="function"?clearTimeout:void 0,Il=typeof Promise=="function"?Promise:void 0,ff=typeof queueMicrotask=="function"?queueMicrotask:typeof Il<"u"?function(e){return Il.resolve(null).then(e).catch(pf)}:la;function pf(e){setTimeout(function(){throw e})}function da(e,t){var n=t,r=0;do{var s=n.nextSibling;if(e.removeChild(n),s&&s.nodeType===8)if(n=s.data,n==="/$"){if(r===0){e.removeChild(s),jr(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=s}while(n);jr(t)}function gn(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Tl(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}var er=Math.random().toString(36).slice(2),Wt="__reactFiber$"+er,Hr="__reactProps$"+er,Zt="__reactContainer$"+er,ua="__reactEvents$"+er,mf="__reactListeners$"+er,hf="__reactHandles$"+er;function Tn(e){var t=e[Wt];if(t)return t;for(var n=e.parentNode;n;){if(t=n[Zt]||n[Wt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Tl(e);e!==null;){if(n=e[Wt])return n;e=Tl(e)}return t}e=n,n=e.parentNode}return null}function qr(e){return e=e[Wt]||e[Zt],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function tr(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(i(33))}function Ds(e){return e[Hr]||null}var ca=[],nr=-1;function vn(e){return{current:e}}function He(e){0>nr||(e.current=ca[nr],ca[nr]=null,nr--)}function Fe(e,t){nr++,ca[nr]=e.current,e.current=t}var yn={},dt=vn(yn),gt=vn(!1),Pn=yn;function rr(e,t){var n=e.type.contextTypes;if(!n)return yn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var s={},a;for(a in n)s[a]=t[a];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=s),s}function vt(e){return e=e.childContextTypes,e!=null}function Fs(){He(gt),He(dt)}function Pl(e,t,n){if(dt.current!==yn)throw Error(i(168));Fe(dt,t),Fe(gt,n)}function Al(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var s in r)if(!(s in t))throw Error(i(108,ue(e)||"Unknown",s));return z({},n,r)}function Bs(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||yn,Pn=dt.current,Fe(dt,e),Fe(gt,gt.current),!0}function $l(e,t,n){var r=e.stateNode;if(!r)throw Error(i(169));n?(e=Al(e,t,Pn),r.__reactInternalMemoizedMergedChildContext=e,He(gt),He(dt),Fe(dt,e)):He(gt),Fe(gt,n)}var Jt=null,Us=!1,fa=!1;function Ol(e){Jt===null?Jt=[e]:Jt.push(e)}function gf(e){Us=!0,Ol(e)}function bn(){if(!fa&&Jt!==null){fa=!0;var e=0,t=Pe;try{var n=Jt;for(Pe=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}Jt=null,Us=!1}catch(s){throw Jt!==null&&(Jt=Jt.slice(e+1)),Fo(Ti,bn),s}finally{Pe=t,fa=!1}}return null}var sr=[],ir=0,Hs=null,qs=0,Rt=[],zt=0,An=null,en=1,tn="";function $n(e,t){sr[ir++]=qs,sr[ir++]=Hs,Hs=e,qs=t}function Dl(e,t,n){Rt[zt++]=en,Rt[zt++]=tn,Rt[zt++]=An,An=e;var r=en;e=tn;var s=32-At(r)-1;r&=~(1<<s),n+=1;var a=32-At(t)+s;if(30<a){var d=s-s%5;a=(r&(1<<d)-1).toString(32),r>>=d,s-=d,en=1<<32-At(t)+s|n<<s|r,tn=a+e}else en=1<<a|n<<s|r,tn=e}function pa(e){e.return!==null&&($n(e,1),Dl(e,1,0))}function ma(e){for(;e===Hs;)Hs=sr[--ir],sr[ir]=null,qs=sr[--ir],sr[ir]=null;for(;e===An;)An=Rt[--zt],Rt[zt]=null,tn=Rt[--zt],Rt[zt]=null,en=Rt[--zt],Rt[zt]=null}var Et=null,Lt=null,qe=!1,Ot=null;function Fl(e,t){var n=Tt(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function Bl(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Et=e,Lt=gn(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Et=e,Lt=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=An!==null?{id:en,overflow:tn}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=Tt(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,Et=e,Lt=null,!0):!1;default:return!1}}function ha(e){return(e.mode&1)!==0&&(e.flags&128)===0}function ga(e){if(qe){var t=Lt;if(t){var n=t;if(!Bl(e,t)){if(ha(e))throw Error(i(418));t=gn(n.nextSibling);var r=Et;t&&Bl(e,t)?Fl(r,n):(e.flags=e.flags&-4097|2,qe=!1,Et=e)}}else{if(ha(e))throw Error(i(418));e.flags=e.flags&-4097|2,qe=!1,Et=e}}}function Ul(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Et=e}function Vs(e){if(e!==Et)return!1;if(!qe)return Ul(e),qe=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!oa(e.type,e.memoizedProps)),t&&(t=Lt)){if(ha(e))throw Hl(),Error(i(418));for(;t;)Fl(e,t),t=gn(t.nextSibling)}if(Ul(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(i(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){Lt=gn(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}Lt=null}}else Lt=Et?gn(e.stateNode.nextSibling):null;return!0}function Hl(){for(var e=Lt;e;)e=gn(e.nextSibling)}function ar(){Lt=Et=null,qe=!1}function va(e){Ot===null?Ot=[e]:Ot.push(e)}var vf=U.ReactCurrentBatchConfig;function Vr(e,t,n){if(e=n.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(i(309));var r=n.stateNode}if(!r)throw Error(i(147,e));var s=r,a=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===a?t.ref:(t=function(d){var f=s.refs;d===null?delete f[a]:f[a]=d},t._stringRef=a,t)}if(typeof e!="string")throw Error(i(284));if(!n._owner)throw Error(i(290,e))}return e}function Ws(e,t){throw e=Object.prototype.toString.call(t),Error(i(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function ql(e){var t=e._init;return t(e._payload)}function Vl(e){function t(x,g){if(e){var k=x.deletions;k===null?(x.deletions=[g],x.flags|=16):k.push(g)}}function n(x,g){if(!e)return null;for(;g!==null;)t(x,g),g=g.sibling;return null}function r(x,g){for(x=new Map;g!==null;)g.key!==null?x.set(g.key,g):x.set(g.index,g),g=g.sibling;return x}function s(x,g){return x=Cn(x,g),x.index=0,x.sibling=null,x}function a(x,g,k){return x.index=k,e?(k=x.alternate,k!==null?(k=k.index,k<g?(x.flags|=2,g):k):(x.flags|=2,g)):(x.flags|=1048576,g)}function d(x){return e&&x.alternate===null&&(x.flags|=2),x}function f(x,g,k,F){return g===null||g.tag!==6?(g=lo(k,x.mode,F),g.return=x,g):(g=s(g,k),g.return=x,g)}function p(x,g,k,F){var ne=k.type;return ne===pe?T(x,g,k.props.children,F,k.key):g!==null&&(g.elementType===ne||typeof ne=="object"&&ne!==null&&ne.$$typeof===me&&ql(ne)===g.type)?(F=s(g,k.props),F.ref=Vr(x,g,k),F.return=x,F):(F=gi(k.type,k.key,k.props,null,x.mode,F),F.ref=Vr(x,g,k),F.return=x,F)}function S(x,g,k,F){return g===null||g.tag!==4||g.stateNode.containerInfo!==k.containerInfo||g.stateNode.implementation!==k.implementation?(g=uo(k,x.mode,F),g.return=x,g):(g=s(g,k.children||[]),g.return=x,g)}function T(x,g,k,F,ne){return g===null||g.tag!==7?(g=Vn(k,x.mode,F,ne),g.return=x,g):(g=s(g,k),g.return=x,g)}function O(x,g,k){if(typeof g=="string"&&g!==""||typeof g=="number")return g=lo(""+g,x.mode,k),g.return=x,g;if(typeof g=="object"&&g!==null){switch(g.$$typeof){case te:return k=gi(g.type,g.key,g.props,null,x.mode,k),k.ref=Vr(x,null,g),k.return=x,k;case ae:return g=uo(g,x.mode,k),g.return=x,g;case me:var F=g._init;return O(x,F(g._payload),k)}if(pt(g)||I(g))return g=Vn(g,x.mode,k,null),g.return=x,g;Ws(x,g)}return null}function j(x,g,k,F){var ne=g!==null?g.key:null;if(typeof k=="string"&&k!==""||typeof k=="number")return ne!==null?null:f(x,g,""+k,F);if(typeof k=="object"&&k!==null){switch(k.$$typeof){case te:return k.key===ne?p(x,g,k,F):null;case ae:return k.key===ne?S(x,g,k,F):null;case me:return ne=k._init,j(x,g,ne(k._payload),F)}if(pt(k)||I(k))return ne!==null?null:T(x,g,k,F,null);Ws(x,k)}return null}function K(x,g,k,F,ne){if(typeof F=="string"&&F!==""||typeof F=="number")return x=x.get(k)||null,f(g,x,""+F,ne);if(typeof F=="object"&&F!==null){switch(F.$$typeof){case te:return x=x.get(F.key===null?k:F.key)||null,p(g,x,F,ne);case ae:return x=x.get(F.key===null?k:F.key)||null,S(g,x,F,ne);case me:var le=F._init;return K(x,g,k,le(F._payload),ne)}if(pt(F)||I(F))return x=x.get(k)||null,T(g,x,F,ne,null);Ws(g,F)}return null}function X(x,g,k,F){for(var ne=null,le=null,de=g,he=g=0,it=null;de!==null&&he<k.length;he++){de.index>he?(it=de,de=null):it=de.sibling;var je=j(x,de,k[he],F);if(je===null){de===null&&(de=it);break}e&&de&&je.alternate===null&&t(x,de),g=a(je,g,he),le===null?ne=je:le.sibling=je,le=je,de=it}if(he===k.length)return n(x,de),qe&&$n(x,he),ne;if(de===null){for(;he<k.length;he++)de=O(x,k[he],F),de!==null&&(g=a(de,g,he),le===null?ne=de:le.sibling=de,le=de);return qe&&$n(x,he),ne}for(de=r(x,de);he<k.length;he++)it=K(de,x,he,k[he],F),it!==null&&(e&&it.alternate!==null&&de.delete(it.key===null?he:it.key),g=a(it,g,he),le===null?ne=it:le.sibling=it,le=it);return e&&de.forEach(function(Mn){return t(x,Mn)}),qe&&$n(x,he),ne}function ee(x,g,k,F){var ne=I(k);if(typeof ne!="function")throw Error(i(150));if(k=ne.call(k),k==null)throw Error(i(151));for(var le=ne=null,de=g,he=g=0,it=null,je=k.next();de!==null&&!je.done;he++,je=k.next()){de.index>he?(it=de,de=null):it=de.sibling;var Mn=j(x,de,je.value,F);if(Mn===null){de===null&&(de=it);break}e&&de&&Mn.alternate===null&&t(x,de),g=a(Mn,g,he),le===null?ne=Mn:le.sibling=Mn,le=Mn,de=it}if(je.done)return n(x,de),qe&&$n(x,he),ne;if(de===null){for(;!je.done;he++,je=k.next())je=O(x,je.value,F),je!==null&&(g=a(je,g,he),le===null?ne=je:le.sibling=je,le=je);return qe&&$n(x,he),ne}for(de=r(x,de);!je.done;he++,je=k.next())je=K(de,x,he,je.value,F),je!==null&&(e&&je.alternate!==null&&de.delete(je.key===null?he:je.key),g=a(je,g,he),le===null?ne=je:le.sibling=je,le=je);return e&&de.forEach(function(Gf){return t(x,Gf)}),qe&&$n(x,he),ne}function Xe(x,g,k,F){if(typeof k=="object"&&k!==null&&k.type===pe&&k.key===null&&(k=k.props.children),typeof k=="object"&&k!==null){switch(k.$$typeof){case te:e:{for(var ne=k.key,le=g;le!==null;){if(le.key===ne){if(ne=k.type,ne===pe){if(le.tag===7){n(x,le.sibling),g=s(le,k.props.children),g.return=x,x=g;break e}}else if(le.elementType===ne||typeof ne=="object"&&ne!==null&&ne.$$typeof===me&&ql(ne)===le.type){n(x,le.sibling),g=s(le,k.props),g.ref=Vr(x,le,k),g.return=x,x=g;break e}n(x,le);break}else t(x,le);le=le.sibling}k.type===pe?(g=Vn(k.props.children,x.mode,F,k.key),g.return=x,x=g):(F=gi(k.type,k.key,k.props,null,x.mode,F),F.ref=Vr(x,g,k),F.return=x,x=F)}return d(x);case ae:e:{for(le=k.key;g!==null;){if(g.key===le)if(g.tag===4&&g.stateNode.containerInfo===k.containerInfo&&g.stateNode.implementation===k.implementation){n(x,g.sibling),g=s(g,k.children||[]),g.return=x,x=g;break e}else{n(x,g);break}else t(x,g);g=g.sibling}g=uo(k,x.mode,F),g.return=x,x=g}return d(x);case me:return le=k._init,Xe(x,g,le(k._payload),F)}if(pt(k))return X(x,g,k,F);if(I(k))return ee(x,g,k,F);Ws(x,k)}return typeof k=="string"&&k!==""||typeof k=="number"?(k=""+k,g!==null&&g.tag===6?(n(x,g.sibling),g=s(g,k),g.return=x,x=g):(n(x,g),g=lo(k,x.mode,F),g.return=x,x=g),d(x)):n(x,g)}return Xe}var or=Vl(!0),Wl=Vl(!1),Qs=vn(null),Ks=null,lr=null,ya=null;function ba(){ya=lr=Ks=null}function xa(e){var t=Qs.current;He(Qs),e._currentValue=t}function ka(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function dr(e,t){Ks=e,ya=lr=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(yt=!0),e.firstContext=null)}function _t(e){var t=e._currentValue;if(ya!==e)if(e={context:e,memoizedValue:t,next:null},lr===null){if(Ks===null)throw Error(i(308));lr=e,Ks.dependencies={lanes:0,firstContext:e}}else lr=lr.next=e;return t}var On=null;function wa(e){On===null?On=[e]:On.push(e)}function Ql(e,t,n,r){var s=t.interleaved;return s===null?(n.next=n,wa(t)):(n.next=s.next,s.next=n),t.interleaved=n,nn(e,r)}function nn(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var xn=!1;function Sa(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Kl(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function rn(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function kn(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(ze&2)!==0){var s=r.pending;return s===null?t.next=t:(t.next=s.next,s.next=t),r.pending=t,nn(e,n)}return s=r.interleaved,s===null?(t.next=t,wa(r)):(t.next=s.next,s.next=t),r.interleaved=t,nn(e,n)}function Ys(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,$i(e,n)}}function Yl(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var s=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var d={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};a===null?s=a=d:a=a.next=d,n=n.next}while(n!==null);a===null?s=a=t:a=a.next=t}else s=a=t;n={baseState:r.baseState,firstBaseUpdate:s,lastBaseUpdate:a,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function Gs(e,t,n,r){var s=e.updateQueue;xn=!1;var a=s.firstBaseUpdate,d=s.lastBaseUpdate,f=s.shared.pending;if(f!==null){s.shared.pending=null;var p=f,S=p.next;p.next=null,d===null?a=S:d.next=S,d=p;var T=e.alternate;T!==null&&(T=T.updateQueue,f=T.lastBaseUpdate,f!==d&&(f===null?T.firstBaseUpdate=S:f.next=S,T.lastBaseUpdate=p))}if(a!==null){var O=s.baseState;d=0,T=S=p=null,f=a;do{var j=f.lane,K=f.eventTime;if((r&j)===j){T!==null&&(T=T.next={eventTime:K,lane:0,tag:f.tag,payload:f.payload,callback:f.callback,next:null});e:{var X=e,ee=f;switch(j=t,K=n,ee.tag){case 1:if(X=ee.payload,typeof X=="function"){O=X.call(K,O,j);break e}O=X;break e;case 3:X.flags=X.flags&-65537|128;case 0:if(X=ee.payload,j=typeof X=="function"?X.call(K,O,j):X,j==null)break e;O=z({},O,j);break e;case 2:xn=!0}}f.callback!==null&&f.lane!==0&&(e.flags|=64,j=s.effects,j===null?s.effects=[f]:j.push(f))}else K={eventTime:K,lane:j,tag:f.tag,payload:f.payload,callback:f.callback,next:null},T===null?(S=T=K,p=O):T=T.next=K,d|=j;if(f=f.next,f===null){if(f=s.shared.pending,f===null)break;j=f,f=j.next,j.next=null,s.lastBaseUpdate=j,s.shared.pending=null}}while(!0);if(T===null&&(p=O),s.baseState=p,s.firstBaseUpdate=S,s.lastBaseUpdate=T,t=s.shared.interleaved,t!==null){s=t;do d|=s.lane,s=s.next;while(s!==t)}else a===null&&(s.shared.lanes=0);Bn|=d,e.lanes=d,e.memoizedState=O}}function Gl(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],s=r.callback;if(s!==null){if(r.callback=null,r=n,typeof s!="function")throw Error(i(191,s));s.call(r)}}}var Wr={},Qt=vn(Wr),Qr=vn(Wr),Kr=vn(Wr);function Dn(e){if(e===Wr)throw Error(i(174));return e}function Na(e,t){switch(Fe(Kr,t),Fe(Qr,e),Fe(Qt,Wr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:br(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=br(t,e)}He(Qt),Fe(Qt,t)}function ur(){He(Qt),He(Qr),He(Kr)}function Xl(e){Dn(Kr.current);var t=Dn(Qt.current),n=br(t,e.type);t!==n&&(Fe(Qr,e),Fe(Qt,n))}function Ea(e){Qr.current===e&&(He(Qt),He(Qr))}var Ve=vn(0);function Xs(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var La=[];function Ca(){for(var e=0;e<La.length;e++)La[e]._workInProgressVersionPrimary=null;La.length=0}var Zs=U.ReactCurrentDispatcher,Ma=U.ReactCurrentBatchConfig,Fn=0,We=null,et=null,rt=null,Js=!1,Yr=!1,Gr=0,yf=0;function ut(){throw Error(i(321))}function Ra(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!$t(e[n],t[n]))return!1;return!0}function za(e,t,n,r,s,a){if(Fn=a,We=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Zs.current=e===null||e.memoizedState===null?wf:Sf,e=n(r,s),Yr){a=0;do{if(Yr=!1,Gr=0,25<=a)throw Error(i(301));a+=1,rt=et=null,t.updateQueue=null,Zs.current=Nf,e=n(r,s)}while(Yr)}if(Zs.current=ni,t=et!==null&&et.next!==null,Fn=0,rt=et=We=null,Js=!1,t)throw Error(i(300));return e}function _a(){var e=Gr!==0;return Gr=0,e}function Kt(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return rt===null?We.memoizedState=rt=e:rt=rt.next=e,rt}function jt(){if(et===null){var e=We.alternate;e=e!==null?e.memoizedState:null}else e=et.next;var t=rt===null?We.memoizedState:rt.next;if(t!==null)rt=t,et=e;else{if(e===null)throw Error(i(310));et=e,e={memoizedState:et.memoizedState,baseState:et.baseState,baseQueue:et.baseQueue,queue:et.queue,next:null},rt===null?We.memoizedState=rt=e:rt=rt.next=e}return rt}function Xr(e,t){return typeof t=="function"?t(e):t}function ja(e){var t=jt(),n=t.queue;if(n===null)throw Error(i(311));n.lastRenderedReducer=e;var r=et,s=r.baseQueue,a=n.pending;if(a!==null){if(s!==null){var d=s.next;s.next=a.next,a.next=d}r.baseQueue=s=a,n.pending=null}if(s!==null){a=s.next,r=r.baseState;var f=d=null,p=null,S=a;do{var T=S.lane;if((Fn&T)===T)p!==null&&(p=p.next={lane:0,action:S.action,hasEagerState:S.hasEagerState,eagerState:S.eagerState,next:null}),r=S.hasEagerState?S.eagerState:e(r,S.action);else{var O={lane:T,action:S.action,hasEagerState:S.hasEagerState,eagerState:S.eagerState,next:null};p===null?(f=p=O,d=r):p=p.next=O,We.lanes|=T,Bn|=T}S=S.next}while(S!==null&&S!==a);p===null?d=r:p.next=f,$t(r,t.memoizedState)||(yt=!0),t.memoizedState=r,t.baseState=d,t.baseQueue=p,n.lastRenderedState=r}if(e=n.interleaved,e!==null){s=e;do a=s.lane,We.lanes|=a,Bn|=a,s=s.next;while(s!==e)}else s===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function Ia(e){var t=jt(),n=t.queue;if(n===null)throw Error(i(311));n.lastRenderedReducer=e;var r=n.dispatch,s=n.pending,a=t.memoizedState;if(s!==null){n.pending=null;var d=s=s.next;do a=e(a,d.action),d=d.next;while(d!==s);$t(a,t.memoizedState)||(yt=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function Zl(){}function Jl(e,t){var n=We,r=jt(),s=t(),a=!$t(r.memoizedState,s);if(a&&(r.memoizedState=s,yt=!0),r=r.queue,Ta(nd.bind(null,n,r,e),[e]),r.getSnapshot!==t||a||rt!==null&&rt.memoizedState.tag&1){if(n.flags|=2048,Zr(9,td.bind(null,n,r,s,t),void 0,null),st===null)throw Error(i(349));(Fn&30)!==0||ed(n,t,s)}return s}function ed(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=We.updateQueue,t===null?(t={lastEffect:null,stores:null},We.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function td(e,t,n,r){t.value=n,t.getSnapshot=r,rd(t)&&sd(e)}function nd(e,t,n){return n(function(){rd(t)&&sd(e)})}function rd(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!$t(e,n)}catch{return!0}}function sd(e){var t=nn(e,1);t!==null&&Ut(t,e,1,-1)}function id(e){var t=Kt();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Xr,lastRenderedState:e},t.queue=e,e=e.dispatch=kf.bind(null,We,e),[t.memoizedState,e]}function Zr(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=We.updateQueue,t===null?(t={lastEffect:null,stores:null},We.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function ad(){return jt().memoizedState}function ei(e,t,n,r){var s=Kt();We.flags|=e,s.memoizedState=Zr(1|t,n,void 0,r===void 0?null:r)}function ti(e,t,n,r){var s=jt();r=r===void 0?null:r;var a=void 0;if(et!==null){var d=et.memoizedState;if(a=d.destroy,r!==null&&Ra(r,d.deps)){s.memoizedState=Zr(t,n,a,r);return}}We.flags|=e,s.memoizedState=Zr(1|t,n,a,r)}function od(e,t){return ei(8390656,8,e,t)}function Ta(e,t){return ti(2048,8,e,t)}function ld(e,t){return ti(4,2,e,t)}function dd(e,t){return ti(4,4,e,t)}function ud(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function cd(e,t,n){return n=n!=null?n.concat([e]):null,ti(4,4,ud.bind(null,t,e),n)}function Pa(){}function fd(e,t){var n=jt();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Ra(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function pd(e,t){var n=jt();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Ra(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function md(e,t,n){return(Fn&21)===0?(e.baseState&&(e.baseState=!1,yt=!0),e.memoizedState=n):($t(n,t)||(n=qo(),We.lanes|=n,Bn|=n,e.baseState=!0),t)}function bf(e,t){var n=Pe;Pe=n!==0&&4>n?n:4,e(!0);var r=Ma.transition;Ma.transition={};try{e(!1),t()}finally{Pe=n,Ma.transition=r}}function hd(){return jt().memoizedState}function xf(e,t,n){var r=En(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},gd(e))vd(t,n);else if(n=Ql(e,t,n,r),n!==null){var s=ht();Ut(n,e,r,s),yd(n,t,r)}}function kf(e,t,n){var r=En(e),s={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(gd(e))vd(t,s);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var d=t.lastRenderedState,f=a(d,n);if(s.hasEagerState=!0,s.eagerState=f,$t(f,d)){var p=t.interleaved;p===null?(s.next=s,wa(t)):(s.next=p.next,p.next=s),t.interleaved=s;return}}catch{}finally{}n=Ql(e,t,s,r),n!==null&&(s=ht(),Ut(n,e,r,s),yd(n,t,r))}}function gd(e){var t=e.alternate;return e===We||t!==null&&t===We}function vd(e,t){Yr=Js=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function yd(e,t,n){if((n&4194240)!==0){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,$i(e,n)}}var ni={readContext:_t,useCallback:ut,useContext:ut,useEffect:ut,useImperativeHandle:ut,useInsertionEffect:ut,useLayoutEffect:ut,useMemo:ut,useReducer:ut,useRef:ut,useState:ut,useDebugValue:ut,useDeferredValue:ut,useTransition:ut,useMutableSource:ut,useSyncExternalStore:ut,useId:ut,unstable_isNewReconciler:!1},wf={readContext:_t,useCallback:function(e,t){return Kt().memoizedState=[e,t===void 0?null:t],e},useContext:_t,useEffect:od,useImperativeHandle:function(e,t,n){return n=n!=null?n.concat([e]):null,ei(4194308,4,ud.bind(null,t,e),n)},useLayoutEffect:function(e,t){return ei(4194308,4,e,t)},useInsertionEffect:function(e,t){return ei(4,2,e,t)},useMemo:function(e,t){var n=Kt();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=Kt();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=xf.bind(null,We,e),[r.memoizedState,e]},useRef:function(e){var t=Kt();return e={current:e},t.memoizedState=e},useState:id,useDebugValue:Pa,useDeferredValue:function(e){return Kt().memoizedState=e},useTransition:function(){var e=id(!1),t=e[0];return e=bf.bind(null,e[1]),Kt().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=We,s=Kt();if(qe){if(n===void 0)throw Error(i(407));n=n()}else{if(n=t(),st===null)throw Error(i(349));(Fn&30)!==0||ed(r,t,n)}s.memoizedState=n;var a={value:n,getSnapshot:t};return s.queue=a,od(nd.bind(null,r,a,e),[e]),r.flags|=2048,Zr(9,td.bind(null,r,a,n,t),void 0,null),n},useId:function(){var e=Kt(),t=st.identifierPrefix;if(qe){var n=tn,r=en;n=(r&~(1<<32-At(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=Gr++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=yf++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},Sf={readContext:_t,useCallback:fd,useContext:_t,useEffect:Ta,useImperativeHandle:cd,useInsertionEffect:ld,useLayoutEffect:dd,useMemo:pd,useReducer:ja,useRef:ad,useState:function(){return ja(Xr)},useDebugValue:Pa,useDeferredValue:function(e){var t=jt();return md(t,et.memoizedState,e)},useTransition:function(){var e=ja(Xr)[0],t=jt().memoizedState;return[e,t]},useMutableSource:Zl,useSyncExternalStore:Jl,useId:hd,unstable_isNewReconciler:!1},Nf={readContext:_t,useCallback:fd,useContext:_t,useEffect:Ta,useImperativeHandle:cd,useInsertionEffect:ld,useLayoutEffect:dd,useMemo:pd,useReducer:Ia,useRef:ad,useState:function(){return Ia(Xr)},useDebugValue:Pa,useDeferredValue:function(e){var t=jt();return et===null?t.memoizedState=e:md(t,et.memoizedState,e)},useTransition:function(){var e=Ia(Xr)[0],t=jt().memoizedState;return[e,t]},useMutableSource:Zl,useSyncExternalStore:Jl,useId:hd,unstable_isNewReconciler:!1};function Dt(e,t){if(e&&e.defaultProps){t=z({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function Aa(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:z({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var ri={isMounted:function(e){return(e=e._reactInternals)?In(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=ht(),s=En(e),a=rn(r,s);a.payload=t,n!=null&&(a.callback=n),t=kn(e,a,s),t!==null&&(Ut(t,e,s,r),Ys(t,e,s))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=ht(),s=En(e),a=rn(r,s);a.tag=1,a.payload=t,n!=null&&(a.callback=n),t=kn(e,a,s),t!==null&&(Ut(t,e,s,r),Ys(t,e,s))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=ht(),r=En(e),s=rn(n,r);s.tag=2,t!=null&&(s.callback=t),t=kn(e,s,r),t!==null&&(Ut(t,e,r,n),Ys(t,e,r))}};function bd(e,t,n,r,s,a,d){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,a,d):t.prototype&&t.prototype.isPureReactComponent?!Or(n,r)||!Or(s,a):!0}function xd(e,t,n){var r=!1,s=yn,a=t.contextType;return typeof a=="object"&&a!==null?a=_t(a):(s=vt(t)?Pn:dt.current,r=t.contextTypes,a=(r=r!=null)?rr(e,s):yn),t=new t(n,a),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=ri,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=s,e.__reactInternalMemoizedMaskedChildContext=a),t}function kd(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&ri.enqueueReplaceState(t,t.state,null)}function $a(e,t,n,r){var s=e.stateNode;s.props=n,s.state=e.memoizedState,s.refs={},Sa(e);var a=t.contextType;typeof a=="object"&&a!==null?s.context=_t(a):(a=vt(t)?Pn:dt.current,s.context=rr(e,a)),s.state=e.memoizedState,a=t.getDerivedStateFromProps,typeof a=="function"&&(Aa(e,t,a,n),s.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof s.getSnapshotBeforeUpdate=="function"||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(t=s.state,typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount(),t!==s.state&&ri.enqueueReplaceState(s,s.state,null),Gs(e,n,s,r),s.state=e.memoizedState),typeof s.componentDidMount=="function"&&(e.flags|=4194308)}function cr(e,t){try{var n="",r=t;do n+=Y(r),r=r.return;while(r);var s=n}catch(a){s=`
Error generating stack: `+a.message+`
`+a.stack}return{value:e,source:t,stack:s,digest:null}}function Oa(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function Da(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}var Ef=typeof WeakMap=="function"?WeakMap:Map;function wd(e,t,n){n=rn(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){ui||(ui=!0,eo=r),Da(e,t)},n}function Sd(e,t,n){n=rn(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var s=t.value;n.payload=function(){return r(s)},n.callback=function(){Da(e,t)}}var a=e.stateNode;return a!==null&&typeof a.componentDidCatch=="function"&&(n.callback=function(){Da(e,t),typeof r!="function"&&(Sn===null?Sn=new Set([this]):Sn.add(this));var d=t.stack;this.componentDidCatch(t.value,{componentStack:d!==null?d:""})}),n}function Nd(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Ef;var s=new Set;r.set(t,s)}else s=r.get(t),s===void 0&&(s=new Set,r.set(t,s));s.has(n)||(s.add(n),e=Df.bind(null,e,t,n),t.then(e,e))}function Ed(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function Ld(e,t,n,r,s){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=rn(-1,1),t.tag=2,kn(n,t,1))),n.lanes|=1),e):(e.flags|=65536,e.lanes=s,e)}var Lf=U.ReactCurrentOwner,yt=!1;function mt(e,t,n,r){t.child=e===null?Wl(t,null,n,r):or(t,e.child,n,r)}function Cd(e,t,n,r,s){n=n.render;var a=t.ref;return dr(t,s),r=za(e,t,n,r,a,s),n=_a(),e!==null&&!yt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,sn(e,t,s)):(qe&&n&&pa(t),t.flags|=1,mt(e,t,r,s),t.child)}function Md(e,t,n,r,s){if(e===null){var a=n.type;return typeof a=="function"&&!oo(a)&&a.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=a,Rd(e,t,a,r,s)):(e=gi(n.type,null,r,t,t.mode,s),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,(e.lanes&s)===0){var d=a.memoizedProps;if(n=n.compare,n=n!==null?n:Or,n(d,r)&&e.ref===t.ref)return sn(e,t,s)}return t.flags|=1,e=Cn(a,r),e.ref=t.ref,e.return=t,t.child=e}function Rd(e,t,n,r,s){if(e!==null){var a=e.memoizedProps;if(Or(a,r)&&e.ref===t.ref)if(yt=!1,t.pendingProps=r=a,(e.lanes&s)!==0)(e.flags&131072)!==0&&(yt=!0);else return t.lanes=e.lanes,sn(e,t,s)}return Fa(e,t,n,r,s)}function zd(e,t,n){var r=t.pendingProps,s=r.children,a=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},Fe(pr,Ct),Ct|=n;else{if((n&1073741824)===0)return e=a!==null?a.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,Fe(pr,Ct),Ct|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=a!==null?a.baseLanes:n,Fe(pr,Ct),Ct|=r}else a!==null?(r=a.baseLanes|n,t.memoizedState=null):r=n,Fe(pr,Ct),Ct|=r;return mt(e,t,s,n),t.child}function _d(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function Fa(e,t,n,r,s){var a=vt(n)?Pn:dt.current;return a=rr(t,a),dr(t,s),n=za(e,t,n,r,a,s),r=_a(),e!==null&&!yt?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,sn(e,t,s)):(qe&&r&&pa(t),t.flags|=1,mt(e,t,n,s),t.child)}function jd(e,t,n,r,s){if(vt(n)){var a=!0;Bs(t)}else a=!1;if(dr(t,s),t.stateNode===null)ii(e,t),xd(t,n,r),$a(t,n,r,s),r=!0;else if(e===null){var d=t.stateNode,f=t.memoizedProps;d.props=f;var p=d.context,S=n.contextType;typeof S=="object"&&S!==null?S=_t(S):(S=vt(n)?Pn:dt.current,S=rr(t,S));var T=n.getDerivedStateFromProps,O=typeof T=="function"||typeof d.getSnapshotBeforeUpdate=="function";O||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(f!==r||p!==S)&&kd(t,d,r,S),xn=!1;var j=t.memoizedState;d.state=j,Gs(t,r,d,s),p=t.memoizedState,f!==r||j!==p||gt.current||xn?(typeof T=="function"&&(Aa(t,n,T,r),p=t.memoizedState),(f=xn||bd(t,n,f,r,j,p,S))?(O||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount()),typeof d.componentDidMount=="function"&&(t.flags|=4194308)):(typeof d.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=p),d.props=r,d.state=p,d.context=S,r=f):(typeof d.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{d=t.stateNode,Kl(e,t),f=t.memoizedProps,S=t.type===t.elementType?f:Dt(t.type,f),d.props=S,O=t.pendingProps,j=d.context,p=n.contextType,typeof p=="object"&&p!==null?p=_t(p):(p=vt(n)?Pn:dt.current,p=rr(t,p));var K=n.getDerivedStateFromProps;(T=typeof K=="function"||typeof d.getSnapshotBeforeUpdate=="function")||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(f!==O||j!==p)&&kd(t,d,r,p),xn=!1,j=t.memoizedState,d.state=j,Gs(t,r,d,s);var X=t.memoizedState;f!==O||j!==X||gt.current||xn?(typeof K=="function"&&(Aa(t,n,K,r),X=t.memoizedState),(S=xn||bd(t,n,S,r,j,X,p)||!1)?(T||typeof d.UNSAFE_componentWillUpdate!="function"&&typeof d.componentWillUpdate!="function"||(typeof d.componentWillUpdate=="function"&&d.componentWillUpdate(r,X,p),typeof d.UNSAFE_componentWillUpdate=="function"&&d.UNSAFE_componentWillUpdate(r,X,p)),typeof d.componentDidUpdate=="function"&&(t.flags|=4),typeof d.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof d.componentDidUpdate!="function"||f===e.memoizedProps&&j===e.memoizedState||(t.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&j===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=X),d.props=r,d.state=X,d.context=p,r=S):(typeof d.componentDidUpdate!="function"||f===e.memoizedProps&&j===e.memoizedState||(t.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&j===e.memoizedState||(t.flags|=1024),r=!1)}return Ba(e,t,n,r,a,s)}function Ba(e,t,n,r,s,a){_d(e,t);var d=(t.flags&128)!==0;if(!r&&!d)return s&&$l(t,n,!1),sn(e,t,a);r=t.stateNode,Lf.current=t;var f=d&&typeof n.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&d?(t.child=or(t,e.child,null,a),t.child=or(t,null,f,a)):mt(e,t,f,a),t.memoizedState=r.state,s&&$l(t,n,!0),t.child}function Id(e){var t=e.stateNode;t.pendingContext?Pl(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Pl(e,t.context,!1),Na(e,t.containerInfo)}function Td(e,t,n,r,s){return ar(),va(s),t.flags|=256,mt(e,t,n,r),t.child}var Ua={dehydrated:null,treeContext:null,retryLane:0};function Ha(e){return{baseLanes:e,cachePool:null,transitions:null}}function Pd(e,t,n){var r=t.pendingProps,s=Ve.current,a=!1,d=(t.flags&128)!==0,f;if((f=d)||(f=e!==null&&e.memoizedState===null?!1:(s&2)!==0),f?(a=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(s|=1),Fe(Ve,s&1),e===null)return ga(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(d=r.children,e=r.fallback,a?(r=t.mode,a=t.child,d={mode:"hidden",children:d},(r&1)===0&&a!==null?(a.childLanes=0,a.pendingProps=d):a=vi(d,r,0,null),e=Vn(e,r,n,null),a.return=t,e.return=t,a.sibling=e,t.child=a,t.child.memoizedState=Ha(n),t.memoizedState=Ua,e):qa(t,d));if(s=e.memoizedState,s!==null&&(f=s.dehydrated,f!==null))return Cf(e,t,d,r,f,s,n);if(a){a=r.fallback,d=t.mode,s=e.child,f=s.sibling;var p={mode:"hidden",children:r.children};return(d&1)===0&&t.child!==s?(r=t.child,r.childLanes=0,r.pendingProps=p,t.deletions=null):(r=Cn(s,p),r.subtreeFlags=s.subtreeFlags&14680064),f!==null?a=Cn(f,a):(a=Vn(a,d,n,null),a.flags|=2),a.return=t,r.return=t,r.sibling=a,t.child=r,r=a,a=t.child,d=e.child.memoizedState,d=d===null?Ha(n):{baseLanes:d.baseLanes|n,cachePool:null,transitions:d.transitions},a.memoizedState=d,a.childLanes=e.childLanes&~n,t.memoizedState=Ua,r}return a=e.child,e=a.sibling,r=Cn(a,{mode:"visible",children:r.children}),(t.mode&1)===0&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function qa(e,t){return t=vi({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function si(e,t,n,r){return r!==null&&va(r),or(t,e.child,null,n),e=qa(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Cf(e,t,n,r,s,a,d){if(n)return t.flags&256?(t.flags&=-257,r=Oa(Error(i(422))),si(e,t,d,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(a=r.fallback,s=t.mode,r=vi({mode:"visible",children:r.children},s,0,null),a=Vn(a,s,d,null),a.flags|=2,r.return=t,a.return=t,r.sibling=a,t.child=r,(t.mode&1)!==0&&or(t,e.child,null,d),t.child.memoizedState=Ha(d),t.memoizedState=Ua,a);if((t.mode&1)===0)return si(e,t,d,null);if(s.data==="$!"){if(r=s.nextSibling&&s.nextSibling.dataset,r)var f=r.dgst;return r=f,a=Error(i(419)),r=Oa(a,r,void 0),si(e,t,d,r)}if(f=(d&e.childLanes)!==0,yt||f){if(r=st,r!==null){switch(d&-d){case 4:s=2;break;case 16:s=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:s=32;break;case 536870912:s=268435456;break;default:s=0}s=(s&(r.suspendedLanes|d))!==0?0:s,s!==0&&s!==a.retryLane&&(a.retryLane=s,nn(e,s),Ut(r,e,s,-1))}return ao(),r=Oa(Error(i(421))),si(e,t,d,r)}return s.data==="$?"?(t.flags|=128,t.child=e.child,t=Ff.bind(null,e),s._reactRetry=t,null):(e=a.treeContext,Lt=gn(s.nextSibling),Et=t,qe=!0,Ot=null,e!==null&&(Rt[zt++]=en,Rt[zt++]=tn,Rt[zt++]=An,en=e.id,tn=e.overflow,An=t),t=qa(t,r.children),t.flags|=4096,t)}function Ad(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ka(e.return,t,n)}function Va(e,t,n,r,s){var a=e.memoizedState;a===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:s}:(a.isBackwards=t,a.rendering=null,a.renderingStartTime=0,a.last=r,a.tail=n,a.tailMode=s)}function $d(e,t,n){var r=t.pendingProps,s=r.revealOrder,a=r.tail;if(mt(e,t,r.children,n),r=Ve.current,(r&2)!==0)r=r&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Ad(e,n,t);else if(e.tag===19)Ad(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(Fe(Ve,r),(t.mode&1)===0)t.memoizedState=null;else switch(s){case"forwards":for(n=t.child,s=null;n!==null;)e=n.alternate,e!==null&&Xs(e)===null&&(s=n),n=n.sibling;n=s,n===null?(s=t.child,t.child=null):(s=n.sibling,n.sibling=null),Va(t,!1,s,n,a);break;case"backwards":for(n=null,s=t.child,t.child=null;s!==null;){if(e=s.alternate,e!==null&&Xs(e)===null){t.child=s;break}e=s.sibling,s.sibling=n,n=s,s=e}Va(t,!0,n,null,a);break;case"together":Va(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function ii(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function sn(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),Bn|=t.lanes,(n&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(i(153));if(t.child!==null){for(e=t.child,n=Cn(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Cn(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Mf(e,t,n){switch(t.tag){case 3:Id(t),ar();break;case 5:Xl(t);break;case 1:vt(t.type)&&Bs(t);break;case 4:Na(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,s=t.memoizedProps.value;Fe(Qs,r._currentValue),r._currentValue=s;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(Fe(Ve,Ve.current&1),t.flags|=128,null):(n&t.child.childLanes)!==0?Pd(e,t,n):(Fe(Ve,Ve.current&1),e=sn(e,t,n),e!==null?e.sibling:null);Fe(Ve,Ve.current&1);break;case 19:if(r=(n&t.childLanes)!==0,(e.flags&128)!==0){if(r)return $d(e,t,n);t.flags|=128}if(s=t.memoizedState,s!==null&&(s.rendering=null,s.tail=null,s.lastEffect=null),Fe(Ve,Ve.current),r)break;return null;case 22:case 23:return t.lanes=0,zd(e,t,n)}return sn(e,t,n)}var Od,Wa,Dd,Fd;Od=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}},Wa=function(){},Dd=function(e,t,n,r){var s=e.memoizedProps;if(s!==r){e=t.stateNode,Dn(Qt.current);var a=null;switch(n){case"input":s=ce(e,s),r=ce(e,r),a=[];break;case"select":s=z({},s,{value:void 0}),r=z({},r,{value:void 0}),a=[];break;case"textarea":s=qt(e,s),r=qt(e,r),a=[];break;default:typeof s.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=Os)}jn(n,r);var d;n=null;for(S in s)if(!r.hasOwnProperty(S)&&s.hasOwnProperty(S)&&s[S]!=null)if(S==="style"){var f=s[S];for(d in f)f.hasOwnProperty(d)&&(n||(n={}),n[d]="")}else S!=="dangerouslySetInnerHTML"&&S!=="children"&&S!=="suppressContentEditableWarning"&&S!=="suppressHydrationWarning"&&S!=="autoFocus"&&(v.hasOwnProperty(S)?a||(a=[]):(a=a||[]).push(S,null));for(S in r){var p=r[S];if(f=s!=null?s[S]:void 0,r.hasOwnProperty(S)&&p!==f&&(p!=null||f!=null))if(S==="style")if(f){for(d in f)!f.hasOwnProperty(d)||p&&p.hasOwnProperty(d)||(n||(n={}),n[d]="");for(d in p)p.hasOwnProperty(d)&&f[d]!==p[d]&&(n||(n={}),n[d]=p[d])}else n||(a||(a=[]),a.push(S,n)),n=p;else S==="dangerouslySetInnerHTML"?(p=p?p.__html:void 0,f=f?f.__html:void 0,p!=null&&f!==p&&(a=a||[]).push(S,p)):S==="children"?typeof p!="string"&&typeof p!="number"||(a=a||[]).push(S,""+p):S!=="suppressContentEditableWarning"&&S!=="suppressHydrationWarning"&&(v.hasOwnProperty(S)?(p!=null&&S==="onScroll"&&Ue("scroll",e),a||f===p||(a=[])):(a=a||[]).push(S,p))}n&&(a=a||[]).push("style",n);var S=a;(t.updateQueue=S)&&(t.flags|=4)}},Fd=function(e,t,n,r){n!==r&&(t.flags|=4)};function Jr(e,t){if(!qe)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function ct(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags&14680064,r|=s.flags&14680064,s.return=e,s=s.sibling;else for(s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags,r|=s.flags,s.return=e,s=s.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Rf(e,t,n){var r=t.pendingProps;switch(ma(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ct(t),null;case 1:return vt(t.type)&&Fs(),ct(t),null;case 3:return r=t.stateNode,ur(),He(gt),He(dt),Ca(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(Vs(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,Ot!==null&&(ro(Ot),Ot=null))),Wa(e,t),ct(t),null;case 5:Ea(t);var s=Dn(Kr.current);if(n=t.type,e!==null&&t.stateNode!=null)Dd(e,t,n,r,s),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(i(166));return ct(t),null}if(e=Dn(Qt.current),Vs(t)){r=t.stateNode,n=t.type;var a=t.memoizedProps;switch(r[Wt]=t,r[Hr]=a,e=(t.mode&1)!==0,n){case"dialog":Ue("cancel",r),Ue("close",r);break;case"iframe":case"object":case"embed":Ue("load",r);break;case"video":case"audio":for(s=0;s<Fr.length;s++)Ue(Fr[s],r);break;case"source":Ue("error",r);break;case"img":case"image":case"link":Ue("error",r),Ue("load",r);break;case"details":Ue("toggle",r);break;case"input":ye(r,a),Ue("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!a.multiple},Ue("invalid",r);break;case"textarea":vr(r,a),Ue("invalid",r)}jn(n,a),s=null;for(var d in a)if(a.hasOwnProperty(d)){var f=a[d];d==="children"?typeof f=="string"?r.textContent!==f&&(a.suppressHydrationWarning!==!0&&$s(r.textContent,f,e),s=["children",f]):typeof f=="number"&&r.textContent!==""+f&&(a.suppressHydrationWarning!==!0&&$s(r.textContent,f,e),s=["children",""+f]):v.hasOwnProperty(d)&&f!=null&&d==="onScroll"&&Ue("scroll",r)}switch(n){case"input":Qe(r),Ke(r,a,!0);break;case"textarea":Qe(r),ps(r);break;case"select":case"option":break;default:typeof a.onClick=="function"&&(r.onclick=Os)}r=s,t.updateQueue=r,r!==null&&(t.flags|=4)}else{d=s.nodeType===9?s:s.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=yr(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=d.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=d.createElement(n,{is:r.is}):(e=d.createElement(n),n==="select"&&(d=e,r.multiple?d.multiple=!0:r.size&&(d.size=r.size))):e=d.createElementNS(e,n),e[Wt]=t,e[Hr]=r,Od(e,t,!1,!1),t.stateNode=e;e:{switch(d=Wn(n,r),n){case"dialog":Ue("cancel",e),Ue("close",e),s=r;break;case"iframe":case"object":case"embed":Ue("load",e),s=r;break;case"video":case"audio":for(s=0;s<Fr.length;s++)Ue(Fr[s],e);s=r;break;case"source":Ue("error",e),s=r;break;case"img":case"image":case"link":Ue("error",e),Ue("load",e),s=r;break;case"details":Ue("toggle",e),s=r;break;case"input":ye(e,r),s=ce(e,r),Ue("invalid",e);break;case"option":s=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},s=z({},r,{value:void 0}),Ue("invalid",e);break;case"textarea":vr(e,r),s=qt(e,r),Ue("invalid",e);break;default:s=r}jn(n,s),f=s;for(a in f)if(f.hasOwnProperty(a)){var p=f[a];a==="style"?hs(e,p):a==="dangerouslySetInnerHTML"?(p=p?p.__html:void 0,p!=null&&ms(e,p)):a==="children"?typeof p=="string"?(n!=="textarea"||p!=="")&&Pt(e,p):typeof p=="number"&&Pt(e,""+p):a!=="suppressContentEditableWarning"&&a!=="suppressHydrationWarning"&&a!=="autoFocus"&&(v.hasOwnProperty(a)?p!=null&&a==="onScroll"&&Ue("scroll",e):p!=null&&Le(e,a,p,d))}switch(n){case"input":Qe(e),Ke(e,r,!1);break;case"textarea":Qe(e),ps(e);break;case"option":r.value!=null&&e.setAttribute("value",""+ve(r.value));break;case"select":e.multiple=!!r.multiple,a=r.value,a!=null?Be(e,!!r.multiple,a,!1):r.defaultValue!=null&&Be(e,!!r.multiple,r.defaultValue,!0);break;default:typeof s.onClick=="function"&&(e.onclick=Os)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return ct(t),null;case 6:if(e&&t.stateNode!=null)Fd(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(i(166));if(n=Dn(Kr.current),Dn(Qt.current),Vs(t)){if(r=t.stateNode,n=t.memoizedProps,r[Wt]=t,(a=r.nodeValue!==n)&&(e=Et,e!==null))switch(e.tag){case 3:$s(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&$s(r.nodeValue,n,(e.mode&1)!==0)}a&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[Wt]=t,t.stateNode=r}return ct(t),null;case 13:if(He(Ve),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(qe&&Lt!==null&&(t.mode&1)!==0&&(t.flags&128)===0)Hl(),ar(),t.flags|=98560,a=!1;else if(a=Vs(t),r!==null&&r.dehydrated!==null){if(e===null){if(!a)throw Error(i(318));if(a=t.memoizedState,a=a!==null?a.dehydrated:null,!a)throw Error(i(317));a[Wt]=t}else ar(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;ct(t),a=!1}else Ot!==null&&(ro(Ot),Ot=null),a=!0;if(!a)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=n,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(Ve.current&1)!==0?tt===0&&(tt=3):ao())),t.updateQueue!==null&&(t.flags|=4),ct(t),null);case 4:return ur(),Wa(e,t),e===null&&Br(t.stateNode.containerInfo),ct(t),null;case 10:return xa(t.type._context),ct(t),null;case 17:return vt(t.type)&&Fs(),ct(t),null;case 19:if(He(Ve),a=t.memoizedState,a===null)return ct(t),null;if(r=(t.flags&128)!==0,d=a.rendering,d===null)if(r)Jr(a,!1);else{if(tt!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(d=Xs(e),d!==null){for(t.flags|=128,Jr(a,!1),r=d.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n,n=t.child;n!==null;)a=n,e=r,a.flags&=14680066,d=a.alternate,d===null?(a.childLanes=0,a.lanes=e,a.child=null,a.subtreeFlags=0,a.memoizedProps=null,a.memoizedState=null,a.updateQueue=null,a.dependencies=null,a.stateNode=null):(a.childLanes=d.childLanes,a.lanes=d.lanes,a.child=d.child,a.subtreeFlags=0,a.deletions=null,a.memoizedProps=d.memoizedProps,a.memoizedState=d.memoizedState,a.updateQueue=d.updateQueue,a.type=d.type,e=d.dependencies,a.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return Fe(Ve,Ve.current&1|2),t.child}e=e.sibling}a.tail!==null&&Ge()>mr&&(t.flags|=128,r=!0,Jr(a,!1),t.lanes=4194304)}else{if(!r)if(e=Xs(d),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),Jr(a,!0),a.tail===null&&a.tailMode==="hidden"&&!d.alternate&&!qe)return ct(t),null}else 2*Ge()-a.renderingStartTime>mr&&n!==1073741824&&(t.flags|=128,r=!0,Jr(a,!1),t.lanes=4194304);a.isBackwards?(d.sibling=t.child,t.child=d):(n=a.last,n!==null?n.sibling=d:t.child=d,a.last=d)}return a.tail!==null?(t=a.tail,a.rendering=t,a.tail=t.sibling,a.renderingStartTime=Ge(),t.sibling=null,n=Ve.current,Fe(Ve,r?n&1|2:n&1),t):(ct(t),null);case 22:case 23:return io(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&(t.mode&1)!==0?(Ct&1073741824)!==0&&(ct(t),t.subtreeFlags&6&&(t.flags|=8192)):ct(t),null;case 24:return null;case 25:return null}throw Error(i(156,t.tag))}function zf(e,t){switch(ma(t),t.tag){case 1:return vt(t.type)&&Fs(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return ur(),He(gt),He(dt),Ca(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return Ea(t),null;case 13:if(He(Ve),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(i(340));ar()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return He(Ve),null;case 4:return ur(),null;case 10:return xa(t.type._context),null;case 22:case 23:return io(),null;case 24:return null;default:return null}}var ai=!1,ft=!1,_f=typeof WeakSet=="function"?WeakSet:Set,G=null;function fr(e,t){var n=e.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){Ye(e,t,r)}else n.current=null}function Qa(e,t,n){try{n()}catch(r){Ye(e,t,r)}}var Bd=!1;function jf(e,t){if(ia=Ls,e=bl(),Xi(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var s=r.anchorOffset,a=r.focusNode;r=r.focusOffset;try{n.nodeType,a.nodeType}catch{n=null;break e}var d=0,f=-1,p=-1,S=0,T=0,O=e,j=null;t:for(;;){for(var K;O!==n||s!==0&&O.nodeType!==3||(f=d+s),O!==a||r!==0&&O.nodeType!==3||(p=d+r),O.nodeType===3&&(d+=O.nodeValue.length),(K=O.firstChild)!==null;)j=O,O=K;for(;;){if(O===e)break t;if(j===n&&++S===s&&(f=d),j===a&&++T===r&&(p=d),(K=O.nextSibling)!==null)break;O=j,j=O.parentNode}O=K}n=f===-1||p===-1?null:{start:f,end:p}}else n=null}n=n||{start:0,end:0}}else n=null;for(aa={focusedElem:e,selectionRange:n},Ls=!1,G=t;G!==null;)if(t=G,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,G=e;else for(;G!==null;){t=G;try{var X=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(X!==null){var ee=X.memoizedProps,Xe=X.memoizedState,x=t.stateNode,g=x.getSnapshotBeforeUpdate(t.elementType===t.type?ee:Dt(t.type,ee),Xe);x.__reactInternalSnapshotBeforeUpdate=g}break;case 3:var k=t.stateNode.containerInfo;k.nodeType===1?k.textContent="":k.nodeType===9&&k.documentElement&&k.removeChild(k.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(i(163))}}catch(F){Ye(t,t.return,F)}if(e=t.sibling,e!==null){e.return=t.return,G=e;break}G=t.return}return X=Bd,Bd=!1,X}function es(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var s=r=r.next;do{if((s.tag&e)===e){var a=s.destroy;s.destroy=void 0,a!==void 0&&Qa(t,n,a)}s=s.next}while(s!==r)}}function oi(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function Ka(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t=="function"?t(e):t.current=e}}function Ud(e){var t=e.alternate;t!==null&&(e.alternate=null,Ud(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[Wt],delete t[Hr],delete t[ua],delete t[mf],delete t[hf])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Hd(e){return e.tag===5||e.tag===3||e.tag===4}function qd(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Hd(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Ya(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=Os));else if(r!==4&&(e=e.child,e!==null))for(Ya(e,t,n),e=e.sibling;e!==null;)Ya(e,t,n),e=e.sibling}function Ga(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Ga(e,t,n),e=e.sibling;e!==null;)Ga(e,t,n),e=e.sibling}var at=null,Ft=!1;function wn(e,t,n){for(n=n.child;n!==null;)Vd(e,t,n),n=n.sibling}function Vd(e,t,n){if(Vt&&typeof Vt.onCommitFiberUnmount=="function")try{Vt.onCommitFiberUnmount(xs,n)}catch{}switch(n.tag){case 5:ft||fr(n,t);case 6:var r=at,s=Ft;at=null,wn(e,t,n),at=r,Ft=s,at!==null&&(Ft?(e=at,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):at.removeChild(n.stateNode));break;case 18:at!==null&&(Ft?(e=at,n=n.stateNode,e.nodeType===8?da(e.parentNode,n):e.nodeType===1&&da(e,n),jr(e)):da(at,n.stateNode));break;case 4:r=at,s=Ft,at=n.stateNode.containerInfo,Ft=!0,wn(e,t,n),at=r,Ft=s;break;case 0:case 11:case 14:case 15:if(!ft&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){s=r=r.next;do{var a=s,d=a.destroy;a=a.tag,d!==void 0&&((a&2)!==0||(a&4)!==0)&&Qa(n,t,d),s=s.next}while(s!==r)}wn(e,t,n);break;case 1:if(!ft&&(fr(n,t),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(f){Ye(n,t,f)}wn(e,t,n);break;case 21:wn(e,t,n);break;case 22:n.mode&1?(ft=(r=ft)||n.memoizedState!==null,wn(e,t,n),ft=r):wn(e,t,n);break;default:wn(e,t,n)}}function Wd(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new _f),t.forEach(function(r){var s=Bf.bind(null,e,r);n.has(r)||(n.add(r),r.then(s,s))})}}function Bt(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var s=n[r];try{var a=e,d=t,f=d;e:for(;f!==null;){switch(f.tag){case 5:at=f.stateNode,Ft=!1;break e;case 3:at=f.stateNode.containerInfo,Ft=!0;break e;case 4:at=f.stateNode.containerInfo,Ft=!0;break e}f=f.return}if(at===null)throw Error(i(160));Vd(a,d,s),at=null,Ft=!1;var p=s.alternate;p!==null&&(p.return=null),s.return=null}catch(S){Ye(s,t,S)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Qd(t,e),t=t.sibling}function Qd(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(Bt(t,e),Yt(e),r&4){try{es(3,e,e.return),oi(3,e)}catch(ee){Ye(e,e.return,ee)}try{es(5,e,e.return)}catch(ee){Ye(e,e.return,ee)}}break;case 1:Bt(t,e),Yt(e),r&512&&n!==null&&fr(n,n.return);break;case 5:if(Bt(t,e),Yt(e),r&512&&n!==null&&fr(n,n.return),e.flags&32){var s=e.stateNode;try{Pt(s,"")}catch(ee){Ye(e,e.return,ee)}}if(r&4&&(s=e.stateNode,s!=null)){var a=e.memoizedProps,d=n!==null?n.memoizedProps:a,f=e.type,p=e.updateQueue;if(e.updateQueue=null,p!==null)try{f==="input"&&a.type==="radio"&&a.name!=null&&_e(s,a),Wn(f,d);var S=Wn(f,a);for(d=0;d<p.length;d+=2){var T=p[d],O=p[d+1];T==="style"?hs(s,O):T==="dangerouslySetInnerHTML"?ms(s,O):T==="children"?Pt(s,O):Le(s,T,O,S)}switch(f){case"input":Oe(s,a);break;case"textarea":fs(s,a);break;case"select":var j=s._wrapperState.wasMultiple;s._wrapperState.wasMultiple=!!a.multiple;var K=a.value;K!=null?Be(s,!!a.multiple,K,!1):j!==!!a.multiple&&(a.defaultValue!=null?Be(s,!!a.multiple,a.defaultValue,!0):Be(s,!!a.multiple,a.multiple?[]:"",!1))}s[Hr]=a}catch(ee){Ye(e,e.return,ee)}}break;case 6:if(Bt(t,e),Yt(e),r&4){if(e.stateNode===null)throw Error(i(162));s=e.stateNode,a=e.memoizedProps;try{s.nodeValue=a}catch(ee){Ye(e,e.return,ee)}}break;case 3:if(Bt(t,e),Yt(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{jr(t.containerInfo)}catch(ee){Ye(e,e.return,ee)}break;case 4:Bt(t,e),Yt(e);break;case 13:Bt(t,e),Yt(e),s=e.child,s.flags&8192&&(a=s.memoizedState!==null,s.stateNode.isHidden=a,!a||s.alternate!==null&&s.alternate.memoizedState!==null||(Ja=Ge())),r&4&&Wd(e);break;case 22:if(T=n!==null&&n.memoizedState!==null,e.mode&1?(ft=(S=ft)||T,Bt(t,e),ft=S):Bt(t,e),Yt(e),r&8192){if(S=e.memoizedState!==null,(e.stateNode.isHidden=S)&&!T&&(e.mode&1)!==0)for(G=e,T=e.child;T!==null;){for(O=G=T;G!==null;){switch(j=G,K=j.child,j.tag){case 0:case 11:case 14:case 15:es(4,j,j.return);break;case 1:fr(j,j.return);var X=j.stateNode;if(typeof X.componentWillUnmount=="function"){r=j,n=j.return;try{t=r,X.props=t.memoizedProps,X.state=t.memoizedState,X.componentWillUnmount()}catch(ee){Ye(r,n,ee)}}break;case 5:fr(j,j.return);break;case 22:if(j.memoizedState!==null){Gd(O);continue}}K!==null?(K.return=j,G=K):Gd(O)}T=T.sibling}e:for(T=null,O=e;;){if(O.tag===5){if(T===null){T=O;try{s=O.stateNode,S?(a=s.style,typeof a.setProperty=="function"?a.setProperty("display","none","important"):a.display="none"):(f=O.stateNode,p=O.memoizedProps.style,d=p!=null&&p.hasOwnProperty("display")?p.display:null,f.style.display=xr("display",d))}catch(ee){Ye(e,e.return,ee)}}}else if(O.tag===6){if(T===null)try{O.stateNode.nodeValue=S?"":O.memoizedProps}catch(ee){Ye(e,e.return,ee)}}else if((O.tag!==22&&O.tag!==23||O.memoizedState===null||O===e)&&O.child!==null){O.child.return=O,O=O.child;continue}if(O===e)break e;for(;O.sibling===null;){if(O.return===null||O.return===e)break e;T===O&&(T=null),O=O.return}T===O&&(T=null),O.sibling.return=O.return,O=O.sibling}}break;case 19:Bt(t,e),Yt(e),r&4&&Wd(e);break;case 21:break;default:Bt(t,e),Yt(e)}}function Yt(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(Hd(n)){var r=n;break e}n=n.return}throw Error(i(160))}switch(r.tag){case 5:var s=r.stateNode;r.flags&32&&(Pt(s,""),r.flags&=-33);var a=qd(e);Ga(e,a,s);break;case 3:case 4:var d=r.stateNode.containerInfo,f=qd(e);Ya(e,f,d);break;default:throw Error(i(161))}}catch(p){Ye(e,e.return,p)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function If(e,t,n){G=e,Kd(e)}function Kd(e,t,n){for(var r=(e.mode&1)!==0;G!==null;){var s=G,a=s.child;if(s.tag===22&&r){var d=s.memoizedState!==null||ai;if(!d){var f=s.alternate,p=f!==null&&f.memoizedState!==null||ft;f=ai;var S=ft;if(ai=d,(ft=p)&&!S)for(G=s;G!==null;)d=G,p=d.child,d.tag===22&&d.memoizedState!==null?Xd(s):p!==null?(p.return=d,G=p):Xd(s);for(;a!==null;)G=a,Kd(a),a=a.sibling;G=s,ai=f,ft=S}Yd(e)}else(s.subtreeFlags&8772)!==0&&a!==null?(a.return=s,G=a):Yd(e)}}function Yd(e){for(;G!==null;){var t=G;if((t.flags&8772)!==0){var n=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:ft||oi(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!ft)if(n===null)r.componentDidMount();else{var s=t.elementType===t.type?n.memoizedProps:Dt(t.type,n.memoizedProps);r.componentDidUpdate(s,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var a=t.updateQueue;a!==null&&Gl(t,a,r);break;case 3:var d=t.updateQueue;if(d!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}Gl(t,d,n)}break;case 5:var f=t.stateNode;if(n===null&&t.flags&4){n=f;var p=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":p.autoFocus&&n.focus();break;case"img":p.src&&(n.src=p.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var S=t.alternate;if(S!==null){var T=S.memoizedState;if(T!==null){var O=T.dehydrated;O!==null&&jr(O)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(i(163))}ft||t.flags&512&&Ka(t)}catch(j){Ye(t,t.return,j)}}if(t===e){G=null;break}if(n=t.sibling,n!==null){n.return=t.return,G=n;break}G=t.return}}function Gd(e){for(;G!==null;){var t=G;if(t===e){G=null;break}var n=t.sibling;if(n!==null){n.return=t.return,G=n;break}G=t.return}}function Xd(e){for(;G!==null;){var t=G;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{oi(4,t)}catch(p){Ye(t,n,p)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var s=t.return;try{r.componentDidMount()}catch(p){Ye(t,s,p)}}var a=t.return;try{Ka(t)}catch(p){Ye(t,a,p)}break;case 5:var d=t.return;try{Ka(t)}catch(p){Ye(t,d,p)}}}catch(p){Ye(t,t.return,p)}if(t===e){G=null;break}var f=t.sibling;if(f!==null){f.return=t.return,G=f;break}G=t.return}}var Tf=Math.ceil,li=U.ReactCurrentDispatcher,Xa=U.ReactCurrentOwner,It=U.ReactCurrentBatchConfig,ze=0,st=null,Ze=null,ot=0,Ct=0,pr=vn(0),tt=0,ts=null,Bn=0,di=0,Za=0,ns=null,bt=null,Ja=0,mr=1/0,an=null,ui=!1,eo=null,Sn=null,ci=!1,Nn=null,fi=0,rs=0,to=null,pi=-1,mi=0;function ht(){return(ze&6)!==0?Ge():pi!==-1?pi:pi=Ge()}function En(e){return(e.mode&1)===0?1:(ze&2)!==0&&ot!==0?ot&-ot:vf.transition!==null?(mi===0&&(mi=qo()),mi):(e=Pe,e!==0||(e=window.event,e=e===void 0?16:Jo(e.type)),e)}function Ut(e,t,n,r){if(50<rs)throw rs=0,to=null,Error(i(185));Cr(e,n,r),((ze&2)===0||e!==st)&&(e===st&&((ze&2)===0&&(di|=n),tt===4&&Ln(e,ot)),xt(e,r),n===1&&ze===0&&(t.mode&1)===0&&(mr=Ge()+500,Us&&bn()))}function xt(e,t){var n=e.callbackNode;gc(e,t);var r=Ss(e,e===st?ot:0);if(r===0)n!==null&&Bo(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&Bo(n),t===1)e.tag===0?gf(Jd.bind(null,e)):Ol(Jd.bind(null,e)),ff(function(){(ze&6)===0&&bn()}),n=null;else{switch(Vo(r)){case 1:n=Ti;break;case 4:n=Uo;break;case 16:n=bs;break;case 536870912:n=Ho;break;default:n=bs}n=ou(n,Zd.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function Zd(e,t){if(pi=-1,mi=0,(ze&6)!==0)throw Error(i(327));var n=e.callbackNode;if(hr()&&e.callbackNode!==n)return null;var r=Ss(e,e===st?ot:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||t)t=hi(e,r);else{t=r;var s=ze;ze|=2;var a=tu();(st!==e||ot!==t)&&(an=null,mr=Ge()+500,Hn(e,t));do try{$f();break}catch(f){eu(e,f)}while(!0);ba(),li.current=a,ze=s,Ze!==null?t=0:(st=null,ot=0,t=tt)}if(t!==0){if(t===2&&(s=Pi(e),s!==0&&(r=s,t=no(e,s))),t===1)throw n=ts,Hn(e,0),Ln(e,r),xt(e,Ge()),n;if(t===6)Ln(e,r);else{if(s=e.current.alternate,(r&30)===0&&!Pf(s)&&(t=hi(e,r),t===2&&(a=Pi(e),a!==0&&(r=a,t=no(e,a))),t===1))throw n=ts,Hn(e,0),Ln(e,r),xt(e,Ge()),n;switch(e.finishedWork=s,e.finishedLanes=r,t){case 0:case 1:throw Error(i(345));case 2:qn(e,bt,an);break;case 3:if(Ln(e,r),(r&130023424)===r&&(t=Ja+500-Ge(),10<t)){if(Ss(e,0)!==0)break;if(s=e.suspendedLanes,(s&r)!==r){ht(),e.pingedLanes|=e.suspendedLanes&s;break}e.timeoutHandle=la(qn.bind(null,e,bt,an),t);break}qn(e,bt,an);break;case 4:if(Ln(e,r),(r&4194240)===r)break;for(t=e.eventTimes,s=-1;0<r;){var d=31-At(r);a=1<<d,d=t[d],d>s&&(s=d),r&=~a}if(r=s,r=Ge()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Tf(r/1960))-r,10<r){e.timeoutHandle=la(qn.bind(null,e,bt,an),r);break}qn(e,bt,an);break;case 5:qn(e,bt,an);break;default:throw Error(i(329))}}}return xt(e,Ge()),e.callbackNode===n?Zd.bind(null,e):null}function no(e,t){var n=ns;return e.current.memoizedState.isDehydrated&&(Hn(e,t).flags|=256),e=hi(e,t),e!==2&&(t=bt,bt=n,t!==null&&ro(t)),e}function ro(e){bt===null?bt=e:bt.push.apply(bt,e)}function Pf(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var s=n[r],a=s.getSnapshot;s=s.value;try{if(!$t(a(),s))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Ln(e,t){for(t&=~Za,t&=~di,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-At(t),r=1<<n;e[n]=-1,t&=~r}}function Jd(e){if((ze&6)!==0)throw Error(i(327));hr();var t=Ss(e,0);if((t&1)===0)return xt(e,Ge()),null;var n=hi(e,t);if(e.tag!==0&&n===2){var r=Pi(e);r!==0&&(t=r,n=no(e,r))}if(n===1)throw n=ts,Hn(e,0),Ln(e,t),xt(e,Ge()),n;if(n===6)throw Error(i(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,qn(e,bt,an),xt(e,Ge()),null}function so(e,t){var n=ze;ze|=1;try{return e(t)}finally{ze=n,ze===0&&(mr=Ge()+500,Us&&bn())}}function Un(e){Nn!==null&&Nn.tag===0&&(ze&6)===0&&hr();var t=ze;ze|=1;var n=It.transition,r=Pe;try{if(It.transition=null,Pe=1,e)return e()}finally{Pe=r,It.transition=n,ze=t,(ze&6)===0&&bn()}}function io(){Ct=pr.current,He(pr)}function Hn(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,cf(n)),Ze!==null)for(n=Ze.return;n!==null;){var r=n;switch(ma(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&Fs();break;case 3:ur(),He(gt),He(dt),Ca();break;case 5:Ea(r);break;case 4:ur();break;case 13:He(Ve);break;case 19:He(Ve);break;case 10:xa(r.type._context);break;case 22:case 23:io()}n=n.return}if(st=e,Ze=e=Cn(e.current,null),ot=Ct=t,tt=0,ts=null,Za=di=Bn=0,bt=ns=null,On!==null){for(t=0;t<On.length;t++)if(n=On[t],r=n.interleaved,r!==null){n.interleaved=null;var s=r.next,a=n.pending;if(a!==null){var d=a.next;a.next=s,r.next=d}n.pending=r}On=null}return e}function eu(e,t){do{var n=Ze;try{if(ba(),Zs.current=ni,Js){for(var r=We.memoizedState;r!==null;){var s=r.queue;s!==null&&(s.pending=null),r=r.next}Js=!1}if(Fn=0,rt=et=We=null,Yr=!1,Gr=0,Xa.current=null,n===null||n.return===null){tt=1,ts=t,Ze=null;break}e:{var a=e,d=n.return,f=n,p=t;if(t=ot,f.flags|=32768,p!==null&&typeof p=="object"&&typeof p.then=="function"){var S=p,T=f,O=T.tag;if((T.mode&1)===0&&(O===0||O===11||O===15)){var j=T.alternate;j?(T.updateQueue=j.updateQueue,T.memoizedState=j.memoizedState,T.lanes=j.lanes):(T.updateQueue=null,T.memoizedState=null)}var K=Ed(d);if(K!==null){K.flags&=-257,Ld(K,d,f,a,t),K.mode&1&&Nd(a,S,t),t=K,p=S;var X=t.updateQueue;if(X===null){var ee=new Set;ee.add(p),t.updateQueue=ee}else X.add(p);break e}else{if((t&1)===0){Nd(a,S,t),ao();break e}p=Error(i(426))}}else if(qe&&f.mode&1){var Xe=Ed(d);if(Xe!==null){(Xe.flags&65536)===0&&(Xe.flags|=256),Ld(Xe,d,f,a,t),va(cr(p,f));break e}}a=p=cr(p,f),tt!==4&&(tt=2),ns===null?ns=[a]:ns.push(a),a=d;do{switch(a.tag){case 3:a.flags|=65536,t&=-t,a.lanes|=t;var x=wd(a,p,t);Yl(a,x);break e;case 1:f=p;var g=a.type,k=a.stateNode;if((a.flags&128)===0&&(typeof g.getDerivedStateFromError=="function"||k!==null&&typeof k.componentDidCatch=="function"&&(Sn===null||!Sn.has(k)))){a.flags|=65536,t&=-t,a.lanes|=t;var F=Sd(a,f,t);Yl(a,F);break e}}a=a.return}while(a!==null)}ru(n)}catch(ne){t=ne,Ze===n&&n!==null&&(Ze=n=n.return);continue}break}while(!0)}function tu(){var e=li.current;return li.current=ni,e===null?ni:e}function ao(){(tt===0||tt===3||tt===2)&&(tt=4),st===null||(Bn&268435455)===0&&(di&268435455)===0||Ln(st,ot)}function hi(e,t){var n=ze;ze|=2;var r=tu();(st!==e||ot!==t)&&(an=null,Hn(e,t));do try{Af();break}catch(s){eu(e,s)}while(!0);if(ba(),ze=n,li.current=r,Ze!==null)throw Error(i(261));return st=null,ot=0,tt}function Af(){for(;Ze!==null;)nu(Ze)}function $f(){for(;Ze!==null&&!oc();)nu(Ze)}function nu(e){var t=au(e.alternate,e,Ct);e.memoizedProps=e.pendingProps,t===null?ru(e):Ze=t,Xa.current=null}function ru(e){var t=e;do{var n=t.alternate;if(e=t.return,(t.flags&32768)===0){if(n=Rf(n,t,Ct),n!==null){Ze=n;return}}else{if(n=zf(n,t),n!==null){n.flags&=32767,Ze=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{tt=6,Ze=null;return}}if(t=t.sibling,t!==null){Ze=t;return}Ze=t=e}while(t!==null);tt===0&&(tt=5)}function qn(e,t,n){var r=Pe,s=It.transition;try{It.transition=null,Pe=1,Of(e,t,n,r)}finally{It.transition=s,Pe=r}return null}function Of(e,t,n,r){do hr();while(Nn!==null);if((ze&6)!==0)throw Error(i(327));n=e.finishedWork;var s=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(i(177));e.callbackNode=null,e.callbackPriority=0;var a=n.lanes|n.childLanes;if(vc(e,a),e===st&&(Ze=st=null,ot=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||ci||(ci=!0,ou(bs,function(){return hr(),null})),a=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||a){a=It.transition,It.transition=null;var d=Pe;Pe=1;var f=ze;ze|=4,Xa.current=null,jf(e,n),Qd(n,e),rf(aa),Ls=!!ia,aa=ia=null,e.current=n,If(n),lc(),ze=f,Pe=d,It.transition=a}else e.current=n;if(ci&&(ci=!1,Nn=e,fi=s),a=e.pendingLanes,a===0&&(Sn=null),cc(n.stateNode),xt(e,Ge()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)s=t[n],r(s.value,{componentStack:s.stack,digest:s.digest});if(ui)throw ui=!1,e=eo,eo=null,e;return(fi&1)!==0&&e.tag!==0&&hr(),a=e.pendingLanes,(a&1)!==0?e===to?rs++:(rs=0,to=e):rs=0,bn(),null}function hr(){if(Nn!==null){var e=Vo(fi),t=It.transition,n=Pe;try{if(It.transition=null,Pe=16>e?16:e,Nn===null)var r=!1;else{if(e=Nn,Nn=null,fi=0,(ze&6)!==0)throw Error(i(331));var s=ze;for(ze|=4,G=e.current;G!==null;){var a=G,d=a.child;if((G.flags&16)!==0){var f=a.deletions;if(f!==null){for(var p=0;p<f.length;p++){var S=f[p];for(G=S;G!==null;){var T=G;switch(T.tag){case 0:case 11:case 15:es(8,T,a)}var O=T.child;if(O!==null)O.return=T,G=O;else for(;G!==null;){T=G;var j=T.sibling,K=T.return;if(Ud(T),T===S){G=null;break}if(j!==null){j.return=K,G=j;break}G=K}}}var X=a.alternate;if(X!==null){var ee=X.child;if(ee!==null){X.child=null;do{var Xe=ee.sibling;ee.sibling=null,ee=Xe}while(ee!==null)}}G=a}}if((a.subtreeFlags&2064)!==0&&d!==null)d.return=a,G=d;else e:for(;G!==null;){if(a=G,(a.flags&2048)!==0)switch(a.tag){case 0:case 11:case 15:es(9,a,a.return)}var x=a.sibling;if(x!==null){x.return=a.return,G=x;break e}G=a.return}}var g=e.current;for(G=g;G!==null;){d=G;var k=d.child;if((d.subtreeFlags&2064)!==0&&k!==null)k.return=d,G=k;else e:for(d=g;G!==null;){if(f=G,(f.flags&2048)!==0)try{switch(f.tag){case 0:case 11:case 15:oi(9,f)}}catch(ne){Ye(f,f.return,ne)}if(f===d){G=null;break e}var F=f.sibling;if(F!==null){F.return=f.return,G=F;break e}G=f.return}}if(ze=s,bn(),Vt&&typeof Vt.onPostCommitFiberRoot=="function")try{Vt.onPostCommitFiberRoot(xs,e)}catch{}r=!0}return r}finally{Pe=n,It.transition=t}}return!1}function su(e,t,n){t=cr(n,t),t=wd(e,t,1),e=kn(e,t,1),t=ht(),e!==null&&(Cr(e,1,t),xt(e,t))}function Ye(e,t,n){if(e.tag===3)su(e,e,n);else for(;t!==null;){if(t.tag===3){su(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(Sn===null||!Sn.has(r))){e=cr(n,e),e=Sd(t,e,1),t=kn(t,e,1),e=ht(),t!==null&&(Cr(t,1,e),xt(t,e));break}}t=t.return}}function Df(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=ht(),e.pingedLanes|=e.suspendedLanes&n,st===e&&(ot&n)===n&&(tt===4||tt===3&&(ot&130023424)===ot&&500>Ge()-Ja?Hn(e,0):Za|=n),xt(e,t)}function iu(e,t){t===0&&((e.mode&1)===0?t=1:(t=ws,ws<<=1,(ws&130023424)===0&&(ws=4194304)));var n=ht();e=nn(e,t),e!==null&&(Cr(e,t,n),xt(e,n))}function Ff(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),iu(e,n)}function Bf(e,t){var n=0;switch(e.tag){case 13:var r=e.stateNode,s=e.memoizedState;s!==null&&(n=s.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(i(314))}r!==null&&r.delete(t),iu(e,n)}var au;au=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||gt.current)yt=!0;else{if((e.lanes&n)===0&&(t.flags&128)===0)return yt=!1,Mf(e,t,n);yt=(e.flags&131072)!==0}else yt=!1,qe&&(t.flags&1048576)!==0&&Dl(t,qs,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;ii(e,t),e=t.pendingProps;var s=rr(t,dt.current);dr(t,n),s=za(null,t,r,e,s,n);var a=_a();return t.flags|=1,typeof s=="object"&&s!==null&&typeof s.render=="function"&&s.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,vt(r)?(a=!0,Bs(t)):a=!1,t.memoizedState=s.state!==null&&s.state!==void 0?s.state:null,Sa(t),s.updater=ri,t.stateNode=s,s._reactInternals=t,$a(t,r,e,n),t=Ba(null,t,r,!0,a,n)):(t.tag=0,qe&&a&&pa(t),mt(null,t,s,n),t=t.child),t;case 16:r=t.elementType;e:{switch(ii(e,t),e=t.pendingProps,s=r._init,r=s(r._payload),t.type=r,s=t.tag=Hf(r),e=Dt(r,e),s){case 0:t=Fa(null,t,r,e,n);break e;case 1:t=jd(null,t,r,e,n);break e;case 11:t=Cd(null,t,r,e,n);break e;case 14:t=Md(null,t,r,Dt(r.type,e),n);break e}throw Error(i(306,r,""))}return t;case 0:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:Dt(r,s),Fa(e,t,r,s,n);case 1:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:Dt(r,s),jd(e,t,r,s,n);case 3:e:{if(Id(t),e===null)throw Error(i(387));r=t.pendingProps,a=t.memoizedState,s=a.element,Kl(e,t),Gs(t,r,null,n);var d=t.memoizedState;if(r=d.element,a.isDehydrated)if(a={element:r,isDehydrated:!1,cache:d.cache,pendingSuspenseBoundaries:d.pendingSuspenseBoundaries,transitions:d.transitions},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){s=cr(Error(i(423)),t),t=Td(e,t,r,n,s);break e}else if(r!==s){s=cr(Error(i(424)),t),t=Td(e,t,r,n,s);break e}else for(Lt=gn(t.stateNode.containerInfo.firstChild),Et=t,qe=!0,Ot=null,n=Wl(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(ar(),r===s){t=sn(e,t,n);break e}mt(e,t,r,n)}t=t.child}return t;case 5:return Xl(t),e===null&&ga(t),r=t.type,s=t.pendingProps,a=e!==null?e.memoizedProps:null,d=s.children,oa(r,s)?d=null:a!==null&&oa(r,a)&&(t.flags|=32),_d(e,t),mt(e,t,d,n),t.child;case 6:return e===null&&ga(t),null;case 13:return Pd(e,t,n);case 4:return Na(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=or(t,null,r,n):mt(e,t,r,n),t.child;case 11:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:Dt(r,s),Cd(e,t,r,s,n);case 7:return mt(e,t,t.pendingProps,n),t.child;case 8:return mt(e,t,t.pendingProps.children,n),t.child;case 12:return mt(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,s=t.pendingProps,a=t.memoizedProps,d=s.value,Fe(Qs,r._currentValue),r._currentValue=d,a!==null)if($t(a.value,d)){if(a.children===s.children&&!gt.current){t=sn(e,t,n);break e}}else for(a=t.child,a!==null&&(a.return=t);a!==null;){var f=a.dependencies;if(f!==null){d=a.child;for(var p=f.firstContext;p!==null;){if(p.context===r){if(a.tag===1){p=rn(-1,n&-n),p.tag=2;var S=a.updateQueue;if(S!==null){S=S.shared;var T=S.pending;T===null?p.next=p:(p.next=T.next,T.next=p),S.pending=p}}a.lanes|=n,p=a.alternate,p!==null&&(p.lanes|=n),ka(a.return,n,t),f.lanes|=n;break}p=p.next}}else if(a.tag===10)d=a.type===t.type?null:a.child;else if(a.tag===18){if(d=a.return,d===null)throw Error(i(341));d.lanes|=n,f=d.alternate,f!==null&&(f.lanes|=n),ka(d,n,t),d=a.sibling}else d=a.child;if(d!==null)d.return=a;else for(d=a;d!==null;){if(d===t){d=null;break}if(a=d.sibling,a!==null){a.return=d.return,d=a;break}d=d.return}a=d}mt(e,t,s.children,n),t=t.child}return t;case 9:return s=t.type,r=t.pendingProps.children,dr(t,n),s=_t(s),r=r(s),t.flags|=1,mt(e,t,r,n),t.child;case 14:return r=t.type,s=Dt(r,t.pendingProps),s=Dt(r.type,s),Md(e,t,r,s,n);case 15:return Rd(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:Dt(r,s),ii(e,t),t.tag=1,vt(r)?(e=!0,Bs(t)):e=!1,dr(t,n),xd(t,r,s),$a(t,r,s,n),Ba(null,t,r,!0,e,n);case 19:return $d(e,t,n);case 22:return zd(e,t,n)}throw Error(i(156,t.tag))};function ou(e,t){return Fo(e,t)}function Uf(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Tt(e,t,n,r){return new Uf(e,t,n,r)}function oo(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Hf(e){if(typeof e=="function")return oo(e)?1:0;if(e!=null){if(e=e.$$typeof,e===fe)return 11;if(e===Se)return 14}return 2}function Cn(e,t){var n=e.alternate;return n===null?(n=Tt(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function gi(e,t,n,r,s,a){var d=2;if(r=e,typeof e=="function")oo(e)&&(d=1);else if(typeof e=="string")d=5;else e:switch(e){case pe:return Vn(n.children,s,a,t);case Re:d=8,s|=8;break;case Ae:return e=Tt(12,n,t,s|2),e.elementType=Ae,e.lanes=a,e;case Ce:return e=Tt(13,n,t,s),e.elementType=Ce,e.lanes=a,e;case se:return e=Tt(19,n,t,s),e.elementType=se,e.lanes=a,e;case xe:return vi(n,s,a,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case we:d=10;break e;case Te:d=9;break e;case fe:d=11;break e;case Se:d=14;break e;case me:d=16,r=null;break e}throw Error(i(130,e==null?e:typeof e,""))}return t=Tt(d,n,t,s),t.elementType=e,t.type=r,t.lanes=a,t}function Vn(e,t,n,r){return e=Tt(7,e,r,t),e.lanes=n,e}function vi(e,t,n,r){return e=Tt(22,e,r,t),e.elementType=xe,e.lanes=n,e.stateNode={isHidden:!1},e}function lo(e,t,n){return e=Tt(6,e,null,t),e.lanes=n,e}function uo(e,t,n){return t=Tt(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function qf(e,t,n,r,s){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Ai(0),this.expirationTimes=Ai(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Ai(0),this.identifierPrefix=r,this.onRecoverableError=s,this.mutableSourceEagerHydrationData=null}function co(e,t,n,r,s,a,d,f,p){return e=new qf(e,t,n,f,p),t===1?(t=1,a===!0&&(t|=8)):t=0,a=Tt(3,null,null,t),e.current=a,a.stateNode=e,a.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},Sa(a),e}function Vf(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:ae,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function lu(e){if(!e)return yn;e=e._reactInternals;e:{if(In(e)!==e||e.tag!==1)throw Error(i(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(vt(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(i(171))}if(e.tag===1){var n=e.type;if(vt(n))return Al(e,n,t)}return t}function du(e,t,n,r,s,a,d,f,p){return e=co(n,r,!0,e,s,a,d,f,p),e.context=lu(null),n=e.current,r=ht(),s=En(n),a=rn(r,s),a.callback=t??null,kn(n,a,s),e.current.lanes=s,Cr(e,s,r),xt(e,r),e}function yi(e,t,n,r){var s=t.current,a=ht(),d=En(s);return n=lu(n),t.context===null?t.context=n:t.pendingContext=n,t=rn(a,d),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=kn(s,t,d),e!==null&&(Ut(e,s,d,a),Ys(e,s,d)),d}function bi(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function uu(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function fo(e,t){uu(e,t),(e=e.alternate)&&uu(e,t)}function Wf(){return null}var cu=typeof reportError=="function"?reportError:function(e){console.error(e)};function po(e){this._internalRoot=e}xi.prototype.render=po.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(i(409));yi(e,t,null,null)},xi.prototype.unmount=po.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;Un(function(){yi(null,e,null,null)}),t[Zt]=null}};function xi(e){this._internalRoot=e}xi.prototype.unstable_scheduleHydration=function(e){if(e){var t=Ko();e={blockedOn:null,target:e,priority:t};for(var n=0;n<pn.length&&t!==0&&t<pn[n].priority;n++);pn.splice(n,0,e),n===0&&Xo(e)}};function mo(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ki(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function fu(){}function Qf(e,t,n,r,s){if(s){if(typeof r=="function"){var a=r;r=function(){var S=bi(d);a.call(S)}}var d=du(t,r,e,0,null,!1,!1,"",fu);return e._reactRootContainer=d,e[Zt]=d.current,Br(e.nodeType===8?e.parentNode:e),Un(),d}for(;s=e.lastChild;)e.removeChild(s);if(typeof r=="function"){var f=r;r=function(){var S=bi(p);f.call(S)}}var p=co(e,0,!1,null,null,!1,!1,"",fu);return e._reactRootContainer=p,e[Zt]=p.current,Br(e.nodeType===8?e.parentNode:e),Un(function(){yi(t,p,n,r)}),p}function wi(e,t,n,r,s){var a=n._reactRootContainer;if(a){var d=a;if(typeof s=="function"){var f=s;s=function(){var p=bi(d);f.call(p)}}yi(t,d,e,s)}else d=Qf(n,t,e,s,r);return bi(d)}Wo=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=Lr(t.pendingLanes);n!==0&&($i(t,n|1),xt(t,Ge()),(ze&6)===0&&(mr=Ge()+500,bn()))}break;case 13:Un(function(){var r=nn(e,1);if(r!==null){var s=ht();Ut(r,e,1,s)}}),fo(e,1)}},Oi=function(e){if(e.tag===13){var t=nn(e,134217728);if(t!==null){var n=ht();Ut(t,e,134217728,n)}fo(e,134217728)}},Qo=function(e){if(e.tag===13){var t=En(e),n=nn(e,t);if(n!==null){var r=ht();Ut(n,e,t,r)}fo(e,t)}},Ko=function(){return Pe},Yo=function(e,t){var n=Pe;try{return Pe=e,t()}finally{Pe=n}},E=function(e,t,n){switch(t){case"input":if(Oe(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var s=Ds(r);if(!s)throw Error(i(90));L(r),Oe(r,s)}}}break;case"textarea":fs(e,n);break;case"select":t=n.value,t!=null&&Be(e,!!n.multiple,t,!1)}},lt=so,Qn=Un;var Kf={usingClientEntryPoint:!1,Events:[qr,tr,Ds,ie,De,so]},ss={findFiberByHostInstance:Tn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Yf={bundleType:ss.bundleType,version:ss.version,rendererPackageName:ss.rendererPackageName,rendererConfig:ss.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:U.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Oo(e),e===null?null:e.stateNode},findFiberByHostInstance:ss.findFiberByHostInstance||Wf,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Si=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Si.isDisabled&&Si.supportsFiber)try{xs=Si.inject(Yf),Vt=Si}catch{}}return kt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Kf,kt.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!mo(t))throw Error(i(200));return Vf(e,t,null,n)},kt.createRoot=function(e,t){if(!mo(e))throw Error(i(299));var n=!1,r="",s=cu;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(s=t.onRecoverableError)),t=co(e,1,!1,null,null,n,!1,r,s),e[Zt]=t.current,Br(e.nodeType===8?e.parentNode:e),new po(t)},kt.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(i(188)):(e=Object.keys(e).join(","),Error(i(268,e)));return e=Oo(t),e=e===null?null:e.stateNode,e},kt.flushSync=function(e){return Un(e)},kt.hydrate=function(e,t,n){if(!ki(t))throw Error(i(200));return wi(null,e,t,!0,n)},kt.hydrateRoot=function(e,t,n){if(!mo(e))throw Error(i(405));var r=n!=null&&n.hydratedSources||null,s=!1,a="",d=cu;if(n!=null&&(n.unstable_strictMode===!0&&(s=!0),n.identifierPrefix!==void 0&&(a=n.identifierPrefix),n.onRecoverableError!==void 0&&(d=n.onRecoverableError)),t=du(t,null,e,1,n??null,s,!1,a,d),e[Zt]=t.current,Br(e),r)for(e=0;e<r.length;e++)n=r[e],s=n._getVersion,s=s(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,s]:t.mutableSourceEagerHydrationData.push(n,s);return new xi(t)},kt.render=function(e,t,n){if(!ki(t))throw Error(i(200));return wi(null,e,t,!1,n)},kt.unmountComponentAtNode=function(e){if(!ki(e))throw Error(i(40));return e._reactRootContainer?(Un(function(){wi(null,null,e,!1,function(){e._reactRootContainer=null,e[Zt]=null})}),!0):!1},kt.unstable_batchedUpdates=so,kt.unstable_renderSubtreeIntoContainer=function(e,t,n,r){if(!ki(n))throw Error(i(200));if(e==null||e._reactInternals===void 0)throw Error(i(38));return wi(e,t,n,!1,r)},kt.version="18.3.1-next-f1338f8080-20240426",kt}var xu;function ip(){if(xu)return vo.exports;xu=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(l){console.error(l)}}return o(),vo.exports=sp(),vo.exports}var ku;function ap(){if(ku)return Ni;ku=1;var o=ip();return Ni.createRoot=o.createRoot,Ni.hydrateRoot=o.hydrateRoot,Ni}var op=ap();const lp=Fu(op),Io="enkerli.prefs.v1",Mi="enkerli.theme",Lo="enkerli:prefs",_i=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Uu=Object.freeze(Object.fromEntries(Object.entries(_i).map(([o,l])=>[o,l[0]]))),us=()=>{try{return globalThis.localStorage??null}catch{return null}};let ls=null,Ri=null;function To(){try{const o=us();if(!o)return ls?{...ls}:{};const l=o.getItem(Io),i=l?JSON.parse(l):{};return i&&typeof i=="object"&&!Array.isArray(i)?i:{}}catch{return ls?{...ls}:{}}}function Hu(o){var l;ls={...o};try{(l=us())==null||l.setItem(Io,JSON.stringify(o))}catch{}}function qu(){try{const o=us(),l=o?o.getItem(Mi):Ri;return l==="light"||l==="dark"?l:null}catch{return Ri}}function dp(o){var l,i;Ri=o==="light"||o==="dark"?o:null;try{Ri?(l=us())==null||l.setItem(Mi,o):(i=us())==null||i.removeItem(Mi)}catch{}}let Co=(()=>{var o;try{const l=new URLSearchParams(((o=globalThis.location)==null?void 0:o.search)??"").get("theme");return l==="light"||l==="dark"?l:null}catch{return null}})();const Po=(o,l)=>{var i;return((i=_i[o])==null?void 0:i.includes(l))??!1};function zn(){const o=To(),l={...Uu};for(const u of Object.keys(_i))Po(u,o[u])&&(l[u]=o[u]);const i=qu();return i&&(l.colorScheme=i),Co&&(l.colorScheme=Co),l}function Vu(o={}){const l=To(),i={};for(const[v,m]of Object.entries(o))Po(v,m)&&(l[v]=m,i[v]=m);"colorScheme"in i&&(Co=null,dp(i.colorScheme)),Hu(l);const u=zn();return Mo(u),Wu(i),u}function up(){return Vu({...Uu})}function cp(){const o=To();if(Po("colorScheme",o.colorScheme))return!1;const l=qu();return l?(o.colorScheme=l,Hu(o),!0):!1}const fp=o=>{var l;try{return!!((l=globalThis.matchMedia)!=null&&l.call(globalThis,o).matches)}catch{return!1}};function xo(o=zn()){return o.colorScheme==="light"||o.colorScheme==="dark"?o.colorScheme:fp("(prefers-color-scheme: dark)")?"dark":"light"}function Ei(o,l,i){i==null?o.removeAttribute(l):o.setAttribute(l,i)}function Mo(o=zn(),l=(i=>(i=globalThis.document)==null?void 0:i.documentElement)()){l&&(Ei(l,"data-theme",o.colorScheme==="light"||o.colorScheme==="dark"?o.colorScheme:null),Ei(l,"data-es-text-size",o.textSize==="system"?null:o.textSize),Ei(l,"data-es-spacing",o.spacing==="comfortable"?null:o.spacing),Ei(l,"data-es-motion",o.motion==="system"?null:o.motion))}function Wu(o){var l;try{(l=globalThis.dispatchEvent)==null||l.call(globalThis,new CustomEvent(Lo,{detail:{...o}}))}catch{}}let wu=!1;function pp(){cp(),Mo(),!(wu||typeof globalThis.addEventListener!="function")&&(wu=!0,globalThis.addEventListener("storage",o=>{o.key!==Io&&o.key!==Mi&&o.key!==null||(Mo(),Wu(zn()))}))}function mp(o){var i;const l=()=>o(zn());return(i=globalThis.addEventListener)==null||i.call(globalThis,Lo,l),()=>{var u;return(u=globalThis.removeEventListener)==null?void 0:u.call(globalThis,Lo,l)}}function Qu(){pp()}const hp="modulepreload",gp=function(o,l){return new URL(o,l).href},Su={},vp=function(l,i,u){let v=Promise.resolve();if(i&&i.length>0){let b=function(_){return Promise.all(_.map(N=>Promise.resolve(N).then(C=>({status:"fulfilled",value:C}),C=>({status:"rejected",reason:C}))))};const M=document.getElementsByTagName("link"),P=document.querySelector("meta[property=csp-nonce]"),$=(P==null?void 0:P.nonce)||(P==null?void 0:P.getAttribute("nonce"));v=b(i.map(_=>{if(_=gp(_,u),_ in Su)return;Su[_]=!0;const N=_.endsWith(".css"),C=N?'[rel="stylesheet"]':"";if(!!u)for(let W=M.length-1;W>=0;W--){const q=M[W];if(q.href===_&&(!N||q.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${_}"]${C}`))return;const J=document.createElement("link");if(J.rel=N?"stylesheet":hp,N||(J.as="script"),J.crossOrigin="",J.href=_,$&&J.setAttribute("nonce",$),document.head.appendChild(J),N)return new Promise((W,q)=>{J.addEventListener("load",W),J.addEventListener("error",()=>q(new Error(`Unable to preload CSS for ${_}`)))})}))}function m(b){const M=new Event("vite:preloadError",{cancelable:!0});if(M.payload=b,window.dispatchEvent(M),!M.defaultPrevented)throw b}return v.then(b=>{for(const M of b||[])M.status==="rejected"&&m(M.reason);return l().catch(m)})};function Nu(o,l){var u,v,m;const i=o??{};return{note:((u=i.note)==null?void 0:u.number)??0,velocity:l?((v=i.note)==null?void 0:v.rawAttack)??0:0,channel:((m=i.message)==null?void 0:m.channel)??1,on:l}}function yp(o){var i,u;const l=o??{};return{controller:((i=l.controller)==null?void 0:i.number)??0,value:l.rawValue??Math.round((l.value??0)*127),channel:((u=l.message)==null?void 0:u.channel)??1}}function Eu(o){var i;const l=o??{};return{value:l.value??0,channel:((i=l.message)==null?void 0:i.channel)??1}}class bp{constructor(l){is(this,"wm");is(this,"input",null);is(this,"output",null);is(this,"bindings",[]);this.wm=l}get enabled(){return this.wm.enabled}get inputs(){return this.wm.inputs.map(l=>({id:l.id,name:l.name}))}get outputs(){return this.wm.outputs.map(l=>({id:l.id,name:l.name}))}onPortsChanged(l){const i=()=>l();return this.wm.addListener("connected",i),this.wm.addListener("disconnected",i),()=>{this.wm.removeListener("connected",i),this.wm.removeListener("disconnected",i)}}selectInput(l){if(this.input)for(const[i,u]of this.bindings)this.input.removeListener(i,u);if(this.input=this.resolve(this.wm.inputs,l),this.input)for(const[i,u]of this.bindings)this.input.addListener(i,u)}selectOutput(l){this.output=this.resolve(this.wm.outputs,l)}onNoteIn(l){return this.bind(["noteon",i=>l(Nu(i,!0))],["noteoff",i=>l(Nu(i,!1))])}onControlChange(l){return this.bind(["controlchange",i=>l(yp(i))])}onPitchBend(l){return this.bind(["pitchbend",i=>l(Eu(i))])}onChannelPressure(l){return this.bind(["channelaftertouch",i=>l(Eu(i))])}onSysEx(l){return this.bind(["sysex",i=>{var m;const u=i,v=((m=u.message)==null?void 0:m.data)??u.data;v&&l(v instanceof Uint8Array?v:Uint8Array.from(v))}])}onClock(l){return this.bind(["clock",()=>l()])}onTransport(l){return this.bind(["start",()=>l("start")],["stop",()=>l("stop")],["continue",()=>l("continue")])}sendNoteOn(l,i={}){var u;(u=this.output)==null||u.sendNoteOn(l,{rawAttack:i.velocity??100,channels:i.channel??1})}sendNoteOff(l,i={}){var u;(u=this.output)==null||u.sendNoteOff(l,{channels:i.channel??1})}sendCC(l,i,u={}){var v;(v=this.output)==null||v.sendControlChange(l,i,{channels:u.channel??1})}allNotesOff(l={}){var i;(i=this.output)==null||i.sendAllNotesOff({channels:l.channel??1})}sendSysEx(l){var i,u;(u=(i=this.output)==null?void 0:i.send)==null||u.call(i,l instanceof Uint8Array?[...l]:l)}dispose(){if(this.input)for(const[l,i]of this.bindings)this.input.removeListener(l,i);this.bindings=[]}bind(...l){if(this.bindings.push(...l),this.input)for(const[i,u]of l)this.input.addListener(i,u);return()=>{if(this.bindings=this.bindings.filter(i=>!l.includes(i)),this.input)for(const[i,u]of l)this.input.removeListener(i,u)}}resolve(l,i){return i==null?null:l.find(u=>u.id===i||u.name===i)??null}}async function Ku(o={}){var u;const l=await vp(()=>import("./webmidi.esm-BYNSPCCD.js"),[],import.meta.url),i=l.WebMidi??(l.default&&"enable"in l.default?l.default:void 0)??((u=l.default)==null?void 0:u.WebMidi);if(!i)throw new Error("@enkerli/webmidi: could not locate the WebMidi export from 'webmidi'");return await i.enable({sysex:o.sysex??!1}),new bp(i)}const Ro=["proggenie","midicurator","serpe","vane","drawnqurve","pitchfold","exquisite-fingerings","pickpcs","chord-dictionary","drums","rnd-companion","learner","consort","gloriarp","workspace","twirl","takeplayer","fieldwork","menagerie","cushion","trace","flue","clair","external"],zo="enkerli-suite",Yu=1,xp=["scale","chord","progression","pattern","manifest","param","command","note","bar-plan"],Gu=["ratio","percent","count","semitone","cents","pc","pc-mask","rhythm-mask","bpm","ms","hz","db","bool","enum"],Lu=["set","report","observe"],Cu=["kit","bass","keys"];function kp(){var l,i;return((i=(l=globalThis.crypto)==null?void 0:l.randomUUID)==null?void 0:i.call(l))??`msg${Date.now().toString(36)}-${Math.floor(Math.random()*1e9).toString(36)}`}function wp(){return new Date().toISOString().replace(/\.\d{3}Z$/,"Z")}function Xu(o,l,i,u={}){return{protocol:zo,v:Yu,id:u.id??kp(),from:o,to:u.to??"*",sentAt:u.sentAt??wp(),type:l,body:i}}const Sp=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;function Mt(o){return typeof o=="object"&&o!==null&&!Array.isArray(o)}function Np(o){const l=[],i=u=>l.push(u);if(!Mt(o))return{ok:!1,errors:["message: not an object"]};if(o.protocol!==zo&&i(`protocol: must be "${zo}"`),(!Number.isInteger(o.v)||o.v<1)&&i("v: integer ≥ 1 required"),(typeof o.id!="string"||o.id.length<8)&&i("id: string ≥ 8 chars required"),Ro.includes(o.from)||i(`from: not in the app vocabulary (${String(o.from)})`),o.to!=="*"&&!Ro.includes(o.to)&&i(`to: "*" or an app id required (${String(o.to)})`),(typeof o.sentAt!="string"||!Sp.test(o.sentAt))&&i("sentAt: absolute ISO 8601 required"),xp.includes(o.type)||i(`type: not a known message type (${String(o.type)})`),!Mt(o.body))i("body: object required");else{const u=o.body,v=(m,b)=>Number.isInteger(m)&&m>=0&&m<2**b;switch(o.type){case"scale":v(u.mask,12)||i("body.mask: 12-bit integer required (leftmost = LSB)"),u.root!==void 0&&!(Number.isInteger(u.root)&&u.root>=0&&u.root<=11)&&i("body.root: pitch class 0–11 required");break;case"chord":u.pcs!==void 0&&!v(u.pcs,12)&&i("body.pcs: 12-bit integer required"),u.notes!==void 0&&(!Array.isArray(u.notes)||u.notes.some(m=>!Number.isInteger(m)||m<0||m>127))&&i("body.notes: array of MIDI notes 0–127 required"),u.pcs===void 0&&u.notes===void 0&&u.symbol===void 0&&i("body: chord needs at least one of pcs / notes / symbol");break;case"progression":Mt(u.prog)||i("body.prog: the canonical Progression object required");break;case"pattern":{if((!Number.isInteger(u.steps)||u.steps<1||u.steps>128)&&i("body.steps: integer 1–128 required"),(!Number.isInteger(u.mask)||u.mask<0)&&i("body.mask: non-negative integer required (leftmost = LSB)"),u.lanes!==void 0){if(!Array.isArray(u.lanes)||u.lanes.length===0){i("body.lanes: non-empty array of lanes required when present");break}u.lanes.length>16&&i("body.lanes: at most 16 lanes"),u.lanes.forEach((b,M)=>{if(!Mt(b)){i(`body.lanes[${M}]: object required`);return}(!Number.isInteger(b.steps)||b.steps<1||b.steps>128)&&i(`body.lanes[${M}].steps: integer 1–128 required`),(!Number.isInteger(b.mask)||b.mask<0)&&i(`body.lanes[${M}].mask: non-negative integer required`),b.accents!==void 0&&(!Number.isInteger(b.accents)||b.accents<0)&&i(`body.lanes[${M}].accents: non-negative integer mask required`),b.longs!==void 0&&(!Number.isInteger(b.longs)||b.longs<0)&&i(`body.lanes[${M}].longs: non-negative integer mask required`),b.lsRatio!==void 0&&(typeof b.lsRatio!="number"||!(b.lsRatio>0))&&i(`body.lanes[${M}].lsRatio: positive number required`),b.note!==void 0&&(!Number.isInteger(b.note)||b.note<0||b.note>127)&&i(`body.lanes[${M}].note: integer 0–127 required`)});const m=u.lanes[0];Mt(m)&&(m.steps!==u.steps||m.mask!==u.mask)&&i("body.lanes[0] must match body.steps/body.mask — they describe the same lane")}break}case"manifest":Cp(u,i);break;case"param":Mp(u,i);break;case"command":(typeof u.name!="string"||u.name.length===0)&&i("body.name: non-empty command name required"),u.args!==void 0&&!Mt(u.args)&&i("body.args: object of named arguments required");break;case"note":(!Array.isArray(u.notes)||u.notes.length===0||u.notes.some(m=>!Number.isInteger(m)||m<0||m>127))&&i("body.notes: non-empty array of MIDI notes 0–127 required"),u.velocity!==void 0&&!(Number.isInteger(u.velocity)&&u.velocity>=0&&u.velocity<=127)&&i("body.velocity: integer 0–127 required"),u.channel!==void 0&&!(Number.isInteger(u.channel)&&u.channel>=1&&u.channel<=16)&&i("body.channel: integer 1–16 required"),u.gate!==void 0&&u.gate!=="on"&&u.gate!=="off"&&i('body.gate: "on" or "off" required'),u.durationMs!==void 0&&!(typeof u.durationMs=="number"&&u.durationMs>0)&&i("body.durationMs: positive number required"),u.env!==void 0&&!(Array.isArray(u.env)&&u.env.every(m=>typeof m=="object"&&m!==null&&typeof m.at=="number"&&typeof m.value=="number"))&&i("body.env: array of {at, value} numbers required"),u.glideMs!==void 0&&!(typeof u.glideMs=="number"&&u.glideMs>=0)&&i("body.glideMs: non-negative number required");break;case"bar-plan":Ep(u,i);break}}return{ok:l.length===0,errors:l}}function Ep(o,l){const i=m=>typeof m=="number"&&m>=0&&m<=1;o.v!==1&&l("body.v: 1 required"),(!Number.isInteger(o.bar)||o.bar<0)&&l("body.bar: integer ≥ 0 required");const u=o.steps,v=Number.isInteger(u)&&u>=1&&u<=64;if(v||l("body.steps: integer 1–64 required"),!Array.isArray(o.chords)||o.chords.length===0?l("body.chords: non-empty array required"):o.chords.forEach((m,b)=>{!Mt(m)||typeof m.symbol!="string"||m.symbol.length===0?l(`body.chords[${b}].symbol: non-empty string required`):(!Number.isInteger(m.step)||m.step<0||v&&m.step>=u)&&l(`body.chords[${b}].step: integer within the bar's steps required`)}),(typeof o.next!="string"||o.next.length===0)&&l("body.next: the next chord's symbol required"),(!Number.isInteger(o.seed)||o.seed<0||o.seed>4294967295)&&l("body.seed: integer 0–4294967295 required"),i(o.energy)||l("body.energy: number 0–1 required"),i(o.follow)||l("body.follow: number 0–1 required"),Cu.includes(o.leader)||l(`body.leader: one of ${Cu.join("|")} required`),typeof o.fill!="boolean"&&l("body.fill: boolean required"),!Mt(o.accents))l("body.accents: object of masks required");else for(const[m,b]of Object.entries(o.accents))(!Number.isInteger(b)||b<0||v&&b>=2**u)&&l(`body.accents.${m}: mask over the bar's steps required (leftmost = LSB)`);o.phrase!==void 0&&!(Mt(o.phrase)&&Number.isInteger(o.phrase.at)&&Number.isInteger(o.phrase.of)&&o.phrase.of>=1&&o.phrase.at>=0&&o.phrase.at<o.phrase.of)&&l("body.phrase: {at, of} with 0 ≤ at < of required"),o.style!==void 0&&typeof o.style!="string"&&l("body.style: string required")}const Lp=new Set(Gu);function Mu(o,l,i,u){if(!Mt(o)){i(`${l}: object required`);return}(typeof o[u]!="string"||o[u].length===0)&&i(`${l}.${u}: non-empty string required`),o.label!==void 0&&typeof o.label!="string"&&i(`${l}.label: string required`),Lp.has(o.unit)||i(`${l}.unit: one of ${Gu.join("|")} required (${String(o.unit)})`);const v=["min","max","default"];for(const m of v)(typeof o[m]!="number"||!Number.isFinite(o[m]))&&i(`${l}.${m}: finite number required`);typeof o.min=="number"&&typeof o.max=="number"&&o.min>o.max&&i(`${l}: min must be ≤ max`),typeof o.default=="number"&&typeof o.min=="number"&&typeof o.max=="number"&&(o.default<o.min||o.default>o.max)&&i(`${l}.default: must be within [min, max]`),o.step!==void 0&&(typeof o.step!="number"||o.step<=0)&&i(`${l}.step: positive number required`),o.scale!==void 0&&o.scale!=="linear"&&o.scale!=="log"&&i(`${l}.scale: "linear" or "log" required`),o.scale==="log"&&typeof o.min=="number"&&o.min<=0&&i(`${l}: log scale requires min > 0`),o.unit==="enum"&&(!Array.isArray(o.values)||o.values.length===0)&&i(`${l}: enum unit requires a non-empty values[]`)}function Cp(o,l){if(Ro.includes(o.app)||l(`body.app: not in the app vocabulary (${String(o.app)})`),(!Number.isInteger(o.v)||o.v<1)&&l("body.v: integer ≥ 1 required"),!Array.isArray(o.params))l("body.params: array required");else{const i=new Set;o.params.forEach((u,v)=>{Mu(u,`body.params[${v}]`,l,"id");const m=Mt(u)?u.id:void 0;typeof m=="string"&&(i.has(m)&&l(`body.params[${v}].id: duplicate "${m}"`),i.add(m))})}Array.isArray(o.commands)?o.commands.forEach((i,u)=>{if(!Mt(i)){l(`body.commands[${u}]: object required`);return}(typeof i.name!="string"||i.name.length===0)&&l(`body.commands[${u}].name: non-empty string required`),typeof i.label!="string"&&l(`body.commands[${u}].label: string required`),i.args!==void 0&&(Array.isArray(i.args)?i.args.forEach((v,m)=>Mu(v,`body.commands[${u}].args[${m}]`,l,"id")):l(`body.commands[${u}].args: array required`))}):l("body.commands: array required")}function Mp(o,l){o.mode!==void 0&&!Lu.includes(o.mode)&&l(`body.mode: one of ${Lu.join("|")} required`);const i=o.id!==void 0,u=o.params!==void 0;i===u&&l("body: exactly one of single (id+value) or batch (params[]) required"),i&&((typeof o.id!="string"||o.id.length===0)&&l("body.id: non-empty string required"),(typeof o.value!="number"||!Number.isFinite(o.value))&&l("body.value: finite number required")),u&&(!Array.isArray(o.params)||o.params.length===0?l("body.params: non-empty array required"):o.params.forEach((v,m)=>{!Mt(v)||typeof v.id!="string"||v.id.length===0?l(`body.params[${m}].id: non-empty string required`):(typeof v.value!="number"||!Number.isFinite(v.value))&&l(`body.params[${m}].value: finite number required`)}))}function Rp(o){const l=Math.ceil(o.length/7),i=new Uint8Array(o.length+l);let u=0;for(let v=0;v<l;v++){const m=v*7,b=Math.min(7,o.length-m);let M=0;for(let P=0;P<b;P++)o[m+P]&128&&(M|=1<<P);i[u++]=M;for(let P=0;P<b;P++)i[u++]=o[m+P]&127}return i}const zp=240,_p=247,jp=125,Ru=[69,75],Ip=720;function ko(o,l){o.push(l>>7&127,l&127)}function Tp(o,l={}){const i=Np(o);if(!i.ok)throw new Error(`invalid suite message: ${i.errors.join("; ")}`);const u=Math.max(1,l.chunkBytes??Ip),v=new TextEncoder().encode(JSON.stringify(o)),m=Math.max(1,Math.ceil(v.length/u));if(m>16383)throw new Error("message too large (chunk total exceeds 14 bits)");const b=(l.msgId??Math.floor(Math.random()*16384))&16383,M=[];for(let P=0;P<m;P++){const $=v.subarray(P*u,(P+1)*u),_=[zp,jp,Ru[0],Ru[1],Yu];ko(_,b),ko(_,P),ko(_,m),M.push(Uint8Array.from([..._,...Rp($),_p]))}return M}const zi="pickpcs-midi-out-name";let Xt=null;async function Pp(o){var m,b;try{Xt??(Xt=await Ku({sysex:!0}))}catch(M){return{ok:!1,detail:`MIDI unavailable: ${String(M&&M.message||M)}`}}const l=Xt.outputs;if(!l.length)return{ok:!1,detail:"no MIDI outputs (enable an IAC bus)"};let i=null;try{i=((m=globalThis.localStorage)==null?void 0:m.getItem(zi))??null}catch{}const u=l.find(M=>M.name===i)??l[0];Xt.selectOutput(u.id);try{(b=globalThis.localStorage)==null||b.setItem(zi,u.name)}catch{}const v=Xu("pickpcs","scale",o,{to:"*"});for(const M of Tp(v))Xt.sendSysEx(M);return{ok:!0,detail:`→ ${u.name}`}}async function Ap(){var u;try{Xt??(Xt=await Ku({sysex:!0}))}catch{return{unavailable:!0}}let o=null;try{o=((u=globalThis.localStorage)==null?void 0:u.getItem(zi))??null}catch{}const l=Xt.outputs.map(v=>({id:v.id,name:v.name})),i=l.find(v=>v.name===o)??null;return{outputs:l,selectedOutId:(i==null?void 0:i.id)??null}}function $p(o){var i;const l=Xt==null?void 0:Xt.outputs.find(u=>u.id===o);if(l){Xt.selectOutput(l.id);try{(i=globalThis.localStorage)==null||i.setItem(zi,l.name)}catch{}}}let Op=null;function Dp(o){return typeof BroadcastChannel>"u"?null:Op??(Op=new BroadcastChannel(o))}function Fp(o){return Xu("pickpcs","scale",o,{to:"*"})}function Bp(o,l="enkerli-workspace"){const i=Dp(l);return i?(i.postMessage(Fp(o)),!0):!1}const zu=(o,l)=>o===l||typeof o=="object"&&typeof l=="object"&&o!==null&&l!==null&&_u(o)===_u(l),_u=o=>{try{return JSON.stringify(o,(l,i)=>typeof i=="function"?String(i):i)}catch{return NaN}};function Up({createElement:o,useRef:l,useLayoutEffect:i}){return(u,v="div")=>function({hostProps:b,handle:M,...P}){const $=l(null),_=l(null),N=l(P),C=l({}),H=l({});N.current=P;const J=W=>{var oe;const q={};for(const[re,Le]of Object.entries(W))typeof Le=="function"?((oe=H.current)[re]??(oe[re]=(...U)=>{var te,ae;return(ae=(te=N.current)[re])==null?void 0:ae.call(te,...U)}),q[re]=H.current[re]):Le!==void 0&&(q[re]=Le);return q};return i(()=>{const W=J(N.current);return C.current=W,_.current=u($.current,W),M&&(M.current=_.current),()=>{var q,oe;(q=_.current)==null||q.destroy(),_.current=null,M&&(M.current=null),(oe=$.current)==null||oe.replaceChildren()}},[]),i(()=>{if(!_.current)return;const W=J(P),q={};for(const oe of Object.keys(W))zu(W[oe],C.current[oe])||(q[oe]=W[oe]);"value"in W&&!("value"in q)&&"value"in _.current&&!zu(_.current.value,W.value)&&(q.value=W.value),C.current=W,Object.keys(q).length&&_.current.update(q)}),o(v,{...b,ref:$})}}function Hp(o){const l=Math.abs(o),i=o<0?"−":"";return l>=1e3?`${i}${(l/1e3).toFixed(l>=1e4?1:2)}k`:l>=100?i+Math.round(l):l>=10?i+l.toFixed(1):i+l.toFixed(2)}const ju=o=>String(Number(o.toPrecision(7))).replace("-","−");function qp(o){const l=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(o).trim().replace(",","."));if(!l)return null;let i=Number(l[2]);return/^k/i.test(l[3]??"")&&(i*=1e3),(l[1]==="-"||l[1]==="−")&&(i=-i),{value:i,percent:l[3]==="%"}}function Vp(o,{shown:l,editable:i,commit:u,leave:v,onUnreadable:m}){let b=null;const M=()=>{b=i(),o.value=b};function P(){if(b===null||o.value===b)return!0;const $=o.value,_=u($);return _||m==null||m($),M(),_}return o.addEventListener("focus",()=>{var $;M(),($=o.select)==null||$.call(o)}),o.addEventListener("change",P),o.addEventListener("blur",()=>{P(),b=null,o.value=l()}),o.addEventListener("keydown",$=>{var _;$.key==="Enter"?($.preventDefault(),P()?v==null||v():(_=o.select)==null||_.call(o)):$.key==="Escape"&&b!==null&&($.preventDefault(),$.stopPropagation(),M(),v==null||v())}),{paint(){b===null?o.value=l():o.value===b&&M()}}}function Wp(o,l){let i=null;const u=()=>{clearTimeout(i),i=null};o.addEventListener("pointerdown",v=>{var M;if(v.button>0||o.disabled)return;const m=document.activeElement;m&&m!==o&&((M=o.parentElement)!=null&&M.contains(m))&&m.blur(),u(),l();const b=()=>{if(o.disabled||!o.isConnected)return u();l(),i=setTimeout(b,70)};i=setTimeout(b,420)});for(const v of["pointerup","pointercancel","pointerleave","blur"])o.addEventListener(v,u);return o.addEventListener("click",v=>{v.detail===0&&l()}),o.addEventListener("contextmenu",v=>{v.preventDefault(),v.stopPropagation()}),u}let Qp=0;function Kp(o,l={}){const i={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...l},u=c=>Math.max(i.min,Math.min(i.max,c));i.value=u(i.value),i.default===void 0&&(i.default=i.value);const v=`es-slider-${++Qp}`,m=document.createElement("div");m.className="es-slider",m.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${v}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">−</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${v}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${v}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,o.replaceChildren(m);const b=c=>m.querySelector(c),M=b(".es-slider-label"),P=b(".es-slider-val"),$=b(".es-slider-track"),_=b(".es-slider-fill"),N=b(".es-slider-thumb"),C=b(".es-slider-ends"),H=[...m.querySelectorAll(".es-stepper")],J=()=>i.curve==="exp"&&i.min>0,W=c=>Number(c.toPrecision(12)),q=c=>{const y=J()?Math.log(c/i.min)/Math.log(i.max/i.min):(c-i.min)/(i.max-i.min||1);return Math.max(0,Math.min(1,y))},oe=c=>{const y=i.curve==="int"?i.step||1:i.step;return u(W(y?i.min+Math.round((c-i.min)/y)*y:c))},re=c=>(c=Math.max(0,Math.min(1,c)),oe(J()?i.min*(i.max/i.min)**c:i.min+c*(i.max-i.min))),Le=()=>i.min<0&&i.max>0?q(0):.5,U=c=>i.format?i.format(c):i.curve==="int"?ju(c):Hp(c);function te(c){var y,A;return!((y=i.ends)!=null&&y[0])||!((A=i.ends)!=null&&A[1])?"":c<.4?`, toward ${i.ends[0]}`:c>.6?`, toward ${i.ends[1]}`:", in the middle"}const ae=()=>Math.max(Math.abs(i.min),Math.abs(i.max))<=2,pe=()=>ae()&&/%$/.test(U(i.value)),Re=Vp(P,{shown:()=>U(i.value),editable:()=>i.parse||pe()?U(i.value):ju(i.value),commit(c){if(i.disabled)return!0;const y=i.parse?null:qp(c),A=i.parse?i.parse(c):y&&(pe()||y.percent&&ae()?y.value/100:y.value);return A==null||!Number.isFinite(A)?!1:(Te(i.curve==="int"?oe(A):u(A)),!0)},leave:()=>$.focus({preventScroll:!0}),onUnreadable:c=>{var y;return(y=i.onUnreadable)==null?void 0:y.call(i,c)}});function Ae(){const c=[i.min,i.max,i.default,i.value,re(.25),re(.5),re(.75)].map(y=>U(y).length);P.style.width=`calc(${Math.max(...c)+.5}ch + 12px)`}function we(){var A,V,Y,ge;const c=q(i.value);m.hidden=!!i.hidden,m.classList.toggle("es-disabled",!!i.disabled),m.classList.toggle("es-bipolar",!!i.bipolar),m.classList.toggle("es-compact",!!i.compact),m.style.setProperty("--es-slider-hue",i.hue),m.style.setProperty("--es-slider-centre",`${Le()*100}%`),M.textContent!==i.label&&(M.textContent=i.label);const y=i.bipolar?Math.min(c,Le()):0;_.style.left=`${y*100}%`,_.style.width=`${(i.bipolar?Math.abs(c-Le()):c)*100}%`,N.style.left=`${c*100}%`,$.setAttribute("aria-valuemin",String(i.min)),$.setAttribute("aria-valuemax",String(i.max)),$.setAttribute("aria-valuenow",String(i.value)),$.setAttribute("aria-valuetext",U(i.value)+te(c)),i.disabled?$.setAttribute("aria-disabled","true"):$.removeAttribute("aria-disabled"),P.readOnly=!!i.disabled,H[0].disabled=!!i.disabled||i.value<=i.min,H[1].disabled=!!i.disabled||i.value>=i.max,C.hidden=!((A=i.ends)!=null&&A[0]||(V=i.ends)!=null&&V[1]),C.children[0].textContent=((Y=i.ends)==null?void 0:Y[0])??"",C.children[1].textContent=((ge=i.ends)==null?void 0:ge[1])??"",Re.paint()}function Te(c){var y;i.disabled||c===i.value||(i.value=c,we(),(y=i.onChange)==null||y.call(i,i.value))}function fe(c,y=!1){i.curve==="int"?Te(u(W(i.value+c*(y?1:i.step||1)))):i.step?Te(u(W(i.value+c*i.step*(y?.1:1)))):Te(re(q(i.value)+c*(y?.25:1)/100))}function Ce(){i.disabled||(i.onReset?i.onReset(i.default):Te(u(i.default)))}let se=null;const Se=c=>{se&&!se.contains(c.target)&&me(!1)};function me(c=!0){if(!se)return;const y=se;se=null,document.removeEventListener("pointerdown",Se,!0),y.remove(),c&&$.focus({preventScroll:!0})}function xe(){if(i.disabled)return;me(!1),se=document.createElement("div"),se.className="es-slider-menu",se.setAttribute("role","menu"),se.setAttribute("aria-label",i.label);const c=(A,V)=>{const Y=document.createElement("button");return Y.type="button",Y.tabIndex=-1,Y.setAttribute("role","menuitem"),Y.textContent=A,Y.addEventListener("click",()=>{me(!1),V()}),se.append(Y),Y},y=c(`Reset to default (${U(i.default)})`,()=>{Ce(),$.focus({preventScroll:!0})});c("Type a value",()=>P.focus()),se.addEventListener("keydown",A=>{const V=[...se.children],Y=V.indexOf(document.activeElement);if(A.key==="Escape")me();else if(A.key==="Tab"){me();return}else if(A.key==="ArrowDown")V[(Y+1)%V.length].focus();else if(A.key==="ArrowUp")V[(Y-1+V.length)%V.length].focus();else if(A.key==="Home")V[0].focus();else if(A.key==="End")V.at(-1).focus();else return;A.preventDefault(),A.stopPropagation()}),document.addEventListener("pointerdown",Se,!0),m.append(se),y.focus({preventScroll:!0})}m.addEventListener("contextmenu",c=>{c.target===P&&document.activeElement===P||(c.preventDefault(),se||xe())});let w=null;$.addEventListener("pointerdown",c=>{if(c.button>0||i.disabled)return;c.preventDefault(),w==null||w(),$.focus({preventScroll:!0});try{$.setPointerCapture(c.pointerId)}catch{}$.classList.add("es-dragging");const y=Math.max(40,$.getBoundingClientRect().width);let A=q(i.value),V=c.clientX,Y=c.clientY,ge=!1,ue=!1;const ve=setTimeout(()=>{ge||($e(),xe())},650),be=Qe=>{if(Qe.pointerId!==c.pointerId)return;const L=Math.abs(Qe.clientX-c.clientX),Q=Math.abs(Qe.clientY-c.clientY);if((L>3||Q>3)&&(ge=!0),!ge)return;Q>26&&Q>L&&(ue=!0);const ce=ue||Qe.shiftKey||Qe.altKey;$.classList.toggle("es-fine",ce);const ye=Qe.clientX-V+(ue?Y-Qe.clientY:0);V=Qe.clientX,Y=Qe.clientY,A=Math.max(0,Math.min(1,A+ye*(ce?.1:1)/y)),ye&&Te(re(A))},$e=Qe=>{Qe&&Qe.pointerId!==c.pointerId||(clearTimeout(ve),$.classList.remove("es-dragging","es-fine"),$.removeEventListener("pointermove",be),$.removeEventListener("pointerup",$e),$.removeEventListener("pointercancel",$e),w=null)};w=$e,$.addEventListener("pointermove",be),$.addEventListener("pointerup",$e),$.addEventListener("pointercancel",$e)});let I=0;m.addEventListener("wheel",c=>{const y=document.activeElement;if(!(i.disabled||y!==$&&y!==P||!c.deltaY)){if(c.preventDefault(),Math.abs(c.deltaY)>=50||c.deltaMode){I=0,fe(c.deltaY<0?1:-1);return}I+=c.deltaY,Math.abs(I)>=24&&(fe(I<0?1:-1),I=0)}},{passive:!1}),$.addEventListener("keydown",c=>{if(c.ctrlKey||c.metaKey)return;const y=c.key;if(y==="ArrowRight"||y==="ArrowUp")fe(1,c.shiftKey);else if(y==="ArrowLeft"||y==="ArrowDown")fe(-1,c.shiftKey);else if(y==="PageUp")fe(10);else if(y==="PageDown")fe(-10);else if(y==="Home")Te(i.min);else if(y==="End")Te(i.max);else if(y==="Backspace"||y==="Delete")Ce();else if(y==="ContextMenu"||y==="F10"&&c.shiftKey)xe();else return;c.preventDefault()});const z=H.map(c=>Wp(c,()=>fe(Number(c.dataset.d))));return Ae(),we(),{el:m,get value(){return i.value},update(c){Object.assign(i,c),i.value=u(i.value),["min","max","step","curve","format","default"].some(y=>y in c)&&Ae(),we()},destroy(){w==null||w(),z.forEach(c=>c()),me(!1),m.remove()}}}const Rn={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',import:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 21h14"/></svg>',open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>',rename:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2 2 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',dup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m2 0-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 7"/></svg>'},Je=(o,l,i)=>{const u=document.createElement(o);return l&&(u.className=l),i!=null&&(u.innerHTML=i),u},Ee=o=>String(o).replace(/[&<>"]/g,l=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[l]);function Iu(o,l){if(!l)return Ee(o);const i=o.toLowerCase().indexOf(l.toLowerCase());return i<0?Ee(o):Ee(o.slice(0,i))+"<mark>"+Ee(o.slice(i,i+l.length))+"</mark>"+Ee(o.slice(i+l.length))}function os(o){return typeof o=="object"&&o!==null?{value:o.value,label:o.label??o.value,dot:o.dot}:{value:o,label:o}}const Yp=[{value:"recent",label:"Recent"},{value:"name",label:"Name A–Z"},{value:"rating",label:"Rating"}];function Gp(o,l={}){const i={...l},u={name:"name",favorite:"favorite",rating:"rating",date:"modified",...i.keys||{}},v=i.facetMin??12,m=i.ratingMax??5,b=i.facets||[],M=i.title||"Library",P=i.formatDate||Xp,$=i.sorts||Yp;let _=(i.items||[]).slice();const N={q:"",acIdx:-1,acOpen:!1,sel:new Set,minRating:0,favOnly:!1,sort:$[0]?$[0].value:"recent",selectedId:null,menuOpen:null,renaming:null},C=i.favorites!==!1,H=h=>h[u.name]??"",J=h=>!!h[u.favorite],W=h=>Number(h[u.rating]||0),q=h=>h[u.date],oe=h=>{if(h==null)return 0;const E=typeof h=="number"?h:Date.parse(h);return Number.isFinite(E)?E:0},re=(h,E)=>{const R=h.accessor?h.accessor(E):E[h.key];return R==null?[]:Array.isArray(R)?R:[R]},Le=(h,E)=>N.sel.has(h+":"+E),U=b.find(h=>h.kind==="bool"),te=b.find(h=>h.kind==="min"),ae=b.filter(h=>h.kind==="multi");function pe(h){if(h.values)return h.values.map(os);const E=new Map;for(const D of _)for(const B of re(h,D))E.set(B,(E.get(B)||0)+1);const R=[...E.keys()].sort((D,B)=>E.get(B)-E.get(D));return(h.limit?R.slice(0,h.limit):R).map(os)}function Re(h,E){if(N.q&&![H(h),...ae.flatMap(D=>re(D,h).map(B=>{const ie=(D.values||[]).map(os).find(De=>De.value===B);return ie?ie.label:B}))].join(" ").toLowerCase().includes(N.q.toLowerCase())||U&&E!=="favorite"&&N.favOnly&&!J(h)||te&&E!=="rating"&&N.minRating&&W(h)<N.minRating)return!1;for(const R of ae){if(E===R.key)continue;const D=[...N.sel].filter(ie=>ie.startsWith(R.key+":")).map(ie=>ie.slice(R.key.length+1));if(!D.length)continue;const B=re(R,h);if(R.multi){if(!D.every(ie=>B.includes(ie)))return!1}else if(!D.some(ie=>B.includes(ie)))return!1}return!0}function Ae(h,E){return _.filter(R=>Re(R,h.key)&&re(h,R).includes(E)).length}const we=()=>_.filter(h=>Re(h,"favorite")&&J(h)).length,Te=h=>_.filter(E=>Re(E,"rating")&&W(E)>=h).length;function fe(){const h=_.filter(D=>Re(D)),E={recent:(D,B)=>oe(q(B))-oe(q(D)),name:(D,B)=>H(D).localeCompare(H(B)),rating:(D,B)=>W(B)-W(D)||H(D).localeCompare(H(B))}[N.sort]||((D,B)=>H(D).localeCompare(H(B))),R=!["recent","name","rating"].includes(N.sort);return[...h].sort(R?(D,B)=>String(re(ae.find(ie=>ie.key===N.sort)||{},D)[0]||"").localeCompare(String(re(ae.find(ie=>ie.key===N.sort)||{},B)[0]||""))||H(D).localeCompare(H(B)):E)}const Ce=!!i.compact;o.classList.add("lib"),o.classList.toggle("no-fav",!C),o.classList.toggle("compact",Ce),o.innerHTML="";const se=Je("aside","lib-facets");se.setAttribute("aria-label","Filters");const Se=Je("div","lib-main"),me=Je("div","lib-toolbar"),xe=Je("div","chips-row"),w=Je("div","suggest"),I=Je("div","lib-list");let z=se,c=se,y=null;if(Ce){const h=Je("details","lib-filters");y=Je("summary",null,"Filters"),z=Je("div","lib-filters-body"),h.append(y,z),c=h,Se.append(h,me,xe,w,I),o.append(Se)}else Se.append(me,xe,w,I),o.append(se,Se);const A=Je("span","lib-title",Ee(M)),V=Je("span","lib-count"),Y=Je("div","search-wrap"),ge=Je("span","ico",Rn.search),ue=Je("input","search-input");ue.type="search",ue.setAttribute("aria-label","Search"),ue.placeholder="Search…";const ve=Je("button","clr");ve.type="button",ve.title="Clear",ve.textContent="×",ve.hidden=!0;const be=Je("div","ac-menu");be.hidden=!0,Y.append(ge,ue,ve,be);const $e=Je("select","sort-sel");$e.setAttribute("aria-label","Sort"),$e.innerHTML=$.map(h=>`<option value="${Ee(h.value)}">${Ee(h.label)}</option>`).join("");const Qe=Je("div","front-doors"),L=Je("button","fd primary",Rn.plus+" New");L.type="button";const Q=Je("button","fd",Rn.import+" Import");Q.type="button",Qe.append(L,Q),me.append(A,V,Y,$e),L.hidden=!i.onNew,Q.hidden=!i.onImport,i.frontDoors!==!1&&(i.onNew||i.onImport)&&me.append(Qe);const ce=ae.length>0||!!U||!!te,ye=()=>vr(z,_e);function _e(){const h=ce&&_.length>=v;if(o.classList.toggle("no-facets",!h),c.hidden=!h,!h){z.innerHTML="";return}const E=[];if(E.push('<p class="facet-search-hint">Facets narrow the library. Counts reflect the other active filters.</p>'),U){const R=U.label?U.label:"★ Favorites";E.push(Oe(U.label||"Quick",!0,Ke({active:N.favOnly,label:R,count:we(),data:"fav:on"})))}for(const R of ae){const D=pe(R).map(B=>{const ie=Ae(R,B.value);return Ke({active:Le(R.key,B.value),disabled:ie===0&&!Le(R.key,B.value),label:B.label,count:ie,dot:R.dot?B.dot||B.value:null,data:`f:${R.key}:${B.value}`})}).join("");E.push(Oe(R.label,R.defaultOpen!==!1,D))}if(te){const D=Array.from({length:m},(B,ie)=>m-ie).map(B=>Ke({active:N.minRating===B,label:B===m?"★".repeat(B):"★".repeat(B)+" & up",count:Te(B),data:`rating:${B}`})).join("");E.push(Oe(te.label||"Rating",!0,D))}if(z.innerHTML=E.join(""),y){const R=wt().length;y.textContent=R?`Filters · ${R}`:"Filters"}}const Oe=(h,E,R)=>`<details class="facet-group"${E?" open":""}><summary>${Ee(h)}</summary><div>${R}</div></details>`,Ke=({active:h,disabled:E,label:R,count:D,dot:B,data:ie})=>`<button class="facet-row" type="button" aria-pressed="${!!h}"${E?" disabled":""} data-facet="${Ee(ie)}"><span class="box">${h?"✓":""}</span><span class="lbl">${B?`<span class="es-dot ${Ee(B)}"></span>`:""}<span class="nm">${Ee(R)}</span></span><span class="cnt">${D}</span></button>`;function wt(){const h=[];U&&N.favOnly&&h.push({k:(U.label||"Favorites").replace(/^[★⚑]\s*/,""),v:"on",clear:"fav"}),te&&N.minRating&&h.push({k:"Rating",v:"≥ "+N.minRating+"★",clear:"rating"});for(const E of N.sel){const R=E.indexOf(":"),D=E.slice(0,R),B=E.slice(R+1),ie=ae.find(lt=>lt.key===D),De=ie&&(ie.values||[]).map(os).find(lt=>lt.value===B);h.push({k:D[0].toUpperCase()+D.slice(1),v:De?De.label:B,clear:"sel:"+E})}return h}function pt(){const h=wt();xe.innerHTML=h.length?h.map(E=>`<span class="fchip"><span class="k">${Ee(E.k)}</span>${Ee(E.v)}<button type="button" title="Remove" data-clear="${Ee(E.clear)}">×</button></span>`).join("")+'<button class="chips-clear" type="button" data-clear="all">Clear all</button>':""}const Be=()=>vr(I,qt);function qt(){const h=fe();V.textContent=h.length+(h.length!==_.length?" / "+_.length:"");const E=_.length>=v,R=wt().length>0||N.q;if(!E&&!R&&_.length){w.hidden=!1;const D=ae.find(B=>B.dot);w.innerHTML=`<div class="sg-head">${Ee(i.suggestLabel||"Start from")}</div><div class="sg-items">`+_.slice(0,3).map(B=>{const ie=D?re(D,B)[0]:null;return`<button class="sg-item" type="button" data-open="${Ee(B.id)}">${ie?`<span class="es-dot ${Ee(ie)}"></span>`:""}${Ee(H(B))}</button>`}).join("")+"</div>"}else w.hidden=!0;if(!h.length){const D=i.emptyHint||(i.frontDoors===!1?"Keep something to start your library.":"Make one with New, or bring some in with Import.");I.innerHTML=`<div class="empty"><div class="em-title">${R?"Nothing matches":"Your library is empty"}</div><p>${R?"No items match the current search and filters.":Ee(D)}</p>`+(R?'<button class="fd" type="button" data-clear="all" style="margin:8px auto 0">Clear filters</button>':"")+"</div>";return}I.innerHTML=h.map(D=>fs(D)).join("")}function vr(h,E){var ie;const R=h.contains(document.activeElement)?document.activeElement:null,D=R&&["data-row","data-fav","data-menu","data-facet"].find(De=>R.hasAttribute(De)),B=D&&R.getAttribute(D);E(),D&&((ie=h.querySelector(`[${D}="${kr(B)}"]`))==null||ie.focus({preventScroll:!0}))}function fs(h){const E=ae.find(nt=>nt.badge),R=ae.find(nt=>nt.pip||nt.dot),D=ae.find(nt=>nt.tag),B=W(h),ie=E?re(E,h)[0]:null,De=R?re(R,h):[],lt=D?re(D,h):[],Qn=N.renaming===h.id;return`<div class="lib-row${N.selectedId===h.id?" sel":""}" data-id="${Ee(h.id)}">`+(C?`<button class="fav-btn" type="button" aria-pressed="${J(h)}" title="Favorite" aria-label="Favorite: ${Ee(H(h)||h.id)}" data-fav="${Ee(h.id)}">${J(h)?"★":"☆"}</button>`:"")+'<div class="row-main"><div class="row-name">'+(Qn?`<input class="rename-input" value="${Ee(H(h))}" data-rename="${Ee(h.id)}">`:`<button class="row-open" type="button" data-row="${Ee(h.id)}"${N.selectedId===h.id?' aria-current="true"':""}>${Iu(H(h),N.q)}</button>`)+'</div><div class="row-meta">'+(ie?`<span class="cat-badge">${Ee(ie)}</span>`:"")+(De.length?`<span class="dims">${De.map(nt=>`<span class="dim-pip"><span class="es-dot ${Ee(nt)}"></span>${Ee(ps(R,nt))}</span>`).join("")}</span>`:"")+(lt.length?`<span class="row-tags">${lt.map(nt=>`<span class="row-tag">${Ee(nt)}</span>`).join("")}</span>`:"")+(i.rowMeta?`<span class="row-submeta">${Ee(i.rowMeta(h)||"")}</span>`:"")+'</div></div><div class="row-right">'+(B>0?`<span class="row-stars" role="img" aria-label="${B} of ${m} stars" title="${B}/${m}">${Array.from({length:m},(nt,gs)=>gs+1).map(nt=>`<span class="${nt<=B?"":"off"}" aria-hidden="true">★</span>`).join("")}</span>`:"")+(h[u.source]?`<span class="src-tag">${Ee(h[u.source])}</span>`:"")+(q(h)!=null?`<span class="row-date">${Ee(P(q(h)))}</span>`:"")+(yr(h).length?`<div class="row-actions"><button class="kebab" type="button" aria-haspopup="menu" aria-expanded="${N.menuOpen===h.id}" aria-label="Actions for ${Ee(H(h)||h.id)}" title="Actions" data-menu="${Ee(h.id)}">⋯</button>`+(N.menuOpen===h.id?br(h):"")+"</div>":"")+"</div></div>"}const ps=(h,E)=>{const R=h&&(h.values||[]).map(os).find(D=>D.value===E);return R?R.label:E},yr=h=>i.rowActionsFor?i.rowActionsFor(h)||[]:i.rowActions||["open","rename","duplicate","send","delete"];function br(h){const E=yr(h),R=[];return E.includes("open")&&R.push(`<button role="menuitem" type="button" data-act="open">${Rn.open} Open</button>`),E.includes("rename")&&R.push(`<button role="menuitem" type="button" data-act="rename">${Rn.rename} Rename</button>`),E.includes("duplicate")&&R.push(`<button role="menuitem" type="button" data-act="duplicate">${Rn.dup} Duplicate</button>`),E.includes("send")&&R.push(`<button role="menuitem" type="button" data-act="send">${Rn.send} ${Ee(i.sendLabel||"Send to…")}</button>`),E.includes("delete")&&R.push(`<div class="sep"></div><button role="menuitem" type="button" class="danger" data-act="delete">${Rn.trash} Delete</button>`),`<div class="menu" role="menu">${R.join("")}</div>`}function St(){ye(),pt(),Be()}function ms(){const h=N.q.trim();if(!h)return[];const E=h.toLowerCase(),R=[];for(const D of ae)for(const B of pe(D)){if(R.length>=8)break;B.label.toLowerCase().includes(E)&&R.push({kind:D.label,key:D.key,val:B.value,label:B.label,dot:D.dot?B.dot||B.value:null,count:Ae(D,B.value)})}for(const D of _){if(R.length>=10)break;H(D).toLowerCase().includes(E)&&R.push({kind:"Item",key:"name",val:H(D),label:H(D),id:D.id})}return R.slice(0,10)}function Pt(){const h=N.acOpen?ms():[];if(!h.length){be.hidden=!0,be.innerHTML="";return}be.hidden=!1,be.innerHTML=h.map((E,R)=>`<div class="ac-item${R===N.acIdx?" active":""}" data-ac="${R}">`+(E.dot?`<span class="es-dot ${Ee(E.dot)}"></span>`:"")+`<span>${Iu(E.label,N.q)}</span><span class="ac-sec" style="padding:0;margin-left:6px">${Ee(E.kind)}</span>`+(E.count!=null?`<span class="cnt">${E.count}</span>`:"")+"</div>").join(""),be._items=h}function dn(h){h&&(h.key==="name"?(N.q="",ue.value="",N.selectedId=h.id):N.sel.add(h.key+":"+h.val),N.q=h.key==="name"?"":N.q,ue.value=h.key==="name"?"":ue.value,N.acOpen=!1,N.acIdx=-1,h.key!=="name"&&(N.q="",ue.value=""),ve.hidden=!ue.value,Pt(),St())}const _n=h=>{_=h.slice(),i.items=_,St()},xr=(h,E)=>_n(_.map(R=>R.id===h?E(R):R));function hs(h,E){if(h==="open")N.selectedId=E.id,i.onOpen&&i.onOpen(E);else if(h==="rename"){N.renaming=E.id,Be();const R=I.querySelector(`[data-rename="${kr(E.id)}"]`);R&&(R.focus(),R.select());return}else if(h==="duplicate"){const R={...E,id:"dup-"+Date.now(),[u.name]:H(E)+" copy",[u.favorite]:!1,[u.date]:Date.now()};("source"in E||u.source in E)&&(R[u.source||"source"]="User"),_n([R,..._]),N.selectedId=R.id,i.onDuplicate&&i.onDuplicate(R,E),Be()}else if(h==="send")i.onSend&&i.onSend(E);else if(h==="delete"){const R=_.findIndex(B=>B.id===E.id);_n(_.filter(B=>B.id!==E.id)),i.onDelete&&i.onDelete(E);const D=()=>_n((()=>{const B=_.slice();return B.splice(Math.min(R,B.length),0,E),B})());i.toast&&i.toast({text:`Deleted ${H(E)}`,undo:D})}}const kr=h=>String(h).replace(/["\\]/g,"\\$&");c.addEventListener("click",h=>{const E=h.target.closest("[data-facet]");if(!E)return;const R=E.getAttribute("data-facet");if(R==="fav:on")N.favOnly=!N.favOnly;else if(R.startsWith("rating:")){const D=+R.slice(7);N.minRating=N.minRating===D?0:D}else if(R.startsWith("f:")){const D=R.slice(2),B=D.indexOf(":"),ie=D.slice(0,B)+":"+D.slice(B+1);N.sel.has(ie)?N.sel.delete(ie):N.sel.add(ie)}St()}),xe.addEventListener("click",h=>{const E=h.target.closest("[data-clear]");if(!E)return;const R=E.getAttribute("data-clear");R==="all"?(N.sel.clear(),N.minRating=0,N.favOnly=!1,N.q="",ue.value="",ve.hidden=!0):R==="fav"?N.favOnly=!1:R==="rating"?N.minRating=0:R.startsWith("sel:")&&N.sel.delete(R.slice(4)),St()}),w.addEventListener("click",h=>{const E=h.target.closest("[data-open]");if(!E)return;const R=_.find(D=>String(D.id)===E.getAttribute("data-open"));R&&(N.selectedId=R.id,i.onOpen&&i.onOpen(R))}),I.addEventListener("click",h=>{const E=h.target.closest("[data-fav]");if(E){h.stopPropagation(),xr(E.getAttribute("data-fav"),De=>({...De,[u.favorite]:!J(De)}));const ie=_.find(De=>String(De.id)===E.getAttribute("data-fav"));i.onFavorite&&ie&&i.onFavorite(ie);return}const R=h.target.closest("[data-menu]");if(R){h.stopPropagation();const ie=R.getAttribute("data-menu");N.menuOpen=N.menuOpen===ie?null:ie,Be();return}const D=h.target.closest("[data-act]");if(D){h.stopPropagation();const ie=D.closest(".lib-row"),De=_.find(lt=>String(lt.id)===ie.getAttribute("data-id"));N.menuOpen=null,hs(D.getAttribute("data-act"),De);return}const B=h.target.closest(".lib-row");if(B){N.selectedId=B.getAttribute("data-id");const ie=_.find(De=>String(De.id)===N.selectedId);i.onSelect&&i.onSelect(ie),i.openOnRowClick&&ie&&i.onOpen&&i.onOpen(ie),Be()}}),I.addEventListener("keydown",h=>{const E=h.target.closest("[data-rename]");E&&(h.key==="Enter"&&jn(E.getAttribute("data-rename"),E.value),h.key==="Escape"&&jn(E.getAttribute("data-rename"),null))}),I.addEventListener("blur",h=>{const E=h.target.closest&&h.target.closest("[data-rename]");E&&jn(E.getAttribute("data-rename"),E.value)},!0);function jn(h,E){if(N.renaming=null,E!=null&&E.trim()){xr(h,D=>({...D,[u.name]:E.trim()}));const R=_.find(D=>String(D.id)===h);i.onRename&&R&&i.onRename(R,E.trim())}else Be()}const Wn=h=>{N.menuOpen&&!h.target.closest(".row-actions")&&(N.menuOpen=null,Be())};document.addEventListener("mousedown",Wn),ue.addEventListener("input",()=>{N.q=ue.value,N.acOpen=!0,N.acIdx=-1,ve.hidden=!ue.value,Pt(),St()}),ue.addEventListener("focus",()=>{N.q&&(N.acOpen=!0,Pt())}),ue.addEventListener("blur",()=>setTimeout(()=>{N.acOpen=!1,be.hidden=!0},120)),ue.addEventListener("keydown",h=>{const E=be._items||[];!N.acOpen||!E.length||(h.key==="ArrowDown"&&(h.preventDefault(),N.acIdx=Math.min(N.acIdx+1,E.length-1),Pt()),h.key==="ArrowUp"&&(h.preventDefault(),N.acIdx=Math.max(N.acIdx-1,0),Pt()),h.key==="Enter"&&N.acIdx>=0&&(h.preventDefault(),dn(E[N.acIdx])))}),be.addEventListener("mousedown",h=>{const E=h.target.closest("[data-ac]");E&&(h.preventDefault(),dn((be._items||[])[+E.getAttribute("data-ac")]))}),ve.addEventListener("mousedown",h=>{h.preventDefault(),N.q="",ue.value="",N.acOpen=!1,ve.hidden=!0,be.hidden=!0,St()}),$e.addEventListener("change",()=>{N.sort=$e.value,Be()}),L.addEventListener("click",()=>i.onNew&&i.onNew()),Q.addEventListener("click",()=>i.onImport&&i.onImport()),St();function wr(h){const E=fe();if(!E.length)return;const R=E.findIndex(Qn=>String(Qn.id)===String(N.selectedId)),D=R<0?h>0?0:E.length-1:(R+h+E.length)%E.length,B=E[D];N.selectedId=B.id,i.onSelect&&i.onSelect(B),i.openOnRowClick&&i.onOpen&&i.onOpen(B),Be();const ie=I.querySelector(`.lib-row[data-id="${kr(B.id)}"]`);if(!ie)return;const De=I.getBoundingClientRect(),lt=ie.getBoundingClientRect();lt.top<De.top?I.scrollTop-=De.top-lt.top:lt.bottom>De.bottom&&(I.scrollTop+=lt.bottom-De.bottom)}return{setItems:_n,getItems:()=>_.slice(),update:h=>{h&&h.items&&(_=h.items.slice()),St()},getSelectedId:()=>N.selectedId,setSelectedId:h=>{N.selectedId=h,Be()},moveSelection:wr,destroy(){document.removeEventListener("mousedown",Wn),o.innerHTML="",o.classList.remove("lib","no-facets")}}}function Xp(o){const l=Date.now(),i=typeof o=="number"?o:Date.parse(o);if(!Number.isFinite(i))return"";const u=Math.round((l-i)/864e5);return u<=0?"today":u===1?"yesterday":u<30?`${u}d ago`:u<365?`${Math.round(u/30)}mo ago`:`${Math.round(u/365)}y ago`}let on=null;function Zp(){return on&&document.body.contains(on)||(on=document.createElement("div"),on.className="toasts",on.setAttribute("role","status"),on.setAttribute("aria-live","polite"),document.body.appendChild(on)),on}function Jp(o,l){l!=null&&(l instanceof Node?o.appendChild(l):o.textContent=String(l))}function em(o,l){const i=typeof o=="object"&&o!==null&&!(o instanceof Node)?o:{text:o},{text:u,undo:v,undoLabel:m="Undo",duration:b=6e3}=i,M=Zp(),P=document.createElement("div");P.className="toast";const $=document.createElement("span");$.className="ttext",Jp($,u),P.appendChild($);let _=null;const N=()=>{_&&(clearTimeout(_),_=null),P.remove()};if(typeof v=="function"){const H=document.createElement("button");H.className="undo",H.textContent=m,H.addEventListener("click",()=>{v(),N()}),P.appendChild(H)}const C=document.createElement("button");return C.className="x",C.setAttribute("aria-label","Dismiss"),C.textContent="×",C.addEventListener("click",N),P.appendChild(C),M.appendChild(P),b>0&&(_=setTimeout(N,b)),{dismiss:N}}const tm=`/**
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
`,nm={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`},rm="mtilt:first-sounds:seen",Zu="mtilt:first-sounds:nudge-closed",sm=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,Ju=()=>{try{return globalThis.localStorage??null}catch{return null}};function im(o,l=Ju()){if(!o||!/^https?:$/.test(o.protocol)||!sm.test(o.hostname))return null;const i=o.pathname.indexOf("/apps/");if(i<0||o.pathname.slice(i).startsWith("/apps/first-sounds/"))return null;try{if(l!=null&&l.getItem(rm)||l!=null&&l.getItem(Zu))return null}catch{}return o.pathname.slice(0,i)+"/apps/first-sounds/"}function am(o,{location:l=globalThis.location,store:i=Ju()}={}){const u=im(l,i);if(!u||!o||!globalThis.document)return null;const v=document.createElement("span");v.className="es-first-run",v.style.cssText="display:inline-flex;align-items:center;gap:2px";const m=document.createElement("a");m.className="es-btn es-small",m.href=u,m.textContent="New here? First sounds",m.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";const b=document.createElement("button");return b.type="button",b.className="es-btn es-small",b.textContent="×",b.setAttribute("aria-label","Hide the First sounds link"),b.addEventListener("click",()=>{try{i==null||i.setItem(Zu,new Date().toISOString().slice(0,10))}catch{}v.remove()}),v.append(m,b),o.appendChild(v),v}const om={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},Tu={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."};let lm=0;const ec='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',dm='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function Me(o,l,i){const u=document.createElement(o);return l&&(u.className=l),i!=null&&(u.innerHTML=i),u}function Pu({label:o,kind:l,ports:i,selectedId:u,sysex:v,noneOption:m,onSelect:b}){const M=i.some(C=>C.id===u),P=i.length>0&&(m?M:!0),$=Me("div","es-device-select");$.dataset.state=i.length?P?"connected":"available":"empty";const _=Me("div","es-device-select-head");_.append(Me("span","es-device-icon",ec),Object.assign(Me("span","es-device-name"),{textContent:o}));const N=Me("span","es-device-status");if(N.append(Me("span","es-device-led")),N.append(document.createTextNode(i.length&&P?v?"Connected · SysEx":"Connected":"None")),_.append(N),$.append(_),i.length){const C=Me("select","es-control");C.setAttribute("aria-label",o);const H=(J,W)=>Object.assign(document.createElement("option"),{textContent:J,value:W});m&&C.append(H(m,""));for(const J of i)C.append(H(J.name,J.id));C.value=M?u:"",C.addEventListener("change",()=>b==null?void 0:b(C.value||null)),$.append(C)}else $.append(Me("div","es-device-empty",`No ${l==="in"?"input":"output"} — connect a device`));return $}function um(o,{onColorScheme:l,onSpacing:i}={}){var Le;const u=`es-display-panel-${o}`,v=Me("div","pop-anchor es-display"),m=Me("button","es-btn es-small es-display-toggle");m.id="display-toggle",m.type="button",m.setAttribute("aria-expanded","false"),m.setAttribute("aria-controls",u),m.innerHTML='<span class="glyph" aria-hidden="true">◐</span>Display and play';const b=Me("div","es-popover es-prefs");b.id=u,b.hidden=!0,b.setAttribute("role","group"),b.setAttribute("aria-labelledby",`${u}-title`);const M=Me("div","pop-head"),P=Me("span","es-eyebrow es-prefs-title");P.id=`${u}-title`,P.textContent="Display and play",M.append(P),b.append(M);const $={};for(const[U,te]of Object.entries(_i)){const ae=om[U],pe=Me("fieldset","es-prefs-field"),Re=Me("legend","es-prefs-legend");Re.textContent=ae.legend,pe.append(Re);const Ae=Me("div","es-prefs-choices");$[U]={};for(const we of te){const Te=Me("label","es-prefs-choice"),fe=Me("input");fe.type="radio",fe.name=`es-pref-${U}-${o}`,fe.value=we,fe.addEventListener("change",()=>{fe.checked&&(Vu({[U]:we}),H(),U==="colorScheme"&&(l==null||l(xo())),U==="spacing"&&(i==null||i(we)))});const Ce=Me("span","es-prefs-choice-text");Ce.textContent=ae[we],Te.append(fe,Ce),Ae.append(Te),$[U][we]={input:fe,text:Ce}}if(pe.append(Ae),Tu[U]){const we=Me("p","es-prefs-hint");we.id=`${u}-${U}-hint`,we.textContent=Tu[U],pe.setAttribute("aria-describedby",we.id),pe.append(we)}b.append(pe)}const _=Me("div","es-prefs-foot"),N=Me("p","es-prefs-note");N.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";const C=Me("button","es-btn es-small es-prefs-reset");C.type="button",C.textContent="Reset to System",C.addEventListener("click",()=>{const U=zn(),te=up();H(),U.colorScheme!==te.colorScheme&&(l==null||l(xo())),U.spacing!==te.spacing&&(i==null||i(te.spacing))}),_.append(N,C),b.append(_),v.append(m,b);function H(){const U=zn();for(const[ae,pe]of Object.entries($))for(const[Re,{input:Ae}]of Object.entries(pe))Ae.checked=U[ae]===Re;const te=$.colorScheme.system.text;te.textContent=`System (${xo({...U,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function J(){var Re,Ae,we;b.style.left="0",b.style.right="auto";const U=(Re=b.getBoundingClientRect)==null?void 0:Re.call(b),te=globalThis.innerWidth||((we=(Ae=globalThis.document)==null?void 0:Ae.documentElement)==null?void 0:we.clientWidth)||0;if(!U||!te||!U.width)return;const ae=8;let pe=0;U.right>te-ae&&(pe=te-ae-U.right),U.left+pe<ae&&(pe=ae-U.left),pe&&(b.style.left=`${pe}px`)}function W(){H(),b.hidden=!1,m.setAttribute("aria-expanded","true"),J()}function q({focus:U=!0}={}){b.hidden||(b.hidden=!0,m.setAttribute("aria-expanded","false"),U&&m.focus())}m.addEventListener("click",()=>b.hidden?W():q({focus:!1})),v.addEventListener("focusout",U=>{!b.hidden&&U.relatedTarget&&!v.contains(U.relatedTarget)&&q({focus:!1})});const oe=mp(()=>H()),re=()=>{b.hidden||J()};return(Le=globalThis.addEventListener)==null||Le.call(globalThis,"resize",re),H(),{anchor:v,isOpen:()=>!b.hidden,open:W,close:q,sync:H,destroy(){var U;oe(),(U=globalThis.removeEventListener)==null||U.call(globalThis,"resize",re)}}}function cm(o,l={}){let i={...l};const u=++lm,v=Me("div","es-cluster");v.setAttribute("role","group"),v.setAttribute("aria-label","Global controls"),o.appendChild(v),am(o);let m=null;const b=()=>{m==null||m.remove(),m=null},M=um(u,{onColorScheme:C=>{var H;return(H=i.onThemeChange)==null?void 0:H.call(i,C)},onSpacing:C=>P(C)});v.append(M.anchor);function P(C,H=!1){const J=i.densityTarget;J&&(C==="compact"?J.classList.add("es-dense"):H||J.classList.remove("es-dense"))}P(zn().spacing,!0);const $=C=>{m&&!v.contains(C.target)&&b(),M.isOpen()&&!M.anchor.contains(C.target)&&M.close({focus:!1})},_=C=>{var H;if(C.key==="Escape"&&(b(),M.isOpen())){const J=M.anchor.contains((H=globalThis.document)==null?void 0:H.activeElement);M.close({focus:J})}};document.addEventListener("mousedown",$,!0),document.addEventListener("keydown",_);function N(){b();for(const C of[...v.children])C!==M.anchor&&C.remove();if(i.midi){const C=i.midi,H=C.inputs??null,J=C.outputs??null,W=((H==null?void 0:H.length)??0)+((J==null?void 0:J.length)??0),q=C.native?"connected":C.unavailable?"unavailable":W>0?"connected":"none",oe=Me("div","pop-anchor"),re=Me("button","es-btn es-small midi-chip");re.id="midi-chip",re.dataset.state=q,re.title="MIDI devices",re.setAttribute("aria-haspopup","dialog"),re.setAttribute("aria-expanded","false"),re.innerHTML=`<span class="midi-led"></span>${ec}${C.native?"MIDI · native":C.unavailable?"No Web MIDI":`MIDI · ${W}`}`,re.addEventListener("click",()=>{var ae;if(m){b(),re.setAttribute("aria-expanded","false");return}m=Me("div","es-popover"),m.setAttribute("role","dialog"),m.setAttribute("aria-label","MIDI devices");const Le=Me("div","pop-head");Le.append(Me("span","es-eyebrow","MIDI Devices")),C.badge&&Le.append(Me("span","feat-badge standalone",C.badge)),m.append(Le);const U=Me("div","es-device-bar");if(C.native)U.append(Me("div","es-device-empty","MIDI is handled by the app itself — choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(C.unavailable){const pe=Me("div","es-device-empty","MIDI unavailable — use Chrome, Edge or Brave");pe.style.borderColor="var(--es-danger)",U.append(pe)}else H&&U.append(Pu({label:"MIDI In",kind:"in",ports:H,selectedId:C.selectedInId,sysex:C.sysex,onSelect:C.onSelectIn})),J&&U.append(Pu({label:"MIDI Out",kind:"out",ports:J,selectedId:C.selectedOutId,sysex:C.sysex,noneOption:C.noneOption,onSelect:C.onSelectOut}));m.append(U),oe.append(m);const te=(ae=m.getBoundingClientRect)==null?void 0:ae.call(m);te&&te.left<8&&(m.style.right="auto",m.style.left="0"),re.setAttribute("aria-expanded","true")}),oe.append(re),v.append(oe)}if(i.library){const C=Me("button","es-btn es-small");C.id="library-toggle",C.title="Your saved things",C.setAttribute("aria-haspopup","dialog"),C.innerHTML=`${dm}<span class="lib-word">Library</span>${i.library.count!=null?`<span class="lib-count-badge">${i.library.count}</span>`:""}`,C.addEventListener("click",()=>{var H,J;return(J=(H=i.library).onToggle)==null?void 0:J.call(H)}),v.append(C)}if(i.build){const C=Me("span","es-btn es-small es-build-chip");C.id="build-chip",C.title="Build id",C.setAttribute("aria-label",`Build ${i.build}`),C.style.cursor="default",C.style.pointerEvents="none",C.style.opacity="0.75",C.textContent=i.build,v.append(C)}}return N(),{root:v,update(C={}){i={...i,...C},N()},destroy(){M.destroy(),document.removeEventListener("mousedown",$,!0),document.removeEventListener("keydown",_),v.remove()}}}function fm(o=globalThis){return!!(o.__ENKERLI__&&typeof o.__ENKERLI__=="object"&&Object.keys(o.__ENKERLI__).length)||!!o.__ENKERLI_SHELL__}const pm=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),mm={play:"Play",study:"Study"},hm=`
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
`;function ke(o,l,i){const u=document.createElement(o);return l&&(u.className=l),i!=null&&(u.textContent=i),u}function gm(o){if(o.getElementById("mtf-styles"))return;const l=o.createElement("style");l.id="mtf-styles",l.textContent=tm+`
`+hm,o.head.appendChild(l)}function vm(o={}){const l=globalThis.document,i={...pm[o.app]??{name:o.app,kind:"",side:"play",icon:o.app},...ym(o,["name","kind","side"])},u=o.shell??fm();gm(l);try{Qu()}catch{}const v=ke("div","mtf es-app");v.dataset.app=o.app,v.dataset.side=i.side,v.dataset.context=u?"shell":"site";const m=ke("header","mtf-head es-shellbar"),b=ke("div","brand"),M=ke("span","mtf-icon");M.setAttribute("aria-hidden","true"),M.innerHTML=nm[i.icon]??"";const P=ke("div"),$=ke("h1","nm",i.name);$.style.margin="0",P.append($,ke("div","k",[i.kind,mm[i.side]].filter(Boolean).join(" · "))),b.append(M,P);const _=ke("div","mtf-current");_.setAttribute("aria-label","Now open");const N=ke("span","mtf-cur-label"),C=ke("span","mtf-dot");C.hidden=!0,C.title="Changed since you chose it",C.setAttribute("role","img"),C.setAttribute("aria-label","changed");const H=ke("span","mtf-cur-detail");_.append(N,C,H);const J=ke("div","mtf-slot"),W=ke("div","mtf-cont");W.hidden=!0;const q=ke("button","es-btn","Continue with…");q.type="button",q.setAttribute("aria-haspopup","true"),q.setAttribute("aria-expanded","false");const oe=ke("div","mtf-menu");oe.hidden=!0,oe.setAttribute("role","group"),oe.setAttribute("aria-label","Continue with another piece");const re=`mtf-menu-${o.app}`;oe.id=re,q.setAttribute("aria-controls",re),W.append(q,oe);const Le=ke("div","mtf-cluster");m.append(b,_,J,W,Le);const U=ke("div","mtf-status");U.setAttribute("role","group"),U.setAttribute("aria-label","Where sound and time come from");const te=ke("main","mtf-body");te.id="mtf-body";const ae=ke("footer","mtf-foot"),pe=ke("p","mtf-msg");pe.setAttribute("role","status"),pe.setAttribute("aria-live","polite"),pe.dataset.idle=o.idle??"";const Re=ke("div","mtf-actions");if(ae.append(pe,Re),v.append(m,U,te,ae),o.content)te.append(o.content);else for(const w of[...l.body.childNodes])w.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(w.tagName)||te.append(w);l.body.prepend(v);for(const w of te.querySelectorAll("h1"))w.closest(".mtf-keep-h1")||(w.setAttribute("role","heading"),w.setAttribute("aria-level","2"));let Ae=null;try{Ae=cm(Le,{midi:o.midi??null,library:o.library??null,densityTarget:v})}catch{}let we=[];const Te=w=>{oe.hidden=!0,q.setAttribute("aria-expanded","false"),w&&q.focus()};q.addEventListener("click",()=>{var w;if(!oe.hidden)return Te(!1);fe(),oe.hidden=!1,q.setAttribute("aria-expanded","true"),(w=oe.querySelector("button:not(:disabled)"))==null||w.focus()}),oe.addEventListener("keydown",w=>{var c,y;const I=[...oe.querySelectorAll("button:not(:disabled)")],z=I.indexOf(l.activeElement);w.key==="Escape"?(w.preventDefault(),Te(!0)):w.key==="ArrowDown"?(w.preventDefault(),(c=I[(z+1)%I.length])==null||c.focus()):w.key==="ArrowUp"&&(w.preventDefault(),(y=I[(z-1+I.length)%I.length])==null||y.focus())}),l.addEventListener("mousedown",w=>{!oe.hidden&&!W.contains(w.target)&&Te(!1)},!0);function fe(){oe.replaceChildren();for(const w of we){const I=typeof w.unavailable=="function"?w.unavailable():w.unavailable,z=ke("button","es-btn");z.type="button";const c=u&&w.shellLabel?w.shellLabel:w.label;z.append(ke("span",null,c));const y=I||(u?w.shellNote??w.note:w.note);y&&z.append(ke("small",null,y)),z.disabled=!!I,z.addEventListener("click",async()=>{Te(!0);try{const A=await w.run();A!=null&&A.text&&xe.confirm(A.text)}catch(A){xe.say((A==null?void 0:A.message)||String(A))}}),oe.append(z)}}const Ce=-60;let se=null;const Se=w=>w<=Ce?"silent":`${w<-.5?"−":""}${Math.abs(Math.round(w))} dB`;function me(){if(!se)return;const w=U.querySelector(".it[data-key=input]");w?w.after(se):U.prepend(se)}const xe={root:v,head:m,slot:J,body:te,status:U,foot:ae,shell:u,cluster:Ae,setCurrent({label:w="",detail:I="",changed:z=!1}={}){N.textContent=w,H.textContent=I,C.hidden=!z},setStatus(w={}){U.replaceChildren();for(const[I,z]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){const c=w[I];if(c==null||c==="")continue;const y=typeof c=="string"?{text:c}:c,A=ke(y.open?"button":"span","it");if(y.open&&(A.type="button",A.addEventListener("click",y.open)),y.on!=null){const V=ke("span","led"+(y.on?" on":""));V.setAttribute("aria-hidden","true"),A.append(V)}(z||y.word)&&A.append(ke("b",null,y.word??z)),A.append(ke("span",null,y.text)),A.dataset.key=I,U.append(A)}me()},setLevel(w){if(w==null){se==null||se.remove(),se=null;return}if(!se){se=ke("span","it mtf-level"),se.setAttribute("role","meter"),se.setAttribute("aria-label","Input level"),se.setAttribute("aria-valuemin",String(Ce)),se.setAttribute("aria-valuemax","0");const V=ke("span","bar");V.setAttribute("aria-hidden","true"),V.append(ke("span","rms"),ke("span","pk")),se.append(ke("b",null,"Level"),V,ke("span","v")),me()}const I=Number.isFinite(w.peak)?Math.min(0,w.peak):Ce,z=Number.isFinite(w.rms)?Math.min(I,w.rms):I,c=V=>`${Math.max(0,V-Ce)/-Ce*100}%`;se.querySelector(".rms").style.width=c(z),se.querySelector(".pk").style.left=c(I);const y=I>-.1;se.classList.toggle("clip",y);const A=y?"0 dB, clip":Se(I);se.querySelector(".v").textContent=A,se.setAttribute("aria-valuenow",String(Math.max(Ce,Math.round(I)))),se.setAttribute("aria-valuetext",I<=Ce?"silent":`peak ${A}`)},setContinue(w=[]){we=w,W.hidden=!w.length,oe.hidden||fe()},say(w){Re.replaceChildren(),pe.textContent="",pe.textContent=w??""},confirm(w,I=[]){xe.say(w);for(const z of I){const c=ke("button","es-btn es-small",z.label);c.type="button",c.addEventListener("click",()=>{z.run(),z.once!==!1&&c.remove()}),Re.append(c)}},arrival(w,I=[]){var y;(y=te.querySelector(".mtf-arrival"))==null||y.remove();const z=ke("div","mtf-arrival");z.setAttribute("role","region"),z.setAttribute("aria-label","What arrived"),z.append(ke("p",null,w));for(const A of I){const V=ke("button","es-btn es-small",A.label);V.type="button",V.addEventListener("click",()=>{var Y;(Y=A.run)==null||Y.call(A),A.close!==!1&&z.remove()}),z.append(V)}const c=ke("button","es-btn es-small","Close");return c.type="button",c.addEventListener("click",()=>z.remove()),z.append(c),te.prepend(z),z}};return xe}function ym(o,l){const i={};for(const u of l)o[u]!=null&&(i[u]=o[u]);return i}let Ht=null;function bm(){return Ht=vm({app:"pickpcs",idle:"Press a wedge to open its set. The arrow keys move around a ring."}),Ht}const Au=o=>Ht==null?void 0:Ht.say(o),xm=o=>Ht==null?void 0:Ht.setCurrent(o),km=o=>{var l;return(l=Ht==null?void 0:Ht.cluster)==null?void 0:l.update(o)};function cs(o){return(o%12+12)%12}const wm=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];function wo(o){return wm[(o%12+12)%12]}function Sm(o){let l=0;for(const i of o)l|=1<<(i%12+12)%12;return l}const Nm=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","♭7","♭3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","♭7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","♭7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","♭7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","♭7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","♭3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"°",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","♭3","♭5"],aliases:["dim","°"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","♯5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"∆",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","∆","∆7"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","♭3","5","♭7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"°7",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","♭3","♭5","𝄫7"],aliases:["dim7","°7"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"ø",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","♭3","♭5","♭7"],aliases:["m7b5","ø","ø7"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m∆",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","♭3","5","7"],aliases:["minMaj7","mM7","m∆"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+∆",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","♯5","7"],aliases:["augMaj7","+M7","+∆"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","♭3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"∆9",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","∆9"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","♭3","5","♭7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","♭3","5","♭7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"∆11",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","∆11"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","♭3","5","♭7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"∆13",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","∆13"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","♭3","5","♭7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","♭7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","♭7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","♭7","♯11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","♯11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","♯11","5","13","♭7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","♯11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","♭7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","♭7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","♭5","♭7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","♯5","♭7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","♭7","♭9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","♭7","♯9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","♭7","♯11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","♭7","♭13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","♭7","9","♭13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","♯11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","♯11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"∆add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","∆add13","∆13no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"∆b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","♭13","7"],aliases:["maj7b13","M7b13","∆b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"∆#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","♯11"],aliases:["maj#4","∆#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"∆#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","♯11","5","13","7"],aliases:["maj7#11add13","∆#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"∆9add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","∆13","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","♭7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"∆9#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","♯11"],aliases:["maj9#11","∆9#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"∆#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","♯9","♯11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"∆13#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","♯11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"∆b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","♭9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","♭5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","♭9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","♭5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"∆b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","♭5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"∆9b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","♭5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","♭3","5","♭6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","♭3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","♭3","5","♭7","♭9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","♭3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","♭3","5","♭7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","♭3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","♭3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m∆b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","♭3","5","7","♭6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m∆9b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","♭3","5","7","9","♭6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","♭3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","♭3","♯5","♭7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","♭3","♯5","♭7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","♭3","♯5","♭7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","♭3","5","♭6","♭9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"ø9",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","♭3","♭5","♭7","9"],aliases:["m9b5","ø9"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"°7M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","♭3","♭5","𝄫7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"°M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","♭3","♭5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","♭7","♭9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","♭7","♯11","♭13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","♭7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","♭7","♯9","♯11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","♭7","♯9","♯11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","♭7","♯9","♯11","♭13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","♭7","♯9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","♭7","♯9","♭13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","♭7","9","♯11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","♭7","9","♯11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","♭7","9","♯11","♭13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","♭7","♭9","♯11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","♭7","♭9","♯11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","♭7","♭9","♯11","♭13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","♭7","♭9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","♭7","♭9","♭13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","♭3","3","5","♭7","♭9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","♯5","♭7","♯9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","♯5","♭7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","♯5","♭7","9","♯11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","♯5","♭7","♭9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","♯5","♭7","♭9","♯11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","♭5","♭7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","♭5","♭7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","♭7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","♭7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","♭7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","♭7","♭9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","♭7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","♭7","♭9","♭13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","♯5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","♯5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","♭6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","♯5","♭7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","♭3","♯5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","♯5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","♯5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","♯5","♯9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(♭9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","♭3","5","♭9"],aliases:["mb9","madd♭9","m(♭9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(∆7,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","♭7","∆7","9"],aliases:["7Maj7add9","7(maj7,9)","7(∆7,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(♭9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","♭7","♭9","11"],aliases:["7b9add11","7(♭9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"°add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","♭3","♭5","9"],aliases:["dimadd9","dim(9)","°add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"°7(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","♭3","♭5","𝄫7","9"],aliases:["dim7add9","dim7(9)","°7(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","♭3","5","♭7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(♯11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","♯11","5"],aliases:["add#11","(♯11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(♭7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","♭7"],aliases:["7no3","5(7)","5(♭7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,♭13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","♭3","5","♭13"],aliases:["mAdd9b13","m(9,♭13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(♭13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","♭3","5","♭13","♭7"],aliases:["m7b13","-7(♭13)","m7♭13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(♭13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","♭13","♭7"],aliases:["7sus4b13","7(♭13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,♭13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","♭3","11","5","♭13","6"],aliases:["m6_9_11_b13","-6(9,11,♭13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,♭9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","♭9","5","♭7"],aliases:["7b9no3","5(7,♭9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(♭9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","♭9","5"],aliases:["5b9","5(♭9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"∆add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","∆7"],aliases:["M7add11","∆add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","♭7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(♯9,♯11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","♯9","3","♯11","5"],aliases:["maj#9#11","(♯9,♯11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(♯11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","♭3","♯11","5","6"],aliases:["m6#11","-6(♯11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+∆(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","♯5","13","∆7"],aliases:["augMaj7add13","+∆(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"∆13sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","∆7"],aliases:["maj13sus4","∆13sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"∆(♭9,♭13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","♭9","3","5","♭13","∆7"],aliases:["maj7b9b13","∆(♭9,♭13)","Maj7♭9♭13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"∆b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","♭5","13","∆7"],aliases:["maj7b5add13","∆b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","♭7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,♭13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","♭3","5","♭13","♭7"],aliases:["m9b13","m7(9,♭13)","-7(9,♭13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,♭9,♭13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","♭9","5","♭13","♭7"],aliases:["7b9b13no3","5(7,♭9,♭13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"°(♭9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","♭9","♭3","♭5"],aliases:["dimb9","dim♭9","°(♭9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","♭7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(♭13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","♭13"],aliases:["5b13","5(♭13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,♭13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","♭13","♭7"],aliases:["5_7_b13","5(7,♭13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5∆",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","∆7"],aliases:["5Maj7","5∆","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,♯11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","♯11","5","♭7"],aliases:["5_7_#11","5(7,♯11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5∆(♯11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","♯11","5","∆7"],aliases:["5Maj7#11","5∆(♯11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(♯11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","♯11","♯5"],aliases:["aug#11","+(♯11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(♭13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","♭13"],aliases:["sus2b13","(♭13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,♯11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","♭3","♯11","5"],aliases:["mAdd9#11","m(9,♯11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(♭9,♭13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","♭9","5","♭13"],aliases:["5b9b13","5(♭9,♭13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,♭9,♯5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","♭9","♯5","♭7"],aliases:["7b9#5no3","5(7,♭9,♯5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(♯9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","♯9","3","5","6"],aliases:["6#9","6(♯9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7♭5♭9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","♭5","♭7","♭9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7♭5♯9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","♭5","♭7","♯9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"∆♭5♯9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","♭5","7","♯9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"ø11",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","♭3","♭5","♭7","9","11"],aliases:["m11b5","ø11","m11(b5)"]}],$u=new Map;for(const o of Nm)$u.has(o.decimal)||$u.set(o.decimal,o);function Ci(o){return[0,7,2,9,4,11,6,1,8,3,10,5][cs(o)]}function gr(o){return cs(o*7)}function ds(o){return Sm(o.map(cs))}const Em={3:[0,4,8],4:[0,3,6,9],5:[0,2,4,7,9],6:[0,2,4,6,8,10],7:[0,2,4,5,7,9,11],8:[0,2,3,5,6,8,9,11]};function Lm(o,l){const i=Em[o];return i?i.map(u=>cs(l+u)):[]}const Cm={maj:[0,4,7],min:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus4:[0,5,7]},Mm={maj7:[0,4,7,11],7:[0,4,7,10],min7:[0,3,7,10],halfDim7:[0,3,6,10],dim7:[0,3,6,9],minMaj7:[0,3,7,11]};function Rm(o){const l=[...o].sort((i,u)=>i-u);if(l.length<3)return{quality:null,root:null,name:""};for(const i of l){const u=l.map(v=>cs(v-i)).sort((v,m)=>v-m);for(const[v,m]of Object.entries(Mm))if(u.length===m.length&&u.every((b,M)=>b===m[M]))return{quality:v,root:i,name:`${wo(i)}${v}`};for(const[v,m]of Object.entries(Cm))if(u.length===m.length&&u.every((b,M)=>b===m[M]))return{quality:v,root:i,name:`${wo(i)}${v}`}}return{quality:"set",root:null,name:l.map(i=>wo(i)).join("-")}}function zm(o,l){let u=["I","II","III","IV","V","VI","VII","VIII"][o]||String(o+1);return l==="halfDim7"?u.toLowerCase()+"ø7":(l!==null&&["min","min7","minMaj7"].includes(l)&&(u=u.toLowerCase()),l!==null&&["dim","dim7"].includes(l)&&(u+="°"),l==="maj7"?u+="∆":l==="7"?u+="7":l==="min7"?u+="-7":l==="dim7"?u+="7":l==="sus4"&&(u+="sus"),u)}function So(o,l="triads"){if(o.length===0)return[];let i=[0,2,4];return l==="sus"&&(i=[0,3,4]),l==="sevenths"&&(i=[0,2,4,6]),o.map((u,v)=>{const m=i.map(M=>o[(v+M)%o.length]).sort((M,P)=>M-P),b=Rm(m);return{degree:v,rootPc:u,pcs:m,info:b,bitmask:ds(m),numeral:zm(v,l==="sus"?"sus4":b.quality)}})}const _m=Up(Bu)(Kp),_o=["C","G","D","A","E","B","F♯","C♯","A♭","E♭","B♭","F"],jm=[8,7,6,5,4,3],No={triads:"triad",sus:"suspended chord",sevenths:"seventh chord"},tc="pickpcs.library.v1";function Im(){var o;try{const l=JSON.parse(((o=globalThis.localStorage)==null?void 0:o.getItem(tc))??"null");return Array.isArray(l)?l:[]}catch{return[]}}function Tm(o){var l;try{(l=globalThis.localStorage)==null||l.setItem(tc,JSON.stringify(o))}catch{}}function Pm({items:o,onOpen:l,onRename:i,onDelete:u}){const v=Ie.useRef(null),m=Ie.useRef(null),b=Ie.useRef({});return b.current={onOpen:l,onRename:i,onDelete:u},Ie.useEffect(()=>(m.current=Gp(v.current,{items:o,title:"Library",favorites:!1,frontDoors:!1,keys:{name:"name",date:"savedAt"},sorts:[{value:"recent",label:"Recent"},{value:"name",label:"Name A–Z"}],facets:[{key:"k",label:"Notes",kind:"multi",badge:!0,accessor:M=>`${M.k}-note`}],rowActions:["open","rename","delete"],emptyHint:"Save the set you have open to start your library.",onOpen:M=>b.current.onOpen(M),onRename:(M,P)=>b.current.onRename(M,P),onDelete:M=>b.current.onDelete(M)}),()=>{var M;return(M=m.current)==null?void 0:M.destroy()}),[]),Ie.useEffect(()=>{var M;(M=m.current)==null||M.setItems(o)},[o]),Z.jsx("section",{className:"es-card pp-library",id:"pp-library",tabIndex:-1,"aria-label":"Library",children:Z.jsx("div",{ref:v,className:"pp-shelf"})})}function ln(o,l,i,u){return{x:o+i*Math.cos(u),y:l+i*Math.sin(u)}}function Li(o,l,i,u,v,m){const b=ln(o,l,u,v),M=ln(o,l,u,m),P=ln(o,l,i,m),$=ln(o,l,i,v),_=m-v>Math.PI?1:0;return[`M ${b.x} ${b.y}`,`A ${u} ${u} 0 ${_} 1 ${M.x} ${M.y}`,`L ${P.x} ${P.y}`,`A ${i} ${i} 0 ${_} 0 ${$.x} ${$.y}`,"Z"].join(" ")}function Ou(o,l){return(o+l)/2}function Am(o){return`hsl(${gr(o)*30%360} 78% 58%)`}function Eo(o,l){return`hsla(${gr(o)*30%360} 78% 58% / ${l})`}function Du(o,l=12){return Array.from({length:l},(i,u)=>({degree:u,rootPc:Ci(u),numeral:o,bitmask:null,pcs:[]}))}function $m(o,l,i,u){return o>5?[{key:"triads",data:l,color:"rgba(59,130,246,0.82)",shortLabel:"3"},{key:"sus",data:i,color:"rgba(168,85,247,0.82)",shortLabel:"s"},{key:"sevenths",data:u,color:"rgba(16,185,129,0.82)",shortLabel:"7"}]:o===5?[{key:"triads",data:l,color:"rgba(59,130,246,0.82)",shortLabel:"3"},{key:"sus",data:i,color:"rgba(168,85,247,0.82)",shortLabel:"s"}]:[{key:"4",data:Du("4"),color:"rgba(245,158,11,0.78)",shortLabel:"4"},{key:"3",data:Du("3"),color:"rgba(239,68,68,0.78)",shortLabel:"3"}]}function Gt(o){return _o[gr(o)]}function Om(o,l){var b;const i=o.currentTarget.closest("[data-ring]"),u=i?Array.from(i.querySelectorAll("[data-wedge]")):[],v=u.indexOf(o.currentTarget);let m=-1;switch(o.key){case"Enter":case" ":o.preventDefault(),l();return;case"ArrowRight":case"ArrowDown":m=(v+1)%u.length;break;case"ArrowLeft":case"ArrowUp":m=(v-1+u.length)%u.length;break;case"Home":m=0;break;case"End":m=u.length-1;break;default:return}o.preventDefault(),u.forEach((M,P)=>M.setAttribute("tabindex",P===m?"0":"-1")),(b=u[m])==null||b.focus()}function Dm({x:o,y:l,active:i}){return Z.jsx("circle",{cx:o,cy:l,r:i?7:0,fill:"var(--es-fg)",opacity:i?.9:0})}function Fm(){const[o,l]=Ie.useState("browse"),i=Ie.useRef(null),u=Ie.useRef(!1),[v,m]=Ie.useState(7),[b,M]=Ie.useState(0),[P,$]=Ie.useState(null),[_,N]=Ie.useState(null),[C,H]=Ie.useState(!1),[J,W]=Ie.useState(null),[q,oe]=Ie.useState(Im),[re,Le]=Ie.useState(!1);Ie.useEffect(()=>{Tm(q)},[q]);const U=async()=>{const L=await Ap();W(L.unavailable?{unavailable:!0,sysex:!0}:{outputs:L.outputs,selectedOutId:L.selectedOutId,sysex:!0,onSelectOut:Q=>{$p(Q)}})};Ie.useEffect(()=>{let L=!0;return(async()=>{var Q,ce;if(!("requestMIDIAccess"in navigator)){L&&W({unavailable:!0});return}try{const ye=await((ce=(Q=navigator.permissions)==null?void 0:Q.query)==null?void 0:ce.call(Q,{name:"midi",sysex:!0}));if((ye==null?void 0:ye.state)!=="granted"){L&&W({outputs:[],sysex:!0});return}}catch{}L&&await U()})(),()=>{L=!1}},[]);const te=Ie.useMemo(()=>Lm(v,b),[v,b]),ae=Ie.useMemo(()=>new Set(te),[te]),pe=Ie.useMemo(()=>So(te,"triads"),[te]),Re=Ie.useMemo(()=>So(te,"sus"),[te]),Ae=Ie.useMemo(()=>v>5?So(te,"sevenths"):[],[te,v]),we=Ie.useMemo(()=>$m(v,pe,Re,Ae),[v,pe,Re,Ae]),Te=we.find(L=>L.key===P)||null,fe=Te&&_!==null&&Te.data[_]||null,Ce=(fe==null?void 0:fe.pcs)||[],se=Ie.useMemo(()=>new Set(Ce),[Ce]),Se=420,me=420,xe=jm.map((L,Q)=>({k:L,outer:338-Q*34,inner:312-Q*34})),w=C?12:0,I={outer:346+w,inner:304+w};Ie.useEffect(()=>{var L,Q;u.current&&(u.current=!1,(Q=(L=i.current)==null?void 0:L.querySelector('[data-wedge][tabindex="0"]'))==null||Q.focus())});function z(L,Q,ce,ye,_e,Oe){return{"data-wedge":Q,role:"button",tabIndex:Q===ce?0:-1,"aria-label":ye,"aria-pressed":_e,onClick:Oe,onKeyDown:Ke=>Om(Ke,()=>{u.current=!0,Oe()})}}function c(L,Q){H(!0),m(L),M(Q),$(null),N(null),l("system"),window.setTimeout(()=>H(!1),240)}function y(L){if(L===b){l("browse"),$(null),N(null);return}c(v,L)}function A(L,Q,ce){const ye=L==="4"?4:3;if(v===ye&&b===Q){l("browse"),$(null),N(null);return}m(ye),M(Q),$(L),N(ce),l("system")}const V=Ie.useMemo(()=>Array.from({length:12},(L,Q)=>{const ce=Ci(Q);return{fi:Q,pc:ce,included:ae.has(ce),subset:se.has(ce)}}),[ae,se]),Y=`${Gt(b)} · ${v}-note`,ge=te.map(Gt).join(" ");Ie.useEffect(()=>{xm({label:Y,detail:ge})},[Y,ge]),Ie.useEffect(()=>{km({midi:J,library:{count:q.length,onToggle:()=>Le(L=>!L)}})},[J,q.length]),Ie.useEffect(()=>{var L;re&&((L=document.getElementById("pp-library"))==null||L.focus({preventScroll:!1}))},[re]),Ie.useEffect(()=>{Bp({mask:ds(te),root:b,name:Y})},[te,b,Y]);async function ue(){const L=await Pp({mask:ds(te),root:b,name:Y});Au(L.ok?`Sent ${Y} to ${L.detail.replace("→ ","")}`:`${Y} wasn't sent: ${L.detail}`),U()}function ve(){const L={id:`s${Date.now()}-${Math.floor(Math.random()*1e6)}`,name:Y,k:v,rootPc:b,savedAt:new Date().toISOString()};oe(Q=>[L,...Q]),Au(`Saved ${Y} in this browser's library`)}function be(L){c(L.k,L.rootPc),Le(!1)}function $e(L,Q){oe(ce=>ce.map(ye=>ye.id===L.id?{...ye,name:Q}:ye))}function Qe(L){const Q=q.findIndex(ce=>ce.id===L.id);oe(ce=>ce.filter(ye=>ye.id!==L.id)),em({text:`Deleted “${L.name}”`,undo:()=>oe(ce=>{if(ce.some(_e=>_e.id===L.id))return ce;const ye=[...ce];return ye.splice(Math.min(Q<0?0:Q,ye.length),0,L),ye})})}return Z.jsxs("div",{className:"pp-app",children:[Z.jsx("section",{className:"es-card pp-wheel","aria-label":"The picker",children:Z.jsx("div",{children:Z.jsxs("svg",{ref:i,viewBox:"0 0 840 840",role:"group","aria-label":"Pitch-class set wheel",children:[Z.jsx("circle",{cx:Se,cy:me,r:376,fill:"none",stroke:"color-mix(in srgb, var(--es-fg) 25%, transparent)",strokeWidth:"1.5"}),o==="browse"&&Z.jsx(Z.Fragment,{children:xe.map(({k:L,outer:Q,inner:ce})=>Z.jsx("g",{"data-ring":`browse-${L}`,role:"group","aria-label":`${L}-note sets`,children:Array.from({length:12}).map((ye,_e)=>{const Oe=Ci(_e),Ke=-Math.PI/2+_e*Math.PI*2/12,wt=-Math.PI/2+(_e+1)*Math.PI*2/12;return Z.jsx("path",{d:Li(Se,me,ce,Q,Ke+.008,wt-.008),fill:Eo(Oe,.34),stroke:L===7||L===5?"color-mix(in srgb, var(--es-fg) 58%, transparent)":"color-mix(in srgb, var(--es-fg) 24%, transparent)",strokeWidth:L===7||L===5?2.4:1.2,style:{cursor:"pointer",transition:"opacity 0.15s ease"},...z(`browse-${L}`,_e,0,`${L}-note set on ${Gt(Oe)}`,!1,()=>c(L,Oe))},`${L}-${_e}`)})},`browse-${L}`))}),o==="system"&&v>=5&&Z.jsxs(Z.Fragment,{children:[Z.jsx("g",{"data-ring":"outer",role:"group","aria-label":"Root",children:V.map(({fi:L,pc:Q,included:ce,subset:ye})=>{const _e=-Math.PI/2+L*Math.PI*2/12,Oe=-Math.PI/2+(L+1)*Math.PI*2/12,Ke=ln(Se,me,(I.inner+I.outer)/2,Ou(_e,Oe));return Z.jsxs("g",{children:[Z.jsx("path",{d:Li(Se,me,I.inner,I.outer,_e+.008,Oe-.008),fill:Eo(Q,ce?.88:.22),stroke:Q===b?"color-mix(in srgb, var(--es-fg) 92%, transparent)":"color-mix(in srgb, var(--es-fg) 28%, transparent)",strokeWidth:Q===b?3:1.1,style:{cursor:"pointer"},...z("outer",L,gr(b),Q===b?`${Gt(Q)}, the root. Press to go back to browsing`:`${Gt(Q)}${ce?", in the scale":""}${ye?", in the chord":""}`,Q===b,()=>y(Q))}),Z.jsx(Dm,{x:Ke.x,y:Ke.y,active:ye})]},`outer-${L}`)})}),we.map((L,Q)=>{const ce=286-Q*56,ye=ce-38,_e=L.data.length;return Z.jsx("g",{"data-ring":L.key,role:"group","aria-label":No[L.key]||L.key,children:L.data.map((Oe,Ke)=>{const wt=-Math.PI/2+Ke*Math.PI*2/_e,pt=-Math.PI/2+(Ke+1)*Math.PI*2/_e,Be=L.key===P&&Ke===_;return Z.jsx("path",{d:Li(Se,me,ye,ce,wt+.012,pt-.012),fill:Be?L.color:L.color.replace(/0\.82/g,"0.22"),stroke:Be?Am(b):"color-mix(in srgb, var(--es-fg) 45%, transparent)",strokeWidth:Be?2.5:1,style:{cursor:"pointer"},...z(L.key,Ke,L.key===P&&_!==null?_:0,`${Oe.numeral??""} ${Gt(Oe.rootPc)} ${No[L.key]||""}`.replace(/\s+/g," ").trim(),Be,()=>{$(L.key),N(Ke)})},`${L.key}-${Ke}`)})},`ring-${L.key}`)})]}),o==="system"&&v<5&&Z.jsx(Z.Fragment,{children:we.map((L,Q)=>{const ce=Q===0?250:190,ye=ce-52;return Z.jsx("g",{"data-ring":`small-${L.key}`,role:"group","aria-label":`${L.key}-note sets`,children:L.data.map((_e,Oe)=>{const Ke=-Math.PI/2+Oe*Math.PI*2/12,wt=-Math.PI/2+(Oe+1)*Math.PI*2/12,pt=_e.rootPc,Be=L.key==="4"?4:3,qt=v===Be&&pt===b;return Z.jsx("path",{d:Li(Se,me,ye,ce,Ke+.012,wt-.012),fill:Eo(pt,.34),stroke:qt?"color-mix(in srgb, var(--es-fg) 92%, transparent)":"color-mix(in srgb, var(--es-fg) 28%, transparent)",strokeWidth:qt?3:1.1,style:{cursor:"pointer"},...z(`small-${L.key}`,Oe,v===Be?gr(b):0,qt?`${L.key}-note set on ${Gt(pt)}, chosen. Press to go back to browsing`:`${L.key}-note set on ${Gt(pt)}`,qt,()=>A(L.key,pt,Oe))},`${L.key}-${Oe}`)})},`small-${L.key}`)})}),_o.map((L,Q)=>{const ce=-Math.PI/2+Q*Math.PI*2/12,ye=-Math.PI/2+(Q+1)*Math.PI*2/12,_e=ln(Se,me,392,Ou(ce,ye)),Oe=Q===gr(b)&&o==="system";return Z.jsx("text",{x:_e.x,y:_e.y,textAnchor:"middle",dominantBaseline:"middle",fontSize:"16",fontWeight:Oe?700:500,fill:"var(--es-fg)",children:L},`label-${L}`)}),o==="browse"&&xe.map(({k:L,outer:Q,inner:ce})=>{const ye=ln(Se,me,(Q+ce)/2,Math.PI*.08);return Z.jsx("text",{x:ye.x,y:ye.y,fontSize:"12",fill:"var(--es-fg-2)",textAnchor:"start",dominantBaseline:"middle",children:L},`k-${L}`)}),o==="system"&&v>=5&&we.map((L,Q)=>{const ce=286-Q*56,ye=ce-38,_e=ln(Se,me,(ce+ye)/2,Math.PI*.08);return Z.jsx("text",{x:_e.x,y:_e.y,fontSize:"12",fill:"var(--es-fg-2)",textAnchor:"start",dominantBaseline:"middle",children:L.shortLabel},`inner-label-${L.key}`)}),o==="system"&&v<5&&we.map((L,Q)=>{const ce=Q===0?250:190,ye=ce-52,_e=ln(Se,me,(ce+ye)/2,Math.PI*.08);return Z.jsx("text",{x:_e.x,y:_e.y,fontSize:"12",fill:"var(--es-fg-2)",textAnchor:"start",dominantBaseline:"middle",children:L.shortLabel},`small-label-${L.key}`)}),Z.jsx("circle",{cx:Se,cy:me,r:86,fill:"var(--es-bg-raised)",stroke:"color-mix(in srgb, var(--es-fg) 42%, transparent)",strokeWidth:"1.5"}),o==="browse"?Z.jsxs(Z.Fragment,{children:[Z.jsx("text",{x:Se,y:me-8,textAnchor:"middle",fontSize:"28",fontWeight:"700",fill:"var(--es-fg)",children:"12"}),Z.jsx("text",{className:"pp-small",x:Se,y:me+18,textAnchor:"middle",fontSize:"13",fill:"var(--es-fg-muted)",children:"8 7 6 5 4 3"})]}):Z.jsxs(Z.Fragment,{children:[Z.jsx("text",{className:"pp-small",x:Se,y:me-26,textAnchor:"middle",fontSize:"20",fontWeight:"700",fill:"var(--es-fg)",children:v}),Z.jsx("text",{x:Se,y:me,textAnchor:"middle",fontSize:"26",fontWeight:"700",fill:"var(--es-fg)",children:ds(te)}),Z.jsx("text",{className:"pp-small",x:Se,y:me+24,textAnchor:"middle",fontSize:"14",fill:"var(--es-fg-2)",children:(fe==null?void 0:fe.numeral)??"–"}),Z.jsx("text",{className:"pp-small",x:Se,y:me+44,textAnchor:"middle",fontSize:"12",fill:"var(--es-fg-muted)",children:(fe==null?void 0:fe.bitmask)??""})]})]})})}),Z.jsxs("div",{className:"pp-side",children:[Z.jsxs("section",{className:"es-card pp-set","aria-labelledby":"pp-name",children:[Z.jsx("h2",{id:"pp-name",className:"es-num",children:Y}),Z.jsxs("dl",{children:[Z.jsx("dt",{children:"Notes"}),Z.jsx("dd",{className:"es-num",children:ge}),Z.jsx("dt",{children:"Set number"}),Z.jsx("dd",{className:"es-num",children:ds(te)}),(fe==null?void 0:fe.bitmask)!=null&&Z.jsxs(Z.Fragment,{children:[Z.jsx("dt",{children:"Chosen in it"}),Z.jsxs("dd",{className:"es-num",children:[`${fe.numeral??""} ${Gt(fe.rootPc)} ${No[Te.key]??""}`.trim(),": ",Ce.map(Gt).join(" ")," · ",fe.bitmask]})]})]}),Z.jsxs("div",{className:"pp-pick",children:[Z.jsx(_m,{label:"Notes in the set",min:3,max:8,step:1,value:v,format:L=>String(Math.round(L)),onChange:L=>{L!==v&&c(L,b)}}),Z.jsxs("label",{className:"es-field",children:["Root",Z.jsx("select",{className:"es-control es-num",value:b,onChange:L=>c(v,Number(L.target.value)),children:_o.map((L,Q)=>Z.jsx("option",{value:Ci(Q),children:L},L))})]})]}),Z.jsxs("div",{className:"es-row",children:[o==="system"&&Z.jsx("button",{type:"button",className:"es-btn",onClick:()=>{l("browse"),$(null),N(null)},children:"Back to every set"}),Z.jsx("button",{type:"button",className:"es-btn",onClick:ve,children:"Save this set"}),Z.jsx("button",{type:"button",className:"es-btn",onClick:ue,"aria-describedby":"pp-send",children:"Send over MIDI"})]}),Z.jsxs("p",{className:"es-note",id:"pp-send",children:[o==="browse"?"Each ring holds the sets of one size, 8 notes outside to 3 inside, around the circle of fifths. Press a wedge to open its set. ":"Press a wedge on an inner ring to see that chord's notes, or the root's own wedge to go back. ","What you choose here reaches PitchFold and the Workspace open in this browser. Send over MIDI reaches plugins too, on a MIDI port both can see."]})]}),re&&Z.jsx(Pm,{items:q,onOpen:be,onRename:$e,onDelete:Qe})]})]})}Qu();bm();lp.createRoot(document.getElementById("root")).render(Z.jsx(Bu.StrictMode,{children:Z.jsx(Fm,{})}));
