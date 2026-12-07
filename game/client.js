const $=s=>document.querySelector(s);
const canvas=$("#world"),ctx=canvas.getContext("2d"),status=$("#net-status"),roomLabel=$("#room-label"),notice=$("#notice"),lobbyNotice=$("#lobby-notice");
const W=18,H=18,TW=42,TH=22,STEP=13;
const colors={grass:"#76a957",dirt:"#a8754d",stone:"#89918b",wood:"#bd8a4d",water:"#4f91b8",sand:"#d4c17c"};
let world={w:W,h:H,blocks:[],spawn:{x:9,y:9}},player={x:9,y:9},players={},selected="grass",roomId=null,role="offline",peerId=crypto.randomUUID().replaceAll("-",""),peers=new Map(),cursor=0,pollTimer=null,saveTimer=null,lastSave=0,remoteReady=false;
let cam={x:9,y:9},keys={},touchMove={x:0,y:0},scale=1;
const roomParam=new URLSearchParams(location.search).get("room");
const rnd=()=>Math.random().toString(36).slice(2,10).toUpperCase();
function freshWorld(){world.blocks=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>({height:1,type:(x+y)%11===0?"stone":"grass"})));for(let y=5;y<13;y++)for(let x=5;x<13;x++)if((x+y)%4===0)world.blocks[y][x]={height:1,type:"dirt"};world.blocks[9][9]={height:1,type:"grass"};}
freshWorld();
function resize(){const dpr=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();canvas.width=Math.floor(r.width*dpr);canvas.height=Math.floor(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);scale=dpr;draw();}
window.addEventListener("resize",resize);
function project(x,y,z=0){const r=canvas.getBoundingClientRect(),cx=r.width/2,cy=r.height*.49;return {x:cx+(x-y-cam.x+cam.y)*TW/2,y:cy+(x+y-cam.x-cam.y)*TH/2-z*STEP};}
function diamond(x,y,w,h){ctx.beginPath();ctx.moveTo(x,y-h/2);ctx.lineTo(x+w/2,y);ctx.lineTo(x,y+h/2);ctx.lineTo(x-w/2,y);ctx.closePath();}
function drawBlock(x,y,b){const p=project(x,y,b.height);const c=colors[b.type]||colors.grass;const h=b.height*STEP;
ctx.fillStyle=b.type==="water"?"#2c6484":b.type==="stone"?"#59615d":b.type==="wood"?"#79542f":b.type==="sand"?"#9f8c56":"#52733f";
ctx.beginPath();ctx.moveTo(p.x-TW/2,p.y);ctx.lineTo(p.x,p.y+TH/2);ctx.lineTo(p.x,p.y+TH/2+h);ctx.lineTo(p.x-TW/2,p.y+h);ctx.closePath();ctx.fill();
ctx.fillStyle=b.type==="water"?"#387da4":b.type==="stone"?"#737c77":b.type==="wood"?"#956c3e":b.type==="sand"?"#bba66c":"#658b4b";
ctx.beginPath();ctx.moveTo(p.x+TW/2,p.y);ctx.lineTo(p.x,p.y+TH/2);ctx.lineTo(p.x,p.y+TH/2+h);ctx.lineTo(p.x+TW/2,p.y+h);ctx.closePath();ctx.fill();
ctx.fillStyle=c;diamond(p.x,p.y,TW,TH);ctx.fill();ctx.strokeStyle="#10171055";ctx.lineWidth=1;ctx.stroke();
if(b.height>1){ctx.fillStyle="#ffffff14";diamond(p.x,p.y-1,TW-4,TH-3);ctx.fill();}
}
function draw(){if(!ctx)return;const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);ctx.fillStyle="#9bc2a0";ctx.fillRect(0,0,r.width,r.height);
for(let sum=0;sum<W+H;sum++){for(let y=0;y<H;y++){const x=sum-y;if(x<0||x>=W)continue;const b=world.blocks[y]?.[x];if(b)drawBlock(x,y,b);}}
for(const [id,p] of Object.entries(players)){if(id===peerId)continue;const q=project(p.x,p.y,(world.blocks[Math.round(p.y)]?.[Math.round(p.x)]?.height)||1);ctx.fillStyle="#e4c66b";ctx.beginPath();ctx.ellipse(q.x,q.y-7,8,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#34443a";ctx.fillRect(q.x-5,q.y-24,10,16);ctx.fillStyle="#f1d8a7";ctx.beginPath();ctx.arc(q.x,q.y-29,6,0,Math.PI*2);ctx.fill();}
const p=project(player.x,player.y,world.blocks[Math.round(player.y)]?.[Math.round(player.x)]?.height||1);ctx.fillStyle="#e9d5a7";ctx.beginPath();ctx.ellipse(p.x,p.y-6,8,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#d9e7c4";ctx.fillRect(p.x-5,p.y-25,10,17);ctx.fillStyle="#f2c99c";ctx.beginPath();ctx.arc(p.x,p.y-30,6,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#243229";ctx.font="11px system-ui";ctx.fillText("MINWORLD · "+role.toUpperCase(),12,18);
}
function screenToTile(px,py){const r=canvas.getBoundingClientRect(),cx=r.width/2,cy=r.height*.49;const dx=px-cx,dy=py-cy;const a=dx/TW*2,b=dy/TH*2;return {x:Math.round((a+b)/2+cam.x),y:Math.round((b-a)/2+cam.y)};}
function valid(x,y){return x>=0&&y>=0&&x<W&&y<H;}
function changed(){draw();if(role==="host"){broadcast({kind:"world",world});queueSave();}}
function modify(x,y,action){if(!valid(x,y))return;const b=world.blocks[y][x];if(action==="remove"){b.height=Math.max(0,b.height-1);if(!b.height)b.type="grass";}else if(action==="raise"){b.height=Math.min(5,b.height+1);}else{b.height=Math.max(1,b.height);b.type=selected;}changed();}
canvas.addEventListener("pointerdown",e=>{const r=canvas.getBoundingClientRect(),t=screenToTile(e.clientX-r.left,e.clientY-r.top);if(!valid(t.x,t.y))return;if(role==="guest"){sendHost({kind:"edit",x:t.x,y:t.y,block:selected});return;}modify(t.x,t.y,"place");});
function setStatus(s){status.textContent=s;}
function sendHost(data){const host=[...peers.values()].find(p=>p.role==="host");if(host?.dc?.readyState==="open")host.dc.send(JSON.stringify(data));else notice.textContent="호스트와 연결되지 않았습니다.";}
function broadcast(data,except=null){for(const [id,p] of peers){if(id!==except&&p.dc?.readyState==="open")p.dc.send(JSON.stringify(data));}}
function sendSignal(to,type,payload){return fetch("/api/rtc?room="+roomId,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"send",peer:peerId,to,type,payload})}).then(r=>r.json());}
function waitIce(pc){return new Promise(resolve=>{if(pc.iceGatheringState==="complete")return resolve();const done=()=>{if(pc.iceGatheringState==="complete"){pc.removeEventListener("icegatheringstatechange",done);resolve();}};pc.addEventListener("icegatheringstatechange",done);setTimeout(()=>{pc.removeEventListener("icegatheringstatechange",done);resolve();},6000);});}
function newPeer(id,peerRole){if(peers.has(id))return peers.get(id);const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun.cloudflare.com:3478"}]});const entry={pc,role:peerRole,dc:null,pending:[]};peers.set(id,entry);

pc.onconnectionstatechange=()=>{if(["failed","closed","disconnected"].includes(pc.connectionState)){if(pc.connectionState!=="disconnected"){peers.delete(id);delete players[id];draw();}}};
function channel(dc){entry.dc=dc;dc.onopen=()=>{if(role==="host"){dc.send(JSON.stringify({kind:"world",world}));}else dc.send(JSON.stringify({kind:"hello",player}));setStatus("P2P 연결됨 · "+peers.size+"명");};dc.onmessage=e=>{let d;try{d=JSON.parse(e.data);}catch{return;}if(d.kind==="world"){if(role==="guest"&&d.world){world=d.world;draw();}}else if(d.kind==="edit"&&role==="host"){if(valid(d.x,d.y)){world.blocks[d.y][d.x].type=colors[d.block]?d.block:"grass";world.blocks[d.y][d.x].height=Math.max(1,world.blocks[d.y][d.x].height);changed();}}else if(d.kind==="player"){players[id]=d.player;if(role==="host")broadcast({kind:"player",player:d.player},id);draw();}else if(d.kind==="hello"){players[id]=d.player||{x:9,y:9};broadcast({kind:"player",player:player},id);draw();}};}
if(role==="host"){channel(pc.createDataChannel("world",{ordered:true}));pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>waitIce(pc)).then(()=>sendSignal(id,"offer",pc.localDescription.toJSON()));}else pc.ondatachannel=e=>channel(e.channel);
return entry;}
async function signalJoin(){const r=await fetch("/api/rtc?room="+roomId,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"join",peer:peerId,role})});const d=await r.json();if(!r.ok)throw new Error(d.error||"월드 연결 실패");}
async function poll(){if(!roomId)return;try{const r=await fetch("/api/rtc?room="+roomId+"&peer="+peerId+"&since="+cursor);const d=await r.json();for(const p of d.peers||[]){if(role==="host"&&p.role==="guest"&&!peers.has(p.id))newPeer(p.id,"guest");}
for(const m of d.messages||[]){cursor=Math.max(cursor,m.id);const entry=peers.get(m.sender);if(m.type==="offer"&&role==="guest"){const p=newPeer(m.sender,"host");await p.pc.setRemoteDescription(JSON.parse(m.payload));for(const c of p.pending)await p.pc.addIceCandidate(c);p.pending=[];const ans=await p.pc.createAnswer();await p.pc.setLocalDescription(ans);await waitIce(p.pc);await sendSignal(m.sender,"answer",p.pc.localDescription.toJSON());}else if(m.type==="answer"&&role==="host"&&entry){await entry.pc.setRemoteDescription(JSON.parse(m.payload));for(const c of entry.pending)await entry.pc.addIceCandidate(c);entry.pending=[];}}
}catch(e){setStatus("연결 재시도 중");}pollTimer=setTimeout(poll,900);}
async function createRoom(){const name=$("#world-name").value.trim()||"새로운 월드",joinCode=rnd();const r=await fetch("/api/rooms",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,joinCode,mode:"creative"})});const d=await r.json();if(!r.ok)throw new Error(d.error||"월드 생성 실패");roomId=d.room.id;history.replaceState(null,"","/game/?room="+roomId);role="host";$("#lobby").classList.add("hidden");$("#game-ui").classList.remove("hidden");resize();$("#room-label").textContent="WORLD "+roomId;$("#share-link").value=location.href;$("#room-code-label").textContent=roomId;setStatus("호스트 시작 · 참가자 대기 중");await loadWorld();draw();await signalJoin();poll();saveTimer=setInterval(saveWorld,15000);notice.textContent="월드가 생성되었습니다. 초대 링크를 친구에게 공유하세요.";}
async function joinRoom(id){try{if(id.includes("://"))id=new URL(id).searchParams.get("room")||id;}catch{}roomId=String(id).toUpperCase();if(!/^[A-F0-9]{10}$/.test(roomId))throw new Error("초대 링크가 올바르지 않습니다.");const r=await fetch("/api/rooms?id="+roomId),d=await r.json();if(!r.ok)throw new Error(d.error||"월드를 찾을 수 없습니다.");$("#world-name").value=d.room.name;$("#lobby").classList.add("hidden");$("#game-ui").classList.remove("hidden");$("#room-label").textContent="WORLD "+roomId;$("#share-link").value=location.href;$("#room-code-label").textContent=roomId;role=d.room.isOwner?"host":"guest";await loadWorld();await signalJoin();if(role==="host"){setStatus("내 월드 · 참가자 대기 중");saveTimer=setInterval(saveWorld,15000);notice.textContent="저장된 월드를 다시 열었습니다. 초대 링크를 공유해 참가자를 초대하세요.";}else setStatus("호스트 연결 대기 중");poll();}
async function loadWorld(){try{const r=await fetch("/api/world?room="+roomId),d=await r.json();if(d.world)world=d.world;else{const local=localStorage.getItem("minworld:"+roomId);if(local)world=JSON.parse(local);}}catch(e){notice.textContent="저장된 월드를 불러오지 못했습니다.";}}
function queueSave(){clearTimeout(window._saveDelay);window._saveDelay=setTimeout(saveWorld,1200);}
async function saveWorld(){if(role!=="host"||!roomId)return;try{localStorage.setItem("minworld:"+roomId,JSON.stringify(world));const r=await fetch("/api/world?room="+roomId,{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({world})});const d=await r.json();if(!r.ok)throw new Error(d.error||"저장 실패");lastSave=d.updatedAt;$("#save-state").textContent="저장됨";}catch(e){$("#save-state").textContent="로컬 저장됨";}}
function move(dx,dy){const x=Math.max(0,Math.min(W-1,player.x+dx)),y=Math.max(0,Math.min(H-1,player.y+dy));player={x,y};cam={x,y};draw();if(role==="host")broadcast({kind:"player",player});else if(role==="guest")sendHost({kind:"player",player});}
window.addEventListener("keydown",e=>{if(["INPUT","TEXTAREA"].includes(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")move(0,-1);if(k==="s"||k==="arrowdown")move(0,1);if(k==="a"||k==="arrowleft")move(-1,0);if(k==="d"||k==="arrowright")move(1,0);if(k===" "){e.preventDefault();}});
document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>{const [x,y]=b.dataset.move.split(",").map(Number);move(x,y);}));
document.querySelectorAll("[data-block]").forEach(b=>b.addEventListener("click",()=>{selected=b.dataset.block;document.querySelectorAll("[data-block]").forEach(x=>x.classList.toggle("active",x===b));}));
$("#raise").addEventListener("click",()=>modify(Math.round(player.x),Math.round(player.y),"raise"));
$("#remove").addEventListener("click",()=>modify(Math.round(player.x),Math.round(player.y),"remove"));
$("#copy-link").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);notice.textContent="초대 링크 복사 완료";}catch{notice.textContent="주소창의 링크를 복사하세요.";}});$("#copy-code").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(roomId);notice.textContent="월드 코드 복사 완료";}catch{notice.textContent="월드 코드: "+roomId;}});
$("#save-now").addEventListener("click",saveWorld);
$("#leave").addEventListener("click",async()=>{if(role==="host")await saveWorld();if(roomId)await fetch("/api/rtc?room="+roomId,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"leave",peer:peerId})}).catch(()=>{});clearTimeout(pollTimer);clearInterval(saveTimer);location.href="/";});
$("#start-world").addEventListener("click",()=>createRoom().catch(e=>lobbyNotice.textContent=e.message));
$("#join-world").addEventListener("click",()=>joinRoom($("#invite-input").value.trim()).catch(e=>lobbyNotice.textContent=e.message));
if(roomParam){$("#invite-input").value=roomParam;joinRoom(roomParam).catch(e=>lobbyNotice.textContent=e.message);}
resize();
