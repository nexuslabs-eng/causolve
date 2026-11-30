-- CreateEnum
CREATE TYPE "EvidenceCollectionTimeoutUnit" AS ENUM ('SECONDS', 'MINUTES');

-- CreateTable
CREATE TABLE "InvestigationSettings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "autoStartInvestigations" BOOLEAN NOT NULL DEFAULT true,
    "evidenceCollectionTimeoutValue" INTEGER NOT NULL DEFAULT 15,
    "evidenceCollectionTimeoutUnit" "EvidenceCollectionTimeoutUnit" NOT NULL DEFAULT 'MINUTES',
    "maxEvidenceItems" INTEGER NOT NULL DEFAULT 100,
    "requireEvidenceAttribution" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvestigationSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InvestigationSettings_organizationId_key" ON "InvestigationSettings"("organizationId");

-- AddForeignKey
ALTER TABLE "InvestigationSettings" ADD CONSTRAINT "InvestigationSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
