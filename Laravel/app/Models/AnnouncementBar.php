<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnnouncementBar extends Model
{
    protected $fillable = [
        'id', 'message', 'buttonText', 'buttonLink', 'bgColor', 'textColor', 'isVisible'
    ];

    protected $casts = [
        'isVisible' => 'boolean',
    ];

    public $incrementing = false;
    protected $keyType = 'string';
}
