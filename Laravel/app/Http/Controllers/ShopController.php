<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;

class ShopController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category');

        if ($request->has('category') && $request->category != 'All') {
            $query->where('category_id', $request->category)
                  ->orWhereHas('category', function($q) use ($request) {
                      $q->where('name', $request->category);
                  });
        }

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        if ($request->has('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->has('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        $sort = $request->get('sort', 'newest');
        if ($sort == 'low-high') {
            $query->orderBy('price', 'asc');
        } elseif ($sort == 'high-low') {
            $query->orderBy('price', 'desc');
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $products = $query->paginate(24);
        $categories = Category::all();

        return view('shop', compact('products', 'categories'));
    }
}
