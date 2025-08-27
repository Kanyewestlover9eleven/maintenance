/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Contractor` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Contractor` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Registration` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Registration` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Contractor" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt";

-- AlterTable
ALTER TABLE "public"."Registration" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt";
