'use strict';

// Shared page-shell and route rendering. Business data and interaction state stay in reader.js.
const appName='缘缘抱团旅居';
const documentNames={sales:'已付未预约'};
globalThis.OwnerViews = Object.freeze({
  renderShell({store, route, sideRoute, mobileRoute, routeNames, tools, side, mobile, home}) {
    document.title=appName+' · '+(route==='home'?'经营总览':(documentNames[route]||routeNames[route]||'经营详情'));
    document.querySelector('h1').textContent=appName;
    document.getElementById('tools').innerHTML=tools;
    document.getElementById('side-nav').innerHTML=side;
    document.getElementById('mobile-nav').innerHTML=mobile;
    document.getElementById('desk').innerHTML=home;
    document.getElementById('desk').hidden=route!=='home';
    document.getElementById('route-view').hidden=route==='home';
    for(const [id,current] of [['side-nav',sideRoute],['mobile-nav',mobileRoute]]){
      document.querySelectorAll('#'+id+' [data-action]').forEach(item=>{
        if(item.dataset.action===current)item.setAttribute('aria-current','page');
        else item.removeAttribute('aria-current');
      });
    }
  },
  renderRoute({title, meta, body, actions, keep}) {
    document.getElementById('desk').hidden=true;
    document.getElementById('route-view').hidden=false;
    const back=document.getElementById('route-back-label');
    if(back) back.textContent=history.state?.ownerRoute?'返回上一页':'返回总览';
    document.getElementById('route-title').textContent=title;
    document.getElementById('route-meta').textContent=meta;
    document.getElementById('content').innerHTML=body;
    document.getElementById('actions').innerHTML=actions;
    if(!keep){
      document.getElementById('content').scrollTop=0;
      window.scrollTo?.(0,0);
    }
  }
});
/* Lucide. Only the icons used on the site are bundled.
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const symbols={
  table:'<path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>',
  chart:'<path d="M13 17V9"/><path d="M18 17V5"/><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3"/>',
  notice:'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  follow:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  voucher:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  jump:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  calendar:'<path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="m16 20 2 2 4-4"/>',
  remind:'<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  moreMenu:'<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  source:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
  bed:'<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  new:'<path d="M16 19h6"/><path d="M16 2v4"/><path d="M19 16v6"/><path d="M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"/><path d="M3 10h18"/><path d="M8 2v4"/>',
  waiting:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
  total:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  after:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  sales:'<path d="M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M9 9h.01"/><path d="m15 9-6 6"/><path d="M15 15h.01"/>',
  goods:'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
  stays:'<path d="M11 20H2"/><path d="M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"/><path d="M11 4H8a2 2 0 0 0-2 2v14"/><path d="M14 12h.01"/><path d="M22 20h-3"/>',
  home:'<path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>',
  orders:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
  business:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  more:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
};
function symbolIcon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24">'+symbols[key]+'</svg>';
}
function topicIcon(key,fallback){
  return '<span aria-hidden="true" class="topic topic-'+key+'">'+(symbols[key]?symbolIcon(key):icon(fallback))+'</span>';
}

// Native disclosure keeps secondary desktop destinations one click away.
function closeMenu(event){
  const menu=document.querySelector('.more-menu[open]');
  if(!menu)return;
  if(event.key==='Escape'){
    menu.open=false;
    menu.querySelector('summary').focus();
  }else if(!event.key&&!menu.contains(event.target))menu.open=false;
}
document.addEventListener('keydown',closeMenu);
document.addEventListener('pointerdown',closeMenu);
document.addEventListener('focusin',closeMenu);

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
// Restore data only for the merchant bound to the unlocked, encrypted report.
// An individual group replaces its previous values and timestamps together.
let pageKeys=new Set(), readerState='absent', readerRun=null, readerPaused=false;
let pageMessage='', readerTimer=0, lastReadFields=null;
const webNames={hotel:'预约',goods:'商品',sales:'预售',report:'生意经'};
const webFields={hotel:['today','waiting','new','after','total'],goods:['goods'],sales:['sales'],report:['report1','report7','report30']};
const merchantOf=base=>typeof base?.reader?.group==='string'&&/^[1-9]\d{6,18}$/.test(base.reader.group)?base.reader.group:'';
const exactFields=(x,names)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===names.length&&names.every(k=>Object.hasOwn(x,k));
const readNumber=(n,limit=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=limit;
const dayString=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const sourceTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+08:00$/.test(s)&&
  Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)+28800000).toISOString().slice(0,19)===s.slice(0,19);
function normalisePage(group,v,day){
  if(group==='hotel'){
    if(!exactFields(v,[...webFields.hotel,'bookings'])||!validCounts(v)||webFields.hotel.some(k=>!readNumber(v[k],v.total))||!readNumber(v.total))return;
    const rows=v.bookings,mdOk=s=>typeof s==='string'&&dayString('2000-'+s);
    if(!Array.isArray(rows)||rows.length!==Math.min(20,v.total)||rows.some(b=>
      !exactFields(b,['arrival','departure','status'])||!mdOk(b.arrival)||!mdOk(b.departure)||
      !['已入住','已离店','已取消','已退款','待入住'].includes(b.status))||
      rows.filter(b=>b.status==='待入住').length>v.waiting)return;
    return v;
  }
  if(group==='goods'){
    if(typeof v!=='string'||v.length>250)return;
    const labels=['已上架','审核中','待商家审核','审核驳回','已下架','草稿箱','违规即将下架'];
    const keys=['listed','review','merchant','rejected','off','draft','warning'],counts={},lines=v.split('\n');
    if(lines.length!==keys.length)return;
    for(const [i,label] of labels.entries()){
      const m=lines[i].match(/^(\S+) (\d{1,9})$/);
      if(!m||m[1]!==label)return;
      counts[keys[i]]=Number(m[2]);
    }
    return {goods:counts};
  }
  if(group==='sales'){
    if(!exactFields(v,['start','end','total','items'])||!dayString(v.start)||v.end!==day||
      Date.parse(day)-Date.parse(v.start)!==29*86400000||!readNumber(v.total,50)||
      !Array.isArray(v.items)||v.items.length>v.total)return;
    for(const item of v.items){
      if(!exactFields(item,['name','date','nights','fen'])||typeof item.name!=='string'||!item.name.trim()||
        item.name.length>100||/[<>\x00-\x1f@]|https?:|微信|顾客|客人|客户|地址|姓名|电话|手机|联系|入住人|身份证|订单号|券码|(?:\d[\s-]*){7}/i.test(item.name.normalize('NFKC'))||
        !dayString(item.date)||item.date<v.start||item.date>v.end||!readNumber(item.nights,366)||!item.nights||
        !readNumber(item.fen,1e11))return;
    }
    return {sales:v};
  }
  if(group==='report'){
    if(!exactFields(v,webFields.report))return;
    const reports={};
    for(const k of webFields.report){
      if(typeof v[k]!=='string'||v[k].length>2400)return;
      const r=parsePhoneText(v[k],day).blocks[k];
      if(!r||![1,2].includes((Date.parse(day)-Date.parse(r.end))/86400000)||
        (reports.report1&&reports.report1.end!==r.end))return;
      reports[k]=r;
    }
    return reports;
  }
}
function mergePages(base,state,data,times){
  const active=new Set(),saved=state.pages;
  if(!saved||!merchantOf(base)||merchantOf(base)!==saved.group)return active;
  for(const [name,fields] of Object.entries(webFields)){
    const part=saved[name];
    if(!part||!sourceTime(part.at)||Date.parse(part.at)>Date.now()||
       fields.some(k=>Date.parse(part.at)<=Date.parse(timeOf(base,k))))continue;
    let values;
    try{values=normalisePage(name,part.value,part.at.slice(0,10));}catch{continue;}
    if(!values||fields.some(k=>k==='sales'?values[k].end<data.sales.end:k.startsWith('report')&&values[k].end<data.reports[k].end))continue;
    for(const k of fields){
      if(k.startsWith('report'))data.reports[k]=values[k];else data[k]=values[k];
      times[k]=part.at;active.add(k);
    }
    if(name==='hotel'){data.bookings=values.bookings;data.afterNotes=[];}
  }
  return active;
}
function sourceLine(){
  const hotel=webFields.hotel.every(k=>pageKeys.has(k));
  if(readerState==='reading')return '正在读取抖音来客 · 下方为上次记录';
  if(readerState==='saving')return '正在核对各栏数据';
  if(readerState==='complete'&&lastReadFields){
    if(lastReadFields.date!==cnDate()||lastReadFields.fields.some(([k,at])=>!pageKeys.has(k)||stamp(k)!==at))
      return '显示各栏现有记录，详见数据说明';
  }
  if(pageMessage)return pageMessage;
  if(readerState==='paused')return '已暂停自动读取来客，显示上次记录';
  if(readerState==='busy')return '另一次读取还在进行，当前显示上次记录';
  if(readerState==='unsupported')return '浏览器扩展功能不全，未读取来客';
  if(readerState==='failed')return '未读到来客新数据，请检查登录和权限。保留上次记录';
  if(readerState==='cancelled')return '已停止读取来客，保留上次记录';
  if(readerState==='ready')return '来客助手已连接，等待读取';
  return hotel?'上次来客记录 · 本次尚未读取':'本次未读取抖音来客';
}
function pageStatus(){
  const ok=readerState==='complete'&&sourceLine()===pageMessage&&!pageMessage.includes('未更新');
  const line=sourceLine();
  const state=ok?' complete':['ready','reading','saving'].includes(readerState)?' busy':'';
  return '<p class="laike-state'+state+(line.length>10?' long':'')+'" role="status">'+escapeText(line)+'</p>';
}
function sourceControls(){
  if(readerState==='absent'||readerState==='unsupported')return note('打开链接时会读取网站上最近发布的快照。看板未直连抖音来客，每分钟只检查网站报表。实时订单、接单、入住和核销请在来客查看或办理。')+
    caption('如已安装本机只读助手，请使用同一浏览器登录来客和生意经，允许助手在这三个网站运行，然后重新打开专属链接。');
  const busy=['reading','saving'].includes(readerState);
  return caption('助手在本机打开已登录的来客和生意经网页，只读取可见数据。请让核对页停留在前台，结束后返回看板。各栏按实际采集时间显示，未读取的栏目沿用上次记录。')+
    (!busy&&!['busy'].includes(readerState)?actionRow('readPages','refresh','重新读取来客','在此设备核对四个栏目',''):'')+
    actionRow(readerPaused?'resumePages':'pausePages','clock',readerPaused?'恢复打开时读取':'暂停自动读取',readerPaused?'立即开始本次核对':'同时停止正在进行的读取','')+
    caption('本机读取结果不会上传或跨设备同步。接单、入住、退款和核销请在来客办理。');
}
function pageCommand(cmd){
  const box=$('laike-bridge');
  if(!box||!merchantOf(published)||saving)return;
  box.dataset.command=cmd;
  box.dispatchEvent(new Event('laike-command'));
}
function finishReader(state,message=''){
  clearTimeout(readerTimer);readerRun=null;
  readerState=state;pageMessage=message;
  if(d)render();
}
async function receivePages(msg,run){
  if(!run||run!==readerRun||msg.id!==run.id||msg.group!==merchantOf(published)||run.group!==msg.group)return;
  if(readerState!=='reading')return;
  readerState='saving';
  const now=Date.now(),date=cnDate();
  if(now-run.start>240000||now<run.start||new Date(run.start+28800000).toISOString().slice(0,10)!==date||!msg.blocks||saving)return finishReader('failed');
  const pages={...(device.pages?.group===run.group?device.pages:{}),group:run.group};
  const taken=[],missed=[];
  for(const [name,label] of Object.entries(webNames)){
    const block=msg.blocks[name],at=block?.at;
    try{
      if(!exactFields(block,['at','value'])||!sourceTime(at)||at.slice(0,10)!==date||
         Date.parse(at)<run.start-999||Date.parse(at)>now||webFields[name].some(k=>Date.parse(at)<=Date.parse(stamp(k))))throw Error();
      const v=normalisePage(name,block.value,date);
      if(!v||(name==='sales'&&v.sales.end<d.sales.end)||
         (name==='report'&&webFields.report.some(k=>v[k].end<d.reports[k].end)))throw Error();
      pages[name]=block;taken.push(name);
    }catch{missed.push(label);}
  }
  if(!taken.length)return finishReader('failed');
  saving=true;
  let memory=false;
  try{
    const next={...device,pages};
    const view=compose(published,next);
    if(taken.some(name=>webFields[name].some(k=>!view.web.has(k))))throw Error();
    if(deviceKey)await persistDevice(next);
    else{memory=true;device=next;activate(published);}
    if(pendingImport)pendingImport.version=null;
    const when=taken.includes('hotel')?' · 预约 '+pages.hotel.at.slice(11,19):'';
    const line=missed.length?'已读取'+taken.map(k=>webNames[k]).join('、')+when+'。未更新'+missed.join('、'):'已从来客和生意经读取全部四栏'+when;
    if(memory)deviceWarning='本次读取仅在当前页面有效，浏览器存储不可用。';
    lastReadFields={date,fields:taken.flatMap(name=>webFields[name].map(k=>[k,pages[name].at]))};
    finishReader('complete',line);
  }catch{finishReader('failed','核对结果未保存，请重新打开看板后重试');}
  finally{saving=false;}
}
function connectReader(){
  const box=$('laike-bridge'),group=merchantOf(published);
  if(!box||!group||box.dataset.group)return;
  box.addEventListener('laike-result',()=>{
    let msg;
    try{if(box.textContent.length>65000)return;msg=JSON.parse(box.textContent);}catch{return;}
    if(!msg||merchantOf(published)!==group||readerState==='saving')return;
    if(msg.type==='complete'){
      receivePages(msg,readerRun).catch(()=>finishReader('failed'));
    }else if(msg.type==='starting'&&/^[a-f0-9]{32}$/.test(msg.id)&&!readerRun){
      readerRun={start:Date.now(),group,id:msg.id};
      readerState='reading';readerPaused=!!msg.paused;pageMessage='';
      readerTimer=setTimeout(()=>{if(readerState==='reading')finishReader('failed');},245000);
      render();
    }else if(['paused','ready','failed','cancelled','busy','unsupported'].includes(msg.type)){
      if(msg.type==='cancelled'&&readerPaused&&!readerRun)return;
      if(msg.type==='ready')readerPaused=!!msg.paused;
      if(msg.type==='paused')readerPaused=true;
      finishReader(msg.type);
    }
  });
  box.dataset.group=group;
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
  const active=new Set(), web=mergePages(base,state,data,times);
  for(const [k,{at,value}] of Object.entries(state.patch)){
    const report=/^report(1|7|30)$/.test(k);
    if(!report&&!Object.hasOwn(queue,k))continue;
    if(report&&value.end<data.reports[k].end)continue;
    if((!report||value.end===data.reports[k].end)&&Date.parse(at)<=Date.parse(times[k]||data.snapshotAt))continue;
    if(report)data.reports[k]=value;
    else data[k]=value;
    times[k]=at;active.add(k);web.delete(k);
  }
  if(!validCounts(data))throw Error('预约数与其他栏目不一致，请同时更新今日待入住、全部待入住和全部预约。');
  if(Object.keys(queue).some(k=>active.has(k)))data.bookings=[];
  if(active.has('after'))data.afterNotes=[];
  return {data,times,active,web};
}
function activate(base,state=device){
  let view;
  try{view=compose(base,state);if(deviceKey)deviceWarning='';}
  catch{
    const patch=Object.fromEntries(Object.entries(state.patch).filter(([k])=>k.startsWith('report')));
    view=compose(base,{...state,patch});
    if(state===device)device={...device,patch};
    deviceWarning='网站预约与本机数字冲突，暂时只显示网站预约。请重新导入同一范围的统计。';
  }
  published=base;d=view.data;updatedAt=view.times;localKeys=view.active;pageKeys=view.web;
}
function proposal(blocks,at){
  const patch=Object.fromEntries([...localKeys].map(k=>[k,device.patch[k]]));
  for(const [k,value] of Object.entries(blocks)){
    if(k.startsWith('report')&&value.end<d.reports[k].end)throw Error('当前报表的结束日期更晚，请核对周期。');
    if(Date.parse(at)<=Date.parse(stamp(k)))throw Error('该栏目已有更新记录，请核对手机时间和报表。');
    patch[k]={at,value};
  }
  const state={...device,patch,marks:{...device.marks},undo:{at,keys:Object.keys(blocks),patch:device.patch}};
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
let orderFilter=0, saleSort=0, byNights=false, showList=false;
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
const snapshotStatus=()=>'<p class="snapshot-read" id="'+(activeRoute==='home'?'sync-checked':'source-checked')+'" role="status">正在读取网站快照…</p>';
function updateReportCheck(){
  const el=$(activeRoute==='home'?'sync-checked':'source-checked');
  if(!el)return;
  if(checking||!siteCheckedAt){el.textContent='正在读取网站快照…';return;}
  const iso=new Date(siteCheckedAt+28800000).toISOString();
  const day=iso.slice(0,4)===cnDate().slice(0,4)?md(iso):iso.slice(0,10);
  el.textContent=($('offline').hidden?'网站快照已读取':'上次成功读取网站快照')+' · '+day+' '+iso.slice(11,19);
}
const safeStatus=['全部','已入住','已离店','已取消','已退款','待入住'];
// Quantities in the source are fen and room nights. The chart alone uses shortened labels.
const metricValue=(v,nights)=>nights?num(v):amount(v);
function plotText(v,nights){
  if(v==null)return '—';
  const value=nights?v:v/100;
  if(Math.abs(value)>=100000000)return num(value/100000000,1)+'亿';
  if(Math.abs(value)>=10000)return num(value/10000,2)+'万';
  if(!Number.isInteger(value)&&value<1000)return num(value,2);
  return num(value);
}
function report(){
  const field=byNights?2:0;
  const r=d.reports['report'+day];
  const tabs=periods.map(n=>selected('period'+n,n===1?(d.reports.report1.end===cnDate(-1)?'昨日':'单日'):n+'日',day===n)).join('');
  const edge=(localKeys.has('report'+day)?'本机导入 · ':pageKeys.has('report'+day)?'生意经 · ':'')+period(r)+(r.end===cnDate(-1)?'':' · 历史');
  const head='<div class="section-head"><div><h2>经营概览</h2><p>'+edge+'</p></div>'+
    '<div class="tabs" role="group" aria-label="经营周期">'+tabs+'</div></div>';
  const mode='<div class="plot-tools"><div role="group" class="units" aria-label="统计口径">'+
    selected('unitMoney','金额',!byNights)+selected('unitNights','间夜',byNights)+'</div>'+
    btn('toggleList',symbolIcon(showList?'chart':'table')+(showList?'看图表':'看明细'),'view-mode')+'</div>';
  const tall=r.metrics.some(([fen,delta,count,roomDelta])=>amount(fen).length>12||num(count).length>4||Math.max(Math.abs(delta),Math.abs(roomDelta))>=1000);
  const content=metricHighlights(r,field)+mode+(showList?metricList(r,field):metricPlot(r,field));
  return '<section class="finance'+(tall?' long-values':'')+(byNights?' nights':'')+'">'+head+content+
    '<p class="section-foot">环比按前一等长周期计算。核销金额与结算到账分开统计。</p></section>';
}
function metricHighlights(r,field){
  const label=byNights?'间夜':'金额';
  const highlights=[0,3].map(i=>{
    const row=r.metrics[i];
    const value=metricValue(row[field],byNights);
    return btn('metric'+i,'<span>'+metricNames[i]+label+arrow+'</span>'+
      '<b class="'+(value.length>12?'smaller':'')+'">'+(byNights?value:value.replace('¥','<span>¥</span>').replace(/(\.\d{2})$/,'<span>$1</span>'))+'</b>'+
      '<small>环比 '+diff(row[field+1],i===4)+'</small>','highlight');
  }).join('');
  return '<div class="highlights">'+highlights+'</div>';
}
function metricPlot(r,field){
  const label=byNights?'间夜':'金额';
  const peak=Math.max(0,...r.metrics.map(row=>row[field]||0));
  const cols=r.metrics.map((row,i)=>{
    const value=row[field];
    const ratio=peak&&value>0?value/peak:0;
    const exact=metricValue(value,byNights);
    const compact=plotText(value,byNights);
    const accessible=metricNames[i]+label+' '+exact;
    return '<button data-action="metric'+i+'" class="plot-col" aria-label="'+escapeText(accessible)+'" title="'+escapeText(accessible)+'">'+
      '<span class="plot-track"><span class="plot-fill" style="height:'+(100*ratio).toFixed(3)+'%">'+
      '<span class="plot-value">'+compact+'</span></span></span><span class="plot-label">'+metricNames[i]+'</span></button>';
  }).join('');
  return '<div class="plot" role="group" aria-label="'+(byNights?'间夜数':'金额（元）')+'对比">'+cols+'</div>';
}
function metricList(r,field){
  const columns=byNights?'<span>间夜</span><span>金额</span><span>间夜环比</span>':'<span>金额</span><span>间夜</span><span>金额环比</span>';
  return '<div class="metric-head"><span>指标</span>'+columns+'</div>'+r.metrics.map((row,i)=>{
    const money='<span class="metric-amount">'+amount(row[0])+'</span>';
    const nights='<span class="metric-nights">'+num(row[2])+'<span> 间夜</span></span>';
    return btn('metric'+i,'<span class="metric-label">'+metricNames[i]+'</span>'+(byNights?nights+money:money+nights)+
      '<span class="metric-change">'+diff(row[field+1],i===4)+'</span>'+arrow,'mrow');
  }).join('');
}
function actionRow(key,symbol,title,sub,value,emphasis=false){
  return btn(key,topicIcon(key,symbol)+'<span class="row-name">'+title+(sub?'<small>'+sub+'</small>':'')+'</span>'+
    (value?'<strong>'+value+'</strong>':'')+arrow,'entry'+(emphasis?' alert':''));
}
function reservations(){
  const all=Object.keys(queue);
  const mixed=new Set(all.map(stamp)).size!==1;
  const imported=all.some(k=>localKeys.has(k));
  const origin=imported?'含本机导入':all.every(k=>pageKeys.has(k))?'本机来客网页':'预约快照';
  const at=stampText('today');
  const asOf=mixed?'各项时间分别标注，查看来源':symbolIcon('source')+'预约截至 <time aria-label="预约数据截至 '+escapeText(at)+'，'+origin+(readerState==='absent'?'，抖音来客尚未直连':'')+'，查看数据说明">'+
    escapeText(at).replace(/^(\d\d)\/(\d\d) (\d\d:\d\d)$/,'$1月$2日 <em>$3</em>')+'</time>';
  const counts=['today','new','waiting','total'].map(k=>{
    const timeLabel=mixed?'<small>'+stampText(k)+'</small>':'';
    return btn(k,'<strong aria-label="'+num(d[k])+' 笔">'+num(d[k])+'</strong><span class="count-label">'+symbolIcon(k==='today'?'bed':k)+dated(k)+'</span>'+
      timeLabel,'count'+(mixed||d[k]>=1000?' large':''));
  }).join('');
  return '<div class="hero"><div><h2>经营总览</h2>'+btn('source','<span class="hero-time">'+asOf+'</span>'+
    '<span class="source-label"><span class="origin">'+origin+' · </span><span class="explain">数据说明</span>'+arrow+'</span>','hero-info')+'</div></div>'+
    '<section class="overview"><div class="section-head"><h2 id="page-title" tabindex="-1">酒店预约</h2>'+
    pageStatus()+btn('orders','预约记录'+arrow,'section-link')+'</div><div class="counts">'+counts+'</div>'+priority()+'</section>';
}
function priority(){
  const {warning,rejected}=d.goods;
  const count=d.sales.items.length;
  const alerts=[
    ['goods',warning, num(warning)+' 件团购商品即将下架'],
    ['after',d.after&&d.afterNotes?.length!==d.after,num(d.after)+' 条取消与退款待核对'],
    ['new',d.new,num(d.new)+' 笔新订与变更待核对'],
    ['stays',d.today,dated('today')+' '+num(d.today)+' 笔'],
    ['goods',rejected,num(rejected)+' 件团购商品审核驳回'],
    ['sales',count,num(count)+' 笔预售已付款，尚未预约']
  ];
  const first=alerts.find(([key,flag])=>flag&&!marked(key));
  if(!first)return '';
  const [key,,line]=first;
  return btn(key,symbolIcon('notice')+'<span>'+line+'</span>'+arrow,'priority'+(key==='goods'||key==='after'?' attention':''));
}
function goodsAlert(){
  const {warning,rejected}=d.goods;
  return warning?num(warning)+' 件将下架':rejected?num(rejected)+' 件驳回':'查看';
}
function attention(){
  const g=d.goods, count=d.sales.items.length;
  const checked=d.after>0&&d.afterNotes?.length===d.after;
  const needAfter=!!d.after&&!checked&&!marked('after');
  const needGoods=!!(g.warning||g.rejected)&&!marked('goods');
  const follow=[
    [d.today>0&&!marked('stays'),'stays','bed','入住跟进',marked('stays')?'本机已核对':dated('today')+' · 全部待入住 '+num(d.waiting)+' 笔',num(d.today)+' 笔'],
    [count>0&&!marked('sales'),'sales','calendar','已付未预约',marked('sales')?'本机已核对':count?num(sum('nights'))+' 晚 · 实付 '+amount(sum('fen')):'暂无未预约订单',num(count)+' 笔'],
    [needGoods,'goods','shop','团购商品',marked('goods')?'本机已核对':'在售 '+num(g.listed)+' 件 · 已下架 '+num(g.off)+' 件',goodsAlert()],
    [needAfter,'after','back','取消与退款',marked('after')?'本机已核对':checked?'平台已处理':d.after?'待核对处理结果':'暂无记录',num(d.after)+' 条']
  ];
  const rows=follow.sort((a,b)=>Number(b[0])-Number(a[0])).map(([emphasis,...args])=>actionRow(...args,emphasis)).join('');
  return '<section class="focus"><div class="section-head"><h2>经营跟进</h2>'+
    btn('follow','核对记录'+arrow,'section-link')+'</div>'+rows+'</section>';
}
function render(){
  const side=['home','orders','stays','sales','goods'];
  const extras=['follow','voucher','source'];
  const labels={home:'总览',follow:'经营跟进',source:'数据说明'};
  const siteMenu=side.map(key=>btn(key,labels[key]||routeNames[key],'site-item')).join('')+
    '<details class="more-menu"><summary class="site-item">更多'+symbolIcon('down')+'</summary><div>'+
    extras.map(key=>btn(key,symbolIcon(key)+(labels[key]||routeNames[key]),'menu-entry')).join('')+'</div></details>';
  const dock={home:'总览',orders:'预约',business:'经营',more:'更多'};
  const isMetric=/^metric[0-4]$/.test(activeRoute);
  const parent=isMetric?history.state?.parent:null;
  const sideRoute=Object.hasOwn(queue,activeRoute)?'orders':
    isMetric?(parent==='stays'?'stays':'home'):['update','input','previewData'].includes(activeRoute)?'source':activeRoute;
  const mobileRoute=parent==='business'||['sales','goods','follow'].includes(sideRoute)?'business':
    ['source','voucher'].includes(sideRoute)?'more':sideRoute==='stays'?'orders':sideRoute;
  const home=activeRoute!=='home'?'':reservations()+(deviceWarning?note(deviceWarning):'')+
    '<div class="layout">'+report()+attention()+'</div>'+
    '<div class="sync-meta">'+snapshotStatus()+'<span>'+(readerState==='absent'?'打开时读取网站快照':'本机来客助手 · 只读核对')+'，前台每分钟检查报表版本</span>'+
    (localKeys.size?'<span>含本机导入</span>':'')+'</div>';
  OwnerViews.renderShell({
    store:d.store,route:activeRoute,sideRoute,mobileRoute,routeNames,
    tools:btn('refresh',symbolIcon('refresh')+'<span>'+(!readerPaused&&['complete','cancelled','failed','ready'].includes(readerState)?'重新读取':'检查报表')+'</span>','refresh-button'),
    side:siteMenu,
    mobile:Object.entries(dock).map(([key,label])=>btn(key,symbolIcon(key)+label,'nav-item')).join(''),
    home
  });

  if(activeRoute!=='home'&&(activeRoute!=='input'||!$('paste')))details(activeRoute,true);
  updateReportCheck();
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
// Browser history only stores view preferences. Keep business data and drafts out of it.
function restoreView(){
  const state=history.state;
  activeRoute=routeFromUrl();
  orderFilter=Number.isInteger(state?.filter)&&safeStatus[state.filter]?state.filter:0;
  saleSort=[1,2].includes(state?.sort)?state.sort:0;
  if(periods.includes(state?.period))day=state.period;
  byNights=state?.nights===true;
  showList=state?.list===true;
  if(activeRoute!=='previewData')pendingImport=null;
}
function rememberView(){
  history.replaceState({...history.state,filter:orderFilter,sort:saleSort,period:day,nights:byNights,list:showList},'',routeUrl(activeRoute));
}
function navigate(key,{push=true}={}){
  if(!Object.hasOwn(routeNames,key)&&key!=='home')return;
  if(key===activeRoute){
    document.querySelector('.more-menu[open]')?.removeAttribute('open');
    window.scrollTo?.(0,0);return;
  }
  rememberView();
  if(push)history.pushState({ownerRoute:key,parent:activeRoute,period:day,nights:byNights,list:showList},'',routeUrl(key));
  else history.replaceState({period:day},'',routeUrl(key));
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
const sourceOf=k=>(localKeys.has(k)?'本机导入':pageKeys.has(k)?(k.startsWith('report')?'生意经网页':'来客网页'):'网站快照')+' · '+stampText(k);
function updatePanel(){
  const entries=[...localKeys];
  return pageStatus()+snapshotStatus()+caption('这里可单独检查已发布的网站快照。下面的粘贴只保存在当前浏览器。')+
    actionRow('siteOnly','refresh','检查网站报表','重新读取已发布的数据','')+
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
  const values={new:num(d.new)+' 笔',stays:dated('today')+' '+num(d.today)+' 笔',
    after:num(d.after)+' 条',sales:num(d.sales.items.length)+' 笔未约',goods:num(d.goods.listed)+' 件在售'};
  return caption('只记录本机核对进度。跨日或对应数据更新后，需重新核对。')+
    Object.keys(followFields).map(k=>actionRow(k,marked(k)?'check':'note',labelOf(k),
      marked(k)?'本机已核对 · '+time(device.marks[k].at):'尚未标记',values[k])).join('');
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
      next={...device,marks:device.marks,patch:device.undo.patch};delete next.undo;
      compose(published,next);
      message='已撤回上次本机导入';
    }else if(key==='mark'&&Object.hasOwn(followFields,target)){
      next={...device,marks:{...device.marks}};
      if(marked(target)){delete next.marks[target];message='已撤回本机标记';}
      else{next.marks[target]={version:fingerprint(target),at:localNow()};message='已在本机标记核对';}
    }else return;
    await persistDevice(next);
    if(nextDay){day=nextDay;byNights=false;}
    if(key==='applyImport'){
      activeRoute='home';history.replaceState({ownerRoute:'home',period:day,nights:byNights,list:showList},'',routeUrl('home'));
    }
    render();inform(message);
  }catch(e){actionError(e.name==='Error'?e.message:'保存失败，请检查浏览器存储设置。');}
  finally{saving=false;}
}
function visitList(rows,departure='离店'){
  const head='<div class="visit labels"><span>到店</span><span>'+departure+'</span><span>平台状态</span></div>';
  return head+rows.map(row=>{
    const state=row.status==='已入住'?'good':row.status==='待入住'?'pending':'';
    return '<div class="visit"><span>'+escapeText(row.arrival.replace('-','/'))+'</span><span>'+
      escapeText(row.departure.replace('-','/'))+'</span><b class="'+state+'">'+escapeText(row.status)+'</b></div>';
  }).join('');
}
function orders(){
  const data=d.bookings||[];
  const choices=safeStatus.map((text,i)=>({i,text,n:i?data.filter(b=>b.status===text).length:data.length})).filter(x=>x.n);
  if(!choices.some(c=>c.i===orderFilter))orderFilter=0;
  const subset=data.filter(row=>!orderFilter||row.status===safeStatus[orderFilter]);
  const filters=choices.map(({text,i,n})=>selected('filter'+i,text+' '+n,orderFilter===i)).join('');
  return '<div class="orders-summary"><div><span>全部预约</span><strong>'+num(d.total)+'<small> 笔</small></strong></div>'+
    '<div class="orders-sample"><span>'+num(data.length)+' 笔明细样本</span><small>筛选仅限这些记录</small></div></div>'+
    (data.length?'<div class="chips" role="group" aria-label="筛选预约">'+filters+'</div>'+visitList(subset)+
      caption('日期为预约月日。已入住不代表已核销。'):note('本期只有预约总数，暂无逐笔明细。'));
}
function sales(){
  const rows=[...d.sales.items].sort((a,b)=>saleSort===1?b.fen-a.fen:saleSort===2?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
  const sorts=['最新下单','实付最高','最早下单'].map((t,i)=>selected('sort'+i,t,i===saleSort)).join('');
  return caption(period(d.sales)+' 下单 · 共 '+num(d.sales.total)+' 笔预售')+
    fact('全单未预约 '+num(rows.length)+' 笔 · '+num(sum('nights'))+' 晚',amount(sum('fen')))+
    (rows.length?'<div class="chips" role="group" aria-label="预售排序">'+sorts+'</div>':'')+
    rows.map(x=>'<div class="sale"><span>'+escapeText(x.name)+'<small>'+md(x.date)+' 下单 · '+num(x.nights)+' 晚</small></span><strong>'+amount(x.fen)+'</strong></div>').join('')+
    caption('已排除退款和取消的订单。');
}
function metric(i){
  const tips=['按平台成交时间统计。','预约和实际到店分别统计。','在店数据可能跨多个周期。','核销金额与结算到账分开统计。','本期的退款可能来自更早的成交。'];
  return caption(tips[i])+periods.map(n=>{
    const r=d.reports['report'+n],m=r.metrics[i];
    return '<div class="compare-row"'+(day===n?' data-selected aria-current="true"':'')+'><h3>'+n+' 日<small>'+period(r)+(localKeys.has('report'+n)?' · 本机导入':pageKeys.has('report'+n)?' · 生意经':'')+'</small></h3>'+fact('金额','<span>'+amount(m[0])+'</span>'+diff(m[1],i===4))+fact('间夜','<span>'+num(m[2])+'</span>'+diff(m[3],i===4))+'</div>';
  }).join('')+caption('环比与前一个等长周期比较。各周期重叠，不能相加。');
}
function details(key,keep=false){
  let body='',title=dated(key);
  if(!keep){orderFilter=0;saleSort=0;}
  if(key!=='previewData')pendingImport=null;
  if(key==='business'){
    title='经营管理';
    body=report()+'<h3>订单与商品</h3>'+
      actionRow('sales','calendar','预售订单','已付款但尚未预约的订单',num(d.sales.items.length)+' 笔')+
      actionRow('goods','shop','团购商品','上架、审核与下架状态',goodsAlert(),!!(d.goods.warning||d.goods.rejected))+
      actionRow('follow','check','经营跟进','记录本机查看进度','打开');
  }else if(key==='more'){
    title='更多功能';
    body=actionRow('source','clock','数据来源与更新时间','各项数据的记录时间与连接状态','')+
      actionRow('voucher','scan','团购券说明','到店核对流程与平台核销规则','')+
      actionRow('update','phone','本机导入汇总','仅存到当前设备上的浏览器','');
  }else if(key==='orders'||key==='total'){
    title='预约记录'; body=orders();
  }else if(key==='sales'){
    title='已付未预约';body=sales();
  }else if(key==='stays'){
    title='入住跟进';
    const stays=(d.bookings||[]).filter(b=>b.status==='已入住');
    const waiting=(d.bookings||[]).filter(b=>b.status==='待入住');
    body='<div class="stat-pair">'+
      fact(dated('today')+'<small>'+sourceOf('today')+'</small>',num(d.today)+' 笔')+
      fact('全部待入住<small>'+sourceOf('waiting')+'</small>',num(d.waiting)+' 笔')+'</div>'+
      (d.today?note('入住前请先核对实际到店和退款状态。'):'')+
      (waiting.length?'<h3>待入住样本 · '+num(waiting.length)+' 笔</h3>'+caption('仅含来客预约首页的待入住记录。')+
        visitList(waiting,'预计离店'):'')+
      (stays.length?'<h3>已入住记录 · '+num(stays.length)+' 笔</h3>'+caption('仅含来客预约首页的已入住记录。')+
        visitList(stays,'预计离店'):'')+
      '<h3>核销时间</h3>'+note('适用酒店新预售券规则的订单，由抖音在离店次日自动核销。已入住不代表已核销。')+
      caption('本店各券适用规则待核实。看板未获订单操作权限，无法提交入住或核销。');
  }else if(key==='goods'){
    title='团购商品';
    const g=d.goods;
    const stock=[['已上架',g.listed],['已下架',g.off],['审核中',g.review],['审核驳回',g.rejected],['待商家审核',g.merchant],['草稿',g.draft]];
    body='<h3>商品状态</h3><div class="stock">'+stock.map(([name,count])=>'<div class="stock-stat"><span>'+name+'</span><strong>'+num(count)+'</strong></div>').join('')+'</div>'+
      (g.warning?'<p class="risk">'+icon('warning')+'违规即将下架 '+num(g.warning)+' 件</p>':'<p class="good-state">'+symbolIcon('follow')+'暂未发现违规下架提醒</p>')+
      '<h3>在售记录快照 <small>'+time(d.snapshotAt)+'</small></h3>'+d.catalog.map(x=>'<div class="sale"><span>'+escapeText(x.name)+
        '<small>已售 '+num(x.sold)+(x.paidYuan!=null?' · 商促价 ¥'+num(x.paidYuan):'')+'</small></span><strong>'+shortMoney(x.priceYuan==null?null:x.priceYuan*100)+'</strong></div>').join('');
  }else if(key==='source'){
    title='数据说明';
    body=pageStatus()+snapshotStatus()+sourceControls()+
      '<h3>记录时间 · 北京时间</h3>'+[...Object.keys(queue),'sales','goods','report1','report7','report30'].map(k=>fact(k==='today'?dated(k):labelOf(k),sourceOf(k))).join('')+
      caption('预约时间为汇总记录时间，部分明细来自较早的复核。持有完整链接即可查看，请勿转发。');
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
    body='<h3>处理记录 · '+num(d.after)+' 条</h3>'+
      (d.afterNotes.length?d.afterNotes.map(x=>'<p class="result">'+icon('check')+'<span>'+escapeText(x)+'</span></p>').join(''):
        note(d.after?'统计包含平台处理的记录。逐条结果尚未核对。':'本次核对没有取消或退款记录。'));
  }else if(Object.hasOwn(queue,key)){
    const text={today:'当天待入住',waiting:'全部待入住',new:'新订或变更'}[key];
    body=fact(text,num(d[key])+' 笔')+
      note(d[key]?'本报表只收录该项数量。入住前请核对实际到店与取消、退款情况。':'本次核对没有'+text+'的预约。')+
      (key==='new'?'':caption('适用新预售券规则的酒店订单由平台在离店次日自动核销。具体以订单规则和平台记录为准。'));
  }else return;
  const track=Object.hasOwn(followFields,key);
  const age=(Date.now()-Date.parse(stamp('today')))/60000;
  const old=key==='stays'&&(stamp('today').slice(0,10)!==cnDate()||(age>=0&&age>15));
  if(track)body+=caption(old?'待入住记录已超过 15 分钟，请先更新再标记。':marked(key)?'本机已核对 · '+time(device.marks[key].at)+'，未更改平台订单。':'仅记录本机查看进度，不会更改平台订单。');
  const extra=key==='source'?btn('update','本机导入','btn primary'):
    key==='stays'?btn('metric3','核销明细','btn light')+btn('orders','预约记录','btn light'):['today','new','waiting','after'].includes(key)?btn('orders','预约记录','btn light'):'';
  const content=body+'<p class="error" id="edit-error" role="alert" hidden></p>';
  const actions=key==='input'?btn('update','返回导入页','btn light')+btn('preview','预览数据','btn primary'):
    key==='previewData'?btn('input','重新粘贴','btn light')+btn('applyImport','保存到本机','btn primary'):
    extra+(track?(old?btn('update','本机导入','btn primary'):btn('mark',marked(key)?'撤回标记':'标记已核对','btn primary')):'');
  OwnerViews.renderRoute({
    title,
    meta:Object.hasOwn(queue,key)?sourceOf(key):key==='orders'?sourceOf('total'):key==='stays'?sourceOf('waiting'):key==='sales'?sourceOf('sales'):key==='goods'?sourceOf('goods'):'',
    body:content,actions,keep
  });
}
function inform(message){
  const el=$('toast');el.textContent=message;el.hidden=false;
  clearTimeout(toastClock);toastClock=setTimeout(()=>{el.hidden=true;},3200);
}
restoreView();
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-action]')?.dataset.action;
  if(!key)return;
  if(key==='back'){
    if(history.state?.ownerRoute)history.back();else navigate('home',{push:false});
    return;
  }
  if(key==='siteOnly')return check(true);
  if(key==='refresh'){
    if(d&&!readerPaused&&['complete','cancelled','failed','ready'].includes(readerState))pageCommand('read');
    return check(true);
  }
  if(['readPages','pausePages','resumePages'].includes(key)&&activeRoute==='source')return pageCommand(key.slice(0,-5));
  if(!d)return;
  if(['preview','undoImport','mark','applyImport'].includes(key))return changeDevice(key);
  if(['unitMoney','unitNights','toggleList'].includes(key)){
    if(key==='toggleList')showList=!showList;
    else byNights=key==='unitNights';
    render();
  }else if(/^period(1|7|30)$/.test(key)){
    day=Number(key.slice(6));render();
  }else if(/^filter[0-5]$/.test(key)||/^sort[0-2]$/.test(key)){
    if(key.startsWith('filter'))orderFilter=Number(key.slice(-1));
    else saleSort=Number(key.slice(-1));
    details(activeRoute,true);
    $('content').scrollTop=0;
  }else return navigate(key);
  rememberView();
  document.querySelector((activeRoute==='home'?'#desk ':'#content ')+'[data-action="'+key+'"]')?.focus?.({preventScroll:true});
});
window.addEventListener('popstate',()=>{
  restoreView();
  if(d)render();
});
