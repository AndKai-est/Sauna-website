-- CreateTable
CREATE TABLE "SyncCode" (
    "code" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyncCode_pkey" PRIMARY KEY ("code")
);
