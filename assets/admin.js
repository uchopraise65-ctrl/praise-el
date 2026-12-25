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
  document.querySelectorAll("#anav button").forEach(b=>b.onclick=()=>go(b.dataset.view));
  $("pubBtn").onclick=publish;
  go("home");pending();
 }catch(e){$("view").innerHTML=`<div class="emptyBig">Couldn't load the store data \ud83d\ude22<br><small>${esc(e.message)}</small></div>`}
}
function go(v){APP.view=v;document.querySelectorAll("#anav button").forEach(b=>b.classList.toggle("on",b.dataset.view===v));render()}
function render(){
 const v=APP.view;
 if(v==="home")vHome();else if(v==="products")vProducts();else if(v==="delivery")vDelivery();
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
 if(!n){toast("Nothing to publish yet \ud83d\udc9c");return}
 if(!tok()){go("settings");setTimeout(()=>$("setTok")&&$("setTok").focus(),50);toast("Connect GitHub in Settings first \ud83d\udc9c");return}
 $("pubLab").textContent="Publishing…";$("pubBtn").disabled=true;
 try{
  if(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog))await putFile("data/catalog.json",JSON.stringify(APP.catalog,null,1),"Admin: products & discounts \u00b7 "+stamp());
  if(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees))await putFile("data/fees.json",JSON.stringify(APP.fees,null,1),"Admin: delivery fees \u00b7 "+stamp());
  if(JSON.stringify(APP.content||{})!==JSON.stringify(APP.base.content||{}))await putFile("data/content.json",JSON.stringify(APP.content,null,1),"Admin: page content \u00b7 "+stamp());
  APP.base=JSON.parse(JSON.stringify({catalog:APP.catalog,fees:APP.fees,content:APP.content}));pending();
  toast("Live \ud83d\ude80 every customer sees it in about a minute");
 }catch(e){toast("Couldn't publish: "+e.message)}
 $("pubBtn").disabled=false;pending();
}

/* ---------- image upload ---------- */
function resizeImg(file,maxw,q){return new Promise((res,rej)=>{
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,maxw/im.width);const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q||0.82))};im.onerror=()=>rej(new Error("that file isn't an image"));im.src=r.result};r.onerror=()=>rej(new Error("couldn't read the file"));r.readAsDataURL(file)})}
async function uploadAsset(file){
 if(!tok())throw new Error("Connect GitHub in Settings first \ud83d\udc9c");
 const url=await resizeImg(file,900,0.82);
 const name="up-"+Date.now().toString(36)+".jpg";
 await putFile("assets/"+name,"","Admin: photo "+name,url.split(",")[1]);
 return "assets/"+name;
}

/* ---------- HOME ---------- */
function vHome(){
 const ps=APP.catalog.products,live=ps.filter(p=>!p.hidden).length,hid=ps.length-live;
 const zones=Object.keys(APP.fees.fees).length,codes=(APP.catalog.discounts||[]).filter(d=>d.active).length;
 const orders=store.get("pe_orders",[]);
 const cust={};orders.forEach(o=>{const k=(o.name||"")+"|"+(o.phone||"");cust[k]=1});
 $("view").innerHTML=`
 <div class="vhead"><h2>Good evening, boss \ud83d\udc51</h2></div>
 <p class="vhint">Everything you change here goes live on the storefront when you press Publish.</p>
 <div class="sgrid">
  <div class="stat"><b>${live}</b><span>Live products</span></div>
  <div class="stat"><b>${hid}</b><span>Hidden</span></div>
  <div class="stat"><b>${zones}</b><span>Delivery zones</span></div>
  <div class="stat"><b>${codes}</b><span>Active codes</span></div>
  <div class="stat"><b>${orders.length}</b><span>Orders (this phone)</span></div>
  <div class="stat"><b>${Object.keys(cust).length}</b><span>Customers</span></div>
 </div>
 <div class="qrow">
  <button onclick="go('products')">+ Add a product</button>
  <button onclick="go('delivery')">Delivery fees</button>
  <a href="index.html" target="_blank">View storefront \u2197</a>
  <a href="orders.html" target="_blank">Customer orders \u2197</a>
 </div>
 <div class="sectT">Latest orders</div>
 ${orders.slice(0,3).map(o=>`<div class="ocard"><span><b>${esc(o.id||"")}</b> \u00b7 ${esc(o.name||"")} \u00b7 ${esc(o.date||"")}</span><b>${money(o.total)}</b></div>`).join("")||`<p class="vhint">No orders on this phone yet.</p>`}
 <div class="sectT">Friday drop</div>
 <p class="vhint">New pieces land Friday 8pm WAT \u2014 add them in Products and hide them until it's time \ud83d\udd25</p>`;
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

/* ---------- DELIVERY ---------- */
function vDelivery(){
 $("view").innerHTML=`<div class="vhead"><h2>Delivery fees</h2></div>
 <p class="vhint">One line per place. \u201cState \u203a Town\u201d prices one town. Put * as the town to price a whole state. Abraka is always free. New fees go live when you Publish.</p>
 <div class="dlist" id="dlist"></div>
 <div class="addCard"><b>Add a fee</b>
  <div class="row3" style="grid-template-columns:1fr 1fr 90px">
   <input class="f" id="dState" placeholder="State e.g. Delta">
   <input class="f" id="dTown" placeholder="Town (or * for whole state)">
   <input class="f" id="dFee" type="number" placeholder="Fee \u20a6">
  </div>
  <button class="goldBtn sm" id="dAdd">Add fee</button></div>`;
 renderFees();
 $("dAdd").onclick=()=>{
  const s=($("dState").value||"").trim(),t=($("dTown").value||"").trim()||"*",fee=Number($("dFee").value||0);
  if(!s||fee<0){toast("Fill the state and fee \ud83d\udc9c");return}
  if(s.toLowerCase()==="abraka"){toast("Abraka is always free \ud83d\ude9a");return}
  const k=s+">"+t;
  if(APP.fees.fees[k]!=null&&!confirm(k+" already has a fee. Overwrite it?"))return;
  APP.fees.fees[k]=fee;pending();renderFees();
  $("dState").value="";$("dTown").value="";$("dFee").value="";
  toast(k+" added \u2014 publish to make it live \ud83d\ude9a");
 };
}
function renderFees(){
 const rows=Object.entries(APP.fees.fees);
 $("dlist").innerHTML=rows.map(([k,v])=>`<div class="drow"><b>${esc(k==="Abraka"?"Abraka (home)":k)}</b><span>${v?money(v):"FREE"}</span>${k==="Abraka"?"":`<button class="mini danger" data-k="${esc(k)}">\u2715</button>`}</div>`).join("");
 $("dlist").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;delete APP.fees.fees[b.dataset.k];pending();renderFees()};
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
 const j=await gh(`/repos/${REPO}/contents/${path}?ref=${BR}`);
 const bin=atob(j.content.replace(/\s/g,""));
 const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
 return {data:JSON.parse(new TextDecoder().decode(bytes)),sha:j.sha};
}
function allOrders(){
 const local=store.get("pe_orders",[]),srv=window._srvOrders||[];
 const byId={};local.forEach(o=>{byId[o.id]=o});srv.forEach(o=>{byId[o.id]=o});
 return Object.values(byId).sort((a,b)=>(b.ts||0)-(a.ts||0));
}
function orderDone(o){const d=store.get("pe_orderDone",{});return o.done||!!d[o.id]}
async function markFulfilled(id){
 const o=allOrders().find(x=>x.id===id);if(!o)return;
 if(o.done||o.src==="web"){
  try{const {data,sha}=await getJsonFile("data/orders.json");const list=(data&&data.orders)||[];
   const it=list.find(x=>x.id===id);if(it)it.done=true;
   const body={message:"Order "+id+" fulfilled \u00b7 "+stamp(),branch:BR,content:b64(JSON.stringify({v:1,orders:list},null,1))};if(sha)body.sha=sha;
   await gh(`/repos/${REPO}/contents/data/orders.json`,{method:"PUT",body:JSON.stringify(body)});
  }catch(e){toast("Couldn't save: "+e.message);return}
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
 vOrdersRefreshList();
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
 <div class="peNote">\ud83d\udca1 Everything shoppers see: the hero slides, perks, FAQ, the little strip, notifications, footer and links. Change anything here, press <b>Publish</b>, and the whole store updates in about a minute.</div>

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

 <div class="peGroup"><h3>Notifications \ud83d\udd14</h3><p class="gSub">The three notes behind the bell icon.</p>
  <div class="peList" id="notifList"></div>
  <div style="margin-top:8px"><button class="chip" id="notifAdd">+ Add note</button></div></div>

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
 $("notifList").innerHTML=c.notifs.map((n,i)=>`<div class="peCard" data-ni="${i}"><div class="peRow"><div><label class="lbl">Bold part</label><input class="f" data-pk="b" value="${esc(n.b||"")}"></div><div><label class="lbl">Rest</label><input class="f" data-pk="t" value="${esc(n.t||"")}"></div></div><div><button class="mini danger" data-ndel>Delete note</button></div></div>`).join("");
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
 list("notifList","[data-ni]",(card,t,click)=>{const i=+card.dataset.ni;
  if(click&&t.hasAttribute("data-ndel")){c.notifs.splice(i,1);pending();vPage();return}
  c.notifs[i][t.dataset.pk]=t.value;pending()});
 if(!$("upHero")){const f=document.createElement("input");f.type="file";f.accept="image/*";f.id="upHero";f.hidden=true;document.body.appendChild(f);
  f.onchange=async e=>{const file=e.target.files[0];e.target.value="";if(!file||UP_IDX<0)return;toast("Uploading photo\u2026");
  try{const path=await uploadAsset(file);c.hero[UP_IDX].img=path;pending();vPage();toast("Photo saved \ud83d\udcf8 publish to make it live")}catch(err){toast(err.message)}}}
 $("heroAdd").onclick=()=>{c.hero.push({img:"assets/flor1.jpg",pill:"New slide",title:"Your headline here",sub:"A short line under it.",cta:"Shop now"});pending();vPage()};
 $("heroDel").onclick=()=>{if(c.hero.length>1&&confirm("Remove the last slide?")){c.hero.pop();pending();vPage()}};
 $("faqAdd").onclick=()=>{c.faq.push({q:"New question?",a:"The answer."});pending();vPage()};
 $("marqAdd").onclick=()=>{c.marq.push("\ud83d\udc9c New line");pending();vPage()};
 $("notifAdd").onclick=()=>{if(c.notifs.length<6){c.notifs.push({b:"Note",t:""});pending();vPage()}else toast("Six notes is plenty \ud83d\udc9c")};
}

/* ---------- SETTINGS ---------- */
function vSettings(){
 $("view").innerHTML=`
 <div class="vhead"><h2>Settings</h2></div>
 <div class="setCard"><h3>\ud83d\udd11 Connect GitHub (publishing)</h3>
  <p>Publishing saves your edits to the store's files and Vercel puts them live in about a minute. Paste your GitHub token once \u2014 it stays on this phone only and is never added to the site.</p>
  <input class="f" id="setTok" type="password" placeholder="GitHub token" value="${esc(tok())}">
  <div class="row2"><button class="goldBtn sm" id="tokSave">Save token</button><button class="mini ghost" id="tokTest">Test connection</button></div>
  <div class="okTxt" id="tokMsg"></div></div>
 <div class="setCard"><h3>\ud83d\udd10 Admin PIN</h3><p>The PIN that unlocks this page on this phone.</p>
  <input class="f" id="newPin" type="password" inputmode="numeric" placeholder="New PIN (4+ digits)">
  <button class="goldBtn sm" id="pinSave">Change PIN</button><div class="okTxt" id="pinMsg"></div></div>
 <div class="setCard"><h3>\ud83d\udc9c The store</h3><p>praise-el-store.vercel.app \u00b7 edited files: data/catalog.json (products + codes) and data/fees.json (delivery fees).</p>
  <div class="row2"><a class="mini ghost" style="text-decoration:none" href="index.html" target="_blank">Open storefront</a><a class="mini ghost" style="text-decoration:none" href="shop.html" target="_blank">Open shop</a></div></div>`;
 $("tokSave").onclick=()=>{const v=$("setTok").value.trim();if(!v){$("tokMsg").textContent="Paste the token first";return}store.set("pe_gh_token",v);$("tokMsg").textContent="Token saved on this phone \u2713";toast("GitHub connected \ud83d\udc9c")};
 $("tokTest").onclick=async()=>{
  $("tokMsg").textContent="Testing\u2026";
  try{await gh(`/repos/${REPO}`);$("tokMsg").textContent="Connected \u2713 can publish \u2713"}
  catch(e){$("tokMsg").textContent="\u2715 "+e.message}};
 $("pinSave").onclick=()=>{const v=$("newPin").value.trim();if(v.length<4){$("pinMsg").textContent="At least 4 characters";return}store.set("pe_adminPin",pinHash(v));$("newPin").value="";$("pinMsg").textContent="PIN changed \u2713";toast("PIN updated \ud83d\udd10")};
}
gate();
