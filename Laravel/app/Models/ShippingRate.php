<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingRate extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'zoneId',
        'shipping_zone_id',
        'name',
        'description',
        'base_rate',
        'per_kg_rate',
        'free_shipping_threshold',
        'estimated_days_min',
        'estimated_days_max',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'base_rate' => 'decimal:2',
        'per_kg_rate' => 'decimal:2',
        'free_shipping_threshold' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    /**
     * Get the shipping zone
     */
    public function shippingZone()
    {
        return $this->belongsTo(ShippingZone::class, 'zoneId');
    }

    /**
     * Calculate shipping cost
     */
    public function calculateCost($orderTotal, $weight = 0)
    {
        // Free shipping if threshold met
        if ($this->free_shipping_threshold && $orderTotal >= $this->free_shipping_threshold) {
            return 0;
        }

        $cost = $this->base_rate;

        // Add weight-based cost
        if ($this->per_kg_rate && $weight > 0) {
            $cost += ($weight * $this->per_kg_rate);
        }

        return $cost;
    }

    /**
     * Get estimated delivery range
     */
    public function getEstimatedDelivery()
    {
        if ($this->estimated_days_min && $this->estimated_days_max) {
            return "{$this->estimated_days_min}-{$this->estimated_days_max} days";
        } elseif ($this->estimated_days_min) {
            return "{$this->estimated_days_min}+ days";
        } elseif ($this->estimated_days_max) {
            return "Up to {$this->estimated_days_max} days";
        }

        return "Standard delivery";
    }
}
