-- CreateEnum
CREATE TYPE "ObservationCategory" AS ENUM ('PLANT', 'FUNGI', 'BIRD', 'ANIMAL', 'OTHER');

-- AlterTable
ALTER TABLE "observation" ADD COLUMN     "category" "ObservationCategory" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "isRare" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lat" DOUBLE PRECISION,
ADD COLUMN     "lng" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "quiz_attempt" ADD COLUMN     "lat" DOUBLE PRECISION,
ADD COLUMN     "lng" DOUBLE PRECISION;
