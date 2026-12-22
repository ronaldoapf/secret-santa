ALTER TABLE "Draw" ADD COLUMN "organizerToken" UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX "Draw_organizerToken_key" ON "Draw"("organizerToken");
