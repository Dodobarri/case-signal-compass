import "./lib/error-capture";

import { consumeLastCapturedError, describeError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

function safePathname(request: Request): string {
  try {
    return new URL(request.url).pathname;
  } catch {
    return "/";
  }
}

function logJson(level: "info" | "error", payload: Record<string, unknown>): void {
  const line = JSON.stringify({ level, ...payload });
  if (level === "error") console.error(line);
  else console.log(line);
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
  meta: { method: string; path: string; durationMs: number },
): Promise<{ response: Response; normalized: boolean }> {
  if (response.status < 500) return { response, normalized: false };
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return { response, normalized: false };

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return { response, normalized: false };

  const captured = consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`);
  logJson("error", {
    event: "ssr_swallowed_error",
    ...meta,
    status: 500,
    error: describeError(captured),
  });
  return {
    response: new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    }),
    normalized: true,
  };
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request, env, ctx) {
    const startedAt = Date.now();
    const method = request.method;
    const path = safePathname(request);

    try {
      const handler = await getServerEntry();
      const rawResponse = await handler.fetch(request, env, ctx);
      const durationMs = Date.now() - startedAt;
      const { response, normalized } = await normalizeCatastrophicSsrResponse(rawResponse, {
        method,
        path,
        durationMs,
      });

      if (!normalized) {
        logJson(response.status >= 500 ? "error" : "info", {
          event: "ssr_request",
          method,
          path,
          status: response.status,
          durationMs,
        });
      }

      return response;
    } catch (error) {
      logJson("error", {
        event: "ssr_unhandled_error",
        method,
        path,
        status: 500,
        durationMs: Date.now() - startedAt,
        error: describeError(error),
      });
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
} satisfies ExportedHandler<Env>;
