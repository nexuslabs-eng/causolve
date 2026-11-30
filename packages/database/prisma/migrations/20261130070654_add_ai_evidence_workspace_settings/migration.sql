-- CreateTable
CREATE TABLE "AiEvidenceSettings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "aiAssistanceEnabled" BOOLEAN NOT NULL DEFAULT true,
    "humanApprovalRequired" BOOLEAN NOT NULL DEFAULT true,
    "externalEvidenceAllowed" BOOLEAN NOT NULL DEFAULT false,
    "evidenceRetentionDays" INTEGER NOT NULL DEFAULT 90,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiEvidenceSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AiEvidenceSettings_organizationId_key" ON "AiEvidenceSettings"("organizationId");

-- AddForeignKey
ALTER TABLE "AiEvidenceSettings" ADD CONSTRAINT "AiEvidenceSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
