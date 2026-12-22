CREATE TABLE "AuthRateLimit" (
    "key" TEXT NOT NULL,
    "windowStartedAt" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AuthRateLimit_pkey" PRIMARY KEY ("key"),
    CONSTRAINT "AuthRateLimit_attempts_check" CHECK ("attempts" >= 0)
);

CREATE INDEX "AuthRateLimit_windowStartedAt_idx"
    ON "AuthRateLimit"("windowStartedAt");
