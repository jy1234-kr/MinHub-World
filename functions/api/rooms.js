const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const encoder=new TextEncoder();
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))),b=>b.toString(16).padStart(2,"0")).join("");
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
const readCookie=request=>(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("mh_world_owner="))?.slice(15)||"";
async function getUser(request,env){const token=readCookie(request);if(!token)return null;return env.DB.prepare("SELECT user_id AS id,username,nickname FROM world_sessions WHERE token_hash=? AND expires_at>?").bind(await hash(token),Date.now()).first();}
export async function onRequest({request,env}){
 if(!env.DB)return json({error:"데이터베이스 연결이 설정되지 않았습니다."},503);
 const url=new URL(request.url),now=Date.now();
 if(request.method==="GET"){
  const id=(url.searchParams.get("id")||"").toUpperCase();
  if(id){const room=await env.DB.prepare("SELECT id,name,join_code AS joinCode,connection_type AS connectionType,mode,owner_username AS owner,owner_user_id AS ownerUserId,created_at AS createdAt FROM rooms WHERE id=?").bind(id).first();if(!room)return json({error:"월드를 찾을 수 없습니다."},404);const account=await getUser(request,env);const {ownerUserId,...publicRoom}=room;return json({room:{...publicRoom,isOwner:!!account&&String(account.id)===String(ownerUserId)}});}
  const result=await env.DB.prepare("SELECT id,name,join_code AS joinCode,connection_type AS connectionType,mode,owner_username AS owner,created_at AS createdAt FROM rooms WHERE join_code IS NOT NULL ORDER BY created_at DESC LIMIT 100").all();
  return json({rooms:result.results||[]});
 }
 if(request.method==="POST"){
  const user=await getUser(request,env);if(!user)return json({error:"월드 등록은 MinHub 로그인 후 이용할 수 있습니다.",loginRequired:true},401);
  const body=await request.json().catch(()=>null);if(!body||typeof body!=="object")return json({error:"요청 형식이 올바르지 않습니다."},400);
  const name=String(body.name||"").trim().replace(/\s+/g," ").slice(0,32),joinCode=String(body.joinCode||randomCode()).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12),mode=body.mode==="creative"?"creative":"survival";
  if(name.length<2)return json({error:"월드 이름은 2자 이상 입력하세요."},400);
  if(!/^[A-Z0-9]{4,12}$/.test(joinCode))return json({error:"초대 코드는 4~12자 영문·숫자로 입력하세요."},400);
  const ip=request.headers.get("CF-Connecting-IP")||"unknown",limitKey=await hash(ip);
  const limit=await env.DB.prepare("SELECT count,window_start FROM room_rate_limits WHERE key=?").bind(limitKey).first();
  if(limit&&now-limit.window_start<86400000&&limit.count>=10)return json({error:"하루 월드 등록 한도(10회)에 도달했습니다."},429);
  if(!limit||now-limit.window_start>=86400000)await env.DB.prepare("INSERT INTO room_rate_limits(key,count,window_start) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=1,window_start=excluded.window_start").bind(limitKey,now).run();
  else await env.DB.prepare("UPDATE room_rate_limits SET count=count+1 WHERE key=?").bind(limitKey).run();
  const owner=readCookie(request),ownerHash=await hash(owner);let id;
  for(let attempt=0;attempt<5;attempt++){const candidate=randomCode();try{await env.DB.prepare("INSERT INTO rooms(id,name,server_address,mode,created_at,updated_at,owner_hash,owner_user_id,owner_username,connection_type,join_code) VALUES(?,?,NULL,?,?,?,?,?,?,?,?)").bind(candidate,name,mode,now,now,ownerHash,String(user.id),user.username,"shared_world",joinCode).run();id=candidate;break;}catch(error){if(attempt===4)throw error;}}
  return json({ok:true,room:{id,name,joinCode,connectionType:"shared_world",mode,owner:user.username,createdAt:now}},201);
 }
 if(request.method==="DELETE"){
  const body=await request.json().catch(()=>null),id=String(body?.id||"").toUpperCase(),owner=readCookie(request);
  if(!/^[A-F0-9]{10}$/.test(id)||!owner||!(await getUser(request,env)))return json({error:"삭제 권한이 없습니다."},403);
  const result=await env.DB.prepare("DELETE FROM rooms WHERE id=? AND owner_hash=?").bind(id,await hash(owner)).run();
  return result.meta?.changes?json({ok:true}):json({error:"월드를 찾을 수 없거나 소유자가 아닙니다."},404);
 }
 return json({error:"지원하지 않는 요청입니다."},405,{allow:"GET,POST,DELETE"});
}