/* Praise_El Admin — edits publish through GitHub, live on Vercel in about a minute */
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const money=n=>"\u20a6"+Number(n||0).toLocaleString("en-NG");
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const REPO="uchopraise65-ctrl/praise-el",BR="main";
let APP=null,LOCK_MODE="enter",UP_INTENT="img",UP_IDX=-1;

function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2600)}

/* ---------- PIN gate ---------- */
function pinHash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16)}
function gate(){
 const saved=store.get("pe_adminPin",null);
 if(saved&&store.get("pe_adminUntil",0)>Date.now()){openApp();return}
 LOCK_MODE=saved?"enter":"create";
 $("lockHint").textContent=saved?"Enter your admin PIN":"Welcome, boss \ud83d\udc51 Create your admin PIN (4+ digits)";
 $("lockBtn").textContent=saved?"Unlock":"Set PIN";
 $("lockErr").textContent="";$("lockPin").value="";
}
$("lockBtn").onclick=()=>{
 const v=$("lockPin").value.trim();
 if(v.length<4){$("lockErr").textContent="At least 4 characters";return}
 if(LOCK_MODE==="create"){store.set("pe_adminPin",pinHash(v));LOCK_MODE="confirm";$("lockHint").textContent="Confirm your PIN";$("lockPin").value="";$("lockErr").textContent="";}
 else if(LOCK_MODE==="confirm"){
  if(pinHash(v)===store.get("pe_adminPin")){remember();openApp()}
  else{LOCK_MODE="create";$("lockHint").textContent="They didn't match. Create your PIN again";$("lockPin").value="";}
 }
 else{
  if(pinHash(v)===store.get("pe_adminPin")){remember();openApp()}
  else $("lockErr").textContent="Wrong PIN \ud83d\ude45";
 }
};
$("lockPin").addEventListener("keydown",e=>{if(e.key==="Enter")$("lockBtn").click()});
function remember(){store.set("pe_adminUntil",Date.now()+12*3600*1000)}

/* ---------- boot + data ---------- */
async function fetchJ(p){const r=await fetch(p+"?v="+Date.now());if(!r.ok)throw new Error(p+" ("+r.status+")");return r.json()}
async function openApp(){
 $("lock").style.display="none";$("app").style.display="";
 $("view").innerHTML=`<div class="emptyBig">\u23f3 Loading your store…</div>`;
 try{
  const c=await fetchJ("data/catalog.json"),f=await fetchJ("data/fees.json");
  let ct={};try{ct=await fetchJ("data/content.json")}catch(e){}
  if(!c||!c.products||!c.products.length)throw new Error("catalog looks empty");
  APP={view:"home",catalog:c,fees:f&&f.fees?f:{v:1,fees:{}},content:ct&&ct.hero?ct:{},base:null};
  APP.base=JSON.parse(JSON.stringify({catalog:c,fees:APP.fees,content:APP.content}));
  document.querySelectorAll("#anav button,#snav button").forEach(b=>b.onclick=()=>{document.body.classList.remove("menuOpen");go(b.dataset.view)});
  $("pubBtn").onclick=publish;
  wireShell();go("home");pending();
  try{const j=await getJsonFile("data/orders.json");window._srvOrders=(j.data&&j.data.orders)||[]}catch(e){}
  if(APP.view==="home")vHome();updateBadges(); startOrderAlerts();
 }catch(e){$("view").innerHTML=`<div class="emptyBig">Couldn't load the store data \ud83d\ude22<br><small>${esc(e.message)}</small></div>`}
}
function go(v){APP.view=v;document.querySelectorAll("#anav button").forEach(b=>b.classList.toggle("on",b.dataset.view===v));render()}
function render(){
 const v=APP.view;
 if(v==="home")vHome();else if(v==="products")vProducts();else if(v==="delivery")vDelivery();else if(v==="notifs")vNotifs();
 else if(v==="discounts")vDiscounts();else if(v==="orders")vOrders();else if(v==="customers")vCustomers();else if(v==="page")vPage();else vSettings();
}
function pending(){
 const n=(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog)?1:0)+(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees)?1:0)+(JSON.stringify(APP.content||{})!==JSON.stringify(APP.base.content||{})?1:0);
 $("pubBtn").classList.toggle("hot",n>0);
 $("pubCount").style.display=n?"":"none";$("pubCount").textContent=n;
 $("pubLab").textContent=n?"\ud83d\ude80 Publish changes":"\ud83d\ude80 Publish";
}

/* ---------- GitHub publish ---------- */
function tok(){return store.get("pe_gh_token","")}
function pinForApi(){return store.get("pe_adminPin","")}
async function apiPublish(payload){
 const r=await fetch("/api/publish",{method:"POST",headers:{"Content-Type":"application/json","x-pe-pin":pinForApi()},body:JSON.stringify(payload)});
 const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.ok)throw new Error(j.error||("HTTP "+r.status));
 return j;
}
async function apiGetFile(path){
 const r=await fetch("/api/publish?file="+encodeURIComponent(path),{headers:{"x-pe-pin":pinForApi()}});
 const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.ok)throw new Error(j.error||("HTTP "+r.status));
 return j.data;
}
function stamp(){const d=new Date();return d.toLocaleString("en-NG",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
function b64(s){const u=new TextEncoder().encode(s);let b="";u.forEach(x=>b+=String.fromCharCode(x));return btoa(b)}
async function gh(path,opts){
 const t=tok();if(!t)throw new Error("no GitHub token saved yet (Settings)");
 const r=await fetch("https://api.github.com"+path,{...opts,headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+t,...((opts&&opts.headers)||{})}});
 if(!r.ok){let d="";try{d=(await r.json()).message||""}catch(e){}throw new Error("GitHub "+r.status+(d?" \u2014 "+d:"")+(r.status===401?" (token wrong or expired)":""))}
 return r.json();
}
async function getSha(path){try{const j=await gh(`/repos/${REPO}/contents/${path}?ref=${BR}`);return j.sha}catch(e){if(/404/.test(String(e)))return null;throw e}}
async function putFile(path,text,msg,rawB64){
 const body={message:msg,branch:BR,content:rawB64||b64(text)};
 const sha=await getSha(path);if(sha)body.sha=sha;
 return gh(`/repos/${REPO}/contents/${path}`,{method:"PUT",body:JSON.stringify(body)});
}
async function publish(){
 const n=(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog)?1:0)+(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees)?1:0)+(JSON.stringify(APP.content||{})!==JSON.stringify(APP.base.content||{})?1:0);
 if(!n){toast("Nothing to publish yet 💜");return}
 $("pubLab").textContent="Publishing…";$("pubBtn").disabled=true;
 try{
  const files={};
  if(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog))files["data/catalog.json"]=JSON.stringify(APP.catalog,null,1);
  if(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees))files["data/fees.json"]=JSON.stringify(APP.fees,null,1);
  if(JSON.stringify(APP.content||{})!==JSON.stringify(APP.base.content||{}))files["data/content.json"]=JSON.stringify(APP.content,null,1);
  await apiPublish({files,message:"Admin publish"});
  APP.base=JSON.parse(JSON.stringify({catalog:APP.catalog,fees:APP.fees,content:APP.content}));pending();
  toast("Live 🚀 every customer sees it in about a minute");
 }catch(e){toast("Couldn't publish: "+e.message)}
 $("pubBtn").disabled=false;pending();
}

/* ---------- image upload ---------- */
function resizeImg(file,maxw,q){return new Promise((res,rej)=>{
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,maxw/im.width);const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q||0.82))};im.onerror=()=>rej(new Error("that file isn't an image"));im.src=r.result};r.onerror=()=>rej(new Error("couldn't read the file"));r.readAsDataURL(file)})}
async function uploadAsset(file){
 const url=await resizeImg(file,900,0.82);
 const name="up-"+Date.now().toString(36)+".jpg";
 await apiPublish({assets:[{name,b64:url.split(",")[1]}],message:"Admin: photo "+name});
 return "assets/"+name;
}

/* ---------- HOME (dashboard) ---------- */
function updateBadges(){
 const list=allOrders(),n=list.filter(o=>!orderDone(o)).length;
 const b=$("ordBadge");if(b){b.textContent=n;b.style.display=n?"":"none"}
 const bc=$("bellCount");if(bc&&APP.content&&APP.content.notifs)bc.textContent=APP.content.notifs.length;
}
function wireShell(){
 const pop=$("bellPop"),bell=$("bellBtn");
 if(bell&&!bell._w){
  bell._w=1;
  bell.addEventListener("click",e=>{
   e.stopPropagation();pop.classList.toggle("open");
   const ns=(APP.content&&APP.content.notifs)||[];
   pop.innerHTML=ns.length?ns.map(n=>`<div class="popItem"><b>${esc(n.b||"")}</b><span>${esc(n.t||"")}</span></div>`).join(""):`<div class="popItem"><span>No notifications yet</span></div>`;
  });
  document.addEventListener("click",()=>pop.classList.remove("open"));
 }
 if($("q")&&!$("q")._w){
  $("q")._w=1;
  $("q").addEventListener("keydown",e=>{
   if(e.key!=="Enter")return;
   const q=e.target.value.trim().toLowerCase();
   go("products");
   setTimeout(()=>{
    document.querySelectorAll(".pcard").forEach(c=>{
     const nmEl=c.querySelector('[data-k="name"]');const nm=nmEl?nmEl.value:"";
     c.style.display=(!q||nm.toLowerCase().includes(q))?"":"none";
    });
   },80);
  });
 }
 if($("logoutBtn")&&!$("logoutBtn")._w){$("logoutBtn")._w=1;$("logoutBtn").onclick=()=>{store.set("pe_adminUntil",0);location.reload()}}
 if($("burger")&&!$("burger")._w){
  $("burger")._w=1;
  $("burger").onclick=()=>document.body.classList.toggle("menuOpen");
  document.addEventListener("click",e=>{
   if(!document.body.classList.contains("menuOpen"))return;
   if(e.target.closest("#side")||e.target.closest("#burger"))return;
   document.body.classList.remove("menuOpen");
  });
 }
 if($("avaBtn")&&!$("avaBtn")._w){$("avaBtn")._w=1;$("avaBtn").onclick=()=>go("settings")}
}
function dayKey(ts){const d=new Date(ts||Date.now());return d.toISOString().slice(0,10)}
function chartSvg(){
 const pts=[];const now=new Date();
 for(let i=29;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-i);pts.push({k:d.toISOString().slice(0,10),v:0,d})}
 allOrders().forEach(o=>{const p=pts.find(p=>p.k===dayKey(o.ts));if(p)p.v+=Number(o.total)||0});
 const W=560,H=200,L=8,R=14,T=16,B=30;
 const max=Math.max(...pts.map(p=>p.v),1);
 const step=pts.length>1?(W-L-R)/(pts.length-1):0;
 const xy=i=>[L+i*step,H-B-(pts[i].v/max)*(H-T-B)];
 const line=pts.map((p,i)=>(i?"L":"M")+xy(i)[0].toFixed(1)+" "+xy(i)[1].toFixed(1)).join(" ");
 const area=line+` L${(W-R)} ${H-B} L${L} ${H-B} Z`;
 const has=pts.some(p=>p.v>0);
 const ticks=has?[0.25,0.5,0.75].map(t=>{const y=H-B-t*(H-T-B);const v=max*t;return `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W-R}" y2="${y.toFixed(1)}" stroke="#f3dfe9" stroke-width="1"/><text x="${L}" y="${(y-4).toFixed(1)}" font-size="9" fill="#c9aec2" font-weight="700">\u20a6${v>=1000?(v/1000).toFixed(v%1000?1:0)+"k":Math.round(v)}</text>`}).join(""):`<line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" stroke="#f3dfe9" stroke-width="2"/>`;
 const label1=pts[0].d.toLocaleDateString("en-NG",{day:"numeric",month:"short"});
 const label2=pts[pts.length-1].d.toLocaleDateString("en-NG",{day:"numeric",month:"short"});
 return `<svg viewBox="0 0 ${W} ${H}" role="img">${ticks}
  <path d="${area}" fill="url(#agr)" opacity=".35"/>
  <defs><linearGradient id="agr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f5cc4"/><stop offset="1" stop-color="#8f5cc4" stop-opacity="0"/></linearGradient></defs>
  <path d="${line}" fill="none" stroke="#7a1440" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  ${has?`<circle cx="${xy(pts.length-1)[0].toFixed(1)}" cy="${xy(pts.length-1)[1].toFixed(1)}" r="4.5" fill="#7a1440" stroke="#fff" stroke-width="2"/>`:""}
  <text x="${L}" y="${H-8}" font-size="10" fill="#9a7f96" font-weight="700">${label1}</text>
  <text x="${W-R}" y="${H-8}" font-size="10" fill="#9a7f96" font-weight="700" text-anchor="end">${label2}</text>
 </svg>${has?"":`<div class="chartEmpty">No sales yet \u2014 your first order will light this up \ud83d\udc9c</div>`}`;
}
function ordThumb(o){
 const ps=(APP.catalog.products||[]);
 const it=(o.itemIds||[]).map(id=>ps.find(p=>String(p.id)===String(id))).find(Boolean);
 const p=it||ps.find(x=>!x.hidden)||ps[0];
 return p&&p.img?`<span class="thumb"><img src="${esc(p.img)}" alt="" onerror="this.style.opacity=.2"></span>`:`<span class="thumb"></span>`;
}
function vHome(){
 const list=allOrders(),ps=APP.catalog.products,live=ps.filter(p=>!p.hidden).length;
 const sales=list.reduce((a,o)=>a+(Number(o.total)||0),0);
 const cust={};list.forEach(o=>{const k=(o.name||"")+"|"+(o.phone||"");cust[k]=1});
 const today=dayKey(Date.now());
 const tOrd=list.filter(o=>dayKey(o.ts)===today).length;
 const tSale=list.filter(o=>dayKey(o.ts)===today).reduce((a,o)=>a+(Number(o.total)||0),0);
 const f=new Date();const dateStr=f.toLocaleDateString("en-NG",{month:"short",day:"numeric",year:"numeric"});
 const hero=(APP.content&&APP.content.hero&&APP.content.hero[0])||{};
 const bimg=hero.img||"assets/flor1.jpg";
 const bsub=(APP.content&&APP.content.join&&APP.content.join.sub)||"Luxury Within Reach \u2661";
 const ordPill=o=>orderDone(o)?`<span class="rpill done">Delivered</span>`:`<span class="rpill proc">Processing</span>`;
 const recent=list.slice(0,4);
 const top=ps.filter(p=>!p.hidden).slice(0,3);
 $("view").innerHTML=`
 <div class="dhead">
  <div><h2>Welcome back, Admin! \ud83d\udc51</h2><p>Here's what's happening with your store today.${window._demoOn?' <span class="demoChip">🧪 sample numbers — wiped before launch 💜</span>':""}</p></div>
  <span class="dateChip">\ud83d\udcc5 ${esc(dateStr)}</span>
 </div>
 <div class="dstats">
  <div class="dstat pk"><span class="ic"><svg viewBox="0 0 24 24" fill="none"><path d="M4 5h2l2.2 10.5h9.6L20 8H7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1.6" stroke="currentColor" stroke-width="1.8"/><circle cx="16.5" cy="19" r="1.6" stroke="currentColor" stroke-width="1.8"/></svg></span><b>${list.length}</b><span class="lbl">Total Orders</span><span class="trd ${tOrd?"":"mut"}">${tOrd?`\u2197 ${tOrd} today`:"no orders yet today"}</span></div>
  <div class="dstat lv"><span class="ic"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M9 9.2c.4-1.2 1.6-1.9 3-1.9 1.7 0 2.9.9 2.9 2.2 0 2.5-5.8 1.5-5.8 4 0 1.3 1.2 2.2 2.9 2.2 1.4 0 2.6-.7 3-1.9M12 5.8v1.5m0 9.4v1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span><b>${money(sales)}</b><span class="lbl">Total Sales</span><span class="trd ${tSale?"":"mut"}">${tSale?`\u2197 ${money(tSale)} today`:"waiting on the first sale \u2728"}</span></div>
  <div class="dstat lv"><span class="ic"><svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8.5" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M3.8 19c.6-3 2.6-4.5 5.2-4.5S13.6 16 14.2 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.6" cy="9.5" r="2.4" stroke="currentColor" stroke-width="1.8"/><path d="M15.6 14.7c2.6-.4 4.3 1 4.8 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span><b>${Object.keys(cust).length}</b><span class="lbl">Total Customers</span><span class="trd mut">everyone who ever ordered</span></div>
  <div class="dstat pk"><span class="ic"><svg viewBox="0 0 24 24" fill="none"><path d="M5.5 8h13l-1 12h-11l-1-12z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.8 10.5V7a3.2 3.2 0 0 1 6.4 0v3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span><b>${live}</b><span class="lbl">Products Live</span><span class="trd mut">${ps.length-live} hidden for the Friday drop</span></div>
 </div>
 <div class="dgrid2">
  <div class="panel"><div class="ph"><b><svg viewBox="0 0 24 24" fill="none"><path d="M5 19V11M10 19V5M15 19v-6M20 19V8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Sales Overview</b><button class="chip" id="chRange">Last 30 days \u25be</button></div><div class="bigNum">${money(sales)}${tSale?`<em>\u2197 today</em>`:""}</div><div class="chartBox">${chartSvg()}</div></div>
  <div class="banner"><span class="bimg" style="background-image:url('${esc(bimg)}')"></span><span class="bshade"></span><div class="btxt"><div class="bscript">Praise_El \u265b</div><div class="bsub">${esc(bsub)}</div><a class="bbtn" href="index.html" target="_blank">View Store \u2192</a></div></div>
 </div>
 <div class="dgrid2 rev">
  <div class="panel"><div class="ph"><b><svg viewBox="0 0 24 24" fill="none"><path d="M6 8h12l-1.2 12H7.2L6 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Recent Orders</b><a class="see" href="#" data-go="orders">See All \u2192</a></div>
   ${recent.length?recent.map(o=>`<div class="rord">${ordThumb(o)}<span class="mid"><b>${esc(o.id||"")}</b><span>${esc(o.name||"\u2014")} \u00b7 ${esc(o.date||"")}</span></span>${ordPill(o)}<span class="amt">${money(o.total)}</span></div>`).join(""):`<div class="chartEmpty">No orders yet \u2014 when a customer checks out, it lands here in about a minute \ud83d\udce8</div>`}
  </div>
  <div class="panel"><div class="ph"><b><svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2 4.2 4.6.6-3.3 3.2.8 4.6L12 13.3l-4.1 2.3.8-4.6L5.4 7.8l4.6-.6L12 3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>Top Selling Products</b><a class="see" href="#" data-go="products">See All \u2192</a></div>
   <div class="tprod">${top.map(p=>`<figure><img src="${esc(p.img)}" alt="" onerror="this.style.opacity=.2"></figure><div class="tp">${money(p.price)}</div><div class="tr">\u2605 ${p.rate||5} (${p.rev||0} reviews)</div>`).join("")}</div>
  </div>
 </div>
 <div class="dgrid2">
  <div class="panel"><div class="ph"><b>\u26a1 Quick Actions</b></div>
   <div class="qgrid">
    <button class="qtile" data-go="products"><span class="qi">\u2795</span>Add<br>Product</button>
    <button class="qtile" data-go="discounts"><span class="qi">\ud83c\udf9f</span>Create<br>Discount</button>
    <button class="qtile" data-go="orders"><span class="qi">\ud83e\uddfe</span>Check<br>Orders</button>
    <button class="qtile" data-go="page"><span class="qi">\ud83c\udfa8</span>Edit<br>Page</button>
   </div></div>
  <div class="panel" style="position:relative"><div class="statusRow"><span class="dotOn"></span><b>Store Status</b><span class="rpill done" style="margin-left:auto">Online</span></div>
   <div class="statusTxt"><span class="okDot">\u2713</span><span>Your store is live and running smoothly! New pieces land Friday 8pm WAT \ud83d\udd25</span></div>
   <a class="goStore" href="index.html" target="_blank">Go to Store \u2192</a><span class="bagArt">\ud83d\udecd</span></div>
 </div>`;
 document.querySelectorAll('[data-go]').forEach(el=>el.onclick=e=>{e.preventDefault();go(el.dataset.go)});
 updateBadges();
}


/* ---------- NOTIFICATIONS ---------- */
function vNotifs(){
 const c=APP.content||{};if(!c.notifs)c.notifs=[];
 $("view").innerHTML=`
 <div class="vhead"><h2>Notifications 🔔</h2></div>
 <p class="vhint">Everything you send shows behind the bell 🔔 on the store for every customer. Sending is instant, no Publish needed. Taking one down is instant too.</p>
 <div class="peCard">
  <div><label class="lbl">Bold title</label><input class="f" id="nfB" maxlength="24" placeholder="e.g. Friday Drop"></div>
  <div style="margin-top:8px"><label class="lbl">The message</label><textarea class="f" id="nfT" rows="2" placeholder="new pieces land Friday 8pm WAT. Set your alarm 💜"></textarea></div>
  <div style="margin-top:12px"><button class="goldBtn sm" id="nfSend">📣 Send to the store</button></div>
 </div>
 <div class="peGroup"><h3>Live on the store</h3><p class="gSub">What customers see today.</p><div class="peList" id="nfList"></div></div>`;
 const draw=()=>{
  $("nfList").innerHTML=c.notifs.length?c.notifs.map((n,i)=>`<div class="peCard nfRow" data-ni="${i}"><div class="nfTxt"><b>${esc(n.b||"")}</b> ${esc(n.t||"")}</div><button class="mini danger" data-ndel title="Take down">✕</button></div>`).join(""):`<div class="chartEmpty">Nothing live yet — send your first note above 💜</div>`;
  document.querySelectorAll("#nfList [data-ndel]").forEach(b=>b.onclick=async()=>{
   const i=+b.closest("[data-ni]").dataset.ni;if(!confirm("Take this note off the store?"))return;
   const keep=c.notifs[i];c.notifs.splice(i,1);
   if(!await pushContentOnly()){c.notifs.splice(i,0,keep)}
   vNotifs()});
 };
 draw();
 $("nfSend").onclick=async()=>{
  const b=$("nfB").value.trim(),t=$("nfT").value.trim();
  if(!b&&!t){toast("Write a little message first 💜");return}
  if(c.notifs.length>=8){toast("Eight notes is plenty — take one down first 💜");return}
  c.notifs.push({b:b,t:t});
  $("nfB").value="";$("nfT").value="";
  if(await pushContentOnly()){toast("Sent 📣 every customer sees it in about a minute");vNotifs()}
  else{c.notifs.pop();vNotifs()}
 };
 updateBadges();
}
async function pushContentOnly(){
 try{
  await apiPublish({files:{"data/content.json":JSON.stringify(APP.content,null,1)},message:"Admin: notifications"});
  APP.base.content=JSON.parse(JSON.stringify(APP.content));pending();return true;
 }catch(e){toast("Couldn't send: "+e.message);return false}
}
/* ---------- PRODUCTS ---------- */
function nextId(){return (APP.catalog.products.reduce((a,p)=>Math.max(a,Number(p.id)||0),0)+1)}
function vProducts(){
 $("view").innerHTML=`<div class="vhead"><h2>Products</h2><button class="goldBtn sm" id="addProd">+ Add product</button></div>
 <p class="vhint">Edits are drafts until you Publish. Hidden pieces stay off the shop until you unhide them.</p>
 <div class="pgrid" id="pgrid"></div><input type="file" id="upFile" accept="image/*" hidden><input type="file" id="upFile360" accept="image/*" multiple hidden>`;
 renderProducts();
 $("addProd").onclick=()=>{
  APP.catalog.products.unshift({id:nextId(),name:"New piece",cat:(APP.catalog.cats[0]||["Dresses"])[0],price:0,old:0,img:"assets/dress.jpg",badge:"",rate:5,rev:0,desc:"",hidden:true,spin:[]});
  renderProducts();pending();toast("Draft added \u2014 fill it in and publish \ud83d\udc9c");window.scrollTo({top:0,behavior:"smooth"});
 };
 const g=$("pgrid");
 g.addEventListener("input",e=>{
  const card=e.target.closest(".pcard");if(!card)return;const p=APP.catalog.products[+card.dataset.i];const k=e.target.dataset.k;if(!k)return;
  let v=e.target.value;
  if(e.target.type==="number")v=Number(v||0);
  if(k==="hidden")v=e.target.checked;
  p[k]=v;pending();
  if(k==="hidden")card.classList.toggle("hiddencard",v);
 });
 g.addEventListener("click",e=>{
  const card=e.target.closest(".pcard");if(!card)return;const i=+card.dataset.i;const act=e.target.closest("[data-act]");
  if(!act)return;
  if(act.dataset.act==="del"){
   const p=APP.catalog.products[i];
   if(confirm("Delete \u201c"+p.name+"\u201d? It disappears from the shop when you publish.")){APP.catalog.products.splice(i,1);pending();renderProducts()}
   return;
  }
  UP_INTENT=act.dataset.act;UP_IDX=i;
  $(UP_INTENT==="spin"?"upFile360":"upFile").click();
 });
 $("upFile").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";if(!f||UP_IDX<0)return;
  toast("Uploading photo…");
  try{const path=await uploadAsset(f);APP.catalog.products[UP_IDX].img=path;pending();renderProducts();toast("Photo saved \ud83d\udcf8 publish to make it live")}
  catch(err){toast(err.message)}
 };
 $("upFile360").onchange=async e=>{
  const fs=[...e.target.files].slice(0,3);e.target.value="";if(!fs.length||UP_IDX<0)return;
  toast("Uploading "+fs.length+" spin photo"+(fs.length>1?"s":"")+"…");
  try{const paths=[];for(const f of fs)paths.push(await uploadAsset(f));APP.catalog.products[UP_IDX].spin=paths;pending();renderProducts();toast("360 photos saved \ud83d\udd04 publish to make them live")}
  catch(err){toast(err.message)}
 };
}
function renderProducts(){
 const ps=APP.catalog.products;
 $("pgrid").innerHTML=ps.map((p,i)=>`<div class="pcard ${p.hidden?"hiddencard":""}" data-i="${i}">
  <div class="pim"><img src="${esc(p.img)}" alt="" onerror="this.style.opacity=.2"></div>
  <div class="pbody">
   <input class="f" data-k="name" value="${esc(p.name)}" placeholder="Product name">
   <div class="row2">
    <select class="f" data-k="cat">${(APP.catalog.cats||[]).map(c=>`<option ${c[0]===p.cat?"selected":""}>${esc(c[0])}</option>`).join("")}</select>
    <label class="chk"><input type="checkbox" data-k="hidden" ${p.hidden?"checked":""}> Hide</label>
   </div>
   <div class="row3">
    <label>Price \u20a6<input type="number" class="f" data-k="price" value="${p.price||0}"></label>
    <label>Old \u20a6<input type="number" class="f" data-k="old" value="${p.old||0}"></label>
    <label>\u2605<input type="number" step="0.1" class="f" data-k="rate" value="${p.rate||5}"></label>
    <label>Reviews<input type="number" class="f" data-k="rev" value="${p.rev||0}"></label>
   </div>
   <input class="f" data-k="badge" value="${esc(p.badge||"")}" placeholder="Badge e.g. Hot \ud83d\udd25">
   <textarea class="f" data-k="desc" rows="2" placeholder="Description">${esc(p.desc||"")}</textarea>
   <div class="row2 acts">
    <button class="mini ghost" data-act="img">\ud83d\udcf8 Photo</button>
    <button class="mini ghost" data-act="spin">\ud83d\udd04 360 photos</button>
    <button class="mini danger" data-act="del">Delete</button>
   </div>
   <div class="spinRow">${(p.spin&&p.spin.length)?`<span class="spinOk">\ud83d\udd04 ${p.spin.length}/3 spin photos ready</span>`:`<span>\ud83d\udd04 360 photos: none yet \u2014 front, side, back</span>`}</div>
  </div>
 </div>`).join("");
}

/* ---------- DELIVERY & PICKUP ---------- */
function vDelivery(){
 const pk=APP.content.pickup=APP.content.pickup||{on:true,address:""};
 $("view").innerHTML=`<div class="vhead"><h2>Delivery &amp; pickup</h2></div>
 <p class="vhint">Every fee and option here is yours to change, Abraka included. Edit a number right in its row, or delete a row and add it back. Publish makes it live in about a minute.</p>
 <div class="setCard"><h3>\ud83c\udfeb Pickup in Abraka</h3>
  <p>When pickup is on, Abraka customers can choose to collect their order from your spot (always free). When it's off, they only see delivery. Pickup stays delivery-only OFF for everywhere outside Abraka.</p>
  <label class="chk" style="justify-content:flex-start"><input type="checkbox" id="pkOn" ${pk.on!==false?"checked":""}> Allow pickup in Abraka</label>
  <div style="margin-top:10px"><label class="lbl">Pickup spot address (what customers see)</label>
  <input class="f" id="pkAddr" value="${esc(pk.address||"")}" placeholder="e.g. opposite Faculty of Science, DELSU Abraka"></div>
  <p class="okTxt" id="pkHint"></p></div>
 <div class="sectT">Delivery fees</div>
 <div class="dlist" id="dlist"></div>
 <div class="addCard"><b>Add a fee</b>
  <div class="row3" style="grid-template-columns:1fr 1fr 90px">
   <input class="f" id="dState" placeholder="State e.g. Delta">
   <input class="f" id="dTown" placeholder="Town (or * for whole state)">
   <input class="f" id="dFee" type="number" placeholder="Fee \u20a6">
  </div>
  <button class="goldBtn sm" id="dAdd">Add fee</button>
  <p class="vhint" style="margin:0">Tip: type <b>Abraka</b> as the state to set the Abraka delivery fee.</p></div>`;
 renderFees();
 $("pkOn").onchange=e=>{pk.on=e.target.checked;pending();$("pkHint").textContent="Pickup "+(pk.on?"on \u2705":"off \ud83d\ude48")+" \u2014 publish to make it live";};
 $("pkAddr").oninput=e=>{pk.address=e.target.value;pending();$("pkHint").textContent="Pickup spot saved as a draft \u2014 publish to make it live";};
 $("dAdd").onclick=()=>{
  const sIn=($("dState").value||"").trim(),t=($("dTown").value||"").trim()||"*",fee=Number($("dFee").value||0);
  if(!sIn||fee<0){toast("Fill the state and fee \ud83d\udc9c");return}
  const k=sIn.toLowerCase()==="abraka"?"Abraka":sIn+">"+t;
  if(APP.fees.fees[k]!=null&&!confirm(k+" already has a fee. Overwrite it?"))return;
  APP.fees.fees[k]=fee;pending();renderFees();
  $("dState").value="";$("dTown").value="";$("dFee").value="";
  toast(k+" added \u2014 publish to make it live \ud83d\ude9a");
 };
}
function feeName(k){return k==="Abraka"?"\ud83c\udfe0 Abraka (delivery)":k.replace(">"," \u203a ")}
function renderFees(){
 const rows=Object.entries(APP.fees.fees).sort(([a],[b])=>(a==="Abraka"?-1:b==="Abraka"?1:a.localeCompare(b)));
 $("dlist").innerHTML=rows.map(([k,v])=>`<div class="drow"><b>${esc(feeName(k))}</b><label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:var(--mut)">\u20a6<input type="number" class="f" style="width:96px;padding:8px 10px;text-align:right" data-fee="${esc(k)}" value="${v||0}"></label><button class="mini danger" data-k="${esc(k)}">\u2715</button></div>`).join("")||`<p class="vhint">No fees yet.</p>`;
 const dl=$("dlist");
 dl.oninput=e=>{const el=e.target.closest("[data-fee]");if(!el)return;APP.fees.fees[el.dataset.fee]=Math.max(0,Number(el.value||0));pending()};
 dl.onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;if(!confirm("Delete fee "+feeName(b.dataset.k)+"? Customers there will see contact-us until you add it back."))return;delete APP.fees.fees[b.dataset.k];pending();renderFees()};
}

/* ---------- DISCOUNTS ---------- */
function vDiscounts(){
 const ds=APP.catalog.discounts=APP.catalog.discounts||[];
 $("view").innerHTML=`<div class="vhead"><h2>Discount codes</h2></div>
 <p class="vhint">Customers type these at checkout. Percent off or a flat amount. Toggle off to pause a code without deleting it.</p>
 <div class="colist" id="colist"></div>
 <div class="addCard"><b>Create a code</b>
  <div class="row3" style="grid-template-columns:1.4fr 1fr 90px">
   <input class="f" id="dCode" placeholder="CODE e.g. FRIDAY10" style="text-transform:uppercase">
   <select class="f" id="dKind"><option value="pct">% off</option><option value="flat">\u20a6 off</option></select>
   <input class="f" id="dVal" type="number" placeholder="Value">
  </div>
  <button class="goldBtn sm" id="cAdd">Create code</button></div>`;
 renderCodes();
 $("cAdd").onclick=()=>{
  const code=($("dCode").value||"").trim().toUpperCase(),kind=$("dKind").value,val=Number($("dVal").value||0);
  if(!code||val<=0){toast("Give the code a name and a value \ud83d\udc9c");return}
  if(ds.some(d=>(d.code||"").toUpperCase()===code)){toast("That code already exists \ud83d\ude48");return}
  ds.push({code,kind,value:val,active:true});pending();renderCodes();
  $("dCode").value="";$("dVal").value="";
  toast(code+" created \u2014 publish to make it live \ud83c\udf9f");
 };
}
function renderCodes(){
 const ds=APP.catalog.discounts||[];
 $("colist").innerHTML=ds.map((d,i)=>`<div class="corow"><b>${esc(d.code)}</b>
  <select data-i="${i}" data-f="kind"><option value="pct" ${d.kind==="pct"?"selected":""}>% off</option><option value="flat" ${d.kind==="flat"?"selected":""}>\u20a6 off</option></select>
  <input type="number" data-i="${i}" data-f="value" value="${d.value||0}">
  <span class="tog ${d.active?"on":""}" data-i="${i}" data-f="active"></span>
  <button class="mini danger" data-i="${i}" data-f="del">\u2715</button></div>`).join("")||`<p class="vhint">No codes yet.</p>`;
 const c=$("colist");
 c.onchange=e=>{const el=e.target;if(!el.dataset.f)return;
  if(el.dataset.f==="kind"){ds[+el.dataset.i].kind=el.value;pending()}
  if(el.dataset.f==="value"){ds[+el.dataset.i].value=Number(el.value||0);pending()}};
 c.onclick=e=>{const el=e.target.closest("[data-f]");if(!el||el.tagName==="SELECT"||el.tagName==="INPUT")return;const i=+el.dataset.i;
  if(el.dataset.f==="active"){ds[i].active=!ds[i].active;pending();renderCodes()}
  if(el.dataset.f==="del"&&confirm("Delete code "+ds[i].code+"?")){ds.splice(i,1);pending();renderCodes()}};
}

/* ---------- ORDERS (live inbox) ---------- */
async function getJsonFile(path){
 const data=await apiGetFile(path);
 return {data,sha:null};
}

/* ---------- demo (pre-launch sample data; delete this block before launch) ---------- */
let _demoCache=null;
function demoOrders(){
 if(_demoCache)return _demoCache;
 window._demoOn=true;
 const ps=(APP.catalog.products||[]).filter(p=>!p.hidden);
 const pick=i=>ps[i%Math.max(1,ps.length)]||{id:"1",name:"Lilac Bloom Wrap Dress",price:12500,img:"assets/dress.jpg"};
 const people=[["Amaka Obi","+234 803 000 0001"],["Blessing Eze","+234 803 000 0002"],["Chidinma Okafor","+234 803 000 0003"],["Tega Efe","+234 803 000 0004"],["Mrs. Joy Ada","+234 803 000 0005"]];
 const plan=[[0,1,12,1],[1,1,9,1],[2,2,7,1],[0,1,5,0],[1,1,4,1],[3,1,2,1],[2,1,1,0],[0,2,0,1]];
 const now=Date.now();
 _demoCache=plan.map((r,i)=>{const p=pick(r[0]);const ts=now-r[2]*86400000-(i%5)*3600000;
  return {id:"PE-SMP"+String(i+1).padStart(2,"0"),name:people[i%people.length][0],phone:people[i%people.length][1],total:p.price*r[1],ts:ts,
   date:new Date(ts).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"}),
   items:[{name:p.name,qty:r[1],price:p.price,img:p.img}],itemIds:[p.id],loc:"Abraka",state:"Delta",mode:"delivery",done:!!r[3],src:"demo"}});
 return _demoCache;
}

function allOrders(){
 const local=store.get("pe_orders",[]),srv=window._srvOrders||[];
 if(!local.length&&!srv.length)return demoOrders();
 const byId={};local.forEach(o=>{byId[o.id]=o});srv.forEach(o=>{byId[o.id]=o});
 return Object.values(byId).sort((a,b)=>(b.ts||0)-(a.ts||0));
}
function orderDone(o){const d=store.get("pe_orderDone",{});return o.done||!!d[o.id]}
async function markFulfilled(id){
 const o=allOrders().find(x=>x.id===id);if(!o)return;
 if(o.done||o.src==="web"){
  try{await apiPublish({ordersDone:[id],message:"Order "+id+" fulfilled"})}catch(e){toast("Couldn't save: "+e.message);return}
 }else{const d=store.get("pe_orderDone",{});d[id]=true;store.set("pe_orderDone",d)}
 vOrdersRefreshList();
}
function vOrdersRefreshList(){
 const done=store.get("pe_orderDone",{}),seen=store.get("pe_ordSeen",{});
 const list=allOrders();
 const o=$("olist");if(!o)return;
 o.innerHTML=list.length?list.map(ord=>{
  const isNew=!seen[ord.id];
  return `<div class="orow">
  <div class="otop"><b>${esc(ord.id||"")}${isNew?'<span class="newTag">NEW</span>':""}${ord.done?'<span class="doneTag">\u2713 Fulfilled</span>':""}</b><em>${money(ord.total)}</em></div>
  <div class="osub">${esc(ord.date||"")} \u00b7 ${esc(ord.name||"\u2014")}${ord.phone?" \u00b7 "+esc(ord.phone):""} \u00b7 ${ord.items} item(s)<br>${esc(ord.loc||"")}${ord.promo?" \u00b7 code "+esc(ord.promo):""}${ord.src==="web"?"":" \u00b7 (this phone)"}</div>
  <div class="oacts">
   ${orderDone(ord)?"":`<button class="mini ghost" data-done="${esc(ord.id||"")}">Mark fulfilled</button>`}
   ${ord.phone?`<a href="https://wa.me/${String(ord.phone).replace(/\D/g,"")}?text=${encodeURIComponent("Hi "+(ord.name||"")+", it's Praise_El about your order "+(ord.id||"")+" \ud83d\udc9c")}" target="_blank">\ud83d\udcac WhatsApp</a>`:""}
  </div></div>`}).join(""):`<p class="vhint">No orders yet. The moment anyone checks out on the store, the order lands here automatically \ud83d\udce8</p>`;
 o.onclick=e=>{const b=e.target.closest("[data-done]");if(!b)return;markFulfilled(b.dataset.done)};
 $("ordStat").textContent=list.filter(x=>!orderDone(x)).length?`${list.filter(x=>!orderDone(x)).length} to fulfil`:"all clear \u2713";
}
async function vOrdersLoad(){
 try{const {data}=await getJsonFile("data/orders.json");window._srvOrders=(data&&data.orders)||[];
  const seen=store.get("pe_ordSeen",{});window._srvOrders.forEach(o=>{seen[o.id]=1});store.set("pe_ordSeen",seen);
 }catch(e){window._srvOrders=window._srvOrders||[]}
 vOrdersRefreshList();updateBadges();
}
async function vOrders(){
 $("view").innerHTML=`<div class="vhead"><h2>Orders</h2><span class="chip" id="ordStat">\u2026</span></div>
 <div class="obanner">\ud83d\udce8 <b>Live inbox:</b> every order from any customer's phone lands here on its own (in about a minute). Refreshes by itself while this tab is open. Test orders from this phone appear too.</div>
 <div class="qrow"><button class="mini ghost" id="csvBtn">\u2b07 Export CSV</button><button class="mini ghost" id="ordRe">\ud83d\udd01 Refresh now</button></div>
 <div id="olist" style="margin-top:12px"></div>`;
 vOrdersRefreshList();
 await vOrdersLoad();
 if(window._ordT)clearInterval(window._ordT);
 window._ordT=setInterval(()=>{if(APP.view==="orders")vOrdersLoad()},30000);
 $("ordRe").onclick=vOrdersLoad;
 $("csvBtn").onclick=()=>{
  const done=store.get("pe_orderDone",{}),list=allOrders();
  const rows=[["id","date","name","phone","items","total","location","code","payment","fulfilled"]].concat(list.map(x=>[x.id,x.date,x.name,x.phone||"",x.items,x.total,(x.loc||"").replace(/"/g,"'"),x.promo||"",x.pay||"",orderDone(x)?"yes":""]));
  const csv=rows.map(r=>r.map(v=>`"${String(v==null?"":v)}"`).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="praise-el-orders.csv";a.click();
 };
}
/* clear the live refresh when leaving the tab */
const _go=go;go=function(v){if(window._ordT&&v!=="orders"){clearInterval(window._ordT);window._ordT=null}_go(v)};

/* ---------- CUSTOMERS ---------- */
function vCustomers(){
 const orders=store.get("pe_orders",[]),m={};
 orders.forEach(o=>{const k=((o.name||"").trim()+"|"+String(o.phone||"").trim());if(!m[k])m[k]={name:o.name||"\u2014",phone:o.phone||"",n:0,spend:0};m[k].n++;m[k].spend+=Number(o.total)||0});
 const list=Object.values(m).sort((a,b)=>b.spend-a.spend);
 $("view").innerHTML=`<div class="vhead"><h2>Customers</h2></div><p class="vhint">Built from the orders on this phone, best customers first.</p>`+
 (list.length?list.map(c=>`<div class="ocard"><span><b>${esc(c.name)}</b>${c.phone?" \u00b7 "+esc(c.phone):""}</span><span style="text-align:right"><b>${money(c.spend)}</b><br><small style="color:var(--mut)">${c.n} order(s)</small></span></div>`).join(""):`<p class="vhint">No customers yet.</p>`);
}


/* ---------- PAGE (edit everything on the public site) ---------- */
const PERK_ICONS={"truck":"\ud83d\ude9a","shield":"\ud83d\udee1\ufe0f","gift":"\ud83c\udf81","headset":"\ud83c\udfa7"};
function C(){return APP.content=APP.content||{}}
function vPage(){
 const c=C();
 if(!c.hero)c.hero=[];if(!c.perks)c.perks=[];if(!c.faq)c.faq=[];if(!c.marq)c.marq=[];if(!c.notifs)c.notifs=[];
 if(!c.join)c.join={};if(!c.faith)c.faith={};if(!c.count)c.count={};if(!c.footer)c.footer={};if(!c.socials)c.socials={};
 $("view").innerHTML=`
 <div class="vhead"><h2>Page content</h2></div>
 <div class="peNote">\ud83d\udca1 Everything shoppers see: the hero slides, perks, FAQ, the little strip, footer and links. Change anything here, press <b>Publish</b>, and the whole store updates in about a minute.</div>

 <div class="peGroup"><h3>Hero slides</h3><p class="gSub">The big pictures at the top of the home page. Upload a new photo or rewrite the words on any slide.</p>
  <div class="peList" id="heroList"></div>
  <div class="row2" style="margin-top:8px"><button class="chip" id="heroAdd">+ Add slide</button><button class="chip" id="heroDel">Remove last slide</button></div></div>

 <div class="peGroup"><h3>Perks strip</h3><p class="gSub">The four little promises under the hero (delivery, payments, gift, support).</p>
  <div class="peList" id="perkList"></div></div>

 <div class="peGroup"><h3>Join banner</h3><p class="gSub">The \u201cJoin the Praise_El Family\u201d card and where its button leads.</p>
  <div class="peCard">
   <div><label class="lbl">Headline</label><input class="f" id="jTitle" value="${esc(c.join.title||"")}"></div>
   <div><label class="lbl">Sub-line</label><input class="f" id="jSub" value="${esc(c.join.sub||"")}"></div>
   <div class="peRow"><div><label class="lbl">Button text</label><input class="f" id="jBtn" value="${esc(c.join.btn||"")}"></div><div><label class="lbl">Button link</label><input class="f" id="jLink" value="${esc(c.join.link||"")}"></div></div>
  </div></div>

 <div class="peGroup"><h3>Faith card</h3><p class="gSub">The verse card near the bottom of the home page.</p>
  <div class="peCard">
   <div><label class="lbl">The verse</label><textarea class="f" id="fText" rows="2">${esc(c.faith.text||"")}</textarea></div>
   <div><label class="lbl">Reference</label><input class="f" id="fVerse" value="${esc(c.faith.verse||"")}"></div>
  </div></div>

 <div class="peGroup"><h3>FAQ</h3><p class="gSub">Questions and answers on the home page. Add, edit or delete any.</p>
  <div class="peList" id="faqList"></div>
  <div style="margin-top:8px"><button class="chip" id="faqAdd">+ Add question</button></div></div>

 <div class="peGroup"><h3>Moving strip</h3><p class="gSub">The little lines scrolling across the page.</p>
  <div class="peList" id="marqList"></div>
  <div style="margin-top:8px"><button class="chip" id="marqAdd">+ Add line</button></div></div>

 <div class="peGroup"><h3>Countdown strip</h3><p class="gSub">The \u201cLaunching January\u201d line above reviews.</p>
  <div class="peCard"><div class="peRow"><div><label class="lbl">Main line</label><input class="f" id="cMain" value="${esc(c.count.main||"")}"></div><div><label class="lbl">Small line</label><input class="f" id="cSub" value="${esc(c.count.sub||"")}"></div></div></div></div>



 <div class="peGroup"><h3>Reviews line</h3><p class="gSub">The small note beside the Reviews heading.</p>
  <div class="peCard"><input class="f" id="revNote" value="${esc(c.revNote||"")}" placeholder="Real words from real girlies \ud83d\udc9c"></div></div>

 <div class="peGroup"><h3>Footer &amp; links</h3><p class="gSub">The words and links at the bottom of every page.</p>
  <div class="peCard">
   <div><label class="lbl">Footer line</label><input class="f" id="ftTag" value="${esc(c.footer.tagline||"")}"></div>
   <div><label class="lbl">Footer note</label><input class="f" id="ftNote" value="${esc(c.footer.note||"")}"></div>
   <div class="peRow2"><div><label class="lbl">Instagram</label><input class="f" id="sIg" value="${esc(c.socials.ig||"")}"></div><div><label class="lbl">TikTok</label><input class="f" id="sTt" value="${esc(c.socials.tiktok||"")}"></div></div>
   <div class="peRow2"><div><label class="lbl">WhatsApp community link</label><input class="f" id="sGrp" value="${esc(c.socials.group||"")}"></div><div><label class="lbl">WhatsApp chat link</label><input class="f" id="sWa" value="${esc(c.socials.wa||"")}"></div></div>
  </div></div>

 <div class="peGroup"><h3>Payments \ud83d\udcb3</h3><p class="gSub">Paste your Paystack payment link when it's ready \u2014 a \u201cPay now\u201d button appears at checkout automatically. Card payments need a Paystack account in your name (it asks for BVN and your bank account, so only you can create it).</p>
  <div class="peCard"><label class="lbl">Paystack payment page link</label><input class="f" id="payLink" value="${esc(c.paystack||"")}" placeholder="https://paystack.shop/pay/praise-el"></div></div>`;

 const peRow=(k,v)=>`<input class="f" data-pk="${k}" value="${esc(v||"")}">`;
 $("heroList").innerHTML=c.hero.map((s,i)=>`<div class="peCard" data-hi="${i}">
   <div class="peHead"><b>Slide ${i+1}</b></div>
   <div class="heroIm"><img src="${esc(s.img)}" onerror="this.style.opacity=.2"><button class="mini ghost" data-hact="img">\ud83d\udcf8 Change photo</button></div>
   <div class="peRow"><div><label class="lbl">Small pill</label><input class="f" data-pk="pill" value="${esc(s.pill||"")}"></div><div><label class="lbl">Button</label><input class="f" data-pk="cta" value="${esc(s.cta||"")}"></div></div>
   <div><label class="lbl">Big line</label><input class="f" data-pk="title" value="${esc(s.title||"")}"></div>
   <div><label class="lbl">Small line</label><input class="f" data-pk="sub" value="${esc(s.sub||"")}"></div>
  </div>`).join("")||`<p class="vhint">No slides \u2014 add one \u2b1c</p>`;
 $("perkList").innerHTML=c.perks.map((p,i)=>`<div class="peCard" data-pi="${i}">
   <div class="peRow3"><div><label class="lbl">Icon</label><select class="f" data-pk="icon">${Object.entries(PERK_ICONS).map(([k,v])=>`<option value="${k}" ${p.icon===k?"selected":""}>${v}</option>`).join("")}</select></div>
   <div><label class="lbl">Name</label><input class="f" data-pk="t" value="${esc((p.t||"").replace(/<br>/g," "))}"></div>
   <div><label class="lbl">Sub</label><input class="f" data-pk="sub" value="${esc(p.sub||"")}"></div></div>
  </div>`).join("");
 $("faqList").innerHTML=c.faq.map((f,i)=>`<div class="peCard qaRow" data-fi="${i}"><span class="qn">${i+1}</span><div style="display:flex;flex-direction:column;gap:8px">
   <input class="f" data-pk="q" value="${esc(f.q||"")}" placeholder="Question">
   <textarea class="f" data-pk="a" rows="2" placeholder="Answer">${esc(f.a||"")}</textarea>
   <div><button class="mini danger" data-fdel>Delete question</button></div></div></div>`).join("");
 $("marqList").innerHTML=c.marq.map((m,i)=>`<div class="peRow3" data-mi="${i}"><span style="grid-column:1/3">${peRow("m",m)}</span><button class="mini danger" data-mdel>\u2715</button></div>`).join("");
 const bind=(id,fn)=>{const el=$(id);if(el)el.oninput=fn};
 bind("jTitle",e=>{c.join.title=e.target.value;pending()});
 bind("jSub",e=>{c.join.sub=e.target.value;pending()});
 bind("jBtn",e=>{c.join.btn=e.target.value;pending()});
 bind("jLink",e=>{c.join.link=e.target.value;pending()});
 bind("fText",e=>{c.faith.text=e.target.value;pending()});
 bind("fVerse",e=>{c.faith.verse=e.target.value;pending()});
 bind("cMain",e=>{c.count.main=e.target.value;pending()});
 bind("cSub",e=>{c.count.sub=e.target.value;pending()});
 bind("revNote",e=>{c.revNote=e.target.value;pending()});
 bind("ftTag",e=>{c.footer.tagline=e.target.value;pending()});
 bind("ftNote",e=>{c.footer.note=e.target.value;pending()});
 bind("sIg",e=>{c.socials.ig=e.target.value;pending()});
 bind("sTt",e=>{c.socials.tiktok=e.target.value;pending()});
 bind("sGrp",e=>{c.socials.group=e.target.value;pending()});
 bind("sWa",e=>{c.socials.wa=e.target.value;pending()});
 bind("payLink",e=>{c.paystack=e.target.value;pending()});
 const list=(id,sel,fn)=>{const el=$(id);el.oninput=e=>{const card=e.target.closest(sel);if(!card)return;fn(card,e.target)};
  el.onclick=e=>{const card=e.target.closest(sel);if(!card)return;fn(card,e.target,true)}};
 list("heroList","[data-hi]",(card,t,click)=>{
  const i=+card.dataset.hi;
  if(click){if(t.dataset.hact==="img"){UP_INTENT="hero";UP_IDX=i;$("upHero").click()}return}
  c.hero[i][t.dataset.pk]=t.value;pending()});
 list("perkList","[data-pi]",(card,t,click)=>{const i=+card.dataset.pi;
  if(t.dataset.pk==="t"){c.perks[i].t=t.value.replace(/\n/g,"<br>")}else{c.perks[i][t.dataset.pk]=t.value}pending()});
 list("faqList","[data-fi]",(card,t,click)=>{const i=+card.dataset.fi;
  if(click&&t.hasAttribute("data-fdel")){if(confirm("Delete this question?")){c.faq.splice(i,1);pending();vPage()}return}
  c.faq[i][t.dataset.pk]=t.value;pending()});
 list("marqList","[data-mi]",(card,t,click)=>{const i=+card.dataset.mi;
  if(click&&t.hasAttribute("data-mdel")){c.marq.splice(i,1);pending();vPage();return}
  c.marq[i]=t.value;pending()});
 if(!$("upHero")){const f=document.createElement("input");f.type="file";f.accept="image/*";f.id="upHero";f.hidden=true;document.body.appendChild(f);
  f.onchange=async e=>{const file=e.target.files[0];e.target.value="";if(!file||UP_IDX<0)return;toast("Uploading photo\u2026");
  try{const path=await uploadAsset(file);c.hero[UP_IDX].img=path;pending();vPage();toast("Photo saved \ud83d\udcf8 publish to make it live")}catch(err){toast(err.message)}}}
 $("heroAdd").onclick=()=>{c.hero.push({img:"assets/flor1.jpg",pill:"New slide",title:"Your headline here",sub:"A short line under it.",cta:"Shop now"});pending();vPage()};
 $("heroDel").onclick=()=>{if(c.hero.length>1&&confirm("Remove the last slide?")){c.hero.pop();pending();vPage()}};
 $("faqAdd").onclick=()=>{c.faq.push({q:"New question?",a:"The answer."});pending();vPage()};
 $("marqAdd").onclick=()=>{c.marq.push("\ud83d\udc9c New line");pending();vPage()};
}

/* ---------- SETTINGS ---------- */
function vSettings(){
 $("view").innerHTML=`
 <div class="vhead"><h2>Settings</h2></div>
 <div class="setCard"><h3>🚀 Publishing</h3><p>Publishing is built in — no token needed. Edit anything, tap Publish, and it's live in about a minute. 💜</p></div>
 <div class="setCard"><h3>🔒 Admin PIN</h3><p>The PIN that unlocks this page on this phone.</p>
  <input class="f" id="newPin" type="password" inputmode="numeric" placeholder="New PIN (4+ digits)">
  <button class="goldBtn sm" id="pinSave">Change PIN</button><div class="okTxt" id="pinMsg"></div></div>
 <div class="setCard"><h3>💜 The store</h3><p>praise-el-store.vercel.app · edited files: data/catalog.json (products + codes) and data/fees.json (delivery fees).</p>
  <div class="row2"><a class="mini ghost" style="text-decoration:none" href="index.html" target="_blank">Open storefront</a><a class="mini ghost" style="text-decoration:none" href="shop.html" target="_blank">Open shop</a></div></div>`;
 $("pinSave").onclick=()=>{const v=$("newPin").value.trim();if(v.length<4){$("pinMsg").textContent="At least 4 characters";return}store.set("pe_adminPin",pinHash(v));$("newPin").value="";$("pinMsg").textContent="PIN changed ✓";toast("PIN updated 🔒")};
}
gate();

/* ---------- INSTANT ORDER ALERTS (any tab, sound + banner + badge) ---------- */
let AC=null;
function peResumeAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}}
function peChime(){
 try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==="suspended")AC.resume();
  const t0=AC.currentTime;
  for(let r=0;r<3;r++){
   [[880,0],[1174.66,0.22]].forEach(function(fa){
    const o=AC.createOscillator(),g=AC.createGain();
    o.type="sine";o.frequency.value=fa[0];
    o.connect(g);g.connect(AC.destination);
    const t=t0+r*0.6+fa[1];
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.25,t+0.04);
    g.gain.exponentialRampToValueAtTime(0.0001,t+0.5);
    o.start(t);o.stop(t+0.6);
   });
  }
 }catch(e){}
}
function peAlertStop(){
 const b=document.getElementById("peAlert");
 if(b&&b._t){clearInterval(b._t);b._t=null}
 document.title="Admin \u00b7 PRAISE_EL";
}
function peOrderAlertBanner(o){
 let b=document.getElementById("peAlert");
 if(!b){
  b=document.createElement("div");b.id="peAlert";
  b.innerHTML='<div class="peAlertIn"><div class="peAlertTxt"></div><div class="peAlertActs"><button class="peAlertView">View order</button><button class="peAlertX" aria-label="Dismiss">\u2715</button></div></div>';
  document.body.appendChild(b);
  b.querySelector(".peAlertView").onclick=function(){peAlertStop();b.classList.remove("show");go("orders")};
  b.querySelector(".peAlertX").onclick=function(){peAlertStop();b.classList.remove("show")};
 }
 b.querySelector(".peAlertTxt").innerHTML='\ud83d\uded2 <b>NEW ORDER!</b> '+esc(o.id||"")+' \u00b7 '+money(o.total)+' \u00b7 '+esc(o.name||"")+(o.phone?" \u00b7 "+esc(o.phone):"");
 b.classList.add("show");
 peAlertStop();
 b._t=setInterval(function(){document.title=document.title==="\ud83d\uded2 NEW ORDER! \ud83d\udd14"?"Admin \u00b7 PRAISE_EL":"\ud83d\uded2 NEW ORDER! \ud83d\udd14"},900);
 try{navigator.vibrate&&navigator.vibrate([300,120,300,120,600])}catch(e){}
}
async function pePollOrders(){
 if(!APP)return;
 let orders=null;
 try{const r=await fetch("/api/read-orders?t="+Date.now(),{cache:"no-store"});if(r.ok){const j=await r.json();orders=(j.data&&j.data.orders)||[]}}catch(e){}
 if(!orders){try{const r=await fetch("https://raw.githubusercontent.com/"+REPO+"/main/data/orders.json?t="+Date.now(),{cache:"no-store"});if(r.ok){const j=await r.json();orders=(j&&j.orders)||[]}}catch(e){}}
 if(!orders){try{const d=await apiGetFile("data/orders.json");orders=(d&&d.orders)||[]}catch(e){return}}
 if(!orders)return;
 window._srvOrders=orders;
 const alerted=store.get("pe_ordAlerted",{});
 if(!window._pePollSeeded){
  window._pePollSeeded=true;
  if(!Object.keys(alerted).length){
   orders.forEach(function(o){alerted[o.id]=1});
   store.set("pe_ordAlerted",alerted);
   updateBadges();
   if(APP.view==="orders")vOrdersRefreshList();
   return;
  }
 }
 const fresh=orders.filter(function(o){return !alerted[o.id]}).sort(function(a,b){return (a.ts||0)-(b.ts||0)});
 if(fresh.length){
  fresh.forEach(function(o){alerted[o.id]=1});
  store.set("pe_ordAlerted",alerted);
  peChime();peOrderAlertBanner(fresh[fresh.length-1]);
  updateBadges();
  if(APP.view==="orders"){try{await vOrdersLoad()}catch(e){vOrdersRefreshList();updateBadges()}}
 }
}
function startOrderAlerts(){
 peResumeAudio();
 if(!window._peClickW){
  window._peClickW=1;
  document.addEventListener("click",peResumeAudio);
 }
 if(window._pePollInt)clearInterval(window._pePollInt);
 pePollOrders();
 window._pePollInt=setInterval(pePollOrders,20000);
}
