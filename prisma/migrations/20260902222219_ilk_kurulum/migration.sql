-- CreateTable
CREATE TABLE "IbanRecord" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "businessName" TEXT,
    "iban" TEXT NOT NULL,
    "holder" TEXT NOT NULL,
    "bank" TEXT,
    "note" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "internalNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IbanRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IbanRecord_slug_key" ON "IbanRecord"("slug");

-- CreateIndex
CREATE INDEX "IbanRecord_createdAt_idx" ON "IbanRecord"("createdAt");
