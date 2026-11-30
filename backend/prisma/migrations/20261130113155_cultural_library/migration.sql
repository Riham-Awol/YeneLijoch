-- CreateTable
CREATE TABLE `regions` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `regions_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `region_translations` (
    `id` CHAR(36) NOT NULL,
    `regionId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,

    UNIQUE INDEX `region_translations_regionId_language_key`(`regionId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `geographic_locations` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `regionId` CHAR(36) NOT NULL,
    `kind` ENUM('CITY', 'TOWN', 'ZONE', 'AREA', 'LANDMARK', 'NATURAL_FEATURE') NOT NULL,
    `latitude` DECIMAL(9, 6) NULL,
    `longitude` DECIMAL(9, 6) NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `geographic_locations_slug_key`(`slug`),
    INDEX `geographic_locations_regionId_idx`(`regionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `location_translations` (
    `id` CHAR(36) NOT NULL,
    `locationId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,

    UNIQUE INDEX `location_translations_locationId_language_key`(`locationId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cultural_communities` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cultural_communities_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_translations` (
    `id` CHAR(36) NOT NULL,
    `communityId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `alternativeNames` VARCHAR(255) NULL,
    `summary` TEXT NULL,

    UNIQUE INDEX `community_translations_communityId_language_key`(`communityId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_locations` (
    `id` CHAR(36) NOT NULL,
    `communityId` CHAR(36) NOT NULL,
    `regionId` CHAR(36) NOT NULL,
    `locationId` CHAR(36) NULL,
    `note` VARCHAR(255) NULL,

    INDEX `community_locations_communityId_idx`(`communityId`),
    INDEX `community_locations_regionId_idx`(`regionId`),
    INDEX `community_locations_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cultural_categories` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `iconKey` VARCHAR(40) NOT NULL,
    `colorHex` CHAR(7) NOT NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cultural_categories_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `category_translations` (
    `id` CHAR(36) NOT NULL,
    `categoryId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,

    UNIQUE INDEX `category_translations_categoryId_language_key`(`categoryId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_categories` (
    `communityId` CHAR(36) NOT NULL,
    `categoryId` CHAR(36) NOT NULL,

    INDEX `community_categories_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`communityId`, `categoryId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_profiles` (
    `id` CHAR(36) NOT NULL,
    `communityId` CHAR(36) NOT NULL,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `isPlaceholder` BOOLEAN NOT NULL DEFAULT false,
    `isSample` BOOLEAN NOT NULL DEFAULT false,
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

    UNIQUE INDEX `community_profiles_communityId_key`(`communityId`),
    INDEX `community_profiles_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_profile_translations` (
    `id` CHAR(36) NOT NULL,
    `profileId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `overview` TEXT NOT NULL,
    `greeting` VARCHAR(200) NULL,

    UNIQUE INDEX `community_profile_translations_profileId_language_key`(`profileId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cultural_facts` (
    `id` CHAR(36) NOT NULL,
    `communityId` CHAR(36) NULL,
    `categoryId` CHAR(36) NOT NULL,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `isSample` BOOLEAN NOT NULL DEFAULT false,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `maxAge` TINYINT NOT NULL DEFAULT 10,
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

    INDEX `cultural_facts_status_idx`(`status`),
    INDEX `cultural_facts_communityId_idx`(`communityId`),
    INDEX `cultural_facts_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fact_translations` (
    `id` CHAR(36) NOT NULL,
    `factId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `body` TEXT NOT NULL,

    UNIQUE INDEX `fact_translations_factId_language_key`(`factId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cultural_sources` (
    `id` CHAR(36) NOT NULL,
    `title` VARCHAR(300) NOT NULL,
    `author` VARCHAR(200) NULL,
    `publisher` VARCHAR(200) NULL,
    `url` VARCHAR(500) NULL,
    `publishedYear` SMALLINT NULL,
    `sourceType` ENUM('BOOK', 'ARTICLE', 'WEBSITE', 'INTERVIEW', 'MUSEUM', 'ARCHIVE', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `accessedAt` DATE NULL,
    `notes` TEXT NULL,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fact_sources` (
    `factId` CHAR(36) NOT NULL,
    `sourceId` CHAR(36) NOT NULL,
    `citation` VARCHAR(255) NULL,

    PRIMARY KEY (`factId`, `sourceId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profile_sources` (
    `profileId` CHAR(36) NOT NULL,
    `sourceId` CHAR(36) NOT NULL,
    `citation` VARCHAR(255) NULL,

    PRIMARY KEY (`profileId`, `sourceId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `region_translations` ADD CONSTRAINT `region_translations_regionId_fkey` FOREIGN KEY (`regionId`) REFERENCES `regions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `geographic_locations` ADD CONSTRAINT `geographic_locations_regionId_fkey` FOREIGN KEY (`regionId`) REFERENCES `regions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `location_translations` ADD CONSTRAINT `location_translations_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `geographic_locations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_translations` ADD CONSTRAINT `community_translations_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_locations` ADD CONSTRAINT `community_locations_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_locations` ADD CONSTRAINT `community_locations_regionId_fkey` FOREIGN KEY (`regionId`) REFERENCES `regions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_locations` ADD CONSTRAINT `community_locations_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `geographic_locations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `category_translations` ADD CONSTRAINT `category_translations_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_categories` ADD CONSTRAINT `community_categories_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_categories` ADD CONSTRAINT `community_categories_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_profiles` ADD CONSTRAINT `community_profiles_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_profile_translations` ADD CONSTRAINT `community_profile_translations_profileId_fkey` FOREIGN KEY (`profileId`) REFERENCES `community_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cultural_facts` ADD CONSTRAINT `cultural_facts_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cultural_facts` ADD CONSTRAINT `cultural_facts_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fact_translations` ADD CONSTRAINT `fact_translations_factId_fkey` FOREIGN KEY (`factId`) REFERENCES `cultural_facts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fact_sources` ADD CONSTRAINT `fact_sources_factId_fkey` FOREIGN KEY (`factId`) REFERENCES `cultural_facts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fact_sources` ADD CONSTRAINT `fact_sources_sourceId_fkey` FOREIGN KEY (`sourceId`) REFERENCES `cultural_sources`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `profile_sources` ADD CONSTRAINT `profile_sources_profileId_fkey` FOREIGN KEY (`profileId`) REFERENCES `community_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `profile_sources` ADD CONSTRAINT `profile_sources_sourceId_fkey` FOREIGN KEY (`sourceId`) REFERENCES `cultural_sources`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
