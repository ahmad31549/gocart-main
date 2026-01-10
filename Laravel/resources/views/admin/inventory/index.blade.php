@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Inventory Management</h1>
            <p class="text-slate-500 text-sm">Track and update product stock levels</p>
        </div>
        <div class="flex gap-3">
             <form action="{{ route('admin.inventory.index') }}" method="GET" class="relative">
                <input type="text" name="search" value="{{ request('search') }}" placeholder="Search products..." class="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-64 text-sm transition shadow-sm">
                <svg class="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </form>
        </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <div class="text-slate-500 text-sm font-bold mb-2">Total Items</div>
            <div class="text-3xl font-bold text-slate-800">{{ number_format($stats['total_items']) }}</div>
        </div>
        <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div class="absolute right-0 top-0 w-24 h-24 bg-red-50 rounded-full -mr-8 -mt-8"></div>
            <div class="relative z-10">
                <div class="text-red-500 text-sm font-bold mb-2">Out of Stock</div>
                <div class="text-3xl font-bold text-red-600">{{ number_format($stats['out_of_stock_count']) }}</div>
            </div>
        </div>
        <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
             <div class="absolute right-0 top-0 w-24 h-24 bg-amber-50 rounded-full -mr-8 -mt-8"></div>
             <div class="relative z-10">
                <div class="text-amber-500 text-sm font-bold mb-2">Low Stock</div>
                <div class="text-3xl font-bold text-amber-600">{{ number_format($stats['low_stock_count']) }}</div>
            </div>
        </div>
        <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <div class="text-slate-500 text-sm font-bold mb-2">Inventory Value</div>
            <div class="text-3xl font-bold text-emerald-600">PKR {{ number_format($stats['total_value']) }}</div>
        </div>
    </div>

    <!-- Filters -->
    <div class="flex gap-2 overflows-x-auto pb-2">
        <a href="{{ route('admin.inventory.index') }}"
           class="px-4 py-2 rounded-xl text-sm font-bold transition {{ !request('status') ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
           All Items
        </a>
        <a href="{{ route('admin.inventory.index', ['status' => 'low_stock']) }}"
           class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'low_stock' ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
           Low Stock
        </a>
        <a href="{{ route('admin.inventory.index', ['status' => 'out_of_stock']) }}"
           class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'out_of_stock' ? 'bg-red-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
           Out of Stock
        </a>
         <a href="{{ route('admin.inventory.index', ['status' => 'in_stock']) }}"
           class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'in_stock' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
           In Stock
        </a>
    </div>

    <!-- Inventory Table -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-widest bg-slate-50/50">
                        <th class="px-8 py-5 font-bold">Product</th>
                        <th class="px-8 py-5 font-bold">Category</th>
                        <th class="px-8 py-5 font-bold">Price</th>
                        <th class="px-8 py-5 font-bold">Current Stock</th>
                        <th class="px-8 py-5 font-bold">Status</th>
                        <th class="px-8 py-5 font-bold text-right">Update</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($products as $product)
                        <tr class="hover:bg-slate-50 transition group" x-data="{ stock: {{ $product->stockQuantity }}, original: {{ $product->stockQuantity }}, loading: false }">
                            <td class="px-8 py-5">
                                <div class="flex items-center gap-4">
                                    <div class="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden relative border border-slate-200 shrink-0">
                                         @php $images = is_string($product->images) ? json_decode($product->images) : $product->images; @endphp
                                        <img src="{{ Str::startsWith($images[0] ?? '', '/') ? ($images[0] ?? '') : asset('uploads/' . ($images[0] ?? 'logo.png')) }}" class="w-full h-full object-cover">
                                    </div>
                                    <div class="min-w-0">
                                        <h4 class="font-bold text-slate-800 text-sm truncate max-w-[200px]" title="{{ $product->name }}">{{ $product->name }}</h4>
                                        <a href="{{ route('admin.products.edit', $product->id) }}" class="text-indigo-600 text-xs hover:underline mt-0.5 inline-block">View Details</a>
                                    </div>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="flex flex-col">
                                    <span class="font-mono text-slate-400 text-xs">#{{ substr($product->id, -6) }}</span>
                                    <span class="text-slate-600 font-bold text-xs mt-1">{{ $product->category->name ?? 'Uncategorized' }}</span>
                                </div>
                            </td>
                             <td class="px-8 py-5 font-bold text-slate-800">
                                PKR {{ number_format($product->price) }}
                            </td>
                            <td class="px-8 py-5">
                                <form @submit.prevent="
                                    loading = true;
                                    fetch('/admin/inventory/{{ $product->id }}', {
                                        method: 'PUT',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'X-CSRF-TOKEN': '{{ csrf_token() }}',
                                            'Accept': 'application/json'
                                        },
                                        body: JSON.stringify({ stockQuantity: stock })
                                    })
                                    .then(res => res.json())
                                    .then(data => {
                                        loading = false;
                                        if(data.success) {
                                            original = stock;
                                            $el.closest('tr').querySelector('.status-cell').innerHTML = data.status_html;
                                            // Optional: Show toast
                                        } else {
                                            alert('Error updating stock');
                                        }
                                    })
                                    .catch(err => { loading = false; alert('Failed to update'); });
                                " class="flex items-center gap-2">
                                    <div class="relative w-24">
                                        <input type="number" x-model="stock" min="0" class="w-full px-3 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition text-center font-mono font-bold text-slate-700"
                                            :class="{'border-indigo-500': stock != original, 'border-slate-200': stock == original}">
                                    </div>
                                    <button type="submit" x-show="stock != original" x-transition class="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg">
                                        <svg x-show="!loading" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                                        <div x-show="loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    </button>
                                </form>
                            </td>
                            <td class="px-8 py-5 status-cell">
                                @if($product->stockQuantity <= 0)
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-100">Out of Stock</span>
                                @elseif($product->stockQuantity <= 10)
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">Low Stock</span>
                                @else
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">In Stock</span>
                                @endif
                            </td>
                            <td class="px-8 py-5 text-right">
                                <a href="{{ route('admin.products.edit', $product->id) }}" class="p-2 text-slate-400 hover:text-indigo-600 transition inline-block">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="p-20 text-center text-slate-400">
                                <p>No products found matching your criteria</p>
                                <a href="{{ route('admin.products.create') }}" class="mt-4 inline-block text-indigo-600 font-bold text-sm hover:underline">Add New Product</a>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <!-- Pagination -->
        @if($products->hasPages())
            <div class="p-6 border-t border-slate-50">
                {{ $products->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
