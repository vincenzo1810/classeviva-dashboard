var M=globalThis,O=M.ShadowRoot&&(M.ShadyCSS===void 0||M.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,N=Symbol(),Z=new WeakMap,x=class{constructor(l,s,o){if(this._$cssResult$=!0,o!==N)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=l,this.t=s}get styleSheet(){let l=this.o,s=this.t;if(O&&l===void 0){let o=s!==void 0&&s.length===1;o&&(l=Z.get(s)),l===void 0&&((this.o=l=new CSSStyleSheet).replaceSync(this.cssText),o&&Z.set(s,l))}return l}toString(){return this.cssText}},Q=r=>new x(typeof r=="string"?r:r+"",void 0,N),T=(r,...l)=>{let s=r.length===1?r[0]:l.reduce((o,e,t)=>o+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(e)+r[t+1],r[0]);return new x(s,r,N)},X=(r,l)=>{if(O)r.adoptedStyleSheets=l.map(s=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(let s of l){let o=document.createElement("style"),e=M.litNonce;e!==void 0&&o.setAttribute("nonce",e),o.textContent=s.cssText,r.appendChild(o)}},L=O?r=>r:r=>r instanceof CSSStyleSheet?(l=>{let s="";for(let o of l.cssRules)s+=o.cssText;return Q(s)})(r):r;var{is:ml,defineProperty:gl,getOwnPropertyDescriptor:fl,getOwnPropertyNames:vl,getOwnPropertySymbols:yl,getPrototypeOf:$l}=Object,H=globalThis,Y=H.trustedTypes,_l=Y?Y.emptyScript:"",bl=H.reactiveElementPolyfillSupport,S=(r,l)=>r,D={toAttribute(r,l){switch(l){case Boolean:r=r?_l:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,l){let s=r;switch(l){case Boolean:s=r!==null;break;case Number:s=r===null?null:Number(r);break;case Object:case Array:try{s=JSON.parse(r)}catch{s=null}}return s}},sl=(r,l)=>!ml(r,l),ll={attribute:!0,type:String,converter:D,reflect:!1,useDefault:!1,hasChanged:sl};Symbol.metadata??=Symbol("metadata"),H.litPropertyMetadata??=new WeakMap;var m=class extends HTMLElement{static addInitializer(l){this._$Ei(),(this.l??=[]).push(l)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(l,s=ll){if(s.state&&(s.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(l)&&((s=Object.create(s)).wrapped=!0),this.elementProperties.set(l,s),!s.noAccessor){let o=Symbol(),e=this.getPropertyDescriptor(l,o,s);e!==void 0&&gl(this.prototype,l,e)}}static getPropertyDescriptor(l,s,o){let{get:e,set:t}=fl(this.prototype,l)??{get(){return this[s]},set(i){this[s]=i}};return{get:e,set(i){let c=e?.call(this);t?.call(this,i),this.requestUpdate(l,c,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(l){return this.elementProperties.get(l)??ll}static _$Ei(){if(this.hasOwnProperty(S("elementProperties")))return;let l=$l(this);l.finalize(),l.l!==void 0&&(this.l=[...l.l]),this.elementProperties=new Map(l.elementProperties)}static finalize(){if(this.hasOwnProperty(S("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(S("properties"))){let s=this.properties,o=[...vl(s),...yl(s)];for(let e of o)this.createProperty(e,s[e])}let l=this[Symbol.metadata];if(l!==null){let s=litPropertyMetadata.get(l);if(s!==void 0)for(let[o,e]of s)this.elementProperties.set(o,e)}this._$Eh=new Map;for(let[s,o]of this.elementProperties){let e=this._$Eu(s,o);e!==void 0&&this._$Eh.set(e,s)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(l){let s=[];if(Array.isArray(l)){let o=new Set(l.flat(1/0).reverse());for(let e of o)s.unshift(L(e))}else l!==void 0&&s.push(L(l));return s}static _$Eu(l,s){let o=s.attribute;return o===!1?void 0:typeof o=="string"?o:typeof l=="string"?l.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(l=>this.enableUpdating=l),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(l=>l(this))}addController(l){(this._$EO??=new Set).add(l),this.renderRoot!==void 0&&this.isConnected&&l.hostConnected?.()}removeController(l){this._$EO?.delete(l)}_$E_(){let l=new Map,s=this.constructor.elementProperties;for(let o of s.keys())this.hasOwnProperty(o)&&(l.set(o,this[o]),delete this[o]);l.size>0&&(this._$Ep=l)}createRenderRoot(){let l=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return X(l,this.constructor.elementStyles),l}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(l=>l.hostConnected?.())}enableUpdating(l){}disconnectedCallback(){this._$EO?.forEach(l=>l.hostDisconnected?.())}attributeChangedCallback(l,s,o){this._$AK(l,o)}_$ET(l,s){let o=this.constructor.elementProperties.get(l),e=this.constructor._$Eu(l,o);if(e!==void 0&&o.reflect===!0){let t=(o.converter?.toAttribute!==void 0?o.converter:D).toAttribute(s,o.type);this._$Em=l,t==null?this.removeAttribute(e):this.setAttribute(e,t),this._$Em=null}}_$AK(l,s){let o=this.constructor,e=o._$Eh.get(l);if(e!==void 0&&this._$Em!==e){let t=o.getPropertyOptions(e),i=typeof t.converter=="function"?{fromAttribute:t.converter}:t.converter?.fromAttribute!==void 0?t.converter:D;this._$Em=e;let c=i.fromAttribute(s,t.type);this[e]=c??this._$Ej?.get(e)??c,this._$Em=null}}requestUpdate(l,s,o,e=!1,t){if(l!==void 0){let i=this.constructor;if(e===!1&&(t=this[l]),o??=i.getPropertyOptions(l),!((o.hasChanged??sl)(t,s)||o.useDefault&&o.reflect&&t===this._$Ej?.get(l)&&!this.hasAttribute(i._$Eu(l,o))))return;this.C(l,s,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(l,s,{useDefault:o,reflect:e,wrapped:t},i){o&&!(this._$Ej??=new Map).has(l)&&(this._$Ej.set(l,i??s??this[l]),t!==!0||i!==void 0)||(this._$AL.has(l)||(this.hasUpdated||o||(s=void 0),this._$AL.set(l,s)),e===!0&&this._$Em!==l&&(this._$Eq??=new Set).add(l))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(s){Promise.reject(s)}let l=this.scheduleUpdate();return l!=null&&await l,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[e,t]of o){let{wrapped:i}=t,c=this[e];i!==!0||this._$AL.has(e)||c===void 0||this.C(e,void 0,t,c)}}let l=!1,s=this._$AL;try{l=this.shouldUpdate(s),l?(this.willUpdate(s),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(s)):this._$EM()}catch(o){throw l=!1,this._$EM(),o}l&&this._$AE(s)}willUpdate(l){}_$AE(l){this._$EO?.forEach(s=>s.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(l)),this.updated(l)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(l){return!0}update(l){this._$Eq&&=this._$Eq.forEach(s=>this._$ET(s,this[s])),this._$EM()}updated(l){}firstUpdated(l){}};m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[S("elementProperties")]=new Map,m[S("finalized")]=new Map,bl?.({ReactiveElement:m}),(H.reactiveElementVersions??=[]).push("2.1.2");var F=globalThis,ol=r=>r,R=F.trustedTypes,el=R?R.createPolicy("lit-html",{createHTML:r=>r}):void 0,cl="$lit$",f=`lit$${Math.random().toFixed(9).slice(2)}$`,hl="?"+f,Al=`<${hl}>`,$=document,k=()=>$.createComment(""),C=r=>r===null||typeof r!="object"&&typeof r!="function",K=Array.isArray,wl=r=>K(r)||typeof r?.[Symbol.iterator]=="function",j=`[ 	
\f\r]`,E=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,rl=/-->/g,tl=/>/g,v=RegExp(`>|${j}(?:([^\\s"'>=/]+)(${j}*=${j}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),il=/'/g,nl=/"/g,dl=/^(?:script|style|textarea|title)$/i,J=r=>(l,...s)=>({_$litType$:r,strings:l,values:s}),Ul=J(1),Ml=J(2),Ol=J(3),_=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),al=new WeakMap,y=$.createTreeWalker($,129);function pl(r,l){if(!K(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return el!==void 0?el.createHTML(l):l}var xl=(r,l)=>{let s=r.length-1,o=[],e,t=l===2?"<svg>":l===3?"<math>":"",i=E;for(let c=0;c<s;c++){let n=r[c],h,p,a=-1,u=0;for(;u<n.length&&(i.lastIndex=u,p=i.exec(n),p!==null);)u=i.lastIndex,i===E?p[1]==="!--"?i=rl:p[1]!==void 0?i=tl:p[2]!==void 0?(dl.test(p[2])&&(e=RegExp("</"+p[2],"g")),i=v):p[3]!==void 0&&(i=v):i===v?p[0]===">"?(i=e??E,a=-1):p[1]===void 0?a=-2:(a=i.lastIndex-p[2].length,h=p[1],i=p[3]===void 0?v:p[3]==='"'?nl:il):i===nl||i===il?i=v:i===rl||i===tl?i=E:(i=v,e=void 0);let g=i===v&&r[c+1].startsWith("/>")?" ":"";t+=i===E?n+Al:a>=0?(o.push(h),n.slice(0,a)+cl+n.slice(a)+f+g):n+f+(a===-2?c:g)}return[pl(r,t+(r[s]||"<?>")+(l===2?"</svg>":l===3?"</math>":"")),o]},z=class r{constructor({strings:l,_$litType$:s},o){let e;this.parts=[];let t=0,i=0,c=l.length-1,n=this.parts,[h,p]=xl(l,s);if(this.el=r.createElement(h,o),y.currentNode=this.el.content,s===2||s===3){let a=this.el.content.firstChild;a.replaceWith(...a.childNodes)}for(;(e=y.nextNode())!==null&&n.length<c;){if(e.nodeType===1){if(e.hasAttributes())for(let a of e.getAttributeNames())if(a.endsWith(cl)){let u=p[i++],g=e.getAttribute(a).split(f),U=/([.?@])?(.*)/.exec(u);n.push({type:1,index:t,name:U[2],strings:g,ctor:U[1]==="."?I:U[1]==="?"?q:U[1]==="@"?V:A}),e.removeAttribute(a)}else a.startsWith(f)&&(n.push({type:6,index:t}),e.removeAttribute(a));if(dl.test(e.tagName)){let a=e.textContent.split(f),u=a.length-1;if(u>0){e.textContent=R?R.emptyScript:"";for(let g=0;g<u;g++)e.append(a[g],k()),y.nextNode(),n.push({type:2,index:++t});e.append(a[u],k())}}}else if(e.nodeType===8)if(e.data===hl)n.push({type:2,index:t});else{let a=-1;for(;(a=e.data.indexOf(f,a+1))!==-1;)n.push({type:7,index:t}),a+=f.length-1}t++}}static createElement(l,s){let o=$.createElement("template");return o.innerHTML=l,o}};function b(r,l,s=r,o){if(l===_)return l;let e=o!==void 0?s._$Co?.[o]:s._$Cl,t=C(l)?void 0:l._$litDirective$;return e?.constructor!==t&&(e?._$AO?.(!1),t===void 0?e=void 0:(e=new t(r),e._$AT(r,s,o)),o!==void 0?(s._$Co??=[])[o]=e:s._$Cl=e),e!==void 0&&(l=b(r,e._$AS(r,l.values),e,o)),l}var B=class{constructor(l,s){this._$AV=[],this._$AN=void 0,this._$AD=l,this._$AM=s}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(l){let{el:{content:s},parts:o}=this._$AD,e=(l?.creationScope??$).importNode(s,!0);y.currentNode=e;let t=y.nextNode(),i=0,c=0,n=o[0];for(;n!==void 0;){if(i===n.index){let h;n.type===2?h=new P(t,t.nextSibling,this,l):n.type===1?h=new n.ctor(t,n.name,n.strings,this,l):n.type===6&&(h=new W(t,this,l)),this._$AV.push(h),n=o[++c]}i!==n?.index&&(t=y.nextNode(),i++)}return y.currentNode=$,e}p(l){let s=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(l,o,s),s+=o.strings.length-2):o._$AI(l[s])),s++}},P=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(l,s,o,e){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=l,this._$AB=s,this._$AM=o,this.options=e,this._$Cv=e?.isConnected??!0}get parentNode(){let l=this._$AA.parentNode,s=this._$AM;return s!==void 0&&l?.nodeType===11&&(l=s.parentNode),l}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(l,s=this){l=b(this,l,s),C(l)?l===d||l==null||l===""?(this._$AH!==d&&this._$AR(),this._$AH=d):l!==this._$AH&&l!==_&&this._(l):l._$litType$!==void 0?this.$(l):l.nodeType!==void 0?this.T(l):wl(l)?this.k(l):this._(l)}O(l){return this._$AA.parentNode.insertBefore(l,this._$AB)}T(l){this._$AH!==l&&(this._$AR(),this._$AH=this.O(l))}_(l){this._$AH!==d&&C(this._$AH)?this._$AA.nextSibling.data=l:this.T($.createTextNode(l)),this._$AH=l}$(l){let{values:s,_$litType$:o}=l,e=typeof o=="number"?this._$AC(l):(o.el===void 0&&(o.el=z.createElement(pl(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===e)this._$AH.p(s);else{let t=new B(e,this),i=t.u(this.options);t.p(s),this.T(i),this._$AH=t}}_$AC(l){let s=al.get(l.strings);return s===void 0&&al.set(l.strings,s=new z(l)),s}k(l){K(this._$AH)||(this._$AH=[],this._$AR());let s=this._$AH,o,e=0;for(let t of l)e===s.length?s.push(o=new r(this.O(k()),this.O(k()),this,this.options)):o=s[e],o._$AI(t),e++;e<s.length&&(this._$AR(o&&o._$AB.nextSibling,e),s.length=e)}_$AR(l=this._$AA.nextSibling,s){for(this._$AP?.(!1,!0,s);l!==this._$AB;){let o=ol(l).nextSibling;ol(l).remove(),l=o}}setConnected(l){this._$AM===void 0&&(this._$Cv=l,this._$AP?.(l))}},A=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(l,s,o,e,t){this.type=1,this._$AH=d,this._$AN=void 0,this.element=l,this.name=s,this._$AM=e,this.options=t,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=d}_$AI(l,s=this,o,e){let t=this.strings,i=!1;if(t===void 0)l=b(this,l,s,0),i=!C(l)||l!==this._$AH&&l!==_,i&&(this._$AH=l);else{let c=l,n,h;for(l=t[0],n=0;n<t.length-1;n++)h=b(this,c[o+n],s,n),h===_&&(h=this._$AH[n]),i||=!C(h)||h!==this._$AH[n],h===d?l=d:l!==d&&(l+=(h??"")+t[n+1]),this._$AH[n]=h}i&&!e&&this.j(l)}j(l){l===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,l??"")}},I=class extends A{constructor(){super(...arguments),this.type=3}j(l){this.element[this.name]=l===d?void 0:l}},q=class extends A{constructor(){super(...arguments),this.type=4}j(l){this.element.toggleAttribute(this.name,!!l&&l!==d)}},V=class extends A{constructor(l,s,o,e,t){super(l,s,o,e,t),this.type=5}_$AI(l,s=this){if((l=b(this,l,s,0)??d)===_)return;let o=this._$AH,e=l===d&&o!==d||l.capture!==o.capture||l.once!==o.once||l.passive!==o.passive,t=l!==d&&(o===d||e);e&&this.element.removeEventListener(this.name,this,o),t&&this.element.addEventListener(this.name,this,l),this._$AH=l}handleEvent(l){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,l):this._$AH.handleEvent(l)}},W=class{constructor(l,s,o){this.element=l,this.type=6,this._$AN=void 0,this._$AM=s,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(l){b(this,l)}};var Sl=F.litHtmlPolyfillSupport;Sl?.(z,P),(F.litHtmlVersions??=[]).push("3.3.3");var ul=(r,l,s)=>{let o=s?.renderBefore??l,e=o._$litPart$;if(e===void 0){let t=s?.renderBefore??null;o._$litPart$=e=new P(l.insertBefore(k(),t),t,void 0,s??{})}return e._$AI(r),e};var G=globalThis,w=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let l=super.createRenderRoot();return this.renderOptions.renderBefore??=l.firstChild,l}update(l){let s=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(l),this._$Do=ul(s,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};w._$litElement$=!0,w.finalized=!0,G.litElementHydrateSupport?.({LitElement:w});var El=G.litElementPolyfillSupport;El?.({LitElement:w});(G.litElementVersions??=[]).push("4.2.2");var Kl=T`
  :host,
  .sl-theme-dark {
    color-scheme: dark;

    --sl-color-gray-50: hsl(240 5.1% 15%);
    --sl-color-gray-100: hsl(240 5.7% 18.2%);
    --sl-color-gray-200: hsl(240 4.6% 22%);
    --sl-color-gray-300: hsl(240 5% 27.6%);
    --sl-color-gray-400: hsl(240 5% 35.5%);
    --sl-color-gray-500: hsl(240 3.7% 44%);
    --sl-color-gray-600: hsl(240 5.3% 58%);
    --sl-color-gray-700: hsl(240 5.6% 73%);
    --sl-color-gray-800: hsl(240 7.3% 84%);
    --sl-color-gray-900: hsl(240 9.1% 91.8%);
    --sl-color-gray-950: hsl(0 0% 95%);

    --sl-color-red-50: hsl(0 56% 23.9%);
    --sl-color-red-100: hsl(0.6 60% 33.9%);
    --sl-color-red-200: hsl(0.9 67.2% 37.1%);
    --sl-color-red-300: hsl(1.1 71.3% 43.7%);
    --sl-color-red-400: hsl(1 76% 52.5%);
    --sl-color-red-500: hsl(0.7 89.6% 57.2%);
    --sl-color-red-600: hsl(0 98.6% 67.9%);
    --sl-color-red-700: hsl(0 100% 72.3%);
    --sl-color-red-800: hsl(0 100% 85.6%);
    --sl-color-red-900: hsl(0 100% 90.3%);
    --sl-color-red-950: hsl(0 100% 95.9%);

    --sl-color-orange-50: hsl(15 64.2% 23.3%);
    --sl-color-orange-100: hsl(15.1 70.9% 31.1%);
    --sl-color-orange-200: hsl(15.3 75.7% 35.5%);
    --sl-color-orange-300: hsl(17.1 83.5% 42.7%);
    --sl-color-orange-400: hsl(20.1 88% 50.8%);
    --sl-color-orange-500: hsl(24.3 100% 50.5%);
    --sl-color-orange-600: hsl(27.2 100% 57.7%);
    --sl-color-orange-700: hsl(31.3 100% 68.7%);
    --sl-color-orange-800: hsl(33.8 100% 79.3%);
    --sl-color-orange-900: hsl(38.9 100% 87.7%);
    --sl-color-orange-950: hsl(46.2 100% 95%);

    --sl-color-amber-50: hsl(21.9 66.3% 21.1%);
    --sl-color-amber-100: hsl(21.5 73.6% 29.7%);
    --sl-color-amber-200: hsl(22.3 77.6% 33.3%);
    --sl-color-amber-300: hsl(25.4 84.2% 39.6%);
    --sl-color-amber-400: hsl(31.4 87.4% 46.7%);
    --sl-color-amber-500: hsl(37 96.6% 48.3%);
    --sl-color-amber-600: hsl(43.3 100% 53.4%);
    --sl-color-amber-700: hsl(46.5 100% 61.1%);
    --sl-color-amber-800: hsl(49.3 100% 73%);
    --sl-color-amber-900: hsl(51.8 100% 85%);
    --sl-color-amber-950: hsl(60 100% 94.6%);

    --sl-color-yellow-50: hsl(32.5 60% 18.2%);
    --sl-color-yellow-100: hsl(28.1 68.6% 29%);
    --sl-color-yellow-200: hsl(31.3 75.8% 30.8%);
    --sl-color-yellow-300: hsl(34.7 84.4% 35.3%);
    --sl-color-yellow-400: hsl(40.1 87.3% 43.3%);
    --sl-color-yellow-500: hsl(44.7 88% 46%);
    --sl-color-yellow-600: hsl(47.7 100% 50.9%);
    --sl-color-yellow-700: hsl(51.3 100% 59.9%);
    --sl-color-yellow-800: hsl(54.6 100% 73%);
    --sl-color-yellow-900: hsl(58.9 100% 84.2%);
    --sl-color-yellow-950: hsl(60 100% 94%);

    --sl-color-lime-50: hsl(86.5 54.4% 18%);
    --sl-color-lime-100: hsl(87.6 56.8% 23.3%);
    --sl-color-lime-200: hsl(85.8 63.2% 24.5%);
    --sl-color-lime-300: hsl(86.1 72% 29.4%);
    --sl-color-lime-400: hsl(85.5 76.8% 37.3%);
    --sl-color-lime-500: hsl(84.3 74.2% 42.1%);
    --sl-color-lime-600: hsl(82.8 81.5% 52.6%);
    --sl-color-lime-700: hsl(82 89.9% 64%);
    --sl-color-lime-800: hsl(80.9 97.9% 76.6%);
    --sl-color-lime-900: hsl(77.9 100% 85.8%);
    --sl-color-lime-950: hsl(69.5 100% 93.8%);

    --sl-color-green-50: hsl(144.3 53.6% 16%);
    --sl-color-green-100: hsl(143.2 55.4% 23.5%);
    --sl-color-green-200: hsl(141.5 58.2% 26.3%);
    --sl-color-green-300: hsl(140.8 64.2% 31.8%);
    --sl-color-green-400: hsl(140.3 68% 39.2%);
    --sl-color-green-500: hsl(141.1 64.9% 43%);
    --sl-color-green-600: hsl(141.6 72.4% 55.2%);
    --sl-color-green-700: hsl(141.7 82.7% 70.1%);
    --sl-color-green-800: hsl(141 90.9% 82.1%);
    --sl-color-green-900: hsl(142 100% 89.1%);
    --sl-color-green-950: hsl(144 100% 95.5%);

    --sl-color-emerald-50: hsl(164.3 75% 13.5%);
    --sl-color-emerald-100: hsl(163.5 72.6% 20.1%);
    --sl-color-emerald-200: hsl(162.1 73.7% 22.4%);
    --sl-color-emerald-300: hsl(161.3 77.3% 27.6%);
    --sl-color-emerald-400: hsl(159.6 77.1% 34.3%);
    --sl-color-emerald-500: hsl(159.1 73.5% 37.9%);
    --sl-color-emerald-600: hsl(157.8 66.8% 48.9%);
    --sl-color-emerald-700: hsl(156.2 76.1% 63.8%);
    --sl-color-emerald-800: hsl(152.4 84.4% 77.4%);
    --sl-color-emerald-900: hsl(149.3 100% 87%);
    --sl-color-emerald-950: hsl(158.6 100% 94.8%);

    --sl-color-teal-50: hsl(176.5 51.5% 15.4%);
    --sl-color-teal-100: hsl(175.9 54.7% 22.3%);
    --sl-color-teal-200: hsl(175.9 60.7% 23.9%);
    --sl-color-teal-300: hsl(174.5 67.3% 28.8%);
    --sl-color-teal-400: hsl(174.4 71.9% 34.9%);
    --sl-color-teal-500: hsl(173.1 71% 38.3%);
    --sl-color-teal-600: hsl(172.3 68.2% 48.1%);
    --sl-color-teal-700: hsl(170.5 81.3% 61.5%);
    --sl-color-teal-800: hsl(168.4 92.1% 75.2%);
    --sl-color-teal-900: hsl(168.3 100% 86%);
    --sl-color-teal-950: hsl(180 100% 95.5%);

    --sl-color-cyan-50: hsl(197.1 53.8% 20.3%);
    --sl-color-cyan-100: hsl(196.8 57.3% 27.2%);
    --sl-color-cyan-200: hsl(195.3 62.7% 29.4%);
    --sl-color-cyan-300: hsl(193.5 71.3% 34.1%);
    --sl-color-cyan-400: hsl(192.5 76.8% 40.6%);
    --sl-color-cyan-500: hsl(189.4 78.6% 42.6%);
    --sl-color-cyan-600: hsl(188.2 89.1% 51.7%);
    --sl-color-cyan-700: hsl(187 98.6% 66.2%);
    --sl-color-cyan-800: hsl(184.9 100% 78.3%);
    --sl-color-cyan-900: hsl(180 100% 86.6%);
    --sl-color-cyan-950: hsl(180 100% 94.8%);

    --sl-color-sky-50: hsl(203 63.8% 20.9%);
    --sl-color-sky-100: hsl(203.4 70.4% 28%);
    --sl-color-sky-200: hsl(202.7 75.8% 30.8%);
    --sl-color-sky-300: hsl(203.1 80.4% 36.1%);
    --sl-color-sky-400: hsl(202.1 80.5% 44.3%);
    --sl-color-sky-500: hsl(199.7 85.9% 47.7%);
    --sl-color-sky-600: hsl(198.7 97.9% 57.2%);
    --sl-color-sky-700: hsl(198.7 100% 70.5%);
    --sl-color-sky-800: hsl(198.8 100% 82.5%);
    --sl-color-sky-900: hsl(198.5 100% 89.9%);
    --sl-color-sky-950: hsl(186 100% 95.5%);

    --sl-color-blue-50: hsl(227.1 49.5% 22.7%);
    --sl-color-blue-100: hsl(225.8 58.9% 36.8%);
    --sl-color-blue-200: hsl(227.7 64.4% 42.9%);
    --sl-color-blue-300: hsl(226.1 72.7% 51.2%);
    --sl-color-blue-400: hsl(222.6 86.5% 56.3%);
    --sl-color-blue-500: hsl(217.8 95.8% 57.4%);
    --sl-color-blue-600: hsl(213.3 100% 65%);
    --sl-color-blue-700: hsl(210.9 100% 74.8%);
    --sl-color-blue-800: hsl(211.5 100% 83.4%);
    --sl-color-blue-900: hsl(211 100% 88.9%);
    --sl-color-blue-950: hsl(201.8 100% 95.3%);

    --sl-color-indigo-50: hsl(243.5 40.8% 27%);
    --sl-color-indigo-100: hsl(242.9 45.7% 37.6%);
    --sl-color-indigo-200: hsl(244.7 52.7% 43.1%);
    --sl-color-indigo-300: hsl(245.3 60.5% 52.4%);
    --sl-color-indigo-400: hsl(244.1 79.2% 60.4%);
    --sl-color-indigo-500: hsl(239.6 88.7% 63.8%);
    --sl-color-indigo-600: hsl(234.5 96.7% 70.9%);
    --sl-color-indigo-700: hsl(229.4 100% 78.3%);
    --sl-color-indigo-800: hsl(227.1 100% 85%);
    --sl-color-indigo-900: hsl(223.8 100% 89.9%);
    --sl-color-indigo-950: hsl(220 100% 95.1%);

    --sl-color-violet-50: hsl(265.1 57.3% 25.4%);
    --sl-color-violet-100: hsl(263.5 63.8% 39.4%);
    --sl-color-violet-200: hsl(263.4 66.2% 44.1%);
    --sl-color-violet-300: hsl(263.7 72.8% 52.4%);
    --sl-color-violet-400: hsl(262.5 87.3% 59.8%);
    --sl-color-violet-500: hsl(258.3 95.1% 63.2%);
    --sl-color-violet-600: hsl(255.1 100% 67.2%);
    --sl-color-violet-700: hsl(253 100% 81.5%);
    --sl-color-violet-800: hsl(251.7 100% 87.9%);
    --sl-color-violet-900: hsl(254.1 100% 91.7%);
    --sl-color-violet-950: hsl(257.1 100% 96.1%);

    --sl-color-purple-50: hsl(276 54.3% 20.5%);
    --sl-color-purple-100: hsl(273.6 61.8% 35.4%);
    --sl-color-purple-200: hsl(272.9 64% 41.4%);
    --sl-color-purple-300: hsl(271.9 68.1% 49.2%);
    --sl-color-purple-400: hsl(271.5 85.1% 57.8%);
    --sl-color-purple-500: hsl(270.7 96.4% 62.1%);
    --sl-color-purple-600: hsl(270.5 100% 71.9%);
    --sl-color-purple-700: hsl(270.9 100% 81.3%);
    --sl-color-purple-800: hsl(272.4 100% 87.7%);
    --sl-color-purple-900: hsl(276.7 100% 91.5%);
    --sl-color-purple-950: hsl(300 100% 96.5%);

    --sl-color-fuchsia-50: hsl(297.1 51.2% 18.6%);
    --sl-color-fuchsia-100: hsl(296.7 59.5% 31.5%);
    --sl-color-fuchsia-200: hsl(295.4 65.4% 35.1%);
    --sl-color-fuchsia-300: hsl(294.6 67.4% 42.2%);
    --sl-color-fuchsia-400: hsl(293.3 68.7% 51.2%);
    --sl-color-fuchsia-500: hsl(292.1 88.4% 57.7%);
    --sl-color-fuchsia-600: hsl(292 98.5% 59.5%);
    --sl-color-fuchsia-700: hsl(292.4 100% 79.5%);
    --sl-color-fuchsia-800: hsl(292.9 100% 86.8%);
    --sl-color-fuchsia-900: hsl(300 100% 91.5%);
    --sl-color-fuchsia-950: hsl(300 100% 96.3%);

    --sl-color-pink-50: hsl(336.2 59.6% 20%);
    --sl-color-pink-100: hsl(336.8 63.9% 34%);
    --sl-color-pink-200: hsl(336.8 68.7% 37.6%);
    --sl-color-pink-300: hsl(336.1 71.8% 44.5%);
    --sl-color-pink-400: hsl(333.9 74.9% 53.1%);
    --sl-color-pink-500: hsl(330.7 86.3% 57.7%);
    --sl-color-pink-600: hsl(328.6 91.5% 67.2%);
    --sl-color-pink-700: hsl(327.4 97.6% 78.7%);
    --sl-color-pink-800: hsl(325.1 100% 86.6%);
    --sl-color-pink-900: hsl(322.1 100% 91.3%);
    --sl-color-pink-950: hsl(315 100% 95.9%);

    --sl-color-rose-50: hsl(342.3 62.9% 21.5%);
    --sl-color-rose-100: hsl(342.8 68.9% 34.2%);
    --sl-color-rose-200: hsl(344.8 72.6% 37.3%);
    --sl-color-rose-300: hsl(346.9 75.8% 43.7%);
    --sl-color-rose-400: hsl(348.2 80.1% 52.7%);
    --sl-color-rose-500: hsl(350.4 94.8% 57.5%);
    --sl-color-rose-600: hsl(351.2 100% 58.1%);
    --sl-color-rose-700: hsl(352.3 100% 78.1%);
    --sl-color-rose-800: hsl(352 100% 86.2%);
    --sl-color-rose-900: hsl(354.5 100% 90.7%);
    --sl-color-rose-950: hsl(353.3 100% 95.7%);

    --sl-color-primary-50: var(--sl-color-sky-50);
    --sl-color-primary-100: var(--sl-color-sky-100);
    --sl-color-primary-200: var(--sl-color-sky-200);
    --sl-color-primary-300: var(--sl-color-sky-300);
    --sl-color-primary-400: var(--sl-color-sky-400);
    --sl-color-primary-500: var(--sl-color-sky-500);
    --sl-color-primary-600: var(--sl-color-sky-600);
    --sl-color-primary-700: var(--sl-color-sky-700);
    --sl-color-primary-800: var(--sl-color-sky-800);
    --sl-color-primary-900: var(--sl-color-sky-900);
    --sl-color-primary-950: var(--sl-color-sky-950);

    --sl-color-success-50: var(--sl-color-green-50);
    --sl-color-success-100: var(--sl-color-green-100);
    --sl-color-success-200: var(--sl-color-green-200);
    --sl-color-success-300: var(--sl-color-green-300);
    --sl-color-success-400: var(--sl-color-green-400);
    --sl-color-success-500: var(--sl-color-green-500);
    --sl-color-success-600: var(--sl-color-green-600);
    --sl-color-success-700: var(--sl-color-green-700);
    --sl-color-success-800: var(--sl-color-green-800);
    --sl-color-success-900: var(--sl-color-green-900);
    --sl-color-success-950: var(--sl-color-green-950);

    --sl-color-warning-50: var(--sl-color-amber-50);
    --sl-color-warning-100: var(--sl-color-amber-100);
    --sl-color-warning-200: var(--sl-color-amber-200);
    --sl-color-warning-300: var(--sl-color-amber-300);
    --sl-color-warning-400: var(--sl-color-amber-400);
    --sl-color-warning-500: var(--sl-color-amber-500);
    --sl-color-warning-600: var(--sl-color-amber-600);
    --sl-color-warning-700: var(--sl-color-amber-700);
    --sl-color-warning-800: var(--sl-color-amber-800);
    --sl-color-warning-900: var(--sl-color-amber-900);
    --sl-color-warning-950: var(--sl-color-amber-950);

    --sl-color-danger-50: var(--sl-color-red-50);
    --sl-color-danger-100: var(--sl-color-red-100);
    --sl-color-danger-200: var(--sl-color-red-200);
    --sl-color-danger-300: var(--sl-color-red-300);
    --sl-color-danger-400: var(--sl-color-red-400);
    --sl-color-danger-500: var(--sl-color-red-500);
    --sl-color-danger-600: var(--sl-color-red-600);
    --sl-color-danger-700: var(--sl-color-red-700);
    --sl-color-danger-800: var(--sl-color-red-800);
    --sl-color-danger-900: var(--sl-color-red-900);
    --sl-color-danger-950: var(--sl-color-red-950);

    --sl-color-neutral-50: var(--sl-color-gray-50);
    --sl-color-neutral-100: var(--sl-color-gray-100);
    --sl-color-neutral-200: var(--sl-color-gray-200);
    --sl-color-neutral-300: var(--sl-color-gray-300);
    --sl-color-neutral-400: var(--sl-color-gray-400);
    --sl-color-neutral-500: var(--sl-color-gray-500);
    --sl-color-neutral-600: var(--sl-color-gray-600);
    --sl-color-neutral-700: var(--sl-color-gray-700);
    --sl-color-neutral-800: var(--sl-color-gray-800);
    --sl-color-neutral-900: var(--sl-color-gray-900);
    --sl-color-neutral-950: var(--sl-color-gray-950);

    --sl-color-neutral-0: hsl(240, 5.9%, 11%);
    --sl-color-neutral-1000: hsl(0, 0%, 100%);

    --sl-border-radius-small: 0.1875rem;
    --sl-border-radius-medium: 0.25rem;
    --sl-border-radius-large: 0.5rem;
    --sl-border-radius-x-large: 1rem;

    --sl-border-radius-circle: 50%;
    --sl-border-radius-pill: 9999px;

    --sl-shadow-x-small: 0 1px 2px rgb(0 0 0 / 18%);
    --sl-shadow-small: 0 1px 2px rgb(0 0 0 / 24%);
    --sl-shadow-medium: 0 2px 4px rgb(0 0 0 / 24%);
    --sl-shadow-large: 0 2px 8px rgb(0 0 0 / 24%);
    --sl-shadow-x-large: 0 4px 16px rgb(0 0 0 / 24%);

    --sl-spacing-3x-small: 0.125rem;
    --sl-spacing-2x-small: 0.25rem;
    --sl-spacing-x-small: 0.5rem;
    --sl-spacing-small: 0.75rem;
    --sl-spacing-medium: 1rem;
    --sl-spacing-large: 1.25rem;
    --sl-spacing-x-large: 1.75rem;
    --sl-spacing-2x-large: 2.25rem;
    --sl-spacing-3x-large: 3rem;
    --sl-spacing-4x-large: 4.5rem;

    --sl-transition-x-slow: 1000ms;
    --sl-transition-slow: 500ms;
    --sl-transition-medium: 250ms;
    --sl-transition-fast: 150ms;
    --sl-transition-x-fast: 50ms;

    --sl-font-mono: SFMono-Regular, Consolas, "Liberation Mono", Menlo,
      monospace;
    --sl-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
      Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
      "Segoe UI Symbol";
    --sl-font-serif: Georgia, "Times New Roman", serif;

    --sl-font-size-2x-small: 0.625rem;
    --sl-font-size-x-small: 0.75rem;
    --sl-font-size-small: 0.875rem;
    --sl-font-size-medium: 1rem;
    --sl-font-size-large: 1.25rem;
    --sl-font-size-x-large: 1.5rem;
    --sl-font-size-2x-large: 2.25rem;
    --sl-font-size-3x-large: 3rem;
    --sl-font-size-4x-large: 4.5rem;

    --sl-font-weight-light: 300;
    --sl-font-weight-normal: 400;
    --sl-font-weight-semibold: 500;
    --sl-font-weight-bold: 700;

    --sl-letter-spacing-denser: -0.03em;
    --sl-letter-spacing-dense: -0.015em;
    --sl-letter-spacing-normal: normal;
    --sl-letter-spacing-loose: 0.075em;
    --sl-letter-spacing-looser: 0.15em;

    --sl-line-height-denser: 1;
    --sl-line-height-dense: 1.4;
    --sl-line-height-normal: 1.8;
    --sl-line-height-loose: 2.2;
    --sl-line-height-looser: 2.6;

    --sl-focus-ring-color: var(--sl-color-primary-700);
    --sl-focus-ring-style: solid;
    --sl-focus-ring-width: 3px;
    --sl-focus-ring: var(--sl-focus-ring-style) var(--sl-focus-ring-width)
      var(--sl-focus-ring-color);
    --sl-focus-ring-offset: 1px;

    --sl-button-font-size-small: var(--sl-font-size-x-small);
    --sl-button-font-size-medium: var(--sl-font-size-small);
    --sl-button-font-size-large: var(--sl-font-size-medium);

    --sl-input-height-small: 1.875rem;
    --sl-input-height-medium: 2.5rem;
    --sl-input-height-large: 3.125rem;

    --sl-input-background-color: var(--sl-color-neutral-0);
    --sl-input-background-color-hover: var(--sl-input-background-color);
    --sl-input-background-color-focus: var(--sl-input-background-color);
    --sl-input-background-color-disabled: var(--sl-color-neutral-100);
    --sl-input-border-color: var(--sl-color-neutral-400);
    --sl-input-border-color-hover: var(--sl-color-neutral-500);
    --sl-input-border-color-focus: var(--sl-color-primary-600);
    --sl-input-border-color-disabled: var(--sl-color-neutral-400);
    --sl-input-border-width: 1px;
    --sl-input-required-content: "*";
    --sl-input-required-content-offset: -2px;
    --sl-input-required-content-color: var(--sl-input-label-color);

    --sl-input-border-radius-small: var(--sl-border-radius-medium);
    --sl-input-border-radius-medium: var(--sl-border-radius-medium);
    --sl-input-border-radius-large: var(--sl-border-radius-medium);

    --sl-input-font-family: var(--sl-font-sans);
    --sl-input-font-weight: var(--sl-font-weight-normal);
    --sl-input-font-size-small: var(--sl-font-size-small);
    --sl-input-font-size-medium: var(--sl-font-size-medium);
    --sl-input-font-size-large: var(--sl-font-size-large);
    --sl-input-letter-spacing: var(--sl-letter-spacing-normal);

    --sl-input-color: var(--sl-color-neutral-700);
    --sl-input-color-hover: var(--sl-color-neutral-700);
    --sl-input-color-focus: var(--sl-color-neutral-700);
    --sl-input-color-disabled: var(--sl-color-neutral-900);
    --sl-input-icon-color: var(--sl-color-neutral-500);
    --sl-input-icon-color-hover: var(--sl-color-neutral-600);
    --sl-input-icon-color-focus: var(--sl-color-neutral-600);
    --sl-input-placeholder-color: var(--sl-color-neutral-500);
    --sl-input-placeholder-color-disabled: var(--sl-color-neutral-600);
    --sl-input-spacing-small: var(--sl-spacing-small);
    --sl-input-spacing-medium: var(--sl-spacing-medium);
    --sl-input-spacing-large: var(--sl-spacing-large);

    --sl-input-focus-ring-color: hsl(198.6 88.7% 48.4% / 40%);
    --sl-input-focus-ring-offset: 0;

    --sl-input-filled-background-color: var(--sl-color-neutral-100);
    --sl-input-filled-background-color-hover: var(--sl-color-neutral-100);
    --sl-input-filled-background-color-focus: var(--sl-color-neutral-100);
    --sl-input-filled-background-color-disabled: var(--sl-color-neutral-100);
    --sl-input-filled-color: var(--sl-color-neutral-800);
    --sl-input-filled-color-hover: var(--sl-color-neutral-800);
    --sl-input-filled-color-focus: var(--sl-color-neutral-700);
    --sl-input-filled-color-disabled: var(--sl-color-neutral-800);

    --sl-input-label-font-size-small: var(--sl-font-size-small);
    --sl-input-label-font-size-medium: var(--sl-font-size-medium);
    --sl-input-label-font-size-large: var(--sl-font-size-large);
    --sl-input-label-color: inherit;

    --sl-input-help-text-font-size-small: var(--sl-font-size-x-small);
    --sl-input-help-text-font-size-medium: var(--sl-font-size-small);
    --sl-input-help-text-font-size-large: var(--sl-font-size-medium);
    --sl-input-help-text-color: var(--sl-color-neutral-600);

    --sl-toggle-size-small: 0.875rem;
    --sl-toggle-size-medium: 1.125rem;
    --sl-toggle-size-large: 1.375rem;

    --sl-overlay-background-color: hsl(0 0% 0% / 43%);

    --sl-panel-background-color: var(--sl-color-neutral-50);
    --sl-panel-border-color: var(--sl-color-neutral-200);
    --sl-panel-border-width: 1px;

    --sl-tooltip-border-radius: var(--sl-border-radius-medium);
    --sl-tooltip-background-color: var(--sl-color-neutral-800);
    --sl-tooltip-color: var(--sl-color-neutral-0);
    --sl-tooltip-font-family: var(--sl-font-sans);
    --sl-tooltip-font-weight: var(--sl-font-weight-normal);
    --sl-tooltip-font-size: var(--sl-font-size-small);
    --sl-tooltip-line-height: var(--sl-line-height-dense);
    --sl-tooltip-padding: var(--sl-spacing-2x-small) var(--sl-spacing-x-small);
    --sl-tooltip-arrow-size: 6px;

    --sl-z-index-drawer: 700;
    --sl-z-index-dialog: 800;
    --sl-z-index-dropdown: 900;
    --sl-z-index-toast: 950;
    --sl-z-index-tooltip: 1000;
  }

  @supports (scrollbar-gutter: stable) {
    .sl-scroll-lock {
      scrollbar-gutter: var(--sl-scroll-lock-gutter) !important;
    }

    .sl-scroll-lock body {
      overflow: hidden !important;
    }
  }

  @supports not (scrollbar-gutter: stable) {
    .sl-scroll-lock body {
      padding-right: var(--sl-scroll-lock-size) !important;
      overflow: hidden !important;
    }
  }

  .sl-toast-stack {
    position: fixed;
    top: 0;
    inset-inline-end: 0;
    z-index: var(--sl-z-index-toast);
    width: 28rem;
    max-width: 100%;
    max-height: 100%;
    overflow: auto;
  }

  .sl-toast-stack sl-alert {
    margin: var(--sl-spacing-medium);
  }

  .sl-toast-stack sl-alert::part(base) {
    box-shadow: var(--sl-shadow-large);
  }
`;export{Kl as default};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
