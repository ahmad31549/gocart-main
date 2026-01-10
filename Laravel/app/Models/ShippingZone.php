<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingZone extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'name',
        'description',
        'countries',
        'states',
        'cities',
        'postal_codes',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'countries' => 'array',
        'states' => 'array',
        'cities' => 'array',
        'postal_codes' => 'array',
        'is_active' => 'boolean',
    ];

    /**
     * Get the shipping rates for this zone
     */
    public function shippingRates()
    {
        return $this->hasMany(ShippingRate::class);
    }

    /**
     * Get active shipping rates
     */
    public function activeRates()
    {
        return $this->shippingRates()->where('is_active', true)->orderBy('sort_order');
    }

    /**
     * Check if location matches this zone
     */
    public function matchesLocation($country, $state = null, $city = null, $postalCode = null)
    {
        if (!$this->is_active) {
            return false;
        }

        // Check country
        if ($this->countries && !in_array($country, $this->countries)) {
            return false;
        }

        // Check state
        if ($this->states && $state && !in_array($state, $this->states)) {
            return false;
        }

        // Check city
        if ($this->cities && $city && !in_array($city, $this->cities)) {
            return false;
        }

        // Check postal code (basic pattern matching)
        if ($this->postal_codes && $postalCode) {
            $matches = false;
            foreach ($this->postal_codes as $pattern) {
                if (fnmatch($pattern, $postalCode)) {
                    $matches = true;
                    break;
                }
            }
            if (!$matches) {
                return false;
            }
        }

        return true;
    }
}
