'use strict';
/* VISTA — pages */

/* ---------- shared: portfolio performance chart ---------- */
function PerfChart({app,h=250,initial}){
  const {s,d}=app;const [p,setP]=useState(initial||'1M');
  const ser=useMemo(()=>portfolioSeries(s,d,p),[p,s.holdings,s.txns]);
  const v=ser.val,chg=v[v.length-1]-v[0],newMoney=ser.inv?ser.inv[ser.inv.length-1]-ser.inv[0]:0;
  const col=chg>=0?'#2FC48D':'#E07070';
  const series=[{v,c:col,name:'Value'}];if(ser.inv)series.push({v:ser.inv,c:'#75A9C8',dash:true,name:'Invested'});
  return html`<div className="perf">
    <div className="perf-h">
      <div><span className="muted">${p==='ALL'?'Since first investment':p==='1D'?'Today':'Past '+({'1W':'week','1M':'month','6M':'6 months','1Y':'year'})[p]}</span>
        <span className=${'chg '+tone(chg)}> ${sinr(chg)} (${spct(chg/v[0])})</span>
        ${newMoney>0&&html`<span className="muted small"> · includes ${inr(newMoney)} of new investments</span>`}</div>
      <${Seg} opts=${PERIODS} val=${p} on=${setP} small=${true} label="Chart period"/>
    </div>
    <${LineChart} series=${series} ax=${ser.ax} h=${h}/>
    <div className="chart-foot"><span><i className="lgd" style=${{background:col}}></i>Portfolio value</span>${ser.inv&&html`<span><i className="lgd dash"></i>Amount invested</span>`}<span className="muted">Illustrative demo data</span></div>
  </div>`;
}
function HoldRow({h,app,cols}){
  return html`<tr className="click" onClick=${()=>app.nav('inst',h.id)}>
    <td><div className="inst"><${InstAvatar} inst=${h.inst} s=${30}/><div><div className="nm">${h.inst.short}</div><div className="sub">${TYPE_LABEL[h.inst.type]}${h.inst.type==='stock'?' · '+h.inst.sector:h.inst.cat?' · '+h.inst.cat:''}</div></div></div></td>
    ${cols.includes('cat')&&html`<td className="hide-s">${TYPE_LABEL[h.inst.type]}</td>`}
    <td className="r">${inr(h.invested)}</td><td className="r">${inr(h.value)}</td>
    ${cols.includes('pnl')&&html`<td className=${'r '+tone(h.pnl)}>${sinr(h.pnl)}</td>`}
    <td className=${'r '+tone(h.ret)}>${spct(h.ret)}</td>
    ${cols.includes('day')&&html`<td className="r"><${Chg} v=${h.day} p=${h.dayPct}/></td>`}
    ${cols.includes('w')&&html`<td className="r hide-s">${pct(h.weight,1)}</td>`}
  </tr>`;
}

/* ---------- HOME ---------- */
function Home({app}){
  const {s,d}=app,T=d.T;
  const insights=d.alerts.slice(0,3);
  const upcoming=d.sips.filter(x=>x.status==='active').sort((a,b)=>a.next-b.next);
  const attention=d.goals.filter(g=>g.ratio<.9);
  const qa=[['compass','Explore investments',()=>app.nav('explore')],['pie','View portfolio',()=>app.nav('portfolio')],['repeat','Manage SIPs',()=>app.nav('sips')],['target','Track goals',()=>app.nav('goals')]];
  return html`<div className="page">
    <section className="hello">
      <div>
        <div className="eyebrow">${fmtDW(TODAY)} 2026 · Markets closed · <${SimTag}/></div>
        <h1>Good morning, ${s.profile.name}</h1>
        <p className="lead">Your portfolio rose <b className="pos">${inr(T.day)}</b> today, but is ${T.week<0?'down':'up'} <b className=${tone(T.week)}>${inr(Math.abs(T.week))}</b> on the week. CUE has ${d.alerts.length} observation${d.alerts.length===1?'':'s'} for you.</p>
      </div>
      <div className="hello-act">
        <button className="btn" onClick=${()=>app.showBriefing()}><${Icon} n="brief" s=${16}/>Today’s briefing</button>
        <button className="btn" onClick=${()=>app.setNotif(true)} aria-label="Open notifications"><${Icon} n="bell" s=${16}/>${d.alerts.length} alerts</button>
      </div>
    </section>
    <div className="qa">${qa.map(([ic,l,f])=>html`<button key=${l} className="qa-b" onClick=${f}><${Icon} n=${ic} s=${17}/>${l}</button>`)}<button className="qa-b cueq" onClick=${()=>app.openCue()}><${CueMark} s=${18}/>Open CUE</button></div>

    <div className="g-main">
      <${Card} cls="pf-card">
        <div className="pf-top">
          <div><div className="lab">Current value <${SimTag} t="Demo"/></div><div className="pf-val">${inr(T.value)}</div><${Chg} v=${T.day} p=${T.dayPct} big=${true}/> <span className="muted small">today</span></div>
          <div className="pf-stats">
            <${Stat} label="Invested" value=${inr(T.invested)}/>
            <${Stat} label="Unrealised profit" value=${sinr(T.pnl)} tn=${tone(T.pnl)}/>
            <${Stat} label="Absolute return" value=${spct(T.ret)} tn=${tone(T.ret)}/>
          </div>
        </div>
        <${PerfChart} app=${app} h=${240}/>
      <//>
      <div className="col">
        <${Card} title="Market overview" sub="Simulated · as of 15:30 IST">
          <div className="mkt">${INDICES.map(x=>{const sp=bridge('idx'+x.id,40,x.value/(1+x.chg),x.value,x.value*.0012);return html`<div className="mrow" key=${x.id}>
            <div><div className="nm">${x.name}</div><div className="mv">${num(x.value)}</div></div>
            <${Sparkline} v=${sp} w=${84} h=${28}/>
            <div className="r"><${Chg} p=${x.chg}/><div className="sub">${(x.chg>=0?'+':'')+num(x.value-x.value/(1+x.chg))}</div></div></div>`})}</div>
        <//>
        <${Card} title="Coming up" act=${html`<button className="lnk" onClick=${()=>app.nav('sips')}>SIPs</button>`}>
          <div className="up">${upcoming.map(x=>html`<div className="uprow" key=${x.id}><div className="ud"><b>${x.next.getDate()}</b>${MON[x.next.getMonth()]}</div><div><div className="nm">${x.inst.short}</div><div className="sub">SIP instalment · ${daysTo(TODAY,x.next)===0?'today':'in '+daysTo(TODAY,x.next)+' days'}</div></div><div className="r b">${inr(x.amount)}</div></div>`)}
          ${attention.map(g=>html`<div className="uprow click" key=${g.id} onClick=${()=>app.nav('goals')}><div className="ud warnb"><${Icon} n="target" s=${16}/></div><div><div className="nm">${g.name}</div><div className="sub">${Math.round(g.ratio*100)}% of target projected</div></div><${Pill} t=${g.status} tone=${statusTone(g.status)}/></div>`)}</div>
          <div className="tot muted small">SIP commitment: <b className="ink">${inr(d.activeMonthly)}/month</b></div>
        <//>
      </div>
    </div>

    <div className="sec-h"><h2>Portfolio insights</h2><span className="muted small">Rule-based observations from your holdings, each with its reason</span></div>
    <div className="ins-grid">${insights.length?insights.map(a=>html`<${InsightCard} key=${a.id} a=${a} app=${app}/>`):html`<${Card}><${Empty} icon="check" title="You’re all caught up" body="Dismissed observations return when the underlying numbers change."/><//>`}</div>

    <${Card} title="Top holdings" sub=${d.hs.length+' holdings · sorted by current value'} act=${html`<button className="lnk" onClick=${()=>app.nav('portfolio')}>View all <${Icon} n="chevR" s=${14}/></button>`}>
      <div className="scroll"><table className="tbl">
        <thead><tr><th>Instrument</th><th className="r">Invested</th><th className="r">Current value</th><th className="r">Returns</th><th className="r">Daily change</th></tr></thead>
        <tbody>${d.sorted.slice(0,5).map(h=>html`<${HoldRow} key=${h.id} h=${h} app=${app} cols=${['day']}/>`)}</tbody>
      </table></div>
    <//>
  </div>`;
}
function InsightCard({a,app}){
  const [why,setWhy]=useState(false);
  return html`<div className=${'ins sv-'+a.sev}>
    <div className="ins-h"><span className="ins-ic"><${Icon} n=${a.icon} s=${16}/></span><button className="icon-btn sm" aria-label="Dismiss insight" onClick=${()=>app.dismiss(a.id)}><${Icon} n="x" s=${15}/></button></div>
    <div className="ins-t">${a.title}</div><div className="ins-b">${a.body}</div>
    ${why&&html`<div className="why"><${Icon} n="info" s=${14}/>${a.why}</div>`}
    <div className="ins-f">
      ${a.ask?html`<button className="btn cue sm" onClick=${()=>app.ask(a.ask)}><${CueMark} s=${16}/>Analyse with CUE</button>`:html`<button className="btn sm" onClick=${()=>app.nav(a.nav)}>Open</button>`}
      <button className="lnk" onClick=${()=>setWhy(!why)} aria-expanded=${why}>${why?'Hide reason':'Why am I seeing this?'}</button>
    </div></div>`;
}

/* ---------- PORTFOLIO ---------- */
function Portfolio({app}){
  const {s,d}=app,T=d.T;
  const [f,setF]=useState('all');const [sort,setSort]=useState({k:'value',dir:-1});const [view,setView]=useState('lt');const [allTx,setAllTx]=useState(false);
  useEffect(()=>{if(app.anchor){const el=document.getElementById(app.anchor);el&&el.scrollIntoView({behavior:'smooth',block:'start'})}},[app.anchor]);
  let rows=d.hs.filter(h=>f==='all'||h.inst.type===f);
  rows=rows.slice().sort((a,b)=>{const g=x=>sort.k==='name'?x.inst.short:sort.k==='cat'?x.inst.type:x[sort.k];const A=g(a),B=g(b);return(A>B?1:A<B?-1:0)*sort.dir});
  const sum=rows.reduce((a,h)=>({inv:a.inv+h.invested,val:a.val+h.value}),{inv:0,val:0});
  const th=(k,l,r,x)=>html`<th className=${(r?'r ':'')+(x?x+' ':'')+'sortable'} aria-sort=${sort.k===k?(sort.dir>0?'ascending':'descending'):'none'} onClick=${()=>setSort({k,dir:sort.k===k?-sort.dir:-1})}>${l}${sort.k===k?(sort.dir>0?' \u2191':' \u2193'):''}</th>`;
  const allocItems=[{label:'Direct stocks',value:d.alloc.stock,c:'#20B486'},{label:'Mutual funds',value:d.alloc.mf,c:'#75A9C8'},{label:'ETFs',value:d.alloc.etf,c:'#E3A93B'}];
  const secSrc=view==='lt'?d.sec:d.secDirect,secTot=view==='lt'?T.value:d.alloc.stock;
  const secItems=SECTORS.map(k=>({k,v:secSrc[k]})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  const tx=allTx?s.txns:s.txns.slice(0,8);
  return html`<div className="page">
    <div className="sum-strip">
      <${Stat} big=${true} label="Total value" value=${inr(T.value)}/>
      <${Stat} label="Invested capital" value=${inr(T.invested)}/>
      <${Stat} label="Overall profit/loss" value=${sinr(T.pnl)} tn=${tone(T.pnl)}/>
      <${Stat} label="Absolute return" value=${spct(T.ret)} tn=${tone(T.ret)}/>
      <${Stat} label="Today" value=${sinr(T.day)} sub=${spct(T.dayPct)} tn=${tone(T.day)}/>
      <${SimTag}/>
    </div>
    <${Card} title="Performance"><${PerfChart} app=${app} h=${260} initial="1Y"/><//>

    <${Card} title="Holdings" sub=${rows.length+' of '+d.hs.length+' shown'} act=${html`<${Seg} small=${true} label="Filter holdings" val=${f} on=${setF} opts=${[{k:'all',l:'All'},{k:'stock',l:'Stocks'},{k:'mf',l:'Mutual funds'},{k:'etf',l:'ETFs'}]}/>`}>
      <div className="scroll"><table className="tbl">
        <thead><tr>${th('name','Instrument')}${th('cat','Category',0,'hide-s')}${th('invested','Invested',1)}${th('value','Current value',1)}${th('pnl','P&L',1)}${th('ret','Returns',1)}${th('weight','Weight',1,'hide-s')}</tr></thead>
        <tbody>${rows.map(h=>html`<${HoldRow} key=${h.id} h=${h} app=${app} cols=${['cat','pnl','w']}/>`)}</tbody>
        <tfoot><tr><td>Total${f!=='all'?' ('+TYPE_PLURAL[f]+')':''}</td><td className="hide-s"></td><td className="r">${inr(sum.inv)}</td><td className="r">${inr(sum.val)}</td><td className=${'r '+tone(sum.val-sum.inv)}>${sinr(sum.val-sum.inv)}</td><td className=${'r '+tone(sum.val-sum.inv)}>${spct((sum.val-sum.inv)/(sum.inv||1))}</td><td className="r hide-s">${pct(sum.val/T.value,1)}</td></tr></tfoot>
      </table></div>
    <//>

    <div className="g2" id="alloc">
      <${Card} title="Asset allocation" sub="By how you hold your money">
        <div className="alloc">
          <${Donut} items=${allocItems} center=${{top:'Total',mid:lakh(T.value),bot:d.hs.length+' holdings'}}/>
          <div className="legend">${allocItems.map(x=>html`<div className="lgr" key=${x.label}><i style=${{background:x.c}}></i><span>${x.label}</span><b>${pct(x.value/T.value,1)}</b><span className="muted">${lakh(x.value)}</span></div>`)}
            <p className="muted small">All three are equity. Direct stocks were ${pct(SNAPSHOT.stock/(SNAPSHOT.stock+SNAPSHOT.mf+SNAPSHOT.etf),1)} at the ${fmtDS(pISO(SNAPSHOT.date))} snapshot.</p></div>
        </div>
      <//>
      <${Card} title="Sector distribution" sub=${view==='lt'?'Including what your funds and ETFs hold':'Direct stocks only'} act=${html`<${Seg} small=${true} label="Sector view" val=${view} on=${setView} opts=${[{k:'lt',l:'Look-through'},{k:'direct',l:'Direct only'}]}/>`}>
        <${BarRows} items=${secItems.map(x=>({label:x.k,value:x.v/secTot,display:pct(x.v/secTot,1),tone:x.k==='Financials'&&x.v/secTot>.4?'warn':'acc'}))} max=${Math.max(.5,secItems[0]?secItems[0].v/secTot:0)}/>
        <p className="muted small">${view==='lt'?'Fund and ETF sector weights are illustrative factsheet figures applied to your holding values. NIFTY 50 reference: ~37% financials.':'Only your four direct stocks; funds and ETFs excluded.'}</p>
      <//>
    </div>

    <${Card} id="health" title="Portfolio intelligence" sub="Five transparent checks · each score shows how it is derived" act=${html`<button className="btn cue sm" onClick=${()=>app.ask('Review my portfolio health')}><${CueMark} s=${16}/>Review with CUE</button>`}>
      <div className="health">
        <div className="hscore"><div className="ring" style=${{'--v':d.health.overall}}><b>${d.health.overall}</b><span>/100</span></div><div className="hl">${d.health.label}</div><div className="muted small">Average of the five checks. A higher score means fewer concentration and risk flags \u2014 not better future returns.</div></div>
        <div className="dims">${d.health.dims.map(x=>html`<div className="dim" key=${x.k}>
          <div className="dim-h"><span>${x.k}</span><b className=${x.score>=80?'pos':x.score>=65?'':'warn'}>${x.score}</b></div>
          <${Progress} v=${x.score/100} tn=${x.score>=80?'pos':x.score>=65?'':'warn'} h=${4}/>
          <div className="dim-t">${x.head}</div><div className="muted small">${x.body}</div>
          <details><summary>How this is scored</summary><div className="small muted">${x.how}</div></details>
        </div>`)}</div>
      </div>
    <//>

    <${Card} title="Transactions" sub="Simulated history · newest first" act=${html`<button className="lnk" onClick=${()=>setAllTx(!allTx)}>${allTx?'Show fewer':'Show all '+s.txns.length}</button>`}>
      <div className="scroll"><table className="tbl">
        <thead><tr><th>Date</th><th>Instrument</th><th>Type</th><th className="r">Amount</th></tr></thead>
        <tbody>${tx.map(t=>html`<tr key=${t.id}><td>${fmtD(pISO(t.date))}</td><td>${INST[t.inst].short}</td><td><${Pill} t=${t.kind==='SIP'?'SIP instalment':t.sim?'Buy (simulated)':'Buy'} tone=${t.kind==='SIP'?'info':''}/></td><td className="r">${inr(t.amt)}</td></tr>`)}</tbody>
      </table></div>
    <//>
  </div>`;
}

/* ---------- EXPLORE ---------- */
function Explore({app}){
  const {s,d}=app;const ui=app.explore,setUi=app.setExplore;
  const {q,cat,sort,only}=ui;
  let list=INSTRUMENTS.filter(i=>(cat==='all'||i.type===cat)&&(!q||(i.name+' '+i.sym+' '+(i.sector||i.cat||i.index||'')).toLowerCase().includes(q.toLowerCase()))&&(only!=='watch'||s.watchlist.includes(i.id))&&(only!=='held'||d.byId[i.id]));
  const key={name:i=>i.short,chg:i=>i.chg,ret:i=>i.r['1Y'],price:i=>i.price}[sort];
  if(key)list=list.slice().sort((a,b)=>{const A=key(a),B=key(b);return sort==='name'?(A>B?1:-1):B-A});
  const counts={all:INSTRUMENTS.length,stock:8,mf:5,etf:3};
  return html`<div className="page">
    <div className="ex-top">
      <div className="ex-search"><${Icon} n="search" s=${17}/><input id="ex-q" placeholder="Search stocks, funds and ETFs" value=${q} onChange=${e=>setUi({...ui,q:e.target.value})} aria-label="Search investments"/>${q&&html`<button className="icon-btn sm" aria-label="Clear search" onClick=${()=>setUi({...ui,q:''})}><${Icon} n="x" s=${14}/></button>`}</div>
      <label className="sel"><span className="muted small">Sort</span><select value=${sort} onChange=${e=>setUi({...ui,sort:e.target.value})} aria-label="Sort"><option value="pop">Popular</option><option value="name">Name (A–Z)</option><option value="chg">Today’s change</option><option value="ret">1Y return</option><option value="price">Price</option></select></label>
    </div>
    <div className="ex-filters">
      <${Seg} label="Category" val=${cat} on=${v=>setUi({...ui,cat:v})} opts=${[{k:'all',l:'All '+counts.all},{k:'stock',l:'Stocks '+counts.stock},{k:'mf',l:'Mutual funds '+counts.mf},{k:'etf',l:'ETFs '+counts.etf}]}/>
      <div className="chips">${[['any','Everything'],['held','In my portfolio'],['watch','On my watchlist']].map(([k,l])=>html`<button key=${k} className=${'chip'+(only===k?' on':'')} onClick=${()=>setUi({...ui,only:k})}>${l}</button>`)}</div>
    </div>
    <${Card} cls="flush">
      ${list.length?html`<div className="scroll"><table className="tbl ex">
        <thead><tr><th>Instrument</th><th className="hide-s">1M trend</th><th className="r">Price / NAV</th><th className="r">1D</th><th className="r">1Y</th><th className="r hide-s">Key metric</th><th className="r"><span className="sr">Watchlist</span></th></tr></thead>
        <tbody>${list.map(i=>{const w=s.watchlist.includes(i.id);return html`<tr key=${i.id} className="click" onClick=${()=>app.nav('inst',i.id)}>
          <td><div className="inst"><${InstAvatar} inst=${i}/><div><div className="nm">${i.name} ${d.byId[i.id]&&html`<span className="held">Held</span>`}</div><div className="sub">${i.type==='stock'?i.sym+' · '+i.sector:i.type==='mf'?i.cat+' · '+i.riskCat+' risk':'Tracks '+i.index}</div></div></div></td>
          <td className="hide-s"><${Sparkline} v=${spark(i)}/></td>
          <td className="r b">${inr(i.price,2)}</td><td className="r"><${Chg} p=${i.chg}/></td><td className=${'r '+tone(i.r['1Y'])}>${spct(i.r['1Y'],1)}</td>
          <td className="r hide-s muted">${i.type==='stock'?'P/E '+i.f.pe.toFixed(1):'Exp. ratio '+i.er.toFixed(2)+'%'}</td>
          <td className="r"><button className=${'star'+(w?' on':'')} aria-label=${(w?'Remove ':'Add ')+i.short+(w?' from':' to')+' watchlist'} aria-pressed=${w} onClick=${e=>{e.stopPropagation();app.toggleWatch(i.id)}}><${Icon} n="star" s=${17}/></button></td>
        </tr>`})}</tbody></table></div>`:html`<${Empty} icon="search" title="No matches" body="Try another name or clear the filters." act=${html`<button className="btn sm" onClick=${()=>setUi({q:'',cat:'all',sort:'pop',only:'any'})}>Clear filters</button>`}/>`}
    <//>
    <p className="muted small foot">Prices, NAVs and metrics are simulated for this prototype and do not reflect live market data.</p>
  </div>`;
}

/* ---------- INSTRUMENT DETAIL ---------- */
function Detail({app}){
  const {s,d}=app;const inst=INST[app.instId];const [p,setP]=useState('1Y');
  const ser=useMemo(()=>inst?instSeries(inst,p):null,[app.instId,p]);
  if(!inst)return html`<div className="page"><${Empty} title="Instrument not found" act=${html`<button className="btn" onClick=${()=>app.nav('explore')}>Back to Explore</button>`}/></div>`;
  const v=ser.val,r=v[v.length-1]/v[0]-1;
  const h=d.byId[inst.id],w=s.watchlist.includes(inst.id),goal=d.goals.find(g=>g.linked.includes(inst.id)),sip=d.sips.find(x=>x.fund===inst.id);
  const nf=whatIfFin(d,inst,25000);
  let metrics=[];
  if(inst.type==='stock')metrics=[['Market cap',inst.f.mcap],['P/E ratio',inst.f.pe.toFixed(1)],['P/B ratio',inst.f.pb.toFixed(1)],['Return on equity',inst.f.roe.toFixed(1)+'%'],['EPS (TTM)',inr(inst.f.eps,2)],['Dividend yield',inst.f.div.toFixed(2)+'%'],['Beta',inst.f.beta.toFixed(2)],['Debt / equity',inst.f.de==null?'n/a (bank)':inst.f.de.toFixed(2)]];
  if(inst.type==='mf')metrics=[['NAV',inr(inst.nav,2)],['Expense ratio',inst.er.toFixed(2)+'%'],['AUM',inst.aum],['Risk category',inst.riskCat],['Benchmark',inst.bench],['Minimum SIP',inr(inst.minSip)],['Exit load',inst.exitLoad],['Portfolio',inst.holdingsCount]].concat(inst.te?[['Tracking error',inst.te.toFixed(2)+'%']]:[]);
  if(inst.type==='etf')metrics=[['Underlying index',inst.index],['Expense ratio',inst.er.toFixed(2)+'%'],['Tracking error',inst.te.toFixed(2)+'%'],['AUM',inst.aum],['Premium / discount',spct(inst.prem,2)],['Risk category',inst.riskCat]];
  const lt=inst.lt?LT[inst.lt]:null;
  return html`<div className="page">
    <button className="back" onClick=${()=>app.back()}><${Icon} n="arrowL" s=${16}/>Back</button>
    <section className="dh">
      <div className="dh-l"><${InstAvatar} inst=${inst} s=${48}/><div>
        <h1>${inst.name}</h1>
        <div className="chips">${[TYPE_LABEL[inst.type],inst.sym,inst.sector||inst.cat||('Tracks '+inst.index),(inst.risk||inst.riskCat)+' risk'].map(c=>html`<span key=${c} className="chip static">${c}</span>`)}</div>
      </div></div>
      <div className="dh-r"><div className="dh-p">${inr(inst.price,2)}</div><${Chg} v=${inst.price-inst.price/(1+inst.chg)} p=${inst.chg} big=${true} dv=${2}/><div className="muted small">${inst.type==='mf'?'NAV as of 21 Dec':'Close · 21 Dec'} · <${SimTag} t="Simulated"/></div></div>
    </section>
    <div className="dh-act">
      <button className="btn pri" onClick=${()=>app.modal({type:'order',id:inst.id})}><${Icon} n="plus" s=${16}/>${inst.type==='mf'?'Invest (simulated)':'Buy (simulated)'}</button>
      ${inst.type==='mf'&&html`<button className="btn" onClick=${()=>sip?app.nav('sips'):app.modal({type:'sipForm',fund:inst.id})}><${Icon} n="repeat" s=${16}/>${sip?'Manage SIP':'Start SIP'}</button>`}
      <button className=${'btn'+(w?' on':'')} aria-pressed=${w} onClick=${()=>app.toggleWatch(inst.id)}><${Icon} n="star" s=${16}/>${w?'On watchlist':'Add to watchlist'}</button>
      <button className="btn cue" onClick=${()=>app.ask('Analyse '+inst.short)}><${CueMark} s=${18}/>Analyse with CUE</button>
    </div>
    <div className="g-main">
      <div className="col">
        <${Card} title=${'Price history'} act=${html`<${Seg} small=${true} opts=${IPERIODS} val=${p} on=${setP} label="Chart period"/>`}>
          <div className="perf-h"><span className="muted">${p==='1D'?'Today':'Past '+({'1W':'week','1M':'month','6M':'6 months','1Y':'year','3Y':'3 years'})[p]}</span> <span className=${'chg '+tone(r)}>${spct(r)}</span></div>
          <${LineChart} series=${[{v,c:r>=0?'#2FC48D':'#E07070',name:inst.type==='mf'?'NAV':'Price'}]} ax=${ser.ax} h=${260} fmt=${x=>inr(x,2)} yfmt=${x=>x>=1000?nf0.format(x):x.toFixed(x<100?2:0)}/>
          <div className="chart-foot"><span className="muted">Illustrative path between simulated start and end prices</span></div>
        <//>
        <${Card} title=${inst.type==='stock'?'Fundamentals':inst.type==='mf'?'Fund details':'ETF details'}>
          <div className="mgrid">${metrics.map(([k,vv])=>html`<div key=${k}><div className="lab">${k}</div><div className="mv">${vv}</div></div>`)}</div>
          ${inst.type==='stock'&&html`<div className="w52"><div className="lab">52-week range</div><div className="w52-b"><span>${inr(inst.w52[0])}</span><div className="w52-t"><i style=${{left:clamp((inst.price-inst.w52[0])/(inst.w52[1]-inst.w52[0])*100,0,100)+'%'}}></i></div><span>${inr(inst.w52[1])}</span></div></div>`}
          ${inst.type==='mf'&&html`<div className="ret-cmp"><div className="lab">Returns vs ${inst.bench}</div><${BarRows} items=${[['1Y','y1'],['3Y CAGR','y3'],['5Y CAGR','y5']].flatMap(([l,k])=>[{label:l+' fund',value:inst.ret[k],display:pct(inst.ret[k],1)},{label:l+' benchmark',value:inst.benchRet[k],display:pct(inst.benchRet[k],1),tone:'mute'}])} max=${.35}/></div>`}
        <//>
        <div className="g2">
          <${Card} title="About"><p className="body">${inst.about}</p>${inst.industry&&html`<p className="muted small">Industry: ${inst.industry}</p>`}<//>
          <${Card} title="Risk information"><div className="risk-lv"><${Icon} n="shield" s=${16}/>${inst.type==='stock'?'Volatility: '+inst.risk:'Riskometer: '+inst.riskCat}</div><ul className="rl">${inst.risks.map(x=>html`<li key=${x}>${x}</li>`)}</ul><//>
        </div>
      </div>
      <div className="col">
        <${Card} title="Your position">
          ${h?html`<div className="pos-grid">
            <${Stat} label="Current value" value=${inr(h.value)}/><${Stat} label="Invested" value=${inr(h.invested)}/>
            <${Stat} label="Profit / loss" value=${sinr(h.pnl)} sub=${spct(h.ret)} tn=${tone(h.pnl)}/><${Stat} label="Today" value=${sinr(h.day)} tn=${tone(h.day)}/>
            <${Stat} label=${inst.type==='mf'?'Units':'Quantity'} value=${inst.type==='mf'?(h.value/inst.price).toFixed(3):nf0.format(Math.round(h.qty))}/><${Stat} label="Avg. cost" value=${inr(h.invested/(inst.type==='mf'?h.value/inst.price:h.qty),2)}/>
          </div>
          <div className="pos-f"><span>${pct(h.weight,1)} of your portfolio</span>${goal&&html`<span>Linked to <b>${goal.name}</b></span>`}${sip&&html`<span>SIP ${inr(sip.amount)}/month · ${sip.status}</span>`}</div>`
          :html`<p className="muted">You don’t hold ${inst.short}. ${inst.type==='mf'?'You can start a simulated SIP or one-time investment.':'You can place a simulated order to see how it would fit.'}</p>`}
        <//>
        <${Card} cls="cue-card">
          <div className="cue-card-h"><${CueMark} s=${22}/><b>CUE’s context</b></div>
          <p className="small">${finShare(inst)>0?html`Adding <b>₹25,000</b> here would move your financials exposure from <b>${pct(d.finPct,1)}</b> to <b className="warn">${pct(nf,1)}</b>.`:html`Adding <b>₹25,000</b> here would lower your financials exposure from <b>${pct(d.finPct,1)}</b> to <b>${pct(nf,1)}</b>.`}</p>
          <div className="sugg">${cueSuggestions('inst',inst).slice(1).map(q=>html`<button key=${q} className="chip" onClick=${()=>app.ask(q)}>${q}</button>`)}</div>
        <//>
        ${lt&&html`<${Card} title="Sector mix" sub="Illustrative factsheet weights"><${BarRows} compact=${true} items=${Object.entries(lt).sort((a,b)=>b[1]-a[1]).map(([k,x])=>({label:k,value:x/100,display:x+'%'}))} max=${1}/><//>`}
      </div>
    </div>
  </div>`;
}

/* ---------- WATCHLIST ---------- */
function Watchlist({app}){
  const {s,d}=app;const [q,setQ]=useState('');const [open,setOpen]=useState(false);
  const items=s.watchlist.map(id=>INST[id]).filter(Boolean);
  const cands=INSTRUMENTS.filter(i=>!s.watchlist.includes(i.id)&&(!q||(i.name+' '+i.sym).toLowerCase().includes(q.toLowerCase()))).slice(0,6);
  return html`<div className="page">
    <div className="wl-top">
      <div className="combo">
        <div className="ex-search"><${Icon} n="plus" s=${17}/><input id="wl-add" placeholder="Add a stock, fund or ETF to your watchlist" value=${q} onFocus=${()=>setOpen(true)} onBlur=${()=>setTimeout(()=>setOpen(false),150)} onChange=${e=>{setQ(e.target.value);setOpen(true)}} onKeyDown=${e=>{if(e.key==='Enter'&&cands[0]){app.toggleWatch(cands[0].id);setQ('')}}} aria-label="Add to watchlist"/></div>
        ${open&&cands.length>0&&html`<div className="dd-list">${cands.map(i=>html`<button key=${i.id} onMouseDown=${e=>e.preventDefault()} onClick=${()=>{app.toggleWatch(i.id);setQ('')}}><${InstAvatar} inst=${i} s=${26}/><span className="dl-l">${i.name}</span><span className="muted small">${TYPE_LABEL[i.type]}</span><${Icon} n="plus" s=${15}/></button>`)}</div>`}
      </div>
      <span className="muted small">${items.length} instruments · <${SimTag} t="Simulated prices"/></span>
    </div>
    <${Card} cls="flush">
      ${items.length?html`<div className="scroll"><table className="tbl">
        <thead><tr><th>Instrument</th><th className="hide-s">1M trend</th><th className="r">Price / NAV</th><th className="r">1D</th><th className="r hide-s">1W</th><th className="r">1M</th><th className="r">Actions</th></tr></thead>
        <tbody>${items.map(i=>html`<tr key=${i.id} className="click" onClick=${()=>app.nav('inst',i.id)}>
          <td><div className="inst"><${InstAvatar} inst=${i}/><div><div className="nm">${i.short} ${d.byId[i.id]&&html`<span className="held">Held</span>`}</div><div className="sub">${TYPE_LABEL[i.type]} · ${i.sector||i.cat||i.index}</div></div></div></td>
          <td className="hide-s"><${Sparkline} v=${spark(i)}/></td><td className="r b">${inr(i.price,2)}</td>
          <td className="r"><${Chg} p=${i.chg}/></td><td className=${'r hide-s '+tone(i.r['1W'])}>${spct(i.r['1W'])}</td><td className=${'r '+tone(i.r['1M'])}>${spct(i.r['1M'])}</td>
          <td className="r"><div className="row-act"><button className="btn cue xs" onClick=${e=>{e.stopPropagation();app.ask('Analyse '+i.short)}} aria-label=${'Analyse '+i.short+' with CUE'}><${CueMark} s=${15}/><span className="hide-s">Analyse</span></button><button className="icon-btn sm" aria-label=${'Remove '+i.short} onClick=${e=>{e.stopPropagation();app.toggleWatch(i.id)}}><${Icon} n="trash" s=${15}/></button></div></td>
        </tr>`)}</tbody></table></div>`
      :html`<${Empty} icon="star" title="Your watchlist is empty" body="Add instruments above or tap the star on any instrument in Explore." act=${html`<button className="btn sm" onClick=${()=>app.nav('explore')}>Explore investments</button>`}/>`}
    <//>
  </div>`;
}

/* ---------- SIPS ---------- */
function Sips({app}){
  const {s,d}=app;const act=d.sips.filter(x=>x.status==='active'),paused=d.sips.filter(x=>x.status==='paused');
  const next=act.slice().sort((a,b)=>a.next-b.next)[0];
  return html`<div className="page">
    <div className="sum-strip">
      <${Stat} big=${true} label="Monthly commitment" value=${inr(d.activeMonthly)} sub=${act.length+' active'+(paused.length?' · '+paused.length+' paused':'')}/>
      <${Stat} label="Invested via SIPs" value=${inr(d.sips.reduce((a,x)=>a+x.paidTotal,0))}/>
      <${Stat} label="Next instalment" value=${next?fmtDS(next.next):'\u2014'} sub=${next?next.inst.short+' · '+inr(next.amount):''}/>
      <button className="btn pri" onClick=${()=>app.modal({type:'sipForm'})}><${Icon} n="plus" s=${16}/>New SIP</button>
    </div>
    <div className="banner"><${CueMark} s=${22}/><div><b>Decision check before you pause or reduce.</b> <span className="muted">CUE shows what the change means for your goal before anything is confirmed. Increasing or resuming goes straight through.</span></div></div>
    <div className="sip-list">${d.sips.map(x=>{const g=d.goals.find(gg=>gg.id===x.goal);return html`<${Card} key=${x.id} cls=${'sip'+(x.status==='paused'?' paused':'')}>
      <div className="sip-h"><div className="inst"><${InstAvatar} inst=${x.inst} s=${40}/><div><div className="nm lg">${x.inst.short}</div><div className="sub">${x.inst.cat} · ${x.inst.riskCat} risk</div></div></div><${Pill} t=${x.status==='active'?'Active':'Paused'} tone=${x.status==='active'?'pos':'warn'}/></div>
      <div className="sip-g">
        <${Stat} label="Monthly amount" value=${inr(x.amount)}/>
        <${Stat} label=${x.status==='active'?'Next instalment':'Resumes'} value=${x.next?fmtDS(x.next):'Not scheduled'} sub=${'Every month on day '+x.day}/>
        <${Stat} label="Instalments" value=${String(x.paidCount)} sub=${inr(x.paidTotal)+' invested'}/>
        <${Stat} label="Holding value" value=${x.holding?inr(x.holding.value):'\u2014'} sub=${x.holding?spct(x.holding.ret,1)+' return':'First instalment pending'} tn=${x.holding?tone(x.holding.ret):''}/>
      </div>
      ${g&&html`<div className="sip-goal"><${Icon} n="target" s=${15}/>Funds <b>${g.name}</b> · <span className=${statusTone(g.status)}>${g.status}</span> (${Math.round(g.ratio*100)}% projected)</div>`}
      <div className="sip-a">
        <button className="btn sm" onClick=${()=>app.modal({type:'sipForm',sipId:x.id})}><${Icon} n="edit" s=${15}/>Modify amount</button>
        ${x.status==='active'?html`<button className="btn sm" onClick=${()=>app.modal({type:'sim',sipId:x.id,mode:'pause'})}><${Icon} n="pause" s=${15}/>Pause SIP</button>`:html`<button className="btn sm pri" onClick=${()=>app.resumeSip(x.id)}><${Icon} n="play" s=${15}/>Resume SIP</button>`}
        <button className="btn sm" onClick=${()=>app.modal({type:'history',sipId:x.id})}><${Icon} n="history" s=${15}/>History</button>
        <button className="btn sm cue" onClick=${()=>app.modal({type:'sim',sipId:x.id,mode:'continue'})}><${CueMark} s=${16}/>Compare scenarios</button>
      </div>
    <//>`})}</div>
    <${Card} title="Decision journal" sub="Every SIP decision made through VISTA in this demo, with the scenario you reviewed">
      ${s.log.length?html`<ul className="journal">${s.log.slice(0,8).map((l,k)=>html`<li key=${k}><span className="muted small">${l.date}</span><span>${l.text}</span></li>`)}</ul>`:html`<p className="muted small">No decisions yet. Pause, reduce or compare scenarios on a SIP and the outcome is recorded here \u2014 the metric VISTA cares about is informed decisions, not chat volume.</p>`}
    <//>
  </div>`;
}

/* ---------- GOALS ---------- */
const GOAL_IC={shield:'shield',car:'car',home:'home',trend:'trend',target:'target'};
function Goals({app}){
  const {d}=app;const tot=d.goals.reduce((a,g)=>({t:a.t+g.target,c:a.c+g.current}),{t:0,c:0});const on=d.goals.filter(g=>g.ratio>=1).length;
  return html`<div className="page">
    <div className="sum-strip">
      <${Stat} big=${true} label="Saved towards goals" value=${lakh(tot.c)} sub=${'of '+lakh(tot.t)+' across '+d.goals.length+' goals'}/>
      <${Stat} label="On track" value=${on+' of '+d.goals.length}/>
      <${Stat} label="Monthly towards goals" value=${inr(d.goals.reduce((a,g)=>a+g.monthly,0))}/>
      <button className="btn pri" onClick=${()=>app.modal({type:'goal'})}><${Icon} n="plus" s=${16}/>New goal</button>
    </div>
    <div className="goal-grid">${d.goals.map(g=>html`<${Card} key=${g.id} cls="goal">
      <div className="goal-h"><span className="gic"><${Icon} n=${GOAL_IC[g.icon]||'target'} s=${18}/></span><div><div className="nm lg">${g.name}</div><div className="sub">Target ${lakh(g.target)} by ${fmtMY(g.end)} · ${g.n} months</div></div><${Pill} t=${g.status} tone=${statusTone(g.status)}/></div>
      <div className="goal-p"><div className="gp-l"><b>${pct(g.progress,0)}</b> saved</div><div className="muted small">${inr(g.current)} accumulated · ${inr(g.remaining)} to go</div></div>
      <div className="gbar"><i className="now" style=${{width:clamp(g.progress*100,0,100)+'%'}}></i><i className=${'proj '+statusTone(g.status)} style=${{width:clamp(g.ratio*100,0,100)+'%'}}></i></div>
      <div className="gbar-l"><span><i className="lgd now"></i>Saved today</span><span><i className=${'lgd '+statusTone(g.status)}></i>Projected at target date: ${lakh(g.projected)} (${Math.round(g.ratio*100)}%)</span></div>
      <div className="goal-g">
        <${Stat} label="Monthly now" value=${inr(g.monthly)} sub=${g.sipMonthly?inr(g.sipMonthly)+' SIP + '+inr(g.monthly-g.sipMonthly)+' savings':g.sips.length?'Linked SIP paused':'From savings'}/>
        <${Stat} label="Monthly needed" value=${inr(g.required)} tn=${g.gap>0?'warn':'pos'} sub=${g.gap>0?inr(g.gap)+' more per month':'Covered'}/>
      </div>
      <div className="assume"><${Icon} n="info" s=${14}/>Assumes ${g.ret}% a year, compounded monthly${g.linked.length?'; includes linked investments':''}. Illustrative, not guaranteed.</div>
      ${g.linked.length>0&&html`<div className="chips">${g.linked.map(id=>html`<button key=${id} className="chip" onClick=${()=>app.nav('inst',id)}>${INST[id].short}</button>`)}</div>`}
      ${g.note&&html`<div className="muted small">${g.note}</div>`}
      <div className="sip-a"><button className="btn cue sm" onClick=${()=>app.ask('Is my '+g.name.toLowerCase()+' goal on track?')}><${CueMark} s=${16}/>Analyse with CUE</button><button className="btn sm" onClick=${()=>app.modal({type:'goal',goalId:g.id})}><${Icon} n="edit" s=${15}/>Edit</button></div>
    <//>`)}</div>
  </div>`;
}

/* ---------- BRIEFINGS ---------- */
function Briefings({app}){
  const {s,d}=app;const b=buildBriefing(s,d);const [open,setOpen]=useState(null);
  return html`<div className="page">
    <div className="g-main">
      <div className="col">
        <${Card} cls="brief-full" title=${'Today · '+fmtDW(TODAY)} sub="Personalised briefing · simulated data">
          <h2 className="bh">${b.headline}</h2>
          <${BriefBody} b=${b} d=${d} full=${true}/>
        <//>
        <${Card} title="Previous briefings">
          <div className="past">${PAST_BRIEFINGS.map((p,k)=>html`<div className="pb" key=${k}>
            <button className="pb-h" aria-expanded=${open===k} onClick=${()=>setOpen(open===k?null:k)}><span className="muted small">${fmtDW(p.date)}</span><span className="pb-t">${p.head}</span><span className=${'small '+p.tone}>${p.chg}</span><${Icon} n=${open===k?'chevD':'chevR'} s=${16}/></button>
            ${open===k&&html`<div className="pb-b"><p>${p.obs}</p><ul>${p.items.map(x=>html`<li key=${x}>${x}</li>`)}</ul><div className="muted small">Portfolio value that day: ${p.val}</div></div>`}
          </div>`)}</div>
        <//>
      </div>
      <div className="col">
        <${Card} title="Portfolio alerts" sub=${d.alerts.length+' active · each explains why it appears'} act=${s.dismissed.length?html`<button className="lnk" onClick=${()=>app.update(n=>{n.dismissed=[]})}>Restore ${s.dismissed.length} dismissed</button>`:null}>
          ${d.alerts.length?html`<div className="alist">${d.alerts.map(a=>html`<${AlertItem} key=${a.id} a=${a} app=${app}/>`)}</div>`:html`<${Empty} icon="check" title="No active alerts"/>`}
        <//>
        <${Card} title="Important observations">
          <ul className="obs">
            <li><b>Concentration is the theme of the month.</b> Financials have stayed above 40% of your portfolio in every briefing this month.</li>
            <li><b>Your SIP funds are steadier than your stocks.</b> This week your three SIP funds moved ${sinr(d.sips.reduce((a,x)=>a+(x.holding?x.holding.week:0),0))} combined, versus ${sinr(d.hs.filter(h=>h.inst.type==='stock').reduce((a,h)=>a+h.week,0))} for your direct stocks.</li>
            <li><b>Health score: ${d.health.overall}/100.</b> The two weakest checks are ${d.health.dims.slice().sort((a,b)=>a.score-b.score).slice(0,2).map(x=>x.k.toLowerCase()).join(' and ')}.</li>
          </ul>
        <//>
        <${Card} cls="exp" title="About the daily briefing" sub="MVP experiment">
          <p className="small"><b>Hypothesis:</b> a short, personalised briefing on the first visit each session helps investors understand moves before they react to them.</p>
          <p className="small"><b>Measures we’d watch:</b> share of briefings read in full vs dismissed, CUE questions started from a briefing, and fewer SIP pauses in volatile weeks without a scenario review.</p>
          <div className="trow"><span>Show briefing pop-up once per session</span><${Toggle} on=${s.settings.briefingPopup} label="Show daily briefing pop-up" set=${v=>app.update(n=>{n.settings.briefingPopup=v})}/></div>
          <button className="btn sm" onClick=${()=>app.showBriefing()}>Preview the pop-up</button>
        <//>
      </div>
    </div>
  </div>`;
}
function BriefBody({b,d,full}){
  return html`<div className=${'bb'+(full?' full':'')}>
    <div className="bb-sec"><div className="bb-t"><${Icon} n="wallet" s=${15}/>Portfolio snapshot</div>
      <div className="bb-stats"><${Stat} label="Value" value=${inr(b.T.value)}/><${Stat} label="Today" value=${sinr(b.T.day)} sub=${spct(b.T.dayPct)} tn=${tone(b.T.day)}/><${Stat} label="This week" value=${sinr(b.T.week)} sub=${spct(b.T.weekPct)} tn=${tone(b.T.week)}/><${Stat} label="Overall" value=${sinr(b.T.pnl)} sub=${spct(b.T.ret)} tn=${tone(b.T.pnl)}/></div>
      <ul className="moves">${b.moves.map(m=>html`<li key=${m.t}><span>${m.t}</span><span className="muted small">${m.d}</span><b className=${m.tone}>${m.v}</b></li>`)}</ul></div>
    <div className="bb-sec"><div className="bb-t"><${Icon} n="bar" s=${15}/>Market context</div>
      <div className="idx">${INDICES.map(x=>html`<div key=${x.id}><span className="muted small">${x.name}</span><b>${num(x.value)}</b><${Chg} p=${x.chg}/></div>`)}</div>
      <ul className="news">${(full?MARKET_NEWS:MARKET_NEWS.slice(0,2)).map(n=>html`<li key=${n.tag}><span className="ntag">${n.tag}</span>${n.text}</li>`)}</ul></div>
    <div className="bb-sec"><div className="bb-t"><${Icon} n="target" s=${15}/>Personalised insights</div>
      <ul className="bins">${b.insights.map(x=>html`<li key=${x.t}><${Icon} n=${x.icon} s=${15}/><div><b>${x.t}.</b> ${x.b}</div></li>`)}</ul></div>
    <div className="bb-cue"><div className="bb-t"><${CueMark} s=${18}/>CUE’s observation</div><p>${b.obs}</p></div>
  </div>`;
}
function AlertItem({a,app,compact}){
  return html`<div className=${'al sv-'+a.sev}>
    <span className="al-ic"><${Icon} n=${a.icon} s=${15}/></span>
    <div className="al-m"><div className="al-t">${a.title}</div>${!compact&&html`<div className="small">${a.body}</div>`}<div className="why small"><${Icon} n="info" s=${13}/>${a.why}</div>
      <div className="al-a">${a.ask?html`<button className="lnk" onClick=${()=>{app.setNotif(false);app.ask(a.ask)}}>Ask CUE</button>`:html`<button className="lnk" onClick=${()=>{app.setNotif(false);app.nav(a.nav)}}>Open</button>`}</div></div>
    <button className="icon-btn sm" aria-label="Dismiss alert" onClick=${()=>app.dismiss(a.id)}><${Icon} n="x" s=${14}/></button>
  </div>`;
}

/* ---------- SETTINGS ---------- */
function Settings({app}){
  const {s}=app;const [f,setF]=useState(s.profile);
  useEffect(()=>setF(s.profile),[JSON.stringify(s.profile)]);
  const save=e=>{e.preventDefault();if(!String(f.name).trim()){app.toast('Please enter a first name','warn');return}app.update(n=>{n.profile=Object.assign({},f,{name:String(f.name).trim()})});app.toast('Profile saved')};
  return html`<div className="page narrow">
    <${Card} title="Profile">
      <form className="form" onSubmit=${save}>
        <div className="f2"><${Field} label="First name"><input id="pf-name" value=${f.name} onChange=${e=>setF({...f,name:e.target.value})}/><//><${Field} label="Full name"><input id="pf-full" value=${f.full} onChange=${e=>setF({...f,full:e.target.value})}/><//></div>
        <div className="f2"><${Field} label="Email"><input id="pf-email" type="email" value=${f.email} onChange=${e=>setF({...f,email:e.target.value})}/><//><${Field} label="City"><input id="pf-city" value=${f.city} onChange=${e=>setF({...f,city:e.target.value})}/><//></div>
        <div className="f2"><${Field} label="Risk profile" hint="Self-declared; used only to phrase CUE’s guidance"><select id="pf-risk" value=${f.risk} onChange=${e=>setF({...f,risk:e.target.value})}>${['Conservative','Moderate','Moderately aggressive','Aggressive'].map(x=>html`<option key=${x}>${x}</option>`)}</select><//>
          <${Field} label="Typical horizon"><select id="pf-hz" value=${f.horizon} onChange=${e=>setF({...f,horizon:e.target.value})}>${['Under 3 years','3\u20137 years','7+ years'].map(x=>html`<option key=${x}>${x}</option>`)}</select><//></div>
        <div><button className="btn pri" type="submit">Save profile</button></div>
      </form>
    <//>
    <${Card} title="Preferences">
      <div className="trow"><div><b>Daily briefing pop-up</b><div className="muted small">Show once per session when you open VISTA.</div></div><${Toggle} on=${s.settings.briefingPopup} label="Daily briefing pop-up" set=${v=>app.update(n=>{n.settings.briefingPopup=v})}/></div>
      <div className="trow"><div><b>Proactive observations in CUE</b><div className="muted small">Let CUE open with what it has noticed, before you ask.</div></div><${Toggle} on=${s.settings.proactive} label="Proactive observations" set=${v=>app.update(n=>{n.settings.proactive=v})}/></div>
    <//>
    <${Card} title="Demo data">
      <p className="small muted">All portfolio, market and instrument data in VISTA is simulated. Changes you make (orders, SIPs, goals, watchlist) are kept in this browser. Reset to return to Aarav’s starting portfolio of ${inr(842650)}.</p>
      <div className="sip-a"><button className="btn danger" onClick=${()=>app.modal({type:'confirm',title:'Reset demo data?',body:'This restores the original portfolio, SIPs, goals and watchlist, and clears your CUE conversation and decision journal.',label:'Reset demo data',danger:true,onConfirm:()=>app.reset()})}><${Icon} n="refresh" s=${15}/>Reset demo data</button><button className="btn" onClick=${()=>app.showWelcome()}>Show welcome screen</button></div>
    <//>
    <${Card} title="How VISTA is built" sub="Product principles behind this prototype">
      <ul className="obs">
        <li><b>Explain, then guide.</b> Every insight answers what happened, why, what it means for you, and what you could consider.</li>
        <li><b>Intervene at decisions, not everywhere.</b> CUE steps in before a SIP pause or reduction and before an order that deepens concentration.</li>
        <li><b>You stay in control.</b> CUE never executes an action; every change needs your confirmation.</li>
        <li><b>Transparent maths.</b> Scores and projections show their formula and assumptions.</li>
      </ul>
    <//>
  </div>`;
}
