<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FooterSetting extends Model
{
    protected $fillable = [
        'id', 'description', 'socialFacebook', 'socialInstagram', 'socialTwitter', 
        'socialLinkedin', 'col1Title', 'col1Links', 'col2Title', 'col2Links', 
        'col3Title', 'contactPhone', 'contactEmail', 'contactAddress', 'copyright'
    ];

    protected $casts = [
        'col1Links' => 'array',
        'col2Links' => 'array',
    ];

    public $incrementing = false;
    protected $keyType = 'string';
}
