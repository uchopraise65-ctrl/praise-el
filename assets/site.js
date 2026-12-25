/* Praise_El app - shared across pages (v2 multi-page) */
const $=id=>document.getElementById(id);
const has=id=>!!document.getElementById(id);
const money=n=>{const v=Number(n);return "\u20a6"+(isFinite(v)?v:0).toLocaleString("en-NG")};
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
/* live catalog, discounts + fees — edited in the admin page (admin.html); the values above are the fallback */
let CATD=null;
try{const x=new XMLHttpRequest();x.open("GET","data/catalog.json?v="+Date.now(),false);x.send(null);if(x.status===200)CATD=JSON.parse(x.responseText)}catch(e){}
if(CATD&&Array.isArray(CATD.products)&&CATD.products.length){P.length=0;CATD.products.forEach(p=>{if(p&&p.id!=null&&p.name)P.push(Object.assign({},p,{price:Number(p.price)||0,old:Number(p.old)||p.price||0}))})}
if(CATD&&Array.isArray(CATD.cats)&&CATD.cats.length){CATS.length=0;CATD.cats.forEach(c=>{if(c&&c[0])CATS.push(c)})}
const DISCOUNTS={};(CATD&&Array.isArray(CATD.discounts)?CATD.discounts:[]).forEach(d=>{if(d&&d.active&&d.code)DISCOUNTS[String(d.code).toUpperCase()]=d});
let PROMO=null;
function coPromoDisc(sub){if(!PROMO)return 0;const d=DISCOUNTS[PROMO];if(!d)return 0;return Math.max(0,Math.round(d.kind==="pct"?sub*d.value/100:Math.min(d.value||0,sub)))}

const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cart=store.get("pe_cart",[]);
if(!Array.isArray(cart))cart=[];
cart=cart.filter(c=>c&&c.id!=null&&c.name).map(c=>({id:c.id,name:String(c.name),img:c.img||"assets/dress.jpg",price:Number(c.price)||0,size:c.size||"One size",qty:Math.max(1,Math.round(Number(c.qty)||1))}));
let _w=store.get("pe_wish",[]);if(!Array.isArray(_w))_w=[];
let wish=new Set(_w);
let orders=store.get("pe_orders",[]);if(!Array.isArray(orders))orders=[];
let curCat="All",curQ="",qQty=1,qvId=null,qvSize=null;
/* location (checkout) */
const NG_STATES={"Abia":["Umuahia","Aba","Ohafia","Bende","Isuikwuato","Arochukwu"],"Adamawa":["Yola","Mubi","Jimeta","Numan","Ganye"],"Akwa Ibom":["Uyo","Eket","Ikot Ekpene","Oron","Abak"],"Anambra":["Awka","Onitsha","Nnewi","Ekwulobia","Ihiala"],"Bauchi":["Bauchi","Azare","Misau","Jama'are","Ningi"],"Bayelsa":["Yenagoa","Amassoma","Ogbia","Nembe","Ekeremor"],"Benue":["Makurdi","Otukpo","Gboko","Katsina-Ala","Vandeikya"],"Borno":["Maiduguri","Biu","Bama","Gwoza","Chibok"],"Cross River":["Calabar","Ugep","Ogoja","Ikom","Obudu"],"Delta":["Warri","Asaba","Sapele","Ughelli","Ozoro","Agbor","Kwale","Oleh","Burutu"],"Ebonyi":["Abakaliki","Afikpo","Onueke","Ezzamgbo","Ishieke"],"Edo":["Benin City","Auchi","Ekpoma","Uromi","Irrua","Uzebba"],"Ekiti":["Ado Ekiti","Ikere Ekiti","Ikole","Oye Ekiti","Emure"],"Enugu":["Enugu","Nsukka","Agbani","Awgu","Udi"],"FCT (Abuja)":["Abuja","Kubwa","Gwagwalada","Nyanya","Karu","Bwari","Lugbe","Zuba"],"Gombe":["Gombe","Kaltungo","Billiri","Dukku","Bajoga"],"Imo":["Owerri","Orlu","Okigwe","Nkwerre","Mbaise"],"Jigawa":["Dutse","Hadejia","Kazaure","Gumel","Ringim"],"Kaduna":["Kaduna","Zaria","Kafanchan","Kagoro","Makarfi"],"Kano":["Kano","Wudil","Gwarzo","Rano","Kumbotso"],"Katsina":["Katsina","Daura","Funtua","Malumfashi","Zango"],"Kebbi":["Birnin Kebbi","Argungu","Yauri","Zuru","Jega"],"Kogi":["Lokoja","Okene","Kabba","Idah","Ankpa"],"Kwara":["Ilorin","Offa","Omu-Aran","Patigi","Jebba"],"Lagos":["Ikeja","Lekki","Victoria Island","Ikoyi","Yaba","Surulere","Ikorodu","Badagry","Epe","Ajah","Agege","Alimosho","Apapa","Festac","Gbagada","Magodo","Mushin","Ojo","Oshodi","Shomolu"],"Nasarawa":["Lafia","Keffi","Nasarawa","Akwanga","Karu"],"Niger":["Minna","Bida","Suleja","Kontagora","Lapai"],"Ogun":["Abeokuta","Ijebu Ode","Sagamu","Ota","Ilaro","Ijebu Igbo"],"Ondo":["Akure","Ondo City","Owo","Okitipupa","Ikare"],"Osun":["Osogbo","Ile-Ife","Ilesa","Iwo","Ikirun"],"Oyo":["Ibadan","Ogbomosho","Oyo","Iseyin","Saki"],"Plateau":["Jos","Bukuru","Barkin Ladi","Pankshin","Langtang"],"Rivers":["Port Harcourt","Bonny","Buguma","Okrika","Eleme","Omoku"],"Sokoto":["Sokoto","Tambuwal","Wamakko","Illela","Gwadabawa"],"Taraba":["Jalingo","Wukari","Takum","Serti","Bali"],"Yobe":["Damaturu","Potiskum","Gashua","Nguru","Geidam"],"Zamfara":["Gusau","Kaura Namoda","Talata Mafara","Anka","Maru"]};
let LOC=store.get("pe_loc2",null);
if(!LOC){LOC={area:"",mode:"",state:"",town:"",otown:"",addr:""};store.set("pe_loc2",LOC)}
/* DELIVERY FEES — Praise's price list. One line per place: "State>Town": price in naira.
   Whole state at one price: "State>*": price. Add a line here and the fee shows automatically at checkout.
   Abraka (pickup and delivery) is always free. */
const DELIVERY_FEES={
 "Abraka":0,
 "Delta>Warri":1500,
 /* TEST fees below \u2014 replace these five with the real prices when ready */
 "Delta>Asaba":1000,
 "Lagos>Ikeja":2500,
 "Lagos>Lekki":3000,
 "Edo>Benin City":2000,
 "Ogun>*":2000
};
try{const x=new XMLHttpRequest();x.open("GET","data/fees.json?v="+Date.now(),false);x.send(null);if(x.status===200){const F=JSON.parse(x.responseText).fees||{};for(const k in F)DELIVERY_FEES[k]=F[k]}}catch(e){}


function pkAllowed(){return !(typeof CONTENT!=="undefined"&&CONTENT&&CONTENT.pickup&&CONTENT.pickup.on===false)}
function modeRowHtml(){
 if(LOC.mode==="pickup"&&!pkAllowed())LOC.mode="delivery";
 const pk=pkAllowed();
 return `<div class="modeRow">${pk?`<button class="mchip ${LOC.mode==="pickup"?"on":""}" data-mode="pickup">\ud83c\udfeb Pickup</button>`:""}<button class="mchip ${LOC.mode!=="pickup"?"on":""}" data-mode="delivery">\ud83d\ude9a Delivery</button></div>`;
}

function locFee(){
 const a=(LOC.addr||"").trim();
 if(LOC.area==="abraka"){
  if(LOC.mode==="pickup")return 0;
  return a?(DELIVERY_FEES["Abraka"]!=null?DELIVERY_FEES["Abraka"]:0):null;
 }
 if(LOC.area!=="outside"||!a)return null;
 const t=LOC.town==="__other"?(LOC.otown||""):LOC.town;
 if(!t)return null;
 if(DELIVERY_FEES[LOC.state+">"+t]!=null)return DELIVERY_FEES[LOC.state+">"+t];
 if(DELIVERY_FEES[LOC.state+">*"]!=null)return DELIVERY_FEES[LOC.state+">*"];
 return null;
}
/* what the fee row says while the location is still being filled in */
function feeHint(){
 if(!LOC.area)return "";
 if(LOC.area==="abraka")return !LOC.mode?"Pickup or delivery? \u261d\ufe0f":LOC.mode==="delivery"&&!(LOC.addr||"").trim()?"Type your address \u261d\ufe0f":"";
 if(!LOC.state)return "Pick a state \u261d\ufe0f";
 if(!LOC.town||(LOC.town==="__other"&&!(LOC.otown||"").trim()))return "Pick your town \u261d\ufe0f";
 if(!(LOC.addr||"").trim())return "Type your address \u261d\ufe0f";
 return "";
}
function locTown(){return LOC.town==="__other"?(LOC.otown||"your area"):LOC.town}
function locLabel(){if(LOC.area==="abraka")return LOC.mode==="pickup"?"Pickup \u00b7 Abraka \ud83c\udfeb":"Delivery \u00b7 Abraka \ud83d\ude9a";
 const t=locTown();return "Delivery \u00b7 "+t+(LOC.state?", "+LOC.state:"")+" \ud83d\ude9a"}
function save(){store.set("pe_cart",cart);store.set("pe_wish",[...wish]);store.set("pe_orders",orders)}
function toast(m){if(!has("toast"))return;const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2200)}
function bump(el){if(!el)return;el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}
const NICE_MSGS=["Great choice, you have great taste","You have such great taste"];
function nicePop(){if(!has("nice"))return;const n=$("nice");$("niceTxt").textContent=NICE_MSGS[Math.floor(Math.random()*NICE_MSGS.length)]+" \u00b7 Added to cart \u2713";n.classList.add("show");clearTimeout(n._h);n._h=setTimeout(()=>n.classList.remove("show"),3200)}

/* editable page content — hero, perks, FAQ, marquee, notifications, footer, socials (admin Page tab) */
let CONTENT=null;
try{const x=new XMLHttpRequest();x.open("GET","data/content.json?v="+Date.now(),false);x.send(null);if(x.status===200)CONTENT=JSON.parse(x.responseText)}catch(e){}
function escH(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
const esc=s=>escH(s)
const PERK_ICONS={truck:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8h13v9H1zM14 11h4l3 3v3h-7"/><circle cx="6" cy="19" r="1.7"/><circle cx="17.5" cy="19" r="1.7"/></svg>',
 shield:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3.5V11c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V5.5z"/><path d="M9 12l2 2 4-4"/></svg>',
 gift:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M5 9c-1.5-3 1-5 3-4s4 4 4 4 2-3 4-4 4.5 1 3 4"/></svg>',
 headset:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 8 0 0116 0"/><rect x="2" y="13" width="4" height="6" rx="2"/><rect x="18" y="13" width="4" height="6" rx="2"/><path d="M20 19a4 4 0 01-4 3h-2"/></svg>'};
function renderHero(){
 if(!(CONTENT&&Array.isArray(CONTENT.hero)&&CONTENT.hero.length)||!has("heroTrack"))return;
 const sv='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
 $("heroTrack").innerHTML=CONTENT.hero.map(s=>`<div class="slide"><div class="im"><img src="${escH(s.img)}" alt=""></div><div class="shade"></div><div class="txt"><span class="pill">${escH(s.pill)}</span><h2 class="${s.script?"script":""}">${escH(s.title)}</h2><p class="sub">${escH(s.sub)}</p><a class="cta" href="shop.html">${escH(s.cta||"Shop now")} ${sv}</a></div></div>`).join("");
}
function renderPerks(){
 const w=document.querySelector(".perks");if(!(CONTENT&&Array.isArray(CONTENT.perks)&&CONTENT.perks.length)||!w)return;
 w.innerHTML=CONTENT.perks.map(p=>`<div class="perk"><span class="ic">${PERK_ICONS[p.icon]||PERK_ICONS.truck}</span><b>${p.t}</b><span>${escH(p.sub)}</span></div>`).join("");
}
function renderJoin(){
 const j=document.querySelector(".join");if(!(CONTENT&&CONTENT.join)||!j)return;
 const b=j.querySelector(".jt b"),s=j.querySelector(".jt span"),a=j.querySelector("a.cta");
 if(b)b.innerHTML=escH(CONTENT.join.title);if(s)s.innerHTML=escH(CONTENT.join.sub);
 if(a){a.childNodes[0]&&(a.childNodes[0].textContent=escH(CONTENT.join.btn||"Join Now")+" ");a.href=CONTENT.join.link||a.href}
}
function renderFaith(){
 const f=document.querySelector(".faith");if(!(CONTENT&&CONTENT.faith)||!f)return;
 const x=f.querySelector(".fx"),v=f.querySelector(".fv");
 if(x)x.textContent=CONTENT.faith.text||"";if(v)v.textContent=CONTENT.faith.verse||"";
}
function renderFaq(){
 const w=document.querySelector(".faqWrap");if(!(CONTENT&&Array.isArray(CONTENT.faq))||!w)return;
 w.innerHTML=CONTENT.faq.map(f=>`<details class="fq"><summary>${escH(f.q)}</summary><p>${escH(f.a)}</p></details>`).join("");
}
function renderCount(){
 const c=document.querySelector(".countStrip");if(!(CONTENT&&CONTENT.count)||!c)return;
 const a=c.querySelector("span"),b=c.querySelector(".tm");
 if(a)a.textContent=CONTENT.count.main||"";if(b)b.textContent=CONTENT.count.sub||"";
}
function renderNotifs(){
 const np=$("np");if(!(CONTENT&&Array.isArray(CONTENT.notifs))||!np)return;
 np.innerHTML=CONTENT.notifs.map(n=>`<div class="ni"><span class="d"></span><span>${n.b?"<b>"+escH(n.b)+"</b> ":""}${escH(n.t)}</span></div>`).join("");
}
function renderRevNote(){if(!(CONTENT&&CONTENT.revNote))return;const n=document.querySelector(".revNote");if(n)n.textContent=CONTENT.revNote}
function renderFooter(){
 if(!CONTENT)return;const f=document.querySelector("footer");if(!f)return;
 if(CONTENT.footer&&CONTENT.footer.tagline){const p=f.querySelector("p");if(p)p.textContent=CONTENT.footer.tagline}
 if(CONTENT.footer&&CONTENT.footer.note){const n=f.querySelector(".note");if(n)n.textContent=CONTENT.footer.note}
 const s=CONTENT.socials,row=f.querySelector(".socialRow");
 if(s&&row)row.innerHTML=`<a href="${escH(s.ig)}" target="_blank" rel="noopener">Instagram</a> · <a href="${escH(s.tiktok)}" target="_blank" rel="noopener">TikTok</a> · <a href="${escH(s.group)}" target="_blank" rel="noopener">WhatsApp Community</a> · <a href="${escH(s.wa)}" target="_blank" rel="noopener">WhatsApp us</a>`;
}
[renderHero,renderPerks,renderJoin,renderFaith,renderFaq,renderCount,renderNotifs,renderRevNote,renderFooter].forEach(f=>{try{f()}catch(e){console.warn(e)}});
/* theme */
if(has("themeBtn")){
 if(store.get("pe_dark",false))document.body.classList.add("dark");
 $("themeIc").textContent=document.body.classList.contains("dark")?"\u2600\ufe0f":"\ud83c\udf19";
 $("themeBtn").onclick=()=>{document.body.classList.toggle("dark");const d=document.body.classList.contains("dark");store.set("pe_dark",d);$("themeIc").textContent=d?"\u2600\ufe0f":"\ud83c\udf19";toast(d?"Dark mode on \ud83c\udf19":"Light mode on \u2600\ufe0f")};
}
/* bell + notifications */
if(has("bellBtn")){
 if(has("np")&&has("bellBub")){
 const N_TOTAL=document.querySelectorAll("#np .ni").length;
 const drawBell=()=>{const u=Math.max(0,N_TOTAL-(store.get("pe_notifSeen",0)));$("bellBub").textContent=u>0?u:"";$("bellBub").style.display=u>0?"":"none"};
 drawBell();
 if(has("bellBtn"))$("bellBtn").onclick=e=>{e.stopPropagation();const opening=!$("np").classList.contains("open");$("np").classList.toggle("open");if(opening){store.set("pe_notifSeen",N_TOTAL);drawBell()}};
}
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
function addToCart(p,size,qty,btn){if(!p)return;cart.push({id:p.id,name:p.name,img:p.img,price:p.price,size:size||"One size",qty:qty||1});save();try{renderCart()}catch(e){}bump(has("cartBub")?$("cartBub"):null);
 if(btn){btn.classList.add("did");btn.innerHTML="\u2713 Added to cart";setTimeout(()=>{btn.classList.remove("did");btn.innerHTML="Add to Cart \ud83d\uded2"},1500)}
 nicePop()}
function cartCount(){return cart.reduce((a,c)=>a+c.qty,0)}
function renderCart(){
 if(has("cartBub"))$("cartBub").textContent=cartCount();
 if(!has("cartItems")||!has("cartFt"))return;
 if(!cart.length){$("cartItems").innerHTML=`<p class="empty">Your cart is waiting for its first beauty.<br>The collection is right there \ud83d\udc9c</p>`;$("cartFt").innerHTML="";return}
 $("cartItems").innerHTML=cart.map((c,i)=>`<div class="srow"><img src="${c.img}" alt=""><div class="si"><b>${c.name}</b><span>${c.size} \u00b7 ${money(c.price)}</span>
  <div style="display:flex;gap:8px;align-items:center;margin-top:5px"><button class="mini ghost" data-ci="${i}" data-op="-">\u2212</button><b style="font-size:.8rem">${c.qty}</b><button class="mini ghost" data-ci="${i}" data-op="+">+</button>
  <button class="mini ghost" data-ci="${i}" data-op="x" style="margin-left:auto">Remove</button></div></div></div>`).join("");
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0);
 const fee=locFee();
 const hint=feeHint();
 const feeLabel=hint?hint:fee==null?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const totalLabel=fee==null?"Total (before delivery)":"Total";
 const total=fee==null?sub:sub+fee;
 const stateOpts=Object.keys(NG_STATES).map(s=>`<option value="${s}" ${LOC.state===s?"selected":""}>${s}</option>`).join("");
 const townOpts=LOC.state&&NG_STATES[LOC.state]?NG_STATES[LOC.state].map(t=>`<option value="${t}" ${LOC.town===t?"selected":""}>${t}</option>`).join(""):"";
 let extra="";
 if(LOC.area==="abraka"&&LOC.mode==="pickup"){extra=pickupSpotHtml()}
 if(LOC.area==="outside"){extra=`<div class="payNote">\ud83d\ude9a Outside Abraka is delivery only \u2014 we bring it to your address.</div>`}
 $("cartFt").innerHTML=`
  <div class="zoneRow">
   <button class="zchip ${LOC.area==="abraka"?"on":""}" data-area="abraka">\ud83c\udfe0 Abraka</button>
   <button class="zchip ${LOC.area==="outside"?"on":""}" data-area="outside">\ud83c\udf0d Outside Abraka</button>
   <button class="zchip" data-area="global">\ud83c\udf10 Global</button>
  </div>
  ${LOC.area==="outside"?`
   <div class="selRow"><select id="selState"><option value="">Choose your state</option>${stateOpts}</select></div>
   <div class="selRow"><select id="selTown" ${LOC.state?"":"disabled"}><option value="">${LOC.state?"Choose town / city":"Pick a state first"}</option>${townOpts}<option value="__other" ${LOC.town==="__other"?"selected":""}>Other (I'll type it)</option></select></div>
   ${LOC.town==="__other"?`<div class="selRow"><input id="selOtown" placeholder="Type your town or city" value="${LOC.otown||""}"></div>`:""}
   <div class="selRow"><input id="selAddr" placeholder="Type your full delivery address" value="${LOC.addr||""}"></div>
  `:LOC.area==="abraka"?`
   ${modeRowHtml()}
   ${LOC.mode==="delivery"?`<div class="selRow"><input id="selAddr" placeholder="Type your delivery address in Abraka" value="${LOC.addr||""}"></div>`:""}
  `:`<div class="payNote">\u261d\ufe0f Tap where you are to continue \ud83d\udc9c</div>`}
  ${extra}
  <div class="totRow"><span>Subtotal</span><span id="subVal">${money(sub)}</span></div>
  <div class="totRow"><span>Delivery</span><span id="feeVal">${feeLabel}</span></div>
  <div class="totRow big"><span id="totLab">${totalLabel}</span><span id="totVal">${money(total)}</span></div>
  <button class="payBtn" id="checkoutBtn">${fee==null?"Checkout \u00b7 "+money(sub)+" + delivery":"Checkout \u00b7 "+money(total)}</button>`;
}
if(has("cartFt")){
 $("cartFt").addEventListener("click",e=>{
  const a=e.target.closest("[data-area]");
  if(a){const v=a.dataset.area;if(v==="global"){toast("Global delivery is coming soon \ud83d\udcab");return}LOC.area=v;store.set("pe_loc2",LOC);renderCart();return}
  const m=e.target.closest("[data-mode]");
  if(m){LOC.mode=m.dataset.mode;store.set("pe_loc2",LOC);renderCart();return}
  if(e.target.id==="checkoutBtn"){location.href="checkout.html";return}
 });
 $("cartFt").addEventListener("change",e=>{
  if(e.target.id==="selState"){LOC.state=e.target.value;LOC.town="";LOC.otown="";store.set("pe_loc2",LOC);renderCart()}
  else if(e.target.id==="selTown"){LOC.town=e.target.value;store.set("pe_loc2",LOC);renderCart()}
  else if(e.target.id==="selOtown"){LOC.otown=e.target.value.trim();store.set("pe_loc2",LOC)}
 });
 function updateFeeRow(){
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0);
 const fee=locFee(),hint=feeHint();
 const feeLabel=hint?hint:fee==null?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const totalLabel=fee==null?"Total (before delivery)":"Total";
 const total=fee==null?sub:sub+fee;
 const fv=$("feeVal");if(fv)fv.textContent=feeLabel;
 const sv=$("subVal");if(sv)sv.textContent=money(sub);
 const tl=$("totLab");if(tl)tl.textContent=totalLabel;
 const tv=$("totVal");if(tv)tv.textContent=money(total);
 const cb=$("checkoutBtn");if(cb)cb.textContent=fee==null?"Checkout \u00b7 "+money(sub)+" + delivery":"Checkout \u00b7 "+money(total);
}
$("cartFt").addEventListener("input",e=>{if(e.target.id==="selAddr"){LOC.addr=e.target.value;store.set("pe_loc2",LOC);updateFeeRow()}else if(e.target.id==="selOtown"){LOC.otown=e.target.value.trim();store.set("pe_loc2",LOC);updateFeeRow()}});
}
if(has("cartItems")){
 $("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-ci]");if(!b)return;const i=+b.dataset.ci,op=b.dataset.op;
  if(op==="+")cart[i].qty++;if(op==="-"){cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1)}if(op==="x")cart.splice(i,1);
  save();renderCart()});
}
function openCart(){if(!has("drawer"))return;$("drawer").classList.add("open");if(has("ovl"))$("ovl").classList.add("open")}
function cartTap(){try{renderCart()}catch(e){}openCart()}
if(has("cartBtn")){$("cartBtn").onclick=cartTap}
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("#cartBtn")))return;cartTap()},true);
function openSheet(id){if(has("ovl"))$("ovl").classList.add("open");$(id).classList.add("open")}
function closeAll(){document.querySelectorAll(".sheet.open,.drawer.open").forEach(x=>x.classList.remove("open"));if(has("np"))$("np").classList.remove("open");if(has("qv"))$("qv").classList.remove("open");if(has("ovl")&&!((has("qv"))&&$("qv").classList.contains("open")))$("ovl").classList.remove("open")}
if(has("drawerX"))$("drawerX").onclick=closeAll;
if(has("ovl")){$("ovl").onclick=e=>{if(e.target.closest("#drawer")||e.target.closest(".sheet")||e.target.closest("#qv"))return;closeAll()};document.querySelectorAll(".sheet .grab").forEach(g=>g.onclick=closeAll)}
/* keep panels open: clicks inside the drawer, a sheet or the quick view must never close them */
if(has("drawer"))$("drawer").addEventListener("click",e=>e.stopPropagation());
document.querySelectorAll(".sheet").forEach(s=>s.addEventListener("click",e=>e.stopPropagation()));
if(has("qv"))$("qv").addEventListener("click",e=>e.stopPropagation());
/* checkout */
function openCheckout(){
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),fee=locFee();
 if(!LOC.area){toast("Tap where you are first \ud83d\ude4f");return}
 const pickup=LOC.area==="abraka"&&LOC.mode==="pickup";
 if(LOC.area==="outside"&&(!LOC.state||!LOC.town||(LOC.town==="__other"&&!LOC.otown))){toast("Pick your state and town first \ud83d\ude4f");return}
 if(!pickup&&!(LOC.addr||"").trim()){toast("Type your delivery address first \ud83d\ude4f");return}
 const feeLabel=fee==null?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const totalLabel=fee==null?"Total (before delivery)":"Total";
 const total=fee==null?sub:sub+fee;
 const feeNote=fee==null?`<div class="payNote">\ud83d\udcac We\u2019ll confirm the delivery fee for ${locTown()} on WhatsApp before payment.</div>`:"";
 $("checkoutBody").innerHTML=`
  <div class="locSum">\ud83d\udccd ${locLabel()}</div>
  ${pickup?"":`<div class="addrLine">\ud83c\udfe0 ${LOC.addr}</div>`}
  <div class="form"><input id="fName" placeholder="Full name"><input id="fPhone" placeholder="Phone number (the line we call you on)"></div>
  <div class="totRow"><span>Items</span><span>${cartCount()}</span></div>
  <div class="totRow"><span>Delivery</span><span>${feeLabel}</span></div>
  <div class="totRow big"><span>${totalLabel}</span><span>${money(total)}</span></div>
  ${feeNote}
  <div class="payNote">\ud83d\udcb3 Card payments (Paystack) go live at launch. For now, we confirm every order with you personally before payment \ud83d\udc9c</div>
  <button class="payBtn" id="placeBtn">Place order</button>`;
 $("drawer").classList.remove("open");openSheet("sheetCheckout");
 $("checkoutBody").addEventListener("click",function h(e){
  if(e.target.id!=="placeBtn")return;
  const name=$("fName").value.trim(),phone=$("fPhone").value.trim();
  const addr=pickup?"":LOC.addr;
  if(!name||!phone||(addr===""&&!pickup)){toast(pickup?"Fill your name and phone first \ud83d\ude4f":"Fill your name, phone and address first \ud83d\ude4f");return}
  const id="PE-"+Math.random().toString(36).slice(2,8).toUpperCase();
  const id="PE-"+Math.random().toString(36).slice(2,8).toUpperCase();
  const oitems=cart.map(c=>c.qty+"\u00d7 "+c.name+(c.size&&c.size!=="One size"?" ("+c.size+")":"")+" \u2014 "+money(c.price*c.qty));
  orders.unshift({id,date:new Date().toLocaleDateString("en-NG",{day:"numeric",month:"short"}),ts:Date.now(),total,items:cartCount(),name,phone,loc:locLabel()+(addr&&!pickup?" · "+addr:""),pay:"unpaid",src:"web"});
  save();
  try{fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order:orders[0]})}).catch(()=>{})}catch(e){}
  const waTxt="\u2728 NEW ORDER \u00b7 Praise_El \ud83d\udc9c\nOrder "+id+"\nName: "+name+"\nPhone: "+phone+"\n\nItems:\n"+oitems.map(x=>"\u2022 "+x).join("\n")+"\n\n"+(pickup?"Delivery: Pickup (Abraka)":"Delivery: "+locLabel()+(addr?" · "+addr:""))+"\nTotal: "+money(total)+(fee==null?" (delivery fee confirmed on chat)":"");
  const waUrl="https://wa.me/2349060573248?text="+encodeURIComponent(waTxt);
  cart=[];save();renderCart();
  const ship=shipNoteHtml(pickup);
  $("checkoutBody").innerHTML=`<div class="done"><div class="big">\ud83c\udf89</div><h4>Order placed!</h4><p>Order <b>${id}</b> \u00b7 ${money(total)}</p><div class="ride"><div class="road"></div><div class="car">\ud83d\udefb<span class="pf">Praise_El</span><span class="pf" style="animation-delay:.9s">Praise_El</span><span class="pf" style="animation-delay:1.8s">Praise_El</span></div></div><div class="shipNote">${ship}</div><p style="margin-top:12px;font-family:'Playfair Display',serif;font-style:italic;color:#5f2d86;font-size:.95rem">Thank you for trusting Praise_El, with love \ud83d\udc9c</p><a class="payBtn" style="text-decoration:none;display:block;text-align:center;margin-top:14px" href="${waUrl}" target="_blank" rel="noopener">Send order on WhatsApp \ud83d\udcac</a><div class="payNote">One tap sends your order straight to Praise_El on WhatsApp for confirmation \ud83d\udc9c</div></div>`;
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
/* checkout page — the real checkout lives here, not over the home page */
function shipNoteHtml(pickup){
 return pickup?"<b>Pickup \u00b7 Abraka</b><br>\ud83d\udccd "+esc(pkWhere())+"<br>Ready for you today. Call <b>0906 057 3248</b> when you\u2019re on your way \ud83d\udc9c"
  :LOC.area==="abraka"?"<b>Abraka delivery</b><br>Expect your goodies within <b>24 to 48 hours</b>. We will message you the moment it is on its way."
  :LOC.town==="Warri"?"<b>Warri delivery</b><br>Expect your goodies within <b>2-3 working days</b>. We will message you the moment it is on its way."
  :`<b>Delivery to ${locTown()}${LOC.state?", "+LOC.state:""}</b><br>We will confirm your delivery day and fee on WhatsApp \ud83d\udcac`;
}
function pkWhere(){const P=(typeof CONTENT!=="undefined"&&CONTENT&&CONTENT.pickup)||{};return P.address&&P.address.trim()?P.address.trim():"Abraka, Delta State"}
function pickupSpotHtml(){return `<div class="pickCard"><b>Pickup spot \ud83d\udccd</b> \u00b7 ${esc(pkWhere())}<br>\ud83d\udcf8 <b>Screenshot this location</b>, then call <a href="tel:+2349060573248"><b>0906 057 3248</b></a> (the WhatsApp line) when you get there.</div>`}
function coUpdateTotals(){
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),fee=locFee(),hint=feeHint();
 const feeLabel=hint?hint:fee==null?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const fv=$("cFeeVal");if(fv)fv.textContent=feeLabel;
 const disc=coPromoDisc(sub);
 const dr=$("cDiscRow");if(dr)dr.style.display=disc?"":"none";
 const dl=$("cDiscLab");if(dl)dl.textContent="Discount"+(PROMO?" \u00b7 "+PROMO:"");
 const dv=$("cDiscVal");if(dv)dv.textContent="-"+money(disc);
 const tl=$("cTotLab");if(tl)tl.textContent=fee==null?"Total (before delivery)":"Total";
 const tv=$("cTotVal");if(tv)tv.textContent=money((fee==null?sub:sub+fee)-disc);
}
function renderCheckoutPage(){
 const el=$("checkoutPage");if(!el)return;
 if(!cart.length){el.innerHTML=`<div class="emptyBig"><div class="big">\ud83d\udedd</div><p>Your cart is empty, beautiful.</p><a class="seeAll" href="shop.html" style="text-decoration:none">Start shopping</a></div>`;return}
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),fee=locFee(),hint=feeHint();
 const feeLabel=hint?hint:fee==null?"Confirmed on chat \ud83d\udcac":(fee?money(fee):"FREE");
 const total=fee==null?sub:sub+fee;
 const stateOpts=Object.keys(NG_STATES).map(s=>`<option value="${s}" ${LOC.state===s?"selected":""}>${s}</option>`).join("");
 const townOpts=LOC.state&&NG_STATES[LOC.state]?NG_STATES[LOC.state].map(t=>`<option value="${t}" ${LOC.town===t?"selected":""}>${t}</option>`).join(""):"";
 el.innerHTML=`
  <div class="coHead"><h3>Checkout \ud83d\udecd</h3><span>${cartCount()} item(s) \u00b7 ${money(sub)}</span></div>
  <div class="coCard"><b>\ud83d\udccd Where are you?</b>
   <div class="zoneRow">
    <button class="zchip ${LOC.area==="abraka"?"on":""}" data-area="abraka">\ud83c\udfe0 Abraka</button>
    <button class="zchip ${LOC.area==="outside"?"on":""}" data-area="outside">\ud83c\udf0d Outside Abraka</button>
    <button class="zchip" data-area="global">\ud83c\udf10 Global</button>
   </div>
   ${LOC.area==="outside"?`
    <div class="selRow"><select id="cState"><option value="">Choose your state</option>${stateOpts}</select></div>
    <div class="selRow"><select id="cTown" ${LOC.state?"":"disabled"}><option value="">${LOC.state?"Choose town / city":"Pick a state first"}</option>${townOpts}<option value="__other" ${LOC.town==="__other"?"selected":""}>Other (I'll type it)</option></select></div>
    ${LOC.town==="__other"?`<div class="selRow"><input id="cOtown" placeholder="Type your town or city" value="${LOC.otown||""}"></div>`:""}
    <div class="selRow"><input id="cAddr" placeholder="Type your full delivery address" value="${LOC.addr||""}"></div>
   `:LOC.area==="abraka"?`
    ${modeRowHtml()}
    ${LOC.mode==="delivery"?`<div class="selRow"><input id="cAddr" placeholder="Type your delivery address in Abraka" value="${LOC.addr||""}"></div>`:""}
    ${LOC.mode==="pickup"?pickupSpotHtml():""}
   `:`<div class="payNote">\u261d\ufe0f Tap where you are to continue \ud83d\udc9c</div>`}
  </div>
  <div class="coCard"><b>\ud83e\uddef Your details</b>
   <div class="selRow"><input id="cName" placeholder="Full name" value="${(CINFO.name||"").replace(/"/g,"&quot;")}"></div>
   <div class="selRow"><input id="cPhone" placeholder="Phone number (the line we call you on)" value="${(CINFO.phone||"").replace(/"/g,"&quot;")}"></div>
  </div>
  <div class="coCard">
   <div class="totRow"><span>Items</span><span>${cartCount()}</span></div>
   <div class="totRow"><span>Delivery</span><span id="cFeeVal">${feeLabel}</span></div>
   <div class="totRow big"><span id="cTotLab">${fee==null?"Total (before delivery)":"Total"}</span><span id="cTotVal">${money(total)}</span></div>
   <div class="totRow" id="cDiscRow" style="display:none"><span id="cDiscLab">Discount</span><span id="cDiscVal"></span></div>
   <div class="promoRow"><input id="cPromo" placeholder="Discount code" value="${PROMO||""}" autocomplete="off"><button class="mini ghost" id="cPromoBtn">Apply</button></div>
   ${fee==null&&LOC.area?`<div class="payNote">\ud83d\udcac We\u2019ll confirm the delivery fee for ${locTown()} on WhatsApp before payment.</div>`:""}
   <div class="payNote">\ud83d\udcb3 Card payments (Paystack) go live at launch. For now, we confirm every order with you personally before payment \ud83d\udc9c</div>
   <button class="payBtn" id="cPlace">Place order</button>
  </div>`;
}
function placeOrderPage(){
 if(!cart.length)return;
 const sub=cart.reduce((a,c)=>a+c.price*c.qty,0),fee=locFee();
 if(!LOC.area){toast("Tap where you are first \ud83d\ude4f");return}
 const pickup=LOC.area==="abraka"&&LOC.mode==="pickup";
 if(LOC.area==="outside"&&(!LOC.state||!LOC.town||(LOC.town==="__other"&&!LOC.otown))){toast("Pick your state and town first \ud83d\ude4f");return}
 if(!pickup&&!(LOC.addr||"").trim()){toast("Type your delivery address first \ud83d\ude4f");return}
 const name=(CINFO.name||"").trim(),phone=(CINFO.phone||"").trim();
 if(!name||!phone){toast("Fill your name and phone first \ud83d\ude4f");return}
 const disc=coPromoDisc(sub);let total=(fee==null?sub:sub+fee)-disc;
 const id="PE-"+Math.random().toString(36).slice(2,8).toUpperCase();
 const oitems=cart.map(c=>c.qty+"\u00d7 "+c.name+(c.size&&c.size!=="One size"?" ("+c.size+")":"")+" \u2014 "+money(c.price*c.qty));
 orders.unshift({id,date:new Date().toLocaleDateString("en-NG",{day:"numeric",month:"short"}),ts:Date.now(),total,items:cartCount(),name,phone,loc:locLabel()+(!pickup&&LOC.addr?" \u00b7 "+LOC.addr:""),promo:PROMO||null,pay:"unpaid",src:"web"});
 save();
 const waTxt="\u2728 NEW ORDER \u00b7 Praise_El \ud83d\udc9c\nOrder "+id+"\nName: "+name+"\nPhone: "+phone+(PROMO?"\nCode: "+PROMO:"")+"\n\nItems:\n"+oitems.map(x=>"\u2022 "+x).join("\n")+"\n\n"+(pickup?"Delivery: Pickup (Abraka)":"Delivery: "+locLabel()+(!pickup&&LOC.addr?" \u00b7 "+LOC.addr:""))+"\nTotal: "+money(total)+(fee==null?" (delivery fee confirmed on chat)":"");
 const waUrl="https://wa.me/2349060573248?text="+encodeURIComponent(waTxt);
 try{fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order:orders[0]})}).catch(()=>{})}catch(e){}
 cart=[];save();renderCart();
 const ship=shipNoteHtml(pickup);
 $("checkoutPage").innerHTML=`<div class="done"><div class="big">\ud83c\udf89</div><h4>Order placed!</h4><p>Order <b>${id}</b> \u00b7 ${money(total)}</p><div class="ride"><div class="road"></div><div class="car">\ud83d\udefb<span class="pf">Praise_El</span><span class="pf" style="animation-delay:.9s">Praise_El</span><span class="pf" style="animation-delay:1.8s">Praise_El</span></div></div><div class="shipNote">${ship}</div><p style="margin-top:12px;font-family:'Playfair Display',serif;font-style:italic;color:#5f2d86;font-size:.95rem">Thank you for trusting Praise_El, with love \ud83d\udc9c</p><div class="doneBtns"><a class="payBtn" style="text-decoration:none;display:block;text-align:center" href="${waUrl}" target="_blank" rel="noopener">Send order on WhatsApp \ud83d\udcac</a>${(CONTENT&&CONTENT.paystack)?`<a class="payBtn" style="text-decoration:none;display:block;text-align:center" href="${escH(CONTENT.paystack)}" target="_blank" rel="noopener">Pay now \ud83d\udcb3</a>`:""}<a class="payBtn" style="text-decoration:none;display:block;text-align:center" href="shop.html">Keep shopping</a><a class="mini ghost" style="text-decoration:none" href="orders.html">View my orders</a></div></div>`;
}
let CINFO=store.get("pe_cinfo",{name:"",phone:""});
if(has("checkoutPage")){
 renderCheckoutPage();
 const cp=$("checkoutPage");
 cp.addEventListener("click",e=>{
  const z=e.target.closest("[data-area]");
  if(z){const v=z.dataset.area;if(v==="global"){toast("Global delivery is coming soon \ud83d\udcab");return}LOC.area=v;if(v==="abraka"&&!LOC.mode)LOC.mode="";store.set("pe_loc2",LOC);renderCheckoutPage();renderCart();return}
  const m=e.target.closest("[data-mode]");
  if(m){LOC.mode=m.dataset.mode;store.set("pe_loc2",LOC);renderCheckoutPage();renderCart();return}
  if(e.target.id==="cPromoBtn"){const v=$("cPromo").value.trim().toUpperCase();if(!v){toast("Type a code first \ud83d\udc9c");return}if(!DISCOUNTS[v]){toast("That code isn\u2019t live yet \ud83d\udc9c");return}PROMO=v;coUpdateTotals();toast("Code "+v+" applied \ud83c\udf89");return}
  if(e.target.id==="cPlace")placeOrderPage();
 });
 cp.addEventListener("change",e=>{
  if(e.target.id==="cState"){LOC.state=e.target.value;LOC.town="";LOC.otown="";store.set("pe_loc2",LOC);renderCheckoutPage();renderCart()}
  else if(e.target.id==="cTown"){LOC.town=e.target.value;store.set("pe_loc2",LOC);renderCheckoutPage();renderCart()}
 });
 cp.addEventListener("input",e=>{
  if(e.target.id==="cAddr"){LOC.addr=e.target.value;store.set("pe_loc2",LOC);coUpdateTotals()}
  else if(e.target.id==="cOtown"){LOC.otown=e.target.value.trim();store.set("pe_loc2",LOC);coUpdateTotals()}
  else if(e.target.id==="cName"){CINFO.name=e.target.value;store.set("pe_cinfo",CINFO)}
  else if(e.target.id==="cPhone"){CINFO.phone=e.target.value;store.set("pe_cinfo",CINFO)}
 });
 if(has("cartItems"))$("cartItems").addEventListener("click",()=>setTimeout(coUpdateTotals,0));
 if(has("cartFt"))$("cartFt").addEventListener("input",()=>setTimeout(coUpdateTotals,0));
}
/* quick view + 360 spin */
function openQV(p){if(!p)return;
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
 const M=(CONTENT&&CONTENT.marq&&CONTENT.marq.length)?CONTENT.marq:["\ud83d\udc9c Free delivery in Abraka","\ud83d\ude9a Warri delivery \u20a61,500","\ud83d\udd52 Friday 8pm drop","\ud83d\udcac Order on WhatsApp","\ud83d\udd2e See it on you \u2014 coming soon","\u271d\ufe0f Faith-filled fashion"];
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
try{renderCart()}catch(e){console.warn(e)}
