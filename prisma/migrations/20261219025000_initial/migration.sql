-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Draw" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Draw_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invitation" (
    "token" UUID NOT NULL,
    "drawId" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "recipient" VARCHAR(50) NOT NULL,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_drawId_name_key" ON "Invitation"("drawId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_drawId_recipient_key" ON "Invitation"("drawId", "recipient");

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_drawId_fkey" FOREIGN KEY ("drawId") REFERENCES "Draw"("id") ON DELETE CASCADE ON UPDATE CASCADE;

