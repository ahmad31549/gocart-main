/*
  Warnings:

  - You are about to drop the column `storeId` on the `order` table. All the data in the column will be lost.
  - You are about to drop the column `storeId` on the `product` table. All the data in the column will be lost.
  - You are about to drop the `store` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `order` DROP FOREIGN KEY `Order_storeId_fkey`;

-- DropForeignKey
ALTER TABLE `product` DROP FOREIGN KEY `Product_storeId_fkey`;

-- DropForeignKey
ALTER TABLE `store` DROP FOREIGN KEY `Store_userId_fkey`;

-- AlterTable
ALTER TABLE `order` DROP COLUMN `storeId`;

-- AlterTable
ALTER TABLE `product` DROP COLUMN `storeId`;

-- DropTable
DROP TABLE `store`;
