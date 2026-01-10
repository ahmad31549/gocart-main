<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ShippingZone;
use App\Models\ShippingRate;
use Illuminate\Http\Request;

class ShippingController extends Controller
{
    /**
     * Display shipping settings
     */
    public function index()
    {
        $zones = ShippingZone::with('shippingRates')->orderBy('sort_order')->get();
        return view('admin.shipping.index', compact('zones'));
    }

    /**
     * Store a new shipping zone
     */
    public function storeZone(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'countries' => 'nullable|array',
            'states' => 'nullable|array',
            'cities' => 'nullable|array',
            'postal_codes' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        ShippingZone::create($validated);

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping zone created successfully');
    }

    /**
     * Update a shipping zone
     */
    public function updateZone(Request $request, $id)
    {
        $zone = ShippingZone::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'countries' => 'nullable|array',
            'states' => 'nullable|array',
            'cities' => 'nullable|array',
            'postal_codes' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $zone->update($validated);

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping zone updated successfully');
    }

    /**
     * Delete a shipping zone
     */
    public function destroyZone($id)
    {
        $zone = ShippingZone::findOrFail($id);
        $zone->delete();

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping zone deleted successfully');
    }

    /**
     * Store a new shipping rate
     */
    public function storeRate(Request $request)
    {
        $validated = $request->validate([
            'shipping_zone_id' => 'required|exists:shipping_zones,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'base_rate' => 'required|numeric|min:0',
            'per_kg_rate' => 'nullable|numeric|min:0',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
            'estimated_days_min' => 'nullable|integer|min:1',
            'estimated_days_max' => 'nullable|integer|min:1',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        ShippingRate::create($validated);

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping rate created successfully');
    }

    /**
     * Update a shipping rate
     */
    public function updateRate(Request $request, $id)
    {
        $rate = ShippingRate::findOrFail($id);

        $validated = $request->validate([
            'shipping_zone_id' => 'required|exists:shipping_zones,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'base_rate' => 'required|numeric|min:0',
            'per_kg_rate' => 'nullable|numeric|min:0',
            'free_shipping_threshold' => 'nullable|numeric|min:0',
            'estimated_days_min' => 'nullable|integer|min:1',
            'estimated_days_max' => 'nullable|integer|min:1',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $rate->update($validated);

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping rate updated successfully');
    }

    /**
     * Delete a shipping rate
     */
    public function destroyRate($id)
    {
        $rate = ShippingRate::findOrFail($id);
        $rate->delete();

        return redirect()->route('admin.shipping.index')
            ->with('success', 'Shipping rate deleted successfully');
    }

    /**
     * Toggle zone status
     */
    public function toggleZoneStatus($id)
    {
        $zone = ShippingZone::findOrFail($id);
        $zone->is_active = !$zone->is_active;
        $zone->save();

        return back()->with('success', 'Zone status updated successfully');
    }

    /**
     * Toggle rate status
     */
    public function toggleRateStatus($id)
    {
        $rate = ShippingRate::findOrFail($id);
        $rate->is_active = !$rate->is_active;
        $rate->save();

        return back()->with('success', 'Rate status updated successfully');
    }
}
