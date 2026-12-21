'use strict';
/* VISTA — shared UI: icons, logos, charts, modal, small controls */
const ICONS={
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  pie:'<path d="M21 13A9 9 0 1 1 11 3"/><path d="M21 11A8 8 0 0 0 13 3v8z"/>',
  repeat:'<path d="m17 2 3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="m7 22-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  brief:'<path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
  settings:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',plus:'<path d="M12 5v14M5 12h14"/>',
  chevR:'<path d="m9 18 6-6-6-6"/>',chevL:'<path d="m15 18-6-6 6-6"/>',chevD:'<path d="m6 9 6 6 6-6"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m7 4 13 8-13 8z"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  bar:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  send:'<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',check:'<path d="M20 6 9 17l-5-5"/>',
  refresh:'<path d="M21 4v6h-6"/><path d="M3 20v-6h6"/><path d="M5.5 9a8 8 0 0 1 13.2-3L21 10M3 14l2.3 4a8 8 0 0 0 13.2-3"/>',
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  cal:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  arrowR:'<path d="M5 12h14M13 6l6 6-6 6"/>',arrowL:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  car:'<path d="M5 17H3v-5l2-5h14l2 5v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5M3 12h18"/>',
  history:'<path d="M3 3v6h6"/><path d="M3.5 13a9 9 0 1 0 2.1-7.4L3 9"/><path d="M12 7v5l3 2"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  wallet:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
  eye:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
};
function Icon({n,s=18,c}){return html`<svg className=${'ic'+(c?' '+c:'')} width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{__html:ICONS[n]||''}}></svg>`}

/* ---------- logos ---------- */
function VistaMark({s=28}){return html`<svg width=${s} height=${s} viewBox="0 0 32 32" aria-label="VISTA" role="img">
  <rect width="32" height="32" rx="8" fill="#13302A"/>
  <path d="M5 21.5a11 11 0 0 1 22 0" fill="none" stroke="#2DC5B0" strokeWidth="2" strokeLinecap="round"/>
  <path d="M4 21.5h24" stroke="#2DC5B0" strokeWidth="2" strokeLinecap="round" opacity=".55"/>
  <path d="M9 25.5h14" stroke="#2DC5B0" strokeWidth="1.6" strokeLinecap="round" opacity=".3"/>
  <path d="M8.5 18.5l4.5-4.2 3.6 2.6L24 8.5" fill="none" stroke="#20B486" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="24.3" cy="8.2" r="2.3" fill="#20B486"/></svg>`}
function CueMark({s=28}){return html`<svg width=${s} height=${s} viewBox="0 0 32 32" aria-label="CUE" role="img">
  <rect width="32" height="32" rx="8" fill="#132A3A"/>
  <path d="M6.5 9.5 11.5 16 6.5 22.5" fill="none" stroke="#2DC5B0" strokeWidth="1.4" strokeLinecap="round" opacity=".7"/>
  <circle cx="6.5" cy="9.5" r="1.7" fill="#2DC5B0"/><circle cx="6.5" cy="22.5" r="1.7" fill="#2DC5B0"/>
  <path d="M17 10.5a7.6 7.6 0 0 1 0 11" fill="none" stroke="#6CC4F0" strokeWidth="2.2" strokeLinecap="round"/>
  <path d="M21 7a12.5 12.5 0 0 1 0 18" fill="none" stroke="#6CC4F0" strokeWidth="2.2" strokeLinecap="round" opacity=".55"/>
  <circle cx="12" cy="16" r="3.2" fill="#6CC4F0"/><circle cx="12" cy="16" r="1.2" fill="#132A3A"/></svg>`}
function Brand({s=28,sub}){return html`<div className="brand"><${VistaMark} s=${s}/><div><div className="wm">VISTA</div>${sub&&html`<div className="wm-sub">${sub}</div>`}</div></div>`}
function CueBrand({s=26,sub}){return html`<div className="brand"><${CueMark} s=${s}/><div><div className="wm cue">CUE</div>${sub&&html`<div className="wm-sub">${sub}</div>`}</div></div>`}

/* ---------- small pieces ---------- */
function Chg({v,p,d=2,big,dv}){const t=tone(v!=null?v:p);return html`<span className=${'chg '+t+(big?' big':'')}>${t==='pos'?'\u25b2':t==='neg'?'\u25bc':''} ${v!=null?sinr(v,dv):''}${v!=null&&p!=null?' ':''}${p!=null?(v!=null?'('+spct(p,d)+')':spct(p,d)):''}</span>`}
function SimTag({t='Simulated data'}){return html`<span className="simtag">${t}</span>`}
function Pill({t,tone:tn}){return html`<span className=${'pill '+(tn||'')}>${t}</span>`}
function statusTone(st){return st==='On track'||st==='Active'?'pos':st==='Slightly behind'||st==='Paused'?'warn':st==='Needs attention'?'neg':''}
function Progress({v,tn,h}){return html`<div className=${'prog '+(tn||'')} style=${h?{height:h}:null}><i style=${{width:clamp(v*100,0,100)+'%'}}></i></div>`}
function Seg({opts,val,on,small,label}){return html`<div className=${'seg'+(small?' sm':'')} role="tablist" aria-label=${label||'Options'}>${opts.map(o=>{const k=o.k||o,l=o.l||o;return html`<button key=${k} role="tab" aria-selected=${val===k} className=${val===k?'on':''} onClick=${()=>on(k)}>${l}</button>`})}</div>`}
function Toggle({on,set,label,id}){return html`<button id=${id} role="switch" aria-checked=${!!on} aria-label=${label} className=${'tgl'+(on?' on':'')} onClick=${()=>set(!on)}><i></i></button>`}
function Card({title,act,children,cls,sub,id}){return html`<section className=${'card '+(cls||'')} id=${id}>${(title||act)&&html`<div className="card-h"><div><h3>${title}</h3>${sub&&html`<div className="sub">${sub}</div>`}</div>${act&&html`<div className="card-act">${act}</div>`}</div>`}${children}</section>`}
function Stat({label,value,sub,tn,big}){return html`<div className=${'stat'+(big?' big':'')}><div className="lab">${label}</div><div className=${'val '+(tn||'')}>${value}</div>${sub&&html`<div className="ssub">${sub}</div>`}</div>`}
function Empty({icon,title,body,act}){return html`<div className="empty"><${Icon} n=${icon||'info'} s=${22}/><div className="et">${title}</div>${body&&html`<div className="muted">${body}</div>`}${act}</div>`}
function InstAvatar({inst,s=34}){const col=inst.type==='stock'?(SECTOR_COL[inst.sector]||'#75A9C8'):inst.type==='mf'?'#75A9C8':'#2DC5B0';
  const txt=inst.type==='stock'?inst.sym.slice(0,2):inst.short.split(' ').filter(w=>/^[A-Z]/.test(w)).slice(0,2).map(w=>w[0]).join('');
  return html`<span className="iav" style=${{width:s,height:s,color:col,background:col+'1F',borderColor:col+'33'}}>${txt}</span>`}
function bold(t){const parts=String(t).split(/\*\*/);return parts.map((p,i)=>i%2?html`<b key=${i}>${p}</b>`:p)}

/* ---------- charts ---------- */
let _cid=0;
function useWidth(ref,def){const [w,setW]=useState(def||600);useEffect(()=>{const el=ref.current;if(!el)return;const upd=()=>setW(el.clientWidth||def||600);upd();const ro=new ResizeObserver(upd);ro.observe(el);return()=>ro.disconnect()},[]);return w}
function compactNum(v){const a=Math.abs(v);if(a>=1e7)return(v/1e7).toFixed(2)+'Cr';if(a>=1e5)return(v/1e5).toFixed(a>=1e6?1:2)+'L';if(a>=1e3)return(v/1e3).toFixed(1)+'k';return v.toFixed(a<10?2:0)}
function LineChart({series,ax,h=240,fmt,yfmt,compact}){
  const ref=useRef(null),w=useWidth(ref);const [hov,setHov]=useState(null);const gid=useMemo(()=>'g'+(++_cid),[]);
  fmt=fmt||(v=>inr(v));yfmt=yfmt||compactNum;
  const all=series.flatMap(s=>s.v);let mn=Math.min(...all),mx=Math.max(...all);const pad=(mx-mn)*.1||mx*.01;mn-=pad;mx+=pad;
  const L=4,R=compact?4:56,T=8,B=compact?6:26,n=series[0].v.length;
  const X=i=>L+(w-L-R)*i/(n-1),Y=v=>T+(h-T-B)*(1-(v-mn)/(mx-mn));
  const path=v=>v.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p).toFixed(1)).join('');
  const yt=[0,1,2,3].map(k=>mn+(mx-mn)*(k+.5)/4);
  const nx=w<480?3:5;const xt=[];for(let k=0;k<nx;k++){const i=Math.round((n-1)*(k+.5)/nx);if(!xt.length||ax[i].s!==ax[xt[xt.length-1]].s)xt.push(i)}
  const move=e=>{const r=ref.current.getBoundingClientRect();const i=Math.round((e.clientX-r.left-L)/(w-L-R)*(n-1));setHov(clamp(i,0,n-1))};
  const main=series[0];
  return html`<div className="lchart" ref=${ref} style=${{height:h}} onPointerMove=${move} onPointerLeave=${()=>setHov(null)}>
    <svg width=${w} height=${h}>
      <defs><linearGradient id=${gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor=${main.c} stopOpacity=".22"/><stop offset="1" stopColor=${main.c} stopOpacity="0"/></linearGradient></defs>
      ${!compact&&yt.map((v,k)=>html`<g key=${'y'+k}><line x1=${L} x2=${w-R} y1=${Y(v)} y2=${Y(v)} className="grid"/><text x=${w-R+8} y=${Y(v)+4} className="axl">${yfmt(v)}</text></g>`)}
      ${!compact&&xt.map(i=>html`<text key=${'x'+i} x=${X(i)} y=${h-6} className="axl" textAnchor="middle">${ax[i].s}</text>`)}
      <path d=${path(main.v)+'L'+X(n-1)+' '+(h-B)+'L'+X(0)+' '+(h-B)+'Z'} fill=${'url(#'+gid+')'}/>
      ${series.slice().reverse().map((s,k)=>html`<path key=${'s'+k} d=${path(s.v)} fill="none" stroke=${s.c} strokeWidth=${s.dash?1.4:2} strokeDasharray=${s.dash?'4 4':null} strokeLinejoin="round"/>`)}
      ${hov!=null&&html`<g><line x1=${X(hov)} x2=${X(hov)} y1=${T} y2=${h-B} className="cross"/>${series.map((s,k)=>html`<circle key=${'c'+k} cx=${X(hov)} cy=${Y(s.v[hov])} r="4" fill=${s.c} stroke="#101722" strokeWidth="2"/>`)}</g>`}
    </svg>
    ${hov!=null&&!compact&&html`<div className="tip" style=${{left:clamp(X(hov),70,w-130)}}><div className="tl">${ax[hov].l}</div>${series.map((s,k)=>html`<div key=${k} className="tr"><i style=${{background:s.c}}></i>${s.name?s.name+': ':''}<b>${fmt(s.v[hov])}</b></div>`)}</div>`}
  </div>`;
}
function Sparkline({v,w=96,h=30,c}){const mn=Math.min(...v),mx=Math.max(...v),n=v.length;c=c||(v[n-1]>=v[0]?'var(--pos)':'var(--neg)');
  const d=v.map((p,i)=>(i?'L':'M')+(i*(w-2)/(n-1)+1).toFixed(1)+' '+(h-2-(h-4)*(p-mn)/((mx-mn)||1)).toFixed(1)).join('');
  return html`<svg width=${w} height=${h} className="spark" aria-hidden="true"><path d=${d} fill="none" stroke=${c} strokeWidth="1.6" strokeLinejoin="round"/></svg>`}
function Donut({items,size=184,center}){
  const [hov,setHov]=useState(null);const tot=items.reduce((a,x)=>a+x.value,0);const r=size/2-14,C=2*Math.PI*r;let off=0;
  const cur=hov!=null?items[hov]:null;
  return html`<div className="donut" style=${{width:size,height:size}}>
    <svg width=${size} height=${size} viewBox=${'0 0 '+size+' '+size}>
      <circle cx=${size/2} cy=${size/2} r=${r} fill="none" stroke="var(--elev)" strokeWidth="20"/>
      ${items.map((x,i)=>{const len=C*x.value/tot;const el=html`<circle key=${i} cx=${size/2} cy=${size/2} r=${r} fill="none" stroke=${x.c} strokeWidth=${hov===i?24:20} strokeDasharray=${Math.max(0,len-2)+' '+(C-len+2)} strokeDashoffset=${-off} transform=${'rotate(-90 '+size/2+' '+size/2+')'} onPointerEnter=${()=>setHov(i)} onPointerLeave=${()=>setHov(null)} style=${{transition:'stroke-width .15s'}}/>`;off+=len;return el})}
    </svg>
    <div className="dc">${cur?html`<div className="dl">${cur.label}</div><div className="dv">${pct(cur.value/tot,1)}</div><div className="dl">${lakh(cur.value)}</div>`:html`<div className="dl">${center.top}</div><div className="dv">${center.mid}</div><div className="dl">${center.bot}</div>`}</div>
  </div>`;
}
function BarRows({items,diverge,max,compact}){
  const m=max||Math.max(...items.map(x=>Math.abs(x.value)))||1;
  return html`<div className=${'bars'+(compact?' compact':'')}>${items.map((x,i)=>{const w=Math.abs(x.value)/m*100;const tn=x.tone||(diverge?tone(x.value):'acc');
    return html`<div className="brow" key=${i}><div className="blab">${x.label}</div>
      ${diverge?html`<div className="btrack dv"><div className="half l">${x.value<0&&html`<i className=${tn} style=${{width:w+'%'}}></i>`}</div><div className="half r">${x.value>0&&html`<i className=${tn} style=${{width:w+'%'}}></i>`}</div></div>`
      :html`<div className="btrack"><i className=${tn} style=${{width:clamp(w,0,100)+'%'}}></i></div>`}
      <div className=${'bval '+(diverge?tone(x.value):'')}>${x.display}</div></div>`})}</div>`;
}

/* ---------- modal ---------- */
function Modal({title,icon,onClose,children,foot,wide,cls}){
  const ref=useRef(null);
  useEffect(()=>{const k=e=>{if(e.key==='Escape')onClose()};addEventListener('keydown',k);const el=ref.current;el&&el.focus();return()=>removeEventListener('keydown',k)},[]);
  return html`<div className="ov" onPointerDown=${e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className=${'modal'+(wide?' wide':'')+(cls?' '+cls:'')} role="dialog" aria-modal="true" aria-label=${typeof title==='string'?title:'Dialog'} tabIndex="-1" ref=${ref}>
      <div className="modal-h">${icon}<h2>${title}</h2><button className="icon-btn" aria-label="Close" onClick=${onClose}><${Icon} n="x"/></button></div>
      <div className="modal-b">${children}</div>
      ${foot&&html`<div className="modal-f">${foot}</div>`}
    </div></div>`;
}
function Field({label,hint,children}){return html`<label className="field"><span className="fl">${label}</span>${children}${hint&&html`<span className="fh">${hint}</span>`}</label>`}
function NumInput({value,on,min,max,step,id,prefix}){return html`<div className="numin">${prefix&&html`<span>${prefix}</span>`}<input id=${id} type="number" inputMode="numeric" value=${value} min=${min} max=${max} step=${step||1} onChange=${e=>on(e.target.value===''?'':Number(e.target.value))}/></div>`}
