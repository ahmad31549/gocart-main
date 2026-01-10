<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutPage extends Model
{
    protected $table = 'about_page';

    protected $fillable = [
        'heroTitle',
        'heroSubtitle',
        'missionTitle',
        'missionContent',
        'missionQuote',
        'values',
        'whyChooseUs',
        'location',
        'businessHours',
        'mapEmbedUrl'
    ];

    protected $casts = [
        'values' => 'array',
        'whyChooseUs' => 'array'
    ];

    public $incrementing = false;
    protected $keyType = 'string';
}
