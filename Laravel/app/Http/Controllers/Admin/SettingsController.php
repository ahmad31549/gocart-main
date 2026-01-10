<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function index()
    {
        $settings = \App\Models\WebsiteSetting::first() ?? new \App\Models\WebsiteSetting();
        return view('admin.settings.index', compact('settings'));
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'siteTitlePart1' => 'required|string',
            'siteTitlePart2' => 'required|string',
            'siteTitleColor1' => 'nullable|string',
            'siteTitleColor2' => 'nullable|string',
            'metaTitle' => 'nullable|string',
            'metaDescription' => 'nullable|string',
            'whatsappNumber' => 'nullable|string',
        ]);

        $settings = \App\Models\WebsiteSetting::first();

        if ($settings) {
            $settings->update($validated);
        } else {
            \App\Models\WebsiteSetting::create(array_merge($validated, ['id' => 'website_v1']));
        }

        // Handle File uploads (logos) could be added here later

        return back()->with('success', 'Website settings updated successfully.');
    }
}
