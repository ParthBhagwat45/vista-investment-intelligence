'use strict';
/* VISTA — modals: daily briefing, orders, SIP forms, SIP decision simulator, history, goals, confirm */

function BriefingModal({app,onClose}){
  const {s,d}=app;const b=buildBriefing(s,d);
  return html`<${Modal} cls="briefing" wide=${true} onClose=${onClose} icon=${html`<${VistaMark} s=${30}/>`}
    title=${html`<span>Your daily briefing<span className="mh-sub">${fmtDW(TODAY)} 2026 · prepared for ${s.profile.name}</span></span>`}
    foot=${html`<span className="muted small">Shown once per session · simulated data</span><div className="mf-b"><button className="btn" onClick=${onClose}>Dismiss</button><button className="btn pri" onClick=${()=>{onClose();app.nav('briefings')}}>Read full briefing<${Icon} n="arrowR" s=${16}/></button></div>`}>
    <h2 className="bh">${b.headline}</h2>
    <${BriefBody} b=${b} d=${d}/>
  <//>`;
}

function OrderModal({app,id,onClose}){
  const {d}=app;const inst=INST[id];const mf=inst.type==='mf';
  const [qty,setQty]=useState(Math.max(1,Math.floor(25000/inst.price)));const [amt,setAmt]=useState(5000);const [done,setDone]=useState(null);
  const q=Math.max(0,Math.floor(Number(qty)||0)),a=Math.max(0,Number(amt)||0);
  const spend=mf?a:q*inst.price;const valid=mf?a>=(inst.minSip||100):q>=1;
  const nf=whatIfFin(d,inst,spend),warn=finShare(inst)>0&&nf>.40;
  const h=d.byId[inst.id];
  if(done)return html`<${Modal} title="Simulated order recorded" onClose=${onClose} foot=${html`<span></span><div className="mf-b"><button className="btn" onClick=${()=>{onClose();app.nav('portfolio')}}>View portfolio</button><button className="btn pri" onClick=${onClose}>Done</button></div>`}>
    <div className="done"><span className="done-ic"><${Icon} n="check" s=${24}/></span><div><b>${mf?'Invested '+inr(done.spend)+' in '+inst.short:'Bought '+done.q+' '+(done.q===1?'share':'shares')+' of '+inst.short}</b><div className="muted small">at ${inr(inst.price,2)} · ${inr(done.spend,2)} total</div></div></div>
    <p className="small">This was a simulation. No real order was placed and no money moved. Your VISTA portfolio, allocation and CUE’s answers now include this purchase.</p>
  <//>`;
  return html`<${Modal} title=${(mf?'Invest in ':'Buy ')+inst.short} onClose=${onClose} icon=${html`<${InstAvatar} inst=${inst} s=${30}/>`}
    foot=${html`<span className="muted small">Simulated order · nothing is executed</span><div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button><button className="btn pri" disabled=${!valid} onClick=${()=>{app.buy(inst.id,spend,mf?0:q);setDone({spend,q})}}>${mf?'Confirm investment':'Confirm buy'}</button></div>`}>
    <div className="ord-p"><span className="muted">${mf?'NAV':'Price'}</span><b>${inr(inst.price,2)}</b><${Chg} p=${inst.chg}/></div>
    ${mf?html`<${Field} label="One-time amount" hint=${'Minimum '+inr(inst.minSip||100)+' · about '+(a/inst.price).toFixed(3)+' units'}><${NumInput} id="ord-amt" prefix="₹" value=${amt} on=${setAmt} min=${inst.minSip||100} step=${500}/><//>
      <div className="quick">${[2000,5000,10000,25000].map(x=>html`<button key=${x} className=${'chip'+(a===x?' on':'')} onClick=${()=>setAmt(x)}>${inr(x)}</button>`)}</div>`
    :html`<${Field} label="Quantity" hint=${'Total '+inr(spend,2)}><${NumInput} id="ord-qty" value=${qty} on=${setQty} min=${1}/><//>`}
    <div className=${'cue-int'+(warn?' caution':'')}>
      <div className="ci-h"><${CueMark} s=${18}/><b>${warn?'Before you confirm':'How this fits'}</b></div>
      <p className="small">${warn?html`This would raise your financials exposure from <b>${pct(d.finPct,1)}</b> to <b className="warn">${pct(nf,1)}</b>, above the 40% concentration level. ${h?'You already hold '+inr(h.value)+' of '+inst.short+'.':''}`:html`Financials exposure would move from <b>${pct(d.finPct,1)}</b> to <b>${pct(nf,1)}</b>. ${h?'You already hold '+inr(h.value)+' of '+inst.short+' ('+pct(h.weight,1)+').':'This would be a new holding.'}`}</p>
      ${warn&&html`<button className="lnk" onClick=${()=>{onClose();app.ask('Should I buy '+inst.short+'?')}}>Talk it through with CUE</button>`}
    </div>
  <//>`;
}

function SipFormModal({app,sipId,fund,onClose}){
  const {s,d}=app;const ex=sipId?d.sips.find(x=>x.id===sipId):null;
  const funds=INSTRUMENTS.filter(i=>i.type==='mf');
  const [f,setF]=useState(ex?ex.fund:(fund||funds.find(i=>!s.sips.some(x=>x.fund===i.id))||funds[0]).id||fund);
  const [amt,setAmt]=useState(ex?ex.amount:2000);const [day,setDay]=useState(ex?ex.day:15);const [goal,setGoal]=useState(ex?ex.goal||'':'');
  const inst=INST[f];const a=Number(amt)||0;const min=inst.minSip||100;
  if(ex){
    const diff=a-ex.amount;const n=120,i=inst.assumed/1200;
    return html`<${Modal} title=${'Modify '+inst.short+' SIP'} onClose=${onClose} icon=${html`<${InstAvatar} inst=${inst} s=${30}/>`}
      foot=${html`<span className="muted small">Current: ${inr(ex.amount)}/month</span><div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button>
        ${diff<0?html`<button className="btn pri" disabled=${a<min} onClick=${()=>{onClose();app.modal({type:'sim',sipId:ex.id,mode:'reduce',preset:a})}}>Review impact first<${Icon} n="arrowR" s=${16}/></button>`
        :html`<button className="btn pri" disabled=${diff===0} onClick=${()=>{app.setSipAmount(ex.id,a,'Increased '+inst.short+' SIP from '+inr(ex.amount)+' to '+inr(a)+'/month');onClose()}}>Confirm new amount</button>`}</div>`}>
      <${Field} label="New monthly amount" hint=${'Minimum '+inr(min)}><${NumInput} id="sip-amt" prefix="₹" value=${amt} on=${setAmt} min=${min} step=${500}/><//>
      <div className="quick">${[-1000,-500,500,1000,2000].map(x=>html`<button key=${x} className="chip" onClick=${()=>setAmt(Math.max(min,(Number(amt)||0)+x))}>${x>0?'+':'\u2212'}${inr(Math.abs(x))}</button>`)}</div>
      ${diff>0&&html`<div className="cue-int"><div className="ci-h"><${CueMark} s=${18}/><b>Impact</b></div><p className="small">An extra ${inr(diff)}/month for 10 years at an assumed ${inst.assumed}% a year adds about <b className="pos">${lakh(diff*annuity(n,i))}</b> to the projected value. Illustrative, not guaranteed.</p></div>`}
      ${diff<0&&html`<div className="cue-int caution"><div className="ci-h"><${CueMark} s=${18}/><b>This is a reduction</b></div><p className="small">CUE will show what a ${inr(-diff)}/month reduction means for ${ex.goal?'your linked goal':'your long-term value'} before anything changes.</p></div>`}
    <//>`;
  }
  const valid=a>=min;
  return html`<${Modal} title="Start a new SIP" onClose=${onClose}
    foot=${html`<span className="muted small">Simulated · no mandate is created</span><div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button><button className="btn pri" disabled=${!valid} onClick=${()=>{app.createSip({fund:f,amount:a,day:Number(day),goal:goal||null});onClose()}}>Create SIP</button></div>`}>
    <${Field} label="Fund"><select id="sip-fund" value=${f} onChange=${e=>setF(e.target.value)}>${funds.map(i=>html`<option key=${i.id} value=${i.id}>${i.name} (${i.cat})${s.sips.some(x=>x.fund===i.id)?' \u2014 SIP exists':''}</option>`)}</select><//>
    <div className="f2"><${Field} label="Monthly amount" hint=${valid?'Minimum '+inr(min):'Below the '+inr(min)+' minimum'}><${NumInput} id="sip-new-amt" prefix="₹" value=${amt} on=${setAmt} min=${min} step=${500}/><//>
      <${Field} label="Day of month"><select id="sip-day" value=${day} onChange=${e=>setDay(e.target.value)}>${Array.from({length:28},(_,k)=>html`<option key=${k} value=${k+1}>${k+1}</option>`)}</select><//></div>
    <${Field} label="Link to a goal (optional)"><select id="sip-goal" value=${goal} onChange=${e=>setGoal(e.target.value)}><option value="">No goal</option>${s.goals.map(g=>html`<option key=${g.id} value=${g.id}>${g.name}</option>`)}</select><//>
    <div className="cue-int"><div className="ci-h"><${CueMark} s=${18}/><b>Projection</b></div><p className="small">${inr(a)}/month for 10 years at an assumed ${inst.assumed}% a year could grow to about <b>${lakh(a*annuity(120,inst.assumed/1200))}</b> (you’d invest ${lakh(a*120)}). First instalment on ${fmtDW(nextOn(Number(day)))}. Expense ratio ${inst.er.toFixed(2)}%.</p>
      ${s.sips.some(x=>x.fund===f)&&html`<p className="small warn">You already have a SIP in this fund; this would add a second one.</p>`}</div>
  <//>`;
}

const CAT_ER={'Flexi Cap':.75,'Large Cap':.70,'Index Fund':.20,'Small Cap':.75};
const ALT_FUND={PPFAS:'HDFCFLEXI',HDFCFLEXI:'PPFAS',MIRAELC:'UTIN50',UTIN50:'SETFNIF50',NIPPONSC:'PPFAS'};
const REASONS=[{k:'market',l:'The market is falling'},{k:'cash',l:'I need the cash'},{k:'fund',l:'The fund is underperforming'},{k:'look',l:'Just exploring'}];
function SimModal({app,sipId,mode,preset,onClose}){
  const {s,d}=app;const sip=d.sips.find(x=>x.id===sipId);
  const g=sip?d.goals.find(x=>x.id===sip.goal):null;const inst=sip?sip.inst:null;
  const [sel,setSel]=useState(mode||'continue');
  const [n,setN]=useState(g?g.n:120);const [r,setR]=useState(g?g.ret:(inst?inst.assumed:12));
  const min=inst?inst.minSip||100:100;
  const [red,setRed]=useState(sip?(preset&&preset<sip.amount?preset:Math.max(min,Math.round(sip.amount/2/100)*100)):0);
  const [pm,setPm]=useState(6);const [reason,setReason]=useState(null);
  if(!sip)return null;
  const i=(Number(r)||0)/1200,N=Number(n)||12;const base=sip.holding?sip.holding.value:0,baseFV=grow(base,N,i);
  const fvOf=k=>k==='reduce'?red*annuity(N,i):k==='pause'?sip.amount*annuity(N-pm,i):sip.amount*annuity(N,i);
  const sc=[
    {k:'continue',L:'A',l:sip.status==='paused'?'Resume SIP':'Continue SIP',m:sip.amount,mo:N,desc:inr(sip.amount)+'/month for '+N+' months'},
    {k:'reduce',L:'B',l:'Reduce SIP',m:red,mo:N,desc:inr(red)+'/month for '+N+' months'},
    {k:'pause',L:'C',l:'Pause SIP',m:sip.amount,mo:N-pm,desc:'Skip '+pm+' months, then '+inr(sip.amount)+'/month'},
    {k:'review',L:'D',l:'Review the investment',m:sip.amount,mo:N,desc:'Hold the decision; check the fund first'},
  ].map(x=>Object.assign(x,{fv:fvOf(x.k),paid:x.m*x.mo}));
  const cont=sc[0].fv;
  const gOf=k=>{if(!g)return null;const raw=s.goals.find(x=>x.id===g.id);return goalCalc(raw,s,d.byId,{id:sip.id,fv:(NN,II)=>k==='reduce'?red*annuity(NN,II):k==='pause'?sip.amount*annuity(NN-pm,II):sip.amount*annuity(NN,II)})};
  const cur=sc.find(x=>x.k===sel);const gi=gOf(sel);
  const note={market:'Pausing in a falling market means buying fewer units while prices are lower \u2014 the part of a SIP that does the most work. This week your SIP funds moved far less than your bank stocks.',
    cash:'Needing cash is a good reason to pause. A time-boxed pause (option C) keeps the habit and resumes automatically. Your emergency fund is at '+pct(d.goals.find(x=>x.id==='g-emerg')?d.goals.find(x=>x.id==='g-emerg').progress:0,0)+' of target \u2014 consider that first.',
    fund:'If performance is the concern, option D compares this fund with its benchmark and a lower-cost alternative before you change the SIP.',
    look:'Compare the four options below. Nothing changes until you confirm.'}[reason];
  const alt=INST[ALT_FUND[inst.id]];
  const confirm=()=>{
    const est=(cur.fv-cont);
    if(sel==='continue'){if(sip.status==='paused')app.resumeSip(sip.id,true);else app.logDecision(inst.short+' SIP: kept at '+inr(sip.amount)+'/month after comparing scenarios',true);}
    if(sel==='reduce')app.setSipAmount(sip.id,red,inst.short+' SIP: reduced from '+inr(sip.amount)+' to '+inr(red)+'/month after comparing scenarios (est. '+sinr(est)+' by '+(g?fmtMY(g.end):N+' months')+')');
    if(sel==='pause')app.pauseSip(sip.id,pm,inst.short+' SIP: paused for '+pm+' months after comparing scenarios (est. '+sinr(est)+' by '+(g?fmtMY(g.end):N+' months')+')');
    if(sel==='review'){app.logDecision(inst.short+' SIP: chose to review the fund before changing anything');app.nav('inst',inst.id)}
    onClose();
  };
  const cLabel={continue:sip.status==='paused'?'Resume at '+inr(sip.amount):'Keep SIP at '+inr(sip.amount),reduce:'Confirm reduction to '+inr(red),pause:'Confirm '+pm+'-month pause',review:'Open fund research'}[sel];
  const maxFV=Math.max(...sc.map(x=>baseFV+x.fv));
  return html`<${Modal} cls="sim" wide=${true} onClose=${onClose} icon=${html`<${CueMark} s=${30}/>`}
    title=${html`<span>SIP decision check<span className="mh-sub">${inst.short} · ${inr(sip.amount)}/month</span></span>`}
    foot=${html`<span className="muted small">Projections are illustrative and use the assumptions shown. Returns are not guaranteed.</span><div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button><button className=${'btn '+(sel==='pause'||sel==='reduce'?'warnb':'pri')} disabled=${sel==='reduce'&&red>=sip.amount} onClick=${confirm}>${cLabel}</button></div>`}>
    <div className="sim-g">
      <div className="sim-ctx">
        <div className="sc-card"><div className="inst"><${InstAvatar} inst=${inst} s=${36}/><div><div className="nm">${inst.short}</div><div className="sub">${inst.cat} · ER ${inst.er.toFixed(2)}%</div></div></div>
          <div className="kv"><span>Monthly SIP</span><b>${inr(sip.amount)}</b></div><div className="kv"><span>Running since</span><b>${fmtMY(pISO(sip.start))}</b></div>
          <div className="kv"><span>Instalments paid</span><b>${sip.paidCount}</b></div><div className="kv"><span>Invested via SIP</span><b>${inr(sip.paidTotal)}</b></div>
          <div className="kv"><span>Holding value</span><b>${sip.holding?inr(sip.holding.value):'\u2014'}</b></div><div className="kv"><span>Monthly SIP total</span><b>${inr(d.activeMonthly)}</b></div></div>
        ${g&&html`<div className="sc-card"><div className="lab">Linked goal</div><div className="nm">${g.name}</div><div className="sub">${lakh(g.target)} by ${fmtMY(g.end)}</div><${Pill} t=${g.status+' \u00b7 '+Math.round(g.ratio*100)+'%'} tone=${statusTone(g.status)}/></div>`}
        <div className="sc-card"><div className="lab">What’s prompting this?</div><div className="chips">${REASONS.map(x=>html`<button key=${x.k} className=${'chip'+(reason===x.k?' on':'')} onClick=${()=>setReason(x.k)}>${x.l}</button>`)}</div>
          ${note&&html`<div className="cue-note"><${CueMark} s=${16}/><span>${note}</span></div>`}</div>
      </div>
      <div className="sim-main">
        <div className="assm">
          <label><span className="lab">Investment duration</span><input type="range" id="sim-n" min="12" max="360" step="12" value=${N} onChange=${e=>setN(Number(e.target.value))}/><b>${N} months (${(N/12).toFixed(N%12?1:0)} yrs)</b></label>
          <label><span className="lab">Assumed annual return</span><input type="range" id="sim-r" min="4" max="16" step="0.5" value=${r} onChange=${e=>setR(Number(e.target.value))}/><b>${Number(r).toFixed(1)}%</b></label>
        </div>
        <div className="scen">${sc.map(x=>{const df=x.fv-cont;const gg=gOf(x.k);return html`<button key=${x.k} className=${'scn'+(sel===x.k?' on':'')} onClick=${()=>setSel(x.k)} aria-pressed=${sel===x.k}>
          <span className="sl">${x.L}</span><span className="st">${x.l}</span><span className="sd muted small">${x.desc}</span>
          <span className="sv">${x.k==='review'?'\u2014':lakh(x.fv)}</span><span className="small muted">${x.k==='review'?'No change while you review':'future value of contributions'}</span>
          ${x.k!=='continue'&&x.k!=='review'&&html`<span className=${'small '+tone(df)}>${sinr(df)} vs continuing</span>`}
          ${gg&&x.k!=='review'&&html`<span className="small">Goal: <b className=${statusTone(gg.status)}>${Math.round(gg.ratio*100)}%</b> of target</span>`}
        </button>`})}</div>
        ${sel==='reduce'&&html`<div className="ctl"><label><span className="lab">Reduced amount</span><input type="range" id="sim-red" min=${min} max=${Math.max(min,sip.amount-100)} step="100" value=${red} onChange=${e=>setRed(Number(e.target.value))}/><b>${inr(red)}/month</b></label></div>`}
        ${sel==='pause'&&html`<div className="ctl"><label><span className="lab">Pause length</span><input type="range" id="sim-pm" min="1" max="12" step="1" value=${pm} onChange=${e=>setPm(Number(e.target.value))}/><b>${pm} month${pm>1?'s':''} · resumes ${fmtDS(nextOn(sip.day,addM(TODAY,pm)))} ${addM(TODAY,pm).getFullYear()}</b></label></div>`}
        ${sel==='review'?html`<div className="review">
          <div className="lab">How ${inst.short} compares</div>
          <table className="tbl mini"><thead><tr><th></th><th className="r">${inst.short}</th><th className="r">Category / benchmark</th>${alt&&html`<th className="r">${alt.short}</th>`}</tr></thead><tbody>
            <tr><td>Expense ratio</td><td className="r">${inst.er.toFixed(2)}%</td><td className="r">~${CAT_ER[inst.cat].toFixed(2)}% avg</td>${alt&&html`<td className="r">${alt.er.toFixed(2)}%</td>`}</tr>
            <tr><td>3Y return</td><td className="r">${pct(inst.ret.y3,1)}</td><td className="r">${pct(inst.benchRet.y3,1)}</td>${alt&&html`<td className="r">${alt.ret?pct(alt.ret.y3,1):pct(Math.pow(1+alt.r['3Y'],1/3)-1,1)}</td>`}</tr>
            <tr><td>1Y return</td><td className="r">${pct(inst.ret.y1,1)}</td><td className="r">${pct(inst.benchRet.y1,1)}</td>${alt&&html`<td className="r">${pct(alt.ret?alt.ret.y1:alt.r['1Y'],1)}</td>`}</tr>
          </tbody></table>
          <p className="small">${inst.ret.y3>=inst.benchRet.y3?inst.short+' has beaten its benchmark over 3 years in this data. Short-term underperformance alone is rarely a reason to stop a long-term SIP.':inst.short+' has trailed its benchmark over 3 years. If that persists, switching future instalments to '+(alt?alt.short:'a lower-cost index option')+' is one option to consider \u2014 existing units can stay invested.'}</p>
          <div className="sip-a"><button className="btn sm" onClick=${()=>{onClose();app.nav('inst',inst.id)}}>Open ${inst.short}</button>${alt&&html`<button className="btn sm cue" onClick=${()=>{onClose();app.ask('Compare '+inst.short+' and '+alt.short)}}><${CueMark} s=${15}/>Compare with ${alt.short}</button>`}</div>
        </div>`:html`<div className="sim-cmp">
          <div className="lab">Projected value in ${N} months, including your current ${inr(base)} holding</div>
          <${BarRows} items=${sc.filter(x=>x.k!=='review').map(x=>({label:x.L+' \u00b7 '+x.l,value:baseFV+x.fv,display:lakh(baseFV+x.fv),tone:x.k===sel?(x.k==='continue'?'pos':'warn'):'mute'}))} max=${maxFV*1.02}/>
          <table className="tbl mini"><thead><tr><th>Assumption</th><th className="r">${cur.l}</th></tr></thead><tbody>
            <tr><td>Monthly contribution</td><td className="r">${inr(cur.m)}</td></tr><tr><td>Months contributing</td><td className="r">${cur.mo} of ${N}</td></tr>
            <tr><td>Total you put in</td><td className="r">${inr(cur.paid)}</td></tr><tr><td>Assumed annual return</td><td className="r">${Number(r).toFixed(1)}%</td></tr>
            <tr><td>Future value of contributions</td><td className="r b">${inr(cur.fv)}</td></tr>
            ${gi&&html`<tr><td>${g.name} at ${fmtMY(g.end)} (goal’s own ${g.ret}% assumption)</td><td className=${'r '+statusTone(gi.status)}>${lakh(gi.projected)} · ${Math.round(gi.ratio*100)}%</td></tr>`}
          </tbody></table>
          <details><summary>Formula</summary><p className="small muted">Future value = monthly amount × ((1 + r)^n − 1) ÷ r, where r = annual return ÷ 12 and n = months contributing. A paused SIP contributes nothing for the pause and then resumes; existing units keep compounding in every scenario.</p></details>
        </div>`}
      </div>
    </div>
  <//>`;
}

function HistoryModal({app,sipId,onClose}){
  const {s,d}=app;const sip=d.sips.find(x=>x.id===sipId);if(!sip)return null;
  const tx=s.txns.filter(t=>t.sip===sip.id);
  const log=s.log.filter(l=>l.sip===sip.id);
  return html`<${Modal} title=${sip.inst.short+' SIP history'} onClose=${onClose} icon=${html`<${InstAvatar} inst=${sip.inst} s=${30}/>`} foot=${html`<span className="muted small">${tx.length} instalments · ${inr(tx.reduce((a,t)=>a+t.amt,0))}</span><button className="btn" onClick=${onClose}>Close</button>`}>
    ${log.length>0&&html`<div className="lab">Changes</div><ul className="journal">${log.map((l,k)=>html`<li key=${k}><span className="muted small">${l.date}</span><span>${l.text}</span></li>`)}</ul>`}
    ${sip.status==='paused'&&html`<div className="cue-int caution"><p className="small">Paused${sip.resume?' until '+fmtD(pISO(sip.resume)):''}. No instalments will be debited during the pause.</p></div>`}
    <div className="lab">Instalments</div>
    ${tx.length?html`<div className="hist">${tx.map(t=>{const nav=sip.inst.nav/(1+(sip.inst.ret.y1)*daysTo(pISO(t.date),TODAY)/365);return html`<div className="hrow" key=${t.id}><span>${fmtD(pISO(t.date))}</span><span className="muted small">NAV ${inr(nav,2)} · ${(t.amt/nav).toFixed(3)} units</span><b>${inr(t.amt)}</b><${Pill} t="Paid" tone="pos"/></div>`})}</div>`:html`<p className="muted small">No instalments yet. The first one is scheduled for ${sip.next?fmtDW(sip.next):'when the SIP resumes'}.</p>`}
    <p className="muted small">NAVs shown are approximate simulated values.</p>
  <//>`;
}

function GoalModal({app,goalId,onClose}){
  const {s,d}=app;const ex=goalId?s.goals.find(g=>g.id===goalId):null;
  const [f,setF]=useState(ex?{...ex,linked:ex.linked.slice()}:{id:'g-'+Date.now(),name:'',icon:'target',target:500000,date:(TODAY.getFullYear()+3)+'-12',savings:0,monthly:5000,ret:10,linked:[]});
  const [del,setDel]=useState(false);
  const taken=new Set(s.goals.filter(g=>g.id!==f.id).flatMap(g=>g.linked));
  const clean={...f,target:Number(f.target)||0,savings:Number(f.savings)||0,monthly:Number(f.monthly)||0,ret:Number(f.ret)||0};
  const future=f.date&&pISO(f.date+'-01')>TODAY;
  const valid=String(f.name).trim()&&clean.target>0&&future&&clean.ret>=0&&clean.ret<=20;
  const prev=valid?goalCalc(clean,s,d.byId):null;
  const set=(k,v)=>setF({...f,[k]:v});
  return html`<${Modal} title=${ex?'Edit goal':'New goal'} onClose=${onClose}
    foot=${html`${ex?(del?html`<div className="mf-b"><span className="small">Delete this goal?</span><button className="btn danger sm" onClick=${()=>{app.update(n=>{n.goals=n.goals.filter(g=>g.id!==ex.id);n.sips.forEach(x=>{if(x.goal===ex.id)x.goal=null})});app.toast('Goal deleted');onClose()}}>Delete</button><button className="btn sm" onClick=${()=>setDel(false)}>Keep</button></div>`:html`<button className="lnk danger" onClick=${()=>setDel(true)}>Delete goal</button>`):html`<span></span>`}
      <div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button><button className="btn pri" disabled=${!valid} onClick=${()=>{app.update(n=>{const i=n.goals.findIndex(g=>g.id===clean.id);const v={...clean,name:String(clean.name).trim()};if(i>=0)n.goals[i]=v;else n.goals.push(v)});app.toast(ex?'Goal updated':'Goal created');onClose()}}>${ex?'Save changes':'Create goal'}</button></div>`}>
    <${Field} label="Goal name"><input id="g-name" value=${f.name} placeholder="e.g. Higher studies" onChange=${e=>set('name',e.target.value)}/><//>
    <div className="f2"><${Field} label="Target amount"><${NumInput} id="g-target" prefix="₹" value=${f.target} on=${v=>set('target',v)} step=${10000}/><//><${Field} label="Target date" hint=${future?'':'Choose a future month'}><input id="g-date" type="month" value=${f.date} onChange=${e=>set('date',e.target.value)}/><//></div>
    <div className="f2"><${Field} label="Current savings" hint="Cash already set aside"><${NumInput} id="g-sav" prefix="₹" value=${f.savings} on=${v=>set('savings',v)} step=${5000}/><//><${Field} label="Monthly contribution" hint="Excluding linked SIPs"><${NumInput} id="g-mon" prefix="₹" value=${f.monthly} on=${v=>set('monthly',v)} step=${500}/><//></div>
    <${Field} label="Assumed annual return (%)" hint="Use lower values for short horizons"><${NumInput} id="g-ret" value=${f.ret} on=${v=>set('ret',v)} step=${0.5} min=${0} max=${20}/><//>
    <div className="fl">Linked investments</div>
    <div className="link-list">${d.hs.map(h=>{const dis=taken.has(h.id);const on=f.linked.includes(h.id);return html`<label key=${h.id} className=${'lk'+(dis?' dis':'')}><input type="checkbox" checked=${on} disabled=${dis} onChange=${()=>set('linked',on?f.linked.filter(x=>x!==h.id):f.linked.concat(h.id))}/><span>${h.inst.short}</span><span className="muted small">${dis?'Linked to another goal':inr(h.value)}</span></label>`})}</div>
    ${prev&&html`<div className="cue-int"><div className="ci-h"><${CueMark} s=${18}/><b>Preview</b></div><p className="small">Starting from ${inr(prev.current)} and adding ${inr(prev.monthly)}/month at ${clean.ret}%, you’re projected to reach <b>${lakh(prev.projected)}</b> by ${fmtMY(prev.end)} \u2014 <b className=${statusTone(prev.status)}>${Math.round(prev.ratio*100)}% of target</b>. ${prev.gap>0?'Reaching it needs about '+inr(prev.required)+'/month.':''}</p></div>`}
  <//>`;
}

function ConfirmModal({title,body,label,danger,onConfirm,onClose}){
  return html`<${Modal} title=${title} onClose=${onClose} foot=${html`<span></span><div className="mf-b"><button className="btn" onClick=${onClose}>Cancel</button><button className=${'btn '+(danger?'danger':'pri')} onClick=${()=>{onConfirm();onClose()}}>${label}</button></div>`}><p>${body}</p><//>`;
}
