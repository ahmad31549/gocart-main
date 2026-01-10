@extends('layouts.admin')

@section('content')
<div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h1 class="text-xl sm:text-2xl font-black text-slate-800 uppercase tracking-tight">Products</h1>
            <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Catalog Management</p>
        </div>
        <a href="{{ route('admin.products.create') }}" class="w-full sm:w-auto px-6 py-3.5 bg-slate-900 text-white rounded-2xl hover:bg-indigo-600 transition shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group font-bold text-xs uppercase tracking-widest">
            <svg class="h-4 w-4 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"/></svg>
            Add Product
        </a>
    </div>

    <!-- Stats & Filters -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div class="relative">
                <svg class="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <input type="text" placeholder="SEARCH CATALOG..." class="w-full pl-8 pr-4 bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none">
            </div>
        </div>
        <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center">
            <select class="w-full bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none cursor-pointer">
                <option>Filter by Category</option>
            </select>
        </div>
        <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center">
             <select class="w-full bg-transparent text-[10px] font-bold uppercase tracking-widest outline-none cursor-pointer">
                <option>Sort by: Latest</option>
            </select>
        </div>
    </div>

    <div class="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto scrollbar-hide">
            <table class="w-full text-left">
                <thead class="bg-slate-50/50 border-b border-slate-100">
                    <tr class="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                        <th class="px-6 py-5">Product Detail</th>
                        <th class="px-6 py-5 hidden sm:table-cell">Category</th>
                        <th class="px-6 py-5 hidden md:table-cell">Pricing</th>
                        <th class="px-6 py-5">Availability</th>
                        <th class="px-6 py-5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($products as $product)
                        <tr class="hover:bg-slate-50/50 transition duration-300 group">
                            <td class="px-6 py-5">
                                <div class="flex items-center gap-4">
                                    <div class="h-14 w-14 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 shadow-sm">
                                        @php
                                            $images = is_string($product->images) ? json_decode($product->images) : $product->images;
                                            $image = $images[0] ?? '/logo.png';
                                        @endphp
                                        <img src="{{ Str::startsWith($image, '/') ? $image : asset('uploads/' . $image) }}" alt="{{ $product->name }}" class="h-full w-full object-cover">
                                    </div>
                                    <div class="min-w-0">
                                        <div class="font-black text-slate-800 text-sm tracking-tight leading-none truncate">{{ $product->name }}</div>
                                        <div class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 flex items-center gap-2">
                                            ID: #{{ substr($product->id, -6) }}
                                            <span class="sm:hidden text-indigo-500">• {{ $product->category->name ?? 'Misc' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-5 hidden sm:table-cell">
                                <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-50 text-slate-500 border border-slate-100 italic">
                                    {{ $product->category->name ?? 'Misc' }}
                                </span>
                            </td>
                            <td class="px-6 py-5 hidden md:table-cell">
                                <div class="flex flex-col">
                                    <span class="font-black text-slate-800 text-sm leading-none">PKR {{ number_format($product->price) }}</span>
                                    @if($product->mrp > $product->price)
                                        <span class="text-[10px] text-slate-300 font-bold line-through mt-1">PKR {{ number_format($product->mrp) }}</span>
                                    @endif
                                </div>
                            </td>
                            <td class="px-6 py-5">
                                @if($product->stockQuantity > 0)
                                    <div class="flex flex-col">
                                        <span class="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                                            <span class="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                            {{ $product->stockQuantity }} Units
                                        </span>
                                        <span class="text-[9px] font-bold text-slate-300 uppercase mt-0.5">Ready for dispatch</span>
                                    </div>
                                @else
                                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-50 text-red-600 border border-red-100">
                                        Sold Out
                                    </span>
                                @endif
                            </td>
                            <td class="px-6 py-5 text-right">
                                <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <a href="{{ route('admin.products.edit', $product) }}" class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-500/10 rounded-xl transition duration-300">
                                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                                    </a>
                                    <form action="{{ route('admin.products.destroy', $product) }}" method="POST" onsubmit="return confirm('Remove this product permanently?');" class="inline">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-red-600 hover:border-red-100 hover:shadow-lg hover:shadow-red-500/10 rounded-xl transition duration-300">
                                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="px-6 py-24 text-center">
                                <div class="flex flex-col items-center gap-4">
                                    <div class="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200 border border-slate-100">
                                        <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                                    </div>
                                    <div>
                                        <p class="font-black text-slate-400 uppercase tracking-widest text-xs">Catalog is empty</p>
                                        <p class="text-[10px] font-bold text-slate-300 uppercase tracking-tight mt-1">Start adding your beautiful decor pieces.</p>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>


        @if($products->hasPages())
            <div class="px-6 py-4 border-t border-slate-200">
                {{ $products->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
