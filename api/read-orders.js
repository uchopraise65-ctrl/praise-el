// Praise_El order read: the admin page polls this for instant new-order alerts.
// Orders live in the public repo's data/orders.json, so this exposes nothing new;
// it just gives the admin page a fast, reliable same-origin read.
const REPO="uchopraise65-ctrl/praise-el",BR="main";
let hits={};
module.exports = async function handler(req,res){
 if(req.method!=="GET"){res.status(405).json({error:"GET only"});return}
 const src=(req.headers.origin||"")+" "+(req.headers.referer||"");
 if(!/praise-el-store\.vercel\.app/.test(src)){res.status(403).json({error:"bad origin"});return}
 const ip=(req.headers["x-forwarded-for"]||"x").split(",")[0].trim();
 const now=Date.now();hits[ip]=(hits[ip]||[]).filter(t=>now-t<60000);
 if(hits[ip].length>=30){res.status(429).json({error:"too many"});return}
 hits[ip].push(now);
 const token=process.env.GH_TOKEN;
 if(!token){res.status(500).json({error:"not configured"});return}
 try{
  const g=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/orders.json?ref="+BR,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},cache:"no-store"});
  if(!g.ok){res.status(502).json({error:"read "+g.status});return}
  const j=await g.json();
  const data=JSON.parse(Buffer.from(j.content.replace(/\s/g,""),"base64").toString("utf8"));
  res.setHeader("Cache-Control","no-store");
  res.status(200).json({ok:true,data:data});
 }catch(e){res.status(502).json({error:"read failed"})}
}
