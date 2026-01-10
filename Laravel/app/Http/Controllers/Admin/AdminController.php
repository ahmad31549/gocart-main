<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Product;
use App\Models\Order;
use App\Models\User;
use App\Models\OrderItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function index(Request $request)
    {
        $range = $request->get('range', '7d');
        $now = Carbon::now();
        $startDate = $now->copy()->subDays(7);
        $endDate = $now->copy();

        switch ($range) {
            case 'today':
                $startDate = $now->copy()->startOfDay();
                $endDate = $now->copy()->endOfDay();
                break;
            case 'yesterday':
                $startDate = $now->copy()->subDay()->startOfDay();
                $endDate = $now->copy()->subDay()->endOfDay();
                break;
            case 'this_month':
                $startDate = $now->copy()->startOfMonth();
                break;
            case 'last_month':
                $startDate = $now->copy()->subMonth()->startOfMonth();
                $endDate = $now->copy()->subMonth()->endOfMonth();
                break;
            case '6m':
                $startDate = $now->copy()->subMonths(6);
                break;
            case 'last_year':
                $startDate = $now->copy()->subYear()->startOfYear();
                $endDate = $now->copy()->subYear()->endOfYear();
                break;
            case 'all':
                $startDate = Carbon::create(2000, 1, 1);
                break;
        }

        $summary = [
            'totalRevenue' => Order::where('status', '!=', 'CANCELED')
                ->whereBetween('created_at', [$startDate, $endDate])
                ->sum('total'),
            'totalOrders' => Order::whereBetween('created_at', [$startDate, $endDate])->count(),
            'totalCustomers' => User::whereBetween('created_at', [$startDate, $endDate])->count(),
        ];
        $summary['averageOrderValue'] = $summary['totalOrders'] > 0 ? $summary['totalRevenue'] / $summary['totalOrders'] : 0;

        $orderStatusData = Order::select('status', DB::raw('count(*) as value'))
            ->whereBetween('created_at', [$startDate, $endDate])
            ->groupBy('status')
            ->get();

        $recentOrders = Order::with('user')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        $lowStockProducts = Product::where('stockQuantity', '<=', 10)
            ->orderBy('stockQuantity', 'asc')
            ->take(5)
            ->get();

        // Simple sales data for chart
        $salesData = Order::select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total) as revenue')
            )
            ->where('status', '!=', 'CANCELED')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get()
            ->map(function($item) {
                return [
                    'name' => Carbon::parse($item->date)->format('M d'),
                    'revenue' => (float)$item->revenue
                ];
            });

        $topProducts = OrderItem::select('product_id', DB::raw('SUM(quantity) as sales'), DB::raw('SUM(price * quantity) as revenue'))
            ->whereHas('order', function($q) use ($startDate, $endDate) {
                $q->whereBetween('created_at', [$startDate, $endDate])
                  ->where('status', '!=', 'CANCELED');
            })
            ->groupBy('product_id')
            ->orderBy('revenue', 'desc')
            ->take(5)
            ->with(['product' => function($q) {
                $q->select('id', 'name', 'images');
            }])
            ->get()
            ->map(function($item) {
                $images = is_string($item->product->images ?? '[]') ? json_decode($item->product->images ?? '[]') : ($item->product->images ?? []);
                return [
                    'name' => $item->product->name ?? 'Unknown',
                    'sales' => $item->sales,
                    'revenue' => $item->revenue,
                    'image' => $images[0] ?? null
                ];
            });

        return view('admin.dashboard', compact('summary', 'orderStatusData', 'recentOrders', 'lowStockProducts', 'salesData', 'topProducts', 'range'));
    }
}
