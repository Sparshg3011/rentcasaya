/*
  Warnings:

  - The primary key for the `Landlord` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `Landlord` table. All the data in the column will be lost.
  - The primary key for the `Tenant` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `Tenant` table. All the data in the column will be lost.
  - You are about to drop the column `plaidVerificationData` on the `Tenant` table. All the data in the column will be lost.
  - You are about to drop the `TenantScore` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Application" DROP CONSTRAINT "Application_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Favorite" DROP CONSTRAINT "Favorite_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PaymentHistory" DROP CONSTRAINT "PaymentHistory_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Property" DROP CONSTRAINT "Property_landlordId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TenantReview" DROP CONSTRAINT "TenantReview_landlordId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TenantReview" DROP CONSTRAINT "TenantReview_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TenantScore" DROP CONSTRAINT "TenantScore_propertyId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TenantScore" DROP CONSTRAINT "TenantScore_tenantId_fkey";

-- DropIndex
DROP INDEX "public"."Landlord_supabaseId_key";

-- DropIndex
DROP INDEX "public"."Tenant_supabaseId_key";

-- Step 1: Add temporary columns to store old IDs
ALTER TABLE "Property" ADD COLUMN "old_landlordId" TEXT;
ALTER TABLE "Application" ADD COLUMN "old_tenantId" TEXT;
ALTER TABLE "TenantReview" ADD COLUMN "old_tenantId" TEXT;
ALTER TABLE "TenantReview" ADD COLUMN "old_landlordId" TEXT;
ALTER TABLE "Favorite" ADD COLUMN "old_tenantId" TEXT;
ALTER TABLE "PaymentHistory" ADD COLUMN "old_tenantId" TEXT;

-- Step 2: Copy existing IDs to temporary columns
UPDATE "Property" SET "old_landlordId" = "landlordId";
UPDATE "Application" SET "old_tenantId" = "tenantId";
UPDATE "TenantReview" SET "old_tenantId" = "tenantId", "old_landlordId" = "landlordId";
UPDATE "Favorite" SET "old_tenantId" = "tenantId";
UPDATE "PaymentHistory" SET "old_tenantId" = "tenantId";

-- Step 3: Drop existing foreign key constraints
ALTER TABLE "Property" DROP CONSTRAINT IF EXISTS "Property_landlordId_fkey";
ALTER TABLE "Application" DROP CONSTRAINT IF EXISTS "Application_tenantId_fkey";
ALTER TABLE "TenantReview" DROP CONSTRAINT IF EXISTS "TenantReview_tenantId_fkey";
ALTER TABLE "TenantReview" DROP CONSTRAINT IF EXISTS "TenantReview_landlordId_fkey";
ALTER TABLE "Favorite" DROP CONSTRAINT IF EXISTS "Favorite_tenantId_fkey";
ALTER TABLE "PaymentHistory" DROP CONSTRAINT IF EXISTS "PaymentHistory_tenantId_fkey";

-- Step 4: Update references to use supabaseId
UPDATE "Property" p
SET "landlordId" = l."supabaseId"
FROM "Landlord" l
WHERE p."old_landlordId" = l."id";

UPDATE "Application" a
SET "tenantId" = t."supabaseId"
FROM "Tenant" t
WHERE a."old_tenantId" = t."id";

UPDATE "TenantReview" tr
SET "tenantId" = t."supabaseId",
    "landlordId" = l."supabaseId"
FROM "Tenant" t, "Landlord" l
WHERE tr."old_tenantId" = t."id"
  AND tr."old_landlordId" = l."id";

UPDATE "Favorite" f
SET "tenantId" = t."supabaseId"
FROM "Tenant" t
WHERE f."old_tenantId" = t."id";

UPDATE "PaymentHistory" ph
SET "tenantId" = t."supabaseId"
FROM "Tenant" t
WHERE ph."old_tenantId" = t."id";

-- Step 5: Drop temporary columns
ALTER TABLE "Property" DROP COLUMN "old_landlordId";
ALTER TABLE "Application" DROP COLUMN "old_tenantId";
ALTER TABLE "TenantReview" DROP COLUMN "old_tenantId";
ALTER TABLE "TenantReview" DROP COLUMN "old_landlordId";
ALTER TABLE "Favorite" DROP COLUMN "old_tenantId";
ALTER TABLE "PaymentHistory" DROP COLUMN "old_tenantId";

-- Step 6: Make supabaseId the primary key
ALTER TABLE "Tenant" DROP CONSTRAINT "Tenant_pkey";
ALTER TABLE "Tenant" DROP COLUMN "id";
ALTER TABLE "Tenant" ADD PRIMARY KEY ("supabaseId");

ALTER TABLE "Landlord" DROP CONSTRAINT "Landlord_pkey";
ALTER TABLE "Landlord" DROP COLUMN "id";
ALTER TABLE "Landlord" ADD PRIMARY KEY ("supabaseId");

-- Step 7: Add new foreign key constraints
ALTER TABLE "Property" ADD CONSTRAINT "Property_landlordId_fkey" 
    FOREIGN KEY ("landlordId") REFERENCES "Landlord"("supabaseId");

ALTER TABLE "Application" ADD CONSTRAINT "Application_tenantId_fkey" 
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("supabaseId");

ALTER TABLE "TenantReview" ADD CONSTRAINT "TenantReview_tenantId_fkey" 
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("supabaseId") ON DELETE CASCADE;

ALTER TABLE "TenantReview" ADD CONSTRAINT "TenantReview_landlordId_fkey" 
    FOREIGN KEY ("landlordId") REFERENCES "Landlord"("supabaseId") ON DELETE CASCADE;

ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_tenantId_fkey" 
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("supabaseId");

ALTER TABLE "PaymentHistory" ADD CONSTRAINT "PaymentHistory_tenantId_fkey" 
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("supabaseId");

-- DropTable
DROP TABLE "public"."TenantScore";
