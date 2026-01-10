<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EcommerceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Settings
        \App\Models\WebsiteSetting::updateOrCreate(['id' => '1'], [
            'siteTitlePart1' => 'ROYAL&LUXURY',
            'siteTitlePart2' => 'DECORE',
            'siteTitleColor1' => '#1e293b',
            'siteTitleColor2' => '#dc2626',
            'metaTitle' => 'ROYAL&LUXURY DECORE | Premium Home Decor',
            'metaDescription' => 'Transform your living space with our exclusive collection of luxury home decor.',
            'whatsappNumber' => '923001234567',
        ]);

        \App\Models\FooterSetting::updateOrCreate(['id' => '1'], [
            'description' => 'Exquisite handcrafted pieces designed to bring timeless elegance and sophistication to your home.',
            'col1Title' => 'Collections',
            'col2Title' => 'Customer Care',
            'col3Title' => 'Get in Touch',
            'contactPhone' => '+92 300 1234567',
            'contactEmail' => 'info@royalluxurydecor.com',
            'copyright' => '© 2025 ROYAL&LUXURY DECORE. All Rights Reserved.',
        ]);

        \App\Models\AnnouncementBar::updateOrCreate(['id' => '1'], [
            'message' => '✨ Grand Winter Sale: Up to 40% OFF on all Luxury Vases! ✨',
            'buttonText' => 'Shop Now',
            'buttonLink' => '/shop',
            'bgColor' => '#dc2626',
            'textColor' => '#ffffff',
            'isVisible' => true,
        ]);

        // Categories
        $categories = [
            ['id' => 'cat_1', 'name' => 'Luxury Vases', 'description' => 'Hand-painted ceramic and glass vases.'],
            ['id' => 'cat_2', 'name' => 'Oil Paintings', 'description' => 'Masterpiece canvas art for your walls.'],
            ['id' => 'cat_3', 'name' => 'Wall Clocks', 'description' => 'Elegant timekeeping for premium interiors.'],
            ['id' => 'cat_4', 'name' => 'Sculptures', 'description' => 'Modern and classic artistic sculptures.'],
        ];

        foreach ($categories as $cat) {
            \App\Models\Category::updateOrCreate(['id' => $cat['id']], $cat);
        }

        // Products
        $products = [
            [
                'id' => 'prod_1',
                'name' => 'Imperial Golden Vase',
                'description' => 'A stunning 24k gold-rimmed ceramic vase featuring intricate floral motifs. Perfect as a center piece for your dining table or living room mantle.',
                'price' => 25000,
                'mrp' => 35000,
                'category_id' => 'cat_1',
                'images' => json_encode(['/logo.png']),
                'inStock' => true,
                'stockQuantity' => 15,
            ],
            [
                'id' => 'prod_2',
                'name' => 'Abstract Midnight Oil Painting',
                'description' => 'Original hand-painted abstract oil painting on canvas. Features deep blue and indigo tones with golden splashes.',
                'price' => 45000,
                'mrp' => 60000,
                'category_id' => 'cat_2',
                'images' => json_encode(['/logo.png']),
                'inStock' => true,
                'stockQuantity' => 5,
            ],
            [
                'id' => 'prod_3',
                'name' => 'Royal Vintage Wall Clock',
                'description' => 'Over-sized 30-inch diameter wall clock with a distressed bronze finish and roman numerals.',
                'price' => 18500,
                'mrp' => 22000,
                'category_id' => 'cat_3',
                'images' => json_encode(['/logo.png']),
                'inStock' => true,
                'stockQuantity' => 20,
            ],
            [
                'id' => 'prod_4',
                'name' => 'Serenity Marble Sculpture',
                'description' => 'Hand-carved white marble sculpture representing peace and tranquility. A perfect addition to a minimalist office or home gallery.',
                'price' => 75000,
                'mrp' => 95000,
                'category_id' => 'cat_4',
                'images' => json_encode(['/logo.png']),
                'inStock' => true,
                'stockQuantity' => 3,
            ],
        ];

        foreach ($products as $prod) {
            \App\Models\Product::updateOrCreate(['id' => $prod['id']], $prod);
        }

        // Admin User
        \App\Models\Admin::updateOrCreate(['email' => 'admin@royalluxurydecor.com'], [
            'id' => 'admin_1',
            'name' => 'Super Admin',
            'password' => \Illuminate\Support\Facades\Hash::make('Admin@123'),
            'role' => 'SUPER_ADMIN',
            'isActive' => true,
        ]);
    }
}
