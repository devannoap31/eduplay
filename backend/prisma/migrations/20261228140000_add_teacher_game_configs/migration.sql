-- CreateTable
CREATE TABLE `teacher_game_configs` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `game_slug` VARCHAR(191) NOT NULL,
    `config_data` JSON NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `teacher_game_configs_game_slug_idx`(`game_slug`),
    UNIQUE INDEX `teacher_game_configs_user_id_game_slug_key`(`user_id`, `game_slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `teacher_game_configs` ADD CONSTRAINT `teacher_game_configs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
