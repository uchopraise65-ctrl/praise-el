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
  if(!c||!c.products||!c.products.length)throw new Error("catalog looks empty");
  APP={view:"home",catalog:c,fees:f&&f.fees?f:{v:1,fees:{}},base:null};
  APP.base=JSON.parse(JSON.stringify({catalog:c,fees:APP.fees}));
  document.querySelectorAll("#anav button").forEach(b=>b.onclick=()=>go(b.dataset.view));
  $("pubBtn").onclick=publish;
  go("home");pending();
 }catch(e){$("view").innerHTML=`<div class="emptyBig">Couldn't load the store data \ud83d\ude22<br><small>${esc(e.message)}</small></div>`}
}
function go(v){APP.view=v;document.querySelectorAll("#anav button").forEach(b=>b.classList.toggle("on",b.dataset.view===v));render()}
function render(){
 const v=APP.view;
 if(v==="home")vHome();else if(v==="products")vProducts();else if(v==="delivery")vDelivery();
 else if(v==="discounts")vDiscounts();else if(v==="orders")vOrders();else if(v==="customers")vCustomers();else vSettings();
}
function pending(){
 const n=(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog)?1:0)+(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees)?1:0);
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
 const n=(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog)?1:0)+(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees)?1:0);
 if(!n){toast("Nothing to publish yet \ud83d\udc9c");return}
 if(!tok()){go("settings");setTimeout(()=>$("setTok")&&$("setTok").focus(),50);toast("Connect GitHub in Settings first \ud83d\udc9c");return}
 $("pubLab").textContent="Publishing…";$("pubBtn").disabled=true;
 try{
  if(JSON.stringify(APP.catalog)!==JSON.stringify(APP.base.catalog))await putFile("data/catalog.json",JSON.stringify(APP.catalog,null,1),"Admin: products & discounts \u00b7 "+stamp());
  if(JSON.stringify(APP.fees)!==JSON.stringify(APP.base.fees))await putFile("data/fees.json",JSON.stringify(APP.fees,null,1),"Admin: delivery fees \u00b7 "+stamp());
  APP.base=JSON.parse(JSON.stringify({catalog:APP.catalog,fees:APP.fees}));pending();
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

/* ---------- ORDERS ---------- */
function vOrders(){
 const orders=store.get("pe_orders",[]),done=store.get("pe_orderDone",{});
 $("view").innerHTML=`<div class="vhead"><h2>Orders</h2><button class="mini ghost" id="csvBtn">\u2b07 Export CSV</button></div>
 <div class="obanner">\ud83d\udccb Orders placed <b>in this browser</b> show here (your tests included). Orders from customers' phones stay on their phones for now \u2014 a live order inbox that catches every single one is the next build. Until then, every checkout points shoppers to your WhatsApp line.</div>
 <div id="olist"></div>`;
 const o=$("olist");
 o.innerHTML=orders.length?orders.map(ord=>`<div class="orow">
  <div class="otop"><b>${esc(ord.id||"")}</b><em>${money(ord.total)}</em></div>
  <div class="osub">${esc(ord.date||"")} \u00b7 ${esc(ord.name||"\u2014")}${ord.phone?" \u00b7 "+esc(ord.phone):""} \u00b7 ${ord.items} item(s)<br>${esc(ord.loc||"")}${ord.promo?" \u00b7 code "+esc(ord.promo):""}</div>
  <div class="oacts">
   ${done[ord.id]?`<span class="doneTag">\u2713 Fulfilled</span>`:`<button class="mini ghost" data-done="${esc(ord.id||"")}">Mark fulfilled</button>`}
   ${ord.phone?`<a href="https://wa.me/${String(ord.phone).replace(/\D/g,"")}?text=${encodeURIComponent("Hi "+(ord.name||"")+", it's Praise_El about your order "+(ord.id||"")+" \ud83d\udc9c")}" target="_blank">\ud83d\udcac WhatsApp</a>`:""}
  </div></div>`).join(""):`<p class="vhint">No orders on this phone yet. Place a test order from the storefront and it lands here.</p>`;
 o.onclick=e=>{const b=e.target.closest("[data-done]");if(!b)return;const d=store.get("pe_orderDone",{});d[b.dataset.done]=true;store.set("pe_orderDone",d);vOrders()};
 $("csvBtn").onclick=()=>{
  const rows=[["id","date","name","phone","items","total","location","code","fulfilled"]].concat(orders.map(x=>[x.id,x.date,x.name,x.phone||"",x.items,x.total,(x.loc||"").replace(/"/g,"'"),x.promo||"",done[x.id]?"yes":""]));
  const csv=rows.map(r=>r.map(v=>`"${String(v==null?"":v)}"`).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="praise-el-orders.csv";a.click();
 };
}

/* ---------- CUSTOMERS ---------- */
function vCustomers(){
 const orders=store.get("pe_orders",[]),m={};
 orders.forEach(o=>{const k=((o.name||"").trim()+"|"+String(o.phone||"").trim());if(!m[k])m[k]={name:o.name||"\u2014",phone:o.phone||"",n:0,spend:0};m[k].n++;m[k].spend+=Number(o.total)||0});
 const list=Object.values(m).sort((a,b)=>b.spend-a.spend);
 $("view").innerHTML=`<div class="vhead"><h2>Customers</h2></div><p class="vhint">Built from the orders on this phone, best customers first.</p>`+
 (list.length?list.map(c=>`<div class="ocard"><span><b>${esc(c.name)}</b>${c.phone?" \u00b7 "+esc(c.phone):""}</span><span style="text-align:right"><b>${money(c.spend)}</b><br><small style="color:var(--mut)">${c.n} order(s)</small></span></div>`).join(""):`<p class="vhint">No customers yet.</p>`);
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
