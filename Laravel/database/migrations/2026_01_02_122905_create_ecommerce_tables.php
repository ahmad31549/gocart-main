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
        Schema::create('categories', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->timestamps();
        });

        Schema::create('subcategories', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('category_id');
            $table->timestamps();

            $table->foreign('category_id')->references('id')->on('categories')->onDelete('cascade');
            $table->unique(['name', 'category_id']);
        });

        Schema::create('products', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->text('description');
            $table->double('mrp');
            $table->double('price');
            $table->json('images')->default('[]');
            $table->string('video')->nullable();
            $table->string('category_id');
            $table->string('subcategory_id')->nullable();
            $table->boolean('inStock')->default(true);
            $table->integer('stockQuantity')->default(0);
            $table->integer('lowStockThreshold')->default(10);
            $table->timestamps();

            $table->foreign('category_id')->references('id')->on('categories');
            $table->foreign('subcategory_id')->references('id')->on('subcategories');
        });

        Schema::create('product_variants', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('product_id');
            $table->string('name'); // e.g., "Size", "Color"
            $table->string('value'); // e.g., "Large", "Red"
            $table->double('price')->nullable();
            $table->integer('stock')->default(0);
            $table->timestamps();

            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
        });

        Schema::create('addresses', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('user_id');
            $table->string('name');
            $table->string('email');
            $table->string('street');
            $table->string('city');
            $table->string('state');
            $table->string('zip');
            $table->string('country');
            $table->string('phone');
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->double('total');
            $table->string('status')->default('ORDER_PLACED');
            $table->string('user_id');
            $table->string('address_id');
            $table->boolean('isPaid')->default(false);
            $table->string('paymentMethod');
            $table->boolean('isCouponUsed')->default(false);
            $table->json('coupon')->default('{}');
            $table->double('shippingCost')->default(0);
            $table->timestamps();

            $table->foreign('address_id')->references('id')->on('addresses');
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->string('order_id');
            $table->string('product_id');
            $table->integer('quantity');
            $table->double('price');

            $table->primary(['order_id', 'product_id']);
            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
        });

        Schema::create('ratings', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->integer('rating');
            $table->text('review');
            $table->string('user_id');
            $table->string('product_id');
            $table->string('order_id');
            $table->timestamps();

            $table->unique(['user_id', 'product_id', 'order_id']);
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
        });

        Schema::create('coupons', function (Blueprint $table) {
            $table->string('code')->primary();
            $table->string('description');
            $table->double('discount');
            $table->string('discountType')->default('percentage');
            $table->boolean('forNewUser');
            $table->boolean('forMember')->default(false);
            $table->boolean('isPublic');
            $table->dateTime('expiresAt');
            $table->timestamps();
        });

        Schema::create('admins', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('email')->unique();
            $table->string('password');
            $table->string('name');
            $table->string('role')->default('admin');
            $table->boolean('isActive')->default(true);
            $table->timestamps();
        });

        Schema::create('admin_activities', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('adminId');
            $table->string('adminName');
            $table->string('adminEmail');
            $table->string('adminRole');
            $table->string('action');
            $table->string('targetType')->nullable();
            $table->string('targetId')->nullable();
            $table->json('details')->nullable();
            $table->timestamps();

            $table->foreign('adminId')->references('id')->on('admins')->onDelete('cascade');
        });

        Schema::create('shipping_zones', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->json('countries')->default('[]');
            $table->boolean('isActive')->default(true);
            $table->timestamps();
        });

        Schema::create('shipping_rates', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('zoneId');
            $table->string('name');
            $table->double('minOrderValue')->nullable();
            $table->double('maxOrderValue')->nullable();
            $table->double('rate');
            $table->integer('estimatedDays');
            $table->boolean('isActive')->default(true);
            $table->timestamps();

            $table->foreign('zoneId')->references('id')->on('shipping_zones')->onDelete('cascade');
        });

        Schema::create('payment_settings', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('stripePublishableKey')->nullable();
            $table->string('stripeSecretKey')->nullable();
            $table->boolean('codEnabled')->default(true);
            $table->boolean('stripeEnabled')->default(false);
            $table->timestamps();
        });

        Schema::create('website_settings', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('siteTitlePart1')->default('ROYAL&LUXURY');
            $table->string('siteTitlePart2')->default('DECORE');
            $table->string('siteTitleColor1')->default('#1e293b');
            $table->string('siteTitleColor2')->default('#dc2626');
            $table->string('siteLogo')->nullable();
            $table->string('siteFavicon')->nullable();
            $table->string('metaTitle')->nullable();
            $table->string('metaDescription')->nullable();
            $table->string('whatsappNumber')->nullable();
            $table->timestamps();
        });

        Schema::create('banners', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('location')->unique();
            $table->string('title')->nullable();
            $table->string('subtitle')->nullable();
            $table->text('description')->nullable();
            $table->string('price')->nullable();
            $table->string('buttonText')->nullable();
            $table->string('buttonLink')->nullable();
            $table->string('image');
            $table->string('bgColor')->nullable();
            $table->string('textColor')->nullable();
            $table->boolean('isActive')->default(true);
            $table->timestamps();
        });

        Schema::create('refunds', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('order_id')->unique();
            $table->double('amount');
            $table->text('reason');
            $table->string('status')->default('pending');
            $table->dateTime('processedAt')->nullable();
            $table->timestamps();

            $table->foreign('order_id')->references('id')->on('orders');
        });

        Schema::create('footer_settings', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->text('description');
            $table->string('socialFacebook')->nullable();
            $table->string('socialInstagram')->nullable();
            $table->string('socialTwitter')->nullable();
            $table->string('socialLinkedin')->nullable();
            $table->string('col1Title')->default('PRODUCTS');
            $table->json('col1Links')->default('[]');
            $table->string('col2Title')->default('WEBSITE?');
            $table->json('col2Links')->default('[]');
            $table->string('col3Title')->default('CONTACT');
            $table->string('contactPhone')->nullable();
            $table->string('contactEmail')->nullable();
            $table->string('contactAddress')->nullable();
            $table->string('copyright')->default('Copyright 2025 © ROYAL&LUXURY DECORE All Right Reserved.');
            $table->timestamps();
        });

        Schema::create('announcement_bars', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->text('message');
            $table->string('buttonText')->nullable();
            $table->string('buttonLink')->nullable();
            $table->string('bgColor')->default('#a855f7');
            $table->string('textColor')->default('#ffffff');
            $table->boolean('isVisible')->default(true);
            $table->timestamps();
        });

        Schema::create('about_page', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->text('heroTitle');
            $table->text('heroSubtitle');
            $table->string('missionTitle')->nullable();
            $table->text('missionContent');
            $table->text('missionQuote');
            $table->json('values')->default('[]');
            $table->json('whyChooseUs')->default('[]');
            $table->string('location')->nullable();
            $table->string('businessHours')->nullable();
            $table->text('mapEmbedUrl')->nullable();
            $table->timestamps();
        });

        Schema::create('contact_page', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->text('heroTitle');
            $table->text('heroSubtitle');
            $table->string('address')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('businessHours')->nullable();
            $table->text('mapEmbedUrl')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contact_page');
        Schema::dropIfExists('about_page');
        Schema::dropIfExists('announcement_bars');
        Schema::dropIfExists('footer_settings');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('banners');
        Schema::dropIfExists('website_settings');
        Schema::dropIfExists('payment_settings');
        Schema::dropIfExists('shipping_rates');
        Schema::dropIfExists('shipping_zones');
        Schema::dropIfExists('admin_activities');
        Schema::dropIfExists('admins');
        Schema::dropIfExists('coupons');
        Schema::dropIfExists('ratings');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('addresses');
        Schema::dropIfExists('product_variants');
        Schema::dropIfExists('products');
        Schema::dropIfExists('subcategories');
        Schema::dropIfExists('categories');
    }
};
