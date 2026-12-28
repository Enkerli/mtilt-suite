var Je=Object.freeze([0,2,4,7,9]),De=Object.freeze([60,62,63,65,67,69,70]),be=15,we=Object.freeze(["pluck","bell","blip","drum","shaker"]),zt=Object.freeze({pluck:"right",bell:"up",blip:"left",drum:"down",shaker:"scribble"});function Re(e,n=60){let t=Math.min(1,Math.max(0,1-e)),o=Math.min(be-1,Math.floor(t*be)),r=Math.floor(o/Je.length);return n-12+12*r+Je[o%Je.length]}var pe=e=>440*2**((e-69)/12);function me(e){return e<1/3?"high":e<2/3?"middle":"low"}function Ze(e,n){return Math.abs(e)>=Math.abs(n)?e>=0?"pluck":"blip":n<0?"bell":"drum"}function Mt(e,n=450,t=90){if(e.length<6)return!1;let o=e[e.length-1].t,r=e.filter(i=>o-i.t<=n);if(r.length<6)return!1;let s=1/0,a=-1/0,d=1/0,b=-1/0;for(let i of r)s=Math.min(s,i.x),a=Math.max(a,i.x),d=Math.min(d,i.y),b=Math.max(b,i.y);if(Math.max(a-s,b-d)>t)return!1;let p=a-s>=b-d,y=0,m=0;for(let i=1;i<r.length;i++){let k=p?r[i].x-r[i-1].x:r[i].y-r[i-1].y;if(Math.abs(k)<1.5)continue;let S=Math.sign(k);m&&S!==m&&y++,m=S}return y>=3}var ue=e=>60/e;function Et(e,n){let t=e/1e3/ue(n);return Math.min(8,Math.max(1,Math.ceil(t-.08)))}function et(e,n,t){let o=[];if(!(e.len>0)||t<=e.start)return o;let r=Math.max(0,Math.floor((n-e.start)/e.len)),s=Math.floor((t-e.start)/e.len);for(let a=r;a<=s;a++){let d=e.start+a*e.len;for(let b of e.events){let p=d+b.at;p>=n&&p<t&&o.push({time:p,event:b,pass:a})}}return o.sort((a,d)=>a.time-d.time)}function je(e,n,t=0){let o=ue(n);return t+Math.ceil((e-t)/o-1e-9)*o}function Ct(e,n,t){let o=e.length,r=44+o*4,s=new ArrayBuffer(r),a=new DataView(s),d=(p,y)=>{for(let m=0;m<y.length;m++)a.setUint8(p+m,y.charCodeAt(m))};d(0,"RIFF"),a.setUint32(4,r-8,!0),d(8,"WAVE"),d(12,"fmt "),a.setUint32(16,16,!0),a.setUint16(20,1,!0),a.setUint16(22,2,!0),a.setUint32(24,t,!0),a.setUint32(28,t*4,!0),a.setUint16(32,4,!0),a.setUint16(34,16,!0),d(36,"data"),a.setUint32(40,o*4,!0);let b=44;for(let p=0;p<o;p++)for(let y of[e[p],n[p]]){let m=Math.max(-1,Math.min(1,y));a.setInt16(b,m<0?m*32768:m*32767,!0),b+=2}return new Uint8Array(s)}function ye(e,n){let t=e.filter(s=>!s.muted);if(!e.length)return n("sheetEmpty");if(!t.length)return n("sheetQuiet",{n:e.length});let o={};for(let s of t)o[s.voice]=(o[s.voice]||0)+1;let r=we.filter(s=>o[s]).map(s=>n(o[s]>1?"voiceMany":"voiceOne",{n:o[s],voice:n("v_"+s)}));return n("sheetPlaying",{n:t.length,list:r.join(", ")})}var Xe=Object.freeze({en:{lang:"English",other:"Fran\xE7ais",title:"First sounds",tagline:"Make something that sounds good in a minute. No instrument, no music words, no wrong notes.",skipToDoors:"Skip to the tools",kind:"A first lesson \xB7 Study",sound:"Sound",play:"Play",pause:"Pause",soundOn:"Sound on",soundOff:"Sound off",listenBack:"Listen back",listening:"Listening back",stepDone:"done",stageLabel:"Sheet for drawing sounds",stageHelp:"Touch or click to play a note. Higher up sounds higher. Drag to draw a line; when you let go it keeps playing. Keyboard: arrows move the cursor, Space plays a note, hold Space while moving to draw, release Space to let it loop. L picks a loop, M quiets it, Delete removes it.",higher:"higher",lower:"lower",tapHere:"Touch anywhere",stepOf:"Step {n} of {total}",next:"Next",back:"Back",playForMe:"Play me something",startAgain:"Start again",clear:"Clear the sheet",s1Title:"Touch anywhere",s1Text:"Every touch makes a sound, and every sound fits with the others. Higher up sounds higher.",s1After:"That's you playing. Try the top, then the bottom.",s1Keys:"With a keyboard: press Space. The arrows move the circle.",s2Title:"Now draw a line",s2Text:"Keep your finger down and move. You hear the line as you draw it.",s2After:"You let go, and it keeps going round. That's a loop. It plays until you change it.",s2Keys:"With a keyboard: hold Space and move with the arrows, then let go of Space.",s3Title:"The way you move picks the sound",s3Text:"Draw sideways, up, down, or scribble quickly in one spot. Listen for what changes before you read its name.",s3Found:"You've found {n} of 5.",s3All:"You've found all five. Draw a few together: they keep time with each other.",s4Title:"Change it while it plays",s4Text:"Press and hold a loop, then drag it up or down: hear it move. A quick tap on a loop quiets it; tap again to wake it.",s4Keys:"With a keyboard: L picks a loop, the arrows move it, M quiets it, Delete removes it.",s5Title:"Keep it",s5Text:"Keep saves what's playing as a sound file. Listen back, save it, or send it to someone. It stays on this device unless you send it.",s5Empty:"Draw a line or two first, then Keep it.",keep:"Keep",keeping:"Keeping\u2026",kept:"Kept: {secs} seconds",save:"Save the file",share:"Send it",s5Everywhere:"Every MTILT tool has a Keep, so you never need to press record first.",s6Title:"Where to next",s6Text:"The same ideas go much further in these tools. They open in your browser, free, with nothing to install.",doorTwirl:"Twirl",doorTwirlText:"The same drawing, with a toybox, loops that drift and have children, and a Music box of tunes.",doorProgGenie:"ProgGenie",doorProgGenieText:"Press Play and hear chords walk somewhere new. Tap a chord to see what's in it.",doorSerpe:"Serpe",doorSerpeText:"Rhythms as circles. Tap the steps, hear the pattern, turn it around.",open:"Open {name}",watch:"Watch {name}",guide:"Read the guide to every tool",home:"Back to the MTILT site",privacy:"Nothing you do here leaves this device. There's no account.",v_pluck:"pluck",v_bell:"bell",v_blip:"blip",v_drum:"drum",v_shaker:"shaker",d_right:"sideways \u2192",d_up:"up \u2191",d_left:"back \u2190",d_down:"down \u2193",d_scribble:"scribble",b_high:"high",b_middle:"middle",b_low:"low",youHear:"You hear: {what}",noteWords:"{voice}, {band}",sheetEmpty:"The sheet is empty.",sheetQuiet:"{n} quiet loop(s) on the sheet.",sheetPlaying:"{n} loop(s) playing: {list}.",voiceOne:"a {voice}",voiceMany:"{n} {voice}s",loopMade:"A new loop: {voice}. {sheet}",loopMoved:"Moved, now {band}.",loopQuiet:"Loop quieted.",loopAwake:"Loop playing again.",loopGone:"Loop removed.",loopPicked:"Loop {i} of {n} picked: {voice}, {band}.",tooMany:"Eight loops is the most here; the oldest made room.",cleared:"The sheet is clear.",played:"Three loops to start from. Draw over them, move them, or quiet them.",reducedNote:"Motion is reduced: the videos wait for you to press Play.",videoCaption:"Silent clip, captioned."},fr:{lang:"Fran\xE7ais",other:"English",title:"Premiers sons",tagline:"Faites quelque chose qui sonne bien en une minute. Pas d'instrument, pas de vocabulaire musical, pas de fausses notes.",skipToDoors:"Aller aux outils",kind:"Une premi\xE8re le\xE7on \xB7 \xC9tude",sound:"Son",play:"Jouer",pause:"Pause",soundOn:"Son activ\xE9",soundOff:"Son coup\xE9",listenBack:"R\xE9\xE9couter",listening:"R\xE9\xE9coute en cours",stepDone:"fait",stageLabel:"Feuille pour dessiner des sons",stageHelp:"Touchez ou cliquez pour jouer une note. Plus haut, c'est plus aigu. Glissez pour tracer une ligne; quand vous rel\xE2chez, elle continue de jouer. Au clavier : les fl\xE8ches d\xE9placent le curseur, la barre d'espacement joue une note, maintenez-la en vous d\xE9pla\xE7ant pour tracer, rel\xE2chez-la pour que la ligne tourne en boucle. L choisit une boucle, M la met en sourdine, Suppr l'enl\xE8ve.",higher:"plus aigu",lower:"plus grave",tapHere:"Touchez n'importe o\xF9",stepOf:"\xC9tape {n} sur {total}",next:"Suivant",back:"Retour",playForMe:"Faites-moi entendre quelque chose",startAgain:"Recommencer",clear:"Vider la feuille",s1Title:"Touchez n'importe o\xF9",s1Text:"Chaque toucher fait un son, et tous les sons vont ensemble. Plus haut, c'est plus aigu.",s1After:"C'est vous qui jouez. Essayez le haut, puis le bas.",s1Keys:"Au clavier : appuyez sur la barre d'espacement. Les fl\xE8ches d\xE9placent le cercle.",s2Title:"Maintenant, tracez une ligne",s2Text:"Gardez le doigt pos\xE9 et bougez. Vous entendez la ligne pendant que vous la tracez.",s2After:"Vous rel\xE2chez, et elle continue de tourner. C'est une boucle. Elle joue jusqu'\xE0 ce que vous la changiez.",s2Keys:"Au clavier : maintenez la barre d'espacement et bougez avec les fl\xE8ches, puis rel\xE2chez-la.",s3Title:"La direction choisit le son",s3Text:"Tracez de c\xF4t\xE9, vers le haut, vers le bas, ou gribouillez vite au m\xEAme endroit. \xC9coutez ce qui change avant de lire son nom.",s3Found:"Vous en avez trouv\xE9 {n} sur 5.",s3All:"Vous les avez tous trouv\xE9s. Tracez-en quelques-uns ensemble : ils gardent le m\xEAme tempo.",s4Title:"Changez-la pendant qu'elle joue",s4Text:"Maintenez le doigt sur une boucle, puis glissez-la vers le haut ou le bas : vous l'entendez bouger. Un toucher bref sur une boucle la met en sourdine; touchez encore pour la r\xE9veiller.",s4Keys:"Au clavier : L choisit une boucle, les fl\xE8ches la d\xE9placent, M la met en sourdine, Suppr l'enl\xE8ve.",s5Title:"Gardez-le",s5Text:"Garder enregistre ce qui joue dans un fichier audio. R\xE9\xE9coutez-le, enregistrez-le ou envoyez-le \xE0 quelqu'un. Il reste sur cet appareil, sauf si vous l'envoyez.",s5Empty:"Tracez d'abord une ligne ou deux, puis gardez-les.",keep:"Garder",keeping:"Un instant\u2026",kept:"Gard\xE9 : {secs} secondes",save:"Enregistrer le fichier",share:"L'envoyer",s5Everywhere:"Chaque outil MTILT a un bouton Garder : pas besoin de lancer l'enregistrement avant de jouer.",s6Title:"Et ensuite",s6Text:"Les m\xEAmes id\xE9es vont beaucoup plus loin dans ces outils. Ils s'ouvrent dans votre navigateur, gratuitement, sans rien \xE0 installer.",doorTwirl:"Twirl",doorTwirlText:"Le m\xEAme dessin, avec un coffre \xE0 jouets, des boucles qui d\xE9rivent et ont des enfants, et une bo\xEEte \xE0 musique remplie d'airs.",doorProgGenie:"ProgGenie",doorProgGenieText:"Appuyez sur Jouer et entendez des accords partir ailleurs. Touchez un accord pour voir ce qu'il contient.",doorSerpe:"Serpe",doorSerpeText:"Des rythmes en cercles. Touchez les pas, entendez le motif, faites-le tourner.",open:"Ouvrir {name}",watch:"Voir {name}",guide:"Lire le guide de tous les outils",home:"Retour au site MTILT",privacy:"Rien de ce que vous faites ici ne quitte cet appareil. Aucun compte.",v_pluck:"pinc\xE9",v_bell:"cloche",v_blip:"bip",v_drum:"percussion",v_shaker:"hochet",d_right:"de c\xF4t\xE9 \u2192",d_up:"vers le haut \u2191",d_left:"en arri\xE8re \u2190",d_down:"vers le bas \u2193",d_scribble:"gribouillis",b_high:"aigu",b_middle:"m\xE9dium",b_low:"grave",youHear:"Vous entendez : {what}",noteWords:"{voice}, {band}",sheetEmpty:"La feuille est vide.",sheetQuiet:"{n} boucle(s) en sourdine sur la feuille.",sheetPlaying:"{n} boucle(s) jouent : {list}.",voiceOne:"{voice}",voiceMany:"{voice} \xD7{n}",loopMade:"Nouvelle boucle : {voice}. {sheet}",loopMoved:"D\xE9plac\xE9e, maintenant {band}.",loopQuiet:"Boucle en sourdine.",loopAwake:"La boucle rejoue.",loopGone:"Boucle enlev\xE9e.",loopPicked:"Boucle {i} sur {n} choisie : {voice}, {band}.",tooMany:"Huit boucles au plus : la plus ancienne a c\xE9d\xE9 sa place.",cleared:"La feuille est vide.",played:"Trois boucles pour commencer. Tracez par-dessus, d\xE9placez-les ou mettez-les en sourdine.",reducedNote:"Le mouvement est r\xE9duit : les vid\xE9os attendent que vous appuyiez sur Lecture.",videoCaption:"Extrait muet, sous-titr\xE9."}});function tt(e){let n=Xe[e]||Xe.en;return(t,o={})=>(n[t]??Xe.en[t]??t).replace(/\{(\w+)\}/g,(s,a)=>o[a]??`{${a}}`)}function At(e="",n=null,t=[]){let o=/[?&]lang=(en|fr)\b/.exec(e);return o?o[1]:n==="en"||n==="fr"?n:t.some(r=>/^fr\b/i.test(r))?"fr":"en"}var It=`/**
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
`,Be={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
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
</svg>`};var st="enkerli.prefs.v1",$e="enkerli.theme",nt="enkerli:prefs",Se=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),Ot=Object.freeze(Object.fromEntries(Object.entries(Se).map(([e,n])=>[e,n[0]]))),Le=()=>{try{return globalThis.localStorage??null}catch{return null}},ke=null,Fe=null;function at(){try{let e=Le();if(!e)return ke?{...ke}:{};let n=e.getItem(st),t=n?JSON.parse(n):{};return t&&typeof t=="object"&&!Array.isArray(t)?t:{}}catch{return ke?{...ke}:{}}}function Nt(e){ke={...e};try{Le()?.setItem(st,JSON.stringify(e))}catch{}}function Dt(){try{let e=Le(),n=e?e.getItem($e):Fe;return n==="light"||n==="dark"?n:null}catch{return Fe}}function An(e){Fe=e==="light"||e==="dark"?e:null;try{Fe?Le()?.setItem($e,e):Le()?.removeItem($e)}catch{}}var rt=(()=>{try{let e=new URLSearchParams(globalThis.location?.search??"").get("theme");return e==="light"||e==="dark"?e:null}catch{return null}})(),it=(e,n)=>Se[e]?.includes(n)??!1;function ee(){let e=at(),n={...Ot};for(let o of Object.keys(Se))it(o,e[o])&&(n[o]=e[o]);let t=Dt();return t&&(n.colorScheme=t),rt&&(n.colorScheme=rt),n}function qe(e={}){let n=at(),t={};for(let[r,s]of Object.entries(e))it(r,s)&&(n[r]=s,t[r]=s);"colorScheme"in t&&(rt=null,An(t.colorScheme)),Nt(n);let o=ee();return ot(o),_t(t),o}function Rt(){return qe({...Ot})}function In(){let e=at();if(it("colorScheme",e.colorScheme))return!1;let n=Dt();return n?(e.colorScheme=n,Nt(e),!0):!1}var jt=e=>{try{return!!globalThis.matchMedia?.(e).matches}catch{return!1}};function Te(e=ee()){return e.colorScheme==="light"||e.colorScheme==="dark"?e.colorScheme:jt("(prefers-color-scheme: dark)")?"dark":"light"}function Bt(e=ee()){return e.motion==="reduced"||e.motion==="still"?e.motion:jt("(prefers-reduced-motion: reduce)")?"reduced":"full"}function _e(e,n,t){t==null?e.removeAttribute(n):e.setAttribute(n,t)}function ot(e=ee(),n=globalThis.document?.documentElement){n&&(_e(n,"data-theme",e.colorScheme==="light"||e.colorScheme==="dark"?e.colorScheme:null),_e(n,"data-es-text-size",e.textSize==="system"?null:e.textSize),_e(n,"data-es-spacing",e.spacing==="comfortable"?null:e.spacing),_e(n,"data-es-motion",e.motion==="system"?null:e.motion))}function _t(e){try{globalThis.dispatchEvent?.(new CustomEvent(nt,{detail:{...e}}))}catch{}}var Pt=!1;function $t(){In(),ot(),!(Pt||typeof globalThis.addEventListener!="function")&&(Pt=!0,globalThis.addEventListener("storage",e=>{e.key!==st&&e.key!==$e&&e.key!==null||(ot(),_t(ee()))}))}function Ge(e){let n=()=>e(ee());return globalThis.addEventListener?.(nt,n),()=>globalThis.removeEventListener?.(nt,n)}var Pn="mtilt:first-sounds:seen",Ft="mtilt:first-sounds:nudge-closed",On=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,qt=()=>{try{return globalThis.localStorage??null}catch{return null}};function Nn(e,n=qt()){if(!e||!/^https?:$/.test(e.protocol)||!On.test(e.hostname))return null;let t=e.pathname.indexOf("/apps/");if(t<0||e.pathname.slice(t).startsWith("/apps/first-sounds/"))return null;try{if(n?.getItem(Pn)||n?.getItem(Ft))return null}catch{}return e.pathname.slice(0,t)+"/apps/first-sounds/"}function Gt(e,{location:n=globalThis.location,store:t=qt()}={}){let o=Nn(n,t);if(!o||!e||!globalThis.document)return null;let r=document.createElement("span");r.className="es-first-run",r.style.cssText="display:inline-flex;align-items:center;gap:2px";let s=document.createElement("a");s.className="es-btn es-small",s.href=o,s.textContent="New here? First sounds",s.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{t?.setItem(Ft,new Date().toISOString().slice(0,10))}catch{}r.remove()}),r.append(s,a),e.appendChild(r),r}var Dn={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},Wt={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Rn=0,Vt='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',jn='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function T(e,n,t){let o=document.createElement(e);return n&&(o.className=n),t!=null&&(o.innerHTML=t),o}function Ht({label:e,kind:n,ports:t,selectedId:o,sysex:r,noneOption:s,onSelect:a}){let d=t.some(i=>i.id===o),b=t.length>0&&(s?d:!0),p=T("div","es-device-select");p.dataset.state=t.length?b?"connected":"available":"empty";let y=T("div","es-device-select-head");y.append(T("span","es-device-icon",Vt),Object.assign(T("span","es-device-name"),{textContent:e}));let m=T("span","es-device-status");if(m.append(T("span","es-device-led")),m.append(document.createTextNode(t.length&&b?r?"Connected \xB7 SysEx":"Connected":"None")),y.append(m),p.append(y),t.length){let i=T("select","es-control");i.setAttribute("aria-label",e);let k=(S,M)=>Object.assign(document.createElement("option"),{textContent:S,value:M});s&&i.append(k(s,""));for(let S of t)i.append(k(S.name,S.id));i.value=d?o:"",i.addEventListener("change",()=>a?.(i.value||null)),p.append(i)}else p.append(T("div","es-device-empty",`No ${n==="in"?"input":"output"} \u2014 connect a device`));return p}function Bn(e,{onColorScheme:n,onSpacing:t}={}){let o=`es-display-panel-${e}`,r=T("div","pop-anchor es-display"),s=T("button","es-btn es-small es-display-toggle");s.id="display-toggle",s.type="button",s.setAttribute("aria-expanded","false"),s.setAttribute("aria-controls",o),s.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=T("div","es-popover es-prefs");a.id=o,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${o}-title`);let d=T("div","pop-head"),b=T("span","es-eyebrow es-prefs-title");b.id=`${o}-title`,b.textContent="Display and play",d.append(b),a.append(d);let p={};for(let[x,h]of Object.entries(Se)){let u=Dn[x],L=T("fieldset","es-prefs-field"),D=T("legend","es-prefs-legend");D.textContent=u.legend,L.append(D);let Z=T("div","es-prefs-choices");p[x]={};for(let W of h){let U=T("label","es-prefs-choice"),A=T("input");A.type="radio",A.name=`es-pref-${x}-${e}`,A.value=W,A.addEventListener("change",()=>{A.checked&&(qe({[x]:W}),k(),x==="colorScheme"&&n?.(Te()),x==="spacing"&&t?.(W))});let re=T("span","es-prefs-choice-text");re.textContent=u[W],U.append(A,re),Z.append(U),p[x][W]={input:A,text:re}}if(L.append(Z),Wt[x]){let W=T("p","es-prefs-hint");W.id=`${o}-${x}-hint`,W.textContent=Wt[x],L.setAttribute("aria-describedby",W.id),L.append(W)}a.append(L)}let y=T("div","es-prefs-foot"),m=T("p","es-prefs-note");m.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let i=T("button","es-btn es-small es-prefs-reset");i.type="button",i.textContent="Reset to System",i.addEventListener("click",()=>{let x=ee(),h=Rt();k(),x.colorScheme!==h.colorScheme&&n?.(Te()),x.spacing!==h.spacing&&t?.(h.spacing)}),y.append(m,i),a.append(y),r.append(s,a);function k(){let x=ee();for(let[u,L]of Object.entries(p))for(let[D,{input:Z}]of Object.entries(L))Z.checked=x[u]===D;let h=p.colorScheme.system.text;h.textContent=`System (${Te({...x,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function S(){a.style.left="0",a.style.right="auto";let x=a.getBoundingClientRect?.(),h=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!x||!h||!x.width)return;let u=8,L=0;x.right>h-u&&(L=h-u-x.right),x.left+L<u&&(L=u-x.left),L&&(a.style.left=`${L}px`)}function M(){k(),a.hidden=!1,s.setAttribute("aria-expanded","true"),S()}function v({focus:x=!0}={}){a.hidden||(a.hidden=!0,s.setAttribute("aria-expanded","false"),x&&s.focus())}s.addEventListener("click",()=>a.hidden?M():v({focus:!1})),r.addEventListener("focusout",x=>{!a.hidden&&x.relatedTarget&&!r.contains(x.relatedTarget)&&v({focus:!1})});let C=Ge(()=>k()),I=()=>{a.hidden||S()};return globalThis.addEventListener?.("resize",I),k(),{anchor:r,isOpen:()=>!a.hidden,open:M,close:v,sync:k,destroy(){C(),globalThis.removeEventListener?.("resize",I)}}}function Kt(e,n={}){let t={...n},o=++Rn,r=T("div","es-cluster");r.setAttribute("role","group"),r.setAttribute("aria-label","Global controls"),e.appendChild(r),Gt(e);let s=null,a=()=>{s?.remove(),s=null},d=Bn(o,{onColorScheme:i=>t.onThemeChange?.(i),onSpacing:i=>b(i)});r.append(d.anchor);function b(i,k=!1){let S=t.densityTarget;S&&(i==="compact"?S.classList.add("es-dense"):k||S.classList.remove("es-dense"))}b(ee().spacing,!0);let p=i=>{s&&!r.contains(i.target)&&a(),d.isOpen()&&!d.anchor.contains(i.target)&&d.close({focus:!1})},y=i=>{if(i.key==="Escape"&&(a(),d.isOpen())){let k=d.anchor.contains(globalThis.document?.activeElement);d.close({focus:k})}};document.addEventListener("mousedown",p,!0),document.addEventListener("keydown",y);function m(){a();for(let i of[...r.children])i!==d.anchor&&i.remove();if(t.midi){let i=t.midi,k=i.inputs??null,S=i.outputs??null,M=(k?.length??0)+(S?.length??0),v=i.native?"connected":i.unavailable?"unavailable":M>0?"connected":"none",C=T("div","pop-anchor"),I=T("button","es-btn es-small midi-chip");I.id="midi-chip",I.dataset.state=v,I.title="MIDI devices",I.setAttribute("aria-haspopup","dialog"),I.setAttribute("aria-expanded","false"),I.innerHTML=`<span class="midi-led"></span>${Vt}${i.native?"MIDI \xB7 native":i.unavailable?"No Web MIDI":`MIDI \xB7 ${M}`}`,I.addEventListener("click",()=>{if(s){a(),I.setAttribute("aria-expanded","false");return}s=T("div","es-popover"),s.setAttribute("role","dialog"),s.setAttribute("aria-label","MIDI devices");let x=T("div","pop-head");x.append(T("span","es-eyebrow","MIDI Devices")),i.badge&&x.append(T("span","feat-badge standalone",i.badge)),s.append(x);let h=T("div","es-device-bar");if(i.native)h.append(T("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(i.unavailable){let L=T("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");L.style.borderColor="var(--es-danger)",h.append(L)}else k&&h.append(Ht({label:"MIDI In",kind:"in",ports:k,selectedId:i.selectedInId,sysex:i.sysex,onSelect:i.onSelectIn})),S&&h.append(Ht({label:"MIDI Out",kind:"out",ports:S,selectedId:i.selectedOutId,sysex:i.sysex,noneOption:i.noneOption,onSelect:i.onSelectOut}));s.append(h),C.append(s);let u=s.getBoundingClientRect?.();u&&u.left<8&&(s.style.right="auto",s.style.left="0"),I.setAttribute("aria-expanded","true")}),C.append(I),r.append(C)}if(t.library){let i=T("button","es-btn es-small");i.id="library-toggle",i.title="Your saved things",i.setAttribute("aria-haspopup","dialog"),i.innerHTML=`${jn}<span class="lib-word">Library</span>${t.library.count!=null?`<span class="lib-count-badge">${t.library.count}</span>`:""}`,i.addEventListener("click",()=>t.library.onToggle?.()),r.append(i)}if(t.build){let i=T("span","es-btn es-small es-build-chip");i.id="build-chip",i.title="Build id",i.setAttribute("aria-label",`Build ${t.build}`),i.style.cursor="default",i.style.pointerEvents="none",i.style.opacity="0.75",i.textContent=t.build,r.append(i)}}return m(),{root:r,update(i={}){t={...t,...i},m()},destroy(){d.destroy(),document.removeEventListener("mousedown",p,!0),document.removeEventListener("keydown",y),r.remove()}}}function Ut(){$t()}var hr=3600*1e3,gr=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function Yt(e=globalThis){return!!(e.__ENKERLI__&&typeof e.__ENKERLI__=="object"&&Object.keys(e.__ENKERLI__).length)||!!e.__ENKERLI_SHELL__}var _n=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),$n={play:"Play",study:"Study"},Fn=`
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
`;function w(e,n,t){let o=document.createElement(e);return n&&(o.className=n),t!=null&&(o.textContent=t),o}function qn(e){if(e.getElementById("mtf-styles"))return;let n=e.createElement("style");n.id="mtf-styles",n.textContent=It+`
`+Fn,e.head.appendChild(n)}function Qt(e={}){let n=globalThis.document,t={..._n[e.app]??{name:e.app,kind:"",side:"play",icon:e.app},...Gn(e,["name","kind","side"])},o=e.shell??Yt();qn(n);try{Ut()}catch{}let r=w("div","mtf es-app");r.dataset.app=e.app,r.dataset.side=t.side,r.dataset.context=o?"shell":"site";let s=w("header","mtf-head es-shellbar"),a=w("div","brand"),d=w("span","mtf-icon");d.setAttribute("aria-hidden","true"),d.innerHTML=Be[t.icon]??"";let b=w("div"),p=w("h1","nm",t.name);p.style.margin="0",b.append(p,w("div","k",[t.kind,$n[t.side]].filter(Boolean).join(" \xB7 "))),a.append(d,b);let y=w("div","mtf-current");y.setAttribute("aria-label","Now open");let m=w("span","mtf-cur-label"),i=w("span","mtf-dot");i.hidden=!0,i.title="Changed since you chose it",i.setAttribute("role","img"),i.setAttribute("aria-label","changed");let k=w("span","mtf-cur-detail");y.append(m,i,k);let S=w("div","mtf-slot"),M=w("div","mtf-cont");M.hidden=!0;let v=w("button","es-btn","Continue with\u2026");v.type="button",v.setAttribute("aria-haspopup","true"),v.setAttribute("aria-expanded","false");let C=w("div","mtf-menu");C.hidden=!0,C.setAttribute("role","group"),C.setAttribute("aria-label","Continue with another piece");let I=`mtf-menu-${e.app}`;C.id=I,v.setAttribute("aria-controls",I),M.append(v,C);let x=w("div","mtf-cluster");s.append(a,y,S,M,x);let h=w("div","mtf-status");h.setAttribute("role","group"),h.setAttribute("aria-label","Where sound and time come from");let u=w("main","mtf-body");u.id="mtf-body";let L=w("footer","mtf-foot"),D=w("p","mtf-msg");D.setAttribute("role","status"),D.setAttribute("aria-live","polite"),D.dataset.idle=e.idle??"";let Z=w("div","mtf-actions");if(L.append(D,Z),r.append(s,h,u,L),e.content)u.append(e.content);else for(let g of[...n.body.childNodes])g.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(g.tagName)||u.append(g);n.body.prepend(r);for(let g of u.querySelectorAll("h1"))g.closest(".mtf-keep-h1")||(g.setAttribute("role","heading"),g.setAttribute("aria-level","2"));let W=null;try{W=Kt(x,{midi:e.midi??null,library:e.library??null,densityTarget:r})}catch{}let U=[],A=g=>{C.hidden=!0,v.setAttribute("aria-expanded","false"),g&&v.focus()};v.addEventListener("click",()=>{if(!C.hidden)return A(!1);re(),C.hidden=!1,v.setAttribute("aria-expanded","true"),C.querySelector("button:not(:disabled)")?.focus()}),C.addEventListener("keydown",g=>{let N=[...C.querySelectorAll("button:not(:disabled)")],E=N.indexOf(n.activeElement);g.key==="Escape"?(g.preventDefault(),A(!0)):g.key==="ArrowDown"?(g.preventDefault(),N[(E+1)%N.length]?.focus()):g.key==="ArrowUp"&&(g.preventDefault(),N[(E-1+N.length)%N.length]?.focus())}),n.addEventListener("mousedown",g=>{!C.hidden&&!M.contains(g.target)&&A(!1)},!0);function re(){C.replaceChildren();for(let g of U){let N=typeof g.unavailable=="function"?g.unavailable():g.unavailable,E=w("button","es-btn");E.type="button";let _=o&&g.shellLabel?g.shellLabel:g.label;E.append(w("span",null,_));let q=N||(o?g.shellNote??g.note:g.note);q&&E.append(w("small",null,q)),E.disabled=!!N,E.addEventListener("click",async()=>{A(!0);try{let R=await g.run();R?.text&&Ne.confirm(R.text)}catch(R){Ne.say(R?.message||String(R))}}),C.append(E)}}let ce=-60,F=null,Cn=g=>g<=ce?"silent":`${g<-.5?"\u2212":""}${Math.abs(Math.round(g))} dB`;function Tt(){if(!F)return;let g=h.querySelector(".it[data-key=input]");g?g.after(F):h.prepend(F)}let Ne={root:r,head:s,slot:S,body:u,status:h,foot:L,shell:o,cluster:W,setCurrent({label:g="",detail:N="",changed:E=!1}={}){m.textContent=g,k.textContent=N,i.hidden=!E},setStatus(g={}){h.replaceChildren();for(let[N,E]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let _=g[N];if(_==null||_==="")continue;let q=typeof _=="string"?{text:_}:_,R=w(q.open?"button":"span","it");if(q.open&&(R.type="button",R.addEventListener("click",q.open)),q.on!=null){let ie=w("span","led"+(q.on?" on":""));ie.setAttribute("aria-hidden","true"),R.append(ie)}(E||q.word)&&R.append(w("b",null,q.word??E)),R.append(w("span",null,q.text)),R.dataset.key=N,h.append(R)}Tt()},setLevel(g){if(g==null){F?.remove(),F=null;return}if(!F){F=w("span","it mtf-level"),F.setAttribute("role","meter"),F.setAttribute("aria-label","Input level"),F.setAttribute("aria-valuemin",String(ce)),F.setAttribute("aria-valuemax","0");let ie=w("span","bar");ie.setAttribute("aria-hidden","true"),ie.append(w("span","rms"),w("span","pk")),F.append(w("b",null,"Level"),ie,w("span","v")),Tt()}let N=Number.isFinite(g.peak)?Math.min(0,g.peak):ce,E=Number.isFinite(g.rms)?Math.min(N,g.rms):N,_=ie=>`${Math.max(0,ie-ce)/-ce*100}%`;F.querySelector(".rms").style.width=_(E),F.querySelector(".pk").style.left=_(N);let q=N>-.1;F.classList.toggle("clip",q);let R=q?"0 dB, clip":Cn(N);F.querySelector(".v").textContent=R,F.setAttribute("aria-valuenow",String(Math.max(ce,Math.round(N)))),F.setAttribute("aria-valuetext",N<=ce?"silent":`peak ${R}`)},setContinue(g=[]){U=g,M.hidden=!g.length,C.hidden||re()},say(g){Z.replaceChildren(),D.textContent="",D.textContent=g??""},confirm(g,N=[]){Ne.say(g);for(let E of N){let _=w("button","es-btn es-small",E.label);_.type="button",_.addEventListener("click",()=>{E.run(),E.once!==!1&&_.remove()}),Z.append(_)}},arrival(g,N=[]){u.querySelector(".mtf-arrival")?.remove();let E=w("div","mtf-arrival");E.setAttribute("role","region"),E.setAttribute("aria-label","What arrived"),E.append(w("p",null,g));for(let q of N){let R=w("button","es-btn es-small",q.label);R.type="button",R.addEventListener("click",()=>{q.run?.(),q.close!==!1&&E.remove()}),E.append(R)}let _=w("button","es-btn es-small","Close");return _.type="button",_.addEventListener("click",()=>E.remove()),E.append(_),u.prepend(E),E}};return Ne}function Gn(e,n){let t={};for(let o of n)e[o]!=null&&(t[o]=e[o]);return t}var lt=Object.freeze(["reverse","pingpong","forward"]),se=Object.freeze({min:.25,max:20,step:.05}),ze=Object.freeze({min:1,max:32,step:1});var Jt=(e,n,t)=>Math.min(t,Math.max(n,e));function We({external:e=!1,playing:n=!1}={}){return{external:e,clockRunning:e?!1:n,userPaused:!1,started:0}}function Wn(e){return e.clockRunning&&!(e.external&&e.userPaused)}function He(e){return Wn(e)?"playing":e.external&&!e.clockRunning&&!e.userPaused?"ready":"paused"}var en=Object.freeze({forward:"Forward",reverse:"Reverse",pingpong:"Ping-pong"}),tn=Object.freeze({playing:"Playing",paused:"Paused",ready:"Ready"}),Xt=Object.freeze({playing:"Playing.",paused:"Paused.",ready:"Ready: starts with the host.",pausedHeld:"Paused. Stays paused until you press play or the host starts again."}),Zt=Object.freeze({forward:{playing:"Forward, playing. Press to pause.",paused:"Forward, paused. Press to play.",ready:"Forward, ready to start with the host.",pausedStopped:"Forward, paused. Press to start with the host.",other:"Forward. Press to play forward."},reverse:{playing:"Reverse, playing. Press to pause.",paused:"Reverse, paused. Press to play.",ready:"Reverse, ready to start with the host.",pausedStopped:"Reverse, paused. Press to start with the host.",other:"Reverse. Press to play in reverse."},pingpong:{playing:"Ping-pong, playing. Press to pause.",paused:"Ping-pong, paused. Press to play.",ready:"Ping-pong, ready to start with the host.",pausedStopped:"Ping-pong, paused. Press to start with the host.",other:"Ping-pong. Press to play back and forth."}});function nn(e,n,t){let o=Zt[e]??Zt.forward;if(e!==n)return o.other;let r=He(t);return r==="paused"&&t.external&&!t.clockRunning?o.pausedStopped:o[r]}function rn(e){let n=He(e);return n==="paused"&&e.external&&e.clockRunning?Xt.pausedHeld:Xt[n]}function Me(e){if(e.mode==="sync"){let t=Jt(Math.round(e.beats??4),ze.min,ze.max);return t===1?"1 beat":`${t} beats`}let n=Jt(e.seconds??2,se.min,se.max);return`${Number(n.toFixed(n<1?2:1))} s`}function on(e,n=4){if(typeof e!="number"||!(e>=0))return"";let t=Math.max(1,Math.round(n)),o=Math.floor(e+1e-9);return`Bar ${Math.floor(o/t)+1}, beat ${o%t+1}`}var sn="http://www.w3.org/2000/svg",Hn={reverse:{w:16,d:"M10 3L4 8l6 5V3z"},pingpong:{w:20,d:"M3 4l7 4-7 4V4zm14 0v8l-7-4 7-4z"},forward:{w:16,d:"M6 3l6 5-6 5V3z"},pause:{w:16,d:"M4 3h3v10H4zM9 3h3v10H9z"}};function an(e){let{w:n,d:t}=Hn[e],o=document.createElementNS(sn,"svg");o.setAttribute("width",String(n)),o.setAttribute("height","16"),o.setAttribute("viewBox",`0 0 ${n} 16`),o.setAttribute("aria-hidden","true"),o.setAttribute("focusable","false");let r=document.createElementNS(sn,"path");return r.setAttribute("d",t),r.setAttribute("fill","currentColor"),o.appendChild(r),o}var xe=[Math.log(se.min),Math.log(se.max)],Vn=e=>Math.round((Math.log(e)-xe[0])/(xe[1]-xe[0])*1e3),Kn=e=>{let n=Math.exp(xe[0]+e/1e3*(xe[1]-xe[0]));return Math.round(n/se.step)*se.step};function Un(e){let n=Math.round(e?.bpm??0);switch(e?.source){case"host":return n?`Host, ${n} BPM`:"Host";case"midi":return n?`MIDI clock, ${n} BPM`:"MIDI clock";default:return"Own clock"}}function dt(e,n={}){let t={directions:[...lt],direction:"forward",state:We(),loop:null,freeAllowed:!0,clock:{source:"own",bpm:120},label:"Playback",position:null,beatsPerBar:4,unavailable:null,words:null,onDirection:null,onToggle:null,onLoop:null,onTempo:null,...n};e.replaceChildren();let o=document.createElement("div");o.className="es-transport",o.setAttribute("role","group"),o.setAttribute("aria-label",t.label);let r=document.createElement("div");r.className="es-transport-seg";let s=new Map;for(let h of lt){if(!t.directions.includes(h))continue;let u=document.createElement("button");u.type="button",u.className="es-transport-btn",u.dataset.dir=h;let L=document.createElement("span");L.className="es-transport-dot",L.setAttribute("aria-hidden","true"),u.append(an(h),L),u.addEventListener("click",()=>{h===t.direction?t.onToggle?.():t.onDirection?.(h)}),s.set(h,u),r.appendChild(u)}r.addEventListener("keydown",h=>{let u={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(h.key in u)||s.size<2)return;let L=[...s.values()],D=L.indexOf(document.activeElement);D<0||(h.preventDefault(),L[(D+u[h.key]+L.length)%L.length].focus())});let a=document.createElement("span");a.className="es-transport-word",a.setAttribute("aria-hidden","true");let d=document.createElement("span");d.className="es-transport-pos es-num";let b=document.createElement("span");b.className="es-transport-clock";let p=document.createElement("span");p.className="es-badge";let y=document.createElement("label");y.className="es-transport-tempo";let m=document.createElement("span");m.textContent="Tempo";let i=document.createElement("input");i.type="number",i.className="es-control es-num",i.min="20",i.max="400",i.step="1",i.setAttribute("aria-label","Tempo, beats per minute");let k=document.createElement("span");k.textContent="BPM",k.setAttribute("aria-hidden","true"),y.append(m,i,k),i.addEventListener("change",()=>{let h=Math.min(400,Math.max(20,Number(i.value)||120));i.value=String(h),t.onTempo?.(h)}),b.append(p,y);let S=document.createElement("span");S.className="es-transport-loop";let M=document.createElement("button");M.type="button",M.className="es-btn es-small",M.addEventListener("click",()=>{!t.loop||!t.freeAllowed||t.onLoop?.({...t.loop,mode:t.loop.mode==="sync"?"free":"sync"})});let v=document.createElement("input");v.type="range",v.className="es-transport-length",v.setAttribute("aria-label","Loop length");let C=document.createElement("output");C.className="es-num",C.setAttribute("aria-hidden","true"),v.addEventListener("input",()=>{if(!t.loop)return;let h=Number(v.value),u=t.loop.mode==="sync"?{...t.loop,beats:h}:{...t.loop,seconds:Kn(h)};C.textContent=Me(u),v.setAttribute("aria-valuetext",Me(u)),t.onLoop?.(u)}),S.append(M,v,C);let I=document.createElement("p");I.className="es-sr-only",I.setAttribute("aria-live","polite"),o.append(r,a,d,b,S,I),e.appendChild(o);function x(){let h=He(t.state),u=s.size===1,L=u&&t.words?.[h]||tn[h];o.dataset.status=h,o.setAttribute("aria-label",t.label),r.hidden=s.size===0;for(let[U,A]of s){let re=U===t.direction||u;A.classList.toggle("es-active",re),A.setAttribute("aria-pressed",String(re&&h==="playing")),A.tabIndex=re?0:-1,A.title=t.unavailable||(u?L:en[U]),t.unavailable?A.setAttribute("aria-disabled","true"):A.removeAttribute("aria-disabled"),u?(A.replaceChild(an(h==="playing"?"pause":"forward"),A.firstChild),A.setAttribute("aria-label",h==="playing"?t.words?.pause??"Pause":t.words?.play??"Play")):A.setAttribute("aria-label",nn(U,t.direction,t.state))}a.textContent=L;let D=on(t.position,t.beatsPerBar);d.hidden=!D,d.textContent!==D&&(d.textContent=D);let Z=u&&t.words?.[h]?`${L}.`:rn(t.state);I.textContent!==Z&&(I.textContent=Z),b.hidden=t.clock===null;let W=!t.clock||t.clock.source==="own";if(p.textContent=Un(t.clock),y.hidden=!W,W&&document.activeElement!==i&&(i.value=String(Math.round(t.clock?.bpm??120))),S.hidden=!t.loop,t.loop){let U=t.loop.mode==="sync"||!t.freeAllowed;M.hidden=!t.freeAllowed,M.textContent=U?"Sync":"Free",M.setAttribute("aria-label",U?"Loop length in beats. Press for seconds.":"Loop length in seconds. Press for beats.");let A=U?{...t.loop,mode:"sync"}:t.loop;U?(v.min=String(ze.min),v.max=String(ze.max),v.step="1",v.value=String(Math.round(A.beats??4))):(v.min="0",v.max="1000",v.step="1",v.value=String(Vn(Math.min(se.max,Math.max(se.min,A.seconds??2))))),C.textContent=Me(A),v.setAttribute("aria-valuetext",Me(A))}}return x(),{update(h){Object.assign(t,h),x()},destroy(){o.remove()},root:o}}function ln(e,{root:n=document,onRestart:t}={}){let o=r=>{if(r.code!=="Space"&&r.key!==" "||r.defaultPrevented||r.repeat||r.altKey||r.ctrlKey||r.metaKey)return;let s=r.target;s instanceof Element&&(s.closest("input, textarea, select, button, summary, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='button'], [role='menuitem'], [role='option']")||s.closest("dialog[open], [role='dialog'], [data-es-panel]"))||(r.preventDefault(),r.shiftKey&&t?t():e())};return n.addEventListener("keydown",o),()=>n.removeEventListener("keydown",o)}var O=e=>document.getElementById(e),Oe={get(e){try{return JSON.parse(localStorage.getItem(e))}catch{return null}},set(e,n){try{localStorage.setItem(e,JSON.stringify(n))}catch{}}},hn="mtilt:first-sounds:v1",Yn="mtilt:first-sounds:seen",le=At(location.search,Oe.get("mtilt:first-sounds:lang"),navigator.languages||[navigator.language||"en"]),l=tt(le),bt=()=>Bt(),mt={pluck:"\u25CF",bell:"\u25CB",blip:"\u25B2",drum:"\u25A0",shaker:"\u25C6"},de=96,ve=Qt({app:"first-sounds",shell:!1});document.body.prepend(O("skip"));var he=e=>getComputedStyle(document.querySelector(".fs")).getPropertyValue(e).trim(),gn=()=>({play:l("play"),pause:l("pause"),ready:l("soundOff"),playing:l("soundOn"),paused:l("soundOff")}),Ke=e=>({...We({playing:e})}),bn=dt(O("playSlot"),{directions:["forward"],clock:null,state:Ke(!1),words:gn(),onToggle:()=>xt()});ve.slot.append(O("playSlot"),O("langBtn"));ln(()=>xt());var oe=Oe.get(hn)||{},c={root:De.includes(oe.root)?oe.root:De[Math.floor(Math.random()*De.length)],loops:Array.isArray(oe.loops)?oe.loops.filter(e=>e&&Array.isArray(e.events)).slice(-8):[],found:new Set(Array.isArray(oe.found)?oe.found.filter(e=>we.includes(e)):[]),step:Number.isInteger(oe.step)?Math.min(5,Math.max(0,oe.step)):0,done:new Set(Array.isArray(oe.done)?oe.done:[]),taps:0},mn=c.loops.reduce((e,n)=>Math.max(e,n.id||0),0),dn=0;function X(){clearTimeout(dn),dn=setTimeout(()=>Oe.set(hn,{v:1,root:c.root,step:c.step,found:[...c.found],done:[...c.done],loops:c.loops.map(({id:e,pts:n,events:t,beats:o,dy:r,muted:s,voice:a})=>({id:e,pts:n,events:t,beats:o,dy:r,muted:s,voice:a}))}),250)}var z=null,Ye=null,Ue=0,te=!1,ct=new WeakMap;function cn(e){if(!ct.has(e)){let n=e.createBuffer(1,e.sampleRate,e.sampleRate),t=n.getChannelData(0);for(let o=0;o<t.length;o++)t[o]=Math.random()*2-1;ct.set(e,n)}return ct.get(e)}function fe(e,n,t,o,r){let s=e.createGain();return s.gain.setValueAtTime(1e-4,n),s.gain.exponentialRampToValueAtTime(t,n+o),s.gain.exponentialRampToValueAtTime(1e-4,n+o+r),s}function Qe(e,n,t,o,r,s=.8,a=0){let d=e.createStereoPanner?e.createStereoPanner():null;d&&(d.pan.value=Math.max(-.7,Math.min(.7,a)),d.connect(n));let b=d||n,p=.25+.75*s,y=(m,i,k,S,M)=>{let v=e.createOscillator();return v.type=m,v.frequency.setValueAtTime(i,S),v.connect(k),v.start(S),v.stop(M),v};if(t==="pluck"){let m=fe(e,o,.32*p,.004,.5),i=e.createBiquadFilter();i.type="lowpass",i.frequency.setValueAtTime(5200,o),i.frequency.exponentialRampToValueAtTime(700,o+.4),i.Q.value=1.2,m.connect(i).connect(b),y("triangle",pe(r),m,o,o+.6),y("sawtooth",pe(r)*1.003,m,o,o+.6)}else if(t==="bell"){let m=fe(e,o,.26*p,.006,1.9),i=fe(e,o,.08*p,.004,.7);m.connect(b),i.connect(b),y("sine",pe(r+12),m,o,o+2.1),y("sine",pe(r+12)*2.756,i,o,o+.8)}else if(t==="blip"){let m=fe(e,o,.16*p,.003,.13),i=e.createBiquadFilter();i.type="lowpass",i.frequency.value=3200,m.connect(i).connect(b),y("square",pe(r+12),m,o,o+.2)}else if(t==="drum"){let m=fe(e,o,.6*p,.002,.32),i=Math.max(48,Math.min(170,pe(r-24)));m.connect(b),y("sine",i*2.6,m,o,o+.4).frequency.exponentialRampToValueAtTime(i,o+.09);let S=e.createBufferSource(),M=fe(e,o,.12*p,.001,.025);S.buffer=cn(e),S.connect(M).connect(b),S.start(o),S.stop(o+.05)}else{let m=e.createBufferSource(),i=e.createBiquadFilter(),k=fe(e,o,.22*p,.008,.07);i.type="bandpass",i.frequency.value=5200+r%12*140,i.Q.value=1.4,m.buffer=cn(e),m.playbackRate.value=.8+Math.random()*.4,m.connect(i).connect(k).connect(b),m.start(o,Math.random()*.5),m.stop(o+.12)}}function xn(e){let n=e.createDynamicsCompressor();n.threshold.value=-14,n.knee.value=12,n.ratio.value=4;let t=e.createGain();return t.gain.value=.9,t.connect(n).connect(e.destination),t}async function Ie(){if(z){z.state!=="running"&&await z.resume(),ut(!0);return}try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;z=new e({latencyHint:"interactive"}),Ye=xn(z),Ue=z.currentTime;let n=z.currentTime;for(let t of c.loops)t.start=je(n+.05,de,Ue),t.len=t.beats*ue(de),t.until=0;z.state!=="running"&&await z.resume(),ut(!0),Oe.set(Yn,new Date().toISOString().slice(0,10)),setInterval(Qn,25)}function ut(e){te=e,bn.update({state:Ke(e)}),O("invite").hidden=e||c.loops.length>0}async function xt(){if(!z||!te){await Ie();return}await z.suspend(),ut(!1)}var ae=[],vn=(e,n)=>Re(Math.min(1,Math.max(0,e.y+(n?.dy||0))),c.root);function Qn(){if(!z||!te)return;let e=z.currentTime,n=e+.14;for(let t of c.loops){if(!t.len)continue;let o=Math.max(e,t.until||0);for(let r of et(t,o,n))t.muted||(Qe(z,Ye,r.event.voice,r.time,vn(r.event,t),r.event.vel,(r.event.x-.5)*1.2),ae.push({x:r.event.x,y:r.event.y+(t.dy||0),voice:r.event.voice,at:r.time,loop:t.id}));t.until=n}ae.length>200&&ae.splice(0,ae.length-200)}var Y=O("stage"),ft=O("sheet"),f=ft.getContext("2d"),$=0,B=0;function wn(){let e=Y.getBoundingClientRect(),n=Math.min(2,window.devicePixelRatio||1);$=e.width,B=e.height,ft.width=Math.round($*n),ft.height=Math.round(B*n),f.setTransform(n,0,0,n,0,0)}new ResizeObserver(wn).observe(Y);wn();var Jn=34,P=null,j=null,vt=0,H={x:.5,y:.5},Pe=!1,G=-1,pn=0;function wt(e){O("caption").innerHTML=e}function J(e){ve.say(e)}function yn(e,n,t=!1){let o=performance.now();if(!t&&o-pn<220)return;pn=o;let r=l("noteWords",{voice:`<b>${l("v_"+e)}</b> ${mt[e]}`,band:l("b_"+me(n))});wt(l("youHear",{what:r})),t&&J(l("youHear",{what:l("noteWords",{voice:l("v_"+e),band:l("b_"+me(n))})}))}function Xn(e,n,t,o=.8){if(!z||!te)return;let r=z.currentTime+.005;Qe(z,Ye,e,r,Re(t,c.root),o,(n-.5)*1.2),ae.push({x:n,y:t,voice:e,at:r})}function Zn(e){c.found.has(e)||(c.found.add(e),X(),c.step===2&&ne())}var kn=e=>{let n=Y.getBoundingClientRect();return{x:(e.clientX-n.left)/n.width,y:(e.clientY-n.top)/n.height}};function er(e){let n=-1,t=22;return c.loops.forEach((o,r)=>{for(let s of o.pts){let a=Math.hypot((s.x-e.x)*$,(s.y+(o.dy||0)-e.y)*B);a<t&&(t=a,n=r)}}),n}function yt(e,n,t=!1){P={pts:[{...e,t:n}],events:[],t0:n,moved:!1,fromKey:t,startAt:e,lastNote:{...e,t:n}},c.taps++,Xn("bell",e.x,e.y,.8),P.events.push({at:0,x:ge(e.x),y:ge(e.y),voice:"bell",vel:.8}),yn("bell",e.y,!0),gt(0)}var ge=e=>Math.round(e*1e4)/1e4;function un(e,n){if(!P)return;P.pts.push({...e,t:n}),Math.hypot((e.x-P.startAt.x)*$,(e.y-P.startAt.y)*B)>8&&(P.moved=!0);let t=P.pts.map(a=>({x:a.x*$,y:a.y*B,t:a.t})),o=P.lastNote,r=Math.hypot((e.x-o.x)*$,(e.y-o.y)*B),s=!P.fromKey&&Mt(t);if(s?n-o.t>70:r>=Jn){let a=P.pts[Math.max(0,P.pts.length-6)],d=s?"shaker":Ze((e.x-a.x)*$,(e.y-a.y)*B),b=Math.min(1,r/Math.max(1,n-o.t)/1.2),p=s?.6:.55+.4*b;Ln(e,n,d,p)}}function Ln(e,n,t,o){P.events.push({at:(n-P.t0)/1e3,x:ge(e.x),y:ge(e.y),voice:t,vel:ge(o)}),P.lastNote={...e,t:n},z&&te&&(Qe(z,Ye,t,z.currentTime+.005,Re(e.y,c.root),o,(e.x-.5)*1.2),ae.push({x:e.x,y:e.y,voice:t,at:z.currentTime})),Zn(t),yn(t,e.y)}function kt(e){let n=P;if(P=null,!n)return;if(!n.moved||n.events.length<2){gt(0);return}let t=e-n.t0,o=Et(t,de),r={};for(let p of n.events)r[p.voice]=(r[p.voice]||0)+1;let s=Object.entries(r).filter(([p])=>p!=="bell"||Object.keys(r).length===1).sort((p,y)=>y[1]-p[1])[0]?.[0]||"bell";n.events[0].voice==="bell"&&n.events.length>1&&(n.events[0].voice=n.events[1].voice);let a=tr(n.pts.map(p=>({x:ge(p.x),y:ge(p.y),t:Math.round(p.t-n.t0)}))),d={id:++mn,pts:a,events:n.events,beats:o,dy:0,muted:!1,voice:s};z&&(d.len=o*ue(de),d.start=je(z.currentTime+.02,de,Ue),d.until=0),c.loops.push(d);let b="";c.loops.length>8&&(c.loops.shift(),b=" "+l("tooMany")),X(),wt(""),J(l("loopMade",{voice:`${l("v_"+s)} ${mt[s]}`,sheet:ye(c.loops,l)})+b),O("invite").hidden=!0,gt(1),(c.step===2||c.step===4)&&ne()}function tr(e){if(e.length<3)return e;let n=[e[0]];for(let t=1;t<e.length-1;t++){let o=n[n.length-1],r=e[t];Math.hypot((r.x-o.x)*$,(r.y-o.y)*B)>=4&&n.push(r)}return n.push(e[e.length-1]),n}Y.addEventListener("pointerdown",async e=>{if(e.button>0)return;Y.setPointerCapture(e.pointerId),Pe=!1,(!z||!te)&&await Ie();let n=kn(e),t=er(n);if(t>=0){j={loop:c.loops[t],y0:n.y,dy0:c.loops[t].dy||0,moved:!1,held:!1,at:performance.now(),p:n},vt=setTimeout(()=>{j&&(j.held=!0,G=c.loops.indexOf(j.loop))},380);return}yt(n,performance.now())});Y.addEventListener("pointermove",e=>{let n=kn(e);if(j){if(!j.held){if(Math.hypot((n.x-j.p.x)*$,(n.y-j.p.y)*B)>10){clearTimeout(vt);let t=j.p;j=null,yt(t,performance.now()-20),un(n,performance.now())}return}j.loop.dy=Math.max(-1,Math.min(1,j.dy0+n.y-j.y0)),j.moved=!0;return}P&&!P.fromKey&&un(n,performance.now())});function Sn(e){if(clearTimeout(vt),j){let n=j;if(j=null,n.held&&n.moved){let t=n.loop.pts[Math.floor(n.loop.pts.length/2)];J(l("loopMoved",{band:l("b_"+me(t.y+n.loop.dy))})),c.done.add(3),X(),ne()}else n.held||(n.loop.muted=!n.loop.muted,J(n.loop.muted?l("loopQuiet"):l("loopAwake")),c.done.add(3),X(),ne());return}P&&!P.fromKey&&kt(performance.now())}Y.addEventListener("pointerup",Sn);Y.addEventListener("pointercancel",Sn);var Ve=!1;Y.addEventListener("focus",()=>{try{Pe=Y.matches(":focus-visible")}catch{Pe=!1}});Y.addEventListener("keydown",async e=>{let n=e.shiftKey?3:1,t=1/be,o=.04,r=e.key;if([" ","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(r)&&e.preventDefault(),Pe=!0,(r===" "||r==="Enter")&&!e.repeat){(!z||!te)&&await Ie(),r===" "&&(Ve=!0,G=-1),yt({...H},performance.now(),!0),r==="Enter"&&kt(performance.now());return}if(r.startsWith("Arrow")){if(G>=0&&c.loops[G]&&!Ve){let d=c.loops[G];r==="ArrowUp"&&(d.dy=Math.max(-1,(d.dy||0)-t*n)),r==="ArrowDown"&&(d.dy=Math.min(1,(d.dy||0)+t*n));let b=d.pts[Math.floor(d.pts.length/2)];J(l("loopMoved",{band:l("b_"+me(b.y+d.dy))})),c.done.add(3),X(),ne();return}let a={...H};if(r==="ArrowUp"&&(H.y=Math.max(.02,H.y-t*n)),r==="ArrowDown"&&(H.y=Math.min(.98,H.y+t*n)),r==="ArrowLeft"&&(H.x=Math.max(.02,H.x-o*n)),r==="ArrowRight"&&(H.x=Math.min(.98,H.x+o*n)),Ve&&P){let d=performance.now();P.pts.push({...H,t:d}),P.moved=!0,Ln({...H},d,Ze((H.x-a.x)*$,(H.y-a.y)*B),.75)}return}let s=r.toLowerCase();if(s==="l"&&c.loops.length){G=(G+1)%c.loops.length;let a=c.loops[G],d=a.pts[Math.floor(a.pts.length/2)];J(l("loopPicked",{i:G+1,n:c.loops.length,voice:l("v_"+a.voice),band:l("b_"+me(d.y+(a.dy||0)))}))}else if(s==="escape")G=-1;else if(s==="m"&&c.loops.length){let a=c.loops[G>=0?G:c.loops.length-1];a.muted=!a.muted,J(a.muted?l("loopQuiet"):l("loopAwake")),c.done.add(3),X(),ne()}else(r==="Delete"||r==="Backspace")&&c.loops.length&&(c.loops.splice(G>=0?G:c.loops.length-1,1),G=-1,J(l("loopGone")+" "+ye(c.loops,l)),X())});Y.addEventListener("keyup",e=>{e.key===" "&&(Ve=!1,kt(performance.now()))});var Lt=()=>Object.fromEntries(we.map(e=>[e,he("--v-"+e)])),Ce=Lt();matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{Ce=Lt()});Ge(()=>{Ce=Lt(),Mn()});function fn(e,n,t,o,r){f.beginPath(),o==="blip"?(f.moveTo(e,n-t),f.lineTo(e+t*.95,n+t*.7),f.lineTo(e-t*.95,n+t*.7),f.closePath()):o==="drum"?f.rect(e-t*.85,n-t*.85,t*1.7,t*1.7):o==="shaker"?(f.moveTo(e,n-t),f.lineTo(e+t,n),f.lineTo(e,n+t),f.lineTo(e-t,n),f.closePath()):f.arc(e,n,t,0,Math.PI*2),o==="bell"||!r?(f.lineWidth=2.5,f.stroke()):f.fill()}function nr(e){f.beginPath(),e.pts.forEach((n,t)=>{let o=n.x*$,r=(n.y+(e.dy||0))*B;t?f.lineTo(o,r):f.moveTo(o,r)})}function rr(e,n){if(!e.len||!e.pts.length)return null;let t=((n-e.start)%e.len+e.len)%e.len*1e3;if(n<e.start)return null;let o=e.pts[e.pts.length-1];if(t>o.t)return null;let r=1;for(;r<e.pts.length&&e.pts[r].t<t;)r++;let s=e.pts[r-1],a=e.pts[Math.min(r,e.pts.length-1)],d=a.t>s.t?(t-s.t)/(a.t-s.t):0;return{x:(s.x+(a.x-s.x)*d)*$,y:(s.y+(a.y-s.y)*d+(e.dy||0))*B}}function Tn(){requestAnimationFrame(Tn);let e=bt();f.clearRect(0,0,$,B);for(let t=1;t<be;t++){f.strokeStyle=t%5===0?he("--row-strong"):he("--row"),f.lineWidth=1;let o=Math.round(B-t/be*B)+.5;f.beginPath(),f.moveTo(0,o),f.lineTo($,o),f.stroke()}let n=z?z.currentTime:0;c.loops.forEach((t,o)=>{f.globalAlpha=t.muted?.3:1,f.strokeStyle=Ce[t.voice]||he("--es-fg-2"),f.lineWidth=o===G||j&&j.loop===t&&j.held?6:3.5,f.lineCap="round",f.lineJoin="round",t.muted&&f.setLineDash([6,8]),nr(t),f.stroke(),f.setLineDash([]);for(let r of t.events)f.fillStyle=f.strokeStyle=Ce[r.voice],fn(r.x*$,(r.y+(t.dy||0))*B,4.5,r.voice,!0);if(z&&te&&e!=="still"&&!t.muted){let r=rr(t,n);r&&(f.fillStyle=he("--es-fg"),f.beginPath(),f.arc(r.x,r.y,6,0,Math.PI*2),f.fill())}f.globalAlpha=1}),P&&P.pts.length>1&&(f.strokeStyle=he("--es-fg-2"),f.lineWidth=3.5,f.lineCap="round",f.beginPath(),P.pts.forEach((t,o)=>o?f.lineTo(t.x*$,t.y*B):f.moveTo(t.x*$,t.y*B)),f.stroke());for(let t=ae.length-1;t>=0;t--){let o=ae[t],r=n-o.at;if(r<0)continue;if(r>.6){ae.splice(t,1);continue}f.globalAlpha=1-r/.6,f.strokeStyle=f.fillStyle=Ce[o.voice];let s=e==="full"?8+r*60:10;fn(o.x*$,o.y*B,s,o.voice,!1),f.globalAlpha=1}Pe&&document.activeElement===Y&&(f.strokeStyle=he("--es-accent"),f.lineWidth=3,f.beginPath(),f.arc(H.x*$,H.y*B,14,0,Math.PI*2),f.stroke())}requestAnimationFrame(Tn);function pt(e,n,t){let o=e.map(([a,d],b)=>({x:a,y:d,t:b*t})),r=[],s=-1;return o.forEach((a,d)=>{if(d%2&&d!==o.length-1)return;let b=n(d,a),p=a.t/1e3;p-s<.12||(s=p,r.push({at:p,x:a.x,y:a.y,voice:b,vel:.7}))}),{pts:o,events:r}}function ht(){let e=[];for(let r=0;r<=12;r++)e.push([.12+r*.03,.42-Math.sin(r/12*Math.PI)*.26]);let n=[];for(let r=0;r<=12;r++)n.push([.45+r*.035,.62-r%4*.04]);let t=[];for(let r=0;r<=8;r++)t.push([.78+r%2*.03,.82+r%3*.01]);let o=[{...pt(e,()=>"bell",120),beats:4,voice:"bell"},{...pt(n,()=>"pluck",100),beats:2,voice:"pluck"},{...pt(t,r=>r===0?"drum":"shaker",55),beats:1,voice:"shaker"}];for(let r of o){let s={id:++mn,dy:0,muted:!1,...r};z&&(s.len=s.beats*ue(de),s.start=je(z.currentTime+.05,de,Ue),s.until=0),c.loops.push(s)}for(;c.loops.length>8;)c.loops.shift();O("invite").hidden=!0,X(),J(l("played")+" "+ye(c.loops,l))}var Ee=null;async function zn(){let e=c.loops.filter(u=>!u.muted);if(!e.length){J(l("s5Empty"));return}let n=ue(de),t=Math.max(...e.map(u=>u.beats))*n,o=Math.min(24,Math.max(8,t*2))+1.5,r=44100,s=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!s)return;c.step!==4&&K(4,!1);let a=O("keepBtn");a.disabled=!0,a.textContent=l("keeping");let d=new s(2,Math.ceil(o*r),r),b=xn(d);for(let u of e){let L={...u,start:.05,len:u.beats*n};for(let D of et(L,0,o-1.5))Qe(d,b,D.event.voice,D.time,vn(D.event,u),D.event.vel,(D.event.x-.5)*1.2)}let p=await d.startRendering(),y=Ct(p.getChannelData(0),p.getChannelData(1),r);Ee&&URL.revokeObjectURL(Ee);let m=new Blob([y],{type:"audio/wav"});Ee=URL.createObjectURL(m);let i=`first-sounds-${new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")}.wav`,k=O("kept");if(!k){a.disabled=!1;return}k.hidden=!1,k.innerHTML="";let S=Q(l("kept",{secs:Math.round(o)})),M=document.createElement("audio");M.src=Ee;let v=document.createElement("div"),C=dt(v,{directions:["forward"],clock:null,state:Ke(!1),label:l("listenBack"),words:{play:l("listenBack"),pause:l("pause"),ready:l("listenBack"),playing:l("listening"),paused:l("listenBack")},onToggle:async()=>{if(!M.paused){M.pause();return}te&&await xt(),M.play().catch(()=>{})}});for(let[u,L]of[["play",!0],["pause",!1],["ended",!1]])M.addEventListener(u,()=>C.update({state:Ke(L)}));let I=document.createElement("div");I.className="es-row";let x=document.createElement("a");x.className="es-btn",x.href=Ee,x.download=i,x.textContent=l("save"),I.append(x);let h=new File([m],i,{type:"audio/wav"});if(navigator.canShare&&navigator.canShare({files:[h]})){let u=document.createElement("button");u.className="es-btn",u.type="button",u.textContent=l("share"),u.addEventListener("click",()=>navigator.share({files:[h],title:l("title")}).catch(()=>{})),I.append(u)}k.append(S,v,M,I),a.disabled=!1,a.textContent=l("keep"),c.done.add(4),X(),St(),J(l("kept",{secs:Math.round(o)}))}var Ae=["s1","s2","s3","s4","s5","s6"];function gt(e){e===0&&c.taps>=1&&!c.done.has(0)&&(c.done.add(0),X(),c.step===0?ne():St()),e===1&&!c.done.has(1)&&(c.done.add(1),X(),ne())}function K(e,n=!0){if(c.step=Math.max(0,Math.min(Ae.length-1,e)),X(),ne(),c.step===5){O("doors").focus(),O("doors").scrollIntoView({behavior:bt()==="full"?"smooth":"auto"});return}n&&O("coachTitle").focus()}function St(){let e=O("steps");e.innerHTML="",Ae.forEach((n,t)=>{let o=document.createElement("li"),r=document.createElement("button");r.type="button",r.className="es-btn es-small",r.textContent=String(t+1),r.setAttribute("aria-label",`${l("stepOf",{n:t+1,total:Ae.length})}: ${l(n+"Title")}${c.done.has(t)?`, ${l("stepDone")}`:""}`),t===c.step&&r.setAttribute("aria-current","step"),c.done.has(t)&&r.classList.add("done"),r.addEventListener("click",()=>K(t)),o.append(r),e.append(o)}),O("stepOf").textContent=l("stepOf",{n:c.step+1,total:Ae.length})}function V(e,n,t,o){let r=document.createElement("button");return r.type="button",r.className="es-btn"+(n?" es-primary":""),r.textContent=e,o&&(r.id=o),r.addEventListener("click",t),r}function Q(e,n){let t=document.createElement("p");return t.textContent=e,n&&(t.className=n),t}function ne(){St();let e=Ae[c.step],n=O("coachBody"),t=O("coachRow");O("coachTitle").textContent=l(e+"Title"),n.innerHTML="",t.innerHTML="";let o=c.done.has(c.step);if(e==="s1")n.append(Q(l(o?"s1After":"s1Text")),Q(l("s1Keys"),"es-note")),t.append(V(l("next"),o,()=>K(1)),V(l("playForMe"),!1,async()=>{(!z||!te)&&await Ie(),ht(),c.done.add(0),K(1,!1)}));else if(e==="s2")n.append(Q(l(o?"s2After":"s2Text")),Q(l("s2Keys"),"es-note")),t.append(V(l("back"),!1,()=>K(0)),V(l("next"),o,()=>K(2))),c.loops.length||t.append(V(l("playForMe"),!1,async()=>{(!z||!te)&&await Ie(),ht()}));else if(e==="s3"){n.append(Q(l("s3Text")));let r=document.createElement("ul");r.className="found";for(let s of we){let a=document.createElement("li"),d=c.found.has(s);a.className="es-well"+(d?" yes":""),a.innerHTML=`<span class="shape" style="color:var(--v-${s})" aria-hidden="true">${d?mt[s]:"\xB7"}</span><span>${l("d_"+zt[s])}</span><b>${d?l("v_"+s):"?"}</b>`,r.append(a)}n.append(r,Q(c.found.size>=5?l("s3All"):l("s3Found",{n:c.found.size}))),c.found.size>=3&&c.done.add(2),t.append(V(l("back"),!1,()=>K(1)),V(l("next"),c.found.size>=3,()=>K(3)))}else if(e==="s4")n.append(Q(l("s4Text")),Q(l("s4Keys"),"es-note")),t.append(V(l("back"),!1,()=>K(2)),V(l("next"),o,()=>K(4))),c.loops.length&&t.append(V(l("clear"),!1,()=>{c.loops.length=0,G=-1,X(),J(l("cleared")),ne()}));else if(e==="s5"){n.append(Q(c.loops.length?l("s5Text"):l("s5Empty")));let r=document.createElement("div");r.id="kept",r.className="kept",r.hidden=!0,n.append(r,Q(l("s5Everywhere"),"es-note")),t.append(V(l("keep"),!0,zn,"keepBtn"),V(l("back"),!1,()=>K(3)),V(l("next"),o,()=>K(5)))}else n.append(Q(l("s6Text"))),t.append(V(l("back"),!1,()=>K(4)),V(l("startAgain"),!1,()=>{c.loops.length=0,c.found.clear(),c.done.clear(),c.taps=0,K(0),J(l("cleared"))}))}var or=[{id:"twirl",name:"doorTwirl",text:"doorTwirlText",href:"../twirl/",icon:"twirl"},{id:"proggenie",name:"doorProgGenie",text:"doorProgGenieText",href:"../proggenie/",icon:"proggenie"},{id:"serpe",name:"doorSerpe",text:"doorSerpeText",href:"../serpe/",icon:"mtilt"}];function Mn(){let e=O("cards");e.innerHTML="";let n=bt()!=="full";O("motionNote").hidden=!n;for(let t of or){let o=document.createElement("article");o.className="card es-card";let r=document.createElement("video");r.muted=!0,r.loop=!0,r.playsInline=!0,r.controls=!0,r.preload="none",r.poster=`media/${t.id}.jpg`,r.setAttribute("aria-label",l("watch",{name:l(t.name)})+". "+l("videoCaption"));let s=document.createElement("source");s.src=`media/${t.id}.mp4`,s.type="video/mp4",r.append(s);for(let b of["en","fr"]){let p=document.createElement("track");p.kind="captions",p.srclang=b,p.label=b==="fr"?"Fran\xE7ais":"English",p.src=`media/${t.id}.${b}.vtt`,b===le&&(p.default=!0),r.append(p)}n||(r.autoplay=!0,r.preload="metadata");let a=document.createElement("div");a.className="body",a.innerHTML=`<h3><span class="icon" aria-hidden="true">${Be[t.icon]??""}</span>${l(t.name)}</h3>`,a.append(Q(l(t.text)));let d=document.createElement("a");d.className="es-btn es-primary",d.href=t.href,d.textContent=l("open",{name:l(t.name)}),a.append(d),o.append(r,a),e.append(o)}if(!n&&"IntersectionObserver"in window){let t=new IntersectionObserver(o=>o.forEach(r=>{let s=r.target;r.isIntersecting?s.play().catch(()=>{}):s.pause()}),{threshold:.4});e.querySelectorAll("video").forEach(o=>{o.autoplay=!1,t.observe(o)})}}function En(){document.documentElement.lang=le,document.title=`${l("title")} \xB7 MTILT`,document.querySelectorAll("[data-w]").forEach(n=>{n.textContent=l(n.dataset.w)}),ve.head.querySelector(".nm").textContent=l("title"),ve.head.querySelector(".k").textContent=l("kind"),ve.head.querySelector(".mtf-cluster").lang="en",bn.update({words:gn(),label:l("sound")}),Y.setAttribute("aria-label",l("stageLabel"));let e=le==="en"?"fr":"en";O("langBtn").textContent=l("other"),O("langBtn").lang=e,ne(),Mn(),ve.foot.querySelector(".mtf-msg").dataset.idle=ye(c.loops,l),wt("")}O("langBtn").addEventListener("click",()=>{le=le==="en"?"fr":"en",l=tt(le),Oe.set("mtilt:first-sounds:lang",le),En()});En();O("invite").hidden=c.loops.length>0;location.hash==="#doors"&&O("doors").scrollIntoView();window.firstSounds={sheet:c,get ctx(){return z},playForMe:ht,keep:zn,go:K};
