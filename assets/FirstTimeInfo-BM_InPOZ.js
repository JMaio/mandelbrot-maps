import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{a as l,n as u,o as d,r as i}from"./DialogComponents-C44u0mSJ.js";import{a}from"./Modal-CEfVnG4s.js";import{T,a as C,o}from"./index-BL3U288F.js";import{i as t,r as n}from"./react-B17gnrd_.js";import{C as r,H,M,S,T as h,U,W,b,g,n as v,nt as c,p,s,tt as w,x}from"./CircularProgress-COMdknwc.js";import{r as E}from"./useControlled-C5cbd9PN.js";import{r as D}from"./contains-_DDyrMzZ.js";import{o as O}from"./SettingsMenu-CrSf9QcE.js";import{t as k}from"./MarkdownOverrides-Dd0TR2px.js";function A(e){return U(`MuiLinearProgress`,e)}H(`MuiLinearProgress`,[`root`,`colorPrimary`,`colorSecondary`,`determinate`,`indeterminate`,`buffer`,`query`,`dashed`,`bar`,`bar1`,`bar2`]);var j=e(t(),1),m=e(t()),N=n(),P=4,F={},I=c`
  0% {
    left: -35%;
    right: 100%;
  }

  60% {
    left: 100%;
    right: -90%;
  }

  100% {
    left: 100%;
    right: -90%;
  }
`,ee=typeof I==`string`?null:w`
        animation: ${I} 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
      `,L=c`
  0% {
    left: -200%;
    right: 100%;
  }

  60% {
    left: 107%;
    right: -8%;
  }

  100% {
    left: 107%;
    right: -8%;
  }
`,R=typeof L==`string`?null:w`
        animation: ${L} 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite;
      `,z=c`
  0% {
    opacity: 1;
    background-position: 0 -23px;
  }

  60% {
    opacity: 0;
    background-position: 0 -23px;
  }

  100% {
    opacity: 1;
    background-position: -200px -23px;
  }
`,B=typeof z==`string`?null:w`
        animation: ${z} 3s infinite linear;
      `,V=e=>{let{classes:t,variant:n,color:r}=e,i={root:[`root`,`color${b(r)}`,n],dashed:[`dashed`],bar1:[`bar`,`bar1`],bar2:[`bar`,`bar2`,n===`buffer`&&`color${b(r)}`]};return M(i,A,t)},f=(e,t)=>e.vars?e.vars.palette.LinearProgress[`${t}Bg`]:e.palette.mode===`light`?e.lighten(e.palette[t].main,.62):e.darken(e.palette[t].main,.5),y=r(`span`,{name:`MuiLinearProgress`,slot:`Root`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.root,t[`color${b(n.color)}`],t[n.variant]]}})(S(({theme:e})=>({position:`relative`,overflow:`hidden`,display:`block`,height:4,zIndex:0,"@media print":{colorAdjust:`exact`},variants:[...Object.entries(e.palette).filter(v()).map(([t])=>({props:{color:t},style:{backgroundColor:f(e,t)}})),{props:({ownerState:e})=>e.color===`inherit`&&e.variant!==`buffer`,style:{"&::before":{content:`""`,position:`absolute`,left:0,top:0,right:0,bottom:0,backgroundColor:`currentColor`,opacity:.3}}},{props:{variant:`buffer`},style:{backgroundColor:`transparent`}},{props:{variant:`query`},style:{transform:`rotate(180deg)`}}]}))),_=r(`span`,{name:`MuiLinearProgress`,slot:`Dashed`})(S(({theme:e})=>({position:`absolute`,marginTop:0,height:`100%`,width:`100%`,backgroundSize:`10px 10px`,backgroundPosition:`0 -23px`,variants:[{props:{color:`inherit`},style:{opacity:.3,backgroundImage:`radial-gradient(currentColor 0%, currentColor 16%, transparent 42%)`}},...Object.entries(e.palette).filter(v()).map(([t])=>{let n=f(e,t);return{props:{color:t},style:{backgroundImage:`radial-gradient(${n} 0%, ${n} 16%, transparent 42%)`}}})]})),B||{animation:`${z} 3s infinite linear`},S(({theme:e})=>p(e,{animation:`none`})||F)),G=r(`span`,{name:`MuiLinearProgress`,slot:`Bar1`,overridesResolver:(e,t)=>[t.bar,t.bar1]})(S(({theme:e})=>{let t=p(e,{animation:`none`,left:`30%`,right:`auto`,width:`40%`});return{width:`100%`,position:`absolute`,left:0,bottom:0,top:0,...g(e,`transform`,{duration:`0.2s`,easing:`linear`}),transformOrigin:`left`,variants:[{props:{color:`inherit`},style:{backgroundColor:`currentColor`}},...Object.entries(e.palette).filter(v()).map(([t])=>({props:{color:t},style:{backgroundColor:(e.vars||e).palette[t].main}})),{props:{variant:`determinate`},style:{...g(e,`transform`,{duration:`.${P}s`,easing:`linear`})}},{props:{variant:`buffer`},style:{zIndex:1,...g(e,`transform`,{duration:`.${P}s`,easing:`linear`})}},{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:{width:`auto`}},{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:ee||{animation:`${I} 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite`}},...t?[{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:t}]:[]]}})),K=r(`span`,{name:`MuiLinearProgress`,slot:`Bar2`,overridesResolver:(e,t)=>[t.bar,t.bar2]})(S(({theme:e})=>{let t=p(e,{animation:`none`,display:`none`});return{width:`100%`,position:`absolute`,left:0,bottom:0,top:0,...g(e,`transform`,{duration:`0.2s`,easing:`linear`}),transformOrigin:`left`,variants:[...Object.entries(e.palette).filter(v()).map(([t])=>({props:{color:t},style:{"--LinearProgressBar2-barColor":(e.vars||e).palette[t].main}})),{props:({ownerState:e})=>e.variant!==`buffer`&&e.color!==`inherit`,style:{backgroundColor:`var(--LinearProgressBar2-barColor, currentColor)`}},{props:({ownerState:e})=>e.variant!==`buffer`&&e.color===`inherit`,style:{backgroundColor:`currentColor`}},{props:{color:`inherit`},style:{opacity:.3}},...Object.entries(e.palette).filter(v()).map(([t])=>({props:{color:t,variant:`buffer`},style:{backgroundColor:f(e,t),...g(e,`transform`,{duration:`.${P}s`,easing:`linear`})}})),{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:{width:`auto`}},{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:R||{animation:`${L} 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite`}},...t?[{props:({ownerState:e})=>e.variant===`indeterminate`||e.variant===`query`,style:t}]:[]]}})),q=j.forwardRef(function(e,t){let n=x({props:e,name:`MuiLinearProgress`}),{className:r,color:i=`primary`,max:a,min:T,value:C,valueBuffer:o,variant:l=`indeterminate`,...u}=n,d={...n,color:i,variant:l},H=T??0,M=a??100,S=V(d),h=E(),U={},b={bar1:{},bar2:{}};if((l===`determinate`||l===`buffer`)&&C!==void 0){let e=M-H,t=(C-H)/e*100-100;h&&(t=-t),b.bar1.transform=e>0?`translateX(${t}%)`:`translateX(-100%)`,U[`aria-valuenow`]=C,U[`aria-valuemin`]=H,U[`aria-valuemax`]=M}if(l===`buffer`&&o!==void 0){let e=M-H,t=(o-H)/e*100-100;h&&(t=-t),b.bar2.transform=e>0?`translateX(${t}%)`:`translateX(-100%)`}return N.jsxs(y,{className:W(S.root,r),ownerState:d,role:`progressbar`,...U,ref:t,...u,children:[l===`buffer`?N.jsx(_,{className:S.dashed,ownerState:d}):null,N.jsx(G,{className:S.bar1,ownerState:d,style:b.bar1}),l===`determinate`?null:N.jsx(K,{className:S.bar2,ownerState:d,style:b.bar2})]})});function J(e){return U(`MuiMobileStepper`,e)}H(`MuiMobileStepper`,[`root`,`positionBottom`,`positionTop`,`positionStatic`,`dots`,`dot`,`dotActive`,`progress`]);var Y=e=>{let{classes:t,position:n}=e,r={root:[`root`,`position${b(n)}`],dots:[`dots`],dot:[`dot`],dotActive:[`dotActive`],progress:[`progress`]};return M(r,J,t)},X=r(s,{name:`MuiMobileStepper`,slot:`Root`,overridesResolver:(e,t)=>{let{ownerState:n}=e;return[t.root,t[`position${b(n.position)}`]]}})(S(({theme:e})=>({display:`flex`,flexDirection:`row`,justifyContent:`space-between`,alignItems:`center`,background:(e.vars||e).palette.background.default,padding:8,variants:[{props:({position:e})=>e===`top`||e===`bottom`,style:{position:`fixed`,left:0,right:0,zIndex:(e.vars||e).zIndex.mobileStepper}},{props:{position:`top`},style:{top:0}},{props:{position:`bottom`},style:{bottom:0}}]}))),Z=r(`div`,{name:`MuiMobileStepper`,slot:`Dots`})({variants:[{props:{variant:`dots`},style:{display:`flex`,flexDirection:`row`}}]}),Q=r(`div`,{name:`MuiMobileStepper`,slot:`Dot`,shouldForwardProp:e=>h(e)&&e!==`dotActive`,overridesResolver:(e,t)=>{let{dotActive:n}=e;return[t.dot,n&&t.dotActive]}})(S(({theme:e})=>({variants:[{props:{variant:`dots`},style:{...g(e,`background-color`,{duration:e.transitions.duration.shortest}),backgroundColor:(e.vars||e).palette.action.disabled,borderRadius:`50%`,width:8,height:8,margin:`0 2px`}},{props:{variant:`dots`,dotActive:!0},style:{backgroundColor:(e.vars||e).palette.primary.main}}]}))),te=r(q,{name:`MuiMobileStepper`,slot:`Progress`})({variants:[{props:{variant:`progress`},style:{width:`50%`}}]}),ne=j.forwardRef(function(e,t){let n=x({props:e,name:`MuiMobileStepper`}),{activeStep:r=0,backButton:i,className:a,nextButton:T,position:C=`bottom`,steps:o,variant:l=`dots`,slots:u={},slotProps:d={},...H}=n,M={...n,activeStep:r,position:C,variant:l},S;l===`progress`&&(S=o===1?100:Math.ceil(r/(o-1)*100));let h=Y(M),U={slots:u,slotProps:d},[b,g]=D(`root`,{ref:t,elementType:X,shouldForwardComponentProp:!0,className:W(h.root,a),externalForwardedProps:{...U,...H},ownerState:M,additionalProps:{square:!0,elevation:0}}),[v,c]=D(`dots`,{className:h.dots,elementType:Z,externalForwardedProps:U,ownerState:M}),[p,s]=D(`dot`,{elementType:Q,externalForwardedProps:U,ownerState:M}),[w,E]=D(`progress`,{className:h.progress,elementType:te,shouldForwardComponentProp:!0,externalForwardedProps:U,ownerState:M,additionalProps:{value:S,variant:`determinate`}});return N.jsxs(b,{...g,children:[i,l===`text`&&N.jsxs(j.Fragment,{children:[r+1,` / `,o]}),l===`dots`&&N.jsx(v,{...c,children:[...Array(o)].map((e,t)=>N.jsx(p,{...s,className:W(h.dot,s.className,t===r&&h.dotActive),dotActive:t===r},t))}),l===`progress`&&N.jsx(w,{...E}),T]})}),re=[`# What the Fractal?

<Alert severity="info">
This help menu can be accessed at any time by clicking the Settings button at the bottom-right of the screen, then clicking:

<HelpBreadcrumbs />
</Alert>

This application showcases two fractals: the **_Mandelbrot set_**, and the **_Julia set_**.
Fractals are structures which exhibit some kind of self-similarity at different scales.

Each half of the screen contains a "**_viewer_**" for one of the fractals.

<Alert severity="info">
To maximize either viewer, use the arrow buttons in the middle of the viewers:

<ViewChangerDisplay />
</Alert>

There are two possible layouts depending on the orientation of your screen:

- _Portrait_ is most common on mobile phones

- _Landscape_ is most common on computers

<ViewerLayoutDiagram />
`,`# Controls

You can pan, zoom, and rotate each viewer independently.
If you have used Google Maps or another maps application, the controls are almost the same, but will depend on the kind of device you are using, and how you interact with it, be it a mouse, touchpad, or touchscreen.

## Mouse

- to pan, **click and drag** on a viewer
- to zoom, **scroll** while hovering over a viewer
- to rotate, **hold the <kbd>Shift</kbd> key and scroll** while hovering over a viewer

## Touchpad

- to pan, **click and drag** on a viewer
- to zoom:
  - **scroll** while hovering over a viewer, or
  - **pinch** while hovering over a viewer (_this method may be slow_)
- to rotate, **hold the <kbd>Shift</kbd> key and scroll** while hovering over a viewer

## Touchscreen

- to pan, **drag** on a viewer
- to zoom, **pinch in** or **pinch out** on a viewer
- to rotate, **pinch** on a viewer and rotate clockwise or anti-clockwise
`,`# Settings

<!-- <Alert severity="info">
The settings menu is accesible via the button on the bottom-right of the screen:

<SettingsMenuButton />
</Alert> -->

The available settings are explained and can be changed below:

<SettingsInstructions />
`],$=(e,t)=>(e%t+t)%t;function ie({ctrl:[e,t]}){m.useEffect(()=>{let e=localStorage.getItem(`returningUser`);console.info(`Returning user? => ${e}`)},[t]);let n=()=>t(!1),r=Object.entries(re),H=r.length,[M,S]=m.useState(0),h=()=>{S(e=>$(e+1,H))},U=()=>{S(e=>$(e-1,H))},W=m.useRef(null);return m.useEffect(()=>{W.current?.scrollTo({top:0})},[M]),N.jsxs(d,{onClose:n,open:e,children:[N.jsxs(l,{onClose:n,children:[N.jsx(O,{style:{marginRight:8}}),`Help`]}),N.jsx(i,{dividers:!0,ref:W,children:r.map(([e,t],n)=>N.jsx(a,{in:n===M,style:n===M?{}:{display:`none`},children:N.jsx(`div`,{children:N.jsx(k,{f:t})})},e))}),N.jsx(u,{style:{padding:2},children:N.jsx(ne,{variant:`dots`,steps:H,position:`static`,activeStep:M,style:{backgroundColor:`inherit`,flexGrow:1,maxWidth:240,margin:`auto`,padding:0},nextButton:N.jsx(T,{color:`primary`,onClick:h,size:`large`,children:N.jsx(C,{})}),backButton:N.jsx(T,{color:`primary`,onClick:U,size:`large`,children:N.jsx(o,{})})})})]})}export{ie as default};