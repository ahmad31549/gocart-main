<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\Admin\AdminController;

use App\Http\Controllers\Admin\Auth\LoginController;

Route::get('/', [HomeController::class, 'index']);
Route::get('/shop', [ShopController::class, 'index'])->name('shop');
Route::get('/product/{id}', [ProductController::class, 'show'])->name('product.show');

// Redirect generic login to admin login for now to prevent errors
Route::get('/login', function () {
    return redirect()->route('admin.login');
})->name('login');

Route::prefix('admin')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('admin.login');
    Route::post('/login', [LoginController::class, 'login']);
    Route::post('/logout', [LoginController::class, 'logout'])->name('admin.logout');

    Route::middleware('auth:admin')->group(function () {
        Route::get('/', [AdminController::class, 'index'])->name('admin.dashboard');

        Route::name('admin.')->group(function () {
            // Products & Categories
            Route::resource('products', \App\Http\Controllers\Admin\ProductController::class);

            // Inventory
            Route::get('/inventory', [\App\Http\Controllers\Admin\InventoryController::class, 'index'])->name('inventory.index');
            Route::put('/inventory/{product}', [\App\Http\Controllers\Admin\InventoryController::class, 'update'])->name('inventory.update');

            Route::resource('categories', \App\Http\Controllers\Admin\CategoryController::class);

            // Orders
            Route::resource('orders', \App\Http\Controllers\Admin\OrderController::class)->only(['index', 'show', 'update']);

            // Users & Customers
            Route::resource('users', \App\Http\Controllers\Admin\UserController::class)->only(['index', 'show', 'destroy']);
            Route::post('users/{user}/block', [\App\Http\Controllers\Admin\UserController::class, 'toggleBlock'])->name('users.block');

            // Coupons
            Route::resource('coupons', \App\Http\Controllers\Admin\CouponController::class);
            Route::post('coupons/{coupon}/toggle-status', [\App\Http\Controllers\Admin\CouponController::class, 'toggleStatus'])->name('coupons.toggle-status');

            // Reviews
            Route::resource('reviews', \App\Http\Controllers\Admin\ReviewController::class)->except(['create', 'store']);
            Route::post('reviews/{review}/approve', [\App\Http\Controllers\Admin\ReviewController::class, 'approve'])->name('reviews.approve');
            Route::post('reviews/{review}/reject', [\App\Http\Controllers\Admin\ReviewController::class, 'reject'])->name('reviews.reject');
            Route::post('reviews/bulk-approve', [\App\Http\Controllers\Admin\ReviewController::class, 'bulkApprove'])->name('reviews.bulk-approve');
            Route::post('reviews/bulk-delete', [\App\Http\Controllers\Admin\ReviewController::class, 'bulkDelete'])->name('reviews.bulk-delete');

            // Banners
            Route::resource('banners', \App\Http\Controllers\Admin\BannerController::class);
            Route::post('banners/{banner}/toggle-status', [\App\Http\Controllers\Admin\BannerController::class, 'toggleStatus'])->name('banners.toggle-status');
            Route::post('banners/update-order', [\App\Http\Controllers\Admin\BannerController::class, 'updateOrder'])->name('banners.update-order');

            // Shipping
            Route::get('/shipping', [\App\Http\Controllers\Admin\ShippingController::class, 'index'])->name('shipping.index');
            Route::post('/shipping/zones', [\App\Http\Controllers\Admin\ShippingController::class, 'storeZone'])->name('shipping.zones.store');
            Route::put('/shipping/zones/{zone}', [\App\Http\Controllers\Admin\ShippingController::class, 'updateZone'])->name('shipping.zones.update');
            Route::delete('/shipping/zones/{zone}', [\App\Http\Controllers\Admin\ShippingController::class, 'destroyZone'])->name('shipping.zones.destroy');
            Route::post('/shipping/zones/{zone}/toggle-status', [\App\Http\Controllers\Admin\ShippingController::class, 'toggleZoneStatus'])->name('shipping.zones.toggle-status');
            Route::post('/shipping/rates', [\App\Http\Controllers\Admin\ShippingController::class, 'storeRate'])->name('shipping.rates.store');
            Route::put('/shipping/rates/{rate}', [\App\Http\Controllers\Admin\ShippingController::class, 'updateRate'])->name('shipping.rates.update');
            Route::delete('/shipping/rates/{rate}', [\App\Http\Controllers\Admin\ShippingController::class, 'destroyRate'])->name('shipping.rates.destroy');
            Route::post('/shipping/rates/{rate}/toggle-status', [\App\Http\Controllers\Admin\ShippingController::class, 'toggleRateStatus'])->name('shipping.rates.toggle-status');

            // Payments
            Route::get('/payments', [\App\Http\Controllers\Admin\PaymentController::class, 'index'])->name('payments.index');
            Route::post('/payments', [\App\Http\Controllers\Admin\PaymentController::class, 'update'])->name('payments.update');
            Route::post('/payments/test-connection', [\App\Http\Controllers\Admin\PaymentController::class, 'testConnection'])->name('payments.test-connection');

            // Activity Log
            Route::get('/activity-log', [\App\Http\Controllers\Admin\ActivityLogController::class, 'index'])->name('activity-log.index');
            Route::get('/activity-log/{activity}', [\App\Http\Controllers\Admin\ActivityLogController::class, 'show'])->name('activity-log.show');
            Route::delete('/activity-log/{activity}', [\App\Http\Controllers\Admin\ActivityLogController::class, 'destroy'])->name('activity-log.destroy');
            Route::post('/activity-log/clear', [\App\Http\Controllers\Admin\ActivityLogController::class, 'clear'])->name('activity-log.clear');

            // Contact Page
            Route::get('/contact', [\App\Http\Controllers\Admin\ContactController::class, 'index'])->name('contact.index');
            Route::post('/contact', [\App\Http\Controllers\Admin\ContactController::class, 'update'])->name('contact.update');

            // Settings
            Route::get('/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'index'])->name('settings.index');
            Route::post('/settings', [\App\Http\Controllers\Admin\SettingsController::class, 'update'])->name('settings.update');

            // Profile
            Route::get('/profile', [\App\Http\Controllers\Admin\ProfileController::class, 'index'])->name('profile.index');
            Route::post('/profile', [\App\Http\Controllers\Admin\ProfileController::class, 'update'])->name('profile.update');

            // Footer
            Route::get('/footer', [\App\Http\Controllers\Admin\FooterController::class, 'index'])->name('footer.index');
            Route::post('/footer', [\App\Http\Controllers\Admin\FooterController::class, 'update'])->name('footer.update');

            // About
            Route::get('/about', [\App\Http\Controllers\Admin\AboutController::class, 'index'])->name('about.index');
            Route::post('/about', [\App\Http\Controllers\Admin\AboutController::class, 'update'])->name('about.update');

            // Announcements
            Route::get('/announcements', [\App\Http\Controllers\Admin\AnnouncementController::class, 'index'])->name('announcements.index');
            Route::post('/announcements', [\App\Http\Controllers\Admin\AnnouncementController::class, 'store'])->name('announcements.store');
            Route::put('/announcements/{announcement}', [\App\Http\Controllers\Admin\AnnouncementController::class, 'update'])->name('announcements.update');
            Route::delete('/announcements/{announcement}', [\App\Http\Controllers\Admin\AnnouncementController::class, 'destroy'])->name('announcements.destroy');
        });
    });
});
