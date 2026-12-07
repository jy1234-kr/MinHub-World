let currentUser=null;
const roomsEl=document.querySelector("#rooms"),noticeEl=document.querySelector("#notice"),form=document.querySelector("#create-form"),refreshButton=document.querySelector("#refresh");
const accountStatus=document.querySelector("#account-status"),accountLink=document.querySelector("#account-link"),logoutButton=document.querySelector("#logout");
const modeLabel=mode=>mode==="creative"?"CREATIVE":"SURVIVAL";
const escapeText=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,options={}){const response=await fetch(path,{credentials:"same-origin",...options});const data=await response.json().catch(()=>({error:"서버 응답을 읽을 수 없습니다."}));if(!response.ok){const error=new Error(data.error||"요청에 실패했습니다.");error.status=response.status;error.data=data;throw error;}return data;}
async function syncAccount(){
 try{const data=await api("/api/auth/me");currentUser=data.user||null;}
 catch{currentUser=null;}
 accountStatus.textContent=currentUser?currentUser.nickname+" 로그인됨":"로그인 필요";
 accountLink.textContent=currentUser?"MinHub 계정 전환":"MinHub 로그인";
 logoutButton.hidden=!currentUser;
}
async function exchangeSso(){
 const params=new URLSearchParams(location.search),code=params.get("sso");
 if(!code)return;
 history.replaceState(null,"",location.pathname+location.hash);
 noticeEl.textContent="MinHub 계정을 확인하는 중…";
 try{const data=await api("/api/auth/exchange",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code})});currentUser=data.user;noticeEl.textContent=currentUser.nickname+" 계정으로 로그인되었습니다.";}
 catch(error){noticeEl.textContent="MinHub 인증 실패: "+error.message+" · 로그인 버튼을 눌러 다시 인증하세요.";}
}
function roomCard(room){
 const article=document.createElement("article");article.className="room";
 article.innerHTML=`<div class="room-top"><span>WORLD / ${modeLabel(room.mode)}</span><span>OPEN</span></div><h3>${escapeText(room.name)}</h3><p>${room.serverAddress?escapeText(room.serverAddress):"서버 주소 미등록 · 서버 호스트 필요"}</p><p>OWNER / ${escapeText(room.owner||"MinHub 사용자")}</p><div class="room-code"><span>${escapeText(room.id)}</span><span>JOIN CODE</span></div><div class="room-actions"><button data-copy="${escapeText(room.id)}">코드 복사</button><button data-detail="${escapeText(room.id)}">상세 정보</button>${currentUser&&currentUser.username===room.owner?'<button data-delete="'+escapeText(room.id)+'">삭제</button>':""}</div>`;
 article.querySelector("[data-copy]").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(room.id);noticeEl.textContent="참가 코드를 복사했습니다: "+room.id;}catch{noticeEl.textContent="참가 코드: "+room.id;}});
 article.querySelector("[data-detail]").addEventListener("click",()=>location.href="/game/?room="+encodeURIComponent(room.id));
 const del=article.querySelector("[data-delete]");if(del)del.addEventListener("click",async()=>{if(!confirm("이 월드를 목록에서 삭제할까요?"))return;try{await api("/api/rooms",{method:"DELETE",headers:{"content-type":"application/json"},body:JSON.stringify({id:room.id})});noticeEl.textContent="월드를 삭제했습니다.";loadRooms();}catch(error){noticeEl.textContent=error.message;}});
 return article;
}
async function loadRooms(){
 noticeEl.textContent="월드 목록을 불러오는 중…";refreshButton.disabled=true;
 try{const data=await api("/api/rooms");roomsEl.replaceChildren();if(!data.rooms.length){const empty=document.createElement("div");empty.className="empty";empty.textContent="등록된 월드가 없습니다. 첫 월드를 등록하세요.";roomsEl.append(empty);noticeEl.textContent="0 WORLDS";}else{data.rooms.forEach(room=>roomsEl.append(roomCard(room)));noticeEl.textContent=data.rooms.length+" WORLDS · 최근 등록순";}}
 catch(error){noticeEl.textContent=error.message;}finally{refreshButton.disabled=false;}
}
form.addEventListener("submit",async event=>{
 event.preventDefault();if(!currentUser){noticeEl.textContent="월드 등록 전 MinHub 로그인이 필요합니다. 상단의 MinHub 로그인 버튼을 누르세요.";return;}
 const submit=form.querySelector("button[type=submit]");submit.disabled=true;noticeEl.textContent="월드를 등록하는 중…";const formData=new FormData(form);
 try{const data=await api("/api/rooms",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:formData.get("name"),serverAddress:formData.get("serverAddress"),mode:formData.get("mode")})});form.reset();await loadRooms();noticeEl.textContent="월드가 등록되었습니다. 참가 코드: "+data.room.id;}
 catch(error){noticeEl.textContent=error.message;if(error.status===401)accountLink.focus();}
 finally{submit.disabled=false;}
});
refreshButton.addEventListener("click",loadRooms);
logoutButton.addEventListener("click",async()=>{try{await api("/api/auth/logout",{method:"POST"});currentUser=null;await syncAccount();await loadRooms();noticeEl.textContent="로그아웃되었습니다.";}catch(error){noticeEl.textContent=error.message;}});
(async()=>{await exchangeSso();await syncAccount();await loadRooms();})();
