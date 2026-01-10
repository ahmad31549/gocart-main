@extends('layouts.app')

@section('content')
<div class="bg-white min-h-screen" x-data="{ showFilters: false, sortDropdown: false }">
    <div class="max-w-[1800px] mx-auto px-4 lg:px-8 py-8">
        
        <!-- Shop Header & Toolbar -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
            <div>
                <h1 class="text-3xl font-bold text-slate-900">Shop Collection</h1>
                <p class="text-slate-500 text-sm mt-1">Showing {{ $products->firstItem() ?? 0 }} - {{ $products->lastItem() ?? 0 }} of {{ $products->total() }} items</p>
            </div>

            <div class="flex items-center gap-3">
                <button @click="showFilters = !showFilters" class="flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 hover:border-slate-900 transition font-medium text-sm">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
                    Filters
                </button>

                <div class="relative">
                    <button @click="sortDropdown = !sortDropdown" @click.away="sortDropdown = false" class="flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 hover:border-slate-900 transition font-medium text-sm">
                        Sort: {{ request('sort') == 'low-high' ? 'Price Low-High' : (request('sort') == 'high-low' ? 'Price High-Low' : 'Newest') }}
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                    </button>
                    <div x-show="sortDropdown" class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden py-1">
                        <a href="{{ request()->fullUrlWithQuery(['sort' => 'newest']) }}" class="block px-4 py-2.5 text-sm hover:bg-slate-50">Newest First</a>
                        <a href="{{ request()->fullUrlWithQuery(['sort' => 'low-high']) }}" class="block px-4 py-2.5 text-sm hover:bg-slate-50">Price: Low to High</a>
                        <a href="{{ request()->fullUrlWithQuery(['sort' => 'high-low']) }}" class="block px-4 py-2.5 text-sm hover:bg-slate-50">Price: High to Low</a>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex gap-10">
            <!-- Sidebar Filters -->
            <aside class="w-64 flex-shrink-0 hidden lg:block" x-show="showFilters" x-transition>
                <div class="sticky top-32 space-y-8">
                    <!-- Categories -->
                    <div>
                        <h3 class="font-bold text-slate-900 uppercase text-xs tracking-widest mb-4">Categories</h3>
                        <div class="space-y-2">
                            <a href="{{ request()->fullUrlWithQuery(['category' => 'All']) }}" class="flex items-center justify-between text-sm py-2 {{ request('category', 'All') == 'All' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600' }}">
                                All Products
                            </a>
                            @foreach($categories as $category)
                                <a href="{{ request()->fullUrlWithQuery(['category' => $category->id]) }}" class="flex items-center justify-between text-sm py-2 {{ request('category') == $category->id ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600' }}">
                                    {{ $category->name }}
                                </a>
                            @endforeach
                        </div>
                    </div>

                    <!-- Price Filter -->
                    <div>
                        <h3 class="font-bold text-slate-900 uppercase text-xs tracking-widest mb-4">Price Range</h3>
                        <form action="{{ route('shop') }}" method="GET" class="space-y-4">
                            @if(request('category')) <input type="hidden" name="category" value="{{ request('category') }}"> @endif
                            @if(request('sort')) <input type="hidden" name="sort" value="{{ request('sort') }}"> @endif
                            <div class="flex items-center gap-2">
                                <input type="number" name="min_price" placeholder="Min" value="{{ request('min_price') }}" class="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-slate-900 outline-none">
                                <span class="text-slate-300">-</span>
                                <input type="number" name="max_price" placeholder="Max" value="{{ request('max_price') }}" class="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-slate-900 outline-none">
                            </div>
                            <button type="submit" class="w-full bg-slate-900 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition">Apply Filters</button>
                        </form>
                    </div>
                </div>
            </aside>

            <!-- Products Grid -->
            <div class="flex-1">
                @if($products->count() > 0)
                    <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-6 gap-y-10">
                        @foreach($products as $product)
                            @php
                                $images = is_string($product->images) ? json_decode($product->images) : $product->images;
                                $firstImage = $images[0] ?? '/logo.png';
                            @endphp
                            <div class="group">
                                <a href="/product/{{ $product->id }}" class="block">
                                    <div class="relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-slate-50">
                                        <img src="{{ Str::startsWith($firstImage, '/') ? $firstImage : asset('uploads/' . $firstImage) }}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700">
                                        <div class="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition"></div>
                                    </div>
                                </a>
                                <div class="mt-5 px-1">
                                    <p class="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{{ $product->category->name ?? 'Decor' }}</p>
                                    <a href="/product/{{ $product->id }}" class="block mt-1">
                                        <h3 class="font-bold text-slate-800 truncate group-hover:text-red-600 transition">{{ $product->name }}</h3>
                                    </a>
                                    <div class="flex items-center justify-between mt-3">
                                        <div class="flex flex-col">
                                            <span class="text-slate-900 font-bold">PKR {{ number_format($product->price) }}</span>
                                            @if($product->mrp > $product->price)
                                                <span class="text-slate-300 line-through text-[10px]">PKR {{ number_format($product->mrp) }}</span>
                                            @endif
                                        </div>
                                        <button class="bg-slate-900 text-white p-2.5 rounded-xl hover:bg-red-600 transition shadow-lg">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        @endforeach
                    </div>

                    <!-- Pagination -->
                    <div class="mt-20">
                        {{ $products->appends(request()->query())->links() }}
                    </div>
                @else
                    <div class="text-center py-40 bg-slate-50 rounded-[3rem]">
                        <svg class="w-20 h-20 text-slate-200 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                        <h2 class="text-2xl font-bold text-slate-900">No products found</h2>
                        <p class="text-slate-500 mt-2">Try changing your filters or search term</p>
                        <a href="/shop" class="inline-block bg-slate-900 text-white px-8 py-3 mt-8 rounded-xl font-bold">Clear All Filters</a>
                    </div>
                @endif
            </div>
        </div>
    </div>
</div>
@endsection
