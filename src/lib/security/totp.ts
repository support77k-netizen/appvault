import { TOTP, Secret } from "otpauth";

export function verifyTotp(secretBase32: string, token: string): boolean {
  if (!/^\d{6}$/.test(token)) return false;
  const totp = new TOTP({
    issuer: process.env.APP_NAME ?? "AppVault",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(secretBase32),
  });
  return totp.validate({ token, window: 1 }) !== null;
}
