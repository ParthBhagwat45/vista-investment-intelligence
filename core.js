'use strict';
/* VISTA — core: formatting, seed data, calculations, alerts, briefing.
   Every number in the app is derived from the seed store below. */
const {useState,useEffect,useMemo,useRef,useCallback,Fragment}=React;
const _html=htm.bind(React.createElement);
const html=(...a)=>{const r=_html(...a);return Array.isArray(r)?React.createElement(Fragment,null,...r):r};

/* ---------- dates ---------- */
const TODAY=new Date(2026,11,21); // simulated demo date
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtD=d=>d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear();
const fmtDS=d=>d.getDate()+' '+MON[d.getMonth()];
const fmtDW=d=>DOW[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()];
const fmtMY=d=>MON[d.getMonth()]+' '+d.getFullYear();
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pISO=s=>{const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]||1)};
const addM=(d,n)=>new Date(d.getFullYear(),d.getMonth()+n,d.getDate());
const monthsTo=(a,b)=>(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());
const daysTo=(a,b)=>Math.round((b-a)/864e5);
function nextOn(day,from){from=from||TODAY;let d=new Date(from.getFullYear(),from.getMonth(),day);if(d<from)d=new Date(from.getFullYear(),from.getMonth()+1,day);return d}

/* ---------- numbers ---------- */
const nf0=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0});
const nf2=new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const inr=(v,d)=>(v<0?'-':'')+'₹'+(d?nf2.format(Math.abs(v)):nf0.format(Math.round(Math.abs(v))));
const sinr=(v,d)=>(v>=0?'+':'-')+inr(Math.abs(v),d);
const pct=(v,d=2)=>(v*100).toFixed(d)+'%';
const spct=(v,d=2)=>(v>=0?'+':'')+(v*100).toFixed(d)+'%';
const lakh=v=>{const a=Math.abs(v),s=v<0?'-':'';if(a>=1e7)return s+'₹'+(a/1e7).toFixed(2)+' Cr';if(a>=1e5)return s+'₹'+(a/1e5).toFixed(2)+' L';return s+inr(a)};
const tone=v=>v>0?'pos':v<0?'neg':'neu';
const num=v=>nf2.format(v);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- deterministic random ---------- */
function hashStr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function rng(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* random walk pinned to start and end values */
function bridge(key,n,start,end,amp){
  const r=rng(hashStr(key));const w=[0];
  for(let i=1;i<n;i++)w.push(w[i-1]+(r()+r()+r()-1.5)*2);
  const last=w[n-1],k=amp/(0.5*Math.sqrt(n));
  return w.map((x,i)=>{const t=n>1?i/(n-1):1;return start+(end-start)*t+(x-last*t)*k});
}

/* ---------- market (simulated) ---------- */
const INDICES=[
  {id:'NIFTY50',name:'NIFTY 50',value:25842.15,chg:0.0024,week:-0.0055},
  {id:'SENSEX',name:'SENSEX',value:84612.40,chg:0.0022,week:-0.0049},
  {id:'NIFTYBANK',name:'NIFTY BANK',value:57318.60,chg:-0.0041,week:-0.026},
];
const MARKET_NEWS=[
  {tag:'Banking',text:'Bank stocks slipped for a fourth session after (simulated) RBI commentary on tighter system liquidity weighed on lenders\u2019 margin outlook.'},
  {tag:'IT',text:'IT services gained as a weaker rupee and two large simulated deal announcements lifted sentiment for exporters.'},
  {tag:'Flows',text:'Foreign investors were simulated net buyers of \u20b91,240 Cr in cash equities; domestic funds added \u20b9860 Cr.'},
];

/* ---------- sectors ---------- */
const SECTORS=['Financials','IT','Energy','Consumer','Auto','Industrials','Telecom','Healthcare','Others'];
const SECTOR_COL={Financials:'#20B486',IT:'#75A9C8',Energy:'#E3A93B',Consumer:'#B58BD6',Auto:'#5FC7D9',Industrials:'#8FA3B8',Telecom:'#E28B6B',Healthcare:'#9FD36B',Others:'#55667A'};
const LT={
  N50:{Financials:37,IT:12,Energy:10,Consumer:9,Auto:7,Industrials:6,Telecom:4,Healthcare:4,Others:11},
  MIRAE:{Financials:34,IT:11,Energy:8,Consumer:10,Auto:8,Industrials:7,Telecom:5,Healthcare:7,Others:10},
  PPFAS:{Financials:30,IT:12,Consumer:14,Energy:8,Auto:8,Healthcare:6,Telecom:3,Industrials:4,Others:15},
  HDFCF:{Financials:38,Healthcare:9,Auto:9,IT:8,Consumer:8,Telecom:6,Industrials:7,Energy:5,Others:10},
  SMALL:{Industrials:22,Financials:16,Consumer:14,Healthcare:11,IT:8,Auto:8,Others:21},
  BANK:{Financials:100},
};

/* ---------- seed portfolio ---------- */
const SEED_HOLDINGS=[
  {id:'HDFCBANK',qty:148,invested:130000,value:145000,day:-609,week:-4350},
  {id:'ICICIBANK',qty:79,invested:100000,value:110000,day:-385,week:-3080},
  {id:'RELIANCE',qty:89,invested:110000,value:125000,day:1359,week:1250},
  {id:'INFY',qty:56,invested:85000,value:90000,day:1305,week:-540},
  {id:'NIFTYBEES',qty:348,invested:90000,value:100000,day:240,week:-553},
  {id:'PPFAS',invested:120000,value:140000,day:294,week:560},
  {id:'MIRAELC',invested:70000,value:80000,day:120,week:-480},
  {id:'UTIN50',invested:45000,value:52650,day:126,week:-291},
];
const SEED_BY=Object.fromEntries(SEED_HOLDINGS.map(h=>[h.id,h]));

/* ---------- instruments ---------- */
const INSTRUMENTS=[
 {id:'RELIANCE',name:'Reliance Industries',short:'Reliance',sym:'RELIANCE',type:'stock',sector:'Energy',industry:'Oil-to-chemicals, retail & telecom',r:{'1M':.034,'6M':.071,'1Y':.118,'3Y':.214},
  f:{mcap:'\u20b919,01,000 Cr',pe:24.8,pb:2.3,roe:9.1,div:.39,eps:56.6,beta:1.02,de:.38},w52:[1201.3,1551.0],risk:'Moderate',
  about:'India\u2019s largest private-sector company by revenue, spanning oil-to-chemicals, retail and digital services. Earnings are tied to refining margins as well as consumer businesses, which gives it a mixed cyclical and growth profile.',
  risks:['Refining and petrochemical margins are cyclical','Large capital spending on new energy and telecom','Conglomerate structure can make valuation harder to read']},
 {id:'HDFCBANK',name:'HDFC Bank',short:'HDFC Bank',sym:'HDFCBANK',type:'stock',sector:'Financials',industry:'Private sector bank',r:{'1M':-.021,'6M':.046,'1Y':.104,'3Y':.262},
  f:{mcap:'\u20b97,49,600 Cr',pe:19.6,pb:2.6,roe:14.4,div:1.1,eps:50.0,beta:.92,de:null},w52:[842.6,1020.4],risk:'Moderate',
  about:'India\u2019s largest private bank by assets, with a broad retail, SME and corporate lending book. Following its merger with its parent mortgage lender, the focus has been on rebuilding deposit growth and margins.',
  risks:['Sensitive to interest rates and system liquidity','Deposit growth has lagged loan growth after the merger','Banking-sector news moves the stock together with peers']},
 {id:'ICICIBANK',name:'ICICI Bank',short:'ICICI Bank',sym:'ICICIBANK',type:'stock',sector:'Financials',industry:'Private sector bank',r:{'1M':-.015,'6M':.058,'1Y':.121,'3Y':.498},
  f:{mcap:'\u20b99,93,400 Cr',pe:18.9,pb:3.1,roe:17.2,div:.8,eps:73.7,beta:.98,de:null},w52:[1186.0,1494.8],risk:'Moderate',
  about:'A large private bank with strong retail and digital franchises. Over recent years it has delivered some of the highest return ratios among large Indian lenders.',
  risks:['Asset quality can weaken in a slowdown','Margin pressure if deposit costs rise','Moves closely with other bank stocks']},
 {id:'INFY',name:'Infosys',short:'Infosys',sym:'INFY',type:'stock',sector:'IT',industry:'IT services',r:{'1M':.052,'6M':.083,'1Y':.036,'3Y':.148},
  f:{mcap:'\u20b96,67,500 Cr',pe:25.1,pb:7.4,roe:29.8,div:2.7,eps:64.0,beta:.84,de:.09},w52:[1352.0,1790.5],risk:'Moderate',
  about:'Global IT services and consulting company earning most of its revenue from North America and Europe. Profitability is high and the balance sheet carries very little debt.',
  risks:['Depends on global technology spending cycles','Currency movements affect reported earnings','Pricing pressure from AI-led automation']},
 {id:'TCS',name:'Tata Consultancy Services',short:'TCS',sym:'TCS',type:'stock',sector:'IT',industry:'IT services',price:3284.10,chg:-.0062,r:{'1W':-.011,'1M':.028,'6M':-.034,'1Y':-.082,'3Y':.012},
  f:{mcap:'\u20b911,88,200 Cr',pe:24.2,pb:12.6,roe:51.5,div:3.8,eps:135.7,beta:.72,de:.08},w52:[2990.0,4120.0],risk:'Moderate',
  about:'India\u2019s largest IT services company by revenue, with long-running relationships across banking, retail and manufacturing clients worldwide. Known for consistent margins and high payouts to shareholders.',
  risks:['Slower client spending in key markets','Large size limits growth rate','Visa and regulatory changes overseas']},
 {id:'LT',name:'Larsen & Toubro',short:'L&T',sym:'LT',type:'stock',sector:'Industrials',industry:'Engineering & construction',price:3962.40,chg:.0084,r:{'1W':.006,'1M':.041,'6M':.112,'1Y':.095,'3Y':.612},
  f:{mcap:'\u20b95,45,100 Cr',pe:33.6,pb:5.2,roe:15.6,div:.9,eps:117.9,beta:1.08,de:1.2},w52:[3210.0,4040.0],risk:'Moderate',
  about:'Engineering, construction and technology conglomerate with a large order book across infrastructure, defence and energy. Often seen as a proxy for India\u2019s capital-expenditure cycle.',
  risks:['Execution delays on large projects','Working-capital intensive','Linked to government and private capex cycles']},
 {id:'BHARTIARTL',name:'Bharti Airtel',short:'Airtel',sym:'BHARTIARTL',type:'stock',sector:'Telecom',industry:'Telecom services',price:2105.60,chg:.0046,r:{'1W':.012,'1M':.019,'6M':.087,'1Y':.214,'3Y':1.62},
  f:{mcap:'\u20b912,60,400 Cr',pe:38.4,pb:9.8,roe:24.1,div:.8,eps:54.8,beta:.78,de:1.4},w52:[1560.0,2180.0],risk:'Moderate',
  about:'One of India\u2019s two leading telecom operators, with mobile, broadband and Africa businesses. Revenue per user has risen steadily after successive tariff increases.',
  risks:['Regulatory and spectrum costs','High debt from network investment','Tariff competition']},
 {id:'ITC',name:'ITC',short:'ITC',sym:'ITC',type:'stock',sector:'Consumer',industry:'FMCG & cigarettes',price:408.25,chg:-.0021,r:{'1W':-.004,'1M':-.012,'6M':-.046,'1Y':-.071,'3Y':.028},
  f:{mcap:'\u20b95,11,000 Cr',pe:25.3,pb:7.1,roe:28.4,div:3.5,eps:16.1,beta:.55,de:0},w52:[390.2,472.0],risk:'Low to moderate',
  about:'Diversified consumer company best known for cigarettes, alongside packaged foods, paperboards and agri-business. Generates strong cash flows and pays a high dividend.',
  risks:['Tax changes on cigarettes','Slower growth in FMCG segments','ESG-related investor exclusions']},
 {id:'PPFAS',name:'Parag Parikh Flexi Cap Fund',short:'Parag Parikh Flexi Cap',sym:'Direct \u00b7 Growth',type:'mf',cat:'Flexi Cap',nav:92.48,lt:'PPFAS',r:{'1M':.021,'6M':.064},ret:{y1:.142,y3:.216,y5:.228},bench:'NIFTY 500 TRI',benchRet:{y1:.098,y3:.168,y5:.189},
  er:.63,aum:'\u20b91,18,420 Cr',riskCat:'Very High',minSip:1000,exitLoad:'2% within 1 year, 1% within 2 years',assumed:12,holdingsCount:'~35 stocks + overseas & cash',
  about:'A flexi-cap fund that can invest across company sizes and holds a portion of its portfolio in overseas stocks. It is known for a value-conscious, low-churn approach and keeps some cash or arbitrage positions.',
  risks:['Equity fund: value can fall sharply in market corrections','Overseas holdings add currency risk','Concentrated portfolio of a few dozen stocks']},
 {id:'HDFCFLEXI',name:'HDFC Flexi Cap Fund',short:'HDFC Flexi Cap',sym:'Direct \u00b7 Growth',type:'mf',cat:'Flexi Cap',nav:2104.36,chg:.0032,lt:'HDFCF',r:{'1W':-.003,'1M':.018,'6M':.069},ret:{y1:.129,y3:.234,y5:.251},bench:'NIFTY 500 TRI',benchRet:{y1:.098,y3:.168,y5:.189},
  er:.74,aum:'\u20b982,960 Cr',riskCat:'Very High',minSip:100,exitLoad:'1% within 1 year',assumed:12,holdingsCount:'~50 stocks',
  about:'One of the oldest flexi-cap funds in India, investing across large, mid and small companies. Its portfolio currently leans towards financials and healthcare.',
  risks:['Equity fund: value can fall sharply in corrections','Higher financials weight than many peers','Style can underperform for long stretches']},
 {id:'MIRAELC',name:'Mirae Asset Large Cap Fund',short:'Mirae Asset Large Cap',sym:'Direct \u00b7 Growth',type:'mf',cat:'Large Cap',nav:118.62,lt:'MIRAE',r:{'1M':.012,'6M':.049},ret:{y1:.098,y3:.141,y5:.160},bench:'NIFTY 100 TRI',benchRet:{y1:.101,y3:.149,y5:.168},
  er:.55,aum:'\u20b940,180 Cr',riskCat:'Very High',minSip:100,exitLoad:'1% within 1 year',assumed:11,holdingsCount:'~80 stocks',
  about:'An actively managed fund investing mainly in India\u2019s 100 largest companies. Large-cap funds have found it harder to beat their benchmark after costs in recent years.',
  risks:['Has trailed its benchmark over 3 and 5 years in this data','Large caps can still fall 30%+ in bear markets','Active fee for a benchmark-like portfolio']},
 {id:'UTIN50',name:'UTI Nifty 50 Index Fund',short:'UTI Nifty 50 Index',sym:'Direct \u00b7 Growth',type:'mf',cat:'Index Fund',nav:176.40,lt:'N50',r:{'1M':.011,'6M':.047},ret:{y1:.106,y3:.139,y5:.157},bench:'NIFTY 50 TRI',benchRet:{y1:.108,y3:.141,y5:.159},
  er:.18,aum:'\u20b922,740 Cr',riskCat:'Very High',minSip:500,exitLoad:'Nil',assumed:11,te:.03,holdingsCount:'50 stocks (index)',
  about:'A passive fund that tracks the NIFTY 50 index of India\u2019s largest listed companies. Its aim is to match the index, minus a small cost, rather than to beat it.',
  risks:['Moves with the market; no downside protection','Index is heavy in financials (~37%)','Tracking error can widen in volatile periods']},
 {id:'NIPPONSC',name:'Nippon India Small Cap Fund',short:'Nippon India Small Cap',sym:'Direct \u00b7 Growth',type:'mf',cat:'Small Cap',nav:188.20,chg:.0092,lt:'SMALL',r:{'1W':.008,'1M':.027,'6M':.031},ret:{y1:.084,y3:.269,y5:.312},bench:'NIFTY Smallcap 250 TRI',benchRet:{y1:.071,y3:.244,y5:.286},
  er:.68,aum:'\u20b966,310 Cr',riskCat:'Very High',minSip:100,exitLoad:'1% within 1 year',assumed:13,holdingsCount:'~200 stocks',
  about:'One of the largest small-cap funds in India, holding a widely diversified basket of smaller companies. Small caps have delivered high long-run returns, with much deeper drawdowns.',
  risks:['Small caps can fall 40\u201360% in downturns','Lower liquidity in underlying stocks','Best suited to horizons of 7+ years']},
 {id:'NIFTYBEES',name:'Nippon India ETF Nifty 50 BeES',short:'Nifty 50 BeES',sym:'NIFTYBEES',type:'etf',index:'NIFTY 50',lt:'N50',r:{'1M':.011,'6M':.048,'1Y':.107,'3Y':.48},
  er:.04,te:.02,aum:'\u20b948,900 Cr',prem:.0003,riskCat:'Very High',
  about:'One of India\u2019s oldest and most traded exchange-traded funds, tracking the NIFTY 50. It trades on the exchange like a share, with very low running costs.',
  risks:['Moves with the NIFTY 50','Price can drift slightly from NAV in thin trading','Needs a demat account and brokerage to trade']},
 {id:'SETFNIF50',name:'SBI ETF Nifty 50',short:'SBI ETF Nifty 50',sym:'SETFNIF50',type:'etf',index:'NIFTY 50',lt:'N50',price:274.10,chg:.0024,r:{'1W':-.0055,'1M':.011,'6M':.048,'1Y':.107,'3Y':.48},
  er:.04,te:.02,aum:'\u20b92,08,000 Cr',prem:-.0002,riskCat:'Very High',
  about:'The largest ETF in India by assets, tracking the NIFTY 50. Widely used by institutional investors, which keeps it highly liquid.',
  risks:['Moves with the NIFTY 50','Small premium or discount to NAV is possible','Same index risk as any NIFTY 50 product']},
 {id:'BANKBEES',name:'Nifty Bank ETF',short:'Nifty Bank ETF',sym:'BANKBEES',type:'etf',index:'NIFTY BANK',lt:'BANK',price:576.80,chg:-.0039,r:{'1W':-.026,'1M':-.019,'6M':.041,'1Y':.098,'3Y':.36},
  er:.19,te:.04,aum:'\u20b97,850 Cr',prem:.0004,riskCat:'Very High',
  about:'Tracks the NIFTY BANK index of the 12 most liquid Indian bank stocks. It is a sector bet: returns depend entirely on how banks perform.',
  risks:['Single-sector exposure','Top two banks are ~50% of the index','Would add to any existing bank concentration']},
];
/* derive prices for seeded holdings so that value = qty x price exactly */
INSTRUMENTS.forEach(i=>{
  const h=SEED_BY[i.id];
  if(i.type==='mf'){i.price=i.nav}
  if(h){
    if(h.qty)i.price=Math.round(h.value/h.qty*100)/100;
    i.chg=h.day/(h.value-h.day);
    i.r=Object.assign({},i.r,{'1W':h.week/(h.value-h.week)});
  }
  if(i.type==='mf'){i.nav=i.price;i.r=Object.assign({},i.r,{'1Y':i.ret.y1,'3Y':Math.pow(1+i.ret.y3,3)-1})}
  if(i.type==='stock'||i.type==='etf'){if(!i.r['1Y'])i.r['1Y']=0}
});
const INST=Object.fromEntries(INSTRUMENTS.map(i=>[i.id,i]));
const TYPE_LABEL={stock:'Stock',mf:'Mutual fund',etf:'ETF'};
const TYPE_PLURAL={stock:'Stocks',mf:'Mutual funds',etf:'ETFs'};
const ALIASES=[
 ['HDFCFLEXI',['hdfc flexi','hdfc flexicap']],['PPFAS',['parag','ppfas','ppfcf']],['MIRAELC',['mirae']],['UTIN50',['uti']],
 ['NIPPONSC',['small cap','smallcap','nippon small','nippon india small']],['NIFTYBEES',['niftybees','nifty bees','nifty 50 bees','nippon india etf','nippon etf']],
 ['SETFNIF50',['sbi etf','sbi nifty','setfnif']],['BANKBEES',['bank etf','bankbees','nifty bank etf']],
 ['HDFCBANK',['hdfc bank','hdfcbank','hdfc']],['ICICIBANK',['icici']],['RELIANCE',['reliance','ril']],['INFY',['infosys','infy']],
 ['TCS',['tcs','tata consultancy']],['LT',['l&t','larsen','l and t']],['BHARTIARTL',['airtel','bharti']],['ITC',['itc']],
];
function findInsts(q){q=' '+q.toLowerCase()+' ';const out=[];let rest=q;
  for(const [id,al] of ALIASES){for(const a of al){const re=new RegExp('[^a-z]'+a.replace(/[&]/g,'\\&')+'[^a-z]');if(re.test(rest)){out.push(id);rest=rest.replace(re,' ');break}}}
  return out}

/* ---------- transactions (seed) ---------- */
function seedTxns(){
  const t=[];
  [['RELIANCE','2023-01-09',50000],['HDFCBANK','2023-03-14',75000],['ICICIBANK','2023-06-12',60000],['NIFTYBEES','2023-09-18',50000],['INFY','2023-11-20',45000],
   ['PPFAS','2024-01-05',12000],['MIRAELC','2024-05-10',6000],['RELIANCE','2024-08-19',60000],['HDFCBANK','2024-10-15',55000],['NIFTYBEES','2025-01-13',40000],
   ['ICICIBANK','2025-02-17',40000],['INFY','2025-04-21',40000],['UTIN50','2025-07-24',2500]]
   .forEach(([inst,date,amt])=>t.push({id:'b-'+inst+date,inst,date,amt,kind:'Buy'}));
  [['s-ppfas','PPFAS',5,'2024-01',3000],['s-mirae','MIRAELC',10,'2024-05',2000],['s-uti','UTIN50',24,'2025-07',2500]].forEach(([sid,inst,day,start,amt])=>{
    let d=new Date(+start.slice(0,4),+start.slice(5)-1,day);
    while(d<=TODAY){t.push({id:sid+iso(d),inst,date:iso(d),amt,kind:'SIP',sip:sid});d=new Date(d.getFullYear(),d.getMonth()+1,day)}
  });
  return t.sort((a,b)=>a.date<b.date?1:-1);
}
function seedStore(){return{
  v:3,
  profile:{name:'Aarav',full:'Aarav Mehta',email:'aarav.mehta@example.com',city:'Pune',risk:'Moderately aggressive',horizon:'7+ years'},
  holdings:SEED_HOLDINGS.map(h=>Object.assign({},h)),
  sips:[
    {id:'s-ppfas',fund:'PPFAS',amount:3000,day:5,start:'2024-01-05',status:'active',goal:'g-wealth'},
    {id:'s-mirae',fund:'MIRAELC',amount:2000,day:10,start:'2024-05-10',status:'active',goal:'g-house'},
    {id:'s-uti',fund:'UTIN50',amount:2500,day:24,start:'2025-07-24',status:'active',goal:'g-car'},
  ],
  goals:[
    {id:'g-emerg',name:'Emergency fund',icon:'shield',target:300000,date:'2027-09',savings:210000,monthly:10000,ret:6,linked:[],note:'Held in a savings account and liquid fund'},
    {id:'g-car',name:'First car',icon:'car',target:600000,date:'2029-12',savings:60000,monthly:4000,ret:10,linked:['UTIN50']},
    {id:'g-house',name:'House down payment',icon:'home',target:2500000,date:'2033-12',savings:150000,monthly:12000,ret:11,linked:['MIRAELC']},
    {id:'g-wealth',name:'Long-term wealth creation',icon:'trend',target:10000000,date:'2046-12',savings:0,monthly:0,ret:12,linked:['PPFAS','HDFCBANK','ICICIBANK','RELIANCE','INFY','NIFTYBEES']},
  ],
  watchlist:['TCS','BHARTIARTL','NIPPONSC','BANKBEES','HDFCFLEXI'],
  txns:seedTxns(),
  dismissed:[],
  settings:{briefingPopup:true,proactive:true},
  log:[],
}}
const SNAPSHOT={date:'2026-11-21',stock:418000,mf:268500,etf:97400};

/* ---------- finance helpers ---------- */
const annuity=(n,i)=>n<=0?0:(i?(Math.pow(1+i,n)-1)/i:n);
const grow=(pv,n,i)=>pv*Math.pow(1+i,Math.max(0,n));
function sipFV(sip,n,i){ // FV of a SIP over n months given its status
  if(!sip)return 0;
  if(sip.status==='active')return sip.amount*annuity(n,i);
  if(sip.status==='paused'&&sip.resume){const k=Math.max(0,monthsTo(TODAY,pISO(sip.resume)));return sip.amount*annuity(n-k,i)}
  return 0;
}

/* ---------- derived state ---------- */
function derive(s){
  const hs=s.holdings.map(h=>{const inst=INST[h.id];return Object.assign({},h,{inst,pnl:h.value-h.invested,ret:(h.value-h.invested)/h.invested,dayPct:h.day/(h.value-h.day),weekPct:h.week/(h.value-h.week)})});
  const T={value:0,invested:0,day:0,week:0};
  hs.forEach(h=>{T.value+=h.value;T.invested+=h.invested;T.day+=h.day;T.week+=h.week});
  T.pnl=T.value-T.invested;T.ret=T.pnl/T.invested;T.dayPct=T.day/(T.value-T.day);T.weekPct=T.week/(T.value-T.week);
  hs.forEach(h=>h.weight=h.value/T.value);
  const byId=Object.fromEntries(hs.map(h=>[h.id,h]));
  const alloc={stock:0,mf:0,etf:0};hs.forEach(h=>alloc[h.inst.type]+=h.value);
  // sectors
  const sec={},secDirect={};SECTORS.forEach(k=>{sec[k]=0;secDirect[k]=0});
  hs.forEach(h=>{const i=h.inst;if(i.type==='stock'){sec[i.sector]+=h.value;secDirect[i.sector]+=h.value}else{const w=LT[i.lt];for(const k in w)sec[k]+=h.value*w[k]/100}});
  const finPct=sec.Financials/T.value,bankDirect=hs.filter(h=>h.inst.type==='stock'&&h.inst.sector==='Financials');
  const bankDirectVal=bankDirect.reduce((a,h)=>a+h.value,0);
  const sorted=hs.slice().sort((a,b)=>b.value-a.value);
  const hhi=hs.reduce((a,h)=>a+h.weight*h.weight,0);
  // sips
  const sips=s.sips.map(x=>{const inst=INST[x.fund];const nd=nextOn(x.day);const paid=s.txns.filter(t=>t.sip===x.id);
    return Object.assign({},x,{inst,next:x.status==='active'?nd:(x.resume?nextOn(x.day,pISO(x.resume)):null),paidCount:paid.length,paidTotal:paid.reduce((a,t)=>a+t.amt,0),holding:byId[x.fund]})});
  const activeMonthly=sips.filter(x=>x.status==='active').reduce((a,x)=>a+x.amount,0);
  // goals
  const goals=s.goals.map(g=>goalCalc(g,s,byId));
  const d={hs,byId,T,alloc,sec,secDirect,finPct,bankDirectVal,bankDirect,sorted,hhi,effN:1/hhi,sips,activeMonthly,goals};
  d.health=healthCalc(d);
  d.alerts=buildAlerts(s,d);
  return d;
}
function goalCalc(g,s,byId,override){
  const end=pISO(g.date+'-01');const n=Math.max(1,monthsTo(TODAY,end));const i=g.ret/1200;
  const linkedVal=g.linked.reduce((a,id)=>a+(byId[id]?byId[id].value:0),0);
  const current=g.savings+linkedVal;
  const sips=s.sips.filter(x=>x.goal===g.id);
  let fvSip=0;sips.forEach(x=>{fvSip+=override&&override.id===x.id?override.fv(n,i):sipFV(x,n,i)});
  const sipMonthly=sips.filter(x=>x.status==='active').reduce((a,x)=>a+x.amount,0);
  const monthly=g.monthly+sipMonthly;
  const fvLump=grow(current,n,i),fvOther=g.monthly*annuity(n,i);
  const projected=fvLump+fvOther+fvSip;const ratio=projected/g.target;
  const required=Math.max(0,(g.target-fvLump)/annuity(n,i));
  const status=ratio>=1?'On track':ratio>=.9?'Slightly behind':'Needs attention';
  return Object.assign({},g,{end,n,i,linkedVal,current,sips,sipMonthly,monthly,fvLump,fvOther,fvSip,projected,ratio,required,status,
    progress:Math.min(1,current/g.target),remaining:Math.max(0,g.target-current),gap:ratio>=1?0:Math.max(0,required-monthly)});
}
function healthCalc(d){
  const top=d.sorted[0],L=top?top.weight:0,F=d.finPct;
  const s1=Math.round(L<=.10?100:L<=.20?100-(L-.10)*300:Math.max(20,70-(L-.20)*300));
  const s2=Math.round(F<=.40?90:Math.max(20,90-(F-.40)*400));
  const s3=Math.round(Math.min(100,d.effN/10*100));
  const inProfit=d.hs.filter(h=>h.pnl>0).length;const share=inProfit/Math.max(1,d.hs.length);
  const s4=Math.round(share*50+Math.min(1,Math.max(0,d.T.ret)/.15)*50);
  const shortEquity=d.goals.filter(g=>g.n<60&&g.linked.length);
  let s5=100;const riskNotes=[];
  if(shortEquity.length){s5-=15;riskNotes.push(shortEquity.map(g=>g.name).join(', ')+' ('+Math.round(shortEquity[0].n/12)+' years away) is funded partly by equity, which can fall 20\u201330% in a bad year.')}
  s5-=10;riskNotes.push('All invested money is in equity; there is no debt or hybrid allocation in this portfolio (the emergency fund is held separately in savings).');
  if(F>.40){s5-=10;riskNotes.push('High financials weight means a banking-sector shock would hit harder than the broad market.')}
  const best=d.hs.slice().sort((a,b)=>b.ret-a.ret);
  const dims=[
    {k:'Asset concentration',score:s1,head:top?top.inst.short+' is your largest holding at '+pct(L,1):'No holdings',
      body:'A single holding above 10% of the portfolio starts to dominate outcomes. Your top three holdings together are '+pct(d.sorted.slice(0,3).reduce((a,h)=>a+h.weight,0),1)+'.',
      how:'100 if the largest holding is \u226410%; minus 3 points per percentage point between 10% and 20%; steeper beyond 20%.'},
    {k:'Sector exposure',score:s2,head:'Financials are '+pct(F,1)+' after looking through funds',
      body:'Direct bank stocks are '+pct(d.bankDirectVal/d.T.value,1)+'; your funds and ETF add '+pct(F-d.bankDirectVal/d.T.value,1)+' through their own bank holdings. The NIFTY 50 itself holds about 37%.',
      how:'90 if no sector exceeds 40%; minus 4 points for every percentage point above 40%. Fund sector weights are illustrative factsheet figures.'},
    {k:'Diversification',score:s3,head:d.hs.length+' holdings, behaving like '+d.effN.toFixed(1)+' equal-sized ones',
      body:'"Effective holdings" is 1 \u00f7 the sum of squared weights (inverse HHI). Your funds and ETF each own 35\u201380 companies, so the underlying diversification is broader than the holding count suggests.',
      how:'Effective holdings \u00f7 10 \u00d7 100, capped at 100.'},
    {k:'Investment performance',score:s4,head:inProfit+' of '+d.hs.length+' holdings in profit; '+pct(d.T.ret)+' absolute return',
      body:'Best: '+best[0].inst.short+' ('+spct(best[0].ret,1)+'). Weakest: '+best[best.length-1].inst.short+' ('+spct(best[best.length-1].ret,1)+'). Absolute return ignores timing; it is not an annualised figure.',
      how:'50 \u00d7 share of holdings in profit + 50 \u00d7 (absolute return \u00f7 15%), capped at 100.'},
    {k:'Risk observations',score:s5,head:riskNotes.length+' observations',body:riskNotes.join(' '),
      how:'Starts at 100; minus 15 if a goal under 5 years away relies on equity; minus 10 with no debt allocation; minus 10 if any sector is above 40%.'},
  ];
  const overall=Math.round(dims.reduce((a,x)=>a+x.score,0)/dims.length);
  return{dims,overall,label:overall>=80?'Strong':overall>=65?'Good, with areas to watch':'Needs review'};
}
function buildAlerts(s,d){
  const A=[];const T=d.T;
  if(d.finPct>.40)A.push({id:'sector-fin',sev:'warn',icon:'pie',title:'Financials make up '+pct(d.finPct,1)+' of your portfolio',
    body:'Direct bank stocks are '+pct(d.bankDirectVal/T.value,1)+'; your funds and ETF add another '+pct(d.finPct-d.bankDirectVal/T.value,1)+' through their own bank holdings.',
    why:'Shown because one sector is above VISTA\u2019s 40% concentration threshold. For reference, the NIFTY 50 holds about 37% in financials.',ask:'Am I overexposed to banks?'});
  d.goals.filter(g=>g.ratio<.9).forEach(g=>A.push({id:'goal-'+g.id+'-'+Math.round(g.ratio*100),sev:'warn',icon:'target',title:g.name+' goal '+(g.ratio<.8?'needs attention':'is slightly behind'),
    body:'At '+inr(g.monthly)+'/month and '+g.ret+'% assumed return, you\u2019re projected to reach '+lakh(g.projected)+' of '+lakh(g.target)+' by '+fmtMY(g.end)+' ('+Math.round(g.ratio*100)+'%).',
    why:'Shown because the projected value is below 90% of the target under the goal\u2019s own assumptions.',ask:'Is my '+g.name.toLowerCase()+' goal on track?'}));
  d.sips.filter(x=>x.status==='active'&&daysTo(TODAY,x.next)<=7).forEach(x=>A.push({id:'sip-'+x.id+'-'+iso(x.next),sev:'info',icon:'repeat',title:x.inst.short+' SIP of '+inr(x.amount)+' on '+fmtDW(x.next),
    body:'Instalment '+(x.paidCount+1)+' of this SIP. Keep the amount in your linked bank account to avoid a missed instalment.',why:'Shown 7 days before every active SIP instalment.',nav:'sips'}));
  const wk=d.hs.filter(h=>Math.abs(h.weekPct)>=.025);
  if(wk.length)A.push({id:'wk-'+wk.map(h=>h.id).join('-'),sev:'info',icon:'trend',title:wk.length+' holding'+(wk.length>1?'s':'')+' moved more than 2.5% this week',
    body:wk.map(h=>h.inst.short+' '+spct(h.weekPct)+' ('+sinr(h.week)+')').join(', ')+'.',why:'Shown when a holding moves 2.5% or more over five sessions.',ask:'Why is my portfolio down this week?'});
  const sh=d.alloc.stock/T.value,prev=SNAPSHOT.stock/(SNAPSHOT.stock+SNAPSHOT.mf+SNAPSHOT.etf);
  if(Math.abs(sh-prev)>=.02)A.push({id:'alloc-'+Math.round(sh*1000),sev:'info',icon:'pie',title:'Direct-stock share '+(sh>prev?'rose':'fell')+' from '+pct(prev,1)+' to '+pct(sh,1),
    body:'Your direct stocks '+(sh>prev?'grew faster than':'lagged')+' your funds since the last monthly snapshot, so they now carry '+(sh>prev?'more':'less')+' weight in the portfolio.',
    why:'Shown because an asset class moved 2 or more percentage points since the '+fmtDS(pISO(SNAPSHOT.date))+' snapshot.',ask:'Review my asset allocation'});
  const nb=INDICES[2],n50=INDICES[0];
  if(Math.sign(nb.chg)!==Math.sign(n50.chg)&&d.finPct>.35)A.push({id:'mkt-bank-div',sev:'info',icon:'bar',title:'NIFTY BANK '+(nb.chg<0?'fell ':'rose ')+pct(Math.abs(nb.chg))+' while NIFTY 50 '+(n50.chg<0?'fell ':'rose ')+pct(Math.abs(n50.chg)),
    body:'Banks moved against the broader market today. With '+pct(d.finPct,0)+' of your money in financials, bank news matters more to you than to an index investor.',
    why:'Shown when the bank index moves opposite to the NIFTY 50 and financials are over 35% of your portfolio.',ask:'Explain today\u2019s market'});
  const dm=d.hs.filter(h=>Math.abs(h.dayPct)>=.01);
  if(dm.length)A.push({id:'day-'+dm.map(h=>h.id).join('-'),sev:'info',icon:'trend',title:dm.map(h=>h.inst.short).join(' and ')+' moved more than 1% today',
    body:dm.map(h=>h.inst.short+' '+spct(h.dayPct)+' ('+sinr(h.day)+')').join(', ')+' \u2014 together '+sinr(dm.reduce((a,h)=>a+h.day,0))+' of today\u2019s '+sinr(T.day)+'.',
    why:'Shown when a holding moves 1% or more in a session.',ask:'Why is my portfolio up today?'});
  return A.filter(a=>!s.dismissed.includes(a.id));
}

/* ---------- chart series ---------- */
const PERIODS=['1D','1W','1M','6M','1Y','ALL'];
const IPERIODS=['1D','1W','1M','6M','1Y','3Y'];
function tradingDays(from,to){const out=[];let d=new Date(from);while(d<=to){if(d.getDay()%6)out.push(new Date(d));d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)}return out}
function axis(p){
  if(p==='1D'){const out=[];for(let k=0;k<76;k++){const m=9*60+15+k*5;out.push({d:TODAY,l:fmtDS(TODAY)+', '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),s:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')})}return out}
  if(p==='1W'){const days=tradingDays(new Date(2026,11,15),TODAY);const out=[];days.forEach(d=>{for(let k=0;k<8;k++){const m=9*60+15+Math.round(k*375/7);out.push({d,l:fmtDW(d)+', '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),s:fmtDS(d)})}});return out}
  const from={'1M':addM(TODAY,-1),'6M':addM(TODAY,-6),'1Y':addM(TODAY,-12),'3Y':addM(TODAY,-36),'ALL':new Date(2023,0,9)}[p];
  let days=tradingDays(from,TODAY);
  if(p==='ALL'||p==='3Y')days=days.filter((d,i)=>i%5===0||i===days.length-1);
  return days.map(d=>({d,l:fmtD(d),s:(p==='1M'?fmtDS(d):fmtMY(d))}));
}
const GAIN_DELTA={'1M':16950,'6M':38400,'1Y':61200};
function investedAt(txns,d){const k=iso(d);let a=0;for(const t of txns)if(t.date<=k)a+=t.amt;return a}
function portfolioSeries(s,dd,p){
  const ax=axis(p),n=ax.length,T=dd.T;
  const gainEnd=T.pnl;
  const gd=p==='1D'?T.day:p==='1W'?T.week:p==='ALL'?gainEnd:GAIN_DELTA[p];
  const longP=p==='6M'||p==='1Y'||p==='ALL';
  const inv=ax.map(a=>longP||p==='1M'?investedAt(s.txns,a.d):T.invested);
  const amp=T.value*({'1D':.0016,'1W':.004,'1M':.008,'6M':.018,'1Y':.022,'ALL':.02}[p]);
  const g=bridge('pf'+p,n,gainEnd-gd,gainEnd,amp);
  if(p==='ALL')g[0]=0;
  const val=g.map((x,k)=>Math.max(inv[k]*0.8,inv[k]+x));
  return{ax,val,inv:longP?inv:null};
}
function instSeries(inst,p){
  const ax=axis(p),n=ax.length;const r=p==='1D'?inst.chg:inst.r[p]||0;
  const start=inst.price/(1+r);
  const vol={stock:.012,mf:.008,etf:.008}[inst.type]*({'1D':.25,'1W':.5,'1M':1,'6M':2.2,'1Y':3,'3Y':4.5}[p]);
  return{ax,val:bridge(inst.id+p,n,start,inst.price,inst.price*vol)};
}
function spark(inst,p){p=p||'1M';return instSeries(inst,p).val}

/* ---------- briefing ---------- */
function buildBriefing(s,d){
  const T=d.T;
  const up=d.hs.filter(h=>h.day>0).sort((a,b)=>b.day-a.day),dn=d.hs.filter(h=>h.day<0).sort((a,b)=>a.day-b.day);
  const wkBanks=d.bankDirect.reduce((a,h)=>a+h.week,0);
  const goalAtt=d.goals.filter(g=>g.ratio<.9).sort((a,b)=>a.ratio-b.ratio);
  const nextSip=d.sips.filter(x=>x.status==='active').sort((a,b)=>a.next-b.next)[0];
  const moves=[];
  if(up[0])moves.push({t:up[0].inst.short+' led gains',v:sinr(up[0].day),tone:'pos',d:spct(up[0].dayPct)+' on the day'});
  if(up[1])moves.push({t:up[1].inst.short,v:sinr(up[1].day),tone:'pos',d:spct(up[1].dayPct)});
  if(dn[0])moves.push({t:dn[0].inst.short+' was the biggest drag',v:sinr(dn[0].day),tone:'neg',d:spct(dn[0].dayPct)});
  const insights=[];
  insights.push({icon:'pie',t:'Sector concentration',b:'Financials are '+pct(d.finPct,1)+' of your portfolio including fund look-through, above the 40% comfort level.'});
  if(nextSip)insights.push({icon:'repeat',t:'SIP reminder',b:nextSip.inst.short+' SIP of '+inr(nextSip.amount)+' is due '+fmtDW(nextSip.next)+'. Monthly SIP commitment: '+inr(d.activeMonthly)+'.'});
  if(goalAtt[0])insights.push({icon:'target',t:'Goal progress',b:goalAtt[0].name+' is projected at '+Math.round(goalAtt[0].ratio*100)+'% of target. Reaching it needs about '+inr(goalAtt[0].required)+'/month vs '+inr(goalAtt[0].monthly)+' today.'});
  const obs='Your portfolio rose '+inr(T.day)+' today, led by '+(up[0]?up[0].inst.short:'')+(up[1]?' and '+up[1].inst.short:'')+'. Over the week, though, it is '+(T.week<0?'down ':'up ')+inr(Math.abs(T.week))+
    (d.bankDirect.length?(' \u2014 and your '+d.bankDirect.length+' bank stock'+(d.bankDirect.length>1?'s':'')+' alone '+(wkBanks<0?'lost ':'gained ')+inr(Math.abs(wkBanks))+'. With '+pct(d.finPct,0)+' in financials, bank-sector news moves your portfolio more than it moves the NIFTY 50.'):'.');
  return{date:TODAY,T,moves,insights,obs,headline:(T.week<0?'Up today, down on the week: banks are the swing factor':'A steady week for your portfolio')};
}
const PAST_BRIEFINGS=[
  {date:new Date(2026,11,18),head:'IT rally offsets bank weakness',val:'\u20b98,40,200',chg:'-0.31%',tone:'neg',obs:'Infosys added \u20b9980 while HDFC Bank and ICICI Bank fell for a third day. Financials exposure stayed above 45%; no new alerts were raised.',items:['NIFTY 50 -0.18%, NIFTY BANK -0.92% (simulated)','UTI Nifty 50 SIP due in 6 days','First car goal still below 75% of target']},
  {date:new Date(2026,11,17),head:'Bank stocks slip on liquidity commentary',val:'\u20b98,42,810',chg:'-0.44%',tone:'neg',obs:'A simulated central-bank liquidity note weighed on lenders. HDFC Bank and ICICI Bank together cost \u20b92,960 on the day.',items:['NIFTY BANK fell 1.2% (simulated)','Weekly bank drawdown flagged for the first time','No action needed: CUE flagged this for awareness']},
  {date:new Date(2026,11,16),head:'Quiet session, SIP portfolio steady',val:'\u20b98,46,530',chg:'+0.05%',tone:'pos',obs:'Very small moves across holdings. Your three SIP funds were within \u00b10.2% of the previous close.',items:['Markets range-bound (simulated)','Mirae Asset Large Cap instalment confirmed on 10 Dec','House down payment goal at 90% of projected target']},
  {date:new Date(2026,11,15),head:'Reliance and the market start the week higher',val:'\u20b98,46,110',chg:'+0.38%',tone:'pos',obs:'Reliance gained 1.4% and the NIFTY 50 rose 0.4%. Your portfolio slightly outpaced the index because of your Reliance weight.',items:['NIFTY 50 +0.41% (simulated)','Direct-stock share above 55% for the first time','Long-term wealth goal remains on track']},
  {date:new Date(2026,11,12),head:'Week closes higher; allocation drift noted',val:'\u20b98,42,900',chg:'+0.22%',tone:'pos',obs:'The portfolio ended the week up \u20b94,120. CUE noted that direct stocks have grown faster than funds over the past month.',items:['Allocation drift alert created','PPFAS and Mirae SIPs both completed this month','No goal deviations beyond last week']},
];

/* ---------- persistence ---------- */
const STORE_KEY='vista-demo-v3';
function loadStore(){try{const raw=localStorage.getItem(STORE_KEY);if(raw){const s=JSON.parse(raw);if(s&&s.v===3&&s.holdings)return s}}catch(e){}return seedStore()}
function saveStore(s){try{localStorage.setItem(STORE_KEY,JSON.stringify(s))}catch(e){}}
function sGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function sSet(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
