'use strict';
/* VISTA — shell: sidebar, header, CUE panel, welcome, app state */
const NAV=[['home','Home','home'],['explore','Explore','compass'],['watchlist','Watchlist','star'],['portfolio','Portfolio','pie'],['sips','SIPs','repeat'],['goals','Goals','target'],['briefings','Briefings','brief']];
const TITLES={home:'Home',explore:'Explore',watchlist:'Watchlist',portfolio:'Portfolio',sips:'SIPs',goals:'Goals',briefings:'Briefings',settings:'Settings',inst:'Research'};
const HASH_OF=p=>p==='settings'?'preferences':p;
function parseHash(){const h=(location.hash||'').slice(1);if(!h)return null;if(h.indexOf('i-')===0){const id=h.slice(2).toUpperCase();if(INST[id])return{page:'inst',instId:id}}
  if(h==='preferences')return{page:'settings'};if(TITLES[h]&&h!=='inst')return{page:h};return null}

function Sidebar({app}){
  const {s,d}=app;const cur=app.page==='inst'?'explore':app.page;
  return html`<aside className=${'sb'+(app.navOpen?' open':'')}>
    <div className="sb-top"><${Brand} s=${30} sub="Investment intelligence"/></div>
    <nav className="nav" aria-label="Main">${NAV.map(([k,l,ic])=>html`<button key=${k} className=${'nav-i'+(cur===k?' on':'')} aria-current=${cur===k?'page':null} onClick=${()=>app.nav(k)}><${Icon} n=${ic} s=${18}/><span>${l}</span>${k==='briefings'&&d.alerts.length>0&&html`<em>${d.alerts.length}</em>`}${k==='watchlist'&&html`<em className="n">${s.watchlist.length}</em>`}</button>`)}</nav>
    <div className="sb-foot">
      <button className=${'nav-i'+(cur==='settings'?' on':'')} onClick=${()=>app.nav('settings')}><${Icon} n="settings" s=${18}/><span>Settings</span></button>
      <button className="prof" onClick=${()=>app.nav('settings')}><span className="av">${s.profile.name.slice(0,1).toUpperCase()}</span><span><b>${s.profile.full||s.profile.name}</b><span className="muted small">Demo investor · ${s.profile.city}</span></span></button>
    </div>
  </aside>`;
}

function SearchBox({app}){
  const [q,setQ]=useState('');const [open,setOpen]=useState(false);const [hi,setHi]=useState(0);const ref=useRef(null);
  useEffect(()=>{const k=e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();ref.current&&ref.current.focus()}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  const ql=q.toLowerCase().trim();
  const res=!ql?[]:[
    ...INSTRUMENTS.filter(i=>(i.name+' '+i.sym+' '+(i.sector||i.cat||'')).toLowerCase().includes(ql)).slice(0,6).map(i=>({k:'i'+i.id,l:i.name,sub:TYPE_LABEL[i.type]+(app.d.byId[i.id]?' · held':''),go:()=>app.nav('inst',i.id),inst:i})),
    ...NAV.concat([['settings','Settings','settings']]).filter(([k,l])=>l.toLowerCase().includes(ql)).map(([k,l,ic])=>({k:'p'+k,l,sub:'Page',go:()=>app.nav(k),ic})),
    ...app.s.goals.filter(g=>g.name.toLowerCase().includes(ql)).map(g=>({k:'g'+g.id,l:g.name,sub:'Goal',go:()=>app.nav('goals'),ic:'target'})),
  ];
  const askItem=ql?{k:'ask',l:'Ask CUE: \u201c'+q+'\u201d',sub:'',go:()=>app.ask(q),cue:true}:null;
  const all=askItem?res.concat([askItem]):res;
  const pick=r=>{r.go();setQ('');setOpen(false);ref.current&&ref.current.blur()};
  return html`<div className="gsearch">
    <${Icon} n="search" s=${16}/>
    <input ref=${ref} id="global-search" placeholder="Search VISTA" value=${q} aria-label="Search instruments, pages and goals" autoComplete="off"
      onFocus=${()=>setOpen(true)} onBlur=${()=>setTimeout(()=>setOpen(false),150)} onChange=${e=>{setQ(e.target.value);setHi(0);setOpen(true)}}
      onKeyDown=${e=>{if(e.key==='ArrowDown'){e.preventDefault();setHi(Math.min(all.length-1,hi+1))}else if(e.key==='ArrowUp'){e.preventDefault();setHi(Math.max(0,hi-1))}else if(e.key==='Enter'&&all[hi])pick(all[hi]);else if(e.key==='Escape'){setQ('');e.target.blur()}}}/>
    <kbd>/</kbd>
    ${open&&ql&&html`<div className="dd-list gs">${all.map((r,k)=>html`<button key=${r.k} className=${k===hi?'hi':''} onMouseDown=${e=>e.preventDefault()} onClick=${()=>pick(r)}>
      ${r.inst?html`<${InstAvatar} inst=${r.inst} s=${26}/>`:r.cue?html`<${CueMark} s=${22}/>`:html`<span className="dd-ic"><${Icon} n=${r.ic} s=${15}/></span>`}<span className="dl-l">${r.l}</span><span className="muted small">${r.sub}</span></button>`)}
      ${!res.length&&html`<div className="muted small dd-empty">No instruments, pages or goals match.</div>`}</div>`}
  </div>`;
}

function Header({app}){
  const {s,d}=app;const [menu,setMenu]=useState(false);
  const title=app.page==='inst'&&INST[app.instId]?INST[app.instId].short:TITLES[app.page];
  return html`<header className="top">
    <button className="icon-btn mob" aria-label="Open menu" onClick=${()=>app.setNavOpen(!app.navOpen)}><${Icon} n="menu"/></button>
    <h1 className="pt">${title}</h1>
    <${SearchBox} app=${app}/>
    <div className="top-r">
      <div className="pop-wrap">
        <button className="icon-btn" aria-label=${'Notifications, '+d.alerts.length+' active'} aria-expanded=${app.notif} onClick=${()=>{app.setNotif(!app.notif);setMenu(false)}}><${Icon} n="bell"/>${d.alerts.length>0&&html`<span className="badge">${d.alerts.length}</span>`}</button>
        ${app.notif&&html`<div className="pop notif" role="dialog" aria-label="Notifications">
          <div className="pop-h"><b>Notifications</b>${d.alerts.length>0&&html`<button className="lnk" onClick=${()=>app.update(n=>{n.dismissed=n.dismissed.concat(d.alerts.map(a=>a.id))})}>Dismiss all</button>`}</div>
          <div className="pop-b">${d.alerts.length?d.alerts.map(a=>html`<${AlertItem} key=${a.id} a=${a} app=${app} compact=${true}/>`):html`<${Empty} icon="check" title="All caught up" body="New observations appear when your numbers change."/>`}</div>
          <div className="pop-f"><button className="lnk" onClick=${()=>{app.setNotif(false);app.nav('briefings')}}>Open briefings</button></div>
        </div>`}
      </div>
      <div className="pop-wrap">
        <button className="avbtn" aria-label="Profile menu" aria-expanded=${menu} onClick=${()=>{setMenu(!menu);app.setNotif(false)}}><span className="av">${s.profile.name.slice(0,1).toUpperCase()}</span></button>
        ${menu&&html`<div className="pop menu" onClick=${()=>setMenu(false)}>
          <div className="pop-h"><div><b>${s.profile.full||s.profile.name}</b><div className="muted small">${s.profile.email}</div></div></div>
          <button onClick=${()=>app.nav('settings')}><${Icon} n="user" s=${16}/>Profile & settings</button>
          <button onClick=${()=>app.showBriefing()}><${Icon} n="brief" s=${16}/>Today’s briefing</button>
          <button onClick=${()=>app.showWelcome()}><${Icon} n="eye" s=${16}/>Welcome screen</button>
          <button onClick=${()=>app.modal({type:'confirm',title:'Reset demo data?',body:'This restores the original portfolio, SIPs, goals and watchlist.',label:'Reset demo data',danger:true,onConfirm:()=>app.reset()})}><${Icon} n="refresh" s=${16}/>Reset demo data</button>
        </div>`}
      </div>
    </div>
  </header>`;
}

/* ---------- CUE panel ---------- */
function Blocks({blocks,app}){
  return blocks.map((b,k)=>{
    if(b.t==='p')return html`<p key=${k}>${bold(b.text)}</p>`;
    if(b.t==='stats')return html`<div key=${k} className="cstats">${b.items.map((x,j)=>html`<div key=${j}><span className="lab">${x.label}</span><b className=${x.tone||''}>${x.value}</b>${x.sub&&html`<span className=${'small '+(x.tone||'muted')}>${x.sub}</span>`}</div>`)}</div>`;
    if(b.t==='bars')return html`<div key=${k} className="cbars"><div className="lab">${b.title}</div><${BarRows} compact=${true} items=${b.items} diverge=${b.diverge} max=${b.max}/></div>`;
    if(b.t==='table')return html`<div key=${k} className="scroll"><table className="tbl mini">${b.head&&html`<thead><tr>${b.head.map((h,j)=>html`<th key=${j} className=${j?'r':''}>${h}</th>`)}</tr></thead>`}<tbody>${b.rows.map((r,j)=>html`<tr key=${j}>${r.map((c,i)=>html`<td key=${i} className=${i?'r':''}>${c}</td>`)}</tr>`)}</tbody></table></div>`;
    if(b.t==='list')return html`<ul key=${k} className="clist">${b.items.map((x,j)=>html`<li key=${j}>${bold(x)}</li>`)}</ul>`;
    if(b.t==='why')return html`<details key=${k} className="cwhy"><summary><${Icon} n="info" s=${13}/>How CUE worked this out</summary><ul>${b.items.map((x,j)=>html`<li key=${j}>${x}</li>`)}</ul></details>`;
    if(b.t==='note')return html`<div key=${k} className="cnote">${b.text}</div>`;
    if(b.t==='acts')return html`<div key=${k} className="cacts">${b.items.map((x,j)=>html`<button key=${j} className=${'btn xs'+(x.primary?' pri':x.a==='ask'?' ghost':'')} onClick=${()=>app.cueAction(x)}>${x.a==='ask'&&html`<${Icon} n="send" s=${12}/>`}${x.label}</button>`)}</div>`;
    return null;
  });
}
function CuePanel({app}){
  const {s,d}=app;const [q,setQ]=useState('');const end=useRef(null);const inp=useRef(null);
  useEffect(()=>{end.current&&end.current.scrollIntoView({block:'end',behavior:'smooth'})},[app.msgs.length,app.typing]);
  useEffect(()=>{const t=setTimeout(()=>inp.current&&inp.current.focus(),200);const k=e=>{if(e.key==='Escape'&&!document.querySelector('.ov'))app.closeCue()};addEventListener('keydown',k);return()=>{clearTimeout(t);removeEventListener('keydown',k)}},[]);
  const inst=app.page==='inst'?INST[app.instId]:null;
  const sugg=cueSuggestions(app.page,inst);
  const send=()=>{if(!q.trim())return;app.send(q.trim());setQ('')};
  const pro=s.settings.proactive?d.alerts.slice(0,2):[];
  return html`<aside className="cuep" aria-label="CUE assistant">
    <div className="cue-h"><${CueBrand} s=${30} sub="Your AI financial co-pilot"/>
      <div className="cue-ha">${app.msgs.length>0&&html`<button className="icon-btn sm" aria-label="New conversation" title="New conversation" onClick=${()=>app.clearMsgs()}><${Icon} n="refresh" s=${15}/></button>`}<button className="icon-btn" aria-label="Close CUE" onClick=${()=>app.closeCue()}><${Icon} n="x"/></button></div></div>
    <div className="cue-ctx"><${Icon} n="eye" s=${13}/>Context: <b>${inst?inst.short:TITLES[app.page]}</b> · portfolio, SIPs, goals · simulated data</div>
    <div className="cue-msgs">
      <div className="msg c"><div className="bub"><p>Hi ${s.profile.name}! I’m CUE. I can help you understand your investments, explore your portfolio and evaluate financial decisions. What would you like to look into?</p></div></div>
      ${pro.length>0&&html`<div className="noticed"><div className="lab"><${Icon} n="alert" s=${13}/>CUE noticed</div>${pro.map(a=>html`<div key=${a.id} className="nt"><div><b>${a.title}</b><div className="small muted">${a.why}</div></div><div className="nt-a">${a.ask&&html`<button className="btn xs" onClick=${()=>app.send(a.ask)}>Explain</button>`}<button className="icon-btn sm" aria-label="Dismiss" onClick=${()=>app.dismiss(a.id)}><${Icon} n="x" s=${13}/></button></div></div>`)}</div>`}
      ${app.msgs.map((m,k)=>m.role==='u'?html`<div key=${k} className="msg u"><div className="bub">${m.text}</div></div>`:html`<div key=${k} className="msg c"><span className="mav"><${CueMark} s=${22}/></span><div className="bub"><${Blocks} blocks=${m.blocks} app=${app}/></div></div>`)}
      ${app.typing&&html`<div className="msg c"><span className="mav"><${CueMark} s=${22}/></span><div className="bub typing"><i></i><i></i><i></i></div></div>`}
      <div ref=${end}></div>
    </div>
    <div className="cue-in">
      <div className="sugg">${sugg.map(x=>html`<button key=${x} className="chip" onClick=${()=>app.send(x)}>${x}</button>`)}</div>
      <form className="ask" onSubmit=${e=>{e.preventDefault();send()}}>
        <input ref=${inp} id="cue-input" value=${q} onChange=${e=>setQ(e.target.value)} placeholder="Ask about your portfolio, SIPs or goals" aria-label="Message CUE" autoComplete="off"/>
        <button className="send" type="submit" aria-label="Send" disabled=${!q.trim()}><${Icon} n="send" s=${16}/></button>
      </form>
      <div className="cue-foot">CUE informs; you decide. It never places orders.</div>
    </div>
  </aside>`;
}

/* ---------- welcome ---------- */
function Welcome({app}){
  return html`<div className="welcome">
    <div className="w-art" aria-hidden="true"><svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice">
      <path d="M80 380a320 320 0 0 1 640 0" fill="none" stroke="#2DC5B0" strokeOpacity=".22" strokeWidth="2"/>
      <path d="M180 380a220 220 0 0 1 440 0" fill="none" stroke="#2DC5B0" strokeOpacity=".14" strokeWidth="2"/>
      <path d="M0 380h800" stroke="#2DC5B0" strokeOpacity=".3" strokeWidth="2"/>
      <path d="M140 330l120-90 90 60 120-120 80 40 130-150" fill="none" stroke="#20B486" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="680" cy="70" r="9" fill="#20B486"/></svg></div>
    <div className="w-card">
      <div className="w-brands"><${Brand} s=${40}/><span className="w-x">with</span><${CueBrand} s=${34}/></div>
      <h1>See the bigger picture.<br/>Know what matters.</h1>
      <p className="lead">VISTA is an investment intelligence platform for self-directed investors. CUE, its co-pilot, explains what moved, why, what it means for your goals and what you could consider \u2014 before you decide.</p>
      <div className="w-q">${[['What happened?','Moves, sized in rupees'],['Why?','Which holdings and which market forces'],['What it means','For your allocation and goals'],['Your options','Compared side by side; you stay in control']].map(([a,b])=>html`<div key=${a}><b>${a}</b><span>${b}</span></div>`)}</div>
      <button className="btn pri lg" onClick=${()=>app.enter()}>Continue as Aarav <${Icon} n="arrowR" s=${18}/></button>
      <p className="muted small">Product prototype. All portfolio, market and instrument data is simulated; VISTA is not connected to any brokerage or live market feed.</p>
    </div>
  </div>`;
}

/* ---------- app ---------- */
function App({boot}){
  const [s,setS]=useState(()=>boot.store||loadStore());
  const init=parseHash()||{page:boot.page||'home',instId:boot.instId||null};
  const [page,setPage]=useState(init.page);const [instId,setInstId]=useState(init.instId||null);const [anchor,setAnchor]=useState(null);
  const [hist,setHist]=useState([]);
  const [cueOpen,setCueOpen]=useState(false);const [msgs,setMsgs]=useState([]);const [typing,setTyping]=useState(false);
  const [mod,setMod]=useState(null);const [toasts,setToasts]=useState([]);
  const [welcome,setWelcome]=useState(()=>!boot.store&&sGet('vista-entered')!=='1');
  const [brief,setBrief]=useState(false);const [notif,setNotif]=useState(false);const [navOpen,setNavOpen]=useState(false);
  const [explore,setExplore]=useState({q:'',cat:'all',sort:'pop',only:'any'});
  const d=useMemo(()=>derive(s),[s]);
  const ctxRef=useRef({});ctxRef.current={s,d,page,instId};

  useEffect(()=>{saveStore(s)},[s]);
  useEffect(()=>{const h=window.claude&&window.claude.hot;if(h&&h.snapshot)h.snapshot(()=>({store:ctxRef.current.s,page:ctxRef.current.page,instId:ctxRef.current.instId}))},[]);
  useEffect(()=>{const on=()=>{const p=parseHash();if(p){setPage(p.page);setInstId(p.instId||null);const m=document.querySelector('.main');m&&m.scrollTo({top:0})}};addEventListener('hashchange',on);return()=>removeEventListener('hashchange',on)},[]);
  useEffect(()=>{const el=document.getElementById('splash');if(el)el.remove()},[]);
  useEffect(()=>{const k=e=>{if(!e.target.closest||!e.target.closest('.pop-wrap'))setNotif(false)};addEventListener('pointerdown',k);return()=>removeEventListener('pointerdown',k)},[]);

  const toast=(text,tn)=>{const id=Math.random();setToasts(t=>t.concat({id,text,tn}));setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3600)};
  const update=fn=>setS(prev=>{const n=JSON.parse(JSON.stringify(prev));fn(n);return n});
  const logEntry=(n,text,sip)=>{n.log.unshift({date:fmtDS(TODAY)+', '+new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),text,sip})};
  const go=(p,id,anc,push=true)=>{
    if(push)setHist(h=>h.concat([{page,instId}]).slice(-20));
    setPage(p);setInstId(id||null);setAnchor(anc||null);setNavOpen(false);setNotif(false);
    try{const hh=p==='inst'?'i-'+String(id).toLowerCase():HASH_OF(p);if(location.hash.slice(1)!==hh)history.replaceState(null,'','#'+hh)}catch(e){}
    if(!anc){const m=document.querySelector('.main');m&&m.scrollTo({top:0})}
    if(window.innerWidth<1180)setCueOpen(false);
  };
  const send=q=>{const c=ctxRef.current;setMsgs(m=>m.concat({role:'u',text:q}));setTyping(true);
    setTimeout(()=>{const cc=ctxRef.current;let r;try{r=cueRespond(q,{s:cc.s,d:cc.d,page:c.page,instId:c.instId})}catch(e){r={blocks:[P('Sorry \u2014 I couldn\u2019t work that out. Try rephrasing, or pick a suggestion below.')]}}
      setMsgs(m=>m.concat({role:'c',blocks:r.blocks}));setTyping(false)},520)};
  const app={s,d,page,instId,anchor,msgs,typing,notif,setNotif,navOpen,setNavOpen,explore,setExplore,update,toast,
    nav:(p,id,anc)=>go(p,id,anc),
    back:()=>{const last=hist[hist.length-1];if(last){setHist(h=>h.slice(0,-1));go(last.page,last.instId,null,false)}else go('explore',null,null,false)},
    openCue:()=>{setCueOpen(true);setNotif(false)},closeCue:()=>setCueOpen(false),
    ask:q=>{setCueOpen(true);setNotif(false);send(q)},send,clearMsgs:()=>setMsgs([]),
    cueAction:x=>{if(x.a==='ask')send(x.q||x.label);else if(x.a==='nav')go(x.page,x.id,x.anchor);else if(x.a==='sim')setMod({type:'sim',sipId:x.sip,mode:x.mode});else if(x.a==='invest')setMod({type:'order',id:x.id})},
    modal:m=>{setMod(m);setNotif(false)},
    dismiss:id=>{update(n=>{if(!n.dismissed.includes(id))n.dismissed.push(id)});toast('Dismissed. It returns only if the numbers change.')},
    toggleWatch:id=>{const on=s.watchlist.includes(id);update(n=>{n.watchlist=on?n.watchlist.filter(x=>x!==id):n.watchlist.concat(id)});toast(on?INST[id].short+' removed from watchlist':INST[id].short+' added to watchlist')},
    buy:(id,spend,qty)=>{update(n=>{const h=n.holdings.find(x=>x.id===id);if(h){h.invested+=spend;h.value+=spend;if(h.qty!=null)h.qty+=qty}else{const nh={id,invested:spend,value:spend,day:0,week:0};if(INST[id].type!=='mf')nh.qty=qty;n.holdings.push(nh)}
      n.txns.unshift({id:'b-'+id+Date.now(),inst:id,date:iso(TODAY),amt:Math.round(spend*100)/100,kind:'Buy',sim:true})})},
    createSip:x=>{update(n=>{const id='s-'+Date.now();n.sips.push({id,fund:x.fund,amount:x.amount,day:x.day,start:iso(nextOn(x.day)),status:'active',goal:x.goal});logEntry(n,'Started '+INST[x.fund].short+' SIP of '+inr(x.amount)+'/month',id)});toast('SIP created (simulated). First instalment on '+fmtDS(nextOn(x.day)))},
    setSipAmount:(id,amt,text)=>{update(n=>{const x=n.sips.find(y=>y.id===id);x.amount=amt;logEntry(n,text,id)});toast('SIP updated to '+inr(amt)+'/month')},
    pauseSip:(id,months,text)=>{update(n=>{const x=n.sips.find(y=>y.id===id);x.status='paused';x.resume=iso(addM(TODAY,months));logEntry(n,text,id)});toast('SIP paused for '+months+' month'+(months>1?'s':''),'warn')},
    resumeSip:(id,fromSim)=>{update(n=>{const x=n.sips.find(y=>y.id===id);x.status='active';x.resume=null;logEntry(n,INST[x.fund].short+' SIP: resumed at '+inr(x.amount)+'/month'+(fromSim?' after comparing scenarios':''),id)});toast('SIP resumed')},
    logDecision:(text,t)=>{update(n=>logEntry(n,text));if(t)toast('No change made to your SIP')},
    showBriefing:()=>{setBrief(true);setNotif(false)},
    showWelcome:()=>setWelcome(true),
    enter:()=>{sSet('vista-entered','1');setWelcome(false);if(s.settings.briefingPopup&&sGet('vista-briefed')!=='1')setTimeout(()=>setBrief(true),250)},
    reset:()=>{const n=seedStore();setS(n);setMsgs([]);setHist([]);sSet('vista-briefed','');toast('Demo data reset');go('home',null,null,false)},
  };
  useEffect(()=>{if(!welcome&&s.settings.briefingPopup&&sGet('vista-briefed')!=='1'&&!boot.store)setBrief(true)},[]);
  const closeBrief=()=>{sSet('vista-briefed','1');setBrief(false)};
  const closeMod=()=>setMod(null);

  if(welcome)return html`<${Welcome} app=${app}/>`;
  const Page={home:Home,explore:Explore,watchlist:Watchlist,portfolio:Portfolio,sips:Sips,goals:Goals,briefings:Briefings,settings:Settings,inst:Detail}[page]||Home;
  return html`<div className=${'app'+(cueOpen?' cue-on':'')}>
    <${Sidebar} app=${app}/>
    ${navOpen&&html`<div className="scrim" onClick=${()=>setNavOpen(false)}></div>`}
    <div className="main">
      <${Header} app=${app}/>
      <main><${Page} key=${page==='inst'?'inst':page} app=${app}/></main>
      <footer className="foot-note"><${Brand} s=${18}/><span>Investment Intelligence Platform · Product prototype · All data simulated · Not investment advice</span><button className="lnk" onClick=${()=>app.modal({type:'confirm',title:'Reset demo data?',body:'This restores the original portfolio, SIPs, goals and watchlist.',label:'Reset demo data',danger:true,onConfirm:()=>app.reset()})}>Reset demo data</button></footer>
    </div>
    ${!cueOpen&&html`<button className="fab" onClick=${()=>app.openCue()} aria-label="Open CUE assistant"><${CueMark} s=${26}/><span>Ask CUE</span></button>`}
    ${cueOpen&&html`<${CuePanel} app=${app}/>`}
    ${brief&&html`<${BriefingModal} app=${app} onClose=${closeBrief}/>`}
    ${mod&&mod.type==='order'&&html`<${OrderModal} app=${app} id=${mod.id} onClose=${closeMod}/>`}
    ${mod&&mod.type==='sipForm'&&html`<${SipFormModal} app=${app} sipId=${mod.sipId} fund=${mod.fund} onClose=${closeMod}/>`}
    ${mod&&mod.type==='sim'&&html`<${SimModal} key=${mod.sipId+mod.mode} app=${app} sipId=${mod.sipId} mode=${mod.mode} preset=${mod.preset} onClose=${closeMod}/>`}
    ${mod&&mod.type==='history'&&html`<${HistoryModal} app=${app} sipId=${mod.sipId} onClose=${closeMod}/>`}
    ${mod&&mod.type==='goal'&&html`<${GoalModal} app=${app} goalId=${mod.goalId} onClose=${closeMod}/>`}
    ${mod&&mod.type==='confirm'&&html`<${ConfirmModal} ...${mod} onClose=${closeMod}/>`}
    <div className="toasts" aria-live="polite">${toasts.map(t=>html`<div key=${t.id} className=${'toast '+(t.tn||'')}><${Icon} n=${t.tn==='warn'?'alert':'check'} s=${16}/>${t.text}</div>`)}</div>
  </div>`;
}

function start(data){
  data=data||{};
  const root=ReactDOM.createRoot(document.getElementById('root'));
  root.render(html`<${App} boot=${data}/>`);
}
{const h=window.claude&&window.claude.hot;if(h&&h.ready)h.ready(start);else start(h&&h.data||{})}
