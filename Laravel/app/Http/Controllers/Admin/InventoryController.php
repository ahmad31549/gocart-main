<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query();

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%");
        }

        // Filter by Status
        if ($request->filled('status')) {
            switch ($request->status) {
                case 'low_stock':
                    $query->where('stockQuantity', '<=', 10)->where('stockQuantity', '>', 0);
                    break;
                case 'out_of_stock':
                    $query->where('stockQuantity', '<=', 0);
                    break;
                case 'in_stock':
                    $query->where('stockQuantity', '>', 10);
                    break;
            }
        }

        // Sorting
        $sort = $request->get('sort', 'updated_at');
        $direction = $request->get('direction', 'desc');
        $query->orderBy($sort, $direction);

        $products = $query->paginate(20)->withQueryString();

        // Stats
        $stats = [
            'total_items' => Product::sum('stockQuantity'),
            'low_stock_count' => Product::where('stockQuantity', '<=', 10)->where('stockQuantity', '>', 0)->count(),
            'out_of_stock_count' => Product::where('stockQuantity', '<=', 0)->count(),
            'total_value' => Product::sum(DB::raw('price * stockQuantity')),
        ];

        return view('admin.inventory.index', compact('products', 'stats'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'stockQuantity' => 'required|integer|min:0',
        ]);

        $product->update([
            'stockQuantity' => $validated['stockQuantity']
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Stock updated successfully',
                'new_stock' => $product->stockQuantity,
                'status_html' => $this->getStatusHtml($product)
            ]);
        }

        return back()->with('success', 'Stock updated successfully');
    }

    private function getStatusHtml($product)
    {
        if ($product->stockQuantity <= 0) {
            return '<span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-100">Out of Stock</span>';
        } elseif ($product->stockQuantity <= 10) {
            return '<span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">Low Stock</span>';
        } else {
            return '<span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">In Stock</span>';
        }
    }
}
