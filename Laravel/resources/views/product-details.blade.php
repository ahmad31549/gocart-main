@extends('layouts.app')

@section('content')
<div class="bg-white min-h-screen" x-data="{ activeImage: 0 }">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <!-- Breadcrumbs -->
        <nav class="flex text-xs font-bold uppercase tracking-widest text-slate-300 mb-10 gap-2">
            <a href="/" class="hover:text-slate-900 transition font-bold">Home</a>
            <span>/</span>
            <a href="/shop" class="hover:text-slate-900 transition font-bold">Shop</a>
            <span>/</span>
            <span class="text-slate-900">{{ $product->category->name ?? 'Decor' }}</span>
        </nav>

        <div class="lg:flex gap-16">
            <!-- Left: Media Gallery -->
            <div class="lg:w-3/5 space-y-6">
                @php
                    $images = is_string($product->images) ? json_decode($product->images) : $product->images;
                    if(empty($images)) $images = ['/logo.png'];
                @endphp
                
                <div class="aspect-square rounded-[3rem] overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center relative group">
                    @foreach($images as $index => $img)
                        <img x-show="activeImage === {{ $index }}" src="{{ Str::startsWith($img, '/') ? $img : asset('uploads/' . $img) }}" class="w-full h-full object-contain p-8">
                    @endforeach
                </div>

                <!-- Thumbnails -->
                @if(count($images) > 1)
                <div class="flex gap-4 overflow-x-auto pb-2">
                    @foreach($images as $index => $img)
                        <button @click="activeImage = {{ $index }}" :class="activeImage === {{ $index }} ? 'border-slate-900' : 'border-transparent opacity-60'" class="w-24 h-24 rounded-2xl overflow-hidden border-2 flex-shrink-0 transition">
                            <img src="{{ Str::startsWith($img, '/') ? $img : asset('uploads/' . $img) }}" class="w-full h-full object-cover">
                        </button>
                    @endforeach
                </div>
                @endif
            </div>

            <!-- Right: Product Info -->
            <div class="lg:w-2/5 mt-10 lg:mt-0">
                <span class="text-red-600 font-bold text-xs uppercase tracking-widest">{{ $product->category->name ?? 'Luxury Decor' }}</span>
                <h1 class="text-4xl font-bold text-slate-900 mt-4 leading-tight">{{ $product->name }}</h1>
                
                <div class="flex items-center gap-4 mt-6">
                    <span class="text-3xl font-bold text-slate-900">PKR {{ number_format($product->price) }}</span>
                    @if($product->mrp > $product->price)
                        <span class="text-slate-300 line-through text-lg">PKR {{ number_format($product->mrp) }}</span>
                        <span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold">SAVE {{ round((($product->mrp - $product->price) / $product->mrp) * 100) }}%</span>
                    @endif
                </div>

                <div class="mt-8 prose prose-slate text-slate-600 leading-relaxed max-w-none">
                    <p>{{ $product->description }}</p>
                </div>

                <div class="mt-10 space-y-4">
                    <button class="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-black transition shadow-xl hover:shadow-2xl hover:-translate-y-1 transform active:scale-95 duration-300">
                        Add to Cart
                    </button>
                    <button class="w-full border-2 border-slate-900 text-slate-900 py-5 rounded-2xl font-bold text-lg hover:bg-slate-50 transition border-opacity-100">
                        Buy It Now
                    </button>
                </div>

                <!-- Features -->
                <div class="grid grid-cols-2 gap-6 mt-12 py-8 border-t border-slate-100">
                    <div class="flex items-center gap-3 text-sm text-slate-600">
                        <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                        <span>Authentic Quality</span>
                    </div>
                    <div class="flex items-center gap-3 text-sm text-slate-600">
                        <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                        <span>Exquisite Design</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Related Products -->
        @if($relatedProducts->count() > 0)
        <div class="mt-24">
            <h2 class="text-2xl font-bold text-slate-900 mb-10">You May Also Like</h2>
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-8">
                @foreach($relatedProducts as $rel)
                    @php
                        $relImages = is_string($rel->images) ? json_decode($rel->images) : $rel->images;
                        $relImg = $relImages[0] ?? '/logo.png';
                    @endphp
                    <a href="/product/{{ $rel->id }}" class="group">
                        <div class="aspect-square rounded-[2rem] overflow-hidden bg-slate-50 group-hover:shadow-2xl transition duration-500">
                            <img src="{{ Str::startsWith($relImg, '/') ? $relImg : asset('uploads/' . $relImg) }}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700">
                        </div>
                        <h3 class="font-bold text-slate-900 mt-4 truncate">{{ $rel->name }}</h3>
                        <p class="text-red-600 font-bold mt-1">PKR {{ number_format($rel->price) }}</p>
                    </a>
                @endforeach
            </div>
        </div>
        @endif
    </div>
</div>
@endsection
