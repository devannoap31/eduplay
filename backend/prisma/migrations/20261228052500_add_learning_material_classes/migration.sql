-- CreateTable
CREATE TABLE `learning_material_classes` (
    `id` VARCHAR(191) NOT NULL,
    `material_id` VARCHAR(191) NOT NULL,
    `class_id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `learning_material_classes_class_id_idx`(`class_id`),
    UNIQUE INDEX `learning_material_classes_material_id_class_id_key`(`material_id`, `class_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `learning_material_classes` ADD CONSTRAINT `learning_material_classes_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `learning_materials`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `learning_material_classes` ADD CONSTRAINT `learning_material_classes_class_id_fkey` FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
