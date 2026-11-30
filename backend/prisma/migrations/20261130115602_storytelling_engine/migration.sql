-- CreateTable
CREATE TABLE `media_assets` (
    `id` CHAR(36) NOT NULL,
    `kind` ENUM('IMAGE', 'AUDIO') NOT NULL,
    `purpose` ENUM('STORY_COVER', 'SLIDE_ILLUSTRATION', 'CHARACTER_REFERENCE', 'NARRATION', 'VOCABULARY', 'ACTIVITY', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
    `driver` VARCHAR(20) NOT NULL,
    `storageKey` VARCHAR(300) NOT NULL,
    `url` VARCHAR(600) NOT NULL,
    `mimeType` VARCHAR(80) NOT NULL,
    `bytes` INTEGER NOT NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `durationMs` INTEGER NULL,
    `variants` JSON NULL,
    `originalName` VARCHAR(255) NULL,
    `uploadedById` CHAR(36) NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `media_assets_purpose_idx`(`purpose`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stories` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `kind` ENUM('FICTION', 'FOLKTALE', 'NONFICTION') NOT NULL DEFAULT 'FICTION',
    `originalLanguage` ENUM('en', 'am', 'om') NOT NULL DEFAULT 'en',
    `coverAssetId` CHAR(36) NULL,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `maxAge` TINYINT NOT NULL DEFAULT 10,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `isSample` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `submittedById` CHAR(36) NULL,
    `submittedAt` DATETIME(3) NULL,
    `reviewedById` CHAR(36) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewNotes` TEXT NULL,
    `publishedById` CHAR(36) NULL,
    `publishedAt` DATETIME(3) NULL,
    `createdById` CHAR(36) NULL,
    `updatedById` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `stories_slug_key`(`slug`),
    INDEX `stories_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_translations` (
    `id` CHAR(36) NOT NULL,
    `storyId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `learningObjectives` TEXT NULL,

    UNIQUE INDEX `story_translations_storyId_language_key`(`storyId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_communities` (
    `storyId` CHAR(36) NOT NULL,
    `communityId` CHAR(36) NOT NULL,

    INDEX `story_communities_communityId_idx`(`communityId`),
    PRIMARY KEY (`storyId`, `communityId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_categories` (
    `storyId` CHAR(36) NOT NULL,
    `categoryId` CHAR(36) NOT NULL,

    INDEX `story_categories_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`storyId`, `categoryId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_characters` (
    `id` CHAR(36) NOT NULL,
    `storyId` CHAR(36) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isFictional` BOOLEAN NOT NULL DEFAULT true,
    `referenceAssetId` CHAR(36) NULL,
    `visualNotes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `story_characters_storyId_idx`(`storyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `character_translations` (
    `id` CHAR(36) NOT NULL,
    `characterId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `description` TEXT NULL,
    `clothingDescription` TEXT NULL,

    UNIQUE INDEX `character_translations_characterId_language_key`(`characterId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_slides` (
    `id` CHAR(36) NOT NULL,
    `storyId` CHAR(36) NOT NULL,
    `position` INTEGER NOT NULL,
    `illustrationAssetId` CHAR(36) NULL,
    `factId` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `story_slides_storyId_position_key`(`storyId`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `slide_translations` (
    `id` CHAR(36) NOT NULL,
    `slideId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `text` TEXT NOT NULL,

    UNIQUE INDEX `slide_translations_slideId_language_key`(`slideId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `slide_dialogue` (
    `id` CHAR(36) NOT NULL,
    `slideId` CHAR(36) NOT NULL,
    `characterId` CHAR(36) NOT NULL,
    `position` INTEGER NOT NULL DEFAULT 0,

    INDEX `slide_dialogue_slideId_idx`(`slideId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dialogue_translations` (
    `id` CHAR(36) NOT NULL,
    `dialogueId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `line` VARCHAR(500) NOT NULL,

    UNIQUE INDEX `dialogue_translations_dialogueId_language_key`(`dialogueId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `story_bookmarks` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `storyId` CHAR(36) NOT NULL,
    `slideId` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `story_bookmarks_childId_storyId_key`(`childId`, `storyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reading_progress` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `storyId` CHAR(36) NOT NULL,
    `slideId` CHAR(36) NULL,
    `slidePosition` INTEGER NOT NULL DEFAULT 1,
    `completedAt` DATETIME(3) NULL,
    `timesCompleted` INTEGER NOT NULL DEFAULT 0,
    `lastReadAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `reading_progress_childId_lastReadAt_idx`(`childId`, `lastReadAt`),
    UNIQUE INDEX `reading_progress_childId_storyId_key`(`childId`, `storyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `stories` ADD CONSTRAINT `stories_coverAssetId_fkey` FOREIGN KEY (`coverAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_translations` ADD CONSTRAINT `story_translations_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_communities` ADD CONSTRAINT `story_communities_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_communities` ADD CONSTRAINT `story_communities_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_categories` ADD CONSTRAINT `story_categories_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_categories` ADD CONSTRAINT `story_categories_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_characters` ADD CONSTRAINT `story_characters_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_characters` ADD CONSTRAINT `story_characters_referenceAssetId_fkey` FOREIGN KEY (`referenceAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `character_translations` ADD CONSTRAINT `character_translations_characterId_fkey` FOREIGN KEY (`characterId`) REFERENCES `story_characters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_slides` ADD CONSTRAINT `story_slides_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_slides` ADD CONSTRAINT `story_slides_illustrationAssetId_fkey` FOREIGN KEY (`illustrationAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_slides` ADD CONSTRAINT `story_slides_factId_fkey` FOREIGN KEY (`factId`) REFERENCES `cultural_facts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `slide_translations` ADD CONSTRAINT `slide_translations_slideId_fkey` FOREIGN KEY (`slideId`) REFERENCES `story_slides`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `slide_dialogue` ADD CONSTRAINT `slide_dialogue_slideId_fkey` FOREIGN KEY (`slideId`) REFERENCES `story_slides`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `slide_dialogue` ADD CONSTRAINT `slide_dialogue_characterId_fkey` FOREIGN KEY (`characterId`) REFERENCES `story_characters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dialogue_translations` ADD CONSTRAINT `dialogue_translations_dialogueId_fkey` FOREIGN KEY (`dialogueId`) REFERENCES `slide_dialogue`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_bookmarks` ADD CONSTRAINT `story_bookmarks_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `story_bookmarks` ADD CONSTRAINT `story_bookmarks_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reading_progress` ADD CONSTRAINT `reading_progress_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reading_progress` ADD CONSTRAINT `reading_progress_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
