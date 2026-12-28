/*! Bundles WEBMIDI.js (c) Jean-Philippe Cote, Apache-2.0, https://webmidijs.org - see @enkerli/webmidi/THIRD_PARTY_LICENSES.md */
(()=>{var Lm=Object.create;var ha=Object.defineProperty;var Pm=Object.getOwnPropertyDescriptor;var zm=Object.getOwnPropertyNames;var Dm=Object.getPrototypeOf,Om=Object.prototype.hasOwnProperty;var od=(t,e)=>()=>(t&&(e=t(t=0)),e);var an=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports),jm=(t,e)=>{for(var n in e)ha(t,n,{get:e[n],enumerable:!0})},Um=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of zm(e))!Om.call(t,s)&&s!==n&&ha(t,s,{get:()=>e[s],enumerable:!(r=Pm(e,s))||r.enumerable});return t};var ld=(t,e,n)=>(n=t!=null?Lm(Dm(t)):{},Um(e||!t||!t.__esModule?ha(n,"default",{value:t,enumerable:!0}):n,t));var xd=an($=>{"use strict";E();var mr=Symbol.for("react.element"),Fm=Symbol.for("react.portal"),Bm=Symbol.for("react.fragment"),$m=Symbol.for("react.strict_mode"),Vm=Symbol.for("react.profiler"),Hm=Symbol.for("react.provider"),Gm=Symbol.for("react.context"),Wm=Symbol.for("react.forward_ref"),qm=Symbol.for("react.suspense"),Km=Symbol.for("react.memo"),Ym=Symbol.for("react.lazy"),dd=Symbol.iterator;function Qm(t){return t===null||typeof t!="object"?null:(t=dd&&t[dd]||t["@@iterator"],typeof t=="function"?t:null)}var pd={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},fd=Object.assign,md={};function Tn(t,e,n){this.props=t,this.context=e,this.refs=md,this.updater=n||pd}Tn.prototype.isReactComponent={};Tn.prototype.setState=function(t,e){if(typeof t!="object"&&typeof t!="function"&&t!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,t,e,"setState")};Tn.prototype.forceUpdate=function(t){this.updater.enqueueForceUpdate(this,t,"forceUpdate")};function hd(){}hd.prototype=Tn.prototype;function ba(t,e,n){this.props=t,this.context=e,this.refs=md,this.updater=n||pd}var va=ba.prototype=new hd;va.constructor=ba;fd(va,Tn.prototype);va.isPureReactComponent=!0;var cd=Array.isArray,gd=Object.prototype.hasOwnProperty,ya={current:null},bd={key:!0,ref:!0,__self:!0,__source:!0};function vd(t,e,n){var r,s={},i=null,a=null;if(e!=null)for(r in e.ref!==void 0&&(a=e.ref),e.key!==void 0&&(i=""+e.key),e)gd.call(e,r)&&!bd.hasOwnProperty(r)&&(s[r]=e[r]);var o=arguments.length-2;if(o===1)s.children=n;else if(1<o){for(var l=Array(o),d=0;d<o;d++)l[d]=arguments[d+2];s.children=l}if(t&&t.defaultProps)for(r in o=t.defaultProps,o)s[r]===void 0&&(s[r]=o[r]);return{$$typeof:mr,type:t,key:i,ref:a,props:s,_owner:ya.current}}function Xm(t,e){return{$$typeof:mr,type:t.type,key:e,ref:t.ref,props:t.props,_owner:t._owner}}function xa(t){return typeof t=="object"&&t!==null&&t.$$typeof===mr}function Jm(t){var e={"=":"=0",":":"=2"};return"$"+t.replace(/[=:]/g,function(n){return e[n]})}var ud=/\/+/g;function ga(t,e){return typeof t=="object"&&t!==null&&t.key!=null?Jm(""+t.key):e.toString(36)}function ws(t,e,n,r,s){var i=typeof t;(i==="undefined"||i==="boolean")&&(t=null);var a=!1;if(t===null)a=!0;else switch(i){case"string":case"number":a=!0;break;case"object":switch(t.$$typeof){case mr:case Fm:a=!0}}if(a)return a=t,s=s(a),t=r===""?"."+ga(a,0):r,cd(s)?(n="",t!=null&&(n=t.replace(ud,"$&/")+"/"),ws(s,e,n,"",function(d){return d})):s!=null&&(xa(s)&&(s=Xm(s,n+(!s.key||a&&a.key===s.key?"":(""+s.key).replace(ud,"$&/")+"/")+t)),e.push(s)),1;if(a=0,r=r===""?".":r+":",cd(t))for(var o=0;o<t.length;o++){i=t[o];var l=r+ga(i,o);a+=ws(i,e,n,l,s)}else if(l=Qm(t),typeof l=="function")for(t=l.call(t),o=0;!(i=t.next()).done;)i=i.value,l=r+ga(i,o++),a+=ws(i,e,n,l,s);else if(i==="object")throw e=String(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.");return a}function xs(t,e,n){if(t==null)return t;var r=[],s=0;return ws(t,r,"","",function(i){return e.call(n,i,s++)}),r}function Zm(t){if(t._status===-1){var e=t._result;e=e(),e.then(function(n){(t._status===0||t._status===-1)&&(t._status=1,t._result=n)},function(n){(t._status===0||t._status===-1)&&(t._status=2,t._result=n)}),t._status===-1&&(t._status=0,t._result=e)}if(t._status===1)return t._result.default;throw t._result}var Te={current:null},ks={transition:null},eh={ReactCurrentDispatcher:Te,ReactCurrentBatchConfig:ks,ReactCurrentOwner:ya};function yd(){throw Error("act(...) is not supported in production builds of React.")}$.Children={map:xs,forEach:function(t,e,n){xs(t,function(){e.apply(this,arguments)},n)},count:function(t){var e=0;return xs(t,function(){e++}),e},toArray:function(t){return xs(t,function(e){return e})||[]},only:function(t){if(!xa(t))throw Error("React.Children.only expected to receive a single React element child.");return t}};$.Component=Tn;$.Fragment=Bm;$.Profiler=Vm;$.PureComponent=ba;$.StrictMode=$m;$.Suspense=qm;$.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=eh;$.act=yd;$.cloneElement=function(t,e,n){if(t==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+t+".");var r=fd({},t.props),s=t.key,i=t.ref,a=t._owner;if(e!=null){if(e.ref!==void 0&&(i=e.ref,a=ya.current),e.key!==void 0&&(s=""+e.key),t.type&&t.type.defaultProps)var o=t.type.defaultProps;for(l in e)gd.call(e,l)&&!bd.hasOwnProperty(l)&&(r[l]=e[l]===void 0&&o!==void 0?o[l]:e[l])}var l=arguments.length-2;if(l===1)r.children=n;else if(1<l){o=Array(l);for(var d=0;d<l;d++)o[d]=arguments[d+2];r.children=o}return{$$typeof:mr,type:t.type,key:s,ref:i,props:r,_owner:a}};$.createContext=function(t){return t={$$typeof:Gm,_currentValue:t,_currentValue2:t,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},t.Provider={$$typeof:Hm,_context:t},t.Consumer=t};$.createElement=vd;$.createFactory=function(t){var e=vd.bind(null,t);return e.type=t,e};$.createRef=function(){return{current:null}};$.forwardRef=function(t){return{$$typeof:Wm,render:t}};$.isValidElement=xa;$.lazy=function(t){return{$$typeof:Ym,_payload:{_status:-1,_result:t},_init:Zm}};$.memo=function(t,e){return{$$typeof:Km,type:t,compare:e===void 0?null:e}};$.startTransition=function(t){var e=ks.transition;ks.transition={};try{t()}finally{ks.transition=e}};$.unstable_act=yd;$.useCallback=function(t,e){return Te.current.useCallback(t,e)};$.useContext=function(t){return Te.current.useContext(t)};$.useDebugValue=function(){};$.useDeferredValue=function(t){return Te.current.useDeferredValue(t)};$.useEffect=function(t,e){return Te.current.useEffect(t,e)};$.useId=function(){return Te.current.useId()};$.useImperativeHandle=function(t,e,n){return Te.current.useImperativeHandle(t,e,n)};$.useInsertionEffect=function(t,e){return Te.current.useInsertionEffect(t,e)};$.useLayoutEffect=function(t,e){return Te.current.useLayoutEffect(t,e)};$.useMemo=function(t,e){return Te.current.useMemo(t,e)};$.useReducer=function(t,e,n){return Te.current.useReducer(t,e,n)};$.useRef=function(t){return Te.current.useRef(t)};$.useState=function(t){return Te.current.useState(t)};$.useSyncExternalStore=function(t,e,n){return Te.current.useSyncExternalStore(t,e,n)};$.useTransition=function(){return Te.current.useTransition()};$.version="18.3.1"});var wa=an((G1,wd)=>{"use strict";E();wd.exports=xd()});var _d=an(te=>{"use strict";E();function Na(t,e){var n=t.length;t.push(e);e:for(;0<n;){var r=n-1>>>1,s=t[r];if(0<Es(s,e))t[r]=e,t[n]=s,n=r;else break e}}function nt(t){return t.length===0?null:t[0]}function Ns(t){if(t.length===0)return null;var e=t[0],n=t.pop();if(n!==e){t[0]=n;e:for(var r=0,s=t.length,i=s>>>1;r<i;){var a=2*(r+1)-1,o=t[a],l=a+1,d=t[l];if(0>Es(o,n))l<s&&0>Es(d,o)?(t[r]=d,t[l]=n,r=l):(t[r]=o,t[a]=n,r=a);else if(l<s&&0>Es(d,n))t[r]=d,t[l]=n,r=l;else break e}}return e}function Es(t,e){var n=t.sortIndex-e.sortIndex;return n!==0?n:t.id-e.id}typeof performance=="object"&&typeof performance.now=="function"?(kd=performance,te.unstable_now=function(){return kd.now()}):(ka=Date,Ed=ka.now(),te.unstable_now=function(){return ka.now()-Ed});var kd,ka,Ed,pt=[],zt=[],th=1,Ke=null,Ne=3,Ms=!1,on=!1,gr=!1,Md=typeof setTimeout=="function"?setTimeout:null,Cd=typeof clearTimeout=="function"?clearTimeout:null,Sd=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Ma(t){for(var e=nt(zt);e!==null;){if(e.callback===null)Ns(zt);else if(e.startTime<=t)Ns(zt),e.sortIndex=e.expirationTime,Na(pt,e);else break;e=nt(zt)}}function Ca(t){if(gr=!1,Ma(t),!on)if(nt(pt)!==null)on=!0,Ia(Aa);else{var e=nt(zt);e!==null&&Ta(Ca,e.startTime-t)}}function Aa(t,e){on=!1,gr&&(gr=!1,Cd(br),br=-1),Ms=!0;var n=Ne;try{for(Ma(e),Ke=nt(pt);Ke!==null&&(!(Ke.expirationTime>e)||t&&!Td());){var r=Ke.callback;if(typeof r=="function"){Ke.callback=null,Ne=Ke.priorityLevel;var s=r(Ke.expirationTime<=e);e=te.unstable_now(),typeof s=="function"?Ke.callback=s:Ke===nt(pt)&&Ns(pt),Ma(e)}else Ns(pt);Ke=nt(pt)}if(Ke!==null)var i=!0;else{var a=nt(zt);a!==null&&Ta(Ca,a.startTime-e),i=!1}return i}finally{Ke=null,Ne=n,Ms=!1}}var Cs=!1,Ss=null,br=-1,Ad=5,Id=-1;function Td(){return!(te.unstable_now()-Id<Ad)}function Ea(){if(Ss!==null){var t=te.unstable_now();Id=t;var e=!0;try{e=Ss(!0,t)}finally{e?hr():(Cs=!1,Ss=null)}}else Cs=!1}var hr;typeof Sd=="function"?hr=function(){Sd(Ea)}:typeof MessageChannel<"u"?(Sa=new MessageChannel,Nd=Sa.port2,Sa.port1.onmessage=Ea,hr=function(){Nd.postMessage(null)}):hr=function(){Md(Ea,0)};var Sa,Nd;function Ia(t){Ss=t,Cs||(Cs=!0,hr())}function Ta(t,e){br=Md(function(){t(te.unstable_now())},e)}te.unstable_IdlePriority=5;te.unstable_ImmediatePriority=1;te.unstable_LowPriority=4;te.unstable_NormalPriority=3;te.unstable_Profiling=null;te.unstable_UserBlockingPriority=2;te.unstable_cancelCallback=function(t){t.callback=null};te.unstable_continueExecution=function(){on||Ms||(on=!0,Ia(Aa))};te.unstable_forceFrameRate=function(t){0>t||125<t?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Ad=0<t?Math.floor(1e3/t):5};te.unstable_getCurrentPriorityLevel=function(){return Ne};te.unstable_getFirstCallbackNode=function(){return nt(pt)};te.unstable_next=function(t){switch(Ne){case 1:case 2:case 3:var e=3;break;default:e=Ne}var n=Ne;Ne=e;try{return t()}finally{Ne=n}};te.unstable_pauseExecution=function(){};te.unstable_requestPaint=function(){};te.unstable_runWithPriority=function(t,e){switch(t){case 1:case 2:case 3:case 4:case 5:break;default:t=3}var n=Ne;Ne=t;try{return e()}finally{Ne=n}};te.unstable_scheduleCallback=function(t,e,n){var r=te.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?r+n:r):n=r,t){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=n+s,t={id:th++,callback:e,priorityLevel:t,startTime:n,expirationTime:s,sortIndex:-1},n>r?(t.sortIndex=n,Na(zt,t),nt(pt)===null&&t===nt(zt)&&(gr?(Cd(br),br=-1):gr=!0,Ta(Ca,n-r))):(t.sortIndex=s,Na(pt,t),on||Ms||(on=!0,Ia(Aa))),t};te.unstable_shouldYield=Td;te.unstable_wrapCallback=function(t){var e=Ne;return function(){var n=Ne;Ne=e;try{return t.apply(this,arguments)}finally{Ne=n}}}});var Ld=an((Y1,Rd)=>{"use strict";E();Rd.exports=_d()});var Op=an(He=>{"use strict";E();var nh=wa(),$e=Ld();function _(t){for(var e="https://reactjs.org/docs/error-decoder.html?invariant="+t,n=1;n<arguments.length;n++)e+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+t+"; visit "+e+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var Fc=new Set,Ur={};function xn(t,e){Xn(t,e),Xn(t+"Capture",e)}function Xn(t,e){for(Ur[t]=e,t=0;t<e.length;t++)Fc.add(e[t])}var Mt=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Za=Object.prototype.hasOwnProperty,rh=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Pd={},zd={};function sh(t){return Za.call(zd,t)?!0:Za.call(Pd,t)?!1:rh.test(t)?zd[t]=!0:(Pd[t]=!0,!1)}function ih(t,e,n,r){if(n!==null&&n.type===0)return!1;switch(typeof e){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(t=t.toLowerCase().slice(0,5),t!=="data-"&&t!=="aria-");default:return!1}}function ah(t,e,n,r){if(e===null||typeof e>"u"||ih(t,e,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!e;case 4:return e===!1;case 5:return isNaN(e);case 6:return isNaN(e)||1>e}return!1}function Le(t,e,n,r,s,i,a){this.acceptsBooleans=e===2||e===3||e===4,this.attributeName=r,this.attributeNamespace=s,this.mustUseProperty=n,this.propertyName=t,this.type=e,this.sanitizeURL=i,this.removeEmptyString=a}var Ee={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(t){Ee[t]=new Le(t,0,!1,t,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(t){var e=t[0];Ee[e]=new Le(e,1,!1,t[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(t){Ee[t]=new Le(t,2,!1,t.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(t){Ee[t]=new Le(t,2,!1,t,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(t){Ee[t]=new Le(t,3,!1,t.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(t){Ee[t]=new Le(t,3,!0,t,null,!1,!1)});["capture","download"].forEach(function(t){Ee[t]=new Le(t,4,!1,t,null,!1,!1)});["cols","rows","size","span"].forEach(function(t){Ee[t]=new Le(t,6,!1,t,null,!1,!1)});["rowSpan","start"].forEach(function(t){Ee[t]=new Le(t,5,!1,t.toLowerCase(),null,!1,!1)});var Wo=/[\-:]([a-z])/g;function qo(t){return t[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(t){var e=t.replace(Wo,qo);Ee[e]=new Le(e,1,!1,t,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(t){var e=t.replace(Wo,qo);Ee[e]=new Le(e,1,!1,t,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(t){var e=t.replace(Wo,qo);Ee[e]=new Le(e,1,!1,t,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(t){Ee[t]=new Le(t,1,!1,t.toLowerCase(),null,!1,!1)});Ee.xlinkHref=new Le("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(t){Ee[t]=new Le(t,1,!1,t.toLowerCase(),null,!0,!0)});function Ko(t,e,n,r){var s=Ee.hasOwnProperty(e)?Ee[e]:null;(s!==null?s.type!==0:r||!(2<e.length)||e[0]!=="o"&&e[0]!=="O"||e[1]!=="n"&&e[1]!=="N")&&(ah(e,n,s,r)&&(n=null),r||s===null?sh(e)&&(n===null?t.removeAttribute(e):t.setAttribute(e,""+n)):s.mustUseProperty?t[s.propertyName]=n===null?s.type===3?!1:"":n:(e=s.attributeName,r=s.attributeNamespace,n===null?t.removeAttribute(e):(s=s.type,n=s===3||s===4&&n===!0?"":""+n,r?t.setAttributeNS(r,e,n):t.setAttribute(e,n))))}var Tt=nh.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,As=Symbol.for("react.element"),Ln=Symbol.for("react.portal"),Pn=Symbol.for("react.fragment"),Yo=Symbol.for("react.strict_mode"),eo=Symbol.for("react.profiler"),Bc=Symbol.for("react.provider"),$c=Symbol.for("react.context"),Qo=Symbol.for("react.forward_ref"),to=Symbol.for("react.suspense"),no=Symbol.for("react.suspense_list"),Xo=Symbol.for("react.memo"),Ot=Symbol.for("react.lazy");Symbol.for("react.scope");Symbol.for("react.debug_trace_mode");var Vc=Symbol.for("react.offscreen");Symbol.for("react.legacy_hidden");Symbol.for("react.cache");Symbol.for("react.tracing_marker");var Dd=Symbol.iterator;function vr(t){return t===null||typeof t!="object"?null:(t=Dd&&t[Dd]||t["@@iterator"],typeof t=="function"?t:null)}var de=Object.assign,_a;function Mr(t){if(_a===void 0)try{throw Error()}catch(n){var e=n.stack.trim().match(/\n( *(at )?)/);_a=e&&e[1]||""}return`
`+_a+t}var Ra=!1;function La(t,e){if(!t||Ra)return"";Ra=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(e)if(e=function(){throw Error()},Object.defineProperty(e.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(e,[])}catch(d){var r=d}Reflect.construct(t,[],e)}else{try{e.call()}catch(d){r=d}t.call(e.prototype)}else{try{throw Error()}catch(d){r=d}t()}}catch(d){if(d&&r&&typeof d.stack=="string"){for(var s=d.stack.split(`
`),i=r.stack.split(`
`),a=s.length-1,o=i.length-1;1<=a&&0<=o&&s[a]!==i[o];)o--;for(;1<=a&&0<=o;a--,o--)if(s[a]!==i[o]){if(a!==1||o!==1)do if(a--,o--,0>o||s[a]!==i[o]){var l=`
`+s[a].replace(" at new "," at ");return t.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",t.displayName)),l}while(1<=a&&0<=o);break}}}finally{Ra=!1,Error.prepareStackTrace=n}return(t=t?t.displayName||t.name:"")?Mr(t):""}function oh(t){switch(t.tag){case 5:return Mr(t.type);case 16:return Mr("Lazy");case 13:return Mr("Suspense");case 19:return Mr("SuspenseList");case 0:case 2:case 15:return t=La(t.type,!1),t;case 11:return t=La(t.type.render,!1),t;case 1:return t=La(t.type,!0),t;default:return""}}function ro(t){if(t==null)return null;if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case Pn:return"Fragment";case Ln:return"Portal";case eo:return"Profiler";case Yo:return"StrictMode";case to:return"Suspense";case no:return"SuspenseList"}if(typeof t=="object")switch(t.$$typeof){case $c:return(t.displayName||"Context")+".Consumer";case Bc:return(t._context.displayName||"Context")+".Provider";case Qo:var e=t.render;return t=t.displayName,t||(t=e.displayName||e.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case Xo:return e=t.displayName||null,e!==null?e:ro(t.type)||"Memo";case Ot:e=t._payload,t=t._init;try{return ro(t(e))}catch{}}return null}function lh(t){var e=t.type;switch(t.tag){case 24:return"Cache";case 9:return(e.displayName||"Context")+".Consumer";case 10:return(e._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return t=e.render,t=t.displayName||t.name||"",e.displayName||(t!==""?"ForwardRef("+t+")":"ForwardRef");case 7:return"Fragment";case 5:return e;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ro(e);case 8:return e===Yo?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e}return null}function Xt(t){switch(typeof t){case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Hc(t){var e=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(e==="checkbox"||e==="radio")}function dh(t){var e=Hc(t)?"checked":"value",n=Object.getOwnPropertyDescriptor(t.constructor.prototype,e),r=""+t[e];if(!t.hasOwnProperty(e)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var s=n.get,i=n.set;return Object.defineProperty(t,e,{configurable:!0,get:function(){return s.call(this)},set:function(a){r=""+a,i.call(this,a)}}),Object.defineProperty(t,e,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(a){r=""+a},stopTracking:function(){t._valueTracker=null,delete t[e]}}}}function Is(t){t._valueTracker||(t._valueTracker=dh(t))}function Gc(t){if(!t)return!1;var e=t._valueTracker;if(!e)return!0;var n=e.getValue(),r="";return t&&(r=Hc(t)?t.checked?"true":"false":t.value),t=r,t!==n?(e.setValue(t),!0):!1}function ri(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function so(t,e){var n=e.checked;return de({},e,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??t._wrapperState.initialChecked})}function Od(t,e){var n=e.defaultValue==null?"":e.defaultValue,r=e.checked!=null?e.checked:e.defaultChecked;n=Xt(e.value!=null?e.value:n),t._wrapperState={initialChecked:r,initialValue:n,controlled:e.type==="checkbox"||e.type==="radio"?e.checked!=null:e.value!=null}}function Wc(t,e){e=e.checked,e!=null&&Ko(t,"checked",e,!1)}function io(t,e){Wc(t,e);var n=Xt(e.value),r=e.type;if(n!=null)r==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+n):t.value!==""+n&&(t.value=""+n);else if(r==="submit"||r==="reset"){t.removeAttribute("value");return}e.hasOwnProperty("value")?ao(t,e.type,n):e.hasOwnProperty("defaultValue")&&ao(t,e.type,Xt(e.defaultValue)),e.checked==null&&e.defaultChecked!=null&&(t.defaultChecked=!!e.defaultChecked)}function jd(t,e,n){if(e.hasOwnProperty("value")||e.hasOwnProperty("defaultValue")){var r=e.type;if(!(r!=="submit"&&r!=="reset"||e.value!==void 0&&e.value!==null))return;e=""+t._wrapperState.initialValue,n||e===t.value||(t.value=e),t.defaultValue=e}n=t.name,n!==""&&(t.name=""),t.defaultChecked=!!t._wrapperState.initialChecked,n!==""&&(t.name=n)}function ao(t,e,n){(e!=="number"||ri(t.ownerDocument)!==t)&&(n==null?t.defaultValue=""+t._wrapperState.initialValue:t.defaultValue!==""+n&&(t.defaultValue=""+n))}var Cr=Array.isArray;function Gn(t,e,n,r){if(t=t.options,e){e={};for(var s=0;s<n.length;s++)e["$"+n[s]]=!0;for(n=0;n<t.length;n++)s=e.hasOwnProperty("$"+t[n].value),t[n].selected!==s&&(t[n].selected=s),s&&r&&(t[n].defaultSelected=!0)}else{for(n=""+Xt(n),e=null,s=0;s<t.length;s++){if(t[s].value===n){t[s].selected=!0,r&&(t[s].defaultSelected=!0);return}e!==null||t[s].disabled||(e=t[s])}e!==null&&(e.selected=!0)}}function oo(t,e){if(e.dangerouslySetInnerHTML!=null)throw Error(_(91));return de({},e,{value:void 0,defaultValue:void 0,children:""+t._wrapperState.initialValue})}function Ud(t,e){var n=e.value;if(n==null){if(n=e.children,e=e.defaultValue,n!=null){if(e!=null)throw Error(_(92));if(Cr(n)){if(1<n.length)throw Error(_(93));n=n[0]}e=n}e==null&&(e=""),n=e}t._wrapperState={initialValue:Xt(n)}}function qc(t,e){var n=Xt(e.value),r=Xt(e.defaultValue);n!=null&&(n=""+n,n!==t.value&&(t.value=n),e.defaultValue==null&&t.defaultValue!==n&&(t.defaultValue=n)),r!=null&&(t.defaultValue=""+r)}function Fd(t){var e=t.textContent;e===t._wrapperState.initialValue&&e!==""&&e!==null&&(t.value=e)}function Kc(t){switch(t){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function lo(t,e){return t==null||t==="http://www.w3.org/1999/xhtml"?Kc(e):t==="http://www.w3.org/2000/svg"&&e==="foreignObject"?"http://www.w3.org/1999/xhtml":t}var Ts,Yc=(function(t){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(e,n,r,s){MSApp.execUnsafeLocalFunction(function(){return t(e,n,r,s)})}:t})(function(t,e){if(t.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in t)t.innerHTML=e;else{for(Ts=Ts||document.createElement("div"),Ts.innerHTML="<svg>"+e.valueOf().toString()+"</svg>",e=Ts.firstChild;t.firstChild;)t.removeChild(t.firstChild);for(;e.firstChild;)t.appendChild(e.firstChild)}});function Fr(t,e){if(e){var n=t.firstChild;if(n&&n===t.lastChild&&n.nodeType===3){n.nodeValue=e;return}}t.textContent=e}var Tr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},ch=["Webkit","ms","Moz","O"];Object.keys(Tr).forEach(function(t){ch.forEach(function(e){e=e+t.charAt(0).toUpperCase()+t.substring(1),Tr[e]=Tr[t]})});function Qc(t,e,n){return e==null||typeof e=="boolean"||e===""?"":n||typeof e!="number"||e===0||Tr.hasOwnProperty(t)&&Tr[t]?(""+e).trim():e+"px"}function Xc(t,e){t=t.style;for(var n in e)if(e.hasOwnProperty(n)){var r=n.indexOf("--")===0,s=Qc(n,e[n],r);n==="float"&&(n="cssFloat"),r?t.setProperty(n,s):t[n]=s}}var uh=de({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function co(t,e){if(e){if(uh[t]&&(e.children!=null||e.dangerouslySetInnerHTML!=null))throw Error(_(137,t));if(e.dangerouslySetInnerHTML!=null){if(e.children!=null)throw Error(_(60));if(typeof e.dangerouslySetInnerHTML!="object"||!("__html"in e.dangerouslySetInnerHTML))throw Error(_(61))}if(e.style!=null&&typeof e.style!="object")throw Error(_(62))}}function uo(t,e){if(t.indexOf("-")===-1)return typeof e.is=="string";switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var po=null;function Jo(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var fo=null,Wn=null,qn=null;function Bd(t){if(t=ss(t)){if(typeof fo!="function")throw Error(_(280));var e=t.stateNode;e&&(e=_i(e),fo(t.stateNode,t.type,e))}}function Jc(t){Wn?qn?qn.push(t):qn=[t]:Wn=t}function Zc(){if(Wn){var t=Wn,e=qn;if(qn=Wn=null,Bd(t),e)for(t=0;t<e.length;t++)Bd(e[t])}}function eu(t,e){return t(e)}function tu(){}var Pa=!1;function nu(t,e,n){if(Pa)return t(e,n);Pa=!0;try{return eu(t,e,n)}finally{Pa=!1,(Wn!==null||qn!==null)&&(tu(),Zc())}}function Br(t,e){var n=t.stateNode;if(n===null)return null;var r=_i(n);if(r===null)return null;n=r[e];e:switch(e){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(t=t.type,r=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!r;break e;default:t=!1}if(t)return null;if(n&&typeof n!="function")throw Error(_(231,e,typeof n));return n}var mo=!1;if(Mt)try{_n={},Object.defineProperty(_n,"passive",{get:function(){mo=!0}}),window.addEventListener("test",_n,_n),window.removeEventListener("test",_n,_n)}catch{mo=!1}var _n;function ph(t,e,n,r,s,i,a,o,l){var d=Array.prototype.slice.call(arguments,3);try{e.apply(n,d)}catch(m){this.onError(m)}}var _r=!1,si=null,ii=!1,ho=null,fh={onError:function(t){_r=!0,si=t}};function mh(t,e,n,r,s,i,a,o,l){_r=!1,si=null,ph.apply(fh,arguments)}function hh(t,e,n,r,s,i,a,o,l){if(mh.apply(this,arguments),_r){if(_r){var d=si;_r=!1,si=null}else throw Error(_(198));ii||(ii=!0,ho=d)}}function wn(t){var e=t,n=t;if(t.alternate)for(;e.return;)e=e.return;else{t=e;do e=t,(e.flags&4098)!==0&&(n=e.return),t=e.return;while(t)}return e.tag===3?n:null}function ru(t){if(t.tag===13){var e=t.memoizedState;if(e===null&&(t=t.alternate,t!==null&&(e=t.memoizedState)),e!==null)return e.dehydrated}return null}function $d(t){if(wn(t)!==t)throw Error(_(188))}function gh(t){var e=t.alternate;if(!e){if(e=wn(t),e===null)throw Error(_(188));return e!==t?null:t}for(var n=t,r=e;;){var s=n.return;if(s===null)break;var i=s.alternate;if(i===null){if(r=s.return,r!==null){n=r;continue}break}if(s.child===i.child){for(i=s.child;i;){if(i===n)return $d(s),t;if(i===r)return $d(s),e;i=i.sibling}throw Error(_(188))}if(n.return!==r.return)n=s,r=i;else{for(var a=!1,o=s.child;o;){if(o===n){a=!0,n=s,r=i;break}if(o===r){a=!0,r=s,n=i;break}o=o.sibling}if(!a){for(o=i.child;o;){if(o===n){a=!0,n=i,r=s;break}if(o===r){a=!0,r=i,n=s;break}o=o.sibling}if(!a)throw Error(_(189))}}if(n.alternate!==r)throw Error(_(190))}if(n.tag!==3)throw Error(_(188));return n.stateNode.current===n?t:e}function su(t){return t=gh(t),t!==null?iu(t):null}function iu(t){if(t.tag===5||t.tag===6)return t;for(t=t.child;t!==null;){var e=iu(t);if(e!==null)return e;t=t.sibling}return null}var au=$e.unstable_scheduleCallback,Vd=$e.unstable_cancelCallback,bh=$e.unstable_shouldYield,vh=$e.unstable_requestPaint,fe=$e.unstable_now,yh=$e.unstable_getCurrentPriorityLevel,Zo=$e.unstable_ImmediatePriority,ou=$e.unstable_UserBlockingPriority,ai=$e.unstable_NormalPriority,xh=$e.unstable_LowPriority,lu=$e.unstable_IdlePriority,Ci=null,gt=null;function wh(t){if(gt&&typeof gt.onCommitFiberRoot=="function")try{gt.onCommitFiberRoot(Ci,t,void 0,(t.current.flags&128)===128)}catch{}}var ot=Math.clz32?Math.clz32:Sh,kh=Math.log,Eh=Math.LN2;function Sh(t){return t>>>=0,t===0?32:31-(kh(t)/Eh|0)|0}var _s=64,Rs=4194304;function Ar(t){switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return t&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return t}}function oi(t,e){var n=t.pendingLanes;if(n===0)return 0;var r=0,s=t.suspendedLanes,i=t.pingedLanes,a=n&268435455;if(a!==0){var o=a&~s;o!==0?r=Ar(o):(i&=a,i!==0&&(r=Ar(i)))}else a=n&~s,a!==0?r=Ar(a):i!==0&&(r=Ar(i));if(r===0)return 0;if(e!==0&&e!==r&&(e&s)===0&&(s=r&-r,i=e&-e,s>=i||s===16&&(i&4194240)!==0))return e;if((r&4)!==0&&(r|=n&16),e=t.entangledLanes,e!==0)for(t=t.entanglements,e&=r;0<e;)n=31-ot(e),s=1<<n,r|=t[n],e&=~s;return r}function Nh(t,e){switch(t){case 1:case 2:case 4:return e+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Mh(t,e){for(var n=t.suspendedLanes,r=t.pingedLanes,s=t.expirationTimes,i=t.pendingLanes;0<i;){var a=31-ot(i),o=1<<a,l=s[a];l===-1?((o&n)===0||(o&r)!==0)&&(s[a]=Nh(o,e)):l<=e&&(t.expiredLanes|=o),i&=~o}}function go(t){return t=t.pendingLanes&-1073741825,t!==0?t:t&1073741824?1073741824:0}function du(){var t=_s;return _s<<=1,(_s&4194240)===0&&(_s=64),t}function za(t){for(var e=[],n=0;31>n;n++)e.push(t);return e}function ns(t,e,n){t.pendingLanes|=e,e!==536870912&&(t.suspendedLanes=0,t.pingedLanes=0),t=t.eventTimes,e=31-ot(e),t[e]=n}function Ch(t,e){var n=t.pendingLanes&~e;t.pendingLanes=e,t.suspendedLanes=0,t.pingedLanes=0,t.expiredLanes&=e,t.mutableReadLanes&=e,t.entangledLanes&=e,e=t.entanglements;var r=t.eventTimes;for(t=t.expirationTimes;0<n;){var s=31-ot(n),i=1<<s;e[s]=0,r[s]=-1,t[s]=-1,n&=~i}}function el(t,e){var n=t.entangledLanes|=e;for(t=t.entanglements;n;){var r=31-ot(n),s=1<<r;s&e|t[r]&e&&(t[r]|=e),n&=~s}}var ee=0;function cu(t){return t&=-t,1<t?4<t?(t&268435455)!==0?16:536870912:4:1}var uu,tl,pu,fu,mu,bo=!1,Ls=[],Vt=null,Ht=null,Gt=null,$r=new Map,Vr=new Map,Ut=[],Ah="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Hd(t,e){switch(t){case"focusin":case"focusout":Vt=null;break;case"dragenter":case"dragleave":Ht=null;break;case"mouseover":case"mouseout":Gt=null;break;case"pointerover":case"pointerout":$r.delete(e.pointerId);break;case"gotpointercapture":case"lostpointercapture":Vr.delete(e.pointerId)}}function yr(t,e,n,r,s,i){return t===null||t.nativeEvent!==i?(t={blockedOn:e,domEventName:n,eventSystemFlags:r,nativeEvent:i,targetContainers:[s]},e!==null&&(e=ss(e),e!==null&&tl(e)),t):(t.eventSystemFlags|=r,e=t.targetContainers,s!==null&&e.indexOf(s)===-1&&e.push(s),t)}function Ih(t,e,n,r,s){switch(e){case"focusin":return Vt=yr(Vt,t,e,n,r,s),!0;case"dragenter":return Ht=yr(Ht,t,e,n,r,s),!0;case"mouseover":return Gt=yr(Gt,t,e,n,r,s),!0;case"pointerover":var i=s.pointerId;return $r.set(i,yr($r.get(i)||null,t,e,n,r,s)),!0;case"gotpointercapture":return i=s.pointerId,Vr.set(i,yr(Vr.get(i)||null,t,e,n,r,s)),!0}return!1}function hu(t){var e=cn(t.target);if(e!==null){var n=wn(e);if(n!==null){if(e=n.tag,e===13){if(e=ru(n),e!==null){t.blockedOn=e,mu(t.priority,function(){pu(n)});return}}else if(e===3&&n.stateNode.current.memoizedState.isDehydrated){t.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}t.blockedOn=null}function qs(t){if(t.blockedOn!==null)return!1;for(var e=t.targetContainers;0<e.length;){var n=vo(t.domEventName,t.eventSystemFlags,e[0],t.nativeEvent);if(n===null){n=t.nativeEvent;var r=new n.constructor(n.type,n);po=r,n.target.dispatchEvent(r),po=null}else return e=ss(n),e!==null&&tl(e),t.blockedOn=n,!1;e.shift()}return!0}function Gd(t,e,n){qs(t)&&n.delete(e)}function Th(){bo=!1,Vt!==null&&qs(Vt)&&(Vt=null),Ht!==null&&qs(Ht)&&(Ht=null),Gt!==null&&qs(Gt)&&(Gt=null),$r.forEach(Gd),Vr.forEach(Gd)}function xr(t,e){t.blockedOn===e&&(t.blockedOn=null,bo||(bo=!0,$e.unstable_scheduleCallback($e.unstable_NormalPriority,Th)))}function Hr(t){function e(s){return xr(s,t)}if(0<Ls.length){xr(Ls[0],t);for(var n=1;n<Ls.length;n++){var r=Ls[n];r.blockedOn===t&&(r.blockedOn=null)}}for(Vt!==null&&xr(Vt,t),Ht!==null&&xr(Ht,t),Gt!==null&&xr(Gt,t),$r.forEach(e),Vr.forEach(e),n=0;n<Ut.length;n++)r=Ut[n],r.blockedOn===t&&(r.blockedOn=null);for(;0<Ut.length&&(n=Ut[0],n.blockedOn===null);)hu(n),n.blockedOn===null&&Ut.shift()}var Kn=Tt.ReactCurrentBatchConfig,li=!0;function _h(t,e,n,r){var s=ee,i=Kn.transition;Kn.transition=null;try{ee=1,nl(t,e,n,r)}finally{ee=s,Kn.transition=i}}function Rh(t,e,n,r){var s=ee,i=Kn.transition;Kn.transition=null;try{ee=4,nl(t,e,n,r)}finally{ee=s,Kn.transition=i}}function nl(t,e,n,r){if(li){var s=vo(t,e,n,r);if(s===null)$a(t,e,r,di,n),Hd(t,r);else if(Ih(s,t,e,n,r))r.stopPropagation();else if(Hd(t,r),e&4&&-1<Ah.indexOf(t)){for(;s!==null;){var i=ss(s);if(i!==null&&uu(i),i=vo(t,e,n,r),i===null&&$a(t,e,r,di,n),i===s)break;s=i}s!==null&&r.stopPropagation()}else $a(t,e,r,null,n)}}var di=null;function vo(t,e,n,r){if(di=null,t=Jo(r),t=cn(t),t!==null)if(e=wn(t),e===null)t=null;else if(n=e.tag,n===13){if(t=ru(e),t!==null)return t;t=null}else if(n===3){if(e.stateNode.current.memoizedState.isDehydrated)return e.tag===3?e.stateNode.containerInfo:null;t=null}else e!==t&&(t=null);return di=t,null}function gu(t){switch(t){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(yh()){case Zo:return 1;case ou:return 4;case ai:case xh:return 16;case lu:return 536870912;default:return 16}default:return 16}}var Bt=null,rl=null,Ks=null;function bu(){if(Ks)return Ks;var t,e=rl,n=e.length,r,s="value"in Bt?Bt.value:Bt.textContent,i=s.length;for(t=0;t<n&&e[t]===s[t];t++);var a=n-t;for(r=1;r<=a&&e[n-r]===s[i-r];r++);return Ks=s.slice(t,1<r?1-r:void 0)}function Ys(t){var e=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&e===13&&(t=13)):t=e,t===10&&(t=13),32<=t||t===13?t:0}function Ps(){return!0}function Wd(){return!1}function Ve(t){function e(n,r,s,i,a){this._reactName=n,this._targetInst=s,this.type=r,this.nativeEvent=i,this.target=a,this.currentTarget=null;for(var o in t)t.hasOwnProperty(o)&&(n=t[o],this[o]=n?n(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented!=null?i.defaultPrevented:i.returnValue===!1)?Ps:Wd,this.isPropagationStopped=Wd,this}return de(e.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=Ps)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=Ps)},persist:function(){},isPersistent:Ps}),e}var sr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},sl=Ve(sr),rs=de({},sr,{view:0,detail:0}),Lh=Ve(rs),Da,Oa,wr,Ai=de({},rs,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:il,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==wr&&(wr&&t.type==="mousemove"?(Da=t.screenX-wr.screenX,Oa=t.screenY-wr.screenY):Oa=Da=0,wr=t),Da)},movementY:function(t){return"movementY"in t?t.movementY:Oa}}),qd=Ve(Ai),Ph=de({},Ai,{dataTransfer:0}),zh=Ve(Ph),Dh=de({},rs,{relatedTarget:0}),ja=Ve(Dh),Oh=de({},sr,{animationName:0,elapsedTime:0,pseudoElement:0}),jh=Ve(Oh),Uh=de({},sr,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),Fh=Ve(Uh),Bh=de({},sr,{data:0}),Kd=Ve(Bh),$h={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Vh={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Hh={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Gh(t){var e=this.nativeEvent;return e.getModifierState?e.getModifierState(t):(t=Hh[t])?!!e[t]:!1}function il(){return Gh}var Wh=de({},rs,{key:function(t){if(t.key){var e=$h[t.key]||t.key;if(e!=="Unidentified")return e}return t.type==="keypress"?(t=Ys(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?Vh[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:il,charCode:function(t){return t.type==="keypress"?Ys(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Ys(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),qh=Ve(Wh),Kh=de({},Ai,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Yd=Ve(Kh),Yh=de({},rs,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:il}),Qh=Ve(Yh),Xh=de({},sr,{propertyName:0,elapsedTime:0,pseudoElement:0}),Jh=Ve(Xh),Zh=de({},Ai,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),eg=Ve(Zh),tg=[9,13,27,32],al=Mt&&"CompositionEvent"in window,Rr=null;Mt&&"documentMode"in document&&(Rr=document.documentMode);var ng=Mt&&"TextEvent"in window&&!Rr,vu=Mt&&(!al||Rr&&8<Rr&&11>=Rr),Qd=" ",Xd=!1;function yu(t,e){switch(t){case"keyup":return tg.indexOf(e.keyCode)!==-1;case"keydown":return e.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function xu(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var zn=!1;function rg(t,e){switch(t){case"compositionend":return xu(e);case"keypress":return e.which!==32?null:(Xd=!0,Qd);case"textInput":return t=e.data,t===Qd&&Xd?null:t;default:return null}}function sg(t,e){if(zn)return t==="compositionend"||!al&&yu(t,e)?(t=bu(),Ks=rl=Bt=null,zn=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(e.ctrlKey||e.altKey||e.metaKey)||e.ctrlKey&&e.altKey){if(e.char&&1<e.char.length)return e.char;if(e.which)return String.fromCharCode(e.which)}return null;case"compositionend":return vu&&e.locale!=="ko"?null:e.data;default:return null}}var ig={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Jd(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e==="input"?!!ig[t.type]:e==="textarea"}function wu(t,e,n,r){Jc(r),e=ci(e,"onChange"),0<e.length&&(n=new sl("onChange","change",null,n,r),t.push({event:n,listeners:e}))}var Lr=null,Gr=null;function ag(t){Ru(t,0)}function Ii(t){var e=jn(t);if(Gc(e))return t}function og(t,e){if(t==="change")return e}var ku=!1;Mt&&(Mt?(Ds="oninput"in document,Ds||(Ua=document.createElement("div"),Ua.setAttribute("oninput","return;"),Ds=typeof Ua.oninput=="function"),zs=Ds):zs=!1,ku=zs&&(!document.documentMode||9<document.documentMode));var zs,Ds,Ua;function Zd(){Lr&&(Lr.detachEvent("onpropertychange",Eu),Gr=Lr=null)}function Eu(t){if(t.propertyName==="value"&&Ii(Gr)){var e=[];wu(e,Gr,t,Jo(t)),nu(ag,e)}}function lg(t,e,n){t==="focusin"?(Zd(),Lr=e,Gr=n,Lr.attachEvent("onpropertychange",Eu)):t==="focusout"&&Zd()}function dg(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Ii(Gr)}function cg(t,e){if(t==="click")return Ii(e)}function ug(t,e){if(t==="input"||t==="change")return Ii(e)}function pg(t,e){return t===e&&(t!==0||1/t===1/e)||t!==t&&e!==e}var dt=typeof Object.is=="function"?Object.is:pg;function Wr(t,e){if(dt(t,e))return!0;if(typeof t!="object"||t===null||typeof e!="object"||e===null)return!1;var n=Object.keys(t),r=Object.keys(e);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var s=n[r];if(!Za.call(e,s)||!dt(t[s],e[s]))return!1}return!0}function ec(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function tc(t,e){var n=ec(t);t=0;for(var r;n;){if(n.nodeType===3){if(r=t+n.textContent.length,t<=e&&r>=e)return{node:n,offset:e-t};t=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=ec(n)}}function Su(t,e){return t&&e?t===e?!0:t&&t.nodeType===3?!1:e&&e.nodeType===3?Su(t,e.parentNode):"contains"in t?t.contains(e):t.compareDocumentPosition?!!(t.compareDocumentPosition(e)&16):!1:!1}function Nu(){for(var t=window,e=ri();e instanceof t.HTMLIFrameElement;){try{var n=typeof e.contentWindow.location.href=="string"}catch{n=!1}if(n)t=e.contentWindow;else break;e=ri(t.document)}return e}function ol(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e&&(e==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||e==="textarea"||t.contentEditable==="true")}function fg(t){var e=Nu(),n=t.focusedElem,r=t.selectionRange;if(e!==n&&n&&n.ownerDocument&&Su(n.ownerDocument.documentElement,n)){if(r!==null&&ol(n)){if(e=r.start,t=r.end,t===void 0&&(t=e),"selectionStart"in n)n.selectionStart=e,n.selectionEnd=Math.min(t,n.value.length);else if(t=(e=n.ownerDocument||document)&&e.defaultView||window,t.getSelection){t=t.getSelection();var s=n.textContent.length,i=Math.min(r.start,s);r=r.end===void 0?i:Math.min(r.end,s),!t.extend&&i>r&&(s=r,r=i,i=s),s=tc(n,i);var a=tc(n,r);s&&a&&(t.rangeCount!==1||t.anchorNode!==s.node||t.anchorOffset!==s.offset||t.focusNode!==a.node||t.focusOffset!==a.offset)&&(e=e.createRange(),e.setStart(s.node,s.offset),t.removeAllRanges(),i>r?(t.addRange(e),t.extend(a.node,a.offset)):(e.setEnd(a.node,a.offset),t.addRange(e)))}}for(e=[],t=n;t=t.parentNode;)t.nodeType===1&&e.push({element:t,left:t.scrollLeft,top:t.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<e.length;n++)t=e[n],t.element.scrollLeft=t.left,t.element.scrollTop=t.top}}var mg=Mt&&"documentMode"in document&&11>=document.documentMode,Dn=null,yo=null,Pr=null,xo=!1;function nc(t,e,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;xo||Dn==null||Dn!==ri(r)||(r=Dn,"selectionStart"in r&&ol(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Pr&&Wr(Pr,r)||(Pr=r,r=ci(yo,"onSelect"),0<r.length&&(e=new sl("onSelect","select",null,e,n),t.push({event:e,listeners:r}),e.target=Dn)))}function Os(t,e){var n={};return n[t.toLowerCase()]=e.toLowerCase(),n["Webkit"+t]="webkit"+e,n["Moz"+t]="moz"+e,n}var On={animationend:Os("Animation","AnimationEnd"),animationiteration:Os("Animation","AnimationIteration"),animationstart:Os("Animation","AnimationStart"),transitionend:Os("Transition","TransitionEnd")},Fa={},Mu={};Mt&&(Mu=document.createElement("div").style,"AnimationEvent"in window||(delete On.animationend.animation,delete On.animationiteration.animation,delete On.animationstart.animation),"TransitionEvent"in window||delete On.transitionend.transition);function Ti(t){if(Fa[t])return Fa[t];if(!On[t])return t;var e=On[t],n;for(n in e)if(e.hasOwnProperty(n)&&n in Mu)return Fa[t]=e[n];return t}var Cu=Ti("animationend"),Au=Ti("animationiteration"),Iu=Ti("animationstart"),Tu=Ti("transitionend"),_u=new Map,rc="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Zt(t,e){_u.set(t,e),xn(e,[t])}for(js=0;js<rc.length;js++)Us=rc[js],sc=Us.toLowerCase(),ic=Us[0].toUpperCase()+Us.slice(1),Zt(sc,"on"+ic);var Us,sc,ic,js;Zt(Cu,"onAnimationEnd");Zt(Au,"onAnimationIteration");Zt(Iu,"onAnimationStart");Zt("dblclick","onDoubleClick");Zt("focusin","onFocus");Zt("focusout","onBlur");Zt(Tu,"onTransitionEnd");Xn("onMouseEnter",["mouseout","mouseover"]);Xn("onMouseLeave",["mouseout","mouseover"]);Xn("onPointerEnter",["pointerout","pointerover"]);Xn("onPointerLeave",["pointerout","pointerover"]);xn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));xn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));xn("onBeforeInput",["compositionend","keypress","textInput","paste"]);xn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));xn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));xn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Ir="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),hg=new Set("cancel close invalid load scroll toggle".split(" ").concat(Ir));function ac(t,e,n){var r=t.type||"unknown-event";t.currentTarget=n,hh(r,e,void 0,t),t.currentTarget=null}function Ru(t,e){e=(e&4)!==0;for(var n=0;n<t.length;n++){var r=t[n],s=r.event;r=r.listeners;e:{var i=void 0;if(e)for(var a=r.length-1;0<=a;a--){var o=r[a],l=o.instance,d=o.currentTarget;if(o=o.listener,l!==i&&s.isPropagationStopped())break e;ac(s,o,d),i=l}else for(a=0;a<r.length;a++){if(o=r[a],l=o.instance,d=o.currentTarget,o=o.listener,l!==i&&s.isPropagationStopped())break e;ac(s,o,d),i=l}}}if(ii)throw t=ho,ii=!1,ho=null,t}function re(t,e){var n=e[No];n===void 0&&(n=e[No]=new Set);var r=t+"__bubble";n.has(r)||(Lu(e,t,2,!1),n.add(r))}function Ba(t,e,n){var r=0;e&&(r|=4),Lu(n,t,r,e)}var Fs="_reactListening"+Math.random().toString(36).slice(2);function qr(t){if(!t[Fs]){t[Fs]=!0,Fc.forEach(function(n){n!=="selectionchange"&&(hg.has(n)||Ba(n,!1,t),Ba(n,!0,t))});var e=t.nodeType===9?t:t.ownerDocument;e===null||e[Fs]||(e[Fs]=!0,Ba("selectionchange",!1,e))}}function Lu(t,e,n,r){switch(gu(e)){case 1:var s=_h;break;case 4:s=Rh;break;default:s=nl}n=s.bind(null,e,n,t),s=void 0,!mo||e!=="touchstart"&&e!=="touchmove"&&e!=="wheel"||(s=!0),r?s!==void 0?t.addEventListener(e,n,{capture:!0,passive:s}):t.addEventListener(e,n,!0):s!==void 0?t.addEventListener(e,n,{passive:s}):t.addEventListener(e,n,!1)}function $a(t,e,n,r,s){var i=r;if((e&1)===0&&(e&2)===0&&r!==null)e:for(;;){if(r===null)return;var a=r.tag;if(a===3||a===4){var o=r.stateNode.containerInfo;if(o===s||o.nodeType===8&&o.parentNode===s)break;if(a===4)for(a=r.return;a!==null;){var l=a.tag;if((l===3||l===4)&&(l=a.stateNode.containerInfo,l===s||l.nodeType===8&&l.parentNode===s))return;a=a.return}for(;o!==null;){if(a=cn(o),a===null)return;if(l=a.tag,l===5||l===6){r=i=a;continue e}o=o.parentNode}}r=r.return}nu(function(){var d=i,m=Jo(n),g=[];e:{var f=_u.get(t);if(f!==void 0){var x=sl,v=t;switch(t){case"keypress":if(Ys(n)===0)break e;case"keydown":case"keyup":x=qh;break;case"focusin":v="focus",x=ja;break;case"focusout":v="blur",x=ja;break;case"beforeblur":case"afterblur":x=ja;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":x=qd;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":x=zh;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":x=Qh;break;case Cu:case Au:case Iu:x=jh;break;case Tu:x=Jh;break;case"scroll":x=Lh;break;case"wheel":x=eg;break;case"copy":case"cut":case"paste":x=Fh;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":x=Yd}var y=(e&4)!==0,b=!y&&t==="scroll",p=y?f!==null?f+"Capture":null:f;y=[];for(var c=d,u;c!==null;){u=c;var h=u.stateNode;if(u.tag===5&&h!==null&&(u=h,p!==null&&(h=Br(c,p),h!=null&&y.push(Kr(c,h,u)))),b)break;c=c.return}0<y.length&&(f=new x(f,v,null,n,m),g.push({event:f,listeners:y}))}}if((e&7)===0){e:{if(f=t==="mouseover"||t==="pointerover",x=t==="mouseout"||t==="pointerout",f&&n!==po&&(v=n.relatedTarget||n.fromElement)&&(cn(v)||v[Ct]))break e;if((x||f)&&(f=m.window===m?m:(f=m.ownerDocument)?f.defaultView||f.parentWindow:window,x?(v=n.relatedTarget||n.toElement,x=d,v=v?cn(v):null,v!==null&&(b=wn(v),v!==b||v.tag!==5&&v.tag!==6)&&(v=null)):(x=null,v=d),x!==v)){if(y=qd,h="onMouseLeave",p="onMouseEnter",c="mouse",(t==="pointerout"||t==="pointerover")&&(y=Yd,h="onPointerLeave",p="onPointerEnter",c="pointer"),b=x==null?f:jn(x),u=v==null?f:jn(v),f=new y(h,c+"leave",x,n,m),f.target=b,f.relatedTarget=u,h=null,cn(m)===d&&(y=new y(p,c+"enter",v,n,m),y.target=u,y.relatedTarget=b,h=y),b=h,x&&v)t:{for(y=x,p=v,c=0,u=y;u;u=Rn(u))c++;for(u=0,h=p;h;h=Rn(h))u++;for(;0<c-u;)y=Rn(y),c--;for(;0<u-c;)p=Rn(p),u--;for(;c--;){if(y===p||p!==null&&y===p.alternate)break t;y=Rn(y),p=Rn(p)}y=null}else y=null;x!==null&&oc(g,f,x,y,!1),v!==null&&b!==null&&oc(g,b,v,y,!0)}}e:{if(f=d?jn(d):window,x=f.nodeName&&f.nodeName.toLowerCase(),x==="select"||x==="input"&&f.type==="file")var N=og;else if(Jd(f))if(ku)N=ug;else{N=dg;var S=lg}else(x=f.nodeName)&&x.toLowerCase()==="input"&&(f.type==="checkbox"||f.type==="radio")&&(N=cg);if(N&&(N=N(t,d))){wu(g,N,n,m);break e}S&&S(t,f,d),t==="focusout"&&(S=f._wrapperState)&&S.controlled&&f.type==="number"&&ao(f,"number",f.value)}switch(S=d?jn(d):window,t){case"focusin":(Jd(S)||S.contentEditable==="true")&&(Dn=S,yo=d,Pr=null);break;case"focusout":Pr=yo=Dn=null;break;case"mousedown":xo=!0;break;case"contextmenu":case"mouseup":case"dragend":xo=!1,nc(g,n,m);break;case"selectionchange":if(mg)break;case"keydown":case"keyup":nc(g,n,m)}var A;if(al)e:{switch(t){case"compositionstart":var w="onCompositionStart";break e;case"compositionend":w="onCompositionEnd";break e;case"compositionupdate":w="onCompositionUpdate";break e}w=void 0}else zn?yu(t,n)&&(w="onCompositionEnd"):t==="keydown"&&n.keyCode===229&&(w="onCompositionStart");w&&(vu&&n.locale!=="ko"&&(zn||w!=="onCompositionStart"?w==="onCompositionEnd"&&zn&&(A=bu()):(Bt=m,rl="value"in Bt?Bt.value:Bt.textContent,zn=!0)),S=ci(d,w),0<S.length&&(w=new Kd(w,t,null,n,m),g.push({event:w,listeners:S}),A?w.data=A:(A=xu(n),A!==null&&(w.data=A)))),(A=ng?rg(t,n):sg(t,n))&&(d=ci(d,"onBeforeInput"),0<d.length&&(m=new Kd("onBeforeInput","beforeinput",null,n,m),g.push({event:m,listeners:d}),m.data=A))}Ru(g,e)})}function Kr(t,e,n){return{instance:t,listener:e,currentTarget:n}}function ci(t,e){for(var n=e+"Capture",r=[];t!==null;){var s=t,i=s.stateNode;s.tag===5&&i!==null&&(s=i,i=Br(t,n),i!=null&&r.unshift(Kr(t,i,s)),i=Br(t,e),i!=null&&r.push(Kr(t,i,s))),t=t.return}return r}function Rn(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5);return t||null}function oc(t,e,n,r,s){for(var i=e._reactName,a=[];n!==null&&n!==r;){var o=n,l=o.alternate,d=o.stateNode;if(l!==null&&l===r)break;o.tag===5&&d!==null&&(o=d,s?(l=Br(n,i),l!=null&&a.unshift(Kr(n,l,o))):s||(l=Br(n,i),l!=null&&a.push(Kr(n,l,o)))),n=n.return}a.length!==0&&t.push({event:e,listeners:a})}var gg=/\r\n?/g,bg=/\u0000|\uFFFD/g;function lc(t){return(typeof t=="string"?t:""+t).replace(gg,`
`).replace(bg,"")}function Bs(t,e,n){if(e=lc(e),lc(t)!==e&&n)throw Error(_(425))}function ui(){}var wo=null,ko=null;function Eo(t,e){return t==="textarea"||t==="noscript"||typeof e.children=="string"||typeof e.children=="number"||typeof e.dangerouslySetInnerHTML=="object"&&e.dangerouslySetInnerHTML!==null&&e.dangerouslySetInnerHTML.__html!=null}var So=typeof setTimeout=="function"?setTimeout:void 0,vg=typeof clearTimeout=="function"?clearTimeout:void 0,dc=typeof Promise=="function"?Promise:void 0,yg=typeof queueMicrotask=="function"?queueMicrotask:typeof dc<"u"?function(t){return dc.resolve(null).then(t).catch(xg)}:So;function xg(t){setTimeout(function(){throw t})}function Va(t,e){var n=e,r=0;do{var s=n.nextSibling;if(t.removeChild(n),s&&s.nodeType===8)if(n=s.data,n==="/$"){if(r===0){t.removeChild(s),Hr(e);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=s}while(n);Hr(e)}function Wt(t){for(;t!=null;t=t.nextSibling){var e=t.nodeType;if(e===1||e===3)break;if(e===8){if(e=t.data,e==="$"||e==="$!"||e==="$?")break;if(e==="/$")return null}}return t}function cc(t){t=t.previousSibling;for(var e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="$"||n==="$!"||n==="$?"){if(e===0)return t;e--}else n==="/$"&&e++}t=t.previousSibling}return null}var ir=Math.random().toString(36).slice(2),ht="__reactFiber$"+ir,Yr="__reactProps$"+ir,Ct="__reactContainer$"+ir,No="__reactEvents$"+ir,wg="__reactListeners$"+ir,kg="__reactHandles$"+ir;function cn(t){var e=t[ht];if(e)return e;for(var n=t.parentNode;n;){if(e=n[Ct]||n[ht]){if(n=e.alternate,e.child!==null||n!==null&&n.child!==null)for(t=cc(t);t!==null;){if(n=t[ht])return n;t=cc(t)}return e}t=n,n=t.parentNode}return null}function ss(t){return t=t[ht]||t[Ct],!t||t.tag!==5&&t.tag!==6&&t.tag!==13&&t.tag!==3?null:t}function jn(t){if(t.tag===5||t.tag===6)return t.stateNode;throw Error(_(33))}function _i(t){return t[Yr]||null}var Mo=[],Un=-1;function en(t){return{current:t}}function se(t){0>Un||(t.current=Mo[Un],Mo[Un]=null,Un--)}function ne(t,e){Un++,Mo[Un]=t.current,t.current=e}var Jt={},Ie=en(Jt),De=en(!1),hn=Jt;function Jn(t,e){var n=t.type.contextTypes;if(!n)return Jt;var r=t.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===e)return r.__reactInternalMemoizedMaskedChildContext;var s={},i;for(i in n)s[i]=e[i];return r&&(t=t.stateNode,t.__reactInternalMemoizedUnmaskedChildContext=e,t.__reactInternalMemoizedMaskedChildContext=s),s}function Oe(t){return t=t.childContextTypes,t!=null}function pi(){se(De),se(Ie)}function uc(t,e,n){if(Ie.current!==Jt)throw Error(_(168));ne(Ie,e),ne(De,n)}function Pu(t,e,n){var r=t.stateNode;if(e=e.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var s in r)if(!(s in e))throw Error(_(108,lh(t)||"Unknown",s));return de({},n,r)}function fi(t){return t=(t=t.stateNode)&&t.__reactInternalMemoizedMergedChildContext||Jt,hn=Ie.current,ne(Ie,t),ne(De,De.current),!0}function pc(t,e,n){var r=t.stateNode;if(!r)throw Error(_(169));n?(t=Pu(t,e,hn),r.__reactInternalMemoizedMergedChildContext=t,se(De),se(Ie),ne(Ie,t)):se(De),ne(De,n)}var kt=null,Ri=!1,Ha=!1;function zu(t){kt===null?kt=[t]:kt.push(t)}function Eg(t){Ri=!0,zu(t)}function tn(){if(!Ha&&kt!==null){Ha=!0;var t=0,e=ee;try{var n=kt;for(ee=1;t<n.length;t++){var r=n[t];do r=r(!0);while(r!==null)}kt=null,Ri=!1}catch(s){throw kt!==null&&(kt=kt.slice(t+1)),au(Zo,tn),s}finally{ee=e,Ha=!1}}return null}var Fn=[],Bn=0,mi=null,hi=0,Ye=[],Qe=0,gn=null,Et=1,St="";function ln(t,e){Fn[Bn++]=hi,Fn[Bn++]=mi,mi=t,hi=e}function Du(t,e,n){Ye[Qe++]=Et,Ye[Qe++]=St,Ye[Qe++]=gn,gn=t;var r=Et;t=St;var s=32-ot(r)-1;r&=~(1<<s),n+=1;var i=32-ot(e)+s;if(30<i){var a=s-s%5;i=(r&(1<<a)-1).toString(32),r>>=a,s-=a,Et=1<<32-ot(e)+s|n<<s|r,St=i+t}else Et=1<<i|n<<s|r,St=t}function ll(t){t.return!==null&&(ln(t,1),Du(t,1,0))}function dl(t){for(;t===mi;)mi=Fn[--Bn],Fn[Bn]=null,hi=Fn[--Bn],Fn[Bn]=null;for(;t===gn;)gn=Ye[--Qe],Ye[Qe]=null,St=Ye[--Qe],Ye[Qe]=null,Et=Ye[--Qe],Ye[Qe]=null}var Be=null,Fe=null,ie=!1,at=null;function Ou(t,e){var n=Xe(5,null,null,0);n.elementType="DELETED",n.stateNode=e,n.return=t,e=t.deletions,e===null?(t.deletions=[n],t.flags|=16):e.push(n)}function fc(t,e){switch(t.tag){case 5:var n=t.type;return e=e.nodeType!==1||n.toLowerCase()!==e.nodeName.toLowerCase()?null:e,e!==null?(t.stateNode=e,Be=t,Fe=Wt(e.firstChild),!0):!1;case 6:return e=t.pendingProps===""||e.nodeType!==3?null:e,e!==null?(t.stateNode=e,Be=t,Fe=null,!0):!1;case 13:return e=e.nodeType!==8?null:e,e!==null?(n=gn!==null?{id:Et,overflow:St}:null,t.memoizedState={dehydrated:e,treeContext:n,retryLane:1073741824},n=Xe(18,null,null,0),n.stateNode=e,n.return=t,t.child=n,Be=t,Fe=null,!0):!1;default:return!1}}function Co(t){return(t.mode&1)!==0&&(t.flags&128)===0}function Ao(t){if(ie){var e=Fe;if(e){var n=e;if(!fc(t,e)){if(Co(t))throw Error(_(418));e=Wt(n.nextSibling);var r=Be;e&&fc(t,e)?Ou(r,n):(t.flags=t.flags&-4097|2,ie=!1,Be=t)}}else{if(Co(t))throw Error(_(418));t.flags=t.flags&-4097|2,ie=!1,Be=t}}}function mc(t){for(t=t.return;t!==null&&t.tag!==5&&t.tag!==3&&t.tag!==13;)t=t.return;Be=t}function $s(t){if(t!==Be)return!1;if(!ie)return mc(t),ie=!0,!1;var e;if((e=t.tag!==3)&&!(e=t.tag!==5)&&(e=t.type,e=e!=="head"&&e!=="body"&&!Eo(t.type,t.memoizedProps)),e&&(e=Fe)){if(Co(t))throw ju(),Error(_(418));for(;e;)Ou(t,e),e=Wt(e.nextSibling)}if(mc(t),t.tag===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(_(317));e:{for(t=t.nextSibling,e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="/$"){if(e===0){Fe=Wt(t.nextSibling);break e}e--}else n!=="$"&&n!=="$!"&&n!=="$?"||e++}t=t.nextSibling}Fe=null}}else Fe=Be?Wt(t.stateNode.nextSibling):null;return!0}function ju(){for(var t=Fe;t;)t=Wt(t.nextSibling)}function Zn(){Fe=Be=null,ie=!1}function cl(t){at===null?at=[t]:at.push(t)}var Sg=Tt.ReactCurrentBatchConfig;function kr(t,e,n){if(t=n.ref,t!==null&&typeof t!="function"&&typeof t!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(_(309));var r=n.stateNode}if(!r)throw Error(_(147,t));var s=r,i=""+t;return e!==null&&e.ref!==null&&typeof e.ref=="function"&&e.ref._stringRef===i?e.ref:(e=function(a){var o=s.refs;a===null?delete o[i]:o[i]=a},e._stringRef=i,e)}if(typeof t!="string")throw Error(_(284));if(!n._owner)throw Error(_(290,t))}return t}function Vs(t,e){throw t=Object.prototype.toString.call(e),Error(_(31,t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t))}function hc(t){var e=t._init;return e(t._payload)}function Uu(t){function e(p,c){if(t){var u=p.deletions;u===null?(p.deletions=[c],p.flags|=16):u.push(c)}}function n(p,c){if(!t)return null;for(;c!==null;)e(p,c),c=c.sibling;return null}function r(p,c){for(p=new Map;c!==null;)c.key!==null?p.set(c.key,c):p.set(c.index,c),c=c.sibling;return p}function s(p,c){return p=Qt(p,c),p.index=0,p.sibling=null,p}function i(p,c,u){return p.index=u,t?(u=p.alternate,u!==null?(u=u.index,u<c?(p.flags|=2,c):u):(p.flags|=2,c)):(p.flags|=1048576,c)}function a(p){return t&&p.alternate===null&&(p.flags|=2),p}function o(p,c,u,h){return c===null||c.tag!==6?(c=Xa(u,p.mode,h),c.return=p,c):(c=s(c,u),c.return=p,c)}function l(p,c,u,h){var N=u.type;return N===Pn?m(p,c,u.props.children,h,u.key):c!==null&&(c.elementType===N||typeof N=="object"&&N!==null&&N.$$typeof===Ot&&hc(N)===c.type)?(h=s(c,u.props),h.ref=kr(p,c,u),h.return=p,h):(h=ni(u.type,u.key,u.props,null,p.mode,h),h.ref=kr(p,c,u),h.return=p,h)}function d(p,c,u,h){return c===null||c.tag!==4||c.stateNode.containerInfo!==u.containerInfo||c.stateNode.implementation!==u.implementation?(c=Ja(u,p.mode,h),c.return=p,c):(c=s(c,u.children||[]),c.return=p,c)}function m(p,c,u,h,N){return c===null||c.tag!==7?(c=mn(u,p.mode,h,N),c.return=p,c):(c=s(c,u),c.return=p,c)}function g(p,c,u){if(typeof c=="string"&&c!==""||typeof c=="number")return c=Xa(""+c,p.mode,u),c.return=p,c;if(typeof c=="object"&&c!==null){switch(c.$$typeof){case As:return u=ni(c.type,c.key,c.props,null,p.mode,u),u.ref=kr(p,null,c),u.return=p,u;case Ln:return c=Ja(c,p.mode,u),c.return=p,c;case Ot:var h=c._init;return g(p,h(c._payload),u)}if(Cr(c)||vr(c))return c=mn(c,p.mode,u,null),c.return=p,c;Vs(p,c)}return null}function f(p,c,u,h){var N=c!==null?c.key:null;if(typeof u=="string"&&u!==""||typeof u=="number")return N!==null?null:o(p,c,""+u,h);if(typeof u=="object"&&u!==null){switch(u.$$typeof){case As:return u.key===N?l(p,c,u,h):null;case Ln:return u.key===N?d(p,c,u,h):null;case Ot:return N=u._init,f(p,c,N(u._payload),h)}if(Cr(u)||vr(u))return N!==null?null:m(p,c,u,h,null);Vs(p,u)}return null}function x(p,c,u,h,N){if(typeof h=="string"&&h!==""||typeof h=="number")return p=p.get(u)||null,o(c,p,""+h,N);if(typeof h=="object"&&h!==null){switch(h.$$typeof){case As:return p=p.get(h.key===null?u:h.key)||null,l(c,p,h,N);case Ln:return p=p.get(h.key===null?u:h.key)||null,d(c,p,h,N);case Ot:var S=h._init;return x(p,c,u,S(h._payload),N)}if(Cr(h)||vr(h))return p=p.get(u)||null,m(c,p,h,N,null);Vs(c,h)}return null}function v(p,c,u,h){for(var N=null,S=null,A=c,w=c=0,T=null;A!==null&&w<u.length;w++){A.index>w?(T=A,A=null):T=A.sibling;var I=f(p,A,u[w],h);if(I===null){A===null&&(A=T);break}t&&A&&I.alternate===null&&e(p,A),c=i(I,c,w),S===null?N=I:S.sibling=I,S=I,A=T}if(w===u.length)return n(p,A),ie&&ln(p,w),N;if(A===null){for(;w<u.length;w++)A=g(p,u[w],h),A!==null&&(c=i(A,c,w),S===null?N=A:S.sibling=A,S=A);return ie&&ln(p,w),N}for(A=r(p,A);w<u.length;w++)T=x(A,p,w,u[w],h),T!==null&&(t&&T.alternate!==null&&A.delete(T.key===null?w:T.key),c=i(T,c,w),S===null?N=T:S.sibling=T,S=T);return t&&A.forEach(function(z){return e(p,z)}),ie&&ln(p,w),N}function y(p,c,u,h){var N=vr(u);if(typeof N!="function")throw Error(_(150));if(u=N.call(u),u==null)throw Error(_(151));for(var S=N=null,A=c,w=c=0,T=null,I=u.next();A!==null&&!I.done;w++,I=u.next()){A.index>w?(T=A,A=null):T=A.sibling;var z=f(p,A,I.value,h);if(z===null){A===null&&(A=T);break}t&&A&&z.alternate===null&&e(p,A),c=i(z,c,w),S===null?N=z:S.sibling=z,S=z,A=T}if(I.done)return n(p,A),ie&&ln(p,w),N;if(A===null){for(;!I.done;w++,I=u.next())I=g(p,I.value,h),I!==null&&(c=i(I,c,w),S===null?N=I:S.sibling=I,S=I);return ie&&ln(p,w),N}for(A=r(p,A);!I.done;w++,I=u.next())I=x(A,p,w,I.value,h),I!==null&&(t&&I.alternate!==null&&A.delete(I.key===null?w:I.key),c=i(I,c,w),S===null?N=I:S.sibling=I,S=I);return t&&A.forEach(function(V){return e(p,V)}),ie&&ln(p,w),N}function b(p,c,u,h){if(typeof u=="object"&&u!==null&&u.type===Pn&&u.key===null&&(u=u.props.children),typeof u=="object"&&u!==null){switch(u.$$typeof){case As:e:{for(var N=u.key,S=c;S!==null;){if(S.key===N){if(N=u.type,N===Pn){if(S.tag===7){n(p,S.sibling),c=s(S,u.props.children),c.return=p,p=c;break e}}else if(S.elementType===N||typeof N=="object"&&N!==null&&N.$$typeof===Ot&&hc(N)===S.type){n(p,S.sibling),c=s(S,u.props),c.ref=kr(p,S,u),c.return=p,p=c;break e}n(p,S);break}else e(p,S);S=S.sibling}u.type===Pn?(c=mn(u.props.children,p.mode,h,u.key),c.return=p,p=c):(h=ni(u.type,u.key,u.props,null,p.mode,h),h.ref=kr(p,c,u),h.return=p,p=h)}return a(p);case Ln:e:{for(S=u.key;c!==null;){if(c.key===S)if(c.tag===4&&c.stateNode.containerInfo===u.containerInfo&&c.stateNode.implementation===u.implementation){n(p,c.sibling),c=s(c,u.children||[]),c.return=p,p=c;break e}else{n(p,c);break}else e(p,c);c=c.sibling}c=Ja(u,p.mode,h),c.return=p,p=c}return a(p);case Ot:return S=u._init,b(p,c,S(u._payload),h)}if(Cr(u))return v(p,c,u,h);if(vr(u))return y(p,c,u,h);Vs(p,u)}return typeof u=="string"&&u!==""||typeof u=="number"?(u=""+u,c!==null&&c.tag===6?(n(p,c.sibling),c=s(c,u),c.return=p,p=c):(n(p,c),c=Xa(u,p.mode,h),c.return=p,p=c),a(p)):n(p,c)}return b}var er=Uu(!0),Fu=Uu(!1),gi=en(null),bi=null,$n=null,ul=null;function pl(){ul=$n=bi=null}function fl(t){var e=gi.current;se(gi),t._currentValue=e}function Io(t,e,n){for(;t!==null;){var r=t.alternate;if((t.childLanes&e)!==e?(t.childLanes|=e,r!==null&&(r.childLanes|=e)):r!==null&&(r.childLanes&e)!==e&&(r.childLanes|=e),t===n)break;t=t.return}}function Yn(t,e){bi=t,ul=$n=null,t=t.dependencies,t!==null&&t.firstContext!==null&&((t.lanes&e)!==0&&(ze=!0),t.firstContext=null)}function Ze(t){var e=t._currentValue;if(ul!==t)if(t={context:t,memoizedValue:e,next:null},$n===null){if(bi===null)throw Error(_(308));$n=t,bi.dependencies={lanes:0,firstContext:t}}else $n=$n.next=t;return e}var un=null;function ml(t){un===null?un=[t]:un.push(t)}function Bu(t,e,n,r){var s=e.interleaved;return s===null?(n.next=n,ml(e)):(n.next=s.next,s.next=n),e.interleaved=n,At(t,r)}function At(t,e){t.lanes|=e;var n=t.alternate;for(n!==null&&(n.lanes|=e),n=t,t=t.return;t!==null;)t.childLanes|=e,n=t.alternate,n!==null&&(n.childLanes|=e),n=t,t=t.return;return n.tag===3?n.stateNode:null}var jt=!1;function hl(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function $u(t,e){t=t.updateQueue,e.updateQueue===t&&(e.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,effects:t.effects})}function Nt(t,e){return{eventTime:t,lane:e,tag:0,payload:null,callback:null,next:null}}function qt(t,e,n){var r=t.updateQueue;if(r===null)return null;if(r=r.shared,(K&2)!==0){var s=r.pending;return s===null?e.next=e:(e.next=s.next,s.next=e),r.pending=e,At(t,n)}return s=r.interleaved,s===null?(e.next=e,ml(r)):(e.next=s.next,s.next=e),r.interleaved=e,At(t,n)}function Qs(t,e,n){if(e=e.updateQueue,e!==null&&(e=e.shared,(n&4194240)!==0)){var r=e.lanes;r&=t.pendingLanes,n|=r,e.lanes=n,el(t,n)}}function gc(t,e){var n=t.updateQueue,r=t.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var s=null,i=null;if(n=n.firstBaseUpdate,n!==null){do{var a={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};i===null?s=i=a:i=i.next=a,n=n.next}while(n!==null);i===null?s=i=e:i=i.next=e}else s=i=e;n={baseState:r.baseState,firstBaseUpdate:s,lastBaseUpdate:i,shared:r.shared,effects:r.effects},t.updateQueue=n;return}t=n.lastBaseUpdate,t===null?n.firstBaseUpdate=e:t.next=e,n.lastBaseUpdate=e}function vi(t,e,n,r){var s=t.updateQueue;jt=!1;var i=s.firstBaseUpdate,a=s.lastBaseUpdate,o=s.shared.pending;if(o!==null){s.shared.pending=null;var l=o,d=l.next;l.next=null,a===null?i=d:a.next=d,a=l;var m=t.alternate;m!==null&&(m=m.updateQueue,o=m.lastBaseUpdate,o!==a&&(o===null?m.firstBaseUpdate=d:o.next=d,m.lastBaseUpdate=l))}if(i!==null){var g=s.baseState;a=0,m=d=l=null,o=i;do{var f=o.lane,x=o.eventTime;if((r&f)===f){m!==null&&(m=m.next={eventTime:x,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var v=t,y=o;switch(f=e,x=n,y.tag){case 1:if(v=y.payload,typeof v=="function"){g=v.call(x,g,f);break e}g=v;break e;case 3:v.flags=v.flags&-65537|128;case 0:if(v=y.payload,f=typeof v=="function"?v.call(x,g,f):v,f==null)break e;g=de({},g,f);break e;case 2:jt=!0}}o.callback!==null&&o.lane!==0&&(t.flags|=64,f=s.effects,f===null?s.effects=[o]:f.push(o))}else x={eventTime:x,lane:f,tag:o.tag,payload:o.payload,callback:o.callback,next:null},m===null?(d=m=x,l=g):m=m.next=x,a|=f;if(o=o.next,o===null){if(o=s.shared.pending,o===null)break;f=o,o=f.next,f.next=null,s.lastBaseUpdate=f,s.shared.pending=null}}while(!0);if(m===null&&(l=g),s.baseState=l,s.firstBaseUpdate=d,s.lastBaseUpdate=m,e=s.shared.interleaved,e!==null){s=e;do a|=s.lane,s=s.next;while(s!==e)}else i===null&&(s.shared.lanes=0);vn|=a,t.lanes=a,t.memoizedState=g}}function bc(t,e,n){if(t=e.effects,e.effects=null,t!==null)for(e=0;e<t.length;e++){var r=t[e],s=r.callback;if(s!==null){if(r.callback=null,r=n,typeof s!="function")throw Error(_(191,s));s.call(r)}}}var is={},bt=en(is),Qr=en(is),Xr=en(is);function pn(t){if(t===is)throw Error(_(174));return t}function gl(t,e){switch(ne(Xr,e),ne(Qr,t),ne(bt,is),t=e.nodeType,t){case 9:case 11:e=(e=e.documentElement)?e.namespaceURI:lo(null,"");break;default:t=t===8?e.parentNode:e,e=t.namespaceURI||null,t=t.tagName,e=lo(e,t)}se(bt),ne(bt,e)}function tr(){se(bt),se(Qr),se(Xr)}function Vu(t){pn(Xr.current);var e=pn(bt.current),n=lo(e,t.type);e!==n&&(ne(Qr,t),ne(bt,n))}function bl(t){Qr.current===t&&(se(bt),se(Qr))}var oe=en(0);function yi(t){for(var e=t;e!==null;){if(e.tag===13){var n=e.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return e}else if(e.tag===19&&e.memoizedProps.revealOrder!==void 0){if((e.flags&128)!==0)return e}else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return null;e=e.return}e.sibling.return=e.return,e=e.sibling}return null}var Ga=[];function vl(){for(var t=0;t<Ga.length;t++)Ga[t]._workInProgressVersionPrimary=null;Ga.length=0}var Xs=Tt.ReactCurrentDispatcher,Wa=Tt.ReactCurrentBatchConfig,bn=0,le=null,be=null,ye=null,xi=!1,zr=!1,Jr=0,Ng=0;function Me(){throw Error(_(321))}function yl(t,e){if(e===null)return!1;for(var n=0;n<e.length&&n<t.length;n++)if(!dt(t[n],e[n]))return!1;return!0}function xl(t,e,n,r,s,i){if(bn=i,le=e,e.memoizedState=null,e.updateQueue=null,e.lanes=0,Xs.current=t===null||t.memoizedState===null?Ig:Tg,t=n(r,s),zr){i=0;do{if(zr=!1,Jr=0,25<=i)throw Error(_(301));i+=1,ye=be=null,e.updateQueue=null,Xs.current=_g,t=n(r,s)}while(zr)}if(Xs.current=wi,e=be!==null&&be.next!==null,bn=0,ye=be=le=null,xi=!1,e)throw Error(_(300));return t}function wl(){var t=Jr!==0;return Jr=0,t}function mt(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ye===null?le.memoizedState=ye=t:ye=ye.next=t,ye}function et(){if(be===null){var t=le.alternate;t=t!==null?t.memoizedState:null}else t=be.next;var e=ye===null?le.memoizedState:ye.next;if(e!==null)ye=e,be=t;else{if(t===null)throw Error(_(310));be=t,t={memoizedState:be.memoizedState,baseState:be.baseState,baseQueue:be.baseQueue,queue:be.queue,next:null},ye===null?le.memoizedState=ye=t:ye=ye.next=t}return ye}function Zr(t,e){return typeof e=="function"?e(t):e}function qa(t){var e=et(),n=e.queue;if(n===null)throw Error(_(311));n.lastRenderedReducer=t;var r=be,s=r.baseQueue,i=n.pending;if(i!==null){if(s!==null){var a=s.next;s.next=i.next,i.next=a}r.baseQueue=s=i,n.pending=null}if(s!==null){i=s.next,r=r.baseState;var o=a=null,l=null,d=i;do{var m=d.lane;if((bn&m)===m)l!==null&&(l=l.next={lane:0,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null}),r=d.hasEagerState?d.eagerState:t(r,d.action);else{var g={lane:m,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null};l===null?(o=l=g,a=r):l=l.next=g,le.lanes|=m,vn|=m}d=d.next}while(d!==null&&d!==i);l===null?a=r:l.next=o,dt(r,e.memoizedState)||(ze=!0),e.memoizedState=r,e.baseState=a,e.baseQueue=l,n.lastRenderedState=r}if(t=n.interleaved,t!==null){s=t;do i=s.lane,le.lanes|=i,vn|=i,s=s.next;while(s!==t)}else s===null&&(n.lanes=0);return[e.memoizedState,n.dispatch]}function Ka(t){var e=et(),n=e.queue;if(n===null)throw Error(_(311));n.lastRenderedReducer=t;var r=n.dispatch,s=n.pending,i=e.memoizedState;if(s!==null){n.pending=null;var a=s=s.next;do i=t(i,a.action),a=a.next;while(a!==s);dt(i,e.memoizedState)||(ze=!0),e.memoizedState=i,e.baseQueue===null&&(e.baseState=i),n.lastRenderedState=i}return[i,r]}function Hu(){}function Gu(t,e){var n=le,r=et(),s=e(),i=!dt(r.memoizedState,s);if(i&&(r.memoizedState=s,ze=!0),r=r.queue,kl(Ku.bind(null,n,r,t),[t]),r.getSnapshot!==e||i||ye!==null&&ye.memoizedState.tag&1){if(n.flags|=2048,es(9,qu.bind(null,n,r,s,e),void 0,null),xe===null)throw Error(_(349));(bn&30)!==0||Wu(n,e,s)}return s}function Wu(t,e,n){t.flags|=16384,t={getSnapshot:e,value:n},e=le.updateQueue,e===null?(e={lastEffect:null,stores:null},le.updateQueue=e,e.stores=[t]):(n=e.stores,n===null?e.stores=[t]:n.push(t))}function qu(t,e,n,r){e.value=n,e.getSnapshot=r,Yu(e)&&Qu(t)}function Ku(t,e,n){return n(function(){Yu(e)&&Qu(t)})}function Yu(t){var e=t.getSnapshot;t=t.value;try{var n=e();return!dt(t,n)}catch{return!0}}function Qu(t){var e=At(t,1);e!==null&&lt(e,t,1,-1)}function vc(t){var e=mt();return typeof t=="function"&&(t=t()),e.memoizedState=e.baseState=t,t={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Zr,lastRenderedState:t},e.queue=t,t=t.dispatch=Ag.bind(null,le,t),[e.memoizedState,t]}function es(t,e,n,r){return t={tag:t,create:e,destroy:n,deps:r,next:null},e=le.updateQueue,e===null?(e={lastEffect:null,stores:null},le.updateQueue=e,e.lastEffect=t.next=t):(n=e.lastEffect,n===null?e.lastEffect=t.next=t:(r=n.next,n.next=t,t.next=r,e.lastEffect=t)),t}function Xu(){return et().memoizedState}function Js(t,e,n,r){var s=mt();le.flags|=t,s.memoizedState=es(1|e,n,void 0,r===void 0?null:r)}function Li(t,e,n,r){var s=et();r=r===void 0?null:r;var i=void 0;if(be!==null){var a=be.memoizedState;if(i=a.destroy,r!==null&&yl(r,a.deps)){s.memoizedState=es(e,n,i,r);return}}le.flags|=t,s.memoizedState=es(1|e,n,i,r)}function yc(t,e){return Js(8390656,8,t,e)}function kl(t,e){return Li(2048,8,t,e)}function Ju(t,e){return Li(4,2,t,e)}function Zu(t,e){return Li(4,4,t,e)}function ep(t,e){if(typeof e=="function")return t=t(),e(t),function(){e(null)};if(e!=null)return t=t(),e.current=t,function(){e.current=null}}function tp(t,e,n){return n=n!=null?n.concat([t]):null,Li(4,4,ep.bind(null,e,t),n)}function El(){}function np(t,e){var n=et();e=e===void 0?null:e;var r=n.memoizedState;return r!==null&&e!==null&&yl(e,r[1])?r[0]:(n.memoizedState=[t,e],t)}function rp(t,e){var n=et();e=e===void 0?null:e;var r=n.memoizedState;return r!==null&&e!==null&&yl(e,r[1])?r[0]:(t=t(),n.memoizedState=[t,e],t)}function sp(t,e,n){return(bn&21)===0?(t.baseState&&(t.baseState=!1,ze=!0),t.memoizedState=n):(dt(n,e)||(n=du(),le.lanes|=n,vn|=n,t.baseState=!0),e)}function Mg(t,e){var n=ee;ee=n!==0&&4>n?n:4,t(!0);var r=Wa.transition;Wa.transition={};try{t(!1),e()}finally{ee=n,Wa.transition=r}}function ip(){return et().memoizedState}function Cg(t,e,n){var r=Yt(t);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},ap(t))op(e,n);else if(n=Bu(t,e,n,r),n!==null){var s=Re();lt(n,t,r,s),lp(n,e,r)}}function Ag(t,e,n){var r=Yt(t),s={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(ap(t))op(e,s);else{var i=t.alternate;if(t.lanes===0&&(i===null||i.lanes===0)&&(i=e.lastRenderedReducer,i!==null))try{var a=e.lastRenderedState,o=i(a,n);if(s.hasEagerState=!0,s.eagerState=o,dt(o,a)){var l=e.interleaved;l===null?(s.next=s,ml(e)):(s.next=l.next,l.next=s),e.interleaved=s;return}}catch{}finally{}n=Bu(t,e,s,r),n!==null&&(s=Re(),lt(n,t,r,s),lp(n,e,r))}}function ap(t){var e=t.alternate;return t===le||e!==null&&e===le}function op(t,e){zr=xi=!0;var n=t.pending;n===null?e.next=e:(e.next=n.next,n.next=e),t.pending=e}function lp(t,e,n){if((n&4194240)!==0){var r=e.lanes;r&=t.pendingLanes,n|=r,e.lanes=n,el(t,n)}}var wi={readContext:Ze,useCallback:Me,useContext:Me,useEffect:Me,useImperativeHandle:Me,useInsertionEffect:Me,useLayoutEffect:Me,useMemo:Me,useReducer:Me,useRef:Me,useState:Me,useDebugValue:Me,useDeferredValue:Me,useTransition:Me,useMutableSource:Me,useSyncExternalStore:Me,useId:Me,unstable_isNewReconciler:!1},Ig={readContext:Ze,useCallback:function(t,e){return mt().memoizedState=[t,e===void 0?null:e],t},useContext:Ze,useEffect:yc,useImperativeHandle:function(t,e,n){return n=n!=null?n.concat([t]):null,Js(4194308,4,ep.bind(null,e,t),n)},useLayoutEffect:function(t,e){return Js(4194308,4,t,e)},useInsertionEffect:function(t,e){return Js(4,2,t,e)},useMemo:function(t,e){var n=mt();return e=e===void 0?null:e,t=t(),n.memoizedState=[t,e],t},useReducer:function(t,e,n){var r=mt();return e=n!==void 0?n(e):e,r.memoizedState=r.baseState=e,t={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:e},r.queue=t,t=t.dispatch=Cg.bind(null,le,t),[r.memoizedState,t]},useRef:function(t){var e=mt();return t={current:t},e.memoizedState=t},useState:vc,useDebugValue:El,useDeferredValue:function(t){return mt().memoizedState=t},useTransition:function(){var t=vc(!1),e=t[0];return t=Mg.bind(null,t[1]),mt().memoizedState=t,[e,t]},useMutableSource:function(){},useSyncExternalStore:function(t,e,n){var r=le,s=mt();if(ie){if(n===void 0)throw Error(_(407));n=n()}else{if(n=e(),xe===null)throw Error(_(349));(bn&30)!==0||Wu(r,e,n)}s.memoizedState=n;var i={value:n,getSnapshot:e};return s.queue=i,yc(Ku.bind(null,r,i,t),[t]),r.flags|=2048,es(9,qu.bind(null,r,i,n,e),void 0,null),n},useId:function(){var t=mt(),e=xe.identifierPrefix;if(ie){var n=St,r=Et;n=(r&~(1<<32-ot(r)-1)).toString(32)+n,e=":"+e+"R"+n,n=Jr++,0<n&&(e+="H"+n.toString(32)),e+=":"}else n=Ng++,e=":"+e+"r"+n.toString(32)+":";return t.memoizedState=e},unstable_isNewReconciler:!1},Tg={readContext:Ze,useCallback:np,useContext:Ze,useEffect:kl,useImperativeHandle:tp,useInsertionEffect:Ju,useLayoutEffect:Zu,useMemo:rp,useReducer:qa,useRef:Xu,useState:function(){return qa(Zr)},useDebugValue:El,useDeferredValue:function(t){var e=et();return sp(e,be.memoizedState,t)},useTransition:function(){var t=qa(Zr)[0],e=et().memoizedState;return[t,e]},useMutableSource:Hu,useSyncExternalStore:Gu,useId:ip,unstable_isNewReconciler:!1},_g={readContext:Ze,useCallback:np,useContext:Ze,useEffect:kl,useImperativeHandle:tp,useInsertionEffect:Ju,useLayoutEffect:Zu,useMemo:rp,useReducer:Ka,useRef:Xu,useState:function(){return Ka(Zr)},useDebugValue:El,useDeferredValue:function(t){var e=et();return be===null?e.memoizedState=t:sp(e,be.memoizedState,t)},useTransition:function(){var t=Ka(Zr)[0],e=et().memoizedState;return[t,e]},useMutableSource:Hu,useSyncExternalStore:Gu,useId:ip,unstable_isNewReconciler:!1};function st(t,e){if(t&&t.defaultProps){e=de({},e),t=t.defaultProps;for(var n in t)e[n]===void 0&&(e[n]=t[n]);return e}return e}function To(t,e,n,r){e=t.memoizedState,n=n(r,e),n=n==null?e:de({},e,n),t.memoizedState=n,t.lanes===0&&(t.updateQueue.baseState=n)}var Pi={isMounted:function(t){return(t=t._reactInternals)?wn(t)===t:!1},enqueueSetState:function(t,e,n){t=t._reactInternals;var r=Re(),s=Yt(t),i=Nt(r,s);i.payload=e,n!=null&&(i.callback=n),e=qt(t,i,s),e!==null&&(lt(e,t,s,r),Qs(e,t,s))},enqueueReplaceState:function(t,e,n){t=t._reactInternals;var r=Re(),s=Yt(t),i=Nt(r,s);i.tag=1,i.payload=e,n!=null&&(i.callback=n),e=qt(t,i,s),e!==null&&(lt(e,t,s,r),Qs(e,t,s))},enqueueForceUpdate:function(t,e){t=t._reactInternals;var n=Re(),r=Yt(t),s=Nt(n,r);s.tag=2,e!=null&&(s.callback=e),e=qt(t,s,r),e!==null&&(lt(e,t,r,n),Qs(e,t,r))}};function xc(t,e,n,r,s,i,a){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(r,i,a):e.prototype&&e.prototype.isPureReactComponent?!Wr(n,r)||!Wr(s,i):!0}function dp(t,e,n){var r=!1,s=Jt,i=e.contextType;return typeof i=="object"&&i!==null?i=Ze(i):(s=Oe(e)?hn:Ie.current,r=e.contextTypes,i=(r=r!=null)?Jn(t,s):Jt),e=new e(n,i),t.memoizedState=e.state!==null&&e.state!==void 0?e.state:null,e.updater=Pi,t.stateNode=e,e._reactInternals=t,r&&(t=t.stateNode,t.__reactInternalMemoizedUnmaskedChildContext=s,t.__reactInternalMemoizedMaskedChildContext=i),e}function wc(t,e,n,r){t=e.state,typeof e.componentWillReceiveProps=="function"&&e.componentWillReceiveProps(n,r),typeof e.UNSAFE_componentWillReceiveProps=="function"&&e.UNSAFE_componentWillReceiveProps(n,r),e.state!==t&&Pi.enqueueReplaceState(e,e.state,null)}function _o(t,e,n,r){var s=t.stateNode;s.props=n,s.state=t.memoizedState,s.refs={},hl(t);var i=e.contextType;typeof i=="object"&&i!==null?s.context=Ze(i):(i=Oe(e)?hn:Ie.current,s.context=Jn(t,i)),s.state=t.memoizedState,i=e.getDerivedStateFromProps,typeof i=="function"&&(To(t,e,i,n),s.state=t.memoizedState),typeof e.getDerivedStateFromProps=="function"||typeof s.getSnapshotBeforeUpdate=="function"||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(e=s.state,typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount(),e!==s.state&&Pi.enqueueReplaceState(s,s.state,null),vi(t,n,s,r),s.state=t.memoizedState),typeof s.componentDidMount=="function"&&(t.flags|=4194308)}function nr(t,e){try{var n="",r=e;do n+=oh(r),r=r.return;while(r);var s=n}catch(i){s=`
Error generating stack: `+i.message+`
`+i.stack}return{value:t,source:e,stack:s,digest:null}}function Ya(t,e,n){return{value:t,source:null,stack:n??null,digest:e??null}}function Ro(t,e){try{console.error(e.value)}catch(n){setTimeout(function(){throw n})}}var Rg=typeof WeakMap=="function"?WeakMap:Map;function cp(t,e,n){n=Nt(-1,n),n.tag=3,n.payload={element:null};var r=e.value;return n.callback=function(){Ei||(Ei=!0,$o=r),Ro(t,e)},n}function up(t,e,n){n=Nt(-1,n),n.tag=3;var r=t.type.getDerivedStateFromError;if(typeof r=="function"){var s=e.value;n.payload=function(){return r(s)},n.callback=function(){Ro(t,e)}}var i=t.stateNode;return i!==null&&typeof i.componentDidCatch=="function"&&(n.callback=function(){Ro(t,e),typeof r!="function"&&(Kt===null?Kt=new Set([this]):Kt.add(this));var a=e.stack;this.componentDidCatch(e.value,{componentStack:a!==null?a:""})}),n}function kc(t,e,n){var r=t.pingCache;if(r===null){r=t.pingCache=new Rg;var s=new Set;r.set(e,s)}else s=r.get(e),s===void 0&&(s=new Set,r.set(e,s));s.has(n)||(s.add(n),t=Wg.bind(null,t,e,n),e.then(t,t))}function Ec(t){do{var e;if((e=t.tag===13)&&(e=t.memoizedState,e=e!==null?e.dehydrated!==null:!0),e)return t;t=t.return}while(t!==null);return null}function Sc(t,e,n,r,s){return(t.mode&1)===0?(t===e?t.flags|=65536:(t.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(e=Nt(-1,1),e.tag=2,qt(n,e,1))),n.lanes|=1),t):(t.flags|=65536,t.lanes=s,t)}var Lg=Tt.ReactCurrentOwner,ze=!1;function _e(t,e,n,r){e.child=t===null?Fu(e,null,n,r):er(e,t.child,n,r)}function Nc(t,e,n,r,s){n=n.render;var i=e.ref;return Yn(e,s),r=xl(t,e,n,r,i,s),n=wl(),t!==null&&!ze?(e.updateQueue=t.updateQueue,e.flags&=-2053,t.lanes&=~s,It(t,e,s)):(ie&&n&&ll(e),e.flags|=1,_e(t,e,r,s),e.child)}function Mc(t,e,n,r,s){if(t===null){var i=n.type;return typeof i=="function"&&!_l(i)&&i.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(e.tag=15,e.type=i,pp(t,e,i,r,s)):(t=ni(n.type,null,r,e,e.mode,s),t.ref=e.ref,t.return=e,e.child=t)}if(i=t.child,(t.lanes&s)===0){var a=i.memoizedProps;if(n=n.compare,n=n!==null?n:Wr,n(a,r)&&t.ref===e.ref)return It(t,e,s)}return e.flags|=1,t=Qt(i,r),t.ref=e.ref,t.return=e,e.child=t}function pp(t,e,n,r,s){if(t!==null){var i=t.memoizedProps;if(Wr(i,r)&&t.ref===e.ref)if(ze=!1,e.pendingProps=r=i,(t.lanes&s)!==0)(t.flags&131072)!==0&&(ze=!0);else return e.lanes=t.lanes,It(t,e,s)}return Lo(t,e,n,r,s)}function fp(t,e,n){var r=e.pendingProps,s=r.children,i=t!==null?t.memoizedState:null;if(r.mode==="hidden")if((e.mode&1)===0)e.memoizedState={baseLanes:0,cachePool:null,transitions:null},ne(Hn,Ue),Ue|=n;else{if((n&1073741824)===0)return t=i!==null?i.baseLanes|n:n,e.lanes=e.childLanes=1073741824,e.memoizedState={baseLanes:t,cachePool:null,transitions:null},e.updateQueue=null,ne(Hn,Ue),Ue|=t,null;e.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=i!==null?i.baseLanes:n,ne(Hn,Ue),Ue|=r}else i!==null?(r=i.baseLanes|n,e.memoizedState=null):r=n,ne(Hn,Ue),Ue|=r;return _e(t,e,s,n),e.child}function mp(t,e){var n=e.ref;(t===null&&n!==null||t!==null&&t.ref!==n)&&(e.flags|=512,e.flags|=2097152)}function Lo(t,e,n,r,s){var i=Oe(n)?hn:Ie.current;return i=Jn(e,i),Yn(e,s),n=xl(t,e,n,r,i,s),r=wl(),t!==null&&!ze?(e.updateQueue=t.updateQueue,e.flags&=-2053,t.lanes&=~s,It(t,e,s)):(ie&&r&&ll(e),e.flags|=1,_e(t,e,n,s),e.child)}function Cc(t,e,n,r,s){if(Oe(n)){var i=!0;fi(e)}else i=!1;if(Yn(e,s),e.stateNode===null)Zs(t,e),dp(e,n,r),_o(e,n,r,s),r=!0;else if(t===null){var a=e.stateNode,o=e.memoizedProps;a.props=o;var l=a.context,d=n.contextType;typeof d=="object"&&d!==null?d=Ze(d):(d=Oe(n)?hn:Ie.current,d=Jn(e,d));var m=n.getDerivedStateFromProps,g=typeof m=="function"||typeof a.getSnapshotBeforeUpdate=="function";g||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(o!==r||l!==d)&&wc(e,a,r,d),jt=!1;var f=e.memoizedState;a.state=f,vi(e,r,a,s),l=e.memoizedState,o!==r||f!==l||De.current||jt?(typeof m=="function"&&(To(e,n,m,r),l=e.memoizedState),(o=jt||xc(e,n,o,r,f,l,d))?(g||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount=="function"&&(e.flags|=4194308)):(typeof a.componentDidMount=="function"&&(e.flags|=4194308),e.memoizedProps=r,e.memoizedState=l),a.props=r,a.state=l,a.context=d,r=o):(typeof a.componentDidMount=="function"&&(e.flags|=4194308),r=!1)}else{a=e.stateNode,$u(t,e),o=e.memoizedProps,d=e.type===e.elementType?o:st(e.type,o),a.props=d,g=e.pendingProps,f=a.context,l=n.contextType,typeof l=="object"&&l!==null?l=Ze(l):(l=Oe(n)?hn:Ie.current,l=Jn(e,l));var x=n.getDerivedStateFromProps;(m=typeof x=="function"||typeof a.getSnapshotBeforeUpdate=="function")||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(o!==g||f!==l)&&wc(e,a,r,l),jt=!1,f=e.memoizedState,a.state=f,vi(e,r,a,s);var v=e.memoizedState;o!==g||f!==v||De.current||jt?(typeof x=="function"&&(To(e,n,x,r),v=e.memoizedState),(d=jt||xc(e,n,d,r,f,v,l)||!1)?(m||typeof a.UNSAFE_componentWillUpdate!="function"&&typeof a.componentWillUpdate!="function"||(typeof a.componentWillUpdate=="function"&&a.componentWillUpdate(r,v,l),typeof a.UNSAFE_componentWillUpdate=="function"&&a.UNSAFE_componentWillUpdate(r,v,l)),typeof a.componentDidUpdate=="function"&&(e.flags|=4),typeof a.getSnapshotBeforeUpdate=="function"&&(e.flags|=1024)):(typeof a.componentDidUpdate!="function"||o===t.memoizedProps&&f===t.memoizedState||(e.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||o===t.memoizedProps&&f===t.memoizedState||(e.flags|=1024),e.memoizedProps=r,e.memoizedState=v),a.props=r,a.state=v,a.context=l,r=d):(typeof a.componentDidUpdate!="function"||o===t.memoizedProps&&f===t.memoizedState||(e.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||o===t.memoizedProps&&f===t.memoizedState||(e.flags|=1024),r=!1)}return Po(t,e,n,r,i,s)}function Po(t,e,n,r,s,i){mp(t,e);var a=(e.flags&128)!==0;if(!r&&!a)return s&&pc(e,n,!1),It(t,e,i);r=e.stateNode,Lg.current=e;var o=a&&typeof n.getDerivedStateFromError!="function"?null:r.render();return e.flags|=1,t!==null&&a?(e.child=er(e,t.child,null,i),e.child=er(e,null,o,i)):_e(t,e,o,i),e.memoizedState=r.state,s&&pc(e,n,!0),e.child}function hp(t){var e=t.stateNode;e.pendingContext?uc(t,e.pendingContext,e.pendingContext!==e.context):e.context&&uc(t,e.context,!1),gl(t,e.containerInfo)}function Ac(t,e,n,r,s){return Zn(),cl(s),e.flags|=256,_e(t,e,n,r),e.child}var zo={dehydrated:null,treeContext:null,retryLane:0};function Do(t){return{baseLanes:t,cachePool:null,transitions:null}}function gp(t,e,n){var r=e.pendingProps,s=oe.current,i=!1,a=(e.flags&128)!==0,o;if((o=a)||(o=t!==null&&t.memoizedState===null?!1:(s&2)!==0),o?(i=!0,e.flags&=-129):(t===null||t.memoizedState!==null)&&(s|=1),ne(oe,s&1),t===null)return Ao(e),t=e.memoizedState,t!==null&&(t=t.dehydrated,t!==null)?((e.mode&1)===0?e.lanes=1:t.data==="$!"?e.lanes=8:e.lanes=1073741824,null):(a=r.children,t=r.fallback,i?(r=e.mode,i=e.child,a={mode:"hidden",children:a},(r&1)===0&&i!==null?(i.childLanes=0,i.pendingProps=a):i=Oi(a,r,0,null),t=mn(t,r,n,null),i.return=e,t.return=e,i.sibling=t,e.child=i,e.child.memoizedState=Do(n),e.memoizedState=zo,t):Sl(e,a));if(s=t.memoizedState,s!==null&&(o=s.dehydrated,o!==null))return Pg(t,e,a,r,o,s,n);if(i){i=r.fallback,a=e.mode,s=t.child,o=s.sibling;var l={mode:"hidden",children:r.children};return(a&1)===0&&e.child!==s?(r=e.child,r.childLanes=0,r.pendingProps=l,e.deletions=null):(r=Qt(s,l),r.subtreeFlags=s.subtreeFlags&14680064),o!==null?i=Qt(o,i):(i=mn(i,a,n,null),i.flags|=2),i.return=e,r.return=e,r.sibling=i,e.child=r,r=i,i=e.child,a=t.child.memoizedState,a=a===null?Do(n):{baseLanes:a.baseLanes|n,cachePool:null,transitions:a.transitions},i.memoizedState=a,i.childLanes=t.childLanes&~n,e.memoizedState=zo,r}return i=t.child,t=i.sibling,r=Qt(i,{mode:"visible",children:r.children}),(e.mode&1)===0&&(r.lanes=n),r.return=e,r.sibling=null,t!==null&&(n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)),e.child=r,e.memoizedState=null,r}function Sl(t,e){return e=Oi({mode:"visible",children:e},t.mode,0,null),e.return=t,t.child=e}function Hs(t,e,n,r){return r!==null&&cl(r),er(e,t.child,null,n),t=Sl(e,e.pendingProps.children),t.flags|=2,e.memoizedState=null,t}function Pg(t,e,n,r,s,i,a){if(n)return e.flags&256?(e.flags&=-257,r=Ya(Error(_(422))),Hs(t,e,a,r)):e.memoizedState!==null?(e.child=t.child,e.flags|=128,null):(i=r.fallback,s=e.mode,r=Oi({mode:"visible",children:r.children},s,0,null),i=mn(i,s,a,null),i.flags|=2,r.return=e,i.return=e,r.sibling=i,e.child=r,(e.mode&1)!==0&&er(e,t.child,null,a),e.child.memoizedState=Do(a),e.memoizedState=zo,i);if((e.mode&1)===0)return Hs(t,e,a,null);if(s.data==="$!"){if(r=s.nextSibling&&s.nextSibling.dataset,r)var o=r.dgst;return r=o,i=Error(_(419)),r=Ya(i,r,void 0),Hs(t,e,a,r)}if(o=(a&t.childLanes)!==0,ze||o){if(r=xe,r!==null){switch(a&-a){case 4:s=2;break;case 16:s=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:s=32;break;case 536870912:s=268435456;break;default:s=0}s=(s&(r.suspendedLanes|a))!==0?0:s,s!==0&&s!==i.retryLane&&(i.retryLane=s,At(t,s),lt(r,t,s,-1))}return Tl(),r=Ya(Error(_(421))),Hs(t,e,a,r)}return s.data==="$?"?(e.flags|=128,e.child=t.child,e=qg.bind(null,t),s._reactRetry=e,null):(t=i.treeContext,Fe=Wt(s.nextSibling),Be=e,ie=!0,at=null,t!==null&&(Ye[Qe++]=Et,Ye[Qe++]=St,Ye[Qe++]=gn,Et=t.id,St=t.overflow,gn=e),e=Sl(e,r.children),e.flags|=4096,e)}function Ic(t,e,n){t.lanes|=e;var r=t.alternate;r!==null&&(r.lanes|=e),Io(t.return,e,n)}function Qa(t,e,n,r,s){var i=t.memoizedState;i===null?t.memoizedState={isBackwards:e,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:s}:(i.isBackwards=e,i.rendering=null,i.renderingStartTime=0,i.last=r,i.tail=n,i.tailMode=s)}function bp(t,e,n){var r=e.pendingProps,s=r.revealOrder,i=r.tail;if(_e(t,e,r.children,n),r=oe.current,(r&2)!==0)r=r&1|2,e.flags|=128;else{if(t!==null&&(t.flags&128)!==0)e:for(t=e.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Ic(t,n,e);else if(t.tag===19)Ic(t,n,e);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break e;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;t=t.return}t.sibling.return=t.return,t=t.sibling}r&=1}if(ne(oe,r),(e.mode&1)===0)e.memoizedState=null;else switch(s){case"forwards":for(n=e.child,s=null;n!==null;)t=n.alternate,t!==null&&yi(t)===null&&(s=n),n=n.sibling;n=s,n===null?(s=e.child,e.child=null):(s=n.sibling,n.sibling=null),Qa(e,!1,s,n,i);break;case"backwards":for(n=null,s=e.child,e.child=null;s!==null;){if(t=s.alternate,t!==null&&yi(t)===null){e.child=s;break}t=s.sibling,s.sibling=n,n=s,s=t}Qa(e,!0,n,null,i);break;case"together":Qa(e,!1,null,null,void 0);break;default:e.memoizedState=null}return e.child}function Zs(t,e){(e.mode&1)===0&&t!==null&&(t.alternate=null,e.alternate=null,e.flags|=2)}function It(t,e,n){if(t!==null&&(e.dependencies=t.dependencies),vn|=e.lanes,(n&e.childLanes)===0)return null;if(t!==null&&e.child!==t.child)throw Error(_(153));if(e.child!==null){for(t=e.child,n=Qt(t,t.pendingProps),e.child=n,n.return=e;t.sibling!==null;)t=t.sibling,n=n.sibling=Qt(t,t.pendingProps),n.return=e;n.sibling=null}return e.child}function zg(t,e,n){switch(e.tag){case 3:hp(e),Zn();break;case 5:Vu(e);break;case 1:Oe(e.type)&&fi(e);break;case 4:gl(e,e.stateNode.containerInfo);break;case 10:var r=e.type._context,s=e.memoizedProps.value;ne(gi,r._currentValue),r._currentValue=s;break;case 13:if(r=e.memoizedState,r!==null)return r.dehydrated!==null?(ne(oe,oe.current&1),e.flags|=128,null):(n&e.child.childLanes)!==0?gp(t,e,n):(ne(oe,oe.current&1),t=It(t,e,n),t!==null?t.sibling:null);ne(oe,oe.current&1);break;case 19:if(r=(n&e.childLanes)!==0,(t.flags&128)!==0){if(r)return bp(t,e,n);e.flags|=128}if(s=e.memoizedState,s!==null&&(s.rendering=null,s.tail=null,s.lastEffect=null),ne(oe,oe.current),r)break;return null;case 22:case 23:return e.lanes=0,fp(t,e,n)}return It(t,e,n)}var vp,Oo,yp,xp;vp=function(t,e){for(var n=e.child;n!==null;){if(n.tag===5||n.tag===6)t.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return;n=n.return}n.sibling.return=n.return,n=n.sibling}};Oo=function(){};yp=function(t,e,n,r){var s=t.memoizedProps;if(s!==r){t=e.stateNode,pn(bt.current);var i=null;switch(n){case"input":s=so(t,s),r=so(t,r),i=[];break;case"select":s=de({},s,{value:void 0}),r=de({},r,{value:void 0}),i=[];break;case"textarea":s=oo(t,s),r=oo(t,r),i=[];break;default:typeof s.onClick!="function"&&typeof r.onClick=="function"&&(t.onclick=ui)}co(n,r);var a;n=null;for(d in s)if(!r.hasOwnProperty(d)&&s.hasOwnProperty(d)&&s[d]!=null)if(d==="style"){var o=s[d];for(a in o)o.hasOwnProperty(a)&&(n||(n={}),n[a]="")}else d!=="dangerouslySetInnerHTML"&&d!=="children"&&d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&d!=="autoFocus"&&(Ur.hasOwnProperty(d)?i||(i=[]):(i=i||[]).push(d,null));for(d in r){var l=r[d];if(o=s?.[d],r.hasOwnProperty(d)&&l!==o&&(l!=null||o!=null))if(d==="style")if(o){for(a in o)!o.hasOwnProperty(a)||l&&l.hasOwnProperty(a)||(n||(n={}),n[a]="");for(a in l)l.hasOwnProperty(a)&&o[a]!==l[a]&&(n||(n={}),n[a]=l[a])}else n||(i||(i=[]),i.push(d,n)),n=l;else d==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,o=o?o.__html:void 0,l!=null&&o!==l&&(i=i||[]).push(d,l)):d==="children"?typeof l!="string"&&typeof l!="number"||(i=i||[]).push(d,""+l):d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&(Ur.hasOwnProperty(d)?(l!=null&&d==="onScroll"&&re("scroll",t),i||o===l||(i=[])):(i=i||[]).push(d,l))}n&&(i=i||[]).push("style",n);var d=i;(e.updateQueue=d)&&(e.flags|=4)}};xp=function(t,e,n,r){n!==r&&(e.flags|=4)};function Er(t,e){if(!ie)switch(t.tailMode){case"hidden":e=t.tail;for(var n=null;e!==null;)e.alternate!==null&&(n=e),e=e.sibling;n===null?t.tail=null:n.sibling=null;break;case"collapsed":n=t.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?e||t.tail===null?t.tail=null:t.tail.sibling=null:r.sibling=null}}function Ce(t){var e=t.alternate!==null&&t.alternate.child===t.child,n=0,r=0;if(e)for(var s=t.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags&14680064,r|=s.flags&14680064,s.return=t,s=s.sibling;else for(s=t.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags,r|=s.flags,s.return=t,s=s.sibling;return t.subtreeFlags|=r,t.childLanes=n,e}function Dg(t,e,n){var r=e.pendingProps;switch(dl(e),e.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Ce(e),null;case 1:return Oe(e.type)&&pi(),Ce(e),null;case 3:return r=e.stateNode,tr(),se(De),se(Ie),vl(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(t===null||t.child===null)&&($s(e)?e.flags|=4:t===null||t.memoizedState.isDehydrated&&(e.flags&256)===0||(e.flags|=1024,at!==null&&(Go(at),at=null))),Oo(t,e),Ce(e),null;case 5:bl(e);var s=pn(Xr.current);if(n=e.type,t!==null&&e.stateNode!=null)yp(t,e,n,r,s),t.ref!==e.ref&&(e.flags|=512,e.flags|=2097152);else{if(!r){if(e.stateNode===null)throw Error(_(166));return Ce(e),null}if(t=pn(bt.current),$s(e)){r=e.stateNode,n=e.type;var i=e.memoizedProps;switch(r[ht]=e,r[Yr]=i,t=(e.mode&1)!==0,n){case"dialog":re("cancel",r),re("close",r);break;case"iframe":case"object":case"embed":re("load",r);break;case"video":case"audio":for(s=0;s<Ir.length;s++)re(Ir[s],r);break;case"source":re("error",r);break;case"img":case"image":case"link":re("error",r),re("load",r);break;case"details":re("toggle",r);break;case"input":Od(r,i),re("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!i.multiple},re("invalid",r);break;case"textarea":Ud(r,i),re("invalid",r)}co(n,i),s=null;for(var a in i)if(i.hasOwnProperty(a)){var o=i[a];a==="children"?typeof o=="string"?r.textContent!==o&&(i.suppressHydrationWarning!==!0&&Bs(r.textContent,o,t),s=["children",o]):typeof o=="number"&&r.textContent!==""+o&&(i.suppressHydrationWarning!==!0&&Bs(r.textContent,o,t),s=["children",""+o]):Ur.hasOwnProperty(a)&&o!=null&&a==="onScroll"&&re("scroll",r)}switch(n){case"input":Is(r),jd(r,i,!0);break;case"textarea":Is(r),Fd(r);break;case"select":case"option":break;default:typeof i.onClick=="function"&&(r.onclick=ui)}r=s,e.updateQueue=r,r!==null&&(e.flags|=4)}else{a=s.nodeType===9?s:s.ownerDocument,t==="http://www.w3.org/1999/xhtml"&&(t=Kc(n)),t==="http://www.w3.org/1999/xhtml"?n==="script"?(t=a.createElement("div"),t.innerHTML="<script><\/script>",t=t.removeChild(t.firstChild)):typeof r.is=="string"?t=a.createElement(n,{is:r.is}):(t=a.createElement(n),n==="select"&&(a=t,r.multiple?a.multiple=!0:r.size&&(a.size=r.size))):t=a.createElementNS(t,n),t[ht]=e,t[Yr]=r,vp(t,e,!1,!1),e.stateNode=t;e:{switch(a=uo(n,r),n){case"dialog":re("cancel",t),re("close",t),s=r;break;case"iframe":case"object":case"embed":re("load",t),s=r;break;case"video":case"audio":for(s=0;s<Ir.length;s++)re(Ir[s],t);s=r;break;case"source":re("error",t),s=r;break;case"img":case"image":case"link":re("error",t),re("load",t),s=r;break;case"details":re("toggle",t),s=r;break;case"input":Od(t,r),s=so(t,r),re("invalid",t);break;case"option":s=r;break;case"select":t._wrapperState={wasMultiple:!!r.multiple},s=de({},r,{value:void 0}),re("invalid",t);break;case"textarea":Ud(t,r),s=oo(t,r),re("invalid",t);break;default:s=r}co(n,s),o=s;for(i in o)if(o.hasOwnProperty(i)){var l=o[i];i==="style"?Xc(t,l):i==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&Yc(t,l)):i==="children"?typeof l=="string"?(n!=="textarea"||l!=="")&&Fr(t,l):typeof l=="number"&&Fr(t,""+l):i!=="suppressContentEditableWarning"&&i!=="suppressHydrationWarning"&&i!=="autoFocus"&&(Ur.hasOwnProperty(i)?l!=null&&i==="onScroll"&&re("scroll",t):l!=null&&Ko(t,i,l,a))}switch(n){case"input":Is(t),jd(t,r,!1);break;case"textarea":Is(t),Fd(t);break;case"option":r.value!=null&&t.setAttribute("value",""+Xt(r.value));break;case"select":t.multiple=!!r.multiple,i=r.value,i!=null?Gn(t,!!r.multiple,i,!1):r.defaultValue!=null&&Gn(t,!!r.multiple,r.defaultValue,!0);break;default:typeof s.onClick=="function"&&(t.onclick=ui)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(e.flags|=4)}e.ref!==null&&(e.flags|=512,e.flags|=2097152)}return Ce(e),null;case 6:if(t&&e.stateNode!=null)xp(t,e,t.memoizedProps,r);else{if(typeof r!="string"&&e.stateNode===null)throw Error(_(166));if(n=pn(Xr.current),pn(bt.current),$s(e)){if(r=e.stateNode,n=e.memoizedProps,r[ht]=e,(i=r.nodeValue!==n)&&(t=Be,t!==null))switch(t.tag){case 3:Bs(r.nodeValue,n,(t.mode&1)!==0);break;case 5:t.memoizedProps.suppressHydrationWarning!==!0&&Bs(r.nodeValue,n,(t.mode&1)!==0)}i&&(e.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[ht]=e,e.stateNode=r}return Ce(e),null;case 13:if(se(oe),r=e.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(ie&&Fe!==null&&(e.mode&1)!==0&&(e.flags&128)===0)ju(),Zn(),e.flags|=98560,i=!1;else if(i=$s(e),r!==null&&r.dehydrated!==null){if(t===null){if(!i)throw Error(_(318));if(i=e.memoizedState,i=i!==null?i.dehydrated:null,!i)throw Error(_(317));i[ht]=e}else Zn(),(e.flags&128)===0&&(e.memoizedState=null),e.flags|=4;Ce(e),i=!1}else at!==null&&(Go(at),at=null),i=!0;if(!i)return e.flags&65536?e:null}return(e.flags&128)!==0?(e.lanes=n,e):(r=r!==null,r!==(t!==null&&t.memoizedState!==null)&&r&&(e.child.flags|=8192,(e.mode&1)!==0&&(t===null||(oe.current&1)!==0?ve===0&&(ve=3):Tl())),e.updateQueue!==null&&(e.flags|=4),Ce(e),null);case 4:return tr(),Oo(t,e),t===null&&qr(e.stateNode.containerInfo),Ce(e),null;case 10:return fl(e.type._context),Ce(e),null;case 17:return Oe(e.type)&&pi(),Ce(e),null;case 19:if(se(oe),i=e.memoizedState,i===null)return Ce(e),null;if(r=(e.flags&128)!==0,a=i.rendering,a===null)if(r)Er(i,!1);else{if(ve!==0||t!==null&&(t.flags&128)!==0)for(t=e.child;t!==null;){if(a=yi(t),a!==null){for(e.flags|=128,Er(i,!1),r=a.updateQueue,r!==null&&(e.updateQueue=r,e.flags|=4),e.subtreeFlags=0,r=n,n=e.child;n!==null;)i=n,t=r,i.flags&=14680066,a=i.alternate,a===null?(i.childLanes=0,i.lanes=t,i.child=null,i.subtreeFlags=0,i.memoizedProps=null,i.memoizedState=null,i.updateQueue=null,i.dependencies=null,i.stateNode=null):(i.childLanes=a.childLanes,i.lanes=a.lanes,i.child=a.child,i.subtreeFlags=0,i.deletions=null,i.memoizedProps=a.memoizedProps,i.memoizedState=a.memoizedState,i.updateQueue=a.updateQueue,i.type=a.type,t=a.dependencies,i.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),n=n.sibling;return ne(oe,oe.current&1|2),e.child}t=t.sibling}i.tail!==null&&fe()>rr&&(e.flags|=128,r=!0,Er(i,!1),e.lanes=4194304)}else{if(!r)if(t=yi(a),t!==null){if(e.flags|=128,r=!0,n=t.updateQueue,n!==null&&(e.updateQueue=n,e.flags|=4),Er(i,!0),i.tail===null&&i.tailMode==="hidden"&&!a.alternate&&!ie)return Ce(e),null}else 2*fe()-i.renderingStartTime>rr&&n!==1073741824&&(e.flags|=128,r=!0,Er(i,!1),e.lanes=4194304);i.isBackwards?(a.sibling=e.child,e.child=a):(n=i.last,n!==null?n.sibling=a:e.child=a,i.last=a)}return i.tail!==null?(e=i.tail,i.rendering=e,i.tail=e.sibling,i.renderingStartTime=fe(),e.sibling=null,n=oe.current,ne(oe,r?n&1|2:n&1),e):(Ce(e),null);case 22:case 23:return Il(),r=e.memoizedState!==null,t!==null&&t.memoizedState!==null!==r&&(e.flags|=8192),r&&(e.mode&1)!==0?(Ue&1073741824)!==0&&(Ce(e),e.subtreeFlags&6&&(e.flags|=8192)):Ce(e),null;case 24:return null;case 25:return null}throw Error(_(156,e.tag))}function Og(t,e){switch(dl(e),e.tag){case 1:return Oe(e.type)&&pi(),t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 3:return tr(),se(De),se(Ie),vl(),t=e.flags,(t&65536)!==0&&(t&128)===0?(e.flags=t&-65537|128,e):null;case 5:return bl(e),null;case 13:if(se(oe),t=e.memoizedState,t!==null&&t.dehydrated!==null){if(e.alternate===null)throw Error(_(340));Zn()}return t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 19:return se(oe),null;case 4:return tr(),null;case 10:return fl(e.type._context),null;case 22:case 23:return Il(),null;case 24:return null;default:return null}}var Gs=!1,Ae=!1,jg=typeof WeakSet=="function"?WeakSet:Set,D=null;function Vn(t,e){var n=t.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){ce(t,e,r)}else n.current=null}function jo(t,e,n){try{n()}catch(r){ce(t,e,r)}}var Tc=!1;function Ug(t,e){if(wo=li,t=Nu(),ol(t)){if("selectionStart"in t)var n={start:t.selectionStart,end:t.selectionEnd};else e:{n=(n=t.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var s=r.anchorOffset,i=r.focusNode;r=r.focusOffset;try{n.nodeType,i.nodeType}catch{n=null;break e}var a=0,o=-1,l=-1,d=0,m=0,g=t,f=null;t:for(;;){for(var x;g!==n||s!==0&&g.nodeType!==3||(o=a+s),g!==i||r!==0&&g.nodeType!==3||(l=a+r),g.nodeType===3&&(a+=g.nodeValue.length),(x=g.firstChild)!==null;)f=g,g=x;for(;;){if(g===t)break t;if(f===n&&++d===s&&(o=a),f===i&&++m===r&&(l=a),(x=g.nextSibling)!==null)break;g=f,f=g.parentNode}g=x}n=o===-1||l===-1?null:{start:o,end:l}}else n=null}n=n||{start:0,end:0}}else n=null;for(ko={focusedElem:t,selectionRange:n},li=!1,D=e;D!==null;)if(e=D,t=e.child,(e.subtreeFlags&1028)!==0&&t!==null)t.return=e,D=t;else for(;D!==null;){e=D;try{var v=e.alternate;if((e.flags&1024)!==0)switch(e.tag){case 0:case 11:case 15:break;case 1:if(v!==null){var y=v.memoizedProps,b=v.memoizedState,p=e.stateNode,c=p.getSnapshotBeforeUpdate(e.elementType===e.type?y:st(e.type,y),b);p.__reactInternalSnapshotBeforeUpdate=c}break;case 3:var u=e.stateNode.containerInfo;u.nodeType===1?u.textContent="":u.nodeType===9&&u.documentElement&&u.removeChild(u.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(_(163))}}catch(h){ce(e,e.return,h)}if(t=e.sibling,t!==null){t.return=e.return,D=t;break}D=e.return}return v=Tc,Tc=!1,v}function Dr(t,e,n){var r=e.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var s=r=r.next;do{if((s.tag&t)===t){var i=s.destroy;s.destroy=void 0,i!==void 0&&jo(e,n,i)}s=s.next}while(s!==r)}}function zi(t,e){if(e=e.updateQueue,e=e!==null?e.lastEffect:null,e!==null){var n=e=e.next;do{if((n.tag&t)===t){var r=n.create;n.destroy=r()}n=n.next}while(n!==e)}}function Uo(t){var e=t.ref;if(e!==null){var n=t.stateNode;switch(t.tag){case 5:t=n;break;default:t=n}typeof e=="function"?e(t):e.current=t}}function wp(t){var e=t.alternate;e!==null&&(t.alternate=null,wp(e)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(e=t.stateNode,e!==null&&(delete e[ht],delete e[Yr],delete e[No],delete e[wg],delete e[kg])),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}function kp(t){return t.tag===5||t.tag===3||t.tag===4}function _c(t){e:for(;;){for(;t.sibling===null;){if(t.return===null||kp(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.flags&2||t.child===null||t.tag===4)continue e;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Fo(t,e,n){var r=t.tag;if(r===5||r===6)t=t.stateNode,e?n.nodeType===8?n.parentNode.insertBefore(t,e):n.insertBefore(t,e):(n.nodeType===8?(e=n.parentNode,e.insertBefore(t,n)):(e=n,e.appendChild(t)),n=n._reactRootContainer,n!=null||e.onclick!==null||(e.onclick=ui));else if(r!==4&&(t=t.child,t!==null))for(Fo(t,e,n),t=t.sibling;t!==null;)Fo(t,e,n),t=t.sibling}function Bo(t,e,n){var r=t.tag;if(r===5||r===6)t=t.stateNode,e?n.insertBefore(t,e):n.appendChild(t);else if(r!==4&&(t=t.child,t!==null))for(Bo(t,e,n),t=t.sibling;t!==null;)Bo(t,e,n),t=t.sibling}var we=null,it=!1;function Dt(t,e,n){for(n=n.child;n!==null;)Ep(t,e,n),n=n.sibling}function Ep(t,e,n){if(gt&&typeof gt.onCommitFiberUnmount=="function")try{gt.onCommitFiberUnmount(Ci,n)}catch{}switch(n.tag){case 5:Ae||Vn(n,e);case 6:var r=we,s=it;we=null,Dt(t,e,n),we=r,it=s,we!==null&&(it?(t=we,n=n.stateNode,t.nodeType===8?t.parentNode.removeChild(n):t.removeChild(n)):we.removeChild(n.stateNode));break;case 18:we!==null&&(it?(t=we,n=n.stateNode,t.nodeType===8?Va(t.parentNode,n):t.nodeType===1&&Va(t,n),Hr(t)):Va(we,n.stateNode));break;case 4:r=we,s=it,we=n.stateNode.containerInfo,it=!0,Dt(t,e,n),we=r,it=s;break;case 0:case 11:case 14:case 15:if(!Ae&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){s=r=r.next;do{var i=s,a=i.destroy;i=i.tag,a!==void 0&&((i&2)!==0||(i&4)!==0)&&jo(n,e,a),s=s.next}while(s!==r)}Dt(t,e,n);break;case 1:if(!Ae&&(Vn(n,e),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(o){ce(n,e,o)}Dt(t,e,n);break;case 21:Dt(t,e,n);break;case 22:n.mode&1?(Ae=(r=Ae)||n.memoizedState!==null,Dt(t,e,n),Ae=r):Dt(t,e,n);break;default:Dt(t,e,n)}}function Rc(t){var e=t.updateQueue;if(e!==null){t.updateQueue=null;var n=t.stateNode;n===null&&(n=t.stateNode=new jg),e.forEach(function(r){var s=Kg.bind(null,t,r);n.has(r)||(n.add(r),r.then(s,s))})}}function rt(t,e){var n=e.deletions;if(n!==null)for(var r=0;r<n.length;r++){var s=n[r];try{var i=t,a=e,o=a;e:for(;o!==null;){switch(o.tag){case 5:we=o.stateNode,it=!1;break e;case 3:we=o.stateNode.containerInfo,it=!0;break e;case 4:we=o.stateNode.containerInfo,it=!0;break e}o=o.return}if(we===null)throw Error(_(160));Ep(i,a,s),we=null,it=!1;var l=s.alternate;l!==null&&(l.return=null),s.return=null}catch(d){ce(s,e,d)}}if(e.subtreeFlags&12854)for(e=e.child;e!==null;)Sp(e,t),e=e.sibling}function Sp(t,e){var n=t.alternate,r=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(rt(e,t),ft(t),r&4){try{Dr(3,t,t.return),zi(3,t)}catch(y){ce(t,t.return,y)}try{Dr(5,t,t.return)}catch(y){ce(t,t.return,y)}}break;case 1:rt(e,t),ft(t),r&512&&n!==null&&Vn(n,n.return);break;case 5:if(rt(e,t),ft(t),r&512&&n!==null&&Vn(n,n.return),t.flags&32){var s=t.stateNode;try{Fr(s,"")}catch(y){ce(t,t.return,y)}}if(r&4&&(s=t.stateNode,s!=null)){var i=t.memoizedProps,a=n!==null?n.memoizedProps:i,o=t.type,l=t.updateQueue;if(t.updateQueue=null,l!==null)try{o==="input"&&i.type==="radio"&&i.name!=null&&Wc(s,i),uo(o,a);var d=uo(o,i);for(a=0;a<l.length;a+=2){var m=l[a],g=l[a+1];m==="style"?Xc(s,g):m==="dangerouslySetInnerHTML"?Yc(s,g):m==="children"?Fr(s,g):Ko(s,m,g,d)}switch(o){case"input":io(s,i);break;case"textarea":qc(s,i);break;case"select":var f=s._wrapperState.wasMultiple;s._wrapperState.wasMultiple=!!i.multiple;var x=i.value;x!=null?Gn(s,!!i.multiple,x,!1):f!==!!i.multiple&&(i.defaultValue!=null?Gn(s,!!i.multiple,i.defaultValue,!0):Gn(s,!!i.multiple,i.multiple?[]:"",!1))}s[Yr]=i}catch(y){ce(t,t.return,y)}}break;case 6:if(rt(e,t),ft(t),r&4){if(t.stateNode===null)throw Error(_(162));s=t.stateNode,i=t.memoizedProps;try{s.nodeValue=i}catch(y){ce(t,t.return,y)}}break;case 3:if(rt(e,t),ft(t),r&4&&n!==null&&n.memoizedState.isDehydrated)try{Hr(e.containerInfo)}catch(y){ce(t,t.return,y)}break;case 4:rt(e,t),ft(t);break;case 13:rt(e,t),ft(t),s=t.child,s.flags&8192&&(i=s.memoizedState!==null,s.stateNode.isHidden=i,!i||s.alternate!==null&&s.alternate.memoizedState!==null||(Cl=fe())),r&4&&Rc(t);break;case 22:if(m=n!==null&&n.memoizedState!==null,t.mode&1?(Ae=(d=Ae)||m,rt(e,t),Ae=d):rt(e,t),ft(t),r&8192){if(d=t.memoizedState!==null,(t.stateNode.isHidden=d)&&!m&&(t.mode&1)!==0)for(D=t,m=t.child;m!==null;){for(g=D=m;D!==null;){switch(f=D,x=f.child,f.tag){case 0:case 11:case 14:case 15:Dr(4,f,f.return);break;case 1:Vn(f,f.return);var v=f.stateNode;if(typeof v.componentWillUnmount=="function"){r=f,n=f.return;try{e=r,v.props=e.memoizedProps,v.state=e.memoizedState,v.componentWillUnmount()}catch(y){ce(r,n,y)}}break;case 5:Vn(f,f.return);break;case 22:if(f.memoizedState!==null){Pc(g);continue}}x!==null?(x.return=f,D=x):Pc(g)}m=m.sibling}e:for(m=null,g=t;;){if(g.tag===5){if(m===null){m=g;try{s=g.stateNode,d?(i=s.style,typeof i.setProperty=="function"?i.setProperty("display","none","important"):i.display="none"):(o=g.stateNode,l=g.memoizedProps.style,a=l!=null&&l.hasOwnProperty("display")?l.display:null,o.style.display=Qc("display",a))}catch(y){ce(t,t.return,y)}}}else if(g.tag===6){if(m===null)try{g.stateNode.nodeValue=d?"":g.memoizedProps}catch(y){ce(t,t.return,y)}}else if((g.tag!==22&&g.tag!==23||g.memoizedState===null||g===t)&&g.child!==null){g.child.return=g,g=g.child;continue}if(g===t)break e;for(;g.sibling===null;){if(g.return===null||g.return===t)break e;m===g&&(m=null),g=g.return}m===g&&(m=null),g.sibling.return=g.return,g=g.sibling}}break;case 19:rt(e,t),ft(t),r&4&&Rc(t);break;case 21:break;default:rt(e,t),ft(t)}}function ft(t){var e=t.flags;if(e&2){try{e:{for(var n=t.return;n!==null;){if(kp(n)){var r=n;break e}n=n.return}throw Error(_(160))}switch(r.tag){case 5:var s=r.stateNode;r.flags&32&&(Fr(s,""),r.flags&=-33);var i=_c(t);Bo(t,i,s);break;case 3:case 4:var a=r.stateNode.containerInfo,o=_c(t);Fo(t,o,a);break;default:throw Error(_(161))}}catch(l){ce(t,t.return,l)}t.flags&=-3}e&4096&&(t.flags&=-4097)}function Fg(t,e,n){D=t,Np(t,e,n)}function Np(t,e,n){for(var r=(t.mode&1)!==0;D!==null;){var s=D,i=s.child;if(s.tag===22&&r){var a=s.memoizedState!==null||Gs;if(!a){var o=s.alternate,l=o!==null&&o.memoizedState!==null||Ae;o=Gs;var d=Ae;if(Gs=a,(Ae=l)&&!d)for(D=s;D!==null;)a=D,l=a.child,a.tag===22&&a.memoizedState!==null?zc(s):l!==null?(l.return=a,D=l):zc(s);for(;i!==null;)D=i,Np(i,e,n),i=i.sibling;D=s,Gs=o,Ae=d}Lc(t,e,n)}else(s.subtreeFlags&8772)!==0&&i!==null?(i.return=s,D=i):Lc(t,e,n)}}function Lc(t){for(;D!==null;){var e=D;if((e.flags&8772)!==0){var n=e.alternate;try{if((e.flags&8772)!==0)switch(e.tag){case 0:case 11:case 15:Ae||zi(5,e);break;case 1:var r=e.stateNode;if(e.flags&4&&!Ae)if(n===null)r.componentDidMount();else{var s=e.elementType===e.type?n.memoizedProps:st(e.type,n.memoizedProps);r.componentDidUpdate(s,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var i=e.updateQueue;i!==null&&bc(e,i,r);break;case 3:var a=e.updateQueue;if(a!==null){if(n=null,e.child!==null)switch(e.child.tag){case 5:n=e.child.stateNode;break;case 1:n=e.child.stateNode}bc(e,a,n)}break;case 5:var o=e.stateNode;if(n===null&&e.flags&4){n=o;var l=e.memoizedProps;switch(e.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&n.focus();break;case"img":l.src&&(n.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(e.memoizedState===null){var d=e.alternate;if(d!==null){var m=d.memoizedState;if(m!==null){var g=m.dehydrated;g!==null&&Hr(g)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(_(163))}Ae||e.flags&512&&Uo(e)}catch(f){ce(e,e.return,f)}}if(e===t){D=null;break}if(n=e.sibling,n!==null){n.return=e.return,D=n;break}D=e.return}}function Pc(t){for(;D!==null;){var e=D;if(e===t){D=null;break}var n=e.sibling;if(n!==null){n.return=e.return,D=n;break}D=e.return}}function zc(t){for(;D!==null;){var e=D;try{switch(e.tag){case 0:case 11:case 15:var n=e.return;try{zi(4,e)}catch(l){ce(e,n,l)}break;case 1:var r=e.stateNode;if(typeof r.componentDidMount=="function"){var s=e.return;try{r.componentDidMount()}catch(l){ce(e,s,l)}}var i=e.return;try{Uo(e)}catch(l){ce(e,i,l)}break;case 5:var a=e.return;try{Uo(e)}catch(l){ce(e,a,l)}}}catch(l){ce(e,e.return,l)}if(e===t){D=null;break}var o=e.sibling;if(o!==null){o.return=e.return,D=o;break}D=e.return}}var Bg=Math.ceil,ki=Tt.ReactCurrentDispatcher,Nl=Tt.ReactCurrentOwner,Je=Tt.ReactCurrentBatchConfig,K=0,xe=null,ge=null,ke=0,Ue=0,Hn=en(0),ve=0,ts=null,vn=0,Di=0,Ml=0,Or=null,Pe=null,Cl=0,rr=1/0,wt=null,Ei=!1,$o=null,Kt=null,Ws=!1,$t=null,Si=0,jr=0,Vo=null,ei=-1,ti=0;function Re(){return(K&6)!==0?fe():ei!==-1?ei:ei=fe()}function Yt(t){return(t.mode&1)===0?1:(K&2)!==0&&ke!==0?ke&-ke:Sg.transition!==null?(ti===0&&(ti=du()),ti):(t=ee,t!==0||(t=window.event,t=t===void 0?16:gu(t.type)),t)}function lt(t,e,n,r){if(50<jr)throw jr=0,Vo=null,Error(_(185));ns(t,n,r),((K&2)===0||t!==xe)&&(t===xe&&((K&2)===0&&(Di|=n),ve===4&&Ft(t,ke)),je(t,r),n===1&&K===0&&(e.mode&1)===0&&(rr=fe()+500,Ri&&tn()))}function je(t,e){var n=t.callbackNode;Mh(t,e);var r=oi(t,t===xe?ke:0);if(r===0)n!==null&&Vd(n),t.callbackNode=null,t.callbackPriority=0;else if(e=r&-r,t.callbackPriority!==e){if(n!=null&&Vd(n),e===1)t.tag===0?Eg(Dc.bind(null,t)):zu(Dc.bind(null,t)),yg(function(){(K&6)===0&&tn()}),n=null;else{switch(cu(r)){case 1:n=Zo;break;case 4:n=ou;break;case 16:n=ai;break;case 536870912:n=lu;break;default:n=ai}n=Lp(n,Mp.bind(null,t))}t.callbackPriority=e,t.callbackNode=n}}function Mp(t,e){if(ei=-1,ti=0,(K&6)!==0)throw Error(_(327));var n=t.callbackNode;if(Qn()&&t.callbackNode!==n)return null;var r=oi(t,t===xe?ke:0);if(r===0)return null;if((r&30)!==0||(r&t.expiredLanes)!==0||e)e=Ni(t,r);else{e=r;var s=K;K|=2;var i=Ap();(xe!==t||ke!==e)&&(wt=null,rr=fe()+500,fn(t,e));do try{Hg();break}catch(o){Cp(t,o)}while(!0);pl(),ki.current=i,K=s,ge!==null?e=0:(xe=null,ke=0,e=ve)}if(e!==0){if(e===2&&(s=go(t),s!==0&&(r=s,e=Ho(t,s))),e===1)throw n=ts,fn(t,0),Ft(t,r),je(t,fe()),n;if(e===6)Ft(t,r);else{if(s=t.current.alternate,(r&30)===0&&!$g(s)&&(e=Ni(t,r),e===2&&(i=go(t),i!==0&&(r=i,e=Ho(t,i))),e===1))throw n=ts,fn(t,0),Ft(t,r),je(t,fe()),n;switch(t.finishedWork=s,t.finishedLanes=r,e){case 0:case 1:throw Error(_(345));case 2:dn(t,Pe,wt);break;case 3:if(Ft(t,r),(r&130023424)===r&&(e=Cl+500-fe(),10<e)){if(oi(t,0)!==0)break;if(s=t.suspendedLanes,(s&r)!==r){Re(),t.pingedLanes|=t.suspendedLanes&s;break}t.timeoutHandle=So(dn.bind(null,t,Pe,wt),e);break}dn(t,Pe,wt);break;case 4:if(Ft(t,r),(r&4194240)===r)break;for(e=t.eventTimes,s=-1;0<r;){var a=31-ot(r);i=1<<a,a=e[a],a>s&&(s=a),r&=~i}if(r=s,r=fe()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Bg(r/1960))-r,10<r){t.timeoutHandle=So(dn.bind(null,t,Pe,wt),r);break}dn(t,Pe,wt);break;case 5:dn(t,Pe,wt);break;default:throw Error(_(329))}}}return je(t,fe()),t.callbackNode===n?Mp.bind(null,t):null}function Ho(t,e){var n=Or;return t.current.memoizedState.isDehydrated&&(fn(t,e).flags|=256),t=Ni(t,e),t!==2&&(e=Pe,Pe=n,e!==null&&Go(e)),t}function Go(t){Pe===null?Pe=t:Pe.push.apply(Pe,t)}function $g(t){for(var e=t;;){if(e.flags&16384){var n=e.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var s=n[r],i=s.getSnapshot;s=s.value;try{if(!dt(i(),s))return!1}catch{return!1}}}if(n=e.child,e.subtreeFlags&16384&&n!==null)n.return=e,e=n;else{if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return!0;e=e.return}e.sibling.return=e.return,e=e.sibling}}return!0}function Ft(t,e){for(e&=~Ml,e&=~Di,t.suspendedLanes|=e,t.pingedLanes&=~e,t=t.expirationTimes;0<e;){var n=31-ot(e),r=1<<n;t[n]=-1,e&=~r}}function Dc(t){if((K&6)!==0)throw Error(_(327));Qn();var e=oi(t,0);if((e&1)===0)return je(t,fe()),null;var n=Ni(t,e);if(t.tag!==0&&n===2){var r=go(t);r!==0&&(e=r,n=Ho(t,r))}if(n===1)throw n=ts,fn(t,0),Ft(t,e),je(t,fe()),n;if(n===6)throw Error(_(345));return t.finishedWork=t.current.alternate,t.finishedLanes=e,dn(t,Pe,wt),je(t,fe()),null}function Al(t,e){var n=K;K|=1;try{return t(e)}finally{K=n,K===0&&(rr=fe()+500,Ri&&tn())}}function yn(t){$t!==null&&$t.tag===0&&(K&6)===0&&Qn();var e=K;K|=1;var n=Je.transition,r=ee;try{if(Je.transition=null,ee=1,t)return t()}finally{ee=r,Je.transition=n,K=e,(K&6)===0&&tn()}}function Il(){Ue=Hn.current,se(Hn)}function fn(t,e){t.finishedWork=null,t.finishedLanes=0;var n=t.timeoutHandle;if(n!==-1&&(t.timeoutHandle=-1,vg(n)),ge!==null)for(n=ge.return;n!==null;){var r=n;switch(dl(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&pi();break;case 3:tr(),se(De),se(Ie),vl();break;case 5:bl(r);break;case 4:tr();break;case 13:se(oe);break;case 19:se(oe);break;case 10:fl(r.type._context);break;case 22:case 23:Il()}n=n.return}if(xe=t,ge=t=Qt(t.current,null),ke=Ue=e,ve=0,ts=null,Ml=Di=vn=0,Pe=Or=null,un!==null){for(e=0;e<un.length;e++)if(n=un[e],r=n.interleaved,r!==null){n.interleaved=null;var s=r.next,i=n.pending;if(i!==null){var a=i.next;i.next=s,r.next=a}n.pending=r}un=null}return t}function Cp(t,e){do{var n=ge;try{if(pl(),Xs.current=wi,xi){for(var r=le.memoizedState;r!==null;){var s=r.queue;s!==null&&(s.pending=null),r=r.next}xi=!1}if(bn=0,ye=be=le=null,zr=!1,Jr=0,Nl.current=null,n===null||n.return===null){ve=1,ts=e,ge=null;break}e:{var i=t,a=n.return,o=n,l=e;if(e=ke,o.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var d=l,m=o,g=m.tag;if((m.mode&1)===0&&(g===0||g===11||g===15)){var f=m.alternate;f?(m.updateQueue=f.updateQueue,m.memoizedState=f.memoizedState,m.lanes=f.lanes):(m.updateQueue=null,m.memoizedState=null)}var x=Ec(a);if(x!==null){x.flags&=-257,Sc(x,a,o,i,e),x.mode&1&&kc(i,d,e),e=x,l=d;var v=e.updateQueue;if(v===null){var y=new Set;y.add(l),e.updateQueue=y}else v.add(l);break e}else{if((e&1)===0){kc(i,d,e),Tl();break e}l=Error(_(426))}}else if(ie&&o.mode&1){var b=Ec(a);if(b!==null){(b.flags&65536)===0&&(b.flags|=256),Sc(b,a,o,i,e),cl(nr(l,o));break e}}i=l=nr(l,o),ve!==4&&(ve=2),Or===null?Or=[i]:Or.push(i),i=a;do{switch(i.tag){case 3:i.flags|=65536,e&=-e,i.lanes|=e;var p=cp(i,l,e);gc(i,p);break e;case 1:o=l;var c=i.type,u=i.stateNode;if((i.flags&128)===0&&(typeof c.getDerivedStateFromError=="function"||u!==null&&typeof u.componentDidCatch=="function"&&(Kt===null||!Kt.has(u)))){i.flags|=65536,e&=-e,i.lanes|=e;var h=up(i,o,e);gc(i,h);break e}}i=i.return}while(i!==null)}Tp(n)}catch(N){e=N,ge===n&&n!==null&&(ge=n=n.return);continue}break}while(!0)}function Ap(){var t=ki.current;return ki.current=wi,t===null?wi:t}function Tl(){(ve===0||ve===3||ve===2)&&(ve=4),xe===null||(vn&268435455)===0&&(Di&268435455)===0||Ft(xe,ke)}function Ni(t,e){var n=K;K|=2;var r=Ap();(xe!==t||ke!==e)&&(wt=null,fn(t,e));do try{Vg();break}catch(s){Cp(t,s)}while(!0);if(pl(),K=n,ki.current=r,ge!==null)throw Error(_(261));return xe=null,ke=0,ve}function Vg(){for(;ge!==null;)Ip(ge)}function Hg(){for(;ge!==null&&!bh();)Ip(ge)}function Ip(t){var e=Rp(t.alternate,t,Ue);t.memoizedProps=t.pendingProps,e===null?Tp(t):ge=e,Nl.current=null}function Tp(t){var e=t;do{var n=e.alternate;if(t=e.return,(e.flags&32768)===0){if(n=Dg(n,e,Ue),n!==null){ge=n;return}}else{if(n=Og(n,e),n!==null){n.flags&=32767,ge=n;return}if(t!==null)t.flags|=32768,t.subtreeFlags=0,t.deletions=null;else{ve=6,ge=null;return}}if(e=e.sibling,e!==null){ge=e;return}ge=e=t}while(e!==null);ve===0&&(ve=5)}function dn(t,e,n){var r=ee,s=Je.transition;try{Je.transition=null,ee=1,Gg(t,e,n,r)}finally{Je.transition=s,ee=r}return null}function Gg(t,e,n,r){do Qn();while($t!==null);if((K&6)!==0)throw Error(_(327));n=t.finishedWork;var s=t.finishedLanes;if(n===null)return null;if(t.finishedWork=null,t.finishedLanes=0,n===t.current)throw Error(_(177));t.callbackNode=null,t.callbackPriority=0;var i=n.lanes|n.childLanes;if(Ch(t,i),t===xe&&(ge=xe=null,ke=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||Ws||(Ws=!0,Lp(ai,function(){return Qn(),null})),i=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||i){i=Je.transition,Je.transition=null;var a=ee;ee=1;var o=K;K|=4,Nl.current=null,Ug(t,n),Sp(n,t),fg(ko),li=!!wo,ko=wo=null,t.current=n,Fg(n,t,s),vh(),K=o,ee=a,Je.transition=i}else t.current=n;if(Ws&&(Ws=!1,$t=t,Si=s),i=t.pendingLanes,i===0&&(Kt=null),wh(n.stateNode,r),je(t,fe()),e!==null)for(r=t.onRecoverableError,n=0;n<e.length;n++)s=e[n],r(s.value,{componentStack:s.stack,digest:s.digest});if(Ei)throw Ei=!1,t=$o,$o=null,t;return(Si&1)!==0&&t.tag!==0&&Qn(),i=t.pendingLanes,(i&1)!==0?t===Vo?jr++:(jr=0,Vo=t):jr=0,tn(),null}function Qn(){if($t!==null){var t=cu(Si),e=Je.transition,n=ee;try{if(Je.transition=null,ee=16>t?16:t,$t===null)var r=!1;else{if(t=$t,$t=null,Si=0,(K&6)!==0)throw Error(_(331));var s=K;for(K|=4,D=t.current;D!==null;){var i=D,a=i.child;if((D.flags&16)!==0){var o=i.deletions;if(o!==null){for(var l=0;l<o.length;l++){var d=o[l];for(D=d;D!==null;){var m=D;switch(m.tag){case 0:case 11:case 15:Dr(8,m,i)}var g=m.child;if(g!==null)g.return=m,D=g;else for(;D!==null;){m=D;var f=m.sibling,x=m.return;if(wp(m),m===d){D=null;break}if(f!==null){f.return=x,D=f;break}D=x}}}var v=i.alternate;if(v!==null){var y=v.child;if(y!==null){v.child=null;do{var b=y.sibling;y.sibling=null,y=b}while(y!==null)}}D=i}}if((i.subtreeFlags&2064)!==0&&a!==null)a.return=i,D=a;else e:for(;D!==null;){if(i=D,(i.flags&2048)!==0)switch(i.tag){case 0:case 11:case 15:Dr(9,i,i.return)}var p=i.sibling;if(p!==null){p.return=i.return,D=p;break e}D=i.return}}var c=t.current;for(D=c;D!==null;){a=D;var u=a.child;if((a.subtreeFlags&2064)!==0&&u!==null)u.return=a,D=u;else e:for(a=c;D!==null;){if(o=D,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:zi(9,o)}}catch(N){ce(o,o.return,N)}if(o===a){D=null;break e}var h=o.sibling;if(h!==null){h.return=o.return,D=h;break e}D=o.return}}if(K=s,tn(),gt&&typeof gt.onPostCommitFiberRoot=="function")try{gt.onPostCommitFiberRoot(Ci,t)}catch{}r=!0}return r}finally{ee=n,Je.transition=e}}return!1}function Oc(t,e,n){e=nr(n,e),e=cp(t,e,1),t=qt(t,e,1),e=Re(),t!==null&&(ns(t,1,e),je(t,e))}function ce(t,e,n){if(t.tag===3)Oc(t,t,n);else for(;e!==null;){if(e.tag===3){Oc(e,t,n);break}else if(e.tag===1){var r=e.stateNode;if(typeof e.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(Kt===null||!Kt.has(r))){t=nr(n,t),t=up(e,t,1),e=qt(e,t,1),t=Re(),e!==null&&(ns(e,1,t),je(e,t));break}}e=e.return}}function Wg(t,e,n){var r=t.pingCache;r!==null&&r.delete(e),e=Re(),t.pingedLanes|=t.suspendedLanes&n,xe===t&&(ke&n)===n&&(ve===4||ve===3&&(ke&130023424)===ke&&500>fe()-Cl?fn(t,0):Ml|=n),je(t,e)}function _p(t,e){e===0&&((t.mode&1)===0?e=1:(e=Rs,Rs<<=1,(Rs&130023424)===0&&(Rs=4194304)));var n=Re();t=At(t,e),t!==null&&(ns(t,e,n),je(t,n))}function qg(t){var e=t.memoizedState,n=0;e!==null&&(n=e.retryLane),_p(t,n)}function Kg(t,e){var n=0;switch(t.tag){case 13:var r=t.stateNode,s=t.memoizedState;s!==null&&(n=s.retryLane);break;case 19:r=t.stateNode;break;default:throw Error(_(314))}r!==null&&r.delete(e),_p(t,n)}var Rp;Rp=function(t,e,n){if(t!==null)if(t.memoizedProps!==e.pendingProps||De.current)ze=!0;else{if((t.lanes&n)===0&&(e.flags&128)===0)return ze=!1,zg(t,e,n);ze=(t.flags&131072)!==0}else ze=!1,ie&&(e.flags&1048576)!==0&&Du(e,hi,e.index);switch(e.lanes=0,e.tag){case 2:var r=e.type;Zs(t,e),t=e.pendingProps;var s=Jn(e,Ie.current);Yn(e,n),s=xl(null,e,r,t,s,n);var i=wl();return e.flags|=1,typeof s=="object"&&s!==null&&typeof s.render=="function"&&s.$$typeof===void 0?(e.tag=1,e.memoizedState=null,e.updateQueue=null,Oe(r)?(i=!0,fi(e)):i=!1,e.memoizedState=s.state!==null&&s.state!==void 0?s.state:null,hl(e),s.updater=Pi,e.stateNode=s,s._reactInternals=e,_o(e,r,t,n),e=Po(null,e,r,!0,i,n)):(e.tag=0,ie&&i&&ll(e),_e(null,e,s,n),e=e.child),e;case 16:r=e.elementType;e:{switch(Zs(t,e),t=e.pendingProps,s=r._init,r=s(r._payload),e.type=r,s=e.tag=Qg(r),t=st(r,t),s){case 0:e=Lo(null,e,r,t,n);break e;case 1:e=Cc(null,e,r,t,n);break e;case 11:e=Nc(null,e,r,t,n);break e;case 14:e=Mc(null,e,r,st(r.type,t),n);break e}throw Error(_(306,r,""))}return e;case 0:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:st(r,s),Lo(t,e,r,s,n);case 1:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:st(r,s),Cc(t,e,r,s,n);case 3:e:{if(hp(e),t===null)throw Error(_(387));r=e.pendingProps,i=e.memoizedState,s=i.element,$u(t,e),vi(e,r,null,n);var a=e.memoizedState;if(r=a.element,i.isDehydrated)if(i={element:r,isDehydrated:!1,cache:a.cache,pendingSuspenseBoundaries:a.pendingSuspenseBoundaries,transitions:a.transitions},e.updateQueue.baseState=i,e.memoizedState=i,e.flags&256){s=nr(Error(_(423)),e),e=Ac(t,e,r,n,s);break e}else if(r!==s){s=nr(Error(_(424)),e),e=Ac(t,e,r,n,s);break e}else for(Fe=Wt(e.stateNode.containerInfo.firstChild),Be=e,ie=!0,at=null,n=Fu(e,null,r,n),e.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(Zn(),r===s){e=It(t,e,n);break e}_e(t,e,r,n)}e=e.child}return e;case 5:return Vu(e),t===null&&Ao(e),r=e.type,s=e.pendingProps,i=t!==null?t.memoizedProps:null,a=s.children,Eo(r,s)?a=null:i!==null&&Eo(r,i)&&(e.flags|=32),mp(t,e),_e(t,e,a,n),e.child;case 6:return t===null&&Ao(e),null;case 13:return gp(t,e,n);case 4:return gl(e,e.stateNode.containerInfo),r=e.pendingProps,t===null?e.child=er(e,null,r,n):_e(t,e,r,n),e.child;case 11:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:st(r,s),Nc(t,e,r,s,n);case 7:return _e(t,e,e.pendingProps,n),e.child;case 8:return _e(t,e,e.pendingProps.children,n),e.child;case 12:return _e(t,e,e.pendingProps.children,n),e.child;case 10:e:{if(r=e.type._context,s=e.pendingProps,i=e.memoizedProps,a=s.value,ne(gi,r._currentValue),r._currentValue=a,i!==null)if(dt(i.value,a)){if(i.children===s.children&&!De.current){e=It(t,e,n);break e}}else for(i=e.child,i!==null&&(i.return=e);i!==null;){var o=i.dependencies;if(o!==null){a=i.child;for(var l=o.firstContext;l!==null;){if(l.context===r){if(i.tag===1){l=Nt(-1,n&-n),l.tag=2;var d=i.updateQueue;if(d!==null){d=d.shared;var m=d.pending;m===null?l.next=l:(l.next=m.next,m.next=l),d.pending=l}}i.lanes|=n,l=i.alternate,l!==null&&(l.lanes|=n),Io(i.return,n,e),o.lanes|=n;break}l=l.next}}else if(i.tag===10)a=i.type===e.type?null:i.child;else if(i.tag===18){if(a=i.return,a===null)throw Error(_(341));a.lanes|=n,o=a.alternate,o!==null&&(o.lanes|=n),Io(a,n,e),a=i.sibling}else a=i.child;if(a!==null)a.return=i;else for(a=i;a!==null;){if(a===e){a=null;break}if(i=a.sibling,i!==null){i.return=a.return,a=i;break}a=a.return}i=a}_e(t,e,s.children,n),e=e.child}return e;case 9:return s=e.type,r=e.pendingProps.children,Yn(e,n),s=Ze(s),r=r(s),e.flags|=1,_e(t,e,r,n),e.child;case 14:return r=e.type,s=st(r,e.pendingProps),s=st(r.type,s),Mc(t,e,r,s,n);case 15:return pp(t,e,e.type,e.pendingProps,n);case 17:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:st(r,s),Zs(t,e),e.tag=1,Oe(r)?(t=!0,fi(e)):t=!1,Yn(e,n),dp(e,r,s),_o(e,r,s,n),Po(null,e,r,!0,t,n);case 19:return bp(t,e,n);case 22:return fp(t,e,n)}throw Error(_(156,e.tag))};function Lp(t,e){return au(t,e)}function Yg(t,e,n,r){this.tag=t,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=e,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Xe(t,e,n,r){return new Yg(t,e,n,r)}function _l(t){return t=t.prototype,!(!t||!t.isReactComponent)}function Qg(t){if(typeof t=="function")return _l(t)?1:0;if(t!=null){if(t=t.$$typeof,t===Qo)return 11;if(t===Xo)return 14}return 2}function Qt(t,e){var n=t.alternate;return n===null?(n=Xe(t.tag,e,t.key,t.mode),n.elementType=t.elementType,n.type=t.type,n.stateNode=t.stateNode,n.alternate=t,t.alternate=n):(n.pendingProps=e,n.type=t.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=t.flags&14680064,n.childLanes=t.childLanes,n.lanes=t.lanes,n.child=t.child,n.memoizedProps=t.memoizedProps,n.memoizedState=t.memoizedState,n.updateQueue=t.updateQueue,e=t.dependencies,n.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext},n.sibling=t.sibling,n.index=t.index,n.ref=t.ref,n}function ni(t,e,n,r,s,i){var a=2;if(r=t,typeof t=="function")_l(t)&&(a=1);else if(typeof t=="string")a=5;else e:switch(t){case Pn:return mn(n.children,s,i,e);case Yo:a=8,s|=8;break;case eo:return t=Xe(12,n,e,s|2),t.elementType=eo,t.lanes=i,t;case to:return t=Xe(13,n,e,s),t.elementType=to,t.lanes=i,t;case no:return t=Xe(19,n,e,s),t.elementType=no,t.lanes=i,t;case Vc:return Oi(n,s,i,e);default:if(typeof t=="object"&&t!==null)switch(t.$$typeof){case Bc:a=10;break e;case $c:a=9;break e;case Qo:a=11;break e;case Xo:a=14;break e;case Ot:a=16,r=null;break e}throw Error(_(130,t==null?t:typeof t,""))}return e=Xe(a,n,e,s),e.elementType=t,e.type=r,e.lanes=i,e}function mn(t,e,n,r){return t=Xe(7,t,r,e),t.lanes=n,t}function Oi(t,e,n,r){return t=Xe(22,t,r,e),t.elementType=Vc,t.lanes=n,t.stateNode={isHidden:!1},t}function Xa(t,e,n){return t=Xe(6,t,null,e),t.lanes=n,t}function Ja(t,e,n){return e=Xe(4,t.children!==null?t.children:[],t.key,e),e.lanes=n,e.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},e}function Xg(t,e,n,r,s){this.tag=e,this.containerInfo=t,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=za(0),this.expirationTimes=za(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=za(0),this.identifierPrefix=r,this.onRecoverableError=s,this.mutableSourceEagerHydrationData=null}function Rl(t,e,n,r,s,i,a,o,l){return t=new Xg(t,e,n,o,l),e===1?(e=1,i===!0&&(e|=8)):e=0,i=Xe(3,null,null,e),t.current=i,i.stateNode=t,i.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},hl(i),t}function Jg(t,e,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Ln,key:r==null?null:""+r,children:t,containerInfo:e,implementation:n}}function Pp(t){if(!t)return Jt;t=t._reactInternals;e:{if(wn(t)!==t||t.tag!==1)throw Error(_(170));var e=t;do{switch(e.tag){case 3:e=e.stateNode.context;break e;case 1:if(Oe(e.type)){e=e.stateNode.__reactInternalMemoizedMergedChildContext;break e}}e=e.return}while(e!==null);throw Error(_(171))}if(t.tag===1){var n=t.type;if(Oe(n))return Pu(t,n,e)}return e}function zp(t,e,n,r,s,i,a,o,l){return t=Rl(n,r,!0,t,s,i,a,o,l),t.context=Pp(null),n=t.current,r=Re(),s=Yt(n),i=Nt(r,s),i.callback=e??null,qt(n,i,s),t.current.lanes=s,ns(t,s,r),je(t,r),t}function ji(t,e,n,r){var s=e.current,i=Re(),a=Yt(s);return n=Pp(n),e.context===null?e.context=n:e.pendingContext=n,e=Nt(i,a),e.payload={element:t},r=r===void 0?null:r,r!==null&&(e.callback=r),t=qt(s,e,a),t!==null&&(lt(t,s,a,i),Qs(t,s,a)),a}function Mi(t){if(t=t.current,!t.child)return null;switch(t.child.tag){case 5:return t.child.stateNode;default:return t.child.stateNode}}function jc(t,e){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var n=t.retryLane;t.retryLane=n!==0&&n<e?n:e}}function Ll(t,e){jc(t,e),(t=t.alternate)&&jc(t,e)}function Zg(){return null}var Dp=typeof reportError=="function"?reportError:function(t){console.error(t)};function Pl(t){this._internalRoot=t}Ui.prototype.render=Pl.prototype.render=function(t){var e=this._internalRoot;if(e===null)throw Error(_(409));ji(t,e,null,null)};Ui.prototype.unmount=Pl.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var e=t.containerInfo;yn(function(){ji(null,t,null,null)}),e[Ct]=null}};function Ui(t){this._internalRoot=t}Ui.prototype.unstable_scheduleHydration=function(t){if(t){var e=fu();t={blockedOn:null,target:t,priority:e};for(var n=0;n<Ut.length&&e!==0&&e<Ut[n].priority;n++);Ut.splice(n,0,t),n===0&&hu(t)}};function zl(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function Fi(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11&&(t.nodeType!==8||t.nodeValue!==" react-mount-point-unstable "))}function Uc(){}function e0(t,e,n,r,s){if(s){if(typeof r=="function"){var i=r;r=function(){var d=Mi(a);i.call(d)}}var a=zp(e,r,t,0,null,!1,!1,"",Uc);return t._reactRootContainer=a,t[Ct]=a.current,qr(t.nodeType===8?t.parentNode:t),yn(),a}for(;s=t.lastChild;)t.removeChild(s);if(typeof r=="function"){var o=r;r=function(){var d=Mi(l);o.call(d)}}var l=Rl(t,0,!1,null,null,!1,!1,"",Uc);return t._reactRootContainer=l,t[Ct]=l.current,qr(t.nodeType===8?t.parentNode:t),yn(function(){ji(e,l,n,r)}),l}function Bi(t,e,n,r,s){var i=n._reactRootContainer;if(i){var a=i;if(typeof s=="function"){var o=s;s=function(){var l=Mi(a);o.call(l)}}ji(e,a,t,s)}else a=e0(n,e,t,s,r);return Mi(a)}uu=function(t){switch(t.tag){case 3:var e=t.stateNode;if(e.current.memoizedState.isDehydrated){var n=Ar(e.pendingLanes);n!==0&&(el(e,n|1),je(e,fe()),(K&6)===0&&(rr=fe()+500,tn()))}break;case 13:yn(function(){var r=At(t,1);if(r!==null){var s=Re();lt(r,t,1,s)}}),Ll(t,1)}};tl=function(t){if(t.tag===13){var e=At(t,134217728);if(e!==null){var n=Re();lt(e,t,134217728,n)}Ll(t,134217728)}};pu=function(t){if(t.tag===13){var e=Yt(t),n=At(t,e);if(n!==null){var r=Re();lt(n,t,e,r)}Ll(t,e)}};fu=function(){return ee};mu=function(t,e){var n=ee;try{return ee=t,e()}finally{ee=n}};fo=function(t,e,n){switch(e){case"input":if(io(t,n),e=n.name,n.type==="radio"&&e!=null){for(n=t;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+e)+'][type="radio"]'),e=0;e<n.length;e++){var r=n[e];if(r!==t&&r.form===t.form){var s=_i(r);if(!s)throw Error(_(90));Gc(r),io(r,s)}}}break;case"textarea":qc(t,n);break;case"select":e=n.value,e!=null&&Gn(t,!!n.multiple,e,!1)}};eu=Al;tu=yn;var t0={usingClientEntryPoint:!1,Events:[ss,jn,_i,Jc,Zc,Al]},Sr={findFiberByHostInstance:cn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},n0={bundleType:Sr.bundleType,version:Sr.version,rendererPackageName:Sr.rendererPackageName,rendererConfig:Sr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Tt.ReactCurrentDispatcher,findHostInstanceByFiber:function(t){return t=su(t),t===null?null:t.stateNode},findFiberByHostInstance:Sr.findFiberByHostInstance||Zg,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(Nr=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Nr.isDisabled&&Nr.supportsFiber))try{Ci=Nr.inject(n0),gt=Nr}catch{}var Nr;He.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=t0;He.createPortal=function(t,e){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!zl(e))throw Error(_(200));return Jg(t,e,null,n)};He.createRoot=function(t,e){if(!zl(t))throw Error(_(299));var n=!1,r="",s=Dp;return e!=null&&(e.unstable_strictMode===!0&&(n=!0),e.identifierPrefix!==void 0&&(r=e.identifierPrefix),e.onRecoverableError!==void 0&&(s=e.onRecoverableError)),e=Rl(t,1,!1,null,null,n,!1,r,s),t[Ct]=e.current,qr(t.nodeType===8?t.parentNode:t),new Pl(e)};He.findDOMNode=function(t){if(t==null)return null;if(t.nodeType===1)return t;var e=t._reactInternals;if(e===void 0)throw typeof t.render=="function"?Error(_(188)):(t=Object.keys(t).join(","),Error(_(268,t)));return t=su(e),t=t===null?null:t.stateNode,t};He.flushSync=function(t){return yn(t)};He.hydrate=function(t,e,n){if(!Fi(e))throw Error(_(200));return Bi(null,t,e,!0,n)};He.hydrateRoot=function(t,e,n){if(!zl(t))throw Error(_(405));var r=n!=null&&n.hydratedSources||null,s=!1,i="",a=Dp;if(n!=null&&(n.unstable_strictMode===!0&&(s=!0),n.identifierPrefix!==void 0&&(i=n.identifierPrefix),n.onRecoverableError!==void 0&&(a=n.onRecoverableError)),e=zp(e,null,t,1,n??null,s,!1,i,a),t[Ct]=e.current,qr(t),r)for(t=0;t<r.length;t++)n=r[t],s=n._getVersion,s=s(n._source),e.mutableSourceEagerHydrationData==null?e.mutableSourceEagerHydrationData=[n,s]:e.mutableSourceEagerHydrationData.push(n,s);return new Ui(e)};He.render=function(t,e,n){if(!Fi(e))throw Error(_(200));return Bi(null,t,e,!1,n)};He.unmountComponentAtNode=function(t){if(!Fi(t))throw Error(_(40));return t._reactRootContainer?(yn(function(){Bi(null,null,t,!1,function(){t._reactRootContainer=null,t[Ct]=null})}),!0):!1};He.unstable_batchedUpdates=Al;He.unstable_renderSubtreeIntoContainer=function(t,e,n,r){if(!Fi(n))throw Error(_(200));if(t==null||t._reactInternals===void 0)throw Error(_(38));return Bi(t,e,n,!1,r)};He.version="18.3.1-next-f1338f8080-20240426"});var Fp=an((Z1,Up)=>{"use strict";E();function jp(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(jp)}catch(t){console.error(t)}}jp(),Up.exports=Op()});var $p=an(Dl=>{"use strict";E();var Bp=Fp();Dl.createRoot=Bp.createRoot,Dl.hydrateRoot=Bp.hydrateRoot;var tb});var r0,s0,E=od(()=>{r0=ld(wa(),1),s0=ld($p(),1);globalThis.React=r0;globalThis.ReactDOM=s0});var lf={};jm(lf,{Enumerations:()=>M,Forwarder:()=>cs,Input:()=>Qi,InputChannel:()=>Yi,Message:()=>us,Note:()=>Rt,Output:()=>or,OutputChannel:()=>Ki,Utilities:()=>L,WebMidi:()=>P});var nn,qi,M,Rt,L,Ki,or,cs,Yi,us,Qi,Hl,P,df=od(()=>{E();nn=class t{constructor(e=!1){this.eventMap={},this.eventsSuspended=e==!0}addListener(e,n,r={}){if(typeof e=="string"&&e.length<1||e instanceof String&&e.length<1||typeof e!="string"&&!(e instanceof String)&&e!==t.ANY_EVENT)throw new TypeError("The 'event' parameter must be a string or EventEmitter.ANY_EVENT.");if(typeof n!="function")throw new TypeError("The callback must be a function.");let s=new qi(e,this,n,r);return this.eventMap[e]||(this.eventMap[e]=[]),r.prepend?this.eventMap[e].unshift(s):this.eventMap[e].push(s),s}addOneTimeListener(e,n,r={}){r.remaining=1,this.addListener(e,n,r)}static get ANY_EVENT(){return Symbol.for("Any event")}hasListener(e,n){return e===void 0?this.eventMap[t.ANY_EVENT]&&this.eventMap[t.ANY_EVENT].length>0?!0:Object.entries(this.eventMap).some(([,r])=>r.length>0):this.eventMap[e]&&this.eventMap[e].length>0?n instanceof qi?this.eventMap[e].filter(s=>s===n).length>0:typeof n=="function"?this.eventMap[e].filter(s=>s.callback===n).length>0:n==null:!1}get eventNames(){return Object.keys(this.eventMap)}getListeners(e){return this.eventMap[e]||[]}suspendEvent(e){this.getListeners(e).forEach(n=>{n.suspended=!0})}unsuspendEvent(e){this.getListeners(e).forEach(n=>{n.suspended=!1})}getListenerCount(e){return this.getListeners(e).length}emit(e,...n){if(typeof e!="string"&&!(e instanceof String))throw new TypeError("The 'event' parameter must be a string.");if(this.eventsSuspended)return;let r=[],s=this.eventMap[t.ANY_EVENT]||[];return this.eventMap[e]&&(s=s.concat(this.eventMap[e])),s.forEach(i=>{if(i.suspended)return;let a=[...n];Array.isArray(i.arguments)&&(a=a.concat(i.arguments)),i.remaining>0&&(r.push(i.callback.apply(i.context,a)),i.count++),--i.remaining<1&&i.remove()}),r}removeListener(e,n,r={}){if(e===void 0){this.eventMap={};return}else if(!this.eventMap[e])return;let s=this.eventMap[e].filter(i=>n&&i.callback!==n||r.remaining&&r.remaining!==i.remaining||r.context&&r.context!==i.context);s.length?this.eventMap[e]=s:delete this.eventMap[e]}async waitFor(e,n={}){return n.duration=parseInt(n.duration),(isNaN(n.duration)||n.duration<=0)&&(n.duration=1/0),new Promise((r,s)=>{let i,a=this.addListener(e,()=>{clearTimeout(i),r()},{remaining:1});n.duration!==1/0&&(i=setTimeout(()=>{a.remove(),s("The duration expired before the event was emitted.")},n.duration))})}get eventCount(){return Object.keys(this.eventMap).length}},qi=class{constructor(e,n,r,s={}){if(typeof e!="string"&&!(e instanceof String)&&e!==nn.ANY_EVENT)throw new TypeError("The 'event' parameter must be a string or EventEmitter.ANY_EVENT.");if(!n)throw new ReferenceError("The 'target' parameter is mandatory.");if(typeof r!="function")throw new TypeError("The 'callback' must be a function.");s.arguments!==void 0&&!Array.isArray(s.arguments)&&(s.arguments=[s.arguments]),s=Object.assign({context:n,remaining:1/0,arguments:void 0,duration:1/0},s),s.duration!==1/0&&setTimeout(()=>this.remove(),s.duration),this.arguments=s.arguments,this.callback=r,this.context=s.context,this.count=0,this.event=e,this.remaining=parseInt(s.remaining)>=1?parseInt(s.remaining):1/0,this.suspended=!1,this.target=n}remove(){this.target.removeListener(this.event,this.callback,{context:this.context,remaining:this.remaining})}};M=class t{static get MIDI_CHANNEL_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MESSAGES enum has been deprecated. Use the Enumerations.CHANNEL_MESSAGES enum instead."),t.CHANNEL_MESSAGES}static get CHANNEL_MESSAGES(){return{noteoff:8,noteon:9,keyaftertouch:10,controlchange:11,programchange:12,channelaftertouch:13,pitchbend:14}}static get CHANNEL_NUMBERS(){return[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]}static get MIDI_CHANNEL_NUMBERS(){return this.validation&&console.warn("The MIDI_CHANNEL_NUMBERS array has been deprecated. Use the Enumerations.CHANNEL_NUMBERS array instead."),[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]}static get CHANNEL_MODE_MESSAGES(){return{allsoundoff:120,resetallcontrollers:121,localcontrol:122,allnotesoff:123,omnimodeoff:124,omnimodeon:125,monomodeon:126,polymodeon:127}}static get MIDI_CHANNEL_MODE_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MODE_MESSAGES enum has been deprecated. Use the Enumerations.CHANNEL_MODE_MESSAGES enum instead."),t.CHANNEL_MODE_MESSAGES}static get MIDI_CONTROL_CHANGE_MESSAGES(){return this.validation&&console.warn("The MIDI_CONTROL_CHANGE_MESSAGES enum has been deprecated. Use the Enumerations.CONTROL_CHANGE_MESSAGES array instead."),{bankselectcoarse:0,modulationwheelcoarse:1,breathcontrollercoarse:2,controller3:3,footcontrollercoarse:4,portamentotimecoarse:5,dataentrycoarse:6,volumecoarse:7,balancecoarse:8,controller9:9,pancoarse:10,expressioncoarse:11,effectcontrol1coarse:12,effectcontrol2coarse:13,controller14:14,controller15:15,generalpurposeslider1:16,generalpurposeslider2:17,generalpurposeslider3:18,generalpurposeslider4:19,controller20:20,controller21:21,controller22:22,controller23:23,controller24:24,controller25:25,controller26:26,controller27:27,controller28:28,controller29:29,controller30:30,controller31:31,bankselectfine:32,modulationwheelfine:33,breathcontrollerfine:34,controller35:35,footcontrollerfine:36,portamentotimefine:37,dataentryfine:38,volumefine:39,balancefine:40,controller41:41,panfine:42,expressionfine:43,effectcontrol1fine:44,effectcontrol2fine:45,controller46:46,controller47:47,controller48:48,controller49:49,controller50:50,controller51:51,controller52:52,controller53:53,controller54:54,controller55:55,controller56:56,controller57:57,controller58:58,controller59:59,controller60:60,controller61:61,controller62:62,controller63:63,holdpedal:64,portamento:65,sustenutopedal:66,softpedal:67,legatopedal:68,hold2pedal:69,soundvariation:70,resonance:71,soundreleasetime:72,soundattacktime:73,brightness:74,soundcontrol6:75,soundcontrol7:76,soundcontrol8:77,soundcontrol9:78,soundcontrol10:79,generalpurposebutton1:80,generalpurposebutton2:81,generalpurposebutton3:82,generalpurposebutton4:83,controller84:84,controller85:85,controller86:86,controller87:87,controller88:88,controller89:89,controller90:90,reverblevel:91,tremololevel:92,choruslevel:93,celestelevel:94,phaserlevel:95,databuttonincrement:96,databuttondecrement:97,nonregisteredparametercoarse:98,nonregisteredparameterfine:99,registeredparametercoarse:100,registeredparameterfine:101,controller102:102,controller103:103,controller104:104,controller105:105,controller106:106,controller107:107,controller108:108,controller109:109,controller110:110,controller111:111,controller112:112,controller113:113,controller114:114,controller115:115,controller116:116,controller117:117,controller118:118,controller119:119,allsoundoff:120,resetallcontrollers:121,localcontrol:122,allnotesoff:123,omnimodeoff:124,omnimodeon:125,monomodeon:126,polymodeon:127}}static get CONTROL_CHANGE_MESSAGES(){return[{number:0,name:"bankselectcoarse",description:"Bank Select (Coarse)",position:"msb"},{number:1,name:"modulationwheelcoarse",description:"Modulation Wheel (Coarse)",position:"msb"},{number:2,name:"breathcontrollercoarse",description:"Breath Controller (Coarse)",position:"msb"},{number:3,name:"controller3",description:"Undefined",position:"msb"},{number:4,name:"footcontrollercoarse",description:"Foot Controller (Coarse)",position:"msb"},{number:5,name:"portamentotimecoarse",description:"Portamento Time (Coarse)",position:"msb"},{number:6,name:"dataentrycoarse",description:"Data Entry (Coarse)",position:"msb"},{number:7,name:"volumecoarse",description:"Channel Volume (Coarse)",position:"msb"},{number:8,name:"balancecoarse",description:"Balance (Coarse)",position:"msb"},{number:9,name:"controller9",description:"Controller 9 (Coarse)",position:"msb"},{number:10,name:"pancoarse",description:"Pan (Coarse)",position:"msb"},{number:11,name:"expressioncoarse",description:"Expression Controller (Coarse)",position:"msb"},{number:12,name:"effectcontrol1coarse",description:"Effect Control 1 (Coarse)",position:"msb"},{number:13,name:"effectcontrol2coarse",description:"Effect Control 2 (Coarse)",position:"msb"},{number:14,name:"controller14",description:"Undefined",position:"msb"},{number:15,name:"controller15",description:"Undefined",position:"msb"},{number:16,name:"generalpurposecontroller1",description:"General Purpose Controller 1 (Coarse)",position:"msb"},{number:17,name:"generalpurposecontroller2",description:"General Purpose Controller 2 (Coarse)",position:"msb"},{number:18,name:"generalpurposecontroller3",description:"General Purpose Controller 3 (Coarse)",position:"msb"},{number:19,name:"generalpurposecontroller4",description:"General Purpose Controller 4 (Coarse)",position:"msb"},{number:20,name:"controller20",description:"Undefined",position:"msb"},{number:21,name:"controller21",description:"Undefined",position:"msb"},{number:22,name:"controller22",description:"Undefined",position:"msb"},{number:23,name:"controller23",description:"Undefined",position:"msb"},{number:24,name:"controller24",description:"Undefined",position:"msb"},{number:25,name:"controller25",description:"Undefined",position:"msb"},{number:26,name:"controller26",description:"Undefined",position:"msb"},{number:27,name:"controller27",description:"Undefined",position:"msb"},{number:28,name:"controller28",description:"Undefined",position:"msb"},{number:29,name:"controller29",description:"Undefined",position:"msb"},{number:30,name:"controller30",description:"Undefined",position:"msb"},{number:31,name:"controller31",description:"Undefined",position:"msb"},{number:32,name:"bankselectfine",description:"Bank Select (Fine)",position:"lsb"},{number:33,name:"modulationwheelfine",description:"Modulation Wheel (Fine)",position:"lsb"},{number:34,name:"breathcontrollerfine",description:"Breath Controller (Fine)",position:"lsb"},{number:35,name:"controller35",description:"Undefined",position:"lsb"},{number:36,name:"footcontrollerfine",description:"Foot Controller (Fine)",position:"lsb"},{number:37,name:"portamentotimefine",description:"Portamento Time (Fine)",position:"lsb"},{number:38,name:"dataentryfine",description:"Data Entry (Fine)",position:"lsb"},{number:39,name:"channelvolumefine",description:"Channel Volume (Fine)",position:"lsb"},{number:40,name:"balancefine",description:"Balance (Fine)",position:"lsb"},{number:41,name:"controller41",description:"Undefined",position:"lsb"},{number:42,name:"panfine",description:"Pan (Fine)",position:"lsb"},{number:43,name:"expressionfine",description:"Expression Controller (Fine)",position:"lsb"},{number:44,name:"effectcontrol1fine",description:"Effect control 1 (Fine)",position:"lsb"},{number:45,name:"effectcontrol2fine",description:"Effect control 2 (Fine)",position:"lsb"},{number:46,name:"controller46",description:"Undefined",position:"lsb"},{number:47,name:"controller47",description:"Undefined",position:"lsb"},{number:48,name:"controller48",description:"General Purpose Controller 1 (Fine)",position:"lsb"},{number:49,name:"controller49",description:"General Purpose Controller 2 (Fine)",position:"lsb"},{number:50,name:"controller50",description:"General Purpose Controller 3 (Fine)",position:"lsb"},{number:51,name:"controller51",description:"General Purpose Controller 4 (Fine)",position:"lsb"},{number:52,name:"controller52",description:"Undefined",position:"lsb"},{number:53,name:"controller53",description:"Undefined",position:"lsb"},{number:54,name:"controller54",description:"Undefined",position:"lsb"},{number:55,name:"controller55",description:"Undefined",position:"lsb"},{number:56,name:"controller56",description:"Undefined",position:"lsb"},{number:57,name:"controller57",description:"Undefined",position:"lsb"},{number:58,name:"controller58",description:"Undefined",position:"lsb"},{number:59,name:"controller59",description:"Undefined",position:"lsb"},{number:60,name:"controller60",description:"Undefined",position:"lsb"},{number:61,name:"controller61",description:"Undefined",position:"lsb"},{number:62,name:"controller62",description:"Undefined",position:"lsb"},{number:63,name:"controller63",description:"Undefined",position:"lsb"},{number:64,name:"damperpedal",description:"Damper Pedal On/Off"},{number:65,name:"portamento",description:"Portamento On/Off"},{number:66,name:"sostenuto",description:"Sostenuto On/Off"},{number:67,name:"softpedal",description:"Soft Pedal On/Off"},{number:68,name:"legatopedal",description:"Legato Pedal On/Off"},{number:69,name:"hold2",description:"Hold 2 On/Off"},{number:70,name:"soundvariation",description:"Sound Variation",position:"lsb"},{number:71,name:"resonance",description:"Resonance",position:"lsb"},{number:72,name:"releasetime",description:"Release Time",position:"lsb"},{number:73,name:"attacktime",description:"Attack Time",position:"lsb"},{number:74,name:"brightness",description:"Brightness",position:"lsb"},{number:75,name:"decaytime",description:"Decay Time",position:"lsb"},{number:76,name:"vibratorate",description:"Vibrato Rate",position:"lsb"},{number:77,name:"vibratodepth",description:"Vibrato Depth",position:"lsb"},{number:78,name:"vibratodelay",description:"Vibrato Delay",position:"lsb"},{number:79,name:"controller79",description:"Undefined",position:"lsb"},{number:80,name:"generalpurposecontroller5",description:"General Purpose Controller 5",position:"lsb"},{number:81,name:"generalpurposecontroller6",description:"General Purpose Controller 6",position:"lsb"},{number:82,name:"generalpurposecontroller7",description:"General Purpose Controller 7",position:"lsb"},{number:83,name:"generalpurposecontroller8",description:"General Purpose Controller 8",position:"lsb"},{number:84,name:"portamentocontrol",description:"Portamento Control",position:"lsb"},{number:85,name:"controller85",description:"Undefined"},{number:86,name:"controller86",description:"Undefined"},{number:87,name:"controller87",description:"Undefined"},{number:88,name:"highresolutionvelocityprefix",description:"High Resolution Velocity Prefix",position:"lsb"},{number:89,name:"controller89",description:"Undefined"},{number:90,name:"controller90",description:"Undefined"},{number:91,name:"effect1depth",description:"Effects 1 Depth (Reverb Send Level)"},{number:92,name:"effect2depth",description:"Effects 2 Depth"},{number:93,name:"effect3depth",description:"Effects 3 Depth (Chorus Send Level)"},{number:94,name:"effect4depth",description:"Effects 4 Depth"},{number:95,name:"effect5depth",description:"Effects 5 Depth"},{number:96,name:"dataincrement",description:"Data Increment"},{number:97,name:"datadecrement",description:"Data Decrement"},{number:98,name:"nonregisteredparameterfine",description:"Non-Registered Parameter Number (Fine)",position:"lsb"},{number:99,name:"nonregisteredparametercoarse",description:"Non-Registered Parameter Number (Coarse)",position:"msb"},{number:100,name:"registeredparameterfine",description:"Registered Parameter Number (Fine)",position:"lsb"},{number:101,name:"registeredparametercoarse",description:"Registered Parameter Number (Coarse)",position:"msb"},{number:102,name:"controller102",description:"Undefined"},{number:103,name:"controller103",description:"Undefined"},{number:104,name:"controller104",description:"Undefined"},{number:105,name:"controller105",description:"Undefined"},{number:106,name:"controller106",description:"Undefined"},{number:107,name:"controller107",description:"Undefined"},{number:108,name:"controller108",description:"Undefined"},{number:109,name:"controller109",description:"Undefined"},{number:110,name:"controller110",description:"Undefined"},{number:111,name:"controller111",description:"Undefined"},{number:112,name:"controller112",description:"Undefined"},{number:113,name:"controller113",description:"Undefined"},{number:114,name:"controller114",description:"Undefined"},{number:115,name:"controller115",description:"Undefined"},{number:116,name:"controller116",description:"Undefined"},{number:117,name:"controller117",description:"Undefined"},{number:118,name:"controller118",description:"Undefined"},{number:119,name:"controller119",description:"Undefined"},{number:120,name:"allsoundoff",description:"All Sound Off"},{number:121,name:"resetallcontrollers",description:"Reset All Controllers"},{number:122,name:"localcontrol",description:"Local Control On/Off"},{number:123,name:"allnotesoff",description:"All Notes Off"},{number:124,name:"omnimodeoff",description:"Omni Mode Off"},{number:125,name:"omnimodeon",description:"Omni Mode On"},{number:126,name:"monomodeon",description:"Mono Mode On"},{number:127,name:"polymodeon",description:"Poly Mode On"}]}static get REGISTERED_PARAMETERS(){return{pitchbendrange:[0,0],channelfinetuning:[0,1],channelcoarsetuning:[0,2],tuningprogram:[0,3],tuningbank:[0,4],modulationrange:[0,5],azimuthangle:[61,0],elevationangle:[61,1],gain:[61,2],distanceratio:[61,3],maximumdistance:[61,4],maximumdistancegain:[61,5],referencedistanceratio:[61,6],panspreadangle:[61,7],rollangle:[61,8]}}static get MIDI_REGISTERED_PARAMETERS(){return this.validation&&console.warn("The MIDI_REGISTERED_PARAMETERS enum has been deprecated. Use the Enumerations.REGISTERED_PARAMETERS enum instead."),t.MIDI_REGISTERED_PARAMETERS}static get SYSTEM_MESSAGES(){return{sysex:240,timecode:241,songposition:242,songselect:243,tunerequest:246,tuningrequest:246,sysexend:247,clock:248,start:250,continue:251,stop:252,activesensing:254,reset:255,midimessage:0,unknownsystemmessage:-1}}static get MIDI_SYSTEM_MESSAGES(){return this.validation&&console.warn("The MIDI_SYSTEM_MESSAGES enum has been deprecated. Use the Enumerations.SYSTEM_MESSAGES enum instead."),t.SYSTEM_MESSAGES}static get CHANNEL_EVENTS(){return["noteoff","controlchange","noteon","keyaftertouch","programchange","channelaftertouch","pitchbend","allnotesoff","allsoundoff","localcontrol","monomode","omnimode","resetallcontrollers","nrpn","nrpn-dataentrycoarse","nrpn-dataentryfine","nrpn-dataincrement","nrpn-datadecrement","rpn","rpn-dataentrycoarse","rpn-dataentryfine","rpn-dataincrement","rpn-datadecrement","nrpn-databuttonincrement","nrpn-databuttondecrement","rpn-databuttonincrement","rpn-databuttondecrement"]}};Rt=class{constructor(e,n={}){this.duration=P.defaults.note.duration,this.attack=P.defaults.note.attack,this.release=P.defaults.note.release,n.duration!=null&&(this.duration=n.duration),n.attack!=null&&(this.attack=n.attack),n.rawAttack!=null&&(this.attack=L.from7bitToFloat(n.rawAttack)),n.release!=null&&(this.release=n.release),n.rawRelease!=null&&(this.release=L.from7bitToFloat(n.rawRelease)),Number.isInteger(e)?this.identifier=L.toNoteIdentifier(e):this.identifier=e}get identifier(){return this._name+(this._accidental||"")+this._octave}set identifier(e){let n=L.getNoteDetails(e);if(P.validation&&!e)throw new Error("Invalid note identifier");this._name=n.name,this._accidental=n.accidental,this._octave=n.octave}get name(){return this._name}set name(e){if(P.validation&&(e=e.toUpperCase(),!["C","D","E","F","G","A","B"].includes(e)))throw new Error("Invalid name value");this._name=e}get accidental(){return this._accidental}set accidental(e){if(P.validation&&(e=e.toLowerCase(),!["#","##","b","bb"].includes(e)))throw new Error("Invalid accidental value");this._accidental=e}get octave(){return this._octave}set octave(e){if(P.validation&&(e=parseInt(e),isNaN(e)))throw new Error("Invalid octave value");this._octave=e}get duration(){return this._duration}set duration(e){if(P.validation&&(e=parseFloat(e),isNaN(e)||e===null||e<0))throw new RangeError("Invalid duration value.");this._duration=e}get attack(){return this._attack}set attack(e){if(P.validation&&(e=parseFloat(e),isNaN(e)||!(e>=0&&e<=1)))throw new RangeError("Invalid attack value.");this._attack=e}get release(){return this._release}set release(e){if(P.validation&&(e=parseFloat(e),isNaN(e)||!(e>=0&&e<=1)))throw new RangeError("Invalid release value.");this._release=e}get rawAttack(){return L.fromFloatTo7Bit(this._attack)}set rawAttack(e){this._attack=L.from7bitToFloat(e)}get rawRelease(){return L.fromFloatTo7Bit(this._release)}set rawRelease(e){this._release=L.from7bitToFloat(e)}get number(){return L.toNoteNumber(this.identifier)}getOffsetNumber(e=0,n=0){return P.validation&&(e=parseInt(e)||0,n=parseInt(n)||0),Math.min(Math.max(this.number+e*12+n,0),127)}};L=class{static toNoteNumber(e,n=0){if(n=n==null?0:parseInt(n),isNaN(n))throw new RangeError("Invalid 'octaveOffset' value");typeof e!="string"&&(e="");let r=this.getNoteDetails(e);if(!r)throw new TypeError("Invalid note identifier");let s={C:0,D:2,E:4,F:5,G:7,A:9,B:11},i=(r.octave+1+n)*12;if(i+=s[r.name],r.accidental&&(r.accidental.startsWith("b")?i-=r.accidental.length:i+=r.accidental.length),i<0||i>127)throw new RangeError("Invalid octaveOffset value");return i}static getNoteDetails(e){Number.isInteger(e)&&(e=this.toNoteIdentifier(e));let n=e.match(/^([CDEFGAB])(#{0,2}|b{0,2})(-?\d+)$/i);if(!n)throw new TypeError("Invalid note identifier");let r=n[1].toUpperCase(),s=parseInt(n[3]),i=n[2].toLowerCase();return i=i===""?void 0:i,{accidental:i,identifier:r+(i||"")+s,name:r,octave:s}}static sanitizeChannels(e){let n;if(P.validation){if(e==="all")n=["all"];else if(e==="none")return[]}return Array.isArray(e)?n=e:n=[e],n.indexOf("all")>-1&&(n=M.MIDI_CHANNEL_NUMBERS),n.map(function(r){return parseInt(r)}).filter(function(r){return r>=1&&r<=16})}static toTimestamp(e){let n=!1,r=parseFloat(e);return isNaN(r)?!1:(typeof e=="string"&&e.substring(0,1)==="+"?r>=0&&(n=P.time+r):r>=0&&(n=r),n)}static guessNoteNumber(e,n){n=parseInt(n)||0;let r=!1;if(Number.isInteger(e)&&e>=0&&e<=127)r=parseInt(e);else if(parseInt(e)>=0&&parseInt(e)<=127)r=parseInt(e);else if(typeof e=="string"||e instanceof String)try{r=this.toNoteNumber(e.trim(),n)}catch{return!1}return r}static toNoteIdentifier(e,n){if(e=parseInt(e),isNaN(e)||e<0||e>127)throw new RangeError("Invalid note number");if(n=n==null?0:parseInt(n),isNaN(n))throw new RangeError("Invalid octaveOffset value");let r=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],s=Math.floor(e/12-1)+n;return r[e%12]+s.toString()}static buildNote(e,n={}){if(n.octaveOffset=parseInt(n.octaveOffset)||0,e instanceof Rt)return e;let r=this.guessNoteNumber(e,n.octaveOffset);if(r===!1)throw new TypeError(`The input could not be parsed as a note (${e})`);return n.octaveOffset=void 0,new Rt(r,n)}static buildNoteArray(e,n={}){let r=[];return Array.isArray(e)||(e=[e]),e.forEach(s=>{r.push(this.buildNote(s,n))}),r}static from7bitToFloat(e){return e===1/0&&(e=127),e=parseInt(e)||0,Math.min(Math.max(e/127,0),1)}static fromFloatTo7Bit(e){return e===1/0&&(e=1),e=parseFloat(e)||0,Math.min(Math.max(Math.round(e*127),0),127)}static fromMsbLsbToFloat(e,n=0){P.validation&&(e=Math.min(Math.max(parseInt(e)||0,0),127),n=Math.min(Math.max(parseInt(n)||0,0),127));let r=((e<<7)+n)/16383;return Math.min(Math.max(r,0),1)}static fromFloatToMsbLsb(e){P.validation&&(e=Math.min(Math.max(parseFloat(e)||0,0),1));let n=Math.round(e*16383);return{msb:n>>7,lsb:n&127}}static offsetNumber(e,n=0,r=0){if(P.validation){if(e=parseInt(e),isNaN(e))throw new Error("Invalid note number");n=parseInt(n)||0,r=parseInt(r)||0}return Math.min(Math.max(e+n*12+r,0),127)}static getPropertyByValue(e,n){return Object.keys(e).find(r=>e[r]===n)}static getCcNameByNumber(e){if(!(P.validation&&(e=parseInt(e),!(e>=0&&e<=127))))return M.CONTROL_CHANGE_MESSAGES[e].name}static getCcNumberByName(e){let n=M.CONTROL_CHANGE_MESSAGES.find(r=>r.name===e);return n?n.number:M.MIDI_CONTROL_CHANGE_MESSAGES[e]}static getChannelModeByNumber(e){if(!(e>=120&&e<=127))return!1;for(let n in M.CHANNEL_MODE_MESSAGES)if(M.CHANNEL_MODE_MESSAGES.hasOwnProperty(n)&&e===M.CHANNEL_MODE_MESSAGES[n])return n;return!1}static get isNode(){return typeof process<"u"&&process.versions!=null&&process.versions.node!=null}static get isBrowser(){return typeof window<"u"&&typeof window.document<"u"}};Ki=class extends nn{constructor(e,n){super(),this._output=e,this._number=n,this._octaveOffset=0}destroy(){this._output=null,this._number=null,this._octaveOffset=0,this.removeListener()}send(e,n={time:0}){return this.output.send(e,n),this}sendKeyAftertouch(e,n,r={}){if(P.validation){if(r.useRawValue&&(r.rawValue=r.useRawValue),isNaN(parseFloat(n)))throw new RangeError("Invalid key aftertouch value.");if(r.rawValue){if(!(n>=0&&n<=127&&Number.isInteger(n)))throw new RangeError("Key aftertouch raw value must be an integer between 0 and 127.")}else if(!(n>=0&&n<=1))throw new RangeError("Key aftertouch value must be a float between 0 and 1.")}r.rawValue||(n=L.fromFloatTo7Bit(n));let s=P.octaveOffset+this.output.octaveOffset+this.octaveOffset;return Array.isArray(e)||(e=[e]),L.buildNoteArray(e).forEach(i=>{this.send([(M.CHANNEL_MESSAGES.keyaftertouch<<4)+(this.number-1),i.getOffsetNumber(s),n],{time:L.toTimestamp(r.time)})}),this}sendControlChange(e,n,r={}){if(typeof e=="string"&&(e=L.getCcNumberByName(e)),Array.isArray(n)||(n=[n]),P.validation){if(e===void 0)throw new TypeError("Control change must be identified with a valid name or an integer between 0 and 127.");if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new TypeError("Control change number must be an integer between 0 and 127.");if(n=n.map(s=>{let i=Math.min(Math.max(parseInt(s),0),127);if(isNaN(i))throw new TypeError("Values must be integers between 0 and 127");return i}),n.length===2&&e>=32)throw new TypeError("To use a value array, the controller must be between 0 and 31")}return n.forEach((s,i)=>{this.send([(M.CHANNEL_MESSAGES.controlchange<<4)+(this.number-1),e+i*32,n[i]],{time:L.toTimestamp(r.time)})}),this}_selectNonRegisteredParameter(e,n={}){return this.sendControlChange(99,e[0],n),this.sendControlChange(98,e[1],n),this}_deselectRegisteredParameter(e={}){return this.sendControlChange(101,127,e),this.sendControlChange(100,127,e),this}_deselectNonRegisteredParameter(e={}){return this.sendControlChange(101,127,e),this.sendControlChange(100,127,e),this}_selectRegisteredParameter(e,n={}){return this.sendControlChange(101,e[0],n),this.sendControlChange(100,e[1],n),this}_setCurrentParameter(e,n={}){return e=[].concat(e),this.sendControlChange(6,e[0],n),e.length<2?this:(this.sendControlChange(38,e[1],n),this)}sendRpnDecrement(e,n={}){if(Array.isArray(e)||(e=M.REGISTERED_PARAMETERS[e]),P.validation){if(e===void 0)throw new TypeError("The specified registered parameter is invalid.");let r=!1;if(Object.getOwnPropertyNames(M.REGISTERED_PARAMETERS).forEach(s=>{M.REGISTERED_PARAMETERS[s][0]===e[0]&&M.REGISTERED_PARAMETERS[s][1]===e[1]&&(r=!0)}),!r)throw new TypeError("The specified registered parameter is invalid.")}return this._selectRegisteredParameter(e,n),this.sendControlChange(97,0,n),this._deselectRegisteredParameter(n),this}sendRpnIncrement(e,n={}){if(Array.isArray(e)||(e=M.REGISTERED_PARAMETERS[e]),P.validation){if(e===void 0)throw new TypeError("The specified registered parameter is invalid.");let r=!1;if(Object.getOwnPropertyNames(M.REGISTERED_PARAMETERS).forEach(s=>{M.REGISTERED_PARAMETERS[s][0]===e[0]&&M.REGISTERED_PARAMETERS[s][1]===e[1]&&(r=!0)}),!r)throw new TypeError("The specified registered parameter is invalid.")}return this._selectRegisteredParameter(e,n),this.sendControlChange(96,0,n),this._deselectRegisteredParameter(n),this}playNote(e,n={}){this.sendNoteOn(e,n);let r=Array.isArray(e)?e:[e];for(let s of r)if(parseInt(s.duration)>0){let i={time:(L.toTimestamp(n.time)||P.time)+parseInt(s.duration),release:s.release,rawRelease:s.rawRelease};this.sendNoteOff(s,i)}else if(parseInt(n.duration)>0){let i={time:(L.toTimestamp(n.time)||P.time)+parseInt(n.duration),release:n.release,rawRelease:n.rawRelease};this.sendNoteOff(s,i)}return this}sendNoteOff(e,n={}){if(P.validation){if(n.rawRelease!=null&&!(n.rawRelease>=0&&n.rawRelease<=127))throw new RangeError("The 'rawRelease' option must be an integer between 0 and 127");if(n.release!=null&&!(n.release>=0&&n.release<=1))throw new RangeError("The 'release' option must be an number between 0 and 1");n.rawVelocity&&(n.rawRelease=n.velocity,console.warn("The 'rawVelocity' option is deprecated. Use 'rawRelease' instead.")),n.velocity&&(n.release=n.velocity,console.warn("The 'velocity' option is deprecated. Use 'attack' instead."))}let r=64;n.rawRelease!=null?r=n.rawRelease:isNaN(n.release)||(r=Math.round(n.release*127));let s=P.octaveOffset+this.output.octaveOffset+this.octaveOffset;return L.buildNoteArray(e,{rawRelease:parseInt(r)}).forEach(i=>{this.send([(M.CHANNEL_MESSAGES.noteoff<<4)+(this.number-1),i.getOffsetNumber(s),i.rawRelease],{time:L.toTimestamp(n.time)})}),this}stopNote(e,n={}){return this.sendNoteOff(e,n)}sendNoteOn(e,n={}){if(P.validation){if(n.rawAttack!=null&&!(n.rawAttack>=0&&n.rawAttack<=127))throw new RangeError("The 'rawAttack' option must be an integer between 0 and 127");if(n.attack!=null&&!(n.attack>=0&&n.attack<=1))throw new RangeError("The 'attack' option must be an number between 0 and 1");n.rawVelocity&&(n.rawAttack=n.velocity,n.rawRelease=n.release,console.warn("The 'rawVelocity' option is deprecated. Use 'rawAttack' or 'rawRelease'.")),n.velocity&&(n.attack=n.velocity,console.warn("The 'velocity' option is deprecated. Use 'attack' instead."))}let r=64;n.rawAttack!=null?r=n.rawAttack:isNaN(n.attack)||(r=Math.round(n.attack*127));let s=P.octaveOffset+this.output.octaveOffset+this.octaveOffset;return L.buildNoteArray(e,{rawAttack:r}).forEach(i=>{this.send([(M.CHANNEL_MESSAGES.noteon<<4)+(this.number-1),i.getOffsetNumber(s),i.rawAttack],{time:L.toTimestamp(n.time)})}),this}sendChannelMode(e,n=0,r={}){if(typeof e=="string"&&(e=M.CHANNEL_MODE_MESSAGES[e]),P.validation){if(e===void 0)throw new TypeError("Invalid channel mode message name or number.");if(isNaN(e)||!(e>=120&&e<=127))throw new TypeError("Invalid channel mode message number.");if(isNaN(parseInt(n))||n<0||n>127)throw new RangeError("Value must be an integer between 0 and 127.")}return this.send([(M.CHANNEL_MESSAGES.controlchange<<4)+(this.number-1),e,n],{time:L.toTimestamp(r.time)}),this}sendOmniMode(e,n={}){return e===void 0||e?this.sendChannelMode("omnimodeon",0,n):this.sendChannelMode("omnimodeoff",0,n),this}sendChannelAftertouch(e,n={}){if(P.validation){if(isNaN(parseFloat(e)))throw new RangeError("Invalid channel aftertouch value.");if(n.rawValue){if(!(e>=0&&e<=127&&Number.isInteger(e)))throw new RangeError("Channel aftertouch raw value must be an integer between 0 and 127.")}else if(!(e>=0&&e<=1))throw new RangeError("Channel aftertouch value must be a float between 0 and 1.")}return n.rawValue||(e=L.fromFloatTo7Bit(e)),this.send([(M.CHANNEL_MESSAGES.channelaftertouch<<4)+(this.number-1),Math.round(e)],{time:L.toTimestamp(n.time)}),this}sendMasterTuning(e,n={}){if(e=parseFloat(e)||0,P.validation&&!(e>-65&&e<64))throw new RangeError("The value must be a decimal number larger than -65 and smaller than 64.");let r=Math.floor(e)+64,s=e-Math.floor(e);s=Math.round((s+1)/2*16383);let i=s>>7&127,a=s&127;return this.sendRpnValue("channelcoarsetuning",r,n),this.sendRpnValue("channelfinetuning",[i,a],n),this}sendModulationRange(e,n,r={}){if(P.validation){if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new RangeError("The semitones value must be an integer between 0 and 127.");if(n!=null&&(!Number.isInteger(n)||!(n>=0&&n<=127)))throw new RangeError("If specified, the cents value must be an integer between 0 and 127.")}return n>=0&&n<=127||(n=0),this.sendRpnValue("modulationrange",[e,n],r),this}sendNrpnValue(e,n,r={}){if(n=[].concat(n),P.validation){if(!Array.isArray(e)||!Number.isInteger(e[0])||!Number.isInteger(e[1]))throw new TypeError("The specified NRPN is invalid.");if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The first byte of the NRPN must be between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The second byte of the NRPN must be between 0 and 127.");n.forEach(s=>{if(!(s>=0&&s<=127))throw new RangeError("The data bytes of the NRPN must be between 0 and 127.")})}return this._selectNonRegisteredParameter(e,r),this._setCurrentParameter(n,r),this._deselectNonRegisteredParameter(r),this}sendPitchBend(e,n={}){if(P.validation)if(n.rawValue&&Array.isArray(e)){if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The pitch bend MSB must be an integer between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The pitch bend LSB must be an integer between 0 and 127.")}else if(n.rawValue&&!Array.isArray(e)){if(!(e>=0&&e<=127))throw new RangeError("The pitch bend MSB must be an integer between 0 and 127.")}else{if(isNaN(e)||e===null)throw new RangeError("Invalid pitch bend value.");if(!(e>=-1&&e<=1))throw new RangeError("The pitch bend value must be a float between -1 and 1.")}let r=0,s=0;if(n.rawValue&&Array.isArray(e))r=e[0],s=e[1];else if(n.rawValue&&!Array.isArray(e))r=e;else{let i=L.fromFloatToMsbLsb((e+1)/2);r=i.msb,s=i.lsb}return this.send([(M.CHANNEL_MESSAGES.pitchbend<<4)+(this.number-1),s,r],{time:L.toTimestamp(n.time)}),this}sendPitchBendRange(e,n,r={}){if(P.validation){if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new RangeError("The semitones value must be an integer between 0 and 127.");if(!Number.isInteger(n)||!(n>=0&&n<=127))throw new RangeError("The cents value must be an integer between 0 and 127.")}return this.sendRpnValue("pitchbendrange",[e,n],r),this}sendProgramChange(e,n={}){if(e=parseInt(e)||0,P.validation&&!(e>=0&&e<=127))throw new RangeError("The program number must be between 0 and 127.");return this.send([(M.CHANNEL_MESSAGES.programchange<<4)+(this.number-1),e],{time:L.toTimestamp(n.time)}),this}sendRpnValue(e,n,r={}){if(Array.isArray(e)||(e=M.REGISTERED_PARAMETERS[e]),P.validation){if(!Number.isInteger(e[0])||!Number.isInteger(e[1]))throw new TypeError("The specified NRPN is invalid.");if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The first byte of the RPN must be between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The second byte of the RPN must be between 0 and 127.");[].concat(n).forEach(s=>{if(!(s>=0&&s<=127))throw new RangeError("The data bytes of the RPN must be between 0 and 127.")})}return this._selectRegisteredParameter(e,r),this._setCurrentParameter(n,r),this._deselectRegisteredParameter(r),this}sendTuningBank(e,n={}){if(P.validation&&(!Number.isInteger(e)||!(e>=0&&e<=127)))throw new RangeError("The tuning bank number must be between 0 and 127.");return this.sendRpnValue("tuningbank",e,n),this}sendTuningProgram(e,n={}){if(P.validation&&(!Number.isInteger(e)||!(e>=0&&e<=127)))throw new RangeError("The tuning program number must be between 0 and 127.");return this.sendRpnValue("tuningprogram",e,n),this}sendLocalControl(e,n={}){return e?this.sendChannelMode("localcontrol",127,n):this.sendChannelMode("localcontrol",0,n)}sendAllNotesOff(e={}){return this.sendChannelMode("allnotesoff",0,e)}sendAllSoundOff(e={}){return this.sendChannelMode("allsoundoff",0,e)}sendResetAllControllers(e={}){return this.sendChannelMode("resetallcontrollers",0,e)}sendPolyphonicMode(e,n={}){return e==="mono"?this.sendChannelMode("monomodeon",0,n):this.sendChannelMode("polymodeon",0,n)}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get output(){return this._output}get number(){return this._number}};or=class extends nn{constructor(e){super(),this._midiOutput=e,this._octaveOffset=0,this.channels=[];for(let n=1;n<=16;n++)this.channels[n]=new Ki(this,n);this._midiOutput.onstatechange=this._onStateChange.bind(this)}async destroy(){this.removeListener(),this.channels.forEach(e=>e.destroy()),this.channels=[],this._midiOutput&&(this._midiOutput.onstatechange=null),await this.close(),this._midiOutput=null}_onStateChange(e){let n={timestamp:P.time};e.port.connection==="open"?(n.type="opened",n.target=this,n.port=n.target,this.emit("opened",n)):e.port.connection==="closed"&&e.port.state==="connected"?(n.type="closed",n.target=this,n.port=n.target,this.emit("closed",n)):e.port.connection==="closed"&&e.port.state==="disconnected"?(n.type="disconnected",n.port={connection:e.port.connection,id:e.port.id,manufacturer:e.port.manufacturer,name:e.port.name,state:e.port.state,type:e.port.type},this.emit("disconnected",n)):e.port.connection==="pending"&&e.port.state==="disconnected"||console.warn("This statechange event was not caught:",e.port.connection,e.port.state)}async open(){try{return await this._midiOutput.open(),Promise.resolve(this)}catch(e){return Promise.reject(e)}}async close(){this._midiOutput?await this._midiOutput.close():await Promise.resolve()}send(e,n={time:0},r=0){if(e instanceof us&&(e=L.isNode?e.data:e.rawData),e instanceof Uint8Array&&L.isNode&&(e=Array.from(e)),P.validation){if(!Array.isArray(e)&&!(e instanceof Uint8Array)&&(e=[e],Array.isArray(n)&&(e=e.concat(n)),n=isNaN(r)?{time:0}:{time:r}),!(parseInt(e[0])>=128&&parseInt(e[0])<=255))throw new RangeError("The first byte (status) must be an integer between 128 and 255.");e.slice(1).forEach(s=>{if(s=parseInt(s),!(s>=0&&s<=255))throw new RangeError("Data bytes must be integers between 0 and 255.")}),n||(n={time:0})}return this._midiOutput.send(e,L.toTimestamp(n.time)),this}sendSysex(e,n=[],r={}){if(e=[].concat(e),n instanceof Uint8Array){let s=new Uint8Array(1+e.length+n.length+1);s[0]=M.SYSTEM_MESSAGES.sysex,s.set(Uint8Array.from(e),1),s.set(n,1+e.length),s[s.length-1]=M.SYSTEM_MESSAGES.sysexend,this.send(s,{time:r.time})}else{let s=e.concat(n,M.SYSTEM_MESSAGES.sysexend);this.send([M.SYSTEM_MESSAGES.sysex].concat(s),{time:r.time})}return this}clear(){return this._midiOutput.clear?this._midiOutput.clear():P.validation&&console.warn("The 'clear()' method has not yet been implemented in your environment."),this}sendTimecodeQuarterFrame(e,n={}){if(P.validation&&(e=parseInt(e),isNaN(e)||!(e>=0&&e<=127)))throw new RangeError("The value must be an integer between 0 and 127.");return this.send([M.SYSTEM_MESSAGES.timecode,e],{time:n.time}),this}sendSongPosition(e=0,n={}){e=Math.floor(e)||0;var r=e>>7&127,s=e&127;return this.send([M.SYSTEM_MESSAGES.songposition,r,s],{time:n.time}),this}sendSongSelect(e=0,n={}){if(P.validation&&(e=parseInt(e),isNaN(e)||!(e>=0&&e<=127)))throw new RangeError("The program value must be between 0 and 127");return this.send([M.SYSTEM_MESSAGES.songselect,e],{time:n.time}),this}sendTuneRequest(e={}){return this.send([M.SYSTEM_MESSAGES.tunerequest],{time:e.time}),this}sendClock(e={}){return this.send([M.SYSTEM_MESSAGES.clock],{time:e.time}),this}sendStart(e={}){return this.send([M.SYSTEM_MESSAGES.start],{time:e.time}),this}sendContinue(e={}){return this.send([M.SYSTEM_MESSAGES.continue],{time:e.time}),this}sendStop(e={}){return this.send([M.SYSTEM_MESSAGES.stop],{time:e.time}),this}sendActiveSensing(e={}){return this.send([M.SYSTEM_MESSAGES.activesensing],{time:e.time}),this}sendReset(e={}){return this.send([M.SYSTEM_MESSAGES.reset],{time:e.time}),this}sendTuningRequest(e={}){return P.validation&&console.warn("The sendTuningRequest() method has been deprecated. Use sendTuningRequest() instead."),this.sendTuneRequest(e)}sendKeyAftertouch(e,n,r={}){return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendKeyAftertouch(e,n,r)}),this}sendControlChange(e,n,r={},s={}){if(P.validation&&(Array.isArray(r)||Number.isInteger(r)||r==="all")){let i=r;r=s,r.channels=i,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)}return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(i=>{this.channels[i].sendControlChange(e,n,r)}),this}sendPitchBendRange(e=0,n=0,r={}){return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendPitchBendRange(e,n,r)}),this}setPitchBendRange(e=0,n=0,r="all",s={}){return P.validation&&(console.warn("The setPitchBendRange() method is deprecated. Use sendPitchBendRange() instead."),s.channels=r,s.channels==="all"&&(s.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendPitchBendRange(e,n,s)}sendRpnValue(e,n,r={}){return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendRpnValue(e,n,r)}),this}setRegisteredParameter(e,n=[],r="all",s={}){return P.validation&&(console.warn("The setRegisteredParameter() method is deprecated. Use sendRpnValue() instead."),s.channels=r,s.channels==="all"&&(s.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendRpnValue(e,n,s)}sendChannelAftertouch(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendChannelAftertouch(e,n)}),this}sendPitchBend(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendPitchBend(e,n)}),this}sendProgramChange(e=0,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendProgramChange(e,n)}),this}sendModulationRange(e,n,r={}){return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendModulationRange(e,n,r)}),this}setModulationRange(e=0,n=0,r="all",s={}){return P.validation&&(console.warn("The setModulationRange() method is deprecated. Use sendModulationRange() instead."),s.channels=r,s.channels==="all"&&(s.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendModulationRange(e,n,s)}sendMasterTuning(e,n={}){return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendMasterTuning(e,n)}),this}setMasterTuning(e,n={},r={}){return P.validation&&(console.warn("The setMasterTuning() method is deprecated. Use sendMasterTuning() instead."),r.channels=n,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendMasterTuning(e,r)}sendTuningProgram(e,n={}){return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendTuningProgram(e,n)}),this}setTuningProgram(e,n="all",r={}){return P.validation&&(console.warn("The setTuningProgram() method is deprecated. Use sendTuningProgram() instead."),r.channels=n,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendTuningProgram(e,r)}sendTuningBank(e=0,n={}){return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendTuningBank(e,n)}),this}setTuningBank(e,n="all",r={}){return P.validation&&(console.warn("The setTuningBank() method is deprecated. Use sendTuningBank() instead."),r.channels=n,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendTuningBank(e,r)}sendChannelMode(e,n=0,r={},s={}){if(P.validation&&(Array.isArray(r)||Number.isInteger(r)||r==="all")){let i=r;r=s,r.channels=i,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)}return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(i=>{this.channels[i].sendChannelMode(e,n,r)}),this}sendAllSoundOff(e={}){return e.channels==null&&(e.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(e.channels).forEach(n=>{this.channels[n].sendAllSoundOff(e)}),this}sendAllNotesOff(e={}){return e.channels==null&&(e.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(e.channels).forEach(n=>{this.channels[n].sendAllNotesOff(e)}),this}sendResetAllControllers(e={},n={}){if(P.validation&&(Array.isArray(e)||Number.isInteger(e)||e==="all")){let r=e;e=n,e.channels=r,e.channels==="all"&&(e.channels=M.MIDI_CHANNEL_NUMBERS)}return e.channels==null&&(e.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(e.channels).forEach(r=>{this.channels[r].sendResetAllControllers(e)}),this}sendPolyphonicMode(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendPolyphonicMode(e,n)}),this}sendLocalControl(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendLocalControl(e,n)}),this}sendOmniMode(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendOmniMode(e,n)}),this}sendNrpnValue(e,n,r={}){return r.channels==null&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendNrpnValue(e,n,r)}),this}setNonRegisteredParameter(e,n=[],r="all",s={}){return P.validation&&(console.warn("The setNonRegisteredParameter() method is deprecated. Use sendNrpnValue() instead."),s.channels=r,s.channels==="all"&&(s.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendNrpnValue(e,n,s)}sendRpnIncrement(e,n={}){return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendRpnIncrement(e,n)}),this}incrementRegisteredParameter(e,n="all",r={}){return P.validation&&(console.warn("The incrementRegisteredParameter() method is deprecated. Use sendRpnIncrement() instead."),r.channels=n,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendRpnIncrement(e,r)}sendRpnDecrement(e,n={}){return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendRpnDecrement(e,n)}),this}decrementRegisteredParameter(e,n="all",r={}){return P.validation&&(console.warn("The decrementRegisteredParameter() method is deprecated. Use sendRpnDecrement() instead."),r.channels=n,r.channels==="all"&&(r.channels=M.MIDI_CHANNEL_NUMBERS)),this.sendRpnDecrement(e,r)}sendNoteOff(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendNoteOff(e,n)}),this}stopNote(e,n){return this.sendNoteOff(e,n)}playNote(e,n={},r={}){if(P.validation&&(n.rawVelocity&&console.warn("The 'rawVelocity' option is deprecated. Use 'rawAttack' instead."),n.velocity&&console.warn("The 'velocity' option is deprecated. Use 'velocity' instead."),Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].playNote(e,n)}),this}sendNoteOn(e,n={},r={}){if(P.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=M.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendNoteOn(e,n)}),this}get name(){return this._midiOutput.name}get id(){return this._midiOutput.id}get connection(){return this._midiOutput.connection}get manufacturer(){return this._midiOutput.manufacturer}get state(){return this._midiOutput.state}get type(){return this._midiOutput.type}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}};cs=class{constructor(e=[],n={}){this.destinations=[],this.types=[...Object.keys(M.SYSTEM_MESSAGES),...Object.keys(M.CHANNEL_MESSAGES)],this.channels=M.MIDI_CHANNEL_NUMBERS,this.suspended=!1,Array.isArray(e)||(e=[e]),n.types&&!Array.isArray(n.types)&&(n.types=[n.types]),n.channels&&!Array.isArray(n.channels)&&(n.channels=[n.channels]),P.validation&&(e.forEach(r=>{if(!(r instanceof or))throw new TypeError("Destinations must be of type 'Output'.")}),n.types!==void 0&&n.types.forEach(r=>{if(!M.SYSTEM_MESSAGES.hasOwnProperty(r)&&!M.CHANNEL_MESSAGES.hasOwnProperty(r))throw new TypeError("Type must be a valid message type.")}),n.channels!==void 0&&n.channels.forEach(r=>{if(!M.MIDI_CHANNEL_NUMBERS.includes(r))throw new TypeError("MIDI channel must be between 1 and 16.")})),this.destinations=e,n.types&&(this.types=n.types),n.channels&&(this.channels=n.channels)}forward(e){this.suspended||this.types.includes(e.type)&&(e.channel&&!this.channels.includes(e.channel)||this.destinations.forEach(n=>{P.validation&&!(n instanceof or)||n.send(e)}))}};Yi=class extends nn{constructor(e,n){super(),this._input=e,this._number=n,this._octaveOffset=0,this._nrpnBuffer=[],this._rpnBuffer=[],this.parameterNumberEventsEnabled=!0,this.notesState=new Array(128).fill(!1)}destroy(){this._input=null,this._number=null,this._octaveOffset=0,this._nrpnBuffer=[],this.notesState=new Array(128).fill(!1),this.parameterNumberEventsEnabled=!1,this.removeListener()}_processMidiMessageEvent(e){let n=Object.assign({},e);n.port=this.input,n.target=this,n.type="midimessage",this.emit(n.type,n),this._parseEventForStandardMessages(n)}_parseEventForStandardMessages(e){let n=Object.assign({},e);n.type=n.message.type||"unknownmessage";let r=e.message.dataBytes[0],s=e.message.dataBytes[1];if(n.type==="noteoff"||n.type==="noteon"&&s===0)this.notesState[r]=!1,n.type="noteoff",n.note=new Rt(L.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+P.octaveOffset),{rawAttack:0,rawRelease:s}),n.value=L.from7bitToFloat(s),n.rawValue=s,n.velocity=n.note.release,n.rawVelocity=n.note.rawRelease;else if(n.type==="noteon")this.notesState[r]=!0,n.note=new Rt(L.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+P.octaveOffset),{rawAttack:s}),n.value=L.from7bitToFloat(s),n.rawValue=s,n.velocity=n.note.attack,n.rawVelocity=n.note.rawAttack;else if(n.type==="keyaftertouch")n.note=new Rt(L.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+P.octaveOffset)),n.value=L.from7bitToFloat(s),n.rawValue=s,n.identifier=n.note.identifier,n.key=n.note.number,n.rawKey=r;else if(n.type==="controlchange"){n.controller={number:r,name:M.CONTROL_CHANGE_MESSAGES[r].name,description:M.CONTROL_CHANGE_MESSAGES[r].description,position:M.CONTROL_CHANGE_MESSAGES[r].position},n.subtype=n.controller.name||"controller"+r,n.value=L.from7bitToFloat(s),n.rawValue=s;let i=Object.assign({},n);i.type=`${n.type}-controller${r}`,delete i.subtype,this.emit(i.type,i);let a=Object.assign({},n);a.type=`${n.type}-`+M.CONTROL_CHANGE_MESSAGES[r].name,delete a.subtype,a.type.indexOf("controller")!==0&&this.emit(a.type,a),n.message.dataBytes[0]>=120&&this._parseChannelModeMessage(n),this.parameterNumberEventsEnabled&&this._isRpnOrNrpnController(n.message.dataBytes[0])&&this._parseEventForParameterNumber(n)}else n.type==="programchange"?(n.value=r,n.rawValue=n.value):n.type==="channelaftertouch"?(n.value=L.from7bitToFloat(r),n.rawValue=r):n.type==="pitchbend"?(n.value=((s<<7)+r-8192)/8192,n.rawValue=(s<<7)+r):n.type="unknownmessage";this.emit(n.type,n)}_parseChannelModeMessage(e){let n=Object.assign({},e);n.type=n.controller.name,n.type==="localcontrol"&&(n.value=n.message.data[2]===127,n.rawValue=n.message.data[2]),n.type==="omnimodeon"?(n.type="omnimode",n.value=!0,n.rawValue=n.message.data[2]):n.type==="omnimodeoff"&&(n.type="omnimode",n.value=!1,n.rawValue=n.message.data[2]),n.type==="monomodeon"?(n.type="monomode",n.value=!0,n.rawValue=n.message.data[2]):n.type==="polymodeon"&&(n.type="monomode",n.value=!1,n.rawValue=n.message.data[2]),this.emit(n.type,n)}_parseEventForParameterNumber(e){let n=e.message.dataBytes[0],r=e.message.dataBytes[1];n===99||n===101?(this._nrpnBuffer=[],this._rpnBuffer=[],n===99?this._nrpnBuffer=[e.message]:r!==127&&(this._rpnBuffer=[e.message])):n===98||n===100?n===98?(this._rpnBuffer=[],this._nrpnBuffer.length===1?this._nrpnBuffer.push(e.message):this._nrpnBuffer=[]):(this._nrpnBuffer=[],this._rpnBuffer.length===1&&r!==127?this._rpnBuffer.push(e.message):this._rpnBuffer=[]):(n===6||n===38||n===96||n===97)&&(this._rpnBuffer.length===2?this._dispatchParameterNumberEvent("rpn",this._rpnBuffer[0].dataBytes[1],this._rpnBuffer[1].dataBytes[1],e):this._nrpnBuffer.length===2?this._dispatchParameterNumberEvent("nrpn",this._nrpnBuffer[0].dataBytes[1],this._nrpnBuffer[1].dataBytes[1],e):(this._nrpnBuffer=[],this._rpnBuffer=[]))}_isRpnOrNrpnController(e){return e===6||e===38||e===96||e===97||e===98||e===99||e===100||e===101}_dispatchParameterNumberEvent(e,n,r,s){e=e==="nrpn"?"nrpn":"rpn";let i={target:s.target,timestamp:s.timestamp,message:s.message,parameterMsb:n,parameterLsb:r,value:L.from7bitToFloat(s.message.dataBytes[1]),rawValue:s.message.dataBytes[1]};e==="rpn"?i.parameter=Object.keys(M.REGISTERED_PARAMETERS).find(l=>M.REGISTERED_PARAMETERS[l][0]===n&&M.REGISTERED_PARAMETERS[l][1]===r):i.parameter=(n<<7)+r;let a=M.CONTROL_CHANGE_MESSAGES[s.message.dataBytes[0]].name;i.type=`${e}-${a}`,this.emit(i.type,i);let o=Object.assign({},i);o.type==="nrpn-dataincrement"?o.type="nrpn-databuttonincrement":o.type==="nrpn-datadecrement"?o.type="nrpn-databuttondecrement":o.type==="rpn-dataincrement"?o.type="rpn-databuttonincrement":o.type==="rpn-datadecrement"&&(o.type="rpn-databuttondecrement"),this.emit(o.type,o),i.type=e,i.subtype=a,this.emit(i.type,i)}getChannelModeByNumber(e){return P.validation&&(console.warn("The 'getChannelModeByNumber()' method has been moved to the 'Utilities' class."),e=Math.floor(e)),L.getChannelModeByNumber(e)}getCcNameByNumber(e){if(P.validation&&(console.warn("The 'getCcNameByNumber()' method has been moved to the 'Utilities' class."),e=parseInt(e),!(e>=0&&e<=127)))throw new RangeError("Invalid control change number.");return L.getCcNameByNumber(e)}getNoteState(e){e instanceof Rt&&(e=e.identifier);let n=L.guessNoteNumber(e,P.octaveOffset+this.input.octaveOffset+this.octaveOffset);return this.notesState[n]}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get input(){return this._input}get number(){return this._number}get nrpnEventsEnabled(){return this.parameterNumberEventsEnabled}set nrpnEventsEnabled(e){this.validation&&(e=!!e),this.parameterNumberEventsEnabled=e}};us=class{constructor(e){this.rawData=e,this.data=Array.from(this.rawData),this.statusByte=this.rawData[0],this.rawDataBytes=this.rawData.slice(1),this.dataBytes=this.data.slice(1),this.isChannelMessage=!1,this.isSystemMessage=!1,this.command=void 0,this.channel=void 0,this.manufacturerId=void 0,this.type=void 0,this.statusByte<240?(this.isChannelMessage=!0,this.command=this.statusByte>>4,this.channel=(this.statusByte&15)+1):(this.isSystemMessage=!0,this.command=this.statusByte),this.isChannelMessage?this.type=L.getPropertyByValue(M.CHANNEL_MESSAGES,this.command):this.isSystemMessage&&(this.type=L.getPropertyByValue(M.SYSTEM_MESSAGES,this.command)),this.statusByte===M.SYSTEM_MESSAGES.sysex&&(this.dataBytes[0]===0?(this.manufacturerId=this.dataBytes.slice(0,3),this.dataBytes=this.dataBytes.slice(3,this.rawDataBytes.length-1),this.rawDataBytes=this.rawDataBytes.slice(3,this.rawDataBytes.length-1)):(this.manufacturerId=[this.dataBytes[0]],this.dataBytes=this.dataBytes.slice(1,this.dataBytes.length-1),this.rawDataBytes=this.rawDataBytes.slice(1,this.rawDataBytes.length-1)))}};Qi=class extends nn{constructor(e){super(),this._midiInput=e,this._octaveOffset=0,this.channels=[];for(let n=1;n<=16;n++)this.channels[n]=new Yi(this,n);this._forwarders=[],this._midiInput.onstatechange=this._onStateChange.bind(this),this._midiInput.onmidimessage=this._onMidiMessage.bind(this)}async destroy(){this.removeListener(),this.channels.forEach(e=>e.destroy()),this.channels=[],this._forwarders=[],this._midiInput&&(this._midiInput.onstatechange=null,this._midiInput.onmidimessage=null),await this.close(),this._midiInput=null}_onStateChange(e){let n={timestamp:P.time,target:this,port:this};e.port.connection==="open"?(n.type="opened",this.emit("opened",n)):e.port.connection==="closed"&&e.port.state==="connected"?(n.type="closed",this.emit("closed",n)):e.port.connection==="closed"&&e.port.state==="disconnected"?(n.type="disconnected",n.port={connection:e.port.connection,id:e.port.id,manufacturer:e.port.manufacturer,name:e.port.name,state:e.port.state,type:e.port.type},this.emit("disconnected",n)):e.port.connection==="pending"&&e.port.state==="disconnected"||console.warn("This statechange event was not caught: ",e.port.connection,e.port.state)}_onMidiMessage(e){let n=new us(e.data),r={port:this,target:this,message:n,timestamp:e.timeStamp,type:"midimessage",data:n.data,rawData:n.data,statusByte:n.data[0],dataBytes:n.dataBytes};this.emit("midimessage",r),n.isSystemMessage?this._parseEvent(r):n.isChannelMessage&&this.channels[n.channel]._processMidiMessageEvent(r),this._forwarders.forEach(s=>s.forward(n))}_parseEvent(e){let n=Object.assign({},e);n.type=n.message.type||"unknownmidimessage",n.type==="songselect"&&(n.song=e.data[1]+1,n.value=e.data[1],n.rawValue=n.value),this.emit(n.type,n)}async open(){try{await this._midiInput.open()}catch(e){return Promise.reject(e)}return Promise.resolve(this)}async close(){if(!this._midiInput)return Promise.resolve(this);try{await this._midiInput.close()}catch(e){return Promise.reject(e)}return Promise.resolve(this)}getChannelModeByNumber(){P.validation&&console.warn("The 'getChannelModeByNumber()' method has been moved to the 'Utilities' class.")}addListener(e,n,r={}){if(P.validation&&typeof r=="function"){let s=n!=null?[].concat(n):void 0;n=r,r={channels:s}}if(M.CHANNEL_EVENTS.includes(e)){r.channels===void 0&&(r.channels=M.MIDI_CHANNEL_NUMBERS);let s=[];return L.sanitizeChannels(r.channels).forEach(i=>{s.push(this.channels[i].addListener(e,n,r))}),s}else return super.addListener(e,n,r)}addOneTimeListener(e,n,r={}){return r.remaining=1,this.addListener(e,n,r)}on(e,n,r,s){return this.addListener(e,n,r,s)}hasListener(e,n,r={}){if(P.validation&&typeof r=="function"){let s=[].concat(n);n=r,r={channels:s}}return M.CHANNEL_EVENTS.includes(e)?(r.channels===void 0&&(r.channels=M.MIDI_CHANNEL_NUMBERS),L.sanitizeChannels(r.channels).every(s=>this.channels[s].hasListener(e,n))):super.hasListener(e,n)}removeListener(e,n,r={}){if(P.validation&&typeof r=="function"){let s=[].concat(n);n=r,r={channels:s}}if(r.channels===void 0&&(r.channels=M.MIDI_CHANNEL_NUMBERS),e==null)return L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s]&&this.channels[s].removeListener()}),super.removeListener();M.CHANNEL_EVENTS.includes(e)?L.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].removeListener(e,n,r)}):super.removeListener(e,n,r)}addForwarder(e,n={}){let r;return e instanceof cs?r=e:r=new cs(e,n),this._forwarders.push(r),r}removeForwarder(e){this._forwarders=this._forwarders.filter(n=>n!==e)}hasForwarder(e){return this._forwarders.includes(e)}get name(){return this._midiInput.name}get id(){return this._midiInput.id}get connection(){return this._midiInput.connection}get manufacturer(){return this._midiInput.manufacturer}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get state(){return this._midiInput.state}get type(){return this._midiInput.type}get nrpnEventsEnabled(){return P.validation&&console.warn("The 'nrpnEventsEnabled' property has been moved to the 'InputChannel' class."),!1}};Hl=class extends nn{constructor(){super(),this.defaults={note:{attack:L.from7bitToFloat(64),release:L.from7bitToFloat(64),duration:1/0}},this.interface=null,this.validation=!0,this._inputs=[],this._disconnectedInputs=[],this._outputs=[],this._disconnectedOutputs=[],this._stateChangeQueue=[],this._octaveOffset=0}async enable(e={},n=!1){if(L.isNode)try{window.navigator}catch{let o=await Object.getPrototypeOf(async function(){}).constructor(`
        let jzz = await import("jzz");
        return jzz.default;
        `)();global.navigator||(global.navigator={}),Object.assign(global.navigator,o)}if(this.validation=e.validation!==!1,this.validation&&(typeof e=="function"&&(e={callback:e,sysex:n}),n&&(e.sysex=!0)),this.enabled)return typeof e.callback=="function"&&e.callback(),Promise.resolve();let r={timestamp:this.time,target:this,type:"error",error:void 0},s={timestamp:this.time,target:this,type:"midiaccessgranted"},i={timestamp:this.time,target:this,type:"enabled"};try{typeof e.requestMIDIAccessFunction=="function"?this.interface=await e.requestMIDIAccessFunction({sysex:e.sysex,software:e.software}):this.interface=await navigator.requestMIDIAccess({sysex:e.sysex,software:e.software})}catch(a){return r.error=a,this.emit("error",r),typeof e.callback=="function"&&e.callback(a),Promise.reject(a)}this.emit("midiaccessgranted",s),this.interface.onstatechange=this._onInterfaceStateChange.bind(this);try{await this._updateInputsAndOutputs()}catch(a){return r.error=a,this.emit("error",r),typeof e.callback=="function"&&e.callback(a),Promise.reject(a)}return this.emit("enabled",i),typeof e.callback=="function"&&e.callback(),Promise.resolve(this)}async disable(){return this.interface&&(this.interface.onstatechange=void 0),this._destroyInputsAndOutputs().then(()=>{navigator&&typeof navigator.close=="function"&&navigator.close(),this.interface=null;let e={timestamp:this.time,target:this,type:"disabled"};this.emit("disabled",e),this.removeListener()})}getInputById(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return}if(n.disconnected){for(let r=0;r<this._disconnectedInputs.length;r++)if(this._disconnectedInputs[r]._midiInput&&this._disconnectedInputs[r].id===e.toString())return this._disconnectedInputs[r]}else for(let r=0;r<this.inputs.length;r++)if(this.inputs[r]._midiInput&&this.inputs[r].id===e.toString())return this.inputs[r]}getInputByName(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return;e=e.toString()}if(n.disconnected){for(let r=0;r<this._disconnectedInputs.length;r++)if(~this._disconnectedInputs[r].name.indexOf(e))return this._disconnectedInputs[r]}else for(let r=0;r<this.inputs.length;r++)if(~this.inputs[r].name.indexOf(e))return this.inputs[r]}getOutputByName(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return;e=e.toString()}if(n.disconnected){for(let r=0;r<this._disconnectedOutputs.length;r++)if(~this._disconnectedOutputs[r].name.indexOf(e))return this._disconnectedOutputs[r]}else for(let r=0;r<this.outputs.length;r++)if(~this.outputs[r].name.indexOf(e))return this.outputs[r]}getOutputById(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return}if(n.disconnected){for(let r=0;r<this._disconnectedOutputs.length;r++)if(this._disconnectedOutputs[r]._midiOutput&&this._disconnectedOutputs[r].id===e.toString())return this._disconnectedOutputs[r]}else for(let r=0;r<this.outputs.length;r++)if(this.outputs[r]._midiOutput&&this.outputs[r].id===e.toString())return this.outputs[r]}noteNameToNumber(e){return this.validation&&console.warn("The noteNameToNumber() method is deprecated. Use Utilities.toNoteNumber() instead."),L.toNoteNumber(e,this.octaveOffset)}getOctave(e){return this.validation&&(console.warn("The getOctave()is deprecated. Use Utilities.getNoteDetails() instead"),e=parseInt(e)),!isNaN(e)&&e>=0&&e<=127?L.getNoteDetails(L.offsetNumber(e,this.octaveOffset)).octave:!1}sanitizeChannels(e){return this.validation&&console.warn("The sanitizeChannels() method has been moved to the utilities class."),L.sanitizeChannels(e)}toMIDIChannels(e){return this.validation&&console.warn("The toMIDIChannels() method has been deprecated. Use Utilities.sanitizeChannels() instead."),L.sanitizeChannels(e)}guessNoteNumber(e){return this.validation&&console.warn("The guessNoteNumber() method has been deprecated. Use Utilities.guessNoteNumber() instead."),L.guessNoteNumber(e,this.octaveOffset)}getValidNoteArray(e,n={}){return this.validation&&console.warn("The getValidNoteArray() method has been moved to the Utilities.buildNoteArray()"),L.buildNoteArray(e,n)}convertToTimestamp(e){return this.validation&&console.warn("The convertToTimestamp() method has been moved to Utilities.toTimestamp()."),L.toTimestamp(e)}async _destroyInputsAndOutputs(){let e=[];return this.inputs.forEach(n=>e.push(n.destroy())),this.outputs.forEach(n=>e.push(n.destroy())),Promise.all(e).then(()=>{this._inputs=[],this._outputs=[]})}_onInterfaceStateChange(e){if(!this.enabled)return;this._updateInputsAndOutputs();let n={timestamp:e.timeStamp,type:e.port.state,target:this};if(e.port.state==="connected"&&e.port.connection==="open"){e.port.type==="output"?n.port=this.getOutputById(e.port.id):e.port.type==="input"&&(n.port=this.getInputById(e.port.id)),this.emit(e.port.state,n);let r=Object.assign({},n);r.type="portschanged",this.emit(r.type,r)}else if(e.port.state==="disconnected"&&e.port.connection==="pending"){e.port.type==="input"?n.port=this.getInputById(e.port.id,{disconnected:!0}):e.port.type==="output"&&(n.port=this.getOutputById(e.port.id,{disconnected:!0})),this.emit(e.port.state,n);let r=Object.assign({},n);r.type="portschanged",this.emit(r.type,r)}}async _updateInputsAndOutputs(){return Promise.all([this._updateInputs(),this._updateOutputs()])}async _updateInputs(){if(!this.interface)return;for(let n=this._inputs.length-1;n>=0;n--){let r=this._inputs[n];Array.from(this.interface.inputs.values()).find(i=>i===r._midiInput)||(this._disconnectedInputs.push(r),this._inputs.splice(n,1))}let e=[];return this.interface.inputs.forEach(n=>{if(!this._inputs.find(r=>r._midiInput===n)){let r=this._disconnectedInputs.find(s=>s._midiInput===n);r||(r=new Qi(n)),this._inputs.push(r),e.push(r.open())}}),Promise.all(e)}async _updateOutputs(){if(!this.interface)return;for(let n=this._outputs.length-1;n>=0;n--){let r=this._outputs[n];Array.from(this.interface.outputs.values()).find(i=>i===r._midiOutput)||(this._disconnectedOutputs.push(r),this._outputs.splice(n,1))}let e=[];return this.interface.outputs.forEach(n=>{if(!this._outputs.find(r=>r._midiOutput===n)){let r=this._disconnectedOutputs.find(s=>s._midiOutput===n);r||(r=new or(n)),this._outputs.push(r),e.push(r.open())}}),Promise.all(e)}get enabled(){return this.interface!==null}get inputs(){return this._inputs}get isNode(){return this.validation&&console.warn("WebMidi.isNode has been deprecated. Use Utilities.isNode instead."),L.isNode}get isBrowser(){return this.validation&&console.warn("WebMidi.isBrowser has been deprecated. Use Utilities.isBrowser instead."),L.isBrowser}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get outputs(){return this._outputs}get supported(){return typeof navigator<"u"&&!!navigator.requestMIDIAccess}get sysexEnabled(){return!!(this.interface&&this.interface.sysexEnabled)}get time(){return performance.now()}get version(){return"3.1.16"}get flavour(){return"esm"}get CHANNEL_EVENTS(){return this.validation&&console.warn("The CHANNEL_EVENTS enum has been moved to Enumerations.CHANNEL_EVENTS."),M.CHANNEL_EVENTS}get MIDI_SYSTEM_MESSAGES(){return this.validation&&console.warn("The MIDI_SYSTEM_MESSAGES enum has been moved to Enumerations.SYSTEM_MESSAGES."),M.SYSTEM_MESSAGES}get MIDI_CHANNEL_MODE_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MODE_MESSAGES enum has been moved to Enumerations.CHANNEL_MODE_MESSAGES."),M.CHANNEL_MODE_MESSAGES}get MIDI_CONTROL_CHANGE_MESSAGES(){return this.validation&&console.warn("The MIDI_CONTROL_CHANGE_MESSAGES enum has been replaced by the Enumerations.CONTROL_CHANGE_MESSAGES array."),M.MIDI_CONTROL_CHANGE_MESSAGES}get MIDI_REGISTERED_PARAMETER(){return this.validation&&console.warn("The MIDI_REGISTERED_PARAMETER enum has been moved to Enumerations.REGISTERED_PARAMETERS."),M.REGISTERED_PARAMETERS}get NOTES(){return this.validation&&console.warn("The NOTES enum has been deprecated."),["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]}},P=new Hl;P.constructor=null});E();var Vp=`/* Self-hosted suite fonts \u2014 Inter Tight \xB7 JetBrains Mono \xB7 Domine, all
   SIL OFL 1.1. Generated by gen-fonts.mjs from Google Fonts (latin subset,
   woff2). Import '@enkerli/ui/fonts.css' to give
   an app the designed type offline \u2014 no CDN, so it works under a strict CSP
   and in the plugin WebView. The families match the --es-font-* stacks in
   tokens.css. */
@font-face {
  font-family: 'Domine';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('./fonts/domine-400-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Domine';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('./fonts/domine-500-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Domine';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('./fonts/domine-600-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Inter Tight';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('./fonts/inter-tight-400-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Inter Tight';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('./fonts/inter-tight-500-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Inter Tight';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('./fonts/inter-tight-600-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'Inter Tight';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('./fonts/inter-tight-700-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('./fonts/jetbrains-mono-400-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('./fonts/jetbrains-mono-500-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('./fonts/jetbrains-mono-600-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`;var Hp=`/**
 * @enkerli/ui \u2014 design tokens v0.2: the "paper & ink" language.
 *
 * Codified from the suite's two most mature UIs rather than invented:
 * Vane (warm cream surfaces, warm dark counterpart, per-dimension accent
 * colors, Inter/JetBrains Mono, soft 20/14/10 radii) and DrawnQurve
 * (the same paper palette \u2014 its --paper-bg IS Vane's panel2 \u2014 plus serif
 * and hand display faces). See packages/ui/DESIGN.md.
 *
 * Theming: LIGHT IS THE DEFAULT design target; dark is a first-class
 * variant. Resolution order: [data-theme="light"|"dark"] wins; otherwise
 * the OS preference applies. theme.js provides the persisted toggle.
 *
 * Accessibility ground rules encoded here:
 *  - color is never the only channel (dimension dots pair with labels)
 *  - touch targets \u2265 44px on coarse pointers (controls scale up)
 *  - motion respects prefers-reduced-motion
 */

/* Fonts are loaded separately via '@enkerli/ui/fonts.css' (self-hosted, SIL
   OFL) \u2014 kept out of tokens.css so text-injected consumers don't runtime-fetch
   a bundler-relative @import. Each app imports fonts.css the way its build
   wants it (bundled url() for vite, injected text + dist/fonts for esbuild). */

:root {
  /* \u2500\u2500 Type \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-font-sans: "Inter Tight", Inter, -apple-system, BlinkMacSystemFont,
                  "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  --es-font-mono: "JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace;
  /* Optional display voices (DrawnQurve's flavor \u2014 opt-in per app) */
  --es-font-serif: "Domine", Georgia, "Iowan Old Style", serif;
  --es-font-hand: "Caveat", "Segoe Script", cursive;

  --es-text-xs: 0.6875rem;  /* 11px \u2014 dense plugin labels */
  --es-text-sm: 0.8125rem;  /* 13px */
  --es-text-md: 1rem;       /* 16px \u2014 body */
  --es-text-lg: 1.25rem;
  --es-text-xl: 1.5625rem;

  /* \u2500\u2500 Spacing \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-space-1: 0.25rem;
  --es-space-2: 0.5rem;
  --es-space-3: 0.75rem;
  --es-space-4: 1rem;
  --es-space-6: 1.5rem;
  --es-gap: 10px;

  /* \u2500\u2500 Shape (the Vane radii) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-radius-lg: 20px;
  --es-radius-md: 14px;
  --es-radius-sm: 10px;
  --es-shadow: 0 6px 22px rgba(28, 25, 20, 0.05);

  /* \u2500\u2500 Interaction \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-ctl-h: 32px;            /* control height; scales up on touch */
  --es-touch-target: 44px;
  --es-section-header: 28px;   /* collapsed-section header (PitchFold grammar) */
  --es-focus-ring: 3px solid var(--es-accent); /* one ring everywhere, as the plugin frame draws it */
  --es-focus-offset: 2px;

  /* \u2500\u2500 Motion \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-motion-fast: 120ms ease-out;
  --es-motion-base: 200ms ease-out;

  /* \u2500\u2500 Expressive-dimension semantics (Vane vocabulary, suite-wide;
        pairs with manifold's controller dimensions). Always pair the
        color with a label or dot \u2014 never color alone. \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-dim-breath: #4b86c7;   --es-dim-breath-tint: #dde8f4;
  --es-dim-expr: #2d9d8a;     --es-dim-expr-tint: #d6ebe6;
  --es-dim-pressure: #d28330; --es-dim-pressure-tint: #f4e3cf;
  --es-dim-slide: #a35bbf;    --es-dim-slide-tint: #ecdcf2;
  --es-dim-bend: #c39529;     --es-dim-bend-tint: #f1e6c3;
  --es-dim-vel: #7a4cff;

  /* \u2500\u2500 Pitch-class palette \u2014 the canonical Exquis "Chromeful" identity
        (Alex's hardware-validated scheme; provenance + derivation in
        tools/make-pc-palette.mjs). ONE hue per pc \u2014 C yellow, C\u266F purple,
        D green, D\u266F rose, E cyan, F orange, F\u266F blue, G spring, G\u266F magenta,
        A green, A\u266F red, B azure \u2014 expressed two ways:
         \xB7 --es-pc-pad-* : the EXACT vivid Exquis LED colours, for dark /
           pad surfaces, with --es-pc-pad-ink-* (black or white per pad,
           chosen for legibility exactly as the Exquis does).
         \xB7 --es-pc-* : the same hue tone-mapped to \u22653:1 (WCAG 1.4.11) on
           chips against the theme surfaces \u2014 this :root carries the light
           (paper) set; the dark blocks override. Hue is preserved; only
           lightness moves to satisfy contrast. \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  --es-pc-0: #919108;  --es-pc-1: #7f0df2;  --es-pc-2: #09a309;
  --es-pc-3: #f24060;  --es-pc-4: #089b9b;  --es-pc-5: #d7710c;
  --es-pc-6: #0d0df2;  --es-pc-7: #0ba05c;  --es-pc-8: #f20df2;
  --es-pc-9: #0ba236;  --es-pc-10: #f20d0d; --es-pc-11: #0d7ff2;
  /* exact Exquis pad colours (dark/LED surfaces) */
  --es-pc-pad-0: #f2f20d;  --es-pc-pad-1: #7f0df2;  --es-pc-pad-2: #0df20d;
  --es-pc-pad-3: #f24060;  --es-pc-pad-4: #0df2f2;  --es-pc-pad-5: #f27f0d;
  --es-pc-pad-6: #0d0df2;  --es-pc-pad-7: #40f2a0;  --es-pc-pad-8: #f20df2;
  --es-pc-pad-9: #0dbf40;  --es-pc-pad-10: #f20d0d; --es-pc-pad-11: #0d7ff2;
  /* per-pad ink (black/white, \u22654.4:1 on its pad) */
  --es-pc-pad-ink-0: #0d0d0d;  --es-pc-pad-ink-1: #ffffff;  --es-pc-pad-ink-2: #0d0d0d;
  --es-pc-pad-ink-3: #0d0d0d;  --es-pc-pad-ink-4: #0d0d0d;  --es-pc-pad-ink-5: #0d0d0d;
  --es-pc-pad-ink-6: #ffffff;  --es-pc-pad-ink-7: #0d0d0d;  --es-pc-pad-ink-8: #0d0d0d;
  --es-pc-pad-ink-9: #0d0d0d;  --es-pc-pad-ink-10: #000000; --es-pc-pad-ink-11: #0d0d0d;
  /* pad-ink-10 is true black: the A\u266F red is the dimmest pad, and #0d0d0d
     lands at 4.48:1 \u2014 a hair under AA small-text; #000 clears 4.8:1. */
}

/* \u2500\u2500 Paper (light) \u2014 the default design target \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
:root,
:root[data-theme="light"] {
  --es-bg: #f5f2eb;          /* paper */
  --es-bg-raised: #fcfbf7;   /* panel */
  --es-bg-sunken: #efebe2;   /* field / well */
  --es-fg: #2d2b27;          /* ink */
  --es-fg-2: #4b463e;
  --es-fg-muted: #6b665b;    /* \u22654.5:1 on bg, bg-raised AND bg-sunken (was
                                #736e62, which hit 4.26 on sunken \u2014 apps
                                legitimately put muted text on wells) */
  --es-fg-faint: #b3ac9e;    /* disabled ink ONLY (WCAG-exempt) \u2014 never for
                                content; replaces --vn-muted-2 / PAPER.ink30 */
  --es-border: #ddd6ca;      /* decorative \u2014 separation, not identification */
  --es-border-soft: #eae3d4;
  --es-border-strong: #9d8967; /* \u22653:1 \u2014 boundaries that identify a control */
  --es-accent: #2f66a5;      /* breath blue, deepened further (a11y pass):
                                usable as SMALL TEXT \u22654.5:1 on bg, raised and
                                sunken \u2014 links, chips, readouts \u2014 while white
                                text on it stays \u22654.5:1 and it stays \u22653:1 vs
                                paper as a focus ring (the graphic dim-breath
                                hue stays #4b86c7) */
  --es-accent-fg: #ffffff;
  --es-danger: #b3403a;        /* destructive actions; \u22653:1 on both surfaces */
  /* The dimension colours as INK: thin strokes and fills (a slider's fill, a meter's
     bar) need \u22653:1 on the sunken track, where the plain expression, pressure and bend
     colours fall to 2.8, 2.5 and 2.3. Same hues, darker. Dots and tints keep --es-dim-*. */
  --es-ink-breath: #4983c3;
  --es-ink-expr: #29907e;
  --es-ink-pressure: #b47029;
  --es-ink-slide: #a35bbf;
  --es-ink-bend: #a37d22;
  --es-ink-vel: #7a4cff;
  color-scheme: light;
}

/* \u2500\u2500 Warm dark \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --es-bg: #1a1814;
    --es-bg-raised: #221f1a;
    --es-bg-sunken: #14130f;
    --es-fg: #e8e1d2;
    --es-fg-2: #cfc7b5;
    --es-fg-muted: #908672;    /* \u22654.5:1 on bg and bg-raised */
    --es-fg-faint: #5f584a;    /* disabled ink ONLY (WCAG-exempt) */
    --es-border: #38332b;
    --es-border-soft: #2b2620;
    --es-border-strong: #736958; /* \u22653:1 \u2014 boundaries that identify a control */
    --es-accent: #6da3df;
    --es-accent-fg: #14130f;
    --es-danger: #cf6a5e;        /* destructive actions; \u22653:1 on both surfaces */
    /* the dimension inks: the plain dimension colours already pass on the dark surfaces */
    --es-ink-breath: var(--es-dim-breath);
    --es-ink-expr: var(--es-dim-expr);
    --es-ink-pressure: var(--es-dim-pressure);
    --es-ink-slide: var(--es-dim-slide);
    --es-ink-bend: var(--es-dim-bend);
    --es-ink-vel: var(--es-dim-vel);
    /* pc palette: the Exquis hues, kept vivid on the dark surfaces
       (only C\u266F and F\u266F lifted to clear the near-black). */
    --es-pc-0: #f2f20d;  --es-pc-1: #902ef4;  --es-pc-2: #0df20d;
    --es-pc-3: #f24060;  --es-pc-4: #0df2f2;  --es-pc-5: #f27f0d;
    --es-pc-6: #5151f6;  --es-pc-7: #40f2a0;  --es-pc-8: #f20df2;
    --es-pc-9: #0dbf40;  --es-pc-10: #f20d0d; --es-pc-11: #0d7ff2;
    --es-shadow: 0 6px 22px rgba(0, 0, 0, 0.28);
    color-scheme: dark;
  }
}

:root[data-theme="dark"] {
  --es-bg: #1a1814;
  --es-bg-raised: #221f1a;
  --es-bg-sunken: #14130f;
  --es-fg: #e8e1d2;
  --es-fg-2: #cfc7b5;
  --es-fg-muted: #908672;    /* \u22654.5:1 on bg and bg-raised */
  --es-fg-faint: #5f584a;    /* disabled ink ONLY (WCAG-exempt) */
  --es-border: #38332b;
  --es-border-soft: #2b2620;
  --es-border-strong: #736958; /* \u22653:1 \u2014 boundaries that identify a control */
  --es-accent: #6da3df;
  --es-accent-fg: #14130f;
  --es-danger: #cf6a5e;        /* destructive actions; \u22653:1 on both surfaces */
  /* the dimension inks: the plain dimension colours already pass on the dark surfaces */
  --es-ink-breath: var(--es-dim-breath);
  --es-ink-expr: var(--es-dim-expr);
  --es-ink-pressure: var(--es-dim-pressure);
  --es-ink-slide: var(--es-dim-slide);
  --es-ink-bend: var(--es-dim-bend);
  --es-ink-vel: var(--es-dim-vel);
  /* pc palette: the Exquis hues, kept vivid on the dark surfaces
     (only C\u266F and F\u266F lifted to clear the near-black). */
  --es-pc-0: #f2f20d;  --es-pc-1: #902ef4;  --es-pc-2: #0df20d;
  --es-pc-3: #f24060;  --es-pc-4: #0df2f2;  --es-pc-5: #f27f0d;
  --es-pc-6: #5151f6;  --es-pc-7: #40f2a0;  --es-pc-8: #f20df2;
  --es-pc-9: #0dbf40;  --es-pc-10: #f20d0d; --es-pc-11: #0d7ff2;
  --es-shadow: 0 6px 22px rgba(0, 0, 0, 0.28);
  color-scheme: dark;
}

/* \u2500\u2500 Touch scaling (the Vane --ctl-h pattern) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
@media (pointer: coarse) {
  :root {
    --es-ctl-h: 44px;
    --es-gap: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --es-motion-fast: 0ms;
    --es-motion-base: 0ms;
  }
}

/* \u2500\u2500 Display and play (prefs.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Each musicker's own choices, set once for the whole suite and put on
   <html> as data attributes. The defaults put no attribute on the page,
   so nothing here changes the look until someone chooses. One option,
   one dimension: none of these rules touches colour.                   */

/* Text size: scales everything sized in rem (all the --es-text-* steps). */
:root[data-es-text-size="large"]  { font-size: 112.5%; }
:root[data-es-text-size="larger"] { font-size: 125%; }

/* Spacing: Compact is what the Dense toggle did; Spacious keeps 44 px
   targets with a mouse too. The coarse-pointer 44 px rule above still
   holds under Compact, which never sets the control height. */
:root[data-es-spacing="compact"] {
  --es-gap: 6px;
  --es-section-header: 22px;
  --es-text-md: 0.875rem;
}
:root[data-es-spacing="spacious"] {
  --es-ctl-h: 44px;
  --es-gap: 14px;
  --es-section-header: 36px;
  --es-space-2: 0.625rem;
  --es-space-3: 1rem;
  --es-space-4: 1.25rem;
}

/* Motion: Reduced matches the device's reduce-motion setting; Still also
   stops every animation and transition outright. Apps that move things
   from code read motionLevel() so a playhead steps instead of gliding. */
:root[data-es-motion="reduced"],
:root[data-es-motion="still"] {
  --es-motion-fast: 0ms;
  --es-motion-base: 0ms;
}
:root[data-es-motion="reduced"] *,
:root[data-es-motion="reduced"] *::before,
:root[data-es-motion="reduced"] *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}
:root[data-es-motion="still"] *,
:root[data-es-motion="still"] *::before,
:root[data-es-motion="still"] *::after {
  animation: none !important;
  transition: none !important;
  scroll-behavior: auto !important;
}
`;var Gp=`/**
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
`;var Wp=`/* PitchFold: its layout. Colours, type and controls come from the suite's tokens and components. */
main.mtf-body { max-width: 84rem; }
.pf { display: grid; gap: var(--es-gap); font-size: 0.875rem; }
.pf p { margin: 0; }
.pf-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--es-gap); }
.pf-bar-end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--es-gap); margin-left: auto; }
.pf-main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 24rem); gap: var(--es-gap); align-items: start; }
.pf-main > * { min-width: 0; }
.pf-panel, .pf-set, .pf-editor { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
.pf-panel :is(h2, h3) { font-size: 1rem; }
.pf-shapes { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 24px 40px; }
.pf-ring svg { display: block; max-width: 100%; height: auto; }
.pf-grid { flex: 0 1 290px; min-width: 240px; }
.pf-setnum { width: 5.5em; }
.pf-editor { padding-top: 14px; border-top: 1px solid var(--es-border); }
/* Four across, as the plugin's pads have always been; the words are smaller than a chord's, since a scale's name is longer. */
.pf-pads .es-chords { grid-template-columns: repeat(4, minmax(0, 1fr)); font-size: 1rem; }
.pf-pads .es-chords > .es-chord { padding-inline: 10px; gap: 8px; }
.pf-pads .es-chord-key { width: 28px; height: 28px; font-size: 0.875rem; }

/* The browser's rings. Tone and a thicker edge say which wedges are in the set; the root has the accent. */
.pf-browser { display: grid; gap: 14px; }
.pf-rings { display: block; width: min(100%, 34rem, calc(100vh - 330px)); min-width: min(100%, 20rem); height: auto; margin-inline: auto; }
.pf-wedge { stroke: var(--es-border-strong); stroke-width: 1.5; cursor: pointer; }
.pf-faint { fill: var(--es-bg-sunken); }
.pf-soft { fill: var(--es-bg-raised); }
.pf-strong { fill: color-mix(in srgb, var(--es-fg) 22%, var(--es-bg-raised)); stroke: var(--es-fg-2); stroke-width: 2.5; }
.pf-root { fill: var(--es-accent); stroke: var(--es-accent); }
.pf-wedge[aria-pressed="true"]:not(.pf-root) { fill: var(--es-fg); stroke: var(--es-fg); }
.pf-wedge:hover { stroke: var(--es-fg); stroke-width: 4; }
.pf-rings .pf-wedge:is(:focus, :focus-visible) { outline: none; }
.pf-wedge:focus-visible { stroke: var(--es-accent); stroke-width: 9; paint-order: stroke; }
.pf-dot { fill: var(--es-bg-raised); stroke: var(--es-fg); stroke-width: 3; pointer-events: none; }
.pf-rings text { font: 500 30px var(--es-font-mono); fill: var(--es-fg); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.pf-rings .pf-now { font-weight: 700; text-decoration: underline; }
.pf-rings .pf-big { font-size: 40px; font-weight: 700; }
.pf-rings .pf-tag { paint-order: stroke; stroke: var(--es-bg-raised); stroke-width: 10px; }

@media (max-width: 560px) {
  .pf-pads .es-chords { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .pf-main { grid-template-columns: minmax(0, 1fr); }
  .pf-bar-end { margin-left: 0; }
}
`;E();E();var Fl="enkerli.prefs.v1",Vi="enkerli.theme",Ol="enkerli:prefs",ls=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Kp=Object.freeze(Object.fromEntries(Object.entries(ls).map(([t,e])=>[t,e[0]]))),os=()=>{try{return globalThis.localStorage??null}catch{return null}},as=null,Hi=null;function Bl(){try{let t=os();if(!t)return as?{...as}:{};let e=t.getItem(Fl),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return as?{...as}:{}}}function Yp(t){as={...t};try{os()?.setItem(Fl,JSON.stringify(t))}catch{}}function Qp(){try{let t=os(),e=t?t.getItem(Vi):Hi;return e==="light"||e==="dark"?e:null}catch{return Hi}}function d0(t){Hi=t==="light"||t==="dark"?t:null;try{Hi?os()?.setItem(Vi,t):os()?.removeItem(Vi)}catch{}}var jl=(()=>{try{let t=new URLSearchParams(globalThis.location?.search??"").get("theme");return t==="light"||t==="dark"?t:null}catch{return null}})(),$l=(t,e)=>ls[t]?.includes(e)??!1;function vt(){let t=Bl(),e={...Kp};for(let r of Object.keys(ls))$l(r,t[r])&&(e[r]=t[r]);let n=Qp();return n&&(e.colorScheme=n),jl&&(e.colorScheme=jl),e}function Gi(t={}){let e=Bl(),n={};for(let[s,i]of Object.entries(t))$l(s,i)&&(e[s]=i,n[s]=i);"colorScheme"in n&&(jl=null,d0(n.colorScheme)),Yp(e);let r=vt();return Ul(r),Jp(n),r}function Xp(){return Gi({...Kp})}function c0(){let t=Bl();if($l("colorScheme",t.colorScheme))return!1;let e=Qp();return e?(t.colorScheme=e,Yp(t),!0):!1}var u0=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function ds(t=vt()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:u0("(prefers-color-scheme: dark)")?"dark":"light"}function $i(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function Ul(t=vt(),e=globalThis.document?.documentElement){e&&($i(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),$i(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),$i(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),$i(e,"data-es-motion",t.motion==="system"?null:t.motion))}function Jp(t){try{globalThis.dispatchEvent?.(new CustomEvent(Ol,{detail:{...t}}))}catch{}}var qp=!1;function Zp(){c0(),Ul(),!(qp||typeof globalThis.addEventListener!="function")&&(qp=!0,globalThis.addEventListener("storage",t=>{t.key!==Fl&&t.key!==Vi&&t.key!==null||(Ul(),Jp(vt()))}))}function ef(t){let e=()=>t(vt());return globalThis.addEventListener?.(Ol,e),()=>globalThis.removeEventListener?.(Ol,e)}function Wi(){Zp()}E();function _t(){return typeof window<"u"&&typeof window.__JUCE__<"u"&&!!window.__JUCE__.backend}function ar(t,e){typeof window.__JUCE__<"u"&&window.__JUCE__.backend&&window.__JUCE__.backend.emitEvent(t,e)}function tf(t,e){typeof window.__JUCE__<"u"&&window.__JUCE__.backend&&window.__JUCE__.backend.addEventListener(t,e)}if(typeof window<"u"&&!window.__juceLogPatched){window.__juceLogPatched=!0;for(let t of["log","warn","error"]){let e=console[t].bind(console);console[t]=(...n)=>{e(...n);try{let r=n.map(s=>s==null?String(s):typeof s=="object"?(()=>{try{return JSON.stringify(s)}catch{return String(s)}})():String(s)).join(" ");ar("log",{level:t,msg:r})}catch{}}}}var Vl=[["pcsRoot","pcsRoot",t=>Math.round(t),t=>t/11],["pcsMask","pcsMask",t=>Math.round(t),t=>t/4095],["quantDir","quantDir",t=>Math.round(t),t=>t/3],["quantStrength","quantStrength",t=>t,t=>t],["outputLo","outputLo",t=>Math.round(t),t=>t/127],["outputHi","outputHi",t=>Math.round(t),t=>t/127],["useFlats","useFlats",t=>t>.5,t=>t?1:0],["timeGrid","timeGrid",t=>Math.round(t),t=>t/7],["timeStrength","timeStrength",t=>t,t=>t],["humanizeTime","humanizeTime",t=>t,t=>t/200],["humanizeVel","humanizeVel",t=>t,t=>t],["swing","swing",t=>t,t=>t],["lookAheadMs","lookAheadMs",t=>t,t=>t/500],["voiceMode","voiceMode",t=>Math.round(t),t=>t/4],["monoSelect","monoSelect",t=>Math.round(t),t=>t/3],["splitVoices","splitVoices",t=>Math.round(t),t=>(t-1)/3],["splitChannel","splitChannel",t=>Math.round(t),t=>(t-1)/15]];function nf(t){tf("stateSnapshot",e=>t({type:"stateSnapshot",snap:e})),tf("paramChange",({id:e,value:n})=>t({type:"paramChange",id:e,value:n})),ar("uiReady",{})}function rf(t,e){let n=Vl.find(([i])=>i===t);if(!n)return;let[,r,,s]=n;ar("setParam",{id:r,value:s(e)})}function sf(t){ar("selectPad",{pad:t})}function af(){ar("panic",{})}function of(t,e,n,r){ar("setPadData",{pad:t,mask:e,root:n,label:r})}E();E();var Xi=class{constructor(e,n=24){this.onTick=e;this.pulsesPerTick=n}pulses=0;tickCount=0;pulse(){++this.pulses>=this.pulsesPerTick&&(this.pulses=0,this.onTick(this.tickCount++))}reset(){this.pulses=0,this.tickCount=0}};function cf(t,e){let n=t??{};return{note:n.note?.number??0,velocity:e?n.note?.rawAttack??0:0,channel:n.message?.channel??1,on:e}}function p0(t){let e=t??{};return{controller:e.controller?.number??0,value:e.rawValue??Math.round((e.value??0)*127),channel:e.message?.channel??1}}function uf(t){let e=t??{};return{value:e.value??0,channel:e.message?.channel??1}}var Gl=class{constructor(e){this.wm=e}input=null;output=null;bindings=[];get enabled(){return this.wm.enabled}get inputs(){return this.wm.inputs.map(e=>({id:e.id,name:e.name}))}get outputs(){return this.wm.outputs.map(e=>({id:e.id,name:e.name}))}onPortsChanged(e){let n=()=>e();return this.wm.addListener("connected",n),this.wm.addListener("disconnected",n),()=>{this.wm.removeListener("connected",n),this.wm.removeListener("disconnected",n)}}selectInput(e){if(this.input)for(let[n,r]of this.bindings)this.input.removeListener(n,r);if(this.input=this.resolve(this.wm.inputs,e),this.input)for(let[n,r]of this.bindings)this.input.addListener(n,r)}selectOutput(e){this.output=this.resolve(this.wm.outputs,e)}onNoteIn(e){return this.bind(["noteon",n=>e(cf(n,!0))],["noteoff",n=>e(cf(n,!1))])}onControlChange(e){return this.bind(["controlchange",n=>e(p0(n))])}onPitchBend(e){return this.bind(["pitchbend",n=>e(uf(n))])}onChannelPressure(e){return this.bind(["channelaftertouch",n=>e(uf(n))])}onSysEx(e){return this.bind(["sysex",n=>{let r=n,s=r.message?.data??r.data;s&&e(s instanceof Uint8Array?s:Uint8Array.from(s))}])}onClock(e){return this.bind(["clock",()=>e()])}onTransport(e){return this.bind(["start",()=>e("start")],["stop",()=>e("stop")],["continue",()=>e("continue")])}sendNoteOn(e,n={}){this.output?.sendNoteOn(e,{rawAttack:n.velocity??100,channels:n.channel??1})}sendNoteOff(e,n={}){this.output?.sendNoteOff(e,{channels:n.channel??1})}sendCC(e,n,r={}){this.output?.sendControlChange(e,n,{channels:r.channel??1})}allNotesOff(e={}){this.output?.sendAllNotesOff({channels:e.channel??1})}sendSysEx(e){this.output?.send?.(e instanceof Uint8Array?[...e]:e)}dispose(){if(this.input)for(let[e,n]of this.bindings)this.input.removeListener(e,n);this.bindings=[]}bind(...e){if(this.bindings.push(...e),this.input)for(let[n,r]of e)this.input.addListener(n,r);return()=>{if(this.bindings=this.bindings.filter(n=>!e.includes(n)),this.input)for(let[n,r]of e)this.input.removeListener(n,r)}}resolve(e,n){return n==null?null:e.find(r=>r.id===n||r.name===n)??null}};async function Wl(t={}){let e=await Promise.resolve().then(()=>(df(),lf)),n=e.WebMidi??(e.default&&"enable"in e.default?e.default:void 0)??e.default?.WebMidi;if(!n)throw new Error("@enkerli/webmidi: could not locate the WebMidi export from 'webmidi'");return await n.enable({sysex:t.sysex??!1}),new Gl(n)}E();E();E();E();E();E();var Ji=["proggenie","midicurator","serpe","vane","drawnqurve","pitchfold","exquisite-fingerings","pickpcs","chord-dictionary","drums","rnd-companion","learner","consort","gloriarp","workspace","twirl","takeplayer","fieldwork","menagerie","cushion","trace","flue","clair","external"];var f0=["envelope","envelopeVersion","id","kind","format","formatVersion","title","app","savedAt","provenance"],Lb=[...f0,"creator","facets","tags","payload","payloadRef"];var pf="enkerli-suite",m0=1,h0=["scale","chord","progression","pattern","manifest","param","command","note","bar-plan"],bf=["ratio","percent","count","semitone","cents","pc","pc-mask","rhythm-mask","bpm","ms","hz","db","bool","enum"],ff=["set","report","observe"],mf=["kit","bass","keys"];var g0=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;function Ge(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function Kl(t){let e=[],n=r=>e.push(r);if(!Ge(t))return{ok:!1,errors:["message: not an object"]};if(t.protocol!==pf&&n(`protocol: must be "${pf}"`),(!Number.isInteger(t.v)||t.v<1)&&n("v: integer \u2265 1 required"),(typeof t.id!="string"||t.id.length<8)&&n("id: string \u2265 8 chars required"),Ji.includes(t.from)||n(`from: not in the app vocabulary (${String(t.from)})`),t.to!=="*"&&!Ji.includes(t.to)&&n(`to: "*" or an app id required (${String(t.to)})`),(typeof t.sentAt!="string"||!g0.test(t.sentAt))&&n("sentAt: absolute ISO 8601 required"),h0.includes(t.type)||n(`type: not a known message type (${String(t.type)})`),!Ge(t.body))n("body: object required");else{let r=t.body,s=(i,a)=>Number.isInteger(i)&&i>=0&&i<2**a;switch(t.type){case"scale":s(r.mask,12)||n("body.mask: 12-bit integer required (leftmost = LSB)"),r.root!==void 0&&!(Number.isInteger(r.root)&&r.root>=0&&r.root<=11)&&n("body.root: pitch class 0\u201311 required");break;case"chord":r.pcs!==void 0&&!s(r.pcs,12)&&n("body.pcs: 12-bit integer required"),r.notes!==void 0&&(!Array.isArray(r.notes)||r.notes.some(i=>!Number.isInteger(i)||i<0||i>127))&&n("body.notes: array of MIDI notes 0\u2013127 required"),r.pcs===void 0&&r.notes===void 0&&r.symbol===void 0&&n("body: chord needs at least one of pcs / notes / symbol");break;case"progression":Ge(r.prog)||n("body.prog: the canonical Progression object required");break;case"pattern":{if((!Number.isInteger(r.steps)||r.steps<1||r.steps>128)&&n("body.steps: integer 1\u2013128 required"),(!Number.isInteger(r.mask)||r.mask<0)&&n("body.mask: non-negative integer required (leftmost = LSB)"),r.lanes!==void 0){if(!Array.isArray(r.lanes)||r.lanes.length===0){n("body.lanes: non-empty array of lanes required when present");break}r.lanes.length>16&&n("body.lanes: at most 16 lanes"),r.lanes.forEach((a,o)=>{if(!Ge(a)){n(`body.lanes[${o}]: object required`);return}(!Number.isInteger(a.steps)||a.steps<1||a.steps>128)&&n(`body.lanes[${o}].steps: integer 1\u2013128 required`),(!Number.isInteger(a.mask)||a.mask<0)&&n(`body.lanes[${o}].mask: non-negative integer required`),a.accents!==void 0&&(!Number.isInteger(a.accents)||a.accents<0)&&n(`body.lanes[${o}].accents: non-negative integer mask required`),a.longs!==void 0&&(!Number.isInteger(a.longs)||a.longs<0)&&n(`body.lanes[${o}].longs: non-negative integer mask required`),a.lsRatio!==void 0&&(typeof a.lsRatio!="number"||!(a.lsRatio>0))&&n(`body.lanes[${o}].lsRatio: positive number required`),a.note!==void 0&&(!Number.isInteger(a.note)||a.note<0||a.note>127)&&n(`body.lanes[${o}].note: integer 0\u2013127 required`)});let i=r.lanes[0];Ge(i)&&(i.steps!==r.steps||i.mask!==r.mask)&&n("body.lanes[0] must match body.steps/body.mask \u2014 they describe the same lane")}break}case"manifest":y0(r,n);break;case"param":x0(r,n);break;case"command":(typeof r.name!="string"||r.name.length===0)&&n("body.name: non-empty command name required"),r.args!==void 0&&!Ge(r.args)&&n("body.args: object of named arguments required");break;case"note":(!Array.isArray(r.notes)||r.notes.length===0||r.notes.some(i=>!Number.isInteger(i)||i<0||i>127))&&n("body.notes: non-empty array of MIDI notes 0\u2013127 required"),r.velocity!==void 0&&!(Number.isInteger(r.velocity)&&r.velocity>=0&&r.velocity<=127)&&n("body.velocity: integer 0\u2013127 required"),r.channel!==void 0&&!(Number.isInteger(r.channel)&&r.channel>=1&&r.channel<=16)&&n("body.channel: integer 1\u201316 required"),r.gate!==void 0&&r.gate!=="on"&&r.gate!=="off"&&n('body.gate: "on" or "off" required'),r.durationMs!==void 0&&!(typeof r.durationMs=="number"&&r.durationMs>0)&&n("body.durationMs: positive number required"),r.env!==void 0&&!(Array.isArray(r.env)&&r.env.every(i=>typeof i=="object"&&i!==null&&typeof i.at=="number"&&typeof i.value=="number"))&&n("body.env: array of {at, value} numbers required"),r.glideMs!==void 0&&!(typeof r.glideMs=="number"&&r.glideMs>=0)&&n("body.glideMs: non-negative number required");break;case"bar-plan":b0(r,n);break}}return{ok:e.length===0,errors:e}}function b0(t,e){let n=i=>typeof i=="number"&&i>=0&&i<=1;t.v!==1&&e("body.v: 1 required"),(!Number.isInteger(t.bar)||t.bar<0)&&e("body.bar: integer \u2265 0 required");let r=t.steps,s=Number.isInteger(r)&&r>=1&&r<=64;if(s||e("body.steps: integer 1\u201364 required"),!Array.isArray(t.chords)||t.chords.length===0?e("body.chords: non-empty array required"):t.chords.forEach((i,a)=>{!Ge(i)||typeof i.symbol!="string"||i.symbol.length===0?e(`body.chords[${a}].symbol: non-empty string required`):(!Number.isInteger(i.step)||i.step<0||s&&i.step>=r)&&e(`body.chords[${a}].step: integer within the bar's steps required`)}),(typeof t.next!="string"||t.next.length===0)&&e("body.next: the next chord's symbol required"),(!Number.isInteger(t.seed)||t.seed<0||t.seed>4294967295)&&e("body.seed: integer 0\u20134294967295 required"),n(t.energy)||e("body.energy: number 0\u20131 required"),n(t.follow)||e("body.follow: number 0\u20131 required"),mf.includes(t.leader)||e(`body.leader: one of ${mf.join("|")} required`),typeof t.fill!="boolean"&&e("body.fill: boolean required"),!Ge(t.accents))e("body.accents: object of masks required");else for(let[i,a]of Object.entries(t.accents))(!Number.isInteger(a)||a<0||s&&a>=2**r)&&e(`body.accents.${i}: mask over the bar's steps required (leftmost = LSB)`);t.phrase!==void 0&&!(Ge(t.phrase)&&Number.isInteger(t.phrase.at)&&Number.isInteger(t.phrase.of)&&t.phrase.of>=1&&t.phrase.at>=0&&t.phrase.at<t.phrase.of)&&e("body.phrase: {at, of} with 0 \u2264 at < of required"),t.style!==void 0&&typeof t.style!="string"&&e("body.style: string required")}var v0=new Set(bf);function hf(t,e,n,r){if(!Ge(t)){n(`${e}: object required`);return}(typeof t[r]!="string"||t[r].length===0)&&n(`${e}.${r}: non-empty string required`),r==="id"&&t.label!==void 0&&typeof t.label!="string"&&n(`${e}.label: string required`),v0.has(t.unit)||n(`${e}.unit: one of ${bf.join("|")} required (${String(t.unit)})`);let s=["min","max","default"];for(let i of s)(typeof t[i]!="number"||!Number.isFinite(t[i]))&&n(`${e}.${i}: finite number required`);typeof t.min=="number"&&typeof t.max=="number"&&t.min>t.max&&n(`${e}: min must be \u2264 max`),typeof t.default=="number"&&typeof t.min=="number"&&typeof t.max=="number"&&(t.default<t.min||t.default>t.max)&&n(`${e}.default: must be within [min, max]`),t.step!==void 0&&(typeof t.step!="number"||t.step<=0)&&n(`${e}.step: positive number required`),t.scale!==void 0&&t.scale!=="linear"&&t.scale!=="log"&&n(`${e}.scale: "linear" or "log" required`),t.scale==="log"&&typeof t.min=="number"&&t.min<=0&&n(`${e}: log scale requires min > 0`),t.unit==="enum"&&(!Array.isArray(t.values)||t.values.length===0)&&n(`${e}: enum unit requires a non-empty values[]`)}function y0(t,e){if(Ji.includes(t.app)||e(`body.app: not in the app vocabulary (${String(t.app)})`),(!Number.isInteger(t.v)||t.v<1)&&e("body.v: integer \u2265 1 required"),!Array.isArray(t.params))e("body.params: array required");else{let n=new Set;t.params.forEach((r,s)=>{hf(r,`body.params[${s}]`,e,"id");let i=Ge(r)?r.id:void 0;typeof i=="string"&&(n.has(i)&&e(`body.params[${s}].id: duplicate "${i}"`),n.add(i))})}Array.isArray(t.commands)?t.commands.forEach((n,r)=>{if(!Ge(n)){e(`body.commands[${r}]: object required`);return}(typeof n.name!="string"||n.name.length===0)&&e(`body.commands[${r}].name: non-empty string required`),typeof n.label!="string"&&e(`body.commands[${r}].label: string required`),n.args!==void 0&&(Array.isArray(n.args)?n.args.forEach((s,i)=>hf(s,`body.commands[${r}].args[${i}]`,e,"id")):e(`body.commands[${r}].args: array required`))}):e("body.commands: array required")}function x0(t,e){t.mode!==void 0&&!ff.includes(t.mode)&&e(`body.mode: one of ${ff.join("|")} required`);let n=t.id!==void 0,r=t.params!==void 0;n===r&&e("body: exactly one of single (id+value) or batch (params[]) required"),n&&((typeof t.id!="string"||t.id.length===0)&&e("body.id: non-empty string required"),(typeof t.value!="number"||!Number.isFinite(t.value))&&e("body.value: finite number required")),r&&(!Array.isArray(t.params)||t.params.length===0?e("body.params: non-empty array required"):t.params.forEach((s,i)=>{!Ge(s)||typeof s.id!="string"||s.id.length===0?e(`body.params[${i}].id: non-empty string required`):(typeof s.value!="number"||!Number.isFinite(s.value))&&e(`body.params[${i}].value: finite number required`)}))}function w0(t){let e=[],n=0;for(;n<t.length;){let r=t[n++];if(r&128)throw new Error("unpack7: byte \u2265 0x80 in packed stream");let s=Math.min(7,t.length-n);for(let i=0;i<s;i++){let a=t[n+i];if(a&128)throw new Error("unpack7: byte \u2265 0x80 in packed stream");e.push(a|(r>>i&1?128:0))}n+=s}return new Uint8Array(e)}var k0=240,E0=247,S0=125,gf=[69,75],ql=11;function N0(t){if(t.length<ql+1||t[0]!==k0||t[t.length-1]!==E0||t[1]!==S0||t[2]!==gf[0]||t[3]!==gf[1]||t[4]!==m0)return null;let e=a=>t[ql-6+a],n=e(0)<<7|e(1),r=e(2)<<7|e(3),s=e(4)<<7|e(5);if(s<1||r>=s)return null;let i;try{i=w0(t.subarray(ql,t.length-1))}catch{return null}return{msgId:n,index:r,total:s,data:i}}var Zi=class{constructor(e=6e4){this.staleMs=e}pending=new Map;push(e,n=Date.now()){this.evict(n);let r=N0(e);if(!r)return null;let s=this.pending.get(r.msgId);if((!s||s.total!==r.total)&&(s={total:r.total,parts:new Map,at:n},this.pending.set(r.msgId,s)),s.parts.set(r.index,r.data),s.at=n,s.parts.size<s.total)return null;this.pending.delete(r.msgId);let i=[...s.parts.values()].reduce((l,d)=>l+d.length,0),a=new Uint8Array(i),o=0;for(let l=0;l<s.total;l++){let d=s.parts.get(l);if(!d)return null;a.set(d,o),o+=d.length}try{let l=JSON.parse(new TextDecoder().decode(a));return Kl(l).ok?l:null}catch{return null}}evict(e){for(let[n,r]of this.pending)e-r.at>this.staleMs&&this.pending.delete(n)}};var me=null;function M0(t){let e=new Zi;return n=>{let r=e.push(n);r&&r.type==="scale"&&(r.to==="*"||r.to==="pitchfold")&&t(r.body,r.from)}}function ea(){return typeof navigator<"u"&&"requestMIDIAccess"in navigator}var vf=()=>me?{inputs:me.inputs,outputs:me.outputs}:{inputs:[],outputs:[]};async function yf(t={}){if(!ea())return{ok:!1,error:"Web MIDI not supported in this browser"};let e=!!t.onScale;try{me=await Wl({sysex:e})}catch(n){if(!e)return{ok:!1,error:String(n&&n.message||n)};e=!1;try{me=await Wl({sysex:!1})}catch(r){return{ok:!1,error:String(r&&r.message||r)}}}if(me.onPortsChanged(()=>t.onDevices&&t.onDevices(vf())),t.onNoteIn&&me.onNoteIn(n=>{n.on&&t.onNoteIn(n)}),t.onNote&&me.onNoteIn(n=>t.onNote(n)),t.onScale&&e&&me.onSysEx(M0(t.onScale)),t.onClock){let n=new Xi(()=>t.onClock(),24);me.onClock(()=>n.pulse()),me.onTransport(r=>{r==="stop"&&n.reset()})}return{ok:!0,ports:vf(),sysex:e}}function xf(t){me&&me.selectInput(t||null)}function wf(t){me&&me.selectOutput(t||null)}function kf(t,e,n){me&&me.sendNoteOn(t,{velocity:e,channel:n})}function Ef(t,e){me&&me.sendNoteOff(t,{channel:e})}function Sf(t){me&&me.allNotesOff({channel:t})}E();function C0(t,e){return!Kl(e).ok||e.type!=="scale"||e.to!=="*"&&e.to!=="pitchfold"?!1:(t(e.body,e.from),!0)}function Nf({onScale:t,channelName:e="enkerli-workspace"}){if(typeof BroadcastChannel>"u")return()=>{};let n=new BroadcastChannel(e);return n.onmessage=r=>C0(t,r.data),()=>n.close()}E();E();function A0(t,e){return t>>e&1}function Mf(t,e,n){let r=((t-n)%12+12)%12;return A0(e,r)===1}function Cf(t,e,n,r,s,i,a=1){if(e===0||a<=0||e===4095)return t;let o=-1,l=1/0;for(let d=-12;d<=12;d++){let m=t+d;if(!(m<s||m>i)&&Mf(m,e,n))if(r==="up"){if(d<0)continue;d<l&&(o=m,l=d)}else if(r==="down"){if(d>0)continue;-d<l&&(o=m,l=-d)}else Math.abs(d)<l&&(o=m,l=Math.abs(d))}return o<0?t:a>=1?o:Math.round(t+(o-t)*a)}function Af(t,e,n,r,s,i){let a=[];if(r<=0||e===0)return a;t>=s&&t<=i&&a.push(t);for(let o=1;o<=24&&a.length<r;o++){let l=t+o;if(l>i)break;Mf(l,e,n)&&a.push(l)}return a}function If(t,e,n,r,s){let i=[];if(n<=0)return i;for(let a=0;a<12&&i.length<n;a++){if(!(e>>a&1))continue;let o=t+a;o>=r&&o<=s&&i.push(o)}return i}E();E();var ta=class{index=0;reset(){this.index=0}next(e,n){let r=Math.max(1,Math.floor(n)),s=Math.round(e)+this.index%r;return this.index=(this.index+1)%r,Math.min(16,Math.max(1,s))}};var ps={Through:0,MonoMerge:1,PolySpread:2,VoiceSplit:3,Chordize:4},Tf=8,na=class{constructor(){this._splitter=new ta}reset(){this._splitter.reset()}processNoteOn(e,n,r){switch(r.mode){case ps.PolySpread:return Af(e,r.chordMask,r.chordRoot,Tf,r.loNote,r.hiNote).map(s=>({note:s,channel:1}));case ps.Chordize:return If(e,r.chordMask,Tf,r.loNote,r.hiNote).map(s=>({note:s,channel:1}));case ps.VoiceSplit:return[{note:e,channel:this._splitter.next(r.splitChannel,r.splitVoices)}];case ps.MonoMerge:case ps.Through:default:return[{note:e,channel:n}]}}};E();function _f(t){let e=(t.pads||[]).find(n=>n.selected);return e?{mask:e.mask,root:e.root}:{mask:t.pcsMask,root:t.pcsRoot}}var I0=[null,"nearest","up","down"];function Rf(t){let e=new Map,n=new na,r=-1,s=i=>{for(let a of e.get(i)??[])t.off(a.note,a.channel);e.delete(i)};return{play({on:i,note:a,velocity:o,channel:l},d){if(!i){s(a);return}let m=I0[d.quantDir]??(r<0||a===r?"nearest":a>r?"up":"down");r=a;let{mask:g,root:f}=_f(d),x=Cf(a,g,f,m,d.outputLo,d.outputHi,d.quantStrength),v=n.processNoteOn(x,l,{mode:d.voiceMode,chordMask:g,chordRoot:f,splitVoices:d.splitVoices,splitChannel:d.splitChannel,loNote:d.outputLo,hiNote:d.outputHi});s(a),e.set(a,v);for(let y of v)t.on(y.note,o||100,y.channel)},releaseAll(){for(let i of[...e.keys()])s(i)}}}E();E();E();var Lf=`/**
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
`,Pf={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};E();E();var T0="mtilt:first-sounds:seen",zf="mtilt:first-sounds:nudge-closed",_0=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,Df=()=>{try{return globalThis.localStorage??null}catch{return null}};function R0(t,e=Df()){if(!t||!/^https?:$/.test(t.protocol)||!_0.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(T0)||e?.getItem(zf))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function Of(t,{location:e=globalThis.location,store:n=Df()}={}){let r=R0(e,n);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let i=document.createElement("a");i.className="es-btn es-small",i.href=r,i.textContent="New here? First sounds",i.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(zf,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(i,a),t.appendChild(s),s}var L0={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},jf={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},P0=0,Ff='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',z0='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function H(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function Uf({label:t,kind:e,ports:n,selectedId:r,sysex:s,noneOption:i,onSelect:a}){let o=n.some(f=>f.id===r),l=n.length>0&&(i?o:!0),d=H("div","es-device-select");d.dataset.state=n.length?l?"connected":"available":"empty";let m=H("div","es-device-select-head");m.append(H("span","es-device-icon",Ff),Object.assign(H("span","es-device-name"),{textContent:t}));let g=H("span","es-device-status");if(g.append(H("span","es-device-led")),g.append(document.createTextNode(n.length&&l?s?"Connected \xB7 SysEx":"Connected":"None")),m.append(g),d.append(m),n.length){let f=H("select","es-control");f.setAttribute("aria-label",t);let x=(v,y)=>Object.assign(document.createElement("option"),{textContent:v,value:y});i&&f.append(x(i,""));for(let v of n)f.append(x(v.name,v.id));f.value=o?r:"",f.addEventListener("change",()=>a?.(f.value||null)),d.append(f)}else d.append(H("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return d}function D0(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,s=H("div","pop-anchor es-display"),i=H("button","es-btn es-small es-display-toggle");i.id="display-toggle",i.type="button",i.setAttribute("aria-expanded","false"),i.setAttribute("aria-controls",r),i.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=H("div","es-popover es-prefs");a.id=r,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${r}-title`);let o=H("div","pop-head"),l=H("span","es-eyebrow es-prefs-title");l.id=`${r}-title`,l.textContent="Display and play",o.append(l),a.append(o);let d={};for(let[u,h]of Object.entries(ls)){let N=L0[u],S=H("fieldset","es-prefs-field"),A=H("legend","es-prefs-legend");A.textContent=N.legend,S.append(A);let w=H("div","es-prefs-choices");d[u]={};for(let T of h){let I=H("label","es-prefs-choice"),z=H("input");z.type="radio",z.name=`es-pref-${u}-${t}`,z.value=T,z.addEventListener("change",()=>{z.checked&&(Gi({[u]:T}),x(),u==="colorScheme"&&e?.(ds()),u==="spacing"&&n?.(T))});let V=H("span","es-prefs-choice-text");V.textContent=N[T],I.append(z,V),w.append(I),d[u][T]={input:z,text:V}}if(S.append(w),jf[u]){let T=H("p","es-prefs-hint");T.id=`${r}-${u}-hint`,T.textContent=jf[u],S.setAttribute("aria-describedby",T.id),S.append(T)}a.append(S)}let m=H("div","es-prefs-foot"),g=H("p","es-prefs-note");g.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let f=H("button","es-btn es-small es-prefs-reset");f.type="button",f.textContent="Reset to System",f.addEventListener("click",()=>{let u=vt(),h=Xp();x(),u.colorScheme!==h.colorScheme&&e?.(ds()),u.spacing!==h.spacing&&n?.(h.spacing)}),m.append(g,f),a.append(m),s.append(i,a);function x(){let u=vt();for(let[N,S]of Object.entries(d))for(let[A,{input:w}]of Object.entries(S))w.checked=u[N]===A;let h=d.colorScheme.system.text;h.textContent=`System (${ds({...u,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function v(){a.style.left="0",a.style.right="auto";let u=a.getBoundingClientRect?.(),h=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!u||!h||!u.width)return;let N=8,S=0;u.right>h-N&&(S=h-N-u.right),u.left+S<N&&(S=N-u.left),S&&(a.style.left=`${S}px`)}function y(){x(),a.hidden=!1,i.setAttribute("aria-expanded","true"),v()}function b({focus:u=!0}={}){a.hidden||(a.hidden=!0,i.setAttribute("aria-expanded","false"),u&&i.focus())}i.addEventListener("click",()=>a.hidden?y():b({focus:!1})),s.addEventListener("focusout",u=>{!a.hidden&&u.relatedTarget&&!s.contains(u.relatedTarget)&&b({focus:!1})});let p=ef(()=>x()),c=()=>{a.hidden||v()};return globalThis.addEventListener?.("resize",c),x(),{anchor:s,isOpen:()=>!a.hidden,open:y,close:b,sync:x,destroy(){p(),globalThis.removeEventListener?.("resize",c)}}}function Bf(t,e={}){let n={...e},r=++P0,s=H("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),Of(t);let i=null,a=()=>{i?.remove(),i=null},o=D0(r,{onColorScheme:f=>n.onThemeChange?.(f),onSpacing:f=>l(f)});s.append(o.anchor);function l(f,x=!1){let v=n.densityTarget;v&&(f==="compact"?v.classList.add("es-dense"):x||v.classList.remove("es-dense"))}l(vt().spacing,!0);let d=f=>{i&&!s.contains(f.target)&&a(),o.isOpen()&&!o.anchor.contains(f.target)&&o.close({focus:!1})},m=f=>{if(f.key==="Escape"&&(a(),o.isOpen())){let x=o.anchor.contains(globalThis.document?.activeElement);o.close({focus:x})}};document.addEventListener("mousedown",d,!0),document.addEventListener("keydown",m);function g(){a();for(let f of[...s.children])f!==o.anchor&&f.remove();if(n.midi){let f=n.midi,x=f.inputs??null,v=f.outputs??null,y=(x?.length??0)+(v?.length??0),b=f.native?"connected":f.unavailable?"unavailable":y>0?"connected":"none",p=H("div","pop-anchor"),c=H("button","es-btn es-small midi-chip");c.id="midi-chip",c.dataset.state=b,c.title="MIDI devices",c.setAttribute("aria-haspopup","dialog"),c.setAttribute("aria-expanded","false"),c.innerHTML=`<span class="midi-led"></span>${Ff}${f.native?"MIDI \xB7 native":f.unavailable?"No Web MIDI":`MIDI \xB7 ${y}`}`,c.addEventListener("click",()=>{if(i){a(),c.setAttribute("aria-expanded","false");return}i=H("div","es-popover"),i.setAttribute("role","dialog"),i.setAttribute("aria-label","MIDI devices");let u=H("div","pop-head");u.append(H("span","es-eyebrow","MIDI Devices")),f.badge&&u.append(H("span","feat-badge standalone",f.badge)),i.append(u);let h=H("div","es-device-bar");if(f.native)h.append(H("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(f.unavailable){let S=H("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");S.style.borderColor="var(--es-danger)",h.append(S)}else x&&h.append(Uf({label:"MIDI In",kind:"in",ports:x,selectedId:f.selectedInId,sysex:f.sysex,onSelect:f.onSelectIn})),v&&h.append(Uf({label:"MIDI Out",kind:"out",ports:v,selectedId:f.selectedOutId,sysex:f.sysex,noneOption:f.noneOption,onSelect:f.onSelectOut}));i.append(h),p.append(i);let N=i.getBoundingClientRect?.();N&&N.left<8&&(i.style.right="auto",i.style.left="0"),c.setAttribute("aria-expanded","true")}),p.append(c),s.append(p)}if(n.library){let f=H("button","es-btn es-small");f.id="library-toggle",f.title="Your saved things",f.setAttribute("aria-haspopup","dialog"),f.innerHTML=`${z0}<span class="lib-word">Library</span>${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,f.addEventListener("click",()=>n.library.onToggle?.()),s.append(f)}if(n.build){let f=H("span","es-btn es-small es-build-chip");f.id="build-chip",f.title="Build id",f.setAttribute("aria-label",`Build ${n.build}`),f.style.cursor="default",f.style.pointerEvents="none",f.style.opacity="0.75",f.textContent=n.build,s.append(f)}}return g(),{root:s,update(f={}){n={...n,...f},g()},destroy(){o.destroy(),document.removeEventListener("mousedown",d,!0),document.removeEventListener("keydown",m),s.remove()}}}E();var yv=3600*1e3,xv=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function $f(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}var O0=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),j0={play:"Play",study:"Study"},U0=`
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
`;function B(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function F0(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=Lf+`
`+U0,t.head.appendChild(e)}function Vf(t={}){let e=globalThis.document,n={...O0[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...B0(t,["name","kind","side"])},r=t.shell??$f();F0(e);try{Wi()}catch{}let s=B("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let i=B("header","mtf-head es-shellbar"),a=B("div","brand"),o=B("span","mtf-icon");o.setAttribute("aria-hidden","true"),o.innerHTML=Pf[n.icon]??"";let l=B("div"),d=B("h1","nm",n.name);d.style.margin="0",l.append(d,B("div","k",[n.kind,j0[n.side]].filter(Boolean).join(" \xB7 "))),a.append(o,l);let m=B("div","mtf-current");m.setAttribute("aria-label","Now open");let g=B("span","mtf-cur-label"),f=B("span","mtf-dot");f.hidden=!0,f.title="Changed since you chose it",f.setAttribute("role","img"),f.setAttribute("aria-label","changed");let x=B("span","mtf-cur-detail");m.append(g,f,x);let v=B("div","mtf-slot"),y=B("div","mtf-cont");y.hidden=!0;let b=B("button","es-btn","Continue with\u2026");b.type="button",b.setAttribute("aria-haspopup","true"),b.setAttribute("aria-expanded","false");let p=B("div","mtf-menu");p.hidden=!0,p.setAttribute("role","group"),p.setAttribute("aria-label","Continue with another piece");let c=`mtf-menu-${t.app}`;p.id=c,b.setAttribute("aria-controls",c),y.append(b,p);let u=B("div","mtf-cluster");i.append(a,m,v,y,u);let h=B("div","mtf-status");h.setAttribute("role","group"),h.setAttribute("aria-label","Where sound and time come from");let N=B("main","mtf-body");N.id="mtf-body";let S=B("footer","mtf-foot"),A=B("p","mtf-msg");A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.dataset.idle=t.idle??"";let w=B("div","mtf-actions");if(S.append(A,w),s.append(i,h,N,S),t.content)N.append(t.content);else for(let O of[...e.body.childNodes])O.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(O.tagName)||N.append(O);e.body.prepend(s);for(let O of N.querySelectorAll("h1"))O.closest(".mtf-keep-h1")||(O.setAttribute("role","heading"),O.setAttribute("aria-level","2"));let T=null;try{T=Bf(u,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let I=[],z=O=>{p.hidden=!0,b.setAttribute("aria-expanded","false"),O&&b.focus()};b.addEventListener("click",()=>{if(!p.hidden)return z(!1);V(),p.hidden=!1,b.setAttribute("aria-expanded","true"),p.querySelector("button:not(:disabled)")?.focus()}),p.addEventListener("keydown",O=>{let G=[...p.querySelectorAll("button:not(:disabled)")],W=G.indexOf(e.activeElement);O.key==="Escape"?(O.preventDefault(),z(!0)):O.key==="ArrowDown"?(O.preventDefault(),G[(W+1)%G.length]?.focus()):O.key==="ArrowUp"&&(O.preventDefault(),G[(W-1+G.length)%G.length]?.focus())}),e.addEventListener("mousedown",O=>{!p.hidden&&!y.contains(O.target)&&z(!1)},!0);function V(){p.replaceChildren();for(let O of I){let G=typeof O.unavailable=="function"?O.unavailable():O.unavailable,W=B("button","es-btn");W.type="button";let C=r&&O.shellLabel?O.shellLabel:O.label;W.append(B("span",null,C));let j=G||(r?O.shellNote??O.note:O.note);j&&W.append(B("small",null,j)),W.disabled=!!G,W.addEventListener("click",async()=>{z(!0);try{let k=await O.run();k?.text&&qe.confirm(k.text)}catch(k){qe.say(k?.message||String(k))}}),p.append(W)}}let X=-60,U=null,tt=O=>O<=X?"silent":`${O<-.5?"\u2212":""}${Math.abs(Math.round(O))} dB`;function We(){if(!U)return;let O=h.querySelector(".it[data-key=input]");O?O.after(U):h.prepend(U)}let qe={root:s,head:i,slot:v,body:N,status:h,foot:S,shell:r,cluster:T,setCurrent({label:O="",detail:G="",changed:W=!1}={}){g.textContent=O,x.textContent=G,f.hidden=!W},setStatus(O={}){h.replaceChildren();for(let[G,W]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let C=O[G];if(C==null||C==="")continue;let j=typeof C=="string"?{text:C}:C,k=B(j.open?"button":"span","it");if(j.open&&(k.type="button",k.addEventListener("click",j.open)),j.on!=null){let R=B("span","led"+(j.on?" on":""));R.setAttribute("aria-hidden","true"),k.append(R)}(W||j.word)&&k.append(B("b",null,j.word??W)),k.append(B("span",null,j.text)),k.dataset.key=G,h.append(k)}We()},setLevel(O){if(O==null){U?.remove(),U=null;return}if(!U){U=B("span","it mtf-level"),U.setAttribute("role","meter"),U.setAttribute("aria-label","Input level"),U.setAttribute("aria-valuemin",String(X)),U.setAttribute("aria-valuemax","0");let R=B("span","bar");R.setAttribute("aria-hidden","true"),R.append(B("span","rms"),B("span","pk")),U.append(B("b",null,"Level"),R,B("span","v")),We()}let G=Number.isFinite(O.peak)?Math.min(0,O.peak):X,W=Number.isFinite(O.rms)?Math.min(G,O.rms):G,C=R=>`${Math.max(0,R-X)/-X*100}%`;U.querySelector(".rms").style.width=C(W),U.querySelector(".pk").style.left=C(G);let j=G>-.1;U.classList.toggle("clip",j);let k=j?"0 dB, clip":tt(G);U.querySelector(".v").textContent=k,U.setAttribute("aria-valuenow",String(Math.max(X,Math.round(G)))),U.setAttribute("aria-valuetext",G<=X?"silent":`peak ${k}`)},setContinue(O=[]){I=O,y.hidden=!O.length,p.hidden||V()},say(O){w.replaceChildren(),A.textContent="",A.textContent=O??""},confirm(O,G=[]){qe.say(O);for(let W of G){let C=B("button","es-btn es-small",W.label);C.type="button",C.addEventListener("click",()=>{W.run(),W.once!==!1&&C.remove()}),w.append(C)}},arrival(O,G=[]){N.querySelector(".mtf-arrival")?.remove();let W=B("div","mtf-arrival");W.setAttribute("role","region"),W.setAttribute("aria-label","What arrived"),W.append(B("p",null,O));for(let j of G){let k=B("button","es-btn es-small",j.label);k.type="button",k.addEventListener("click",()=>{j.run?.(),j.close!==!1&&W.remove()}),W.append(k)}let C=B("button","es-btn es-small","Close");return C.type="button",C.addEventListener("click",()=>W.remove()),W.append(C),N.prepend(W),W}};return qe}function B0(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}var fs=null;function Hf(){return fs=Vf({app:"pitchfold",shell:_t(),idle:_t()?"Notes that come in are moved to the notes of your set.":"Choose a MIDI input and output above: notes that come in are moved to the notes of your set."}),fs}var ms=t=>fs?.say(t),Gf=t=>fs?.setCurrent(t),Wf=t=>fs?.cluster?.update(t);E();E();var qf=(t,e)=>t===e||typeof t=="object"&&typeof e=="object"&&t!==null&&e!==null&&Kf(t)===Kf(e),Kf=t=>{try{return JSON.stringify(t,(e,n)=>typeof n=="function"?String(n):n)}catch{return NaN}};function Yf({createElement:t,useRef:e,useLayoutEffect:n}){return(r,s="div")=>function({hostProps:a,handle:o,...l}){let d=e(null),m=e(null),g=e(l),f=e({}),x=e({});g.current=l;let v=y=>{let b={};for(let[p,c]of Object.entries(y))typeof c=="function"?(x.current[p]??=(...u)=>g.current[p]?.(...u),b[p]=x.current[p]):c!==void 0&&(b[p]=c);return b};return n(()=>{let y=v(g.current);return f.current=y,m.current=r(d.current,y),o&&(o.current=m.current),()=>{m.current?.destroy(),m.current=null,o&&(o.current=null),d.current?.replaceChildren()}},[]),n(()=>{if(!m.current)return;let y=v(l),b={};for(let p of Object.keys(y))qf(y[p],f.current[p])||(b[p]=y[p]);"value"in y&&!("value"in b)&&"value"in m.current&&!qf(m.current.value,y.value)&&(b.value=y.value),f.current=y,Object.keys(b).length&&m.current.update(b)}),t(s,{...a,ref:d})}}E();E();function Qf(t){let e=Math.abs(t),n=t<0?"\u2212":"";return e>=1e3?`${n}${(e/1e3).toFixed(e>=1e4?1:2)}k`:e>=100?n+Math.round(e):e>=10?n+e.toFixed(1):n+e.toFixed(2)}var hs=t=>String(Number(t.toPrecision(7))).replace("-","\u2212");function ra(t){let e=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(t).trim().replace(",","."));if(!e)return null;let n=Number(e[2]);return/^k/i.test(e[3]??"")&&(n*=1e3),(e[1]==="-"||e[1]==="\u2212")&&(n=-n),{value:n,percent:e[3]==="%"}}function sa(t,{shown:e,editable:n,commit:r,leave:s,onUnreadable:i}){let a=null,o=()=>{a=n(),t.value=a};function l(){if(a===null||t.value===a)return!0;let d=t.value,m=r(d);return m||i?.(d),o(),m}return t.addEventListener("focus",()=>{o(),t.select?.()}),t.addEventListener("change",l),t.addEventListener("blur",()=>{l(),a=null,t.value=e()}),t.addEventListener("keydown",d=>{d.key==="Enter"?(d.preventDefault(),l()?s?.():t.select?.()):d.key==="Escape"&&a!==null&&(d.preventDefault(),d.stopPropagation(),o(),s?.())}),{paint(){a===null?t.value=e():t.value===a&&o()}}}function ia(t,e){let n=null,r=()=>{clearTimeout(n),n=null};t.addEventListener("pointerdown",s=>{if(s.button>0||t.disabled)return;let i=document.activeElement;i&&i!==t&&t.parentElement?.contains(i)&&i.blur(),r(),e();let a=()=>{if(t.disabled||!t.isConnected)return r();e(),n=setTimeout(a,70)};n=setTimeout(a,420)});for(let s of["pointerup","pointercancel","pointerleave","blur"])t.addEventListener(s,r);return t.addEventListener("click",s=>{s.detail===0&&e()}),t.addEventListener("contextmenu",s=>{s.preventDefault(),s.stopPropagation()}),r}var $0=0;function Xf(t,e={}){let n={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...e},r=C=>Math.max(n.min,Math.min(n.max,C));n.value=r(n.value),n.default===void 0&&(n.default=n.value);let s=`es-slider-${++$0}`,i=document.createElement("div");i.className="es-slider",i.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${s}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${s}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${s}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,t.replaceChildren(i);let a=C=>i.querySelector(C),o=a(".es-slider-label"),l=a(".es-slider-val"),d=a(".es-slider-track"),m=a(".es-slider-fill"),g=a(".es-slider-thumb"),f=a(".es-slider-ends"),x=[...i.querySelectorAll(".es-stepper")],v=()=>n.curve==="exp"&&n.min>0,y=C=>Number(C.toPrecision(12)),b=C=>{let j=v()?Math.log(C/n.min)/Math.log(n.max/n.min):(C-n.min)/(n.max-n.min||1);return Math.max(0,Math.min(1,j))},p=C=>{let j=n.curve==="int"?n.step||1:n.step;return r(y(j?n.min+Math.round((C-n.min)/j)*j:C))},c=C=>(C=Math.max(0,Math.min(1,C)),p(v()?n.min*(n.max/n.min)**C:n.min+C*(n.max-n.min))),u=()=>n.min<0&&n.max>0?b(0):.5,h=C=>n.format?n.format(C):n.curve==="int"?hs(C):Qf(C);function N(C){return!n.ends?.[0]||!n.ends?.[1]?"":C<.4?`, toward ${n.ends[0]}`:C>.6?`, toward ${n.ends[1]}`:", in the middle"}let S=()=>Math.max(Math.abs(n.min),Math.abs(n.max))<=2,A=()=>S()&&/%$/.test(h(n.value)),w=sa(l,{shown:()=>h(n.value),editable:()=>n.parse||A()?h(n.value):hs(n.value),commit(C){if(n.disabled)return!0;let j=n.parse?null:ra(C),k=n.parse?n.parse(C):j&&(A()||j.percent&&S()?j.value/100:j.value);return k==null||!Number.isFinite(k)?!1:(z(n.curve==="int"?p(k):r(k)),!0)},leave:()=>d.focus({preventScroll:!0}),onUnreadable:C=>n.onUnreadable?.(C)});function T(){let C=[n.min,n.max,n.default,n.value,c(.25),c(.5),c(.75)].map(j=>h(j).length);l.style.width=`calc(${Math.max(...C)+.5}ch + 12px)`}function I(){let C=b(n.value);i.hidden=!!n.hidden,i.classList.toggle("es-disabled",!!n.disabled),i.classList.toggle("es-bipolar",!!n.bipolar),i.classList.toggle("es-compact",!!n.compact),i.style.setProperty("--es-slider-hue",n.hue),i.style.setProperty("--es-slider-centre",`${u()*100}%`),o.textContent!==n.label&&(o.textContent=n.label);let j=n.bipolar?Math.min(C,u()):0;m.style.left=`${j*100}%`,m.style.width=`${(n.bipolar?Math.abs(C-u()):C)*100}%`,g.style.left=`${C*100}%`,d.setAttribute("aria-valuemin",String(n.min)),d.setAttribute("aria-valuemax",String(n.max)),d.setAttribute("aria-valuenow",String(n.value)),d.setAttribute("aria-valuetext",h(n.value)+N(C)),n.disabled?d.setAttribute("aria-disabled","true"):d.removeAttribute("aria-disabled"),l.readOnly=!!n.disabled,x[0].disabled=!!n.disabled||n.value<=n.min,x[1].disabled=!!n.disabled||n.value>=n.max,f.hidden=!(n.ends?.[0]||n.ends?.[1]),f.children[0].textContent=n.ends?.[0]??"",f.children[1].textContent=n.ends?.[1]??"",w.paint()}function z(C){n.disabled||C===n.value||(n.value=C,I(),n.onChange?.(n.value))}function V(C,j=!1){n.curve==="int"?z(r(y(n.value+C*(j?1:n.step||1)))):n.step?z(r(y(n.value+C*n.step*(j?.1:1)))):z(c(b(n.value)+C*(j?.25:1)/100))}function X(){n.disabled||(n.onReset?n.onReset(n.default):z(r(n.default)))}let U=null,tt=C=>{U&&!U.contains(C.target)&&We(!1)};function We(C=!0){if(!U)return;let j=U;U=null,document.removeEventListener("pointerdown",tt,!0),j.remove(),C&&d.focus({preventScroll:!0})}function qe(){if(n.disabled)return;We(!1),U=document.createElement("div"),U.className="es-slider-menu",U.setAttribute("role","menu"),U.setAttribute("aria-label",n.label);let C=(k,R)=>{let F=document.createElement("button");return F.type="button",F.tabIndex=-1,F.setAttribute("role","menuitem"),F.textContent=k,F.addEventListener("click",()=>{We(!1),R()}),U.append(F),F},j=C(`Reset to default (${h(n.default)})`,()=>{X(),d.focus({preventScroll:!0})});C("Type a value",()=>l.focus()),U.addEventListener("keydown",k=>{let R=[...U.children],F=R.indexOf(document.activeElement);if(k.key==="Escape")We();else if(k.key==="Tab"){We();return}else if(k.key==="ArrowDown")R[(F+1)%R.length].focus();else if(k.key==="ArrowUp")R[(F-1+R.length)%R.length].focus();else if(k.key==="Home")R[0].focus();else if(k.key==="End")R.at(-1).focus();else return;k.preventDefault(),k.stopPropagation()}),document.addEventListener("pointerdown",tt,!0),i.append(U),j.focus({preventScroll:!0})}i.addEventListener("contextmenu",C=>{C.target===l&&document.activeElement===l||(C.preventDefault(),U||qe())});let O=null;d.addEventListener("pointerdown",C=>{if(C.button>0||n.disabled)return;C.preventDefault(),O?.(),d.focus({preventScroll:!0});try{d.setPointerCapture(C.pointerId)}catch{}d.classList.add("es-dragging");let j=Math.max(40,d.getBoundingClientRect().width),k=b(n.value),R=C.clientX,F=C.clientY,q=!1,he=!1,Y=setTimeout(()=>{q||(ue(),qe())},650),ae=pe=>{if(pe.pointerId!==C.pointerId)return;let ct=Math.abs(pe.clientX-C.clientX),Q=Math.abs(pe.clientY-C.clientY);if((ct>3||Q>3)&&(q=!0),!q)return;Q>26&&Q>ct&&(he=!0);let ut=he||pe.shiftKey||pe.altKey;d.classList.toggle("es-fine",ut);let sn=pe.clientX-R+(he?F-pe.clientY:0);R=pe.clientX,F=pe.clientY,k=Math.max(0,Math.min(1,k+sn*(ut?.1:1)/j)),sn&&z(c(k))},ue=pe=>{pe&&pe.pointerId!==C.pointerId||(clearTimeout(Y),d.classList.remove("es-dragging","es-fine"),d.removeEventListener("pointermove",ae),d.removeEventListener("pointerup",ue),d.removeEventListener("pointercancel",ue),O=null)};O=ue,d.addEventListener("pointermove",ae),d.addEventListener("pointerup",ue),d.addEventListener("pointercancel",ue)});let G=0;i.addEventListener("wheel",C=>{let j=document.activeElement;if(!(n.disabled||j!==d&&j!==l||!C.deltaY)){if(C.preventDefault(),Math.abs(C.deltaY)>=50||C.deltaMode){G=0,V(C.deltaY<0?1:-1);return}G+=C.deltaY,Math.abs(G)>=24&&(V(G<0?1:-1),G=0)}},{passive:!1}),d.addEventListener("keydown",C=>{if(C.ctrlKey||C.metaKey)return;let j=C.key;if(j==="ArrowRight"||j==="ArrowUp")V(1,C.shiftKey);else if(j==="ArrowLeft"||j==="ArrowDown")V(-1,C.shiftKey);else if(j==="PageUp")V(10);else if(j==="PageDown")V(-10);else if(j==="Home")z(n.min);else if(j==="End")z(n.max);else if(j==="Backspace"||j==="Delete")X();else if(j==="ContextMenu"||j==="F10"&&C.shiftKey)qe();else return;C.preventDefault()});let W=x.map(C=>ia(C,()=>V(Number(C.dataset.d))));return T(),I(),{el:i,get value(){return n.value},update(C){Object.assign(n,C),n.value=r(n.value),["min","max","step","curve","format","default"].some(j=>j in C)&&T(),I()},destroy(){O?.(),W.forEach(C=>C()),We(!1),i.remove()}}}E();E();E();E();E();E();var V0=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","\u266D7","\u266D3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","\u266D7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","\u266D7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","\u266D7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","\u266D7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","\u266D3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"\xB0",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","\u266D3","\u266D5"],aliases:["dim","\xB0"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","\u266F5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"\u2206",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","\u2206","\u22067"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","\u266D3","5","\u266D7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"\xB07",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","\u266D3","\u266D5","\u{1D12B}7"],aliases:["dim7","\xB07"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"\xF8",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","\u266D3","\u266D5","\u266D7"],aliases:["m7b5","\xF8","\xF87"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m\u2206",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","\u266D3","5","7"],aliases:["minMaj7","mM7","m\u2206"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+\u2206",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","\u266F5","7"],aliases:["augMaj7","+M7","+\u2206"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","\u266D3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"\u22069",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","\u22069"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","\u266D3","5","\u266D7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","\u266D3","5","\u266D7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"\u220611",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","\u220611"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","\u266D3","5","\u266D7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"\u220613",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","\u220613"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","\u266D3","5","\u266D7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","\u266D7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","\u266D7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","\u266D7","\u266F11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","\u266F11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","\u266F11","5","13","\u266D7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","\u266F11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","\u266D7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","\u266D7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","\u266D5","\u266D7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","\u266F5","\u266D7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","\u266D7","\u266D9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","\u266D7","\u266F9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","\u266D7","\u266F11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","\u266D7","\u266D13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","\u266D7","9","\u266D13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","\u266F11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","\u266F11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"\u2206add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","\u2206add13","\u220613no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"\u2206b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","\u266D13","7"],aliases:["maj7b13","M7b13","\u2206b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"\u2206#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","\u266F11"],aliases:["maj#4","\u2206#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"\u2206#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","\u266F11","5","13","7"],aliases:["maj7#11add13","\u2206#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"\u22069add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","\u220613","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","\u266D7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"\u22069#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","\u266F11"],aliases:["maj9#11","\u22069#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"\u2206#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","\u266F9","\u266F11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"\u220613#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","\u266F11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"\u2206b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","\u266D9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","\u266D5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","\u266D9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","\u266D5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"\u2206b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","\u266D5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"\u22069b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","\u266D5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","\u266D3","5","\u266D6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","\u266D3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","\u266D3","5","\u266D7","\u266D9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","\u266D3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","\u266D3","5","\u266D7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","\u266D3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","\u266D3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m\u2206b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","\u266D3","5","7","\u266D6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m\u22069b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","\u266D3","5","7","9","\u266D6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","\u266D3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","\u266D3","\u266F5","\u266D7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","\u266D3","\u266F5","\u266D7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","\u266D3","\u266F5","\u266D7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","\u266D3","5","\u266D6","\u266D9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"\xF89",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","\u266D3","\u266D5","\u266D7","9"],aliases:["m9b5","\xF89"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"\xB07M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"\xB0M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","\u266D3","\u266D5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","\u266D7","\u266D9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","\u266D7","\u266F11","\u266D13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","\u266D7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","\u266D7","\u266F9","\u266F11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","\u266D13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","\u266D7","\u266F9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","\u266D7","\u266F9","\u266D13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","\u266D7","9","\u266F11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","\u266D7","9","\u266F11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","\u266D7","9","\u266F11","\u266D13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","\u266D7","\u266D9","\u266F11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","\u266D13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","\u266D7","\u266D9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","\u266D7","\u266D9","\u266D13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","\u266D3","3","5","\u266D7","\u266D9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","\u266F5","\u266D7","\u266F9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","\u266F5","\u266D7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","\u266F5","\u266D7","9","\u266F11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","\u266F5","\u266D7","\u266D9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","\u266F5","\u266D7","\u266D9","\u266F11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","\u266D5","\u266D7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","\u266D5","\u266D7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","\u266D7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","\u266D7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","\u266D7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","\u266D7","\u266D9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","\u266D7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","\u266D7","\u266D9","\u266D13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","\u266F5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","\u266F5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","\u266D6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","\u266F5","\u266D7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","\u266D3","\u266F5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","\u266F5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","\u266F5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","\u266F5","\u266F9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(\u266D9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","\u266D3","5","\u266D9"],aliases:["mb9","madd\u266D9","m(\u266D9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(\u22067,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","\u266D7","\u22067","9"],aliases:["7Maj7add9","7(maj7,9)","7(\u22067,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(\u266D9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","\u266D7","\u266D9","11"],aliases:["7b9add11","7(\u266D9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"\xB0add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","\u266D3","\u266D5","9"],aliases:["dimadd9","dim(9)","\xB0add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"\xB07(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","9"],aliases:["dim7add9","dim7(9)","\xB07(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","\u266D3","5","\u266D7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(\u266F11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","\u266F11","5"],aliases:["add#11","(\u266F11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(\u266D7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","\u266D7"],aliases:["7no3","5(7)","5(\u266D7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,\u266D13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","\u266D3","5","\u266D13"],aliases:["mAdd9b13","m(9,\u266D13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(\u266D13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","\u266D3","5","\u266D13","\u266D7"],aliases:["m7b13","-7(\u266D13)","m7\u266D13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(\u266D13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","\u266D13","\u266D7"],aliases:["7sus4b13","7(\u266D13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,\u266D13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","\u266D3","11","5","\u266D13","6"],aliases:["m6_9_11_b13","-6(9,11,\u266D13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,\u266D9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","\u266D9","5","\u266D7"],aliases:["7b9no3","5(7,\u266D9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(\u266D9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","\u266D9","5"],aliases:["5b9","5(\u266D9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"\u2206add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","\u22067"],aliases:["M7add11","\u2206add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","\u266D7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(\u266F9,\u266F11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","\u266F9","3","\u266F11","5"],aliases:["maj#9#11","(\u266F9,\u266F11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(\u266F11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","\u266D3","\u266F11","5","6"],aliases:["m6#11","-6(\u266F11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+\u2206(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","\u266F5","13","\u22067"],aliases:["augMaj7add13","+\u2206(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"\u220613sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","\u22067"],aliases:["maj13sus4","\u220613sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"\u2206(\u266D9,\u266D13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","\u266D9","3","5","\u266D13","\u22067"],aliases:["maj7b9b13","\u2206(\u266D9,\u266D13)","Maj7\u266D9\u266D13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"\u2206b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","\u266D5","13","\u22067"],aliases:["maj7b5add13","\u2206b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","\u266D7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,\u266D13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","\u266D3","5","\u266D13","\u266D7"],aliases:["m9b13","m7(9,\u266D13)","-7(9,\u266D13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,\u266D9,\u266D13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","\u266D9","5","\u266D13","\u266D7"],aliases:["7b9b13no3","5(7,\u266D9,\u266D13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"\xB0(\u266D9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","\u266D9","\u266D3","\u266D5"],aliases:["dimb9","dim\u266D9","\xB0(\u266D9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","\u266D7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(\u266D13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","\u266D13"],aliases:["5b13","5(\u266D13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,\u266D13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","\u266D13","\u266D7"],aliases:["5_7_b13","5(7,\u266D13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5\u2206",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","\u22067"],aliases:["5Maj7","5\u2206","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,\u266F11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","\u266F11","5","\u266D7"],aliases:["5_7_#11","5(7,\u266F11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5\u2206(\u266F11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","\u266F11","5","\u22067"],aliases:["5Maj7#11","5\u2206(\u266F11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(\u266F11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","\u266F11","\u266F5"],aliases:["aug#11","+(\u266F11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(\u266D13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","\u266D13"],aliases:["sus2b13","(\u266D13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,\u266F11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","\u266D3","\u266F11","5"],aliases:["mAdd9#11","m(9,\u266F11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(\u266D9,\u266D13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","\u266D9","5","\u266D13"],aliases:["5b9b13","5(\u266D9,\u266D13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,\u266D9,\u266F5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","\u266D9","\u266F5","\u266D7"],aliases:["7b9#5no3","5(7,\u266D9,\u266F5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(\u266F9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","\u266F9","3","5","6"],aliases:["6#9","6(\u266F9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7\u266D5\u266D9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","\u266D5","\u266D7","\u266D9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7\u266D5\u266F9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","\u266D5","\u266D7","\u266F9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"\u2206\u266D5\u266F9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","\u266D5","7","\u266F9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"\xF811",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","\u266D3","\u266D5","\u266D7","9","11"],aliases:["m11b5","\xF811","m11(b5)"]}],Jf=new Map;for(let t of V0)Jf.has(t.decimal)||Jf.set(t.decimal,t);E();E();E();E();E();E();E();E();E();E();E();E();E();E();E();function em(t,e={}){let n={min:0,max:100,step:1,values:[25,75],format:b=>String(b),onChange:null,label:"",names:null,steppers:!1,parse:null,span:null,readout:null,disabled:!1,hidden:!1,onUnreadable:null,...e};n.values=[...n.values],n.defaults=[...n.defaults??n.values];let r=document.createElement("div");r.className="es-range";let s=document.createElement("div");s.className="es-range-track";let i=document.createElement("div");i.className="es-range-band";let a=[0,1].map(b=>{let p=document.createElement("button");return p.type="button",p.className="es-range-thumb",p.dataset.i=String(b),p.setAttribute("role","slider"),p});s.append(i,...a);let o=document.createElement("div");o.className="es-range-scale",o.append(document.createElement("span"),document.createElement("span")),r.append(s,o),t.replaceChildren(r);let l=b=>(b-n.min)/(n.max-n.min)*100,d=b=>Number((Math.round(b/n.step)*n.step).toPrecision(12)),m=b=>Math.min(n.max,Math.max(n.min,b));function g(b,p,c=!1){if(n.disabled)return;let u=b===1?n.values[0]:n.min,h=b===0?n.values[1]:n.max,N=Math.min(h,Math.max(u,c?p:d(m(p))));N!==n.values[b]&&(n.values[b]=N,v())}let f=n.steppers?y():null;function x(){let[b,p]=n.values;r.hidden=!!n.hidden,r.classList.toggle("es-disabled",!!n.disabled),o.children[0].textContent=n.format(n.min),o.children[1].textContent=n.format(n.max),a[0].style.left=l(b)+"%",a[1].style.left=l(p)+"%",i.style.left=l(b)+"%",i.style.width=l(p)-l(b)+"%",a.forEach((c,u)=>{c.setAttribute("aria-label",n.names?.[u]??(u===0?"Range low":"Range high")),c.setAttribute("aria-valuemin",String(n.min)),c.setAttribute("aria-valuemax",String(n.max)),n.disabled?c.setAttribute("aria-disabled","true"):c.removeAttribute("aria-disabled"),c.setAttribute("aria-valuenow",String(n.values[u])),c.setAttribute("aria-valuetext",n.format(n.values[u]))}),n.label&&(r.setAttribute("role","group"),r.setAttribute("aria-label",n.label)),f?.paint()}function v(){x(),n.onChange?.(n.values[0],n.values[1])}a.forEach((b,p)=>{b.addEventListener("pointerdown",c=>{if(n.disabled)return;c.preventDefault(),b.focus({preventScroll:!0});try{b.setPointerCapture(c.pointerId)}catch{}b.classList.remove("releasing"),b.classList.add("grab"),r.classList.add("dragging");let u=N=>{let S=s.getBoundingClientRect(),A=(N.clientX-S.left)/S.width,w=n.min+A*(n.max-n.min),T=p===1?n.values[0]:n.min,I=p===0?n.values[1]:n.max;n.values[p]=d(Math.min(I,Math.max(T,w)));let z=0;w<n.min?z=(w-n.min)/(n.max-n.min)*S.width*.32:w>n.max&&(z=(w-n.max)/(n.max-n.min)*S.width*.32),z=Math.max(-26,Math.min(26,z)),b.style.setProperty("--ovr",z+"px"),v()},h=()=>{try{b.releasePointerCapture?.(c.pointerId)}catch{}b.removeEventListener("pointermove",u),b.removeEventListener("pointerup",h),b.removeEventListener("pointercancel",h),b.classList.remove("grab"),r.classList.remove("dragging"),b.classList.add("releasing"),b.style.setProperty("--ovr","0px"),setTimeout(()=>b.classList.remove("releasing"),520)};b.addEventListener("pointermove",u),b.addEventListener("pointerup",h),b.addEventListener("pointercancel",h)}),b.addEventListener("keydown",c=>{let u=n.step*12,h=n.values[p];if(c.key==="ArrowRight"||c.key==="ArrowUp")h+=c.shiftKey?u:n.step;else if(c.key==="ArrowLeft"||c.key==="ArrowDown")h-=c.shiftKey?u:n.step;else if(c.key==="PageUp")h+=n.step*10;else if(c.key==="PageDown")h-=n.step*10;else if(c.key==="Backspace"||c.key==="Delete")h=n.defaults[p];else if(c.key==="Home")h=n.min;else if(c.key==="End")h=n.max;else return;c.preventDefault(),g(p,h)})}),i.addEventListener("pointerdown",b=>{if(n.disabled)return;b.preventDefault();try{i.setPointerCapture(b.pointerId)}catch{}i.classList.add("grab"),r.classList.add("dragging");let p=s.getBoundingClientRect(),c=b.clientX,[u,h]=n.values,N=A=>{let w=(A.clientX-c)/p.width*(n.max-n.min),T=m(d(u+w)),I=m(d(h+w));T=Math.min(T,I),I=Math.max(T,I),n.values[0]=T,n.values[1]=I,v()},S=()=>{try{i.releasePointerCapture?.(b.pointerId)}catch{}i.removeEventListener("pointermove",N),i.removeEventListener("pointerup",S),i.removeEventListener("pointercancel",S),i.classList.remove("grab"),r.classList.remove("dragging")};i.addEventListener("pointermove",N),i.addEventListener("pointerup",S),i.addEventListener("pointercancel",S)});function y(){r.classList.add("es-range-stepped");let b=(N,S,A="")=>{let w=document.createElement(N);return w.className=S,w.textContent=A,w},p=b("div","es-slider-label");p.setAttribute("aria-hidden","true");let c=b("div","es-range-ends"),u=b("p","es-range-readout"),h=[0,1].map(N=>{let S=b("div","es-range-end"),A=b("span","es-range-name"),w=b("span","es-slider-valwrap");A.setAttribute("aria-hidden","true");let T=b("input","es-slider-val");Object.assign(T,{type:"text",autocomplete:"off",spellcheck:!1});let[I,z]=[[-1,"\u2212"],[1,"+"]].map(([X,U])=>{let tt=b("button","es-stepper",U);return tt.type="button",ia(tt,()=>g(N,n.values[N]+X*Math.max(n.step,d((n.max-n.min)/100)))),tt});w.append(I,T,z),S.append(A,w),c.append(S);let V=sa(T,{shown:()=>n.format(n.values[N]),editable:()=>n.parse?n.format(n.values[N]):hs(n.values[N]),commit(X){let U=n.parse?n.parse(X):ra(X)?.value;return U==null||!Number.isFinite(U)?!1:(g(N,U,!Number.isInteger(n.step)),!0)},leave:()=>a[N].focus({preventScroll:!0}),onUnreadable:X=>n.onUnreadable?.(X)});return{name:A,input:T,less:I,more:z,field:V}});return r.prepend(p),r.append(c,u),{paint(){let[N,S]=n.values,A=n.names??["Low","High"],w=A[0]==="Start"&&A[1]==="End",T=Math.max(...[n.min,n.max,N,S].map(I=>n.format(I).length));p.textContent=n.label,p.hidden=!n.label,h.forEach((I,z)=>{I.name.textContent=A[z],I.input.setAttribute("aria-label",`${A[z]}, type a value`),I.input.style.width=`calc(${T+.5}ch + 12px)`,I.input.readOnly=!!n.disabled,I.less.setAttribute("aria-label",`${A[z]} ${w?"earlier":"lower"}`),I.more.setAttribute("aria-label",`${A[z]} ${w?"later":"higher"}`);let V=z===0?n.min:N,X=z===0?S:n.max;I.less.setAttribute("aria-disabled",String(!!n.disabled||n.values[z]<=V)),I.more.setAttribute("aria-disabled",String(!!n.disabled||n.values[z]>=X)),I.field.paint()}),u.hidden=n.readout===!1,u.textContent=n.readout===!1?"":n.readout?n.readout(N,S):`${n.format(N)} to ${n.format(S)}${n.span?`, ${n.span(S-N)}`:""}`}}}return x(),n.onChange?.(n.values[0],n.values[1]),{el:r,get values(){return[...n.values]},update(b){Object.assign(n,b),b.values&&(n.values=[...b.values]),x()},destroy(){r.remove()}}}E();var Q0=0;function tm(t,e={}){let n={label:"",showLabel:!1,oneRow:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...e},r=`es-seg-${++Q0}`,s=document.createElement("div");s.className="es-seg-field";let i=document.createElement("span");i.id=r;let a=document.createElement("div");a.className="es-seg",a.setAttribute("role","radiogroup"),a.setAttribute("aria-labelledby",r),s.append(i,a),a.addEventListener("scroll",()=>m(),{passive:!0});let o=typeof ResizeObserver=="function"?new ResizeObserver(()=>g()):null;o?.observe(a),t.replaceChildren(s);let l=()=>n.options.map(v=>typeof v=="object"?v:{value:v,label:String(v)}),d=[];function m(){if(!n.oneRow)return;let v=a.scrollLeft>1,y=a.scrollLeft+a.clientWidth<a.scrollWidth-1;a.dataset.more=v&&y?"both":v?"left":y?"right":""}function g(){if(!n.oneRow)return;let v=d.find(y=>y.checked)?.parentElement;if(v&&a.scrollWidth>a.clientWidth){let y=v.offsetLeft-28,b=v.offsetLeft+v.offsetWidth+28;y<a.scrollLeft?a.scrollLeft=y:b>a.scrollLeft+a.clientWidth&&(a.scrollLeft=b-a.clientWidth)}m()}function f(){d=l().map((v,y)=>{let b=document.createElement("label");b.className="es-seg-item";let p=document.createElement("input");p.type="radio",p.name=r,p.value=String(y);let c=document.createElement("span");return c.className="es-seg-face",c.textContent=v.label??String(v.value),v.title&&(b.title=v.title),p.addEventListener("change",()=>{!p.checked||v.value===n.value||(n.value=v.value,g(),n.onChange?.(n.value))}),b.append(p,c),p}),a.replaceChildren(...d.map(v=>v.parentElement))}function x(){s.hidden=!!n.hidden,i.textContent=n.label,i.className=n.showLabel?"es-seg-label":"es-sr-only",n.disabled?a.setAttribute("aria-disabled","true"):a.removeAttribute("aria-disabled"),a.classList.toggle("es-one-row",!!n.oneRow),l().forEach((v,y)=>{d[y].checked=v.value===n.value,d[y].disabled=!!(n.disabled||v.disabled)}),g()}return f(),x(),{el:s,get value(){return n.value},update(v){let y=d.indexOf(document.activeElement);Object.assign(n,v),v.options&&f(),x(),v.options&&y>=0&&(d.find(b=>b.checked)??d[0])?.focus()},destroy(){o?.disconnect(),s.remove()}}}E();E();function Yl(t){return t.key==="Enter"||t.key===" "||t.key==="Spacebar"}function aa(t,e,n,{wrap:r=!0,cols:s=0,axis:i="both"}={}){if(n<=0)return null;let a=x=>r?(x%n+n)%n:Math.max(0,Math.min(n-1,x)),o=t==="ArrowRight",l=t==="ArrowLeft",d=t==="ArrowDown",m=t==="ArrowUp";if(t==="Home")return 0;if(t==="End")return n-1;if(s>0)return o?a(e+1):l?a(e-1):d?e+s<n?e+s:r?e%s:e:m?e-s>=0?e-s:r?X0(e%s,s,n):e:null;let g=i!=="vertical",f=i!=="horizontal";return g&&o||f&&d?a(e+1):g&&l||f&&m?a(e-1):null}function X0(t,e,n){let r=t;for(;r+e<n;)r+=e;return r}function Ql(t,e){Array.from(t).forEach((n,r)=>n.setAttribute("tabindex",r===e?"0":"-1"))}function J0(t){if(!t||typeof t!="object")return!1;let e=t;if(e.isContentEditable)return!0;let n=e.tagName;return n==="INPUT"||n==="TEXTAREA"||n==="SELECT"}function Xl(t){return!!(t.metaKey||t.ctrlKey||t.altKey)}var Z0="enkerli.prefs.v1";function e1(){try{let t=globalThis.localStorage?.getItem(Z0),e=t?JSON.parse(t):{};return e&&typeof e=="object"&&!Array.isArray(e)?e:{}}catch{return{}}}function Jl(){return e1().singleKeyShortcuts!==!1}function nm(t){return Jl()&&!Xl(t)&&!J0(t.target)}var t1=0;function rm(t,e={}){let n={label:"",tabs:[],selected:null,bar:!1,hidden:!1,onChange:null,...e},r=`es-tabs-${++t1}`,s=document.createElement("div");s.setAttribute("role","tablist"),t.replaceChildren(s);let i=[],a=()=>n.tabs.filter(m=>!m.disabled);function o(){a().some(m=>m.id===n.selected)||(n.selected=a()[0]?.id??null),i=n.tabs.map(m=>{let g=document.createElement("button");return g.type="button",g.className="es-tab",g.id=`${r}-${m.id}`,g.textContent=m.label,g.disabled=!!m.disabled,g.setAttribute("role","tab"),g.addEventListener("click",()=>d(m.id)),m.panel&&(m.panel.id||=`${g.id}-panel`,m.panel.setAttribute("role","tabpanel"),m.panel.setAttribute("aria-labelledby",g.id),g.setAttribute("aria-controls",m.panel.id)),g}),s.replaceChildren(...i)}function l(){s.className=`es-tabs es-tabs-wrap${n.bar?" es-tabs-bar":""}`,s.hidden=!!n.hidden,s.setAttribute("aria-label",n.label),n.tabs.forEach((m,g)=>{let f=m.id===n.selected;i[g].setAttribute("aria-selected",String(f)),i[g].tabIndex=f?0:-1,m.panel&&(m.panel.hidden=!f)})}function d(m){m!==n.selected&&(n.selected=m,l(),n.onChange?.(m))}return s.addEventListener("keydown",m=>{let g=i.filter(v=>!v.disabled),f=g.indexOf(document.activeElement),x=f<0?null:aa(m.key,f,g.length,{axis:"horizontal"});x!==null&&(m.preventDefault(),d(n.tabs[i.indexOf(g[x])].id),g[x].focus())}),o(),l(),{el:s,get selected(){return n.selected},update(m){let g=s.contains(document.activeElement);Object.assign(n,m),(m.tabs||"selected"in m)&&o(),l(),g&&i.find(f=>f.tabIndex===0)?.focus()},destroy(){s.remove()}}}E();var oa=Math.PI*2;function n1(t){let e=new Set;for(let n=0;n<12;n++)t>>n&1&&e.add(n);return e}function r1(t){let e=0;for(let n of t)e|=1<<n;return e}var s1=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function lr(t,e,n,r){return[t+n*Math.sin(r),e-n*Math.cos(r)]}function i1(t,e,n,r,s,i){let[a,o]=lr(t,e,r,s),[l,d]=lr(t,e,r,i),[m,g]=lr(t,e,n,i),[f,x]=lr(t,e,n,s);return`M ${a} ${o} A ${r} ${r} 0 0 1 ${l} ${d} L ${m} ${g} A ${n} ${n} 0 0 0 ${f} ${x} Z`}var gs="http://www.w3.org/2000/svg";function a1(t,e){let n=t.ownerDocument?.activeElement;return n&&n!==t&&t.contains(n)?n.dataset?.[e]:void 0}function sm(t,e={}){let n={pcs:new Set,root:null,labels:"note",names:null,colorByPc:!1,size:240,onToggle:null,...s(e)},r=document.createElementNS(gs,"svg");r.setAttribute("viewBox","0 0 240 240"),r.setAttribute("role","group"),r.setAttribute("aria-label","Pitch-class ring"),t.replaceChildren(r);function s(l){let d={...l};return d.pcs!==void 0&&(d.pcs=typeof d.pcs=="number"?n1(d.pcs):new Set(d.pcs)),d}function i(){let l=a1(r,"pc");r.style.width=`${n.size}px`,r.style.height=`${n.size}px`;let d=120,m=120,g=112,f=74,x=[];for(let v=0;v<12;v++){let y=(v-.5)*(oa/12)+.012,b=(v+.5)*(oa/12)-.012,p=n.pcs.has(v),c=document.createElementNS(gs,"path");c.setAttribute("d",i1(d,m,f,g,y,b)),c.setAttribute("fill",p?n.colorByPc?`var(--es-pc-${v})`:"var(--es-accent)":"var(--es-bg-sunken)"),c.setAttribute("stroke",p?"var(--es-border-strong)":"var(--es-border)"),c.setAttribute("stroke-width","1"),c.dataset.pc=String(v),n.onToggle&&(c.setAttribute("role","button"),c.setAttribute("tabindex","0"),c.setAttribute("aria-pressed",String(p)),c.style.cursor="pointer",c.addEventListener("click",()=>n.onToggle(v,!p)),c.addEventListener("keydown",h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),n.onToggle(v,!p))}));let u=document.createElementNS(gs,"title");if(u.textContent=a(v),c.appendChild(u),x.push(c),n.labels!=="none"){let[h,N]=lr(d,m,(g+f)/2,v*oa/12),S=document.createElementNS(gs,"text");S.setAttribute("x",h),S.setAttribute("y",N),S.setAttribute("text-anchor","middle"),S.setAttribute("dominant-baseline","central"),S.setAttribute("font-size","15"),S.setAttribute("font-family","var(--es-font-sans)"),S.setAttribute("fill",p?o(v):"var(--es-fg-muted)"),S.setAttribute("pointer-events","none"),S.textContent=a(v),x.push(S)}if(n.root===v){let[h,N]=lr(d,m,f-12,v*oa/12),S=document.createElementNS(gs,"circle");S.setAttribute("cx",h),S.setAttribute("cy",N),S.setAttribute("r","5"),S.setAttribute("fill","var(--es-fg)"),S.setAttribute("role","img"),S.setAttribute("aria-label",`root ${a(v)}`),x.push(S)}}r.replaceChildren(...x),l!==void 0&&r.querySelector(`[data-pc="${l}"]`)?.focus()}function a(l){return n.names?.has(l)?n.names.get(l):n.labels==="pc"?String(l):s1[l]}function o(l){return n.colorByPc?"var(--es-bg)":"var(--es-accent-fg)"}return i(),{update(l){Object.assign(n,s(l)),i()},get pcs(){return new Set(n.pcs)},get mask(){return r1(n.pcs)},destroy(){r.remove()}}}E();E();var bs=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];var dr="http://www.w3.org/2000/svg",cr={chord:{fill:"var(--es-accent)",stroke:"var(--es-accent)",width:1.5,text:"var(--es-accent-fg)",glyph:""},scale:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,text:"var(--es-fg-2)",glyph:""},tension:{fill:"var(--es-bg-raised)",stroke:"var(--es-border-strong)",width:1.5,dash:"2 2",text:"var(--es-fg-2)",glyph:"\u2022"},avoid:{fill:"var(--es-bg-sunken)",stroke:"var(--es-danger)",width:1.5,dash:"3 2",text:"var(--es-fg-muted)",glyph:"\u2298"},off:{fill:"var(--es-bg)",stroke:"var(--es-border)",width:1,text:"var(--es-fg-muted)",glyph:""}};function im({turned:t=!1,...e}){let n=o1(e);if(!t)return n;let r=Math.max(...n.map(s=>s.y));return n.map(s=>({...s,x:r-s.y,y:s.x}))}function o1({layout:t,rows:e,cols:n,baseMidi:r,rowStep:s,colStep:i,diagonals:a=[3,4],scale:o=null}){let l=[],d=l1(r,o);if(t==="exquis"){let[m,g]=a;for(let f=0;f<e;f++){let x=e-1-f,v=x%2;for(let y=0;y<n-v;y++){let b=y+v*.5,p=d(Math.round(x*(m+g)/2+b*(g-m)));l.push({row:f,col:y,x:b,y:f*.866,midi:p,pc:(p%12+12)%12})}}return l}for(let m=0;m<e;m++){let g=t==="hex"?n-m%2:n;for(let f=0;f<g;f++){let x=t==="hex"?f+m%2*.5:f,v=t==="hex"?m*.866:m,y=d((e-1-m)*s+f*i);l.push({row:m,col:f,x,y:v,midi:y,pc:(y%12+12)%12})}}return l}function l1(t,e){let n=e?[...new Set([...e].map(a=>(a%12+12)%12))].sort((a,o)=>a-o):null;if(!n||!n.length)return a=>t+a;let r=n.length,s=Math.floor(t/12),i=n.findIndex(a=>s*12+a>=t);return i=i<0?r:i,a=>{let o=i+a,l=Math.floor(o/r);return(s+l)*12+n[(o%r+r)%r]}}function om({layout:t,rowStep:e=5,colStep:n=1,diagonals:r=[3,4]}){return t==="exquis"?Math.max(r[1],r[0]+1)/Math.max(1,r[1]-r[0]):Math.ceil(e/Math.max(1,n))+(t==="hex"?1:0)}var vs={"chromatic-square":{name:"Chromatic square",hint:"rows a fourth apart",layout:"square",rowStep:5,colStep:1},exquis:{name:"Exquis",hint:"a semitone across, thirds up",layout:"exquis",diagonals:[3,4]},"scale-square":{name:"Scale square",hint:"the set\u2019s notes in order, rows three notes apart",layout:"square",rowStep:3,colStep:1,inSet:!0},"scale-hex":{name:"Scale hex",hint:"the set\u2019s notes in order, thirds of the set up",layout:"exquis",diagonals:[2,3],inSet:!0}},am=55,Zl=44,d1=18,ed=.1,lm=600,dm=t=>t==="square"?.92:.95;function cm(t,e,n=ed){let r=dm(t.layout),s=r*e/am-2*n,i=e>=lm,a=Math.min(d1,i?Math.ceil(s):Math.min(Math.round(e/64),Math.floor(s))),o=Math.max(om(t),a),l=e/(o+2*n),d=i?Math.min(l,am/r):l;return{cols:o,unit:d,px:r*d}}function c1(t,e,n=ed){let r=Object.keys(vs),s=Math.max(0,r.indexOf(t)),i=[...r.slice(s),...r.slice(0,s)].map(a=>({id:a,...cm(vs[a],e,n)}));return i.find(a=>a.px>=Zl)??i.reduce((a,o)=>o.px>a.px?o:a)}function u1(t,e,n,r){let s=[];for(let i=0;i<6;i++){let a=Math.PI/3*i+(r?0:Math.PI/6);s.push(`${t+n*Math.cos(a)},${e+n*Math.sin(a)}`)}return s.join(" ")}var p1=0;function um(t,e={}){let n=`pads${++p1}`,r={layout:"hex",rows:7,cols:6,baseMidi:48,rowStep:5,colStep:2,highlight:new Set,highlight2:new Set,labels:"note",names:null,cellSize:44,onTap:null,colorByPc:!1,roles:null,now:new Set,pads:null,fit:!1,turned:!1,set:null,scale:null,onNote:null,onLayout:null,label:null,...e.pads?{rows:5}:{},...e};r.highlight=new Set(r.highlight),r.highlight2=new Set(r.highlight2),r.now=new Set(r.now);let s=document.createElementNS(dr,"svg");s.setAttribute("role","group"),t.replaceChildren(s);let i=new Map,a=[],o=[],l=-1,d=0,m=0,g=0,f=null,x=!0,v=!1,y=()=>!!(r.onTap||r.onNote),b=()=>!!(r.pads||r.fit),p=document.createElementNS(dr,"path");p.setAttribute("class","es-pg-ring"),p.setAttribute("aria-hidden","true");function c(){if(!b())return{...r};m=t.clientWidth||360;let k=r.margin??ed,R=r.pads?c1(r.pads,m,k):{id:null,...cm(r,m,k)},F=R.id?vs[R.id]:{},q={...r,...F,scale:F.inSet?r.set?.pcs??null:R.id?null:r.scale,cols:R.cols,cellSize:R.unit,margin:k};for(;q.cols>om(q)&&Math.max(...im(q).map(he=>he.midi))>127;)q.cols--;return g=R.px,f={wanted:r.pads,shown:R.id,cols:q.cols,px:R.px},q}function u(){let k=vs[f.shown],R=vs[r.pads];return`${f.shown===r.pads||!R?"":`${R.name} needs more room than there is here, so the pads show ${k.name} instead. `}${k.name}: ${k.hint}.`}function h(){let k=s.ownerDocument?.activeElement,R=!!k&&k!==s&&s.contains(k),F=a[l],q=c();a=im(q),o=[];let he=r.set?new Set(r.set.pcs):null;s.setAttribute("aria-label",r.label??(r.set?`Pads, ${r.set.name??[...he].map(Q=>bs[Q]).join(", ")} on ${bs[r.set.tonic]} marked`:"Pitch grid")),s.classList.toggle("es-pg-plays",!!r.onNote);let Y=q.cellSize,ae=Math.max(...a.map(Q=>Q.x))+1,ue=Math.max(...a.map(Q=>Q.y))+1,pe=q.margin??.6;s.setAttribute("viewBox",`-${Y*pe} -${Y*pe} ${ae*Y+Y*2*pe} ${ue*Y+Y*2*pe}`),s.style.width=b()?"100%":`${ae*Y}px`,s.style.maxWidth=b()&&m>=lm?`${Math.ceil(ae*Y+Y*2*pe)}px`:"",s.style.marginInline=b()?"auto":"",s.style.height=b()?"auto":"",s.style.display=b()?"block":"";let ct=[];for(let Q of a){let ut=Q.x*Y+Y/2,sn=Q.y*Y+Y/2,Cn=r.highlight.has(Q.pc),An=r.highlight2.has(Q.pc),ad=q.layout!=="square",In=!!he&&!he.has(Q.pc),fr=In?Math.min(1,Math.max(.8,Zl/(dm(q.layout)*Y))):1,J=ad?document.createElementNS(dr,"polygon"):document.createElementNS(dr,"rect");ad?J.setAttribute("points",u1(ut,sn,Y*.55*fr,q.turned)):(J.setAttribute("x",ut-Y*.46*fr),J.setAttribute("y",sn-Y*.46*fr),J.setAttribute("width",Y*.92*fr),J.setAttribute("height",Y*.92*fr),J.setAttribute("rx",Y*.18));let fa=r.roles?.get(Q.pc)??null;if(he){let Z=Q.pc===r.set.tonic;J.setAttribute("fill",In?"var(--es-bg)":Z?"var(--es-accent)":"var(--es-bg-raised)"),J.setAttribute("stroke",In?"var(--es-border-strong)":Z?"var(--es-accent)":"var(--es-fg-2)"),J.setAttribute("stroke-width",In?"1":"2"),In&&J.setAttribute("stroke-dasharray","4 3")}else if(r.roles){let Z=cr[fa]??cr.off;J.setAttribute("fill",Z.fill),J.setAttribute("stroke",Z.stroke),J.setAttribute("stroke-width",String(Z.width)),Z.dash&&J.setAttribute("stroke-dasharray",Z.dash)}else r.colorByPc?(J.setAttribute("fill",`var(--es-pc-pad-${Q.pc})`),J.setAttribute("stroke",Cn||An?"var(--es-fg)":"var(--es-border-strong)"),J.setAttribute("stroke-width",Cn||An?"3":"1")):(J.setAttribute("fill",Cn?"var(--es-dim-breath)":An?"var(--es-dim-pressure)":"var(--es-bg-raised)"),J.setAttribute("stroke",Cn||An?"var(--es-border-strong)":"var(--es-border)"),J.setAttribute("stroke-width","1"));if(r.now.has(Q.pc)&&J.classList.add("es-pg-now"),J.dataset.midi=String(Q.midi),J.dataset.cell=`${Q.row},${Q.col}`,y()&&(J.setAttribute("role","button"),J.setAttribute("tabindex","-1"),J.setAttribute("aria-label",G(Q)),r.onTap&&J.setAttribute("aria-pressed",String(Cn||An)),J.style.cursor="pointer"),o.push(J),ct.push(J),r.labels!=="none"&&!In){let Z=document.createElementNS(dr,"text");Z.setAttribute("x",ut),Z.setAttribute("y",sn),Z.setAttribute("text-anchor","middle"),Z.setAttribute("dominant-baseline","central"),Z.setAttribute("font-size",String(Y*.32)),Z.setAttribute("font-family","var(--es-font-sans)"),Z.setAttribute("fill",he?Q.pc===r.set.tonic?"var(--es-accent-fg)":"var(--es-fg)":r.roles?(cr[fa]??cr.off).text:r.colorByPc?`var(--es-pc-pad-ink-${Q.pc})`:Cn||An?"var(--es-accent-fg)":"var(--es-fg-2)"),Z.setAttribute("pointer-events","none"),Z.textContent=W(Q),ct.push(Z)}let ma=r.roles&&!he?(cr[fa]??cr.off).glyph:"";if(ma){let Z=document.createElementNS(dr,"text");Z.setAttribute("x",ut+Y*.28),Z.setAttribute("y",sn-Y*.24),Z.setAttribute("text-anchor","middle"),Z.setAttribute("dominant-baseline","central"),Z.setAttribute("font-size",String(Y*.26)),Z.setAttribute("fill",ma==="\u2298"?"var(--es-danger)":"var(--es-fg-muted)"),Z.setAttribute("pointer-events","none"),Z.textContent=ma,ct.push(Z)}}if(s.replaceChildren(...ct,p),y()){let Q=F?a.findIndex(ut=>ut.row===F.row&&ut.col===F.col):-1;l=Q>=0?Q:N(),o[l]?.setAttribute("tabindex","0"),R&&o[l]?.focus()}A(),w(),f&&r.pads&&r.onLayout?.({...f,words:u()})}function N(){return r.set?Math.max(0,a.reduce((k,R,F)=>R.pc===r.set.tonic&&(k<0||R.midi<a[k].midi)?F:k,-1)):0}let S=k=>o.indexOf(k);function A(){let k=new Set([...i.values()].map(R=>`${R.row},${R.col}`));for(let R of o)R.classList.toggle("es-pg-held",k.has(R.dataset.cell))}function w(){let k=x&&o.includes(document.activeElement)?document.activeElement:null;if(!k){p.removeAttribute("d");return}let R=k.getAttribute("points")?.split(" ").map(ae=>ae.split(",").map(Number))??(()=>{let[ae,ue,pe,ct]=["x","y","width","height"].map(Q=>Number(k.getAttribute(Q)));return[[ae,ue],[ae+pe,ue],[ae+pe,ue+ct],[ae,ue+ct]]})(),F=R.reduce((ae,ue)=>ae+ue[0],0)/R.length,q=R.reduce((ae,ue)=>ae+ue[1],0)/R.length,he=Math.max(...R.map(([ae,ue])=>Math.hypot(ae-F,ue-q))),Y=(he+5)/he;p.setAttribute("d",`M${R.map(([ae,ue])=>`${F+(ae-F)*Y} ${q+(ue-q)*Y}`).join("L")}Z`)}function T(k,R,F){I(k),i.set(k,R),A(),r.onNote?.({type:"on",id:`${n}-${k}`,pitch:R.midi,press:F,timbre:.5})}function I(k){let R=i.get(k);R&&(i.delete(k),A(),r.onNote?.({type:"off",id:`${n}-${k}`,pitch:R.midi,press:0,timbre:.5}),i.size||C())}function z(k){k<0||k===l||!o[k]||(o[l]?.setAttribute("tabindex","-1"),l=k,o[k].setAttribute("tabindex","0"),o[k].focus())}let V=k=>r.turned?k.y:k.x;function X(k,R){let F=-1;return a.forEach((q,he)=>{if(q.row!==k.row+R)return;let Y=Math.abs(V(q)-d),ae=F<0?1/0:Math.abs(V(a[F])-d);Y<ae+1e-9&&(F=he)}),F}let U=k=>a.reduce((R,F,q)=>k*F.midi>k*a[R].midi?q:R,0);s.addEventListener("keydown",k=>{let R=S(k.target);if(R<0||!y()||k.altKey||k.ctrlKey||k.metaKey)return;x=!0;let F=a[R],q=r.turned?{ArrowLeft:"ArrowDown",ArrowRight:"ArrowUp",ArrowUp:"ArrowLeft",ArrowDown:"ArrowRight"}[k.key]??k.key:k.key,he={ArrowLeft:()=>a[R-1]?.row===F.row?R-1:R,ArrowRight:()=>a[R+1]?.row===F.row?R+1:R,ArrowUp:()=>X(F,-1),ArrowDown:()=>X(F,1),Home:()=>U(-1),End:()=>U(1)}[q];he?(k.preventDefault(),v=q==="ArrowUp"||q==="ArrowDown",z(he()),v=!1,w()):(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),r.onNote&&!k.repeat&&!i.has("key")&&T("key",F,.6),r.onTap?.(F))}),s.addEventListener("keyup",k=>{(k.key==="Enter"||k.key===" ")&&I("key")});let tt=k=>{let R=S(k.target);R<0||(R!==l&&(o[l]?.setAttribute("tabindex","-1"),l=R,o[R].setAttribute("tabindex","0")),v||(d=V(a[R])),w())},We=()=>{I("key"),x=!0,p.removeAttribute("d")};t.addEventListener("focusin",tt),t.addEventListener("focusout",We);let qe=-1/0,O=null;s.addEventListener("pointerdown",k=>{x=!1;let R=S(k.target);if(!(R<0||k.button>0||!r.onNote)){qe=performance.now(),O=a[R];try{s.setPointerCapture?.(k.pointerId)}catch{}T(`p${k.pointerId}`,a[R],k.pointerType==="pen"&&k.pressure>0?k.pressure:.6)}});for(let k of["pointerup","pointercancel","lostpointercapture"])s.addEventListener(k,R=>{qe=performance.now(),I(`p${R.pointerId}`)});s.addEventListener("click",k=>{let R=a[S(k.target)]??O;O=null,R&&(r.onTap?.(R),r.onNote&&performance.now()-qe>500&&(T("press",R,.6),setTimeout(()=>I("press"),400)))});function G(k){let R=Math.floor(k.midi/12)-1,F=r.names?.get(k.pc)??bs[k.pc];if(r.set)return`${F}${R}, ${k.pc===r.set.tonic?"the tonic":new Set(r.set.pcs).has(k.pc)?"in the set":"outside the set"}`;let q=r.roles?.get(k.pc);return q?`${F}${R}, ${q} tone`:`${F}${R}`}function W(k){return r.labels==="midi"?String(k.midi):r.names?.has(k.pc)?r.names.get(k.pc):r.labels==="pc"?String(k.pc):bs[k.pc]}function C(){if(!b()||i.size)return;let k=t.clientWidth;k&&(Math.abs(k-m)>20||k<m&&g*k/m<Zl)&&h()}let j=typeof ResizeObserver=="function"?new ResizeObserver(C):null;return j?.observe(t),h(),{el:s,get layout(){return f&&{...f}},update(k){Object.assign(r,k),k.highlight!==void 0&&(r.highlight=new Set(k.highlight)),k.highlight2!==void 0&&(r.highlight2=new Set(k.highlight2)),k.now!==void 0&&(r.now=new Set(k.now)),h()},destroy(){j?.disconnect();for(let k of[...i.keys()])I(k);t.removeEventListener("focusin",tt),t.removeEventListener("focusout",We),s.remove()}}}E();function pm(t){if(/^[1-9]$/.test(t.key))return Number(t.key);let e=!t.shiftKey&&/^Digit([1-9])$/.exec(t.code??"");return e?Number(e[1]):0}var f1=650;function fm(t,e={}){let n={label:"Chords",chords:[],value:null,numberKeys:!0,disabled:!1,hidden:!1,onChoose:null,onRelease:null,...e},r=document.createElement("div");r.className="es-chords",r.setAttribute("role","group"),t.replaceChildren(r);let s=(u=n.chords)=>u.map(h=>typeof h=="string"?h:h.symbol),i=u=>!!o&&u.length===o.length&&u.every((h,N)=>h===o[N]),a=[],o=null,l=0,d=0,m=new Map;function g(u,h){n.disabled||!a[h]||m.has(u)||(m.set(u,h),n.value!==h&&(n.value=h,l=h,y()),n.onChoose?.(h))}function f(u){if(!m.has(u))return;let h=m.get(u);m.delete(u),h===n.value&&![...m.values()].includes(h)&&n.onRelease?.(h)}let x=()=>{clearTimeout(d),[...m.keys()].forEach(f)};function v(u){let h=a.indexOf(document.activeElement);a=u.map((N,S)=>{let A=document.createElement("button");A.type="button",A.className="es-chord";let w=document.createElement("span");w.className="es-chord-key",w.setAttribute("aria-hidden","true");let T=document.createElement("span");T.className="es-chord-name",T.textContent=N;let I=document.createElement("span");I.className="es-chord-detail",T.append(I),A.append(w,T);let z=!1;A.addEventListener("pointerdown",V=>{if(!V.button){z=!0;try{A.setPointerCapture(V.pointerId)}catch{}g(`pointer ${V.pointerId}`,S)}}),A.addEventListener("pointercancel",()=>{z=!1});for(let V of["pointerup","pointercancel","lostpointercapture"])A.addEventListener(V,X=>f(`pointer ${X.pointerId}`));return A.addEventListener("click",()=>{if(z){z=!1;return}f("click"),clearTimeout(d),g("click",S),d=setTimeout(()=>f("click"),f1)}),A.addEventListener("focus",()=>{l=S,Ql(a,l)}),A}),r.replaceChildren(...a),r.style.setProperty("--es-chords-ch",String(Math.min(14,Math.max(4,...u.map(N=>[...N].length))))),l=Math.max(0,Math.min(a.length-1,a[n.value]?n.value:l)),h>=0&&a[Math.min(h,a.length-1)]?.focus()}function y(){let u=s();i(u)||(o=u,v(u)),r.hidden=!!n.hidden,r.setAttribute("aria-label",n.label);let h=n.numberKeys&&Jl();r.classList.toggle("es-chords-plain",!h),a.forEach((N,S)=>{let A=h&&S<9?String(S+1):"";N.disabled=!!n.disabled,N.setAttribute("aria-pressed",String(S===n.value));let w=n.chords[S].detail??"",T=N.lastChild.lastChild;T.textContent=w,T.hidden=!w,N.setAttribute("aria-label",[u[S],w,A&&`key ${A}`].filter(Boolean).join(", ")),N.firstChild.textContent=A,N.firstChild.hidden=!A}),Ql(a,l)}let b=()=>{let u=a.findIndex(h=>h.offsetTop>a[0].offsetTop);return u<0?0:u};r.addEventListener("keydown",u=>{let h=a.indexOf(u.target);if(h<0||Xl(u))return;if(Yl(u)){u.preventDefault(),u.repeat||g(`key ${u.key}`,h);return}let N=aa(u.key,h,a.length,{cols:b()});N!==null&&(u.preventDefault(),a[N].focus())});let p=u=>{let h=pm(u);!h||h>a.length||!n.numberKeys||n.hidden||n.disabled||u.defaultPrevented||!r.isConnected||!nm(u)||u.target?.closest?.("dialog[open], [role='dialog']")||(u.preventDefault(),u.repeat||g(`digit ${u.code||h}`,h-1))},c=u=>{Yl(u)&&a.includes(u.target)&&u.preventDefault(),f(`key ${u.key}`),f(`digit ${u.code||pm(u)}`)};return document.addEventListener("keydown",p),document.addEventListener("keyup",c),globalThis.addEventListener("blur",x),globalThis.addEventListener("enkerli:prefs",y),y(),{el:r,get value(){return n.value},update(u){(u.hidden||u.disabled||u.chords&&!i(s(u.chords)))&&x(),Object.assign(n,u),u.value!=null&&!a.includes(document.activeElement)&&(l=Math.max(0,Math.min(s().length-1,u.value))),y()},destroy(){x(),document.removeEventListener("keydown",p),document.removeEventListener("keyup",c),globalThis.removeEventListener("blur",x),globalThis.removeEventListener("enkerli:prefs",y),r.remove()}}}var En=Yf(React),ys=En(Xf),mm=En(em),hm=En(rm),gm=En(sm),bm=En(um),vm=En(fm),m1=En(tm),Sn=({label:t,options:e,value:n,onChange:r})=>React.createElement(m1,{label:t,showLabel:!0,value:n,onChange:r,options:e.map(([s,i])=>({value:s,label:i}))}),Se=({small:t,quiet:e,primary:n,className:r="",...s})=>React.createElement("button",{type:"button",...s,className:["es-btn",t&&"es-small",e&&"es-quiet",n&&"es-primary",r].filter(Boolean).join(" ")});E();E();var Nn=[{id:"ionian",name:"Ionian",mask:2741,family:"Diatonic"},{id:"dorian",name:"Dorian",mask:1709,family:"Diatonic"},{id:"phrygian",name:"Phrygian",mask:1451,family:"Diatonic"},{id:"lydian",name:"Lydian",mask:2773,family:"Diatonic"},{id:"mixolydian",name:"Mixolydian",mask:1717,family:"Diatonic"},{id:"aeolian",name:"Aeolian",mask:1453,family:"Diatonic"},{id:"locrian",name:"Locrian",mask:1387,family:"Diatonic"},{id:"pentMaj",name:"Major",mask:661,family:"Pentatonic"},{id:"suspended",name:"Suspended",mask:1189,family:"Pentatonic"},{id:"manGong",name:"Man Gong",mask:1321,family:"Pentatonic"},{id:"ritusen",name:"Ritusen",mask:677,family:"Pentatonic"},{id:"pentMin",name:"Minor",mask:1193,family:"Pentatonic"},{id:"jazzMinor",name:"Jazz Minor",mask:2733,family:"Jazz Minor"},{id:"dorianFlat2",name:"Dorian \u266D2",mask:1707,family:"Jazz Minor"},{id:"lydianAug",name:"Lydian Aug.",mask:2901,family:"Jazz Minor"},{id:"lydianDom",name:"Lydian Dom.",mask:1749,family:"Jazz Minor"},{id:"mixoFlat6",name:"Mixo. \u266D6",mask:1461,family:"Jazz Minor"},{id:"halfDim",name:"Half-Dim.",mask:1389,family:"Jazz Minor"},{id:"altered",name:"Altered",mask:1371,family:"Jazz Minor"},{id:"harmMinor",name:"Harmonic Minor",mask:2477,family:"Harm. Minor"},{id:"locrianNat6",name:"Locrian \u266E6",mask:1643,family:"Harm. Minor"},{id:"ionianSharp5",name:"Ionian \u266F5",mask:2869,family:"Harm. Minor"},{id:"ukrainianDor",name:"Ukrainian Dor.",mask:1741,family:"Harm. Minor"},{id:"phrygianDom",name:"Phrygian Dom.",mask:1459,family:"Harm. Minor"},{id:"lydianSharp2",name:"Lydian \u266F2",mask:2777,family:"Harm. Minor"},{id:"ultraLocrian",name:"Ultra Locrian",mask:859,family:"Harm. Minor"},{id:"chromatic",name:"Chromatic",mask:4095,family:"Symmetric"},{id:"wholeTone",name:"Whole Tone",mask:1365,family:"Symmetric"},{id:"dimWH",name:"Dim. WH",mask:2925,family:"Symmetric"},{id:"dimHW",name:"Dim. HW",mask:1755,family:"Symmetric"},{id:"augmented",name:"Augmented",mask:2457,family:"Symmetric"},{id:"bebopDom",name:"Dominant",mask:3765,family:"Bebop"},{id:"bebopMaj",name:"Major",mask:2997,family:"Bebop"},{id:"bebopMin",name:"Minor",mask:3501,family:"Bebop"},{id:"bebopMelMin",name:"Mel. Minor",mask:3757,family:"Bebop"},{id:"blues",name:"Blues",mask:1257,family:"Blues"},{id:"majBlues",name:"Major Blues",mask:669,family:"Blues"},{id:"chordMaj",name:"Major",mask:145,family:"Chordal"},{id:"chordMin",name:"Minor",mask:137,family:"Chordal"},{id:"chordDim",name:"Diminished",mask:73,family:"Chordal"},{id:"chordAug",name:"Augmented",mask:273,family:"Chordal"},{id:"chordSus2",name:"Sus 2",mask:133,family:"Chordal"},{id:"chordSus4",name:"Sus 4",mask:161,family:"Chordal"},{id:"chordMaj7",name:"Maj 7",mask:2193,family:"Chordal"},{id:"chordMin7",name:"Min 7",mask:1161,family:"Chordal"},{id:"chordDom7",name:"Dom 7",mask:1169,family:"Chordal"},{id:"chordHalfDim7",name:"Half-Dim 7",mask:1097,family:"Chordal"},{id:"chordDim7",name:"Dim 7",mask:585,family:"Chordal"}],h1=["C","C\u266F","D","D\u266F","E","F","F\u266F","G","G\u266F","A","A\u266F","B"],g1=["C","D\u266D","D","E\u266D","E","F","G\u266D","G","A\u266D","A","B\u266D","B"];function Lt(t,e){return(e?g1:h1)[(t%12+12)%12]}var ym=[...new Set(Nn.map(t=>t.family))].map(t=>({name:t,modes:Nn.filter(e=>e.family===t)})),xm=4095,b1=(t,e)=>(t>>(e%12+12)%12&1)===1,td=(t,e)=>Array.from({length:12},(n,r)=>r).filter(n=>b1(t,n-e)),wm=(t,e,n)=>(t^1<<((n-e)%12+12)%12)&xm,Pt=t=>td(t,0).length,nd=t=>Nn.find(e=>e.mask===(t&xm))??null;function yt(t){let e=nd(t);return e?e.family==="Pentatonic"&&/^(Major|Minor)$/.test(e.name)?`${e.name} pentatonic`:{Bebop:`${e.name} bebop`,Chordal:`${e.name} chord`}[e.family]??e.name:"own set"}var la=t=>t===1?"1 note":`${t} notes`,km=(t,e)=>Lt(t,e)+(Math.floor(t/12)-1);function Em(t){let e=/^\s*([a-g])([#♯b♭]?)(-?\d+)\s*$/i.exec(t);if(!e){let n=Number(t);return t.trim()&&Number.isInteger(n)?n:null}return"c d ef g a b".indexOf(e[1].toLowerCase())+(/[#♯]/.test(e[2])?1:e[2]?-1:0)+(Number(e[3])+1)*12}var Sm=Array.from({length:12},(t,e)=>e);function da({mask:t,root:e,flats:n,onSet:r}){let s=React.useMemo(()=>new Map(Sm.map(d=>[d,Lt(d,n)])),[n]),i=d=>r(d&4095,e),a=d=>i(wm(t,e,d)),o=td(t,e),l=nd(t);return React.createElement("div",{className:"pf-set"},React.createElement("div",{className:"pf-shapes"},React.createElement(gm,{key:`ring ${n}`,pcs:o,root:e,names:s,size:220,onToggle:a,hostProps:{className:"pf-ring"}}),React.createElement(bm,{key:`grid ${n}`,label:"The set on a grid of pads. Pressing one adds or removes that note in every octave.",fit:!0,layout:"square",rows:5,cols:5,rowStep:5,colStep:1,baseMidi:48+e,margin:.1,names:s,set:{pcs:o,tonic:e,name:yt(t)},onTap:d=>a(d.pc),hostProps:{className:"pf-grid"}})),React.createElement("p",{className:"es-note"},s.get(e)," ",yt(t),", ",la(Pt(t)),o.length?`: ${v1(e,o).map(d=>s.get(d)).join(" ")}`:""),React.createElement("div",{className:"es-row"},React.createElement("label",{className:"es-field"},"Root",React.createElement("select",{className:"es-control",value:e,onChange:d=>r(t,Number(d.target.value))},Sm.map(d=>React.createElement("option",{key:d,value:d},s.get(d))))),React.createElement("label",{className:"es-field"},"Scale",React.createElement("select",{className:"es-control",value:l?.id??"own",onChange:d=>{let m=Nn.find(g=>g.id===d.target.value);m&&i(m.mask)}},!l&&React.createElement("option",{value:"own"},"Own set"),ym.map(d=>React.createElement("optgroup",{key:d.name,label:d.name},d.modes.map(m=>React.createElement("option",{key:m.id,value:m.id},m.name," (",Pt(m.mask),")")))))),React.createElement(y1,{mask:t,onChange:i})),React.createElement("div",{className:"es-row"},React.createElement(Se,{small:!0,onClick:()=>i(4095)},"All twelve"),React.createElement(Se,{small:!0,onClick:()=>i(~t)},"The other notes"),React.createElement(Se,{small:!0,onClick:()=>i(1)},"Only the root")))}var v1=(t,e)=>[...e].sort((n,r)=>(n-t+12)%12-(r-t+12)%12);function y1({mask:t,onChange:e}){let[n,r]=React.useState(null),s=()=>{if(n===null)return;let i=Number(n);n.trim()&&Number.isInteger(i)&&i>=0&&i<=4095?e(i):ms("A set number is a whole number from 0 to 4095."),r(null)};return React.createElement("label",{className:"es-field"},"Set number",React.createElement("input",{className:"es-control es-num pf-setnum",inputMode:"numeric",value:n??String(t&4095),onChange:i=>r(i.target.value),onBlur:s,onKeyDown:i=>{i.key==="Enter"&&s(),i.key==="Escape"&&r(null)}}))}E();E();var ur=[8,7,6,5,4,3],x1={8:[0,2,3,5,6,8,9,11],7:[0,2,4,5,7,9,11],6:[0,2,4,6,8,10],5:[0,2,4,7,9],4:[0,3,6,9],3:[0,4,8]},Mn=t=>x1[t]??[],pr=t=>t.reduce((e,n)=>e|1<<(n%12+12)%12,0),rn=t=>t*7%12,rd=t=>t*7%12,w1=[["maj7",[0,4,7,11]],["dom7",[0,4,7,10]],["min7",[0,3,7,10]],["halfDim7",[0,3,6,10]],["dim7",[0,3,6,9]],["minMaj7",[0,3,7,11]],["maj",[0,4,7]],["min",[0,3,7]],["dim",[0,3,6]],["aug",[0,4,8]],["sus4",[0,5,7]]];function k1(t,e){let n=t.map(r=>(r-e+12)%12).sort((r,s)=>r-s).join();return w1.find(([,r])=>r.join()===n)?.[0]??null}var E1=["I","II","III","IV","V","VI","VII","VIII"],S1={dim:"\xB0",dim7:"\xB07",halfDim7:"\xF87",maj7:"\u2206",dom7:"7",min7:"\u207B7",minMaj7:"\u207B\u2206",aug:"+",sus4:"sus"};function N1(t,e){let n=E1[t]??String(t+1);return(["min","min7","minMaj7","dim","dim7","halfDim7"].includes(e)?n.toLowerCase():n)+(S1[e]??"")}function Nm(t,e){let n=Mn(t).map(s=>(s+e)%12),r=s=>n.map((i,a)=>{let o=s.map(l=>n[(a+l)%n.length]);return{root:i,pcs:o,numeral:N1(a,k1(o,i))}});return[{id:"triads",tag:"3",words:"Three notes on",chords:r([0,2,4])},{id:"sus",tag:"s",words:"Suspended on",chords:r([0,3,4])},...t>5?[{id:"sevenths",tag:"7",words:"Four notes on",chords:r([0,2,4,6])}]:[]]}var xt=420,id=Math.PI*2,ca=(t,e)=>`${xt+t*Math.cos(e)} ${xt+t*Math.sin(e)}`;function M1(t,e,n,r){let s=-Math.PI/2+n/r*id+.01,i=-Math.PI/2+(n+1)/r*id-.01;return`M${ca(e,s)} A${e} ${e} 0 0 1 ${ca(e,i)} L${ca(t,i)} A${t} ${t} 0 0 0 ${ca(t,s)}Z`}var sd=(t,e,n)=>{let r=-Math.PI/2+(e+.5)/n*id;return{x:xt+t*Math.cos(r),y:xt+t*Math.sin(r)}};function Mm({mask:t,root:e,flats:n,onSet:r}){let[s,i]=React.useState(null),[a,o]=React.useState(null),[l,d]=React.useState(()=>[Math.max(0,ur.indexOf(Pt(t))),rd(e)]),m=React.useRef(null),g=w=>Lt(w,n),f=s??(ur.includes(Pt(t))?Pt(t):7),x=React.useRef(!1);React.useLayoutEffect(()=>{x.current&&(x.current=!1,m.current?.querySelector('[tabindex="0"]')?.focus())});let v=(w,T)=>{i(w),o(null),r(pr(Mn(w)),T)},y=()=>{i(null),o(null),d([Math.max(0,ur.indexOf(s)),rd(b.current)])},b=React.useRef(e);a||(b.current=e);let p=s===null?[]:Mn(s).map(w=>(w+b.current)%12),c=s===null?ur.map((w,T)=>({id:`n${w}`,tag:String(w),outer:358-T*45,inner:358-T*45-40,wedges:Array.from({length:12},(I,z)=>({words:`${g(rn(z))} ${yt(pr(Mn(w)))}, ${w} notes`,look:w===7||w===5?"strong":"soft",on:(t&4095)===pr(Mn(w))&&e===rn(z),press:()=>{v(w,rn(z)),d([0,z])}}))})):[{id:"roots",tag:"",outer:358,inner:304,wedges:Array.from({length:12},(w,T)=>{let I=rn(T);return{words:`Root ${g(I)}${p.includes(I)?", in the set":""}`,look:I===b.current?"root":p.includes(I)?"strong":"faint",on:I===b.current,dot:!!a&&a.pcs.includes(I),press:()=>v(s,I)}})},...Nm(s,b.current).map((w,T)=>({id:w.id,tag:w.tag,outer:292-T*62,inner:292-T*62-54,wedges:w.chords.map((I,z)=>{let V=`${w.id} ${z}`,X=a?.key===V;return{words:`${w.words} ${I.numeral}: ${I.pcs.map(g).join(" ")}`,look:"soft",on:X,press:()=>{X?v(s,b.current):(o({key:V,...I}),r(pr(I.pcs.map(U=>(U-I.root+12)%12)),I.root))}}})}))],u=Math.min(l[0],c.length-1),h=[u,Math.min(l[1],c[u].wedges.length-1)],N=(w,T)=>{d([w,T]),m.current?.querySelector(`[data-at="${w} ${T}"]`)?.focus()},S=w=>{let[T,I]=h,z=c[T].wedges.length;if(w.key==="Enter"||w.key===" "){w.preventDefault(),x.current=!0,c[T].wedges[I].press();return}if(w.key==="Escape"&&s!==null){w.preventDefault(),x.current=!0,y();return}let V=U=>[U,Math.floor((I+.5)/z*c[U].wedges.length)],X={ArrowRight:[T,(I+1)%z],ArrowLeft:[T,(I+z-1)%z],ArrowUp:V(Math.max(0,T-1)),ArrowDown:V(Math.min(c.length-1,T+1)),Home:[T,0],End:[T,z-1]}[w.key];X&&(w.preventDefault(),N(...X))},A=a?[a.numeral,g(a.root)]:s===null?["12","roots"]:[g(e),C1(s)];return React.createElement("div",{className:"pf-browser"},React.createElement("svg",{ref:m,className:"pf-rings",viewBox:"0 0 840 840",role:"group",onKeyDown:S,"aria-label":s===null?"Sets by size, on the circle of fifths. Arrows move, Enter opens one.":`Sets of ${s} notes. Arrows move, Enter chooses, Escape goes back.`},c.map((w,T)=>React.createElement("g",{key:w.id},w.wedges.map((I,z)=>React.createElement("path",{key:z,d:M1(w.inner,w.outer,z,w.wedges.length),className:`pf-wedge pf-${I.look}`,"data-at":`${T} ${z}`,role:"button","aria-label":I.words,"aria-pressed":I.on,tabIndex:T===h[0]&&z===h[1]?0:-1,onClick:()=>{x.current=!0,d([T,z]),I.press()}},React.createElement("title",null,I.words))),w.wedges.map((I,z)=>I.dot&&React.createElement("circle",{key:`d${z}`,className:"pf-dot",r:"9",cx:sd((w.inner+w.outer)/2,z,w.wedges.length).x,cy:sd((w.inner+w.outer)/2,z,w.wedges.length).y})))),React.createElement("g",{"aria-hidden":"true"},c.map(w=>w.tag&&React.createElement("text",{key:w.id,className:"pf-tag",x:xt,y:xt-(w.inner+w.outer)/2},w.tag)),Array.from({length:12},(w,T)=>{let I=sd(388,T,12);return React.createElement("text",{key:T,className:rn(T)===e?"pf-now":"",x:I.x,y:I.y},g(rn(T)))}),React.createElement("text",{className:"pf-big",x:xt,y:xt-12},A[0]),React.createElement("text",{x:xt,y:xt+30},A[1]))),React.createElement("div",{className:"es-row"},React.createElement("label",{className:"es-field"},"Notes in the set",React.createElement("select",{className:"es-control",value:f,onChange:w=>v(Number(w.target.value),b.current)},ur.map(w=>React.createElement("option",{key:w,value:w},w,": ",yt(pr(Mn(w))))))),React.createElement("label",{className:"es-field"},"Root",React.createElement("select",{className:"es-control",value:b.current,onChange:w=>v(f,Number(w.target.value))},Array.from({length:12},(w,T)=>rn(T)).map(w=>React.createElement("option",{key:w,value:w},g(w))))),s!==null&&React.createElement(Se,{small:!0,onClick:y},"Back to every size")),React.createElement("p",{className:"es-note"},s===null?"Each ring is a size, from eight notes outside to three inside; each wedge is a root, a fifth apart. Press one to use it and look inside.":"The outer ring changes the root. Inside are the chords made of every other note, of neighbours a fourth and a fifth away, and of four notes."))}var C1=t=>`${t} notes`;E();var ua=(t,e)=>t.label||`${Lt(t.root,e)} ${yt(t.mask)}`;function Cm({state:t,flats:e,onSelect:n,onPad:r}){let{pads:s,pcsMask:i,pcsRoot:a}=t,o=s.findIndex(b=>b.selected),[l,d]=React.useState(Math.max(0,o)),[m,g]=React.useState(null),f=s[l],x=l+1,v=b=>{let{mask:p,root:c,label:u}={...f,...b};r(l,p,c,u)},y=b=>{n(b===o?-1:b),d(b),m&&g(s[b])};return React.createElement("section",{className:"es-card pf-panel","aria-label":"Pads"},React.createElement("p",{className:"es-note"},"A pad that is on is used in place of the main set. Press it again to turn it off."),React.createElement(vm,{label:"Sets on pads",value:o<0?null:o,onChoose:y,hostProps:{className:"pf-pads"},chords:s.map(b=>({symbol:ua(b,e),detail:la(Pt(b.mask))}))}),React.createElement("div",{className:"es-row"},React.createElement(Se,{small:!0,"aria-expanded":!!m,onClick:()=>g(m?null:f)},m?"Done":`Edit pad ${x}`),React.createElement(Se,{small:!0,onClick:()=>v({mask:i,root:a})},"Put the main set in pad ",x),o>=0&&React.createElement(Se,{small:!0,onClick:()=>n(-1)},"Turn pad ",o+1," off")),m&&React.createElement("div",{className:"pf-editor",role:"group","aria-label":`Pad ${x}`,onKeyDown:b=>{b.key==="Escape"&&!b.defaultPrevented&&b.target.tagName!=="SELECT"&&g(null)}},React.createElement("div",{className:"es-row"},React.createElement("h3",null,"Pad ",x),React.createElement("label",{className:"es-field"},"Name on the pad",React.createElement("input",{className:"es-control",value:f.label,placeholder:ua({...f,label:""},e),onChange:b=>v({label:b.target.value})})),React.createElement(Se,{small:!0,onClick:()=>r(l,m.mask,m.root,m.label)},"Put it back as it was")),React.createElement(da,{mask:f.mask,root:f.root,flats:e,onSet:(b,p)=>v({mask:b,root:p})})))}E();var A1=t=>`${Math.round(t)}%`,Am=t=>t===0?"off":`${Math.round(t)} ms`,pa=({label:t,value:e,onChange:n,ends:r,off:s})=>React.createElement(ys,{label:t,min:0,max:100,step:1,default:s?0:100,ends:r,value:e*100,format:i=>s&&Math.round(i)===0?"off":A1(i),parse:i=>/^\s*off\s*$/i.test(i)?0:parseFloat(i),onChange:i=>n(i/100)}),I1=[[0,"Follow"],[1,"Nearest"],[2,"Up"],[3,"Down"]],T1=["Up when the melody rises, down when it falls.","To the closest note of the set.","To the next note of the set above.","To the next note of the set below."];function Im({state:t,flats:e,send:n}){let{quantDir:r,quantStrength:s,outputLo:i,outputHi:a}=t;return React.createElement("section",{className:"es-card pf-panel","aria-labelledby":"pf-fold-h"},React.createElement("h2",{id:"pf-fold-h"},"Fold"),React.createElement(Sn,{label:"Move notes",options:I1,value:r,onChange:o=>n("quantDir",o)}),React.createElement("p",{className:"es-note"},T1[r]),React.createElement(pa,{label:"How far",ends:["as played","all the way"],value:s,onChange:o=>n("quantStrength",o)}),React.createElement(mm,{key:String(e),label:"Output range",names:["Lowest","Highest"],steppers:!0,min:0,max:127,step:1,defaults:[0,127],values:[i,a],format:o=>km(o,e),parse:Em,onChange:(o,l)=>{o!==i&&n("outputLo",o),l!==a&&n("outputHi",l)}}))}var _1=[[0,"As played"],[4,"Add notes"],[2,"Spread a chord"],[3,"Split"],[1,"One voice"]],R1={0:"One note in, one note out.",4:"Each note brings the set's own steps above it, as many as eight notes.",2:"Each note brings the next notes of the set above it, as many as eight.",3:"Each new note goes to the next MIDI channel, so every voice can have its own sound.",1:"Not made yet: notes pass as they were played. The Workspace's One voice module does this."},L1=[[0,"Last"],[1,"Lowest"],[2,"Highest"],[3,"First"]],P1=[1,2,3,4].map(t=>[t,String(t)]),z1=t=>String(Math.round(t));function Tm({state:t,send:e}){let{voiceMode:n,monoSelect:r,splitVoices:s,splitChannel:i}=t,a=i+s-1;return React.createElement("section",{className:"es-card pf-panel","aria-labelledby":"pf-voices-h"},React.createElement("h2",{id:"pf-voices-h"},"Voices"),React.createElement(Sn,{label:"Each note",options:_1,value:n,onChange:o=>e("voiceMode",o)}),React.createElement("p",{className:"es-note"},R1[n]),n===1&&React.createElement(Sn,{label:"Keep the note played",options:L1,value:r,onChange:o=>e("monoSelect",o)}),n===3&&React.createElement(React.Fragment,null,React.createElement(Sn,{label:"Voices",options:P1,value:s,onChange:o=>e("splitVoices",o)}),React.createElement(ys,{label:"First channel",curve:"int",min:1,max:13,step:1,default:1,value:i,format:z1,onChange:o=>e("splitChannel",Math.round(o))}),React.createElement("p",{className:"es-note"},s===1?`Every note goes to channel ${i}.`:`Notes go to channels ${i} to ${a} in turn.`)))}var D1=[["0","Off"],["7","1/4"],["6","1/4 triplet"],["5","1/8"],["4","1/8 triplet"],["3","1/16"],["2","1/16 triplet"],["1","1/32"]];function _m({state:t,send:e}){let{timeGrid:n,timeStrength:r,humanizeTime:s,humanizeVel:i,swing:a,lookAheadMs:o}=t;return _t()?React.createElement("section",{className:"es-card pf-panel","aria-labelledby":"pf-time-h"},React.createElement("h2",{id:"pf-time-h"},"Time"),React.createElement("div",{role:"group","aria-label":"Move notes to the grid",className:"es-row"},D1.map(([l,d])=>React.createElement(Se,{key:l,small:!0,"aria-pressed":n===Number(l),onClick:()=>e("timeGrid",Number(l))},d))),n>0&&React.createElement(React.Fragment,null,React.createElement(pa,{label:"How far to the grid",ends:["as played","on the grid"],value:r,onChange:l=>e("timeStrength",l)}),React.createElement(pa,{label:"Swing",off:!0,ends:["straight","swung"],value:a,onChange:l=>e("swing",l)}),a>0&&React.createElement("p",{className:"es-note"},"Swing is kept but not played yet.")),React.createElement(ys,{label:"Loosen time",min:0,max:200,step:1,default:0,value:s,format:Am,parse:parseFloat,onChange:l=>e("humanizeTime",l)}),React.createElement(pa,{label:"Loosen velocity",off:!0,value:i,onChange:l=>e("humanizeVel",l)}),React.createElement(ys,{label:"Look ahead",min:0,max:500,step:1,default:0,value:o,format:Am,parse:parseFloat,onChange:l=>e("lookAheadMs",l)}),o>0&&React.createElement("p",{className:"es-note"},"Everything comes out ",Math.round(o)," ms later, so a late note can still land on the beat.")):React.createElement("section",{className:"es-card pf-panel","aria-labelledby":"pf-time-h"},React.createElement("h2",{id:"pf-time-h"},"Time"),React.createElement("p",null,"Here, each note is played the moment it comes in. Moving notes to the beat is in the PitchFold plugin, which hears the host's tempo."))}var O1={pcsRoot:0,pcsMask:2741,quantDir:0,quantStrength:1,outputLo:0,outputHi:127,useFlats:!1,timeGrid:0,timeStrength:1,humanizeTime:0,humanizeVel:0,swing:0,lookAheadMs:0,voiceMode:0,monoSelect:0,splitVoices:2,splitChannel:1,pads:Array.from({length:16},(t,e)=>({index:e,mask:2741,root:0,label:"",selected:!1}))},j1=[["ionian","Major"],["aeolian","Minor"],["dorian","Dorian"],["mixolydian","Mixolydian"],["pentMin","Minor pentatonic"],["pentMaj","Major pentatonic"],["blues","Blues"],["chromatic","All twelve"]].map(([t,e])=>({words:e,mask:Nn.find(n=>n.id===t)?.mask})).filter(t=>t.mask),U1=[["scale","Scale"],["browse","Browse"],["pads","Pads"],["voices","Voices"],["time","Time"]].map(([t,e])=>({id:t,label:e}));function F1(){let[t,e]=React.useState(O1),[n,r]=React.useState("scale"),s=React.useRef(t);s.current=t;let i=(y,b)=>{e(p=>({...p,[y]:b})),rf(y,b)},a=(y,b)=>{y!==s.current.pcsMask&&i("pcsMask",y),b!==s.current.pcsRoot&&i("pcsRoot",b)},o=y=>{e(b=>({...b,pads:b.pads.map(p=>({...p,selected:p.index===y}))})),sf(y)},l=(y,b,p,c)=>{e(u=>({...u,pads:u.pads.map(h=>h.index===y?{...h,mask:b,root:p,label:c}:h)})),of(y,b,p,c)};React.useEffect(()=>{nf(y=>{y.type==="stateSnapshot"&&e(p=>({...p,...y.snap}));let b=y.type==="paramChange"&&Vl.find(([,p])=>p===y.id);b&&e(p=>({...p,[b[0]]:b[2](y.value)}))})},[]);let{silence:d}=B1(s,a),m=t.useFlats,g=t.pads.find(y=>y.selected),f=`${Lt(t.pcsRoot,m)} ${yt(t.pcsMask)}`,x=g?ua(g,m):f,v=g?`pad ${g.index+1}, in place of ${f}`:"main set";return React.useEffect(()=>{Gf({label:x,detail:v})},[x,v]),React.createElement("div",{className:"pf"},React.createElement("div",{className:"pf-bar"},React.createElement(hm,{label:"PitchFold",bar:!0,selected:n,onChange:y=>{r(y),window.scrollTo({top:0})},tabs:U1}),React.createElement("span",{className:"pf-bar-end"},React.createElement(Sn,{label:"Name notes with",options:[["sharps","Sharps \u266F"],["flats","Flats \u266D"]],value:m?"flats":"sharps",onChange:y=>i("useFlats",y==="flats")}),React.createElement(Se,{onClick:d},"Stop all notes"))),React.createElement("div",{className:"pf-main"},React.createElement("div",null,n==="scale"&&React.createElement("section",{className:"es-card pf-panel","aria-label":"Main set"},g&&React.createElement("div",{className:"es-row"},React.createElement("p",{className:"es-note"},"Pad ",g.index+1," is on, so its set is used and not this one."),React.createElement(Se,{small:!0,onClick:()=>o(-1)},"Turn pad ",g.index+1," off")),React.createElement("div",{className:"es-row",role:"group","aria-label":"Common scales"},j1.map(y=>React.createElement(Se,{key:y.words,small:!0,"aria-pressed":t.pcsMask===y.mask,onClick:()=>a(y.mask,t.pcsRoot)},y.words))),React.createElement(da,{mask:t.pcsMask,root:t.pcsRoot,flats:m,onSet:a})),n==="browse"&&React.createElement("section",{className:"es-card pf-panel","aria-label":"Sets by size"},React.createElement(Mm,{mask:t.pcsMask,root:t.pcsRoot,flats:m,onSet:a})),n==="pads"&&React.createElement(Cm,{state:t,flats:m,onSelect:o,onPad:l}),n==="voices"&&React.createElement(Tm,{state:t,send:i}),n==="time"&&React.createElement(_m,{state:t,send:i})),React.createElement(Im,{state:t,flats:m,send:i})))}function B1(t,e){let[n,r]=React.useState({inputs:[],outputs:[]}),[s,i]=React.useState(""),[a,o]=React.useState(""),[l,d]=React.useState(!ea()),m=React.useRef(null),g=React.useRef(!1);g.current=!!a,m.current??=Rf({on:kf,off:Ef});let f=React.useRef(e);return f.current=e,React.useEffect(()=>{if(_t())return;let x=!1,v=(b,p)=>{x||(f.current(b.mask&4095,Number.isInteger(b.root)?b.root:t.current.pcsRoot),ms(`${b.name||"A set"} arrived from ${p} and is the main set now.`))},y=Nf({onScale:v});return ea()&&yf({onDevices:b=>{x||r(b)},onNote:b=>{g.current&&m.current.play(b,t.current)},onScale:v}).then(b=>{x||(b.ok?r(b.ports):d(!0))}),()=>{x=!0,y()}},[]),React.useEffect(()=>{n.inputs.length&&!n.inputs.some(x=>x.id===s)&&i(n.inputs[0].id)},[n,s]),React.useEffect(()=>{xf(s)},[s,n]),React.useEffect(()=>{wf(a)},[a,n]),React.useEffect(()=>{if(_t())return;let x=v=>v.map(({id:y,name:b})=>({id:y,name:b}));Wf({midi:l?{unavailable:!0}:{inputs:x(n.inputs),outputs:x(n.outputs),selectedInId:s,selectedOutId:a,noneOption:"Not connected",onSelectIn:v=>{m.current.releaseAll(),i(v||"")},onSelectOut:v=>{m.current.releaseAll(),o(v||"")}}})},[n,s,a,l]),{silence:()=>{if(af(),m.current.releaseAll(),g.current)for(let x=1;x<=16;x++)Sf(x);ms(_t()||g.current?"Every note is off, on all sixteen channels.":"No MIDI output is connected, so no note is sounding from here.")}}}var Rm=document.createElement("style");Rm.textContent=[Vp,Hp,Gp,Wp].join(`
`);document.head.append(Rm);Wi();Hf();ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(F1,null));})();
/*! Bundled license information:

react/cjs/react.production.min.js:
  (**
   * @license React
   * react.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.min.js:
  (**
   * @license React
   * scheduler.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.min.js:
  (**
   * @license React
   * react-dom.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

webmidi/dist/esm/webmidi.esm.js:
  (**
   * The `Enumerations` class contains enumerations and arrays of elements used throughout the
   * library. All its properties are static and should be referenced using the class name. For
   * example: `Enumerations.CHANNEL_MESSAGES`.
   *
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `Note` class represents a single musical note such as `"D3"`, `"G#4"`, `"F-1"`, `"Gb7"`, etc.
   *
   * `Note` objects can be played back on a single channel by calling
   * [`OutputChannel.playNote()`]{@link OutputChannel#playNote} or, on multiple channels of the same
   * output, by calling [`Output.playNote()`]{@link Output#playNote}.
   *
   * The note has [`attack`](#attack) and [`release`](#release) velocities set at `0.5` by default.
   * These can be changed by passing in the appropriate option. It is also possible to set a
   * system-wide default for attack and release velocities by using the
   * [`WebMidi.defaults`](WebMidi#defaults) property.
   *
   * If you prefer to work with raw MIDI values (`0` to `127`), you can use [`rawAttack`](#rawAttack) and
   * [`rawRelease`](#rawRelease) to both get and set the values.
   *
   * The note may have a [`duration`](#duration). If it does, playback will be automatically stopped
   * when the duration has elapsed by sending a `"noteoff"` event. By default, the duration is set to
   * `Infinity`. In this case, it will never stop playing unless explicitly stopped by calling a
   * method such as [`OutputChannel.stopNote()`]{@link OutputChannel#stopNote},
   * [`Output.stopNote()`]{@link Output#stopNote} or similar.
   *
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `Utilities` class contains general-purpose utility methods. All methods are static and
   * should be called using the class name. For example: `Utilities.getNoteDetails("C4")`.
   *
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `OutputChannel` class represents a single output MIDI channel. `OutputChannel` objects are
   * provided by an [`Output`](Output) port which, itself, is made available by a device. The
   * `OutputChannel` object is derived from the host's MIDI subsystem and should not be instantiated
   * directly.
   *
   * All 16 `OutputChannel` objects can be found inside the parent output's
   * [`channels`]{@link Output#channels} property.
   *
   * @param {Output} output The [`Output`](Output) this channel belongs to.
   * @param {number} number The MIDI channel number (`1` - `16`).
   *
   * @extends EventEmitter
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `Output` class represents a single MIDI output port (not to be confused with a MIDI channel).
   * A port is made available by a MIDI device. A MIDI device can advertise several input and output
   * ports. Each port has 16 MIDI channels which can be accessed via the [`channels`](#channels)
   * property.
   *
   * The `Output` object is automatically instantiated by the library according to the host's MIDI
   * subsystem and should not be directly instantiated.
   *
   * You can access all available `Output` objects by referring to the
   * [`WebMidi.outputs`](WebMidi#outputs) array or by using methods such as
   * [`WebMidi.getOutputByName()`](WebMidi#getOutputByName) or
   * [`WebMidi.getOutputById()`](WebMidi#getOutputById).
   *
   * @fires Output#opened
   * @fires Output#disconnected
   * @fires Output#closed
   *
   * @extends EventEmitter
   * @license Apache-2.0
   *)
  (**
   * The `Forwarder` class allows the forwarding of MIDI messages to predetermined outputs. When you
   * call its [`forward()`](#forward) method, it will send the specified [`Message`](Message) object
   * to all the outputs listed in its [`destinations`](#destinations) property.
   *
   * If specific channels or message types have been defined in the [`channels`](#channels) or
   * [`types`](#types) properties, only messages matching the channels/types will be forwarded.
   *
   * While it can be manually instantiated, you are more likely to come across a `Forwarder` object as
   * the return value of the [`Input.addForwarder()`](Input#addForwarder) method.
   *
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `InputChannel` class represents a single MIDI input channel (1-16) from a single input
   * device. This object is derived from the host's MIDI subsystem and should not be instantiated
   * directly.
   *
   * All 16 `InputChannel` objects can be found inside the input's [`channels`](Input#channels)
   * property.
   *
   * @fires InputChannel#midimessage
   * @fires InputChannel#unknownmessage
   *
   * @fires InputChannel#noteoff
   * @fires InputChannel#noteon
   * @fires InputChannel#keyaftertouch
   * @fires InputChannel#programchange
   * @fires InputChannel#channelaftertouch
   * @fires InputChannel#pitchbend
   *
   * @fires InputChannel#allnotesoff
   * @fires InputChannel#allsoundoff
   * @fires InputChannel#localcontrol
   * @fires InputChannel#monomode
   * @fires InputChannel#omnimode
   * @fires InputChannel#resetallcontrollers
   *
   * @fires InputChannel#event:nrpn
   * @fires InputChannel#event:nrpn-dataentrycoarse
   * @fires InputChannel#event:nrpn-dataentryfine
   * @fires InputChannel#event:nrpn-dataincrement
   * @fires InputChannel#event:nrpn-datadecrement
   * @fires InputChannel#event:rpn
   * @fires InputChannel#event:rpn-dataentrycoarse
   * @fires InputChannel#event:rpn-dataentryfine
   * @fires InputChannel#event:rpn-dataincrement
   * @fires InputChannel#event:rpn-datadecrement
   *
   * @fires InputChannel#controlchange
   * @fires InputChannel#event:controlchange-controllerxxx
   * @fires InputChannel#event:controlchange-bankselectcoarse
   * @fires InputChannel#event:controlchange-modulationwheelcoarse
   * @fires InputChannel#event:controlchange-breathcontrollercoarse
   * @fires InputChannel#event:controlchange-footcontrollercoarse
   * @fires InputChannel#event:controlchange-portamentotimecoarse
   * @fires InputChannel#event:controlchange-dataentrycoarse
   * @fires InputChannel#event:controlchange-volumecoarse
   * @fires InputChannel#event:controlchange-balancecoarse
   * @fires InputChannel#event:controlchange-pancoarse
   * @fires InputChannel#event:controlchange-expressioncoarse
   * @fires InputChannel#event:controlchange-effectcontrol1coarse
   * @fires InputChannel#event:controlchange-effectcontrol2coarse
   * @fires InputChannel#event:controlchange-generalpurposecontroller1
   * @fires InputChannel#event:controlchange-generalpurposecontroller2
   * @fires InputChannel#event:controlchange-generalpurposecontroller3
   * @fires InputChannel#event:controlchange-generalpurposecontroller4
   * @fires InputChannel#event:controlchange-bankselectfine
   * @fires InputChannel#event:controlchange-modulationwheelfine
   * @fires InputChannel#event:controlchange-breathcontrollerfine
   * @fires InputChannel#event:controlchange-footcontrollerfine
   * @fires InputChannel#event:controlchange-portamentotimefine
   * @fires InputChannel#event:controlchange-dataentryfine
   * @fires InputChannel#event:controlchange-channelvolumefine
   * @fires InputChannel#event:controlchange-balancefine
   * @fires InputChannel#event:controlchange-panfine
   * @fires InputChannel#event:controlchange-expressionfine
   * @fires InputChannel#event:controlchange-effectcontrol1fine
   * @fires InputChannel#event:controlchange-effectcontrol2fine
   * @fires InputChannel#event:controlchange-damperpedal
   * @fires InputChannel#event:controlchange-portamento
   * @fires InputChannel#event:controlchange-sostenuto
   * @fires InputChannel#event:controlchange-softpedal
   * @fires InputChannel#event:controlchange-legatopedal
   * @fires InputChannel#event:controlchange-hold2
   * @fires InputChannel#event:controlchange-soundvariation
   * @fires InputChannel#event:controlchange-resonance
   * @fires InputChannel#event:controlchange-releasetime
   * @fires InputChannel#event:controlchange-attacktime
   * @fires InputChannel#event:controlchange-brightness
   * @fires InputChannel#event:controlchange-decaytime
   * @fires InputChannel#event:controlchange-vibratorate
   * @fires InputChannel#event:controlchange-vibratodepth
   * @fires InputChannel#event:controlchange-vibratodelay
   * @fires InputChannel#event:controlchange-generalpurposecontroller5
   * @fires InputChannel#event:controlchange-generalpurposecontroller6
   * @fires InputChannel#event:controlchange-generalpurposecontroller7
   * @fires InputChannel#event:controlchange-generalpurposecontroller8
   * @fires InputChannel#event:controlchange-portamentocontrol
   * @fires InputChannel#event:controlchange-highresolutionvelocityprefix
   * @fires InputChannel#event:controlchange-effect1depth
   * @fires InputChannel#event:controlchange-effect2depth
   * @fires InputChannel#event:controlchange-effect3depth
   * @fires InputChannel#event:controlchange-effect4depth
   * @fires InputChannel#event:controlchange-effect5depth
   * @fires InputChannel#event:controlchange-dataincrement
   * @fires InputChannel#event:controlchange-datadecrement
   * @fires InputChannel#event:controlchange-nonregisteredparameterfine
   * @fires InputChannel#event:controlchange-nonregisteredparametercoarse
   * @fires InputChannel#event:controlchange-registeredparameterfine
   * @fires InputChannel#event:controlchange-registeredparametercoarse
   * @fires InputChannel#event:controlchange-allsoundoff
   * @fires InputChannel#event:controlchange-resetallcontrollers
   * @fires InputChannel#event:controlchange-localcontrol
   * @fires InputChannel#event:controlchange-allnotesoff
   * @fires InputChannel#event:controlchange-omnimodeoff
   * @fires InputChannel#event:controlchange-omnimodeon
   * @fires InputChannel#event:controlchange-monomodeon
   * @fires InputChannel#event:controlchange-polymodeon
   * @fires InputChannel#event:
   *
   * @extends EventEmitter
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `Message` class represents a single MIDI message. It has several properties that make it
   * easy to make sense of the binary data it contains.
   *
   * @license Apache-2.0
   * @since 3.0.0
   *)
  (**
   * The `Input` class represents a single MIDI input port. This object is automatically instantiated
   * by the library according to the host's MIDI subsystem and does not need to be directly
   * instantiated. Instead, you can access all `Input` objects by referring to the
   * [`WebMidi.inputs`](WebMidi#inputs) array. You can also retrieve inputs by using methods such as
   * [`WebMidi.getInputByName()`](WebMidi#getInputByName) and
   * [`WebMidi.getInputById()`](WebMidi#getInputById).
   *
   * Note that a single MIDI device may expose several inputs and/or outputs.
   *
   * **Important**: the `Input` class does not directly fire channel-specific MIDI messages
   * (such as [`noteon`](InputChannel#event:noteon) or
   * [`controlchange`](InputChannel#event:controlchange), etc.). The [`InputChannel`](InputChannel)
   * object does that. However, you can still use the
   * [`Input.addListener()`](#addListener) method to listen to channel-specific events on multiple
   * [`InputChannel`](InputChannel) objects at once.
   *
   * @fires Input#opened
   * @fires Input#disconnected
   * @fires Input#closed
   * @fires Input#midimessage
   *
   * @fires Input#sysex
   * @fires Input#timecode
   * @fires Input#songposition
   * @fires Input#songselect
   * @fires Input#tunerequest
   * @fires Input#clock
   * @fires Input#start
   * @fires Input#continue
   * @fires Input#stop
   * @fires Input#activesensing
   * @fires Input#reset
   *
   * @fires Input#unknownmidimessage
   *
   * @extends EventEmitter
   * @license Apache-2.0
   *)
  (**
   * The `WebMidi` object makes it easier to work with the low-level Web MIDI API. Basically, it
   * simplifies sending outgoing MIDI messages and reacting to incoming MIDI messages.
   *
   * When using the WebMidi.js library, you should know that the `WebMidi` class has already been
   * instantiated. You cannot instantiate it yourself. If you use the **IIFE** version, you should
   * simply use the global object called `WebMidi`. If you use the **CJS** (CommonJS) or **ESM** (ES6
   * module) version, you get an already-instantiated object when you import the module.
   *
   * @fires WebMidi#connected
   * @fires WebMidi#disabled
   * @fires WebMidi#disconnected
   * @fires WebMidi#enabled
   * @fires WebMidi#error
   * @fires WebMidi#midiaccessgranted
   * @fires WebMidi#portschanged
   *
   * @extends EventEmitter
   * @license Apache-2.0
   *)
*/
