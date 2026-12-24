/* Praise_El app - shared across pages (v2 multi-page) */
const $=id=>document.getElementById(id);
const has=id=>!!document.getElementById(id);
const money=n=>"\u20a6"+n.toLocaleString("en-NG");
const WA_LINK="https://wa.me/2349060573248?text=Hi%20Praise_El%2C%20";
const P=[
 {id:1,name:"Lilac Bloom Wrap Dress",cat:"Dresses",price:12500,old:16000,img:"assets/dress.jpg",badge:"Hot \ud83d\udd25",rate:4.8,rev:324,desc:"Soft lilac wrap that catches light and compliments. True to size, forgiving at the waist, made for church-to-brunch days."},
 {id:2,name:"Plum Satin Gown",cat:"Dresses",price:27500,old:34000,img:"assets/purple.jpg",badge:"",rate:4.9,rev:278,desc:"Deep plum satin with a drape that moves like grace. The one you wear when the invitation says 'look expensive'."},
 {id:3,name:"Lavender Mist Mini",cat:"Dresses",price:18000,old:22000,img:"assets/lilac.jpg",badge:"",rate:4.7,rev:156,desc:"Playful lilac mini with a sweetheart line. Pair with the Petal Heels and watch the room adjust."},
 {id:4,name:"Petal Stiletto Heels",cat:"Heels",price:9800,old:13000,img:"assets/heels.jpg",badge:"",rate:4.8,rev:211,desc:"Pointed, padded, and kinder than they look. Dance-worthy soles in a shade that goes with everything."},
 {id:5,name:"Golden Hour Handbag",cat:"Bags",price:15000,old:19000,img:"assets/bags.jpg",badge:"",rate:4.9,rev:98,desc:"Structured mini with a gold clasp. Fits phone, Bible, lipstick and small secrets."},
 {id:6,name:"Silk Petal Headwrap",cat:"Headwraps",price:6500,old:8000,img:"assets/headwrap.jpg",badge:"",rate:4.8,rev:143,desc:"Featherweight silk-blend wrap. Tie it high, tie it low, either way it finishes the look."}
];
const CATS=[["Dresses","assets/dress.jpg"],["Heels","assets/heels.jpg"],["Bags","assets/bags.jpg"],["Headwraps","assets/headwrap.jpg"],["Sets","assets/lilac.jpg",1],["Accessories","assets/purple.jpg",1]];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cart=store.get("pe_cart",[]),wish=new Set(store.get("pe_wish",[])),orders=store.get("pe_orders",[]);
let curCat="All",curQ="",qQty=1,qvId=null,qvSize=null;
let DEL=store.get("pe_del","abraka-del");
if(DEL==="abraka")DEL="abraka-del";else if(DEL==="pickup")DEL="abraka-pickup";store.set("pe_del",DEL);
function delZone(){return DEL.indexOf("abraka")===0?"abraka":DEL.indexOf("warri")===0?"warri":"other"}
function delMode(){return DEL.slice(-6)==="pickup"?"pickup":"delivery"}
function delFee(){return DEL==="warri-del"?1500:0}
function save(){store.set("pe_cart",cart);store.set("pe_wish",[...wish]);store.set("pe_orders",orders)}
function toast(m){if(!has("toast"))return;const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2200)}
function bump(el){if(!el)return;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}
const NICE_MSGS=["Nice choice! \ud83d\udc9c","You have eyes for good things \ud83d\ude18","Great taste! \ud83d\udc9c","You made the right choice \ud83d\ude18","Ooh, good eye! \ud83d\udc9c"];
function nicePop(){if(!has("nice"))return;const n=$("nice");$("niceTxt").textContent=NICE_MSGS[Math.floor(Math.random()*NICE_MSGS.length)];n.classList.add("show");clearTimeout(n._h);n._h=setTimeout(()=>n.classList.remove("show"),3200)}
/* theme */
if(has("themeBtn")){
 if(store.get("pe_dark",false))document.body.classList.add("dark");
 $("themeIc").textContent=document.body.classList.contains("dark")?"\u2600\ufe0f":"\ud83c\udf19";
 $("themeBtn").onclick=()=>{document.body.classList.toggle("dark");const d=document.body.classList.contains("dark");store.set("pe_dark",d);$("themeIc").textContent=d?"\u2600\ufe0f":"\ud83c\udf19";toast(d?"Dark mode on \ud83c\udf19":"Light mode on \u2600\ufe0f")};
}
/* bell + notifications */
if(has("bellBtn")){
 $("bellBtn").onclick=e=>{e.stopPropagation();$("np").classList.toggle("open")};
 document.addEventListener("click",e=>{if(!e.target.closest("#np")&&!e.target.closest("#bellBtn"))$("np").classList.remove("open")});
}
/* home category tiles -> shop page */
if(has("catRow")){
 $("catRow").innerHTML=CATS.map(c=>`<div class="cat ${c[2]?'soon':''}" data-cat="${c[0]}"><div class="ph"><img src="${c[1]}" alt="${c[0]}" loading="lazy"></div><b>${c[0]}${c[2]?' \u00b7 soon':''}</b></div>`).join("");
 $("catRow").addEventListener("click",e=>{const t=e.target.closest(".cat");if(!t)return;const c=t.dataset.cat;
  if(t.classList.contains("soon")){toast(c+" are coming soon \ud83d\udc9c");return}
  location.href="shop.html?cat="+encodeURIComponent(c)});
}
/* shop page chips */
function chipActive(){document.querySelectorAll("#chipRow .chip").forEach(x=>x.classList.toggle("on",x.dataset.cat===curCat))}
if(has("chipRow")){
 const q=(new URLSearchParams(location.search)).get("cat");
 if(q){const hit=CATS.find(c=>c[0].toLowerCase()===q.toLowerCase());if(hit&&!hit[2])curCat=hit[0]}
 $("chipRow").innerHTML=[["All",""]].concat(CATS).map(c=>`<button class="chip ${c[2]?'soon':''} ${c[0]===curCat?'on':''}" data-cat="${c[0]}">${c[0]}${c[2]?' \u00b7 soon':''}</button>`).join("");
 $("chipRow").addEventListener("click",e=>{const t=e.target.closest(".chip");if(!t)return;const c=t.dataset.cat;
  if(t.classList.contains("soon")){toast(c+" are coming soon \ud83d\udc9c");return}
  curCat=c;chipActive();renderGrid();toast(c==="All"?"Showing everything \u2661":"Showing "+c+" \u2661")});
}
/* grid */
function badgeHtml(p){if(p.badge)return `<span class="pbadge">${p.badge}</span>`;const pct=Math.round((1-p.price/p.old)*100);return `<span class="pbadge pct">-${pct}%</span>`}
function _stem(w){return w.length>4&&w.endsWith("es")?w.slice(0,-2):(w.length>3&&w.endsWith("s")&&!w.endsWith("ss"))?w.slice(0,-1):w}
const HOME_LIMIT=document.body.dataset.home?3:0;
function renderGrid(){
 const raw=curQ.trim().toLowerCase();
 let list=P.filter(p=>curCat==="All"||p.cat===curCat);
 if(raw){
  const toks=raw.split(/[^a-z0-9]+/).filter(Boolean).map(_stem);
  const hay=p=>((p.name||"")+" "+(p.cat||"")+" "+(p.tags||"")).toLowerCase();
  const fields=[p=>((p.name||"")+" "+(p.tags||"")).toLowerCase(),p=>(p.cat||"").toLowerCase()];
  let found=list.filter(p=>fields.some(f=>toks.every(t=>f(p).includes(t))));
  for(let drop=1;drop<toks.length&&!found.length;drop++){const ts=toks.slice(drop);found=list.filter(p=>ts.every(t=>hay(p).includes(t)))}
  if(!found.length)found=list.filter(p=>toks.some(t=>hay(p).includes(t)));
  list=found;
 }
 if(HOME_LIMIT)list=list.slice(0,HOME_LIMIT);
 $("grid").innerHTML=list.map(p=>`
 <div class="card" data-id="${p.id}">
  <div class="pimg" data-act="open"><img src="${p.img}" alt="${p.name}" loading="lazy">${badgeHtml(p)}
   <button class="heartBtn ${wish.has(p.id)?'on':''}" data-act="wish" aria-label="Wishlist"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21C7 16.5 3 13.3 3 9.2 3 6.3 5.2 4 8 4c1.6 0 3.1.8 4 2 1-1.2 2.4-2 4-2 2.8 0 5 2.3 5 5.2 0 4.1-4 7.3-9 11.8z"/></svg></button>
   <span class="spinHint">\u2194\ufe0f tap to spin 360\u00b0</span></div>
  <div class="cbody"><div class="priceRow"><span class="price">${money(p.price)}</span><span class="old">${money(p.old)}</span></div>
  <div class="pname">${p.name}</div>
  <div class="stars"><span class="st">\u2605</span> ${p.rate} <span style="font-weight:600">(${p.rev} reviews)</span></div>
  <button class="addBtn" data-act="add"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2 3h3l2.6 12.4a2 2 0 002 1.6h8.7a2 2 0 002-1.6L22 7H6"/></svg> Add to Cart</button></div>
 </div>`).join("")||`<p class="empty" style="grid-column:1/-1">Nothing matches that yet, beautiful. Try another word \ud83d\udc9c</p>`;
}
if(has("grid")){
 renderGrid();
 $("grid").addEventListener("click",e=>{
  const card=e.target.closest(".card");if(!card)return;const p=P.find(x=>x.id==card.dataset.id);const act=e.target.closest("[data-act]")?.dataset.act;
  if(act==="wish"){toggleWish(p);return}
  if(act==="add"){addToCart(p,null,1,e.target.closest(".addBtn"));return}
  openQV(p);
 });
}
if(has("searchInput")){$("searchInput").addEventListener("input",e=>{curQ=e.target.value;renderGrid()})}
if(has("camBtn")){$("camBtn").onclick=()=>toast("Snap-a-style visual search is coming soon \ud83d\udd2e")}
if(has("filterBtn")){$("filterBtn").onclick=()=>toast("Filters are coming soon \ud83d\udd2e")}
function toggleWish(p){if(wish.has(p.id)){wish.delete(p.id);toast("Removed from wishlist")}else{wish.add(p.id);toast("Saved to your wishlist \ud83d\udc9c")}save();if(has("grid"))renderGrid();if(has("wishPage"))renderWishPage();if(has("wishBub"))$("wishBub").textContent=wish.size}
/* cart */
function addToCart(p,size,qty,btn){cart.push({id:p.id,name:p.name,img:p.img,price:p.price,size:size||"One size",qty:qty||1});save();renderCart();bump(has("cartBub")?$("cartBub"):null);
 if(btn){btn.classList.add("did");btn.innerHTML="\u2713 Added to cart";setTimeout(()=>{btn.classList.remove("did");btn.innerHTML="Add to Cart \ud83d\uded2"},1500)}
 toast("Added to cart \u2713 "+p.name);nicePop()}
function cartCount(){return cart.reduce((a,c)=>a+c.qty,0)}
function renderCart(){
 if(has("cartBub"))$("cartBub").textContent=cartCount();
 if(!has("cartItems")||!has("cartFt"))return;
 if(!cart.length){$("cartItems").innerHTML=`<p class="empty">Your cart is waiting for its first beauty.<br>The collection is right there \ud83d\udc9c</p>`;$("cartFt").innerHTML="";return}
 $("cartItems").innerHTML=cart.map((c,i)=>`<div class="srow"><img src="${c.img}" alt=""><div class="si"><b>${c.name}</b><span>${c.size} \u00b7 ${money(c.price)}</span>
  <div style="display:flex;gap:8px;align-items:center;margin-top:5px"><button class="mini ghost" data-ci="${i}" data-op="-">\u2212</button><b style="font-size:.8rem">${c.qty}</b><button class="mini ghost" data-ci="${i}" data-op="+">+</button>
  <button class="mini ghost" data-ci="${i}" data-op="x" style="margin-left:auto">Remove</button></div></div></div>`).join("");
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0);
 const fee=delFee(),z=delZone(),m=delMode();
 const feeLabel=(z==="other"&&m==="delivery")?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const totalLabel=(z==="other"&&m==="delivery")?"Total (before delivery)":"Total";
 let extra="";
 if(m==="pickup"){extra=`<div class="pickCard"><b>Pickup spot \ud83d\udccd</b> \u00b7 Abraka, Delta State<br>\ud83d\udcf8 <b>Screenshot this location</b>, then call <a href="tel:+2349060573248"><b>0906 057 3248</b></a> (the WhatsApp line) when you get there.${z!=="abraka"?"<br><i>Sending someone to collect for you? Lovely \ud83d\udc9c just have them call when they arrive.</i>":""}</div>`}
 $("cartFt").innerHTML=`
  <div class="zoneRow">${[["abraka","Abraka"],["warri","Warri"],["other","Other city"]].map(t=>`<button class="zchip ${z===t[0]?"on":""}" data-zone="${t[0]}">${t[1]}</button>`).join("")}</div>
  <div class="modeRow"><button class="mchip ${m==="pickup"?"on":""}" data-mode="pickup">\ud83c\udfeb Pickup${z!=="abraka"?"<small>if someone can collect for you</small>":""}</button><button class="mchip ${m==="delivery"?"on":""}" data-mode="delivery">\ud83d\ude9a Delivery</button></div>
  ${extra}
  <div class="totRow"><span>Subtotal</span><span>${money(sub)}</span></div>
  <div class="totRow"><span>Delivery</span><span>${feeLabel}</span></div>
  <div class="totRow big"><span>${totalLabel}</span><span>${money(sub+fee)}</span></div>
  <button class="payBtn" id="checkoutBtn">Checkout \u00b7 ${money(sub+fee)}</button>`;
}
if(has("cartFt")){
 $("cartFt").addEventListener("click",e=>{
  const zc=e.target.closest("[data-zone]");if(zc){DEL=zc.dataset.zone+"-"+delMode();store.set("pe_del",DEL);renderCart();return}
  const mc=e.target.closest("[data-mode]");if(mc){DEL=delZone()+"-"+mc.dataset.mode;store.set("pe_del",DEL);renderCart();return}
  if(e.target.id==="checkoutBtn")openCheckout();
 });
}
if(has("cartItems")){
 $("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-ci]");if(!b)return;const i=+b.dataset.ci,op=b.dataset.op;
  if(op==="+")cart[i].qty++;if(op==="-"){cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1)}if(op==="x")cart.splice(i,1);
  save();renderCart()});
}
function openCart(){if(!has("drawer"))return;$("drawer").classList.add("open");if(has("ovl"))$("ovl").classList.add("open")}
if(has("cartBtn")){$("cartBtn").onclick=()=>{renderCart();openCart()}}
function openSheet(id){if(has("ovl"))$("ovl").classList.add("open");$(id).classList.add("open")}
function closeAll(){document.querySelectorAll(".sheet.open,.drawer.open").forEach(x=>x.classList.remove("open"));if(has("np"))$("np").classList.remove("open");if(has("qv"))$("qv").classList.remove("open");if(has("ovl")&&!((has("qv"))&&$("qv").classList.contains("open")))$("ovl").classList.remove("open")}
if(has("drawerX"))$("drawerX").onclick=closeAll;
if(has("ovl")){$("ovl").onclick=closeAll;document.querySelectorAll(".sheet .grab").forEach(g=>g.onclick=closeAll)}
/* checkout */
function openCheckout(){
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),fee=delFee();
 const m=delMode(),z=delZone();
 const delLabel=m==="pickup"?("Pickup in Abraka"+(z!=="abraka"?" (someone collecting for you)":"")+" \u2014 FREE \ud83c\udfeb")
  :z==="warri"?"Delivery (Warri) \u2014 \u20a61,500 \ud83d\ude9a"
  :z==="other"?"Delivery (your city) \u2014 fee confirmed on chat \ud83d\udcac"
  :"Delivery (Abraka) \u2014 FREE \ud83d\ude9a";
 const feeLabel=(z==="other"&&m==="delivery")?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const totalLabel=(z==="other"&&m==="delivery")?"Total (before delivery)":"Total";
 $("checkoutBody").innerHTML=`
  <div class="form"><input id="fName" placeholder="Full name"><input id="fPhone" placeholder="Phone number (the line we call you on)">${m==="delivery"?'<input id="fAddr" placeholder="Delivery address">':""}</div>
  <div class="totRow"><span>Items</span><span>${cartCount()}</span></div>
  <div class="totRow"><span>Delivery</span><span>${feeLabel}</span></div>
  <div class="totRow big"><span>${totalLabel}</span><span>${money(sub+fee)}</span></div>
  ${z==="other"&&m==="delivery"?'<div class="payNote">\ud83d\udcac We\u2019ll confirm the delivery fee for your city on WhatsApp before payment.</div>':""}
  <div class="payNote">\ud83d\udcb3 Card payments (Paystack) go live at launch. For now, we confirm every order with you personally before payment \ud83d\udc9c</div>
  <button class="payBtn" id="placeBtn">Place order</button>`;
 $("drawer").classList.remove("open");openSheet("sheetCheckout");
 $("checkoutBody").addEventListener("click",function h(e){
  if(e.target.id!=="placeBtn")return;
  const name=$("fName").value.trim(),phone=$("fPhone").value.trim();
  const addr=m==="delivery"?($("fAddr")?$("fAddr").value.trim():""):"";
  if(!name||!phone||(m==="delivery"&&!addr)){toast(m==="pickup"?"Fill your name and phone first \ud83d\ude4f":"Fill your name, phone and address first \ud83d\ude4f");return}
  const id="PE-"+Math.random().toString(36).slice(2,8).toUpperCase();
  const total=sub+fee;
  orders.unshift({id,date:new Date().toLocaleDateString("en-NG",{day:"numeric",month:"short"}),total,items:cartCount(),name});
  save();cart=[];save();renderCart();
  const ship=m==="pickup"?"<b>Pickup \u00b7 Abraka</b><br>Ready for you today. Call <b>0906 057 3248</b> when you\u2019re on your way \ud83d\udc9c"
   :z==="warri"?"<b>Warri delivery</b><br>Expect your goodies within <b>2-3 working days</b>. We will message you the moment it is on its way."
   :z==="other"?"<b>Delivery to you</b><br>We will confirm your delivery day and fee on WhatsApp \ud83d\udcac"
   :"<b>Abraka delivery</b><br>Expect your goodies within <b>24 to 48 hours</b>. We will message you the moment it is on its way.";
  $("checkoutBody").innerHTML=`<div class="done"><div class="big">\ud83c\udf89</div><h4>Order placed!</h4><p>Order <b>${id}</b> \u00b7 ${money(total)}</p><div class="ride"><div class="road"></div><div class="car">\ud83d\udefb<span class="pf">Praise_El</span><span class="pf" style="animation-delay:.9s">Praise_El</span><span class="pf" style="animation-delay:1.8s">Praise_El</span></div></div><div class="shipNote">${ship}</div><p style="margin-top:12px;font-family:'Playfair Display',serif;font-style:italic;color:#5f2d86;font-size:.95rem">Thank you for trusting Praise_El, with love \ud83d\udc9c</p></div>`;
 });
}
/* wishlist page */
function wishCard(p){return `<div class="card" data-id="${p.id}">
  <div class="pimg"><img src="${p.img}" alt="${p.name}" loading="lazy">${badgeHtml(p)}
   <button class="heartBtn on" data-act="rm" aria-label="Remove from wishlist"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M12 21C7 16.5 3 13.3 3 9.2 3 6.3 5.2 4 8 4c1.6 0 3.1.8 4 2 1-1.2 2.4-2 4-2 2.8 0 5 2.3 5 5.2 0 4.1-4 7.3-9 11.8z"/></svg></button>
   <span class="spinHint">\u2194\ufe0f tap to spin 360\u00b0</span></div>
  <div class="cbody"><div class="priceRow"><span class="price">${money(p.price)}</span><span class="old">${money(p.old)}</span></div>
  <div class="pname">${p.name}</div>
  <div class="stars"><span class="st">\u2605</span> ${p.rate} <span style="font-weight:600">(${p.rev} reviews)</span></div>
  <button class="addBtn" data-act="add"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2 3h3l2.6 12.4a2 2 0 002 1.6h8.7a2 2 0 002-1.6L22 7H6"/></svg> Add to Cart</button></div>
 </div>`}
function renderWishPage(){
 const list=[...wish].map(id=>P.find(p=>p.id===id)).filter(Boolean);
 $("wishPage").innerHTML=list.length?list.map(wishCard).join(""):`<div class="emptyBig"><div class="big">\u2661</div><p>Nothing saved yet, beautiful.<br>Tap the \u2661 on anything you love \ud83d\udc9c</p><a class="seeAll" href="shop.html" style="text-decoration:none">Shop the collection</a></div>`;
}
if(has("wishPage")){
 renderWishPage();
 $("wishPage").addEventListener("click",e=>{const card=e.target.closest(".card");if(!card)return;const p=P.find(x=>x.id==card.dataset.id);const act=e.target.closest("[data-act]")?.dataset.act;
  if(act==="rm"){wish.delete(p.id);save();renderWishPage();if(has("wishBub"))$("wishBub").textContent=wish.size;toast("Removed from wishlist");return}
  if(act==="add"){addToCart(p,null,1,e.target.closest(".addBtn"));return}
  openQV(p);
 });
}
/* orders page */
function renderOrdersPage(){
 $("ordersPage").innerHTML=orders.length?orders.map(o=>`<div class="srow"><div class="si"><b>${o.id}</b><span>${o.date} \u00b7 ${o.items} item(s) \u00b7 ${money(o.total)} \u00b7 Card payments at launch</span></div><span class="mini ghost">Confirming</span></div>`).join(""):`<div class="emptyBig"><div class="big">\ud83d\udedd</div><p>No orders yet. Your first one is waiting to happen \ud83d\udc9c</p><a class="seeAll" href="shop.html" style="text-decoration:none">Start shopping</a></div>`;
}
if(has("ordersPage"))renderOrdersPage();
/* quick view + 360 spin */
function openQV(p){
 qvId=p.id;qvSize=null;qQty=1;$("qQty").textContent="1";
 $("qvCat").textContent=p.cat;$("qvName").textContent=p.name;
 $("qvPrice").innerHTML=money(p.price)+`<s>${money(p.old)}</s>`;$("qvDesc").textContent=p.desc;
 $("qvImgF").src=p.img;$("qvImgB").src=p.img;
 $("qvSizes").innerHTML=(p.cat==="Heels"?["37","38","39","40","41"]:p.cat==="Dresses"?["S","M","L","XL"]:["One size"]).map(s=>`<button class="size" data-size="${s}">${s}</button>`).join("");
 spinTo(0);$("qv").classList.add("open");if(has("ovl"))$("ovl").classList.add("open");document.body.style.overflow="hidden";
}
function closeQV(){$("qv").classList.remove("open");closeAll();document.body.style.overflow=""}
if(has("qv")){
 $("qvX").onclick=closeQV;
 $("qvSizes").addEventListener("click",e=>{const s=e.target.closest(".size");if(!s)return;document.querySelectorAll("#qvSizes .size").forEach(x=>x.classList.remove("on"));s.classList.add("on");qvSize=s.dataset.size});
 $("qMinus").onclick=()=>{if(qQty>1)qQty--;$("qQty").textContent=qQty};
 $("qPlus").onclick=()=>{qQty++;$("qQty").textContent=qQty};
 $("qAdd").onclick=e=>{const p=P.find(x=>x.id===qvId);addToCart(p,qvSize||"One size",qQty,e.target)};
 const spinEl=$("spin3d"),stage=$("stage");let rotY=0,dragging=false,startX=0,startRot=0;
 function spinTo(deg){rotY=deg;spinEl.style.transform=`rotateY(${deg}deg)`;$("degBadge").textContent=Math.round(((deg%360)+360)%360)+"\u00b0"}
 stage.addEventListener("dragstart",e=>e.preventDefault());
 stage.addEventListener("pointerdown",e=>{dragging=true;startX=e.clientX;startRot=rotY;spinEl.style.transition="none";stage.setPointerCapture(e.pointerId)});
 addEventListener("pointermove",e=>{if(!dragging)return;spinTo(startRot+(e.clientX-startX)*.55)},{passive:true});
 addEventListener("pointerup",()=>{if(!dragging)return;dragging=false;spinEl.style.transition="transform .6s cubic-bezier(.2,.8,.2,1)";
  const norm=((rotY%360)+360)%360;spinTo(norm>90&&norm<270?180:0)});
 addEventListener("keydown",e=>{if(e.key==="Escape")closeQV()});
}
/* hero carousel */
if(has("heroTrack")){
 let hIdx=0;const slides=4;
 $("heroDots").innerHTML=Array.from({length:slides},(_,i)=>`<span class="dot ${i?"":"on"}" data-i="${i}"></span>`).join("");
 function goSlide(i){hIdx=(i+slides)%slides;$("heroTrack").style.transform=`translateX(-${hIdx*100}%)`;document.querySelectorAll("#heroDots .dot").forEach((d,j)=>d.classList.toggle("on",j===hIdx))}
 $("heroDots").addEventListener("click",e=>{const d=e.target.closest(".dot");if(d){goSlide(+d.dataset.i);resetAuto()}});
 let auto=setInterval(()=>goSlide(hIdx+1),4500);
 function resetAuto(){clearInterval(auto);auto=setInterval(()=>goSlide(hIdx+1),4500)}
 let swx=null;$("hero").addEventListener("pointerdown",e=>{swx=e.clientX});
 $("hero").addEventListener("pointerup",e=>{if(swx===null)return;const dx=e.clientX-swx;swx=null;if(Math.abs(dx)>50){goSlide(hIdx+(dx<0?1:-1));resetAuto()}});
}
/* marquee */
if(has("marqIn")){
 const M=["\ud83d\udc9c Free delivery in Abraka","\ud83d\ude9a Warri delivery \u20a61,500","\ud83d\udd52 Friday 8pm drop","\ud83d\udcac Order on WhatsApp","\ud83d\udd2e See it on you \u2014 coming soon","\u271d\ufe0f Faith-filled fashion"];
 $("marqIn").innerHTML=(M.join("<span>\u00b7</span>")+"<span>\u00b7</span>").repeat(2);
}
/* reviews */
if(has("revRow")){
 let revs=store.get("pe_revs",[]);let revRate=5;
 const R=[{n:"Blessing A. \u00b7 Abraka",t:"The wrap dress fits like it was sewn on me. Delivered same day, everything so smooth \ud83e\udd79",s:5},{n:"Kemi \u00b7 Warri",t:"She caught the vibe exactly. My glow-up budget finally has a plug \ud83d\udc9c",s:5},{n:"Ada \u00b7 Asaba",t:"Ordered Friday night, wore it to church Sunday. Everyone asked where \ud83d\ude0c",s:5},{n:"Tobi \u00b7 Benin",t:"The heels survived a whole wedding. Comfortable AND fine. 10/10",s:5}];
 function drawStars(){document.querySelectorAll("#starPick .stp").forEach((x,i)=>x.classList.toggle("on",i<revRate))}
 $("starPick").innerHTML=[1,2,3,4,5].map(i=>`<span class="stp${i<=revRate?" on":""}" data-s="${i}">\u2605</span>`).join("");
 $("starPick").addEventListener("click",e=>{const st=e.target.closest(".stp");if(!st)return;revRate=+st.dataset.s;drawStars()});
 function renderRevs(){const all=[...revs.map(r=>({n:r.n,t:r.t,s:r.s})),...R];$("revRow").innerHTML=all.map(r=>`<div class="rev"><div class="rstars">${"\u2605".repeat(r.s||5)}</div><b>${r.n}</b>${r.t}</div>`).join("")}
 $("revForm").addEventListener("submit",e=>{e.preventDefault();const n=$("revName").value.trim(),t=$("revText").value.trim();if(!n||!t){toast("Add your name and a few words \ud83d\ude4f");return}revs.unshift({n,t,s:revRate});store.set("pe_revs",revs);$("revName").value="";$("revText").value="";revRate=5;drawStars();renderRevs();toast("Thank you for the love \ud83d\udc9c")});
 renderRevs();
}
/* sparkles */
let lastSp=0;addEventListener("pointermove",e=>{const t=Date.now();if(t-lastSp<70)return;lastSp=t;
 const s=document.createElement("div");s.className="spark";s.style.left=e.clientX+"px";s.style.top=e.clientY+"px";
 document.body.appendChild(s);setTimeout(()=>s.remove(),700)},{passive:true});
document.addEventListener("dblclick",e=>e.preventDefault(),{passive:false});
/* init */
if(has("wishBub"))$("wishBub").textContent=wish.size;
renderCart();
