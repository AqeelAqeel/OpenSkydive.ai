const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const raw = typeof body?.email === "string" ? body.email.trim() : "";
  const email = raw.toLowerCase();

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  if (!env.WAITLIST_KV) {
    return json({ error: "Waitlist storage is not configured." }, 500);
  }

  const key = `email:${email}`;
  const existing = await env.WAITLIST_KV.get(key);
  const interest = typeof body?.interest === "string" ? body.interest.slice(0, 40) : "";
  if (!existing) {
    const record = {
      email,
      created_at: new Date().toISOString(),
      page: typeof body?.page === "string" ? body.page.slice(0, 120) : "",
      country: request.cf?.country || "",
      ...(interest ? { interest } : {}),
    };
    await env.WAITLIST_KV.put(key, JSON.stringify(record));
  }

  return json({ ok: true, already_subscribed: Boolean(existing) }, 200);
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
