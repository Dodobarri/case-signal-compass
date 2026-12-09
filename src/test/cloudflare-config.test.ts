import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import cloudflareConfig from "../../cloudflare.config";

type WranglerShape = {
  name: string;
  compatibility_date: string;
  compatibility_flags: string[];
  observability?: {
    enabled?: boolean;
    redact_query_string?: boolean;
    logs?: { enabled?: boolean; head_sampling_rate?: number };
    traces?: { enabled?: boolean; head_sampling_rate?: number };
  };
};

function readWranglerJsonc(): WranglerShape {
  const raw = fs.readFileSync(path.resolve(process.cwd(), "wrangler.jsonc"), "utf8");
  const stripped = raw
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("//"))
    .join("\n");
  return JSON.parse(stripped) as WranglerShape;
}

describe("Cloudflare configuration parity", () => {
  it("keeps cloudflare.config.ts and wrangler.jsonc aligned with observability enabled", () => {
    const wrangler = readWranglerJsonc();
    const worker = cloudflareConfig.worker;

    expect(worker?.name).toBe(wrangler.name);
    expect(worker?.compatibilityDate).toBe(wrangler.compatibility_date);
    expect(worker?.compatibilityFlags).toEqual(wrangler.compatibility_flags);

    expect(worker?.observability?.enabled).toBe(true);
    expect(worker?.observability?.redactQueryString).toBe(true);
    expect(worker?.observability?.logs?.enabled).toBe(true);
    expect(worker?.observability?.traces?.enabled).toBe(true);

    expect(wrangler.observability?.enabled).toBe(true);
    expect(wrangler.observability?.redact_query_string).toBe(true);
    expect(wrangler.observability?.logs?.enabled).toBe(true);
    expect(wrangler.observability?.traces?.enabled).toBe(true);
    expect(worker?.observability?.logs?.headSamplingRate).toBe(
      wrangler.observability?.logs?.head_sampling_rate,
    );
    expect(worker?.observability?.traces?.headSamplingRate).toBe(
      wrangler.observability?.traces?.head_sampling_rate,
    );
  });
});
