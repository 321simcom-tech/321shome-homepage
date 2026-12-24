// 관리자 화면(/admin)의 GitHub 로그인 중계. 그 외 주소는 dist/ 파일을 그대로 내보낸다.
// 필요한 값(Cloudflare 대시보드 > Settings > Variables and Secrets):
//   GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET
const COOKIE = "decap_oauth_state";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/auth") return auth(url, env);
    if (url.pathname === "/api/callback") return callback(request, url, env);
    if (url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
    return env.ASSETS.fetch(request);
  }
};

function auth(url, env) {
  if (!env.GITHUB_OAUTH_CLIENT_ID || !env.GITHUB_OAUTH_CLIENT_SECRET) {
    return new Response("관리자 로그인 설정이 아직 없습니다. (GITHUB_OAUTH_CLIENT_ID / GITHUB_OAUTH_CLIENT_SECRET)", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
  const state = crypto.randomUUID();
  const to = new URL("https://github.com/login/oauth/authorize");
  to.searchParams.set("client_id", env.GITHUB_OAUTH_CLIENT_ID);
  to.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  to.searchParams.set("scope", "repo");
  to.searchParams.set("state", state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: to.href,
      "Cache-Control": "no-store",
      "Set-Cookie": `${COOKIE}=${state}; Path=/; HttpOnly; Secure; Max-Age=600; SameSite=Lax`
    }
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!code || !state || !m || m[1] !== state) return result({ error: "state_mismatch" }, 400);

  try {
    const res = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "321sim-homepage" },
      body: JSON.stringify({
        client_id: env.GITHUB_OAUTH_CLIENT_ID,
        client_secret: env.GITHUB_OAUTH_CLIENT_SECRET,
        code
      })
    });
    const data = await res.json();
    if (!data.access_token) return result({ error: data.error_description || data.error || "no_token" }, 400);
    return result({ token: data.access_token, provider: "github" }, 200);
  } catch {
    return result({ error: "server_error" }, 500);
  }
}

function result(payload, status) {
  const message = `authorization:github:${payload.error ? "error" : "success"}:${JSON.stringify(payload)}`;
  const safe = JSON.stringify(message).replace(/</g, "\\u003c");
  // 로그인 토큰은 같은 주소(우리 관리자 화면)에서 연 창에만 넘긴다. 다른 사이트가 이 창을 열어도 받지 못한다.
  const html = `<!doctype html><meta charset="utf-8"><body><script>
(function () {
  if (!window.opener) return;
  window.addEventListener("message", function receive(e) {
    if (e.origin !== location.origin || e.source !== window.opener) return;
    window.removeEventListener("message", receive);
    window.opener.postMessage(${safe}, location.origin);
  });
  window.opener.postMessage("authorizing:github", location.origin);
})();
</script></body>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; Max-Age=0; SameSite=Lax`
    }
  });
}
