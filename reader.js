'use strict';

// Shared page-shell and route rendering. Business data and interaction state stay in reader.js.
globalThis.OwnerViews = Object.freeze({
  renderShell({store, route, sideRoute, mobileRoute, routeNames, tools, side, mobile, home, railSource}) {
    document.title=store+' · '+(route==='home'?'经营总览':(routeNames[route]||'经营详情'));
    document.querySelector('h1').textContent=store;
    document.getElementById('top-context').textContent=route==='home'?'老板经营看板':(routeNames[route]||'经营详情');
    document.getElementById('tools').innerHTML=tools;
    document.getElementById('side-nav').innerHTML=side;
    document.getElementById('mobile-nav').innerHTML=mobile;
    document.getElementById('desk').innerHTML=home;
    document.getElementById('rail-source').innerHTML=railSource;
    document.getElementById('desk').hidden=route!=='home';
    document.getElementById('route-view').hidden=route==='home';
    for(const [id,current] of [['side-nav',sideRoute],['mobile-nav',mobileRoute]]){
      document.querySelectorAll('#'+id+' [data-action]').forEach(item=>{
        if(item.dataset.action===current)item.setAttribute('aria-current','page');
        else item.removeAttribute('aria-current');
      });
    }
  },
  renderRoute({title, kicker, meta, body, actions, tools, keep}) {
    document.getElementById('desk').hidden=true;
    document.getElementById('route-view').hidden=false;
    const back=document.getElementById('route-back-label');
    if(back) back.textContent=history.state?.ownerRoute?'返回上一页':'返回总览';
    document.getElementById('route-title').textContent=title;
    document.getElementById('route-kicker').textContent=kicker;
    document.getElementById('route-meta').textContent=meta;
    document.getElementById('content').innerHTML=body;
    document.getElementById('actions').innerHTML=actions;
    document.getElementById('route-tools').innerHTML=tools;
    if(!keep){
      document.getElementById('content').scrollTop=0;
      window.scrollTo?.(0,0);
    }
  }
});

'use strict';

// 只解析用户选中的汇总文字。调用方负责预览、合并、记录来源和核对时间。
function parsePhoneText(text, today) {
  const invalid = () => { throw new Error('请只粘贴带数字的预约统计，或一份含完整周期和十项指标的经营概览。'); };
  const validDate = s => {
    if (typeof s !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(s)) return false;
    const ms = Date.parse(s);
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === s;
  };
  if (!validDate(today) || typeof text !== 'string' || !text.trim() || text.length > 150000) invalid();
  const source = text.normalize('NFKC').trim();
  if (/姓名|电话|手机|联系人|联系地址|身份证|证件号|入住人|预订人|购买人|订单(编)?号|预约单号|确认号|房间号|券码|邮箱|[\d*]{10,}|\*{3,}|1[3-9]\d[ -]?\d{4}[ -]?\d{4}/.test(source)) {
    throw new Error('请去掉顾客信息、订单编号和券码，只保留汇总数据。');
  }
  if (/加载中|正在加载|请求失败|加载失败|暂无权限|无权访问|系统繁忙|暂无数据|请选择角色/.test(source)) {
    throw new Error('页面未显示完整数据，请加载完成后复制明确的数字。');
  }

  const blocks = {};
  const labels = {
    '今日待入住': 'today', '新订/变更': 'new', '新订与变更': 'new',
    '待入住': 'waiting', '全部待入住': 'waiting',
    '取消/退款': 'after', '取消与退款': 'after', '全部预约': 'total'
  };
  const flat = source.replace(/\s+/g, ' ');
  if (!/周期|核心数据|经营概览/.test(flat)) {
    // 仅允许标签和数字，不能从空列表、导航栏、分页或未选中的筛选项推断数量。
    const pair = new RegExp('(' + Object.keys(labels).join('|') +
      ') *:? *(\\(?) *(\\d{1,3},\\d{3}|\\d{1,6}) *(\\)?) *(?:笔|条)? *', 'y');
    let cursor = 0;
    while (cursor < flat.length) {
      pair.lastIndex = cursor;
      const m = pair.exec(flat);
      if (!m || Boolean(m[2]) !== Boolean(m[4])) invalid();
      const key = labels[m[1]];
      if (key in blocks) invalid();
      blocks[key] = Number(m[3].replace(',', ''));
      cursor = pair.lastIndex;
    }
    if (blocks.today > blocks.waiting ||
        ['today', 'waiting', 'new'].some(k => blocks[k] > blocks.total)) {
      throw new Error('预约数量互相矛盾，请核对同一门店和筛选范围。');
    }
    return {blocks};
  }

  const ranges = [...flat.matchAll(/周期 *:? *(20\d\d-\d\d-\d\d) *[~至] *(20\d\d-\d\d-\d\d)(?!\d)/g)];
  if (ranges.length !== 1 || /今日待入住|新订[/与]变更|取消[/与]退款|全部预约/.test(flat)) invalid();
  const [range, start, end] = ranges[0];
  const days = (Date.parse(end) - Date.parse(start)) / 86400000 + 1;
  if (!validDate(start) || !validDate(end) || end >= today || ![1, 7, 30].includes(days)) {
    throw new Error('请选择已经结束的单日、7 日或 30 日经营概览。');
  }
  const section = flat.slice(ranges[0].index + range.length).split(/注 *:|数据周期/, 1)[0];
  const titles = /(?:成交|预约|在店|核销|退款)(?:金额|间夜)/g;
  if ((section.match(/核心数据/g) || []).length !== 1 ||
      (section.match(titles) || []).length !== 10 || (section.match(/较前/g) || []).length !== 10) invalid();

  const rows = new Map();
  const metric = /(成交|预约|在店|核销|退款)(金额|间夜) *¥? *((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?) *较前 *(\d{1,2}) *日 *([+−-]?\d+(?:\.\d+)?%|--|—)(?= |$|成交|预约|在店|核销|退款)/g;
  for (const [, stage, unit, value, comparison, delta] of section.matchAll(metric)) {
    const key = stage + unit;
    if (rows.has(key) || Number(comparison) !== days) invalid();
    const [whole, fraction = ''] = value.replace(/,/g, '').split('.');
    const money = unit === '金额';
    const n = money ? Number(whole) * 100 + Number(fraction.padEnd(2, '0')) : Number(whole);
    if ((!money && Number(fraction) !== 0) || !Number.isSafeInteger(n) ||
        n > (money ? 1e11 : 1e8)) invalid();
    const change = delta.endsWith('%') ? Number(delta.slice(0, -1).replace('−', '-')) : null;
    if (change !== null && (!Number.isFinite(change) || Math.abs(change) > 1e10)) invalid();
    rows.set(key, [n, change]);
  }
  if (rows.size !== 10) invalid();
  const metrics = ['成交', '预约', '在店', '核销', '退款'].map(stage =>
    [...rows.get(stage + '金额'), ...rows.get(stage + '间夜')]);
  blocks['report' + days] = {start, end, metrics};
  return {blocks};
}

'use strict';
// Browser-only notes and summaries. The URL key, original input and platform data never enter storage.
let published, localKeys=new Set(), pendingImport, saving=false;
let device={patch:{},marks:{}}, deviceWarning='', deviceKey, storeName, savedCipher=null;
const localAAD=new TextEncoder().encode('owner-device-v1');
const localNow=()=>new Date(Date.now()+28800000).toISOString().slice(0,23)+'+08:00';
const localEncode=a=>btoa(Array.from(new Uint8Array(a),v=>String.fromCharCode(v)).join(''));
const timeOf=(obj,k)=>obj.updatedAt[k]||obj.data.snapshotAt;
const validCounts=x=>['today','new','waiting','after','total'].every(k=>Number.isSafeInteger(x?.[k])&&x[k]>=0)&&x.today<=x.waiting&&x.waiting<=x.total&&x.new<=x.total;
async function loadDevice(raw){
  if(!('localStorage' in window))return;
  try{
    // Use a separate, non-exportable encryption key and unique storage slot per site and link.
    const material=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveKey']);
    const salt=new TextEncoder().encode(location.pathname);
    deviceKey=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:localAAD},
      material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    storeName='owner-notes-v1:'+location.pathname+':'+localEncode(await crypto.subtle.digest('SHA-256',raw)).slice(0,16);
    savedCipher=window.localStorage.getItem(storeName);
    if(!savedCipher)return;
    const packet=JSON.parse(savedCipher);
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(packet.iv),additionalData:localAAD},
      deviceKey,decode(packet.ct));
    const obj=JSON.parse(new TextDecoder().decode(plain));
    if(obj.v!==1||!obj.patch||!obj.marks)throw Error();
    device=obj;
  }catch{
    deviceKey=null;
    deviceWarning='本机记录无法读取，当前仅显示网站报表。请检查浏览器存储设置。';
  }
}
function compose(base,state){
  const data={...base.data,reports:{...base.data.reports}}, times={...base.updatedAt};
  const active=new Set();
  for(const [k,{at,value}] of Object.entries(state.patch)){
    const report=/^report(1|7|30)$/.test(k);
    if(!report&&!Object.hasOwn(queue,k))continue;
    if(report&&value.end<data.reports[k].end)continue;
    if((!report||value.end===data.reports[k].end)&&Date.parse(at)<=Date.parse(timeOf(base,k)))continue;
    if(report)data.reports[k]=value;
    else data[k]=value;
    times[k]=at;active.add(k);
  }
  if(!validCounts(data))throw Error('预约数与其他栏目不一致，请同时更新今日待入住、全部待入住和全部预约。');
  if(Object.keys(queue).some(k=>active.has(k)))data.bookings=[];
  if(active.has('after'))data.afterNotes=[];
  return {data,times,active};
}
function activate(base,state=device){
  let view;
  try{view=compose(base,state);if(deviceKey)deviceWarning='';}
  catch{
    const patch=Object.fromEntries(Object.entries(state.patch).filter(([k])=>k.startsWith('report')));
    view=compose(base,{patch});
    if(state===device)device={...device,patch};
    deviceWarning='网站预约与本机数字冲突，暂时只显示网站预约。请重新导入同一范围的统计。';
  }
  published=base;d=view.data;updatedAt=view.times;localKeys=view.active;
}
function proposal(blocks,at){
  const patch=Object.fromEntries([...localKeys].map(k=>[k,device.patch[k]]));
  for(const [k,value] of Object.entries(blocks)){
    if(k.startsWith('report')&&value.end<d.reports[k].end)throw Error('当前报表的结束日期更晚，请核对周期。');
    if(Date.parse(at)<=Date.parse(stamp(k)))throw Error('该栏目已有更新记录，请核对手机时间和报表。');
    patch[k]={at,value};
  }
  const state={patch,marks:{...device.marks},undo:{at,keys:Object.keys(blocks),patch:device.patch}};
  compose(published,state);
  return state;
}
const followFields={new:['new'],stays:['today','waiting'],after:['after'],sales:['sales'],goods:['goods']};
const fingerprint=k=>JSON.stringify([cnDate(),...followFields[k].map(f=>[stamp(f),d[f]]),
  ...(k==='stays'?[d.bookings||[]]:k==='after'?[d.afterNotes||[]]:[])]);
const marked=k=>device.marks[k]?.version===fingerprint(k);
async function persistDevice(next){
  if(!deviceKey)throw Error('无法在此浏览器保存，请用 Safari 允许网站存储后重试。');
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:localAAD},deviceKey,
    new TextEncoder().encode(JSON.stringify({...next,v:1})));
  const cipher=JSON.stringify({iv:localEncode(iv),ct:localEncode(ct)});
  if(window.localStorage.getItem(storeName)!==savedCipher)throw Error('另一个页面更新了记录，请重新打开本页。');
  window.localStorage.setItem(storeName,cipher);
  savedCipher=cipher;device=next;deviceWarning='';activate(published);
}

'use strict';
// The owner report has no business write path. All controls work on the decrypted report.
let d, updatedAt, day=7, activeRoute='home', shown='', checking=false, toastClock, siteCheckedAt=0;
let orderFilter=0, saleSort=0;
const stamp=k=>updatedAt[k]||d.snapshotAt;
const queue={today:'今日待入住',new:'新订与变更',waiting:'全部待入住',after:'取消与退款',total:'全部预约'};
const metricNames=['成交','预约','在店','核销','退款'];
const period=r=>r.start===r.end?md(r.end):(r.start.slice(0,4)===r.end.slice(0,4)?md(r.start)+' – '+md(r.end):r.start+' – '+r.end);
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
function updateReportCheck(at=Date.now()){
  siteCheckedAt=at;
  const el=$('sync-checked');
  if(el)el.textContent=at?'上次检查 '+new Date(at+28800000).toISOString().slice(11,16):'正在检查';
}
const safeStatus=['全部','已入住','已离店','已取消','已退款','待入住'];
function report(){
  const r=d.reports['report'+day];
  const tabs=periods.map(n=>selected('period'+n,n===1?(d.reports.report1.end===cnDate(-1)?'昨日':'单日'):n+'日',day===n)).join('');
  const fresh=r.end===cnDate(-1);
  const edge=(localKeys.has('report'+day)?'本机导入 · ':'')+period(r)+(fresh?'':' · 历史');
  const rows=[0,1,2,3,4].map(i=>{
    const [fen,delta,count]=r.metrics[i];
    return btn('metric'+i,'<span class="metric-label"><span>'+metricNames[i]+'</span><small>'+num(count)+' 间夜</small></span><b class="metric-amount">'+amount(fen)+'</b><span class="metric-change">'+diff(delta,i===4)+'</span>'+arrow,'mrow m'+i+(i===3?' is-focus':''));
  }).join('');
  return '<section class="finance"><div class="section-head"><div><h2>经营概览</h2><p>'+edge+'</p></div><div class="tabs" role="group" aria-label="经营周期">'+tabs+'</div></div>'+ 
    '<div class="metric-paper"><div class="metric-head"><span>指标 / 间夜</span><span>金额</span><span>环比</span><span aria-hidden="true"></span></div>'+rows+'</div>'+ 
    '<p class="section-foot">环比按前一等长周期计算。核销金额与结算到账分别统计。</p></section>';
}
function actionRow(key,symbol,title,sub,value,emphasis=false){
  return btn(key,'<span class="tile">'+icon(symbol)+'</span><span class="row-name">'+title+'<small>'+sub+'</small></span><strong>'+value+'</strong>'+arrow,'entry'+(emphasis?' alert':''));
}
function attention(){
  const g=d.goods, count=d.sales.items.length;
  const checked=d.after>0&&d.afterNotes?.length===d.after;
  const qc=['today','new','waiting','total'].map(k=>btn(k,'<span>'+dated(k)+'</span><strong aria-label="'+num(d[k])+' 笔">'+num(d[k])+'</strong><small>查看记录</small>','count q-'+k+(d[k]?' hot':''))).join('');
  const as=actionRow('after','back','取消与退款',marked('after')?'本机已核对':checked?'平台已处理':(d.after?'需核对处理结果':'暂无记录'),num(d.after)+' 条',!!d.after&&!checked&&!marked('after'));
  const all=Object.keys(queue);
  const at=new Set(all.map(stamp)).size===1?stampText('today')+(localKeys.has('today')?' · 本机导入':' · 网站快照'):'分项记录时间不同';
  return '<section class="review"><div class="section-head"><div><h2>酒店预约</h2><p>记录 '+at+'</p></div>'+btn('orders','全部记录 '+arrow,'section-link')+'</div>'+ 
    '<div class="queue-paper"><div class="counts">'+qc+'</div>'+as+'</div></section>'+ 
    '<section class="focus"><div class="section-head"><div><h2>经营跟进</h2><p>需要查看的事项</p></div>'+btn('follow','本机跟进 '+icon('arrow'),'section-link')+'</div><div class="paper rows">'+ 
      actionRow('stays','bed','入住跟进','入住状态与预约样本',num(d.today)+' 笔',d.today>0)+
      actionRow('sales','calendar','已付未预约',marked('sales')?'本机已核对':num(sum('nights'))+' 晚 · 实付 '+amount(sum('fen')),num(count)+' 笔',count>0&&!marked('sales'))+ 
      actionRow('goods','shop','团购商品',marked('goods')?'本机已核对':'在售 '+num(g.listed)+' 件 · 已下架 '+num(g.off)+' 件',g.warning?num(g.warning)+' 件将下架':g.rejected?num(g.rejected)+' 件驳回':'查看',!!(g.warning||g.rejected)&&!marked('goods'))+ 
    '</div></section>';
}
function render(){
  const content=attention()+report();
  const side=[['home','chart','经营总览'],['orders','calendar','预约记录'],['stays','bed','入住跟进'],['sales','note','预售订单'],['goods','shop','团购商品'],['follow','check','经营跟进'],['voucher','scan','团购券说明'],['source','clock','数据与接入']];
  const dock=[['home','chart','总览'],['orders','calendar','预约'],['business','shop','经营'],['more','note','更多']];
  const sideRoute=['today','new','waiting','after','total'].includes(activeRoute)?'orders':/^metric[0-4]$/.test(activeRoute)?'home':['update','input','previewData'].includes(activeRoute)?'source':activeRoute;
  const mobileRoute=['sales','goods','follow'].includes(sideRoute)?'business':['source','voucher'].includes(sideRoute)?'more':sideRoute==='stays'?'orders':sideRoute;
  const dataLabel=localKeys.has('today')?'预约含本机导入':'网站快照';
  const home=(deviceWarning?note(deviceWarning):'')+ 
    '<section class="hero"><div class="hero-copy"><span class="hero-kicker">老板经营看板</span><h2 id="page-title" tabindex="-1">经营总览</h2><p>预约、交易与商品，随时查阅。</p><div class="hero-detail"><span>'+dataLabel+'</span><span>预约数据截至 '+stampText('today')+'</span></div></div></section>'+
    '<section class="sync-status" aria-label="数据连接状态"><span class="status-mark">'+icon('info')+'</span><div class="sync-copy"><strong>抖音来客尚未直连</strong><p>本站每分钟检查报表版本，平台数据和核销状态以抖音来客为准。</p><div class="sync-meta"><span id="sync-checked">正在检查</span>'+(localKeys.size?'<span>含本机导入</span>':'')+'</div></div><div class="sync-actions">'+btn('refresh',icon('refresh')+'检查报表','refresh-button')+btn('source','数据说明'+arrow,'sync-detail')+'</div></section>'+
    '<div class="layout">'+content+'</div>';
  OwnerViews.renderShell({
    store:d.store,route:activeRoute,sideRoute,mobileRoute,routeNames,
    tools:btn('source',icon('clock')+'数据说明'+arrow,'status'),
    side:side.map(([key,ic,label])=>btn(key,icon(ic)+label,'side-item')).join(''),
    mobile:dock.map(([key,ic,label])=>btn(key,icon(ic)+label,'nav-item')).join(''),
    home,railSource:'<strong><span class="owner-dot"></span>报表只读</strong><p>记录时间 '+stampText('today')+'<br>平台操作请在来客完成</p>'
  });
  updateReportCheck(siteCheckedAt);
  if(activeRoute!=='home'&&(activeRoute!=='input'||!$('paste')))details(activeRoute,true);
  shown=cnDate();
}
const routeNames={orders:'预约记录',total:'预约记录',today:'今日待入住',new:'新订与变更',waiting:'全部待入住',after:'取消与退款',stays:'入住跟进',business:'经营管理',sales:'预售订单',goods:'团购商品',follow:'经营跟进',more:'更多功能',source:'接入状态',voucher:'团购券说明',update:'本机导入',input:'导入汇总',previewData:'核对本机更新',metric0:'成交明细',metric1:'预约明细',metric2:'在店明细',metric3:'核销明细',metric4:'退款明细'};
function routeUrl(key){
  const url=new URL(location.href);
  if(key==='home')url.searchParams.delete('view');else url.searchParams.set('view',key);
  return url.pathname+url.search+url.hash;
}
function routeFromUrl(){
  const value=new URL(location.href).searchParams.get('view')||'home';
  if(value==='previewData'&&!pendingImport){
    history.replaceState(history.state,'',routeUrl('input'));
    return 'input';
  }
  return Object.hasOwn(routeNames,value)?value:'home';
}
function navigate(key,{push=true}={}){
  if(!Object.hasOwn(routeNames,key)&&key!=='home')return;
  if(key===activeRoute)return;
  if(push&&key!==activeRoute)history.pushState({ownerRoute:key},'',routeUrl(key));
  activeRoute=key;
  orderFilter=0;saleSort=0;
  if(key!=='previewData')pendingImport=null;
  // Entering the input route always starts a fresh form. Polling a report preserves the current form.
  if(key==='input')$('content').innerHTML='';
  render();
  window.scrollTo?.(0,0);
  $(key==='home'?'page-title':'route-title')?.focus?.({preventScroll:true});
}
const labelOf=k=>({...queue,stays:'入住跟进',sales:'预售订单',goods:'团购商品',report1:'单日经营',report7:'7 日经营',report30:'30 日经营'})[k];
const sourceOf=k=>(localKeys.has(k)?'本机导入':'网站快照')+' · '+stampText(k);
function updatePanel(){
  const entries=[...localKeys];
  return caption('此页每分钟检查已发布的报表，不会从抖音来客请求订单或经营数据。下面的粘贴只保存在当前浏览器。')+
    actionRow('refresh','refresh','检查网站报表','重新读取已发布的数据','')+
    actionRow('input','phone','粘贴汇总至本机','更新本机预约统计或经营概览','')+
    actionRow('source','clock','数据来源与接入状态','查看记录时间和平台连接情况','')+
    (entries.length?'<h3>本机导入</h3>'+entries.map(k=>fact(labelOf(k),stampText(k))).join(''):'')+
    (device.undo&&device.undo.keys.some(k=>localKeys.has(k)&&stamp(k)===device.undo.at)?
      btn('undoImport','撤回上次导入 · '+time(device.undo.at),'btn light full'):'')+
    caption('本机导入和跟进标记加密保存在当前浏览器。换手机或清除网站数据后不会保留，也不会改动来客记录。');
}
function previewPanel(){
  const values=Object.entries(pendingImport.blocks);
  const rows=values.map(([k,v])=>{
    if(k.startsWith('report'))return '<h3>'+labelOf(k)+'</h3>'+caption(v.start+' 至 '+v.end)+
      v.metrics.map((m,i)=>fact(metricNames[i],amount(m[0])+' · '+num(m[2])+' 间夜')).join('');
    return fact(labelOf(k),num(d[k])+' → '+num(v)+(k==='after'?' 条':' 笔'));
  }).join('');
  return caption('请确认是本店最新汇总。只更新下列栏目，保留其余数据。')+rows+
    (values.some(([k])=>Object.hasOwn(queue,k))?note('汇总不含逐笔状态，保存后会隐藏旧预约明细。更新售后时也会隐藏旧处理结果。'):'')+
    caption('仅保存在本机，不会发送给抖音。');
}
function followPanel(){
  return caption('只记录本机核对进度。跨日或对应数据更新后，需重新核对。')+
    Object.keys(followFields).map(k=>actionRow(k,marked(k)?'check':'note',labelOf(k),
      marked(k)?'本机已核对 · '+time(device.marks[k].at):'尚未标记',k==='new'?num(d.new)+' 笔':'')).join('');
}
function actionError(text){
  let error=$('edit-error');
  if(!error)return inform(text);
  error.hidden=false;error.textContent=text;error.scrollIntoView?.({block:'nearest'});
}
async function changeDevice(key){
  if(saving||activeRoute==='home')return;
  const target=activeRoute;
  if(shown!==cnDate()){render();return actionError('日期已变化，请重新核对。');}
  saving=true;
  try{
    if(key==='preview'&&target==='input'){
      const {blocks}=parsePhoneText($('paste').value,cnDate());
      const at=localNow();
      proposal(blocks,at);
      pendingImport={blocks,at,version,day:cnDate()};
      $('paste').value='';navigate('previewData');
      return;
    }
    let next,message,nextDay;
    if(key==='applyImport'&&target==='previewData'&&pendingImport){
      if(pendingImport.version!==version||pendingImport.day!==cnDate())throw Error('报表或日期已变化，请返回重新核对。');
      next=proposal(pendingImport.blocks,pendingImport.at);
      const period=Object.keys(pendingImport.blocks).find(k=>k.startsWith('report'));
      if(period)nextDay=Number(period.slice(6));
      message='已更新本机汇总，可在「本机导入」中撤回';
    }else if(key==='undoImport'&&target==='update'&&device.undo){
      next={marks:device.marks,patch:device.undo.patch};
      compose(published,next);
      message='已撤回上次本机导入';
    }else if(key==='mark'&&Object.hasOwn(followFields,target)){
      next={...device,marks:{...device.marks}};
      if(marked(target)){delete next.marks[target];message='已撤回本机标记';}
      else{next.marks[target]={version:fingerprint(target),at:localNow()};message='已在本机标记核对';}
    }else return;
    await persistDevice(next);
    if(nextDay)day=nextDay;
    if(key==='applyImport'){
      activeRoute='home';history.replaceState({ownerRoute:'home'},'',routeUrl('home'));
    }
    render();inform(message);
  }catch(e){actionError(e.name==='Error'?e.message:'保存失败，请检查浏览器存储设置。');}
  finally{saving=false;}
}
function orders(){
  const data=d.bookings||[];
  const choices=safeStatus.map((text,i)=>({i,text,n:i?data.filter(b=>b.status===text).length:data.length})).filter(x=>x.n);
  if(!choices.some(c=>c.i===orderFilter))orderFilter=0;
  const subset=data.filter(row=>!orderFilter||row.status===safeStatus[orderFilter]);
  const filters=choices.map(({text,i,n})=>selected('filter'+i,text+' '+n,orderFilter===i)).join('');
  const items=subset.map(b=>'<div class="visit"><span>'+escapeText(b.arrival.replace('-','/'))+'</span><span>'+escapeText(b.departure.replace('-','/'))+'</span><b class="'+(b.status==='已入住'?'good':'')+'">'+escapeText(b.status)+'</b></div>').join('');
  return caption(sourceOf('total')+' · 全部预约 '+num(d.total)+' 笔')+
    '<div class="paper route-links">'+actionRow('stays','bed','入住跟进','查看待入住和已入住记录','查看')+'</div>'+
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
  if(key!=='previewData')pendingImport=null;
  if(key==='business'){
    title='经营管理';
    body=caption('查看预售订单、商品状态和本机跟进。数据来自已发布报表。')+
      actionRow('sales','calendar','预售订单','已付款但尚未预约的订单',num(d.sales.items.length)+' 笔')+
      actionRow('goods','shop','团购商品','上架、审核与违规下架状态',num(d.goods.warning||0)+' 件提醒',d.goods.warning>0)+
      actionRow('follow','check','经营跟进','记录本机查看进度','打开');
  }else if(key==='more'){
    title='更多功能';
    body=caption('查看接入状态、团购券说明，或在本机更新汇总。')+
      actionRow('source','clock','数据来源与更新时间','平台连接状态与各栏目时间','查看')+
      actionRow('voucher','scan','团购券说明','平台核销规则与到店核对','查看')+
      actionRow('update','phone','本机导入汇总','只保存到当前浏览器，不更新平台','打开');
  }else if(key==='orders'||key==='total'){
    title='预约记录'; body=orders();
  }else if(key==='sales'){
    title='已付未预约';body=sales();
  }else if(key==='stays'){
    title='入住跟进';
    const stays=(d.bookings||[]).filter(b=>b.status==='已入住');
    const waiting=(d.bookings||[]).filter(b=>b.status==='待入住');
    const slots=stays.map(s=>
      '<div class="visit"><span>'+escapeText(s.arrival.replace('-','/'))+'</span><span>'+escapeText(s.departure.replace('-','/'))+'</span><b class="good">已入住</b></div>').join('');
    body=caption('入住统计 · 未直连')+
      fact(dated('today')+'<small>'+sourceOf('today')+'</small>',num(d.today)+' 笔')+
      fact('全部待入住<small>'+sourceOf('waiting')+'</small>',num(d.waiting)+' 笔')+
      (d.today?note('待入住统计需先核对实际到店与退款状态，下面的样本仅来自预约首页。'):'')+
      (waiting?'<h3>待入住样本</h3>'+caption('仅列出预约首页 '+num(waiting.length)+' 笔待入住记录，不代表全部待入住。')+
        '<div class="visit labels"><span>到店</span><span>预计离店</span><span>平台状态</span></div>'+
        waiting.map(s=>'<div class="visit"><span>'+escapeText(s.arrival.replace('-','/'))+'</span><span>'+escapeText(s.departure.replace('-','/'))+'</span><b>'+escapeText(s.status)+'</b></div>').join(''):'')+
      (slots?'<h3>已入住记录</h3>'+caption('仅列出预约首页 '+num(stays.length)+' 笔已入住记录。')+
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
    title='接入状态与数据时间';
    body=note('此网站目前未直连抖音来客。页面每分钟只检查本站已发布的报表，不会实时拉取订单，也不能接单、入住或核销。私有操作工作台尚未部署并连接获批的服务。')+
      '<h3>记录时间 · 北京时间</h3>'+[...Object.keys(queue),'sales','goods','report1','report7','report30'].map(k=>fact(labelOf(k),sourceOf(k))).join('')+
      caption('预约时间为汇总记录时间，部分明细来自较早的复核。持有完整链接即可查看，请勿转发。')+
      btn('refresh','重新检查网站报表','btn light full');
  }else if(key==='voucher'){
    title='普通团购券';
    body=note('本店尚未接通普通团购核销权限。这里不会要求输入或保存券码。')+
      '<h3>到店核对</h3><p>先确认券种、适用门店、商品和份数。普通团购券需在来客验券，看到平台核销成功后再交付。</p>'+
      '<h3>酒店预售券</h3>'+caption('酒店预约和普通团购分开办理。适用酒店新预售券规则的订单在离店次日由平台核销。');
  }else if(key==='follow'){
    title='本机跟进';body=followPanel();
  }else if(key==='update'){
    title='本机导入';body=updatePanel();
  }else if(key==='input'){
    title='粘贴来客汇总';
    body='<label for="paste">预约统计或一份完整的生意经概览</label>'+
      '<textarea id="paste" rows="6" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="150000" placeholder="今日待入住 …&#10;新订/变更 …&#10;全部待入住 …&#10;取消/退款 …&#10;全部预约 …"></textarea>'+
      caption('只粘贴带数字的栏目。请勿输入姓名、电话、订单号或券码。经营概览需包含周期、金额、间夜和环比。');
  }else if(key==='previewData'&&pendingImport){
    title='核对本机更新';body=previewPanel();
  }else if(/^metric[0-4]$/.test(key)){
    const i=Number(key.slice(-1)); title=metricNames[i]+'明细';body=metric(i);
  }else if(key==='after'){
    body=caption(sourceOf('after')+' · '+num(d.after)+' 条记录')+
      (d.afterNotes.length?d.afterNotes.map(x=>'<p class="result">'+icon('check')+'<span>'+escapeText(x)+'</span></p>').join(''):
        note(d.after?'统计包含平台处理的记录。逐条结果尚未核对。':'本次核对没有取消或退款记录。'));
  }else if(Object.hasOwn(queue,key)){
    const text={today:'当天待入住',waiting:'全部待入住',new:'新订或变更'}[key];
    body=caption(sourceOf(key))+fact(text,num(d[key])+' 笔')+
      note(d[key]?'本报表只收录该项数量。入住前请核对实际到店与取消、退款情况。':'本次核对没有'+text+'的预约。')+
      (key==='new'?'':caption('适用新预售券规则的酒店订单由平台在离店次日自动核销。具体以订单规则和平台记录为准。'));
  }else return;
  const track=Object.hasOwn(followFields,key);
  const age=(Date.now()-Date.parse(stamp('today')))/60000;
  const old=key==='stays'&&(stamp('today').slice(0,10)!==cnDate()||(age>=0&&age>15));
  if(track)body+=caption(old?'今日待入住记录已超过 15 分钟，请先更新后再标记。':marked(key)?'本机已核对 · '+time(device.marks[key].at)+'，未更改平台订单。':'仅记录本机查看进度，不会更改平台订单。');
  const extra=key==='source'?btn('update','本机导入','btn light'):
    key==='stays'?btn('metric3','核销明细','btn light')+btn('orders','预约记录','btn light'):['today','new','waiting','after'].includes(key)?btn('orders','预约记录','btn light'):'';
  const content=body+'<p class="error" id="edit-error" role="alert" hidden></p>';
  const actions=key==='input'?btn('update','返回导入页','btn light')+btn('preview','预览数据','btn primary'):
    key==='previewData'?btn('input','重新粘贴','btn light')+btn('applyImport','保存到本机','btn primary'):
    extra+(track?(old?btn('update','本机导入','btn primary'):btn('mark',marked(key)?'撤回标记':'标记已核对','btn primary')):'');
  OwnerViews.renderRoute({
    title,kicker:key==='source'?'数据说明':/^metric/.test(key)?'经营数据':key==='orders'||key==='stays'?'预约与入住':'缘中楼经营看板',
    meta:Object.hasOwn(queue,key)?sourceOf(key):['orders','total','stays'].includes(key)?sourceOf('total'):key==='sales'?sourceOf('sales'):key==='goods'?sourceOf('goods'):'',
    body:content,actions,tools:key==='source'?btn('refresh',icon('refresh')+'检查报表','status'):'',keep
  });
}
function inform(message){
  const el=$('toast');el.textContent=message;el.hidden=false;
  clearTimeout(toastClock);toastClock=setTimeout(()=>{el.hidden=true;},3200);
}
activeRoute=routeFromUrl();
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-action]')?.dataset.action;
  if(!key)return;
  if(key==='back'){
    if(history.state?.ownerRoute)history.back();else navigate('home',{push:false});
    return;
  }
  if(key==='refresh')return check(true);
  if(!d)return;
  if(['preview','undoImport','mark','applyImport'].includes(key))return changeDevice(key);
  if(/^period(1|7|30)$/.test(key)){
    day=Number(key.slice(6));render();
  }else if(/^filter[0-5]$/.test(key)||/^sort[0-2]$/.test(key)){
    if(key.startsWith('filter'))orderFilter=Number(key.slice(-1));
    else saleSort=Number(key.slice(-1));
    details(activeRoute,true);
    $('content').scrollTop=0;
  }else return navigate(key);
  document.querySelector('[data-action="'+key+'"]')?.focus?.({preventScroll:true});
});
window.addEventListener('popstate',()=>{
  activeRoute=routeFromUrl();
  orderFilter=0;saleSort=0;
  if(activeRoute!=='previewData')pendingImport=null;
  if(d)render();
});
