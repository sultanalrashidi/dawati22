-- Per-address and site-wide limits on verification-code sends.
ALTER TABLE "OtpCode" ADD COLUMN "addressHash" TEXT;
CREATE INDEX "OtpCode_addressHash_createdAt_idx" ON "OtpCode"("addressHash", "createdAt");
CREATE INDEX "OtpCode_createdAt_idx" ON "OtpCode"("createdAt");
