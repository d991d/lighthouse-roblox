/**
 * Lighthouse relay
 * ----------------
 * Roblox's servers do not send the CORS header a browser needs before it will
 * let one site read another, so the Lighthouse page cannot call them directly.
 * This forwards the same public, unauthenticated requests and adds that header.
 *
 * It stores nothing, logs nothing, sets no cookies and sends no credentials.
 * It will only forward the exact endpoints Lighthouse uses, on the seven Roblox
 * hosts below — it is not a general-purpose proxy.
 *
 * Deploy (about two minutes, free):
 *   1. dash.cloudflare.com -> Workers & Pages -> Create -> Start with Hello World
 *   2. Replace the editor contents with this file
 *   3. Put your Pages address in ALLOWED_ORIGINS below
 *   4. Deploy, then copy the https://<name>.<you>.workers.dev address
 *
 * Free tier is 100,000 requests a day. A full friend scan of a 100-friend
 * account costs about 210 of them.
 */

/** Origins allowed to use this relay. Empty array = allow any origin. */
const ALLOWED_ORIGINS = [
  // "https://YOUR-USERNAME.github.io",
  // "http://localhost:8787",
];

/** Only these endpoints are forwarded. Anything else is refused. */
const ROUTES = {
  "users.roblox.com": [
    /^\/v1\/usernames\/users$/,
    /^\/v1\/users$/,
    /^\/v1\/users\/\d+$/,
    /^\/v1\/users\/\d+\/username-history$/,
    /^\/v1\/users\/search$/
  ],
  "friends.roblox.com": [
    /^\/v1\/users\/\d+\/friends$/,
    /^\/v1\/users\/\d+\/friends\/count$/
  ],
  "presence.roblox.com": [/^\/v1\/presence\/users$/],
  "games.roblox.com": [
    /^\/v1\/games$/,
    /^\/v2\/users\/\d+\/favorite\/games$/
  ],
  "thumbnails.roblox.com": [
    /^\/v1\/users\/avatar-headshot$/,
    /^\/v1\/games\/icons$/
  ],
  "groups.roblox.com": [/^\/v2\/users\/\d+\/groups\/roles$/],
  "apis.roblox.com": [
    /^\/universes\/v1\/places\/\d+\/universe$/,
    /^\/experience-guidelines-api\/experience-guidelines\/get-age-recommendation$/
  ]
};

const MAX_BODY = 8 * 1024;

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.length === 0 ? "*" : (allowed ? origin : "null"),
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "no-store",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!allowed) return json({ error: "This relay does not serve that origin." }, 403, cors);

    const url = new URL(request.url);
    const raw = url.pathname.replace(/^\/+/, "");

    if (!raw) {
      return json({ ok: true, service: "lighthouse-relay", hosts: Object.keys(ROUTES) }, 200, cors);
    }

    const cut = raw.indexOf("/");
    const host = cut === -1 ? raw : raw.slice(0, cut);
    const path = cut === -1 ? "/" : raw.slice(cut);

    const routes = ROUTES[host];
    if (!routes) return json({ error: "Not a Roblox host this relay serves." }, 403, cors);
    if (!routes.some(rx => rx.test(path))) {
      return json({ error: "This relay does not forward that endpoint." }, 403, cors);
    }

    const init = {
      method: request.method,
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      redirect: "follow"
    };
    if (request.method === "POST") {
      const body = await request.text();
      if (body.length > MAX_BODY) return json({ error: "Request too large." }, 413, cors);
      init.body = body;
    }

    let upstream;
    try {
      upstream = await fetch("https://" + host + path + url.search, init);
    } catch (e) {
      return json({ error: "Roblox did not answer.", detail: String(e) }, 502, cors);
    }

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
    });
  }
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, cors)
  });
}
