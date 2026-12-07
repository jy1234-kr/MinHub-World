const API = "";
const roomsEl = document.querySelector("#rooms");
const noticeEl = document.querySelector("#notice");
const roomNameEl = document.querySelector("#room-name");

async function loadRooms(){
  noticeEl.textContent = "월드 목록을 불러오는 중…";
  try{
    const response = await fetch(API + "/api/rooms");
    if(!response.ok) throw new Error("API 응답 오류");
    const data = await response.json();
    roomsEl.replaceChildren();
    if(!data.rooms?.length){ noticeEl.textContent = "아직 열린 월드가 없습니다. 첫 월드를 만들어 보세요."; return; }
    noticeEl.textContent = "현재 열린 월드";
    for(const room of data.rooms){
      const card = document.createElement("article"); card.className = "room";
      const title = document.createElement("h3"); title.textContent = room.name;
      const info = document.createElement("p"); info.textContent = "참가 코드: " + room.id;
      const join = document.createElement("button"); join.textContent = "참가 정보 보기";
      join.addEventListener("click",()=>alert("월드 코드: "+room.id+"\n게임 클라이언트 연결은 다음 개발 단계에서 추가됩니다."));
      card.append(title,info,join); roomsEl.append(card);
    }
  }catch(e){ noticeEl.textContent = "월드 API에 연결할 수 없습니다. Cloudflare Worker 배포 여부를 확인하세요."; }
}
document.querySelector("#refresh").addEventListener("click",loadRooms);
document.querySelector("#create-room").addEventListener("click",async()=>{
  const name = roomNameEl.value.trim();
  if(!name){noticeEl.textContent="월드 이름을 입력하세요.";return;}
  try{
    const response = await fetch("/api/rooms",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name})});
    const data = await response.json();
    if(!response.ok) throw new Error(data.error || "생성 실패");
    roomNameEl.value=""; await loadRooms();
    noticeEl.textContent = "월드를 만들었습니다. 참가 코드: "+data.room.id;
  }catch(e){noticeEl.textContent="월드 생성 실패: "+e.message;}
});
document.querySelector("#login-link").addEventListener("click",e=>{
  e.preventDefault();
  alert("MinHub 계정 SSO 연결은 MinHub 인증 서버의 공식 코드 교환 API 확인 후 연결합니다. 이 화면에서는 비밀번호를 입력하지 마세요.");
});
loadRooms();