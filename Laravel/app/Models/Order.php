<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'id', 'total', 'status', 'user_id', 'address_id', 'isPaid',
        'paymentMethod', 'isCouponUsed', 'coupon', 'shippingCost'
    ];

    protected $casts = [
        'coupon' => 'array',
        'isPaid' => 'boolean',
        'isCouponUsed' => 'boolean',
    ];

    public $incrementing = false;
    protected $keyType = 'string';

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function address()
    {
        return $this->belongsTo(Address::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function refund()
    {
        return $this->hasOne(Refund::class);
    }
}
