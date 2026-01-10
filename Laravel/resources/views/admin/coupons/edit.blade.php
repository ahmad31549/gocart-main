@extends('layouts.admin')

@section('content')
<div class="max-w-4xl mx-auto">
    <div class="flex items-center gap-4 mb-8">
        <a href="{{ route('admin.coupons.index') }}" class="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-slate-500">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        </a>
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Edit Coupon: {{ $coupon->code }}</h1>
            <p class="text-slate-500 text-sm">Update discount rules for this code</p>
        </div>
    </div>

    <form action="{{ route('admin.coupons.update', $coupon->code) }}" method="POST" class="space-y-8 pb-12">
        @csrf
        @method('PUT')

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <!-- Basic Info Card -->
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                 <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Coupon Code *</label>
                    <input type="text" name="code" value="{{ old('code', $coupon->code) }}" required
                        class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition uppercase font-mono font-bold @error('code') border-red-500 @enderror">
                    @error('code') <p class="mt-2 text-xs text-red-500">{{ $message }}</p> @enderror
                </div>

                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Description</label>
                    <textarea name="description" rows="3" placeholder="Explain the coupon benefits..."
                        class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition placeholder:text-slate-300">{{ old('description', $coupon->description) }}</textarea>
                </div>

                <div class="flex items-center gap-3 p-4 bg-indigo-50 rounded-2xl">
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="hidden" name="is_active" value="0">
                        <input type="checkbox" name="is_active" value="1" {{ old('is_active', $coupon->is_active ?? $coupon->isPublic) ? 'checked' : '' }} class="sr-only peer">
                        <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                    <span class="text-sm font-bold text-slate-700">Set as Active</span>
                </div>
            </div>

            <!-- Discount Config Card -->
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Discount Type</label>
                        <select name="type" class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition appearance-none">
                            @php $type = $coupon->type ?? $coupon->discountType; @endphp
                            <option value="percentage" {{ old('type', $type) == 'percentage' ? 'selected' : '' }}>Percentage (%)</option>
                            <option value="fixed" {{ old('type', $type) == 'fixed' ? 'selected' : '' }}>Fixed Amount (PKR)</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Value *</label>
                        <input type="number" name="value" value="{{ old('value', $coupon->value ?? $coupon->discount) }}" required step="0.01"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition font-bold @error('value') border-red-500 @enderror">
                        @error('value') <p class="mt-2 text-xs text-red-500">{{ $message }}</p> @enderror
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Min. Purchase</label>
                        <input type="number" name="min_purchase" value="{{ old('min_purchase', $coupon->min_purchase) }}" step="0.01"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Max. Discount</label>
                        <input type="number" name="max_discount" value="{{ old('max_discount', $coupon->max_discount) }}" step="0.01" placeholder="Optional"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-2">Usage Limit (Global)</label>
                    <input type="number" name="usage_limit" value="{{ old('usage_limit', $coupon->usage_limit) }}" placeholder="Total times this code can be used"
                        class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition">
                </div>
            </div>

            <!-- Applicability Card -->
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                <h3 class="text-lg font-bold text-slate-800 border-b border-slate-50 pb-4">Scheduling</h3>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">Start Date</label>
                        <input type="date" name="start_date" value="{{ old('start_date', $coupon->start_date ? \Carbon\Carbon::parse($coupon->start_date)->format('Y-m-d') : '') }}"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition text-sm">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-slate-700 mb-2">End Date (Expiry)</label>
                        @php $endDate = $coupon->end_date ?? $coupon->expiresAt; @endphp
                        <input type="date" name="end_date" value="{{ old('end_date', $endDate ? \Carbon\Carbon::parse($endDate)->format('Y-m-d') : '') }}"
                            class="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition text-sm">
                    </div>
                </div>
            </div>

            <!-- Submit Section -->
            <div class="bg-emerald-600 p-8 rounded-[2.5rem] shadow-xl shadow-emerald-200 flex flex-col items-center justify-center text-center space-y-4">
                <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
                </div>
                <h3 class="text-white font-bold text-xl uppercase tracking-widest">Update Coupon</h3>
                <p class="text-emerald-100 text-sm">Applying changes will affect future checkouts</p>
                <button type="submit" class="w-full bg-white text-emerald-600 px-8 py-4 rounded-2xl font-bold hover:bg-slate-50 transition transform active:scale-95 duration-200">
                    Save Changes
                </button>
            </div>
        </div>
    </form>
</div>
@endsection
