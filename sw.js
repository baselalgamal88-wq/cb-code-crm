const C='cbcrm-v2';
// Opens fast on slow connections: the app is served from this phone's copy at once, and the copy is refreshed in the
// background. When the background copy is a newer version of the app, the page is told so it can offer a Refresh.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const nav=e.request.mode==='navigate', key=nav?'./':e.request;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:nav});
    const net=fetch(e.request).then(async r=>{
      if(r.ok&&r.type==='basic'){ if(hit&&nav){ try{ const [a,b]=await Promise.all([hit.clone().text(),r.clone().text()]); if(a!==b) setTimeout(notify,1500); }catch(x){} } await c.put(key,r.clone()); }
      return r; });
    if(hit){ e.waitUntil(net.catch(()=>{})); return hit; }
    return net.catch(()=>c.match('./'));
  }));});
async function notify(){ (await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage('cb-app-updated')); }
// phone notifications sent by the sheet's script through Firebase
self.addEventListener('push',e=>{let j={};try{j=e.data?e.data.json():{}}catch(x){j={body:e.data&&e.data.text()}}
  const d=Object.assign({},j.notification||{},j.data||{});
  e.waitUntil(self.registration.showNotification(d.title||'CB Code CRM',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:'cbcrm-'+Date.now(),data:{url:d.url||'./'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w){w.navigate&&w.navigate(url).catch(()=>{});return w.focus();}}return clients.openWindow(url);}));});
