// Keep browser requests on the site origin. Only the public calendar API is forwarded.
export default {
  async fetch(request, env) {
    const { pathname, search } = new URL(request.url);
    if (!pathname.startsWith("/v1/") && !["/docs", "/docs/oauth2-redirect", "/openapi.json", "/redoc", "/health/ready"].includes(pathname)) {
      return env.ASSETS.fetch(request);
    }
    const post = request.method === "POST" && pathname === "/v1/check";
    if (!post && !["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405 });
    const headers = new Headers();
    for (const name of ["accept", "content-type"]) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name));
    }
    return fetch("https://api.prabinghimire1.com.np" + pathname + search, {
      method: request.method, headers, body: post ? request.body : undefined, redirect: "manual"
    });
  }
};
