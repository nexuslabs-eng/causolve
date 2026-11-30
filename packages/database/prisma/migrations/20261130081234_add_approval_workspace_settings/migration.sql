-- CreateTable
CREATE TABLE "ApprovalSettings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "requireApprovalBeforeRemediation" BOOLEAN NOT NULL DEFAULT true,
    "minimumRequiredApprovals" INTEGER NOT NULL DEFAULT 1,
    "automaticRemediationEnabled" BOOLEAN NOT NULL DEFAULT false,
    "approvalTimeoutHours" INTEGER NOT NULL DEFAULT 24,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApprovalSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApprovalSettings_organizationId_key" ON "ApprovalSettings"("organizationId");

-- AddForeignKey
ALTER TABLE "ApprovalSettings" ADD CONSTRAINT "ApprovalSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
