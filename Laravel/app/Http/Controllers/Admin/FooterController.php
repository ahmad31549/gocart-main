<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class FooterController extends Controller
{
    public function index()
    {
        $footer = \App\Models\FooterSetting::first() ?? new \App\Models\FooterSetting();
        return view('admin.footer.index', compact('footer'));
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'description' => 'required|string',
            'socialFacebook' => 'nullable|string',
            'socialInstagram' => 'nullable|string',
            'socialTwitter' => 'nullable|string',
            'socialLinkedin' => 'nullable|string',
            'col1Title' => 'required|string',
            'col1Links' => 'nullable|array',
            'col2Title' => 'required|string',
            'col2Links' => 'nullable|array',
            'col3Title' => 'required|string',
            'contactPhone' => 'nullable|string',
            'contactEmail' => 'nullable|string',
            'contactAddress' => 'nullable|string',
            'copyright' => 'required|string',
        ]);

        $footer = \App\Models\FooterSetting::first();
        if ($footer) {
            $footer->update($validated);
        } else {
            \App\Models\FooterSetting::create(array_merge($validated, ['id' => 'footer_v1']));
        }

        return back()->with('success', 'Footer settings updated successfully.');
    }
}
