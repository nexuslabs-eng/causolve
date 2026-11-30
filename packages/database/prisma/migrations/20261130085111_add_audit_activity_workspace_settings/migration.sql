-- CreateEnum
CREATE TYPE "AuditExportPermission" AS ENUM ('ADMINS_ONLY', 'ADMINS_AND_AUDITORS', 'ALL_MEMBERS');

-- CreateEnum
CREATE TYPE "AuditEventCategory" AS ENUM ('MEMBERSHIP', 'SETTINGS', 'INTEGRATIONS', 'INCIDENTS', 'INVESTIGATIONS', 'REMEDIATION');

-- CreateTable
CREATE TABLE "AuditSettings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "retentionPeriodDays" INTEGER NOT NULL DEFAULT 365,
    "exportPermission" "AuditExportPermission" NOT NULL DEFAULT 'ADMINS_ONLY',
    "eventCategories" "AuditEventCategory"[] DEFAULT ARRAY['MEMBERSHIP', 'SETTINGS', 'INTEGRATIONS', 'INCIDENTS', 'INVESTIGATIONS', 'REMEDIATION']::"AuditEventCategory"[],
    "complianceArchivalEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuditSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AuditSettings_organizationId_key" ON "AuditSettings"("organizationId");

-- AddForeignKey
ALTER TABLE "AuditSettings" ADD CONSTRAINT "AuditSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
