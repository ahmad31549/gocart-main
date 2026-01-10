<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AboutController extends Controller
{
    public function index()
    {
        $about = \App\Models\AboutPage::first() ?? new \App\Models\AboutPage();
        return view('admin.about.index', compact('about'));
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'heroTitle' => 'required|string',
            'heroSubtitle' => 'nullable|string',
            'missionTitle' => 'nullable|string',
            'missionContent' => 'required|string',
            'missionQuote' => 'nullable|string',
            'location' => 'nullable|string',
            'businessHours' => 'nullable|string',
            'mapEmbedUrl' => 'nullable|string',
        ]);

        $about = \App\Models\AboutPage::first();
        if ($about) {
            $about->update($validated);
        } else {
            \App\Models\AboutPage::create(array_merge($validated, ['id' => 'about_v1']));
        }

        return back()->with('success', 'About page updated successfully.');
    }
}
