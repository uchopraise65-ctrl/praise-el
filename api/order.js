// Praise_El order intake: every checkout POSTs here; the order is saved to data/orders.json (server-side token, never in the browser)
const REPO="uchopraise65-ctrl/praise-el",BR="main";
let hits={};
function safeJson(s){try{return JSON.parse(s)}catch(e){return null}}
module.exports = async function handler(req,res){
 if(req.method!=="POST"){res.status(405).json({error:"POST only"});return}
 const src=(req.headers.origin||"")+" "+(req.headers.referer||"");
 if(!/praise-el-store\.vercel\.app/.test(src)){res.status(403).json({error:"bad origin"});return}
 const ip=(req.headers["x-forwarded-for"]||"x").split(",")[0].trim();
 const now=Date.now();hits[ip]=(hits[ip]||[]).filter(t=>now-t<60000);
 if(hits[ip].length>=8){res.status(429).json({error:"too many"});return}
 hits[ip].push(now);
 const b=typeof req.body==="string"?safeJson(req.body):req.body;
 const ord=b&&b.order;
 if(!ord||!ord.id||!ord.name||!ord.phone||!(Number(ord.total)>=0)){res.status(400).json({error:"bad order"});return}
 const token=process.env.GH_TOKEN;
 if(!token){res.status(500).json({error:"not configured"});return}
 try{
  const g=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/orders.json?ref="+BR,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"}});
  let orders=[],sha=null;
  if(g.ok){const j=await g.json();sha=j.sha;try{const d=JSON.parse(Buffer.from(j.content,"base64").toString("utf8"));orders=d.orders||[]}catch(e){}}
  orders.push({id:String(ord.id).slice(0,32),ts:Date.now(),date:String(ord.date||"").slice(0,40),total:Number(ord.total)||0,items:Number(ord.items)||1,name:String(ord.name).slice(0,60),phone:String(ord.phone).slice(0,20),loc:String(ord.loc||"").slice(0,200),promo:String(ord.promo||"").slice(0,20),pay:"unpaid",src:"web"});
  if(orders.length>500)orders=orders.slice(-500);
  const body={message:"New order "+ord.id,branch:BR,content:Buffer.from(JSON.stringify({v:1,orders},null,1),"utf8").toString("base64")};
  if(sha)body.sha=sha;
  const put=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/orders.json",{method:"PUT",headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},body:JSON.stringify(body)});
  if(!put.ok){res.status(502).json({error:"save failed"});return}
  res.status(200).json({ok:true});
 }catch(e){res.status(502).json({error:"save failed"})}
}
