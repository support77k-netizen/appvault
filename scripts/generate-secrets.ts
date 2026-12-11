import { randomBytes } from "node:crypto";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Encode(bytes: Uint8Array): string {
  let output = "";
  let buffer = 0;
  let bitsLeft = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bitsLeft += 8;
    while (bitsLeft >= 5) {
      output += alphabet[(buffer >>> (bitsLeft - 5)) & 31];
      bitsLeft -= 5;
    }
  }
  if (bitsLeft > 0) output += alphabet[(buffer << (5 - bitsLeft)) & 31];
  return output;
}

console.log("Copy these values into your private .env file. Do not commit them.\n");
console.log(`SESSION_PEPPER=${randomBytes(32).toString("hex")}`);
console.log(`TOTP_ENCRYPTION_KEY=${randomBytes(32).toString("base64")}`);
console.log(`ADMIN_TOTP_SECRET=${base32Encode(randomBytes(20))}`);
console.log("\nThen choose a unique ADMIN_PASSWORD with at least 16 characters.");
