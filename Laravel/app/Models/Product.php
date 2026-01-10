<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'id', 'name', 'description', 'mrp', 'price', 'images', 'video',
        'category_id', 'subcategory_id', 'inStock', 'stockQuantity', 'lowStockThreshold'
    ];

    protected $casts = [
        'images' => 'array',
        'inStock' => 'boolean',
        'stockQuantity' => 'integer',
        'lowStockThreshold' => 'integer',
    ];

    public $incrementing = false;
    protected $keyType = 'string';

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategory()
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function ratings()
    {
        return $this->hasMany(Rating::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
