export class RoomRegistry {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/rooms" && request.method === "GET") {
      const rooms = await this.state.storage.list({ prefix: "room:" });
      return Response.json({ rooms: [...rooms.values()] });
    }
    if (url.pathname === "/rooms" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return Response.json({error:"잘못된 JSON"}, {status:400}); }
      const name = String(body.name || "").trim().slice(0,32);
      if (!name) return Response.json({error:"월드 이름이 필요합니다."}, {status:400});
      const id = crypto.randomUUID().slice(0,8).toUpperCase();
      const room = { id, name, createdAt: new Date().toISOString(), players: 1 };
      await this.state.storage.put("room:" + id, room);
      return Response.json({ room }, {status:201});
    }
    return new Response("Not found", {status:404});
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/rooms")) {
      const id = env.ROOMS.idFromName("global-room-registry");
      const stub = env.ROOMS.get(id);
      const target = new URL(request.url);
      target.pathname = url.pathname.replace("/api", "");
      return stub.fetch(new Request(target, request));
    }
    return env.ASSETS.fetch(request);
  }
};