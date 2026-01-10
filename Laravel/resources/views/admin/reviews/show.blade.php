@extends('layouts.admin')

@section('content')
<div class="max-w-4xl mx-auto space-y-8">
    <!-- Header -->
    <div class="flex items-center gap-4">
        <a href="{{ route('admin.reviews.index') }}" class="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-slate-500">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        </a>
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Review Details</h1>
            <p class="text-slate-500 text-sm">Managing feedback for #{{ $review->product->id }}</p>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <!-- Review Body -->
        <div class="md:col-span-2 space-y-6">
            <div class="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm space-y-6">
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-1 text-amber-400">
                        @for($i = 1; $i <= 5; $i++)
                            <svg class="w-6 h-6 {{ $i <= $review->rating ? 'fill-current' : 'text-slate-200' }}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>
                        @endfor
                    </div>
                    <span class="text-slate-400 text-sm italic">{{ $review->created_at->diffForHumans() }}</span>
                </div>

                @if($review->title)
                    <h2 class="text-xl font-bold text-slate-800">{{ $review->title }}</h2>
                @endif

                <p class="text-slate-600 leading-relaxed text-lg">
                    "{{ $review->comment }}"
                </p>

                @if($review->images)
                    <div class="flex flex-wrap gap-4 mt-4">
                        @foreach(json_decode($review->images) as $image)
                            <div class="w-32 h-32 rounded-2xl overflow-hidden border border-slate-100 group relative">
                                <img src="{{ asset('storage/' . $image) }}" class="w-full h-full object-cover transition duration-300 group-hover:scale-110">
                            </div>
                        @endforeach
                    </div>
                @endif
            </div>

            <!-- Admin Response -->
            <div class="bg-indigo-50/50 rounded-[2.5rem] border border-indigo-100/50 p-8 shadow-sm space-y-6">
                 <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                    Official Response
                </h3>

                <form action="{{ route('admin.reviews.update', $review->id) }}" method="POST" class="space-y-4">
                    @csrf
                    @method('PUT')

                    <textarea name="admin_response" rows="4" class="w-full px-5 py-4 bg-white border border-indigo-100 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition placeholder:text-slate-300" placeholder="Type your response to the customer...">{{ old('admin_response', $review->admin_response) }}</textarea>

                    <div class="flex items-center justify-between">
                         <div class="flex items-center gap-3">
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="hidden" name="is_approved" value="0">
                                <input type="checkbox" name="is_approved" value="1" {{ $review->is_approved ? 'checked' : '' }} class="sr-only peer">
                                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                            </label>
                            <span class="text-sm font-bold text-slate-600">Publish to Frontend</span>
                        </div>

                        <button type="submit" class="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 active:scale-95 duration-200">
                            Save Response
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Sidebar Info -->
        <div class="space-y-6">
            <!-- Product Info -->
            <div class="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4">
                <h4 class="text-xs uppercase tracking-widest text-slate-400 font-bold">Product Details</h4>
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 rounded-xl bg-slate-50 overflow-hidden border border-slate-100">
                         @php
                            $images = is_string($review->product->images) ? json_decode($review->product->images) : $review->product->images;
                            $firstImage = $images[0] ?? 'logo.png';
                        @endphp
                        <img src="{{ Str::startsWith($firstImage, '/') ? $firstImage : asset('uploads/' . $firstImage) }}" class="w-full h-full object-cover">
                    </div>
                    <div class="min-w-0">
                        <p class="font-bold text-slate-800 truncate">{{ $review->product->name }}</p>
                        <p class="text-slate-400 text-xs">PKR {{ number_format($review->product->price) }}</p>
                    </div>
                </div>
                <a href="{{ route('admin.products.edit', $review->product->id) }}" class="block text-center py-2 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition">View Product</a>
            </div>

            <!-- Customer Info -->
            <div class="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4">
                <h4 class="text-xs uppercase tracking-widest text-slate-400 font-bold">Customer Details</h4>
                <div class="space-y-1">
                    <p class="font-bold text-slate-800">{{ $review->user->name ?? 'Anonymous' }}</p>
                    <p class="text-slate-500 text-sm">{{ $review->user->email ?? 'N/A' }}</p>
                </div>

                @if($review->is_verified_purchase)
                    <div class="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold w-fit">
                        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                        Verified Purchase
                    </div>
                @endif
            </div>

            <!-- Related Order -->
            @if($review->order)
                <div class="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm space-y-4">
                    <h4 class="text-xs uppercase tracking-widest text-slate-400 font-bold">Related Order</h4>
                    <div class="flex justify-between items-center text-sm">
                        <span class="text-slate-500">Order ID:</span>
                        <span class="font-mono font-bold text-slate-800">#{{ substr($review->order_id, -8) }}</span>
                    </div>
                    <a href="{{ route('admin.orders.show', $review->order_id) }}" class="block text-center py-2 text-sm font-bold text-slate-600 bg-slate-50 rounded-lg hover:bg-slate-100 transition">View Order</a>
                </div>
            @endif
        </div>
    </div>
</div>
@endsection
