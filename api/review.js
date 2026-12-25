// Praise_El reviews: customer reviews POST here and are saved to data/reviews.json (server-side token, never in the browser)
const REPO="uchopraise65-ctrl/praise-el",BR="main";
let hits={};
function safeJson(s){try{return JSON.parse(s)}catch(e){return null}}
module.exports = async function handler(req,res){
 if(req.method!=="POST"){res.status(405).json({error:"POST only"});return}
 const src=(req.headers.origin||"")+" "+(req.headers.referer||"");
 if(!/praise-el-store\.vercel\.app/.test(src)){res.status(403).json({error:"bad origin"});return}
 const ip=(req.headers["x-forwarded-for"]||"x").split(",")[0].trim();
 const now=Date.now();hits[ip]=(hits[ip]||[]).filter(t=>now-t<60000);
 if(hits[ip].length>=5){res.status(429).json({error:"too many"});return}
 hits[ip].push(now);
 const b=typeof req.body==="string"?safeJson(req.body):req.body;
 const rv=b&&b.rev;
 if(!rv||!rv.n||!rv.t||!(Number(rv.s)>=1&&Number(rv.s)<=5)){res.status(400).json({error:"bad review"});return}
 const token=process.env.GH_TOKEN;
 if(!token){res.status(500).json({error:"not configured"});return}
 try{
  const g=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/reviews.json?ref="+BR,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"}});
  let revs=[],sha=null;
  if(g.ok){const j=await g.json();sha=j.sha;try{const d=JSON.parse(Buffer.from(j.content,"base64").toString("utf8"));revs=d.revs||[]}catch(e){}}
  revs.unshift({n:String(rv.n).slice(0,24),t:String(rv.t).slice(0,180),s:Math.max(1,Math.min(5,Math.round(Number(rv.s)||5))),ts:Date.now()});
  if(revs.length>200)revs=revs.slice(0,200);
  const body={message:"New review",branch:BR,content:Buffer.from(JSON.stringify({v:1,revs},null,1),"utf8").toString("base64")};
  if(sha)body.sha=sha;
  const put=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/reviews.json",{method:"PUT",headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},body:JSON.stringify(body)});
  if(!put.ok){res.status(502).json({error:"save failed"});return}
  res.status(200).json({ok:true});
 }catch(e){res.status(502).json({error:"save failed"})}
}
