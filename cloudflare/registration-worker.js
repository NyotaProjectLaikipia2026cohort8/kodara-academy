const ALLOWED_ORIGINS = new Set([
  "https://nyotaprojectlaikipia2026cohort8.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
]);
const ACTIONS = new Set([
  "register",
  "login",
  "getAssessment",
  "submitAssessment",
  "getMyProgress",
  "adminAnalytics"
]);
const MAX_BODY_BYTES = 16_000;

function respond(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin || "null",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "access-control-max-age": "86400",
      "vary": "Origin"
    }
  });
}

async function signEnvelope(payload, secret) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const bytes = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(timestamp + "\n" + payload)
  );
  const signature = btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return JSON.stringify({ payload, timestamp, signature });
}

function isNonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) {
      return respond({ ok: false, error: "Origin not allowed." }, 403, "null");
    }

    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (!env.APPS_SCRIPT_URL) {
      return respond({ ok: false, error: "Academy API upstream is not configured." }, 503, origin);
    }

    if (request.method === "GET" && url.pathname === "/api/health") {
      try {
        const upstream = await fetch(env.APPS_SCRIPT_URL, {
          method: "GET",
          redirect: "follow",
          headers: { "cache-control": "no-store" }
        });
        const raw = await upstream.text();
        let data;
        try {
          data = JSON.parse(raw);
        } catch {
          console.error(JSON.stringify({ event: "kodara_health_invalid_json", status: upstream.status }));
          return respond({ ok: false, error: "Academy backend returned an unreadable health response." }, 502, origin);
        }
        if (!upstream.ok || !data.ok) {
          console.error(JSON.stringify({ event: "kodara_health_failed", status: upstream.status }));
          return respond({ ok: false, error: "Academy backend health check failed." }, 502, origin);
        }
        return respond({ ...data, gateway: "online" }, 200, origin);
      } catch (error) {
        console.error(JSON.stringify({
          event: "kodara_health_upstream_error",
          error: error instanceof Error ? error.message : "unknown"
        }));
        return respond({ ok: false, error: "Academy backend health check failed." }, 502, origin);
      }
    }

    const validPostPath = url.pathname === "/api" || url.pathname === "/api/register";
    if (request.method !== "POST" || !validPostPath) {
      return respond({ ok: false, error: "Route not found." }, 404, origin);
    }

    if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
      return respond({ ok: false, error: "Send JSON only." }, 415, origin);
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return respond({ ok: false, error: "Request too large." }, 413, origin);
    }

    const payload = await request.text();
    if (!payload || new TextEncoder().encode(payload).byteLength > MAX_BODY_BYTES) {
      return respond({ ok: false, error: "Request too large or empty." }, 413, origin);
    }

    let body;
    try {
      body = JSON.parse(payload);
    } catch {
      return respond({ ok: false, error: "Invalid JSON." }, 400, origin);
    }

    if (!body || !ACTIONS.has(body.action)) {
      return respond({ ok: false, error: "Unsupported API action." }, 400, origin);
    }
    if (url.pathname === "/api/register" && body.action !== "register") {
      return respond({ ok: false, error: "This route only accepts registration." }, 400, origin);
    }

    if (body.action === "register") {
      const courses = Array.isArray(body.courseCodes) ? body.courseCodes : body.courses;
      if (
        !isNonEmpty(body.fullName) ||
        !isNonEmpty(body.email) ||
        !isNonEmpty(body.password) ||
        !Array.isArray(courses) ||
        courses.length === 0 ||
        !isNonEmpty(body.turnstileToken)
      ) {
        return respond({ ok: false, error: "Complete all required registration and security fields." }, 400, origin);
      }
    }

    if (body.action === "login") {
      if (!isNonEmpty(body.email) || !isNonEmpty(body.password) || !isNonEmpty(body.turnstileToken)) {
        return respond({ ok: false, error: "Enter your email, password and complete security verification." }, 400, origin);
      }
    }

    if (["getMyProgress", "adminAnalytics", "submitAssessment"].includes(body.action) && !isNonEmpty(body.sessionToken)) {
      return respond({ ok: false, error: "Sign in to continue." }, 401, origin);
    }

    if (!env.KODARA_GATEWAY_SECRET) {
      return respond({ ok: false, error: "Secure gateway signing is not configured." }, 503, origin);
    }

    try {
      const envelope = await signEnvelope(payload, env.KODARA_GATEWAY_SECRET);
      const upstream = await fetch(env.APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: envelope,
        redirect: "follow"
      });
      const raw = await upstream.text();
      let result;
      try {
        result = JSON.parse(raw);
      } catch {
        console.error(JSON.stringify({ event: "kodara_api_invalid_upstream_json", action: body.action, status: upstream.status }));
        return respond({ ok: false, error: "Academy backend returned an unreadable response." }, 502, origin);
      }
      if (!upstream.ok || !result.ok) {
        return respond(result, upstream.status >= 500 ? 502 : 400, origin);
      }
      return respond(result, 200, origin);
    } catch (error) {
      console.error(JSON.stringify({
        event: "kodara_api_upstream_error",
        action: body.action,
        error: error instanceof Error ? error.message : "unknown"
      }));
      return respond({ ok: false, error: "Academy backend is temporarily unavailable." }, 502, origin);
    }
  }
};
