CREATE TABLE "guest_cart_items" (
	"cartId" text,
	"variantId" integer,
	"quantity" integer NOT NULL,
	"priceAtAdd" integer NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_cart_items_pkey" PRIMARY KEY("cartId","variantId"),
	CONSTRAINT "guest_cart_items_quantity_check" CHECK ("quantity" between 1 and 10),
	CONSTRAINT "guest_cart_items_price_check" CHECK ("priceAtAdd" >= 0)
);
--> statement-breakpoint
CREATE TABLE "guest_carts" (
	"id" text PRIMARY KEY,
	"expiresAt" timestamp with time zone NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "guest_carts_expires_idx" ON "guest_carts" ("expiresAt");--> statement-breakpoint
ALTER TABLE "guest_cart_items" ADD CONSTRAINT "guest_cart_items_cartId_guest_carts_id_fkey" FOREIGN KEY ("cartId") REFERENCES "guest_carts"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "guest_cart_items" ADD CONSTRAINT "guest_cart_items_variantId_product_variants_id_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE CASCADE;