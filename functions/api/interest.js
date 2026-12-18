const ALLOWED = new Set([
  "use-local-app",
  "follow-models",
  "compare-benchmarks",
  "research-collab",
]);

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const intent = typeof body?.intent === "string" ? body.intent.trim() : "";
  if (!ALLOWED.has(intent)) {
    return json({ error: "Unknown option." }, 400);
  }
  if (!env.WAITLIST_KV) {
    return json({ error: "Storage is not configured." }, 500);
  }

  const day = new Date().toISOString().slice(0, 10);
  const countKey = `interest_count:${intent}`;
  const dayKey = `interest_day:${day}:${intent}`;
  const cur = Number((await env.WAITLIST_KV.get(countKey)) || "0");
  const curDay = Number((await env.WAITLIST_KV.get(dayKey)) || "0");
  await Promise.all([
    env.WAITLIST_KV.put(countKey, String(cur + 1)),
    env.WAITLIST_KV.put(dayKey, String(curDay + 1)),
  ]);

  return json({ ok: true, intent }, 200);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
