export function getClientIp(request: Request): string {
  if (process.env.TRUST_PROXY_HEADERS === "true") {
    const cloudflareIp = request.headers.get("cf-connecting-ip");
    if (cloudflareIp && /^[0-9a-fA-F:.]{3,64}$/.test(cloudflareIp)) return cloudflareIp;
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (forwarded && /^[0-9a-fA-F:.]{3,64}$/.test(forwarded)) return forwarded;
  }
  return "unknown-client";
}
