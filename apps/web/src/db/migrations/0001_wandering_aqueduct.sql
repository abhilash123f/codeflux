ALTER TABLE `files` ADD `name` text NOT NULL;--> statement-breakpoint
ALTER TABLE `files` ADD `extension` text;--> statement-breakpoint
ALTER TABLE `files` ADD `size_bytes` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `files` ADD `is_directory` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `files` DROP COLUMN `size`;--> statement-breakpoint
ALTER TABLE `projects` ADD `main_language` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `updated_at` integer DEFAULT (unixepoch()) NOT NULL;