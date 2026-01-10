<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactPage;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    /**
     * Display contact page settings
     */
    public function index()
    {
        $contact = ContactPage::first() ?? new ContactPage();
        return view('admin.contact.index', compact('contact'));
    }

    /**
     * Update contact page settings
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'page_title' => 'required|string|max:255',
            'page_subtitle' => 'nullable|string',
            'email' => 'required|email',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'map_latitude' => 'nullable|numeric',
            'map_longitude' => 'nullable|numeric',
            'map_zoom' => 'nullable|integer|min:1|max:20',
            'show_map' => 'boolean',
            'business_hours' => 'nullable|string',
            'facebook_url' => 'nullable|url',
            'twitter_url' => 'nullable|url',
            'instagram_url' => 'nullable|url',
            'linkedin_url' => 'nullable|url',
            'whatsapp_number' => 'nullable|string|max:50',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string',
        ]);

        $contact = ContactPage::first();

        if ($contact) {
            $contact->update($validated);
        } else {
            ContactPage::create($validated);
        }

        return redirect()->route('admin.contact.index')
            ->with('success', 'Contact page updated successfully');
    }
}
