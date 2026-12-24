'use strict';
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
let keyHandle,version='',lastAttempt=0;
function locked(hint,retry=false){
  $('desk').innerHTML='<section class="panel lock"><div class="marker">'+icon('note')+'</div><h2>专属报表</h2><p>'+escapeText(hint)+'</p>'+(retry?btn('refresh','重新加载','btn primary'):'')+'</section>';
}
async function check(manual=false){
  if(!keyHandle||checking||saving)return;
  checking=true;
  if(manual)inform('正在读取网站快照…');
  // A new link visit must not reuse the previous minute's CDN cache key.
  lastAttempt=Math.max(Date.now(),lastAttempt+1);
  updateReportCheck();
  const stop=new AbortController(),timeout=setTimeout(()=>stop.abort(),15000);
  let reason='网络连接失败';
  try{
    const r=await fetch('./data.enc?v='+lastAttempt,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:stop.signal});
    if(!r.ok){reason='网站暂时无法提供报表';throw Error();}
    const file=await r.text();
    if(file===version&&d){
      if(shown!==cnDate())render();
      if(manual)inform('已读取网站快照，没有新发布的报表');
    }else{
      reason='报表格式不正确';
      if(file.length>2000000)throw Error();
      const pack=JSON.parse(file);
      if(pack.v!==1)throw Error();
      reason='无法打开这份报表，请核对专属链接';
      const buffer=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(pack.iv),additionalData:new TextEncoder().encode('report-reader-v1')},keyHandle,decode(pack.ct));
      reason='报表内容不完整';
      const obj=JSON.parse(new TextDecoder().decode(buffer));
      if(!obj.data?.reports?.report7||!obj.updatedAt||obj.data.isLive!==false||!obj.data.sales?.items||!obj.data.goods||!validCounts(obj.data))throw Error();
      const fields=[...Object.keys(queue),'goods','sales','report1','report7','report30'];
      if(fields.some(k=>!Number.isFinite(Date.parse(timeOf(obj,k)))))throw Error();
      if(published&&(fields.some(k=>Date.parse(timeOf(published,k))>Date.parse(timeOf(obj,k))||
          (k.startsWith('report')&&published.data.reports[k].end>obj.data.reports[k].end))||
          published.data.sales.end>obj.data.sales.end)){
        reason='网站版本较早，已跳过';throw Error();
      }
      const old=published;
      if(saving)return;
      try{activate(obj);render();version=file;}
      catch(err){if(old){activate(old);render();}else{published=d=undefined;}throw err;}
      if(old)inform('已载入新发布的报表');
    }
    // Only a valid new report or the exact already-validated ciphertext counts.
    siteCheckedAt=Date.now();
    connectReader();
    $('offline').hidden=true;$('offline').textContent='';
  }catch{
    if(stop.signal.aborted)reason='读取报表超时';
    if(manual)inform(reason);
    if(d&&shown!==cnDate())render();
    if(d){
      $('offline').hidden=false;
      $('offline').innerHTML=reason+'，仍显示上次报表。'+btn('refresh','重试');
    }else locked(reason+'。',true);
  }finally{
    clearTimeout(timeout);checking=false;updateReportCheck();
  }
}
async function start(){
  if(window.top!==window.self)return locked('请在浏览器中直接打开完整链接。');
  const match=location.hash.match(/^#k=([A-Za-z0-9_-]{43})$/);
  if(!match)return locked('请使用完整的专属链接打开。单独输入网址无法查看数据。');
  if(!window.crypto?.subtle)return locked('请用 Safari 通过安全网址打开。');
  try{
    const raw=decode(match[1]);
    keyHandle=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    await loadDevice(raw);
    await check();
  }catch{return locked('链接未能解锁，请重新打开原始专属链接。');}
  setInterval(()=>{if(!document.hidden)check();},60000);
  // Safari can reopen a link from its back/forward cache without running start again.
  let away=document.hidden, restoredAt=0;
  const leave=()=>{away=true;};
  const resume=event=>{
    if(document.hidden){leave();return;}
    // A single restore can send both visibilitychange and pageshow in either order.
    if(!away&&(!event?.persisted||Date.now()-restoredAt<1000))return;
    away=false;
    restoredAt=Date.now();
    check();
  };
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  window.addEventListener('online',()=>{if(!document.hidden)check();});
}
window.addEventListener('hashchange',()=>location.reload());
start();
