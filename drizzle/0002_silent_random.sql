ALTER TABLE `users` MODIFY COLUMN `openId` varchar(512) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `passwordHash` varchar(128);--> statement-breakpoint
ALTER TABLE `users` ADD `passwordSalt` varchar(64);