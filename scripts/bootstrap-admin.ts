import "dotenv/config";
import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { encryptTotpSecret } from "../src/lib/security/crypto";
import { Secret, TOTP } from "otpauth";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_TOTP_SECRET } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_TOTP_SECRET) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_TOTP_SECRET in .env first.");
}
if (ADMIN_PASSWORD.length < 16) throw new Error("ADMIN_PASSWORD must be at least 16 characters.");
if (!/^[A-Z2-7]{16,64}$/.test(ADMIN_TOTP_SECRET)) {
  throw new Error("ADMIN_TOTP_SECRET must be a valid uppercase Base32 secret (16-64 characters).");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });

async function main() {
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const exists = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (exists) throw new Error("An admin account already exists for this email. Rotate credentials explicitly instead.");

  const passwordHash = await argon2.hash(ADMIN_PASSWORD, {
    type: argon2.argon2id,
    memoryCost: 65_536,
    timeCost: 3,
    parallelism: 1,
  });
  await prisma.adminUser.create({
    data: {
      email,
      passwordHash,
      totpSecretEncrypted: encryptTotpSecret(ADMIN_TOTP_SECRET),
    },
  });

  const totp = new TOTP({
    issuer: process.env.APP_NAME ?? "AppVault",
    label: email,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(ADMIN_TOTP_SECRET),
  });
  console.log("Administrator created.");
  console.log("Add this account to an authenticator app using the following provisioning URI:");
  console.log(totp.toString());
  console.log("Keep the TOTP seed and provisioning URI private. Remove bootstrap credentials from .env after setup.");
}

main()
  .catch((error: unknown) => {
    console.error("Admin bootstrap failed:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
