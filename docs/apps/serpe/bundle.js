/*! Bundles WEBMIDI.js (c) Jean-Philippe Cote, Apache-2.0, https://webmidijs.org - see @enkerli/webmidi/THIRD_PARTY_LICENSES.md */
(()=>{var Gv=Object.create;var lc=Object.defineProperty;var Wv=Object.getOwnPropertyDescriptor;var qv=Object.getOwnPropertyNames;var Kv=Object.getPrototypeOf,Yv=Object.prototype.hasOwnProperty;var kf=(t,e)=>()=>(t&&(e=t(t=0)),e);var Cr=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports),Qv=(t,e)=>{for(var n in e)lc(t,n,{get:e[n],enumerable:!0})},Xv=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of qv(e))!Yv.call(t,s)&&s!==n&&lc(t,s,{get:()=>e[s],enumerable:!(r=Wv(e,s))||r.enumerable});return t};var Pa=(t,e,n)=>(n=t!=null?Gv(Kv(t)):{},Xv(e||!t||!t.__esModule?lc(n,"default",{value:t,enumerable:!0}):n,t));var Pf=Cr(ue=>{"use strict";C();var to=Symbol.for("react.element"),Jv=Symbol.for("react.portal"),Zv=Symbol.for("react.fragment"),ey=Symbol.for("react.strict_mode"),ty=Symbol.for("react.profiler"),ny=Symbol.for("react.provider"),ry=Symbol.for("react.context"),sy=Symbol.for("react.forward_ref"),oy=Symbol.for("react.suspense"),ay=Symbol.for("react.memo"),iy=Symbol.for("react.lazy"),Sf=Symbol.iterator;function ly(t){return t===null||typeof t!="object"?null:(t=Sf&&t[Sf]||t["@@iterator"],typeof t=="function"?t:null)}var Mf={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Cf=Object.assign,Af={};function ls(t,e,n){this.props=t,this.context=e,this.refs=Af,this.updater=n||Mf}ls.prototype.isReactComponent={};ls.prototype.setState=function(t,e){if(typeof t!="object"&&typeof t!="function"&&t!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,t,e,"setState")};ls.prototype.forceUpdate=function(t){this.updater.enqueueForceUpdate(this,t,"forceUpdate")};function If(){}If.prototype=ls.prototype;function dc(t,e,n){this.props=t,this.context=e,this.refs=Af,this.updater=n||Mf}var uc=dc.prototype=new If;uc.constructor=dc;Cf(uc,ls.prototype);uc.isPureReactComponent=!0;var Ef=Array.isArray,Tf=Object.prototype.hasOwnProperty,pc={current:null},Lf={key:!0,ref:!0,__self:!0,__source:!0};function _f(t,e,n){var r,s={},o=null,a=null;if(e!=null)for(r in e.ref!==void 0&&(a=e.ref),e.key!==void 0&&(o=""+e.key),e)Tf.call(e,r)&&!Lf.hasOwnProperty(r)&&(s[r]=e[r]);var i=arguments.length-2;if(i===1)s.children=n;else if(1<i){for(var l=Array(i),c=0;c<i;c++)l[c]=arguments[c+2];s.children=l}if(t&&t.defaultProps)for(r in i=t.defaultProps,i)s[r]===void 0&&(s[r]=i[r]);return{$$typeof:to,type:t,key:o,ref:a,props:s,_owner:pc.current}}function cy(t,e){return{$$typeof:to,type:t.type,key:e,ref:t.ref,props:t.props,_owner:t._owner}}function fc(t){return typeof t=="object"&&t!==null&&t.$$typeof===to}function dy(t){var e={"=":"=0",":":"=2"};return"$"+t.replace(/[=:]/g,function(n){return e[n]})}var Nf=/\/+/g;function cc(t,e){return typeof t=="object"&&t!==null&&t.key!=null?dy(""+t.key):e.toString(36)}function Da(t,e,n,r,s){var o=typeof t;(o==="undefined"||o==="boolean")&&(t=null);var a=!1;if(t===null)a=!0;else switch(o){case"string":case"number":a=!0;break;case"object":switch(t.$$typeof){case to:case Jv:a=!0}}if(a)return a=t,s=s(a),t=r===""?"."+cc(a,0):r,Ef(s)?(n="",t!=null&&(n=t.replace(Nf,"$&/")+"/"),Da(s,e,n,"",function(c){return c})):s!=null&&(fc(s)&&(s=cy(s,n+(!s.key||a&&a.key===s.key?"":(""+s.key).replace(Nf,"$&/")+"/")+t)),e.push(s)),1;if(a=0,r=r===""?".":r+":",Ef(t))for(var i=0;i<t.length;i++){o=t[i];var l=r+cc(o,i);a+=Da(o,e,n,l,s)}else if(l=ly(t),typeof l=="function")for(t=l.call(t),i=0;!(o=t.next()).done;)o=o.value,l=r+cc(o,i++),a+=Da(o,e,n,l,s);else if(o==="object")throw e=String(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.");return a}function Oa(t,e,n){if(t==null)return t;var r=[],s=0;return Da(t,r,"","",function(o){return e.call(n,o,s++)}),r}function uy(t){if(t._status===-1){var e=t._result;e=e(),e.then(function(n){(t._status===0||t._status===-1)&&(t._status=1,t._result=n)},function(n){(t._status===0||t._status===-1)&&(t._status=2,t._result=n)}),t._status===-1&&(t._status=0,t._result=e)}if(t._status===1)return t._result.default;throw t._result}var lt={current:null},$a={transition:null},py={ReactCurrentDispatcher:lt,ReactCurrentBatchConfig:$a,ReactCurrentOwner:pc};function Rf(){throw Error("act(...) is not supported in production builds of React.")}ue.Children={map:Oa,forEach:function(t,e,n){Oa(t,function(){e.apply(this,arguments)},n)},count:function(t){var e=0;return Oa(t,function(){e++}),e},toArray:function(t){return Oa(t,function(e){return e})||[]},only:function(t){if(!fc(t))throw Error("React.Children.only expected to receive a single React element child.");return t}};ue.Component=ls;ue.Fragment=Zv;ue.Profiler=ty;ue.PureComponent=dc;ue.StrictMode=ey;ue.Suspense=oy;ue.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=py;ue.act=Rf;ue.cloneElement=function(t,e,n){if(t==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+t+".");var r=Cf({},t.props),s=t.key,o=t.ref,a=t._owner;if(e!=null){if(e.ref!==void 0&&(o=e.ref,a=pc.current),e.key!==void 0&&(s=""+e.key),t.type&&t.type.defaultProps)var i=t.type.defaultProps;for(l in e)Tf.call(e,l)&&!Lf.hasOwnProperty(l)&&(r[l]=e[l]===void 0&&i!==void 0?i[l]:e[l])}var l=arguments.length-2;if(l===1)r.children=n;else if(1<l){i=Array(l);for(var c=0;c<l;c++)i[c]=arguments[c+2];r.children=i}return{$$typeof:to,type:t.type,key:s,ref:o,props:r,_owner:a}};ue.createContext=function(t){return t={$$typeof:ry,_currentValue:t,_currentValue2:t,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},t.Provider={$$typeof:ny,_context:t},t.Consumer=t};ue.createElement=_f;ue.createFactory=function(t){var e=_f.bind(null,t);return e.type=t,e};ue.createRef=function(){return{current:null}};ue.forwardRef=function(t){return{$$typeof:sy,render:t}};ue.isValidElement=fc;ue.lazy=function(t){return{$$typeof:iy,_payload:{_status:-1,_result:t},_init:uy}};ue.memo=function(t,e){return{$$typeof:ay,type:t,compare:e===void 0?null:e}};ue.startTransition=function(t){var e=$a.transition;$a.transition={};try{t()}finally{$a.transition=e}};ue.unstable_act=Rf;ue.useCallback=function(t,e){return lt.current.useCallback(t,e)};ue.useContext=function(t){return lt.current.useContext(t)};ue.useDebugValue=function(){};ue.useDeferredValue=function(t){return lt.current.useDeferredValue(t)};ue.useEffect=function(t,e){return lt.current.useEffect(t,e)};ue.useId=function(){return lt.current.useId()};ue.useImperativeHandle=function(t,e,n){return lt.current.useImperativeHandle(t,e,n)};ue.useInsertionEffect=function(t,e){return lt.current.useInsertionEffect(t,e)};ue.useLayoutEffect=function(t,e){return lt.current.useLayoutEffect(t,e)};ue.useMemo=function(t,e){return lt.current.useMemo(t,e)};ue.useReducer=function(t,e,n){return lt.current.useReducer(t,e,n)};ue.useRef=function(t){return lt.current.useRef(t)};ue.useState=function(t){return lt.current.useState(t)};ue.useSyncExternalStore=function(t,e,n){return lt.current.useSyncExternalStore(t,e,n)};ue.useTransition=function(){return lt.current.useTransition()};ue.version="18.3.1"});var no=Cr((f4,Of)=>{"use strict";C();Of.exports=Pf()});var Gf=Cr(xe=>{"use strict";C();function bc(t,e){var n=t.length;t.push(e);e:for(;0<n;){var r=n-1>>>1,s=t[r];if(0<za(s,e))t[r]=e,t[n]=s,n=r;else break e}}function Vt(t){return t.length===0?null:t[0]}function Fa(t){if(t.length===0)return null;var e=t[0],n=t.pop();if(n!==e){t[0]=n;e:for(var r=0,s=t.length,o=s>>>1;r<o;){var a=2*(r+1)-1,i=t[a],l=a+1,c=t[l];if(0>za(i,n))l<s&&0>za(c,i)?(t[r]=c,t[l]=n,r=l):(t[r]=i,t[a]=n,r=a);else if(l<s&&0>za(c,n))t[r]=c,t[l]=n,r=l;else break e}}return e}function za(t,e){var n=t.sortIndex-e.sortIndex;return n!==0?n:t.id-e.id}typeof performance=="object"&&typeof performance.now=="function"?(Df=performance,xe.unstable_now=function(){return Df.now()}):(mc=Date,$f=mc.now(),xe.unstable_now=function(){return mc.now()-$f});var Df,mc,$f,on=[],zn=[],fy=1,Pt=null,nt=3,Ua=!1,Ar=!1,so=!1,Ff=typeof setTimeout=="function"?setTimeout:null,Uf=typeof clearTimeout=="function"?clearTimeout:null,zf=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function vc(t){for(var e=Vt(zn);e!==null;){if(e.callback===null)Fa(zn);else if(e.startTime<=t)Fa(zn),e.sortIndex=e.expirationTime,bc(on,e);else break;e=Vt(zn)}}function yc(t){if(so=!1,vc(t),!Ar)if(Vt(on)!==null)Ar=!0,wc(xc);else{var e=Vt(zn);e!==null&&kc(yc,e.startTime-t)}}function xc(t,e){Ar=!1,so&&(so=!1,Uf(oo),oo=-1),Ua=!0;var n=nt;try{for(vc(e),Pt=Vt(on);Pt!==null&&(!(Pt.expirationTime>e)||t&&!Hf());){var r=Pt.callback;if(typeof r=="function"){Pt.callback=null,nt=Pt.priorityLevel;var s=r(Pt.expirationTime<=e);e=xe.unstable_now(),typeof s=="function"?Pt.callback=s:Pt===Vt(on)&&Fa(on),vc(e)}else Fa(on);Pt=Vt(on)}if(Pt!==null)var o=!0;else{var a=Vt(zn);a!==null&&kc(yc,a.startTime-e),o=!1}return o}finally{Pt=null,nt=n,Ua=!1}}var Ba=!1,ja=null,oo=-1,Bf=5,Vf=-1;function Hf(){return!(xe.unstable_now()-Vf<Bf)}function hc(){if(ja!==null){var t=xe.unstable_now();Vf=t;var e=!0;try{e=ja(!0,t)}finally{e?ro():(Ba=!1,ja=null)}}else Ba=!1}var ro;typeof zf=="function"?ro=function(){zf(hc)}:typeof MessageChannel<"u"?(gc=new MessageChannel,jf=gc.port2,gc.port1.onmessage=hc,ro=function(){jf.postMessage(null)}):ro=function(){Ff(hc,0)};var gc,jf;function wc(t){ja=t,Ba||(Ba=!0,ro())}function kc(t,e){oo=Ff(function(){t(xe.unstable_now())},e)}xe.unstable_IdlePriority=5;xe.unstable_ImmediatePriority=1;xe.unstable_LowPriority=4;xe.unstable_NormalPriority=3;xe.unstable_Profiling=null;xe.unstable_UserBlockingPriority=2;xe.unstable_cancelCallback=function(t){t.callback=null};xe.unstable_continueExecution=function(){Ar||Ua||(Ar=!0,wc(xc))};xe.unstable_forceFrameRate=function(t){0>t||125<t?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Bf=0<t?Math.floor(1e3/t):5};xe.unstable_getCurrentPriorityLevel=function(){return nt};xe.unstable_getFirstCallbackNode=function(){return Vt(on)};xe.unstable_next=function(t){switch(nt){case 1:case 2:case 3:var e=3;break;default:e=nt}var n=nt;nt=e;try{return t()}finally{nt=n}};xe.unstable_pauseExecution=function(){};xe.unstable_requestPaint=function(){};xe.unstable_runWithPriority=function(t,e){switch(t){case 1:case 2:case 3:case 4:case 5:break;default:t=3}var n=nt;nt=t;try{return e()}finally{nt=n}};xe.unstable_scheduleCallback=function(t,e,n){var r=xe.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?r+n:r):n=r,t){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=n+s,t={id:fy++,callback:e,priorityLevel:t,startTime:n,expirationTime:s,sortIndex:-1},n>r?(t.sortIndex=n,bc(zn,t),Vt(on)===null&&t===Vt(zn)&&(so?(Uf(oo),oo=-1):so=!0,kc(yc,n-r))):(t.sortIndex=s,bc(on,t),Ar||Ua||(Ar=!0,wc(xc))),t};xe.unstable_shouldYield=Hf;xe.unstable_wrapCallback=function(t){var e=nt;return function(){var n=nt;nt=e;try{return t.apply(this,arguments)}finally{nt=n}}}});var qf=Cr((b4,Wf)=>{"use strict";C();Wf.exports=Gf()});var Xg=Cr(It=>{"use strict";C();var my=no(),Ct=qf();function $(t){for(var e="https://reactjs.org/docs/error-decoder.html?invariant="+t,n=1;n<arguments.length;n++)e+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+t+"; visit "+e+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var eh=new Set,Ao={};function Ur(t,e){Is(t,e),Is(t+"Capture",e)}function Is(t,e){for(Ao[t]=e,t=0;t<e.length;t++)eh.add(e[t])}var En=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Gc=Object.prototype.hasOwnProperty,hy=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Kf={},Yf={};function gy(t){return Gc.call(Yf,t)?!0:Gc.call(Kf,t)?!1:hy.test(t)?Yf[t]=!0:(Kf[t]=!0,!1)}function by(t,e,n,r){if(n!==null&&n.type===0)return!1;switch(typeof e){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(t=t.toLowerCase().slice(0,5),t!=="data-"&&t!=="aria-");default:return!1}}function vy(t,e,n,r){if(e===null||typeof e>"u"||by(t,e,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!e;case 4:return e===!1;case 5:return isNaN(e);case 6:return isNaN(e)||1>e}return!1}function ut(t,e,n,r,s,o,a){this.acceptsBooleans=e===2||e===3||e===4,this.attributeName=r,this.attributeNamespace=s,this.mustUseProperty=n,this.propertyName=t,this.type=e,this.sanitizeURL=o,this.removeEmptyString=a}var Je={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(t){Je[t]=new ut(t,0,!1,t,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(t){var e=t[0];Je[e]=new ut(e,1,!1,t[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(t){Je[t]=new ut(t,2,!1,t.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(t){Je[t]=new ut(t,2,!1,t,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(t){Je[t]=new ut(t,3,!1,t.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(t){Je[t]=new ut(t,3,!0,t,null,!1,!1)});["capture","download"].forEach(function(t){Je[t]=new ut(t,4,!1,t,null,!1,!1)});["cols","rows","size","span"].forEach(function(t){Je[t]=new ut(t,6,!1,t,null,!1,!1)});["rowSpan","start"].forEach(function(t){Je[t]=new ut(t,5,!1,t.toLowerCase(),null,!1,!1)});var $d=/[\-:]([a-z])/g;function zd(t){return t[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(t){var e=t.replace($d,zd);Je[e]=new ut(e,1,!1,t,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(t){var e=t.replace($d,zd);Je[e]=new ut(e,1,!1,t,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(t){var e=t.replace($d,zd);Je[e]=new ut(e,1,!1,t,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(t){Je[t]=new ut(t,1,!1,t.toLowerCase(),null,!1,!1)});Je.xlinkHref=new ut("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(t){Je[t]=new ut(t,1,!1,t.toLowerCase(),null,!0,!0)});function jd(t,e,n,r){var s=Je.hasOwnProperty(e)?Je[e]:null;(s!==null?s.type!==0:r||!(2<e.length)||e[0]!=="o"&&e[0]!=="O"||e[1]!=="n"&&e[1]!=="N")&&(vy(e,n,s,r)&&(n=null),r||s===null?gy(e)&&(n===null?t.removeAttribute(e):t.setAttribute(e,""+n)):s.mustUseProperty?t[s.propertyName]=n===null?s.type===3?!1:"":n:(e=s.attributeName,r=s.attributeNamespace,n===null?t.removeAttribute(e):(s=s.type,n=s===3||s===4&&n===!0?"":""+n,r?t.setAttributeNS(r,e,n):t.setAttribute(e,n))))}var An=my.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Va=Symbol.for("react.element"),us=Symbol.for("react.portal"),ps=Symbol.for("react.fragment"),Fd=Symbol.for("react.strict_mode"),Wc=Symbol.for("react.profiler"),th=Symbol.for("react.provider"),nh=Symbol.for("react.context"),Ud=Symbol.for("react.forward_ref"),qc=Symbol.for("react.suspense"),Kc=Symbol.for("react.suspense_list"),Bd=Symbol.for("react.memo"),Fn=Symbol.for("react.lazy");Symbol.for("react.scope");Symbol.for("react.debug_trace_mode");var rh=Symbol.for("react.offscreen");Symbol.for("react.legacy_hidden");Symbol.for("react.cache");Symbol.for("react.tracing_marker");var Qf=Symbol.iterator;function ao(t){return t===null||typeof t!="object"?null:(t=Qf&&t[Qf]||t["@@iterator"],typeof t=="function"?t:null)}var Te=Object.assign,Sc;function ho(t){if(Sc===void 0)try{throw Error()}catch(n){var e=n.stack.trim().match(/\n( *(at )?)/);Sc=e&&e[1]||""}return`
`+Sc+t}var Ec=!1;function Nc(t,e){if(!t||Ec)return"";Ec=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(e)if(e=function(){throw Error()},Object.defineProperty(e.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(e,[])}catch(c){var r=c}Reflect.construct(t,[],e)}else{try{e.call()}catch(c){r=c}t.call(e.prototype)}else{try{throw Error()}catch(c){r=c}t()}}catch(c){if(c&&r&&typeof c.stack=="string"){for(var s=c.stack.split(`
`),o=r.stack.split(`
`),a=s.length-1,i=o.length-1;1<=a&&0<=i&&s[a]!==o[i];)i--;for(;1<=a&&0<=i;a--,i--)if(s[a]!==o[i]){if(a!==1||i!==1)do if(a--,i--,0>i||s[a]!==o[i]){var l=`
`+s[a].replace(" at new "," at ");return t.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",t.displayName)),l}while(1<=a&&0<=i);break}}}finally{Ec=!1,Error.prepareStackTrace=n}return(t=t?t.displayName||t.name:"")?ho(t):""}function yy(t){switch(t.tag){case 5:return ho(t.type);case 16:return ho("Lazy");case 13:return ho("Suspense");case 19:return ho("SuspenseList");case 0:case 2:case 15:return t=Nc(t.type,!1),t;case 11:return t=Nc(t.type.render,!1),t;case 1:return t=Nc(t.type,!0),t;default:return""}}function Yc(t){if(t==null)return null;if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case ps:return"Fragment";case us:return"Portal";case Wc:return"Profiler";case Fd:return"StrictMode";case qc:return"Suspense";case Kc:return"SuspenseList"}if(typeof t=="object")switch(t.$$typeof){case nh:return(t.displayName||"Context")+".Consumer";case th:return(t._context.displayName||"Context")+".Provider";case Ud:var e=t.render;return t=t.displayName,t||(t=e.displayName||e.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case Bd:return e=t.displayName||null,e!==null?e:Yc(t.type)||"Memo";case Fn:e=t._payload,t=t._init;try{return Yc(t(e))}catch{}}return null}function xy(t){var e=t.type;switch(t.tag){case 24:return"Cache";case 9:return(e.displayName||"Context")+".Consumer";case 10:return(e._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return t=e.render,t=t.displayName||t.name||"",e.displayName||(t!==""?"ForwardRef("+t+")":"ForwardRef");case 7:return"Fragment";case 5:return e;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Yc(e);case 8:return e===Fd?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e}return null}function er(t){switch(typeof t){case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function sh(t){var e=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(e==="checkbox"||e==="radio")}function wy(t){var e=sh(t)?"checked":"value",n=Object.getOwnPropertyDescriptor(t.constructor.prototype,e),r=""+t[e];if(!t.hasOwnProperty(e)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var s=n.get,o=n.set;return Object.defineProperty(t,e,{configurable:!0,get:function(){return s.call(this)},set:function(a){r=""+a,o.call(this,a)}}),Object.defineProperty(t,e,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(a){r=""+a},stopTracking:function(){t._valueTracker=null,delete t[e]}}}}function Ha(t){t._valueTracker||(t._valueTracker=wy(t))}function oh(t){if(!t)return!1;var e=t._valueTracker;if(!e)return!0;var n=e.getValue(),r="";return t&&(r=sh(t)?t.checked?"true":"false":t.value),t=r,t!==n?(e.setValue(t),!0):!1}function vi(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function Qc(t,e){var n=e.checked;return Te({},e,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??t._wrapperState.initialChecked})}function Xf(t,e){var n=e.defaultValue==null?"":e.defaultValue,r=e.checked!=null?e.checked:e.defaultChecked;n=er(e.value!=null?e.value:n),t._wrapperState={initialChecked:r,initialValue:n,controlled:e.type==="checkbox"||e.type==="radio"?e.checked!=null:e.value!=null}}function ah(t,e){e=e.checked,e!=null&&jd(t,"checked",e,!1)}function Xc(t,e){ah(t,e);var n=er(e.value),r=e.type;if(n!=null)r==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+n):t.value!==""+n&&(t.value=""+n);else if(r==="submit"||r==="reset"){t.removeAttribute("value");return}e.hasOwnProperty("value")?Jc(t,e.type,n):e.hasOwnProperty("defaultValue")&&Jc(t,e.type,er(e.defaultValue)),e.checked==null&&e.defaultChecked!=null&&(t.defaultChecked=!!e.defaultChecked)}function Jf(t,e,n){if(e.hasOwnProperty("value")||e.hasOwnProperty("defaultValue")){var r=e.type;if(!(r!=="submit"&&r!=="reset"||e.value!==void 0&&e.value!==null))return;e=""+t._wrapperState.initialValue,n||e===t.value||(t.value=e),t.defaultValue=e}n=t.name,n!==""&&(t.name=""),t.defaultChecked=!!t._wrapperState.initialChecked,n!==""&&(t.name=n)}function Jc(t,e,n){(e!=="number"||vi(t.ownerDocument)!==t)&&(n==null?t.defaultValue=""+t._wrapperState.initialValue:t.defaultValue!==""+n&&(t.defaultValue=""+n))}var go=Array.isArray;function Ss(t,e,n,r){if(t=t.options,e){e={};for(var s=0;s<n.length;s++)e["$"+n[s]]=!0;for(n=0;n<t.length;n++)s=e.hasOwnProperty("$"+t[n].value),t[n].selected!==s&&(t[n].selected=s),s&&r&&(t[n].defaultSelected=!0)}else{for(n=""+er(n),e=null,s=0;s<t.length;s++){if(t[s].value===n){t[s].selected=!0,r&&(t[s].defaultSelected=!0);return}e!==null||t[s].disabled||(e=t[s])}e!==null&&(e.selected=!0)}}function Zc(t,e){if(e.dangerouslySetInnerHTML!=null)throw Error($(91));return Te({},e,{value:void 0,defaultValue:void 0,children:""+t._wrapperState.initialValue})}function Zf(t,e){var n=e.value;if(n==null){if(n=e.children,e=e.defaultValue,n!=null){if(e!=null)throw Error($(92));if(go(n)){if(1<n.length)throw Error($(93));n=n[0]}e=n}e==null&&(e=""),n=e}t._wrapperState={initialValue:er(n)}}function ih(t,e){var n=er(e.value),r=er(e.defaultValue);n!=null&&(n=""+n,n!==t.value&&(t.value=n),e.defaultValue==null&&t.defaultValue!==n&&(t.defaultValue=n)),r!=null&&(t.defaultValue=""+r)}function em(t){var e=t.textContent;e===t._wrapperState.initialValue&&e!==""&&e!==null&&(t.value=e)}function lh(t){switch(t){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function ed(t,e){return t==null||t==="http://www.w3.org/1999/xhtml"?lh(e):t==="http://www.w3.org/2000/svg"&&e==="foreignObject"?"http://www.w3.org/1999/xhtml":t}var Ga,ch=(function(t){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(e,n,r,s){MSApp.execUnsafeLocalFunction(function(){return t(e,n,r,s)})}:t})(function(t,e){if(t.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in t)t.innerHTML=e;else{for(Ga=Ga||document.createElement("div"),Ga.innerHTML="<svg>"+e.valueOf().toString()+"</svg>",e=Ga.firstChild;t.firstChild;)t.removeChild(t.firstChild);for(;e.firstChild;)t.appendChild(e.firstChild)}});function Io(t,e){if(e){var n=t.firstChild;if(n&&n===t.lastChild&&n.nodeType===3){n.nodeValue=e;return}}t.textContent=e}var yo={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},ky=["Webkit","ms","Moz","O"];Object.keys(yo).forEach(function(t){ky.forEach(function(e){e=e+t.charAt(0).toUpperCase()+t.substring(1),yo[e]=yo[t]})});function dh(t,e,n){return e==null||typeof e=="boolean"||e===""?"":n||typeof e!="number"||e===0||yo.hasOwnProperty(t)&&yo[t]?(""+e).trim():e+"px"}function uh(t,e){t=t.style;for(var n in e)if(e.hasOwnProperty(n)){var r=n.indexOf("--")===0,s=dh(n,e[n],r);n==="float"&&(n="cssFloat"),r?t.setProperty(n,s):t[n]=s}}var Sy=Te({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function td(t,e){if(e){if(Sy[t]&&(e.children!=null||e.dangerouslySetInnerHTML!=null))throw Error($(137,t));if(e.dangerouslySetInnerHTML!=null){if(e.children!=null)throw Error($(60));if(typeof e.dangerouslySetInnerHTML!="object"||!("__html"in e.dangerouslySetInnerHTML))throw Error($(61))}if(e.style!=null&&typeof e.style!="object")throw Error($(62))}}function nd(t,e){if(t.indexOf("-")===-1)return typeof e.is=="string";switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var rd=null;function Vd(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var sd=null,Es=null,Ns=null;function tm(t){if(t=qo(t)){if(typeof sd!="function")throw Error($(280));var e=t.stateNode;e&&(e=Wi(e),sd(t.stateNode,t.type,e))}}function ph(t){Es?Ns?Ns.push(t):Ns=[t]:Es=t}function fh(){if(Es){var t=Es,e=Ns;if(Ns=Es=null,tm(t),e)for(t=0;t<e.length;t++)tm(e[t])}}function mh(t,e){return t(e)}function hh(){}var Mc=!1;function gh(t,e,n){if(Mc)return t(e,n);Mc=!0;try{return mh(t,e,n)}finally{Mc=!1,(Es!==null||Ns!==null)&&(hh(),fh())}}function To(t,e){var n=t.stateNode;if(n===null)return null;var r=Wi(n);if(r===null)return null;n=r[e];e:switch(e){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(t=t.type,r=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!r;break e;default:t=!1}if(t)return null;if(n&&typeof n!="function")throw Error($(231,e,typeof n));return n}var od=!1;if(En)try{cs={},Object.defineProperty(cs,"passive",{get:function(){od=!0}}),window.addEventListener("test",cs,cs),window.removeEventListener("test",cs,cs)}catch{od=!1}var cs;function Ey(t,e,n,r,s,o,a,i,l){var c=Array.prototype.slice.call(arguments,3);try{e.apply(n,c)}catch(u){this.onError(u)}}var xo=!1,yi=null,xi=!1,ad=null,Ny={onError:function(t){xo=!0,yi=t}};function My(t,e,n,r,s,o,a,i,l){xo=!1,yi=null,Ey.apply(Ny,arguments)}function Cy(t,e,n,r,s,o,a,i,l){if(My.apply(this,arguments),xo){if(xo){var c=yi;xo=!1,yi=null}else throw Error($(198));xi||(xi=!0,ad=c)}}function Br(t){var e=t,n=t;if(t.alternate)for(;e.return;)e=e.return;else{t=e;do e=t,(e.flags&4098)!==0&&(n=e.return),t=e.return;while(t)}return e.tag===3?n:null}function bh(t){if(t.tag===13){var e=t.memoizedState;if(e===null&&(t=t.alternate,t!==null&&(e=t.memoizedState)),e!==null)return e.dehydrated}return null}function nm(t){if(Br(t)!==t)throw Error($(188))}function Ay(t){var e=t.alternate;if(!e){if(e=Br(t),e===null)throw Error($(188));return e!==t?null:t}for(var n=t,r=e;;){var s=n.return;if(s===null)break;var o=s.alternate;if(o===null){if(r=s.return,r!==null){n=r;continue}break}if(s.child===o.child){for(o=s.child;o;){if(o===n)return nm(s),t;if(o===r)return nm(s),e;o=o.sibling}throw Error($(188))}if(n.return!==r.return)n=s,r=o;else{for(var a=!1,i=s.child;i;){if(i===n){a=!0,n=s,r=o;break}if(i===r){a=!0,r=s,n=o;break}i=i.sibling}if(!a){for(i=o.child;i;){if(i===n){a=!0,n=o,r=s;break}if(i===r){a=!0,r=o,n=s;break}i=i.sibling}if(!a)throw Error($(189))}}if(n.alternate!==r)throw Error($(190))}if(n.tag!==3)throw Error($(188));return n.stateNode.current===n?t:e}function vh(t){return t=Ay(t),t!==null?yh(t):null}function yh(t){if(t.tag===5||t.tag===6)return t;for(t=t.child;t!==null;){var e=yh(t);if(e!==null)return e;t=t.sibling}return null}var xh=Ct.unstable_scheduleCallback,rm=Ct.unstable_cancelCallback,Iy=Ct.unstable_shouldYield,Ty=Ct.unstable_requestPaint,Pe=Ct.unstable_now,Ly=Ct.unstable_getCurrentPriorityLevel,Hd=Ct.unstable_ImmediatePriority,wh=Ct.unstable_UserBlockingPriority,wi=Ct.unstable_NormalPriority,_y=Ct.unstable_LowPriority,kh=Ct.unstable_IdlePriority,Bi=null,dn=null;function Ry(t){if(dn&&typeof dn.onCommitFiberRoot=="function")try{dn.onCommitFiberRoot(Bi,t,void 0,(t.current.flags&128)===128)}catch{}}var Kt=Math.clz32?Math.clz32:Dy,Py=Math.log,Oy=Math.LN2;function Dy(t){return t>>>=0,t===0?32:31-(Py(t)/Oy|0)|0}var Wa=64,qa=4194304;function bo(t){switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return t&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return t}}function ki(t,e){var n=t.pendingLanes;if(n===0)return 0;var r=0,s=t.suspendedLanes,o=t.pingedLanes,a=n&268435455;if(a!==0){var i=a&~s;i!==0?r=bo(i):(o&=a,o!==0&&(r=bo(o)))}else a=n&~s,a!==0?r=bo(a):o!==0&&(r=bo(o));if(r===0)return 0;if(e!==0&&e!==r&&(e&s)===0&&(s=r&-r,o=e&-e,s>=o||s===16&&(o&4194240)!==0))return e;if((r&4)!==0&&(r|=n&16),e=t.entangledLanes,e!==0)for(t=t.entanglements,e&=r;0<e;)n=31-Kt(e),s=1<<n,r|=t[n],e&=~s;return r}function $y(t,e){switch(t){case 1:case 2:case 4:return e+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function zy(t,e){for(var n=t.suspendedLanes,r=t.pingedLanes,s=t.expirationTimes,o=t.pendingLanes;0<o;){var a=31-Kt(o),i=1<<a,l=s[a];l===-1?((i&n)===0||(i&r)!==0)&&(s[a]=$y(i,e)):l<=e&&(t.expiredLanes|=i),o&=~i}}function id(t){return t=t.pendingLanes&-1073741825,t!==0?t:t&1073741824?1073741824:0}function Sh(){var t=Wa;return Wa<<=1,(Wa&4194240)===0&&(Wa=64),t}function Cc(t){for(var e=[],n=0;31>n;n++)e.push(t);return e}function Go(t,e,n){t.pendingLanes|=e,e!==536870912&&(t.suspendedLanes=0,t.pingedLanes=0),t=t.eventTimes,e=31-Kt(e),t[e]=n}function jy(t,e){var n=t.pendingLanes&~e;t.pendingLanes=e,t.suspendedLanes=0,t.pingedLanes=0,t.expiredLanes&=e,t.mutableReadLanes&=e,t.entangledLanes&=e,e=t.entanglements;var r=t.eventTimes;for(t=t.expirationTimes;0<n;){var s=31-Kt(n),o=1<<s;e[s]=0,r[s]=-1,t[s]=-1,n&=~o}}function Gd(t,e){var n=t.entangledLanes|=e;for(t=t.entanglements;n;){var r=31-Kt(n),s=1<<r;s&e|t[r]&e&&(t[r]|=e),n&=~s}}var ge=0;function Eh(t){return t&=-t,1<t?4<t?(t&268435455)!==0?16:536870912:4:1}var Nh,Wd,Mh,Ch,Ah,ld=!1,Ka=[],Wn=null,qn=null,Kn=null,Lo=new Map,_o=new Map,Bn=[],Fy="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function sm(t,e){switch(t){case"focusin":case"focusout":Wn=null;break;case"dragenter":case"dragleave":qn=null;break;case"mouseover":case"mouseout":Kn=null;break;case"pointerover":case"pointerout":Lo.delete(e.pointerId);break;case"gotpointercapture":case"lostpointercapture":_o.delete(e.pointerId)}}function io(t,e,n,r,s,o){return t===null||t.nativeEvent!==o?(t={blockedOn:e,domEventName:n,eventSystemFlags:r,nativeEvent:o,targetContainers:[s]},e!==null&&(e=qo(e),e!==null&&Wd(e)),t):(t.eventSystemFlags|=r,e=t.targetContainers,s!==null&&e.indexOf(s)===-1&&e.push(s),t)}function Uy(t,e,n,r,s){switch(e){case"focusin":return Wn=io(Wn,t,e,n,r,s),!0;case"dragenter":return qn=io(qn,t,e,n,r,s),!0;case"mouseover":return Kn=io(Kn,t,e,n,r,s),!0;case"pointerover":var o=s.pointerId;return Lo.set(o,io(Lo.get(o)||null,t,e,n,r,s)),!0;case"gotpointercapture":return o=s.pointerId,_o.set(o,io(_o.get(o)||null,t,e,n,r,s)),!0}return!1}function Ih(t){var e=Lr(t.target);if(e!==null){var n=Br(e);if(n!==null){if(e=n.tag,e===13){if(e=bh(n),e!==null){t.blockedOn=e,Ah(t.priority,function(){Mh(n)});return}}else if(e===3&&n.stateNode.current.memoizedState.isDehydrated){t.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}t.blockedOn=null}function li(t){if(t.blockedOn!==null)return!1;for(var e=t.targetContainers;0<e.length;){var n=cd(t.domEventName,t.eventSystemFlags,e[0],t.nativeEvent);if(n===null){n=t.nativeEvent;var r=new n.constructor(n.type,n);rd=r,n.target.dispatchEvent(r),rd=null}else return e=qo(n),e!==null&&Wd(e),t.blockedOn=n,!1;e.shift()}return!0}function om(t,e,n){li(t)&&n.delete(e)}function By(){ld=!1,Wn!==null&&li(Wn)&&(Wn=null),qn!==null&&li(qn)&&(qn=null),Kn!==null&&li(Kn)&&(Kn=null),Lo.forEach(om),_o.forEach(om)}function lo(t,e){t.blockedOn===e&&(t.blockedOn=null,ld||(ld=!0,Ct.unstable_scheduleCallback(Ct.unstable_NormalPriority,By)))}function Ro(t){function e(s){return lo(s,t)}if(0<Ka.length){lo(Ka[0],t);for(var n=1;n<Ka.length;n++){var r=Ka[n];r.blockedOn===t&&(r.blockedOn=null)}}for(Wn!==null&&lo(Wn,t),qn!==null&&lo(qn,t),Kn!==null&&lo(Kn,t),Lo.forEach(e),_o.forEach(e),n=0;n<Bn.length;n++)r=Bn[n],r.blockedOn===t&&(r.blockedOn=null);for(;0<Bn.length&&(n=Bn[0],n.blockedOn===null);)Ih(n),n.blockedOn===null&&Bn.shift()}var Ms=An.ReactCurrentBatchConfig,Si=!0;function Vy(t,e,n,r){var s=ge,o=Ms.transition;Ms.transition=null;try{ge=1,qd(t,e,n,r)}finally{ge=s,Ms.transition=o}}function Hy(t,e,n,r){var s=ge,o=Ms.transition;Ms.transition=null;try{ge=4,qd(t,e,n,r)}finally{ge=s,Ms.transition=o}}function qd(t,e,n,r){if(Si){var s=cd(t,e,n,r);if(s===null)Pc(t,e,r,Ei,n),sm(t,r);else if(Uy(s,t,e,n,r))r.stopPropagation();else if(sm(t,r),e&4&&-1<Fy.indexOf(t)){for(;s!==null;){var o=qo(s);if(o!==null&&Nh(o),o=cd(t,e,n,r),o===null&&Pc(t,e,r,Ei,n),o===s)break;s=o}s!==null&&r.stopPropagation()}else Pc(t,e,r,null,n)}}var Ei=null;function cd(t,e,n,r){if(Ei=null,t=Vd(r),t=Lr(t),t!==null)if(e=Br(t),e===null)t=null;else if(n=e.tag,n===13){if(t=bh(e),t!==null)return t;t=null}else if(n===3){if(e.stateNode.current.memoizedState.isDehydrated)return e.tag===3?e.stateNode.containerInfo:null;t=null}else e!==t&&(t=null);return Ei=t,null}function Th(t){switch(t){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Ly()){case Hd:return 1;case wh:return 4;case wi:case _y:return 16;case kh:return 536870912;default:return 16}default:return 16}}var Hn=null,Kd=null,ci=null;function Lh(){if(ci)return ci;var t,e=Kd,n=e.length,r,s="value"in Hn?Hn.value:Hn.textContent,o=s.length;for(t=0;t<n&&e[t]===s[t];t++);var a=n-t;for(r=1;r<=a&&e[n-r]===s[o-r];r++);return ci=s.slice(t,1<r?1-r:void 0)}function di(t){var e=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&e===13&&(t=13)):t=e,t===10&&(t=13),32<=t||t===13?t:0}function Ya(){return!0}function am(){return!1}function At(t){function e(n,r,s,o,a){this._reactName=n,this._targetInst=s,this.type=r,this.nativeEvent=o,this.target=a,this.currentTarget=null;for(var i in t)t.hasOwnProperty(i)&&(n=t[i],this[i]=n?n(o):o[i]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?Ya:am,this.isPropagationStopped=am,this}return Te(e.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=Ya)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=Ya)},persist:function(){},isPersistent:Ya}),e}var Ds={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Yd=At(Ds),Wo=Te({},Ds,{view:0,detail:0}),Gy=At(Wo),Ac,Ic,co,Vi=Te({},Wo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Qd,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==co&&(co&&t.type==="mousemove"?(Ac=t.screenX-co.screenX,Ic=t.screenY-co.screenY):Ic=Ac=0,co=t),Ac)},movementY:function(t){return"movementY"in t?t.movementY:Ic}}),im=At(Vi),Wy=Te({},Vi,{dataTransfer:0}),qy=At(Wy),Ky=Te({},Wo,{relatedTarget:0}),Tc=At(Ky),Yy=Te({},Ds,{animationName:0,elapsedTime:0,pseudoElement:0}),Qy=At(Yy),Xy=Te({},Ds,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),Jy=At(Xy),Zy=Te({},Ds,{data:0}),lm=At(Zy),ex={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},tx={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},nx={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function rx(t){var e=this.nativeEvent;return e.getModifierState?e.getModifierState(t):(t=nx[t])?!!e[t]:!1}function Qd(){return rx}var sx=Te({},Wo,{key:function(t){if(t.key){var e=ex[t.key]||t.key;if(e!=="Unidentified")return e}return t.type==="keypress"?(t=di(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?tx[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Qd,charCode:function(t){return t.type==="keypress"?di(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?di(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),ox=At(sx),ax=Te({},Vi,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),cm=At(ax),ix=Te({},Wo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Qd}),lx=At(ix),cx=Te({},Ds,{propertyName:0,elapsedTime:0,pseudoElement:0}),dx=At(cx),ux=Te({},Vi,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),px=At(ux),fx=[9,13,27,32],Xd=En&&"CompositionEvent"in window,wo=null;En&&"documentMode"in document&&(wo=document.documentMode);var mx=En&&"TextEvent"in window&&!wo,_h=En&&(!Xd||wo&&8<wo&&11>=wo),dm=" ",um=!1;function Rh(t,e){switch(t){case"keyup":return fx.indexOf(e.keyCode)!==-1;case"keydown":return e.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ph(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var fs=!1;function hx(t,e){switch(t){case"compositionend":return Ph(e);case"keypress":return e.which!==32?null:(um=!0,dm);case"textInput":return t=e.data,t===dm&&um?null:t;default:return null}}function gx(t,e){if(fs)return t==="compositionend"||!Xd&&Rh(t,e)?(t=Lh(),ci=Kd=Hn=null,fs=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(e.ctrlKey||e.altKey||e.metaKey)||e.ctrlKey&&e.altKey){if(e.char&&1<e.char.length)return e.char;if(e.which)return String.fromCharCode(e.which)}return null;case"compositionend":return _h&&e.locale!=="ko"?null:e.data;default:return null}}var bx={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function pm(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e==="input"?!!bx[t.type]:e==="textarea"}function Oh(t,e,n,r){ph(r),e=Ni(e,"onChange"),0<e.length&&(n=new Yd("onChange","change",null,n,r),t.push({event:n,listeners:e}))}var ko=null,Po=null;function vx(t){Wh(t,0)}function Hi(t){var e=gs(t);if(oh(e))return t}function yx(t,e){if(t==="change")return e}var Dh=!1;En&&(En?(Xa="oninput"in document,Xa||(Lc=document.createElement("div"),Lc.setAttribute("oninput","return;"),Xa=typeof Lc.oninput=="function"),Qa=Xa):Qa=!1,Dh=Qa&&(!document.documentMode||9<document.documentMode));var Qa,Xa,Lc;function fm(){ko&&(ko.detachEvent("onpropertychange",$h),Po=ko=null)}function $h(t){if(t.propertyName==="value"&&Hi(Po)){var e=[];Oh(e,Po,t,Vd(t)),gh(vx,e)}}function xx(t,e,n){t==="focusin"?(fm(),ko=e,Po=n,ko.attachEvent("onpropertychange",$h)):t==="focusout"&&fm()}function wx(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Hi(Po)}function kx(t,e){if(t==="click")return Hi(e)}function Sx(t,e){if(t==="input"||t==="change")return Hi(e)}function Ex(t,e){return t===e&&(t!==0||1/t===1/e)||t!==t&&e!==e}var Qt=typeof Object.is=="function"?Object.is:Ex;function Oo(t,e){if(Qt(t,e))return!0;if(typeof t!="object"||t===null||typeof e!="object"||e===null)return!1;var n=Object.keys(t),r=Object.keys(e);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var s=n[r];if(!Gc.call(e,s)||!Qt(t[s],e[s]))return!1}return!0}function mm(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function hm(t,e){var n=mm(t);t=0;for(var r;n;){if(n.nodeType===3){if(r=t+n.textContent.length,t<=e&&r>=e)return{node:n,offset:e-t};t=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=mm(n)}}function zh(t,e){return t&&e?t===e?!0:t&&t.nodeType===3?!1:e&&e.nodeType===3?zh(t,e.parentNode):"contains"in t?t.contains(e):t.compareDocumentPosition?!!(t.compareDocumentPosition(e)&16):!1:!1}function jh(){for(var t=window,e=vi();e instanceof t.HTMLIFrameElement;){try{var n=typeof e.contentWindow.location.href=="string"}catch{n=!1}if(n)t=e.contentWindow;else break;e=vi(t.document)}return e}function Jd(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e&&(e==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||e==="textarea"||t.contentEditable==="true")}function Nx(t){var e=jh(),n=t.focusedElem,r=t.selectionRange;if(e!==n&&n&&n.ownerDocument&&zh(n.ownerDocument.documentElement,n)){if(r!==null&&Jd(n)){if(e=r.start,t=r.end,t===void 0&&(t=e),"selectionStart"in n)n.selectionStart=e,n.selectionEnd=Math.min(t,n.value.length);else if(t=(e=n.ownerDocument||document)&&e.defaultView||window,t.getSelection){t=t.getSelection();var s=n.textContent.length,o=Math.min(r.start,s);r=r.end===void 0?o:Math.min(r.end,s),!t.extend&&o>r&&(s=r,r=o,o=s),s=hm(n,o);var a=hm(n,r);s&&a&&(t.rangeCount!==1||t.anchorNode!==s.node||t.anchorOffset!==s.offset||t.focusNode!==a.node||t.focusOffset!==a.offset)&&(e=e.createRange(),e.setStart(s.node,s.offset),t.removeAllRanges(),o>r?(t.addRange(e),t.extend(a.node,a.offset)):(e.setEnd(a.node,a.offset),t.addRange(e)))}}for(e=[],t=n;t=t.parentNode;)t.nodeType===1&&e.push({element:t,left:t.scrollLeft,top:t.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<e.length;n++)t=e[n],t.element.scrollLeft=t.left,t.element.scrollTop=t.top}}var Mx=En&&"documentMode"in document&&11>=document.documentMode,ms=null,dd=null,So=null,ud=!1;function gm(t,e,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;ud||ms==null||ms!==vi(r)||(r=ms,"selectionStart"in r&&Jd(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),So&&Oo(So,r)||(So=r,r=Ni(dd,"onSelect"),0<r.length&&(e=new Yd("onSelect","select",null,e,n),t.push({event:e,listeners:r}),e.target=ms)))}function Ja(t,e){var n={};return n[t.toLowerCase()]=e.toLowerCase(),n["Webkit"+t]="webkit"+e,n["Moz"+t]="moz"+e,n}var hs={animationend:Ja("Animation","AnimationEnd"),animationiteration:Ja("Animation","AnimationIteration"),animationstart:Ja("Animation","AnimationStart"),transitionend:Ja("Transition","TransitionEnd")},_c={},Fh={};En&&(Fh=document.createElement("div").style,"AnimationEvent"in window||(delete hs.animationend.animation,delete hs.animationiteration.animation,delete hs.animationstart.animation),"TransitionEvent"in window||delete hs.transitionend.transition);function Gi(t){if(_c[t])return _c[t];if(!hs[t])return t;var e=hs[t],n;for(n in e)if(e.hasOwnProperty(n)&&n in Fh)return _c[t]=e[n];return t}var Uh=Gi("animationend"),Bh=Gi("animationiteration"),Vh=Gi("animationstart"),Hh=Gi("transitionend"),Gh=new Map,bm="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function nr(t,e){Gh.set(t,e),Ur(e,[t])}for(Za=0;Za<bm.length;Za++)ei=bm[Za],vm=ei.toLowerCase(),ym=ei[0].toUpperCase()+ei.slice(1),nr(vm,"on"+ym);var ei,vm,ym,Za;nr(Uh,"onAnimationEnd");nr(Bh,"onAnimationIteration");nr(Vh,"onAnimationStart");nr("dblclick","onDoubleClick");nr("focusin","onFocus");nr("focusout","onBlur");nr(Hh,"onTransitionEnd");Is("onMouseEnter",["mouseout","mouseover"]);Is("onMouseLeave",["mouseout","mouseover"]);Is("onPointerEnter",["pointerout","pointerover"]);Is("onPointerLeave",["pointerout","pointerover"]);Ur("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Ur("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Ur("onBeforeInput",["compositionend","keypress","textInput","paste"]);Ur("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Ur("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Ur("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var vo="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Cx=new Set("cancel close invalid load scroll toggle".split(" ").concat(vo));function xm(t,e,n){var r=t.type||"unknown-event";t.currentTarget=n,Cy(r,e,void 0,t),t.currentTarget=null}function Wh(t,e){e=(e&4)!==0;for(var n=0;n<t.length;n++){var r=t[n],s=r.event;r=r.listeners;e:{var o=void 0;if(e)for(var a=r.length-1;0<=a;a--){var i=r[a],l=i.instance,c=i.currentTarget;if(i=i.listener,l!==o&&s.isPropagationStopped())break e;xm(s,i,c),o=l}else for(a=0;a<r.length;a++){if(i=r[a],l=i.instance,c=i.currentTarget,i=i.listener,l!==o&&s.isPropagationStopped())break e;xm(s,i,c),o=l}}}if(xi)throw t=ad,xi=!1,ad=null,t}function ke(t,e){var n=e[gd];n===void 0&&(n=e[gd]=new Set);var r=t+"__bubble";n.has(r)||(qh(e,t,2,!1),n.add(r))}function Rc(t,e,n){var r=0;e&&(r|=4),qh(n,t,r,e)}var ti="_reactListening"+Math.random().toString(36).slice(2);function Do(t){if(!t[ti]){t[ti]=!0,eh.forEach(function(n){n!=="selectionchange"&&(Cx.has(n)||Rc(n,!1,t),Rc(n,!0,t))});var e=t.nodeType===9?t:t.ownerDocument;e===null||e[ti]||(e[ti]=!0,Rc("selectionchange",!1,e))}}function qh(t,e,n,r){switch(Th(e)){case 1:var s=Vy;break;case 4:s=Hy;break;default:s=qd}n=s.bind(null,e,n,t),s=void 0,!od||e!=="touchstart"&&e!=="touchmove"&&e!=="wheel"||(s=!0),r?s!==void 0?t.addEventListener(e,n,{capture:!0,passive:s}):t.addEventListener(e,n,!0):s!==void 0?t.addEventListener(e,n,{passive:s}):t.addEventListener(e,n,!1)}function Pc(t,e,n,r,s){var o=r;if((e&1)===0&&(e&2)===0&&r!==null)e:for(;;){if(r===null)return;var a=r.tag;if(a===3||a===4){var i=r.stateNode.containerInfo;if(i===s||i.nodeType===8&&i.parentNode===s)break;if(a===4)for(a=r.return;a!==null;){var l=a.tag;if((l===3||l===4)&&(l=a.stateNode.containerInfo,l===s||l.nodeType===8&&l.parentNode===s))return;a=a.return}for(;i!==null;){if(a=Lr(i),a===null)return;if(l=a.tag,l===5||l===6){r=o=a;continue e}i=i.parentNode}}r=r.return}gh(function(){var c=o,u=Vd(n),f=[];e:{var h=Gh.get(t);if(h!==void 0){var g=Yd,v=t;switch(t){case"keypress":if(di(n)===0)break e;case"keydown":case"keyup":g=ox;break;case"focusin":v="focus",g=Tc;break;case"focusout":v="blur",g=Tc;break;case"beforeblur":case"afterblur":g=Tc;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=im;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=qy;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=lx;break;case Uh:case Bh:case Vh:g=Qy;break;case Hh:g=dx;break;case"scroll":g=Gy;break;case"wheel":g=px;break;case"copy":case"cut":case"paste":g=Jy;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=cm}var x=(e&4)!==0,M=!x&&t==="scroll",m=x?h!==null?h+"Capture":null:h;x=[];for(var p=c,b;p!==null;){b=p;var w=b.stateNode;if(b.tag===5&&w!==null&&(b=w,m!==null&&(w=To(p,m),w!=null&&x.push($o(p,w,b)))),M)break;p=p.return}0<x.length&&(h=new g(h,v,null,n,u),f.push({event:h,listeners:x}))}}if((e&7)===0){e:{if(h=t==="mouseover"||t==="pointerover",g=t==="mouseout"||t==="pointerout",h&&n!==rd&&(v=n.relatedTarget||n.fromElement)&&(Lr(v)||v[Nn]))break e;if((g||h)&&(h=u.window===u?u:(h=u.ownerDocument)?h.defaultView||h.parentWindow:window,g?(v=n.relatedTarget||n.toElement,g=c,v=v?Lr(v):null,v!==null&&(M=Br(v),v!==M||v.tag!==5&&v.tag!==6)&&(v=null)):(g=null,v=c),g!==v)){if(x=im,w="onMouseLeave",m="onMouseEnter",p="mouse",(t==="pointerout"||t==="pointerover")&&(x=cm,w="onPointerLeave",m="onPointerEnter",p="pointer"),M=g==null?h:gs(g),b=v==null?h:gs(v),h=new x(w,p+"leave",g,n,u),h.target=M,h.relatedTarget=b,w=null,Lr(u)===c&&(x=new x(m,p+"enter",v,n,u),x.target=b,x.relatedTarget=M,w=x),M=w,g&&v)t:{for(x=g,m=v,p=0,b=x;b;b=ds(b))p++;for(b=0,w=m;w;w=ds(w))b++;for(;0<p-b;)x=ds(x),p--;for(;0<b-p;)m=ds(m),b--;for(;p--;){if(x===m||m!==null&&x===m.alternate)break t;x=ds(x),m=ds(m)}x=null}else x=null;g!==null&&wm(f,h,g,x,!1),v!==null&&M!==null&&wm(f,M,v,x,!0)}}e:{if(h=c?gs(c):window,g=h.nodeName&&h.nodeName.toLowerCase(),g==="select"||g==="input"&&h.type==="file")var k=yx;else if(pm(h))if(Dh)k=Sx;else{k=wx;var N=xx}else(g=h.nodeName)&&g.toLowerCase()==="input"&&(h.type==="checkbox"||h.type==="radio")&&(k=kx);if(k&&(k=k(t,c))){Oh(f,k,n,u);break e}N&&N(t,h,c),t==="focusout"&&(N=h._wrapperState)&&N.controlled&&h.type==="number"&&Jc(h,"number",h.value)}switch(N=c?gs(c):window,t){case"focusin":(pm(N)||N.contentEditable==="true")&&(ms=N,dd=c,So=null);break;case"focusout":So=dd=ms=null;break;case"mousedown":ud=!0;break;case"contextmenu":case"mouseup":case"dragend":ud=!1,gm(f,n,u);break;case"selectionchange":if(Mx)break;case"keydown":case"keyup":gm(f,n,u)}var A;if(Xd)e:{switch(t){case"compositionstart":var T="onCompositionStart";break e;case"compositionend":T="onCompositionEnd";break e;case"compositionupdate":T="onCompositionUpdate";break e}T=void 0}else fs?Rh(t,n)&&(T="onCompositionEnd"):t==="keydown"&&n.keyCode===229&&(T="onCompositionStart");T&&(_h&&n.locale!=="ko"&&(fs||T!=="onCompositionStart"?T==="onCompositionEnd"&&fs&&(A=Lh()):(Hn=u,Kd="value"in Hn?Hn.value:Hn.textContent,fs=!0)),N=Ni(c,T),0<N.length&&(T=new lm(T,t,null,n,u),f.push({event:T,listeners:N}),A?T.data=A:(A=Ph(n),A!==null&&(T.data=A)))),(A=mx?hx(t,n):gx(t,n))&&(c=Ni(c,"onBeforeInput"),0<c.length&&(u=new lm("onBeforeInput","beforeinput",null,n,u),f.push({event:u,listeners:c}),u.data=A))}Wh(f,e)})}function $o(t,e,n){return{instance:t,listener:e,currentTarget:n}}function Ni(t,e){for(var n=e+"Capture",r=[];t!==null;){var s=t,o=s.stateNode;s.tag===5&&o!==null&&(s=o,o=To(t,n),o!=null&&r.unshift($o(t,o,s)),o=To(t,e),o!=null&&r.push($o(t,o,s))),t=t.return}return r}function ds(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5);return t||null}function wm(t,e,n,r,s){for(var o=e._reactName,a=[];n!==null&&n!==r;){var i=n,l=i.alternate,c=i.stateNode;if(l!==null&&l===r)break;i.tag===5&&c!==null&&(i=c,s?(l=To(n,o),l!=null&&a.unshift($o(n,l,i))):s||(l=To(n,o),l!=null&&a.push($o(n,l,i)))),n=n.return}a.length!==0&&t.push({event:e,listeners:a})}var Ax=/\r\n?/g,Ix=/\u0000|\uFFFD/g;function km(t){return(typeof t=="string"?t:""+t).replace(Ax,`
`).replace(Ix,"")}function ni(t,e,n){if(e=km(e),km(t)!==e&&n)throw Error($(425))}function Mi(){}var pd=null,fd=null;function md(t,e){return t==="textarea"||t==="noscript"||typeof e.children=="string"||typeof e.children=="number"||typeof e.dangerouslySetInnerHTML=="object"&&e.dangerouslySetInnerHTML!==null&&e.dangerouslySetInnerHTML.__html!=null}var hd=typeof setTimeout=="function"?setTimeout:void 0,Tx=typeof clearTimeout=="function"?clearTimeout:void 0,Sm=typeof Promise=="function"?Promise:void 0,Lx=typeof queueMicrotask=="function"?queueMicrotask:typeof Sm<"u"?function(t){return Sm.resolve(null).then(t).catch(_x)}:hd;function _x(t){setTimeout(function(){throw t})}function Oc(t,e){var n=e,r=0;do{var s=n.nextSibling;if(t.removeChild(n),s&&s.nodeType===8)if(n=s.data,n==="/$"){if(r===0){t.removeChild(s),Ro(e);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=s}while(n);Ro(e)}function Yn(t){for(;t!=null;t=t.nextSibling){var e=t.nodeType;if(e===1||e===3)break;if(e===8){if(e=t.data,e==="$"||e==="$!"||e==="$?")break;if(e==="/$")return null}}return t}function Em(t){t=t.previousSibling;for(var e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="$"||n==="$!"||n==="$?"){if(e===0)return t;e--}else n==="/$"&&e++}t=t.previousSibling}return null}var $s=Math.random().toString(36).slice(2),cn="__reactFiber$"+$s,zo="__reactProps$"+$s,Nn="__reactContainer$"+$s,gd="__reactEvents$"+$s,Rx="__reactListeners$"+$s,Px="__reactHandles$"+$s;function Lr(t){var e=t[cn];if(e)return e;for(var n=t.parentNode;n;){if(e=n[Nn]||n[cn]){if(n=e.alternate,e.child!==null||n!==null&&n.child!==null)for(t=Em(t);t!==null;){if(n=t[cn])return n;t=Em(t)}return e}t=n,n=t.parentNode}return null}function qo(t){return t=t[cn]||t[Nn],!t||t.tag!==5&&t.tag!==6&&t.tag!==13&&t.tag!==3?null:t}function gs(t){if(t.tag===5||t.tag===6)return t.stateNode;throw Error($(33))}function Wi(t){return t[zo]||null}var bd=[],bs=-1;function rr(t){return{current:t}}function Se(t){0>bs||(t.current=bd[bs],bd[bs]=null,bs--)}function we(t,e){bs++,bd[bs]=t.current,t.current=e}var tr={},at=rr(tr),xt=rr(!1),Dr=tr;function Ts(t,e){var n=t.type.contextTypes;if(!n)return tr;var r=t.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===e)return r.__reactInternalMemoizedMaskedChildContext;var s={},o;for(o in n)s[o]=e[o];return r&&(t=t.stateNode,t.__reactInternalMemoizedUnmaskedChildContext=e,t.__reactInternalMemoizedMaskedChildContext=s),s}function wt(t){return t=t.childContextTypes,t!=null}function Ci(){Se(xt),Se(at)}function Nm(t,e,n){if(at.current!==tr)throw Error($(168));we(at,e),we(xt,n)}function Kh(t,e,n){var r=t.stateNode;if(e=e.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var s in r)if(!(s in e))throw Error($(108,xy(t)||"Unknown",s));return Te({},n,r)}function Ai(t){return t=(t=t.stateNode)&&t.__reactInternalMemoizedMergedChildContext||tr,Dr=at.current,we(at,t),we(xt,xt.current),!0}function Mm(t,e,n){var r=t.stateNode;if(!r)throw Error($(169));n?(t=Kh(t,e,Dr),r.__reactInternalMemoizedMergedChildContext=t,Se(xt),Se(at),we(at,t)):Se(xt),we(xt,n)}var xn=null,qi=!1,Dc=!1;function Yh(t){xn===null?xn=[t]:xn.push(t)}function Ox(t){qi=!0,Yh(t)}function sr(){if(!Dc&&xn!==null){Dc=!0;var t=0,e=ge;try{var n=xn;for(ge=1;t<n.length;t++){var r=n[t];do r=r(!0);while(r!==null)}xn=null,qi=!1}catch(s){throw xn!==null&&(xn=xn.slice(t+1)),xh(Hd,sr),s}finally{ge=e,Dc=!1}}return null}var vs=[],ys=0,Ii=null,Ti=0,Ot=[],Dt=0,$r=null,wn=1,kn="";function Ir(t,e){vs[ys++]=Ti,vs[ys++]=Ii,Ii=t,Ti=e}function Qh(t,e,n){Ot[Dt++]=wn,Ot[Dt++]=kn,Ot[Dt++]=$r,$r=t;var r=wn;t=kn;var s=32-Kt(r)-1;r&=~(1<<s),n+=1;var o=32-Kt(e)+s;if(30<o){var a=s-s%5;o=(r&(1<<a)-1).toString(32),r>>=a,s-=a,wn=1<<32-Kt(e)+s|n<<s|r,kn=o+t}else wn=1<<o|n<<s|r,kn=t}function Zd(t){t.return!==null&&(Ir(t,1),Qh(t,1,0))}function eu(t){for(;t===Ii;)Ii=vs[--ys],vs[ys]=null,Ti=vs[--ys],vs[ys]=null;for(;t===$r;)$r=Ot[--Dt],Ot[Dt]=null,kn=Ot[--Dt],Ot[Dt]=null,wn=Ot[--Dt],Ot[Dt]=null}var Mt=null,Nt=null,Me=!1,qt=null;function Xh(t,e){var n=$t(5,null,null,0);n.elementType="DELETED",n.stateNode=e,n.return=t,e=t.deletions,e===null?(t.deletions=[n],t.flags|=16):e.push(n)}function Cm(t,e){switch(t.tag){case 5:var n=t.type;return e=e.nodeType!==1||n.toLowerCase()!==e.nodeName.toLowerCase()?null:e,e!==null?(t.stateNode=e,Mt=t,Nt=Yn(e.firstChild),!0):!1;case 6:return e=t.pendingProps===""||e.nodeType!==3?null:e,e!==null?(t.stateNode=e,Mt=t,Nt=null,!0):!1;case 13:return e=e.nodeType!==8?null:e,e!==null?(n=$r!==null?{id:wn,overflow:kn}:null,t.memoizedState={dehydrated:e,treeContext:n,retryLane:1073741824},n=$t(18,null,null,0),n.stateNode=e,n.return=t,t.child=n,Mt=t,Nt=null,!0):!1;default:return!1}}function vd(t){return(t.mode&1)!==0&&(t.flags&128)===0}function yd(t){if(Me){var e=Nt;if(e){var n=e;if(!Cm(t,e)){if(vd(t))throw Error($(418));e=Yn(n.nextSibling);var r=Mt;e&&Cm(t,e)?Xh(r,n):(t.flags=t.flags&-4097|2,Me=!1,Mt=t)}}else{if(vd(t))throw Error($(418));t.flags=t.flags&-4097|2,Me=!1,Mt=t}}}function Am(t){for(t=t.return;t!==null&&t.tag!==5&&t.tag!==3&&t.tag!==13;)t=t.return;Mt=t}function ri(t){if(t!==Mt)return!1;if(!Me)return Am(t),Me=!0,!1;var e;if((e=t.tag!==3)&&!(e=t.tag!==5)&&(e=t.type,e=e!=="head"&&e!=="body"&&!md(t.type,t.memoizedProps)),e&&(e=Nt)){if(vd(t))throw Jh(),Error($(418));for(;e;)Xh(t,e),e=Yn(e.nextSibling)}if(Am(t),t.tag===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error($(317));e:{for(t=t.nextSibling,e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="/$"){if(e===0){Nt=Yn(t.nextSibling);break e}e--}else n!=="$"&&n!=="$!"&&n!=="$?"||e++}t=t.nextSibling}Nt=null}}else Nt=Mt?Yn(t.stateNode.nextSibling):null;return!0}function Jh(){for(var t=Nt;t;)t=Yn(t.nextSibling)}function Ls(){Nt=Mt=null,Me=!1}function tu(t){qt===null?qt=[t]:qt.push(t)}var Dx=An.ReactCurrentBatchConfig;function uo(t,e,n){if(t=n.ref,t!==null&&typeof t!="function"&&typeof t!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error($(309));var r=n.stateNode}if(!r)throw Error($(147,t));var s=r,o=""+t;return e!==null&&e.ref!==null&&typeof e.ref=="function"&&e.ref._stringRef===o?e.ref:(e=function(a){var i=s.refs;a===null?delete i[o]:i[o]=a},e._stringRef=o,e)}if(typeof t!="string")throw Error($(284));if(!n._owner)throw Error($(290,t))}return t}function si(t,e){throw t=Object.prototype.toString.call(e),Error($(31,t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t))}function Im(t){var e=t._init;return e(t._payload)}function Zh(t){function e(m,p){if(t){var b=m.deletions;b===null?(m.deletions=[p],m.flags|=16):b.push(p)}}function n(m,p){if(!t)return null;for(;p!==null;)e(m,p),p=p.sibling;return null}function r(m,p){for(m=new Map;p!==null;)p.key!==null?m.set(p.key,p):m.set(p.index,p),p=p.sibling;return m}function s(m,p){return m=Zn(m,p),m.index=0,m.sibling=null,m}function o(m,p,b){return m.index=b,t?(b=m.alternate,b!==null?(b=b.index,b<p?(m.flags|=2,p):b):(m.flags|=2,p)):(m.flags|=1048576,p)}function a(m){return t&&m.alternate===null&&(m.flags|=2),m}function i(m,p,b,w){return p===null||p.tag!==6?(p=Vc(b,m.mode,w),p.return=m,p):(p=s(p,b),p.return=m,p)}function l(m,p,b,w){var k=b.type;return k===ps?u(m,p,b.props.children,w,b.key):p!==null&&(p.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===Fn&&Im(k)===p.type)?(w=s(p,b.props),w.ref=uo(m,p,b),w.return=m,w):(w=bi(b.type,b.key,b.props,null,m.mode,w),w.ref=uo(m,p,b),w.return=m,w)}function c(m,p,b,w){return p===null||p.tag!==4||p.stateNode.containerInfo!==b.containerInfo||p.stateNode.implementation!==b.implementation?(p=Hc(b,m.mode,w),p.return=m,p):(p=s(p,b.children||[]),p.return=m,p)}function u(m,p,b,w,k){return p===null||p.tag!==7?(p=Or(b,m.mode,w,k),p.return=m,p):(p=s(p,b),p.return=m,p)}function f(m,p,b){if(typeof p=="string"&&p!==""||typeof p=="number")return p=Vc(""+p,m.mode,b),p.return=m,p;if(typeof p=="object"&&p!==null){switch(p.$$typeof){case Va:return b=bi(p.type,p.key,p.props,null,m.mode,b),b.ref=uo(m,null,p),b.return=m,b;case us:return p=Hc(p,m.mode,b),p.return=m,p;case Fn:var w=p._init;return f(m,w(p._payload),b)}if(go(p)||ao(p))return p=Or(p,m.mode,b,null),p.return=m,p;si(m,p)}return null}function h(m,p,b,w){var k=p!==null?p.key:null;if(typeof b=="string"&&b!==""||typeof b=="number")return k!==null?null:i(m,p,""+b,w);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case Va:return b.key===k?l(m,p,b,w):null;case us:return b.key===k?c(m,p,b,w):null;case Fn:return k=b._init,h(m,p,k(b._payload),w)}if(go(b)||ao(b))return k!==null?null:u(m,p,b,w,null);si(m,b)}return null}function g(m,p,b,w,k){if(typeof w=="string"&&w!==""||typeof w=="number")return m=m.get(b)||null,i(p,m,""+w,k);if(typeof w=="object"&&w!==null){switch(w.$$typeof){case Va:return m=m.get(w.key===null?b:w.key)||null,l(p,m,w,k);case us:return m=m.get(w.key===null?b:w.key)||null,c(p,m,w,k);case Fn:var N=w._init;return g(m,p,b,N(w._payload),k)}if(go(w)||ao(w))return m=m.get(b)||null,u(p,m,w,k,null);si(p,w)}return null}function v(m,p,b,w){for(var k=null,N=null,A=p,T=p=0,z=null;A!==null&&T<b.length;T++){A.index>T?(z=A,A=null):z=A.sibling;var D=h(m,A,b[T],w);if(D===null){A===null&&(A=z);break}t&&A&&D.alternate===null&&e(m,A),p=o(D,p,T),N===null?k=D:N.sibling=D,N=D,A=z}if(T===b.length)return n(m,A),Me&&Ir(m,T),k;if(A===null){for(;T<b.length;T++)A=f(m,b[T],w),A!==null&&(p=o(A,p,T),N===null?k=A:N.sibling=A,N=A);return Me&&Ir(m,T),k}for(A=r(m,A);T<b.length;T++)z=g(A,m,T,b[T],w),z!==null&&(t&&z.alternate!==null&&A.delete(z.key===null?T:z.key),p=o(z,p,T),N===null?k=z:N.sibling=z,N=z);return t&&A.forEach(function(G){return e(m,G)}),Me&&Ir(m,T),k}function x(m,p,b,w){var k=ao(b);if(typeof k!="function")throw Error($(150));if(b=k.call(b),b==null)throw Error($(151));for(var N=k=null,A=p,T=p=0,z=null,D=b.next();A!==null&&!D.done;T++,D=b.next()){A.index>T?(z=A,A=null):z=A.sibling;var G=h(m,A,D.value,w);if(G===null){A===null&&(A=z);break}t&&A&&G.alternate===null&&e(m,A),p=o(G,p,T),N===null?k=G:N.sibling=G,N=G,A=z}if(D.done)return n(m,A),Me&&Ir(m,T),k;if(A===null){for(;!D.done;T++,D=b.next())D=f(m,D.value,w),D!==null&&(p=o(D,p,T),N===null?k=D:N.sibling=D,N=D);return Me&&Ir(m,T),k}for(A=r(m,A);!D.done;T++,D=b.next())D=g(A,m,T,D.value,w),D!==null&&(t&&D.alternate!==null&&A.delete(D.key===null?T:D.key),p=o(D,p,T),N===null?k=D:N.sibling=D,N=D);return t&&A.forEach(function(X){return e(m,X)}),Me&&Ir(m,T),k}function M(m,p,b,w){if(typeof b=="object"&&b!==null&&b.type===ps&&b.key===null&&(b=b.props.children),typeof b=="object"&&b!==null){switch(b.$$typeof){case Va:e:{for(var k=b.key,N=p;N!==null;){if(N.key===k){if(k=b.type,k===ps){if(N.tag===7){n(m,N.sibling),p=s(N,b.props.children),p.return=m,m=p;break e}}else if(N.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===Fn&&Im(k)===N.type){n(m,N.sibling),p=s(N,b.props),p.ref=uo(m,N,b),p.return=m,m=p;break e}n(m,N);break}else e(m,N);N=N.sibling}b.type===ps?(p=Or(b.props.children,m.mode,w,b.key),p.return=m,m=p):(w=bi(b.type,b.key,b.props,null,m.mode,w),w.ref=uo(m,p,b),w.return=m,m=w)}return a(m);case us:e:{for(N=b.key;p!==null;){if(p.key===N)if(p.tag===4&&p.stateNode.containerInfo===b.containerInfo&&p.stateNode.implementation===b.implementation){n(m,p.sibling),p=s(p,b.children||[]),p.return=m,m=p;break e}else{n(m,p);break}else e(m,p);p=p.sibling}p=Hc(b,m.mode,w),p.return=m,m=p}return a(m);case Fn:return N=b._init,M(m,p,N(b._payload),w)}if(go(b))return v(m,p,b,w);if(ao(b))return x(m,p,b,w);si(m,b)}return typeof b=="string"&&b!==""||typeof b=="number"?(b=""+b,p!==null&&p.tag===6?(n(m,p.sibling),p=s(p,b),p.return=m,m=p):(n(m,p),p=Vc(b,m.mode,w),p.return=m,m=p),a(m)):n(m,p)}return M}var _s=Zh(!0),eg=Zh(!1),Li=rr(null),_i=null,xs=null,nu=null;function ru(){nu=xs=_i=null}function su(t){var e=Li.current;Se(Li),t._currentValue=e}function xd(t,e,n){for(;t!==null;){var r=t.alternate;if((t.childLanes&e)!==e?(t.childLanes|=e,r!==null&&(r.childLanes|=e)):r!==null&&(r.childLanes&e)!==e&&(r.childLanes|=e),t===n)break;t=t.return}}function Cs(t,e){_i=t,nu=xs=null,t=t.dependencies,t!==null&&t.firstContext!==null&&((t.lanes&e)!==0&&(yt=!0),t.firstContext=null)}function jt(t){var e=t._currentValue;if(nu!==t)if(t={context:t,memoizedValue:e,next:null},xs===null){if(_i===null)throw Error($(308));xs=t,_i.dependencies={lanes:0,firstContext:t}}else xs=xs.next=t;return e}var _r=null;function ou(t){_r===null?_r=[t]:_r.push(t)}function tg(t,e,n,r){var s=e.interleaved;return s===null?(n.next=n,ou(e)):(n.next=s.next,s.next=n),e.interleaved=n,Mn(t,r)}function Mn(t,e){t.lanes|=e;var n=t.alternate;for(n!==null&&(n.lanes|=e),n=t,t=t.return;t!==null;)t.childLanes|=e,n=t.alternate,n!==null&&(n.childLanes|=e),n=t,t=t.return;return n.tag===3?n.stateNode:null}var Un=!1;function au(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function ng(t,e){t=t.updateQueue,e.updateQueue===t&&(e.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,effects:t.effects})}function Sn(t,e){return{eventTime:t,lane:e,tag:0,payload:null,callback:null,next:null}}function Qn(t,e,n){var r=t.updateQueue;if(r===null)return null;if(r=r.shared,(fe&2)!==0){var s=r.pending;return s===null?e.next=e:(e.next=s.next,s.next=e),r.pending=e,Mn(t,n)}return s=r.interleaved,s===null?(e.next=e,ou(r)):(e.next=s.next,s.next=e),r.interleaved=e,Mn(t,n)}function ui(t,e,n){if(e=e.updateQueue,e!==null&&(e=e.shared,(n&4194240)!==0)){var r=e.lanes;r&=t.pendingLanes,n|=r,e.lanes=n,Gd(t,n)}}function Tm(t,e){var n=t.updateQueue,r=t.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var s=null,o=null;if(n=n.firstBaseUpdate,n!==null){do{var a={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};o===null?s=o=a:o=o.next=a,n=n.next}while(n!==null);o===null?s=o=e:o=o.next=e}else s=o=e;n={baseState:r.baseState,firstBaseUpdate:s,lastBaseUpdate:o,shared:r.shared,effects:r.effects},t.updateQueue=n;return}t=n.lastBaseUpdate,t===null?n.firstBaseUpdate=e:t.next=e,n.lastBaseUpdate=e}function Ri(t,e,n,r){var s=t.updateQueue;Un=!1;var o=s.firstBaseUpdate,a=s.lastBaseUpdate,i=s.shared.pending;if(i!==null){s.shared.pending=null;var l=i,c=l.next;l.next=null,a===null?o=c:a.next=c,a=l;var u=t.alternate;u!==null&&(u=u.updateQueue,i=u.lastBaseUpdate,i!==a&&(i===null?u.firstBaseUpdate=c:i.next=c,u.lastBaseUpdate=l))}if(o!==null){var f=s.baseState;a=0,u=c=l=null,i=o;do{var h=i.lane,g=i.eventTime;if((r&h)===h){u!==null&&(u=u.next={eventTime:g,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var v=t,x=i;switch(h=e,g=n,x.tag){case 1:if(v=x.payload,typeof v=="function"){f=v.call(g,f,h);break e}f=v;break e;case 3:v.flags=v.flags&-65537|128;case 0:if(v=x.payload,h=typeof v=="function"?v.call(g,f,h):v,h==null)break e;f=Te({},f,h);break e;case 2:Un=!0}}i.callback!==null&&i.lane!==0&&(t.flags|=64,h=s.effects,h===null?s.effects=[i]:h.push(i))}else g={eventTime:g,lane:h,tag:i.tag,payload:i.payload,callback:i.callback,next:null},u===null?(c=u=g,l=f):u=u.next=g,a|=h;if(i=i.next,i===null){if(i=s.shared.pending,i===null)break;h=i,i=h.next,h.next=null,s.lastBaseUpdate=h,s.shared.pending=null}}while(!0);if(u===null&&(l=f),s.baseState=l,s.firstBaseUpdate=c,s.lastBaseUpdate=u,e=s.shared.interleaved,e!==null){s=e;do a|=s.lane,s=s.next;while(s!==e)}else o===null&&(s.shared.lanes=0);jr|=a,t.lanes=a,t.memoizedState=f}}function Lm(t,e,n){if(t=e.effects,e.effects=null,t!==null)for(e=0;e<t.length;e++){var r=t[e],s=r.callback;if(s!==null){if(r.callback=null,r=n,typeof s!="function")throw Error($(191,s));s.call(r)}}}var Ko={},un=rr(Ko),jo=rr(Ko),Fo=rr(Ko);function Rr(t){if(t===Ko)throw Error($(174));return t}function iu(t,e){switch(we(Fo,e),we(jo,t),we(un,Ko),t=e.nodeType,t){case 9:case 11:e=(e=e.documentElement)?e.namespaceURI:ed(null,"");break;default:t=t===8?e.parentNode:e,e=t.namespaceURI||null,t=t.tagName,e=ed(e,t)}Se(un),we(un,e)}function Rs(){Se(un),Se(jo),Se(Fo)}function rg(t){Rr(Fo.current);var e=Rr(un.current),n=ed(e,t.type);e!==n&&(we(jo,t),we(un,n))}function lu(t){jo.current===t&&(Se(un),Se(jo))}var Ae=rr(0);function Pi(t){for(var e=t;e!==null;){if(e.tag===13){var n=e.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return e}else if(e.tag===19&&e.memoizedProps.revealOrder!==void 0){if((e.flags&128)!==0)return e}else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return null;e=e.return}e.sibling.return=e.return,e=e.sibling}return null}var $c=[];function cu(){for(var t=0;t<$c.length;t++)$c[t]._workInProgressVersionPrimary=null;$c.length=0}var pi=An.ReactCurrentDispatcher,zc=An.ReactCurrentBatchConfig,zr=0,Ie=null,$e=null,Ue=null,Oi=!1,Eo=!1,Uo=0,$x=0;function rt(){throw Error($(321))}function du(t,e){if(e===null)return!1;for(var n=0;n<e.length&&n<t.length;n++)if(!Qt(t[n],e[n]))return!1;return!0}function uu(t,e,n,r,s,o){if(zr=o,Ie=e,e.memoizedState=null,e.updateQueue=null,e.lanes=0,pi.current=t===null||t.memoizedState===null?Ux:Bx,t=n(r,s),Eo){o=0;do{if(Eo=!1,Uo=0,25<=o)throw Error($(301));o+=1,Ue=$e=null,e.updateQueue=null,pi.current=Vx,t=n(r,s)}while(Eo)}if(pi.current=Di,e=$e!==null&&$e.next!==null,zr=0,Ue=$e=Ie=null,Oi=!1,e)throw Error($(300));return t}function pu(){var t=Uo!==0;return Uo=0,t}function ln(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Ue===null?Ie.memoizedState=Ue=t:Ue=Ue.next=t,Ue}function Ft(){if($e===null){var t=Ie.alternate;t=t!==null?t.memoizedState:null}else t=$e.next;var e=Ue===null?Ie.memoizedState:Ue.next;if(e!==null)Ue=e,$e=t;else{if(t===null)throw Error($(310));$e=t,t={memoizedState:$e.memoizedState,baseState:$e.baseState,baseQueue:$e.baseQueue,queue:$e.queue,next:null},Ue===null?Ie.memoizedState=Ue=t:Ue=Ue.next=t}return Ue}function Bo(t,e){return typeof e=="function"?e(t):e}function jc(t){var e=Ft(),n=e.queue;if(n===null)throw Error($(311));n.lastRenderedReducer=t;var r=$e,s=r.baseQueue,o=n.pending;if(o!==null){if(s!==null){var a=s.next;s.next=o.next,o.next=a}r.baseQueue=s=o,n.pending=null}if(s!==null){o=s.next,r=r.baseState;var i=a=null,l=null,c=o;do{var u=c.lane;if((zr&u)===u)l!==null&&(l=l.next={lane:0,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),r=c.hasEagerState?c.eagerState:t(r,c.action);else{var f={lane:u,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null};l===null?(i=l=f,a=r):l=l.next=f,Ie.lanes|=u,jr|=u}c=c.next}while(c!==null&&c!==o);l===null?a=r:l.next=i,Qt(r,e.memoizedState)||(yt=!0),e.memoizedState=r,e.baseState=a,e.baseQueue=l,n.lastRenderedState=r}if(t=n.interleaved,t!==null){s=t;do o=s.lane,Ie.lanes|=o,jr|=o,s=s.next;while(s!==t)}else s===null&&(n.lanes=0);return[e.memoizedState,n.dispatch]}function Fc(t){var e=Ft(),n=e.queue;if(n===null)throw Error($(311));n.lastRenderedReducer=t;var r=n.dispatch,s=n.pending,o=e.memoizedState;if(s!==null){n.pending=null;var a=s=s.next;do o=t(o,a.action),a=a.next;while(a!==s);Qt(o,e.memoizedState)||(yt=!0),e.memoizedState=o,e.baseQueue===null&&(e.baseState=o),n.lastRenderedState=o}return[o,r]}function sg(){}function og(t,e){var n=Ie,r=Ft(),s=e(),o=!Qt(r.memoizedState,s);if(o&&(r.memoizedState=s,yt=!0),r=r.queue,fu(lg.bind(null,n,r,t),[t]),r.getSnapshot!==e||o||Ue!==null&&Ue.memoizedState.tag&1){if(n.flags|=2048,Vo(9,ig.bind(null,n,r,s,e),void 0,null),Be===null)throw Error($(349));(zr&30)!==0||ag(n,e,s)}return s}function ag(t,e,n){t.flags|=16384,t={getSnapshot:e,value:n},e=Ie.updateQueue,e===null?(e={lastEffect:null,stores:null},Ie.updateQueue=e,e.stores=[t]):(n=e.stores,n===null?e.stores=[t]:n.push(t))}function ig(t,e,n,r){e.value=n,e.getSnapshot=r,cg(e)&&dg(t)}function lg(t,e,n){return n(function(){cg(e)&&dg(t)})}function cg(t){var e=t.getSnapshot;t=t.value;try{var n=e();return!Qt(t,n)}catch{return!0}}function dg(t){var e=Mn(t,1);e!==null&&Yt(e,t,1,-1)}function _m(t){var e=ln();return typeof t=="function"&&(t=t()),e.memoizedState=e.baseState=t,t={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Bo,lastRenderedState:t},e.queue=t,t=t.dispatch=Fx.bind(null,Ie,t),[e.memoizedState,t]}function Vo(t,e,n,r){return t={tag:t,create:e,destroy:n,deps:r,next:null},e=Ie.updateQueue,e===null?(e={lastEffect:null,stores:null},Ie.updateQueue=e,e.lastEffect=t.next=t):(n=e.lastEffect,n===null?e.lastEffect=t.next=t:(r=n.next,n.next=t,t.next=r,e.lastEffect=t)),t}function ug(){return Ft().memoizedState}function fi(t,e,n,r){var s=ln();Ie.flags|=t,s.memoizedState=Vo(1|e,n,void 0,r===void 0?null:r)}function Ki(t,e,n,r){var s=Ft();r=r===void 0?null:r;var o=void 0;if($e!==null){var a=$e.memoizedState;if(o=a.destroy,r!==null&&du(r,a.deps)){s.memoizedState=Vo(e,n,o,r);return}}Ie.flags|=t,s.memoizedState=Vo(1|e,n,o,r)}function Rm(t,e){return fi(8390656,8,t,e)}function fu(t,e){return Ki(2048,8,t,e)}function pg(t,e){return Ki(4,2,t,e)}function fg(t,e){return Ki(4,4,t,e)}function mg(t,e){if(typeof e=="function")return t=t(),e(t),function(){e(null)};if(e!=null)return t=t(),e.current=t,function(){e.current=null}}function hg(t,e,n){return n=n!=null?n.concat([t]):null,Ki(4,4,mg.bind(null,e,t),n)}function mu(){}function gg(t,e){var n=Ft();e=e===void 0?null:e;var r=n.memoizedState;return r!==null&&e!==null&&du(e,r[1])?r[0]:(n.memoizedState=[t,e],t)}function bg(t,e){var n=Ft();e=e===void 0?null:e;var r=n.memoizedState;return r!==null&&e!==null&&du(e,r[1])?r[0]:(t=t(),n.memoizedState=[t,e],t)}function vg(t,e,n){return(zr&21)===0?(t.baseState&&(t.baseState=!1,yt=!0),t.memoizedState=n):(Qt(n,e)||(n=Sh(),Ie.lanes|=n,jr|=n,t.baseState=!0),e)}function zx(t,e){var n=ge;ge=n!==0&&4>n?n:4,t(!0);var r=zc.transition;zc.transition={};try{t(!1),e()}finally{ge=n,zc.transition=r}}function yg(){return Ft().memoizedState}function jx(t,e,n){var r=Jn(t);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},xg(t))wg(e,n);else if(n=tg(t,e,n,r),n!==null){var s=dt();Yt(n,t,r,s),kg(n,e,r)}}function Fx(t,e,n){var r=Jn(t),s={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(xg(t))wg(e,s);else{var o=t.alternate;if(t.lanes===0&&(o===null||o.lanes===0)&&(o=e.lastRenderedReducer,o!==null))try{var a=e.lastRenderedState,i=o(a,n);if(s.hasEagerState=!0,s.eagerState=i,Qt(i,a)){var l=e.interleaved;l===null?(s.next=s,ou(e)):(s.next=l.next,l.next=s),e.interleaved=s;return}}catch{}finally{}n=tg(t,e,s,r),n!==null&&(s=dt(),Yt(n,t,r,s),kg(n,e,r))}}function xg(t){var e=t.alternate;return t===Ie||e!==null&&e===Ie}function wg(t,e){Eo=Oi=!0;var n=t.pending;n===null?e.next=e:(e.next=n.next,n.next=e),t.pending=e}function kg(t,e,n){if((n&4194240)!==0){var r=e.lanes;r&=t.pendingLanes,n|=r,e.lanes=n,Gd(t,n)}}var Di={readContext:jt,useCallback:rt,useContext:rt,useEffect:rt,useImperativeHandle:rt,useInsertionEffect:rt,useLayoutEffect:rt,useMemo:rt,useReducer:rt,useRef:rt,useState:rt,useDebugValue:rt,useDeferredValue:rt,useTransition:rt,useMutableSource:rt,useSyncExternalStore:rt,useId:rt,unstable_isNewReconciler:!1},Ux={readContext:jt,useCallback:function(t,e){return ln().memoizedState=[t,e===void 0?null:e],t},useContext:jt,useEffect:Rm,useImperativeHandle:function(t,e,n){return n=n!=null?n.concat([t]):null,fi(4194308,4,mg.bind(null,e,t),n)},useLayoutEffect:function(t,e){return fi(4194308,4,t,e)},useInsertionEffect:function(t,e){return fi(4,2,t,e)},useMemo:function(t,e){var n=ln();return e=e===void 0?null:e,t=t(),n.memoizedState=[t,e],t},useReducer:function(t,e,n){var r=ln();return e=n!==void 0?n(e):e,r.memoizedState=r.baseState=e,t={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:e},r.queue=t,t=t.dispatch=jx.bind(null,Ie,t),[r.memoizedState,t]},useRef:function(t){var e=ln();return t={current:t},e.memoizedState=t},useState:_m,useDebugValue:mu,useDeferredValue:function(t){return ln().memoizedState=t},useTransition:function(){var t=_m(!1),e=t[0];return t=zx.bind(null,t[1]),ln().memoizedState=t,[e,t]},useMutableSource:function(){},useSyncExternalStore:function(t,e,n){var r=Ie,s=ln();if(Me){if(n===void 0)throw Error($(407));n=n()}else{if(n=e(),Be===null)throw Error($(349));(zr&30)!==0||ag(r,e,n)}s.memoizedState=n;var o={value:n,getSnapshot:e};return s.queue=o,Rm(lg.bind(null,r,o,t),[t]),r.flags|=2048,Vo(9,ig.bind(null,r,o,n,e),void 0,null),n},useId:function(){var t=ln(),e=Be.identifierPrefix;if(Me){var n=kn,r=wn;n=(r&~(1<<32-Kt(r)-1)).toString(32)+n,e=":"+e+"R"+n,n=Uo++,0<n&&(e+="H"+n.toString(32)),e+=":"}else n=$x++,e=":"+e+"r"+n.toString(32)+":";return t.memoizedState=e},unstable_isNewReconciler:!1},Bx={readContext:jt,useCallback:gg,useContext:jt,useEffect:fu,useImperativeHandle:hg,useInsertionEffect:pg,useLayoutEffect:fg,useMemo:bg,useReducer:jc,useRef:ug,useState:function(){return jc(Bo)},useDebugValue:mu,useDeferredValue:function(t){var e=Ft();return vg(e,$e.memoizedState,t)},useTransition:function(){var t=jc(Bo)[0],e=Ft().memoizedState;return[t,e]},useMutableSource:sg,useSyncExternalStore:og,useId:yg,unstable_isNewReconciler:!1},Vx={readContext:jt,useCallback:gg,useContext:jt,useEffect:fu,useImperativeHandle:hg,useInsertionEffect:pg,useLayoutEffect:fg,useMemo:bg,useReducer:Fc,useRef:ug,useState:function(){return Fc(Bo)},useDebugValue:mu,useDeferredValue:function(t){var e=Ft();return $e===null?e.memoizedState=t:vg(e,$e.memoizedState,t)},useTransition:function(){var t=Fc(Bo)[0],e=Ft().memoizedState;return[t,e]},useMutableSource:sg,useSyncExternalStore:og,useId:yg,unstable_isNewReconciler:!1};function Gt(t,e){if(t&&t.defaultProps){e=Te({},e),t=t.defaultProps;for(var n in t)e[n]===void 0&&(e[n]=t[n]);return e}return e}function wd(t,e,n,r){e=t.memoizedState,n=n(r,e),n=n==null?e:Te({},e,n),t.memoizedState=n,t.lanes===0&&(t.updateQueue.baseState=n)}var Yi={isMounted:function(t){return(t=t._reactInternals)?Br(t)===t:!1},enqueueSetState:function(t,e,n){t=t._reactInternals;var r=dt(),s=Jn(t),o=Sn(r,s);o.payload=e,n!=null&&(o.callback=n),e=Qn(t,o,s),e!==null&&(Yt(e,t,s,r),ui(e,t,s))},enqueueReplaceState:function(t,e,n){t=t._reactInternals;var r=dt(),s=Jn(t),o=Sn(r,s);o.tag=1,o.payload=e,n!=null&&(o.callback=n),e=Qn(t,o,s),e!==null&&(Yt(e,t,s,r),ui(e,t,s))},enqueueForceUpdate:function(t,e){t=t._reactInternals;var n=dt(),r=Jn(t),s=Sn(n,r);s.tag=2,e!=null&&(s.callback=e),e=Qn(t,s,r),e!==null&&(Yt(e,t,r,n),ui(e,t,r))}};function Pm(t,e,n,r,s,o,a){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(r,o,a):e.prototype&&e.prototype.isPureReactComponent?!Oo(n,r)||!Oo(s,o):!0}function Sg(t,e,n){var r=!1,s=tr,o=e.contextType;return typeof o=="object"&&o!==null?o=jt(o):(s=wt(e)?Dr:at.current,r=e.contextTypes,o=(r=r!=null)?Ts(t,s):tr),e=new e(n,o),t.memoizedState=e.state!==null&&e.state!==void 0?e.state:null,e.updater=Yi,t.stateNode=e,e._reactInternals=t,r&&(t=t.stateNode,t.__reactInternalMemoizedUnmaskedChildContext=s,t.__reactInternalMemoizedMaskedChildContext=o),e}function Om(t,e,n,r){t=e.state,typeof e.componentWillReceiveProps=="function"&&e.componentWillReceiveProps(n,r),typeof e.UNSAFE_componentWillReceiveProps=="function"&&e.UNSAFE_componentWillReceiveProps(n,r),e.state!==t&&Yi.enqueueReplaceState(e,e.state,null)}function kd(t,e,n,r){var s=t.stateNode;s.props=n,s.state=t.memoizedState,s.refs={},au(t);var o=e.contextType;typeof o=="object"&&o!==null?s.context=jt(o):(o=wt(e)?Dr:at.current,s.context=Ts(t,o)),s.state=t.memoizedState,o=e.getDerivedStateFromProps,typeof o=="function"&&(wd(t,e,o,n),s.state=t.memoizedState),typeof e.getDerivedStateFromProps=="function"||typeof s.getSnapshotBeforeUpdate=="function"||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(e=s.state,typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount(),e!==s.state&&Yi.enqueueReplaceState(s,s.state,null),Ri(t,n,s,r),s.state=t.memoizedState),typeof s.componentDidMount=="function"&&(t.flags|=4194308)}function Ps(t,e){try{var n="",r=e;do n+=yy(r),r=r.return;while(r);var s=n}catch(o){s=`
Error generating stack: `+o.message+`
`+o.stack}return{value:t,source:e,stack:s,digest:null}}function Uc(t,e,n){return{value:t,source:null,stack:n??null,digest:e??null}}function Sd(t,e){try{console.error(e.value)}catch(n){setTimeout(function(){throw n})}}var Hx=typeof WeakMap=="function"?WeakMap:Map;function Eg(t,e,n){n=Sn(-1,n),n.tag=3,n.payload={element:null};var r=e.value;return n.callback=function(){zi||(zi=!0,Rd=r),Sd(t,e)},n}function Ng(t,e,n){n=Sn(-1,n),n.tag=3;var r=t.type.getDerivedStateFromError;if(typeof r=="function"){var s=e.value;n.payload=function(){return r(s)},n.callback=function(){Sd(t,e)}}var o=t.stateNode;return o!==null&&typeof o.componentDidCatch=="function"&&(n.callback=function(){Sd(t,e),typeof r!="function"&&(Xn===null?Xn=new Set([this]):Xn.add(this));var a=e.stack;this.componentDidCatch(e.value,{componentStack:a!==null?a:""})}),n}function Dm(t,e,n){var r=t.pingCache;if(r===null){r=t.pingCache=new Hx;var s=new Set;r.set(e,s)}else s=r.get(e),s===void 0&&(s=new Set,r.set(e,s));s.has(n)||(s.add(n),t=sw.bind(null,t,e,n),e.then(t,t))}function $m(t){do{var e;if((e=t.tag===13)&&(e=t.memoizedState,e=e!==null?e.dehydrated!==null:!0),e)return t;t=t.return}while(t!==null);return null}function zm(t,e,n,r,s){return(t.mode&1)===0?(t===e?t.flags|=65536:(t.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(e=Sn(-1,1),e.tag=2,Qn(n,e,1))),n.lanes|=1),t):(t.flags|=65536,t.lanes=s,t)}var Gx=An.ReactCurrentOwner,yt=!1;function ct(t,e,n,r){e.child=t===null?eg(e,null,n,r):_s(e,t.child,n,r)}function jm(t,e,n,r,s){n=n.render;var o=e.ref;return Cs(e,s),r=uu(t,e,n,r,o,s),n=pu(),t!==null&&!yt?(e.updateQueue=t.updateQueue,e.flags&=-2053,t.lanes&=~s,Cn(t,e,s)):(Me&&n&&Zd(e),e.flags|=1,ct(t,e,r,s),e.child)}function Fm(t,e,n,r,s){if(t===null){var o=n.type;return typeof o=="function"&&!ku(o)&&o.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(e.tag=15,e.type=o,Mg(t,e,o,r,s)):(t=bi(n.type,null,r,e,e.mode,s),t.ref=e.ref,t.return=e,e.child=t)}if(o=t.child,(t.lanes&s)===0){var a=o.memoizedProps;if(n=n.compare,n=n!==null?n:Oo,n(a,r)&&t.ref===e.ref)return Cn(t,e,s)}return e.flags|=1,t=Zn(o,r),t.ref=e.ref,t.return=e,e.child=t}function Mg(t,e,n,r,s){if(t!==null){var o=t.memoizedProps;if(Oo(o,r)&&t.ref===e.ref)if(yt=!1,e.pendingProps=r=o,(t.lanes&s)!==0)(t.flags&131072)!==0&&(yt=!0);else return e.lanes=t.lanes,Cn(t,e,s)}return Ed(t,e,n,r,s)}function Cg(t,e,n){var r=e.pendingProps,s=r.children,o=t!==null?t.memoizedState:null;if(r.mode==="hidden")if((e.mode&1)===0)e.memoizedState={baseLanes:0,cachePool:null,transitions:null},we(ks,Et),Et|=n;else{if((n&1073741824)===0)return t=o!==null?o.baseLanes|n:n,e.lanes=e.childLanes=1073741824,e.memoizedState={baseLanes:t,cachePool:null,transitions:null},e.updateQueue=null,we(ks,Et),Et|=t,null;e.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=o!==null?o.baseLanes:n,we(ks,Et),Et|=r}else o!==null?(r=o.baseLanes|n,e.memoizedState=null):r=n,we(ks,Et),Et|=r;return ct(t,e,s,n),e.child}function Ag(t,e){var n=e.ref;(t===null&&n!==null||t!==null&&t.ref!==n)&&(e.flags|=512,e.flags|=2097152)}function Ed(t,e,n,r,s){var o=wt(n)?Dr:at.current;return o=Ts(e,o),Cs(e,s),n=uu(t,e,n,r,o,s),r=pu(),t!==null&&!yt?(e.updateQueue=t.updateQueue,e.flags&=-2053,t.lanes&=~s,Cn(t,e,s)):(Me&&r&&Zd(e),e.flags|=1,ct(t,e,n,s),e.child)}function Um(t,e,n,r,s){if(wt(n)){var o=!0;Ai(e)}else o=!1;if(Cs(e,s),e.stateNode===null)mi(t,e),Sg(e,n,r),kd(e,n,r,s),r=!0;else if(t===null){var a=e.stateNode,i=e.memoizedProps;a.props=i;var l=a.context,c=n.contextType;typeof c=="object"&&c!==null?c=jt(c):(c=wt(n)?Dr:at.current,c=Ts(e,c));var u=n.getDerivedStateFromProps,f=typeof u=="function"||typeof a.getSnapshotBeforeUpdate=="function";f||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(i!==r||l!==c)&&Om(e,a,r,c),Un=!1;var h=e.memoizedState;a.state=h,Ri(e,r,a,s),l=e.memoizedState,i!==r||h!==l||xt.current||Un?(typeof u=="function"&&(wd(e,n,u,r),l=e.memoizedState),(i=Un||Pm(e,n,i,r,h,l,c))?(f||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount=="function"&&(e.flags|=4194308)):(typeof a.componentDidMount=="function"&&(e.flags|=4194308),e.memoizedProps=r,e.memoizedState=l),a.props=r,a.state=l,a.context=c,r=i):(typeof a.componentDidMount=="function"&&(e.flags|=4194308),r=!1)}else{a=e.stateNode,ng(t,e),i=e.memoizedProps,c=e.type===e.elementType?i:Gt(e.type,i),a.props=c,f=e.pendingProps,h=a.context,l=n.contextType,typeof l=="object"&&l!==null?l=jt(l):(l=wt(n)?Dr:at.current,l=Ts(e,l));var g=n.getDerivedStateFromProps;(u=typeof g=="function"||typeof a.getSnapshotBeforeUpdate=="function")||typeof a.UNSAFE_componentWillReceiveProps!="function"&&typeof a.componentWillReceiveProps!="function"||(i!==f||h!==l)&&Om(e,a,r,l),Un=!1,h=e.memoizedState,a.state=h,Ri(e,r,a,s);var v=e.memoizedState;i!==f||h!==v||xt.current||Un?(typeof g=="function"&&(wd(e,n,g,r),v=e.memoizedState),(c=Un||Pm(e,n,c,r,h,v,l)||!1)?(u||typeof a.UNSAFE_componentWillUpdate!="function"&&typeof a.componentWillUpdate!="function"||(typeof a.componentWillUpdate=="function"&&a.componentWillUpdate(r,v,l),typeof a.UNSAFE_componentWillUpdate=="function"&&a.UNSAFE_componentWillUpdate(r,v,l)),typeof a.componentDidUpdate=="function"&&(e.flags|=4),typeof a.getSnapshotBeforeUpdate=="function"&&(e.flags|=1024)):(typeof a.componentDidUpdate!="function"||i===t.memoizedProps&&h===t.memoizedState||(e.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||i===t.memoizedProps&&h===t.memoizedState||(e.flags|=1024),e.memoizedProps=r,e.memoizedState=v),a.props=r,a.state=v,a.context=l,r=c):(typeof a.componentDidUpdate!="function"||i===t.memoizedProps&&h===t.memoizedState||(e.flags|=4),typeof a.getSnapshotBeforeUpdate!="function"||i===t.memoizedProps&&h===t.memoizedState||(e.flags|=1024),r=!1)}return Nd(t,e,n,r,o,s)}function Nd(t,e,n,r,s,o){Ag(t,e);var a=(e.flags&128)!==0;if(!r&&!a)return s&&Mm(e,n,!1),Cn(t,e,o);r=e.stateNode,Gx.current=e;var i=a&&typeof n.getDerivedStateFromError!="function"?null:r.render();return e.flags|=1,t!==null&&a?(e.child=_s(e,t.child,null,o),e.child=_s(e,null,i,o)):ct(t,e,i,o),e.memoizedState=r.state,s&&Mm(e,n,!0),e.child}function Ig(t){var e=t.stateNode;e.pendingContext?Nm(t,e.pendingContext,e.pendingContext!==e.context):e.context&&Nm(t,e.context,!1),iu(t,e.containerInfo)}function Bm(t,e,n,r,s){return Ls(),tu(s),e.flags|=256,ct(t,e,n,r),e.child}var Md={dehydrated:null,treeContext:null,retryLane:0};function Cd(t){return{baseLanes:t,cachePool:null,transitions:null}}function Tg(t,e,n){var r=e.pendingProps,s=Ae.current,o=!1,a=(e.flags&128)!==0,i;if((i=a)||(i=t!==null&&t.memoizedState===null?!1:(s&2)!==0),i?(o=!0,e.flags&=-129):(t===null||t.memoizedState!==null)&&(s|=1),we(Ae,s&1),t===null)return yd(e),t=e.memoizedState,t!==null&&(t=t.dehydrated,t!==null)?((e.mode&1)===0?e.lanes=1:t.data==="$!"?e.lanes=8:e.lanes=1073741824,null):(a=r.children,t=r.fallback,o?(r=e.mode,o=e.child,a={mode:"hidden",children:a},(r&1)===0&&o!==null?(o.childLanes=0,o.pendingProps=a):o=Ji(a,r,0,null),t=Or(t,r,n,null),o.return=e,t.return=e,o.sibling=t,e.child=o,e.child.memoizedState=Cd(n),e.memoizedState=Md,t):hu(e,a));if(s=t.memoizedState,s!==null&&(i=s.dehydrated,i!==null))return Wx(t,e,a,r,i,s,n);if(o){o=r.fallback,a=e.mode,s=t.child,i=s.sibling;var l={mode:"hidden",children:r.children};return(a&1)===0&&e.child!==s?(r=e.child,r.childLanes=0,r.pendingProps=l,e.deletions=null):(r=Zn(s,l),r.subtreeFlags=s.subtreeFlags&14680064),i!==null?o=Zn(i,o):(o=Or(o,a,n,null),o.flags|=2),o.return=e,r.return=e,r.sibling=o,e.child=r,r=o,o=e.child,a=t.child.memoizedState,a=a===null?Cd(n):{baseLanes:a.baseLanes|n,cachePool:null,transitions:a.transitions},o.memoizedState=a,o.childLanes=t.childLanes&~n,e.memoizedState=Md,r}return o=t.child,t=o.sibling,r=Zn(o,{mode:"visible",children:r.children}),(e.mode&1)===0&&(r.lanes=n),r.return=e,r.sibling=null,t!==null&&(n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)),e.child=r,e.memoizedState=null,r}function hu(t,e){return e=Ji({mode:"visible",children:e},t.mode,0,null),e.return=t,t.child=e}function oi(t,e,n,r){return r!==null&&tu(r),_s(e,t.child,null,n),t=hu(e,e.pendingProps.children),t.flags|=2,e.memoizedState=null,t}function Wx(t,e,n,r,s,o,a){if(n)return e.flags&256?(e.flags&=-257,r=Uc(Error($(422))),oi(t,e,a,r)):e.memoizedState!==null?(e.child=t.child,e.flags|=128,null):(o=r.fallback,s=e.mode,r=Ji({mode:"visible",children:r.children},s,0,null),o=Or(o,s,a,null),o.flags|=2,r.return=e,o.return=e,r.sibling=o,e.child=r,(e.mode&1)!==0&&_s(e,t.child,null,a),e.child.memoizedState=Cd(a),e.memoizedState=Md,o);if((e.mode&1)===0)return oi(t,e,a,null);if(s.data==="$!"){if(r=s.nextSibling&&s.nextSibling.dataset,r)var i=r.dgst;return r=i,o=Error($(419)),r=Uc(o,r,void 0),oi(t,e,a,r)}if(i=(a&t.childLanes)!==0,yt||i){if(r=Be,r!==null){switch(a&-a){case 4:s=2;break;case 16:s=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:s=32;break;case 536870912:s=268435456;break;default:s=0}s=(s&(r.suspendedLanes|a))!==0?0:s,s!==0&&s!==o.retryLane&&(o.retryLane=s,Mn(t,s),Yt(r,t,s,-1))}return wu(),r=Uc(Error($(421))),oi(t,e,a,r)}return s.data==="$?"?(e.flags|=128,e.child=t.child,e=ow.bind(null,t),s._reactRetry=e,null):(t=o.treeContext,Nt=Yn(s.nextSibling),Mt=e,Me=!0,qt=null,t!==null&&(Ot[Dt++]=wn,Ot[Dt++]=kn,Ot[Dt++]=$r,wn=t.id,kn=t.overflow,$r=e),e=hu(e,r.children),e.flags|=4096,e)}function Vm(t,e,n){t.lanes|=e;var r=t.alternate;r!==null&&(r.lanes|=e),xd(t.return,e,n)}function Bc(t,e,n,r,s){var o=t.memoizedState;o===null?t.memoizedState={isBackwards:e,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:s}:(o.isBackwards=e,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=s)}function Lg(t,e,n){var r=e.pendingProps,s=r.revealOrder,o=r.tail;if(ct(t,e,r.children,n),r=Ae.current,(r&2)!==0)r=r&1|2,e.flags|=128;else{if(t!==null&&(t.flags&128)!==0)e:for(t=e.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Vm(t,n,e);else if(t.tag===19)Vm(t,n,e);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break e;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;t=t.return}t.sibling.return=t.return,t=t.sibling}r&=1}if(we(Ae,r),(e.mode&1)===0)e.memoizedState=null;else switch(s){case"forwards":for(n=e.child,s=null;n!==null;)t=n.alternate,t!==null&&Pi(t)===null&&(s=n),n=n.sibling;n=s,n===null?(s=e.child,e.child=null):(s=n.sibling,n.sibling=null),Bc(e,!1,s,n,o);break;case"backwards":for(n=null,s=e.child,e.child=null;s!==null;){if(t=s.alternate,t!==null&&Pi(t)===null){e.child=s;break}t=s.sibling,s.sibling=n,n=s,s=t}Bc(e,!0,n,null,o);break;case"together":Bc(e,!1,null,null,void 0);break;default:e.memoizedState=null}return e.child}function mi(t,e){(e.mode&1)===0&&t!==null&&(t.alternate=null,e.alternate=null,e.flags|=2)}function Cn(t,e,n){if(t!==null&&(e.dependencies=t.dependencies),jr|=e.lanes,(n&e.childLanes)===0)return null;if(t!==null&&e.child!==t.child)throw Error($(153));if(e.child!==null){for(t=e.child,n=Zn(t,t.pendingProps),e.child=n,n.return=e;t.sibling!==null;)t=t.sibling,n=n.sibling=Zn(t,t.pendingProps),n.return=e;n.sibling=null}return e.child}function qx(t,e,n){switch(e.tag){case 3:Ig(e),Ls();break;case 5:rg(e);break;case 1:wt(e.type)&&Ai(e);break;case 4:iu(e,e.stateNode.containerInfo);break;case 10:var r=e.type._context,s=e.memoizedProps.value;we(Li,r._currentValue),r._currentValue=s;break;case 13:if(r=e.memoizedState,r!==null)return r.dehydrated!==null?(we(Ae,Ae.current&1),e.flags|=128,null):(n&e.child.childLanes)!==0?Tg(t,e,n):(we(Ae,Ae.current&1),t=Cn(t,e,n),t!==null?t.sibling:null);we(Ae,Ae.current&1);break;case 19:if(r=(n&e.childLanes)!==0,(t.flags&128)!==0){if(r)return Lg(t,e,n);e.flags|=128}if(s=e.memoizedState,s!==null&&(s.rendering=null,s.tail=null,s.lastEffect=null),we(Ae,Ae.current),r)break;return null;case 22:case 23:return e.lanes=0,Cg(t,e,n)}return Cn(t,e,n)}var _g,Ad,Rg,Pg;_g=function(t,e){for(var n=e.child;n!==null;){if(n.tag===5||n.tag===6)t.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return;n=n.return}n.sibling.return=n.return,n=n.sibling}};Ad=function(){};Rg=function(t,e,n,r){var s=t.memoizedProps;if(s!==r){t=e.stateNode,Rr(un.current);var o=null;switch(n){case"input":s=Qc(t,s),r=Qc(t,r),o=[];break;case"select":s=Te({},s,{value:void 0}),r=Te({},r,{value:void 0}),o=[];break;case"textarea":s=Zc(t,s),r=Zc(t,r),o=[];break;default:typeof s.onClick!="function"&&typeof r.onClick=="function"&&(t.onclick=Mi)}td(n,r);var a;n=null;for(c in s)if(!r.hasOwnProperty(c)&&s.hasOwnProperty(c)&&s[c]!=null)if(c==="style"){var i=s[c];for(a in i)i.hasOwnProperty(a)&&(n||(n={}),n[a]="")}else c!=="dangerouslySetInnerHTML"&&c!=="children"&&c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&c!=="autoFocus"&&(Ao.hasOwnProperty(c)?o||(o=[]):(o=o||[]).push(c,null));for(c in r){var l=r[c];if(i=s?.[c],r.hasOwnProperty(c)&&l!==i&&(l!=null||i!=null))if(c==="style")if(i){for(a in i)!i.hasOwnProperty(a)||l&&l.hasOwnProperty(a)||(n||(n={}),n[a]="");for(a in l)l.hasOwnProperty(a)&&i[a]!==l[a]&&(n||(n={}),n[a]=l[a])}else n||(o||(o=[]),o.push(c,n)),n=l;else c==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,i=i?i.__html:void 0,l!=null&&i!==l&&(o=o||[]).push(c,l)):c==="children"?typeof l!="string"&&typeof l!="number"||(o=o||[]).push(c,""+l):c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&(Ao.hasOwnProperty(c)?(l!=null&&c==="onScroll"&&ke("scroll",t),o||i===l||(o=[])):(o=o||[]).push(c,l))}n&&(o=o||[]).push("style",n);var c=o;(e.updateQueue=c)&&(e.flags|=4)}};Pg=function(t,e,n,r){n!==r&&(e.flags|=4)};function po(t,e){if(!Me)switch(t.tailMode){case"hidden":e=t.tail;for(var n=null;e!==null;)e.alternate!==null&&(n=e),e=e.sibling;n===null?t.tail=null:n.sibling=null;break;case"collapsed":n=t.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?e||t.tail===null?t.tail=null:t.tail.sibling=null:r.sibling=null}}function st(t){var e=t.alternate!==null&&t.alternate.child===t.child,n=0,r=0;if(e)for(var s=t.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags&14680064,r|=s.flags&14680064,s.return=t,s=s.sibling;else for(s=t.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags,r|=s.flags,s.return=t,s=s.sibling;return t.subtreeFlags|=r,t.childLanes=n,e}function Kx(t,e,n){var r=e.pendingProps;switch(eu(e),e.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return st(e),null;case 1:return wt(e.type)&&Ci(),st(e),null;case 3:return r=e.stateNode,Rs(),Se(xt),Se(at),cu(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(t===null||t.child===null)&&(ri(e)?e.flags|=4:t===null||t.memoizedState.isDehydrated&&(e.flags&256)===0||(e.flags|=1024,qt!==null&&(Dd(qt),qt=null))),Ad(t,e),st(e),null;case 5:lu(e);var s=Rr(Fo.current);if(n=e.type,t!==null&&e.stateNode!=null)Rg(t,e,n,r,s),t.ref!==e.ref&&(e.flags|=512,e.flags|=2097152);else{if(!r){if(e.stateNode===null)throw Error($(166));return st(e),null}if(t=Rr(un.current),ri(e)){r=e.stateNode,n=e.type;var o=e.memoizedProps;switch(r[cn]=e,r[zo]=o,t=(e.mode&1)!==0,n){case"dialog":ke("cancel",r),ke("close",r);break;case"iframe":case"object":case"embed":ke("load",r);break;case"video":case"audio":for(s=0;s<vo.length;s++)ke(vo[s],r);break;case"source":ke("error",r);break;case"img":case"image":case"link":ke("error",r),ke("load",r);break;case"details":ke("toggle",r);break;case"input":Xf(r,o),ke("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!o.multiple},ke("invalid",r);break;case"textarea":Zf(r,o),ke("invalid",r)}td(n,o),s=null;for(var a in o)if(o.hasOwnProperty(a)){var i=o[a];a==="children"?typeof i=="string"?r.textContent!==i&&(o.suppressHydrationWarning!==!0&&ni(r.textContent,i,t),s=["children",i]):typeof i=="number"&&r.textContent!==""+i&&(o.suppressHydrationWarning!==!0&&ni(r.textContent,i,t),s=["children",""+i]):Ao.hasOwnProperty(a)&&i!=null&&a==="onScroll"&&ke("scroll",r)}switch(n){case"input":Ha(r),Jf(r,o,!0);break;case"textarea":Ha(r),em(r);break;case"select":case"option":break;default:typeof o.onClick=="function"&&(r.onclick=Mi)}r=s,e.updateQueue=r,r!==null&&(e.flags|=4)}else{a=s.nodeType===9?s:s.ownerDocument,t==="http://www.w3.org/1999/xhtml"&&(t=lh(n)),t==="http://www.w3.org/1999/xhtml"?n==="script"?(t=a.createElement("div"),t.innerHTML="<script><\/script>",t=t.removeChild(t.firstChild)):typeof r.is=="string"?t=a.createElement(n,{is:r.is}):(t=a.createElement(n),n==="select"&&(a=t,r.multiple?a.multiple=!0:r.size&&(a.size=r.size))):t=a.createElementNS(t,n),t[cn]=e,t[zo]=r,_g(t,e,!1,!1),e.stateNode=t;e:{switch(a=nd(n,r),n){case"dialog":ke("cancel",t),ke("close",t),s=r;break;case"iframe":case"object":case"embed":ke("load",t),s=r;break;case"video":case"audio":for(s=0;s<vo.length;s++)ke(vo[s],t);s=r;break;case"source":ke("error",t),s=r;break;case"img":case"image":case"link":ke("error",t),ke("load",t),s=r;break;case"details":ke("toggle",t),s=r;break;case"input":Xf(t,r),s=Qc(t,r),ke("invalid",t);break;case"option":s=r;break;case"select":t._wrapperState={wasMultiple:!!r.multiple},s=Te({},r,{value:void 0}),ke("invalid",t);break;case"textarea":Zf(t,r),s=Zc(t,r),ke("invalid",t);break;default:s=r}td(n,s),i=s;for(o in i)if(i.hasOwnProperty(o)){var l=i[o];o==="style"?uh(t,l):o==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&ch(t,l)):o==="children"?typeof l=="string"?(n!=="textarea"||l!=="")&&Io(t,l):typeof l=="number"&&Io(t,""+l):o!=="suppressContentEditableWarning"&&o!=="suppressHydrationWarning"&&o!=="autoFocus"&&(Ao.hasOwnProperty(o)?l!=null&&o==="onScroll"&&ke("scroll",t):l!=null&&jd(t,o,l,a))}switch(n){case"input":Ha(t),Jf(t,r,!1);break;case"textarea":Ha(t),em(t);break;case"option":r.value!=null&&t.setAttribute("value",""+er(r.value));break;case"select":t.multiple=!!r.multiple,o=r.value,o!=null?Ss(t,!!r.multiple,o,!1):r.defaultValue!=null&&Ss(t,!!r.multiple,r.defaultValue,!0);break;default:typeof s.onClick=="function"&&(t.onclick=Mi)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(e.flags|=4)}e.ref!==null&&(e.flags|=512,e.flags|=2097152)}return st(e),null;case 6:if(t&&e.stateNode!=null)Pg(t,e,t.memoizedProps,r);else{if(typeof r!="string"&&e.stateNode===null)throw Error($(166));if(n=Rr(Fo.current),Rr(un.current),ri(e)){if(r=e.stateNode,n=e.memoizedProps,r[cn]=e,(o=r.nodeValue!==n)&&(t=Mt,t!==null))switch(t.tag){case 3:ni(r.nodeValue,n,(t.mode&1)!==0);break;case 5:t.memoizedProps.suppressHydrationWarning!==!0&&ni(r.nodeValue,n,(t.mode&1)!==0)}o&&(e.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[cn]=e,e.stateNode=r}return st(e),null;case 13:if(Se(Ae),r=e.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(Me&&Nt!==null&&(e.mode&1)!==0&&(e.flags&128)===0)Jh(),Ls(),e.flags|=98560,o=!1;else if(o=ri(e),r!==null&&r.dehydrated!==null){if(t===null){if(!o)throw Error($(318));if(o=e.memoizedState,o=o!==null?o.dehydrated:null,!o)throw Error($(317));o[cn]=e}else Ls(),(e.flags&128)===0&&(e.memoizedState=null),e.flags|=4;st(e),o=!1}else qt!==null&&(Dd(qt),qt=null),o=!0;if(!o)return e.flags&65536?e:null}return(e.flags&128)!==0?(e.lanes=n,e):(r=r!==null,r!==(t!==null&&t.memoizedState!==null)&&r&&(e.child.flags|=8192,(e.mode&1)!==0&&(t===null||(Ae.current&1)!==0?ze===0&&(ze=3):wu())),e.updateQueue!==null&&(e.flags|=4),st(e),null);case 4:return Rs(),Ad(t,e),t===null&&Do(e.stateNode.containerInfo),st(e),null;case 10:return su(e.type._context),st(e),null;case 17:return wt(e.type)&&Ci(),st(e),null;case 19:if(Se(Ae),o=e.memoizedState,o===null)return st(e),null;if(r=(e.flags&128)!==0,a=o.rendering,a===null)if(r)po(o,!1);else{if(ze!==0||t!==null&&(t.flags&128)!==0)for(t=e.child;t!==null;){if(a=Pi(t),a!==null){for(e.flags|=128,po(o,!1),r=a.updateQueue,r!==null&&(e.updateQueue=r,e.flags|=4),e.subtreeFlags=0,r=n,n=e.child;n!==null;)o=n,t=r,o.flags&=14680066,a=o.alternate,a===null?(o.childLanes=0,o.lanes=t,o.child=null,o.subtreeFlags=0,o.memoizedProps=null,o.memoizedState=null,o.updateQueue=null,o.dependencies=null,o.stateNode=null):(o.childLanes=a.childLanes,o.lanes=a.lanes,o.child=a.child,o.subtreeFlags=0,o.deletions=null,o.memoizedProps=a.memoizedProps,o.memoizedState=a.memoizedState,o.updateQueue=a.updateQueue,o.type=a.type,t=a.dependencies,o.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),n=n.sibling;return we(Ae,Ae.current&1|2),e.child}t=t.sibling}o.tail!==null&&Pe()>Os&&(e.flags|=128,r=!0,po(o,!1),e.lanes=4194304)}else{if(!r)if(t=Pi(a),t!==null){if(e.flags|=128,r=!0,n=t.updateQueue,n!==null&&(e.updateQueue=n,e.flags|=4),po(o,!0),o.tail===null&&o.tailMode==="hidden"&&!a.alternate&&!Me)return st(e),null}else 2*Pe()-o.renderingStartTime>Os&&n!==1073741824&&(e.flags|=128,r=!0,po(o,!1),e.lanes=4194304);o.isBackwards?(a.sibling=e.child,e.child=a):(n=o.last,n!==null?n.sibling=a:e.child=a,o.last=a)}return o.tail!==null?(e=o.tail,o.rendering=e,o.tail=e.sibling,o.renderingStartTime=Pe(),e.sibling=null,n=Ae.current,we(Ae,r?n&1|2:n&1),e):(st(e),null);case 22:case 23:return xu(),r=e.memoizedState!==null,t!==null&&t.memoizedState!==null!==r&&(e.flags|=8192),r&&(e.mode&1)!==0?(Et&1073741824)!==0&&(st(e),e.subtreeFlags&6&&(e.flags|=8192)):st(e),null;case 24:return null;case 25:return null}throw Error($(156,e.tag))}function Yx(t,e){switch(eu(e),e.tag){case 1:return wt(e.type)&&Ci(),t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 3:return Rs(),Se(xt),Se(at),cu(),t=e.flags,(t&65536)!==0&&(t&128)===0?(e.flags=t&-65537|128,e):null;case 5:return lu(e),null;case 13:if(Se(Ae),t=e.memoizedState,t!==null&&t.dehydrated!==null){if(e.alternate===null)throw Error($(340));Ls()}return t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 19:return Se(Ae),null;case 4:return Rs(),null;case 10:return su(e.type._context),null;case 22:case 23:return xu(),null;case 24:return null;default:return null}}var ai=!1,ot=!1,Qx=typeof WeakSet=="function"?WeakSet:Set,J=null;function ws(t,e){var n=t.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){_e(t,e,r)}else n.current=null}function Id(t,e,n){try{n()}catch(r){_e(t,e,r)}}var Hm=!1;function Xx(t,e){if(pd=Si,t=jh(),Jd(t)){if("selectionStart"in t)var n={start:t.selectionStart,end:t.selectionEnd};else e:{n=(n=t.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var s=r.anchorOffset,o=r.focusNode;r=r.focusOffset;try{n.nodeType,o.nodeType}catch{n=null;break e}var a=0,i=-1,l=-1,c=0,u=0,f=t,h=null;t:for(;;){for(var g;f!==n||s!==0&&f.nodeType!==3||(i=a+s),f!==o||r!==0&&f.nodeType!==3||(l=a+r),f.nodeType===3&&(a+=f.nodeValue.length),(g=f.firstChild)!==null;)h=f,f=g;for(;;){if(f===t)break t;if(h===n&&++c===s&&(i=a),h===o&&++u===r&&(l=a),(g=f.nextSibling)!==null)break;f=h,h=f.parentNode}f=g}n=i===-1||l===-1?null:{start:i,end:l}}else n=null}n=n||{start:0,end:0}}else n=null;for(fd={focusedElem:t,selectionRange:n},Si=!1,J=e;J!==null;)if(e=J,t=e.child,(e.subtreeFlags&1028)!==0&&t!==null)t.return=e,J=t;else for(;J!==null;){e=J;try{var v=e.alternate;if((e.flags&1024)!==0)switch(e.tag){case 0:case 11:case 15:break;case 1:if(v!==null){var x=v.memoizedProps,M=v.memoizedState,m=e.stateNode,p=m.getSnapshotBeforeUpdate(e.elementType===e.type?x:Gt(e.type,x),M);m.__reactInternalSnapshotBeforeUpdate=p}break;case 3:var b=e.stateNode.containerInfo;b.nodeType===1?b.textContent="":b.nodeType===9&&b.documentElement&&b.removeChild(b.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error($(163))}}catch(w){_e(e,e.return,w)}if(t=e.sibling,t!==null){t.return=e.return,J=t;break}J=e.return}return v=Hm,Hm=!1,v}function No(t,e,n){var r=e.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var s=r=r.next;do{if((s.tag&t)===t){var o=s.destroy;s.destroy=void 0,o!==void 0&&Id(e,n,o)}s=s.next}while(s!==r)}}function Qi(t,e){if(e=e.updateQueue,e=e!==null?e.lastEffect:null,e!==null){var n=e=e.next;do{if((n.tag&t)===t){var r=n.create;n.destroy=r()}n=n.next}while(n!==e)}}function Td(t){var e=t.ref;if(e!==null){var n=t.stateNode;switch(t.tag){case 5:t=n;break;default:t=n}typeof e=="function"?e(t):e.current=t}}function Og(t){var e=t.alternate;e!==null&&(t.alternate=null,Og(e)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(e=t.stateNode,e!==null&&(delete e[cn],delete e[zo],delete e[gd],delete e[Rx],delete e[Px])),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}function Dg(t){return t.tag===5||t.tag===3||t.tag===4}function Gm(t){e:for(;;){for(;t.sibling===null;){if(t.return===null||Dg(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.flags&2||t.child===null||t.tag===4)continue e;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function Ld(t,e,n){var r=t.tag;if(r===5||r===6)t=t.stateNode,e?n.nodeType===8?n.parentNode.insertBefore(t,e):n.insertBefore(t,e):(n.nodeType===8?(e=n.parentNode,e.insertBefore(t,n)):(e=n,e.appendChild(t)),n=n._reactRootContainer,n!=null||e.onclick!==null||(e.onclick=Mi));else if(r!==4&&(t=t.child,t!==null))for(Ld(t,e,n),t=t.sibling;t!==null;)Ld(t,e,n),t=t.sibling}function _d(t,e,n){var r=t.tag;if(r===5||r===6)t=t.stateNode,e?n.insertBefore(t,e):n.appendChild(t);else if(r!==4&&(t=t.child,t!==null))for(_d(t,e,n),t=t.sibling;t!==null;)_d(t,e,n),t=t.sibling}var Qe=null,Wt=!1;function jn(t,e,n){for(n=n.child;n!==null;)$g(t,e,n),n=n.sibling}function $g(t,e,n){if(dn&&typeof dn.onCommitFiberUnmount=="function")try{dn.onCommitFiberUnmount(Bi,n)}catch{}switch(n.tag){case 5:ot||ws(n,e);case 6:var r=Qe,s=Wt;Qe=null,jn(t,e,n),Qe=r,Wt=s,Qe!==null&&(Wt?(t=Qe,n=n.stateNode,t.nodeType===8?t.parentNode.removeChild(n):t.removeChild(n)):Qe.removeChild(n.stateNode));break;case 18:Qe!==null&&(Wt?(t=Qe,n=n.stateNode,t.nodeType===8?Oc(t.parentNode,n):t.nodeType===1&&Oc(t,n),Ro(t)):Oc(Qe,n.stateNode));break;case 4:r=Qe,s=Wt,Qe=n.stateNode.containerInfo,Wt=!0,jn(t,e,n),Qe=r,Wt=s;break;case 0:case 11:case 14:case 15:if(!ot&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){s=r=r.next;do{var o=s,a=o.destroy;o=o.tag,a!==void 0&&((o&2)!==0||(o&4)!==0)&&Id(n,e,a),s=s.next}while(s!==r)}jn(t,e,n);break;case 1:if(!ot&&(ws(n,e),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(i){_e(n,e,i)}jn(t,e,n);break;case 21:jn(t,e,n);break;case 22:n.mode&1?(ot=(r=ot)||n.memoizedState!==null,jn(t,e,n),ot=r):jn(t,e,n);break;default:jn(t,e,n)}}function Wm(t){var e=t.updateQueue;if(e!==null){t.updateQueue=null;var n=t.stateNode;n===null&&(n=t.stateNode=new Qx),e.forEach(function(r){var s=aw.bind(null,t,r);n.has(r)||(n.add(r),r.then(s,s))})}}function Ht(t,e){var n=e.deletions;if(n!==null)for(var r=0;r<n.length;r++){var s=n[r];try{var o=t,a=e,i=a;e:for(;i!==null;){switch(i.tag){case 5:Qe=i.stateNode,Wt=!1;break e;case 3:Qe=i.stateNode.containerInfo,Wt=!0;break e;case 4:Qe=i.stateNode.containerInfo,Wt=!0;break e}i=i.return}if(Qe===null)throw Error($(160));$g(o,a,s),Qe=null,Wt=!1;var l=s.alternate;l!==null&&(l.return=null),s.return=null}catch(c){_e(s,e,c)}}if(e.subtreeFlags&12854)for(e=e.child;e!==null;)zg(e,t),e=e.sibling}function zg(t,e){var n=t.alternate,r=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(Ht(e,t),an(t),r&4){try{No(3,t,t.return),Qi(3,t)}catch(x){_e(t,t.return,x)}try{No(5,t,t.return)}catch(x){_e(t,t.return,x)}}break;case 1:Ht(e,t),an(t),r&512&&n!==null&&ws(n,n.return);break;case 5:if(Ht(e,t),an(t),r&512&&n!==null&&ws(n,n.return),t.flags&32){var s=t.stateNode;try{Io(s,"")}catch(x){_e(t,t.return,x)}}if(r&4&&(s=t.stateNode,s!=null)){var o=t.memoizedProps,a=n!==null?n.memoizedProps:o,i=t.type,l=t.updateQueue;if(t.updateQueue=null,l!==null)try{i==="input"&&o.type==="radio"&&o.name!=null&&ah(s,o),nd(i,a);var c=nd(i,o);for(a=0;a<l.length;a+=2){var u=l[a],f=l[a+1];u==="style"?uh(s,f):u==="dangerouslySetInnerHTML"?ch(s,f):u==="children"?Io(s,f):jd(s,u,f,c)}switch(i){case"input":Xc(s,o);break;case"textarea":ih(s,o);break;case"select":var h=s._wrapperState.wasMultiple;s._wrapperState.wasMultiple=!!o.multiple;var g=o.value;g!=null?Ss(s,!!o.multiple,g,!1):h!==!!o.multiple&&(o.defaultValue!=null?Ss(s,!!o.multiple,o.defaultValue,!0):Ss(s,!!o.multiple,o.multiple?[]:"",!1))}s[zo]=o}catch(x){_e(t,t.return,x)}}break;case 6:if(Ht(e,t),an(t),r&4){if(t.stateNode===null)throw Error($(162));s=t.stateNode,o=t.memoizedProps;try{s.nodeValue=o}catch(x){_e(t,t.return,x)}}break;case 3:if(Ht(e,t),an(t),r&4&&n!==null&&n.memoizedState.isDehydrated)try{Ro(e.containerInfo)}catch(x){_e(t,t.return,x)}break;case 4:Ht(e,t),an(t);break;case 13:Ht(e,t),an(t),s=t.child,s.flags&8192&&(o=s.memoizedState!==null,s.stateNode.isHidden=o,!o||s.alternate!==null&&s.alternate.memoizedState!==null||(vu=Pe())),r&4&&Wm(t);break;case 22:if(u=n!==null&&n.memoizedState!==null,t.mode&1?(ot=(c=ot)||u,Ht(e,t),ot=c):Ht(e,t),an(t),r&8192){if(c=t.memoizedState!==null,(t.stateNode.isHidden=c)&&!u&&(t.mode&1)!==0)for(J=t,u=t.child;u!==null;){for(f=J=u;J!==null;){switch(h=J,g=h.child,h.tag){case 0:case 11:case 14:case 15:No(4,h,h.return);break;case 1:ws(h,h.return);var v=h.stateNode;if(typeof v.componentWillUnmount=="function"){r=h,n=h.return;try{e=r,v.props=e.memoizedProps,v.state=e.memoizedState,v.componentWillUnmount()}catch(x){_e(r,n,x)}}break;case 5:ws(h,h.return);break;case 22:if(h.memoizedState!==null){Km(f);continue}}g!==null?(g.return=h,J=g):Km(f)}u=u.sibling}e:for(u=null,f=t;;){if(f.tag===5){if(u===null){u=f;try{s=f.stateNode,c?(o=s.style,typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none"):(i=f.stateNode,l=f.memoizedProps.style,a=l!=null&&l.hasOwnProperty("display")?l.display:null,i.style.display=dh("display",a))}catch(x){_e(t,t.return,x)}}}else if(f.tag===6){if(u===null)try{f.stateNode.nodeValue=c?"":f.memoizedProps}catch(x){_e(t,t.return,x)}}else if((f.tag!==22&&f.tag!==23||f.memoizedState===null||f===t)&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===t)break e;for(;f.sibling===null;){if(f.return===null||f.return===t)break e;u===f&&(u=null),f=f.return}u===f&&(u=null),f.sibling.return=f.return,f=f.sibling}}break;case 19:Ht(e,t),an(t),r&4&&Wm(t);break;case 21:break;default:Ht(e,t),an(t)}}function an(t){var e=t.flags;if(e&2){try{e:{for(var n=t.return;n!==null;){if(Dg(n)){var r=n;break e}n=n.return}throw Error($(160))}switch(r.tag){case 5:var s=r.stateNode;r.flags&32&&(Io(s,""),r.flags&=-33);var o=Gm(t);_d(t,o,s);break;case 3:case 4:var a=r.stateNode.containerInfo,i=Gm(t);Ld(t,i,a);break;default:throw Error($(161))}}catch(l){_e(t,t.return,l)}t.flags&=-3}e&4096&&(t.flags&=-4097)}function Jx(t,e,n){J=t,jg(t,e,n)}function jg(t,e,n){for(var r=(t.mode&1)!==0;J!==null;){var s=J,o=s.child;if(s.tag===22&&r){var a=s.memoizedState!==null||ai;if(!a){var i=s.alternate,l=i!==null&&i.memoizedState!==null||ot;i=ai;var c=ot;if(ai=a,(ot=l)&&!c)for(J=s;J!==null;)a=J,l=a.child,a.tag===22&&a.memoizedState!==null?Ym(s):l!==null?(l.return=a,J=l):Ym(s);for(;o!==null;)J=o,jg(o,e,n),o=o.sibling;J=s,ai=i,ot=c}qm(t,e,n)}else(s.subtreeFlags&8772)!==0&&o!==null?(o.return=s,J=o):qm(t,e,n)}}function qm(t){for(;J!==null;){var e=J;if((e.flags&8772)!==0){var n=e.alternate;try{if((e.flags&8772)!==0)switch(e.tag){case 0:case 11:case 15:ot||Qi(5,e);break;case 1:var r=e.stateNode;if(e.flags&4&&!ot)if(n===null)r.componentDidMount();else{var s=e.elementType===e.type?n.memoizedProps:Gt(e.type,n.memoizedProps);r.componentDidUpdate(s,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var o=e.updateQueue;o!==null&&Lm(e,o,r);break;case 3:var a=e.updateQueue;if(a!==null){if(n=null,e.child!==null)switch(e.child.tag){case 5:n=e.child.stateNode;break;case 1:n=e.child.stateNode}Lm(e,a,n)}break;case 5:var i=e.stateNode;if(n===null&&e.flags&4){n=i;var l=e.memoizedProps;switch(e.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&n.focus();break;case"img":l.src&&(n.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(e.memoizedState===null){var c=e.alternate;if(c!==null){var u=c.memoizedState;if(u!==null){var f=u.dehydrated;f!==null&&Ro(f)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error($(163))}ot||e.flags&512&&Td(e)}catch(h){_e(e,e.return,h)}}if(e===t){J=null;break}if(n=e.sibling,n!==null){n.return=e.return,J=n;break}J=e.return}}function Km(t){for(;J!==null;){var e=J;if(e===t){J=null;break}var n=e.sibling;if(n!==null){n.return=e.return,J=n;break}J=e.return}}function Ym(t){for(;J!==null;){var e=J;try{switch(e.tag){case 0:case 11:case 15:var n=e.return;try{Qi(4,e)}catch(l){_e(e,n,l)}break;case 1:var r=e.stateNode;if(typeof r.componentDidMount=="function"){var s=e.return;try{r.componentDidMount()}catch(l){_e(e,s,l)}}var o=e.return;try{Td(e)}catch(l){_e(e,o,l)}break;case 5:var a=e.return;try{Td(e)}catch(l){_e(e,a,l)}}}catch(l){_e(e,e.return,l)}if(e===t){J=null;break}var i=e.sibling;if(i!==null){i.return=e.return,J=i;break}J=e.return}}var Zx=Math.ceil,$i=An.ReactCurrentDispatcher,gu=An.ReactCurrentOwner,zt=An.ReactCurrentBatchConfig,fe=0,Be=null,Oe=null,Xe=0,Et=0,ks=rr(0),ze=0,Ho=null,jr=0,Xi=0,bu=0,Mo=null,vt=null,vu=0,Os=1/0,yn=null,zi=!1,Rd=null,Xn=null,ii=!1,Gn=null,ji=0,Co=0,Pd=null,hi=-1,gi=0;function dt(){return(fe&6)!==0?Pe():hi!==-1?hi:hi=Pe()}function Jn(t){return(t.mode&1)===0?1:(fe&2)!==0&&Xe!==0?Xe&-Xe:Dx.transition!==null?(gi===0&&(gi=Sh()),gi):(t=ge,t!==0||(t=window.event,t=t===void 0?16:Th(t.type)),t)}function Yt(t,e,n,r){if(50<Co)throw Co=0,Pd=null,Error($(185));Go(t,n,r),((fe&2)===0||t!==Be)&&(t===Be&&((fe&2)===0&&(Xi|=n),ze===4&&Vn(t,Xe)),kt(t,r),n===1&&fe===0&&(e.mode&1)===0&&(Os=Pe()+500,qi&&sr()))}function kt(t,e){var n=t.callbackNode;zy(t,e);var r=ki(t,t===Be?Xe:0);if(r===0)n!==null&&rm(n),t.callbackNode=null,t.callbackPriority=0;else if(e=r&-r,t.callbackPriority!==e){if(n!=null&&rm(n),e===1)t.tag===0?Ox(Qm.bind(null,t)):Yh(Qm.bind(null,t)),Lx(function(){(fe&6)===0&&sr()}),n=null;else{switch(Eh(r)){case 1:n=Hd;break;case 4:n=wh;break;case 16:n=wi;break;case 536870912:n=kh;break;default:n=wi}n=qg(n,Fg.bind(null,t))}t.callbackPriority=e,t.callbackNode=n}}function Fg(t,e){if(hi=-1,gi=0,(fe&6)!==0)throw Error($(327));var n=t.callbackNode;if(As()&&t.callbackNode!==n)return null;var r=ki(t,t===Be?Xe:0);if(r===0)return null;if((r&30)!==0||(r&t.expiredLanes)!==0||e)e=Fi(t,r);else{e=r;var s=fe;fe|=2;var o=Bg();(Be!==t||Xe!==e)&&(yn=null,Os=Pe()+500,Pr(t,e));do try{nw();break}catch(i){Ug(t,i)}while(!0);ru(),$i.current=o,fe=s,Oe!==null?e=0:(Be=null,Xe=0,e=ze)}if(e!==0){if(e===2&&(s=id(t),s!==0&&(r=s,e=Od(t,s))),e===1)throw n=Ho,Pr(t,0),Vn(t,r),kt(t,Pe()),n;if(e===6)Vn(t,r);else{if(s=t.current.alternate,(r&30)===0&&!ew(s)&&(e=Fi(t,r),e===2&&(o=id(t),o!==0&&(r=o,e=Od(t,o))),e===1))throw n=Ho,Pr(t,0),Vn(t,r),kt(t,Pe()),n;switch(t.finishedWork=s,t.finishedLanes=r,e){case 0:case 1:throw Error($(345));case 2:Tr(t,vt,yn);break;case 3:if(Vn(t,r),(r&130023424)===r&&(e=vu+500-Pe(),10<e)){if(ki(t,0)!==0)break;if(s=t.suspendedLanes,(s&r)!==r){dt(),t.pingedLanes|=t.suspendedLanes&s;break}t.timeoutHandle=hd(Tr.bind(null,t,vt,yn),e);break}Tr(t,vt,yn);break;case 4:if(Vn(t,r),(r&4194240)===r)break;for(e=t.eventTimes,s=-1;0<r;){var a=31-Kt(r);o=1<<a,a=e[a],a>s&&(s=a),r&=~o}if(r=s,r=Pe()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*Zx(r/1960))-r,10<r){t.timeoutHandle=hd(Tr.bind(null,t,vt,yn),r);break}Tr(t,vt,yn);break;case 5:Tr(t,vt,yn);break;default:throw Error($(329))}}}return kt(t,Pe()),t.callbackNode===n?Fg.bind(null,t):null}function Od(t,e){var n=Mo;return t.current.memoizedState.isDehydrated&&(Pr(t,e).flags|=256),t=Fi(t,e),t!==2&&(e=vt,vt=n,e!==null&&Dd(e)),t}function Dd(t){vt===null?vt=t:vt.push.apply(vt,t)}function ew(t){for(var e=t;;){if(e.flags&16384){var n=e.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var s=n[r],o=s.getSnapshot;s=s.value;try{if(!Qt(o(),s))return!1}catch{return!1}}}if(n=e.child,e.subtreeFlags&16384&&n!==null)n.return=e,e=n;else{if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return!0;e=e.return}e.sibling.return=e.return,e=e.sibling}}return!0}function Vn(t,e){for(e&=~bu,e&=~Xi,t.suspendedLanes|=e,t.pingedLanes&=~e,t=t.expirationTimes;0<e;){var n=31-Kt(e),r=1<<n;t[n]=-1,e&=~r}}function Qm(t){if((fe&6)!==0)throw Error($(327));As();var e=ki(t,0);if((e&1)===0)return kt(t,Pe()),null;var n=Fi(t,e);if(t.tag!==0&&n===2){var r=id(t);r!==0&&(e=r,n=Od(t,r))}if(n===1)throw n=Ho,Pr(t,0),Vn(t,e),kt(t,Pe()),n;if(n===6)throw Error($(345));return t.finishedWork=t.current.alternate,t.finishedLanes=e,Tr(t,vt,yn),kt(t,Pe()),null}function yu(t,e){var n=fe;fe|=1;try{return t(e)}finally{fe=n,fe===0&&(Os=Pe()+500,qi&&sr())}}function Fr(t){Gn!==null&&Gn.tag===0&&(fe&6)===0&&As();var e=fe;fe|=1;var n=zt.transition,r=ge;try{if(zt.transition=null,ge=1,t)return t()}finally{ge=r,zt.transition=n,fe=e,(fe&6)===0&&sr()}}function xu(){Et=ks.current,Se(ks)}function Pr(t,e){t.finishedWork=null,t.finishedLanes=0;var n=t.timeoutHandle;if(n!==-1&&(t.timeoutHandle=-1,Tx(n)),Oe!==null)for(n=Oe.return;n!==null;){var r=n;switch(eu(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&Ci();break;case 3:Rs(),Se(xt),Se(at),cu();break;case 5:lu(r);break;case 4:Rs();break;case 13:Se(Ae);break;case 19:Se(Ae);break;case 10:su(r.type._context);break;case 22:case 23:xu()}n=n.return}if(Be=t,Oe=t=Zn(t.current,null),Xe=Et=e,ze=0,Ho=null,bu=Xi=jr=0,vt=Mo=null,_r!==null){for(e=0;e<_r.length;e++)if(n=_r[e],r=n.interleaved,r!==null){n.interleaved=null;var s=r.next,o=n.pending;if(o!==null){var a=o.next;o.next=s,r.next=a}n.pending=r}_r=null}return t}function Ug(t,e){do{var n=Oe;try{if(ru(),pi.current=Di,Oi){for(var r=Ie.memoizedState;r!==null;){var s=r.queue;s!==null&&(s.pending=null),r=r.next}Oi=!1}if(zr=0,Ue=$e=Ie=null,Eo=!1,Uo=0,gu.current=null,n===null||n.return===null){ze=1,Ho=e,Oe=null;break}e:{var o=t,a=n.return,i=n,l=e;if(e=Xe,i.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var c=l,u=i,f=u.tag;if((u.mode&1)===0&&(f===0||f===11||f===15)){var h=u.alternate;h?(u.updateQueue=h.updateQueue,u.memoizedState=h.memoizedState,u.lanes=h.lanes):(u.updateQueue=null,u.memoizedState=null)}var g=$m(a);if(g!==null){g.flags&=-257,zm(g,a,i,o,e),g.mode&1&&Dm(o,c,e),e=g,l=c;var v=e.updateQueue;if(v===null){var x=new Set;x.add(l),e.updateQueue=x}else v.add(l);break e}else{if((e&1)===0){Dm(o,c,e),wu();break e}l=Error($(426))}}else if(Me&&i.mode&1){var M=$m(a);if(M!==null){(M.flags&65536)===0&&(M.flags|=256),zm(M,a,i,o,e),tu(Ps(l,i));break e}}o=l=Ps(l,i),ze!==4&&(ze=2),Mo===null?Mo=[o]:Mo.push(o),o=a;do{switch(o.tag){case 3:o.flags|=65536,e&=-e,o.lanes|=e;var m=Eg(o,l,e);Tm(o,m);break e;case 1:i=l;var p=o.type,b=o.stateNode;if((o.flags&128)===0&&(typeof p.getDerivedStateFromError=="function"||b!==null&&typeof b.componentDidCatch=="function"&&(Xn===null||!Xn.has(b)))){o.flags|=65536,e&=-e,o.lanes|=e;var w=Ng(o,i,e);Tm(o,w);break e}}o=o.return}while(o!==null)}Hg(n)}catch(k){e=k,Oe===n&&n!==null&&(Oe=n=n.return);continue}break}while(!0)}function Bg(){var t=$i.current;return $i.current=Di,t===null?Di:t}function wu(){(ze===0||ze===3||ze===2)&&(ze=4),Be===null||(jr&268435455)===0&&(Xi&268435455)===0||Vn(Be,Xe)}function Fi(t,e){var n=fe;fe|=2;var r=Bg();(Be!==t||Xe!==e)&&(yn=null,Pr(t,e));do try{tw();break}catch(s){Ug(t,s)}while(!0);if(ru(),fe=n,$i.current=r,Oe!==null)throw Error($(261));return Be=null,Xe=0,ze}function tw(){for(;Oe!==null;)Vg(Oe)}function nw(){for(;Oe!==null&&!Iy();)Vg(Oe)}function Vg(t){var e=Wg(t.alternate,t,Et);t.memoizedProps=t.pendingProps,e===null?Hg(t):Oe=e,gu.current=null}function Hg(t){var e=t;do{var n=e.alternate;if(t=e.return,(e.flags&32768)===0){if(n=Kx(n,e,Et),n!==null){Oe=n;return}}else{if(n=Yx(n,e),n!==null){n.flags&=32767,Oe=n;return}if(t!==null)t.flags|=32768,t.subtreeFlags=0,t.deletions=null;else{ze=6,Oe=null;return}}if(e=e.sibling,e!==null){Oe=e;return}Oe=e=t}while(e!==null);ze===0&&(ze=5)}function Tr(t,e,n){var r=ge,s=zt.transition;try{zt.transition=null,ge=1,rw(t,e,n,r)}finally{zt.transition=s,ge=r}return null}function rw(t,e,n,r){do As();while(Gn!==null);if((fe&6)!==0)throw Error($(327));n=t.finishedWork;var s=t.finishedLanes;if(n===null)return null;if(t.finishedWork=null,t.finishedLanes=0,n===t.current)throw Error($(177));t.callbackNode=null,t.callbackPriority=0;var o=n.lanes|n.childLanes;if(jy(t,o),t===Be&&(Oe=Be=null,Xe=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||ii||(ii=!0,qg(wi,function(){return As(),null})),o=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||o){o=zt.transition,zt.transition=null;var a=ge;ge=1;var i=fe;fe|=4,gu.current=null,Xx(t,n),zg(n,t),Nx(fd),Si=!!pd,fd=pd=null,t.current=n,Jx(n,t,s),Ty(),fe=i,ge=a,zt.transition=o}else t.current=n;if(ii&&(ii=!1,Gn=t,ji=s),o=t.pendingLanes,o===0&&(Xn=null),Ry(n.stateNode,r),kt(t,Pe()),e!==null)for(r=t.onRecoverableError,n=0;n<e.length;n++)s=e[n],r(s.value,{componentStack:s.stack,digest:s.digest});if(zi)throw zi=!1,t=Rd,Rd=null,t;return(ji&1)!==0&&t.tag!==0&&As(),o=t.pendingLanes,(o&1)!==0?t===Pd?Co++:(Co=0,Pd=t):Co=0,sr(),null}function As(){if(Gn!==null){var t=Eh(ji),e=zt.transition,n=ge;try{if(zt.transition=null,ge=16>t?16:t,Gn===null)var r=!1;else{if(t=Gn,Gn=null,ji=0,(fe&6)!==0)throw Error($(331));var s=fe;for(fe|=4,J=t.current;J!==null;){var o=J,a=o.child;if((J.flags&16)!==0){var i=o.deletions;if(i!==null){for(var l=0;l<i.length;l++){var c=i[l];for(J=c;J!==null;){var u=J;switch(u.tag){case 0:case 11:case 15:No(8,u,o)}var f=u.child;if(f!==null)f.return=u,J=f;else for(;J!==null;){u=J;var h=u.sibling,g=u.return;if(Og(u),u===c){J=null;break}if(h!==null){h.return=g,J=h;break}J=g}}}var v=o.alternate;if(v!==null){var x=v.child;if(x!==null){v.child=null;do{var M=x.sibling;x.sibling=null,x=M}while(x!==null)}}J=o}}if((o.subtreeFlags&2064)!==0&&a!==null)a.return=o,J=a;else e:for(;J!==null;){if(o=J,(o.flags&2048)!==0)switch(o.tag){case 0:case 11:case 15:No(9,o,o.return)}var m=o.sibling;if(m!==null){m.return=o.return,J=m;break e}J=o.return}}var p=t.current;for(J=p;J!==null;){a=J;var b=a.child;if((a.subtreeFlags&2064)!==0&&b!==null)b.return=a,J=b;else e:for(a=p;J!==null;){if(i=J,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:Qi(9,i)}}catch(k){_e(i,i.return,k)}if(i===a){J=null;break e}var w=i.sibling;if(w!==null){w.return=i.return,J=w;break e}J=i.return}}if(fe=s,sr(),dn&&typeof dn.onPostCommitFiberRoot=="function")try{dn.onPostCommitFiberRoot(Bi,t)}catch{}r=!0}return r}finally{ge=n,zt.transition=e}}return!1}function Xm(t,e,n){e=Ps(n,e),e=Eg(t,e,1),t=Qn(t,e,1),e=dt(),t!==null&&(Go(t,1,e),kt(t,e))}function _e(t,e,n){if(t.tag===3)Xm(t,t,n);else for(;e!==null;){if(e.tag===3){Xm(e,t,n);break}else if(e.tag===1){var r=e.stateNode;if(typeof e.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(Xn===null||!Xn.has(r))){t=Ps(n,t),t=Ng(e,t,1),e=Qn(e,t,1),t=dt(),e!==null&&(Go(e,1,t),kt(e,t));break}}e=e.return}}function sw(t,e,n){var r=t.pingCache;r!==null&&r.delete(e),e=dt(),t.pingedLanes|=t.suspendedLanes&n,Be===t&&(Xe&n)===n&&(ze===4||ze===3&&(Xe&130023424)===Xe&&500>Pe()-vu?Pr(t,0):bu|=n),kt(t,e)}function Gg(t,e){e===0&&((t.mode&1)===0?e=1:(e=qa,qa<<=1,(qa&130023424)===0&&(qa=4194304)));var n=dt();t=Mn(t,e),t!==null&&(Go(t,e,n),kt(t,n))}function ow(t){var e=t.memoizedState,n=0;e!==null&&(n=e.retryLane),Gg(t,n)}function aw(t,e){var n=0;switch(t.tag){case 13:var r=t.stateNode,s=t.memoizedState;s!==null&&(n=s.retryLane);break;case 19:r=t.stateNode;break;default:throw Error($(314))}r!==null&&r.delete(e),Gg(t,n)}var Wg;Wg=function(t,e,n){if(t!==null)if(t.memoizedProps!==e.pendingProps||xt.current)yt=!0;else{if((t.lanes&n)===0&&(e.flags&128)===0)return yt=!1,qx(t,e,n);yt=(t.flags&131072)!==0}else yt=!1,Me&&(e.flags&1048576)!==0&&Qh(e,Ti,e.index);switch(e.lanes=0,e.tag){case 2:var r=e.type;mi(t,e),t=e.pendingProps;var s=Ts(e,at.current);Cs(e,n),s=uu(null,e,r,t,s,n);var o=pu();return e.flags|=1,typeof s=="object"&&s!==null&&typeof s.render=="function"&&s.$$typeof===void 0?(e.tag=1,e.memoizedState=null,e.updateQueue=null,wt(r)?(o=!0,Ai(e)):o=!1,e.memoizedState=s.state!==null&&s.state!==void 0?s.state:null,au(e),s.updater=Yi,e.stateNode=s,s._reactInternals=e,kd(e,r,t,n),e=Nd(null,e,r,!0,o,n)):(e.tag=0,Me&&o&&Zd(e),ct(null,e,s,n),e=e.child),e;case 16:r=e.elementType;e:{switch(mi(t,e),t=e.pendingProps,s=r._init,r=s(r._payload),e.type=r,s=e.tag=lw(r),t=Gt(r,t),s){case 0:e=Ed(null,e,r,t,n);break e;case 1:e=Um(null,e,r,t,n);break e;case 11:e=jm(null,e,r,t,n);break e;case 14:e=Fm(null,e,r,Gt(r.type,t),n);break e}throw Error($(306,r,""))}return e;case 0:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:Gt(r,s),Ed(t,e,r,s,n);case 1:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:Gt(r,s),Um(t,e,r,s,n);case 3:e:{if(Ig(e),t===null)throw Error($(387));r=e.pendingProps,o=e.memoizedState,s=o.element,ng(t,e),Ri(e,r,null,n);var a=e.memoizedState;if(r=a.element,o.isDehydrated)if(o={element:r,isDehydrated:!1,cache:a.cache,pendingSuspenseBoundaries:a.pendingSuspenseBoundaries,transitions:a.transitions},e.updateQueue.baseState=o,e.memoizedState=o,e.flags&256){s=Ps(Error($(423)),e),e=Bm(t,e,r,n,s);break e}else if(r!==s){s=Ps(Error($(424)),e),e=Bm(t,e,r,n,s);break e}else for(Nt=Yn(e.stateNode.containerInfo.firstChild),Mt=e,Me=!0,qt=null,n=eg(e,null,r,n),e.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(Ls(),r===s){e=Cn(t,e,n);break e}ct(t,e,r,n)}e=e.child}return e;case 5:return rg(e),t===null&&yd(e),r=e.type,s=e.pendingProps,o=t!==null?t.memoizedProps:null,a=s.children,md(r,s)?a=null:o!==null&&md(r,o)&&(e.flags|=32),Ag(t,e),ct(t,e,a,n),e.child;case 6:return t===null&&yd(e),null;case 13:return Tg(t,e,n);case 4:return iu(e,e.stateNode.containerInfo),r=e.pendingProps,t===null?e.child=_s(e,null,r,n):ct(t,e,r,n),e.child;case 11:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:Gt(r,s),jm(t,e,r,s,n);case 7:return ct(t,e,e.pendingProps,n),e.child;case 8:return ct(t,e,e.pendingProps.children,n),e.child;case 12:return ct(t,e,e.pendingProps.children,n),e.child;case 10:e:{if(r=e.type._context,s=e.pendingProps,o=e.memoizedProps,a=s.value,we(Li,r._currentValue),r._currentValue=a,o!==null)if(Qt(o.value,a)){if(o.children===s.children&&!xt.current){e=Cn(t,e,n);break e}}else for(o=e.child,o!==null&&(o.return=e);o!==null;){var i=o.dependencies;if(i!==null){a=o.child;for(var l=i.firstContext;l!==null;){if(l.context===r){if(o.tag===1){l=Sn(-1,n&-n),l.tag=2;var c=o.updateQueue;if(c!==null){c=c.shared;var u=c.pending;u===null?l.next=l:(l.next=u.next,u.next=l),c.pending=l}}o.lanes|=n,l=o.alternate,l!==null&&(l.lanes|=n),xd(o.return,n,e),i.lanes|=n;break}l=l.next}}else if(o.tag===10)a=o.type===e.type?null:o.child;else if(o.tag===18){if(a=o.return,a===null)throw Error($(341));a.lanes|=n,i=a.alternate,i!==null&&(i.lanes|=n),xd(a,n,e),a=o.sibling}else a=o.child;if(a!==null)a.return=o;else for(a=o;a!==null;){if(a===e){a=null;break}if(o=a.sibling,o!==null){o.return=a.return,a=o;break}a=a.return}o=a}ct(t,e,s.children,n),e=e.child}return e;case 9:return s=e.type,r=e.pendingProps.children,Cs(e,n),s=jt(s),r=r(s),e.flags|=1,ct(t,e,r,n),e.child;case 14:return r=e.type,s=Gt(r,e.pendingProps),s=Gt(r.type,s),Fm(t,e,r,s,n);case 15:return Mg(t,e,e.type,e.pendingProps,n);case 17:return r=e.type,s=e.pendingProps,s=e.elementType===r?s:Gt(r,s),mi(t,e),e.tag=1,wt(r)?(t=!0,Ai(e)):t=!1,Cs(e,n),Sg(e,r,s),kd(e,r,s,n),Nd(null,e,r,!0,t,n);case 19:return Lg(t,e,n);case 22:return Cg(t,e,n)}throw Error($(156,e.tag))};function qg(t,e){return xh(t,e)}function iw(t,e,n,r){this.tag=t,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=e,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function $t(t,e,n,r){return new iw(t,e,n,r)}function ku(t){return t=t.prototype,!(!t||!t.isReactComponent)}function lw(t){if(typeof t=="function")return ku(t)?1:0;if(t!=null){if(t=t.$$typeof,t===Ud)return 11;if(t===Bd)return 14}return 2}function Zn(t,e){var n=t.alternate;return n===null?(n=$t(t.tag,e,t.key,t.mode),n.elementType=t.elementType,n.type=t.type,n.stateNode=t.stateNode,n.alternate=t,t.alternate=n):(n.pendingProps=e,n.type=t.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=t.flags&14680064,n.childLanes=t.childLanes,n.lanes=t.lanes,n.child=t.child,n.memoizedProps=t.memoizedProps,n.memoizedState=t.memoizedState,n.updateQueue=t.updateQueue,e=t.dependencies,n.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext},n.sibling=t.sibling,n.index=t.index,n.ref=t.ref,n}function bi(t,e,n,r,s,o){var a=2;if(r=t,typeof t=="function")ku(t)&&(a=1);else if(typeof t=="string")a=5;else e:switch(t){case ps:return Or(n.children,s,o,e);case Fd:a=8,s|=8;break;case Wc:return t=$t(12,n,e,s|2),t.elementType=Wc,t.lanes=o,t;case qc:return t=$t(13,n,e,s),t.elementType=qc,t.lanes=o,t;case Kc:return t=$t(19,n,e,s),t.elementType=Kc,t.lanes=o,t;case rh:return Ji(n,s,o,e);default:if(typeof t=="object"&&t!==null)switch(t.$$typeof){case th:a=10;break e;case nh:a=9;break e;case Ud:a=11;break e;case Bd:a=14;break e;case Fn:a=16,r=null;break e}throw Error($(130,t==null?t:typeof t,""))}return e=$t(a,n,e,s),e.elementType=t,e.type=r,e.lanes=o,e}function Or(t,e,n,r){return t=$t(7,t,r,e),t.lanes=n,t}function Ji(t,e,n,r){return t=$t(22,t,r,e),t.elementType=rh,t.lanes=n,t.stateNode={isHidden:!1},t}function Vc(t,e,n){return t=$t(6,t,null,e),t.lanes=n,t}function Hc(t,e,n){return e=$t(4,t.children!==null?t.children:[],t.key,e),e.lanes=n,e.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},e}function cw(t,e,n,r,s){this.tag=e,this.containerInfo=t,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Cc(0),this.expirationTimes=Cc(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Cc(0),this.identifierPrefix=r,this.onRecoverableError=s,this.mutableSourceEagerHydrationData=null}function Su(t,e,n,r,s,o,a,i,l){return t=new cw(t,e,n,i,l),e===1?(e=1,o===!0&&(e|=8)):e=0,o=$t(3,null,null,e),t.current=o,o.stateNode=t,o.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},au(o),t}function dw(t,e,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:us,key:r==null?null:""+r,children:t,containerInfo:e,implementation:n}}function Kg(t){if(!t)return tr;t=t._reactInternals;e:{if(Br(t)!==t||t.tag!==1)throw Error($(170));var e=t;do{switch(e.tag){case 3:e=e.stateNode.context;break e;case 1:if(wt(e.type)){e=e.stateNode.__reactInternalMemoizedMergedChildContext;break e}}e=e.return}while(e!==null);throw Error($(171))}if(t.tag===1){var n=t.type;if(wt(n))return Kh(t,n,e)}return e}function Yg(t,e,n,r,s,o,a,i,l){return t=Su(n,r,!0,t,s,o,a,i,l),t.context=Kg(null),n=t.current,r=dt(),s=Jn(n),o=Sn(r,s),o.callback=e??null,Qn(n,o,s),t.current.lanes=s,Go(t,s,r),kt(t,r),t}function Zi(t,e,n,r){var s=e.current,o=dt(),a=Jn(s);return n=Kg(n),e.context===null?e.context=n:e.pendingContext=n,e=Sn(o,a),e.payload={element:t},r=r===void 0?null:r,r!==null&&(e.callback=r),t=Qn(s,e,a),t!==null&&(Yt(t,s,a,o),ui(t,s,a)),a}function Ui(t){if(t=t.current,!t.child)return null;switch(t.child.tag){case 5:return t.child.stateNode;default:return t.child.stateNode}}function Jm(t,e){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var n=t.retryLane;t.retryLane=n!==0&&n<e?n:e}}function Eu(t,e){Jm(t,e),(t=t.alternate)&&Jm(t,e)}function uw(){return null}var Qg=typeof reportError=="function"?reportError:function(t){console.error(t)};function Nu(t){this._internalRoot=t}el.prototype.render=Nu.prototype.render=function(t){var e=this._internalRoot;if(e===null)throw Error($(409));Zi(t,e,null,null)};el.prototype.unmount=Nu.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var e=t.containerInfo;Fr(function(){Zi(null,t,null,null)}),e[Nn]=null}};function el(t){this._internalRoot=t}el.prototype.unstable_scheduleHydration=function(t){if(t){var e=Ch();t={blockedOn:null,target:t,priority:e};for(var n=0;n<Bn.length&&e!==0&&e<Bn[n].priority;n++);Bn.splice(n,0,t),n===0&&Ih(t)}};function Mu(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function tl(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11&&(t.nodeType!==8||t.nodeValue!==" react-mount-point-unstable "))}function Zm(){}function pw(t,e,n,r,s){if(s){if(typeof r=="function"){var o=r;r=function(){var c=Ui(a);o.call(c)}}var a=Yg(e,r,t,0,null,!1,!1,"",Zm);return t._reactRootContainer=a,t[Nn]=a.current,Do(t.nodeType===8?t.parentNode:t),Fr(),a}for(;s=t.lastChild;)t.removeChild(s);if(typeof r=="function"){var i=r;r=function(){var c=Ui(l);i.call(c)}}var l=Su(t,0,!1,null,null,!1,!1,"",Zm);return t._reactRootContainer=l,t[Nn]=l.current,Do(t.nodeType===8?t.parentNode:t),Fr(function(){Zi(e,l,n,r)}),l}function nl(t,e,n,r,s){var o=n._reactRootContainer;if(o){var a=o;if(typeof s=="function"){var i=s;s=function(){var l=Ui(a);i.call(l)}}Zi(e,a,t,s)}else a=pw(n,e,t,s,r);return Ui(a)}Nh=function(t){switch(t.tag){case 3:var e=t.stateNode;if(e.current.memoizedState.isDehydrated){var n=bo(e.pendingLanes);n!==0&&(Gd(e,n|1),kt(e,Pe()),(fe&6)===0&&(Os=Pe()+500,sr()))}break;case 13:Fr(function(){var r=Mn(t,1);if(r!==null){var s=dt();Yt(r,t,1,s)}}),Eu(t,1)}};Wd=function(t){if(t.tag===13){var e=Mn(t,134217728);if(e!==null){var n=dt();Yt(e,t,134217728,n)}Eu(t,134217728)}};Mh=function(t){if(t.tag===13){var e=Jn(t),n=Mn(t,e);if(n!==null){var r=dt();Yt(n,t,e,r)}Eu(t,e)}};Ch=function(){return ge};Ah=function(t,e){var n=ge;try{return ge=t,e()}finally{ge=n}};sd=function(t,e,n){switch(e){case"input":if(Xc(t,n),e=n.name,n.type==="radio"&&e!=null){for(n=t;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+e)+'][type="radio"]'),e=0;e<n.length;e++){var r=n[e];if(r!==t&&r.form===t.form){var s=Wi(r);if(!s)throw Error($(90));oh(r),Xc(r,s)}}}break;case"textarea":ih(t,n);break;case"select":e=n.value,e!=null&&Ss(t,!!n.multiple,e,!1)}};mh=yu;hh=Fr;var fw={usingClientEntryPoint:!1,Events:[qo,gs,Wi,ph,fh,yu]},fo={findFiberByHostInstance:Lr,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},mw={bundleType:fo.bundleType,version:fo.version,rendererPackageName:fo.rendererPackageName,rendererConfig:fo.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:An.ReactCurrentDispatcher,findHostInstanceByFiber:function(t){return t=vh(t),t===null?null:t.stateNode},findFiberByHostInstance:fo.findFiberByHostInstance||uw,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(mo=__REACT_DEVTOOLS_GLOBAL_HOOK__,!mo.isDisabled&&mo.supportsFiber))try{Bi=mo.inject(mw),dn=mo}catch{}var mo;It.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=fw;It.createPortal=function(t,e){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Mu(e))throw Error($(200));return dw(t,e,null,n)};It.createRoot=function(t,e){if(!Mu(t))throw Error($(299));var n=!1,r="",s=Qg;return e!=null&&(e.unstable_strictMode===!0&&(n=!0),e.identifierPrefix!==void 0&&(r=e.identifierPrefix),e.onRecoverableError!==void 0&&(s=e.onRecoverableError)),e=Su(t,1,!1,null,null,n,!1,r,s),t[Nn]=e.current,Do(t.nodeType===8?t.parentNode:t),new Nu(e)};It.findDOMNode=function(t){if(t==null)return null;if(t.nodeType===1)return t;var e=t._reactInternals;if(e===void 0)throw typeof t.render=="function"?Error($(188)):(t=Object.keys(t).join(","),Error($(268,t)));return t=vh(e),t=t===null?null:t.stateNode,t};It.flushSync=function(t){return Fr(t)};It.hydrate=function(t,e,n){if(!tl(e))throw Error($(200));return nl(null,t,e,!0,n)};It.hydrateRoot=function(t,e,n){if(!Mu(t))throw Error($(405));var r=n!=null&&n.hydratedSources||null,s=!1,o="",a=Qg;if(n!=null&&(n.unstable_strictMode===!0&&(s=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onRecoverableError!==void 0&&(a=n.onRecoverableError)),e=Yg(e,null,t,1,n??null,s,!1,o,a),t[Nn]=e.current,Do(t),r)for(t=0;t<r.length;t++)n=r[t],s=n._getVersion,s=s(n._source),e.mutableSourceEagerHydrationData==null?e.mutableSourceEagerHydrationData=[n,s]:e.mutableSourceEagerHydrationData.push(n,s);return new el(e)};It.render=function(t,e,n){if(!tl(e))throw Error($(200));return nl(null,t,e,!1,n)};It.unmountComponentAtNode=function(t){if(!tl(t))throw Error($(40));return t._reactRootContainer?(Fr(function(){nl(null,null,t,!1,function(){t._reactRootContainer=null,t[Nn]=null})}),!0):!1};It.unstable_batchedUpdates=yu;It.unstable_renderSubtreeIntoContainer=function(t,e,n,r){if(!tl(n))throw Error($(200));if(t==null||t._reactInternals===void 0)throw Error($(38));return nl(t,e,n,!1,r)};It.version="18.3.1-next-f1338f8080-20240426"});var e0=Cr((w4,Zg)=>{"use strict";C();function Jg(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Jg)}catch(t){console.error(t)}}Jg(),Zg.exports=Xg()});var n0=Cr(Cu=>{"use strict";C();var t0=e0();Cu.createRoot=t0.createRoot,Cu.hydrateRoot=t0.hydrateRoot;var S4});var hw,gw,C=kf(()=>{hw=Pa(no(),1),gw=Pa(n0(),1);globalThis.React=hw;globalThis.ReactDOM=gw});var d1={};Qv(d1,{Enumerations:()=>O,Forwarder:()=>ea,Input:()=>gl,InputChannel:()=>hl,Message:()=>ta,Note:()=>Tn,Output:()=>qs,OutputChannel:()=>ml,Utilities:()=>F,WebMidi:()=>W});var cr,fl,O,Tn,F,ml,qs,ea,hl,ta,gl,Xu,W,u1=kf(()=>{C();cr=class t{constructor(e=!1){this.eventMap={},this.eventsSuspended=e==!0}addListener(e,n,r={}){if(typeof e=="string"&&e.length<1||e instanceof String&&e.length<1||typeof e!="string"&&!(e instanceof String)&&e!==t.ANY_EVENT)throw new TypeError("The 'event' parameter must be a string or EventEmitter.ANY_EVENT.");if(typeof n!="function")throw new TypeError("The callback must be a function.");let s=new fl(e,this,n,r);return this.eventMap[e]||(this.eventMap[e]=[]),r.prepend?this.eventMap[e].unshift(s):this.eventMap[e].push(s),s}addOneTimeListener(e,n,r={}){r.remaining=1,this.addListener(e,n,r)}static get ANY_EVENT(){return Symbol.for("Any event")}hasListener(e,n){return e===void 0?this.eventMap[t.ANY_EVENT]&&this.eventMap[t.ANY_EVENT].length>0?!0:Object.entries(this.eventMap).some(([,r])=>r.length>0):this.eventMap[e]&&this.eventMap[e].length>0?n instanceof fl?this.eventMap[e].filter(s=>s===n).length>0:typeof n=="function"?this.eventMap[e].filter(s=>s.callback===n).length>0:n==null:!1}get eventNames(){return Object.keys(this.eventMap)}getListeners(e){return this.eventMap[e]||[]}suspendEvent(e){this.getListeners(e).forEach(n=>{n.suspended=!0})}unsuspendEvent(e){this.getListeners(e).forEach(n=>{n.suspended=!1})}getListenerCount(e){return this.getListeners(e).length}emit(e,...n){if(typeof e!="string"&&!(e instanceof String))throw new TypeError("The 'event' parameter must be a string.");if(this.eventsSuspended)return;let r=[],s=this.eventMap[t.ANY_EVENT]||[];return this.eventMap[e]&&(s=s.concat(this.eventMap[e])),s.forEach(o=>{if(o.suspended)return;let a=[...n];Array.isArray(o.arguments)&&(a=a.concat(o.arguments)),o.remaining>0&&(r.push(o.callback.apply(o.context,a)),o.count++),--o.remaining<1&&o.remove()}),r}removeListener(e,n,r={}){if(e===void 0){this.eventMap={};return}else if(!this.eventMap[e])return;let s=this.eventMap[e].filter(o=>n&&o.callback!==n||r.remaining&&r.remaining!==o.remaining||r.context&&r.context!==o.context);s.length?this.eventMap[e]=s:delete this.eventMap[e]}async waitFor(e,n={}){return n.duration=parseInt(n.duration),(isNaN(n.duration)||n.duration<=0)&&(n.duration=1/0),new Promise((r,s)=>{let o,a=this.addListener(e,()=>{clearTimeout(o),r()},{remaining:1});n.duration!==1/0&&(o=setTimeout(()=>{a.remove(),s("The duration expired before the event was emitted.")},n.duration))})}get eventCount(){return Object.keys(this.eventMap).length}},fl=class{constructor(e,n,r,s={}){if(typeof e!="string"&&!(e instanceof String)&&e!==cr.ANY_EVENT)throw new TypeError("The 'event' parameter must be a string or EventEmitter.ANY_EVENT.");if(!n)throw new ReferenceError("The 'target' parameter is mandatory.");if(typeof r!="function")throw new TypeError("The 'callback' must be a function.");s.arguments!==void 0&&!Array.isArray(s.arguments)&&(s.arguments=[s.arguments]),s=Object.assign({context:n,remaining:1/0,arguments:void 0,duration:1/0},s),s.duration!==1/0&&setTimeout(()=>this.remove(),s.duration),this.arguments=s.arguments,this.callback=r,this.context=s.context,this.count=0,this.event=e,this.remaining=parseInt(s.remaining)>=1?parseInt(s.remaining):1/0,this.suspended=!1,this.target=n}remove(){this.target.removeListener(this.event,this.callback,{context:this.context,remaining:this.remaining})}};O=class t{static get MIDI_CHANNEL_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MESSAGES enum has been deprecated. Use the Enumerations.CHANNEL_MESSAGES enum instead."),t.CHANNEL_MESSAGES}static get CHANNEL_MESSAGES(){return{noteoff:8,noteon:9,keyaftertouch:10,controlchange:11,programchange:12,channelaftertouch:13,pitchbend:14}}static get CHANNEL_NUMBERS(){return[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]}static get MIDI_CHANNEL_NUMBERS(){return this.validation&&console.warn("The MIDI_CHANNEL_NUMBERS array has been deprecated. Use the Enumerations.CHANNEL_NUMBERS array instead."),[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]}static get CHANNEL_MODE_MESSAGES(){return{allsoundoff:120,resetallcontrollers:121,localcontrol:122,allnotesoff:123,omnimodeoff:124,omnimodeon:125,monomodeon:126,polymodeon:127}}static get MIDI_CHANNEL_MODE_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MODE_MESSAGES enum has been deprecated. Use the Enumerations.CHANNEL_MODE_MESSAGES enum instead."),t.CHANNEL_MODE_MESSAGES}static get MIDI_CONTROL_CHANGE_MESSAGES(){return this.validation&&console.warn("The MIDI_CONTROL_CHANGE_MESSAGES enum has been deprecated. Use the Enumerations.CONTROL_CHANGE_MESSAGES array instead."),{bankselectcoarse:0,modulationwheelcoarse:1,breathcontrollercoarse:2,controller3:3,footcontrollercoarse:4,portamentotimecoarse:5,dataentrycoarse:6,volumecoarse:7,balancecoarse:8,controller9:9,pancoarse:10,expressioncoarse:11,effectcontrol1coarse:12,effectcontrol2coarse:13,controller14:14,controller15:15,generalpurposeslider1:16,generalpurposeslider2:17,generalpurposeslider3:18,generalpurposeslider4:19,controller20:20,controller21:21,controller22:22,controller23:23,controller24:24,controller25:25,controller26:26,controller27:27,controller28:28,controller29:29,controller30:30,controller31:31,bankselectfine:32,modulationwheelfine:33,breathcontrollerfine:34,controller35:35,footcontrollerfine:36,portamentotimefine:37,dataentryfine:38,volumefine:39,balancefine:40,controller41:41,panfine:42,expressionfine:43,effectcontrol1fine:44,effectcontrol2fine:45,controller46:46,controller47:47,controller48:48,controller49:49,controller50:50,controller51:51,controller52:52,controller53:53,controller54:54,controller55:55,controller56:56,controller57:57,controller58:58,controller59:59,controller60:60,controller61:61,controller62:62,controller63:63,holdpedal:64,portamento:65,sustenutopedal:66,softpedal:67,legatopedal:68,hold2pedal:69,soundvariation:70,resonance:71,soundreleasetime:72,soundattacktime:73,brightness:74,soundcontrol6:75,soundcontrol7:76,soundcontrol8:77,soundcontrol9:78,soundcontrol10:79,generalpurposebutton1:80,generalpurposebutton2:81,generalpurposebutton3:82,generalpurposebutton4:83,controller84:84,controller85:85,controller86:86,controller87:87,controller88:88,controller89:89,controller90:90,reverblevel:91,tremololevel:92,choruslevel:93,celestelevel:94,phaserlevel:95,databuttonincrement:96,databuttondecrement:97,nonregisteredparametercoarse:98,nonregisteredparameterfine:99,registeredparametercoarse:100,registeredparameterfine:101,controller102:102,controller103:103,controller104:104,controller105:105,controller106:106,controller107:107,controller108:108,controller109:109,controller110:110,controller111:111,controller112:112,controller113:113,controller114:114,controller115:115,controller116:116,controller117:117,controller118:118,controller119:119,allsoundoff:120,resetallcontrollers:121,localcontrol:122,allnotesoff:123,omnimodeoff:124,omnimodeon:125,monomodeon:126,polymodeon:127}}static get CONTROL_CHANGE_MESSAGES(){return[{number:0,name:"bankselectcoarse",description:"Bank Select (Coarse)",position:"msb"},{number:1,name:"modulationwheelcoarse",description:"Modulation Wheel (Coarse)",position:"msb"},{number:2,name:"breathcontrollercoarse",description:"Breath Controller (Coarse)",position:"msb"},{number:3,name:"controller3",description:"Undefined",position:"msb"},{number:4,name:"footcontrollercoarse",description:"Foot Controller (Coarse)",position:"msb"},{number:5,name:"portamentotimecoarse",description:"Portamento Time (Coarse)",position:"msb"},{number:6,name:"dataentrycoarse",description:"Data Entry (Coarse)",position:"msb"},{number:7,name:"volumecoarse",description:"Channel Volume (Coarse)",position:"msb"},{number:8,name:"balancecoarse",description:"Balance (Coarse)",position:"msb"},{number:9,name:"controller9",description:"Controller 9 (Coarse)",position:"msb"},{number:10,name:"pancoarse",description:"Pan (Coarse)",position:"msb"},{number:11,name:"expressioncoarse",description:"Expression Controller (Coarse)",position:"msb"},{number:12,name:"effectcontrol1coarse",description:"Effect Control 1 (Coarse)",position:"msb"},{number:13,name:"effectcontrol2coarse",description:"Effect Control 2 (Coarse)",position:"msb"},{number:14,name:"controller14",description:"Undefined",position:"msb"},{number:15,name:"controller15",description:"Undefined",position:"msb"},{number:16,name:"generalpurposecontroller1",description:"General Purpose Controller 1 (Coarse)",position:"msb"},{number:17,name:"generalpurposecontroller2",description:"General Purpose Controller 2 (Coarse)",position:"msb"},{number:18,name:"generalpurposecontroller3",description:"General Purpose Controller 3 (Coarse)",position:"msb"},{number:19,name:"generalpurposecontroller4",description:"General Purpose Controller 4 (Coarse)",position:"msb"},{number:20,name:"controller20",description:"Undefined",position:"msb"},{number:21,name:"controller21",description:"Undefined",position:"msb"},{number:22,name:"controller22",description:"Undefined",position:"msb"},{number:23,name:"controller23",description:"Undefined",position:"msb"},{number:24,name:"controller24",description:"Undefined",position:"msb"},{number:25,name:"controller25",description:"Undefined",position:"msb"},{number:26,name:"controller26",description:"Undefined",position:"msb"},{number:27,name:"controller27",description:"Undefined",position:"msb"},{number:28,name:"controller28",description:"Undefined",position:"msb"},{number:29,name:"controller29",description:"Undefined",position:"msb"},{number:30,name:"controller30",description:"Undefined",position:"msb"},{number:31,name:"controller31",description:"Undefined",position:"msb"},{number:32,name:"bankselectfine",description:"Bank Select (Fine)",position:"lsb"},{number:33,name:"modulationwheelfine",description:"Modulation Wheel (Fine)",position:"lsb"},{number:34,name:"breathcontrollerfine",description:"Breath Controller (Fine)",position:"lsb"},{number:35,name:"controller35",description:"Undefined",position:"lsb"},{number:36,name:"footcontrollerfine",description:"Foot Controller (Fine)",position:"lsb"},{number:37,name:"portamentotimefine",description:"Portamento Time (Fine)",position:"lsb"},{number:38,name:"dataentryfine",description:"Data Entry (Fine)",position:"lsb"},{number:39,name:"channelvolumefine",description:"Channel Volume (Fine)",position:"lsb"},{number:40,name:"balancefine",description:"Balance (Fine)",position:"lsb"},{number:41,name:"controller41",description:"Undefined",position:"lsb"},{number:42,name:"panfine",description:"Pan (Fine)",position:"lsb"},{number:43,name:"expressionfine",description:"Expression Controller (Fine)",position:"lsb"},{number:44,name:"effectcontrol1fine",description:"Effect control 1 (Fine)",position:"lsb"},{number:45,name:"effectcontrol2fine",description:"Effect control 2 (Fine)",position:"lsb"},{number:46,name:"controller46",description:"Undefined",position:"lsb"},{number:47,name:"controller47",description:"Undefined",position:"lsb"},{number:48,name:"controller48",description:"General Purpose Controller 1 (Fine)",position:"lsb"},{number:49,name:"controller49",description:"General Purpose Controller 2 (Fine)",position:"lsb"},{number:50,name:"controller50",description:"General Purpose Controller 3 (Fine)",position:"lsb"},{number:51,name:"controller51",description:"General Purpose Controller 4 (Fine)",position:"lsb"},{number:52,name:"controller52",description:"Undefined",position:"lsb"},{number:53,name:"controller53",description:"Undefined",position:"lsb"},{number:54,name:"controller54",description:"Undefined",position:"lsb"},{number:55,name:"controller55",description:"Undefined",position:"lsb"},{number:56,name:"controller56",description:"Undefined",position:"lsb"},{number:57,name:"controller57",description:"Undefined",position:"lsb"},{number:58,name:"controller58",description:"Undefined",position:"lsb"},{number:59,name:"controller59",description:"Undefined",position:"lsb"},{number:60,name:"controller60",description:"Undefined",position:"lsb"},{number:61,name:"controller61",description:"Undefined",position:"lsb"},{number:62,name:"controller62",description:"Undefined",position:"lsb"},{number:63,name:"controller63",description:"Undefined",position:"lsb"},{number:64,name:"damperpedal",description:"Damper Pedal On/Off"},{number:65,name:"portamento",description:"Portamento On/Off"},{number:66,name:"sostenuto",description:"Sostenuto On/Off"},{number:67,name:"softpedal",description:"Soft Pedal On/Off"},{number:68,name:"legatopedal",description:"Legato Pedal On/Off"},{number:69,name:"hold2",description:"Hold 2 On/Off"},{number:70,name:"soundvariation",description:"Sound Variation",position:"lsb"},{number:71,name:"resonance",description:"Resonance",position:"lsb"},{number:72,name:"releasetime",description:"Release Time",position:"lsb"},{number:73,name:"attacktime",description:"Attack Time",position:"lsb"},{number:74,name:"brightness",description:"Brightness",position:"lsb"},{number:75,name:"decaytime",description:"Decay Time",position:"lsb"},{number:76,name:"vibratorate",description:"Vibrato Rate",position:"lsb"},{number:77,name:"vibratodepth",description:"Vibrato Depth",position:"lsb"},{number:78,name:"vibratodelay",description:"Vibrato Delay",position:"lsb"},{number:79,name:"controller79",description:"Undefined",position:"lsb"},{number:80,name:"generalpurposecontroller5",description:"General Purpose Controller 5",position:"lsb"},{number:81,name:"generalpurposecontroller6",description:"General Purpose Controller 6",position:"lsb"},{number:82,name:"generalpurposecontroller7",description:"General Purpose Controller 7",position:"lsb"},{number:83,name:"generalpurposecontroller8",description:"General Purpose Controller 8",position:"lsb"},{number:84,name:"portamentocontrol",description:"Portamento Control",position:"lsb"},{number:85,name:"controller85",description:"Undefined"},{number:86,name:"controller86",description:"Undefined"},{number:87,name:"controller87",description:"Undefined"},{number:88,name:"highresolutionvelocityprefix",description:"High Resolution Velocity Prefix",position:"lsb"},{number:89,name:"controller89",description:"Undefined"},{number:90,name:"controller90",description:"Undefined"},{number:91,name:"effect1depth",description:"Effects 1 Depth (Reverb Send Level)"},{number:92,name:"effect2depth",description:"Effects 2 Depth"},{number:93,name:"effect3depth",description:"Effects 3 Depth (Chorus Send Level)"},{number:94,name:"effect4depth",description:"Effects 4 Depth"},{number:95,name:"effect5depth",description:"Effects 5 Depth"},{number:96,name:"dataincrement",description:"Data Increment"},{number:97,name:"datadecrement",description:"Data Decrement"},{number:98,name:"nonregisteredparameterfine",description:"Non-Registered Parameter Number (Fine)",position:"lsb"},{number:99,name:"nonregisteredparametercoarse",description:"Non-Registered Parameter Number (Coarse)",position:"msb"},{number:100,name:"registeredparameterfine",description:"Registered Parameter Number (Fine)",position:"lsb"},{number:101,name:"registeredparametercoarse",description:"Registered Parameter Number (Coarse)",position:"msb"},{number:102,name:"controller102",description:"Undefined"},{number:103,name:"controller103",description:"Undefined"},{number:104,name:"controller104",description:"Undefined"},{number:105,name:"controller105",description:"Undefined"},{number:106,name:"controller106",description:"Undefined"},{number:107,name:"controller107",description:"Undefined"},{number:108,name:"controller108",description:"Undefined"},{number:109,name:"controller109",description:"Undefined"},{number:110,name:"controller110",description:"Undefined"},{number:111,name:"controller111",description:"Undefined"},{number:112,name:"controller112",description:"Undefined"},{number:113,name:"controller113",description:"Undefined"},{number:114,name:"controller114",description:"Undefined"},{number:115,name:"controller115",description:"Undefined"},{number:116,name:"controller116",description:"Undefined"},{number:117,name:"controller117",description:"Undefined"},{number:118,name:"controller118",description:"Undefined"},{number:119,name:"controller119",description:"Undefined"},{number:120,name:"allsoundoff",description:"All Sound Off"},{number:121,name:"resetallcontrollers",description:"Reset All Controllers"},{number:122,name:"localcontrol",description:"Local Control On/Off"},{number:123,name:"allnotesoff",description:"All Notes Off"},{number:124,name:"omnimodeoff",description:"Omni Mode Off"},{number:125,name:"omnimodeon",description:"Omni Mode On"},{number:126,name:"monomodeon",description:"Mono Mode On"},{number:127,name:"polymodeon",description:"Poly Mode On"}]}static get REGISTERED_PARAMETERS(){return{pitchbendrange:[0,0],channelfinetuning:[0,1],channelcoarsetuning:[0,2],tuningprogram:[0,3],tuningbank:[0,4],modulationrange:[0,5],azimuthangle:[61,0],elevationangle:[61,1],gain:[61,2],distanceratio:[61,3],maximumdistance:[61,4],maximumdistancegain:[61,5],referencedistanceratio:[61,6],panspreadangle:[61,7],rollangle:[61,8]}}static get MIDI_REGISTERED_PARAMETERS(){return this.validation&&console.warn("The MIDI_REGISTERED_PARAMETERS enum has been deprecated. Use the Enumerations.REGISTERED_PARAMETERS enum instead."),t.MIDI_REGISTERED_PARAMETERS}static get SYSTEM_MESSAGES(){return{sysex:240,timecode:241,songposition:242,songselect:243,tunerequest:246,tuningrequest:246,sysexend:247,clock:248,start:250,continue:251,stop:252,activesensing:254,reset:255,midimessage:0,unknownsystemmessage:-1}}static get MIDI_SYSTEM_MESSAGES(){return this.validation&&console.warn("The MIDI_SYSTEM_MESSAGES enum has been deprecated. Use the Enumerations.SYSTEM_MESSAGES enum instead."),t.SYSTEM_MESSAGES}static get CHANNEL_EVENTS(){return["noteoff","controlchange","noteon","keyaftertouch","programchange","channelaftertouch","pitchbend","allnotesoff","allsoundoff","localcontrol","monomode","omnimode","resetallcontrollers","nrpn","nrpn-dataentrycoarse","nrpn-dataentryfine","nrpn-dataincrement","nrpn-datadecrement","rpn","rpn-dataentrycoarse","rpn-dataentryfine","rpn-dataincrement","rpn-datadecrement","nrpn-databuttonincrement","nrpn-databuttondecrement","rpn-databuttonincrement","rpn-databuttondecrement"]}};Tn=class{constructor(e,n={}){this.duration=W.defaults.note.duration,this.attack=W.defaults.note.attack,this.release=W.defaults.note.release,n.duration!=null&&(this.duration=n.duration),n.attack!=null&&(this.attack=n.attack),n.rawAttack!=null&&(this.attack=F.from7bitToFloat(n.rawAttack)),n.release!=null&&(this.release=n.release),n.rawRelease!=null&&(this.release=F.from7bitToFloat(n.rawRelease)),Number.isInteger(e)?this.identifier=F.toNoteIdentifier(e):this.identifier=e}get identifier(){return this._name+(this._accidental||"")+this._octave}set identifier(e){let n=F.getNoteDetails(e);if(W.validation&&!e)throw new Error("Invalid note identifier");this._name=n.name,this._accidental=n.accidental,this._octave=n.octave}get name(){return this._name}set name(e){if(W.validation&&(e=e.toUpperCase(),!["C","D","E","F","G","A","B"].includes(e)))throw new Error("Invalid name value");this._name=e}get accidental(){return this._accidental}set accidental(e){if(W.validation&&(e=e.toLowerCase(),!["#","##","b","bb"].includes(e)))throw new Error("Invalid accidental value");this._accidental=e}get octave(){return this._octave}set octave(e){if(W.validation&&(e=parseInt(e),isNaN(e)))throw new Error("Invalid octave value");this._octave=e}get duration(){return this._duration}set duration(e){if(W.validation&&(e=parseFloat(e),isNaN(e)||e===null||e<0))throw new RangeError("Invalid duration value.");this._duration=e}get attack(){return this._attack}set attack(e){if(W.validation&&(e=parseFloat(e),isNaN(e)||!(e>=0&&e<=1)))throw new RangeError("Invalid attack value.");this._attack=e}get release(){return this._release}set release(e){if(W.validation&&(e=parseFloat(e),isNaN(e)||!(e>=0&&e<=1)))throw new RangeError("Invalid release value.");this._release=e}get rawAttack(){return F.fromFloatTo7Bit(this._attack)}set rawAttack(e){this._attack=F.from7bitToFloat(e)}get rawRelease(){return F.fromFloatTo7Bit(this._release)}set rawRelease(e){this._release=F.from7bitToFloat(e)}get number(){return F.toNoteNumber(this.identifier)}getOffsetNumber(e=0,n=0){return W.validation&&(e=parseInt(e)||0,n=parseInt(n)||0),Math.min(Math.max(this.number+e*12+n,0),127)}};F=class{static toNoteNumber(e,n=0){if(n=n==null?0:parseInt(n),isNaN(n))throw new RangeError("Invalid 'octaveOffset' value");typeof e!="string"&&(e="");let r=this.getNoteDetails(e);if(!r)throw new TypeError("Invalid note identifier");let s={C:0,D:2,E:4,F:5,G:7,A:9,B:11},o=(r.octave+1+n)*12;if(o+=s[r.name],r.accidental&&(r.accidental.startsWith("b")?o-=r.accidental.length:o+=r.accidental.length),o<0||o>127)throw new RangeError("Invalid octaveOffset value");return o}static getNoteDetails(e){Number.isInteger(e)&&(e=this.toNoteIdentifier(e));let n=e.match(/^([CDEFGAB])(#{0,2}|b{0,2})(-?\d+)$/i);if(!n)throw new TypeError("Invalid note identifier");let r=n[1].toUpperCase(),s=parseInt(n[3]),o=n[2].toLowerCase();return o=o===""?void 0:o,{accidental:o,identifier:r+(o||"")+s,name:r,octave:s}}static sanitizeChannels(e){let n;if(W.validation){if(e==="all")n=["all"];else if(e==="none")return[]}return Array.isArray(e)?n=e:n=[e],n.indexOf("all")>-1&&(n=O.MIDI_CHANNEL_NUMBERS),n.map(function(r){return parseInt(r)}).filter(function(r){return r>=1&&r<=16})}static toTimestamp(e){let n=!1,r=parseFloat(e);return isNaN(r)?!1:(typeof e=="string"&&e.substring(0,1)==="+"?r>=0&&(n=W.time+r):r>=0&&(n=r),n)}static guessNoteNumber(e,n){n=parseInt(n)||0;let r=!1;if(Number.isInteger(e)&&e>=0&&e<=127)r=parseInt(e);else if(parseInt(e)>=0&&parseInt(e)<=127)r=parseInt(e);else if(typeof e=="string"||e instanceof String)try{r=this.toNoteNumber(e.trim(),n)}catch{return!1}return r}static toNoteIdentifier(e,n){if(e=parseInt(e),isNaN(e)||e<0||e>127)throw new RangeError("Invalid note number");if(n=n==null?0:parseInt(n),isNaN(n))throw new RangeError("Invalid octaveOffset value");let r=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],s=Math.floor(e/12-1)+n;return r[e%12]+s.toString()}static buildNote(e,n={}){if(n.octaveOffset=parseInt(n.octaveOffset)||0,e instanceof Tn)return e;let r=this.guessNoteNumber(e,n.octaveOffset);if(r===!1)throw new TypeError(`The input could not be parsed as a note (${e})`);return n.octaveOffset=void 0,new Tn(r,n)}static buildNoteArray(e,n={}){let r=[];return Array.isArray(e)||(e=[e]),e.forEach(s=>{r.push(this.buildNote(s,n))}),r}static from7bitToFloat(e){return e===1/0&&(e=127),e=parseInt(e)||0,Math.min(Math.max(e/127,0),1)}static fromFloatTo7Bit(e){return e===1/0&&(e=1),e=parseFloat(e)||0,Math.min(Math.max(Math.round(e*127),0),127)}static fromMsbLsbToFloat(e,n=0){W.validation&&(e=Math.min(Math.max(parseInt(e)||0,0),127),n=Math.min(Math.max(parseInt(n)||0,0),127));let r=((e<<7)+n)/16383;return Math.min(Math.max(r,0),1)}static fromFloatToMsbLsb(e){W.validation&&(e=Math.min(Math.max(parseFloat(e)||0,0),1));let n=Math.round(e*16383);return{msb:n>>7,lsb:n&127}}static offsetNumber(e,n=0,r=0){if(W.validation){if(e=parseInt(e),isNaN(e))throw new Error("Invalid note number");n=parseInt(n)||0,r=parseInt(r)||0}return Math.min(Math.max(e+n*12+r,0),127)}static getPropertyByValue(e,n){return Object.keys(e).find(r=>e[r]===n)}static getCcNameByNumber(e){if(!(W.validation&&(e=parseInt(e),!(e>=0&&e<=127))))return O.CONTROL_CHANGE_MESSAGES[e].name}static getCcNumberByName(e){let n=O.CONTROL_CHANGE_MESSAGES.find(r=>r.name===e);return n?n.number:O.MIDI_CONTROL_CHANGE_MESSAGES[e]}static getChannelModeByNumber(e){if(!(e>=120&&e<=127))return!1;for(let n in O.CHANNEL_MODE_MESSAGES)if(O.CHANNEL_MODE_MESSAGES.hasOwnProperty(n)&&e===O.CHANNEL_MODE_MESSAGES[n])return n;return!1}static get isNode(){return typeof process<"u"&&process.versions!=null&&process.versions.node!=null}static get isBrowser(){return typeof window<"u"&&typeof window.document<"u"}};ml=class extends cr{constructor(e,n){super(),this._output=e,this._number=n,this._octaveOffset=0}destroy(){this._output=null,this._number=null,this._octaveOffset=0,this.removeListener()}send(e,n={time:0}){return this.output.send(e,n),this}sendKeyAftertouch(e,n,r={}){if(W.validation){if(r.useRawValue&&(r.rawValue=r.useRawValue),isNaN(parseFloat(n)))throw new RangeError("Invalid key aftertouch value.");if(r.rawValue){if(!(n>=0&&n<=127&&Number.isInteger(n)))throw new RangeError("Key aftertouch raw value must be an integer between 0 and 127.")}else if(!(n>=0&&n<=1))throw new RangeError("Key aftertouch value must be a float between 0 and 1.")}r.rawValue||(n=F.fromFloatTo7Bit(n));let s=W.octaveOffset+this.output.octaveOffset+this.octaveOffset;return Array.isArray(e)||(e=[e]),F.buildNoteArray(e).forEach(o=>{this.send([(O.CHANNEL_MESSAGES.keyaftertouch<<4)+(this.number-1),o.getOffsetNumber(s),n],{time:F.toTimestamp(r.time)})}),this}sendControlChange(e,n,r={}){if(typeof e=="string"&&(e=F.getCcNumberByName(e)),Array.isArray(n)||(n=[n]),W.validation){if(e===void 0)throw new TypeError("Control change must be identified with a valid name or an integer between 0 and 127.");if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new TypeError("Control change number must be an integer between 0 and 127.");if(n=n.map(s=>{let o=Math.min(Math.max(parseInt(s),0),127);if(isNaN(o))throw new TypeError("Values must be integers between 0 and 127");return o}),n.length===2&&e>=32)throw new TypeError("To use a value array, the controller must be between 0 and 31")}return n.forEach((s,o)=>{this.send([(O.CHANNEL_MESSAGES.controlchange<<4)+(this.number-1),e+o*32,n[o]],{time:F.toTimestamp(r.time)})}),this}_selectNonRegisteredParameter(e,n={}){return this.sendControlChange(99,e[0],n),this.sendControlChange(98,e[1],n),this}_deselectRegisteredParameter(e={}){return this.sendControlChange(101,127,e),this.sendControlChange(100,127,e),this}_deselectNonRegisteredParameter(e={}){return this.sendControlChange(101,127,e),this.sendControlChange(100,127,e),this}_selectRegisteredParameter(e,n={}){return this.sendControlChange(101,e[0],n),this.sendControlChange(100,e[1],n),this}_setCurrentParameter(e,n={}){return e=[].concat(e),this.sendControlChange(6,e[0],n),e.length<2?this:(this.sendControlChange(38,e[1],n),this)}sendRpnDecrement(e,n={}){if(Array.isArray(e)||(e=O.REGISTERED_PARAMETERS[e]),W.validation){if(e===void 0)throw new TypeError("The specified registered parameter is invalid.");let r=!1;if(Object.getOwnPropertyNames(O.REGISTERED_PARAMETERS).forEach(s=>{O.REGISTERED_PARAMETERS[s][0]===e[0]&&O.REGISTERED_PARAMETERS[s][1]===e[1]&&(r=!0)}),!r)throw new TypeError("The specified registered parameter is invalid.")}return this._selectRegisteredParameter(e,n),this.sendControlChange(97,0,n),this._deselectRegisteredParameter(n),this}sendRpnIncrement(e,n={}){if(Array.isArray(e)||(e=O.REGISTERED_PARAMETERS[e]),W.validation){if(e===void 0)throw new TypeError("The specified registered parameter is invalid.");let r=!1;if(Object.getOwnPropertyNames(O.REGISTERED_PARAMETERS).forEach(s=>{O.REGISTERED_PARAMETERS[s][0]===e[0]&&O.REGISTERED_PARAMETERS[s][1]===e[1]&&(r=!0)}),!r)throw new TypeError("The specified registered parameter is invalid.")}return this._selectRegisteredParameter(e,n),this.sendControlChange(96,0,n),this._deselectRegisteredParameter(n),this}playNote(e,n={}){this.sendNoteOn(e,n);let r=Array.isArray(e)?e:[e];for(let s of r)if(parseInt(s.duration)>0){let o={time:(F.toTimestamp(n.time)||W.time)+parseInt(s.duration),release:s.release,rawRelease:s.rawRelease};this.sendNoteOff(s,o)}else if(parseInt(n.duration)>0){let o={time:(F.toTimestamp(n.time)||W.time)+parseInt(n.duration),release:n.release,rawRelease:n.rawRelease};this.sendNoteOff(s,o)}return this}sendNoteOff(e,n={}){if(W.validation){if(n.rawRelease!=null&&!(n.rawRelease>=0&&n.rawRelease<=127))throw new RangeError("The 'rawRelease' option must be an integer between 0 and 127");if(n.release!=null&&!(n.release>=0&&n.release<=1))throw new RangeError("The 'release' option must be an number between 0 and 1");n.rawVelocity&&(n.rawRelease=n.velocity,console.warn("The 'rawVelocity' option is deprecated. Use 'rawRelease' instead.")),n.velocity&&(n.release=n.velocity,console.warn("The 'velocity' option is deprecated. Use 'attack' instead."))}let r=64;n.rawRelease!=null?r=n.rawRelease:isNaN(n.release)||(r=Math.round(n.release*127));let s=W.octaveOffset+this.output.octaveOffset+this.octaveOffset;return F.buildNoteArray(e,{rawRelease:parseInt(r)}).forEach(o=>{this.send([(O.CHANNEL_MESSAGES.noteoff<<4)+(this.number-1),o.getOffsetNumber(s),o.rawRelease],{time:F.toTimestamp(n.time)})}),this}stopNote(e,n={}){return this.sendNoteOff(e,n)}sendNoteOn(e,n={}){if(W.validation){if(n.rawAttack!=null&&!(n.rawAttack>=0&&n.rawAttack<=127))throw new RangeError("The 'rawAttack' option must be an integer between 0 and 127");if(n.attack!=null&&!(n.attack>=0&&n.attack<=1))throw new RangeError("The 'attack' option must be an number between 0 and 1");n.rawVelocity&&(n.rawAttack=n.velocity,n.rawRelease=n.release,console.warn("The 'rawVelocity' option is deprecated. Use 'rawAttack' or 'rawRelease'.")),n.velocity&&(n.attack=n.velocity,console.warn("The 'velocity' option is deprecated. Use 'attack' instead."))}let r=64;n.rawAttack!=null?r=n.rawAttack:isNaN(n.attack)||(r=Math.round(n.attack*127));let s=W.octaveOffset+this.output.octaveOffset+this.octaveOffset;return F.buildNoteArray(e,{rawAttack:r}).forEach(o=>{this.send([(O.CHANNEL_MESSAGES.noteon<<4)+(this.number-1),o.getOffsetNumber(s),o.rawAttack],{time:F.toTimestamp(n.time)})}),this}sendChannelMode(e,n=0,r={}){if(typeof e=="string"&&(e=O.CHANNEL_MODE_MESSAGES[e]),W.validation){if(e===void 0)throw new TypeError("Invalid channel mode message name or number.");if(isNaN(e)||!(e>=120&&e<=127))throw new TypeError("Invalid channel mode message number.");if(isNaN(parseInt(n))||n<0||n>127)throw new RangeError("Value must be an integer between 0 and 127.")}return this.send([(O.CHANNEL_MESSAGES.controlchange<<4)+(this.number-1),e,n],{time:F.toTimestamp(r.time)}),this}sendOmniMode(e,n={}){return e===void 0||e?this.sendChannelMode("omnimodeon",0,n):this.sendChannelMode("omnimodeoff",0,n),this}sendChannelAftertouch(e,n={}){if(W.validation){if(isNaN(parseFloat(e)))throw new RangeError("Invalid channel aftertouch value.");if(n.rawValue){if(!(e>=0&&e<=127&&Number.isInteger(e)))throw new RangeError("Channel aftertouch raw value must be an integer between 0 and 127.")}else if(!(e>=0&&e<=1))throw new RangeError("Channel aftertouch value must be a float between 0 and 1.")}return n.rawValue||(e=F.fromFloatTo7Bit(e)),this.send([(O.CHANNEL_MESSAGES.channelaftertouch<<4)+(this.number-1),Math.round(e)],{time:F.toTimestamp(n.time)}),this}sendMasterTuning(e,n={}){if(e=parseFloat(e)||0,W.validation&&!(e>-65&&e<64))throw new RangeError("The value must be a decimal number larger than -65 and smaller than 64.");let r=Math.floor(e)+64,s=e-Math.floor(e);s=Math.round((s+1)/2*16383);let o=s>>7&127,a=s&127;return this.sendRpnValue("channelcoarsetuning",r,n),this.sendRpnValue("channelfinetuning",[o,a],n),this}sendModulationRange(e,n,r={}){if(W.validation){if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new RangeError("The semitones value must be an integer between 0 and 127.");if(n!=null&&(!Number.isInteger(n)||!(n>=0&&n<=127)))throw new RangeError("If specified, the cents value must be an integer between 0 and 127.")}return n>=0&&n<=127||(n=0),this.sendRpnValue("modulationrange",[e,n],r),this}sendNrpnValue(e,n,r={}){if(n=[].concat(n),W.validation){if(!Array.isArray(e)||!Number.isInteger(e[0])||!Number.isInteger(e[1]))throw new TypeError("The specified NRPN is invalid.");if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The first byte of the NRPN must be between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The second byte of the NRPN must be between 0 and 127.");n.forEach(s=>{if(!(s>=0&&s<=127))throw new RangeError("The data bytes of the NRPN must be between 0 and 127.")})}return this._selectNonRegisteredParameter(e,r),this._setCurrentParameter(n,r),this._deselectNonRegisteredParameter(r),this}sendPitchBend(e,n={}){if(W.validation)if(n.rawValue&&Array.isArray(e)){if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The pitch bend MSB must be an integer between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The pitch bend LSB must be an integer between 0 and 127.")}else if(n.rawValue&&!Array.isArray(e)){if(!(e>=0&&e<=127))throw new RangeError("The pitch bend MSB must be an integer between 0 and 127.")}else{if(isNaN(e)||e===null)throw new RangeError("Invalid pitch bend value.");if(!(e>=-1&&e<=1))throw new RangeError("The pitch bend value must be a float between -1 and 1.")}let r=0,s=0;if(n.rawValue&&Array.isArray(e))r=e[0],s=e[1];else if(n.rawValue&&!Array.isArray(e))r=e;else{let o=F.fromFloatToMsbLsb((e+1)/2);r=o.msb,s=o.lsb}return this.send([(O.CHANNEL_MESSAGES.pitchbend<<4)+(this.number-1),s,r],{time:F.toTimestamp(n.time)}),this}sendPitchBendRange(e,n,r={}){if(W.validation){if(!Number.isInteger(e)||!(e>=0&&e<=127))throw new RangeError("The semitones value must be an integer between 0 and 127.");if(!Number.isInteger(n)||!(n>=0&&n<=127))throw new RangeError("The cents value must be an integer between 0 and 127.")}return this.sendRpnValue("pitchbendrange",[e,n],r),this}sendProgramChange(e,n={}){if(e=parseInt(e)||0,W.validation&&!(e>=0&&e<=127))throw new RangeError("The program number must be between 0 and 127.");return this.send([(O.CHANNEL_MESSAGES.programchange<<4)+(this.number-1),e],{time:F.toTimestamp(n.time)}),this}sendRpnValue(e,n,r={}){if(Array.isArray(e)||(e=O.REGISTERED_PARAMETERS[e]),W.validation){if(!Number.isInteger(e[0])||!Number.isInteger(e[1]))throw new TypeError("The specified NRPN is invalid.");if(!(e[0]>=0&&e[0]<=127))throw new RangeError("The first byte of the RPN must be between 0 and 127.");if(!(e[1]>=0&&e[1]<=127))throw new RangeError("The second byte of the RPN must be between 0 and 127.");[].concat(n).forEach(s=>{if(!(s>=0&&s<=127))throw new RangeError("The data bytes of the RPN must be between 0 and 127.")})}return this._selectRegisteredParameter(e,r),this._setCurrentParameter(n,r),this._deselectRegisteredParameter(r),this}sendTuningBank(e,n={}){if(W.validation&&(!Number.isInteger(e)||!(e>=0&&e<=127)))throw new RangeError("The tuning bank number must be between 0 and 127.");return this.sendRpnValue("tuningbank",e,n),this}sendTuningProgram(e,n={}){if(W.validation&&(!Number.isInteger(e)||!(e>=0&&e<=127)))throw new RangeError("The tuning program number must be between 0 and 127.");return this.sendRpnValue("tuningprogram",e,n),this}sendLocalControl(e,n={}){return e?this.sendChannelMode("localcontrol",127,n):this.sendChannelMode("localcontrol",0,n)}sendAllNotesOff(e={}){return this.sendChannelMode("allnotesoff",0,e)}sendAllSoundOff(e={}){return this.sendChannelMode("allsoundoff",0,e)}sendResetAllControllers(e={}){return this.sendChannelMode("resetallcontrollers",0,e)}sendPolyphonicMode(e,n={}){return e==="mono"?this.sendChannelMode("monomodeon",0,n):this.sendChannelMode("polymodeon",0,n)}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get output(){return this._output}get number(){return this._number}};qs=class extends cr{constructor(e){super(),this._midiOutput=e,this._octaveOffset=0,this.channels=[];for(let n=1;n<=16;n++)this.channels[n]=new ml(this,n);this._midiOutput.onstatechange=this._onStateChange.bind(this)}async destroy(){this.removeListener(),this.channels.forEach(e=>e.destroy()),this.channels=[],this._midiOutput&&(this._midiOutput.onstatechange=null),await this.close(),this._midiOutput=null}_onStateChange(e){let n={timestamp:W.time};e.port.connection==="open"?(n.type="opened",n.target=this,n.port=n.target,this.emit("opened",n)):e.port.connection==="closed"&&e.port.state==="connected"?(n.type="closed",n.target=this,n.port=n.target,this.emit("closed",n)):e.port.connection==="closed"&&e.port.state==="disconnected"?(n.type="disconnected",n.port={connection:e.port.connection,id:e.port.id,manufacturer:e.port.manufacturer,name:e.port.name,state:e.port.state,type:e.port.type},this.emit("disconnected",n)):e.port.connection==="pending"&&e.port.state==="disconnected"||console.warn("This statechange event was not caught:",e.port.connection,e.port.state)}async open(){try{return await this._midiOutput.open(),Promise.resolve(this)}catch(e){return Promise.reject(e)}}async close(){this._midiOutput?await this._midiOutput.close():await Promise.resolve()}send(e,n={time:0},r=0){if(e instanceof ta&&(e=F.isNode?e.data:e.rawData),e instanceof Uint8Array&&F.isNode&&(e=Array.from(e)),W.validation){if(!Array.isArray(e)&&!(e instanceof Uint8Array)&&(e=[e],Array.isArray(n)&&(e=e.concat(n)),n=isNaN(r)?{time:0}:{time:r}),!(parseInt(e[0])>=128&&parseInt(e[0])<=255))throw new RangeError("The first byte (status) must be an integer between 128 and 255.");e.slice(1).forEach(s=>{if(s=parseInt(s),!(s>=0&&s<=255))throw new RangeError("Data bytes must be integers between 0 and 255.")}),n||(n={time:0})}return this._midiOutput.send(e,F.toTimestamp(n.time)),this}sendSysex(e,n=[],r={}){if(e=[].concat(e),n instanceof Uint8Array){let s=new Uint8Array(1+e.length+n.length+1);s[0]=O.SYSTEM_MESSAGES.sysex,s.set(Uint8Array.from(e),1),s.set(n,1+e.length),s[s.length-1]=O.SYSTEM_MESSAGES.sysexend,this.send(s,{time:r.time})}else{let s=e.concat(n,O.SYSTEM_MESSAGES.sysexend);this.send([O.SYSTEM_MESSAGES.sysex].concat(s),{time:r.time})}return this}clear(){return this._midiOutput.clear?this._midiOutput.clear():W.validation&&console.warn("The 'clear()' method has not yet been implemented in your environment."),this}sendTimecodeQuarterFrame(e,n={}){if(W.validation&&(e=parseInt(e),isNaN(e)||!(e>=0&&e<=127)))throw new RangeError("The value must be an integer between 0 and 127.");return this.send([O.SYSTEM_MESSAGES.timecode,e],{time:n.time}),this}sendSongPosition(e=0,n={}){e=Math.floor(e)||0;var r=e>>7&127,s=e&127;return this.send([O.SYSTEM_MESSAGES.songposition,r,s],{time:n.time}),this}sendSongSelect(e=0,n={}){if(W.validation&&(e=parseInt(e),isNaN(e)||!(e>=0&&e<=127)))throw new RangeError("The program value must be between 0 and 127");return this.send([O.SYSTEM_MESSAGES.songselect,e],{time:n.time}),this}sendTuneRequest(e={}){return this.send([O.SYSTEM_MESSAGES.tunerequest],{time:e.time}),this}sendClock(e={}){return this.send([O.SYSTEM_MESSAGES.clock],{time:e.time}),this}sendStart(e={}){return this.send([O.SYSTEM_MESSAGES.start],{time:e.time}),this}sendContinue(e={}){return this.send([O.SYSTEM_MESSAGES.continue],{time:e.time}),this}sendStop(e={}){return this.send([O.SYSTEM_MESSAGES.stop],{time:e.time}),this}sendActiveSensing(e={}){return this.send([O.SYSTEM_MESSAGES.activesensing],{time:e.time}),this}sendReset(e={}){return this.send([O.SYSTEM_MESSAGES.reset],{time:e.time}),this}sendTuningRequest(e={}){return W.validation&&console.warn("The sendTuningRequest() method has been deprecated. Use sendTuningRequest() instead."),this.sendTuneRequest(e)}sendKeyAftertouch(e,n,r={}){return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendKeyAftertouch(e,n,r)}),this}sendControlChange(e,n,r={},s={}){if(W.validation&&(Array.isArray(r)||Number.isInteger(r)||r==="all")){let o=r;r=s,r.channels=o,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)}return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(o=>{this.channels[o].sendControlChange(e,n,r)}),this}sendPitchBendRange(e=0,n=0,r={}){return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendPitchBendRange(e,n,r)}),this}setPitchBendRange(e=0,n=0,r="all",s={}){return W.validation&&(console.warn("The setPitchBendRange() method is deprecated. Use sendPitchBendRange() instead."),s.channels=r,s.channels==="all"&&(s.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendPitchBendRange(e,n,s)}sendRpnValue(e,n,r={}){return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendRpnValue(e,n,r)}),this}setRegisteredParameter(e,n=[],r="all",s={}){return W.validation&&(console.warn("The setRegisteredParameter() method is deprecated. Use sendRpnValue() instead."),s.channels=r,s.channels==="all"&&(s.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendRpnValue(e,n,s)}sendChannelAftertouch(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendChannelAftertouch(e,n)}),this}sendPitchBend(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendPitchBend(e,n)}),this}sendProgramChange(e=0,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendProgramChange(e,n)}),this}sendModulationRange(e,n,r={}){return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendModulationRange(e,n,r)}),this}setModulationRange(e=0,n=0,r="all",s={}){return W.validation&&(console.warn("The setModulationRange() method is deprecated. Use sendModulationRange() instead."),s.channels=r,s.channels==="all"&&(s.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendModulationRange(e,n,s)}sendMasterTuning(e,n={}){return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendMasterTuning(e,n)}),this}setMasterTuning(e,n={},r={}){return W.validation&&(console.warn("The setMasterTuning() method is deprecated. Use sendMasterTuning() instead."),r.channels=n,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendMasterTuning(e,r)}sendTuningProgram(e,n={}){return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendTuningProgram(e,n)}),this}setTuningProgram(e,n="all",r={}){return W.validation&&(console.warn("The setTuningProgram() method is deprecated. Use sendTuningProgram() instead."),r.channels=n,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendTuningProgram(e,r)}sendTuningBank(e=0,n={}){return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendTuningBank(e,n)}),this}setTuningBank(e,n="all",r={}){return W.validation&&(console.warn("The setTuningBank() method is deprecated. Use sendTuningBank() instead."),r.channels=n,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendTuningBank(e,r)}sendChannelMode(e,n=0,r={},s={}){if(W.validation&&(Array.isArray(r)||Number.isInteger(r)||r==="all")){let o=r;r=s,r.channels=o,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)}return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(o=>{this.channels[o].sendChannelMode(e,n,r)}),this}sendAllSoundOff(e={}){return e.channels==null&&(e.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(e.channels).forEach(n=>{this.channels[n].sendAllSoundOff(e)}),this}sendAllNotesOff(e={}){return e.channels==null&&(e.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(e.channels).forEach(n=>{this.channels[n].sendAllNotesOff(e)}),this}sendResetAllControllers(e={},n={}){if(W.validation&&(Array.isArray(e)||Number.isInteger(e)||e==="all")){let r=e;e=n,e.channels=r,e.channels==="all"&&(e.channels=O.MIDI_CHANNEL_NUMBERS)}return e.channels==null&&(e.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(e.channels).forEach(r=>{this.channels[r].sendResetAllControllers(e)}),this}sendPolyphonicMode(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendPolyphonicMode(e,n)}),this}sendLocalControl(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendLocalControl(e,n)}),this}sendOmniMode(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendOmniMode(e,n)}),this}sendNrpnValue(e,n,r={}){return r.channels==null&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].sendNrpnValue(e,n,r)}),this}setNonRegisteredParameter(e,n=[],r="all",s={}){return W.validation&&(console.warn("The setNonRegisteredParameter() method is deprecated. Use sendNrpnValue() instead."),s.channels=r,s.channels==="all"&&(s.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendNrpnValue(e,n,s)}sendRpnIncrement(e,n={}){return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendRpnIncrement(e,n)}),this}incrementRegisteredParameter(e,n="all",r={}){return W.validation&&(console.warn("The incrementRegisteredParameter() method is deprecated. Use sendRpnIncrement() instead."),r.channels=n,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendRpnIncrement(e,r)}sendRpnDecrement(e,n={}){return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(r=>{this.channels[r].sendRpnDecrement(e,n)}),this}decrementRegisteredParameter(e,n="all",r={}){return W.validation&&(console.warn("The decrementRegisteredParameter() method is deprecated. Use sendRpnDecrement() instead."),r.channels=n,r.channels==="all"&&(r.channels=O.MIDI_CHANNEL_NUMBERS)),this.sendRpnDecrement(e,r)}sendNoteOff(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendNoteOff(e,n)}),this}stopNote(e,n){return this.sendNoteOff(e,n)}playNote(e,n={},r={}){if(W.validation&&(n.rawVelocity&&console.warn("The 'rawVelocity' option is deprecated. Use 'rawAttack' instead."),n.velocity&&console.warn("The 'velocity' option is deprecated. Use 'velocity' instead."),Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].playNote(e,n)}),this}sendNoteOn(e,n={},r={}){if(W.validation&&(Array.isArray(n)||Number.isInteger(n)||n==="all")){let s=n;n=r,n.channels=s,n.channels==="all"&&(n.channels=O.MIDI_CHANNEL_NUMBERS)}return n.channels==null&&(n.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(n.channels).forEach(s=>{this.channels[s].sendNoteOn(e,n)}),this}get name(){return this._midiOutput.name}get id(){return this._midiOutput.id}get connection(){return this._midiOutput.connection}get manufacturer(){return this._midiOutput.manufacturer}get state(){return this._midiOutput.state}get type(){return this._midiOutput.type}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}};ea=class{constructor(e=[],n={}){this.destinations=[],this.types=[...Object.keys(O.SYSTEM_MESSAGES),...Object.keys(O.CHANNEL_MESSAGES)],this.channels=O.MIDI_CHANNEL_NUMBERS,this.suspended=!1,Array.isArray(e)||(e=[e]),n.types&&!Array.isArray(n.types)&&(n.types=[n.types]),n.channels&&!Array.isArray(n.channels)&&(n.channels=[n.channels]),W.validation&&(e.forEach(r=>{if(!(r instanceof qs))throw new TypeError("Destinations must be of type 'Output'.")}),n.types!==void 0&&n.types.forEach(r=>{if(!O.SYSTEM_MESSAGES.hasOwnProperty(r)&&!O.CHANNEL_MESSAGES.hasOwnProperty(r))throw new TypeError("Type must be a valid message type.")}),n.channels!==void 0&&n.channels.forEach(r=>{if(!O.MIDI_CHANNEL_NUMBERS.includes(r))throw new TypeError("MIDI channel must be between 1 and 16.")})),this.destinations=e,n.types&&(this.types=n.types),n.channels&&(this.channels=n.channels)}forward(e){this.suspended||this.types.includes(e.type)&&(e.channel&&!this.channels.includes(e.channel)||this.destinations.forEach(n=>{W.validation&&!(n instanceof qs)||n.send(e)}))}};hl=class extends cr{constructor(e,n){super(),this._input=e,this._number=n,this._octaveOffset=0,this._nrpnBuffer=[],this._rpnBuffer=[],this.parameterNumberEventsEnabled=!0,this.notesState=new Array(128).fill(!1)}destroy(){this._input=null,this._number=null,this._octaveOffset=0,this._nrpnBuffer=[],this.notesState=new Array(128).fill(!1),this.parameterNumberEventsEnabled=!1,this.removeListener()}_processMidiMessageEvent(e){let n=Object.assign({},e);n.port=this.input,n.target=this,n.type="midimessage",this.emit(n.type,n),this._parseEventForStandardMessages(n)}_parseEventForStandardMessages(e){let n=Object.assign({},e);n.type=n.message.type||"unknownmessage";let r=e.message.dataBytes[0],s=e.message.dataBytes[1];if(n.type==="noteoff"||n.type==="noteon"&&s===0)this.notesState[r]=!1,n.type="noteoff",n.note=new Tn(F.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+W.octaveOffset),{rawAttack:0,rawRelease:s}),n.value=F.from7bitToFloat(s),n.rawValue=s,n.velocity=n.note.release,n.rawVelocity=n.note.rawRelease;else if(n.type==="noteon")this.notesState[r]=!0,n.note=new Tn(F.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+W.octaveOffset),{rawAttack:s}),n.value=F.from7bitToFloat(s),n.rawValue=s,n.velocity=n.note.attack,n.rawVelocity=n.note.rawAttack;else if(n.type==="keyaftertouch")n.note=new Tn(F.offsetNumber(r,this.octaveOffset+this.input.octaveOffset+W.octaveOffset)),n.value=F.from7bitToFloat(s),n.rawValue=s,n.identifier=n.note.identifier,n.key=n.note.number,n.rawKey=r;else if(n.type==="controlchange"){n.controller={number:r,name:O.CONTROL_CHANGE_MESSAGES[r].name,description:O.CONTROL_CHANGE_MESSAGES[r].description,position:O.CONTROL_CHANGE_MESSAGES[r].position},n.subtype=n.controller.name||"controller"+r,n.value=F.from7bitToFloat(s),n.rawValue=s;let o=Object.assign({},n);o.type=`${n.type}-controller${r}`,delete o.subtype,this.emit(o.type,o);let a=Object.assign({},n);a.type=`${n.type}-`+O.CONTROL_CHANGE_MESSAGES[r].name,delete a.subtype,a.type.indexOf("controller")!==0&&this.emit(a.type,a),n.message.dataBytes[0]>=120&&this._parseChannelModeMessage(n),this.parameterNumberEventsEnabled&&this._isRpnOrNrpnController(n.message.dataBytes[0])&&this._parseEventForParameterNumber(n)}else n.type==="programchange"?(n.value=r,n.rawValue=n.value):n.type==="channelaftertouch"?(n.value=F.from7bitToFloat(r),n.rawValue=r):n.type==="pitchbend"?(n.value=((s<<7)+r-8192)/8192,n.rawValue=(s<<7)+r):n.type="unknownmessage";this.emit(n.type,n)}_parseChannelModeMessage(e){let n=Object.assign({},e);n.type=n.controller.name,n.type==="localcontrol"&&(n.value=n.message.data[2]===127,n.rawValue=n.message.data[2]),n.type==="omnimodeon"?(n.type="omnimode",n.value=!0,n.rawValue=n.message.data[2]):n.type==="omnimodeoff"&&(n.type="omnimode",n.value=!1,n.rawValue=n.message.data[2]),n.type==="monomodeon"?(n.type="monomode",n.value=!0,n.rawValue=n.message.data[2]):n.type==="polymodeon"&&(n.type="monomode",n.value=!1,n.rawValue=n.message.data[2]),this.emit(n.type,n)}_parseEventForParameterNumber(e){let n=e.message.dataBytes[0],r=e.message.dataBytes[1];n===99||n===101?(this._nrpnBuffer=[],this._rpnBuffer=[],n===99?this._nrpnBuffer=[e.message]:r!==127&&(this._rpnBuffer=[e.message])):n===98||n===100?n===98?(this._rpnBuffer=[],this._nrpnBuffer.length===1?this._nrpnBuffer.push(e.message):this._nrpnBuffer=[]):(this._nrpnBuffer=[],this._rpnBuffer.length===1&&r!==127?this._rpnBuffer.push(e.message):this._rpnBuffer=[]):(n===6||n===38||n===96||n===97)&&(this._rpnBuffer.length===2?this._dispatchParameterNumberEvent("rpn",this._rpnBuffer[0].dataBytes[1],this._rpnBuffer[1].dataBytes[1],e):this._nrpnBuffer.length===2?this._dispatchParameterNumberEvent("nrpn",this._nrpnBuffer[0].dataBytes[1],this._nrpnBuffer[1].dataBytes[1],e):(this._nrpnBuffer=[],this._rpnBuffer=[]))}_isRpnOrNrpnController(e){return e===6||e===38||e===96||e===97||e===98||e===99||e===100||e===101}_dispatchParameterNumberEvent(e,n,r,s){e=e==="nrpn"?"nrpn":"rpn";let o={target:s.target,timestamp:s.timestamp,message:s.message,parameterMsb:n,parameterLsb:r,value:F.from7bitToFloat(s.message.dataBytes[1]),rawValue:s.message.dataBytes[1]};e==="rpn"?o.parameter=Object.keys(O.REGISTERED_PARAMETERS).find(l=>O.REGISTERED_PARAMETERS[l][0]===n&&O.REGISTERED_PARAMETERS[l][1]===r):o.parameter=(n<<7)+r;let a=O.CONTROL_CHANGE_MESSAGES[s.message.dataBytes[0]].name;o.type=`${e}-${a}`,this.emit(o.type,o);let i=Object.assign({},o);i.type==="nrpn-dataincrement"?i.type="nrpn-databuttonincrement":i.type==="nrpn-datadecrement"?i.type="nrpn-databuttondecrement":i.type==="rpn-dataincrement"?i.type="rpn-databuttonincrement":i.type==="rpn-datadecrement"&&(i.type="rpn-databuttondecrement"),this.emit(i.type,i),o.type=e,o.subtype=a,this.emit(o.type,o)}getChannelModeByNumber(e){return W.validation&&(console.warn("The 'getChannelModeByNumber()' method has been moved to the 'Utilities' class."),e=Math.floor(e)),F.getChannelModeByNumber(e)}getCcNameByNumber(e){if(W.validation&&(console.warn("The 'getCcNameByNumber()' method has been moved to the 'Utilities' class."),e=parseInt(e),!(e>=0&&e<=127)))throw new RangeError("Invalid control change number.");return F.getCcNameByNumber(e)}getNoteState(e){e instanceof Tn&&(e=e.identifier);let n=F.guessNoteNumber(e,W.octaveOffset+this.input.octaveOffset+this.octaveOffset);return this.notesState[n]}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get input(){return this._input}get number(){return this._number}get nrpnEventsEnabled(){return this.parameterNumberEventsEnabled}set nrpnEventsEnabled(e){this.validation&&(e=!!e),this.parameterNumberEventsEnabled=e}};ta=class{constructor(e){this.rawData=e,this.data=Array.from(this.rawData),this.statusByte=this.rawData[0],this.rawDataBytes=this.rawData.slice(1),this.dataBytes=this.data.slice(1),this.isChannelMessage=!1,this.isSystemMessage=!1,this.command=void 0,this.channel=void 0,this.manufacturerId=void 0,this.type=void 0,this.statusByte<240?(this.isChannelMessage=!0,this.command=this.statusByte>>4,this.channel=(this.statusByte&15)+1):(this.isSystemMessage=!0,this.command=this.statusByte),this.isChannelMessage?this.type=F.getPropertyByValue(O.CHANNEL_MESSAGES,this.command):this.isSystemMessage&&(this.type=F.getPropertyByValue(O.SYSTEM_MESSAGES,this.command)),this.statusByte===O.SYSTEM_MESSAGES.sysex&&(this.dataBytes[0]===0?(this.manufacturerId=this.dataBytes.slice(0,3),this.dataBytes=this.dataBytes.slice(3,this.rawDataBytes.length-1),this.rawDataBytes=this.rawDataBytes.slice(3,this.rawDataBytes.length-1)):(this.manufacturerId=[this.dataBytes[0]],this.dataBytes=this.dataBytes.slice(1,this.dataBytes.length-1),this.rawDataBytes=this.rawDataBytes.slice(1,this.rawDataBytes.length-1)))}};gl=class extends cr{constructor(e){super(),this._midiInput=e,this._octaveOffset=0,this.channels=[];for(let n=1;n<=16;n++)this.channels[n]=new hl(this,n);this._forwarders=[],this._midiInput.onstatechange=this._onStateChange.bind(this),this._midiInput.onmidimessage=this._onMidiMessage.bind(this)}async destroy(){this.removeListener(),this.channels.forEach(e=>e.destroy()),this.channels=[],this._forwarders=[],this._midiInput&&(this._midiInput.onstatechange=null,this._midiInput.onmidimessage=null),await this.close(),this._midiInput=null}_onStateChange(e){let n={timestamp:W.time,target:this,port:this};e.port.connection==="open"?(n.type="opened",this.emit("opened",n)):e.port.connection==="closed"&&e.port.state==="connected"?(n.type="closed",this.emit("closed",n)):e.port.connection==="closed"&&e.port.state==="disconnected"?(n.type="disconnected",n.port={connection:e.port.connection,id:e.port.id,manufacturer:e.port.manufacturer,name:e.port.name,state:e.port.state,type:e.port.type},this.emit("disconnected",n)):e.port.connection==="pending"&&e.port.state==="disconnected"||console.warn("This statechange event was not caught: ",e.port.connection,e.port.state)}_onMidiMessage(e){let n=new ta(e.data),r={port:this,target:this,message:n,timestamp:e.timeStamp,type:"midimessage",data:n.data,rawData:n.data,statusByte:n.data[0],dataBytes:n.dataBytes};this.emit("midimessage",r),n.isSystemMessage?this._parseEvent(r):n.isChannelMessage&&this.channels[n.channel]._processMidiMessageEvent(r),this._forwarders.forEach(s=>s.forward(n))}_parseEvent(e){let n=Object.assign({},e);n.type=n.message.type||"unknownmidimessage",n.type==="songselect"&&(n.song=e.data[1]+1,n.value=e.data[1],n.rawValue=n.value),this.emit(n.type,n)}async open(){try{await this._midiInput.open()}catch(e){return Promise.reject(e)}return Promise.resolve(this)}async close(){if(!this._midiInput)return Promise.resolve(this);try{await this._midiInput.close()}catch(e){return Promise.reject(e)}return Promise.resolve(this)}getChannelModeByNumber(){W.validation&&console.warn("The 'getChannelModeByNumber()' method has been moved to the 'Utilities' class.")}addListener(e,n,r={}){if(W.validation&&typeof r=="function"){let s=n!=null?[].concat(n):void 0;n=r,r={channels:s}}if(O.CHANNEL_EVENTS.includes(e)){r.channels===void 0&&(r.channels=O.MIDI_CHANNEL_NUMBERS);let s=[];return F.sanitizeChannels(r.channels).forEach(o=>{s.push(this.channels[o].addListener(e,n,r))}),s}else return super.addListener(e,n,r)}addOneTimeListener(e,n,r={}){return r.remaining=1,this.addListener(e,n,r)}on(e,n,r,s){return this.addListener(e,n,r,s)}hasListener(e,n,r={}){if(W.validation&&typeof r=="function"){let s=[].concat(n);n=r,r={channels:s}}return O.CHANNEL_EVENTS.includes(e)?(r.channels===void 0&&(r.channels=O.MIDI_CHANNEL_NUMBERS),F.sanitizeChannels(r.channels).every(s=>this.channels[s].hasListener(e,n))):super.hasListener(e,n)}removeListener(e,n,r={}){if(W.validation&&typeof r=="function"){let s=[].concat(n);n=r,r={channels:s}}if(r.channels===void 0&&(r.channels=O.MIDI_CHANNEL_NUMBERS),e==null)return F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s]&&this.channels[s].removeListener()}),super.removeListener();O.CHANNEL_EVENTS.includes(e)?F.sanitizeChannels(r.channels).forEach(s=>{this.channels[s].removeListener(e,n,r)}):super.removeListener(e,n,r)}addForwarder(e,n={}){let r;return e instanceof ea?r=e:r=new ea(e,n),this._forwarders.push(r),r}removeForwarder(e){this._forwarders=this._forwarders.filter(n=>n!==e)}hasForwarder(e){return this._forwarders.includes(e)}get name(){return this._midiInput.name}get id(){return this._midiInput.id}get connection(){return this._midiInput.connection}get manufacturer(){return this._midiInput.manufacturer}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get state(){return this._midiInput.state}get type(){return this._midiInput.type}get nrpnEventsEnabled(){return W.validation&&console.warn("The 'nrpnEventsEnabled' property has been moved to the 'InputChannel' class."),!1}};Xu=class extends cr{constructor(){super(),this.defaults={note:{attack:F.from7bitToFloat(64),release:F.from7bitToFloat(64),duration:1/0}},this.interface=null,this.validation=!0,this._inputs=[],this._disconnectedInputs=[],this._outputs=[],this._disconnectedOutputs=[],this._stateChangeQueue=[],this._octaveOffset=0}async enable(e={},n=!1){if(F.isNode)try{window.navigator}catch{let i=await Object.getPrototypeOf(async function(){}).constructor(`
        let jzz = await import("jzz");
        return jzz.default;
        `)();global.navigator||(global.navigator={}),Object.assign(global.navigator,i)}if(this.validation=e.validation!==!1,this.validation&&(typeof e=="function"&&(e={callback:e,sysex:n}),n&&(e.sysex=!0)),this.enabled)return typeof e.callback=="function"&&e.callback(),Promise.resolve();let r={timestamp:this.time,target:this,type:"error",error:void 0},s={timestamp:this.time,target:this,type:"midiaccessgranted"},o={timestamp:this.time,target:this,type:"enabled"};try{typeof e.requestMIDIAccessFunction=="function"?this.interface=await e.requestMIDIAccessFunction({sysex:e.sysex,software:e.software}):this.interface=await navigator.requestMIDIAccess({sysex:e.sysex,software:e.software})}catch(a){return r.error=a,this.emit("error",r),typeof e.callback=="function"&&e.callback(a),Promise.reject(a)}this.emit("midiaccessgranted",s),this.interface.onstatechange=this._onInterfaceStateChange.bind(this);try{await this._updateInputsAndOutputs()}catch(a){return r.error=a,this.emit("error",r),typeof e.callback=="function"&&e.callback(a),Promise.reject(a)}return this.emit("enabled",o),typeof e.callback=="function"&&e.callback(),Promise.resolve(this)}async disable(){return this.interface&&(this.interface.onstatechange=void 0),this._destroyInputsAndOutputs().then(()=>{navigator&&typeof navigator.close=="function"&&navigator.close(),this.interface=null;let e={timestamp:this.time,target:this,type:"disabled"};this.emit("disabled",e),this.removeListener()})}getInputById(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return}if(n.disconnected){for(let r=0;r<this._disconnectedInputs.length;r++)if(this._disconnectedInputs[r]._midiInput&&this._disconnectedInputs[r].id===e.toString())return this._disconnectedInputs[r]}else for(let r=0;r<this.inputs.length;r++)if(this.inputs[r]._midiInput&&this.inputs[r].id===e.toString())return this.inputs[r]}getInputByName(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return;e=e.toString()}if(n.disconnected){for(let r=0;r<this._disconnectedInputs.length;r++)if(~this._disconnectedInputs[r].name.indexOf(e))return this._disconnectedInputs[r]}else for(let r=0;r<this.inputs.length;r++)if(~this.inputs[r].name.indexOf(e))return this.inputs[r]}getOutputByName(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return;e=e.toString()}if(n.disconnected){for(let r=0;r<this._disconnectedOutputs.length;r++)if(~this._disconnectedOutputs[r].name.indexOf(e))return this._disconnectedOutputs[r]}else for(let r=0;r<this.outputs.length;r++)if(~this.outputs[r].name.indexOf(e))return this.outputs[r]}getOutputById(e,n={disconnected:!1}){if(this.validation){if(!this.enabled)throw new Error("WebMidi is not enabled.");if(!e)return}if(n.disconnected){for(let r=0;r<this._disconnectedOutputs.length;r++)if(this._disconnectedOutputs[r]._midiOutput&&this._disconnectedOutputs[r].id===e.toString())return this._disconnectedOutputs[r]}else for(let r=0;r<this.outputs.length;r++)if(this.outputs[r]._midiOutput&&this.outputs[r].id===e.toString())return this.outputs[r]}noteNameToNumber(e){return this.validation&&console.warn("The noteNameToNumber() method is deprecated. Use Utilities.toNoteNumber() instead."),F.toNoteNumber(e,this.octaveOffset)}getOctave(e){return this.validation&&(console.warn("The getOctave()is deprecated. Use Utilities.getNoteDetails() instead"),e=parseInt(e)),!isNaN(e)&&e>=0&&e<=127?F.getNoteDetails(F.offsetNumber(e,this.octaveOffset)).octave:!1}sanitizeChannels(e){return this.validation&&console.warn("The sanitizeChannels() method has been moved to the utilities class."),F.sanitizeChannels(e)}toMIDIChannels(e){return this.validation&&console.warn("The toMIDIChannels() method has been deprecated. Use Utilities.sanitizeChannels() instead."),F.sanitizeChannels(e)}guessNoteNumber(e){return this.validation&&console.warn("The guessNoteNumber() method has been deprecated. Use Utilities.guessNoteNumber() instead."),F.guessNoteNumber(e,this.octaveOffset)}getValidNoteArray(e,n={}){return this.validation&&console.warn("The getValidNoteArray() method has been moved to the Utilities.buildNoteArray()"),F.buildNoteArray(e,n)}convertToTimestamp(e){return this.validation&&console.warn("The convertToTimestamp() method has been moved to Utilities.toTimestamp()."),F.toTimestamp(e)}async _destroyInputsAndOutputs(){let e=[];return this.inputs.forEach(n=>e.push(n.destroy())),this.outputs.forEach(n=>e.push(n.destroy())),Promise.all(e).then(()=>{this._inputs=[],this._outputs=[]})}_onInterfaceStateChange(e){if(!this.enabled)return;this._updateInputsAndOutputs();let n={timestamp:e.timeStamp,type:e.port.state,target:this};if(e.port.state==="connected"&&e.port.connection==="open"){e.port.type==="output"?n.port=this.getOutputById(e.port.id):e.port.type==="input"&&(n.port=this.getInputById(e.port.id)),this.emit(e.port.state,n);let r=Object.assign({},n);r.type="portschanged",this.emit(r.type,r)}else if(e.port.state==="disconnected"&&e.port.connection==="pending"){e.port.type==="input"?n.port=this.getInputById(e.port.id,{disconnected:!0}):e.port.type==="output"&&(n.port=this.getOutputById(e.port.id,{disconnected:!0})),this.emit(e.port.state,n);let r=Object.assign({},n);r.type="portschanged",this.emit(r.type,r)}}async _updateInputsAndOutputs(){return Promise.all([this._updateInputs(),this._updateOutputs()])}async _updateInputs(){if(!this.interface)return;for(let n=this._inputs.length-1;n>=0;n--){let r=this._inputs[n];Array.from(this.interface.inputs.values()).find(o=>o===r._midiInput)||(this._disconnectedInputs.push(r),this._inputs.splice(n,1))}let e=[];return this.interface.inputs.forEach(n=>{if(!this._inputs.find(r=>r._midiInput===n)){let r=this._disconnectedInputs.find(s=>s._midiInput===n);r||(r=new gl(n)),this._inputs.push(r),e.push(r.open())}}),Promise.all(e)}async _updateOutputs(){if(!this.interface)return;for(let n=this._outputs.length-1;n>=0;n--){let r=this._outputs[n];Array.from(this.interface.outputs.values()).find(o=>o===r._midiOutput)||(this._disconnectedOutputs.push(r),this._outputs.splice(n,1))}let e=[];return this.interface.outputs.forEach(n=>{if(!this._outputs.find(r=>r._midiOutput===n)){let r=this._disconnectedOutputs.find(s=>s._midiOutput===n);r||(r=new qs(n)),this._outputs.push(r),e.push(r.open())}}),Promise.all(e)}get enabled(){return this.interface!==null}get inputs(){return this._inputs}get isNode(){return this.validation&&console.warn("WebMidi.isNode has been deprecated. Use Utilities.isNode instead."),F.isNode}get isBrowser(){return this.validation&&console.warn("WebMidi.isBrowser has been deprecated. Use Utilities.isBrowser instead."),F.isBrowser}get octaveOffset(){return this._octaveOffset}set octaveOffset(e){if(this.validation&&(e=parseInt(e),isNaN(e)))throw new TypeError("The 'octaveOffset' property must be an integer.");this._octaveOffset=e}get outputs(){return this._outputs}get supported(){return typeof navigator<"u"&&!!navigator.requestMIDIAccess}get sysexEnabled(){return!!(this.interface&&this.interface.sysexEnabled)}get time(){return performance.now()}get version(){return"3.1.16"}get flavour(){return"esm"}get CHANNEL_EVENTS(){return this.validation&&console.warn("The CHANNEL_EVENTS enum has been moved to Enumerations.CHANNEL_EVENTS."),O.CHANNEL_EVENTS}get MIDI_SYSTEM_MESSAGES(){return this.validation&&console.warn("The MIDI_SYSTEM_MESSAGES enum has been moved to Enumerations.SYSTEM_MESSAGES."),O.SYSTEM_MESSAGES}get MIDI_CHANNEL_MODE_MESSAGES(){return this.validation&&console.warn("The MIDI_CHANNEL_MODE_MESSAGES enum has been moved to Enumerations.CHANNEL_MODE_MESSAGES."),O.CHANNEL_MODE_MESSAGES}get MIDI_CONTROL_CHANGE_MESSAGES(){return this.validation&&console.warn("The MIDI_CONTROL_CHANGE_MESSAGES enum has been replaced by the Enumerations.CONTROL_CHANGE_MESSAGES array."),O.MIDI_CONTROL_CHANGE_MESSAGES}get MIDI_REGISTERED_PARAMETER(){return this.validation&&console.warn("The MIDI_REGISTERED_PARAMETER enum has been moved to Enumerations.REGISTERED_PARAMETERS."),O.REGISTERED_PARAMETERS}get NOTES(){return this.validation&&console.warn("The NOTES enum has been deprecated."),["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]}},W=new Xu;W.constructor=null});C();var r0=`/* Self-hosted suite fonts \u2014 Inter Tight \xB7 JetBrains Mono \xB7 Domine, all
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
`;var s0=`/**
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
`;var o0=`/**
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
`;var a0=`/* Serpe: its layout and its rhythm. Every colour, size and font is a token (packages/ui/DESIGN.md).

   One thing here is the piece's own: an onset is drawn in Serpe's accent and an accented one in amber, on the steps
   and in the lanes, because that is how the clock beside them draws it (@enkerli/ui/rhythm-views). */
html, body { margin: 0; min-height: 100%; }
body { overscroll-behavior: none; }
.sp-page { display: grid; grid-template-columns: minmax(0, 1fr) minmax(19rem, 23rem); gap: var(--es-space-3) var(--es-space-4); align-items: start;
  max-width: 1200px; margin: 0 auto; padding: var(--es-space-3) var(--es-space-4) var(--es-space-6, 2rem); box-sizing: border-box; font-size: 0.875rem; }
.sp-page p { margin: 0; }
.sp-stage, .sp-settings { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--es-space-3); min-width: 0; }
.sp-settings { gap: var(--es-space-2); }
.sp-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--es-space-3); justify-items: start; }
.sp-body > :is(.sp-body, .tap-pad, .indisp, .indisp-x, .ls-bars, .pd-lane, .sp-list, div) { justify-self: stretch; }
.sp-body h3 { margin: 0; font-size: 0.875rem; font-weight: 600; }
.sp-muted { color: var(--es-fg-2); font-size: var(--es-text-sm); overflow-wrap: anywhere; }
.sp-error { color: var(--es-danger); }
.sp-end { margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.sp-strip { min-width: 0; max-width: 100%; }
.sp-slider { flex: 1 1 13rem; min-width: 0; max-width: 22rem; }
.sp-tools { gap: 10px 16px; margin-bottom: var(--es-space-3); }

/* The rhythm, written */
.sp-notation { display: grid; gap: 10px; }
.sp-upi { display: grid; gap: 4px; }
.sp-upi input { width: 100%; box-sizing: border-box; font-size: 1rem; min-height: 44px; }
.sp-chips { gap: 6px; }

/* What opens from Library */
.sp-library { height: min(56vh, 460px); border: 1px solid var(--es-border); border-radius: var(--es-radius-md); overflow: hidden; background: var(--es-bg); }
.sp-import { display: grid; gap: var(--es-space-2); margin-bottom: var(--es-space-3); }
.sp-import textarea { width: 100%; box-sizing: border-box; font-family: var(--es-font-mono); }
.sp-errors { margin: 0; padding-left: 1.2em; color: var(--es-danger); font-size: var(--es-text-sm); }

/* The clock, and the steps under it */
.sp-rings { display: flex; justify-content: center; margin-bottom: var(--es-space-3); }
.sp-rings > div { width: 100%; max-width: 340px; }
.sp-read { margin-top: var(--es-space-3) !important; }
.serpe-steplane { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 4px; }
.serpe-step { position: relative; aspect-ratio: 1; min-height: 28px; width: 100%; box-sizing: border-box; border-radius: var(--es-radius-sm); background: var(--es-bg-sunken);
  border: 1px solid var(--es-border); display: flex; align-items: flex-start; justify-content: flex-end; cursor: pointer; }
.serpe-step:hover { border-color: var(--es-fg-muted); }
.serpe-step.beat { border-color: var(--es-border-strong); }
.serpe-step.on { background: var(--es-accent); border-color: var(--es-fg); }
.serpe-step.on.acc { background: var(--es-dim-pressure); }
.serpe-step.here { outline: 3px solid var(--es-fg); outline-offset: 1px; z-index: 2; }
/* Dashed, so the keyboard's place never reads as the playhead's solid ring. */
.serpe-step:focus-visible { outline: 2px dashed var(--es-fg); outline-offset: 3px; z-index: 3; }
.serpe-step-n { font: 500 0.6875rem/1 var(--es-font-mono); color: var(--es-fg-2); padding: 2px; pointer-events: none; }
.serpe-step.on .serpe-step-n { color: var(--es-accent-fg); }

/* The lanes: one cycle a row, at full width. Fifteen steps are wider than sixteen, because that is the timing. */
.sp-lanes { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); }
.sp-lane { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--es-space-2); }
.sp-lanes > .sp-lane { padding: var(--es-space-3) 0; border-top: 1px solid var(--es-border-soft); }
.sp-lane[data-muted] .poly-cells { opacity: 0.45; }
.sp-pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: var(--es-space-2) var(--es-space-4); }
.poly-cells { display: flex; gap: 2px; }
.poly-cell { flex: 1 1 0; min-width: 3px; height: 22px; box-sizing: border-box; border-radius: 3px; background: var(--es-bg-sunken); border: 1px solid var(--es-border); }
.poly-cell.on { background: var(--es-accent); border-color: transparent; }
.poly-cell.on.acc { background: var(--es-dim-pressure); }
.poly-cell.ph { border: 2px solid var(--es-fg); }

/* Play, tempo, keep */
.sp-play { gap: 12px 16px; }

.sp-scenes { display: grid; grid-template-columns: repeat(4, minmax(44px, 1fr)); gap: 6px; }
.sp-body > .sp-scenes { justify-self: stretch; }
.sp-scene:not(.filled) { border-style: dashed; color: var(--es-fg-2); }
.sp-scene.filled { font-weight: 700; }

/* Readings */
.indisp { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; align-items: end; height: 56px; }
.indisp .b { background: var(--es-bg-sunken); border: 1px solid var(--es-border); border-radius: 3px 3px 0 0; box-sizing: border-box; }
.indisp .b.on { background: var(--es-fg-2); border-color: var(--es-fg-2); }
.indisp-x { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; margin-top: calc(var(--es-space-2) * -1); }
.indisp-x span { font: 0.6875rem/1.2 var(--es-font-mono); color: var(--es-fg-2); text-align: center; }
.sp-settings .es-meter { grid-template-columns: 7rem minmax(0, 1fr) 3.25rem; width: 100%; } /* no controller, so no place kept for its number */
.sp-settings .es-meter-cc { display: none; }
.sp-morse .es-num { font-size: 1.125rem; letter-spacing: 0.2em; }
.ls-bars { display: flex; align-items: flex-end; gap: 3px; height: 54px; }
.ls-bar { flex: 1; background: var(--es-border-strong); border-radius: 2px 2px 0 0; }
.ls-bar.long { background: var(--es-fg); }
.pd-lane { position: relative; height: 22px; margin: 0 12px; border-bottom: 1px solid var(--es-border-strong); }
.pd-mark { position: absolute; top: 4px; width: 3px; height: 14px; border-radius: 2px; background: var(--es-fg); }
.sp-list { margin: 0; display: grid; gap: 4px; }
.sp-list > div { display: flex; justify-content: space-between; gap: var(--es-space-3); }
.sp-list dd { margin: 0; }

/* Tap it in (tap-panel.js) */
.tap-pad { position: relative; display: block; width: 100%; min-height: 84px; border: 1px dashed var(--es-border-strong); border-radius: var(--es-radius-md); background: var(--es-bg-sunken);
  color: var(--es-fg-2); font: 500 0.875rem/1.3 var(--es-font-sans); cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.tap-pad:focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
.tap-pad.live { border-style: solid; color: var(--es-fg); }
.tap-dots { position: absolute; left: 12px; right: 12px; bottom: 10px; height: 8px; }
.tap-dots i { position: absolute; top: 0; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: var(--es-fg); }
.tap-lane h2 { margin: 0; font-size: 1rem; }
.tap-rec { color: var(--es-danger); }
.tap-lane-cells { position: relative; }
.tap-lane .poly-cell.on { opacity: 0.55; }
.loop-tap { position: absolute; top: 2px; height: 18px; width: 2px; margin-left: -1px; background: var(--es-fg); border-radius: 1px; pointer-events: none; }

@media (max-width: 900px) { .sp-page { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 640px) {
  .sp-page { padding-inline: 12px; }
  .sp-end { margin-left: 0; }
  .sp-play > .sp-slider, .sp-play > .sp-keep { flex: 1 1 100%; max-width: none; }
}
/* Sixteen steps across a phone are too narrow for a finger: four to a row, so each row of a sixteenth pattern is a beat. */
@media (max-width: 640px) and (pointer: coarse) {
  .serpe-steplane { grid-template-columns: repeat(min(var(--cols), 4), minmax(0, 1fr)); }
  .serpe-step { aspect-ratio: auto; min-height: 44px; }
}
`;C();C();C();function Ut(t,e,n=0){if(t>e&&(t=e),t<=0)return new Array(e).fill(0);let r=[],s=[],o=[],a=e-t;o[0]=t;let i=0;do s[i]=Math.floor(a/o[i]),o[i+1]=a%o[i],a=o[i],i++;while(o[i]>1);s[i]=a;function l(u){if(u===-1)r.push(0);else if(u===-2)r.push(1);else{for(let f=0;f<s[u];f++)l(u-1);o[u]!==0&&l(u-2)}}for(l(i);r.length<e;)r.push(0);let c=r.findIndex(u=>u);if(c>0&&(r=r.slice(c).concat(r.slice(0,c))),n!==0){n=(n%e+e)%e;let u=new Array(e);for(let f=0;f<e;f++)u[f]=r[(f-n+e)%e];r=u}return r}function Au(t,e={}){let n=Math.max(1,t|0),{hits:r=Math.floor(n*.4),rotation:s=0,funkiness:o=.5,backbeat:a=.3,shuffle:i=.2}=e,l=Ut(Math.max(0,Math.min(r,n)),n,s).map(Boolean);for(let f=0;f<n;f++)if(l[f]&&Math.random()<o){let h=(f+(Math.random()<.5?-1:1)+n)%n;l[h]||(l[f]=!1,l[h]=!0)}let c=Math.floor(n/4);for(let f of[c,c*3])f>0&&f<n&&Math.random()<a&&(l[f]=!0);let u=Math.floor(n/8);if(u>0){for(let f=u;f<n;f+=u*2)if(l[f]&&Math.random()<i){let h=f+Math.floor(u*.3);h<n&&!l[h]&&(l[f]=!1,l[h]=!0)}}return l.map(Number)}function ww(t,e,n=Math.random){let r=0,s=0;for(;r===0;)r=n();for(;s===0;)s=n();return t+e*Math.sqrt(-2*Math.log(r))*Math.cos(2*Math.PI*s)}function Yo(t,e=Math.random){let n=new Array(Math.max(0,t|0)).fill(0);if(t<=0)return n;let r;t===1?r=e()<.5?0:1:(r=Math.round(ww(t/2,(t-1)/6,e)),r=Math.max(0,Math.min(t,r)));let s=[...Array(t).keys()];for(let o=s.length-1;o>0;o--){let a=Math.floor(e()*(o+1));[s[o],s[a]]=[s[a],s[o]]}for(let o=0;o<r;o++)n[s[o]]=1;return n}function kw(t,e){for(;e!==0;){let n=e;e=t%e,t=n}return t}function i0(t,e){if(t===0)return 10;let n=0,r=kw(t,e);r>1&&(n=r/e*10);let s=t/e,o=[1/2,1/4,3/4,1/3,2/3,1/8,3/8,5/8,7/8,1/6,5/6],a=[5,3,3,2.5,2.5,1.5,1.5,1.5,1.5,1,1],i=1,l=0;for(let c=0;c<o.length;c++){let u=Math.abs(s-o[c]);u<i&&(i=u,l=a[c])}if(i<=.5/e&&(n=Math.max(n,l)),n<.5){let c=Math.abs(t-e/2)/(e/2),u=Math.min(t,e-t)/(e/2);n=1-c*.3+u*.2,n+=t%3*.01+t%5*.005}return t===e-1&&(n=Math.max(n,7)),Math.max(n,.1+t*.001)}function rl(t){let e=new Array(t);for(let n=0;n<t;n++)e[n]=i0(n,t);return e}function Sw(t,e){let n=e/4,r=e/8;return!(t%n===0||t%r===0)}function In(t,e,n={}){let r=t.length,s=t.filter(a=>a).length;if(e===s)return t.slice();let o=rl(r);return e<s?Ew(t,e,o,n):Nw(t,e,o,n)}function Ew(t,e,n,r){let{preserveDownbeat:s=!0,minimumIndispensability:o=0,wolrabMode:a=!1}=r,l=t.filter(f=>f).length-e,c=t.map((f,h)=>({position:h,indispensability:n[h],isDownbeat:h===0,on:f})).filter(f=>f.on);c.sort((f,h)=>{if(s&&!a){if(f.isDownbeat&&!h.isDownbeat)return 1;if(!f.isDownbeat&&h.isDownbeat)return-1}return a?h.indispensability-f.indispensability:f.indispensability-h.indispensability});let u=t.slice();for(let f=0;f<Math.min(l,c.length);f++){let h=c[f];(a||h.indispensability>=o||!s||!h.isDownbeat)&&(u[h.position]=0)}return u}function Nw(t,e,n,r){let{avoidWeakBeats:s=!1,minimumIndispensability:o=.1,wolrabMode:a=!1}=r,i=t.length,l=t.filter(g=>g).length,c=e-l,u=t.map((g,v)=>({position:v,indispensability:n[v],isWeakBeat:Sw(v,i),on:g})).filter(g=>!g.on);u.sort((g,v)=>{if(s){if(g.isWeakBeat&&!v.isWeakBeat)return 1;if(!g.isWeakBeat&&v.isWeakBeat)return-1}return a?g.indispensability-v.indispensability:v.indispensability-g.indispensability});let f=t.slice(),h=0;for(let g=0;g<u.length&&h<c;g++){let v=u[g];v.indispensability>=o&&(f[v.position]=1,h++)}if(h<c)for(let g=0;g<u.length&&h<c;g++){let v=u[g];f[v.position]||(f[v.position]=1,h++)}return f}C();function Vr(t,e=0){let n=Math.imul(t|0,2654435761)+Math.imul(e|0,2246822507)>>>0;return()=>{n=n+1831565813>>>0;let r=n;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296}}function Iu(t,e=0){let n=2166136261^(e|0);for(let r=0;r<t.length;r++)n^=t[r]?1:0,n=Math.imul(n,16777619);return n>>>0}C();function or(t,e){return Ut(t,e)}function sl(t,e,n){let r=new Array(n).fill(0);if(t<=0)return r;for(let s=0;s<t;s++){let o=Math.round(s*n/t)%n;r[(o+e)%n]=1}return r}function d0(t,e){let n=[...Array(e).keys()];for(let s=n.length-1;s>0;s--){let o=Math.floor(Math.random()*(s+1));[n[s],n[o]]=[n[o],n[s]]}let r=new Array(e).fill(0);for(let s=0;s<Math.min(t,e);s++)r[n[s]]=1;return r}function ar(t,e){let n=t.length;if(n===0)return t.slice();let r=(e%n+n)%n;return t.map((s,o)=>t[(o-r+n)%n])}function Lu(t){let e=t.length;return t.map((n,r)=>t[(e-r)%e])}function zs(t){return t.map(e=>e?0:1)}var Mw={tri:"P(3,0)",pent:"P(5,0)",hex:"P(6,0)",hept:"P(7,0)",oct:"P(8,0)",tresillo:"E(3,8)",cinquillo:"E(5,8)"};function Cw(t,e){for(;e;)[t,e]=[e,t%e];return t}function l0(t,e){return t/Cw(t,e)*e}function Aw(t){let e=[],n=0,r="",s="+";for(let o of t)o==="("?n++:o===")"&&n--,n===0&&(o==="+"||o==="-")&&r.trim()?(e.push({op:s,pat:r.trim()}),r="",s=o):r+=o;return r.trim()&&e.push({op:s,pat:r.trim()}),e}var c0={a:".-",b:"-...",c:"-.-.",d:"-..",e:".",f:"..-.",g:"--.",h:"....",i:"..",j:".---",k:"-.-",l:".-..",m:"--",n:"-.",o:"---",p:".--.",q:"--.-",r:".-.",s:"...",t:"-",u:"..-",v:"...-",w:".--",x:"-..-",y:"-.--",z:"--.."};function Iw(t,e=1,n=2){let r=String(t).toLowerCase().trim();r==="sos"?r="...---...":r==="cq"?r="-.-.--.-":/[a-z]/.test(r)&&(r=[...r].map(a=>c0[a]!==void 0?c0[a]:a).join(""));let s=[],o=a=>{s.push(1);for(let i=1;i<a;i++)s.push(0)};for(let a of r)a==="."?o(e):a==="-"?o(n):a===" "&&s.push(0);return s}function u0(t){let e=[];for(let n of t){let r=Math.max(1,Math.round(Number(n)||0));e.push(1);for(let s=1;s<r;s++)e.push(0)}return e}function p0(t,e,n=!0){let r=t.length;if(r===0||e<1||r===e)return t.slice();let s=Math.PI*2,o=l=>(l%=s,l<0?l+s:l),a=new Set;for(let l=0;l<r;l++){if(!t[l])continue;let c=l/r*s;n||(c=s-c),c=o(c);let u=Math.round(c/s*e);u>=e&&(u=0),u=Math.max(0,Math.min(u,e-1)),a.add(u)}let i=new Array(e).fill(0);for(let l of a)i[l]=1;return i}function Tu(t,e){let n=new Array(e).fill(0),r=typeof t=="bigint"?t:BigInt(t);for(let s=0;s<e;s++)n[s]=(r&1n)===1n?1:0,r>>=1n;return n}var Qo="\\d+(?:\\.\\d+)?",Tw=new RegExp(`\\s*LS\\(\\s*(${Qo})\\s*(?:\\.\\.\\s*(${Qo})\\s*)?(?:,\\s*(${Qo}%?)\\s*)?\\)\\s*(?:\\{([01]+)\\}\\s*)?$`,"i"),Lw=new RegExp(`\\s*PD\\(\\s*(${Qo}%?)\\s*(?:,\\s*(${Qo})\\s*)?\\)\\s*$`,"i");function f0(t){let e=Lw.exec(String(t||""));if(!e)return{rest:String(t||"").trim(),microtiming:null};let n=e[1],r=n.endsWith("%")?Number(n.slice(0,-1))/100:Number(n);return Number.isFinite(r)?{rest:t.slice(0,e.index).trim(),microtiming:{depth:Math.max(0,Math.min(1,r)),seed:e[2]!==void 0?Number(e[2]):1}}:{rest:String(t).trim(),microtiming:null}}function m0(t){let e=Tw.exec(String(t||""));if(!e)return{rest:String(t||"").trim(),longShort:null};let n=Number(e[1]),r=e[2]!==void 0?Number(e[2]):n,s;if(e[3]!==void 0?s=e[3].endsWith("%")?Number(e[3].slice(0,-1))/100:Number(e[3]):s=r>n?1:0,!Number.isFinite(n)||!Number.isFinite(r)||!Number.isFinite(s))return{rest:String(t).trim(),longShort:null};let o=e[4]?Array.from(e[4],a=>a==="1"?1:0):null;return{rest:t.slice(0,e.index).trim(),longShort:{min:Math.max(1,n),max:Math.max(Math.max(1,n),r),depth:Math.max(0,Math.min(1,s)),...o?{longMask:o}:{}}}}function Tt(t,e={n:16}){let n=String(t||"").trim(),r=null,s=f0(n),o=s.microtiming;n=s.rest;let a=m0(n),i=a.longShort;n=a.rest;let l=n.match(/^\{([^}]*)\}\s*(.*)$/);l&&(n=l[2].trim(),r=l[1].replace(/[^01]/g,"").split("").map(Number));let c=(u,f)=>{let h=u.length,g=new Array(h).fill(0);if(r&&r.length){let x=0;for(let M=0;M<h;M++)u[M]&&(g[M]=r[x%r.length]?1:0,x++)}let v=null;if(i?.longMask?.length){v=new Array(h).fill(0);let x=0;for(let M=0;M<h;M++)u[M]&&(v[M]=i.longMask[x%i.longMask.length]?1:0,x++)}return{steps:u.map(Number),accents:g,accentPattern:r,longShort:i,...v?{longs:v}:{},microtiming:o,label:f,ok:!0}};try{let u,f=n.indexOf(";");if(f>0){let g=n.slice(f+1).trim().match(/^(-?)(\d+)$/);if(g){let v=Tt(n.slice(0,f).trim(),e);return v.ok?c(p0(v.steps,+g[2],g[1]!=="-"),`${v.label};${g[1]}${g[2]}`):v}}let h=Mw[n.toLowerCase()];if(h&&(n=h),u=n.match(/^A\(\s*([\d\s,]+?)\s*\)$/i),u){let g=u[1].split(",").map(v=>v.trim()).filter(Boolean).map(Number);if(g.length&&g.every(v=>Number.isFinite(v)&&v>=1))return c(u0(g),`A(${g.join(",")})`)}{let g=n,v=1,x=2,M=g.match(/^[DL]:\s*(\d+)\s*,\s*(\d+)\s*(.*)$/i);M&&(v=Math.max(1,+M[1]),x=Math.max(1,+M[2]),g=M[3].trim());let m=null;if(/^M:/i.test(g)?m=g.slice(2):(/^[.\-\s]+$/.test(g)&&/[.\-]/.test(g)||/^[a-z]+$/i.test(g))&&(m=g),m!==null){let p=Iw(m,v,x);if(p.length)return c(p,M?`D:${v},${x} ${g}`:`\u266A ${n}`)}}if(/[+-]/.test(n)){let g=Aw(n);if(g.length>=2&&g.every(v=>!/^\d+$/.test(v.pat))){let v=g.map((N,A)=>(A?N.op:"")+N.pat).join(""),x=/^P\(\s*(\d+)\s*,\s*(-?\d+)\s*(?:,\s*(\d+)\s*)?\)$/i;if(g.every(N=>N.op==="+"&&x.test(N.pat))){let A=g.map(z=>{let D=z.pat.match(x);return+D[1]*(D[3]?+D[3]:1)}).reduce((z,D)=>l0(z,D)),T=new Array(A).fill(0);for(let z of g){let D=z.pat.match(x),G=sl(+D[1],(+D[2]%A+A)%A,A);for(let X=0;X<A;X++)G[X]&&(T[X]=1)}return c(T,v)}let M=/^P\(\s*(\d+)\s*,\s*(-?\d+)\s*\)$/i,m=g.map(N=>{let A=N.pat.match(M);if(A)return{poly:{k:+A[1],off:+A[2]},len:+A[1]};let T=Tt(N.pat,e);return{err:T.ok?null:T,steps:T.steps,len:T.ok?T.steps.length:1}}),p=m.find(N=>N.err);if(p)return p.err;let b=m.reduce((N,A)=>l0(N,Math.max(1,A.len)),1),w=N=>{if(N.poly)return sl(N.poly.k,(N.poly.off%b+b)%b,b);let A=new Array(b).fill(0),T=N.steps.length;for(let z=0;z<T;z++)N.steps[z]&&(A[Math.round(z*b/T)%b]=1);return A},k=w(m[0]).slice();for(let N=1;N<m.length;N++){let A=w(m[N]),T=g[N].op==="+";for(let z=0;z<b;z++)k[z]=T?k[z]||A[z]?1:0:k[z]&&!A[z]?1:0}return c(k,v)}}if(u=n.match(/^E\(\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/i)){let g=+u[1],v=+u[2],x=u[3]?+u[3]:0;return c(Ut(g,v,x),`E(${g},${v}${x?","+x:""})`)}if(u=n.match(/^P\(\s*(\d+)\s*,\s*(-?\d+)\s*(?:,\s*(\d+)\s*)?\)$/i)){let g=+u[1],v=+u[2],x=g*(u[3]?+u[3]:1);return x<=0?{ok:!1,steps:[],accents:null,label:n,error:"P(): expansion must be \u2265 1"}:c(sl(g,(v%x+x)%x,x),`P(${g},${v}${u[3]?","+u[3]:""})`)}if(u=n.match(/^R\(\s*(\d+)\s*,\s*(\d+)\s*\)$/i)){let g=+u[1],v=+u[2];return c(d0(g,v),`R(${g},${v})`)}if(u=n.match(/^([BWD])\(\s*(\d+)\s*,\s*(\d+)\s*\)$/i)){let g=u[1].toUpperCase(),v=+u[2],x=+u[3];if(g==="D")return c(zs(Ut(x-v,x)),`D(${v},${x})`);let M=new Array(x).fill(0);return M[0]=1,c(In(M,v,{wolrabMode:g==="W"}),`${g}(${v},${x})`)}if(u=n.match(/^0x([0-9a-f]+)(?::(\d+))?$/i)){let g=BigInt("0x"+[...u[1]].reverse().join("")),v=u[2]?+u[2]:u[1].length*4;return c(Tu(g,v),`0x${u[1].toUpperCase()}`)}if(u=n.match(/^o([0-7]+)(?::(\d+))?$/i)){let g=BigInt("0o"+[...u[1]].reverse().join("")),v=u[2]?+u[2]:u[1].length*3;return c(Tu(g,v),`o${u[1]}`)}if(u=n.match(/^d(\d+)(?::(\d+))?$/i)){let g=BigInt(u[1]),v=u[2]?+u[2]:Math.max(1,g.toString(2).length);return c(Tu(g,v),`d${u[1]}`)}if(u=n.match(/^\[([\d,\s]*)\](?::(\d+))?$/)){let g=u[1].split(",").map(M=>M.trim()).filter(M=>M!=="").map(Number),v=u[2]?+u[2]:g.length?Math.max(...g)+1:e.n,x=new Array(v).fill(0);return g.forEach(M=>{M>=0&&M<v&&(x[M]=1)}),c(x,`[${g.join(",")}]:${v}`)}if((u=n.match(/^b?([01]+)$/i))&&/[01]/.test(n)){let g=u[1].split("").map(Number);return c(g,g.join(""))}}catch(u){return{steps:or(5,e.n),accents:new Array(e.n).fill(0),label:"E(5,16)",ok:!1,error:String(u)}}return{steps:or(5,e.n),accents:new Array(e.n).fill(0),label:"",ok:!1,error:"Unrecognised pattern"}}function _u(t){return rl(t)}function ol(t,e,n=!1){return In(t,e,{wolrabMode:n})}function al(t){return t.reduce((e,n)=>e+n,0)}var h0=t=>t.reduce((e,n)=>e+(n?1:0),0);function js(t){let e=String(t??"").trim();if(!e)return null;let n=e.match(/^(.*?)([bwed])?\s*>\s*(\d+)$/i);return n&&n[1].trim()?{kind:"transform",base:n[1].trim(),type:n[2]?n[2].toLowerCase():_w(n[1]),target:+n[3],source:e}:(n=e.match(/^(.*?)\s*%\s*(-?\d+)$/),n&&n[1].trim()?{kind:"offset",base:n[1].trim(),step:+n[2],source:e}:(n=e.match(/^(.*?)\s*\+\s*(-?\d+)$/),n&&n[1].trim()?{kind:"offset",base:n[1].trim(),step:+n[2],source:e}:(n=e.match(/^(.*?)\s*\*\s*(\d+)$/),n&&n[1].trim()?{kind:"lengthen",base:n[1].trim(),step:+n[2],source:e}:null)))}function _w(t){let e=String(t??"").trim();if(e.startsWith("{")&&e.includes("}")&&(e=e.slice(e.indexOf("}")+1).trim()),e.length<4||e[1]!=="("||!e.endsWith(")"))return"b";let n=0;for(let s=0;s<e.length;s++){let o=e[s];if(o==="(")n++;else if(o===")"){if(--n===0&&s!==e.length-1)return"b"}else if(n===0&&(o==="+"||o==="-"))return"b"}let r=e[0].toLowerCase();return"ebwd".includes(r)?r:"b"}function Rw(t,e,n){let r=h0(t);if(r===n)return t.slice();let s=r+(n>r?1:-1);switch(e){case"w":return In(t,s,{wolrabMode:!0});case"e":return Ut(s,t.length);case"d":return Ut(t.length-s,t.length).map(o=>o?0:1);case"b":default:return In(t,s)}}function Fs(t,e,n={}){let{parseBase:r}=n;if(typeof r!="function")throw new TypeError("progressiveAt needs opts.parseBase");let s=Math.max(1,Math.floor(e)),o=r(t.base),a=o&&o.steps?o.steps.slice():null;if(!a)return{steps:[],index:s,label:t.source,error:"base pattern did not parse"};if(t.kind==="offset")return{steps:ar(a,t.step*(s-1)),index:s,label:t.source};if(t.kind==="lengthen"){let l=a.slice();for(let c=1;c<s;c++){let u=n.random??Vr(Iu(l,t.step));l=l.concat(Yo(t.step,u))}return{steps:l,index:s,label:t.source}}let i=a.slice();for(let l=1;l<s;l++){if(h0(i)===t.target){i=a.slice();continue}i=Rw(i,t.type,t.target)}return{steps:i,index:s,label:t.source}}C();var g0=Math.PI*2;function Xt(t){let e=[];for(let n=0;n<t.length;n++)t[n]&&e.push(n);return e}function Ru(t){let e=t.length,n=0,r=0,s=Xt(t);for(let a of s){let i=g0*a/e;n+=Math.cos(i),r+=Math.sin(i)}let o=Math.hypot(n,r);return{x:n,y:r,mag:o,angle:Math.atan2(r,n),k:s.length}}function il(t){let e=Ru(t),n=e.k?e.mag/e.k:0,r=(e.angle/g0*t.length+t.length)%t.length;return{magnitude:n,angleSteps:r,x:e.x,y:e.y}}function b0(t,e=1e-6){let n=Ru(t);return n.k>=2&&n.mag<e*Math.max(1,n.k)+1e-9?!0:n.mag<1e-6}function Xo(t){let e=Xt(t),n=t.length;if(e.length<2)return e.length===1?[n]:[];let r=[];for(let s=0;s<e.length;s++){let o=e[s],a=e[(s+1)%e.length];r.push((a-o+n)%n||n)}return r}function v0(t){let e=Xo(t);if(e.length<2)return 1;let n=e.reduce((s,o)=>s+o,0)/e.length;if(n===0)return 1;let r=e.reduce((s,o)=>s+Math.abs(o-n),0)/e.length;return Math.max(0,1-r/n)}function Hr(t){let e=t.length,n=Xt(t),r=il(t);return{n:e,k:n.length,density:e?n.length/e:0,onsets:n,intervals:Xo(t),evenness:v0(t),balanced:b0(t),cog:r,binary:t.join(""),hex:"0x"+[...BigInt("0b"+(t.slice().reverse().join("")||"0")).toString(16).toUpperCase()].reverse().join(""),decimal:Number(BigInt("0b"+(t.slice().reverse().join("")||"0")))}}C();function Pu(t,e){let n=[];for(let h=0;h<e;h++)t[h]&&n.push(h);if(n.length===0)return{weightedNoteToBeats:0,offBeatRatio:0,expectancyViolation:0,rhythmicDisplacement:0,crossRhythmic:0,barlowIndispensability:0,overallSyncopation:0,description:"No syncopation (no onsets)",level:"none"};let r=Pw(n,e),s=Ow(n,e),o=Dw(n,e),a=$w(n,e),i=zw(t,e),l=jw(n,e),c=r*.2+s*.15+o*.2+a*.15+i*.15+l*.15,u=Yw(c),f=Qw(c,u);return{weightedNoteToBeats:Math.round(r*1e3)/1e3,offBeatRatio:Math.round(s*1e3)/1e3,expectancyViolation:Math.round(o*1e3)/1e3,rhythmicDisplacement:Math.round(a*1e3)/1e3,crossRhythmic:Math.round(i*1e3)/1e3,barlowIndispensability:Math.round(l*1e3)/1e3,overallSyncopation:Math.round(c*1e3)/1e3,description:f,level:u}}function Pw(t,e){let n=0,r=0;for(let s of t){let o=Ou(s,e),a=Hw(s,e);n+=o,r+=a*(1-o)}return n>0?r/t.length:0}function Ow(t,e){let n=0;for(let r of t)Ou(r,e)<.5&&n++;return t.length>0?n/t.length:0}function Dw(t,e){let n=0;for(let r of t){let o=1-Gw(r,e);n+=o}return t.length>0?n/t.length:0}function $w(t,e){let n=0;for(let r of t){let s=Ww(r,e),a=Math.abs(r-s)/(e/4);n+=Math.min(a,1)}return t.length>0?n/t.length:0}function zw(t,e){let n=[2,3,4,6,8],r=0;for(let s of n){if(s>=e)continue;let o=qw(t,s),a=Kw(e,s),i=Math.abs(o-a);r=Math.max(r,i)}return Math.min(r,1)}function jw(t,e){let n=0,r=Fw(e);for(let s of t){let a=1-r[s]/Math.max(...r);n+=a}return t.length>0?n/t.length:0}function Fw(t){let e=new Array(t);for(let n=0;n<t;n++)e[n]=Uw(n,t);return e}function Uw(t,e){if(t===0)return 1;if(t===e-1)return .75;let n=Bw(e),r=0;for(let s=0;s<n.length;s++){let o=n[s],a=e/Math.pow(o,s+1);if(a>0&&t%a===0){let i=1/Math.pow(o,s+1);r+=i}}if(r===0){let s=Vw(t,e),o=e/s,a=y0(o);r=1;for(let i of a)r*=1/i}return Math.min(r,1)}function Bw(t){return y0(t).sort((n,r)=>n-r)}function Vw(t,e){for(;e!==0;){let n=e;e=t%e,t=n}return t}function y0(t){let e=[],n=2;for(;t>1;){for(;t%n===0;)e.push(n),t/=n;if(n++,n*n>t&&t>1){e.push(t);break}}return e}function Ou(t,e){let n=t%(e/4);return t===0?1:t%(e/2)===0?.8:t%(e/4)===0?.6:t%(e/8)===0?.4:t%(e/16)===0?.2:.1}function Hw(t,e){let n=[],r=e/4;for(let o=0;o<e;o+=r)n.push(o);let s=e;for(let o of n){let a=Math.min(Math.abs(t-o),e-Math.abs(t-o));s=Math.min(s,a)}return s/(e/8)}function Gw(t,e){return Ou(t,e)*.8+.1}function Ww(t,e){let n=e/4,r=[];for(let a=0;a<e;a+=n)r.push(a);let s=r[0],o=e;for(let a of r){let i=Math.min(Math.abs(t-a),e-Math.abs(t-a));i<o&&(o=i,s=a)}return s}function qw(t,e){let n=0,r=t.length;for(let s=0;s<r;s++){let o=(s+e)%r;t[s]&&t[o]&&(n+=1)}return n/r}function Kw(t,e){return e===t/2?.7:e===t/4?.5:.3}function Yw(t){return t<.1?"none":t<.3?"low":t<.5?"moderate":t<.7?"high":"extreme"}function Qw(t,e){return{none:"No syncopation - strong metric alignment",low:"Minimal syncopation - mostly on-beat",moderate:"Moderate syncopation - balanced off-beat elements",high:"High syncopation - significant rhythmic tension",extreme:"Extreme syncopation - heavily off-beat emphasis"}[e]||"Unknown syncopation level"}C();var Gr=t=>t.map(e=>e?"1":"0").join(""),Us=t=>t.reduce((e,n)=>e+(n?1:0),0);function Xw(t,e){for(let n=0;n<t.length;n++)if(t[n]&&!e[n])return!1;return!0}function Jw(t,e){if(t.length<2)return!0;for(let n=0;n<t.length;n++){let r=t.filter((a,i)=>i!==n).map(a=>a.steps),s=x0(r,e),o=!0;for(let a=0;a<e;a++)if(s[a]!==t.some(i=>i.steps[a])){o=!1;break}if(o)return!1}return!0}function x0(t,e){let n=new Array(e).fill(!1);for(let r of t)for(let s=0;s<e;s++)r[s]&&(n[s]=!0);return n}function Du(t){let e=t.length,n=Us(t);if(n===0||e===0)return null;let r=Gr(t);for(let s=0;s<e;s++)if(Gr(Ut(n,e,s))===r)return{beats:n,steps:e,offset:s,formula:s===0?`E(${n},${e})`:`E(${n},${e},${s})`};return null}function $u(t){let e=t.length,n=Us(t);if(n===0||e===0)return null;let r=Gr(t),s=new Array(e).fill(!0);for(let o of[!1,!0]){let a;try{a=In(s,n,{wolrabMode:o})}catch{continue}if(a&&Gr(a)===r)return{beats:n,steps:e,wolrab:o,formula:`${o?"W":"B"}(${n},${e})`}}return null}function Zw(t){let e=t.length,n=Us(t),r=new Map,s=(a,i)=>{if(!a||Us(a)===0||!Xw(a,t))return;let l=Gr(a);(!r.has(l)||i.length<r.get(l).formula.length)&&r.set(l,{steps:a,formula:i,onsets:Us(a)})},o=new Array(e).fill(!0);for(let a=1;a<=n;a++){for(let i=0;i<e;i++)s(Ut(a,e,i),i===0?`E(${a},${e})`:`E(${a},${e},${i})`);for(let i of[!1,!0])try{s(In(o,a,{wolrabMode:i}),`${i?"W":"B"}(${a},${e})`)}catch{}}return[...r.values()]}function w0(t,e={}){let{maxTerms:n=3,maxResults:r=8,allowTrivial:s=!1}=e,o=t.length;if(o===0||Us(t)===0)return[];let a=Du(t)??$u(t),i=[];a&&i.push({terms:[a.formula],formula:a.formula,exact:!0});let l=Zw(t).sort((u,f)=>f.onsets-u.onsets),c=Gr(t);for(let u=2;u<=n&&i.length<r;u++){let f=[],h=g=>{if(!(i.length>=r)){if(f.length===u){let v=f.every(x=>x.onsets===1);if(Gr(x0(f.map(x=>x.steps),o))===c&&Jw(f,o)&&(s||!v)){let x=f.map(m=>m.formula),M=x.join(" + ");i.some(m=>m.formula===M)||i.push({terms:x,formula:M,exact:!0})}return}for(let v=g;v<l.length;v++)if(f.push(l[v]),h(v+1),f.pop(),i.length>=r)return}};h(0)}return i}function Bs(t){let e=Du(t),n=$u(t),r=w0(t);return{onsets:Xt(t),stepCount:t.length,euclidean:e,barlow:n,readings:r,best:r[0]??null}}C();var e2={LS:"trochaic",SL:"iambic",LSS:"dactylic",SSL:"anapestic",SLS:"amphibrachic",LLS:"antibacchic",SLL:"bacchic",LSL:"cretic",LL:"spondaic",SS:"pyrrhic"};function k0(t){let e=t;for(let n=1;n<t.length;n++){let r=t.slice(n)+t.slice(0,n);r<e&&(e=r)}return e}function t2(t){if(!t)return"none";if(/^E+$/.test(t)||/^L+$/.test(t)||/^S+$/.test(t))return"isochronous";let e=k0(t);for(let[n,r]of Object.entries(e2))if(k0(n)===e)return r;return t.length<=8?"mixed":"complex"}function ir(t,e={}){let{tolerance:n=0}=e,r=Xt(t),s={intervals:[],counts:{},short:null,long:null,ratio:null,spread:0,types:[],pattern:"",morse:"",foot:"none",isochronous:!1,description:r.length===0?"No onsets":"Single onset"};if(r.length<2)return s;let o=Xo(t),a={};for(let b of o)a[b]=(a[b]||0)+1;let i=[...new Set(o)].sort((b,w)=>b-w),l=i[0],c=i[i.length-1],u=c-l,f=l>0?c/l:null,h=u*n,g=i.length===1?o.map(()=>"equal"):o.map(b=>b-l<=h?"short":c-b<=h?"long":b-l<=c-b?"short":"long"),v=g.map(b=>b==="short"?"S":b==="long"?"L":"E").join(""),x=g.map(b=>b==="short"?".":b==="long"?"-":"=").join(""),M=i.length===1,m=t2(v),p=M?`Isochronous \u2014 ${o.length} intervals of ${l}`:`${m} \u2014 short ${l}, long ${c}`+(f?` (${Number.isInteger(f)?f:f.toFixed(2)}:1)`:"");return{intervals:o,counts:a,short:l,long:c,ratio:f,spread:u,types:g,pattern:v,morse:x,foot:m,isochronous:M,description:p}}function zu(t,e={}){let n=ir(t);if(!n.intervals.length)return[];let{unit:r=1,ratio:s=n.ratio??1}=e;return n.types.map(o=>o==="long"?r*s:r)}function ju(t,e={}){let n=ir(t);if(!n.intervals.length)return[];let{unit:r=1,depth:s=0,seed:o=1,pass:a=0}=e,i=e.ratio??n.ratio??1,[l,c]=Array.isArray(i)?[i[0],i[1]]:[i,i],u=(l+c)/2,f=(c-l)/2;if(s<=0&&f===0)return n.types.map(M=>M==="long"?r*u:r);let h=Vr(o,a),g=t.length,v=Xt(t),x=0;return n.types.map((M,m)=>{let p=v[m]??0,b=p===0?1:p%(g/2)===0?.7:p%(g/4)===0?.5:.2,w=b>=1?.7:b>=.5?.4:.15;x=x*(1-w)+(h()*2-1)*s;let k=f>0,N=k?f:Math.abs(u-1)*s*.5,A=u+Math.max(-1,Math.min(1,x))*N,T=Math.max(1,k?Math.max(l,Math.min(c,A)):A);return M==="long"?r*T:r})}function ll(t,e){let n=t.length;for(let r=1;r<=n;r++)if(t[(e+r)%n])return r;return n}C();var n2=/^\[\s*([\d\s,]*)\]\s*(?:[/:]\s*(\d+))?$/;function S0(t,e={}){let{defaultSteps:n=16}=e,r=String(t).replace(/#.*$/,"").trim();if(!r)throw new Error("empty line");let s=null,o=r,a=u=>/^(0x[0-9a-f]+|0o[0-7]+|0b[01]+|[do]\d+|[01]+)$/i.test(u.trim()),i=r.search(/:\s/);if(i<0){for(let u=r.indexOf(":");u>0;u=r.indexOf(":",u+1))if(!a(r.slice(0,u))){i=u;break}}if(i>0&&(s=r.slice(0,i).trim(),o=r.slice(i+1).trim()),!s)throw new Error(`no name in "${t}" \u2014 expected "Name: spec"`);if(!o)throw new Error(`no pattern for "${s}"`);s=s.replace(/^["'`]|["'`]$/g,"").trim(),o=o.replace(/,$/,"").trim();let l,c=n2.exec(o);if(c){let u=c[2]?Number(c[2]):n,f=c[1].split(",").map(g=>g.trim()).filter(Boolean).map(Number);if(f.some(g=>!Number.isInteger(g)||g<0))throw new Error(`"${s}": onset list must be non-negative integers`);let h=f.filter(g=>g>=u);if(h.length)throw new Error(`"${s}": onset(s) ${h.join(", ")} fall outside ${u} steps`);l=new Array(u).fill(!1);for(let g of f)l[g]=!0}else{let u=Tt(o);if(!u||!u.steps||!u.steps.length)throw new Error(`"${s}": could not parse "${o}"`);l=u.steps.map(Boolean)}return{name:s,steps:l,stepCount:l.length,source:o}}function Fu(t,e={}){let n=[],r=[];return String(t).split(/\r?\n/).forEach((o,a)=>{let i=o.replace(/#.*$/,"").trim();if(i&&!/^[{}[\],]+$/.test(i))try{n.push(S0(i,e))}catch(l){r.push({line:a+1,text:o.trim(),error:l.message})}}),{patterns:n,errors:r}}C();var Jo=.45,E0=.75;function r2(t,e){return t===0?.85:e%2===0&&t===e/2?.55:e%4===0&&t%(e/4)===0?.4:.15}function Vs(t,e={}){let n=t.length,{depth:r=0,seed:s=1,pass:o=0,maxShift:a=Jo}=e,i=new Array(n).fill(0);if(!n||r<=0)return i;let l=Xt(t);if(l.length<2)return i;let c=Vr(s,o),u=0;for(let f of l){let h=r2(f,n);u=u*(1-h)+(c()*2-1)*r*E0;let g=Math.max(-a,Math.min(a,u));i[f]=f===0?0:g}return i}function Hs(t){let e=t.length,n=new Array(e).fill(1);if(!e)return n;for(let r=0;r<e;r++){let s=t[(r+1)%e];n[r]=Math.max(.25,1+(s-t[r]))}return n}C();function Uu(t,e=.5,n={}){let{preserveOnsetCount:r=!0,allowMicroTiming:s=!1,mutationStyle:o="balanced",constrainToGrid:a=!0,respectMeter:i=!0}=n;if(!Array.isArray(t)||t.length===0)throw new Error("Invalid original pattern for mutation");let l=t.length,c=d2(t);if(c.length===0)return{pattern:[...t],mutated:[...t],originalOnsets:[],mutatedOnsets:[],mutationAmount:0,displacement:0};let u=s2(c,l,e,o,n),f=new Array(l).fill(!1);u.forEach(g=>{g>=0&&g<l&&(f[g]=!0)});let h=h2(c,u,l);return{pattern:[...t],mutated:f,originalOnsets:c,mutatedOnsets:u,mutationAmount:e,displacement:h,mutationStyle:o,description:`${o} mutation (${Math.round(e*100)}% displacement)`}}function s2(t,e,n,r,s){let o=[];for(let a of t){let i=a;switch(r){case"balanced":i=N0(a,e,n);break;case"groove":i=o2(a,e,n);break;case"syncopate":i=a2(a,e,n);break;case"straighten":i=i2(a,e,n);break;case"swing":i=l2(a,e,n);break;case"shuffle":i=c2(a,e,n);break}if(i=Math.round(i)%e,i<0&&(i+=e),!o.includes(i))o.push(i);else{let l=m2(i,o,e);l!==-1&&o.push(l)}}return o.sort((a,i)=>a-i)}function N0(t,e,n){let r=Math.floor(e*.25),s=(Math.random()-.5)*2*r*n;return t+s}function o2(t,e,n){let r=u2(e),o=(p2(t,r)-t)*n;return t+o}function a2(t,e,n){if(Bu(e).includes(t)){let s=f2(t,e),o=s[Math.floor(Math.random()*s.length)];return t+(o-t)*n}return N0(t,e,n*.5)}function i2(t,e,n){let o=(Bu(e).reduce((a,i)=>{let l=Math.abs(t-i),c=Math.abs(t-a);return l<c?i:a})-t)*n;return t+o}function l2(t,e,n){let r=e/8;if(t%r>r/2){let o=r*.15*n;return t+o}return t}function c2(t,e,n){let r=e/16,s=t%(r*2);if(s>=r&&s<r*2){let o=r*.2*n;return t+o}return t}function d2(t){return t.map((e,n)=>e?n:-1).filter(e=>e!==-1)}function Bu(t){let e=Math.floor(t/4);return[0,e,e*2,e*3].filter(n=>n<t)}function u2(t){let e=[],n=t/16;for(let r=0;r<16;r++){let s=Math.floor(r*n);s<t&&!e.includes(s)&&e.push(s)}return e}function p2(t,e){return e.reduce((n,r)=>{let s=Math.abs(t-r),o=Math.abs(t-n);return s<o?r:n})}function f2(t,e){let n=Bu(e),r=Math.floor(e/4),s=Math.floor(e/8),o=[];for(let a=-s;a<=s;a++){let i=(t+a+e)%e;!n.includes(i)&&i!==t&&o.push(i)}return o}function m2(t,e,n){for(let r=1;r<n/2;r++){let s=(t+r)%n,o=(t-r+n)%n;if(!e.includes(s))return s;if(!e.includes(o))return o}return-1}function h2(t,e,n){if(t.length!==e.length)return{average:0,total:0,normalized:0};let r=0;for(let a=0;a<t.length;a++){let i=t[a],l=e[a],c=Math.abs(l-i),u=n-c,f=Math.min(c,u);r+=f}let s=r/t.length,o=s/(n/4);return{total:r,average:s,normalized:Math.min(1,o)}}C();var M0=50,g2=1/8,b2=/^@([+-]?)(\d+)(?:(ms)|\/(\d+))?$/;function Gs(t){let e=[],n="",r=0;for(let s=0;s<t.length;s++){let o=t[s];if(o==="("||o==="["||o==="{"?r++:(o===")"||o==="]"||o==="}")&&r--,o==="@"&&r===0){let a=s+1;for((t[a]==="+"||t[a]==="-")&&a++;a<t.length&&/\d/.test(t[a]);)a++;if(t.slice(a,a+2)==="ms")a+=2;else if(t[a]==="/"&&/\d/.test(t[a+1]??""))for(a++;a<t.length&&/\d/.test(t[a]);)a++;n+=t.slice(s,a),s=a-1;continue}if(o==="/"&&r===0){e.push(n),n="";continue}n+=o}return e.push(n),e.map(s=>s.trim()).filter(s=>s!=="")}function v2(t){let e=t.lastIndexOf("@");if(e===-1)return{rest:t,offset:null};let n=t.slice(e),r=b2.exec(n);if(!r)return{rest:t,offset:null,error:`bad offset "${n}" \u2014 try @+12ms or @-1/32`};let s=r[1]==="-"?-1:1,o=Number(r[2]);if(r[4]!==void 0){let a=Number(r[4]);return a===0?{rest:t,offset:null,error:`bad offset "${n}" \u2014 zero denominator`}:o/a>g2?{rest:t,offset:null,error:`offset ${n} beyond \xB11/8 \u2014 that's a different rhythm, not a feel`}:{rest:t.slice(0,e).trim(),offset:{kind:"frac",num:s*o,den:a}}}return o>M0?{rest:t,offset:null,error:`offset ${n} beyond \xB1${M0}ms \u2014 that's a different rhythm, not a feel`}:{rest:t.slice(0,e).trim(),offset:{kind:"ms",ms:s*o}}}function y2(t,e){for(;e;)[t,e]=[e,t%e];return t}var x2=(t,e)=>t/y2(t,e)*e;function w2(t){let e=String(t).split("|").map(n=>n.trim()).filter(n=>n!=="");return e.length?e:[String(t).trim()]}function Ws(t,e={n:16},n=[]){let r=Gs(String(t||"").trim());if(!r.length)return{ok:!1,lanes:[],lcm:0,error:"empty poly pattern"};let s=[];for(let a=0;a<r.length;a++){let i=r[a],l=`lane${a+1}`,c=/^([A-Za-z][\w-]*)\s*=\s*(.+)$/.exec(i);c&&(l=c[1],i=c[2]);let{rest:u,offset:f,error:h}=v2(i);if(h)return{ok:!1,lanes:[],lcm:0,error:`${l}: ${h}`};let g=w2(u),v=g.length,x=v?((n[a]??0)%v+v)%v:0,M=g[x],m=js(M),p=m?m.base:M,b=Tt(p,e);if(!b.ok)return{ok:!1,lanes:[],lcm:0,error:`${l}: ${b.error??`unparsed "${p}"`}`};s.push({label:l,sceneCount:v,sceneIndex:x,scenes:g,steps:b.steps,progressive:m,accents:b.accents,accentPattern:b.accentPattern,microtiming:b.microtiming??null,longShort:b.longShort??null,longs:b.longs??null,offset:f,source:M,parsedLabel:b.label})}let o=s.reduce((a,i)=>x2(a,i.steps.length||1),1);return{ok:!0,lanes:s,lcm:o}}function k2(t){let e=/^lane\d+$/.test(t.label)?"":`${t.label}=`,n=t.offset==null?"":t.offset.kind==="ms"?`@${t.offset.ms>=0?"+":""}${t.offset.ms}ms`:`@${t.offset.num>=0?"+":""}${t.offset.num}/${t.offset.den}`,r=t.progressive?t.progressive.kind==="lengthen"?`*${t.progressive.step}`:`%${t.progressive.step}`:"";return`${e}${t.parsedLabel??t.source}${r}${n}`}function Vu(t,e,n={}){if(!t?.progressive)return t?.steps??[];let r=Math.max(1,Math.floor(e));return Fs(t.progressive,r,{parseBase:()=>({steps:t.steps}),...n}).steps}function cl(t){return t.lanes.map(k2).join(" / ")}C();var C0=2,S2=new Set([2,3,4,6,8,12,16,24]),E2=new Set([5,7,9]),N2=8,M2=8;function Hu(t){return S2.has(t)?-N2:E2.has(t)?0:M2}function A0(t,e,n){let r=n/e,s=new Array(e).fill(0),o=[],a=[],i=[];for(let c of t){let u=Math.round(c*e);if(u>=e||s[u])return null;s[u]=1;let f=c*e-u;o.push(u),i.push(f),a.push(f*r)}let l=Math.sqrt(a.reduce((c,u)=>c+u*u,0)/a.length);return{n:e,steps:s,onsetSteps:o,residualMs:a,residualSteps:i,rmsMs:l}}function Gu(t,e){let n=Math.max(0,Math.min(1,1-t/(e/2))),r=n>=.8?"tight":n>=.6?"loose":"rough";return{value:n,label:r}}function dl(t,e={}){let{closed:n=!0,minSteps:r=2,maxSteps:s=32,alternatives:o=3}=e,a=(t||[]).filter(Number.isFinite),i=n?3:2;if(a.length<i)return{ok:!1,reason:n?"Tap at least two onsets, then the 1 again to close the cycle.":"Tap at least two onsets."};for(let p=1;p<a.length;p++)if(a[p]<=a[p-1])return{ok:!1,reason:"Tap times must increase."};let l=a[0],c=n?a[a.length-1]-l:e.cycleMs;if(!(c>0))return{ok:!1,reason:"No cycle length: close the loop by tapping the 1 again."};let u=n?a.slice(0,-1):a,f=u.map(p=>(p-l)/c);if(f.some(p=>p>=1))return{ok:!1,reason:"A tap falls after the cycle's end."};let h=[];for(let p=Math.max(r,u.length);p<=s;p++){let b=A0(f,p,c);if(!b)continue;let w=b.rmsMs+C0*p+Hu(p);h.push({...b,cost:w})}if(!h.length)return{ok:!1,reason:"Taps are too close together to tell apart on any grid up to "+s+" steps."};h.sort((p,b)=>p.cost-b.cost);let g=h[0],v=c/g.n,x=new Array(g.n).fill(0),M=new Array(g.n).fill(0);g.onsetSteps.forEach((p,b)=>{let w=Math.max(-Jo,Math.min(Jo,g.residualSteps[b]));x[p]=w,M[p]=w*v});let m=[];for(let p of h.slice(1)){if(m.length>=o)break;if(Hu(p.n)>0||p.n%g.n===0&&p.onsetSteps.every((k,N)=>k===g.onsetSteps[N]*(p.n/g.n))||m.some(k=>k.n%p.n===0||p.n%k.n===0))continue;let w=Gu(p.rmsMs,c/p.n);w.label!=="rough"&&m.push({n:p.n,steps:p.steps,rmsMs:p.rmsMs,fit:w})}return{ok:!0,cycleMs:c,taps:u.length,n:g.n,steps:g.steps,stepMs:v,feelMs:M,feelSteps:x,onsets:g.onsetSteps.map(p=>({step:p,ms:M[p]})),fit:Gu(g.rmsMs,v),rmsMs:g.rmsMs,alternatives:m}}function Wu(t,e,n=4,r=40,s=240){let o=6e4/(t/e*n);return o>=r&&o<=s?o:null}C();var C2="http://www.w3.org/2000/svg",A2=Math.PI*2,Ee=(t,e={})=>{let n=document.createElementNS(C2,t);for(let r in e)n.setAttribute(r,e[r]);return n},Lt=(t,e)=>A2*t/e-Math.PI/2,Ze=(t,e,n,r)=>[t+n*Math.cos(r),e+n*Math.sin(r)],I2=(t,e,n)=>`Step ${t}${e[t]&&n[t]?", accented":""}`;function T0(t,e,n,r,s){if(t.key==="Enter"||t.key===" "){t.preventDefault(),r(e);return}let o=null;t.key==="ArrowRight"||t.key==="ArrowDown"?o=(e+1)%n:t.key==="ArrowLeft"||t.key==="ArrowUp"?o=(e-1+n)%n:t.key==="Home"?o=0:t.key==="End"&&(o=n-1),o!==null&&(t.preventDefault(),s(o))}function L0(t,e,n,r,s){t.setAttribute("role","button"),t.setAttribute("aria-label",I2(e,r,s)),t.setAttribute("aria-pressed",String(!!r[e])),t.setAttribute("tabindex",e===n?"0":"-1")}function T2(t,e,n,r,s,o,a=.12){let i=Math.PI/o,l=i*a,c=Lt(s,o)-i+l,u=Lt(s,o)+i-l,f=u-c>Math.PI?1:0,[h,g]=Ze(t,e,r,c),[v,x]=Ze(t,e,r,u),[M,m]=Ze(t,e,n,u),[p,b]=Ze(t,e,n,c);return[`M ${h.toFixed(2)} ${g.toFixed(2)}`,`A ${r} ${r} 0 ${f} 1 ${v.toFixed(2)} ${x.toFixed(2)}`,`L ${M.toFixed(2)} ${m.toFixed(2)}`,`A ${n} ${n} 0 ${f} 0 ${p.toFixed(2)} ${b.toFixed(2)}`,"Z"].join(" ")}var I0=["ink","moss","plum"],_0=t=>({ink:"var(--es-accent)",rose:"var(--es-dim-pressure)",moss:"var(--es-dim-expr)",plum:"var(--es-dim-slide)"})[t]||"var(--es-accent)";function R0(t,e,n,r,s,o,{gate:a=1,trimSteps:i=.4}={}){let l=Math.max(.12,s*a-i),c=Lt(r,o),u=Lt(r+l,o),[f,h]=Ze(t,e,n,c),[g,v]=Ze(t,e,n,u),x=l/o>.5?1:0;return`M ${f.toFixed(1)} ${h.toFixed(1)} A ${n} ${n} 0 ${x} 1 ${g.toFixed(1)} ${v.toFixed(1)}`}function L2(t,e,n,r,s){let o=[];for(let a=0;a<s;a++){if(!r[a])continue;let[i,l]=Ze(t,e,n,Lt(a,s));o.push(`${i.toFixed(1)},${l.toFixed(1)}`)}return o}function P0(t,e,n,r,s,o){let a=L2(t,e,n,r,s);return a.length?Ee(a.length>2?"polygon":"polyline",{points:a.join(" "),fill:"none",stroke:o,"stroke-width":1.5,"stroke-dasharray":"4 3","stroke-linejoin":"round",opacity:.85}):null}function O0(t,e={}){let n={steps:[],accents:[],playhead:-1,showCog:!0,showLabels:!1,showPolygon:!1,lane:"ink",...e},r=Ee("svg",{viewBox:"0 0 320 320",role:"img"});r.setAttribute("aria-label","Rhythm circle"),r.style.width="100%",r.style.height="auto",r.style.display="block";let s=Ee("g"),o=Ee("g");r.append(s,o),t.replaceChildren(r);let a=-1,i=0,l=h=>{n.onToggle&&n.onToggle(h,n.steps[h])};function c(h){i=h,[...o.children].forEach((g,v)=>g.setAttribute("tabindex",v===h?"0":"-1")),o.children[h]?.focus()}function u(h){let g=o.contains(document.activeElement);i>=h&&(i=0);let v=160,x=160,M=118,m=[];for(let p=0;p<h;p++){let[b,w]=Ze(v,x,M,Lt(p,h)),k=Ee("circle",{cx:b,cy:w,r:16,fill:"transparent",style:"cursor:pointer"});k.addEventListener("click",()=>{i=p,l(p)}),k.addEventListener("keydown",N=>T0(N,p,a,l,c)),k.addEventListener("focus",()=>{i=p,k.setAttribute("stroke","var(--es-fg)"),k.setAttribute("stroke-width","2"),k.setAttribute("stroke-dasharray","3 2")}),k.addEventListener("blur",()=>{k.removeAttribute("stroke"),k.removeAttribute("stroke-width"),k.removeAttribute("stroke-dasharray")}),m.push(k)}o.replaceChildren(...m),a=h,g&&o.children[i]?.focus()}function f(){n.onToggle&&(n.steps.length||1)!==a&&u(n.steps.length||1),n.onToggle&&(r.setAttribute("role","group"),[...o.children].forEach((D,G)=>L0(D,G,i,n.steps,n.accents)));let{steps:h,accents:g,playhead:v}=n,x=h.length||1,M=160,m=160,p=118,b=34,w=[],k=_0(n.lane),N="var(--es-dim-pressure)";w.push(Ee("circle",{cx:M,cy:m,r:p,fill:"none",stroke:"var(--es-border)","stroke-width":1})),w.push(Ee("circle",{cx:M,cy:m,r:b,fill:"none",stroke:"var(--es-border)","stroke-width":1}));for(let D=0;D<x;D++){let G=Lt(D,x),[X,ae]=Ze(M,m,b,G),Y=D===0;w.push(Ee("line",{x1:M,y1:m,x2:X,y2:ae,stroke:"var(--es-border-soft)","stroke-width":Y?1.5:.75}))}let A=[],T=[];for(let D=0;D<x;D++){if(!h[D])continue;A.push(D);let G=!!g[D];w.push(Ee("path",{d:R0(M,m,p,D,ll(h,D),x),fill:"none",stroke:G?N:k,"stroke-width":G?15:11,"stroke-linecap":"round"}));let[X,ae]=Ze(M,m,p,Lt(D,x));T.push(Ee("circle",{cx:X.toFixed(1),cy:ae.toFixed(1),r:G?9:7.5,fill:G?N:k,stroke:"var(--es-bg-raised)","stroke-width":2.5})),T.push(Ee("circle",{cx:X.toFixed(1),cy:ae.toFixed(1),r:2,fill:"var(--es-bg-raised)"}))}if(n.showPolygon){let D=P0(M,m,p,h,x,"var(--es-fg-muted)");D&&w.push(D)}if(w.push(...T),n.showCog&&A.length>=1){let D=il(h),G=Lt(D.angleSteps,x),[X,ae]=Ze(M,m,p*D.magnitude,G);D.magnitude>.012?(w.push(Ee("line",{x1:M,y1:m,x2:X,y2:ae,stroke:"var(--es-fg-muted)","stroke-width":1.5,"stroke-dasharray":"3 3"})),w.push(Ee("circle",{cx:X,cy:ae,r:4,fill:"var(--es-fg-muted)"}))):w.push(Ee("circle",{cx:M,cy:m,r:6,fill:"none",stroke:"var(--es-dim-expr)","stroke-width":2}))}v>=0&&v<x&&w.push(Ee("path",{d:T2(M,m,b-6,p+10,v,x,0),fill:`color-mix(in oklab, ${k} 16%, transparent)`}));let z=x<=16?1:x<=32?2:Math.ceil(x/16);for(let D=0;D<x;D++){let G=!!h[D];if(n.showLabels&&(G||D%z===0)){let[X,ae]=Ze(M,m,p+22,Lt(D,x)),Y=Ee("text",{x:X,y:ae,"text-anchor":"middle","dominant-baseline":"central","font-size":11,"font-family":"var(--es-font-mono)",fill:G?"var(--es-fg)":"var(--es-fg-muted)"});Y.textContent=D,w.push(Y)}}s.replaceChildren(...w)}return f(),{update(h){Object.assign(n,h),f()},el:r}}function D0(t,e={}){let n={steps:[],accents:[],playhead:-1,group:4,lane:"ink",...e},r=document.createElement("div");r.className="serpe-steplane",t.replaceChildren(r);let s=[],o=-1,a=-1,i=-1,l=0,c=g=>{n.onToggle&&n.onToggle(g,n.steps[g])};function u(g){l=g,s.forEach((v,x)=>{v.hasAttribute("tabindex")&&(v.tabIndex=x===g?0:-1)}),s[g]?.focus()}function f(g,v,x){let M=r.contains(document.activeElement);l>=g&&(l=0),s=[];for(let m=0;m<g;m++){let p=document.createElement("div");if(p.className="serpe-step",p.addEventListener("click",()=>{l=m,c(m)}),p.addEventListener("keydown",b=>{n.onToggle&&T0(b,m,s.length,c,u)}),p.addEventListener("focus",()=>{l=m}),m%x===0){let b=document.createElement("span");b.className="serpe-step-n",b.textContent=m,p.appendChild(b)}s.push(p)}r.style.setProperty("--cols",v),r.replaceChildren(...s),o=g,a=v,i=x,M&&s[l]?.focus()}function h(){let{steps:g,accents:v,playhead:x,group:M}=n,m=g.length,p=Math.max(1,Math.ceil(m/16)),b=Math.ceil(m/p),w=m<=16?1:m<=32?2:Math.ceil(m/16);n.onToggle&&(r.setAttribute("role","group"),r.setAttribute("aria-label","Steps")),(m!==o||b!==a||w!==i)&&f(m,b,w);for(let k=0;k<m;k++){let N=s[k];n.onToggle&&L0(N,k,l,g,v),N.classList.toggle("on",!!g[k]),N.classList.toggle("acc",!!v[k]),N.classList.toggle("here",k===x),N.classList.toggle("beat",!!(M&&k%M===0))}}return h(),{update(g){Object.assign(n,g),h()},el:r}}function $0(t,e={}){let n={lanes:[],lanePh:[],muted:[],showPolygon:!1,...e},r=Ee("svg",{viewBox:"0 0 320 320",role:"img"});r.setAttribute("aria-label","Poly lane rings"),r.style.width="100%",r.style.height="auto",r.style.display="block";let s=Ee("g");r.append(s),t.replaceChildren(r);let o=128,a=34,i=26,l=11,c=l+4,u=7.5,f=9,h="var(--es-dim-pressure)";function g(){let{lanes:v,lanePh:x,muted:M}=n,m=160,p=160,b=v.length>1?Math.min(a,(o-i)/(v.length-1)):a,w=[];v.forEach((k,N)=>{let A=o-N*b,T=k.steps.length||1,z=_0(I0[N%I0.length]),D=[];D.push(Ee("circle",{cx:m,cy:p,r:A,fill:"none",stroke:"var(--es-border)","stroke-width":1}));for(let Y=0;Y<T;Y++){let he=Lt(Y,T),Q=Y===0?7:4,[ce,H]=Ze(m,p,A-Q,he),[Z,ee]=Ze(m,p,A+Q,he);D.push(Ee("line",{x1:ce.toFixed(1),y1:H.toFixed(1),x2:Z.toFixed(1),y2:ee.toFixed(1),stroke:Y===0?"var(--es-fg-muted)":"var(--es-border-soft)","stroke-width":Y===0?2:1}))}let G=[];for(let Y=0;Y<T;Y++){if(!k.steps[Y])continue;let he=!!(k.accents&&k.accents[Y]);D.push(Ee("path",{d:R0(m,p,A,Y,ll(k.steps,Y),T),fill:"none",stroke:he?h:z,"stroke-width":he?c:l,"stroke-linecap":"round"}));let[Q,ce]=Ze(m,p,A,Lt(Y,T));G.push(Ee("circle",{cx:Q.toFixed(1),cy:ce.toFixed(1),r:he?f:u,fill:he?h:z,stroke:"var(--es-bg-raised)","stroke-width":2.5})),G.push(Ee("circle",{cx:Q.toFixed(1),cy:ce.toFixed(1),r:2,fill:"var(--es-bg-raised)"}))}if(Array.isArray(n.showPolygon)?!!n.showPolygon[N]:!!n.showPolygon){let Y=P0(m,p,A,k.steps,T,z);Y&&D.push(Y)}if(D.push(...G),x[N]>=0&&x[N]<T){let Y=Lt(x[N],T),[he,Q]=Ze(m,p,A-11,Y),[ce,H]=Ze(m,p,A+11,Y);D.push(Ee("line",{x1:he.toFixed(1),y1:Q.toFixed(1),x2:ce.toFixed(1),y2:H.toFixed(1),stroke:"var(--es-fg)","stroke-width":1.5}))}let ae=Ee("g",{opacity:M[N]?.35:1});ae.append(...D),w.push(ae)}),s.replaceChildren(...w),r.setAttribute("aria-label",_2(v,M))}return g(),{update(v){Object.assign(n,v),g()},el:r}}function _2(t=[],e=[]){if(!t.length)return"Poly lane rings: no lanes";let n=t.map((r,s)=>{let o=r.steps.length,a=[],i=[],l=[];for(let f=0;f<o;f++)r.steps[f]&&(a.push(f+1),r.accents&&r.accents[f]&&i.push(f+1),r.longs&&r.longs[f]&&l.push(f+1));let c=r.label&&!/^lane\d+$/i.test(r.label)?` (${r.label})`:"",u=`Lane ${s+1}${c}: ${a.length} of ${o} steps, on ${a.join(", ")||"none"}`;return i.length&&(u+=`; accented on ${i.join(", ")}`),l.length&&(u+=`; sustained on ${l.join(", ")}`),e[s]&&(u+="; muted"),u});return`${t.length} lane${t.length===1?"":"s"}. ${n.join(". ")}.`}C();function qu(t){let e=(t||"").trim().replace(/^[A-Za-z_][\w-]*\s*=\s*/,"");return/^E\(/i.test(e)?"Euclidean":/^P\(/i.test(e)?"Polygon":/^R\(/i.test(e)?"Random":/^[BWD]\(/i.test(e)?"Barlow":/^0x|:\d/.test(e)?"Numeric":/^[[{]/.test(e)?"Explicit":"Other"}function Ku(t){let e=[],n=[],r=[];try{let o=Ws(t,{n:16});if(o.ok){o.lanes.length>1&&e.push(`poly ${o.lanes.length}`);for(let i of o.lanes){let l=i.steps.map(Boolean),c=Bs(l);c.best&&n.push(c.best.formula);let u=ir(l).foot;u&&u!=="none"&&u!=="mixed"&&u!=="complex"&&r.push(u)}let a=Math.max(...o.lanes.map(i=>i.sceneCount??1));a>1&&e.push(`scenes ${a}`),o.lanes.some(i=>i.progressive)&&e.push("progressive"),o.lanes.some(i=>i.accents?.some(Boolean))&&e.push("accents"),o.lanes.some(i=>i.longShort)&&e.push("durations"),o.lanes.some(i=>i.offset!=null)&&e.push("offset"),o.lanes.some(i=>i.microtiming?.depth>0)&&e.push("microtiming")}}catch{}let s=o=>[...new Set(o)];return{readings:s(n),feet:s(r),layers:e}}C();function R2(t){let e=String(t??"").trim().toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"");return/^[a-z_]/.test(e)?e:`lane-${e||"x"}`}function z0(t){let e=t&&t.envelope==="enkerli-library-item";if(e&&!(t.kind==="pattern"&&t.format==="mtilt-groove"))return null;let n=e?t.payload:t;if(!n||!Array.isArray(n.lanes)||!(n.stepsPerBar>0)||!(n.bars>0))return null;let r=n.stepsPerBar*n.bars,s=[];for(let o of n.lanes){if(!o||!Array.isArray(o.hits))continue;let a=new Set(o.hits.map(l=>l.step).filter(l=>Number.isInteger(l)&&l>=0&&l<r));if(!a.size)continue;let i=Array.from({length:r},(l,c)=>a.has(c)?"1":"0").join("");s.push({label:R2(o.name),gm:o.gm,held:!!o.held,steps:i})}return s.length?{upi:s.map(o=>`${o.label}=${o.steps}`).join(" / "),title:e&&typeof t.title=="string"&&t.title||"Groove",lanes:s.map(({label:o,gm:a,held:i})=>({label:o,gm:a,held:i}))}:null}C();var P2=(()=>{try{return!1}catch{return!0}})();function j0({steps:t,accents:e,poly:n,displayPoly:r}={}){if(!r&&O2(n)){let s="soundingPattern: a lane carries progression but no displayPoly was supplied \u2014 this would play/draw the TYPED pattern, which never advances. See apps/serpe/engine/sounding.js.";if(P2)throw new Error(s);console.error(s)}return{steps:t??[],accents:e??[],poly:r??n??null}}function O2(t){return!!t?.lanes?.some(e=>e.progressive)}C();function D2(t,e=4){return 60/t/(e||4)*1e3}function F0({lane:t,refSteps:e,polyLock:n,tempo:r,group:s=4}){let o=D2(r,s);return n==="step"?o:o*((e||1)/(t.steps.length||1))}function U0(t,e){return t.offset?t.offset.kind==="ms"?t.offset.ms:t.offset.num/t.offset.den*4*(6e4/e):0}var B0={app:"serpe",v:1,params:[{id:"steps",label:"Steps",unit:"count",min:1,max:128,default:8,step:1},{id:"tempo",label:"Tempo",unit:"bpm",min:20,max:300,default:120,step:1},{id:"swing",label:"Swing",unit:"ratio",min:0,max:1,default:0,step:.01}],commands:[{name:"rotate",label:"Rotate",args:[{id:"by",unit:"count",min:-64,max:64,default:1}]},{name:"invert",label:"Invert"},{name:"complement",label:"Complement"},{name:"mutate",label:"Mutate",args:[{id:"amount",unit:"ratio",min:0,max:1,default:.5}]}]};C();C();C();C();C();C();C();C();var ul=["proggenie","midicurator","serpe","vane","drawnqurve","pitchfold","exquisite-fingerings","pickpcs","chord-dictionary","drums","rnd-companion","learner","consort","gloriarp","workspace","twirl","takeplayer","fieldwork","menagerie","cushion","trace","flue","clair","external"];var z2=["envelope","envelopeVersion","id","kind","format","formatVersion","title","app","savedAt","provenance"],v6=[...z2,"creator","facets","tags","payload","payloadRef"];var Yu="enkerli-suite",j2=1,F2=["scale","chord","progression","pattern","manifest","param","command","note","bar-plan"],W0=["ratio","percent","count","semitone","cents","pc","pc-mask","rhythm-mask","bpm","ms","hz","db","bool","enum"],V0=["set","report","observe"],H0=["kit","bass","keys"];function U2(){return globalThis.crypto?.randomUUID?.()??`msg${Date.now().toString(36)}-${Math.floor(Math.random()*1e9).toString(36)}`}function B2(){return new Date().toISOString().replace(/\.\d{3}Z$/,"Z")}function q0(t,e,n,r={}){return{protocol:Yu,v:j2,id:r.id??U2(),from:t,to:r.to??"*",sentAt:r.sentAt??B2(),type:e,body:n}}function K0(t,e,n={}){return q0(t,"param",{mode:"set",...e},n)}function Y0(t,e,n={}){return q0(t,"command",e,n)}var V2=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;function _t(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function Q0(t){let e=[],n=r=>e.push(r);if(!_t(t))return{ok:!1,errors:["message: not an object"]};if(t.protocol!==Yu&&n(`protocol: must be "${Yu}"`),(!Number.isInteger(t.v)||t.v<1)&&n("v: integer \u2265 1 required"),(typeof t.id!="string"||t.id.length<8)&&n("id: string \u2265 8 chars required"),ul.includes(t.from)||n(`from: not in the app vocabulary (${String(t.from)})`),t.to!=="*"&&!ul.includes(t.to)&&n(`to: "*" or an app id required (${String(t.to)})`),(typeof t.sentAt!="string"||!V2.test(t.sentAt))&&n("sentAt: absolute ISO 8601 required"),F2.includes(t.type)||n(`type: not a known message type (${String(t.type)})`),!_t(t.body))n("body: object required");else{let r=t.body,s=(o,a)=>Number.isInteger(o)&&o>=0&&o<2**a;switch(t.type){case"scale":s(r.mask,12)||n("body.mask: 12-bit integer required (leftmost = LSB)"),r.root!==void 0&&!(Number.isInteger(r.root)&&r.root>=0&&r.root<=11)&&n("body.root: pitch class 0\u201311 required");break;case"chord":r.pcs!==void 0&&!s(r.pcs,12)&&n("body.pcs: 12-bit integer required"),r.notes!==void 0&&(!Array.isArray(r.notes)||r.notes.some(o=>!Number.isInteger(o)||o<0||o>127))&&n("body.notes: array of MIDI notes 0\u2013127 required"),r.pcs===void 0&&r.notes===void 0&&r.symbol===void 0&&n("body: chord needs at least one of pcs / notes / symbol");break;case"progression":_t(r.prog)||n("body.prog: the canonical Progression object required");break;case"pattern":{if((!Number.isInteger(r.steps)||r.steps<1||r.steps>128)&&n("body.steps: integer 1\u2013128 required"),(!Number.isInteger(r.mask)||r.mask<0)&&n("body.mask: non-negative integer required (leftmost = LSB)"),r.lanes!==void 0){if(!Array.isArray(r.lanes)||r.lanes.length===0){n("body.lanes: non-empty array of lanes required when present");break}r.lanes.length>16&&n("body.lanes: at most 16 lanes"),r.lanes.forEach((a,i)=>{if(!_t(a)){n(`body.lanes[${i}]: object required`);return}(!Number.isInteger(a.steps)||a.steps<1||a.steps>128)&&n(`body.lanes[${i}].steps: integer 1\u2013128 required`),(!Number.isInteger(a.mask)||a.mask<0)&&n(`body.lanes[${i}].mask: non-negative integer required`),a.accents!==void 0&&(!Number.isInteger(a.accents)||a.accents<0)&&n(`body.lanes[${i}].accents: non-negative integer mask required`),a.longs!==void 0&&(!Number.isInteger(a.longs)||a.longs<0)&&n(`body.lanes[${i}].longs: non-negative integer mask required`),a.lsRatio!==void 0&&(typeof a.lsRatio!="number"||!(a.lsRatio>0))&&n(`body.lanes[${i}].lsRatio: positive number required`),a.note!==void 0&&(!Number.isInteger(a.note)||a.note<0||a.note>127)&&n(`body.lanes[${i}].note: integer 0\u2013127 required`)});let o=r.lanes[0];_t(o)&&(o.steps!==r.steps||o.mask!==r.mask)&&n("body.lanes[0] must match body.steps/body.mask \u2014 they describe the same lane")}break}case"manifest":W2(r,n);break;case"param":q2(r,n);break;case"command":(typeof r.name!="string"||r.name.length===0)&&n("body.name: non-empty command name required"),r.args!==void 0&&!_t(r.args)&&n("body.args: object of named arguments required");break;case"note":(!Array.isArray(r.notes)||r.notes.length===0||r.notes.some(o=>!Number.isInteger(o)||o<0||o>127))&&n("body.notes: non-empty array of MIDI notes 0\u2013127 required"),r.velocity!==void 0&&!(Number.isInteger(r.velocity)&&r.velocity>=0&&r.velocity<=127)&&n("body.velocity: integer 0\u2013127 required"),r.channel!==void 0&&!(Number.isInteger(r.channel)&&r.channel>=1&&r.channel<=16)&&n("body.channel: integer 1\u201316 required"),r.gate!==void 0&&r.gate!=="on"&&r.gate!=="off"&&n('body.gate: "on" or "off" required'),r.durationMs!==void 0&&!(typeof r.durationMs=="number"&&r.durationMs>0)&&n("body.durationMs: positive number required"),r.env!==void 0&&!(Array.isArray(r.env)&&r.env.every(o=>typeof o=="object"&&o!==null&&typeof o.at=="number"&&typeof o.value=="number"))&&n("body.env: array of {at, value} numbers required"),r.glideMs!==void 0&&!(typeof r.glideMs=="number"&&r.glideMs>=0)&&n("body.glideMs: non-negative number required");break;case"bar-plan":H2(r,n);break}}return{ok:e.length===0,errors:e}}function H2(t,e){let n=o=>typeof o=="number"&&o>=0&&o<=1;t.v!==1&&e("body.v: 1 required"),(!Number.isInteger(t.bar)||t.bar<0)&&e("body.bar: integer \u2265 0 required");let r=t.steps,s=Number.isInteger(r)&&r>=1&&r<=64;if(s||e("body.steps: integer 1\u201364 required"),!Array.isArray(t.chords)||t.chords.length===0?e("body.chords: non-empty array required"):t.chords.forEach((o,a)=>{!_t(o)||typeof o.symbol!="string"||o.symbol.length===0?e(`body.chords[${a}].symbol: non-empty string required`):(!Number.isInteger(o.step)||o.step<0||s&&o.step>=r)&&e(`body.chords[${a}].step: integer within the bar's steps required`)}),(typeof t.next!="string"||t.next.length===0)&&e("body.next: the next chord's symbol required"),(!Number.isInteger(t.seed)||t.seed<0||t.seed>4294967295)&&e("body.seed: integer 0\u20134294967295 required"),n(t.energy)||e("body.energy: number 0\u20131 required"),n(t.follow)||e("body.follow: number 0\u20131 required"),H0.includes(t.leader)||e(`body.leader: one of ${H0.join("|")} required`),typeof t.fill!="boolean"&&e("body.fill: boolean required"),!_t(t.accents))e("body.accents: object of masks required");else for(let[o,a]of Object.entries(t.accents))(!Number.isInteger(a)||a<0||s&&a>=2**r)&&e(`body.accents.${o}: mask over the bar's steps required (leftmost = LSB)`);t.phrase!==void 0&&!(_t(t.phrase)&&Number.isInteger(t.phrase.at)&&Number.isInteger(t.phrase.of)&&t.phrase.of>=1&&t.phrase.at>=0&&t.phrase.at<t.phrase.of)&&e("body.phrase: {at, of} with 0 \u2264 at < of required"),t.style!==void 0&&typeof t.style!="string"&&e("body.style: string required")}var G2=new Set(W0);function G0(t,e,n,r){if(!_t(t)){n(`${e}: object required`);return}(typeof t[r]!="string"||t[r].length===0)&&n(`${e}.${r}: non-empty string required`),r==="id"&&t.label!==void 0&&typeof t.label!="string"&&n(`${e}.label: string required`),G2.has(t.unit)||n(`${e}.unit: one of ${W0.join("|")} required (${String(t.unit)})`);let s=["min","max","default"];for(let o of s)(typeof t[o]!="number"||!Number.isFinite(t[o]))&&n(`${e}.${o}: finite number required`);typeof t.min=="number"&&typeof t.max=="number"&&t.min>t.max&&n(`${e}: min must be \u2264 max`),typeof t.default=="number"&&typeof t.min=="number"&&typeof t.max=="number"&&(t.default<t.min||t.default>t.max)&&n(`${e}.default: must be within [min, max]`),t.step!==void 0&&(typeof t.step!="number"||t.step<=0)&&n(`${e}.step: positive number required`),t.scale!==void 0&&t.scale!=="linear"&&t.scale!=="log"&&n(`${e}.scale: "linear" or "log" required`),t.scale==="log"&&typeof t.min=="number"&&t.min<=0&&n(`${e}: log scale requires min > 0`),t.unit==="enum"&&(!Array.isArray(t.values)||t.values.length===0)&&n(`${e}: enum unit requires a non-empty values[]`)}function W2(t,e){if(ul.includes(t.app)||e(`body.app: not in the app vocabulary (${String(t.app)})`),(!Number.isInteger(t.v)||t.v<1)&&e("body.v: integer \u2265 1 required"),!Array.isArray(t.params))e("body.params: array required");else{let n=new Set;t.params.forEach((r,s)=>{G0(r,`body.params[${s}]`,e,"id");let o=_t(r)?r.id:void 0;typeof o=="string"&&(n.has(o)&&e(`body.params[${s}].id: duplicate "${o}"`),n.add(o))})}Array.isArray(t.commands)?t.commands.forEach((n,r)=>{if(!_t(n)){e(`body.commands[${r}]: object required`);return}(typeof n.name!="string"||n.name.length===0)&&e(`body.commands[${r}].name: non-empty string required`),typeof n.label!="string"&&e(`body.commands[${r}].label: string required`),n.args!==void 0&&(Array.isArray(n.args)?n.args.forEach((s,o)=>G0(s,`body.commands[${r}].args[${o}]`,e,"id")):e(`body.commands[${r}].args: array required`))}):e("body.commands: array required")}function q2(t,e){t.mode!==void 0&&!V0.includes(t.mode)&&e(`body.mode: one of ${V0.join("|")} required`);let n=t.id!==void 0,r=t.params!==void 0;n===r&&e("body: exactly one of single (id+value) or batch (params[]) required"),n&&((typeof t.id!="string"||t.id.length===0)&&e("body.id: non-empty string required"),(typeof t.value!="number"||!Number.isFinite(t.value))&&e("body.value: finite number required")),r&&(!Array.isArray(t.params)||t.params.length===0?e("body.params: non-empty array required"):t.params.forEach((s,o)=>{!_t(s)||typeof s.id!="string"||s.id.length===0?e(`body.params[${o}].id: non-empty string required`):(typeof s.value!="number"||!Number.isFinite(s.value))&&e(`body.params[${o}].value: finite number required`)}))}function K2(t){return t.param!==void 0}var X0={control:"ctrl",ctrl:"ctrl",option:"alt",alt:"alt",shift:"shift",cmd:"mod",command:"mod",meta:"mod",mod:"mod",super:"mod",win:"mod"},J0=["mod","ctrl","alt","shift"];function Z0(t){let e=t.toLowerCase().split("+").map(s=>s.trim()).filter(Boolean),n=[],r="";for(let s of e)if(X0[s]){let o=X0[s];n.includes(o)||n.push(o)}else r=s;return n.sort((s,o)=>J0.indexOf(s)-J0.indexOf(o)),[...n,...r?[r]:[]].join("+")}var e1=(t,e,n)=>Math.max(e,Math.min(n,t));function pl(t,e){let n=t;return e.step&&e.step>0&&(n=e.min+Math.round((n-e.min)/e.step)*e.step),e1(n,e.min,e.max)}function Y2(t,e,n={}){let s=(1<<(n.bits??7))-1,o=e1(t/s,0,1);if(n.curve==="toggle"||e.unit==="bool")return o>=.5?e.max:e.min;let i=(n.curve==="log"?"log":n.curve==="linear"?"linear":e.scale??"linear")==="log"&&e.min>0?e.min*Math.pow(e.max/e.min,o):e.min+o*(e.max-e.min);return pl(i,e)}function Q2(t){if(Array.isArray(t)){let e={};for(let n of t)e[n.app]=n;return e}return t}function X2(t,e,n){return t[e]?.params.find(r=>r.id===n)}function J2(t,e){return t.kind!==e.kind?!1:t.kind==="key"&&e.kind==="key"?Z0(t.combo)===Z0(e.combo):t.kind==="midi-cc"&&e.kind==="midi-cc"?t.cc===e.cc&&(t.channel===void 0||t.channel===e.channel):t.kind==="midi-note"&&e.kind==="midi-note"?t.note===e.note&&(t.channel===void 0||t.channel===e.channel):!1}var Z2=64;function t1(t,e,n,r={}){let s=Q2(n),o=r.from??"external",a=[];for(let i of t.bindings){if(!J2(i.trigger,e))continue;let l=i.action;if(K2(l)){let c=X2(s,l.app,l.param);if(!c)continue;let u;if(l.value!==void 0)u=pl(l.value,c);else if(e.kind==="midi-cc"){let f=i.trigger.kind==="midi-cc"?i.trigger.bits:void 0;u=Y2(e.value,c,{...f&&{bits:f},...l.curve&&{curve:l.curve}})}else e.kind,u=pl(c.default,c);a.push(K0(o,{mode:"set",id:l.param,value:u},{to:l.app}))}else{if(e.kind==="midi-cc"&&e.value<Z2||s[l.app]&&!s[l.app].commands.some(c=>c.name===l.command))continue;a.push(Y0(o,{name:l.command,...l.args&&{args:l.args}},{to:l.app}))}}return a}var ek={id:"serpe-default-keys",kind:"control-map",label:"Serpe keys",bindings:[{trigger:{kind:"key",combo:"["},action:{app:"serpe",command:"rotate",args:{by:-1}}},{trigger:{kind:"key",combo:"]"},action:{app:"serpe",command:"rotate",args:{by:1}}},{trigger:{kind:"key",combo:"i"},action:{app:"serpe",command:"invert"}},{trigger:{kind:"key",combo:"c"},action:{app:"serpe",command:"complement"}},{trigger:{kind:"key",combo:"m"},action:{app:"serpe",command:"mutate"}}]};function tk(t){let e=[];return t.ctrlKey&&e.push("ctrl"),t.altKey&&e.push("alt"),t.metaKey&&e.push("mod"),t.shiftKey&&e.push("shift"),e.push(String(t.key).toLowerCase()),e.join("+")}function n1(t,e){if(!e||e.to!=="serpe"&&e.to!=="*")return!1;let n=e.body||{};if(e.type==="pattern"){if(typeof t.setPattern!="function"||!Number.isInteger(n.steps)||n.steps<1||!Number.isFinite(n.mask))return!1;let r=Array.from({length:n.steps},(s,o)=>Math.floor(n.mask/2**o)%2);return t.setPattern(r),!0}if(e.type==="command")switch(n.name){case"rotate":return t.rotate(Number(n.args?.by??1)),!0;case"invert":return t.invert(),!0;case"complement":return t.complement(),!0;case"mutate":return t.mutate(n.args?.amount!=null?Number(n.args.amount):void 0),!0;default:return!1}if(e.type==="param"){let r=(s,o)=>{switch(s){case"tempo":return t.setTempo(Number(o)),!0;case"swing":return t.setSwing(Number(o)),!0;case"steps":return t.setSteps(Number(o)),!0;default:return!1}};if(Array.isArray(n.params))return n.params.reduce((s,o)=>r(o.id,o.value)||s,!1);if(typeof n.id=="string")return r(n.id,n.value)}return!1}function r1({getApi:t,manifests:e,channelName:n="enkerli-workspace"}){let r=a=>{let i=a.target;if(i&&/^(INPUT|TEXTAREA|SELECT)$/.test(i.tagName)||a.ctrlKey||a.metaKey||a.altKey)return;let l=t1(ek,{kind:"key",combo:tk(a)},e),c=!1;for(let u of l)c=n1(t(),u)||c;c&&a.preventDefault()},s=typeof window<"u"?window:null;s?.addEventListener("keydown",r);let o=null;return typeof BroadcastChannel<"u"&&(o=new BroadcastChannel(n),o.onmessage=a=>{Q0(a.data).ok&&n1(t(),a.data)}),()=>{s?.removeEventListener("keydown",r),o?.close()}}C();function et(){return typeof window<"u"&&typeof window.__JUCE__<"u"&&!!window.__JUCE__.backend}function pn(t,e){et()&&window.__JUCE__.backend.emitEvent(t,e)}function Wr(t,e){et()&&window.__JUCE__.backend.addEventListener(t,e)}if(typeof window<"u"&&!window.__serpeLogPatched&&et()){window.__serpeLogPatched=!0;for(let t of["log","warn","error"]){let e=console[t].bind(console);console[t]=(...n)=>{e(...n);try{let r=n.map(s=>typeof s=="object"?JSON.stringify(s):String(s)).join(" ");pn("log",{level:t,msg:r})}catch{}}}}var nk=[["tempo","bpm"],["accentVel","accentVelocity"],["unaccentVel","unaccentedVelocity"],["accentPitch","accentPitchOffset"],["midiNote","midiNote"],["subdivision","subdivision"],["hostTransport","useHostTransport"],["polyLagMs","polyLagMs"],["polyLock","polyLock"],...[0,1,2,3,4,5].flatMap(t=>[[`laneNote${t}`,`laneNote${t}`],[`laneChannel${t}`,`laneChannel${t}`],[`laneMute${t}`,`laneMute${t}`]])];function s1(t){Wr("stateSnapshot",e=>t({type:"stateSnapshot",snap:e})),Wr("paramChange",({id:e,value:n})=>t({type:"paramChange",id:e,value:n})),Wr("transport",e=>t({type:"transport",...e})),Wr("engineState",e=>t({type:"engineState",...e})),Wr("polyState",e=>t({type:"polyState",...e})),Wr("keepHits",e=>t({type:"keepHits",reply:e})),Wr("keepWritten",e=>t({type:"keepWritten",...e})),pn("uiReady",{})}function lr(t,e){let n=nk.find(([s])=>s===t),r=n?n[1]:t;pn("setParamActual",{id:r,value:e})}function Zo(t){pn("setUPI",{text:t||""})}function Qu(t){pn("setPlaying",{playing:!!t})}function o1(t){pn("setBPM",{bpm:t})}function a1(t){pn("toggleAccent",{step:t})}function i1(t){pn("keepAsk",{secs:t})}function l1(t){pn("keepWrite",{files:t})}function c1(t){pn("keepReveal",{folder:t})}C();C();var bl=class{constructor(e,n=24){this.onTick=e;this.pulsesPerTick=n}pulses=0;tickCount=0;pulse(){++this.pulses>=this.pulsesPerTick&&(this.pulses=0,this.onTick(this.tickCount++))}reset(){this.pulses=0,this.tickCount=0}};function p1(t,e){let n=t??{};return{note:n.note?.number??0,velocity:e?n.note?.rawAttack??0:0,channel:n.message?.channel??1,on:e}}function rk(t){let e=t??{};return{controller:e.controller?.number??0,value:e.rawValue??Math.round((e.value??0)*127),channel:e.message?.channel??1}}function f1(t){let e=t??{};return{value:e.value??0,channel:e.message?.channel??1}}var Ju=class{constructor(e){this.wm=e}input=null;output=null;bindings=[];get enabled(){return this.wm.enabled}get inputs(){return this.wm.inputs.map(e=>({id:e.id,name:e.name}))}get outputs(){return this.wm.outputs.map(e=>({id:e.id,name:e.name}))}onPortsChanged(e){let n=()=>e();return this.wm.addListener("connected",n),this.wm.addListener("disconnected",n),()=>{this.wm.removeListener("connected",n),this.wm.removeListener("disconnected",n)}}selectInput(e){if(this.input)for(let[n,r]of this.bindings)this.input.removeListener(n,r);if(this.input=this.resolve(this.wm.inputs,e),this.input)for(let[n,r]of this.bindings)this.input.addListener(n,r)}selectOutput(e){this.output=this.resolve(this.wm.outputs,e)}onNoteIn(e){return this.bind(["noteon",n=>e(p1(n,!0))],["noteoff",n=>e(p1(n,!1))])}onControlChange(e){return this.bind(["controlchange",n=>e(rk(n))])}onPitchBend(e){return this.bind(["pitchbend",n=>e(f1(n))])}onChannelPressure(e){return this.bind(["channelaftertouch",n=>e(f1(n))])}onSysEx(e){return this.bind(["sysex",n=>{let r=n,s=r.message?.data??r.data;s&&e(s instanceof Uint8Array?s:Uint8Array.from(s))}])}onClock(e){return this.bind(["clock",()=>e()])}onTransport(e){return this.bind(["start",()=>e("start")],["stop",()=>e("stop")],["continue",()=>e("continue")])}sendNoteOn(e,n={}){this.output?.sendNoteOn(e,{rawAttack:n.velocity??100,channels:n.channel??1})}sendNoteOff(e,n={}){this.output?.sendNoteOff(e,{channels:n.channel??1})}sendCC(e,n,r={}){this.output?.sendControlChange(e,n,{channels:r.channel??1})}allNotesOff(e={}){this.output?.sendAllNotesOff({channels:e.channel??1})}sendSysEx(e){this.output?.send?.(e instanceof Uint8Array?[...e]:e)}dispose(){if(this.input)for(let[e,n]of this.bindings)this.input.removeListener(e,n);this.bindings=[]}bind(...e){if(this.bindings.push(...e),this.input)for(let[n,r]of e)this.input.addListener(n,r);return()=>{if(this.bindings=this.bindings.filter(n=>!e.includes(n)),this.input)for(let[n,r]of e)this.input.removeListener(n,r)}}resolve(e,n){return n==null?null:e.find(r=>r.id===n||r.name===n)??null}};async function m1(t={}){let e=await Promise.resolve().then(()=>(u1(),d1)),n=e.WebMidi??(e.default&&"enable"in e.default?e.default:void 0)??e.default?.WebMidi;if(!n)throw new Error("@enkerli/webmidi: could not locate the WebMidi export from 'webmidi'");return await n.enable({sysex:t.sysex??!1}),new Ju(n)}var Ve=null;function vl(){return typeof navigator<"u"&&"requestMIDIAccess"in navigator}var h1=()=>Ve?{inputs:Ve.inputs,outputs:Ve.outputs}:{inputs:[],outputs:[]};async function g1(t={}){if(!vl())return{ok:!1,error:"Web MIDI not supported in this browser"};try{Ve=await m1({sysex:!1})}catch(e){return{ok:!1,error:String(e&&e.message||e)}}if(Ve.onPortsChanged(()=>t.onDevices&&t.onDevices(h1())),t.onNoteIn&&Ve.onNoteIn(e=>{e.on&&t.onNoteIn(e)}),t.onClock){let e=new bl(()=>t.onClock(),24);Ve.onClock(()=>e.pulse()),Ve.onTransport(n=>{n==="stop"&&e.reset()})}return{ok:!0,ports:h1()}}function b1(t){Ve&&Ve.selectInput(t||null)}function v1(t){Ve&&Ve.selectOutput(t||null)}function Zu(t,e,n){Ve&&Ve.sendNoteOn(t,{velocity:e,channel:n})}function ep(t,e){Ve&&Ve.sendNoteOff(t,{channel:e})}function tp(t){Ve&&Ve.allNotesOff({channel:t})}C();C();var op="enkerli.prefs.v1",xl="enkerli.theme",np="enkerli:prefs",sa=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),x1=Object.freeze(Object.fromEntries(Object.entries(sa).map(([t,e])=>[t,e[0]]))),ra=()=>{try{return globalThis.localStorage??null}catch{return null}},na=null,wl=null;function ap(){try{let t=ra();if(!t)return na?{...na}:{};let e=t.getItem(op),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return na?{...na}:{}}}function w1(t){na={...t};try{ra()?.setItem(op,JSON.stringify(t))}catch{}}function k1(){try{let t=ra(),e=t?t.getItem(xl):wl;return e==="light"||e==="dark"?e:null}catch{return wl}}function sk(t){wl=t==="light"||t==="dark"?t:null;try{wl?ra()?.setItem(xl,t):ra()?.removeItem(xl)}catch{}}var rp=(()=>{try{let t=new URLSearchParams(globalThis.location?.search??"").get("theme");return t==="light"||t==="dark"?t:null}catch{return null}})(),ip=(t,e)=>sa[t]?.includes(e)??!1;function fn(){let t=ap(),e={...x1};for(let r of Object.keys(sa))ip(r,t[r])&&(e[r]=t[r]);let n=k1();return n&&(e.colorScheme=n),rp&&(e.colorScheme=rp),e}function kl(t={}){let e=ap(),n={};for(let[s,o]of Object.entries(t))ip(s,o)&&(e[s]=o,n[s]=o);"colorScheme"in n&&(rp=null,sk(n.colorScheme)),w1(e);let r=fn();return sp(r),E1(n),r}function S1(){return kl({...x1})}function ok(){let t=ap();if(ip("colorScheme",t.colorScheme))return!1;let e=k1();return e?(t.colorScheme=e,w1(t),!0):!1}var ak=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function oa(t=fn()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:ak("(prefers-color-scheme: dark)")?"dark":"light"}function yl(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function sp(t=fn(),e=globalThis.document?.documentElement){e&&(yl(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),yl(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),yl(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),yl(e,"data-es-motion",t.motion==="system"?null:t.motion))}function E1(t){try{globalThis.dispatchEvent?.(new CustomEvent(np,{detail:{...t}}))}catch{}}var y1=!1;function N1(){ok(),sp(),!(y1||typeof globalThis.addEventListener!="function")&&(y1=!0,globalThis.addEventListener("storage",t=>{t.key!==op&&t.key!==xl&&t.key!==null||(sp(),E1(fn()))}))}function M1(t){let e=()=>t(fn());return globalThis.addEventListener?.(np,e),()=>globalThis.removeEventListener?.(np,e)}function Sl(){N1()}C();C();var lp=Object.freeze(["reverse","pingpong","forward"]),Ln=Object.freeze({min:.25,max:20,step:.05}),aa=Object.freeze({min:1,max:32,step:1});var C1=(t,e,n)=>Math.min(n,Math.max(e,t));function T1({external:t=!1,playing:e=!1}={}){return{external:t,clockRunning:t?!1:e,userPaused:!1,started:0}}function ik(t){return t.clockRunning&&!(t.external&&t.userPaused)}function El(t){return ik(t)?"playing":t.external&&!t.clockRunning&&!t.userPaused?"ready":"paused"}var L1=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),_1=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),A1=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),I1=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function R1(t,e,n){let r=I1[t]??I1.forward;if(t!==e)return r.other;let s=El(n);return s==="paused"&&n.external&&!n.clockRunning?r.pausedStopped:r[s]}function P1(t){let e=El(t);return e==="paused"&&t.external&&t.clockRunning?A1.pausedHeld:A1[e]}function ia(t){if(t.mode==="sync"){let n=C1(Math.round(t.beats??4),aa.min,aa.max);return n===1?"1 beat":`${n} beats`}let e=C1(t.seconds??2,Ln.min,Ln.max);return`${Number(e.toFixed(e<1?2:1))} s`}function O1(t,e=4){if(typeof t!="number"||!(t>=0))return"";let n=Math.max(1,Math.round(e)),r=Math.floor(t+1e-9);return`Bar ${Math.floor(r/n)+1}, beat ${r%n+1}`}var D1="http://www.w3.org/2000/svg",lk={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function $1(t){let{w:e,d:n}=lk[t],r=document.createElementNS(D1,"svg");r.setAttribute("width",String(e)),r.setAttribute("height","16"),r.setAttribute("viewBox",`0 0 ${e} 16`),r.setAttribute("aria-hidden","true"),r.setAttribute("focusable","false");let s=document.createElementNS(D1,"path");return s.setAttribute("d",n),s.setAttribute("fill","currentColor"),r.appendChild(s),r}var Ks=[Math.log(Ln.min),Math.log(Ln.max)],ck=t=>Math.round((Math.log(t)-Ks[0])/(Ks[1]-Ks[0])*1e3),dk=t=>{let e=Math.exp(Ks[0]+t/1e3*(Ks[1]-Ks[0]));return Math.round(e/Ln.step)*Ln.step};function uk(t){let e=Math.round(t?.bpm??0);switch(t?.source){case"host":return e?`Host, ${e} BPM`:"Host";case"midi":return e?`MIDI clock, ${e} BPM`:"MIDI clock";default:return"Own clock"}}function z1(t,e={}){let n={directions:[...lp],direction:"forward",state:T1(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,words:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...e};t.replaceChildren();let r=document.createElement("div");r.className="es-transport",r.setAttribute("role","group"),r.setAttribute("aria-label",n.label);let s=document.createElement("div");s.className="es-transport-seg";let o=new Map;for(let w of lp){if(!n.directions.includes(w))continue;let k=document.createElement("button");k.type="button",k.className="es-transport-btn",k.dataset.dir=w;let N=document.createElement("span");N.className="es-transport-dot",N.setAttribute("aria-hidden","true"),k.append($1(w),N),k.addEventListener("click",()=>{w===n.direction?n.onToggle?.():n.onDirection?.(w)}),o.set(w,k),s.appendChild(k)}s.addEventListener("keydown",w=>{let k={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(w.key in k)||o.size<2)return;let N=[...o.values()],A=N.indexOf(document.activeElement);A<0||(w.preventDefault(),N[(A+k[w.key]+N.length)%N.length].focus())});let a=document.createElement("span");a.className="es-transport-word",a.setAttribute("aria-hidden","true");let i=document.createElement("span");i.className="es-transport-pos es-num";let l=document.createElement("span");l.className="es-transport-clock";let c=document.createElement("span");c.className="es-badge";let u=document.createElement("label");u.className="es-transport-tempo";let f=document.createElement("span");f.textContent="Tempo";let h=document.createElement("input");h.type="number",h.className="es-control es-num",h.min="20",h.max="400",h.step="1",h.setAttribute("aria-label","Tempo, beats per minute");let g=document.createElement("span");g.textContent="BPM",g.setAttribute("aria-hidden","true"),u.append(f,h,g),h.addEventListener("change",()=>{let w=Math.min(400,Math.max(20,Number(h.value)||120));h.value=String(w),n.onTempo?.(w)}),l.append(c,u);let v=document.createElement("span");v.className="es-transport-loop";let x=document.createElement("button");x.type="button",x.className="es-btn es-small",x.addEventListener("click",()=>{!n.loop||!n.freeAllowed||n.onLoop?.({...n.loop,mode:n.loop.mode==="sync"?"free":"sync"})});let M=document.createElement("input");M.type="range",M.className="es-transport-length",M.setAttribute("aria-label","Loop length");let m=document.createElement("output");m.className="es-num",m.setAttribute("aria-hidden","true"),M.addEventListener("input",()=>{if(!n.loop)return;let w=Number(M.value),k=n.loop.mode==="sync"?{...n.loop,beats:w}:{...n.loop,seconds:dk(w)};m.textContent=ia(k),M.setAttribute("aria-valuetext",ia(k)),n.onLoop?.(k)}),v.append(x,M,m);let p=document.createElement("p");p.className="es-sr-only",p.setAttribute("aria-live","polite"),r.append(s,a,i,l,v,p),t.appendChild(r);function b(){let w=El(n.state),k=o.size===1,N=k&&n.words?.[w]||_1[w];r.dataset.status=w,r.setAttribute("aria-label",n.label),s.hidden=o.size===0;for(let[D,G]of o){let X=D===n.direction||k;G.classList.toggle("es-active",X),G.setAttribute("aria-pressed",String(X&&w==="playing")),G.tabIndex=X?0:-1,G.title=n.unavailable||(k?N:L1[D]),n.unavailable?G.setAttribute("aria-disabled","true"):G.removeAttribute("aria-disabled"),k?(G.replaceChild($1(w==="playing"?"pause":"forward"),G.firstChild),G.setAttribute("aria-label",w==="playing"?n.words?.pause??"Pause":n.words?.play??"Play")):G.setAttribute("aria-label",R1(D,n.direction,n.state))}a.textContent=N;let A=O1(n.position,n.beatsPerBar);i.hidden=!A,i.textContent!==A&&(i.textContent=A);let T=k&&n.words?.[w]?`${N}.`:P1(n.state);p.textContent!==T&&(p.textContent=T),l.hidden=n.clock===null;let z=!n.clock||n.clock.source==="own";if(c.textContent=uk(n.clock),u.hidden=!z,z&&document.activeElement!==h&&(h.value=String(Math.round(n.clock?.bpm??120))),v.hidden=!n.loop,n.loop){let D=n.loop.mode==="sync"||!n.freeAllowed;x.hidden=!n.freeAllowed,x.textContent=D?"Sync":"Free",x.setAttribute("aria-label",D?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let G=D?{...n.loop,mode:"sync"}:n.loop;D?(M.min=String(aa.min),M.max=String(aa.max),M.step="1",M.value=String(Math.round(G.beats??4))):(M.min="0",M.max="1000",M.step="1",M.value=String(ck(Math.min(Ln.max,Math.max(Ln.min,G.seconds??2))))),m.textContent=ia(G),M.setAttribute("aria-valuetext",ia(G))}}return b(),{update(w){Object.assign(n,w),b()},destroy(){r.remove()},root:r}}function j1(t,{root:e=document,onRestart:n}={}){let r=s=>{if(s.code!=="Space"&&s.key!==" "||s.defaultPrevented||s.repeat||s.altKey||s.ctrlKey||s.metaKey)return;let o=s.target;o instanceof Element&&(o.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||o.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(s.preventDefault(),s.shiftKey&&n?n():t())};return e.addEventListener("keydown",r),()=>e.removeEventListener("keydown",r)}C();var _n=null;function pk(){return _n&&document.body.contains(_n)||(_n=document.createElement("div"),_n.className="toasts",_n.setAttribute("role","status"),_n.setAttribute("aria-live","polite"),document.body.appendChild(_n)),_n}function fk(t,e){e!=null&&(e instanceof Node?t.appendChild(e):t.textContent=String(e))}function cp(t,e){let n=typeof t=="object"&&t!==null&&!(t instanceof Node)?t:{text:t,...e||{}},{text:r,undo:s,undoLabel:o="Undo",duration:a=6e3}=n,i=pk(),l=document.createElement("div");l.className="toast";let c=document.createElement("span");c.className="ttext",fk(c,r),l.appendChild(c);let u=null,f=()=>{u&&(clearTimeout(u),u=null),l.remove()};if(typeof s=="function"){let g=document.createElement("button");g.className="undo",g.textContent=o,g.addEventListener("click",()=>{s(),f()}),l.appendChild(g)}let h=document.createElement("button");return h.className="x",h.setAttribute("aria-label","Dismiss"),h.textContent="\xD7",h.addEventListener("click",f),l.appendChild(h),i.appendChild(l),a>0&&(u=setTimeout(f,a)),{dismiss:f}}C();C();C();var F1=`/**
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
`,U1={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};C();C();var mk="mtilt:first-sounds:seen",B1="mtilt:first-sounds:nudge-closed",hk=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,V1=()=>{try{return globalThis.localStorage??null}catch{return null}};function gk(t,e=V1()){if(!t||!/^https?:$/.test(t.protocol)||!hk.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(mk)||e?.getItem(B1))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function H1(t,{location:e=globalThis.location,store:n=V1()}={}){let r=gk(e,n);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(B1,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,a),t.appendChild(s),s}var bk={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},G1={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},vk=0,q1='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',yk='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function pe(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function W1({label:t,kind:e,ports:n,selectedId:r,sysex:s,noneOption:o,onSelect:a}){let i=n.some(h=>h.id===r),l=n.length>0&&(o?i:!0),c=pe("div","es-device-select");c.dataset.state=n.length?l?"connected":"available":"empty";let u=pe("div","es-device-select-head");u.append(pe("span","es-device-icon",q1),Object.assign(pe("span","es-device-name"),{textContent:t}));let f=pe("span","es-device-status");if(f.append(pe("span","es-device-led")),f.append(document.createTextNode(n.length&&l?s?"Connected \xB7 SysEx":"Connected":"None")),u.append(f),c.append(u),n.length){let h=pe("select","es-control");h.setAttribute("aria-label",t);let g=(v,x)=>Object.assign(document.createElement("option"),{textContent:v,value:x});o&&h.append(g(o,""));for(let v of n)h.append(g(v.name,v.id));h.value=i?r:"",h.addEventListener("change",()=>a?.(h.value||null)),c.append(h)}else c.append(pe("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return c}function xk(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,s=pe("div","pop-anchor es-display"),o=pe("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=pe("div","es-popover es-prefs");a.id=r,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${r}-title`);let i=pe("div","pop-head"),l=pe("span","es-eyebrow es-prefs-title");l.id=`${r}-title`,l.textContent="Display and play",i.append(l),a.append(i);let c={};for(let[b,w]of Object.entries(sa)){let k=bk[b],N=pe("fieldset","es-prefs-field"),A=pe("legend","es-prefs-legend");A.textContent=k.legend,N.append(A);let T=pe("div","es-prefs-choices");c[b]={};for(let z of w){let D=pe("label","es-prefs-choice"),G=pe("input");G.type="radio",G.name=`es-pref-${b}-${t}`,G.value=z,G.addEventListener("change",()=>{G.checked&&(kl({[b]:z}),g(),b==="colorScheme"&&e?.(oa()),b==="spacing"&&n?.(z))});let X=pe("span","es-prefs-choice-text");X.textContent=k[z],D.append(G,X),T.append(D),c[b][z]={input:G,text:X}}if(N.append(T),G1[b]){let z=pe("p","es-prefs-hint");z.id=`${r}-${b}-hint`,z.textContent=G1[b],N.setAttribute("aria-describedby",z.id),N.append(z)}a.append(N)}let u=pe("div","es-prefs-foot"),f=pe("p","es-prefs-note");f.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let h=pe("button","es-btn es-small es-prefs-reset");h.type="button",h.textContent="Reset to System",h.addEventListener("click",()=>{let b=fn(),w=S1();g(),b.colorScheme!==w.colorScheme&&e?.(oa()),b.spacing!==w.spacing&&n?.(w.spacing)}),u.append(f,h),a.append(u),s.append(o,a);function g(){let b=fn();for(let[k,N]of Object.entries(c))for(let[A,{input:T}]of Object.entries(N))T.checked=b[k]===A;let w=c.colorScheme.system.text;w.textContent=`System (${oa({...b,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function v(){a.style.left="0",a.style.right="auto";let b=a.getBoundingClientRect?.(),w=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!b||!w||!b.width)return;let k=8,N=0;b.right>w-k&&(N=w-k-b.right),b.left+N<k&&(N=k-b.left),N&&(a.style.left=`${N}px`)}function x(){g(),a.hidden=!1,o.setAttribute("aria-expanded","true"),v()}function M({focus:b=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),b&&o.focus())}o.addEventListener("click",()=>a.hidden?x():M({focus:!1})),s.addEventListener("focusout",b=>{!a.hidden&&b.relatedTarget&&!s.contains(b.relatedTarget)&&M({focus:!1})});let m=M1(()=>g()),p=()=>{a.hidden||v()};return globalThis.addEventListener?.("resize",p),g(),{anchor:s,isOpen:()=>!a.hidden,open:x,close:M,sync:g,destroy(){m(),globalThis.removeEventListener?.("resize",p)}}}function K1(t,e={}){let n={...e},r=++vk,s=pe("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),H1(t);let o=null,a=()=>{o?.remove(),o=null},i=xk(r,{onColorScheme:h=>n.onThemeChange?.(h),onSpacing:h=>l(h)});s.append(i.anchor);function l(h,g=!1){let v=n.densityTarget;v&&(h==="compact"?v.classList.add("es-dense"):g||v.classList.remove("es-dense"))}l(fn().spacing,!0);let c=h=>{o&&!s.contains(h.target)&&a(),i.isOpen()&&!i.anchor.contains(h.target)&&i.close({focus:!1})},u=h=>{if(h.key==="Escape"&&(a(),i.isOpen())){let g=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:g})}};document.addEventListener("mousedown",c,!0),document.addEventListener("keydown",u);function f(){a();for(let h of[...s.children])h!==i.anchor&&h.remove();if(n.midi){let h=n.midi,g=h.inputs??null,v=h.outputs??null,x=(g?.length??0)+(v?.length??0),M=h.native?"connected":h.unavailable?"unavailable":x>0?"connected":"none",m=pe("div","pop-anchor"),p=pe("button","es-btn es-small midi-chip");p.id="midi-chip",p.dataset.state=M,p.title="MIDI devices",p.setAttribute("aria-haspopup","dialog"),p.setAttribute("aria-expanded","false"),p.innerHTML=`<span class="midi-led"></span>${q1}${h.native?"MIDI \xB7 native":h.unavailable?"No Web MIDI":`MIDI \xB7 ${x}`}`,p.addEventListener("click",()=>{if(o){a(),p.setAttribute("aria-expanded","false");return}o=pe("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let b=pe("div","pop-head");b.append(pe("span","es-eyebrow","MIDI Devices")),h.badge&&b.append(pe("span","feat-badge standalone",h.badge)),o.append(b);let w=pe("div","es-device-bar");if(h.native)w.append(pe("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(h.unavailable){let N=pe("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");N.style.borderColor="var(--es-danger)",w.append(N)}else g&&w.append(W1({label:"MIDI In",kind:"in",ports:g,selectedId:h.selectedInId,sysex:h.sysex,onSelect:h.onSelectIn})),v&&w.append(W1({label:"MIDI Out",kind:"out",ports:v,selectedId:h.selectedOutId,sysex:h.sysex,noneOption:h.noneOption,onSelect:h.onSelectOut}));o.append(w),m.append(o);let k=o.getBoundingClientRect?.();k&&k.left<8&&(o.style.right="auto",o.style.left="0"),p.setAttribute("aria-expanded","true")}),m.append(p),s.append(m)}if(n.library){let h=pe("button","es-btn es-small");h.id="library-toggle",h.title="Your saved things",h.setAttribute("aria-haspopup","dialog"),h.innerHTML=`${yk}<span class="lib-word">Library</span>${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,h.addEventListener("click",()=>n.library.onToggle?.()),s.append(h)}if(n.build){let h=pe("span","es-btn es-small es-build-chip");h.id="build-chip",h.title="Build id",h.setAttribute("aria-label",`Build ${n.build}`),h.style.cursor="default",h.style.pointerEvents="none",h.style.opacity="0.75",h.textContent=n.build,s.append(h)}}return f(),{root:s,update(h={}){n={...n,...h},f()},destroy(){i.destroy(),document.removeEventListener("mousedown",c,!0),document.removeEventListener("keydown",u),s.remove()}}}C();var c5=3600*1e3,d5=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function Y1(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}var wk=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),kk={play:"Play",study:"Study"},Sk=`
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
`;function ie(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function Ek(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=F1+`
`+Sk,t.head.appendChild(e)}function Q1(t={}){let e=globalThis.document,n={...wk[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...Nk(t,["name","kind","side"])},r=t.shell??Y1();Ek(e);try{Sl()}catch{}let s=ie("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let o=ie("header","mtf-head es-shellbar"),a=ie("div","brand"),i=ie("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=U1[n.icon]??"";let l=ie("div"),c=ie("h1","nm",n.name);c.style.margin="0",l.append(c,ie("div","k",[n.kind,kk[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,l);let u=ie("div","mtf-current");u.setAttribute("aria-label","Now open");let f=ie("span","mtf-cur-label"),h=ie("span","mtf-dot");h.hidden=!0,h.title="Changed since you chose it",h.setAttribute("role","img"),h.setAttribute("aria-label","changed");let g=ie("span","mtf-cur-detail");u.append(f,h,g);let v=ie("div","mtf-slot"),x=ie("div","mtf-cont");x.hidden=!0;let M=ie("button","es-btn","Continue with\u2026");M.type="button",M.setAttribute("aria-haspopup","true"),M.setAttribute("aria-expanded","false");let m=ie("div","mtf-menu");m.hidden=!0,m.setAttribute("role","group"),m.setAttribute("aria-label","Continue with another piece");let p=`mtf-menu-${t.app}`;m.id=p,M.setAttribute("aria-controls",p),x.append(M,m);let b=ie("div","mtf-cluster");o.append(a,u,v,x,b);let w=ie("div","mtf-status");w.setAttribute("role","group"),w.setAttribute("aria-label","Where sound and time come from");let k=ie("main","mtf-body");k.id="mtf-body";let N=ie("footer","mtf-foot"),A=ie("p","mtf-msg");A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.dataset.idle=t.idle??"";let T=ie("div","mtf-actions");if(N.append(A,T),s.append(o,w,k,N),t.content)k.append(t.content);else for(let H of[...e.body.childNodes])H.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(H.tagName)||k.append(H);e.body.prepend(s);for(let H of k.querySelectorAll("h1"))H.closest(".mtf-keep-h1")||(H.setAttribute("role","heading"),H.setAttribute("aria-level","2"));let z=null;try{z=K1(b,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let D=[],G=H=>{m.hidden=!0,M.setAttribute("aria-expanded","false"),H&&M.focus()};M.addEventListener("click",()=>{if(!m.hidden)return G(!1);X(),m.hidden=!1,M.setAttribute("aria-expanded","true"),m.querySelector("button:not(:disabled)")?.focus()}),m.addEventListener("keydown",H=>{let Z=[...m.querySelectorAll("button:not(:disabled)")],ee=Z.indexOf(e.activeElement);H.key==="Escape"?(H.preventDefault(),G(!0)):H.key==="ArrowDown"?(H.preventDefault(),Z[(ee+1)%Z.length]?.focus()):H.key==="ArrowUp"&&(H.preventDefault(),Z[(ee-1+Z.length)%Z.length]?.focus())}),e.addEventListener("mousedown",H=>{!m.hidden&&!x.contains(H.target)&&G(!1)},!0);function X(){m.replaceChildren();for(let H of D){let Z=typeof H.unavailable=="function"?H.unavailable():H.unavailable,ee=ie("button","es-btn");ee.type="button";let S=r&&H.shellLabel?H.shellLabel:H.label;ee.append(ie("span",null,S));let j=Z||(r?H.shellNote??H.note:H.note);j&&ee.append(ie("small",null,j)),ee.disabled=!!Z,ee.addEventListener("click",async()=>{G(!0);try{let ne=await H.run();ne?.text&&ce.confirm(ne.text)}catch(ne){ce.say(ne?.message||String(ne))}}),m.append(ee)}}let ae=-60,Y=null,he=H=>H<=ae?"silent":`${H<-.5?"\u2212":""}${Math.abs(Math.round(H))} dB`;function Q(){if(!Y)return;let H=w.querySelector(".it[data-key=input]");H?H.after(Y):w.prepend(Y)}let ce={root:s,head:o,slot:v,body:k,status:w,foot:N,shell:r,cluster:z,setCurrent({label:H="",detail:Z="",changed:ee=!1}={}){f.textContent=H,g.textContent=Z,h.hidden=!ee},setStatus(H={}){w.replaceChildren();for(let[Z,ee]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let S=H[Z];if(S==null||S==="")continue;let j=typeof S=="string"?{text:S}:S,ne=ie(j.open?"button":"span","it");if(j.open&&(ne.type="button",ne.addEventListener("click",j.open)),j.on!=null){let me=ie("span","led"+(j.on?" on":""));me.setAttribute("aria-hidden","true"),ne.append(me)}(ee||j.word)&&ne.append(ie("b",null,j.word??ee)),ne.append(ie("span",null,j.text)),ne.dataset.key=Z,w.append(ne)}Q()},setLevel(H){if(H==null){Y?.remove(),Y=null;return}if(!Y){Y=ie("span","it mtf-level"),Y.setAttribute("role","meter"),Y.setAttribute("aria-label","Input level"),Y.setAttribute("aria-valuemin",String(ae)),Y.setAttribute("aria-valuemax","0");let me=ie("span","bar");me.setAttribute("aria-hidden","true"),me.append(ie("span","rms"),ie("span","pk")),Y.append(ie("b",null,"Level"),me,ie("span","v")),Q()}let Z=Number.isFinite(H.peak)?Math.min(0,H.peak):ae,ee=Number.isFinite(H.rms)?Math.min(Z,H.rms):Z,S=me=>`${Math.max(0,me-ae)/-ae*100}%`;Y.querySelector(".rms").style.width=S(ee),Y.querySelector(".pk").style.left=S(Z);let j=Z>-.1;Y.classList.toggle("clip",j);let ne=j?"0 dB, clip":he(Z);Y.querySelector(".v").textContent=ne,Y.setAttribute("aria-valuenow",String(Math.max(ae,Math.round(Z)))),Y.setAttribute("aria-valuetext",Z<=ae?"silent":`peak ${ne}`)},setContinue(H=[]){D=H,x.hidden=!H.length,m.hidden||X()},say(H){T.replaceChildren(),A.textContent="",A.textContent=H??""},confirm(H,Z=[]){ce.say(H);for(let ee of Z){let S=ie("button","es-btn es-small",ee.label);S.type="button",S.addEventListener("click",()=>{ee.run(),ee.once!==!1&&S.remove()}),T.append(S)}},arrival(H,Z=[]){k.querySelector(".mtf-arrival")?.remove();let ee=ie("div","mtf-arrival");ee.setAttribute("role","region"),ee.setAttribute("aria-label","What arrived"),ee.append(ie("p",null,H));for(let j of Z){let ne=ie("button","es-btn es-small",j.label);ne.type="button",ne.addEventListener("click",()=>{j.run?.(),j.close!==!1&&ee.remove()}),ee.append(ne)}let S=ie("button","es-btn es-small","Close");return S.type="button",S.addEventListener("click",()=>ee.remove()),ee.append(S),k.prepend(ee),ee}};return ce}function Nk(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}var la=null;function X1(){return la=Q1({app:"serpe",idle:"Type a rhythm, tap one in, or press Generate."}),la}var mn=t=>la?.say(t),J1=t=>la?.setCurrent(t),Z1=t=>la?.cluster?.update(t);C();var Jt=Pa(no(),1);C();var eb=(t,e)=>t===e||typeof t=="object"&&typeof e=="object"&&t!==null&&e!==null&&tb(t)===tb(e),tb=t=>{try{return JSON.stringify(t,(e,n)=>typeof n=="function"?String(n):n)}catch{return NaN}};function nb({createElement:t,useRef:e,useLayoutEffect:n}){return(r,s="div")=>function({hostProps:a,handle:i,...l}){let c=e(null),u=e(null),f=e(l),h=e({}),g=e({});f.current=l;let v=x=>{let M={};for(let[m,p]of Object.entries(x))typeof p=="function"?(g.current[m]??=(...b)=>f.current[m]?.(...b),M[m]=g.current[m]):p!==void 0&&(M[m]=p);return M};return n(()=>{let x=v(f.current);return h.current=x,u.current=r(c.current,x),i&&(i.current=u.current),()=>{u.current?.destroy(),u.current=null,i&&(i.current=null),c.current?.replaceChildren()}},[]),n(()=>{if(!u.current)return;let x=v(l),M={};for(let m of Object.keys(x))eb(x[m],h.current[m])||(M[m]=x[m]);"value"in x&&!("value"in M)&&"value"in u.current&&!eb(u.current.value,x.value)&&(M.value=x.value),h.current=x,Object.keys(M).length&&u.current.update(M)}),t(s,{...a,ref:c})}}C();C();function Nl(t){let e=Math.abs(t),n=t<0?"\u2212":"";return e>=1e3?`${n}${(e/1e3).toFixed(e>=1e4?1:2)}k`:e>=100?n+Math.round(e):e>=10?n+e.toFixed(1):n+e.toFixed(2)}var Ml=t=>String(Number(t.toPrecision(7))).replace("-","\u2212");function dp(t){let e=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(t).trim().replace(",","."));if(!e)return null;let n=Number(e[2]);return/^k/i.test(e[3]??"")&&(n*=1e3),(e[1]==="-"||e[1]==="\u2212")&&(n=-n),{value:n,percent:e[3]==="%"}}function up(t,{shown:e,editable:n,commit:r,leave:s,onUnreadable:o}){let a=null,i=()=>{a=n(),t.value=a};function l(){if(a===null||t.value===a)return!0;let c=t.value,u=r(c);return u||o?.(c),i(),u}return t.addEventListener("focus",()=>{i(),t.select?.()}),t.addEventListener("change",l),t.addEventListener("blur",()=>{l(),a=null,t.value=e()}),t.addEventListener("keydown",c=>{c.key==="Enter"?(c.preventDefault(),l()?s?.():t.select?.()):c.key==="Escape"&&a!==null&&(c.preventDefault(),c.stopPropagation(),i(),s?.())}),{paint(){a===null?t.value=e():t.value===a&&i()}}}function pp(t,e){let n=null,r=()=>{clearTimeout(n),n=null};t.addEventListener("pointerdown",s=>{if(s.button>0||t.disabled)return;let o=document.activeElement;o&&o!==t&&t.parentElement?.contains(o)&&o.blur(),r(),e();let a=()=>{if(t.disabled||!t.isConnected)return r();e(),n=setTimeout(a,70)};n=setTimeout(a,420)});for(let s of["pointerup","pointercancel","pointerleave","blur"])t.addEventListener(s,r);return t.addEventListener("click",s=>{s.detail===0&&e()}),t.addEventListener("contextmenu",s=>{s.preventDefault(),s.stopPropagation()}),r}var Mk=0;function rb(t,e={}){let n={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...e},r=S=>Math.max(n.min,Math.min(n.max,S));n.value=r(n.value),n.default===void 0&&(n.default=n.value);let s=`es-slider-${++Mk}`,o=document.createElement("div");o.className="es-slider",o.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${s}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${s}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${s}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,t.replaceChildren(o);let a=S=>o.querySelector(S),i=a(".es-slider-label"),l=a(".es-slider-val"),c=a(".es-slider-track"),u=a(".es-slider-fill"),f=a(".es-slider-thumb"),h=a(".es-slider-ends"),g=[...o.querySelectorAll(".es-stepper")],v=()=>n.curve==="exp"&&n.min>0,x=S=>Number(S.toPrecision(12)),M=S=>{let j=v()?Math.log(S/n.min)/Math.log(n.max/n.min):(S-n.min)/(n.max-n.min||1);return Math.max(0,Math.min(1,j))},m=S=>{let j=n.curve==="int"?n.step||1:n.step;return r(x(j?n.min+Math.round((S-n.min)/j)*j:S))},p=S=>(S=Math.max(0,Math.min(1,S)),m(v()?n.min*(n.max/n.min)**S:n.min+S*(n.max-n.min))),b=()=>n.min<0&&n.max>0?M(0):.5,w=S=>n.format?n.format(S):n.curve==="int"?Ml(S):Nl(S);function k(S){return!n.ends?.[0]||!n.ends?.[1]?"":S<.4?`, toward ${n.ends[0]}`:S>.6?`, toward ${n.ends[1]}`:", in the middle"}let N=()=>Math.max(Math.abs(n.min),Math.abs(n.max))<=2,A=()=>N()&&/%$/.test(w(n.value)),T=up(l,{shown:()=>w(n.value),editable:()=>n.parse||A()?w(n.value):Ml(n.value),commit(S){if(n.disabled)return!0;let j=n.parse?null:dp(S),ne=n.parse?n.parse(S):j&&(A()||j.percent&&N()?j.value/100:j.value);return ne==null||!Number.isFinite(ne)?!1:(G(n.curve==="int"?m(ne):r(ne)),!0)},leave:()=>c.focus({preventScroll:!0}),onUnreadable:S=>n.onUnreadable?.(S)});function z(){let S=[n.min,n.max,n.default,n.value,p(.25),p(.5),p(.75)].map(j=>w(j).length);l.style.width=`calc(${Math.max(...S)+.5}ch + 12px)`}function D(){let S=M(n.value);o.hidden=!!n.hidden,o.classList.toggle("es-disabled",!!n.disabled),o.classList.toggle("es-bipolar",!!n.bipolar),o.classList.toggle("es-compact",!!n.compact),o.style.setProperty("--es-slider-hue",n.hue),o.style.setProperty("--es-slider-centre",`${b()*100}%`),i.textContent!==n.label&&(i.textContent=n.label);let j=n.bipolar?Math.min(S,b()):0;u.style.left=`${j*100}%`,u.style.width=`${(n.bipolar?Math.abs(S-b()):S)*100}%`,f.style.left=`${S*100}%`,c.setAttribute("aria-valuemin",String(n.min)),c.setAttribute("aria-valuemax",String(n.max)),c.setAttribute("aria-valuenow",String(n.value)),c.setAttribute("aria-valuetext",w(n.value)+k(S)),n.disabled?c.setAttribute("aria-disabled","true"):c.removeAttribute("aria-disabled"),l.readOnly=!!n.disabled,g[0].disabled=!!n.disabled||n.value<=n.min,g[1].disabled=!!n.disabled||n.value>=n.max,h.hidden=!(n.ends?.[0]||n.ends?.[1]),h.children[0].textContent=n.ends?.[0]??"",h.children[1].textContent=n.ends?.[1]??"",T.paint()}function G(S){n.disabled||S===n.value||(n.value=S,D(),n.onChange?.(n.value))}function X(S,j=!1){n.curve==="int"?G(r(x(n.value+S*(j?1:n.step||1)))):n.step?G(r(x(n.value+S*n.step*(j?.1:1)))):G(p(M(n.value)+S*(j?.25:1)/100))}function ae(){n.disabled||(n.onReset?n.onReset(n.default):G(r(n.default)))}let Y=null,he=S=>{Y&&!Y.contains(S.target)&&Q(!1)};function Q(S=!0){if(!Y)return;let j=Y;Y=null,document.removeEventListener("pointerdown",he,!0),j.remove(),S&&c.focus({preventScroll:!0})}function ce(){if(n.disabled)return;Q(!1),Y=document.createElement("div"),Y.className="es-slider-menu",Y.setAttribute("role","menu"),Y.setAttribute("aria-label",n.label);let S=(ne,me)=>{let je=document.createElement("button");return je.type="button",je.tabIndex=-1,je.setAttribute("role","menuitem"),je.textContent=ne,je.addEventListener("click",()=>{Q(!1),me()}),Y.append(je),je},j=S(`Reset to default (${w(n.default)})`,()=>{ae(),c.focus({preventScroll:!0})});S("Type a value",()=>l.focus()),Y.addEventListener("keydown",ne=>{let me=[...Y.children],je=me.indexOf(document.activeElement);if(ne.key==="Escape")Q();else if(ne.key==="Tab"){Q();return}else if(ne.key==="ArrowDown")me[(je+1)%me.length].focus();else if(ne.key==="ArrowUp")me[(je-1+me.length)%me.length].focus();else if(ne.key==="Home")me[0].focus();else if(ne.key==="End")me.at(-1).focus();else return;ne.preventDefault(),ne.stopPropagation()}),document.addEventListener("pointerdown",he,!0),o.append(Y),j.focus({preventScroll:!0})}o.addEventListener("contextmenu",S=>{S.target===l&&document.activeElement===l||(S.preventDefault(),Y||ce())});let H=null;c.addEventListener("pointerdown",S=>{if(S.button>0||n.disabled)return;S.preventDefault(),H?.(),c.focus({preventScroll:!0});try{c.setPointerCapture(S.pointerId)}catch{}c.classList.add("es-dragging");let j=Math.max(40,c.getBoundingClientRect().width),ne=M(n.value),me=S.clientX,je=S.clientY,ur=!1,Ne=!1,ft=setTimeout(()=>{ur||(mt(),ce())},650),Ge=We=>{if(We.pointerId!==S.pointerId)return;let Zt=Math.abs(We.clientX-S.clientX),en=Math.abs(We.clientY-S.clientY);if((Zt>3||en>3)&&(ur=!0),!ur)return;en>26&&en>Zt&&(Ne=!0);let ht=Ne||We.shiftKey||We.altKey;c.classList.toggle("es-fine",ht);let Xr=We.clientX-me+(Ne?je-We.clientY:0);me=We.clientX,je=We.clientY,ne=Math.max(0,Math.min(1,ne+Xr*(ht?.1:1)/j)),Xr&&G(p(ne))},mt=We=>{We&&We.pointerId!==S.pointerId||(clearTimeout(ft),c.classList.remove("es-dragging","es-fine"),c.removeEventListener("pointermove",Ge),c.removeEventListener("pointerup",mt),c.removeEventListener("pointercancel",mt),H=null)};H=mt,c.addEventListener("pointermove",Ge),c.addEventListener("pointerup",mt),c.addEventListener("pointercancel",mt)});let Z=0;o.addEventListener("wheel",S=>{let j=document.activeElement;if(!(n.disabled||j!==c&&j!==l||!S.deltaY)){if(S.preventDefault(),Math.abs(S.deltaY)>=50||S.deltaMode){Z=0,X(S.deltaY<0?1:-1);return}Z+=S.deltaY,Math.abs(Z)>=24&&(X(Z<0?1:-1),Z=0)}},{passive:!1}),c.addEventListener("keydown",S=>{if(S.ctrlKey||S.metaKey)return;let j=S.key;if(j==="ArrowRight"||j==="ArrowUp")X(1,S.shiftKey);else if(j==="ArrowLeft"||j==="ArrowDown")X(-1,S.shiftKey);else if(j==="PageUp")X(10);else if(j==="PageDown")X(-10);else if(j==="Home")G(n.min);else if(j==="End")G(n.max);else if(j==="Backspace"||j==="Delete")ae();else if(j==="ContextMenu"||j==="F10"&&S.shiftKey)ce();else return;S.preventDefault()});let ee=g.map(S=>pp(S,()=>X(Number(S.dataset.d))));return z(),D(),{el:o,get value(){return n.value},update(S){Object.assign(n,S),n.value=r(n.value),["min","max","step","curve","format","default"].some(j=>j in S)&&z(),D()},destroy(){H?.(),ee.forEach(S=>S()),Q(!1),o.remove()}}}C();var Ck=0;function sb(t,e={}){let n={label:"",showLabel:!1,oneRow:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...e},r=`es-seg-${++Ck}`,s=document.createElement("div");s.className="es-seg-field";let o=document.createElement("span");o.id=r;let a=document.createElement("div");a.className="es-seg",a.setAttribute("role","radiogroup"),a.setAttribute("aria-labelledby",r),s.append(o,a),a.addEventListener("scroll",()=>u(),{passive:!0});let i=typeof ResizeObserver=="function"?new ResizeObserver(()=>f()):null;i?.observe(a),t.replaceChildren(s);let l=()=>n.options.map(v=>typeof v=="object"?v:{value:v,label:String(v)}),c=[];function u(){if(!n.oneRow)return;let v=a.scrollLeft>1,x=a.scrollLeft+a.clientWidth<a.scrollWidth-1;a.dataset.more=v&&x?"both":v?"left":x?"right":""}function f(){if(!n.oneRow)return;let v=c.find(x=>x.checked)?.parentElement;if(v&&a.scrollWidth>a.clientWidth){let x=v.offsetLeft-28,M=v.offsetLeft+v.offsetWidth+28;x<a.scrollLeft?a.scrollLeft=x:M>a.scrollLeft+a.clientWidth&&(a.scrollLeft=M-a.clientWidth)}u()}function h(){c=l().map((v,x)=>{let M=document.createElement("label");M.className="es-seg-item";let m=document.createElement("input");m.type="radio",m.name=r,m.value=String(x);let p=document.createElement("span");return p.className="es-seg-face",p.textContent=v.label??String(v.value),v.title&&(M.title=v.title),m.addEventListener("change",()=>{!m.checked||v.value===n.value||(n.value=v.value,f(),n.onChange?.(n.value))}),M.append(m,p),m}),a.replaceChildren(...c.map(v=>v.parentElement))}function g(){s.hidden=!!n.hidden,o.textContent=n.label,o.className=n.showLabel?"es-seg-label":"es-sr-only",n.disabled?a.setAttribute("aria-disabled","true"):a.removeAttribute("aria-disabled"),a.classList.toggle("es-one-row",!!n.oneRow),l().forEach((v,x)=>{c[x].checked=v.value===n.value,c[x].disabled=!!(n.disabled||v.disabled)}),f()}return h(),g(),{el:s,get value(){return n.value},update(v){let x=c.indexOf(document.activeElement);Object.assign(n,v),v.options&&h(),g(),v.options&&x>=0&&(c.find(M=>M.checked)??c[0])?.focus()},destroy(){i?.disconnect(),s.remove()}}}C();function ob(t,e={}){let n={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...e},r=document.createElement("button");r.type="button",r.className="es-toggle";let s=document.createElement("span"),o=document.createElement("span");o.className="es-toggle-state",r.append(s,o),t.replaceChildren(r);function a(){r.hidden=!!n.hidden,r.disabled=!!n.disabled,r.setAttribute("aria-pressed",String(!!n.pressed)),r.setAttribute("aria-label",`${n.label}, ${n.words[n.pressed?1:0]}`),s.textContent=n.label,o.textContent=n.words[n.pressed?1:0],o.style.minWidth=`${Math.max(...n.words.map(i=>i.length))}ch`}return r.addEventListener("click",()=>{n.pressed=!n.pressed,a(),n.onChange?.(n.pressed)}),a(),{el:r,get pressed(){return!!n.pressed},update(i){Object.assign(n,i),a()},destroy(){r.remove()}}}C();var Ak=(t,e)=>{let n=Math.abs(t).toFixed(e);return Number(n)===0?n:(t>0?"+":"\u2212")+n},Ik={breath:{label:"Breath",token:"breath",cc:2},expression:{label:"Expression",token:"expr",cc:11},pressure:{label:"Pressure",token:"pressure"},slide:{label:"Slide",token:"slide",cc:74},bend:{label:"Bend",token:"bend",min:-2,max:2,centre:0,format:t=>`${Ak(t,1)} st`,words:t=>{let e=Math.abs(t).toFixed(1);return e==="0.0"?"none":`${e.replace(".0","")} ${e==="1.0"?"semitone":"semitones"} ${t>0?"up":"down"}`}},velocity:{label:"Velocity",token:"vel"}},Tk={min:0,max:127,centre:null,target:null,cc:null,value:null,format:null,words:null,whenSent:!1,hidden:!1};function ab(t,e={}){let n=Ik[e.dimension],r={label:"",...Tk,...n,...e},s=b=>{let w=document.createElement("span");return w.className=b,w},o=document.createElement("div");o.className="es-meter",o.setAttribute("role","meter"),n&&(o.style.setProperty("--es-meter-dot",`var(--es-dim-${n.token})`),o.style.setProperty("--es-meter-ink",`var(--es-ink-${n.token})`));let a=s("es-meter-name"),i=s("es-meter-label"),l=s("es-meter-bar"),c=s("es-meter-fill"),u=s("es-meter-centre"),f=s("es-meter-target"),h=s("es-meter-value"),g=s("es-meter-cc");a.append(s("es-meter-dot"),i),l.append(c,u,f),o.append(a,l,h,g),t.replaceChildren(o);let v=()=>typeof r.value=="number"&&Number.isFinite(r.value),x=b=>r.format?r.format(b):r.max-r.min>=10?String(Math.round(b)).replace("-","\u2212"):Nl(b),M=b=>r.max===r.min?0:(Math.min(r.max,Math.max(r.min,b))-r.min)/(r.max-r.min)*100;function m(){o.hidden=!!r.hidden||!!r.whenSent&&!v();let b=v()?r.value:null,w=b===null?"\u2013":x(b);h.textContent!==w&&(h.textContent=w);let k=r.target===null?"":`, asked for ${r.words?r.words(r.target):x(r.target)}`,N=(b===null?"nothing sent yet":r.words?r.words(b):w)+k;o.getAttribute("aria-valuetext")!==N&&o.setAttribute("aria-valuetext",N);let A=r.centre===null?0:M(r.centre),T=b===null?A:M(b);o.setAttribute("aria-valuenow",String(b===null?r.centre??r.min:Math.min(r.max,Math.max(r.min,b)))),c.style.left=`${Math.min(A,T)}%`,c.style.width=`${Math.abs(T-A)}%`}function p(){i.textContent=r.label,o.setAttribute("aria-label",r.label),o.setAttribute("aria-valuemin",String(r.min)),o.setAttribute("aria-valuemax",String(r.max)),g.textContent=r.cc===null?"":`CC ${r.cc}`,r.cc===null?o.removeAttribute("aria-description"):o.setAttribute("aria-description",`CC ${r.cc}`),u.hidden=r.centre===null,u.style.left=`${r.centre===null?0:M(r.centre)}%`,f.hidden=r.target===null,f.style.left=`${r.target===null?0:M(r.target)}%`,h.style.minWidth=`${Math.max(7,x(r.min).length,x(r.max).length)}ch`,m()}return p(),{el:o,get value(){return v()?r.value:null},get text(){return`${r.label}, ${o.getAttribute("aria-valuetext")}`},update(b){Object.assign(r,b),Object.keys(b).every(w=>w==="value")?m():p()},destroy(){o.remove()}}}var ca=nb(Jt.default),Le=ca(rb),pt=ca(ob),ib=ca(z1),Lk=ca(sb),_k=ca(ab);function Rt({label:t,options:e,value:n,onChange:r,about:s}){return Jt.default.createElement("div",{className:"sp-strip",title:s},Jt.default.createElement(Lk,{label:t,showLabel:!0,value:n,onChange:r,options:e.map(([o,a])=>({value:o,label:a}))}))}function qr({label:t,options:e,value:n,onChange:r,about:s}){return Jt.default.createElement("label",{className:"es-field sp-menu",title:s},t,Jt.default.createElement("select",{className:"es-control",value:n,onChange:o=>r(o.target.value)},e.map(([o,a])=>Jt.default.createElement("option",{key:o,value:o},a))))}function da({label:t,frac:e,text:n}){let r=()=>n;return Jt.default.createElement(_k,{label:t,value:Math.max(0,Math.min(1,e||0)),min:0,max:1,cc:null,format:r,words:r})}function Bt({title:t,open:e,children:n}){return Jt.default.createElement("details",{className:"es-section",open:!!e},Jt.default.createElement("summary",null,t),Jt.default.createElement("div",{className:"es-section-body sp-body"},n))}C();var V=Pa(no(),1);C();var dr={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',import:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 21h14"/></svg>',open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>',rename:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2 2 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',dup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m2 0-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 7"/></svg>'},De=(t,e,n)=>{let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r},de=t=>String(t).replace(/[&<>"]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[e]);function lb(t,e){if(!e)return de(t);let n=t.toLowerCase().indexOf(e.toLowerCase());return n<0?de(t):de(t.slice(0,n))+"<mark>"+de(t.slice(n,n+e.length))+"</mark>"+de(t.slice(n+e.length))}function ua(t){return typeof t=="object"&&t!==null?{value:t.value,label:t.label??t.value,dot:t.dot}:{value:t,label:t}}var Rk=[{value:"recent",label:"Recent"},{value:"name",label:"Name A\u2013Z"},{value:"rating",label:"Rating"}];function cb(t,e={}){let n={...e},r={name:"name",favorite:"favorite",rating:"rating",date:"modified",...n.keys||{}},s=n.facetMin??12,o=n.ratingMax??5,a=n.facets||[],i=n.title||"Library",l=n.formatDate||Pk,c=n.sorts||Rk,u=(n.items||[]).slice(),f={q:"",acIdx:-1,acOpen:!1,sel:new Set,minRating:0,favOnly:!1,sort:c[0]?c[0].value:"recent",selectedId:null,menuOpen:null,renaming:null},h=n.favorites!==!1,g=E=>E[r.name]??"",v=E=>!!E[r.favorite],x=E=>Number(E[r.rating]||0),M=E=>E[r.date],m=E=>{if(E==null)return 0;let _=typeof E=="number"?E:Date.parse(E);return Number.isFinite(_)?_:0},p=(E,_)=>{let P=E.accessor?E.accessor(_):_[E.key];return P==null?[]:Array.isArray(P)?P:[P]},b=(E,_)=>f.sel.has(E+":"+_),w=a.find(E=>E.kind==="bool"),k=a.find(E=>E.kind==="min"),N=a.filter(E=>E.kind==="multi");function A(E){if(E.values)return E.values.map(ua);let _=new Map;for(let B of u)for(let U of p(E,B))_.set(U,(_.get(U)||0)+1);let P=[..._.keys()].sort((B,U)=>_.get(U)-_.get(B));return(E.limit?P.slice(0,E.limit):P).map(ua)}function T(E,_){if(f.q&&![g(E),...N.flatMap(B=>p(B,E).map(U=>{let te=(B.values||[]).map(ua).find(Ce=>Ce.value===U);return te?te.label:U}))].join(" ").toLowerCase().includes(f.q.toLowerCase())||w&&_!=="favorite"&&f.favOnly&&!v(E)||k&&_!=="rating"&&f.minRating&&x(E)<f.minRating)return!1;for(let P of N){if(_===P.key)continue;let B=[...f.sel].filter(te=>te.startsWith(P.key+":")).map(te=>te.slice(P.key.length+1));if(!B.length)continue;let U=p(P,E);if(P.multi){if(!B.every(te=>U.includes(te)))return!1}else if(!B.some(te=>U.includes(te)))return!1}return!0}function z(E,_){return u.filter(P=>T(P,E.key)&&p(E,P).includes(_)).length}let D=()=>u.filter(E=>T(E,"favorite")&&v(E)).length,G=E=>u.filter(_=>T(_,"rating")&&x(_)>=E).length;function X(){let E=u.filter(B=>T(B)),_={recent:(B,U)=>m(M(U))-m(M(B)),name:(B,U)=>g(B).localeCompare(g(U)),rating:(B,U)=>x(U)-x(B)||g(B).localeCompare(g(U))}[f.sort]||((B,U)=>g(B).localeCompare(g(U))),P=!["recent","name","rating"].includes(f.sort);return[...E].sort(P?(B,U)=>String(p(N.find(te=>te.key===f.sort)||{},B)[0]||"").localeCompare(String(p(N.find(te=>te.key===f.sort)||{},U)[0]||""))||g(B).localeCompare(g(U)):_)}let ae=!!n.compact;t.classList.add("lib"),t.classList.toggle("no-fav",!h),t.classList.toggle("compact",ae),t.innerHTML="";let Y=De("aside","lib-facets");Y.setAttribute("aria-label","Filters");let he=De("div","lib-main"),Q=De("div","lib-toolbar"),ce=De("div","chips-row"),H=De("div","suggest"),Z=De("div","lib-list"),ee=Y,S=Y,j=null;if(ae){let E=De("details","lib-filters");j=De("summary",null,"Filters"),ee=De("div","lib-filters-body"),E.append(j,ee),S=E,he.append(E,Q,ce,H,Z),t.append(he)}else he.append(Q,ce,H,Z),t.append(Y,he);let ne=De("span","lib-title",de(i)),me=De("span","lib-count"),je=De("div","search-wrap"),ur=De("span","ico",dr.search),Ne=De("input","search-input");Ne.type="search",Ne.setAttribute("aria-label","Search"),Ne.placeholder="Search\u2026";let ft=De("button","clr");ft.type="button",ft.title="Clear",ft.textContent="\xD7",ft.hidden=!0;let Ge=De("div","ac-menu");Ge.hidden=!0,je.append(ur,Ne,ft,Ge);let mt=De("select","sort-sel");mt.setAttribute("aria-label","Sort"),mt.innerHTML=c.map(E=>`<option value="${de(E.value)}">${de(E.label)}</option>`).join("");let We=De("div","front-doors"),Zt=De("button","fd primary",dr.plus+" New");Zt.type="button";let en=De("button","fd",dr.import+" Import");en.type="button",We.append(Zt,en),Q.append(ne,me,je,mt),Zt.hidden=!n.onNew,en.hidden=!n.onImport,n.frontDoors!==!1&&(n.onNew||n.onImport)&&Q.append(We);let ht=N.length>0||!!w||!!k,Xr=()=>Rn(ee,ye);function ye(){let E=ht&&u.length>=s;if(t.classList.toggle("no-facets",!E),S.hidden=!E,!E){ee.innerHTML="";return}let _=[];if(_.push('<p class="facet-search-hint">Facets narrow the library. Counts reflect the other active filters.</p>'),w){let P=w.label?w.label:"\u2605 Favorites";_.push(St(w.label||"Quick",!0,Qs({active:f.favOnly,label:P,count:D(),data:"fav:on"})))}for(let P of N){let B=A(P).map(U=>{let te=z(P,U.value);return Qs({active:b(P.key,U.value),disabled:te===0&&!b(P.key,U.value),label:U.label,count:te,dot:P.dot?U.dot||U.value:null,data:`f:${P.key}:${U.value}`})}).join("");_.push(St(P.label,P.defaultOpen!==!1,B))}if(k){let B=Array.from({length:o},(U,te)=>o-te).map(U=>Qs({active:f.minRating===U,label:U===o?"\u2605".repeat(U):"\u2605".repeat(U)+" & up",count:G(U),data:`rating:${U}`})).join("");_.push(St(k.label||"Rating",!0,B))}if(ee.innerHTML=_.join(""),j){let P=tn().length;j.textContent=P?`Filters \xB7 ${P}`:"Filters"}}let St=(E,_,P)=>`<details class="facet-group"${_?" open":""}><summary>${de(E)}</summary><div>${P}</div></details>`,Qs=({active:E,disabled:_,label:P,count:B,dot:U,data:te})=>`<button class="facet-row" type="button" aria-pressed="${!!E}"${_?" disabled":""} data-facet="${de(te)}"><span class="box">${E?"\u2713":""}</span><span class="lbl">${U?`<span class="es-dot ${de(U)}"></span>`:""}<span class="nm">${de(P)}</span></span><span class="cnt">${B}</span></button>`;function tn(){let E=[];w&&f.favOnly&&E.push({k:(w.label||"Favorites").replace(/^[★⚑]\s*/,""),v:"on",clear:"fav"}),k&&f.minRating&&E.push({k:"Rating",v:"\u2265 "+f.minRating+"\u2605",clear:"rating"});for(let _ of f.sel){let P=_.indexOf(":"),B=_.slice(0,P),U=_.slice(P+1),te=N.find(it=>it.key===B),Ce=te&&(te.values||[]).map(ua).find(it=>it.value===U);E.push({k:B[0].toUpperCase()+B.slice(1),v:Ce?Ce.label:U,clear:"sel:"+_})}return E}function Tl(){let E=tn();ce.innerHTML=E.length?E.map(_=>`<span class="fchip"><span class="k">${de(_.k)}</span>${de(_.v)}<button type="button" title="Remove" data-clear="${de(_.clear)}">\xD7</button></span>`).join("")+'<button class="chips-clear" type="button" data-clear="all">Clear all</button>':""}let Fe=()=>Rn(Z,Ll);function Ll(){let E=X();me.textContent=E.length+(E.length!==u.length?" / "+u.length:"");let _=u.length>=s,P=tn().length>0||f.q;if(!_&&!P&&u.length){H.hidden=!1;let B=N.find(U=>U.dot);H.innerHTML=`<div class="sg-head">${de(n.suggestLabel||"Start from")}</div><div class="sg-items">`+u.slice(0,3).map(U=>{let te=B?p(B,U)[0]:null;return`<button class="sg-item" type="button" data-open="${de(U.id)}">${te?`<span class="es-dot ${de(te)}"></span>`:""}${de(g(U))}</button>`}).join("")+"</div>"}else H.hidden=!0;if(!E.length){let B=n.emptyHint||(n.frontDoors===!1?"Keep something to start your library.":"Make one with New, or bring some in with Import.");Z.innerHTML=`<div class="empty"><div class="em-title">${P?"Nothing matches":"Your library is empty"}</div><p>${P?"No items match the current search and filters.":de(B)}</p>`+(P?'<button class="fd" type="button" data-clear="all" style="margin:8px auto 0">Clear filters</button>':"")+"</div>";return}Z.innerHTML=E.map(B=>_l(B)).join("")}function Rn(E,_){let P=E.contains(document.activeElement)?document.activeElement:null,B=P&&["data-row","data-fav","data-menu","data-facet"].find(te=>P.hasAttribute(te)),U=B&&P.getAttribute(B);_(),B&&E.querySelector(`[${B}="${hr(U)}"]`)?.focus({preventScroll:!0})}function _l(E){let _=N.find(qe=>qe.badge),P=N.find(qe=>qe.pip||qe.dot),B=N.find(qe=>qe.tag),U=x(E),te=_?p(_,E)[0]:null,Ce=P?p(P,E):[],it=B?p(B,E):[],gr=f.renaming===E.id;return`<div class="lib-row${f.selectedId===E.id?" sel":""}" data-id="${de(E.id)}">`+(h?`<button class="fav-btn" type="button" aria-pressed="${v(E)}" title="Favorite" aria-label="Favorite: ${de(g(E)||E.id)}" data-fav="${de(E.id)}">${v(E)?"\u2605":"\u2606"}</button>`:"")+'<div class="row-main"><div class="row-name">'+(gr?`<input class="rename-input" value="${de(g(E))}" data-rename="${de(E.id)}">`:`<button class="row-open" type="button" data-row="${de(E.id)}"${f.selectedId===E.id?' aria-current="true"':""}>${lb(g(E),f.q)}</button>`)+'</div><div class="row-meta">'+(te?`<span class="cat-badge">${de(te)}</span>`:"")+(Ce.length?`<span class="dims">${Ce.map(qe=>`<span class="dim-pip"><span class="es-dot ${de(qe)}"></span>${de(fa(P,qe))}</span>`).join("")}</span>`:"")+(it.length?`<span class="row-tags">${it.map(qe=>`<span class="row-tag">${de(qe)}</span>`).join("")}</span>`:"")+(n.rowMeta?`<span class="row-submeta">${de(n.rowMeta(E)||"")}</span>`:"")+'</div></div><div class="row-right">'+(U>0?`<span class="row-stars" role="img" aria-label="${U} of ${o} stars" title="${U}/${o}">${Array.from({length:o},(qe,va)=>va+1).map(qe=>`<span class="${qe<=U?"":"off"}" aria-hidden="true">\u2605</span>`).join("")}</span>`:"")+(E[r.source]?`<span class="src-tag">${de(E[r.source])}</span>`:"")+(M(E)!=null?`<span class="row-date">${de(l(M(E)))}</span>`:"")+(ma(E).length?`<div class="row-actions"><button class="kebab" type="button" aria-haspopup="menu" aria-expanded="${f.menuOpen===E.id}" aria-label="Actions for ${de(g(E)||E.id)}" title="Actions" data-menu="${de(E.id)}">\u22EF</button>`+(f.menuOpen===E.id?pr(E):"")+"</div>":"")+"</div></div>"}let fa=(E,_)=>{let P=E&&(E.values||[]).map(ua).find(B=>B.value===_);return P?P.label:_},ma=E=>n.rowActionsFor?n.rowActionsFor(E)||[]:n.rowActions||["open","rename","duplicate","send","delete"];function pr(E){let _=ma(E),P=[];return _.includes("open")&&P.push(`<button role="menuitem" type="button" data-act="open">${dr.open} Open</button>`),_.includes("rename")&&P.push(`<button role="menuitem" type="button" data-act="rename">${dr.rename} Rename</button>`),_.includes("duplicate")&&P.push(`<button role="menuitem" type="button" data-act="duplicate">${dr.dup} Duplicate</button>`),_.includes("send")&&P.push(`<button role="menuitem" type="button" data-act="send">${dr.send} ${de(n.sendLabel||"Send to\u2026")}</button>`),_.includes("delete")&&P.push(`<div class="sep"></div><button role="menuitem" type="button" class="danger" data-act="delete">${dr.trash} Delete</button>`),`<div class="menu" role="menu">${P.join("")}</div>`}function nn(){Xr(),Tl(),Fe()}function ha(){let E=f.q.trim();if(!E)return[];let _=E.toLowerCase(),P=[];for(let B of N)for(let U of A(B)){if(P.length>=8)break;U.label.toLowerCase().includes(_)&&P.push({kind:B.label,key:B.key,val:U.value,label:U.label,dot:B.dot?U.dot||U.value:null,count:z(B,U.value)})}for(let B of u){if(P.length>=10)break;g(B).toLowerCase().includes(_)&&P.push({kind:"Item",key:"name",val:g(B),label:g(B),id:B.id})}return P.slice(0,10)}function fr(){let E=f.acOpen?ha():[];if(!E.length){Ge.hidden=!0,Ge.innerHTML="";return}Ge.hidden=!1,Ge.innerHTML=E.map((_,P)=>`<div class="ac-item${P===f.acIdx?" active":""}" data-ac="${P}">`+(_.dot?`<span class="es-dot ${de(_.dot)}"></span>`:"")+`<span>${lb(_.label,f.q)}</span><span class="ac-sec" style="padding:0;margin-left:6px">${de(_.kind)}</span>`+(_.count!=null?`<span class="cnt">${_.count}</span>`:"")+"</div>").join(""),Ge._items=E}function Xs(E){E&&(E.key==="name"?(f.q="",Ne.value="",f.selectedId=E.id):f.sel.add(E.key+":"+E.val),f.q=E.key==="name"?"":f.q,Ne.value=E.key==="name"?"":Ne.value,f.acOpen=!1,f.acIdx=-1,E.key!=="name"&&(f.q="",Ne.value=""),ft.hidden=!Ne.value,fr(),nn())}let mr=E=>{u=E.slice(),n.items=u,nn()},Jr=(E,_)=>mr(u.map(P=>P.id===E?_(P):P));function ga(E,_){if(E==="open")f.selectedId=_.id,n.onOpen&&n.onOpen(_);else if(E==="rename"){f.renaming=_.id,Fe();let P=Z.querySelector(`[data-rename="${hr(_.id)}"]`);P&&(P.focus(),P.select());return}else if(E==="duplicate"){let P={..._,id:"dup-"+Date.now(),[r.name]:g(_)+" copy",[r.favorite]:!1,[r.date]:Date.now()};("source"in _||r.source in _)&&(P[r.source||"source"]="User"),mr([P,...u]),f.selectedId=P.id,n.onDuplicate&&n.onDuplicate(P,_),Fe()}else if(E==="send")n.onSend&&n.onSend(_);else if(E==="delete"){let P=u.findIndex(U=>U.id===_.id);mr(u.filter(U=>U.id!==_.id)),n.onDelete&&n.onDelete(_);let B=()=>mr((()=>{let U=u.slice();return U.splice(Math.min(P,U.length),0,_),U})());n.toast&&n.toast({text:`Deleted ${g(_)}`,undo:B})}}let hr=E=>String(E).replace(/["\\]/g,"\\$&");S.addEventListener("click",E=>{let _=E.target.closest("[data-facet]");if(!_)return;let P=_.getAttribute("data-facet");if(P==="fav:on")f.favOnly=!f.favOnly;else if(P.startsWith("rating:")){let B=+P.slice(7);f.minRating=f.minRating===B?0:B}else if(P.startsWith("f:")){let B=P.slice(2),U=B.indexOf(":"),te=B.slice(0,U)+":"+B.slice(U+1);f.sel.has(te)?f.sel.delete(te):f.sel.add(te)}nn()}),ce.addEventListener("click",E=>{let _=E.target.closest("[data-clear]");if(!_)return;let P=_.getAttribute("data-clear");P==="all"?(f.sel.clear(),f.minRating=0,f.favOnly=!1,f.q="",Ne.value="",ft.hidden=!0):P==="fav"?f.favOnly=!1:P==="rating"?f.minRating=0:P.startsWith("sel:")&&f.sel.delete(P.slice(4)),nn()}),H.addEventListener("click",E=>{let _=E.target.closest("[data-open]");if(!_)return;let P=u.find(B=>String(B.id)===_.getAttribute("data-open"));P&&(f.selectedId=P.id,n.onOpen&&n.onOpen(P))}),Z.addEventListener("click",E=>{let _=E.target.closest("[data-fav]");if(_){E.stopPropagation(),Jr(_.getAttribute("data-fav"),Ce=>({...Ce,[r.favorite]:!v(Ce)}));let te=u.find(Ce=>String(Ce.id)===_.getAttribute("data-fav"));n.onFavorite&&te&&n.onFavorite(te);return}let P=E.target.closest("[data-menu]");if(P){E.stopPropagation();let te=P.getAttribute("data-menu");f.menuOpen=f.menuOpen===te?null:te,Fe();return}let B=E.target.closest("[data-act]");if(B){E.stopPropagation();let te=B.closest(".lib-row"),Ce=u.find(it=>String(it.id)===te.getAttribute("data-id"));f.menuOpen=null,ga(B.getAttribute("data-act"),Ce);return}let U=E.target.closest(".lib-row");if(U){f.selectedId=U.getAttribute("data-id");let te=u.find(Ce=>String(Ce.id)===f.selectedId);n.onSelect&&n.onSelect(te),n.openOnRowClick&&te&&n.onOpen&&n.onOpen(te),Fe()}}),Z.addEventListener("keydown",E=>{let _=E.target.closest("[data-rename]");_&&(E.key==="Enter"&&Zr(_.getAttribute("data-rename"),_.value),E.key==="Escape"&&Zr(_.getAttribute("data-rename"),null))}),Z.addEventListener("blur",E=>{let _=E.target.closest&&E.target.closest("[data-rename]");_&&Zr(_.getAttribute("data-rename"),_.value)},!0);function Zr(E,_){if(f.renaming=null,_!=null&&_.trim()){Jr(E,B=>({...B,[r.name]:_.trim()}));let P=u.find(B=>String(B.id)===E);n.onRename&&P&&n.onRename(P,_.trim())}else Fe()}let es=E=>{f.menuOpen&&!E.target.closest(".row-actions")&&(f.menuOpen=null,Fe())};document.addEventListener("mousedown",es),Ne.addEventListener("input",()=>{f.q=Ne.value,f.acOpen=!0,f.acIdx=-1,ft.hidden=!Ne.value,fr(),nn()}),Ne.addEventListener("focus",()=>{f.q&&(f.acOpen=!0,fr())}),Ne.addEventListener("blur",()=>setTimeout(()=>{f.acOpen=!1,Ge.hidden=!0},120)),Ne.addEventListener("keydown",E=>{let _=Ge._items||[];!f.acOpen||!_.length||(E.key==="ArrowDown"&&(E.preventDefault(),f.acIdx=Math.min(f.acIdx+1,_.length-1),fr()),E.key==="ArrowUp"&&(E.preventDefault(),f.acIdx=Math.max(f.acIdx-1,0),fr()),E.key==="Enter"&&f.acIdx>=0&&(E.preventDefault(),Xs(_[f.acIdx])))}),Ge.addEventListener("mousedown",E=>{let _=E.target.closest("[data-ac]");_&&(E.preventDefault(),Xs((Ge._items||[])[+_.getAttribute("data-ac")]))}),ft.addEventListener("mousedown",E=>{E.preventDefault(),f.q="",Ne.value="",f.acOpen=!1,ft.hidden=!0,Ge.hidden=!0,nn()}),mt.addEventListener("change",()=>{f.sort=mt.value,Fe()}),Zt.addEventListener("click",()=>n.onNew&&n.onNew()),en.addEventListener("click",()=>n.onImport&&n.onImport()),nn();function ba(E){let _=X();if(!_.length)return;let P=_.findIndex(gr=>String(gr.id)===String(f.selectedId)),B=P<0?E>0?0:_.length-1:(P+E+_.length)%_.length,U=_[B];f.selectedId=U.id,n.onSelect&&n.onSelect(U),n.openOnRowClick&&n.onOpen&&n.onOpen(U),Fe();let te=Z.querySelector(`.lib-row[data-id="${hr(U.id)}"]`);if(!te)return;let Ce=Z.getBoundingClientRect(),it=te.getBoundingClientRect();it.top<Ce.top?Z.scrollTop-=Ce.top-it.top:it.bottom>Ce.bottom&&(Z.scrollTop+=it.bottom-Ce.bottom)}return{setItems:mr,getItems:()=>u.slice(),update:E=>{E&&E.items&&(u=E.items.slice()),nn()},getSelectedId:()=>f.selectedId,setSelectedId:E=>{f.selectedId=E,Fe()},moveSelection:ba,destroy(){document.removeEventListener("mousedown",es),t.innerHTML="",t.classList.remove("lib","no-facets")}}}function Pk(t){let e=Date.now(),n=typeof t=="number"?t:Date.parse(t);if(!Number.isFinite(n))return"";let r=Math.round((e-n)/864e5);return r<=0?"today":r===1?"yesterday":r<30?`${r}d ago`:r<365?`${Math.round(r/30)}mo ago`:`${Math.round(r/365)}y ago`}C();C();C();C();function db(t){return Math.floor(t/12)-1}C();C();C();var Ok=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","\u266D7","\u266D3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","\u266D7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","\u266D7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","\u266D7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","\u266D7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","\u266D3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"\xB0",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","\u266D3","\u266D5"],aliases:["dim","\xB0"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","\u266F5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"\u2206",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","\u2206","\u22067"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","\u266D3","5","\u266D7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"\xB07",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","\u266D3","\u266D5","\u{1D12B}7"],aliases:["dim7","\xB07"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"\xF8",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","\u266D3","\u266D5","\u266D7"],aliases:["m7b5","\xF8","\xF87"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m\u2206",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","\u266D3","5","7"],aliases:["minMaj7","mM7","m\u2206"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+\u2206",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","\u266F5","7"],aliases:["augMaj7","+M7","+\u2206"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","\u266D3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"\u22069",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","\u22069"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","\u266D3","5","\u266D7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","\u266D3","5","\u266D7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"\u220611",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","\u220611"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","\u266D3","5","\u266D7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"\u220613",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","\u220613"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","\u266D3","5","\u266D7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","\u266D7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","\u266D7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","\u266D7","\u266F11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","\u266F11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","\u266F11","5","13","\u266D7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","\u266F11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","\u266D7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","\u266D7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","\u266D5","\u266D7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","\u266F5","\u266D7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","\u266D7","\u266D9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","\u266D7","\u266F9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","\u266D7","\u266F11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","\u266D7","\u266D13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","\u266D7","9","\u266D13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","\u266F11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","\u266F11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"\u2206add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","\u2206add13","\u220613no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"\u2206b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","\u266D13","7"],aliases:["maj7b13","M7b13","\u2206b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"\u2206#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","\u266F11"],aliases:["maj#4","\u2206#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"\u2206#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","\u266F11","5","13","7"],aliases:["maj7#11add13","\u2206#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"\u22069add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","\u220613","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","\u266D7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"\u22069#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","\u266F11"],aliases:["maj9#11","\u22069#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"\u2206#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","\u266F9","\u266F11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"\u220613#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","\u266F11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"\u2206b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","\u266D9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","\u266D5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","\u266D9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","\u266D5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"\u2206b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","\u266D5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"\u22069b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","\u266D5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","\u266D3","5","\u266D6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","\u266D3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","\u266D3","5","\u266D7","\u266D9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","\u266D3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","\u266D3","5","\u266D7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","\u266D3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","\u266D3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m\u2206b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","\u266D3","5","7","\u266D6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m\u22069b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","\u266D3","5","7","9","\u266D6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","\u266D3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","\u266D3","\u266F5","\u266D7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","\u266D3","\u266F5","\u266D7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","\u266D3","\u266F5","\u266D7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","\u266D3","5","\u266D6","\u266D9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"\xF89",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","\u266D3","\u266D5","\u266D7","9"],aliases:["m9b5","\xF89"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"\xB07M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"\xB0M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","\u266D3","\u266D5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","\u266D7","\u266D9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","\u266D7","\u266F11","\u266D13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","\u266D7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","\u266D7","\u266F9","\u266F11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","\u266D13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","\u266D7","\u266F9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","\u266D7","\u266F9","\u266D13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","\u266D7","9","\u266F11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","\u266D7","9","\u266F11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","\u266D7","9","\u266F11","\u266D13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","\u266D7","\u266D9","\u266F11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","\u266D13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","\u266D7","\u266D9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","\u266D7","\u266D9","\u266D13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","\u266D3","3","5","\u266D7","\u266D9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","\u266F5","\u266D7","\u266F9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","\u266F5","\u266D7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","\u266F5","\u266D7","9","\u266F11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","\u266F5","\u266D7","\u266D9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","\u266F5","\u266D7","\u266D9","\u266F11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","\u266D5","\u266D7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","\u266D5","\u266D7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","\u266D7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","\u266D7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","\u266D7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","\u266D7","\u266D9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","\u266D7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","\u266D7","\u266D9","\u266D13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","\u266F5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","\u266F5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","\u266D6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","\u266F5","\u266D7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","\u266D3","\u266F5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","\u266F5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","\u266F5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","\u266F5","\u266F9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(\u266D9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","\u266D3","5","\u266D9"],aliases:["mb9","madd\u266D9","m(\u266D9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(\u22067,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","\u266D7","\u22067","9"],aliases:["7Maj7add9","7(maj7,9)","7(\u22067,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(\u266D9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","\u266D7","\u266D9","11"],aliases:["7b9add11","7(\u266D9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"\xB0add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","\u266D3","\u266D5","9"],aliases:["dimadd9","dim(9)","\xB0add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"\xB07(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","9"],aliases:["dim7add9","dim7(9)","\xB07(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","\u266D3","5","\u266D7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(\u266F11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","\u266F11","5"],aliases:["add#11","(\u266F11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(\u266D7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","\u266D7"],aliases:["7no3","5(7)","5(\u266D7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,\u266D13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","\u266D3","5","\u266D13"],aliases:["mAdd9b13","m(9,\u266D13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(\u266D13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","\u266D3","5","\u266D13","\u266D7"],aliases:["m7b13","-7(\u266D13)","m7\u266D13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(\u266D13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","\u266D13","\u266D7"],aliases:["7sus4b13","7(\u266D13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,\u266D13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","\u266D3","11","5","\u266D13","6"],aliases:["m6_9_11_b13","-6(9,11,\u266D13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,\u266D9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","\u266D9","5","\u266D7"],aliases:["7b9no3","5(7,\u266D9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(\u266D9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","\u266D9","5"],aliases:["5b9","5(\u266D9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"\u2206add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","\u22067"],aliases:["M7add11","\u2206add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","\u266D7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(\u266F9,\u266F11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","\u266F9","3","\u266F11","5"],aliases:["maj#9#11","(\u266F9,\u266F11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(\u266F11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","\u266D3","\u266F11","5","6"],aliases:["m6#11","-6(\u266F11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+\u2206(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","\u266F5","13","\u22067"],aliases:["augMaj7add13","+\u2206(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"\u220613sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","\u22067"],aliases:["maj13sus4","\u220613sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"\u2206(\u266D9,\u266D13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","\u266D9","3","5","\u266D13","\u22067"],aliases:["maj7b9b13","\u2206(\u266D9,\u266D13)","Maj7\u266D9\u266D13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"\u2206b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","\u266D5","13","\u22067"],aliases:["maj7b5add13","\u2206b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","\u266D7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,\u266D13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","\u266D3","5","\u266D13","\u266D7"],aliases:["m9b13","m7(9,\u266D13)","-7(9,\u266D13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,\u266D9,\u266D13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","\u266D9","5","\u266D13","\u266D7"],aliases:["7b9b13no3","5(7,\u266D9,\u266D13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"\xB0(\u266D9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","\u266D9","\u266D3","\u266D5"],aliases:["dimb9","dim\u266D9","\xB0(\u266D9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","\u266D7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(\u266D13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","\u266D13"],aliases:["5b13","5(\u266D13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,\u266D13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","\u266D13","\u266D7"],aliases:["5_7_b13","5(7,\u266D13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5\u2206",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","\u22067"],aliases:["5Maj7","5\u2206","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,\u266F11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","\u266F11","5","\u266D7"],aliases:["5_7_#11","5(7,\u266F11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5\u2206(\u266F11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","\u266F11","5","\u22067"],aliases:["5Maj7#11","5\u2206(\u266F11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(\u266F11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","\u266F11","\u266F5"],aliases:["aug#11","+(\u266F11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(\u266D13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","\u266D13"],aliases:["sus2b13","(\u266D13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,\u266F11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","\u266D3","\u266F11","5"],aliases:["mAdd9#11","m(9,\u266F11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(\u266D9,\u266D13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","\u266D9","5","\u266D13"],aliases:["5b9b13","5(\u266D9,\u266D13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,\u266D9,\u266F5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","\u266D9","\u266F5","\u266D7"],aliases:["7b9#5no3","5(7,\u266D9,\u266F5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(\u266F9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","\u266F9","3","5","6"],aliases:["6#9","6(\u266F9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7\u266D5\u266D9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","\u266D5","\u266D7","\u266D9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7\u266D5\u266F9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","\u266D5","\u266D7","\u266F9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"\u2206\u266D5\u266F9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","\u266D5","7","\u266F9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"\xF811",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","\u266D3","\u266D5","\u266D7","9","11"],aliases:["m11b5","\xF811","m11(b5)"]}],ub=new Map;for(let t of Ok)ub.has(t.decimal)||ub.set(t.decimal,t);C();C();C();C();C();C();C();C();C();C();C();C();C();C();C();var Bk=["C","C\u266F","D","D\u266F","E","F","F\u266F","G","G\u266F","A","A\u266F","B"];function fb(t){return Bk[(t%12+12)%12]+db(t)}var mb={36:"kick",38:"snare",42:"hat"},pa=t=>`${fb(t)}${mb[t]?`, ${mb[t]}`:""}`;function Cl(t){let e=String(t).split(",")[0].trim().replace("\u266F","#").replace("\u266D","b").replace("\u2212","-"),n=e.match(/^([a-g])(#|b)?(-?\d+)$/i),r=/^\d+$/.test(e)?Number(e):n?(Number(n[3])+1)*12+{c:0,d:2,e:4,f:5,g:7,a:9,b:11}[n[1].toLowerCase()]+(n[2]==="#"?1:n[2]?-1:0):NaN;return r>=0&&r<=127?r:null}var hb=t=>`${Math.round(t*100)}%`,fp=(t,e)=>`${t>=0?"+":"\u2212"}${Math.abs(t).toFixed(e)}`;function Al({create:t,opts:e,data:n}){let r=(0,V.useRef)(null),s=(0,V.useRef)(null);return(0,V.useEffect)(()=>{s.current=t(r.current,e||{})},[]),(0,V.useEffect)(()=>{s.current?.update(n)}),V.default.createElement("div",{ref:r})}function gb({items:t,onOpen:e,onDelete:n}){let r=(0,V.useRef)(null),s=(0,V.useRef)(null),o=(0,V.useRef)({});return o.current={onOpen:e,onDelete:n},(0,V.useEffect)(()=>(s.current=cb(r.current,{items:t,compact:!0,favorites:!1,frontDoors:!1,title:"Patterns",openOnRowClick:!0,keys:{name:"name",source:"source"},sorts:[{value:"recent",label:"Added"},{value:"name",label:"Name, A to Z"}],facets:[{key:"source",label:"Source",kind:"multi",values:["Named","Saved","Preset","Recent"],accessor:a=>a.source},{key:"family",label:"Generator",kind:"multi",badge:!0,accessor:a=>a.family},{key:"tags",label:"Tags",kind:"multi",tag:!0,defaultOpen:!1,limit:20,accessor:a=>a.tags}],rowActionsFor:a=>a.source==="Saved"||a.source==="Named"?["open","delete"]:["open"],emptyHint:"Nothing here yet. Save this pattern to start.",onOpen:a=>o.current.onOpen(a),onDelete:a=>o.current.onDelete(a)}),()=>s.current?.destroy()),[]),(0,V.useEffect)(()=>{s.current?.setItems(t)},[t]),V.default.createElement("div",{className:"sp-library",ref:r})}function bb({onImport:t,onDone:e}){let[n,r]=(0,V.useState)(""),[s,o]=(0,V.useState)([]),a=(0,V.useRef)(null);(0,V.useEffect)(()=>{a.current?.focus()},[]);let i=()=>{let l=t(n);o(l),l.length||e()};return V.default.createElement("div",{className:"sp-import"},V.default.createElement("label",{htmlFor:"sp-named"},"Named patterns, one on each line"),V.default.createElement("textarea",{id:"sp-named",ref:a,className:"es-control",rows:4,value:n,spellCheck:!1,placeholder:`Fume-Fume: [0,2,4,7,9]/12
Bemb\xE9: 0x5BA:12
Gahu: E(7,12)`,onChange:l=>r(l.target.value)}),V.default.createElement("div",{className:"es-row"},V.default.createElement("button",{type:"button",className:"es-btn es-small es-primary",disabled:!n.trim(),onClick:i},"Add to the library"),V.default.createElement("button",{type:"button",className:"es-btn es-small es-quiet",onClick:e},"Cancel")),s.length>0&&V.default.createElement("ul",{className:"sp-errors",role:"alert"},s.map((l,c)=>V.default.createElement("li",{key:c},"Line ",l.line,": ",l.error))))}function vb({onOpen:t}){let e=(0,V.useRef)(null);return V.default.createElement(V.default.Fragment,null,V.default.createElement("button",{type:"button",className:"es-btn es-small",title:"A groove GloriArp kept in the suite library: a lane for each piece of the kit",onClick:()=>e.current?.click()},"Open a groove"),V.default.createElement("input",{ref:e,type:"file",accept:".json,application/json",hidden:!0,"aria-label":"A groove file",onChange:async n=>{let r=n.target.files?.[0];n.target.value="",r&&t(r.name,await r.text())}}))}function Vk(t){let e=t.triggerIndex||0,n=t.progressive;return e<=1?"as written":n?n.kind==="offset"?`rotated ${n.step*(e-1)}`:n.kind==="lengthen"?`${n.step*(e-1)} steps longer`:n.kind==="transform"?`step ${e}`:"changed":"the next scene"}var Hk=t=>t.kind==="ms"?`${fp(t.ms,0)} ms`:`${t.num>=0?"+":""}${t.num}/${t.den}`;function yb({poly:t,lanePh:e,lanePolys:n,setLanePoly:r,polyLock:s,setPolyLock:o,polyView:a,setPolyView:i,drumKit:l,setDrumKit:c,kitNames:u,laneNote:f,laneChan:h,laneMuted:g,setLaneUi:v,isHost:x,polyLagMs:M,setPolyLagMs:m}){let p=a==="circle"||a==="both",b=a==="rows"||a==="both",w=t.lanes.every((k,N)=>n[N]);return V.default.createElement("section",{className:"es-card","aria-label":"Lanes"},V.default.createElement("header",null,V.default.createElement("h2",null,"Lanes"),V.default.createElement("p",{className:"es-note"},s==="cycle"?`One cycle for every lane: ${t.lanes[0].steps.length} steps of lane 1.`:`The same step for every lane: they drift, and meet again every ${t.lcm} steps.`)),V.default.createElement("div",{className:"es-row sp-tools"},V.default.createElement(Rt,{label:"Line up as",value:s,onChange:o,options:[["cycle","Polyrhythm"],["step","Polymeter"]]}),V.default.createElement(Rt,{label:"Show",value:a,onChange:i,options:[["both","Both"],["circle","Rings"],["rows","Rows"]]}),V.default.createElement(Rt,{label:"Kit",value:l,onChange:c,options:u.map(k=>[k,k]),about:"The note each lane starts from, by its name. A note you set on a lane stays."}),V.default.createElement(pt,{label:"Polygons",pressed:w,onChange:k=>t.lanes.forEach((N,A)=>r(A,k)),hostProps:{title:"Join each lane's onsets into a figure"}}),x&&V.default.createElement("div",{className:"sp-slider"},V.default.createElement(Le,{label:"Room to push early",value:M,min:0,max:200,step:1,default:60,curve:"int",compact:!0,format:k=>`${Math.round(k)} ms`,onChange:k=>m(Math.round(k)),hostProps:{title:"Every onset waits this long, so a lane set to come early has room to"}}))),p&&V.default.createElement("div",{className:"sp-rings"},V.default.createElement(Al,{create:$0,data:{lanes:t.lanes,lanePh:e,muted:t.lanes.map((k,N)=>g(k,N)),showPolygon:t.lanes.map((k,N)=>!!n[N])}})),V.default.createElement("ul",{className:"sp-lanes"},t.lanes.map((k,N)=>{let A=g(k,N);return V.default.createElement("li",{key:k.label,className:"sp-lane","data-muted":A||void 0},V.default.createElement("div",{className:"es-row"},V.default.createElement("h3",null,k.label),V.default.createElement("span",{className:"es-num sp-muted"},k.parsedLabel),k.offset&&V.default.createElement("span",{className:"es-num es-chip",title:"Early or late by this much"},Hk(k.offset)),k.triggerIndex>0&&(k.progressive||k.sceneCount>1)&&V.default.createElement("span",{className:"es-chip"},"Time ",V.default.createElement("span",{className:"es-num"},k.triggerIndex),", ",Vk(k)),V.default.createElement("span",{className:"sp-end"},V.default.createElement(pt,{label:"Mute",pressed:A,onChange:T=>v(k.label,N,{mute:T})}),V.default.createElement(pt,{label:"Polygon",pressed:!!n[N],onChange:T=>r(N,T)}))),b&&V.default.createElement("div",{className:"poly-cells",role:"img","aria-label":`${k.label}: ${k.steps.join("")} over ${k.steps.length} steps`},k.steps.map((T,z)=>V.default.createElement("span",{key:z,className:`poly-cell${T?" on":""}${k.accents[z]?" acc":""}${z===e[N]?" ph":""}`}))),V.default.createElement("div",{className:"sp-pair"},V.default.createElement(Le,{label:`${k.label} note`,value:f(k,N),min:0,max:127,step:1,curve:"int",compact:!0,format:pa,parse:Cl,onChange:T=>v(k.label,N,{note:Math.round(T)})}),V.default.createElement(Le,{label:`${k.label} channel`,value:h(k,N),min:1,max:16,step:1,curve:"int",compact:!0,onChange:T=>v(k.label,N,{chan:Math.round(T)})})))})))}function mp({marks:t,steps:e}){let n=Math.max(1,...t.map(s=>Math.abs(s.ms))),r=s=>s<-.5?"early":s>.5?"late":"on the beat";return V.default.createElement(V.default.Fragment,null,V.default.createElement("div",{className:"pd-lane",role:"img","aria-label":t.map(s=>`step ${s.step}, ${Math.abs(s.ms).toFixed(0)} ms ${r(s.ms)}`).join("; ")},t.map(({step:s,ms:o})=>V.default.createElement("div",{key:s,className:"pd-mark",title:`Onset at step ${s}: ${fp(o,1)} ms`,style:{left:`${s/e*100}%`,transform:`translateX(${Math.max(-14,Math.min(14,o/n*14))}px)`}}))),V.default.createElement("p",{className:"es-num sp-muted","aria-hidden":"true"},t.map(s=>fp(s.ms,0)).join("  ")," ms"))}function xb({steps:t,pdDepth:e,setPdDepth:n,pdSeed:r,tempo:s,group:o}){let a=60/(s||120)/(o||4)*1e3,i=Vs(t.map(Boolean),{depth:e,seed:r,pass:0}),l=t.flatMap((u,f)=>u?[{step:f,ms:i[f]*a}]:[]),c=Math.max(0,...l.map(u=>Math.abs(u.ms)));return V.default.createElement(V.default.Fragment,null,V.default.createElement(Le,{label:"Push and pull",value:e,min:0,max:1,step:.01,default:0,ends:["straight","loose"],format:hb,onChange:n}),V.default.createElement("p",{className:"es-note"},e>0?`Attacks lean up to ${c.toFixed(0)} ms early or late. The downbeat stays put, and the cycle keeps its length.`:"Dead straight. Raise it to let attacks sit ahead of the beat or behind it."),e>0&&V.default.createElement(mp,{marks:l,steps:t.length}))}function wb({steps:t,lsMin:e,setLsMin:n,lsMax:r,setLsMax:s,lsDepth:o,setLsDepth:a,lsPass:i}){let l=ir(t);if(!l.intervals.length)return V.default.createElement("p",{className:"es-note"},l.description,": durations need at least two onsets.");let c=r>e&&o>0,u=c?ju(t,{ratio:[e,r],depth:o,seed:1,pass:i}):zu(t,{ratio:e}),f=Math.max(...u,1),h=v=>`${v.toFixed(2)}:1`,g=v=>{let x=parseFloat(v);return Number.isFinite(x)?x:null};return V.default.createElement(V.default.Fragment,null,V.default.createElement("p",{className:"sp-morse"},V.default.createElement("span",{className:"es-num","aria-hidden":"true"},l.morse)," ",V.default.createElement("span",{className:"sp-muted"},l.pattern,", ",l.foot)),V.default.createElement("p",{className:"es-note"},l.isochronous?`Even: ${l.intervals.length} intervals of ${l.short}. With nothing to contrast, the ratio changes nothing.`:`Intervals of ${l.intervals.join(", ")} steps, a contrast of ${h(l.ratio)}.`),V.default.createElement(Le,{label:"Long to short, at least",value:e,min:1,max:6,step:.05,default:1.5,format:h,parse:g,onChange:v=>{n(v),r<v&&s(v)}}),V.default.createElement(Le,{label:"Long to short, at most",value:r,min:1,max:6,step:.05,default:1.5,format:h,parse:g,onChange:v=>{s(v),e>v&&n(v)}}),V.default.createElement(Le,{label:"Wandering between them",value:o,min:0,max:1,step:.01,default:0,format:hb,onChange:a}),V.default.createElement("p",{className:"es-note"},c?`The contrast wanders between ${h(e)} and ${h(r)}.`:r>e?"Raise the wandering above 0 to make the contrast move.":"Set the second ratio higher than the first to give it room to move."),V.default.createElement("div",{className:"ls-bars",role:"img","aria-label":`Durations: ${u.map((v,x)=>`${l.types[x]} ${v.toFixed(2)}`).join(", ")}`},u.map((v,x)=>V.default.createElement("div",{key:x,className:`ls-bar${l.types[x]==="long"?" long":""}`,style:{height:`${10+v/f*42}px`},title:`Interval ${x+1}, ${l.types[x]}, ${v.toFixed(2)}`}))),V.default.createElement("p",{className:"es-num sp-muted","aria-hidden":"true"},u.map(v=>v.toFixed(2)).join("  ")))}C();var kb=t=>`serpe.${t}`,Il=t=>{try{return localStorage.getItem(kb(t))}catch{return null}},se={get:(t,e)=>Il(t)??e,flag:(t,e=!1)=>{let n=Il(t);return n==null?e:n==="true"||n==="1"},number:(t,e)=>{let n=Il(t),r=n==null||n===""?NaN:Number(n);return Number.isFinite(r)?r:e},json:(t,e)=>{try{return JSON.parse(Il(t))??e}catch{return e}},set:(t,e)=>{try{localStorage.setItem(kb(t),typeof e=="object"&&e!==null?JSON.stringify(e):String(e))}catch{}}};C();C();function Ys(t){let e=(r,s)=>r.length===s.length&&r.every((o,a)=>(o?1:0)==(s[a]?1:0)),n=Bs(t).best;if(n&&n.terms.length===1)try{let r=Tt(n.formula,{n:t.length}).steps;if(e(r,t))return n.formula}catch{}return t.length>64?"b"+t.map(r=>r?1:0).join(""):`${Hr(t).hex}:${t.length}`}function hp(t){return(t||[]).map(e=>e?1:0).join("")}function Sb(t,e){return!t||!t.on||!t.feelSteps||t.key!==hp(e)?null:Hs(t.feelSteps)}function Eb(t,e,n="tap"){let r=String(t||"").trim();if(!r)return e;let s=Gs(r),o=new Set(s.map((i,l)=>{let c=/^([A-Za-z][\w-]*)\s*=/.exec(i);return c?c[1]:`lane${l+1}`})),a=n;for(let i=2;o.has(a);i++)a=`${n}${i}`;return`${s.join(" / ")} / ${a}=${e}`}function Nb(t,e){if(!e||!(e.cycleMs>0))return null;let n=(t-e.start)/e.cycleMs%1;return n<0?n+1:n}function Mb(t,e,n){let r=Array(e).fill(0),s=Array(e).fill(0),o=Array(e).fill(0);for(let i of t){if(!Number.isFinite(i))continue;let l=i*e,c=Math.round(l)%e;s[c]++,o[c]+=(l-Math.round(l))*(n/e),r[c]=1}let a=o.map((i,l)=>s[l]?i/s[l]:0);return{n:e,steps:r,counts:s,feelMs:a}}var{useState:gp,useRef:Gk,useEffect:Wk,createElement:le}=React;function Cb({group:t,onUse:e,onAddLane:n,tapFeel:r,setTapFeel:s,inPlugin:o,midiTapRef:a,midiTaps:i,setMidiTaps:l,midiAvailable:c,midiInName:u,midiBlocked:f,midiInChan:h,multiChan:g,playing:v,loopClock:x,setLoop:M,onTap:m}){let[p,b]=gp([]),[w,k]=gp(null),[N,A]=gp(null),T=Gk(null),z=Q=>{let ce=Number.isFinite(Q)&&Q>0?Q:performance.now();k(null),A(null);let H=v&&x?x.current:null,Z=Nb(ce,H);Z!=null&&M(ee=>ee&&ee.n===H.n?{...ee,cycleMs:H.cycleMs,phases:[...ee.phases,Z]}:{n:H.n,cycleMs:H.cycleMs,phases:[Z]}),b(ee=>ee.length&&ce-ee[ee.length-1]>4e3?[ce]:[...ee,ce])};a&&(a.current=c&&i?Q=>z(Q):null),Wk(()=>()=>{a&&(a.current=null)},[a]);let D=()=>{k(dl(p)),A(null)},G=()=>{b([]),k(null),A(null),T.current?.focus()},X=w&&w.ok?N==null?w:(()=>{let Q=w.alternatives.find(ce=>ce.n===N);return Q?dl(p,{minSteps:Q.n,maxSteps:Q.n}):w})():null,ae=()=>{if(!X||!X.ok)return;let Q=Wu(X.cycleMs,X.n,t||4);e({upi:Ys(X.steps),steps:X.steps,bpm:Q==null?null:Math.round(Q)}),s({on:r?r.on:!0,key:hp(X.steps),feelSteps:X.feelSteps,feelMs:X.feelMs,n:X.n})},Y=()=>{!X||!X.ok||!n||n({upi:Ys(X.steps),steps:X.steps})},he=p.length>1?p[p.length-1]-p[0]:0;return le("div",{className:"sp-body"},le("p",{className:"es-note"},"Tap one cycle of a rhythm, starting on your 1. Then tap your 1 again to close the loop, and press Done."),le("button",{ref:T,type:"button",className:"tap-pad"+(p.length?" live":""),"aria-label":"Tap pad: tap your rhythm here",onPointerDown:Q=>{Q.preventDefault(),T.current?.focus(),z(Q.timeStamp),m?.(Q.timeStamp)},onKeyDown:Q=>{if(!Q.repeat){if(Q.key==="Enter"){Q.preventDefault(),D();return}if(Q.key==="Escape"){Q.preventDefault(),G();return}Q.key==="Tab"||Q.metaKey||Q.ctrlKey||Q.altKey||(Q.preventDefault(),z(Q.timeStamp),m?.(Q.timeStamp))}}},p.length===0?"Tap here":`${p.length} tap${p.length===1?"":"s"}`,he>0&&le("span",{className:"tap-dots","aria-hidden":!0},p.map((Q,ce)=>le("i",{key:ce,style:{left:(Q-p[0])/he*100+"%"}})))),c&&le("div",{className:"sp-body"},le(pt,{label:"Tap with MIDI notes",pressed:!!i,onChange:l}),le("p",{className:"es-note"},i?f?`${u||"This input"} is the port Serpe plays to, so its notes are ignored. Choose another input, or turn on "Hear the port Serpe plays to" under Timing and output.`:u?`Listening to ${u} on ${h?`channel ${h}`:"all channels"}. While this is on, notes don't change Serpe's pitch or move the pattern on.`+(g?" Your input sends each note on several channels at once; Serpe counts it once.":""):"Choose a MIDI input with the MIDI button at the top first.":"Any key or pad on your MIDI input counts as a tap.")),le("div",{className:"es-row"},le("button",{type:"button",className:"es-btn es-small es-primary",disabled:p.length<3,onClick:D},"Done"),le("button",{type:"button",className:"es-btn es-small es-quiet",disabled:!p.length,onClick:G},"Start over")),w&&!w.ok&&le("p",{className:"es-note"},w.reason),v&&le("p",{className:"es-note"},"Serpe is playing, so your taps also land on its loop, counted from Serpe's 1. They show above the pattern."),X&&X.ok&&le("div",{className:"sp-body tap-result"},le("p",null,"Heard ",le("b",{className:"es-num"},Ys(X.steps)),`: ${X.taps} onsets in ${X.n} steps, a ${X.fit.label} fit, ${(X.cycleMs/1e3).toFixed(2)} s for one cycle.`),w.alternatives.length>0&&le(Rt,{label:"Steps",value:N??w.n,onChange:Q=>A(Q===w.n?null:Q),about:"Other grids your taps also fit",options:[{n:w.n,fit:w.fit},...w.alternatives].slice(0,5).map(Q=>[Q.n,`${Q.n}, ${Q.fit.label}`])}),le("h3",null,"Your feel: early and late against the grid"),le(mp,{marks:X.onsets,steps:X.n}),le("div",{className:"es-row"},le("button",{type:"button",className:"es-btn es-small es-primary",onClick:ae,title:"Replace what is on stage with this pattern, at the tempo you tapped"},"Use this pattern"),n&&le("button",{type:"button",className:"es-btn es-small",onClick:Y,title:"Keep what is on stage and add this as one more lane, at the current tempo"},"Add as new lane"))),r&&le("div",{className:"sp-body"},le(pt,{label:"Play with my feel",pressed:!!r.on,onChange:Q=>s({...r,on:Q})}),le("p",{className:"es-note"},o?"The plugin plays the pattern straight for now; your feel plays in the web version.":"Replaces the push and pull while the tapped pattern is on stage alone. Change the pattern, or add lanes, and it steps aside.")))}function Ab({loop:t,loopX:e,setLoopX:n,setLoop:r,onKeep:s,playhead:o}){if(!t||!t.phases.length)return null;let a=t.n*e,i=Mb(t.phases,a,t.cycleMs),l=()=>{s({upi:Ys(i.steps),steps:i.steps}),r(null)},c=o!=null&&o>=0?o%t.n*e:-1;return le("section",{className:"es-card","aria-label":"Your taps"},le("div",{className:"sp-lane tap-lane"},le("div",{className:"es-row"},le("span",{className:"tap-rec","aria-hidden":!0},"\u25CF"),le("h2",null,"Your taps"),le("span",{className:"es-num sp-muted"},Ys(i.steps)),le("span",{className:"sp-muted"},`${t.phases.length} tap${t.phases.length===1?"":"s"} on Serpe's loop`),t.n*2<=64&&le(Rt,{label:"Steps",value:e,onChange:n,about:"The loop\u2019s own steps, or twice as fine",options:[1,2].map(u=>[u,String(t.n*u)])}),le("button",{type:"button",className:"es-btn es-small es-primary",onClick:l,title:"Add these taps to the pattern as one more lane"},"Keep as lane"),le("button",{type:"button",className:"es-btn es-small es-quiet",onClick:()=>r(null)},"Clear")),le("div",{className:"tap-lane-cells",role:"img","aria-label":`Your taps on Serpe's loop: ${i.steps.map(u=>u?"x":".").join("")} over ${a} steps`},le("div",{className:"poly-cells"},i.steps.map((u,f)=>le("span",{key:f,className:"poly-cell"+(u?" on":"")+(f===c?" ph":""),title:u?`step ${f}: ${i.counts[f]} tap${i.counts[f]===1?"":"s"}, ${i.feelMs[f]>=0?"+":""}${i.feelMs[f].toFixed(0)} ms`:`step ${f}`}))),t.phases.map((u,f)=>le("b",{key:f,className:"loop-tap",style:{left:(u*100).toFixed(3)+"%"}})))))}C();var bp=t=>String(t||"").trim().toLowerCase();function Ib(t,e,n){if(!t||!e)return!1;if(t===e)return!0;let r=(n?.inputs||[]).find(o=>o.id===t),s=(n?.outputs||[]).find(o=>o.id===e);return!!(r&&s&&bp(r.name)&&bp(r.name)===bp(s.name))}function Tb(t,e,n,r=200){for(let o=t.length-1;o>=0;o--)n-t[o].t>=r&&t.splice(o,1);let s=t.findIndex(o=>o.n===e.note&&o.c===e.channel);return s<0?!1:(t.splice(s,1),!0)}function Lb(t,e){return!t||t===e}function _b(t,e,n,r=20){return t.t!=null&&n-t.t<r?(e.note===t.note&&e.channel!==t.channel&&(t.spread=!0),{hit:!1,spread:!!t.spread}):(t.t=n,t.note=e.note,t.channel=e.channel,t.spread=!1,{hit:!0,spread:!1})}C();var xp=["since-change","bars4","bars8","bars16","since-play","everything"],wp={"since-change":"since the last pattern change",bars4:"the last 4 bars",bars8:"the last 8 bars",bars16:"the last 16 bars","since-play":"since Play",everything:"everything it remembers"},vp=480,Yr=t=>Math.round(t*1e3)/1e3;function Rb(){return{hits:[],taps:[],changes:[],playFrom:null,oldest:null}}function Pb(t,e,n=120){let r=e-n*1e3;t.oldest=t.oldest==null?e:Math.max(t.oldest,r),t.hits=t.hits.filter(o=>o.t>=r),t.taps=t.taps.filter(o=>o.t>=r);let s=t.changes.filter(o=>o.t<r);return t.changes=[...s.slice(-1),...t.changes.filter(o=>o.t>=r)],t}function kp(t,e,n=120){return t.oldest==null&&(t.oldest=e.t),t.hits.push(e),Pb(t,e.t,n)}function Sp(t,e,n=120){return t.oldest==null&&(t.oldest=e.t),t.taps.push(e),Pb(t,e.t,n)}function Ob(t,e){let n=s=>s&&s.upi===e.upi&&s.label===e.label&&s.tempo===e.tempo&&s.group===e.group&&s.swing===e.swing,r=t.changes.at(-1);return r&&e.t-r.t<50&&t.changes.length>1?(t.changes.pop(),n(t.changes.at(-1))||t.changes.push({...e,t:r.t}),t):(n(r)||t.changes.push({...e}),t)}function Ep(t,e){return t.playFrom=e,t.oldest==null&&(t.oldest=e),t}function qk(t){for(let e=t.changes.length-1;e>0;e--){let n=t.changes[e],r=t.changes[e-1];if(n.upi!==r.upi||n.label!==r.label)return n.t}return null}function Db(t,e,n,r){if(e.oldest==null)return null;let s=/^bars(\d+)$/.exec(t),o;if(s?o=n-Number(s[1])*r:t==="since-play"?o=e.playFrom??e.oldest:t==="everything"?o=e.oldest:o=qk(e)??e.playFrom??e.oldest,o=Math.max(o,e.oldest),!(n-o>=250))return null;let a=i=>i.some(l=>l.t>=o&&l.t<=n);return!a(e.hits)&&!a(e.taps)?null:{from:o,to:n}}function Kk(t,e,n=120){let r=[...t].reverse().find(i=>i.t<=e),s=[{t:e,bpm:r?.tempo||t.find(i=>i.t>e)?.tempo||n}];for(let i of t)i.t>e&&i.tempo&&i.tempo!==s.at(-1).bpm&&s.push({t:i.t,bpm:i.tempo});let o=0;for(let i=0;i<s.length;i++)s[i].b=o,i+1<s.length&&(o+=(s[i+1].t-s[i].t)/6e4*s[i].bpm);return{beat:i=>{let l=s[0];for(let c of s)c.t<=i&&(l=c);return l.b+(i-l.t)/6e4*l.bpm},bpm:s[0].bpm,tempos:s.slice(1).map(i=>({b:Yr(i.b),bpm:i.bpm}))}}function Yk({name:t="",bpm:e=120,tempos:n=[],meter:r=[4,4],markers:s=[],tracks:o=[]}){let a=v=>{let x=[v&127];for(;v>>>=7;)x.unshift(v&127|128);return x},i=(v,x)=>{let M=[...new TextEncoder().encode(x)];return[255,v,...a(M.length),...M]},l=v=>{let x=Math.round(6e7/v);return[255,81,3,x>>16&255,x>>8&255,x&255]},c=v=>Math.max(0,Math.round(v*vp)),u=v=>{v.sort((p,b)=>p.t-b.t||p.k-b.k);let x=[],M=0;for(let p of v)x.push(...a(p.t-M),...p.bytes),M=p.t;x.push(0,255,47,0);let m=x.length;return[77,84,114,107,m>>>24&255,m>>16&255,m>>8&255,m&255,...x]},f=[{t:0,k:0,bytes:i(3,t)},{t:0,k:1,bytes:l(e)},{t:0,k:1,bytes:[255,88,4,r[0],Math.round(Math.log2(r[1])),24,8]},...n.map(v=>({t:c(v.b),k:1,bytes:l(v.bpm)})),...s.map(v=>({t:c(v.b),k:2,bytes:i(6,v.text)}))],h=[u(f)];for(let v of o){let x=[{t:0,k:0,bytes:i(3,v.name)}],M=v.ch&15,m=[...v.notes].sort((p,b)=>p.b-b.b);m.forEach((p,b)=>{let w=p.len;for(let A=b+1;A<m.length&&m[A].b<p.b+w;A++)if(m[A].note===p.note){w=m[A].b-p.b;break}let k=c(p.b),N=Math.max(k+1,c(p.b+w));x.push({t:k,k:2,bytes:[144|M,p.note&127,Math.max(1,Math.min(127,p.vel))]},{t:N,k:1,bytes:[128|M,p.note&127,0]})}),h.push(u(x))}let g=h.length;return new Uint8Array([77,84,104,100,0,0,0,6,0,1,g>>8&255,g&255,vp>>8&255,vp&255,...h.flat()])}var yp=null;function Qk(t){yp||(yp=Array.from({length:256},(n,r)=>{let s=r;for(let o=0;o<8;o++)s=s&1?3988292384^s>>>1:s>>>1;return s>>>0}));let e=4294967295;for(let n=0;n<t.length;n++)e=yp[(e^t[n])&255]^e>>>8;return(e^4294967295)>>>0}function $b(t,e=new Date){let n=new TextEncoder,r=[],s=[],o=e.getHours()<<11|e.getMinutes()<<5|e.getSeconds()>>1,a=e.getFullYear()-1980<<9|e.getMonth()+1<<5|e.getDate(),i=0;for(let g of t){let v=n.encode(g.name),x=Qk(g.data),M=g.data.length,m=(b,w)=>{let k=new DataView(new ArrayBuffer(w?46:30)),N=0,A=z=>{k.setUint32(N,z,!0),N+=4},T=z=>{k.setUint16(N,z,!0),N+=2};return A(b),w&&T(20),T(20),T(2048),T(0),T(o),T(a),A(x),A(M),A(M),T(v.length),T(0),w&&(T(0),T(0),T(0),A(0),A(i)),new Uint8Array(k.buffer)},p=m(67324752,!1);r.push(p,v,g.data),s.push(m(33639248,!0),v),i+=p.length+v.length+M}let l=s.reduce((g,v)=>g+v.length,0),c=new DataView(new ArrayBuffer(22));c.setUint32(0,101010256,!0),c.setUint16(8,t.length,!0),c.setUint16(10,t.length,!0),c.setUint32(12,l,!0),c.setUint32(16,i,!0);let u=[...r,...s,new Uint8Array(c.buffer)],f=new Uint8Array(u.reduce((g,v)=>g+v.length,0)),h=0;for(let g of u)f.set(g,h),h+=g.length;return f}function Xk(t){let e=n=>String(n).padStart(2,"0");return`${t.getFullYear()}-${e(t.getMonth()+1)}-${e(t.getDate())} ${e(t.getHours())}-${e(t.getMinutes())}-${e(t.getSeconds())}`}var Jk=37,Zk=15;function zb({mem:t,w:e,when:n,reach:r,describe:s=()=>({}),id:o,title:a="Take",count:i=1}){let{from:l,to:c}=e,u=Kk(t.changes,l),f=S=>Yr(u.beat(S)),h=Yr((c-l)/1e3),g=S=>S.t>=l&&S.t<c,v=new Map;for(let S of t.hits.filter(g)){let j=`${S.lane}|${S.name}`;v.has(j)||v.set(j,{name:S.name||`Lane ${S.lane+1}`,ch:(S.ch||1)-1,notes:[]});let ne=Math.min(S.ms||100,c-S.t);v.get(j).notes.push({b:f(S.t),len:Math.max(.01,Yr(u.beat(S.t+ne)-u.beat(S.t))),note:S.note,vel:S.vel,accent:!!S.accent})}let x=[...v.values()],M=[];x.forEach((S,j)=>M.push({id:`lane-${j+1}`,kind:"notes",role:"drums",name:S.name,track:j+1}));let m=t.taps.filter(g);if(m.length&&(x.push({name:"Your taps",ch:Zk-1,notes:m.map(S=>({b:f(S.t),len:.1,note:S.note??Jk,vel:S.vel??100}))}),M.push({id:"taps",kind:"notes",role:"drums",name:"Your taps",track:x.length})),!x.length)return null;let p=[...t.changes].reverse().find(S=>S.t<=l),b=[...p?[{...p,t:l}]:[],...t.changes.filter(S=>S.t>l&&S.t<c)],w=b.map((S,j)=>{let ne=b[j+1]?.t??c,me=s(S.upi)||{};return{at:Yr((S.t-l)/1e3),seconds:Yr((ne-S.t)/1e3),upi:S.upi,label:S.label||S.upi,tempo:S.tempo,group:S.group,swing:S.swing,family:me.family,readings:me.readings||[],feet:me.feet||[],layers:me.layers||[]}}),k=[];w.forEach((S,j)=>{(j===0||S.upi!==w[j-1].upi)&&k.push({b:f(l+S.at*1e3),text:`Pattern: ${S.upi}`})}),k.length&&M.push({id:"patterns",kind:"markers",name:"Patterns"}),w.length&&M.push({id:"patterns-played",kind:"seed",name:"Patterns as played",file:"state/patterns.json"});let N=`${a} ${i}`,A=`${Xk(n)} ${N}`,T=/^bars(\d+)$/.exec(r),z={format:"mtilt-take",formatVersion:1,piece:"serpe",title:N,when:n.toISOString(),seconds:h,clock:{bpm:u.bpm,meter:"4/4",followed:!1},keep:T?{reach:"bars",bars:Number(T[1])}:{reach:r},files:{midi:"take.mid"},lanes:M},D=new TextEncoder,G=`Takes/Serpe/${A}/`,X=`~/Music/MTILT/Takes/Serpe/${A}`,ae=S=>D.encode(JSON.stringify(S,null,2)+`
`),Y=o(),he=x.reduce((S,j)=>S+j.notes.length,0),Q=new Map;for(let S of w){let j=Q.get(S.upi);j?j.seconds=Yr(j.seconds+S.seconds):Q.set(S.upi,{...S})}let ce=S=>[...new Set(S)].join(", "),H=[...Q.values()].map(S=>({envelope:"enkerli-library-item",envelopeVersion:1,id:o(),kind:"pattern",format:"upi",formatVersion:1,title:S.label===S.upi?S.upi:`${S.label} (${S.upi})`,creator:"user",app:"serpe",savedAt:z.when,provenance:{license:"CC0-1.0",generator:{app:"serpe"},derivedFrom:[{id:Y,role:"played-in-take"}]},facets:{family:S.family,readings:ce(S.readings),feet:ce(S.feet),layers:ce(S.layers),tempo:S.tempo,seconds:S.seconds,fromTake:Y,localOnly:!0},tags:["pattern","from-take"],payload:{upi:S.upi,label:S.label,tempo:S.tempo,group:S.group,swing:S.swing}})),Z={envelope:"enkerli-library-item",envelopeVersion:1,id:Y,kind:"clip",format:"mtilt-take",formatVersion:1,title:`Serpe, ${N}`,creator:"user",app:"serpe",savedAt:z.when,provenance:{license:"CC0-1.0",generator:{app:"serpe"}},facets:{piece:"serpe",seconds:h,bpm:u.bpm,meter:"4/4",notes:he,lanes:[...new Set(M.map(S=>S.kind))].join(","),keep:z.keep.reach,patterns:Q.size,families:ce(w.map(S=>S.family).filter(Boolean)),readings:ce(w.flatMap(S=>S.readings)),taps:m.length,localOnly:!0},tags:["take"],payload:{folder:X,take:z,patterns:H.map(S=>S.id)}},ee=[{name:G+"take.json",data:ae(z)},{name:G+"take.mid",data:Yk({name:`Serpe take: ${N}`,bpm:u.bpm,tempos:u.tempos,markers:k,tracks:x})},{name:G+"state/patterns.json",data:ae({format:"serpe-take-patterns",formatVersion:1,patterns:w})},{name:`Library/items/${Y}.json`,data:ae(Z)},...H.map(S=>({name:`Library/items/${S.id}.json`,data:ae(S)}))];return{take:z,files:ee,item:Z,patternItems:H,folderName:A,notes:he,taps:m.length}}C();function jb(t,e,n,r=s=>s<0?"Pattern":`Lane ${s+1}`){let s=n-(Number(e?.now)||0),o=(Array.isArray(e?.hits)?e.hits:[]).filter(i=>Array.isArray(i)&&i.length>=7&&Number.isFinite(+i[0])).map(([i,l,c,u,f,h,g])=>({t:+i+s,lane:Math.max(0,+l),name:r(+l),note:+c,ch:+u,vel:+f,accent:!!h,ms:Math.max(30,+g)})).sort((i,l)=>i.t-l.t),a=[t.oldest,o[0]?.t].filter(i=>i!=null);return{...t,hits:o,oldest:a.length?Math.min(...a):null}}function Fb(t){return t.map(({name:e,data:n})=>{let r="";for(let s=0;s<n.length;s+=32768)r+=String.fromCharCode(...n.subarray(s,s+32768));return{name:e,data:btoa(r)}})}{let t=document.createElement("style");t.textContent=[r0,s0,o0,a0].join(`
`),document.head.appendChild(t)}try{let t=localStorage.getItem("serpe.theme");t!=null&&(localStorage.getItem("enkerli.theme")==null&&(t==="light"||t==="dark")&&localStorage.setItem("enkerli.theme",t),localStorage.removeItem("serpe.theme"))}catch{}Sl();X1();var{useState:q,useRef:ve,useEffect:He,useMemo:Qr,createElement:t4}=React,n4={webapp:{web:!0,host:!1,dense:!1},plugin:{web:!1,host:!0,dense:!1},"ipad-p":{web:!1,host:!0,dense:!0},"ipad-l":{web:!1,host:!0,dense:!0}},Ub=["64th Triplet","64th","32nd Triplet","32nd","16th Triplet","16th","8th Triplet","8th","Quarter Triplet","Quarter","Half Triplet","Half","Whole"],Bb=["Steps","Beats","Bars","Auto"],r4=["0.125","0.25","0.5","0.75","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32"],s4=["Every step has the same note value.","The whole pattern fills that many beats.","The whole pattern fills that many bars.","The pattern fills the host's bar."],o4={barlow:"The least important steps go first, and the most important come first.",wolrab:"Barlow turned over: the most important steps go first.",euclid:"The onsets are spaced again, as evenly as they go.",dilcue:"The onsets are spaced again, as unevenly as they go."};function a4(t,e){let n=0;for(let r=0;r<e;r++)t[r]&&n++;return n}function i4(t,e){return!t||!Array.isArray(t.lanes)?t:{...t,lanes:t.lanes.map((n,r)=>{let s=n.accentPattern;return!s||!s.length||!(e[r]>0)?n:{...n,accents:Vb(n.steps,s,e[r])}})}}function Vb(t,e,n=0){let r=new Array(t.length).fill(0);if(e&&e.length){let s=0;for(let o=0;o<t.length;o++)t[o]&&(r[o]=e[(s+n)%e.length]?1:0,s++)}return r}function l4(){let[t,e]=q(1),n=ve([]),[r,s]=q([]),[o,a]=q(()=>or(5,8)),[i,l]=q(null),[c,u]=q(0),[f,h]=q(!1),[g,v]=q(null),[x,M]=q("E(5,8)"),[m,p]=q(se.get("upi","E(5,8)")),[b,w]=q(""),[k,N]=q(null),[A,T]=q(!1),[z,D]=q(-1),[G,X]=q(se.number("tempo",120)),[ae,Y]=q(4),[he,Q]=q(0),[ce,H]=q(5),[Z,ee]=q(0),[S,j]=q(4),[ne,me]=q("both"),[je,ur]=q(()=>se.flag("polygon")),Ne=je,ft=d=>{ur(d),se.set("polygon",d)},[Ge,mt]=q(()=>se.json("lanePolys",[])),We=(d,y)=>mt(I=>{let L=I.slice();return L[d]=y,se.set("lanePolys",L),L}),[Zt,en]=q(!1),[ht,Xr]=q(et()?"plugin":"webapp"),ye=n4[ht];He(()=>{document.body.classList.toggle("es-dense",ye.dense)},[]);let[St,Qs]=q("E"),[tn,Tl]=q(5),[Fe,Ll]=q(8),[Rn,_l]=q(0),[fa,ma]=q(50),[pr,nn]=q("barlow"),[ha,fr]=q("balanced"),[Xs,mr]=q(50),[Jr,ga]=q(se.number("lsMin",1.5)),[hr,Zr]=q(se.number("lsMax",1.5)),[es,ba]=q(se.number("lsDepth",0)),[E,_]=q(se.number("pdDepth",0)),[P,B]=q(1),[U,te]=q(null),[Ce,it]=q(0);He(()=>{se.set("lsMin",Jr),se.set("lsMax",hr),se.set("lsDepth",es),se.set("pdDepth",E)},[Jr,hr,es,E]);let[gr,qe]=q(112),[va,Np]=q(72),[Mp,Cp]=q(0),[Rl,Pl]=q(38),[Ol,Hb]=q(1),[br,Ap]=q({inputs:[],outputs:[]}),[vr,Gb]=q(()=>se.get("midiIn","")),[ts,Wb]=q(()=>se.get("midiOut","")),[Dl,Ip]=q(""),[ya,qb]=q(1),[ns,Kb]=q(!1),[Tp,rs]=q(0),yr=ve(null),Pn=ve(null),xa=ve(null),[wa,Lp]=q(()=>new Array(8).fill(null)),[$l,_p]=q(-1),[xr,Js]=q(()=>se.json("library",[])),[Rp,Yb]=q(()=>se.json("history",[])),[Pp,Qb]=q(!0),[Op,Xb]=q(.7),[zl,jl]=q(!1),[Jb,Zb]=q(null),Ke=Qr(()=>Hr(o),[o]),rn=Qr(()=>Pu(o,o.length),[o]),ka=Qr(()=>g||Vb(o,i,c),[o,i,c,g]),sn=d=>d.length>64?"b"+d.map(y=>y?1:0).join(""):`${Hr(d).hex}:${d.length}`,[oe,Sa]=q(null),[Ea,ev]=q(()=>se.json("polyUi",{})),[Dp,Fl]=q(()=>se.get("polyLock","cycle")),[tv,nv]=q(()=>se.get("polyView","rows")),[Ul,Zs]=q([]),[wr,$p]=q(null),[Bl,Vl]=q(()=>Array.from({length:6},()=>({}))),[rv,Hl]=q(60),sv=Qr(()=>oe&&(!wr||!Array.isArray(wr.patterns)?oe.lanes.some(d=>d.progressive)?{...oe,lanes:oe.lanes.map(d=>d.progressive?{...d,steps:Vu(d,t),triggerIndex:t}:{...d,triggerIndex:t})}:oe:{...oe,lanes:oe.lanes.map((d,y)=>{let I=wr.patterns[y];if(typeof I!="string"||I.length===0)return d;let L=wr.sceneIndices[y]??0,R=wr.sceneCounts[y]??1,K=Array.from(I,re=>re==="1");return{...d,steps:K,accents:d.accents??[],sceneIndex:L,sceneCount:R,triggerIndex:wr.triggers?.[y]??0,parsedLabel:R>1&&Array.isArray(d.scenes)&&d.scenes[L]?`${d.scenes[L]}  (${L+1}/${R})`:d.parsedLabel}})}),[oe,wr,t]),ov=(d,y,I)=>{if(ye.host&&et()){Vl(L=>{let R=L.slice();return R[y]={...R[y],...I,..."chan"in I&&{channel:I.chan}},R}),"note"in I&&lr(`laneNote${y}`,I.note),"chan"in I&&lr(`laneChannel${y}`,I.chan),"mute"in I&&lr(`laneMute${y}`,I.mute?1:0);return}ev(L=>{let R={...L,[d]:{...L[d],...I}};return se.set("polyUi",R),R})},ss={GM:{kick:36,snare:38,rim:37,clap:39,hat:42,hihat:42,openhat:46,pedal:44,tom:45,tomhi:50,crash:49,ride:51,cow:56,clave:75},"Volca Beats":{kick:36,snare:38,tom:43,tomhi:50,hat:42,hihat:42,openhat:46,clap:39,clave:75,agogo:67,crash:49},"Chromatic C2":null},[kr,av]=q(()=>se.get("drumKit","GM")),Gl=(d,y)=>(ye.host?Bl[y]?.note:void 0)??Ea[d.label]?.note??(ss[kr]?ss[kr][d.label.toLowerCase()]:void 0)??(ss[kr]===null?36+y:60+y*2),Na=(d,y)=>(ye.host?Bl[y]?.channel:void 0)??Ea[d.label]?.chan??(ss[kr]&&ss[kr][d.label.toLowerCase()]!==void 0?10:Ol),iv=(d,y)=>ye.host?!!Bl[y]?.mute:!!Ea[d.label]?.mute,[zp,lv]=q(()=>se.flag("midiAdvance")),[cv,dv]=q(()=>se.flag("midiTaps")),Wl=ve(null),[ql,uv]=q(()=>se.flag("hearOwnPort")),jp=ht==="webapp"&&Ib(vr,ts,br),Ma=ve(null),hn=ve(Rb()),[Ca,pv]=q(()=>xp.includes(se.get("keepReach",""))?se.get("keepReach",""):"since-change"),[fv,Fp]=q(null),[mv,hv]=q(1),[Kl,gv]=q(()=>se.number("midiInChan",1)),bv=ve({}),[vv,Up]=q(!1),Re=ve({}),Bp=j0({steps:o,accents:ka,poly:oe,displayPoly:sv});Re.current={...Bp,accentPattern:i,accText:b,editAccent:f,tempo:G,group:ae,swing:he,waOn:Pp,waVol:Op,midiNote:Rl,accVel:gr,unaccVel:va,accPitch:Mp,midiChan:Ol,midiInId:vr,midiOutId:ts,polyUi:Ea,polyLock:Dp,drumKit:kr,midiAdvance:zp,pdDepth:E,pdSeed:P,pdCycle:Ce,tapFeel:U,ownPort:jp,hearOwnPort:ql,midiInChan:Kl};let Yl=ve([]),Vp=ve(()=>{});Vp.current=d=>{let y=Re.current;if(y.ownPort&&(!y.hearOwnPort||Tb(Yl.current,d,performance.now()))||!Lb(y.midiInChan,d.channel))return;let I=_b(bv.current,d,performance.now());if(I.spread&&Up(!0),!I.hit)return;if(Wl.current){let R=performance.now(),K=d.velocity;Sp(hn.current,{t:R,note:d.note,vel:Number.isFinite(K)?Math.max(1,Math.round(K<=1?K*127:K)):void 0}),Wl.current(R);return}if(Pl(Math.max(0,Math.min(127,d.note))),!y.midiAdvance)return;let L=wa.map((R,K)=>R?K:-1).filter(R=>R>=0);if(L.length){let R=L.indexOf($l);Xp(L[(R+1+L.length)%L.length])}else Qp()};let yv=d=>d.accText.trim()?"":d.accentPattern&&d.accentPattern.length?`{${d.accentPattern.join("")}}`:"",Hp=d=>{let y=Re.current;if(y.editAccent){if(!y.steps[d])return;let L=y.accents.slice();L[d]=L[d]?0:1;let R=[];for(let re=0;re<y.steps.length;re++)y.steps[re]&&R.push(L[re]?1:0);let K=R.some(re=>re)?`{${R.join("")}}`:"";p(K+sn(y.steps)),et()&&a1(d);return}let I=y.steps.slice();I[d]=y.steps[d]?0:1,p(yv(y)+sn(I))};function gn(){Pn.current=null,xa.current=null,yr.current=null,rs(0)}function xv(d,{syncField:y=!0}={}){a(d.steps),l(d.accentPattern),u(0),M(d.label),y&&d.label&&p(d.label),d.longShort&&(ga(d.longShort.min),Zr(d.longShort.max),ba(d.longShort.depth)),d.microtiming&&(_(d.microtiming.depth),B(d.microtiming.seed))}function Gp({upi:d}){let y=m.trim()?Sr():"";gn(),w(""),p(Eb(y,d))}function Sr(d=m,y=b){return!/^\s*\{/.test(d)&&y.trim()?`{${y.trim()}}${d}`:d}let wv=/[|>]|[%+*]\s*-?\d+\s*$/;function Wp(d=m,y=b){if(Gs(d).length>1||d.includes("|")){se.set("upi",d);let Ye=Ws(d,{n:o.length||16});Ye.ok?(e(bt=>oe&&cl(oe)===cl(Ye)?bt+1:1),Sa(Ye),N(null)):N(Ye.error||"unrecognised poly"),ye.host&&et()&&Zo(d);return}let I=Sr(d,y);if(se.set("upi",d),ye.host&&et()){Zo(I),N(null),oe&&Sa(null);return}let L=Tt(I,{n:o.length||16});if(L.ok){yr.current=null,N(null),xv(L,{syncField:!1}),oe&&Sa(null);return}let R=js(I),K=yr.current,be=K&&R&&K.desc.source===R.source?K.index+1:1,gt=R&&Fs(R,be,{parseBase:Ye=>{let bt=Tt(Ye,{n:o.length||16});return bt.ok?{steps:bt.steps}:null}});if(gt&&!gt.error){yr.current={desc:R,index:be},rs(be-1),N(null),a(gt.steps),M(R.source),oe&&Sa(null);return}yr.current=null,N(L.error||"unrecognised")}He(()=>{Wp()},[m,b]),He(()=>{if(k)return;let d=(oe?m:Sr()).trim();d&&Ob(hn.current,{t:performance.now(),upi:d,label:oe?d:x||d,tempo:G,group:ae,swing:he})},[m,b,k,x,oe,t,o,G,ae,he]);let Ql=ve(null);He(()=>{let d=m.trim();if(!(k||!d))return clearTimeout(Ql.current),Ql.current=setTimeout(()=>{Yb(y=>{let I=[d,...y.filter(L=>L!==d)].slice(0,16);return se.set("history",I),I})},700),()=>clearTimeout(Ql.current)},[m,k]);function Er(){return b.trim()?"":i&&i.length?`{${i.join("")}}`:""}function kv(){if(gn(),St==="F"){let y=Au(Fe,{hits:tn,rotation:Rn,funkiness:fa/100});p(Er()+sn(y));return}let d;St==="E"?d=`E(${tn},${Fe}${Rn?","+Rn:""})`:St==="P"?d=`P(${tn},${Rn},${Fe})`:St==="R"?d=`R(${tn},${Fe})`:d=`${St}(${tn},${Fe})`,p(Er()+d)}function On(d){oe||(gn(),p(Er()+sn(d(o.slice()))))}let Aa={rotl:d=>ar(d,-1),rotr:d=>ar(d,1),comp:zs,retro:d=>d.slice().reverse()};function qp(d=Xs/100){if(oe)return;gn();let y=Uu(o.slice(),d,{mutationStyle:ha});p(Er()+sn(y.mutated.map(Number)))}function Sv(d){if(oe)return;let y=Math.max(1,Math.min(128,Math.round(d)));y!==o.length&&(gn(),p(sn(or(Math.max(1,Math.min(y,al(o))),y))))}function Kp(d){let y=o.length,I=al(o),L=Math.max(1,Math.min(y,I+d));if(L===I)return;gn();let R;pr==="barlow"?R=ol(o.slice(),L,!1):pr==="wolrab"?R=ol(o.slice(),L,!0):pr==="euclid"?R=or(L,y):R=zs(or(y-L,y)),p(Er()+sn(R))}let Yp=ve({});Yp.current={rotate:d=>On(y=>ar(y,d)),invert:()=>On(Lu),complement:()=>On(zs),mutate:d=>qp(d),setTempo:X,setSwing:Q,setSteps:Sv,setPattern:d=>On(()=>d)},He(()=>r1({getApi:()=>Yp.current,manifests:[B0]}),[]);function Qp(){if(oe){if(!oe.lanes.some(I=>I.progressive))return;if(ye.host&&et()){Zo(Sr());return}e(I=>I+1);return}if(ye.host&&et()&&wv.test(m)){rs(I=>I+1),Zo(Sr());return}if(yr.current){let I=yr.current,L=I.index+1,R=Fs(I.desc,L,{parseBase:K=>{let re=Tt(K,{n:o.length||16});return re.ok?{steps:re.steps}:null}});if(R&&!R.error){I.index=L,rs(L-1),a(R.steps);return}}Pn.current||(Pn.current={steps:o.slice()});let d=Tp+1;rs(d);let y;ns?(y=(xa.current||Pn.current.steps.slice()).concat(Yo(Math.max(1,Math.abs(ya)))),xa.current=y.slice()):y=ar(Pn.current.steps,ya*d),p(Er()+sn(y))}function Ev(){rs(0),xa.current=null,Pn.current&&p(Er()+sn(Pn.current.steps)),Pn.current=null}function Nv(){if(oe)return m.trim();let d=Sr().trim();return/^(\{[^}]*\})?[EBWD]\(\d+,\d+(,-?\d+)?\)$/i.test(d)||js(d)?d:`${ka.some(Boolean)?`{${(i||[]).join("")}}`:""}${sn(o)}`}function Xp(d){if(wa[d])Ra(wa[d].upi);else{let y=Nv();Lp(I=>I.map((L,R)=>R===d?{upi:y}:L))}_p(d)}function Jp(d){Lp(y=>{let I=y.slice();return I[d]=null,I}),$l===d&&_p(-1)}let bn=ve({timer:0,fired:-1});function Mv(d){clearTimeout(bn.current.timer),bn.current.fired=-1,bn.current.timer=setTimeout(()=>{bn.current.fired=d,Jp(d)},600)}function Xl(){clearTimeout(bn.current.timer)}function Cv(d){if(bn.current.fired===d){bn.current.fired=-1;return}Xp(d)}let tt=ve(null),os=ve(null);function Av(d){let y=Re.current;if(!ye.web||!y.waOn||!tt.current)return;let I=tt.current.currentTime,L=tt.current.createOscillator(),R=tt.current.createGain();L.frequency.value=d?1320:880,R.gain.value=1e-4,L.connect(R),R.connect(tt.current.destination);let K=y.waVol*(d?1:.55);R.gain.setValueAtTime(1e-4,I),R.gain.exponentialRampToValueAtTime(Math.max(2e-4,K),I+.005),R.gain.exponentialRampToValueAtTime(1e-4,I+.09),L.start(I),L.stop(I+.1)}function Iv(d,y){let I=Re.current;if(!I.midiOutId)return;let L=Math.max(0,Math.min(127,I.midiNote+(d?I.accPitch:0)));Zu(L,d?I.accVel:I.unaccVel,I.midiChan),I.ownPort&&Yl.current.push({n:L,c:I.midiChan,t:performance.now()}),setTimeout(()=>ep(L,I.midiChan),Math.max(30,eo(y)*.9))}function Zp(){let d=tt.current;return!Re.current.waOn||!d?0:((d.outputLatency||0)+(d.baseLatency||0))*1e3}function eo(d){let y=Re.current,I=y.group||4,L=60/y.tempo/I,R=y.swing/100*.5,K=Sb(y.tapFeel,y.steps);if(K)return L*1e3*(K[d%K.length]??1);let re=R<=0?L*1e3:L*(d%2===0?1+R:1-R)*1e3;if(y.pdDepth>0&&y.steps&&y.steps.length){let be=Tv(y.steps,y.pdDepth,y.pdSeed,y.pdCycle);re*=be[d%be.length]??1}return re}let Jl=ve({key:null,scales:null});function Tv(d,y,I,L){let R=d.join("")+"|"+y+"|"+I+"|"+L;if(Jl.current.key!==R){let K=Vs(d.map(Boolean),{depth:y,seed:I,pass:L});Jl.current={key:R,scales:Hs(K)}}return Jl.current.scales}let ef=60,tf=[220,880,1760,440,1320,660,2200,330],as=ve([]);function Lv(d,y){let I=Re.current;if(!ye.web||!I.waOn||!tt.current)return;let L=tt.current.currentTime,R=tt.current.createOscillator(),K=tt.current.createGain();R.frequency.value=tf[d%tf.length]*(y?1.5:1),K.gain.value=1e-4,R.connect(K),K.connect(tt.current.destination);let re=I.waVol*(y?1:.55);K.gain.setValueAtTime(1e-4,L),K.gain.exponentialRampToValueAtTime(Math.max(2e-4,re),L+.005),K.gain.exponentialRampToValueAtTime(1e-4,L+.09),R.start(L),R.stop(L+.1)}function nf(d){return U0(d,Re.current.tempo)}function Ia(d){let y=Re.current;return F0({lane:d,refSteps:y.poly?y.poly.lanes[0].steps.length:void 0,polyLock:!y.poly||y.polyLock==="step"?"step":"cycle",tempo:y.tempo,group:y.group})}let Ta=ve([]),Zl=ve([]),La=ve([]);function _v(d,y,I){let L=Ia(d),R=d.microtiming;if(!R||!(R.depth>0)||!d.steps||!d.steps.length)return L;let K=Ta.current[y]||0,re=d.steps.join("")+"|"+R.depth+"|"+R.seed+"|"+K,be=La.current[y];if(!be||be.key!==re){let Ye=Vs(d.steps.map(Boolean),{depth:R.depth,seed:R.seed,pass:K});La.current[y]={key:re,scales:Hs(Ye)}}let gt=La.current[y].scales;return L*(gt[I%gt.length]??1)}function Rv(d,y,I){let L=Re.current,R=L.polyUi[d.label]||{};if(R.mute)return;let K=Math.max(0,ef+nf(d));setTimeout(()=>{if(Lv(y,I),kp(hn.current,{t:performance.now(),lane:y,name:d.label||`Lane ${y+1}`,accent:I,note:Math.max(0,Math.min(127,R.note??Gl(d,y))),ch:R.chan??Na(d,y),vel:I?L.accVel:L.unaccVel,ms:Math.max(30,Ia(d)*.9)}),L.midiOutId){let re=Math.max(0,Math.min(127,R.note??Gl(d,y))),be=R.chan??Na(d,y);Zu(re,I?L.accVel:L.unaccVel,be),L.ownPort&&Yl.current.push({n:re,c:be,t:performance.now()}),setTimeout(()=>ep(re,be),Math.max(30,Ia(d)*.9))}},K)}let ec=ve(()=>{});ec.current=d=>{let y=Re.current;if(!y.poly||!y.poly.lanes[d])return;let I=y.poly.lanes[d],L=I.steps.length||1,R=((Zl.current[d]??-1)+1)%L;if(Zl.current[d]=R,R===0&&d===0&&(Ma.current={start:performance.now()+ef+nf(I)+Zp(),cycleMs:Ia(I)*L,n:L}),R===0){let K=Ta.current[d]||0,re=I.accentPattern;if(K>0&&re&&re.length){let be=I.steps.reduce((Ye,bt)=>Ye+(bt?1:0),0),gt=((n.current[d]||0)+be)%re.length;n.current[d]=gt,s(Ye=>{let bt=Ye.slice();return bt[d]=gt,bt})}Ta.current[d]=(K+1)%1024}if(I.steps[R]){let K=I.accentPattern,re=K&&K.length?!!K[(a4(I.steps,R)+(n.current[d]||0))%K.length]:!!I.accents[R];Rv(I,d,re)}Zs(K=>{let re=K.slice();return re[d]=R,re}),as.current[d]=setTimeout(()=>ec.current(d),_v(I,d,R))};function rf(){n.current=[],s([]),as.current.forEach(clearTimeout),as.current=[],Zs(Re.current.poly.lanes.map(()=>-1)),Ta.current=Re.current.poly.lanes.map(()=>0),Zl.current=Re.current.poly.lanes.map(()=>-1),La.current=[],Re.current.poly.lanes.forEach((d,y)=>{as.current[y]=setTimeout(()=>ec.current(y),0)})}function tc(){as.current.forEach(clearTimeout),as.current=[]}function nc(){D(d=>{let y=Re.current,I=y.steps.length||1,L=(d+1)%I;if(L===0&&(it(R=>(R+1)%1024),Ma.current={start:performance.now()+Zp(),cycleMs:I*(60/y.tempo)/(y.group||4)*1e3,n:I}),L===0&&y.accentPattern&&y.accentPattern.length){let R=y.steps.reduce((K,re)=>K+(re?1:0),0);u(K=>(K+R)%y.accentPattern.length)}if(y.steps[L]){let R=!!y.accents[L];Av(R),Iv(R,L),kp(hn.current,{t:performance.now(),lane:0,name:"Pattern",accent:R,ms:Math.max(30,eo(L)*.9),note:Math.max(0,Math.min(127,y.midiNote+(R?y.accPitch:0))),ch:y.midiChan,vel:R?y.accVel:y.unaccVel})}return os.current=setTimeout(nc,eo(L)),L})}function rc(){if(ye.host){let d=!A;T(d),Qu(d);return}if(A){sf();return}if(!tt.current)try{tt.current=new(window.AudioContext||window.webkitAudioContext)}catch{}tt.current&&tt.current.state==="suspended"&&tt.current.resume(),T(!0),Ep(hn.current,performance.now()),Re.current.poly?rf():os.current=setTimeout(nc,eo(0))}function sf(){T(!1),clearTimeout(os.current),tc(),Ma.current=null;let d=Re.current;d.midiOutId&&(tp(d.midiChan),d.poly&&d.poly.lanes.forEach((y,I)=>tp(Na(y,I))))}function of(d,y){let I=24e4/(Re.current.tempo||120),L=Db(Ca,d,y,I),R=se.number("keepCount",0)+1,re=L&&zb({mem:d,w:L,when:new Date,reach:Ca,count:R,id:()=>crypto.randomUUID?crypto.randomUUID():`serpe-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`,describe:be=>({family:qu(be),...Ku(be)})});return re?(se.set("keepCount",R),re):(mn("Nothing to keep yet: play a little first"),null)}let af=(d,y)=>{let I=d.patternItems.length;return`Kept ${d.take.title}${y}, ${Math.round(d.take.seconds)} s, ${I} pattern${I===1?"":"s"}${d.taps?`, ${d.taps} tap${d.taps===1?"":"s"}`:""}`},is=ve(null);function Pv(){if(ye.host){if(!et()){mn("Keep needs the plugin");return}is.current={at:performance.now()},i1(130);return}let d=of(hn.current,performance.now());if(!d)return;let y=new Blob([$b(d.files)],{type:"application/zip"}),I=document.createElement("a");I.href=URL.createObjectURL(y),I.download=`Serpe ${d.folderName}.zip`,document.body.append(I),I.click(),I.remove(),setTimeout(()=>URL.revokeObjectURL(I.href),6e4),mn(af(d,""))}let _a=ve({});_a.current.hits=d=>{let y=is.current;if(is.current=null,!y?.at)return;let I=Re.current.poly?.lanes||[],L=jb(hn.current,d,performance.now(),K=>K<0?"Pattern":I[K]?.label||`Lane ${K+1}`),R=of(L,y.at);R&&(is.current={k:R},l1(Fb(R.files)))},_a.current.written=d=>{let y=is.current?.k;if(is.current=null,!d.ok){mn(`Couldn't keep the take: ${d.error||"unknown error"}`);return}cp({text:y?af(y," in Music/MTILT/Takes/Serpe"):`Kept ${d.title}`,...d.folder&&{undo:()=>c1(d.folder),undoLabel:"Show"}})},He(()=>{ye.host&&A&&Ep(hn.current,performance.now())},[A]);function lf(){if(ye.host){T(!1),Qu(!1);return}sf(),D(-1),Zs([])}He(()=>()=>{clearTimeout(os.current),tc()},[]),He(()=>{!A||ye.host||(clearTimeout(os.current),tc(),oe?rf():os.current=setTimeout(nc,eo(0)))},[oe]),He(()=>{s1(d=>{if(d.type==="stateSnapshot"){let y=d.snap||{};y.runtime&&Xr(y.runtime),y.bpm!=null&&y.bpm>=20&&X(Math.round(y.bpm)),y.accentVelocity!=null&&qe(Math.round(y.accentVelocity)),y.unaccentedVelocity!=null&&Np(Math.round(y.unaccentedVelocity)),y.accentPitchOffset!=null&&Cp(y.accentPitchOffset),y.midiNote!=null&&Pl(y.midiNote),y.useHostTransport!=null&&jl(!!y.useHostTransport),y.subdivision!=null&&H(y.subdivision),y.patternLengthUnit!=null&&ee(y.patternLengthUnit),y.patternLengthValue!=null&&j(y.patternLengthValue),y.internalPlaying!=null&&T(!!y.internalPlaying),typeof y.upi=="string"&&y.upi&&p(y.upi),y.polyLagMs!=null&&Hl(Math.round(y.polyLagMs)),y.polyLock!=null&&Fl(y.polyLock>.5?"step":"cycle"),Vl(I=>{let L=I.slice();for(let R=0;R<6;R++){let K=y[`laneNote${R}`],re=y[`laneChannel${R}`],be=y[`laneMute${R}`];L[R]={...L[R],...K!=null&&{note:K},...re!=null&&{channel:re},...be!=null&&{mute:!!be}}}return L})}else if(d.type==="engineState")typeof d.pattern=="string"&&d.pattern.length&&a([...d.pattern].map(Number)),typeof d.accents=="string"&&v([...d.accents].map(Number));else if(d.type==="transport")Zb({bpm:d.bpm,playing:d.playing,hostSync:d.hostSync}),typeof d.step=="number"&&D(d.step),typeof d.accentOffset=="number"&&u(d.accentOffset),d.bpm>=20&&X(d.bpm),jl(!!d.hostSync),T(!!d.playing);else if(d.type==="polyState")d.active&&Array.isArray(d.steps)?Zs(d.steps):d.active||Zs([]),d.active&&Array.isArray(d.patterns)?$p({patterns:d.patterns,sceneIndices:d.sceneIndices||[],sceneCounts:d.sceneCounts||[],triggers:d.triggers||[]}):d.active||$p(null);else if(d.type==="keepHits")_a.current.hits?.(d.reply);else if(d.type==="keepWritten")_a.current.written?.(d);else if(d.type==="paramChange"){let y=/^lane(Note|Channel|Mute)(\d)$/.exec(d.id);if(y){let I=+y[2];Vl(L=>{let R=L.slice(),K=y[1]==="Note"?"note":y[1]==="Channel"?"channel":"mute";return R[I]={...R[I],[K]:K==="mute"?d.value>.5:Math.round(d.value)},R})}else d.id==="polyLagMs"?Hl(Math.round(d.value)):d.id==="polyLock"&&Fl(d.value>.5?"step":"cycle")}})},[]),He(()=>{if(ht!=="webapp"||!vl())return;let d=!1;return g1({onDevices:y=>{d||Ap(y)},onNoteIn:y=>Vp.current(y)}).then(y=>{d||(y.ok?(Ap(y.ports),Ip("")):Ip(y.error||"MIDI unavailable"))}),()=>{d=!0}},[ht]),He(()=>{b1(vr)},[vr,br]),He(()=>{v1(ts)},[ts,br]);let sc=Qr(()=>{let d=_u(o.length||1),y=Math.max(...d,1e-9);return d.map(I=>I/y)},[o.length]),Ov=Ke.intervals.join(" "),Dv=[["E(5,8)","cinquillo"],["E(3,8)","tresillo"],["E(7,16)","16-step"],["P(3,0)","triangle"],["0x94","hex"],["[0,3,6,9]:12","array"],["{10010}E(5,8)","accented"]];function $v(d){gn();let y=d.match(/^\{([^}]*)\}(.*)$/);y?(w(y[1]),p(y[2])):(w(""),p(d))}let zv=[["E(3,8)","tresillo"],["E(5,8)","cinquillo"],["E(2,5)","khafif-e-ramal"],["E(4,9)","aksak"],["E(5,12)","venda"],["E(7,12)","west-african"],["E(7,16)","samba-ish"],["E(5,16)","bossa-adjacent"],["E(9,16)","central-african"],["E(4,7)","bulgarian"],["P(3,0)","triangle"],["P(5,0)","pentagon"],["{10010}E(5,8)","accented cinquillo"],["0x94:8","tresillo (hex)"],["[0,3,6,9]:12","even four"],["E(2,3)","duple-against-triple"]],cf=d=>{try{let y=Ws(d,{n:16});return!y.ok||!y.lanes.length?null:y.lanes.slice(0,3).map(L=>{let R=Hr(L.steps);return`${R.k}/${R.n}`}).join(" \xB7 ")+(y.lanes.length>3?` +${y.lanes.length-3}`:"")}catch{return null}},Ra=d=>{gn(),w(""),p(d)};function jv(){let d=(oe?m:Sr()).trim();if(!d||!cf(d)){mn(d?`${d} can't be read yet, so it wasn't saved.`:"Nothing to save yet.");return}mn(`Saved ${d}`),Js(y=>{let I=[{upi:d},...y.filter(L=>L.upi!==d)].slice(0,64);return se.set("library",I),I})}function Fv(d){let{patterns:y,errors:I}=Fu(d);return y.length&&(Js(L=>{let R=L.slice();for(let re of y){let be=re.steps.map(bt=>bt?"1":"0").join(""),gt=R.findIndex(bt=>bt.name===re.name||bt.upi===be),Ye={upi:be,name:re.name};gt>=0?R[gt]=Ye:R.unshift(Ye)}let K=R.slice(0,128);return se.set("library",K),K}),mn(`Imported ${y.length} pattern${y.length===1?"":"s"}`)),I}function Uv(d,y){let I=null;try{I=JSON.parse(y)}catch{}let L=I&&z0(I);if(!L){mn(`${d} isn't a groove from the suite library`);return}Ra(L.upi),Js(K=>{let re=[{upi:L.upi,name:L.title},...K.filter(be=>be.upi!==L.upi)].slice(0,128);return se.set("library",re),re});let R=L.lanes.filter(K=>K.held).map(K=>K.label);mn(`${L.title}: ${L.lanes.length} lane${L.lanes.length===1?"":"s"}${R.length?`, ${R.join(" and ")} held`:""}`)}let Bv=d=>Js(y=>{let I=y.filter(L=>L.upi!==d);return se.set("library",I),I});function Vv(d){let y=xr.findIndex(L=>L.upi===d),I=xr[y]??{upi:d};Bv(d),cp({text:`Removed ${I.name||d}`,undo:()=>Js(L=>{if(L.some(K=>K.upi===d))return L;let R=L.slice();return R.splice(Math.min(y<0?0:y,R.length),0,I),se.set("library",R),R})})}let Hv=Qr(()=>{let d=(y,I,L,R)=>{let K=cf(y),{readings:re,feet:be,layers:gt}=Ku(y),Ye=[L&&L!==y?L:null,K,...re,...be,...gt].filter(Boolean);return{id:I[0]+R,name:L||y,upi:y,source:I,family:qu(y),tags:Ye}};return[...xr.map((y,I)=>d(y.upi,y.name?"Named":"Saved",y.name||null,I)),...zv.map(([y,I],L)=>d(y,"Preset",I,L)),...Rp.map((y,I)=>d(y,"Recent",null,I))]},[xr,Rp]),Dn=ye.host&&zl,df=Qr(()=>ht!=="webapp"?null:Dl?{unavailable:!0}:{inputs:br.inputs,outputs:br.outputs,selectedInId:vr||null,selectedOutId:ts||null,onSelectIn:d=>{Gb(d||""),se.set("midiIn",d||"")},onSelectOut:d=>{Wb(d||""),se.set("midiOut",d||"")},badge:"Standalone"},[ht,Dl,br,vr,ts]),[oc,uf]=q(!1),[pf,ff]=q(!1),mf=ve(null);He(()=>{oc&&mf.current?.scrollIntoView?.({block:"nearest"})},[oc]),He(()=>{Z1({midi:df,library:{count:xr.length,onToggle:()=>uf(d=>!d)}})},[df,xr.length]);let hf=xr.find(d=>d.name&&d.upi===m.trim())?.name||(oe?m.trim():x||Ke.binary),gf=oe?`${oe.lanes.length} lane${oe.lanes.length===1?"":"s"}`:`${Ke.k} onsets in ${Ke.n} steps`;He(()=>{J1({label:hf,detail:gf})},[hf,gf]);let bf=z<0&&!(Ul[0]>=0),vf=()=>{let d=A;lf(),d&&!ye.host&&(ac.current=!0)},ac=ve(!1),ic=ve(rc);ic.current=rc;let yf=ve(vf);yf.current=vf,He(()=>{ac.current&&!A&&(ac.current=!1,ic.current())},[A]),He(()=>Dn?void 0:j1(()=>ic.current(),{onRestart:()=>yf.current()}),[Dn]);let Nr=(d,y)=>I=>{let L=Math.round(I);d(L),et()&&lr(y,L)},$n=d=>y=>d(Math.round(y)),Mr=(d,y)=>I=>{d(I),se.set(y,I)},xf=d=>{let y=Math.round(d);X(y),se.set("tempo",y),et()&&o1(y)},wf=d=>d>=0?`+${Math.round(d)}`:`\u2212${Math.abs(Math.round(d))}`,vn=d=>`${Math.round(d)}%`;return React.createElement("div",{className:"sp-page"},React.createElement("div",{className:"sp-stage"},oc&&React.createElement("section",{className:"es-card sp-drawer","aria-label":"Pattern library",ref:mf},React.createElement("header",null,React.createElement("h2",null,"Patterns"),React.createElement("span",{className:"es-row"},React.createElement("button",{type:"button",className:"es-btn es-small es-primary",onClick:jv},"Save this pattern"),React.createElement("button",{type:"button",className:"es-btn es-small","aria-expanded":pf,onClick:()=>ff(d=>!d)},"Add named patterns"),React.createElement(vb,{onOpen:Uv}),React.createElement("button",{type:"button",className:"es-btn es-small es-quiet",onClick:()=>uf(!1)},"Close"))),pf&&React.createElement(bb,{onImport:Fv,onDone:()=>ff(!1)}),React.createElement(gb,{items:Hv,onOpen:d=>Ra(d.upi),onDelete:d=>Vv(d.upi)})),React.createElement("section",{className:"es-card sp-notation","aria-label":"The rhythm, written"},React.createElement("label",{className:"sp-upi"},React.createElement("span",null,"Rhythm"),React.createElement("input",{className:"es-control es-num",type:"text",spellCheck:!1,autoComplete:"off",value:m,"aria-invalid":!!k,"aria-describedby":"sp-read",onChange:d=>{gn(),p(d.target.value)},onKeyDown:d=>{d.key==="Enter"&&(d.preventDefault(),Wp())}})),React.createElement("p",{id:"sp-read",className:"es-note"},k?React.createElement(React.Fragment,null,React.createElement("span",{className:"sp-error"},"Can't read this yet: ",k,".")," Try E(5,8), 0x94, [0,3,6]:8, P(3,0), or kick=E(4,16) / snare=E(2,4)@+12ms."):oe?React.createElement(React.Fragment,null,oe.lanes.length," lanes, meeting every ",oe.lcm," steps: ",React.createElement("span",{className:"es-num"},oe.lanes.map(d=>d.label).join(" / "))):React.createElement(React.Fragment,null,Ke.k," onsets in ",Ke.n," steps, ",React.createElement("span",{className:"es-num"},Ke.binary),", ",React.createElement("span",{className:"es-num"},Ke.hex),", ",React.createElement("span",{className:"es-num"},"d",Ke.decimal))),React.createElement("div",{className:"es-row sp-chips",role:"group","aria-label":"Examples"},Dv.map(([d,y])=>React.createElement("button",{type:"button",key:d,className:"es-btn es-small",onClick:()=>$v(d)},React.createElement("span",{className:"es-num"},d)," ",y)))),React.createElement("section",{className:"es-card es-row sp-play","aria-label":"Play and keep"},React.createElement(ib,{label:"Play the rhythm",directions:Dn?[]:["forward"],clock:Dn?{source:"host",bpm:Jb?.bpm??G}:null,state:{external:!1,clockRunning:A,userPaused:!Dn&&!A&&!bf,started:0},onToggle:rc}),!Dn&&!A&&!bf&&React.createElement("button",{type:"button",className:"es-btn es-small es-quiet",onClick:lf},"Back to the start"),React.createElement("div",{className:"sp-slider"},React.createElement(Le,{label:"Tempo",value:G,min:40,max:240,step:1,default:120,curve:"int",compact:!0,disabled:Dn,format:d=>`${Math.round(d)} BPM`,parse:d=>{let y=parseFloat(d);return Number.isFinite(y)?y:null},onChange:xf})),ye.host&&React.createElement(pt,{label:"Follow the host",pressed:zl,onChange:d=>{jl(d),et()&&lr("hostTransport",d?1:0)}}),React.createElement("span",{className:"sp-end sp-keep"},React.createElement(qr,{label:"Keep",value:Ca,options:xp.map(d=>[d,wp[d]]),onChange:Mr(pv,"keepReach")}),React.createElement("button",{type:"button",className:"es-btn",id:"serpe-keep",title:`Keep ${wp[Ca]} as a take`,onClick:Pv},"Keep as a take"))),React.createElement(Ab,{loop:fv,loopX:mv,setLoopX:hv,setLoop:Fp,onKeep:Gp,playhead:A?oe?Ul[0]:z:-1}),oe?React.createElement(yb,{poly:i4(Bp.poly,r),lanePh:Ul,lanePolys:Ge,setLanePoly:We,polyLock:Dp,setPolyLock:d=>{Fl(d),se.set("polyLock",d),ye.host&&et()&&lr("polyLock",d==="step"?1:0)},polyView:tv,setPolyView:Mr(nv,"polyView"),drumKit:kr,setDrumKit:Mr(av,"drumKit"),kitNames:Object.keys(ss),laneNote:Gl,laneChan:Na,laneMuted:iv,setLaneUi:ov,isHost:ye.host,polyLagMs:rv,setPolyLagMs:Nr(Hl,"polyLagMs")}):React.createElement("section",{className:"es-card","aria-label":"Pattern"},React.createElement("header",null,React.createElement("h2",null,"Pattern"),React.createElement("p",{className:"es-note"},f?"Press an onset to accent it, or to take its accent away.":"Press a step to add an onset or take it away.")),React.createElement("div",{className:"es-row sp-tools"},React.createElement(Rt,{label:"Show",value:ne,onChange:me,options:[["both","Both"],["circle","Circle"],["step","Steps"]]}),React.createElement(pt,{label:"Edit accents",pressed:f,onChange:h}),React.createElement(pt,{label:"Step numbers",pressed:Zt,onChange:en}),React.createElement(pt,{label:"Polygon",pressed:Ne,onChange:ft,hostProps:{title:"Join the onsets into a figure: a triangle against a square shows why two cycles interlock"}})),ne!=="step"&&React.createElement("div",{className:"sp-rings"},React.createElement(Al,{create:O0,opts:{showCog:!0,onToggle:Hp},data:{steps:o,accents:ka,playhead:z,showLabels:Zt,showPolygon:Ne}})),ne!=="circle"&&React.createElement(Al,{create:D0,opts:{group:ae,onToggle:Hp},data:{steps:o,accents:ka,playhead:z,group:ae}}),React.createElement("p",{className:"sp-muted sp-read"},"Steps between onsets: ",React.createElement("span",{className:"es-num"},Ov||"none")))),React.createElement("div",{className:"sp-settings"},React.createElement(Bt,{title:"Tap it in",open:!0},React.createElement(Cb,{group:ae,tapFeel:U,setTapFeel:te,inPlugin:!ye.web,onUse:({upi:d,bpm:y})=>{Ra(d),y!=null&&!Dn&&xf(y)},onAddLane:Gp,midiTapRef:Wl,midiTaps:cv,setMidiTaps:Mr(dv,"midiTaps"),midiAvailable:ht==="webapp"&&!Dl&&vl(),midiInName:(br.inputs.find(d=>d.id===vr)||{}).name||"",midiBlocked:jp&&!ql,midiInChan:Kl,multiChan:vv,playing:A&&!ye.host,loopClock:Ma,setLoop:Fp,onTap:d=>{let y=performance.now();Sp(hn.current,{t:Number.isFinite(d)&&Math.abs(d-y)<5e3?d:y})}})),React.createElement(Bt,{title:"Make one",open:!0},React.createElement(qr,{label:"With",value:St,onChange:Qs,options:[["E","Euclidean, E(k,n)"],["P","Polygon, P(k,off)"],["R","Random, R(k,n)"],["B","Barlow, B(k,n)"],["W","Wolrab, W(k,n)"],["D","Dilcue, D(k,n)"],["F","Funky Euclidean"]]}),React.createElement(Le,{label:"Onsets",value:tn,min:1,max:16,step:1,default:5,curve:"int",onChange:$n(Tl)}),React.createElement(Le,{label:"Steps",value:Fe,min:2,max:32,step:1,default:8,curve:"int",onChange:$n(Ll)}),St!=="R"&&React.createElement(Le,{label:St==="P"?"Offset":"Rotation",value:Rn,min:0,max:Math.max(1,Fe-1),step:1,default:0,curve:"int",onChange:$n(_l)}),St==="F"&&React.createElement(Le,{label:"Funkiness",value:fa,min:0,max:100,step:1,default:50,ends:["even","far from even"],format:vn,onChange:$n(ma)}),React.createElement("button",{type:"button",className:"es-btn es-primary",onClick:kv},"Generate")),React.createElement(Bt,{title:"Change it",open:!0},oe?React.createElement("p",{className:"es-note"},"These change a pattern of one lane. Change the lanes in the text above."):React.createElement(React.Fragment,null,React.createElement(Rt,{label:"Add or drop onsets by",value:pr,onChange:nn,options:[["barlow","Barlow"],["wolrab","Wolrab"],["euclid","Even"],["dilcue","Uneven"]]}),React.createElement("p",{className:"es-note"},o4[pr]),React.createElement("div",{className:"es-row"},React.createElement("button",{type:"button",className:"es-btn es-small",onClick:()=>Kp(-1)},"One onset fewer"),React.createElement("button",{type:"button",className:"es-btn es-small",onClick:()=>Kp(1)},"One onset more")),React.createElement("div",{className:"es-row"},React.createElement("button",{type:"button",className:"es-btn es-small",onClick:()=>On(Aa.rotl)},"Rotate left"),React.createElement("button",{type:"button",className:"es-btn es-small",onClick:()=>On(Aa.rotr)},"Rotate right"),React.createElement("button",{type:"button",className:"es-btn es-small",title:"The steps in reverse order",onClick:()=>On(Aa.retro)},"Retrograde"),React.createElement("button",{type:"button",className:"es-btn es-small",title:"Onsets become rests, and rests become onsets",onClick:()=>On(Aa.comp)},"Complement")),React.createElement(qr,{label:"Nudge the onsets",value:ha,onChange:fr,options:[["balanced","anywhere"],["groove","toward a groove grid"],["syncopate","toward off-beats"],["straighten","toward strong beats"],["swing","toward swing"],["shuffle","toward a shuffle"]]}),React.createElement(Le,{label:"How much",value:Xs,min:0,max:100,step:1,default:50,format:vn,onChange:$n(mr)}),React.createElement("button",{type:"button",className:"es-btn es-small",title:"The number of onsets stays the same",onClick:()=>qp()},"Mutate"))),React.createElement(Bt,{title:"Change it each time round"},oe?React.createElement("p",{className:"es-note"},"Each lane goes on as its own text says: %2 turns it by two steps, *3 adds three, and >8 moves it toward 8 onsets."):React.createElement(React.Fragment,null,React.createElement(Rt,{label:"Each time",value:ns?"longer":"turn",onChange:d=>Kb(d==="longer"),options:[["turn","Rotate"],["longer","Lengthen"]]}),React.createElement(Le,{label:"By how many steps",value:ns?Math.max(1,Math.abs(ya)):ya,min:ns?1:-4,max:4,step:1,default:1,curve:"int",bipolar:!ns,format:wf,onChange:$n(qb)})),React.createElement("div",{className:"es-row"},React.createElement("button",{type:"button",className:"es-btn es-small",onClick:Qp},"Next time round"),!oe&&React.createElement("button",{type:"button",className:"es-btn es-small es-quiet",onClick:Ev},"Back to the first")),!oe&&React.createElement("p",{className:"es-note"},"Time ",Tp+1,". ",ns?"Each time adds random steps at the end, and keeps what came before.":"Each time turns the first pattern a little further.")),React.createElement(Bt,{title:"Accents"},React.createElement("label",{className:"es-field"},"Pattern of accents",React.createElement("input",{className:"es-control es-num",type:"text",spellCheck:!1,placeholder:"10010",value:b,onChange:d=>w(d.target.value)})),React.createElement("p",{className:"es-note"},"One digit for each onset, over and over: 1 is accented, 0 isn't."),React.createElement(Le,{label:"Accented velocity",value:gr,min:1,max:127,step:1,default:112,curve:"int",onChange:Nr(qe,"accentVel")}),React.createElement(Le,{label:"Other velocity",value:va,min:1,max:127,step:1,default:72,curve:"int",onChange:Nr(Np,"unaccentVel")}),React.createElement(Le,{label:"Accented pitch",value:Mp,min:-12,max:12,step:1,default:0,curve:"int",bipolar:!0,format:d=>`${wf(d)} st`,onChange:Nr(Cp,"accentPitch")})),!oe&&React.createElement(Bt,{title:"Analysis",open:!0},React.createElement("p",null,Ke.k<2?"Balance needs at least two onsets.":Ke.balanced?"Perfectly balanced.":"Not balanced."),React.createElement(da,{label:"Evenness",frac:Ke.evenness,text:vn(Ke.evenness*100)}),React.createElement(da,{label:"Density",frac:Ke.density,text:vn(Ke.density*100)}),React.createElement(da,{label:"Off centre",frac:Ke.cog.magnitude,text:Ke.cog.magnitude.toFixed(2)}),React.createElement(da,{label:"Syncopation",frac:rn.overallSyncopation,text:vn(rn.overallSyncopation*100)}),React.createElement("p",{className:"es-note",title:`Note to beat ${Math.round(rn.weightedNoteToBeats*100)}%, off the beat ${Math.round(rn.offBeatRatio*100)}%, against expectation ${Math.round(rn.expectancyViolation*100)}%, displacement ${Math.round(rn.rhythmicDisplacement*100)}%, cross-rhythm ${Math.round(rn.crossRhythmic*100)}%, Barlow ${Math.round(rn.barlowIndispensability*100)}%`},"Syncopation is ",rn.level,". ",rn.description),React.createElement("h3",null,"How much each step matters (Barlow)"),React.createElement("div",{className:"indisp",role:"img","aria-label":`From step 0: ${sc.map(d=>vn(d*100)).join(", ")}`},o.map((d,y)=>React.createElement("div",{key:y,className:`b${d?" on":""}`,style:{height:`${10+sc[y]*46}px`},title:`Step ${y}, ${vn(sc[y]*100)}`}))),o.length<=16&&React.createElement("div",{className:"indisp-x","aria-hidden":"true"},o.map((d,y)=>React.createElement("span",{key:y},y)))),!oe&&React.createElement(Bt,{title:"Feel"},React.createElement(xb,{steps:o,pdDepth:E,setPdDepth:_,pdSeed:P,tempo:G,group:ae}),React.createElement(wb,{steps:o,lsMin:Jr,setLsMin:ga,lsMax:hr,setLsMax:Zr,lsDepth:es,setLsDepth:ba,lsPass:A?z:0})),React.createElement(Bt,{title:"Scenes"},React.createElement("div",{className:"sp-scenes",role:"group","aria-label":"Scenes"},wa.map((d,y)=>React.createElement("button",{type:"button",key:y,className:`es-btn es-num sp-scene${d?" filled":""}`,"aria-label":`Scene ${y+1}, ${d?"saved":"empty"}`,"aria-pressed":y===$l,onPointerDown:()=>Mv(y),onPointerUp:Xl,onPointerLeave:()=>{Xl(),bn.current.fired=-1},onPointerCancel:()=>{Xl(),bn.current.fired=-1},onKeyDown:I=>{(I.key==="Delete"||I.key==="Backspace")&&d&&(I.preventDefault(),Jp(y))},onClick:()=>Cv(y)},y+1))),React.createElement("p",{className:"es-note"},"An empty one keeps the pattern on stage. A saved one brings its pattern back. Hold it, or press Delete on it, to empty it.")),React.createElement(Bt,{title:"Timing and output"},React.createElement(Rt,{label:"Pattern length in",value:Z,onChange:d=>{ee(d),et()&&lr("patternLengthUnit",d)},options:Bb.map((d,y)=>[y,d])}),Z===0&&React.createElement(qr,{label:"Each step is",value:ce,onChange:d=>Nr(H,"subdivision")(+d),options:Ub.map((d,y)=>[y,d.toLowerCase()])}),(Z===1||Z===2)&&React.createElement(qr,{label:"The pattern lasts",value:S,onChange:d=>Nr(j,"patternLengthValue")(+d),options:r4.map((d,y)=>[y,`${d} ${Z===2?"bar":"beat"}${d==="1"?"":"s"}`])}),React.createElement("p",{className:"es-note"},s4[Z]),React.createElement(Rt,{label:"Steps in a beat",value:ae,onChange:Y,options:[[2,"2"],[3,"3"],[4,"4"],[0,"No beats"]]}),React.createElement(Le,{label:"Swing",value:he,min:0,max:60,step:1,default:0,format:vn,onChange:$n(Q)}),React.createElement(Le,{label:"MIDI note",value:Rl,min:0,max:127,step:1,default:38,curve:"int",format:pa,parse:Cl,onChange:Nr(Pl,"midiNote")}),React.createElement(Le,{label:"MIDI channel",value:Ol,min:1,max:16,step:1,default:1,curve:"int",onChange:$n(Hb)}),ht==="webapp"&&React.createElement(qr,{label:"Listen on channel",value:Kl,about:"A note that arrives on several channels at once counts once either way.",options:[...Array.from({length:16},(d,y)=>[y+1,String(y+1)]),[0,"all"]],onChange:d=>{Mr(gv,"midiInChan")(+d),Up(!1)}}),React.createElement(pt,{label:"A note in moves the pattern on",pressed:zp,onChange:Mr(lv,"midiAdvance")}),React.createElement("p",{className:"es-note"},"To the next scene, or the next time round. Off, so that Serpe's own notes coming back can't move it."),ht==="webapp"&&React.createElement(React.Fragment,null,React.createElement(pt,{label:"Hear the port Serpe plays to",pressed:ql,onChange:Mr(uv,"hearOwnPort")}),React.createElement("p",{className:"es-note"},"Off, notes from that port are ignored, so a virtual port routed back can't loop. On, they count, except the echo of what Serpe just played."))),ye.web&&React.createElement(Bt,{title:"Click"},React.createElement(pt,{label:"Click",pressed:Pp,onChange:Qb}),React.createElement(Le,{label:"Volume",value:Math.round(Op*100),min:0,max:100,step:1,default:70,format:vn,onChange:d=>Xb(d/100)})),ye.host&&React.createElement(Bt,{title:"What the host can automate"},React.createElement("dl",{className:"sp-list"},[["Pattern length",Bb[Z]],["Subdivision",Ub[ce]],["Accented velocity",gr],["MIDI note",pa(Rl)],["Tempo",`${G} BPM`],["Follow the host",zl?"on":"off"]].map(([d,y])=>React.createElement("div",{key:d},React.createElement("dt",null,d),React.createElement("dd",{className:"es-num"},String(y))))))))}ReactDOM.createRoot(document.getElementById("root")).render(t4(l4));})();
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
