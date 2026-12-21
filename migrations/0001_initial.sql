CREATE TABLE IF NOT EXISTS `clicks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`label` text NOT NULL,
	`provider` text NOT NULL,
	`time` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `mail` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`note` text NOT NULL,
	`time` text NOT NULL,
	`status` text NOT NULL
);
CREATE INDEX IF NOT EXISTS mail_kind_email_time ON mail(kind,email,time);
