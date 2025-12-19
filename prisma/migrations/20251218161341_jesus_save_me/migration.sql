/*
  Warnings:

  - You are about to drop the `Contractor` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Registration" DROP CONSTRAINT "Registration_contractorId_fkey";

-- DropTable
DROP TABLE "public"."Contractor";

-- CreateTable
CREATE TABLE "public"."contractor" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "gender" TEXT,
    "nationalId" TEXT,
    "age" INTEGER,
    "membershipDate" TIMESTAMP(3),
    "companyLicenseNo" TEXT,
    "companyName" TEXT,
    "businessAddress" TEXT,
    "postalAddress" TEXT,
    "officePhone" TEXT,
    "mobilePhone" TEXT,
    "fax" TEXT,
    "email" TEXT,
    "website" TEXT,
    "region" TEXT,
    "coreBusiness" TEXT,
    "industryType" TEXT,
    "status" "public"."MemberStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contractor_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Registration" ADD CONSTRAINT "Registration_contractorId_fkey" FOREIGN KEY ("contractorId") REFERENCES "public"."contractor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
