@extends('layouts.app')

@section('content')
<div class="px-4 sm:px-6">
    <!-- Hero Section -->
    <div class="flex flex-col xl:flex-row gap-6 max-w-7xl mx-auto my-8 lg:my-12">
        <!-- Main Banner -->
        @php
            $main = $banners['main'] ?? (object)[
                'title' => 'ROYAL & LUXURY DECOR',
                'subtitle' => 'Timeless Elegance',
                'description' => 'Transform Your Home with Exquisite Handcrafted Pieces',
                'price' => 'Starting PKR 15,000',
                'buttonText' => 'EXPLORE COLLECTION',
                'buttonLink' => '/shop',
                'image' => '/logo.png',
                'bgColor' => '#7c2d12',
                'textColor' => '#fef3c7'
            ];
        @endphp
        <div class="relative flex-1 flex flex-col rounded-[2rem] overflow-hidden group min-h-[400px]" style="background-color: {{ $main->bgColor }}">
            <div class="p-8 sm:p-12 lg:p-16 z-10">
                @if($main->description)
                    <div class="inline-flex items-center gap-3 bg-white/20 backdrop-blur-sm pr-4 p-1 rounded-full text-xs sm:text-sm mb-6 text-white border border-white/10">
                        <span class="bg-white px-3 py-1 rounded-full text-slate-900 text-[10px] font-bold">EXCLUSIVE</span> 
                        {{ $main->description }}
                    </div>
                @endif
                <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight max-w-lg" style="color: {{ $main->textColor }}">
                    {{ $main->title }}
                </h1>
                <div class="mt-8 space-y-1" style="color: {{ $main->textColor }}">
                    <p class="text-lg opacity-90">{{ $main->subtitle }}</p>
                    <p class="text-3xl font-semibold">{{ $main->price }}</p>
                </div>
                <a href="{{ $main->buttonLink }}" class="inline-block bg-white text-slate-900 px-10 py-4 mt-10 rounded-xl font-bold hover:scale-105 transition shadow-2xl">
                    {{ $main->buttonText }}
                </a>
            </div>
            <img src="{{ Str::startsWith($main->image, '/') ? $main->image : asset('uploads/' . $main->image) }}" class="absolute bottom-0 right-0 h-4/5 w-auto object-contain pointer-events-none opacity-90 group-hover:scale-105 transition duration-700">
        </div>

        <!-- Side Banners -->
        <div class="flex flex-col md:flex-row xl:flex-col gap-6 w-full xl:max-w-md">
            @php
                $side1 = $banners['side-top'] ?? (object)[
                    'title' => 'Antique Vases',
                    'subtitle' => 'Heritage Collection',
                    'image' => '/logo.png',
                    'bgColor' => '#78350f',
                    'textColor' => '#fffbeb',
                    'buttonLink' => '/shop'
                ];
                $side2 = $banners['side-bottom'] ?? (object)[
                    'title' => 'Oil Paintings',
                    'subtitle' => 'Exclusive Gallery',
                    'image' => '/logo.png',
                    'bgColor' => '#1e1b4b',
                    'textColor' => '#fef3c7',
                    'buttonLink' => '/shop'
                ];
            @endphp
            <!-- Top Side -->
            <a href="{{ $side1->buttonLink }}" class="flex-1 rounded-[2rem] p-8 flex items-center justify-between group overflow-hidden transition hover:shadow-2xl" style="background-color: {{ $side1->bgColor }}">
                <div class="z-10">
                    <h3 class="text-2xl font-bold leading-tight" style="color: {{ $side1->textColor }}">{{ $side1->title }}</h3>
                    <p class="mt-4 flex items-center gap-2 font-medium opacity-80" style="color: {{ $side1->textColor }}">
                        {{ $side1->subtitle }} <svg class="w-5 h-5 group-hover:translate-x-2 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                    </p>
                </div>
                <img src="{{ Str::startsWith($side1->image, '/') ? $side1->image : asset('uploads/' . $side1->image) }}" class="h-32 w-32 object-contain group-hover:rotate-12 transition duration-500">
            </a>
            <!-- Bottom Side -->
            <a href="{{ $side2->buttonLink }}" class="flex-1 rounded-[2rem] p-8 flex items-center justify-between group overflow-hidden transition hover:shadow-2xl" style="background-color: {{ $side2->bgColor }}">
                <div class="z-10">
                    <h3 class="text-2xl font-bold leading-tight" style="color: {{ $side2->textColor }}">{{ $side2->title }}</h3>
                    <p class="mt-4 flex items-center gap-2 font-medium opacity-80" style="color: {{ $side2->textColor }}">
                        {{ $side2->subtitle }} <svg class="w-5 h-5 group-hover:translate-x-2 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                    </p>
                </div>
                <img src="{{ Str::startsWith($side2->image, '/') ? $side2->image : asset('uploads/' . $side2->image) }}" class="h-32 w-32 object-contain group-hover:rotate-12 transition duration-500">
            </a>
        </div>
    </div>

    <!-- Categories Marquee -->
    <div class="max-w-7xl mx-auto my-20">
        <div class="text-center mb-10">
            <p class="text-indigo-600 font-bold tracking-widest text-xs uppercase mb-2">Curated Collections</p>
            <h2 class="text-3xl font-bold text-slate-900">Explore by Category</h2>
        </div>

        <div class="relative overflow-hidden group">
            <div class="absolute left-0 top-0 h-full w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
            <div class="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
            
            <div class="animate-marquee gap-4 flex py-4">
                @php
                    $catList = $categories->pluck('name')->toArray();
                    if(empty($catList)) $catList = ['Vases', 'Paintings', 'Clocks', 'Mirrors', 'Sculptures', 'Candles'];
                @endphp
                @foreach(array_merge($catList, $catList, $catList, $catList) as $cat)
                    <a href="/shop?category={{ urlencode($cat) }}" class="px-8 py-4 bg-white border border-slate-100 rounded-2xl text-slate-600 font-bold text-sm hover:bg-slate-900 hover:text-white hover:shadow-xl transition-all duration-300 whitespace-nowrap">
                        {{ $cat }}
                    </a>
                @endforeach
            </div>
        </div>
    </div>

    <!-- Products Grid -->
    <div class="max-w-7xl mx-auto py-16">
        <div class="flex items-end justify-between mb-12">
            <div>
                <h2 class="text-3xl font-bold text-slate-900">Latest Collections</h2>
                <div class="h-1 w-20 bg-red-600 mt-2"></div>
            </div>
            <a href="/shop" class="text-red-600 font-bold hover:underline flex items-center gap-2">
                View All <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </a>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6">
            @foreach($products as $product)
                @php
                    $images = is_string($product->images) ? json_decode($product->images) : $product->images;
                    $firstImage = $images[0] ?? '/logo.png';
                @endphp
                <div class="group">
                    <div class="relative aspect-square rounded-3xl overflow-hidden bg-slate-100">
                        <img src="{{ Str::startsWith($firstImage, '/') ? $firstImage : asset('uploads/' . $firstImage) }}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700">
                        <div class="absolute inset-0 bg-black/5 group-hover:bg-black/20 transition"></div>
                        <div class="absolute bottom-4 left-4 right-4 flex gap-2 translate-y-20 group-hover:translate-y-0 transition duration-500">
                            <button class="flex-1 bg-white text-slate-900 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-slate-900 hover:text-white transition">Add to Cart</button>
                            <button class="bg-white text-slate-900 p-3 rounded-xl shadow-xl hover:bg-red-600 hover:text-white transition">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                            </button>
                        </div>
                    </div>
                    <div class="mt-4 px-2">
                        <p class="text-xs text-slate-400 uppercase tracking-widest">{{ $product->category->name ?? 'Decor' }}</p>
                        <h3 class="font-bold text-slate-900 mt-1 truncate">{{ $product->name }}</h3>
                        <div class="flex items-center gap-3 mt-2">
                            <span class="text-red-600 font-bold text-lg">PKR {{ number_format($product->price) }}</span>
                            @if($product->mrp > $product->price)
                                <span class="text-slate-300 line-through text-sm">PKR {{ number_format($product->mrp) }}</span>
                            @endif
                        </div>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</div>
@endsection
