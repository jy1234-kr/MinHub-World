const roomsEl=document.querySelector("#rooms");
const noticeEl=document.querySelector("#notice");
const form=document.querySelector("#create-form");
const refreshButton=document.querySelector("#refresh");
const modeLabel=mode=>mode==="creative"?"CREATIVE":"SURVIVAL";
const escapeText=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,options={}){const response=await fetch(path,{credentials:"same-origin",...options});const data=await response.json().catch(()=>({error:"서버 응답을 읽을 수 없습니다."}));if(!response.ok)throw new Error(data.error||"요청에 실패했습니다.");return data;}
function roomCard(room){
 const article=document.createElement("article");article.className="room";
 article.innerHTML=`<div class="room-top"><span>WORLD / ${modeLabel(room.mode)}</span><span>OPEN</span></div><h3>${escapeText(room.name)}</h3><p>${room.serverAddress?escapeText(room.serverAddress):"서버 주소 미등록 · 서버 호스트 필요"}</p><div class="room-code"><span>${escapeText(room.id)}</span><span>JOIN CODE</span></div><div class="room-actions"><button data-copy="${escapeText(room.id)}">코드 복사</button><button data-detail="${escapeText(room.id)}">상세 정보</button></div>`;
 article.querySelector("[data-copy]").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(room.id);noticeEl.textContent="참가 코드를 복사했습니다: "+room.id;}catch{noticeEl.textContent="참가 코드: "+room.id;}});
 article.querySelector("[data-detail]").addEventListener("click",()=>location.href="/game/?room="+encodeURIComponent(room.id));
 return article;
}
async function loadRooms(){noticeEl.textContent="월드 목록을 불러오는 중…";refreshButton.disabled=true;try{const data=await api("/api/rooms");roomsEl.replaceChildren();if(!data.rooms.length){const empty=document.createElement("div");empty.className="empty";empty.textContent="등록된 월드가 없습니다. 첫 월드를 등록하세요.";roomsEl.append(empty);noticeEl.textContent="0 WORLDS";}else{data.rooms.forEach(room=>roomsEl.append(roomCard(room)));noticeEl.textContent=data.rooms.length+" WORLDS · 최근 등록순";}}catch(error){noticeEl.textContent=error.message;}finally{refreshButton.disabled=false;}}
form.addEventListener("submit",async event=>{event.preventDefault();const submit=form.querySelector("button[type=submit]");submit.disabled=true;noticeEl.textContent="월드를 등록하는 중…";const formData=new FormData(form);try{const data=await api("/api/rooms",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:formData.get("name"),serverAddress:formData.get("serverAddress"),mode:formData.get("mode")})});form.reset();await loadRooms();noticeEl.textContent="월드가 등록되었습니다. 참가 코드: "+data.room.id;}catch(error){noticeEl.textContent=error.message;}finally{submit.disabled=false;}});
refreshButton.addEventListener("click",loadRooms);
loadRooms();