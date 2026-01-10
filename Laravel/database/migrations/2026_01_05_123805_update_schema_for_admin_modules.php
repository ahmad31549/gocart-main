<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Update Admin Activities
        if (Schema::hasTable('admin_activities')) {
            Schema::table('admin_activities', function (Blueprint $table) {
                // Check and add missing columns
                if (!Schema::hasColumn('admin_activities', 'admin_id')) {
                    $table->string('admin_id')->nullable()->after('id');
                }
                if (!Schema::hasColumn('admin_activities', 'model')) {
                    $table->string('model')->nullable()->after('action');
                }
                if (!Schema::hasColumn('admin_activities', 'model_id')) {
                    $table->unsignedBigInteger('model_id')->nullable()->after('model');
                }
                if (!Schema::hasColumn('admin_activities', 'description')) {
                    $table->text('description')->nullable()->after('model_id');
                }
                if (!Schema::hasColumn('admin_activities', 'changes')) {
                    $table->json('changes')->nullable()->after('description');
                }
                if (!Schema::hasColumn('admin_activities', 'ip_address')) {
                    $table->string('ip_address')->nullable()->after('changes');
                }
                if (!Schema::hasColumn('admin_activities', 'user_agent')) {
                    $table->string('user_agent')->nullable()->after('ip_address');
                }

                // Drop old columns if they exist and are no longer needed (optional, keeping for safety)
                // $table->dropColumn(['adminName', 'adminEmail', 'adminRole', 'targetType', 'targetId', 'details']);
            });
        }

        // 2. Update Coupons
        if (Schema::hasTable('coupons')) {
            Schema::table('coupons', function (Blueprint $table) {
                if (!Schema::hasColumn('coupons', 'type')) {
                    $table->string('type')->default('percentage')->after('code');
                }
                if (!Schema::hasColumn('coupons', 'value')) {
                    $table->decimal('value', 10, 2)->default(0)->after('type');
                }
                if (!Schema::hasColumn('coupons', 'min_purchase')) {
                    $table->decimal('min_purchase', 10, 2)->nullable()->after('value');
                }
                if (!Schema::hasColumn('coupons', 'max_discount')) {
                    $table->decimal('max_discount', 10, 2)->nullable()->after('min_purchase');
                }
                if (!Schema::hasColumn('coupons', 'usage_limit')) {
                    $table->integer('usage_limit')->nullable();
                }
                if (!Schema::hasColumn('coupons', 'usage_per_user')) {
                    $table->integer('usage_per_user')->nullable();
                }
                if (!Schema::hasColumn('coupons', 'used_count')) {
                    $table->integer('used_count')->default(0);
                }
                if (!Schema::hasColumn('coupons', 'start_date')) {
                    $table->dateTime('start_date')->nullable();
                }
                if (!Schema::hasColumn('coupons', 'end_date')) {
                    $table->dateTime('end_date')->nullable();
                }
                if (!Schema::hasColumn('coupons', 'is_active')) {
                    $table->boolean('is_active')->default(true);
                }
                if (!Schema::hasColumn('coupons', 'applicable_products')) {
                    $table->json('applicable_products')->nullable();
                }
                if (!Schema::hasColumn('coupons', 'applicable_categories')) {
                    $table->json('applicable_categories')->nullable();
                }
            });
        }

        // 3. Update Banners
        if (Schema::hasTable('banners')) {
            Schema::table('banners', function (Blueprint $table) {
                if (!Schema::hasColumn('banners', 'mobile_image')) {
                    $table->string('mobile_image')->nullable()->after('image');
                }
                if (!Schema::hasColumn('banners', 'link_url')) {
                    $table->string('link_url')->nullable()->after('mobile_image');
                }
                if (!Schema::hasColumn('banners', 'link_text')) {
                    $table->string('link_text')->nullable()->after('link_url');
                }
                if (!Schema::hasColumn('banners', 'text_position')) {
                    $table->enum('text_position', ['left', 'center', 'right'])->default('center');
                }
                if (!Schema::hasColumn('banners', 'text_color')) {
                    $table->string('text_color')->default('#ffffff');
                }
                if (!Schema::hasColumn('banners', 'overlay_opacity')) {
                    $table->integer('overlay_opacity')->default(30);
                }
                if (!Schema::hasColumn('banners', 'sort_order')) {
                    $table->integer('sort_order')->default(0);
                }
                if (!Schema::hasColumn('banners', 'start_date')) {
                    $table->dateTime('start_date')->nullable();
                }
                if (!Schema::hasColumn('banners', 'end_date')) {
                    $table->dateTime('end_date')->nullable();
                }
            });
        }

        // 3a. Update Shipping Zones (Added)
        if (Schema::hasTable('shipping_zones')) {
            Schema::table('shipping_zones', function (Blueprint $table) {
                // Determine if we need to rename or add isActive/is_active
                if (Schema::hasColumn('shipping_zones', 'isActive') && !Schema::hasColumn('shipping_zones', 'is_active')) {
                     // We can stick to snake_case for new standard, so let's add is_active and map it, or just use one.
                     // For Laravel convention, snake_case is better.
                     $table->boolean('is_active')->default(true)->after('isActive');
                }

                if (!Schema::hasColumn('shipping_zones', 'description')) {
                    $table->text('description')->nullable()->after('name');
                }
                if (!Schema::hasColumn('shipping_zones', 'states')) {
                    $table->json('states')->nullable()->after('countries');
                }
                if (!Schema::hasColumn('shipping_zones', 'cities')) {
                    $table->json('cities')->nullable()->after('states');
                }
                if (!Schema::hasColumn('shipping_zones', 'postal_codes')) {
                    $table->json('postal_codes')->nullable()->after('cities');
                }
                if (!Schema::hasColumn('shipping_zones', 'sort_order')) {
                    $table->integer('sort_order')->default(0);
                }

                // If ID is string, we might need to change model to use string ids, OR change table to use bigInteger.
                // Assuming we keep existing table structure (String ID), we should update the Model later.
            });
        }

        // 3b. Update Shipping Rates (Added)
        if (Schema::hasTable('shipping_rates')) {
            Schema::table('shipping_rates', function (Blueprint $table) {
                if (!Schema::hasColumn('shipping_rates', 'shipping_zone_id')) {
                     // Original has zoneId (string), new expects shipping_zone_id (bigInt/string)
                     // Let's rely on model adjustment or add alias column
                     $table->string('shipping_zone_id')->nullable()->after('id');
                }

                if (!Schema::hasColumn('shipping_rates', 'description')) {
                    $table->text('description')->nullable()->after('name');
                }
                if (!Schema::hasColumn('shipping_rates', 'base_rate')) {
                    $table->decimal('base_rate', 10, 2)->default(0)->after('description');
                }
                if (!Schema::hasColumn('shipping_rates', 'per_kg_rate')) {
                    $table->decimal('per_kg_rate', 10, 2)->nullable()->after('base_rate');
                }
                if (!Schema::hasColumn('shipping_rates', 'free_shipping_threshold')) {
                    $table->decimal('free_shipping_threshold', 10, 2)->nullable()->after('per_kg_rate');
                }
                if (!Schema::hasColumn('shipping_rates', 'estimated_days_min')) {
                    $table->integer('estimated_days_min')->nullable();
                }
                if (!Schema::hasColumn('shipping_rates', 'estimated_days_max')) {
                     $table->integer('estimated_days_max')->nullable();
                }
                if (Schema::hasColumn('shipping_rates', 'isActive') && !Schema::hasColumn('shipping_rates', 'is_active')) {
                     $table->boolean('is_active')->default(true);
                }
                if (!Schema::hasColumn('shipping_rates', 'sort_order')) {
                    $table->integer('sort_order')->default(0);
                }
            });
        }

        // 3c. Update Contact Page (Added)
        if (Schema::hasTable('contact_page')) {
            Schema::table('contact_page', function (Blueprint $table) {
                if (!Schema::hasColumn('contact_page', 'page_title')) {
                    // Check if heroTitle exists to copy or just add
                    $table->string('page_title')->default('Contact Us')->after('id');
                }
                if (!Schema::hasColumn('contact_page', 'page_subtitle')) {
                    $table->text('page_subtitle')->nullable()->after('page_title');
                }
                 // Add other missing columns from ContactPage model fillable
                $columns = ['city', 'state', 'country', 'postal_code', 'map_latitude', 'map_longitude', 'map_zoom', 'show_map', 'facebook_url', 'twitter_url', 'instagram_url', 'linkedin_url', 'whatsapp_number', 'meta_title', 'meta_description'];
                foreach ($columns as $col) {
                     if (!Schema::hasColumn('contact_page', $col)) {
                         if (str_contains($col, 'map') || str_contains($col, 'latitude') || str_contains($col, 'longitude')) {
                             $table->decimal($col, 10, 7)->nullable();
                         } elseif ($col === 'map_zoom') {
                             $table->integer($col)->default(15);
                         } elseif ($col === 'show_map') {
                             $table->boolean($col)->default(true);
                         } else {
                             $table->string($col)->nullable();
                         }
                     }
                }
            });
        }

        // 4. Update Payment Settings
        if (Schema::hasTable('payment_settings')) {
            Schema::table('payment_settings', function (Blueprint $table) {
                // Add any missing columns based on new model
                $columns = [
                    'stripe_public_key', 'stripe_secret_key', 'stripe_webhook_secret',
                    'paypal_client_id', 'paypal_secret', 'paypal_mode',
                    'cod_fee', 'bank_transfer_enabled', 'bank_name',
                    'bank_account_name', 'bank_account_number', 'bank_routing_number',
                    'bank_instructions', 'currency', 'currency_symbol',
                    'currency_position', 'decimal_separator', 'thousand_separator',
                    'number_of_decimals'
                ];

                foreach ($columns as $column) {
                    if (!Schema::hasColumn('payment_settings', $column)) {
                        if (str_contains($column, 'enabled') || str_contains($column, 'mode')) {
                             // simplistic type guessing
                             if (str_contains($column, 'mode')) {
                                 $table->string('paypal_mode')->default('sandbox');
                             } else {
                                 $table->boolean($column)->default(false);
                             }
                        } elseif (str_contains($column, 'fee')) {
                            $table->decimal($column, 10, 2)->default(0);
                        } elseif (str_contains($column, 'decimals')) {
                             $table->integer($column)->default(2);
                        } else {
                             $table->string($column)->nullable();
                        }
                    }
                }
            });
        }

        // 5. Create Reviews Table (if not exists) or drop and recreate to ensure schema match
        if (!Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table) {
                $table->id();
                $table->foreignId('product_id')->constrained()->onDelete('cascade');
                $table->foreignId('user_id')->constrained()->onDelete('cascade');
                $table->foreignId('order_id')->nullable()->constrained()->onDelete('set null');
                $table->integer('rating'); // 1-5 stars
                $table->string('title')->nullable();
                $table->text('comment')->nullable();
                $table->json('images')->nullable();
                $table->boolean('is_verified_purchase')->default(false);
                $table->boolean('is_approved')->default(false);
                $table->integer('helpful_count')->default(0);
                $table->integer('not_helpful_count')->default(0);
                $table->text('admin_response')->nullable();
                $table->timestamp('admin_response_at')->nullable();
                $table->timestamps();

                $table->index(['product_id', 'is_approved']);
                $table->index(['user_id', 'created_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // We can't easily reverse schema updates without knowing exact prior state
        Schema::dropIfExists('reviews');
    }
};
