-- Initial PostgreSQL schema for AppVault.
CREATE TYPE "MediaKind" AS ENUM ('APK', 'ICON', 'SCREENSHOT');

CREATE TABLE "AdminUser" (
  "id" TEXT NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "passwordHash" VARCHAR(255) NOT NULL,
  "totpSecretEncrypted" TEXT NOT NULL,
  "failedAttempts" INTEGER NOT NULL DEFAULT 0,
  "lockedUntil" TIMESTAMP(3),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "lastLoginAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Media" (
  "id" TEXT NOT NULL,
  "key" VARCHAR(512) NOT NULL,
  "bucketName" VARCHAR(180) NOT NULL,
  "originalName" VARCHAR(255) NOT NULL,
  "kind" "MediaKind" NOT NULL,
  "declaredMime" VARCHAR(120) NOT NULL,
  "detectedMime" VARCHAR(120),
  "expectedSize" BIGINT NOT NULL,
  "actualSize" BIGINT,
  "sha256" CHAR(64),
  "isVerified" BOOLEAN NOT NULL DEFAULT false,
  "isPublic" BOOLEAN NOT NULL DEFAULT false,
  "uploadedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "verifiedAt" TIMESTAMP(3),
  CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "App" (
  "id" TEXT NOT NULL,
  "slug" VARCHAR(100) NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "tagline" VARCHAR(180) NOT NULL,
  "description" TEXT NOT NULL,
  "category" VARCHAR(60) NOT NULL,
  "version" VARCHAR(40) NOT NULL,
  "minAndroidVersion" VARCHAR(40) NOT NULL DEFAULT 'Android 8.0+',
  "fileSizeBytes" BIGINT NOT NULL DEFAULT 0,
  "packageName" VARCHAR(180),
  "iconUrl" TEXT NOT NULL,
  "ratingAverage" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "ratingCount" INTEGER NOT NULL DEFAULT 0,
  "downloads" BIGINT NOT NULL DEFAULT 0,
  "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "apkMediaId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "App_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Screenshot" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "alt" VARCHAR(180) NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Screenshot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Changelog" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "version" VARCHAR(40) NOT NULL,
  "notes" TEXT NOT NULL,
  "releasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Changelog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Review" (
  "id" TEXT NOT NULL,
  "appId" TEXT NOT NULL,
  "displayName" VARCHAR(80) NOT NULL DEFAULT 'زائر',
  "rating" INTEGER NOT NULL,
  "comment" VARCHAR(1200) NOT NULL,
  "isApproved" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminSession" (
  "id" TEXT NOT NULL,
  "adminId" TEXT NOT NULL,
  "tokenHash" CHAR(64) NOT NULL,
  "csrfToken" VARCHAR(128) NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RateLimitBucket" (
  "id" VARCHAR(220) NOT NULL,
  "hits" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SecurityEvent" (
  "id" TEXT NOT NULL,
  "eventType" VARCHAR(80) NOT NULL,
  "subjectKey" VARCHAR(128),
  "ipHash" CHAR(64),
  "details" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SecurityEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContactMessage" (
  "id" TEXT NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "subject" VARCHAR(160) NOT NULL,
  "message" VARCHAR(4000) NOT NULL,
  "status" VARCHAR(24) NOT NULL DEFAULT 'NEW',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");
CREATE UNIQUE INDEX "Media_key_key" ON "Media"("key");
CREATE UNIQUE INDEX "App_slug_key" ON "App"("slug");
CREATE UNIQUE INDEX "App_packageName_key" ON "App"("packageName");
CREATE UNIQUE INDEX "App_apkMediaId_key" ON "App"("apkMediaId");
CREATE INDEX "App_isPublished_isFeatured_idx" ON "App"("isPublished", "isFeatured");
CREATE INDEX "App_category_isPublished_idx" ON "App"("category", "isPublished");
CREATE INDEX "App_createdAt_idx" ON "App"("createdAt");
CREATE INDEX "Media_uploadedById_createdAt_idx" ON "Media"("uploadedById", "createdAt");
CREATE INDEX "Media_isVerified_kind_idx" ON "Media"("isVerified", "kind");
CREATE INDEX "Screenshot_appId_sortOrder_idx" ON "Screenshot"("appId", "sortOrder");
CREATE INDEX "Changelog_appId_releasedAt_idx" ON "Changelog"("appId", "releasedAt");
CREATE INDEX "Review_appId_isApproved_createdAt_idx" ON "Review"("appId", "isApproved", "createdAt");
CREATE UNIQUE INDEX "AdminSession_tokenHash_key" ON "AdminSession"("tokenHash");
CREATE INDEX "AdminSession_adminId_expiresAt_idx" ON "AdminSession"("adminId", "expiresAt");
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
CREATE INDEX "RateLimitBucket_expiresAt_idx" ON "RateLimitBucket"("expiresAt");
CREATE INDEX "SecurityEvent_eventType_createdAt_idx" ON "SecurityEvent"("eventType", "createdAt");
CREATE INDEX "SecurityEvent_ipHash_createdAt_idx" ON "SecurityEvent"("ipHash", "createdAt");
CREATE INDEX "ContactMessage_status_createdAt_idx" ON "ContactMessage"("status", "createdAt");

ALTER TABLE "Media" ADD CONSTRAINT "Media_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "App" ADD CONSTRAINT "App_apkMediaId_fkey" FOREIGN KEY ("apkMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Screenshot" ADD CONSTRAINT "Screenshot_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Changelog" ADD CONSTRAINT "Changelog_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
