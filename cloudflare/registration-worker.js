const ALLOWED_ORIGINS = new Set([
  "https://nyotaprojectlaikipia2026cohort8.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
]);
const json = (data, status, origin) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": origin || "null",
    "vary": "Origin"
  }
});
async function hmacBase64(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) return json({ ok:false, error:"Origin not allowed." }, 403, "null");
    const cors = {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "access-control-max-age": "86400",
      "vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status:204, headers:cors });
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/api/register") {
      return json({ok:false,error:"Route not found."},404,origin);
    }
    if (!env.APPS_SCRIPT_URL || !env.KODARA_GATEWAY_SECRET) {
      return json({ok:false,error:"Registration gateway is not configured."},503,origin);
    }
    if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
      return json({ok:false,error:"Send JSON only."},415,origin);
    }
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 12000) return json({ok:false,error:"Request too large."},413,origin);
    const payload = await request.text();
    if (!payload || payload.length > 12000) return json({ok:false,error:"Request too large or empty."},413,origin);
    let body;
    try { body = JSON.parse(payload); } catch { return json({ok:false,error:"Invalid JSON."},400,origin); }
    if (body.action !== "register") return json({ok:false,error:"Unsupported action."},400,origin);
    if (!body.turnstileToken || !body.password || !body.fullName || !body.email ||
        !Array.isArray(body.courseCodes) || !body.courseCodes.length) {
      return json({ok:false,error:"Complete all required registration and security fields."},400,origin);
    }
    const timestamp = String(Math.floor(Date.now()/1000));
    const signature = await hmacBase64(env.KODARA_GATEWAY_SECRET, timestamp + "\n" + payload);
    const envelope = JSON.stringify({payload, timestamp, signature});
    try {
      const upstream = await fetch(env.APPS_SCRIPT_URL, {
        method:"POST",
        headers:{"content-type":"application/json"},
        body:envelope,
        redirect:"follow"
      });
      const text = await upstream.text();
      let result;
      try { result = JSON.parse(text); } catch { return json({ok:false,error:"Registration service returned an unreadable response."},502,origin); }
      return json(result, upstream.ok && result.ok ? 200 : 400, origin);
    } catch (error) {
      return json({ok:false,error:"Registration service is temporarily unavailable."},502,origin);
    }
  }
};