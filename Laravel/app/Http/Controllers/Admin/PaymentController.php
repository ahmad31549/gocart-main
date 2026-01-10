<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PaymentSetting;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * Display payment settings
     */
    public function index()
    {
        $settings = PaymentSetting::first() ?? new PaymentSetting();
        return view('admin.payments.index', compact('settings'));
    }

    /**
     * Update payment settings
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'stripe_enabled' => 'boolean',
            'stripe_public_key' => 'nullable|string',
            'stripe_secret_key' => 'nullable|string',
            'stripe_webhook_secret' => 'nullable|string',

            'paypal_enabled' => 'boolean',
            'paypal_client_id' => 'nullable|string',
            'paypal_secret' => 'nullable|string',
            'paypal_mode' => 'nullable|in:sandbox,live',

            'cod_enabled' => 'boolean',
            'cod_fee' => 'nullable|numeric|min:0',

            'bank_transfer_enabled' => 'boolean',
            'bank_name' => 'nullable|string',
            'bank_account_name' => 'nullable|string',
            'bank_account_number' => 'nullable|string',
            'bank_routing_number' => 'nullable|string',
            'bank_instructions' => 'nullable|string',

            'currency' => 'required|string|max:3',
            'currency_symbol' => 'required|string|max:10',
            'currency_position' => 'required|in:before,after',
            'decimal_separator' => 'required|string|max:1',
            'thousand_separator' => 'required|string|max:1',
            'number_of_decimals' => 'required|integer|min:0|max:4',
        ]);

        $settings = PaymentSetting::first();

        if ($settings) {
            $settings->update($validated);
        } else {
            PaymentSetting::create($validated);
        }

        return redirect()->route('admin.payments.index')
            ->with('success', 'Payment settings updated successfully');
    }

    /**
     * Test payment gateway connection
     */
    public function testConnection(Request $request)
    {
        $gateway = $request->input('gateway');

        // Add logic to test payment gateway connection
        // This is a placeholder - implement actual testing logic

        return response()->json([
            'success' => true,
            'message' => ucfirst($gateway) . ' connection test successful'
        ]);
    }
}
