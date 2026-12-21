'use strict';
/* CUE — rule-based, portfolio-aware response engine.
   No live model: each intent reads the same derived dataset as the rest of the app. */
const P=t=>({t:'p',text:t}), STATS=items=>({t:'stats',items}), BARS=(title,items,opt)=>Object.assign({t:'bars',title,items},opt||{}),
  TABLE=(head,rows)=>({t:'table',head,rows}), LIST=items=>({t:'list',items}), WHY=items=>({t:'why',items:[].concat(items)}),
  NOTE=t=>({t:'note',text:t}), ACTS=items=>({t:'acts',items});
const DISCLAIM='Simulated demo data. CUE explains and compares; it does not give personalised investment advice or place orders.';

const joinAnd=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function finShare(inst){if(inst.type==='stock')return inst.sector==='Financials'?1:0;return(LT[inst.lt].Financials||0)/100}
function whatIfFin(d,inst,amt){return(d.sec.Financials+amt*finShare(inst))/(d.T.value+amt)}

const GLOSSARY={
  'expense ratio':'The **expense ratio** is the yearly fee a fund deducts from its assets, shown as a % of your investment. A 0.63% ratio costs about \u20b9630 a year on \u20b91,00,000 \u2014 it is taken out of the NAV daily, so you never see a bill.',
  'nav':'**NAV (net asset value)** is the per-unit price of a mutual fund, calculated once a day after markets close. A higher NAV does not make a fund "expensive"; what matters is how it changes.',
  'p/e':'The **P/E ratio** is the share price divided by earnings per share. A P/E of 25 means investors pay \u20b925 for each \u20b91 of annual profit. Compare it with the company\u2019s own history and peers rather than in isolation.',
  'tracking error':'**Tracking error** measures how closely an index fund or ETF follows its index. Lower is better: 0.02% means returns stayed very close to the index after costs.',
  'xirr':'**XIRR** is an annualised return that accounts for the timing of each investment, which makes it the right measure for SIPs. VISTA shows absolute return in this demo; XIRR needs exact cash-flow dates and NAVs.',
  'sip':'A **SIP (systematic investment plan)** invests a fixed amount every month. It automates discipline and buys more units when prices are low and fewer when they are high.',
  'aum':'**AUM (assets under management)** is the total money a fund manages. Very small funds can be less stable; very large small-cap funds can find it harder to deploy money.',
  'rupee cost averaging':'**Rupee cost averaging** is what happens when you invest a fixed amount regularly: you buy more units in falls and fewer in rallies, so your average cost per unit is smoothed over time.',
  'index fund':'An **index fund** copies an index such as the NIFTY 50 instead of picking stocks. Costs are low (UTI Nifty 50 Index: 0.18%) and returns track the market, minus costs.',
  'flexi cap':'A **flexi-cap fund** can invest across large, mid and small companies in any proportion, giving the manager freedom to shift with conditions.',
  'etf':'An **ETF** is a fund that trades on the stock exchange like a share. You need a demat account; costs are usually lower than mutual funds.',
  'small cap':'**Small-cap** companies are outside India\u2019s largest 250 by market value. They can grow faster but often fall 40\u201360% in downturns.',
  'absolute return':'**Absolute return** is total gain divided by amount invested, ignoring time. Your '+'portfolio\u2019s absolute return is shown on Home; it is not an annual rate.',
  'exit load':'An **exit load** is a fee charged if you redeem within a set period, for example 1% within one year.',
};

function cueRespond(q,ctx){
  const s=ctx.s,d=ctx.d,ql=q.toLowerCase().trim();
  const ids=findInsts(ql);
  const ctxInst=ctx.instId?INST[ctx.instId]:null;
  const has=re=>re.test(ql);
  if(!ql)return fallback(d);
  if(has(/^(hi|hello|hey|namaste)\b/))return greet(s,d);
  if(has(/^(thanks|thank you|ok|okay|great|cool)\b/))return{blocks:[P('Happy to help. Ask me anything else about your portfolio, SIPs or goals.')]};
  if(has(/\bsip\b|\bsips\b/)&&has(/pause|stop|reduce|lower|cut|skip|decrease|cancel/))return sipDecision(s,d,ids,ctx,ql);
  if(has(/what (is|are|does)|define|meaning of|explain (an? |the )?(expense|nav|p\/e|pe ratio|tracking|xirr|sip\b|aum|rupee|index fund|flexi|etf|small cap|absolute|exit)/)){const g=glossary(ql);if(g)return g}
  if(has(/(why|reason|explain).*(down|fall|fell|drop|red|loss|lose|losing|negative|declin)/)||has(/portfolio (is )?down/))return whyDown(s,d,ql);
  if(has(/(why|reason|explain).*(up|gain|rise|rose|green)|today.*(portfolio|move)|portfolio.*today/))return today(s,d);
  if(has(/compare|versus|\bvs\b|difference between/))return compare(s,d,ids,ctxInst,ql);
  if(has(/overexpos|over-expos|concentrat|sector|banks\b|banking|financials|exposure/))return exposure(s,d,ids.length?INST[ids[0]]:ctxInst,ql);
  if(has(/should i (buy|invest|add|sell|exit)|worth (buying|investing)|good (buy|investment)|buy more|invest in/))return shouldI(s,d,ids.length?INST[ids[0]]:ctxInst,ql);
  if(has(/goal|car\b|house|home|emergency|retire|wealth|down payment|on track/))return goals(s,d,ql);
  if(has(/best|worst|top perform|laggard|underperform|performer/))return performers(d);
  if(has(/health|review my portfolio|review portfolio|diversif|rebalanc/))return health(d);
  if(has(/alloc|mix|split/))return allocation(d);
  if(has(/\bsip\b|\bsips\b|instal/))return sipSummary(d);
  if(has(/market|nifty|sensex|index today|today's market|today\u2019s market/))return market(d);
  if(has(/briefing|summar|what matters|what happened|observation|update me/))return briefingSum(s,d);
  if(ids.length)return analyse(s,d,INST[ids[0]]);
  if(ctxInst&&has(/this|analy|explain|tell me|about|risk|fundamental|metric/))return analyse(s,d,ctxInst);
  if(has(/analy|review/))return ctxInst?analyse(s,d,ctxInst):health(d);
  const g=glossary(ql);if(g)return g;
  return fallback(d);
}

function greet(s,d){return{blocks:[P('Hi '+s.profile.name+'! Your portfolio is at **'+inr(d.T.value)+'** ('+sinr(d.T.day)+' today). What would you like to look into?'),
  ACTS([{label:'Why is my portfolio down this week?',a:'ask'},{label:'Am I overexposed to banks?',a:'ask'},{label:'Should I pause my SIP?',a:'ask'}])]}}

function fallback(d){return{blocks:[P('I can help with questions about your portfolio, SIPs, goals and the instruments in VISTA. Here is what I do:'),
  TABLE(['Capability','Try asking'],[['Monitor','Summarise today\u2019s briefing'],['Understand','Review my portfolio health'],['Detect','Am I overexposed to banks?'],['Explain','Why is my portfolio down this week?'],['Simulate','Should I pause my SIP?'],['Guide','Is my first car goal on track?']]),
  ACTS([{label:'Why is my portfolio down this week?',a:'ask'},{label:'Compare my SIP funds',a:'ask'},{label:'What is an expense ratio?',a:'ask'}]),
  NOTE('I work from VISTA\u2019s simulated demo data, not a live account or market feed.')]}}

function glossary(ql){for(const k in GLOSSARY){const re=k==='nav'?/\bnav\b/:k==='p/e'?/p\/e|pe ratio|price.to.earn/:k==='sip'?/\bsip\b/:k==='etf'?/\betf\b/:new RegExp(k);if(re.test(ql))return{blocks:[P(GLOSSARY[k]),ACTS([{label:'Compare my SIP funds',a:'ask'},{label:'Review my portfolio health',a:'ask'}])]}}return null}

function whyDown(s,d,ql){
  const T=d.T;
  if(/today/.test(ql)&&T.day>=0)return today(s,d,'Your portfolio is actually **up '+inr(T.day)+' ('+spct(T.dayPct)+') today**. If it feels like it\u2019s down, that\u2019s the week: ');
  const contrib=d.hs.filter(h=>h.week).sort((a,b)=>a.week-b.week);
  const banks=d.bankDirect.reduce((a,h)=>a+h.week,0);
  const pos=contrib.filter(h=>h.week>0);
  const nb=INDICES[2],n50=INDICES[0];
  const blocks=[];
  if(T.week>=0){blocks.push(P('Your portfolio is not down over the past week \u2014 it\u2019s **up '+inr(T.week)+'** across five sessions.'))}
  else{
    blocks.push(P('Over the last five sessions (15\u201321 Dec, simulated) your portfolio is **down '+inr(Math.abs(T.week))+' ('+spct(T.weekPct)+')**. Two bank stocks explain almost all of it.'));
    blocks.push(BARS('What moved your portfolio this week',contrib.map(h=>({label:h.inst.short,value:h.week,display:sinr(h.week)})),{diverge:true}));
    blocks.push(P('**HDFC Bank and ICICI Bank lost '+inr(Math.abs(banks))+' together** \u2014 '+Math.round(Math.abs(banks)/Math.abs(T.week)*100)+'% of the net decline. '+(pos.length?pos.map(h=>h.inst.short+' ('+sinr(h.week)+')').join(' and ')+' cushioned it.':'')));
    blocks.push(P('**Why it matters for you:** NIFTY BANK fell '+pct(Math.abs(nb.week),1)+' this week versus '+pct(Math.abs(n50.week),2)+' for the NIFTY 50. Because '+pct(d.finPct,0)+' of your money sits in financials, you fell more than the index ('+spct(T.weekPct)+' vs '+spct(n50.week)+').'));
    blocks.push(P('Today, the portfolio is '+(T.day>=0?'up ':'down ')+inr(Math.abs(T.day))+' \u2014 led by '+d.hs.slice().sort((a,b)=>b.day-a.day)[0].inst.short+'.'));
  }
  blocks.push(WHY(['Summed each holding\u2019s 5-session change in the demo dataset ('+d.hs.length+' holdings).','Share of decline = bank-stock change \u00f7 net portfolio change.','Index moves are simulated market data, not a live feed.']));
  blocks.push(ACTS([{label:'Am I overexposed to banks?',a:'ask'},{label:'Open portfolio',a:'nav',page:'portfolio'},{label:'View HDFC Bank',a:'nav',page:'inst',id:'HDFCBANK'}]));
  return{blocks};
}
function today(s,d,prefix){
  const T=d.T,c=d.hs.filter(h=>h.day).sort((a,b)=>b.day-a.day);
  const blocks=[];
  if(prefix){blocks.push(P(prefix+'over five sessions you are '+(T.week<0?'down ':'up ')+inr(Math.abs(T.week))+', mostly because of bank stocks.'))}
  else blocks.push(P('Today your portfolio is **'+(T.day>=0?'up ':'down ')+inr(Math.abs(T.day))+' ('+spct(T.dayPct)+')**, slightly '+(T.dayPct>INDICES[0].chg?'ahead of':'behind')+' the NIFTY 50 ('+spct(INDICES[0].chg)+').'));
  blocks.push(BARS('Contribution to today\u2019s move',c.map(h=>({label:h.inst.short,value:h.day,display:sinr(h.day)})),{diverge:true}));
  blocks.push(P(c[0].inst.short+' and '+c[1].inst.short+' added '+sinr(c[0].day+c[1].day)+'; IT and energy names had a good day (simulated). Your bank stocks slipped with NIFTY BANK ('+spct(INDICES[2].chg)+').'));
  blocks.push(WHY('Each holding\u2019s one-day change in the demo dataset, sorted by rupee impact.'));
  blocks.push(ACTS([{label:'Why is my portfolio down this week?',a:'ask'},{label:'Explain today\u2019s market',a:'ask'}]));
  return{blocks};
}
function exposure(s,d,inst,ql){
  const T=d.T,F=d.sec.Financials;
  const rows=[];
  d.hs.forEach(h=>{const sh=finShare(h.inst);if(sh>0)rows.push([h.inst.short+(h.inst.type==='stock'?' (direct)':' (~'+Math.round(sh*100)+'% in financials)'),inr(h.value*sh),pct(h.value*sh/T.value,1)])});
  rows.sort((a,b)=>parseFloat(b[2])-parseFloat(a[2]));
  rows.push(['Total financials',inr(F),pct(F/T.value,1)]);
  const blocks=[
    P('Your financials exposure is **'+pct(d.finPct,1)+'** of the portfolio once I look inside your funds. Direct bank stocks are '+pct(d.bankDirectVal/T.value,1)+'; your funds and ETF add the rest.'),
    TABLE(['Source','Amount','Share'],rows),
    BARS('Financials weight compared',[{label:'Your portfolio',value:d.finPct,display:pct(d.finPct,1),tone:'warn'},{label:'NIFTY 50',value:.37,display:'~37%'},{label:'VISTA threshold',value:.40,display:'40%'}],{max:.6}),
    P('**Is that "overexposed"?** It is a deliberate-looking tilt: about '+Math.round((d.finPct-.37)*100)+' points above the NIFTY 50. In practice a 10% fall in financials would cut roughly **'+inr(F*.10)+'** ('+pct(d.finPct*.1,1)+') from your portfolio, before any offset from other sectors.'),
    P('Options you could consider:'),
    LIST(['Keep it, knowingly \u2014 if you believe in the banks you hold.','Point new money (future lump sums) at areas you are light in, such as healthcare or consumer.','Check overlap: your index fund and ETF already own HDFC Bank and ICICI Bank, so you hold both twice.']),
  ];
  if(inst&&finShare(inst)>0){const nf=whatIfFin(d,inst,25000);blocks.push(P('**What-if:** investing \u20b925,000 in '+inst.short+' would move financials from '+pct(d.finPct,1)+' to **'+pct(nf,1)+'**.'))}
  else if(inst){const nf=whatIfFin(d,inst,25000);blocks.push(P('**What-if:** investing \u20b925,000 in '+inst.short+' would move financials from '+pct(d.finPct,1)+' to **'+pct(nf,1)+'**, because it adds money outside the sector.'))}
  blocks.push(WHY(['Direct stocks counted at full value in their sector.','Funds and ETFs counted using illustrative factsheet sector weights (e.g., NIFTY 50 \u2248 37% financials).','Threshold of 40% is VISTA\u2019s concentration rule, not a regulation.']));
  blocks.push(ACTS([{label:'See sector breakdown',a:'nav',page:'portfolio',anchor:'alloc'},{label:'Review my portfolio health',a:'ask'}]));
  blocks.push(NOTE(DISCLAIM));
  return{blocks};
}
function compare(s,d,ids,ctxInst,ql){
  let list=ids.map(i=>INST[i]);
  if(list.length<2&&/etf/.test(ql||'')&&!list.length)list=INSTRUMENTS.filter(i=>i.type==='etf');
  if(list.length<2){
    const base=list[0]||ctxInst;
    if(base&&base.type==='mf')list=[base].concat(INSTRUMENTS.filter(i=>i.type==='mf'&&i.id!==base.id&&(i.cat===base.cat||(base.cat==='Index Fund'&&i.cat==='Large Cap')||(base.cat==='Large Cap'&&i.cat==='Index Fund')))).slice(0,3);
    else if(base&&base.type==='etf')list=INSTRUMENTS.filter(i=>i.type==='etf');
    else if(base&&base.type==='stock')list=[base].concat(INSTRUMENTS.filter(i=>i.type==='stock'&&i.sector===base.sector&&i.id!==base.id));
    else list=d.sips.map(x=>x.inst);
    if(list.length<2)list=d.sips.map(x=>x.inst);
  }
  const kinds=new Set(list.map(i=>i.type));
  if(kinds.size>1){list=list.filter(i=>i.type===list[0].type);if(list.length<2)list=d.sips.map(x=>x.inst)}
  const type=list[0].type,blocks=[];
  if(type==='mf'){
    blocks.push(P('Here is how '+joinAnd(list.map(i=>i.short))+' compare on the metrics that matter most for long-term holding:'));
    blocks.push(TABLE(['',...list.map(i=>i.short)],[
      ['Category',...list.map(i=>i.cat)],['Expense ratio',...list.map(i=>i.er.toFixed(2)+'%')],['1Y return',...list.map(i=>pct(i.ret.y1,1))],
      ['3Y CAGR',...list.map(i=>pct(i.ret.y3,1))],['5Y CAGR',...list.map(i=>pct(i.ret.y5,1))],['3Y vs benchmark',...list.map(i=>spct(i.ret.y3-i.benchRet.y3,1))],['AUM',...list.map(i=>i.aum)],['Risk',...list.map(i=>i.riskCat)]]));
    const cheap=list.slice().sort((a,b)=>a.er-b.er)[0],dear=list.slice().sort((a,b)=>b.er-a.er)[0],best3=list.slice().sort((a,b)=>b.ret.y3-a.ret.y3)[0];
    const beat=list.filter(i=>i.ret.y3>i.benchRet.y3),lag=list.filter(i=>i.ret.y3<i.benchRet.y3&&i.cat!=='Index Fund'),idx=list.filter(i=>i.cat==='Index Fund');
    const cost=1e5*(Math.pow(1.12-cheap.er/100,10)-Math.pow(1.12-dear.er/100,10));
    blocks.push(LIST([
      '**Cost:** '+cheap.short+' is cheapest at '+cheap.er.toFixed(2)+'%. On \u20b91,00,000 over 10 years (12% gross), the gap to '+dear.short+' is about '+inr(cost)+'.',
      '**Past returns:** '+best3.short+' has the highest 3-year CAGR ('+pct(best3.ret.y3,1)+').',
      beat.length?'**Beat benchmark over 3Y:** '+beat.map(i=>i.short).join(', ')+'.':'None beat its benchmark over 3 years.',
      lag.length?'**Trailed benchmark:** '+joinAnd(lag.map(i=>i.short))+' \u2014 worth watching for an actively managed fund.':'',
      idx.length?'**Index fund:** '+joinAnd(idx.map(i=>i.short))+' sits just under its index ('+idx.map(i=>spct(i.ret.y3-i.benchRet.y3,1)).join(', ')+' over 3Y), which is its cost \u2014 expected, not underperformance.':'',
    ].filter(Boolean)));
    const held=list.filter(i=>d.byId[i.id]);
    if(held.length)blocks.push(P('You hold '+joinAnd(held.map(i=>i.short+' ('+inr(d.byId[i.id].value)+')'))+'.'));
  }else if(type==='etf'){
    blocks.push(TABLE(['',...list.map(i=>i.short)],[['Tracks',...list.map(i=>i.index)],['Price',...list.map(i=>inr(i.price,2))],['Expense ratio',...list.map(i=>i.er.toFixed(2)+'%')],['Tracking error',...list.map(i=>i.te.toFixed(2)+'%')],['AUM',...list.map(i=>i.aum)],['1Y return',...list.map(i=>pct(i.r['1Y'],1))]]));
    blocks.push(P('The two NIFTY 50 ETFs are near-identical: same index, same cost. Differences come down to liquidity and the small premium or discount to NAV when you trade. The Nifty Bank ETF is a different product \u2014 a single-sector bet that would raise your financials exposure further.'));
  }else{
    blocks.push(TABLE(['',...list.map(i=>i.short)],[['Price',...list.map(i=>inr(i.price,2))],['P/E',...list.map(i=>i.f.pe.toFixed(1))],['P/B',...list.map(i=>i.f.pb.toFixed(1))],['ROE',...list.map(i=>i.f.roe.toFixed(1)+'%')],['Dividend yield',...list.map(i=>i.f.div.toFixed(1)+'%')],['1Y return',...list.map(i=>pct(i.r['1Y'],1))],['Market cap',...list.map(i=>i.f.mcap)]]));
    const hiRoe=list.slice().sort((a,b)=>b.f.roe-a.f.roe)[0],loPe=list.slice().sort((a,b)=>a.f.pe-b.f.pe)[0];
    blocks.push(P((hiRoe===loPe?hiRoe.short+' has both the highest return on equity ('+hiRoe.f.roe+'%) and the lowest P/E ('+hiRoe.f.pe+') here.':hiRoe.short+' earns the highest return on equity ('+hiRoe.f.roe+'%); '+loPe.short+' trades at the lowest P/E ('+loPe.f.pe+').')+' A lower P/E is not automatically cheaper \u2014 it can reflect slower expected growth.'));
  }
  blocks.push(WHY('Figures are illustrative factsheet-style data in VISTA\u2019s demo set. Past performance does not indicate future returns.'));
  blocks.push(ACTS(list.slice(0,3).map(i=>({label:'Open '+i.short,a:'nav',page:'inst',id:i.id}))));
  return{blocks};
}
function sipDecision(s,d,ids,ctx,ql){
  let sip=d.sips.find(x=>ids.includes(x.fund))||(ctx.instId&&d.sips.find(x=>x.fund===ctx.instId))||d.sips.filter(x=>x.status==='active').sort((a,b)=>b.amount-a.amount)[0]||d.sips[0];
  if(!sip)return{blocks:[P('You don\u2019t have any SIPs yet.'),ACTS([{label:'Go to SIPs',a:'nav',page:'sips'}])]};
  const g=d.goals.find(x=>x.id===sip.goal);
  const n=g?g.n:120,i=(g?g.ret:sip.inst.assumed)/1200;
  const cont=sip.amount*annuity(n,i),pause=sip.amount*annuity(n-6,i),half=sip.amount/2*annuity(n,i);
  const h=sip.holding;const multi=d.sips.filter(x=>x.status==='active').length>1&&!ids.length;
  const blocks=[];
  if(sip.status==='paused'){blocks.push(P('Your **'+sip.inst.short+'** SIP is already paused'+(sip.resume?' until '+fmtD(pISO(sip.resume)):'')+'.'))}
  blocks.push(P((multi?'You have '+d.sips.filter(x=>x.status==='active').length+' active SIPs; I\u2019ve picked your largest, ':'Let\u2019s look at ')+'**'+sip.inst.short+'** ('+inr(sip.amount)+'/month).'));
  blocks.push(STATS([{label:'Instalments paid',value:String(sip.paidCount)},{label:'Invested via SIP',value:inr(sip.paidTotal)},{label:'Holding value',value:h?inr(h.value):'\u2014',sub:h?spct(h.ret,1)+' return':''},{label:'Linked goal',value:g?g.name:'None',sub:g?g.status:'',tone:g?(g.ratio>=1?'pos':g.ratio>=.9?'warn':'neg'):''}]));
  blocks.push(BARS('Value of future SIP contributions by '+(g?fmtMY(g.end):'10 years'),[
    {label:'Continue '+inr(sip.amount),value:cont,display:lakh(cont)},{label:'Pause 6 months',value:pause,display:lakh(pause)+'  ('+sinr(pause-cont).replace('\u20b9','\u20b9')+')',tone:'warn'},{label:'Reduce to '+inr(sip.amount/2),value:half,display:lakh(half),tone:'warn'}],{max:cont*1.05}));
  const reason=/volatil|market|crash|down|fall/.test(ql)?'If the reason is the market fall: pausing now means buying fewer units while prices are lower \u2014 the opposite of how SIPs build value. Your bank stocks fell this week; your SIP funds barely moved.':
    /cash|money|expense|need/.test(ql)?'If you need the cash, a short pause is a legitimate tool. Check your emergency fund first: it is at '+pct(d.goals.find(x=>x.id==='g-emerg')?d.goals.find(x=>x.id==='g-emerg').progress:0,0)+' of target.':
    'A pause is easy to undo, but each skipped month compounds. The decision is yours \u2014 the comparison helps you see the trade-off before you commit.';
  blocks.push(P(reason));
  blocks.push(WHY(['Future value = monthly amount \u00d7 ((1+r)^n \u2212 1) \u00f7 r, monthly compounding.','n = '+n+' months to '+(g?'the goal date':'a 10-year horizon')+'; r = '+(g?g.ret:sip.inst.assumed)+'% a year \u00f7 12 (assumption, not a forecast).']));
  blocks.push(ACTS([{label:'Open scenario comparison',a:'sim',sip:sip.id,mode:/reduce|lower|cut|decrease/.test(ql)?'reduce':'pause',primary:true},{label:'Why is my portfolio down this week?',a:'ask'}]));
  blocks.push(NOTE('Projections are illustrative; returns are not guaranteed. Nothing changes until you confirm.'));
  return{blocks};
}
function sipSummary(d){
  const rows=d.sips.map(x=>[x.inst.short,inr(x.amount),x.status==='active'?'Active':'Paused',x.next?fmtDS(x.next):'\u2014']);
  return{blocks:[P('You have **'+d.sips.filter(x=>x.status==='active').length+' active SIPs** totalling **'+inr(d.activeMonthly)+'/month**.'),TABLE(['Fund','Amount','Status','Next'],rows),
    P('All three are equity funds. '+(d.sips.find(x=>x.fund==='UTIN50')?'The UTI Nifty 50 SIP funds your First car goal, which is under four years away \u2014 equity can be volatile over that horizon.':'')),
    ACTS([{label:'Go to SIPs',a:'nav',page:'sips'},{label:'Should I pause my SIP?',a:'ask'},{label:'Compare my SIP funds',a:'ask'}])]};
}
function goals(s,d,ql){
  const match=d.goals.find(g=>(/car/.test(ql)&&/car/i.test(g.name))||(/house|home|down payment/.test(ql)&&/house/i.test(g.name))||(/emergency/.test(ql)&&/emergency/i.test(g.name))||(/wealth|retire|long/.test(ql)&&/wealth/i.test(g.name))||ql.includes(g.name.toLowerCase()));
  if(!match){
    return{blocks:[P('Here\u2019s where your '+d.goals.length+' goals stand under their own assumptions:'),
      TABLE(['Goal','Progress','Projected','Status'],d.goals.map(g=>[g.name,pct(g.progress,0),pct(g.ratio,0)+' of target',g.status])),
      P(d.goals.filter(g=>g.ratio<.9).length?('**'+d.goals.filter(g=>g.ratio<.9).map(g=>g.name).join(' and ')+'** '+(d.goals.filter(g=>g.ratio<.9).length>1?'need':'needs')+' a closer look.'):'All goals are on track.'),
      ACTS(d.goals.filter(g=>g.ratio<1).slice(0,2).map(g=>({label:'Is my '+g.name.toLowerCase()+' goal on track?',a:'ask'})).concat([{label:'Open goals',a:'nav',page:'goals'}]))]};
  }
  const g=match;let extra=0;
  if(g.ratio<1){for(let k=1;k<=360;k++){const n=g.n+k;const p=grow(g.current,n,g.i)+g.monthly*annuity(n,g.i);if(p>=g.target){extra=k;break}}}
  const blocks=[P('**'+g.name+'** \u2014 '+g.status.toLowerCase()+'. You have '+inr(g.current)+' towards '+inr(g.target)+' ('+pct(g.progress,0)+'), with '+g.n+' months to go.'),
    STATS([{label:'Projected by '+fmtMY(g.end),value:lakh(g.projected),sub:pct(g.ratio,0)+' of target',tone:g.ratio>=1?'pos':g.ratio>=.9?'warn':'neg'},{label:'Monthly now',value:inr(g.monthly)},{label:'Monthly needed',value:inr(g.required),tone:g.gap>0?'warn':'pos'}])];
  if(g.ratio<1){blocks.push(P('Ways to close the gap:'));blocks.push(LIST(['Add about **'+inr(Math.ceil(g.gap/100)*100)+'/month** to reach '+inr(g.target)+' on time.',extra?'Or move the date out by **'+extra+' months** ('+fmtMY(addM(g.end,extra))+') at today\u2019s contributions.':'Extending the date alone won\u2019t close it within 30 years.','Or reset the target to about '+lakh(g.projected)+'.']))}
  else blocks.push(P('At current contributions you\u2019re projected to exceed the target by '+lakh(g.projected-g.target)+'.'));
  if(g.n<60&&g.linked.length)blocks.push(P('**Risk note:** this goal is '+Math.round(g.n/12)+' years away but is funded partly through '+g.linked.map(id=>INST[id].short).join(', ')+'. A 20% market fall a year before the date would set it back noticeably; some investors move short-horizon goals towards debt or hybrid funds as the date nears.'));
  blocks.push(WHY(['Current = savings '+inr(g.savings)+' + linked investments '+inr(g.linkedVal)+'.','Projection compounds monthly at '+g.ret+'% a year (assumption) over '+g.n+' months, with '+inr(g.monthly)+'/month of contributions.','Required = (target \u2212 grown current) \u00f7 annuity factor.']));
  const sip=d.sips.find(x=>x.goal===g.id);
  blocks.push(ACTS([{label:'Open goals',a:'nav',page:'goals'}].concat(sip?[{label:'Explore '+sip.inst.short+' SIP scenarios',a:'sim',sip:sip.id,mode:'continue'}]:[])));
  return{blocks};
}
function performers(d){const r=d.hs.slice().sort((a,b)=>b.ret-a.ret);
  return{blocks:[P('Ranked by absolute return since you first invested:'),BARS('Return on each holding',r.map(h=>({label:h.inst.short,value:h.ret,display:spct(h.ret,1)+' \u00b7 '+sinr(h.pnl)})),{diverge:true}),
    P('**'+r[0].inst.short+'** leads; **'+r[r.length-1].inst.short+'** trails. Absolute return doesn\u2019t account for how long you\u2019ve held each one, so recently bought holdings look weaker by default.'),
    WHY('Return = (current value \u2212 invested) \u00f7 invested, from the demo dataset.'),ACTS([{label:'Open portfolio',a:'nav',page:'portfolio'}])]}}
function health(d){const h=d.health;
  return{blocks:[P('Your portfolio health score is **'+h.overall+'/100 \u2014 '+h.label.toLowerCase()+'**. It\u2019s the average of five transparent checks:'),
    BARS('Health checks',h.dims.map(x=>({label:x.k,value:x.score/100,display:x.score+'',tone:x.score>=80?'pos':x.score>=65?'':'warn'})),{max:1}),
    LIST(h.dims.filter(x=>x.score<80).map(x=>'**'+x.k+':** '+x.head+'.')),
    WHY(h.dims.map(x=>x.k+': '+x.how)),
    ACTS([{label:'Open portfolio intelligence',a:'nav',page:'portfolio',anchor:'health'},{label:'Am I overexposed to banks?',a:'ask'}]),NOTE(DISCLAIM)]}}
function allocation(d){const T=d.T,prev=SNAPSHOT.stock/(SNAPSHOT.stock+SNAPSHOT.mf+SNAPSHOT.etf);
  return{blocks:[P('Your money is split across three asset types:'),BARS('Asset allocation',[{label:'Direct stocks',value:d.alloc.stock/T.value,display:pct(d.alloc.stock/T.value,1)+' \u00b7 '+lakh(d.alloc.stock)},{label:'Mutual funds',value:d.alloc.mf/T.value,display:pct(d.alloc.mf/T.value,1)+' \u00b7 '+lakh(d.alloc.mf)},{label:'ETFs',value:d.alloc.etf/T.value,display:pct(d.alloc.etf/T.value,1)+' \u00b7 '+lakh(d.alloc.etf)}],{max:1}),
    P('Direct stocks were '+pct(prev,1)+' at the '+fmtDS(pISO(SNAPSHOT.date))+' snapshot and are '+pct(d.alloc.stock/T.value,1)+' now \u2014 they\u2019ve grown faster than your funds. All three types are equity, so this is a mix of how you hold equity, not a mix of risk levels.'),
    ACTS([{label:'Review my portfolio health',a:'ask'},{label:'See allocation',a:'nav',page:'portfolio',anchor:'alloc'}])]}}
function market(d){
  return{blocks:[P('Today\u2019s simulated market:'),TABLE(['Index','Level','Day'],INDICES.map(x=>[x.name,num(x.value),spct(x.chg)])),LIST(MARKET_NEWS.map(n=>'**'+n.tag+':** '+n.text)),
    P('**For you:** banks moved against the market, and they\u2019re '+pct(d.finPct,0)+' of your portfolio. IT strength helped through Infosys.'),NOTE('Simulated market data; VISTA is not connected to a live feed.'),
    ACTS([{label:'Why is my portfolio up today?',a:'ask'},{label:'Am I overexposed to banks?',a:'ask'}])]}}
function briefingSum(s,d){const b=buildBriefing(s,d);
  return{blocks:[P('**'+b.headline+'.**'),P(b.obs),LIST(b.insights.map(x=>'**'+x.t+':** '+x.b)),ACTS([{label:'Open full briefing',a:'nav',page:'briefings'},{label:'Why is my portfolio down this week?',a:'ask'}])]}}
function analyse(s,d,inst){
  const h=d.byId[inst.id],blocks=[];
  blocks.push(P('**'+inst.name+'** \u00b7 '+TYPE_LABEL[inst.type]+(inst.type==='stock'?' \u00b7 '+inst.sector:inst.type==='mf'?' \u00b7 '+inst.cat:' \u00b7 tracks '+inst.index)));
  blocks.push(STATS([{label:inst.type==='mf'?'NAV':'Price',value:inr(inst.price,2)},{label:'Today',value:spct(inst.chg),tone:tone(inst.chg)},{label:'1 year',value:spct(inst.r['1Y'],1),tone:tone(inst.r['1Y'])},
    inst.type==='stock'?{label:'P/E',value:inst.f.pe.toFixed(1)}:{label:'Expense ratio',value:inst.er.toFixed(2)+'%'}]));
  if(h){blocks.push(P('**In your portfolio:** '+inr(h.value)+' ('+pct(h.weight,1)+' of total), '+sinr(h.pnl)+' ('+spct(h.ret,1)+') on '+inr(h.invested)+' invested. This week it moved '+sinr(h.week)+'.'));
    const g=d.goals.find(x=>x.linked.includes(inst.id));if(g)blocks.push(P('It is linked to your **'+g.name+'** goal ('+g.status.toLowerCase()+').'))}
  else blocks.push(P('You don\u2019t hold this. Adding \u20b925,000 would '+(finShare(inst)>0?'raise':'lower')+' your financials exposure from '+pct(d.finPct,1)+' to '+pct(whatIfFin(d,inst,25000),1)+'.'));
  if(inst.type==='stock'){blocks.push(LIST(['**Valuation:** P/E '+inst.f.pe+', P/B '+inst.f.pb+'.','**Quality:** return on equity '+inst.f.roe+'%'+(inst.f.de!=null?', debt-to-equity '+inst.f.de:'')+'.','**52-week range:** '+inr(inst.w52[0])+' \u2013 '+inr(inst.w52[1])+'; now '+Math.round((inst.price-inst.w52[0])/(inst.w52[1]-inst.w52[0])*100)+'% of the way up.']))}
  if(inst.type==='mf'){blocks.push(LIST(['**Returns:** 3Y CAGR '+pct(inst.ret.y3,1)+' vs '+pct(inst.benchRet.y3,1)+' for '+inst.bench+' ('+spct(inst.ret.y3-inst.benchRet.y3,1)+').','**Cost:** '+inst.er.toFixed(2)+'% a year; AUM '+inst.aum+'.','**Risk:** '+inst.riskCat+' on the riskometer.']))}
  if(inst.type==='etf'){blocks.push(LIST(['**Tracking:** '+inst.index+', tracking error '+inst.te.toFixed(2)+'%.','**Cost:** '+inst.er.toFixed(2)+'% a year.','**Trading:** premium/discount to NAV '+spct(inst.prem,2)+'.']))}
  blocks.push(P('**Key risks:** '+inst.risks.join('; ')+'.'));
  blocks.push(ACTS([{label:'Open research page',a:'nav',page:'inst',id:inst.id},{label:'Should I buy '+inst.short+'?',a:'ask'},{label:inst.type==='stock'?'Compare with peers':'Compare with similar',a:'ask',q:'Compare '+inst.short+' with similar'}]));
  blocks.push(NOTE(DISCLAIM));
  return{blocks};
}
function shouldI(s,d,inst,ql){
  if(!inst)return{blocks:[P('Which investment are you thinking about? I can lay out the considerations for any stock, fund or ETF in VISTA.'),ACTS([{label:'Should I buy TCS?',a:'ask'},{label:'Should I invest in Nippon India Small Cap?',a:'ask'}])]};
  const sell=/sell|exit/.test(ql),h=d.byId[inst.id];
  const blocks=[P('I won\u2019t tell you to '+(sell?'sell':'buy')+' \u2014 that\u2019s your call \u2014 but here\u2019s what\u2019s worth weighing for **'+inst.short+'** given your portfolio:')];
  const items=[];
  const nf=whatIfFin(d,inst,25000);
  items.push('**Fit with your portfolio:** a \u20b925,000 purchase would take financials from '+pct(d.finPct,1)+' to '+pct(nf,1)+(finShare(inst)>.5?' \u2014 deepening your biggest concentration.':'.'));
  if(inst.type==='stock')items.push('**Valuation:** P/E '+inst.f.pe+' with ROE '+inst.f.roe+'%. Price is '+Math.round((inst.price-inst.w52[0])/(inst.w52[1]-inst.w52[0])*100)+'% of the way through its 52-week range.');
  if(inst.type==='mf'){items.push('**Track record:** '+spct(inst.ret.y3-inst.benchRet.y3,1)+' vs benchmark over 3 years; expense ratio '+inst.er.toFixed(2)+'%.');
    const overlap=d.hs.filter(x=>x.inst.type!=='stock'&&x.inst.lt&&LT[x.inst.lt].Financials>25);if(inst.lt&&overlap.length)items.push('**Overlap:** you already own '+overlap.length+' diversified equity funds/ETFs; another may duplicate many of the same large companies.')}
  if(inst.type==='etf')items.push('**What it adds:** '+(inst.index==='NIFTY BANK'?'a pure bank-sector position on top of your existing bank holdings.':'the same NIFTY 50 exposure you already hold through Nifty 50 BeES and the UTI index fund.'));
  items.push('**Horizon:** '+(inst.riskCat==='Very High'||inst.type==='stock'?'equity like this suits money you won\u2019t need for 5+ years.':'check it matches when you need the money.'));
  if(sell&&h)items.push('**Tax & timing:** you have '+sinr(h.pnl)+' of gains. Holdings under 12 months attract short-term capital gains tax; check holding dates before selling.');
  blocks.push(LIST(items));
  blocks.push(ACTS([{label:'Open research page',a:'nav',page:'inst',id:inst.id},!sell?{label:'Simulate an investment',a:'invest',id:inst.id}:null,{label:'Am I overexposed to banks?',a:'ask'}].filter(Boolean)));
  blocks.push(NOTE(DISCLAIM));
  return{blocks};
}

/* proactive: page-aware suggestions */
function cueSuggestions(page,inst){
  if(page==='inst'&&inst){const out=['Analyse '+inst.short,'Should I buy '+inst.short+'?'];
    out.push(inst.type==='stock'?'Compare '+inst.short+' with peers':'Compare '+inst.short+' with similar');
    if(inst.type==='stock'&&inst.sector==='Financials')out.push('How would buying '+inst.short+' change my bank exposure?');return out}
  return({
    home:['Why is my portfolio down this week?','Am I overexposed to banks?','Summarise today\u2019s briefing'],
    portfolio:['Review my portfolio health','Am I overexposed to banks?','Which holding has done best?'],
    explore:['Compare Parag Parikh and HDFC Flexi Cap','What is an expense ratio?','Compare the Nifty 50 ETFs'],
    watchlist:['Analyse TCS','Compare Parag Parikh and HDFC Flexi Cap','Should I invest in Nippon India Small Cap?'],
    sips:['Should I pause my SIP?','What happens if I reduce my Mirae SIP?','Compare my SIP funds'],
    goals:['Is my first car goal on track?','How is my house down payment goal doing?','Show all my goals'],
    briefings:['Summarise today\u2019s briefing','Why is my portfolio down this week?','Explain today\u2019s market'],
    settings:['What can you do?','Why is my portfolio down this week?'],
  })[page]||['Why is my portfolio down this week?','Am I overexposed to banks?','Should I pause my SIP?'];
}
