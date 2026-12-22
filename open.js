// The address fragment is never included in HTTP requests or saved to storage.
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
let keyHandle,version='',lastAttempt=0;
function locked(hint,retry=false){
  $('desk').innerHTML='<section class="panel lock"><div class="marker">'+icon('note')+'</div><h2>专属报表</h2><p>'+escapeText(hint)+'</p>'+(retry?btn('refresh','重新加载','btn primary'):'')+'</section>';
}
async function check(manual=false){
  if(!keyHandle||checking)return;
  checking=true;
  if(manual)inform("正在检查网站报表…");
  lastAttempt=Date.now();
  const stop=new AbortController(), timeout=setTimeout(()=>stop.abort(),15000);
  let loaded=false;
  try{
    const r=await fetch('./data.enc?v='+Math.floor(lastAttempt/60000),{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:stop.signal});
    if(!r.ok)throw Error('read');
    const file=await r.text();
    if(d&&shown!==cnDate())render();
    if(file.length>2000000)throw Error('size');
    loaded=true;
    if(file===version&&d){
      if(shown!==cnDate())render();
      if(manual)inform('没有新发布的报表');
    }else{
      const pack=JSON.parse(file);
      if(pack.v!==1)throw Error('version');
      const buffer=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(pack.iv),additionalData:new TextEncoder().encode('report-reader-v1')},keyHandle,decode(pack.ct));
      const obj=JSON.parse(new TextDecoder().decode(buffer));
      if(!obj.data?.reports?.report7||!obj.updatedAt||obj.data.isLive!==false||!obj.data.sales?.items||!obj.data.goods)throw Error('format');
      if(d&&Object.keys({...queue,goods:1,sales:1,report1:1,report7:1,report30:1}).some(k=>Date.parse(stamp(k))>Date.parse(obj.updatedAt[k]||obj.data.snapshotAt)))throw Error('old');
      const hadReport=!!d;
      const old=d,oldTimes=updatedAt;
      d=obj.data;updatedAt=obj.updatedAt;
      try{render();version=file;}
      catch(err){d=old;updatedAt=oldTimes;if(old)render();throw err;}
      if(hadReport)inform('已载入新发布的报表');
    }
    $('offline').hidden=true;
  }catch{
    if(manual)inform('未能读取报表，请检查网络或稍后再试');
    if(d&&shown!==cnDate())render();
    if(d){
      $('offline').hidden=false;
      $('offline').innerHTML='未取得新版，仍显示上次报表。'+btn('refresh','重试');
    }else locked(loaded?'无法打开这份报表，请确认专属链接完整且有效。':'暂时连不上网站，请检查网络后重试。',true);
  }finally{
    clearTimeout(timeout);checking=false;
  }
}
async function start(){
  if(window.top!==window.self)return locked('请在浏览器中直接打开完整链接。');
  const match=location.hash.match(/^#k=([A-Za-z0-9_-]{43})$/);
  if(!match)return locked('请使用完整的专属链接打开。单独输入网址无法查看数据。');
  if(!window.crypto?.subtle)return locked('请用 Safari 通过安全网址打开。');
  try{
    keyHandle=await crypto.subtle.importKey('raw',decode(match[1]),'AES-GCM',false,['decrypt']);
    await check();
  }catch{return locked('链接未能解锁，请重新打开原始专属链接。');}
  setInterval(()=>{if(!document.hidden)check();},60000);
  const resume=()=>{if(!document.hidden&&Date.now()-lastAttempt>5000)check();};
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  window.addEventListener('online',()=>{if(!document.hidden)check();});
}
window.addEventListener('hashchange',()=>location.reload());
start();
