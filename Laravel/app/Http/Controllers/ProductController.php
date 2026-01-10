<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        try {
            $category = $request->query('category');
            $search = $request->query('search');

            $query = Product::with(['category', 'ratings.user']);

            if ($category) {
                $query->whereHas('category', function ($q) use ($category) {
                    $q->where('name', 'like', '%' . $category . '%');
                });
            }

            if ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', '%' . $search . '%')
                      ->orWhere('description', 'like', '%' . $search . '%');
                });
            }

            $products = $query->orderBy('created_at', 'desc')->get();

            $formattedProducts = $products->map(function ($product) {
                $images = $product->images;
                if (empty($images)) {
                    $images = ['/default-product.png'];
                }

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'description' => $product->description,
                    'mrp' => $product->mrp,
                    'price' => $product->price,
                    'images' => $images,
                    'video' => $product->video,
                    'category' => $product->category,
                    'inStock' => $product->inStock,
                    'stockQuantity' => $product->stockQuantity,
                    'rating' => $product->ratings,
                    'createdAt' => $product->created_at
                ];
            });

            return response()->json(['products' => $formattedProducts], 200);
        } catch (\Exception $e) {
            return response()->json(['products' => [], 'error' => $e->getMessage()], 200);
        }
    }

    public function show($id)
    {
        $product = Product::with(['category', 'ratings.user'])->findOrFail($id);
        
        $relatedProducts = Product::where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(4)
            ->get();

        return view('product-details', compact('product', 'relatedProducts'));
    }
}
