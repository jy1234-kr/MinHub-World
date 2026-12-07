const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const enc=new TextEncoder();
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(value))),b=>b.toString(16).padStart(2,"0")).join("");
const readCookie=request=>(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("mh_world_owner="))?.slice(15)||"";
const setCookie=value=>`mh_world_owner=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
const clearCookie="mh_world_owner=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
export async function onRequest({request,env}) {
 if(!env.DB)return json({error:"데이터베이스 연결 오류"},503);
 if(request.method==="POST"){
  const body=await request.json().catch(()=>null),code=String(body?.code||"");
  if(!/^[a-f0-9]{64}$/.test(code))return json({error:"인증 코드 형식이 올바르지 않습니다."},400);
  const upstream=await fetch("https://minhub2.mintube.workers.dev/api/sso/minecraft/consume",{method:"POST",headers:{"content-type":"application/json","origin":"https://minhub-world.pages.dev"},body:JSON.stringify({code})});
  const result=await upstream.json().catch(()=>({}));
  if(!upstream.ok||!result.user)return json({error:result.error||"인증 코드가 만료되었거나 이미 사용되었습니다."},upstream.status||401);
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join(""),now=Date.now(),user=result.user;
  await env.DB.prepare("INSERT INTO world_sessions (token_hash,user_id,username,nickname,expires_at,created_at) VALUES (?,?,?,?,?,?)").bind(await hash(token),String(user.id),String(user.username),String(user.nickname),now+30*86400000,now).run();
  return json({ok:true,user:{id:String(user.id),username:user.username,nickname:user.nickname}},200,{"set-cookie":setCookie(token)});
 }
 return json({error:"지원하지 않는 요청입니다."},405,{allow:"POST"});
}
