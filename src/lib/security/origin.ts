import { env } from "@/lib/env";

export function assertSameOrigin(request: Request): void {
  const expectedOrigin = new URL(env.SITE_URL).origin;
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");

  if (!origin || origin !== expectedOrigin) {
    throw new Error("ORIGIN_CHECK_FAILED");
  }
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new Error("ORIGIN_CHECK_FAILED");
  }
}
