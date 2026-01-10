<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class ViewServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        \Illuminate\Support\Facades\View::composer(['layouts.*', 'home'], function ($view) {
            $settings = \App\Models\WebsiteSetting::first();
            $footerData = \App\Models\FooterSetting::first();

            // Get current UTC time for consistent comparison
            $now = now();

            $announcement = \App\Models\Announcement::where('is_active', true)
                ->where(function($query) use ($now) {
                    $query->whereNull('start_date')
                          ->orWhere('start_date', '<=', $now);
                })
                ->where(function($query) use ($now) {
                    $query->whereNull('end_date')
                          ->orWhere('end_date', '>=', $now);
                })
                ->latest()
                ->first();

            $view->with([
                'siteSettings' => $settings,
                'footerData' => $footerData,
                'announcement' => $announcement,
            ]);
        });
    }


}
