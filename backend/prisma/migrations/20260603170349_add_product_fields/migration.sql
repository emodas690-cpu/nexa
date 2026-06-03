-- AlterTable
ALTER TABLE "Category" ADD COLUMN "productType" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "barcode" TEXT;
ALTER TABLE "Product" ADD COLUMN "batchNumber" TEXT;
ALTER TABLE "Product" ADD COLUMN "costPrice" REAL;
ALTER TABLE "Product" ADD COLUMN "imageUrl" TEXT;
