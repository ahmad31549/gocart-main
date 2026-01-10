<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSetting extends Model
{
    protected $fillable = [
        'id', 'siteTitlePart1', 'siteTitlePart2', 'siteTitleColor1', 'siteTitleColor2', 
        'siteLogo', 'siteFavicon', 'metaTitle', 'metaDescription', 'whatsappNumber'
    ];

    public $incrementing = false;
    protected $keyType = 'string';
}
