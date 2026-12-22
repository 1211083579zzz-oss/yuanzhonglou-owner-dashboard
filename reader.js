'use strict';
// The owner report has no business write path. All controls work on the decrypted report.
let d, updatedAt, day=7, sheetKey='', shown='', checking=false, toastClock;
let orderFilter=0, saleSort=0;
const stamp=k=>updatedAt[k]||d.snapshotAt;
const queue={today:'今日待入住',new:'新订与变更',waiting:'全部待入住',after:'取消与退款',total:'全部预约'};
const metricNames=['成交','预约','在店','核销','退款'];
const period=r=>r.start===r.end?md(r.end):md(r.start)+' – '+md(r.end);
const dated=k=>k==='today'&&stamp(k).slice(0,10)!==cnDate()?md(stamp(k))+' 待入住':queue[k];
const caption=t=>'<p class="caption">'+t+'</p>';
const note=t=>'<p class="note">'+t+'</p>';
const fact=(name,v)=>'<div class="fact"><span>'+name+'</span><b>'+v+'</b></div>';
const arrow=icon('arrow');
const sum=(key,items=d.sales.items)=>items.reduce((n,r)=>n+r[key],0);
const periods=[1,7,30];
const shortMoney=n=>n==null?'—':'¥'+num(n/100,n%100===0?0:2);
const selected=(key,label,on)=>'<button data-action="'+key+'" aria-pressed="'+on+'">'+label+'</button>';
const stampText=k=>stamp(k).slice(0,4)===cnDate().slice(0,4)?time(stamp(k)):stamp(k).slice(0,16).replace('T',' ');
const safeStatus=['全部','已入住','已离店','已取消','已退款','待入住'];
const drawLandscape=()=>`<svg class="landscape" viewBox="0 0 220 154" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
  <circle cx="162" cy="45" r="20" fill="#eccb8d"/>
  <path fill="#649082" d="M48 119Q79 72 100 74T156 55Q179 35 192 41Q208 43 220 26V154H12Z"/>
  <path fill="#427869" d="M0 145C48 137 78 83 107 87S148 69 176 68S204 59 220 49V154H0Z"/>
  <path fill="#2c6659" d="M60 154Q93 117 131 108T186 88Q202 73 220 75V154Z"/>
  <g fill="none" stroke="#acd0b1" stroke-width=".85" opacity=".62">
   <path d="M78 90Q94 74 114 76Q129 76 158 56T192 47Q209 47 220 36"/>
   <path d="M38 137Q93 85 106 92T151 81T193 70Q211 65 220 56M51 135Q91 95 111 97T166 80T205 69L220 63"/>
   <path d="M75 150Q99 118 143 112T189 93Q209 80 220 83M89 154Q104 125 151 116T190 99Q206 87 220 91M108 151Q116 128 154 122T193 105Q205 96 220 96"/>
  </g>
  <g fill="#17493f" stroke="#eed7a1" stroke-width="1.15" stroke-linejoin="round">
    <path d="M157 117V94H197V117ZM150 96Q165 95 177 81Q188 95 204 96Z"/>
    <path d="M166 88V76H188V88L177 81ZM160 77Q171 76 177 66Q183 76 194 77Z"/>
    <path d="M177 62V67M160 99H194M164 100V116M171 100V115M184 100V115M191 100V115M177 77V80"/>
  </g>
  <path fill="#17493f" d="M0 154C32 153 77 131 116 133S155 113 182 113Q210 115 220 102V154Z"/>
  <path fill="none" stroke="#d3c49c" stroke-linecap="round" stroke-width="1.1" d="M27 151Q80 131 104 136T161 118Q178 110 193 113T220 106M121 43q4 -1 7 2 2 -5 6 -6M102 55q3 -1 6 1 2 -4 5 -5"/>
</svg>`;
function report(){
  const r=d.reports['report'+day], [money,change,nights]=r.metrics[3];
  const fresh=r.end===cnDate(-1);
  const tabs=periods.map(n=>selected('period'+n,n===1?(d.reports.report1.end===cnDate(-1)?'昨日':'单日'):n+'日',day===n)).join('');
  const edge=(!fresh?r.end.slice(0,4)+' 年 ':'')+period(r)+(fresh?'':' · 历史');
  const big=btn('metric3',drawLandscape()+
    '<span class="hero-label">核销金额'+arrow+'</span><strong class="hero-amount'+(amount(money).length>11?' long':'')+'">'+amount(money)+'</strong>'+
    '<span class="compare">较上期 '+diff(change)+'</span>'+
    '<span class="hero-bottom"><span>核销间夜 <b>'+num(nights)+'</b></span><span>'+edge+'</span></span>','hero');
  const rest=[0,1,2,4].map(i=>{
    const [fen,delta,count]=r.metrics[i];
    return btn('metric'+i,'<span>'+metricNames[i]+'</span><b>'+shortMoney(fen)+'</b><span>'+num(count)+'</span>'+diff(delta,i===4)+arrow,'mrow');
  }).join('');
  return '<section class="finance"><div class="heading"><h2>经营概览</h2><div class="tabs" role="group" aria-label="经营周期">'+tabs+'</div></div>'+big+
    '<div class="measure"><div class="mrow labels"><span>指标</span><span>金额</span><span>间夜</span><span>金额环比</span></div>'+rest+'</div></section>';
}
function actionRow(key,symbol,title,sub,value,emphasis=false){
  return btn(key,'<span class="tile">'+icon(symbol)+'</span><span class="row-name">'+title+'<small>'+sub+'</small></span><strong>'+value+'</strong>'+arrow,'entry'+(emphasis?' alert':''));
}
function attention(){
  const g=d.goods, count=d.sales.items.length;
  const checked=d.after>0&&d.afterNotes?.length===d.after;
  const qc=['today','new','waiting'].map(k=>btn(k,'<span>'+dated(k)+'</span><strong aria-label="'+num(d[k])+' 笔">'+num(d[k])+'</strong>','count'+(d[k]?' hot':''))).join('');
  const as=actionRow('after','back','取消与退款',checked?'平台已处理':(d.after?'含平台处理的记录':'暂无记录'),num(d.after)+' 条',!!d.after&&!checked);
  const at=new Set(Object.keys(queue).map(stamp)).size===1?stampText('today'):'各项时间';
  return '<section class="review"><div class="heading"><h2>酒店预约</h2>'+btn('source',icon('clock')+at+' 快照'+arrow)+'</div>'+
    '<div class="paper"><div class="counts">'+qc+'</div>'+btn('orders','<span>预约记录</span><span>共 '+num(d.total)+' 笔'+arrow+'</span>','total')+as+'</div></section>'+
    '<section class="focus"><div class="heading"><h2>重点关注</h2>'+btn('refresh',icon('refresh')+'检查报表')+'</div><div class="paper rows">'+
      actionRow('sales','calendar','已付未预约',num(sum('nights'))+' 晚 · 实付 '+amount(sum('fen')),num(count)+' 笔',count>0)+
      actionRow('goods','shop','团购商品','在售 '+num(g.listed)+' 件 · 已下架 '+num(g.off)+' 件',g.warning?num(g.warning)+' 件将下架':g.rejected?num(g.rejected)+' 件驳回':'查看',!!(g.warning||g.rejected))+
    '</div></section>';
}
function render(){
  const content=report()+attention();
  document.title=d.store+' · 经营看板';
  document.querySelector('h1').textContent=d.store;
  $('tools').innerHTML=btn('source','报表快照 · 未直连'+icon('info'),'status');
  const dock=[['orders','note','预约'],['sales','scan','预售'],['goods','shop','商品'],['stays','calendar','入住跟进']];
  $('desk').innerHTML='<div class="layout">'+content+'</div><footer>抖音来客 · 全部门店<span>北京时间</span></footer>'+
    '<nav aria-label="快捷查看"><div class="wrap">'+dock.map(([k,ic,t])=>btn(k,icon(ic)+t,'nav-item')).join('')+'</div></nav>';
  if($('sheet').open)details(sheetKey,true);
  shown=cnDate();
}
function orders(){
  const data=d.bookings||[];
  const choices=safeStatus.map((text,i)=>({i,text,n:i?data.filter(b=>b.status===text).length:data.length})).filter(x=>x.n);
  if(!choices.some(c=>c.i===orderFilter))orderFilter=0;
  const subset=data.filter(row=>!orderFilter||row.status===safeStatus[orderFilter]);
  const filters=choices.map(({text,i,n})=>selected('filter'+i,text+' '+n,orderFilter===i)).join('');
  const items=subset.map(b=>'<div class="visit"><span>'+escapeText(b.arrival.replace('-','/'))+'</span><span>'+escapeText(b.departure.replace('-','/'))+'</span><b class="'+(b.status==='已入住'?'good':'')+'">'+escapeText(b.status)+'</b></div>').join('');
  return caption(stampText('total')+' 核对 · 全部预约 '+num(d.total)+' 笔')+
    (data.length?'<p>以下为来客列表首页的 '+num(data.length)+' 笔，按原顺序显示。</p><div class="chips" role="group" aria-label="筛选预约">'+filters+'</div><div class="visit labels"><span>到店</span><span>离店</span><span>平台状态</span></div>'+items:note('本期仅收录预约数量，尚无逐笔明细。'))+
    caption('日期为原预约月日，入住状态与实际核销分开统计。');
}
function sales(){
  const rows=[...d.sales.items].sort((a,b)=>saleSort===1?b.fen-a.fen:saleSort===2?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
  const sorts=['最新下单','实付最高','最早下单'].map((t,i)=>selected('sort'+i,t,i===saleSort)).join('');
  return caption(period(d.sales)+' 下单 · 共 '+num(d.sales.total)+' 笔预售')+
    fact('全单未预约 '+num(rows.length)+' 笔 · '+num(sum('nights'))+' 晚',amount(sum('fen')))+
    (rows.length?'<div class="chips" role="group" aria-label="预售排序">'+sorts+'</div>':'')+
    rows.map(x=>'<div class="sale"><span>'+escapeText(x.name)+'<small>'+md(x.date)+' 下单 · '+num(x.nights)+' 晚</small></span><strong>'+amount(x.fen)+'</strong></div>').join('')+
    caption(stampText('sales')+' 核对 · 已排除退款和取消。');
}
function metric(i){
  const tips=['按平台成交时间统计。','预约和实际到店分别统计。','在店数据可能跨多个周期。','核销金额与结算到账分开统计。','本期的退款可能来自更早的成交。'];
  return caption(tips[i])+periods.map(n=>{
    const r=d.reports['report'+n],m=r.metrics[i];
    return '<div class="compare-row"><h3>'+n+' 日 · '+period(r)+'</h3>'+fact('金额',amount(m[0])+'　'+diff(m[1],i===4))+fact('间夜',num(m[2])+'　'+diff(m[3],i===4))+'</div>';
  }).join('')+caption('环比与前一个等长周期比较。各周期重叠，不能相加。');
}
function details(key,keep=false){
  let body='',title=dated(key);
  if(!keep){orderFilter=0;saleSort=0;}
  if(key==='orders'||key==='total'){
    title='预约记录'; body=orders();
  }else if(key==='sales'){
    title='已付未预约';body=sales();
  }else if(key==='stays'){
    title='入住跟进';
    const stays=(d.bookings||[]).filter(b=>b.status==='已入住');
    const slots=stays.slice().sort((a,b)=>a.departure.localeCompare(b.departure)).map(s=>
      '<div class="visit"><span>'+escapeText(s.arrival.replace('-','/'))+'</span><span>'+escapeText(s.departure.replace('-','/'))+'</span><b class="good">已入住</b></div>').join('');
    body=caption(stampText('today')+' 预约快照 · 未直连')+
      fact(dated('today'),num(d.today)+' 笔')+
      fact('全部待入住',num(d.waiting)+' 笔')+
      (d.today?note('待入住仅有统计数量。确认前需核对实际到店与退款状态。'):'')+
      (slots?'<h3>已入住记录</h3>'+caption('仅列出预约首页 '+num(d.bookings.length)+' 笔中标为已入住的记录。')+
        '<div class="visit labels"><span>到店</span><span>预计离店</span><span>平台状态</span></div>'+slots:'')+
      '<h3>核销时间</h3>'+note('适用酒店新预售券规则的订单，由抖音在离店次日自动核销。已入住不代表已核销。')+
      caption('本店各券适用规则待核实。看板未获订单操作权限，无法提交入住或核销。');
  }else if(key==='goods'){
    title='团购商品';
    const g=d.goods;
    body=caption(stampText('goods')+' 商品状态')+
      fact('已上架 / 已下架',num(g.listed)+' / '+num(g.off))+
      fact('审核中 / 审核驳回',num(g.review)+' / '+num(g.rejected))+
      fact('待商家审核 / 草稿',num(g.merchant)+' / '+num(g.draft))+fact('违规即将下架',num(g.warning))+
      '<h3>'+time(d.snapshotAt)+' 在售记录</h3>'+d.catalog.map(x=>'<div class="sale"><span>'+escapeText(x.name)+
        '<small>已售 '+num(x.sold)+(x.paidYuan!=null?' · 商促价 ¥'+num(x.paidYuan):'')+'</small></span><strong>'+shortMoney(x.priceYuan==null?null:x.priceYuan*100)+'</strong></div>').join('');
  }else if(key==='source'){
    title='报表与同步';
    const names={...queue,today:dated('today'),sales:'预售订单',goods:'团购商品',report1:'单日经营',report7:'7 日经营',report30:'30 日经营'};
    body=note('未接入来客酒店接口。网站只能读取已发布的报表，无法自动获取新订单或提交入住、核销。')+
      '<p>网站打开时和前台每分钟检查一次新版报表。所有时间均为北京时间。</p>'+
      '<h3>来客和生意经核对时间</h3>'+Object.entries(names).map(([k,v])=>fact(v,stamp(k).slice(0,16).replace('T',' '))).join('')+
      caption('持有完整链接即可解锁，请仅限老板本人使用。');
  }else if(/^metric[0-4]$/.test(key)){
    const i=Number(key.slice(-1)); title=metricNames[i]+'明细';body=metric(i);
  }else if(key==='after'){
    body=caption(stampText('after')+' 核对 · '+num(d.after)+' 条记录')+
      (d.afterNotes.length?d.afterNotes.map(x=>'<p class="result">'+icon('check')+'<span>'+escapeText(x)+'</span></p>').join(''):
        note(d.after?'统计包含平台处理的记录。逐条结果尚未核对。':'本次核对没有取消或退款记录。'));
  }else if(Object.hasOwn(queue,key)){
    const text={today:'当天待入住',waiting:'全部待入住',new:'新订或变更'}[key];
    body=caption(stampText(key)+' 核对')+fact(text,num(d[key])+' 笔')+
      note(d[key]?'本报表只收录该项数量。入住前请核对实际到店与取消、退款情况。':'本次核对没有'+text+'的预约。')+
      (key==='new'?'':caption('适用新预售券规则的酒店订单由平台在离店次日自动核销。具体以订单规则和平台记录为准。'));
  }else return;
  sheetKey=key;
  $('sheet-title').textContent=title;
  $('content').innerHTML=body;
  const extra=key==='source'?btn('refresh','检查报表','btn light'):
    key==='stays'?btn('metric3','核销明细','btn light'):['today','new','waiting','after'].includes(key)?btn('orders','预约记录','btn light'):'';
  $('actions').innerHTML=extra+btn('close','完成','btn primary');
  if(!$('sheet').open)$('sheet').showModal();
  if(!keep)$('content').scrollTop=0;
}
function inform(message){
  const el=$('toast');el.textContent=message;el.hidden=false;
  clearTimeout(toastClock);toastClock=setTimeout(()=>{el.hidden=true;},3200);
}
$('close').innerHTML=icon('x');
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-action]')?.dataset.action;
  if(!key)return;
  if(key==='close')return $('sheet').close();
  if(key==='refresh'){if($('sheet').open)$('sheet').close();return check(true);}
  if(!d)return;
  if(/^period(1|7|30)$/.test(key)){
    day=Number(key.slice(6));render();
  }else if(/^filter[0-5]$/.test(key)||/^sort[0-2]$/.test(key)){
    if(key.startsWith('filter'))orderFilter=Number(key.slice(-1));
    else saleSort=Number(key.slice(-1));
    details(sheetKey,true);
    $('content').scrollTop=0;
  }else return details(key);
  document.querySelector('[data-action="'+key+'"]')?.focus?.({preventScroll:true});
});
$('sheet').addEventListener('close',()=>{sheetKey='';$('content').replaceChildren();$('actions').replaceChildren();});
