@extends('layouts.admin')

@section('content')
<div class="space-y-6">
    <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-slate-800">Edit Product</h1>
        <a href="{{ route('admin.products.index') }}" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium transition flex items-center gap-2">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to Products
        </a>
    </div>

    <div class="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <p class="text-slate-500">Product editing form for {{ $product->name }} coming soon...</p>
    </div>
</div>
@endsection
