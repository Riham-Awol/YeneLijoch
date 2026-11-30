-- AlterTable
ALTER TABLE `fact_translations` ADD COLUMN `reviewNotes` TEXT NULL,
    ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `reviewedById` CHAR(36) NULL,
    ADD COLUMN `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE `story_translations` ADD COLUMN `assignedReviewerId` CHAR(36) NULL,
    ADD COLUMN `reviewNotes` TEXT NULL,
    ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `reviewedById` CHAR(36) NULL,
    ADD COLUMN `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN `submittedAt` DATETIME(3) NULL,
    ADD COLUMN `submittedById` CHAR(36) NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `slide_narrations` (
    `id` CHAR(36) NOT NULL,
    `slideId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `mediaAssetId` CHAR(36) NOT NULL,
    `timings` JSON NULL,
    `uploadedById` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `slide_narrations_slideId_language_key`(`slideId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `slide_narrations` ADD CONSTRAINT `slide_narrations_slideId_fkey` FOREIGN KEY (`slideId`) REFERENCES `story_slides`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `slide_narrations` ADD CONSTRAINT `slide_narrations_mediaAssetId_fkey` FOREIGN KEY (`mediaAssetId`) REFERENCES `media_assets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
