// Praise_El admin publish: the admin page sends edited files here; the server-side
// GitHub token (never pasted by anyone, never in the browser) commits them, and
// Vercel redeploys in about a minute. Guarded by the admin PIN.
const REPO="uchopraise65-ctrl/praise-el",BR="main";
const PIN_FALLBACK="7c795ed9";
let hits={};
function safeJson(s){try{return JSON.parse(s)}catch(e){return null}}
module.exports = async function handler(req,res){
 if(req.method!=="POST"&&req.method!=="GET"){res.status(405).json({error:"method"});return}
 const src=(req.headers.origin||"")+" "+(req.headers.referer||"");
 if(!/praise-el-store\.vercel\.app/.test(src)){res.status(403).json({error:"bad origin"});return}
 const pin=String(req.headers["x-pe-pin"]||"").toLowerCase();
 const want=String(process.env.PE_ADMIN_PIN_HASH||PIN_FALLBACK).toLowerCase();
 if(!pin||pin!==want){res.status(403).json({error:"wrong admin PIN"});return}
 const token=process.env.GH_TOKEN;
 if(!token){res.status(500).json({error:"not configured"});return}
 const H={Authorization:"Bearer "+token,Accept:"application/vnd.github+json"};
 try{
  if(req.method==="GET"){
   const u=new URL(req.url,"http://x");
   const f=u.searchParams.get("file")||"";
   if(!/^data\/[a-z]+\.json$/.test(f)){res.status(400).json({error:"bad file"});return}
   const g=await fetch("https://api.github.com/repos/"+REPO+"/contents/"+f+"?ref="+BR,{headers:H});
   if(!g.ok){res.status(g.status).json({error:"read "+g.status});return}
   const j=await g.json();
   const data=JSON.parse(Buffer.from(j.content.replace(/\s/g,""),"base64").toString("utf8"));
   res.status(200).json({ok:true,data:data});
   return;
  }
  const b=typeof req.body==="string"?safeJson(req.body):req.body;
  if(!b){res.status(400).json({error:"bad body"});return}
  const now=Date.now();const ip=(req.headers["x-forwarded-for"]||"x").split(",")[0].trim();
  hits[ip]=(hits[ip]||[]).filter(t=>now-t<60000);
  if(hits[ip].length>=6){res.status(429).json({error:"too many"});return}
  hits[ip].push(now);
  const when=new Date().toISOString().slice(0,16).replace("T"," ");
  if(Array.isArray(b.ordersDone)&&b.ordersDone.length){
   const g=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/orders.json?ref="+BR,{headers:H});
   if(!g.ok)throw new Error("read "+g.status);
   const j=await g.json();
   const data=JSON.parse(Buffer.from(j.content.replace(/\s/g,""),"base64").toString("utf8"));
   let changed=false;
   for(const id of b.ordersDone){const it=((data&&data.orders)||[]).find(x=>x.id===id);if(it&&!it.done){it.done=true;changed=true}}
   if(changed){
    const put=await fetch("https://api.github.com/repos/"+REPO+"/contents/data/orders.json",{method:"PUT",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({message:(b.message||"Order fulfilled")+" \u00b7 "+when,branch:BR,content:Buffer.from(JSON.stringify({v:1,orders:data.orders},null,1),"utf8").toString("base64"),sha:j.sha})});
    if(!put.ok)throw new Error("save "+put.status);
   }
   res.status(200).json({ok:true});
   return;
  }
  const entries=[];
  const okPath=p=>typeof p==="string"&&/^(data\/(catalog|fees|content)\.json|assets\/up-[a-z0-9]+\.jpg)$/.test(p);
  if(b.files)for(const p of Object.keys(b.files)){if(!okPath(p)||typeof b.files[p]!=="string"||b.files[p].length>400000){res.status(400).json({error:"bad file "+p});return}entries.push([p,Buffer.from(b.files[p],"utf8").toString("base64")])}
  if(Array.isArray(b.assets))for(const a of b.assets){if(!a||!okPath(a.name)||typeof a.b64!=="string"||a.b64.length>2000000){res.status(400).json({error:"bad asset"});return}entries.push([a.name,a.b64])}
  if(!entries.length){res.status(400).json({error:"nothing to publish"});return}
  const ref=await fetch("https://api.github.com/repos/"+REPO+"/git/ref/heads/"+BR,{headers:H});
  if(!ref.ok)throw new Error("ref "+ref.status);
  const baseSha=(await ref.json()).object.sha;
  const tree=[];
  for(const [p,content] of entries){
   const blob=await fetch("https://api.github.com/repos/"+REPO+"/git/blobs",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({content,encoding:"base64"})});
   if(!blob.ok)throw new Error("blob "+blob.status);
   tree.push({path:p,mode:"100644",type:"blob",sha:(await blob.json()).sha});
  }
  const bc=await fetch("https://api.github.com/repos/"+REPO+"/git/commits/"+baseSha,{headers:H});
  if(!bc.ok)throw new Error("commit "+bc.status);
  const baseTree=(await bc.json()).tree.sha;
  const nt=await fetch("https://api.github.com/repos/"+REPO+"/git/trees",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({base_tree:baseTree,tree})});
  if(!nt.ok)throw new Error("tree "+nt.status);
  const treeSha=(await nt.json()).sha;
  const cm=await fetch("https://api.github.com/repos/"+REPO+"/git/commits",{method:"POST",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({message:(b.message||"Admin publish")+" \u00b7 "+when,tree:treeSha,parents:[baseSha]})});
  if(!cm.ok)throw new Error("commit "+cm.status);
  const commitSha=(await cm.json()).sha;
  const up=await fetch("https://api.github.com/repos/"+REPO+"/git/refs/heads/"+BR,{method:"PATCH",headers:{...H,"Content-Type":"application/json"},body:JSON.stringify({sha:commitSha})});
  if(!up.ok)throw new Error("push "+up.status);
  res.status(200).json({ok:true,commit:commitSha});
 }catch(e){res.status(500).json({error:String((e&&e.message)||e)})}
};
