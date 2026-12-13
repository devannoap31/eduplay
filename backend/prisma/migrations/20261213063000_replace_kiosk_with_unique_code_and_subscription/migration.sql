-- DropForeignKey
ALTER TABLE `kiosk_access_tokens` DROP FOREIGN KEY `kiosk_access_tokens_class_id_fkey`;

-- DropForeignKey
ALTER TABLE `kiosk_access_tokens` DROP FOREIGN KEY `kiosk_access_tokens_school_id_fkey`;

-- AlterTable
ALTER TABLE `schools` ADD COLUMN `subscription_expires_at` DATETIME(3) NULL,
    ADD COLUMN `subscription_plan` ENUM('TRIAL_7_DAYS', 'MONTH_1', 'MONTH_3', 'MONTH_6', 'YEAR_1', 'UNLIMITED') NOT NULL DEFAULT 'TRIAL_7_DAYS',
    ADD COLUMN `subscription_starts_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- DropTable
DROP TABLE `kiosk_access_tokens`;

-- CreateTable
CREATE TABLE `account_access_codes` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(6) NOT NULL,
    `school_id` VARCHAR(191) NULL,
    `class_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `account_access_codes_user_id_key`(`user_id`),
    UNIQUE INDEX `account_access_codes_code_key`(`code`),
    INDEX `account_access_codes_school_id_idx`(`school_id`),
    INDEX `account_access_codes_class_id_idx`(`class_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `school_game_accesses` (
    `id` VARCHAR(191) NOT NULL,
    `school_id` VARCHAR(191) NOT NULL,
    `game_slug` VARCHAR(191) NOT NULL,
    `is_enabled` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `school_game_accesses_school_id_idx`(`school_id`),
    UNIQUE INDEX `school_game_accesses_school_id_game_slug_key`(`school_id`, `game_slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `account_access_codes` ADD CONSTRAINT `account_access_codes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `account_access_codes` ADD CONSTRAINT `account_access_codes_school_id_fkey` FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `account_access_codes` ADD CONSTRAINT `account_access_codes_class_id_fkey` FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `school_game_accesses` ADD CONSTRAINT `school_game_accesses_school_id_fkey` FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
