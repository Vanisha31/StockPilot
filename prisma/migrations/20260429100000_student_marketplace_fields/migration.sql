ALTER TABLE "Product"
ADD COLUMN "condition" TEXT NOT NULL DEFAULT 'Good',
ADD COLUMN "imageUrl" TEXT,
ADD COLUMN "location" TEXT NOT NULL DEFAULT 'Campus',
ADD COLUMN "sellerName" TEXT NOT NULL DEFAULT 'Student seller',
ADD COLUMN "sellerRating" DECIMAL(3, 2) NOT NULL DEFAULT 4.5,
ADD COLUMN "isVerified" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "isFlagged" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "views" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "Product_location_idx" ON "Product"("location");
CREATE INDEX "Product_price_idx" ON "Product"("price");
CREATE INDEX "Product_isFlagged_idx" ON "Product"("isFlagged");
