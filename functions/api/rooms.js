const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const encoder = new TextEncoder();
const hash = async value => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))), b => b.toString(16).padStart(2, "0")).join("");
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
const readCookie = request => (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith("mh_world_owner="))?.slice(15) || "";
const cookie = value => `mh_world_owner=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
const validAddress = value => {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === "wss:" && url.hostname.length > 0 && value.length <= 240; }
  catch { return false; }
};
async function getUser(request, env) {
  const token = readCookie(request);
  if (!token) return null;
  return env.DB.prepare("SELECT user_id AS id, username, nickname FROM world_sessions WHERE token_hash = ? AND expires_at > ?").bind(await hash(token), Date.now()).first();
}
export async function onRequest(context) {
  const { request, env } = context;
  if (!env.DB) return json({ error: "데이터베이스 연결이 설정되지 않았습니다." }, 503);
  const url = new URL(request.url), now = Date.now();

  if (request.method === "GET") {
    const id = (url.searchParams.get("id") || "").toUpperCase();
    if (id) {
      const room = await env.DB.prepare("SELECT id, name, server_address AS serverAddress, mode, owner_username AS owner, created_at AS createdAt FROM rooms WHERE id = ?").bind(id).first();
      return room ? json({ room }) : json({ error: "월드를 찾을 수 없습니다." }, 404);
    }
    const result = await env.DB.prepare("SELECT id, name, server_address AS serverAddress, mode, owner_username AS owner, created_at AS createdAt FROM rooms ORDER BY created_at DESC LIMIT 100").all();
    return json({ rooms: result.results || [] });
  }

  if (request.method === "POST") {
    const user = await getUser(request, env);
    if (!user) return json({ error: "월드 등록은 MinHub 로그인 후 이용할 수 있습니다.", loginRequired: true }, 401);
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "요청 형식이 올바르지 않습니다." }, 400);
    const name = String(body.name || "").trim().replace(/\s+/g, " ").slice(0, 32);
    const serverAddress = String(body.serverAddress || "").trim();
    const mode = body.mode === "creative" ? "creative" : "survival";
    if (name.length < 2) return json({ error: "월드 이름은 2자 이상 입력하세요." }, 400);
    if (!validAddress(serverAddress)) return json({ error: "서버 주소는 wss://로 시작하는 보안 WebSocket 주소여야 합니다." }, 400);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown", limitKey = await hash(ip);
    const limit = await env.DB.prepare("SELECT count, window_start FROM room_rate_limits WHERE key = ?").bind(limitKey).first();
    if (limit && now - limit.window_start < 86400000 && limit.count >= 10) return json({ error: "하루 월드 생성 한도(10회)에 도달했습니다." }, 429);
    if (!limit || now - limit.window_start >= 86400000) {
      await env.DB.prepare("INSERT INTO room_rate_limits (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count=1, window_start=excluded.window_start").bind(limitKey, now).run();
    } else {
      await env.DB.prepare("UPDATE room_rate_limits SET count = count + 1 WHERE key = ?").bind(limitKey).run();
    }

    const owner = readCookie(request), ownerHash = await hash(owner);
    let id;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = randomCode();
      try {
        await env.DB.prepare("INSERT INTO rooms (id, name, server_address, mode, created_at, updated_at, owner_hash, owner_user_id, owner_username) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(candidate, name, serverAddress || null, mode, now, now, ownerHash, String(user.id), user.username).run();
        id = candidate; break;
      } catch (error) { if (attempt === 4) throw error; }
    }
    return json({ ok: true, room: { id, name, serverAddress: serverAddress || null, mode, owner: user.username, createdAt: now } }, 201);
  }

  if (request.method === "DELETE") {
    const body = await request.json().catch(() => null), id = String(body?.id || "").toUpperCase(), owner = readCookie(request);
    if (!/^[A-F0-9]{10}$/.test(id) || !owner || !(await getUser(request, env))) return json({ error: "삭제 권한이 없습니다." }, 403);
    const result = await env.DB.prepare("DELETE FROM rooms WHERE id = ? AND owner_hash = ?").bind(id, await hash(owner)).run();
    return result.meta?.changes ? json({ ok: true }) : json({ error: "월드를 찾을 수 없거나 소유자가 아닙니다." }, 404);
  }
  return json({ error: "지원하지 않는 요청입니다." }, 405, { allow: "GET, POST, DELETE" });
}
