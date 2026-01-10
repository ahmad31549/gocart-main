<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Banner;
use App\Models\Category;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function index()
    {
        $products = Product::with('ratings')
            ->orderBy('created_at', 'desc')
            ->take(20)
            ->get();

        $banners = Banner::where('isActive', true)->get()->keyBy('location');
        $categories = Category::all();

        return view('home', compact('products', 'banners', 'categories'));
    }
}
