(()=>{var Gf=Object.create;var Cl=Object.defineProperty;var Kf=Object.getOwnPropertyDescriptor;var Yf=Object.getOwnPropertyNames;var Xf=Object.getPrototypeOf,Jf=Object.prototype.hasOwnProperty;var Zf=(e,t)=>()=>(e&&(t=e(e=0)),t);var Xt=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);var em=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Yf(t))!Jf.call(e,s)&&s!==n&&Cl(e,s,{get:()=>t[s],enumerable:!(r=Kf(t,s))||r.enumerable});return e};var El=(e,t,n)=>(n=e!=null?Gf(Xf(e)):{},em(t||!e||!e.__esModule?Cl(n,"default",{value:e,enumerable:!0}):n,e));var Fl=Xt(K=>{"use strict";E();var Jn=Symbol.for("react.element"),tm=Symbol.for("react.portal"),nm=Symbol.for("react.fragment"),rm=Symbol.for("react.strict_mode"),sm=Symbol.for("react.profiler"),am=Symbol.for("react.provider"),om=Symbol.for("react.context"),im=Symbol.for("react.forward_ref"),lm=Symbol.for("react.suspense"),dm=Symbol.for("react.memo"),cm=Symbol.for("react.lazy"),Ml=Symbol.iterator;function um(e){return e===null||typeof e!="object"?null:(e=Ml&&e[Ml]||e["@@iterator"],typeof e=="function"?e:null)}var zl={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Al=Object.assign,Tl={};function gn(e,t,n){this.props=e,this.context=t,this.refs=Tl,this.updater=n||zl}gn.prototype.isReactComponent={};gn.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};gn.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Pl(){}Pl.prototype=gn.prototype;function Va(e,t,n){this.props=e,this.context=t,this.refs=Tl,this.updater=n||zl}var Ha=Va.prototype=new Pl;Ha.constructor=Va;Al(Ha,gn.prototype);Ha.isPureReactComponent=!0;var Ll=Array.isArray,Dl=Object.prototype.hasOwnProperty,Wa={current:null},Il={key:!0,ref:!0,__self:!0,__source:!0};function jl(e,t,n){var r,s={},a=null,o=null;if(t!=null)for(r in t.ref!==void 0&&(o=t.ref),t.key!==void 0&&(a=""+t.key),t)Dl.call(t,r)&&!Il.hasOwnProperty(r)&&(s[r]=t[r]);var i=arguments.length-2;if(i===1)s.children=n;else if(1<i){for(var l=Array(i),d=0;d<i;d++)l[d]=arguments[d+2];s.children=l}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)s[r]===void 0&&(s[r]=i[r]);return{$$typeof:Jn,type:e,key:a,ref:o,props:s,_owner:Wa.current}}function pm(e,t){return{$$typeof:Jn,type:e.type,key:t,ref:e.ref,props:e.props,_owner:e._owner}}function Qa(e){return typeof e=="object"&&e!==null&&e.$$typeof===Jn}function fm(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}var Rl=/\/+/g;function qa(e,t){return typeof e=="object"&&e!==null&&e.key!=null?fm(""+e.key):t.toString(36)}function ss(e,t,n,r,s){var a=typeof e;(a==="undefined"||a==="boolean")&&(e=null);var o=!1;if(e===null)o=!0;else switch(a){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Jn:case tm:o=!0}}if(o)return o=e,s=s(o),e=r===""?"."+qa(o,0):r,Ll(s)?(n="",e!=null&&(n=e.replace(Rl,"$&/")+"/"),ss(s,t,n,"",function(d){return d})):s!=null&&(Qa(s)&&(s=pm(s,n+(!s.key||o&&o.key===s.key?"":(""+s.key).replace(Rl,"$&/")+"/")+e)),t.push(s)),1;if(o=0,r=r===""?".":r+":",Ll(e))for(var i=0;i<e.length;i++){a=e[i];var l=r+qa(a,i);o+=ss(a,t,n,l,s)}else if(l=um(e),typeof l=="function")for(e=l.call(e),i=0;!(a=e.next()).done;)a=a.value,l=r+qa(a,i++),o+=ss(a,t,n,l,s);else if(a==="object")throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.");return o}function rs(e,t,n){if(e==null)return e;var r=[],s=0;return ss(e,r,"","",function(a){return t.call(n,a,s++)}),r}function mm(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n)},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var Te={current:null},as={transition:null},hm={ReactCurrentDispatcher:Te,ReactCurrentBatchConfig:as,ReactCurrentOwner:Wa};function _l(){throw Error("act(...) is not supported in production builds of React.")}K.Children={map:rs,forEach:function(e,t,n){rs(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return rs(e,function(){t++}),t},toArray:function(e){return rs(e,function(t){return t})||[]},only:function(e){if(!Qa(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};K.Component=gn;K.Fragment=nm;K.Profiler=sm;K.PureComponent=Va;K.StrictMode=rm;K.Suspense=lm;K.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=hm;K.act=_l;K.cloneElement=function(e,t,n){if(e==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Al({},e.props),s=e.key,a=e.ref,o=e._owner;if(t!=null){if(t.ref!==void 0&&(a=t.ref,o=Wa.current),t.key!==void 0&&(s=""+t.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(l in t)Dl.call(t,l)&&!Il.hasOwnProperty(l)&&(r[l]=t[l]===void 0&&i!==void 0?i[l]:t[l])}var l=arguments.length-2;if(l===1)r.children=n;else if(1<l){i=Array(l);for(var d=0;d<l;d++)i[d]=arguments[d+2];r.children=i}return{$$typeof:Jn,type:e.type,key:s,ref:a,props:r,_owner:o}};K.createContext=function(e){return e={$$typeof:om,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:am,_context:e},e.Consumer=e};K.createElement=jl;K.createFactory=function(e){var t=jl.bind(null,e);return t.type=e,t};K.createRef=function(){return{current:null}};K.forwardRef=function(e){return{$$typeof:im,render:e}};K.isValidElement=Qa;K.lazy=function(e){return{$$typeof:cm,_payload:{_status:-1,_result:e},_init:mm}};K.memo=function(e,t){return{$$typeof:dm,type:e,compare:t===void 0?null:t}};K.startTransition=function(e){var t=as.transition;as.transition={};try{e()}finally{as.transition=t}};K.unstable_act=_l;K.useCallback=function(e,t){return Te.current.useCallback(e,t)};K.useContext=function(e){return Te.current.useContext(e)};K.useDebugValue=function(){};K.useDeferredValue=function(e){return Te.current.useDeferredValue(e)};K.useEffect=function(e,t){return Te.current.useEffect(e,t)};K.useId=function(){return Te.current.useId()};K.useImperativeHandle=function(e,t,n){return Te.current.useImperativeHandle(e,t,n)};K.useInsertionEffect=function(e,t){return Te.current.useInsertionEffect(e,t)};K.useLayoutEffect=function(e,t){return Te.current.useLayoutEffect(e,t)};K.useMemo=function(e,t){return Te.current.useMemo(e,t)};K.useReducer=function(e,t,n){return Te.current.useReducer(e,t,n)};K.useRef=function(e){return Te.current.useRef(e)};K.useState=function(e){return Te.current.useState(e)};K.useSyncExternalStore=function(e,t,n){return Te.current.useSyncExternalStore(e,t,n)};K.useTransition=function(){return Te.current.useTransition()};K.version="18.3.1"});var Ga=Xt((n1,Ol)=>{"use strict";E();Ol.exports=Fl()});var Kl=Xt(re=>{"use strict";E();function Ja(e,t){var n=e.length;e.push(t);e:for(;0<n;){var r=n-1>>>1,s=e[r];if(0<os(s,t))e[r]=t,e[n]=s,n=r;else break e}}function tt(e){return e.length===0?null:e[0]}function ls(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;e:for(var r=0,s=e.length,a=s>>>1;r<a;){var o=2*(r+1)-1,i=e[o],l=o+1,d=e[l];if(0>os(i,n))l<s&&0>os(d,i)?(e[r]=d,e[l]=n,r=l):(e[r]=i,e[o]=n,r=o);else if(l<s&&0>os(d,n))e[r]=d,e[l]=n,r=l;else break e}}return t}function os(e,t){var n=e.sortIndex-t.sortIndex;return n!==0?n:e.id-t.id}typeof performance=="object"&&typeof performance.now=="function"?(Ul=performance,re.unstable_now=function(){return Ul.now()}):(Ka=Date,Bl=Ka.now(),re.unstable_now=function(){return Ka.now()-Bl});var Ul,Ka,Bl,dt=[],zt=[],gm=1,Ge=null,Me=3,ds=!1,Jt=!1,er=!1,Vl=typeof setTimeout=="function"?setTimeout:null,Hl=typeof clearTimeout=="function"?clearTimeout:null,$l=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function Za(e){for(var t=tt(zt);t!==null;){if(t.callback===null)ls(zt);else if(t.startTime<=e)ls(zt),t.sortIndex=t.expirationTime,Ja(dt,t);else break;t=tt(zt)}}function eo(e){if(er=!1,Za(e),!Jt)if(tt(dt)!==null)Jt=!0,no(to);else{var t=tt(zt);t!==null&&ro(eo,t.startTime-e)}}function to(e,t){Jt=!1,er&&(er=!1,Hl(tr),tr=-1),ds=!0;var n=Me;try{for(Za(t),Ge=tt(dt);Ge!==null&&(!(Ge.expirationTime>t)||e&&!Gl());){var r=Ge.callback;if(typeof r=="function"){Ge.callback=null,Me=Ge.priorityLevel;var s=r(Ge.expirationTime<=t);t=re.unstable_now(),typeof s=="function"?Ge.callback=s:Ge===tt(dt)&&ls(dt),Za(t)}else ls(dt);Ge=tt(dt)}if(Ge!==null)var a=!0;else{var o=tt(zt);o!==null&&ro(eo,o.startTime-t),a=!1}return a}finally{Ge=null,Me=n,ds=!1}}var cs=!1,is=null,tr=-1,Wl=5,Ql=-1;function Gl(){return!(re.unstable_now()-Ql<Wl)}function Ya(){if(is!==null){var e=re.unstable_now();Ql=e;var t=!0;try{t=is(!0,e)}finally{t?Zn():(cs=!1,is=null)}}else cs=!1}var Zn;typeof $l=="function"?Zn=function(){$l(Ya)}:typeof MessageChannel<"u"?(Xa=new MessageChannel,ql=Xa.port2,Xa.port1.onmessage=Ya,Zn=function(){ql.postMessage(null)}):Zn=function(){Vl(Ya,0)};var Xa,ql;function no(e){is=e,cs||(cs=!0,Zn())}function ro(e,t){tr=Vl(function(){e(re.unstable_now())},t)}re.unstable_IdlePriority=5;re.unstable_ImmediatePriority=1;re.unstable_LowPriority=4;re.unstable_NormalPriority=3;re.unstable_Profiling=null;re.unstable_UserBlockingPriority=2;re.unstable_cancelCallback=function(e){e.callback=null};re.unstable_continueExecution=function(){Jt||ds||(Jt=!0,no(to))};re.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Wl=0<e?Math.floor(1e3/e):5};re.unstable_getCurrentPriorityLevel=function(){return Me};re.unstable_getFirstCallbackNode=function(){return tt(dt)};re.unstable_next=function(e){switch(Me){case 1:case 2:case 3:var t=3;break;default:t=Me}var n=Me;Me=t;try{return e()}finally{Me=n}};re.unstable_pauseExecution=function(){};re.unstable_requestPaint=function(){};re.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=Me;Me=e;try{return t()}finally{Me=n}};re.unstable_scheduleCallback=function(e,t,n){var r=re.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?r+n:r):n=r,e){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=n+s,e={id:gm++,callback:t,priorityLevel:e,startTime:n,expirationTime:s,sortIndex:-1},n>r?(e.sortIndex=n,Ja(zt,e),tt(dt)===null&&e===tt(zt)&&(er?(Hl(tr),tr=-1):er=!0,ro(eo,n-r))):(e.sortIndex=s,Ja(dt,e),Jt||ds||(Jt=!0,no(to))),e};re.unstable_shouldYield=Gl;re.unstable_wrapCallback=function(e){var t=Me;return function(){var n=Me;Me=t;try{return e.apply(this,arguments)}finally{Me=n}}}});var Xl=Xt((o1,Yl)=>{"use strict";E();Yl.exports=Kl()});var tp=Xt(We=>{"use strict";E();var bm=Ga(),Ve=Xl();function P(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var sc=new Set,Sr={};function pn(e,t){_n(e,t),_n(e+"Capture",t)}function _n(e,t){for(Sr[e]=t,e=0;e<t.length;e++)sc.add(t[e])}var kt=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Mo=Object.prototype.hasOwnProperty,vm=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Jl={},Zl={};function xm(e){return Mo.call(Zl,e)?!0:Mo.call(Jl,e)?!1:vm.test(e)?Zl[e]=!0:(Jl[e]=!0,!1)}function ym(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function wm(e,t,n,r){if(t===null||typeof t>"u"||ym(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function Ie(e,t,n,r,s,a,o){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=s,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=a,this.removeEmptyString=o}var Ee={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){Ee[e]=new Ie(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];Ee[t]=new Ie(t,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){Ee[e]=new Ie(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){Ee[e]=new Ie(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){Ee[e]=new Ie(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){Ee[e]=new Ie(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){Ee[e]=new Ie(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){Ee[e]=new Ie(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){Ee[e]=new Ie(e,5,!1,e.toLowerCase(),null,!1,!1)});var xi=/[\-:]([a-z])/g;function yi(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(xi,yi);Ee[t]=new Ie(t,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(xi,yi);Ee[t]=new Ie(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(xi,yi);Ee[t]=new Ie(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){Ee[e]=new Ie(e,1,!1,e.toLowerCase(),null,!1,!1)});Ee.xlinkHref=new Ie("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){Ee[e]=new Ie(e,1,!1,e.toLowerCase(),null,!0,!0)});function wi(e,t,n,r){var s=Ee.hasOwnProperty(t)?Ee[t]:null;(s!==null?s.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(wm(t,n,s,r)&&(n=null),r||s===null?xm(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):s.mustUseProperty?e[s.propertyName]=n===null?s.type===3?!1:"":n:(t=s.attributeName,r=s.attributeNamespace,n===null?e.removeAttribute(t):(s=s.type,n=s===3||s===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var Et=bm.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,us=Symbol.for("react.element"),xn=Symbol.for("react.portal"),yn=Symbol.for("react.fragment"),ki=Symbol.for("react.strict_mode"),Lo=Symbol.for("react.profiler"),ac=Symbol.for("react.provider"),oc=Symbol.for("react.context"),Si=Symbol.for("react.forward_ref"),Ro=Symbol.for("react.suspense"),zo=Symbol.for("react.suspense_list"),Ni=Symbol.for("react.memo"),Tt=Symbol.for("react.lazy");Symbol.for("react.scope");Symbol.for("react.debug_trace_mode");var ic=Symbol.for("react.offscreen");Symbol.for("react.legacy_hidden");Symbol.for("react.cache");Symbol.for("react.tracing_marker");var ed=Symbol.iterator;function nr(e){return e===null||typeof e!="object"?null:(e=ed&&e[ed]||e["@@iterator"],typeof e=="function"?e:null)}var me=Object.assign,so;function cr(e){if(so===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);so=t&&t[1]||""}return`
`+so+e}var ao=!1;function oo(e,t){if(!e||ao)return"";ao=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(d){var r=d}Reflect.construct(e,[],t)}else{try{t.call()}catch(d){r=d}e.call(t.prototype)}else{try{throw Error()}catch(d){r=d}e()}}catch(d){if(d&&r&&typeof d.stack=="string"){for(var s=d.stack.split(`
`),a=r.stack.split(`
`),o=s.length-1,i=a.length-1;1<=o&&0<=i&&s[o]!==a[i];)i--;for(;1<=o&&0<=i;o--,i--)if(s[o]!==a[i]){if(o!==1||i!==1)do if(o--,i--,0>i||s[o]!==a[i]){var l=`
`+s[o].replace(" at new "," at ");return e.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",e.displayName)),l}while(1<=o&&0<=i);break}}}finally{ao=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?cr(e):""}function km(e){switch(e.tag){case 5:return cr(e.type);case 16:return cr("Lazy");case 13:return cr("Suspense");case 19:return cr("SuspenseList");case 0:case 2:case 15:return e=oo(e.type,!1),e;case 11:return e=oo(e.type.render,!1),e;case 1:return e=oo(e.type,!0),e;default:return""}}function Ao(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case yn:return"Fragment";case xn:return"Portal";case Lo:return"Profiler";case ki:return"StrictMode";case Ro:return"Suspense";case zo:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case oc:return(e.displayName||"Context")+".Consumer";case ac:return(e._context.displayName||"Context")+".Provider";case Si:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Ni:return t=e.displayName||null,t!==null?t:Ao(e.type)||"Memo";case Tt:t=e._payload,e=e._init;try{return Ao(e(t))}catch{}}return null}function Sm(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Ao(t);case 8:return t===ki?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function Wt(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function lc(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function Nm(e){var t=lc(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var s=n.get,a=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return s.call(this)},set:function(o){r=""+o,a.call(this,o)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ps(e){e._valueTracker||(e._valueTracker=Nm(e))}function dc(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=lc(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function Us(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function To(e,t){var n=t.checked;return me({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function td(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=Wt(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function cc(e,t){t=t.checked,t!=null&&wi(e,"checked",t,!1)}function Po(e,t){cc(e,t);var n=Wt(t.value),r=t.type;if(n!=null)r==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+n):e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?Do(e,t.type,n):t.hasOwnProperty("defaultValue")&&Do(e,t.type,Wt(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function nd(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function Do(e,t,n){(t!=="number"||Us(e.ownerDocument)!==e)&&(n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n))}var ur=Array.isArray;function An(e,t,n,r){if(e=e.options,t){t={};for(var s=0;s<n.length;s++)t["$"+n[s]]=!0;for(n=0;n<e.length;n++)s=t.hasOwnProperty("$"+e[n].value),e[n].selected!==s&&(e[n].selected=s),s&&r&&(e[n].defaultSelected=!0)}else{for(n=""+Wt(n),t=null,s=0;s<e.length;s++){if(e[s].value===n){e[s].selected=!0,r&&(e[s].defaultSelected=!0);return}t!==null||e[s].disabled||(t=e[s])}t!==null&&(t.selected=!0)}}function Io(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(P(91));return me({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function rd(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(P(92));if(ur(n)){if(1<n.length)throw Error(P(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:Wt(n)}}function uc(e,t){var n=Wt(t.value),r=Wt(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function sd(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function pc(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function jo(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?pc(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var fs,fc=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,s){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,s)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(fs=fs||document.createElement("div"),fs.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=fs.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Nr(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var mr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Cm=["Webkit","ms","Moz","O"];Object.keys(mr).forEach(function(e){Cm.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),mr[t]=mr[e]})});function mc(e,t,n){return t==null||typeof t=="boolean"||t===""?"":n||typeof t!="number"||t===0||mr.hasOwnProperty(e)&&mr[e]?(""+t).trim():t+"px"}function hc(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,s=mc(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,s):e[n]=s}}var Em=me({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function _o(e,t){if(t){if(Em[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(P(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(P(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(P(61))}if(t.style!=null&&typeof t.style!="object")throw Error(P(62))}}function Fo(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Oo=null;function Ci(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Uo=null,Tn=null,Pn=null;function ad(e){if(e=$r(e)){if(typeof Uo!="function")throw Error(P(280));var t=e.stateNode;t&&(t=ma(t),Uo(e.stateNode,e.type,t))}}function gc(e){Tn?Pn?Pn.push(e):Pn=[e]:Tn=e}function bc(){if(Tn){var e=Tn,t=Pn;if(Pn=Tn=null,ad(e),t)for(e=0;e<t.length;e++)ad(t[e])}}function vc(e,t){return e(t)}function xc(){}var io=!1;function yc(e,t,n){if(io)return e(t,n);io=!0;try{return vc(e,t,n)}finally{io=!1,(Tn!==null||Pn!==null)&&(xc(),bc())}}function Cr(e,t){var n=e.stateNode;if(n===null)return null;var r=ma(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(P(231,t,typeof n));return n}var Bo=!1;if(kt)try{bn={},Object.defineProperty(bn,"passive",{get:function(){Bo=!0}}),window.addEventListener("test",bn,bn),window.removeEventListener("test",bn,bn)}catch{Bo=!1}var bn;function Mm(e,t,n,r,s,a,o,i,l){var d=Array.prototype.slice.call(arguments,3);try{t.apply(n,d)}catch(p){this.onError(p)}}var hr=!1,Bs=null,$s=!1,$o=null,Lm={onError:function(e){hr=!0,Bs=e}};function Rm(e,t,n,r,s,a,o,i,l){hr=!1,Bs=null,Mm.apply(Lm,arguments)}function zm(e,t,n,r,s,a,o,i,l){if(Rm.apply(this,arguments),hr){if(hr){var d=Bs;hr=!1,Bs=null}else throw Error(P(198));$s||($s=!0,$o=d)}}function fn(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function wc(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function od(e){if(fn(e)!==e)throw Error(P(188))}function Am(e){var t=e.alternate;if(!t){if(t=fn(e),t===null)throw Error(P(188));return t!==e?null:e}for(var n=e,r=t;;){var s=n.return;if(s===null)break;var a=s.alternate;if(a===null){if(r=s.return,r!==null){n=r;continue}break}if(s.child===a.child){for(a=s.child;a;){if(a===n)return od(s),e;if(a===r)return od(s),t;a=a.sibling}throw Error(P(188))}if(n.return!==r.return)n=s,r=a;else{for(var o=!1,i=s.child;i;){if(i===n){o=!0,n=s,r=a;break}if(i===r){o=!0,r=s,n=a;break}i=i.sibling}if(!o){for(i=a.child;i;){if(i===n){o=!0,n=a,r=s;break}if(i===r){o=!0,r=a,n=s;break}i=i.sibling}if(!o)throw Error(P(189))}}if(n.alternate!==r)throw Error(P(190))}if(n.tag!==3)throw Error(P(188));return n.stateNode.current===n?e:t}function kc(e){return e=Am(e),e!==null?Sc(e):null}function Sc(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=Sc(e);if(t!==null)return t;e=e.sibling}return null}var Nc=Ve.unstable_scheduleCallback,id=Ve.unstable_cancelCallback,Tm=Ve.unstable_shouldYield,Pm=Ve.unstable_requestPaint,be=Ve.unstable_now,Dm=Ve.unstable_getCurrentPriorityLevel,Ei=Ve.unstable_ImmediatePriority,Cc=Ve.unstable_UserBlockingPriority,qs=Ve.unstable_NormalPriority,Im=Ve.unstable_LowPriority,Ec=Ve.unstable_IdlePriority,ca=null,ft=null;function jm(e){if(ft&&typeof ft.onCommitFiberRoot=="function")try{ft.onCommitFiberRoot(ca,e,void 0,(e.current.flags&128)===128)}catch{}}var ot=Math.clz32?Math.clz32:Om,_m=Math.log,Fm=Math.LN2;function Om(e){return e>>>=0,e===0?32:31-(_m(e)/Fm|0)|0}var ms=64,hs=4194304;function pr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Vs(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,s=e.suspendedLanes,a=e.pingedLanes,o=n&268435455;if(o!==0){var i=o&~s;i!==0?r=pr(i):(a&=o,a!==0&&(r=pr(a)))}else o=n&~s,o!==0?r=pr(o):a!==0&&(r=pr(a));if(r===0)return 0;if(t!==0&&t!==r&&(t&s)===0&&(s=r&-r,a=t&-t,s>=a||s===16&&(a&4194240)!==0))return t;if((r&4)!==0&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-ot(t),s=1<<n,r|=e[n],t&=~s;return r}function Um(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Bm(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,s=e.expirationTimes,a=e.pendingLanes;0<a;){var o=31-ot(a),i=1<<o,l=s[o];l===-1?((i&n)===0||(i&r)!==0)&&(s[o]=Um(i,t)):l<=t&&(e.expiredLanes|=i),a&=~i}}function qo(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Mc(){var e=ms;return ms<<=1,(ms&4194240)===0&&(ms=64),e}function lo(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Ur(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-ot(t),e[t]=n}function $m(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var s=31-ot(n),a=1<<s;t[s]=0,r[s]=-1,e[s]=-1,n&=~a}}function Mi(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-ot(n),s=1<<r;s&t|e[r]&t&&(e[r]|=t),n&=~s}}var Z=0;function Lc(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var Rc,Li,zc,Ac,Tc,Vo=!1,gs=[],Ft=null,Ot=null,Ut=null,Er=new Map,Mr=new Map,Dt=[],qm="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function ld(e,t){switch(e){case"focusin":case"focusout":Ft=null;break;case"dragenter":case"dragleave":Ot=null;break;case"mouseover":case"mouseout":Ut=null;break;case"pointerover":case"pointerout":Er.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Mr.delete(t.pointerId)}}function rr(e,t,n,r,s,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[s]},t!==null&&(t=$r(t),t!==null&&Li(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,s!==null&&t.indexOf(s)===-1&&t.push(s),e)}function Vm(e,t,n,r,s){switch(t){case"focusin":return Ft=rr(Ft,e,t,n,r,s),!0;case"dragenter":return Ot=rr(Ot,e,t,n,r,s),!0;case"mouseover":return Ut=rr(Ut,e,t,n,r,s),!0;case"pointerover":var a=s.pointerId;return Er.set(a,rr(Er.get(a)||null,e,t,n,r,s)),!0;case"gotpointercapture":return a=s.pointerId,Mr.set(a,rr(Mr.get(a)||null,e,t,n,r,s)),!0}return!1}function Pc(e){var t=tn(e.target);if(t!==null){var n=fn(t);if(n!==null){if(t=n.tag,t===13){if(t=wc(n),t!==null){e.blockedOn=t,Tc(e.priority,function(){zc(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function zs(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=Ho(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Oo=r,n.target.dispatchEvent(r),Oo=null}else return t=$r(n),t!==null&&Li(t),e.blockedOn=n,!1;t.shift()}return!0}function dd(e,t,n){zs(e)&&n.delete(t)}function Hm(){Vo=!1,Ft!==null&&zs(Ft)&&(Ft=null),Ot!==null&&zs(Ot)&&(Ot=null),Ut!==null&&zs(Ut)&&(Ut=null),Er.forEach(dd),Mr.forEach(dd)}function sr(e,t){e.blockedOn===t&&(e.blockedOn=null,Vo||(Vo=!0,Ve.unstable_scheduleCallback(Ve.unstable_NormalPriority,Hm)))}function Lr(e){function t(s){return sr(s,e)}if(0<gs.length){sr(gs[0],e);for(var n=1;n<gs.length;n++){var r=gs[n];r.blockedOn===e&&(r.blockedOn=null)}}for(Ft!==null&&sr(Ft,e),Ot!==null&&sr(Ot,e),Ut!==null&&sr(Ut,e),Er.forEach(t),Mr.forEach(t),n=0;n<Dt.length;n++)r=Dt[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<Dt.length&&(n=Dt[0],n.blockedOn===null);)Pc(n),n.blockedOn===null&&Dt.shift()}var Dn=Et.ReactCurrentBatchConfig,Hs=!0;function Wm(e,t,n,r){var s=Z,a=Dn.transition;Dn.transition=null;try{Z=1,Ri(e,t,n,r)}finally{Z=s,Dn.transition=a}}function Qm(e,t,n,r){var s=Z,a=Dn.transition;Dn.transition=null;try{Z=4,Ri(e,t,n,r)}finally{Z=s,Dn.transition=a}}function Ri(e,t,n,r){if(Hs){var s=Ho(e,t,n,r);if(s===null)go(e,t,r,Ws,n),ld(e,r);else if(Vm(s,e,t,n,r))r.stopPropagation();else if(ld(e,r),t&4&&-1<qm.indexOf(e)){for(;s!==null;){var a=$r(s);if(a!==null&&Rc(a),a=Ho(e,t,n,r),a===null&&go(e,t,r,Ws,n),a===s)break;s=a}s!==null&&r.stopPropagation()}else go(e,t,r,null,n)}}var Ws=null;function Ho(e,t,n,r){if(Ws=null,e=Ci(r),e=tn(e),e!==null)if(t=fn(e),t===null)e=null;else if(n=t.tag,n===13){if(e=wc(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return Ws=e,null}function Dc(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Dm()){case Ei:return 1;case Cc:return 4;case qs:case Im:return 16;case Ec:return 536870912;default:return 16}default:return 16}}var jt=null,zi=null,As=null;function Ic(){if(As)return As;var e,t=zi,n=t.length,r,s="value"in jt?jt.value:jt.textContent,a=s.length;for(e=0;e<n&&t[e]===s[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===s[a-r];r++);return As=s.slice(e,1<r?1-r:void 0)}function Ts(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function bs(){return!0}function cd(){return!1}function He(e){function t(n,r,s,a,o){this._reactName=n,this._targetInst=s,this.type=r,this.nativeEvent=a,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(n=e[i],this[i]=n?n(a):a[i]);return this.isDefaultPrevented=(a.defaultPrevented!=null?a.defaultPrevented:a.returnValue===!1)?bs:cd,this.isPropagationStopped=cd,this}return me(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=bs)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=bs)},persist:function(){},isPersistent:bs}),t}var Vn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Ai=He(Vn),Br=me({},Vn,{view:0,detail:0}),Gm=He(Br),co,uo,ar,ua=me({},Br,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Ti,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==ar&&(ar&&e.type==="mousemove"?(co=e.screenX-ar.screenX,uo=e.screenY-ar.screenY):uo=co=0,ar=e),co)},movementY:function(e){return"movementY"in e?e.movementY:uo}}),ud=He(ua),Km=me({},ua,{dataTransfer:0}),Ym=He(Km),Xm=me({},Br,{relatedTarget:0}),po=He(Xm),Jm=me({},Vn,{animationName:0,elapsedTime:0,pseudoElement:0}),Zm=He(Jm),eh=me({},Vn,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),th=He(eh),nh=me({},Vn,{data:0}),pd=He(nh),rh={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},sh={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},ah={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function oh(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=ah[e])?!!t[e]:!1}function Ti(){return oh}var ih=me({},Br,{key:function(e){if(e.key){var t=rh[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Ts(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?sh[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Ti,charCode:function(e){return e.type==="keypress"?Ts(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Ts(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),lh=He(ih),dh=me({},ua,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),fd=He(dh),ch=me({},Br,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Ti}),uh=He(ch),ph=me({},Vn,{propertyName:0,elapsedTime:0,pseudoElement:0}),fh=He(ph),mh=me({},ua,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),hh=He(mh),gh=[9,13,27,32],Pi=kt&&"CompositionEvent"in window,gr=null;kt&&"documentMode"in document&&(gr=document.documentMode);var bh=kt&&"TextEvent"in window&&!gr,jc=kt&&(!Pi||gr&&8<gr&&11>=gr),md=" ",hd=!1;function _c(e,t){switch(e){case"keyup":return gh.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Fc(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var wn=!1;function vh(e,t){switch(e){case"compositionend":return Fc(t);case"keypress":return t.which!==32?null:(hd=!0,md);case"textInput":return e=t.data,e===md&&hd?null:e;default:return null}}function xh(e,t){if(wn)return e==="compositionend"||!Pi&&_c(e,t)?(e=Ic(),As=zi=jt=null,wn=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return jc&&t.locale!=="ko"?null:t.data;default:return null}}var yh={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function gd(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!yh[e.type]:t==="textarea"}function Oc(e,t,n,r){gc(r),t=Qs(t,"onChange"),0<t.length&&(n=new Ai("onChange","change",null,n,r),e.push({event:n,listeners:t}))}var br=null,Rr=null;function wh(e){Yc(e,0)}function pa(e){var t=Nn(e);if(dc(t))return e}function kh(e,t){if(e==="change")return t}var Uc=!1;kt&&(kt?(xs="oninput"in document,xs||(fo=document.createElement("div"),fo.setAttribute("oninput","return;"),xs=typeof fo.oninput=="function"),vs=xs):vs=!1,Uc=vs&&(!document.documentMode||9<document.documentMode));var vs,xs,fo;function bd(){br&&(br.detachEvent("onpropertychange",Bc),Rr=br=null)}function Bc(e){if(e.propertyName==="value"&&pa(Rr)){var t=[];Oc(t,Rr,e,Ci(e)),yc(wh,t)}}function Sh(e,t,n){e==="focusin"?(bd(),br=t,Rr=n,br.attachEvent("onpropertychange",Bc)):e==="focusout"&&bd()}function Nh(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return pa(Rr)}function Ch(e,t){if(e==="click")return pa(t)}function Eh(e,t){if(e==="input"||e==="change")return pa(t)}function Mh(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var lt=typeof Object.is=="function"?Object.is:Mh;function zr(e,t){if(lt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var s=n[r];if(!Mo.call(t,s)||!lt(e[s],t[s]))return!1}return!0}function vd(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function xd(e,t){var n=vd(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=vd(n)}}function $c(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?$c(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function qc(){for(var e=window,t=Us();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=Us(e.document)}return t}function Di(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function Lh(e){var t=qc(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&$c(n.ownerDocument.documentElement,n)){if(r!==null&&Di(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var s=n.textContent.length,a=Math.min(r.start,s);r=r.end===void 0?a:Math.min(r.end,s),!e.extend&&a>r&&(s=r,r=a,a=s),s=xd(n,a);var o=xd(n,r);s&&o&&(e.rangeCount!==1||e.anchorNode!==s.node||e.anchorOffset!==s.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(t=t.createRange(),t.setStart(s.node,s.offset),e.removeAllRanges(),a>r?(e.addRange(t),e.extend(o.node,o.offset)):(t.setEnd(o.node,o.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var Rh=kt&&"documentMode"in document&&11>=document.documentMode,kn=null,Wo=null,vr=null,Qo=!1;function yd(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Qo||kn==null||kn!==Us(r)||(r=kn,"selectionStart"in r&&Di(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),vr&&zr(vr,r)||(vr=r,r=Qs(Wo,"onSelect"),0<r.length&&(t=new Ai("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=kn)))}function ys(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Sn={animationend:ys("Animation","AnimationEnd"),animationiteration:ys("Animation","AnimationIteration"),animationstart:ys("Animation","AnimationStart"),transitionend:ys("Transition","TransitionEnd")},mo={},Vc={};kt&&(Vc=document.createElement("div").style,"AnimationEvent"in window||(delete Sn.animationend.animation,delete Sn.animationiteration.animation,delete Sn.animationstart.animation),"TransitionEvent"in window||delete Sn.transitionend.transition);function fa(e){if(mo[e])return mo[e];if(!Sn[e])return e;var t=Sn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in Vc)return mo[e]=t[n];return e}var Hc=fa("animationend"),Wc=fa("animationiteration"),Qc=fa("animationstart"),Gc=fa("transitionend"),Kc=new Map,wd="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Gt(e,t){Kc.set(e,t),pn(t,[e])}for(ws=0;ws<wd.length;ws++)ks=wd[ws],kd=ks.toLowerCase(),Sd=ks[0].toUpperCase()+ks.slice(1),Gt(kd,"on"+Sd);var ks,kd,Sd,ws;Gt(Hc,"onAnimationEnd");Gt(Wc,"onAnimationIteration");Gt(Qc,"onAnimationStart");Gt("dblclick","onDoubleClick");Gt("focusin","onFocus");Gt("focusout","onBlur");Gt(Gc,"onTransitionEnd");_n("onMouseEnter",["mouseout","mouseover"]);_n("onMouseLeave",["mouseout","mouseover"]);_n("onPointerEnter",["pointerout","pointerover"]);_n("onPointerLeave",["pointerout","pointerover"]);pn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));pn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));pn("onBeforeInput",["compositionend","keypress","textInput","paste"]);pn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));pn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));pn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var fr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),zh=new Set("cancel close invalid load scroll toggle".split(" ").concat(fr));function Nd(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,zm(r,t,void 0,e),e.currentTarget=null}function Yc(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],s=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var i=r[o],l=i.instance,d=i.currentTarget;if(i=i.listener,l!==a&&s.isPropagationStopped())break e;Nd(s,i,d),a=l}else for(o=0;o<r.length;o++){if(i=r[o],l=i.instance,d=i.currentTarget,i=i.listener,l!==a&&s.isPropagationStopped())break e;Nd(s,i,d),a=l}}}if($s)throw e=$o,$s=!1,$o=null,e}function ae(e,t){var n=t[Jo];n===void 0&&(n=t[Jo]=new Set);var r=e+"__bubble";n.has(r)||(Xc(t,e,2,!1),n.add(r))}function ho(e,t,n){var r=0;t&&(r|=4),Xc(n,e,r,t)}var Ss="_reactListening"+Math.random().toString(36).slice(2);function Ar(e){if(!e[Ss]){e[Ss]=!0,sc.forEach(function(n){n!=="selectionchange"&&(zh.has(n)||ho(n,!1,e),ho(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Ss]||(t[Ss]=!0,ho("selectionchange",!1,t))}}function Xc(e,t,n,r){switch(Dc(t)){case 1:var s=Wm;break;case 4:s=Qm;break;default:s=Ri}n=s.bind(null,t,n,e),s=void 0,!Bo||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(s=!0),r?s!==void 0?e.addEventListener(t,n,{capture:!0,passive:s}):e.addEventListener(t,n,!0):s!==void 0?e.addEventListener(t,n,{passive:s}):e.addEventListener(t,n,!1)}function go(e,t,n,r,s){var a=r;if((t&1)===0&&(t&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===s||i.nodeType===8&&i.parentNode===s)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&(l=o.stateNode.containerInfo,l===s||l.nodeType===8&&l.parentNode===s))return;o=o.return}for(;i!==null;){if(o=tn(i),o===null)return;if(l=o.tag,l===5||l===6){r=a=o;continue e}i=i.parentNode}}r=r.return}yc(function(){var d=a,p=Ci(n),h=[];e:{var f=Kc.get(e);if(f!==void 0){var w=Ai,v=e;switch(e){case"keypress":if(Ts(n)===0)break e;case"keydown":case"keyup":w=lh;break;case"focusin":v="focus",w=po;break;case"focusout":v="blur",w=po;break;case"beforeblur":case"afterblur":w=po;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":w=ud;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":w=Ym;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":w=uh;break;case Hc:case Wc:case Qc:w=Zm;break;case Gc:w=fh;break;case"scroll":w=Gm;break;case"wheel":w=hh;break;case"copy":case"cut":case"paste":w=th;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":w=fd}var x=(t&4)!==0,k=!x&&e==="scroll",u=x?f!==null?f+"Capture":null:f;x=[];for(var c=d,m;c!==null;){m=c;var g=m.stateNode;if(m.tag===5&&g!==null&&(m=g,u!==null&&(g=Cr(c,u),g!=null&&x.push(Tr(c,g,m)))),k)break;c=c.return}0<x.length&&(f=new w(f,v,null,n,p),h.push({event:f,listeners:x}))}}if((t&7)===0){e:{if(f=e==="mouseover"||e==="pointerover",w=e==="mouseout"||e==="pointerout",f&&n!==Oo&&(v=n.relatedTarget||n.fromElement)&&(tn(v)||v[St]))break e;if((w||f)&&(f=p.window===p?p:(f=p.ownerDocument)?f.defaultView||f.parentWindow:window,w?(v=n.relatedTarget||n.toElement,w=d,v=v?tn(v):null,v!==null&&(k=fn(v),v!==k||v.tag!==5&&v.tag!==6)&&(v=null)):(w=null,v=d),w!==v)){if(x=ud,g="onMouseLeave",u="onMouseEnter",c="mouse",(e==="pointerout"||e==="pointerover")&&(x=fd,g="onPointerLeave",u="onPointerEnter",c="pointer"),k=w==null?f:Nn(w),m=v==null?f:Nn(v),f=new x(g,c+"leave",w,n,p),f.target=k,f.relatedTarget=m,g=null,tn(p)===d&&(x=new x(u,c+"enter",v,n,p),x.target=m,x.relatedTarget=k,g=x),k=g,w&&v)t:{for(x=w,u=v,c=0,m=x;m;m=vn(m))c++;for(m=0,g=u;g;g=vn(g))m++;for(;0<c-m;)x=vn(x),c--;for(;0<m-c;)u=vn(u),m--;for(;c--;){if(x===u||u!==null&&x===u.alternate)break t;x=vn(x),u=vn(u)}x=null}else x=null;w!==null&&Cd(h,f,w,x,!1),v!==null&&k!==null&&Cd(h,k,v,x,!0)}}e:{if(f=d?Nn(d):window,w=f.nodeName&&f.nodeName.toLowerCase(),w==="select"||w==="input"&&f.type==="file")var b=kh;else if(gd(f))if(Uc)b=Eh;else{b=Nh;var N=Sh}else(w=f.nodeName)&&w.toLowerCase()==="input"&&(f.type==="checkbox"||f.type==="radio")&&(b=Ch);if(b&&(b=b(e,d))){Oc(h,b,n,p);break e}N&&N(e,f,d),e==="focusout"&&(N=f._wrapperState)&&N.controlled&&f.type==="number"&&Do(f,"number",f.value)}switch(N=d?Nn(d):window,e){case"focusin":(gd(N)||N.contentEditable==="true")&&(kn=N,Wo=d,vr=null);break;case"focusout":vr=Wo=kn=null;break;case"mousedown":Qo=!0;break;case"contextmenu":case"mouseup":case"dragend":Qo=!1,yd(h,n,p);break;case"selectionchange":if(Rh)break;case"keydown":case"keyup":yd(h,n,p)}var S;if(Pi)e:{switch(e){case"compositionstart":var L="onCompositionStart";break e;case"compositionend":L="onCompositionEnd";break e;case"compositionupdate":L="onCompositionUpdate";break e}L=void 0}else wn?_c(e,n)&&(L="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(L="onCompositionStart");L&&(jc&&n.locale!=="ko"&&(wn||L!=="onCompositionStart"?L==="onCompositionEnd"&&wn&&(S=Ic()):(jt=p,zi="value"in jt?jt.value:jt.textContent,wn=!0)),N=Qs(d,L),0<N.length&&(L=new pd(L,e,null,n,p),h.push({event:L,listeners:N}),S?L.data=S:(S=Fc(n),S!==null&&(L.data=S)))),(S=bh?vh(e,n):xh(e,n))&&(d=Qs(d,"onBeforeInput"),0<d.length&&(p=new pd("onBeforeInput","beforeinput",null,n,p),h.push({event:p,listeners:d}),p.data=S))}Yc(h,t)})}function Tr(e,t,n){return{instance:e,listener:t,currentTarget:n}}function Qs(e,t){for(var n=t+"Capture",r=[];e!==null;){var s=e,a=s.stateNode;s.tag===5&&a!==null&&(s=a,a=Cr(e,n),a!=null&&r.unshift(Tr(e,a,s)),a=Cr(e,t),a!=null&&r.push(Tr(e,a,s))),e=e.return}return r}function vn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function Cd(e,t,n,r,s){for(var a=t._reactName,o=[];n!==null&&n!==r;){var i=n,l=i.alternate,d=i.stateNode;if(l!==null&&l===r)break;i.tag===5&&d!==null&&(i=d,s?(l=Cr(n,a),l!=null&&o.unshift(Tr(n,l,i))):s||(l=Cr(n,a),l!=null&&o.push(Tr(n,l,i)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var Ah=/\r\n?/g,Th=/\u0000|\uFFFD/g;function Ed(e){return(typeof e=="string"?e:""+e).replace(Ah,`
`).replace(Th,"")}function Ns(e,t,n){if(t=Ed(t),Ed(e)!==t&&n)throw Error(P(425))}function Gs(){}var Go=null,Ko=null;function Yo(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Xo=typeof setTimeout=="function"?setTimeout:void 0,Ph=typeof clearTimeout=="function"?clearTimeout:void 0,Md=typeof Promise=="function"?Promise:void 0,Dh=typeof queueMicrotask=="function"?queueMicrotask:typeof Md<"u"?function(e){return Md.resolve(null).then(e).catch(Ih)}:Xo;function Ih(e){setTimeout(function(){throw e})}function bo(e,t){var n=t,r=0;do{var s=n.nextSibling;if(e.removeChild(n),s&&s.nodeType===8)if(n=s.data,n==="/$"){if(r===0){e.removeChild(s),Lr(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=s}while(n);Lr(t)}function Bt(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Ld(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}var Hn=Math.random().toString(36).slice(2),pt="__reactFiber$"+Hn,Pr="__reactProps$"+Hn,St="__reactContainer$"+Hn,Jo="__reactEvents$"+Hn,jh="__reactListeners$"+Hn,_h="__reactHandles$"+Hn;function tn(e){var t=e[pt];if(t)return t;for(var n=e.parentNode;n;){if(t=n[St]||n[pt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Ld(e);e!==null;){if(n=e[pt])return n;e=Ld(e)}return t}e=n,n=e.parentNode}return null}function $r(e){return e=e[pt]||e[St],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Nn(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(P(33))}function ma(e){return e[Pr]||null}var Zo=[],Cn=-1;function Kt(e){return{current:e}}function oe(e){0>Cn||(e.current=Zo[Cn],Zo[Cn]=null,Cn--)}function se(e,t){Cn++,Zo[Cn]=e.current,e.current=t}var Qt={},Ae=Kt(Qt),Fe=Kt(!1),on=Qt;function Fn(e,t){var n=e.type.contextTypes;if(!n)return Qt;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var s={},a;for(a in n)s[a]=t[a];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=s),s}function Oe(e){return e=e.childContextTypes,e!=null}function Ks(){oe(Fe),oe(Ae)}function Rd(e,t,n){if(Ae.current!==Qt)throw Error(P(168));se(Ae,t),se(Fe,n)}function Jc(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var s in r)if(!(s in t))throw Error(P(108,Sm(e)||"Unknown",s));return me({},n,r)}function Ys(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Qt,on=Ae.current,se(Ae,e),se(Fe,Fe.current),!0}function zd(e,t,n){var r=e.stateNode;if(!r)throw Error(P(169));n?(e=Jc(e,t,on),r.__reactInternalMemoizedMergedChildContext=e,oe(Fe),oe(Ae),se(Ae,e)):oe(Fe),se(Fe,n)}var vt=null,ha=!1,vo=!1;function Zc(e){vt===null?vt=[e]:vt.push(e)}function Fh(e){ha=!0,Zc(e)}function Yt(){if(!vo&&vt!==null){vo=!0;var e=0,t=Z;try{var n=vt;for(Z=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}vt=null,ha=!1}catch(s){throw vt!==null&&(vt=vt.slice(e+1)),Nc(Ei,Yt),s}finally{Z=t,vo=!1}}return null}var En=[],Mn=0,Xs=null,Js=0,Ke=[],Ye=0,ln=null,xt=1,yt="";function Zt(e,t){En[Mn++]=Js,En[Mn++]=Xs,Xs=e,Js=t}function eu(e,t,n){Ke[Ye++]=xt,Ke[Ye++]=yt,Ke[Ye++]=ln,ln=e;var r=xt;e=yt;var s=32-ot(r)-1;r&=~(1<<s),n+=1;var a=32-ot(t)+s;if(30<a){var o=s-s%5;a=(r&(1<<o)-1).toString(32),r>>=o,s-=o,xt=1<<32-ot(t)+s|n<<s|r,yt=a+e}else xt=1<<a|n<<s|r,yt=e}function Ii(e){e.return!==null&&(Zt(e,1),eu(e,1,0))}function ji(e){for(;e===Xs;)Xs=En[--Mn],En[Mn]=null,Js=En[--Mn],En[Mn]=null;for(;e===ln;)ln=Ke[--Ye],Ke[Ye]=null,yt=Ke[--Ye],Ke[Ye]=null,xt=Ke[--Ye],Ke[Ye]=null}var qe=null,$e=null,de=!1,at=null;function tu(e,t){var n=Xe(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function Ad(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,qe=e,$e=Bt(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,qe=e,$e=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=ln!==null?{id:xt,overflow:yt}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=Xe(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,qe=e,$e=null,!0):!1;default:return!1}}function ei(e){return(e.mode&1)!==0&&(e.flags&128)===0}function ti(e){if(de){var t=$e;if(t){var n=t;if(!Ad(e,t)){if(ei(e))throw Error(P(418));t=Bt(n.nextSibling);var r=qe;t&&Ad(e,t)?tu(r,n):(e.flags=e.flags&-4097|2,de=!1,qe=e)}}else{if(ei(e))throw Error(P(418));e.flags=e.flags&-4097|2,de=!1,qe=e}}}function Td(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;qe=e}function Cs(e){if(e!==qe)return!1;if(!de)return Td(e),de=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Yo(e.type,e.memoizedProps)),t&&(t=$e)){if(ei(e))throw nu(),Error(P(418));for(;t;)tu(e,t),t=Bt(t.nextSibling)}if(Td(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(P(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){$e=Bt(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}$e=null}}else $e=qe?Bt(e.stateNode.nextSibling):null;return!0}function nu(){for(var e=$e;e;)e=Bt(e.nextSibling)}function On(){$e=qe=null,de=!1}function _i(e){at===null?at=[e]:at.push(e)}var Oh=Et.ReactCurrentBatchConfig;function or(e,t,n){if(e=n.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(P(309));var r=n.stateNode}if(!r)throw Error(P(147,e));var s=r,a=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===a?t.ref:(t=function(o){var i=s.refs;o===null?delete i[a]:i[a]=o},t._stringRef=a,t)}if(typeof e!="string")throw Error(P(284));if(!n._owner)throw Error(P(290,e))}return e}function Es(e,t){throw e=Object.prototype.toString.call(t),Error(P(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function Pd(e){var t=e._init;return t(e._payload)}function ru(e){function t(u,c){if(e){var m=u.deletions;m===null?(u.deletions=[c],u.flags|=16):m.push(c)}}function n(u,c){if(!e)return null;for(;c!==null;)t(u,c),c=c.sibling;return null}function r(u,c){for(u=new Map;c!==null;)c.key!==null?u.set(c.key,c):u.set(c.index,c),c=c.sibling;return u}function s(u,c){return u=Ht(u,c),u.index=0,u.sibling=null,u}function a(u,c,m){return u.index=m,e?(m=u.alternate,m!==null?(m=m.index,m<c?(u.flags|=2,c):m):(u.flags|=2,c)):(u.flags|=1048576,c)}function o(u){return e&&u.alternate===null&&(u.flags|=2),u}function i(u,c,m,g){return c===null||c.tag!==6?(c=Co(m,u.mode,g),c.return=u,c):(c=s(c,m),c.return=u,c)}function l(u,c,m,g){var b=m.type;return b===yn?p(u,c,m.props.children,g,m.key):c!==null&&(c.elementType===b||typeof b=="object"&&b!==null&&b.$$typeof===Tt&&Pd(b)===c.type)?(g=s(c,m.props),g.ref=or(u,c,m),g.return=u,g):(g=Os(m.type,m.key,m.props,null,u.mode,g),g.ref=or(u,c,m),g.return=u,g)}function d(u,c,m,g){return c===null||c.tag!==4||c.stateNode.containerInfo!==m.containerInfo||c.stateNode.implementation!==m.implementation?(c=Eo(m,u.mode,g),c.return=u,c):(c=s(c,m.children||[]),c.return=u,c)}function p(u,c,m,g,b){return c===null||c.tag!==7?(c=an(m,u.mode,g,b),c.return=u,c):(c=s(c,m),c.return=u,c)}function h(u,c,m){if(typeof c=="string"&&c!==""||typeof c=="number")return c=Co(""+c,u.mode,m),c.return=u,c;if(typeof c=="object"&&c!==null){switch(c.$$typeof){case us:return m=Os(c.type,c.key,c.props,null,u.mode,m),m.ref=or(u,null,c),m.return=u,m;case xn:return c=Eo(c,u.mode,m),c.return=u,c;case Tt:var g=c._init;return h(u,g(c._payload),m)}if(ur(c)||nr(c))return c=an(c,u.mode,m,null),c.return=u,c;Es(u,c)}return null}function f(u,c,m,g){var b=c!==null?c.key:null;if(typeof m=="string"&&m!==""||typeof m=="number")return b!==null?null:i(u,c,""+m,g);if(typeof m=="object"&&m!==null){switch(m.$$typeof){case us:return m.key===b?l(u,c,m,g):null;case xn:return m.key===b?d(u,c,m,g):null;case Tt:return b=m._init,f(u,c,b(m._payload),g)}if(ur(m)||nr(m))return b!==null?null:p(u,c,m,g,null);Es(u,m)}return null}function w(u,c,m,g,b){if(typeof g=="string"&&g!==""||typeof g=="number")return u=u.get(m)||null,i(c,u,""+g,b);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case us:return u=u.get(g.key===null?m:g.key)||null,l(c,u,g,b);case xn:return u=u.get(g.key===null?m:g.key)||null,d(c,u,g,b);case Tt:var N=g._init;return w(u,c,m,N(g._payload),b)}if(ur(g)||nr(g))return u=u.get(m)||null,p(c,u,g,b,null);Es(c,g)}return null}function v(u,c,m,g){for(var b=null,N=null,S=c,L=c=0,F=null;S!==null&&L<m.length;L++){S.index>L?(F=S,S=null):F=S.sibling;var T=f(u,S,m[L],g);if(T===null){S===null&&(S=F);break}e&&S&&T.alternate===null&&t(u,S),c=a(T,c,L),N===null?b=T:N.sibling=T,N=T,S=F}if(L===m.length)return n(u,S),de&&Zt(u,L),b;if(S===null){for(;L<m.length;L++)S=h(u,m[L],g),S!==null&&(c=a(S,c,L),N===null?b=S:N.sibling=S,N=S);return de&&Zt(u,L),b}for(S=r(u,S);L<m.length;L++)F=w(S,u,L,m[L],g),F!==null&&(e&&F.alternate!==null&&S.delete(F.key===null?L:F.key),c=a(F,c,L),N===null?b=F:N.sibling=F,N=F);return e&&S.forEach(function(_){return t(u,_)}),de&&Zt(u,L),b}function x(u,c,m,g){var b=nr(m);if(typeof b!="function")throw Error(P(150));if(m=b.call(m),m==null)throw Error(P(151));for(var N=b=null,S=c,L=c=0,F=null,T=m.next();S!==null&&!T.done;L++,T=m.next()){S.index>L?(F=S,S=null):F=S.sibling;var _=f(u,S,T.value,g);if(_===null){S===null&&(S=F);break}e&&S&&_.alternate===null&&t(u,S),c=a(_,c,L),N===null?b=_:N.sibling=_,N=_,S=F}if(T.done)return n(u,S),de&&Zt(u,L),b;if(S===null){for(;!T.done;L++,T=m.next())T=h(u,T.value,g),T!==null&&(c=a(T,c,L),N===null?b=T:N.sibling=T,N=T);return de&&Zt(u,L),b}for(S=r(u,S);!T.done;L++,T=m.next())T=w(S,u,L,T.value,g),T!==null&&(e&&T.alternate!==null&&S.delete(T.key===null?L:T.key),c=a(T,c,L),N===null?b=T:N.sibling=T,N=T);return e&&S.forEach(function(Q){return t(u,Q)}),de&&Zt(u,L),b}function k(u,c,m,g){if(typeof m=="object"&&m!==null&&m.type===yn&&m.key===null&&(m=m.props.children),typeof m=="object"&&m!==null){switch(m.$$typeof){case us:e:{for(var b=m.key,N=c;N!==null;){if(N.key===b){if(b=m.type,b===yn){if(N.tag===7){n(u,N.sibling),c=s(N,m.props.children),c.return=u,u=c;break e}}else if(N.elementType===b||typeof b=="object"&&b!==null&&b.$$typeof===Tt&&Pd(b)===N.type){n(u,N.sibling),c=s(N,m.props),c.ref=or(u,N,m),c.return=u,u=c;break e}n(u,N);break}else t(u,N);N=N.sibling}m.type===yn?(c=an(m.props.children,u.mode,g,m.key),c.return=u,u=c):(g=Os(m.type,m.key,m.props,null,u.mode,g),g.ref=or(u,c,m),g.return=u,u=g)}return o(u);case xn:e:{for(N=m.key;c!==null;){if(c.key===N)if(c.tag===4&&c.stateNode.containerInfo===m.containerInfo&&c.stateNode.implementation===m.implementation){n(u,c.sibling),c=s(c,m.children||[]),c.return=u,u=c;break e}else{n(u,c);break}else t(u,c);c=c.sibling}c=Eo(m,u.mode,g),c.return=u,u=c}return o(u);case Tt:return N=m._init,k(u,c,N(m._payload),g)}if(ur(m))return v(u,c,m,g);if(nr(m))return x(u,c,m,g);Es(u,m)}return typeof m=="string"&&m!==""||typeof m=="number"?(m=""+m,c!==null&&c.tag===6?(n(u,c.sibling),c=s(c,m),c.return=u,u=c):(n(u,c),c=Co(m,u.mode,g),c.return=u,u=c),o(u)):n(u,c)}return k}var Un=ru(!0),su=ru(!1),Zs=Kt(null),ea=null,Ln=null,Fi=null;function Oi(){Fi=Ln=ea=null}function Ui(e){var t=Zs.current;oe(Zs),e._currentValue=t}function ni(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function In(e,t){ea=e,Fi=Ln=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(_e=!0),e.firstContext=null)}function Ze(e){var t=e._currentValue;if(Fi!==e)if(e={context:e,memoizedValue:t,next:null},Ln===null){if(ea===null)throw Error(P(308));Ln=e,ea.dependencies={lanes:0,firstContext:e}}else Ln=Ln.next=e;return t}var nn=null;function Bi(e){nn===null?nn=[e]:nn.push(e)}function au(e,t,n,r){var s=t.interleaved;return s===null?(n.next=n,Bi(t)):(n.next=s.next,s.next=n),t.interleaved=n,Nt(e,r)}function Nt(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var Pt=!1;function $i(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function ou(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function wt(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function $t(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(J&2)!==0){var s=r.pending;return s===null?t.next=t:(t.next=s.next,s.next=t),r.pending=t,Nt(e,n)}return s=r.interleaved,s===null?(t.next=t,Bi(r)):(t.next=s.next,s.next=t),r.interleaved=t,Nt(e,n)}function Ps(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Mi(e,n)}}function Dd(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var s=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var o={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};a===null?s=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?s=a=t:a=a.next=t}else s=a=t;n={baseState:r.baseState,firstBaseUpdate:s,lastBaseUpdate:a,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function ta(e,t,n,r){var s=e.updateQueue;Pt=!1;var a=s.firstBaseUpdate,o=s.lastBaseUpdate,i=s.shared.pending;if(i!==null){s.shared.pending=null;var l=i,d=l.next;l.next=null,o===null?a=d:o.next=d,o=l;var p=e.alternate;p!==null&&(p=p.updateQueue,i=p.lastBaseUpdate,i!==o&&(i===null?p.firstBaseUpdate=d:i.next=d,p.lastBaseUpdate=l))}if(a!==null){var h=s.baseState;o=0,p=d=l=null,i=a;do{var f=i.lane,w=i.eventTime;if((r&f)===f){p!==null&&(p=p.next={eventTime:w,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var v=e,x=i;switch(f=t,w=n,x.tag){case 1:if(v=x.payload,typeof v=="function"){h=v.call(w,h,f);break e}h=v;break e;case 3:v.flags=v.flags&-65537|128;case 0:if(v=x.payload,f=typeof v=="function"?v.call(w,h,f):v,f==null)break e;h=me({},h,f);break e;case 2:Pt=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,f=s.effects,f===null?s.effects=[i]:f.push(i))}else w={eventTime:w,lane:f,tag:i.tag,payload:i.payload,callback:i.callback,next:null},p===null?(d=p=w,l=h):p=p.next=w,o|=f;if(i=i.next,i===null){if(i=s.shared.pending,i===null)break;f=i,i=f.next,f.next=null,s.lastBaseUpdate=f,s.shared.pending=null}}while(!0);if(p===null&&(l=h),s.baseState=l,s.firstBaseUpdate=d,s.lastBaseUpdate=p,t=s.shared.interleaved,t!==null){s=t;do o|=s.lane,s=s.next;while(s!==t)}else a===null&&(s.shared.lanes=0);cn|=o,e.lanes=o,e.memoizedState=h}}function Id(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],s=r.callback;if(s!==null){if(r.callback=null,r=n,typeof s!="function")throw Error(P(191,s));s.call(r)}}}var qr={},mt=Kt(qr),Dr=Kt(qr),Ir=Kt(qr);function rn(e){if(e===qr)throw Error(P(174));return e}function qi(e,t){switch(se(Ir,t),se(Dr,e),se(mt,qr),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:jo(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=jo(t,e)}oe(mt),se(mt,t)}function Bn(){oe(mt),oe(Dr),oe(Ir)}function iu(e){rn(Ir.current);var t=rn(mt.current),n=jo(t,e.type);t!==n&&(se(Dr,e),se(mt,n))}function Vi(e){Dr.current===e&&(oe(mt),oe(Dr))}var pe=Kt(0);function na(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var xo=[];function Hi(){for(var e=0;e<xo.length;e++)xo[e]._workInProgressVersionPrimary=null;xo.length=0}var Ds=Et.ReactCurrentDispatcher,yo=Et.ReactCurrentBatchConfig,dn=0,fe=null,xe=null,ke=null,ra=!1,xr=!1,jr=0,Uh=0;function Le(){throw Error(P(321))}function Wi(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!lt(e[n],t[n]))return!1;return!0}function Qi(e,t,n,r,s,a){if(dn=a,fe=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Ds.current=e===null||e.memoizedState===null?Vh:Hh,e=n(r,s),xr){a=0;do{if(xr=!1,jr=0,25<=a)throw Error(P(301));a+=1,ke=xe=null,t.updateQueue=null,Ds.current=Wh,e=n(r,s)}while(xr)}if(Ds.current=sa,t=xe!==null&&xe.next!==null,dn=0,ke=xe=fe=null,ra=!1,t)throw Error(P(300));return e}function Gi(){var e=jr!==0;return jr=0,e}function ut(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ke===null?fe.memoizedState=ke=e:ke=ke.next=e,ke}function et(){if(xe===null){var e=fe.alternate;e=e!==null?e.memoizedState:null}else e=xe.next;var t=ke===null?fe.memoizedState:ke.next;if(t!==null)ke=t,xe=e;else{if(e===null)throw Error(P(310));xe=e,e={memoizedState:xe.memoizedState,baseState:xe.baseState,baseQueue:xe.baseQueue,queue:xe.queue,next:null},ke===null?fe.memoizedState=ke=e:ke=ke.next=e}return ke}function _r(e,t){return typeof t=="function"?t(e):t}function wo(e){var t=et(),n=t.queue;if(n===null)throw Error(P(311));n.lastRenderedReducer=e;var r=xe,s=r.baseQueue,a=n.pending;if(a!==null){if(s!==null){var o=s.next;s.next=a.next,a.next=o}r.baseQueue=s=a,n.pending=null}if(s!==null){a=s.next,r=r.baseState;var i=o=null,l=null,d=a;do{var p=d.lane;if((dn&p)===p)l!==null&&(l=l.next={lane:0,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null}),r=d.hasEagerState?d.eagerState:e(r,d.action);else{var h={lane:p,action:d.action,hasEagerState:d.hasEagerState,eagerState:d.eagerState,next:null};l===null?(i=l=h,o=r):l=l.next=h,fe.lanes|=p,cn|=p}d=d.next}while(d!==null&&d!==a);l===null?o=r:l.next=i,lt(r,t.memoizedState)||(_e=!0),t.memoizedState=r,t.baseState=o,t.baseQueue=l,n.lastRenderedState=r}if(e=n.interleaved,e!==null){s=e;do a=s.lane,fe.lanes|=a,cn|=a,s=s.next;while(s!==e)}else s===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function ko(e){var t=et(),n=t.queue;if(n===null)throw Error(P(311));n.lastRenderedReducer=e;var r=n.dispatch,s=n.pending,a=t.memoizedState;if(s!==null){n.pending=null;var o=s=s.next;do a=e(a,o.action),o=o.next;while(o!==s);lt(a,t.memoizedState)||(_e=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function lu(){}function du(e,t){var n=fe,r=et(),s=t(),a=!lt(r.memoizedState,s);if(a&&(r.memoizedState=s,_e=!0),r=r.queue,Ki(pu.bind(null,n,r,e),[e]),r.getSnapshot!==t||a||ke!==null&&ke.memoizedState.tag&1){if(n.flags|=2048,Fr(9,uu.bind(null,n,r,s,t),void 0,null),Se===null)throw Error(P(349));(dn&30)!==0||cu(n,t,s)}return s}function cu(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=fe.updateQueue,t===null?(t={lastEffect:null,stores:null},fe.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function uu(e,t,n,r){t.value=n,t.getSnapshot=r,fu(t)&&mu(e)}function pu(e,t,n){return n(function(){fu(t)&&mu(e)})}function fu(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!lt(e,n)}catch{return!0}}function mu(e){var t=Nt(e,1);t!==null&&it(t,e,1,-1)}function jd(e){var t=ut();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:_r,lastRenderedState:e},t.queue=e,e=e.dispatch=qh.bind(null,fe,e),[t.memoizedState,e]}function Fr(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=fe.updateQueue,t===null?(t={lastEffect:null,stores:null},fe.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function hu(){return et().memoizedState}function Is(e,t,n,r){var s=ut();fe.flags|=e,s.memoizedState=Fr(1|t,n,void 0,r===void 0?null:r)}function ga(e,t,n,r){var s=et();r=r===void 0?null:r;var a=void 0;if(xe!==null){var o=xe.memoizedState;if(a=o.destroy,r!==null&&Wi(r,o.deps)){s.memoizedState=Fr(t,n,a,r);return}}fe.flags|=e,s.memoizedState=Fr(1|t,n,a,r)}function _d(e,t){return Is(8390656,8,e,t)}function Ki(e,t){return ga(2048,8,e,t)}function gu(e,t){return ga(4,2,e,t)}function bu(e,t){return ga(4,4,e,t)}function vu(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function xu(e,t,n){return n=n!=null?n.concat([e]):null,ga(4,4,vu.bind(null,t,e),n)}function Yi(){}function yu(e,t){var n=et();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Wi(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function wu(e,t){var n=et();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Wi(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function ku(e,t,n){return(dn&21)===0?(e.baseState&&(e.baseState=!1,_e=!0),e.memoizedState=n):(lt(n,t)||(n=Mc(),fe.lanes|=n,cn|=n,e.baseState=!0),t)}function Bh(e,t){var n=Z;Z=n!==0&&4>n?n:4,e(!0);var r=yo.transition;yo.transition={};try{e(!1),t()}finally{Z=n,yo.transition=r}}function Su(){return et().memoizedState}function $h(e,t,n){var r=Vt(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},Nu(e))Cu(t,n);else if(n=au(e,t,n,r),n!==null){var s=De();it(n,e,r,s),Eu(n,t,r)}}function qh(e,t,n){var r=Vt(e),s={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(Nu(e))Cu(t,s);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var o=t.lastRenderedState,i=a(o,n);if(s.hasEagerState=!0,s.eagerState=i,lt(i,o)){var l=t.interleaved;l===null?(s.next=s,Bi(t)):(s.next=l.next,l.next=s),t.interleaved=s;return}}catch{}finally{}n=au(e,t,s,r),n!==null&&(s=De(),it(n,e,r,s),Eu(n,t,r))}}function Nu(e){var t=e.alternate;return e===fe||t!==null&&t===fe}function Cu(e,t){xr=ra=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function Eu(e,t,n){if((n&4194240)!==0){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Mi(e,n)}}var sa={readContext:Ze,useCallback:Le,useContext:Le,useEffect:Le,useImperativeHandle:Le,useInsertionEffect:Le,useLayoutEffect:Le,useMemo:Le,useReducer:Le,useRef:Le,useState:Le,useDebugValue:Le,useDeferredValue:Le,useTransition:Le,useMutableSource:Le,useSyncExternalStore:Le,useId:Le,unstable_isNewReconciler:!1},Vh={readContext:Ze,useCallback:function(e,t){return ut().memoizedState=[e,t===void 0?null:t],e},useContext:Ze,useEffect:_d,useImperativeHandle:function(e,t,n){return n=n!=null?n.concat([e]):null,Is(4194308,4,vu.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Is(4194308,4,e,t)},useInsertionEffect:function(e,t){return Is(4,2,e,t)},useMemo:function(e,t){var n=ut();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=ut();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=$h.bind(null,fe,e),[r.memoizedState,e]},useRef:function(e){var t=ut();return e={current:e},t.memoizedState=e},useState:jd,useDebugValue:Yi,useDeferredValue:function(e){return ut().memoizedState=e},useTransition:function(){var e=jd(!1),t=e[0];return e=Bh.bind(null,e[1]),ut().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=fe,s=ut();if(de){if(n===void 0)throw Error(P(407));n=n()}else{if(n=t(),Se===null)throw Error(P(349));(dn&30)!==0||cu(r,t,n)}s.memoizedState=n;var a={value:n,getSnapshot:t};return s.queue=a,_d(pu.bind(null,r,a,e),[e]),r.flags|=2048,Fr(9,uu.bind(null,r,a,n,t),void 0,null),n},useId:function(){var e=ut(),t=Se.identifierPrefix;if(de){var n=yt,r=xt;n=(r&~(1<<32-ot(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=jr++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=Uh++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},Hh={readContext:Ze,useCallback:yu,useContext:Ze,useEffect:Ki,useImperativeHandle:xu,useInsertionEffect:gu,useLayoutEffect:bu,useMemo:wu,useReducer:wo,useRef:hu,useState:function(){return wo(_r)},useDebugValue:Yi,useDeferredValue:function(e){var t=et();return ku(t,xe.memoizedState,e)},useTransition:function(){var e=wo(_r)[0],t=et().memoizedState;return[e,t]},useMutableSource:lu,useSyncExternalStore:du,useId:Su,unstable_isNewReconciler:!1},Wh={readContext:Ze,useCallback:yu,useContext:Ze,useEffect:Ki,useImperativeHandle:xu,useInsertionEffect:gu,useLayoutEffect:bu,useMemo:wu,useReducer:ko,useRef:hu,useState:function(){return ko(_r)},useDebugValue:Yi,useDeferredValue:function(e){var t=et();return xe===null?t.memoizedState=e:ku(t,xe.memoizedState,e)},useTransition:function(){var e=ko(_r)[0],t=et().memoizedState;return[e,t]},useMutableSource:lu,useSyncExternalStore:du,useId:Su,unstable_isNewReconciler:!1};function rt(e,t){if(e&&e.defaultProps){t=me({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function ri(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:me({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var ba={isMounted:function(e){return(e=e._reactInternals)?fn(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=De(),s=Vt(e),a=wt(r,s);a.payload=t,n!=null&&(a.callback=n),t=$t(e,a,s),t!==null&&(it(t,e,s,r),Ps(t,e,s))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=De(),s=Vt(e),a=wt(r,s);a.tag=1,a.payload=t,n!=null&&(a.callback=n),t=$t(e,a,s),t!==null&&(it(t,e,s,r),Ps(t,e,s))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=De(),r=Vt(e),s=wt(n,r);s.tag=2,t!=null&&(s.callback=t),t=$t(e,s,r),t!==null&&(it(t,e,r,n),Ps(t,e,r))}};function Fd(e,t,n,r,s,a,o){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!zr(n,r)||!zr(s,a):!0}function Mu(e,t,n){var r=!1,s=Qt,a=t.contextType;return typeof a=="object"&&a!==null?a=Ze(a):(s=Oe(t)?on:Ae.current,r=t.contextTypes,a=(r=r!=null)?Fn(e,s):Qt),t=new t(n,a),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=ba,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=s,e.__reactInternalMemoizedMaskedChildContext=a),t}function Od(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&ba.enqueueReplaceState(t,t.state,null)}function si(e,t,n,r){var s=e.stateNode;s.props=n,s.state=e.memoizedState,s.refs={},$i(e);var a=t.contextType;typeof a=="object"&&a!==null?s.context=Ze(a):(a=Oe(t)?on:Ae.current,s.context=Fn(e,a)),s.state=e.memoizedState,a=t.getDerivedStateFromProps,typeof a=="function"&&(ri(e,t,a,n),s.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof s.getSnapshotBeforeUpdate=="function"||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(t=s.state,typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount(),t!==s.state&&ba.enqueueReplaceState(s,s.state,null),ta(e,n,s,r),s.state=e.memoizedState),typeof s.componentDidMount=="function"&&(e.flags|=4194308)}function $n(e,t){try{var n="",r=t;do n+=km(r),r=r.return;while(r);var s=n}catch(a){s=`
Error generating stack: `+a.message+`
`+a.stack}return{value:e,source:t,stack:s,digest:null}}function So(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function ai(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}var Qh=typeof WeakMap=="function"?WeakMap:Map;function Lu(e,t,n){n=wt(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){oa||(oa=!0,hi=r),ai(e,t)},n}function Ru(e,t,n){n=wt(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var s=t.value;n.payload=function(){return r(s)},n.callback=function(){ai(e,t)}}var a=e.stateNode;return a!==null&&typeof a.componentDidCatch=="function"&&(n.callback=function(){ai(e,t),typeof r!="function"&&(qt===null?qt=new Set([this]):qt.add(this));var o=t.stack;this.componentDidCatch(t.value,{componentStack:o!==null?o:""})}),n}function Ud(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Qh;var s=new Set;r.set(t,s)}else s=r.get(t),s===void 0&&(s=new Set,r.set(t,s));s.has(n)||(s.add(n),e=i0.bind(null,e,t,n),t.then(e,e))}function Bd(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function $d(e,t,n,r,s){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=wt(-1,1),t.tag=2,$t(n,t,1))),n.lanes|=1),e):(e.flags|=65536,e.lanes=s,e)}var Gh=Et.ReactCurrentOwner,_e=!1;function Pe(e,t,n,r){t.child=e===null?su(t,null,n,r):Un(t,e.child,n,r)}function qd(e,t,n,r,s){n=n.render;var a=t.ref;return In(t,s),r=Qi(e,t,n,r,a,s),n=Gi(),e!==null&&!_e?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,Ct(e,t,s)):(de&&n&&Ii(t),t.flags|=1,Pe(e,t,r,s),t.child)}function Vd(e,t,n,r,s){if(e===null){var a=n.type;return typeof a=="function"&&!sl(a)&&a.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=a,zu(e,t,a,r,s)):(e=Os(n.type,null,r,t,t.mode,s),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,(e.lanes&s)===0){var o=a.memoizedProps;if(n=n.compare,n=n!==null?n:zr,n(o,r)&&e.ref===t.ref)return Ct(e,t,s)}return t.flags|=1,e=Ht(a,r),e.ref=t.ref,e.return=t,t.child=e}function zu(e,t,n,r,s){if(e!==null){var a=e.memoizedProps;if(zr(a,r)&&e.ref===t.ref)if(_e=!1,t.pendingProps=r=a,(e.lanes&s)!==0)(e.flags&131072)!==0&&(_e=!0);else return t.lanes=e.lanes,Ct(e,t,s)}return oi(e,t,n,r,s)}function Au(e,t,n){var r=t.pendingProps,s=r.children,a=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},se(zn,Be),Be|=n;else{if((n&1073741824)===0)return e=a!==null?a.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,se(zn,Be),Be|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=a!==null?a.baseLanes:n,se(zn,Be),Be|=r}else a!==null?(r=a.baseLanes|n,t.memoizedState=null):r=n,se(zn,Be),Be|=r;return Pe(e,t,s,n),t.child}function Tu(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function oi(e,t,n,r,s){var a=Oe(n)?on:Ae.current;return a=Fn(t,a),In(t,s),n=Qi(e,t,n,r,a,s),r=Gi(),e!==null&&!_e?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~s,Ct(e,t,s)):(de&&r&&Ii(t),t.flags|=1,Pe(e,t,n,s),t.child)}function Hd(e,t,n,r,s){if(Oe(n)){var a=!0;Ys(t)}else a=!1;if(In(t,s),t.stateNode===null)js(e,t),Mu(t,n,r),si(t,n,r,s),r=!0;else if(e===null){var o=t.stateNode,i=t.memoizedProps;o.props=i;var l=o.context,d=n.contextType;typeof d=="object"&&d!==null?d=Ze(d):(d=Oe(n)?on:Ae.current,d=Fn(t,d));var p=n.getDerivedStateFromProps,h=typeof p=="function"||typeof o.getSnapshotBeforeUpdate=="function";h||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(i!==r||l!==d)&&Od(t,o,r,d),Pt=!1;var f=t.memoizedState;o.state=f,ta(t,r,o,s),l=t.memoizedState,i!==r||f!==l||Fe.current||Pt?(typeof p=="function"&&(ri(t,n,p,r),l=t.memoizedState),(i=Pt||Fd(t,n,i,r,f,l,d))?(h||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount=="function"&&(t.flags|=4194308)):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),o.props=r,o.state=l,o.context=d,r=i):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{o=t.stateNode,ou(e,t),i=t.memoizedProps,d=t.type===t.elementType?i:rt(t.type,i),o.props=d,h=t.pendingProps,f=o.context,l=n.contextType,typeof l=="object"&&l!==null?l=Ze(l):(l=Oe(n)?on:Ae.current,l=Fn(t,l));var w=n.getDerivedStateFromProps;(p=typeof w=="function"||typeof o.getSnapshotBeforeUpdate=="function")||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(i!==h||f!==l)&&Od(t,o,r,l),Pt=!1,f=t.memoizedState,o.state=f,ta(t,r,o,s);var v=t.memoizedState;i!==h||f!==v||Fe.current||Pt?(typeof w=="function"&&(ri(t,n,w,r),v=t.memoizedState),(d=Pt||Fd(t,n,d,r,f,v,l)||!1)?(p||typeof o.UNSAFE_componentWillUpdate!="function"&&typeof o.componentWillUpdate!="function"||(typeof o.componentWillUpdate=="function"&&o.componentWillUpdate(r,v,l),typeof o.UNSAFE_componentWillUpdate=="function"&&o.UNSAFE_componentWillUpdate(r,v,l)),typeof o.componentDidUpdate=="function"&&(t.flags|=4),typeof o.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof o.componentDidUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=v),o.props=r,o.state=v,o.context=l,r=d):(typeof o.componentDidUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return ii(e,t,n,r,a,s)}function ii(e,t,n,r,s,a){Tu(e,t);var o=(t.flags&128)!==0;if(!r&&!o)return s&&zd(t,n,!1),Ct(e,t,a);r=t.stateNode,Gh.current=t;var i=o&&typeof n.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&o?(t.child=Un(t,e.child,null,a),t.child=Un(t,null,i,a)):Pe(e,t,i,a),t.memoizedState=r.state,s&&zd(t,n,!0),t.child}function Pu(e){var t=e.stateNode;t.pendingContext?Rd(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Rd(e,t.context,!1),qi(e,t.containerInfo)}function Wd(e,t,n,r,s){return On(),_i(s),t.flags|=256,Pe(e,t,n,r),t.child}var li={dehydrated:null,treeContext:null,retryLane:0};function di(e){return{baseLanes:e,cachePool:null,transitions:null}}function Du(e,t,n){var r=t.pendingProps,s=pe.current,a=!1,o=(t.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(s&2)!==0),i?(a=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(s|=1),se(pe,s&1),e===null)return ti(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(o=r.children,e=r.fallback,a?(r=t.mode,a=t.child,o={mode:"hidden",children:o},(r&1)===0&&a!==null?(a.childLanes=0,a.pendingProps=o):a=ya(o,r,0,null),e=an(e,r,n,null),a.return=t,e.return=t,a.sibling=e,t.child=a,t.child.memoizedState=di(n),t.memoizedState=li,e):Xi(t,o));if(s=e.memoizedState,s!==null&&(i=s.dehydrated,i!==null))return Kh(e,t,o,r,i,s,n);if(a){a=r.fallback,o=t.mode,s=e.child,i=s.sibling;var l={mode:"hidden",children:r.children};return(o&1)===0&&t.child!==s?(r=t.child,r.childLanes=0,r.pendingProps=l,t.deletions=null):(r=Ht(s,l),r.subtreeFlags=s.subtreeFlags&14680064),i!==null?a=Ht(i,a):(a=an(a,o,n,null),a.flags|=2),a.return=t,r.return=t,r.sibling=a,t.child=r,r=a,a=t.child,o=e.child.memoizedState,o=o===null?di(n):{baseLanes:o.baseLanes|n,cachePool:null,transitions:o.transitions},a.memoizedState=o,a.childLanes=e.childLanes&~n,t.memoizedState=li,r}return a=e.child,e=a.sibling,r=Ht(a,{mode:"visible",children:r.children}),(t.mode&1)===0&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function Xi(e,t){return t=ya({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Ms(e,t,n,r){return r!==null&&_i(r),Un(t,e.child,null,n),e=Xi(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Kh(e,t,n,r,s,a,o){if(n)return t.flags&256?(t.flags&=-257,r=So(Error(P(422))),Ms(e,t,o,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(a=r.fallback,s=t.mode,r=ya({mode:"visible",children:r.children},s,0,null),a=an(a,s,o,null),a.flags|=2,r.return=t,a.return=t,r.sibling=a,t.child=r,(t.mode&1)!==0&&Un(t,e.child,null,o),t.child.memoizedState=di(o),t.memoizedState=li,a);if((t.mode&1)===0)return Ms(e,t,o,null);if(s.data==="$!"){if(r=s.nextSibling&&s.nextSibling.dataset,r)var i=r.dgst;return r=i,a=Error(P(419)),r=So(a,r,void 0),Ms(e,t,o,r)}if(i=(o&e.childLanes)!==0,_e||i){if(r=Se,r!==null){switch(o&-o){case 4:s=2;break;case 16:s=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:s=32;break;case 536870912:s=268435456;break;default:s=0}s=(s&(r.suspendedLanes|o))!==0?0:s,s!==0&&s!==a.retryLane&&(a.retryLane=s,Nt(e,s),it(r,e,s,-1))}return rl(),r=So(Error(P(421))),Ms(e,t,o,r)}return s.data==="$?"?(t.flags|=128,t.child=e.child,t=l0.bind(null,e),s._reactRetry=t,null):(e=a.treeContext,$e=Bt(s.nextSibling),qe=t,de=!0,at=null,e!==null&&(Ke[Ye++]=xt,Ke[Ye++]=yt,Ke[Ye++]=ln,xt=e.id,yt=e.overflow,ln=t),t=Xi(t,r.children),t.flags|=4096,t)}function Qd(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),ni(e.return,t,n)}function No(e,t,n,r,s){var a=e.memoizedState;a===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:s}:(a.isBackwards=t,a.rendering=null,a.renderingStartTime=0,a.last=r,a.tail=n,a.tailMode=s)}function Iu(e,t,n){var r=t.pendingProps,s=r.revealOrder,a=r.tail;if(Pe(e,t,r.children,n),r=pe.current,(r&2)!==0)r=r&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Qd(e,n,t);else if(e.tag===19)Qd(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(se(pe,r),(t.mode&1)===0)t.memoizedState=null;else switch(s){case"forwards":for(n=t.child,s=null;n!==null;)e=n.alternate,e!==null&&na(e)===null&&(s=n),n=n.sibling;n=s,n===null?(s=t.child,t.child=null):(s=n.sibling,n.sibling=null),No(t,!1,s,n,a);break;case"backwards":for(n=null,s=t.child,t.child=null;s!==null;){if(e=s.alternate,e!==null&&na(e)===null){t.child=s;break}e=s.sibling,s.sibling=n,n=s,s=e}No(t,!0,n,null,a);break;case"together":No(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function js(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Ct(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),cn|=t.lanes,(n&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(P(153));if(t.child!==null){for(e=t.child,n=Ht(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=Ht(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Yh(e,t,n){switch(t.tag){case 3:Pu(t),On();break;case 5:iu(t);break;case 1:Oe(t.type)&&Ys(t);break;case 4:qi(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,s=t.memoizedProps.value;se(Zs,r._currentValue),r._currentValue=s;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(se(pe,pe.current&1),t.flags|=128,null):(n&t.child.childLanes)!==0?Du(e,t,n):(se(pe,pe.current&1),e=Ct(e,t,n),e!==null?e.sibling:null);se(pe,pe.current&1);break;case 19:if(r=(n&t.childLanes)!==0,(e.flags&128)!==0){if(r)return Iu(e,t,n);t.flags|=128}if(s=t.memoizedState,s!==null&&(s.rendering=null,s.tail=null,s.lastEffect=null),se(pe,pe.current),r)break;return null;case 22:case 23:return t.lanes=0,Au(e,t,n)}return Ct(e,t,n)}var ju,ci,_u,Fu;ju=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}};ci=function(){};_u=function(e,t,n,r){var s=e.memoizedProps;if(s!==r){e=t.stateNode,rn(mt.current);var a=null;switch(n){case"input":s=To(e,s),r=To(e,r),a=[];break;case"select":s=me({},s,{value:void 0}),r=me({},r,{value:void 0}),a=[];break;case"textarea":s=Io(e,s),r=Io(e,r),a=[];break;default:typeof s.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=Gs)}_o(n,r);var o;n=null;for(d in s)if(!r.hasOwnProperty(d)&&s.hasOwnProperty(d)&&s[d]!=null)if(d==="style"){var i=s[d];for(o in i)i.hasOwnProperty(o)&&(n||(n={}),n[o]="")}else d!=="dangerouslySetInnerHTML"&&d!=="children"&&d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&d!=="autoFocus"&&(Sr.hasOwnProperty(d)?a||(a=[]):(a=a||[]).push(d,null));for(d in r){var l=r[d];if(i=s?.[d],r.hasOwnProperty(d)&&l!==i&&(l!=null||i!=null))if(d==="style")if(i){for(o in i)!i.hasOwnProperty(o)||l&&l.hasOwnProperty(o)||(n||(n={}),n[o]="");for(o in l)l.hasOwnProperty(o)&&i[o]!==l[o]&&(n||(n={}),n[o]=l[o])}else n||(a||(a=[]),a.push(d,n)),n=l;else d==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,i=i?i.__html:void 0,l!=null&&i!==l&&(a=a||[]).push(d,l)):d==="children"?typeof l!="string"&&typeof l!="number"||(a=a||[]).push(d,""+l):d!=="suppressContentEditableWarning"&&d!=="suppressHydrationWarning"&&(Sr.hasOwnProperty(d)?(l!=null&&d==="onScroll"&&ae("scroll",e),a||i===l||(a=[])):(a=a||[]).push(d,l))}n&&(a=a||[]).push("style",n);var d=a;(t.updateQueue=d)&&(t.flags|=4)}};Fu=function(e,t,n,r){n!==r&&(t.flags|=4)};function ir(e,t){if(!de)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Re(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags&14680064,r|=s.flags&14680064,s.return=e,s=s.sibling;else for(s=e.child;s!==null;)n|=s.lanes|s.childLanes,r|=s.subtreeFlags,r|=s.flags,s.return=e,s=s.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Xh(e,t,n){var r=t.pendingProps;switch(ji(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Re(t),null;case 1:return Oe(t.type)&&Ks(),Re(t),null;case 3:return r=t.stateNode,Bn(),oe(Fe),oe(Ae),Hi(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(Cs(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,at!==null&&(vi(at),at=null))),ci(e,t),Re(t),null;case 5:Vi(t);var s=rn(Ir.current);if(n=t.type,e!==null&&t.stateNode!=null)_u(e,t,n,r,s),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(P(166));return Re(t),null}if(e=rn(mt.current),Cs(t)){r=t.stateNode,n=t.type;var a=t.memoizedProps;switch(r[pt]=t,r[Pr]=a,e=(t.mode&1)!==0,n){case"dialog":ae("cancel",r),ae("close",r);break;case"iframe":case"object":case"embed":ae("load",r);break;case"video":case"audio":for(s=0;s<fr.length;s++)ae(fr[s],r);break;case"source":ae("error",r);break;case"img":case"image":case"link":ae("error",r),ae("load",r);break;case"details":ae("toggle",r);break;case"input":td(r,a),ae("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!a.multiple},ae("invalid",r);break;case"textarea":rd(r,a),ae("invalid",r)}_o(n,a),s=null;for(var o in a)if(a.hasOwnProperty(o)){var i=a[o];o==="children"?typeof i=="string"?r.textContent!==i&&(a.suppressHydrationWarning!==!0&&Ns(r.textContent,i,e),s=["children",i]):typeof i=="number"&&r.textContent!==""+i&&(a.suppressHydrationWarning!==!0&&Ns(r.textContent,i,e),s=["children",""+i]):Sr.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&ae("scroll",r)}switch(n){case"input":ps(r),nd(r,a,!0);break;case"textarea":ps(r),sd(r);break;case"select":case"option":break;default:typeof a.onClick=="function"&&(r.onclick=Gs)}r=s,t.updateQueue=r,r!==null&&(t.flags|=4)}else{o=s.nodeType===9?s:s.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=pc(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=o.createElement(n,{is:r.is}):(e=o.createElement(n),n==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,n),e[pt]=t,e[Pr]=r,ju(e,t,!1,!1),t.stateNode=e;e:{switch(o=Fo(n,r),n){case"dialog":ae("cancel",e),ae("close",e),s=r;break;case"iframe":case"object":case"embed":ae("load",e),s=r;break;case"video":case"audio":for(s=0;s<fr.length;s++)ae(fr[s],e);s=r;break;case"source":ae("error",e),s=r;break;case"img":case"image":case"link":ae("error",e),ae("load",e),s=r;break;case"details":ae("toggle",e),s=r;break;case"input":td(e,r),s=To(e,r),ae("invalid",e);break;case"option":s=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},s=me({},r,{value:void 0}),ae("invalid",e);break;case"textarea":rd(e,r),s=Io(e,r),ae("invalid",e);break;default:s=r}_o(n,s),i=s;for(a in i)if(i.hasOwnProperty(a)){var l=i[a];a==="style"?hc(e,l):a==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&fc(e,l)):a==="children"?typeof l=="string"?(n!=="textarea"||l!=="")&&Nr(e,l):typeof l=="number"&&Nr(e,""+l):a!=="suppressContentEditableWarning"&&a!=="suppressHydrationWarning"&&a!=="autoFocus"&&(Sr.hasOwnProperty(a)?l!=null&&a==="onScroll"&&ae("scroll",e):l!=null&&wi(e,a,l,o))}switch(n){case"input":ps(e),nd(e,r,!1);break;case"textarea":ps(e),sd(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Wt(r.value));break;case"select":e.multiple=!!r.multiple,a=r.value,a!=null?An(e,!!r.multiple,a,!1):r.defaultValue!=null&&An(e,!!r.multiple,r.defaultValue,!0);break;default:typeof s.onClick=="function"&&(e.onclick=Gs)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Re(t),null;case 6:if(e&&t.stateNode!=null)Fu(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(P(166));if(n=rn(Ir.current),rn(mt.current),Cs(t)){if(r=t.stateNode,n=t.memoizedProps,r[pt]=t,(a=r.nodeValue!==n)&&(e=qe,e!==null))switch(e.tag){case 3:Ns(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Ns(r.nodeValue,n,(e.mode&1)!==0)}a&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[pt]=t,t.stateNode=r}return Re(t),null;case 13:if(oe(pe),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(de&&$e!==null&&(t.mode&1)!==0&&(t.flags&128)===0)nu(),On(),t.flags|=98560,a=!1;else if(a=Cs(t),r!==null&&r.dehydrated!==null){if(e===null){if(!a)throw Error(P(318));if(a=t.memoizedState,a=a!==null?a.dehydrated:null,!a)throw Error(P(317));a[pt]=t}else On(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Re(t),a=!1}else at!==null&&(vi(at),at=null),a=!0;if(!a)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=n,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(pe.current&1)!==0?ye===0&&(ye=3):rl())),t.updateQueue!==null&&(t.flags|=4),Re(t),null);case 4:return Bn(),ci(e,t),e===null&&Ar(t.stateNode.containerInfo),Re(t),null;case 10:return Ui(t.type._context),Re(t),null;case 17:return Oe(t.type)&&Ks(),Re(t),null;case 19:if(oe(pe),a=t.memoizedState,a===null)return Re(t),null;if(r=(t.flags&128)!==0,o=a.rendering,o===null)if(r)ir(a,!1);else{if(ye!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(o=na(e),o!==null){for(t.flags|=128,ir(a,!1),r=o.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n,n=t.child;n!==null;)a=n,e=r,a.flags&=14680066,o=a.alternate,o===null?(a.childLanes=0,a.lanes=e,a.child=null,a.subtreeFlags=0,a.memoizedProps=null,a.memoizedState=null,a.updateQueue=null,a.dependencies=null,a.stateNode=null):(a.childLanes=o.childLanes,a.lanes=o.lanes,a.child=o.child,a.subtreeFlags=0,a.deletions=null,a.memoizedProps=o.memoizedProps,a.memoizedState=o.memoizedState,a.updateQueue=o.updateQueue,a.type=o.type,e=o.dependencies,a.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return se(pe,pe.current&1|2),t.child}e=e.sibling}a.tail!==null&&be()>qn&&(t.flags|=128,r=!0,ir(a,!1),t.lanes=4194304)}else{if(!r)if(e=na(o),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),ir(a,!0),a.tail===null&&a.tailMode==="hidden"&&!o.alternate&&!de)return Re(t),null}else 2*be()-a.renderingStartTime>qn&&n!==1073741824&&(t.flags|=128,r=!0,ir(a,!1),t.lanes=4194304);a.isBackwards?(o.sibling=t.child,t.child=o):(n=a.last,n!==null?n.sibling=o:t.child=o,a.last=o)}return a.tail!==null?(t=a.tail,a.rendering=t,a.tail=t.sibling,a.renderingStartTime=be(),t.sibling=null,n=pe.current,se(pe,r?n&1|2:n&1),t):(Re(t),null);case 22:case 23:return nl(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&(t.mode&1)!==0?(Be&1073741824)!==0&&(Re(t),t.subtreeFlags&6&&(t.flags|=8192)):Re(t),null;case 24:return null;case 25:return null}throw Error(P(156,t.tag))}function Jh(e,t){switch(ji(t),t.tag){case 1:return Oe(t.type)&&Ks(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Bn(),oe(Fe),oe(Ae),Hi(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return Vi(t),null;case 13:if(oe(pe),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(P(340));On()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return oe(pe),null;case 4:return Bn(),null;case 10:return Ui(t.type._context),null;case 22:case 23:return nl(),null;case 24:return null;default:return null}}var Ls=!1,ze=!1,Zh=typeof WeakSet=="function"?WeakSet:Set,U=null;function Rn(e,t){var n=e.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){he(e,t,r)}else n.current=null}function ui(e,t,n){try{n()}catch(r){he(e,t,r)}}var Gd=!1;function e0(e,t){if(Go=Hs,e=qc(),Di(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var s=r.anchorOffset,a=r.focusNode;r=r.focusOffset;try{n.nodeType,a.nodeType}catch{n=null;break e}var o=0,i=-1,l=-1,d=0,p=0,h=e,f=null;t:for(;;){for(var w;h!==n||s!==0&&h.nodeType!==3||(i=o+s),h!==a||r!==0&&h.nodeType!==3||(l=o+r),h.nodeType===3&&(o+=h.nodeValue.length),(w=h.firstChild)!==null;)f=h,h=w;for(;;){if(h===e)break t;if(f===n&&++d===s&&(i=o),f===a&&++p===r&&(l=o),(w=h.nextSibling)!==null)break;h=f,f=h.parentNode}h=w}n=i===-1||l===-1?null:{start:i,end:l}}else n=null}n=n||{start:0,end:0}}else n=null;for(Ko={focusedElem:e,selectionRange:n},Hs=!1,U=t;U!==null;)if(t=U,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,U=e;else for(;U!==null;){t=U;try{var v=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(v!==null){var x=v.memoizedProps,k=v.memoizedState,u=t.stateNode,c=u.getSnapshotBeforeUpdate(t.elementType===t.type?x:rt(t.type,x),k);u.__reactInternalSnapshotBeforeUpdate=c}break;case 3:var m=t.stateNode.containerInfo;m.nodeType===1?m.textContent="":m.nodeType===9&&m.documentElement&&m.removeChild(m.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(P(163))}}catch(g){he(t,t.return,g)}if(e=t.sibling,e!==null){e.return=t.return,U=e;break}U=t.return}return v=Gd,Gd=!1,v}function yr(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var s=r=r.next;do{if((s.tag&e)===e){var a=s.destroy;s.destroy=void 0,a!==void 0&&ui(t,n,a)}s=s.next}while(s!==r)}}function va(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function pi(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t=="function"?t(e):t.current=e}}function Ou(e){var t=e.alternate;t!==null&&(e.alternate=null,Ou(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[pt],delete t[Pr],delete t[Jo],delete t[jh],delete t[_h])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Uu(e){return e.tag===5||e.tag===3||e.tag===4}function Kd(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Uu(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function fi(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=Gs));else if(r!==4&&(e=e.child,e!==null))for(fi(e,t,n),e=e.sibling;e!==null;)fi(e,t,n),e=e.sibling}function mi(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(mi(e,t,n),e=e.sibling;e!==null;)mi(e,t,n),e=e.sibling}var Ne=null,st=!1;function At(e,t,n){for(n=n.child;n!==null;)Bu(e,t,n),n=n.sibling}function Bu(e,t,n){if(ft&&typeof ft.onCommitFiberUnmount=="function")try{ft.onCommitFiberUnmount(ca,n)}catch{}switch(n.tag){case 5:ze||Rn(n,t);case 6:var r=Ne,s=st;Ne=null,At(e,t,n),Ne=r,st=s,Ne!==null&&(st?(e=Ne,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):Ne.removeChild(n.stateNode));break;case 18:Ne!==null&&(st?(e=Ne,n=n.stateNode,e.nodeType===8?bo(e.parentNode,n):e.nodeType===1&&bo(e,n),Lr(e)):bo(Ne,n.stateNode));break;case 4:r=Ne,s=st,Ne=n.stateNode.containerInfo,st=!0,At(e,t,n),Ne=r,st=s;break;case 0:case 11:case 14:case 15:if(!ze&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){s=r=r.next;do{var a=s,o=a.destroy;a=a.tag,o!==void 0&&((a&2)!==0||(a&4)!==0)&&ui(n,t,o),s=s.next}while(s!==r)}At(e,t,n);break;case 1:if(!ze&&(Rn(n,t),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(i){he(n,t,i)}At(e,t,n);break;case 21:At(e,t,n);break;case 22:n.mode&1?(ze=(r=ze)||n.memoizedState!==null,At(e,t,n),ze=r):At(e,t,n);break;default:At(e,t,n)}}function Yd(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new Zh),t.forEach(function(r){var s=d0.bind(null,e,r);n.has(r)||(n.add(r),r.then(s,s))})}}function nt(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var s=n[r];try{var a=e,o=t,i=o;e:for(;i!==null;){switch(i.tag){case 5:Ne=i.stateNode,st=!1;break e;case 3:Ne=i.stateNode.containerInfo,st=!0;break e;case 4:Ne=i.stateNode.containerInfo,st=!0;break e}i=i.return}if(Ne===null)throw Error(P(160));Bu(a,o,s),Ne=null,st=!1;var l=s.alternate;l!==null&&(l.return=null),s.return=null}catch(d){he(s,t,d)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)$u(t,e),t=t.sibling}function $u(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(nt(t,e),ct(e),r&4){try{yr(3,e,e.return),va(3,e)}catch(x){he(e,e.return,x)}try{yr(5,e,e.return)}catch(x){he(e,e.return,x)}}break;case 1:nt(t,e),ct(e),r&512&&n!==null&&Rn(n,n.return);break;case 5:if(nt(t,e),ct(e),r&512&&n!==null&&Rn(n,n.return),e.flags&32){var s=e.stateNode;try{Nr(s,"")}catch(x){he(e,e.return,x)}}if(r&4&&(s=e.stateNode,s!=null)){var a=e.memoizedProps,o=n!==null?n.memoizedProps:a,i=e.type,l=e.updateQueue;if(e.updateQueue=null,l!==null)try{i==="input"&&a.type==="radio"&&a.name!=null&&cc(s,a),Fo(i,o);var d=Fo(i,a);for(o=0;o<l.length;o+=2){var p=l[o],h=l[o+1];p==="style"?hc(s,h):p==="dangerouslySetInnerHTML"?fc(s,h):p==="children"?Nr(s,h):wi(s,p,h,d)}switch(i){case"input":Po(s,a);break;case"textarea":uc(s,a);break;case"select":var f=s._wrapperState.wasMultiple;s._wrapperState.wasMultiple=!!a.multiple;var w=a.value;w!=null?An(s,!!a.multiple,w,!1):f!==!!a.multiple&&(a.defaultValue!=null?An(s,!!a.multiple,a.defaultValue,!0):An(s,!!a.multiple,a.multiple?[]:"",!1))}s[Pr]=a}catch(x){he(e,e.return,x)}}break;case 6:if(nt(t,e),ct(e),r&4){if(e.stateNode===null)throw Error(P(162));s=e.stateNode,a=e.memoizedProps;try{s.nodeValue=a}catch(x){he(e,e.return,x)}}break;case 3:if(nt(t,e),ct(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{Lr(t.containerInfo)}catch(x){he(e,e.return,x)}break;case 4:nt(t,e),ct(e);break;case 13:nt(t,e),ct(e),s=e.child,s.flags&8192&&(a=s.memoizedState!==null,s.stateNode.isHidden=a,!a||s.alternate!==null&&s.alternate.memoizedState!==null||(el=be())),r&4&&Yd(e);break;case 22:if(p=n!==null&&n.memoizedState!==null,e.mode&1?(ze=(d=ze)||p,nt(t,e),ze=d):nt(t,e),ct(e),r&8192){if(d=e.memoizedState!==null,(e.stateNode.isHidden=d)&&!p&&(e.mode&1)!==0)for(U=e,p=e.child;p!==null;){for(h=U=p;U!==null;){switch(f=U,w=f.child,f.tag){case 0:case 11:case 14:case 15:yr(4,f,f.return);break;case 1:Rn(f,f.return);var v=f.stateNode;if(typeof v.componentWillUnmount=="function"){r=f,n=f.return;try{t=r,v.props=t.memoizedProps,v.state=t.memoizedState,v.componentWillUnmount()}catch(x){he(r,n,x)}}break;case 5:Rn(f,f.return);break;case 22:if(f.memoizedState!==null){Jd(h);continue}}w!==null?(w.return=f,U=w):Jd(h)}p=p.sibling}e:for(p=null,h=e;;){if(h.tag===5){if(p===null){p=h;try{s=h.stateNode,d?(a=s.style,typeof a.setProperty=="function"?a.setProperty("display","none","important"):a.display="none"):(i=h.stateNode,l=h.memoizedProps.style,o=l!=null&&l.hasOwnProperty("display")?l.display:null,i.style.display=mc("display",o))}catch(x){he(e,e.return,x)}}}else if(h.tag===6){if(p===null)try{h.stateNode.nodeValue=d?"":h.memoizedProps}catch(x){he(e,e.return,x)}}else if((h.tag!==22&&h.tag!==23||h.memoizedState===null||h===e)&&h.child!==null){h.child.return=h,h=h.child;continue}if(h===e)break e;for(;h.sibling===null;){if(h.return===null||h.return===e)break e;p===h&&(p=null),h=h.return}p===h&&(p=null),h.sibling.return=h.return,h=h.sibling}}break;case 19:nt(t,e),ct(e),r&4&&Yd(e);break;case 21:break;default:nt(t,e),ct(e)}}function ct(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(Uu(n)){var r=n;break e}n=n.return}throw Error(P(160))}switch(r.tag){case 5:var s=r.stateNode;r.flags&32&&(Nr(s,""),r.flags&=-33);var a=Kd(e);mi(e,a,s);break;case 3:case 4:var o=r.stateNode.containerInfo,i=Kd(e);fi(e,i,o);break;default:throw Error(P(161))}}catch(l){he(e,e.return,l)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function t0(e,t,n){U=e,qu(e,t,n)}function qu(e,t,n){for(var r=(e.mode&1)!==0;U!==null;){var s=U,a=s.child;if(s.tag===22&&r){var o=s.memoizedState!==null||Ls;if(!o){var i=s.alternate,l=i!==null&&i.memoizedState!==null||ze;i=Ls;var d=ze;if(Ls=o,(ze=l)&&!d)for(U=s;U!==null;)o=U,l=o.child,o.tag===22&&o.memoizedState!==null?Zd(s):l!==null?(l.return=o,U=l):Zd(s);for(;a!==null;)U=a,qu(a,t,n),a=a.sibling;U=s,Ls=i,ze=d}Xd(e,t,n)}else(s.subtreeFlags&8772)!==0&&a!==null?(a.return=s,U=a):Xd(e,t,n)}}function Xd(e){for(;U!==null;){var t=U;if((t.flags&8772)!==0){var n=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:ze||va(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!ze)if(n===null)r.componentDidMount();else{var s=t.elementType===t.type?n.memoizedProps:rt(t.type,n.memoizedProps);r.componentDidUpdate(s,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var a=t.updateQueue;a!==null&&Id(t,a,r);break;case 3:var o=t.updateQueue;if(o!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}Id(t,o,n)}break;case 5:var i=t.stateNode;if(n===null&&t.flags&4){n=i;var l=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&n.focus();break;case"img":l.src&&(n.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var d=t.alternate;if(d!==null){var p=d.memoizedState;if(p!==null){var h=p.dehydrated;h!==null&&Lr(h)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(P(163))}ze||t.flags&512&&pi(t)}catch(f){he(t,t.return,f)}}if(t===e){U=null;break}if(n=t.sibling,n!==null){n.return=t.return,U=n;break}U=t.return}}function Jd(e){for(;U!==null;){var t=U;if(t===e){U=null;break}var n=t.sibling;if(n!==null){n.return=t.return,U=n;break}U=t.return}}function Zd(e){for(;U!==null;){var t=U;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{va(4,t)}catch(l){he(t,n,l)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var s=t.return;try{r.componentDidMount()}catch(l){he(t,s,l)}}var a=t.return;try{pi(t)}catch(l){he(t,a,l)}break;case 5:var o=t.return;try{pi(t)}catch(l){he(t,o,l)}}}catch(l){he(t,t.return,l)}if(t===e){U=null;break}var i=t.sibling;if(i!==null){i.return=t.return,U=i;break}U=t.return}}var n0=Math.ceil,aa=Et.ReactCurrentDispatcher,Ji=Et.ReactCurrentOwner,Je=Et.ReactCurrentBatchConfig,J=0,Se=null,ve=null,Ce=0,Be=0,zn=Kt(0),ye=0,Or=null,cn=0,xa=0,Zi=0,wr=null,je=null,el=0,qn=1/0,bt=null,oa=!1,hi=null,qt=null,Rs=!1,_t=null,ia=0,kr=0,gi=null,_s=-1,Fs=0;function De(){return(J&6)!==0?be():_s!==-1?_s:_s=be()}function Vt(e){return(e.mode&1)===0?1:(J&2)!==0&&Ce!==0?Ce&-Ce:Oh.transition!==null?(Fs===0&&(Fs=Mc()),Fs):(e=Z,e!==0||(e=window.event,e=e===void 0?16:Dc(e.type)),e)}function it(e,t,n,r){if(50<kr)throw kr=0,gi=null,Error(P(185));Ur(e,n,r),((J&2)===0||e!==Se)&&(e===Se&&((J&2)===0&&(xa|=n),ye===4&&It(e,Ce)),Ue(e,r),n===1&&J===0&&(t.mode&1)===0&&(qn=be()+500,ha&&Yt()))}function Ue(e,t){var n=e.callbackNode;Bm(e,t);var r=Vs(e,e===Se?Ce:0);if(r===0)n!==null&&id(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&id(n),t===1)e.tag===0?Fh(ec.bind(null,e)):Zc(ec.bind(null,e)),Dh(function(){(J&6)===0&&Yt()}),n=null;else{switch(Lc(r)){case 1:n=Ei;break;case 4:n=Cc;break;case 16:n=qs;break;case 536870912:n=Ec;break;default:n=qs}n=Xu(n,Vu.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function Vu(e,t){if(_s=-1,Fs=0,(J&6)!==0)throw Error(P(327));var n=e.callbackNode;if(jn()&&e.callbackNode!==n)return null;var r=Vs(e,e===Se?Ce:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||t)t=la(e,r);else{t=r;var s=J;J|=2;var a=Wu();(Se!==e||Ce!==t)&&(bt=null,qn=be()+500,sn(e,t));do try{a0();break}catch(i){Hu(e,i)}while(!0);Oi(),aa.current=a,J=s,ve!==null?t=0:(Se=null,Ce=0,t=ye)}if(t!==0){if(t===2&&(s=qo(e),s!==0&&(r=s,t=bi(e,s))),t===1)throw n=Or,sn(e,0),It(e,r),Ue(e,be()),n;if(t===6)It(e,r);else{if(s=e.current.alternate,(r&30)===0&&!r0(s)&&(t=la(e,r),t===2&&(a=qo(e),a!==0&&(r=a,t=bi(e,a))),t===1))throw n=Or,sn(e,0),It(e,r),Ue(e,be()),n;switch(e.finishedWork=s,e.finishedLanes=r,t){case 0:case 1:throw Error(P(345));case 2:en(e,je,bt);break;case 3:if(It(e,r),(r&130023424)===r&&(t=el+500-be(),10<t)){if(Vs(e,0)!==0)break;if(s=e.suspendedLanes,(s&r)!==r){De(),e.pingedLanes|=e.suspendedLanes&s;break}e.timeoutHandle=Xo(en.bind(null,e,je,bt),t);break}en(e,je,bt);break;case 4:if(It(e,r),(r&4194240)===r)break;for(t=e.eventTimes,s=-1;0<r;){var o=31-ot(r);a=1<<o,o=t[o],o>s&&(s=o),r&=~a}if(r=s,r=be()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*n0(r/1960))-r,10<r){e.timeoutHandle=Xo(en.bind(null,e,je,bt),r);break}en(e,je,bt);break;case 5:en(e,je,bt);break;default:throw Error(P(329))}}}return Ue(e,be()),e.callbackNode===n?Vu.bind(null,e):null}function bi(e,t){var n=wr;return e.current.memoizedState.isDehydrated&&(sn(e,t).flags|=256),e=la(e,t),e!==2&&(t=je,je=n,t!==null&&vi(t)),e}function vi(e){je===null?je=e:je.push.apply(je,e)}function r0(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var s=n[r],a=s.getSnapshot;s=s.value;try{if(!lt(a(),s))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function It(e,t){for(t&=~Zi,t&=~xa,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-ot(t),r=1<<n;e[n]=-1,t&=~r}}function ec(e){if((J&6)!==0)throw Error(P(327));jn();var t=Vs(e,0);if((t&1)===0)return Ue(e,be()),null;var n=la(e,t);if(e.tag!==0&&n===2){var r=qo(e);r!==0&&(t=r,n=bi(e,r))}if(n===1)throw n=Or,sn(e,0),It(e,t),Ue(e,be()),n;if(n===6)throw Error(P(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,en(e,je,bt),Ue(e,be()),null}function tl(e,t){var n=J;J|=1;try{return e(t)}finally{J=n,J===0&&(qn=be()+500,ha&&Yt())}}function un(e){_t!==null&&_t.tag===0&&(J&6)===0&&jn();var t=J;J|=1;var n=Je.transition,r=Z;try{if(Je.transition=null,Z=1,e)return e()}finally{Z=r,Je.transition=n,J=t,(J&6)===0&&Yt()}}function nl(){Be=zn.current,oe(zn)}function sn(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,Ph(n)),ve!==null)for(n=ve.return;n!==null;){var r=n;switch(ji(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&Ks();break;case 3:Bn(),oe(Fe),oe(Ae),Hi();break;case 5:Vi(r);break;case 4:Bn();break;case 13:oe(pe);break;case 19:oe(pe);break;case 10:Ui(r.type._context);break;case 22:case 23:nl()}n=n.return}if(Se=e,ve=e=Ht(e.current,null),Ce=Be=t,ye=0,Or=null,Zi=xa=cn=0,je=wr=null,nn!==null){for(t=0;t<nn.length;t++)if(n=nn[t],r=n.interleaved,r!==null){n.interleaved=null;var s=r.next,a=n.pending;if(a!==null){var o=a.next;a.next=s,r.next=o}n.pending=r}nn=null}return e}function Hu(e,t){do{var n=ve;try{if(Oi(),Ds.current=sa,ra){for(var r=fe.memoizedState;r!==null;){var s=r.queue;s!==null&&(s.pending=null),r=r.next}ra=!1}if(dn=0,ke=xe=fe=null,xr=!1,jr=0,Ji.current=null,n===null||n.return===null){ye=1,Or=t,ve=null;break}e:{var a=e,o=n.return,i=n,l=t;if(t=Ce,i.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var d=l,p=i,h=p.tag;if((p.mode&1)===0&&(h===0||h===11||h===15)){var f=p.alternate;f?(p.updateQueue=f.updateQueue,p.memoizedState=f.memoizedState,p.lanes=f.lanes):(p.updateQueue=null,p.memoizedState=null)}var w=Bd(o);if(w!==null){w.flags&=-257,$d(w,o,i,a,t),w.mode&1&&Ud(a,d,t),t=w,l=d;var v=t.updateQueue;if(v===null){var x=new Set;x.add(l),t.updateQueue=x}else v.add(l);break e}else{if((t&1)===0){Ud(a,d,t),rl();break e}l=Error(P(426))}}else if(de&&i.mode&1){var k=Bd(o);if(k!==null){(k.flags&65536)===0&&(k.flags|=256),$d(k,o,i,a,t),_i($n(l,i));break e}}a=l=$n(l,i),ye!==4&&(ye=2),wr===null?wr=[a]:wr.push(a),a=o;do{switch(a.tag){case 3:a.flags|=65536,t&=-t,a.lanes|=t;var u=Lu(a,l,t);Dd(a,u);break e;case 1:i=l;var c=a.type,m=a.stateNode;if((a.flags&128)===0&&(typeof c.getDerivedStateFromError=="function"||m!==null&&typeof m.componentDidCatch=="function"&&(qt===null||!qt.has(m)))){a.flags|=65536,t&=-t,a.lanes|=t;var g=Ru(a,i,t);Dd(a,g);break e}}a=a.return}while(a!==null)}Gu(n)}catch(b){t=b,ve===n&&n!==null&&(ve=n=n.return);continue}break}while(!0)}function Wu(){var e=aa.current;return aa.current=sa,e===null?sa:e}function rl(){(ye===0||ye===3||ye===2)&&(ye=4),Se===null||(cn&268435455)===0&&(xa&268435455)===0||It(Se,Ce)}function la(e,t){var n=J;J|=2;var r=Wu();(Se!==e||Ce!==t)&&(bt=null,sn(e,t));do try{s0();break}catch(s){Hu(e,s)}while(!0);if(Oi(),J=n,aa.current=r,ve!==null)throw Error(P(261));return Se=null,Ce=0,ye}function s0(){for(;ve!==null;)Qu(ve)}function a0(){for(;ve!==null&&!Tm();)Qu(ve)}function Qu(e){var t=Yu(e.alternate,e,Be);e.memoizedProps=e.pendingProps,t===null?Gu(e):ve=t,Ji.current=null}function Gu(e){var t=e;do{var n=t.alternate;if(e=t.return,(t.flags&32768)===0){if(n=Xh(n,t,Be),n!==null){ve=n;return}}else{if(n=Jh(n,t),n!==null){n.flags&=32767,ve=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ye=6,ve=null;return}}if(t=t.sibling,t!==null){ve=t;return}ve=t=e}while(t!==null);ye===0&&(ye=5)}function en(e,t,n){var r=Z,s=Je.transition;try{Je.transition=null,Z=1,o0(e,t,n,r)}finally{Je.transition=s,Z=r}return null}function o0(e,t,n,r){do jn();while(_t!==null);if((J&6)!==0)throw Error(P(327));n=e.finishedWork;var s=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(P(177));e.callbackNode=null,e.callbackPriority=0;var a=n.lanes|n.childLanes;if($m(e,a),e===Se&&(ve=Se=null,Ce=0),(n.subtreeFlags&2064)===0&&(n.flags&2064)===0||Rs||(Rs=!0,Xu(qs,function(){return jn(),null})),a=(n.flags&15990)!==0,(n.subtreeFlags&15990)!==0||a){a=Je.transition,Je.transition=null;var o=Z;Z=1;var i=J;J|=4,Ji.current=null,e0(e,n),$u(n,e),Lh(Ko),Hs=!!Go,Ko=Go=null,e.current=n,t0(n,e,s),Pm(),J=i,Z=o,Je.transition=a}else e.current=n;if(Rs&&(Rs=!1,_t=e,ia=s),a=e.pendingLanes,a===0&&(qt=null),jm(n.stateNode,r),Ue(e,be()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)s=t[n],r(s.value,{componentStack:s.stack,digest:s.digest});if(oa)throw oa=!1,e=hi,hi=null,e;return(ia&1)!==0&&e.tag!==0&&jn(),a=e.pendingLanes,(a&1)!==0?e===gi?kr++:(kr=0,gi=e):kr=0,Yt(),null}function jn(){if(_t!==null){var e=Lc(ia),t=Je.transition,n=Z;try{if(Je.transition=null,Z=16>e?16:e,_t===null)var r=!1;else{if(e=_t,_t=null,ia=0,(J&6)!==0)throw Error(P(331));var s=J;for(J|=4,U=e.current;U!==null;){var a=U,o=a.child;if((U.flags&16)!==0){var i=a.deletions;if(i!==null){for(var l=0;l<i.length;l++){var d=i[l];for(U=d;U!==null;){var p=U;switch(p.tag){case 0:case 11:case 15:yr(8,p,a)}var h=p.child;if(h!==null)h.return=p,U=h;else for(;U!==null;){p=U;var f=p.sibling,w=p.return;if(Ou(p),p===d){U=null;break}if(f!==null){f.return=w,U=f;break}U=w}}}var v=a.alternate;if(v!==null){var x=v.child;if(x!==null){v.child=null;do{var k=x.sibling;x.sibling=null,x=k}while(x!==null)}}U=a}}if((a.subtreeFlags&2064)!==0&&o!==null)o.return=a,U=o;else e:for(;U!==null;){if(a=U,(a.flags&2048)!==0)switch(a.tag){case 0:case 11:case 15:yr(9,a,a.return)}var u=a.sibling;if(u!==null){u.return=a.return,U=u;break e}U=a.return}}var c=e.current;for(U=c;U!==null;){o=U;var m=o.child;if((o.subtreeFlags&2064)!==0&&m!==null)m.return=o,U=m;else e:for(o=c;U!==null;){if(i=U,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:va(9,i)}}catch(b){he(i,i.return,b)}if(i===o){U=null;break e}var g=i.sibling;if(g!==null){g.return=i.return,U=g;break e}U=i.return}}if(J=s,Yt(),ft&&typeof ft.onPostCommitFiberRoot=="function")try{ft.onPostCommitFiberRoot(ca,e)}catch{}r=!0}return r}finally{Z=n,Je.transition=t}}return!1}function tc(e,t,n){t=$n(n,t),t=Lu(e,t,1),e=$t(e,t,1),t=De(),e!==null&&(Ur(e,1,t),Ue(e,t))}function he(e,t,n){if(e.tag===3)tc(e,e,n);else for(;t!==null;){if(t.tag===3){tc(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(qt===null||!qt.has(r))){e=$n(n,e),e=Ru(t,e,1),t=$t(t,e,1),e=De(),t!==null&&(Ur(t,1,e),Ue(t,e));break}}t=t.return}}function i0(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=De(),e.pingedLanes|=e.suspendedLanes&n,Se===e&&(Ce&n)===n&&(ye===4||ye===3&&(Ce&130023424)===Ce&&500>be()-el?sn(e,0):Zi|=n),Ue(e,t)}function Ku(e,t){t===0&&((e.mode&1)===0?t=1:(t=hs,hs<<=1,(hs&130023424)===0&&(hs=4194304)));var n=De();e=Nt(e,t),e!==null&&(Ur(e,t,n),Ue(e,n))}function l0(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),Ku(e,n)}function d0(e,t){var n=0;switch(e.tag){case 13:var r=e.stateNode,s=e.memoizedState;s!==null&&(n=s.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(P(314))}r!==null&&r.delete(t),Ku(e,n)}var Yu;Yu=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||Fe.current)_e=!0;else{if((e.lanes&n)===0&&(t.flags&128)===0)return _e=!1,Yh(e,t,n);_e=(e.flags&131072)!==0}else _e=!1,de&&(t.flags&1048576)!==0&&eu(t,Js,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;js(e,t),e=t.pendingProps;var s=Fn(t,Ae.current);In(t,n),s=Qi(null,t,r,e,s,n);var a=Gi();return t.flags|=1,typeof s=="object"&&s!==null&&typeof s.render=="function"&&s.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Oe(r)?(a=!0,Ys(t)):a=!1,t.memoizedState=s.state!==null&&s.state!==void 0?s.state:null,$i(t),s.updater=ba,t.stateNode=s,s._reactInternals=t,si(t,r,e,n),t=ii(null,t,r,!0,a,n)):(t.tag=0,de&&a&&Ii(t),Pe(null,t,s,n),t=t.child),t;case 16:r=t.elementType;e:{switch(js(e,t),e=t.pendingProps,s=r._init,r=s(r._payload),t.type=r,s=t.tag=u0(r),e=rt(r,e),s){case 0:t=oi(null,t,r,e,n);break e;case 1:t=Hd(null,t,r,e,n);break e;case 11:t=qd(null,t,r,e,n);break e;case 14:t=Vd(null,t,r,rt(r.type,e),n);break e}throw Error(P(306,r,""))}return t;case 0:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:rt(r,s),oi(e,t,r,s,n);case 1:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:rt(r,s),Hd(e,t,r,s,n);case 3:e:{if(Pu(t),e===null)throw Error(P(387));r=t.pendingProps,a=t.memoizedState,s=a.element,ou(e,t),ta(t,r,null,n);var o=t.memoizedState;if(r=o.element,a.isDehydrated)if(a={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){s=$n(Error(P(423)),t),t=Wd(e,t,r,n,s);break e}else if(r!==s){s=$n(Error(P(424)),t),t=Wd(e,t,r,n,s);break e}else for($e=Bt(t.stateNode.containerInfo.firstChild),qe=t,de=!0,at=null,n=su(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(On(),r===s){t=Ct(e,t,n);break e}Pe(e,t,r,n)}t=t.child}return t;case 5:return iu(t),e===null&&ti(t),r=t.type,s=t.pendingProps,a=e!==null?e.memoizedProps:null,o=s.children,Yo(r,s)?o=null:a!==null&&Yo(r,a)&&(t.flags|=32),Tu(e,t),Pe(e,t,o,n),t.child;case 6:return e===null&&ti(t),null;case 13:return Du(e,t,n);case 4:return qi(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=Un(t,null,r,n):Pe(e,t,r,n),t.child;case 11:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:rt(r,s),qd(e,t,r,s,n);case 7:return Pe(e,t,t.pendingProps,n),t.child;case 8:return Pe(e,t,t.pendingProps.children,n),t.child;case 12:return Pe(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,s=t.pendingProps,a=t.memoizedProps,o=s.value,se(Zs,r._currentValue),r._currentValue=o,a!==null)if(lt(a.value,o)){if(a.children===s.children&&!Fe.current){t=Ct(e,t,n);break e}}else for(a=t.child,a!==null&&(a.return=t);a!==null;){var i=a.dependencies;if(i!==null){o=a.child;for(var l=i.firstContext;l!==null;){if(l.context===r){if(a.tag===1){l=wt(-1,n&-n),l.tag=2;var d=a.updateQueue;if(d!==null){d=d.shared;var p=d.pending;p===null?l.next=l:(l.next=p.next,p.next=l),d.pending=l}}a.lanes|=n,l=a.alternate,l!==null&&(l.lanes|=n),ni(a.return,n,t),i.lanes|=n;break}l=l.next}}else if(a.tag===10)o=a.type===t.type?null:a.child;else if(a.tag===18){if(o=a.return,o===null)throw Error(P(341));o.lanes|=n,i=o.alternate,i!==null&&(i.lanes|=n),ni(o,n,t),o=a.sibling}else o=a.child;if(o!==null)o.return=a;else for(o=a;o!==null;){if(o===t){o=null;break}if(a=o.sibling,a!==null){a.return=o.return,o=a;break}o=o.return}a=o}Pe(e,t,s.children,n),t=t.child}return t;case 9:return s=t.type,r=t.pendingProps.children,In(t,n),s=Ze(s),r=r(s),t.flags|=1,Pe(e,t,r,n),t.child;case 14:return r=t.type,s=rt(r,t.pendingProps),s=rt(r.type,s),Vd(e,t,r,s,n);case 15:return zu(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,s=t.pendingProps,s=t.elementType===r?s:rt(r,s),js(e,t),t.tag=1,Oe(r)?(e=!0,Ys(t)):e=!1,In(t,n),Mu(t,r,s),si(t,r,s,n),ii(null,t,r,!0,e,n);case 19:return Iu(e,t,n);case 22:return Au(e,t,n)}throw Error(P(156,t.tag))};function Xu(e,t){return Nc(e,t)}function c0(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Xe(e,t,n,r){return new c0(e,t,n,r)}function sl(e){return e=e.prototype,!(!e||!e.isReactComponent)}function u0(e){if(typeof e=="function")return sl(e)?1:0;if(e!=null){if(e=e.$$typeof,e===Si)return 11;if(e===Ni)return 14}return 2}function Ht(e,t){var n=e.alternate;return n===null?(n=Xe(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function Os(e,t,n,r,s,a){var o=2;if(r=e,typeof e=="function")sl(e)&&(o=1);else if(typeof e=="string")o=5;else e:switch(e){case yn:return an(n.children,s,a,t);case ki:o=8,s|=8;break;case Lo:return e=Xe(12,n,t,s|2),e.elementType=Lo,e.lanes=a,e;case Ro:return e=Xe(13,n,t,s),e.elementType=Ro,e.lanes=a,e;case zo:return e=Xe(19,n,t,s),e.elementType=zo,e.lanes=a,e;case ic:return ya(n,s,a,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case ac:o=10;break e;case oc:o=9;break e;case Si:o=11;break e;case Ni:o=14;break e;case Tt:o=16,r=null;break e}throw Error(P(130,e==null?e:typeof e,""))}return t=Xe(o,n,t,s),t.elementType=e,t.type=r,t.lanes=a,t}function an(e,t,n,r){return e=Xe(7,e,r,t),e.lanes=n,e}function ya(e,t,n,r){return e=Xe(22,e,r,t),e.elementType=ic,e.lanes=n,e.stateNode={isHidden:!1},e}function Co(e,t,n){return e=Xe(6,e,null,t),e.lanes=n,e}function Eo(e,t,n){return t=Xe(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function p0(e,t,n,r,s){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=lo(0),this.expirationTimes=lo(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=lo(0),this.identifierPrefix=r,this.onRecoverableError=s,this.mutableSourceEagerHydrationData=null}function al(e,t,n,r,s,a,o,i,l){return e=new p0(e,t,n,i,l),t===1?(t=1,a===!0&&(t|=8)):t=0,a=Xe(3,null,null,t),e.current=a,a.stateNode=e,a.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},$i(a),e}function f0(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:xn,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function Ju(e){if(!e)return Qt;e=e._reactInternals;e:{if(fn(e)!==e||e.tag!==1)throw Error(P(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Oe(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(P(171))}if(e.tag===1){var n=e.type;if(Oe(n))return Jc(e,n,t)}return t}function Zu(e,t,n,r,s,a,o,i,l){return e=al(n,r,!0,e,s,a,o,i,l),e.context=Ju(null),n=e.current,r=De(),s=Vt(n),a=wt(r,s),a.callback=t??null,$t(n,a,s),e.current.lanes=s,Ur(e,s,r),Ue(e,r),e}function wa(e,t,n,r){var s=t.current,a=De(),o=Vt(s);return n=Ju(n),t.context===null?t.context=n:t.pendingContext=n,t=wt(a,o),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=$t(s,t,o),e!==null&&(it(e,s,o,a),Ps(e,s,o)),o}function da(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function nc(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function ol(e,t){nc(e,t),(e=e.alternate)&&nc(e,t)}function m0(){return null}var ep=typeof reportError=="function"?reportError:function(e){console.error(e)};function il(e){this._internalRoot=e}ka.prototype.render=il.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(P(409));wa(e,t,null,null)};ka.prototype.unmount=il.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;un(function(){wa(null,e,null,null)}),t[St]=null}};function ka(e){this._internalRoot=e}ka.prototype.unstable_scheduleHydration=function(e){if(e){var t=Ac();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Dt.length&&t!==0&&t<Dt[n].priority;n++);Dt.splice(n,0,e),n===0&&Pc(e)}};function ll(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Sa(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function rc(){}function h0(e,t,n,r,s){if(s){if(typeof r=="function"){var a=r;r=function(){var d=da(o);a.call(d)}}var o=Zu(t,r,e,0,null,!1,!1,"",rc);return e._reactRootContainer=o,e[St]=o.current,Ar(e.nodeType===8?e.parentNode:e),un(),o}for(;s=e.lastChild;)e.removeChild(s);if(typeof r=="function"){var i=r;r=function(){var d=da(l);i.call(d)}}var l=al(e,0,!1,null,null,!1,!1,"",rc);return e._reactRootContainer=l,e[St]=l.current,Ar(e.nodeType===8?e.parentNode:e),un(function(){wa(t,l,n,r)}),l}function Na(e,t,n,r,s){var a=n._reactRootContainer;if(a){var o=a;if(typeof s=="function"){var i=s;s=function(){var l=da(o);i.call(l)}}wa(t,o,e,s)}else o=h0(n,t,e,s,r);return da(o)}Rc=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=pr(t.pendingLanes);n!==0&&(Mi(t,n|1),Ue(t,be()),(J&6)===0&&(qn=be()+500,Yt()))}break;case 13:un(function(){var r=Nt(e,1);if(r!==null){var s=De();it(r,e,1,s)}}),ol(e,1)}};Li=function(e){if(e.tag===13){var t=Nt(e,134217728);if(t!==null){var n=De();it(t,e,134217728,n)}ol(e,134217728)}};zc=function(e){if(e.tag===13){var t=Vt(e),n=Nt(e,t);if(n!==null){var r=De();it(n,e,t,r)}ol(e,t)}};Ac=function(){return Z};Tc=function(e,t){var n=Z;try{return Z=e,t()}finally{Z=n}};Uo=function(e,t,n){switch(t){case"input":if(Po(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var s=ma(r);if(!s)throw Error(P(90));dc(r),Po(r,s)}}}break;case"textarea":uc(e,n);break;case"select":t=n.value,t!=null&&An(e,!!n.multiple,t,!1)}};vc=tl;xc=un;var g0={usingClientEntryPoint:!1,Events:[$r,Nn,ma,gc,bc,tl]},lr={findFiberByHostInstance:tn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},b0={bundleType:lr.bundleType,version:lr.version,rendererPackageName:lr.rendererPackageName,rendererConfig:lr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Et.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=kc(e),e===null?null:e.stateNode},findFiberByHostInstance:lr.findFiberByHostInstance||m0,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(dr=__REACT_DEVTOOLS_GLOBAL_HOOK__,!dr.isDisabled&&dr.supportsFiber))try{ca=dr.inject(b0),ft=dr}catch{}var dr;We.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=g0;We.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!ll(t))throw Error(P(200));return f0(e,t,null,n)};We.createRoot=function(e,t){if(!ll(e))throw Error(P(299));var n=!1,r="",s=ep;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(s=t.onRecoverableError)),t=al(e,1,!1,null,null,n,!1,r,s),e[St]=t.current,Ar(e.nodeType===8?e.parentNode:e),new il(t)};We.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(P(188)):(e=Object.keys(e).join(","),Error(P(268,e)));return e=kc(t),e=e===null?null:e.stateNode,e};We.flushSync=function(e){return un(e)};We.hydrate=function(e,t,n){if(!Sa(t))throw Error(P(200));return Na(null,e,t,!0,n)};We.hydrateRoot=function(e,t,n){if(!ll(e))throw Error(P(405));var r=n!=null&&n.hydratedSources||null,s=!1,a="",o=ep;if(n!=null&&(n.unstable_strictMode===!0&&(s=!0),n.identifierPrefix!==void 0&&(a=n.identifierPrefix),n.onRecoverableError!==void 0&&(o=n.onRecoverableError)),t=Zu(t,null,e,1,n??null,s,!1,a,o),e[St]=t.current,Ar(e),r)for(e=0;e<r.length;e++)n=r[e],s=n._getVersion,s=s(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,s]:t.mutableSourceEagerHydrationData.push(n,s);return new ka(t)};We.render=function(e,t,n){if(!Sa(t))throw Error(P(200));return Na(null,e,t,!1,n)};We.unmountComponentAtNode=function(e){if(!Sa(e))throw Error(P(40));return e._reactRootContainer?(un(function(){Na(null,null,e,!1,function(){e._reactRootContainer=null,e[St]=null})}),!0):!1};We.unstable_batchedUpdates=tl;We.unstable_renderSubtreeIntoContainer=function(e,t,n,r){if(!Sa(n))throw Error(P(200));if(e==null||e._reactInternals===void 0)throw Error(P(38));return Na(e,t,n,!1,r)};We.version="18.3.1-next-f1338f8080-20240426"});var sp=Xt((c1,rp)=>{"use strict";E();function np(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(np)}catch(e){console.error(e)}}np(),rp.exports=tp()});var op=Xt(dl=>{"use strict";E();var ap=sp();dl.createRoot=ap.createRoot,dl.hydrateRoot=ap.hydrateRoot;var p1});var v0,x0,E=Zf(()=>{v0=El(Ga(),1),x0=El(op(),1);globalThis.React=v0;globalThis.ReactDOM=x0});E();var ip=`/* Self-hosted suite fonts \u2014 Inter Tight \xB7 JetBrains Mono \xB7 Domine, all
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
`;var lp=`/**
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
`;var dp=`/**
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
`;var cp=`/* DrawnQurve: its layout, and its four lane colours. Everything else comes from the suite's tokens and components. */

/* The lanes' colours are the piece's own. Each is at least 3:1 against the canvas, and each lane has its own dash. */
:root { --dq-lane-1: #3a4060; --dq-lane-2: #c4624a; --dq-lane-3: #4a7a55; --dq-lane-4: #6b4f7c; }
:root[data-theme="dark"] { --dq-lane-1: #4a90e2; --dq-lane-2: #e8a838; --dq-lane-3: #5cb85c; --dq-lane-4: #b888d4; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --dq-lane-1: #4a90e2; --dq-lane-2: #e8a838; --dq-lane-3: #5cb85c; --dq-lane-4: #b888d4; }
}

main.mtf-body { max-width: 100rem; }
.dq { display: grid; gap: var(--es-gap); font-size: 0.875rem; }
.dq p { margin: 0; }
.dq-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--es-gap); }
.dq-bar-end { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }

.dq-main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(320px, 25rem); gap: var(--es-gap); align-items: start; }
.dq-draw { display: grid; gap: var(--es-gap); position: sticky; top: 76px; }
.dq-canvas { position: relative; height: clamp(260px, calc(100vh - 376px), 900px); overflow: hidden; border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md); background: var(--es-bg-raised);
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.dq-readout { position: absolute; z-index: 5; pointer-events: none; display: grid; line-height: 1; text-shadow: 0 0 6px var(--es-bg-raised), 0 0 6px var(--es-bg-raised); }
.dq-readout b { font: 600 2rem/1 var(--es-font-mono); }
.dq-readout span { font-size: 0.75rem; color: var(--es-fg-2); }
.dq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: var(--es-gap) 20px; }
.dq-grid > div { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; align-content: start; }
.dq-grid > div > :has(> .es-slider) { flex: 1 1 100%; order: 1; }
.dq-picks { display: flex; flex-wrap: wrap; gap: 6px; }

.dq-side { display: grid; gap: var(--es-gap); grid-template-columns: minmax(0, 1fr); }
.dq-lanes, .dq-panel { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
.dq-panel h3 { font-size: 0.875rem; }
.dq-lane, .dq-curve { gap: 8px; padding-block: 4px; }
:is(.dq-lane-name, .dq-curve-open) { flex: 1; display: flex; align-items: center; gap: 10px; min-height: 40px; min-width: 0; padding: 0; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
:is(.dq-lane-name, .dq-curve-open):focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
:is(.dq-lane-name, .dq-curve-open) > span:not(.es-num) { flex: 1; min-width: 0; display: grid; }
:is(.dq-lane-name, .dq-curve-open) svg { flex: none; }
:is(.dq-lane-name, .dq-curve-open) small { font-size: 0.75rem; font-weight: 400; color: var(--es-fg-muted); overflow-wrap: anywhere; }
.dq-lane-name .es-num { flex: none; min-width: 3.2em; text-align: right; }
.dq-ring { justify-self: center; }
.dq-ring svg { display: block; max-width: 100%; height: auto; }
.dq-setnum { width: 5.5em; }
.dq-savename { flex: 1 1 14rem; display: flex; }
.dq-savename input { flex: 1; }
.dq-own { display: grid; gap: 12px; padding-top: 14px; border-top: 1px solid var(--es-border); }
.dq-help { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px 16px; margin: 12px 0 16px; }
.dq-help dt { font-weight: 600; }
.dq-help dd { margin: 0; color: var(--es-fg-2); }

/* The panel keeps to itself beside the canvas, so the canvas stays in view while a setting is changed. */
@media (min-width: 901px) and (min-height: 600px) {
  .dq-side { max-height: calc(100vh - 210px); overflow-y: auto; overscroll-behavior: contain; padding: 4px; margin: -4px; }
}
@media (max-width: 900px) {
  .dq-main { grid-template-columns: minmax(0, 1fr); }
  .dq-draw { position: static; }
  .dq-canvas { height: clamp(240px, 46vh, 560px); }
}
@media (max-width: 560px) {
  .dq-bar-end { margin-left: 0; }
  .dq-help { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .dq-help dd { margin-bottom: 10px; }
}
@media (pointer: coarse) { :is(.dq-lane-name, .dq-curve-open) { min-height: 44px; } }
`;E();E();var fl="enkerli.prefs.v1",Ea="enkerli.theme",cl="enkerli:prefs",Wr=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),pp=Object.freeze(Object.fromEntries(Object.entries(Wr).map(([e,t])=>[e,t[0]]))),Hr=()=>{try{return globalThis.localStorage??null}catch{return null}},Vr=null,Ma=null;function ml(){try{let e=Hr();if(!e)return Vr?{...Vr}:{};let t=e.getItem(fl),n=t?JSON.parse(t):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return Vr?{...Vr}:{}}}function fp(e){Vr={...e};try{Hr()?.setItem(fl,JSON.stringify(e))}catch{}}function mp(){try{let e=Hr(),t=e?e.getItem(Ea):Ma;return t==="light"||t==="dark"?t:null}catch{return Ma}}function N0(e){Ma=e==="light"||e==="dark"?e:null;try{Ma?Hr()?.setItem(Ea,e):Hr()?.removeItem(Ea)}catch{}}var ul=(()=>{try{let e=new URLSearchParams(globalThis.location?.search??"").get("theme");return e==="light"||e==="dark"?e:null}catch{return null}})(),hl=(e,t)=>Wr[e]?.includes(t)??!1;function ht(){let e=ml(),t={...pp};for(let r of Object.keys(Wr))hl(r,e[r])&&(t[r]=e[r]);let n=mp();return n&&(t.colorScheme=n),ul&&(t.colorScheme=ul),t}function La(e={}){let t=ml(),n={};for(let[s,a]of Object.entries(e))hl(s,a)&&(t[s]=a,n[s]=a);"colorScheme"in n&&(ul=null,N0(n.colorScheme)),fp(t);let r=ht();return pl(r),gp(n),r}function hp(){return La({...pp})}function C0(){let e=ml();if(hl("colorScheme",e.colorScheme))return!1;let t=mp();return t?(e.colorScheme=t,fp(e),!0):!1}var E0=e=>{try{return!!globalThis.matchMedia?.(e).matches}catch{return!1}};function Qr(e=ht()){return e.colorScheme==="light"||e.colorScheme==="dark"?e.colorScheme:E0("(prefers-color-scheme: dark)")?"dark":"light"}function Ca(e,t,n){n==null?e.removeAttribute(t):e.setAttribute(t,n)}function pl(e=ht(),t=globalThis.document?.documentElement){t&&(Ca(t,"data-theme",e.colorScheme==="light"||e.colorScheme==="dark"?e.colorScheme:null),Ca(t,"data-es-text-size",e.textSize==="system"?null:e.textSize),Ca(t,"data-es-spacing",e.spacing==="comfortable"?null:e.spacing),Ca(t,"data-es-motion",e.motion==="system"?null:e.motion))}function gp(e){try{globalThis.dispatchEvent?.(new CustomEvent(cl,{detail:{...e}}))}catch{}}var up=!1;function bp(){C0(),pl(),!(up||typeof globalThis.addEventListener!="function")&&(up=!0,globalThis.addEventListener("storage",e=>{e.key!==fl&&e.key!==Ea&&e.key!==null||(pl(),gp(ht()))}))}function vp(e){let t=()=>e(ht());return globalThis.addEventListener?.(cl,t),()=>globalThis.removeEventListener?.(cl,t)}function Ra(){bp()}E();E();E();var xp=`/**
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
`,yp={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};E();E();var M0="mtilt:first-sounds:seen",wp="mtilt:first-sounds:nudge-closed",L0=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,kp=()=>{try{return globalThis.localStorage??null}catch{return null}};function R0(e,t=kp()){if(!e||!/^https?:$/.test(e.protocol)||!L0.test(e.hostname))return null;let n=e.pathname.indexOf("/apps/");if(n<0||e.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(t?.getItem(M0)||t?.getItem(wp))return null}catch{}return e.pathname.slice(0,n)+"/apps/first-sounds/"}function Sp(e,{location:t=globalThis.location,store:n=kp()}={}){let r=R0(t,n);if(!r||!e||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let a=document.createElement("a");a.className="es-btn es-small",a.href=r,a.textContent="New here? First sounds",a.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let o=document.createElement("button");return o.type="button",o.className="es-btn es-small",o.textContent="\xD7",o.setAttribute("aria-label","Hide the First sounds link"),o.addEventListener("click",()=>{try{n?.setItem(wp,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(a,o),e.appendChild(s),s}var z0={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},Np={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},A0=0,Ep='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',T0='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function X(e,t,n){let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.innerHTML=n),r}function Cp({label:e,kind:t,ports:n,selectedId:r,sysex:s,noneOption:a,onSelect:o}){let i=n.some(f=>f.id===r),l=n.length>0&&(a?i:!0),d=X("div","es-device-select");d.dataset.state=n.length?l?"connected":"available":"empty";let p=X("div","es-device-select-head");p.append(X("span","es-device-icon",Ep),Object.assign(X("span","es-device-name"),{textContent:e}));let h=X("span","es-device-status");if(h.append(X("span","es-device-led")),h.append(document.createTextNode(n.length&&l?s?"Connected \xB7 SysEx":"Connected":"None")),p.append(h),d.append(p),n.length){let f=X("select","es-control");f.setAttribute("aria-label",e);let w=(v,x)=>Object.assign(document.createElement("option"),{textContent:v,value:x});a&&f.append(w(a,""));for(let v of n)f.append(w(v.name,v.id));f.value=i?r:"",f.addEventListener("change",()=>o?.(f.value||null)),d.append(f)}else d.append(X("div","es-device-empty",`No ${t==="in"?"input":"output"} \u2014 connect a device`));return d}function P0(e,{onColorScheme:t,onSpacing:n}={}){let r=`es-display-panel-${e}`,s=X("div","pop-anchor es-display"),a=X("button","es-btn es-small es-display-toggle");a.id="display-toggle",a.type="button",a.setAttribute("aria-expanded","false"),a.setAttribute("aria-controls",r),a.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let o=X("div","es-popover es-prefs");o.id=r,o.hidden=!0,o.setAttribute("role","group"),o.setAttribute("aria-labelledby",`${r}-title`);let i=X("div","pop-head"),l=X("span","es-eyebrow es-prefs-title");l.id=`${r}-title`,l.textContent="Display and play",i.append(l),o.append(i);let d={};for(let[m,g]of Object.entries(Wr)){let b=z0[m],N=X("fieldset","es-prefs-field"),S=X("legend","es-prefs-legend");S.textContent=b.legend,N.append(S);let L=X("div","es-prefs-choices");d[m]={};for(let F of g){let T=X("label","es-prefs-choice"),_=X("input");_.type="radio",_.name=`es-pref-${m}-${e}`,_.value=F,_.addEventListener("change",()=>{_.checked&&(La({[m]:F}),w(),m==="colorScheme"&&t?.(Qr()),m==="spacing"&&n?.(F))});let Q=X("span","es-prefs-choice-text");Q.textContent=b[F],T.append(_,Q),L.append(T),d[m][F]={input:_,text:Q}}if(N.append(L),Np[m]){let F=X("p","es-prefs-hint");F.id=`${r}-${m}-hint`,F.textContent=Np[m],N.setAttribute("aria-describedby",F.id),N.append(F)}o.append(N)}let p=X("div","es-prefs-foot"),h=X("p","es-prefs-note");h.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let f=X("button","es-btn es-small es-prefs-reset");f.type="button",f.textContent="Reset to System",f.addEventListener("click",()=>{let m=ht(),g=hp();w(),m.colorScheme!==g.colorScheme&&t?.(Qr()),m.spacing!==g.spacing&&n?.(g.spacing)}),p.append(h,f),o.append(p),s.append(a,o);function w(){let m=ht();for(let[b,N]of Object.entries(d))for(let[S,{input:L}]of Object.entries(N))L.checked=m[b]===S;let g=d.colorScheme.system.text;g.textContent=`System (${Qr({...m,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function v(){o.style.left="0",o.style.right="auto";let m=o.getBoundingClientRect?.(),g=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!m||!g||!m.width)return;let b=8,N=0;m.right>g-b&&(N=g-b-m.right),m.left+N<b&&(N=b-m.left),N&&(o.style.left=`${N}px`)}function x(){w(),o.hidden=!1,a.setAttribute("aria-expanded","true"),v()}function k({focus:m=!0}={}){o.hidden||(o.hidden=!0,a.setAttribute("aria-expanded","false"),m&&a.focus())}a.addEventListener("click",()=>o.hidden?x():k({focus:!1})),s.addEventListener("focusout",m=>{!o.hidden&&m.relatedTarget&&!s.contains(m.relatedTarget)&&k({focus:!1})});let u=vp(()=>w()),c=()=>{o.hidden||v()};return globalThis.addEventListener?.("resize",c),w(),{anchor:s,isOpen:()=>!o.hidden,open:x,close:k,sync:w,destroy(){u(),globalThis.removeEventListener?.("resize",c)}}}function Mp(e,t={}){let n={...t},r=++A0,s=X("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),e.appendChild(s),Sp(e);let a=null,o=()=>{a?.remove(),a=null},i=P0(r,{onColorScheme:f=>n.onThemeChange?.(f),onSpacing:f=>l(f)});s.append(i.anchor);function l(f,w=!1){let v=n.densityTarget;v&&(f==="compact"?v.classList.add("es-dense"):w||v.classList.remove("es-dense"))}l(ht().spacing,!0);let d=f=>{a&&!s.contains(f.target)&&o(),i.isOpen()&&!i.anchor.contains(f.target)&&i.close({focus:!1})},p=f=>{if(f.key==="Escape"&&(o(),i.isOpen())){let w=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:w})}};document.addEventListener("mousedown",d,!0),document.addEventListener("keydown",p);function h(){o();for(let f of[...s.children])f!==i.anchor&&f.remove();if(n.midi){let f=n.midi,w=f.inputs??null,v=f.outputs??null,x=(w?.length??0)+(v?.length??0),k=f.native?"connected":f.unavailable?"unavailable":x>0?"connected":"none",u=X("div","pop-anchor"),c=X("button","es-btn es-small midi-chip");c.id="midi-chip",c.dataset.state=k,c.title="MIDI devices",c.setAttribute("aria-haspopup","dialog"),c.setAttribute("aria-expanded","false"),c.innerHTML=`<span class="midi-led"></span>${Ep}${f.native?"MIDI \xB7 native":f.unavailable?"No Web MIDI":`MIDI \xB7 ${x}`}`,c.addEventListener("click",()=>{if(a){o(),c.setAttribute("aria-expanded","false");return}a=X("div","es-popover"),a.setAttribute("role","dialog"),a.setAttribute("aria-label","MIDI devices");let m=X("div","pop-head");m.append(X("span","es-eyebrow","MIDI Devices")),f.badge&&m.append(X("span","feat-badge standalone",f.badge)),a.append(m);let g=X("div","es-device-bar");if(f.native)g.append(X("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(f.unavailable){let N=X("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");N.style.borderColor="var(--es-danger)",g.append(N)}else w&&g.append(Cp({label:"MIDI In",kind:"in",ports:w,selectedId:f.selectedInId,sysex:f.sysex,onSelect:f.onSelectIn})),v&&g.append(Cp({label:"MIDI Out",kind:"out",ports:v,selectedId:f.selectedOutId,sysex:f.sysex,noneOption:f.noneOption,onSelect:f.onSelectOut}));a.append(g),u.append(a);let b=a.getBoundingClientRect?.();b&&b.left<8&&(a.style.right="auto",a.style.left="0"),c.setAttribute("aria-expanded","true")}),u.append(c),s.append(u)}if(n.library){let f=X("button","es-btn es-small");f.id="library-toggle",f.title="Your saved things",f.setAttribute("aria-haspopup","dialog"),f.innerHTML=`${T0}<span class="lib-word">Library</span>${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,f.addEventListener("click",()=>n.library.onToggle?.()),s.append(f)}if(n.build){let f=X("span","es-btn es-small es-build-chip");f.id="build-chip",f.title="Build id",f.setAttribute("aria-label",`Build ${n.build}`),f.style.cursor="default",f.style.pointerEvents="none",f.style.opacity="0.75",f.textContent=n.build,s.append(f)}}return h(),{root:s,update(f={}){n={...n,...f},h()},destroy(){i.destroy(),document.removeEventListener("mousedown",d,!0),document.removeEventListener("keydown",p),s.remove()}}}E();var T1=3600*1e3,P1=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function Lp(e=globalThis){return!!(e.__ENKERLI__&&typeof e.__ENKERLI__=="object"&&Object.keys(e.__ENKERLI__).length)||!!e.__ENKERLI_SHELL__}var D0=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),I0={play:"Play",study:"Study"},j0=`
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
`;function W(e,t,n){let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r}function _0(e){if(e.getElementById("mtf-styles"))return;let t=e.createElement("style");t.id="mtf-styles",t.textContent=xp+`
`+j0,e.head.appendChild(t)}function Rp(e={}){let t=globalThis.document,n={...D0[e.app]??{name:e.app,kind:"",side:"play",icon:e.app},...F0(e,["name","kind","side"])},r=e.shell??Lp();_0(t);try{Ra()}catch{}let s=W("div","mtf es-app");s.dataset.app=e.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let a=W("header","mtf-head es-shellbar"),o=W("div","brand"),i=W("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=yp[n.icon]??"";let l=W("div"),d=W("h1","nm",n.name);d.style.margin="0",l.append(d,W("div","k",[n.kind,I0[n.side]].filter(Boolean).join(" \xB7 "))),o.append(i,l);let p=W("div","mtf-current");p.setAttribute("aria-label","Now open");let h=W("span","mtf-cur-label"),f=W("span","mtf-dot");f.hidden=!0,f.title="Changed since you chose it",f.setAttribute("role","img"),f.setAttribute("aria-label","changed");let w=W("span","mtf-cur-detail");p.append(h,f,w);let v=W("div","mtf-slot"),x=W("div","mtf-cont");x.hidden=!0;let k=W("button","es-btn","Continue with\u2026");k.type="button",k.setAttribute("aria-haspopup","true"),k.setAttribute("aria-expanded","false");let u=W("div","mtf-menu");u.hidden=!0,u.setAttribute("role","group"),u.setAttribute("aria-label","Continue with another piece");let c=`mtf-menu-${e.app}`;u.id=c,k.setAttribute("aria-controls",c),x.append(k,u);let m=W("div","mtf-cluster");a.append(o,p,v,x,m);let g=W("div","mtf-status");g.setAttribute("role","group"),g.setAttribute("aria-label","Where sound and time come from");let b=W("main","mtf-body");b.id="mtf-body";let N=W("footer","mtf-foot"),S=W("p","mtf-msg");S.setAttribute("role","status"),S.setAttribute("aria-live","polite"),S.dataset.idle=e.idle??"";let L=W("div","mtf-actions");if(N.append(S,L),s.append(a,g,b,N),e.content)b.append(e.content);else for(let M of[...t.body.childNodes])M.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(M.tagName)||b.append(M);t.body.prepend(s);for(let M of b.querySelectorAll("h1"))M.closest(".mtf-keep-h1")||(M.setAttribute("role","heading"),M.setAttribute("aria-level","2"));let F=null;try{F=Mp(m,{midi:e.midi??null,library:e.library??null,densityTarget:s})}catch{}let T=[],_=M=>{u.hidden=!0,k.setAttribute("aria-expanded","false"),M&&k.focus()};k.addEventListener("click",()=>{if(!u.hidden)return _(!1);Q(),u.hidden=!1,k.setAttribute("aria-expanded","true"),u.querySelector("button:not(:disabled)")?.focus()}),u.addEventListener("keydown",M=>{let z=[...u.querySelectorAll("button:not(:disabled)")],D=z.indexOf(t.activeElement);M.key==="Escape"?(M.preventDefault(),_(!0)):M.key==="ArrowDown"?(M.preventDefault(),z[(D+1)%z.length]?.focus()):M.key==="ArrowUp"&&(M.preventDefault(),z[(D-1+z.length)%z.length]?.focus())}),t.addEventListener("mousedown",M=>{!u.hidden&&!x.contains(M.target)&&_(!1)},!0);function Q(){u.replaceChildren();for(let M of T){let z=typeof M.unavailable=="function"?M.unavailable():M.unavailable,D=W("button","es-btn");D.type="button";let y=r&&M.shellLabel?M.shellLabel:M.label;D.append(W("span",null,y));let C=z||(r?M.shellNote??M.note:M.note);C&&D.append(W("small",null,C)),D.disabled=!!z,D.addEventListener("click",async()=>{_(!0);try{let A=await M.run();A?.text&&j.confirm(A.text)}catch(A){j.say(A?.message||String(A))}}),u.append(D)}}let ee=-60,$=null,I=M=>M<=ee?"silent":`${M<-.5?"\u2212":""}${Math.abs(Math.round(M))} dB`;function H(){if(!$)return;let M=g.querySelector(".it[data-key=input]");M?M.after($):g.prepend($)}let j={root:s,head:a,slot:v,body:b,status:g,foot:N,shell:r,cluster:F,setCurrent({label:M="",detail:z="",changed:D=!1}={}){h.textContent=M,w.textContent=z,f.hidden=!D},setStatus(M={}){g.replaceChildren();for(let[z,D]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let y=M[z];if(y==null||y==="")continue;let C=typeof y=="string"?{text:y}:y,A=W(C.open?"button":"span","it");if(C.open&&(A.type="button",A.addEventListener("click",C.open)),C.on!=null){let V=W("span","led"+(C.on?" on":""));V.setAttribute("aria-hidden","true"),A.append(V)}(D||C.word)&&A.append(W("b",null,C.word??D)),A.append(W("span",null,C.text)),A.dataset.key=z,g.append(A)}H()},setLevel(M){if(M==null){$?.remove(),$=null;return}if(!$){$=W("span","it mtf-level"),$.setAttribute("role","meter"),$.setAttribute("aria-label","Input level"),$.setAttribute("aria-valuemin",String(ee)),$.setAttribute("aria-valuemax","0");let V=W("span","bar");V.setAttribute("aria-hidden","true"),V.append(W("span","rms"),W("span","pk")),$.append(W("b",null,"Level"),V,W("span","v")),H()}let z=Number.isFinite(M.peak)?Math.min(0,M.peak):ee,D=Number.isFinite(M.rms)?Math.min(z,M.rms):z,y=V=>`${Math.max(0,V-ee)/-ee*100}%`;$.querySelector(".rms").style.width=y(D),$.querySelector(".pk").style.left=y(z);let C=z>-.1;$.classList.toggle("clip",C);let A=C?"0 dB, clip":I(z);$.querySelector(".v").textContent=A,$.setAttribute("aria-valuenow",String(Math.max(ee,Math.round(z)))),$.setAttribute("aria-valuetext",z<=ee?"silent":`peak ${A}`)},setContinue(M=[]){T=M,x.hidden=!M.length,u.hidden||Q()},say(M){L.replaceChildren(),S.textContent="",S.textContent=M??""},confirm(M,z=[]){j.say(M);for(let D of z){let y=W("button","es-btn es-small",D.label);y.type="button",y.addEventListener("click",()=>{D.run(),D.once!==!1&&y.remove()}),L.append(y)}},arrival(M,z=[]){b.querySelector(".mtf-arrival")?.remove();let D=W("div","mtf-arrival");D.setAttribute("role","region"),D.setAttribute("aria-label","What arrived"),D.append(W("p",null,M));for(let C of z){let A=W("button","es-btn es-small",C.label);A.type="button",A.addEventListener("click",()=>{C.run?.(),C.close!==!1&&D.remove()}),D.append(A)}let y=W("button","es-btn es-small","Close");return y.type="button",y.addEventListener("click",()=>D.remove()),D.append(y),b.prepend(D),D}};return j}function F0(e,t){let n={};for(let r of t)e[r]!=null&&(n[r]=e[r]);return n}var Gr=null;function zp(){return Gr=Rp({app:"drawnqurve",shell:typeof window.__JUCE__<"u",idle:"Draw on the canvas: left to right is one loop, bottom to top is low to high."}),Gr}var Qe=e=>Gr?.say(e),Ap=e=>Gr?.setCurrent(e),Tp=e=>Gr?.cluster?.update(e);E();var O0=[{id:0,name:"1",color:"var(--dq-lane-1)",dash:"0"},{id:1,name:"2",color:"var(--dq-lane-2)",dash:"10 4"},{id:2,name:"3",color:"var(--dq-lane-3)",dash:"6 3 2 3"},{id:3,name:"4",color:"var(--dq-lane-4)",dash:"3 4"}],Pp=[{id:"ionian",name:"Ionian",mask:2741,family:"Diatonic"},{id:"dorian",name:"Dorian",mask:1709,family:"Diatonic"},{id:"phrygian",name:"Phrygian",mask:1451,family:"Diatonic"},{id:"lydian",name:"Lydian",mask:2773,family:"Diatonic"},{id:"mixolydian",name:"Mixolydian",mask:1717,family:"Diatonic"},{id:"aeolian",name:"Aeolian",mask:1453,family:"Diatonic"},{id:"locrian",name:"Locrian",mask:1387,family:"Diatonic"},{id:"pentMaj",name:"Major",mask:661,family:"Pentatonic"},{id:"suspended",name:"Suspended",mask:1189,family:"Pentatonic"},{id:"manGong",name:"Man Gong",mask:1321,family:"Pentatonic"},{id:"ritusen",name:"Ritusen",mask:677,family:"Pentatonic"},{id:"pentMin",name:"Minor",mask:1193,family:"Pentatonic"},{id:"jazzMinor",name:"Jazz Minor",mask:2733,family:"Jazz Minor"},{id:"dorianFlat2",name:"Dorian \u266D2",mask:1707,family:"Jazz Minor"},{id:"lydianAug",name:"Lydian Aug.",mask:2901,family:"Jazz Minor"},{id:"lydianDom",name:"Lydian Dom.",mask:1749,family:"Jazz Minor"},{id:"mixoFlat6",name:"Mixo. \u266D6",mask:1461,family:"Jazz Minor"},{id:"halfDim",name:"Half-Dim.",mask:1389,family:"Jazz Minor"},{id:"altered",name:"Altered",mask:1371,family:"Jazz Minor"},{id:"harmMinor",name:"Harmonic Minor",mask:2477,family:"Harm. Minor"},{id:"locrianNat6",name:"Locrian \u266E6",mask:1643,family:"Harm. Minor"},{id:"ionianSharp5",name:"Ionian \u266F5",mask:2869,family:"Harm. Minor"},{id:"ukrainianDor",name:"Ukrainian Dor.",mask:1741,family:"Harm. Minor"},{id:"phrygianDom",name:"Phrygian Dom.",mask:1459,family:"Harm. Minor"},{id:"lydianSharp2",name:"Lydian \u266F2",mask:2777,family:"Harm. Minor"},{id:"ultraLocrian",name:"Ultra Locrian",mask:859,family:"Harm. Minor"},{id:"chromatic",name:"Chromatic",mask:4095,family:"Symmetric"},{id:"wholeTone",name:"Whole Tone",mask:1365,family:"Symmetric"},{id:"dimWH",name:"Dim. WH",mask:2925,family:"Symmetric"},{id:"dimHW",name:"Dim. HW",mask:1755,family:"Symmetric"},{id:"augmented",name:"Augmented",mask:2457,family:"Symmetric"},{id:"bebopDom",name:"Dominant",mask:3765,family:"Bebop"},{id:"bebopMaj",name:"Major",mask:2997,family:"Bebop"},{id:"bebopMin",name:"Minor",mask:3501,family:"Bebop"},{id:"bebopMelMin",name:"Mel. Minor",mask:3757,family:"Bebop"},{id:"blues",name:"Blues",mask:1257,family:"Blues"},{id:"majBlues",name:"Major Blues",mask:669,family:"Blues"},{id:"chordMaj",name:"Major",mask:145,family:"Chordal"},{id:"chordMin",name:"Minor",mask:137,family:"Chordal"},{id:"chordDim",name:"Diminished",mask:73,family:"Chordal"},{id:"chordAug",name:"Augmented",mask:273,family:"Chordal"},{id:"chordSus2",name:"Sus 2",mask:133,family:"Chordal"},{id:"chordSus4",name:"Sus 4",mask:161,family:"Chordal"},{id:"chordMaj7",name:"Maj 7",mask:2193,family:"Chordal"},{id:"chordMin7",name:"Min 7",mask:1161,family:"Chordal"},{id:"chordDom7",name:"Dom 7",mask:1169,family:"Chordal"},{id:"chordHalfDim7",name:"Half-Dim 7",mask:1097,family:"Chordal"},{id:"chordDim7",name:"Dim 7",mask:585,family:"Chordal"}],za=["C","C\u266F","D","D\u266F","E","F","F\u266F","G","G\u266F","A","A\u266F","B"],Dp=["C","D\u266D","D","E\u266D","E","F","G\u266D","G","A\u266D","A","B\u266D","B"],U0=za,B0=za;function $0(e,t){return(t?Dp:za)[(e%12+12)%12]}function q0(e,t){return e>>t&1}function V0(e,t){return e^1<<t}function H0(e){return Pp.find(t=>t.mask===(e&4095))?.id??"custom"}Object.assign(window,{LANES:O0,SCALES:Pp,recognizeScaleId:H0,PITCH_NAMES:U0,PITCH_SHORT:B0,PITCH_SHARP:za,PITCH_FLAT:Dp,pitchName:$0,pcActive:q0,togglePc:V0});E();function W0(e={}){let[t,n]=React.useState(()=>[{id:0,color:window.LANES[0].color,name:window.LANES[0].name,dash:window.LANES[0].dash,curve:bl(256,.5,.35,1.2,0),curves:null,enabled:!0,target:"CC",targetDetail:74,channel:1,smooth:.08,rangeMin:.05,rangeMax:.95,scaleId:"ionian",scaleRoot:0,scaleMask:2741,velocity:100,quantizeX:!1,quantizeY:!1,xDivisions:4,yDivisions:4,oneShot:!1,legato:!1,phaseOffset:0,useGlobalPlayback:!0,laneDirection:"fwd",laneSpeedMul:1,visible:!0},{id:1,color:window.LANES[1].color,name:window.LANES[1].name,dash:window.LANES[1].dash,curve:bl(256,.5,.25,2.4,Math.PI/3),curves:null,enabled:!0,target:"Note",targetDetail:100,channel:2,smooth:0,rangeMin:.2,rangeMax:.85,scaleId:"pentMin",scaleRoot:9,scaleMask:1193,velocity:96,quantizeX:!1,quantizeY:!1,xDivisions:4,yDivisions:4,oneShot:!1,legato:!1,phaseOffset:0,useGlobalPlayback:!0,laneDirection:"fwd",laneSpeedMul:1,visible:!0},{id:2,color:window.LANES[2].color,name:window.LANES[2].name,dash:window.LANES[2].dash,curve:null,enabled:!1,target:"PitchBend",targetDetail:0,channel:1,smooth:.15,rangeMin:.35,rangeMax:.65,scaleId:"chromatic",scaleRoot:0,scaleMask:4095,velocity:100,quantizeX:!1,quantizeY:!1,xDivisions:4,yDivisions:4,oneShot:!1,legato:!1,phaseOffset:0,useGlobalPlayback:!0,laneDirection:"fwd",laneSpeedMul:1,visible:!0},{id:3,color:(window.LANES[3]||window.LANES[0]).color,name:(window.LANES[3]||window.LANES[0]).name,dash:(window.LANES[3]||window.LANES[0]).dash,curve:null,enabled:!1,target:"CC",targetDetail:1,channel:1,smooth:.08,rangeMin:.05,rangeMax:.95,scaleId:"chromatic",scaleRoot:0,scaleMask:4095,velocity:100,quantizeX:!1,quantizeY:!1,xDivisions:4,yDivisions:4,oneShot:!1,legato:!1,phaseOffset:0,useGlobalPlayback:!0,laneDirection:"fwd",laneSpeedMul:1,visible:!0}]),[r,s]=React.useState(0),[a,o]=React.useState(!0),[i,l]=React.useState("fwd"),[d,p]=React.useState(!0),[h,f]=React.useState(1),[w,v]=React.useState(4),[x,k]=React.useState(0),[u,c]=React.useState(!0),[m,g]=React.useState(e.mode||"standard"),[b,N]=React.useState(!1);React.useEffect(()=>{if(!a)return;let z,D=performance.now(),y=C=>{let A=(C-D)/1e3;D=C;let V=d?w*60/100:1/h;k(Y=>{let le=A/V;i==="rev"&&(le=-le),i==="pp"&&(le=u?le:-le);let ne=Y+le;return i==="pp"?(ne>=1&&(ne=2-ne,c(!1)),ne<=0&&(ne=-ne,c(!0))):ne=(ne%1+1)%1,ne}),z=requestAnimationFrame(y)};return z=requestAnimationFrame(y),()=>cancelAnimationFrame(z)},[a,i,d,w,h,u]);let[S,L]=React.useState({}),F=React.useRef(S);F.current=S;let T=z=>F.current[z]??0,_=(z,D)=>{D=Math.max(0,D|0),L(y=>({...y,[z]:D})),n(y=>y.map(C=>{if(C.id!==z)return C;let A=C.curves&&C.curves.length?C.curves:[C.curve??null];return{...C,curve:A[Math.min(D,A.length-1)]??null}}))},Q=z=>z.curves&&z.curves.length?z.curves:[z.curve??null];return{lanes:t,setLanes:n,focus:r,setFocus:s,updateLane:(z,D)=>n(y=>y.map(C=>C.id===z?{...C,...D}:C)),setCurve:(z,D,y)=>n(C=>C.map(A=>{if(A.id!==z)return A;let V=y??Math.min(T(z),Math.max(0,Q(A).length-1)),Y=Q(A).slice();for(;Y.length<=V;)Y.push(null);Y[V]=D;let le=Math.min(T(z),Y.length-1);return{...A,curves:Y,curve:Y[le]}})),clearLane:z=>n(D=>D.map(y=>y.id===z?{...y,curve:null,curves:Q(y).map(()=>null)}:y)),clearAll:()=>n(z=>z.map(D=>({...D,curve:null,curves:Q(D).map(()=>null)}))),activeQurves:S,selectQurve:_,addQurveLocal:z=>n(D=>D.map(y=>{if(y.id!==z)return y;let C=Q(y);if(C.length>=(window.MAX_QURVES??4))return y;let A=[...C,null];return L(V=>({...V,[z]:A.length-1})),{...y,curves:A,curve:null}})),removeQurveLocal:(z,D)=>n(y=>y.map(C=>{if(C.id!==z)return C;let A=Q(C).slice();if(A.length<=1)return{...C,curves:[null],curve:null};A.splice(D,1);let V=Math.min(T(z),A.length-1);return L(Y=>({...Y,[z]:V})),{...C,curves:A,curve:A[V]}})),playing:a,setPlaying:o,direction:i,setDirection:l,syncOn:d,setSyncOn:p,speed:h,setSpeed:f,beats:w,setBeats:v,phase:x,mode:m,setMode:g,useFlats:b,setUseFlats:N}}function Ip(e,t){if(!e)return .5;let n=e.length,r=t*(n-1),s=Math.floor(r),a=r-s,o=e[s],i=e[Math.min(n-1,s+1)];return o+(i-o)*a}function Q0(e,t){if(!e?.curve)return .5;let n=t;if(e.quantizeX&&e.xDivisions>=2){let s=1/e.xDivisions;n=Math.floor(n/s)*s}e.phaseOffset&&(n=((n+e.phaseOffset/100)%1+1)%1);let r=Ip(e.curve,n);if(e.quantizeY&&e.yDivisions>=2){let s=1/e.yDivisions;r=Math.round(r/s)*s}return r}function G0(e,t){let{rangeMin:n,rangeMax:r,target:s,scaleMask:a,scaleRoot:o}=e,i=n+t*(r-n);if(s==="Note"){let l=Math.round(i*127),d=jp(l,a,o);return{value:i,semitone:d}}return{value:i,semitone:null}}function jp(e,t,n){let r=((e-n)%12+12)%12;if(gl(t,r))return e;for(let s=1;s<12;s++){let a=((r+s)%12+12)%12,o=((r-s)%12+12)%12;if(gl(t,a))return e+s;if(gl(t,o))return e-s}return e}function gl(e,t){return e>>t&1}function bl(e,t,n,r,s=0){let a=new Float32Array(e);for(let o=0;o<e;o++){let i=o/(e-1);a[o]=Math.max(0,Math.min(1,t+n*Math.sin(2*Math.PI*r*i+s)))}return a}function K0(e,t=256){if(!e||e.length<2)return null;let n=[...e].sort((i,l)=>i.x-l.x),r=new Float32Array(t),s=0;for(let i=0;i<t;i++){let l=i/(t-1);for(;s<n.length-2&&n[s+1].x<l;)s++;let d=n[s],p=n[s+1]||d,h=Math.max(1e-4,p.x-d.x),f=Math.max(0,Math.min(1,(l-d.x)/h));r[i]=Math.max(0,Math.min(1,d.y+(p.y-d.y)*f))}let a=r[0],o=.3;for(let i=0;i<t;i++)a=a+o*(r[i]-a),r[i]=a;return r}window.MAX_QURVES=4;Object.assign(window,{useDrawnQurveEngine:W0,sampleCurve:Ip,sampleLaneQuantized:Q0,applyLane:G0,snapSemitone:jp,makeSineCurve:bl,smoothCurvePoints:K0});E();function Y0({width:e,height:t,lanes:n,focus:r,phase:s,lanePhases:a=null,qurvePhases:o=null,activeQurve:i=0,setCurve:l,gridX:d=8,gridY:p=8,showScaleBanding:h=!1,showAxisNotes:f=!1,onDraw:w,quantizeY:v=!1,quantizeX:x=!1,useFlats:k=!1}){let u=React.useRef(null),[c,m]=React.useState(!1),g=React.useRef([]),[b,N]=React.useState(null),S=n.find(R=>R.id===r),L=Math.max(2,d+1),F=React.useRef(null),T=React.useRef(null),_=React.useRef([]),[Q,ee]=React.useState(0),[$,I]=React.useState(!1),H=(React.useId?React.useId():"dq-curve")+"-hint",j=S&&(S.curves&&S.curves[i]||S.curve)||null;(T.current!==j||!F.current||F.current.length!==L)&&(F.current=Array.from({length:L},(R,B)=>j?sampleCurve(j,B/(L-1)):.5),T.current=j);let M=Math.min(Q,L-1),z=1/(Math.max(1,p)*4),D=R=>{if(S?.target==="Note"){let B=S.rangeMin??0,O=S.rangeMax??1,q=Math.round((B+R*(O-B))*127);return window.pitchName((q%12+12)%12,k)+(Math.floor(q/12)-1)}return`${Math.round(R*100)}%`},y=R=>{let O=new Float32Array(256);for(let q=0;q<256;q++){let te=q/255*(L-1),ue=Math.floor(te),G=Math.min(L-1,ue+1),ge=te-ue;O[q]=R[ue]+(R[G]-R[ue])*ge}F.current=R,T.current=O,l(r,O)},C=R=>{ee(R),_.current[R]?.focus()},A=(R,B)=>{let O=null,q=F.current[B],te=1/Math.max(1,p);switch(R.key){case"ArrowLeft":R.preventDefault(),C(Math.max(0,B-1));return;case"ArrowRight":R.preventDefault(),C(Math.min(L-1,B+1));return;case"Home":R.preventDefault(),C(0);return;case"End":R.preventDefault(),C(L-1);return;case"ArrowUp":O=q+(R.shiftKey?te:z);break;case"ArrowDown":O=q-(R.shiftKey?te:z);break;case"PageUp":O=q+te;break;case"PageDown":O=q-te;break;default:return}R.preventDefault(),R.stopPropagation();let ue=F.current.slice();ue[B]=Math.max(0,Math.min(1,O)),y(ue)},V=R=>{let B=u.current.getBoundingClientRect(),O=(R.clientX-B.left)/B.width,q=1-(R.clientY-B.top)/B.height;return O=Math.max(0,Math.min(1,O)),q=Math.max(0,Math.min(1,q)),{x:O,y:q}},Y=R=>{if(R.target===u.current){R.preventDefault();try{u.current.setPointerCapture(R.pointerId)}catch{}m(!0),g.current=[V(R)],N([...g.current])}},le=R=>{if(!c)return;let B=V(R),O=g.current[g.current.length-1];(!O||Math.hypot(B.x-O.x,B.y-O.y)>.003)&&(g.current.push(B),N([...g.current]),w?.(B))},ne=()=>{if(!c)return;m(!1);let R=smoothCurvePoints(g.current);R&&l(r,R),N(null)},ce=React.useMemo(()=>{if(!h||!S||S.target!=="Note")return null;let R=S.scaleMask,B=S.scaleRoot,O=Math.round((S.rangeMin??0)*127),q=Math.round((S.rangeMax??1)*127),te=Math.max(1,q-O),ue=[];for(let G=O;G<=q;G++){let ge=((G-B)%12+12)%12,Xn=pcActive(R,ge),gt=(G-O)/te;ue.push({semi:G,y:gt,active:Xn,pc:ge})}return ue},[h,S]);return React.createElement("div",{ref:u,role:"group","aria-label":`Curve${S?` for lane ${S.name}`:""}`,"aria-describedby":H,onPointerDown:Y,onPointerMove:le,onPointerUp:ne,onPointerCancel:ne,style:{width:e,height:t,position:"relative",background:"var(--es-bg-raised)",cursor:"crosshair",userSelect:"none",touchAction:"none",overflow:"hidden",border:"none",borderRadius:"inherit"}},React.createElement("svg",{width:e,height:t,style:{position:"absolute",inset:0,pointerEvents:"none"}},S&&(()=>{let R=S.rangeMin,B=S.rangeMax,O=t*(1-B),q=t*(1-R);return React.createElement(React.Fragment,null,React.createElement("rect",{x:0,y:O,width:e,height:q-O,fill:S.color,fillOpacity:.07}),React.createElement("line",{x1:0,x2:e,y1:O,y2:O,stroke:S.color,strokeWidth:1,strokeDasharray:"3 4",opacity:.4}),React.createElement("line",{x1:0,x2:e,y1:q,y2:q,stroke:S.color,strokeWidth:1,strokeDasharray:"3 4",opacity:.4}))})(),ce&&ce.map((R,B)=>{let O=ce[B-1],q=t*(1-R.y),te=O?t*(1-O.y):q;return React.createElement("rect",{key:B,x:0,y:Math.min(q,te),width:e,height:Math.max(1,Math.abs(te-q)),fill:R.active?S.color:"transparent",fillOpacity:R.pc===0?.24:.12})}),Array.from({length:p+1}).map((R,B)=>{let O=v,q=B===p/2;return React.createElement("line",{key:"h"+B,x1:0,x2:e,y1:B/p*t,y2:B/p*t,stroke:O?"var(--es-fg)":"var(--es-border-strong)",strokeWidth:O?q?1.5:1:q?1:.5,strokeDasharray:O||B%(p/4)===0?"0":"3 4",opacity:O?.45:q?.8:.5})}),Array.from({length:d+1}).map((R,B)=>{let O=x;return React.createElement("line",{key:"v"+B,x1:B/d*e,x2:B/d*e,y1:0,y2:t,stroke:O?"var(--es-fg)":"var(--es-border-strong)",strokeWidth:O?1:.5,strokeDasharray:O?"0":"3 4",opacity:O?.4:.5})}),n.flatMap(R=>R.id===r||!R.enabled||R.visible===!1?[]:(R.curves&&R.curves.length?R.curves:[R.curve]).map((O,q)=>O?React.createElement(Aa,{key:"g"+R.id+"q"+q,curve:O,w:e,h:t,stroke:R.color,opacity:.25,width:1.5,dash:R.dash,phaseOffset:R.phaseOffset}):null)),S?.curves&&S.curves.map((R,B)=>!R||B===i?null:React.createElement(Aa,{key:"fq"+B,curve:R,w:e,h:t,stroke:S.color,opacity:.45,width:1.8,dash:S.dash,phaseOffset:S.phaseOffset})),S?.curve&&React.createElement(Aa,{curve:S.curve,w:e,h:t,stroke:S.color,opacity:.95,width:2.5,dash:S.dash,phaseOffset:S.phaseOffset}),S?.curve&&(S.quantizeX||S.quantizeY)&&(()=>{let B=(S.quantizeX&&S.xDivisions>=2?S.xDivisions:null)??256,O="";for(let q=0;q<B;q++){let te=q/B,ue=(q+1)/B,G=sampleLaneQuantized(S,te),ge=te*e,Xn=ue*e,gt=(1-G)*t;O+=q===0?`M${ge.toFixed(1)},${gt.toFixed(1)}`:`L${ge.toFixed(1)},${gt.toFixed(1)}`,O+=`L${Xn.toFixed(1)},${gt.toFixed(1)}`}return React.createElement("path",{d:O,fill:"none",stroke:S.color,strokeWidth:1.6,strokeOpacity:.85,strokeDasharray:"5 3"})})(),b&&b.length>1&&React.createElement("polyline",{points:b.map(R=>`${R.x*e},${(1-R.y)*t}`).join(" "),fill:"none",stroke:S?.color||"var(--es-fg)",strokeWidth:2.5,strokeLinecap:"round",strokeLinejoin:"round",opacity:.75,strokeDasharray:S?.dash??"0"}),n.flatMap(R=>!R.enabled||R.id!==r&&R.visible===!1?[]:(R.curves&&R.curves.length?R.curves:[R.curve]).map((O,q)=>{if(!O)return null;let te=o?.[R.id]?.[q],ue=te??(a&&a[R.id]!=null?a[R.id]:s),G=ue;if(R.quantizeX&&R.xDivisions>=2){let Nl=1/R.xDivisions;G=Math.floor(G/Nl)*Nl}let ge=G*e,gt=(1-sampleLaneQuantized({...R,curve:O},ue))*t,$a=R.id===r&&q===i;return React.createElement("g",{key:"p"+R.id+"q"+q},$a&&React.createElement("line",{x1:ge,x2:ge,y1:0,y2:t,stroke:R.color,strokeWidth:1,strokeDasharray:"3 3",opacity:.5}),React.createElement("circle",{cx:ge,cy:gt,r:$a?6:4,fill:R.color,fillOpacity:R.id===r&&!$a?.7:1,stroke:"var(--es-bg-raised)",strokeWidth:2}))}))),f&&S?.target==="Note"&&ce&&(()=>{let q=[...ce.filter(G=>G.active)].sort((G,ge)=>ge.semi-G.semi),te=[],ue=-1/0;for(let G of q){let ge=t*(1-G.y);if(G.pc===0||ge-ue>=14){let gt=Math.max(0,Math.min(t-14,ge-7));te.push({...G,top:gt}),ue=ge}}return React.createElement("div",{style:{position:"absolute",left:0,top:0,bottom:0,width:36,pointerEvents:"none"}},te.map(G=>React.createElement("div",{key:G.semi,style:{position:"absolute",left:4,top:G.top,fontFamily:"var(--es-font-mono)",fontSize:11,lineHeight:"14px",color:G.pc===0?"var(--es-fg)":"var(--es-fg-2)",fontWeight:G.pc===0?700:400}},window.pitchName(G.semi,k))))})(),React.createElement("span",{id:H,className:"es-sr-only"},"Left and Right pick a point in time, Up and Down move it, Shift moves it a whole grid row."),S&&F.current.map((R,B)=>{let O=(S.phaseOffset||0)/100,q=((B/(L-1)-O)%1+1)%1,te=(O?q:B/(L-1))*e,ue=(1-R)*t,G=$&&B===M;return React.createElement("div",{key:"kb"+B,ref:ge=>{_.current[B]=ge},role:"slider","aria-orientation":"vertical",tabIndex:B===M?0:-1,"aria-label":`Point ${B+1} of ${L}`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(R*100),"aria-valuetext":D(R),onKeyDown:ge=>A(ge,B),onFocus:()=>{ee(B),I(!0)},onBlur:()=>I(!1),style:{position:"absolute",left:te-(G?9:6),top:ue-(G?9:6),width:G?18:12,height:G?18:12,borderRadius:"50%",background:G?S.color||"var(--es-fg)":"var(--es-bg-raised)",border:`2px solid ${S.color||"var(--es-fg)"}`,boxShadow:G?"0 0 0 2px var(--es-bg-raised), 0 0 0 5px var(--es-accent)":"none",opacity:$?1:0,outline:"none",pointerEvents:"none"}})}),!S?.curve&&!b&&React.createElement("div",{style:{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",color:"var(--es-fg-muted)",pointerEvents:"none",fontSize:"1rem"}},"Draw a curve here, from left to right."))}function Aa({curve:e,w:t,h:n,stroke:r,opacity:s=1,width:a=2,dash:o="0",phaseOffset:i=0}){let l=e.length,d="",p=(i||0)/100;for(let h=0;h<l;h++){let f=h/(l-1)*t,v=(p?(h/(l-1)+p)%1:h/(l-1))*(l-1),x=Math.floor(v),k=Math.min(l-1,x+1),u=v-x,c=(1-(e[x]+u*(e[k]-e[x])))*n;d+=(h===0?"M":"L")+f.toFixed(1)+","+c.toFixed(1)}return React.createElement("path",{d,fill:"none",stroke:r,strokeWidth:a,strokeLinecap:"round",strokeLinejoin:"round",opacity:s,strokeDasharray:o})}Object.assign(window,{CurveCanvas:Y0,CurvePath:Aa});E();E();E();var vl=Object.freeze(["reverse","pingpong","forward"]),Mt=Object.freeze({min:.25,max:20,step:.05}),Kr=Object.freeze({min:1,max:32,step:1});var _p=(e,t,n)=>Math.min(n,Math.max(t,e));function Ta({external:e=!1,playing:t=!1}={}){return{external:e,clockRunning:e?!1:t,userPaused:!1,started:0}}function X0(e){return e.clockRunning&&!(e.external&&e.userPaused)}function Pa(e){return X0(e)?"playing":e.external&&!e.clockRunning&&!e.userPaused?"ready":"paused"}var Up=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),Bp=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),Fp=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),Op=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function $p(e,t,n){let r=Op[e]??Op.forward;if(e!==t)return r.other;let s=Pa(n);return s==="paused"&&n.external&&!n.clockRunning?r.pausedStopped:r[s]}function qp(e){let t=Pa(e);return t==="paused"&&e.external&&e.clockRunning?Fp.pausedHeld:Fp[t]}function Yr(e){if(e.mode==="sync"){let n=_p(Math.round(e.beats??4),Kr.min,Kr.max);return n===1?"1 beat":`${n} beats`}let t=_p(e.seconds??2,Mt.min,Mt.max);return`${Number(t.toFixed(t<1?2:1))} s`}function Vp(e,t=4){if(typeof e!="number"||!(e>=0))return"";let n=Math.max(1,Math.round(t)),r=Math.floor(e+1e-9);return`Bar ${Math.floor(r/n)+1}, beat ${r%n+1}`}var Hp="http://www.w3.org/2000/svg",J0={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function Wp(e){let{w:t,d:n}=J0[e],r=document.createElementNS(Hp,"svg");r.setAttribute("width",String(t)),r.setAttribute("height","16"),r.setAttribute("viewBox",`0 0 ${t} 16`),r.setAttribute("aria-hidden","true"),r.setAttribute("focusable","false");let s=document.createElementNS(Hp,"path");return s.setAttribute("d",n),s.setAttribute("fill","currentColor"),r.appendChild(s),r}var Wn=[Math.log(Mt.min),Math.log(Mt.max)],Z0=e=>Math.round((Math.log(e)-Wn[0])/(Wn[1]-Wn[0])*1e3),eg=e=>{let t=Math.exp(Wn[0]+e/1e3*(Wn[1]-Wn[0]));return Math.round(t/Mt.step)*Mt.step};function tg(e){let t=Math.round(e?.bpm??0);switch(e?.source){case"host":return t?`Host, ${t} BPM`:"Host";case"midi":return t?`MIDI clock, ${t} BPM`:"MIDI clock";default:return"Own clock"}}function Qp(e,t={}){let n={directions:[...vl],direction:"forward",state:Ta(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,words:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...t};e.replaceChildren();let r=document.createElement("div");r.className="es-transport",r.setAttribute("role","group"),r.setAttribute("aria-label",n.label);let s=document.createElement("div");s.className="es-transport-seg";let a=new Map;for(let g of vl){if(!n.directions.includes(g))continue;let b=document.createElement("button");b.type="button",b.className="es-transport-btn",b.dataset.dir=g;let N=document.createElement("span");N.className="es-transport-dot",N.setAttribute("aria-hidden","true"),b.append(Wp(g),N),b.addEventListener("click",()=>{g===n.direction?n.onToggle?.():n.onDirection?.(g)}),a.set(g,b),s.appendChild(b)}s.addEventListener("keydown",g=>{let b={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(g.key in b)||a.size<2)return;let N=[...a.values()],S=N.indexOf(document.activeElement);S<0||(g.preventDefault(),N[(S+b[g.key]+N.length)%N.length].focus())});let o=document.createElement("span");o.className="es-transport-word",o.setAttribute("aria-hidden","true");let i=document.createElement("span");i.className="es-transport-pos es-num";let l=document.createElement("span");l.className="es-transport-clock";let d=document.createElement("span");d.className="es-badge";let p=document.createElement("label");p.className="es-transport-tempo";let h=document.createElement("span");h.textContent="Tempo";let f=document.createElement("input");f.type="number",f.className="es-control es-num",f.min="20",f.max="400",f.step="1",f.setAttribute("aria-label","Tempo, beats per minute");let w=document.createElement("span");w.textContent="BPM",w.setAttribute("aria-hidden","true"),p.append(h,f,w),f.addEventListener("change",()=>{let g=Math.min(400,Math.max(20,Number(f.value)||120));f.value=String(g),n.onTempo?.(g)}),l.append(d,p);let v=document.createElement("span");v.className="es-transport-loop";let x=document.createElement("button");x.type="button",x.className="es-btn es-small",x.addEventListener("click",()=>{!n.loop||!n.freeAllowed||n.onLoop?.({...n.loop,mode:n.loop.mode==="sync"?"free":"sync"})});let k=document.createElement("input");k.type="range",k.className="es-transport-length",k.setAttribute("aria-label","Loop length");let u=document.createElement("output");u.className="es-num",u.setAttribute("aria-hidden","true"),k.addEventListener("input",()=>{if(!n.loop)return;let g=Number(k.value),b=n.loop.mode==="sync"?{...n.loop,beats:g}:{...n.loop,seconds:eg(g)};u.textContent=Yr(b),k.setAttribute("aria-valuetext",Yr(b)),n.onLoop?.(b)}),v.append(x,k,u);let c=document.createElement("p");c.className="es-sr-only",c.setAttribute("aria-live","polite"),r.append(s,o,i,l,v,c),e.appendChild(r);function m(){let g=Pa(n.state),b=a.size===1,N=b&&n.words?.[g]||Bp[g];r.dataset.status=g,r.setAttribute("aria-label",n.label),s.hidden=a.size===0;for(let[T,_]of a){let Q=T===n.direction||b;_.classList.toggle("es-active",Q),_.setAttribute("aria-pressed",String(Q&&g==="playing")),_.tabIndex=Q?0:-1,_.title=n.unavailable||(b?N:Up[T]),n.unavailable?_.setAttribute("aria-disabled","true"):_.removeAttribute("aria-disabled"),b?(_.replaceChild(Wp(g==="playing"?"pause":"forward"),_.firstChild),_.setAttribute("aria-label",g==="playing"?n.words?.pause??"Pause":n.words?.play??"Play")):_.setAttribute("aria-label",$p(T,n.direction,n.state))}o.textContent=N;let S=Vp(n.position,n.beatsPerBar);i.hidden=!S,i.textContent!==S&&(i.textContent=S);let L=b&&n.words?.[g]?`${N}.`:qp(n.state);c.textContent!==L&&(c.textContent=L),l.hidden=n.clock===null;let F=!n.clock||n.clock.source==="own";if(d.textContent=tg(n.clock),p.hidden=!F,F&&document.activeElement!==f&&(f.value=String(Math.round(n.clock?.bpm??120))),v.hidden=!n.loop,n.loop){let T=n.loop.mode==="sync"||!n.freeAllowed;x.hidden=!n.freeAllowed,x.textContent=T?"Sync":"Free",x.setAttribute("aria-label",T?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let _=T?{...n.loop,mode:"sync"}:n.loop;T?(k.min=String(Kr.min),k.max=String(Kr.max),k.step="1",k.value=String(Math.round(_.beats??4))):(k.min="0",k.max="1000",k.step="1",k.value=String(Z0(Math.min(Mt.max,Math.max(Mt.min,_.seconds??2))))),u.textContent=Yr(_),k.setAttribute("aria-valuetext",Yr(_))}}return m(),{update(g){Object.assign(n,g),m()},destroy(){r.remove()},root:r}}function Gp(e,{root:t=document,onRestart:n}={}){let r=s=>{if(s.code!=="Space"&&s.key!==" "||s.defaultPrevented||s.repeat||s.altKey||s.ctrlKey||s.metaKey)return;let a=s.target;a instanceof Element&&(a.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||a.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(s.preventDefault(),s.shiftKey&&n?n():e())};return t.addEventListener("keydown",r),()=>t.removeEventListener("keydown",r)}E();function Kp(e,t,n,{wrap:r=!0,cols:s=0,axis:a="both"}={}){if(n<=0)return null;let o=w=>r?(w%n+n)%n:Math.max(0,Math.min(n-1,w)),i=e==="ArrowRight",l=e==="ArrowLeft",d=e==="ArrowDown",p=e==="ArrowUp";if(e==="Home")return 0;if(e==="End")return n-1;if(s>0)return i?o(t+1):l?o(t-1):d?t+s<n?t+s:r?t%s:t:p?t-s>=0?t-s:r?ng(t%s,s,n):t:null;let h=a!=="vertical",f=a!=="horizontal";return h&&i||f&&d?o(t+1):h&&l||f&&p?o(t-1):null}function ng(e,t,n){let r=e;for(;r+t<n;)r+=t;return r}function rg(e){if(!e||typeof e!="object")return!1;let t=e;if(t.isContentEditable)return!0;let n=t.tagName;return n==="INPUT"||n==="TEXTAREA"||n==="SELECT"}function sg(e){return!!(e.metaKey||e.ctrlKey||e.altKey)}var ag="enkerli.prefs.v1";function og(){try{let e=globalThis.localStorage?.getItem(ag),t=e?JSON.parse(e):{};return t&&typeof t=="object"&&!Array.isArray(t)?t:{}}catch{return{}}}function ig(){return og().singleKeyShortcuts!==!1}function Yp(e){return ig()&&!sg(e)&&!rg(e.target)}E();var Lt=null;function lg(){return Lt&&document.body.contains(Lt)||(Lt=document.createElement("div"),Lt.className="toasts",Lt.setAttribute("role","status"),Lt.setAttribute("aria-live","polite"),document.body.appendChild(Lt)),Lt}function dg(e,t){t!=null&&(t instanceof Node?e.appendChild(t):e.textContent=String(t))}function Qn(e,t){let n=typeof e=="object"&&e!==null&&!(e instanceof Node)?e:{text:e,...t||{}},{text:r,undo:s,undoLabel:a="Undo",duration:o=6e3}=n,i=lg(),l=document.createElement("div");l.className="toast";let d=document.createElement("span");d.className="ttext",dg(d,r),l.appendChild(d);let p=null,h=()=>{p&&(clearTimeout(p),p=null),l.remove()};if(typeof s=="function"){let w=document.createElement("button");w.className="undo",w.textContent=a,w.addEventListener("click",()=>{s(),h()}),l.appendChild(w)}let f=document.createElement("button");return f.className="x",f.setAttribute("aria-label","Dismiss"),f.textContent="\xD7",f.addEventListener("click",h),l.appendChild(f),i.appendChild(l),o>0&&(p=setTimeout(h,o)),{dismiss:h}}E();function cg(e,t,n){let s=new Float32Array(256).fill(.5);if(e.length===0)return{curve:null,notes:null};if(t.target==="Note"){let i=[],l={};e.forEach(p=>{let h=Math.min(1,p.t/n);if(p.type==="on")l[p.note]={tNorm:h,vel:p.vel};else if(p.type==="off"&&l[p.note]){let{tNorm:f,vel:w}=l[p.note];i.push({note:p.note,vel:w,start:f,end:h}),delete l[p.note]}}),Object.entries(l).forEach(([p,{tNorm:h,vel:f}])=>{i.push({note:parseInt(p,10),vel:f,start:h,end:1})}),s.fill(NaN),i.forEach(p=>{let h=p.note/127,f=Math.max(0,Math.round(p.start*255)),w=Math.min(255,Math.round(p.end*255));for(let v=f;v<=w;v++)s[v]=h});let d=.5;for(let p=0;p<256;p++)isNaN(s[p])?s[p]=d:d=s[p];return{curve:s,notes:i}}let a=[...e].sort((i,l)=>i.t-l.t),o=0;for(let i=0;i<256;i++){let l=i/255*n;for(;o<a.length-1&&a[o+1].t<=l;)o++;s[i]=a[o].v}return{curve:s,notes:null}}function ug(e,t,n,r){let s=Math.max(0,Math.min(15,(e.channel||1)-1)),a=l=>Math.max(0,Math.min(127,Math.round(l))),o=[],i={...r||{}};switch(e.target){case"CC":{let l=a(t*127);l!==r?.cc&&(o.push([176|s,(e.targetDetail||0)&127,l]),i.cc=l);break}case"Aftertouch":{let l=a(t*127);l!==r?.at&&(o.push([208|s,l]),i.at=l);break}case"PitchBend":{let l=Math.max(0,Math.min(16383,Math.round(t*16383)));l!==r?.pb&&(o.push([224|s,l&127,l>>7&127]),i.pb=l);break}case"Note":{let l=a(n);if(l!==r?.note){let d=a(e.velocity||100);e.legato?(o.push([144|s,l,d]),r?.note!=null&&o.push([128|s,r.note,0])):(r?.note!=null&&o.push([128|s,r.note,0]),o.push([144|s,l,d])),i.note=l}break}default:break}return{msgs:o,state:i}}function Xp(e,t){return e?.target==="Note"&&t?.note!=null?[[128|Math.max(0,Math.min(15,(e.channel||1)-1)),t.note,0]]:[]}function Jp(e){let t=typeof window.__JUCE__<"u",[n,r]=React.useState(null),[s,a]=React.useState([]),[o,i]=React.useState(null),[l,d]=React.useState([]),[p,h]=React.useState(null),f=React.useRef({}),[w,v]=React.useState(null),[x,k]=React.useState(!1),u=React.useRef(null),c=React.useRef(!1);React.useEffect(()=>{u.current=w},[w]),React.useEffect(()=>{c.current=x},[x]);let m=React.useRef(null),g=React.useRef({active:{},done:[]}),[b,N]=React.useState(0);React.useEffect(()=>{if(!x){g.current={active:{},done:[]};return}let j=setInterval(()=>N(M=>M+1),100);return()=>clearInterval(j)},[x]);let[S,L]=React.useState({tick:0,inRange:!0}),F=React.useRef(null),T=React.useRef(e);React.useEffect(()=>{T.current=e},[e]),React.useEffect(()=>{t||typeof navigator>"u"||!navigator.requestMIDIAccess||navigator.requestMIDIAccess().then(j=>{let M=()=>{let z=[...j.inputs.values()];a(z),z.length===1&&i(z[0].id);let D=[...j.outputs.values()];d(D),D.length===1&&h(D[0].id)};r(j),M(),j.onstatechange=M}).catch(()=>{})},[t]);let _=React.useCallback((j,M,z,D,y)=>{if(u.current!==j)return;let C=T.current.lanes.find(ce=>ce.id===j);if(!C)return;let A=(M&15)+1,V=M&240,Y=!0;if(V===144&&D>0&&C.target==="Note"){let ce=Math.round(C.rangeMin*127),R=Math.round(C.rangeMax*127);Y=z>=ce&&z<=R}if(C.channel!==A&&(Y=!1),F.current&&clearTimeout(F.current),L(ce=>({tick:ce.tick+1,inRange:Y})),F.current=setTimeout(()=>L(ce=>({...ce,tick:0})),300),!c.current)return;let le=m.current;if(!le)return;let ne=y!==void 0&&y>=0?y/1e3:(performance.now()-le.startMs)/1e3;if(C.target==="CC"&&V===176&&z===C.targetDetail)le.events.push({t:ne,v:D/127});else if(C.target==="Aftertouch"&&V===208)le.events.push({t:ne,v:z/127});else if(C.target==="PitchBend"&&V===224)le.events.push({t:ne,v:(D<<7|z)/16383});else if(C.target==="Note"){if(V===144&&D>0)le.events.push({t:ne,note:z,vel:D,type:"on"}),g.current.active[z]={vel:D,tStart:ne},N(ce=>ce+1);else if(V===128||V===144&&D===0){le.events.push({t:ne,note:z,type:"off"});let ce=g.current.active[z];ce&&(g.current.done.push({note:z,vel:ce.vel,tStart:ce.tStart,tEnd:ne}),delete g.current.active[z],N(R=>R+1))}}},[]);React.useEffect(()=>{if(t||!n||!o)return;let j=n.inputs.get(o);if(!j)return;let M=z=>{let D=z.data;if(!D||D.length<2)return;let y=u.current;y!==null&&_(y,D[0],D[1],D[2]??0)};return j.onmidimessage=M,()=>{j.onmidimessage=null}},[t,n,o,_]),React.useEffect(()=>{if(t||!n||!p||!e.playing)return;let j=n.outputs.get(p);if(!j)return;let M,z=()=>{let D=T.current;for(let y of D.lanes){let C=f.current[y.id];if(!y.enabled||!y.curve){for(let R of Xp(y,C))j.send(R);f.current[y.id]={};continue}let A=D.lanePhases?.[y.id]??D.phase,V=sampleLaneQuantized(y,A),{value:Y,semitone:le}=applyLane(y,V),{msgs:ne,state:ce}=ug(y,Y,le,C);for(let R of ne)j.send(R);f.current[y.id]=ce}M=requestAnimationFrame(z)};return M=requestAnimationFrame(z),()=>{cancelAnimationFrame(M);for(let D of T.current.lanes)for(let y of Xp(D,f.current[D.id]))j.send(y);f.current={}}},[t,n,p,e.playing]),React.useEffect(()=>{if(!(!t||!e.setMidiInHandler))return e.setMidiInHandler(({lane:j,status:M,data1:z,data2:D,ms:y})=>{_(j,M,z,D,y)}),()=>e.setMidiInHandler(null)},[t,_]);let Q=React.useCallback(j=>{c.current&&$();let M=u.current===j?null:j;u.current=M,v(M)},[]),ee=React.useCallback(()=>{let j=u.current;j!==null&&(m.current={startMs:performance.now(),events:[]},g.current={active:{},done:[]},c.current=!0,k(!0),t&&T.current.beginRecord&&T.current.beginRecord(j))},[t]),$=React.useCallback(()=>{let j=u.current;c.current=!1,k(!1),t&&T.current.stopRecord&&T.current.stopRecord();let M=m.current;if(m.current=null,!M||j===null)return;let z=T.current,D=z.lanes.find(V=>V.id===j);if(!D)return;let y=Math.max(.001,(performance.now()-M.startMs)/1e3),{curve:C,notes:A}=cg(M.events,D,y);C&&(z.setCurve(j,C),A!==null&&A.length>0&&z.setLanes(V=>V.map(Y=>Y.id===j?{...Y,midiNotes:A}:Y)))},[t]),I=React.useCallback(()=>{c.current?$():ee()},[ee,$]);return{silence:()=>{let j=n?.outputs.get(p);if(!j)return!1;for(let M=0;M<16;M++)j.send([176|M,120,0]),j.send([176|M,123,0]);return f.current={},!0},hasAccess:t||!!n,inputs:s,inputId:o,setInputId:i,outputs:l,outputId:p,setOutputId:h,armedLane:w,setArmedLane:Q,isRecording:x,toggleRecording:I,liveRecRef:g,liveRecTick:b,midiActivity:S}}E();function Zp({lane:e,w:t,h:n,liveRecRef:r,isRecording:s,liveRecTick:a}){if(!e)return null;let o=Math.round(e.rangeMin*127),i=Math.round(e.rangeMax*127),l=Math.max(1,i-o),d=Math.max(3,Math.min(14,n/l)),p=e.color||"#888",h=x=>n*(1-(x-o)/l),f=e.midiNotes??[],w=[];if(s&&r?.current){let x=r.current,k=performance.now();x.done.forEach(c=>{w.push({note:c.note,vel:c.vel,start:c.tStart,end:c.tEnd})});let u=Math.max(1,...x.done.map(c=>c.tEnd??0),...Object.values(x.active).map(c=>c.tStart));Object.entries(x.active).forEach(([c,{vel:m,tStart:g}])=>{w.push({note:parseInt(c),vel:m,start:g,end:u})})}if(!f.length&&!w.length)return null;let v=w.length?Math.max(1,...w.map(x=>x.end??x.start)):1;return React.createElement("svg",{width:t,height:n,style:{position:"absolute",inset:0,pointerEvents:"none",zIndex:2}},f.map((x,k)=>React.createElement("rect",{key:`c${k}`,x:x.start*t,y:h(x.note)-d/2,width:Math.max(3,(x.end-x.start)*t),height:d,fill:p,opacity:x.vel/127*.28,rx:2})),w.map((x,k)=>React.createElement("rect",{key:`l${k}`,x:x.start/v*t,y:h(x.note)-d/2,width:Math.max(3,(x.end-x.start)/v*t),height:d,fill:p,opacity:Math.min(.8,x.vel/127*.65),rx:2})))}E();E();E();var ef=(e,t)=>e===t||typeof e=="object"&&typeof t=="object"&&e!==null&&t!==null&&tf(e)===tf(t),tf=e=>{try{return JSON.stringify(e,(t,n)=>typeof n=="function"?String(n):n)}catch{return NaN}};function nf({createElement:e,useRef:t,useLayoutEffect:n}){return(r,s="div")=>function({hostProps:o,handle:i,...l}){let d=t(null),p=t(null),h=t(l),f=t({}),w=t({});h.current=l;let v=x=>{let k={};for(let[u,c]of Object.entries(x))typeof c=="function"?(w.current[u]??=(...m)=>h.current[u]?.(...m),k[u]=w.current[u]):c!==void 0&&(k[u]=c);return k};return n(()=>{let x=v(h.current);return f.current=x,p.current=r(d.current,x),i&&(i.current=p.current),()=>{p.current?.destroy(),p.current=null,i&&(i.current=null),d.current?.replaceChildren()}},[]),n(()=>{if(!p.current)return;let x=v(l),k={};for(let u of Object.keys(x))ef(x[u],f.current[u])||(k[u]=x[u]);"value"in x&&!("value"in k)&&"value"in p.current&&!ef(p.current.value,x.value)&&(k.value=x.value),f.current=x,Object.keys(k).length&&p.current.update(k)}),e(s,{...o,ref:d})}}E();E();function rf(e){let t=Math.abs(e),n=e<0?"\u2212":"";return t>=1e3?`${n}${(t/1e3).toFixed(t>=1e4?1:2)}k`:t>=100?n+Math.round(t):t>=10?n+t.toFixed(1):n+t.toFixed(2)}var Xr=e=>String(Number(e.toPrecision(7))).replace("-","\u2212");function Da(e){let t=/^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(e).trim().replace(",","."));if(!t)return null;let n=Number(t[2]);return/^k/i.test(t[3]??"")&&(n*=1e3),(t[1]==="-"||t[1]==="\u2212")&&(n=-n),{value:n,percent:t[3]==="%"}}function Ia(e,{shown:t,editable:n,commit:r,leave:s,onUnreadable:a}){let o=null,i=()=>{o=n(),e.value=o};function l(){if(o===null||e.value===o)return!0;let d=e.value,p=r(d);return p||a?.(d),i(),p}return e.addEventListener("focus",()=>{i(),e.select?.()}),e.addEventListener("change",l),e.addEventListener("blur",()=>{l(),o=null,e.value=t()}),e.addEventListener("keydown",d=>{d.key==="Enter"?(d.preventDefault(),l()?s?.():e.select?.()):d.key==="Escape"&&o!==null&&(d.preventDefault(),d.stopPropagation(),i(),s?.())}),{paint(){o===null?e.value=t():e.value===o&&i()}}}function ja(e,t){let n=null,r=()=>{clearTimeout(n),n=null};e.addEventListener("pointerdown",s=>{if(s.button>0||e.disabled)return;let a=document.activeElement;a&&a!==e&&e.parentElement?.contains(a)&&a.blur(),r(),t();let o=()=>{if(e.disabled||!e.isConnected)return r();t(),n=setTimeout(o,70)};n=setTimeout(o,420)});for(let s of["pointerup","pointercancel","pointerleave","blur"])e.addEventListener(s,r);return e.addEventListener("click",s=>{s.detail===0&&t()}),e.addEventListener("contextmenu",s=>{s.preventDefault(),s.stopPropagation()}),r}var pg=0;function sf(e,t={}){let n={label:"",min:0,max:1,step:null,value:0,curve:"lin",hue:"var(--es-fg-2)",ends:null,format:null,parse:null,bipolar:!1,compact:!1,disabled:!1,hidden:!1,onChange:null,onReset:null,onUnreadable:null,...t},r=y=>Math.max(n.min,Math.min(n.max,y));n.value=r(n.value),n.default===void 0&&(n.default=n.value);let s=`es-slider-${++pg}`,a=document.createElement("div");a.className="es-slider",a.innerHTML=`
    <div class="es-slider-top">
      <span class="es-slider-label" id="${s}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">\u2212</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${s}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${s}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`,e.replaceChildren(a);let o=y=>a.querySelector(y),i=o(".es-slider-label"),l=o(".es-slider-val"),d=o(".es-slider-track"),p=o(".es-slider-fill"),h=o(".es-slider-thumb"),f=o(".es-slider-ends"),w=[...a.querySelectorAll(".es-stepper")],v=()=>n.curve==="exp"&&n.min>0,x=y=>Number(y.toPrecision(12)),k=y=>{let C=v()?Math.log(y/n.min)/Math.log(n.max/n.min):(y-n.min)/(n.max-n.min||1);return Math.max(0,Math.min(1,C))},u=y=>{let C=n.curve==="int"?n.step||1:n.step;return r(x(C?n.min+Math.round((y-n.min)/C)*C:y))},c=y=>(y=Math.max(0,Math.min(1,y)),u(v()?n.min*(n.max/n.min)**y:n.min+y*(n.max-n.min))),m=()=>n.min<0&&n.max>0?k(0):.5,g=y=>n.format?n.format(y):n.curve==="int"?Xr(y):rf(y);function b(y){return!n.ends?.[0]||!n.ends?.[1]?"":y<.4?`, toward ${n.ends[0]}`:y>.6?`, toward ${n.ends[1]}`:", in the middle"}let N=()=>Math.max(Math.abs(n.min),Math.abs(n.max))<=2,S=()=>N()&&/%$/.test(g(n.value)),L=Ia(l,{shown:()=>g(n.value),editable:()=>n.parse||S()?g(n.value):Xr(n.value),commit(y){if(n.disabled)return!0;let C=n.parse?null:Da(y),A=n.parse?n.parse(y):C&&(S()||C.percent&&N()?C.value/100:C.value);return A==null||!Number.isFinite(A)?!1:(_(n.curve==="int"?u(A):r(A)),!0)},leave:()=>d.focus({preventScroll:!0}),onUnreadable:y=>n.onUnreadable?.(y)});function F(){let y=[n.min,n.max,n.default,n.value,c(.25),c(.5),c(.75)].map(C=>g(C).length);l.style.width=`calc(${Math.max(...y)+.5}ch + 12px)`}function T(){let y=k(n.value);a.hidden=!!n.hidden,a.classList.toggle("es-disabled",!!n.disabled),a.classList.toggle("es-bipolar",!!n.bipolar),a.classList.toggle("es-compact",!!n.compact),a.style.setProperty("--es-slider-hue",n.hue),a.style.setProperty("--es-slider-centre",`${m()*100}%`),i.textContent!==n.label&&(i.textContent=n.label);let C=n.bipolar?Math.min(y,m()):0;p.style.left=`${C*100}%`,p.style.width=`${(n.bipolar?Math.abs(y-m()):y)*100}%`,h.style.left=`${y*100}%`,d.setAttribute("aria-valuemin",String(n.min)),d.setAttribute("aria-valuemax",String(n.max)),d.setAttribute("aria-valuenow",String(n.value)),d.setAttribute("aria-valuetext",g(n.value)+b(y)),n.disabled?d.setAttribute("aria-disabled","true"):d.removeAttribute("aria-disabled"),l.readOnly=!!n.disabled,w[0].disabled=!!n.disabled||n.value<=n.min,w[1].disabled=!!n.disabled||n.value>=n.max,f.hidden=!(n.ends?.[0]||n.ends?.[1]),f.children[0].textContent=n.ends?.[0]??"",f.children[1].textContent=n.ends?.[1]??"",L.paint()}function _(y){n.disabled||y===n.value||(n.value=y,T(),n.onChange?.(n.value))}function Q(y,C=!1){n.curve==="int"?_(r(x(n.value+y*(C?1:n.step||1)))):n.step?_(r(x(n.value+y*n.step*(C?.1:1)))):_(c(k(n.value)+y*(C?.25:1)/100))}function ee(){n.disabled||(n.onReset?n.onReset(n.default):_(r(n.default)))}let $=null,I=y=>{$&&!$.contains(y.target)&&H(!1)};function H(y=!0){if(!$)return;let C=$;$=null,document.removeEventListener("pointerdown",I,!0),C.remove(),y&&d.focus({preventScroll:!0})}function j(){if(n.disabled)return;H(!1),$=document.createElement("div"),$.className="es-slider-menu",$.setAttribute("role","menu"),$.setAttribute("aria-label",n.label);let y=(A,V)=>{let Y=document.createElement("button");return Y.type="button",Y.tabIndex=-1,Y.setAttribute("role","menuitem"),Y.textContent=A,Y.addEventListener("click",()=>{H(!1),V()}),$.append(Y),Y},C=y(`Reset to default (${g(n.default)})`,()=>{ee(),d.focus({preventScroll:!0})});y("Type a value",()=>l.focus()),$.addEventListener("keydown",A=>{let V=[...$.children],Y=V.indexOf(document.activeElement);if(A.key==="Escape")H();else if(A.key==="Tab"){H();return}else if(A.key==="ArrowDown")V[(Y+1)%V.length].focus();else if(A.key==="ArrowUp")V[(Y-1+V.length)%V.length].focus();else if(A.key==="Home")V[0].focus();else if(A.key==="End")V.at(-1).focus();else return;A.preventDefault(),A.stopPropagation()}),document.addEventListener("pointerdown",I,!0),a.append($),C.focus({preventScroll:!0})}a.addEventListener("contextmenu",y=>{y.target===l&&document.activeElement===l||(y.preventDefault(),$||j())});let M=null;d.addEventListener("pointerdown",y=>{if(y.button>0||n.disabled)return;y.preventDefault(),M?.(),d.focus({preventScroll:!0});try{d.setPointerCapture(y.pointerId)}catch{}d.classList.add("es-dragging");let C=Math.max(40,d.getBoundingClientRect().width),A=k(n.value),V=y.clientX,Y=y.clientY,le=!1,ne=!1,ce=setTimeout(()=>{le||(B(),j())},650),R=O=>{if(O.pointerId!==y.pointerId)return;let q=Math.abs(O.clientX-y.clientX),te=Math.abs(O.clientY-y.clientY);if((q>3||te>3)&&(le=!0),!le)return;te>26&&te>q&&(ne=!0);let ue=ne||O.shiftKey||O.altKey;d.classList.toggle("es-fine",ue);let G=O.clientX-V+(ne?Y-O.clientY:0);V=O.clientX,Y=O.clientY,A=Math.max(0,Math.min(1,A+G*(ue?.1:1)/C)),G&&_(c(A))},B=O=>{O&&O.pointerId!==y.pointerId||(clearTimeout(ce),d.classList.remove("es-dragging","es-fine"),d.removeEventListener("pointermove",R),d.removeEventListener("pointerup",B),d.removeEventListener("pointercancel",B),M=null)};M=B,d.addEventListener("pointermove",R),d.addEventListener("pointerup",B),d.addEventListener("pointercancel",B)});let z=0;a.addEventListener("wheel",y=>{let C=document.activeElement;if(!(n.disabled||C!==d&&C!==l||!y.deltaY)){if(y.preventDefault(),Math.abs(y.deltaY)>=50||y.deltaMode){z=0,Q(y.deltaY<0?1:-1);return}z+=y.deltaY,Math.abs(z)>=24&&(Q(z<0?1:-1),z=0)}},{passive:!1}),d.addEventListener("keydown",y=>{if(y.ctrlKey||y.metaKey)return;let C=y.key;if(C==="ArrowRight"||C==="ArrowUp")Q(1,y.shiftKey);else if(C==="ArrowLeft"||C==="ArrowDown")Q(-1,y.shiftKey);else if(C==="PageUp")Q(10);else if(C==="PageDown")Q(-10);else if(C==="Home")_(n.min);else if(C==="End")_(n.max);else if(C==="Backspace"||C==="Delete")ee();else if(C==="ContextMenu"||C==="F10"&&y.shiftKey)j();else return;y.preventDefault()});let D=w.map(y=>ja(y,()=>Q(Number(y.dataset.d))));return F(),T(),{el:a,get value(){return n.value},update(y){Object.assign(n,y),n.value=r(n.value),["min","max","step","curve","format","default"].some(C=>C in y)&&F(),T()},destroy(){M?.(),D.forEach(y=>y()),H(!1),a.remove()}}}E();E();E();E();E();E();var fg=[{key:"4",fullName:"quartal",displayName:"q",pcs:[0,5,10,3],binary:"100101000010",decimal:1065,intervals:["R","4","\u266D7","\u266D3"],aliases:["4","quartal"]},{key:"5",fullName:"fifth",displayName:"5",pcs:[0,7],binary:"100000010000",decimal:129,intervals:["R","5"],aliases:["5"]},{key:"6",fullName:"major sixth",displayName:"6",pcs:[0,4,7,9],binary:"100010010100",decimal:657,intervals:["R","3","5","6"],aliases:["6","add6","add13","M6"]},{key:"7",fullName:"dominant seventh",displayName:"7",pcs:[0,4,7,10],binary:"100010010010",decimal:1169,intervals:["R","3","5","\u266D7"],aliases:["7","dom"]},{key:"9",fullName:"dominant ninth",displayName:"9",pcs:[0,4,7,10,2],binary:"101010010010",decimal:1173,intervals:["R","3","5","\u266D7","9"],aliases:["9"]},{key:"11",fullName:"dominant eleventh",displayName:"11",pcs:[0,4,7,10,2,5],binary:"101011010010",decimal:1205,intervals:["R","3","5","\u266D7","9","11"],aliases:["11","dom11"]},{key:"13",fullName:"dominant thirteenth",displayName:"13",pcs:[0,4,7,10,2,5,9],binary:"101011010110",decimal:1717,intervals:["R","3","5","\u266D7","9","11","13"],aliases:["13"]},{key:"maj",fullName:"major triad",displayName:"",pcs:[0,4,7],binary:"100010010000",decimal:145,intervals:["R","3","5"],aliases:["maj","M","major"]},{key:"min",fullName:"minor triad",displayName:"-",pcs:[0,3,7],binary:"100100010000",decimal:137,intervals:["R","\u266D3","5"],aliases:["min","m","minor","-"]},{key:"dim",fullName:"diminished triad",displayName:"\xB0",pcs:[0,3,6],binary:"100100100000",decimal:73,intervals:["R","\u266D3","\u266D5"],aliases:["dim","\xB0"]},{key:"aug",fullName:"augmented triad",displayName:"+",pcs:[0,4,8],binary:"100010001000",decimal:273,intervals:["R","3","\u266F5"],aliases:["aug","+"]},{key:"maj7",fullName:"major seventh",displayName:"\u2206",pcs:[0,4,7,11],binary:"100010010001",decimal:2193,intervals:["R","3","5","7"],aliases:["maj7","M7","\u2206","\u22067"]},{key:"min7",fullName:"minor seventh",displayName:"-7",pcs:[0,3,7,10],binary:"100100010010",decimal:1161,intervals:["R","\u266D3","5","\u266D7"],aliases:["min7","m7","-7"]},{key:"dim7",fullName:"diminished seventh",displayName:"\xB07",pcs:[0,3,6,9],binary:"100100100100",decimal:585,intervals:["R","\u266D3","\u266D5","\u{1D12B}7"],aliases:["dim7","\xB07"]},{key:"m7b5",fullName:"half-diminished seventh",displayName:"\xF8",pcs:[0,3,6,10],binary:"100100100010",decimal:1097,intervals:["R","\u266D3","\u266D5","\u266D7"],aliases:["m7b5","\xF8","\xF87"]},{key:"minMaj7",fullName:"minor-major seventh",displayName:"m\u2206",pcs:[0,3,7,11],binary:"100100010001",decimal:2185,intervals:["R","\u266D3","5","7"],aliases:["minMaj7","mM7","m\u2206"]},{key:"augMaj7",fullName:"augmented major seventh",displayName:"+\u2206",pcs:[0,4,8,11],binary:"100010001001",decimal:2321,intervals:["R","3","\u266F5","7"],aliases:["augMaj7","+M7","+\u2206"]},{key:"m6",fullName:"minor sixth",displayName:"-6",pcs:[0,3,7,9],binary:"100100010100",decimal:649,intervals:["R","\u266D3","5","6"],aliases:["m6","-6"]},{key:"maj9",fullName:"major ninth",displayName:"\u22069",pcs:[0,4,7,11,2],binary:"101010010001",decimal:2197,intervals:["R","3","5","7","9"],aliases:["maj9","M9","\u22069"]},{key:"min9",fullName:"minor ninth",displayName:"-9",pcs:[0,3,7,10,2],binary:"101100010010",decimal:1165,intervals:["R","\u266D3","5","\u266D7","9"],aliases:["min9","m9","-9"]},{key:"m9add13",fullName:"minor ninth added thirteenth",displayName:"-9add13",pcs:[0,3,7,10,2,9],binary:"101100010110",decimal:1677,intervals:["R","\u266D3","5","\u266D7","9","13"],aliases:["m9add13","m13no11","-9add13"]},{key:"maj11",fullName:"major eleventh",displayName:"\u220611",pcs:[0,4,7,11,2,5],binary:"101011010001",decimal:2229,intervals:["R","3","5","7","9","11"],aliases:["maj11","M11","\u220611"]},{key:"min11",fullName:"minor eleventh",displayName:"-11",pcs:[0,3,7,10,2,5],binary:"101101010010",decimal:1197,intervals:["R","\u266D3","5","\u266D7","9","11"],aliases:["min11","m11","-11"]},{key:"maj13",fullName:"major thirteenth",displayName:"\u220613",pcs:[0,4,7,11,2,5,9],binary:"101011010101",decimal:2741,intervals:["R","3","5","7","9","11","13"],aliases:["maj13","M13","\u220613"]},{key:"min13",fullName:"minor thirteenth",displayName:"-13",pcs:[0,3,7,10,2,5,9],binary:"101101010110",decimal:1709,intervals:["R","\u266D3","5","\u266D7","9","11","13"],aliases:["min13","m13","-13"]},{key:"sus2",fullName:"suspended second",displayName:"sus2",pcs:[0,2,7],binary:"101000010000",decimal:133,intervals:["R","2","5"],aliases:["sus2"]},{key:"7sus2",fullName:"dominant seventh suspended second",displayName:"7sus2",pcs:[0,2,7,10],binary:"101000010010",decimal:1157,intervals:["R","2","5","\u266D7"],aliases:["7sus2"]},{key:"M7sus2",fullName:"major seventh suspended second",displayName:"M7sus2",pcs:[0,2,7,11],binary:"101000010001",decimal:2181,intervals:["R","2","5","7"],aliases:["M7sus2"]},{key:"13sus2",fullName:"dominant thirteenth suspended second",displayName:"13sus2",pcs:[0,2,7,10,9],binary:"101000010110",decimal:1669,intervals:["R","2","5","\u266D7","13"],aliases:["13sus2"]},{key:"M13sus2",fullName:"major thirteenth suspended second",displayName:"M13sus2",pcs:[0,2,7,11,9],binary:"101000010101",decimal:2693,intervals:["R","2","5","7","13"],aliases:["M13sus2"]},{key:"7#11sus2",fullName:"lydian dominant suspended second",displayName:"7#11sus2",pcs:[0,2,7,10,6],binary:"101000110010",decimal:1221,intervals:["R","2","5","\u266D7","\u266F11"],aliases:["7#11sus2"]},{key:"M7#11sus2",fullName:"lydian major seventh suspended second",displayName:"M7#11sus2",pcs:[0,2,7,11,6],binary:"101000110001",decimal:2245,intervals:["R","2","5","7","\u266F11"],aliases:["M7#11sus2"]},{key:"13#11sus2",fullName:"lydian dominant thirteenth suspended second",displayName:"13#11sus2",pcs:[0,2,6,7,9,10],binary:"101000110110",decimal:1733,intervals:["R","2","\u266F11","5","13","\u266D7"],aliases:["13#11sus2"]},{key:"M13#11sus2",fullName:"lydian major thirteenth suspended second",displayName:"M13#11sus2",pcs:[0,2,6,7,9,11],binary:"101000110101",decimal:2757,intervals:["R","2","\u266F11","5","13","7"],aliases:["M13#11sus2"]},{key:"sus4",fullName:"suspended fourth",displayName:"sus4",pcs:[0,5,7],binary:"100001010000",decimal:161,intervals:["R","4","5"],aliases:["sus4"]},{key:"7sus4",fullName:"dominant seventh suspended fourth",displayName:"7sus4",pcs:[0,5,7,10],binary:"100001010010",decimal:1185,intervals:["R","4","5","\u266D7"],aliases:["7sus4"]},{key:"9sus4",fullName:"dominant ninth suspended fourth",displayName:"9sus4",pcs:[0,5,7,10,2],binary:"101001010010",decimal:1189,intervals:["R","4","5","\u266D7","9"],aliases:["9sus4"]},{key:"7b5",fullName:"dominant seventh diminished",displayName:"7b5",pcs:[0,4,6,10],binary:"100010100010",decimal:1105,intervals:["R","3","\u266D5","\u266D7"],aliases:["7b5"]},{key:"aug7",fullName:"augmented dominant seventh",displayName:"+7",pcs:[0,4,8,10],binary:"100010001010",decimal:1297,intervals:["R","3","\u266F5","\u266D7"],aliases:["aug7","+7","7#5"]},{key:"7b9",fullName:"dominant seventh flat ninth",displayName:"7b9",pcs:[0,4,7,10,1],binary:"110010010010",decimal:1171,intervals:["R","3","5","\u266D7","\u266D9"],aliases:["7b9"]},{key:"7#9",fullName:"dominant seventh sharp ninth",displayName:"7#9",pcs:[0,4,7,10,3],binary:"100110010010",decimal:1177,intervals:["R","3","5","\u266D7","\u266F9"],aliases:["7#9"]},{key:"7#11",fullName:"lydian dominant seventh",displayName:"7#11",pcs:[0,4,7,10,6],binary:"100010110010",decimal:1233,intervals:["R","3","5","\u266D7","\u266F11"],aliases:["7#11"]},{key:"7b13",fullName:"dominant seventh flat thirteen",displayName:"7b13",pcs:[0,4,7,10,8],binary:"100010011010",decimal:1425,intervals:["R","3","5","\u266D7","\u266D13"],aliases:["7b13"]},{key:"9b13",fullName:"dominant ninth flat thirteenth",displayName:"9b13",pcs:[0,4,7,10,2,8],binary:"101010011010",decimal:1429,intervals:["R","3","5","\u266D7","9","\u266D13"],aliases:["9b13","dom9b13"]},{key:"6add9",fullName:"sixth added ninth",displayName:"69",pcs:[0,4,7,9,2],binary:"101010010100",decimal:661,intervals:["R","3","5","6","9"],aliases:["6add9","69"]},{key:"M6#11",fullName:"sixth sharp eleventh",displayName:"M6#11",pcs:[0,4,7,9,6],binary:"100010110100",decimal:721,intervals:["R","3","5","6","\u266F11"],aliases:["M6#11"]},{key:"69#11",fullName:"major sixth ninth sharp eleventh",displayName:"69#11",pcs:[0,4,7,9,2,6],binary:"101010110100",decimal:725,intervals:["R","3","5","6","9","\u266F11"],aliases:["69#11"]},{key:"maj7add13",fullName:"major seventh added thirteenth",displayName:"\u2206add13",pcs:[0,4,7,11,9],binary:"100010010101",decimal:2705,intervals:["R","3","5","7","13"],aliases:["maj7add13","M7add13","\u2206add13","\u220613no9"]},{key:"maj7b13",fullName:"major seventh flat thirteenth",displayName:"\u2206b13",pcs:[0,4,7,8,11],binary:"100010011001",decimal:2449,intervals:["R","3","5","\u266D13","7"],aliases:["maj7b13","M7b13","\u2206b13"]},{key:"maj#4",fullName:"major seventh sharp eleventh",displayName:"\u2206#4",pcs:[0,4,7,11,6],binary:"100010110001",decimal:2257,intervals:["R","3","5","7","\u266F11"],aliases:["maj#4","\u2206#11"]},{key:"maj7#11add13",fullName:"major seventh sharp eleventh added thirteenth",displayName:"\u2206#11add13",pcs:[0,4,6,7,9,11],binary:"100010110101",decimal:2769,intervals:["R","3","\u266F11","5","13","7"],aliases:["maj7#11add13","\u2206#11add13","M7#11add13"]},{key:"maj9add13",fullName:"major ninth added thirteenth",displayName:"\u22069add13",pcs:[0,2,4,7,9,11],binary:"101010010101",decimal:2709,intervals:["R","9","3","5","13","7"],aliases:["maj9add13","maj13","\u220613","M13"]},{key:"9add13",fullName:"dominant ninth added thirteenth",displayName:"9add13",pcs:[0,2,4,7,9,10],binary:"101010010110",decimal:1685,intervals:["R","9","3","5","13","\u266D7"],aliases:["9add13","13no11","dom13no11"]},{key:"maj9#11",fullName:"major sharp eleventh (lydian)",displayName:"\u22069#11",pcs:[0,4,7,11,2,6],binary:"101010110001",decimal:2261,intervals:["R","3","5","7","9","\u266F11"],aliases:["maj9#11","\u22069#11"]},{key:"maj7#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"\u2206#9#11",pcs:[0,4,7,11,3,6],binary:"100110110001",decimal:2265,intervals:["R","3","5","7","\u266F9","\u266F11"],aliases:["maj7#9#11"]},{key:"M13#11",fullName:"major thirteenth sharp eleventh",displayName:"\u220613#11",pcs:[0,4,7,11,2,6,9],binary:"101010110101",decimal:2773,intervals:["R","3","5","7","9","\u266F11","13"],aliases:["M13#11"]},{key:"M7b9",fullName:"major seventh flat ninth",displayName:"\u2206b9",pcs:[0,4,7,11,1],binary:"110010010001",decimal:2195,intervals:["R","3","5","7","\u266D9"],aliases:["M7b9"]},{key:"Madd9",fullName:"major added ninth",displayName:"add9",pcs:[0,4,7,2],binary:"101010010000",decimal:149,intervals:["R","3","5","9"],aliases:["Madd9","add9"]},{key:"add11",fullName:"major added eleventh",displayName:"add11",pcs:[0,4,5,7],binary:"100011010000",decimal:177,intervals:["R","3","4","5"],aliases:["add11","Madd11","add4"]},{key:"6add11",fullName:"sixth added eleventh",displayName:"6add11",pcs:[0,4,5,7,9],binary:"100011010100",decimal:689,intervals:["R","3","4","5","6"],aliases:["6add11","6(11)","6_11"]},{key:"6_9_11",fullName:"sixth ninth eleventh",displayName:"6/9add11",pcs:[0,2,4,5,7,9],binary:"101011010100",decimal:693,intervals:["R","9","3","4","5","6"],aliases:["6_9_11","69add11","6(9,11)"]},{key:"6sus2",fullName:"sixth suspended second",displayName:"6sus2",pcs:[0,2,7,9],binary:"101000010100",decimal:645,intervals:["R","2","5","6"],aliases:["6sus2"]},{key:"6b5",fullName:"sixth flat fifth",displayName:"6b5",pcs:[0,4,6,9],binary:"100010100100",decimal:593,intervals:["R","3","\u266D5","6"],aliases:["6b5","M6b5"]},{key:"Maddb9",fullName:"major added flat ninth",displayName:"addb9",pcs:[0,4,7,1],binary:"110010010000",decimal:147,intervals:["R","3","5","\u266D9"],aliases:["Maddb9"]},{key:"Mb5",fullName:"major diminished",displayName:"b5",pcs:[0,4,6],binary:"100010100000",decimal:81,intervals:["R","3","\u266D5"],aliases:["Mb5"]},{key:"M7b5",fullName:"major seventh diminished",displayName:"\u2206b5",pcs:[0,4,6,11],binary:"100010100001",decimal:2129,intervals:["R","3","\u266D5","7"],aliases:["M7b5"]},{key:"M9b5",fullName:"major ninth diminished",displayName:"\u22069b5",pcs:[0,4,6,11,2],binary:"101010100001",decimal:2133,intervals:["R","3","\u266D5","7","9"],aliases:["M9b5"]},{key:"mb6",fullName:"minor flat sixth",displayName:"-b6",pcs:[0,3,7,8],binary:"100100011000",decimal:393,intervals:["R","\u266D3","5","\u266D6"],aliases:["mb6"]},{key:"m69",fullName:"minor sixth ninth",displayName:"-69",pcs:[0,3,7,9,2],binary:"101100010100",decimal:653,intervals:["R","\u266D3","5","6","9"],aliases:["m69"]},{key:"m7b9",fullName:"minor seventh flat 9th",displayName:"-7b9",pcs:[0,3,7,10,1],binary:"110100010010",decimal:1163,intervals:["R","\u266D3","5","\u266D7","\u266D9"],aliases:["m7b9"]},{key:"mM9",fullName:"minor/major ninth",displayName:"mM9",pcs:[0,3,7,11,2],binary:"101100010001",decimal:2189,intervals:["R","\u266D3","5","7","9"],aliases:["mM9"]},{key:"m7add11",fullName:"minor seventh added eleventh",displayName:"-7add11",pcs:[0,3,7,10,5],binary:"100101010010",decimal:1193,intervals:["R","\u266D3","5","\u266D7","11"],aliases:["m7add11"]},{key:"madd4",fullName:"minor added fourth",displayName:"-add4",pcs:[0,3,7,5],binary:"100101010000",decimal:169,intervals:["R","\u266D3","5","4"],aliases:["madd4"]},{key:"m9add11",fullName:"minor ninth added eleventh (no seventh)",displayName:"-9add11",pcs:[0,2,3,5,7],binary:"101101010000",decimal:173,intervals:["R","\u266D3","5","9","11"],aliases:["m9add11","madd9add11"]},{key:"mMaj7b6",fullName:"minor/Major seventh flat sixth",displayName:"m\u2206b6",pcs:[0,3,7,11,8],binary:"100100011001",decimal:2441,intervals:["R","\u266D3","5","7","\u266D6"],aliases:["mMaj7b6"]},{key:"mMaj9b6",fullName:"minor/Major ninth flat sixth",displayName:"m\u22069b6",pcs:[0,3,7,11,2,8],binary:"101100011001",decimal:2445,intervals:["R","\u266D3","5","7","9","\u266D6"],aliases:["mMaj9b6"]},{key:"madd9",fullName:"minor added ninth",displayName:"-add9",pcs:[0,3,7,2],binary:"101100010000",decimal:141,intervals:["R","\u266D3","5","9"],aliases:["madd9"]},{key:"m7#5",fullName:"minor seventh sharp fifth",displayName:"-7+",pcs:[0,3,8,10],binary:"100100001010",decimal:1289,intervals:["R","\u266D3","\u266F5","\u266D7"],aliases:["m7#5"]},{key:"m9#5",fullName:"minor ninth sharp fifth",displayName:"-9+",pcs:[0,3,8,10,2],binary:"101100001010",decimal:1293,intervals:["R","\u266D3","\u266F5","\u266D7","9"],aliases:["m9#5"]},{key:"m11A",fullName:"augmented minor eleventh",displayName:"-11+",pcs:[0,3,8,10,2,5],binary:"101101001010",decimal:1325,intervals:["R","\u266D3","\u266F5","\u266D7","9","11"],aliases:["m11A"]},{key:"mb6b9",fullName:"minor flat sixth flat ninth",displayName:"-b6b9",pcs:[0,3,7,8,1],binary:"110100011000",decimal:395,intervals:["R","\u266D3","5","\u266D6","\u266D9"],aliases:["mb6b9"]},{key:"m9b5",fullName:"minor ninth flat fifth",displayName:"\xF89",pcs:[0,3,6,10,2],binary:"101100100010",decimal:1101,intervals:["R","\u266D3","\u266D5","\u266D7","9"],aliases:["m9b5","\xF89"]},{key:"o7M7",fullName:"diminished seventh Major seventh",displayName:"\xB07M7",pcs:[0,3,6,9,11],binary:"100100100101",decimal:2633,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","7"],aliases:["o7M7"]},{key:"oM7",fullName:"diminished/Major seventh",displayName:"\xB0M7",pcs:[0,3,6,11],binary:"100100100001",decimal:2121,intervals:["R","\u266D3","\u266D5","7"],aliases:["oM7"]},{key:"alt7",fullName:"altered",displayName:"alt7",pcs:[0,4,10,1],binary:"110010000010",decimal:1043,intervals:["R","3","\u266D7","\u266D9"],aliases:["alt7"]},{key:"7#11b13",fullName:"dominant flat sixth flat fifth",displayName:"7#11b13",pcs:[0,4,7,10,6,8],binary:"100010111010",decimal:1489,intervals:["R","3","5","\u266D7","\u266F11","\u266D13"],aliases:["7#11b13"]},{key:"7add6",fullName:"dominant added thirteenth",displayName:"7add6",pcs:[0,4,7,9,10],binary:"100010010110",decimal:1681,intervals:["R","3","5","6","\u266D7"],aliases:["7add6"]},{key:"7#9#11",fullName:"dominant sharp ninth sharp eleventh",displayName:"7#9#11",pcs:[0,4,7,10,3,6],binary:"100110110010",decimal:1241,intervals:["R","3","5","\u266D7","\u266F9","\u266F11"],aliases:["7#9#11"]},{key:"13#9#11",fullName:"dominant thirteenth sharp ninth sharp eleventh",displayName:"13#9#11",pcs:[0,4,7,10,3,6,9],binary:"100110110110",decimal:1753,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","13"],aliases:["13#9#11"]},{key:"7#9#11b13",fullName:"dominanth flat thirteenth sharp ninth sharp eleventh",displayName:"7#9#11b13",pcs:[0,4,7,10,3,6,8],binary:"100110111010",decimal:1497,intervals:["R","3","5","\u266D7","\u266F9","\u266F11","\u266D13"],aliases:["7#9#11b13"]},{key:"13#9",fullName:"dominant thirteenth sharp ninth",displayName:"13#9",pcs:[0,4,7,10,3,5,9],binary:"100111010110",decimal:1721,intervals:["R","3","5","\u266D7","\u266F9","11","13"],aliases:["13#9"]},{key:"7#9b13",fullName:"dominant sharp ninth flat thirteenth",displayName:"7#9b13",pcs:[0,4,7,10,3,8],binary:"100110011010",decimal:1433,intervals:["R","3","5","\u266D7","\u266F9","\u266D13"],aliases:["7#9b13"]},{key:"9#11",fullName:"dominant ninth sharp eleventh",displayName:"9#11",pcs:[0,4,7,10,2,6],binary:"101010110010",decimal:1237,intervals:["R","3","5","\u266D7","9","\u266F11"],aliases:["9#11"]},{key:"13#11",fullName:"dominant thirteenth sharp eleventh",displayName:"13#11",pcs:[0,4,7,10,2,6,9],binary:"101010110110",decimal:1749,intervals:["R","3","5","\u266D7","9","\u266F11","13"],aliases:["13#11"]},{key:"9#11b13",fullName:"dominant ninth sharp eleventh flat thirteenth",displayName:"9#11b13",pcs:[0,4,7,10,2,6,8],binary:"101010111010",decimal:1493,intervals:["R","3","5","\u266D7","9","\u266F11","\u266D13"],aliases:["9#11b13"]},{key:"7b9#11",fullName:"dominant flat ninth sharp eleventh",displayName:"7b9#11",pcs:[0,4,7,10,1,6],binary:"110010110010",decimal:1235,intervals:["R","3","5","\u266D7","\u266D9","\u266F11"],aliases:["7b9#11"]},{key:"13b9#11",fullName:"dominant thirteenth flat ninth sharp eleventh",displayName:"13b9#11",pcs:[0,4,7,10,1,6,9],binary:"110010110110",decimal:1747,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","13"],aliases:["13b9#11"]},{key:"7b9b13#11",fullName:"dominant flat thirteenth flat ninth sharp eleventh",displayName:"7b9b13#11",pcs:[0,4,7,10,1,6,8],binary:"110010111010",decimal:1491,intervals:["R","3","5","\u266D7","\u266D9","\u266F11","\u266D13"],aliases:["7b9b13#11"]},{key:"13b9",fullName:"dominant thirteenth flat ninth",displayName:"13b9",pcs:[0,4,7,10,1,5,9],binary:"110011010110",decimal:1715,intervals:["R","3","5","\u266D7","\u266D9","11","13"],aliases:["13b9"]},{key:"7b9b13",fullName:"dominant flat thirteenth flat ninth",displayName:"7b9b13",pcs:[0,4,7,10,1,8],binary:"110010011010",decimal:1427,intervals:["R","3","5","\u266D7","\u266D9","\u266D13"],aliases:["7b9b13"]},{key:"7b9#9",fullName:"dominant flat ninth sharp ninth",displayName:"7b9#9",pcs:[0,3,4,7,10,1],binary:"110110010010",decimal:1179,intervals:["R","\u266D3","3","5","\u266D7","\u266D9"],aliases:["7b9#9"]},{key:"7#5#9",fullName:"altered dominant",displayName:"7#5#9",pcs:[0,4,8,10,3],binary:"100110001010",decimal:1305,intervals:["R","3","\u266F5","\u266D7","\u266F9"],aliases:["7#5#9"]},{key:"9#5",fullName:"dominant ninth augmented",displayName:"9#5",pcs:[0,4,8,10,2],binary:"101010001010",decimal:1301,intervals:["R","3","\u266F5","\u266D7","9"],aliases:["9#5"]},{key:"9#5#11",fullName:"dominant ninth augmented sharp eleventh",displayName:"9#5#11",pcs:[0,4,8,10,2,6],binary:"101010101010",decimal:1365,intervals:["R","3","\u266F5","\u266D7","9","\u266F11"],aliases:["9#5#11"]},{key:"7#5b9",fullName:"dominant augmented flat ninth",displayName:"7#5b9",pcs:[0,4,8,10,1],binary:"110010001010",decimal:1299,intervals:["R","3","\u266F5","\u266D7","\u266D9"],aliases:["7#5b9"]},{key:"7#5b9#11",fullName:"dominant augmented flat ninth sharp eleventh",displayName:"7#5b9#11",pcs:[0,4,8,10,1,6],binary:"110010101010",decimal:1363,intervals:["R","3","\u266F5","\u266D7","\u266D9","\u266F11"],aliases:["7#5b9#11"]},{key:"13b5",fullName:"dominant thirteenth diminished",displayName:"13b5",pcs:[0,4,6,10,2,5,9],binary:"101011100110",decimal:1653,intervals:["R","3","\u266D5","\u266D7","9","11","13"],aliases:["13b5"]},{key:"9b5",fullName:"dominant ninth diminished",displayName:"9b5",pcs:[0,4,6,10,2],binary:"101010100010",decimal:1109,intervals:["R","3","\u266D5","\u266D7","9"],aliases:["9b5"]},{key:"7no5",fullName:"dominant seventh no fifth",displayName:"7no5",pcs:[0,4,10],binary:"100010000010",decimal:1041,intervals:["R","3","\u266D7"],aliases:["7no5"]},{key:"9no5",fullName:"dominant ninth no fifth",displayName:"9no5",pcs:[0,4,10,2],binary:"101010000010",decimal:1045,intervals:["R","3","\u266D7","9"],aliases:["9no5"]},{key:"13no5",fullName:"dominant thirteenth no fifth",displayName:"13no5",pcs:[0,4,10,2,5,9],binary:"101011000110",decimal:1589,intervals:["R","3","\u266D7","9","11","13"],aliases:["13no5"]},{key:"sus24",fullName:"suspended second fourth",displayName:"sus24",pcs:[0,2,5,7],binary:"101001010000",decimal:165,intervals:["R","2","4","5"],aliases:["sus24"]},{key:"b9sus",fullName:"suspended fourth flat ninth",displayName:"b9sus",pcs:[0,5,7,10,1],binary:"110001010010",decimal:1187,intervals:["R","4","5","\u266D7","\u266D9"],aliases:["b9sus"]},{key:"13sus4",fullName:"dominant thirteenth suspended fourth",displayName:"13sus4",pcs:[0,5,7,10,2,9],binary:"101001010110",decimal:1701,intervals:["R","4","5","\u266D7","9","13"],aliases:["13sus4"]},{key:"7sus4b9b13",fullName:"dominant seventh suspended fourth flat ninth flat thirteenth",displayName:"7sus4b9b13",pcs:[0,5,7,10,1,8],binary:"110001011010",decimal:1443,intervals:["R","4","5","\u266D7","\u266D9","\u266D13"],aliases:["7sus4b9b13"]},{key:"M7sus4",fullName:"major seventh suspended fourth",displayName:"M7sus4",pcs:[0,5,7,11],binary:"100001010001",decimal:2209,intervals:["R","4","5","7"],aliases:["M7sus4"]},{key:"M9sus4",fullName:"major ninth suspended fourth",displayName:"M9sus4",pcs:[0,5,7,11,2],binary:"101001010001",decimal:2213,intervals:["R","4","5","7","9"],aliases:["M9sus4"]},{key:"M7#5sus4",fullName:"major seventh augmented suspended fourth",displayName:"M7#5sus4",pcs:[0,5,11,8],binary:"100001001001",decimal:2337,intervals:["R","4","\u266F5","7"],aliases:["M7#5sus4"]},{key:"M9#5sus4",fullName:"major ninth augmented suspended fourth",displayName:"M9#5sus4",pcs:[0,5,8,11,2],binary:"101001001001",decimal:2341,intervals:["R","4","\u266F5","7","9"],aliases:["M9#5sus4"]},{key:"7b13sus",fullName:"dominant flat 13th sus",displayName:"7b13sus",pcs:[0,5,7,8],binary:"100001011000",decimal:417,intervals:["R","4","5","\u266D6"],aliases:["7b13sus"]},{key:"7#5sus4",fullName:"dominant seventh sharp fifth suspended fourth",displayName:"7#5sus4",pcs:[0,5,8,10],binary:"100001001010",decimal:1313,intervals:["R","4","\u266F5","\u266D7"],aliases:["7#5sus4"]},{key:"m#5",fullName:"minor augmented",displayName:"m#5",pcs:[0,3,8],binary:"100100001000",decimal:265,intervals:["R","\u266D3","\u266F5"],aliases:["m#5"]},{key:"maj9#5",fullName:"augmented ninth",displayName:"maj9#5",pcs:[0,4,8,11,2],binary:"101010001001",decimal:2325,intervals:["R","3","\u266F5","7","9"],aliases:["maj9#5"]},{key:"M#5add9",fullName:"augmented added ninth",displayName:"M#5add9",pcs:[0,4,8,2],binary:"101010001000",decimal:277,intervals:["R","3","\u266F5","9"],aliases:["M#5add9"]},{key:"+add#9",fullName:"augmented added sharp ninth",displayName:"+add#9",pcs:[0,4,8,3],binary:"100110001000",decimal:281,intervals:["R","3","\u266F5","\u266F9"],aliases:["+add#9"]},{key:"mb9",fullName:"minor added flat ninth",displayName:"m(\u266D9)",pcs:[0,3,7,1],binary:"110100010000",decimal:139,intervals:["R","\u266D3","5","\u266D9"],aliases:["mb9","madd\u266D9","m(\u266D9)"]},{key:"7Maj7add9",fullName:"dominant with major seventh add nine",displayName:"7(\u22067,9)",pcs:[0,4,7,10,11,2],binary:"101010010011",decimal:3221,intervals:["R","3","5","\u266D7","\u22067","9"],aliases:["7Maj7add9","7(maj7,9)","7(\u22067,9)"]},{key:"7b9add11",fullName:"dominant flat ninth added eleventh",displayName:"7(\u266D9,11)",pcs:[0,4,7,10,1,5],binary:"110011010010",decimal:1203,intervals:["R","3","5","\u266D7","\u266D9","11"],aliases:["7b9add11","7(\u266D9,11)"]},{key:"6sus4",fullName:"sixth suspended fourth",displayName:"6sus4",pcs:[0,5,7,9],binary:"100001010100",decimal:673,intervals:["R","4","5","6"],aliases:["6sus4"]},{key:"dimadd9",fullName:"diminished added ninth",displayName:"\xB0add9",pcs:[0,3,6,2],binary:"101100100000",decimal:77,intervals:["R","\u266D3","\u266D5","9"],aliases:["dimadd9","dim(9)","\xB0add9"]},{key:"dim7add9",fullName:"diminished seventh added ninth",displayName:"\xB07(9)",pcs:[0,3,6,9,2],binary:"101100100100",decimal:589,intervals:["R","\u266D3","\u266D5","\u{1D12B}7","9"],aliases:["dim7add9","dim7(9)","\xB07(9)"]},{key:"m7add13",fullName:"minor seventh added thirteenth",displayName:"-7(13)",pcs:[0,3,7,10,9],binary:"100100010110",decimal:1673,intervals:["R","\u266D3","5","\u266D7","13"],aliases:["m7add13","m7(13)","-7(13)"]},{key:"add#11",fullName:"major added sharp eleventh",displayName:"(\u266F11)",pcs:[0,4,6,7],binary:"100010110000",decimal:209,intervals:["R","3","\u266F11","5"],aliases:["add#11","(\u266F11)"]},{key:"7no3",fullName:"dominant seventh no third",displayName:"5(\u266D7)",pcs:[0,7,10],binary:"100000010010",decimal:1153,intervals:["R","5","\u266D7"],aliases:["7no3","5(7)","5(\u266D7)"]},{key:"mAdd9b13",fullName:"minor added ninth flat thirteenth",displayName:"m(9,\u266D13)",pcs:[0,2,3,7,8],binary:"101100011000",decimal:397,intervals:["R","9","\u266D3","5","\u266D13"],aliases:["mAdd9b13","m(9,\u266D13)"]},{key:"sus4_6_9",fullName:"suspended fourth with sixth and ninth",displayName:"(6,9)sus4",pcs:[0,2,5,7,9],binary:"101001010100",decimal:677,intervals:["R","9","4","5","6"],aliases:["sus4_6_9","6_9sus4","(6,9)sus4"]},{key:"m7b13",fullName:"minor seventh flat thirteenth",displayName:"-7(\u266D13)",pcs:[0,3,7,8,10],binary:"100100011010",decimal:1417,intervals:["R","\u266D3","5","\u266D13","\u266D7"],aliases:["m7b13","-7(\u266D13)","m7\u266D13"]},{key:"7sus4b13",fullName:"dominant seventh suspended fourth flat thirteenth",displayName:"7(\u266D13)sus4",pcs:[0,5,7,8,10],binary:"100001011010",decimal:1441,intervals:["R","4","5","\u266D13","\u266D7"],aliases:["7sus4b13","7(\u266D13)sus4"]},{key:"m6_9_11_b13",fullName:"minor sixth added ninth eleventh flat thirteenth",displayName:"-6(9,11,\u266D13)",pcs:[0,2,3,5,7,8,9],binary:"101101011100",decimal:941,intervals:["R","9","\u266D3","11","5","\u266D13","6"],aliases:["m6_9_11_b13","-6(9,11,\u266D13)"]},{key:"7b9no3",fullName:"dominant seventh flat ninth no third",displayName:"5(7,\u266D9)",pcs:[0,1,7,10],binary:"110000010010",decimal:1155,intervals:["R","\u266D9","5","\u266D7"],aliases:["7b9no3","5(7,\u266D9)"]},{key:"5b9",fullName:"power chord with flat ninth",displayName:"5(\u266D9)",pcs:[0,1,7],binary:"110000010000",decimal:131,intervals:["R","\u266D9","5"],aliases:["5b9","5(\u266D9)"]},{key:"M7add11",fullName:"major seventh added eleventh",displayName:"\u2206add11",pcs:[0,4,5,7,11],binary:"100011010001",decimal:2225,intervals:["R","3","4","5","\u22067"],aliases:["M7add11","\u2206add11","maj7add11"]},{key:"7sus4add13",fullName:"dominant seventh suspended fourth added thirteenth",displayName:"7(13)sus4",pcs:[0,5,7,9,10],binary:"100001010110",decimal:1697,intervals:["R","4","5","13","\u266D7"],aliases:["7sus4add13","7(13)sus4","13sus4"]},{key:"maj#9#11",fullName:"major sharp ninth sharp eleventh",displayName:"(\u266F9,\u266F11)",pcs:[0,3,4,6,7],binary:"100110110000",decimal:217,intervals:["R","\u266F9","3","\u266F11","5"],aliases:["maj#9#11","(\u266F9,\u266F11)"]},{key:"m6#11",fullName:"minor sixth sharp eleventh",displayName:"-6(\u266F11)",pcs:[0,3,6,7,9],binary:"100100110100",decimal:713,intervals:["R","\u266D3","\u266F11","5","6"],aliases:["m6#11","-6(\u266F11)"]},{key:"augMaj7add13",fullName:"augmented major seventh added thirteenth",displayName:"+\u2206(13)",pcs:[0,4,8,9,11],binary:"100010001101",decimal:2833,intervals:["R","3","\u266F5","13","\u22067"],aliases:["augMaj7add13","+\u2206(13)","+M7(13)"]},{key:"maj13sus4",fullName:"major thirteenth suspended fourth",displayName:"\u220613sus4",pcs:[0,2,5,7,9,11],binary:"101001010101",decimal:2725,intervals:["R","9","4","5","13","\u22067"],aliases:["maj13sus4","\u220613sus4","Maj7(9,13)sus4"]},{key:"maj7b9b13",fullName:"major seventh flat ninth flat thirteenth",displayName:"\u2206(\u266D9,\u266D13)",pcs:[0,1,4,7,8,11],binary:"110010011001",decimal:2451,intervals:["R","\u266D9","3","5","\u266D13","\u22067"],aliases:["maj7b9b13","\u2206(\u266D9,\u266D13)","Maj7\u266D9\u266D13"]},{key:"maj7b5add13",fullName:"major seventh flat fifth added thirteenth",displayName:"\u2206b5(13)",pcs:[0,4,6,9,11],binary:"100010100101",decimal:2641,intervals:["R","3","\u266D5","13","\u22067"],aliases:["maj7b5add13","\u2206b5(13)"]},{key:"7add11",fullName:"dominant seventh added eleventh",displayName:"7(11)",pcs:[0,4,5,7,10],binary:"100011010010",decimal:1201,intervals:["R","3","4","5","\u266D7"],aliases:["7add11","7(11)","dom7add11"]},{key:"m9b13",fullName:"minor ninth flat thirteenth",displayName:"-7(9,\u266D13)",pcs:[0,2,3,7,8,10],binary:"101100011010",decimal:1421,intervals:["R","9","\u266D3","5","\u266D13","\u266D7"],aliases:["m9b13","m7(9,\u266D13)","-7(9,\u266D13)"]},{key:"7b9b13no3",fullName:"dominant flat ninth flat thirteenth no third",displayName:"5(7,\u266D9,\u266D13)",pcs:[0,1,7,8,10],binary:"110000011010",decimal:1411,intervals:["R","\u266D9","5","\u266D13","\u266D7"],aliases:["7b9b13no3","5(7,\u266D9,\u266D13)"]},{key:"dimb9",fullName:"diminished flat ninth",displayName:"\xB0(\u266D9)",pcs:[0,1,3,6],binary:"110100100000",decimal:75,intervals:["R","\u266D9","\u266D3","\u266D5"],aliases:["dimb9","dim\u266D9","\xB0(\u266D9)"]},{key:"5_7_13",fullName:"power chord dominant seventh thirteenth",displayName:"5(7,13)",pcs:[0,7,9,10],binary:"100000010110",decimal:1665,intervals:["R","5","13","\u266D7"],aliases:["5_7_13","5(7,13)"]},{key:"Madd9add11",fullName:"major added ninth added eleventh",displayName:"add9(11)",pcs:[0,2,4,5,7],binary:"101011010000",decimal:181,intervals:["R","9","3","11","5"],aliases:["Madd9add11","add9(11)","add9add11"]},{key:"5add6",fullName:"power chord added sixth",displayName:"5(6)",pcs:[0,7,9],binary:"100000010100",decimal:641,intervals:["R","5","6"],aliases:["5add6","5(6)"]},{key:"5b13",fullName:"power chord flat thirteenth",displayName:"5(\u266D13)",pcs:[0,7,8],binary:"100000011000",decimal:385,intervals:["R","5","\u266D13"],aliases:["5b13","5(\u266D13)"]},{key:"5_7_b13",fullName:"power chord dominant seventh flat thirteenth",displayName:"5(7,\u266D13)",pcs:[0,7,8,10],binary:"100000011010",decimal:1409,intervals:["R","5","\u266D13","\u266D7"],aliases:["5_7_b13","5(7,\u266D13)"]},{key:"5Maj7",fullName:"power chord major seventh",displayName:"5\u2206",pcs:[0,7,11],binary:"100000010001",decimal:2177,intervals:["R","5","\u22067"],aliases:["5Maj7","5\u2206","5maj7"]},{key:"5_7_#11",fullName:"power chord dominant seventh sharp eleventh",displayName:"5(7,\u266F11)",pcs:[0,6,7,10],binary:"100000110010",decimal:1217,intervals:["R","\u266F11","5","\u266D7"],aliases:["5_7_#11","5(7,\u266F11)"]},{key:"5Maj7#11",fullName:"power chord major seventh sharp eleventh",displayName:"5\u2206(\u266F11)",pcs:[0,6,7,11],binary:"100000110001",decimal:2241,intervals:["R","\u266F11","5","\u22067"],aliases:["5Maj7#11","5\u2206(\u266F11)"]},{key:"aug#11",fullName:"augmented sharp eleventh",displayName:"+(\u266F11)",pcs:[0,4,6,8],binary:"100010101000",decimal:337,intervals:["R","3","\u266F11","\u266F5"],aliases:["aug#11","+(\u266F11)","augAdd#11"]},{key:"sus2b13",fullName:"suspended second flat thirteenth",displayName:"(\u266D13)sus2",pcs:[0,2,7,8],binary:"101000011000",decimal:389,intervals:["R","9","5","\u266D13"],aliases:["sus2b13","(\u266D13)sus2"]},{key:"mAdd9#11",fullName:"minor added ninth sharp eleventh",displayName:"m(9,\u266F11)",pcs:[0,2,3,6,7],binary:"101100110000",decimal:205,intervals:["R","9","\u266D3","\u266F11","5"],aliases:["mAdd9#11","m(9,\u266F11)"]},{key:"5b9b13",fullName:"power chord flat ninth flat thirteenth",displayName:"5(\u266D9,\u266D13)",pcs:[0,1,7,8],binary:"110000011000",decimal:387,intervals:["R","\u266D9","5","\u266D13"],aliases:["5b9b13","5(\u266D9,\u266D13)"]},{key:"7b9#5no3",fullName:"dominant seventh flat ninth sharp fifth no third",displayName:"(7,\u266D9,\u266F5)",pcs:[0,1,8,10],binary:"110000001010",decimal:1283,intervals:["R","\u266D9","\u266F5","\u266D7"],aliases:["7b9#5no3","5(7,\u266D9,\u266F5)"]},{key:"6#9",fullName:"major sixth sharp ninth",displayName:"6(\u266F9)",pcs:[0,3,4,7,9],binary:"100110010100",decimal:665,intervals:["R","\u266F9","3","5","6"],aliases:["6#9","6(\u266F9)"]},{key:"7b5b9",fullName:"dominant seventh flat fifth flat ninth",displayName:"7\u266D5\u266D9",pcs:[0,4,6,10,1],binary:"110010100010",decimal:1107,intervals:["R","3","\u266D5","\u266D7","\u266D9"],aliases:["7b5b9","7b9b5"]},{key:"7b5#9",fullName:"dominant seventh flat fifth sharp ninth",displayName:"7\u266D5\u266F9",pcs:[0,4,6,10,3],binary:"100110100010",decimal:1113,intervals:["R","3","\u266D5","\u266D7","\u266F9"],aliases:["7b5#9","7#9b5"]},{key:"M7#9b5",fullName:"major seventh flat fifth sharp ninth",displayName:"\u2206\u266D5\u266F9",pcs:[0,4,6,11,3],binary:"100110100001",decimal:2137,intervals:["R","3","\u266D5","7","\u266F9"],aliases:["M7#9b5","maj7#9b5","M7b5#9"]},{key:"add9no3",fullName:"added ninth no third",displayName:"add9no3",pcs:[0,7,2],binary:"101000010000",decimal:133,intervals:["R","5","9"],aliases:["add9no3","add9(no3)"]},{key:"m11b5",fullName:"minor eleventh flat fifth",displayName:"\xF811",pcs:[0,3,6,10,2,5],binary:"101101100010",decimal:1133,intervals:["R","\u266D3","\u266D5","\u266D7","9","11"],aliases:["m11b5","\xF811","m11(b5)"]}],af=new Map;for(let e of fg)af.has(e.decimal)||af.set(e.decimal,e);E();E();E();E();E();E();E();E();E();E();E();E();E();E();E();function lf(e,t={}){let n={min:0,max:100,step:1,values:[25,75],format:k=>String(k),onChange:null,label:"",names:null,steppers:!1,parse:null,span:null,readout:null,disabled:!1,hidden:!1,onUnreadable:null,...t};n.values=[...n.values],n.defaults=[...n.defaults??n.values];let r=document.createElement("div");r.className="es-range";let s=document.createElement("div");s.className="es-range-track";let a=document.createElement("div");a.className="es-range-band";let o=[0,1].map(k=>{let u=document.createElement("button");return u.type="button",u.className="es-range-thumb",u.dataset.i=String(k),u.setAttribute("role","slider"),u});s.append(a,...o);let i=document.createElement("div");i.className="es-range-scale",i.append(document.createElement("span"),document.createElement("span")),r.append(s,i),e.replaceChildren(r);let l=k=>(k-n.min)/(n.max-n.min)*100,d=k=>Number((Math.round(k/n.step)*n.step).toPrecision(12)),p=k=>Math.min(n.max,Math.max(n.min,k));function h(k,u,c=!1){if(n.disabled)return;let m=k===1?n.values[0]:n.min,g=k===0?n.values[1]:n.max,b=Math.min(g,Math.max(m,c?u:d(p(u))));b!==n.values[k]&&(n.values[k]=b,v())}let f=n.steppers?x():null;function w(){let[k,u]=n.values;r.hidden=!!n.hidden,r.classList.toggle("es-disabled",!!n.disabled),i.children[0].textContent=n.format(n.min),i.children[1].textContent=n.format(n.max),o[0].style.left=l(k)+"%",o[1].style.left=l(u)+"%",a.style.left=l(k)+"%",a.style.width=l(u)-l(k)+"%",o.forEach((c,m)=>{c.setAttribute("aria-label",n.names?.[m]??(m===0?"Range low":"Range high")),c.setAttribute("aria-valuemin",String(n.min)),c.setAttribute("aria-valuemax",String(n.max)),n.disabled?c.setAttribute("aria-disabled","true"):c.removeAttribute("aria-disabled"),c.setAttribute("aria-valuenow",String(n.values[m])),c.setAttribute("aria-valuetext",n.format(n.values[m]))}),n.label&&(r.setAttribute("role","group"),r.setAttribute("aria-label",n.label)),f?.paint()}function v(){w(),n.onChange?.(n.values[0],n.values[1])}o.forEach((k,u)=>{k.addEventListener("pointerdown",c=>{if(n.disabled)return;c.preventDefault(),k.focus({preventScroll:!0});try{k.setPointerCapture(c.pointerId)}catch{}k.classList.remove("releasing"),k.classList.add("grab"),r.classList.add("dragging");let m=b=>{let N=s.getBoundingClientRect(),S=(b.clientX-N.left)/N.width,L=n.min+S*(n.max-n.min),F=u===1?n.values[0]:n.min,T=u===0?n.values[1]:n.max;n.values[u]=d(Math.min(T,Math.max(F,L)));let _=0;L<n.min?_=(L-n.min)/(n.max-n.min)*N.width*.32:L>n.max&&(_=(L-n.max)/(n.max-n.min)*N.width*.32),_=Math.max(-26,Math.min(26,_)),k.style.setProperty("--ovr",_+"px"),v()},g=()=>{try{k.releasePointerCapture?.(c.pointerId)}catch{}k.removeEventListener("pointermove",m),k.removeEventListener("pointerup",g),k.removeEventListener("pointercancel",g),k.classList.remove("grab"),r.classList.remove("dragging"),k.classList.add("releasing"),k.style.setProperty("--ovr","0px"),setTimeout(()=>k.classList.remove("releasing"),520)};k.addEventListener("pointermove",m),k.addEventListener("pointerup",g),k.addEventListener("pointercancel",g)}),k.addEventListener("keydown",c=>{let m=n.step*12,g=n.values[u];if(c.key==="ArrowRight"||c.key==="ArrowUp")g+=c.shiftKey?m:n.step;else if(c.key==="ArrowLeft"||c.key==="ArrowDown")g-=c.shiftKey?m:n.step;else if(c.key==="PageUp")g+=n.step*10;else if(c.key==="PageDown")g-=n.step*10;else if(c.key==="Backspace"||c.key==="Delete")g=n.defaults[u];else if(c.key==="Home")g=n.min;else if(c.key==="End")g=n.max;else return;c.preventDefault(),h(u,g)})}),a.addEventListener("pointerdown",k=>{if(n.disabled)return;k.preventDefault();try{a.setPointerCapture(k.pointerId)}catch{}a.classList.add("grab"),r.classList.add("dragging");let u=s.getBoundingClientRect(),c=k.clientX,[m,g]=n.values,b=S=>{let L=(S.clientX-c)/u.width*(n.max-n.min),F=p(d(m+L)),T=p(d(g+L));F=Math.min(F,T),T=Math.max(F,T),n.values[0]=F,n.values[1]=T,v()},N=()=>{try{a.releasePointerCapture?.(k.pointerId)}catch{}a.removeEventListener("pointermove",b),a.removeEventListener("pointerup",N),a.removeEventListener("pointercancel",N),a.classList.remove("grab"),r.classList.remove("dragging")};a.addEventListener("pointermove",b),a.addEventListener("pointerup",N),a.addEventListener("pointercancel",N)});function x(){r.classList.add("es-range-stepped");let k=(b,N,S="")=>{let L=document.createElement(b);return L.className=N,L.textContent=S,L},u=k("div","es-slider-label");u.setAttribute("aria-hidden","true");let c=k("div","es-range-ends"),m=k("p","es-range-readout"),g=[0,1].map(b=>{let N=k("div","es-range-end"),S=k("span","es-range-name"),L=k("span","es-slider-valwrap");S.setAttribute("aria-hidden","true");let F=k("input","es-slider-val");Object.assign(F,{type:"text",autocomplete:"off",spellcheck:!1});let[T,_]=[[-1,"\u2212"],[1,"+"]].map(([ee,$])=>{let I=k("button","es-stepper",$);return I.type="button",ja(I,()=>h(b,n.values[b]+ee*Math.max(n.step,d((n.max-n.min)/100)))),I});L.append(T,F,_),N.append(S,L),c.append(N);let Q=Ia(F,{shown:()=>n.format(n.values[b]),editable:()=>n.parse?n.format(n.values[b]):Xr(n.values[b]),commit(ee){let $=n.parse?n.parse(ee):Da(ee)?.value;return $==null||!Number.isFinite($)?!1:(h(b,$,!Number.isInteger(n.step)),!0)},leave:()=>o[b].focus({preventScroll:!0}),onUnreadable:ee=>n.onUnreadable?.(ee)});return{name:S,input:F,less:T,more:_,field:Q}});return r.prepend(u),r.append(c,m),{paint(){let[b,N]=n.values,S=n.names??["Low","High"],L=S[0]==="Start"&&S[1]==="End",F=Math.max(...[n.min,n.max,b,N].map(T=>n.format(T).length));u.textContent=n.label,u.hidden=!n.label,g.forEach((T,_)=>{T.name.textContent=S[_],T.input.setAttribute("aria-label",`${S[_]}, type a value`),T.input.style.width=`calc(${F+.5}ch + 12px)`,T.input.readOnly=!!n.disabled,T.less.setAttribute("aria-label",`${S[_]} ${L?"earlier":"lower"}`),T.more.setAttribute("aria-label",`${S[_]} ${L?"later":"higher"}`);let Q=_===0?n.min:b,ee=_===0?N:n.max;T.less.setAttribute("aria-disabled",String(!!n.disabled||n.values[_]<=Q)),T.more.setAttribute("aria-disabled",String(!!n.disabled||n.values[_]>=ee)),T.field.paint()}),m.hidden=n.readout===!1,m.textContent=n.readout===!1?"":n.readout?n.readout(b,N):`${n.format(b)} to ${n.format(N)}${n.span?`, ${n.span(N-b)}`:""}`}}}return w(),n.onChange?.(n.values[0],n.values[1]),{el:r,get values(){return[...n.values]},update(k){Object.assign(n,k),k.values&&(n.values=[...k.values]),w()},destroy(){r.remove()}}}E();var yg=0;function df(e,t={}){let n={label:"",showLabel:!1,oneRow:!1,options:[],value:null,disabled:!1,hidden:!1,onChange:null,...t},r=`es-seg-${++yg}`,s=document.createElement("div");s.className="es-seg-field";let a=document.createElement("span");a.id=r;let o=document.createElement("div");o.className="es-seg",o.setAttribute("role","radiogroup"),o.setAttribute("aria-labelledby",r),s.append(a,o),o.addEventListener("scroll",()=>p(),{passive:!0});let i=typeof ResizeObserver=="function"?new ResizeObserver(()=>h()):null;i?.observe(o),e.replaceChildren(s);let l=()=>n.options.map(v=>typeof v=="object"?v:{value:v,label:String(v)}),d=[];function p(){if(!n.oneRow)return;let v=o.scrollLeft>1,x=o.scrollLeft+o.clientWidth<o.scrollWidth-1;o.dataset.more=v&&x?"both":v?"left":x?"right":""}function h(){if(!n.oneRow)return;let v=d.find(x=>x.checked)?.parentElement;if(v&&o.scrollWidth>o.clientWidth){let x=v.offsetLeft-28,k=v.offsetLeft+v.offsetWidth+28;x<o.scrollLeft?o.scrollLeft=x:k>o.scrollLeft+o.clientWidth&&(o.scrollLeft=k-o.clientWidth)}p()}function f(){d=l().map((v,x)=>{let k=document.createElement("label");k.className="es-seg-item";let u=document.createElement("input");u.type="radio",u.name=r,u.value=String(x);let c=document.createElement("span");return c.className="es-seg-face",c.textContent=v.label??String(v.value),v.title&&(k.title=v.title),u.addEventListener("change",()=>{!u.checked||v.value===n.value||(n.value=v.value,h(),n.onChange?.(n.value))}),k.append(u,c),u}),o.replaceChildren(...d.map(v=>v.parentElement))}function w(){s.hidden=!!n.hidden,a.textContent=n.label,a.className=n.showLabel?"es-seg-label":"es-sr-only",n.disabled?o.setAttribute("aria-disabled","true"):o.removeAttribute("aria-disabled"),o.classList.toggle("es-one-row",!!n.oneRow),l().forEach((v,x)=>{d[x].checked=v.value===n.value,d[x].disabled=!!(n.disabled||v.disabled)}),h()}return f(),w(),{el:s,get value(){return n.value},update(v){let x=d.indexOf(document.activeElement);Object.assign(n,v),v.options&&f(),w(),v.options&&x>=0&&(d.find(k=>k.checked)??d[0])?.focus()},destroy(){i?.disconnect(),s.remove()}}}E();function cf(e,t={}){let n={label:"",pressed:!1,words:["off","on"],disabled:!1,hidden:!1,onChange:null,...t},r=document.createElement("button");r.type="button",r.className="es-toggle";let s=document.createElement("span"),a=document.createElement("span");a.className="es-toggle-state",r.append(s,a),e.replaceChildren(r);function o(){r.hidden=!!n.hidden,r.disabled=!!n.disabled,r.setAttribute("aria-pressed",String(!!n.pressed)),r.setAttribute("aria-label",`${n.label}, ${n.words[n.pressed?1:0]}`),s.textContent=n.label,a.textContent=n.words[n.pressed?1:0],a.style.minWidth=`${Math.max(...n.words.map(i=>i.length))}ch`}return r.addEventListener("click",()=>{n.pressed=!n.pressed,o(),n.onChange?.(n.pressed)}),o(),{el:r,get pressed(){return!!n.pressed},update(i){Object.assign(n,i),o()},destroy(){r.remove()}}}E();var wg=0;function uf(e,t={}){let n={label:"",tabs:[],selected:null,bar:!1,hidden:!1,onChange:null,...t},r=`es-tabs-${++wg}`,s=document.createElement("div");s.setAttribute("role","tablist"),e.replaceChildren(s);let a=[],o=()=>n.tabs.filter(p=>!p.disabled);function i(){o().some(p=>p.id===n.selected)||(n.selected=o()[0]?.id??null),a=n.tabs.map(p=>{let h=document.createElement("button");return h.type="button",h.className="es-tab",h.id=`${r}-${p.id}`,h.textContent=p.label,h.disabled=!!p.disabled,h.setAttribute("role","tab"),h.addEventListener("click",()=>d(p.id)),p.panel&&(p.panel.id||=`${h.id}-panel`,p.panel.setAttribute("role","tabpanel"),p.panel.setAttribute("aria-labelledby",h.id),h.setAttribute("aria-controls",p.panel.id)),h}),s.replaceChildren(...a)}function l(){s.className=`es-tabs es-tabs-wrap${n.bar?" es-tabs-bar":""}`,s.hidden=!!n.hidden,s.setAttribute("aria-label",n.label),n.tabs.forEach((p,h)=>{let f=p.id===n.selected;a[h].setAttribute("aria-selected",String(f)),a[h].tabIndex=f?0:-1,p.panel&&(p.panel.hidden=!f)})}function d(p){p!==n.selected&&(n.selected=p,l(),n.onChange?.(p))}return s.addEventListener("keydown",p=>{let h=a.filter(v=>!v.disabled),f=h.indexOf(document.activeElement),w=f<0?null:Kp(p.key,f,h.length,{axis:"horizontal"});w!==null&&(p.preventDefault(),d(n.tabs[a.indexOf(h[w])].id),h[w].focus())}),i(),l(),{el:s,get selected(){return n.selected},update(p){let h=s.contains(document.activeElement);Object.assign(n,p),(p.tabs||"selected"in p)&&i(),l(),h&&a.find(f=>f.tabIndex===0)?.focus()},destroy(){s.remove()}}}E();var _a=Math.PI*2;function kg(e){let t=new Set;for(let n=0;n<12;n++)e>>n&1&&t.add(n);return t}function Sg(e){let t=0;for(let n of e)t|=1<<n;return t}var Ng=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"];function Gn(e,t,n,r){return[e+n*Math.sin(r),t-n*Math.cos(r)]}function Cg(e,t,n,r,s,a){let[o,i]=Gn(e,t,r,s),[l,d]=Gn(e,t,r,a),[p,h]=Gn(e,t,n,a),[f,w]=Gn(e,t,n,s);return`M ${o} ${i} A ${r} ${r} 0 0 1 ${l} ${d} L ${p} ${h} A ${n} ${n} 0 0 0 ${f} ${w} Z`}var Jr="http://www.w3.org/2000/svg";function Eg(e,t){let n=e.ownerDocument?.activeElement;return n&&n!==e&&e.contains(n)?n.dataset?.[t]:void 0}function pf(e,t={}){let n={pcs:new Set,root:null,labels:"note",names:null,colorByPc:!1,size:240,onToggle:null,...s(t)},r=document.createElementNS(Jr,"svg");r.setAttribute("viewBox","0 0 240 240"),r.setAttribute("role","group"),r.setAttribute("aria-label","Pitch-class ring"),e.replaceChildren(r);function s(l){let d={...l};return d.pcs!==void 0&&(d.pcs=typeof d.pcs=="number"?kg(d.pcs):new Set(d.pcs)),d}function a(){let l=Eg(r,"pc");r.style.width=`${n.size}px`,r.style.height=`${n.size}px`;let d=120,p=120,h=112,f=74,w=[];for(let v=0;v<12;v++){let x=(v-.5)*(_a/12)+.012,k=(v+.5)*(_a/12)-.012,u=n.pcs.has(v),c=document.createElementNS(Jr,"path");c.setAttribute("d",Cg(d,p,f,h,x,k)),c.setAttribute("fill",u?n.colorByPc?`var(--es-pc-${v})`:"var(--es-accent)":"var(--es-bg-sunken)"),c.setAttribute("stroke",u?"var(--es-border-strong)":"var(--es-border)"),c.setAttribute("stroke-width","1"),c.dataset.pc=String(v),n.onToggle&&(c.setAttribute("role","button"),c.setAttribute("tabindex","0"),c.setAttribute("aria-pressed",String(u)),c.style.cursor="pointer",c.addEventListener("click",()=>n.onToggle(v,!u)),c.addEventListener("keydown",g=>{(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),n.onToggle(v,!u))}));let m=document.createElementNS(Jr,"title");if(m.textContent=o(v),c.appendChild(m),w.push(c),n.labels!=="none"){let[g,b]=Gn(d,p,(h+f)/2,v*_a/12),N=document.createElementNS(Jr,"text");N.setAttribute("x",g),N.setAttribute("y",b),N.setAttribute("text-anchor","middle"),N.setAttribute("dominant-baseline","central"),N.setAttribute("font-size","15"),N.setAttribute("font-family","var(--es-font-sans)"),N.setAttribute("fill",u?i(v):"var(--es-fg-muted)"),N.setAttribute("pointer-events","none"),N.textContent=o(v),w.push(N)}if(n.root===v){let[g,b]=Gn(d,p,f-12,v*_a/12),N=document.createElementNS(Jr,"circle");N.setAttribute("cx",g),N.setAttribute("cy",b),N.setAttribute("r","5"),N.setAttribute("fill","var(--es-fg)"),N.setAttribute("role","img"),N.setAttribute("aria-label",`root ${o(v)}`),w.push(N)}}r.replaceChildren(...w),l!==void 0&&r.querySelector(`[data-pc="${l}"]`)?.focus()}function o(l){return n.names?.has(l)?n.names.get(l):n.labels==="pc"?String(l):Ng[l]}function i(l){return n.colorByPc?"var(--es-bg)":"var(--es-accent-fg)"}return a(),{update(l){Object.assign(n,s(l)),a()},get pcs(){return new Set(n.pcs)},get mask(){return Sg(n.pcs)},destroy(){r.remove()}}}var hn=nf(React),Rt=hn(sf),ff=hn(lf),Zr=hn(cf),mf=hn(uf),xl=hn(Qp),hf=hn(pf),Mg=hn(df),Fa=({label:e,options:t,value:n,onChange:r})=>React.createElement(Mg,{label:e,showLabel:!0,value:n,onChange:r,options:t.map(([s,a])=>({value:s,label:a}))}),ie=({small:e,quiet:t,primary:n,className:r="",...s})=>React.createElement("button",{type:"button",...s,className:["es-btn",e&&"es-small",t&&"es-quiet",n&&"es-primary",r].filter(Boolean).join(" ")});var Lg=[...new Set(SCALES.map(e=>e.family))],yl=Array.from({length:12},(e,t)=>t),Rg=(e,t)=>e>>t&1;function gf({eng:e,lane:t}){let{scaleMask:n,scaleRoot:r,scaleId:s}=t,a=e.useFlats,o=React.useMemo(()=>new Map(yl.map(d=>[d,pitchName(d,a)])),[a]);if(t.target!=="Note")return React.createElement("section",{className:"es-card dq-panel","aria-label":"Scale"},React.createElement("p",{className:"es-note"},"Lane ",t.id+1," doesn't send notes, so it has no scale. Choose Notes under Shape to give it one."));let i=d=>e.updateLane(t.id,{scaleMask:d,scaleId:recognizeScaleId(d)}),l=yl.filter(d=>Rg(n,(d-r+12)%12));return React.createElement("section",{className:"es-card dq-panel","aria-label":`Scale of lane ${t.id+1}`},React.createElement(hf,{key:String(a),pcs:l,root:r,names:o,size:220,hostProps:{className:"dq-ring"},onToggle:d=>i(n^1<<(d-r+12)%12)}),React.createElement("div",{className:"es-row"},React.createElement("label",{className:"es-field"},"Root",React.createElement("select",{className:"es-control",value:r,onChange:d=>e.updateLane(t.id,{scaleRoot:Number(d.target.value)})},yl.map(d=>React.createElement("option",{key:d,value:d},o.get(d))))),React.createElement("label",{className:"es-field"},"Scale",React.createElement("select",{className:"es-control",value:s,onChange:d=>{let p=SCALES.find(h=>h.id===d.target.value);p&&e.updateLane(t.id,{scaleId:p.id,scaleMask:p.mask})}},!SCALES.some(d=>d.id===s)&&React.createElement("option",{value:s},"Own set"),Lg.map(d=>React.createElement("optgroup",{key:d,label:d},SCALES.filter(p=>p.family===d).map(p=>React.createElement("option",{key:p.id,value:p.id},p.name)))))),React.createElement(zg,{mask:n,onChange:i})),React.createElement("div",{className:"es-row"},React.createElement(ie,{small:!0,onClick:()=>i(4095)},"All twelve"),React.createElement(ie,{small:!0,onClick:()=>i(~n&4095)},"The other notes"),React.createElement(ie,{small:!0,onClick:()=>i(1)},"Only the root"),e.lanes.length>1&&React.createElement(ie,{small:!0,onClick:()=>{e.applyScaleToAll(r,n),Qe("Every lane has this scale now.")}},"Use in every lane")),React.createElement(Fa,{label:"Name notes with",options:[["sharps","Sharps \u266F"],["flats","Flats \u266D"]],value:a?"flats":"sharps",onChange:d=>e.setUseFlats(d==="flats")}))}function zg({mask:e,onChange:t}){let[n,r]=React.useState(null),s=()=>{if(n===null)return;let a=Number(n);n.trim()&&Number.isInteger(a)&&a>=0&&a<=4095?t(a):Qe("A set number is a whole number from 0 to 4095."),r(null)};return React.createElement("label",{className:"es-field"},"Set number",React.createElement("input",{className:"es-control es-num dq-setnum",inputMode:"numeric",value:n??String(e&4095),onChange:a=>r(a.target.value),onBlur:s,onKeyDown:a=>{a.key==="Enter"&&s(),a.key==="Escape"&&r(null)}}))}E();E();var Kn=()=>typeof window.__JUCE__<"u",Yn=e=>({CC:`CC ${e.targetDetail}`,PitchBend:"Pitch bend",Note:"Notes"})[e.target]??e.target;function bf(e){let t=SCALES.find(n=>n.id===e);return t?t.family==="Pentatonic"&&/^(Major|Minor)$/.test(t.name)?`${t.name} pentatonic`:{Bebop:`${t.name} bebop`,Chordal:`${t.name} chord`}[t.family]??t.name:"own set"}var vf=(e,t)=>pitchName(e,t)+(Math.floor(e/12)-1),xf=(e,t,n)=>e==="Note"?vf(Math.round(t),n):String(Math.round(t));function yf(e){let t=/^\s*([a-g])([#♯b♭]?)(-?\d+)\s*$/i.exec(e);if(!t){let n=Number(e);return e.trim()&&Number.isInteger(n)?n:null}return"c d ef g a b".indexOf(t[1].toLowerCase())+(/[#♯]/.test(t[2])?1:t[2]?-1:0)+(Number(t[3])+1)*12}var Oa=e=>!!(e.curve&&e.enabled);function wl(e,t,n){let{value:r,semitone:s}=applyLane(e,sampleLaneQuantized(e,t));return e.target==="Note"&&s!=null?vf(s,n):String(Math.round(r*(e.target==="PitchBend"?16383:127)))}var Ag=e=>e.curves?.length?e.curves:[e.curve];function kl(e,t,n){let r=t.map(s=>[s.id,Ag(s)]);for(let s of t)e.clearLane(s.id);Qn(`Cleared ${n}`,{undo:()=>{for(let[s,a]of r)a.forEach((o,i)=>{o&&e.setCurve(s,o,i)})}})}var Tg=[{id:"b0",name:"Slow arch",target:"CC",curve:makeSineCurve(64,.5,.4,.8,0)},{id:"b1",name:"Fast zigzag",target:"CC",curve:makeSineCurve(64,.5,.35,3,0)},{id:"b2",name:"Pentatonic glide",target:"Note",curve:makeSineCurve(64,.5,.3,1.5,Math.PI/4)},{id:"b3",name:"Breath swell",target:"Aftertouch",curve:makeSineCurve(64,.4,.35,.6,Math.PI/6)},{id:"b4",name:"Stutter",target:"CC",curve:makeSineCurve(64,.5,.45,6,0)}],Sf="dq-library",wf=["quantizeX","quantizeY","xDivisions","yDivisions","rangeMin","rangeMax","scaleId","scaleRoot","scaleMask","midiNotes"];function Pg(){try{return(JSON.parse(localStorage.getItem(Sf))??[]).map(e=>({...e,curve:e.curve?new Float32Array(e.curve):null}))}catch{return[]}}function Dg(e){try{return localStorage.setItem(Sf,JSON.stringify(e.map(t=>({...t,curve:t.curve?Array.from(t.curve):null})))),!0}catch{return!1}}function Nf(){let[e,t]=React.useState(Pg),n=React.useRef(e);return{items:e,set:s=>{n.current=s(n.current),t(n.current),Dg(n.current)||Qe("This browser wouldn't keep the curves: they last until the page closes.")}}}function Cf({eng:e,lane:t,library:n}){let[r,s]=React.useState(""),a=l=>{if(l.preventDefault(),!t.curve){Qe(`Lane ${t.id+1} is empty. Draw a curve first.`);return}let d=new Date().toLocaleString("en",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}),p={id:`${Date.now()}-${Math.random().toString(36).slice(2,6)}`,name:r.trim()||`${Yn(t)}, ${d}`,target:t.target,curve:t.curve};for(let h of wf)p[h]=t[h]??null;n.set(h=>[...h,p]),s(""),Qe(`Saved "${p.name}".`)},o=l=>{e.setCurve(t.id,l.curve);let d=Object.fromEntries(wf.filter(p=>l[p]!=null).map(p=>[p,l[p]]));Object.keys(d).length&&e.updateLane(t.id,d),Qe(`"${l.name}" is in lane ${t.id+1}.`)},i=l=>{let d=n.items.indexOf(l);n.set(p=>p.filter(h=>h.id!==l.id)),Qn(`Removed "${l.name}"`,{undo:()=>n.set(p=>p.toSpliced(d,0,l))})};return React.createElement("section",{className:"es-card dq-panel",id:"dq-curves","aria-label":"Curves"},React.createElement("form",{className:"es-row",onSubmit:a},React.createElement("label",{className:"es-field dq-savename"},"Name ",React.createElement("input",{className:"es-control",value:r,placeholder:"Named by the time if left empty",onChange:l=>s(l.target.value)})),React.createElement(ie,{primary:!0,type:"submit"},"Save curve")),React.createElement("h3",null,"Saved"),n.items.length?React.createElement("ul",{className:"es-list"},n.items.map(l=>React.createElement(kf,{key:l.id,q:l,lane:t,onLoad:o,onRemove:i}))):React.createElement("p",{className:"es-note"},"None yet. Save curve keeps the one in lane ",t.id+1,", with its range, grid and scale."),React.createElement("h3",null,"To start from"),React.createElement("ul",{className:"es-list"},Tg.map(l=>React.createElement(kf,{key:l.id,q:l,lane:t,onLoad:o}))))}function kf({q:e,lane:t,onLoad:n,onRemove:r}){return React.createElement("li",{className:"es-list-row dq-curve"},React.createElement("button",{type:"button",className:"dq-curve-open",onClick:()=>n(e),"aria-label":`Put "${e.name}" in lane ${t.id+1}`},React.createElement("svg",{width:"64",height:"32",viewBox:"0 0 64 32","aria-hidden":"true"},React.createElement(CurvePath,{curve:e.curve,w:64,h:32,stroke:t.color,width:2})),React.createElement("span",null,React.createElement("b",null,e.name),React.createElement("small",null,{CC:"Drawn for CC",Note:"Drawn for notes",PitchBend:"Drawn for pitch bend",Aftertouch:"Drawn for aftertouch"}[e.target]))),r&&React.createElement(ie,{small:!0,onClick:()=>r(e),"aria-label":`Remove "${e.name}"`},"Remove"))}var Lf={fwd:"forward",rev:"reverse",pp:"pingpong"},Rf={forward:"fwd",reverse:"rev",pingpong:"pp"},zf=e=>({...Ta(),clockRunning:!!e}),es=e=>String(Math.round(e)),Ef=e=>`${Math.round(e)}%`;function Af(){let e=window.useDrawnQurveEngine({mode:"standard"}),t=Jp(e),n=Nf(),r=e.lanes.find(b=>b.id===e.focus)??e.lanes[0],[s,a]=React.useState("shape"),o=React.useRef(null),i=React.useRef(null),l=b=>{a(b),setTimeout(()=>{matchMedia("(max-width: 900px)").matches&&i.current?.scrollIntoView({block:"start"})})},d=React.useRef(e);d.current=e,React.useEffect(()=>Gp(()=>d.current.setPlaying(b=>!b)),[]),React.useEffect(()=>{let b=N=>{if(!Yp(N)||document.querySelector("dialog[open]"))return;if(N.key==="?"){N.preventDefault(),o.current?.showModal();return}let S=d.current.lanes[Number(N.key)-1];S&&(N.preventDefault(),d.current.setFocus(S.id))};return window.addEventListener("keydown",b),()=>window.removeEventListener("keydown",b)},[]);let p=bf(r.scaleId),h=`${Yn(r)}${r.target==="Note"?`, ${pitchName(r.scaleRoot,e.useFlats)} ${p}`:""}, channel ${r.channel}`;React.useEffect(()=>{Ap({label:`Lane ${r.id+1}`,detail:h})},[r.id,h]);let{inputs:f,outputs:w,inputId:v,outputId:x,setInputId:k,setOutputId:u}=t;React.useEffect(()=>{Tp({...Kn()||!navigator.requestMIDIAccess?{}:{midi:{inputs:f.map(({id:b,name:N})=>({id:b,name:N})),outputs:w.map(({id:b,name:N})=>({id:b,name:N})),selectedInId:v,selectedOutId:x,noneOption:"Not connected",onSelectIn:b=>k(b||null),onSelectOut:b=>u(b||null)}},library:{count:n.items.length,onToggle:()=>{l("curves"),setTimeout(()=>document.querySelector("#dq-curves input")?.focus())}}})},[f,w,v,x,n.items.length]);let c=React.useRef(r);React.useEffect(()=>{c.current.id===r.id&&c.current.target!=="Note"&&r.target==="Note"&&Qe(`Lane ${r.id+1} sends notes now, held to ${pitchName(r.scaleRoot,e.useFlats)} ${p}. Scale, beside Shape, changes them.`),c.current=r},[r.id,r.target]);let m=()=>kl(e,e.lanes,"every lane"),g=()=>{e.panic();let b=Kn()||t.silence();Qe(b?"Every note is off, on all sixteen channels.":"No MIDI output is connected, so no note is sounding from here.")};return React.createElement("div",{className:"dq"},React.createElement("div",{className:"dq-bar"},React.createElement(xl,{direction:Lf[e.direction],state:zf(e.playing),clock:null,loop:{mode:e.syncOn?"sync":"free",beats:e.beats,seconds:1/e.speed},onDirection:b=>e.setDirection(Rf[b]),onToggle:()=>e.setPlaying(!e.playing),onLoop:b=>{b.mode==="sync"!==e.syncOn?e.setSyncOn(b.mode==="sync"):b.mode==="sync"?e.setBeats(b.beats):e.setSpeed(1/b.seconds)}}),React.createElement("span",{className:"dq-bar-end"},React.createElement(ie,{onClick:g},"Stop all notes"),React.createElement(ie,{onClick:m,disabled:!e.lanes.some(Oa)},"Clear every lane"),React.createElement(ie,{onClick:()=>o.current?.showModal()},"Help"))),React.createElement("div",{className:"dq-main"},React.createElement("section",{className:"dq-draw","aria-label":"Canvas"},React.createElement(Ig,{eng:e,lane:r,recorder:t}),React.createElement(_g,{eng:e,lane:r})),React.createElement("div",{className:"dq-side"},React.createElement(Og,{eng:e,recorder:t,lane:r}),React.createElement(mf,{label:"The lane in hand",bar:!0,selected:s,onChange:l,tabs:[{id:"shape",label:"Shape"},{id:"scale",label:"Scale"},{id:"curves",label:"Curves"}]}),React.createElement("div",{ref:i,className:"dq-open"},s==="shape"&&React.createElement(Hg,{eng:e,lane:r}),s==="scale"&&React.createElement(gf,{eng:e,lane:r}),s==="curves"&&React.createElement(Cf,{eng:e,lane:r,library:n})))),React.createElement(Gg,{dialog:o}))}function Ig({eng:e,lane:t,recorder:n}){let r=React.useRef(null),[s,a]=React.useState({w:600,h:360});React.useLayoutEffect(()=>{let l=()=>{let{width:p,height:h}=r.current.getBoundingClientRect();a({w:Math.max(200,Math.floor(p)-2),h:Math.max(100,Math.floor(h)-2)})};if(l(),typeof ResizeObserver>"u")return;let d=new ResizeObserver(l);return d.observe(r.current),()=>d.disconnect()},[]);let o=t.target==="Note",i=n.armedLane===t.id;return React.createElement("div",{className:"dq-canvas",ref:r,onContextMenu:l=>l.preventDefault()},React.createElement(CurveCanvas,{width:s.w,height:s.h,lanes:e.lanes,focus:t.id,phase:e.phase,lanePhases:e.lanePhases,qurvePhases:e.qurvePhases,activeQurve:e.activeQurves?.[t.id]??0,setCurve:e.setCurve,showScaleBanding:o,showAxisNotes:o,gridX:t.xDivisions??4,gridY:t.yDivisions??4,quantizeX:!!t.quantizeX,quantizeY:!!t.quantizeY,useFlats:e.useFlats}),React.createElement(jg,{lane:t,phase:e.lanePhases?.[t.id]??e.phase,size:s,useFlats:e.useFlats}),o&&React.createElement(Zp,{lane:t,w:s.w,h:s.h,liveRecRef:i?n.liveRecRef:null,isRecording:n.isRecording&&i,liveRecTick:n.liveRecTick}))}function jg({lane:e,phase:t,size:n,useFlats:r}){if(!Oa(e))return null;let{value:s}=applyLane(e,sampleLaneQuantized(e,t)),a=t*n.w,o=a>n.w*.72;return React.createElement("div",{className:"dq-readout","aria-hidden":"true",style:{left:o?Math.max(4,a-100):a+14,top:Math.max(4,Math.min((1-s)*n.h-22,n.h-50)),color:e.color}},React.createElement("b",null,wl(e,t,r)),React.createElement("span",null,Yn(e)))}function Mf({label:e,options:t,value:n,onChange:r}){return React.createElement("span",{className:"dq-picks",role:"group","aria-label":e},t.map(([s,a])=>React.createElement(ie,{key:a,small:!0,"aria-pressed":n===s,onClick:()=>r(s)},a)))}function _g({eng:e,lane:t}){let n=a=>e.updateLane(t.id,a),r=Math.max(1,Math.round((t.rangeMax-t.rangeMin)*127)),s=t.target==="Note"?[[r,"Semitones"],[Math.round(r/4),"Thirds"],[Math.round(r/7),"Fifths"],[Math.round(r/12),"Octaves"]].filter(([a])=>a>=2&&a<=24):[[2,"2"],[4,"4"],[8,"8"],[16,"16"],[24,"24"]];return React.createElement("div",{className:"es-card dq-grid",role:"group","aria-label":`Grid of lane ${t.id+1}`},React.createElement("div",null,React.createElement(Zr,{label:"Snap time",pressed:!!t.quantizeX,onChange:a=>n({quantizeX:a})}),React.createElement(Rt,{compact:!0,label:"Steps across",curve:"int",min:2,max:32,step:1,default:4,value:t.xDivisions??4,format:es,onChange:a=>n({xDivisions:Math.round(a)})}),React.createElement(Mf,{label:"Steps across",options:[[4,"4"],[8,"8"],[16,"16"],[32,"32"]],value:t.xDivisions,onChange:a=>n({xDivisions:a})})),React.createElement("div",null,React.createElement(Zr,{label:"Snap values",pressed:!!t.quantizeY,onChange:a=>n({quantizeY:a})}),React.createElement(Rt,{compact:!0,label:"Steps up",curve:"int",min:2,max:24,step:1,default:4,value:t.yDivisions??4,format:es,onChange:a=>n({yDivisions:Math.round(a)})}),React.createElement(Mf,{label:"Steps up",options:s,value:t.yDivisions,onChange:a=>n({yDivisions:a})})))}var Fg=4;function Og({eng:e,recorder:t,lane:n}){let[r,s]=React.useState(!1),a=()=>{s(!0),e.addLane(),setTimeout(()=>s(!1),500)};return React.createElement("section",{className:"es-card dq-lanes","aria-labelledby":"dq-lanes-h"},React.createElement("header",null,React.createElement("h2",{id:"dq-lanes-h"},"Lanes"),Kn()&&e.lanes.length<Fg&&React.createElement(ie,{small:!0,disabled:r,onClick:a},"Add a lane")),React.createElement("ul",{className:"es-list"},e.lanes.map(o=>React.createElement(Ug,{key:o.id,eng:e,l:o,current:o.id===n.id}))),React.createElement(Bg,{eng:e,lane:n,recorder:t}))}function Ug({eng:e,l:t,current:n}){let r=`Lane ${t.id+1}`,s=t.visible===!1;return React.createElement("li",{className:"es-list-row dq-lane","aria-current":n?"true":void 0},React.createElement("button",{type:"button",className:"dq-lane-name","aria-pressed":n,onClick:()=>e.setFocus(t.id)},React.createElement("svg",{width:"26",height:"12",viewBox:"0 0 26 12","aria-hidden":"true"},React.createElement("line",{x1:"2",x2:"24",y1:"6",y2:"6",stroke:t.color,strokeWidth:"4",strokeDasharray:t.dash})),React.createElement("span",null,React.createElement("b",null,r),React.createElement("small",null,Yn(t),t.curve?"":", nothing drawn")),React.createElement("span",{className:"es-num","aria-hidden":"true"},Oa(t)?wl(t,e.lanePhases?.[t.id]??e.phase,e.useFlats):"\u2013")),React.createElement(ie,{small:!0,"aria-pressed":!t.enabled,"aria-label":`Mute ${r.toLowerCase()}`,onClick:()=>e.updateLane(t.id,{enabled:!t.enabled})},"Mute"),React.createElement(ie,{small:!0,"aria-pressed":s,"aria-label":`Hide ${r.toLowerCase()} on the canvas`,onClick:()=>e.updateLane(t.id,{visible:s})},"Hide"))}function Bg({eng:e,lane:t,recorder:n}){let r=n.armedLane===t.id,s=n.isRecording,a=r?n.midiActivity.tick===0?"Waiting for MIDI.":n.midiActivity.inRange?"MIDI is arriving.":"MIDI is arriving, outside this lane's range or channel.":"",o=()=>{!s&&!r&&n.setArmedLane(t.id),n.toggleRecording(),Qe(s?"Recording stopped.":`Recording into lane ${t.id+1}. Press Stop recording to turn it into a curve.`)};return React.createElement(React.Fragment,null,t.target==="Note"&&React.createElement(qg,{eng:e,lane:t}),React.createElement("div",{className:"es-row"},React.createElement(ie,{small:!0,disabled:!$g(t),onClick:()=>kl(e,[t],`lane ${t.id+1}`)},"Clear lane ",t.id+1),Kn()&&e.lanes.length>1&&React.createElement(ie,{small:!0,onClick:()=>e.removeLane(t.id)},"Remove lane ",t.id+1),n.hasAccess&&React.createElement(React.Fragment,null,React.createElement(ie,{small:!0,"aria-pressed":r,onClick:()=>n.setArmedLane(t.id)},"Listen for MIDI"),React.createElement(ie,{small:!0,className:"dq-record","aria-pressed":s,onClick:o},s?"Stop recording":"Record"))),a&&React.createElement("p",{className:"es-note"},a))}var $g=e=>(e.curves?.length?e.curves:[e.curve]).some(Boolean);function qg({eng:e,lane:t}){let n=t.curves?.length?t.curves:[t.curve],r=Math.min(e.activeQurves?.[t.id]??0,n.length-1),s=()=>{let a=n[r];e.removeQurve(t.id,r),Qn(`Curve ${r+1} removed from lane ${t.id+1}`,{undo:()=>{e.addQurve(t.id),a&&e.setCurve(t.id,a,n.length-1)}})};return React.createElement("div",{className:"es-row"},React.createElement("span",{className:"dq-picks",role:"group","aria-label":`Curves in lane ${t.id+1}`},n.map((a,o)=>React.createElement(ie,{key:o,small:!0,"aria-pressed":o===r,"aria-label":`Curve ${o+1}${a?"":", empty"}`,onClick:()=>e.selectQurve(t.id,o)},o+1))),n.length<(window.MAX_QURVES??4)&&React.createElement(ie,{small:!0,onClick:()=>e.addQurve(t.id)},"Add a curve"),n.length>1&&React.createElement(ie,{small:!0,onClick:s},"Remove curve ",r+1))}var Vg=[["CC","CC"],["Aftertouch","Aftertouch"],["PitchBend","Pitch bend"],["Note","Notes"]];function Hg({eng:e,lane:t}){let n=o=>e.updateLane(t.id,o),r=t.target==="PitchBend"?16383:127,s=o=>xf(t.target,o,e.useFlats),a=!t.useGlobalPlayback;return React.createElement("section",{className:"es-card dq-panel","aria-label":`Shape of lane ${t.id+1}`},React.createElement(Fa,{label:"Sends",options:Vg,value:t.target,onChange:o=>n({target:o})}),t.target==="CC"&&React.createElement(React.Fragment,null,React.createElement(Rt,{label:"CC number",curve:"int",min:0,max:127,step:1,default:74,value:t.targetDetail,format:es,onChange:o=>n({targetDetail:Math.round(o)})}),Kn()&&React.createElement(Wg,{eng:e,lane:t})),React.createElement(Rt,{label:"MIDI channel",curve:"int",min:1,max:16,step:1,default:1,value:t.channel,format:es,onChange:o=>n({channel:Math.round(o)})}),React.createElement(ff,{key:`${t.id} ${r} ${t.target} ${e.useFlats}`,label:"Output range",names:["Lowest","Highest"],steppers:!0,min:0,max:r,step:1,values:[Math.round(t.rangeMin*r),Math.round(t.rangeMax*r)],format:s,parse:t.target==="Note"?yf:void 0,onChange:(o,i)=>{o===Math.round(t.rangeMin*r)&&i===Math.round(t.rangeMax*r)||n({rangeMin:o/r,rangeMax:i/r})}}),t.target==="Note"&&React.createElement(React.Fragment,null,React.createElement(Rt,{label:"Velocity",curve:"int",min:1,max:127,step:1,default:100,value:t.velocity,format:es,onChange:o=>n({velocity:Math.round(o)})}),React.createElement(Zr,{label:"Legato",pressed:!!t.legato,onChange:o=>n({legato:o})})),React.createElement(Rt,{label:"Smoothing",min:0,max:100,step:1,default:0,ends:["at once","slow"],value:t.smooth*100,format:Ef,onChange:o=>n({smooth:o/100})}),React.createElement(Rt,{label:"Starts at",curve:"int",min:0,max:100,step:1,default:0,value:t.phaseOffset??0,format:o=>`${Ef(o)} of the curve`,parse:parseFloat,onChange:o=>n({phaseOffset:Math.round(o)})}),React.createElement("div",{className:"dq-own"},React.createElement(Zr,{label:"Plays at its own pace",pressed:a,onChange:o=>n(o?{useGlobalPlayback:!1,laneDirection:e.direction,laneSpeedMul:e.syncOn?1:e.speed}:{useGlobalPlayback:!0,enabled:!0})}),a&&React.createElement(React.Fragment,null,React.createElement(xl,{label:`Playback of lane ${t.id+1}`,clock:null,direction:Lf[t.laneDirection??"fwd"],state:zf(t.enabled),onDirection:o=>n({laneDirection:Rf[o],enabled:!0}),onToggle:()=>n({enabled:!t.enabled})}),React.createElement(Rt,{label:"Speed",curve:"exp",min:.1,max:10,default:1,value:t.laneSpeedMul??1,format:o=>`${o.toFixed(2)}\xD7`,parse:parseFloat,onChange:o=>n({laneSpeedMul:o})}),React.createElement("p",{className:"es-note"},"Pausing here is the same as muting the lane."))))}function Wg({eng:e,lane:t}){let[n,r]=React.useState(null);return React.useEffect(()=>{n!==null&&t.targetDetail!==n&&(r(null),Qe(`Lane ${t.id+1} sends CC ${t.targetDetail}.`))},[t.targetDetail]),React.useEffect(()=>()=>e.cancelTeach?.(),[t.id]),React.createElement("div",{className:"es-row"},React.createElement(ie,{small:!0,"aria-pressed":n!==null,onClick:()=>{n===null?(e.beginTeach(t.id),r(t.targetDetail)):(e.cancelTeach(),r(null))}},"Learn the CC"),n!==null&&React.createElement("span",{className:"es-note"},"Move a control on your controller."))}var Qg=[["Draw","Left to right is one loop, bottom to top is low to high. Drawing again replaces the curve. With the keyboard, Tab to the canvas: Left and Right pick a point, Up and Down move it."],["Lanes","Each lane is its own stream of MIDI, with its own curve, channel, grid and scale. A note lane holds up to four curves that play together."],["Grid","Snap time and Snap values step what is played, not what you drew. The dashed line shows the steps."],["Scale","A note lane plays only the notes of its scale. Press a note on the ring to add or remove it."],["Curves","Keep a curve with its range, grid and scale, and put it in any lane."],["Record","With a MIDI input, Record turns what you play into the curve of the lane in hand."],["Keys","Space plays and pauses, 1 to 4 choose a lane, ? opens this. The single-key ones can be turned off under Display and play."]];function Gg({dialog:e}){return React.createElement("dialog",{className:"es-dialog",ref:e,"aria-labelledby":"dq-help-h"},React.createElement("h2",{id:"dq-help-h"},"How DrawnQurve works"),React.createElement("dl",{className:"dq-help"},Qg.map(([t,n])=>React.createElement(React.Fragment,{key:t},React.createElement("dt",null,t),React.createElement("dd",null,n)))),React.createElement(ie,{primary:!0,onClick:()=>e.current.close()},"Close"))}E();function we(e,t){typeof window.__JUCE__<"u"&&window.__JUCE__.backend&&window.__JUCE__.backend.emitEvent(e,t)}function ts(e,t){typeof window.__JUCE__<"u"&&window.__JUCE__.backend&&window.__JUCE__.backend.addEventListener(e,t)}if(typeof window<"u"&&!window.__juceLogPatched){window.__juceLogPatched=!0;for(let e of["log","warn","error"]){let t=console[e].bind(console);console[e]=(...n)=>{t(...n);try{let r=n.map(s=>{if(s==null)return String(s);if(typeof s=="object")try{return JSON.stringify(s)}catch{return String(s)}return String(s)}).join(" ");we("log",{level:e,msg:r})}catch{}}}}function Tf(e,t){return`l${e}_${t}`}function Ua(e){let t=new Float32Array(256);if(Array.isArray(e))for(let n=0;n<256;n++)t[n]=e[n]??.5;return t}function Kg(e){if(!e)return null;let t=new Array(e.length);for(let n=0;n<e.length;n++)t[n]=e[n];return t}var Yg=[["target","msgType",e=>["CC","Aftertouch","PitchBend","Note"][Math.round(e)]??"CC",e=>["CC","Aftertouch","PitchBend","Note"].indexOf(e)/3],["targetDetail","ccNumber",e=>Math.round(e),e=>e/127],["channel","midiChannel",e=>Math.round(e),e=>(e-1)/15],["smooth","smoothing",e=>e,e=>e],["rangeMin","minOutput",e=>e,e=>e],["rangeMax","maxOutput",e=>e,e=>e],["velocity","noteVelocity",e=>Math.round(e),e=>e/127],["oneShot","loopMode",e=>e>.5,e=>e?1:0],["legato","legatoMode",e=>e>.5,e=>e?1:0],["phaseOffset","phaseOffset",e=>e,e=>e/100],["quantizeX","xQuantize",e=>e>.5,e=>e?1:0],["quantizeY","yQuantize",e=>e>.5,e=>e?1:0],["xDivisions","xDivisions",e=>Math.round(e),e=>(e-2)/30],["yDivisions","yDivisions",e=>Math.round(e),e=>(e-2)/22],["scaleRoot","scaleRoot",e=>Math.round(e),e=>e/11],["scaleMask","scaleMask",e=>Math.round(e),e=>e/4095],["useGlobalPlayback","useGlobalPlayback",e=>e>.5,e=>e?1:0],["laneDirection","laneDirection",e=>["fwd","rev","pp"][Math.round(e)]??"fwd",e=>["fwd","rev","pp"].indexOf(e)/2],["laneSpeedMul","laneSpeedMul",e=>e,e=>Math.pow(Math.max(0,(e-.1)/9.9),.5)]],Xg=[];function Jg(e){return Xg.find(([t])=>t===e)||null}function Pf(e){ts("stateSnapshot",t=>{if(t.lanes){let n=window.LANES||[],r=t.lanes.map(s=>{let a=n[s.id]||n[s.id%(n.length||1)]||{},o=typeof s.scaleMask=="number"?s.scaleMask:4095,i=window.recognizeScaleId?window.recognizeScaleId(o):"custom";return{...s,color:s.color??a.color,name:s.name??a.name??`Lane ${s.id+1}`,dash:a.dash??"0",curve:s.curve?Ua(s.curve):null,curves:Array.isArray(s.curves)?s.curves.map(l=>l?Ua(l):null):[s.curve?Ua(s.curve):null],scaleId:i}});e({type:"setLanes",lanes:r})}t.playing!==void 0&&e({type:"setPlaying",playing:t.playing}),t.direction!==void 0&&e({type:"setDirection",direction:t.direction}),t.focus!==void 0&&e({type:"setFocus",focus:t.focus}),t.syncOn!==void 0&&e({type:"setSyncOn",syncOn:t.syncOn}),t.beats!==void 0&&e({type:"setBeats",beats:t.beats}),t.speed!==void 0&&e({type:"setSpeed",speed:t.speed}),t.activeLaneCount!==void 0&&e({type:"setActiveLaneCount",count:t.activeLaneCount})}),ts("phase",({phase:t,lanes:n,qurves:r,playing:s})=>e({type:"setPhase",phase:t,lanePhases:n??null,qurvePhases:r??null,playing:s})),ts("midiIn",({lane:t,status:n,data1:r,data2:s})=>e({type:"midiIn",lane:t,status:n,data1:r,data2:s})),ts("paramChange",({id:t,value:n})=>e({type:"paramChange",id:t,value:n})),ts("curveData",({lane:t,qurve:n,data:r})=>e({type:"curveData",lane:t,qurve:n??0,curve:r?Ua(r):null})),we("uiReady",{})}function ns(e,t){we("setParamActual",{id:e,value:t})}function Ba(e,t,n){let r=Jg(t);if(r){let[,s,,a]=r;we("setParam",{id:s,value:a(n)});return}for(let[s,a,,o]of Yg)if(s===t){we("setParam",{id:Tf(e,a),value:o(n)});return}}function Df(e,t){we("setParam",{id:Tf(e,"enabled"),value:t?1:0})}function If(e,t,n=0){we("setCurve",{lane:e,qurve:n,data:Kg(t)})}function jf(e){we("setFocus",{lane:e})}function _f(e){we("setPlaying",{playing:e})}function Sl(e){we("clearLane",{lane:e})}function Ff(){we("addLane",{})}function Of(e){we("removeLane",{lane:e})}function Uf(e){we("addQurve",{lane:e})}function Bf(e,t){we("removeQurve",{lane:e,qurve:t})}function $f(){we("panic",{})}function qf(e){we("beginTeach",{lane:e})}function Vf(){we("cancelTeach",{})}function Hf(e){we("beginRecord",{lane:e})}function Wf(){we("stopRecord",{})}(function(){let t=window.useDrawnQurveEngine;window.useDrawnQurveEngine=function(r={}){let s=t(r),[a,o]=React.useState(null),[i,l]=React.useState(null),[d,p]=React.useState(null),h=React.useRef(0),f=React.useRef(null),w=a!=null&&performance.now()-h.current<200,v=w?a:s.phase,x=w?i:null;React.useEffect(()=>{Pf(I=>{switch(I.type){case"setPhase":h.current=performance.now(),o(I.phase),I.lanePhases&&l(I.lanePhases),I.qurvePhases&&p(I.qurvePhases),I.playing!==void 0&&s.setPlaying(I.playing);break;case"midiIn":f.current&&f.current(I);break;case"setLanes":s.setLanes(I.lanes);break;case"setPlaying":s.setPlaying(I.playing);break;case"setDirection":s.setDirection(I.direction);break;case"setFocus":s.setFocus(I.focus);break;case"setSyncOn":s.setSyncOn(I.syncOn);break;case"setBeats":s.setBeats(I.beats);break;case"setSpeed":s.setSpeed(I.speed);break;case"setActiveLaneCount":s.setLanes(H=>H.slice(0,I.count));break;case"curveData":s.setCurve(I.lane,I.curve,I.qurve??0);break;case"paramChange":{let{id:H,value:j}=I;s.setLanes(M=>{let z=[...M];for(let D=0;D<z.length;D++){let y=`l${D}_`;if(!H.startsWith(y))continue;let C=H.slice(y.length),A={};if(C==="enabled"&&(A.enabled=j>.5),C==="msgType"&&(A.target=["CC","Aftertouch","PitchBend","Note"][Math.round(j)]??"CC"),C==="ccNumber"&&(A.targetDetail=Math.round(j)),C==="midiChannel"&&(A.channel=Math.round(j)),C==="smoothing"&&(A.smooth=j),C==="minOutput"&&(A.rangeMin=j),C==="maxOutput"&&(A.rangeMax=j),C==="noteVelocity"&&(A.velocity=Math.round(j)),C==="xQuantize"&&(A.quantizeX=j>.5),C==="yQuantize"&&(A.quantizeY=j>.5),C==="xDivisions"&&(A.xDivisions=Math.round(j)),C==="yDivisions"&&(A.yDivisions=Math.round(j)),C==="scaleRoot"&&(A.scaleRoot=Math.round(j)),C==="scaleMask"&&(A.scaleMask=Math.round(j),A.scaleId=window.recognizeScaleId?.(A.scaleMask)??"custom"),C==="loopMode"&&(A.oneShot=j>.5),C==="legatoMode"&&(A.legato=j>.5),C==="phaseOffset"&&(A.phaseOffset=j),C==="useGlobalPlayback"&&(A.useGlobalPlayback=j>.5),C==="laneDirection"&&(A.laneDirection=["fwd","rev","pp"][Math.round(j)]??"fwd"),C==="laneSpeedMul"&&(A.laneSpeedMul=j),Object.keys(A).length)return z[D]={...z[D],...A},z}return M});break}}})},[]);let k=React.useCallback((I,H,j)=>{let M=j??s.activeQurves?.[I]??0;s.setCurve(I,H,M),If(I,H,M)},[s.setCurve,s.activeQurves]),u=React.useCallback(I=>{s.setFocus(I),jf(I)},[s.setFocus]),c=React.useCallback(I=>{let H=typeof I=="function"?I(s.playing):I;s.setPlaying(H),_f(H)},[s.setPlaying,s.playing]),m=React.useCallback(I=>{s.setDirection(I);let H=Math.max(0,["fwd","rev","pp"].indexOf(I));ns("playbackDirection",H)},[s.setDirection]),g=React.useCallback(I=>{s.setSyncOn(I),ns("syncEnabled",I?1:0)},[s.setSyncOn]),b=React.useCallback(I=>{let H=typeof I=="function"?I(s.beats):I;s.setBeats(H),ns("syncBeats",H)},[s.setBeats,s.beats]),N=React.useCallback(I=>{let H=typeof I=="function"?I(s.speed):I;s.setSpeed(H),ns("playbackSpeed",H)},[s.setSpeed,s.speed]),S=React.useCallback((I,H)=>{s.updateLane(I,H),"enabled"in H&&Df(I,H.enabled),Object.entries(H).forEach(([j,M])=>Ba(I,j,M))},[s.updateLane]),L=React.useCallback(I=>{s.clearLane(I),Sl(I)},[s.clearLane]),F=React.useCallback(()=>{Ff()},[]),T=React.useCallback(I=>{Of(I)},[]),_=React.useCallback(I=>{s.addQurveLocal(I),Uf(I)},[s.addQurveLocal]),Q=React.useCallback((I,H)=>{s.removeQurveLocal(I,H),Bf(I,H)},[s.removeQurveLocal]),ee=React.useCallback(()=>{s.clearAll(),s.lanes.forEach(I=>Sl(I.id))},[s.clearAll,s.lanes]),$=React.useCallback((I,H)=>{let j=window.recognizeScaleId?.(H)??"custom";s.setLanes(M=>M.map(z=>({...z,scaleRoot:I,scaleMask:H,scaleId:j}))),s.lanes.forEach(M=>{Ba(M.id,"scaleRoot",I),Ba(M.id,"scaleMask",H)})},[s.setLanes,s.lanes]);return{...s,phase:v,lanePhases:x,qurvePhases:w?d:null,addQurve:_,removeQurve:Q,setCurve:k,setFocus:u,setPlaying:c,setDirection:m,setSyncOn:g,setBeats:b,setSpeed:N,updateLane:S,clearLane:L,clearAll:ee,addLane:F,removeLane:T,applyScaleToAll:$,panic:$f,beginTeach:qf,cancelTeach:Vf,beginRecord:Hf,stopRecord:Wf,setMidiInHandler:I=>{f.current=I}}}})();var Qf=document.createElement("style");Qf.textContent=[ip,lp,dp,cp].join(`
`);document.head.append(Qf);Ra();zp();ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Af,null));})();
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
*/
