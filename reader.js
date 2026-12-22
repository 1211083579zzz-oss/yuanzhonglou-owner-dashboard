// Read-only report. Encryption is performed outside this website.
let d, updatedAt, day=7, sheetKey='', shown='', checking=false, toastClock;
const stamp=k=>updatedAt[k]||d.snapshotAt;
const queue={today:'今日待入住',new:'新订/变更',after:'取消/退款',waiting:'全部待入住',total:'全部预约'};
const metricNames=['成交','预约','在店','核销','退款'];
const period=r=>r.start===r.end?md(r.end):md(r.start)+' – '+md(r.end);
const link=(key,title,cl='link',symbol='')=>{
  const link=new URL(d.links[key]);
  if(!['https://life.douyin.com','https://www.life-data.cn'].includes(link.origin))throw Error('link');
  return '<a rel="noopener noreferrer" target="_blank" class="'+cl+'" href="'+escapeText(link.href)+'">'+(symbol?icon(symbol):'')+title+(symbol?'':icon('expand'))+'</a>';
};
const more=(key,title)=>link(key,title);
const rows=()=>d.sales.items.slice().sort((a,b)=>b.date.localeCompare(a.date));
const sum=key=>rows().reduce((s,x)=>s+x[key],0);
const fact=(name,v)=>'<div class="fact"><span>'+name+'</span><b>'+v+'</b></div>';
const quiet=s=>'<p class="dim">'+s+'</p>';
const note=s=>'<p class="callout">'+s+'</p>';
function report(){
  const r=d.reports['report'+day];
  const tabName=n=>d.reports['report'+n].end===cnDate(-1)?(n===1?'昨日':'近'+n+'日'):(n===1?md(d.reports.report1.end):n+'日');
  const year=r.start.slice(0,4)===r.end.slice(0,4)?r.start.slice(0,4)+' 年 ':'';
  const range=year?year+period(r):r.start+' 至 '+r.end;
  const rows=r.metrics.map(([money,mc,nights,nc],i)=>'<tr><th><button class="metric" data-action="metric'+i+'">'+metricNames[i]+icon('arrow')+'</button></th><td><strong>'+amount(money)+'</strong></td><td>'+diff(mc,i===4)+'</td><td><strong>'+num(nights)+'</strong></td><td>'+diff(nc,i===4)+'</td></tr>').join('');
  return '<div class="section-head"><h2>经营概览</h2><div class="tabs" role="group" aria-label="经营周期">'+[1,7,30].map(n=>'<button aria-pressed="'+(day===n)+'" data-action="period'+n+'">'+tabName(n)+'</button>').join('')+'</div></div><div class="caption">'+icon('calendar')+range+' · 对比前 '+day+' 日'+(r.end===cnDate(-1)?'':' · 历史')+'</div><table aria-label="金额、间夜与上期对比"><thead><tr><th>指标</th><th>金额</th><th>环比</th><th>间夜</th><th>环比</th></tr></thead><tbody>'+rows+'</tbody></table><div class="tail"><span>核销金额与结算到账分开统计</span>'+more('overview','生意经')+'</div>';
}
function render(){
  document.querySelector('h1').textContent=d.store;
  document.title=d.store+' · 经营看板';
  $('tools').innerHTML=link('new','最新订单','top-btn sync');
  const multiple=new Set(Object.keys(queue).map(stamp)).size>1;
  const counters=['today','new','after','waiting'].map(k=>{
    const name=k==='today'&&stamp(k).slice(0,10)!==cnDate()?'当日待入住':queue[k];
    return btn(k,'<span>'+name+icon('arrow')+'</span><strong>'+num(d[k])+'</strong>'+
      (multiple?'<small>'+time(stamp(k))+'</small>':''),'counter '+(d[k]&&k!=='waiting'?'flag':''));
  }).join('');
  const g=d.goods;
  const goods=[['已上架',g.listed],['审核中',g.review],['审核驳回',g.rejected],['已下架',g.off]].map(([k,v])=>btn('goods','<span>'+k+'</span><strong>'+num(v)+'</strong>','gstat')).join('');
  const task=(k,s,t,sub,n,hot=false)=>btn(k,'<span class="marker">'+icon(s)+'</span><span><b>'+t+'</b><small>'+sub+'</small></span><em>'+n+'</em>'+icon('arrow'),'task'+(hot?' attention':''));
  $('desk').innerHTML=
    '<div class="statusline"><span>抖音来客 · 全部门店</span>'+btn('source',icon('clock')+(multiple?'各项时间':'预约快照 '+time(stamp('today')))+icon('arrow'),'source')+'</div>'+
    '<section class="hotel" aria-label="预约快照"><div class="queue">'+counters+'</div><nav class="dock" aria-label="快捷操作">'+
    link('coupon','团购验券','btn light','scan')+link('today','入住核销','btn main','bed')+'</nav></section>'+
    '<div class="notice"><span>非实时数据 · 待办请到来客核对</span>'+link('trade','查最新交易')+'</div>'+
    '<div class="grid"><section class="panel report" id="report">'+report()+'</section>'+
    '<section class="panel focus"><div class="section-head"><h2>重点跟进</h2>'+btn('sales','预售明细'+icon('arrow'))+'</div>'+
    (d.today&&stamp('today').slice(0,10)===cnDate()?task('today','bed','今日待入住','客人实际到店后确认',num(d.today)+' 笔',true):'')+
    task('after','back','取消与退款','含平台已处理的记录',num(d.after)+' 条'+(d.after?'待看':''),!!d.after)+
    task('sales','note','已付未预约',period(d.sales)+' 下单 · '+num(sum('nights'))+' 晚',num(rows().length)+' 笔')+
    btn('sales','<span>未预约订单实付</span><b>'+amount(sum('fen'))+'</b>'+icon('arrow'),'balance')+
    '</section><section class="panel"><div class="section-head"><h2>团购商品</h2>'+link('goods','商品管理')+'</div><div class="goods-data">'+goods+'</div>'+
    '<div class="tail"><span>'+time(stamp('goods'))+' 快照</span>'+btn('goods','商品明细'+icon('arrow'))+'</div></section>'+
    '<section class="panel"><div class="section-head"><h2>预约与交易</h2>'+btn('source','数据来源'+icon('arrow'))+'</div>'+
    btn('total','<span>酒店预约全列表</span><strong>'+num(d.total)+' 笔</strong>'+icon('arrow'),'rowlink')+
    btn('sales','<span>预售订单 <small>'+period(d.sales)+' 下单</small></span><strong>'+num(d.sales.total)+' 笔</strong>'+icon('arrow'),'rowlink')+
    '</section></div><footer>实际到店后再确认入住 '+btn('source','各项时间'+icon('arrow'))+'</footer>';
  if($('sheet').open)details(sheetKey);
  shown=cnDate();
}
function details(key){
  let title=queue[key],body='',target=key,label='去来客 · '+title;
  if(key==='today'&&stamp(key).slice(0,10)!==cnDate())title=md(stamp(key))+' 待入住快照';
  if(key==='source'){
    title='数据来源与时间';
    const names={...queue,goods:'团购商品',sales:'预售订单',report1:'单日经营',report7:'7 日经营',report30:'30 日经营'};
    body=quiet('来客与生意经网页快照 · 北京时间')+Object.entries(names).map(([k,v])=>fact(v,stamp(k).slice(0,16).replace('T',' '))).join('')+
      note('网站每分钟检查是否有新版报表。当前没有接入抖音来客自动推送，新订、变更和退款请到官方页面核对。')+
      quiet('完整链接可以查看经营数据，请只留给老板本人。');
    target='new';label='查看最新订单';
  }else if(key==='sales'){
    title='已付未预约'; target='trade'; label='去来客 · 交易查询';
    body=quiet(period(d.sales)+' 下单 · 共 '+num(d.sales.total)+' 笔预售。下方仅列全单未预约，按下单日从新到旧排列。')+
      fact(num(rows().length)+' 笔 · '+num(sum('nights'))+' 晚',amount(sum('fen')))+
      rows().map(x=>'<div class="sale"><div>'+escapeText(x.name)+'<small>'+md(x.date)+' 下单 · '+num(x.nights)+' 晚</small></div><strong>'+amount(x.fen)+'</strong></div>').join('')+
      quiet(time(stamp(key))+' 核对 · 退款和取消记录已排除。');
  }else if(key==='goods'){
    title='团购商品'; label='打开商品管理';
    const g=d.goods;
    body=quiet(time(stamp('goods'))+' 状态快照')+fact('已上架 / 审核中',g.listed+' / '+g.review)+fact('已下架 / 审核驳回',g.off+' / '+g.rejected)+
      fact('待商家审核 / 草稿',g.merchant+' / '+g.draft)+fact('违规即将下架',g.warning)+
      '<h3>'+md(d.snapshotAt)+' 在售商品记录</h3>'+d.catalog.map(x=>'<div class="sale"><div>'+escapeText(x.name)+
      '<small>已售 '+num(x.sold)+(x.paidYuan?' · 商促价 ¥'+num(x.paidYuan):'')+'</small></div><strong>¥'+num(x.priceYuan)+'</strong></div>').join('');
  }else if(/^metric[0-4]$/.test(key)){
    const i=Number(key.slice(-1));
    title=metricNames[i]+'明细';target='overview';label='打开生意经';
    body=quiet(['按平台成交时间统计。','预订与实际到店分别统计。','在店数据可能跨多个周期。','核销金额与实际结算到账分开统计。','本期退款可能对应此前的成交。'][i])+
      [1,7,30].map(n=>{const r=d.reports['report'+n], m=r.metrics[i];return fact(period(r),amount(m[0])+'　'+num(m[2])+' 间夜');}).join('')+
      note('周期有重叠，不能相加。环比为与前一等长周期的变化。');
  }else if(Object.hasOwn(queue,key)){
    body=quiet(time(stamp(key))+' 快照 · '+num(d[key])+' 条');
    const tips={
      today:'客人已实际办理入住后，再核对门店、房型、晚数和退款状态，在来客确认入住。已入住、已取消和退款中的订单请勿重复操作。',
      after:'这里统计待查看的售后记录。平台可能已经同意退款或取消，请先在来客核对结果，避免重复退款。',
      waiting:'包含不同到店日期的预约，请按实际入住时间处理。',
      new:'核对到店日期、晚数和剩余客房，确认可接待后再到来客处理。',
      total:'包含历史预约、取消及退款记录。确认入住前请核对实际到店情况。'
    };
    if(key==='after'&&d.afterNotes.length)body+=d.afterNotes.map(n=>'<p>'+escapeText(n)+'</p>').join('');
    body+=note(tips[key]);
  }else return;
  sheetKey=key;
  $('sheet-title').textContent=title;
  $('content').innerHTML=body;
  $('actions').innerHTML=(key==='source'?btn('refresh','检查报表','btn light'):'')+link(target,label,'btn primary');
  if(!$('sheet').open){$('sheet').showModal();$('content').scrollTop=0;}
}
function inform(message){
  const el=$('toast');el.textContent=message;el.hidden=false;
  clearTimeout(toastClock);toastClock=setTimeout(()=>{el.hidden=true;},3800);
}
$('close').innerHTML=icon('x');
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-action]')?.dataset.action;
  if(!key)return;
  if(key==='close')return $('sheet').close();
  if(key==='refresh'){$('sheet').close();return check(true);}
  if(!d)return;
  if(/^period(1|7|30)$/.test(key)){
    day=Number(key.slice(6));$('report').innerHTML=report();
    $('report').querySelector('[aria-pressed=true]').focus({preventScroll:true});return;
  }
  details(key);
});
$('sheet').addEventListener('close',()=>{sheetKey='';$('content').replaceChildren();$('actions').replaceChildren();});
