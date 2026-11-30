-- CreateTable
CREATE TABLE `vocabulary_words` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `imageAssetId` CHAR(36) NULL,
    `communityId` CHAR(36) NULL,
    `storyId` CHAR(36) NULL,
    `categoryId` CHAR(36) NULL,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `maxAge` TINYINT NOT NULL DEFAULT 10,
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

    UNIQUE INDEX `vocabulary_words_slug_key`(`slug`),
    INDEX `vocabulary_words_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vocabulary_translations` (
    `id` CHAR(36) NOT NULL,
    `wordId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `word` VARCHAR(80) NOT NULL,
    `transliteration` VARCHAR(80) NULL,
    `definition` VARCHAR(500) NOT NULL,
    `example` VARCHAR(500) NULL,
    `pronunciationAssetId` CHAR(36) NULL,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    `reviewedById` CHAR(36) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewNotes` TEXT NULL,

    UNIQUE INDEX `vocabulary_translations_wordId_language_key`(`wordId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quizzes` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `originalLanguage` ENUM('en', 'am', 'om') NOT NULL DEFAULT 'en',
    `storyId` CHAR(36) NULL,
    `communityId` CHAR(36) NULL,
    `categoryId` CHAR(36) NULL,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `maxAge` TINYINT NOT NULL DEFAULT 10,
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

    UNIQUE INDEX `quizzes_slug_key`(`slug`),
    INDEX `quizzes_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_translations` (
    `id` CHAR(36) NOT NULL,
    `quizId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `instructions` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    `reviewedById` CHAR(36) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewNotes` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `quiz_translations_quizId_language_key`(`quizId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_questions` (
    `id` CHAR(36) NOT NULL,
    `quizId` CHAR(36) NOT NULL,
    `position` INTEGER NOT NULL,
    `type` ENUM('MULTIPLE_CHOICE', 'PICTURE_CHOICE', 'TRUE_FALSE', 'AUDIO_CHOICE', 'MATCHING', 'STORY_COMPREHENSION') NOT NULL,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `imageAssetId` CHAR(36) NULL,
    `audioAssetId` CHAR(36) NULL,
    `answerTrue` BOOLEAN NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `quiz_questions_quizId_position_key`(`quizId`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `question_translations` (
    `id` CHAR(36) NOT NULL,
    `questionId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `prompt` VARCHAR(300) NOT NULL,
    `explanation` VARCHAR(500) NULL,
    `promptAudioAssetId` CHAR(36) NULL,

    UNIQUE INDEX `question_translations_questionId_language_key`(`questionId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `question_options` (
    `id` CHAR(36) NOT NULL,
    `questionId` CHAR(36) NOT NULL,
    `position` INTEGER NOT NULL,
    `isCorrect` BOOLEAN NOT NULL DEFAULT false,
    `side` ENUM('LEFT', 'RIGHT') NULL,
    `matchKey` VARCHAR(40) NULL,
    `imageAssetId` CHAR(36) NULL,

    INDEX `question_options_questionId_idx`(`questionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `option_translations` (
    `id` CHAR(36) NOT NULL,
    `optionId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `text` VARCHAR(200) NOT NULL,

    UNIQUE INDEX `option_translations_optionId_language_key`(`optionId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `games` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `type` ENUM('CULTURAL_MATCHING', 'MEMORY_CARDS', 'PICTURE_SORTING', 'STORY_PUZZLE', 'COLORING', 'LISTENING') NOT NULL,
    `originalLanguage` ENUM('en', 'am', 'om') NOT NULL DEFAULT 'en',
    `storyId` CHAR(36) NULL,
    `communityId` CHAR(36) NULL,
    `categoryId` CHAR(36) NULL,
    `imageAssetId` CHAR(36) NULL,
    `minAge` TINYINT NOT NULL DEFAULT 3,
    `maxAge` TINYINT NOT NULL DEFAULT 10,
    `config` JSON NULL,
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

    UNIQUE INDEX `games_slug_key`(`slug`),
    INDEX `games_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_translations` (
    `id` CHAR(36) NOT NULL,
    `gameId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `instructions` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    `reviewedById` CHAR(36) NULL,
    `reviewedAt` DATETIME(3) NULL,
    `reviewNotes` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `game_translations_gameId_language_key`(`gameId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_items` (
    `id` CHAR(36) NOT NULL,
    `gameId` CHAR(36) NOT NULL,
    `position` INTEGER NOT NULL,
    `kind` ENUM('ITEM', 'GROUP') NOT NULL DEFAULT 'ITEM',
    `groupKey` VARCHAR(40) NULL,
    `imageAssetId` CHAR(36) NULL,
    `audioAssetId` CHAR(36) NULL,

    INDEX `game_items_gameId_idx`(`gameId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_item_translations` (
    `id` CHAR(36) NOT NULL,
    `itemId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `label` VARCHAR(120) NOT NULL,

    UNIQUE INDEX `game_item_translations_itemId_language_key`(`itemId`, `language`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_attempts` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `quizId` CHAR(36) NOT NULL,
    `language` ENUM('en', 'am', 'om') NOT NULL,
    `ageBand` VARCHAR(5) NOT NULL,
    `score` INTEGER NOT NULL,
    `maxScore` INTEGER NOT NULL,
    `stars` TINYINT NOT NULL,
    `answers` JSON NOT NULL,
    `durationMs` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `quiz_attempts_childId_quizId_idx`(`childId`, `quizId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `game_attempts` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `gameId` CHAR(36) NOT NULL,
    `ageBand` VARCHAR(5) NOT NULL,
    `completed` BOOLEAN NOT NULL,
    `score` INTEGER NULL,
    `maxScore` INTEGER NULL,
    `stars` TINYINT NOT NULL,
    `durationMs` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `game_attempts_childId_gameId_idx`(`childId`, `gameId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `learning_activity_results` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `kind` ENUM('QUIZ', 'GAME', 'VOCABULARY') NOT NULL,
    `activityId` CHAR(36) NOT NULL,
    `bestStars` TINYINT NOT NULL DEFAULT 0,
    `bestScore` INTEGER NULL,
    `maxScore` INTEGER NULL,
    `completions` INTEGER NOT NULL DEFAULT 0,
    `firstCompletedAt` DATETIME(3) NULL,
    `lastPlayedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `learning_activity_results_childId_kind_activityId_key`(`childId`, `kind`, `activityId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `child_rewards` (
    `id` CHAR(36) NOT NULL,
    `childId` CHAR(36) NOT NULL,
    `rewardKey` VARCHAR(40) NOT NULL,
    `kind` ENUM('QUIZ', 'GAME', 'VOCABULARY') NULL,
    `activityId` CHAR(36) NULL,
    `earnedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `child_rewards_childId_rewardKey_key`(`childId`, `rewardKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `vocabulary_words` ADD CONSTRAINT `vocabulary_words_imageAssetId_fkey` FOREIGN KEY (`imageAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vocabulary_words` ADD CONSTRAINT `vocabulary_words_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vocabulary_words` ADD CONSTRAINT `vocabulary_words_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vocabulary_words` ADD CONSTRAINT `vocabulary_words_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vocabulary_translations` ADD CONSTRAINT `vocabulary_translations_wordId_fkey` FOREIGN KEY (`wordId`) REFERENCES `vocabulary_words`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vocabulary_translations` ADD CONSTRAINT `vocabulary_translations_pronunciationAssetId_fkey` FOREIGN KEY (`pronunciationAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quizzes` ADD CONSTRAINT `quizzes_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quizzes` ADD CONSTRAINT `quizzes_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quizzes` ADD CONSTRAINT `quizzes_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_translations` ADD CONSTRAINT `quiz_translations_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_questions` ADD CONSTRAINT `quiz_questions_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_questions` ADD CONSTRAINT `quiz_questions_imageAssetId_fkey` FOREIGN KEY (`imageAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_questions` ADD CONSTRAINT `quiz_questions_audioAssetId_fkey` FOREIGN KEY (`audioAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_translations` ADD CONSTRAINT `question_translations_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `quiz_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_translations` ADD CONSTRAINT `question_translations_promptAudioAssetId_fkey` FOREIGN KEY (`promptAudioAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_options` ADD CONSTRAINT `question_options_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `quiz_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `question_options` ADD CONSTRAINT `question_options_imageAssetId_fkey` FOREIGN KEY (`imageAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `option_translations` ADD CONSTRAINT `option_translations_optionId_fkey` FOREIGN KEY (`optionId`) REFERENCES `question_options`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `games` ADD CONSTRAINT `games_storyId_fkey` FOREIGN KEY (`storyId`) REFERENCES `stories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `games` ADD CONSTRAINT `games_communityId_fkey` FOREIGN KEY (`communityId`) REFERENCES `cultural_communities`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `games` ADD CONSTRAINT `games_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `cultural_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `games` ADD CONSTRAINT `games_imageAssetId_fkey` FOREIGN KEY (`imageAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_translations` ADD CONSTRAINT `game_translations_gameId_fkey` FOREIGN KEY (`gameId`) REFERENCES `games`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_items` ADD CONSTRAINT `game_items_gameId_fkey` FOREIGN KEY (`gameId`) REFERENCES `games`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_items` ADD CONSTRAINT `game_items_imageAssetId_fkey` FOREIGN KEY (`imageAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_items` ADD CONSTRAINT `game_items_audioAssetId_fkey` FOREIGN KEY (`audioAssetId`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_item_translations` ADD CONSTRAINT `game_item_translations_itemId_fkey` FOREIGN KEY (`itemId`) REFERENCES `game_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_attempts` ADD CONSTRAINT `quiz_attempts_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_attempts` ADD CONSTRAINT `quiz_attempts_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_attempts` ADD CONSTRAINT `game_attempts_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `game_attempts` ADD CONSTRAINT `game_attempts_gameId_fkey` FOREIGN KEY (`gameId`) REFERENCES `games`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `learning_activity_results` ADD CONSTRAINT `learning_activity_results_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `child_rewards` ADD CONSTRAINT `child_rewards_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `child_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
