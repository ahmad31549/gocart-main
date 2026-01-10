<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Admin extends Authenticatable
{
    use Notifiable;

    protected $fillable = ['id', 'email', 'password', 'name', 'role', 'isActive'];
    protected $hidden = ['password'];
    protected $casts = [
        'isActive' => 'boolean',
        'password' => 'hashed',
    ];

    public $incrementing = false;
    protected $keyType = 'string';

    public function activities()
    {
        return $this->hasMany(AdminActivity::class, 'adminId');
    }
}
