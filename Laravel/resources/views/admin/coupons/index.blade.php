@extends('layouts.admin')

@section('content')
<div class="space-y-8">
    <!-- Header -->
    <div class="flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Coupons & Promotions</h1>
            <p class="text-slate-500 text-sm">Create and manage discount codes for your store</p>
        </div>
        <a href="{{ route('admin.coupons.create') }}" class="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Create Coupon
        </a>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex gap-2 overflow-x-auto pb-2">
            <a href="{{ route('admin.coupons.index') }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ !request('status') ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               All Coupons
            </a>
            <a href="{{ route('admin.coupons.index', ['status' => 'active']) }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'active' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               Active
            </a>
            <a href="{{ route('admin.coupons.index', ['status' => 'expired']) }}"
               class="px-4 py-2 rounded-xl text-sm font-bold transition {{ request('status') == 'expired' ? 'bg-red-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200' }}">
               Expired
            </a>
        </div>

        <form action="{{ route('admin.coupons.index') }}" method="GET" class="relative">
            <input type="text" name="search" value="{{ request('search') }}" placeholder="Search by code..." class="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-64 text-sm transition shadow-sm">
            <svg class="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </form>
    </div>

    <!-- Coupons Table -->
    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left">
                <thead>
                    <tr class="text-slate-400 text-xs uppercase tracking-widest bg-slate-50/50">
                        <th class="px-8 py-5 font-bold">Coupon Code</th>
                        <th class="px-8 py-5 font-bold">Discount</th>
                        <th class="px-8 py-5 font-bold">Usage</th>
                        <th class="px-8 py-5 font-bold">Validity</th>
                        <th class="px-8 py-5 font-bold">Status</th>
                        <th class="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-50">
                    @forelse($coupons as $coupon)
                        <tr class="hover:bg-slate-50 transition group">
                            <td class="px-8 py-5">
                                <div class="flex flex-col">
                                    <span class="font-mono font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg w-fit text-sm">{{ $coupon->code }}</span>
                                    <span class="text-slate-400 text-xs mt-1">{{ Str::limit($coupon->description, 30) }}</span>
                                </div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="font-bold text-slate-800">
                                    @if($coupon->type == 'percentage' || $coupon->discountType == 'percentage')
                                        {{ $coupon->value ?? $coupon->discount }}% OFF
                                    @else
                                        PKR {{ number_format($coupon->value ?? $coupon->discount) }} OFF
                                    @endif
                                </div>
                                <div class="text-xs text-slate-400">Min. order: PKR {{ number_format($coupon->min_purchase ?? 0) }}</div>
                            </td>
                            <td class="px-8 py-5">
                                <div class="text-sm font-medium text-slate-600">
                                    {{ $coupon->used_count ?? 0 }} / {{ $coupon->usage_limit ?? '∞' }}
                                </div>
                                <div class="w-24 h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                                    @php
                                        $limit = $coupon->usage_limit ?? 0;
                                        $used = $coupon->used_count ?? 0;
                                        $pct = $limit > 0 ? min(100, ($used / $limit) * 100) : 0;
                                    @endphp
                                    <div class="h-full bg-indigo-500 rounded-full" style="width: {{ $pct }}%"></div>
                                </div>
                            </td>
                            <td class="px-8 py-5 text-sm text-slate-600">
                                @if($coupon->expiresAt || $coupon->end_date)
                                    <div>Ends: {{ \Carbon\Carbon::parse($coupon->expiresAt ?? $coupon->end_date)->format('M d, Y') }}</div>
                                    <div class="text-xs text-slate-400">{{ \Carbon\Carbon::parse($coupon->expiresAt ?? $coupon->end_date)->diffForHumans() }}</div>
                                @else
                                    <span class="text-slate-400 italic">No expiry</span>
                                @endif
                            </td>
                            <td class="px-8 py-5">
                                @php
                                    $isActive = $coupon->is_active ?? $coupon->isPublic;
                                    $isExpired = ($coupon->expiresAt ?? $coupon->end_date) && \Carbon\Carbon::parse($coupon->expiresAt ?? $coupon->end_date)->isPast();
                                @endphp

                                @if($isExpired)
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-100">Expired</span>
                                @elseif($isActive)
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">Active</span>
                                @else
                                    <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200">Paused</span>
                                @endif
                            </td>
                            <td class="px-8 py-5 text-right">
                                <div class="flex justify-end gap-2">
                                    <form action="{{ route('admin.coupons.toggle-status', $coupon->code) }}" method="POST">
                                        @csrf
                                        <button type="submit" class="p-2 {{ $isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50' }} rounded-lg transition" title="{{ $isActive ? 'Pause' : 'Activate' }}">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                        </button>
                                    </form>
                                    <a href="{{ route('admin.coupons.edit', $coupon->code) }}" class="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2.25 2.25 0 113.182 3.182L11.75 20.25a.75.75 0 01-.312.193l-4.25 1.25a.75.75 0 01-.969-.969l1.25-4.25a.75.75 0 01.193-.312L17.586 3.586z"/></svg>
                                    </a>
                                    <form action="{{ route('admin.coupons.destroy', $coupon->code) }}" method="POST" onsubmit="return confirm('Archive this coupon?')">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="p-20 text-center text-slate-400">
                                <div class="flex flex-col items-center">
                                    <svg class="w-16 h-16 text-slate-100 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
                                    <p class="font-bold text-slate-800">No coupons active</p>
                                    <p class="text-sm">Create your first coupon to drive more sales!</p>
                                    <a href="{{ route('admin.coupons.create') }}" class="mt-4 text-indigo-600 font-bold hover:underline">Create Now</a>
                                </div>
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if($coupons->hasPages())
            <div class="p-6 border-t border-slate-50">
                {{ $coupons->links() }}
            </div>
        @endif
    </div>
</div>
@endsection
