-- CreateTable
CREATE TABLE `picture_word_match_questions` (
    `id` VARCHAR(191) NOT NULL,
    `school_id` VARCHAR(191) NOT NULL,
    `owner_user_id` VARCHAR(191) NOT NULL,
    `category` VARCHAR(40) NOT NULL,
    `word` VARCHAR(120) NOT NULL,
    `translation` VARCHAR(120) NOT NULL,
    `image_url` VARCHAR(500) NOT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `picture_word_match_questions_school_id_owner_user_id_idx`(`school_id`, `owner_user_id`),
    INDEX `picture_word_match_questions_owner_user_id_status_sort_order_idx`(`owner_user_id`, `status`, `sort_order`),
    INDEX `picture_word_match_questions_school_id_category_idx`(`school_id`, `category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `picture_word_match_questions` ADD CONSTRAINT `picture_word_match_questions_school_id_fkey` FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `picture_word_match_questions` ADD CONSTRAINT `picture_word_match_questions_owner_user_id_fkey` FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
