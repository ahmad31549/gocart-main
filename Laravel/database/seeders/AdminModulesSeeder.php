<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Coupon;
use App\Models\ShippingZone;
use App\Models\ShippingRate;
use App\Models\Banner;
use App\Models\PaymentSetting;
use App\Models\ContactPage;
use App\Models\Review;
use App\Models\Order;
use App\Models\Address;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AdminModulesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Truncate tables to allow fresh seeding
        Schema::disableForeignKeyConstraints();
        Review::truncate();
        Order::truncate();
        Address::truncate();
        ContactPage::truncate();
        PaymentSetting::truncate();
        Banner::truncate();
        Coupon::truncate();
        ShippingRate::truncate();
        ShippingZone::truncate();
        Schema::enableForeignKeyConstraints();

        // 1. Create Test Users
        $users = [
            [
                'id' => 1,
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'password' => Hash::make('password'),
            ],
            [
                'id' => 2,
                'name' => 'Jane Smith',
                'email' => 'jane@example.com',
                'password' => Hash::make('password'),
            ],
            [
                'id' => 3,
                'name' => 'Alice Johnson',
                'email' => 'alice@example.com',
                'password' => Hash::make('password'),
            ]
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(['email' => $userData['email']], $userData);
        }

        // 2. Shipping Zones & Rates
        $zoneDomestic = ShippingZone::create([
            'name' => 'Domestic (Pakistan)',
            'description' => 'Delivery within Pakistan',
            'countries' => ['PK'],
            'isActive' => true,
            'sort_order' => 1
        ]);

        ShippingRate::create([
            'zoneId' => $zoneDomestic->id,
            'shipping_zone_id' => $zoneDomestic->id,
            'name' => 'Standard Shipping',
            'rate' => 200,
            'estimatedDays' => 5,
            'is_active' => true
        ]);

        ShippingRate::create([
            'zoneId' => $zoneDomestic->id,
            'shipping_zone_id' => $zoneDomestic->id,
            'name' => 'Express Delivery',
            'rate' => 500,
            'estimatedDays' => 2,
            'is_active' => true
        ]);

        // 3. Coupons
        Coupon::create([
            'code' => 'WELCOME10',
            'type' => 'percentage',
            'value' => 10,
            'discount' => 10,
            'discountType' => 'percentage',
            'forNewUser' => true,
            'isPublic' => true,
            'expiresAt' => Carbon::now()->addYear(),
            'max_discount' => 1000,
            'min_purchase' => 0,
            'description' => '10% off for new customers',
            'usage_limit' => 1000,
            'start_date' => Carbon::now(),
            'end_date' => Carbon::now()->addYear(),
            'is_active' => true
        ]);

        Coupon::create([
            'code' => 'FLASHSALE',
            'type' => 'fixed',
            'value' => 500,
            'discount' => 500,
            'discountType' => 'fixed',
            'forNewUser' => false,
            'isPublic' => true,
            'expiresAt' => Carbon::now()->addDays(7),
            'min_purchase' => 5000,
            'description' => 'Flat 500 off on orders above 5000',
            'usage_limit' => 100,
            'start_date' => Carbon::now(),
            'end_date' => Carbon::now()->addDays(7),
            'is_active' => true
        ]);

        // 4. Banners
        Banner::create([
            'title' => 'New Luxury Collection',
            'subtitle' => 'Elevate your home aesthetics',
            'location' => 'home_slider_1',
            'image' => 'banners/banner1.jpg', // Placeholder
            'text_position' => 'left',
            'link_url' => '/shop',
            'link_text' => 'Discover Now',
            'sort_order' => 1,
            'isActive' => true
        ]);

        Banner::create([
            'title' => 'Winter Clearance',
            'subtitle' => 'Up to 50% Off',
            'location' => 'home_slider_2',
            'image' => 'banners/banner2.jpg', // Placeholder
            'text_position' => 'center',
            'link_url' => '/shop?sort=sale',
            'link_text' => 'Shop Sale',
            'sort_order' => 2,
            'isActive' => true
        ]);

        // 5. Payment Settings
        PaymentSetting::create([
            'codEnabled' => true,
            'cod_fee' => 0,
            'bank_transfer_enabled' => true,
            'bank_name' => 'Meezan Bank',
            'bank_account_name' => 'Gocart Store',
            'bank_account_number' => '01010101010101',
            'currency' => 'PKR',
            'currency_symbol' => 'Rs.',
            'currency_position' => 'before'
        ]);

        // 6. Contact Page
        ContactPage::create([
            'page_title' => 'Get in Touch',
            'heroTitle' => 'Get in Touch', // Legacy field required by DB
            'heroSubtitle' => 'We are here to help you create your dream home.', // Legacy field required by DB
            'page_subtitle' => 'We are here to help you create your dream home.',
            'email' => 'support@royalluxurydecor.com',
            'phone' => '+92 300 1234567',
            'address' => '123 Luxury Lane, Phase 6, DHA',
            'city' => 'Lahore',
            'state' => 'Punjab',
            'country' => 'Pakistan',
            'show_map' => true,
            'businessHours' => 'Mon - Sat: 10:00 AM - 8:00 PM'
        ]);

        // 7. Orders & Reviews
        // Create addresses first
        $address1 = Address::create([
            'id' => 'addr_1',
            'user_id' => 1,
            'name' => 'Home',
            'email' => 'john@example.com',
            'street' => '123 Main St',
            'city' => 'Lahore',
            'state' => 'Punjab',
            'zip' => '54000',
            'country' => 'Pakistan',
            'phone' => '03001234567'
        ]);

        // Create Order 1 (Completed)
        $order1 = Order::create([
            'id' => 'ord_' . uniqid(),
            'user_id' => 1,
            'address_id' => 'addr_1',
            'total' => 35200,
            'status' => 'DELIVERED',
            'isPaid' => true,
            'paymentMethod' => 'card',
            'shippingCost' => 200,
            'created_at' => Carbon::now()->subDays(5)
        ]);

        // Create Reviews for Order 1
        Review::create([
            'product_id' => 'prod_1',
            'user_id' => 1,
            'order_id' => $order1->id,
            'rating' => 5,
            'title' => 'Exquisite quality!',
            'comment' => 'The Imperial Golden Vase is even more beautiful in person. The gold rim is very premium.',
            'is_verified_purchase' => true,
            'is_approved' => true,
            'created_at' => Carbon::now()->subDays(2)
        ]);

        Review::create([
            'product_id' => 'prod_3',
            'user_id' => 2,
            'rating' => 4,
            'title' => 'Great clock',
            'comment' => 'Looks very royal on my wall. Shipping was bit slow but worth it.',
            'is_verified_purchase' => false,
            'is_approved' => false,
            'created_at' => Carbon::now()->subDay()
        ]);

        // Create Order 2 (Processing)
        $order2 = Order::create([
            'id' => 'ord_' . uniqid(),
            'user_id' => 2,
            'address_id' => 'addr_1', // Reusing address/user for simplicity
            'total' => 18500,
            'status' => 'PROCESSING',
            'isPaid' => false,
            'paymentMethod' => 'cod',
            'shippingCost' => 200,
            'created_at' => Carbon::now()->subHours(2)
        ]);

        // Create Reviews for Order 2
        Review::create([
            'product_id' => 'prod_2',
            'user_id' => 2,
            'order_id' => $order2->id,
            'rating' => 5,
            'title' => 'Masterpiece',
            'comment' => 'The abstract midnight oil painting is a true masterpiece. Highly recommended!',
            'is_verified_purchase' => true,
            'is_approved' => true,
            'created_at' => Carbon::now()->subMinutes(30)
        ]);

        $this->command->info('Admin modules seeded successfully!');
    }
}
