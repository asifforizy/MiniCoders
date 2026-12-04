import { cookies } from "next/headers";

const backendUrl = process.env.BACKEND_API_URL;

type RouteContext = { params: Promise<{ path?: string[] }> };

const proxy = async (request: Request, ctx: RouteContext) => {
  if (!backendUrl) {
    return Response.json(
      { success: false, message: "BACKEND_API_URL is not configured." },
      { status: 500 }
    );
  }

  const { path } = await ctx.params;
  const segments = (path ?? []).filter(Boolean);

  if (segments.length === 0) {
    return Response.json(
      { success: false, message: "Not found." },
      { status: 404 }
    );
  }

  const target = new URL(
    `${backendUrl.replace(/\/$/, "")}/api/v1/asta/${segments
      .map((segment) => encodeURIComponent(segment))
      .join("/")}`
  );

  new URL(request.url).searchParams.forEach((value, key) => {
    target.searchParams.append(key, value);
  });

  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  const headers = new Headers();
  if (token) headers.set("cookie", `accessToken=${token}`);

  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  headers.set("accept", "text/event-stream, application/json");

  const method = request.method.toUpperCase();
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
    redirect: "manual",
  };

  if (method !== "GET" && method !== "HEAD") {
    const body = await request.text();
    if (body) init.body = body;
  }

  const upstream = await fetch(target, init);

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");

  if (upstreamType) responseHeaders.set("content-type", upstreamType);
  responseHeaders.set(
    "cache-control",
    upstreamType?.includes("text/event-stream")
      ? "no-cache, no-transform"
      : "no-store"
  );

  if (upstreamType?.includes("text/event-stream")) {
    responseHeaders.set("x-accel-buffering", "no");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
};

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
