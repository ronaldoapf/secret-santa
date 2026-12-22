ALTER TABLE "Draw"
  ADD COLUMN "eventDate" DATE,
  ADD COLUMN "giftValue" DECIMAL(10,2) CHECK ("giftValue" > 0);
