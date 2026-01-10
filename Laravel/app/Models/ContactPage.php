<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactPage extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'contact_page';

    protected $fillable = [
        'heroTitle',
        'heroSubtitle',
        'page_title',
        'page_subtitle',
        'email',
        'phone',
        'address',
        'city',
        'state',
        'country',
        'postal_code',
        'map_latitude',
        'map_longitude',
        'map_zoom',
        'show_map',
        'business_hours',
        'facebook_url',
        'twitter_url',
        'instagram_url',
        'linkedin_url',
        'whatsapp_number',
        'meta_title',
        'meta_description',
    ];

    protected $casts = [
        'map_latitude' => 'decimal:7',
        'map_longitude' => 'decimal:7',
        'show_map' => 'boolean',
    ];

    /**
     * Get full address
     */
    public function getFullAddressAttribute()
    {
        $parts = array_filter([
            $this->address,
            $this->city,
            $this->state,
            $this->postal_code,
            $this->country,
        ]);

        return implode(', ', $parts);
    }

    /**
     * Get social media links
     */
    public function getSocialLinksAttribute()
    {
        return array_filter([
            'facebook' => $this->facebook_url,
            'twitter' => $this->twitter_url,
            'instagram' => $this->instagram_url,
            'linkedin' => $this->linkedin_url,
        ]);
    }
}
