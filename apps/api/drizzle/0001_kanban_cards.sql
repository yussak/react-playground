CREATE TABLE "kanban_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "kanban_cards_status_check" CHECK ("kanban_cards"."status" in ('todo', 'in_progress', 'done')),
	CONSTRAINT "kanban_cards_position_check" CHECK ("kanban_cards"."position" >= 0)
);
